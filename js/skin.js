/* 약속의 길 — v41 단추와 말풍선의 새 옷 (skin.js · 맨 마지막에 읽혀요)
   예전에는 단추 · 말풍선 · 알림이 화면마다 모양, 크기, 간격이 달랐어요. 여기 한 곳에서 규칙을 정해요.
     간격  4 · 8 · 12 · 16      둥글기  작은 것 10 · 상자 16 · 알약 999      누르는 것은 어디서나 높이 44 이상(좁은 목록 안은 36)
     종이  사람의 말, 그리고 메뉴에서 지금 고른 것 (크림색 바탕, 먹선, 갈색 글씨)
     유리  그 밖의 모든 것 (밤갈색 반투명, 크림색 글씨). 장면을 가리지 않게 옅게 두고, 단추의 자리와 크기는 손에 익은 그대로예요. 예전의 남색은 모두 밤갈색으로 바꿔 읽어요.
   끄기: `?skin=0` */
'use strict';
(function (G) {
if (/[?&]skin=0\b/.test(location.search)) return;
/* every dark navy that the older style sheets use, read as a warm brown of the same depth */
const warm = (r, g, b) => { const l = 0.3 * r + 0.59 * g + 0.11 * b; return [Math.min(255, Math.round(l * 1.5 + 8)), Math.round(l * 1.02 + 3), Math.round(l * 0.86 + 4)]; };
const navy = (r, g, b) => b > r + 5 && b >= g && r < 62 && g < 90 && b < 190;
const hex = v => v.toString(16).padStart(2, '0');
const recolour = t => t.replace(/rgba?\((\d+),\s*(\d+),\s*(\d+)/g, (m, r, g, b) => navy(+r, +g, +b) ? m.slice(0, m.indexOf('(') + 1) + warm(+r, +g, +b).join(',') : m)
  .replace(/#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})\b(?![0-9a-f])/gi, (m, r, g, b) => { r = parseInt(r, 16); g = parseInt(g, 16); b = parseInt(b, 16); return navy(r, g, b) ? '#' + warm(r, g, b).map(hex).join('') : m; });
const done = new WeakSet(); function dye() { for (const s of document.querySelectorAll('style')) if (!done.has(s)) { done.add(s); if (s.id === 'skin41' || s.id === 'bootCss') continue; /* (the loading screen keeps its night sky) */ const t = s.textContent, n = recolour(t); if (n !== t) s.textContent = n; } }
dye(); setTimeout(dye, 0); addEventListener('load', dye);

const css = document.createElement('style'); css.id = 'skin41'; css.textContent = `
:root{--ink:#2b1b15;--night:#241713;--panel:rgba(45,31,26,.94);--panel2:rgba(255,238,208,.075);--line:rgba(244,214,164,.24);--gold:#e9b65a;--gold-hi:#ffe2a6;--sand:#fbf0da;--muted:rgba(251,240,218,.68);
  --paper:#fff7e6;--bark:#3a2720;--pline:rgba(74,46,34,.88);--glass:rgba(38,25,21,.5);--gline:rgba(255,238,208,.26);--sab:env(safe-area-inset-bottom,0px);
}
body.st #controls .cbtn,.cbtn{border:1.5px solid var(--gline);background:var(--glass);color:var(--sand);box-shadow:0 2px 0 rgba(30,18,14,.22);font-size:13px;font-weight:700;line-height:1.15;letter-spacing:0;text-shadow:none;padding:4px;transition:transform .12s,opacity .6s,background .2s}
.cbtn:active{transform:scale(.93)}
/* quiet on the picture: dark clear glass everywhere, and only a brighter rim on the one thing he can do now */
body.st #controls #btnA:not(.off),#btnA:not(.off){background:rgba(46,30,24,.74);color:#fff4de;border:2px solid rgba(255,230,184,.86);font-size:15px;font-weight:700;box-shadow:0 2px 0 rgba(30,18,14,.3)}
#btnA.long:not(.off){font-size:13px;line-height:1.2;text-wrap:balance}body:not(.desk) #btnA::after{display:none}
/* 할 수 있는 일이 곁에 있으면 「행동」은 가만히 노란 테를 둘러요 (깜빡이지 않아요). 없으면 다른 단추와 같은 유리예요 */
body.st #controls #btnA.on:not(.off),#btnA.on:not(.off){border:2.5px solid #ffd257;color:#fff3cf;background:rgba(84,58,22,.74);box-shadow:0 0 18px rgba(255,205,80,.55)}#btnA.on::before{background:rgba(255,210,87,.24)}#btnA.foc::before{border:1.5px dashed rgba(255,244,222,.6);inset:-6px}
body.st #controls #btnAtk,#btnAtk{background:rgba(104,44,30,.7);border-color:rgba(255,214,184,.44);color:#ffeedd}
body.st #controls #btnGuard,#btnGuard{background:rgba(46,68,58,.68);border-color:rgba(214,236,222,.38)}
body.st #controls .cbtn.on:not(#btnA),#btnRun.on,#btnCrouch.on,#btnLock.on{background:rgba(255,241,214,.88);color:var(--bark);border-color:var(--pline)}
#controls .stick{border:1.5px solid rgba(255,244,222,.3);background:radial-gradient(circle,rgba(38,25,21,.05),rgba(38,25,21,.2))}
/* The hands already know where the buttons are, so every place and size stays as it was (an even grid looked tidy, but it made the
   attack button smaller and put 앉기 · 집중 · 조준 out of the thumbs' reach). Only the press area is a little wider than what is drawn. */
#controls .cbtn:not(#btnA)::after{content:"";position:absolute;inset:-5px;border-radius:50%}
/* 왼쪽 세로줄은 「집중」(왼쪽에서 86px)에 닿지 않게 너비를 78px로 묶고, 긴 이름은 두 줄로 써요. 가로 화면의 아랫줄은 왼쪽 스틱과 「달리기」 사이에만 놓이고 모자라면 두 줄이 돼요. (줄이 너무 길 때: hudfold.js) */
.hot button,.hot button.xb{position:relative;max-width:94px;padding:3px 11px 3px 10px;white-space:normal;word-break:keep-all;overflow-wrap:anywhere;line-height:1.16;text-align:left}.hot button::after{content:"";position:absolute;inset:-3px;border-radius:17px}.hot #waterBtn:has(.wbar){white-space:nowrap;max-width:none}
@media (max-aspect-ratio:1/1){.hot{gap:7px;align-items:stretch;align-content:flex-start;width:78px}.hot button,.hot button.xb{width:100%;max-width:none;padding:3px 5px 3px 7px;gap:5px}.hot button svg{width:17px!important;height:17px!important}.hot button.noIc{justify-content:center;text-align:center;padding:3px 5px}.hot button.noIc :is(svg,.liq){display:none}#btnFocus{margin-left:5px}body.st #stDot{bottom:calc(var(--sab) + 84px)}
  body.padNar #btnGuard{bottom:calc(var(--sab) + 201px)}} /* 좁은 화면에서는 「막기」가 「집중」 위로 비켜요 */
@media (min-aspect-ratio:1/1){.hot{left:calc(50% + (var(--gl) - var(--gr)) / 2 - 78px);width:max-content;max-width:calc(100% - var(--gl) - var(--gr) - 424px);flex-wrap:wrap-reverse;justify-content:center}}
.hot button{min-height:40px;box-sizing:border-box;border-radius:14px;border:1px solid var(--gline);background:var(--glass);color:var(--sand);gap:7px;font-size:13px;letter-spacing:.01em;word-spacing:.08em;box-shadow:none}.hot button svg{width:18px;height:18px;flex:none}
#hotFoldBtn{min-height:32px!important;justify-content:center;border-style:solid!important;border-color:rgba(255,238,208,.2)!important;font-size:12px!important}
#btnAtkN{left:auto;right:-3px;bottom:auto;top:-3px;min-width:20px;height:20px;box-sizing:border-box;padding:0 5px;border-radius:999px;background:var(--paper);color:var(--bark);border:1.5px solid var(--pline);font-size:11px;line-height:17px;opacity:1}

/* ---- what people say ---- */
#prompt{z-index:26} /* what he can do now, and what is said, lie over a passing notice */
.bub{max-width:min(230px,62vw);width:max-content;box-sizing:border-box;padding:9px 14px 10px;border-radius:16px;border:1.5px solid var(--pline);background:var(--paper);color:var(--bark);font:600 14px/1.5 var(--serif);text-align:center;text-wrap:balance;box-shadow:0 3px 0 rgba(58,39,32,.2);margin-top:-10px;overflow:visible}
.bub::before{content:"";position:absolute;left:calc(50% + var(--tx,0px));bottom:-8px;width:12px;height:12px;margin-left:-6px;background:var(--paper);border:solid var(--pline);border-width:0 1.5px 1.5px 0;border-radius:0 0 4px 0;transform:rotate(45deg) skew(8deg,8deg);clip-path:polygon(100% 0,100% 100%,0 100%)}
.tag{padding:3px 10px;border-radius:999px;background:rgba(38,25,21,.6);color:var(--sand);font-size:12.5px;line-height:1.45;font-weight:600}.tag.goal{background:var(--gold);color:var(--ink)}
#prompt{padding:5px 14px;gap:8px;min-height:24px;border:1px solid rgba(255,230,184,.5);background:rgba(46,30,24,.78);color:#fff4de;font-size:13px;font-weight:700;line-height:1.4;margin-top:10px}
#prompt b{width:22px;height:22px;margin-left:-8px;background:var(--gold);color:var(--ink);font-weight:800}body:not(.desk) #prompt b{width:8px;height:8px;margin-left:-3px;font-size:0}#prompt.off{opacity:.62}#prompt.off b{background:#a29180}

/* ---- the top of the screen ---- */
html body.st #questBox,.quest{background:rgba(38,25,21,.5)!important;border:0!important;border-radius:14px!important;padding:10px 14px 11px;gap:4px;box-sizing:border-box;width:max-content}
html body.st #questBox .q-ch,.q-ch{color:var(--gold-hi);font-size:12px;letter-spacing:.02em;line-height:1.3;opacity:.86}html body.st #questBox .q-obj,.q-obj{font-size:15px;line-height:1.42;text-shadow:none;color:var(--sand);text-wrap:pretty}
.pills{gap:6px}html body.st .pills .pill,html body.st .pills .mbtn{height:32px;min-height:32px;box-sizing:border-box;padding:0 12px;border-radius:999px;background:rgba(38,25,21,.42)!important;display:inline-flex;align-items:center;font-size:12.5px;line-height:1;text-shadow:none!important}
html body.st .pills .mbtn{background:rgba(255,247,230,.86)!important;color:var(--bark);font-weight:700}
.pills .mbtn{position:relative}.pills .mbtn::after,#hotFoldBtn::after{content:"";position:absolute;inset:-6px -4px;border-radius:999px} /* 보이는 크기는 그대로, 누르는 자리만 44px로 */
html body.st #compass{height:30px;padding:0 12px 0 8px;background:rgba(38,25,21,.42)!important;text-shadow:none!important;font-size:13px;box-sizing:border-box}
#minimap{border:2px solid rgba(255,244,222,.9);box-shadow:0 2px 0 rgba(58,39,32,.35)}
#autoBtn::after,#tripBtn::after,#dreamBtn::after{content:"";position:absolute;inset:-4px;border-radius:999px}#autoBtn,#tripBtn{height:38px!important;min-height:38px!important;padding:0 14px!important;border-radius:999px!important;border:1px solid var(--gline)!important;background:var(--glass)!important;color:var(--sand)!important;font-size:13px!important}
.gain{height:32px;box-sizing:border-box;padding:0 12px 0 8px;gap:8px;border:1px solid var(--gline);background:var(--glass);font-size:13px}
#climChip b{padding:4px 10px;background:var(--glass)}

/* ---- notices: one box, one spacing ---- */
html body.st #toast,html body.st #hint,html body.st #popBox>*,html body.st #featCard,#toast,#hint,#popBox>*,#featCard{box-sizing:border-box;width:max-content;max-width:min(76vw,300px)!important;padding:8px 16px 9px!important;border-radius:16px!important;border:0!important;background:rgba(38,25,21,.62)!important;color:var(--sand);
  font:500 13.5px/1.5 var(--serif)!important;text-align:center;text-wrap:balance;text-shadow:none!important;box-shadow:none!important;word-break:keep-all}
#popBox{gap:8px}#popBox>*::after{display:none}#popBox b,#featCard b{font:700 15px/1.45 var(--serif)!important;color:var(--gold-hi)!important;text-shadow:none!important;margin:0}#popBox span,#featCard span{font:500 13px/1.5 var(--serif)!important;opacity:.92;margin-top:2px}
#helpC .hc{padding:10px 14px 11px;border:0;border-radius:14px;background:rgba(38,25,21,.76)}#helpC b{font:700 14.5px/1.45 var(--serif);color:var(--gold-hi);margin:0 0 2px}#helpC p{font-size:13px;line-height:1.55}
#strikePrompt,#staffCharge{border-radius:14px;border:1px solid var(--gline);background:rgba(38,25,21,.8);padding:8px 14px;color:var(--gold-hi)}

/* nothing is written over a black screen, and the name of a place steps back while someone is speaking */
body:has(#fader.on,#seamDip.on) :is(#toast,#popBox,#featCard,#hint,#helpC,#gains,#prompt,#placeName){opacity:0!important;transition:none!important}#placeName{transition:opacity .6s}body:has(.bub:not([hidden])) #placeName{opacity:0!important}body:has(#toast.show) #placeName{opacity:0!important;transition:none!important}

/* ---- the film's words and the answers ---- */
body.fTalk.fPick #flm{background-size:100% calc(7vh + env(safe-area-inset-top)),100% max(calc(26vh + env(safe-area-inset-bottom)),calc(var(--dlgH,0px) + 2.2vh + 26px + env(safe-area-inset-bottom)))!important}
body.film .d-name{font-size:13px;letter-spacing:.06em;color:var(--gold);margin:0 0 4px}body.film #cine .cbox b{letter-spacing:.06em;font-size:13px;color:var(--gold);margin-bottom:3px}
body.film .d-choices{align-items:stretch;width:min(336px,100%);margin:12px auto 0;gap:8px;max-height:46vh}
body.film .d-choices:has(button:nth-child(4)),.d-choices:has(button:nth-child(4)){display:grid;grid-template-columns:1fr 1fr;width:min(420px,100%)}.d-choices:has(button:nth-child(4)) button:last-child:nth-child(odd){grid-column:1/-1}.d-choices[hidden]{display:none!important}
body.film .d-choices button,.d-choices button{min-height:46px;min-width:0;box-sizing:border-box;padding:10px 18px;border-radius:14px;border:1px solid rgba(255,238,208,.26);background:rgba(255,240,214,.08);color:var(--sand);text-align:center;font:600 15px/1.45 var(--serif);text-wrap:balance;transition:background .15s,color .15s}
body.film .d-choices button:active,.d-choices button:active{background:var(--paper);color:var(--bark);border-color:var(--paper)}
#cineSkip,#kit .cf .sk{min-height:40px;padding:0 16px;border-radius:999px;border:1px solid rgba(255,244,222,.3);background:rgba(38,25,21,.5);color:var(--sand);font:600 13px/1 var(--sans)}
.rg-card p,.rg-card button{background:rgba(38,25,21,.82);border-radius:14px}.rg-card button{padding:0 18px;border:1px solid var(--gline);color:var(--sand)}
.rg-ops{gap:8px;right:var(--gr)}.rg-ops button{min-width:136px;min-height:48px;padding:0 20px;border-radius:14px;border:1.5px solid var(--gline);background:rgba(38,25,21,.84);font-size:15px;text-align:center}.rg-ops button.sel{background:var(--paper);color:var(--bark);border-color:var(--pline)}

/* ---- sheets ---- */
.panel{border-radius:20px;border-color:rgba(255,238,208,.16);box-shadow:0 14px 40px rgba(20,10,6,.5)}#panelWrap .panel{background:linear-gradient(180deg,#38271f,#2b1d18)}#panelWrap.sheet,.sheet{background:rgba(24,14,10,.62)}
.p-head{padding:14px 14px 12px 20px;gap:12px;border-bottom:1px solid rgba(255,238,208,.1)}.p-head h3{font-size:20px;line-height:1.3;color:var(--sand)}
.p-x{min-height:40px;padding:0 18px;border-radius:999px;border:0;background:rgba(255,238,208,.12);font-size:13.5px}
.tabs{gap:6px;padding:12px 16px 0}.tabs button{min-height:36px;padding:0 12px;border-radius:12px;font-size:13px;line-height:1.2;background:rgba(255,238,208,.05);color:var(--muted)}.tabs button.on{background:var(--paper);color:var(--bark)}
@media (max-width:560px){.tabs:has(button:nth-child(8)){display:grid;grid-template-columns:repeat(5,1fr)}.tabs:has(button:nth-child(8)) button{padding:0 2px;letter-spacing:0}}
.p-body{padding:16px 16px 20px;gap:12px}.sec{font-size:13px;letter-spacing:0;color:var(--gold);line-height:1.4;margin-top:4px}
.grid{gap:8px;grid-template-columns:repeat(auto-fit,minmax(142px,1fr))}.stats{gap:8px}
.card,.row,.stats div,.set,.chap,.emo,.wcard,.brow,.cb,.cook-bookT{border-radius:14px;border:1px solid rgba(255,238,208,.1);background:var(--panel2)}
.card{padding:10px 12px;gap:10px}.card .t b{font-size:13.5px;line-height:1.4}.card .t span{line-height:1.45}.row{padding:12px 14px;gap:12px}.set{padding:10px 12px 10px 14px;min-height:52px;box-sizing:border-box}.chap{padding:10px 14px}.stats div{padding:10px 14px}
.sbtn,.seg button,.chip{min-height:36px;box-sizing:border-box;padding:0 14px;border-radius:12px;border:1px solid rgba(255,238,208,.2);background:rgba(255,238,208,.08);font-size:13px;line-height:1.25}.sbtn.pri,.seg button.on,.chip.on{background:var(--gold);border-color:var(--gold);color:var(--ink)}.seg{gap:6px}.chips{gap:8px}
.sbtn.sideb{background:rgba(124,200,255,.16);border-color:rgba(124,200,255,.5)}
.btn{min-height:46px;border-radius:14px}
.cook-bookT{display:flex;align-items:center;justify-content:space-between;gap:12px;min-height:44px;padding:10px 14px;text-align:left}.cook-bookT i{flex:none;font-style:normal;white-space:nowrap}
#rotate .btn{padding:0 20px}
`; document.head.appendChild(css);
{ const m = document.body; m.appendChild(css); } // after every other sheet

/* the black below a talk is as tall as the words and the answers need, so a name is never cut by its edge */
const dl = document.getElementById('dialog'); if (dl && window.ResizeObserver) new ResizeObserver(() => { document.body.style.setProperty('--dlgH', dl.offsetHeight + 'px'); }).observe(dl);
})(window.G);
