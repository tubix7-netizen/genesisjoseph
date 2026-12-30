/* 약속의 길 · 요셉의 도약
   Use the actual flight, including a short tap, a change of direction or a high
   landing. The controller owns the trajectory. Nothing here delays the jump. */
'use strict';
(function(G) {
const B=G.HBI,H=G.Human,{clamp,lerp}=G,{min,max,abs,sin,cos,sqrt}=Math;
const J=G.JumpMotion={};
const ease=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t);};

J.frame=(p,st,dt)=>{
  const r=p.rig;
  let a=r.flight;
  if(G.Game.cineOn || G.Game.mode!=='play' || !H || r.n<19 || r.cut || st.act || st.swim ||
     st.sit || st.kneel || st.sleep || st.ride || st.carry || st.landT || st.hurt ||
     p.climb || p.board || p.downed || p.knock || p.dodgeT>0 || p.atk || p.stag || p.roll ||
     r.flow && !r.continuous) return r.flight=null;

  if(st.air) {
    if(!a || a.landed){
      const l=r.rot[B.thighL*3],right=r.rot[B.thighR*3];
      // Continue a stride with the advancing knee. From rest, push off the
      // weighted foot left by the last landing.
      const lead=st.speed>.86 && abs(l-right)>.15 ? (l<right?1:-1) : -(r.lastLead||-1);
      a=r.flight={lead,t:0,speed:max(0,p.vy),
        left:0,right:0,down:0,force:0,touch:false,landed:false,age:0};
    } else a.t+=dt;
    a.down=max(a.down,-p.vy);
    // Time to contact. The stone course has a known endpoint. Elsewhere a
    // height sample under the moving foot also follows steps and walk-offs.
    if(p.leap)a.leftT=max(0,p.leap.time-p.leap.t);
    else if(p.vy>=0)a.leftT=.29+p.vy/24;
    else {
      const floor=G.Game.EP().floor?.(p.x,p.z,G.Game.S())??G.Game.W().heightAt(p.x,p.z);
      a.leftT=(p.vy+sqrt(p.vy*p.vy+68*max(0,p.y-floor)))/34;
    }
    const sweep=ease(.126,.425,a.t);
    a.drive=ease(0,.195,a.t)*(1-.18*sweep)*ease(.014,.252,a.leftT);
    a.weight=1;
  } else {
    if(!a)return null;
    if(!a.landed){
      a.landed=true;
      a.leftT=0;a.drive=0;
      a.touch=a.down>2.55;
      a.force=clamp((a.down-1.6)/7,.18,1);
      r.lastLead=a.lead;
      // On stepped landings speed can still contain the horizontal speed
      // from the last airborne frame. Let the planted foot settle first.
      a.ledge=p.balance>0;
      a.duration=a.ledge?.357:lerp(.336,.175,ease(1.2,4.5,st.speed));
    } else {
      a.touch=false;
      a.age+=dt;
    }
    if(a.age>=a.duration)return r.flight=null;
    a.weight=1-ease(.23,1,a.age/a.duration);
  }
  return a;
};

