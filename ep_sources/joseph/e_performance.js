// 창 37 · 배우, 소품, 시선이 한 박자를 공유한다. All distances are skeleton metres.
const handIK = (rig,side,x,y,z,w=1,pole) => GG.Human.reach(rig,side,'w',[x,y,z],w,pole);
const beatWindow = (t,a,b,c,d) => sst(a,b,t)*(1-sst(c,d,t));
// The whole pit sequence takes place on the same patch of ground. He
// shields his eyes, props his weight on the left arm and draws the knees in.
function pitSeat(r,p,t,up){
  const k=sst(.089,.759,p), pullL=sst(.28,.82,p), pullR=sst(.145,.635,p);
  const brace=beatWindow(p,.063,.266,.527,.819);
  const rock=Math.sin(t*.91)*.019;
  const breath=Math.sin(t*1.6)*.018;
  r.off[1]=.12+.107*k+.016*brace-r.def[B.pelvis][3];
  bset(r,B.pelvis,lerp(-Math.PI/2+.05,-.2+rock,k),-.086*brace,.08*brace);
  bset(r,B.chest,.28+breath+.215*k+.111*brace-.351*up,-.12*brace,-.097*brace);
  bset(r,B.head,.3-.14*k+.123*beatWindow(p,.04,.245,.35,.67)-.812*up,.25*(1-k)+k*Math.sin(t*.44)*.069,.05*k);
  for(const side of ['L','R']){
    const l=side==='L',sig=l?1:-1,pull=l?pullL:pullR;
    const thigh=l?B.thighL:B.thighR,shin=l?B.shinL:B.shinR;
    bset(r,thigh,l?-.4:-.3,0,l?-.32:-.38);
    bset(r,shin,l?.7:.55);
    const sole=[lerp(l?-.161:-.386,.133*sig,pull),.091+.01*Math.sin(Math.PI*pull),lerp(.874,l?.476:.535,pull)];
    GG.Human.plant(r,side,sole,sst(.006,.14,p),[lerp(-.3,.108*sig,pull),0,1]);
  }
  const H=GG.Human;
  // Hold the shielded wrist exactly where the previous pose left it, then
  // trace down the side of the cheek and over the approaching thigh.
  const drop=sst(.027,.415,p),finish=sst(.323,.749,p);
  const at=H.pointOn(r,'h',[0,1.62,.2]),on=H.pointOn(r,'c',[-.182,1.218,.214]);
  const y=lerp(at[1],on[1],drop);
  // The legs draw in at different times. Rest each wrist just above
  // the moving kneecap, letting the fingers curl down past its far edge.
  const knee=side=>H.pointOn(r,'s'+side,r.def[side==='L'?B.shinL:B.shinR].slice(2,5));
  const R=knee('R'),L=knee('L');
  handIK(r,'R',lerp(lerp(at[0],on[0],drop),R[0]-.016,finish),
    lerp(y,R[1]+.119,finish),lerp(lerp(at[2],on[2],drop),R[2]+.048,finish),1,
    [1,-.3-.461*drop+.449*finish,.2-.755*drop]);
  H.reach(r,'L','c',[.03,1.1,.2],1,[1,-.6,-.2]);
  handIK(r,'L',.301,.102,-.151,sst(.004,.242,p),[1,.126,-.84]);
  handIK(r,'L',L[0]+.024,L[1]+.116,L[2]+.042,sst(.57,.952,p),[.9,-.357,-.586]);
  r.faceE=.2+.64*sst(.025,.223,p);
}
addPose('pitRise',false,(r,p,t)=>pitSeat(r,p,t,0),true);
addPose('pitLook',false,(r,p,t)=>{
  const look=sst(0,.215,p);
  pitSeat(r,1,t,look);
  r.rot[3*B.head+1]+=.19*Math.sin(p*4.64)*look;
},true);
addPose('byFire',false,(r,p,t,st)=>{
  MP.stoolWarm(r,0,t,st);
  // Keep the ankles above the soil on the longer-legged model.
  for(const side of ['L','R'])GG.Human.plant(r,side,[(side==='L'?1:-1)*.134,.085,.444],1);
  r.rot[3*B.head+1]-=.437;
  r.rot[3*B.chest+1]-=.262;
},true);
// Both feet under him before taking his weight off the log.
addPose('riseFromFire',false,(r,p,t,st)=>{
  MP.byFire(r,0,t,st);
  const b=beatWindow(p,.026,.298,.381,.863), lift=sst(.238,.889,p);
  const slide=sst(.14,.881,p);
  r.off[1]=lerp(r.off[1],-.007,lift);
  r.off[2]=.02*(1-slide)+.071*b;
  r.rot[B.chest*3]=lerp(r.rot[B.chest*3],.02,lift)+.182*b;
  r.rot[B.pelvis*3]=.08*(1-lift)+.124*b;
  r.rot[B.head*3]=-.06-.215*b+.066*lift;
  r.rot[B.chest*3+1]*=1-sst(.046,.535,p);
  r.rot[B.head*3+1]*=1-sst(.024,.26,p);
  for(const side of ['L','R']){
    const l=side==='L', sig=l?1:-1;
    const press=beatWindow(p,.006,.271,.472,.92);
    const U=(l?B.uArmL:B.uArmR)*3,F=(l?B.fArmL:B.fArmR)*3;
    for(let j=0;j<3;j++){
      r.rot[U+j]=lerp(r.rot[U+j],j===2?-.118*sig:.01,lift);
      r.rot[F+j]=lerp(r.rot[F+j],j?0:-.192,lift);
    }
    GG.Human.plant(r,side,[.134*sig,.085,.444*(1-slide)],sst(.008,.23,p));
    GG.Human.reach(r,side,'t'+side,[.156*sig,.636,.037],press,[1,-.1,-.82]);
    const hip=r.rot[3*B.pelvis]+r.rot[3*(l?B.thighL:B.thighR)];
    r.rot[3*(l?B.footL:B.footR)]=clamp(-(hip+r.rot[3*(l?B.shinL:B.shinR)]),-.524,.494);
  }
},true);

