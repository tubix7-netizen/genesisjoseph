/* A single defended contact. Both bodies share a clock; camera and controls
 * are borrowed only for the contact and let go as the player finds footing. */
'use strict';
(function(G){
const g=G.Game,P=g.P,C=G.Combat,U=G.UI,M=G.Motion,H=G.Human;
const {set,B,sst}=M._, {clamp,lerp}=G,{sin,cos,hypot,atan2,PI}=Math;
const R=G.Struggle={current:null,cooldown:0,respite:0},hold=3.35;
const actors={
  wolf:{low:.35,bite:1,pitch:.137,rate:10.4,back:1.52},
  hyena:{low:.31,bite:1,pitch:.118,rate:8.49,back:1.28},
  leopard:{low:.236,pitch:.329,rate:8.94,back:1.51},
  lion:{low:.141,pitch:.177,rate:6.75,back:1.13},
  bear:{low:.095,pitch:.272,rate:5.19,back:.957}
};
const btn=document.getElementById('pushOff'),kbd=btn.querySelector('kbd'),phrase=btn.querySelector('small');
const wrap=x=>atan2(sin(x),cos(x)),sfx=(key,vol,pitch=1)=>G.Audio?.sfx(key,{vol,pitch});
function show(q){
  const active=!!q&&!U.busy()&&!g.cineOn&&g.mode==='play';
  if(btn.hidden===active){
    btn.hidden=!active;
    document.body.classList.toggle('grappling',active);
  }
  if(!active)return;
  const label=q.pressed||q.release!=null?'':G.Pad?.active?'A':matchMedia('(pointer:coarse)').matches?'':'E';
  if(kbd.textContent!==label)kbd.textContent=label;
  q.teach??=U.firstLesson('pushOff');
  const l=q.pressed?'밀어내는 중':q.release!=null?'몸을 빼는 중':
    q.a.d.n+(q.teach?' · 한 번 누르기':'');
  if(phrase.textContent!==l)phrase.textContent=l;
  btn.classList.toggle('received',!!q.pressed||q.release!=null);
}
R.press=()=>{
  const q=R.current;
  if(!q||U.busy()||g.cineOn)return false;
  if(q.release==null&&!q.pressed){
    q.pressed=true;G.haptic?.([32]);sfx('cloth',.64);
    show(q);
  }
  return true;
};
const accept=e=>{e.preventDefault();e.stopImmediatePropagation();};
btn.addEventListener('pointerdown',e=>{accept(e);R.press();});
btn.addEventListener('click',e=>{accept(e);R.press();});
window.addEventListener('keydown',e=>{
  if(e.isComposing||U.busy()||!R.current||g.cineOn)return;
  if(['KeyE','Enter','Space','NumpadEnter'].includes(e.code)){
    accept(e);if(!e.repeat)R.press();
  }else if(['KeyF','KeyX','KeyV','KeyC','KeyZ','KeyR','KeyT','ControlLeft','ControlRight'].includes(e.code))accept(e);
},true);
window.addEventListener('pointerdown',e=>{
  if(!R.current||g.cineOn||U.busy())return;
  if(e.target.closest?.('#btnA,#btnJump,#btnAtk')){accept(e);R.press();}
},true);
R.owns=a=>!!R.current&&R.current.a===a;
R.catch=(a,q)=>{
  const profile=actors[a.sp];
  if(!profile||R.current||R.cooldown>0||C.busy||g.mode!=='play'||g.cineOn||g.cineCam||U.busy()||
     G.Cine?.on||P.ride||P.knock||P.downed||P.climb||P.swim||P.dodgeT>0||P.roll||P.staffGuard||P.lock||
     !P.grounded||P.act||P.carry||P.holdProp||P.board||a.hp<=0||a.mesh?.wait||!a.rig?.def.meta||
     !/^(bite|claw|slam)$/.test(q.k))return false;
  const dx=P.x-a.x,dz=P.z-a.z,d=hypot(dx,dz);
  const W=g.W(),floor=W.heightAt(a.x,a.z);
  const reach=a.rig.def.meta.n[2]*(a.scale||1),f=atan2(dx,dz);
  if(d<reach-.133||d>reach+.412||Math.abs(wrap(f-a.face))>.48||Math.abs(floor-P.y)>.122+reach*.253)return false;
  if(W.ray(P.x,P.y+.86,P.z,a.x,a.y+.77,a.z)<.946)return false;
  const face=wrap(f+PI-P.face);
  if(Math.abs(face)>2.32)return false;
  const staff=C.heldProp()==='staff'||g.hand()==='staff';
  G.Scout?.stop(false);
  if(G.Sling?.on)G.Sling.cancel();
  if(C.fish)C.cancelFish?.();
  if(P.crouch)G.Vitals?.crouch(false);
  if(P.emote)G.Acts?.stop();
  if(G.Phys?.held)G.Phys.drop();
  if(G.Focus?.aim)G.Focus.off();
  C.endGuard?.();
  P.vx=P.vz=P.spd=P.jumpBuf=P.dodgeT=P.dodgeQ=P.lungeT=0;
  P.atk=P.stag=P.roll=P.atkPose=P.actProp=P.emote=P.magnet=null;
  P.atkQ=g.INPUT.actHeld=false;
  const cam=g.CAM,axis=f-PI*.5,turn=wrap(axis-cam.yaw);
  const side=Math.abs(turn)>PI*.5?wrap(turn+PI):turn;
  const token=P.knock={brace:true,t:0,front:true};
  R.current={token,a,staff,t:0,profile,f,f0:P.face,face,af:a.face,dx:dx/d,dz:dz/d,reach,
    side:q.side||1,turn:clamp(side,-1.226,1.226),d,release:null,pressed:false,
    r:0,shove:0,step:0,away:0,lean:0,touch:0,shake:0,recoil:0,dmg:a.d.dmg*q.m.pow};
  a.st='engaged';a.t=0;a.mv=null;a.sv=0;a.hitDone=true;
  g.CAM.shake=Math.max(.27,g.CAM.shake||0);
  sfx('thud',.71,.9);sfx('cloth',.82);G.haptic?.([36,31,43]);
  show(R.current);
  return true;
};
const ground=(o,dx,dz,r)=>{
  if(!dx&&!dz)return;
  const W=g.W(),y=W.heightAt(o.x+dx,o.z+dz);
  if(y<=(W.water?.level??-99)+.036||Math.abs(o.y-y)>.23)return;
  W.move(o,dx,dz,r);
};
function finish(q,reset){
  if(P.knock===q.token)P.knock=null;
  const a=q.a;
  if(a.st==='engaged'){
    a.next=a.mv=null;a.twin=false;a.sv=0;a.rm=0;
    a.st=reset?'idle':'chase';a.t=1.12;a.wary=reset?0:q.pressed?2.46:1.56;
  }
  if(!reset){R.respite=1.06;R.cooldown=10.7;}
  R.current=null;show(null);
}
R.reset=()=>{if(R.current)finish(R.current,true);R.cooldown=R.respite=0;};
R.tick=dt=>{
  const q=R.current;
  if(q){
    const a=q.a;
    if(g.cineOn||G.Cine?.on||P.downed||P.knock!==q.token||P.ride||P.swim||P.climb||P.lock||
      a.hp<=0||a.st!=='engaged'||!C.wild().includes(a)||hypot(P.x-a.x,P.z-a.z)>q.reach+3.4||
      g.mode!=='play'||g.cineCam){
      finish(q,true);return;
    }
    show(q);
  }
  if(U.busy()||g.cineOn)return;
  R.cooldown=Math.max(0,R.cooldown-dt);
  R.respite=Math.max(0,R.respite-dt);
  if(!q)return;
  const a=q.a,p=q.profile;
  q.t+=dt;q.token.t=q.t;
  const t=q.t;
  if(q.release==null&&((q.pressed&&t>.405)||t>=hold)){
    q.release=t;
    if(!q.pressed){
      // Give the player a way out even when the device was put down.
      // The additional effort costs stamina. No fail loop or extra hit.
      P.stam=Math.max(0,(P.stam||0)-Math.min(16,q.dmg*.55+4));
      P.stamT=0;
      U.hud();
    }
  }
  const z=q.r=q.release==null?0:t-q.release;
  q.shove=sst(.065,.292,z)*(1-sst(.295,.6,z));
  q.lean=sst(0,.239,t)*(1-sst(.328,.812,z));
  q.shake=sin(t*p.rate+q.side)*sst(.15,.512,t)*(1-sst(0,.206,z));
  q.touch=sst(.014,.241,t)*(1-sst(.227,.392,z));
  const turn=sst(0,.171+.097*Math.abs(q.face),t);
  P.face=q.f0+q.face*turn;P.vx=P.vz=P.spd=P.jumpBuf=0;
  a.face=q.af+wrap(q.f-q.af)*sst(0,.21,t)+q.side*sst(.382,.809,z)*.259;
  const meet=sst(0,.224,t),back=sst(.115,.833,z),take=sst(0,.297,t);
  const slide=.164*take+.114*sst(.391,.753,z);
  const l=slide-q.step;q.step=slide;
  ground(P,q.dx*l,q.dz*l,.35);
  const dist=hypot(a.x-P.x,a.z-P.z);
  const away=p.back*back*(q.pressed?1:.681);
  const drift=clamp((dist-q.reach-(p.bite?.274:.263))*meet,-2*dt,2*dt)*(1-sst(.084,.196,z));
  const travel=drift-(away-q.away);
  q.away=away;
  ground(a,q.dx*travel,q.dz*travel,a.d.big?.69:.355);
  q.gap=hypot(P.x-a.x,P.z-a.z);
  q.recoil=sst(.085,.346,z)*(1-sst(.341,.779,z));
  if(z>.135&&!q.hit){
    q.hit=true;
    sfx('whoosh',.81,p.bite?1.07:.88);sfx('step',.79);
    g.CAM.shake=Math.max(g.CAM.shake||0,.284);
    G.haptic?.([35]);
    G.FX.burst(P.x,P.y+.09,P.z,8,{c:[.79,.68,.43],sp:1.11,up:.48,size:.13,g:1.2,life:.57,a:.47});
  }
  if(z>=.887)finish(q,false);
};
R.camera=(manual,dt)=>{
  const q=R.current;
  if(!q)return null;
  if(manual)q.turn*=Math.exp(-dt*4.92);
  return {k:sst(0,.782,q.t)*(1-sst(.158,.881,q.r||0)),a:q.a,turn:q.turn,
    h:1.01-.43*q.profile.low,dist:q.profile.bite?3.21:3.952};
};
R.pose=st=>{
  const q=R.current;if(!q)return;
  st.act='knockBrace';st.actT=clamp(q.t/(hold+1),0,1);st.speed=0;
  st.staff=st.crouch=st.ready=st.torch=st.air=st.talk=false;st.look=0;
};
M.HOLD_IK_OFF.add('knockBrace');
// Place the heels first. The defender's shoulder height varies with the
// attacker's back, and his wrists follow points on the actual moving skull.
M.POSES.knockBrace=Object.assign(rig=>{
  const q=R.current;if(!q||rig!==P.rig)return;
  const {profile:p,a,lean:k,touch:w,shove:v,shake:j,side}=q;
  const tired=sst(1.02,hold,q.t)*(1-v),r=q.r||0;
  const tuck=sst(0,.08,r)*(1-sst(.09,.229,r));
  const sway=(.032*j+.013*sin(3.59*q.t))*side;
  const dh=clamp(P.y-a.y,-.18,.18),drop=clamp(p.low+dh*.71+.06*tired,.09,.51);
  const head=clamp(.317+.632*p.low-.109*v,.175,.64);
  const base=rig.def[B.pelvis][3];
  rig.off[0]=(.038*side+sway)*k;
  rig.off[1]=-drop*k+.048*v-.022*tuck+.008*k*sin(q.t*7);
  rig.off[2]=-.134*k+.139*v-.029*tuck;
  set(rig,B.pelvis,-.145*k,.117*side*k+.11*v*side,.058*side*k);
  set(rig,B.chest,(.193+.488*drop)*k+.126*v+.067*tuck+sway,-.128*side*k-.31*side*v,-.088*side*k-sway);
  set(rig,B.head,head*k-.149*v-.126*k,.094*side*k+.13*j,.066*side*k);
  const m=a.rig.bones,n=a.rig.def.meta.n,scale=a.rig.def.meta.H;
  const cs=cos(P.face),sn=sin(P.face);
  const worldY=(x,z)=>clamp(g.W().heightAt(P.x+x*cs+z*sn,P.z-x*sn+z*cs)-P.y,-.247,.247);
  const slope=rig.bracePitch||(rig.bracePitch=[0,0]);
  for(const hand of ['L','R']){
    const s=hand==='L'?1:-1,lead=s===side;
    const foot=rig.def[B['foot'+hand]],stride=lead?.233:-.251;
    const z=stride*k+(lead?.04:-.114)*sst(.19,.469,r)*(1-sst(.545,.85,r));
    const x=s*(.101+.077*k),floor=worldY(x,z);
    slope[s>0?0:1]=clamp(atan2(worldY(x,z-.038)-worldY(x,z+.132),.17),-.517,.517);
    H.plant(rig,hand,[x,foot[3]+floor,z],k,[s*.208,-.08,1]);
    const wrist=B['hand'+hand];
    // Palm on the cheek, just aft of the muzzle. The near arm moves first.
    const pad=scale*(p.bite?.097:a.sp==='bear'?.142:.106);
    const dx=-s*pad,dy=n[1]+scale*(lead?.055:.008),dz=n[2]-scale*(lead?.116:.047);
    const coord=d=>m[d]*dx+m[d+4]*dy+m[d+8]*dz+m[d+12];
    const ax=coord(176)-P.x,ay=coord(177)-P.y,az=coord(178)-P.z;
    const target=[clamp(cs*ax-sn*az+s*.052,-.32,.32),clamp(ay+.019,.625,base+.411),
      clamp(sn*ax+cs*az-.070,.186,.458)+v*.031];
    if(q.staff){
      target[0]=s*.206;
      target[1]+=(lead?.018:-.023);
      target[2]=clamp(target[2]-.037,.196,.407);
    }
    set(rig,B['uArm'+hand],-.632*k,0,.154*s*k);set(rig,B['fArm'+hand],-.943*k);
    H.reach(rig,hand,'w',target,w*(lead?1:sst(.032,.229,q.t)),[.72,-.818,-.46]);
    set(rig,wrist,.26*k,-s*.17*k,-.107*s*k);
  }
  rig.faceM=-.46*k;
},{up:false});

// A low pull at the forearm for canids, forepaws raised for cats and
// bears. Stand the hind pair on the slope, then step back after the shove.
R.beast=(q,rig,m,body,gy,legs,ear,tail)=>{
  const {profile:p,a,shove:v,recoil:back,shake:j,side}=q;
  const H=m.H,r=q.r||0,grip=sst(0,.193,q.t)*(1-sst(.19,.491,r));
  const press=(p.pitch+.024*j)*grip,throwBack=.189*back;
  const drift=sin(q.t*4.8)*.013*grip;
  const bank=clamp(atan2((gy[2]+gy[3]-gy[0]-gy[1])*.5,m.f[0][2]-m.f[2][2]),-.412,.412);
  const roll=clamp(atan2((gy[0]+gy[2]-gy[1]-gy[3])*.5,m.f[0][0]-m.f[1][0]),-.34,.34);
  rig.rot[2]=roll;body.roll=sin(roll);body.cr=cos(roll);
  body.p=rig.rot[0]=-press-throwBack+bank;
  body.plant=true;
  body.oy=rig.off[1]=Math.abs(m.f[2][2])*.72*sin(press)+(gy[0]+gy[1]+gy[2]+gy[3])*.25+H*(.024*back-.045*v+drift-.023);
  const fw=rig.off[2]=(.023*grip-.067*back+.009*j)*H;
  const headX=clamp((a.y-P.y)/H,-.16,.16);
  rig.set(1,(p.bite?-.023:.058)*grip+.233*v-.09*back+(headX*.65-bank*.877)*grip,.091*j*side,-.053*j);
  rig.set(11,(p.bite?.032:.128)*grip-.227*v-.12*back,.089*j*side+.265*side*back,.108*j);
  rig.set(16,.051*grip+.129*v);
  const g=clamp((q.gap||q.d)/(a.scale||1),m.n[2]+.053,m.n[2]+.468);
  const reach=[0,0];
  legs(i=>{
    const f=m.f[i],lead=(i%2===0)===(side<0),front=i<2;
    const phase=clamp((r-.155-.112*(i%2)-.063*(front?1:0))/.424,0,1);
    const step=sin(PI*phase);
    let z=f[2]-fw+.145*H*step*cos(phase*PI),y=gy[i]+.086*H*step;
    if(front&&!p.bite){
      const lift=grip*(lead?1:sst(.017,.267,q.t));
      reach[i]=lift;
      z=lerp(z,g-fw-H*(lead?.223:.316),lift);
      y=lerp(y,H*(lead?.861:.69)+P.y-a.y+.029*j-.063*v,lift);
    }else if(front){
      z+=H*(lead?.227:.13)*grip;
      y+=H*.095*sin(PI*sst(0,.21,q.t));
    }
    return [z,y];
  });
  if(!p.bite)for(let i=0;i<2;i++){
    const s=i?1:-1,w=reach[i],lead=(i===0)===(side<0);
    // The forearm swings from the elbow. Folding at the carpus alone
    // forced the paw back into the animal's own throat.
    const d=rig.def,S=d[2+i],J=d[17+i],F=d[21+i];
    const dy=(S[3]-body.y)*body.cr+S[2]*body.roll;
    const y=body.y+body.oy+dy*cos(body.p)-S[4]*sin(body.p);
    const z=fw+S[4]*cos(body.p)+dy*sin(body.p);
    const dz=g-z-(lead?.263:.359)*H;
    const up=(lead?.884:.731)*H+(P.y-a.y)/(a.scale||1)+.033*j-.059*v-y;
    const l=hypot(J[3]-S[3],J[4]-S[4]),b=hypot(F[3]-J[3],F[4]-J[4]);
    const r=clamp(hypot(dz,up),Math.abs(l-b)+.02,(l+b)*.983);
    const shoulder=atan2(dz,-up)-Math.acos(clamp((l*l+r*r-b*b)/(2*l*r),-1,1));
    const elbow=atan2(dz-l*sin(shoulder),-up-l*cos(shoulder));
    const sh=atan2(J[4]-S[4],S[3]-J[3])-shoulder-body.p;
    const el=atan2(F[4]-J[4],J[3]-F[3])-elbow-body.p-sh;
    const rot=rig.rot,k=(2+i)*3;
    rot[k]+=wrap(sh-rot[k])*w;rot[k+2]=-s*.085*w;
    if(rig.slide){rig.slide[k+1]*=1-w;rig.slide[k+2]*=1-w;}
    rig.set(17+i,el*w);
    rot[(7+i)*3]=lerp(rot[(7+i)*3],.254+.035*j,w);
    rig.set(21+i,.28*w,0,s*.11*w);
  }
  ear(-.44*grip,.076*grip);tail(.27*grip,.78);
};
})(window.G);
