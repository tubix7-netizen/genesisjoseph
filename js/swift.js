/* 약속의 길 — v54 휘두르는 맛 (swift.js)
   한 번의 공격을 네 토막의 베지어 곡선으로 나눈다: 재빨리 뒤로 당겨 → 끝에서 쫀득하게 버티고 → 한순간에 튀어 나가 → 길게 흘러 나가며 가라앉는다.
   맞는 순간(atk.hit)은 그대로라 손맛의 때는 바뀌지 않는다. 지팡이 · 몽둥이 · 칼 · 창이 모두 같은 곡선을 탄다.
   · Sw.p(atk): 자세와 무기가 보는 진행도 · Sw.step: 상대에게 빨려 들듯 파고드는 걸음 · 리본: 무기 끝이 그린 호를 따라 남는 빛 · 카메라: 당길 때 살짝 물러섰다 칠 때 파고든다.
   ?swift=0 이면 끈다. */
'use strict';
(function (G) {
const Game = G.Game, C = G.Combat, R = G.R; if (!Game || !C || !R) return;
const P = Game.P, hyp = Math.hypot, clamp = (v, a, b) => v < a ? a : v > b ? b : v, lerp = (a, b, k) => a + (b - a) * k, OFF = /[?&]swift=0\b/.test(location.search), sfx = (n, o) => G.Audio && G.Audio.sfx(n, o);
const Sw = G.Swift = { off: OFF };
/* cubic Bézier easing (0,0) (x1,y1) (x2,y2) (1,1), read from a small table */
const curve = (x1, y1, x2, y2) => { const N = 64, T = new Float32Array(N + 1), b = (a, c, t) => 3 * a * t * (1 - t) * (1 - t) + 3 * c * t * t * (1 - t) + t * t * t; for (let i = 0; i <= N; i++) { const x = i / N; let lo = 0, hi = 1; for (let j = 0; j < 22; j++) { const m = (lo + hi) / 2; if (b(x1, x2, m) < x) lo = m; else hi = m; } T[i] = b(y1, y2, (lo + hi) / 2); } T[0] = 0; T[N] = 1; return x => { const u = clamp(x, 0, 1) * N, i = Math.min(N - 1, u | 0); return lerp(T[i], T[i + 1], u - i); }; };
const DRAW = curve(0.1, 0.68, 0.32, 1), SNAP = curve(0.62, 0.04, 0.86, 0.5), RIDE = curve(0.1, 0.62, 0.3, 1), REST = curve(0.45, 0, 0.35, 1);
/* where the pose's own wind-up ends */
const WIND = { swingStaff: 0.19, swingStaff2: 0.19, swingStaff3: 0.29, swing: 0.3, swing2: 0.26, swing3: 0.38, thrust: 0.3, thrust2: 0.22, thrust3: 0.36 }, FOL = 0.66;
const parts = a => { const h = a.hit / a.dur, w = Math.min(WIND[a.anim] || 0.25, h - 0.06); return { h, w, u: Math.max(w + 0.02, h - 0.075 / a.dur * 1.0) }; };
Sw.p = a => { const t = a.t / a.dur; if (OFF || a.g.kind !== 'melee') return t; const q = a.sw || (a.sw = parts(a)), { h, w, u } = q; if (t <= 0) return 0; if (t < u) return w * DRAW(t / u); if (t < h) return lerp(w, h, SNAP((t - u) / (h - u))); const e = Math.min(0.92, h + 0.17); if (t < e) return lerp(h, FOL, RIDE((t - h) / (e - h))); return lerp(FOL, 1, REST((t - e) / (1 - e))); };
/* the step of the blow: he sinks back a hand's breadth, then the ground goes under him. v (m/s) at this moment */
Sw.step = (a, s) => { const q = a.sw || (a.sw = parts(a)), t0 = 0.05 * a.dur, t1 = q.u * a.dur, t2 = a.hit + 0.035, t = a.t, back = s.d > 0.3 ? 0.09 : 0; if (t < t0 || t > t2) return 0; if (t < t1 * 0.72) { const u = (t - t0) / (t1 * 0.72 - t0); return -6 * u * (1 - u) * back / (t1 * 0.72 - t0); } const b = t1 * 0.72, u = (t - b) / (t2 - b); return 12 * u * u * (1 - u) * (s.d + back) / (t2 - b); };

// =================================================================== 무기 끝이 그린 호
const S = []; let last = null, clock = 0, mesh = null, was = null, spare = null; const LIFE = 0.26, ID = new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]);
const LEN = { staff: 0.98, club: 0.44, knife: 0.42, spear: 1.85 }; if (G.Slash) { if (!OFF) G.Slash.on = false; } /* the dots of js/slash.js give way to the ribbon */
Sw.blade = (m, a, sg) => { sg = sg || 1; if (OFF) return; if (!a || a.g.kind !== 'melee') { last = null; return; } const p = Sw.p(a), q = a.sw; if (p < q.w * 0.98 || p > 0.665) { last = null; return; }
  const L = LEN[a.g.prop] || 0.7, l = hyp(m[4], m[5], m[6]) || 1, n = { h: [m[12], m[13], m[14]], d: [m[4] / l * sg, m[5] / l * sg, m[6] / l * sg], L, f: a.fin, t: clock };
  if (last && clock > last.t && last.d[0] * n.d[0] + last.d[1] * n.d[1] + last.d[2] * n.d[2] < 0.1) { /* more than a quarter turn in one picture: it went round by the front */ const s = Math.sin(P.face), c = Math.cos(P.face), o = a.fin ? [s * 0.45, 0.9, c * 0.45] : [s, 0.15, c], e = hyp(o[0], o[1], o[2]), mid = { h: n.h.map((v, j) => (v + last.h[j]) / 2), d: o.map(v => v / e), L, f: n.f, t: (last.t + clock) / 2 }; if (p > q.w + 0.03) { arc(last, mid); last = mid; } }
  if (last && clock > last.t) { arc(last, n); } else S.push(Object.assign(n, { cut: 1 }));
  while (S.length > 90) S.shift(); last = n; };
