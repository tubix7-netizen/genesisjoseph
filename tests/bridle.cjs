// node tests/bridle.cjs
'use strict';
global.window=global;global.location={search:""};
require('../js/core.js');require('../js/bridle.js');
const {Bridle:R}=G,assert=require('node:assert/strict');
const sim=(v,fps,x,r,wall,enabled=true,water=false)=>{
  const p={x:0,z:0,face:0},h={gear:1,v,auto:false},dt=1/fps;
  R.reset(h);
  const dist=16;
  const w={half:100,water:{level:-1},heightAt:(_,z)=>water&&z>dist?-5:0,
    collide:(q,rr)=>{q.hit=wall?q.z+rr>dist:Math.hypot(q.z-dist,q.x-x)<r+rr;}};
  let tight=100,deviation=0,stopped;
  for(let i=0;i<fps*29/v;i++){
    const cap=R.step(w,p,h,dt,0,enabled);
    h.v+=G.clamp(Math.min(cap,h.gear?v:0)-h.v,-dt*10.837,dt*2.6);
    p.z+=h.v*Math.cos(p.face)*dt;
    p.x+=h.v*Math.sin(p.face)*dt;
    for(const l of [-.95,0,1.05]){
      const dx=p.x+Math.sin(p.face)*l-x,dz=p.z+Math.cos(p.face)*l-dist;
      tight=Math.min(tight,wall?-dz-.42:Math.hypot(dx,dz)-r-.42);
    }
    deviation=Math.max(deviation,Math.abs(p.face));
    if(h.v===0&&!h.gear){stopped=p.z;break;}
  }
  return {v,fps,x,wall,water,stop:stopped,z:+p.z.toFixed(2),gap:+tight.toFixed(3),turn:+deviation.toFixed(3),end:+p.face.toFixed(3)};
};
for(const fps of [30,60])for(const v of [2.8,5.4,9.6,11.6]){
  for(const x of [-.3,0,.67,4]){
    const a=sim(v,fps,x,.425,false);
    assert(a.gap>=0&&a.z>=19&&Math.abs(a.end)<.062,JSON.stringify(a));
    if(x>3)assert.equal(a.turn,0);
  }
  const wall=sim(v,fps,0,.42,true),shore=sim(v,fps,0,0,false,true,true);
  assert(wall.stop&&wall.gap>=0&&shore.stop&&wall.turn===0,JSON.stringify({wall,shore}));
}
assert(sim(5.4,60,0,.42,false,false).gap<0);
{
  const H={gear:2,v:5.4},p={x:0,z:0,face:0};
  const w={half:40,heightAt:()=>0,collide:q=>{q.hit=Math.hypot(q.x,q.z-3.8)<.8;}};
  R.reset(H);R.step(w,p,H,.1,0,true);
  assert(p.face!==0);
  const before=p.face;
  R.step(w,p,H,.05,-1,true);
  assert.equal(p.face,before);
}
const I={keys:{},mx:0,my:0},H={gear:0,v:0};
R.reset(H);
const go=y=>{I.my=y;return R.drive({},H,I,.016,true);};
assert.equal(go(-1),0);
assert.equal(go(0),0);
assert.equal(go(-1),2.8);
assert.equal(go(0),0);
H.gear=3;go(.7);assert.equal(H.gear,0);
console.log('stick ready, walk, and brake ok');
