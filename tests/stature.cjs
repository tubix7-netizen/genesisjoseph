'use strict'
const fs=require("fs"),assert=require("node:assert/strict"),dir=__dirname+"/../";
global.window=global;global.location={search:''};
for(const f of ['core','fleece','models','motion','beast_def','beasts'])require(dir+'js/'+f+'.js');
global.fetch=async url=>{
 const b=fs.readFileSync(dir+url.split('?')[0]);return {ok:true,arrayBuffer:async()=>b.buffer.slice(b.byteOffset,b.byteOffset+b.length)};
};
const {Rig,AB,m4,animAnimal,Beast}=G;
function matrix(f,r){
 const {P,W,q,n}=f,b=r.bones;
 let shellLo=8,shellHi=-8,y0=8,y1=-8,sy=-8,lo=8,hi=-8,tlo=8,wide=0,topbody=-8;
 for(let i=0;i<n;i++){
  const o=i*8,a=W[o]*16,h=W[o+1]*16,w=W[o+2]/255;
  const x=P[i*3]*q,y=P[i*3+1]*q,z=P[i*3+2]*q;
  const k=(d,v)=>b[d+v]*x+b[d+4+v]*y+b[d+8+v]*z+b[d+12+v];
  const u=Math.abs(k(a,0)*(1-w)+k(h,0)*w),v=k(a,1)*(1-w)+k(h,1)*w,j=k(a,2)*(1-w)+k(h,2)*w;
  y0=Math.min(v,y0);y1=Math.max(v,y1);lo=Math.min(lo,j);hi=Math.max(hi,j);wide=Math.max(wide,u*2);
  if(W[o+3]===2&&a===0){shellLo=Math.min(shellLo,j);shellHi=Math.max(shellHi,j);}
  if(a!==96&&a!==192){tlo=Math.min(tlo,j);if(a===0||a===32||a===48)topbody=Math.max(topbody,v);}
  if(Math.abs(j-r.def[2][4])<.111*r.def.meta.H)sy=Math.max(sy,v);
 }
 return {height:y1,ground:y0,shoulder:sy,body:topbody,length:hi-lo,trunk:hi-tlo,width:wide,shell:shellHi-shellLo};
}
// Measurements of the standing skin, in metres. Back height includes
// the visible fleece or mane, tip height includes horns and ears.
// Keep a change in the reference skeleton from silently resizing a species.
(async()=>{
  const expected={
    body:{horse:[1.39,1.61],sheep:[.835,.95],goat:[.77,.91],cow:[1.19,1.34],deer:[.66,.83],fallow:[.88,1.04],
      gazelle:[.6,.8],ibex:[.69,.81],jackal:[.394,.494],wolf:[.644,.82],hyena:[.65,.8],lion:[1.02,1.213],hippo:[1.5,1.65]},
    height:{ostrich:[2,2.6],goose:[.63,.738],flamingo:[1.20,1.515],stork:[1,1.15],camel:[2.11,2.51]},
    length:{hare:[.52,.595],partridge:[.34,.38],dove:[.30,.36],tortoise:[.19,.271],hippo:[3.2,4.1],croc:[3.47,4.67]},
    trunk:{baboon:[.61,.78],deer:[1.07,1.26],gazelle:[.94,1.11]},
    shell:{tortoise:[.158,.205]},
    wings:{vulture:[2.55,2.8],pelican:[2.7,3.6],heron:[1.55,1.75],stork:[1.55,1.65],dove:[.55,.72],ibis:[1.12,1.25]}
  };
  const report={};
  for(const [sp,m] of Object.entries(G.BEAST_DEF)){
    const f=await Beast.file(sp);
    const measure=fly=>{
      const r=new Rig(AB[sp]);
      for(let i=0;i<=140;i++){animAnimal(r,{seed:1.5,speed:0,phase:0,fly,glide:fly},i/30);r.update(m4());}
      return matrix(f,r);
    };
    const data=report[sp]=measure(false);
    if(m.bird&&sp!=='ostrich')data.wings=measure(true).width;
    assert(data.height>0&&Math.abs(data.ground)<.042,sp);
    for(const [key,targets] of Object.entries(expected)){
      if(!targets[sp])continue;
      const n=data[key],[lo,hi]=targets[sp];
      assert(n>=lo&&n<=hi,sp+' '+key+' '+n+' outside '+lo+'..'+hi);
    }
    const {verts}=await Beast.illustration(sp);
    let h=-9;
    for(let j=1;j<verts.length;j+=11)h=Math.max(h,verts[j]);
    assert(Math.abs(h-data.height)<.04,sp+' ink height '+h+' '+data.height);
  }
  console.log('Measured '+Object.keys(report).length+' standing animals, folded and extended wings, and field notebook poses.');
})().catch(e=>{console.error(e);process.exitCode=1;});
