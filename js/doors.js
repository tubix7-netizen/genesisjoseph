/* 약속의 길 • 같은 거리에서 문을 열고 문턱을 넘어간다.
   Closed homes keep one broad obstacle for navigation. Only the house with an
   open door needs a floor, furniture, wall colliders and an indoor camera roof. */
'use strict';
(function (G) {
const E = G.EP.joseph, H = G.Homes, game = G.Game;
if (!H || !E) return;
const D = H.doors = {}, pi = Math.PI, rooms = [], swing = 1.68, sweep = 2.72;
/* 밖에서 들어갈 때는 안쪽으로 밀려 열리고, 안에서 나갈 때는 그의 앞에서 바깥으로 열려 벽에 붙는다 (r.out).
   문짝이 나가는 사람 쪽으로 돌지 않는다. 바깥으로 열린 문은 그가 비켜난 뒤에 닫힌다. */
const turn = r => { const u=r.angle; return (r.out ? -sweep : swing)*u*u*(3-2*u); };
/* 문은 한 사람이 드나드는 크기: 폭 1 m, 높이 2 m 남짓. grip은 돌쩌귀에서 손잡이까지,
   side는 어깨가 문설주에 걸리지 않도록 몸이 지나는 폭의 절반 (그려진 문틀과 어깨는 겹치지 않는다). */
const gap = 0.5, tall = 2.07, grip = 0.83, side = gap + 0.12;
let active = null, building = null;
const player = () => game.P, state = () => game.S();
function world(r, x, z) { return [r.x + r.c*x + r.s*z, r.z - r.s*x + r.c*z]; }
function local(r, x, z) { return [r.c*(x-r.x) - r.s*(z-r.z), r.s*(x-r.x) + r.c*(z-r.z)]; }
function sound(pitch) { G.Audio && G.Audio.sfx('door', { pitch, vol: 0.52 }); }

// Room windows sit high in the back wall, one towards each corner.
const paneAt=r=>{const u=Math.max(1.02,Math.min(1.75,r.hw-1.12));return [-u,u];};
// A mud-brick stair climbs the right wall to an opening in the roof parapet.
// Its foot may stand a little in front of the house, so that a tall wall
// doesn't turn it into a ladder.
function stairway(g,m,r,ca,cb) {
  const {hw,hd}=r, wide=.94, land=.84, back=-hd, top=r.top-r.y, x0=hw, x1=hw+wide, mid=hw+wide/2;
  let front=hd-.12, low=r.ground(mid,front);
  front+=Math.max(0,Math.min(1.15,(top-low)*.98-(front-back-land)));
  low=Math.min(r.ground(mid,front),top-1.5);
  let base=low; for(let k=0;k<=6;k++)base=Math.min(base,r.ground(x1,back+(front-back)*k/6));
  base-=.5;
  const n=Math.max(5,Math.round((top-low)/.245)), rise=(top-low)/n, tread=(front-back-land)/n;
  const quad=(a,b,c,d,col,k)=>g.quadN(a,b,c,d,{m,c:col,j:k?0:.02,b:k||0}); // (the blind side is one wall of brick, not a row of tinted boards)
  for(let i=0;i<n;i++) {
    const z=front-i*tread, z2=i===n-1?back:z-tread, y=low+(i+1)*rise, c=i%2?cb:ca;
    quad([x0,i?y-rise:base,z],[x1,i?y-rise:base,z],[x1,y,z],[x0,y,z],G.mixHex(c,0x3a2a1c,.1));
    quad([x0,y,z],[x1,y,z],[x1,y,z2],[x0,y,z2],G.mixHex(c,0xfff0d4,.14));
    quad([x1,base,z],[x1,base,z2],[x1,y,z2],[x1,y,z],ca,-3);
  }
  quad([x1,base,back],[x0,base,back],[x0,top,back],[x1,top,back],ca,-3);
  r.steps={x0,x1,front,back,land,low,top,rise,tread,n};
}

/* w1 what years do to a house: bricks that stand bare at the corners (courses of the same wall, so they meet the lines the
   wall shader draws, js/core.js code -3.2) and the soot of evening lamps over the door. Nothing stands out more than 2 cm. */
function worn(g,m,r,seed,clay) {
  if(G.GFX && G.GFX.worn===0)return;
  const R=G.rng(seed*7+3), C=0.17, y0=m[13], lo=Math.ceil((y0+.05)/C), hi=Math.floor((y0+r.h-.35)/C);
  for(const sx of [-1,1]) for(const sz of [1,-1]) {
    const up=lo+2+Math.floor(R()*6), a=lo+8+Math.floor(R()*5), b=a+(R()<.6 ? 2+Math.floor(R()*4) : 0);
    for(let k=lo;k<hi;k++) {
      const foot=k<up, top=k>=a&&k<b; if(!foot&&!top)continue;
      const t=foot ? 1-(k-lo)/(up-lo+1) : .5, u=.20+.44*t*(.6+.6*R()), v=.20+.44*t*(.6+.6*R()), e=.004+.008*R(), c=clay(0,(k*C-y0)-r.h/2);
      g.box(u+e,C,v+e,{m,at:[sx*(r.hw+e-(u+e)/2),(k+.5)*C-y0,sz*(r.hd+e-(v+e)/2)],c,j:.02,b:-3.2});
    }
  }
  if(seed%5<3) { // soot: the wall itself darkens over the lintel, widest just above it
    const H=r.h-tall-.42, W=gap*2+.5; if(H>.2)g.surf((u,v)=>[(u-.5)*W,tall+.19+H*v,r.hd+.006],12,7,{m,j:0,b:-3,flip:true,foot:1,
      cuv:(u,v)=>{const q=Math.abs(u-.5)*2, s=Math.max(0,1-q*q*(1+1.2*v))*(1-v); return G.mixHex(clay(0,tall+.19+H*v-r.h/2),0x49331f,.66*Math.min(1,s*1.25));}});
  }
}

// Egyptian village doors and the two marked, abandoned houses on the old road.
D.shell = function (g, m, o) {
  if (!building || o.doorX || !o.w || !o.d || (!o.retreat && (!o.stair || o.h<2.9))) return false;
  const { w,d,h,c } = o, x=m[12], y=m[13], z=m[14], hw=w/2, hd=d/2;
  const r = { x,y,z,hw,hd,h,retreat:o.retreat,c:m[0],s:m[8],a:Math.atan2(m[8],m[0]),angle:0,m:G.m4(),inside:G.m4() };
  // Raise plinth, lintel, leaf and room together. On sloping lots the
  // highest ground inside the footprint would otherwise swallow the bed.
  r.floor=y+0.13;
  for(const u of [-1,0,1]) for(const v of [-1,0,1]) {
    const ground=building.heightAt(...world(r,u*(hw-0.24),v*(hd-0.24)));
    r.floor=Math.max(r.floor,ground+0.035);
  }
  // The leaf also swings out over the ground before the wall: its foot (.06 above r.y) never runs through a rise there.
  if(!o.retreat)for(let t=.17;t<=sweep;t+=.17) for(const q of [.5,.98])
    r.floor=Math.max(r.floor,building.heightAt(...world(r,-gap+q*Math.cos(t),hd+.04+q*Math.sin(t)))+.08);
  r.y=r.floor-0.13;
  // The slab in env.house is centred .10 m above the wall and .25 m
  // thick. The old wall collision included the parapet in the entire roof.
  r.top=r.y+h+.225;
  m[13]=r.y;
  const lot=building;
  r.ground=(u,v)=>lot.heightAt(...world(r,u,v))-r.y;
  r.awning=!!o.awning;
  // The flight before the door ends where the ground really is at its foot, also on a slope.
  let step=r.floor-building.heightAt(...world(r,0,hd+0.6));
  for(let k=0;k<3;k++) {
    r.run=Math.min(1.9,Math.max(0.44,step*1.8));
    step=r.floor-Math.min(...[-.5,0,.5].map(u=>building.heightAt(...world(r,u,hd+r.run+.05))));
  }
  const seed = Math.abs(Math.round(x*133 + z*71)), band = [0x8e4635,0x38665d,0x476383,0xb07537][seed%4];
  const box=(X,Y,Z,W,A,B,C,rz=0)=>g.box(W,A,B,{m,at:[X,Y,Z],rz,c:C,j:0.02});
  const clay = (px,py) => G.mixHex(G.mixHex(c,0x896747,0.24),G.mixHex(c,0xffe4b4,0.21),Math.max(0,Math.min(1,py/h+0.5)));
  // One plastered surface: the pieces round the opening share their colour, so no seam shows beside the door.
  const wall=(X,Y,Z,W,A,B)=>g.box(W,A,B,{m,at:[X,Y,Z],c:(px,py)=>clay(px,py+Y-h/2),j:0,b:-3});
  wall(0,h/2,-hd+0.1,w,h,0.2);
  // A recessed reveal, painted lintel and narrow clerestory vents on the blind walls.
  for (const t of [-1,1]) {
    wall(t*(hw-0.1),h/2,0,0.2,h,d-0.4);
    wall(t*(hw+gap)/2,h/2,hd-0.1,hw-gap,h,0.2);
    box(t*(gap+0.085),tall/2,hd+0.032,0.17,tall,0.24,0xd1bb94);
    box(t*(gap+0.085),0.21,hd+0.05,0.2,0.32,0.26,0xa0845d);
    box(t*(gap+0.085),tall-0.13,hd+0.045,0.2,0.08,0.26,band);
    for (let j=-1;j<=1;j++) box(t*hw,h-0.74,0.32*j,0.024,0.32,0.2,0x584330);
    box(t*hw,h-0.94,0,0.15,0.075,1.15,0xb29670);
  }
  wall(0,(h+tall)/2,hd-0.1,2*gap,h-tall,0.2);
  box(0,tall+0.1,hd+0.05,2*gap+0.54,0.2,0.29,0xd9be90);
  box(0,tall+0.1,hd+0.206,2*gap+0.38,0.09,0.024,band);
  box(0,-0.035,hd+0.08,2*gap+0.36,0.32,0.48,0xb5946a);
  if (step>0.23) {
    const count=Math.ceil(step/0.17);
    r.porch={n:count,step};
    for(let i=0;i<count;i++) {
      const tread=r.run/count;
      box(0,0.112-0.55-i*step/count,hd+(i+0.5)*tread,2*gap+0.5,1.1,tread+0.01,0xba9a70);
    }
  }
  if (!o.awning && !r.retreat) {
    for (let i=-2;i<=2;i++) box(i*0.25,tall+0.1,hd+0.228,0.078,0.078,0.028,0xf6dfae,pi/4);
  }
  if(!r.retreat) {
    // The two high windows of the room are real openings in the back wall.
    r.panes=paneAt(r);
    for(const u of r.panes) {
      box(u,2.11,-hd-0.004,0.72,0.56,0.03,0x2c2018);
      box(u,2.45,-hd-0.05,1.08,0.11,0.2,0x7a5232);
      box(u,1.78,-hd-0.05,1.02,0.08,0.22,0xc9b28c);
      box(u,2.11,-hd-0.03,0.05,0.56,0.04,0x6d4a2d);
    }
    if(o.stair)stairway(g,m,r,G.mixHex(c,0x000000,0.05),G.mixHex(c,0x000000,0.11));
  }
  // The ladder list is known once the villages have been built. Leave a
  // real opening in the parapet and a clear landing beside the drying rack.
  r.finish=()=>{
    if(r.retreat){
      G.Shelters.facade(g,m,r);
      return;
    }
    worn(g,m,r,seed,clay);
    // A flat roof is a room of its own: a knee-high wall runs all round it,
    // open only where the ladder and the outside stair arrive.
    r.rim=[];
    const rim=(x0,x1,z0,z1)=>{
      if(x1-x0<.05||z1-z0<.05)return;
      const X=(x0+x1)/2,Z=(z0+z1)/2;
      g.box(x1-x0,.44,z1-z0,{m,at:[X,h+.425,Z],j:0.02,b:-3,c:(px,py)=>G.mixHex(clay(px,h/2),0xfff4dc,py>0?.2:0)});
      r.rim.push([X,Z,x1-x0,z1-z0]);
    };
    const ox=hw+.13, oz=hd+.13, t=.19, door=r.steps ? r.steps.back+r.steps.land+.04 : -oz+t;
    if(r.ladder){ rim(-ox,-hw+.3,oz-t,oz); rim(-hw+1.12,ox,oz-t,oz); }
    else rim(-ox,ox,oz-t,oz);
    rim(-ox,ox,-oz,-oz+t);
    rim(-ox,-ox+t,-oz+t,oz-t);
    rim(ox-t,ox,door,oz-t);
    // Cast a different silhouette over each doorway, with cloth draped over
    // the parapet, a reed windbreak or drying poles. Stairs on the right stay clear.
    if (seed%3===0) {
      const span=Math.min(2.1,w*0.32), start=-hw+(r.ladder?1.48:.38), top=h+0.665;
      g.surf((u,v)=>[start+span*u,top-(0.99+0.075*Math.sin(pi*u))*v,hd+0.2+0.05*v*Math.cos(u*16)],
        16,6,{m,ds:true,cuv:(u,v)=>v>0.82 || u<0.08 || u>0.92 ? 0xe5c48d : v>0.65 || v<0.18 ? 0x784a32 : band});
      for (let i=0;i<9;i++) box(start+(i+0.5)*span/9,top-1.05-0.07*Math.sin(pi*(i+0.5)/9),hd+0.21,0.02,0.13,0.025,0xd6ac74);
      box(start+span/2,top,hd,span,0.05,0.45,0xdfc18b);
    } else if (seed%3===1) {
      for (let k=0;k<2;k++) box(-hw+0.36+k*1.83,h+0.71,-hd+0.41,0.09,1.08,0.09,0x795337);
      for (let i=0;i<6;i++) box(-hw+1.28,h+0.43+i*0.14,-hd+0.44,1.94,0.121,0.048,i%2?0xc29960:0xb38651);
    } else {
      for (let i=0;i<4;i++) box(-hw+(r.ladder?1.55:.34)+i*.24,h+0.34,-0.24,0.17,0.17,d-0.9,0x92683d);
      for (const k of [-1,1]) box(-hw+(r.ladder?1.91:.7),h+.435,k*(hd-0.85)-0.24,1,0.045,0.08,0x604629);
    }
  };
  rooms.push(r);
  return r;
};
D.ladderAnchor=c=>{
  const r=rooms.find(q=>Math.hypot(c.x-q.x,c.z-q.z)<.05 && Math.abs(q.hw-c.hw)<.05);
  if(!r)return null;
  r.ladder=true;
  const [x,z]=world(r,-r.hw+.712,r.hd+.214);
  return [x,z,r.a,r.top];
};
function leaf(g) {
  const wood = [0x7d5131,0x805739,0x73472c,0x835738];
  const b=(x,y,z,w,h,d,c)=>g.box(w,h,d,{at:[x,y,z],c,j:0.02});
  const wide=2*gap-.012, n=5;
  for(let i=0;i<n;i++) b((i+0.5)*wide/n,tall/2+.028,0,wide/n-0.004,tall-.068,0.072,wood[i%4]);
  for (const y of [0.4,1.7]) for (const t of [-1,1]) {
    b(wide/2,y,t*0.05,wide-.03,0.115,0.05,0x5a371e);
    for (const x of [0.1,wide-.1]) g.cyl(0.025,0.028,0.04,6,{at:[x,y,t*0.08],rx:pi/2,c:0xb28544});
  }
  b(grip,1.16,-0.055,0.13,0.18,0.045,0x815328);
  b(grip,1.16,0.055,0.12,0.18,0.044,0x463421);
  g.surf((u,v)=>[(0.075+0.016*Math.cos(v*2*pi))*Math.cos(u*2*pi)+grip,
    (0.075+0.016*Math.cos(v*2*pi))*Math.sin(u*2*pi)+1.11,0.095+0.016*Math.sin(v*2*pi)],12,5,{ds:true,c:0xbb8740});
}
// What stands around the house: people walk round the stair and the jars, the
// roof wall holds on to someone who climbed up, and the stair carries a walker.
function outworks(W,r) {
  const add=(u,v,w,d,q)=>{
    const [x,z]=world(r,u,v);
    return W.addCol(Object.assign({x,z,w,d,a:r.a,cam:false,noTop:true,noClimb:true},q));
  };
  for(const [u,v,w,d] of r.rim||[])add(u,v,w,d,{y0:r.top-.1,y1:r.top+.44});
  // env.house sets two or three jars by the right corner and two awning posts.
  const n=r.hw<2.7?2:3, u0=r.hw-.4-.225*(n-1), low=r.y+r.ground(u0,r.hd+.45);
  add(u0,r.hd+.45,.45*n-.09,.38,{y0:low-.3,y1:low+.55});
  if(r.awning)for(const t of [-1,1]){
    const [x,z]=world(r,t,r.hd+1.3);
    W.addCol({x,z,r:.07,y0:r.y-1,y1:r.y+2.2,cam:false,noTop:true,noClimb:true});
  }
  const f=r.steps, e=r.porch;
  // The steps before the door are walked too, whether it is open or shut.
  if(e)W.addStair({x:r.x,z:r.z,a:r.a,u0:-gap-.25,u1:gap+.25,va:r.hd-.12,vb:r.hd+r.run+.04,
    v0:r.hd+r.run,y0:r.floor-e.step,v1:r.hd,y1:r.floor,n:e.n,npc:true});
  // The flight itself is one of the world's stairs (world.js addStair): the same surface for every drawn stair.
  if(f)W.addStair({x:r.x,z:r.z,a:r.a,u0:f.x0-.04,u1:f.x1+.06,va:f.back-.06,vb:f.front+.7*f.tread,
    v0:f.front,y0:r.y+f.low,v1:f.front-f.n*f.tread,y1:r.y+f.top,n:f.n});
}
// Two stools at the long sides of Joseph's own table: his towards the door, hers across.
D.stools=r=>[1,-1].map(t=>world(r,-.3*r.sx,-.5*r.sz+t*(.38*r.sz+.34)));
const stool=g=>{
  g.lathe([[.001,.37],[.19,.37],[.215,.4],[.2,.44],[.001,.43]],18,{at:[0,0,0],c:0x8a5c36,j:0});
  for(let i=0;i<3;i++){ const a=i*2.094+.4; g.cyl(.028,.022,.39,9,{at:[Math.cos(a)*.15,.19,Math.sin(a)*.15],rz:-Math.cos(a)*.16,rx:Math.sin(a)*.16,c:0x6d4526,j:0}); }
};
function furnish(list,h,r){
  H.drawRoom(list,h,r.inside);
  if(h.t!=='mine')return;
  r.stools=r.stools||D.stools(r).map(([x,z])=>G.m4trs(G.m4(),x,r.floor,z,r.a,0,0,1,1,1));
  for(const m of r.stools)list.push({mesh:H.mk('hStool',stool),m,outline:true});
}
// Ground that has to stay open: the step before a door and the foot of a stair.
D.inWay=(x,z,m=0)=>rooms.some(r=>{
  if(Math.abs(x-r.x)+Math.abs(z-r.z)>17)return false;
  const [u,v]=local(r,x,z), f=r.steps;
  return Math.abs(u)<.8+m && v>r.hd-.2 && v<r.hd+2.2+m ||
    !!f && u>f.x0-m && u<f.x1+m && v>f.back-m && v<f.front+.9+m;
});
const build=E.build;
E.build=function(W) {
  rooms.length=0; H.retreats=[]; active=pending=arrival=trail=null; building=W;
  try { build.apply(this,arguments); } finally { building=null; }
  for (const r of rooms) {
    r.solid=W.near(r.x,r.z).find(c=>c.t==='b' && Math.hypot(c.x-r.x,c.z-r.z)<0.05 && Math.abs(c.hw-r.hw)<0.05 && Math.abs(c.hd-r.hd)<0.05);
    [r.dx,r.dz]=world(r,0,r.hd);
    r.sx=(2*r.hw-0.53)/7.2; r.sz=(2*r.hd-0.53)/6.2;
    if(r.solid)r.solid.y1=r.top;
    if(r.retreat&&r.solid)G.Shelters.register(r);
    r.finish();r.finish=null;
    W.bareBox?.({x:r.x,z:r.z,hw:r.hw,hd:r.hd,ca:r.c,sa:r.s}); // no grass through the floor tiles
    outworks(W,r);
    G.m4trs(r.inside,r.x,r.floor,r.z,r.a+pi,0,0,r.sx,1,r.sz);
  }
  if(W.nodes)W.nodes=W.nodes.filter(n=>!D.inWay(n.x,n.z,.15));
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
      r.walls.push(box(t*(r.hw-0.11),0,0.22,2*r.hd),box(t*(r.hw+side)/2,r.hd-0.11,r.hw-side,0.22));
    }
    r.roof=W.addRoof({x:r.x,z:r.z,w:2*r.hw,d:2*r.hd,a:r.a,y:r.y+r.h,top:r.top,k:'home'});
    // Keep pedestrians on their ordinary route past this door.
    const guard=box(0,r.hd,2*side,0.14);
    guard.cam=false; guard.npcOnly=true; guard.ajar=true;
    r.gate=box(0,r.hd,2*side,.09);
    r.walls.push(guard,r.gate);
    const item=(x,z,w,d,h)=>r.walls.push(box(-x*r.sx,-z*r.sz,w*r.sx,d*r.sz,h));
    if(r.retreat)G.Shelters.furniture(r.retreat,item);
    else {
      item(-2.5,1.9,0.92,1.85,0.4);
      item(2.9,-2,0.64,0.63,1.05);
      item(0.3,0.5,1.34,0.74,0.69);
    }
    if(h.t==='mine'){
      item(2.4,2.3,0.95,0.62,0.58);
      for(const [x,z] of D.stools(r))r.walls.push(W.addCol({x,z,r:.21,y0:r.floor-.1,y1:r.floor+.44,seat:true,cam:false,on:false}));
    }
    const l=r.retreat?{}:H.layouts[h.L] || {};
    for (const [x,z] of l.cols || []) r.walls.push(box(-x*r.sx,-z*r.sz,0.39*r.sx,0.39*r.sz,2.8));
    for(const q of [l.bench,l.part,l.stair]) if(q) r.walls.push(box(-q[0]*r.sx,-q[1]*r.sz,q[2]*r.sx,q[3]*r.sz,q===l.bench?0.46:2));
  }
  r.roof.on=true;
  for(const c of r.walls)c.on=true;
  r.gate.on=false;
  r.solid.on=false;
}
function returnToStreet(a){
  for(const {n,walk,step} of a.yielding){
    if(n.walk && n.walk!==step)continue;
    if(walk)n.walk=walk;
    else n.schedSlot=-1;
  }
}
function shut() {
  if (!active) return;
  const {r}=active;
  returnToStreet(active);
  if(r.walls){ for(const c of r.walls)c.on=false; r.roof.on=false; }
  r.solid.on=true; r.closing=true; r.waited=0;
  const follow=active.entered && !active.film && behind(r);
  if(follow){ for(const c of r.walls)c.on=c!==r.gate; r.roof.on=true; r.solid.ajar=true; }
  r.last=r.retreat ? null : active.h; // the room stays drawn until the leaf has covered it
  // Whoever let him in stays in the room as long as it can be seen past the leaf.
  const n=game.ENT?.npcs.hHost;
  r.left=null;
  if(n && active.s===state() && r.angle>0){ r.left=n; n.noTalkNow=true; if(n.act==='inviteIn')n.act=null; }
  else if(active.s===state() || active.entered)H.dropHost();
  if(follow)trail={r,h:active.h,s:active.s,boom:0};
  active=null;
}
/* The lens walks out after him. It used to leap to his shoulder blades the moment he crossed the sill, because the
   house was a closed box again. Now walls, roof and open leaf stay as they are until the lens itself is outside. */
