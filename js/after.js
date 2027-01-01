/* 약속의 길 — v37 여운 (after.js)
   큰 장면이 끝나고 다시 걷기 시작하면, 한동안은 게임이 말을 걸지 않아요.
   알림이 멎고(단추를 숨기는 설정이면 할 일 · 지도 · 단추도 물러나고), 그 장면의 음악이 이어지고, 카메라가 천천히 물러나 사람과 하늘이 함께 보여요. 걷는 동안 방금 지나온 말씀 한 줄이 풍경 위에 떠올랐다 사라져요.
   조작은 그대로예요. 화면 맨 위를 누르거나, 누가 말을 걸거나, 위험하거나, 할 일을 하면 바로 끝나요. 한 장면에 한 번. 말씀은 개역한글 그대로, 지어낸 글은 없어요. 끄기: ?after=0 */
'use strict';
(function (G) {
const Game = G.Game, UI = G.UI, EP = G.EP && G.EP.joseph; if (!Game || !UI || !EP || /[?&]after=0\b/.test(location.search)) return;
/* step: [verse, ref, feeling] */
const V = {
  p_road: ['헤브론 골짜기에서 보내매\n이에 세겜으로 가니라', '창세기 37:14', 'solemn'],
  p_dothan: ['요셉이 그 형들의 뒤를 따라 가서', '창세기 37:17', 'solemn'],
  c2_work: ['여호와께서 요셉과 함께 하시므로', '창세기 39:2', 'weary'],
  c3_keeper: ['여호와께서 요셉과 함께 하시고\n그에게 인자를 더하사', '창세기 39:21', 'weary'],
  c5_patrol: ['그가 바로 앞을 떠나\n애굽 온 땅을 순찰하니', '창세기 41:46', 'solemn'],
  c6_open: ['온 지면에 기근이 있으매', '창세기 41:56', 'solemn'],
  g2_simeon: ['요셉이 그들을 떠나 가서 울고', '창세기 42:24', 'sad'],
  g4_cup: ['요셉이 아우를 인하여\n마음이 타는듯 하므로', '창세기 43:30', 'sad'],
  g6_wagons: ['형들이 그제야 요셉과 말하니라', '창세기 45:15', 'tender'],
  g7_goshen: ['요셉이 수레를 갖추고\n고센으로 올라가서', '창세기 46:29', 'tender'],
  g8_pharaoh: ['내가 네 얼굴을 보았으니', '창세기 46:30', 'tender'],
};
const A = G.After = { V, on: false, k: 0, t: 0 }, B = document.body.classList, CAM = Game.CAM, S = () => Game.S();
const css = document.createElement('style'); css.textContent = `
#afterV{position:fixed;left:0;right:0;top:17%;z-index:8;pointer-events:none;text-align:center;opacity:0;transition:opacity 2.2s;color:#f6ecd6;font-family:var(--serif);text-shadow:0 1px 3px rgba(0,0,0,.75),0 0 22px rgba(0,0,0,.6)}#afterV.on{opacity:1}
#afterV p{margin:0;font-size:clamp(17px,4.7vw,24px);line-height:1.75;letter-spacing:.05em;white-space:pre-line;word-break:keep-all}#afterV small{display:block;margin-top:9px;font-size:12px;letter-spacing:.14em;opacity:.8}
body.after:not(.padAll) :is(#questBox,#mapwrap,#compass,#clock,#silverPill,#menuBtn,#climChip,#tripBtn,.cbtn:not(.fNew):not(#btnA),.hot),body.after :is(#tags,#stDot,#hint,#featCard,#popBox,#helpC,#misMark,#toast,#exHud){opacity:0!important;pointer-events:none!important;transition:opacity 1.2s!important}
body.busy #afterV,body.cine #afterV,body.photo #afterV{visibility:hidden}@media (min-aspect-ratio:1/1){#afterV{top:13%}}body.padAll #afterV{top:calc(var(--laneH,26%) + 4px)}`; document.head.appendChild(css);
const el = document.createElement('div'); el.id = 'afterV'; el.innerHTML = '<p></p><small></small>'; document.body.appendChild(el);
let wait = '', since = 0;
const cine = () => !!((G.Cine && G.Cine.on) || Game.cineOn || Game.cineCam || (G.Opening && G.Opening.on) || (G.Seam && G.Seam.holding));
const free = () => Game.mode === 'play' && !cine() && !UI.busy() && !B.contains('misOn') && !(G.Combat && G.Combat.inCombat) && !(G.DW && G.DW.on && G.DW.on()) && !Game.P.downed;
A.stop = function () { if (!A.on) return; A.on = false; B.remove('after'); el.classList.remove('on'); if (G.Still) G.Still.hud = Math.max(G.Still.hud, 6); };
/* a step that begins (not one that is loaded) may be followed by its quiet walk */
const go0 = Game.go; Game.go = function (id, resume) { const was = S() && S().step, r = go0.apply(this, arguments); try { const s = S(), k = s.step; A.stop(); wait = ''; if (!resume && was !== k && V[k] && Game.EP() === EP && !(s.flags.after || {})[k]) { wait = k; since = 0; } } catch (e) { } return r; };
const press = e => { if (A.on && A.t > 0.6 && ((e.clientY !== undefined && e.clientY < innerHeight * 0.2) || (e.target && e.target.closest && e.target.closest('.cbtn')))) A.stop(); };
addEventListener('pointerdown', press, true); addEventListener('keydown', e => { if (e.code === 'Tab' || e.code === 'KeyM' || e.code === 'Escape') A.stop(); }, true);
A.tick = function (dt) { const P = Game.P, s = S(); if (!P || !s) return;
  if (wait && !A.on) { if (s.step !== wait) wait = ''; else if (!free()) since = 0; else if ((since += dt) > 0.7 && P.spd > 0.7) { const v = V[wait]; (s.flags.after || (s.flags.after = {}))[wait] = 1; el.children[0].textContent = v[0]; el.children[1].textContent = v[1]; A.on = true; A.t = 0; A.idle = 0; A.emo = v[2]; wait = ''; B.add('after'); } }
  if (A.on) { A.t += dt; A.idle = P.spd < 0.3 ? A.idle + dt : 0; el.classList.toggle('on', A.t > 3.4 && A.t < 11.5 && (el.classList.contains('on') || !UI.titleUp || !UI.titleUp('afterV'))); if (!free() || A.t > 24 || (A.idle > 5 && A.t > 12)) A.stop(); else if (G.Still) G.Still.free = 0; /* (the music stays) */ }
  A.k += ((A.on ? 1 : 0) - A.k) * (1 - Math.exp(-dt * (A.on ? 0.55 : 1.3))); if (A.k < 0.002) A.k = 0; CAM.afK = A.k; };
/* what he carries out of the scene stays on his face and shoulders */
if (G.Mood && G.Mood.hero) { const h0 = G.Mood.hero; G.Mood.hero = function (dt) { return h0.call(this, dt) || (A.k > 0.15 && A.emo && !Game.P.act && !Game.P.atk ? [A.emo, 0.6 * A.k] : null); }; }
const f0 = UI.frame; UI.frame = function (dt) { const r = f0.apply(this, arguments); try { A.tick(Math.min(0.1, dt || 0.016)); } catch (e) { console.error('after', e); A.stop(); } return r; };
})(window.G);
