// Local grain must move with split wood, which is rotated dynamically in camp.
'use strict';
global.window=global;global.location={search:''};
for(const file of ['core','botany','campprops','models'])require('../js/'+file+'.js');
const assert=require('node:assert/strict'),C=G.CampProps;
const identity=G.m4trs(G.m4(),0,0,0,0,0,0,1,1,1);
const tilted=G.m4trs(G.m4(),33,.31,-112,2.65,.45,-1.13,.722,.722,.722);
const make=(name,M)=>{
  const b=new G.GB(137),r=G.rng(931);
  if(name==='log'||name==='half')C.log(b,M,[0,0,0],.213,.74,{half:name==='half'});
  else if(name==='campfire')G.env.campfire(b,M,r);
  else if(name==='block')C.block(b,M,.24,.56,true);
  else if(name==='tripod')C.tripod(b,M,.767);
  else C[name](b,M,r);
  assert(b.d.length>0&&b.d.length%33===0&&b.d.every(Number.isFinite),name);
  return b.d;
};
for(G.treeLod of [0,1]){
  const media=new Set();
  for(const k of [...Object.keys(C),'half','campfire']){
    const a=make(k,identity),b=make(k,tilted);
    const wa=a.filter((v,i)=>i%11===10&&v< -28).length;
    if(k==='log'||k==='half')assert.equal(wa,(k==='log'?27:14)*36+36*Number(k==='half'));
    let caps=0;
    for(let i=0;i<a.length;i+=11){
      if(a[i+10]>=-28)continue;
      const kind=-Math.floor(a[i+10]/8+.5);
      assert(kind>=4&&kind<=14); // 9..14: the grain every wooden box takes by itself (js/core.js grainOf)
      if(kind<=8)assert(Math.abs(a[i+9]+8)<2);
      if(k==='half'||k==='log'){
        assert.equal(a[i+9],b[i+9]);assert.equal(a[i+10],b[i+10]);
        if(kind===4){
          assert(a[i+1]*a[i+4]>.37);
          caps++;
        }
      }
      if(kind<=8)media.add(kind);
    }
    if(k==='log'||k==='half')assert(caps>50);
  }
  assert.deepEqual(Array.from(media).sort(),[4,5,6,7,8]);
  assert((make('campfire',identity).length+make('tripod',identity).length)/11<14000);
}
console.log('Camp wood, fire, straw, textile and split end grain passed.');
