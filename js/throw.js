/* 약속의 길 — v50 던지는 몸 (throw.js)
   손에 든 것의 무게와 크기에 따라 던지는 몸짓이 달라요. 예전에는 무엇이든 가만히 선 채로 앞으로 튀어 나갔어요.
     가벼운 것(작은 단지·바구니): 한 손을 귀 뒤로 젖히고 한 발 내디디며 뿌리듯
     묵직한 것(항아리·수박): 두 손으로 허리 옆까지 끌어당겼다가 몸을 돌리며 밀어 던지기
     무거운 것(돌·곡식 자루): 무릎을 굽혀 다리 사이로 한 번 흔들고, 온몸으로 들어 올려 털썩. 멀리는 못 가요 */
'use strict';
(function (G) {
const Ph = G.Phys, Game = G.Game, Mo = G.Motion, H = G.Human; if (!Ph || !Mo || !H || !H.reach) return; const B = G.HBI, sin = Math.sin, cos = Math.cos, PI = Math.PI;
const cl = x => x < 0 ? 0 : x > 1 ? 1 : x, ss = (a, b, x) => { const t = cl((x - a) / (b - a)); return t * t * (3 - 2 * t); }, lp = (a, b, k) => a + (b - a) * k, l3 = (a, b, k) => [lp(a[0], b[0], k), lp(a[1], b[1], k), lp(a[2], b[2], k)];
const kindOf = b => b.K.m >= 10 ? 'heavy' : b.K.m >= 4 || b.K.r >= 0.28 ? 'mid' : 'light';
const SPEC = { light: { dur: 0.78, rel: 0.5, stam: 3 }, mid: { dur: 1.0, rel: 0.54, stam: 6 }, heavy: { dur: 1.5, rel: 0.62, stam: 11 } };
const path = (K, p) => { for (let i = 0; i < K.length - 1; i++) if (p <= K[i + 1][0]) return l3(K[i][1], K[i + 1][1], ss(K[i][0], K[i + 1][0], p)); return K[K.length - 1][1]; };
const num = (K, p) => { for (let i = 0; i < K.length - 1; i++) if (p <= K[i + 1][0]) return lp(K[i][1], K[i + 1][1], ss(K[i][0], K[i + 1][0], p)); return K[K.length - 1][1]; };
/* sq 무릎 굽힘, st 왼발을 앞으로 내딛는 정도 */
const legs = (rig, sq, st) => { const r = rig.rot, a = sq * 1.05; r[B.thighL * 3] = -a - 0.55 * st; r[B.shinL * 3] = 2 * a + 0.45 * st; r[B.thighR * 3] = -a + 0.42 * st; r[B.shinR * 3] = 2 * a + 0.22 * st; r[B.thighL * 3 + 2] = 0.06 + 0.16 * sq; r[B.thighR * 3 + 2] = -0.06 - 0.16 * sq; if (B.footL !== undefined) { r[B.footL * 3] = -a + 0.1 * st; r[B.footR * 3] = -a - 0.1 * st + 0.3 * st; } rig.off[1] = -0.84 * (1 - cos(a)) - 0.065 * st; };
const body = (rig, px, py, cx, cy, hx) => { const r = rig.rot; r[B.pelvis * 3] = px; r[B.pelvis * 3 + 1] = py; r[B.chest * 3] = cx; r[B.chest * 3 + 1] = cy; r[B.chest * 3 + 2] = 0; r[B.head * 3] = hx; r[B.head * 3 + 1] = -(py + cy) * 0.85; };
const pose = (n, f) => { Mo.POSES[n] = f; f.up = false; if (Mo.HOLD_IK_OFF) Mo.HOLD_IK_OFF.add(n); };
pose('hurlLight', (rig, p) => { const step = num([[0, 0], [0.3, 0.1], [0.52, 1], [0.78, 0.8], [1, 0]], p), tw = num([[0, 0], [0.34, -0.62], [0.52, 0.42], [0.7, 0.6], [1, 0]], p); legs(rig, 0.1 * sin(PI * cl(p / 0.5)) + 0.04, step); body(rig, 0.04 + 0.1 * step, tw * 0.4, num([[0, 0.02], [0.34, -0.2], [0.55, 0.26], [0.75, 0.32], [1, 0.02]], p), tw * 0.75, -0.05);
  H.reach(rig, 'R', 'c', path([[0, [-0.2, 1.05, 0.22]], [0.34, [-0.33, 1.52, -0.2]], [0.44, [-0.3, 1.66, -0.02]], [0.53, [-0.16, 1.62, 0.44]], [0.72, [0.12, 1.08, 0.36]], [1, [-0.2, 0.95, 0.12]]], p), 1, [1, -0.2, -0.5]); H.reach(rig, 'L', 'c', path([[0, [0.18, 1.02, 0.16]], [0.34, [0.14, 1.4, 0.46]], [0.54, [0.24, 1.08, 0.06]], [1, [0.2, 0.95, 0.1]]], p), 1, [1, -0.6, -0.2]); });
pose('hurlMid', (rig, p) => { const step = num([[0, 0], [0.34, 0.05], [0.56, 0.9], [0.8, 0.75], [1, 0]], p), tw = num([[0, 0], [0.36, -0.72], [0.56, 0.2], [0.76, 0.42], [1, 0]], p), sq = num([[0, 0.05], [0.34, 0.36], [0.56, 0.05], [0.72, 0.16], [1, 0.02]], p); legs(rig, sq, step); body(rig, 0.05 + 0.12 * sq, tw * 0.5, num([[0, 0.06], [0.34, 0.26], [0.56, 0.0], [0.74, 0.34], [1, 0.04]], p), tw * 0.7, -0.08);
  const c = path([[0, [0, 1.12, 0.3]], [0.36, [-0.17, 0.98, 0.2]], [0.48, [-0.05, 1.16, 0.3]], [0.57, [0.0, 1.42, 0.5]], [0.76, [0.02, 1.26, 0.44]], [1, [0, 1.0, 0.2]]], p), w = num([[0, 0.14], [0.57, 0.15], [0.76, 0.24], [1, 0.2]], p); H.reach(rig, 'L', 'c', [c[0] + w, c[1], c[2]], 1, [1, -0.8, -0.1]); H.reach(rig, 'R', 'c', [c[0] - w, c[1], c[2]], 1, [1, -0.8, -0.1]); });
pose('hurlHeavy', (rig, p) => { const sq = num([[0, 0.1], [0.2, 0.42], [0.42, 0.72], [0.62, 0.06], [0.76, 0.3], [1, 0.02]], p), step = num([[0, 0], [0.6, 0], [0.72, 0.75], [0.86, 0.6], [1, 0]], p); legs(rig, sq, step); body(rig, num([[0, 0.08], [0.42, 0.42], [0.62, -0.1], [0.78, 0.26], [1, 0.03]], p), 0, num([[0, 0.12], [0.42, 0.46], [0.62, -0.18], [0.78, 0.4], [1, 0.05]], p), 0, num([[0, 0], [0.42, -0.45], [0.62, 0.1], [1, 0]], p));
  const c = path([[0, [0, 1.06, 0.3]], [0.2, [0, 0.86, 0.34]], [0.42, [0, 0.72, 0.16]], [0.54, [0, 0.98, 0.42]], [0.63, [0, 1.34, 0.46]], [0.8, [0, 1.12, 0.46]], [1, [0, 1.0, 0.2]]], p), w = num([[0, 0.17], [0.63, 0.18], [0.8, 0.28], [1, 0.21]], p); H.reach(rig, 'L', 'c', [c[0] + w, c[1], c[2]], 1, [1, -0.6, -0.1]); H.reach(rig, 'R', 'c', [c[0] - w, c[1], c[2]], 1, [1, -0.6, -0.1]); });
let W = null; const th0 = Ph.throwIt, NAME = { light: 'hurlLight', mid: 'hurlMid', heavy: 'hurlHeavy' };
function release() { const w = W; W = null; const b = w && w.b, P = Game.P; if (!b) return; b.wind = 0; P.liftArms = false; if (Ph.held !== b || b.gone || Game.mode !== 'play') return; const pt = G.Lock && G.Lock.point && G.Lock.point(); th0.call(Ph); const m = b.K.m;
  if (!pt) { const sp = w.k === 'light' ? 10.2 / (1 + m / 14) : w.k === 'mid' ? 9.2 / (1 + m / 12) : 6 / (1 + m / 14), f = P.face; b.vx = sin(f) * sp + P.vx * 0.5; b.vz = cos(f) * sp + P.vz * 0.5; b.vy = w.k === 'light' ? 3.1 : w.k === 'mid' ? 3.3 : 2.6; }
  if (w.k === 'heavy' && G.Main && G.Main.shake) G.Main.shake(0.12); }
Ph.throwIt = function () { const b = Ph.held, P = Game.P; if (!b || W) return; const k = kindOf(b), s = SPEC[k], pt = G.Lock && G.Lock.point && G.Lock.point(); if (pt) P.face = Math.atan2(pt.x - P.x, pt.z - P.z);
  if (P.ride || P.swim || P.climb || P.act || !P.rig || !P.rig.world) return th0.apply(Ph, arguments); W = { b, k, t: 0, s }; b.wind = k; P.liftArms = false; if (k === 'heavy') { P.vx = P.vz = 0; } P.emote = { k: NAME[k], t: 0, dur: s.dur }; };
Ph.winding = () => W ? W.k : null;
const up0 = Ph.update; Ph.update = function (dt) { const r = up0.apply(this, arguments); if (W) { W.t += Math.min(dt || 0, 0.1); const P = Game.P, e = P.emote; if (Ph.held !== W.b) { W.b.wind = 0; W = null; } else if (W.t >= W.s.dur * W.s.rel || !e || e.k !== NAME[W.k]) release(); } return r; };
})(window.G);
