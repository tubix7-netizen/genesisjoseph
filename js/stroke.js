/* 약속의 길 — v51 말을 먹이고 쓰다듬기 (stroke.js)
   예전에는 요셉이 허공에 손을 뻗었고, 말은 땅에 얼굴을 묻었다.
   · 요셉이 말 머리 옆으로 한 걸음 다가서고, 말은 고개를 낮춰 그에게 돌린다.
   · 쓰다듬기: 한 손은 이마에서 콧등으로 쓸어 내리고, 다른 손은 턱 밑을 받친다.
   · 먹이 주기: 한 손바닥에 먹이를 얹어 입 밑에 대고, 다른 손은 이마를 쓰다듬는다. 말이 입을 달싹이는 만큼 먹이가 줄어든다.
   손은 언제나 말의 머리뼈를 따라간다. 스틱을 밀면 그만둔다. */
'use strict';
(function (G) {
const Game = G.Game, H = G.Human, M = G.Motion, GR = G.Grasp; if (!Game || !H || !M || !GR) return;
const { B, add, set, sst } = M._, P = Game.P, PI = Math.PI, sin = Math.sin, cos = Math.cos, hyp = Math.hypot, lerp = (a, b, k) => a + (b - a) * k, clamp = (v, a, b) => v < a ? a : v > b ? b : v, wrap = a => Math.atan2(sin(a), cos(a));
const sfx = (n, o) => G.Audio && G.Audio.sfx(n, o), ST = G.Stroke = {}; let q = null; const fading = [];
/* q: rig, k 'pet'|'feed', side (+1 = he stands at its left), where to stand, w (how far the head has come down), t */
ST.start = function (o) { if (P.act || q || !o.rig || !o.rig.root) return false; const R = o.rig.root, m = o.rig.def.meta; if (!m) return false; const f = Math.atan2(R[8], R[10]), dx = P.x - R[12], dz = P.z - R[14], side = dx * cos(f) - dz * sin(f) >= 0 ? 1 : -1, u = m.H / 1.42, lz = m.n[2] + 0.16 * u, lx = side * 0.5;
  const at = (x, z) => [R[12] + x * cos(f) + z * sin(f), R[14] - x * sin(f) + z * cos(f)], s = at(lx, lz), h = at(0, m.n[2] - 0.22 * u), dur = o.k === 'feed' ? 4.2 : 3.8;
  q = { rig: o.rig, k: o.k, m, u, side, f, x: s[0], z: s[1], x0: P.x, z0: P.z, f0: P.face, f1: Math.atan2(h[0] - s[0], h[1] - s[1]), t: 0, w: 0, dur, c: o.c || 0xc8a860, n: 0, hx: h[0], hz: h[1] }; o.rig.tame = q; P.vx = P.vz = 0; Object.assign(P, { act: 'horse', actT: 0, actDur: dur, actHits: 1, actFn: o.fn, actProp: null, fired: false, actRepeat: false }); if (P.crouch && G.Vitals) G.Vitals.crouch(false); view(); return true; };
const drop = () => { if (!q) return; fading.push(q); q = null; if (P.act === 'horse') P.act = null; if (cam && Game.cineCam === cam) out = { cam, from: Object.assign({}, cam), t: 0 }; cam = null; }; let out = null;
// ------------------------------------------------------------------ 카메라: 둘 사이를 옆에서
const dA = (a, b) => Math.atan2(sin(b - a), cos(b - a)); let cam = null, c0 = null, c1 = null; function view() { if (out) { Game.cineCam === out.cam && (Game.cineCam = null); out = null; } if (Game.cineCam || Game.cineOn) return; const C = Game.CAM, tall = (G.UI.H || 2) > (G.UI.W || 1), W = Game.W(), mx = lerp(q.x, q.hx, 0.55), mz = lerp(q.z, q.hz, 0.55); const a0 = q.f1 + PI / 2, sg = sin(a0) * (C.x - mx) + cos(a0) * (C.z - mz) < 0 ? PI : 0, /* the side the eye is already on */ D = tall ? 3 : 2.5; let x = 0, z = 0, ok = false;
  const free = (x, z) => { for (const c of W.near ? W.near(x, z) : []) if (c.on && (c.t === 'c' ? hyp(x - c.x, z - c.z) < c.r + 0.4 : Math.abs((x - c.x) * c.ca - (z - c.z) * c.sa) < c.hw + 0.4 && Math.abs((x - c.x) * c.sa + (z - c.z) * c.ca) < c.hd + 0.4)) return false; return true; };
  for (const [da, d] of [[0, D], [0.4, D], [-0.4, D], [0, D * 0.78], [PI, D], [PI + 0.4, D], [PI - 0.4, D], [PI, D * 0.78]]) { x = mx + sin(a0 + sg + da) * d; z = mz + cos(a0 + sg + da) * d; if (free(x, z) && free((x + mx) / 2 + (x - mx) * 0.15, (z + mz) / 2 + (z - mz) * 0.15)) { ok = true; break; } } if (!ok) return;
  const y = Math.max(W.heightAt(mx, mz), W.heightAt(x, z)); c0 = { x: C.x, y: C.y, z: C.z, lx: C.lx, ly: C.ly, lz: C.lz, fov: C.fov }; c1 = { x, y: y + 1.65, z, lx: mx, ly: W.heightAt(mx, mz) + 1.3, lz: mz, fov: tall ? 0.8 : 0.72 }; cam = Object.assign({}, c0); Game.cineCam = cam; }

// ------------------------------------------------------------------ 말의 머리 위의 점
/* a point of the head in the animal's rest frame, carried by its skull; s: 0 the brow .. 1 the lips; up: out of the top line; x: to its left */
const O = [0, 0, 0]; function skull(g, s, up, x, out) { const S = g.rig.def[11], n = g.m.n, by = S[3] - 0.03 * g.u, bz = S[4] + 0.02 * g.u, vy = n[1] - by, vz = n[2] - bz, l = hyp(vy, vz) || 1, py = vz / l, pz = -vy / l, X = x, Y = by + vy * s + py * up, Z = bz + vz * s + pz * up, m = g.rig.bones, o = 11 * 16; for (let i = 0; i < 3; i++) out[i] = m[o + i] * X + m[o + 4 + i] * Y + m[o + 8 + i] * Z + m[o + 12 + i]; return out; }
const local = (rig, w) => { const f = P.face, k = (rig.root && hyp(rig.root[0], rig.root[1], rig.root[2])) || 1, dx = w[0] - P.x, dz = w[2] - P.z; return [(dx * cos(f) - dz * sin(f)) / k, (w[1] - P.y) / k, (dx * sin(f) + dz * cos(f)) / k]; };
M.POSES.horse = Object.assign((rig, p, t) => { const k = q ? sst(0, 0.5, q.t) * (1 - sst(q.dur - 0.45, q.dur, q.t)) : 0, w = sin(t * 1.5) * 0.02; set(rig, B.pelvis, 0.03 * k, 0, w); set(rig, B.chest, 0.13 * k, w, -w); set(rig, B.head, (-0.02 + w) * k, 0, 0.1 * k); set(rig, B.thighL, -0.16 * k, 0, 0.05); set(rig, B.shinL, 0.16 * k); set(rig, B.thighR, 0.1 * k, 0, -0.05); set(rig, B.shinR, 0.08 * k); rig.off[1] = -0.015 * k; rig.faceM = 0.35 * k; }, { up: false });
/* one stroke: down the face slowly, then lifted and back to the brow */
const run = t => { const c = (t % 1.35) / 1.35; return c < 0.68 ? [sst(0, 0.68, c), 0] : [1 - sst(0.68, 1, c), sin((c - 0.68) / 0.32 * PI)]; };
const d0 = M.drag; M.drag = function (rig, st, dt) { if (d0) d0(rig, st, dt); if (!q || rig !== P.rig || st.act !== 'horse') return; const k = sst(0.25, 0.8, q.t) * (1 - sst(q.dur - 0.5, q.dur - 0.08, q.t)); if (k <= 0) return; const far = q.side > 0 ? 'R' : 'L', near = q.side > 0 ? 'L' : 'R', [s, up] = run(Math.max(0, q.t - 0.7)), sd = q.side * 0.035 * q.u;
  const pole = a => [a === 'L' ? 0.7 : -0.7, -0.8, -0.2]; H.reach(rig, far, 'c', local(rig, skull(q, lerp(0.08, 0.6, s), (0.125 + 0.05 * up) * q.u, sd, O)), k, pole(far));
  H.reach(rig, near, 'c', local(rig, q.k === 'feed' ? skull(q, 1.02, -0.09 * q.u, 0, O) : skull(q, 0.5, -0.16 * q.u, sd * 1.6, O)), k, pole(near)); };

// ------------------------------------------------------------------ 매 순간
/* round them, never through the horse */
const orbit = (cam, c0, c1, u, X, Z) => { for (const k in c1) cam[k] = lerp(c0[k], c1[k], u); const A = Math.atan2(c0.x - X, c0.z - Z), a = A + dA(A, Math.atan2(c1.x - X, c1.z - Z)) * u, r = lerp(hyp(c0.x - X, c0.z - Z), hyp(c1.x - X, c1.z - Z), u); cam.x = X + sin(a) * r; cam.z = Z + cos(a) * r; };
ST.tick = function (dt) { if (out) { const o = out; if (Game.cineCam !== o.cam) out = null; else { o.t += dt; const u = clamp(o.t / 0.8, 0, 1); orbit(o.cam, o.from, c0, u * u * (3 - 2 * u), c1.lx, c1.lz); if (u >= 1 || hyp((Game.INPUT || {}).mx || 0, (Game.INPUT || {}).my || 0) > 0.3 && u > 0.45) { Game.cineCam = null; Game.camBlend = Object.assign({ t: 0, dur: 0.5 }, o.cam); out = null; } } }
  for (let i = fading.length - 1; i >= 0; i--) { const g = fading[i]; g.w = Math.max(0, g.w - dt * 1.4); if (g.w <= 0) { if (g.rig.tame === g) g.rig.tame = null; fading.splice(i, 1); } }
  if (!q) return; const I = Game.INPUT || {}; if (P.act !== 'horse' || Game.cineOn || P.ride || P.downed || q.t > 0.9 && hyp(I.mx || 0, I.my || 0) > 0.5 && P.fired) { drop(); return; }
  q.t += dt; q.w = Math.min(1, q.w + dt * 1.7); const e = sst(0, 0.55, q.t); P.x = lerp(q.x0, q.x, e); P.z = lerp(q.z0, q.z, e); P.face = q.f0 + wrap(q.f1 - q.f0) * sst(0, 0.5, q.t);
  if (cam) { const u = sst(0, 1, q.t / 0.9), z = 1 - 0.06 * clamp(q.t / q.dur, 0, 1); orbit(cam, c0, c1, u, c1.lx, c1.lz); cam.fov *= z; }
  const n = Math.floor((q.t - 0.7) / (q.k === 'feed' ? 0.62 : 1.35)); if (q.t > 0.7 && q.t < q.dur - 0.5 && n >= q.n) { q.n = n + 1; sfx(q.k === 'feed' ? 'eat' : 'cloth', { vol: q.k === 'feed' ? 0.45 : 0.25, pitch: q.k === 'feed' ? 0.75 : 0.8 }); if (q.k === 'feed' && G.FX) { skull(q, 1.02, -0.06 * q.u, 0, O); G.FX.burst(O[0], O[1], O[2], 2, { c: [0.85, 0.72, 0.42], sp: 0.35, up: 0.2, size: 0.03, g: 5, life: 0.5, a: 0.9 }); } }
  if (q.t > q.dur - 0.02) drop(); };
const EP = G.EP && G.EP.joseph, u0 = EP && EP.update; if (EP) EP.update = function (dt) { const r = u0 ? u0.apply(this, arguments) : undefined; try { ST.tick(typeof dt === 'number' && dt < 0.2 ? dt : 1 / 60); } catch (e) { console.error('stroke', e); q = null; } return r; };
/* the handful on his palm */
const mesh = {}, MM = G.m4(); ST.draw = scene => { if (!q || q.k !== 'feed' || q.t < 0.35) return; const left = 1 - clamp((q.t - 0.9) / (q.dur - 1.7), 0, 1); if (left < 0.04) return; const c = q.c, me = mesh[c] || (mesh[c] = (() => { const g = new G.GB(7); g.sph(0.052, 9, 6, { s: [1, 0.55, 1], c, j: 0.16 }); for (let i = 0; i < 9; i++) { const a = i * 2.4, r = 0.012 + i * 0.004; g.cyl(0.0035, 0.0025, 0.07, 4, { at: [cos(a) * r, 0.02, sin(a) * r], rx: 1.2 + 0.3 * sin(i), ry: a, c, j: 0.2 }); } return G.R.mesh(g); })());
  const p = GR.fist(P.rig.world[q.side > 0 ? G.HBI.handL : G.HBI.handR], q.side > 0), s = lerp(0.45, 1, left); scene.dyn.push({ mesh: me, m: G.m4trs(MM, p[0], p[1] + 0.035, p[2], 0, 0, 0, s, s, s), shadow: false }); };
{ const An = G.Angler, d = An && An.drawHeld; if (An) An.drawHeld = function (scene) { ST.draw(scene); return d.apply(this, arguments); }; }
})(window.G);
