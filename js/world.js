/* 약속의 길 — world: terrain, chunked statics, collision, environment lighting, particles */
'use strict';
// v16.1: solid by default — trees, rocks, tents, wells, pyramids… that were placed without a collider (you walked through them like
// a painted backdrop) get one sized to the model. An explicit col: null still means "no collider" (rugs, things you walk into).
const SOLID = { camelSit: () => ({ r: 0.8, h: 1.1 }), cistern: () => ({ r: 1.6, h: 0.45 }), fan: () => ({ r: 0.15, h: 2 }), throne: () => ({ w: 1.4, d: 1.3, h: 3 }), oak: k => ({ r: 0.8 * k, h: 4 }), olive: k => ({ r: 0.35 * k, h: 3 }), fig: k => ({ r: 0.35 * k, h: 3 }), acacia: k => ({ r: 0.3 * k, h: 3 }), tamarisk: k => ({ r: 0.35 * k, h: 3 }),
  datePalm: k => ({ r: 0.32 * k, h: 5 }), palm: k => ({ r: 0.32 * k, h: 5 }), opuntia: k => ({ r: 0.5 * k, h: 1.2 }), retama: k => ({ r: 0.45 * k, h: 1.2 }), bush: k => ({ r: 0.45 * k, h: 1 }),
  rock: k => ({ r: 1.0 * k, h: 1.2 }), outcrop: k => ({ r: 1.7 * k, h: 2 }), rockField: k => ({ r: 1.1 * k, h: 1 }), cliff: k => ({ r: 3.4 * k, h: 5 }), honeyRock: k => ({ r: 0.9 * k, h: 1 }),
  tent: (k, o) => ({ w: 5.6 * k, d: 3.6 * k, h: 2.6, cam: true, a: o.ry || 0 }), well: k => ({ r: 1.5 * k, h: 1 }), trough: (k, o) => ({ w: 2.2 * k, d: 0.8 * k, h: 0.6, a: o.ry || 0 }),
  pillar: k => ({ r: 0.45 * k, h: 1.6 }), altar: k => ({ r: 0.9 * k, h: 1.1 }), column: k => ({ r: 0.8 * k, h: 6 }), obelisk: k => ({ r: 0.8 * k, h: 8 }), sacks: k => ({ r: 0.6 * k, h: 0.8 }), pots: k => ({ r: 0.5 * k, h: 0.8 }),
  pyramid: (k, o) => { const sz = ((o.args && o.args[0]) || 20) * k; return { w: sz * 1.41, d: sz * 1.41, h: sz * 1.2, below: 6, cam: true, a: (o.ry || 0) + Math.PI / 4 * 0 }; }, stallM: (k, o) => ({ w: 2.4 * k, d: 2 * k, h: 2.2, a: o.ry || 0 }),
  booth: k => ({ r: 1.2 * k, h: 2.2 }), dovecote: k => ({ r: 1.1 * k, h: 3.5 }), shaduf: k => ({ r: 0.4 * k, h: 2.5 }), oven: k => ({ r: 0.8 * k, h: 1.2 }), quern: (k, o) => ({ w: 1 * k, d: 0.6 * k, h: 0.5, a: o.ry || 0 }),
  jars: (k, o) => { const n = (o.args && o.args[0]) || 4; return { w: n * 0.62 * k, d: 0.7 * k, h: 1, a: o.ry || 0 }; }, shelves: (k, o) => ({ w: 2.5 * k, d: 0.6 * k, h: 1.9, a: o.ry || 0 }),
  chestEg: (k, o) => ({ w: 0.95 * k, d: 0.6 * k, h: 0.7, a: o.ry || 0 }), bedEg: (k, o) => ({ w: 1.9 * k, d: 0.8 * k, h: 0.6, a: o.ry || 0 }), offering: (k, o) => ({ w: 1.8 * k, d: 0.8 * k, h: 0.9, a: o.ry || 0 }),
  potPlant: k => ({ r: 0.32 * k, h: 1 }), scribeDesk: (k, o) => ({ w: 1.2 * k, d: 0.6 * k, h: 0.6, a: o.ry || 0 }), tableEg: (k, o) => ({ w: 1.8 * k, d: 0.8 * k, h: 0.9, a: o.ry || 0 }), couch: (k, o) => ({ w: 2 * k, d: 0.8 * k, h: 0.8, a: o.ry || 0 }),
  fence: (k, o) => ({ w: ((o.args && o.args[0]) || 4) * k, d: 0.3, h: 1.35, a: o.ry || 0 }), /* v18.42 0.95 → 1.35: a fence is not jumped over */ brazier: k => ({ r: 0.32 * k, h: 1.2 }), lampStand: k => ({ r: 0.22 * k, h: 1.6 }), bales: k => ({ r: 0.8 * k, h: 1 }), baskets: k => ({ r: 0.45 * k, h: 0.6 }), stool: k => ({ r: 0.22 * k, h: 0.45, seat: true }), felucca: (k, o) => ({ w: 1.6 * k, d: 4.8 * k, h: 1.2, below:.43, a: o.ry || 0 }), woodStack: (k, o) => ({ w: 0.6 * k, d: 0.9 * k, h: 0.4, a: o.ry || 0 }),
  /* v60 통나무 의자 · 쓰러진 통나무 · 모닥불 돌 · 장작더미 · 항아리 시렁: 그려진 만큼 몸도 막아요 (seat: 거기 앉는 사람은 지나가요) */
  logSeat: k => ({ r: 0.24 * k, h: 0.46, seat: true }), seatEg: (k, o) => ({ w: 0.58 * k, d: 0.54 * k, h: 0.45, a: o.ry || 0, seat: true }), logX: (k, o) => ({ w: 7.4 * k, d: 0.8 * k, h: 0.76 * k, a: o.ry || 0, rail: 'log' }),
  campfire: k => ({ r: 0.62 * k, h: 0.45 }), fireWood: k => ({ r: 0.34 * k, h: 0.45 }), ampRack: (k, o) => ({ w: 1.8 * k, d: 0.5 * k, h: 1.1, a: o.ry || 0 }), loomX: (k, o) => ({ w: 1.9 * k, d: 0.24 * k, h: 2.2, a: o.ry || 0 }) };
