/* 약속의 길 • 같은 거리에서 문을 열고 문턱을 넘어간다.
   Closed homes keep one broad obstacle for navigation. Only the house with an
   open door needs a floor, furniture, wall colliders and an indoor camera roof. */
'use strict';
(function (G) {
const E = G.EP.joseph, H = G.Homes, game = G.Game;
if (!H || !E) return;
const D = H.doors = {}, pi = Math.PI, rooms = [], swing = 1.68, gap = 0.79;
let active = null, building = null;
const player = () => game.P, state = () => game.S();
function world(r, x, z) { return [r.x + r.c*x + r.s*z, r.z - r.s*x + r.c*z]; }
function local(r, x, z) { return [r.c*(x-r.x) - r.s*(z-r.z), r.s*(x-r.x) + r.c*(z-r.z)]; }
function sound(pitch) { G.Audio && G.Audio.sfx('door', { pitch, vol: 0.52 }); }

// Egyptian village houses only. Never change the prologue set or the terrain seed.
D.shell = function (g, m, o) {
  if (!building || !o.stair || o.doorX || !o.w || !o.d || o.h < 2.9) return false;
  const { w,d,h,c } = o, x=m[12], y=m[13], z=m[14], hw=w/2, hd=d/2;
  const r = { x,y,z,hw,hd,h,c:m[0],s:m[8],a:Math.atan2(m[8],m[0]),angle:0,m:G.m4(),inside:G.m4() };
  // Raise plinth, lintel, leaf and room together. On sloping lots the
  // highest ground inside the footprint would otherwise swallow the bed.
  r.floor=y+0.13;
  for(const u of [-1,0,1]) for(const v of [-1,0,1]) {
    const ground=building.heightAt(...world(r,u*(hw-0.24),v*(hd-0.24)));
    r.floor=Math.max(r.floor,ground+0.035);
  }
  r.y=r.floor-0.13;
  r.lift=r.y-y;
  m[13]=r.y;
  const step=r.floor-building.heightAt(...world(r,0,hd+0.6));
  r.run=Math.min(1.55,Math.max(0.44,step*1.8));
  const seed = Math.abs(Math.round(x*133 + z*71)), band = [0x8e4635,0x38665d,0x476383,0xb07537][seed%4];
  const box=(X,Y,Z,W,A,B,C,rz=0)=>g.box(W,A,B,{m,at:[X,Y,Z],rz,c:C,j:0.02});
  const clay = (px,py) => G.mixHex(G.mixHex(c,0x896747,0.24),G.mixHex(c,0xffe4b4,0.21),Math.max(0,Math.min(1,py/h+0.5)));
  box(0,h/2,-hd+0.1,w,h,0.2,clay);
  // A recessed reveal, painted lintel and narrow clerestory vents on the blind walls.
  for (const t of [-1,1]) {
    box(t*(hw-0.1),h/2,0,0.2,h,d-0.4,clay);
    box(t*(hw+gap)/2,h/2,hd-0.1,hw-gap,h,0.2,clay);
    box(t*(gap+0.095),1.15,hd+0.032,0.19,2.3,0.24,0xd1bb94);
    box(t*(gap+0.095),0.23,hd+0.05,0.225,0.36,0.26,0xa0845d);
    box(t*(gap+0.095),2.12,hd+0.045,0.22,0.085,0.26,band);
    for (let j=-1;j<=1;j++) box(t*hw,h-0.74,0.32*j,0.024,0.32,0.2,0x584330);
    box(t*hw,h-0.94,0,0.15,0.075,1.15,0xb29670);
  }
  box(0,(h+2.25)/2,hd-0.1,2*gap,h-2.25,0.2,clay);
  box(0,2.35,hd+0.05,2.08,0.2,0.29,0xd9be90);
  box(0,2.35,hd+0.206,1.9,0.09,0.024,band);
  box(0,0.09,hd+0.08,1.87,0.07,0.48,0xb5946a);
  if (step>0.23) {
    const count=Math.ceil(step/0.17);
    for(let i=0;i<count;i++) {
      const tread=r.run/count;
      box(0,0.112-0.55-i*step/count,hd+(i+0.5)*tread,1.9,1.1,tread+0.01,0xba9a70);
    }
  }
  if (!o.awning) {
    for (let i=-2;i<=2;i++) box(i*0.32,2.35,hd+0.228,0.092,0.092,0.028,0xf6dfae,pi/4);
  }
  // Cast a different silhouette over each doorway, with cloth draped over
  // the parapet, a reed windbreak or drying poles. Stairs on the right stay clear.
  if (seed%3===0) {
    const span=Math.min(2.1,w*0.32), start=-hw+0.38, top=h+(h>3.6?0.63:0.25);
    g.surf((u,v)=>[start+span*u,top-(0.99+0.075*Math.sin(pi*u))*v,hd+0.2+0.05*v*Math.cos(u*16)],
      16,6,{m,ds:true,cuv:(u,v)=>v>0.82 || u<0.08 || u>0.92 ? 0xe5c48d : v>0.65 || v<0.18 ? 0x784a32 : band});
    for (let i=0;i<9;i++) box(start+(i+0.5)*span/9,top-1.05-0.07*Math.sin(pi*(i+0.5)/9),hd+0.21,0.02,0.13,0.025,0xd6ac74);
    box(start+span/2,top,hd,span,0.05,0.45,0xdfc18b);
  } else if (seed%3===1) {
    for (let k=0;k<2;k++) box(-hw+0.36+k*1.83,h+0.71,-hd+0.41,0.09,1.08,0.09,0x795337);
    for (let i=0;i<6;i++) box(-hw+1.28,h+0.43+i*0.14,-hd+0.44,1.94,0.121,0.048,i%2?0xc29960:0xb38651);
  } else {
    for (let i=0;i<4;i++) box(-hw+0.34+i*0.24,h+0.34,-0.24,0.17,0.17,d-0.9,0x92683d);
    for (const k of [-1,1]) box(-hw+0.7,h+0.435,k*(hd-0.85)-0.24,1,0.045,0.08,0x604629);
  }
  rooms.push(r);
  return true;
};
function leaf(g) {
  const wood = [0x7d5131,0x805739,0x73472c,0x835738];
  const b=(x,y,z,w,h,d,c)=>g.box(w,h,d,{at:[x,y,z],c,j:0.02});
  for(let i=0;i<8;i++) b((i+0.5)*gap/4,1.156,0,gap/4-0.003,2.19,0.092,wood[i%4]);
  for (const y of [0.43,1.84]) for (const t of [-1,1]) {
    b(gap,y,t*0.06,gap*2,0.115,0.052,0x5a371e);
    for (const x of [0.11,1.45]) g.cyl(0.025,0.028,0.04,6,{at:[x,y,t*0.09],rx:pi/2,c:0xb28544});
  }
  b(1.29,1.16,0.067,0.14,0.18,0.044,0x463421);
  g.surf((u,v)=>[(0.075+0.016*Math.cos(v*2*pi))*Math.cos(u*2*pi)+1.29,
    (0.075+0.016*Math.cos(v*2*pi))*Math.sin(u*2*pi)+1.11,0.107+0.016*Math.sin(v*2*pi)],12,5,{ds:true,c:0xbb8740});
}
const build=E.build;
E.build=function(W) {
  rooms.length=0; active=null; building=W;
  try { build.apply(this,arguments); } finally { building=null; }
  for (const r of rooms) {
    r.solid=W.near(r.x,r.z).find(c=>c.t==='b' && Math.hypot(c.x-r.x,c.z-r.z)<0.05 && Math.abs(c.hw-r.hw)<0.05 && Math.abs(c.hd-r.hd)<0.05);
    [r.dx,r.dz]=world(r,0,r.hd);
    r.sx=(2*r.hw-0.53)/7.2; r.sz=(2*r.hd-0.53)/6.2;
    if (r.solid) r.solid.y1+=r.lift;
    G.m4trs(r.inside,r.x,r.floor,r.z,r.a+pi,0,0,r.sx,1,r.sz);
  }
};
function bind(r,h) {
  const W=game.W();
  if (!r.walls) {
    const box=(x,z,w,d,t=r.h)=>{
      const [X,Z]=world(r,x,z);
      return W.addCol({x:X,z:Z,w,d,a:r.a,y0:r.y-1,y1:r.y+t,cam:true,on:false});
    };
    r.walls=[box(0,-r.hd+0.11,2*r.hw,0.22)];
    for (const t of [-1,1]) {
      r.walls.push(box(t*(r.hw-0.11),0,0.22,2*r.hd),box(t*(r.hw+gap)/2,r.hd-0.11,r.hw-gap,0.22));
    }
    r.roof=W.addRoof({x:r.x,z:r.z,w:2*r.hw,d:2*r.hd,a:r.a,y:r.y+r.h,k:'home'});
    // Keep pedestrians on their ordinary route past this door.
    const guard=box(0,r.hd,2*gap,0.14);
    guard.cam=false; guard.npcOnly=true;
    r.walls.push(guard);
    const item=(x,z,w,d,h)=>r.walls.push(box(-x*r.sx,-z*r.sz,w*r.sx,d*r.sz,h));
    item(-2.5,1.9,0.92,1.85,0.4);
    item(2.9,-2,0.64,0.63,1.05);
    item(0.3,0.5,1.34,0.74,0.69);
    if(h.t==='mine')item(2.4,2.3,0.95,0.62,0.58);
    const l=H.layouts[h.L] || {};
    for (const [x,z] of l.cols || []) r.walls.push(box(-x*r.sx,-z*r.sz,0.39*r.sx,0.39*r.sz,2.8));
    for(const q of [l.bench,l.part,l.stair]) if(q) r.walls.push(box(-q[0]*r.sx,-q[1]*r.sz,q[2]*r.sx,q[3]*r.sz,q===l.bench?0.46:2));
  }
  r.roof.on=true;
  for(const c of r.walls)c.on=true;
  r.solid.on=false;
}
function shut() {
  if (!active) return;
  const {r}=active;
  for (const {n,walk,step} of active.yielding){
    if(n.walk && n.walk!==step)continue;
    if(walk)n.walk=walk;
    else n.schedSlot=-1;
  }
  if(r.walls){ for(const c of r.walls)c.on=false; r.roof.on=false; }
  r.solid.on=true; r.closing=true; active=null;
}
function find(d) { return d && rooms.find(q=>q.solid && Math.hypot(q.dx-d.x,q.dz-d.z)<0.24); }
if (G.Motion) {
  const latch = G.Motion.POSES.latch = (rig, progress) => {
    const u = Math.sin(pi * Math.pow(progress,0.78)), B=G.HBI;
    rig.set(B.uArmR, -1.16*u, -0.16*u, 0.12*u);
    rig.set(B.fArmR, -0.25-0.44*u, -0.12*u, 0);
    rig.rot[B.chest*3] += 0.11*u;
    rig.rot[B.chest*3+1] -= 0.14*u;
  };
  latch.up = true;
}
// People who have stopped right in front of their house make room for a
// visitor. A passing walk must not replace the actor's saved address.
function makeRoom(r) {
  for (const n of Object.values(game.ENT.npcs)) {
    if (!n.vis || !n.d.folk || n.d.fixed || n.talking || n._chat || n.sleep || n.pass || n.follow || n.schedHidden || n._inCart) continue;
    if (Math.hypot(n.x-r.dx,n.z-r.dz)>2) continue;
    const [u,v]=local(r,n.x,n.z);
    if (Math.abs(u)>0.91 || v<r.hd-0.25)continue;
    if (n.walk && Math.hypot(n.walk.x-r.dx,n.walk.z-r.dz)>1.4)continue;
    const side=u<0?-1:1;
    for (const sign of [side,-side]) {
      const [x,z]=world(r,1.52*sign,r.hd+1);
      if(game.solidAt(x,z,0.4))continue;
      const pos=state().npcPos, previous=pos[n.id], walk=n.walk;
      n.sit=false; n.act=null;
      game.npcWalk(n.id,x,z,()=>{ n.face=Math.atan2(r.dx-n.x,r.dz-n.z); },1.85);
      // Even people waiting for a quest can take one step aside.
      n.walk.yieldDoor=true;
      if(previous)pos[n.id]=previous;else delete pos[n.id];
      active.yielding.push({n,walk,step:n.walk});
      break;
    }
  }
}
D.open=function(d,h,greet) {
  const r=find(d), p=player();
  if (!r) return false;
  if (active || p.ride || p.act || Math.hypot(p.x-d.fx,p.z-d.fz)>3) return true;
  if (Math.abs(p.y-r.floor)>1.6) return false;
  r.closing=false; h.inPlace=true;
  active={r,h,greet,yielding:[]}; makeRoom(r); sound(0.89);
  if (!state().hand && Math.hypot(p.x-d.x,p.z-d.z)<1.3) p.emote={k:'latch',t:0,dur:0.82};
  G.UI.toast('문이 열려요 · 앞으로 걸어 들어가세요');
  return true;
};
D.point=function(h,x,z) {
  if (!h || !h.inPlace || !active) return null;
  const r=active.r;
  return world(r,-x*r.sx,-z*r.sz);
};
D.matrix=h=>h && h.inPlace && active && active.r.inside;
D.floor=h=>h && h.inPlace && active ? active.r.floor : null;
D.outside=()=>!!active && !active.entered;
D.close=()=>{ if (active && !active.entered) { sound(0.76); shut(); } };
D.restore=function(s) {
  shut();
  const h=s.flags.inHouse;
  if(!h || !h.inPlace) return;
  const v=H.allV().find(v=>v.id===h.v);
  // Generated addresses can be renumbered between terrain revisions.
  // Match the world position saved for the exit before enabling a room.
  const index=v ? v.homes.findIndex((_,i)=>{
    const d=H.door(v,i);
    return d && Math.hypot(d.fx-h.x,d.fz-h.z)<0.35;
  }) : -1;
  const r=index>=0 && find(H.door(v,index));
  if(!r || Math.hypot(player().x-r.x,player().z-r.z)>Math.hypot(r.hw,r.hd)+1){
    if(!r && Number.isFinite(h.x+h.z)) game.teleport(h.x,h.z,h.f);
    s.flags.inHouse=null; return;
  }
  h.i=index;
  active={r,h,entered:true,yielding:[]}; r.closing=false; r.angle=1; bind(r,h);
  player().y=r.floor; if(!game.preview) makeRoom(r);
  if(!game.preview && !v.mine && !v.open && !h.lockReq) H.restoreHost(v,h.i);
};
const start=game.start;
game.start=function(id) {
  const res=start.apply(this,arguments);
  if(game.EP()===E) D.restore(state()); else shut();
  return res;
};
const floor=E.floor;
E.floor=function(x,z) {
  if(active){
    const r=active.r;
    if(Math.abs(x-r.x)<10 && Math.abs(z-r.z)<10){
      const [u,v]=local(r,x,z);
      if(Math.abs(u)<r.hw && v>-r.hd && v<r.hd+r.run){
        if(v<=r.hd-0.1)return r.floor;
        const y=game.W().heightAt(x,z);
        return y+(r.floor-y)*(r.hd+r.run-v)/(r.run+0.1);
      }
    }
  }
  return floor && floor.apply(this,arguments);
};
const update=E.update;
E.update=function(dt,s) {
  const res=update.apply(this,arguments);
  if(!active || game.mode!=='play')return res;
  const a=active, {r,h}=a, p=player(), [u,v]=local(r,p.x,p.z), depth=r.hd-v;
  r.angle=Math.min(1,r.angle+dt/0.68);
  if (r.angle>=0.68 && r.solid.on) bind(r,h);
  if(!a.entered) {
    if(Math.hypot(u,depth)>4 || p.ride || p.climb || Math.abs(p.y-r.floor)>1.6 || game.cineOn) D.close();
    else if(depth>0.02 && Math.abs(u)<gap && !r.solid.on){
      a.entered=true; s.flags.inHouse=h; a.greet();
    }
  } else if (s.flags.inHouse!==h || depth < -Math.max(0.42,r.run-0.02) || Math.abs(u)>r.hw+0.5 || v < -r.hd-0.45 || p.y>=r.y+r.h-0.15) {
    const leave=s.flags.inHouse===h;
    shut(); H.dropHost();
    if(leave && h.lockReq && depth<0 && depth>-2 && !G.UI.busy()){ H.lockUp(); }
    else if(leave){ s.flags.inHouse=null; sound(0.76); }
  }
  return res;
};
const dyn=E.dyn;
E.dyn=function(list,s,g,time) {
  dyn.apply(this,arguments);
  const C=game.cineCam || game.CAM, p=player();
  for (const r of rooms) {
    if (Math.abs(r.x-p.x)+Math.abs(r.z-p.z)>92 && Math.abs(r.x-C.x)+Math.abs(r.z-C.z)>92) continue;
    if(r.closing){ r.angle=Math.max(0,r.angle-Math.min(0.1,Math.max(0,time-(r.t ?? time)))/0.65); if(!r.angle)r.closing=false; }
    r.t=time;
    const [x,z]=world(r,-gap,r.hd+0.04), u=r.angle;
    G.m4trs(r.m,x,r.y,z,r.a+swing*u*u*(3-2*u),0,0,1,1,1);
    list.push({mesh:H.mk('hDoorLeaf',leaf),m:r.m,outline:true});
  }
  if(active)H.drawRoom(list,active.h,active.r.inside);
};
})(window.G);
