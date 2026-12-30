'use strict';
const assert=require('node:assert/strict');
global.window=global;global.location={search:''};
for(const file of ['core','flock'])require('../js/'+file+'.js');
const {Flock:F}=G;
for(const rate of [24,30,60,120]){
  const W={collide(){},move(p,x,z){p.x+=x;p.z+=z},heightAt(){return 1;}};
  const pen={w:12,d:9,x:192,z:171,id:'flock',ry:.574},animals=[],r=G.rng(2421);
  const P={x:192,z:170,spd:0};
  // All the initial requests overlap. Each animal still needs a clear bed.
  for(let i=0;i<12;i++)animals.push(F.place({x:192,z:171,pen:'flock',seed:10*r(),wait:r(),
    face:6*r(),sp:i%3?'sheep':'goat',phase:0,tx:null},pen,animals,W));
  let gap=Infinity,angle=0,speed=0,rest=0,graze=0;
  for(let j=0;j<=rate*68;j++){
    const t=j/rate,night=t>45&&t<55;
    P.spd=t>23&&t<40?5:0;P.z=171+Math.sin(t*2.18)*3;P.x=192+Math.sin(t*.51)*5;
    for(const a of animals){
      const yaw=a.face;
      F.update(a,pen,animals,W,P,Math.hypot(a.x-P.x,a.z-P.z),night,night?23:11,1/rate);
      const x=a.x-pen.x,z=a.z-pen.z,c=Math.cos(pen.ry),s=Math.sin(pen.ry);
      assert(Math.abs(x*c-z*s)<pen.w/2-.68&&Math.abs(x*s+z*c)<pen.d/2-.68);
      assert(Number.isFinite(a.face+a.look+a.y+a.speed));
      angle=Math.max(angle,Math.abs(a.face-yaw)*rate);speed=Math.max(speed,a.speed);
      if(a.lie){assert.equal(a.speed,0);rest++;}
      if(a.graze)graze++;
      for(const b of animals)if(a!==b)gap=Math.min(gap,Math.hypot(a.x-b.x,a.z-b.z));
    }
  }
  assert(gap>.928&&speed<2.86&&angle<4.57&&rest>rate*81&&graze>rate*42);
  console.log(rate,'fps, nearest pair, fastest turn and fastest stride',gap.toFixed(3),angle.toFixed(3),speed.toFixed(3));
}

// Inward substeps slide along a flank while an outward substep always passes.
for(const [sp,r] of [['sheep',.507],['goat',.385],['cow',.607]]){
  const a={sp,x:3,z:7,face:0,y:1,near:true,pen:'keep'};
  for(const angle of [0,1.71,3.41,6.15]){
    a.face=angle;
    const c=Math.cos(angle),s=Math.sin(angle);
    for(const side of [-1,1]){
      const at=(x,z=0)=>({x:3+c*x*side+s*z,z:7-s*x*side+c*z,y:1});
      const from=at(r+.007),to=at(r-.096,.076);
      F.pass(to,[a],from.x,from.z);
      assert(Math.abs(((to.x-3)*c-(to.z-7)*s)*side-r)<.0001);
      assert(Math.abs((to.x-3)*s+(to.z-7)*c-.076)<.0001);
      const inside=at(r-.21),away=at(r-.12);
      F.pass(away,[a],inside.x,inside.z);
      assert.deepEqual(away,at(r-.12));
      F.pass(inside,[a],inside.x,inside.z);
      assert.deepEqual(inside,at(r-.21));
    }
  }
}
console.log('Sliding past the flock, standing, and backing away passed.');