/* v60 a prop handed over as a function (W.place(E.logX, …)) is known by its name too: such logs, wood piles and bales had no body at all */
const KINDS = new Map(); let kindsN = 0;
function kindOf(fn) { const E = window.G, L = [E.env, E.EP && E.EP.joseph && E.EP.joseph.envx], n = L.reduce((q, o) => q + (o ? Object.keys(o).length : 0), 0); if (n !== kindsN) { kindsN = n; KINDS.clear(); for (const o of L) for (const k in o || {}) if (typeof o[k] === 'function' && !KINDS.has(o[k])) KINDS.set(o[k], k); } return KINDS.get(fn) || null; }
const VEIL = { potPlant: [0.5, 0, 2.1], royalPlanter: [0.85, 0, 2.9] };
const ROCKY = { rock: 1.2, outcrop: 2.4, rockField: 3.4, cliff: 4.5, honeyRock: 1.2 }; // footprint radius (m) of rock-like props
const LEAN = { rock: 0.9, rockField: 0.9, honeyRock: 0.6, outcrop: 0.55 }; // how far each leans with a steep side
(function (G) {
const { GB, R, m4, m4trs, clamp, lerp, smooth, rng, hexRGB, fbm, vnoise } = G;

const NONE = Object.freeze([]);
class World {
  constructor(spec) {
    this.spec = spec; this.size = spec.size; this.half = spec.size / 2; this.cell = spec.cell || 2;
    this.N = Math.round(this.size / this.cell) + 1; this.cols = []; this.circles = []; this.boxes = [];
    this.hash = new Map(); this.HC = 12; this.chunks = new Map(); this.dchunks = new Map(); this.CH = 48; this.statics = [];
    this.r = rng(spec.seed || 1); this.markers = {}; this.roofs = []; this.avoids = []; this.ladders = [];
  }
  // ------------------------------------------------ terrain
  buildTerrain() {
    const N = this.N, s = this.spec, h = this.h = new Float32Array(N * N);
    for (let iz = 0; iz < N; iz++) for (let ix = 0; ix < N; ix++) h[iz * N + ix] = s.height(-this.half + ix * this.cell, -this.half + iz * this.cell);
    // normals
    const nx = this.nx = new Float32Array(N * N), ny = this.ny = new Float32Array(N * N), nz = this.nz = new Float32Array(N * N);
    for (let iz = 0; iz < N; iz++) for (let ix = 0; ix < N; ix++) {
      const hl = h[iz * N + Math.max(0, ix - 1)], hr = h[iz * N + Math.min(N - 1, ix + 1)], hd = h[Math.max(0, iz - 1) * N + ix], hu = h[Math.min(N - 1, iz + 1) * N + ix];
      let a = hl - hr, b = 2 * this.cell, c = hd - hu; const l = Math.hypot(a, b, c); nx[iz * N + ix] = a / l; ny[iz * N + ix] = b / l; nz[iz * N + ix] = c / l;
    }
    // colors + grass
    const col = this.col = new Float32Array(N * N * 3), tex = new Uint8Array(N * N * 4);
    for (let iz = 0; iz < N; iz++) for (let ix = 0; ix < N; ix++) {
      const i = iz * N + ix, x = -this.half + ix * this.cell, z = -this.half + iz * this.cell;
      const c = s.color(x, z, h[i], ny[i]);
      col[i * 3] = c[0]; col[i * 3 + 1] = c[1]; col[i * 3 + 2] = c[2];
      tex[i * 4] = c[0] * 255; tex[i * 4 + 1] = c[1] * 255; tex[i * 4 + 2] = c[2] * 255; tex[i * 4 + 3] = clamp(c[3] || 0, 0, 1) * 255;
    }
    this.colTexData = tex;
    this.heightTex = R.tex(N, N, h, 'r16f'); this.colTex = R.tex(N, N, tex);
    this.map = [-this.half, -this.half, this.size, 0];
    this.groundForm(); this.rebuildTerrainMesh();
    // water
    if (s.water) {
      const lv = s.water.level, d = [], st = 4, n = this.size / st;
      for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
        const x0 = -this.half + i * st, z0 = -this.half + j * st, x1 = x0 + st, z1 = z0 + st;
        const m = Math.min(this.heightAt(x0, z0), this.heightAt(x1, z0), this.heightAt(x0, z1), this.heightAt(x1, z1), this.heightAt(x0 + 2, z0 + 2));
        if (m > lv + 0.25) continue;
        const v = (x, z) => d.push(x, lv, z, 0, 1, 0, 1, 1, 1, 0, 0);
        v(x0, z1); v(x1, z1); v(x1, z0); v(x0, z1); v(x1, z0); v(x0, z0);
      }
      this.water = { mesh: R.mesh(new Float32Array(d)), level: lv, map: this.map, heightTex: this.heightTex, shallow: s.water.shallow || [0.35, 0.7, 0.68], deep: s.water.deep || [0.1, 0.33, 0.42], has: (x, z) => this.heightAt(x, z) < lv + 0.02 };
    }
  }
  /* v72 what the ground's light needs beside its height, once for every corner: how trodden it is (spec.trod: towns, roads, yards) and the slope of the painted dunes
     (spec.form(x, z, out): x and z slope, and how much of the land's own small lumps they take the place of). Heights, walking and placing never see it. */
  groundForm() {
    const N = this.N, s = this.spec, g = G.GFX || {}, on = g.on !== 0, q = [0, 0, 0]; this.trodA = null; this.formA = null;
    if (s.trod) { const t = this.trodA = new Uint8Array(N * N); for (let iz = 0; iz < N; iz++) for (let ix = 0; ix < N; ix++) t[iz * N + ix] = Math.round(15 * clamp(s.trod(-this.half + ix * this.cell, -this.half + iz * this.cell), 0, 1)); }
    if (s.form && on && g.dunes) { const f = this.formA = new Float32Array(N * N * 2); for (let iz = 0; iz < N; iz++) for (let ix = 0; ix < N; ix++) { const i = iz * N + ix; q[0] = q[1] = q[2] = 0; s.form(-this.half + ix * this.cell, -this.half + iz * this.cell, q); const e = 1 / Math.max(this.ny[i], 0.2), k = 1 - q[2]; f[i * 2] = this.nx[i] * e * k - q[0] * g.dunes; f[i * 2 + 1] = this.nz[i] * e * k - q[1] * g.dunes; } }
  }
  /* v72 pebbles lie by rocks and at the roadside: how stony each corner is (0…255), worked out when everything stands */
  groundStones() {
    const N = this.N, c = this.cell, st = this.stoneA = new Uint8Array(N * N), put = (x, z, r, k) => { const n = Math.ceil(r / c), ix = Math.round((x + this.half) / c), iz = Math.round((z + this.half) / c); for (let j = iz - n; j <= iz + n; j++) for (let i = ix - n; i <= ix + n; i++) { if (i < 0 || j < 0 || i >= N || j >= N) continue; const d = Math.hypot(i * c - this.half - x, j * c - this.half - z), v = 255 * k * (1 - smooth(r * 0.35, r, d)), o = j * N + i; if (v > st[o]) st[o] = v; } };
    for (const q of this.cols) if (q.stone) put(q.x, q.z, 3.4 + (q.r || Math.hypot(q.hw || 0, q.hd || 0)), 0.9);
    const t = this.trodA; if (t && this.spec.trod) for (let i = 0; i < N * N; i++) { const a = t[i]; if (a > 1 && a < 11) { const v = 110; if (v > st[i]) st[i] = v; } } // (along the edge of what is trodden)
  }
  /* v59 the ground: every corner once (25 × 25 a piece) with one index list that all pieces share. Written out triangle by triangle it was 9.7 MB, made anew at every change
     of the land's colours; now 1.8 MB, and a change of colours only writes the corners again. The picture is the same. */
  rebuildTerrainMesh() {
    const N = this.N, h = this.h, C = 24, half = this.half, cell = this.cell, old = this.terrain && this.terrain.length ? this.terrain : null, L = []; let q = 0; // cells per chunk
    const idx = (this.gIdx || (this.gIdx = new Map()));
    const ind = (w, d, odd) => { const key = w + ',' + d + ',' + odd; let e = idx.get(key); if (e) return e; const a = new Uint16Array(w * d * 6); let k = 0; const V = (x, z) => { a[k++] = z * (w + 1) + x; };
      for (let z = 0; z < d; z++) for (let x = 0; x < w; x++) { if ((x + z + odd) % 2) { V(x, z + 1); V(x + 1, z + 1); V(x + 1, z); V(x, z + 1); V(x + 1, z); V(x, z); } else { V(x, z + 1); V(x + 1, z + 1); V(x, z); V(x + 1, z + 1); V(x + 1, z); V(x, z); } }
      e = R.groundIdx(a); idx.set(key, e); return e; };
    for (let cz = 0; cz < N - 1; cz += C) for (let cx = 0; cx < N - 1; cx += C) {
      const w = Math.min(C, N - 1 - cx), d = Math.min(C, N - 1 - cz), f = new Float32Array((w + 1) * (d + 1) * 11); let y0 = 1e9, y1 = -1e9, o = 0;
      for (let z = 0; z <= d; z++) for (let x = 0; x <= w; x++, o += 11) { const i = (cz + z) * N + cx + x, y = h[i]; if (y < y0) y0 = y; if (y > y1) y1 = y;
        f[o] = -half + (cx + x) * cell; f[o + 1] = y; f[o + 2] = -half + (cz + z) * cell; f[o + 3] = this.nx[i]; f[o + 4] = this.ny[i]; f[o + 5] = this.nz[i]; f[o + 6] = this.col[i * 3]; f[o + 7] = this.col[i * 3 + 1]; f[o + 8] = this.col[i * 3 + 2];
        { const fm = this.formA; let a = this.nx[i], b = this.nz[i]; if (fm) { a = fm[i * 2]; b = fm[i * 2 + 1]; const l = 1 / Math.sqrt(1 + a * a + b * b); a *= l; b *= l; f[o + 3] = a; f[o + 4] = l; f[o + 5] = b; } // v72 (js/core.js VS_LIT unpacks it)
          f[o + 9] = this.stoneA ? -this.stoneA[i] / 255 : 0; f[o + 10] = 1 + Math.round((a * 0.5 + 0.5) * 1023) + 1024 * Math.round((b * 0.5 + 0.5) * 1023) + 1048576 * (this.trodA ? this.trodA[i] : 0); } }
      let m = old && old[q++]; if (m && !m.freed) R.groundSet(m, f); else { m = R.ground(f, ind(w, d, (cx + cz) % 2)); const r = C * cell / 2; m.bs = [-half + (cx + C / 2) * cell, (y0 + y1) / 2, -half + (cz + C / 2) * cell, Math.hypot(r, r, (y1 - y0) / 2) + 1]; }
      L.push(m);
    }
    this.terrain = L;
  }
  recolor(fn) { // recompute colors with new color function
    const N = this.N, s = this.spec, tex = this.colTexData;
    for (let iz = 0; iz < N; iz++) for (let ix = 0; ix < N; ix++) {
      const i = iz * N + ix, x = -this.half + ix * this.cell, z = -this.half + iz * this.cell;
      const c = fn(x, z, this.h[i], this.ny[i]); this.col[i * 3] = c[0]; this.col[i * 3 + 1] = c[1]; this.col[i * 3 + 2] = c[2];
      tex[i * 4] = c[0] * 255; tex[i * 4 + 1] = c[1] * 255; tex[i * 4 + 2] = c[2] * 255; tex[i * 4 + 3] = clamp(c[3] || 0, 0, 1) * 255;
    }
    R.texUpdate(this.colTex, N, N, tex); this.rebuildTerrainMesh();
  }
  heightAt(x, z) {
    const N = this.N, fx = clamp((x + this.half) / this.cell, 0, N - 1.001), fz = clamp((z + this.half) / this.cell, 0, N - 1.001);
    const ix = fx | 0, iz = fz | 0, tx = fx - ix, tz = fz - iz, h = this.h;
    return lerp(lerp(h[iz * N + ix], h[iz * N + ix + 1], tx), lerp(h[(iz + 1) * N + ix], h[(iz + 1) * N + ix + 1], tx), tz);
  }
  surfAt(x, z) { const N = this.N, ix = clamp(Math.round((x + this.half) / this.cell), 0, N - 1), iz = clamp(Math.round((z + this.half) / this.cell), 0, N - 1), i = iz * N + ix;
    if (this.ny[i] < 0.8) return 'stone'; return this.colTexData[i * 4 + 3] > 120 ? 'grass' : 'sand'; }
  slopeAt(x, z) { const N = this.N, ix = clamp(Math.round((x + this.half) / this.cell), 0, N - 1), iz = clamp(Math.round((z + this.half) / this.cell), 0, N - 1); return 1 - this.ny[iz * N + ix]; }
  // ------------------------------------------------ statics
  gb(x, z, detail) { const C = detail ? 24 : this.CH, map = detail ? this.dchunks : this.chunks; const k = Math.floor((x + this.half) / C) + ',' + Math.floor((z + this.half) / C); let g = map.get(k); if (!g) { g = new GB((map.size + 3) * 77); g.leaf = new GB(5); map.set(k, g); } return g; } /* v29 g.leaf: the chunk's leaf cards, drawn by their own program */
  place(fn, x, z, o) {
    o = o || {}; let y = o.y !== undefined ? o.y : this.heightAt(x, z) + (o.dy || 0);
    // v15: rocks, outcrops and scree must not hang in the air on a slope — sit them on the LOWEST ground under their footprint (the uphill side just sinks in)
    let lean = null;
    if (o.y === undefined && typeof fn === 'string' && ROCKY[fn]) { const rad = ROCKY[fn] * (o.s || 1), h0 = this.heightAt(x, z), K = LEAN[fn] || 0; let gx = (this.heightAt(x + rad, z) - this.heightAt(x - rad, z)) / (2 * rad), gz = (this.heightAt(x, z + rad) - this.heightAt(x, z - rad)) / (2 * rad);
      /* v66 on a steep side a level stone showed only its nose (a grey plate hanging on the green hill by Dothan): it leans with the ground it lies in, and lies as deep as the hollows under it ask */
      const gl = Math.hypot(gx, gz), k = K * clamp((gl - 0.12) / 0.2, 0, 1); gx *= k; gz *= k; let lo = h0; for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, c = Math.cos(a) * rad, d = Math.sin(a) * rad; for (const f of [1, 0.5]) lo = Math.min(lo, this.heightAt(x + c * f, z + d * f) - (gx * c + gz * d) * f); } y = lo - 0.04 + (o.dy || 0); if (k > 0) lean = [gx, gz]; }
    /* v18.34 a pyramid sits on the lowest ground under its base (on a slope its far side stood above the sand and you could walk in under it) */
    if (o.y === undefined && fn === 'pyramid') { const rad = ((o.args && o.args[0]) || 20) * 0.7 * (o.s || 1); let lo = y; for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8; for (const f of [1, 0.6]) lo = Math.min(lo, this.heightAt(x + Math.cos(a) * rad * f, z + Math.sin(a) * rad * f)); } y = lo; }
    const M = m4trs(m4(), x, y, z, o.ry || 0, 0, 0, o.s || 1, o.s || 1, o.s || 1);
    if (lean) { const q = 1 / Math.hypot(lean[0], 1, lean[1]), nx = -lean[0] * q, nz = -lean[1] * q, e = 1 / (1 + q); // the turn that takes straight up to the ground's own normal
      const T = m4(); T[0] = q + nz * nz * e; T[1] = -nx; T[2] = -nx * nz * e; T[4] = nx; T[5] = q; T[6] = nz; T[8] = -nx * nz * e; T[9] = -nz; T[10] = q + nx * nx * e;
      for (let c = 0; c < 3; c++) { const a = M[c * 4], b = M[c * 4 + 1], d = M[c * 4 + 2]; M[c * 4] = T[0] * a + T[4] * b + T[8] * d; M[c * 4 + 1] = T[1] * a + T[5] * b + T[9] * d; M[c * 4 + 2] = T[2] * a + T[6] * b + T[10] * d; } }
    const g = o.gb || this.gb(x, z, o.detail); const r = rng(o.seed || ((x * 73856093) ^ (z * 19349663)));
    const fit = !o.gb ? (fn === 'rockField' || fn === 'outcrop') && (o.s || 1) > 0.5 && (o.col === undefined && !o.noCol || o.col === 'fit' || o.stones) : !!o.fit && (o.s || 1) >= 1 && /^(rockField|outcrop)$/.test(kindOf(fn) || ''); /* (fit: the stages of other lands keep their own list of bodies) */ if (fit && (o.stones || o.col === 'fit') && G.EP && G.EP.joseph && (G.EP.joseph.npcs || []).some(n => Math.hypot(n.x - x, n.z - z) < 3.2 * (o.s || 1))) return { x, y, z }; /* (a scattered one never lands on somebody's place) */ if (o.col === 'fit') o = Object.assign({}, o, { col: null }); if (fit) G._stones = [];
    if (!(typeof fn === 'string' && G.FieldPlants.place(this,fn,x,z,o,r))) {
      (typeof fn === 'string' ? G.env[fn] : fn)(g, M, r, ...(o.args || []));
    }
    const kind = o.kind || (typeof fn === 'string' ? fn : kindOf(fn));
    /* boulders up to 7 m long had a body of 1 m: he walked into the stone and the lens stood inside it. Each big one is two crossed boxes, as wide as it is drawn */
    if (fit) { const k = o.s || 1, a0 = o.ry || 0, ca = Math.cos(a0), sa = Math.sin(a0); for (const b of G._stones) { const A = b.s[0] * k, B = b.s[2] * k, h = (b.at[1] + b.s[1] * 0.92) * k; if (Math.max(A, B) < 0.8 || h < 0.5) continue; const bx = b.at[0] * k, bz = b.at[2] * k;
        for (const [u, v, t] of [[1.76, 1, 0.8], [1.16, 1.7, 1]]) (typeof o.fit === 'function' ? o.fit : c => this.addCol(c))({ x: x + bx * ca + bz * sa, z: z - bx * sa + bz * ca, w: A * u, d: B * v, a: a0 + (b.ry || 0), y0: y - 1, y1: y + h * t, cam: h > 1.3, noTop: true, noClimb: true, stone: true }); }
      G._stones = null; if (o.col === undefined) o = Object.assign({}, o, { col: null }); }
    if ((kind === 'trough' || fn === G.env.trough) && !(o.args && o.args[0])) { const k = o.s || 1; this.still(x, y + 0.462 * k, z, [1.06 * k, 0.275 * k], { ry: o.ry || 0, deep: 0.5 }); }
    if (kind === 'oak' && o.col && o.col.r) o = Object.assign({}, o, { col: Object.assign({}, o.col, { r: Math.max(o.col.r, 0.8 * (o.s || 1)) }) }); /* v60 the trunk grew (models.js ×1.85–2.2) and its body did not: people stood half inside it */
    if (kind === 'well' || fn === G.env.well) { /* v59 one measure for the wall, the collider and whoever draws there; taller than he can jump, so nobody stands over the shaft */
      const basin = !!(o.args && o.args[0] && o.args[0].basin), w = basin ? G.BASIN : G.WELL; (this.wells || (this.wells = [])).push({ x, z, y, basin, a: (o.ry || 0) + Math.PI / 2 }); this.still(x, y + w.water * (o.s || 1), z, w.r * (o.s || 1), { deep: basin ? 0.95 : 1.7, soon: basin ? 2 : 2.6 });
      if (o.col !== null && !o.noCol && (o.col || !o.gb)) o = Object.assign({}, o, { col: { r: w.col * (o.s || 1), h: 1.9 } }); }
    if (o.col === undefined && kind && SOLID[kind] && !o.gb && !o.noCol) { const c = SOLID[kind](o.s || 1, o); if (c) o = Object.assign({}, o, { col: c }); }
    if (kind && !o.gb && /^(oak|olive|fig|acacia|pomegranate|palm|datePalm)$/.test(kind)) (this.canopy || (this.canopy = [])).push({ x, z, s: o.s || 1 }); /* v68 js/fieldplants.js under() */
    if (kind && /^(bush|desertShrub|tamarisk|pomegranate|fig|olive|reeds)$/.test(kind)) (this.shrubs || (this.shrubs = [])).push({ x, z, r: (kind === 'reeds' ? 1.2 : kind === 'bush' || kind === 'desertShrub' ? 1.3 : 2.2) * (o.s || 1), y1: y + (kind === 'bush' || kind === 'desertShrub' ? 1.9 : 4) * (o.s || 1) }); /* v31 low leaves a camera must not stand in */
    /* a slender leafy or hanging thing that is no wall: the play camera leans round it (game.js peekAt) instead of looking through it. veil: [radius, bottom, top] */
    const veil = o.veil || VEIL[kind || fn.name]; if (veil && !o.gb) { const k = o.s || 1; (this.veils || (this.veils = [])).push({ t: 'c', on: true, x, z, r: veil[0] * k, y0: y + veil[1] * k, y1: y + veil[2] * k }); }
    if (kind === 'shaduf' && !o.gb) { const k = o.s || 1, q = 2.25 * k; (this.veils || (this.veils = [])).push({ t: 'c', on: true, x: x + Math.sin(o.ry || 0) * q, z: z + Math.cos(o.ry || 0) * q, r: 0.3 * k, y0: y + 1.4 * k, y1: y + 2.3 * k }); } /* (its jar hangs at the end of the beam, at eye height) */
    if (o.col) this.addCol(Object.assign({ x, z, a: o.ry || 0, y0: y - (o.col.below || 0), y1: y + (o.col.h || 3) }, o.col)); /* (below: reaches down into the ground) */
    return { x, y, z };
  }
  finishStatics() {
    /* v18.85 trees, bushes and rocks the map scattered are put down now that every house, tent and wall stands; then no gatherable plant grows inside a building */
    if (this._defer) { const d = this._defer; this._defer = null; for (const f of d) f(); }
    if (this.nodes && this.nodes.length) this.nodes = this.nodes.filter(n => /reed/.test(n.type) || !this.inBuilding(n.x, n.z, 0.3));
    /* nor through a floor: under every roofed room the ground is trodden earth (blades stood between the floor tiles of the houses on the green) */
    if (this.colTexData) for (const q of this.roofs) if (q.k !== 'cave' && q.on !== false) this.bareBox(q);
    if (this.colTexData) { for (const w of this.wells || []) this.bare(w.x, w.z, 2.4); if (this._bare) { this._bare = 0; R.texUpdate(this.colTex, this.N, this.N, this.colTexData); } } /* v59 no grass grows up through the shaft */
    // v18.5: a chunk's vertices are plain JS numbers (8 bytes each); on a phone holding all of them while the GPU copies are made crashed the tab (iOS memory limit).
    // So each chunk is converted to one Float32Array, uploaded, handed to the cell-sort worker, and its JS array is released before the next chunk starts.
    for (const map of [this.chunks, this.dchunks]) for (const [k, g] of map) { const L = g.leaf; if (!L || !L.count) continue; const bs = L.bounds(), q = L.takeBlocks(), m = R.meshBlocks(q.blocks, q.n); m.bs = bs; m.leaf = true; m.leafR = L.leafR || 2; m.shadow = true; if (map === this.dchunks) m.cullDist = 75; this.statics.push(m); if (map === this.dchunks || !(G.Game && G.Game.cellAskBlocks && G.Game.cellAskBlocks(m, q))) q.blocks.length = 0; }
    for (const [k, g] of this.chunks) { if (!g.count) continue; const bs = g.bounds(), q = g.takeBlocks(); const m = R.meshStill(q.blocks, q.n); m.bs = bs; this.statics.push(m); if (!(G.Game && G.Game.cellAskBlocks && G.Game.cellAskBlocks(m, q))) q.blocks.length = 0; } // v18.12: uploaded from the blocks, then the blocks are handed to the worker (transferred = freed on the spot, not waiting for the garbage collector) // v17.3 P13: the worker sorts big chunks into 12 m cells
    for (const [k, g] of this.dchunks) { if (!g.count) continue; const bs = g.bounds(), q = g.takeBlocks(); const m = R.meshStill(q.blocks, q.n); m.bs = bs; m.cullDist = 75; m.shadow = true; this.statics.push(m); }
    G.FieldPlants.finish(this);
    if (this.trodA) { this.groundStones(); this.rebuildTerrainMesh(); } // v72
    this.chunks.clear(); this.dchunks.clear();
  }
  /* v59 the grass is gone round a point (the ground texture says where it grows); k: how much of it is left */
  bare(x, z, r, k = 0) { const N = this.N, T = this.colTexData, ix = Math.round((x + this.half) / this.cell), iz = Math.round((z + this.half) / this.cell), n = Math.ceil(r / this.cell) + 1; for (let j = iz - n; j <= iz + n; j++) for (let i = ix - n; i <= ix + n; i++) { if (i < 0 || j < 0 || i >= N || j >= N) continue; if (Math.hypot(i * this.cell - this.half - x, j * this.cell - this.half - z) > r) continue; const o = (j * N + i) * 4 + 3, v = Math.round(T[o] * k); if (T[o] > v) { T[o] = v; this._bare = 1; } } }
  /* the same under a floor: {x, z, hw, hd, ca, sa} */
  bareBox(q) { if (!this.colTexData) return; const m = this.cell * 0.7, n = Math.ceil((Math.hypot(q.hw, q.hd) + m) / this.cell), ix = Math.round((q.x + this.half) / this.cell), iz = Math.round((q.z + this.half) / this.cell);
    for (let j = iz - n; j <= iz + n; j++) for (let i = ix - n; i <= ix + n; i++) { const x = i * this.cell - this.half, z = j * this.cell - this.half, dx = x - q.x, dz = z - q.z; if (Math.abs(dx * q.ca - dz * q.sa) < q.hw + m && Math.abs(dx * q.sa + dz * q.ca) < q.hd + m) this.bare(x, z, 0.1); } }
  // ------------------------------------------------ collision (circles & oriented boxes)
  addCol(c) {
    c.on = c.on !== false; if (c.r) c.t = 'c'; else { c.t = 'b'; c.hw = c.w / 2; c.hd = c.d / 2; c.ca = Math.cos(c.a || 0); c.sa = Math.sin(c.a || 0); }
    if (c.y0 === undefined) { c.y0 = this.heightAt(c.x, c.z); c.y1 = c.y0 + (c.h || 3); }
    const ext = (c.t === 'c' ? c.r : Math.hypot(c.hw, c.hd)) + 0.9; const H = this.HC; /* v18.42 a margin as wide as the widest mover (the wagon's 0.8 probe): near() looks in one cell, and things touching from the next cell slipped 30 cm into walls and trees */
    for (let gx = Math.floor((c.x - ext) / H); gx <= Math.floor((c.x + ext) / H); gx++) for (let gz = Math.floor((c.z - ext) / H); gz <= Math.floor((c.z + ext) / H); gz++) {
      const k = gx * 10007 + gz; let a = this.hash.get(k); if (!a) { a = []; this.hash.set(k, a); } a.push(c);
    }
    this.cols.push(c); return c;
  }
  dropCol(c) { c.on = false; const i = this.cols.indexOf(c); if (i < 0) return; this.cols.splice(i, 1); const H = this.HC, ext = (c.t === 'c' ? c.r : Math.hypot(c.hw, c.hd)) + 0.9; for (let gx = Math.floor((c.x - ext) / H); gx <= Math.floor((c.x + ext) / H); gx++) for (let gz = Math.floor((c.z - ext) / H); gz <= Math.floor((c.z + ext) / H); gz++) { const a = this.hash.get(gx * 10007 + gz), j = a ? a.indexOf(c) : -1; if (j >= 0) a.splice(j, 1); } }
  /* v18.85 is (x, z) inside a building, tent, pyramid or cave mouth (a solid box wider than a fence), or under a walk-in roof? (m: how far outside it still counts · above: only walls that reach higher than this, for a tree's crown) */
  inBuilding(x, z, m, above) { m = m || 0; const H = this.HC, seen = new Set(); for (let gx = Math.floor((x - m) / H); gx <= Math.floor((x + m) / H); gx++) for (let gz = Math.floor((z - m) / H); gz <= Math.floor((z + m) / H); gz++) for (const c of this.hash.get(gx * 10007 + gz) || []) { if (seen.has(c)) continue; seen.add(c); if (!c.on || c.stone || c.t !== 'b' || c.hw < 0.3 || c.hd < 0.3 || c.npcOnly || (above !== undefined && c.y1 < above)) continue; const dx = x - c.x, dz = z - c.z, lx = dx * c.ca - dz * c.sa, lz = dx * c.sa + dz * c.ca; if (Math.abs(lx) < c.hw + m && Math.abs(lz) < c.hd + m) return true; }
    for (const r of this.roofs || []) { if (above !== undefined && r.y < above) continue; const dx = x - r.x, dz = z - r.z, ca = Math.cos(r.a || 0), sa = Math.sin(r.a || 0), lx = dx * ca - dz * sa, lz = dx * sa + dz * ca; if (Math.abs(lx) < r.w / 2 + m && Math.abs(lz) < r.d / 2 + m) return true; } return false; }
  near(x, z) { return this.hash.get(Math.floor(x / this.HC) * 10007 + Math.floor(z / this.HC)) || NONE; }
  collide(p, r, y) {
    const list = this.near(p.x, p.z);
    for (const c of list) {
      if (!c.on || (c.rail && p.jumpAir?.rail?.c===c) || (c.seat && (p._rest || p.onSeat === c))) continue; /* v60 seat: whoever sits on it, or is just getting up (js/seats.js) */ if (y !== undefined && (c.npcOnly || y > c.y1 - 0.05 || y + 1.6 < c.y0)) continue; /* on a flight of steps the platform they lead onto is not a wall: its edge is the next riser (a dais, a quay) */ if (y !== undefined && c.t === 'b' && !c.noTop && c.y1 - y < 0.75 && this.stairHash && this.stairAt(p.x, p.z) !== null) continue;
      if (c.t === 'c') { const dx = p.x - c.x, dz = p.z - c.z, R2 = r + c.r; const d2 = dx * dx + dz * dz; if (d2 < R2 * R2 && d2 > 1e-8) { const d = Math.sqrt(d2); p.x = c.x + dx / d * R2; p.z = c.z + dz / d * R2; p.hit = c; } }
      else {
        const dx = p.x - c.x, dz = p.z - c.z; const lx = dx * c.ca - dz * c.sa, lz = dx * c.sa + dz * c.ca;
        const qx = clamp(lx, -c.hw, c.hw), qz = clamp(lz, -c.hd, c.hd); let ex = lx - qx, ez = lz - qz; const d2 = ex * ex + ez * ez;
        if (d2 < r * r) {
          let nlx, nlz;
          if (d2 > 1e-8) { const d = Math.sqrt(d2); nlx = qx + ex / d * r; nlz = qz + ez / d * r; }
          else { const pxp = c.hw - lx, pxn = lx + c.hw, pzp = c.hd - lz, pzn = lz + c.hd, m = Math.min(pxp, pxn, pzp, pzn); nlx = lx; nlz = lz; if (m === pxp) nlx = c.hw + r; else if (m === pxn) nlx = -c.hw - r; else if (m === pzp) nlz = c.hd + r; else nlz = -c.hd - r; }
          p.x = c.x + nlx * c.ca + nlz * c.sa; p.z = c.z - nlx * c.sa + nlz * c.ca; p.hit = c;
        }
      }
    }
  }
  settle(p, r, y) {
    const x = p.x, z = p.z;
    this.collide(p, r, y);
    if (p.x !== x || p.z !== z) this.collide(p, r, y);
  }
  /* swept move: walk p by (dx,dz) in steps no longer than half the radius, resolving walls after every step, so a fast
     dash, a dodge roll or a long frame can't tunnel through a thin wall. Two passes per step settle corners. */
  move(p, dx, dz, r, y) {
    const L = Math.hypot(dx, dz), n = Math.min(12, Math.max(1, Math.ceil(L / Math.max(0.08, r * 0.5))));
    for (let i = 0; i < n; i++) { p.x += dx / n; p.z += dz / n; this.settle(p, r, y); }
    return p;
  }
  // ------------------------------------------------ roofs (for the indoor camera) & keep-out zones (pits) & ladders
  /* v18.85 something overhead that keeps the rain off but is no room (an awning, a booth's leafy top): rain cover only, the camera ignores it */
  addCover(x, z, w, d, a, y) { const c = { x, z, w, d, hw: w / 2, hd: d / 2, a: a || 0, ca: Math.cos(a || 0), sa: Math.sin(a || 0), y }; (this.covers || (this.covers = [])).push(c); return c; }
  coverAt(x, z, y) { for (const c of this.covers || []) { if (c.y < y + 1.3 || c.y > y + 5) continue; const dx = x - c.x, dz = z - c.z, lx = dx * c.ca - dz * c.sa, lz = dx * c.sa + dz * c.ca; if (Math.abs(lx) <= c.hw && Math.abs(lz) <= c.hd) return c; } return null; }
  /* a goat-hair tent (models.js env.tent) is open in front: its back, its sides, the gathered door cloths, the poles and the few things in it are solid, and
     under its roof you are inside. (x, z, a, s) is where the model stands, how it is turned and its scale; add: who puts the colliders in (a stage that comes and goes) */
  addTent(x, z, a, s = 1, y = this.heightAt(x, z), add = null) { const ca = Math.cos(a), sa = Math.sin(a); for (const c of World.TENT) { const q = { x: x + (c.dx * ca + c.dz * sa) * s, z: z + (-c.dx * sa + c.dz * ca) * s, y0: y - 0.4, y1: y + c.h * s, cam: !!c.cam }; if (c.r) q.r = c.r * s; else { q.w = c.w * s; q.d = c.d * s; q.a = a; } add ? add(q) : this.addCol(q); }
    if (!add) this.addRoof({ x, z, w: 5.6 * s, d: 3.6 * s, a, y: y + 2.35 * s, k: 'tent' }); }
  /* stairs and ramps: a drawn flight is a surface you really walk up and down. (x, z, a) is where the model stands and how it is turned
     (the same turn as a collider's a); u0..u1 x va..vb is the footprint in the model's own metres; the flight rises from (v0, y0) to (v1, y1)
     and is level beyond both ends (a landing). n: the number of steps, the first riser at v0, the last tread ending at v1 (without n: a plain ramp). y: the height the model stands on. The hero's ground comes from stairAt() (through the
     episode's floor, so "a floor more than a step above your feet is a wall" keeps the flank and the back solid); the world's other
     walkers go round it (npc: true lets them use it). */
  addStair(o) { const s = Object.assign({ a: 0, y: 0 }, o); s.ca = Math.cos(s.a); s.sa = Math.sin(s.a); if (s.va > s.vb) { const t = s.va; s.va = s.vb; s.vb = t; } s.y0 += s.y; s.y1 += s.y;
    const cu = (s.u0 + s.u1) / 2, cv = (s.va + s.vb) / 2, w = s.u1 - s.u0, d = s.vb - s.va; s.cx = s.x + cu * s.ca + cv * s.sa; s.cz = s.z - cu * s.sa + cv * s.ca; s.r = Math.hypot(w, d) / 2 + 0.35;
    const H = this.stairHash || (this.stairHash = new Map()), C = 8; (this.stairs || (this.stairs = [])).push(s);
    for (let gx = Math.floor((s.cx - s.r) / C); gx <= Math.floor((s.cx + s.r) / C); gx++) for (let gz = Math.floor((s.cz - s.r) / C); gz <= Math.floor((s.cz + s.r) / C); gz++) { const k = gx * 10007 + gz; let a = H.get(k); if (!a) H.set(k, a = []); a.push(s); }
    if (!s.npc) s.col = this.addCol({ x: s.cx, z: s.cz, w, d, a: s.a, y0: Math.min(s.y0, s.y1) - 0.5, y1: Math.max(s.y0, s.y1), npcOnly: true, cam: false, noTop: true, noClimb: true });
    return s; }
  stairY(s, v) { if (s.n) { /* n steps: level on each tread, rising over the last part of it before the next riser: feet on the treads, and the body goes up without a jolt (the top tread is the landing's own height) */
      const L = (s.v1 - s.v0) / s.n, q = (v - s.v0) / L, e = 0.7; if (q >= s.n) return s.y1; if (q <= -e) return s.y0; const k = Math.floor(q); let r = k >= s.n - 1 ? 0 : (q - k - (1 - e)) / e; r = r <= 0 ? 0 : r * r * (3 - 2 * r); return s.y0 + (k + 1 + r) * (s.y1 - s.y0) / s.n; }
    const t = s.v1 === s.v0 ? 1 : (v - s.v0) / (s.v1 - s.v0); return s.y0 + (s.y1 - s.y0) * (t < 0 ? 0 : t > 1 ? 1 : t); }
  stairAt(x, z) { const H = this.stairHash; if (!H) return null; const L = H.get(Math.floor(x / 8) * 10007 + Math.floor(z / 8)); if (!L) return null; let best = null;
    for (let i = 0; i < L.length; i++) { const s = L[i]; if (s.on === false) continue; const ex = x - s.x, ez = z - s.z, u = ex * s.ca - ez * s.sa, v = ex * s.sa + ez * s.ca; if (u < s.u0 || u > s.u1 || v < s.va || v > s.vb) continue;
      const y = this.stairY(s, v); if (best === null || y > best) best = y; }
    return best; }
  /* would a walker with his feet at y, going from (ox, oz) to (x, z), walk into a flight from outside? Its flank is a wall (past the flank only what is level with the feet is
     open: a roof's landing), its two ends let him on where they are no more than a step high. */
  stairWall(ox, oz, x, z, y) { const H = this.stairHash; if (!H) return false; const L = H.get(Math.floor(x / 8) * 10007 + Math.floor(z / 8)); if (!L) return false; const M = 0.25; /* how far the body stays from it */
    for (let i = 0; i < L.length; i++) { const s = L[i]; if (s.on === false) continue; const ex = x - s.x, ez = z - s.z, u = ex * s.ca - ez * s.sa, v = ex * s.sa + ez * s.ca; if (u < s.u0 - M || u > s.u1 + M || v < s.va - M || v > s.vb + M) continue;
      const fx = ox - s.x, fz = oz - s.z, ou = fx * s.ca - fz * s.sa, ov = fx * s.sa + fz * s.ca, side = ou < s.u0 || ou > s.u1; if (!side && ov >= s.va && ov <= s.vb) continue; /* he is on it already */
      if (side) { if (v < s.va || v > s.vb) continue; const d1 = u < s.u0 ? s.u0 - u : u > s.u1 ? u - s.u1 : 0, d0 = ou < s.u0 ? s.u0 - ou : ou - s.u1; if (d1 < d0 - 1e-4 && this.stairY(s, v) > y + 0.12) return true; } /* only a step that goes closer is stopped: he can always walk away */
      else { if (u < s.u0 || u > s.u1) continue; const d1 = v < s.va ? s.va - v : v > s.vb ? v - s.vb : 0, d0 = ov < s.va ? s.va - ov : ov - s.vb; if (d1 < d0 - 1e-4 && this.stairY(s, v < s.va ? s.va : v > s.vb ? s.vb : v) > y + 0.4) return true; } }
    return false; }
  /* someone walking along a flight keeps his shoulder out of its side (like a collider's push, a little at a time so that nothing jumps) */
  stairPush(p, y) { const H = this.stairHash; if (!H) return; const L = H.get(Math.floor(p.x / 8) * 10007 + Math.floor(p.z / 8)); if (!L) return; const M = 0.25;
    for (let i = 0; i < L.length; i++) { const s = L[i]; if (s.on === false) continue; const ex = p.x - s.x, ez = p.z - s.z, u = ex * s.ca - ez * s.sa, v = ex * s.sa + ez * s.ca; if (v < s.va || v > s.vb || u >= s.u0 && u <= s.u1 || u < s.u0 - M || u > s.u1 + M || this.stairY(s, v) <= y + 0.12) continue;
      const d = u < s.u0 ? -Math.min(0.03, u - s.u0 + M) : Math.min(0.03, s.u1 + M - u); p.x += d * s.ca; p.z -= d * s.sa; } }
  addRoof(o) { const r = Object.assign({ a: 0 }, o); r.ca = Math.cos(r.a); r.sa = Math.sin(r.a); r.hw = r.w / 2; r.hd = r.d / 2; this.roofs.push(r); return r; }
  roofAt(x, z, y) { // the lowest roof above a standing person at (x, y, z), or null
    let best = null;
    for (const r of this.roofs) { if (r.on === false) continue; const dx = x - r.x, dz = z - r.z, lx = dx * r.ca - dz * r.sa, lz = dx * r.sa + dz * r.ca;
      if (Math.abs(lx) > r.hw || Math.abs(lz) > r.hd) continue; if (r.y < y + 1.3 || r.y > y + 9) continue; if (!best || r.y < best.y) best = r; }
    return best;
  }
  inRoof(x, z, y, skip, hx, hz) { // a roofed room that contains this point (for keeping the camera out of rooms the hero isn't in)
    for (const r of this.roofs) { if (r === skip || r.on === false) continue; const dx = x - r.x, dz = z - r.z, lx = dx * r.ca - dz * r.sa, lz = dx * r.sa + dz * r.ca;
      if (Math.abs(lx) < r.hw + 0.2 && Math.abs(lz) < r.hd + 0.2 && y < r.y + 0.35 && y > r.y - 7) { if (hx !== undefined) { const ex = hx - r.x, ez = hz - r.z; if (Math.abs(ex * r.ca - ez * r.sa) < r.hw && Math.abs(ex * r.sa + ez * r.ca) < r.hd) continue; } /* v59b he stands under this roof too (Joseph's cell lies inside the row of cells): it is his own room, the lens may stay in it */ return r; } }
    return null;
  }
  addAvoid(c) { c.on = c.on !== false; this.avoids.push(c); return c; }
  /* keep a walker out of holes and other no-go circles: a point inside is pushed back to the rim, and a step that would
     cut across one is bent along the rim instead, so cutscene walkers go round a pit instead of floating over it */
  avoid(p, fx, fz) {
    for (const c of this.avoids) { if (!c.on) continue; const dx = p.x - c.x, dz = p.z - c.z, d = Math.hypot(dx, dz);
      if (d < c.r) { if (fx !== undefined && Math.hypot(fx - c.x, fz - c.z) < c.r - 0.05) continue; // already inside on purpose (Joseph in the pit)
        const k = d > 1e-4 ? c.r / d : 1; p.x = c.x + (d > 1e-4 ? dx : 1) * k; p.z = c.z + (d > 1e-4 ? dz : 0) * k; } }
    return p;
  }
  avoidSteer(x, z, tx, tz) { // returns a waypoint to head for instead of (tx,tz) if the straight line crosses a keep-out circle
    for (const c of this.avoids) { if (!c.on) continue; const vx = tx - x, vz = tz - z, L2 = vx * vx + vz * vz; if (L2 < 1e-6) continue;
      const t = clamp(((c.x - x) * vx + (c.z - z) * vz) / L2, 0, 1), px = x + vx * t, pz = z + vz * t, d = Math.hypot(px - c.x, pz - c.z);
      if (d >= c.r + 0.3 || Math.hypot(tx - c.x, tz - c.z) < c.r) continue;
      // go to the rim point on the side of the line, a little beyond the circle
      let ox = px - c.x, oz = pz - c.z, ol = Math.hypot(ox, oz); if (ol < 1e-3) { ox = -vz; oz = vx; ol = Math.hypot(ox, oz); }
      const R2 = c.r + 0.9; return [c.x + ox / ol * R2, c.z + oz / ol * R2]; }
    return null;
  }
  addLadder(o) { const l = Object.assign({ a: 0, w: 0.8 }, o); this.ladders.push(l); return l; }
  // ray from a to b against tall boxes/circles, returns fraction 0..1
  /* v18.24 can an eye at A see B? Any wall-like box (taller than 1.3 m, camera flag or not) between them blocks; used for name tags */
  sees(ax, ay, az, bx, by, bz) { const L = Math.hypot(bx - ax, bz - az), steps = Math.max(2, Math.ceil(L / (this.HC * 0.5))); const seen = this._seeSet || (this._seeSet = new Set()); seen.clear();
    for (let i = 0; i <= steps; i++) { const x = ax + (bx - ax) * i / steps, z = az + (bz - az) * i / steps;
      for (const c of this.near(x, z)) { if (!c.on || c.t !== 'b' || seen.has(c) || c.y1 - c.y0 < 1.3) continue; seen.add(c);
        const dx0 = ax - c.x, dz0 = az - c.z, dx1 = bx - c.x, dz1 = bz - c.z; const o = [dx0 * c.ca - dz0 * c.sa, ay, dx0 * c.sa + dz0 * c.ca], e = [dx1 * c.ca - dz1 * c.sa, by, dx1 * c.sa + dz1 * c.ca];
        const d = [e[0] - o[0], e[1] - o[1], e[2] - o[2]], mn = [-c.hw, c.y0, -c.hd], mx = [c.hw, c.y1, c.hd]; let t0 = 0, t1 = 1, ok = true;
        for (let k = 0; k < 3; k++) { if (Math.abs(d[k]) < 1e-9) { if (o[k] < mn[k] || o[k] > mx[k]) { ok = false; break; } } else { let u = (mn[k] - o[k]) / d[k], v = (mx[k] - o[k]) / d[k]; if (u > v) [u, v] = [v, u]; t0 = Math.max(t0, u); t1 = Math.min(t1, v); if (t0 > t1) { ok = false; break; } } }
        if (ok && t0 > 0.02 && t0 < 0.98) return false; } }
    return true; }
  ray(ax, ay, az, bx, by, bz, caveSurface = false) {
    let best = 1;
    const seen = this._raySet || (this._raySet = new Set());
    seen.clear();
    let previousCell;
    const steps = 6;
    for (let i = 0; i <= steps; i++) {
      const x = lerp(ax, bx, i / steps), z = lerp(az, bz, i / steps);
      const cell = this.hash.get(Math.floor(x / this.HC) * 10007 + Math.floor(z / this.HC));
      if (!cell || cell === previousCell) continue;
      previousCell = cell;
      for (const c of cell) {
        if (!c.on || c.ajar || seen.has(c) || !c.cam && !(this.roomRay && c.t === 'b' && c.y1 - c.y0 >= 1.5) || (caveSurface && c.caveShell)) continue; seen.add(c);
        let t = 1;
        if (c.t === 'b') {
          const tr = (px, pz) => { const dx = px - c.x, dz = pz - c.z; return [dx * c.ca - dz * c.sa, dx * c.sa + dz * c.ca]; };
          const A = tr(ax, az), Bq = tr(bx, bz); const d = [Bq[0] - A[0], by - ay, Bq[1] - A[1]]; const o = [A[0], ay, A[1]];
          const mn = [-c.hw, c.y0, -c.hd], mx = [c.hw, c.camTop ?? c.y1, c.hd]; let t0 = 0, t1 = 1, ok = true;
          for (let k = 0; k < 3; k++) { if (Math.abs(d[k]) < 1e-9) { if (o[k] < mn[k] || o[k] > mx[k]) { ok = false; break; } } else { let u = (mn[k] - o[k]) / d[k], v = (mx[k] - o[k]) / d[k]; if (u > v) [u, v] = [v, u]; t0 = Math.max(t0, u); t1 = Math.min(t1, v); if (t0 > t1) { ok = false; break; } } }
          if (ok) t = t0;
        }
        if (t < best) best = t;
      }
    }
    return best;
  }
}