// Keep a closed eye in the last shot by the fire even with an expression still fading.
addPose('nightRest',false,(r,p,t,st)=>{
  GG.Motion.sleepPose(r,st,t);
  r.faceE=.08;
},true);
const grainPhases=[.71,.03,.32,.87,.48,.23,.61,.14,.95,.4,.78];
function fieldHands(i,t) {
  const q=(t/(6.8+(i*5%7)*.63)+grainPhases[i])%1;
  const tuck=beatWindow(q,.08,.25,.41,.57), turn=beatWindow(q,.52,.68,.77,.98);
  const pull=beatWindow(q,.24,.33,.38,.46);
  return {tuck,turn,pull};
}
addPose('wheatTie',false,(r,p,t,st)=>{
  const i=st.rowIndex||0, k=fieldHands(i,DR.work), side=i%2?1:-1;
  const start=DR.ph===2?sst(.2+i*.052,1.6+i*.052,DR.watch):0;
  const work=1-start, lean=k.tuck*work, glimpse=k.turn*work, bind=k.pull*work;
  const breath=Math.sin(t*1.41+i)*.008, sink=.018+lean*(i%3===1?.105:.064);
  r.off[1]=-sink; r.off[2]=-.05*lean; r.off[0]=.018*side*(1-lean);
  bset(r,B.pelvis,.04+.12*lean,-.025*side*lean,.016*side);
  bset(r,B.chest,.08+lean*.23+breath,.065*side*(1-lean)+.05*bind,-side*.025);
  bset(r,B.head,.21-.09*lean-.18*glimpse-.21*start+.014*Math.sin(t),side*(.14*glimpse-.03),side*.045);
  for(const sd of ['L','R']) {
    const sign=sd==='L'?1:-1;
    GG.Human.plant(r,sd,[.134*sign,.075,.057*sign*side],1);
    const x=sign*(.108-.034*lean+.058*bind+.105*start);
    const y=.999+sign*.04-.23*lean+.025*glimpse-.079*start+breath;
    handIK(r,sd,x,y,.297+.106*lean-.214*start+sign*.03*bind,1,[.8,-.84,-.52]);
  }
},true);
// Joseph follows the stalk with his eyes first, shifts back over his heels,
// gathers with both hands and stands up again before the following shot.
addPose('liftWheat',false,(r,p,t)=>{
  const low=beatWindow(p,.075,.445,.555,.896), reach=beatWindow(p,.16,.436,.754,.985);
  const chest=beatWindow(p,.035,.407,.525,.818), close=sst(.424,.576,p), lift=sst(.54,.825,p);
  r.off[1]=-.017-.481*low; r.off[2]=-.123*low; r.off[0]=-.018*low;
  bset(r,B.pelvis,.475*low,.025*low);
  bset(r,B.chest,.055+.747*chest,-.04*chest,-.03*chest);
  bset(r,B.head,.1+.32*beatWindow(p,0,.23,.65,1)-.48*chest,.05*low);
  for(const sd of ['L','R']){
    const sign=sd==='L'?1:-1;
    GG.Human.plant(r,sd,[sign*(.108+.039*low),.076,sign*.04*low],1,[sign*.19,0,1]);
    handIK(r,sd,sign*(.195-.098*close+.016*lift),.91-.677*low+.14*lift+sign*.017,
      .102+.324*reach-.071*lift,reach,[1,-.62,-.53]);
  }
},true);
addPose('cordTie',false,(r,p,t,st)=>{
  MP.liftWheat(r,p,t,st);
  const hold=beatWindow(p,.25,.44,.58,.765), pull=sst(.466,.565,p);
  for(const sd of ['L','R']){
    const s=sd==='L'?1:-1;
    handIK(r,sd,s*(.043+pull*.144),.34+.048*pull,.516+.052*s,hold,[1,-.64,-.2]);
  }
},true);
function fieldBundle(){
  return mk('handWheat',g=>GG.Botany.bundle(g,null,false,'both',true));
}
function wheatInHands(list,n,i,s,angle,fade) {
  const a=handW(n,'L'), b=handW(n,'R');
  if (!a || !b || fade<.01 || Math.hypot(a[0]-n.x,a[2]-n.z)>2) return;
  const h=(a[1]+b[1])*.5, k=(n.scale||1)*s*fade;
  list.push({mesh:fieldBundle(),m:mat('grain'+i,(a[0]+b[0])*.5+.057*Math.sin(n.face),h-.006,
    (a[2]+b[2])*.5+.057*Math.cos(n.face),n.face,.17,angle,k,k,k)});
}
function fieldProps(list) {
  const g=Gm();
  DREAM_BRO.forEach((id,i)=>{
    const n=g.npc(id);
    if(!n || n.act!=='wheatTie' || !n.vis || !n.near)return;
    const k=DR.ph===2?1-sst(.36+i*.052,1.32+i*.052,DR.watch):1;
    wheatInHands(list,n,i,1,i%2?.24:-.27,k);
  });
  const p=P_();
  if(p.act==='liftWheat')wheatInHands(list,p,11,1.45,1.28,beatWindow(p.actT/p.actDur,.425,.56,.8,.98));
}
function wheatWatch(dt) {
  DR.work+=dt;
  if(DR.ph!==2)return;
  DR.watch+=dt;
  DREAM_BRO.forEach((id,i)=>{
    const n=Gm().npc(id);
    if(!n || n.act!=='wheatTie')return;
    if(DR.watch>=1.97+i*.052)n.act='watchSheaf';
  });
}
addPose('watchSheaf',true,(r,p,t,st)=>{
  const i=st.rowIndex||0,br=Math.sin(t*1.47+i);
  bset(r,B.chest,.04+.01*br,.024*(i%3-1));
  bset(r,B.head,.02+.015*br+.08*DR.bow,.075*Math.sin(.68*t+i),.025*(i%3-1));
  const k=beatWindow(DR.watch,1.98+i*.19,3.18+i*.19,5.36+i*.4,6.85+i*.4);
  if(i%3!==1)handIK(r,'R',-.136,1.03,.174,k*.86);
});
// Departures belong to the shot clock. Skipping cannot queue walks into the next dream.
function partWays(father) {
  let sent=0;
  return t=>{
    while(sent<BRO.length && t>.12+sent*(father ? .146 : .18)){
      const i=sent++,id=BRO[i],n=Gm().npc(id);
      if(!n)continue;
      const dir=(n.x<TELL.x?-1:1);
      walkTo(id,n.x+dir*(father?2.1:4.6)+(i%3-1)*.63,TELL.z+(father?16:14)+i%4,1.28+(i%4)*.13);
    }
  };
}

