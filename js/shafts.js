/* 약속의 길 — v66 창과 문으로 드는 빛 (shafts.js)
   지붕 밑에 들어서면 높은 창에서 빛줄기가 비스듬히 내려와 바닥에 창살 그림자가 진 볕 자리를 만들고, 그 안에 먼지가 떠다녀요.
   해가 그 창 쪽에 있으면 해의 방향을 따라 하루 동안 자리가 옮겨 가고, 반대쪽이면 하늘빛만 옅게 들어요. 밤에는 달빛이 푸르게.
   빛줄기 자체는 js/haze.js가 그려요. 끄기: G.GFX.roomShaft = 0
   G.Shafts.add({x,y,z, nx,nz, w,h, floor, door?, k?, on?}) : n = 방 안쪽을 보는 방향, w·h = 창의 크기, floor = 바닥 높이 */
'use strict';
(function (G) {
const Game = G.Game, R = G.R, list = []; if (!Game || !R) return;
const Sh = G.Shafts = { list, add: o => { list.push(o); return o; } };
const sm = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
let patch = null, built = null; const keep = [], col = [1, 1, 1], A = [0, 0, 0], B = [0, 0, 0], HOT = { noSpill: true }, DOOR = { noSpill: true, noSource: true };
/* the patch of sun on the floor: the window's own shape with its four bars, soft at the edge */
function mesh() { const g = new G.GB(66), nx = 30, ny = 8, e = t => sm(0, 0.16, Math.min(t, 1 - t)), put = (i, j) => { const u = i / nx, v = j / ny, b = Math.abs(((u * 5) % 1) - 0.5) * 2; g.d.push(u - 0.5, v - 0.5, 0, 0, 0, 1, 1, 1, 1, e(u) * e(v) * (1 - 0.55 * sm(0.62, 1, b)) * (1 - 0.45 * sm(0.14, 0, Math.abs(v - 0.5))), 0); };
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { put(i, j); put(i + 1, j); put(i + 1, j + 1); put(i, j); put(i + 1, j + 1); put(i, j + 1); } return R.mesh(g); }
/* the fixed rooms of the story; a village house gives its two windows while its door is open to us */
function rooms(W) { built = W; list.length = 0; const at = (x, z) => W.heightAt(x, z);
  { const y = at(-18.4, -9); Sh.add({ x: -18.4, y: y + 2.5, z: -9.56, nx: 0, nz: 1, w: 0.8, h: 0.5, floor: y + 0.03, k: 1.7, day: true, id: 'jcell' }); } /* the cell: by night its moonbeam belongs to the story (f_runtime.js) */
  { const y = at(-10.5, 45); Sh.add({ x: -10.4, y: y + 1.7, z: 49.4, nx: 0, nz: -1, w: 2.6, h: 1.6, floor: y, door: 1, id: 'kitchen' }); }
  { const y = at(-10.5, 45); Sh.add({ hole: 1, x: -10.6, z: 42.9, y: y + 2.5, floor: y, r: 0.3, oven: y + 0.85, id: 'kitchenS' }); } /* w1 the smoke hole over the bread oven */
  { const y = at(-30, -186); for (const x of [-46, -14]) Sh.add({ x, y: y + 2.1, z: -182.3, nx: 0, nz: -1, w: 2.2, h: 1.7, floor: y, door: 1, id: 'ph' + x }); } }
function house() { const H = G.Homes, h = H && (Game.S().flags.inHouse || H.doors && H.doors.visit && H.doors.visit()); if (!h || !H.point) return; const q = H.room(), fl = H.doors && H.doors.floor && H.doors.floor(h), y = fl == null ? q.y : fl;
  for (const x of [-1.6, 1.6]) { const a = H.point(h, x, q.d / 2 - 0.12), b = H.point(h, x, q.d / 2 - 1.12); let nx = b[0] - a[0], nz = b[1] - a[1]; const l = Math.hypot(nx, nz) || 1; draw({ x: a[0], y: y + 1.98, z: a[1], nx: nx / l, nz: nz / l, w: 0.72, h: 0.56, floor: y + 0.012, id: 'home' + x, home: 1 }); }
  if (h.t === 'bake') { const a = H.point(h, 2.35, 1.75), s = H.point(h, 2.4, 2.1); hole({ x: a[0], z: a[1], sx: s[0], sz: s[1], y: y + q.h - 0.04, floor: y + 0.012, r: 0.28, oven: y + 1.05, id: 'homeS' }); } }
/* w1 the smoke hole of a hearth: a square of sky in the ceiling, a column of light leaning with the sun, a soft pool on the floor and the smoke that climbs into it */
let pool = null; const SM = [0.62, 0.66, 0.78], HOLE = { noSpill: true };
function poolMesh() { const g = new G.GB(67), N = 24, rg = [0, 0.35, 0.6, 0.8, 1], al = [1, 0.95, 0.6, 0.22, 0], put = (i, k) => { const a = i / N * Math.PI * 2, r = rg[k] * (1 + 0.07 * Math.sin(a * 3 + 1) + 0.04 * Math.sin(a * 7)); g.d.push(Math.cos(a) * r * 0.5, Math.sin(a) * r * 0.5, 0, 0, 0, 1, 1, 1, 1, al[k], 0); }; for (let k = 0; k < 4; k++) for (let i = 0; i < N; i++) { put(i, k); put(i + 1, k + 1); put(i, k + 1); put(i, k); put(i + 1, k); put(i + 1, k + 1); } return R.mesh(g); }
function flat(x, y, z, w, d, a, up) { const q = keep[n] || (keep[n] = { mesh: null, m: G.m4(), color: [1, 1, 1, 1], pull: 30 }); n++; q.mesh = pool || (pool = poolMesh()); const m = q.m; m.fill(0); m[0] = w; m[6] = d * up; m[9] = 1; m[12] = x; m[13] = y; m[14] = z; m[15] = 1; q.color[0] = col[0]; q.color[1] = col[1]; q.color[2] = col[2]; q.color[3] = a; F.flats.push(q); }
function hole(o) { const night = E.night || 0, c = F.cam, dx = c[0] - o.x, dz = c[2] - o.z; if (dx * dx + dz * dz > 400) return;
  const day = sm(0.7, 0.15, night) * (1 - 0.55 * sm(0.45, 0.95, E.cloud || 0)), sd = E.sunDir, su = E.sunCol, mx = Math.max(su[0], su[1], su[2], 0.01), fall = o.y - o.floor;
  let lx = -sd[0] / Math.max(0.5, sd[1]) * 0.55, lz = -sd[2] / Math.max(0.5, sd[1]) * 0.55; const l = Math.hypot(lx, lz); if (l > 0.55) { lx *= 0.55 / l; lz *= 0.55 / l; } const k = (o.k || 1) * G.GFX.roomShaft * day;
  for (let i = 0; i < 3; i++) col[i] = su[i] / mx * [1, 0.93, 0.76][i];
  A[0] = o.x; A[1] = o.y; A[2] = o.z; B[0] = o.x + lx * fall; B[1] = o.floor; B[2] = o.z + lz * fall;
  if (k > 0.03) { G.Haze.draw(F.flats, 'sh_' + o.id, A, B, o.r * 1.15, col, k * 1.0, T, HOLE); flat(B[0], o.floor + 0.035, B[2], o.r * 4.2, o.r * 4.2, 0.5 * k, 1); flat(o.x, o.y - 0.015, o.z, o.r * 2.6, o.r * 2.6, 0.95 * k, -1); }
  if (o.oven) { A[1] = o.oven; A[0] = o.sx === undefined ? o.x : o.sx; A[2] = o.sz === undefined ? o.z - 0.2 : o.sz; B[0] = o.x; B[1] = o.y; B[2] = o.z; G.Haze.draw(F.flats, 'sm_' + o.id, A, B, 0.2, SM, 0.10 + 0.26 * k, T * 1.6, HOLE); } }
let F = null, E = null, T = 0, n = 0;
function draw(o) { const night = E.night || 0, sd = E.sunDir, day = 1 - night, cl = 1 - 0.6 * sm(0.45, 0.95, E.cloud || 0); if (o.day && day < 0.5) return;
  const c = F.cam, dx = c[0] - o.x, dz = c[2] - o.z; if (dx * dx + dz * dz > 400) return;
  /* where the light comes from: the sun itself when it stands on that side, else the bright sky above the sill */
  const face = -(sd[0] * o.nx + sd[2] * o.nz), low = sm(0.02, 0.10, sd[1]), sun = sm(0.06, 0.30, face) * low; if (o.door && sun < 0.05) return;
  let x = -sd[0] * sun + o.nx * 0.75 * (1 - sun), z = -sd[2] * sun + o.nz * 0.75 * (1 - sun), y = -Math.max(sd[1], 0.30) * sun - 0.72 * (1 - sun); const fall = o.y - o.floor, L = fall / -y; x *= L; z *= L; const run = Math.hypot(x, z), cut = run > 5 ? 5 / run : 1;
  const moon = sm(0.45, 0.8, night), k = (o.k || 1) * G.GFX.roomShaft * (moon > 0 ? 0.34 * (0.35 + 0.65 * sun) * moon : cl * (0.44 + 0.56 * sun) * sm(0.55, 0.1, night)); if (k < 0.02) return;
  const su = E.sunCol, mx = Math.max(su[0], su[1], su[2], 0.01), sk = E.skyAmb || E.skyTop || su, ms = Math.max(sk[0], sk[1], sk[2], 0.01);
  for (let i = 0; i < 3; i++) col[i] = moon > 0 ? [0.52, 0.72, 1][i] : (su[i] / mx * [1, 0.90, 0.68][i]) * sun + (0.55 * sk[i] / ms + 0.45) * (1 - sun);
  A[0] = o.x + o.nx * 0.05; A[1] = o.y; A[2] = o.z + o.nz * 0.05; B[0] = o.x + x * cut; B[1] = o.y - fall * cut; B[2] = o.z + z * cut;
  G.Haze.draw(F.flats, 'sh_' + o.id, A, B, o.door ? o.w * 0.42 : 0.5, col, k * (o.door ? 0.55 : 0.85), T, o.door ? DOOR : HOT);
  if (o.door || cut < 1) return; if (!patch) patch = mesh(); /* (through a doorway the shadow map lays the patch itself) */
  const q = keep[n] || (keep[n] = { mesh: patch, m: G.m4(), color: [1, 1, 1, 1], pull: 30 }); n++; const m = q.m, s = o.h / fall; m.fill(0); m[0] = o.nz * o.w * 1.15; m[2] = -o.nx * o.w * 1.15; m[4] = x * s * 1.1; m[6] = z * s * 1.1; m[9] = 1; m[12] = B[0]; m[13] = o.floor + 0.03; m[14] = B[2]; m[15] = 1;
  q.color[0] = col[0]; q.color[1] = col[1]; q.color[2] = col[2]; q.color[3] = Math.min(1, k * (0.34 + 0.5 * sun)); F.flats.push(q); }
addEventListener('load', () => G.Light && G.Light.add(p => { const e = Game.scene && Game.scene.env; if (!e || !(G.GFX.roomShaft && (e.night || 0) > 0.3)) return; const W = Game.W(), P = Game.P; if (built === W && Math.hypot(P.x + 10.6, P.z - 42.9) < 18 && list.some(o => o.id === 'kitchenS')) p(-10.6, W.heightAt(-10.5, 45) + 1.0, 43.3, 5.5, 2); })); /* the embers of the bread oven warm the kitchen at night */
const r0 = R.render; R.render = function (sc) { let len = -1; try { const W = Game.W && Game.W(); if (sc === Game.scene && W && sc.env && sc.flats && G.Haze && G.GFX && G.GFX.on && G.GFX.roomShaft && (sc.indoor || Game.cineOn)) { if (built !== W) rooms(W); len = sc.flats.length; F = sc; E = sc.env; T = sc.time || 0; n = 0; for (const o of list) o.hole ? hole(o) : draw(o); house(); } } catch (e) { if (!Sh.err) { Sh.err = 1; console.error('shafts', e); } }
  const r = r0.apply(this, arguments); if (len >= 0) sc.flats.length = len; return r; };
})(window.G);
