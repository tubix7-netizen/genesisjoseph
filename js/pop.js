/* 약속의 길 — 팝업 알림 (v18.21)
   · G.UI.pop(제목, 한 줄, 아이콘): 작은 일 하나도 짧고 화려하게 — 가운데 위쪽에 빛나는 카드가 톡 튀어나왔다가 1.6초 뒤 사라져요.
     여러 개가 한꺼번에 오면 차례로.
   · G.UI.help(키, 제목, 한 줄): 처음 해 보는 일에 한 번만 뜨는 도움말 카드(「처음이에요」). 화면을 누르면 닫혀요.
     예전 UI.tipOnce(키, 문구)도 이 카드로 보여요. */
'use strict';
(function (G) {
const UI = G.UI, Game = G.Game, sfx = (n, o) => G.Audio && G.Audio.sfx(n, o);
const css = document.createElement('style'); css.textContent = `
#popBox{position:fixed;left:50%;top:15%;transform:translateX(-50%);z-index:240;pointer-events:none;width:max-content;max-width:88vw;word-break:keep-all;display:flex;flex-direction:column;align-items:center}
.popC{display:flex;align-items:center;gap:12px;min-width:200px;max-width:min(86vw,360px);padding:12px 18px 12px 14px;border-radius:18px;color:#fff6dc;
  background:linear-gradient(135deg,rgba(60,40,12,.94),rgba(24,18,40,.94));border:1.5px solid #f0c860;box-shadow:0 0 0 3px rgba(240,200,96,.18),0 10px 30px rgba(0,0,0,.45),0 0 26px rgba(255,210,110,.45);
  animation:popIn .42s cubic-bezier(.2,1.6,.4,1) both;position:relative;overflow:hidden}
.popC.out{animation:popOut .35s ease-in both}
.popC::after{content:'';position:absolute;inset:0;background:linear-gradient(105deg,transparent 35%,rgba(255,255,255,.35) 50%,transparent 65%);transform:translateX(-120%);animation:popShine 1.1s .25s ease-out}
.popC .pi{width:40px;height:40px;flex:none;border-radius:50%;display:grid;place-items:center;background:radial-gradient(circle at 35% 30%,#ffe7a0,#c8902a);box-shadow:0 0 14px rgba(255,220,120,.8)}
.popC .pi svg{width:24px;height:24px}.popC b{display:block;font-size:17px;font-weight:800;letter-spacing:.01em;text-shadow:0 1px 6px rgba(0,0,0,.4)}.popC span{display:block;font-size:12.5px;opacity:.85;margin-top:2px}
.popC i.sp{position:absolute;width:6px;height:6px;border-radius:50%;background:#ffe9a0;box-shadow:0 0 8px #ffd860;animation:popSp .9s ease-out both}
@keyframes popIn{0%{opacity:0;transform:translateY(-14px) scale(.6)}100%{opacity:1;transform:none}}@keyframes popOut{to{opacity:0;transform:translateY(-10px) scale(.92)}}
@keyframes popShine{to{transform:translateX(120%)}}@keyframes popSp{0%{opacity:1;transform:translate(0,0) scale(1)}100%{opacity:0;transform:translate(var(--dx),var(--dy)) scale(.3)}}
/* v32 a tip is a quiet line at the side of the picture: it never stops the game and goes by itself */
#helpC{position:fixed;left:calc(10px + env(safe-area-inset-left));top:var(--laneH,calc(118px + env(safe-area-inset-top)));transition:top .25s,opacity .5s;z-index:46;width:min(62vw,270px);pointer-events:none;animation:tipIn .45s ease-out both}#helpC.out{opacity:0}body:has(#toast.show) #helpC{opacity:0!important;transition:none}
#helpC .hc{padding:10px 13px 11px;border-radius:3px;text-align:left;color:#f4ecd8;background:linear-gradient(90deg,rgba(10,9,8,.82),rgba(10,9,8,.5));border-left:3px solid #e2b85c}
#helpC small,#helpC .ok,#helpC b[hidden]{display:none}#helpC b{display:block;font-size:14.5px;margin-bottom:3px;color:#ffe0a0}#helpC p{margin:0;font-size:13px;line-height:1.5;opacity:.94;word-break:keep-all}@keyframes tipIn{from{opacity:0;transform:translateX(-14px)}to{opacity:1;transform:none}}body.misOn #helpC,body.cine #helpC,body.photo #helpC{visibility:hidden}
body:has(#panelWrap:not([hidden]),#bigmap:not([hidden])) :is(#helpC,#popBox,#featCard,#placeName){visibility:hidden!important}
@keyframes popFade{from{opacity:0}}`;
document.head.appendChild(css);
const box = document.createElement('div'); box.id = 'popBox'; document.body.appendChild(box);
const q = []; let busy = false;
/* v48 big words take turns. A title that is still fading away counts as being there: a 「부탁 완료」 card used to come up on the last of a mission's title.
   UI.titleUp(skip): is a big title (mission, place, verse, day, arrival) to be seen now, apart from the one named? */
const toastUp = () => { const e = document.getElementById('toast'); return !!e && (e.classList.contains('show') || +getComputedStyle(e).opacity > 0.03); };
const BIG = ['misCard', 'placeName', 'stVerse', 'afterV', 'daycard', 'arrival'];
UI.bigOf = id => { const e = document.getElementById(id); if (!e || e.hidden) return null; const c = getComputedStyle(e); return +c.opacity > 0.03 && c.visibility !== 'hidden' && c.display !== 'none' || e.classList.contains('on') && c.visibility !== 'hidden' ? e : null; };
/* the day and a verse wait for whatever is up; what has waited too long is let go */
UI.turn = (fn, max) => { const t0 = performance.now(), up = id => { const e = document.getElementById(id); return !!e && !e.hidden && e.classList.contains('show'); }, ok = () => !(scene() || (UI._bf && (UI._bf.fade || UI._bf.narr)) || UI.titleWait || UI.titleUp() || box.children.length || up('toast') || up('featCard'));
  if (ok()) return fn(); const iv = setInterval(() => { if (ok()) { clearInterval(iv); fn(); } else if (performance.now() - t0 > (max || 9000)) clearInterval(iv); }, 120); };
{ const d0 = UI.dayCard; UI.dayCard = function (...a) { UI.turn(() => { d0.apply(UI, a); }); }; }
UI.titleUp = skip => BIG.some(id => id !== skip && !!UI.bigOf(id));
const scene = () => G.Scout?.on || (G.Cine && G.Cine.on) || Game.cineOn || (G.Opening && G.Opening.on), covered = () => scene() || UI._bf?.panel || UI._bf?.dialog || UI._bf?.map || document.body.classList.contains('misOn');
UI.pop = function (t, sub, ic, guide) {
  q.push({t,sub,ic,guide,owner:Game.S(),area:UI.noticeArea()});
  if (!busy) next();
};
/* a card never comes up on the last frame of a film nor over hands at work: the eye gets its place back first.
   UI.freeFor(): seconds since a film, a talk or an act of his ended (0 while one is on) */
let fClock = 0, fFilm = 0, fAct = 0;
const working = () => { const p = Game.P; return !!(p && (p.act || (p.emote && !p.emote.idle && !p.emote.amb) || p.cpose || p.atk)) || !!UI._bf?.dialog; };
setInterval(() => { const n = performance.now(), d = Math.min(.5, (n - fClock) / 1000); fClock = n; fFilm = scene() || UI._bf?.fade || UI._bf?.narr ? 0 : fFilm + d; fAct = working() ? 0 : fAct + d; }, 120);
UI.settled = () => fFilm > 4 && fAct > .8 && !scene() && !working();
const mapOpen = () => { const m = document.getElementById('bigmap'); return !!(m && !m.hidden); };
const featUp = () => { const f = document.getElementById('featCard'); return !!(f && !f.hidden && f.classList.contains('show')); };
UI.cardUp = () => !!document.getElementById('helpC') || featUp() || !!(box && box.children.length); /* v18.42 one card on screen at a time */
function next() {
  const index=UI.noticeIndex(q);
  if(index<0){busy=false;return;}
  if (!UI.settled() || UI.handsBusy() || covered() || UI.titleWait || UI.titleUp() || toastUp() ||
      document.body.classList.contains('after') || UI._bf?.fade || UI._bf?.narr ||
      mapOpen() || document.getElementById('helpC') || featUp()) {
    busy=true;
    setTimeout(next,400);
    return;
  }
  busy=true;
  const it=q.splice(index,1)[0];
  // A queued discovery can wait or be discarded on a save change. Only
  // count its menu hint when we actually present the card.
  if(it.guide && UI.firstLesson(it.guide.key)){
    it.sub=(it.sub ? it.sub+' · ' : '')+it.guide.text;
  }
  it.guide=null;
  const {t,sub,ic}=it;
  const c = document.createElement('div'); c.className = 'popC'; c.innerHTML = `<div class="pi">${UI.icon(ic || 'star', '#5a3a10')}</div><div><b></b>${sub ? '<span></span>' : ''}</div>`;
  c.querySelector('b').textContent = UI.txt(t); if (sub) c.querySelector('span').textContent = UI.txt(sub);
  for (let i = 0; i < 9; i++) { const s = document.createElement('i'); s.className = 'sp'; const a = Math.random() * Math.PI * 2, r = 40 + Math.random() * 60; s.style.left = '30px'; s.style.top = '30px'; s.style.setProperty('--dx', Math.cos(a) * r + 'px'); s.style.setProperty('--dy', Math.sin(a) * r + 'px'); s.style.animationDelay = (Math.random() * 0.15) + 's'; c.appendChild(s); }
  box.appendChild(c);
  if (!it.chimed) sfx('levelup', { vol: 0.32, pitch: 1.5 });
  it.chimed=true;
  const T = q.some(UI.noticeHere) ? 1100 : 1650, t0 = performance.now();
  const iv = setInterval(() => {
    const n=performance.now()-t0;
    if(!UI.noticeHere(it) || covered() || UI.handsBusy() || UI._bf?.fade) {
      clearInterval(iv);
      c.remove();
      if(n<900 && it.owner===Game.S())q.unshift(it);
      next();
    } else if(n>=T) {
      clearInterval(iv);
      c.classList.add('out');
      setTimeout(()=>{c.remove();next();},330);
    }
  },60);
}
// Show a tip once and discard queued lessons when changing saves.
const HQ = []; /* v18.34 one help card at a time (two at once doubled the backdrop and freed the controls under the second) */
UI.help = function (key, t, line) {
  const S=Game.S();
  if (!S || Game.SET.help==='off' || UI.seenLesson(key) || HQ.some(m=>m.key===key&&m.S===S)) return false;
  if (cur || !calm() || box.children.length || toastUp() || UI.titleWait || UI.titleUp()) {
    HQ.push({key,t,line,S,area:UI.noticeArea()});
    return true;
  }
  return UI.firstLesson(key) && showHelp(key,t,line);
};
/* v18.42 a help card (it stops the controls) waits while Joseph swims, runs or drives, and never covers another card; then they come one by one */
const calm = () => { if (G.Sling?.on || document.querySelector("#hint.show") || (G.Cine && G.Cine.on) || Game.cineOn || document.body.classList.contains('misOn') || document.body.classList.contains('regard') || (UI._bf && UI._bf.narr)) return false; /* v31 nor over the mission title */ /* v29 never over a scene */ const P = Game.P, s = Game.S(); if (!P || Game.mode !== 'play') return true; if (s && s.q && s.q.riding && G.Cart && G.Cart.speed && Math.abs(G.Cart.speed()) > 1.2) return false; if (P.ride && G.Ride && G.Ride.H && Math.abs(G.Ride.H.v || 0) > 1.2) return false; return true; };
setInterval(() => {
  const area=UI.noticeArea(),s=Game.S();
  if(cur && (cur.S!==s || cur.area!==area || G.Cine?.on || G.Sling?.on ||
      UI._bf?.map || UI._bf?.panel || Game.SET.help==='off'))cur.close();
  // Contextual controls from a different location no longer make sense.
  for(let i=HQ.length-1;i>=0;i--)if(HQ[i].S!==s||HQ[i].area!==area)HQ.splice(i,1);
  if(!busy && q.length)next();
  if(!HQ.length || document.getElementById('helpC') || featUp() ||
      box.children.length || q.some(UI.noticeHere) || toastUp() || UI.titleWait ||
      UI.titleUp() || !calm() || UI.busy?.() || mapOpen())return;
  const n=HQ.shift();
  if(UI.firstLesson(n.key))showHelp(n.key,n.t,n.line);
},350);
let cur = null;
UI.dismissLesson = key => {
  if (cur?.key===key) cur.close();
  for (let i=HQ.length-1;i>=0;i--) if(HQ[i].key===key) HQ.splice(i,1);
};
const shortHelp={
  horseRide:'앞으로 밀어 걷고 뒤로 당겨 멈춰요',
  cartDrive:'전진을 두 번 누르면 보통 걸음, 세 번이면 달려요',
  cartFast:'금빛 고리로 말의 기력을 살펴요',
  cart:'수레 뒤에서 타고 앞에서 말을 돌봐요',
  stWind:'바람을 거슬러 가면 가까이 갈 수 있어요',
  dreamW:'별지도로 섬을 골라요',
  caveJump:'돌 앞에서 점프를 한 번씩 눌러요'
};
function showHelp(key,t,line) {
  const brief=Game.SET.help!=='on';
  if(brief)line=shortHelp[key]||UI.short(UI.txt(line),36);
  const el = document.createElement('div'); el.id = 'helpC'; el.innerHTML = `<div class="hc"><small>처음이에요</small><b></b><p></p><div class="ok">눌러서 닫기</div></div>`; el.querySelector('b').textContent = UI.txt(t); el.querySelector('p').textContent = UI.txt(line);
  if(t==='도움말'||key==='caveJump')el.querySelector('b').hidden=true;
  const close = () => { if (!el.isConnected) return; el.remove(); cur = null; }; /* v18.42 the next card comes from the queue ticker above */ el.addEventListener('pointerdown', e => { e.preventDefault(); close(); }); document.body.appendChild(el); cur = { key,close,S:Game.S(),area:UI.noticeArea() }; sfx('insight', { vol: 0.22, pitch: 1.2 }); const T = brief ? 2200 + String(line).length*44 : 3200 + String(line).length * 75; let left = T, tk = setInterval(() => { if (!el.isConnected) { clearInterval(tk); return; } const ts = document.getElementById('toast'); if (ts && ts.classList.contains('show')) return; /* 알림에 자리를 내준 동안은 읽을 시간이 줄지 않아요 */ left -= 100; if (left <= 0) { clearInterval(tk); el.classList.add('out'); setTimeout(close, 550); } }, 100); return true; };
// the old one-time tips now use the help card (first sentence = title, the rest = the line)
UI.tipOnce = function (key, m) { const s = String(m), i = s.indexOf(' · '); return UI.help(key, i > 0 ? s.slice(0, i) : '도움말', i > 0 ? s.slice(i + 3) : s); };
})(window.G);
