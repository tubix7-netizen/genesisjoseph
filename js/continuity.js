/* 약속의 길 · 요셉이 직전에 하던 동작에서 이어 간다.
 * Keep the last visible pose across changes of camera, costume, task and prop.
 * Input, collision, interaction targets and camera aim keep their own timing.
 */
'use strict';
(function(G){
const B=G.HBI, M=G.Motion, H=G.Human, X=M?.Muscle;
if(!B||!X||!H||/[?&]continuity=0\b/.test(location.search))return;
const C=G.Continuity={}, {clamp,angDiff,lerp}=G,{abs,sign,min,max,hypot,PI,sin,cos}=Math;
const s=(a,b,x)=>{const u=clamp((x-a)/(b-a),0,1);return u*u*(3-2*u);};
const fast=/^(swing|thrust|dodge|stagger|shoot|sling|cast|hit|knock|climb|fallen)/;
const work=/^(chop|hoe|mine|harvest|reap|saw|dig|hammer|tapDoor|latch)/;
const time=d=>.122+.136*abs(d);
function state(r){
  const n=r.rot.length;
  return r.flow={valid:false,rot:new Float32Array(n),speed:new Float32Array(n),
    off:new Float32Array(3),vel:new Float32Array(3),
    v:new Float64Array(3),face:0,omega:0,spin:0,step:0};
}
C.reset=p=>{
  if(p.rig){p.rig.flow=null;p.rig.continuous=false;}
  p.actionTurn=null;
};
// Work begins as he comes round to face it. Only a large turn needs a
// separate lead-in. Do not change the number or timing of repeated strikes.
C.prepare=(p,angle)=>{
  const d=abs(angDiff(p.rig.flow?.face??p.face,angle));
  p.actionTurn=d>.68?{key:p.act,remain:max(0,time(d)*.8-.127)}:null;
};
C.actionTime=(p,dt)=>{
  const q=p.actionTurn;
  if(!q)return dt;
  if(q.key!==p.act){p.actionTurn=null;return dt;}
  q.remain-=dt;
  if(q.remain>0)return 0;
  p.actionTurn=null;
  return -q.remain;
};
// A hard cut in a film that asks for a new posture (rig.cut) gets it at once:
// he was still standing, his head out of the picture, while the new shot
// already showed him on his knees beside the sick man.
const filmCut=r=>{const c=r.cut&&G.Cine&&G.Cine.on&&G.Cine,sh=c&&c.t<.1&&c.shots&&c.shots[c.i];return !!(sh&&sh.cut);};
C.begin=(p,st,dt)=>{
  const r=p.rig, f=r.flow||state(r);
  const heading=p.face;
  // A shot change in the same place is not a change of pose. Only a real
  // location change (new scene, a warp, loading a save) starts a new path.
  const far=!f.valid||hypot(p.x-f.x,p.z-f.z)>max(.91,dt*19.5)||abs(p.y-f.y)>1.07||filmCut(r);
  r.continuous=!far;
  if(far){
    f.face=heading;f.omega=f.spin=f.step=0;
    f.speed.fill(0);f.vel.fill(0);
  }
  f.x=p.x;f.y=p.y;f.z=p.z;
  const from=f.face;
  if(p.actionTurn&&p.actionTurn.key!==p.act)p.actionTurn=null;
  const ride=p.ride||p.board?.w&&(!p.board.up||p.board.t>.32)||st.ride||G.Game.S()?.q?.riding;
  const rapid=fast.test(st.act)||p.dodgeT>0;
  dt=clamp(dt,.001,.067);
  if(ride){
    f.omega=0;
    f.face=heading;
  }else{
    // Steer the displayed frame toward desired motion. A sudden target
    // reversal first unloads the planted foot. Include half a frame of
    // stopping distance, so the last step can be taken without a snap.
    const d=angDiff(from,heading);
    const bound=rapid?16.5:p.spd>2?9.95:st.air?9.15:7.42;
    const ramp=rapid?216:p.spd>2?106:68;
    const slow=ramp*1.27,h=slow*dt*.5;
    const desired=sign(d)*min(bound,abs(d)/dt,Math.sqrt(h*h+2*slow*abs(d))-h);
    const change=(f.omega*d<0?ramp*1.9:abs(f.omega)>abs(desired)?slow:ramp)*dt;
    f.omega+=clamp(desired-f.omega,-change,change);
    if(abs(d)<.00004||f.omega*d>0&&abs(f.omega)*dt>abs(d))f.omega=d/dt;
    f.face=from+f.omega*dt;
  }
  const da=angDiff(from,f.face);
  f.face=heading+angDiff(heading,f.face);
  f.spin=lerp(f.spin,clamp(da/max(.001,dt),-11,11),-Math.expm1(-dt*21));
  f.step+=abs(da);
  st.face=f.face;
  if(p.actionTurn?.key===st.act)st.act=null;
  return f.face;
};
function pivot(r,st,f,dt){
  const upright=!st.ride&&!st.sit&&!st.sleep&&!st.kneel&&!st.air&&!st.swim;
  const k=upright&&!st.act?s(1.38,5.1,abs(f.spin))*(1-s(.37,1.93,st.speed||0)):0;
  if(k<.001)return;
  const a=f.step*3.93,lean=sign(f.spin)*k;
  // Look first, let the shoulders follow. The inside foot carries weight
  // while the outside heel peels off the ground, then swap the two.
  r.rot[3*B.head+1]+=.145*lean;
  r.rot[3*B.chest+1]+=.113*lean;
  r.rot[3*B.pelvis+1]-=.064*lean;
  r.rot[3*B.pelvis+2]+=.017*lean*cos(a);
  for(let j=0;j<2;j++){
    const lift=max(0,sin(a+PI*j))*k;
    const leg=(j?B.thighR:B.thighL)*3,calf=(j?B.shinR:B.shinL)*3;
    r.rot[leg]-=.206*lift;
    r.rot[calf]+=.363*lift;
    r.rot[leg+1]+=.115*lean*lift;
    r.rot[(j?B.footR:B.footL)*3]-=.157*lift;
  }
}
// The main animator already follows the locomotion and gesture curves.
// Guard the final pose (after gaze, inverse kinematics and prop grips) only
// when its change is too large for the available frame time. Work on the
// shortest arc in SO(3), so angles crossing ±pi do not turn a wrist around.
function rotation(r,f,j,dt,rate,accel){
  const i=j*3,v=f.v,m=f.speed,a=f.rot;
  const theta=X.delta(r,a,i,v);
  if(theta<.00001){m[i]=m[i+1]=m[i+2]=0;return;}
  const d=1/dt;
  const x=v[0]*d,y=v[1]*d,z=v[2]*d;
  let vx=x,vy=y,vz=z;
  const dv=hypot(x-m[i],y-m[i+1],z-m[i+2]);
  if(dv>accel*dt){
    const k=accel*dt/dv;
    vx=lerp(m[i],x,k);vy=lerp(m[i+1],y,k);vz=lerp(m[i+2],z,k);
    // When a gesture reverses or is cancelled let the velocity die before
    // continuing in the other direction. Never overshoot the new target.
    if(vx*x+vy*y+vz*z<0){vx=vy=vz=0;}
  }
  const len=hypot(vx,vy,vz);
  const cap=min(rate,theta*d,Math.sqrt(2.05*theta*accel));
  if(len>cap){
    const k=cap/len;vx*=k;vy*=k;vz*=k;
  }
  if(dv>accel*dt||len>cap){
    r[i]=a[i];r[i+1]=a[i+1];r[i+2]=a[i+2];
    X.rotate(r,a,i,vx*dt,vy*dt,vz*dt);
  }
  m[i]=vx;m[i+1]=vy;m[i+2]=vz;
}
function offset(r,f,dt,fastMotion){
  const d=r.off,v=f.vel,x=f.off;
  for(let i=0;i<3;i++){
    const diff=d[i]-x[i],rate=fastMotion?7.1:i===1?2.39:1.99;
    const a=(fastMotion?114:43)*dt;
    const target=clamp(diff/dt,-rate,rate);
    const next=clamp(target,v[i]-a,v[i]+a);
    v[i]=diff<0?clamp(next,diff/dt,0):clamp(next,0,diff/dt);
    d[i]=x[i]+v[i]*dt;
  }
}
C.end=(p,st,dt)=>{
  const r=p.rig,f=r.flow;
  if(!f)return;
  const pose=r.rot;
  if(r.continuous){
    dt=clamp(dt,.001,.067);
    pivot(r,st,f,dt);
    // The stroke of a tool is meant to be quick: held to the pace of a gesture
    // the axe came down a third of a second after the block had split.
    const rapid=fast.test(st.act)||st.air||st.landT>0||!!G.Motion.blow?.(st);
    const manual=work.test(st.act);
    const winding=manual&&st.actT>.215&&st.actT<.8;
    const turning=s(2,7,abs(f.spin));
    // The gait solver has already matched support time to ground speed.
    // Ease the acceleration budget up with cadence. Dropping the limit in
    // a single frame let a bent knee catch up all at once after a stop.
    const stride=!st.act&&!st.crouch&&!st.ride&&!st.swim&&!rapid&&r.lm?.mode==='move'
      ? s(1.62,4.37,st.speed) : 0;
    for(let j=0;j<r.n;j++){
      if(j===B.eyes||j===B.mouth||j===B.cape||j===B.back)continue;
      const arm=j>=3&&j<=6,leg=j>=7&&j<=10||j>=17,wrist=j===11||j===12;
      const rate=rapid?26:leg?15.5+1.6*stride:arm?(winding?16:9.2-2.8*turning):wrist?12:j===B.head?5.86:5.21;
      const acc=rapid?590:leg?295+925*stride:arm&&winding?347:wrist?186:arm?128-37*turning:98;
      rotation(pose,f,j,dt,rate,acc);
    }
    offset(r,f,dt,rapid);
  }
  f.rot.set(pose);f.off.set(r.off);f.valid=true;
};
// Contact is measured on the final pose, including the wrists, the two
// bends of the knee and the hand beyond its wrist joint. A shoulder turn
// moves the entire chain rigidly, preserving the elbow, fingers and grip.
const limbs=new Float64Array(4*9), probes=new Float64Array(12*4);
function limb(k,a,b,r,t){
  const v=limbs,i=k*9;
  const x=b[12]-a[12],y=b[13]-a[13],z=b[14]-a[14];
  v[i]=a[12];v[i+1]=a[13];v[i+2]=a[14];
  v[i+3]=x;v[i+4]=y;v[i+5]=z;v[i+6]=1/max(.00001,x*x+y*y+z*z);
  v[i+7]=r;v[i+8]=t-r;
}
function probe(i,x,y,z,r){
  const q=probes;i*=4;
  q[i]=x;q[i+1]=y;q[i+2]=z;q[i+3]=r;
}
function contactDepth(origin,ux,uz,angle){
  const v=limbs,q=probes,c=cos(angle)-1,sn=sin(angle);
  let depth=-1;
  for(let i=0;i<q.length;i+=4){
    const x=q[i],y=q[i+1],z=q[i+2],u=x*ux+z*uz;
    const shift=c*u-sn*y;
    const ax=origin[12]+x+ux*shift,ay=origin[13]+y+y*c+sn*u,az=origin[14]+z+uz*shift;
    for(let j=0;j<v.length;j+=9){
      const dx=ax-v[j],dy=ay-v[j+1],dz=az-v[j+2];
      const px=v[j+3],py=v[j+4],pz=v[j+5];
      const t=clamp((dx*px+dy*py+dz*pz)*v[j+6],0,1);
      const a=dx-t*px,b=dy-t*py,d=dz-t*pz;
      const dd=a*a+b*b+d*d;
      if(dd<.0324)depth=max(depth,q[i+3]+v[j+7]+t*v[j+8]-Math.sqrt(dd));
    }
  }
  return depth;
}
function turnArm(r,i,origin,ux,uz,c,sn){
  const a=r.world[i],b=r.bones;
  for(let j=0;j<16;j+=4){
    const x=a[j]-(j===12?origin[12]:0),y=a[j+1]-(j===12?origin[13]:0),z=a[j+2]-(j===12?origin[14]:0);
    const u=x*ux+z*uz,shift=c*u-sn*y;
    a[j]+=ux*shift;a[j+1]+=y*c+sn*u;a[j+2]+=uz*shift;
  }
  const index=i*16,bind=r.def[i];
  for(let j=0;j<12;j++)b[index+j]=a[j];
  for(let j=0;j<3;j++)b[index+12+j]=a[12+j]-bind[2]*a[j]-bind[3]*a[4+j]-bind[4]*a[8+j];
}
const paths=[0,.46,.89,1.21,1.55,-.6,-1.16,-1.56];
C.clearance=(r,st,dt)=>{
  if(!r.flow||r.n<19)return;
  const w=r.world,f=r.flow,yaw=f.face,c=cos(yaw),sn=sin(yaw);
  const entry=!r.continuous;
  const legs=f.legSpace||(f.legSpace=[{amount:0,axis:0},{amount:0,axis:0}]);
  limb(0,w[B.thighL],w[B.shinL],.097,.068);
  limb(1,w[B.thighR],w[B.shinR],.097,.068);
  limb(2,w[B.shinL],w[B.footL],.067,.048);
  limb(3,w[B.shinR],w[B.footR],.067,.048);
  for(let j=0;j<2;j++){
    const mem=legs[j],side=j?-1:1;
    const A=j?B.uArmR:B.uArmL,F=j?B.fArmR:B.fArmL,H=j?B.handR:B.handL;
    const a=w[A],b=w[F],h=w[H];
    for(let k=0;k<8;k++){
      const u=k/8;
      probe(k,lerp(b[12],h[12],u)-a[12],lerp(b[13],h[13],u)-a[13],
        lerp(b[14],h[14],u)-a[14],.058-.012*u);
    }
    for(let k=0;k<=3;k++){
      const u=k*.038;
      probe(8+k,h[12]-a[12]-h[4]*u,h[13]-a[13]-h[5]*u,h[14]-a[14]-h[6]*u,.046);
    }
    const depth=contactDepth(a,0,0,0);
    let axis=mem.axis,target=0;
    if(depth>0&&!st.ladder&&!st.petting&&!st.ride&&!st.swim&&!(j&&st.tool)){
      // Prefer a small lift across a raised knee, an outward swing past
      // the hip, and the previous route when the two are nearly equal.
      const knee=w[j?B.shinR:B.shinL],hip=w[j?B.thighR:B.thighL];
      const prefer=1.49*s(-.31,-.02,knee[13]-hip[13]);
      let best=Infinity;
      for(const path of paths){
        const x=c*side*cos(path)+sn*sin(path),z=-sn*side*cos(path)+c*sin(path);
        const diff=abs(path-mem.axis);
        const bias=.074*abs(path-prefer)+(entry?0:min(.24,mem.amount*1.7)*diff);
        if(bias>=best)continue;
        let angle=0,d=depth;
        for(let k=0;k<8 && angle<.62 && d>.0002;k++){
          const step=clamp(d*2.3,.006,.113);
          angle+=step;
          const next=contactDepth(a,x,z,angle);
          if(next<=0&&next<d-.0003){
            angle-=step*clamp(-next/(d-next),0,.9);
            d=contactDepth(a,x,z,angle);
            if(d<.0008)break;
          }else{
            if(next>d+.005&&angle>.15){d=next;break;}
            d=next;
          }
        }
        const score=bias+angle+max(0,d)*14;
        if(score<best){best=score;axis=path;target=min(.64,angle);}
      }
    }
    const rate=clamp(dt,.001,.056);
    mem.axis=entry||mem.amount<.012?axis:mem.axis+clamp(axis-mem.axis,-rate*10,rate*10);
    mem.amount=entry?target:mem.amount+clamp((target-mem.amount)*(1-Math.exp(-rate*(target>mem.amount?76:22))),-rate*3.5,rate*6.25);
    if(mem.amount<.0004){mem.amount=0;continue;}
    const x=c*side*cos(mem.axis)+sn*sin(mem.axis),z=-sn*side*cos(mem.axis)+c*sin(mem.axis);
    // When the wrist rolls over a bent thigh the preferred arc can
    // change mid-blend. Clear the intermediate arc before relaxing.
    if(target>0&&abs(axis-mem.axis)>.005){
      let d=contactDepth(a,x,z,mem.amount);
      for(let k=0;k<4&&d>.0005&&mem.amount<.62;k++){
        const next=min(.63,mem.amount+clamp(2.3*d,.002,.058));
        const free=contactDepth(a,x,z,next);
        if(free>=d)break;
        mem.amount=free<0?lerp(mem.amount,next,d/(d-free)):next;
        d=free;
      }
    }
    const ca=cos(mem.amount)-1,sa=sin(mem.amount);
    turnArm(r,F,a,x,z,ca,sa);turnArm(r,H,a,x,z,ca,sa);turnArm(r,A,a,x,z,ca,sa);
  }
};
})(window.G);