// A palm in bind space faces the torso (-s X) and the fingers hang along -Y.
// Transform an upturned palm to the elbow's local frame after solving the reach.
function turnPalm(r,side,s,k) {
  if(k<.002)return;
  const H=GG.Human, f=H.frameOf(r,B['fArm'+side]).R, h=B['hand'+side];
  const local=[-s*f[3],-f[6],s*f[0], -s*f[4],-f[7],s*f[1], -s*f[5],-f[8],s*f[2]];
  const a=H.angles(local,0,0,0);
  bset(r,h,a[0]*k,a[1]*k,a[2]*k);
}
// At the hand-off both sets of wrists arrive below the hem. The father's
// fingers clear the fabric before the son draws it against his chest.
function exchange(r,giving,t) {
  const p=clamp((P_().cpose?.t||0)/6.6,0,1);
  const offer=sst(.08,.43,p), receive=sst(.215,.455,p), release=sst(.573,.805,p);
  const hold=giving?1-release:receive;
  const reach=giving?offer*(1-release):receive*(1-sst(.615,.9,p));
  const nod=beatWindow(p,giving?.08:.17,.39,.67,.9);
  const br=.005*Math.sin(t*1.77)*(1-reach);
  bset(r,B.chest,.048+br+reach*.165,0,0);
  bset(r,B.head,.012+nod*.184+(giving?0:.22*release)+br);
  const k=giving ? 1-sst(.6,.79,p) : sst(.259,.45,p);
  for(const side of ['L','R']) {
    const sign=side==='L'?1:-1;
    const z=giving ? .252+.171*reach : .245+.18*reach;
    const y=giving ? .99+.126*reach : 1.01+.046*reach+.063*sst(.65,.93,p);
    handIK(r,side,sign*(giving?.169:.103),y+br,z,hold,[.59,-.95,-.57]);
    turnPalm(r,side,sign,k);
  }
}
addPose('giveCoat',true,(r,p,t)=>exchange(r,true,t));
addPose('takeCoat',true,(r,p,t)=>exchange(r,false,t));
// Start at the last frame of the hand-off. Feel the borders by the chest,
// look down at the new garment and let the hands fall one after the other.
addPose('wearCoat',true,(r,p,t)=>{
  const br=.005*Math.sin(t*1.77);
  bset(r,B.chest,.048+br-.039*sst(.16,.874,p),-.075*beatWindow(p,.22,.42,.63,.925));
  bset(r,B.head,.012+.22*(1-sst(.52,.927,p))+br,.115*beatWindow(p,.18,.367,.61,.832));
  for(const side of ['L','R']){
    const sign=side==='L'?1:-1;
    const a=sign>0?.051:0,brush=sst(a,.404+a,p),release=sst(.433+a,.884+a,p);
    handIK(r,side,sign*(.103+.074*brush),1.073+br+.116*brush-.171*release,
       .245-.106*brush,1-release,[.59,-.95,-.57]);
    turnPalm(r,side,sign,1-sst(.04+a,.365+a,p));
  }
});
const clothCenter=n=>{
  const a=handW(n,'L'),b=handW(n,'R');
  return a && b && [(a[0]+b[0])*.5,(a[1]+b[1])*.5,(a[2]+b[2])*.5];
};
function foldedTunic(g){
  const colors=[0x982f3b,0xbd4050,0x424d88,0x507eb4,0xd6a45c,0x745986,0xb53744,0x4e7398,0x923641];
  const curve=(v,e)=>Math.sign(v)*Math.pow(Math.abs(v),e);
  // Three continuous folds. The outer edges yield beyond the points of support.
  function fold(u,v,layer,lift=0) {
    const q=2*u-1,a=v*2*Math.PI,edge=sst(.86,1,Math.abs(q)),b=curve(Math.sin(a),.27);
    const z=(.216-.014*edge+layer*.004)*b+.006*Math.sin(4*q+layer)+.008*(1-layer);
    const x=.127*q+.004*Math.sin(18*z+layer)+.006*(layer-1)-.003*b;
    const y=.022+.037*layer-.013*Math.pow(q,4)-.035*Math.pow(b,4)
        +(.0215-.016*edge)*curve(Math.cos(a),.64)+.0028*Math.sin(17*q+7*z+layer)+lift;
    return [x,y,z];
  }
  for(let layer=0;layer<3;layer++){
    for(let j=0;j<colors.length;j++){
      g.surf((u,v)=>fold((j+u)/9,v,layer),5,24,{c:colors[j],j:.009,soft:.72});
    }
    for(const side of [0,1])g.surf((u,v)=>{
      const p=fold(side,u,layer), q=fold(side,.5-u,layer);
      return [p[0]+(side-.5)*.006*Math.sin(v*Math.PI),lerp(p[1],q[1],v),p[2]];
    },24,3,{c:colors[side*8],ds:true,soft:1});
  }
  for(const side of [1,-1]){
    for(const v0 of [.048,.063])g.surf((u,v)=>fold(u,side*(v0+.007*v),2,.0016),44,1,{c:0xe6b674,soft:1,ds:true});
    // Short, individually curved tassels leave a broken silhouette.
    for(let j=0;j<19;j++){
      const p=fold((j+.5)/19,.25*side,2);
      const length=.028+.012*Math.sin(j*1.7)**2;
      g.surf((u,v)=>[p[0]+.004*v*Math.sin(j*4)+(.0033-.001*v)*Math.cos(2*Math.PI*u),
        p[1]-length*v,p[2]+side*(.002+.009*Math.sin(v*2))+.003*Math.sin(2*Math.PI*u)],
      5,4,{c:j%3?0xc7924f:0xe8c989,soft:1,flip:true});
    }
  }
}
function coatProp(list,P) {
  const a=clothCenter(Gm().npc('jacob')), b=clothCenter(P);
  if(!a || !b)return;
  const p=P.cpose.t/6.6, k=sst(.46,.57,p);
  const off=lerp(-.105,.119,k);
  list.push({mesh:mk('foldedTunic',foldedTunic),
    m:mat('foldedTunic',lerp(a[0],b[0],k)+Math.sin(P.face)*off,lerp(a[1],b[1],k)+.022,
    lerp(a[2],b[2],k)+Math.cos(P.face)*off,P.face+Math.PI*.5, .037*(1-2*k),.01*Math.sin(p*6.28))});
}
function restProp(list,P) {
  const matRoll=mk('fireRest',g=>{
    g.box(1.18,.028,2.06,{at:[0,.012,.046],c:0x8c473d});
    for(let i=-22;i<=22;i++){
      const z=i*.045+.046, d=Math.abs(i);
      const c=d===20||d===15||d===17 ? 0xe5ba70 : d>16 ? 0x4b4760 : i%3 ? 0xb56643 : 0xa5553a;
      g.box(1.19,.017,.043,{at:[0,.026,z],c});
    }
    for(const sign of [-1,1]){
      for(let i=-15;i<=15;i++)g.cyl(.008,.009,.103,4,{at:[i*.038,.023,sign*1.065+.046],rx:Math.PI/2, c:0xe6c797});
      for(let i=-6;i<=6;i++)g.box(.064,.009,.064,{at:[sign*.496,.036,i*.105+.047],ry:.785,c:i%2?0x653433:0xffcf85});
    }
    g.sph(.27,16,8,{at:[-.026,.067,-.501],s:[1.35,.27,.725],c:0xd6ad74});
    for(const sign of [-1,1])g.cyl(.103,.101,.027,12,{at:[sign*.246,.069,-.501],s:[1,1,.53],rz:Math.PI/2,c:0x966546});
  });
  list.push({mesh:matRoll,m:mat('fireRest',P.x,P.y+.002,P.z,P.face)});
}
// Negative space down the middle keeps the father and son visible in the reverse.
const byCoat=[[-3.3,8.56],[-1.7,7.65],[-.71,8.24],[1.64,8.29],[2.56,7.82],
  [-3.94,7.68],[-2.32,9.06],[2.36,9.33],[3.68,8.18],[3.2,9.04]];
const byStory=[[-2.11,1.96],[-1.49,2.81],[-.45,3.1],[.5,2.91],[1.73,2.66],
  [-3.04,2.43],[-1.12,4.53],[2.27,3.98],[2.66,1.49],[-2.27,3.71]];
