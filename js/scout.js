/* 약속의 길 · 멀리 보기
 * Only animals submitted for this frame may be observed. The eye ray must
 * also clear the ground, buildings, closed doors and solid tree trunks. */
'use strict';
(function(G){
const {Game:g,UI:U,Regard:R,TrailBook:T,Stalk:St,clamp,lerp}=G;
if(!T||!R||!g)return;
const P=g.P,C=g.CAM,S=()=>g.S(),{sin,cos,PI,hypot}=Math;
const L=G.Scout={on:false,k:0,fine:1,zoom:2,current:null};
const $=s=>document.getElementById(s);
const panel=document.createElement('section');panel.id='watchWild';panel.hidden=true;panel.setAttribute('aria-label','멀리 보기');
panel.innerHTML=`<div id="watchPan"></div>
  <div id="watchStep" aria-label="천천히 걷기"><div class="stick"><div class="knob"></div></div></div>
  <button type="button" id="watchLow">앉기</button>
  <div class="wwTop"><button id="watchBack" aria-label="멀리 보기 닫기">돌아가기</button>
    <div id="watchWind"><i>↑</i><span></span></div><button id="watchBook">수첩</button></div>
  <div id="watchAim"><i></i><i></i><i></i><i></i></div>
  <div class="wwFoot"><div class="wwRead"><b id="watchName"></b><span id="watchHint"></span></div>
    <div class="wwAct"><button id="watchZoom" aria-label="배율 바꾸기">2×</button>
    <button id="watchSave">기록하기</button><button id="watchMark">지도</button></div></div>`;
const cue=document.createElement('div');cue.id='stalkDirection';cue.hidden=true;
cue.innerHTML='<i>↑</i><b></b><span></span>';
document.body.append(panel,cue);
const pane=$('watchPan'),wind=$('watchWind'),aim=$('watchAim'),save=$('watchSave');
const hot=$('minimap'),zooms=[1,2,3.5,5];
hot.title='지도 열기 · 길게 누르면 멀리 보기 (Z)';
hot.setAttribute('aria-label',hot.title);
let focus=null,sm=2,eye=1.53,baseFov=0,alt=0,found=0,lastRead=null,block=0;
const can=()=>g.mode==='play'&&!g.inCave()&&g.EP()===G.EP.joseph&&!g.EP().dlc&&!U.busy()&&
  !g.cineOn&&!G.Cine?.on&&!g.cineCam&&!G.DW?.on()&&P.x<1000&&!P.ride&&!P.downed&&
  !P.swim&&!P.board&&!P.climb&&!P.magnet&&!P.act&&!P.carry&&!P.lock&&
  !G.Phys?.held&&!G.Combat?.inCombat&&!G.Combat?.fish&&!G.Regard?.on&&!G.Sling?.on&&!G.Lock?.target;
const txt=(el,t)=>{if(el.textContent!==t)el.textContent=t;};
const say=(title,hint)=>{txt($('watchName'),title);txt($('watchHint'),hint);};
const play=(key,vol=.44)=>G.Audio?.sfx?.(key,{vol});
function zoom(step){
  const i=zooms.indexOf(L.zoom);
  const next=clamp(i+step,0,zooms.length-1);
  if(i===next)return;
  L.zoom=zooms[next];
  txt($('watchZoom'),L.zoom+'×');play('click',.22);
}
function setFlag(id){panel.classList.toggle('wwFound',!!id);save.disabled=!id;}
function clear(){
  lastRead=focus=L.current=null;found=0;setFlag(null);
  aim.style.setProperty('--watch','0');
}
L.open=()=>{
  if(L.on)return true;
  if(!can()){
    if(g.mode==='play'&&!U.busy()&&!g.cineOn)U.status('watchGround','지금은 멀리 볼 수 없어요','들에서 두 발을 땅에 디뎌요');
    return false;
  }
  U.releaseSticks();g.INPUT.actHeld=false;P.sprint=false;
  txt($('watchLow'),P.crouch?'일어서기':'앉기');
  clock=0;frame=null;
  clear();L.on=true;sm=L.zoom;eye=P.crouch?.976:1.536;alt=0;
  if(C.pitch>.495)C.pitch=.317;
  L.intro=U.firstLesson('watchAim')?4.2:0;
  say('멀리 보기',L.intro?'짐승을 가운데에 맞춰요':'');
  txt($('watchZoom'),L.zoom+'×');
  document.body.classList.add('watching');panel.hidden=false;play('rustle',.29);
  return true;
};
L.stop=immediate=>{
  if(!L.on&&!L.k)return;
  L.on=false;touches.clear();U.releaseSticks();
  clear();document.body.classList.remove('watching');panel.hidden=true;
  if(immediate){L.k=0;L.fine=1;if(baseFov)C.fov=baseFov;baseFov=0;if(P.sk)P.sk.sight=0;}
};
L.tick=dt=>{
  if(L.intro)L.intro=Math.max(0,L.intro-dt);
  if(L.on&&!can())L.stop(!!g.cineOn||!!g.cineCam);
  if(L.on||L.k){
    L.k=clamp(L.k+(L.on?1:-1)*dt*3.08,0,1);
    sm=lerp(sm,L.zoom,1-Math.exp(-dt*11));
    L.fine=lerp(1,1/Math.pow(sm,.831),L.k);
    txt($('watchLow'),P.crouch?'일어서기':'앉기');
    if(found>0)found=Math.max(0,found-dt);
  }
  trail(dt);
};
L.camera=(dt,c)=>{
  if(!L.k){baseFov=0;return;}
  const t=L.k*L.k*(3-2*L.k);
  const current=baseFov||(baseFov=c.fov);
  eye=lerp(eye,P.crouch?.976:1.536,1-Math.exp(-dt*10));
  const ax=-sin(c.yaw),az=-cos(c.yaw),dy=-sin(c.pitch),cp=cos(c.pitch);
  const x=P.x+ax*.084,z=P.z+az*.084,y=P.y+eye;
  c.x=lerp(c.x,x,t);c.y=lerp(c.y,y,t);c.z=lerp(c.z,z,t);
  c.lx=lerp(c.lx,x+ax*cp*10,t);c.ly=lerp(c.ly,y+dy*10,t);c.lz=lerp(c.lz,z+az*cp*10,t);
  c.fov=lerp(current,2*Math.atan(Math.tan(current*.5)/sm),t);
};
const inWay=G.Habitat.inWay,visible=p=>G.Habitat.clear(C,p);
L.visible=visible;
const bone=(B,i,pt)=>{
  const j=i*16,x=pt[2],y=pt[3],z=pt[4];
  return {x:B[j]*x+B[j+4]*y+B[j+8]*z+B[j+12],y:B[j+1]*x+B[j+5]*y+B[j+9]*z+B[j+13],
    z:B[j+2]*x+B[j+6]*y+B[j+10]*z+B[j+14]};
};
const wild=()=>G.Combat?.wild?.()||[];
// Direct hits on a moving animal outrank the forgiving cone used for tiny
// distant subjects. A sheep behind a browsing goat cannot win by having its
// pivot closer to the centre. Test the poses submitted for this frame, using
// the same weighted joints and the lower-detail triangles, at most 14 Hz.
let projected=new Float32Array(0),seen=new Uint32Array(0),stamp=0;
function intersect(sk,sy,cy,sp,cp,origin=C){
  const f=sk.mesh.outlineFile;
  if(!f)return Infinity;
  const {P,W,q,far}=f,d=sk.mesh.coat?.d,b=sk.bones;
  if(f.n>seen.length){
    seen=new Uint32Array(f.n+512);
    projected=new Float32Array(seen.length*3);
  }
  if(++stamp>=0xffffffff){stamp=1;seen.fill(0);}
  const v=projected;
  let nearest=Infinity;
  for(let j=0;j<far.length;j+=3){
    for(let k=j;k<j+3;k++){
      const id=far[k];
      if(seen[id]===stamp)continue;
      seen[id]=stamp;
      const i=id*3,u=id*11,o=id*8,m=W[o]*16,n=W[o+1]*16;
      const x=d?d[u]:P[i]*q,y=d?d[u+1]:P[i+1]*q,z=d?d[u+2]:P[i+2]*q;
      let a=b[m]*x+b[m+4]*y+b[m+8]*z+b[m+12];
      let h=b[m+1]*x+b[m+5]*y+b[m+9]*z+b[m+13];
      let e=b[m+2]*x+b[m+6]*y+b[m+10]*z+b[m+14];
      if(n!==m&&W[o+2]>5){
        const t=W[o+2]/255;
        a+=t*(b[n]*x+b[n+4]*y+b[n+8]*z+b[n+12]-a);
        h+=t*(b[n+1]*x+b[n+5]*y+b[n+9]*z+b[n+13]-h);
        e+=t*(b[n+2]*x+b[n+6]*y+b[n+10]*z+b[n+14]-e);
      }
      a-=origin.x;h-=origin.y;e-=origin.z;
      const az=-a*sy-e*cy;
      v[i]=a*cy-e*sy;v[i+1]=h*cp+az*sp;v[i+2]=az*cp-h*sp;
    }
    const a=far[j]*3,h=far[j+1]*3,c=far[j+2]*3;
    if((v[a]>0&&v[h]>0&&v[c]>0)||(v[a]<0&&v[h]<0&&v[c]<0))continue;
    const x=v[h]*v[c+1]-v[c]*v[h+1],y=v[c]*v[a+1]-v[a]*v[c+1];
    if(x*y<0)continue;
    const z=v[a]*v[h+1]-v[h]*v[a+1],area=x+y+z;
    if(z*x<0||z*y<0||Math.abs(area)<1e-10)continue;
    const r=(x*v[a+2]+y*v[h+2]+z*v[c+2])/area;
    if(r>.16&&r<nearest)nearest=r;
  }
  return nearest;
}
// A second caller follows this same moving surface with an open palm.
L.intersect=intersect;
function sense(scene){
  const cp=cos(C.pitch),sp=sin(C.pitch),cy=cos(C.yaw),sy=sin(C.yaw),wx=G.Weather?.cur||{};
  const h=S().time%24,night=h<5.65||h>19.81;
  const far=clamp((night?29:73)-(wx.fog||0)*39-(wx.rain||0)*18-(wx.dust||0)*34,12,73);
  const fov=Math.tan(C.fov*.5),cone=clamp(fov*.113*Math.min(1,innerWidth/innerHeight*1.62),.004,.093);
  const candidates=[];
  for(const sk of scene.skinned){
    const kind=sk.mesh?.species,def=G.BEAST_DEF?.[kind],bones=sk.bones;
    if(!kind||!def||!bones||sk.gone||sk.sight>.7||sk.mesh.wait||!(kind==='hound'||R.NOTE[kind]))continue;
    const point=bone(bones,0,def.b[0]),nose=bone(bones,11,def.b[11]);
    const height=def.H*hypot(bones[4],bones[5],bones[6]);
    const bound=(sk.mesh.bs?.[3]||def.H)*height/def.H*1.28;
    const vx=point.x-C.x,vy=point.y-C.y,vz=point.z-C.z,vp=-vx*sy-vz*cy;
    const cent=vp*cp-vy*sp;
    if(cent+bound<=.16||cent-bound>=far||height/Math.max(.16,cent-bound)<=fov*.022)continue;
    if(hypot(vx*cy-vz*sy,vy*cp+vp*sp)<=bound){
      const hit=intersect(sk,sy,cy,sp,cp);
      if(hit<far){
        const q={x:C.x-hit*sy*cp,y:C.y-hit*sp,z:C.z-hit*cy*cp};
        candidates.push({sk,sp:kind,x:point.x,y:point.y,z:point.z,q,dist:Math.max(hit,cent),score:hit-far});
        continue;
      }
    }
    for(const q of [point,nose]){
      const x=q.x-C.x,y=q.y-C.y,z=q.z-C.z,plane=-x*sy-z*cy;
      const depth=plane*cp-y*sp;
      if(!(depth>.662&&depth<far&&height/depth>fov*.022))continue;
      const offset=hypot(x*cy-z*sy,y*cp+plane*sp);
      const fit=offset/(depth*cone+height*(q===point?.379:.165));
      if(fit<1)candidates.push({sk,sp:kind,x:point.x,y:point.y,z:point.z,q,dist:depth,score:fit+depth*.012});
    }
  }
  candidates.sort((a,b)=>a.score-b.score);
  for(const obj of candidates.slice(0,7)){
    if(!visible(obj.q))continue;
    const subject=obj.sk.observed||wild().find(a=>a.sk===obj.sk)||
      g.ENT.animals.find(a=>a.sk===obj.sk)||G.Dogs?.list?.find(a=>a.sk===obj.sk)||G.Ride?.list?.find(a=>a.sk===obj.sk);
    if(subject&&/^(dead|gone)$/.test(subject.st))continue;
    if(subject?.rig?.paddle>.55)obj.behavior='swim';
    if(!subject&&obj.y-g.W().heightAt(obj.x,obj.z)>(G.BEAST_DEF[obj.sp].H+1.11))obj.behavior='flight';
    obj.subject=subject;
    return obj;
  }
  return null;
}
function breeze(o){
  const [x,z]=St?.wind||[.905,.425];
  const yaw=Math.atan2(x,z)-C.yaw-PI;
  const w=G.Weather?.cur?.wind??.68;
  wind.firstElementChild.style.transform=`rotate(${-yaw}rad)`;
  const d=o?hypot(o.x-P.x,o.z-P.z):0;
  const to=o?((o.x-P.x)*x+(o.z-P.z)*z)/Math.max(d,.01):0;
  const mist=St&&o?St.scent(o):0;
  txt(wind.lastElementChild, w<.04?'고요함':(w>1.35?'센 바람':'바람')+' · '+T.dir(Math.atan2(x,z))+'쪽');
  return w<.04?'바람이 잦아들었어요':mist>.063?'냄새가 닿아요':
      to>.54?'바람이 짐승 쪽으로 불어요':to<-.51?'맞바람이라 냄새가 덜 닿아요':'옆바람이 불어요';
}
function label(o){
  const n=o.sp==='hound'?'사냥개':R.NOTE[o.sp][0];
  const state=T.behavior(o.subject,o.behavior);
  return `${n}　${Math.round(o.dist)}걸음 · ${state}`;
}
function setView(o){
  const hint=breeze(o);
  if(focus!==o?.sk){
    focus=o?.sk;found=0;alt=0;lastRead=null;setFlag(false);
  }
  L.current=o;
  if(!o){
    say('멀리 보기',L.intro?'짐승을 가운데에 맞춰요':'');
    txt(save,'기록하기');return;
  }
  L.intro=0;
  const ready=alt>=.31;
  setFlag(ready&&lastRead!==o.sk);
  if(ready) {
    const taken=lastRead===o.sk;
    say(label(o),taken&&found?'수첩에 그려 두었어요.':hint);
    txt(save,taken?'기록했어요':'기록하기');
  }else {say('살펴보는 중',hint);txt(save,'기록하기');}
}
let clock=0,frame;
L.frame=(scene,dt)=>{
  if(!L.on&&!L.k)return;
  if(P.sk)P.sk.sight=clamp((L.k-.351)*2.53,0,1);
  if(L.k>.543&&P.propD){
    const i=scene.dyn.indexOf(P.propD);if(i>=0)scene.dyn.splice(i,1);
  }
  if(!L.on||L.k<.993)return;
  frame=scene;clock-=dt;
  if(clock<=0){
    clock=.071;setView(sense(scene));
  }
  if(focus){
    alt=Math.min(.5,alt+dt);
    aim.style.setProperty('--watch',clamp(alt/.31,0,1));
  }else aim.style.setProperty('--watch','0');
};
L.snap=()=>{
  if(!L.on||!frame||alt<.31||!focus||lastRead===focus)return;
  const o=sense(frame);
  if(!o||o.sk!==focus){setView(o);return;}
  if(!T.observe(o.sp,o))return;
  lastRead=o.sk;found=3.5;play('page');setView(o);g.save(true);
};
function pin(){
  let target=null;
  if(focus&&alt>=.31&&frame){
    const o=sense(frame);
    if(o?.sk===focus){
      L.snap();
      if(lastRead===o.sk){const k=o.sp;L.stop(true);T.show(k);return;}
    }
  }
  const W=g.W(),dx=-sin(C.yaw)*cos(C.pitch),dz=-cos(C.yaw)*cos(C.pitch),dy=-sin(C.pitch);
  for(let r=.5;r<=173;r+=.45){
    const x=C.x+dx*r,z=C.z+dz*r,y=C.y+dy*r;
    if(Math.max(Math.abs(x),Math.abs(z))>W.half-1)break;
    if(W.heightAt(x,z)>=y||W.near(x,z).some(c=>c.on&&inWay(c,C,dx*r,dy*r,dz*r))){
      target={x:x-.626*dx,z:z-.626*dz,n:'바라본 곳',ic:'note',zone:'멀리 보기'};break;
    }
  }
  if(!target){say('표시할 곳이 없어요',U.firstLesson('watchPin')?'땅을 비추고 지도를 누르세요':'');clock=1.74;return;}
  L.stop(true);U.bigMap();G.FieldMap?.point(target,true);
}
$('watchMark').onclick=pin;
$('watchZoom').onclick=()=>zoom(L.zoom===5?-3:1);
$('watchBack').onclick=()=>L.stop();
$('watchBook').onclick=()=>{L.stop(true);U.menu('watch');};
save.onclick=L.snap;
$('watchLow').onclick=()=>G.Vitals?.crouch();
U.stick($('watchStep'),$('watchStep').firstElementChild,(x,y)=>{g.INPUT.mx=x;g.INPUT.my=y;});
const touches=new Map();
let radius=0,startZoom=2;
function span(){
  const [a,b]=touches.values();
  return !b?0:Math.hypot(a.x-b.x,a.y-b.y);
}
pane.addEventListener('pointerdown',e=>{
  if(touches.size>=2)return;
  touches.set(e.pointerId,{x:e.clientX,y:e.clientY});radius=span();startZoom=L.zoom;
  pane.setPointerCapture(e.pointerId);
  e.stopPropagation();e.preventDefault();
});
pane.addEventListener('pointermove',e=>{
  const v=touches.get(e.pointerId);
  if(!v)return;
  if(touches.size===1)g.camDrag(e.clientX-v.x,e.clientY-v.y);
  v.x=e.clientX;v.y=e.clientY;
  if(touches.size===2){
    const index=zooms.indexOf(L.zoom),want=startZoom*span()/Math.max(12,radius);
    if(index<zooms.length-1&&want>Math.sqrt(L.zoom*zooms[index+1])*1.044)zoom(1);
    else if(index>0&&want<Math.sqrt(L.zoom*zooms[index-1])*.955)zoom(-1);
  }
});
for(const k of ['pointercancel','pointerup','lostpointercapture'])pane.addEventListener(k,e=>{
  touches.delete(e.pointerId);radius=span();
});
pane.addEventListener('wheel',e=>{
  e.preventDefault();if(Math.abs(e.deltaY)<.3||performance.now()<block)return;
  block=performance.now()+187;zoom(e.deltaY>0?-1:1);
},{passive:false});
let tap=null,ignore=0;
function end(){if(tap)clearTimeout(tap.id);tap=null;}
hot.addEventListener('pointerdown',e=>{
  if(!can()||e.button!==0)return;
  end();tap={p:e.pointerId,x:e.clientX,y:e.clientY,id:setTimeout(()=>{
    if(L.open())ignore=performance.now()+1090;
    tap=null;
  },483)};
});
window.addEventListener('pointermove',e=>{
  if(tap?.p===e.pointerId&&hypot(e.clientX-tap.x,e.clientY-tap.y)>14)end();
},true);
for(const k of ['pointerup','pointercancel'])window.addEventListener(k,e=>{if(tap?.p===e.pointerId)end();},true);
hot.addEventListener('click',e=>{
  if(L.on||ignore>performance.now()){e.stopImmediatePropagation();e.preventDefault();ignore=0;}
},true);
hot.addEventListener('contextmenu',e=>e.preventDefault());
window.addEventListener('keydown',e=>{
  if(e.metaKey||e.ctrlKey||e.altKey||e.target?.matches?.('input,textarea,[contenteditable=true]'))return;
  const k=e.code;
  if(!L.on&&!(k==='KeyZ'&&can()))return;
  if(L.on&&(k.startsWith('Arrow')||['KeyA','KeyW','KeyS','KeyD','KeyC','ControlLeft'].includes(k)))return;
  if(L.on&&k==='Tab')return;
  if(L.on&&e.target?.matches?.('#watchWild button')&&k==='Enter')return;
  e.preventDefault();e.stopImmediatePropagation();
  if(e.repeat)return;
  if(k==='KeyZ'||k==='Escape')L.on?L.stop():L.open();
  else if(k==='Space'||k==='KeyE'||k==='Enter')L.snap();
  else if(k==='Equal'||k==='NumpadAdd')zoom(1);
  else if(k==='Minus'||k==='NumpadSubtract')zoom(-1);
  else if(k==='KeyM')pin();
  else if(k==='KeyI')$('watchBook').click();
},true);
window.addEventListener('blur',()=>{end();L.stop(true);});
function trail(dt){
  const j=T.follow;
  if(!j||!St||U.busy()||L.on||g.cineOn||G.Cine?.on||g.mode!=='play'){
    cue.hidden=true;return;
  }
  if(St.T-j.at>79){T.follow=null;cue.hidden=true;return;}
  let at=null;
  for(const p of St.prints){
    if(p.a!==j.id||p.i<j.i||St.T-p.t>187)continue;
    const d=hypot(P.x-p.x,P.z-p.z);
    if(d<2.2&&(!at||at.i<p.i))at=p;
  }
  if(!at||!R.NOTE[j.sp]){cue.hidden=true;return;}
  if(at.i>j.i){
    j.i=at.i;j.at=St.T;
    if(P.crouch||St.eye>0){St.from=at.i;St.wave=1;St.eye=4.16;St.ref=at.a;}
  }
  if(St.T-j.at>10||!can()||P.act||U.titleUp?.()||U.cardUp?.()){cue.hidden=true;return;}
  const age=St.T-at.t;
  cue.hidden=false;
  cue.firstElementChild.style.transform=`rotate(${C.yaw+PI-at.f}rad)`;
  txt(cue.children[1],R.NOTE[j.sp][0]+' · '+T.dir(at.f)+'쪽');
  txt(cue.children[2],(age<25?'선명한 자국':age<77?'마르는 자국':'흐릿한 자국')+'　'+
    (St.cover()>.3?'풀에 숨었어요':sin(at.f)*St.wind[0]+cos(at.f)*St.wind[1]>.55?'바람을 등졌어요':'살금살금 다가가세요'));
}
const start=g.start;
g.start=function(){end();L.stop(true);T.follow=null;cue.hidden=true;frame=null;return start.apply(this,arguments);};
})(window.G);
