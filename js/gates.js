/* 약속의 길 · 울타리 문. The hinge follows world time and opens away
   from the approaching hand on either side of a pen. */
'use strict';
(function(G){
const game=G.Game,E=G.EP?.joseph;
if(!E)return;
const {sin,cos,hypot}=Math;
const distance=(a,b)=>hypot(a.x-b.x,a.z-b.z);
const latch=(a,p)=>(p.x-a.x)*sin(a.a)+(p.z-a.z)*cos(a.a);
// A pen gate swings away from the approaching shoulder on either side.
// Leave the whole leaf's sweep clear before letting the latch fall.
function free(a,p){
  const depth=latch(a,p)*a.dir, half=(a.width||2.2)/2;
  const x=(p.x-a.x)*cos(a.a)-(p.z-a.z)*sin(a.a);
  return depth>.76 || Math.abs(x)>half+.57 || depth<-.72 && (x+half)**2+depth**2>(half*2+.38)**2;
}
G.pushWicket=function(p,dx,dz){
  for(const a of G.GATES||[]){
    if(a.locked || a.want || a.busy || distance(a,p)>1.46)continue;
    const depth=latch(a,p),side=depth<0?-1:1;
    if(Math.abs(depth)>.606 || Math.abs((p.x-a.x)*cos(a.a)-(p.z-a.z)*sin(a.a))>(a.width||2.2)/2-.24 ||
      (dx*sin(a.a)+dz*cos(a.a))*side>-.54 || Math.abs(p.y-(a.y??game.W().heightAt(a.x,a.z)))>1.27)continue;
    a.t=0;a.want=1;a.dir=side;
    p.emote={k:'latch',t:0,dur:.56};
    a.busy=.088;
    return true;
  }
};
// A single tap by the stone lip is enough. The pen menu remains available.
game.CTX.push(s=>{
  const p=game.P;
  if(p.ride||p.swim||p.climb||game.cineOn||!p.grounded)return null;
  for(const a of game.W().markers.basins||[]){
    if(distance(a,p)>3.2)continue;
    const pen=game.pen(a.id),h=game.herd(a.id);
    if(!h||!pen||pen.hidden?.(s))continue;
    const pc=cos(pen.ry||0),ps=sin(pen.ry||0),dx=p.x-pen.x,dz=p.z-pen.z;
    if(Math.abs(dx*pc-dz*ps)>pen.w*.5||Math.abs(dx*ps+dz*pc)>pen.d*.5)continue;
    const ca=cos(a.ry),sa=sin(a.ry);
    const delta=G.clamp((p.x-a.x)*ca-(p.z-a.z)*sa,-.839,.839);
    const x=a.x+ca*delta,z=a.z-sa*delta;
    const d=hypot(x-p.x,z-p.z);
    if(d>1.92)continue;
    const label=`물구유 · ${h.trough}/12`;
    const fill=h.trough<12&&s.water>0;
    const task=fill?{label:`구유에 물 붓기 · ${h.trough}/12`,anim:'water',prop:'jar',dur:.93,
      approach:.851,fn:()=>{
        game.penAction(a.id,'water');
        a.wave=1;
        G.FX?.burst(x,a.y+.478,z,14,{c:[.6,.82,.97],sp:.49,up:.4,g:4.8,size:.068});
      }}:{label:label+' · 돌보기',noMagnet:true,use:()=>G.UI.pen(a.id)};
    return [{d:d-.523,x,z,y:.611,key:'basin:'+a.id,...task}];
  }
});
const prev=E.update;
E.update=function(dt){
  const out=prev.apply(this,arguments);
  if(game.mode!=='play')return out;
  for(const a of game.W().markers.basins||[]){
    const level=game.herd(a.id)?.trough||0;
    a.level=G.lerp(a.level??level,level,-Math.expm1(-dt*4.5));
    a.wave=Math.max(0,(a.wave||0)-dt);
  }
  for(const a of G.GATES||[]){
    if(!a.want&&!a.open)continue;
    const p=game.P;
    if(a.busy){
      a.busy=Math.max(0,a.busy-dt);
      if(a.busy)continue;
      if(distance(a,p)>1.32||game.cineOn){a.want=0;continue;}
      G.Audio?.sfx('door',{vol:.483,pitch:1.465});
    }
    if(a.want){
      a.t=free(a,p)?(a.t||0)+dt:0;
      if(a.t>.52)a.want=0;
    }else if(!free(a,p))a.want=1;
    const old=a.open||0;
    a.progress=G.clamp((a.progress||0)+dt*(a.want?2.23:-1.42),0,1);
    a.open=1.736*G.smooth(0,1,a.progress);
    a.col.on=a.open<.96;
    if(old>0&&!a.open&&distance(a,p)<11)G.Audio?.sfx('thud',{vol:.178,pitch:1.693});
  }
  return out;
};
let mesh=null,water=null;
const dyn=E.dyn;
E.dyn=function(list){
  if(dyn)dyn.apply(this,arguments);
  if(game.mode!=='play')return;
  const p=game.P,W=game.W();
  for(const a of W.markers.basins||[]){
    if(!a.level||a.level<.03||distance(a,p)>60&&(!game.cineCam||distance(a,game.cineCam)>60))continue;
    if(!water||water.freed){
      const g=new G.GB(454);G.CampProps.water(g,null);water=G.R.mesh(g);
    }
    const m=a.surface||(a.surface=G.m4()),w=(a.wave||0)*.007*sin(28*a.wave);
    const k=a.scale||1;
    G.m4trs(m,a.x,a.y+k*(-.123+.123*G.clamp(a.level/12,0,1)),a.z,a.ry,w,0,k,k,k);
    list.push({mesh:water,m,outline:false,shadow:false});
  }
  for(const a of G.GATES||[]){
    if(distance(a,p)>70&&(!game.cineCam||distance(a,game.cineCam)>70))continue;
    if(!mesh||mesh.freed){
      const g=new G.GB(181);G.CampProps.wicket(g);mesh=G.R.mesh(g);
    }
    const m=a.gateM||(a.gateM=G.m4()),half=(a.width||2.2)*.5,hx=a.x-cos(a.a)*half,hz=a.z+sin(a.a)*half;
    G.m4trs(m,hx,a.y??W.heightAt(a.x,a.z),hz,a.a+(a.dir||1)*(a.open||0),0,0,half/1.1,a.scale||1,a.scale||1);
    list.push({mesh,m,outline:true});
  }
};
})(window.G);