function watchFamily(x,z,spots) {
  BRO.forEach((id,i)=>{
    const [a,b]=spots[i], turn=Math.atan2(-a,-b)+.21*Math.sin(i*1.68);
    const n=place(id,x+a,z+b,turn,{vis:true});
    if(n)n.noTagNow=true;
  });
}
function exchangeLooks(a,b,delay,dur) {
  let got=0;
  return t=>{
    if(t>delay && got===0){got++;GG.Gaze?.at(Gm().npc(a),Gm().npc(b),dur);}
    if(t>delay+.53 && got===1){got++;GG.Gaze?.at(Gm().npc(b),Gm().npc(a),dur*.68);}
  };
}
// Preserve the player's approach direction. The sheaf comes up between
// Joseph and the camera, whichever side of it he chose to bind from.
function standBack(P,x,z) {
  const dx=P.x-x,dz=P.z-z,d=Math.hypot(dx,dz);
  const a=d>.035?Math.atan2(dx,dz):P.face+Math.PI;
  const ux=Math.sin(a),uz=Math.cos(a),step=clamp(1.946-d,0,1.438);
  const compose=(side,up,depth)=>[x+uz*side+ux*depth,hAt(x,z)+up,z-ux*side+uz*depth];
  return {compose,stop:d+step,begin(){
    P.act=null;P.magnet=null;P.face=a+Math.PI;
    DR.pace=step;
    if(step>.049)cpose('sheafBack',2.3,false);
  },tick(t){
    if(step<=.049)return;
    const k=sst(.14,.895,t/2.3);
    P.x=x+dx+step*k*ux;P.z=z+dz+step*k*uz;
    P.y=P.airTop=hAt(P.x,P.z);
  }};
}
addPose('sheafBack',false,(r,p,t)=>{
  const d=DR.pace||0, travel=sst(.14,.895,p);
  const k=beatWindow(p,.07,.33,.738,.998);
  const shift=Math.sin((p-.05)*Math.PI*3.32)*k;
  r.off[0]=.046*shift;
  r.off[1]=-.019-.047*k-.011*shift;
  bset(r,B.pelvis,-.073*k,.056*shift,.027*shift);
  bset(r,B.chest,.052+.023*k,-.093*shift,-.026*shift);
  bset(r,B.head,.12-.439*sst(.277,.89,p),.083*shift);
  for(const side of ['L','R']){
    const sign=side==='L'?1:-1;
    // Three backward steps and a small closing step. The supporting foot
    // stays on one point on the ground during the opposite leg's swing.
    const a=side==='L'?sst(.123,.326,p):sst(.318,.535,p);
    const b=side==='L'?sst(.528,.738,p):sst(.728,.94,p);
    const pos=side==='L'?.293*a+.707*b:.68*a+.32*b;
    const lift=(a*(1-a)+b*(1-b))*4;
    const z=clamp((travel-pos)*d,-.323,.323);
    GG.Human.plant(r,side,[sign*(.112+.02*k),.079+.105*lift,z],1,[sign*.123,0,1]);
    bset(r,side==='L'?B.uArmL:B.uArmR,-.102-.21*k+z*.6,0,-sign*(.162+.168*k));
    bset(r,side==='L'?B.fArmL:B.fArmR,-.168-.238*k);
  }
},true);
// A shot can inherit the player's speed, or start after a moment's
// hesitation. The last stride shortens as the actor reaches the mark.
function followThrough(P,x,z,start,duration,endFace,moving=false) {
  const ox=P.x,oz=P.z,dx=x-ox,dz=z-oz,d=Math.hypot(dx,dz);
  const heading=d>.091?Math.atan2(dx,dz):endFace;
  const first=P.face, startSpeed=moving?Math.min(1.67,(P.spd||0)*duration/Math.max(.01,d)):0;
  const turn=(a,b,t)=>a+Math.atan2(Math.sin(b-a),Math.cos(b-a))*t;
  return t=>{
    if(t<start)return;
    const k=clamp((t-start)/duration,0,1);
    const u=k*k*(3-2*k)+startSpeed*k*(1-k)*(1-k);
    P.x=ox+dx*u;P.z=oz+dz*u;P.y=P.airTop=hAt(P.x,P.z);
    P.spd=P.travelSpeed=Math.max(0,(6*k*(1-k)+startSpeed*(1-4*k+3*k*k))*d/duration);
    P.face=turn(turn(first,heading,sst(Math.min(.02,start),start+.311,t)),endFace,sst(.753,1,k));
  };
}

// 창 41. The left palm finds the edge first. Grip the carved handle with
// the right hand, dip, let the excess run off, and return it to the lip.
function waterBeat(t) {
  return {
    brace:beatWindow(t,.02,1.04,4.91,5.99),
    grip:beatWindow(t,.48,1.257,5.121,5.897),
    lift:beatWindow(t,1.31,1.868,4.382,5.082),
    out:beatWindow(t,1.599,2.551,3.49,4.761),
    dip:beatWindow(t,2.019,2.767,3.102,3.918),
    full:beatWindow(t,2.886,3.194,5.019,5.152),
    glance:sst(5.24,6.34,t)
  };
}
addPose('drawBasin',false,(r,p,t)=>{
  const q=waterBeat(p*6.5),k=q.brace,d=q.dip,u=q.grip,w=q.lift,b=q.out;
  const lean=.141*k+.335*d+.117*b;
  r.off[1]=-.021-.109*k-.029*d;
  r.off[2]=.015*k+.029*d;
  bset(r,B.pelvis,lean*.49,.068*k);
  bset(r,B.chest,.047+lean*.62+.012*Math.sin(t*2.61),.024*k+.159*q.glance,.055*b);
  bset(r,B.head,.067+.268*k-.129*d,-.076*u+.375*q.glance,.035*b);
  for(const side of ['L','R']){
    const sign=side==='L'?1:-1;
    GG.Human.plant(r,side,[sign*.142,.079,sign*.102*(k+.17)],1,[sign*.19,0,1]);
  }
  handIK(r,'L',.181,.978,.41,k,[1,-.6,-.46]);
  handIK(r,'R',-.12+.062*b,.993+.17*w-.163*d,.338+.268*b+.046*w,u,[.8,-.61,-.375]);
  r.rot[3*B.handR]=-.168*u+.302*d;
  r.rot[3*B.handL]=-.754*k;
  r.rot[3*B.handL+2]=-.333*k;
},true);
function basinTools(list,P) {
  const t=P.cpose.t,q=waterBeat(t),h=handW(P,'R');
  if(!h)return;
  const [x,z]=SPOTS.basin,y=hAt(x,z);
  const k=sst(1.17,1.36,t)*(1-sst(4.972,5.195,t));
  const hx=lerp(x+1.227,h[0]-.066,k),hy=lerp(y+.962,h[1]-.022,k),hz=lerp(z-.124,h[2],k);
  const pitch=q.dip*.684;
  const cupX=hx-.337*Math.cos(pitch),cupY=hy-.337*Math.sin(pitch);
  const scoop=mk('basinScoop',g=>{
    g.cyl(.016,.011,.379,10,{at:[0,.002,.113],rx:Math.PI*.5,c:0x98633c,b:-1});
    g.lathe([[.008,-.082],[.047,-.078],[.096,-.047],[.117,-.003],[.116,.03],
      [.107,.031],[.099,.002],[.079,-.033],[.029,-.055],[.002,-.056]],30,{at:[0,0,.337],c:0xaa7847,j:.013});
    for(const a of [-.019,0,.019])g.cyl(.018,.018,.01,12,{at:[0,.003,.169+a],rx:Math.PI*.5,c:0x5e3d2a});
  });
  list.push({mesh:scoop,m:mat('basinScoop',hx,hy,hz,-Math.PI/2,pitch)});
  if(q.full>.026&&q.dip<.515)list.push({mesh:mk('basinSip',g=>g.sph(.1,18,5,{s:[1,.054,1],c:0x7ab0b3})),
    m:mat('basinSip',cupX,cupY+.009*q.full,hz,0,0,0,q.full,1,q.full),shadow:false});
  if(t>3.47&&t<4.475){
    const drop=mk('basinDrop',g=>g.sph(.011,7,4,{s:[1,1.66,1],c:0xc6e0da}));
    for(let i=0;i<5;i++){
      const a=(t-3.47-i*.149)*3.71;
      if(a>0&&a<1)list.push({mesh:drop,m:mat('basinDrop'+i,cupX-.065,
          lerp(cupY-.052,y+.794,a*a),hz-.026+.014*i),shadow:false});
    }
  }
  for(let i=0;i<3;i++){
    const u=(t-2.529-i*.473)/1.46;
    if(u<=0||u>=1)continue;
    const r=.08+.539*u;
    // Ripples spread into the basin. Short arcs stay inside the curved lip.
    list.push({mesh:mk('basinRipple',g=>{
      g.surf((a,b)=>[-Math.cos((a-.5)*2.28)*(1-.027*b),0,Math.sin((a-.5)*2.28)*(1-.027*b)],18,1,{c:0x8fbcbc,two:true});
    }),m:mat('basinR'+i,x+.587,y+.788,z-.054,0,0,0,r,1,r),shadow:false});
  }
}