let trail=null;
function behind(r){
  const C=game.CAM,p=player();
  if(!C || !p || game.mode!=='play' || game.cineOn || game.cineCam || p.ride || p.climb)return false;
  const [u,v]=local(r,C.x,C.z), [pu,pv]=local(r,p.x,p.z);
  return Math.abs(u)<r.hw && v<r.hd+.12 && v>-r.hd && pv>r.hd-.1 && pv<r.hd+5.5 && Math.abs(pu)<4;
}
function endTrail(){
  const {r}=trail; trail=null;
  r.solid.ajar=false;
  if(active?.r===r)return;
  for(const c of r.walls)c.on=false;
  r.roof.on=false;
}
/* He turns along the street while the lens is still indoors: the eye swings so that it keeps seeing him through the
   doorway, and draws up to the sill, instead of being cut off by the jamb. */
function lead(dt){
  const {r}=trail, C=game.CAM, p=player(), [u,v]=local(r,p.x,p.z), out=v-r.hd;
  const way=Math.abs(u)>.2 || (p.spd>.6 && Math.cos(p.face-r.a)<.75), set=game.SET;
  if(!way){ trail.boom=0; return; }
  if(set.autoCam && !set.fixView && C.lookT>.6 && out>.15){
    const off=G.angDiff(C.yaw,r.a+Math.atan2(-u,-out));
    const q=Math.sign(off)*Math.min(Math.abs(off),dt*Math.min(4.2,Math.abs(off)*9));
    C.yaw+=q; C.lag=(C.lag||0)+q;
  }
  const want=Math.max(1.25,Math.hypot(u,out)-.12), now=trail.boom || Math.max(want,C.cDist||want);
  trail.boom=now+(want-now)*(1-Math.exp(-dt*7));
}
D.boom=()=>trail?.boom || 9;
D.lens=()=>{
  if(trail)return trail.r.roof;
  const r=active?.entered && !active.film && active.r;
  return r && local(r,player().x,player().z)[1]>r.hd-.1 && behind(r) ? r.roof : null;
};
function emptied(r){ if(r.left && game.ENT?.npcs.hHost===r.left)H.dropHost(); r.left=null; }
function find(d) { return d && rooms.find(q=>q.solid && Math.hypot(q.dx-d.x,q.dz-d.z)<0.24); }
D.roomOf=find;
D.threshold=function(d) {
  const r=find(d);
  return r && {x:r.dx,z:r.dz,floor:r.floor,a:r.a,run:r.run,w:r.hw,height:r.h,depth:r.hd,angle:r.angle,solid:r.solid.on};
};
const ease=(a,b,t)=>{ const k=G.clamp((t-a)/(b-a),0,1);return k*k*(3-2*k); };
const pulse=(t,c,w)=>ease(0,1,1-Math.abs(t-c)/w);
if(G.Motion) {
  const poses=G.Motion.POSES, B=G.HBI;
  const reach=(rig,x,y,z,k)=>G.Human?.reach(rig,'R','w',[x,y,z],k,[.86,-.65,-.34]);
  poses.tapDoor=(rig,u)=>{
    const raised=ease(.02,.29,u)*(1-ease(.67,.994,u));
    const tap=pulse(u,.352,.094)+pulse(u,.57,.1);
    rig.set(B.chest,.025+.06*raised+.046*tap,-.086*raised,0);
    rig.set(B.head,-.117*raised+.024*tap,.125*ease(.54,.9,u),0);
    reach(rig,-.144,1.284+.052*raised-.032*tap,.277+.137*tap,raised);
  };
  poses.latch=(rig,u)=>{
    const k=ease(0,.29,u)*(1-ease(.49,.86,u));
    rig.set(B.chest,.028+.135*k,-.08*k,0); rig.set(B.head,.126*k);
    reach(rig,-.172,1.038-.047*k,.359+.122*ease(.32,.64,u),k);
  };
  poses.tapDoor.up=poses.latch.up=true;
  poses.inviteIn=(rig)=>{
    const hand=active?.palm;
    if(!hand)return;
    const {x,y,z,k,w,t}=hand;
    rig.set(B.chest,.073*k,-.125*k,-.05*w); rig.set(B.head,.11*k,.163*k,.03*w);
    reach(rig,x,y,z,k);
    // Two short steps back from the moving edge. Keep the planted foot
    // in place while the other foot slides past it.
    for(const sign of [-1,1]){
      const prog=ease(sign===1 ? .02 : .39,sign===1 ? .57 : .95,t);
      const up=Math.sin(prog*pi), off=prog-w;
      G.Human?.plant(rig,sign===1?'L':'R',[.13*sign+.326*off,.076+.083*up,-.684*off],1);
    }
  };
}
// People who have stopped right in front of their house make room for a
// visitor. A passing walk must not replace the actor's saved address.
function makeRoom(r,a) {
  for (const n of Object.values(game.ENT.npcs)) {
    if(a.yielding.some(q=>q.n===n))continue;
    if (!n.vis || !n.d.folk || n.d.fixed || n.talking || n._chat || n.sleep || n.pass || n.follow || n.schedHidden || n._inCart) continue;
    if (Math.hypot(n.x-r.dx,n.z-r.dz)>1.56+r.run) continue;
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
      a.yielding.push({n,walk,step:n.walk});
      break;
    }
  }
}
// The only operation that can release the outside collider lives here.
// Opening is a local, cancellable visit, never a persistent permission.
let pending=null,arrival=null,aside=0;
D.prepare=function(d) {
  const r=find(d);
  if(!r || active || pending || arrival?.r===r)return;
  if(arrival)returnToStreet(arrival);
  arrival={r,yielding:[]};
  makeRoom(r,arrival);
};
D.visit=()=>active?.h;
D.pending=()=>!!pending;
function cancel() {
  if(pending && player().emote?.k==='tapDoor')G.Acts?.stop();
  if(pending) returnToStreet(pending);
  pending=null;
}
D.pendingAction=()=>({
  d:-2,label:'기다리기 취소',x:pending.d.x,z:pending.d.z,y:1.2,
  noMagnet:true,key:'hWait',use:()=>{if(pending && pending.t>.7)cancel();}
});
function openDoor(a) {
  const {r,h,v}=a;
  if(trail)endTrail();
  r.closing=false; h.inPlace=true;
  if(!r.angle)r.out=false;
  active=Object.assign(a,{time:0,entered:false});
  makeRoom(r,a);
  if(h.kind==='private'){
    active.host=H.placeHost(v,h,world(r,.36,r.hd-.42));
    if(!active.host){ shut(); return; }
    const n=active.host;
    n.atWork=true; n.act='inviteIn'; n.face=n.homeFace=r.a;
    if(n.rig)n.rig.cut=1;
    hostStep(active);
  }else{
    player().emote={k:'latch',t:0,dur:.667};
    if(!v.open && !v.mine)H.placeHost(v,h);
  }
}
D.request=function(v,d,h,greet) {
  const p=player(), r=find(d), s=state();
  // A leaf on its way home from the street side: inside its arc he pulls it open again, otherwise it falls shut first.
  if(r && r.out && r.angle && (r.angle<.3 || round(r,p)[0]>-turn(r)))return;
  if (!r || active || pending || !v || v.id!==h.v || H.door(v,h.i)!==d ||
      p.ride || p.swim || p.carry || p.act || p.atk || p.climb || game.cineOn || !p.grounded ||
      s.flags.inHouse || v.when && !v.when(s) || Math.abs(p.y-r.floor)>1.58) return;
  const [u,z]=local(r,p.x,p.z);
  const knock=h.kind==='private';
  // He walks at the jamb, or a passer-by nudged him off the middle: whoever
  // stands there steps aside and his own walk slides over to the opening.
  if(!knock && Math.abs(u)>.34 && Math.abs(u)<1.05 && z>r.hd+.17 && z<r.hd+1.3){
    if(!active && !pending){ D.prepare(d); if(arrival?.r===r)arrival.approach=.34; }
    aside=-Math.sign(u); aside={x:r.c*aside,z:-r.s*aside};
  }
  if(z<r.hd+.17 || Math.abs(u)>(knock ? .6 : .56))return;
  if(!knock && z>r.hd+.51){
    // A waiting customer can block the step before the hand reaches the door.
    // Give them time to move without granting entry or opening from a distance.
    if(z<r.hd+1.82){
      D.prepare(d);
      if(arrival?.r===r)arrival.approach=.34;
    }
    return;
  }
  if(knock && z>r.hd+.82)return;
  const a={r,v,d,h,greet,t:0,s,step:s.step,ox:p.x,oz:p.z,
    yielding:arrival?.r===r ? arrival.yielding : []};
  if(arrival?.r===r)arrival=null;
  h.kind=H.describe(v,h.i).kind;
  if(h.kind!=='private'){openDoor(a);return;}
  pending=a;
  p.emote={k:'tapDoor',t:0,dur:1.08};
};
function answerDoor(dt,s){
  const a=pending,p=player();
  if(a.s!==s || a.step!==s.step || game.cineOn || game.mode!=='play' ||
    p.act || p.atk || p.climb || !p.grounded || p.ride || p.swim ||
    Math.hypot(p.x-a.ox,p.z-a.oz)>.46 || Math.abs(p.y-a.r.floor)>1.58 ||
    a.v.when && !a.v.when(s) || (a.t>.12 && a.t<.88 && p.emote?.k!=='tapDoor')){
    cancel();return;
  }
  if(G.UI.busy())return;
  const from=a.t, t=a.t+=dt, {v,h,r}=a;
  for(const hit of [.38,.616])if(from<hit && t>=hit){
    game.sfx('knuckle',{vol:.74,pitch:hit<.5 ? .94 : 1.065,x:r.dx,z:r.dz});
    G.haptic?.('tap');
  }
  if(t<.96)return;
  if(from<.96 && H.mayEnter(v,h.i))game.sfx('step',{surf:'stone',vol:.38,x:r.x,z:r.z});
  if(t>=1.26 && !a.answer){
    a.answer=H.answer(v,h.i);
    if(a.answer.no){G.UI.toast(a.answer.no);cancel();return;}
    const line=a.answer.elder?'어서 오시게.':a.answer.fem?'네, 들어오세요.':'잠깐만요. 문 열어 드릴게요.';
    G.UI.toast(a.answer.name+'  “'+line+'”');
  }
  if(t<1.89)return;
  const again=H.answer(v,h.i);
  if(again.no || again.name!==a.answer.name){
    G.UI.toast(again.no || '집 안이 조용해졌어요.');cancel();return;
  }
  h.guest=again;
  pending=null;
  openDoor(a);
}
function hostStep(a){
  const n=a.host,r=a.r;
  if(!n)return;
  const t=a.time/1.34,w=ease(.09,.9,t);
  // Door-local offsets, in metres. The handle travels on a circle about the hinge.
  const u=.36+.46*w, d=.42+.62*w;
  [n.x,n.z]=world(r,u,r.hd-d); n.col.x=n.x; n.col.z=n.z;
  const q=r.angle*r.angle*(3-2*r.angle)*swing;
  const k=ease(0,.18,t)*(1-ease(.352,.54,t));
  a.palm={k,w,t,x:-gap+grip*Math.cos(q)-.067*Math.sin(q)-u,
    y:1.02,z:d-grip*Math.sin(q)-.067*Math.cos(q),};
  if(t>=1){
    n.act=null; n.atWork=false; n.noTalkNow=false; n.d.noTag=false;
    n.homeFace=r.a-.41;
    G.Gaze?.at(n,'hero',2.35);
    a.host=null;
  }
}
D.point=function(h,x,z) {
  if (!h || !h.inPlace || !active) return null;
  const r=active.r;
  return world(r,-x*r.sx,-z*r.sz);
};
D.matrix=h=>h && h.inPlace && active && active.r.inside;
D.floor=h=>h && h.inPlace && active ? active.r.floor : null;
D.outside=()=>!!active && !active.entered;
D.close=()=>{ if (active && !active.entered) { sound(0.76); shut(); } };
// On load the street schedule starts at each person's home address.
// Reserve the visitor's saved space before the first physics step. The
// resident who answered has a separate interior rig until the door shuts.
function restoreStreet(r){
  for(const n of Object.values(game.ENT.npcs)){
    if(!n.d.folk||n.d.fixed||n.follow||n.pass||n._inCart)continue;
    const [u,v]=local(r,n.x,n.z);
    if(Math.abs(u)>r.hw+.32||v < -r.hd-.32||v>r.hd+1.02)continue;
    if(v>r.hd-.2&&Math.abs(u)>1.04)continue;
    const side=u<0?-1:1;
    for(const edge of [1.59*side,-1.59*side,2.4*side,-2.4*side]){
      const [x,z]=world(r,edge,r.hd+.94);
      if(game.solidAt(x,z,.43))continue;
      // Only the live pose changes. Keep the saved job, address and route.
      n.x=n.col.x=x;n.z=n.col.z=z;n.y=game.W().heightAt(x,z);
      if(n.rig)n.rig.cut=1;
      break;
    }
  }
}
D.restore=function(s) {
  cancel();shut();if(trail)endTrail();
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
  h.i=index;h.kind=H.describe(v,index).kind;
  active={r,h,v,s,entered:true,yielding:[],time:2}; r.closing=false; r.out=false; r.angle=1; bind(r,h);
  player().y=r.floor;
  if(!game.preview){
    restoreStreet(r);
    makeRoom(r,active);
    if(!v.mine&&!v.open&&!h.lockReq){
      if(h.kind==='private'){
        active.host=H.placeHost(v,h,world(r,.82,r.hd-1.04));
        hostStep(active);
      }else H.restoreHost(v,h.i);
    }
  }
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
        if(r.porch || Math.abs(u)>gap+.25)return game.W().stairAt?.(x,z) ?? null;
        const y=game.W().heightAt(x,z);
        return y+(r.floor-y)*(r.hd+r.run-v)/(r.run+0.1);
      }
    }
  }
  else for(const r of rooms)if(r.left && r.closing){
    const [u,v]=local(r,x,z);
    if(Math.abs(u)<r.hw && Math.abs(v)<r.hd)return r.floor;
  }
  const own=floor && floor.apply(this,arguments);
  return typeof own==='number' ? own : game.W()?.stairAt?.(x,z) ?? own;
};
const update=E.update;
E.update=function(dt,s) {
  const res=update.apply(this,arguments);
  if(arrival && !player().magnet?.a.post){
    arrival.approach=(arrival.approach||0)-dt;
    if(arrival.approach<=0){returnToStreet(arrival);arrival=null;}
  }
  if(aside){ const p=player(),k=Math.min(.05,dt*1.15); if(!p.magnet && !p.act && !p.climb)game.W().move(p,aside.x*k,aside.z*k,.38,p.y); aside=0; }
  if(trail && (active || pending || trail.s!==s || !behind(trail.r)))endTrail();
  if(trail)lead(dt);
  { const r=trail ? trail.r : active?.entered && !active.film && !game.cineOn ? active.r : game.cineOn ? null : rooms.find(q=>q.closing&&q.angle>0&&!q.retreat); if(r)letOut(r,dt); }
  if(pending)answerDoor(dt,s);
  if(!active || game.mode!=='play')return res;
  const a=active, {r,h}=a, p=player(), [u,v]=local(r,p.x,p.z), depth=r.hd-v;
  const priv=h.kind==='private',delay=priv ? .253 : .076;
  a.time+=dt;
  if(a.time>=delay && a.time-dt<delay)sound(.9);
  // Let the leaf clear Joseph's back. Close while he stays inside, then
  // swing it free again as he approaches the threshold from the room.
  if(a.entered){
    const clear=(depth>1.44 || (depth>.5 && (u>.92 || u< -1.02))) && !(a.film && a.film());
    if(clear)a.clearTime=(a.clearTime||0)+dt;
    else a.clearTime=0;
    if(a.clearTime>.31 && !a.closing){a.closing=true;sound(.76);}
    if(a.closing && depth<1.2 && Math.abs(u)<.82 && (r.out || !r.angle || r.angle>.5)){
      // Shut behind him: he pushes it open ahead of himself, towards the street.
      if(!r.angle){
        r.out=true;
        if(!p.emote && !p.act && !p.carry && !game.cineOn)p.emote={k:'latch',t:0,dur:.667};
      }
      a.closing=false;sound(.91);
    }
  }
  if(a.closing)r.angle=Math.max(0,r.angle-dt/.68);
  else r.angle=Math.min(1,r.angle+Math.max(0,Math.min(dt,a.time-delay))/(a.entered ? .35 : priv ? .72 : .46));
  if(r.out && !a.closing && r.angle<1)giveWay(r,dt);
  if(a.entered)r.gate.on=r.angle<(r.out ? .5 : .65);
  // On his way out the eye settles behind his back, so that he is seen opening the door.
  const C=game.CAM, set=game.SET;
  if(a.entered && C && set.autoCam && !set.fixView && !game.cineOn && !game.cineCam && !p.magnet && p.spd>.6 && C.lookT>1 && !C.lagX && depth>.1 && depth<3.2 && Math.abs(u)<1.3 && Math.cos(p.face-r.a)>.6){
    const off=G.angDiff(C.yaw,r.a+pi);
    const q=Math.sign(off)*Math.min(Math.abs(off),dt*Math.min(3.4,.3+Math.abs(off)*3.2));
    C.yaw+=q; C.lag=(C.lag||0)+q;
  }
  if(a.host)hostStep(a);
  if (r.angle>=0.68 && r.solid.on) bind(r,h);
  if(a.film && !a.entered) {
    if(depth>0.02 && !r.solid.on){ a.entered=true; s.flags.inHouse=h; }
  } else if(!a.entered) {
    if(Math.hypot(u,depth)>(priv?4:1.48) || (a.time>(priv?7:1.65) && depth<-.22) || a.s!==s || a.step!==s.step || (h.kind==='private' && H.night()) || p.ride || p.climb || Math.abs(p.y-r.floor)>1.6 || game.cineOn) D.close();
    else if(depth>0.02 && Math.abs(u)<side && !r.solid.on){
      a.entered=true; s.flags.inHouse=h; a.greet();
    }
  } else if (s.flags.inHouse!==h || depth < -Math.max(0.42,r.run-0.02) || Math.abs(u)>r.hw+0.5 || v < -r.hd-0.45 || p.y>=r.y+r.h-0.15) {
    const leave=s.flags.inHouse===h;
    shut();
    if(leave){
      s.flags.inHouse=null; if(!r.out)sound(.76);
      if(h.lockReq && depth<0 && depth>-2)H.seal(h);
    }
  }
  return res;
};
// How far round the hinge a point lies (0 = across the doorway, growing with the
// outward leaf), and how far from it. The leaf itself stands at -turn(r).
function round(r,q){
  const [u,v]=local(r,q.x,q.z), x=u+gap, z=v-r.hd;
  return [Math.atan2(z,x),Math.hypot(x,z)];
}
// Closing, the leaf never goes through him: it waits at his shoulder until he has moved.
function touches(r,q,dt){
  const [a,d]=round(r,q), t=-turn(r);
  return d<1.3 && a>-.2 && a<t && t-a<Math.asin(Math.min(1,.34/Math.max(.35,d)))+dt*4;
}
// Opening, it sends whoever stands before it a step back, clear of its edge.
// He comes out: whoever walks towards the same door, or stops before it, lets him by. Shoulder against
// shoulder in the opening, a passer-by used to press him back into the house.
function letOut(r,dt){
  const p=player(), [pu,pv]=local(r,p.x,p.z), out=pv-r.hd;
  if(out<-1.1 || out>1.7 || Math.abs(pu)>1 || p.spd<.4 || Math.cos(p.face-r.a)<.3)return;
  for(const n of Object.values(game.ENT.npcs)){
    if(!n.vis||n.d.animal||n.d.fixed&&!n.walk||n.sit||n.d.sit||n.sleep||n._chair||n===r.left||n._inCart||n.pass||n.follow||n.schedHidden||n.talking)continue;
    const [u,v]=local(r,n.x,n.z), off=u-pu;
    if(v<r.hd+.1 || v<pv-.2 || v>pv+2.2 || Math.abs(off)>(n.walk?1.6:.86))continue;
    const way=n.letSide&&n.letR===r ? n.letSide : (n.letR=r,n.letSide=off<0?-1:1), pace=(n.walk?.sp||0)*(Math.abs(off)>.95?1:1.35), k=dt*Math.max(1.9*(Math.abs(off)<.95),pace)*way, x=n.x,z=n.z; // (still beside the way: she waits there)
    const back=dt*2*G.clamp((1.7-Math.hypot(off,v-pv))/.4,0,1);
    n.col.on=false; game.W().move(n,r.c*k+r.s*back,-r.s*k+r.c*back,.32); n.col.on=true; // (near him the step forward waits)
    if(Math.hypot(n.x-x,n.z-z)<Math.abs(k)*.3)n.letSide=-way;
    n.col.x=n.x;n.col.z=n.z;
  }
}
function giveWay(r,dt){
  const t=-turn(r), W=game.W();
  for(const n of Object.values(game.ENT.npcs)){
    if(!n.vis||n._inCart||n.pass||n.schedHidden||Math.abs(n.x-r.dx)+Math.abs(n.z-r.dz)>4)continue;
    const [a,d]=round(r,n);
    if(d>1.5||a<t-.2||a>sweep+.3)continue;
    const x=n.x,z=n.z, [u,v]=local(r,x,z), k=Math.min(1.55-d,dt*3.4)/Math.max(.2,d);
    const [X,Z]=world(r,u+(u+gap)*k,v+Math.max(.05,v-r.hd)*k);
    n.col.on=false; W.move(n,X-x,Z-z,.32); n.col.on=true;
    n.col.x=n.x;n.col.z=n.z;
  }
}
// Someone still stands where the leaf comes round from the wall.
function inSweep(r,dt){
  if(!r.out)return false;
  const hit=q=>{ const [u,v]=local(r,q.x,q.z); return v>r.hd-.15 && Math.hypot(u+gap,v-r.hd)<1.42; };
  if(hit(player()))return true;
  r.waited+=dt;
  if(r.waited<5)for(const n of Object.values(game.ENT.npcs))if(n.vis && !n.schedHidden && hit(n))return true;
  return false;
}
/* A film may lead him through his own door. `held()` keeps the leaf open for whoever follows.
   settle() is the state in which the film ends, also when it was skipped. */
