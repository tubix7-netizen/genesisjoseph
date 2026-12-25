/* 약속의 길 — v51 낚시하는 몸 (angler.js)
   예전에는 던질 때부터 낚을 때까지 요셉이 동상처럼 서 있었고, 줄은 낚싯대 끝이 아닌 허공에서 나왔고, 고기는 갑자기 손에 생겼다.
   여기서는 낚싯대 · 줄 · 찌 · 고기 · 몸이 한 힘으로 이어진다.
   · 던지기: 몸을 뒤로 틀었다가 앞으로 뿌리면 찌가 대 끝에서 날아가 물에 떨어진다.
   · 기다리기: 숨 쉬고 무게를 옮긴다. 톡톡 건드리면 대 끝이 까딱, 물면 쑥 휘고 몸이 끌린다.
   · 겨루기: 뒤로 버티며 대를 세우고, 왼손이 줄을 한 뼘씩 당겨 온다. 스틱을 민 쪽으로 대가 눕는다. 고기는 물보라를 치며 달아나고, 한 번쯤 뛰어오른다.
   · 거두기: 고기가 줄에 매달려 올라와 두 손에 안긴다.
   놀이의 규칙(입질 · 팽팽함)은 js/combat.js, 여기는 보이는 것만. */
'use strict';
(function (G) {
const Game = G.Game, C = G.Combat, H = G.Human, M = G.Motion, GR = G.Grasp; if (!Game || !C || !H || !M || !GR) return;
const { GB, R, m4, m4trs, HBI } = G, { B, add, set, sst } = M._, PI = Math.PI, TAU = PI * 2, P = Game.P, sin = Math.sin, cos = Math.cos, hyp = Math.hypot;
const clamp = (v, a, b) => v < a ? a : v > b ? b : v, lerp = (a, b, k) => a + (b - a) * k, sfx = (n, o) => G.Audio && G.Audio.sfx(n, o);
const An = G.Angler = { tip: [0, 0, 0], bob: [0, 0, 0] };
/* one spring per part of the body: value, speed. The rod is quick, the back is slow. */
const SP = { elev: [11, 0.62], side: [7, 0.8], bend: [14, 0.42], lean: [6, 0.85], sink: [6, 0.9], twist: [6, 0.8] }, V = {}; for (const k in SP) V[k] = [0, 0];
const go = (k, to, dt) => { const v = V[k], [w, z] = SP[k]; for (let n = Math.max(1, Math.ceil(dt / 0.012)), d = dt / n; n--;) { v[1] += ((to - v[0]) * w * w - 2 * z * w * v[1]) * d; v[0] += v[1] * d; } return v[0]; };
let f0 = null, clock = 0, haul = 0, ripT = 0, jump = 0, cam = null, camT = 0;
const splash = (x, y, z, n, k) => { if (G.FX) { G.FX.burst(x, y + 0.05, z, n, { c: [0.86, 0.94, 1], sp: 0.7 * k, up: 2.1 * k, g: 7, life: 0.55, size: 0.055, spread: 0.12, a: 0.85 }); } };
const level = f => C.waterAt(f.x, f.z).l;

/* where the float will come down: as far out as the water goes, up to 6.5 m */
An.aim = (wx, wz) => { const a = Math.atan2(wx - P.x, wz - P.z), d0 = hyp(wx - P.x, wz - P.z); let best = [wx, wz]; for (let d = d0; d <= 6.5; d += 0.5) { const x = P.x + sin(a) * d, z = P.z + cos(a) * d, q = C.waterAt(x, z); if (q.b > q.l - 0.3) break; best = [x, z]; } return best; };
An.start = f => { f0 = f; clock = haul = jump = ripT = 0; for (const k in V) V[k][0] = V[k][1] = 0; V.elev[0] = 1.12; An.tip[0] = P.x + sin(P.face) * 0.9; An.tip[1] = P.y + 2.2; An.tip[2] = P.z + cos(P.face) * 0.9; };

// =================================================================== 매 순간의 힘
An.tick = function (dt, f, stick, hold) {
  if (f !== f0) An.start(f); clock += dt; const st = f.st, t = f.t; let e = 0.52, s = 0, b = 0.06, l = 0, k = 0, w = 0;
  if (st === 'cast') { const p = t / f.castDur; e = p < 0.4 ? 2.15 : p < 0.62 ? 0.3 : 0.55; l = p < 0.4 ? -0.16 : p < 0.7 ? 0.2 : 0.04; w = p < 0.4 ? -0.34 : 0.16; b = p < 0.4 ? 0.12 : p < 0.55 ? 0.6 : 0.05; k = p < 0.4 ? 0.02 : 0.05; if (!f.whip && p > 0.4) { f.whip = 1; sfx('whoosh', { vol: 0.5, pitch: 1.25 }); } }
  else if (st === 'wait') { e = 0.5 + 0.02 * sin(clock * 1.1); s = 0.05 * sin(clock * 0.37); l = 0.02 * sin(clock * 0.5); w = 0.04 * sin(clock * 0.29); }
  else if (st === 'nibble') { e = 0.46; b = 0.06 + 0.3 * sin(clamp(t / 0.35, 0, 1) * PI); l = 0.07; k = 0.03; }
  else if (st === 'bite') { e = 0.36; b = 0.7 + 0.12 * sin(clock * 26); l = 0.15; k = 0.05; }
  else if (st === 'reel') { const run = f.rest > 0 ? 0.3 : 1; haul += dt * (hold ? 1 / 0.85 : 0); const u = haul % 1, pull = hold ? sst(0.1, 0.55, u) * (1 - sst(0.75, 1, u)) : 0;
    if (t < 0.4) { e = 1.35; l = -0.2; b = 0.95; k = 0.05; } else { e = (hold ? 0.78 : 0.62) + 0.3 * pull + 0.03 * sin(clock * 9) * f.pull; l = -0.06 - 0.15 * f.tension - 0.07 * pull; b = 0.34 + 0.5 * f.tension + 0.1 * f.pull * run * sin(clock * 11); k = 0.05 + 0.05 * f.tension; }
    s = -stick * 0.75 - f.dir * 0.12; w = -stick * 0.3 - f.dir * 0.1;
    if ((ripT -= dt) <= 0) { ripT = f.rest > 0 ? 0.55 : 0.16 + 0.12 * Math.random(); const [x, y, z] = An.bob; splash(x + (Math.random() - 0.5) * 0.3, y, z + (Math.random() - 0.5) * 0.3, f.rest > 0 ? 2 : 5, 0.5 + f.power * 0.5); if (Math.random() < 0.3) sfx('splash', { vol: 0.16, pitch: 1.2 + Math.random() * 0.3 }); }
    if (!f.leapt && f.prog > 0.45) { f.leapt = 1; jump = 1e-4; sfx('splash', { vol: 0.55 }); splash(An.bob[0], An.bob[1], An.bob[2], 16, 1.1); }
    if (jump > 0) { jump += dt / 0.75; if (jump >= 1) { jump = 0; splash(An.bob[0], An.bob[1], An.bob[2], 18, 1.2); sfx('splash', { vol: 0.6, pitch: 0.9 }); } } }
  else if (st === 'lift') { const p = clamp(t / f.liftDur, 0, 1); e = lerp(1.0, 1.45, p); l = -0.17; b = 0.62 - 0.2 * p + 0.06 * sin(clock * 15); k = 0.03; }
  else if (st === 'snap') { e = 1.5; l = t < 0.35 ? -0.36 : 0.05; b = 0; k = t < 0.4 ? 0.1 : 0.03; w = 0.12; }
  else if (st === 'stop') { e = 1.12; l = -0.03; b = 0.12; }
  go('elev', e, dt); go('side', s, dt); go('bend', clamp(b, 0, 1.05), dt); go('lean', l, dt); go('sink', k, dt); go('twist', w, dt);
  move(dt, f); shotCam(dt, f); };

/* the float, and what is on the hook */
function move(dt, f) { const s = f.st, y = level(f) + 0.02, T = An.tip, o = An.bob, fx = sin(P.face), fz = cos(P.face); let x, h, z;
  if (s === 'cast') { const p = t01((f.t / f.castDur - 0.5) / 0.5); if (p <= 0) { x = T[0] - fx * 0.05; h = T[1] - 0.42; z = T[2] - fz * 0.05; f.from = [x, h, z]; } else { const a = f.from || (f.from = [T[0], T[1] - 0.3, T[2]]); x = lerp(a[0], f.x, p); z = lerp(a[2], f.z, p); h = lerp(a[1], y, p) + 1.5 * p * (1 - p) * 2.2; } }
  else if (s === 'lift') { const p = sst(0, 1, t01(f.t / f.liftDur)), a = f.from2 || (f.from2 = o.slice()), hx = P.x + fx * 0.62, hz = P.z + fz * 0.62; x = lerp(a[0], hx, p); z = lerp(a[2], hz, p); h = lerp(a[1], P.y + 1.42, sst(0, 0.8, t01(f.t / f.liftDur))) + 0.25 * sin(p * PI); const sw = 0.09 * (1 - p * 0.5) * sin(clock * 9); x += fz * sw; z -= fx * sw; }
  else if (s === 'stop') { const p = sst(0, 1, t01(f.t / f.stopDur)), a = f.from2 || (f.from2 = o.slice()); x = lerp(a[0], T[0], p); z = lerp(a[2], T[2], p); h = lerp(a[1], T[1] - 0.42, p) + 0.5 * p * (1 - p); }
  else if (s === 'snap') { [x, h, z] = o; h = y; }
  else { const dip = s === 'bite' ? -0.09 + sin(clock * 30) * 0.03 : s === 'nibble' ? -0.035 * sin(t01(f.t / 0.35) * PI) : s === 'reel' ? -0.03 - f.tension * 0.03 : sin(clock * 2.4) * 0.015;
    const d = hyp(f.x - P.x, f.z - P.z), in_ = s === 'reel' ? f.prog * Math.max(0, d - Math.max(1.9, f.edge || 1.9)) : 0, bx = -(f.bx || 0) * 1.35; /* v51 dir < 0 runs to HIS left, as the words say (it ran the other way) */
    x = f.x + fz * bx - fx * in_; z = f.z - fx * bx - fz * in_; h = y + dip; if (jump > 0) h += 0.75 * 4 * jump * (1 - jump); }
  o[0] = x; o[1] = h; o[2] = z; }
const t01 = v => clamp(v, 0, 1);

/* over his shoulder: him, the rod and the float in one picture */
function shotCam(dt, f) { if (Game.cineOn || Game.cineCam && Game.cineCam !== cam) return; const c = Game.CAM, a = P.face, rx = -cos(a), rz = sin(a), o = An.bob;
  if (!cam) { cam = { x: c.x, y: c.y, z: c.z, lx: c.lx, ly: c.ly, lz: c.lz, fov: c.fov || 0.95 }; camT = 0; const wide = (G.UI.W || 1) > (G.UI.H || 1); cam.b = wide ? 3.3 : 3.7; cam.s = wide ? 1.7 : 1.25; const W = Game.W(), sh = W.shrubs || [], cy = W.canopies || []; let best = null; for (const b of [cam.b, cam.b * 0.72]) for (const m of [1, -1]) { const x = P.x - sin(a) * b + rx * cam.s * m, z = P.z - cos(a) * b + rz * cam.s * m; let q = (b < cam.b ? 1 : 0) + (m < 0 ? 0.2 : 0); if (Game.solidAt && (Game.solidAt(x, z, 0.7) || Game.solidAt((x + P.x) / 2, (z + P.z) / 2, 0.4)) || W.heightAt(x, z) > P.y + 1.4) q += 9; /* a wall, a bush or a crown between us and him */
    for (const e of [0, 0.35, 0.7]) { const px = lerp(x, P.x, e), pz = lerp(z, P.z, e); for (const s of sh) if (hyp(s.x - px, s.z - pz) < (s.r || 0.6) + 0.5) q += 3; if (e < 0.5) for (const s of cy) if (s.y0 < P.y + 2.6 && hyp(s.x - px, s.z - pz) < s.r + 0.3) q += 3; } if (!best || q < best.q) best = { q, b, m }; } cam.b = best.b; cam.s *= best.m; Game.cineCam = cam; }
  camT += dt; const e = 1 - Math.exp(-dt * Math.min(3.2, 0.6 + camT * 3)), near = f.st === 'lift' ? 0.62 : f.st === 'reel' ? 0.86 : 1, cx = P.x - sin(a) * cam.b * near + rx * cam.s, cz = P.z - cos(a) * cam.b * near + rz * cam.s, k = f.st === 'lift' ? 0.12 : (G.UI.W || 1) > (G.UI.H || 1) ? 0.36 : 0.2;
  const wob = f.st === 'reel' ? 0.012 * f.tension : 0; cam.x += (cx - cam.x) * e; cam.z += (cz - cam.z) * e; cam.y += (P.y + 2.15 - cam.y) * e; cam.lx += (lerp(P.x + rx * cam.s * 0.25, o[0], k) - cam.lx) * e + wob * sin(clock * 31); cam.ly += (lerp(P.y + 1.35, f.st === 'cast' ? P.y : o[1], k) - cam.ly) * e + wob * sin(clock * 27); cam.lz += (lerp(P.z + rz * cam.s * 0.25, o[2], k) - cam.lz) * e; cam.fov += (0.95 - cam.fov) * e; }
An.letCam = (keep) => { if (cam && Game.cineCam === cam) { Game.cineCam = null; if (!keep) Game.camBlend = { x: cam.x, y: cam.y, z: cam.z, lx: cam.lx, ly: cam.ly, lz: cam.lz, fov: cam.fov, t: 0, dur: 0.8 }; } const c = cam; cam = null; return c; };

/* round to his face when the fish is in his hands (one turn, no cut) */
let orb = null; An.orbit = (c, a, done) => { const k = Game.CAM, to = { a: Math.atan2(c.x - P.x, c.z - P.z), r: hyp(c.x - P.x, c.z - P.z), y: c.y, lx: c.lx, ly: c.ly, lz: c.lz, fov: c.fov }, fr = { a: Math.atan2(k.x - P.x, k.z - P.z), r: hyp(k.x - P.x, k.z - P.z), y: k.y, lx: k.lx, ly: k.ly, lz: k.lz, fov: k.fov || 0.95 }; let d = (to.a - fr.a) % TAU; if (d > PI) d -= TAU; if (d < -PI) d += TAU; orb = { c, fr, to, d, t: 0, done, f0: P.face, f1: c.face }; if (fr.r > 9) { orb = null; return; } put(0); };
const put = u => { const { c, fr, to, d } = orb, e = u * u * (3 - 2 * u), a = fr.a + d * e, r = lerp(fr.r, to.r, e); c.x = P.x + sin(a) * r; c.z = P.z + cos(a) * r; for (const k of ['y', 'lx', 'ly', 'lz', 'fov']) c[k] = lerp(fr[k], to[k], e); };
An.after = dt => { if (!orb) return; if (Game.cineCam !== orb.c) { orb = null; return; } orb.t += dt; const u = clamp(orb.t / 1.1, 0, 1); put(u); if (orb.f1 !== undefined) { let d = (orb.f1 - orb.f0) % TAU; if (d > PI) d -= TAU; if (d < -PI) d += TAU; P.face = orb.f0 + d * sst(0.05, 0.95, u); } /* he turns round to us with it */ if (u >= 1) { const q = orb.done; orb = null; if (q) q(); } };
An.back = c => { const a = P.face, k = { x: P.x - sin(a) * 4.2 - cos(a) * 0.6, y: P.y + 2.3, z: P.z - cos(a) * 4.2 + sin(a) * 0.6, lx: P.x, ly: P.y + 1.4, lz: P.z, fov: 0.95 }; Object.assign(Game.CAM, { x: c.x, y: c.y, z: c.z, lx: c.lx, ly: c.ly, lz: c.lz, fov: c.fov }); const to = Object.assign(c, k), rel = () => { if (Game.cineCam === c) { Game.camBlend = { x: c.x, y: c.y, z: c.z, lx: c.lx, ly: c.ly, lz: c.lz, fov: c.fov, t: 0, dur: 0.7 }; Game.cineCam = null; } }; An.orbit(to, a, rel); if (!orb) rel(); };

// =================================================================== 몸
/* hips and feet, before the feet are set on the ground */
{ const b0 = M.POSES.fish; if (b0) { const f = (rig, p, t, st) => { b0(rig, p, t, st); const q = C.fish; if (!q || rig !== P.rig) return; const y = rig.def[B.footL][3], l = V.lean[0], s = V.sink[0];
  set(rig, B.pelvis, l * 0.35, V.twist[0] * 0.4, 0); set(rig, B.chest, 0, 0, 0); set(rig, B.head, 0, 0, 0); rig.off[2] = l * 0.3; rig.off[1] = -0.012 - s; H.plant(rig, 'L', [0.12, y, 0.17], 1); H.plant(rig, 'R', [-0.13, y, -0.15], 1); }; f.up = false; M.POSES.fish = f; } }
/* back, head and arms, after everything else (js/grasp.js calls it) */
An.pose = function (rig, k) { const f = C.fish; if (!f || rig !== P.rig) return false; const e = V.elev[0], s = V.side[0], l = V.lean[0], w = V.twist[0], u = haul % 1, reel = f.st === 'reel', up = clamp((e - 0.5) / 1.2, -0.2, 1.3);
  add(rig, B.chest, l + 0.03 * sin(clock * 1.7), w * 0.75, -s * 0.12, k); add(rig, B.head, -l * 0.7 + (f.st === 'lift' ? -0.1 : f.st === 'nibble' || f.st === 'bite' ? 0.12 : 0.05), -w * 0.6 + s * 0.12, 0, k);
  const d = [sin(s) * cos(e) - 0.05, sin(e), cos(s) * cos(e)], big = f.st === 'cast' ? 1.35 : 1.2;
  H.reach(rig, 'R', 'c', [-0.13 + s * 0.1, 1.06 + 0.3 * up, lerp(0.36, 0.2, clamp(up, 0, 1)) + l * 0.3], k, [0.7, -1, -0.35]); GR.aim(rig, false, d, k, big);
  if (reel && f.t > 0.45 && f.held) { /* hand over hand: take the line by the rod, draw it down to the hip */ const a = u < 0.2 ? 1 - sst(0, 0.2, u) : 0, p = sst(0.2, 0.75, u), g = u >= 0.2 ? p : 1 - a; H.reach(rig, 'L', 'c', [lerp(-0.02, 0.2, g), lerp(1.2 + 0.12 * up, 0.93, g), lerp(0.42, 0.14, g)], k, [0.9, -0.7, -0.2]); add(rig, B.chest, 0, 0.09 * g, 0, k); }
  else GR.second(rig, f.st === 'cast' ? -0.22 : -0.2, k);
  if (f.st === 'reel') { rig.faceE = 0.75; if (f.tension > 0.7) rig.faceM = 0.3; } else if (f.st === 'lift') { rig.faceM = 0.6; rig.faceE = 1; } return true; };

// =================================================================== 낚싯대: 휘는 대를 열세 벌
const NB = 12, LEN = b => 1.5 - 0.34 * b, TZ = b => 0.3 + 0.78 * b;
for (let i = 0; i <= NB; i++) { const b = i / NB, L = LEN(b), q = TZ(b), n = 3 - 0.9 * b; GR.K['rod' + i] = g => { g.tube(y => { const t = clamp((y + 0.36) / (L + 0.36), 0, 1), u = Math.max(0, y) / L, r = 0.0175 * (1 - t) + 0.0035 + 0.0016 * Math.pow(Math.abs(sin(y * 11)), 24); return [r, r, 0, q * Math.pow(u, n)]; }, -0.36, L, 9, 34, { cap0: 0.008, c: (x, y) => Math.abs(sin(y * 11)) > 0.985 ? 0x6e5230 : 0xb0905a, j: 0.03 }); for (let j = 0; j < 17; j++) g.cyl(0.0195, 0.0195, 0.009, 10, { at: [0, -0.09 + j * 0.0105, 0], rx: j % 2 ? 0.12 : -0.1, c: 0x5a4028, j: 0.05, ol: 0 }); }; }
/* the rod lies along the fist; it bows toward the fish */
An.rod = function (out, rig) { const f = C.fish; if (!f || rig !== P.rig) return null; GR.mat(out, rig.world[HBI.handR], false); const b = clamp(V.bend[0], 0, 1), i = Math.round(b * NB), Y = [out[4], out[5], out[6]], ly = hyp(...Y) || 1; Y[0] /= ly; Y[1] /= ly; Y[2] /= ly;
  let z = [An.bob[0] - out[12], An.bob[1] - out[13], An.bob[2] - out[14]]; const d = z[0] * Y[0] + z[1] * Y[1] + z[2] * Y[2]; z = [z[0] - Y[0] * d, z[1] - Y[1] * d, z[2] - Y[2] * d]; const l = hyp(...z); if (l > 0.05) { z = [z[0] / l, z[1] / l, z[2] / l]; const X = [Y[1] * z[2] - Y[2] * z[1], Y[2] * z[0] - Y[0] * z[2], Y[0] * z[1] - Y[1] * z[0]]; for (let j = 0; j < 3; j++) { out[j] = X[j] * ly; out[4 + j] = Y[j] * ly; out[8 + j] = z[j] * ly; } }
  const bb = i / NB, L = LEN(bb), q = TZ(bb); for (let j = 0; j < 3; j++) An.tip[j] = out[12 + j] + out[4 + j] * L + out[8 + j] * q; return 'rod' + i; };

// =================================================================== 고기: 종류마다 다른 몸
const FC = { carp: [0x8a7a52, 0xd8c08a, 0xb0663a, 1], barbel: [0x7c7c58, 0xd6d0b0, 0xb87a4a, 0.82], tilapia: [0x74765e, 0xe0dcc4, 0xa0564a, 1.25], catfish: [0x4c463e, 0xb8a890, 0x5a4e44, 0.78], gfish: [0xe0a020, 0xffe08a, 0xf07a20, 1.05], perch: [0x808262, 0xf0e8cc, 0x8c8058, 1.08], mullet: [0x7c8478, 0xf4f0e0, 0x96988c, 0.78], bream: [0xd88474, 0xf6dcd0, 0xe0604a, 1.3] }, FM = {};
const mix = (a, b, k) => { let o = 0; for (const s of [16, 8, 0]) o |= Math.round(lerp(a >> s & 255, b >> s & 255, k)) << s; return o; };
/* 1 m long, the nose at +Z; bent s (-1..1) for the wriggle */
function fishMesh(k, s) { const id = k + s; if (FM[id]) return FM[id]; const [bk, be, fn, tall] = FC[k] || FC.carp, g = new GB(7), cat = k === 'catfish', X = z => s * 0.16 * (0.25 - z) * (0.25 - z) * (z < 0.25 ? 1 : -0.4), hw = v => { const u = clamp(v, 0, 1); return Math.pow(sin(Math.pow(u, 0.62) * PI), 0.72) * (1 - 0.12 * u) + 0.05 * u; };
  g.surf((u, v) => { const a = u * TAU, z = 0.46 - v * 0.8, r = hw(v * 0.97) * 0.125 * tall + 0.004, w = hw(v * 0.97) * (cat ? 0.095 : 0.062) + 0.003; return [X(z) + w * sin(a), r * cos(a) * (cos(a) > 0 ? 1 : 0.92), z]; }, 20, 26, { c: (x, y, z) => { const h = y / (0.125 * tall), st = k === 'tilapia' && sin(z * 38) > 0.55 && h > -0.4 ? 0.35 : 0, sc = cat ? 0 : 0.06 * sin(z * 150) * sin(y * 170); return z > 0.3 && z < 0.31 ? mix(bk, 0x201810, 0.35) : mix(be, bk, clamp(0.5 + h * 0.95 + sc + st, 0, 1)); }, j: 0.015, flip: true });
  const fin = (pts, c) => { for (const e of [0.004, -0.004]) for (let i = 1; i < pts.length - 1; i++) for (const o of [[0, i, i + 1], [0, i + 1, i]]) for (const n of o) { const q = pts[n]; g.d.push(X(q[1]) + (q[2] || 0) + e, q[0], q[1], e > 0 ? 1 : -1, 0, 0, (c >> 16 & 255) / 255, (c >> 8 & 255) / 255, (c & 255) / 255, 0, 0); } }; const T = 0.115 * tall;
  if (!cat) fin([[T * 0.8, 0.16], [T * 1.55, 0.08], [T * 1.35, -0.08], [T * 0.95, -0.2], [T * 0.5, -0.24]], fn); else fin([[T, 0.14], [T * 1.6, 0.06], [T * 0.9, 0.02]], fn);
  fin([[-T * 0.8, -0.08], [-T * 1.4, -0.16], [-T * 0.6, -0.24]], fn); fin([[0, -0.3], [T * 1.35, -0.5], [T * 0.45, -0.44], [0, -0.42], [-T * 0.45, -0.44], [-T * 1.35, -0.5]], fn);
  for (const m of [1, -1]) { fin([[-T * 0.15, 0.24, m * 0.055], [-T * 0.75, 0.1, m * 0.1], [-T * 0.3, 0.08, m * 0.075]], fn); g.sph(0.02, 10, 8, { at: [m * (cat ? 0.062 : 0.041), T * 0.25, 0.385], c: 0xe8d890, ol: 0 }); g.sph(0.0135, 8, 6, { at: [m * (cat ? 0.072 : 0.051), T * 0.26, 0.388], c: 0x14100c, ol: 0 }); if (cat) for (const q of [0, 1]) g.cyl(0.003, 0.001, 0.17, 4, { at: [m * (0.1 + q * 0.02), -0.03 - q * 0.03, 0.42 - q * 0.04], rz: m * 1.1, ry: q * 0.4, c: 0x4a4038, ol: 0 }); }
  return FM[id] = R.mesh(g); }
An.fishMesh = fishMesh; An.size = kg => clamp(0.46 * Math.cbrt((kg || 1) / 0.7), 0.36, 1.05);

// =================================================================== 그리기
let bobM = null, lineM = null; const mm = [], M_ = i => mm[i] || (mm[i] = m4()), NL = 12;
const thin = (x, y, z) => clamp(hyp(x - Game.CAM.x, y - Game.CAM.y, z - Game.CAM.z) * 0.0011, 0.0035, 0.012);
An.draw = function (scene) { const f = C.fish; if (!f) return; const T = An.tip, o = An.bob, y0 = level(f);
  if (!bobM) { const g = new GB(2); g.sph(0.055, 12, 9, { s: [1, 1.15, 1], c: (x, y) => y > 0.006 ? 0xd03a2a : 0xf2ece0 }); g.cyl(0.006, 0.004, 0.13, 6, { at: [0, 0.1, 0], c: 0x3a2a20 }); bobM = R.mesh(g); } if (!lineM) { const g = new GB(2); g.cyl(1, 1, 1, 5, { base: true, c: 0xf6f2e6, ol: 0 }); lineM = R.mesh(g); }
  const reel = f.st === 'reel', lift = f.st === 'lift', on = reel || lift;
  if (f.st !== 'snap') { if (!lift) scene.dyn.push({ mesh: bobM, m: m4trs(M_(0), o[0], o[1], o[2], 0, reel ? 0.5 : f.st === 'cast' ? 0.6 : 0.1 * sin(clock * 2.1), reel ? 0.3 * f.dir : 0), shadow: false });
    const d = hyp(o[0] - T[0], o[1] - T[1], o[2] - T[2]), slack = reel ? 0.06 * (1 - f.tension) : lift ? 0 : f.st === 'cast' ? 0.12 : f.st === 'bite' ? 0.03 : 0.2, wind = 0.04 * sin(clock * 1.3) * slack * 4; let a = [T[0], T[1], T[2]];
    for (let i = 1; i <= NL; i++) { const u = i / NL, q = 4 * u * (1 - u), p = [lerp(T[0], o[0], u) + wind * q, Math.max(lerp(T[1], o[1], u) - slack * d * 0.5 * q, y0 + 0.012), lerp(T[2], o[2], u) + wind * q]; const dx = p[0] - a[0], dy = p[1] - a[1], dz = p[2] - a[2], L = hyp(dx, dy, dz) || 1e-4, r = thin(a[0], a[1], a[2]); scene.dyn.push({ mesh: lineM, m: m4trs(M_(i), a[0], a[1], a[2], Math.atan2(dx, dz), Math.acos(clamp(dy / L, -1, 1)), 0, r, L, r), shadow: false }); a = p; } }
  if (on && f.fish) { const L = An.size(f.kg), wr = Math.round(sin(clock * (lift ? 15 : 12)) * 1.4) * 0.5, me = fishMesh(f.fish, clamp(wr, -0.5, 0.5) * 2);
    if (lift) scene.dyn.push({ mesh: me, m: m4trs(M_(20), o[0], o[1] - L * 0.47, o[2], P.face + 0.6 * sin(clock * 5), -PI / 2 + 0.12 * sin(clock * 9), 0.15 * sin(clock * 13), L, L, L), outline: true });
    else { const yaw = P.face + (f.dir < 0 ? 1 : -1) * 1.25, j = jump > 0, pit = j ? lerp(-0.9, 0.9, jump) : 0.12; scene.dyn.push({ mesh: me, m: m4trs(M_(20), o[0] + sin(yaw) * -L * 0.4, o[1] - (j ? 0 : 0.12 + 0.05 * f.tension), o[2] + cos(yaw) * -L * 0.4, yaw, pit, j ? 0.5 : 0, L, L, L), outline: j }); } } };

// =================================================================== 두 손에 안은 고기 (js/catch.js)
M.POSES.holdFish = Object.assign((rig, p, t) => { const q = An.held || {}, w = clamp((q.kg || 1) / 7, 0, 1), s = Math.min(0.24, 0.07 + (q.L || 0.4) * 0.17), n = q.k0 = q.k0 || t, a = t - n, kick = Math.exp(-a * 0.8) * sin(t * 13), y = 1.13 + 0.05 * sst(0.2, 1, a) + 0.012 * sin(t * 1.6) + 0.02 * kick;
  set(rig, B.chest, -0.06 - 0.12 * w, 0.03 * kick, 0.02 * kick); set(rig, B.head, a < 1 ? 0.24 : lerp(0.24, -0.02, sst(1, 1.7, a)), 0.06 * sin(t * 0.8), 0.05); rig.off[2] = -0.03 * w; H.reach(rig, 'L', 'c', [s, y, 0.33], 1, [1, -0.8, -0.1]); H.reach(rig, 'R', 'c', [-s, y - 0.01 + 0.015 * kick, 0.34], 1, [1, -0.8, -0.1]); rig.faceM = 0.55; rig.faceE = a < 1 ? 1 : 0.8; }, { up: true });
An.drawHeld = function (scene) { const q = An.held; if (!q || !P.rig) return; q.t = (q.t || 0) + 1 / 60; const a = P.rig.world[HBI.handL], b = P.rig.world[HBI.handR], fa = GR.fist(a, true), fb = GR.fist(b), L = q.L, kick = Math.exp(-clock2(q) * 0.8), wr = kick > 0.25 ? Math.round(sin(performance.now() * 0.013)) : 0;
  const x = (fa[0] + fb[0]) / 2, y = (fa[1] + fb[1]) / 2 + 0.055 + L * 0.045, z = (fa[2] + fb[2]) / 2, dx = fa[0] - fb[0], dz = fa[2] - fb[2], dy = fa[1] - fb[1]; scene.dyn.push({ mesh: fishMesh(q.k, wr), m: m4trs(M_(21), x + sin(P.face) * 0.03, y, z + cos(P.face) * 0.03, Math.atan2(dx, dz), -Math.atan2(dy, hyp(dx, dz)), 0.12, L, L, L), outline: true }); };
const clock2 = q => (performance.now() - q.at) / 1000;
})(window.G);
