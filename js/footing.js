/* 약속의 길 — 발이 땅을 디뎌요 (footing.js)
   서거나 그 자리에서 돌 때 발이 얼음 위처럼 미끄러졌어요: 몸이 멈추는 동안 두 다리가 쉬는 자세로 곧장 펴지면서 디딘 발까지 끌려갔어요.
   · 디딘 발은 그 자리에 그대로 있고, 몸이 그 발에서 너무 멀어지거나 돌아서면 발을 들어 한 걸음씩 옮겨 디뎌요 (한 번에 한 발)
   · 첫걸음에는 몸이 먼저 앞으로 실리고, 설 때는 살짝 뒤로 버텨요
   요셉에게만, 놀이 중에만 (컷신과 일하는 몸짓은 건드리지 않아요). 숫자는 아래 N 한 곳에.  끄기: ?feel=0 */
'use strict';
(function (G) {
const Game = G.Game, C = G.Continuity, H = G.Human, B = G.HBI; if (!Game || !C || !C.end || !H || !H.plant || !B || /[?&]feel=0\b/.test(location.search)) return;
const N = { inV: 1.25, outV: 1.5, far: 0.1, yaw: 0.2, dur: 0.25, quick: 0.13, lift: 0.075, twist: 0.8, reach: 0.5, in: 16, out: 0.15, lean: 0.016, leanMax: 0.17, back: 0.07 };
const F = G.Footing = { N, w: 0, v: 0, go: -1, both: false, lean: 0, steps: 0 }, { sin, cos, hypot, abs, min, max, PI } = Math, { clamp, lerp, angDiff } = G;
const ease = k => k * k * (3 - 2 * k), L = [0, 1].map(() => ({ x: 0, y: 0, z: 0, a: 0, t: -1, d: 0.2, fx: 0, fz: 0, fa: 0, lift: 0, w: 0 }));
const ready = (p, st) => Game.mode === 'play' && !Game.cineOn && p.grounded && !p.ride && !p.swim && !p.climb && !p.board && !p.act && !p.emote && !p.cpose && !p.downed && !p.sleeping && !p.knock && !p.roll && !p.stag && !(p.dodgeT > 0) && !(p.landT > 0) && !p.jumpLoad && !st.flight && !st.act && !st.crouch && !st.sit && !st.sleep && !st.ride && !st.air && !p.atk;
let v0 = 0;
const end0 = C.end; C.end = function (p, st, dt) { const rig = p.rig, ok = ready(p, st) && dt > 0, v = hypot(p.vx || 0, p.vz || 0), d = clamp(dt || 0, 0.001, 0.067);
  /* 몸이 먼저 실려요 */
  { const acc = clamp((v - v0) / d, -16, 16); v0 = v; const want = ok ? (acc > 0 ? min(N.leanMax, acc * N.lean) : max(-N.back, acc * N.lean * 0.45)) : 0; F.lean += (want - F.lean) * -Math.expm1(-d * (abs(want) > abs(F.lean) ? 20 : ok ? 6 : 12)); if (abs(F.lean) > 0.002 && !Game.cineOn && !p.ride && !p.swim && !p.climb) { rig.rot[B.chest * 3] += F.lean; rig.rot[B.pelvis * 3] += F.lean * 0.35; rig.rot[B.thighL * 3] -= F.lean * 0.35; rig.rot[B.thighR * 3] -= F.lean * 0.35; rig.rot[B.head * 3] -= F.lean * 0.7; } }
  const r = end0.apply(this, arguments);
  try { place(p, st, rig, ok, v, d); } catch (e) { if (!F.err) { F.err = 1; console.error('footing', e); } F.w = 0; } return r; };
function place(p, st, rig, ok, v, dt) { const near = rig.flow && rig.continuous, I = Game.INPUT || {}, push = hypot(I.mx || 0, I.my || 0) > 0.25, rising = v > F.v + 0.02 || push && v > 0.5, turn = abs(rig.flow ? rig.flow.spin : 0) > 1.5, hold = ok && near && (F.w > 0.02 ? v < (rising && !turn ? 0.3 : N.outV) : v < N.inV && !rising && (!push || turn));
  F.v = v; if (!near || !ok && (F.w < 0.02 || Game.cineOn || Game.mode !== 'play' || p.ride || p.swim || p.climb || p.board || p.downed)) { F.w = L[0].w = L[1].w = 0; return; } const fresh = F.w < 0.02 && hold; if (!hold && F.w < 0.02) { F.w = L[0].w = L[1].w = 0; return; }
  const f = st.face, s = sin(f), c = cos(f), feet = [B.footL, B.footR], A = [];
  for (let i = 0; i < 2; i++) { const q = H.frameOf(rig, feet[i]).p; A.push([p.x + q[0] * c + q[2] * s, q[1], p.z - q[0] * s + q[2] * c, q]); }
  const rest = rig.def[B.footL][3];
  if (fresh) F.go = -1; if (fresh) for (let i = 0; i < 2; i++) { const l = L[i], a = A[i], up = a[1] - rest; l.x = a[0]; l.z = a[2]; l.a = f; l.lift = 0; if (up > 0.045) { l.t = 0; l.d = N.dur * 0.7; l.fx = a[0]; l.fz = a[2]; l.fa = f; l.up = up; } else { l.t = -1; l.up = 0; } }
  const vx = p.vx || 0, vz = p.vz || 0, err = i => { const l = L[i], a = A[i]; return hypot(a[0] - l.x, a[2] - l.z) + N.yaw * abs(angDiff(l.a, f)); };
  /* 걸음이 시작되면 더 멀리 남은 발부터 들어 걸음에 넘기고, 다른 발은 그동안 디디고 있어요 */
  { const a = err(0), b = err(1); if (hold) F.go = -1; else if (!ok) F.both = true, F.go = 0; /* (다른 몸짓이 시작되면 두 발을 짧게 넘겨줘요) */ else if (!(F.go >= 0)) F.both = !turn, F.go = L[0].t >= 0 ? 0 : L[1].t >= 0 ? 1 : a > b ? 0 : 1; for (let i = 0; i < 2; i++) { const l = L[i]; if (hold) l.w += (1 - l.w) * -Math.expm1(-dt * (fresh ? 1e3 : N.in)); else if (F.both) l.w *= Math.exp(-dt * min(20, 4 / (0.05 + hypot(A[i][0] - l.x, A[i][2] - l.z)))), l.w = l.w < 0.03 ? 0 : l.w; else if (i === F.go || L[F.go].w < 0.35) l.w = max(0, l.w - dt / N.out); } F.w = max(L[0].w, L[1].w); }
  if (hold && L[0].t < 0 && L[1].t < 0) { const a = err(0), b = err(1), i = a > b ? 0 : 1, e = max(a, b); if (e > N.far) { const l = L[i]; l.t = 0; l.d = max(N.quick, N.dur - 0.22 * (e - N.far)); l.fx = l.x; l.fz = l.z; l.fa = l.a; l.up = 0; F.steps++; } }
  for (let i = 0; i < 2; i++) { const l = L[i], a = A[i], R = i, th = R ? B.thighR : B.thighL, sh = R ? B.shinR : B.shinL, ft = feet[i];
    if (l.t >= 0) { l.t += dt; const u = min(1, l.t / l.d), k = ease(u), left = max(0, l.d - l.t); l.x = lerp(l.fx, a[0] + vx * left * 0.8, k); l.z = lerp(l.fz, a[2] + vz * left * 0.8, k); l.a = l.fa + angDiff(l.fa, f) * k; l.lift = (l.up || 0) * (1 - k) + N.lift * sin(PI * u) * min(1, 0.35 + hypot(a[0] - l.fx, a[2] - l.fz) * 2.5 + abs(angDiff(l.fa, f))); if (u >= 1) { l.t = -1; l.lift = 0; if (Game.stepSound) Game.stepSound(i); } }
    else { const tw = angDiff(f, l.a); if (abs(tw) > N.twist) l.a = f + clamp(tw, -N.twist, N.twist); const D = hypot(a[0] - l.x, a[2] - l.z); if (D > N.reach) { const k = N.reach / D; l.x = a[0] + (l.x - a[0]) * k; l.z = a[2] + (l.z - a[2]) * k; } }
    if (!p.grounded) { l.x += (p.vx || 0) * dt; l.z += (p.vz || 0) * dt; l.t = -1; l.lift = 0; } /* (뛰어오르면 발은 몸과 함께 떠나요) */
    if (!hold && !F.both && l.t < 0) l.lift = 0.3 * l.w * (1 - l.w) * min(1, err(i) * 4);
    const w = ease(l.w); if (w < 0.01) continue; const dx = l.x - p.x, dz = l.z - p.z, tw = angDiff(f, l.a), y = ground(rig, i, rest) + l.lift, T = [dx * c - dz * s, y, dx * s + dz * c], r = rig.rot, pole = [(R ? -0.14 : 0.14) + sin(tw) * 0.6, 0, 1];
    H.plant(rig, R ? 'R' : 'L', T, w, pole); const sum = r[B.pelvis * 3] + r[th * 3] + r[sh * 3]; r[ft * 3] = lerp(r[ft * 3], -sum + (l.t >= 0 ? 0.4 * sin(PI * min(1, l.t / l.d)) : 0), w); r[ft * 3 + 1] = lerp(r[ft * 3 + 1], tw * 0.8 - r[th * 3 + 1] * 0.5, w); } }
/* 비탈: 발목 높이는 땅에 맞춘 그대로 (들린 발만 바닥으로 내려요) */
const ground = (rig, i, rest) => { const k = rig.ik ? (i ? rig.ik.r : rig.ik.l) * (rig.ik.w || 0) : 0; return rest + k; };
})(window.G);
