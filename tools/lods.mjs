/* 멀리서 쓰는 가벼운 모델 만들기 (v30). joseph.bin → joseph_lo.bin, joseph_lo2.bin
   예전 것은 조각 경계마다 구멍이 나 있어서(열린 변 3,072개) 얼굴과 머리에 금이 보였다. 여기서는 이음매를 붙인 채로 줄인다.
   쓰는 법: npm i meshoptimizer 한 폴더에서  node <이 파일> <저장소 폴더> */
import fs from 'fs'; import path from 'path'; import { createRequire } from 'module';
const req = createRequire(path.join(process.cwd(), 'x.js')); const { MeshoptSimplifier: S } = await import(req.resolve('meshoptimizer/simplifier')); await S.ready;
const root = path.join(process.argv[2] || '.', 'assets/heroes/');
const m = JSON.parse(fs.readFileSync(root + 'joseph.json')), b = fs.readFileSync(root + 'joseph.bin'), nv = m.verts, ab = b.buffer.slice(b.byteOffset, b.byteOffset + b.length); let o = 0;
const take = (T, n) => { const v = new T(ab, o, n); o += n * T.BYTES_PER_ELEMENT; return v; };
const pos = take(Float32Array, nv * 3), nrm = take(Float32Array, nv * 3), uv = take(Float32Array, nv * 2), bone = take(Float32Array, nv), soft = take(Float32Array, nv), idx = take(Uint16Array, m.tris * 3);
const at = new Float32Array(nv * 5); for (let i = 0; i < nv; i++) { at.set(uv.subarray(i * 2, i * 2 + 2), i * 5); at.set(nrm.subarray(i * 3, i * 3 + 3), i * 5 + 2); }
const open = ix => { const key = new Map(), id = i => { const k = pos[i * 3] + ',' + pos[i * 3 + 1] + ',' + pos[i * 3 + 2]; let j = key.get(k); if (j === undefined) key.set(k, j = key.size); return j; }, E = new Map();
  for (let t = 0; t < ix.length; t += 3) { const a = [id(ix[t]), id(ix[t + 1]), id(ix[t + 2])]; for (let k = 0; k < 3; k++) { const p = a[k], q = a[(k + 1) % 3], e = Math.min(p, q) * 65536 + Math.max(p, q); E.set(e, (E.get(e) || 0) + 1); } } return [...E.values()].filter(n => n === 1).length; };
console.log('joseph', m.tris, 'open edges', open(idx));
/* A far triangle joins corners that came from different pieces of the picture: read straight across, it swept over the red coat, the belt and the
   sandals in between and put dark red specks on everyone's clothes. Each such triangle takes all its corners from ONE piece (the one it mostly lies on). */
const isl = new Int32Array(nv).map((_, i) => i), root2 = i => { while (isl[i] !== i) i = isl[i] = isl[isl[i]]; return i; };
for (let t = 0; t < idx.length; t += 3) { isl[root2(idx[t])] = root2(idx[t + 1]); isl[root2(idx[t + 1])] = root2(idx[t + 2]); }
const IV = new Map(); for (let i = 0; i < nv; i++) { const r = root2(i); (IV.get(r) || IV.set(r, []).get(r)).push(i); }
const d3 = (x, y, z, i) => (pos[i * 3] - x) ** 2 + (pos[i * 3 + 1] - y) ** 2 + (pos[i * 3 + 2] - z) ** 2, dU = (a, b) => Math.hypot(uv[a * 2] - uv[b * 2], uv[a * 2 + 1] - uv[b * 2 + 1]), dP = (a, b) => Math.sqrt(d3(pos[a * 3], pos[a * 3 + 1], pos[a * 3 + 2], b));
function seams(ix) { const uvF = new Int32Array(ix.length).fill(-1); let n = 0, flat = 0;
  for (let t = 0; t < ix.length; t += 3) { const c = [ix[t], ix[t + 1], ix[t + 2]], r = c.map(root2); if (r[0] === r[1] && r[1] === r[2]) continue; n++;
    const m = [0, 1, 2].map(k => (pos[c[0] * 3 + k] + pos[c[1] * 3 + k] + pos[c[2] * 3 + k]) / 3), N = [0, 1, 2].map(k => nrm[c[0] * 3 + k] + nrm[c[1] * 3 + k] + nrm[c[2] * 3 + k]);
    const near = (list, x, y, z) => { let b = -1, bd = 1e9; for (const i of list) { const f = nrm[i * 3] * N[0] + nrm[i * 3 + 1] * N[1] + nrm[i * 3 + 2] * N[2], d = d3(x, y, z, i) * (f > 0 ? 1 : 6); if (d < bd) { bd = d; b = i; } } return [b, bd]; };
    const best = [...new Set(r)].map(q => [q, near(IV.get(q), ...m)]).sort((a, b) => a[1][1] - b[1][1])[0], L = IV.get(best[0]), u = c.map((v, k) => r[k] === best[0] ? v : near(L, pos[v * 3], pos[v * 3 + 1], pos[v * 3 + 2])[0]);
    const S3 = Math.max(dP(c[0], c[1]), dP(c[1], c[2]), dP(c[2], c[0])), U = Math.max(dU(u[0], u[1]), dU(u[1], u[2]), dU(u[2], u[0])); if (U > S3 * 1.3) { flat++; u.fill(best[1][0]); } // still a long way across: one plain colour
    for (let k = 0; k < 3; k++) uvF[t + k] = u[k]; }
  console.log('  across pieces', n, 'of', ix.length / 3, '· plain', flat); return [ix, uvF]; }
