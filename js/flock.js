/* 약속의 길 · 우리 안의 양과 염소
   Reserve space before grazing, walk round neighbours, ease out of rest.
   Local coordinates let the same rules work in a rotated farm as in Hebron. */
'use strict';
(function(G){
const F=G.Flock={}, {clamp,angDiff,smooth,rng}=G;
const {hypot,cos,sin,abs,max,min,atan2}=Math;
const size=a=>(a.sp==='cow'?.857:a.sp==='goat'?.463:.55)*(a.lamb?.635:1);
const toward=(x,z)=>atan2(x,z);
function bound(p,pt,pad){
  const ca=cos(p.ry||0),sa=sin(p.ry||0),x=pt.x-p.x,z=pt.z-p.z;
  const u=clamp(x*ca-z*sa,-p.w/2+pad,p.w/2-pad);
  const v=clamp(x*sa+z*ca,-p.d/2+pad,p.d/2-pad);
  pt.x=p.x+u*ca+v*sa;pt.z=p.z-u*sa+v*ca;
}
function spare(a,p,herd,world,x,z,first){
  let best=null,space=-1e4;
  const rad=size(a),ca=cos(p.ry||0),sa=sin(p.ry||0),r=a.pastureRand;
  const w=max(.1,p.w-2*(rad+.592)),d=max(.1,p.d-2*(rad+.592));
  for(let i=0;i<(first?31:16);i++){
    const u=(r()-.5)*w,v=(r()-.5)*d;
    const q={x:!i?x:p.x+u*ca+v*sa,z:!i?z:p.z-u*sa+v*ca};
    const pad=rad+.49;
    bound(p,q,pad);
    const px=q.x,pz=q.z;
    world.collide(q,rad+.076);
    bound(p,q,pad);
    let score=4-16*hypot(q.x-px,q.z-pz);
    for(const b of herd){
      if(b.pen!==p.id||a===b)continue;
      const gap=rad+size(b);
      score=min(score,hypot(q.x-b.x,q.z-b.z)-gap);
      if(!first&&b.tx!=null)score=min(score,hypot(q.x-b.tx,q.z-b.tz)-gap);
    }
    if(!first&&hypot(a.x-q.x,a.z-q.z)<1.32)score-=.83;
    if(score>space){space=score;best=q;}
    if(space>(first?.55:.405))break;
  }
  return best;
}
F.place=(a,p,herd,W)=>{
  a.pastureRand=rng((a.seed*1238309|0)+6741*herd.length);
  const q=spare(a,p,herd,W,a.x,a.z,true);
  a.x=q.x;a.z=q.z;a.y=W.heightAt(q.x,q.z);
  a.pace=a.speed=a.alertTime=a.turn=0;
  return a;
};
// Test the next stride with a short fore-and-aft capsule. Also avoid
// grazing across another animal's legs when the flock is tightly packed.
function separation(a,b,nx,nz,lead){
  const vx=sin(b.face),vz=cos(b.face),ax=nx-a.x,az=nz-a.z;
  const rad=size(a),lr=size(b),dx=b.x-a.x,dz=b.z-a.z;
  const w=clamp((dx-ax)*vx+(dz-az)*vz,-.56*lr,.37*lr);
  const bx=b.x-w*vx,bz=b.z-w*vz;
  const x=bx-nx,z=bz-nz;
  return hypot(x,z)-(rad+lr)*lead;
}
// Resolve an inward step against the long axis of the animal, including
// the rounded hindquarters. Never move a stationary player or trap someone
// between two sleeping sheep. Backing away from an overlap is always legal.
F.pass=(p,members,ox,oz)=>{
  if(p.x===ox&&p.z===oz)return;
  for(const a of members){
    if(!a.near||!a.pen||abs(a.x-p.x)>1.8||abs(a.z-p.z)>1.8||abs(a.y-p.y)>.688)continue;
    const c=cos(a.face),s=sin(a.face),scale=a.lamb?.6:1;
    const r=.188+scale*(a.sp==='cow'?.419:a.sp==='sheep'?.319-.024*(a.record?.[4]||0):.197);
    const half=scale*(a.sp==='cow'?.689:.302);
    const x=p.x-a.x,z=p.z-a.z,t=clamp(x*s+z*c,-half,half);
    const u=x-t*s,v=z-t*c,d=hypot(u,v);
    if(d>=r||d<.0001)continue;
    const bx=ox-a.x,bz=oz-a.z,k=clamp(bx*s+bz*c,-half,half);
    const prev=hypot(bx-k*s,bz-k*c);
    if(d>=prev||u*(bx-k*s)+v*(bz-k*c)<=0)continue;
    const f=(min(r,prev)-d)/d;
    p.x+=u*f;p.z+=v*f;
  }
};
F.nearHand=(p,a)=>{
  const pen=G.Game.pen(a.pen);
  if(!pen||pen.hidden?.(G.Game.S())||p.carry||!p.grounded)return false;
  const q={x:p.x,z:p.z};
  bound(pen,q,.059);
  if(hypot(p.x-q.x,p.z-q.z)>.04||abs(p.y-a.y)>.419)return false;
  return !G.Habitat||G.Habitat.clear({x:p.x,y:p.y+.479,z:p.z},{x:a.x,y:a.y+.416,z:a.z});
};
F.greet=(p,a,o)=>{
  const dx=p.x-a.x,dz=p.z-a.z,dist=hypot(dx,dz);
  const ang=atan2(dx,dz),dif=angDiff(a.face,ang),size=a.lamb?.6:1;
  // Make room for the animal's muzzle. Approach the near shoulder if
  // Joseph was directly behind the tail or nose-to-nose with the sheep.
  const sign=dif<0?-1:1,side=a.face+sign*clamp(abs(dif),1.233,1.966);
  const stop=a.lamb?(a.sp==='sheep'?.481:.437):a.sp==='sheep'?.634-.023*(a.record?.[4]||0):.552;
  const r=stop+.065*cos(side-a.face)**2*size;
  const post={x:a.x+r*sin(side),z:a.z+r*cos(side),face:side+Math.PI};
  const groom=a.sp==='goat'&&G.Game.EP().combGoat?.(a,false);
  return {key:(groom?'tqComb:':'pat:')+a.pen+':'+a.seed,d:dist+(groom?-.75:.096),x:a.x,z:a.z,
    label:groom?'염소 털 빗기':(a.lamb?'새끼 ':'')+(a.sp==='sheep'?'양':'염소')+' 쓰다듬기',y:.95*size,
    post,penFriend:a,approach:r,use:()=>G.Acts.play('pet',{...o,friend:a,groom})};
};
// -Y points along the fingers. The right palm (+X) rests against the
// shoulder, so turn it in the forearm frame after solving the elbow.
function palm(r,tilt,k){
  const H=G.Human,B=G.HBI,h=B.handR*3,f=H.frameOf(r,B.fArmR).R;
  const u=sin(tilt),v=cos(tilt),m=[];
  for(let i=0;i<3;i++){
    const x=f[i],y=f[3+i],z=f[6+i];
    m.push(-v*y+u*z,-u*y-v*z,x);
  }
  const target=H.angles(m,0,0,0);
  for(let i=0;i<3;i++)r.rot[h+i]+=angDiff(r.rot[h+i],target[i])*k;
}
F.touch=(p,face,dt)=>{
  const a=p.petTarget,e=p.emote,H=G.Human;
  if(!a?.pen||!H||!G.Scout?.intersect||!e||!(a.sp==='sheep'||a.sp==='goat'))return;
  const k=smooth(.115,.681,e.t)*(1-smooth(2.17,2.704,e.t));
  if(k<.001)return;
  const scale=a.lamb?.6:1,s=sin(face),c=cos(face),w=e.t*5.785;
  const f=a.rig.world[0],width=a.mesh.coat?.clip===2?.813:1;
  const u=(-.086+.064*cos(w))*scale*width;
  const tilt=.463+.117*sin(w+.49),sp=cos(tilt),cp=sin(tilt);
  const origin={x:f[12]+u*c-.683*s*cp,y:f[13]+.683*sp,z:f[14]-u*s-.683*c*cp};
  const hit=G.Scout.intersect({mesh:a.mesh,bones:a.rig.bones},-s,-c,sp,cp,origin);
  if(hit<.671){
    const gap=e.groom?.056:a.sp!=='sheep'?.02:[.031,.024,.018][a.mesh.coat?.clip||0];
    const along=hit-gap*scale;
    const pt={x:origin.x+s*cp*along,y:origin.y-sp*along,z:origin.z+c*cp*along};
    const t=e.brush||(e.brush=pt);
    const rate=1-Math.exp(-dt*29);
    t.x+=(pt.x-t.x)*rate;t.y+=(pt.y-t.y)*rate;t.z+=(pt.z-t.z)*rate;
  }
  const t=e.brush;
  if(!t)return;
  const x=t.x-p.x,z=t.z-p.z,dip=.184+.136*sin(w+.49);
  const aim=[x*c-z*s,t.y-p.y-.076*sin(dip),x*s+z*c-.076*cos(dip)];
  H.reach(p.rig,'R','w',aim,k,[.838,-.815,-.247]);
  palm(p.rig,dip,k);
  if(a.sp==='sheep'&&a.mesh.coat?.clip!==2){
    const b=a.pressure||(a.pressure=new Float32Array(4));
    b[0]=t.x;b[1]=t.y;b[2]=t.z;
  }
};
// In the wrist frame the palm faces +X. Grow the brush into the palm
// during the reach, so it clears the sleeve at both ends of the stroke.
let comb;
F.comb=(dyn,p)=>{
  const t=p.emote.t,k=smooth(.12,.45,t)*(1-smooth(2.31,2.646,t));
  if(k<=0)return;
  if(!comb||comb.freed){
    const g=new G.GB(1039);
    g.box(.018,.125,.074,{at:[.034,-.078,0],c:0x865134});
    g.box(.007,.117,.068,{at:[.046,-.078,0],c:0xbe935e});
    for(let i=-4;i<=4;i++)for(let j=-2;j<=2;j++){
      g.box(.019,.005,.006,{at:[.058,-.078+i*.012,j*.013],c:(i+j)%2?0xbca172:0xdbbb8a});
    }
    for(const v of [-1,1])g.box(.058,.021,.006,{at:[0,-.064,v*.036],c:0x6a4428});
    g.box(.006,.022,.078,{at:[-.03,-.064,0],c:0x754626});
    comb=G.R.mesh(g);
  }
  const m=G.m4trs(G.m4(),0,-.073*(1-k),0,0,0,0,k,k,k);
  dyn.push({mesh:comb,m:G.m4mul(m,p.rig.world[G.HBI.handR],m),outline:false});
};
// Keep the normal collision ray. Bias the boom, not the controls, so its
// angle cannot change walking direction. Hand off the exact angle on drag.
F.frame=(p,cam,dt,snap,auto,manual)=>{
  if(snap){cam.greeting=null;return null;}
  const a=p.magnet?.a.penFriend||(p.emote?.k==='pet'&&p.petTarget);
  let g=cam.greeting;
  if(auto&&a?.pen&&!g&&!manual&&cam.lookT>.12){
    const line=toward(p.x-a.x,p.z-a.z);
    const diff=angDiff(line,cam.yaw);
    const turn=(diff<-.06?-1:1)*clamp(1.061-abs(diff),0,1.061);
    g=cam.greeting={a,turn,u:0,k:0};
  }
  if(!g)return null;
  if(manual&&!g.manual){
    g.manual=true;
    cam.yaw+=g.turn*g.k;
    g.turn=0;
  }
  const show=auto&&!g.manual&&g.a===a;
  g.u=clamp(g.u+dt*(show?.783:g.manual?-2.14:p.spd>.3?-1.58:-.908),0,1);
  // Pull back with the knees so the head stays inside the frame as he rises.
  if(show&&p.emote?.k==='pet'&&p.emote.t>2.026){
    g.u=Math.min(g.u,max(0,1-(p.emote.t-2.026)*.902));
  }
  g.k=smooth(0,1,g.u);
  if(g.u===0&&!a)cam.greeting=null;
  return g;
};
F.update=(a,p,herd,W,P,dist,night,h,dt)=>{
  const rad=size(a),r=a.pastureRand||(a.pastureRand=rng(6487));
  const late=a.seed*.051,bed=night&&(h>20.2+late||h<5.5-late);
  const stroke=P.petTarget===a&&P.emote?.k==='pet'||P.magnet?.a.penFriend===a;
  const alarm=!stroke&&dist<1.72&&P.spd>1.46;
  if(stroke)a.flee=0;
  a.linger=stroke?2.25:max(0,(a.linger||0)-dt);
  if(P.spd>1.03&&!stroke)a.linger=0;
  const t=P.petTarget===a&&P.emote?.k==='pet'?P.emote.t:0;
  const touch=smooth(.45,.86,t)*(1-smooth(2.11,2.46,t));
  a.relax=(a.relax||0)+(touch-(a.relax||0))*(-Math.expm1(-dt*9.75));
  if(a.relax<.001)a.relax=0;
  if(alarm)a.flee=max(a.flee||0,.705);
  const panic=(a.flee||0)>0;
  a.alertTime=alarm||stroke?3.6:max(0,(a.alertTime||0)-dt);
  if(panic)a.flee=max(0,a.flee-dt);
  const lie=bed&&!a.alertTime&&!panic;
  if(!lie&&a.lie)a.rising=.845;
  a.lie=lie;a.sleep=lie&&(h>21.1+late||h<4.9-late);
  a.rising=max(0,(a.rising||0)-dt);
  if(a.pressure){
    a.pressure[3]=a.relax*(a.lamb?.64:1)*(a.mesh.coat?.clip===1?.664:1);
    if(!a.relax&&!stroke)a.pressure=null;
  }
  const listen=P.emote?.k==='flute'&&dist<10,watch=stroke||listen||(!bed&&dist<2.36);
  const awake=!lie&&!a.rising;
  const eye=clamp(angDiff(a.face,toward(P.x-a.x,P.z-a.z)),-.823,.823);
  a.look=(a.look||0)+((watch?eye:0)-(a.look||0))*(1-Math.exp(-dt*4.51));
  let meal=a.visit;
  if(meal){
    meal.time+=dt;
    if(!awake||stroke||panic||bed||meal.time>22||meal.left<=0||
       (meal.kind==='water'?!(G.Game.herd(p.id)?.trough):!(G.Game.herd(p.id)?.hay))){
      a.visit=meal=null;a.tx=null;
    }
  }
  if(meal){
    a.tx=meal.x;a.tz=meal.z;a.wait=0;
  }else if(a.tx==null||a.wait< -8.6){
    const q=spare(a,p,herd,W,p.x+(r()-.5)*(p.w-2.5),p.z+(r()-.5)*(p.d-2.5),false);
    a.tx=q.x;a.tz=q.z;a.wait=2.145+5.5*r();
  }
  const x=a.x,z=a.z;
  let dx=a.tx-x,dz=a.tz-z,want=0;
  if(awake&&!stroke&&!a.linger){
    if(panic){
      dx=x-P.x;dz=z-P.z;
      want=2.84;
    }else if(!bed){
      a.wait-=dt;
      if(a.wait<=0){
        if(meal)want=.794*smooth(0,.42,hypot(dx,dz));
        else if(hypot(dx,dz)<.31)a.tx=null;
        else want=(a.lamb?.802:.708)+.058*sin(a.seed*6);
      }
      if(listen&&dist<1.89)want=0;
    }
  }
  if(!panic&&dist<.697+rad&&awake&&!stroke&&!a.linger){
    dx=x-P.x;dz=z-P.z;want=.664;
  }
  const settling=meal&&hypot(meal.x-x,meal.z-z)<.11&&dist>rad+.67;
  if(settling)want=0;
  let yaw=want?toward(dx,dz):settling?meal.face:a.face;
  if(want){
    // Pick an open shoulder and keep it until past the other animal.
    // This avoids flipping left and right when two paths cross.
    const side=a.hand||(a.seed%1>.5?1:-1);
    let best=-10,bias=0,room=0;
    const step=rad*.46+.19+want*.18;
    for(const off of [0,side*.625,-side*.625,side*1.16,-side*1.16,side*1.66,-side*1.66]){
      const theta=yaw+off,nx=x+sin(theta)*step,nz=z+cos(theta)*step;
      const q={x:nx,z:nz};
      bound(p,q,rad+.34);
      let free=.676-3.8*hypot(q.x-nx,q.z-nz);
      for(const b of herd)if(b!==a&&b.pen===p.id&&abs(b.x-x)<3&&abs(b.z-z)<3)
        free=min(free,separation(a,b,nx,nz,.977));
      const score=min(.415,free)-.234*abs(off)-(off*side<0?.083:0);
      if(score>best){best=score;bias=off;room=free;}
      if(!off&&free>.337)break;
    }
    if(bias)a.hand=Math.sign(bias);else if(room>.36)a.hand=0;
    yaw+=bias;
    want*=smooth(-.07,.25,room);
    if(room<.03&&!panic)a.wait=-8.7;
  }
  const delta=angDiff(a.face,yaw);
  const rot=clamp(delta*4.32,panic?-4.56:-2.23,panic?4.56:2.23);
  a.turn=(a.turn||0)+(rot-(a.turn||0))*(1-Math.exp(-dt*11.2));
  if(awake)a.face+=a.turn*dt;
  want*=smooth(-.144,.878,cos(delta));
  a.pace=(a.pace||0)+(want-(a.pace||0))*(1-Math.exp(-dt*(stroke?17.4:panic?9.57:6.54)));
  if(!awake)a.pace=0;
  if(a.pace>.018){
    W.move(a,sin(a.face)*a.pace*dt,cos(a.face)*a.pace*dt,rad*.865);
    bound(p,a,rad+.343);
    // Test the *actual* step separately from the look-ahead prediction.
    // If both shoulders are blocked, pause instead of shoving a sleeper.
    for(const b of herd){
      if(b===a||b.pen!==a.pen||abs(b.x-a.x)>2.31||abs(b.z-a.z)>2.31)continue;
      const near=hypot(b.x-a.x,b.z-a.z);
      if(near<(rad+size(b))*1.025&&near<hypot(b.x-x,b.z-z)){
        a.x=x;a.z=z;a.wait=-8.7;break;
      }
    }
  }
  if(!stroke&&dist<1.863&&hypot(a.x-P.x,a.z-P.z)<min(.26+rad*.817,dist)){
    a.x=x;a.z=z;a.wait=-8.7;
  }
  a.speed=hypot(a.x-x,a.z-z)/max(.0001,dt);
  a.phase+=a.speed*dt*4;
  a.y=W.heightAt(a.x,a.z);
  const bite=settling&&abs(angDiff(a.face,meal.face))<.22&&a.speed<.18;
  if(bite){
    if(!a.sip||a.sip.kind!==meal.kind)a.sip={...meal.reach,kind:meal.kind,w:0};
    meal.left-=dt;
    if(meal.kind==='water'){
      const wave=.37+.32*sin(4.3*meal.left);
      meal.station.wave=max(meal.station.wave||0,wave);
    }
  }
  if(a.sip){
    a.sip.w+=((bite?1:0)-a.sip.w)*-Math.expm1(-dt*(bite?4.6:6.55));
    if(!bite&&a.sip.w<.002)a.sip=null;
  }
  a.graze=!meal&&!a.sip&&awake&&!bed&&!watch&&!panic&&a.wait>.31&&a.speed<.124;
};
})(window.G);