// 창 46. Two offset shoulders, four distinct wrist targets. The hands
// arrive after the feet slow. An extended reading just lengthens the hold.
function embrace(r,t,elder) {
  const beat=RT.meeting;
  if(!beat)return;
  const {open,close}=beat, tilt=close*.105, breath=Math.sin(t*1.56)*.014*close;
  const settle=close*(elder?1.25:1), head=elder?.054:.116;
  bset(r,B.chest,.044*open+.201*settle+breath,-tilt*.30,tilt*.53);
  bset(r,B.head,(head+.033*Math.sin(2*t))*close+breath,-.139*close,.12*settle);
  r.faceE=1-.965*close;
  // On each side the outside palm folds behind the shoulder, the
  // inside one stays lower. Keep elbows clear of both rib cages.
  handIK(r,'L',.55-.39*close,1.322+.093*close+breath,.185+.249*close,open,[1,.544,-.08]);
  handIK(r,'R',-.467+.433*close,1.153+breath,.209+.217*close,open,[1,-.723,.106]);
  bset(r,B.handL,.33*close,.218*close,-.84*close);
  bset(r,B.handR,.514*close,-.321*close,.709*close);
}
addPose('receiveFather',true,(r,p,t)=>embrace(r,t,false));
addPose('receiveSon',true,(r,p,t)=>embrace(r,t,true));
function reunionSteps(G,x,z) {
  const P=G.P, father=()=>G.npc('jacob');
  let step, held=false;
  const release=()=>{
    const j=father();
    if(j&&j.act==='receiveSon'){j.act=null;j.atWork=false;}
    if(P.cpose?.k==='receiveFather')cpose(null);
    RT.meeting=null;held=false;
  };
  const ready=()=>{
    if(held)return;
    const j=father();
    if(j){j.emote=null;j.atWork=true;j.act='receiveSon';}
    cpose('receiveFather',0,true);
    RT.meeting={open:0,close:0};held=true;
  };
  return {
    start(){step=followThrough(P,x-.086,z+5.53,.013,3.18,0);},
    run(t){
      step(t);
      if(t<2.245)return;
      ready();
      const j=father(),k=sst(2.345,3.168,t);
      if(j){
        j.x=x+.086*k;j.z=z+6-.165*k;j.y=hAt(j.x,j.z);
        if(j.col){j.col.x=j.x;j.col.z=j.z;}
      }
      RT.meeting.open=sst(2.26,3.103,t);
      RT.meeting.close=sst(2.857,3.27,t);
    },
    hold(){ready();RT.meeting.open=RT.meeting.close=1;},
    apart(t){
      if(!held)return;
      const a=clamp((t-.214)/1.266,0,1);
      RT.meeting.close=1-sst(0,.721,t);
      RT.meeting.open=1-sst(.304,1.245,t);
      P.z=z+5.53-.552*sst(0,1,a);
      P.y=P.airTop=hAt(P.x,P.z); P.face=.18*sst(.362,1.45,t);
      P.spd=P.travelSpeed=.552/1.266*6*a*(1-a);
      if(t>1.5)release();
    },
    turn(){release();step=followThrough(P,x+1.2,z+4.4,.258,1.864,-.3);},
    walk:t=>step(t), release
  };
}

// A line of movement can cross several camera cuts. Keep the derivatives
// on both sides of each mark equal, including a turn through a doorway.
// Rows hold time, x, z, and the two components of velocity in m/s.
function actorPath(n,marks,face){
  if(!n)return ()=>{};
  const hero=n===P_();
  return elapsed=>{
    let i=1;
    while(i<marks.length-1&&marks[i][0]<elapsed)i++;
    const a=marks[i-1],b=marks[i],d=b[0]-a[0],k=clamp((elapsed-a[0])/d,0,1);
    const u=k*k*(3-2*k),v=k*(1-k)*(1-k)*d,w=k*k*(k-1)*d;
    const speed=6*k*(1-k)/d,s=(1-k)*(1-3*k),t=k*(3*k-2);
    const dx=b[1]-a[1],dz=b[2]-a[2];
    n.x=a[1]+u*dx+v*a[3]+w*b[3];n.z=a[2]+u*dz+v*a[4]+w*b[4];
    const vx=dx*speed+s*a[3]+t*b[3],vz=dz*speed+s*a[4]+t*b[4];
    const m=Math.hypot(vx,vz);
    n.y=hAt(n.x,n.z);
    if(face)n.face=face(elapsed);
    else if(m>.016)n.face=Math.atan2(vx,vz);
    if(hero){n.airTop=n.y;n.spd=n.travelSpeed=m;}
    else {
      n.cineSpeed=m;n.homeFace=n.face;
      if(n.col){n.col.x=n.x;n.col.z=n.z;}
    }
  };
}

// 창 39. Papyrus, a red tally line, a little bowl of ink, a reed pen.
function tableScroll(g,M){
  const paper=0xe5cf9b, reed=0x95603a;
  g.box(.552,.008,.29,{m:M,at:[0,.852,.194],c:paper});
  for(const side of [-1,1]){
    const x=side*.275;
    g.cyl(.01,.01,.352,12,{m:M,at:[x,.88,.194],rx:Math.PI*.5,c:reed});
    g.cyl(.03,.03,.298,20,{m:M,at:[x,.88,.194],rx:Math.PI*.5,c:paper});
    for(const s of [-1,1])g.cyl(.02,.019,.008,12,{m:M,at:[x,.88,.194+s*.15],rx:Math.PI*.5,c:0xbc955e});
  }
  for(let col=0;col<7;col++){
    const x=-.224+col*.067;
    g.box(.002,.001,.224,{m:M,at:[x,.857,.19],c:0xac5933});
    for(let row=0;row<7;row++){
      const z=.095+row*.03;
      if(col>4&&row>2)break;
      g.box(.012+((col+3)*row%4)*.004,.001,.006,{m:M,at:[x+.029,.857,z],c:0x493124});
      if((row+col)%3)g.box(.006,.001,.008,{m:M,at:[x+.05,.857,z+.003],c:0x493124});
    }
  }
  g.lathe([[.021,0],[.043,.016],[.031,.049],[.03,.062],[.021,.062],[.02,.046],[.003,.046]],20,
    {m:M,at:[.395,.842,.24],c:0x47342b});
}
function writeLedger(r,p,t){
  const x=.114-.029*Math.sin(t*1.211),stroke=Math.sin(t*6.37);
  bset(r,B.pelvis,.133);bset(r,B.chest,.337+.009*Math.sin(2*t));bset(r,B.head,.38,.028*stroke);
  handIK(r,'L',.179,.894,.288,1,[1,-.34,-.7]);
  handIK(r,'R',-x,.953+.012*Math.abs(stroke),.357+stroke*.029,1,[1,-.51,-.7]);
  bset(r,B.handL,-.615,0,-.33);
  bset(r,B.handR,.15,-.151,.203);
}
function reedPen(list,P){
  const h=handW(P,'R');if(!h)return;
  const y=hAt(-22,40.4)+.86;
  const l=Math.max(.087,h[1]-y-.01);
  list.push({mesh:mk('reedPen',g=>{
    g.cyl(.005,.008,.209,9,{at:[0,.112,0],c:0xb68843});
    g.cyl(.008,.001,.022,9,{at:[0,.011,0],c:0x3d2b27});
    g.cyl(.009,.008,.023,9,{at:[0,.177,0],c:0x713322});
  }),m:mat('reedPen',h[0]-.018,y,h[2]-.064,.84,.526,0,1,l/.089,1)});
}
function pulledBack(r,p,t) {
  const u=Math.sin(t*2.64)*.013;
  bset(r,B.pelvis,.109);
  bset(r,B.chest,.16+u,.226+u*2,-.048);
  bset(r,B.head,-.109+u,-.42+.085*Math.sin(t*1.15),.082);
  bset(r,B.thighL,-.31,0,.081); bset(r,B.shinL,.464);
  bset(r,B.thighR,.083,0,-.072); bset(r,B.shinR,.176);
  r.off[1]=-.03;
  handIK(r,'R',-.168,1.227+u,.297,1,[1,-.45,-.52]);
  handIK(r,'L',.276,.993+u,-.036,1,[1,-.27,-1]);
}
function flightSteps(G,x,z,J,W1,gx,gz) {
  const P=G.P, wife=()=>G.npc('wife');
  let pass,step,start,pen=false;
  const run=actorPath(P,[[0,...J,0,0],[1.17,-24.6,42.3,-3.36,0],
    [1.92,-27.03,42.87,-2.854,2.348],[2.61,-28.002,45.34,-.09,4.172],
    [3.97,-28,50.714,0,3.91],[6.361,gx,60.762,0,4.525],
    [8.702,gx,gz-.36,0,4.16],[10.035,gx,gz+3.93,0,1.436],
    [10.476,gx,gz+4.2,0,0]]);
  const out=()=>run(Math.max(0,GG.Cine.T-start));
  return {
    desk(){
      const n=place('wife',-29,42.3,Math.PI/2);
      if(n)n.atWork=true;
      pass=actorPath(n,[[0,-29,42.3,0,0],[1.115,-28.058,42.3,1.28,0],
        [4.88,-23.881,42.544,1.102,.123],[6.386,-22.108,42.784,1.112,-.169],
        [7.332,...W1,0,0]],t=>Math.PI/2+Math.PI*.968*sst(5.75,7.402,t));
      if(Math.hypot(P.x-x,P.z-z)>2.75){G.teleport(x,z,Math.PI);cpose('atDesk',0,true);pen=true;}
      else step=followThrough(P,x,z,0,1.427,Math.PI,true);
    },
    work(t){
      if(pen)return;
      step(t);
      if(t>=1.44){pen=true;cpose('atDesk',0,true);}
    },
    arrive(){start=GG.Cine.T;},
    enter(){pass(GG.Cine.T-start);},
    leave(){cpose(null);step=actorPath(P,[[0,x,z,0,0],[1.2,x,z,0,0],[2.865,...J,0,0]],
      a=>-Math.PI+1.123*sst(.05,1.204,a)+.448*sst(1.9,2.83,a));},
    turn(t){
      pass(GG.Cine.T-start);
      step(t);
      const n=wife();
      if(t>2.406 &&n)n.act='holdCloak';
    },
    pull(){
      if(wife())wife().act='holdCloak';
      cpose('pullAway',0,true);RT.pull=1;
    },
    flee(){
      start=GG.Cine.T;
      if(wife())wife().act='holdCloak';
    },
    out,
    dust(){out();
      if(P.spd>1.5 && Math.random()<.3) GG.FX.burst(P.x,P.y+.08,P.z,2,{c:[.85,.76,.6],sp:.6,up:.5,size:.14,a:.34,life:.5});},
    stop(){const n=wife();if(n){n.atWork=false;n.cineSpeed=0;} P.spd=P.travelSpeed=0;}
  };
}