const arc = (last, n) => { const L = n.L, clock = n.t; { const dt = Math.acos(clamp(last.d[0] * n.d[0] + last.d[1] * n.d[1] + last.d[2] * n.d[2], -1, 1)), N = clamp(Math.ceil(dt / 0.11), 1, 24), s0 = Math.sin(dt); for (let i = 1; i <= N; i++) { const k = i / N, A = s0 > 0.05 ? Math.sin((1 - k) * dt) / s0 : 1 - k, B = s0 > 0.05 ? Math.sin(k * dt) / s0 : k; S.push({ h: n.h.map((v, j) => lerp(last.h[j], v, k)), d: n.d.map((v, j) => last.d[j] * A + v * B), L, f: n.f, t: lerp(last.t, clock, k) }); } }
};
const kill = m => { if (!m) return; const gl = R.gl; if (gl) { gl.deleteBuffer(m.buf); gl.deleteVertexArray(m.vao); } };
const ribbon = () => { while (S.length && clock - S[0].t > LIFE) S.shift(); if (S.length < 2) return null; const d = [], RW = [[1.07, 0], [1.02, 0.95], [0.9, 0.62], [0.72, 0.3], [0.38, 0]]; const v = (s, j, k) => { const r = s.L * RW[j][0], c = s.f ? [1, 0.93, 0.7] : [1, 0.99, 0.94]; d.push(s.h[0] + s.d[0] * r, s.h[1] + s.d[1] * r, s.h[2] + s.d[2] * r, 0, 1, 0, c[0], c[1], c[2], RW[j][1] * k, 0); };
  for (let i = 1; i < S.length; i++) { const a = S[i - 1], b = S[i]; if (b.cut) continue; const f = s => { const k = 1 - (clock - s.t) / LIFE; return k <= 0 ? 0 : Math.pow(k, 1.4) * (s.f ? 1 : 0.92); }, ka = f(a), kb = f(b); for (let j = 0; j < 4; j++) { v(a, j, ka); v(b, j, kb); v(b, j + 1, kb); v(a, j, ka); v(b, j + 1, kb); v(a, j + 1, ka); } }
  return d.length ? new Float32Array(d) : null; };

// =================================================================== 때를 맞춘 소리와 카메라
Sw.tick = dt => { clock += dt; const a = P.atk; if (a !== was) { was = a; if (a) a.cam = 0; } if (OFF || !a || a.g.kind !== 'melee' || Game.cineOn) return; const q = a.sw || (a.sw = parts(a)), t = a.t / a.dur, CAM = Game.CAM;
  if (a.cam === 0 && t > 0.04) { a.cam = 1; CAM.punch = (CAM.punch || 0) - (a.fin ? 0.05 : 0.022); }
  if (a.cam === 1 && t >= q.u && !a.charging) { a.cam = 2; CAM.punch = (a.fin ? 0.12 : 0.055) + 0.05 * (a.power || 0); if (a.fin && G.Impact) G.Impact.rush(0.3); if (G.FX && P.grounded) G.FX.burst(P.x - Math.sin(P.face) * 0.25, P.y + 0.04, P.z - Math.cos(P.face) * 0.25, a.fin ? 8 : 4, { c: [0.8, 0.72, 0.56], sp: 1.1, up: 0.4, size: 0.16, g: 0.6, life: 0.45, a: 0.45 }); } };
const r0 = C.render; C.render = function (scene) { const r = r0.apply(this, arguments); if (OFF) return r; try { const a = P.atk; if (a && a.g.kind === 'melee' && a.g.prop !== 'staff' && P.rig && P.rig.world) Sw.blade(P.rig.world[G.HBI.handR], a, -1); else if (!a) last = null; kill(spare); spare = mesh; mesh = null; const d = ribbon(); if (d) { mesh = R.mesh(d); scene.flats.push({ mesh, m: ID, color: [1, 1, 1, 1], alpha: true }); } } catch (e) { console.error('swift', e); S.length = 0; } return r; };
Sw.dbg = () => S.length;
})(window.G);
