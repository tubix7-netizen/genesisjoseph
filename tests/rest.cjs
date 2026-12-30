'use strict';
// Exercise the real binary mesh and skin matrices rather than just joint centres.
const fs=require('node:fs'),assert=require('node:assert/strict');
global.window=global;
global.location={search:''};
for(const file of ['core','fleece','models','motion','beast_def','beasts'])require('../js/'+file+'.js');
global.fetch=async url=>{
  const b=fs.readFileSync(__dirname+'/../'+url.split('?')[0]);
  return {ok:true,arrayBuffer:async()=>b.buffer.slice(b.byteOffset,b.byteOffset+b.length)};
};
const {Rig,AB,m4,animAnimal,Beast}=G;
function lowest(f,r){
  const {P,W,q,n}=f,b=r.bones;
  let min=Infinity;
  for(let i=0;i<n;i++){
    const o=i*8,a=W[o]*16,h=W[o+1]*16,w=W[o+2]/255;
    const x=P[i*3]*q,y=P[i*3+1]*q,z=P[i*3+2]*q;
    const ay=b[a+1]*x+b[a+5]*y+b[a+9]*z+b[a+13];
    const by=b[h+1]*x+b[h+5]*y+b[h+9]*z+b[h+13];
    min=Math.min(min,ay*(1-w)+by*w);
  }
  return min/r.def.meta.H;
}
(async()=>{
  let worst=1,low=1,high=-1,count=0;
  for(const [sp,m] of Object.entries(G.BEAST_DEF)){
    if(m.bird||m.rep)continue;
    const f=await Beast.file(sp);
    for(const sleep of [false,true]){
      const rig=new Rig(AB[sp]);
      for(let j=0;j<=132;j++){
        const lying=j>15&&j<95;
        const opts={seed:sleep?4.5:1.5,speed:0,phase:0,lie:lying,sleep:sleep&&lying};
        animAnimal(rig,opts,j/30);
        rig.update(m4());
        const y=lowest(f,rig);
        worst=Math.min(worst,y);
        assert(y>-.046,JSON.stringify({sp,sleep,j,y}));
        if(j>=74&&j<95){
          low=Math.min(low,y);high=Math.max(high,y);
          assert(Math.abs(y)<.035,JSON.stringify({sp,sleep,j,y}));
          assert.equal(rig.am.key,'L');
          assert.equal(rig.bs.touch,0);
          if(sleep)assert(rig.scl[46]<.145);
        }
      }
      assert.equal(rig.am.key,'M');
      count++;
    }
  }
  console.log(count,'standing / resting / rising cycles. Bounds relative to withers height', {worst,low,high});
})().catch(e=>{console.error(e);process.exitCode=1;});
