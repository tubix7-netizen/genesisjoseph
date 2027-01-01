/* 약속의 길 — v34 빈 화면 (still.js)
   화면에는 풍경과 요셉만 남겨요. 단추 · 지도 · 이름표는 필요한 순간에만 나왔다가 사라져요.
   (물러나는 것은 UI.quietPad()가 참일 때만: 기본은 프롤로그. 1장부터는 단추가 모두 제자리에 있고, 이 파일의 유리 단추 · 세피아 지도 같은 모양새만 남아요.)
   · 손을 대지 않으면: 아무것도 없음. 화면 맨 위를 누르면 할 일 · 지도 · 시각이 잠깐 나와요.
   · 걷는 동안: 달리기와 점프만 흐리게. 할 수 있는 일이 가까이 있으면 「행동」만 또렷하게.
   · 오른쪽 아래 작은 점 : 나머지 단추(가방 · 조준 · 앉기 …)를 잠깐 꺼내요. 싸움 · 탈것 · 조준 중에는 필요한 것이 저절로 나와요.
   · 알림은 상자 없이 글자로만. `?still=0` 이면 예전 화면이에요. */
'use strict';
(function (G) {
const Game = G.Game, UI = G.UI; if (!Game || !UI || !G.Film || !G.Film.on || /[?&]still=0\b/.test(location.search)) return;
const T = G.Still = { hud: 7, act: 0 }, $ = id => document.getElementById(id), B = document.body.classList;
const REST = ['#btnCrouch', '#btnLock', '#btnFocus', '#btnAtk', '#btnGuard', '#hot', '#hotFoldBtn', '#emoBtn', '#starBtn'], not = s => s + ':not(.fNew)';
const css = document.createElement('style'); css.textContent = `
body.st #questBox,body.st #mapwrap,body.st #compass,body.st #clock,body.st #silverPill,body.st #menuBtn,body.st #tags,body.st #tripBtn,body.st #controls .stick,body.st #btnJump,body.st #btnRun,body.st #btnA,body.st #climChip,${REST.map(s => 'body.st ' + s).join(',')}{transition:opacity .6s!important}
body.st:not(.stHud) #questBox,body.st:not(.stHud) #mapwrap,body.st:not(.stHud) #compass,body.st:not(.stHud) #clock,body.st:not(.stHud) #silverPill,body.st:not(.stHud) #menuBtn,body.st:not(.stHud) #climChip,body.st:not(.stHud) #tripBtn:not(.fNew){opacity:0!important;pointer-events:none!important}
body.st:not(.stHud):not(.stAct) #tags{opacity:0!important}
${REST.map(s => 'body.st:not(.stAct) ' + not(s)).join(',')}{opacity:0!important;pointer-events:none!important}
body.st:not(.stAct) #btnJump:not(.fNew),body.st:not(.stAct) #btnRun:not(.fNew){opacity:0!important;pointer-events:none!important}body.st.stGo:not(.stAct) #btnJump:not(.fNew),body.st.stGo:not(.stAct) #btnRun:not(.fNew){opacity:.34!important;pointer-events:auto!important}
body.st:not(.padAll) #btnA.off:not(.fNew){opacity:0!important}
body.st .cbtn{background:rgba(10,9,8,.34);border:1.5px solid rgba(240,230,210,.42);box-shadow:none;color:#f2ead9;text-shadow:0 1px 3px #000}body.st #btnA:not(.off){background:rgba(16,13,10,.5);border-color:rgba(240,230,210,.8)}
body.st #controls .stick{background:none;border:1.5px solid rgba(240,230,210,.16);box-shadow:none}body.st #controls .stick .knob{background:rgba(240,230,210,.2);box-shadow:none;border:0}
body.st #zoneR .stick{opacity:0}body.st.stAct #zoneR .stick{opacity:1}body.st.stGo #zoneL .stick{opacity:.55}
body.st #questBox{background:linear-gradient(90deg,rgba(6,5,4,.55),rgba(6,5,4,.22) 65%,transparent)!important;border:0;border-radius:0;box-shadow:none;backdrop-filter:none!important;-webkit-backdrop-filter:none!important}body.st #questBox .q-ch{color:#cdb88c;letter-spacing:.08em}body.st #questBox .q-obj{font-family:var(--serif);text-shadow:0 1px 4px #000}
body.st .pill,body.st .mbtn,body.st #compass{background:none!important;border:0!important;box-shadow:none!important;text-shadow:0 1px 3px #000,0 0 8px rgba(0,0,0,.7)}
body.st #mapwrap canvas{filter:sepia(.55) saturate(.7) brightness(.92)}
body.st #toast,body.st #hint,body.st #popBox>*,body.st #featCard,body.st #helpC{background:linear-gradient(90deg,transparent,rgba(6,5,4,.58) 18%,rgba(6,5,4,.58) 82%,transparent)!important;border:0!important;border-radius:0!important;box-shadow:none!important;backdrop-filter:none!important;-webkit-backdrop-filter:none!important;font-family:var(--serif);text-shadow:0 1px 3px #000}
body.st #popBox i,body.st #featCard i,body.st #hint i,body.st #featCard small{display:none!important}body.st #popBox>*{padding:6px 34px!important;text-align:center}body.st #popBox b,body.st #featCard b{color:#efe2c2}body.st #featCard{padding:7px 36px!important;text-align:center}
body.film #opening:not(.live){background:#000}body.film #opening:not(.live) #opArt{display:none}body.film #opening:not(.live) #opCard{background:none;border:0;box-shadow:none;text-align:center}
body.st #arrival{inset:20% 8% auto}body.st #arrival strong{font-weight:500;letter-spacing:.3em;font-size:clamp(22px,5vw,46px)}
#stDot{position:fixed;right:calc(env(safe-area-inset-right,0px) + 4px);bottom:calc(env(safe-area-inset-bottom,0px) + 178px);width:48px;height:48px;z-index:9;border:0;background:none;padding:0;display:none}#stDot::before{content:"";position:absolute;left:50%;top:50%;width:5px;height:5px;margin:-2.5px;border-radius:50%;background:rgba(244,234,214,.75);box-shadow:-10px 0 rgba(244,234,214,.75),10px 0 rgba(244,234,214,.75),0 0 8px #000}
body.st:not(.stAct):not(.busy):not(.cine):not(.photo):not(.fTalk):not(.first):not(.trip) #stDot{display:block}@media (min-aspect-ratio:1/1){#stDot{bottom:calc(env(safe-area-inset-bottom,0px) + 140px)}}`; document.head.appendChild(css);
const dot = document.createElement('button'); dot.id = 'stDot'; dot.setAttribute('aria-label', '단추 모두 보기'); document.body.appendChild(dot);
dot.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); T.act = 6; });
addEventListener('pointerdown', e => { if (e.clientY < innerHeight * 0.2) T.hud = Math.max(T.hud, 6); if (B.contains('stAct') && e.target.closest && e.target.closest('.cbtn,.hot')) T.act = Math.max(T.act, 5); }, true);
addEventListener('keydown', e => { if (e.code === 'Tab' || e.code === 'KeyM') T.hud = Math.max(T.hud, 6); }, true);
const foe = () => { for (const a of G.Combat && G.Combat.wild ? G.Combat.wild() : []) if (a.st !== 'dead' && a.st !== 'gone' && a.angry && Math.hypot(a.x - Game.P.x, a.z - Game.P.z) < 20) return true; return false; };
let q0 = '', q1 = '', go = 0, last = 0, still = 0, hp0 = 0;
function tick(dt) { const on = Game.mode === 'play' && B.contains('film'); B.toggle('st', on); if (!on) return; const P = Game.P, s = Game.S(); if (!s) return;
  const q = $('qObj') ? $('qObj').textContent : ''; if (q !== q0) { q0 = q; T.hud = Math.max(T.hud, 9); } const hp = s.hero ? s.hero.hp : 0; if (hp < hp0 - 0.5) T.hud = Math.max(T.hud, 5); hp0 = hp;
  const quiet = !UI.quietPad || UI.quietPad(); if (!quiet) { T.hud = Math.max(T.hud, 1); T.act = Math.max(T.act, 1); } /* 1장부터는 늘 보여요 */
  if (!UI.busy()) { T.hud -= dt; T.act -= dt; } go = P.spd > 0.4 ? Math.min(1, go + dt * 3) : Math.max(0, go - dt * 0.7); still = P.spd < 0.2 && !UI.busy() && !Game.cineOn ? still + dt : 0; if (still > 8 && still < 8.2) T.hud = Math.max(T.hud, 5); /* lost? standing for a while brings the task back */
  if (T.hud <= 0 && !s.flags.stillTip && !UI.busy() && s.step !== 'p_dream' && G.UI.toast) { s.flags.stillTip = 1; UI.status('hudPeek','','화면 맨 위를 누르면 할 일과 지도가 나타나요'); }
  if (foe() || P.ride || P.swim || P.climb || (s.q && s.q.riding) || (Game.CAM.aimK || 0) > 0.05 || (G.Combat && G.Combat.fish)) T.act = Math.max(T.act, 1.2);
  /* the music steps back while he simply walks the land: wind, birds and his own footsteps. A new task, a scene or danger brings it in again */
  { const quiet = !UI.busy() && !Game.cineOn && !foe() && (T.free = q === q1 ? (T.free || 0) + dt : 0) > 28; q1 = q; if (UI.busy() || Game.cineOn) T.free = 0; const r = quiet ? 0.22 : 1; if (G.Audio && G.Audio.roam !== r) { G.Audio.roam = r; G.Audio.applyVolume(); } }
  if ($('hint') && $('hint').classList.contains('show')) T.hud = Math.max(T.hud, 0.6); /* a hint speaks of the arrow and the map: they are there while it is read */
  B.toggle('stHud', T.hud > 0); B.toggle('stAct', T.act > 0); B.toggle('stGo', quiet && go > 0.3); }
(function loop(t) { const dt = Math.min(0.1, (t - last) / 1000 || 0); last = t; try { tick(dt); } catch (e) { } requestAnimationFrame(loop); })(0); T.tick = tick;
})(window.G);
