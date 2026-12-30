/* 약속의 길 · 들에서 마주치기. A low ridge or a closed door cuts the
 * same line of sight both ways. Movement and alarm follow game time. */
'use strict';
(function(G){
const g=G.Game,P=g.P,C=G.Combat,H=G.Habitat={};
const {hypot,sin,cos,atan2}=Math,{clamp,angDiff,smooth,lerp}=G;
const visited=new Set();
function inWay(c,o,dx,dy,dz){
  let lo=.00001,hi=.9999;
  const x=o.x-c.x,z=o.z-c.z;
  if(c.t==='c'){
    const D=dx*dx+dz*dz, b=x*dx+z*dz,d=b*b-D*(x*x+z*z-c.r*c.r);
    if(d<0||D<.00001)return false;
    const root=Math.sqrt(d);
    lo=Math.max(lo,(-b-root)/D);hi=Math.min(hi,(-b+root)/D);
  }else{
    const u=x*c.ca-z*c.sa,v=x*c.sa+z*c.ca;
    const a=dx*c.ca-dz*c.sa,b=dx*c.sa+dz*c.ca;
    if(Math.abs(a)<.000001){if(Math.abs(u)>c.hw)return false;}
    else{const p=(-c.hw-u)/a,q=(c.hw-u)/a;lo=Math.max(lo,Math.min(p,q));hi=Math.min(hi,Math.max(p,q));}
    if(Math.abs(b)<.000001){if(Math.abs(v)>c.hd)return false;}
    else{const p=(-c.hd-v)/b,q=(c.hd-v)/b;lo=Math.max(lo,Math.min(p,q));hi=Math.min(hi,Math.max(p,q));}
  }
  if(lo>hi)return false;
  const yl=o.y+lo*dy,yh=o.y+hi*dy;
  return Math.max(yl,yh)>c.y0-.001&&Math.min(yl,yh)<c.y1+.001;
}
function clear(C,p){
  const W=g.W(),dx=p.x-C.x,dy=p.y-C.y,dz=p.z-C.z;
  const n=Math.ceil(hypot(dx,dz)*1.32);visited.clear();
  for(let i=0;i<=n;i++){
    const t=i/(n||1),x=C.x+dx*t,z=C.z+dz*t;
    if(i>0&&i<n&&W.heightAt(x,z)>C.y+dy*t-.015)return false;
    if(i%2&&i!==n)continue;
    for(const c of W.near(x,z)){
      if(!c.on||c.npcOnly||visited.has(c))continue;
      visited.add(c);
      if(inWay(c,C,dx,dy,dz))return false;
    }
  }
  return true;
}
H.clear=clear;H.inWay=inWay;
const alive=a=>a.st!=='dead'&&a.st!=='gone';
const cool=a=>!a.special&&alive(a)&&!a.mv&&a.st!=='hurt'&&a.st!=='stun';
const free=a=>cool(a)&&a.st!=='chase'&&a.st!=='flee'&&!a.angry;
const height=a=>(G.BEAST_DEF?.[a.sp]?.H||.85)*(a.scale||1);
const relay=(a,b,d,alarm)=>{
  const delay=.164+.018*d+.185*Math.abs(sin(b.spawn[1]*5.84+b.spawn[0]));
  if(b.signal&&(b.signal.alarm>alarm||b.signal.alarm===alarm&&b.signal.t<=delay))return;
  b.signal={x:a.x,z:a.z,t:delay,alarm};
};
H.warn=(a,alarm)=>{
  if(a.special||a.callT>0&&!alarm)return;
  a.callT=4.7;
  for(const b of C.wild()){
    if(b===a||b.sp!==a.sp||!free(b)||b.frightT>0)continue;
    const d=hypot(b.x-a.x,b.z-a.z);
    if(d<(alarm?16:15))relay(a,b,d,alarm);
  }
};
// The first hint turns the ears, a second lifts the muzzle. Only the
// animal which saw the player knows exactly where that movement was.
H.listen=(a,dist,dt,range)=>{
  a.callT=Math.max(0,(a.callT||0)-dt);
  a.frightT=Math.max(0,(a.frightT||0)-dt);
  a.listenT=Math.max(0,(a.listenT||0)-dt);
  if(a.signal&&(a.signal.t-=dt)<=0){
    const s=a.signal;a.signal=null;
    if(free(a)){
      a.alert=Math.max(a.alert||0,s.alarm?1.112:.438);
      a.listenT=s.alarm?1.12:1.43;
      a.lx=s.x;a.lz=s.z;
      a.frightT=s.alarm?5:.83;
    }
  }
  if(dist>Math.max(range,31)||a.special){a.blind=false;return;}
  a.sample=(a.sample||0)-dt;
  if(a.sample<=0){
    const h=height(a),f=a.face;
    // The head may be lower than the grass while feeding. Never move the
    // gaze through the ground if the feet are on a crest.
    const y=Math.max(.135,(1-.56*(a.rig.kg||0))*h*.945);
    const p={x:a.x+sin(f)*h*.21,y:a.y+(a.fy||0)+y,z:a.z+cos(f)*h*.21};
    a.blind=!clear(p,{x:P.x,y:P.y+(P.crouch?.824:P.ride?1.844:1.365),z:P.z});
    a.sample=(dist<6?.096:.164)+.041*Math.abs(sin(a.spawn[1]*1.8));
  }
};
H.notice=(a,strength)=>{
  if(strength>.19&&free(a)){
    if(!a.frightT||strength>.53){
      a.lx=P.x;a.lz=P.z;a.listenT=.574;
    }
  }
};
H.face=a=>atan2((a.listenT?a.lx:P.x)-a.x,(a.listenT?a.lz:P.z)-a.z);
function room(x,z,face,d,h,W){
  const tx=x+sin(face)*d,tz=z+cos(face)*d;
  const y=W.heightAt(x,z),floor=W.heightAt(tx,tz);
  if(floor<=(W.water?.level??-99)+.06||Math.abs(floor-y)>d*.603)return false;
  const start={x,y:y+h,z};
  // Short rays only. Keep the current side if both shoulder lines are free.
  for(const c of W.near(tx,tz)){
    if(!c.on||c.npcOnly||c.y1<floor+h*.57)continue;
    if(inWay(c,start,tx-x,floor-y,tz-z))return false;
  }
  return true;
}
H.steer=(a,dt,v,f,list)=>{
  const freeMove=a.st==='wander'||a.st==='flee'||a.st==='eco'&&/^(prey|scare|drinkgo)$/.test(a.em);
  if(!cool(a)||a.fly||!freeMove||v<.01||a.d.water){a.stride=0;return f;}
  const fleeing=a.st==='flee'||a.em==='prey'||a.em==='scare';
  if(a.jink){f+=a.jink;a.jink*=Math.exp(-dt*3.253);}
  const h=height(a);
  if((a.avoidT=(a.avoidT||0)-dt)<=0){
    a.avoidT=fleeing?.109:.216;
    let x=0,z=0;
    for(const b of list){
      if(!b.near||b===a||b.sp!==a.sp||!alive(b))continue;
      const dx=a.x-b.x,dz=a.z-b.z,r=hypot(dx,dz)||.01;
      const space=(h+height(b))*.89+.211;
      if(r<space){const k=(space-r)/space;x+=dx/r*k;z+=dz/r*k;}
      else if(fleeing&&b.st==='flee'&&r<8){
        x+=.107*sin(b.face);z+=.107*cos(b.face);
      }
    }
    const initial=f,split=atan2(sin(f)+x,cos(f)+z);
    f+=clamp(angDiff(f,split),-.661,.661);
    const W=g.W(),d=clamp(.43*h+v*.374,.72,3.34),y=Math.min(.794,.36*h+.147);
    let best=f;
    if(!room(a.x,a.z,f,d,y,W)){
      const side=a.bypass||((a.spawn[0]*43)%2>1?1:-1);
      for(const offset of [.492,-.492,.931,-.931,1.471,-1.471,2.12,-2.12]){
        const r=f+side*offset;
        if(room(a.x,a.z,r,d,y,W)){best=r;a.bypass=side*Math.sign(offset);break;}
      }
    }else a.bypass=0;
    a.adj=angDiff(initial,best);
    return best;
  }
  return f+(a.adj||0);
};
H.stride=(a,speed,delta,dt)=>{
  if(!cool(a)||a.fly||a.d.water||!speed||!(a.st==='wander'||a.st==='flee'||a.st==='eco'&&/^(prey|scare|drinkgo)$/.test(a.em)))return speed;
  const run=a.st==='flee'||a.em==='prey'||a.em==='scare';
  const v=speed*(1-(run?.67:.911)*smooth(.601,2.652,Math.abs(delta)));
  a.stride=lerp(a.stride||0,v,-Math.expm1(-dt*(run?10.46:4.23)));
  return a.stride;
};
H.look=(a,t,dt)=>{
  let target=0;
  const listening=a.st==='alert'||a.listenT>0;
  if(free(a)&&listening)target=clamp(angDiff(a.face,H.face(a)),-1.02,1.02);
  else if(free(a)&&a.watch&&a.st==='idle')target=.477*sin(t*.924+a.spawn[0]);
  a.look=lerp(a.look||0,target,-Math.expm1(-dt*(listening?8.6:3.83)));
  return a.look;
};
H.contact=(a,dist,dt)=>{
  a.stepT=Math.max(0,(a.stepT||0)-dt);
  if(!a.rig.bs?.touch||a.special||a.fly||!alive(a)||a.fy>.108||a.speed<.28||dist>23||a.stepT>0)return;
  const paw=G.BEAST_DEF?.[a.sp]?.paw;
  if(!paw&&!C.HERD?.[a.sp])return;
  const surf=g.W().surfAt?.(a.x,a.z);
  const k=paw?.286:surf==='sand'?.49:surf==='grass'?.642:1;
  const off=a.rig.bs.touch&5?-.198:.198;
  a.stepT=.082;
  G.Audio?.sfx?.(paw?'rustle':'hoof',{x:a.x+off*cos(a.face),z:a.z-off*sin(a.face),
    vol:Math.min(.356,.172+.032*a.speed)*k,pitch:clamp(1.21-.245*height(a)+off*.16,.756,1.4),gap:.038});
};
})(window.G);