// =================================================================== ENVIRONMENT LIGHTING (time of day)
const KEYS1 = [ // hour, sunCol, skyAmb, gndAmb, skyTop, skyHor, fog, cloud
  [0, [0.10, 0.13, 0.22], [0.16, 0.2, 0.32], [0.08, 0.08, 0.12], [0.03, 0.05, 0.13], [0.09, 0.12, 0.22], [0.09, 0.11, 0.19], [0.22, 0.25, 0.35]],
  [3.9, [0.11, 0.135, 0.23], [0.165, 0.2, 0.32], [0.08, 0.08, 0.12], [0.04, 0.06, 0.15], [0.12, 0.14, 0.24], [0.12, 0.13, 0.21], [0.26, 0.27, 0.37]], /* v18.35 a longer dawn: night → blue hour → sunrise */
  [5.0, [0.34, 0.3, 0.4], [0.26, 0.27, 0.38], [0.14, 0.13, 0.16], [0.14, 0.2, 0.36], [0.52, 0.42, 0.46], [0.44, 0.38, 0.42], [0.58, 0.5, 0.56]],
  [6.0, [1.0, 0.62, 0.4], [0.45, 0.42, 0.48], [0.3, 0.24, 0.2], [0.32, 0.42, 0.62], [0.98, 0.72, 0.55], [0.86, 0.7, 0.6], [1.0, 0.82, 0.72]],
  [8.0, [1.08, 0.94, 0.77], [0.51, 0.57, 0.67], [0.38, 0.34, 0.28], [0.18, 0.48, 0.90], [0.74, 0.87, 0.93], [0.74, 0.84, 0.88], [1.0, 0.98, 0.95]],
  [12, [1.10, 1.03, 0.9], [0.53, 0.61, 0.73], [0.40, 0.38, 0.31], [0.13, 0.46, 0.92], [0.60, 0.86, 0.98], [0.62, 0.82, 0.90], [1.0, 1.0, 1.0]],
  [16.5, [1.10, 0.92, 0.70], [0.51, 0.56, 0.66], [0.38, 0.33, 0.27], [0.20, 0.46, 0.86], [0.84, 0.86, 0.86], [0.82, 0.83, 0.82], [1.0, 0.96, 0.92]],
  [18.6, [1.05, 0.5, 0.3], [0.42, 0.36, 0.44], [0.3, 0.2, 0.18], [0.29, 0.32, 0.58], [1.0, 0.68, 0.41], [0.80, 0.63, 0.61], [1.0, 0.7, 0.6]],
  [19.7, [0.5, 0.3, 0.36], [0.28, 0.27, 0.38], [0.16, 0.13, 0.16], [0.14, 0.16, 0.34], [0.6, 0.38, 0.42], [0.46, 0.32, 0.38], [0.66, 0.48, 0.52]], /* v18.35 a longer dusk */
  [20.8, [0.22, 0.19, 0.3], [0.2, 0.21, 0.33], [0.1, 0.09, 0.13], [0.06, 0.08, 0.2], [0.24, 0.2, 0.3], [0.18, 0.16, 0.26], [0.34, 0.3, 0.4]],
  [21.9, [0.1, 0.13, 0.22], [0.16, 0.2, 0.32], [0.08, 0.08, 0.12], [0.03, 0.05, 0.13], [0.09, 0.12, 0.22], [0.09, 0.11, 0.19], [0.22, 0.25, 0.35]],
  [24, [0.10, 0.13, 0.22], [0.16, 0.2, 0.32], [0.08, 0.08, 0.12], [0.03, 0.05, 0.13], [0.09, 0.12, 0.22], [0.09, 0.11, 0.19], [0.22, 0.25, 0.35]]];
