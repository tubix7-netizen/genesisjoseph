/* 약속의 길 — mesh worker (v17.2 P12 사람 메시 · v17.3 P13 정적 덩어리 구역 정렬, 엔진·연출 업그레이드 문서).
   A detailed person (LOD 0/1) takes tens of milliseconds to build (a whole face is computed), which froze the game for several frames
   each time someone came close. This worker builds it off the main thread: game.js sends { key, look, lod }, gets back the welded
   vertex/index arrays (transferred, not copied) and only uploads them to the GPU. It loads the same core.js / models.js, so the result
   is identical to building on the main thread. If workers are unavailable (file://, old browsers) game.js builds on the main thread as before. */
'use strict';
self.window = self;
// v17.3 P13: sort a static chunk's triangles (33 floats each) into C-metre cells; returns the reordered buffer and each cell's range + bounding sphere
function cellSort(d, C) {
  const nTri = Math.floor(d.length / 33), cx = new Float32Array(nTri), cz = new Float32Array(nTri); let ox = 1e9, oz = 1e9, mx = -1e9, mz = -1e9;
  for (let t = 0, b = 0; t < nTri; t++, b += 33) { const x = (d[b] + d[b + 11] + d[b + 22]) / 3, z = (d[b + 2] + d[b + 13] + d[b + 24]) / 3; cx[t] = x; cz[t] = z; if (x < ox) ox = x; if (x > mx) mx = x; if (z < oz) oz = z; if (z > mz) mz = z; }
  const GX = Math.floor((mx - ox) / C) + 1, GZ = Math.floor((mz - oz) / C) + 1, K = GX * GZ; if (K > 4096) return null;
  const cid = new Uint16Array(nTri), cnt = new Uint32Array(K + 1); // bucket sort: count, then place (the original order stays inside a cell)
  for (let t = 0; t < nTri; t++) { // (the centroids are stored as 32-bit floats, so clamp: a rounded value on the edge must not fall outside the grid and lose its triangle)
    const gx = Math.max(0, Math.min(GX - 1, Math.floor((cx[t] - ox) / C))), gz = Math.max(0, Math.min(GZ - 1, Math.floor((cz[t] - oz) / C))), k = gz * GX + gx; cid[t] = k; cnt[k + 1]++; }
  for (let k = 0; k < K; k++) cnt[k + 1] += cnt[k];
  const pos = cnt.slice(0, K), out = new Float32Array(d.length), bb = new Float64Array(K * 6); for (let k = 0; k < K; k++) { const q = k * 6; bb[q] = bb[q + 1] = bb[q + 2] = 1e9; bb[q + 3] = bb[q + 4] = bb[q + 5] = -1e9; }
  for (let t = 0, b = 0; t < nTri; t++, b += 33) {
    const k = cid[t], q = pos[k]++ * 33, w = k * 6; for (let m = 0; m < 33; m++) out[q + m] = d[b + m];
    for (let v = 0; v < 33; v += 11) { const x = d[b + v], y = d[b + v + 1], z = d[b + v + 2]; if (x < bb[w]) bb[w] = x; if (x > bb[w + 3]) bb[w + 3] = x; if (y < bb[w + 1]) bb[w + 1] = y; if (y > bb[w + 4]) bb[w + 4] = y; if (z < bb[w + 2]) bb[w + 2] = z; if (z > bb[w + 5]) bb[w + 5] = z; }
  }
  const cells = []; for (let k = 0; k < K; k++) { const n = cnt[k + 1] - cnt[k]; if (!n) continue; const w = k * 6, x = (bb[w] + bb[w + 3]) / 2, y = (bb[w + 1] + bb[w + 4]) / 2, z = (bb[w + 2] + bb[w + 5]) / 2;
    cells.push({ first: cnt[k] * 3, count: n * 3, bs: [x, y, z, Math.hypot(bb[w + 3] - x, bb[w + 4] - y, bb[w + 5] - z) + 0.05] }); }
  return { out, cells };
}
/* v18.9 far LOD: the triangles of one cell are merged on a gs-metre grid (every vertex goes to the average of the vertices in its grid box; triangles that lose a corner, and duplicates, are dropped).
   A tree of 8 000 triangles becomes a couple of hundred lumps — drawn only for cells far from the camera (see drawStatic). Returns the LOD buffer and each cell's lf / lc (first / count, in vertices). */
