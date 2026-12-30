/* 약속의 길 · 요셉의 도약
   The controller owns the flight. The weight transfer, tuck, arm swing and
   landing are sampled from that flight, including an early release. */
'use strict';
(function(G) {
const B=G.HBI,H=G.Human,{clamp,lerp}=G,{min,max,abs,sin,cos,sqrt,PI}=Math;
const J=G.JumpMotion={};
const ease=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t);};

// Bend while the feet are still bearing weight. A held button changes
// the height, never the time of the push or the cost of a single jump.
J.cancel=p=>{
  p.jumpLoad=p.jumpAir=null;p.jumpBuf=0;p.jumpTap=p.jumpCut=false;
  if(p.rig)p.rig.flight=null;
};
J.push=(p,dt,allowed,held)=>{
  if(p.grounded)p.jumpAir=null;
  if(!allowed){p.jumpLoad=null;p.jumpBuf=0;return false;}
  if(!p.jumpLoad&&p.jumpBuf>0&&(p.grounded||p.coyote>0)){
    if(p.crouch)G.Vitals?.crouch(false);
    const run=ease(.65,6.25,p.spd);
    p.jumpLoad={t:0,duration:lerp(.214,.142,run),run};
  }
  const load=p.jumpLoad;
  p.jumpBuf=load?0:max(0,p.jumpBuf-dt);
  if(!load)return false;
  load.t+=dt;
  // A final step off a ledge spends the buffered push immediately.
  if(p.grounded && load.t<load.duration)return false;
  const heavy=G.Phys?.held?.K.m>=15;
  const h=heavy?.282:lerp(.418,.558,load.run);
  const air=p.jumpAir={up:15.2,down:18.4,cut:26.7,base:p.y};
  p.vy=sqrt(2*air.up*h);
  p.jumpCut=!held;p.jumpTap=false;p.jumpLoad=null;p.coyote=0;
  p.stam-=6;
  return true;
};

const ascend=p=>p.jumpCut?(p.jumpAir?.cut||52):(p.jumpAir?.up||24);
const descend=p=>p.jumpAir&&p.y>=p.jumpAir.base-.33 ? p.jumpAir.down:34;

