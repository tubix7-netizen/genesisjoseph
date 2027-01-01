/* 약속의 길 · Standard Gamepad API. Everything is read locally in the
 * focused game tab. No device IDs, pairing, analytics or background input.
 * A gamepad supplies the same action edges as the keyboard and two sticks. */
'use strict';
(function(G){
if(!navigator.getGamepads)return;
const g=G.Game,U=G.UI,I=g.INPUT;
const D=G.Pad={active:false,connected:false};
const $=s=>document.getElementById(s);
const held=new Map(),controls=['KeyE','KeyC','KeyF','Space','KeyT','KeyV','KeyX','KeyF',
  'KeyM','KeyI','ShiftLeft','KeyZ','KeyG','KeyR','KeyQ','KeyV'];
const nowVisible=el=>!!(el&&el.isConnected&&el.getClientRects().length&&!el.disabled&&
   getComputedStyle(el).visibility!=='hidden');
const typing=()=>document.activeElement?.matches('input:not([type=range]),textarea,[contenteditable=true]');
let current=null,last=[],t0=0,pointer=null,foc=null,armed=false,blocked=false;
let repeat=0,axisDir=-1,probe=0;
function key(k,down){
  const names={Space:' ',ShiftLeft:'Shift',ControlLeft:'Control',Equal:'=',Minus:'-'};
  document.body.dispatchEvent(new KeyboardEvent(down?'keydown':'keyup',{code:k,
    key:names[k]||k.replace('Key','').toLowerCase(),bubbles:true,cancelable:true}));
}
function press(index,k){
  if(!k||held.has(index)||I.keys[k]||Array.from(held.values()).includes(k))return;
  held.set(index,k);key(k,true);
}
function release(index){
  const k=held.get(index);if(!k)return;
  key(k,false);held.delete(index);
}
function point(b){
  if(pointer!==b)pointer?.classList.remove('padCurrent');
  pointer=b;if(!b)return;
  b.classList.add('padCurrent');
  // Keep the tablet focus and the native text keyboard separate.
  if(!b.matches('input,textarea'))b.focus({preventScroll:true});
  b.scrollIntoView({block:'nearest',inline:'nearest',behavior:'instant'});
}
function off(){
  D.active=false;document.body.classList.remove('padActive');point(null);foc=null;
}
function reset(){
  if(held.size){
    if(held.has(0))G.Regard?.close?.();
    if(held.has(7)||held.has(2))G.Combat?.releaseAttack?.(true);
    for(const i of held.keys())release(i);
  }
  off();last=[];repeat=0;axisDir=-1;probe=0;armed=false;
  current=null;D.connected=false;
}
window.addEventListener('pointerdown',off,{capture:true,passive:true});
window.addEventListener('keydown',e=>{if(e.isTrusted)off();},true);
window.addEventListener('gamepadconnected',()=>{probe=0;});
window.addEventListener('gamepaddisconnected',e=>{if(e.gamepad.index===current)reset();});
window.addEventListener('blur',reset);
document.addEventListener('visibilitychange',()=>{if(document.hidden)reset();});
const zone=(x,y,cut)=>{
  const l=Math.hypot(x,y);
  if(!(l>cut))return [0,0];
  const r=Math.min(1,(l-cut)/(1-cut))/l;
  return [x*r,y*r];
};
function dirIndex(x,y){
  return Math.max(Math.abs(x),Math.abs(y))<.536?-1:Math.abs(x)>Math.abs(y)?(x>0?15:14):(y>0?13:12);
}
function panel(){
  if(G.Scout?.on)return null;
  if(g.mode==='title')return document.querySelector('#title .slotAsk')||$('title');
  if(G.Regard?.on)return $('regard');
  if(G.Hearth?.KIT?.R)return $('kit');
  if(!$('bigmap').hidden)return $('bigmap');
  if(!$('dialog').hidden)return $('dialog');
  if(!$('narr').hidden)return $('narr');
  if(!$('panelWrap').hidden)return $('panelWrap');
  if(!U.busy())return null;
  for(const key of ['rotate','opening','chat','mg','sav','cookUI','helpC']){
    const p=$(key);if(nowVisible(p))return p;
  }
  return null;
}
function buttons(box){
  return [...box.querySelectorAll('button,[role="button"],input[type=range]')].filter(nowVisible);
}
const center=b=>{const r=b.getBoundingClientRect();return [r.x+r.width*.5,r.y+r.height*.5];};
function select(box,dir){
  const list=buttons(box);
  if(!list.length)return;
  if(!pointer||!list.includes(pointer)){
    point(list.find(b=>b.matches('[data-no],[data-start],[data-view=cont],.on,[data-sel=all],.cookTouch'))||list[0]);return;
  }
  if(pointer.matches('input[type=range]')&&dir>13){
    if(dir===14)pointer.stepDown();else pointer.stepUp();
    for(const t of ['input','change'])pointer.dispatchEvent(new Event(t,{bubbles:true}));
    return;
  }
  const [x,y]=center(pointer);let best=Infinity,choice=null;
  for(const b of list){
    if(b===pointer)continue;
    const [u,v]=center(b),d=[y-v,v-y,x-u,u-x][dir-12],side=Math.abs(dir<14?u-x:v-y);
    if(d<3)continue;
    const cost=d+side*(side>d*1.4?2.38:1.34);
    if(cost<best){choice=b;best=cost;}
  }
  point(choice||pointer);
}
function rootAction(box,i){
  if(i===0&&pointer&&box.contains(pointer)&&nowVisible(pointer)){
    // A held trigger must not be able to click through two layers of UI.
    if(!pointer.matches('input'))pointer.click();
    return true;
  }
  return false;
}
function menu(box,i){
  const id=box.id;
  if(i>=12){select(box,i);return;}
  if(id==='kit'){
    const r=G.Hearth.KIT.R;
    if(r?.film&&!r.done){
      if(i===0)r.flow?.down();
      if(i===1)r.cancel?.();
      if(i===3)r.skip?.();
      return;
    }
    if(rootAction(box,i))return;
    if((i===0||i===1)&&r?.done)r.close(false);
    else if(i===0)press(i,'KeyE');
    return;
  }
  if(id==='bigmap'){
    if(G.CaveAtlas?.isOpen()){
      if(i===8||i===1)$('bmX').click();
      else if(i===4||i===5)G.CaveAtlas.pad(0,0,i===5?1.39:1/1.39);
      else if(i===0&&!rootAction(box,i))G.CaveAtlas.pad(0,0,1,true);
      return;
    }
    if(i===8){$('bmX').click();return;}
    if(i===1){if(!G.FieldMap?.padBack?.())$('bmX').click();point(null);return;}
    if(i===4||i===5){G.FieldMap?.pad?.(0,0,i===5?1.39:1/1.39);return;}
    if(i===0&&!rootAction(box,i)){
      G.FieldMap?.pad?.(0,0,1,true);
      const b=box.querySelector('#fmCard [data-do=go]');
      if(nowVisible(b))point(b);
    }
    return;
  }
  if(id==='narr'||id==='dialog'){
    if(i===0&&!rootAction(box,i)){
      if(id==='dialog'&&!$('dChoices').hidden)select(box,13);else press(i,'Space');
    }
    return;
  }
  if(id==='panelWrap'&&(i===4||i===5)&&U.menuStep?.(i===5?1:-1)){point(null);return;} // LB/RB walk the doors of the journey menu
  if(i===1||i===9){
    if(box.classList.contains('slotAsk'))box.querySelector('[data-no]')?.click();
    else if(id==='panelWrap')press(i,'Escape');
    else if(id==='regard')G.Regard.close();
    else if(id==='title')box.querySelector('[data-view=home]')?.click();
    return;
  }
  if(i===0&&!rootAction(box,i))select(box,13);
}
function down(i,box){
  if(typing()){
    if(i===1)document.activeElement.blur();return;
  }
  if(box){menu(box,i);return;}
  if(g.mode!=='play')return;
  if(G.Scout?.on){
    press(i,({0:'KeyE',1:'Escape',2:'KeyC',3:'KeyI',4:'Minus',5:'Equal',8:'KeyM',11:'KeyZ',12:'Equal',13:'Minus'})[i]);
    return;
  }
  if(U.busy()||g.cineOn){if(i===0)press(i,'KeyE');return;}
  if(i===10&&!g.P.ride){g.toggleSprint();return;}
  if(i===12&&G.Ride?.isHorse()){G.Ride.autoToggle();return;}
  press(i,controls[i]);
}
let disabled=false;
function sample(now){
  if(disabled||document.hidden||(current===null&&now<probe))return;
  if(!document.hasFocus()){if(current!==null)reset();return;}
  probe=now+814;
  let a;
  try{a=navigator.getGamepads();}catch(_){reset();disabled=true;return;}
  let pad;
  for(const v of a){
    if(!v||!v.connected||v.mapping!=='standard')continue;
    if(!pad||v.index===current)pad=v;
  }
  if(!pad){if(current!==null)reset();return;}
  if(current!==pad.index){reset();current=pad.index;D.connected=true;}
  const [x,y]=zone(pad.axes[0]||0,pad.axes[1]||0,.153);
  const [rx,ry]=zone(pad.axes[2]||0,pad.axes[3]||0,.142);
  const keys=pad.buttons.slice(0,16).map(b=>!!b.pressed||b.value>.564);
  const dt=G.clamp((now-t0)*.001,0,.07);t0=now;
  if(!armed){
    last=keys;
    if(!keys.some(Boolean)&&Math.max(Math.abs(x),Math.abs(y),Math.abs(rx),Math.abs(ry))<.2)armed=true;
    return;
  }
  const movement=x||y||rx||ry;
  const pressed=keys.some((b,i)=>b&&!last[i]);
  if(pressed && !G.Audio?.on)G.Audio?.init?.();
  if(!D.active&&(movement||pressed)){
    D.active=true;document.body.classList.add('padActive');
  }
  for(const i of held.keys())if(!keys[i])release(i);
  if(!D.active){last=keys;return;}
  const box=panel();
  if(box!==foc){point(null);foc=box;axisDir=-1;repeat=0;blocked=!!box;}
  if(box&&!typing()&&box.id!=='kit'){
    if(box.id==='bigmap'){
      if(movement){point(null);(G.CaveAtlas?.isOpen()?G.CaveAtlas:G.FieldMap)?.pad?.(x*dt*365,y*dt*365,Math.exp(-ry*dt*2.27));}
    }else if(ry&&box.id==='panelWrap'){
      const body=$('pBody');if(body)body.scrollTop+=ry*dt*482;
    }
    if(blocked&&!x&&!y)blocked=false;
  }
  let dir=keys.findIndex((yes,i)=>i>=12&&yes);
  if(dir<0&&box&&!blocked&&box.id!=='bigmap')dir=dirIndex(x,y);
  if(box&&dir>=12){
    if(dir!==axisDir||now>repeat){select(box,dir);repeat=now+(dir===axisDir?164:412);}
  }
  axisDir=dir;
  for(let i=0;i<keys.length;i++){
    if(!keys[i]||last[i]||box&&i>=12)continue;
    down(i,box);if(panel()!==box)break;
  }
  last=keys;
  if(box||U.busy()||typing()||!movement||g.mode!=='play'||g.cineOn)return;
  return [x,y,rx,ry];
}
// Mix only for the duration of this frame. Pointer release, disconnect and
// the pause menu cannot leave synthetic stick deflection behind.
const frame=g.frame;
g.frame=function(now){
  const a=sample(now);
  if(!a)return frame.apply(this,arguments);
  const {mx,my,cx,cy}=I,walk=!mx&&!my,look=!cx&&!cy;
  if(walk){I.mx=a[0];I.my=a[1];}
  if(look){I.cx=a[2];I.cy=a[3];}
  try{return frame.apply(this,arguments);}
  finally{if(walk){I.mx=mx;I.my=my;}if(look){I.cx=cx;I.cy=cy;}}
};
})(window.G);
