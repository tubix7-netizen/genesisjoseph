/* 약속의 길 — v72 모래 위 발자국 (sandprint.js)
   모래를 밟으면 뒤꿈치와 앞꿈치가 옴폭 눌리고, 해를 등진 쪽 턱이 밝게 빛나요. 왼발, 오른발이 번갈아 남고, 바람이 일이 분 안에 메워요. 가까이 걷는 이들의 발자국도 남아요.
   A print is a small painted hollow: a dark wall on the sun's side, a lit one across from it and a soft lip round both. One ring of slots, nothing allocated while walking.
   끄기: G.GFX.prints = 0 */
'use strict';
(function (G) {
const Game = G.Game, R = G.R; if (!Game || !R) return;
const { sin, cos, hypot, max, min, atan2, floor, exp, sqrt, PI } = Math, MAX = 130, SEC = 12, LIFE = 95;
const SP = G.SandPrint = { ring: [], at: 0, n: 0 }, mesh = {}, pool = []; let last = 0, T = 0;
const sm = (a, b, x) => { const t = max(0, min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
for (let i = 0; i < MAX; i++) SP.ring.push({ x: 0, z: 0, f: 0, s: 1, l: 0, t: -1e9, k: 0 });
/* sec: where the sun stands as seen from the foot; l: left or right */
function shape(l, sec) { const key = l * SEC + sec; if (mesh[key]) return mesh[key]; const g = new G.GB(3), N = 18, sa = sec / SEC * 2 * PI, sx = sin(sa), sz = cos(sa), side = l ? 1 : -1, RG = [0, 0.55, 0.86, 1.14, 1.55];
  const at = (a, r) => { const z = cos(a), w = (0.050 + 0.011 * sm(-0.1, 0.6, z)) * (1 - 0.26 * exp(-(((z + 0.12) / 0.33) ** 2))); return [(sin(a) * w + side * 0.008 * z * z) * r, z * (0.135 + (r > 1 ? -0.028 * (r - 1) : 0)) * r]; };
  const put = (i, k) => { const a = i / N * 2 * PI, p = at(a, RG[k]), nx = sin(a) * 0.94, nz = cos(a) * 0.62, s = (nx * sx + nz * sz) / (hypot(nx, nz) || 1); let v = k === 0 ? -0.26 : k === 1 ? -0.26 - 0.10 * s : k === 2 ? (s > 0 ? -0.22 - 0.48 * s : 0.62 * -s - 0.10) : k === 3 ? (s > 0 ? 0.50 * s : 0.26 * s) : s > 0 ? 0.001 : -0.001;
    const hi = v > 0; g.d.push(p[0], 0, p[1], 0, 1, 0, hi ? 1 : 0.47, hi ? 0.93 : 0.31, hi ? 0.72 : 0.40, k === 4 ? 0 : Math.abs(v), 0); };
  for (let k = 0; k < 4; k++) for (let i = 0; i < N; i++) { put(i, k); put(i + 1, k + 1); put(i, k + 1); if (k) { put(i, k); put(i + 1, k); put(i + 1, k + 1); } }
  return mesh[key] = R.mesh(g); }
SP.press = function (x, z, f, l, s, deep) { const g = G.GFX, W = Game.W(); if (!g || !g.on || !g.prints || !W || !W.surfAt || W.surfAt(x, z) !== 'sand' || W.water && W.heightAt(x, z) < W.water.level + 0.05) return;
  const t = W.trodA ? W.trodA[Math.round((z + W.half) / W.cell) * W.N + Math.round((x + W.half) / W.cell)] / 15 : 0, q = SP.ring[SP.at]; SP.at = (SP.at + 1) % MAX; q.x = x; q.z = z; q.f = f; q.l = l; q.s = s; q.t = T; q.k = deep * (1 - 0.62 * t); };
/* people who walk near by: a print for every step's length */
function others(P) { const E = Game.ENT; if (!E || !E.npcs) return; const lim = Game.COARSE ? 5 : 10; let c = 0; for (const id in E.npcs) { const n = E.npcs[id]; if (!n.vis || !n.near || n.d.animal) continue; const ax = n.x - P.x, az = n.z - P.z; if (ax * ax + az * az > 190) { n._spx = undefined; continue; } if (n._spx === undefined) { n._spx = n.x; n._spz = n.z; n._spl = 0; continue; } const dx = n.x - n._spx, dz = n.z - n._spz, d = hypot(dx, dz); if (d < 0.62) continue; n._spx = n.x; n._spz = n.z; if (d > 2 || ++c > lim) continue; n._spl ^= 1; if (Math.abs((n.y || 0) - Game.W().heightAt(n.x, n.z)) > 0.12) continue; const f = atan2(dx, dz), o = n._spl ? 0.085 : -0.085; SP.press(n.x + cos(f) * o, n.z - sin(f) * o, f, n._spl, n.scale || 1, 0.9); } }
function draw(sc, W) { const c = sc.cam, E = sc.env, low = Game.COARSE || Game.SET.quality !== 'high', cap = low ? 26 : 60, reach = low ? 11 : 17, fx = sc.target[0] - c[0], fz = sc.target[2] - c[2], fl = hypot(fx, fz) || 1, sun = atan2(E.sunDir[0], E.sunDir[2]), day = 1 - 0.55 * (E.night || 0), lowS = 0.68 + 0.32 * sm(0.9, 0.25, E.sunDir[1]), br = 1 - 0.62 * (E.night || 0); SP.n = 0;
  for (let i = 1; i <= MAX && SP.n < cap; i++) { const q = SP.ring[(SP.at - i + MAX) % MAX], age = T - q.t; if (age > LIFE) { if (q.t < -1e8) break; continue; } const ax = q.x - c[0], az = q.z - c[2], d = hypot(ax, az); if (d > reach || ax * fx + az * fz < -1.2 * fl) continue;
    const a = q.k * (1 - sm(LIFE * 0.35, LIFE, age)) * sm(0, 0.25, age + 0.12) * sm(reach, reach * 0.6, d) * day * lowS * G.GFX.prints; if (a < 0.02) continue;
    const o = pool[SP.n] || (pool[SP.n] = { m: new Float32Array(16), color: [1, 1, 1, 1], alpha: true }); SP.n++; let u = (sun - q.f) / (2 * PI); u -= floor(u); o.mesh = shape(q.l, Math.round(u * SEC) % SEC);
    const gx = (W.heightAt(q.x + 0.2, q.z) - W.heightAt(q.x - 0.2, q.z)) / 0.4, gz = (W.heightAt(q.x, q.z + 0.2) - W.heightAt(q.x, q.z - 0.2)) / 0.4, s = q.s * (1.16 + 0.12 * age / LIFE), m = o.m, cf = cos(q.f) * s, sf = sin(q.f) * s; m.fill(0); m[0] = cf; m[1] = cf * gx - sf * gz; m[2] = -sf; m[5] = 1; m[8] = sf; m[9] = sf * gx + cf * gz; m[10] = cf; m[12] = q.x; m[13] = W.heightAt(q.x, q.z) + 0.012; m[14] = q.z; m[15] = 1;
    const dd = max(1.5, hypot(d, c[1] - m[13])); o.pull = 0.05 * 0.15 / (dd * dd) * 16777216; o.color[0] = o.color[1] = br; o.color[2] = br * (1 + 0.15 * (E.night || 0)); o.color[3] = a; sc.flats.push(o); } }
const r0 = R.render; R.render = function (sc) { let f = -1; try { const g = G.GFX, W = Game.W && Game.W(), P = Game.P; if (sc === Game.scene && W && sc.env && sc.flats && g && g.on && g.prints > 0 && W.surfAt && P && !sc.indoor && !P.indoor) { const t = sc.time || 0, dt = max(0, min(2, t - last)); last = t; T += dt * (1 + 2.2 * (sc.gust || (G.SandWind ? G.SandWind.k : 0)) + max(0, ((G.Weather && G.Weather.cur.wind) || 0.8) - 1)); others(P); f = sc.flats.length; draw(sc, W); } } catch (e) { if (!SP.err) { SP.err = 1; console.error('sandprint', e); } }
  const r = r0.apply(this, arguments); if (f >= 0) sc.flats.length = f; return r; };
})(window.G);
