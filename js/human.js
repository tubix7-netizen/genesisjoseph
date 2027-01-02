/* 약속의 길 — v33 사람 같은 몸짓
   예전 자세는 관절 각도를 눈대중으로 적은 것이라 손이 닿아야 할 곳(턱, 가슴, 무릎, 다른 손)에 닿지 않고 허공으로 벌어졌다.
   여기서는 「손목이 어디에 있는가」를 적고 어깨·팔꿈치를 거꾸로 푼다(두 뼈 IK). 서 있을 때는 발을 땅에 둔 채 골반만 움직여
   체중을 한쪽 다리에서 다른 쪽으로 옮긴다. ?human=0 이면 끈다. */
'use strict';
(function (G) {
const M = G.Motion; if (!M || !M._ || /[?&]human=0/.test(location.search)) return;
const { B, P, EMO, FID, GEST, add, set, sst, hashf, bell } = M._, PI = Math.PI, H = G.Human = {};
const clamp = (x, a, b) => x < a ? a : x > b ? b : x, lerp = (a, b, k) => a + (b - a) * k;

// ------------------------------------------------------------------- 3×3 rotations (row major), the rig's order Ry·Rx·Rz
const eul = (R, x, y, z) => { const cy = Math.cos(y), sy = Math.sin(y), cx = Math.cos(x), sx = Math.sin(x), cz = Math.cos(z), sz = Math.sin(z);
  R[0] = cy * cz + sy * sx * sz; R[1] = -cy * sz + sy * sx * cz; R[2] = sy * cx; R[3] = cx * sz; R[4] = cx * cz; R[5] = -sx; R[6] = -sy * cz + cy * sx * sz; R[7] = sy * sz + cy * sx * cz; R[8] = cy * cx; return R; };
const mul = (a, b, o) => { o = o || new Float64Array(9); const b0 = b[0], b1 = b[1], b2 = b[2], b3 = b[3], b4 = b[4], b5 = b[5], b6 = b[6], b7 = b[7], b8 = b[8]; let x = a[0], y = a[1], z = a[2]; /* (written out: this runs for every bone of everybody) */
  o[0] = x * b0 + y * b3 + z * b6; o[1] = x * b1 + y * b4 + z * b7; o[2] = x * b2 + y * b5 + z * b8; x = a[3]; y = a[4]; z = a[5]; o[3] = x * b0 + y * b3 + z * b6; o[4] = x * b1 + y * b4 + z * b7; o[5] = x * b2 + y * b5 + z * b8; x = a[6]; y = a[7]; z = a[8]; o[6] = x * b0 + y * b3 + z * b6; o[7] = x * b1 + y * b4 + z * b7; o[8] = x * b2 + y * b5 + z * b8; return o; };
const app = (R, v) => [R[0] * v[0] + R[1] * v[1] + R[2] * v[2], R[3] * v[0] + R[4] * v[1] + R[5] * v[2], R[6] * v[0] + R[7] * v[1] + R[8] * v[2]];
const inv = (R, v) => [R[0] * v[0] + R[3] * v[1] + R[6] * v[2], R[1] * v[0] + R[4] * v[1] + R[7] * v[2], R[2] * v[0] + R[5] * v[1] + R[8] * v[2]];
const wrap = d => { d %= 2 * PI; return d > PI ? d - 2 * PI : d < -PI ? d + 2 * PI : d; };
/* angles of a rotation, of the two possible triples the one nearest to (a, b, c) — so nothing flips over near a level arm */
function angles(R, a, b, c) { const x = Math.asin(clamp(-R[5], -1, 1)); let y, z; if (Math.abs(R[5]) > 0.99995) { z = c || 0; y = x < 0 ? Math.atan2(-R[1], R[0]) - z : Math.atan2(R[1], R[0]) + z; } else { y = Math.atan2(R[2], R[8]); z = Math.atan2(R[3], R[4]); }
  const f = (x1, y1, z1) => [a + wrap(x1 - a), b + wrap(y1 - b), c + wrap(z1 - c)], d = q => Math.abs(q[0] - a) + Math.abs(q[1] - b) + Math.abs(q[2] - c), p = f(x, y, z), q = f(PI - x, y + PI, z + PI); return d(p) <= d(q) + 1e-6 ? p : q; }
H.eul = eul; H.mul = mul; H.angles = angles;
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const nrm = v => { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };

// ------------------------------------------------------------------- where the bones are (without the scales)
const D = (rig, i) => { const d = rig.def[i]; return [d[2], d[3], d[4]]; };
function frameOf(rig, b) { const o = b * 3, R = eul(new Float64Array(9), rig.rot[o], rig.rot[o + 1], rig.rot[o + 2]), p = rig.def[b][1];
  if (p < 0) { const d = D(rig, b); return { R, p: [d[0] + rig.off[0], d[1] + rig.off[1], d[2] + rig.off[2]] }; }
  const F = frameOf(rig, p), f = F.R, q = F.p, d = rig.def[b], e = rig.def[p], x = d[2] - e[2], y = d[3] - e[3], z = d[4] - e[4]; q[0] += f[0] * x + f[1] * y + f[2] * z; q[1] += f[3] * x + f[4] * y + f[5] * z; q[2] += f[6] * x + f[7] * y + f[8] * z; mul(f, R, f); return F; /* (the parent's frame was made for this call alone: it is carried on, not copied) */ }
H.frameOf = frameOf;
const FR = { c: 'chest', h: 'head', p: 'pelvis', tL: 'thighL', tR: 'thighR', sL: 'shinL', sR: 'shinR' };
/* a point given on the body as it stands in the bind pose (metres on Joseph), carried along by a bone */
function pointOn(rig, f, T) { if (f === 'w') return T; const b = B[FR[f]], F = frameOf(rig, b), d = D(rig, b), v = app(F.R, sub(T, d)); return [F.p[0] + v[0], F.p[1] + v[1], F.p[2] + v[2]]; }
H.pointOn = pointOn;
const RT1 = new Float64Array(9), RL = new Float64Array(9);
function solve(o1, o2, v, pole, phi, leg) { // → { R, f }: upper rotation (parent space) and hinge angle
  const a = o1[0], b = -o1[1], az = o1[2], sg = leg ? 1 : -1; let L = Math.hypot(v[0], v[1], v[2]); const l1 = Math.hypot(...o1), l2 = Math.hypot(...o2), l = clamp(L, Math.abs(l1 - l2) + 0.05, (l1 + l2) * 0.998);
  let f = Math.acos(clamp((l * l - l1 * l1 - l2 * l2) / (2 * l1 * l2), -1, 1)), q; const cp = Math.cos(phi), sp = Math.sin(phi);
  const at = f => { const c = Math.cos(sg * f), s = Math.sin(sg * f), y = c * o2[1] - s * o2[2], z = s * o2[1] + c * o2[2], x = o2[0]; return [a + cp * x + sp * z, -b + y, az - sp * x + cp * z]; };
  for (let i = 0; i < 4; i++) { q = at(f); const e = Math.hypot(...q) - l, h = 1e-3, g = (Math.hypot(...at(f + h)) - l - e) / h; if (Math.abs(g) < 1e-4) break; f = clamp(f - clamp(e / g, -0.4, 0.4), 0.02, 2.75); } q = at(f);
  const base = (dir, side) => { const x = nrm(dir), k = dot(side, x), y = nrm([side[0] - k * x[0], side[1] - k * x[1], side[2] - k * x[2]]), z = cross(x, y); return [x, y, z]; };
  const A = base(q, o1), T = base(v, pole), R = new Float64Array(9); for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) R[i * 3 + j] = T[0][i] * A[0][j] + T[1][i] * A[1][j] + T[2][i] * A[2][j]; return { R, f: sg * f }; }
/* reach(rig, side, frame, [x, y, z], k, pole): put that wrist there. k blends from wherever the arm is now, along a straight hand path.
   x is written for the left hand and mirrored for the right one unless raw. pole = where the elbow points (chest space, left arm). */
const POLE = [0.55, -1, -0.45];
function reach(rig, side, f, T, k, pole) {
  if (k <= 0.004) return; k = Math.min(1, k); const R = side === 'R', u = R ? B.uArmR : B.uArmL, fa = R ? B.fArmR : B.fArmL, h = R ? B.handR : B.handL, C = frameOf(rig, B.chest);
  pole = pole || POLE; const pl = nrm([R ? -pole[0] : pole[0], pole[1], pole[2]]), S = D(rig, u), so = sub(S, D(rig, B.chest)), o1 = sub(D(rig, fa), S), o2 = sub(D(rig, h), D(rig, fa));
  const tw = pointOn(rig, f, T); let v = sub(inv(C.R, sub(tw, C.p)), so), pp = pl; const uo = u * 3, fo = fa * 3, r = rig.rot;
  if (k < 0.999) { eul(RT1, r[uo], r[uo + 1], r[uo + 2]); eul(RL, r[fo], r[fo + 1], r[fo + 2]); const e = app(RT1, o1), w = app(RT1, app(RL, o2)), v0 = [e[0] + w[0], e[1] + w[1], e[2] + w[2]], n = nrm(v0), ek = dot(e, n), e2 = [e[0] - n[0] * ek, e[1] - n[1] * ek, e[2] - n[2] * ek], el = Math.hypot(...e2);
    { /* v37 the hand travels on an arc round the shoulder (a straight way led it through the joint and the elbow turned inside out) */ const l0 = Math.hypot(...v0), lv = Math.hypot(...v), n1 = nrm(v), c = dot(n, n1), b = sst(0.2, -0.75, c) * 4 * k * (1 - k), q = nrm([lerp(n[0], n1[0], k) + (R ? -0.5 : 0.5) * b, lerp(n[1], n1[1], k), lerp(n[2], n1[2], k) + 0.75 * b]), l = lerp(l0, lv, k); v = [q[0] * l, q[1] * l, q[2] * l]; } if (el > 0.02) { const q = Math.min(1, k * 1.6); pp = nrm([lerp(e2[0] / el, pl[0], q), lerp(e2[1] / el, pl[1], q), lerp(e2[2] / el, pl[2], q)]); } }
  let s = solve(o1, o2, v, pp, 0); const m = s.R, tr = m[0] + m[4] + m[8]; let qw, qy; if (tr > -0.99) { qw = Math.sqrt(1 + tr) / 2; qy = (m[2] - m[6]) / (4 * qw); } else { qw = 0; qy = 1; }
  const twist = wrap(2 * Math.atan2(qy, qw)), phi = clamp(twist * 0.5, -1.1, 1.1); if (Math.abs(phi) > 0.01) s = solve(o1, o2, v, pp, phi); // the turn of the arm is shared by the shoulder and the elbow
  const ref = rig.shown, a = angles(s.R, ref ? ref[uo] : r[uo], ref ? ref[uo + 1] : r[uo + 1], ref ? ref[uo + 2] : r[uo + 2]); r[uo] = a[0]; r[uo + 1] = a[1]; r[uo + 2] = a[2]; r[fo] = s.f; r[fo + 1] = phi; r[fo + 2] = 0; }
const both = (rig, f, T, k, pole) => { reach(rig, 'L', f, T, k, pole); reach(rig, 'R', f === 'tL' ? 'tR' : f === 'sL' ? 'sR' : f, [-T[0], T[1], T[2]], k, pole); };
H.reach = reach; H.both = both;
/* the ankle at a point of the body space, the knee forward */
function plant(rig, side, T, k, pole) { const R = side === 'R', th = R ? B.thighR : B.thighL, sh = R ? B.shinR : B.shinL, ft = R ? B.footR : B.footL, F = frameOf(rig, B.pelvis), S = D(rig, th), r = rig.rot;
  const s = solve(sub(D(rig, sh), S), sub(D(rig, ft), D(rig, sh)), sub(inv(F.R, sub(T, F.p)), sub(S, D(rig, B.pelvis))), nrm(pole || [R ? -0.14 : 0.14, 0, 1]), 0, true), a = angles(s.R, 0, 0, 0), o = th * 3, q = sh * 3;
  for (let i = 0; i < 3; i++) r[o + i] = lerp(r[o + i], a[i], k); r[q] = lerp(r[q], s.f, k); r[q + 1] = lerp(r[q + 1], 0, k); r[q + 2] = lerp(r[q + 2], 0, k); }
H.plant = plant;

// =================================================================== 1. 서 있기: 체중이 옮겨 다닌다
const seedOf = rig => ((rig.fid && rig.fid.seed) || (rig.lm && rig.lm.seed) || 0);
/* one leg carries, the other rests with a soft knee; hips drop on the resting side, shoulders tip the other way, the head stays level */
M.stand = function (rig, st, t, A) {
  const lm = rig.lm || {}, k0 = 1 - sst(0.02, 0.22, Math.max(A, (lm.reach || 0) * 0.65, G.Recorded && G.Recorded.on ? 0 : lm.mode === 'turn' ? 1 : lm.amp || 0)), hs = rig.hs || (rig.hs = { s: 1, from: 1, to: 1, t0: t, nx: t + 5, k: 0, lt: t });
  const dt = clamp(t - hs.lt, 0, 0.1); hs.lt = t; if (st.carry && M.carryArms) M.carryArms(rig, st); if (st.pole) reach(rig, 'R', 'c', [-0.21, 1.1, 0.2 + 0.07 * Math.sin(st.phase || 0) * A], 1, [0.8, -1, -0.4]); const ok = (!st.act || st.act === 'wave' || st.act === 'bow') && !st.crouch && !(rig.ck > 0.05) && !st.air && !st.swim && !(rig.swk > 0.01) && !(st.landT > 0) && !st.hurt && !(rig.lm && rig.lm.land > 0.01);
  hs.k += ((ok ? k0 : 0) - hs.k) * -Math.expm1(-dt * (ok ? (lm.mode === 'move' ? 19 : 5) : 12)); const k = hs.k, rec = G.Recorded && G.Recorded.on && ok && !st.act && !st.ready ? G.Recorded.idle(rig, st, t) : null;
  if (rec) { const q = seedOf(rig), still = lm.mode !== 'move', easy = !!st.hero && !(G.Game && G.Game.cineOn); if (k > 0.01) G.Recorded.stand(rig, st, t, dt, k, rec, easy); if (still) G.Recorded.feet(rig, st, t, dt, easy); else rig.pr = null;
    if (k > 0.01 && !easy && !st.talk && !st.listen && !st.carry && !st.torch && !(st.emo && !st.idle) && !st.staff && !st.prop && !st.pole && !(rig.fid && rig.fid.k)) { const v = hashf(Math.floor(t / 17 + q) + q * 3), x = (t / 17 + q) % 1, e = k * sst(0, 0.1, x) * (1 - sst(0.9, 1, x)); // now and then a hand on the belt, or both behind the back
      if (v < 0.1) reach(rig, 'L', 'c', [0.16, 1.055, 0.12], e, [1, -0.45, -0.7]); else if (v < 0.2) both(rig, 'c', [0.045, 1.03, -0.17], e, [1, -0.35, -0.5]); } return; }
  rig.pr = null; if (k < 0.01) return;
  const q = seedOf(rig); if (t > hs.nx) { hs.from = hs.s; hs.to = -Math.sign(hs.to) * (0.6 + 0.4 * hashf(Math.floor(t) + q)); hs.t0 = t; hs.nx = t + (st.talk ? 3.5 : 6) + 6 * hashf(Math.floor(t) * 1.7 + q); }
  const steady = st.hero && !(G.Game && G.Game.cineOn);
  const u = sst(0, steady ? 1.9 : 1.3, t - hs.t0), s = (hs.s = lerp(hs.from, hs.to, u)) * (steady ? 0.55 : 1), step = Math.sin(Math.min(1, u) * PI), W = (st.staff || st.carry ? 0.55 : 1) * k, br = Math.sin(t * 1.55 + q), sw = Math.sin(t * 0.47 + q) * 0.5 + Math.sin(t * 0.83 + q * 2) * 0.5;
  // (s > 0: on the left leg)
  rig.off[0] += (0.036 * s + 0.005 * sw) * W; rig.off[2] += 0.006 * Math.sin(t * 0.61 + q) * W; rig.off[1] -= (0.014 + (steady ? 0.004 : 0.01) * step + 0.0025 * br) * W;
  add(rig, B.pelvis, 0.01 * sw, -0.09 * s, 0.075 * s, W); add(rig, B.chest, -0.02 + 0.014 * br, 0.05 * s + 0.02 * sw, -0.125 * s, W); add(rig, B.head, 0.012 * br, 0.04 * s, 0.055 * s, W);
  const d = rig.def, fy = d[B.footL][3], fx = d[B.footL][2], fL = [fx + 0.018 + 0.02 * Math.max(0, -s), fy, 0.012 + 0.055 * Math.max(0, -s)], fR = [-fx - 0.018 - 0.02 * Math.max(0, s), fy, 0.012 + 0.055 * Math.max(0, s)];
  // Release the standing targets as the first foot swings, and let the last
  // stride finish before the resting pose takes over again.
  const planted = k * (1 - sst(0.05, 0.7, lm.reach || 0));
  plant(rig, 'L', fL, planted, [0.2 + 0.18 * Math.max(0, -s), 0, 1]); plant(rig, 'R', fR, planted, [-0.2 - 0.18 * Math.max(0, s), 0, 1]);
  if (st.talk || st.listen || st.carry || st.torch || (st.emo && !st.idle)) return;
  // the arms hang from the shoulders: elbows a little bent, hands at the thighs, never both the same
  const aL = 0.03 * s + 0.012 * br, hold = st.staff || st.prop || st.pole, v = hashf(Math.floor(t / 17 + q) + q * 3), e = k * sst(0, 0.1, (t / 17 + q) % 1) * (1 - sst(0.9, 1, (t / 17 + q) % 1));
  M._.to(rig, B.uArmL, 0.05 + aL, 0.1, 0.035 + 0.04 * Math.max(0, s), k); M._.to(rig, B.fArmL, -0.26 - 0.05 * Math.max(0, s) - 0.012 * br, -0.35, 0, k);
  if (!hold) { M._.to(rig, B.uArmR, 0.04 - aL, -0.1, -0.035 - 0.04 * Math.max(0, -s), k); M._.to(rig, B.fArmR, -0.24 - 0.06 * Math.max(0, -s) - 0.012 * br, 0.35, 0, k); }
  if (steady && v >= 0.3) return;
  if (hold || rig.fid && rig.fid.k) { if (hold && v < 0.3) reach(rig, 'L', 'c', [0.155, 1.055, 0.125], e, [1, -0.45, -0.7]); return; }
  if (v < 0.18) reach(rig, 'L', 'c', [0.16, 1.055, 0.12], e, [1, -0.45, -0.7]); // a hand on the belt
  else if (v < 0.3) reach(rig, 'R', 'c', [-0.16, 1.055, 0.12], e, [1, -0.45, -0.7]); // v49 the other hand on the belt (both hands folded in front looked like bound wrists)
  else if (v < 0.46) both(rig, 'c', [0.045, 1.03, -0.17], e, [1, -0.35, -0.5]); // hands behind the back
};

// =================================================================== 2. 자세
const pose = (n, up, fn) => { fn.up = !!up; P[n] = fn; }, CH = [0.6, -1, 0.1];
// Small, reversible idle beats leave the hands free when a visitor speaks.
pose('lookAround',true,(r,p,t)=>{
  const v=sst(.04,.36,p)*(1-sst(.61,.98,p)),w=Math.sin(t*.95);
  add(r,B.head,-.035,.38+.036*w,-.025,v);
  add(r,B.chest,.018,.073,0,sst(.2,.51,p)*(1-sst(.72,1,p)));
});
pose('settleCuff',true,(r,p,t)=>{
  const k=sst(.05,.37,p)*(1-sst(.76,1,p)), j=sst(.18,.48,p)*(1-sst(.61,.91,p));
  add(r,B.head,.22,.1,.065,k);
  reach(r,'L','c',[.015,1.045,.26],k,[1,-1,-.2]);
  reach(r,'R','c',[.064+.025*Math.sin(p*18),1.082,.242],j,[.66,-1,-.4]);
});
/* 잠: 옆으로 누워 무릎을 접고, 아래쪽 손은 뺨 밑에, 위쪽 손은 가슴 앞 바닥에. 예전에는 널빤지처럼 뻣뻣하게 떠 있었다. */
const R1 = new Float64Array(9), R2 = new Float64Array(9);
function recline(rig, roll, h, x) { const R = mul(eul(R1, -PI / 2 + (x || 0), 0, 0), eul(R2, 0, roll, 0)), a = angles(R, -PI / 2, 0, roll); set(rig, B.pelvis, a[0], a[1], a[2]); rig.off[1] = h - rig.def[B.pelvis][3]; }
M.sleepPose = function (rig, st, t) { const q = seedOf(rig), way = st.hero || hashf(Math.floor(q * 13)) < 0.5 ? 1 : -1, br = Math.sin(t * 1.15 + q), hd = st.hero ? 0 : hashf(q) * 0.2; // way 1: on his left side, the back of the hand under the cheek
  recline(rig, 1.36 * way, 0.168 + 0.004 * br); const lo = way > 0 ? 'L' : 'R', up = way > 0 ? 'R' : 'L', T = n => B[n + lo], U = n => B[n + up];
  set(rig, T('thigh'), -0.78 - hd, 0, 0.03 * way); set(rig, T('shin'), 1.35 + hd); set(rig, U('thigh'), -1.12 - hd, 0, 0.17 * way); set(rig, U('shin'), 1.5 + hd, 0, 0.05 * way);
  set(rig, B.chest, 0.26 + 0.025 * br, 0.06 * way, 0.05 * way); set(rig, B.head, 0.2, 0, 0.03 * way);
  reach(rig, lo, 'h', [0.12 * way, 1.5, 0.12], 1, [0.1, -1, 0.9]); reach(rig, up, 'c', [0.1 * way, 1.2 + 0.004 * br, 0.27], 1, [0.9, -0.9, 0.5]); };
pose('lie', false, (rig, p, t) => { // 등을 대고 눕기: 한 손은 머리 뒤, 한 손은 배 위, 한쪽 무릎은 느슨하게
  const br = Math.sin(t * 1.3 + seedOf(rig)); recline(rig, 0, 0.1, 0.0); set(rig, B.chest, 0.05 + 0.02 * br); set(rig, B.head, 0.3, Math.sin(t * 0.2) * 0.22, 0);
  set(rig, B.thighL, 0.0, 0.25, 0.05); set(rig, B.shinL, 0.06); set(rig, B.thighR, -0.62, -0.06, -0.03); set(rig, B.shinR, 1.16);
  reach(rig, 'R', 'c', [-0.02, 1.1, 0.2 + 0.008 * br], 1, [1, -0.5, -0.25]); reach(rig, 'L', 'h', [0.1, 1.55, -0.15], 1, [1, 0.35, 0.15]); });
pose('sitg', false, (rig, p, t) => { const q = seedOf(rig), br = Math.sin(t * 1.5 + q), w = Math.sin(t * 0.31 + q); // 책상다리
  rig.off[1] = -0.74; set(rig, B.thighL, -1.45, 0.3, 0.2); set(rig, B.thighR, -1.45, -0.3, -0.2); set(rig, B.shinL, 2.85); set(rig, B.shinR, 2.85);
  set(rig, B.pelvis, -0.06 + 0.012 * w, 0, 0.02 * w); set(rig, B.chest, 0.2 + 0.018 * br, 0.05 * w, -0.03 * w); set(rig, B.head, -0.04, Math.sin(t * 0.23 + q) * 0.3, 0.03 * w);
  const v = hashf(Math.floor(q * 5) + Math.floor(t / 21 + q)); reach(rig, 'L', 'tL', [0.1, 0.6, 0.125], 1, [1, -0.4, -0.1]); if (v < 0.45) reach(rig, 'R', 'c', [-0.02, 1.0, 0.24], 1, [1, -0.8, 0]); else reach(rig, 'R', 'tR', [-0.09, 0.66, 0.13], 1, [1, -0.6, -0.2]); });
pose('sitFeet', false, (rig, p, t) => { const q = seedOf(rig), br = Math.sin(t * 1.4 + q), k = Math.sin(t * 1.1 + q); // v49 물가에 걸터앉아 두 발을 내려뜨리기: 발끝이 번갈아 물을 젓고, 두 손은 허벅지 위에
  rig.off[1] = -0.74; set(rig, B.pelvis, -0.2); set(rig, B.thighL, -1.2 + 0.03 * k, 0, 0.09); set(rig, B.thighR, -1.26 - 0.03 * k, 0, -0.07); set(rig, B.shinL, 0.62 + 0.12 * k); set(rig, B.shinR, 0.72 - 0.12 * k);
  set(rig, B.chest, 0.06 + 0.02 * br); set(rig, B.head, 0.3 + 0.03 * br, Math.sin(t * 0.25 + q) * 0.16, 0); reach(rig, 'L', 'tL', [0.05, 0.6, 0.13], 1, [1, -0.5, -0.2]); reach(rig, 'R', 'tR', [-0.05, 0.62, 0.13], 1, [1, -0.5, -0.2]); });
pose('sitLean', false, (rig, p, t) => { const q = seedOf(rig), br = Math.sin(t * 1.2 + q); // v49 등을 기대고 앉기: 한 무릎을 세워 손을 얹고, 다른 다리는 길게
  rig.off[1] = -0.76; set(rig, B.pelvis, -0.3); set(rig, B.thighL, -1.88, 0, 0.1); set(rig, B.shinL, 1.75); set(rig, B.thighR, -1.24, 0, -0.1); set(rig, B.shinR, 0.12);
  set(rig, B.chest, 0.02 + 0.025 * br); set(rig, B.head, -0.02 + 0.02 * br, Math.sin(t * 0.21 + q) * 0.24, 0.03); reach(rig, 'L', 'sL', [0.0, 0.42, 0.12], 1, [1, -0.5, 0.2]); reach(rig, 'R', 'tR', [-0.05, 0.68, 0.13], 1, [1, -0.6, -0.2]); });
pose('sitHug', false, (rig, p, t) => { const rock = Math.sin(t * 0.9) * 0.03; // 무릎을 끌어안기
  rig.off[1] = -0.76; set(rig, B.thighL, -1.95, 0, 0.06); set(rig, B.thighR, -1.95, 0, -0.06); set(rig, B.shinL, 2.8); set(rig, B.shinR, 2.8);
  set(rig, B.pelvis, -0.2 + rock); set(rig, B.chest, 0.5 + Math.sin(t * 1.4) * 0.018); set(rig, B.head, 0.16, Math.sin(t * 0.3) * 0.2, 0.05);
  reach(rig, 'L', 'sR', [0.0, 0.33, 0.115], 1, [1, -0.5, 0.2]); reach(rig, 'R', 'sL', [-0.0, 0.38, 0.13], 1, [1, -0.5, 0.2]); });
pose('kneelRest', false, (rig, p, t) => { const q = seedOf(rig), w = Math.sin(t * 0.4 + q); // 무릎 꿇고 앉기: 손은 허벅지 위
  rig.off[1] = -0.66; set(rig, B.thighL, -1.1, 0, 0.1); set(rig, B.thighR, -1.1, 0, -0.1); set(rig, B.shinL, 2.71); set(rig, B.shinR, 2.71);
  set(rig, B.chest, 0.09 + Math.sin(t * 1.5 + q) * 0.02, 0, 0.015 * w); set(rig, B.head, 0.05, 0.08 * w, 0); reach(rig, 'L', 'tL', [0.075, 0.71, 0.13], 1, [1, -0.6, -0.3]); reach(rig, 'R', 'tR', [-0.07, 0.73, 0.13], 1, [1, -0.6, -0.3]); });
M.kneelArms = (rig, st, t) => { const pr = st.emo === 'pray' || st.pray, br = Math.sin(t * 1.4 + seedOf(rig)); add(rig, B.chest, 0.015 * br, 0, 0, 1); const y = pr ? 1.25 : 1.06; reach(rig, 'L', 'c', [0.028, y, 0.215], 1); reach(rig, 'R', 'c', [-0.022, y + 0.015, 0.235], 1); };
M.sitArms = (rig, st, t) => { const q = seedOf(rig), w = Math.sin(t * 0.5 + q); set(rig, B.pelvis, -0.05); set(rig, B.chest, 0.16 + Math.sin(t * 1.5 + q) * 0.02, 0.03 * w, 0.02 * w); set(rig, B.head, -0.06, 0.06 * w, 0); reach(rig, 'L', 'tL', [0.09, 0.64, 0.13], 1, [1, -0.6, -0.3]); reach(rig, 'R', 'tR', [-0.08, 0.68, 0.13], 1, [1, -0.6, -0.3]); };
{ const sq = P.squat; pose('squat', false, (rig, p, t, st) => { sq(rig, p, t, st); reach(rig, 'L', 'tL', [0.03, 0.52, 0.15], 1, [1, -0.4, -0.2]); reach(rig, 'R', 'tL', [-0.0, 0.58, 0.165], 1, [1, -0.6, -0.1]); }); }
{ const wh = P.warmHands; pose('warmHands', false, (rig, p, t, st) => { wh(rig, p, t, st); const on = sst(-0.2, 0.3, Math.sin(t * 0.7)), r = Math.sin(t * 9) * 0.035 * on, g = lerp(0.1, 0.035, on); reach(rig, 'L', 'c', [g, 1.16, 0.34 + r], 1); reach(rig, 'R', 'c', [-g, 1.17, 0.34 - r], 1); }); }
{ const sw = P.stoolWarm; pose('stoolWarm', false, (rig, p, t, st) => { sw(rig, p, t, st); const on = sst(-0.1, 0.4, Math.sin(t * 0.55)), r = Math.sin(t * 8.5) * 0.035 * on, g = lerp(0.1, 0.035, on); reach(rig, 'L', 'c', [g, 1.12, 0.35 + r], 1); reach(rig, 'R', 'c', [-g, 1.13, 0.35 - r], 1); }); }
pose('crossArms', true, (rig, p, t) => { const br = Math.sin(t * 1.5) * 0.006; add(rig, B.pelvis, 0, 0, 0.05, 1); add(rig, B.chest, -0.04, 0, -0.05, 1); set(rig, B.head, 0.03, Math.sin(t * 0.25) * 0.25, -0.03);
  reach(rig, 'L', 'c', [-0.075, 1.155, 0.185 + br], 1, [1, -0.75, 0.1]); reach(rig, 'R', 'c', [0.07, 1.215, 0.21 + br], 1, [1, -0.6, 0.15]); });
pose('think', true, (rig, p, t) => { const tap = Math.sin(t * 0.7) * 0.01; set(rig, B.chest, 0.08); set(rig, B.head, 0.1 + tap, 0.1, 0.07); reach(rig, 'L', 'c', [-0.09, 1.13, 0.19], 1, [1, -0.8, 0.1]); reach(rig, 'R', 'h', [-0.045, 1.405 + tap, 0.165], 1, [0.35, -1, 0.35]); });
pose('clap', true, (rig, p, t) => { const c = Math.abs(Math.sin(t * 9.4)); both(rig, 'c', [0.035 + 0.1 * c, 1.2 + 0.015 * c, 0.27], 1); add(rig, B.chest, 0.03, Math.sin(t * 2.3) * 0.05, 0, 1); add(rig, B.head, -0.04, 0, Math.sin(t * 2.3) * 0.05, 1); rig.off[1] -= Math.abs(Math.sin(t * 4.7)) * 0.012; rig.faceM = 0.5; });
pose('raiseHands', true, (rig, p, t) => { const w = Math.sin(t * 1.4) * 0.02, l = Math.sin(t * 0.9 + 1) * 0.02; set(rig, B.chest, -0.13, 0, w); set(rig, B.head, -0.36, 0, w); reach(rig, 'L', 'c', [0.25 + w, 1.74 + l, 0.12], 1, [1, -0.5, -0.1]); reach(rig, 'R', 'c', [-0.27 + w, 1.71 - l, 0.13], 1, [1, -0.5, -0.1]); rig.faceE = 1; });
/* v60 two small gestures the scenes had always asked for and nobody had drawn ('nod', 'present': until now the man just stood there) */
pose('nod', true, (rig, p) => { const k = sst(0, 0.2, p) * (1 - sst(0.72, 1, p)), d = sst(0.08, 0.34, p) * (1 - sst(0.4, 0.62, p)) + 0.4 * sst(0.58, 0.7, p) * (1 - sst(0.74, 0.92, p)); add(rig, B.chest, 0.05 * d, 0, 0, 1); add(rig, B.head, 0.30 * d, 0, 0.03 * k, 1); });
pose('present', true, (rig, p, t) => { const k = sst(0, 0.24, p) * (1 - sst(0.8, 1, p)), b = Math.sin(t * 1.9) * 0.008; add(rig, B.pelvis, 0.02, 0, 0, k); add(rig, B.chest, 0.09, 0.1, 0, k); add(rig, B.head, 0.06, 0, 0.03, k); reach(rig, 'R', 'c', [-0.07, 1.16 + b, 0.44], k, [0.8, -1, -0.2]); });
pose('wave', true, (rig, p, t) => {
  const film = G.Game && G.Game.cineOn;
  const k = film ? 1 : sst(0, 0.26, p) * (1 - sst(0.7, 1, p));
  const phase = film ? t * 8.5 : (p - 0.22) * 17, w = Math.sin(phase);
  add(rig, B.chest, -0.02, -0.08, 0.05, k);
  M._.to(rig, B.head, -0.05, 0, 0.05, k);
  reach(rig, 'R', 'c', [-0.3 + 0.065 * w, 1.68 - 0.012 * w * w, 0.13], k, [1, -0.6, -0.1]);
  rig.rot[B.handR * 3 + 2] = -0.25 * Math.sin(phase - 0.7) * k;
  rig.faceM = 0.16 + 0.29 * k;
});
pose('laugh', true, (rig, p, t) => { const h = Math.abs(Math.sin(t * 7)) * (1 - sst(0.8, 1, p)); set(rig, B.chest, -0.1 - 0.09 * h); set(rig, B.head, -0.22 - 0.1 * h, 0, 0.05); reach(rig, 'L', 'c', [0.0, 1.09, 0.19], 1, [1, -0.7, -0.1]); reach(rig, 'R', 'c', [-0.25, 1.08 + 0.02 * h, 0.2], 1); rig.off[1] -= 0.02 * h; rig.faceM = 0.55 + 0.35 * h; rig.faceE = 0.6; });
pose('weep', false, (rig, p, t) => { const sob = Math.sin(t * 6.5) * 0.04 * (0.6 + 0.4 * Math.sin(t * 1.3)); // 두 손에 얼굴을 묻고
  set(rig, B.chest, 0.36 + sob); set(rig, B.head, 0.38 - sob * 0.6, 0, 0.04); set(rig, B.thighL, -0.28); set(rig, B.shinL, 0.56); set(rig, B.thighR, -0.28); set(rig, B.shinR, 0.56); rig.off[1] = -0.035; rig.faceE = 0.15;
  reach(rig, 'L', 'h', [0.06, 1.475, 0.165], 1, [0.45, -1, 0.35]); reach(rig, 'R', 'h', [-0.055, 1.485, 0.17], 1, [0.45, -1, 0.35]); });
pose('stretch', false, (rig, p, t) => { const u = sst(0, 0.32, p) * (1 - sst(0.66, 1, p)), w = Math.sin(t * 2) * 0.01; reach(rig, 'L', 'c', [0.19, 1.76, -0.03 + w], u, [1, 0, -0.2]); reach(rig, 'R', 'c', [-0.16, 1.79, -0.04 - w], u, [1, 0, -0.2]); set(rig, B.chest, -0.2 * u, 0, 0.05 * u); set(rig, B.head, -0.28 * u); rig.off[1] += 0.012 * u; rig.faceM = 0.16 + 0.7 * u; rig.faceE = 1 - 0.85 * u; });
pose('flute', true, (rig, p, t) => { const s = Math.sin(t * 1.9); set(rig, B.head, 0.12 + s * 0.04, s * 0.06, s * 0.05); add(rig, B.chest, 0.05, 0, s * 0.04, 1); reach(rig, 'L', 'h', [0.02, 1.45, 0.225], 1, [0.8, -0.9, 0]); reach(rig, 'R', 'h', [-0.03, 1.385, 0.3], 1, [0.8, -0.9, 0]); rig.faceM = 0.12; });
/* the left hand takes hold where the right one holds the tool (or a point next to it) */
const handAt = (rig, R) => { const F = frameOf(rig, R ? B.fArmR : B.fArmL), v = app(F.R, sub(D(rig, R ? B.handR : B.handL), D(rig, R ? B.fArmR : B.fArmL))); return [F.p[0] + v[0], F.p[1] + v[1], F.p[2] + v[2]]; };
H.handAt = handAt; const grip = (rig, dx, dy, dz, k) => { const h = handAt(rig, true); reach(rig, 'L', 'w', [h[0] + dx, h[1] + dy, h[2] + dz], k === undefined ? 1 : k); };
const base = G.actPose, wrapB = (n, up, fn) => pose(n, up, (rig, p, t, st) => { base(rig, st, t); fn(rig, p, t, st); });
const cr = (p) => sst(0, 0.18, p) * (1 - sst(0.85, 1, p));
for (const n of ['hoe', 'chop', 'mine']) wrapB(n, false, (rig, p, t) => { const k0 = n === 'hoe' ? 0.42 : 0.36, k = p < k0 ? sst(0, k0, p) : 1 - sst(k0, 0.67, p), dp = n === 'hoe' && rig.tgK === 'hoe' ? 1 : 0 /* v61 짧은 괭이는 허리를 깊이 굽혀야 날이 땅에 닿아요 */; set(rig, B.chest, 0.5 + 0.42 * dp - (0.62 + 0.42 * dp) * k, 0.22 * k, 0); set(rig, B.head, -0.12 + 0.05 * k - 0.3 * dp * (1 - k)); set(rig, B.pelvis, 0.1 + 0.34 * dp - (0.1 + 0.34 * dp) * k); reach(rig, 'R', 'c', [-0.04 - 0.1 * k, lerp(1.0, 1.62, k), lerp(0.4, 0.14, k)], 1, [1, -0.5, -0.2]); grip(rig, 0.07, -0.05, 0.08); });
wrapB('water', true, (rig, p, t) => { const w = Math.sin(t * 1.3); reach(rig, 'R', 'c', [-0.08, 1.05 + 0.02 * w, 0.3], 1); reach(rig, 'L', 'c', [0.07, 0.98, 0.34], 1); });
wrapB('pray', false, (rig, p, t) => { const w = Math.sin(t * 1.2) * 0.012; set(rig, B.chest, 0.02 + w, 0, 0); set(rig, B.head, -0.28 + w, 0, 0); reach(rig, 'L', 'c', [0.2, 1.42 + w, 0.25], 1, [0.8, -1, -0.1]); reach(rig, 'R', 'c', [-0.21, 1.4 - w, 0.26], 1, [0.8, -1, -0.1]); }); // 하늘을 우러러 두 손을 펴고
wrapB('hug', true, (rig, p, t) => { const w = Math.sin(t * 1.3) * 0.01; set(rig, B.chest, 0.14 + w, 0, 0); set(rig, B.head, 0.12, 0.2, 0.18); reach(rig, 'L', 'c', [0.0, 1.32 + w, 0.35], 1, [1, -0.6, 0]); reach(rig, 'R', 'c', [0.02, 1.2 + w, 0.33], 1, [1, -0.6, 0]); });
wrapB('cheer', true, (rig, p, t) => { const k = Math.abs(Math.sin(t * 7)); reach(rig, 'L', 'c', [0.24, 1.68 + 0.08 * k, 0.12], 1, [1, -0.4, 0]); reach(rig, 'R', 'c', [-0.26, 1.72 + 0.07 * k, 0.12], 1, [1, -0.4, 0]); rig.off[1] = 0; add(rig, B.chest, -0.08, 0, 0.05 * Math.sin(t * 3.5), 1); });
wrapB('fish', true, (rig, p, t) => { grip(rig, 0.06, -0.06, -0.06); });
wrapB('bow', false, (rig, p) => {
  const film = G.Game && G.Game.cineOn;
  const k = film ? cr(p) : sst(0.08, 0.41, p) * (1 - sst(0.58, 0.94, p));
  const nod = film ? k : sst(0, 0.33, p) * (1 - sst(0.66, 1, p));
  set(rig, B.pelvis, 0.42 * k); set(rig, B.chest, 0.5 * k); set(rig, B.head, 0.28 * nod);
  add(rig, B.thighL, -0.42 * k, 0, 0, 1); add(rig, B.thighR, -0.42 * k, 0, 0, 1);
  rig.off[2] -= 0.07 * k;
  if (!film) {
    rig.off[1] -= 0.016 * k;
    const y = rig.def[B.footL][3];
    plant(rig, 'L', [0.11, y, 0.012], k); plant(rig, 'R', [-0.12, y, 0.04], k);
  }
  reach(rig, 'R', 'c', [0, 1.2, 0.185], nod, [1, -0.7, 0]); reach(rig, 'L', 'c', [0.13, 0.98, 0.14], k);
});
wrapB('dance', false, (rig, p, t) => { const k = Math.sin(t * 6); reach(rig, 'L', 'c', [0.24, 1.6 + 0.07 * k, 0.16], 1, [1, -0.5, 0]); reach(rig, 'R', 'c', [-0.24, 1.6 - 0.07 * k, 0.16], 1, [1, -0.5, 0]); });
M.carryArms = (rig, st) => { if (st.carry === 'arms') { reach(rig, 'L', 'c', [0.15, 1.04, 0.27], 1, [1, -0.75, 0.1]); reach(rig, 'R', 'c', [-0.13, 0.97, 0.31], 1, [1, -0.75, 0.1]); add(rig, B.chest, -0.08, 0, 0, 1); } /* v49 one arm round it, one hand under it */ else if (st.carry === 'shoulder') { add(rig, B.chest, 0.08, 0, 0.06, 1); add(rig, B.head, 0, 0.06, 0.1, 1); reach(rig, 'R', 'c', [-0.21, 1.44, 0.33], 1, [1, -0.9, 0.1]); } else if (st.carry === 'head') { reach(rig, 'R', 'h', [-0.13, 1.76, 0.03], 1, [1, -0.15, 0.25]); reach(rig, 'L', 'h', [0.13, 1.76, 0.03], 1, [1, -0.15, 0.25]); } };
H.seated = function (rig, st, t) { const q = seedOf(rig), v = Math.floor(hashf(Math.floor(t / 18 + q) + q) * 5), u = (t / 18 + q) % 1, e = sst(0, 0.07, u) * (1 - sst(0.93, 1, u));
  if (v === 1) { add(rig, B.chest, 0.24, 0, 0, e); add(rig, B.head, -0.14, 0, 0.09, e); reach(rig, 'R', 'h', [-0.06, 1.405, 0.14], e, [0.3, -1, 0.4]); }
  else if (v === 2) { add(rig, B.chest, 0.18, 0, 0, e); reach(rig, 'L', 'c', [0.03, 1.0, 0.31], e); reach(rig, 'R', 'c', [-0.02, 1.02, 0.33], e); }
  else if (v === 3) { const k = Math.sin(t * 4.2); add(rig, B.head, 0, Math.sin(t * 0.5 + q) * 0.4, 0, e); reach(rig, 'R', 'c', [-0.18, 1.12 + 0.02 * k, 0.3 + 0.02 * k], e * sst(-0.3, 0.3, Math.sin(t * 1.1 + q))); rig.faceM = 0.16 + 0.4 * Math.max(0, Math.sin(t * 11)) * Math.max(0, Math.sin(t * 0.9 + q)); }
  else if (v === 4 && st.cold) { add(rig, B.chest, 0.15, 0, 0, e); both(rig, 'c', [0.07, 1.12, 0.36], e); }
  else add(rig, B.head, 0.04, Math.sin(t * 0.21 + q) * 0.3, 0, e); };

{ const hv = P.harvest; pose('harvest', false, (rig, p, t, st) => { hv(rig, p, t, st); const k = clamp(rig.rot[B.pelvis * 3] / 0.42, 0, 1), sw = Math.sin(p * 2 * PI), fy = rig.def[B.footL][3]; // 엉덩이는 뒤로, 두 발은 땅에
  rig.off[2] -= 0.2 * k; rig.off[1] -= 0.03 * k; plant(rig, 'L', [0.13, fy, 0.14], k); plant(rig, 'R', [-0.13, fy, -0.16], k); reach(rig, 'L', 'c', [0.02 + 0.1 * sw, 1.02, 0.4], k); reach(rig, 'R', 'c', [-0.08 + 0.16 * sw, 0.95, 0.36 + 0.04 * Math.abs(sw)], k); }); }
/* 다른 파일(이야기 자세, 식사 기도)이 나중에 넣는 자세: 몸통과 다리는 그대로 두고 팔만 다시 푼다 */
function late(name, fn) { let b = null; const f = (rig, p, t, st) => { b(rig, p, t, st); fn(rig, p || 0, t, st || {}); }; Object.defineProperty(f, 'up', { get: () => b && b.up, set: () => { } }); Object.defineProperty(P, name, { enumerable: true, configurable: true, get: () => b ? f : undefined, set: v => { b = v; } }); }
const IN = [0.7, -1, 0], pair = (rig, y, z, f, w) => { reach(rig, 'L', f || 'c', [w || 0.028, y, z], 1, IN); reach(rig, 'R', f || 'c', [-(w || 0.024), y + 0.012, z + 0.012], 1, IN); };
late('bound', (r, p, t) => pair(r, 1.03 + 0.008 * Math.sin(t * 1.3), 0.21, 'c', 0.022));
late('fallen', (r) => { r.off[1] = 0.12 - r.def[B.pelvis][3]; reach(r, 'R', 'h', [0.0, 1.62, 0.2], 1, [1, -0.3, 0.2]); reach(r, 'L', 'c', [0.03, 1.1, 0.2], 1, [1, -0.6, -0.2]); });
late('mourn', (r, p, t) => { const s = 0.01 * Math.sin(t * 5.2); reach(r, 'L', 'h', [0.085, 1.68 + s, 0.12], 1, [0.7, -1, 0.5]); reach(r, 'R', 'h', [-0.085, 1.67 + s, 0.125], 1, [0.7, -1, 0.5]); });
late('tearClothes', (r, p, t, st) => { const k = sst(0.1, 0.4, st.npcLoop ? 0.5 + 0.5 * Math.sin(t * 1.5) : p); reach(r, 'L', 'c', [0.035 + 0.17 * k, 1.35 - 0.12 * k, 0.17 + 0.06 * k], 1, [1, -0.6, -0.1]); reach(r, 'R', 'c', [-0.035 - 0.17 * k, 1.35 - 0.12 * k, 0.17 + 0.06 * k], 1, [1, -0.6, -0.1]); });
late('beg', (r, p, t) => { const s = 0.015 * Math.sin(t * 2.2); reach(r, 'L', 'c', [0.075, 1.16 + s, 0.34], 1, IN); reach(r, 'R', 'c', [-0.075, 1.17 - s, 0.35], 1, IN); });
late('grabCloth', (r, p, t) => { const s = 0.015 * Math.sin(t * 5); reach(r, 'R', 'c', [-0.06, 1.27, 0.42 - Math.abs(s)], 1, IN); reach(r, 'L', 'c', [0.05, 1.18, 0.38 - Math.abs(s)], 1, IN); });
late('present', (r) => { reach(r, 'L', 'c', [0.07, 1.13, 0.36], 1, IN); reach(r, 'R', 'c', [-0.07, 1.13, 0.36], 1, IN); });
late('shave', (r, p, t) => { /* the razor on his right cheek: the blade lies against the skin and goes down to the jaw, leaves it, comes back up; the other hand keeps the skin taut */
  const u = (t % 1.9) / 1.9, dn = sst(0.1, 0.66, u) * (1 - sst(0.74, 1, u)), off = sst(0.64, 0.76, u) * (1 - sst(0.88, 1, u)), F = frameOf(r, B.head), at = q => { const v = app(F.R, q); return [F.p[0] + v[0], F.p[1] + v[1], F.p[2] + v[2]]; };
  const ck = at([-0.1 + 0.012 * dn - 0.03 * off, 0.16 - 0.065 * dn, 0.075 + 0.035 * dn + 0.03 * off]), d = nrm([0.24, 0.62, -0.75]), T = [-0.19, 1.34 - 0.05 * dn, 0.27 + 0.03 * off];
  for (let i = 0; i < 4; i++) { reach(r, 'R', 'w', T, 1, [1, -0.75, 0.1]); if (!G.Grasp) break; G.Grasp.aim(r, false, d, 1, 1.1); const q = frameOf(r, B.handR), w = app(q.R, [0.004, -0.098, 0.012]); for (let c = 0; c < 3; c++) T[c] += clamp(ck[c] - d[c] * 0.128 - q.p[c] - w[c], -0.07, 0.07) * 0.8; } /* (the fist, not the wrist, stands below the blade) */
  reach(r, 'L', 'w', at([0.12, 0.02, 0.1]), 1, [1, -0.8, 0]); });
late('kneelPray', (r, p, t) => pair(r, 1.27 + 0.006 * Math.sin(t * 1.3), 0.21));
late('grace', (r, p, t) => pair(r, 1.23 + 0.006 * Math.sin(t * 1.2), 0.2));

// =================================================================== 3. 말할 때의 손: 준비 → 짚기 → 머묾 → 거둠, 몸통이 함께 간다
GEST.length = 0; const beat = (t, w) => Math.pow(Math.max(0, Math.sin(t * w)), 4);
GEST.push(
  (r, e, t) => { const b = beat(t, 3.1); add(r, B.chest, 0.03 + 0.02 * b, 0.07, 0, e); reach(r, 'R', 'c', [-0.17, 1.14 - 0.03 * b, 0.29 + 0.05 * b], e); },
  (r, e, t) => { const b = beat(t, 2.7), c = beat(t + 0.9, 2.7); add(r, B.chest, 0.04, 0.05 * (b - c), 0, e); reach(r, 'R', 'c', [-0.13 - 0.03 * b, 1.13 - 0.03 * b, 0.27 + 0.03 * b], e); reach(r, 'L', 'c', [0.14 + 0.03 * c, 1.11 - 0.03 * c, 0.25 + 0.03 * c], e * 0.9); },
  (r, e, t) => { add(r, B.head, 0.07, 0, 0.05, e); add(r, B.chest, 0.02, -0.03, 0, e); reach(r, 'R', 'c', [0.0, 1.25, 0.185 + 0.004 * Math.sin(t * 1.5)], e, [1, -0.8, 0]); }, // 가슴에 손
  (r, e, t) => { const k = sst(-0.2, 0.7, Math.sin(t * 1.7)); add(r, B.chest, -0.03 * k, 0, 0, e); add(r, B.head, 0, 0, 0.07 * k, e); both(r, 'c', [0.17 + 0.08 * k, 1.1 + 0.03 * k, 0.24], e); }, // 두 손바닥을 열어 보이기
  (r, e, t) => { const b = beat(t, 2.2); add(r, B.chest, 0.02, -0.12, 0, e); add(r, B.head, 0, 0.1, 0, e); reach(r, 'R', 'c', [-0.26, 1.24 + 0.02 * b, 0.33 + 0.04 * b], e, [0.8, -1, -0.2]); }, // 저쪽을 가리키기
  (r, e, t) => { const b = beat(t, 2.9); add(r, B.chest, 0.03, -0.07, 0, e); reach(r, 'L', 'c', [0.17, 1.13 - 0.03 * b, 0.28 + 0.05 * b], e); },
  (r, e, t) => { const b = beat(t, 2.4); add(r, B.chest, 0.02, 0.05, 0, e); reach(r, 'L', 'c', [0.16, 1.055, 0.12], e, [1, -0.45, -0.7]); reach(r, 'R', 'c', [-0.2, 1.05 + 0.02 * b, 0.26 + 0.03 * b], e); }, // v49 한 손은 허리띠에, 한 손은 낮게 펴서
  (r, e, t) => { const b = beat(t, 3.4); add(r, B.chest, 0.05, 0.04, 0, e); add(r, B.head, 0.04 * b, 0, 0, e); reach(r, 'R', 'c', [-0.15, 1.3 - 0.05 * b, 0.26 + 0.03 * b], e, [0.6, -1, -0.1]); }, // 손을 들어 힘주어
  (r, e, t) => { const b = beat(t, 2.5); reach(r, 'L', 'c', [0.16, 1.055, 0.12], e, [1, -0.45, -0.7]); add(r, B.chest, 0, 0.06, -0.03, e); reach(r, 'R', 'c', [-0.16, 1.1 - 0.02 * b, 0.25 + 0.03 * b], e * 0.85); });
H.listen = function (rig, h, e) { if (h < 0.18) { reach(rig, 'L', 'c', [-0.08, 1.13, 0.19], e, [1, -0.8, 0.1]); reach(rig, 'R', 'h', [-0.045, 1.405, 0.165], e, [0.35, -1, 0.35]); } else if (h < 0.34) reach(rig, 'R', 'c', [-0.16, 1.055, 0.12], e, [1, -0.45, -0.7]); else if (h < 0.42) both(rig, 'c', [0.045, 1.03, -0.17], e, [1, -0.35, -0.5]);
  else if (h < 0.56) { reach(rig, 'L', 'c', [-0.075, 1.155, 0.185], e, [1, -0.75, 0.1]); reach(rig, 'R', 'c', [0.07, 1.215, 0.21], e, [1, -0.6, 0.15]); } else if (h < 0.7) reach(rig, 'L', 'c', [0.16, 1.055, 0.12], e, [1, -0.45, -0.7]); };
Object.assign(FID, {
  shadeEyes: (r, e) => { reach(r, 'R', 'h', [-0.09, 1.665, 0.17], e, [1, -0.4, 0.2]); add(r, B.head, -0.12, 0.25, 0, e); },
  scratchHead: (r, e, q, t) => { reach(r, 'R', 'h', [-0.12, 1.7 + 0.012 * Math.sin(t * 14), 0.0], e, [1, -0.3, 0.3]); add(r, B.head, 0.1, 0, 0.12, e); },
  handsBack: (r, e) => { both(r, 'c', [0.045, 1.03, -0.17], e, [1, -0.35, -0.5]); add(r, B.chest, -0.05, 0, 0, e); },
  shiftWeight: (r, e, q) => { add(r, B.chest, 0, 0.1 * Math.sin((q || 0) * 6.283), 0.03, e); add(r, B.head, 0.03, 0.14 * Math.sin((q || 0) * 6.283), 0, e); }, // (the weight itself moves in M.stand)
  stretchS: (r, e, q) => { reach(r, 'L', 'c', [0.2, 1.74, -0.02], e, [1, 0, -0.2]); reach(r, 'R', 'c', [-0.17, 1.77, -0.03], e, [1, 0, -0.2]); add(r, B.chest, -0.16, 0, 0.06 * Math.sin((q || 0) * 6.283), e); add(r, B.head, -0.18, 0, 0, e); r.faceM = 0.16 + 0.6 * e; }, // 기지개
  fixBelt: (r, e, q, t) => { add(r, B.head, 0.28, 0, 0, e); add(r, B.chest, 0.06, 0, 0, e); reach(r, 'L', 'c', [0.07, 1.045, 0.18], e, [1, -0.6, -0.4]); reach(r, 'R', 'c', [-0.05 + 0.012 * Math.sin(t * 7), 1.05, 0.185], e, [1, -0.6, -0.4]); },
  rubNeck: (r, e, q, t) => { add(r, B.head, 0.16, -0.1, 0.1, e); reach(r, 'L', 'c', [0.075, 1.5 + 0.012 * Math.sin(t * 5), -0.1], e, [1, 0.1, 0.35]); },
  wipeBrow: (r, e, q, t) => { add(r, B.head, 0.1, 0, 0, e); reach(r, 'R', 'h', [-0.1 + 0.12 * q, 1.66, 0.165], e, [1, -0.4, 0.25]); } });
if (M._.FKEYS) for (const k of ['fixBelt', 'rubNeck', 'wipeBrow']) M._.FKEYS.push(k);

// =================================================================== 4. 감정: 몸통 → 고개 → 손의 순서로
const legs = (r, x, y, w) => { add(r, B.thighL, -x, 0, 0, w); add(r, B.thighR, -x, 0, 0, w); add(r, B.shinL, y, 0, 0, w); add(r, B.shinR, y, 0, 0, w); };
const hop0 = { laugh: EMO.laugh, surprise: EMO.surprise, startle: EMO.startle };
Object.assign(EMO, {
  tired: (r, w, t, a) => { const b = Math.sin(t * 2.4 * PI); add(r, B.chest, 0.32 + b * 0.05, 0, 0, w); add(r, B.head, -0.18, 0, 0, w); add(r, B.pelvis, 0.16, 0, 0, w); legs(r, 0.36, 0.4, w); r.off[1] -= 0.035 * w; both(r, 'tL', [0.1, 0.72, 0.12], w * a, [1, -0.4, -0.5]); },
  cry: (r, w, t, a, q) => { const sob = Math.pow(Math.max(0, Math.sin(t * 5.2 + q)), 3) * (0.6 + 0.4 * Math.sin(t * 0.9 + q)), up = sst(0.3, 0.7, Math.sin(t * 0.35 + q) * 0.5 + 0.5);
    add(r, B.chest, 0.22 + sob * 0.09, 0, 0, w); add(r, B.head, 0.3 - sob * 0.06, 0, 0.06, w); r.off[1] -= sob * 0.012 * w; reach(r, 'L', 'c', [0.0, 1.1, 0.19], w * a * 0.9, [1, -0.8, 0]); reach(r, 'R', 'h', [-0.075, 1.53, 0.175], w * a * up, [0.6, -1, 0.3]); },
  fear: (r, w, t, a, q) => { const tr = (Math.sin(t * 31 + q) + Math.sin(t * 23.7)) * 0.012; add(r, B.chest, 0.04 + tr, 0, 0, w); add(r, B.head, -0.06, Math.sin(t * 1.3 + q) * 0.18, 0, w); add(r, B.pelvis, 0.03, 0, 0, w); r.off[1] -= 0.03 * w; legs(r, 0.26, 0.5, w);
    reach(r, 'L', 'c', [0.045, 1.23 + tr * 0.4, 0.2], w * a, [0.35, -1, 0]); reach(r, 'R', 'c', [-0.04, 1.27 - tr * 0.4, 0.21], w * a, [0.35, -1, 0]); },
  angry: (r, w, t, a, q) => { const k = Math.pow(Math.max(0, Math.sin(t * 2.1 + q)), 8); add(r, B.chest, 0.12 + k * 0.08, 0.06 * k, 0, w); add(r, B.head, -0.05, 0, 0, w); reach(r, 'L', 'c', [0.24, 0.98, 0.07], w * a, [1, -0.3, -0.6]); reach(r, 'R', 'c', [-0.22 + 0.06 * k, 1.02 + 0.17 * k, 0.1 + 0.24 * k], w * a, [1, -0.5, -0.5]); },
  urgent: (r, w, t, a, q) => { const k = Math.sin(t * 4.5 + q); add(r, B.chest, 0.16, 0.05, 0, w); add(r, B.head, -0.06, 0, 0, w); reach(r, 'R', 'c', [-0.13, 1.2 + 0.03 * k, 0.33 + 0.02 * k], w * a); reach(r, 'L', 'c', [0.12, 1.1, 0.24], w * a * 0.8); },
  happy: (r, w, t, a, q) => { const k = Math.abs(Math.sin(t * 2.4 + q)); add(r, B.chest, -0.08, 0, 0.02 * Math.sin(t * 1.2 + q), w); add(r, B.head, -0.09, 0, 0.05 * Math.sin(t * 1.5), w); r.off[1] -= (1 - k) * 0.008 * w; both(r, 'c', [0.22 + 0.02 * k, 1.09 + 0.03 * k, 0.21], w * a * 0.75); },
  tender: (r, w, t, a) => { add(r, B.chest, 0.05, 0, 0, w); add(r, B.head, 0.09, 0, 0.12, w); const b = 0.006 * Math.sin(t * 1.4); reach(r, 'R', 'c', [0.0, 1.23 + b, 0.19], w * a * 0.9, [1, -0.8, 0]); } /* v49 a hand on the heart, the other hangs */,
  solemn: (r, w, t, a) => { add(r, B.chest, -0.03, 0, 0, w); add(r, B.head, 0.09, 0, 0, w); } /* v49 he stands straight, both arms hanging */,
  pray: (r, w, t, a) => { add(r, B.chest, 0.07, 0, 0, w); add(r, B.head, 0.33, 0, 0, w); reach(r, 'L', 'c', [0.026, 1.24, 0.2], w * a, [0.7, -1, 0]); reach(r, 'R', 'c', [-0.022, 1.245, 0.21], w * a, [0.7, -1, 0]); },
  awe: (r, w, t, a) => { add(r, B.chest, -0.1, 0, 0, w); add(r, B.head, -0.28, 0, 0, w); both(r, 'c', [0.2, 1.05, 0.2], w * a * 0.75); },
  whisper: (r, w, t, a) => { add(r, B.chest, 0.12, 0, 0, w); add(r, B.head, 0.08, 0, -0.1, w); reach(r, 'R', 'h', [-0.09, 1.49, 0.17], w * a * 0.9, [0.5, -1, 0.2]); },
  cold: (r, w, t, a, q) => { const tr = Math.sin(t * 38 + q) * 0.015; add(r, B.chest, 0.17 + tr, 0, 0, w); add(r, B.head, 0.14, 0, 0, w); r.off[1] -= 0.012 * w; legs(r, 0.17, 0.33, w); reach(r, 'L', 'c', [-0.09, 1.19, 0.18], w * a, [0.8, -1, 0.1]); reach(r, 'R', 'c', [0.08, 1.24, 0.2], w * a, [0.8, -1, 0.1]); },
  laugh: (r, w, t, a, q) => { hop0.laugh(r, w, t, 0, q); reach(r, 'L', 'c', [0.0, 1.09, 0.19], w * a, [1, -0.7, -0.1]); reach(r, 'R', 'c', [-0.24, 1.08, 0.2], w * a * 0.8); },
  surprise: (r, w, t, a, q) => { hop0.surprise(r, w, t, 0, q); reach(r, 'L', 'h', [0.1, 1.475, 0.13], w * a, [0.6, -1, 0.2]); reach(r, 'R', 'h', [-0.1, 1.485, 0.13], w * a, [0.6, -1, 0.2]); },
  startle: (r, w, t, a, q) => { hop0.startle(r, w, t, 0, q); both(r, 'c', [0.29, 1.3, 0.24], w * a); },
  think: (r, w, t, a, q) => { add(r, B.head, 0.08, 0, 0.1 + Math.sin(t * 0.8 + q) * 0.04, w); add(r, B.chest, 0.04, 0, 0, w); reach(r, 'L', 'c', [-0.08, 1.13, 0.19], w * a, [1, -0.8, 0.1]); reach(r, 'R', 'h', [-0.045, 1.405, 0.165], w * a, [0.35, -1, 0.35]); } });

// =================================================================== 5. 끌려오는 손목과 고개: 큰 뼈가 먼저, 끝은 나중에
const FASTACT = /swing|thrust|sling|shoot|dodge|guard|cast/i;
M.drag = function (rig, st, dt) { const r = rig.rot, z = rig.dg || (rig.dg = { l: new Float32Array(5), v: new Float32Array(5), on: 0 }), src = [r[B.uArmL * 3] + r[B.fArmL * 3], r[B.uArmR * 3] + r[B.fArmR * 3], r[B.chest * 3] + r[B.pelvis * 3], r[B.chest * 3 + 1] + r[B.pelvis * 3 + 1], r[B.chest * 3 + 2] + r[B.pelvis * 3 + 2]];
  const y = 1 - Math.exp(-dt * 11), off = !z.on || FASTACT.test(st.act || ''); z.on = 1; for (let i = 0; i < 5; i++) { if (Math.abs(src[i] - z.l[i]) > 2) z.l[i] = src[i]; else z.l[i] += (src[i] - z.l[i]) * y; z.v[i] = clamp(z.l[i] - src[i], -0.6, 0.6); }
  z.w = (z.w === undefined ? 1 : z.w) + ((off ? 0 : 1) - (z.w === undefined ? 1 : z.w)) * Math.min(1, dt * 9); const sm = z.sm || (z.sm = new Float32Array(5)); for (let i = 0; i < 5; i++) { sm[i] += clamp(z.v[i] * z.w - sm[i], -dt * 6, dt * 6); z.v[i] = sm[i]; } /* v37 a wrist follows, it never flicks */
  r[B.handL * 3] += z.v[0] * 0.8; r[B.handR * 3] += z.v[1] * 0.8; r[B.head * 3] += clamp(z.v[2] * 0.35, -0.12, 0.12); r[B.head * 3 + 1] += clamp(z.v[3] * 0.4, -0.2, 0.2); r[B.head * 3 + 2] += clamp(z.v[4] * 0.35, -0.1, 0.1); };
})(window.G = window.G || {});