/* v62 the colour script by hour (G.GFX.hours): every hour a picture of its own. Dawn soft pink and pale gold with blue shade, a clear morning, a bright noon under a
   deep blue zenith, a golden hour that is really golden with violet-blue shade and a glowing horizon, dusk from rose to violet, a deep blue night under a cool bright moon.
   The fog column is the sky's foot: the air and the sky are one colour. These are final: the v41 pull toward cream and grey is not laid over them. */
const KEYS2 = [ // hour, sunCol, skyAmb, gndAmb, skyTop, skyHor, fog, cloud
  [0, [0.11, 0.145, 0.25], [0.15, 0.195, 0.33], [0.07, 0.075, 0.12], [0.025, 0.045, 0.14], [0.08, 0.12, 0.24], [0.08, 0.11, 0.21], [0.22, 0.26, 0.38]],
  [3.9, [0.12, 0.15, 0.255], [0.155, 0.195, 0.33], [0.07, 0.075, 0.12], [0.035, 0.055, 0.16], [0.11, 0.14, 0.27], [0.11, 0.13, 0.23], [0.26, 0.28, 0.40]],
  [5.0, [0.36, 0.30, 0.42], [0.27, 0.28, 0.42], [0.14, 0.13, 0.17], [0.14, 0.22, 0.46], [0.62, 0.40, 0.50], [0.52, 0.37, 0.47], [0.66, 0.50, 0.60]],
  [6.0, [1.10, 0.74, 0.50], [0.53, 0.48, 0.62], [0.34, 0.27, 0.24], [0.26, 0.44, 0.82], [1.00, 0.66, 0.56], [0.95, 0.65, 0.58], [1.00, 0.80, 0.72]],
  [7.0, [1.12, 0.90, 0.66], [0.53, 0.56, 0.70], [0.38, 0.32, 0.27], [0.18, 0.46, 0.88], [0.96, 0.82, 0.72], [0.93, 0.81, 0.73], [1.00, 0.93, 0.86]],
  [8.5, [1.12, 0.98, 0.80], [0.53, 0.60, 0.72], [0.39, 0.35, 0.29], [0.12, 0.42, 0.88], [0.70, 0.86, 0.96], [0.72, 0.86, 0.94], [1.00, 0.99, 0.97]],
  [12, [1.14, 1.05, 0.90], [0.54, 0.62, 0.75], [0.41, 0.38, 0.31], [0.08, 0.36, 0.86], [0.62, 0.84, 0.98], [0.66, 0.85, 0.97], [1.00, 1.00, 1.00]],
  [15.5, [1.14, 1.00, 0.80], [0.53, 0.59, 0.72], [0.40, 0.36, 0.29], [0.11, 0.38, 0.84], [0.74, 0.85, 0.92], [0.76, 0.85, 0.91], [1.00, 0.98, 0.95]],
  [17.3, [1.20, 0.84, 0.50], [0.47, 0.48, 0.66], [0.38, 0.29, 0.23], [0.15, 0.39, 0.82], [1.00, 0.82, 0.56], [0.97, 0.79, 0.57], [1.00, 0.88, 0.70]],
  [18.5, [1.16, 0.58, 0.30], [0.43, 0.38, 0.56], [0.33, 0.23, 0.21], [0.20, 0.29, 0.70], [1.00, 0.62, 0.36], [0.94, 0.59, 0.40], [1.00, 0.68, 0.50]],
  [19.4, [0.56, 0.32, 0.42], [0.33, 0.28, 0.46], [0.18, 0.14, 0.18], [0.14, 0.16, 0.44], [0.80, 0.42, 0.48], [0.60, 0.36, 0.48], [0.78, 0.50, 0.58]],
  [20.6, [0.22, 0.20, 0.34], [0.21, 0.22, 0.37], [0.10, 0.09, 0.14], [0.06, 0.08, 0.24], [0.26, 0.21, 0.40], [0.20, 0.17, 0.32], [0.36, 0.31, 0.44]],
  [21.9, [0.11, 0.145, 0.25], [0.15, 0.195, 0.33], [0.07, 0.075, 0.12], [0.025, 0.045, 0.14], [0.08, 0.12, 0.24], [0.08, 0.11, 0.21], [0.22, 0.26, 0.38]],
  [24, [0.11, 0.145, 0.25], [0.15, 0.195, 0.33], [0.07, 0.075, 0.12], [0.025, 0.045, 0.14], [0.08, 0.12, 0.24], [0.08, 0.11, 0.21], [0.22, 0.26, 0.38]]];
