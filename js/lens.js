/* 약속의 길 — v60 초점 (lens.js)
   장면과 대화에서 초점은 화면 한가운데가 아니라 그 컷의 사람에게 맞아요. 말하는 이가 바뀌거나 사람이 다가오면 초점이 따라 옮겨 가요.
   · 먼 산과 집은 부드러워지고, 렌즈 바로 앞의 어깨 · 항아리 · 불도 살짝 흐려져 앞 · 사람 · 뒤 세 겹이 보여요.
   · 새 컷은 처음부터 맞은 채로 시작하고, 같은 컷 안에서만 0.5초쯤 걸려 옮겨요. 먼 풍경 컷은 모두 또렷해요.
   걸을 때의 카메라(v60): 천천히 걸으면 어깨 가까이 낮게 따라오고, 멈추면 조금 더 다가와 가라앉아요. 앞이 탁 트이면 물러나며 넓어져요.
   달리거나 탈 것 위에서는 발걸음과 굽이에 맞춰 아주 조금 흔들리고 기울어요. 이름난 곳에 닿으면 잠깐 넓게 보여 줘요(조작은 그대로 · CAM.arrival).
   셰이더는 js/post.js의 DOF 그대로(uLens). 낮은 화질에서는 DOF가 꺼져 있어 아무 일도 안 해요.   끄기: ?lens=0 · G.Lens.on = false */
