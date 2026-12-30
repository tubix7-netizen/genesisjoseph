/* 약속의 길 · 두 원이 겹칠 때
   꾹 눌러 물매를 휘두르고 두 원이 겹칠 때 손을 뗀다.
   살짝 누르면 한 번 돌려 던지고, 아래로 끌거나 Esc를 누르면 거둔다. */
'use strict';
(function (G) {
const Game = G.Game, $ = id => document.getElementById(id), sfx = (n, o) => G.Audio && G.Audio.sfx(n, o);
const SL = G.Sling = { on: null };
const free = () => !(G.Phys && G.Phys.held) && !(G.Cart && G.Cart.bCtx && G.Cart.bCtx()) && !(G.Homes && G.Homes.lockCtx && G.Homes.lockCtx()) && !Game.P.downed && !Game.P.climb; /* v18.34 B shows 「내리기」/「문단속」, or a held jar is thrown: then the sling leaves the press alone */
const kind = () => { const S = Game.S(), h = S && S.hero; if (!h || h.mode !== 'ranged' || !h.ranged) return null; const k = G.Combat.armedK ? G.Combat.armedK() : h.ranged, g = G.Combat.GEAR[k]; return g && g.kind === 'ranged' && free() ? k : null; };
const isSling = () => !!kind(), clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const target = () => { const t = G.Lock && G.Lock.target; return t && !t.K && t.st !== 'dead' && t.st !== 'gone' ? t : null; };
const RANGE = () => { const g = G.Combat.GEAR[kind() || 'sling'], h = Game.S().hero; return g.range + (h.sk ? h.sk.aim * 2 : 0); };
const ring = document.createElement('div'); ring.id = 'aimRing'; ring.hidden = true; document.body.appendChild(ring);
{ const c = document.createElement('style'); c.textContent = `#aimRing{position:fixed;left:0;top:0;z-index:6;pointer-events:none;border-radius:50%;border:1.6px solid rgba(255,240,206,.9);box-shadow:0 0 10px rgba(255,226,160,.35),inset 0 0 14px rgba(255,226,160,.16)}#aimRing.cancel{border-color:rgba(255,150,130,.7);border-style:dashed}body.cine #aimRing,body.busy #aimRing{visibility:hidden}`; document.head.appendChild(c); }
// A slow breath comes around again. A short tap still performs the whole
// old throw and can hit normally. Only a deliberate release within the
// two teeth of the sight earns the timed strike. Frames and rules share
// the same clock, including slow motion, mounted aim and a crouched shot.
const pulse=document.createElement('div');
pulse.id='slingSight';pulse.hidden=true;
pulse.innerHTML='<span class="slScale"><i></i><i></i><i></i><i></i></span><span class="slMoving"></span><span class="slPoint"></span>';
pulse.setAttribute('aria-hidden','true');
document.body.appendChild(pulse);
const moving=pulse.querySelector('.slMoving');
const lesson=document.createElement('div');
lesson.id='slingLesson';lesson.hidden=true;lesson.setAttribute('role','status');
document.body.appendChild(lesson);
let lessonTimer;
function endLesson(){
  clearTimeout(lessonTimer);
  lesson.hidden=true;lesson.replaceChildren();document.body.classList.remove('learnSling');
}
function introduce(){
  endLesson();
  G.UI.hint(null);
  if(!G.UI.firstLesson('slingRelease'))return;
  const t=document.createElement('b');
  t.textContent='두 원이 겹칠 때 손을 떼요';
  lesson.append(t,'너무 센 돌은 가죽과 뼈를 상하게 해요');
  lesson.hidden=false;document.body.classList.add('learnSling');
  lessonTimer=setTimeout(endLesson,4600);
}
const d2=a=>Math.hypot(a.x-Game.P.x,a.z-Game.P.z);
const ok=()=>Game.mode==='play'&&!Game.cineOn&&!G.UI.busy()&&!Game.P.knock&&!Game.P.downed&&!Game.P.swim&&!Game.P.act;
SL.beat=(time,focus=false)=>{
  const period=1.68,phase=(Math.max(0,time-.186)%period)/period;
  const ring=.5+.5*Math.cos(Math.PI*2*phase);
  return {ring,inside:ring<=(focus?.154:.106)};
};
// Track the skull in the same skeleton used to draw the moving head.
// The eye joint is a child of it. The neck on a grazing animal is not
// at its standing height, nor is the beak of a rising bird.
SL.point=(a,head=false)=>{
  const h=(G.BEAST_DEF[a.sp]?.H||.8)*(a.scale||1);
  const v=a.rig?.world,b=G.BEAST_DEF[a.sp]?.b;
  const ix=a.sp==='croc'?14:15;
  const m=v?.[b?.[ix]?.[1]===11?ix:11];
  const body=a.y+(a.fy||0);
  const wet=a.river?.deep>.1;
  if(m&&(head||wet)&&Math.hypot(m[12]-a.x,m[14]-a.z)<4.6){
    const y=wet?Math.max(m[13],Game.W().water.level+.037):m[13];
    return {x:m[12],y,z:m[14]};
  }
  return {x:a.x,y:body+(a.mark?.5:Math.max(.139,h*(head?.94:.648))),z:a.z};
};
function blocked(a){
  const P=Game.P;
  if(a.river?.hidden>.05)return '물속에 있어요';
  if(d2(a)>RANGE())return '조금 더 가까이';
  if(!a.mark&&G.Habitat?.clear){
    const origin={x:P.x,y:(P.ride&&G.Saddle?G.Saddle.y():P.y)+1.5,z:P.z};
    if(!G.Habitat.clear(origin,SL.point(a,true)))return '앞이 가려졌어요';
  }
  return '';
}
SL.resetSight=()=>{
  pulse.hidden=true;ring.hidden=true;ring.classList.remove('cancel');
  document.body.classList.remove('slingAim');
};
let pointer=null;
const stop=()=>{
  SL.on=null;SL.resetSight();guide(false);
  pointer=null;cancelling=false;Game.P.emote=null;G.Focus?.off?.();
};
SL.start=function(){
  if(SL.on||!ok()||Game.P.atk||Game.P.dodgeT>0)return;
  const k=kind(),g=k&&G.Combat.GEAR[k];
  if(!g)return;
  if(!target()&&G.Lock&&!G.Lock.aim){
    const a=G.Lock.nearest?.();
    if(a)G.Lock.target=a;
  }
  const t=target();
  if(!t){G.UI.toast('겨눌 짐승이 보이지 않아요');return}
  const bow=g.ammo==='arrow';
  if(!(bow?Game.have('arrow'):G.Stones.has())){
    G.UI.toast(bow?'화살이 없어요':'돌이 없어요');return;
  }
  const P=Game.P,focus=G.Focus?G.Focus.aimOn():false;
  if(P.stam<3){G.UI.toast('잠깐 숨을 돌려요');return}
  G.Acts?.stop();
  const a=SL.on={k,bow,t:0,r:1,focus,ph:Math.random()*6,animal:t};
  P.emote={k:bow?'shoot':'sling',t:0,dur:bow?1:0};
  if(bow)sfx('rope',{vol:.35,pitch:.8});
  else{document.body.classList.add('slingAim');a.beat=SL.beat(0);a.blocked=blocked(t);introduce()}
};
SL.spread=function(s,t){
  const run=clamp((t.speed||0)/9,0,1);
  return clamp(s.r*(.62+.62*d2(t)/RANGE())+run*.32,.06,1.3);
};
SL.release=function(){
  const s=SL.on;
  if(!s)return;
  const t=target(),P=Game.P;
  if(!t||s.animal!==t||!ok()||s.k!==kind()){stop();return}
  if(!s.bow&&s.t<.6){
    s.let=true;
    // Commit the pouch at finger-up, not several animation frames later.
    s.stone=G.Stones.pick(t);return;
  }
  const far=d2(t)>RANGE(),blind=s.bow?'':blocked(t);
  const reason=blind||s.blocked;
  const timed=!s.bow&&!s.let&&!reason&&!!s.ready;
  const stone=s.bow?null:s.stone||G.Stones.pick(t);
  stop();
  if(!s.bow&&reason){sfx('click',{pitch:.64,vol:.17});return}
  if(!s.bow&&(!stone||!Game.have(stone)))return;
  const calm=(t.alert||0)<.35&&t.st!=='chase'?1.5:1;
  const w=SL.spread(s,t),fit=stone&&G.Stones.fit(t,stone);
  const range=timed?0:Math.abs(Math.random()+Math.random()+Math.random()-1.5)*1.45*w;
  const off=s.bow?range:range*(fit?.best===stone ? .78 : 1);
  const head=timed||(s.bow&&!far&&off<.1);
  const miss=far||off>=.42;
  const mul=miss?1:head?2.6*calm:off<.3?calm:.5;
  const was=P.atk;
  SL.last=s;
  G.Combat.attack();
  if(P.atk&&P.atk!==was){
    Object.assign(P.atk,{tg:t,mul,crit:head,miss,short:far,head,timed,stone});
    P.atk.t=P.atk.dur*(s.bow?.5:.2);
    G.Stalk?.loosed(t,d2(t),far);
  }
};
SL.update=function(dt){
  const s=SL.on;
  if(!s)return;
  const t=target(),P=Game.P;
  if(!t||t!==s.animal||!ok()||kind()!==s.k){stop();return}
  s.t+=dt;
  if(s.let&&s.t>=.6){SL.release();return}
  const delta=Math.atan2(t.x-P.x,t.z-P.z)-P.face;
  P.face+=Math.atan2(Math.sin(delta),Math.cos(delta))*(-Math.expm1(-dt*14));
  if(P.emote)P.emote.t=s.bow?Math.min(.49,s.t*.7):s.t;
  const h=Game.S().hero,sk=h.sk?.aim||0,tired=Math.max(0,s.t-5-sk)*.09;
  const goal=clamp((s.focus?.1:.2-sk*.012)+clamp((P.spd||0)/4,0,1)*.6+
    (P.crouch?-.03:0)+tired+Math.sin(s.ph+s.t*2.2)*.045*(s.focus?.4:1),.06,1);
  s.r+=(goal-s.r)*(-Math.expm1(-dt*(goal>s.r?4:s.focus?3.4:1.7+sk*.12)));
  if(!s.bow){
    s.blocked=blocked(t);s.beat=SL.beat(s.t,s.focus);
    const now=!s.let&&!s.blocked&&!cancelling&&s.beat.inside;
    if(!s.ready&&now){G.haptic?.('tap');sfx('click',{vol:.165,pitch:1.27})}
    s.ready=now;
  }
};
// Render after the active camera has resolved the frame. In particular
// a shoulder camera can still be settling on the first locked frame.
SL.draw=function(){
  const s=SL.on,t=target();
  if(!s||!t||s.animal!==t)return SL.resetSight();
  const sight=s.bow?ring:pulse,W=G.UI.W,H=G.UI.H;
  const aim=s.bow?{x:t.x,y:(t.y||0)+(t.fy||0)+(t.d?.big?.95:t.sp==='hare'||t.sp==='partridge'?.3:.75),z:t.z}:SL.point(t,true);
  const q=G.R.project(aim.x,aim.y,aim.z,W,H);
  if(!q||q[0]<0||q[0]>W||q[1]<0||q[1]>H){sight.hidden=true;return}
  const scale=H*.5/Math.tan((Game.CAM.fov||.9)/2)/Math.max(1,q[2]);
  if(s.bow){
    const w=SL.spread(s,t),wr=(t.d?.big?.75:.34)+w*1.25,r=clamp(scale*wr,13,W*.42);
    ring.hidden=false;ring.style.width=ring.style.height=(2*r).toFixed(1)+'px';
    ring.style.transform=`translate(${q[0]-r}px,${q[1]-r}px)`;
    ring.style.opacity=d2(t)>RANGE()?.22:clamp(1.02-w*.6,.35,.95).toFixed(2);
    return;
  }
  const k=s.stone||G.Stones.pick(t);
  if(!k){stop();return}
  const r=clamp(scale*(t.d?.big?.317:.154),H<460?17:22,H<460?24:36);
  const b=s.beat.ring,extra=H<460?28:39;
  const radius=r+extra*b;
  pulse.hidden=false;
  pulse.style.transform=`translate3d(${q[0].toFixed(1)}px,${q[1].toFixed(1)}px,0)`;
  pulse.style.setProperty('--gate',r.toFixed(1)+'px');
  moving.style.width=moving.style.height=(2*radius).toFixed(1)+'px';
  pulse.dataset.state=cancelling?'cancel':s.blocked?'off':s.ready?'hit':'spin';
};
// take over the attack button and F while the sling is the weapon
const btn = $('btnAtk');
btn.addEventListener('pointerdown', e => { if (!isSling()||SL.on||e.button!==0) return; e.preventDefault(); e.stopImmediatePropagation(); y0 = e.clientY; cancelling = false; try { btn.setPointerCapture(e.pointerId); } catch (x) { } SL.start(); if(SL.on){pointer=e.pointerId;guide(true,0)} }, true);
// The cancel control fills with the distance from the press. Keep the
// centre of the picture text-free, even while switching stones.
const gd=document.createElement('div');
gd.id='slingCancel';gd.hidden=true;gd.setAttribute('aria-hidden','true');
gd.innerHTML='<i></i><b><em></em>✕</b>';document.body.appendChild(gd);
function guide(on,k){
  gd.hidden=!on;
  if(!on)return;
  const r=btn.getBoundingClientRect();
  gd.style.left=(r.left+r.width*.5)+'px';
  gd.style.top=(r.bottom+4)+'px';
  gd.style.setProperty('--p',Math.round(clamp(k,0,1)*100)+'%');
  gd.classList.toggle('on',k>=1);
}
/* v18.12j slide the finger down off 「쏘기」 while holding and let go there = cancel (no stone is spent, nothing is shot) */
let y0 = 0, cancelling = false;
SL.cancel = function () { endLesson(); if (!SL.on) return; cancelling = false; stop(); }; /* he lowers his arm; nothing is said */
const mark = e => { if (!SL.on||e.pointerId!==pointer) return; guide(true, (e.clientY - y0) / 48); cancelling = e.clientY - y0 >= 48; ring.classList.toggle('cancel', cancelling); };
btn.addEventListener('pointermove', mark, true);
const up = e => { if(e.pointerId!==pointer)return; if (SL.on) { e.preventDefault(); if (e.clientY !== undefined && e.type !== 'pointercancel') mark(e); if (cancelling || e.type === 'pointercancel') SL.cancel(); else SL.release(); } pointer=null;guide(false); };
btn.addEventListener('pointerup', up, true); btn.addEventListener('pointercancel', up, true); /* (no pointerleave: the finger is captured, so sliding down off the button no longer shoots early) */
addEventListener('keydown', e => { if(e.code==='Escape'&&SL.on){e.preventDefault();e.stopImmediatePropagation();SL.cancel();return}
  if (e.code === 'KeyF' && isSling() && Game.mode === 'play') { e.stopImmediatePropagation(); if (!e.repeat) SL.start(); } }, true);
addEventListener('keyup', e => { if(e.code==='KeyF'&&SL.on&&pointer===null) SL.release(); }, true);
btn.addEventListener('lostpointercapture',e=>{if(pointer===e.pointerId&&SL.on)SL.cancel()});
addEventListener('blur',()=>SL.cancel());
document.addEventListener('visibilitychange',()=>{if(document.hidden)SL.cancel()});
})(window.G);
