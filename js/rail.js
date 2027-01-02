/* 약속의 길 — v18.41 오른쪽 줄 규칙.
   지도(와 둘레 고리) 바로 아래부터, 보이는 것만 이 우선순위대로 한 줄씩 쌓아요. 서로 겹치지 않아요.
     1 거리(미터기) · 2 자동 이동 · 3 꿈의 세계/현실 세계 · 4 더위·추위·젖음 · 5 별자리 · 6 얻은 물건 알림
   v18.40에서 폰에서만 겹쳤던 까닭: 화면 글자·버튼 크기(--uik)가 #hud에 CSS zoom으로 걸려 있어서, 화면 좌표를 그대로 top에
   넣으면 그 배율만큼 어긋났어요. 이제 요소마다 실제 배율로 나눠서 넣어요. 보이는 것이 바뀌면 바로 다시 줄을 세워요. */
'use strict';
(function (G) {
const ORDER = ['#compass', '#autoBtn', '#tripBtn', '#dreamBtn', '#climChip', '#starBtn', '#gains'];
const GAP = 6;
const $ = s => document.querySelector(s);
const shown = e => !!e && e.isConnected && !e.hidden && e.style.display !== 'none' && e.style.visibility !== 'hidden' && !e.closest('[hidden]');
const zoomOf = e => { const w = e.offsetWidth; if (!w) return 1; const r = e.getBoundingClientRect().width; return r > 0 ? r / w : 1; };
function anchor() { const mw = document.getElementById('mapwrap'); if (!mw || !shown(mw) || !mw.offsetWidth) return null; let b = mw.getBoundingClientRect().bottom; mw.querySelectorAll('.core').forEach(c => { const r = c.getBoundingClientRect(); if (r.height) b = Math.max(b, r.bottom); }); return b; }
/* v41 what he has just got goes under a notice that is up, never on it */
const NOTES = ['popBox', 'featCard', 'toast', 'hint']; function clear(y, e, left) { const h = e.offsetHeight, l = e.getBoundingClientRect().left; for (const id of NOTES) { const n = document.getElementById(id); if (!n || n.hidden || !(id === 'popBox' ? n.children.length : n.classList.contains('show'))) continue; const r = n.getBoundingClientRect(); if (r.height && r.right > l - 4 && r.top < y + h && r.bottom > y) y = r.bottom + GAP; } return y; }
let sig = '', last = 0; G.Rail = G.Rail || { box: null };
function lay(force) { const els = ORDER.map($), vis = els.map(e => shown(e)); /* (no layout reads here: this runs every frame) */
  // Wide layouts center the compass at the top. Treating it as a
  // right-column item pushed it down over the actor and the next ledge.
  if(innerWidth>innerHeight && els[0]){
    vis[0]=false;
    if(els[0].style.top)els[0].style.top='';
  }
  const tst = document.getElementById('toast'), tOn = !!(tst && shown(tst) && tst.classList.contains('show'));
  const s = document.body.className+document.documentElement.style.getPropertyValue("--uik")+vis.map((v, i) => v ? (els[i].id + (els[i].textContent || '').length) : '').join('|') + '|' + innerWidth + 'x' + innerHeight + '|t' + (tOn ? tst.className + tst.textContent.length : 0) + '|p' + ((document.getElementById('popBox') || {}).childElementCount | 0);
  const now = performance.now(); if (!force && s === sig && now - last < 600) return; sig = s; last = now;
  let y = anchor(); if (y === null) { for (const e of els) if (e && e.style.top) e.style.top = ''; G.Rail.box = null; return; } const y0 = y; y += GAP; let left = document.getElementById('mapwrap').getBoundingClientRect().left;
  for (let i = 0; i < els.length; i++) { const e = els[i]; if (!e || !vis[i] || !e.offsetHeight) continue; if (e.id === 'gains') y = clear(y, e, left); const k = zoomOf(e) || 1; if (e.id === 'starBtn') { if (e.style.right) e.style.right = ''; const r = e.getBoundingClientRect(); if (y > y0 + GAP && y + r.height + 4 > padTop(r, y0)) { let l = innerWidth; for (let j = 0; j < i; j++) if (vis[j] && els[j].offsetHeight) l = Math.min(l, els[j].getBoundingClientRect().left); e.style.top = ((y0 + GAP) / k).toFixed(1) + 'px'; e.style.right = ((innerWidth - l + 8) / k).toFixed(1) + 'px'; left = Math.min(left, e.getBoundingClientRect().left); continue; } } const want = (y / k).toFixed(1) + 'px';
    if (e.style.top !== want) e.style.top = want; if (e.style.bottom) e.style.bottom = 'auto';
    const rr = e.getBoundingClientRect(); if (e.id !== 'gains') { y = Math.max(y,rr.bottom) + GAP; if (rr.width) left = Math.min(left, rr.left); } }
  G.Rail.box = { left, top: y0, bottom: y }; /* v18.42 the right column's box: speech bubbles and the wide notice keep out of it */
  if (tst) { const st = tst.style, was = st.top; let want = ''; if (tOn) { /* 재는 동안은 미끄러짐을 꺼요: 아직 움직이는 자리를 재면 비킨 줄 알고 도로 「따뜻함」 위로 올라왔어요 */
      st.transition = 'none'; st.top = ''; st.left = ''; st.removeProperty('max-width'); const r = tst.getBoundingClientRect(); if (r.right > left - 4 && r.top < y && r.bottom > y0) { const z = zoomOf(tst) || 1; let pl = 0; if (innerHeight > innerWidth) for (const q of G.UI.padRects ? G.UI.padRects() : []) if (q.left < 40 && q.right < innerWidth / 2 && q.top < r.top + r.height * 1.5 + 8 && q.bottom > r.top) pl = Math.max(pl, q.right); /* 왼쪽 단추 줄이 이 높이까지 올라왔을 때만 비켜요 */ const room = left - 8 - Math.max(8, pl + 4);
        if (room >= 190) { st.left = ((left - 8 - room / 2) / z).toFixed(1) + 'px'; st.setProperty('max-width', (room / z).toFixed(1) + 'px', 'important'); } /* 오른쪽 줄 왼편에 좁혀 놓아요: 아래로 밀면 요셉의 머리를 덮어요 */ else want = ((y + GAP) / z).toFixed(1) + 'px'; }
      st.top = was; void tst.offsetWidth; st.transition = ''; } if (was !== want) st.top = want; } }
/* 줄이 길어 아래쪽 단추(퀵슬롯 · 점프 · 오른쪽 스틱)에 닿을 때 별자리는 줄 왼쪽, 거리와 같은 높이에 놓여요 */
const padTop = (r, y0) => { let t = innerHeight; for (const id of ['btnQuick', 'btnJump', 'stickR']) { const q = document.getElementById(id); if (!shown(q) || !q.offsetHeight) continue; const b = q.getBoundingClientRect(); if (b.right > r.left - 4 && b.left < r.right + 4 && b.bottom > y0) t = Math.min(t, b.top); } return t; };
let odd = 0; function tick() { if (odd ^= 1) try { lay(false); } catch (e) { } requestAnimationFrame(tick); }
requestAnimationFrame(tick);
addEventListener('resize', () => setTimeout(() => lay(true), 60));
G.Rail = Object.assign(G.Rail || {}, { lay: () => lay(true) });
})(window.G);
