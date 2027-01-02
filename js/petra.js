/* 물의 기억 · 걸어서 찾거나 꿈으로 만나는 IF 이야기.
 * 어디서 보이고 어떻게 들리는지는 js/farcity.js가 맡는다.
 */
(function(G) {
'use strict';
const g=G.Game, D=G.DLC, E=G.EP.joseph, X=G.DLCEP, U=G.UI;
if(!E || !D || !X)return;
const key='petra', F=()=>D.st(key), P=()=>g.P;
const {sin,cos,PI,hypot,abs,min,max}=Math, tau=PI*2;
// The same far city opens from two splits in the rock: south-east of Hebron and south of Goshen.
const SEAMS=[[215.6,215.1],[80,188]];
const nearSeam=()=>{const p=P();return hypot(p.x-215.6,p.z-215.1)<hypot(p.x-80,p.z-188)?SEAMS[0]:SEAMS[1];};
const sand=0xcb8062, gold=0xf6bd76, black=0x223447, rock=0x8a4640, blue=0x52e8e3;
const M=G.PetraMore;
const roam=s=>G.FarCity?G.FarCity.open(s):s.step==='j_end';
const aWorld=E.build;
E.build=function(W){
  aWorld.apply(this,arguments);
  for(const [x0,z0] of SEAMS)seam(W,x0,z0);
};
function seam(W,x0,z0){
  const gb=W.gb(x0,z0);
  // A low seam of banded rocks, legible mainly from the abandoned channel.
  for(const [dx,dz,r,h] of [[-4.4,-1.1,2.5,3],[-3.2,1.7,2.2,4.4],[3.3,1.8,2.1,5.1],[5,.1,2,3.5],[.3,5,3.1,4.1]]){
    const x=x0+dx,z=z0+dz,y=W.heightAt(x,z);
    for(let j=0;j<9;j++){
      const R=r*(1.14-.016*j-.0045*j*j);
      gb.cyl(R*.97,R*1.05,h*.148,9,{at:[x+.2*sin(j),y-1+h*j*.127,z],ry:.2,
        c:[0xa76855,0xc88462,0xbe735d,0xa15a46,0xd79066][j%5],j:.058});
    }
    W.addCol({x,z,r:r*.92,y0:y-2,y1:y+h});
  }
  const y=W.heightAt(x0,z0);
  gb.box(3.4,.7,2.4,{at:[x0,y+3.55,z0+1.4],rz:.17,c:0xb86751});
  gb.box(2.65,3.86,.36,{at:[x0,y+1.8,z0+2.1],c:0x422e35});
  W.addCol({x:x0,z:z0+2.04,w:2.8,d:.45,y0:y-1,y1:y+3.8});
  for(let j=0;j<32;j++){
    if(j===9||j===10||j===17||j===21)continue;
    const x=x0-j*.453+.45*sin(j*.38),z=z0-j*.66,Y=W.heightAt(x,z);
    const A=W.gb(x,z),ry=.60-.16*cos(j*.38),rx=-Math.atan((W.heightAt(x+.2,z+.33)-W.heightAt(x-.2,z-.33))/.78);
    A.box(.48,.126,.89,{at:[x,Y+.051,z],ry,rx,c:0xa7684d,j:.064});
    if(j<18)A.box(.21,.019,.81,{at:[x,Y+.126,z],ry,rx,c:j<4?0x53d4d2:0x478986});
    if(j%5===0)A.sph(.31,7,6,{at:[x+.53,Y+.1,z],s:[1.22,.61,.8],c:0xbd785e,j:.18});
  }
}
const previous=E.flats;
E.flats=function(list,s,Gm,t){
  previous?.apply(this,arguments);
  const [x0,z0]=nearSeam();
  if(!roam(s)||hypot(P().x-x0,P().z-z0)>20)return;
  const y=g.W().heightAt(x0,z0);
  G.Haze?.draw(list,'ptseam',[x0-.28,y+2.6,z0+1.6],[x0,y+.06,z0-.33],.39,[.32,.86,.99],.55+.15*sin(t*1.8),t,{noSource:true});
};
g.CTX.push(s=>{
  if(g.EP()!==E||!roam(s)||P().act||P().ride||U.busy()||g.cineOn)return;
  const p=P(),[x0,z0]=nearSeam();
  if(abs(p.x-x0)<1.62&&p.z>z0-2.24&&p.z<z0+1.96)
    return [{x:x0,z:z0+.6,y:1.27,key:'ptSeam',d:-1,story:true,noMagnet:true,
      label:s.flags.foundPetra?'물길 너머로 돌아가기':'바위 틈의 물소리 따라가기',use:()=>D.enter(key)}];
});

// The Siq. Its bends hide the city until the last split in the rock.
const path=[[4,84],[3,76],[-4,67],[-4,59],[4,50],[5,43],[-2,33],[0,24],[0,18]];
const basin=[0,-1.5],spring=[-39,-20],tank=[39,-13],lookout=[-31,11],terrace=[42,9];
const ramp=(a,b,t)=>{const k=Math.max(0,Math.min(1,(t-a)/(b-a)));return k*k*(3-2*k);};
const floor=(x,z)=>z>21?0:ramp(20,37,abs(x))*ramp(19,12,z)*(x<0?4.3:2.8);
const ground=(x,z)=>{
  const d=.047*sin(.6*x+.27*z)+.013*cos(z*.8);
  return [.686+d,.389+d,.267+d,0];
};
const stripes=[0x8b4140,0xb36052,0xbd6855,0xde8d66,0xcc755b,0xb45b47,0xb96654,0xe49775,0xd38a6c,0xac594a];
function cliff(B,x,z,width,h,yaw,seed,base=-2,depth=6){
  const gb=B.W.gb(x,z);
  let y=base;
  for(let i=0;i<14;i++){
    const t=i/14,hh=h*(.026+.087*(sin(i*13+seed)*.5+.5)),off=.46*sin(i*.63+seed)+1.7*t*t;
    const d=depth+.67*sin(i*2-seed);
    const dx=Math.cos(yaw)*off,dz=-Math.sin(yaw)*off;
    gb.box(d,hh+.165,width+.28,xopt([x+dx,y+hh*.5,z+dz],yaw,stripes[(i+seed)%10],seed));
    y+=hh;
  }
  function xopt(at,ry,c,k){return {at,ry,c,rx:.023*sin(k),rz:.018*cos(k),j:.057,ol:.15};}
}
function cleft(B){
  const {box,W}=B;
  for(let i=0;i<path.length-1;i++){
    const [ax,az]=path[i], [bx,bz]=path[i+1], l=hypot(ax-bx,az-bz), yaw=Math.atan2(ax-bx,az-bz);
    const x=(ax+bx)/2,z=(az+bz)/2;
    for(const s of [-1,1]){
      const a=yaw+(s<0?PI:0),w=i===6?2.65:3.36+.46*sin(i*2.4),dx=cos(a),dz=-sin(a);
      const X=x+dx*(w+3),Z=z+dz*(w+3);
      cliff(B,X,Z,l+3.36,26+7*cos(i*4+s),a,i*2+(s+1),-2,6);
      W.addCol({x:X,z:Z,w:6.92,d:l+2.28,a:yaw,y0:-2,y1:28,cam:true});
      // Opposite sides carry a covered stone run and a segmented clay pipe.
      for(let j=0;j<9;j++){
        const f=(j+.5)/9,px=ax+(bx-ax)*f+dx*(w-.65),pz=az+(bz-az)*f+dz*(w-.65);
        if(s>0){
          B.cyl(.178,.18,l/9+.01,9,px,.97,pz,0xbd6b48,{ry:yaw,rx:PI/2});
          B.cyl(.21,.21,.081,9,px,.97,pz,gold,{ry:yaw,rx:PI/2});
        } else {
          box(.59,.31,l/9+.01,px,.51,pz,0x894435,{ry:yaw});
          box(.29,.031,l/9+.01,px,.68,pz,0x48bdbd,{ry:yaw});
          if((j+i)%6<2)box(.54,.15,l/9,px,.76,pz,0xde9977,{ry:yaw});
        }
      }
    }
    for(let j=0;j<10;j++){
      const f=(j+.5)/10;
      box(3.71,.086,l*.107,ax+(bx-ax)*f,.012,az+(bz-az)*f,j%2?0xbf795e:0xcf8968,{ry:yaw,j:.064});
    }
  }
  // Keep the basin enclosed without putting a wall in the path.
  for(const s of [-1,1]){
    B.col(s*31,22,54,3,-2,29,true);
    for(let k=0;k<5;k++)cliff(B,s*(10.4+k*11),24,13,21+7*sin(k*2+s),PI/2,k*3+1,-2,7);
  }
  B.col(3,83,27,1,-1,22,true);
  for(let i=0;i<4;i++)cliff(B,-9+i*8,89.7,10,25,PI/2,i,-2,8);
}
function column(B,x,y,z,h,r){
  const {cyl,box}=B;
  cyl(r*.75,r,h,14,x,y+h*.5,z,0xf1bc8b);
  for(let j=0;j<10;j++){
    const a=tau*j/10;
    cyl(r*.08,r*.12,h*.83,5,x+cos(a)*r*.83,y+h*.5,z+sin(a)*r*.83,0xdc9368);
  }
  for(const f of [.034,.088,.91,.975])cyl(r*1.24,r*1.28,h*.052,14,x,y+h*f,z,f>.9?gold:0xb66146);
  box(r*2.78,h*.043,r*2.78,x,y+h,z,0xffca8c);
}
function ring(gb,r,w,at,c,rx=PI/2){
  const p=Array.from({length:9},(_,i)=>[r+w*cos(i*PI/4),w*sin(i*PI/4)]);
  gb.lathe(p,48,{at,c,rx,smooth:true});
}
function archive(B){
  const {box,cyl,col,colR}=B;
  const z=-29;
  box(32,24,6,0,11,z-2,0x99493e);
  for(let i=0;i<19;i++)box(30+(i%3),1.28,5.8,0,i*1.26,z-1.69,stripes[(i+4)%10]);
  col(0,z-.78,32,4.5,-2,27,true);
  for(let k=0;k<4;k++)box(28-k*.6,.24,6.7-k*.45,0,k*.22,z+1,0xdd936a);
  // the four broad steps are walked (js/world.js addStair): front edge 3.35 before the middle, .225 a tread, .78 at the columns' feet
  B.W.addStair?.({x:0,z:z+1,y:0,u0:-13.6,u1:13.6,va:.3,vb:3.6,v0:3.35,y0:0,v1:2.45,y1:.78,n:4,npc:true});
  for(const x of [-9,0,9]){
    box(5.8,7.98,.65,x,4.73,z+1.43,0x713936);
    box(4.9,7.71,.34,x,4.5,z+1.82,black);
    for(let i=0;i<6;i++)box(.076,6.66,.12,x+i*.76-1.9,4.6,z+2,i%2?0x3a858e:blue);
    box(6.05,.46,1,x,8.71,z+1.57,0xffc285);
  }
  for(let i=0;i<6;i++){
    const x=(i-2.5)*4.46;column(B,x,.79,z+3.44,8.88,.56);colR(x,z+3.44,.676,10);
  }
  for(let i=0;i<4;i++)box(27+i*.37,.32,5.62,0,9.65+.31*i,z+1.67,[0xffbe81,0xa0523f,0x8d4840,gold][i]);
  for(const s of [-1,1]){
    box(13.8,.52,4.65,s*6.5,12.37,z+1.6,0xf5b578,{rz:-s*.235});
    box(12.9,.126,4.74,s*6.17,12.026,z+1.68,0x875246,{rz:-s*.235});
    box(7.22,6.24,3,s*9.76,14.63,z+.6,0xae5744);
    for(let i=0;i<3;i++)column(B,s*(6.78+2.83*i),11.56,z+2.99,6.01,.37);
    box(7.56,.46,4.58,s*9.74,18.15,z+.81,gold,{rz:s*.27});
  }
  cyl(3.16,3.16,5.66,28,0,15.91,z+1.25,0x673438);
  for(let j=-3;j<4;j++){
    const a=j*.489;column(B,sin(a)*3.21,13.1,z+1.25+cos(a)*3.21,5.6,.291);
  }
  cyl(3.97,4.04,.4,30,0,18.79,z+1.26,gold);
  cyl(.71,3.8,2.46,24,0,20.1,z+1.26,0xae5946);
  cyl(.73,.26,1.23,14,0,21.85,z+1.26,0xffbe74);
  // Two open rings above a carved crown carry tomorrow's water archive.
  const gb=B.W.gb(0,z);
  for(const r of [3.28,4.12])ring(gb,r,r<4?.11:.16,[0,24.52,z+1.55],r<4?blue:gold);
  for(let j=0;j<30;j++){
    const a=j*tau/30;
    box(j%5?.23:.67,.069,.17,3.71*cos(a),24.52+3.71*sin(a),z+1.56,gold,{rz:a});
  }
}

// A colonnade around a public spring, between the higher intake and its
// covered cistern. The two side roads loop back along the terraces.
function city(B){
  const {box,cyl,col,colR,sph,put,rng}=B;
  for (const s of [-1,1]){
    for(let k=0;k<6;k++){
      const x=54*s,z=16-k*10;
      cliff(B,x,z,13,18+12*rng(),s<0?PI:0,k*2+1,-1,10);
      const h=21+32*rng(),r=3.5+rng()*1.81;
      const xx=x+s*(6+6*rng());
      cyl(r*.56,r,h,12,xx,h*.5,z,black);
      for(let j=1;j<13;j++){
        const R=r*(1-.44*j/13);
        cyl(R+.16,R+.18,.26,12,xx,j*h/13,z,j%3===0?blue:0x995a49);
      }
      cyl(r*.8,r*.79,.69,16,xx,h,z,gold);cyl(.055,.14,5,8,xx,h+2.53,z,blue);
    }
    col(50.5*s,-12,4,66,-1,30,true);
    for(let i=0;i<4;i++){
      const x=(6.2+i*12.3)*s;
      cliff(B,x,-40,16,22+18*rng(),-PI/2,i+2,-2,13);
      for(let j=0;j<2;j++){
        const h=31+rng()*20;
        const X=x+j*5;
        box(4.35,h,4.9,X,h/2,-48,0x533347);
        box(.42,h+.3,5,X+1,h/2,-48,j?blue:gold);
        box(3.43,h*.62,5.3,X-1.81,h*.32,-48,0x884748);
        for(let l=0;l<11;l++)box(3.7,.2,.24,X,l*h*.04+h*.52,-45.45,l%2?0x4f9eae:0xb49173);
        cyl(.21,2.04,4,12,X,h+1.97,-48,0xc6855d);
      }
    }
    // The original street bends either way past the square.
    for(let i=0;i<8;i++){
      const x=s*(7.9+.012*i*i),z=16.6-i*4.9,h=i%5===1?3.45:5.03;
      column(B,x,0,z,h,.42);colR(x,z,.56,5.22);
      if(i<7&&i%5!==1&&i%5!==0)box(1.22,.42,5.24,x,5.25,z-2.45,0xde916d);
      if(i%3===0)put('datePalm',x+s*3.12,z+1.5,{s:.78});
      if(i%2)put('jars',x+s*1.2,z+.72,{s:.8});
    }
    for(let i=0;i<16;i++){
      const x=s*(13.26+i*1.48),y=floor(x,-6.6);
      box(1.53,.125,4.23,x,y-.018,-6.6,0xc8815d,{rz:s*(i>4&&i<15?(s<0?.272:.18):0)});
      for(const z of [-9,-4.2]){
        box(1.51,.24,.71,x,y+.097,z,rock);
        box(1.54,.053,.42,x,y+.228,z,0x4fb9bc);
      }
    }
    for(let k=0;k<3;k++){
      const x=s*(17.61+k*9.4);
      const z=k===1?-19.6:6.94, Y=floor(x,z);
      box(6.8,4.01,5.5,x,Y+1.84,z,0xa85e4e);
      box(7.4,.38,5.9,x,Y+3.92,z,0xf2b57e);
      col(x,z,6.78,5.51,-1,Y+4.22,true);
      for(let j=-1;j<=1;j++){
        box(1.74,j?1.65:2.66,.17,x+j*2.27,Y+(j?2.2:1.32),z+2.82,0x273b47);
        for(let m=-2;m<3;m++)box(.051,j?1.66:2.72,.12,x+j*2.27+m*.34,Y+(j?2.2:1.35),z+2.93,m%2?blue:gold);
      }
      cyl(.45,1.34,1.96,14,x+1,Y+4.91,z,0xb87859);
      cyl(.71,.58,.21,12,x+1,Y+5.92,z,blue);
      put('datePalm',x-3.7*s,z+2,{s:.78});
    }
  }
  col(0,-37,104,5,-1,27,true);
  // The waterworks are six columns in a half-circle, not a quest marker.
  for(let i=0;i<6;i++){
    const a=(i/5-.5)*PI,x=sin(a)*4,z=basin[1]-cos(a)*4;
    column(B,x,0,z,3.84,.281);
    colR(x,z,.39,3.98);
    if(i<5)box(2.62,.38,.82,4*cos(a+.314-PI/2),4.02,basin[1]-4*cos(a+.314),sand,{ry:-a-.314});
  }
  cyl(2.99,3.14,.46,32,0,.22,basin[1],0xc87b52);
  cyl(2.78,2.86,.244,32,0,.414,basin[1],gold);
  cyl(2.64,2.63,.16,32,0,.485,basin[1],0x203949);
  colR(0,basin[1],2.9,.96);
  // Limestone outlet with a lion's face. Two blue chips are set in the eyes.
  const [x,z]=spring,y=floor(x,z);
  box(6.4,6.6,1.4,x,y+2.96,z,0xac5241);
  col(x,z,6.4,1.6,0,y+6.6,true);
  for(let j=0;j<15;j++){
    const a=tau*j/15;
    sph(.45,x+1.24*sin(a),y+3+1.24*cos(a),z+.78,j%2?0xd38a52:0xe4a562,{s:[1,1.29,1.46],j:.102});
  }
  sph(1.21,x,y+3,z+.97,0xf1b677,{s:[1,1.05,.76]});
  for(const side of [-1,1]){
    sph(.23,x+side*.49,y+3.37,z+1.75,black,{s:[1,.66,.49]});
    sph(.104,x+side*.49,y+3.39,z+1.851,blue);
    sph(.383,x+side*.32,y+2.67,z+1.86,0xffcf88);
  }
  sph(.245,x,y+2.98,z+2.01,0x53373a,{s:[1.32,.8,1]});
  cyl(.33,.23,1,10,x,y+2.38,z+1.84,black,{rx:PI/2});
  for(let i=0;i<9;i++){
    const Z=z+2.72+i*1.01;
    box(.92,.186,1.05,x,y+.092,Z,rock);
  }
  const [u,v]=tank,b=floor(u,v);
  cyl(4.61,4.77,1.23,28,u,b+.49,v,0xa3574a);
  cyl(4.24,4.31,.17,28,u,b+1.09,v,gold);
  cyl(3.96,3.92,.18,28,u,b+1.108,v,black);
  colR(u,v,4.57,b+1.26);
  for(let j=0;j<8;j++){
    const a=tau*j/8;
    column(B,u+4.38*sin(a),b+1.1,v+4.38*cos(a),2.6,.167);
  }
  for(let i=0;i<14;i++){
    const a=PI*i/13;
    box(2.12,.19,.51,u+8.29*cos(a),b+1.24+8.29*sin(a),v-2.6,black,{rz:a+PI/2});
    box(2.09,.08,.53,u+8.13*cos(a),b+1.24+8.13*sin(a),v-2.6,blue,{rz:a+PI/2});
  }
  for(const [x,z] of [[-15,-12],[-24,5],[14,8],[26,-13],[35,12],[-35,-1]]){
    put('datePalm',x,z,{s:.85});
    for(let j=0;j<4;j++)put('bush',x+cos(j*1.55)*1.18,z+sin(j*1.55)*1.2,{s:.66});
  }
  // Galleries cut into the upper ledges. Canvas canopies mark the two
  // terraces from the square and leave the narrow entrance entirely dark.
  for(const side of [-1,1]){
    for(let j=0;j<3;j++){
      const x=side*(19.35+9.12*j),z=-31.6+j*.94,y=8.5+(j===1?4.4:0);
      box(8.86,6.4,4.6,x,y,z,0x9c5347);
      box(7.48,4.68,.48,x,y-.23,z+2.43,0x243341);
      for(let k=-3;k<=3;k++)box(.135,4.56,.25,x+k,y-.23,z+2.81,k%2?0x488796:gold);
      box(9.3,.36,2.3,x,y-2.55,z+2.84,gold);
      box(9.1,.31,1.1,x,y+2.29,z+2.61,0xf3af7d);
      for(const k of [-1,1])column(B,x+k*3.91,y-2.43,z+2.95,4.8,.245);
      for(let k=0;k<14;k++){
        const X=x+(rng()-.5)*8,h=rng();
        sph(.42+h*.295,X,y-2.51-h*.68,z+3.97,k%2?0x456745:0x598269,{s:[.75,.8+h,.55],j:.19});
      }
    }
    for(let j=0;j<2;j++){
      const x=side*(17.61+j*18.8),z=10.14,h=floor(x,7)+3.7;
      const gb=B.W.gb(x,z);
      for(let k=0;k<8;k++)gb.surf((u,v)=>[x-3.34+.84*(k+u),h-.87*v-.42*sin(v*PI)-.13*sin(u*PI),z+2.22*v],4,6,{ds:true,c:k%2?0xf7c17b:j?0x397982:0xb64c39});
      for(const k of [-1,1])cyl(.048,.072,h,8,x+3.3*k,h/2,z+2.2,0x60372e);
    }
  }
  for(const [x,z] of [lookout,terrace]){
    const y=floor(x,z);
    box(1.12,.11,1.55,x,y+.055,z,sand);
    if(x<0){
      cyl(.31,.31,1.21,16,x,y+.39,z,rock,{rx:PI/2});
      cyl(.258,.26,.033,16,x,y+.39,z+.606,black,{rx:PI/2});
    }else{
      box(1.16,2.04,.43,x,y+1,z,0xde9364);
      for(let j=0;j<12;j++)box(j%3?.285:.68,.036,.064,x-.09,y+.26+j*.134,z+.22,j===9?blue:black);
    }
    colR(x,z,.57,y+2.1);
  }
  // Sky transit curves behind the crown and descends at the outer towers.
  for(let j=0;j<24;j++){
    const x=(j-11.5)*4,z=-31+.008*x*x,y=28.86-.0067*x*x;
    const opts={ry:-Math.atan(.016*x),rz:-Math.atan(.0134*x)},w=4.21*hypot(1,.016*x,.0134*x);
    box(w,.36,1.42,x,y,z,black,opts);
    box(w,.086,1.49,x,y-.04,z,blue,opts);
  }
}
function build(B){
  cleft(B);city(B);archive(B);M?.build(B,{column,cliff,floor,ring});
}
let car,seed,current,basinWater,tankWater,stream,rest;
function prop(id,fun,lit=0){
  const b=new G.GB(id);fun(b);return {mesh:G.R.mesh(b),m:G.m4(),outline:false,shadow:false,emis:lit?[.08*lit,.49*lit,.6*lit]:null};
}
function prepare(){
  const lamp=0x69f5ef;
  car=prop(687,b=>{
    b.sph(1,22,10,{at:[0,.43,0],s:[2.4,.74,.93],c:0x2c4360});
    b.sph(.89,20,8,{at:[0,.1,0],s:[3,.66,1.34],c:0xf0c896});
    for(const s of [-1,1])b.box(3.5,.095,.12,{at:[0,.18,s*1.11],c:lamp});
    for(let i=-2;i<=2;i++)b.box(.062,.89,1.8,{at:[i*.52,.59,0],c:gold});
  },.32);
  seed=prop(688,b=>{
    b.sph(.182,12,8,{s:[.91,1.47,.91],c:lamp});
    for(let i=0;i<3;i++){
      const a=i*tau/3;
      b.box(.048,.53,.14,{at:[.233*sin(a),0,.233*cos(a)],ry:a,rz:.16,c:gold});
    }
  },.88);
  current=prop(689,b=>{
    for(let j=0;j<7;j++){
      const a=tau*j/7;
      b.surf((u,v)=>{
        const r=.065+.88*v*v+.031*cos(u*tau),m=a+v*.41;
        return [sin(m)*r,.35+.41*sin(PI*v)-1.4*v*v+.031*sin(u*tau),cos(m)*r];
      },6,12,{c:j%3?blue:0xc2fffb,ds:true});
      b.sph(.042,6,5,{at:[sin(a)*1.08,-.946,cos(a)*1.08],c:0xb7fbfd});
    }
    ring(b,1.06,.023,[0,-.963,0],0xbaece8,0);
  },.39);
  basinWater=prop(690,b=>b.cyl(2.71,2.72,.126,32,{c:0x249398}),.21);
  tankWater=prop(691,b=>b.cyl(3.96,3.96,.1,32,{c:0x2e7c8f}),.14);
  stream=prop(692,b=>{
    for(let j=0;j<9;j++)b.box(.54,.06,1.07,{at:[0,.196,2.72+j*1.01],c:0x44dfe7});
    b.cyl(.128,.108,2.16,12,{at:[0,1.28,2.41],c:0x64e7ed});
  },.58);
  rest=prop(693,b=>{
    for(let i=0;i<17;i++){
      const a=tau*i/17,r=1.04+.28*sin(i*3.5);
      b.sph(.38,7,5,{at:[r*sin(a),.15,r*cos(a)],s:[1,.73,1],c:i%2?0x6da865:0x368075});
      b.sph(.075,6,4,{at:[r*sin(a),.46,r*cos(a)],c:0xffc491});
    }
  });
}
function dyn(list,t){
  if(!car)prepare();
  M?.dyn(list,t);
  if(P().z>46||M?.inHall())return;
  const f=F(),put=(o,x,y,z,a=0)=>{G.m4trs(o.m,x,y,z,a,0,0,1,1,1);list.push(o);};
  const x=47*sin(t*.159);
  G.m4trs(car.m,x,29.63-.0067*x*x,-31+.008*x*x,-Math.atan(.016*x),0,-Math.atan(.0134*x),1,1,1);if(!M?.riding())list.push(car);
  put(seed,0,1.96+.16*sin(t*1.4),basin[1],t*.62);
  if(f.inlet)put(stream,spring[0],4.3,spring[1]);
  if(f.valve){put(tankWater,tank[0],3.96,tank[1]);G.Pool.put(tank[0],4.03,tank[1],3.96,{deep:1.5,k:1.6});}
  if(f.done){
    put(basinWater,0,.55,basin[1]);G.Pool.put(0,.63,basin[1],2.71,{deep:1.1,k:1.8});
    put(current,0,1.64+.016*sin(t*4),basin[1],.13*t);
    put(rest,0,.05,3.94);
  }
}
function flats(list,s,game,t){
  M?.flats(list,t);
  if(P().z>38)return;
  const f=F(),h=G.Haze;
  if(!h)return;
  h.draw(list,'ptHeart',[0,1.97+.16*sin(t*1.4),basin[1]],[0,.68,basin[1]],.92,[.27,.93,1],f.done?.83:.58,t,{hot:true});
  h.draw(list,'ptCrown',[0,24.6,-27.31],[0,22.4,-27.3],3.01,[.22,.71,.96],.59,t,{noSpill:true});
  if(f.inlet)h.draw(list,'ptLion',[-39,6.6,-17.48],[-39,4.6,-17.2],.83,[.43,.96,1],.7,t);
  if(f.valve)h.draw(list,'ptWater',[39,5.5,-13],[39,4.2,-13],1.93,[.39,.82,1],.46,t,{noSource:true});
}
function mood(e){
  e.skyTop=[.094,.117,.252];e.skyHor=[1,.631,.399];e.cloudCol=[.88,.495,.44];
  e.sunCol=[1.15,.905,.764];e.sunDir=[.19,.58,.79];
  e.fogCol=[.57,.367,.409];e.fogDen=.0067;e.night=.1;
  e.skyAmb=[.42,.478,.64];e.gndAmb=[.27,.274,.32];M?.mood(e);
}
function lamps(push,col,t){
  col.set([.172,.589,.86]);
  for(const [x,y,z] of [[0,1.8,-1.5],[-39,7,-17],[39,5.7,-12],[0,6,-22],[0,20,-23]]){
    if(hypot(P().x-x,P().z-z)<22)push(x,y,z,10.7+.4*sin(1.8*t));
  }
}

const title='물의 기억';
function refresh(){
  const f=F();
  f.ch=f.done?4:(f.heard?1:0)+(f.inlet?1:0)+(f.valve?1:0);
  document.body.dataset.siq=f.seen?'0':'1';
  U.quest();g.save(true);
}
function tick(dt){
  const f=F(), p=P();
  if(U.busy()||g.cineOn)return;
  if(!f.seen && p.z<22.45){
    f.seen=1;refresh();
    G.Cine.play(M?M.reveal():[{cam:[-1,2.1,20],cam2:[-1.76,6.17,14.39],look:[0,3,-11],look2:[0,11.5,-21],fov:1.08,fov2:1.23,dur:5.8,t:'페트라',ref:'어느 먼 훗날의 꿈 · IF'}]);
  }
  M?.tick(dt);
  if(!f.done)return;
  // The last memory comes to life. Keep a free corridor between the columns.
  residents.forEach((d,i)=>{
    const n=g.npc(d.id);
    if(!n||n.walk||n.talking||!n.vis)return;
    n.ptWait=(n.ptWait??(i*.37+.27))-dt;
    if(n.ptWait>0)return;
    const z=n.z<d.z+1?d.z+12:d.z;
    n.ptWait=2.1+i*.8;
    g.npcWalk(n.id,d.x,z,null,.89+i*.08);
  });
}
function answer(){
  const f=F();
  if(f.done)return;
  U.say([{n:'아이의 목소리',t:'이제 첫 물을 어디에 담을까요? 돌 안에 담으면 오늘을 천 년 동안 들을 수 있고…'},
    {n:'요셉',t:'그렇지만 그 물로는 아무도 목을 축일 수 없겠구나. 자, 네 그릇부터 내밀렴.'}],()=>{
    f.done=1;refresh();
    G.Cine.play([
      {cam:[-2.18,2.15,1.3],cam2:[-2.01,1.19,.19],look:[0,1.55,-1.5],look2:[0,.77,-1.5],dur:3.12},
      {cam:[4.96,2.31,4.52],cam2:[5.77,5.51,10.2],look:[-.4,1.6,-1.5],look2:[0,2,-2],dur:4.64,
        t:'하나, 둘, 셋… 엄마, 오늘은 세 걸음이면 돼요!',ref:'아이의 목소리'}
    ],()=>{if(D.cur()===key){U.quest();g.save(true);}});
  });
}
function listen(){
  const f=F();
  if(f.done)return U.say([{n:'아이의 목소리',t:'그릇을 돌 위에 놓고 가세요. 내일은 제가 물을 받아 놓을게요.'}]);
  if(f.heard)return answer();
  U.say([{n:'바위에 남은 소리',t:'일흔여덟, 일흔아홉… 여든. 엄마, 항아리 좀 받아 줘요.'},
    {n:'요셉',t:'누구냐? 돌 속에서 아이 목소리가 들리다니.'},
    {n:'아이의 목소리',t:'고가열차가 생기고부터 물도 높은 집에만 가요. 아래 광장까지 여든 걸음이나 돼요.'},
    {n:'요셉',t:f.inlet&&f.valve?'이제 양쪽에서 물소리가 들리는구나.':'바닥에 두 줄이 있구나. 사자 입에서 난 물길과 큰 물통에서 내려오는 물길이야.'}
  ],()=>{f.heard=1;refresh();});
}
function channel(a){
  const f=F();
  if(f[a])return;
  f[a]=1;refresh();
  const left=a==='inlet';
  G.Cine.play([left?
    {cam:[-42.84,6.05,-12.1],cam2:[-41.5,5.32,-10.6],look:[-39,7.13,-18.4],look2:[-39,5.98,-16],fov:1.02,dur:3.7,t:'사자의 입에서 가느다란 물줄기가 흘러내린다.'}:
    {cam:[30,10.34,.1],cam2:[37.1,9.42,-.12],look:[39,5.94,-13],look2:[39,5.06,-13],fov:1.22,dur:3.7,t:'봉인을 풀자 물속에 거꾸로 선 도시가 흔들린다.'}
  ]);
}
const memories=[
  [lookout,'ptClay','깨진 관을 귀에 대기','해가 뜨기 전에 물 한 병을 여기 묻는다. 아무리 먼 훗날이라도 이 길을 걷는 이는 목이 마를 테니.'],
  [terrace,'ptLine','벽에 새긴 눈금 따라 읽기','첫해에는 무릎까지, 이듬해에는 허리까지. 마지막 줄에 아이 둘이 돛단배를 그려 놓았다.']
];
function ctx(s,x,z){
  const f=F(),opts=[];
  function add([X,Z],r,key,label,use){
    if(hypot(x-X,z-Z)<r)opts.push({x:X,z:Z,y:1,d:-2,key,label,noMagnet:true,story:true,use});
  }
  add([4,82.47],2.09,'ptReturn','협곡 밖으로 돌아가기',()=>D.leave());
  M?.ctx(add,f,refresh);
  if(!f.seen||P().y>9)return opts;
  if(!f.heard||f.done||f.valve&&f.inlet)add(basin,5.48,'ptBasin',f.done?'남겨진 대답 듣기':f.heard?'광장으로 첫 물 흘려보내기':'돌 속의 목소리 듣기',listen);
  if(!f.inlet)add(spring,6.42,'ptLion','사자 입의 돌마개 빼기',()=>channel('inlet'));
  if(!f.valve)add(tank,6.99,'ptTank','저수조의 봉인 풀기',()=>channel('valve'));
  for(const [xy,id,label,line] of memories)if(!f[id])add(xy,2.85,id,label,()=>U.say([{n:'사암에 남은 기억',t:line}],()=>{f[id]=1;refresh();}));
  return opts;
}
function quest(){
  const f=F();
  const t=!f.seen||f.done?'':!f.heard?'광장에 남은 목소리':f.inlet&&f.valve?'다시 광장으로':f.inlet?'높은 저수조':f.valve?'사자의 샘':'두 물길의 시작';
  return t?[{t,ok:false}]:[];
}
const residents=[[-5.72,-9,0x3d6577],[6.51,-4,0xa75642],[11.2,-14,0xe8ad5d],[-12,-6,0x357c77]].map(([x,z,top],i)=>({
  x,z,id:'ptPeople'+i,name:'물 긷는 사람',noTag:true,noTalk:true,face:0,
  look:{skin:0xc08c6e,hair:0x342333,top,trim:blue,mantle:i%2?0x24354d:0xffdc9a,headwear:i%2?'turban':undefined,long:true},
  show:()=>!!F().done
}));
X.make({key:'ptValley',story:key,hero:'요셉',look:E.outfits.default||E.outfits.coat,title,name:title,
  size:240,cell:1.2,area:[-50,50,-36,84],spawn:[3.43,76.68,PI+.42],seed:706,sceneryAvoid:()=>true,ground,floor,
  weather:{clear:1},places:[],ctx,tick,dyn,build,mood,ep:{lamps,flats,noRing:true},quest,people:residents.concat(M?.people||[])});
D.add({key,land:'ptValley',hero:'요셉',title,dayLabel:f=>f.seen?'페트라 · IF':'낯선 협곡',kit:()=>({}),target:()=>null,
  exitLabel:'협곡 밖으로',backTo:'물길을 거슬러 돌아갈까요?',
  onEnter(f){g.S().time=18.42;document.body.dataset.siq=f.seen?'0':'1';},
  onReturn(s,f,summary){
    delete document.body.dataset.siq;
    if(f.seen)s.flags.foundPetra=1;
    if(f.done&&!summary.rewarded){summary.rewarded=1;g.insight?.(2,title);}
  }});
})(window.G);
