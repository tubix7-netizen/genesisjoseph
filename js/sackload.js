/* 약속의 길 — v59 자루 지기 (sackload.js)
   전에는 무릎을 꿇는 순간 자루가 귀 옆 허공에 나타나 얼굴을 가렸고, 손은 자루에 닿지 않았고, 더미는 줄지도 늘지도 않았다.
   · 자루는 놓여 있던 바로 그 자리에서 두 손에 잡혀 가슴으로, 머리 위로, 목 뒤 두 어깨 위로 한 번에 올라간다. 내려놓을 때는 그 길을 거꾸로 가서 놓을 자리에 놓인다.
   · 지고 갈 때는 두 어깨에 가로로 얹혀 두 손이 양 끝을 잡고, 허리가 숙고, 걸음이 느려지고, 걸음마다 조금씩 흔들린다. 얼굴도 머리도 가리지 않는다.
   · 놓인 자루는 세상에 남는다: 더미는 하나 줄고, 곳간에는 하나 는다(어디에 몇 자루인지는 이야기 쪽이 G.SACKS 로 알려 준다).
   API  G.Sack.at(x, z, yaw, h) 놓인 자리 · G.Sack.here() 지금 발 앞 · G.Sack.lift(spot, { take, done }) / G.Sack.drop(spot, { done }) 행동에 덧붙일 것
   끄기: ?sackload=0 */
