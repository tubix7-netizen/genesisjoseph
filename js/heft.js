/* 약속의 길 — 들기와 내려놓기 (heft.js)
   항아리, 바구니, 수박, 자루는 「들기」를 누르는 순간 땅에서 사라져 품 안에 나타났고, 「두기」를 누르면 발 앞에 뚝 놓여 있었다.
   이제는 다가가 몸을 숙이고, 두 손이 그것에 닿은 뒤에 함께 올라온다. 무거울수록 오래 걸린다. 내려놓을 때는 놓일 자리까지 손이 데려간다.
   몸이 숙고 펴지는 순서는 기록된 사람의 것이다(js/sackload.js heave). 끄기: ?heft=0 */
'use strict';
(function (G) {
const Game = G.Game, Ph = G.Phys, M = G.Motion, H = G.Human, D = G.DrawWater, K = G.Sack;
if (!Game || !Ph || !Ph.pick || !Ph.place || !M || !M.POSES || !H || !D || !D.stance || !K || !K.heave || /[?&]heft=0\b/.test(location.search)) return;
const B = G.HBI, { sin, cos, hypot, max, min } = Math, lerp = (a, b, k) => a + (b - a) * k, ez = (a, b, x) => { x = max(0, min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
const Hf = G.Heft = { q: null }, POLE = [0.75, -1, -0.1], HOLD = [0.01, 1.005, 0.29], SIDE = [-0.24, 0.86, 0.06]; // where it is carried: before the chest, or from the right hand
const free = P => !P.ride && !P.swim && !P.climb && !P.act && !P.downed && !P.sleeping && !P.emote && P.grounded && !Game.cineOn && Game.mode === 'play' && P.rig;
/* s: seconds; the heavier, the slower */
const times = (b, heavy) => { const w = 1 + 0.35 * min(1, b.K.m / 20); return heavy ? { reach: 0.46 * w, grab: 0.58 * w, up: 1.12 * w, end: 1.34 * w } : { reach: 0.36, grab: 0.44, up: 0.84, end: 1 }; };
/* a thing at (x, y, z) in the space of the body */
const local = (P, q) => { const dx = q.x - P.x, dz = q.z - P.z, c = cos(P.face), s = sin(P.face); return [dx * c - dz * s, q.y - P.y, dx * s + dz * c]; };
const standoff = (b, heavy) => heavy ? 0.3 + b.K.r * 0.75 : 0.3;

const pick0 = Ph.pick; Ph.pick = function (b) { const P = Game.P; if (!b || Ph.held || P.carry || b._onCart || !free(P) || Math.abs(b.y - P.y) > 1.3 || b.y - P.y < -0.15) return pick0.apply(this, arguments);
  const heavy = Ph.heavy(b), T = times(b, heavy), a = Math.atan2(b.x - P.x, b.z - P.z), d = standoff(b, heavy), off = heavy ? 0 : 0.2; // a light thing is taken beside the right foot
  const q = Hf.q = { b, heavy, T, up: 1, x: b.x, y: b.y, z: b.z }, px = b.x - sin(a) * d + cos(a) * off, pz = b.z - cos(a) * d - sin(a) * off;
  const ok = !Game.solidAt || !Game.solidAt(px, pz, 0.26, P.col); b.mine = 2.6; /* his own shins do not kick it away while he comes up to it */
  Game.useAction({ anim: 'heftUp', dur: T.end, hit: T.grab / T.end, x: ok ? px + sin(a) * 2 : b.x, z: ok ? pz + cos(a) * 2 : b.z, post: ok ? { x: px, z: pz, face: a } : undefined, label: '들기',
    fn: () => { if (b.gone || Ph.held || Ph.list.indexOf(b) < 0 || hypot(b.x - q.x, b.z - q.z) > 0.25) { q.miss = 1; return; } b.mine = 0; q.x = b.x; q.y = b.y; q.z = b.z; pick0.call(Ph, b); b.heft = carryOn; } }); };

const spotOf = (b, P) => { const W = Game.W(), x = P.x + sin(P.face) * 0.75, z = P.z + cos(P.face) * 0.75, o = { x, z }; W.collide(o, b.K.r, W.heightAt(x, z)); return { x: o.x, z: o.z, y: W.heightAt(o.x, o.z) + b.K.r }; }; // the same place js/carry.js gives it
const place0 = Ph.place; Ph.place = function (at, done) { /* w1 at = [x, y, z] of its middle when it goes onto something (the bed of the cart), done = what happens once it lies there */ const P = Game.P, b = Ph.held, own = typeof done === 'function'; if (!b || !free(P)) return own ? done() : place0.apply(this, arguments); const s = own ? { x: at[0], y: at[1], z: at[2] } : spotOf(b, P), dy = s.y - b.K.r - P.y; if (!own && (dy < -0.45 || dy > 0.95) /* a ledge or a low wall is reached with the arms */) return place0.apply(this, arguments);
  const heavy = Ph.heavy(b), T = times(b, heavy), q = Hf.q = { b, heavy, T, up: 0, x: s.x, y: s.y, z: s.z }; b.heft = carryOn;
  Game.useAction({ anim: 'heftDown', dur: T.end, hit: 1 - T.reach / T.end, label: '두기', fn: () => { if (Ph.held === b) own ? done() : place0.call(Ph); b.heft = null; q.let = 1; } }); };

/* between the ground and the hands (called by js/physics.js after it has put the thing into the hands) → how far it has turned to the way he faces */
function carryOn(b, P) { const q = Hf.q; if (!q || q.b !== b || !/^heft/.test(P.act || '')) { b.heft = null; return 1; } const t = P.actT, T = q.T, k = q.up ? ez(T.grab, T.grab + 0.16, t) : 1 - ez(T.end - T.grab - 0.16, T.end - T.reach - 0.03, t);
  b.x = lerp(q.x, b.x, k); b.y = lerp(q.y, b.y, k); b.z = lerp(q.z, b.z, k); return q.up ? ez(T.grab, T.up, t) : 1; }

function pose(rig, p, st, up) { const q = Hf.q, P = Game.P; if (!q) return; const T = q.T, t = up ? p * T.end : (1 - p) * T.end /* putting down is the same way back */, r = q.b.K.r, A = local(P, q), low = max(0, min(1, (0.95 - A[1]) / 0.75));
  const h = up ? K.heave(t, 0, T.reach, T.grab, T.up) : K.heave(p * T.end, T.end - T.up, T.end - T.grab, T.end - T.reach, T.end), deep = (q.heavy ? 1 : 0.72) * lerp(0.15, 1, low), lean = h[1] * deep, drop = h[0] * deep, back = q.heavy ? 0.07 * min(1, q.b.K.m / 14) * (up ? ez(T.grab + 0.2, T.up, t) * (1 - ez(T.up, T.end, t)) : 0) : 0;
  D.stance(rig, { hip: 0.8 * lean, chest: 0.58 * lean - back, head: -0.3 * lean, bend: 0.46 * drop + 0.015, z: -0.19 * lean, wide: q.heavy ? 0.07 * lean : 0.02, fr: q.heavy ? 0.03 : 0.1 * lean, heel: 0.8 * drop, roll: 0, ctw: q.heavy ? 0 : 0.2 * lean, croll: q.heavy ? 0 : -0.1 * lean });
  const w = ez(T.grab, T.up, t), k = up ? ez(0.04, T.reach, t) * (1 - ez(T.up, T.end, t)) : (1 - ez(T.up, T.end, t)) * ez(0.02, T.reach, t), to = q.heavy ? HOLD : SIDE;
  if (q.heavy) { const c = [lerp(A[0], to[0], w), lerp(A[1] - 0.25 * r, to[1], w) + 0.06 * sin(w * Math.PI) * 0, lerp(A[2] - 0.55 * r, to[2], w)], x = lerp(r * 0.86, 0.14, w); H.reach(rig, 'L', 'w', [c[0] + x, c[1] + 0.035 * w, c[2] - 0.02 * w], k, POLE); H.reach(rig, 'R', 'w', [c[0] - x, c[1] - 0.035 * w, c[2] + 0.02 * w], k, POLE); }
  else { H.reach(rig, 'R', 'w', [lerp(A[0], to[0], w), lerp(A[1] + 0.75 * r, to[1], w), lerp(A[2] - 0.05, to[2], w)], k, [0.5, -1, -0.5]); H.reach(rig, 'L', 'tL', [0.05, 0.58, 0.14], 0.9 * lean, [1, -0.5, -0.2]); } }
M.POSES.heftUp = (rig, p, t, st) => pose(rig, p, st, 1); M.POSES.heftDown = (rig, p, t, st) => pose(rig, p, st, 0);
if (M.HOLD_IK_OFF) { M.HOLD_IK_OFF.add('heftUp'); M.HOLD_IK_OFF.add('heftDown'); }
})(window.G);
