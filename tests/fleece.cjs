// The actual binary animal files, their production assembly and the near groom.
// No WebGL needed. Check skin packing, material islands and silhouette LOD.
'use strict';
const fs = require('node:fs');
const assert = require('node:assert/strict');
global.window=global;
global.location={search:''};
for (const file of ['core','fleece','models','motion','beast_def','beasts']) require('../js/'+file+'.js');
const {R,Beast,Fleece}=G;
global.fetch=async url=>{
  const b=fs.readFileSync(__dirname+'/../'+url.split('?')[0]);return {ok:true,arrayBuffer:async()=>b.buffer.slice(b.byteOffset,b.byteOffset+b.length)};
};
R.meshIdx=()=>({});
R.meshWelded=({verts,ind,uniq,count})=>({verts,ind,uniq,count});
R.meshShare=(m,ind)=>({ind});
const wait=()=>new Promise(r=>setTimeout(r,4));
function verifyMesh({verts,ind,uniq,count},n){
  assert.equal(count,ind.length);assert.equal(count%3,0);assert(uniq>0&&uniq<65536);
  assert.equal(verts.length,uniq*11);assert(verts.every(Number.isFinite));
  assert(ind.every(i=>i<uniq));
  for(let i=10;i<verts.length;i+=11) {
    const k=verts[i];assert(Number.isInteger(k));assert((k&31)<n&&((k>>5)&31)<n);
  }
}
(async()=>{
  let coats=0,singles=0;
  const animals=Object.keys(G.BEAST_DEF),seen=new Set();
  for(const name of animals.concat(['sheep','horse','cow'])){
    const opt=!seen.has(name)?{}:name==='horse'?{saddle:0xb07f53,bags:true}:name==='cow'?{shape:'lean'}:name==='sheep'?{pattern:'speckled',wool:0x776a55}:{};
    seen.add(name); const m=Beast.mesh(name,opt);while(Beast.busy())await wait();
    assert(!m.wait,name);const def=G.BEAST_DEF[name];verifyMesh(m,def.b.length);
    if(!m.coat) {assert(def.bird||def.rep||name==='hippo'||name==='porcupine',name);continue;}
    assert(!def.bird&&!def.rep);
    assert(m.far.ind.every(i=>i<m.uniq));
    for(let i=0;i<m.coat.type.length;i++){
      if([4,5,7,8,9,10,13].includes(m.coat.f.W[i*8+3]))assert.equal(m.coat.type[i],0);
    }
    const w=Fleece.build(m.coat);verifyMesh(w,def.b.length);
    assert(w.locks>0&&w.total>w.locks);assert.equal(w.cuts.at(-1),w.count);
    assert(w.cuts.every((v,i)=>!(v%3)&&v>=(w.cuts[i-1]||0)));
    if(name==='sheep' || name==='hare'){
      assert.deepEqual(w.verts,Fleece.build(m.coat).verts,'the groom must not jump on reload');
      if(name==='sheep'){
        assert(w.total-w.locks>4000);
        // The silhouette must stay full even at herding distance. Require
        // the low mesh to cover the belly and chest without loose fibres.
        const {type,H,d}=m.coat, coat=Array.from(new Set(m.far.ind)).filter(v=>type[v]===2);
        const rib=coat.filter(v=>Math.abs(d[v*11+2])<H*.155);
        const radius=Math.max(...rib.map(v=>Math.abs(d[v*11])))/H;
        const hem=Math.min(...rib.map(v=>d[v*11+1]))/H;
        assert(radius>.338&&radius<.447);
        assert(hem>.266&&hem<.386);
        const hairs=Array.from(w.verts.filter((x,i)=>i%11===9));
        const tips=hairs.filter(x=>x===-27).length;
        const staples=hairs.filter(x=>x===-33).length;
        assert(tips>3000&&staples>930&&tips+staples<=w.total);
        assert(hairs.filter(x=>x===-26).length===tips*2);
        let R0=radius,Y0=hem;
        for(const clip of [1,2]){
          const alt=Beast.mesh(name,{...opt,clip});while(Beast.busy())await wait();
          assert.equal(alt.coat.clip,clip);
          verifyMesh(alt,def.b.length);
          verifyMesh(Fleece.build(alt.coat),def.b.length);
          const short=alt.coat.d;
          const rr=Math.max(...rib.map(v=>Math.abs(short[v*11])))/H;
          const yy=Math.min(...rib.map(v=>short[v*11+1]))/H;
          assert(rr<R0-.025&&yy>Y0+.022);
          R0=rr;Y0=yy;
          // Neither the sheep's face nor the pigment changes with clipping.
          for(let i=0;i<type.length;i++){
            const j=i*11;
            for(let k=6;k<9;k++)assert.equal(short[j+k],d[j+k]);
            if(type[i]!==2)for(let k=0;k<3;k++)assert.equal(short[j+k],d[j+k]);
          }
        }
        if(!opt.wool)console.log('Full fleece on the low mesh', {radius,hem,tips,staples});
      }
    }
    coats++;singles+=w.total-w.locks;
  }
  console.log(animals.length,'species passed,',coats,'coats including alternate liveries,',singles,'individual hairs');
})().catch(e=>{console.error(e);process.exitCode=1;});
