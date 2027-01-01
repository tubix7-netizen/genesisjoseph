/* 약속의 길 — v32 영화 화면 (film.js)
   요셉의 이야기를 영화로 보는 느낌을 위해 화면에서 게임 창을 걷어내요.
   · 대화: 상자 없이 위아래 검은 띠와 자막. 이름은 작게, 말씀 자리는 그 아래에. 읽을 시간이 지나면 저절로 이어지고, 누르면 바로 넘어가요.
   · 걷는 동안(프롤로그, 또는 설정이 「필요할 때만」일 때): 지도 · 할 일 · 시각이 천천히 사라져요. 멈춰 서거나, 화면 위쪽을 누르거나, 할 일이 바뀌거나, 위험하면 다시 나타나요.
   · G.Film.sub(이름, 말, 초): 게임을 멈추지 않는 자막 (길동무 이야기 along.js 가 써요). `?film=0` 이면 예전 화면이에요. */
'use strict';
(function (G) {
const Game = G.Game, UI = G.UI, EP = G.EP && G.EP.joseph, FM = G.Film = { on: false }; if (!Game || !UI || !EP || /[?&]film=0\b/.test(location.search)) return; FM.on = UI.film = true;
const $ = id => document.getElementById(id), B = document.body.classList, S = () => Game.S();
const css = document.createElement('style'); css.textContent = `
#flm{position:fixed;inset:0;z-index:18;pointer-events:none;background:linear-gradient(#000,#000) top/100% 0 no-repeat,linear-gradient(#000,#000) bottom/100% 0 no-repeat;transition:background-size .55s cubic-bezier(.3,0,.2,1)}
body.fTalk #flm{background-size:100% calc(7vh + env(safe-area-inset-top)),100% calc(21vh + env(safe-area-inset-bottom))}body.fTalk.fPick #flm{background-size:100% calc(7vh + env(safe-area-inset-top)),100% calc(34vh + env(safe-area-inset-bottom))}@media (min-aspect-ratio:1/1){body.fTalk #flm{background-size:100% 8vh,100% 23vh}body.fTalk.fPick #flm{background-size:100% 8vh,100% 44vh}}
body.fTalk #hud,body.fTalk #controls,body.fTalk #tags,body.fTalk #prompt,body.fTalk #misMark,body.fTalk #helpC,body.fTalk #hint,body.fTalk #bubbles,body.fTalk #compass,body.fTalk #keyLegend,body.fTalk #autoBtn,body.fTalk #tripBtn{opacity:0!important;pointer-events:none!important;transition:opacity .3s}
body.film #dialog{background:none!important;border:0;box-shadow:none;backdrop-filter:none!important;-webkit-backdrop-filter:none!important;padding:0 14px;gap:3px;bottom:calc(2.2vh + env(safe-area-inset-bottom));min-height:15.5vh;justify-content:flex-start;text-align:center}
body.film .d-name{align-self:center;background:none;color:#e8c77e;margin:0;padding:0;font-size:12.5px;letter-spacing:.12em;font-weight:600;text-shadow:0 1px 3px #000}
body.film .d-text{font-size:17.5px;line-height:1.55;min-height:0;color:#fbf6ea;text-shadow:0 1px 3px #000,0 0 10px rgba(0,0,0,.7);word-break:keep-all;text-wrap:balance;overflow:visible;max-height:none;animation:flIn .35s ease-out backwards}body.film .d-text.n{color:#efe3c4;font-style:normal}
body.film .d-foot{justify-content:center;min-height:0}body.film .d-ref{color:#c9ad73;font-size:11.5px}body.film .d-next{display:none}
body.film .d-choices{align-items:center;gap:6px;margin-top:6px;max-height:40vh}body.film .d-choices button{text-align:center;background:rgba(8,8,10,.62);border:0;border-bottom:1.5px solid rgba(232,199,126,.65);border-radius:2px;padding:10px 18px;min-width:56%;color:#fbf6ea}
@keyframes flIn{from{opacity:0}to{opacity:1}}
body.film #cine .top{height:calc(7vh + env(safe-area-inset-top))}body.film #cine .bot{height:calc(20.5vh + env(safe-area-inset-bottom))}body.film #cine.pre .bar,body.film #cine.nobars .bar{height:0}
body.film #cine .cbox{background:none;border:0;box-shadow:none;backdrop-filter:none;-webkit-backdrop-filter:none;padding:0 6px;gap:3px;bottom:calc(1.6vh + env(safe-area-inset-bottom));min-height:14.5vh;justify-content:flex-start}body.film #cine.nobars .cbox{min-height:0;bottom:5vh}
body.film #cine .cbox b{font-size:12.5px;letter-spacing:.12em;font-weight:600;color:#e8c77e;text-shadow:0 1px 3px #000}body.film #cine .cbox p{font-size:17.5px;line-height:1.55;color:#fbf6ea;text-shadow:0 1px 3px #000,0 0 10px rgba(0,0,0,.75);word-break:keep-all;text-wrap:balance}body.film #cine .cbox span{font-size:11.5px;color:#c9ad73}
body.film #cine .ctap{top:auto;bottom:calc(18vh + 8px);animation:flOut 5s forwards}@keyframes flOut{0%,55%{opacity:.8}100%{opacity:0}}body.film #cineSkip{opacity:.55}@media (min-aspect-ratio:1/1){body.film #cine .bot{height:21vh}body.film #cine .cbox{min-height:18vh}}
#flSub{position:fixed;left:7vw;right:7vw;bottom:calc(25.5vh + env(safe-area-inset-bottom));z-index:17;padding:10px 0;background:radial-gradient(closest-side,rgba(6,8,14,.62),rgba(6,8,14,.34) 60%,transparent);text-align:center;pointer-events:none;opacity:0;transition:opacity .3s;font-family:var(--serif);color:#fbf6ea;text-shadow:0 1px 3px #000,0 0 12px rgba(0,0,0,.85);font-size:16.5px;line-height:1.5;word-break:keep-all;text-wrap:balance}#flSub.on{opacity:1}#flSub b{display:block;font:600 12px/1.6 system-ui,sans-serif;letter-spacing:.1em;color:#e8c77e}
@media (min-aspect-ratio:1/1){#flSub{bottom:9vh;left:22vw;right:22vw}}
/* 단추가 늘 보이는 화면에서는 자막이 단추와 요셉을 가리지 않게 할 일 · 지도 바로 아래, 하늘 자리에 놓여요 */
body.padAll #flSub{bottom:auto;top:var(--laneH,26%);left:5vw;right:5vw}@media (min-aspect-ratio:1/1){body.padAll #flSub{top:calc(var(--laneH,56px) - 6px);left:29vw;right:max(29vw,calc(var(--gr) + 210px * var(--uikp,1)))}}body.padAll.padShort #flSub{padding:3px 0;font-size:14.5px;line-height:1.42}body.fSay.padAll.padShort :is(#btnJump,#btnRun,#btnQuick){opacity:.16} /* 아주 짧은 화면에서는 자막이 놓일 자리만 잠깐 비워요 */
body.busy #flSub,body.cine #flSub,body.fTalk #flSub,body.photo #flSub{opacity:0}body.fTalk #helpC,body.fTalk #featCard,body.fSay #featCard,body.fSay #helpC,body.fSay #bubbles{visibility:hidden}body.fSay.fCalm #hot,body.fSay.fCalm #btnJump:not(.fNew),body.fSay.fCalm #btnRun:not(.fNew),body.fSay.fCalm #btnCrouch:not(.fNew),body.fSay.fCalm #btnLock:not(.fNew),body.fSay.fCalm #btnFocus:not(.fNew),body.fSay.fCalm #btnAtk:not(.fNew),body.fSay.fCalm #btnGuard:not(.fNew){opacity:.1}
#questBox,#mapwrap,#clock,#silverPill,#compass,#hot,#btnJump,#btnRun,#btnCrouch,#btnLock,#btnFocus,#btnAtk,#btnGuard,#menuBtn{transition:opacity .8s}
body.fCalm #questBox,body.fCalm #mapwrap,body.fCalm #clock,body.fCalm #silverPill{opacity:0}body.fCalm #compass,body.fCalm #menuBtn,body.fCalm #hot{opacity:.32}
body.fCalm #btnJump:not(.fNew),body.fCalm #btnRun:not(.fNew),body.fCalm #btnCrouch:not(.fNew),body.fCalm #btnLock:not(.fNew),body.fCalm #btnFocus:not(.fNew),body.fCalm #btnAtk:not(.fNew),body.fCalm #btnGuard:not(.fNew){opacity:.3}`; document.head.appendChild(css);
{ const e = document.createElement('div'); e.id = 'flm'; document.body.appendChild(e); } const sb = document.createElement('div'); sb.id = 'flSub'; sb.innerHTML = '<b></b><span></span>'; document.body.appendChild(sb);
let subT = 0; FM.sub = (n, t, sec) => { sb.firstChild.textContent = n || ''; sb.lastChild.textContent = t; sb.classList.add('on'); B.add('fSay'); subT = sec || Math.max(2.4, 1.4 + t.length * 0.1); return subT; }; FM.clear = () => { subT = 0; sb.classList.remove('on'); B.remove('fSay'); }; FM.saying = () => subT > 0;
let go = 0, wake = 5, lastQ = '', lastHp = 0; FM.wake = s => { wake = Math.max(wake, s || 5); };
addEventListener('pointerdown', e => { if (e.clientY < innerHeight * 0.36) FM.wake(6); }, true);
const danger = () => { for (const a of G.Combat ? G.Combat.wild() : []) if (a.st !== 'dead' && a.st !== 'gone' && a.angry && Math.hypot(a.x - Game.P.x, a.z - Game.P.z) < 18) return true; return false; };
const mine = () => Game.mode === 'play' && Game.EP() === EP;
function tick(dt) { const m = mine(); B.toggle('film', m); const talk = m && UI.inDialog && UI.inDialog() && !(G.Cine && G.Cine.on); B.toggle('fTalk', !!talk); B.toggle('fPick', !!talk && !$('dChoices').hidden); if (!m) { B.remove('fCalm'); return; }
  if (subT > 0 && !UI.busy() && (subT = Math.max(G.Dub && G.Dub.speaking ? 0.2 : -1, subT - dt)) <= 0) FM.clear();
  const P = Game.P, q = $('qObj') ? $('qObj').textContent + (($('qList') || {}).textContent || '') : '', hp = S().hero ? S().hero.hp : 0; if (q !== lastQ) { lastQ = q; wake = Math.max(wake, 6); } if (hp < lastHp - 0.5) wake = Math.max(wake, 5); lastHp = hp;
  if (UI.busy()) return; go = P.spd > 0.5 ? Math.min(3, go + dt) : Math.max(0, go - dt * 1.2); wake -= dt; if (danger()) wake = Math.max(wake, 3); B.toggle('fCalm', (!UI.quietPad || UI.quietPad()) && wake <= 0 && (go > 1.5 || B.contains('fCalm') && go > 0.1)); }
let last = 0; const u0 = UI.frame; void u0; (function loop(t) { const dt = Math.min(0.1, (t - last) / 1000 || 0); last = t; try { tick(dt); } catch (e) { } requestAnimationFrame(loop); })(0); FM.tick = tick;
})(window.G);
