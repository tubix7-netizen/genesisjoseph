/* 약속의 길 — v30 the title: the land itself. Wide, slow pictures from Joseph's road follow one another behind the lettering — the hills
   above his father's tents at sundown, a caravan of camels going down to Egypt, the Nile before the pyramids — each with a low sun of its own.
   Portrait keeps the horizon in the middle (lettering in the sky, menu on the dark ground); landscape keeps the subject to the right of them.
   titleVista() in ep_sources/joseph/f_runtime.js hands over to G.Title.start(); the finished story keeps its own picture (vizTitle). */
(function (G) {
'use strict';
const T = G.Title = { on: false, i: 0, t0: 0, fade: 1 }, Gm = () => G.Game, PI = Math.PI, lerp = (a, b, k) => a + (b - a) * k, sm = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const LEN = 15, IN = 1.6, OUT = 1.3; // seconds of one picture, and of its fades
const CAR = ['ishmael', 'camel1', 'midian', 'camel2', 'ishBoy', 'camel3'];
/* p: where the land is loaded round (and where Joseph stands when `him`); cam(k): from/to over the picture; sun: direction [x, height, z] */
const SHOTS = [
  { id: 'caravan', p: [76, 25], hour: 18.5, sun: [-1, 0.24, 0.02], car: { from: [50, 24], to: [50, 60] },
    cam: k => ({ c: [84 - k * 1.4, 1.3, 25 + k * 1.2], l: [50, 0, 25.5], ly: 17 }), wide: 9, fov: 0.8,
    sky: { top: [0.16, 0.10, 0.26], hor: [1.0, 0.36, 0.09], fog: [0.92, 0.38, 0.14], sun: [1.3, 0.5, 0.18], amb: [0.30, 0.2, 0.28], gnd: [0.2, 0.11, 0.1], cloud: [1.0, 0.42, 0.22], den: 1 / 170 } },
  { id: 'nile', p: [-72, -152], hour: 18.6, sun: [-1, 0.13, -0.12],
    cam: k => ({ c: [-68, 3.2, -151 + k * 2.2], l: [-205, 0, -172], ly: 22 }), wide: 40, fov: 0.78,
    sky: { top: [0.17, 0.14, 0.38], hor: [1.0, 0.50, 0.30], fog: [0.90, 0.46, 0.34], sun: [1.2, 0.56, 0.32], amb: [0.36, 0.28, 0.42], gnd: [0.2, 0.15, 0.2], cloud: [1.0, 0.55, 0.45], den: 1 / 330 } },
  { id: 'hill', p: [230, -32], face: -PI / 2, him: true, hour: 18.3, sun: [-1, 0.2, 0.17],
    cam: k => ({ c: [234.6 + k * 0.9, 1.9 + k * 0.2, -31.2 - k * 0.5], l: [180, 0, -33.6], ly: 35 }), wide: 9,
    sky: { top: [0.24, 0.30, 0.60], hor: [1.0, 0.60, 0.46], fog: [0.86, 0.58, 0.56], sun: [1.08, 0.62, 0.44], amb: [0.42, 0.36, 0.48], gnd: [0.26, 0.2, 0.22], cloud: [1.0, 0.68, 0.6], den: 1 / 240 } },
];
T.SHOTS = SHOTS;
let veil = null;
function setVeil(v) { if (!veil) { veil = document.getElementById('tVeil'); if (!veil) return; } const s = v.toFixed(2); if (veil.dataset.v !== s) { veil.dataset.v = s; veil.style.opacity = s; } }
function place(id, x, z, f) { const n = Gm().ENT.npcs[id]; if (!n) return null; n.forceVis = true; n.x = x; n.z = z; n.y = Gm().W().heightAt(x, z); n.face = n.homeFace = f; n.wander = null; if (n.col) { n.col.x = x; n.col.z = z; } return n; }
function park() { for (const id of CAR) { const n = Gm().ENT.npcs[id]; if (n && n.forceVis) { n.forceVis = undefined; n.walk = null; } } }
function open(i) { // set the stage for picture i
  const g = Gm(), P = g.P, W = g.W(), s = SHOTS[T.i = i], S = g.S();
  P.x = s.p[0]; P.z = s.p[1]; P.y = W.heightAt(P.x, P.z); P.face = s.face || 0; P.vx = P.vz = 0; P.emote = P.cpose = P.carry = null; S.hand = null; S.time = s.hour; g.titleHero = !!s.him;
  if (s.him) g.setOutfit('default'); park();
  if (s.car) { const [ax, az] = s.car.from, [bx, bz] = s.car.to, f = Math.atan2(bx - ax, bz - az), dx = Math.sin(f), dz = Math.cos(f);
    CAR.forEach((id, k) => { const back = k * 3.5, x = ax - dx * back, z = az - dz * back, n = place(id, x, z, f); if (n) n.walk = { x: x + dx * 60, z: z + dz * 60, sp: 1.35, path: null, stuck: 0 }; }); }
}
T.start = function (S, g) {
  T.on = true; T.t0 = 0; T.last = 0; T.i = 0; open(0); setVeil(1);
  G.EP.joseph.titleCam = { x: SHOTS[0].p[0], z: SHOTS[0].p[1], r: 6, h: 2, fn: cam };
};
function cam(t, W, P) {
  if (!T.t0) T.t0 = t; let e = t - T.t0; const only = T.solo !== undefined;
  if (e > LEN && !only) { open((T.i + 1) % SHOTS.length); T.t0 = t; e = 0; }
  if (only && T.i !== T.solo) { open(T.solo); T.t0 = t; e = 0; }
  const s = SHOTS[T.i], k = Math.min(1, e / LEN), q = s.cam(k), tall = innerHeight > innerWidth;
  setVeil(only ? 0 : Math.max(1 - sm(0.35, IN, e), sm(LEN - OUT, LEN - 0.1, e))); // black until the new land has drawn itself
  const y0 = W.heightAt(s.p[0], s.p[1]), cy = Math.max(W.heightAt(q.c[0], q.c[2]) + 0.8, (s.him ? y0 : W.heightAt(q.c[0], q.c[2])) + q.c[1]);
  let lx = q.l[0], lz = q.l[2], ly = q.ly; const dx = lx - q.c[0], dz = lz - q.c[2], d = Math.hypot(dx, dz) || 1;
  if (!tall) { lx += dz / d * s.wide; lz -= dx / d * s.wide; } // the subject moves to the right of the lettering
  return { x: q.c[0], y: cy + Math.sin(t * 0.5) * 0.012, z: q.c[2], lx, ly, lz, fov: (s.fov || 0.95) * (tall ? 1 : 0.8) };
}
/* the light of the picture (EP.mood asks here first while the title is up) */
T.mood = function () {
  if(Gm().mode==='title'&&Gm().titleHero)return {mod(e){
    e.sunDir=[-.71,.64,.292];e.sunCol=[1.03,.787,.486];
    e.skyAmb=[.464,.435,.538];e.gndAmb=[.329,.237,.191];
    e.fogDen=.012;e.fogCol=[.96,.609,.312];
    e.skyTop=[.198,.153,.313];e.skyHor=[.994,.523,.233];
  }};
  if (!T.on || Gm().mode !== 'title') return null; const s = SHOTS[T.i], c = s.sky;
  return { mod(e) { e.skyTop = c.top; e.skyHor = c.hor; e.fogCol = c.fog; e.sunCol = c.sun; e.skyAmb = c.amb; e.gndAmb = c.gnd; e.cloudCol = c.cloud; e.fogDen = c.den; e.night = 0; const l = Math.hypot(...s.sun); e.sunDir = s.sun.map(v => v / l); } }; };
// A slowly breathing portrait once the family is safe. The top and bottom
// of the portrait screen belong to the calligraphy and the save buttons.
T.reunion=function(t,w,p){
  const aspect=innerWidth/innerHeight,wide=aspect>=1;
  const fov=wide?.699:.672,span=wide?3.017:Math.max(4.163,1.966/aspect);
  const shift=wide?-.193*aspect*span:0;
  const x=p.x,z=p.z;
  return {x:x+.161*Math.sin(t*.171),y:p.y+1.266+.014*Math.sin(t*.36),
    z:z+span/(2*Math.tan(fov*.5))+.082*Math.cos(t*.17),
    lx:x+shift,ly:p.y+(wide?1.015:1.042),lz:z,fov};
};
T.vizier=function(r,t){
  const B=G.HBI,breath=Math.sin(t*1.68);
  const pose=(i,x,y,z)=>{r.rot[i*3]=x;r.rot[i*3+1]=y;r.rot[i*3+2]=z;};
  r.off[0]=.017;r.off[1]=-.025+.0025*breath;r.off[2]=0;
  pose(B.pelvis,0,-.1,.016);
  pose(B.chest,-.062-.009*breath,.092,-.024);
  pose(B.head,.012,.105+.034*Math.sin(.412*t),.014);
  pose(B.uArmL,.16,-.11,.165+.008*breath);
  pose(B.fArmL,-.33,-.15,.024);
  pose(B.uArmR,.104,.308,-.316);
  pose(B.fArmR,-1.276,-.094,.27);
  pose(B.handR,.095,.184,.217);
  G.Human.plant(r,'L',[.185,.072,.092],1);
  G.Human.plant(r,'R',[-.182,.072,-.088],1);
  for(const s of ['L','R'])pose(B['foot'+s],-r.rot[B['thigh'+s]*3]-r.rot[B['shin'+s]*3],s==='L'?.202:-.176,0);
};
// The back rows stand on the steps of the forecourt. Their positions are
// title-only and never become collision geometry in the player's world.
const risers=[1.59,2.56,3.49,4.91];
T.step=z=>risers.reduce((h,d)=>h+(z>d?.216:0),0);
let finery;
function makeFinery(){
  const gold=0xd3a354,edge=0xffda89,blue=0x1b4260,teal=0x47978d,red=0xb35836;
  const part=(seed,build)=>{
    const g=new G.GB(seed);build(g);
    return {m:G.m4(),mesh:G.R.mesh(g)};
  };
  const steps=part(751,g=>{
    risers.forEach((d,i)=>{
      const y=i*.216;
      g.box(12,.218,6.68-d,{at:[0,y+.105,-(6.68+d)*.5],c:0xcd975d});
      g.box(11.98,.048,.121,{at:[0,y+.193,-d],c:0xf1c686});
      g.box(11.96,.032,.019,{at:[0,y+.129,-d-.003],c:0x9e6139});
      const length=risers[i+1]||6.68;
      g.box(2.338,.245,length-d+.044,{at:[0,y+.115,-(d+length)*.5+.064],c:0x194773});
      for(const s of [-1,1])
        g.box(.032,.25,length-d+.052,{at:[s*1.112,y+.117,-(d+length)*.5+.064],c:gold});
    });
  });
  const collar=part(831,g=>{
    const point=(a,v)=>{
      const c=Math.cos(a);
      return [(.102+.147*v)*Math.sin(a),.333-.034*v-(.031+.162*v)*c**2,
        .007+(.112+.085*v)*c];
    };
    // Concentric rows of faience, carnelian and gold over the shoulders.
    const rows=[0,.096,.249,.32,.558,.64,.71,.87,1];
    const count=39;
    for(let j=0;j<count;j++){
      const a=(j/count-.5)*3.46,b=a+3.46/count;
      const colors=[edge,blue,gold,j%3===0?teal:blue,edge,red,j%2?teal:blue,gold];
      for(let i=0;i<rows.length-1;i++){
        const t=rows[i],q=rows[i+1];
        g.quadN(point(a,t),point(a,q),point(b,q),point(b,t),{c:i===3&&j%6===2?gold:colors[i],j:.039});
      }
      if(j%2===1)g.sph(.009,7,5,{at:point(a,1),s:[.82,1.53,.85],c:j%4===1?edge:gold});
    }
    for(const [z,r,c] of [[.2,.036,gold],[.215,.024,teal],[.219,.014,blue]])
      g.sph(r,12,8,{at:[0,.135,z],s:[.85,1.05,.42],c});
  });
  const sash=part(837,g=>{
    for(const [r,y,h,c] of [[.204,.021,.086,blue],[.209,.066,.012,gold],[.209,-.025,.014,edge]])
      g.cyl(r,r,h,32,{at:[0,y,0],s:[1,1,.814],c});
    g.box(.123,.084,.035,{at:[0,.019,.174],c:gold});
    g.box(.09,.059,.035,{at:[0,.019,.18],c:blue});
    g.sph(.024,10,7,{at:[0,.02,.201],s:[1.16,.87,.36],c:edge});
    for(const s of [-1,1]){
      g.box(.028,.242,.01,{at:[s*.028,-.149,.188],rx:-.156,rz:s*.07,c:gold});
      g.box(.012,.224,.01,{at:[s*.028,-.149,.194],rx:-.156,rz:s*.07,c:teal});
    }
  });
  const scroll=part(838,g=>{
    g.cyl(.03,.029,.412,16,{c:0xefd096});
    for(const y of [-.115,.122])g.cyl(.0304,.0304,.008,16,{at:[0,y,0],c:0xcaa36c});
    for(const s of [-1,1]){
      g.cyl(.031,.031,.042,14,{at:[0,s*.173,0],c:blue});
      for(const d of [.15,.192,.218])g.cyl(.035,.035,.011,14,{at:[0,s*d,0],c:gold});
      g.cyl(.023,.023,.012,16,{at:[0,s*.221,0],c:0xba894e});
    }
  });
  return {collar,sash,steps,scroll};
}
T.regalia=(list,p)=>{
  const {collar,sash,steps,scroll}=finery||(finery=makeFinery());
  const w=p.rig.world,B=G.HBI,h=w[B.handR];
  collar.m=w[B.chest];sash.m=w[B.pelvis];
  G.m4trs(steps.m,p.x,p.y,p.z,0,0,0,1,1,1);
  G.m4trs(scroll.m,h[12]-.006,h[13]+.018,h[14]+.046,0,.122,.352,1,1,1);
  list.push(collar,sash,steps,scroll);
};
T.stop = function () { setVeil(0); if (!T.on) return; T.on = false; park(); };
})(window.G);
