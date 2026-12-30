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
C.begin=(p,st,dt)=>{
  const r=p.rig, f=r.flow||state(r);
  const heading=p.face;
  // A shot change in the same place is not a change of pose. Only a real
  // location change (new scene, a warp, loading a save) starts a new path.
  const far=!f.valid||hypot(p.x-f.x,p.z-f.z)>max(.91,dt*19.5)||abs(p.y-f.y)>1.07;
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
    const rapid=fast.test(st.act)||st.air||st.landT>0;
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
})(window.G);
