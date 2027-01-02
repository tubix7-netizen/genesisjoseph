/* 약속의 길 — v51 물매와 활을 다루는 몸 (marksman.js)
   · 물매: 끈이 머리 위에서 수평으로 돈다(예전에는 팔을 뚫고 세로로 돌았다). 손목이 작은 원을 그리고 엉덩이와 가슴이 엇갈려 따라간다.
     놓으면 끈이 앞으로 뻗었다가 힘이 빠지며 늘어진다. 돌은 날아갔으니 주머니는 비어 있다.
   · 활: 활의 배가 언제나 과녁을 보고, 시위는 당기는 손을 따라온다(예전에는 활이 옆으로 돌아가 막대처럼 보였다). 옆으로 서서 등으로 당긴다.
   · 몸을 낮춘 채 겨누면 한쪽 무릎을 굽힌 그대로 쏜다(예전에는 벌떡 일어섰다). */
'use strict';
(function (G) {
const Game = G.Game, H = G.Human, M = G.Motion, GR = G.Grasp; if (!Game || !H || !M || !GR) return;
const { B, add, set, sst } = M._, HBI = G.HBI, P = Game.P, PI = Math.PI, sin = Math.sin, cos = Math.cos, hyp = Math.hypot, lerp = (a, b, k) => a + (b - a) * k, clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const LOW = 0.34; let low = 0; /* how far down he is: 0 standing .. 1 on one knee */
const mine = rig => rig === P.rig, dy = rig => mine(rig) ? low * -0.05 : 0; GR.lowY = dy;

// =================================================================== 다리: 낮춘 채로
for (const k of ['shoot']) { const b = M.POSES[k] || (k === 'shoot' && G.actPose ? Object.assign((rig, p, t, st) => G.actPose(rig, st, t), { up: true }) : null); if (!b) continue; M.POSES[k] = Object.assign((rig, p, t, st) => { b(rig, p, t, st); if (!mine(rig)) return; if (!(st.speed > 0.4) && low < 0.99) archer(rig, p, 1 - low); const w = st.crouch && !(st.speed > 0.4) ? 1 : 0; low += (w - low) * -Math.expm1(-6.8 * (st.frameDt || 1/60)); if (low < 0.01) { low = 0; return; }
  const y = rig.def[B.footL][3], e = low * low * (3 - 2 * low); rig.off[1] = lerp(rig.off[1], -LOW, e); H.plant(rig, 'L', [0.13, y, 0.3], e); H.plant(rig, 'R', [-0.14, y + 0.03, -0.3], e); }, { up: b.up }); }

/* w1 an archer stands side on, the left foot to the mark: the weight settles onto the back leg while he draws, and the loose lets it rock forward */
function archer(rig, p, w) { const k = sst(0, 0.12, p) * (1 - sst(0.84, 1, p)) * w, d = sst(0.12, 0.38, p) * (1 - sst(0.54, 0.6, p)), a = p > 0.55 ? sst(0.55, 0.63, p) * (1 - sst(0.66, 0.84, p)) : 0, y = rig.def[B.footL][3];
  add(rig, B.pelvis, 0.02 * a, -0.42, 0, k); add(rig, B.chest, -0.05 * d + 0.07 * a, 0.02 - 0.12 * a, -0.05 * d, k); add(rig, B.head, 0.03 * d, 0.4 + 0.1 * a, 0.03 * d, k);
  rig.off[1] -= (0.045 + 0.02 * d + 0.015 * a) * k; rig.off[2] += (-0.03 - 0.045 * d + 0.06 * a) * k; H.plant(rig, 'L', [0.1, y, 0.22], k, [0.35, 0, 1]); H.plant(rig, 'R', [-0.13, y, -0.22], k, [-0.9, 0, 0.55]); }

// =================================================================== 물매: 자세를 잡고 · 휙휙 돌리고 · 팍
/* yaw + is to his left. A right-handed slinger stands with the left foot forward and the body turned to the RIGHT, and unwinds to the left (it used to unwind the wrong way round) */
const FIRE = 0.55, seg = (p, a, b) => sst(a, b, p), out3 = x => 1 - (1 - x) ** 3, u01 = (p, a, b) => clamp((p - a) / (b - a), 0, 1), mix3 = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];
const old = M.POSES.sling;
M.POSES.sling = Object.assign((rig, p, t, st) => { if (!mine(rig)) return old(rig, p, t, st); const on = G.Sling && G.Sling.on, w = st.crouch && !(st.speed > 0.4) ? 1 : 0; low += (w - low) * -Math.expm1(-6.8 * (st.frameDt || 1/60)); if (low < 0.01) low = 0; const e = low * low * (3 - 2 * low), y = rig.def[B.footL][3];
  let load = 0, step = 0, hip = 0, cst = 0, ft = 0, rec = 0, k = 1, beat = 0; if (on) { k = out3(clamp(on.t / 0.3, 0, 1)); beat = sin(on.w || 0) * Math.min(1, on.t); } else { load = seg(p, 0.18, 0.32); step = seg(p, 0.28, 0.42); hip = seg(p, 0.36, 0.5); cst = seg(p, 0.42, 0.56); ft = out3(u01(p, FIRE, 0.7)); rec = seg(p, 0.84, 1); }
  const q = 1 - rec, L = (a, b) => lerp(a, b, rec);
  set(rig, B.pelvis, (0.04 + 0.1 * cst) * k * q, (-0.5 - 0.22 * load + 1.02 * hip + 0.12 * ft + 0.025 * beat) * k * q, 0); set(rig, B.chest, (-0.05 - 0.14 * load + 0.4 * cst + 0.26 * ft) * k * q, (-0.4 - 0.26 * load + 1.0 * cst + 0.26 * ft - 0.03 * beat) * k * q, (-0.03 - 0.07 * load + 0.14 * cst) * k * q);
  set(rig, B.head, (0.02 + 0.1 * load - 0.36 * cst - 0.2 * ft) * k * q, (0.86 + 0.42 * load - 1.75 * cst - 0.36 * ft) * k * q, 0);
  const sink = lerp(0.1 + 0.03 * load + 0.07 * step, LOW, e); rig.off[1] = -sink * k * q; rig.off[2] = (-0.07 - 0.08 * load + 0.3 * hip + 0.06 * ft) * (1 - 0.55 * e) * k * q; const lift = Math.sin(PI * u01(p, 0.26, 0.42)) * (on ? 0 : 0.09) * (1 - e);
  const fk = k * q; H.plant(rig, 'L', [0.13, y + lift, lerp(0.3 + 0.24 * step, 0.3, e)], fk, [0.25, 0, 1]); H.plant(rig, 'R', [lerp(-0.17, -0.14, e), y + lerp(0.01 + 0.09 * hip, 0.03, e), lerp(-0.34 + 0.08 * ft, -0.3, e)], fk, [-0.55 + 0.45 * hip, 0, 1]); }, { up: true /* walking or running the legs keep their stride (js/motion.js lays the stance over them only when he stands) */ });
/* the arms: pointing at the mark; round over the head; back, over the top and down across the body */
const PATH = [[0.2, [-0.267, 1.827, 0]], [0.36, [-0.5, 1.62, -0.36]], [0.47, [-0.4, 1.86, -0.12]], [0.55, [-0.12, 1.7, 0.55]], [0.63, [0.16, 1.12, 0.6]], [0.72, [0.34, 0.8, 0.34]], [1, [0.3, 0.82, 0.3]]];
const along = p => { if (p <= PATH[0][0]) return PATH[0][1]; for (let i = 1; i < PATH.length; i++) if (p <= PATH[i][0]) { const a = PATH[i - 1], b = PATH[i], z = PATH[i + 1] || b, y = PATH[i - 2] || a, u = (p - a[0]) / (b[0] - a[0]), r = []; for (let c = 0; c < 3; c++) { const h = b[0] - a[0], m0 = (b[1][c] - y[1][c]) / (b[0] - y[0] || 1) * h, m1 = (z[1][c] - a[1][c]) / (z[0] - a[0] || 1) * h, u2 = u * u, u3 = u2 * u; r[c] = (2 * u3 - 3 * u2 + 1) * a[1][c] + (u3 - 2 * u2 + u) * m0 + (3 * u2 - 2 * u3) * b[1][c] + (u3 - u2) * m1; } return r; } return PATH[PATH.length - 1][1]; };
function arm(rig, st) { const on = G.Sling && G.Sling.on, dn = low * 0.24, f = v => [v[0], v[1] - dn, v[2]];
  if (on) { const k = sst(0.04, 0.28, on.t), a = -(on.w || 0); H.reach(rig, 'R', 'c', f([-0.267 + 0.072 * cos(a), 1.827 + 0.02 * sin(a), 0.084 * sin(a)]), k, [-1, 0.1, -0.3]); H.reach(rig, 'L', 'c', f([0.14, 1.42, 0.62]), k, [0.8, -0.7, 0]); return; }
  const p = st.actT || 0, k = 1 - seg(p, 0.82, 1), a = -((G.Sling && G.Sling.last && G.Sling.last.w) || 0), b = 1 - seg(p, 0.2, 0.3), q = along(p); q0[0] = q[0] + 0.072 * cos(a) * b; q0[1] = q[1] + 0.02 * sin(a) * b; q0[2] = q[2] + 0.084 * sin(a) * b;
  H.reach(rig, 'R', 'c', f(q0), k, [-1, 0.25 - 0.8 * seg(p, 0.5, 0.7), -0.4]); const l = seg(p, 0.38, 0.54); H.reach(rig, 'L', 'c', f(mix3([0.14, 1.42, 0.62], [0.36, 1.08, -0.02], l)), k, [0.8, -0.7, -0.6 * l]); }
const q0 = [0, 0, 0];

// =================================================================== 팔과 허리
const d0 = M.drag; M.drag = function (rig, st, dt) { if (d0) d0(rig, st, dt); if (!mine(rig)) return; if (st.act !== 'sling' && st.act !== 'shoot') { low *= Math.exp(-5.4 * (dt || st.frameDt || 0)); return; } const t = st.t || 0;
  if (st.act === 'sling') arm(rig, st);
  else if (st.act === 'shoot') { const p = st.actT || 0, d = sst(0.12, 0.38, p) * (1 - sst(0.55, 0.62, p)); rig.faceE = 0.8; add(rig, B.chest, -0.02 - 0.03 * d, 0, 0.02 * sin(t * 1.4) * d, 1); } };

// =================================================================== 손질하는 몸: 한쪽 무릎을 꿇고, 왼손은 가죽을 잡고 오른손은 칼을 당긴다
M.POSES.skin = Object.assign((rig, p, t) => { const y = rig.def[B.footL][3], s = sin(t * 4.3), c = cos(t * 4.3), u = 0.5 + 0.5 * s, d = 0.4; set(rig, B.pelvis, 0.22, 0, 0); set(rig, B.chest, 0.5 + 0.05 * s, 0.1 * c, 0.03 * s); set(rig, B.head, -0.1 - 0.04 * s, -0.08 * c, 0); rig.off[1] = -d; rig.off[2] = -0.04; H.plant(rig, 'L', [0.16, y, 0.24], 1); H.plant(rig, 'R', [-0.13, y + 0.03, -0.32], 1);
  H.reach(rig, 'L', 'c', [0.13 + 0.03 * c, 0.42 + 0.03 * c, 0.55], 1, [1, -0.2, -0.3]); H.reach(rig, 'R', 'c', [-0.12 + 0.12 * u, 0.36 + 0.04 * c, lerp(0.62, 0.42, u)], 1, [1, 0.1, -0.4]); }, { up: false });

// =================================================================== 물매 끈
const K = GR.K; { const s0 = K.sling; K.slingE = g => { const f = g.sph; g.sph = function (r) { return r === 0.026 ? this : f.apply(this, arguments); }; s0(g); g.sph = f; }; }
let dir = [0, -1, 0];
GR.sling = function (out, o, fist) { const sc = o.scale || 1, me = o.rig === P.rig, act = o.act === 'sling', on = me && act && G.Sling && G.Sling.on, p = o.p || 0, f = o.face; let v, loose = 0;
  if (on) { const a = -(on.w || 0) - 0.6, x = cos(a), z = sin(a), k = sst(0.05, 0.36, on.t); v = [x * cos(f) + z * sin(f), lerp(-1.2, -0.16, k) + 0.07 * sin(a), -x * sin(f) + z * cos(f)]; }
  else if (act && p < 0.6) { const u = clamp((p - 0.2) / (FIRE - 0.2), 0, 1), a0 = -((me && G.Sling && G.Sling.last && G.Sling.last.w) || 0) - 0.6; let sw = (a0 - PI / 2) % (2 * PI); if (sw < 0) sw += 2 * PI; if (sw < 2.4) sw += 2 * PI; /* on round from where it was, faster and faster, to straight ahead */
    const a = a0 - sw * Math.pow(u, 1.35), x = cos(a), z = sin(a); v = [x * cos(f) + z * sin(f), lerp(-0.16, 0.05, u) + 0.55 * sin(PI * u), -x * sin(f) + z * cos(f)]; loose = p > FIRE ? 1 : 0; }
  else { const s = 0.12 * sin(o.phase || 0) * Math.min(1, (o.speed || 0) / 2); v = [sin(f) * s, -1, cos(f) * s]; loose = act ? 1 : 0; }
  const l = hyp(...v) || 1, k = me ? (on || act && p < 0.6 ? 0.92 : act && p < 0.75 ? 0.3 : 0.16) : 1; let q = [0, 1, 2].map(i => lerp(me ? dir[i] : v[i] / l, v[i] / l, k)); const m = hyp(...q) || 1; q = q.map(e => e / m); if (me) dir = q;
  const Y = [-q[0], -q[1], -q[2]]; let X = [cos(f), 0, -sin(f)]; const c = X[0] * Y[0] + X[1] * Y[1] + X[2] * Y[2]; X = X.map((e, i) => e - Y[i] * c); let n = hyp(...X); if (n < 0.2) { X = [sin(f), 0, cos(f)]; const c2 = X[0] * Y[0] + X[2] * Y[2]; X = X.map((e, i) => e - Y[i] * c2); n = hyp(...X); } X = X.map(e => e / n);
  const Z = [X[1] * Y[2] - X[2] * Y[1], X[2] * Y[0] - X[0] * Y[2], X[0] * Y[1] - X[1] * Y[0]]; for (let i = 0; i < 3; i++) { out[i] = X[i] * sc; out[4 + i] = Y[i] * sc; out[8 + i] = Z[i] * sc; out[12 + i] = fist[i]; } out[3] = out[7] = out[11] = 0; out[15] = 1; if (me) { const T = MK.tip || (MK.tip = [0, 0, 0]); for (let i = 0; i < 3; i++) T[i] = fist[i] + q[i] * 0.62 * sc; MK.live = on ? on.t > 0.25 : act && p < 0.66; } return loose ? 'slingE' : 'sling'; };
const MK = G.Marksman = {};


// =================================================================== 소리와 자취: 돌 때마다 휙, 놓을 때 짝, 맞을 때 퍽
const FX = G.FX, sfx = (n, o) => G.Audio && G.Audio.sfx(n, o), put = (x, y, z, s, c, life, a) => { if (FX.list.length < FX.max - 40) FX.list.push({ x, y, z, vx: 0, vy: 0, vz: 0, life, t: 0, size: s, c, g: 0, a, drag: 0 }); };
const dust = (dx, n, k) => { const f = P.face, x = P.x + sin(f) * dx + cos(f) * 0.13, z = P.z + cos(f) * dx - sin(f) * 0.13; FX.burst(x, P.y + 0.05, z, n, { c: [0.8, 0.72, 0.56], sp: 0.9 * k, up: 0.5 * k, size: 0.12, g: 1, life: 0.55, a: 0.55 }); };
const SL = G.Sling; { const u = SL.update; SL.update = function (dt) { const s = SL.on; if (s && !s.bow) { const w0 = s.w || 0; s.w = w0 + dt * lerp(8, 19, sst(0.1, 1.15, s.t)); if (!s.set && s.t > 0.2) { s.set = 1; sfx('slingSet', { vol: 0.7 }); dust(0.35, 7, 1); G.haptic && G.haptic('tap'); }
    if (Math.floor((s.w + 2.2) / (2 * PI)) > Math.floor((w0 + 2.2) / (2 * PI))) sfx('slingWhirl', { vol: 0.42 + 0.2 * Math.min(1, s.t), pitch: 0.8 + 0.45 * Math.min(1, s.t / 1.2) }); }
  return u.apply(this, arguments); }; }
let pt = null, was = null; const tail = () => { const T = MK.tip, a = P.atk, sl = a && a.g && a.g.ammo === 'stone' ? a : null;
  if (sl) { const p = sl.t / sl.dur; if (was !== sl) { was = sl; sl.s1 = sl.s2 = 0; } if (!sl.s1 && p > 0.4) { sl.s1 = 1; sfx('slingLoose', { vol: 0.9 }); dust(0.55, 12, 1.5); } if (!sl.s2 && p >= FIRE) { sl.s2 = 1; if (G.Impact) G.Impact.rush(0.3); Game.CAM.punch = Math.max(Game.CAM.punch || 0, 0.06); Game.CAM.shake = Math.max(Game.CAM.shake || 0, 0.2); G.haptic && G.haptic([18]); } }
  if (!T || !MK.live || Game.cineOn) { pt = null; return; } if (pt) { const d = hyp(T[0] - pt[0], T[1] - pt[1], T[2] - pt[2]); if (d < 1.4) { const n = Math.min(12, Math.ceil(d / 0.05)), f = sl ? 1 : 0; for (let i = 1; i <= n; i++) { const s = i / n; put(lerp(pt[0], T[0], s), lerp(pt[1], T[1], s), lerp(pt[2], T[2], s), 0.08 + 0.05 * f, f ? [1, 0.96, 0.82] : [0.96, 0.92, 0.82], 0.13 + 0.05 * f, 0.16 + 0.16 * f); } } } pt = [T[0], T[1], T[2]]; };
{ const EP = G.EP && G.EP.joseph, u = EP && EP.update; if (EP) EP.update = function () { const r = u ? u.apply(this, arguments) : undefined; try { tail(); } catch (e) { console.error('marksman', e); } return r; }; }
MK.flying = (p, dt) => { const v = hyp(p.vx, p.vy, p.vz) * dt, n = Math.min(10, Math.ceil(v / 0.07)); for (let i = 0; i < n; i++) { const s = i / n * dt; put(p.x - p.vx * s, p.y - p.vy * s, p.z - p.vz * s, 0.055, [1, 0.97, 0.88], 0.16, 0.3); } };
/* the blow: a dull thud and a crack, a held breath, a jolt through the beast and the ground under it */
MK.struck = (p, a, arrow) => { if (G.HitFeel && G.HitFeel.on) return; /* every hit is dressed in one place now: js/hitfeel.js */ const big = a.d.big, K0 = p.crit || p.head ? 1 : 0, C = G.Combat; sfx('slingHit', { x: a.x, z: a.z, vol: arrow ? 0.6 : 1, pitch: (arrow ? 1.35 : 1) * (big ? 0.8 : 1.05) * (0.95 + Math.random() * 0.1) }); C.hitStop = Math.max(C.hitStop || 0, 0.1 + 0.05 * K0); Game.CAM.shake = Math.max(Game.CAM.shake || 0, 0.5 + 0.3 * K0); Game.CAM.punch = Math.max(Game.CAM.punch || 0, 0.08 + 0.05 * K0); G.haptic && G.haptic([35, 25, 60]);
  FX.burst(p.x, p.y, p.z, 1, { c: [1, 0.97, 0.86], sp: 0, up: 0, size: 0.55 + 0.25 * K0, g: 0, life: 0.09, a: 0.85, spread: 0 }); FX.burst(p.x, p.y, p.z, 12 + 8 * K0, { c: [1, 0.93, 0.75], sp: 3.4, up: 1.4, size: 0.05, g: 7, life: 0.35, a: 1 }); FX.burst(a.x, a.y + 0.08, a.z, 12, { c: [0.8, 0.72, 0.56], sp: 1.7, up: 0.7, size: 0.2, g: 0.6, life: 0.7, a: 0.5 });
  if (a.kb && a.st === 'hurt') { a.t = Math.max(a.t || 0, 0.36); if (!big) { a.kb[0] *= 1.35; a.kb[1] *= 1.35; } } };

// =================================================================== 활
const NB = 10; { const b = K.bow1; for (let i = 1; i <= NB; i++) K['bowd' + i] = g => GR.bowOf(g, i / NB); }
/* its belly to the archer, its back to the mark; the string comes to the drawing hand */
GR.bow = function (out, o) { const w = o.rig.world, sc = o.scale || 1, p = o.p || 0; GR.mat(out, w[HBI.handL], true); if (o.act !== 'shoot' || p < 0.06 || p > 0.8) return 'bow'; const l = [out[12], out[13], out[14]], r = GR.fist(w[HBI.handR]), d = p < 0.55 ? sst(0.12, 0.38, p) : 0, fw = [sin(o.face), 0, cos(o.face)];
  let Z = p < 0.55 ? [l[0] - r[0], l[1] - r[1], l[2] - r[2]] : fw; const n = hyp(...Z) || 1, k = sst(0.1, 0.35, d) * (p < 0.55 ? 1 : 0); Z = Z.map((e, i) => lerp(fw[i], e / n, k)); const m = hyp(...Z) || 1; Z = Z.map(e => e / m);
  let Y = [0.1 * cos(o.face), 1, -0.1 * sin(o.face)]; const c = Y[0] * Z[0] + Y[1] * Z[1] + Y[2] * Z[2]; Y = Y.map((e, i) => e - Z[i] * c); const y = hyp(...Y); Y = Y.map(e => e / y); const X = [Y[1] * Z[2] - Y[2] * Z[1], Y[2] * Z[0] - Y[0] * Z[2], Y[0] * Z[1] - Y[1] * Z[0]], e = sst(0.06, 0.14, p) * (1 - sst(0.66, 0.8, p));
  for (let i = 0; i < 3; i++) { out[i] = lerp(out[i], X[i] * sc, e); out[4 + i] = lerp(out[4 + i], Y[i] * sc, e); out[8 + i] = lerp(out[8 + i], Z[i] * sc, e); } const j = Math.round(d * NB); return j ? 'bowd' + j : 'bow'; };
})(window.G);