D.film=function(v,d,h,held) {
  const r=find(d);
  if(active && !active.entered)shut(); // a door that was just opening for him
  if(!r || active)return null;
  cancel(); if(arrival){returnToStreet(arrival);arrival=null;}
  h.inPlace=true; h.kind=H.describe(v,h.i).kind; r.closing=false; if(!r.angle)r.out=false;
  const a=active={r,v,d,h,s:state(),step:state().step,t:0,time:0,entered:false,yielding:[],film:held,greet(){}};
  makeRoom(r,a);
  return {settle(){
    if(active!==a)return;
    if(r.solid.on)bind(r,h);
    a.entered=true; state().flags.inHouse=h; a.film=null;
  }};
};
const dyn=E.dyn;
E.dyn=function(list,s,g,time) {
  dyn.apply(this,arguments);
  const C=game.cineCam || game.CAM, p=player();
  for (const r of rooms) {
    if (Math.abs(r.x-p.x)+Math.abs(r.z-p.z)>92 && Math.abs(r.x-C.x)+Math.abs(r.z-C.z)>92){ if(r.closing && r.left){ emptied(r); r.closing=false; r.angle=0; r.last=null; } continue; }
    if(trail?.r===r)furnish(list,trail.h,r);
    else if(r.closing){
      const dt=Math.min(0.1,Math.max(0,time-(r.t ?? time)));
      if(r.angle!==1 ? !(r.out && touches(r,p,dt)) : !inSweep(r,dt)){
        if(r.out && r.angle===1)sound(.76);
        r.angle=Math.max(0,r.angle-dt/(r.out ? .85 : .65));
      }
      if(!r.angle){ r.closing=false; r.last=null; emptied(r); }
      else if(r.last && active?.r!==r)furnish(list,r.last,r);
    }
    r.t=time;
    const [x,z]=world(r,-gap,r.hd+0.04);
    G.m4trs(r.m,x,r.y,z,r.a+turn(r),0,0,1,1,1);
    list.push({mesh:H.mk('hDoorLeaf',leaf),m:r.m,outline:true});
  }
  if(active)furnish(list,active.h,active.r);
};
/* v65 at dusk the houses light their lamps one after another: the two high windows glow and throw a warm pool on the wall and the ground behind the house;
   late at night most go dark again, a few stay lit. (G.GFX.window; the light itself is one of the flames of js/firelight.js) */
addEventListener('load',()=>{ try { if(!G.Light||!G.Light.add)return; G.Light.add(push=>{
  const F=G.GFX||{}; if(!F.on||!F.window||active)return; const S=state(), p=player(); if(!S||!p||(S.flags&&S.flags.inHouse))return;
  const t=((S.time%24)+24)%24;
  for(const r of rooms){ if(r.retreat||!r.panes)continue; const dx=r.x-p.x, dz=r.z-p.z; if(dx*dx+dz*dz>2500)continue;
    const h=Math.abs(Math.sin(r.x*12.9898+r.z*78.233)*43758.5453)%1, on=17.4+h*1.5, off=h<0.28?29.5:21.8+h*3.2, tt=t<6?t+24:t; if(tt<on||tt>off)continue;
    const [x,z]=world(r,0,-r.hd-0.42), spots=r.panes.map(u=>{const [a,b]=world(r,u,-r.hd-0.06);return [a,r.y+2.11,b];});
    push(x,r.y+1.95,z,5.2,1,spots); }
}); } catch(e){} });
})(window.G);