// Only authored rails and the fallen trunk support this move. Probe the
// landing lane before committing. Gates and other walls stay solid.
J.rail=(p,w,mag,dx,dz)=>{
  if(p.carry||p.holdProp||p.atk||G.Phys?.held||p.dodgeT>0||
    G.Game.EP().noClimb?.(p.x,p.z,G.Game.S()))return;
  for(const c of w.near(p.x,p.z)){
    if(!c.on||!c.rail)continue;
    const x=p.x-c.x,z=p.z-c.z;
    const lx=x*c.ca-z*c.sa,lz=x*c.sa+z*c.ca,d=abs(lz);
    const s=lz>0?-1:1,nx=s*c.sa,nz=s*c.ca;
    const trunk=c.rail==='log',facing=sin(p.face)*nx+cos(p.face)*nz;
    // At the log a tap from a standstill works while facing the wood.
    // The other side must still be walkable for the full landing stride.
    if(trunk){
      if(abs(lx)>c.hw-.35||d<.53||d>(mag<.19?1.25:1.96)||
         (mag<.19?facing<.62:dx*nx+dz*nz<.51)||abs(p.y-c.y0)>.52)continue;
    }else if(mag<.34||abs(lx)>c.hw-.56||d<.49||d>1.13||dx*nx+dz*nz<.79||
       facing<.72||abs(p.y-c.y0)>.18)continue;
    const dist=d+(trunk?max(1.09,min(1.31,d)) : max(.76,d)),bar=trunk?c.y1:c.y0+.938;
    const test={jumpAir:{rail:{c}}};
    for(let i=1;i<=7;i++){
      test.x=p.x+nx*dist*i/7;test.z=p.z+nz*dist*i/7;
      const y=w.heightAt(test.x,test.z);
      if(abs(y-p.y)>(trunk?.544:.15) || w.slopeAt(test.x,test.z)>(trunk?.575:.48))return;
      w.collide(test,.413,y);
      if(test.hit)return;
    }
    const air=p.jumpAir;
    air.up=12.6;air.down=14.4;
    const apex=trunk?clamp(bar-p.y-.206,.43,.606):bar-p.y-.362;
    p.vy=sqrt(2*air.up*apex);
    const time=p.vy/air.up+sqrt(2*(p.y+apex-w.heightAt(test.x,test.z))/air.down);
    air.rail={c,nx,nz,bar,d,dist,time,t:0,along:0,trunk};
    p.jumpCut=false;
    return;
  }
};
J.steerRail=(p,dt)=>{
  const v=p.jumpAir.rail;
  if(p.knock||p.downed||p.climb||p.swim){p.jumpAir=null;return;}
  v.t+=dt;
  const u=min(1,v.t/v.time);
  const step=v.dist*(.56*u+.44*ease(.04,.905,u));
  const speed=dt>0?(step-v.along)/dt:0;
  p.vx=v.nx*speed;p.vz=v.nz*speed;v.along=step;
  p.face=Math.atan2(v.nx,v.nz);
};
J.integrate=(p,dt)=>{
  // Split the frame crossing the apex so even a short tap is stable
  // on a 24 Hz phone. Falling from a cliff keeps the usual terminal arc.
  if(!p.jumpAir){
    const g=p.vy<0?34:ascend(p);
    p.y+=(p.vy-.5*g*dt)*dt;p.vy-=g*dt;return;
  }
  const up=ascend(p),t=p.vy>0?min(p.vy/up,dt):0;
  if(t>0){p.y+=(p.vy-.5*up*t)*t;p.vy=max(0,p.vy-up*t);}
  const down=descend(p),rest=dt-t;
  p.y+=(p.vy-.5*down*rest)*rest;p.vy-=down*rest;
};

// At the end of a stride carry the advancing leg through. From rest, take
// the weight on the leg that caught the previous landing.
function launch(p,st,r) {
  const l=r.rot[B.thighL*3],right=r.rot[B.thighR*3];
  const lead=st.speed>.86 && abs(l-right)>.15 ? (l<right?1:-1) : -(r.lastLead||-1);
  const run=ease(1,6.4,st.speed),step=p.vy<1.5;
  const z=r.mz;
  return {lead,t:0,speed:max(0,p.vy),run,step,ledge:!!p.leap,
    stride:step?.37:p.leap?.73:ease(.32,3.9,st.speed),
    short:p.jumpCut?1:0,startY:p.y,airSpeed:p.vy,
    entry:r.rot.slice(),velocity:z?.vel.slice(),origin:r.off.slice(),
    left:0,right:0,down:0,force:0,touch:false,landed:false,age:0};
}

// Use the same two gravities as the controller. A tap reduces both the
// remaining climb and the distance to descend even before the apex.
function remaining(p) {
  if(p.leap)return max(0,p.leap.time-p.leap.t);
  const floor=p.supportY??G.Game.W().heightAt(p.x,p.z);
  const up=max(0,p.vy)/ascend(p),down=min(0,p.vy),g=descend(p);
  const h=max(0,p.y-floor+.5*p.vy*up);
  return up+(down+sqrt(down*down+2*g*h))/g;
}

