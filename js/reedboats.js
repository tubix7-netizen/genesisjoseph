/* 약속의 길 · 강의 돛배
   Timber hull, square linen sail on two yards, paired steering oars.
   The Met 20.3.4 and 20.3.1 (models from Meketre's tomb) informed
   the rigging. These small craft are original designs for the game. */
'use strict';
(function(G){
const {m4,m4trs,m4mul}=G;
const B=G.ReedBoats={},PI=Math.PI;
const cord=0xb49663,wood=0x774525,dark=0x573a25;
const sailAt=-.19;
const loft=(z)=>.327+.432*z**4+.109*z**8;
const breadth=z=>.775*(1-.934*z*z);
function spar(g,m){
  return (a,b,d,c=wood,n=6)=>{
    const x=b[0]-a[0],y=b[1]-a[1],z=b[2]-a[2],len=Math.hypot(x,y,z);
    g.cyl(d,d,len,n,{base:true,at:a,ry:Math.atan2(x,z),rx:Math.atan2(Math.hypot(x,z),y),m,c,j:.036,cap:false});
  };
}
B.hull=function(g,m,full=true){
  const line=spar(g,m);
  const hull=(s,u,v)=>{const z=s*(2*u-1);
    return [s*breadth(z)*(.2+.817*Math.sin(v*1.59)),-.377+(loft(z)+.377)*v+.7*z**6*(1-v),2.694*z];
  };
  // Seven strakes on the waterline. Fine seams catch the light.
  const paint=[0x4b3423,0x705034,0x905b36,0x9d683e,0xad7144,0x914d2e,0xe4bb76];
  for(const s of [-1,1]){
    for(let j=0;j<7;j++)g.surf((u,v)=>hull(s,u,(j+v)/7),18,1,{m,c:paint[j],j:.024,fibre:(x,y,z)=>[9,z+4+1.7*j,y+.5*x*s+.13*j]}); // v66 the grain runs along every strake
    for(const [y,c,w] of [[.985,0x623e2c,.043],[.806,0xb95133,.018],[.667,0x753f22,.012]]){
      if(!full&&y<.9)continue;
      g.surf((u,v)=>{const p=hull(s,u,y);p[0]+=s*(.01+w*.48);p[1]+=(v-.5)*w*1.5;return p},22,1,{m,c,j:.022,fibre:(x,y,z)=>[9,z+4+y*9,y]});
    }
    // The stanchion, cable, loom, handle and blade share endpoints.
    const pivot=[s*.482,.911,1.794],handle=[s*.282,1.294,1.302];
    const at=k=>pivot.map((a,i)=>a+(a-handle[i])*k);
    line([pivot[0],.362,1.71],pivot,.048);
    line([s*.11,.36,1.51],pivot,.025,cord,4);
    line(handle,at(3.05),.038,0x784627);
    line(handle,[handle[0],handle[1]-.32,handle[2]-.09],.024);
    line(at(-.16),at(.16),.056,cord);
    const blade=(u,v)=>{
      const q=at(1.45+v*1.72),f=(u-.5)*(.09+.192*Math.sin(v*2.46));
      return [q[0],q[1]+f,q[2]+.78*f];
    };
    g.surf(blade,2,6,{m,c:0xa66c3a,j:.02,ds:true,inner:.05});
    for(const z of [.22,.571,1.003,1.5]){
      line([-.51,.347,s*z],[.51,.347,s*z],.025,wood);
    }
    const stem=[0,.856,2.674*s],head=[0,1.15,2.697*s];
    line([0,.489,s*2.44],stem,.073,dark);line(stem,head,.071);
    line([0,1.02,2.69*s],head,.076,cord);
    line([0,4.367,-.106],stem,.012,cord,4);
    for(const k of [-1,1])line([k*1.512,1.455,sailAt],[s*.458,.39,1.76*s],.011,cord,4);
  }
  g.surf((u,v)=>{const z=(v*2-1);return [(u*2-1)*breadth(z),loft(z)-.032,2.694*z]},4,26,{m,c:0xb8844d,j:.047,flip:true,fibre:(x,y,z)=>[11,z+4,x/.23]});
  for(const k of [-1,1])g.surf((u,v)=>{const z=k*(v*2-1);
    return [k*(1+v*.012)*breadth(z)*(.938+.095*u),loft(z)+.02*Math.sin(u*Math.PI),2.694*z]},
    3,24,{m,c:dark,j:.028,ds:true,fibre:(x,y,z)=>[9,z+4,x]});
  line([0,.27,-.104],[0,4.465,-.104],.065,wood,9);
  g.box(.344,.145,.342,{m,at:[0,.38,-.099],c:dark});
  for(const y of [1.455,4.021]){
    line([-1.607,y,sailAt],[1.607,y,sailAt],.044,0x835130,7);
    for(let k=-5;k<=5;k++)line([k*.285-.026,y,sailAt],[k*.285+.026,y,sailAt],.055,cord);
  }
  for(const s of [-1,1]){
    for(const x of [.792,1.401])line([0,4.412,-.122],[s*x,4.021,sailAt],.012,cord,4);
    line([0,4.05,-.104],[s*.725,.349,.42],.014,cord,5);
  }
  for(const y of [.52,.603,1.455,4.021,4.34])line([0,y-.042,-.104],[0,y+.042,-.104],.083,cord);
  // A shaded bundle of trade ware under reed matting.
  for(const s of [-1,1])for(const k of [-1,1]){
    const a=[s*.435,.282,-1.139+.483*k];line(a,[a[0],1.061,a[2]],.024);
  }
  const shelter=(u,v)=>[(u*2-1)*.531,1.025+.131*Math.sin(u*PI),-.56-1.199*v];
  g.surf(shelter,10,7,{m,c:0xdfb871,ds:true,inner:.29,flip:true});
  for(let k=0;k<=6;k++)for(let i=0;i<4;i++)line(shelter(i/4,k/6),shelter((i+1)/4,k/6),.014,0x956039,4);
  for(let i=0;i<6;i++){
    const y=i<4?.51:.387;
    g.lathe([[.095,0],[.146,.19],[.126,.31],[.065,.374],[.079,.401],[.106,.402],[.106,.437]],9,
       {m,at:[i%2?.172:-.172,i<4?.305:.328,i<4?-.924-Math.floor(i/2)*.38:.79],s:[1,y/.45,1],c:[0xb96e42,0xc08b52,0xa55837][i%3]});
  }
  if(full)for(let i=0;i<5;i++)g.surf((u,v)=>{
    const r=.168+i*.019+.013*Math.cos(v*PI*2);
    return [.332+r*.692*Math.cos(u*PI*2),.318+.013*Math.sin(v*PI*2),.393+r*.523*Math.sin(u*PI*2)];
  },13,4,{m,c:cord,j:.03,ds:true});
};
B.sail=function(g,m){
  const cloth=(u,v)=>{
    const x=(2*u-1),gather=Math.sin(v*PI);
    const billow=gather*(.194+.341*(1-x*x)+.019*Math.cos(18*PI*u+.35*Math.sin(v*4)));
    return [x*(1.423-.063*gather),1.455+2.566*v,-billow];
  };
  for(let i=0;i<7;i++){
    const lo=i/7,span=1/7;
    const c=[0xeee2bf,0xf2e7cb,0xf5e9d1][i%3];
    g.surf((u,v)=>cloth(lo+u*span,v),5,13,{m,c,j:.016,ds:true,inner:.046});
    if(i)g.surf((u,v)=>{const p=cloth(lo+u*.004,v);p[2]-=.006;return p},1,13,{m,c:0xe3cca6,ds:true,inner:.05});
  }
  for(const k of [0,1]){
    g.surf((u,v)=>{const p=cloth(u,k?1-v*.022:v*.022);p[2]-=.009;return p},27,1,{m,c:0xb96f42,ds:true,inner:.02});
  }
};
B.fixed=function(g,m){
  B.hull(g,m,false);
  B.sail(g,m4mul(m4(),m,m4trs(m4(),0,0,sailAt,0,0,0,1,1,.812)));
};
B.berths=[[-120,1],[30,-1],[150,1]];
B.place=function(W,place,river){
  W.nileBoats=B.berths.map(([z,side],id)=>{
    const x=river(z)+side*3,ry=.1+(side<0?Math.PI:0);
    place('felucca',x,z,{ry,y:-.3,args:[true]});
    return {x,z,ry,id,local:m4()};
  });
};
B.draw=function(list,game,t,mk,mat){
  const world=game.W(),scene=game.scene;
  if(!world?.water||!world.nileBoats||G.Byblos?.inBy?.())return;
  const cam=scene.cam,c=G.Vista.soil.wind;
  for(const b of world.nileBoats){
    const {x,z,ry,id}=b;
    const d=Math.hypot(x-cam[0],z-cam[2]);
    if(d>195)continue;
    // Sample the two long waves from VS_WATER at the keel and follow
    // their derivatives. The whole rig rolls with the hull.
    const a=t*1.3+x*.35,k=t*1.1+z*.3;
    const y=world.water.level+.03*(Math.sin(a)+Math.cos(k));
    const yaw=ry+.033*Math.sin(k*.61);
    const dir=Math.cos(ry);
    const wind=.51+.35*Math.min(1.45,c[3])*(.68+.32*Math.abs(c[1]));
    const m=b.m=mat('reedBoat'+id,x,y,z,yaw,dir*.014*Math.sin(k),dir*.018*Math.cos(a)+.012*Math.sin(c[2]*1.2));
    const tension=wind+.077*Math.sin(c[2]*1.575+id)+.032*Math.sin(c[2]*3.77);
    const fabric=mat('reedSail'+id,0,0,0);
    m4mul(fabric,m,m4trs(b.local,0,0,sailAt,0,0,0,1,1,tension));
    list.push({mesh:mk('riverHull',B.hull),m,bs:[x,y+1.87,z,4.32]});
    list.push({mesh:mk('riverLinen',B.sail),m:fabric,bs:[x,y+2.68,z,2.3]});
  }
};
})(window.G);
