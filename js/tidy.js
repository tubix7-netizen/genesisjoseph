/* 약속의 길 — v54 단추 덜어 내기 (tidy.js)
   단추의 자리와 크기는 그대로. 다만 그 순간에 쓰지 않는 것은 자리를 비워 줘요.
   · 싸울 때: 공격 · 막기 · 달리기 · 점프, 그리고 손에 든 것 하나. (가방 · 앉기 · 살피기는 싸움이 끝나면 다시, 조준은 물매나 활을 들었을 때와 수레를 몰 때: 태울 사람을 골라요)
   · 시각 · 은 · 여행: 화면 맨 위를 누르면 나와요.  · 나머지 단추: 오른쪽 점 셋.
   · 단추를 늘 보이는 화면(body.padAll, 1장부터 기본)에서는 「막기」만 싸울 때 나와요.
   끄기: ?tidy=0 */
'use strict';
(function (G) {
const Game = G.Game, UI = G.UI; if (!Game || !UI || /[?&]tidy=0\b/.test(location.search)) return;
const B = document.body.classList, $ = id => document.getElementById(id), n = s => s + ':not(.fNew)', on = (c, L, r, all) => L.map(s => `body.${c}:not(.busy):not(.photo):not(.padAll) ${all ? s + s : n(s)}`).join(',') + r;
const css = document.createElement('style'), OUT = '{opacity:0!important;pointer-events:none!important}'; css.textContent = `
${on('tdOn:not(.tdPeek)', ['#clock', '#silverPill', '#tripBtn'], OUT)}
${on('tdFoe', ['#bagBtn', '#hotFoldBtn', '#btnCrouch', '#btnFocus', '#emoBtn', '#starBtn', '#btnQuick', '#stDot'], OUT, 1)}
${on('tdOn.tdMel:not(.riding)', ['#btnLock'], OUT, 1)}
body.tdOn:not(.tdFoe):not(.tdGrd) #controls #btnGuard#btnGuard{opacity:0!important;pointer-events:none!important}
body.tdFoe.tdIdle:not(.busy):not(.padAll) #controls #btnA{opacity:0!important;pointer-events:none!important}
body.tdFoe.tdMel:not(.padAll) #zoneR .stick{opacity:0!important}
#clock,#silverPill,#tripBtn,#bagBtn,#btnLock,#btnGuard,#btnA{transition:opacity .35s}`; document.head.appendChild(css);
let peek = 0; const CALM = /앉|기도|눕|자기|쉬|먹|마시|이야기|말 걸|쓰다듬|보기|읽/;
addEventListener('pointerdown', e => { if (e.clientY < innerHeight * 0.2) peek = 7; }, true);
const foe = () => { const P = Game.P; for (const a of G.Combat && G.Combat.wild ? G.Combat.wild() : []) if (a.st !== 'dead' && a.st !== 'gone' && (a.angry || a.st === 'windup' || a.st === 'attack') && Math.hypot(a.x - P.x, a.z - P.z) < 16) return true; return false; };
let hold = 0, last = 0, tch = matchMedia('(pointer: coarse)').matches;
G.Tidy = { tick(dt) { const s = Game.S(), play = Game.mode === 'play' && !!s && tch; peek = Math.max(0, peek - dt); hold = play && foe() ? 1.4 : Math.max(0, hold - dt); const k = G.Combat && G.Combat.armedK && G.Combat.armedK(), g = k && G.Combat.GEAR[k];
  B.toggle('tdOn', play); B.toggle('tdPeek', peek > 0); B.toggle('tdGrd', !!Game.P.staffGuard || !!(G.Combat && G.Combat.inCombat)); /* 막기는 싸울 때만 */ B.toggle('tdFoe', play && hold > 0); B.toggle('tdMel', !g || g.kind !== 'ranged'); B.toggle('tdIdle', CALM.test($('btnAL') ? $('btnAL').textContent : '')); } };
(function loop(t) { const dt = Math.min(0.1, (t - last) / 1000 || 0); last = t; try { G.Tidy.tick(dt); } catch (e) { } requestAnimationFrame(loop); })(0);
})(window.G);