/* v63 ONE small model of the air (G.Atmo, switch G.GFX.atmo): a single scattering in a flat layer of air, fitted, worked out here once per frame; no loop per pixel.
   From the height of the light and ONE number for the haze (turbidity: 1.6 clear hills … 3 a river valley … 6 and more dust) it gives
     the colour of the sun after its path through the air (white at noon, gold when low, orange-red at the rim of the land), the moon dim and cool,
     the three colours of the sky: overhead, at the rim of the land beside the light, and how that rim changes under the light and opposite it
       (a warm bright band under a low sun, the rose band and under it the blue shadow of the earth opposite),
     the light of the sky and of the ground on things, warmer on the faces turned to the low sun's side of the sky and cooler on the others,
     and how the distance fades: blue goes first (far things turn blue, then pale), into the colour the rim of the sky has in that direction.
   Numbers to start from: Rayleigh 5.8, 13.5, 33.1 e-6 per metre over 8 km; haze 2e-5 x turbidity over 1.2 km; ozone, which takes orange out of long paths (the deep blue
   overhead at dusk, the rose of the far side); the length of the path by the height of the light (Kasten and Young). Then fitted by eye: see the a… values of G.GFX.
   The hand keys above stay as the BRIGHTNESS of every hour (an exposure, and the art of the night); every colour comes from here. */
