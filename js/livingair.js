/* 약속의 길 — v66 살아 있는 공기 (livingair.js)
   풀밭 위로 꽃가루와 씨앗 솜털이 떠다니고, 나무 밑으로 잎이 한둘 떨어지고, 바람 부는 모래땅에는 모래 줄기가 낮게 흐르고,
   새벽 강에는 물안개가 눕고, 여름밤 물가 풀숲에는 반딧불이 깜박여요. 곳과 때와 날씨를 따라 조금씩만.
   Nothing is stored or spawned: every speck is a slot whose place is worked out from the time and folded into a box round the lens, so
   nothing can pop, pile up or leak. Points go into the free end of the particle buffer (no extra draw), mist and sand are a few soft sheets.
   끄기: G.GFX.live = 0 */
'use strict';
(function (G) {
const Game = G.Game, R = G.R; if (!Game || !R) return;
const { sin, cos, abs, min, max, hypot, floor, atan2, PI } = Math, L = G.LivingAir = { n: 0, puffs: 0, sand: 0 };
const sm = (a, b, x) => { const t = max(0, min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); }, fr = x => x - floor(x), h1 = (i, k) => fr(sin(i * 127.1 + k * 311.7) * 43758.5453), wrap = (v, c, b) => c - b + fr((v - c + b) / (2 * b)) * 2 * b;
const pool = [], item = (i, mesh) => { const o = pool[i] || (pool[i] = { m: new Float32Array(16), color: [1, 1, 1, 1], alpha: true }); o.mesh = mesh; return o; };
let sheet = null, run = null, used = 0;
function grid(nx, ny, f) { const g = new G.GB(41), put = (i, j) => { const q = f(i / nx, j / ny); g.d.push(q[0], q[1], q[2], 0, 1, 0, 1, 1, 1, q[3], 0); }; for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { put(i, j); put(i + 1, j); put(i + 1, j + 1); put(i, j); put(i + 1, j + 1); put(i, j + 1); } return R.mesh(g); }
function shapes() { sheet = grid(14, 7, (u, v) => { const d = 2 * u - 1; return [d, v, 0, (1 - d * d) ** 2 * sm(0, 0.34, v) * (1 - v) ** 1.5 * 1.9 * (0.86 + 0.14 * sin(u * 9 + v * 4))]; }); // a bank of mist: clear at the water's line, thickest just over it
  run = grid(4, 22, (u, v) => { const d = 2 * u - 1, w = 0.5 + 0.5 * sin(v * 5.2 + 0.6); return [d * (0.4 + 0.6 * w) + 0.9 * sin(v * 6.1), 0, v - 0.5, (1 - abs(d)) * sm(0, 0.3, v) * sm(1, 0.55, v)]; }); } // a run of sand along the ground
/* where the water lies round the lens (looked up again only when it has moved on) */
const wet = []; let wx = 1e9, wz = 1e9, wW = null;
function water(W, x, z) { if (W === wW && hypot(x - wx, z - wz) < 6) return; wW = W; wx = x; wz = z; wet.length = 0; if (!W.water) return; const l = W.water.level, C = 11, gx = Math.round(x / C), gz = Math.round(z / C);
  for (let i = -5; i <= 5; i++) for (let j = -5; j <= 5; j++) { const s = (gx + i) * 31 + (gz + j) * 17, px = (gx + i + (h1(s, 1) - 0.5) * 0.7) * C, pz = (gz + j + (h1(s, 2) - 0.5) * 0.7) * C; if (abs(px) > W.half || abs(pz) > W.half) continue; if (W.heightAt(px, pz) < l - 0.12) wet.push([px, l, pz, s, hypot(px - x, pz - z)]); }
  wet.sort((a, b) => a[4] - b[4]); }
function air(sc, W) { const g = G.GFX, E = sc.env, t = sc.time || 0, S = Game.S(), P = Game.P, q = Game.SET.quality, low = q === 'low', film = Game.cineOn, hr = S.time % 24, wc = (G.Weather && G.Weather.cur) || {}, rain = wc.rain || 0, wind = wc.wind === undefined ? 0.8 : wc.wind, night = E.night || 0, dry = 1 - sm(0.02, 0.25, rain);
  if (!sheet) shapes(); const k = g.live, c = sc.cam, dx = sc.target[0] - c[0], dz = sc.target[2] - c[2], dl = hypot(dx, dz) || 1, fx = dx / dl, fz = dz / dl, d = R.ptsBuf.data, cap = R.ptsBuf.max; let n = sc.pts.n; const n0 = n;
  const wa = 0.9, ux = sin(wa), uz = cos(wa), sun = E.sunCol, sl = max(sun[0], sun[1], sun[2], 0.01), face = max(0, fx * E.sunDir[0] + fz * E.sunDir[2]);
  const put = (x, y, z, r, gg, b, a, s) => { if (n >= cap || a < 0.01) return; const o = n++ * 8; d[o] = x; d[o + 1] = y; d[o + 2] = z; d[o + 3] = r; d[o + 4] = gg; d[o + 5] = b; d[o + 6] = a; d[o + 7] = s; };
  const asp = min(1.6, (G.UI && G.UI.W || 390) / (G.UI && G.UI.H || 844)), wide = Math.tan((sc.fov || 0.95) / 2) * asp * 1.1, seen = (x, z) => { const a = x - c[0], b = z - c[2]; return abs(a * fz - b * fx) < (a * fx + b * fz) * wide + 0.6; }; // (a tall phone sees a narrow slice: nothing is worked out for the rest)
  /* pollen and seed down over green ground by day; fireflies near water in the first half of the night */
  const day = sm(0.35, 0.05, night) * dry * sm(1.9, 1.3, wind), fly = sm(0.6, 0.9, night) * dry * sm(1.5, 1.0, wind) * (hr > 18 || hr < 2 ? 1 : 0), B = 8, cx = c[0] + fx * 8, cz = c[2] + fz * 8;
  if (day > 0.02) { const N = low ? 44 : 110; for (let i = 0; i < N; i++) { const a = h1(i, 1) * 50, sp = 0.16 + 0.22 * h1(i, 2) + 0.3 * wind * h1(i, 3); let x = wrap(a + t * sp * ux + 0.5 * sin(t * 0.31 + i), cx, B), z = wrap(h1(i, 4) * 50 + t * sp * uz + 0.5 * cos(t * 0.27 + i * 1.7), cz, B);
    const e = sm(B, B * 0.62, max(abs(x - cx), abs(z - cz))), near = sm(0.9, 2.2, hypot(x - c[0], z - c[2])); if (e * near < 0.02 || !seen(x, z) || W.surfAt(x, z) !== 'grass') continue;
    const y = W.heightAt(x, z) + 0.35 + 2.1 * h1(i, 5) + 0.22 * sin(t * 0.43 + i * 2.1), down = i % 5 === 0, tw = 0.72 + 0.28 * sin(t * 1.3 + i * 3);
    put(x, y, z, 1, down ? 0.99 : 0.95, down ? 0.95 : 0.70, k * day * e * near * tw * (down ? 0.95 : 0.75) * (0.6 + 0.4 * face), down ? 0.052 : 0.032); } }
  if (fly > 0.02 && wet.length && wet[0][4] < 46) { const N = low ? 24 : 54, D = 11, fx0 = c[0] + fx * 10, fz0 = c[2] + fz * 10; for (let i = 0; i < N; i++) { const x = wrap(h1(i, 6) * 70 + 1.3 * sin(t * 0.21 + i * 2) + 0.5 * sin(t * 0.7 + i), fx0, D), z = wrap(h1(i, 7) * 70 + 1.3 * cos(t * 0.19 + i * 3) + 0.5 * cos(t * 0.6 + i), fz0, D), e = sm(D, D * 0.7, max(abs(x - fx0), abs(z - fz0)));
    if (!seen(x, z)) continue; const gh = W.heightAt(x, z), over = W.water && gh < W.water.level; if (e < 0.02 || !over && W.surfAt(x, z) !== 'grass') continue; const on = Math.pow(max(0, sin(t * (0.9 + 0.5 * h1(i, 8)) + i * 2.3)), 1.4) * sm(1.5, 4, hypot(x - c[0], z - c[2])), y = (over ? W.water.level : gh) + 0.9 + 1.3 * h1(i, 9) + 0.3 * sin(t * 0.5 + i); put(x, y, z, 0.62, 0.95, 0.25, k * fly * e * on * 0.15, 0.36); put(x, y, z, 0.90, 1, 0.45, k * fly * e * on, 0.085); } }
  /* a leaf or two from the trees near by: each falls from its crown, rocking, and lies a moment before it is gone (a point whose alpha is over 2 is drawn as a leaf: js/core.js FS_PTS) */
  if (W.canopies && !(rain > 0.5)) { let T = 0; const M = low ? 2 : 4; for (const o of W.canopies) { if (T >= M) break; const ax = o.x - c[0], az = o.z - c[2]; if (abs(ax) > 17 || abs(az) > 17 || ax * fx + az * fz < -2) continue; const gy = W.heightAt(o.x, o.z); if (o.y0 - gy > 6.2) continue; /* (palms keep theirs) */ T++;
    for (let i = 0; i < 3; i++) { const id = o.x * 3.7 + o.z * 1.9 + i * 5.3, per = 15 + 9 * h1(id, 1), ph = t / per + h1(id, 2), no = floor(ph), u = fr(ph) * per, s = id + no * 1.37, a = h1(s, 3) * 6.283, r = o.r * (0.35 + 0.6 * h1(s, 4)), v = 0.62 + 0.25 * h1(s, 5), y1 = min(o.y0 + 0.5, gy + 4.5); let x = o.x + cos(a) * r, z = o.z + sin(a) * r; const g1 = W.heightAt(x, z), fall = (y1 - g1) / v, w = min(u, fall), y = max(g1 + 0.035, y1 - v * w + 0.1 * sin(w * 3.1)); x += ux * 0.5 * wind * w * 0.6 + 0.32 * sin(w * 2.3 + a); z += uz * 0.5 * wind * w * 0.6 + 0.32 * cos(w * 1.9 + a);
      const al = sm(0, 0.5, u) * sm(fall + 4, fall + 2.4, u), br = (1 - 0.72 * night) * (0.72 + 0.28 * min(1, sl)), warm = h1(s, 6); if (al < 0.02) continue; const spin = floor(fr((w * 1.15 * (i ? 1 : -1) + a) / 6.283) * 62) * 2, flat = u >= fall ? 0.45 : 0.28 + 0.72 * abs(sin(w * 2.9 + a)); put(x, u >= fall ? W.heightAt(x, z) + 0.035 : y, z, br * (0.66 + 0.24 * warm) + spin, br * (0.72 - 0.10 * warm) + floor(flat * 20) * 2, br * (0.34 - 0.06 * warm), 2 + al * min(1, k), 0.17 + 0.06 * h1(s, 7)); } } }
  sc.pts.n = n; L.n = n - n0; used = 0;
  /* mist lying on the river from before dawn until the sun has some warmth */
  const mi = k * sm(4.2, 5.2, hr) * sm(8.0, 6.4, hr) * sm(1.5, 0.9, wind) * (1 - 0.6 * rain); L.puffs = 0; water(W, c[0], c[2]);
  if (mi > 0.02 && !low || mi > 0.02 && low) { const M = low ? 7 : 13, f = E.fogCol, warm = sm(5.2, 6.4, hr); let m = 0; for (const w of wet) { if (m >= M) break; const x = w[0] + 1.6 * sin(t * 0.05 + w[3]), z = w[2] + 1.6 * cos(t * 0.043 + w[3]), ax = c[0] - x, az = c[2] - z, ds = hypot(ax, az); if (ds > 54 || -(ax * fx + az * fz) < 0) continue;
      const al = mi * sm(6, 13, ds) * sm(54, 38, ds) * (0.40 + 0.12 * sin(t * 0.17 + w[3] * 1.3)); if (al < 0.01) continue; m++; const o = item(used++, sheet), W2 = 8 + 4 * h1(w[3], 5), H2 = 1.5 + 1.1 * h1(w[3], 6), ma = o.m; ma.fill(0); ma[0] = az / ds * W2; ma[2] = -ax / ds * W2; ma[5] = H2; ma[8] = ax / ds; ma[10] = az / ds; ma[12] = x; ma[13] = w[1] + 0.02; ma[14] = z; ma[15] = 1;
      for (let i = 0; i < 3; i++) o.color[i] = min(1, f[i] * 0.55 + [0.44, 0.42, 0.42][i] + warm * sun[i] / sl * [0.10, 0.04, 0][i]); o.color[3] = al; sc.flats.push(o); } L.puffs = m; }
  /* low streams of sand when the wind is up */
  const sa = k * sm(0.85, 1.5, wind) * dry * (1 - 0.6 * night); L.sand = 0;
  if (sa > 0.02) { const N = low ? 6 : 14, D = 10, sx = c[0] + fx * 10, sz = c[2] + fz * 10, v = 2.6 + 1.7 * wind; for (let i = 0; i < N; i++) { const x = wrap(h1(i, 11) * 90 + t * v * ux * (0.8 + 0.4 * h1(i, 13)), sx, D), z = wrap(h1(i, 12) * 90 + t * v * uz * (0.8 + 0.4 * h1(i, 13)), sz, D), e = sm(D, D * 0.66, max(abs(x - sx), abs(z - sz))) * (0.55 + 0.45 * sin(t * 0.8 + i * 2.4)); if (e < 0.03 || W.surfAt(x, z) !== 'sand') continue;
      const ln = 3.2 + 2.6 * h1(i, 14), wd = 0.24 + 0.3 * h1(i, 15), y = W.heightAt(x, z), g1 = (W.heightAt(x + ux * 1.4, z + uz * 1.4) - W.heightAt(x - ux * 1.4, z - uz * 1.4)) / 2.8, o = item(used++, run), ma = o.m; ma.fill(0); ma[0] = uz * wd; ma[2] = -ux * wd; ma[5] = 1; ma[8] = ux * ln; ma[9] = g1 * ln; ma[10] = uz * ln; ma[12] = x; ma[13] = y + 0.09; ma[14] = z; ma[15] = 1;
      const b = (1 - 0.7 * night); o.color[0] = b; o.color[1] = 0.97 * b; o.color[2] = 0.86 * b; o.color[3] = min(1, sa * e * 0.95); o.pull = 12; sc.flats.push(o); L.sand++; } }
}
const r0 = R.render; R.render = function (sc) { let n = -1, f = -1; try { const g = G.GFX, W = Game.W && Game.W(), P = Game.P; if (g && g.on && g.live > 0 && sc === Game.scene && W && W.surfAt && sc.env && sc.pts && sc.flats && R.ptsBuf && Game.mode === 'play' && !sc.indoor && !(P && P.indoor) && R.skyOn && !(G.DW && G.DW.on && G.DW.on()) && max(abs(sc.cam[0]), abs(sc.cam[2])) < W.half - 4) { n = sc.pts.n; f = sc.flats.length; air(sc, W); } } catch (e) { if (!L.err) { L.err = 1; console.error('livingair', e); } }
  const r = r0.apply(this, arguments); if (n >= 0) sc.pts.n = n; if (f >= 0) sc.flats.length = f; return r; };
})(window.G);
