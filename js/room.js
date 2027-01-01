/* 약속의 길 — 화면 자리 (room.js)
   말풍선 · 이름표 · 「행동」 이름표 · 알림이 서로 겹치거나 요셉의 머리를 가리지 않게, 자리를 한곳에서 정해요. 규칙은 하나예요.
   · 움직이지 않는 것(할 일 상자 · 지도와 오른쪽 줄 · 알림 · 자막 · 단추)과 요셉의 머리는 늘 비워 둬요.
   · 그다음은 「행동」 이름표, 그다음 말풍선(가까운 사람부터 많아야 둘), 마지막이 사람 이름이에요.
   · 제자리가 막혔으면 가장 가까운 빈자리로 미끄러지듯 옮기고, 너무 멀리 가야 하면 잠깐 접어 둬요.
   끄기: ?room=0 */
'use strict';
(function (G) {
const Game = G.Game; if (!Game) return;
const $ = id => document.getElementById(id), M = 5;
const Rm = G.Room = { on: !/[?&]room=0\b/.test(location.search), prompt: null, bubs: [], n: 2, far: 17 };
/* ---------- 움직이지 않는 것: 이따금 다시 재요 */
const IDS = ['questBox', 'mapwrap', 'menuBtn', 'silverPill', 'clock', 'toast', 'hint', 'featCard', 'flSub', 'stVerse'], SHOW = { toast: 'show', hint: 'show', featCard: 'show', flSub: 'on', stVerse: 'on' };
let fix = [], at = -1e9, sig = '';
const box = (x0, y0, x1, y1, k) => ({ left: x0, top: y0, right: x1, bottom: y1, k });
Rm.fixed = function () { const n = performance.now(), t = $('toast'), s = (t && t.classList.contains('show') ? t.textContent : '') + ($('popBox') ? $('popBox').childElementCount : 0); if (n - at < 220 && s === sig) return fix; at = n; sig = s; fix = [];
  for (const id of IDS) { const e = $(id); if (!e || e.hidden || SHOW[id] && !e.classList.contains(SHOW[id])) continue; const r = e.getBoundingClientRect(); if (r.width > 2 && r.height > 2 && getComputedStyle(e).visibility !== 'hidden') fix.push(box(r.left, r.top, r.right, r.bottom, id)); }
  const pb = $('popBox'); if (pb) for (const e of pb.children) { const r = e.getBoundingClientRect(); if (r.width > 2 && r.height > 2) fix.push(box(r.left, r.top, r.right, r.bottom, 'pop')); }
  const rb = G.Rail && G.Rail.box; if (rb && rb.bottom > rb.top) fix.push(box(rb.left, rb.top, G.UI.W, rb.bottom, 'rail'));
  const pads = G.UI.padRects ? G.UI.padRects() : []; for (const r of pads) fix.push(box(r.left, r.top, r.right, r.bottom, 'pad')); return fix; };
/* ---------- 요셉의 머리 (화면에서) */
const hb = box(0, 0, 0, 0, 'head'); let hOk = false;
Rm.head = function () { const P = Game.P, W = P && P.rig && P.rig.world, m = W && W[G.HBI.head]; hOk = false; if (!m || P.hidden) return null; const q = G.R.project(m[12], m[13] + 0.08, m[14], G.UI.W, G.UI.H); if (!q || !(q[2] > 0)) return null; const t = G.R.project(m[12], m[13] + 0.27, m[14], G.UI.W, G.UI.H); if (!t) return null;
  const r = Math.min(110, Math.max(9, Math.abs(q[1] - t[1]))); hb.left = q[0] - r; hb.right = q[0] + r; hb.top = q[1] - r * 1.12; hb.bottom = q[1] + r; hOk = true; return hb; };
/* ---------- 가장 가까운 빈자리. x: 가운데, y: 아래 끝, hw: 너비의 반, h: 높이 */
const cx = [], cy = [], obs = [], out = [0, 0];
const free = (x, y, hw, h) => { for (const o of obs) if (x + hw > o.left - M && x - hw < o.right + M && y > o.top - M && y - h < o.bottom + M) return false; return true; };
Rm.find = function (x, y, hw, h, extra, max) { const W = G.UI.W, H = G.UI.H, top = h + 6, lo = hw + 6, hi = W - hw - 6; obs.length = 0; for (const o of Rm.fixed()) obs.push(o); if (Rm.head()) obs.push(hb); if (extra) for (const o of extra) if (o) obs.push(o);
  x = Math.max(lo, Math.min(hi, x)); y = Math.max(top, Math.min(H - 8, y)); if (free(x, y, hw, h)) { out[0] = x; out[1] = y; return out; }
  cx.length = cy.length = 0; cx.push(x); cy.push(y); for (const o of obs) { const a = o.top - M - 0.5, b = o.bottom + M + h + 0.5, c = o.left - M - hw - 0.5, d = o.right + M + hw + 0.5; if (a >= top && Math.abs(a - y) < max) cy.push(a); if (b <= H - 8 && Math.abs(b - y) < max) cy.push(b); if (c >= lo && Math.abs(c - x) < max) cx.push(c); if (d <= hi && Math.abs(d - x) < max) cx.push(d); }
  let best = 1e9; for (const X of cx) for (const Y of cy) { const c = Math.abs(X - x) * 1.1 + (Y > y ? (Y - y) * 1.5 : y - Y); if (c < best && c < max && free(X, Y, hw, h)) { best = c; out[0] = X; out[1] = Y; } } return best < 1e9 ? out : null; };
/* ---------- 한 물건의 자리: 이따금 새로 찾고, 그 사이는 부드럽게. st 는 그 물건이 들고 다니는 기억 */
Rm.seat = function (st, x, y, hw, h, extra, max, dt) { const n = performance.now(); st.age = (st.age === undefined ? 1e9 : st.age + dt); const fresh = st.on !== 1;
  if (fresh || st.age > 0.12) { st.age = 0; const q = Rm.find(x, y, hw, h, extra, max); if (!q) { st.on = 0; return null; } st.tx = q[0] - x; st.ty = q[1] - y; if (fresh) { st.dx = st.tx; st.dy = st.ty; } st.on = 1; }
  const late = Rm.head() && st.box && Rm.clash(st.box, hb), k = late ? 1 : Math.min(1, dt * 11); st.dx += (st.tx - st.dx) * k; st.dy += (st.ty - st.dy) * k; const b = st.box || (st.box = box(0, 0, 0, 0, 'seat')); const X = x + st.dx, Y = y + st.dy; b.left = X - hw; b.right = X + hw; b.top = Y - h; b.bottom = Y; b.x = X; b.y = Y; return b; };
const clash = (b, o) => o && b.right > o.left - 2 && b.left < o.right + 2 && b.bottom > o.top - 2 && b.top < o.bottom + 2; Rm.clash = clash;
/* 이름표: 위의 것들과 닿는가 */
Rm.taken = function (x, y, hw, h) { const b = { left: x - hw, right: x + hw, top: y - h, bottom: y }; if (clash(b, Rm.prompt)) return Rm.prompt; for (const o of Rm.bubs) if (clash(b, o)) return o; for (const o of fix) if (o.k !== 'pad' && clash(b, o)) return o; return hOk && clash(b, hb) ? hb : null; };
})(window.G);
