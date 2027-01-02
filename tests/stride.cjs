// A real hero rig has different joint positions from the fallback skeleton.
// Measure the final pose, including the continuity pass, on level ground.
'use strict';
const assert=require('node:assert/strict');
global.window=global;
global.location={search:''};
Math.random=()=>.56;
for(const f of ['core','models','motion','human','mocap','recorded','muscle','continuity'])require('../js/'+f+'.js');
G.Game={S:()=>({q:{}}),SET:{feel:'calm'}};
const {HBI:B,Continuity:C}=G;
const def=require('../assets/heroes/joseph.json').def;

function measure(fps,speed,smooth){
  const rig=new G.Rig(def),root=G.m4(),dt=1/fps;
  const st={idle:1,hero:true,long:true,face:0,phase:0,gnd:()=>0};
  const p={x:0,y:0,z:0,rig,face:0,spd:speed};
  rig.body=G.Motion.bodyOf({});
  let prev,contacts=0,slip=0,lo=1,hi=-1;
  for(let frame=1;frame<=fps*9;frame++){
    p.z+=speed*dt;
    root[14]=p.z;
    st.phase+=G.stepRate(speed)*dt;
    st.speed=speed;
    st.sprint=speed>5.8;
    if(smooth)C.begin(p,st,dt);
    G.animHuman(rig,st,frame*dt);
    if(smooth)C.end(p,st,dt);
    rig.update(root);
    const u=(st.phase+rig.lm.ext)/(2*Math.PI)-.25;
    const feet=[B.footL,B.footR].map((b,i)=>{
      const m=rig.world[b],y=m[13]-.072*m[5],z=m[14]-.072*m[6],phase=(u+.5*i)%1;
      return {h:Math.min(y-.052*m[9],y+.174*m[9]),step:z+.155*m[10],
        plant:phase>=.15*rig.lm.duty&&phase<rig.lm.duty};
    });
    if(frame>fps)feet.forEach((a,i)=>{
      if(!a.plant)return;
      lo=Math.min(lo,a.h);
      hi=Math.max(hi,a.h);
      if(prev[i].plant){
        contacts++;
        slip+=Math.abs(prev[i].step-a.step)*fps;
      }
    });
    prev=feet;
  }
  assert(contacts>15);
  return {lo,hi,slip:slip/contacts/speed};
}

for(const fps of [24,30,60,120])for(const speed of [1.3,2.5,4.3,7.2]){
  const before=measure(fps,speed,false),final=measure(fps,speed,true);
  const tag=`${fps}fps, ${speed} m/s`;
  assert(final.lo>-.035&&final.hi<.035,tag+' planted foot lost ground');
  assert(final.slip<.1&&final.slip<before.slip+.005,tag+' excess slide after smoothing');
}
console.log('Ground contact preserved on Joseph’s skeleton at 4 speeds and 4 refresh rates.');