const mix=(r,i,k,x,y,z)=>{
  const rot=r.rot,o=i*3;
  rot[o]=lerp(rot[o],x,k);
  rot[o+1]=lerp(rot[o+1],y,k);
  rot[o+2]=lerp(rot[o+2],z,k);
};
J.pose=(r,st)=>{
  const a=st.flight,side=a.lead,k=a.weight,t=a.t,age=a.age;
  const step=a.speed<1.5;
  const spring=step?0:ease(-.009,.152,t)*(1-ease(.148,.399,t));
  const knee=a.drive*(step?.32:.98);
  const reach=ease(.22,.013,a.leftT);
  const roll=ease(.12,.008,a.leftT)*(1-ease(.008,.094,age));
  const absorb=a.force*ease(0,.103,age)*(1-ease(.103,.31,age));
  const catchUp=a.force*ease(-.047,.129,age-a.leftT);
  const forward=.084+.126*knee+.07*reach+.213*absorb;
  const sway=side*(.028+.038*knee-.026*reach);
  const pickup=ease(0,.108,t);
  // The pelvis and chest turn in opposition. Head pitch follows the next
  // foothold without inheriting the whole forward pitch of the trunk.
  mix(r,B.pelvis,k,.031+.055*knee+.041*absorb,-side*(.085*knee+.034*roll),sway*.33);
  mix(r,B.chest,k,forward,side*(.161*knee+.045*roll),-sway);
  mix(r,B.head,k,-.66*forward+.115*reach-.032*spring,(st.look||0)*.55-side*.06*knee,.42*sway);
  r.off[0]=lerp(r.off[0],side*(.018*roll-.016*absorb),k);
  r.off[1]=lerp(r.off[1],-.038*(1-pickup)-.042*reach-.129*absorb,k);
  r.off[2]=lerp(r.off[2],.018*knee-.041*absorb,k);

  for(let i=0;i<2;i++) {
    const s=i?-1:1,first=s===side;
    // The knee leads, then the rear heel folds. Spread the contacts in
    // time. The first ankle rolls down from the ball of the foot.
    const foot=i?B.footR:B.footL;
    const leg=i?B.thighR:B.thighL,calf=i?B.shinR:B.shinL;
    const fold=first?knee:a.drive*(step?.35:1);
    const pitch=first?.095+.19*knee+.099*roll:.24+.56*fold+.031*roll;
    const toe=lerp(pitch,0,ease(first?.004:.022,first?.079:.112,age));
    if(i)a.right=toe;else a.left=toe;
    const lift=first?-.41-.86*knee:-.30+.3*fold-.12*spring;
    mix(r,leg,k,lift,.026*s,.058*s);
    mix(r,calf,k,first?.65+.816*knee:.67+.61*fold,0,0);
    const plant=ease(first?.26:.214,first?.023:.002,a.leftT);
    if(plant>0){
      const late=first?0:.033*(1-ease(.006,.069,age));
      const local=first?.099:-.087;
      const z=lerp(local,first?.04:.008,ease(.06,.3,age));
      const height=r.def[foot][3]*cos(toe)+.174*sin(toe)+late;
      H.plant(r,i?'R':'L',[r.def[foot][2]+s*.029,height,z],k*plant);
    }
    // The free arm opposite the raised knee comes forward. Both sweep back
    // through the apex and forward again as the knees accept the weight.
    if(i && (st.staff || st.torch || st.tool || st.ready))continue;
    const arm=i?B.uArmR:B.uArmL,elbow=i?B.fArmR:B.fArmL;
    const swing=first?.018-.19*spring:-.076-.956*spring;
    const sweep=ease(.142,.464,t)*(.352+.156*reach);
    const outward=(first?.278:.168)+.19*knee+.184*reach;
    const bend=(first?.51:.698)+.298*spring-.156*reach+.243*catchUp;
    mix(r,arm,k,swing+sweep-(first?.87:.91)*catchUp,s*(.11-.24*spring),s*(outward-.163*absorb));
    mix(r,elbow,k,-bend,-s*(.162+.192*absorb),-s*.082);
    mix(r,i?B.handR:B.handL,k,-.15+.243*sweep,s*.051,-s*.065);
  }
};

// After smoothing, measure heel and toe on the visible skeleton. Bring the
// lower sole to the surface without changing the physics or camera height.
function clearance(m,p,st) {
  let d=Infinity;
  for(let i=0;i<2;i++){
    const dz=i?.174:-.052;
    const x=m[12]-.072*m[4]+dz*m[8],z=m[14]-.072*m[6]+dz*m[10];
    const h=m[13]-.072*m[5]+dz*m[9];
    const floor=st.gnd?p.y+clamp(G.Game.W().heightAt(x,z)-p.y,-.16,.16):p.y;
    d=min(d,h-floor);
  }
  return d;
}
J.contact=(p,st)=>{
  const a=st.flight;
  if(st.air && a.leftT>.155 && a.t>.064)return;
  const r=p.rig;
  const d=min(clearance(r.world[B.footL],p,st),clearance(r.world[B.footR],p,st));
  const w=st.air?max(1-ease(.003,.064,a.t),ease(.155,.008,a.leftT)):
    a.ledge?1-ease(.227,a.duration,a.age):1-ease(.45,1,a.age/a.duration);
  const dy=clamp(.002-d,-.13,.17)*w;
  if(abs(dy)<.0002)return;
  for(let i=0;i<r.n;i++){
    r.world[i][13]+=dy;
    r.bones[i*16+13]+=dy;
  }
};
})(window.G);
