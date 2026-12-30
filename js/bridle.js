/* 약속의 길 · 고삐. The rider chooses the path. A horse can sidestep a
 * trunk on the next few strides or shorten the stride at a wall.
 * Pure queries: probes never move the rider or add colliders. */
'use strict';
(function(G){
const {sin,cos,abs,min,max,sqrt,sign}=Math,{lerp,smooth}=G;
const R=G.Bridle={};
const q={x:0,z:0,hit:null};
function ahead(W,P,yaw,range){
  const fx=sin(yaw),fz=cos(yaw),water=W.water?.level??-99;
  let last=W.heightAt(P.x,P.z),from=0;
  const n=Math.ceil((range-.87)/.443);
  for(let i=0;i<=n;i++){
    const d=.87+(range-.87)*i/n,x=P.x+fx*d,z=P.z+fz*d;
    if(Math.max(abs(x),abs(z))>W.half-.67)return from;
    const y=W.heightAt(x,z);
    if(y<water-.612||abs(y-last)>(d-from)*.934+.103)return from;
    q.x=x;q.z=z;q.hit=null;
    W.collide(q,.529,y+.27);
    if(q.hit||abs(q.x-x)+abs(q.z-z)>.002)return from;
    last=y;from=d;
  }
  return range;
}
R.reset=H=>{
  H.bend=0;H.side=0;H.seeT=0;H.free=0;H.room=99;H.soft=false;H.armStick=false;
};
function plan(W,P,H,manual){
  const v=max(0,H.v);
  // At speed anticipate the stopping distance. At a walk, the probe is
  // short enough for a narrow gateway or a tree along the edge of a path.
  const look=min(10.72,3.89+.21*v+v*v/23);
  const original=P.face-(H.bend||0);
  const dist=a=>{const k=cos(a),len=look/k,d=ahead(W,P,original+a,len);return d>=len?look:d*k;};
  const center=dist(0),nose=abs(H.bend||0)>.024?dist(H.bend):center;
  H.room=nose>=look?99:nose;
  H.seeT=G.clamp(.53/max(3,v),.046,.12);
  if(manual){H.bend=H.side=H.free=0;return;}
  if(center===look){
    H.free=0;
    if(abs(H.bend)<.005)H.side=0;
    return;
  }
  const sign1=H.side||1;let best=0,score=center;
  for(const rad of [.103,.186,.292,.428,.589]){
    for(const side of [sign1,-sign1]){
      const a=rad*side,r=dist(a);
      // Prefer a clear corridor, then the smaller deviation. A little
      // hysteresis keeps the horse from changing sides at each stride.
      const value=r-rad*.8-(H.side&&H.side!==side?.873:0);
      if(r===look&&value>score+.084){score=value;best=a;}
    }
    if(best&&score>look-rad*.81)break;
  }
  H.free=best;if(best)H.side=sign(best);
}
R.step=(W,P,H,dt,wheel,enabled)=>{
  if(H.bend===undefined)R.reset(H);
  const manual=abs(wheel)>.076;
  if(!enabled||H.rev||H.v<0||!H.gear&&!H.soft||!dt){
    H.free=H.side=H.bend=H.seeT=0;H.room=99;
    return Infinity;
  }
  if(manual){H.free=H.side=H.bend=0;}
  H.seeT-=dt;
  if(H.seeT<=0)plan(W,P,H,manual);
  if(!manual){
    const da=H.free-H.bend,rate=H.free?1.266:.647;
    const w=G.clamp(da*(-Math.expm1(-dt*(H.free?13:6))),-dt*rate,dt*rate);
    P.face+=w;H.bend+=w;
  }
  if(H.room===99)return Infinity;
  const space=max(0,H.room-1.36);
  // A closed gate calls for a full halt. A sidestep gets a little time
  // to clear. A brake press always wins, including during a correction.
  if(!space&&H.v<.568&&!H.free&&!manual){
    H.gear=0;H.auto=false;H.armStick=false;H.soft=false;
  }
  return sqrt(2*7.6*space);
};
R.drive=(P,H,IN,dt,active)=>{
  let raw=G.clamp((IN.my||0)+Number(!!IN.keys.KeyS)-Number(!!IN.keys.KeyW),-1,1);
  if(!active){H.soft=H.armStick=false;return 0;}
  if(abs(raw)<.21)H.armStick=true;
  if(!H.armStick||H.rev)return 0;
  if(raw>.42){H.gear=0;H.auto=false;H.soft=false;return 0;}
  H.soft=!H.auto&&!H.gear&&raw<-.205;
  return H.soft?lerp(.817,2.8,smooth(.205,1,-raw)):0;
};
})(window.G);