'use strict';
(function (G) {
const Game = G.Game, Cine = G.Cine; if (!Game || !Cine) return;
const L = G.Lens = { on: !/[?&]lens=0\b/.test(location.search), d: 0, v: 0, who: null }, out = [0, 0, 0, 0], hyp = Math.hypot, clamp = (v, a, b) => v < a ? a : v > b ? b : v;
let shot = null, cx = 0, cy = 0, cz = 0, near = 0;
/* how far before the lens (along the view) is this head? null = not in the picture */
function depth(S, id) { const h = G.Dop && G.Dop.head(id); if (!h) return null; let dx = S.target[0] - S.cam[0], dy = S.target[1] - S.cam[1], dz = S.target[2] - S.cam[2]; const l = hyp(dx, dy, dz) || 1; dx /= l; dy /= l; dz /= l;
  const ax = h[0] - S.cam[0], ay = h[1] - S.cam[1], az = h[2] - S.cam[2], z = ax * dx + ay * dy + az * dz, off = hyp(ax - dx * z, ay - dy * z, az - dz * z); return z > 0.5 && z < 26 && off < z * 0.62 ? z : null; }
function subject(S, sh, fd) { // whose face is this take about?
  if (sh) { if (sh.focus !== undefined) { const f = typeof sh.focus === 'function' ? sh.focus(Cine.t) : sh.focus; if (typeof f === 'number') return f; if (Array.isArray(f)) return hyp(f[0] - S.cam[0], f[1] - S.cam[1], f[2] - S.cam[2]); if (f) { const z = depth(S, f); if (z) return z; } }
    if (sh.n && sh.t && !sh.voiceOver) { const id = sh.actorId || G.Shot.byName(sh.n), z = id && depth(S, id); if (z) return z; }
    const q = G.Dop && G.Dop.cur; if (q && q.sh === sh && q.S) { let z = null; for (const id of q.S.ids) { const d = depth(S, id); if (d && (!z || d < z)) z = d; } if (z) return z; } return fd; }
  const s = G.UI.speaker && G.UI.speaker(), id = s && G.Shot.byName(s), z = id && depth(S, id); return z || fd; }
L.pull = function (pk, S, fd, dt) {
  const sh = Cine.on ? Cine.shots[Cine.i] : null, film = !!sh || Game.cineOn; if (!L.on || !film && !(Game.dlgW > 0.02)) { pk.lens = null; shot = null; L.d = 0; return false; }
  const want = clamp(subject(S, sh, fd), 1.2, 24), c = S.cam, jump = hyp(c[0] - cx, c[1] - cy, c[2] - cz) > 0.9; cx = c[0]; cy = c[1]; cz = c[2];
  if (!L.d || jump && (shot !== sh || !sh)) { L.d = want; L.v = 0; } else { const w = 5.5, e = Math.exp(-w * dt), x = L.d - want, j = L.v + w * x; L.d = want + (x + j * dt) * e; L.v = (L.v - w * j * dt) * e; } /* a critically damped pull: it starts softly and never overshoots */
  shot = sh; const d = pk.dofDist = L.d, wide = clamp((d - 6.5) / 4.5, 0, 1), th = Math.tan((S.fov || 0.8) / 2), tele = clamp(0.42 / Math.max(0.2, th), 0.7, 1.4);
  out[0] = (d * 1.2 + 0.75) * (1 - wide) + (d * 1.35 + 1.2) * wide; out[1] = (d * 2.6 + 8 / tele) * (1 - wide) + (d * 3.2 + 9) * wide;
  pk.lensK = 0.9 - 0.6 * wide; near += ((d > 1.9 ? 1 - wide : 0) - near) * Math.min(1, dt * 4); out[2] = d * 0.22 * near; out[3] = near > 0.02 ? Math.min(d * 0.64, d - 0.75) * near : 0; if (out[3] <= out[2] + 0.02) out[3] = 0;
  pk.lens = out; return true; };

// ------------------------------------------------------------------ 걸을 때
const W0 = { d: 1, h: 0, f: 0, s: 0, b: 0 }; let calm = 0, rest = 0, open = 0, wantO = 0, tO = 0, ph = 0, yw = null, lean = 0;
/* is the land open before the lens? Five steps out along the view: nothing higher than his eyes, and better still if it falls away */
function vista(P, CAM, W) { const sx = -Math.sin(CAM.yaw), sz = -Math.cos(CAM.yaw); if (W.ray && W.ray(P.x, P.y + 1.9, P.z, P.x + sx * 26, P.y + 1.9, P.z + sz * 26) < 1) return 0; for (const c of W.canopies || []) { const dx = c.x - P.x, dz = c.z - P.z, q = dx * sx + dz * sz; if (q > 1 && q < 34 && Math.abs(dx * sz - dz * sx) < c.r + 0.5 + q * 0.09) return 0; } let fall = 0; for (const r of [12, 24, 42, 64, 90]) { const x = P.x + sx * r, z = P.z + sz * r; if (Math.abs(x) > W.half || Math.abs(z) > W.half) break; const h = W.heightAt(x, z) - P.y; if (h > 1.7 + r * 0.03) return 0; fall = Math.max(fall, -h); } return 0.35 + 0.65 * clamp(fall / 6, 0, 1); }
const ease = (a, b, r, dt) => a + (b - a) * (1 - Math.exp(-r * dt));
L.walk = function (P, CAM, W, dt, live, aim, cave) {
  const o = W0; if (!L.on || cave || !(dt > 0)) { o.d = 1; o.h = o.f = o.s = o.b = 0; L.roll = 0; return o; }
  const sp = P.spd || 0, ride = !!P.ride || !!(Game.S().q && Game.S().q.riding), room = P.indoor || Game.cineOn || Game.dlgW > 0.02 || P.act || P.downed || P.swim || P.climb;
  calm = ease(calm, !room && !ride && sp > 0.3 && sp < 3 ? 1 : 0, sp < 3 ? 0.9 : 2.2, dt); rest = ease(rest, !room && !ride && sp < 0.15 && !live ? 1 : 0, sp < 0.15 ? 0.55 : 1.8, dt);
  if ((tO -= dt) <= 0) { tO = 0.45; wantO = room || sp > 5.4 && !ride ? 0 : vista(P, CAM, W); } open = ease(open, wantO, wantO > open ? 0.7 : 1.3, dt);
  const k = 1 - 0.55 * open; /* (before a wide land he is not pressed close) */
  o.d = 1 - (0.10 * calm + 0.07 * rest) * k + 0.13 * open; o.h = -(0.09 * calm + 0.05 * rest) * k + 0.05 * open; o.f = 0.035 * open - 0.02 * rest * k;
  const fast = clamp((sp - 3.4) / 2.6, 0, 1); if (ride) { ph += dt * (3.2 + Math.min(sp, 9) * 0.85); o.b = Math.sin(ph) * 0.011 * clamp(sp / 5, 0, 1); o.s = Math.sin(ph * 0.5 + 0.6) * 0.016 * clamp(sp / 5, 0, 1); } else { o.b = 0; o.s = Math.sin(P.phase || 0) * 0.016 * fast; }
  const f = P.face || 0, turn = yw === null ? 0 : Math.atan2(Math.sin(f - yw), Math.cos(f - yw)) / dt; yw = f; const w = (fast || (ride && sp > 2 ? 0.8 : 0)) * (1 - aim); lean = ease(lean, clamp(turn, -2.2, 2.2) * (ride ? 0.016 : 0.009) * w, 3.2, dt); L.roll = Math.abs(lean) < 1e-4 ? 0 : lean;
  return o; };
L.state = () => ({ calm, rest, open, lean });
})(window.G);