const Atmo = G.Atmo = { turb: 2.2, want: 2.2, tint: [1, 1, 1], wantTint: [1, 1, 1] };
{ const AR = [0.0464, 0.108, 0.265], AO = [0.022, 0.030, 0.002], AMC = [0.96, 1, 1.05], A3 = [0, 1, 2], MOON = [0.74, 0.9, 1.2];
  const aMass = mu => { const m = clamp(mu, 0, 1), z = Math.acos(m) * 57.29578; return 1 / (m + 0.50572 * Math.pow(96.07995 - z, -1.6364)); };
  const aLum = c => 0.3 * c[0] + 0.59 * c[1] + 0.11 * c[2], pR = x => 0.0597 * (1 + x * x), pM = x => 0.4224 / (12.566 * Math.pow(1.5776 - 1.52 * x, 1.5)); // (haze: Henyey-Greenstein, g = 0.76)
  /* one light at height mu (the sine; under the rim of the land it is negative) in air of turbidity T: its own colour after the path, the sky overhead, the rim of the
     land beside it, under it and opposite it. L = phase · mv/(mv − ms) · (e^(−τ·ms) − e^(−τ·mv)), mv and ms = the lengths of the view's and the light's path. */
  Atmo.part = function (mu, T, tint) {
    const ms = aMass(mu) * (1 + 7 * Math.max(-mu, 0)), tM = 0.024 * T, c = Math.sqrt(Math.max(0, 1 - mu * mu)), MH = 9, mq = Math.min(ms, 13);
    const sc = (mv, ct, kM, kS) => A3.map(i => { const t = AR[i] + tM * AMC[i], m2 = ms * kS, d = mv - m2, slab = Math.abs(d) < 0.01 ? t * mv * Math.exp(-t * mv) : mv / d * (Math.exp(-t * m2) - Math.exp(-t * mv));
      return (AR[i] * pR(ct) + tM * AMC[i] * tint[i] * kM * pM(ct)) / t * slab * Math.exp(-AO[i] * (m2 + mv * 0.4)); });
    // (kS: the light that reaches the air under the sun has come a shorter way than the light that reaches the air on the far side; the sun's own colour stops at orange)
    return { ms, sun: A3.map(i => Math.exp(-(AR[i] + tM * AMC[i] + AO[i]) * mq)), zen: sc(1, mu, 0.04 * T, 1), hor: sc(MH, 0, 1, 1), horS: sc(MH, Math.min(c, 0.93), 1, 0.7), horA: sc(MH, -c, 1, 1.7) };
  };
  Atmo.apply = function (e, hour) {
    const g = G.GFX, k = clamp(g.atmo, 0, 1), wx = (G.Weather && G.Weather.cur) || {};
    Atmo.turb += (Atmo.want - Atmo.turb) * 0.03; for (let i = 0; i < 3; i++) Atmo.tint[i] += (Atmo.wantTint[i] - Atmo.tint[i]) * 0.03; // the air changes over seconds, never in a jump
    const T = clamp((Atmo.turb + (wx.dust || 0) * 3.5 + (wx.fog || 0) * 2 + (wx.rain || 0) * 1.5) * (g.turb || 1), 1, 14);
    // the heights of the sun (it goes on under the rim of the land) and of the moon, on the paths drawn below
    const dT = (hour - 5.8) / 13, sa = dT * Math.PI, sy = Math.sin(sa) * 0.74 + 0.05, mu = dT < -0.45 || dT > 1.45 ? -0.7 : sy / Math.hypot(Math.cos(sa), sy, 0.5);
    const nt = Math.min(((hour + 24 - 19.5) % 24) / 10.5, 1), my = Math.sin(nt * Math.PI) * 0.8 + 0.2, mm = my / Math.hypot(Math.cos(nt * Math.PI), my, 0.3);
    const night = clamp(1 - smooth(4.3, 6.3, hour) + smooth(18.9, 21.3, hour), 0, 1), tw = Math.exp(30 * Math.min(mu, 0)), Em = 0.004; // tw: what is left of the sun's light once it is under the rim
    const S = Atmo.part(mu, T, Atmo.tint), M = Atmo.part(mm, T * 0.8, [1, 1, 1]), add = (a, b) => a.map((v, i) => v * tw + b[i] * Em * MOON[i]);
    const zen = add(S.zen, M.zen), hor = add(S.hor, M.hor), horS = add(S.horS, M.hor), horA = add(S.horA, M.hor);
    const low = smooth(0.5, 0.08, mu) * Math.pow(tw, 0.3), up = smooth(-0.04, 0.08, mu), nk = smooth(0.35, 0.75, night), gold = low * up;
    const unit = c => { const l = aLum(c) || 1e-9; return c.map(v => v / l); };
    const at = (u, key, sat, lv) => { const kl = aLum(key) * (lv === undefined ? 1 : lv); return key.map((v, i) => v + (Math.max(0, kl * (1 + (u[i] - 1) * sat)) - v) * k); }; // the model's colour at the key's brightness
    // the light: the sun itself; once it has set, the glow of the sky it left; by night the moon in the colour the night was painted with
    const uz = unit(zen), direct = unit(S.sun), glow = unit(horS), keyL = unit(e.sunCol);
    e.sunCol = at(A3.map(i => lerp(lerp(glow[i], direct[i], up), keyL[i], nk)), e.sunCol, g.aSunSat * lerp(0.55, 1, up), (1 + g.aGold * gold) * (1 + g.aHold * smooth(0.13, 0.02, mu) * up) * lerp(hour < 12 ? lerp(0.25, 1, smooth(0.0, 0.12, mu)) : lerp(0.6, 1, smooth(-0.02, 0.06, mu)), 1, smooth(0.5, 0.95, night))); // (evening: the keys fade the sun themselves, so it keeps its gold until it is down) // (aHold: the keys let the sun fade before it has set; it keeps its strength until it touches the rim. And it comes up and goes down with the sun's own height, over forty minutes, not in a quarter of an hour)
    // the sky: overhead; the rim of the land beside the light (a part of the blue overhead lies in every long path); toward the light and away from it as multipliers of that
    const top1 = c => { const x = Math.max(c[0], c[1], c[2]) || 1e-9; return c.map(v => v / x); }, zt = top1(zen), bl = lerp(0.12, 0.38, low);
    const rim = (c, b) => { const u = top1(c); return unit(u.map((v, i) => v * (1 - b) + zt[i] * b)); }, lim = (m, hi) => { const x = Math.max(m[0], m[1], m[2]), s = x > hi ? hi / x : 1; return m.map(v => Math.max(0.3, v * s)); };
    const base = rim(hor, bl), lh = aLum(hor) || 1e-9, BELT = [1.13, 0.86, 1.12];
    let mS = rim(horS, bl * 0.4).map((v, i) => v * aLum(horS) / lh / base[i]), mA = rim(horA, bl).map((v, i) => v * aLum(horA) / lh / base[i] * lerp(1, BELT[i], low));
    { const l = aLum(mS), gain = Math.min(l, 1.15 + 0.4 * low) / l, sat = 1 + 0.5 * low; mS = mS.map(v => Math.max(0.3, (l + (v - l) * sat) * gain)); } // (under a low sun the rim is richer in colour rather than whiter)
    mS = mS.map(v => 1 + (v - 1) * g.aDir * k); mA = lim(mA, 1.25).map(v => 1 + (v - 1) * g.aDir * k);
    const avg = 1 / (1 + 0.25 * (aLum(mS) - 1) + 0.25 * (aLum(mA) - 1)); // (round the whole rim the brightness of the key stays)
    e.skyTop = at(uz, e.skyTop, g.aSkySat * (1 - 0.25 * low), 1); e.skyHor = at(base, e.skyHor, g.aSkySat * 0.62, avg); e.fogCol = at(base, e.fogCol, g.aSkySat * 0.62, avg);
    { const x = Math.max(e.skyHor[0] * mS[0], e.skyHor[1] * mS[1], e.skyHor[2] * mS[2]); if (x > 1.05) mS = mS.map(v => v * 1.05 / x); } // (the rim under the sun stays a colour: it does not burn out to white)
    // the light of the sky on things (mostly from overhead; the side of the low sun comes in by `w` below) and the light the ground throws back
    const th = top1(hor), ta = top1(horA), sky = unit(A3.map(i => 0.8 * zt[i] + 0.1 * (th[i] + ta[i]))), ka = unit(e.skyAmb), ambC = A3.map(i => lerp(ka[i], sky[i], lerp(g.aAmb, Math.max(g.aAmb, 0.8), low))); // (by day the shade keeps the colour it was tuned with; under a low sun it is the blue-violet of the sky overhead)
    e.skyAmb = at(ambC, e.skyAmb, 1, 1 - g.aShade * gold);
    const sc1 = unit(e.sunCol), dk = Math.sqrt(Math.max(mu, 0)) * (1 - nk) * 0.62, alb = [1.0, 0.84, 0.62];
    e.gndAmb = at(unit(A3.map(i => alb[i] * (sc1[i] * dk + ambC[i] * (1 - dk)))), e.gndAmb, 1, 1 - g.aShade * 0.5 * gold);
    // the distance: blue is lost first. Faces turned to the low sun's side of the sky are warmer and lighter, the others cooler.
    const bm = 20 * T, bx = [5.8 + bm, 13.5 + bm, 33.1 + bm], bmean = (bx[0] + bx[1] + bx[2]) / 3, kx = g.aExt * k * (1 - 0.5 * night);
    const w = A3.map(i => clamp((mS[i] - mA[i]) * 0.5 * g.aWarm * (1 - nk), -0.45, 0.6));
    e.atm = { mu, T, k, s: mS, a: mA, x: bx.map(v => 1 + (v / bmean - 1) * kx), w, halo: clamp(0.30 + 0.07 * (T - 2) + 0.55 * low, 0.15, 1.3) * g.aHalo * k,
      es: smooth(0.03, -0.09, mu) * Math.pow(tw, 0.25) * (1 - nk) * k, mist: (0.08 + smooth(4.6, 5.8, hour) * (1 - smooth(7.0, 8.8, hour))) * g.aMist * k, low: gold };
  };
}
function envAt(hour, mood) {
  const GX = G.GFX && G.GFX.on ? G.GFX : null, HR = !!(GX && GX.hours && G.PAINT), KEYS = HR ? KEYS2 : KEYS1; // v62 the look table of js/core.js (air, hours)
  let a = KEYS[0], b = KEYS[1];
  for (let i = 0; i < KEYS.length - 1; i++) if (hour >= KEYS[i][0] && hour <= KEYS[i + 1][0]) { a = KEYS[i]; b = KEYS[i + 1]; break; }
  const t = (hour - a[0]) / (b[0] - a[0] || 1), L = (i) => [lerp(a[i][0], b[i][0], t), lerp(a[i][1], b[i][1], t), lerp(a[i][2], b[i][2], t)];
  const e = { sunCol: L(1), skyAmb: L(2), gndAmb: L(3), skyTop: L(4), skyHor: L(5), fogCol: L(6), cloudCol: L(7) };
  if (GX && GX.atmo && G.PAINT) { try { Atmo.apply(e, hour); } catch (er) { e.atm = null; } } // v63 the model of the air gives the colours, the keys their brightness
  if (G.PAINT) { /* v41 a painter's sky: clear blue overhead, a warm cream horizon, honey in the sun */ const m3 = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k), dy = smooth(5.2, 7.5, hour) * (1 - smooth(17.8, 19.6, hour)), f0 = e.fogCol;
    if (!HR) { e.skyTop = m3(e.skyTop, [0.13, 0.38, 0.74], 0.55 * dy); e.skyHor = m3(e.skyHor, [0.86, 0.87, 0.82], 0.45 * dy); e.fogCol = m3(e.fogCol, [0.76, 0.80, 0.80], 0.5 * dy); e.sunCol = m3(e.sunCol, [1.15, 1.0, 0.80], 0.45 * dy); }
    if (GX && GX.air) e.fogCol = m3(e.fogCol, m3(f0, e.skyHor, 0.8), Math.min(1, GX.air)); /* v62 the air is the colour of the sky's foot, not a grey-white veil */ }
  else if (G.REAL) { /* v34 dust in the air, a deeper and quieter blue overhead */ const m3 = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k), dy = smooth(5.2, 7.5, hour) * (1 - smooth(17.8, 19.6, hour)), gr = c => { const l = c[0] * 0.3 + c[1] * 0.59 + c[2] * 0.11; return [l, l, l]; };
    e.skyTop = m3(m3(e.skyTop, gr(e.skyTop), 0.22), [0.16, 0.34, 0.60], 0.5 * dy); e.skyHor = m3(e.skyHor, [0.80, 0.79, 0.74], 0.52 * dy); e.fogCol = m3(e.fogCol, [0.70, 0.69, 0.65], 0.55 * dy); e.sunCol = m3(e.sunCol, [1.12, 0.90, 0.64], 0.5 * dy); e.skyAmb = m3(e.skyAmb, gr(e.skyAmb), 0.25); if (dy < 1) { const k = 0.42 * (1 - dy); e.skyTop = m3(e.skyTop, gr(e.skyTop), k); e.skyHor = m3(e.skyHor, gr(e.skyHor), k * 0.6); } }
  // sun position: rises east (+x) at 6, sets west at 18.6
  const dayT = clamp((hour - 5.8) / 13.0, 0, 1);
  const ang = dayT * Math.PI; let sx = Math.cos(ang), sy = Math.sin(ang) * (G.REAL ? 0.74 : 0.95) + 0.05, sz = G.REAL ? 0.5 : 0.35;
  const night = 1 - smooth(4.3, 6.3, hour) + smooth(18.9, 21.3, hour);
  e.night = clamp(night, 0, 1);
  if (G.PAINT) { /* v41 a storybook night: blue moonlight you can still see a face by, embers and lamps do the rest */ const lo = 1 - smooth(5.0, 6.8, hour) * (1 - smooth(17.2, 19.0, hour)), up = (c, k) => c.map(v => v * (1 + k)); e.sunCol = [e.sunCol[0] * (1 + 0.5 * e.night), e.sunCol[1] * (1 + 0.8 * e.night), e.sunCol[2] * (1 + 0.95 * e.night)]; e.skyAmb = up(e.skyAmb, 0.38 * lo); e.gndAmb = up(e.gndAmb, 0.45 * lo); if (e.night > 0) { const n = e.night, c = e.skyAmb; e.skyAmb = [c[0] * (1 - 0.30 * n), c[1] * (1 + 0.10 * n), c[2] * (1 + 0.10 * n)]; }  if (e.night > 0.5 && G.GFX && G.GFX.on && G.GFX.moonCool) { const k = G.GFX.moonCool * smooth(0.5, 0.8, e.night), c = e.sunCol, l = c[0] * 0.3 + c[1] * 0.5 + c[2] * 0.2, q = Math.min(1, 0.27 / Math.max(0.05, l)); e.sunCol = [lerp(c[0], l * 0.70 * q, k), lerp(c[1], l * 0.96 * q, k), lerp(c[2], l * 1.42 * q, k)]; } /* v65 the moon is silver-blue from its first hour: on pale sand its light read yellow-green early in the night, and it was brighter then than at midnight */ }
  else if (G.REAL) { /* the film curve sinks the dark: a moon and an open dusk sky bright enough to read a face by */ const lo = 1 - smooth(5.0, 6.8, hour) * (1 - smooth(17.2, 19.0, hour)), up = (c, k) => c.map(v => v * (1 + k)); e.sunCol = up(e.sunCol, 1.3 * e.night); e.skyAmb = up(e.skyAmb, 0.85 * lo); e.gndAmb = up(e.gndAmb, 0.9 * lo); e.skyHor = up(e.skyHor, 0.35 * e.night); }
  if (e.night > 0.5) { const nt = ((hour + 24 - 19.5) % 24) / 10.5; const na = nt * Math.PI; sx = -Math.cos(na); sy = Math.sin(na) * 0.8 + 0.2; sz = -0.3; }
  const l = Math.hypot(sx, sy, sz); e.sunDir = [sx / l, Math.max(0.08, sy / l), sz / l];
  if (HR) { /* v62 the sun hands over to the moon without a jump: round the moment the light changes its side the direct light sinks away (the sky carries the picture),
               the shadows shorten under their things as the light swings overhead, and grow out again on the moon's side; the discs in the sky fade out first */
    const w = smooth(0, 0.2, Math.abs(e.night - 0.5));
    if (w < 1) { const k = w * w, lost = e.sunCol.map(v => v * (1 - k)), b = smooth(0, 0.5, w), d = e.sunDir, T = [-0.196, 0.981, 0.0], x = T[0] + (d[0] - T[0]) * b, y = T[1] + (d[1] - T[1]) * b, z = T[2] + (d[2] - T[2]) * b, n = Math.hypot(x, y, z) || 1;
      e.sunCol = e.sunCol.map(v => v * k); e.skyAmb = e.skyAmb.map((v, i) => v + lost[i] * 0.42); e.gndAmb = e.gndAmb.map((v, i) => v + lost[i] * 0.18); e.sunDir = [x / n, Math.max(0.08, y / n), z / n]; }
    e.swap = smooth(0.45, 0.9, w); }
  e.fogDen = (1 + 0.64 * (1 - sy) * (1 - e.night)) / (G.REAL ? 400 : 295); e.wind = 1; e.cloud = 0.5; e.rock = [0.66, 0.58, 0.48];
  const top0 = e.skyTop; if (mood && mood.mod) mood.mod(e, hour);
  if (e.atm && e.skyTop !== top0) e.atm = null; // v63 a mood that paints its own sky (dream, vision, cave, title) keeps its own air too
  return e;
}