function land(a,r,p,st) {
  a.landed=true;a.leftT=0;
  a.down=max(a.down,p.impactSpeed||0);
  a.touch=a.down>2.55||!!a.pushed;
  a.force=clamp((a.down-1.6)/7,.18,1);
  r.lastLead=a.lead;
  a.ledge=p.balance>0;
  a.carry=a.ledge?0:ease(.45,3.25,st.speed);
  a.duration=lerp(a.ledge?.36:.33,.185,a.carry);
  a.travel=0;a.x=p.x;a.z=p.z;
  if(a.carry && r.lm?.mode==='move'){
    // The foot that's reaching the ground starts the next stance. The other
    // can pass it straight away without first coming to rest alongside it.
    const angle=PI*.5+(a.lead===1?0:PI)-st.phase-r.lm.ext;
    r.lm.ext+=Math.atan2(sin(angle),cos(angle));
  }
}

J.frame=(p,st,dt)=>{
  const r=p.rig;
  let a=r.flight;
  if(G.Game.cineOn || G.Game.mode!=='play' || !H || r.n<19 || r.cut || st.act || st.swim ||
     st.sit || st.kneel || st.sleep || st.ride || st.carry || st.landT || st.hurt ||
     p.climb || p.board || p.downed || p.knock || p.dodgeT>0 || p.atk || p.stag || p.roll ||
     r.flow && !r.continuous) return r.flight=null;

  if(p.jumpLoad && !st.air){
    if(a?.wind!==p.jumpLoad){
      a=r.flight=launch(p,st,r);
      a.wind=p.jumpLoad;
      if(st.speed>1.3) {
        // The foot already reaching out in front will take the load.
        const l=r.world[B.footL],q=r.world[B.footR];
        const separation=(l[12]-q[12])*sin(p.face)+(l[14]-q[14])*cos(p.face);
        if(abs(separation)>.054)a.lead=separation>0?-1:1;
      }
    }
    a.t=a.wind.t;
    a.weight=ease(.055,.56,a.t/a.wind.duration);
    return a;
  }
  if(st.air) {
    // A buffered jump or a press just beyond the edge can start a new
    // ascent without the renderer ever seeing the intervening ground.
    if(!a || a.wind || a.landed || p.vy>1.5 && a.airSpeed<=0) {
      const foot=a?.wind?a.lead:0;
      a=r.flight=launch(p,st,r);
      if(foot)a.lead=foot;
      a.pushed=!!p.jumpAir;
    } else a.t+=dt;
    a.airSpeed=p.vy;
    a.rail=p.jumpAir?.rail;
    if(a.rail)a.bar=a.rail.bar-p.y;
    a.down=max(a.down,-p.vy);
    if(p.jumpCut && p.vy>0)a.short=min(1,a.short+dt*12);
    a.leftT=remaining(p);
    a.weight=1;
  } else {
    if(!a||a.wind)return r.flight=null;
    if(!a.landed)land(a,r,p,st);
    else {
      a.touch=false;a.age+=dt;
      a.travel=Math.hypot(p.x-a.x,p.z-a.z);
    }
    if(a.age>=a.duration)return r.flight=null;
    a.weight=1-ease(.18,1,a.age/a.duration);
  }
  return a;
};

const mix=(r,i,k,x,y,z)=>{
  const rot=r.rot,o=i*3;
  rot[o]=lerp(rot[o],x,k);
  rot[o+1]=lerp(rot[o+1],y,k);
  rot[o+2]=lerp(rot[o+2],z,k);
};

// Cross the takeoff using the last displayed pose, not a fixed starting
// stance. The last few milliseconds of swing ease out into the new curve.
function entry(r,a,i,t) {
  if(a.t>=t)return;
  const k=ease(0,t,a.t),travel=a.t*(1-a.t/t);
  for(let c=i*3;c<i*3+3;c++){
    const v=clamp(a.velocity?.[c]||0,-7,7);
    r.rot[c]=lerp(a.entry[c]+travel*v,r.rot[c],k);
  }
}

