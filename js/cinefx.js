/* 약속의 길 — v18.47 장면 연출 (모션 그래픽).
   컷신과 이야기 카드에 움직이는 그림을 얹어요. 3D는 건드리지 않고 화면 위에 가볍게(transform·opacity만) 그려서 폰에서도 부담이 없어요.
   · 컷신: 화면 가장자리를 떠다니는 빛 번짐 두 줄기, 느리게 떠오르는 빛 먼지, 은은한 테두리 그늘.
   · 장 제목: 금빛 선이 가운데서 양쪽으로 그어지고, 제목 글자에 빛이 한 번 쓸고 지나가요.
   · 자막: 새 줄마다 아래에서 살짝 떠오르며 또렷해져요. 말하는 사람 이름표는 옆에서 미끄러져 들어와요.
   · 이야기 카드에는 들판과 나일강의 저녁 풍경이 스며듭니다. */
'use strict';
(function (G) {
if (/[?&]fx=0/.test(location.search)) return;
const css = document.createElement('style'); css.textContent = `
#cineFx{position:absolute;inset:0;pointer-events:none;overflow:hidden;z-index:2;opacity:0;transition:opacity 1.2s ease}
body.cine #cineFx{opacity:1}
#cineFx .leak{position:absolute;width:150vmax;height:150vmax;left:50%;top:50%;margin:-75vmax 0 0 -75vmax;border-radius:50%;will-change:transform}
#cineFx .leak.a{background:radial-gradient(circle at 22% 24%,rgba(255,214,140,.2) 0,rgba(255,190,120,.08) 16%,rgba(255,190,120,0) 34%);animation:cfLeakA 26s ease-in-out infinite alternate}
#cineFx .leak.b{background:radial-gradient(circle at 80% 74%,rgba(170,190,255,.16) 0,rgba(170,190,255,.06) 15%,rgba(170,190,255,0) 32%);animation:cfLeakB 34s ease-in-out infinite alternate}
@keyframes cfLeakA{0%{transform:translate(-4%,-3%) rotate(0)}100%{transform:translate(6%,4%) rotate(24deg)}}
@keyframes cfLeakB{0%{transform:translate(5%,3%) rotate(0)}100%{transform:translate(-6%,-4%) rotate(-20deg)}}
#cineFx .vig{position:absolute;inset:0;background:radial-gradient(ellipse at 50% 46%,rgba(0,0,0,0) 52%,rgba(6,8,20,.34) 100%)}
#cineFx i{position:absolute;bottom:-12px;width:5px;height:5px;border-radius:50%;background:radial-gradient(circle,#fff6d8 0,rgba(255,236,180,.5) 45%,rgba(255,236,180,0) 70%);opacity:0;animation:cfMote linear infinite;will-change:transform,opacity}
@keyframes cfMote{0%{transform:translate(0,0) scale(.6);opacity:0}12%{opacity:.75}70%{opacity:.5}100%{transform:translate(var(--dx,20px),-78vh) scale(1.25);opacity:0}}
#cineTitle::before,#cineTitle::after{content:"";display:block;height:1px;margin:0 auto;width:min(64vw,360px);background:linear-gradient(90deg,rgba(240,208,140,0),#f0d08c 30%,#fff2cc 50%,#f0d08c 70%,rgba(240,208,140,0));transform:scaleX(0);opacity:0}
#cineTitle::before{margin-bottom:16px}#cineTitle::after{margin-top:16px}
#cineTitle.show::before,#cineTitle.show::after{animation:cfRule 4.6s cubic-bezier(.2,.7,.2,1) forwards}
@keyframes cfRule{0%{transform:scaleX(0);opacity:0}10%{opacity:1}30%{transform:scaleX(1);opacity:1}84%{transform:scaleX(1);opacity:1}100%{transform:scaleX(1.08);opacity:0}}
#cineTitle.show b{background:linear-gradient(100deg,#e8c070 0,#f6dc9c 38%,#fffbe8 50%,#f6dc9c 62%,#e8c070 100%);background-size:260% 100%;-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent;color:transparent;text-shadow:none;filter:drop-shadow(0 2px 14px rgba(0,0,0,.8));animation:cfSheen 4.6s ease-out forwards,cfTrack 4.6s ease-out forwards}
@keyframes cfSheen{0%{background-position:130% 0}55%{background-position:-30% 0}100%{background-position:-30% 0}}
@keyframes cfTrack{0%{letter-spacing:.2em}30%{letter-spacing:.02em}100%{letter-spacing:.04em}}
#cineTitle.show span{animation:cfSub 4.6s ease forwards}
@keyframes cfSub{0%,14%{opacity:0;transform:translateY(8px)}32%{opacity:1;transform:none}100%{opacity:1}}
#cine .cbox{border:1px solid rgba(240,208,140,.16);box-shadow:0 10px 30px rgba(0,0,0,.32)}
#cine .cbox p.cfIn{animation:cfLine .5s cubic-bezier(.2,.7,.2,1)}
@keyframes cfLine{0%{opacity:0;transform:translateY(9px);filter:blur(3px)}100%{opacity:1;transform:none;filter:none}}
#cine .cbox b.cfIn{animation:cfName .42s cubic-bezier(.2,.7,.2,1)}
@keyframes cfName{0%{opacity:0;transform:translateX(-14px);letter-spacing:.3em}100%{opacity:1;transform:none;letter-spacing:normal}}
#cine .cbox span.cfIn{animation:cfRef 1.6s ease-out}
@keyframes cfRef{0%{opacity:0}40%{opacity:1;text-shadow:0 0 12px rgba(255,220,140,.9)}100%{text-shadow:none}}
#cine .bar{transition:height .9s cubic-bezier(.2,.7,.2,1)}
body:has(#narr:not([hidden])) :is(#popBox,#featCard,#placeName,#misCard,#toast,#helpC,#hint,#afterV){visibility:hidden!important}
#narr{isolation:isolate;overflow:hidden;grid-template-columns:minmax(0,1fr);grid-template-rows:minmax(0,1fr);
 background:#170d18!important}
#narr .n-land,#narr .n-motes{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:0}
#narr .n-motes i{position:absolute;width:var(--s);height:var(--s);border-radius:50%;
 background:radial-gradient(circle,#ffefbe 0%,#ffc16d94 17%,#ffca7533 34%,#ffb34d00 69%);
 animation:cfFloat var(--life) var(--delay) ease-in-out infinite}
@keyframes cfFloat{0%,100%{opacity:0;transform:translate(0,8px)}35%{opacity:var(--l)}70%{opacity:calc(var(--l)*.46)}100%{transform:translate(var(--x),-8vh)}}
#narr .n-card{position:relative;z-index:1;box-sizing:border-box;isolation:isolate;gap:clamp(10px,1.83vh,18px);
  overflow-y:auto;overscroll-behavior:contain;scrollbar-width:none;padding:8px min(3.6vw,18px);
  text-shadow:0 1px 5px #120916c4;word-break:keep-all;overflow-wrap:anywhere}
#narr .n-card>*{flex:none}
#narr .n-card.cfIn{animation:cfCard .67s cubic-bezier(.16,.62,.24,1)}
@keyframes cfCard{from{opacity:0;transform:translateY(5px)}to{opacity:1;transform:none}}
#narr .n-card .n-kick{color:#f0c481;letter-spacing:.116em}
#narr .n-card h2{font-size:clamp(23px,6.33vw,37px);line-height:1.34;color:#ffe2ae;text-shadow:0 2px 5px #1a0a13,0 0 23px #ffb65726}
#narr .n-card p{max-width:30em;line-height:1.86;color:#ffefd9;text-wrap:balance}
#narr .n-ref{color:#e6b77b;letter-spacing:.038em}
#narr .n-kick:empty,#narr .n-ref:empty{display:none}
#narr .rule{height:1px;width:clamp(96px,36%,170px);opacity:1;
  background:linear-gradient(90deg,#ffb24b00,#f5bc7175 22%,#ffe1aadb 46%,#fff5dc,#ffe1aadb 54%,#f5bc7175 78%,#ffb24b00)}
#narr .rule:before{content:"";display:block;height:30px;transform:translateY(-50%);background:radial-gradient(ellipse,#ffd99452,#f19c4415 29%,#ffcd8200 68%)}
#narr .n-card.cfIn .rule{animation:cfRule2 .88s .09s cubic-bezier(.2,.7,.2,1) both}
@keyframes cfRule2{0%{transform:scaleX(.2);opacity:0}100%{transform:scaleX(1);opacity:1}}
#narr .n-card.cfIn p{animation:cfSub2 .62s .12s ease both}
#narr .n-card.cfIn .n-ref{animation:cfSub2 .58s .22s ease both}
#narr .n-next{font-size:12px;color:#e5bc88;line-height:1.36}
#narr.reunion{padding:0;background:#190f1c!important;grid-template-rows:minmax(0,1fr) auto}
#narr.reunion .n-land{opacity:.17!important}
#narr.reunion:before{content:"";position:absolute;z-index:0;inset:0 0 auto;height:min(57vh,102vw);
  background:linear-gradient(transparent 51%,#190f1c40 65%,#190f1c 97%),
    url('assets/ui/goshen.webp?v=58j') 50% 31% /cover no-repeat}
#narr.reunion .n-motes{opacity:.58!important}
#narr.reunion .n-card{grid-row:2;gap:clamp(7px,1.28vh,16px);max-height:65vh;
  padding:12px max(6.5vw,20px) max(4.8vh,env(safe-area-inset-bottom,0px))}
#narr.reunion .n-card p{font-size:clamp(14px,2.08vh,19px);line-height:1.74}
#narr.reunion .n-card h2{font-size:clamp(21px,5.9vw,31px)}
@media(max-width:370px) and (orientation:portrait) {
  #narr.reunion .n-card{padding:8px 16px 12px}
  #narr.reunion .n-card p{line-height:1.55}
}
@media(min-aspect-ratio:1/1) {
  #narr.reunion{grid-template-columns:51% 49%;grid-template-rows:minmax(0,1fr)}
  #narr.reunion:before{height:100%;width:60%;background-image:linear-gradient(90deg,transparent 48%,#190f1c 98%),url('assets/ui/goshen.webp?v=58j');background-position:50% 50%,47% 50%}
  #narr.reunion .n-card{grid-column:2;grid-row:1;max-height:98%;padding:12px max(4.3vw,env(safe-area-inset-right,0px)) 12px 0}
}
@keyframes cfSub2{0%{opacity:0;transform:translateY(4px)}100%{opacity:1;transform:none}}
@media(max-height:520px){#narr .n-card{gap:6px;padding:4px 9px}
 #narr .n-card h2{font-size:clamp(19px,5.68vh,27px);line-height:1.25}
 #narr .n-card p{font-size:15px;max-width:36em;line-height:1.61}
 #narr .n-card .n-ref{font-size:12px}}
@media(prefers-reduced-motion:reduce){
 #cineFx,#narr .n-motes{display:none}
 #narr .n-card.cfIn,#narr .n-card.cfIn *{animation:none!important}
}
`; document.head.appendChild(css);
function setup() { const cine = document.getElementById('cine'); if (!cine || document.getElementById('cineFx')) return;
  const fx = document.createElement('div'); fx.id = 'cineFx'; let h = '<div class="leak a"></div><div class="leak b"></div><div class="vig"></div>';
  for (let i = 0; i < 14; i++) { const l = (i * 7.3 + 4) % 100, d = 11 + (i * 3.7) % 9, s = 3 + (i % 4) * 1.6; h += `<i style="left:${l}%;width:${s}px;height:${s}px;animation-duration:${d}s;animation-delay:${-(i * 1.9) % d}s;--dx:${((i % 5) - 2) * 26}px"></i>`; }
  fx.innerHTML = h; const grade = document.getElementById('cineGrade'); cine.insertBefore(fx, grade ? grade.nextSibling : cine.firstChild);
  /* a line that changes plays its entrance again */
  const again = el => { if (!el) return; el.classList.remove('cfIn'); void el.offsetWidth; el.classList.add('cfIn'); };
  const watch = (id, fn) => { const el = document.getElementById(id); if (!el) return; let last = ''; new MutationObserver(() => { const t = el.textContent; if (t === last) return; const grew = !!last && t.startsWith(last); last = t; if (t && !grew) (fn || again)(el); /* (text typed out letter by letter is one entrance, not one per letter) */ }).observe(el, { childList: true, characterData: true, subtree: true }); };
  watch('cineT'); watch('cineN'); watch('cineR');
  const card = document.querySelector('#narr .n-card'); watch('nText', () => {card.scrollTop=0;again(card)}); }
if (document.readyState === 'loading') addEventListener('DOMContentLoaded', setup); else setup();
})(window.G = window.G || {});
