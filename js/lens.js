/* 약속의 길 — v60 초점 (lens.js)
   장면과 대화에서 초점은 화면 한가운데가 아니라 그 컷의 사람에게 맞아요. 말하는 이가 바뀌거나 사람이 다가오면 초점이 따라 옮겨 가요.
   · 먼 산과 집은 부드러워지고, 렌즈 바로 앞의 어깨 · 항아리 · 불도 살짝 흐려져 앞 · 사람 · 뒤 세 겹이 보여요.
   · 새 컷은 처음부터 맞은 채로 시작하고, 같은 컷 안에서만 0.5초쯤 걸려 옮겨요. 먼 풍경 컷은 모두 또렷해요.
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
})(window.G);