// =================================================================== PARTICLES
const FX = { list: [], max: 1600 };
FX.init = function () { R.ptsInit(FX.max); };
FX.burst = function (x, y, z, n, o) {
  o = o || {}; const c = o.c || [1, 1, 1];
  for (let i = 0; i < n && FX.list.length < FX.max; i++) {
    const a = Math.random() * Math.PI * 2, sp = (o.sp || 1.5) * (0.4 + Math.random() * 0.8);
    FX.list.push({ x: x + (Math.random() - 0.5) * (o.spread || 0.3), y, z: z + (Math.random() - 0.5) * (o.spread || 0.3), vx: Math.cos(a) * sp * (o.h === undefined ? 1 : o.h), vy: (o.up || 1.5) * (0.5 + Math.random()), vz: Math.sin(a) * sp * (o.h === undefined ? 1 : o.h),
      life: (o.life || 0.8) * (0.7 + Math.random() * 0.6), t: 0, size: (o.size || 0.15) * (0.7 + Math.random() * 0.6), c, g: o.g === undefined ? 4 : o.g, a: o.a || 1, drag: o.drag || 0.5 });
  }
};
FX.update = function (dt) {
  const d = R.ptsBuf.data; let n = 0;
  for (let i = FX.list.length - 1; i >= 0; i--) {
    const p = FX.list[i]; p.t += dt; if (p.t > p.life) { FX.list.splice(i, 1); continue; }
    p.vy -= p.g * dt; p.vx *= 1 - p.drag * dt; p.vz *= 1 - p.drag * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt;
    const k = p.t / p.life, o = n * 8; d[o] = p.x; d[o + 1] = p.y; d[o + 2] = p.z; d[o + 3] = p.c[0]; d[o + 4] = p.c[1]; d[o + 5] = p.c[2]; d[o + 6] = p.a * (1 - k * k); d[o + 7] = p.size * (k < 0.15 ? k / 0.15 : 1); n++;
  }
  return n;
};

