/* 약속의 길 · 들꽃, 마른 풀과 나루의 갈대
   One rooted plant per terrain sample. Close and distant copies share
   a stalk curve, seed, height, centre, petal colour and wind response. */
'use strict';
((G)=>{
const F=G.FieldPlants={}, {sin,cos,PI,sqrt}=Math,{mixHex,clamp,m4,m4trs,m4mul,rng}=G;
const TAU=PI*2;
const colors=[0xd8343a,0xf0e0f0,0xe8c040];
function curvedStem(g,M,at,width,h,sw,c,n,m,from=-.068){
  g.surf((u,v)=>{
    const t=1-v,p=at(t),a=u*TAU,w=width*(1.18-.51*t);
    return [p[0]+w*sin(a),p[1]+from*Math.max(0,1-t*m),p[2]+w*cos(a)];
  },n,m,{m:M,c,j:0,sw:(x,y)=>sw*clamp(y/h,0,1)**1.5});
}
// A ribbon with a crease, a curl and a tapered tip. Length and width
// are independent so the same construction works for reeds and herbs.
function blade(g,M,p,az,l,up,w,c,sw,h,bend,far){
  const a=cos(az),b=sin(az),tip=mixHex(c,0xf0d378,.21),fold=mixHex(c,0x273b17,.14);
  g.surf((u,v)=>{
    const edge=2*u-1,weight=Math.max(0,sin(v*PI));
    const width=w*edge*sqrt(weight+.014*(1-v))*(1.16-.39*v);
    const dis=l*v,axis=az+.43*v;
    return [p[0]+a*dis+sin(axis)*width,p[1]+up*v+bend*weight+Math.abs(width)*.29,
      p[2]+b*dis-cos(axis)*width];
  },far?1:2,far?2:5,{m:M,ds:true,inner:.095,j:0,sw:(x,y)=>sw*clamp(y/h,0,1)**1.5,
    cuv:(u,v)=>mixHex(u===.5?fold:c,tip,v*v)});
}
function bloom(g,M,col,far){
  const warm=col===0xe8b448||col===0xe8c040,wide=col===0xd8343a;
  const h=warm?.276:wide?.251:.298,az=(col%34)*.57,sl=sin(az),cl=cos(az);
  const point=t=>[.041*t*t+.028*sin(t*4),t*h,.018*sin(t*3+1)-.011*t];
  const sw=.314,leaf=0x5f8a3a;
  curvedStem(g,M,point,.0048,h,sw,0x5f8733,far?3:5,far?1:5);
  for(let i=0;i<(far?1:4);i++){
    const q=.125+.151*i;
    blade(g,M,point(q),az+i*2.388,.11-i*.015,.049-.006*i,.018-i*.002,leaf,sw,h,.023,far);
  }
  const edge=mixHex(col,0xffefdd,.32),throat=mixHex(col,0x79350d,.28),p=point(1);
  const radius=wide?.053:warm?.044:.042;
  const n=far?6:wide?5:warm?12:8;
  for(let j=0;j<n;j++){
    const a=j*TAU/n+az,a1=sin(a),b1=cos(a);
    const size=radius*(1+.09*sin(7.51*j)),half=size*(far?.6:wide?.75:warm?.225:.373);
    const lift=(wide?.029:warm?.005:.019)+size*.146*sin(4.34*j);
    g.surf((u,v)=>{
      const k=2*u-1,f=.13+.87*v;
      const w=k*half*sqrt(Math.max(0,sin(PI*v*.928))+.048);
      const l=size*f-.0025*k*k*v,x=l*a1+w*b1,z=l*b1-w*a1;
      const y=lift*f*f+.0032*sin(PI*f)+.0041*k*k*f+.26*(x*sl+z*cl);
      return [p[0]+x,p[1]+y,p[2]+z];
    },far?1:3,far?1:4,{m:M,ds:true,inner:.092,sw,j:0,
      cuv:(u,v)=>v<.42?mixHex(throat,col,v*2.42):mixHex(col,edge,.82*v*v+.17*Math.abs(u-.5))});
  }
  if(far)return;
  const centre=wide?0x532526:warm?0xb77420:0xedb22d;
  g.sph(.011,9,5,{m:M,at:[p[0],p[1]+.004,p[2]],s:[1.12,.84,1.12],c:centre,j:.014,sw});
  for(let j=0;j<9;j++){
    const a=j*TAU/9,dx=.009*cos(a),dz=.009*sin(a);
    g.sph(.00255,4,3,{m:M,at:[p[0]+dx,p[1]+.011+.26*(dx*sl+dz*cl),p[2]+dz],
      s:[1,1.37,1],c:j%2?0xffc741:0xffdf8b,j:0,sw});
  }
}
function straw(g,M,col,far){
  const r=rng(479);
  for(let j=0;j<(far?2:5);j++){
    const x=.092*cos(j*2.4),z=.088*sin(j*2.4),h=.36+.127*r();
    const c=col||[0xd8c080,0xc8b070,0xb8a868][j%3];
    G.Botany.spray(g,M,[x,-.028,z],[x*1.7,h,z*1.7],.163,j*1.47,c,.41,5,j<2);
  }
  if(far)return;
  for(let j=0;j<15;j++){
    const az=j*.977,x=.094*sin(az),z=.094*cos(az);
    const h=.281+.34*r(),c=col||[0xd8c080,0xc8b070,0xb8a868][j%3];
    blade(g,M,[x,-.017,z],az+.5,.094+.207*r(),h,.004+.005*r(),c,.52,h,.096,false);
    if(j%3)continue;
    const head=[x*1.88,h,z*1.74];
    const path=t=>[x+t*t*(head[0]-x),h*t,z+t*t*(head[2]-z)];
    curvedStem(g,M,path,.0028,h,.41,c,3,3);
    G.Botany.spray(g,M,head,[head[0]+.052*sin(az),h+.109,head[2]+.03*cos(az)],.017,az,c,.437,4);
  }
}
function reed(g,M,seeded,far){
  const h=seeded?2.016:1.58,c=0x6f9a3c,sw=.89,at=t=>[.14*t*t,t*h,.095*t*t];
  curvedStem(g,M,at,.015,h,sw,c,far?3:6,far?2:7,-.29);
  for(let j=0;j<(far?3:7);j++){
    const a=j*2.39996-1.37,k=.073+(j%3)*.183+.046*j;
    blade(g,M,at(k),a,.532-k*.25,.73-k*.682,.036-.014*k,
      j%2?c:0x84a747,sw,h,.21,far);
  }
  if(!seeded){
    blade(g,M,at(.943),-1.57,.19,.287,.022,c,sw,h,.084,far);
    return;
  }
  const p=at(1);
  g.sph(.045,far?5:10,far?4:8,{m:M,at:[p[0]+.012,h+.086,p[2]+.008],s:[1,3.66,1],
    rz:-.139,rx:.09,c:0x9a7a4a,j:.043,sw});
  if(!far)g.cyl(.002,.006,.134,5,{m:M,at:[p[0]+.043,h+.301,p[2]+.029],rz:-.139,rx:.09,c:0xd0ac5b,j:.04,sw});
}
// v68 what grows in the shade of a tree: a low rosette of broad leaves, c = its green.
function shade(g,M,c,far){
  const r=rng(c%977+3),n=far?5:11;
  for(let j=0;j<n;j++){
    const a=j*2.39996+r()*.4,inner=j>n*.6,l=(inner?.13:.25)+.08*r();
    blade(g,M,[.02*cos(a),-.02,.02*sin(a)],a,l,inner?.27+.08*r():.13+.07*r(),.030+.012*r(),mixHex(c,j%3?0x5c7030:0xd0cc78,.18),.3,.34,inner?.03:.075,far);
  }
}
const models={flowers:bloom,dryGrass:straw,reeds:reed,shade};
// Generate individual roots before batching them. This keeps the old patch
// colours and allows flowers on a sloping path to follow the actual ground.
function patch(kind,r,color,put){
  if(kind==='dryGrass'){
    // The original scatter passed the flower dye to all three outcomes.
    // Only use a straw tint when the caller supplied an earth colour.
    const c=(color>>16&255)>=(color>>8&255)&&(color>>8&255)>=128&&(color&255)<164?color:0;
    put(0,0,.25+r()*.4,.87+r()*.26,c);
    return;
  }
  const flowers=kind==='flowers',n=flowers?6:14,radius=flowers?1.4:1.6;
  for(let i=0;i<n;i++){
    const x=(r()-.5)*radius,z=(r()-.5)*radius;
    put(x,z,TAU*r(),.703+r()*.521,flowers?color||colors[i%3]:+(r()<.41));
  }
}
F.group=(kind,g,M,r,color,far=false)=>{
  patch(kind,r,color,(x,z,ang,k,c)=>{
    const tr=m4trs(m4(),x,0,z,ang,0,0,k,k,k);
    models[kind](g,M?m4mul(m4(),M,tr):tr,c,far);
  });
};
// Egypt's flower bed shares the same six seeded patches at both distances.
F.flowerBed=far=>{
  const g=new G.GB('sgflower'.length*41+3);
  for(let i=0;i<6;i++){
    const a=i*1.05;
    const m=m4trs(m4(),cos(a)*.9,0,sin(a)*.7,a,0,0,1,1,1);
    F.group('flowers',g,m,rng(i+3),undefined,far);
  }
  return g;
};
F.place=(W,kind,x,z,o,r)=>{
  if(o.gb||o.y!==undefined||!(kind==='flowers'||kind==='dryGrass'||kind==='reeds'))return false;
  const k=o.s||1,angle=o.ry||0,ca=cos(angle)*k,sa=sin(angle)*k;
  const data=W.floraRows||(W.floraRows=new Map());
  patch(kind,r,o.args?.[0],(u,v,a,s,c)=>{
    const wx=x+u*ca+v*sa,wz=z+v*ca-u*sa;
    if(kind==='flowers'&&!o.args?.[0]){ // v68 flowers of one kind stand together, with a stranger among them here and there
      const bed=Math.floor(Math.abs(sin(Math.round(x/7)*12.9+Math.round(z/7)*78.2))*3)%3;
      if(Math.abs(sin(wx*31.7+wz*17.3))>.17)c=colors[bed];
    }
    const key=kind+':'+c;
    if(!data.has(key))data.set(key,{kind,c,rows:[]});
    const v1=.969+.054*r();
    data.get(key).rows.push([wx,W.heightAt(wx,wz)+(o.dy||0),wz,a+angle,s*k,v1,v1,v1]);
  });
  return true;
};
// v68 undergrowth round the foot of the trees that stand on green ground. Nothing within a wall, a path or another body.
const GREENS=[0x98a84e,0x8a9c46,0xa8b060];
const taken=(W,x,z,m)=>{
  for(const c of W.near(x,z)){
    if(c.on===false)continue;
    const dx=x-c.x,dz=z-c.z;
    if(c.t==='c'?Math.hypot(dx,dz)<c.r+m:Math.abs(dx*c.ca-dz*c.sa)<c.hw+m&&Math.abs(dx*c.sa+dz*c.ca)<c.hd+m)return true;
  }
  return W.inBuilding(x,z,.4);
};
F.under=W=>{
  const T=W.canopy;W.canopy=null;
  if(!T||!(G.GFX&&G.GFX.on&&G.GFX.under))return;
  const data=W.floraRows||(W.floraRows=new Map()),r=rng(6811),add=(kind,c,row)=>{
    const key=kind+':'+c;if(!data.has(key))data.set(key,{kind,c,rows:[]});data.get(key).rows.push(row);
  };
  for(const t of T){
    const n=3+Math.floor(r()*3),a0=r()*TAU,g=GREENS[Math.floor(r()*3)],f=colors[Math.floor(r()*3)],bloomHere=r()<.4;
    for(let i=0;i<n;i++){
      const a=a0+(i>>1)*2.1+(r()-.5)*.9,d=(.75+1.5*r())*Math.min(1.5,t.s),x=t.x+cos(a)*d,z=t.z+sin(a)*d,ry=r()*TAU,k=.48+.38*r(),fl=bloomHere&&i===n-1;
      if(W.surfAt(x,z)!=='grass'||taken(W,x,z,.25))continue;
      const v=.94+.12*r();add(fl?'flowers':'shade',fl?f:g,[x,W.heightAt(x,z),z,ry,k*(fl?1.5:1),v,v,v]);
    }
  }
};
F.finish=W=>{
  F.under(W);
  if(!W.floraRows)return;
  const R=G.R;
  W.flora=W.flora||[];
  for(const {kind,c,rows} of W.floraRows.values()){
    const make=far=>{
      const g=new G.GB(635);
      models[kind](g,null,c,far);
      return R.mesh(g);
    };
    const mesh=make(false),s=R.inst(mesh,rows.length);
    s.kind=kind;s.own=mesh;s.lodMesh=make(true);
    s.lodDist=(kind==='reeds'?23:kind==='flowers'?14:kind==='shade'?11:17)*(G.treeLod?.67:1);
    s.cullDist=kind==='reeds'?86:kind==='shade'?42:60;
    s.shadow=kind==='reeds';
    s.set(rows);
    W.flora.push(s);
  }
  W.floraRows=null;
};
})(window.G);