function gather(r,st,a){
  const u=clamp(a.t/a.wind.duration,0,1),k=a.weight;
  const run=a.wind.run,move=ease(.32,3.9,st.speed);
  const bend=ease(0,.53,u)*(1-ease(.55,1,u));
  const push=ease(.54,1,u),side=a.lead;
  const lean=.07+.122*move+(.362-.118*run)*bend;
  // Hips go back over the heels. The free thigh and opposite elbow
  // then drive forward as the planted leg extends and rolls onto the toe.
  r.off[0]=lerp(r.off[0],-side*(.018+.023*move)*bend,k);
  r.off[1]=lerp(r.off[1],-(.177-.015*run)*bend,k);
  r.off[2]=lerp(r.off[2],-.088*bend+.028*push,k);
  mix(r,B.pelvis,k,.083*bend,-side*.081*move,side*.034*bend);
  mix(r,B.chest,k,lean,side*.113*move,-side*.036*bend);
  mix(r,B.head,k,-.78*lean,st.look||0,0);
  for(let i=0;i<2;i++){
    const s=i?-1:1,first=s===side,foot=i?B.footR:B.footL;
    const toe=(first?.16:.345)*push;
    const lift=first?move*ease(.25,.98,u):0;
    const pass=clamp((a.t-a.wind.duration*.55)*st.speed,-.314,.336);
    const z=first?lerp(.052,pass,move):lerp(-.067,-pass,move);
    const height=r.def[foot][3]*cos(toe)+.174*sin(toe)+lift*.262;
    const legK=k*(first?1-.56*move*(1-push):1);
    H.plant(r,i?'R':'L',[r.def[foot][2]+s*.024,height,z],legK);
    if(i){a.right=toe;a.rightK=legK;}else{a.left=toe;a.leftK=legK;}
    if(i && (st.staff||st.torch||st.tool||st.ready))continue;
    const swing=.067+(.61-.22*run)*bend-push*(first?.31-.55*move:.76);
    mix(r,i?B.uArmR:B.uArmL,k,swing,s*.096,s*(.158+.134*bend));
    mix(r,i?B.fArmR:B.fArmL,k,-.34-.24*run-.51*push,-s*.112,-s*.064);
  }
}
J.pose=(r,st)=>{
  const a=st.flight,side=a.lead,k=a.weight,t=a.t,age=a.age;
  if(a.wind)return gather(r,st,a);
  const q=a.short,run=a.run,stride=a.stride,small=a.step?0:1-.40*q;
  const inTime=a.step?.17:(.122+.025*run-.032*q);
  const legTime=lerp(.074,inTime,stride);
  const load=(1-ease(.051,.144-.037*q,t))*(a.pushed||a.step?0:1-.48*run);
  const rise=ease(.036,.214-.08*q,t);
  const drive=small*rise*ease(.038,.254-.085*q,a.leftT);
  const fold=small*ease(.09-.03*q,.278-.104*q,t)*ease(.055,.24-.089*q,a.leftT);
  const reach=ease(.24-.07*q,.015,a.leftT);
  const roll=ease(.118,.008,a.leftT)*(1-ease(.008,.111,age));
  const carry=a.landed?a.carry:a.ledge?0:ease(.45,3.25,st.speed);
  const absorb=a.force*ease(0,.096-.032*carry,age)*(1-ease(.096,.31,age));
  const spring=small*ease(.032,.192-.052*q,t)*(1-ease(.194-.064*q,.446-.147*q,t));
  const forward=.112+.127*stride+.271*load+.195*drive+.098*reach+.326*absorb;
  const twist=side*(.055+.094*stride)*(drive+.57*reach);
  const sway=side*(.019+.048*drive-.063*roll)+clamp(r.lm?.lean||0,-.07,.07);

  mix(r,B.pelvis,k,.034+.065*drive+.058*absorb,-twist,sway*.45);
  mix(r,B.chest,k,forward,twist*1.86,-sway);
  mix(r,B.head,k,-.78*forward+.087*reach-.042*spring,(st.look||0)*.55-.67*twist,.54*sway);
  r.off[0]=lerp(r.off[0],side*(.023*roll+.019*absorb),k);
  r.off[1]=lerp(r.off[1],-.11*load-.054*reach-(.133-.034*carry)*absorb,k);
  r.off[2]=lerp(r.off[2],.016*drive-.03*load-.041*absorb,k);
  if(t<.064){
    for(let j=0;j<3;j++)r.off[j]=lerp(a.origin[j],r.off[j],ease(0,.064,t));
  }
  entry(r,a,B.pelvis,inTime);entry(r,a,B.chest,inTime);entry(r,a,B.head,inTime);

  for(let i=0;i<2;i++) {
    const s=i?-1:1,first=s===side;
    const foot=i?B.footR:B.footL;
    const leg=i?B.thighR:B.thighL,calf=i?B.shinR:B.shinL;
    // The free knee drives up first. The trailing heel leaves later,
    // stays folded until contact and swings under the body on the exit.
    const pitch=first?.075+.24*drive+.069*roll:.20+.47*fold+.31*stride*reach;
    const toe=lerp(pitch,0,ease(first?.005:.037,first?.072:.118,age))*ease(.04,.11,t);
    const exit=carry*ease(first?.042:.004,first?.138:.115,age);
    const legK=k*(1-exit);
    if(i){a.right=toe;a.rightK=legK;}
    else {a.left=toe;a.leftK=legK;}
    const plant=ease(first?.254-.07*q:.207-.05*q,first?.02:0,a.leftT);
    const lift=first?-.32-(.857+.338*stride)*drive:-.27+.27*stride-(.55-.57*stride)*fold;
    mix(r,leg,legK*(1-plant),lift-.286*load,.021*s,.051*s);
    mix(r,calf,legK*(1-plant),first?.52+1.063*drive+.452*load:.62+1.01*fold+.35*load,0,0);
    if(plant>0 && legK>0){
      const settle=ease(.008,.116,age);
      const leadReach=.092+.202*carry+(a.ledge?.058:0);
      const behind=lerp(.115+.084*stride,.475,carry);
      const late=first?0:lerp((.081+.056*stride)*(1-settle),.202,carry);
      const z=first?leadReach-min(.57,a.travel||0):
        lerp(-behind,-.054,settle*(1-carry));
      const height=r.def[foot][3]*cos(toe)+.174*sin(toe)+late;
      H.plant(r,i?'R':'L',[r.def[foot][2]+s*.022,height,z],legK*plant);
    }
    entry(r,a,leg,legTime);entry(r,a,calf,legTime);

    // Keep the grip and torch upright. The free arm balances the torso,
    // opening in the descent, then drawing in a beat after the knees.
    if(i && (st.staff || st.torch || st.tool || st.ready))continue;
    const arm=i?B.uArmR:B.uArmL,elbow=i?B.fArmR:B.fArmL,wrist=i?B.handR:B.handL;
    const catchUp=ease(-.036,.135,age-a.leftT);
    const sweep=first?.15+.71*stride:-.068-.095*stride;
    const swing=.116+.43*load+(-.63+sweep)*spring+(first?-.536:.351)*reach;
    const outward=(first?.196:.154)+.18*drive+(first?.38:.255)*reach;
    const bend=(first?.63:.774)+.278*spring+.279*run-(first?.193:.342)*reach+.235*absorb;
    mix(r,arm,k,swing-(first?.39:.66)*catchUp,s*(.14-.18*spring),s*(outward-.149*absorb));
    mix(r,elbow,k,-bend,-s*(.157+.146*absorb),-s*.064);
    mix(r,wrist,k,-.096+.139*reach,s*.051,-s*.065);
    entry(r,a,arm,inTime);entry(r,a,elbow,inTime);entry(r,a,wrist,inTime);
  }
  if(a.rail&&!a.landed)overRail(r,st,a);
};

