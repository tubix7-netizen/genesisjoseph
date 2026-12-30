// node tests/animals.cjs — test the same load order as the browser.
'use strict';
const assert = require('node:assert/strict');
global.window = global;
global.location = {search: ''};
const scripts = require('fs').readFileSync(__dirname+'/../index.html','utf8');
const files = ['core','models','motion','beast_def','beasts','ride'];
G_setup();
function G_setup(){
  let previous=-1;
  for(const file of files){
    const i=scripts.indexOf('js/'+file+'.js?');
    assert(i>previous, 'load order '+file);
    previous=i;
    if(file==='ride')G.Game={CTX:[]};
    require('../js/'+file+'.js');
  }
}
const {AB,Rig,m4,m4trs,animAnimal,Ride,Beast}=G;
const tau=2*Math.PI;
function run(name,speed,slope,reverse=false){
  const spec = Ride.MT[name], rig=new Rig(AB[name]), m=rig.def.meta, fps=240;
  const gait=Ride.gaitStep({},spec,speed,1/60),hz=gait.rate/tau;
  // Project the bind-space foot through actual skin matrices. Sampling
  // after warm-up avoids counting the initial acceleration as steady gait.
  const dir=reverse?-1:1;
  const ground=(x,z)=>slope*z;
  const W={heightAt:ground};
  G.Game.W=()=>W;
  const old=[], strikes=[];
  let up=0, slip=0, n=0, total=0, clear=0;
  for(let i=-fps*4;i<fps;i++){
    const t=(i+fps*4)/(fps*hz),progress=(i+fps*4)/fps;
    animAnimal(rig,{phase:dir*progress*tau,gw:gait.gw,speed,seed:2},t);
    const z=dir*t*speed;
    rig.update(m4trs(m4(),0,ground(0,z),z,0));
    if(i<0)continue;
    assert(rig.bones.every(Number.isFinite));
    if(rig.bs.touch)strikes.push(rig.bs.touch);
    for(let j=0;j<4;j++){
      const [x,,f]=m.f[j],b=rig.bones,k=(7+j)*16,
        y0=b[k+1]*x+b[k+9]*f+b[k+13], z0=b[k+2]*x+b[k+10]*f+b[k+14];
      const h=y0-ground(x,z0);
      clear=Math.max(clear,h);
      if(rig.bs.contacts & 1<<j){
        if(old[j]!=null)slip+=Math.abs(z0-old[j]);
        up=Math.max(up,Math.abs(h));
        old[j]=z0;n++;if(Math.abs(h)<.015)total++;
      }else old[j]=null;
    }
  }
  const desc=[name,speed,slope,reverse,gait.name,up,slip/4,total/n,strikes].join(' ');
  assert(clear>m.H*.04,desc);
  assert(up<(slope?.062:.018),desc);
  assert(slip/4<(slope?.056:.029),desc);
  assert(total/n>(slope?.81:.975),desc);
  // A diagonal trot sounds as a single contact, not a flurry of steps.
  const key=strikes.join('.');
  if(!reverse&&gait.name==='walk')assert.equal(key,'4.1.8.2',desc);
  if(!reverse&&gait.name==='trot')assert.equal(key,'9.6',desc);
  if(!reverse&&gait.name==='gallop')assert.equal(key,'4.2.1.8',desc);
  if(!slope&&name==='horse')console.log(desc);
}
for (const sp of Object.keys(G.BEAST_DEF)){
  const rig=new Rig(AB[sp]),m=rig.def.meta;
  assert(m.b.length<=25);
  if(!m.bird&&!m.rep){
    assert.equal(m.b.length,25,sp);
    const seen=new Set([-1]);
    for(const j of rig.def.order){assert(seen.has(rig.def[j][1]),sp+' parent order');seen.add(j);}
    assert.equal(seen.size,26);
  }
  let blink=false,graze=false;
  for(let i=0;i<800;i++){
    const t=i/60;
    animAnimal(rig,{phase:t*tau,seed:5,speed:i>440&&i<680?m.H*4.4:0,
      alert:i>550,graze:i<420,lie:i>=680&&i<760,dead:i>=760,fly:!!m.bird&&i>455&&i<607},t);
    rig.update(m4trs(m4(),0,0,0,0));
    assert(rig.bones.every(Number.isFinite),sp+' frame '+i);
    if(i<430){blink ||= rig.scl[46]<.3;graze ||= rig.rot[48]>.01;}
  }
  if(!m.rep&&!m.bird){assert(blink,sp+' blink');assert(graze,sp+' jaw');}
}
for(const name of ['horse','donkey','camel']){
  for(const speed of name==='horse'?[1.54,2.8,4.25,5.4,7.6,9.6,11.6]:[1.7,3.2,4.9,8.6]){
    for(const slope of [0,-.14,.14])run(name,speed,slope);
  }
}
run('horse',1.7,0,true);
console.log('animal poses, blink, jaw, slope, support and contacts ok');