'use strict';
(function (G) {
const Game = G.Game, M = G.Motion, H = G.Human, B = G.HBI, D = G.DrawWater;
if (!Game || !M || !M.POSES || !M._ || !H || !H.reach || !B || !D || !D.stance || /[?&]sackload=0\b/.test(location.search)) return;
const K = G.Sack = { q: null }, { sin, cos, PI, hypot, max, min } = Math, { angDiff, m4, m4trs, m4mul } = G, add = M._.add;
const clamp = (x, a, b) => x < a ? a : x > b ? b : x, lerp = (a, b, k) => a + (b - a) * k, ez = k => { k = clamp(k, 0, 1); return k * k * (3 - 2 * k); }, sst = (a, b, x) => ez((x - a) / (b - a)), sfx = (n, o) => G.Audio && G.Audio.sfx(n, o);
const kf = (x, A) => { if (x <= A[0][0]) return A[0][1]; for (let i = 1; i < A.length; i++) if (x <= A[i][0]) { const k = ez((x - A[i - 1][0]) / (A[i][0] - A[i - 1][0])), a = A[i - 1][1], b = A[i][1]; return Array.isArray(a) ? a.map((v, j) => lerp(v, b[j], k)) : lerp(a, b, k); } return A[A.length - 1][1]; };

// =================================================================== 1. 치수와 자리
const SC = 0.92, RAD = 0.185 /* its middle above what it lies on */, AHEAD = 0.43 /* he stands this far from it */, END = 0.3 /* the wrists, from its middle */;
const MOUNT = [0, 0.375, -0.175]; // from the chest bone: across both shoulders, behind the neck
/* lift: reach down · take hold · to the chest · over the head · onto the shoulders · stand under it */
const UP = K.UP = { reach: 0.55, grab: 0.78, chest: 1.3, top: 1.72, on: 2.12, end: 2.6 };
/* put down: off the shoulders over the head · to the chest · down to its place · let go · stand up */
const DN = K.DN = { top: 0.5, chest: 0.95, place: 1.6, let: 1.82, end: 2.45 };
/* a place where a sack lies: the ground, a pile, a cart bed (h above the ground). yaw: which way it lies */
K.at = (x, z, yaw, h) => ({ x, z, yaw: yaw || 0, y: Game.W().heightAt(x, z) + (h || 0) });
/* the ground at his feet, a step ahead */
K.here = () => { const P = Game.P, x = P.x + sin(P.face) * AHEAD, z = P.z + cos(P.face) * AHEAD; return { x, z, yaw: P.face + (P.sackYr || 0), y: min(P.y, max(P.y - 0.3, Game.W().heightAt(x, z))) }; };
const restM = s => { if (!s.m || s.mk !== s.x + s.y * 7 + s.z * 13 + s.yaw) { s.m = m4trs(s.m || m4(), s.x, s.y + RAD, s.z, s.yaw, 0, 0, SC, SC, SC); s.mk = s.x + s.y * 7 + s.z * 13 + s.yaw; } return s.m; };
K.draw = (list, s) => { list.push({ mesh: Game.propMesh('sack'), m: restM(s), outline: true, shadow: true }); };
/* where he stands to take it or to lay it: on one of its two long sides, the nearer free one */
function postOf(s) { const P = Game.P; let best = null; for (const f of [s.yaw, s.yaw + PI]) { const x = s.x - sin(f) * AHEAD, z = s.z - cos(f) * AHEAD, d = hypot(x - P.x, z - P.z) + (Game.solidAt(x, z, 0.26, P.col) ? 9 : 0); if (!best || d < best.d) best = { x, z, face: f, d, yr: angDiff(f, s.yaw) }; } return best; }
const lowOf = y => clamp((0.98 - y) / 0.8, 0, 1); // how far he has to go down for it (1: the ground)

// =================================================================== 2. 행동 (단추 하나에 덧붙인다)
const act = (s, o, up) => ({ anim: up ? 'sackUp' : 'sackDown', dur: up ? UP.end : DN.end, hit: up ? UP.on / UP.end : DN.let / DN.end, noMagnet: false, x: s.x, z: s.z, post: { x: Game.P.x, z: Game.P.z, face: Game.P.face }, far: '조금 더 가까이 다가가세요',
  prepare() { const P = Game.P, q = postOf(s); this.post.x = q.x; this.post.z = q.z; this.post.face = q.face; if (!up) { /* the way it lies on him decides how it comes to lie there */ s.yaw = q.face + (P.sackYr || 0); } K.q = { up, s, o: o || {}, yr: up ? q.yr : P.sackYr || 0, t: 0 }; },
  fn: () => { const q = K.q, P = Game.P; if (!q) return; if (up) q.done = 1; else { q.let = 1; P.carry = null; P.sackYr = 0; restM(s); } q.o.done && q.o.done(s); } });
K.lift = (s, o) => act(s, o, 1);
K.drop = (s, o) => act(s, o, 0);
/* laid down where he stands (he was told to stop, or wants his hands free) */
K.dropHere = o => { const s = K.here(), a = act(s, o, 0); a.prepare = function () { const P = Game.P; this.post.x = P.x; this.post.z = P.z; this.post.face = P.face; K.q = { up: 0, s, o: o || {}, yr: P.sackYr || 0, t: 0 }; }; return a; };
K.busy = () => { const a = Game.P.act; return a === 'sackUp' || a === 'sackDown'; };

// =================================================================== 3. 몸
const LOW = -0.045, LONG = 1.5; // the porters' sacks: longer and a little lower, so that the head does not hide them from the front
const POLE = [0.62, -1, 0.2], D3 = (rig, b) => { const d = rig.def[b]; return [d[2], d[3], d[4]]; };
/* the place across the shoulders, in the space of the body, as the trunk stands now */
const mountNow = rig => { const c = D3(rig, B.chest); return H.pointOn(rig, 'c', [c[0] + MOUNT[0], c[1] + MOUNT[1], c[2] + MOUNT[2]]); };
/* the wrists at its two ends (up: 0 under and beside it as it is lifted, 1 over it as it lies on the shoulders) */
const ends = (rig, c, up, k) => { const y = c[1] - 0.055 + 0.1 * up, z = c[2] + 0.015 + 0.075 * up; H.reach(rig, 'L', 'w', [c[0] + END, y, z], k, POLE); H.reach(rig, 'R', 'w', [c[0] - END, y, z], k, POLE); rig.set(B.handL, -0.25 * k, 0, -0.5 * k * (1 - up)); rig.set(B.handR, -0.25 * k, 0, 0.5 * k * (1 - up)); };
/* under the load: the back bent, the head forward, both hands on its ends; it rides on the walk */
function bear(rig, st, k, big) { const A = min(1, (st.speed || 0) / 2.2), ph = st.phase || 0; add(rig, B.pelvis, 0.06, 0, 0, k); add(rig, B.chest, 0.2 + 0.05 * A, 0, 0.035 * sin(ph) * A, k); add(rig, B.head, 0.02, 0, -0.03 * sin(ph) * A, k); const c = mountNow(rig); if (big) { c[1] += LOW; c[2] -= 0.05; } ends(rig, c, 1, k); }
const ca0 = M.carryArms; M.carryArms = function (rig, st) { if (st.carry !== 'shoulder') return ca0 && ca0.apply(this, arguments); bear(rig, st, 1); };
const Q0 = { s: { y: 0 }, yr: 0 }, restOf = q => { const P = Game.P; return [0, q.s.y - P.y + RAD, AHEAD]; };
/* how a man really goes down for a heavy thing and comes up with it (recorded, CMU 115_08): the back tips first and the knees give after it;
   coming up the legs push first, the back stays bent over the load and straightens last. → [how low the hips are, how far the back is bent], 0…1 */
const DNH = [0, 0, 0.02, 0.19, 0.51, 0.86, 1, 1], DNB = [0, 0.14, 0.4, 0.67, 0.84, 0.97, 1, 1], UPH = [1, 0.96, 0.81, 0.53, 0.23, 0.05, 0, 0], UPB = [1, 1, 0.95, 0.82, 0.55, 0.25, 0.08, 0];
const tab = (A, u) => { u = clamp(u, 0, 1) * 7; const i = min(6, Math.floor(u)), f = u - i, e = f * f * (3 - 2 * f); return lerp(A[i], A[i + 1], lerp(f, e, 0.35)); };
K.heave = (t, down0, down1, up0, up1) => t < down1 ? [tab(DNH, (t - down0) / (down1 - down0)), tab(DNB, (t - down0) / (down1 - down0))] : [tab(UPH, (t - up0) / (up1 - up0)), tab(UPB, (t - up0) / (up1 - up0))];
const squat = (rig, k, on, kb) => D.stance(rig, { hip: 0.82 * k + 0.06 * on, chest: 0.62 * k + 0.2 * on, head: -0.42 * k + 0.02 * on, bend: 0.5 * (kb === undefined ? k : kb) + 0.015, z: -0.2 * k, wide: 0.075, fr: 0.03, heel: 0.8 * k });
M.POSES.sackUp = (rig, p, tt, st) => { const q = K.q || Q0, t = p * UP.end, A = restOf(q), low = lowOf(A[1]);
  const dip = kf(t, [[UP.grab + 0.2, 0], [UP.chest + 0.06, 0.24], [UP.top, 0.02], [UP.on + 0.1, 0.16], [UP.end, 0]]), hv = K.heave(t, 0, UP.reach, UP.grab, UP.chest + 0.02), lw = lerp(0.12, 1, low), k = max(hv[1] * lw, dip * 0.5), kb = max(hv[0] * lw, dip), on = sst(UP.top + 0.05, UP.on + 0.1, t);
  squat(rig, k, on, kb); const m = mountNow(rig), c = kf(t, [[UP.grab, A], [UP.grab + 0.12, [A[0], A[1] + 0.04, A[2] - 0.02]], [UP.chest, [0, max(1.04, A[1] + 0.2), 0.3]], [UP.top, [0, 1.71, 0.13]], [UP.on, m]]);
  ends(rig, c, sst(UP.chest + 0.15, UP.on, t), sst(0.05, UP.reach, t)); };
M.POSES.sackDown = (rig, p, tt, st) => { const q = K.q || Q0, t = p * DN.end, A = restOf(q), low = lowOf(A[1]);
  const dip = kf(t, [[0, 0.1], [DN.top, 0.03], [DN.chest - 0.04, 0.24], [DN.chest + 0.3, 0]]), hv = K.heave(t, DN.chest - 0.08, DN.place, DN.let, DN.end), lw = lerp(0.12, 1, low), k = max(hv[1] * lw, dip * 0.5), kb = max(hv[0] * lw, dip), on = 1 - sst(0, DN.top, t);
  squat(rig, k, on, kb); const m = mountNow(rig), c = kf(t, [[0, m], [DN.top, [0, 1.71, 0.13]], [DN.chest, [0, max(1.04, A[1] + 0.2), 0.3]], [DN.place, [A[0], A[1] + 0.03, A[2]]], [DN.let, A]]);
  ends(rig, c, 1 - sst(0.1, DN.chest - 0.1, t), 1 - sst(DN.let + 0.05, DN.let + 0.4, t)); };
if (M.HOLD_IK_OFF) { M.HOLD_IK_OFF.add('sackUp'); M.HOLD_IK_OFF.add('sackDown'); }

// =================================================================== 4. 자루를 그 자리에 (js/game.js 가 부른다)
const TM = m4(), V = [0, 0, 0];
K.place = function (out, P) { const q = K.q, W = P.rig.world, a = P.act, c = W[B.chest], yr = P.sackYr || 0;
  const mx = c[0] * MOUNT[0] + c[4] * MOUNT[1] + c[8] * MOUNT[2] + c[12], my = c[1] * MOUNT[0] + c[5] * MOUNT[1] + c[9] * MOUNT[2] + c[13], mz = c[2] * MOUNT[0] + c[6] * MOUNT[1] + c[10] * MOUNT[2] + c[14];
  if (!q || !(q.up ? a === 'sackUp' : a === 'sackDown') || q.let) { const A = min(1, (P.spd || 0) / 2.2); return m4mul(out, c, m4trs(TM, MOUNT[0], MOUNT[1] + 0.006 * A * sin((P.phase || 0) * 2), MOUNT[2], yr, 0, 0.04 * A * sin((P.phase || 0) + 0.6), SC, SC, SC)); }
  const t = P.actT, s = q.s, l = W[B.handL], r = W[B.handR], f = P.face, up = q.up ? sst(UP.chest + 0.15, UP.on, t) : 1 - sst(0.1, DN.chest - 0.1, t), dy = -0.055 + 0.1 * up, dz = 0.015 + 0.075 * up;
  /* between his two wrists */ let x = (l[12] + r[12]) / 2 - sin(f) * dz, y = (l[13] + r[13]) / 2 - dy, z = (l[14] + r[14]) / 2 - cos(f) * dz, yaw = f + yr, roll = clamp((l[13] - r[13]) / (2 * END), -0.5, 0.5) * (cos(yr) > 0 ? 1 : -1);
  const wR = q.up ? 1 - sst(UP.grab - 0.16, UP.grab + 0.02, t) : sst(DN.place - 0.1, DN.let - 0.04, t), wM = q.up ? sst(UP.on - 0.3, UP.on, t) : 1 - sst(0.02, 0.3, t);
  if (wR > 0) { x = lerp(x, s.x, wR); y = lerp(y, s.y + RAD, wR); z = lerp(z, s.z, wR); yaw += angDiff(yaw, s.yaw) * wR; roll *= 1 - wR; }
  if (wM > 0) { x = lerp(x, mx, wM); y = lerp(y, my, wM); z = lerp(z, mz, wM); roll *= 1 - wM; }
  return m4trs(out, x, y, z, yaw, 0, roll, SC, SC, SC); };

// =================================================================== 5. 때를 따라: 손에 들어오고, 소리가 나고, 눈이 옆으로 돌아온다
const cam = { y: 0, on: 0 };
function tick(dt) { const P = Game.P, q = K.q; if (!q) return; const a = P.act, mine = q.up ? a === 'sackUp' : a === 'sackDown';
  if (!mine) { if (q.began || !P.magnet) K.q = null; return; } const t = P.actT, hit = x => q.t < x && t >= x;
  if (!q.began) { q.began = 1; q.t = -1; if (q.up) { P.carry = 'sack'; P.carryArms = false; P.sackYr = q.yr; q.o.take && q.o.take(q.s); } const f = P.face + PI, d = angDiff(f, Game.CAM.yaw); cam.y = f + (d >= 0 ? 1 : -1) * clamp(Math.abs(d), 0.75, 1.3); cam.on = 1; }
  if (cam.on && !Game.cineOn) { const C = Game.CAM; if (Game.INPUT && (Game.INPUT.dragging || Game.INPUT.look)) cam.on = 0; else C.yaw += angDiff(C.yaw, cam.y) * -Math.expm1(-dt * 2.3); }
  if (q.up) { if (hit(UP.grab - 0.08)) sfx('rustle', { vol: 0.4, pitch: 0.8 }); if (hit(UP.grab + 0.1)) G.haptic && G.haptic('pickup'); if (hit(UP.on - 0.02)) sfx('thud', { vol: 0.22, pitch: 1.35 }); }
  else { if (hit(0.12)) sfx('rustle', { vol: 0.3, pitch: 0.85 }); if (hit(DN.let - 0.06)) { sfx('thud', { vol: 0.5, pitch: 0.9 }); const s = q.s; G.FX && G.FX.burst(s.x, s.y + 0.04, s.z, 9, { c: [0.72, 0.62, 0.46], sp: 0.7, up: 0.35, g: 3, size: 0.07, life: 0.55, a: 0.5 }); G.haptic && G.haptic('pickup'); } }
  q.t = t; }
const EP = G.EP && G.EP.joseph;
if (EP) { const d0 = EP.dyn; let pt = 0; EP.dyn = function (list, S) { try { const n = Game.now ? Game.now() : performance.now() / 1000, dt = clamp(n - pt, 0, 0.1); pt = n; tick(dt); } catch (e) { if (!K.err) { K.err = 1; console.error('sackload', e); } }
    if (d0) d0.apply(this, arguments); try { const P = Game.P; for (const f of G.SACKS || []) { const L = f(S, Game); if (L) for (const s of L) if (s && Math.abs(s.x - P.x) < 70 && Math.abs(s.z - P.z) < 70) K.draw(list, s); } } catch (e) { if (!K.err2) { K.err2 = 1; console.error('sackload', e); } } };
  /* under a sack he walks, and a run is a heavy trot */
  const sm0 = EP.speedMul; EP.speedMul = function (s, p, mag) { const r = sm0 ? sm0.apply(this, arguments) : 1; return p.carry === 'sack' ? r * (p.sprint ? (p.town ? 0.72 : 0.42) : p.town ? 0.66 : 0.5) : r; }; }

// =================================================================== 6. 짐꾼들도 같은 자루를 같은 모습으로 (v62)
/* the porters held a small bag to one ear with one hand; now the same sack lies across both shoulders, both hands on its ends, the back bent, the heavier foot-fall in it */
const Cr = G.Craft; if (Cr && Cr.LDR && M.POSES.cr_sack) { M.POSES.cr_sack = (rig, p, t, st) => bear(rig, st, 1, 1); M.POSES.cr_sack.up = true; if (M.HOLD_IK_OFF) M.HOLD_IK_OFF.add('cr_sack');
  const NM = [], LM = m4(); let fr0 = -1, ni = 0; Cr.LDR.sack = (list, n, d) => { const t = Game.now ? Game.now() : performance.now(); if (t !== fr0) { fr0 = t; ni = 0; } const m = NM[ni] || (NM[ni] = m4()); ni++; const A = min(1, (n.st.speed || 0) / 2.2), ph = n.st.phase || 0; m4mul(m, n.rig.world[B.chest], m4trs(LM, MOUNT[0], MOUNT[1] + LOW + 0.006 * A * sin(ph * 2), MOUNT[2], 0, 0, 0.04 * A * sin(ph + 0.6), LONG, SC, SC)); list.push({ mesh: Game.propMesh('sack'), m, outline: d < 18, shadow: d < 22 }); }; }
})(window.G);
