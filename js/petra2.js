/* 물의 기억 · 더 깊은 도시 (petra2.js · petra.js 앞)
   · 절벽 계단과 하늘 승강장 두 곳: 걸어 올라가 도시를 내려다보고, 하늘배를 타고 건너편으로 간다.
   · 숨은 물방: 협곡의 바위 틈 안, 기둥이 늘어선 어두운 저수조. 진흙 돛단배를 띄우면 물길에 불이 든다.
   · 하늘 종과 돌 화분: 한 일이 도시에 남는다.
   API: G.PetraMore.build · dyn · flats · ctx · tick · mood · reveal · people */
(function(G){
'use strict';
const g=G.Game,U=G.UI;if(!g||!G.DLC)return;
const F=()=>G.DLC.st('petra'),P=()=>g.P,{sin,cos,PI,hypot,abs,min,max}=Math,tau=PI*2;
const SX=45.9,V0=11.5,V1=-13.5,TOP=19.6,N=42,PZ=-17.2;
const hall=[30,52],HW=11,HD=13,slit=[-6.2,63],boatAt=[30,52];
const sand=0xcb8062,gold=0xf6bd76,black=0x223447,rockC=0x8a4640,blue=0x52e8e3;
const now=()=>performance.now()/1000;
const sm=(a,b,t)=>{t=max(0,min(1,(t-a)/(b-a)));return t*t*(3-2*t);};
let ride=null,wave=-99,grow=-99,sail=-99,m=null;
const M=G.PetraMore={riding:()=>!!ride,inHall:()=>{const p=P();return abs(p.x-hall[0])<HW+1&&abs(p.z-hall[1])<HD+1;}};
const rail=x=>[x,28.86-.0067*x*x+.3,-31+.008*x*x];
const lights=[];
for(const s of [-1,1])for(let j=0;j<3;j++)lights.push([s*(19.35+9.12*j),8.3+(j===1?4.4:0),-28.2+j*.94]);
for(const s of [-1,1])for(let j=0;j<3;j++)lights.push([s*(6.78+2.83*j),15.4,-25]);

// ---- 계단과 승강장
function station(B,s,H){
  const {box,col,colR}=B,base=s<0?4.3:2.8,x=s*SX,run=(V0-V1)/N,rise=(TOP-base)/N;
  for(let i=0;i<N;i++){
    const z=V0-(i+.5)*run,y=base+(i+1)*rise,low=i<12?base-1.2:max(base-1.2,base+(6*Math.floor(i/6)+1)*rise-4.6);
    box(5.2,y-low,run+.02,x,(y+low)/2,z,i%7===3?0xb66a51:0xc07a5c,{j:.05});
    box(5.3,.07,.12,x,y-.02,z+run/2-.03,0xe8ad83);
  }
  B.W.addStair({x,z:0,y:0,u0:-2.6,u1:2.6,va:V1-.5,vb:V0+.25,v0:V0,y0:base,v1:V1,y1:TOP,n:N,npc:true});
  // carved buttresses carry the flight; between them the rock stays open
  for(let k=0;k<4;k++){const z=V0-5.5-k*5.6,y=base+(V0-z)/run*rise-5;if(y>base)box(4.6,y-base+1,1.5,x,(y+base)/2-.1,z,0xa85e4e);}
  for(let q=2;q<7;q++){const a=V0-6*q*run,y1=base+(6*q+1)*rise;B.col(x,a-3*run,5.2,6*run,max(-1,y1-4.6),y1-.9,true);}B.col(x,V0-6*run-1.2,5.2,9*run,-1,base+1.6*1,true);
  const inX=s*(SX-2.6);
  for(let k=0;k<14;k++){
    const z=V0-(k+.5)*(V0-V1)/14,y=base+(V0-z)/run*rise,w=(V0-V1)/14;
    box(.3,.95,w+.05,inX,y+.42,z,0xb0634d,{rx:Math.atan(rise/run)*0});
    box(.4,.1,w+.06,inX,y+.92,z,k%3?0xf2b57e:blue);
    col(inX,z,.3,w,y-1.4,y+1.5,false);
  }
  const px=s*43.95;
  box(9.1,.5,7.4,px,TOP-.25,PZ,0xd89268);
  for(let k=0;k<5;k++)box(1.7,.03,7.1,px-3.6+k*1.8,TOP+.005,PZ,k%2?0xe7a67b:0xc98360);
  box(9.3,.34,7.6,px,TOP-.66,PZ,gold);
  col(px,PZ,9.1,7.4,TOP-.9,TOP,false);
  box(4.5,TOP-.8,7.2,s*46.3,(TOP-.8)/2,PZ,0x9c5347);col(s*46.3,PZ,4.5,7.2,-1,TOP-1,true);
  for(let k=0;k<9;k++)box(4.62,.12,7.3,s*46.3,2+k*1.95,PZ,k%3?0xb96654:gold);
  const c0=s<0?base+5:base;H.column(B,s*40.3,c0,-20.2,TOP-1-c0,.4);if(s>0)colR(s*40.3,-20.2,.5,TOP-1);
  // parapets: back, front, and the city side with a golden bar where the boat docks
  const wall=(a,b,w,d,hh=1)=>{box(w,hh,d,a,TOP+hh/2,b,0xb0634d);box(w+.1,.1,d+.1,a,TOP+hh,b,0xf2b57e);col(a,b,w,d,TOP-.2,TOP+1.5,false);};
  wall(px,-20.75,9.1,.3);wall(s*41.3,-13.65,3.9,.3);
  wall(s*39.55,-20.1,.3,1.3);wall(s*39.55,-15.3,.3,3.4);
  box(.09,.09,2.5,s*39.55,TOP+.92,-18.2,gold);col(s*39.55,-18.2,.3,2.6,TOP-.2,TOP+1.5,false);
  // a light roof on four thin posts
  for(const a of [40.4,47.6])for(const b of [-20.3,-17.2])B.cyl(.07,.1,3.1,8,s*a,TOP+1.55,b,gold);
  box(8.3,.12,4,px,TOP+3.15,-18.75,0x397982);box(8.5,.06,4.2,px,TOP+3.23,-18.75,gold);
  box(1.9,.42,.6,s*44.2,TOP+.21,-20.2,0xe0a070);B.col(s*44.2,-20.2,1.9,.6,TOP-.1,TOP+.42);
  if(s<0){
    for(const k of [-.55,.55])B.cyl(.06,.08,2.3,8,-46.6+k,TOP+1.15,-16.2,0x60372e);
    box(1.4,.1,.12,-46.6,TOP+2.3,-16.2,0x60372e);colR(-46.6,-16.2,.5,TOP+2.3);
  }else{
    for(const k of [0,1,2]){B.cyl(.5,.36,.56,12,45.1+k*1.1,TOP+.28,-15+.1*k,k%2?0xb87859:0xcf8a62);B.cyl(.43,.43,.03,12,45.1+k*1.1,TOP+.57,-15+.1*k,0x4a3326);colR(45.1+k*1.1,-15,.52,TOP+.6);}
  }
}
// ---- 숨은 물방
function cistern(B,H){
  const {box,col,colR}=B,[x,z]=hall,Y=8.6;
  for(const s of [-1,1]){
    for(let k=0;k<7;k++)box(1.4,1.3,HD*2+2,x+s*(HW+.6),.5+k*1.24,z,k%2?0x6e3f43:0x7c484a,{j:.07});
    for(let k=0;k<7;k++)box(HW*2+2,1.3,1.4,x,.5+k*1.24,z+s*(HD+.6),k%2?0x7c484a:0x6a3b41,{j:.07});
    col(x+s*(HW+.7),z,1.4,HD*2+3,-2,Y+2,true);col(x,z+s*(HD+.7),HW*2+3,1.4,-2,Y+2,true);
    box(HW-1.7+.6,1,HD*2+2,x+s*(1.7+(HW-1.1)/2),Y+.5,z,0x5d343c);
    box(3.6,1,HD-.7,x,Y+.5,z+s*(1.7+(HD-.7)/2),0x5d343c);
  }
  for(let k=0;k<12;k++){const a=k*tau/12;box(1.05,1.2,.4,x+sin(a)*1.95,Y+.4,z+cos(a)*1.95,0xb06a55,{ry:a});}
  for(const s of [-1,1])for(let k=0;k<5;k++){
    const X=x+s*5.4,Z=z-10+k*5;H.column(B,X,0,Z,Y-.9,.46);colR(X,Z,.58,Y);
    box(.5,.5,5,X,Y-.25,Z,0x8d5349);if(k<5)box(6,.5,.5,x+s*8.3,Y-.25,Z,0x8d5349);
  }
  // the dry walk round the water, and the round stone under the opening
  box(3.1,.24,HD*2,x-HW+1.55,.0,z,0xa0604f);box(3.1,.24,HD*2,x+HW-1.55,.0,z,0xa0604f);box(HW*2,.24,2.2,x,.0,z+HD-1.1,0xa0604f);
  B.cyl(1.25,1.5,.34,20,x,.1,z,0xb9735d);B.cyl(1.0,1.0,.05,20,x,.28,z,gold);
  col(x,z,1.5,1.5,-1,.28);
  B.cyl(.3,.4,.66,12,x,.6,z,0xcf8a62);colR(x,z,.42,1.2);
  for(let k=0;k<11;k++)box(1.2,.05,.34,x,.11,z+2+k*.86,k%2?0xc98360:0xb36c55);
  for(let j=0;j<12;j++)box(.05,.5+.1*(j%3),.06,x-3+j*.5,1.6+.2*sin(j),z-HD+.02,0xe9a87c);
  box(1.5,1.3,.3,x,.65,z-HD+.05,black);
  // the crack in the gorge
  box(.34,3.3,1.05,-6.55,1.9,slit[1],0x1a1f33,{rz:.05});
  for(const s of [-1,1])box(.7,3.9,.5,-6.5,1.9,slit[1]+s*.72,0x9a4f45,{rx:s*.07,j:.1});
}
M.build=(B,H)=>{for(const s of [-1,1])station(B,s,H);cistern(B,H);};

// ---- 움직이는 것
const prop=(id,f,o={})=>{const b=new G.GB(id);f(b);return Object.assign({mesh:G.R.mesh(b),m:G.m4(),outline:false,shadow:false},o);};
function make(){
  m={};
  m.car=prop(701,b=>{
    b.sph(1,20,8,{at:[0,-.3,0],s:[2.5,.42,1.1],c:0xf0c896});b.box(4,.1,1.7,{at:[0,.17,0],c:0x8d5349});
    for(const s of [-1,1]){b.box(4.1,.5,.09,{at:[0,.45,s*.9],c:0xb0634d});b.box(4.2,.07,.13,{at:[0,.73,s*.9],c:0x69f5ef});
      b.box(.09,.5,1.8,{at:[s*2.05,.45,0],c:0xb0634d});b.cyl(.05,.05,2.1,8,{at:[s*1.9,1.4,0],c:gold});}
    b.box(4.1,.06,1.5,{at:[0,2.45,0],c:0x397982});
  },{outline:true});
  m.bell=prop(702,b=>{b.lathe([[.02,.62],[.16,.6],[.24,.45],[.29,.2],[.4,0],[.35,0],[.22,.3]],16,{c:0x7be3df,ds:true});b.sph(.08,8,6,{at:[0,.03,0],c:gold});b.cyl(.02,.02,.3,6,{at:[0,.74,0],c:0x60372e});},{emis:[.03,.13,.14],outline:true});
  const boat=b=>{b.sph(.3,12,6,{at:[0,.05,0],s:[.55,.42,1.25],c:0xb5694c});b.box(.2,.03,.5,{at:[0,.15,0],c:0x6b3b2e});b.cyl(.014,.018,.62,6,{at:[0,.42,.02],c:0x60372e});b.surf((u,v)=>[(.07*sin(PI*v)),.2+.5*v,.02+.3*u*(1-v)],3,5,{ds:true,c:0xf6e2c0});};
  m.boat=prop(703,boat,{outline:true});
  m.water=prop(704,b=>b.box(HW*2-6,.03,HD*2-2.2,{c:0x1d6a78}),{emis:[.005,.05,.07]});
  m.lines=Array.from({length:6},(_,k)=>prop(705+k,b=>{for(const s of [-1,1]){b.box(.22,.02,3.5,{at:[s*3.9,0,0],c:blue});b.cyl(.64,.64,.22,16,{at:[s*5.4,.5,-1],c:blue});}},{emis:[0,0,0]}));
  m.flowers=prop(715,b=>{
    let q=7;const r=()=>(q=q*16807%2147483647)/2147483647;
    for(const s of [-1,1])for(let j=0;j<3;j++)for(let k=0;k<26;k++){
      const x=s*(19.35+9.12*j)+(r()-.5)*8.4,y=6.25+(j===1?4.4:0),z=-27.3+j*.94,h=r();
      b.sph(.2+.15*h,6,4,{at:[x,y-h*1.5,z+.1*r()],s:[1,.8+h,.6],c:[0xf06a5a,0xffc257,0xf7efe0,0xd05a92][k%4],j:.1});}
    for(let k=0;k<3;k++)for(let i=0;i<7;i++){const a=i*tau/7;b.sph(.13,6,4,{at:[45.1+k*1.1+cos(a)*.24,TOP+.75+.1*r(),-15+sin(a)*.24],c:[0xf06a5a,0xffc257,0xf7efe0][(i+k)%3]});}
  });
}
let afloat=false; // the clay boat has left its stand and lies on the water before his hands
M.dyn=(list,t)=>{
  if(!m)make();
  const p=P(),f=F(),T=now(),put=(o,x,y,z,a=0,rx=0,rz=0,s=1)=>{G.m4trs(o.m,x,y,z,a,rx,rz,s,s,s);list.push(o);};
  if(M.inHall()){
    const k=sail>0?T-sail:f.boat?99:-1;
    put(m.water,hall[0],.1+.012*sin(T*1.3),hall[1]-.1);
    m.lines.forEach((o,i)=>{const v=k<0?.05:sm(i*.75+.4,i*.75+1.3,k)*(.62+.2*sin(T*1.7-i*.8));o.emis[0]=.12*v;o.emis[1]=1.7*v;o.emis[2]=1.9*v;put(o,hall[0],.13,hall[1]+9.5-i*4);});
    if(k<0)afloat?put(m.boat,hall[0]+.85,.14+.015*sin(T*3),hall[1]-1.42,2.24):put(m.boat,hall[0],.95,hall[1],.5);
    else if(k<9)put(m.boat,hall[0]+.35*sin(k*.9),.14+.02*sin(T*3),hall[1]-1.9-sm(0,8.5,k)*10.2,PI+.16*sin(k*.9),0,.06*sin(T*2.4));
    return;
  }
  if(p.z>46)return;
  const bt=T-wave;put(m.bell,-46.6,TOP+1.44,-16.2,0,bt<7?.5*sin(bt*5.2)*Math.exp(-bt*.5):.03*sin(T));
  if(ride){const [x,y,z]=ride.at;put(m.car,x,y,z,-Math.atan(.016*x),0,-Math.atan(.0134*x));}
  else for(const s of [-1,1]){const [x,y,z]=rail(s*37.1);if((ride===null)&&(f.dock||-1)===s)put(m.car,x,y,z,-Math.atan(.016*x),0,-Math.atan(.0134*x)*.25);}
  if(f.seeds){const k=sm(0,5,T-grow);G.m4trs(m.flowers.m,0,TOP*(1-k)*.02,-.5*(1-k),0,0,0,1,1,1);if(k>.02)list.push(m.flowers);}
  if(f.boat)put(m.boat,sin(T*.13)*1.6,(f.done?.67:.57)+.015*sin(T*2),-1.5+cos(T*.13)*1.6,T*.13+PI/2,0,.05*sin(T*1.9),.85);
};
M.flats=(list,t)=>{
  const h=G.Haze,p=P(),f=F(),T=now();if(!h)return;
  if(M.inHall()){
    if(f.boat)for(const s of [-1,1])for(let i=0;i<5;i++){const k=sail>0?sm(i*.9+.6,i*.9+1.6,T-sail):1;h.draw(list,'pmC'+s+i,[hall[0]+s*5.4,1.5,hall[1]+10-i*5],[hall[0]+s*5.1,.2,hall[1]+10-i*5],1.2,[.25,.85,1],.62*k,t,{});}
    h.draw(list,'pmShaft',[hall[0],9.2,hall[1]],[hall[0],.35,hall[1]],1.55,[1,.84,.6],.82,t,{});
    return;
  }
  if(p.z>30){ // light falls between the walls at each bend
    for(const [i,x,z] of [[0,3.4,77],[1,-3.6,66.5],[2,3.6,50],[3,-1.6,33]])if(abs(p.z-z)<24)h.draw(list,'pmGorge'+i,[x+1.5,17,z-1.5],[x-.3,.1,z],1.25,[1,.7,.45],.5,t,{noSource:true});
    if(abs(p.z-slit[1])<22)h.draw(list,'pmSlit',[slit[0]-.1,2.6,slit[1]],[slit[0]+.5,.9,slit[1]],.75,[.3,.9,1],.55+.15*sin(t*1.7),t,{noSpill:true});
    return;
  }
  const dt=T-wave;
  if(f.bell||dt<9)lights.forEach(([x,y,z],i)=>{const k=dt-hypot(x+46.6,y-TOP-1,z+16.2)/15,v=dt>12?.34:k<0?0:.34+.75*Math.exp(-k*1.1)*min(1,k*5);h.draw(list,'pmL'+i,[x,y+.9,z],[x,y-1.6,z],1.35,[1,.77,.4],v,t,{noSpill:true});});
};
M.mood=e=>{
  if(!M.inHall())return;
  e.sunCol=[.1,.11,.14];e.skyAmb=[.2,.27,.37];e.gndAmb=[.11,.17,.21];e.fogCol=[.05,.09,.13];e.fogDen=.016;e.skyTop=[.05,.06,.12];e.skyHor=[.12,.12,.18];e.night=.55;
};
M.tick=()=>{};

// ---- 몸으로 하는 일
const pose=(k,dur)=>{P().cpose={k,t:0,dur:dur||60,hold:true};},free=()=>{P().cpose=null;};
const stand=(x,y,z,f)=>{const p=P();p.x=x;p.z=z;p.y=p.airTop=y;p.vx=p.vy=p.vz=0;p.face=f;p.grounded=true;};
M.reveal=()=>{
  const hero=()=>{const p=P();p.x=0;p.z=22.2;p.face=PI;};
  return [
    {fn:()=>{g.teleport(0,22.2,PI);pose('standTall');},each:hero,cam:[-.75,1.05,29.2],cam2:[-.2,1.4,26],look:[0,5.6,-12],look2:[0,8.2,-16],fov:1.02,fov2:1.1,dur:4.2},
    {each:hero,cam:[.95,1.62,20.1],cam2:[.72,1.66,20.5],look:[-.02,1.62,22.2],fov:.62,dur:2.6},
    {each:hero,cam:[3.4,2.6,17.4],cam2:[7.5,17.5,13.5],look:[-2,5.5,-14],look2:[-3,13.5,-27],fov:1.02,fov2:1.16,dur:6.6,t:'페트라',ref:'어느 먼 훗날의 꿈 · IF',fadeOut:0},
    {fn:free,home:true,cam:[7,9,19],look:[0,8,-20],dur:1.5}
  ];
};
function sailAcross(s,after){ // s: the side he leaves from
  const f=F(),L=13.5,k0=s*37.1;let t0=null;ride={at:rail(k0)};
  const go=base=>t=>{const u=sm(0,1,(base+t)/L),x=k0*(1-2*u);ride.at=rail(x);const [a,b,c]=ride.at;stand(a+(s*.5),b+.22,c,s<0?PI/2-.5:-PI/2+.5);};
  const at=(ox,oy,oz)=>()=>[ride.at[0]+ox,ride.at[1]+oy,ride.at[2]+oz];
  const end=()=>{ride=null;f.dock=-s;free();g.teleport(-s*41.4,-17.6,s<0?PI/2:-PI/2);const p=P();p.y=p.airTop=TOP;g.CAM.yaw=Math.atan2(s*41,-17.6-4)+0;after&&after();};
  G.Cine.play([
    {fn:()=>pose('standTall'),each:go(0),cam:[s*43.5,TOP+2.5,-13.9],cam2:[s*42.4,TOP+2.9,-14.4],look:at(-s*1.5,.8,0),fov:.95,dur:3.6},
    {each:go(3.6),cam:at(-s*5.2,1.7,3.4),cam2:at(-s*4.6,2.1,4.4),look:at(0,1,0),fov:.9,dur:3.3},
    {each:go(6.9),cam:at(s*6,3.7,-1.7),cam2:at(s*6.6,4.3,-2.2),look:at(-s*6,-3,4.2),fov:1.14,dur:4.1},
    {each:go(11),cam:[-s*41.2,TOP+1.7,-14.4],cam2:[-s*41.8,TOP+1.8,-14.9],look:at(0,.9,0),fov:.95,dur:2.7}
  ],end);
}
M.ctx=(add,f,save)=>{
  if(ride)return;
  const p=P();
  if(M.inHall()){
    add([hall[0],hall[1]+HD-.8],2,'pmOut','바위 틈으로 나가기',()=>squeeze(slit[0]+1.3,slit[1],PI/2));
    if(!f.boat)add(hall,2.3,'pmBoat','진흙 돛단배를 물에 놓기',()=>launch(save));
    return;
  }
  add(slit,3.2,'pmIn','물소리 나는 바위 틈으로 들어가기',()=>squeeze(hall[0],hall[1]+HD-1.5,PI));
  if(p.y<TOP-.6||!f.seen)return;
  const s=p.x<0?-1:1;
  add([s*40.4,-18.1],2.1,'pmRide','하늘배 타고 건너편으로',()=>{f.dock=s;sailAcross(s,save);});
  add([-46.6,-16.2],2,'pmBell','하늘 종 울리기',()=>ring(save));
  if(!f.seeds)add([46.2,-15],2,'pmSeed','돌 화분의 씨앗을 바람에 날리기',()=>sow(save));
};
function squeeze(x,z,a){
  const p=P();p.cpose={k:'squat',t:0,dur:1.2,hold:true};G.Audio?.sfx?.('whoosh',{vol:.4,pitch:.4});
  U.fade(()=>{p.cpose=null;g.teleport(x,z,a);g.CAM.yaw=a+PI;g.CAM.pitch=.12;},()=>{U.quest?.();});
}
function launch(save){
  const [x,z]=hall,f=F();
  G.Cine.play([
    {fn:()=>{afloat=true;g.teleport(x+.75,z-.9,PI+.3);pose('kneelRest');},cam:[x+2.9,1.25,z-3.3],cam2:[x+2.5,1.05,z-3.6],look:[x+.45,.5,z-1.35],fov:.9,dur:2.2},
    {fn:()=>{sail=now();f.boat=1;G.Audio?.sfx?.('splash',{vol:.4,pitch:1.3});},cam:[x+1.6,.75,z+1],cam2:[x+1.2,1.5,z-.6],look:[x,.3,z-4],look2:[x,.6,z-9],fov:.84,dur:4.6},
    {fn:()=>pose('standTall'),cam:[x+.3,3.4,z+9.5],cam2:[x-.2,4.8,z+11.2],look:[x,2,z-4],look2:[x,2.4,z-6],fov:1.05,dur:4.6,t:'오늘 만든 배를 물에 놓아요. 어느 날 받을 친구에게.',ref:'벽에 남은 작은 글씨'}
  ],()=>{afloat=false;free();save();});
}
function ring(save){
  const f=F();
  G.Cine.play([
    {fn:()=>{g.teleport(-45.7,-15.6,-2.1);P().y=P().airTop=TOP;pose('standTall');wave=now()+.3;G.Audio?.sfx?.('bell',{vol:.7,pitch:.7});},cam:[-44.2,TOP+1.9,-13.9],look:[-46.5,TOP+1.5,-16.1],fov:.8,dur:2},
    {cam:[-41.5,TOP+3.6,-12.6],cam2:[-39.5,TOP+4.6,-11.6],look:[-10,11,-27],look2:[6,12,-27],fov:1.14,dur:6}
  ],()=>{free();f.bell=(f.bell|0)+1;save();});
}
function sow(save){
  const f=F();let s=0;
  G.Cine.play([
    {fn:()=>{g.teleport(45.6,-16.2,.3);P().y=P().airTop=TOP;pose('gather',2.2);},cam:[43.4,TOP+1.8,-13.9],look:[45.6,TOP+.8,-15.4],fov:.82,dur:2.3},
    {fn:()=>{g.teleport(41.2,-16.4,-PI/2);P().y=P().airTop=TOP;pose('standTall');},each:t=>{if(t>.3&&t<2.2&&s<t){s=t+.14;G.FX?.burst?.(39.2,TOP+1.5,-16.4,7,{c:[1,.85,.5],sp:3,up:1,size:.12,a:.9,g:1.2,life:2.4});}},cam:[43.4,TOP+2.5,-18.6],cam2:[42.9,TOP+2.7,-18.4],look:[35,TOP-1,-17],fov:.95,dur:3},
    {fn:()=>{f.seeds=1;grow=now()+.4;},cam:[20,8.6,-14],cam2:[24,11.5,-12],look:[27,8.6,-30],look2:[30,9,-30],fov:1,dur:5.4}
  ],()=>{free();save();});
}
// ---- 돌아온 사람들 (첫 물이 흐른 뒤)
const late=()=>!!F().done;
M.people=[
  {id:'pmChild',name:'돛단배를 보는 아이',x:-3.55,z:.55,face:2.1,act:'squat',look:{skin:0xc08c6e,hair:0x342333,top:0xe8ad5d,trim:blue,kid:true,hairStyle:'curly',noPouch:true}},
  {id:'pmOld',name:'물소리를 듣는 노인',x:-28.6,z:10.8,face:PI,act:'sitg',look:{skin:0xb58062,hair:0xd8d0c8,top:0x6b5a78,trim:gold,long:true,beard:'long',beardCol:0xd8d0c8}},
  {id:'pmGard',name:'꽃을 돌보는 사람',x:44.1,z:-15.9,face:1,act:'gather',look:{skin:0xc08c6e,hair:0x2b2030,top:0x4f7d62,trim:gold,long:true},show:()=>!!F().seeds&&late()}
].map(d=>Object.assign({noTag:true,noTalk:true,show:late},d));
})(window.G);
