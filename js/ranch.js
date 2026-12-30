
/* 약속의 길 · 꼴통과 물구유. Saved amounts change on contact and on
   the morning headcount. A visit to a trough is not another daily debit. */
'use strict';
(function(G){
const g=G.Game,E=G.EP?.joseph,F=G.Flock,B=G.HBI;
if(!E||!F)return;
const {sin,cos,hypot,abs,min,max}=Math,clamp=G.clamp;
const level=a=>clamp((a.level||0)/12,0,1);
const dist=(a,p)=>hypot(a.x-p.x,a.z-p.z);
const dry=(h,s)=>h.rackDay!==s.day&&h.list.length>0;
const next=(a,d)=>({x:a.x+d*cos(a.ry),z:a.z-d*sin(a.ry)});
const inside=(p,pen)=>{
  const c=cos(pen.ry||0),s=sin(pen.ry||0),x=p.x-pen.x,z=p.z-pen.z;
  return abs(x*c-z*s)<pen.w/2&&abs(x*s+z*c)<pen.d/2;
};
const spot=(a,p)=>{
  const k=a.scale||1;
  return next(a,clamp((p.x-a.x)*cos(a.ry)-(p.z-a.z)*sin(a.ry),-.79*k,.79*k));
};
g.CTX.push(s=>{
  const p=g.P;
  if(g.cineOn||p.swim||p.climb||p.ride||!p.grounded)return;
  for(const a of g.W().markers.racks||[]){
    if(dist(a,p)>3.1)continue;
    const h=g.herd(a.id),pen=g.pen(a.id);
    if(!h||!pen||pen.hidden?.(s)||!inside(p,pen))continue;
    const pt=spot(a,p),d=dist(p,pt);
    if(d>1.93)continue;
    const key='rack:'+a.id,base={...pt,d:d-.59,key,y:.74,approach:.87};
    if(h.hay<20&&g.inv('hay')){
      return [{...base,label:`꼴 채우기 · ${h.hay}/20`,anim:'rackHay',dur:1.41,fn:()=>{
        if(!g.inv('hay')||h.hay>=20)return;
        g.penAction(a.id,'hay');
        G.FX?.burst(pt.x,a.y+.69,pt.z,10,{c:[.81,.62,.24],sp:.35,up:.24,g:3.6,size:.04});
      }}];
    }
    if(h.hay<20&&dry(h,s)){
      const b=next(a,a.stackSide??1.16);
      if(dist(p,b)<2.21)return [{...base,...b,label:'말려 둔 꼴 집기',anim:'pick',dur:1.08,approach:.69,fn:()=>{
        if(!dry(h,s))return;
        h.rackDay=s.day;g.give('hay',max(2,g.portions(h.list.length).hay*2));
      }}];
    }
    return [{...base,label:`꼴통 · ${h.hay}/20`,noMagnet:true,use:()=>G.UI.pen(a.id)}];
  }
});
G.Motion.POSES.rackHay=(r,t)=>{
  if(!G.Craft?.trunk)return G.Motion.POSES.gather(r,t);
  const k=G.smooth(.15,.53,t)*(1-G.smooth(.6,.93,t));
  const lean=.43*k,bend=.32*k;
  r.off[1]=-.86*(1-cos(bend));r.off[2]=-.07*k;
  r.set(B.pelvis,lean,0,0);
  r.set(B.head,.18*k,0,0);
  for(const s of [1,-1]){
    r.set(s>0?B.thighL:B.thighR,-bend-lean,0,.065*s);
    r.set(s>0?B.shinL:B.shinR,2*bend,0,0);
    r.set(s>0?B.footL:B.footR,-bend,0,0);
  }
  const T=G.Craft.trunk(r);
  for(const s of [1,-1])G.Craft.hand(r,T,s===1?'L':'R',s*(.176+.076*G.smooth(.52,.72,t)),1.12-.206*k,.393+.311*k,.7);
};


// Choose an adult on the open side. Re-use the flock's stride, turning,
// neighbour avoidance and gate collision instead of snapping to the rim.
function call(a,kind){
  const h=g.herd(a.id),pen=g.pen(a.id),food=kind==='hay';
  if(!h||!pen||!(food?h.hay:h.trough)||pen.hidden?.(g.S()))return;
  const animals=g.ENT.animals;
  if(animals.some(n=>n.visit?.station===a))return;
  const x=sin(a.ry),z=cos(a.ry),k=a.scale||1;
  const cx=pen.x-a.x,cz=pen.z-a.z,sign=cx*x+cz*z<0?-1:1;
  let best=null,score=1e3;
  for(const n of animals){
    if(n.pen!==a.id||n.lamb||n.lie||n.visit||n.flee||n===g.P.petTarget||!n.rig.def[11])continue;
    const y=a.y-n.y+k*(food?.729+level(a)*.096:.332+.123*level(a));
    const reach=G.Beast?.rim?.(n.rig.def,y);
    if(!reach)continue;
    const r=n.sp==='cow'?.86:.56;
    for(const slot of [-.66,0,.66]){
      const pt=next(a,slot*k),gap=max(.4*k+r*.858,reach.z+.073*k);
      const b={x:pt.x+sign*x*gap,z:pt.z+sign*z*gap};
      if(!inside(b,pen))continue;
      const player=dist(b,g.P);
      if(player<r+.49)continue;
      let d=dist(b,n)+.3*abs(slot)+(n.seed%1)*.06;
      if(d>score)continue;
      for(const other of animals){
        if(n===other||n.pen!==other.pen)continue;
        const size=other.lamb?.37:other.sp==='cow'?.88:.57;
        if(dist(b,other)<size+r+.09)d+=6;
      }
      if(d<score){
        score=d;
        best={...b,n,station:a,kind,face:a.ry+(sign>0?Math.PI:0),time:0,left:4.5+n.seed%1*2,reach};
      }
    }
  }
  if(best){best.n.visit=best;best.n.wait=0;}
}
F.invite=(id,kind)=>{
  const a=(g.W().markers[kind==='hay'?'racks':'basins']||[]).find(a=>a.id===id);
  if(a)a.nextCall=.84;
};
const update=E.update;
E.update=function(dt){
  const out=update.apply(this,arguments);
  if(g.mode!=='play'||!g.P)return out;
  const p=g.P,s=g.S(),w=g.W(),day=s.time>=6&&s.time<20;
  for(const food of [true,false]){
    for(const a of (food?w.markers.racks:w.markers.basins)||[]){
      if(dist(a,p)>41)continue;
      if(food){
        const h=g.herd(a.id),value=h?.hay||0;
        a.level=G.lerp(a.level??value,value,-Math.expm1(-4*dt));
        if(a.stackSide==null){
          const pen=g.pen(a.id);
          if(!pen)continue;
          const side=(pen.x-a.x)*cos(a.ry)-(pen.z-a.z)*sin(a.ry);
          a.stackSide=(side<0?-1:1)*1.18*(a.scale||1);
        }
      }
      if(!day||g.cineOn)continue;
      a.nextCall=(a.nextCall??(food?5.4:1.9))-dt;
      if(a.nextCall>0)continue;
      call(a,food?'hay':'water');
      a.nextCall=food?19.6:25.7;
    }
  }
  return out;
};


let mesh=null;
const dyn=E.dyn,pool=[];let used=0;
function draw(list,x,y,z,yaw,sx,sy,sz,pitch=0){
  if(!mesh||mesh.freed){
    const b=new G.GB(8287);
    G.CampProps.fodder(b,null,G.rng(7746));mesh=G.R.mesh(b);
  }
  const q=pool[used]||(pool[used]={m:G.m4(),outline:false});
  used++;q.mesh=mesh;
  G.m4trs(q.m,x,y,z,yaw,pitch,0,sx,sy,sz);list.push(q);
}
E.dyn=function(list){
  dyn?.apply(this,arguments);used=0;
  if(g.mode!=='play')return;
  const p=g.P,s=g.S();
  for(const a of g.W().markers.racks||[]){
    if(dist(a,p)>65&&(!g.cineCam||dist(a,g.cineCam)>65))continue;
    const h=g.herd(a.id),k=a.scale||1;
    if(!h||a.stackSide==null)continue;
    if(a.level>.015){
      const t=level(a),sy=(.767+.233*t)*G.smooth(0,.65,a.level);
      draw(list,a.x,a.y+k*(1-sy)*.367,a.z,a.ry,k*(.754+t*.246),k*sy,k*(1.08+t*.045));
    }
    if(dry(h,s)){
      const b=next(a,a.stackSide??1.16);
      draw(list,b.x,a.y-.117*k,b.z,a.ry+1.52,.415*k,.383*k,.88*k);
    }
  }
  if(p.act==='rackHay'&&p.rig){
    const t=p.actT/p.actDur,k=G.smooth(0,.135,t)*(1-G.smooth(.523,.67,t));
    if(k<.01)return;
    const r=p.rig.world[B.handR],l=p.rig.world[B.handL];
    draw(list,(r[12]+l[12])/2,(r[13]+l[13])/2-.218*k,(r[14]+l[14])/2,
      p.face,.257*k,.362*k,.433*k,.1*G.smooth(.41,.6,t));
  }
};
})(window.G);
