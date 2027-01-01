/* 약속의 길 — v59 바구니 들기 (bask.js)
   전에는 어디서 눌렀든 그 자리에서 바닥을 짚었고, 바구니는 반 초 뒤 품에 나타났다. 내려놓으면 사라졌다.
   · 바구니는 상이나 땅 위에 보이게 놓여 있다가 두 손에 잡혀 배 앞으로 올라온다. 내려놓으면 놓은 자리에 남는다.
   API  G.Bask.at(x, z, h, yaw) 놓인 자리 · G.Bask.post(spot, from) 설 자리 · G.Bask.lift(spot, done) · G.Bask.put(spot, done) · G.BASKS 놓여 있는 것들(이야기 쪽이 알려 준다)
   끄기: ?feel=0 */
'use strict';
(function (G) {
const Game = G.Game, M = G.Motion, H = G.Human, B = G.HBI, D = G.DrawWater, GR = G.Grasp, EP = G.EP && G.EP.joseph;
if (!Game || !M || !M.POSES || !M._ || !H || !H.reach || !B || !D || !D.stance || !GR || !EP || /[?&]feel=0\b/.test(location.search)) return;
const K = G.Bask = { q: null }, { sin, cos, PI, hypot, max } = Math, { angDiff, m4, m4trs } = G, add = M._.add;
const clamp = (x, a, b) => x < a ? a : x > b ? b : x, lerp = (a, b, k) => a + (b - a) * k, ez = k => { k = clamp(k, 0, 1); return k * k * (3 - 2 * k); }, sst = (a, b, x) => ez((x - a) / (b - a)), sfx = (n, o) => G.Audio && G.Audio.sfx(n, o);
const AHEAD = 0.46, W = 0.185, UP = { grab: 0.62, belly: 1.15, end: 1.3 }, DN = { place: 0.72, let: 0.86, end: 1.35 };
K.at = (x, z, h, yaw) => ({ x, z, yaw: yaw || 0, y: Game.W().heightAt(x, z) + (h || 0) });
/* 설 자리: from = 볼 수 있는 쪽들(상 앞뒤), 없으면 지금 오는 쪽 */
K.post = (s, faces, ahead) => { const P = Game.P, a = ahead || AHEAD; let b = null; const L = faces || [0, 0.6, -0.6, 1.2, -1.2, PI].map(d => Math.atan2(s.x - P.x, s.z - P.z) + d); for (let i = 0; i < L.length; i++) { const f = L[i], x = s.x - sin(f) * a, z = s.z - cos(f) * a, c = hypot(x - P.x, z - P.z) + (faces ? 0 : i * 0.2) + (Game.solidAt && Game.solidAt(x, z, 0.26) ? 9 : 0); if (!b || c < b.c) b = { x, z, face: f, c }; } return b; };
function start(s, up, done) { const P = Game.P; K.q = { s, up, done, t: 0, m: m4(), a: clamp(hypot(s.x - P.x, s.z - P.z), 0.34, 0.6) }; if (!up) { P.carry = null; s.yaw = P.face; } P.act = up ? 'baskUp' : 'baskDown'; P.actT = 0; P.actDur = up ? UP.end : DN.end; P.actHits = 1; P.fired = true; P.actProp = null; const f = P.face + PI, d = angDiff(f, Game.CAM.yaw); K.q.cam = f + (d >= 0 ? 1 : -1) * clamp(Math.abs(d), 0.75, 1.3); }
K.lift = (s, done) => start(s, 1, done); K.put = (s, done) => start(s, 0, done);
const lowOf = y => clamp((0.95 - y) / 0.8, 0, 1);
const body = (rig, k) => D.stance(rig, { hip: 0.82 * k, chest: 0.6 * k, head: -0.3 * k + 0.12, bend: 0.5 * k + 0.015, z: -0.2 * k, wide: 0.075, fr: 0.03, heel: 0.8 * k });
const hands = (rig, c, k) => { H.reach(rig, 'L', 'w', [W, c[0], c[1]], k, [1, -0.7, -0.35]); H.reach(rig, 'R', 'w', [-W, c[0], c[1]], k, [1, -0.7, -0.35]); };
const pose = (rig, t, up) => { const q = K.q; if (!q) return; const y = q.s.y - Game.P.y + 0.1, low = lowOf(y), lift = up ? sst(UP.grab, UP.belly, t) : 1 - sst(0.05, DN.place, t), bow = (up ? sst(0, UP.grab - 0.1, t) * (1 - lift) : (1 - lift) * (1 - sst(DN.let, DN.end, t)));
  body(rig, bow * lerp(0.2, 1, low)); const c = H.pointOn(rig, 'c', [0, 1.0, 0.235]), rise = 0.1 * sin(PI * lift) * (1 - low); hands(rig, [lerp(y, c[1], lift) + rise, lerp(q.a - 0.03, c[2], lift)], up ? sst(0, UP.grab - 0.06, t) : 1 - sst(DN.let, DN.let + 0.34, t)); };
M.POSES.baskUp = (rig, p) => pose(rig, p * UP.end, 1); M.POSES.baskDown = (rig, p) => pose(rig, p * DN.end, 0);
if (M.HOLD_IK_OFF) { M.HOLD_IK_OFF.add('baskUp'); M.HOLD_IK_OFF.add('baskDown'); }
/* 벽돌 나르는 날의 바구니에는 떡이 아니라 벽돌이 담겨요 */
{ const mesh0 = GR.mesh; let brick = null; GR.mesh = k => { if (k === 'basket') { const S = Game.S && Game.S(); if (S && S.step === 'c5_build') { if (!brick) { const g = new G.GB(7); g.lathe([[0.001, 0], [0.15, 0], [0.19, 0.05], [0.215, 0.12], [0.225, 0.165], [0.205, 0.168], [0.19, 0.12], [0.001, 0.1]], 18, { c: 0xb08a4a, ds: true, j: 0.05 }); for (const [x, y, z, r, c] of [[-0.075, 0.135, -0.03, 0.1, 0xb07c4e], [0.075, 0.135, -0.02, -0.08, 0xa1704a], [0, 0.14, 0.09, 1.62, 0xa8764a], [-0.01, 0.2, -0.005, 0.5, 0xb98556]]) g.box(0.13, 0.065, 0.2, { at: [x, y, z], ry: r, c, j: 0.05 }); brick = G.R.mesh(g); } return brick; } } return mesh0(k); }; }
const rest = s => m4trs(s.m || (s.m = m4()), s.x, s.y, s.z, s.yaw, 0, 0), O = { kind: 'basket', scale: 1, act: null }, T = m4();
function tick(dt) { const q = K.q; if (!q) return; const P = Game.P, a = P.act; if (a !== 'baskUp' && a !== 'baskDown') { /* 끝났거나 끊겼거나: 손에 든 것은 품에, 놓은 것은 그 자리에 */ K.q = null; if (q.up) { P.carry = 'basket'; P.carryArms = false; } q.done && q.done(q.s); return; }
  const t = P.actT, hit = x => q.t < x && t >= x; if (hit(q.up ? UP.grab : DN.let - 0.06)) { sfx(q.up ? 'gather' : 'thud', { vol: q.up ? 0.5 : 0.35 }); G.haptic && G.haptic('pickup'); } q.t = t;
  if (q.cam !== null && !Game.cineOn) { if (Game.INPUT && (Game.INPUT.dragging || Game.INPUT.look)) q.cam = null; else Game.CAM.yaw += angDiff(Game.CAM.yaw, q.cam) * -Math.expm1(-dt * 2.3); } }
function draw(list, S) { const P = Game.P, mesh = GR.mesh('basket'), q = K.q, put = m => list.push({ mesh, m, outline: true });
  for (const f of G.BASKS || []) { const L = f(S, Game); if (L) for (const s of L) if (s && !(q && hypot(q.s.x - s.x, q.s.z - s.z) < 0.2) && Math.abs(s.x - P.x) < 60 && Math.abs(s.z - P.z) < 60) put(rest(s)); }
  if (!q || !P.rig || !P.rig.world) return; const t = P.actT, k = q.up ? 1 - sst(UP.grab - 0.1, UP.grab + 0.06, t) : sst(DN.place - 0.16, DN.let - 0.04, t); if (k >= 1) { put(rest(q.s)); return; }
  O.rig = P.rig; O.face = P.face; O.y = P.y; GR.place(T, O); const s = q.s, m = q.m; m.set(T); if (k > 0) { m4trs(m, lerp(T[12], s.x, k), lerp(T[13], s.y, k), lerp(T[14], s.z, k), P.face + angDiff(P.face, s.yaw) * k, 0, 0); } put(m); }
const d0 = EP.dyn; let pt = 0; EP.dyn = function (list, S) { const n = Game.now ? Game.now() : performance.now() / 1000, dt = clamp(n - pt, 0, 0.1); pt = n; try { tick(dt); } catch (e) { if (!K.err) { K.err = 1; console.error('bask', e); } } if (d0) d0.apply(this, arguments); try { draw(list, S); } catch (e) { if (!K.err2) { K.err2 = 1; console.error('bask', e); } } };
})(window.G);