function overRail(r,st,a){
  const v=a.rail,u=v.t/v.time,z=v.d-v.along;
  const tuck=ease(0,.253,u)*(1-ease(.615,.961,u));
  const hold=ease(.014,.175,u)*(1-ease(.42,.688,u));
  const hand=st.staff||st.torch||st.tool||st.ready?1:-a.lead;
  // Lean over one palm and fold the legs to the other side. The closer
  // foot comes up first, then the trailing heel clears the top rail.
  mix(r,B.pelvis,tuck,.173,hand*.33,hand*.297);
  mix(r,B.chest,tuck,1.287,-hand*.27,-hand*.815);
  mix(r,B.head,tuck,-.67,0,hand*.19);
  r.off[0]-=hand*.093*tuck;r.off[1]-=.156*tuck+.088*hold*(1-ease(.221,.298,u));r.off[2]-=.127*tuck;
  for(const s of [1,-1]){
    const first=s===-hand;
    const k=ease(.002,first?.165:.208,u)*(1-ease(first?.536:.646,.945,u));
    const height=.102+(.598+(first?.024:0))*ease(.006,.235,u)*(1-ease(.612,.92,u));
    H.plant(r,s===1?'L':'R',[s*.133-hand*.298*tuck,height,first?lerp(-.192,.316,ease(.313,.539,u)):-.068],k,[-hand*.45,0,1]);
    if(s===1){a.leftK=k;a.left=.175;}else{a.rightK=k;a.right=.175;}
  }
  H.reach(r,hand===1?'L':'R','w',[.24*hand,a.bar+.037,z],hold,[.6,-.12,-.72]);
}