function lodBuild(out, cells, gs) {
  const parts = []; let total = 0;
  for (const c of cells) {
    const t0 = c.first / 3, nT = c.count / 3, ids = new Int32Array(nT * 3), map = new Map(), sum = []; let nc = 0;
    for (let t = 0; t < nT; t++) for (let v = 0; v < 3; v++) { const b = (t0 + t) * 33 + v * 11, kx = Math.floor(out[b] / gs) + 1024, ky = Math.floor(out[b + 1] / gs) + 1024, kz = Math.floor(out[b + 2] / gs) + 1024, key = (kx * 2048 + ky) * 2048 + kz;
      let id = map.get(key); if (id === undefined) { id = nc++; map.set(key, id); for (let k = 0; k < 12; k++) sum.push(0); }
      const s = id * 12; for (let k = 0; k < 11; k++) sum[s + k] += out[b + k]; sum[s + 11]++; ids[t * 3 + v] = id; }
    const seen = new Set(), keep = [], from = [], raw = []; const K = nc + 1;
    for (let t = 0; t < nT; t++) { const a = ids[t * 3], b = ids[t * 3 + 1], d = ids[t * 3 + 2]; if (a === b || b === d || a === d) { /* v30 a long thin piece (a trunk, a pole, a rail) stays as it is: it used to vanish and left its crown hanging in the sky */
        const q = (t0 + t) * 33; let L = 0; for (let e = 0; e < 3; e++) { const i = q + e * 11, j = q + ((e + 1) % 3) * 11, dx = out[i] - out[j], dy = out[i + 1] - out[j + 1], dz = out[i + 2] - out[j + 2]; L = Math.max(L, dx * dx + dy * dy + dz * dz); }
        if (L > gs * gs * 2.6 && L < 1e6) raw.push(q); continue; }
      const lo = Math.min(a, b, d), hi = Math.max(a, b, d), mid = a + b + d - lo - hi, k3 = (lo * K + mid) * K + hi; if (seen.has(k3)) continue; seen.add(k3); keep.push(a, b, d); from.push(t0 + t); }
    const buf = new Float32Array((keep.length + raw.length * 3) * 11);
    for (let i = 0; i < keep.length; i++) { const s = keep[i] * 12, n = sum[s + 11], o = i * 11; for (let k = 0; k < 11; k++) buf[o + k] = sum[s + k] / n;
      const l = Math.hypot(buf[o + 3], buf[o + 4], buf[o + 5]); if (l > 0.3) { buf[o + 3] /= l; buf[o + 4] /= l; buf[o + 5] /= l; } else buf[o + 3] = 9; }
    /* v30 where the two sides of a thin thing fell together (a palm leaf, a window) their directions cancelled out to nothing and it was drawn pitch black: it takes the direction of its own face */
    for (let i = 0; i < keep.length; i += 3) { const o = i * 11; if (buf[o + 3] !== 9 && buf[o + 14] !== 9 && buf[o + 25] !== 9) continue; const x1 = buf[o + 11] - buf[o], y1 = buf[o + 12] - buf[o + 1], z1 = buf[o + 13] - buf[o + 2], x2 = buf[o + 22] - buf[o], y2 = buf[o + 23] - buf[o + 1], z2 = buf[o + 24] - buf[o + 2];
      let nx = y1 * z2 - z1 * y2, ny = z1 * x2 - x1 * z2, nz = x1 * y2 - y1 * x2; const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny = ny / l || 0.001; nz /= l; for (let v = 0; v < 3; v++) { const q = o + v * 11; if (buf[q + 3] === 9) { buf[q + 3] = nx; buf[q + 4] = ny; buf[q + 5] = nz; } } }
    /* v66 a flat face (a wall, a roof) keeps its own straight normal and colour, and every corner keeps its own surface code: averaged with its neighbours a wall came out bent (a lamp drew a fan of triangles on it) and, its code halfway between plaster and nothing, in stripes of bark */
    for (let i = 0; i < from.length; i++) { const q = from[i] * 33, o = i * 33, nx = out[q + 3], ny = out[q + 4], nz = out[q + 5], flat = nx * out[q + 14] + ny * out[q + 15] + nz * out[q + 16] > 0.985 && nx * out[q + 25] + ny * out[q + 26] + nz * out[q + 27] > 0.985; let L = 0;
      if (flat) for (let e = 0; e < 3; e++) { const a = q + e * 11, b = q + ((e + 1) % 3) * 11, dx = out[a] - out[b], dy = out[a + 1] - out[b + 1], dz = out[a + 2] - out[b + 2]; L = Math.max(L, dx * dx + dy * dy + dz * dz); }
      const big = L > gs * gs; for (let v = 0; v < 33; v += 11) { if (big) for (let k = 3; k < 9; k++) buf[o + v + k] = out[q + v + k]; if (out[q + v + 10] < 0 || buf[o + v + 10] < 0) { buf[o + v + 10] = Math.min(0, out[q + v + 10]); } if (out[q + v + 9] < 0 || buf[o + v + 9] < 0) buf[o + v + 9] = out[q + v + 9]; } }
    for (let i = 0; i < raw.length; i++) buf.set(out.subarray(raw[i], raw[i] + 33), (keep.length + i * 3) * 11);
    const cnt = keep.length + raw.length * 3; c.lf = total; c.lc = cnt; total += cnt; parts.push(buf);
  }
  const lod = new Float32Array(total * 11); let o = 0; for (const p of parts) { lod.set(p, o); o += p.length; }
  return lod;
}
/* v59 the 16-byte form of a still piece, the same as R.packQ in js/core.js (d: 11 floats a corner; q: the box of the piece, so that the far copy shares it). Packed here, the page only hands it on to the graphics chip. */
const HF = new Float32Array(1), HU = new Uint32Array(HF.buffer);
function half(v) { HF[0] = v; const x = HU[0], s = (x >>> 16) & 0x8000, e = ((x >>> 23) & 0xff) - 112; if (e <= 0) return s; if (e > 30) return s | 0x7bff; return s | ((e << 10) + (((x & 0x7fffff) + 0x1000) >>> 13)); }
function packQ(d, q) {
  const L = d.length; if (!q) { let x0 = 1e9, y0 = 1e9, z0 = 1e9, x1 = -1e9, y1 = -1e9, z1 = -1e9;
    for (let i = 0; i < L; i += 11) { const x = d[i], y = d[i + 1], z = d[i + 2]; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; if (z < z0) z0 = z; if (z > z1) z1 = z; }
    const ext = Math.max(x1 - x0, y1 - y0, z1 - z0), st = ext < 63.9 ? 1 / 1024 : ext < 127.9 ? 1 / 512 : ext < 255.9 ? 1 / 256 : 0; if (!st) return null; q = [Math.floor(x0 / st) * st, Math.floor(y0 / st) * st, Math.floor(z0 / st) * st, 65535 * st]; }
  const iv = 65535 / q[3], ox = q[0], oy = q[1], oz = q[2], ab = new ArrayBuffer(Math.floor(L / 11) * 16), U = new Uint16Array(ab), I = new Int8Array(ab), C = new Uint8Array(ab);
  for (let i = 0, v = 0; i < L; i += 11, v++) { const u = v * 8, c = v * 16, bn = d[i + 10]; if (!(bn <= 0 && bn > -127.99)) return null;
    U[u] = (d[i] - ox) * iv + 0.5; U[u + 1] = (d[i + 1] - oy) * iv + 0.5; U[u + 2] = (d[i + 2] - oz) * iv + 0.5; U[u + 3] = half(d[i + 9]);
    for (let k = 0; k < 3; k++) { const n = d[i + 3 + k], w = d[i + 6 + k]; if (!(w >= 0 && w <= 1.002)) return null; I[c + 8 + k] = Math.round((n > 1 ? 1 : n < -1 ? -1 : n) * 127); C[c + 12 + k] = (w > 1 ? 1 : w) * 255 + 0.5; }
    const h = Math.round(-bn * 256); C[c + 11] = h & 127; C[c + 15] = h >> 7; }
  return { ab, q };
}
self.onmessage = e => {
  const m = e.data;
  try {
    if (m.cell) { let data = m.data; if (m.blocks) { let n = 0; for (const b of m.blocks) n += b.length; data = new Float32Array(n); let o = 0; for (const b of m.blocks) { data.set(b, o); o += b.length; } m.blocks = null; } /* v18.12: the chunk arrives as the transferred blocks it was built in */ const r = cellSort(data, m.C); if (r) { const lod = m.gs ? lodBuild(r.out, r.cells, m.gs) : null; const a = m.q16 ? packQ(r.out) : null, b = a && lod ? packQ(lod, a.q) : null; if (a && (b || !lod)) { self.postMessage({ cell: m.cell, out: a.ab, q: a.q, cells: r.cells, lod: b && b.ab }, b ? [a.ab, b.ab] : [a.ab]); return; }
      self.postMessage({ cell: m.cell, out: r.out, cells: r.cells, lod }, lod ? [r.out.buffer, lod.buffer] : [r.out.buffer]); } else self.postMessage({ cell: m.cell }); return; }
    if (m.init) { importScripts(m.core, m.models); self.postMessage({ ready: 1 }); return; }
    const G = self.G, gb = G.humanoid(m.look, m.lod), w = G.weld(new Float32Array(gb.d));
    self.postMessage({ key: m.key, verts: w.verts, ind: w.ind, big: w.big, uniq: w.uniq, count: w.count, bs: gb.bounds() }, [w.verts.buffer, w.ind.buffer]);
  } catch (err) { self.postMessage({ key: m.key, err: String((err && err.message) || err) }); }
};