// 창 37. His heel slips, the right knee goes down and the left hand takes
// weight. Play back up from the same footholds when the two brothers move in.
function struggle(r,low,t) {
  const k=sst(0,.93,low);
  const shift=sst(.03,.76,low), breathe=.011*Math.sin(2.77*t);
  r.off[1]=-.471*k-.022;
  r.off[0]=.068*shift;
  r.off[2]=-.079*shift;
  bset(r,B.pelvis,.18*k,.08*k,-.086*k);
  bset(r,B.chest,.229*k+breathe,.235*shift,.121*shift);
  bset(r,B.head,.117*k-.046*(1-k),-.37*k,-.095*k);
  for(const side of ['L','R']){
    const l=side==='L',sg=l?1:-1;
    const ease=sst(.032,l?.61:.901,low);
    const x=sg*(.147+.062*ease), y=l?.083+.026*Math.sin(Math.PI*ease):.097+.068*ease;
    const z=l?.264*ease:-.559*ease;
    GG.Human.plant(r,side,[x,y,z],1,[sg*.166,-.074,1]);
    const hip=r.rot[B.pelvis*3]+r.rot[(l?B.thighL:B.thighR)*3];
    const ankle=-(hip+r.rot[(l?B.shinL:B.shinR)*3]);
    bset(r,l?B.footL:B.footR,clamp(ankle+(l?0:1.048*ease),-1.316,.614));
  }
  // The nearer hand supports the bent knee, not the empty air above it.
  handIK(r,'L',.215+.061*(1-k),.978-.398*shift,.114+.224*shift,1,[1,-.36,-.78]);
  handIK(r,'R',-.156-.041*k,1.084-.234*k,.268+.018*shift,1,[1,-.62,-.39]);
  r.faceE=.61+.19*Math.sin(2.77*t);
}
addPose('seized',false,(r,p,t,st)=>struggle(r,p,t,st),true);
addPose('onHisFeet',false,(r,p,t,st)=>struggle(r,1-p,t,st),true);
function beside(r,side,t) {
  const l=side==='L',s=l?1:-1;
  bset(r,B.head,.212,s*.586,-s*.064);
  bset(r,B.chest,.058,s*.164,0);
  handIK(r,side,s*.353,1.18+Math.sin(t*4.1)*.009,.056,1,[1,-.819,-.377]);
}
addPose('leadLeft',true,(r,p,t)=>beside(r,'L',t));
addPose('leadRight',true,(r,p,t)=>beside(r,'R',t));
const turnBy=(a,b,k)=>a+Math.atan2(Math.sin(b-a),Math.cos(b-a))*k;
function dothanSteps(G,px,pz,face) {
  const P=G.P,ax=px-PIT.x,az=pz-PIT.z,d=Math.hypot(ax,az)||1;
  const ux=ax/d,uz=az/d,sx=-uz,sz=ux,angle=Math.atan2(-ux,-uz);
  const length=Math.max(.25,d-PIT.r-1),duration=Math.max(3.78,length/1.721);
  const x1=px-ux*length,z1=pz-uz*length,crew=['simeon','levi'];
  const sign=i=>i?-1:1;
  const grab=[];
  const toMark=followThrough(P,px,pz,0,Math.min(4,Math.max(.56,Math.hypot(P.x-px,P.z-pz)/1.88)),face,true);
  let step,from=face;
  function atSide(i) {
    const s=sign(i);
    return [px+s*sx*.555+ux*.054,pz+s*sz*.555+uz*.054];
  }
  return {
    duration,approach:toMark,
    seize(){
      crew.forEach((id,i)=>{
        const n=G.npc(id);
        if(!n)return;
        n.act=i?'catchL':'catchR';
        n.walk=null;n.atWork=true;
        const q=face+sign(i)*1.219;
        const x=px+Math.sin(q)*.635,z=pz+Math.cos(q)*.635;
        const a=n.face,delta=Math.atan2(Math.sin(q+Math.PI-a),Math.cos(q+Math.PI-a));
        grab.push(actorPath(n,[[0,n.x,n.z,0,0],[.691,x,z,0,0]],t=>a+delta*sst(.018,.662,t)));
      });
    },
    closeIn(t){grab.forEach(f=>f(t));},
    freeArms(){
      crew.forEach(id=>{const n=G.npc(id);if(n){n.act=null;n.atWork=false;n.cineSpeed=0;}});
    },
    /* they pull him up and round toward the pit: his whole body comes round with them (he used to face the other way from one picture to the next) */
    face(t){P.face=turnBy(from,angle,sst(.62,2.34,t));},
    rise(){
      from=P.face;cpose('onHisFeet',2.023,true);
      crew.forEach((id,i)=>{
        const q=atSide(i);
        walkTo(id,q[0],q[1],1.2,n=>{n.face=n.homeFace=angle;});
      });
    },
    start(){
      step=followThrough(P,x1,z1,0,duration,angle);
      cpose('bound',0,true);
      crew.forEach((id,i)=>{
        const q=atSide(i);
        const n=place(id,q[0],q[1],angle,{act:i?'leadLeft':'leadRight'});
        if(n)n.atWork=true;
      });
      ['judah','dan','gad'].forEach((id,i)=>{
        const a = Math.atan2(uz,ux)+1.04+i*.5;
        place(id,PIT.x+Math.cos(a)*(PIT.r+2.4),PIT.z+Math.sin(a)*(PIT.r+2.4),Math.atan2(-Math.cos(a),-Math.sin(a)));
      });
    },
    lead(t){
      step(t);
      crew.forEach((id,i)=>{
        const n=G.npc(id),k=sign(i)*.555;
        if(!n)return;
        n.x=P.x+k*sx+ux*.054;n.z=P.z+k*sz+uz*.054;n.y=hAt(n.x,n.z);
        n.face=n.homeFace=angle;n.cineSpeed=P.spd;
        if(n.col){n.col.x=n.x;n.col.z=n.z;}
      });
    },
    cam(){
      const a=sst(.04,.934,GG.Cine.t/duration);
      const w=3.83-1.176*a,z=2.551-.423*a;
      return [P.x+sx*w-ux*z,P.y+1.63-.361*a,P.z+sz*w-uz*z];
    },
    clear(){
      crew.forEach(id=>{const n=G.npc(id);if(n){n.atWork=false;n.cineSpeed=0;n.act=null;}});
      P.spd=P.travelSpeed=0;
    }
  };
}