// Measure the rendered heel and toe after the body and ankle filters.
function clearance(m,base,ground) {
  let d=Infinity;
  for(let i=0;i<2;i++){
    const dz=i?.174:-.052;
    const x=m[12]-.072*m[4]+dz*m[8],z=m[14]-.072*m[6]+dz*m[10];
    const h=m[13]-.072*m[5]+dz*m[9];
    const floor=ground==null?base:base+clamp(G.Game.W().heightAt(x,z)-ground,-.205,.205);
    d=min(d,h-floor);
  }
  return d;
}
// This is the translation of the whole visible body relative to the
// controller's ballistic arc, before the skeleton reacts to the ground.
J.takeoffOffset=st=>{
  const a=st.flight;
  if(!st.air || !a || a.step || a.pushed)return 0;
  const t=a.t,scale=.115-.021*a.run-.035*a.short;
  return -a.speed*t/(1+(t/scale)**2.35)*ease(0,.165,a.leftT);
};
J.contact=(p,st)=>{
  const a=st.flight,r=p.rig,t=a.t;
  // Roll over the toe without pulling a swinging foot to the ground
  // just because the jump button was pressed mid-stride.
  let dy=J.takeoffOffset(st);
  const w=a.wind?ease(.16,.55,a.t/a.wind.duration):st.air?ease(.14,0,a.leftT):
    a.ledge?1-ease(.227,a.duration,a.age):1-ease(.37,1,a.age/a.duration);
  if(st.air && !a.step && t<.122){
    const ground=p.onTerrain?p.supportY:null;
    const floor=ground??a.startY;
    const under=min(clearance(r.world[B.footL],floor,ground),
      clearance(r.world[B.footR],floor,ground))+dy;
    a.initial??=a.pushed?0:min(0,under);
    dy+=clamp(a.initial*(1-ease(0,.054,t))-under,0,.165)*(1-ease(.084,.122,t));
  }
  if(w>0){
    const ground=p.onTerrain?p.supportY:null;
    const d=min(clearance(r.world[B.footL],p.y,ground),clearance(r.world[B.footR],p.y,ground));
    dy+=clamp(.002-d,-.2,.211)*w;
  }
  if(abs(dy)<.0002)return;
  for(let i=0;i<r.n;i++){
    r.world[i][13]+=dy;
    r.bones[i*16+13]+=dy;
  }
};
})(window.G);
