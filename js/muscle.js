/* 약속의 길 — v37 근육 (muscle.js)
   재어 보니(60프레임) 사람들이 「휙휙」 바뀐 까닭은 넷이었다: 손이 직선으로 어깨를 뚫고 지나가 팔꿈치가 뒤집혔고(한 프레임에 120°),
   딴짓·말·듣기 자세가 이어 붙이기 없이 갈렸고, 모든 이음이 첫 프레임부터 최고 속도였고, 몸도 순간에 돌았다.
   여기서는 관절마다 힘이 붙었다가 풀린다:
   · 자세가 끊기면(이름이 바뀌었든 아니든) 그 관절만, 보이던 자세와 속도에서 새 자세로 5차 곡선(가속 0 → 0)으로 옮겨 간다.
   · 큰 뼈가 먼저, 끝이 나중에 닿는다. 멀리 움직일수록 오래 걸린다. 지친 사람과 노인은 느리고, 성난 사람은 빠르다.
   · 팔이 움직이면 몸통이 받친다. 몸을 돌릴 때도 힘이 붙고 풀린다.
   · 화면이 바뀌는 순간(컷)이나 자리를 옮긴 순간에는 잇지 않고 새 자세로 시작한다.
   ?muscle=0 이면 끈다. */
'use strict';
(function (G) {
const M = G.Motion, H = G.Human; if (!M || !M._ || !H || /[?&]muscle=0/.test(location.search)) return;
const { B } = M._, PI = Math.PI, clamp = (x, a, b) => x < a ? a : x > b ? b : x, X = M.Muscle = { n: 0 };
const NJ = 19, SKIP = j => j >= 14 && j <= 16;
/* seconds for about a 50° move · how big a one-frame step counts as a break (radians at 60 fps) */
const TB = new Float32Array(NJ).fill(0.4), BR = new Float32Array(NJ).fill(0.075);
const tb = (n, t, b) => { TB[B[n]] = t; if (b) BR[B[n]] = b; };
tb('pelvis', 0.44, 0.05); tb('chest', 0.4, 0.05); tb('head', 0.4, 0.06); tb('uArmL', 0.42); tb('uArmR', 0.42); tb('fArmL', 0.48); tb('fArmR', 0.48); tb('handL', 0.54, 0.12); tb('handR', 0.54, 0.12);
tb('thighL', 0.38, 0.1); tb('thighR', 0.38, 0.1); tb('shinL', 0.4, 0.14); tb('shinR', 0.4, 0.14); tb('footL', 0.36, 0.3); tb('footR', 0.36, 0.3);
const LOW = /^(sleep|sit|kneel|ride|lie|prostrate|fallen|sitHug|sitg|kneelRest|kneelPray|beg|weep|pray|tearClothes|gather|pick|squat|plant|water|mourn|harvest|dig|skin)/;
const FAST = /^(knock|stagger|swing|thrust|shoot|sling|cast|dodge|hit)/, WORK = /^(gather|harvest|pick|plant|water|dig|squat|hoe|reap|skin)$/;
const SLOWF = { sad: 1.3, weary: 1.4, tired: 1.4, tender: 1.2, pray: 1.25, solemn: 1.25, calm: 1.1, cry: 1.15, angry: 0.8, shout: 0.75, urgent: 0.75, startle: 0.42, surprise: 0.5, fear: 0.7, laugh: 0.8 };
const LEG = new Uint8Array(NJ); for (const n of ['thighL', 'thighR', 'shinL', 'shinR', 'footL', 'footR']) LEG[B[n]] = 1; // (a walking leg is already moved by the gait and held by legCap)
const ARM = new Uint8Array(NJ); for (const n of ['uArmL', 'uArmR', 'fArmL', 'fArmR', 'handL', 'handR']) ARM[B[n]] = 1;
const cutRun = st => !!st.air || st.landT > 0;
const keyOf = st => st.sleep ? 'sleep' : st.ride ? 'ride' : st.kneel ? 'kneel' : st.sit ? 'sit' : st.act || 'loco';

const QA = new Float64Array(9), QC = new Float64Array(9), QM = new Float64Array(9), V = [0, 0, 0];
/* the turn that takes pose q (at o) to pose p, as an axis times an angle */
function rv(p, q, o, out) { if (p[o] === q[o] && p[o + 1] === q[o + 1] && p[o + 2] === q[o + 2]) { out[0] = out[1] = out[2] = 0; return 0; }
  const A = H.eul(QA, p[o], p[o + 1], p[o + 2]), C = H.eul(QC, q[o], q[o + 1], q[o + 2]), m = QM; for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) m[i * 3 + j] = A[i * 3] * C[j * 3] + A[i * 3 + 1] * C[j * 3 + 1] + A[i * 3 + 2] * C[j * 3 + 2];
  const x = m[7] - m[5], y = m[2] - m[6], z = m[3] - m[1], s = Math.hypot(x, y, z) / 2, c = clamp((m[0] + m[4] + m[8] - 1) / 2, -1, 1), th = Math.atan2(s, c); if (s < 1e-6) {
    out[0]=out[1]=out[2]=0;
    if(c>=0)return 0;
    // At a half turn the skew vanishes. Recover the real axis from R+I,
    // starting from the largest diagonal so division is well conditioned.
    const a=m[0]>=m[4]&&m[0]>=m[8]?0:m[4]>=m[8]?1:2;
    const b=(a+1)%3,d=(a+2)%3;
    out[a]=Math.sqrt((1+m[a*4])*.5);
    out[b]=(m[a*3+b]+m[b*3+a])/(4*out[a]);
    out[d]=(m[a*3+d]+m[d*3+a])/(4*out[a]);
    const k=(x*out[0]+y*out[1]+z*out[2]<0?-th:th)/Math.hypot(out[0],out[1],out[2]);
    out[0]*=k;out[1]*=k;out[2]*=k;
    return th;
  }
  const k = th / (2 * s); out[0] = x * k; out[1] = y * k; out[2] = z * k; return th; }
const LA = new Float64Array(3), LB = new Float64Array(3); const legRv = (r, o, z, q, out) => { for (let i = 0; i < 3; i++) { LA[i] = r[o + i]; LB[i] = z[q + i]; } return rv(LA, LB, 0, out); };
function turn(r, ref, o, x, y, z) { const th = Math.hypot(x, y, z); if (th < 1e-5) return; const c = Math.cos(th), s = Math.sin(th), k = 1 - c; x /= th; y /= th; z /= th;
  QA[0] = c + x * x * k; QA[1] = x * y * k - z * s; QA[2] = x * z * k + y * s; QA[3] = y * x * k + z * s; QA[4] = c + y * y * k; QA[5] = y * z * k - x * s; QA[6] = z * x * k - y * s; QA[7] = z * y * k + x * s; QA[8] = c + z * z * k;
  const a = H.angles(H.mul(QA, H.eul(QC, r[o], r[o + 1], r[o + 2]), QM), ref[o], ref[o + 1], ref[o + 2]); r[o] = a[0]; r[o + 1] = a[1]; r[o + 2] = a[2]; }

X.delta=rv;
X.rotate=turn;
/* a camera that jumped more than a stride in one frame is a cut */
let cutF = -9, fr = 0, lt = -1; const CP = [0, 0, 0];
function clock() { const g = G.Game, C = g && g.CAM; if (!C) return; const q = C.x + C.y * 3.1 + C.z * 7.7 + C.tx * 0.3; if (q === lt) return; lt = q; fr++; if (Math.hypot(C.x - CP[0], C.y - CP[1], C.z - CP[2]) > 1.1) cutF = fr; CP[0] = C.x; CP[1] = C.y; CP[2] = C.z; }
X.justCut = () => fr - cutF <= 2;

const mk = (n, t) => ({ t, on: false, key: '', air: false, mode: '', prev: new Float32Array(n), vel: new Float32Array(n), raw: new Float32Array(n), rvel: new Float32Array(n), x: new Float32Array(n), v: new Float32Array(n), T: new Float32Array(NJ + 1), u: new Float32Array(NJ + 1).fill(9),
  po: [0, 0, 0], pv: [0, 0, 0], ro: [0, 0, 0], ox: [0, 0, 0], ov: [0, 0, 0] });
/* position x and speed v come to rest at 0 after T, starting and ending without a jerk of force (x¨ = 0 at both ends) */
const quint = (x, v, T, u) => { const s = u / T, s3 = s * s * s, vt = v * T; return x * (1 + s3 * (-10 + s * (15 - 6 * s))) + vt * (s + s3 * (-6 + s * (8 - 3 * s))); };

/* w1 the stroke of a tool (axe, mallet, hoe, pestle) is quick on purpose. Taken for a break in the pose it was smoothed away: the block had split and
   the peg was in while the tool still hung at head height. So a stroke keeps its own time from the first lift to the end. */
const TOOLACT = { chop: 0.34, hoe: 0.40, mine: 0.34 }; /* (from where the blow falls; the lift before it is smoothed like any other move) */
const blow = st => { const a = st.act || ''; if (TOOLACT[a]) return st.actT > TOOLACT[a] && st.actT < 0.94; if (!/^labor/.test(a)) return false; const q = G.Labor && G.Labor.on && G.Labor.q, h = q && q.K && q.K.hit; if (!h || !(q.c > 1)) return false; return true; };
M.blow = blow;
M.inertialize = function (rig, st, t, choreo) {
  const n = rig.n * 3, z = rig.mz || (rig.mz = mk(n, t)), r = rig.rot, nj = Math.min(NJ, rig.n); let dt = t - z.t; z.t = t; if (!(dt > 0)) dt = 1 / 60; else if (dt > 0.25) dt = 0.25; clock();
  const key = keyOf(st), lm = rig.lm || {}, mode = lm.mode || '', far = dt > 0.026 ? dt * 60 : 1;
  if (!z.jf) z.jf = new Uint8Array(NJ);
  const cut = !z.on || (!rig.continuous && (rig.cut || (key !== z.key && fr-cutF<=2 && G.Game?.cineOn))); rig.cut = 0; z.fresh = cut;
  // The shared sit/rise curve already starts at the last displayed pose.
  // Filtering each joint again breaks the timing between hips and knees.
  if (cut || choreo && rig.pt && rig.pt.daily) { z.on = true; z.u.fill(9); z.vel.fill(0); z.rvel.fill(0); z.prev.set(r.subarray(0, n)); z.raw.set(z.prev); for (let c = 0; c < 3; c++) { z.po[c] = z.ro[c] = rig.off[c]; z.pv[c] = 0; } }
  else {
    // --- how much time this body gives a move
    let all = 0, legs = 0; const from = z.key, cb = FAST.test(key) || FAST.test(from), rise = key !== from && WORK.test(from) && !WORK.test(key);
    if (key !== from) { all = cb ? 0.36 : LOW.test(key) || LOW.test(from) ? (choreo ? 1.0 : 1.45) : 1; if (rise) all = 1.5; if (/^(sleep|lie)$/.test(key) && from === 'sitg' || key === 'sitg' && /^(sleep|lie)$/.test(from)) all = 3; if (choreo && !cb) all = 0.9; }
    // A leap carries the velocity of the last displayed stride into its own
    // curve. Do not launch another correction at takeoff, braking or contact.
    else if (st.flight) { if (!z.air && st.air) z.u.fill(9); }
    else if (!!st.air !== z.air) all = st.air ? 0.4 : 0.5;
    else if (mode !== z.mode && mode && z.mode) legs = mode === 'stop' ? 0.7 : mode === 'turn' ? 0.6 : mode === 'move' && (z.mode === 'rest' || G.Recorded && G.Recorded.on) ? 0.62 : 0;
    const bd = rig.body || {}, who = cb ? 1 : (bd.old ? 1.22 : bd.kid ? 0.86 : 1) * (st.emo && SLOWF[st.emo] || 1), inFight = FAST.test(key);
    // The leap curve is continuous through the apex and ground contact.
    // Restarting the correction at each reversal kept the arms behind the
    // body until the legs had already straightened. Entry still blends.
    const own = !!st.flight || !!st.ladder || key === z.key && (/^(dodge|stagger|knock|getOn)$/.test(st.act || '') || !!(G.Swift && !G.Swift.off) && /^(swing|thrust)/.test(st.act || '') || blow(st)); /* v54 the snap of a blow is meant */ /* v52 a tumble keeps its own time: smoothed twice, his hips stayed in the air */
    for (let j = 0; j < nj; j++) { if (SKIP(j)) continue; const o = j * 3, a = rv(r, z.raw, o, V), br = BR[j] * far, ex = Math.hypot(V[0] - z.rvel[o] * dt, V[1] - z.rvel[o + 1] * dt, V[2] - z.rvel[o + 2] * dt);
      const jump = !own && !(LEG[j] && key === 'loco' && from === 'loco' && mode === 'move' && z.mode === 'move' && !cutRun(st)) && !z.jf[j] && a > br && ex > Math.max(br * 0.8, a * 0.5) && !(inFight && a < 0.45); let k = all || legs || (jump ? 1 : 0);
      z.jf[j] = jump && ARM[j] ? 1 : 0; /* v60 arms only (feet and trunk want the soft way): the frame after a break only tells how fast the new pose moves; judged at once, a quick arm was a new break in every frame, and it hung in the air and then shot after */
      if (jump) { V[0] = V[1] = V[2] = 0; } else { z.rvel[o] = V[0] / dt; z.rvel[o + 1] = V[1] / dt; z.rvel[o + 2] = V[2] / dt; } if (all) z.rvel[o] = z.rvel[o + 1] = z.rvel[o + 2] = 0;
      if (k) { const d = rv(z.prev, r, o, V); if (d > 0.012) { z.x[o] = V[0]; z.x[o + 1] = V[1]; z.x[o + 2] = V[2]; const vm = cb ? 14 : 8; let vx = rise ? 0 : z.vel[o], vy = rise ? 0 : z.vel[o + 1], vz = rise ? 0 : z.vel[o + 2]; const l = Math.hypot(vx, vy, vz); if (l > vm) { vx *= vm / l; vy *= vm / l; vz *= vm / l; }
        let T = TB[j] * k * who * (0.5 + 0.56 * Math.min(2, d / 0.9)); T = Math.max(cb ? 0.1 : 0.16, T); const cl = -(vx * V[0] + vy * V[1] + vz * V[2]) / d; if (cl > 0) T = Math.max(0.09, Math.min(T, 5 * d / cl)); // (already on its way: no overshoot)
        z.v[o] = vx; z.v[o + 1] = vy; z.v[o + 2] = vz; z.T[j] = T; z.u[j] = 0; } else z.u[j] = 9; } }
    { let d = 0; for (let c = 0; c < 3; c++) d = Math.max(d, Math.abs(rig.off[c] - z.ro[c])); if (all || legs || d > 0.03 * far && !own) { let m = 0; for (let c = 0; c < 3; c++) { z.ox[c] = z.po[c] - rig.off[c]; z.ov[c] = rise ? 0 : clamp(z.pv[c], -4, 4); m = Math.max(m, Math.abs(z.ox[c])); } if (m > 0.002) { z.T[NJ] = Math.max(cb ? 0.1 : 0.16, 0.42 * (all || legs || 1) * who * (0.55 + Math.min(1.2, m * 1.7))); z.u[NJ] = 0; } } }
    z.raw.set(r.subarray(0, n)); for (let c = 0; c < 3; c++) z.ro[c] = rig.off[c];
    // --- the pose on screen: the new pose and what is left of the way to it
    for (let j = 0; j < nj; j++) { if (z.u[j] >= z.T[j] || z.u[j] > 8) continue; const o = j * 3, u = z.u[j] += dt, T = z.T[j]; if (u >= T) { z.u[j] = 9; continue; } const w0 = r[o]; turn(r, z.prev, o, quint(z.x[o], z.v[o], T, u), quint(z.x[o + 1], z.v[o + 1], T, u), quint(z.x[o + 2], z.v[o + 2], T, u));
      if (j === B.shinL || j === B.shinR) r[o] = Math.max(r[o], Math.min(w0, 0.03)); /* a knee never bends forwards, however much swing the leg carried */ }
    if (z.u[NJ] < z.T[NJ]) { const u = z.u[NJ] += dt, T = z.T[NJ]; if (u >= T) z.u[NJ] = 9; else for (let c = 0; c < 3; c++) rig.off[c] += quint(z.ox[c], z.ov[c], T, u); }
    for (let j = 0; j < nj; j++) { if (SKIP(j)) continue; const o = j * 3; rv(r, z.prev, o, V); z.vel[o] = V[0] / dt; z.vel[o + 1] = V[1] / dt; z.vel[o + 2] = V[2] / dt; } for (let c = 0; c < 3; c++) { z.pv[c] = (rig.off[c] - z.po[c]) / dt; z.po[c] = rig.off[c]; }
    z.prev.set(r.subarray(0, n));
  }
  z.key = key; z.air = !!st.air; z.mode = mode; (rig.shown || (rig.shown = new Float32Array(n))).set(z.prev); const so = rig.shownO || (rig.shownO = [0, 0, 0]); so[0] = rig.off[0]; so[1] = rig.off[1]; so[2] = rig.off[2];
  brace(rig, st, dt, z, cut);
};
/* 받침: an arm does not move alone. The trunk turns with the arm that goes forward, leans away from a raised one, and gives as the arm speeds up; the head stays level */
function brace(rig, st, dt, z, cut) { if (rig.n < 17) return; const b = z.b || (z.b = [0, 0, 0, 0, 0, 0]), r = rig.rot, L = B.uArmL * 3, R = B.uArmR * 3; let y = 0, l = 0, p = 0;
  if (!/^(sleep|lie|fallen|prostrate|climb|ride|getOn|swing|thrust|sling|shoot|dodge)/.test(z.key) && !st.swim) { const sp = clamp(1 - (st.speed || 0) / 2, 0, 1), f = a => clamp(-a, -0.6, 1.8); y = (f(r[R]) - f(r[L])) * 0.055 * sp; l = (clamp(r[L + 2], -0.3, 1.6) + clamp(r[R + 2], -1.6, 0.3)) * -0.05 * sp; p = clamp((z.vel[L] + z.vel[R]) * 0.011, -0.07, 0.07) * sp; }
  const T = [y, l, p], w = 7.5, e = Math.exp(-w * dt); for (let i = 0; i < 3; i++) { if (cut) { b[i] = T[i]; b[i + 3] = 0; } const d = b[i] - T[i], j = b[i + 3] + w * d; b[i] = T[i] + (d + j * dt) * e; b[i + 3] = (b[i + 3] - w * j * dt) * e; }
  const c = B.chest * 3, h = B.head * 3; r[c + 1] += b[0]; r[c + 2] += b[1]; r[c] += b[2]; r[h + 1] -= b[0] * 0.8; r[h + 2] -= b[1] * 0.8; r[h] -= b[2] * 0.6; }

/* 다리: no knee swings faster than a man's can (thigh 13, shin 17 rad/s) */
M.legCap = function (rig, st, dt) { const z = rig.lc && rig.lc.length === 13 ? rig.lc : (rig.lc = new Float32Array(13)), r = rig.rot, J = [B.thighL, B.thighR, B.shinL, B.shinR], free = !z[12] || rig.mz && rig.mz.fresh || st.landT > 0 || st.ride || st.swim || FAST.test(st.act || ''); z[12] = 1;
  /* v51 the whole turn is measured, not its first angle alone: past a right angle the same thigh can be written two ways, and he kicked the air as he rose from his knees */
  for (let i = 0; i < 4; i++) { const o = J[i] * 3, q = i * 3, m = (i < 2 ? 13 : 17) * dt; if (!free) { const d = legRv(r, o, z, q, V); if (d > m) { const k = m / d, x = V[0] * k, y = V[1] * k, w = V[2] * k; r[o] = z[q]; r[o + 1] = z[q + 1]; r[o + 2] = z[q + 2]; turn(r, r, o, x, y, w); } } z[q] = r[o]; z[q + 1] = r[o + 1]; z[q + 2] = r[o + 2]; } };

/* 몸 돌리기: the feet have to carry a turn, so it gathers speed and lets go of it */
X.face = function (q, f0, dt, top, acc) { const g = G.Game; if (!(dt > 0)) return; const d = Math.atan2(Math.sin(q.face - f0), Math.cos(q.face - f0)); let v = q._fv || 0; const w = d / dt, up = Math.abs(w) > Math.abs(v) && w * v >= 0; v += clamp(w - v, -(up ? acc : acc * 2.6) * dt, (up ? acc : acc * 2.6) * dt); v = clamp(v, -top, top); if (Math.abs(d) < 1e-4 && Math.abs(v) < 0.05) v = 0; q._fv = v; q.face = f0 + v * dt; };
})(window.G = window.G || {});
