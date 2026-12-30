/* 약속의 길 · 별빛을 따라
   The opening dreams keep their own trail. Optional walks after waking
   never move a story step, create dialogue or spend an item. */
'use strict';
(function(G){
const {Game:g, UI, DW}=G, E=G.EP.joseph, P=g.P, S=()=>g.S();
if(!DW||!E)return;
const {X,Z}=G.DWORLD,{hypot,sin,cos,PI}=Math;
const N=G.NightGarden={time:0,guide:null,active:[],effect:{},heard:0,walked:0,phase:''};
const distance=(a,b=P)=>hypot(a.x-b.x,a.z-b.z);
const ease=(a,b,v)=>{const q=G.clamp((v-a)/(b-a),0,1);return q*q*(3-2*q);};
const stories={
  olive:['금빛 감람나무','나무에 가까이 가서 낮은 가지의 잎을 어루만져요.','금빛 잎에 바람이 일었어요.','잎 어루만지기'],
  lyre:['바람의 수금','빛나는 세 줄 앞을 옮겨 다니며 한 줄씩 뜯어 보세요.','수금의 세 음이 하나로 울려요.','수금 뜯기'],
  spring:['연꽃 샘','작은 샘 가장자리에서 물을 살짝 건드려 보세요.','연꽃이 물결을 따라 피었어요.','물결 만들기'],
  moon:['초승달의 문','두 기둥 사이로 걸어 들어가 보세요.','문 위로 초승달이 떠올랐어요.'],
  stars:['별을 잇는 뜰','낮게 떠 있는 세 별을 차례로 밟으면 별자리가 이어져요.','발끝에서 작은 별자리가 이어졌어요.'],
  rain:['유성의 언덕','가장 높은 돌 곁에서 밤하늘을 올려다보세요.','하늘에 긴 은빛 꼬리가 번져요.','유성 기다리기'],
  dawn:['새벽의 섬','여섯 곳에 빛을 밝히고, 꽃 한가운데에서 첫 아침을 맞으세요.','여섯 빛이 모여 새벽이 열렸어요.','새벽 맞이하기']
};
N.intro=()=>S()?.step==='p_dream'&&DW.on();
const homeNames={hub:'꿈의 들판',nile:'나일 꿈터',vine:'관원장들의 꿈',sheaf:'곡식단 언덕',ladder:'사다리 언덕',lake:'거울 물가'};
const lyreSteps=[[-1.9,0],[0,0],[1.9,0]],starSteps=[[-3.25,1.45],[.15,-3.1],[3.45,1.43]];
const notes={olive:[66,69,74,78],spring:[62,69,71,78,81],moon:[59,66,71,74,78],rain:[81,78,74,69,66,62],stars:[74,76,81],lyre:[62,66,69],dawn:[50,57,62,64,66,69,71,74,78,81,86]};
N.names=stories;
N.sites=Object.keys(stories).slice(0,6);
const phase=()=>DW.on()?(DW.stage?.name||'free'):'';
N.phaseName=phase;
N.seen=(k,s=S())=>!!(s?.flags?.dreamLights?.[k]||s?.flags?.dSeen?.[k]);
N.count=(s=S())=>N.sites.filter(id=>N.seen(id,s)).length;
N.complete=()=>N.count()===N.sites.length;
const nearBloom=()=>DW.changing()||g.cineOn||G.Cine?.on||UI.busy()||P.magnet||P.act;
const place=(x,z)=>({x:X+x,z:Z+z,y:DW.h(X+x,Z+z)});
function reset(k){
  N.phase=k;N.time=0;N.guide=null;N.active=[];N.heard=N.walked=0;N.effect={};N.steps={};N.lastMoon=false;
  N.cycle=0;N.sky=0;N.enteredAt=0;
  if(k!=='free'||N.intro()){G.StarChart?.close();return;}
  const locations=DW.gardens;
  for(const [id,[u,v]] of Object.entries(locations||{})){
    const [n,info,done,verb]=stories[id],obj={id,n,info,done,verb,...place(u,v)};
    const pts=id==='lyre'?lyreSteps:id==='stars'?starSteps:[];
    obj.steps=pts.map(([x,z])=>place(x+u,z+v));
    N.active.push(obj);
  }
}
N.ensure=()=>{const k=phase();if(k!==N.phase||(k&&N.session!==S().flags.dream)){N.session=S()?.flags?.dream;reset(k);}};
N.places=()=>{
  N.ensure();
  const a=N.active.slice();
  if(N.intro())return [];
  if(!DW.stage){
    for(const [id,n] of Object.entries(homeNames)){
      const [x,z]=DW.zone(id);
      a.push({id,n,info:N.seen(id)?'다녀온 꿈터예요.':'빛이 비치는 물길을 건너 이 꿈터를 찾아보세요.',x,z,old:true});
    }
  }
  return a;
};
// Merge only discoveries into the current slot, never an off-world coordinate,
// active quest, inventory, hour or transient state from inside a dream.
function writeDiscovery(id) {
  const s=S(),d=s.flags.dreamLights||(s.flags.dreamLights={});
  d[id]=1;
  try{
    const outer=g.readSlot(s.ep,g.slot);
    if(!outer||outer.savedAt!==s.savedAt||outer.flags?.dream||outer.player?.x>1500)return;
    outer.flags.dreamLights={...(outer.flags.dreamLights||{}),...d};
    localStorage.setItem(g.saveKey(s.ep,g.slot),JSON.stringify(outer));
  }catch(e){/* An ordinary save on waking still includes the discovery. */}
}
const sound=(chord,gap=.2,vol=.64)=>G.Audio?.sfx('dreamStrings',{notes:chord,gapNote:gap,vol});
const burst=(o,b=13,cl=[1,.83,.38],y=1)=>G.FX?.burst(o.x,o.y+y,o.z,b,{c:cl,sp:.71,up:1.3,g:.25,life:1.9,size:.026});
const bits=n=>(n&1)+((n>>1)&1)+((n>>2)&1);
const unplayed=(o,mask)=>o.steps.filter((q,i)=>!(mask&(1<<i))).sort((a,b)=>distance(a)-distance(b))[0];
N.age=id=>N.effect[id]===undefined?1e5:N.time-N.effect[id];
function glow(o){
  const first=!N.seen(o.id);if(first)writeDiscovery(o.id);
  N.effect[o.id]=N.time;
  if(o.id==='dawn'){N.sky=1;DW.look('dawn',6);}
  burst(o,o.id==='dawn'?60:24);
  sound(notes[o.id],o.id==='rain' ? .125:o.id==='dawn' ? .29:.18);
  G.haptic?.('tap');
  if(first)UI.toast(o.id==='dawn'?o.done:`${o.n}  ·  ${N.count()}/6  ${o.done}`);
  if(N.guide?.id===o.id)N.guide=null;
  UI.quest();
}
function strike(o,i){
  const key=o.id==='lyre'?'heard':'walked',again=bits(N[key])===3;
  if(again)N[key]=0;
  N.steps[o.id+i]=N.time;
  N[key]|=1<<i;
  burst(o.steps[i],10,[.7,.86,1],o.id==='lyre'?1.15:.12);
  sound([notes[o.id][i]]);
  G.haptic?.('tap');
  if(bits(N[key])===3){glow(o);return;}
  if(N.guide?.id!==o.id)N.guide=o;
  UI.quest();
}
const storyGoal=DW.goal;
N.original=()=>storyGoal.call(DW);
N.follow=o=>{if(N.intro())return;N.guide=o||null;g.curTarget=g.target();UI.quest();};
N.target=()=>{
  const o=N.guide;if(!o)return null;
  const key=o.id==='lyre'?'heard':o.id==='stars'?'walked':null;
  const sub=key&&bits(N[key])<3?unplayed(o,N[key]):null;
  return sub||o;
};
DW.goal=function(){
  if(!DW.on()||!N.guide||phase()!==N.phase)return storyGoal.apply(this,arguments);
  const o=N.guide,p=N.target(),n=o.id==='lyre'?bits(N.heard):o.id==='stars'?bits(N.walked):null;
  let t=o.old?'꿈터에 다가가기':o.info;
  if(n!==null)t=(o.id==='lyre'?'수금의 세 줄 뜯기':'세 별을 밟아 잇기')+'  '+(n===3?0:n)+'/3';
  return {x:p.x,z:p.z,ch:o.n,t};
};
function approach(o,s){
  if(o.id==='dawn'&&!N.complete()){UI.status('dawnChart',`빛을 기다리는 곳이 ${6-N.count(s)}곳 남았어요`,'별지도에서 찾아보세요');return;}
  glow(o);
}
g.CTX.push(s=>{
  if(!DW.on()||N.intro()||nearBloom())return null;
  const out=[];
  for(const o of N.active){
    if(!o.verb||distance(o)>5.5)continue;
    const lyre=o.id==='lyre',look=o.id==='rain'||o.id==='dawn',spring=o.id==='spring';
    const nodes=lyre?o.steps:[o];
    nodes.forEach((p,i)=>{
      const d=distance(p);
      if(d>(lyre?1.56:spring?3:2.6))return;
      const done=lyre&&(N.heard&(1<<i))&&bits(N.heard)<3;
      if(o.id==='dawn'&&!N.complete()){
        out.push({x:p.x,z:p.z,yAbs:p.y+1,d:d-1,key:'garden:dawn',label:`빛 모으기  ${N.count()}/6`,noMagnet:true,use:()=>approach(o,s)});return;
      }
      const label=lyre?`${['낮은','가운데','높은'][i]} 줄 뜯기${done?' ✓':''}`:o.verb;
      out.push({x:p.x,z:p.z,yAbs:p.y+(spring ? .36:1.04),d:d-.4,key:'garden:'+o.id+i,label,
        story:true,approach:look?1.07:spring?1.783:lyre ? .584:.918,noMagnet:true,
        anim:look?'watchSky':spring?'dipWater':lyre?'playLyre':'touchBranch',dur:lyre?1.24:look?2.54:1.82,
        fn:()=>{if(DW.on()&&s===S()&&N.active.includes(o))lyre?strike(o,i):approach(o,s);}
      });
    });
  }
  return out.length?out:null;
});
// Hand targets are local to the character. The shoulder and ribs lead the
// fingertips by a few frames, and the wrist releases before the torso rises.
if(G.Motion&&G.Human){
  const B=G.HBI,M=G.Motion.POSES;
  function pose(k,r,u){
    const bend=ease(.018,.43,u)*(1-ease(.67,.99,u));
    const hand=ease(.12,.49,u)*(1-ease(.62,.92,u));
    const look=k==='watchSky',water=k==='dipWater',pluck=k==='playLyre';
    const lean=water ? .58:look?-.087:.148;
    r.set(B.chest,lean*bend,-.075*hand,.018*bend);
    r.set(B.head,(look?-.51:water ? .36:.126)*bend,-.126*bend,.045*hand);
    if(look)return;
    if(water){
      r.off[1]-=.305*bend;
      G.Human.plant(r,'L',[.133,.078,.116],bend,[.42,0,1]);
      G.Human.plant(r,'R',[-.141,.078,-.087],bend,[-.42,0,1]);
    }
    const pull=pluck ? .114*ease(.39,.57,u)*(1-ease(.58,.78,u)):0;
    G.Human.reach(r,'R','w',[-.083-pull,water ? .23:pluck?1.13:1.18,.486-pull*.5],hand,[.81,-.56,-.7]);
    if(water)G.Human.reach(r,'L','w',[.18,.65,.47],bend,[.88,-.53,-.3]);
  }
  for(const key of ['watchSky','dipWater','playLyre','touchBranch']){
    M[key]=(r,u)=>pose(key,r,u);M[key].up=key!=='dipWater';
  }
}
function update(dt){
  N.ensure();
  if(!N.phase)return;
  if(!UI.busy())N.time+=dt;
  if(nearBloom())return;
  for(const o of N.active){
    const d=distance(o);
    if(o.id==='moon'){
      const inMoon=Math.abs(P.x-o.x)<1.66&&Math.abs(P.z-o.z)<1.16;
      if(inMoon&&!N.lastMoon)glow(o);
      N.lastMoon=inMoon;
    }
    if(o.id==='stars'&&d<6){
      for(const [i,q] of o.steps.entries())if(distance(q)<1.19&&!(N.walked&(1<<i)))strike(o,i);
    }
    if(o.id==='stars'&&d>8&&N.walked===7&&N.age('stars')>6)N.walked=0;
  }
  if(N.guide?.old&&distance(N.guide)<5)N.follow(null);
}
// Keep the pose on the viewer's side of the wood and stone. Motion uses
// these same boundaries during approach and normal walking, including dreams
// where the ordinary village collision grid is out of bounds.
const bounds=E.bounds;
E.bounds=function(p,s){
  bounds?.apply(this,arguments);
  if(p!==P||p.x<1500||!DW.on())return;
  if(N.intro()){
    // Keep the gathering circle and the trail to the summit accessible.
    // Slide along the edge and damp only velocity pointing away from it.
    if(g.cineOn||G.Cine?.on||!DW.stage)return;
    const hill=DW.stage.name==='hill',cz=Z+G.clamp(p.z-Z,hill?-38:0,hill?9:1.2);
    const dx=p.x-X,dz=p.z-cz,d=hypot(dx,dz),r=hill?5.2:6.14;
    if(d>r){
      p.x=X+dx*r/d;p.z=cz+dz*r/d;
      const outward=Math.max(0,(dx*p.vx+dz*p.vz)/(d*d));
      p.vx-=dx*outward;p.vz-=dz*outward;
    }
    return;
  }
  function outside(x,z,r){
    const dx=p.x-x,dz=p.z-z,d=hypot(dx,dz);
    if(d>=r)return;
    if(d<.00004){p.z=z+r;return;}
    p.x=x+dx*r/d;p.z=z+dz*r/d;
  }
  for(const o of N.active){
    if(distance(o,p)>7)continue;
    if(o.id==='olive')outside(o.x,o.z,.901);
    if(o.id==='spring')outside(o.x,o.z,1.752);
    if(o.id==='rain'){
      outside(o.x,o.z,.752);
      outside(G.clamp(p.x,o.x-2.8,o.x+2.8),o.z-1.79,.737);
    }
    if(o.id==='lyre')outside(G.clamp(p.x,o.x-3.1,o.x+3.1),o.z,.562);
    if(o.id==='moon')for(const i of [-1,1])outside(o.x+2.84*i,o.z,1);
    if(o.id==='dawn')for(let i=0;i<6;i++){
      const t=(i+.5)*PI/3;outside(o.x+4.38*sin(t),o.z+4.38*cos(t),.88);
    }
  }
};
const before=E.update;
E.update=function(dt){
  const r=before?.apply(this,arguments);
  if(g.mode==='play'&&S())update(typeof dt==='number'&&dt<1?dt:.016);
  return r;
};
N.canTravel=()=>!DW.stage&&DW.on()&&!G.Sagas?.active()&&!S().q?.dreamGo&&!DW.changing()&&!P.act&&!P.magnet;
N.cross=o=>{
  if(!N.canTravel()||!N.seen(o.id))return;
  const d=S().flags.dream;
  DW.bloom(()=>{
    if(!DW.on()||S().flags.dream!==d)return;
    g.teleport(o.x,o.z+4.8,Math.PI);P.y=P.airTop=DW.h(P.x,P.z);P.vy=0;
    g.CAM.pitch=.113;g.CAM.yaw=0;g.snapCam();N.follow(null);
  },()=>UI.toast('빛을 건너 '+o.n+'에 왔어요.'));
};
N.why=()=>{
  const s=S();
  if(!s||g.EP()!==E||E.dlc||s.step==='p_dream'||!s.flags)return '두 꿈을 마친 뒤에 다시 찾아오세요.';
  if(DW.on()||DW.changing())return '이미 꿈속에 있어요.';
  if(g.cineOn||G.Cine?.on||P.act||P.magnet||P.swim||P.air||P.emote||P.indoor||G.Homes?.inside?.()||P.x>500||P.follow?.length||
      s.q?.chain||s.q?.bound||s.q?.inPit||s.q?.riding||s.q?.vision||s.q?.dreamGo||g.handLock?.())return '이 일을 마치고 한적한 바깥에서 시도해 보세요.';
  return DW.blocked();
};
N.enter=()=>{
  const why=N.why();if(why){UI.toast(why);return;}
  if(UI._bf.panel)UI.closePanel();
  if(!UI.busy())DW.enter('hub',null);
};
// An album page lets a player who went straight to the sheaves revisit
// every side path after waking. The prison story retains its own doorway.
const album=UI.extraTabs?.find(q=>q.k==='dreams');
if(album){
  const render=album.render;
  album.render=function(body,re){
    render.apply(this,arguments);if(S()?.step==='p_dream'||!body.querySelector('.dreamG')||g.EP()!==E)return;
    const row=document.createElement('section');row.id='gardenAlbum';
    const why=N.why(),n=N.count();
    row.innerHTML=`<div><b>별빛을 따라 · ${n}/6</b><span></span></div><button class="sbtn" ${DW.on()?'disabled':''}>꿈속 산책</button>`;
    row.querySelector('span').textContent=why||'섬 사이를 거닐며 두 꿈의 풍경을 다시 찾아보세요.';
    row.querySelector('button').onclick=N.enter;
    body.prepend(row);
  };
}
})(window.G);