for(const sp of Object.keys(G.BEAST_DEF).filter(k=>G.BEAST_DEF[k].bird)){
  const rig=new Rig(AB[sp]);
  let first,full;
  for(let i=0;i<300;i++){
    const fly=i>=20&&i<190;
    const beat=rig.flap;
    animAnimal(rig,{fly,glide:i>80,seed:1.01},i/60);
    rig.update(m4());
    if(i===20)first=rig.scl[21];
    if(i===72)full=rig.scl[21];
    if(beat!=null && fly)assert(Math.abs(rig.flap-beat)<.31);
    if(i===253)assert(rig.scl[21]<.26);
    assert(rig.bones.every(Number.isFinite),sp);
    // The neck and skull are evaluated in parent order even though the
    // new neck joint has a higher index than the old head joint.
    const d=rig.def[11],m=rig.bones;
    for(const k of [0,1,2]){
      const a=b=>m[b*16+12+k]+m[b*16+k]*d[2]+m[b*16+4+k]*d[3]+m[b*16+8+k]*d[4];
      assert(Math.abs(a(11)-a(14))<.0001,sp);
    }
  }
  if(sp==='ostrich'){assert(full<.25);continue;}
  assert(first>.002&&first<.34&&full>.99,sp);
}
console.log('wing transitions and upper neck ok');

// Project the actual nose through the skull palette. On rising and
// falling ground the nose must stay in front of the forelimbs.
for(const sp of Object.keys(G.BEAST_DEF)){
  const m=G.BEAST_DEF[sp];if(m.bird||m.rep)continue;
  for(const slope of [-.27,0,.25]){
    const rig=new Rig(AB[sp]), W={heightAt:(x,z)=>z*slope};
    G.Game.W=()=>W;
    let last=null,feeding=0;
    for(let i=0;i<368;i++){
      const t=i/60;
      animAnimal(rig,{seed:5,speed:0,near:true,graze:i>10&&i<315},t);
      rig.update(m4trs(m4(),0,0,0,0));
      const b=rig.bones,z=b[182]*m.n[1]+b[186]*m.n[2]+b[190],
            y=b[181]*m.n[1]+b[185]*m.n[2]+b[189];
      const above=(y-W.heightAt(0,z))/m.H,reach=(z-m.f[0][2])/m.H;
      const tag=[sp,slope,i,above,reach].join(' ');
      assert(above>-.035&&reach>.059,tag);
      if(rig.kg>.998&&i>190){assert(above<.195,tag);feeding++;}
      if(last)assert(Math.hypot(y-last.y,z-last.z)<.105*m.H,tag);
      last={y,z};
    }
    assert(feeding>45,sp);
  }
}
console.log('grazing reach, transition and slope ok');

{
  const rig=new Rig(AB.croc);
  assert.equal(rig.def[13][0],'lowerJaw');
  const W={heightAt:()=>0,water:{level:-1}};
  G.Game.W=()=>W;
  let gap=0;
  for(let i=0;i<480;i++){
    const t=i/60,w=i<120,bite=i<140;
    W.water.level=i<180?-1:1;
    animAnimal(rig,{speed:bite?0:2.3,mv:bite?{k:'bite',ph:w?'w':'a',u:w?i/120:(i-120)/20}:null},t);
    rig.update(m4trs(m4(),0,Math.max(0,W.water.level-.33),0,0));
    assert(rig.bones.every(Number.isFinite));
    const b=rig.bones,lip=(j,y)=>b[j+5]*y+b[j+9]*1.63+b[j+13];
    gap=Math.max(gap,lip(176,.205)-lip(208,.2));
    if(i>150)assert(rig.rot[39]<.02);
  }
  assert(gap>.38);
  assert(rig.paddle>.95&&Math.abs(rig.rot[7])>.86);
  console.log('river jaw opens, closes and swims');
}
