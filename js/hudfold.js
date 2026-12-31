/* 약속의 길 — 왼쪽 단추 접기 (v18.48)
   세로 화면 왼쪽에 쌓이는 단추(수레 부르기 · 동작 · 손에 든 것 · 물 …)를 「접기」 한 번으로 가방만 남기고 숨겨요.
   다시 누르면 펴져요. 고른 대로 기억해요(localStorage genesisHotFold). 기본은 펴진 채예요.
   단추가 많거나 화면이 작을 때 줄을 맞추는 일도 여기서 해요(아래 fit). 「집중」과 할 일 상자, 스틱에 닿지 않게요. */
'use strict';
(function (G) {
const hot = document.getElementById('hot'), Game = G.Game; if (!hot || !Game) return;
const KEY = 'genesisHotFold'; let on = false; try { on = localStorage.getItem(KEY) === '1'; } catch (e) { }
const css = document.createElement('style');
css.textContent = '#hotFoldBtn{display:none}@media (max-aspect-ratio:1/1){#hotFoldBtn{display:flex;min-height:30px;padding:4px 10px;font-size:12px;border-style:dashed}body.hotFold #hot>button:not(#bagBtn):not(#hotFoldBtn){display:none!important}}'; // only the portrait column folds; in landscape the row along the bottom is left alone
document.head.appendChild(css);
const b = document.createElement('button'); b.id = 'hotFoldBtn'; b.type = 'button';
const paint = () => { document.body.classList.toggle('hotFold', on); b.textContent = on ? '펴기 ▸' : '접기 ▾'; b.setAttribute('aria-label', on ? '단추 펴기' : '단추 접기'); };
b.addEventListener('pointerdown', e => e.stopPropagation()); b.addEventListener('click', e => { /* 손을 뗄 때 접고 펴요: 누르는 순간 줄이 움직이면 손가락 밑에 온 다른 단추(손 도구)까지 눌렸어요 */ e.preventDefault(); e.stopPropagation(); on = !on; try { localStorage.setItem(KEY, on ? '1' : '0'); } catch (e2) { } paint(); if (G.Audio) G.Audio.sfx('blip', { vol: 0.4 }); });
/* other modules add their buttons to #hot later: keep this one last, so it sits on top of the column */
const place = () => { if (hot.lastElementChild !== b) hot.appendChild(b); };
place(); paint(); setInterval(place, 3000);

/* ---- 줄 맞춤 ----
   세로 화면: 줄이 할 일 상자에 닿을 만큼 길면 먼저 간격을 조이고, 그래도 넘치면 위쪽 단추를 「집중」 위에서 시작하는 둘째 줄로 옮겨요.
   가로 화면: 아랫줄이 두 줄을 넘으면 간격을 조이고, 그래도 넘치면 조금 작게 그려요.
   이름이 길어 세 줄이 되거나 낱말이 잘리면 작은 그림을 빼고 글자만 남겨요. 보이는 단추나 화면 크기가 달라질 때만 다시 재요. */
{ const st = document.createElement('style'); st.textContent = `.hot.tight{gap:4px}@media (min-aspect-ratio:1/1){.hot.tight{gap:5px}.hot.tight button,.hot.tight button.xb{max-width:78px;padding:3px 6px;gap:4px;font-size:12px}}
#hot button.c2{position:absolute;left:84px;width:78px}body.tdFoe #hot button.c2,body.fSay.padAll #hot button.c2{visibility:hidden} /* 싸울 때 「막기」가 설 자리, 자막이 뜨는 동안에는 글이 놓일 자리 */
body.padAll:is(.padHigh,.padLow) :is(#toast,#hint,#featCard){left:calc(50% + var(--padL,0px) / 2 / var(--uik,1));max-width:calc(100% - (var(--padL,0px) + 20px) / var(--uik,1))!important}body.padAll:is(.padHigh,.padLow) #popBox{left:calc(50% + var(--padL,0px) / 2);max-width:calc(100% - var(--padL,0px) - 20px)}body.padAll:is(.padHigh,.padLow) #popBox>*{max-width:100%!important} /* padLow: 자막 밑으로 밀려 내려온 알림이 줄에 닿을 때 (stage.js) */
body.padAll.padHigh :is(#flSub,#helpC){left:calc(var(--padL,94px) + 8px);right:12px}`; document.head.appendChild(st); }
const UI = G.UI, G2 = G.HotFit = { top: 1e9 }, B = document.body.classList, tallM = matchMedia('(max-aspect-ratio:1/1)'), $ = id => document.getElementById(id), pen = document.createElement('canvas').getContext('2d'); let sig = '', qKey = '', qLow = 0;
const lines = (ws, room, sp) => { let n = 1, x = 0; for (const w of ws) { if (w > room) return 9; if (x && x + sp + w > room) { n++; x = w; } else x += (x ? sp : 0) + w; } return n; };
function fit(force) {
  if (!Game.S() || Game.mode !== 'play' || !force && UI.busy()) return; const W = innerWidth, H = innerHeight, k = UI.padK || UI.uiK || 1, tall = tallM.matches, vis = [...hot.children].filter(e => getComputedStyle(e).display !== 'none');
  if (tall) { const q = $('questBox'), key = $('qObj').textContent + W + k; if (key !== qKey) { qKey = key; qLow = 0; } if (q && !q.hidden && q.offsetHeight) { const y = q.getBoundingClientRect().bottom; qLow = Math.max(qLow, q.classList.contains('slim') ? y : Math.min(y, H * 0.4)); } } /* 할 일 상자가 펼쳐졌을 때의 아래 끝 */
  const lane = tall ? parseFloat(document.documentElement.style.getPropertyValue('--laneH')) || H * 0.3 : 0, s = [tall, W, H, k.toFixed(3), Math.round(tall ? qLow : 0), lane / 12 | 0, ...vis.map(e => e.id + e.textContent)].join('|'); if (s === sig) return; sig = s;
  B.toggle('padNar', tall && W / k < 376); hot.classList.remove('tight'); hot.style.transform = hot.style.maxWidth = ''; for (const e of hot.children) { e.classList.remove('c2'); e.style.bottom = ''; }
  if (vis.length) { const c = getComputedStyle(vis[0]); pen.font = `${c.fontWeight} ${c.fontSize} ${c.fontFamily}`; }
  for (const e of vis) { const dot = e.querySelector('.liq'), t = e.textContent.trim(); e.classList.remove('noIc'); if (!tall || !(dot || e.querySelector('svg')) || e.querySelector('.wbar') || t.length < 4) continue; const ws = t.split(/\s+/).map(w => pen.measureText(w).width * 1.01 + 0.5), a = lines(ws, dot ? 46 : 41, 5); if (a > 2 && lines(ws, 65, 5) < a) e.classList.add('noIc'); }
  if (!vis.length) { B.remove('padHigh'); G2.top = 1e9; return; }
  try { rows(vis, tall, H, k); } finally { const all = vis.filter(e => !e.classList.contains('c2')).map(e => e.getBoundingClientRect()), r = all.filter(q => q.top < lane + 130); G2.top = tall && all.length ? Math.min(...all.map(q => q.top)) : 1e9; B.toggle('padHigh', tall && r.length > 0); B.toggle('padShort', tall && H - 278 * k < lane + 120); document.documentElement.style.setProperty('--padL', (tall && all.length ? Math.round(Math.max(...all.map(q => q.right))) : 0) + 'px'); } /* 줄이 높이 올라오는 작은 화면에서는 자막과 알림이 그 오른쪽에 놓여요 */
}
function rows(vis, tall, H, k) {
  if (tall) { const room = H / k - parseFloat(getComputedStyle(hot).bottom) - qLow / k - 8, hs = vis.map(e => e.offsetHeight), need = g => hs.reduce((a, h) => a + h + g, -g); if (need(7) <= room) return; hot.classList.add('tight'); if (need(4) <= room) return;
    let y = 0, i = 0; for (; i < vis.length; i++) { const n = y + hs[i] + (i ? 4 : 0); if (n > room && i > 1) break; y = n; }
    for (let b = 65; i < vis.length; i++) { vis[i].classList.add('c2'); vis[i].style.bottom = b + 'px'; b += hs[i] + 4; } return; }
  const two = () => hot.offsetHeight <= 100; if (two()) return; hot.classList.add('tight'); if (two()) return; const bc = getComputedStyle(document.body), room = Math.max(160, hot.parentNode.offsetWidth - parseFloat(bc.paddingLeft) - parseFloat(bc.paddingRight) - 424); for (const z of [0.92, 0.84, 0.76, 0.7]) { hot.style.maxWidth = room / z + 'px'; hot.style.transform = `translateX(-50%) scale(${z})`; hot.style.transformOrigin = '50% 100%'; if (hot.offsetHeight * z <= 100) break; }
}
G2.fit = () => { sig = ''; fit(true); }; setInterval(() => { try { fit(); } catch (e) { if (!G2.err) { G2.err = 1; console.error('hotfit', e); } } }, 350); addEventListener('resize', () => setTimeout(() => { try { G2.fit(); } catch (e) { } }, 80));
})(window.G);
