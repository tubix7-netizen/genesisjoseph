// Procedural foliage uses ordinary camera-facing clusters and world-space
// grain/rachis vertices. Exercise both the one-mesh and village-chunk paths.
'use strict';
global.window=global;global.location={search:''};
for (const file of ['core','botany','models']) require('../js/'+file+'.js');
const assert=require('node:assert/strict');
function check(g){
  const d=g.d;
  assert(d.length&&d.length%33===0);
  assert(d.every(Number.isFinite));
  let cards=0;
  for(let j=0;j<d.length;j+=11){
    const b=d[j+10];
    assert(Number.isInteger(b));
    if(b>1){
      assert(g.hasLeaf&&((b>=2&&b<=29)||(b>=64&&b<=4256)));
      cards++;
    }
  }
  if(g.hasLeaf)assert(cards>0);
}
for(G.treeLod of [0,1]){
  for(const k of ['palm','olive','oak','acacia','fig']){
    const r=G.rng(4354),g=new G.GB(4),m=G.m4trs(G.m4(),3,.2,-7,3.2,0,0,1,1,1);
    g.leaf=new G.GB(7);G.env[k](g,m,r);check(g);check(g.leaf);
    const lump=new G.GB(4);G.env[k](lump,m,G.rng(4354));check(lump);
    assert.equal(lump.d.length,g.d.length+g.leaf.d.length);
  }
}
for(const own of [false,true])for(const part of ['foot','top','both']){
  const g=new G.GB(3);G.Botany.bundle(g,null,own,part,part==='both');check(g);assert(g.hasLeaf);
}
const grain=new G.GB(1);
G.Botany.wheat(grain,3,0,6,G.rng(17),1.2);check(grain);assert(grain.hasLeaf);
const tint=G.prop('sheaf');check(tint);assert(tint.hasLeaf);
console.log('Tree canopies, palms, grain and both halves of tied sheaves passed');