// The same first effort as the opening. After sitting up, tuck a foot
// underneath, press down on the forward knee and find a standing balance.
addPose('pitStand',false,(r,p,t)=>{
  pitSeat(r,Math.min(1,p/.449),t,0);
  if(p<=.449)return;
  const sit=sst(.449,.507,p),lift=sst(.598,.924,p),push=beatWindow(p,.465,.681,.708,.912);
  const h=r.def[B.pelvis][3];
  r.off[1]=lerp(r.off[1],-.012,lift)+.132*push;
  r.off[2]=.168*push;
  bset(r,B.pelvis,lerp(r.rot[3*B.pelvis],.03,lift)+.321*push);
  bset(r,B.chest,.497*(1-lift)+.076*push);
  bset(r,B.head,.164-.14*lift-.292*push);
  for(const side of ['L','R']){
    const l=side==='L',s=l?1:-1;
    const tuck=sst(l?.513:.578,l?.731:.91,p);
    const height=r.off[1]+h;
    GG.Human.plant(r,side,[.133*s,.091+.051*Math.sin(Math.PI*tuck),lerp(l?.476:.535,l?-.12:.14,tuck)],sit,[.114*s,0,1]);
    const th=3*(l?B.thighL:B.thighR),sh=3*(l?B.shinL:B.shinR);
    bset(r,l?B.footL:B.footR,sit*clamp(-(r.rot[3*B.pelvis]+r.rot[th]+r.rot[sh]),-.64,.52));
    handIK(r,side,s*(.154+.05*push),height+.144-.087*lift,.412-.327*lift-.073*push,sit,[1,-.35,-.706]);
  }
},true);

// 창 45. Benjamin is in the second row, behind the gap between his brothers.
// The standing beat and the approach are part of the scene.
function brotherSteps(G,x,z){
  const P=G.P;
  let b,step,approach;
  const rise=()=>{
    b=G.npc('benjamin2');
    if(!b)return;
    b.atWork=true;b.walk=b.act=b.emote=null;
    approach=actorPath(b,[[0,b.x,b.z,0,0],[1.215,b.x,b.z,0,0],
      [2.605,x+1.654,z+3.923,-.528,-1.695],[4.1,x+.489,z+1.167,-.741,-1.318],
      [5.022,x+.086,z+.51,0,0]],
      t=>Math.PI+.395*sst(.68,1.742,t)*(1-sst(4.035,4.937,t)));
    step=actorPath(P,[[0,x,z,0,0],[3.902,x,z,0,0],[5.022,x-.086,z+.205,0,0]],
       t=>.311*sst(.25,1.103,t)*(1-sst(3.661,4.943,t)));
    RT.meeting={open:0,close:0};
  };
  const meet=t=>{
    if(!b)return;
    step(t);approach(t);
    if(t>3.775&&!b.act){
      b.act='receiveSon';cpose('receiveFather',0,true);
    }
    RT.meeting.open=sst(3.823,4.717,t);
    RT.meeting.close=sst(4.455,5.24,t);
  };
  return {rise,meet,done(){
    if(b){b.atWork=false;b.cineSpeed=0;b.act=null;}
    P.spd=P.travelSpeed=0;RT.meeting=null;
  }};
}

