/* 약속의 길 — v30 the title: the land itself. Wide, slow pictures from Joseph's road follow one another behind the lettering — the hills
   above his father's tents at sundown, a caravan of camels going down to Egypt, the Nile before the pyramids — each with a low sun of its own.
   Portrait keeps the horizon in the middle (lettering in the sky, menu on the dark ground); landscape keeps the subject to the right of them.
   titleVista() in ep_sources/joseph/f_runtime.js hands over to G.Title.start(); the finished story keeps its own picture (vizTitle). */
(function (G) {
'use strict';
const T = G.Title = { on: false, i: 0, t0: 0, fade: 1 }, Gm = () => G.Game, PI = Math.PI, lerp = (a, b, k) => a + (b - a) * k, sm = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const LEN = 15, IN = 1.6, OUT = 1.3; // seconds of one picture, and of its fades
const CAR = ['ishmael', 'camel1', 'midian', 'camel2', 'ishBoy', 'camel3'];
/* p: where the land is loaded round (and where Joseph stands when `him`); cam(k): from/to over the picture; sun: direction [x, height, z] */
const SHOTS = [
  { id: 'caravan', p: [76, 25], hour: 18.5, sun: [-1, 0.24, 0.02], car: { from: [50, 24], to: [50, 60] },
    cam: k => ({ c: [84 - k * 1.4, 1.3, 25 + k * 1.2], l: [50, 0, 25.5], ly: 17 }), wide: 9, fov: 0.8,
    sky: { top: [0.16, 0.10, 0.26], hor: [1.0, 0.36, 0.09], fog: [0.92, 0.38, 0.14], sun: [1.3, 0.5, 0.18], amb: [0.30, 0.2, 0.28], gnd: [0.2, 0.11, 0.1], cloud: [1.0, 0.42, 0.22], den: 1 / 170 } },
  { id: 'nile', p: [-72, -152], hour: 18.6, sun: [-1, 0.13, -0.12],
    cam: k => ({ c: [-68, 3.2, -151 + k * 2.2], l: [-205, 0, -172], ly: 22 }), wide: 40, fov: 0.78,
    sky: { top: [0.17, 0.14, 0.38], hor: [1.0, 0.50, 0.30], fog: [0.90, 0.46, 0.34], sun: [1.2, 0.56, 0.32], amb: [0.36, 0.28, 0.42], gnd: [0.2, 0.15, 0.2], cloud: [1.0, 0.55, 0.45], den: 1 / 330 } },
  { id: 'hill', p: [230, -32], face: -PI / 2, him: true, hour: 18.3, sun: [-1, 0.2, 0.17],
    cam: k => ({ c: [234.6 + k * 0.9, 1.9 + k * 0.2, -31.2 - k * 0.5], l: [180, 0, -33.6], ly: 35 }), wide: 9,
    sky: { top: [0.24, 0.30, 0.60], hor: [1.0, 0.60, 0.46], fog: [0.86, 0.58, 0.56], sun: [1.08, 0.62, 0.44], amb: [0.42, 0.36, 0.48], gnd: [0.26, 0.2, 0.22], cloud: [1.0, 0.68, 0.6], den: 1 / 240 } },
];
T.SHOTS = SHOTS;
let veil = null;
function setVeil(v) { if (!veil) { veil = document.getElementById('tVeil'); if (!veil) return; } const s = v.toFixed(2); if (veil.dataset.v !== s) { veil.dataset.v = s; veil.style.opacity = s; } }
function place(id, x, z, f) { const n = Gm().ENT.npcs[id]; if (!n) return null; n.forceVis = true; n.x = x; n.z = z; n.y = Gm().W().heightAt(x, z); n.face = n.homeFace = f; n.wander = null; if (n.col) { n.col.x = x; n.col.z = z; } return n; }
function park() { for (const id of CAR) { const n = Gm().ENT.npcs[id]; if (n && n.forceVis) { n.forceVis = undefined; n.walk = null; } } }
function open(i) { // set the stage for picture i
  const g = Gm(), P = g.P, W = g.W(), s = SHOTS[T.i = i], S = g.S();
  P.x = s.p[0]; P.z = s.p[1]; P.y = W.heightAt(P.x, P.z); P.face = s.face || 0; P.vx = P.vz = 0; P.emote = P.cpose = P.carry = null; S.hand = null; S.time = s.hour; g.titleHero = !!s.him;
  if (s.him) g.setOutfit('default'); park();
  if (s.car) { const [ax, az] = s.car.from, [bx, bz] = s.car.to, f = Math.atan2(bx - ax, bz - az), dx = Math.sin(f), dz = Math.cos(f);
    CAR.forEach((id, k) => { const back = k * 3.5, x = ax - dx * back, z = az - dz * back, n = place(id, x, z, f); if (n) n.walk = { x: x + dx * 60, z: z + dz * 60, sp: 1.35, path: null, stuck: 0 }; }); }
}
T.start = function (S, g) {
  T.on = true; T.t0 = 0; T.last = 0; T.i = 0; open(0); setVeil(1);
  G.EP.joseph.titleCam = { x: SHOTS[0].p[0], z: SHOTS[0].p[1], r: 6, h: 2, fn: cam };
};
function cam(t, W, P) {
  if (!T.t0) T.t0 = t; let e = t - T.t0; const only = T.solo !== undefined;
  if (e > LEN && !only) { open((T.i + 1) % SHOTS.length); T.t0 = t; e = 0; }
  if (only && T.i !== T.solo) { open(T.solo); T.t0 = t; e = 0; }
  const s = SHOTS[T.i], k = Math.min(1, e / LEN), q = s.cam(k), tall = innerHeight > innerWidth;
  setVeil(only ? 0 : Math.max(1 - sm(0.35, IN, e), sm(LEN - OUT, LEN - 0.1, e))); // black until the new land has drawn itself
  const y0 = W.heightAt(s.p[0], s.p[1]), cy = Math.max(W.heightAt(q.c[0], q.c[2]) + 0.8, (s.him ? y0 : W.heightAt(q.c[0], q.c[2])) + q.c[1]);
  let lx = q.l[0], lz = q.l[2], ly = q.ly; const dx = lx - q.c[0], dz = lz - q.c[2], d = Math.hypot(dx, dz) || 1;
  if (!tall) { lx += dz / d * s.wide; lz -= dx / d * s.wide; } // the subject moves to the right of the lettering
  return { x: q.c[0], y: cy + Math.sin(t * 0.5) * 0.012, z: q.c[2], lx, ly, lz, fov: (s.fov || 0.95) * (tall ? 1 : 0.8) };
}
/* the light of the picture (EP.mood asks here first while the title is up) */
T.mood = function () { if (!T.on || Gm().mode !== 'title') return null; const s = SHOTS[T.i], c = s.sky;
  return { mod(e) { e.skyTop = c.top; e.skyHor = c.hor; e.fogCol = c.fog; e.sunCol = c.sun; e.skyAmb = c.amb; e.gndAmb = c.gnd; e.cloudCol = c.cloud; e.fogDen = c.den; e.night = 0; const l = Math.hypot(...s.sun); e.sunDir = s.sun.map(v => v / l); } }; };
T.stop = function () { if (!T.on) return; T.on = false; park(); setVeil(0); };
})(window.G);