/* v17.0 포아송 디스크 배치 (움직임 연구 보고서 E04, Bridson 2007 "Fast Poisson Disk Sampling"): points that keep a minimum
   distance from each other, so trees and rocks neither clump nor leave holes like plain random points do. rFn(x, z) gives the
   spacing at a spot (variable radius: groves where it is fertile, sparse in the desert). Deterministic for a given rng. */
function poisson(r, x0, z0, x1, z1, rFn, rMin, rMax, k) {
  k = k || 24; const cell = rMin / Math.SQRT2, gw = Math.ceil((x1 - x0) / cell), gh = Math.ceil((z1 - z0) / cell), grid = new Int32Array(gw * gh).fill(-1);
  const pts = [], act = [], span = Math.ceil(rMax / cell);
  const fits = (x, z, rr) => { if (x < x0 || x >= x1 || z < z0 || z >= z1) return false; const gx = (x - x0) / cell | 0, gz = (z - z0) / cell | 0;
    for (let j = Math.max(0, gz - span); j <= Math.min(gh - 1, gz + span); j++) for (let i = Math.max(0, gx - span); i <= Math.min(gw - 1, gx + span); i++) {
      const q = grid[j * gw + i]; if (q < 0) continue; const p = pts[q]; if (Math.hypot(p[0] - x, p[1] - z) < Math.max(rr, p[2])) return false; } return true; };
  const add = (x, z) => { const rr = clamp(rFn(x, z), rMin, rMax); pts.push([x, z, rr]); act.push(pts.length - 1); grid[((z - z0) / cell | 0) * gw + ((x - x0) / cell | 0)] = pts.length - 1; };
  add(x0 + (x1 - x0) * (0.25 + r() * 0.5), z0 + (z1 - z0) * (0.25 + r() * 0.5));
  while (act.length) { const ai = r() * act.length | 0, p = pts[act[ai]]; let found = false;
    for (let t = 0; t < k; t++) { const a = r() * Math.PI * 2, d = p[2] * (1 + r()), x = p[0] + Math.cos(a) * d, z = p[1] + Math.sin(a) * d;
      if (fits(x, z, clamp(rFn(x, z), rMin, rMax))) { add(x, z); found = true; break; } }
    if (!found) { act[ai] = act[act.length - 1]; act.pop(); } }
  return pts;
}
World.TENT = [{ w: 5.7, d: 0.3, dx: 0, dz: -1.68, h: 2.4, cam: true }, { w: 0.3, d: 3.5, dx: 2.72, dz: 0, h: 2.4, cam: true }, { w: 0.3, d: 3.5, dx: -2.72, dz: 0, h: 2.4, cam: true }, { w: 0.8, d: 0.14, dx: 2.28, dz: 1.84, h: 2.3 }, { w: 0.8, d: 0.14, dx: -2.28, dz: 1.84, h: 2.3 },
  { r: 0.07, dx: 0, dz: 0, h: 2.4 }, { r: 0.07, dx: 1.4, dz: 1.8, h: 2.3 }, { r: 0.07, dx: -1.4, dz: 1.8, h: 2.3 }, { r: 0.26, dx: -1.6, dz: -0.8, h: 0.5 }, { w: 0.6, d: 0.6, dx: 1.5, dz: -0.9, h: 0.3 }];
/* v70 the edge of the water in the far lands (Byblos, Caphtor, Kush, Midian, Haran stand on stages of their own, high over the map): the sand that runs down under
   the water, and a small map of the bed for the water itself (js/core.js FS_WATER: colour by depth, the line of foam). Clear water shows when nothing lies under it. */
const Shore = {
  /* at(lx, lz) = how high the ground is there, null = the water only runs in under the land. A point every metre (half a metre with spots), 128 m round the stage; farther out it goes on as at the rim.
     spots = what breaks the surface or lies just under it, [x, z, half width, half depth, slope of its foot]: the water is thin over it, and foams */
  bed(X, Z, level, at, spots) {
    const q = 63.5, N = spots ? 256 : 128, u = 128 / N, hb = new Float32Array(N * N), cl = v => Math.max(-q, Math.min(q, v));
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const b = at(cl((i + 0.5) * u - 64), cl((j + 0.5) * u - 64)); hb[j * N + i] = b === null || b === undefined ? -0.10 : Math.max(-9, b - level); }
    for (const [sx, sz, rx, rz, k] of spots || []) { const m = 1.6; for (let j = Math.max(0, Math.floor((sz - rz - m + 64) / u)); j < Math.min(N, (sz + rz + m + 64) / u); j++) for (let i = Math.max(0, Math.floor((sx - rx - m + 64) / u)); i < Math.min(N, (sx + rx + m + 64) / u); i++) {
      const dx = ((i + 0.5) * u - 64 - sx) / rx, dz = ((j + 0.5) * u - 64 - sz) / rz, e = Math.max(0, Math.hypot(dx, dz) - 1) * Math.min(rx, rz), h = -0.02 - e * (k || 0.4) - e * e * 1.3; if (h > hb[j * N + i]) hb[j * N + i] = h; } }
    const t = R.tex(N, N, hb, 'r16f'); return { heightTex: t, own: t, map: [X - 64, Z - 64, 128, level], has: (x, z) => { const b = at(x - X, z - Z); return b !== null && b !== undefined && b < level; } };
  },
  /* a shelf of land [x0 … x1] × [zf … zb] whose sand runs down into the sea on three sides, k metres a metre, from the height y */
  coast(o) { const { x0, x1, zf, zb, y, k } = o, lim = o.low || 5, at = (lx, lz) => y - Math.min(lim, k * Math.hypot(Math.max(0, x0 - lx, lx - x1), Math.max(0, zf - lz, lz - zb)));
    const draw = (g, X, Z, level, c) => { const C = c || [0xe6d3a2, 0xc2a676, 0xd3bf8c, 0x93a486], O = [], put = (a, b, n, x, z, nx, nz, dx, dz) => { for (let i = a; i <= b; i++) O.push([x + dx * i / n, z + dz * i / n, nx, nz]); }, W = x1 - x0, D = zb - zf, n = Math.min(40, Math.ceil(W / 6));
      if (o.sides !== false) { put(0, 5, 5, x0, zb, -1, 0, 0, -D); for (let i = 1; i < 6; i++) O.push([x0, zf, -Math.cos(i * Math.PI / 12), -Math.sin(i * Math.PI / 12)]); }
      put(0, n, n, x0, zf, 0, -1, W, 0); if (o.sides !== false) { for (let i = 1; i < 6; i++) O.push([x1, zf, Math.sin(i * Math.PI / 12), -Math.cos(i * Math.PI / 12)]); put(0, 5, 5, x1, zf, 1, 0, 0, D); }
      const L = lim / k, m = O.length - 1; g.surf((u, v) => { const t = Math.max(0, Math.min(m, u * m)), i = Math.min(m - 1, Math.floor(t)), f = t - i, a = O[i], b = O[i + 1], e = L * (1 - v), q = s => a[s] + (b[s] - a[s]) * f; return [X + q(0) + q(2) * e, y - k * e, Z + q(1) + q(3) * e]; }, m, 16,
        { j: 0.012, c: (px, py) => { const h = py - level; return h > 0.34 ? C[0] : h > -0.02 ? C[1] : h > -1.3 ? C[2] : C[3]; } }); };
    return { at, draw }; },
  /* a round pool in flat ground: the ground about it (out to a square of half a side) with a hole, and the bowl under it */
  pool(g, x, z, r, y, half, prof, cg, cb) { const sq = a => half / Math.max(Math.abs(Math.cos(a)), Math.abs(Math.sin(a))), T = Math.PI * 2;
    g.surf((u, v) => { const a = u * T, d = r + (sq(a) - r) * v; return [x + Math.cos(a) * d, y, z + Math.sin(a) * d]; }, 40, 2, { flip: true, j: 0.012, c: cg });
    g.surf((u, v) => { const a = u * T, d = r * v; return [x + Math.cos(a) * d, prof(d), z + Math.sin(a) * d]; }, 40, 12, { flip: true, j: 0.012, c: cb }); } };

/* v61 고인 물: what stands in a well, a basin, a trough or a bucket. No painted disc any more but the river's own water (js/core.js FS_WATER): its colours, its ripples, the sky
   in it and whoever bends over it, and the thin white line where it touches the rim.
   put() lays one for this one picture (things that are carried, fill or empty); W.still() keeps one where the episode has built it. */
const STN = []; STN.n = 0; STN.pl = []; const RINGS = [];
const Still = { list: STN,
  /* r: a radius, or [half the length, half the width] of a trough (o.ry: how it stands) · o.deep: how deep it looks (m) · o.k: how much finer its ripples are than the river's · o.soon: how soon it is deep */
  put(x, y, z, r, o) { if (STN.n >= 14) return null; o = o || {}; const q = STN[STN.n] || (STN[STN.n] = { m: m4(), rx: 0, rz: 0, rt: 0, ra: 0 }), box = typeof r !== 'number', a = box ? r[0] : r * (o.sx || 1), b = box ? r[1] : r * (o.sz || 1), R = Math.min(a, b); STN.n++;
    m4trs(q.m, x, y, z, o.ry || 0, 0, 0, a, 1, b); q.box = box; q.k = o.k || 2.3 * Math.pow(Math.max(R, 0.05), -0.35); q.deep = o.deep || clamp(R * 1.1, 0.42, 1.6); q.soon = o.soon || 2; q.ra = 0;
    for (const g of RINGS) if (Math.abs(g.y - y) < 0.6 && Math.hypot(g.x - x, g.z - z) < Math.max(a, b) + 0.1 && (!q.ra || g.t < q.rt)) { q.rx = g.x; q.rz = g.z; q.rt = g.t; q.ra = g.a; }
    if (R > 0.24 && o.mir !== false) { const e = Math.max(a, b) * (box ? 1 : 1.0), c = box ? Math.abs(Math.cos(o.ry || 0)) * a + Math.abs(Math.sin(o.ry || 0)) * b : e, d = box ? Math.abs(Math.sin(o.ry || 0)) * a + Math.abs(Math.cos(o.ry || 0)) * b : e; STN.pl.push([x - c, z - d, x + c, z + d, y]); } return q; },
  /* something touches it here (a bucket, a drop, a mouth): rings run out. a: how hard, 0 … 1 */
  ring(x, y, z, a) { if (RINGS.length > 7) RINGS.shift(); RINGS.push({ x, y, z, a, t: 0 }); },
  begin(W, cam, dt) { STN.n = 0; STN.pl.length = 0; for (let i = RINGS.length; i--;) if ((RINGS[i].t += dt) > 4.5) RINGS.splice(i, 1);
    const L = W && W.stills; if (!L) return STN; const N = []; for (const s of L) { s.d = Math.hypot(s.x - cam[0], s.z - cam[2]); if (s.d < 60 && Math.abs(s.y - cam[1]) < 30) N.push(s); }
    if (N.length > 7) { N.sort((a, b) => a.d - b.d); N.length = 7; } for (const s of N) Still.put(s.x, s.y, s.z, s.r, s.o); return STN; } };
World.prototype.still = function (x, y, z, r, o) { const L = this.stills || (this.stills = []); if (L.some(s => Math.hypot(s.x - x, s.z - z) < 0.3 && Math.abs(s.y - y) < 0.5)) return; L.push({ x, y, z, r, o }); };

Object.assign(G, { World, envAt, FX, poisson, Shore, Pool: Still });
})(window.G);