/* Seen small, the picture is read in big blocks, and at the rim of a piece a block mixes in whatever lies next to it. The far models read a few texels further in. */
const N = 1024, inside = new Uint8Array(N * N), deep = new Float32Array(N * N);
for (let t = 0; t < idx.length; t += 3) { const [ax, ay, bx, by, cx, cy] = [0, 1, 2].flatMap(k => [uv[idx[t + k] * 2] * N - 0.5, uv[idx[t + k] * 2 + 1] * N - 0.5]), D = (bx - ax) * (cy - ay) - (cx - ax) * (by - ay); if (Math.abs(D) < 1e-9) continue;
  for (let y = Math.max(0, Math.floor(Math.min(ay, by, cy))); y <= Math.min(N - 1, Math.ceil(Math.max(ay, by, cy))); y++) for (let x = Math.max(0, Math.floor(Math.min(ax, bx, cx))); x <= Math.min(N - 1, Math.ceil(Math.max(ax, bx, cx))); x++) {
    const u = ((x - ax) * (cy - ay) - (cx - ax) * (y - ay)) / D, v = ((bx - ax) * (y - ay) - (x - ax) * (by - ay)) / D; if (u > -0.02 && v > -0.02 && u + v < 1.02) inside[y * N + x] = 1; } }
for (let i = 0; i < N * N; i++) deep[i] = inside[i] ? 99 : 0;
for (let y = 1; y < N - 1; y++) for (let x = 1; x < N - 1; x++) { const i = y * N + x; deep[i] = Math.min(deep[i], deep[i - 1] + 1, deep[i - N] + 1, deep[i - N - 1] + 1.41, deep[i - N + 1] + 1.41); }
for (let y = N - 2; y > 0; y--) for (let x = N - 2; x > 0; x--) { const i = y * N + x; deep[i] = Math.min(deep[i], deep[i + 1] + 1, deep[i + N] + 1, deep[i + N + 1] + 1.41, deep[i + N - 1] + 1.41); }
const inward = (i, want) => { if (pos[i * 3 + 1] > 1.5 && pos[i * 3 + 2] > 0) return [uv[i * 2], uv[i * 2 + 1]]; // (the face stays where it is)
  let x = Math.round(uv[i * 2] * N - 0.5), y = Math.round(uv[i * 2 + 1] * N - 0.5); const x0 = x, y0 = y;
  for (let s = 0; s < want * 2; s++) { let b = deep[y * N + x], bx = x, by = y; if (b >= want) break; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const X = Math.min(N - 2, Math.max(1, x + dx)), Y = Math.min(N - 2, Math.max(1, y + dy)); if (deep[Y * N + X] > b) { b = deep[Y * N + X]; bx = X; by = Y; } } if (bx === x && by === y) break; x = bx; y = by; }
  return x === x0 && y === y0 ? [uv[i * 2], uv[i * 2 + 1]] : [(x + 0.5) / N, (y + 0.5) / N]; };
for (const [name, tris, flags, rim] of [['joseph_lo', 7600, [], 2], ['joseph_lo2', 3200, ['Permissive'], 7]]) {
  const lock = new Uint8Array(nv); // the fingers and the face keep a little more: their error counts for more through the uv and normal weights
  const [ix, err] = S.simplifyWithAttributes(new Uint32Array(idx), pos, 3, at, 5, [0.6, 0.6, 0.12, 0.12, 0.12], lock, tris * 3, 1, flags);
  const [, uvF] = seams(ix);
  const map = new Int32Array(nv).fill(-1); let n = 0; const out = new Uint16Array(ix.length), src = []; const uvO = new Map(); for (let i = 0; i < ix.length; i++) { if (uvF[i] >= 0) { out[i] = n++; src.push(ix[i]); uvO.set(n - 1, uvF[i]); continue; } let k = map[ix[i]]; if (k < 0) { k = map[ix[i]] = n++; src.push(ix[i]); } out[i] = k; }
  const pick = (A, s) => { const r = new Float32Array(n * s); src.forEach((q, i) => { for (let k = 0; k < s; k++) r[i * s + k] = A[q * s + k]; }); return Buffer.from(r.buffer); };
  const UV = new Float32Array(n * 2); src.forEach((q, i) => UV.set(inward(uvO.has(i) ? uvO.get(i) : q, rim), i * 2));
  fs.writeFileSync(root + name + '.bin', Buffer.concat([pick(pos, 3), pick(nrm, 3), Buffer.from(UV.buffer), pick(bone, 1), pick(soft, 1), Buffer.from(out.buffer)]));
  const old = JSON.parse(fs.readFileSync(root + name + '.json')); fs.writeFileSync(root + name + '.json', JSON.stringify(Object.assign(old, { verts: n, tris: out.length / 3 }), null, 1));
  console.log(name, 'tris', out.length / 3, 'verts', n, 'error', err.toFixed(4), 'open edges', open(ix));
}
