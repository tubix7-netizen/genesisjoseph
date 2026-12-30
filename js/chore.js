/* 약속의 길 — v46 하던 일 (chore.js)
   · 일을 시작하면 무엇을 · 어디로 · 어떻게 그만두는지가 할 일 칸에 바로 나와요. 화살표와 지도도 그 자리를 가리켜요.
   · 무엇을 지고 있으면 손 단추가 「빈손」이 아니라 그 물건을 보여 주고, 누르면 내려놓아요.
   · 화면이 비어 있을 때도 할 일 한 줄과 방향 · 거리는 흐리게 남아요(설정 → 도움말 표시 → 끄기로 없앨 수 있어요).
   API: G.Chore.set({ key, t, sub, goal:()=>({x,z}), item, stop }) · G.Chore.end(key) · G.Chore.on */
'use strict';
(function (G) {
const Game = G.Game, UI = G.UI; if (!Game || !UI) return; const Ch = G.Chore = { on: null }, $ = id => document.getElementById(id), B = document.body.classList;
const show = n => { if (G.Still) G.Still.hud = Math.max(G.Still.hud, n); };
Ch.set = function (o) { const was = Ch.on && Ch.on.key; Ch.on = o; if (was !== o.key) show(9); else show(4); UI.hud(); };
Ch.end = function (key) { if (!Ch.on || (key && Ch.on.key !== key)) return; Ch.on = null; show(3); UI.hud(); };
Ch.stop = function () { const o = Ch.on; if (!o) return false; Ch.on = null; if (o.stop) o.stop(); UI.hud(); return true; };
/* what is on his back or in his arms */
const LOADN = { sack: '곡식 자루', basket: '바구니', jar: '항아리', jarHead: '물동이', fish: '물고기', head: '짐' };
Ch.load = () => { const p = Game.P; return Ch.on && Ch.on.item ? Ch.on.item : p.carry ? LOADN[p.carry] || '짐' : G.Phys && G.Phys.held ? '들고 있는 것' : null; };

const t0 = Game.target; Game.target = function () { const o = Ch.on, g = o && o.goal && o.goal(); return g ? { x: g.x, z: g.z, chore: true } : t0.apply(this, arguments); };
const q0 = UI.quest; UI.quest = function () { const r = q0.apply(this, arguments), o = Ch.on; if (o) { $('qCh').textContent = '하던 일'; $('qObj').textContent = typeof o.t === 'function' ? o.t() : o.t; $('qList').innerHTML = ''; const d = document.createElement('div'), s = document.createElement('span'); s.textContent = o.sub || ''; d.appendChild(s); $('qList').appendChild(d); } return r; };
/* the hand button tells the truth: what he bears, and a press puts it down */
const h0 = UI.hud; UI.hud = function () { const r = h0.apply(this, arguments), l = Game.S() && Ch.load(), b = $('handBtn'); if (l && b) { b.hidden = false; const k = 'load:' + l; if (b.dataset.l !== k) { b.dataset.l = k; b.textContent = l; } } return r; };
const hb = $('handBtn'), hc = hb && hb.onclick; if (hb) hb.onclick = function () { if (UI.busy() || (G.Cine && G.Cine.on)) return; const l = Ch.load(); if (!l) return hc.apply(this, arguments); if (Ch.on && Ch.on.stop) { Ch.stop(); return; } UI.toast(`${l}을(를) 들고 있어요 · 가야 할 곳에 내려놓아요`); };
/* the main button always offers a way out when nothing nearer is there */
Game.CTX.push(function () { const o = Ch.on, p = Game.P; if (!o || !o.stop || p.act || Game.cineOn || UI.busy()) return null; return [{ d: 9, label: o.quit || '그만하기', x: p.x, z: p.z, y: 1, key: 'choreQuit', noMagnet: true, use: Ch.stop }]; });

// ------------------------------------------------------------------ one quiet line: what now, which way, how far
const css = document.createElement('style'); css.textContent = `
#qNext{display:none}
#questBox .q-list .now,#questBox .q-side .now{color:#ffe5aa;font-weight:700}
body.st.stLine:not(.stHud) #questBox{
  opacity:.97!important;background:linear-gradient(100deg,#1c1914bc,#221c1873)!important;
  border-radius:5px 12px 12px 5px;border-left:2px solid #f5cf86;padding:7px 10px;
  max-width:min(52vw,330px);text-shadow:0 1px 3px #110a02;pointer-events:auto!important}
body.st.stLine:not(.stHud) #questBox.sideGoal{border-left-color:#9cdeee}
body.st.stLine:not(.stHud) #questBox>*:not(#qNext){display:none!important}
body.st.stLine:not(.stHud) #questBox:has(#qNext:empty){display:none}
body.st.stLine:not(.stHud) #qNext{display:block;line-height:1.43;font-size:14px;font-weight:650;word-break:keep-all;overflow-wrap:anywhere;text-wrap:pretty;color:#fff7de}
body.st.stLine:not(.stHud) #questBox.sideGoal #qNext{color:#dbf5ff}
body.st.byTrunk #controls #btnJump:not([hidden]){opacity:.92!important;pointer-events:auto!important;border-color:#ffe6a8}
body.st.stLine:not(.stHud) #compass{opacity:.74!important}
body.needDream #dreamBtn{opacity:1!important;visibility:visible!important;animation:chDream 1.3s ease-in-out infinite}@keyframes chDream{50%{box-shadow:0 0 0 7px #ffe9b855,0 0 22px #ffd88a}}`; document.head.appendChild(css);
// Keep one actionable line when the expanded HUD recedes. A tracked
// request owns that line until it is turned in or the player switches goals.
const nextLine=document.createElement('div');nextLine.id='qNext';
const box=$('questBox');box.append(nextLine);
function nextStep(){
  const side=!Ch.on&&box.classList.contains('sideGoal')&&!$('qSide').hidden;
  const list=side?$('qSide'):$('qList');
  const row=side?list.querySelector('.next,span:not(.ok)'):list.querySelector('div:not(.ok)');
  const label=(side?row:row?.querySelector('span'))?.textContent?.replace(/^[·→✓]\s*/,'')||
    (side?list.querySelector('b')?.textContent:$('qObj').textContent)||'';
  if(nextLine.textContent!==label)nextLine.textContent=label;
  const prev=box.querySelector('.now');
  if(prev!==row){prev?.classList.remove('now');row?.classList.add('now');}
  return (side?'side':'story')+'|'+label;
}
let t = 0, k0 = '', far = 0, idle = 0; const u0 = UI.frame; let last = performance.now();
UI.frame = function () { const r = u0.apply(this, arguments), n = performance.now(), dt = Math.min(0.2, (n - last) / 1000); last = n; if ((t -= dt) > 0) return r; t = 0.3; const s = Game.S(), play = Game.mode === 'play' && s && !UI.busy() && !Game.cineOn; B.toggle('stLine', !!play && Game.SET.help !== 'off');
  B.toggle('byTrunk',!!play&&s.step==='p_road'&&Math.abs(Game.P.x-181.1)<4.6&&Math.abs(Game.P.z-84)<4);
  B.toggle('needDream', !!play && s.step === 'c3_dreams' && !!(s.q && s.q.dreamGo) && !(G.DW && G.DW.on())); if (!play) return r; const g = Game.curTarget, k = s.step + '|' + nextStep(), d = g ? Math.hypot(g.x - Game.P.x, g.z - Game.P.z) : 0;
  if (k !== k0) { if(k0 && Game.SET.help!=='off')show(5.5); k0 = k; far = d; idle = 0; } else if (g) { if (d < far - 6) { far = d; idle = 0; } else { idle += 0.3; if (idle > 25) { idle = 0; far = d; show(6); } } } /* no nearer for a while: the whole box and the map come back */
  return r; };
})(window.G);