// At the cistern, a rope passes over the lip. Lift the body clear of the
// collar before taking the last step out. The fixed end and the hand end
// use the same points as the actor animation.
addPose('ropeRise',false,(r,p,t)=>{
  const q=RT.haul;if(!q)return;
  const climb=q.strain, grip=q.grip, push=q.step;
  bset(r,B.pelvis,-.164*climb,0,.022*climb*Math.sin(t*4.42));
  bset(r,B.chest,.173*climb+.3*push,.116*climb,.064*push);
  bset(r,B.head,-.317*climb+.071*Math.sin(t*2.94),-.099*grip);
  const s=.011*Math.sin(t*4.414)*climb;
  for(const side of ['L','R']){
    const l=side==='L',sig=l?1:-1;
    const lift=climb*(.172+.117*Math.sin(t*4.42)*sig);
    const foot=l?.533*push:0;
    const u=l?B.thighL:B.thighR,d=l?B.shinL:B.shinR;
    bset(r,u,-lift*2.724-.15*climb-foot*.824,0,.106*sig*climb);
    bset(r,d,lift*2.96+foot*1.152);
    bset(r,l?B.footL:B.footR,.314*climb-.155*push);
    handIK(r,side,sig*.036,(l?1.422:1.261)+s+.121*climb-.251*push,.417-.033*climb,grip,[1,-.72,-.11]);
  }
},true);
addPose('hauler',true,(r,p,t)=>{
  const k=RT.haul?.strain||0,w=Math.sin(t*4.42)*.027*k;
  bset(r,B.pelvis,.136,.02,-.105);
  bset(r,B.chest,.19-.213*k+w,.133,0);
  bset(r,B.head,.258+.145*k,.054,0);
  handIK(r,'L',.076,1.136-w,.377-.117*k+w,1);
  handIK(r,'R',-.077,1.051+w,.292-.103*k+w,1);
});
function hoistLine(list,P){
  const q=RT.haul,n=Gm().npc('midian');
  const h=handW(P,'L'),l=handW(P,'R'),a=handW(n,'L');
  if(!q||!h||!l||!a||q.loose>=1)return;
  const x=PIT.x+2.441,z=PIT.z+.307,y=PIT.rim+.191;
  const end=[lerp(x,h[0],q.grip),lerp(P.y+1.183,h[1],q.grip),lerp(z,h[2],q.grip)];
  const taut=sst(y-.382,y+.121,end[1]);
  const bend=[lerp(x,(end[0]+a[0])*.5,taut),lerp(y,(end[1]+a[1])*.5,taut)-.064*taut,lerp(z,(end[2]+a[2])*.5,taut)];
  const b=q.loose;for(let i=0;i<3;i++){end[i]=lerp(end[i],a[i],b);bend[i]=lerp(bend[i],a[i],b);}
  ropeSeg(list,'liftA',a,bend);ropeSeg(list,'liftB',bend,end);
  if(!b&&q.grip>.997)ropeSeg(list,'liftC',end,l);
}
function soldSteps(S,G,top,car){
  const P=G.P,x=PIT.x,z=PIT.z,y=PIT.rim;
  let walk,away,procession,clock;
  const release=()=>{
    const n=G.npc('midian');
    if(n&&n.act==='hauler'){n.atWork=false;n.act=null;}
    RT.haul=null;
  };
  const setPace=t=>{
    const d=GG.Cine.T-clock;
    if(d>=1.277&&P.cpose?.k==='riseBound')cpose('bound',0,true);
    away(d);procession.forEach(f=>f(d));
  };
  return {
    prepare(){
      walk=followThrough(P,x+1.773,z+.298,.149,2.37,Math.PI*.503);
    },
    under(t){
      walk(t);
      P.y=P.airTop=PIT.floor+.043;
    },
    draw(){
      S.q.inPit=0;
      const n=place('midian',x+3.722,z-.414,-1.13,{vis:true,act:'hauler'});
      if(n)n.atWork=true;
      RT.haul={strain:0,grip:0,step:0,loose:0};
      cpose('ropeRise',0,true);
    },
    raise(t){
      const pull=sst(.67,4.975,t), roll=sst(4.414,5.842,t);
      const step=sst(5.061,6.832,t), q=RT.haul;
      q.grip=sst(.035,.639,t);q.strain=beatWindow(t,.63,1.382,4.56,5.616);
      q.step=beatWindow(t,4.256,4.891,5.322,5.862);
      q.loose=sst(5.023,5.866,t);
      const side=.16*roll;
      P.x=lerp(x+1.773,x+2.689,roll)+1.911*step;
      P.z=z+.298+side+.742*step;
      P.y=P.airTop=lerp(PIT.floor+.043,y+.345,pull)-.315*sst(5.384,6.058,t);
      P.face=Math.PI*.503-.366*roll-2.427*sst(6.29,7.148,t);
      P.spd=P.travelSpeed=step>0&&step<1?1.74*Math.sin(Math.PI*clamp((t-5.061)/1.771,0,1)):0;
      if(t>5.786&&P.cpose?.k==='ropeRise'){S.q.bound=1;cpose('bound',0,true);}
    },
    cam(){return [x-.795,Math.max(P.y+1.794,y+1.039),z+1.543];},
    look(){return [P.x,P.y+.986,P.z];},
    ready(){
      release();S.q.bound=1;cpose('bound',0,true);
    },
    leave(){
      clock=GG.Cine.T;cpose('riseBound',1.277,true);
      /* he gets up from his knees and is turned by the rope as he takes the first step */
      const f0=P.face,aim=Math.atan2(x+5.415-top[0],z-2.065-top[1]);
      const steps=actorPath(P,[[0,...top,0,0],[1.337,...top,0,0],[3.4,x+5.415,z-2.065,-.355,-1.936],
        [5.891,x+2.178,z-6.461,-1.94,-.913],[9.26,x-5.326,z-6.187,-2.24,.656],[12.842,x-12.662,z-3.428,-1.836,.828]]);
      away=d=>{steps(d);if(d<2.24)P.face=turnBy(f0,d<1.52?aim:P.face,sst(.46,2.2,d));};
      // A single file advances along the south edge of the well, keeping
      // the camels in front and Joseph with the men at the rear.
      procession=car.map((id,i)=>{
        const lead=13.024-i*2.721, start=x+6.07-lead;
        const n=place(id,start,z-7.894,-Math.PI/2);
        if(n)n.atWork=true;
        return actorPath(n,[[0,start,z-7.894,0,0],[2.2,start-1.536,z-7.848,-1.066,.034],
          [6.013,x+.842-lead,z-7.182,-1.931,.389],
          [12.842,x-12.937-lead,z-3.291+lead*.365,-1.856,.783]]);
      });
    },
    march:setPace,
    done(){
      release();P.spd=P.travelSpeed=0;
      car.forEach(id=>{const n=G.npc(id);if(n){n.cineSpeed=0;n.atWork=false;}});
      G.npcShow('midian',undefined);
    }
  };
}

// A hand at each side of the coat as Joseph sinks to one knee.
function catchSleeve(r,side,t) {
  const a=GG.Cine.t,slip=sst(.13,1.245,a),g=beatWindow(a,0,.424,1.271,2.08);
  bset(r,B.pelvis,.084+.139*slip*g);
  bset(r,B.head,.188+.171*slip*g);
  bset(r,B.chest,.063+.352*slip*g);
  const s=side==='L'?1:-1;
  handIK(r,side,s*.053,1.272-.382*slip,.426+.087*slip,g,[1,-.647,-.114]);
  handIK(r,s>0?'R':'L',-s*.116,1.157-.302*slip,.387+.059*slip,g,[1,-.7,-.311]);
}
addPose('catchL',true,(r,p,t)=>catchSleeve(r,'L',t));
addPose('catchR',true,(r,p,t)=>catchSleeve(r,'R',t));

// Keep the feet tucked under him when the caravan moves off. Bringing
// the front foot forward precedes the lift of the pelvis by half a beat.
function kneelingPlea(r,k,t) {
  const l=sst(.227,.985,k), shift=beatWindow(k,.001,.351,.586,1);
  const breath=.014*Math.sin(t*2.12)*l;
  r.off[1]=-.013-.592*l;r.off[2]=-.051*l+.09*shift;
  bset(r,B.pelvis,.177*shift);
  bset(r,B.chest,.14+.181*shift+breath);
  bset(r,B.head,.275-.514*l-.214*shift);
  for (const side of ['L','R']){
    const left=side==='L',s=left?1:-1;
    const fold=sst(left?.417:.131,left?.918:.777,k);
    const z=(left?.111:-.084)*(1-fold)-.212*fold;
    GG.Human.plant(r,side,[s*.114,.089+.108*Math.sin(Math.PI*fold),z],1,[s*.107,0,1]);
    const a=r.rot[B.pelvis*3]+r.rot[(left?B.thighL:B.thighR)*3]+r.rot[(left?B.shinL:B.shinR)*3];
    bset(r,left?B.footL:B.footR,clamp(2.876*fold-a,-1.086,1.51));
    GG.Human.reach(r,side,'c',[s*(.042+.032*l),1.024+.15*l+breath*s,.217+.124*l],1,[1,-1,-.521]);
  }
  r.faceE=.655-.266*l;
}
addPose('plea',false,(r,p,t)=>kneelingPlea(r,p,t),true);
addPose('riseBound',false,(r,p,t)=>kneelingPlea(r,1-p,t),true);

// Genesis 40. A breath, a turning palm near the heart, then the other.
// The baker and cupbearer can finish speaking before Joseph looks up.
addPose('dreamPetition',false,(r,p,t)=>{
  const lift=sst(.062,.873,p),breath=.009*Math.sin(t*1.435);
  bset(r,B.chest,.098-.086*lift+breath,-.043*(1-lift),.017*lift);
  bset(r,B.head,.246-.497*sst(.23,1,p)+breath,-.094*(1-lift),-.023);
  for(const side of ['R','L']){
    const s=side==='L'?1:-1,a=side==='R'?0:.172;
    const k=sst(a,a+.738,p),open=sst(a+.19,a+.797,p);
    const x=.057+.063*open+.029*(1-k),y=.957+.241*k+.034*open;
    GG.Human.reach(r,side,'c',[s*x,y+breath*s,.176+.085*open],k,[.761,-1,-.287]);
    turnPalm(r,side,s,.94*open);
  }
  r.faceE=.618+.301*sst(.407,.886,p);
});
