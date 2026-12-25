/* 약속의 길 — v52 부딪히는 순간 (impact.js)
   때릴 때도 맞을 때도 몸으로 느껴지게.
   · 화면: 맞은 쪽으로 번지는 모션 블러, 힘이 온 쪽 가장자리의 붉은 기운, 카메라가 밀렸다 돌아오며 살짝 기운다 (js/post.js Post.end · js/core.js 의 roll).
   · 소리: 크게 받히면 귀가 잠깐 먹먹해진다 (js/audio.js Au.dull).
   · 몸: 맞으면 비틀거리며 한 발 물러나 버틴다(stagger). 피할 때는 정말로 땅을 구른다(dodge), 방향을 안 주면 뒤로 뛰어 물러선다.
   G.Impact.hit({ x, y, z, dx, dz, k, me }) — k: 세기 0.3 .. 1.4 · me: 요셉이 맞음. ?impact=0 이면 화면 연출만 끈다. */
'use strict';
(function (G) {
const Game = G.Game, C = G.Combat, H = G.Human, M = G.Motion, R = G.R; if (!Game || !C || !H || !M || !R) return;
const { B, set, sst } = M._, P = Game.P, PI = Math.PI, sin = Math.sin, cos = Math.cos, hyp = Math.hypot, lerp = (a, b, k) => a + (b - a) * k, clamp = (v, a, b) => v < a ? a : v > b ? b : v, wrap = a => Math.atan2(sin(a), cos(a));
const OFF = /[?&]impact=0\b/.test(location.search), sfx = (n, o) => G.Audio && G.Audio.sfx(n, o);
const I = G.Impact = { roll: 0, rad: 0, dir: 0, red: 0, cx: 0.5, cy: 0.45, vx: 0, vy: 0, on: 0 };
const K = { x: 0, z: 0, vx: 0, vz: 0, r: 0, vr: 0, y: 0, vy: 0 };

/* where a point of the world stands in the picture (0..1) */
const SP = [0.5, 0.45]; const onScreen = (x, y, z) => { const m = R.VP; if (!m) return false; const w = m[3] * x + m[7] * y + m[11] * z + m[15]; if (w < 0.1) return false; SP[0] = clamp((m[0] * x + m[4] * y + m[8] * z + m[12]) / w * 0.5 + 0.5, -0.2, 1.2); SP[1] = clamp((m[1] * x + m[5] * y + m[9] * z + m[13]) / w * 0.5 + 0.5, -0.2, 1.2); return true; };
I.hit = o => { if (Game.cineOn) return; const k = clamp(o.k || 0.6, 0.15, 1.4), l = hyp(o.dx || 0, o.dz || 0) || 1, dx = (o.dx || 0) / l, dz = (o.dz || 0) / l, CAM = Game.CAM;
  if (!OFF && onScreen(o.x, o.y, o.z)) { const x = SP[0], y = SP[1]; onScreen(o.x + dx * 0.6, o.y, o.z + dz * 0.6); let vx = SP[0] - x, vy = SP[1] - y; const n = hyp(vx, vy); I.cx = x; I.cy = y; if (n > 0.02) { I.vx = vx / n; I.vy = vy / n; } else { I.vx = I.vy = 0; } /* straight at the eye: it only rushes outward */
    I.rad = Math.max(I.rad, (o.me ? 0.85 : 0.6) * k); I.dir = Math.max(I.dir, (o.me ? 1 : 0.45) * k * clamp(n * 7, 0, 1)); if (o.me) I.red = Math.max(I.red, clamp(0.35 + 0.5 * k, 0, 1)); I.on = 1; }
  /* the camera is pushed the way the blow went, and leans */
  const f = o.me ? 1 : 0.42, yaw = Math.atan2((CAM.lx || 0) - CAM.x, (CAM.lz || 0) - CAM.z), side = dx * cos(yaw) - dz * sin(yaw); K.vx += dx * 5.2 * k * f; K.vz += dz * 5.2 * k * f; K.vy -= 1.6 * k * f; K.vr += (Math.abs(side) > 0.15 ? Math.sign(side) : Math.random() < 0.5 ? 1 : -1) * 1.15 * k * f;
  if (o.me && R.post && !R.post.level) { const el = document.getElementById('hurtFx'); if (el) { el.classList.remove('on'); void el.offsetWidth; el.classList.add('on'); } } };
/* a rush of speed: the dash, the stone leaving the sling */
I.rush = k => { if (OFF || Game.cineOn) return; if (onScreen(P.x, P.y + 1, P.z)) { I.cx = SP[0]; I.cy = SP[1]; } I.rad = Math.max(I.rad, k); I.on = 1; };
I.cam = dt => { const q = Math.min(dt, 0.04), w = 17, z = 0.62; if (Game.cineOn) { K.x = K.z = K.y = K.r = K.vx = K.vz = K.vy = K.vr = 0; I.roll = 0; return; }
  for (const [a, v] of [['x', 'vx'], ['z', 'vz'], ['y', 'vy'], ['r', 'vr']]) { K[v] += (-w * w * K[a] - 2 * z * w * K[v]) * q; K[a] += K[v] * q; if (Math.abs(K[a]) + Math.abs(K[v]) * 0.05 < 0.0004) K[a] = K[v] = 0; }
  const CAM = Game.CAM; CAM.x += K.x; CAM.z += K.z; CAM.y += K.y; CAM.lx += K.x * 0.55; CAM.lz += K.z * 0.55; CAM.ly += K.y * 0.4; I.roll = clamp(K.r, -0.12, 0.12); };
I.fade = dt => { if (!I.on) return; I.rad *= Math.exp(-dt * 7); I.dir *= Math.exp(-dt * 6.5); I.red *= Math.exp(-dt * 3.4); if (I.rad < 0.012) I.rad = 0; if (I.dir < 0.012) I.dir = 0; if (I.red < 0.012) I.red = 0; I.on = I.rad + I.dir + I.red > 0 ? 1 : 0; };

// =================================================================== 지팡이가 지나간 자리
const FX = G.FX; let pt = null; I.tip = (m, atk) => { const p = atk ? atk.t / atk.dur : 1; if (!atk || p < 0.16 || p > 0.72) { pt = null; return; } const L = 0.92, T = [m[12] + m[4] * L, m[13] + m[5] * L, m[14] + m[6] * L]; if (pt) { const d = hyp(T[0] - pt[0], T[1] - pt[1], T[2] - pt[2]); if (d > 0.05 && d < 2) { const n = Math.min(9, Math.ceil(d / 0.075)), a = clamp(d * 0.55, 0.05, 0.17) * (atk.fin ? 1.3 : 1); for (let i = 1; i <= n; i++) for (let j = 0; j < 5; j++) { const s = i / n, q = 1.02 - j * 0.13; if (FX.list.length < FX.max - 80) FX.list.push({ x: lerp(m[12], lerp(pt[0], T[0], s), q), y: lerp(m[13], lerp(pt[1], T[1], s), q), z: lerp(m[14], lerp(pt[2], T[2], s), q), vx: 0, vy: 0, vz: 0, life: 0.17 - j * 0.015, t: 0, size: 0.17 - j * 0.012, c: [1, 0.97, 0.88], g: 0, a: a * (1 - j * 0.17), drag: 0 }); } } } pt = T; };

/* the overhead blow is struck with both hands: the left finds the shaft below the right one (same turn of the shaft as placeStaff in js/game.js) */
{ const u = M.POSES.swingStaff3, ea = x => { const t = clamp(x, 0, 1); return t * t * (3 - 2 * t); }; if (u) M.POSES.swingStaff3 = Object.assign((rig, p, t, st) => { u(rig, p, t, st); const A = P.atk; if (rig !== P.rig || !A || !A.fin || !(st && st.staff)) return; const hit = A.hit / A.dur, wind = ea(p / 0.29), rec = 1 - ea((p - 0.67) / 0.33), turn = ea((p - 0.29) / (hit - 0.29)), drop = ea((p - 0.38) / 0.17), yaw = 1.5 * wind * (1 - turn) * rec, pit = lerp(0.05, lerp(-1.02, 2.19, drop), wind * rec), k = ea(p / 0.2) * (1 - ea((p - 0.72) / 0.2)); if (k < 0.01) return;
    const h = H.frameOf(rig, B.handR).p, d = [sin(yaw) * sin(pit), cos(pit), cos(yaw) * sin(pit)], L = -0.3; H.reach(rig, 'L', 'w', [h[0] + d[0] * L, h[1] + d[1] * L, h[2] + d[2] * L], k * 0.96, [0.7, -0.8, 0.1]); }, u); }

// =================================================================== 비틀거리기
const SD = 0.66; I.stagger = (dx, dz, k) => { if (P.knock || P.ride || P.swim || P.climb || P.act || P.downed || Game.cineOn) return; const l = hyp(dx, dz) || 1; dx /= l; dz /= l; const fw = dx * sin(P.face) + dz * cos(P.face), sd = dx * cos(P.face) - dz * sin(P.face); if (P.emote && G.Acts) G.Acts.stop(); P.stag = { t: 0, k: clamp(k, 0.5, 1.2), fw, sd, foot: Math.abs(sd) > 0.3 ? (sd > 0 ? 1 : -1) : Math.random() < 0.5 ? 1 : -1 }; };
I.held = () => !!P.stag && P.stag.t < 0.3;
/* foot: +1 the left one steps. body-local: x to his left, z forward */
M.POSES.stagger = Object.assign((rig, p) => { const q = P.stag || { fw: -1, sd: 0, k: 1, foot: 1 }, T = p * SD, k = q.k, y = rig.def[B.footL][3], e = sst(0, 0.07, T) * (1 - sst(0.2, 0.62, T)), c = sst(0.06, 0.2, T) * (1 - sst(0.36, 0.66, T)), fw = q.fw, sd = q.sd;
  rig.off[1] = -0.13 * c * k; rig.off[2] = 0.13 * fw * e * k; rig.off[0] = 0.1 * sd * e * k;
  set(rig, B.pelvis, (fw < 0 ? 0.1 : 0.16) * c * k + 0.1 * fw * e, 0.2 * sd * e, -0.12 * sd * e * k); set(rig, B.chest, (fw < 0 ? -0.1 * e + 0.42 * c : -0.34 * e + 0.38 * c) * k, 0.55 * sd * e * k, -0.24 * sd * e * k); set(rig, B.head, (fw < 0 ? 0.36 * e - 0.3 * c : -0.42 * e) * k, 0.6 * sd * e * k, -0.3 * sd * e);
  /* one arm comes up to shield, the other flies out for balance */
  const g = sst(0.04, 0.16, T) * (1 - sst(0.4, 0.66, T)); for (const [n, s] of [['L', 1], ['R', -1]]) { const up = s === -q.foot ? 1 : 0; set(rig, B['uArm' + n], lerp(0.05, up ? -1.25 : 0.35, g), s * (up ? -0.45 : 0) * g, s * lerp(0.1, up ? 0.12 : 0.8, g)); set(rig, B['fArm' + n], lerp(-0.2, up ? -1.75 : -0.65, g)); }
  const st = sst(0.02, 0.17, T), back = sst(0.36, 0.62, T), lift = 0.11 * sin(PI * clamp(T / 0.17, 0, 1)) + 0.06 * sin(PI * clamp((T - 0.36) / 0.26, 0, 1)), w = st * (1 - back), F = q.foot;
  for (const [n, s] of [['L', 1], ['R', -1]]) { const mv = s === F; H.plant(rig, n, [s * 0.1 + (mv ? 0.26 * sd + s * 0.06 : 0) * w, y + (mv ? lift : 0), (mv ? (fw < 0 ? -0.4 : 0.42) * Math.max(0.35, Math.abs(fw)) : fw < 0 ? 0.06 : -0.06) * w], 1 - sst(0.6, 0.66, T)); }
  rig.faceM = -0.4 * e; }, { up: false });

// =================================================================== 구르기 · 물러서 뛰기
const RD = 0.64, BD = 0.5; { const u = C.dodge; C.dodge = function () { const r = u.apply(this, arguments); if (r) { P.stag = null; P.roll = { t: 0, k: null, side: Math.random() < 0.5 ? 1 : -1 }; I.rush(0.42); } return r; }; }
const TAU = PI * 2; M.POSES.dodge = Object.assign((rig, p, t) => { const q = P.roll || { k: 'roll', side: 1 }, y = rig.def[B.footL][3], hh = rig.def[B.pelvis][3];
  if (q.k === 'hop') { const T = p * BD, up = sin(PI * clamp((T - 0.04) / 0.24, 0, 1)), low = sst(0, 0.08, T) * (1 - sst(0.36, 0.5, T)), ld = sst(0.24, 0.32, T) * (1 - sst(0.36, 0.5, T));
    rig.off[1] = -0.12 * low + 0.14 * up - 0.1 * ld; set(rig, B.pelvis, 0.1 * low + 0.1 * ld, 0, 0); set(rig, B.chest, 0.28 * low + 0.12 * ld, 0, 0); set(rig, B.head, -0.3 * low, 0, 0);
    for (const [n, s] of [['L', 1], ['R', -1]]) { set(rig, B['uArm' + n], -0.55 * low - 0.25 * up, 0, s * (0.12 + 0.5 * up + 0.25 * ld)); set(rig, B['fArm' + n], -0.75 * low - 0.15); const lead = s === q.side; H.plant(rig, n, [s * (0.1 + 0.07 * low), y + (lead ? 0.16 : 0.1) * up, (lead ? 0.2 : -0.1) * low * (1 - ld * 0.5)], 1); } return; }
  const T = p * RD, turn = clamp((T - 0.09) / 0.36, 0, 1), th = TAU * (turn < 0.5 ? 2 * turn * turn * 0.6 + turn * 0.4 : 1 - (2 * (1 - turn) * (1 - turn) * 0.6 + (1 - turn) * 0.4)), tuck = sst(0, 0.12, T) * (1 - sst(0.43, 0.64, T)), ball = sst(0.03, 0.13, T) * (1 - sst(0.4, 0.5, T)), mid = sin(PI * turn);
  /* the hips go over the top of the curled back: C is the middle of the ball */
  rig.off[1] = lerp(-0.42 * tuck, 0.37 - 0.17 * cos(th) - 0.27 * Math.max(0, -sin(th + 0.9)) + 0.05 * Math.max(0, sin(th)) - hh, ball); rig.off[2] = -0.17 * sin(th) * ball;
  set(rig, B.pelvis, wrap(th) + 0.3 * tuck * (1 - ball), 0, 0.3 * q.side * mid); set(rig, B.chest, 0.95 * tuck, 0.22 * q.side * mid, 0); set(rig, B.head, 0.75 * tuck - 0.4 * sst(0.4, 0.5, T) * (1 - sst(0.52, 0.64, T)), 0, 0);
  const rc = sst(0, 0.1, T) * (1 - sst(0.14, 0.26, T)); for (const [n, s] of [['L', 1], ['R', -1]]) { set(rig, B['uArm' + n], -0.75 * tuck - 1.15 * rc, 0, s * (0.12 + 0.22 * tuck)); set(rig, B['fArm' + n], -1.35 * tuck + 1.0 * rc - 0.1); const fr = s === q.side ? 1 : 0, op = sst(0.33, 0.45, T) * (1 - sst(0.5, 0.64, T)); set(rig, B['thigh' + n], -(1.85 - 0.25 * fr) * tuck - 0.1 * op * fr, 0, s * 0.12 * tuck); set(rig, B['shin' + n], (2.15 - 0.55 * fr * op) * tuck); }
  const pl = sst(0.42, 0.5, T); if (pl > 0) { const z = 0.24 * (1 - sst(0.5, 0.64, T)); H.plant(rig, 'L', [0.11, y, q.side > 0 ? z : -z * 0.8], pl); H.plant(rig, 'R', [-0.11, y, q.side > 0 ? -z * 0.8 : z], pl); }
  rig.faceE = 0.4 * mid + (1 - mid); }, { up: false });
if (M.HOLD_IK_OFF) { M.HOLD_IK_OFF.add('dodge'); M.HOLD_IK_OFF.add('stagger'); }

const dust = (n, k) => FX.burst(P.x, P.y + 0.05, P.z, n, { c: [0.8, 0.72, 0.56], sp: 1.2 * k, up: 0.5 * k, size: 0.18 * k, g: 0.6, life: 0.6, a: 0.5 });
I.tick = dt => { const s = P.stag; if (s) { s.t += dt; if (s.t >= SD || P.knock || P.downed || P.act || P.ride || P.swim || Game.cineOn || P.dodgeT > 0) P.stag = null; else if (!s.d && s.t > 0.16) { s.d = 1; dust(4, 0.8); sfx('step', { vol: 0.7, pitch: 0.75 }); } }
  const q = P.roll; if (q) { if (!q.k && P.dodgeDir) q.k = P.dodgeDir[0] * sin(P.face) + P.dodgeDir[1] * cos(P.face) < 0 ? 'hop' : 'roll'; q.t += dt; if (!q.d && q.t > (q.k === 'hop' ? 0.27 : 0.17)) { q.d = 1; dust(q.k === 'hop' ? 6 : 12, 1); sfx(q.k === 'hop' ? 'step' : 'cloth', { vol: 0.6, pitch: 0.85 }); } const go = hyp((Game.INPUT || {}).mx || 0, (Game.INPUT || {}).my || 0) > 0.3; if (q.t >= (q.k === 'hop' ? BD : RD) - (go ? (q.k === 'hop' ? 0.12 : 0.16) : 0) /* he runs on out of it */ || P.knock || P.downed || P.ride || P.swim || P.act || P.atk || Game.cineOn || !P.grounded && P.vy > 1) P.roll = null; } };
{ const EP = G.EP && G.EP.joseph, u = EP && EP.update; if (EP) EP.update = function (dt) { const r = u ? u.apply(this, arguments) : undefined; try { I.tick(typeof dt === 'number' && dt < 0.2 ? dt : 1 / 60); } catch (e) { console.error('impact', e); P.stag = P.roll = null; } return r; }; }
/* the body: called from js/game.js once the act of this picture is known */
I.pose = pst => { if (P.knock || P.downed || P.act || P.ride || P.swim) return; if (P.roll && !P.atk) { pst.act = 'dodge'; pst.actT = P.roll.t / (P.roll.k === 'hop' ? BD : RD); pst.staff = false; pst.crouch = false; pst.air = false; } else if (P.stag && !P.atk && !P.staffGuard) { pst.act = 'stagger'; pst.actT = P.stag.t / SD; pst.speed = 0; pst.crouch = false; pst.air = false; } };
})(window.G);
