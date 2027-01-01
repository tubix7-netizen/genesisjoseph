/* 잃은 양의 방울 · 애굽의 선택 의뢰. 실존 무덤과 구조가 다른 창작 공간. */
(function(G) {
'use strict';
const g=G.Game, D=G.DLC, E=G.EP.joseph, X=G.DLCEP, U=G.UI;
if (!E || !D || !X) return;
const key='lantern', task='pyrBell', title='먼지 속의 방울', giver='pyrTraveller';
const S=()=>g.S(), P=()=>g.P, F=()=>D.st(key), q=s=>s.side?.act?.[task];
// The drop reaches a lower fork, followed by an ascending corbelled passage.
const rise=z=>Math.max(0,Math.min(1.12,(z-15.8)*.16))+Math.max(0,Math.min(1.28,(5.8-z)*.224));
const door={x:-181.4,z:-175}, road=[-181.2,-134.6];
const returned=s=>!!s.flags.bellHome;
const open=s=>s.step==='j_end'||!!q(s);
const clothed={skin:0xb27755,top:0x957053,trim:0xdd9e53,mantle:0x4b7e7e,headwear:'turban',clothCol:0xd3ac76,hair:0x46271b,beard:'short',long:true};
const sick={skin:0xb98565,top:0xd6c7a4,trim:0x82989a,mantle:0xb8a889,headwear:'turban',clothCol:0xfcf1d4,bandCol:0x958260,hair:0x46271b,beard:'short',long:true,build:.82};
const sheep=(id,x,z,show)=>({id,name:'방울 달린 양',animal:'sheep',x,z,face:1.5,scale:.88,noTag:true,noTalk:true,noBond:true,show});
const home=s=>returned(s)&&!!q(s);
E.npcs.push({id:giver,name:'길손 네리',look:clothed,x:road[0],z:road[1],face:1.45,noBond:true,show:open,chat:s=>returned(s)?['방울 소리만 들려도 웃음이 납니다.']:['해가 지기 전에 무리로 돌아가야 하는데…']},
  {id:'pyrSaved',name:'석공 아멘',look:sick,x:road[0]-1.5,z:road[1]-.9,face:1.1,noBond:true,noTalk:true,show:home},
  sheep('pyrHomeLamb',road[0]-.5,road[1]+1.55,home));
E.quests[task]={
  giver,title,hidden:true,when:s=>open(s)&&!returned(s),desc:'피라미드 일꾼 마을 서쪽 길에서 네리가 양 한 마리를 찾고 있다.',
  offer:['제 양 한 마리가 돌을 나르는 수레에 놀라 달아났습니다. 목에 작은 방울을 달았는데…',
    '큰 피라미드 동쪽, 기둥이 무너진 문 안에서 방울 소리를 들었어요. 지도에 표시해 드릴게요. 찾아 주시겠습니까?'],
  start:s=>{s.flags.bellAsked=1;g.save(true);},
  loc:door,prog:'채석장을 지나 북쪽으로 가면 큰 피라미드 옆에 무너진 문이 있어요. 입구에 양털이 걸렸습니다.',
  obj:[{t:'피라미드 동쪽 문에서 방울 달린 양 찾기',ok:returned}],
  done:['제 양이 맞아요! 이 사람은… 돌을 다듬는 아멘이잖아요. 며칠째 집에도 돌아오지 못했다던데.',
    {n:'석공 아멘',t:'눈을 뜨니 그 작은 양이 제 소매를 당기고 있었습니다.'},
    '이제 제가 돌보겠습니다. 두 생명을 데려와 주셨군요.'],
  reward:{silver:12,insight:1}
};
E.places.push({n:'피라미드 동쪽 문',x:door.x,z:door.z,when:s=>!!q(s)&&!returned(s)});
g.CTX.push(s=>{
  if(g.EP()!==E || !q(s) || returned(s) || P().act || P().ride || U.busy() || g.cineOn)return;
  const d=Math.hypot(P().x-door.x,P().z-door.z);
  if(d<3.45)return [{...door,y:1.36,d:-1,story:true,noMagnet:true,key:'pyrInto',
    label:s.flags.dlcSt?.[key]?.ch?'구조하러 돌아가기':'양털이 걸린 틈으로 들어가기', use:()=>D.enter(key)}];
});
const buildWorld=E.build;
E.build=function(W) {
  buildWorld.apply(this,arguments);
  const x=-183.36,z=door.z,y=W.heightAt(x,z),a=W.gb(x,z);
  const box=(dx,dy,dz,w,h,d,c,ry=0)=>a.box(w,h,d,{at:[x+dx,y+dy,z+dz],c,j:.023,ry});
  box(.14,1.35,0,.18,3.4,2.46,0x201c20);
  for(const side of [-1,1]){
    for(let i=0;i<5;i++)box(-.35, .28+i*.63,side*1.5,2.1,.61,.85,i%2?0xc79763:0xd7ad76);
    W.addCol({x,z:z+side*1.5,w:1.66,d:.74,y0:y-1,y1:y+3.1});
    box(.75,1.63,side*1.5,.04,2.76,.19,0x536569);
    for(let i=0;i<5;i++)box(.78,.58+i*.48,side*1.5,.05,.09,.27,0xe0b672);
  }
  box(-.6,3.12,0,3.1,.51,4.54,0xc49260);
  box(-.7,3.49,0,3.14,.24,4.96,0xe6bc7b);
  W.addCol({x:x+.05,z,w:.36,d:2.46,y0:y-1,y1:y+3.32});
  for(let i=0;i<9;i++)a.sph(.12,7,5,{at:[x+.92+.4*Math.sin(i),y+.13+i*.085,z+1.08+.08*Math.cos(i)],c:0xf8edd5,j:.18});
};
const ewe='bellSheep', man='bellMan', doorZ=6.2;
const rescue=()=>g.npc(man), lamb=()=>g.npc(ewe);
const levels=['갈림길에서 흰 양털 따라가기','양이 멈춰 선 돌방 살피기','숨이 가쁜 석공 부축하기','양과 석공을 데리고 햇빛 쪽으로'];
const step=(n)=>{F().ch=n;U.quest();g.save(true);};
const near=(p,x,z,r)=>p&&Math.hypot(p.x-x,p.z-z)<r;
const target=f=>f.ch===3?[0,22.5]:f.ch===0||!f.ch?[-2.35,10.7]:[0,-9.65];
function eye(C,p,dt,snap) {
  const yaw=C.yaw,pitch=Math.max(-.73,Math.min(.96,C.pitch)),cp=Math.cos(pitch);
  const sway=Math.min(1,p.spd*.4)*.014*Math.sin(p.phase*2||0);
  C.x=p.x; C.z=p.z; C.y=p.y+1.53+sway;
  C.lx=C.tx=C.x-Math.sin(yaw)*cp*4;C.ly=C.ty=C.y-Math.sin(pitch)*4;C.lz=C.tz=C.z-Math.cos(yaw)*cp*4;
  C.fov=U.W<U.H ? 1.32 : 1.08;
}
const sockets=[[1.6,17.6],[-5.52,11.5],[1.76,4.2],[-5.8,-4.9],[5.8,-4.9],[0,-12.42]];
function lamps(push,c,t){
  const p=P(), k=F().ch||0;
  const v=1+.024*Math.sin(t*4.3)+.018*Math.sin(t*11.7);
  c.set([.964,.65,.357]);
  push(p.x,p.y+1.56,p.z,(k>=2?10.45:8.8)*v);
  if(k>=2)push(0,2.95,-8,6.3*v);
  const a=sockets.slice().sort((a,b)=>Math.hypot(p.x-a[0],p.z-a[1])-Math.hypot(p.x-b[0],p.z-b[1]));
  for(const [x,z] of a)push(x,rise(z)+1.81,z,8.55*v);
}
function mood(e) {
  e.skyTop=e.skyHor=[.007,.009,.017]; e.fogCol=[.007,.011,.019];
  e.skyAmb=[.151,.165,.239]; e.gndAmb=[.095,.087,.119]; e.sunCol=[.024,.021,.034];
  e.night=1;e.fogDen=.044;e.cloudCol=[0,0,0];
}
let slab,doorLift=0;
function build(B) {
  const {box,cyl,sph,col,rng,W}=B;
  const sandstone=[0xae8862,0x967962,0xba9566,0x947154,0xa18a6c],gold=0xcea35d,ink=0x1c3440;
  function wall(x,z,w,d,h=5.5){
    col(x,z,w,d,-.5,h,true);
    const horizontal=w>d, length=horizontal?w:d;
    box(w,h,d,x,h*.5,z,0x504035);
    for(let y=.33;y<h;y+=.65){
      let a=-length*.5;
      while(a<length*.5-.001){
        const l=Math.min(length*.5-a,.92+rng()*1.35),o=a+l*.5;
        box(horizontal?l-.018:w+.084,.631,horizontal?d+.084:l-.018,x+(horizontal?o:0),y,z+(horizontal?0:o),sandstone[Math.floor(rng()*5)],{j:.026});
        a+=l;
      }
    }
    for(const [y,c,h2] of [[.29,ink,.21],[.45,gold,.07],[2.7,ink,.26],[2.91,gold,.086],[3.18,0x7b402d,.21]])
      box(w+.118,h2,d+.12,x,y,z,c);
    for(let a=-length*.5+.24;a<length*.5;a+=.44)
      box(horizontal?.18:w+.14,.16,horizontal?d+.14:.18,x+(horizontal?a:0),2.7,z+(horizontal?0:a),rng()>.5?gold:0x5a8684);
  }
  wall(0,25,19,1);wall(0,-14,19,1);
  // A broken pier splits the descent. The western track has fur, the
  // eastern one holds the lamp the mason dropped. Both join at the gate.
  wall(0,12.42,3.65,1.13,3.8);
  for(const x of [-1.28,0,1.28]){
    box(.27,1.8,.07,x,1.47,13.06,ink);
    for(let i=0;i<5;i++)box(.174,.158,.082,x,.79+i*.335,13.09,gold,{rz:.785});
  }
  for(let i=0;i<2;i++)for(const side of [-1,1])
    box(2.2,.39,1.27,side*1.02,3.78+i*.38,12.4,sandstone[i],{rz:-side*.31});
  box(.45,.07,.29,3.85,.125,11.3,0xb67643,{ry:-.4});
  sph(.12,3.7,.216,11.25,0x3a2731);
  for(let i=0;i<14;i++)sph(.075,3.6+.65*Math.sin(i),.09,11+.7*Math.cos(i),0xb37554,{s:[1,.5,1],j:.2});
  // The surface is visible from inside. Narrow slits scatter daylight.
  for (let i=0;i<6;i++)box(.373,2.51,.09,(i-2.5)*.368,2.39,24.39,0xffefd2);
  for(const x of [-1.25,1.25])box(.28,3.09,.4,x,2.5,24.37,0xb88c52);
  for(let i=0;i<8;i++)for(const side of [-1,1])
    box(1.32,.295,5.92,side*(2.54-i*.193),2.9+i*.28,4.23,0xc7a375);
  // Seven set-backs leave a narrow strip of roof over the central gallery.
  for(let i=0;i<7;i++)for(const side of [-1,1])
    box(3.1,.29,14.9,side*(7.5-i*.34),3.52+i*.26,-6,0xbe9661);
  for(const side of [-1,1]){
    wall(9.3*side,5.5,1,39);
    for(const [z,len,x] of [[20,9,2.55],[11.5,8.5,6.5],[4,5,2.55]])wall(side*x,z,.88,len);
    for(const [z,x] of [[15.8,5.52],[7.3,5.52],[1.6,5.52]])wall(side*x,z,6.96,.74);
  }
  box(19,.54,40,0,4.94,5.5,0x5d4838);
  for(let z=-13;z<25;z+=1.52)box(18.8,.27,1.5,0,4.55,z,0x947051);
  for(let z=-13;z<25;z+=1.54)for(let x=-8;x<=8;x+=1.6)
    box(1.58,.082,1.52,x,.006+rise(z),z,0x86684b+Math.floor(rng()*13)*0x010101,
        {rx:-Math.atan((rise(z+.76)-rise(z-.76))/1.52)});
  for(const side of [-1,1])for(const z of [-2,-7,-11.5]){
    const x=side*4.8;
    B.colR(x,z,.78,4.5);
    cyl(.56,.66,4.6,16,x,2.3,z,0xb89969);
    for(let i=0;i<15;i++)cyl(.043,.064,3.42,6,x+Math.sin(i*6.283/15)*.585,2.1,z+Math.cos(i*6.283/15)*.585,0xc39862);
    for(const [y,r,c,h] of [[.13,.96,ink,.28],[.38,.74,gold,.17],[1.02,.72,ink,.32],[1.24,.685,gold,.1],[3.4,.655,gold,.12],[3.63,.67,ink,.28],[3.84,.68,gold,.09],[4.2,.97,0x548084,.67]])
      cyl(r,r*.99,h,16,x,y,z,c);
  }
  for(const [x,z] of sockets){
    const h=rise(z);cyl(.23,.088,.27,9,x,h+1.5,z,0x795136);cyl(.27,.23,.071,10,x,h+1.66,z,gold);
    cyl(.042,.06,1.55,8,x,h+.78,z,0x443632);
    sph(.112,x,h+1.8,z,0xffc052,{s:[.85,1.62,.85]});
  }
  for(let i=0;i<85;i++){
    const z=-12+rng()*35,x=(rng()<.5?1:-1)*(1.66+rng()*.33);
    sph(.05+rng()*.135,x,.054+rise(z),z,sandstone[i%4],{s:[1.35,.75,1],j:.25});
  }
  // Flakes of fleece, then a strand pulled from the workman's bandages.
  for(let i=0;i<10;i++)for(let k=0;k<4;k++)sph(.066,i<6?-.1*i:-.85*(i-5),.11+rise(21-i*1.03),21-i*1.03+rng()*.19,0xfff0ce,{s:[1,.44,1.4],j:.22});
  for(let i=0;i<12;i++)box(.115,.02,.82,.9+.15*Math.sin(i),1.367,-.54-i*.75,0xe6cda1,{ry:-.19*Math.cos(i)});
  for(const side of [-1,1])for(let j=0;j<5;j++){
    const x=side*(2.1+j*1.26);
    cyl(.24,.34,.73,12,x,1.71,-12.9,0x9d5941);cyl(.29,.26,.1,12,x,2.12,-12.9,gold);
    cyl(.18,.31,.21,12,x,2.27,-12.9,0x376474);
  }
  // The gate stops movement until the trapped sheep pulls its bell rope free.
  slab=W.addCol({x:0,z:doorZ,w:4.3,d:.48,y0:-1,y1:4.3});
}

// Model the wrapped figure against a low block. Leave an uneven gap at
// the brow, and let the linen rise with each breath in the lamp light.
let gate,bundle,bell,twine;
function detail() {
  const b=new G.GB(421), a=new G.GB(422), l=new G.GB(423), rope=new G.GB(424);
  for(let i=0;i<8;i++)b.box(4.54,.52,.47,{at:[0,.265+i*.53,0],c:i%2?0xa18b6b:0xba9965});
  for(const x of [-1.31,1.31]){
    b.box(.31,4.28,.5,{at:[x,2.14,0],c:0x33535c});
    for(let i=0;i<10;i++)b.box(.19,.19,.53,{at:[x,.23+i*.402,0],c:0xe2b260,rz:.78});
  }
  for(let i=0;i<3;i++)b.cyl(.6-i*.18,.6-i*.18,.52+i*.03,20,{at:[0,1.85,0],rx:Math.PI/2,c:[0x453631,0xb88e52,0x19364a][i]});
  b.box(.072,1.26,.6,{at:[0,.76,0],c:0xd7b062});
  b.box(.84,.082,.61,{at:[0,1.29,0],c:0xd7b062});
  for(let i=0;i<17;i++){
    const u=i/16,rad=.215+.115*Math.sin(u*Math.PI);
    a.cyl(rad,rad*1.03,.084,15,{at:[0,.14+i*.062,-.04-u*.12],s:[1,.98,.86],rx:-.14,rz:Math.sin(i*4)*.071,c:[0xd4bd91,0xc2ac85,0xe9d7b0][i%3],j:.016});
  }
  a.sph(.187,14,12,{at:[0,1.3,-.041],s:[.86,1.13,.96],c:0x513935});
  for(let i=0;i<6;i++) {
    const y=i*.061;
    if(i===2)continue;
    a.cyl(.166,.174,.079,13,{at:[0,1.135+y,-.043],rx:.14,rz:.15*Math.cos(i),s:[1,1,1.18],c:i%2?0xe7d9b8:0xd4c098});
  }
  a.sph(.16,12,7,{at:[0,1.453,-.05],s:[1,.59,1.23],c:0xcdb791});
  for(const s of [-1,1]){
    a.sph(.15,10,8,{at:[s*.167,.235,.233],s:[.9,1.12,2.27],c:0xcaae82});
    a.sph(.096,9,7,{at:[s*.173,.142,.582],s:[1,.8,1.72],c:0x83553d});
    a.sph(.125,10,8,{at:[s*.245,.82,.011],s:[.87,2.48,.87],rz:-s*.14,c:0xe2cda7});
    a.sph(.093,9,7,{at:[s*.15,.672,.212],s:[1.92,1,1],rz:s*.17,c:0xd5bb95});
  }
  l.cyl(.04,.075,.089,10,{c:0xf4b540});l.sph(.025,7,4,{at:[0,-.049,0],c:0x995627});
  for(let i=0;i<12;i++)rope.cyl(.023,.026,.118,7,{at:[0,.123+.46*(1-i/12)**2,i*.102],rx:Math.PI*.5+.45-i*.036,c:0xdcbd79});
  return [b,a,l,rope].map(gb=>({mesh:G.R.mesh(gb),m:G.m4(),outline:true}));
}
function flats(list,state,game,t){
  if(P().z>9){
    G.Haze?.draw(list,'bellDoor',[0,3.35,24.1],[-.13,.96,20.8],1.37,[1,.83,.51],.85,t,{hot:true});
  }
  if(P().z<5)G.Haze?.draw(list,'bellBreach',[-3,4.38,-8.2],[.19,1.34,-9.7],1.42,[.49,.67,1],.36,t);
  for(let i=0;i<sockets.length;i++){
    const [x,z]=sockets[i],y=rise(z)+1.8;
    if(Math.hypot(P().x-x,P().z-z)>16)continue;
    G.Haze?.draw(list,'bellWick'+i,[x,y,z],[x,y-.13,z],.27,[1,.54,.22],.82+.11*Math.sin(i+5*t),t,{noSpill:true,still:true});
  }
}
function dyn(list,t){
  if(!gate)[gate,bundle,bell,twine]=detail();
  const f=F(), a=lamb();
  const add=(r,x,y,z,yaw=0,pitch=0,roll=0,sy=1)=>{G.m4trs(r.m,x,y,z,yaw,pitch,roll,1,sy,1);list.push(r);};
  if(doorLift<1)add(gate,0,doorLift*4.42,doorZ);
  if(!(f.ch>=2))add(bundle,0,1.318,-9.65,.05,.095,.05,1+.011*Math.sin(2.22*t));
  if(a?.vis){
    add(bell,a.x+Math.sin(a.face)*.415,a.y+.58+.014*Math.sin(t*3.1),a.z+Math.cos(a.face)*.415,a.face,0,Math.sin(t*4)*.21);
    if(!f.ch)add(twine,a.x,.022,a.z,1.29);
  }
}
const way=[[-.75,8.7],[-.68,3.2],[-.7,-2.4],[-1.3,-7.92]];
const exitWay=[[.74,-4.3],[.74,.2],[.74,7.9],[2.94,10.36],[2.94,14.12],[.74,15.03],[.74,20.65]];
function escort(n,route,index,speed,lead) {
  if(!n||!n.vis)return;
  const f=F();
  let i=f[index]||0;
  if(i>=route.length)return;
  const [x,z]=route[i];
  if(near(n,x,z,.51)){n.walk=null;f[index]=i+1;return;}
  if((lead ? P().z > n.z+4 : P().z < n.z-1.4) && !near(P(),n.x,n.z,4.6)){n.walk=null;return;}
  if(!n.walk)g.npcWalk(n.id,x,z,null,speed);
}
function tick(dt){
  const f=F(),a=lamb(),n=rescue(),k=f.ch||0;
  if(slab){
    if(k)doorLift=Math.min(1,doorLift+dt*.64);
    slab.on=doorLift<.52;
  }
  if(n)n.act=k===2?'kneelRest':null;
  if(U.busy()||g.cineOn)return;
  if(k===1||k===2)escort(a,way,'toMan',1.96,true);
  if(k===3){
    escort(a,returnSheep,'outA',2.28,false);
    escort(n,exitWay,'outN',1.84,false);
  }
  if(f.ch!==undefined && !f.done && f.ch!==0 && a)f.a=[a.x,a.z];
  if(k>=3&&n)f.patient=[n.x,n.z];
  if(P().z<16 && !f.motes){f.motes=1;G.FX?.burst(-1.5,2,11,12,{c:[.95,.8,.62],sp:.32,up:.21,size:.06,a:.55,g:.2,life:2});}
}
const returnSheep=exitWay.map(([x,z])=>[-x,z+.48]);
const both=()=>near(lamb(),-.74,21.13,1.3)&&near(rescue(),.74,20.65,1.4);
function restore(f){
  const place=(n,xy)=>{if(n && xy){n.x=xy[0];n.z=xy[1];n.walk=null;}};
  // A page closed during the last fade has not committed the return to Joseph yet.
  if(f.ch===4){f.ch=3;f.done=0;}
  const k=f.ch||0; doorLift=k?1:0;
  if(slab)slab.on=!k;
  if(k>0)place(lamb(),f.a);
  if(k>=3)place(rescue(),f.patient);
  S().time=22;g.CAM.pitch=.1;
  if(k===3 && P().z<0)g.CAM.yaw=Math.PI;
}
function discover(){
  const a=lamb();
  if(a)a.walk=null;
  U.say([{n:'요셉',t:'미라가… 움직였어? 잠깐, 천 아래로 숨이 들고 나잖아.'}],()=>{
    U.fade(()=>{step(2);const n=rescue();if(n){n.act='kneelRest';n.forceVis=true;}},()=>{
      U.say([{n:'석공 아멘',t:'열이 나서… 그늘에서 잠시 쉬려 했는데, 눈을 떠 보니 길이 보이지 않았어요.'},
        {n:'요셉',t:'이 양이 여기까지 길을 알려 줬어요. 제 어깨를 잡으세요.'}]);
    });
  });
}
function help(){
  const a=lamb(),n=rescue(),f=F();
  if(n){n.act=null;n.walk=null;n.face=0;f.patient=[n.x,n.z];}
  if(a){a.walk=null;f.a=[a.x,a.z];}
  f.outA=f.outN=0;
  // A running player may reach the mason before the lamb catches up.
  while(a && f.outA<returnSheep.length-1 && a.z>=returnSheep[f.outA][1])f.outA++;
  step(3);
}
function out(){
  if(!both()||F().ch!==3)return;
  const f=F();f.done=1;f.ch=4;
  D.leave(()=>U.say([{n:'석공 아멘',t:'아, 저기… 햇빛이군요.'},{n:'요셉',t:'마을로 가요. 길손이 기다리고 있어요.'}]));
}
const ctx=(s,x,z)=>{
  const k=F().ch||0,p=P(),found=[];
  function add(px,pz,r,key,label,use){
    if(near(p,px,pz,r))found.push({x:px,z:pz,y:1,d:-2,noMagnet:true,story:true,key,label,use});
  }
  if(!k && !F().lamp)add(3.85,11.3,2,'bellLamp','깨진 등잔 살피기',()=>{
    F().lamp=1;g.save(true);U.say([{n:'요셉',t:'심지가 아직 따뜻해. 누가 먼저 들어왔나 봐.'}]);
  });
  if(!k)add(-2.35,10.7,2.85,'bellRope','양의 발에 감긴 줄 풀기',()=>{
    if(F().ch)return;
    step(1);U.say([{n:'요셉',t:'줄이 돌문에 걸려 있었구나. 어? 밖은 이쪽인데…'}]);
  });
  if(k===1)add(0,-9.65,3.2,'bellBreath','천이 들썩이는 곳 살피기',discover);
  if(k===2)add(0,-9.65,3.2,'bellHelp','석공 부축하기',help);
  if(k===3&&both())add(0,22.8,3.3,'bellExit','함께 햇빛으로 나가기',out);
  if(k<3)add(0,24,1.9,'bellBack','입구로 잠시 돌아가기',()=>D.leave());
  return found;
};
X.make({key:'bellVault',story:key,hero:'요셉',look:E.outfits.default||E.outfits.coat,title,name:'큰 피라미드 · 동쪽 회랑',
  size:132,cell:1,area:[-9,9,-14,25],spawn:[0,21.4,Math.PI],seed:451,
  floor:(x,z)=>rise(z),ground:()=>[.29,.22,.16,0],sceneryAvoid:()=>true,
  weather:{clear:1},places:[],ctx,tick,dyn,build,mood,
  ep:{flats,noRing:true,eyeCamera:eye,lamps,walkLimit:()=>F().ch===3?1.95:2.72},
  people:[sheep(ewe,-2.35,10.7,()=>true),{id:man,name:'석공 아멘',x:0,z:-9.65,face:.06,look:sick,noTalk:true,noTag:true,noBond:true,show:()=>F().ch>=2}],
  quest:()=>[{t:levels[F().ch||0]||title,ok:false}]
});
D.add({key,land:'bellVault',hero:'요셉',title,kit:()=>({}),exitLabel:'잠시 나가기',backTo:'수색을 잠시 멈추고 밖으로 나갈까요?',
  dayLabel:()=>title,target,onEnter:restore,
  onReturn(s,f){
    if(f.done && q(s))s.flags.bellHome=1;
    if(q(s)){s.side.track=task;s.side.goal='side';}
  }});
})(window.G);
