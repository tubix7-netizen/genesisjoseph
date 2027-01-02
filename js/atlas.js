/* 약속의 길 · 여정 지도
   The relief and pen marks are baked once per world. Roads and walls stay
   in world coordinates until drawn, so even a close-up follows the terrain. */
'use strict';
(function (G) {
const A = G.Atlas = {};
const tau = 2 * Math.PI, clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const umber = '#522f1c', paper = '#ffedbf';
function stroke(c, path, color, width) { c.strokeStyle = color; c.lineWidth = width; c.stroke(path); }
function disc(c, x, y, r, color) { c.fillStyle = color; c.beginPath(); c.arc(x,y,r,0,tau); c.fill(); }
function relief(W, rand) {
  const canvas = document.createElement('canvas'), N = canvas.width = canvas.height = 960;
  const c = canvas.getContext('2d'), img = c.createImageData(N, N);
  const level = W.water ? W.water.level : -Infinity, step = W.size / N, z = W.N;
  // Tint the paper with local ground cover. Trace the river bank and contour
  // lines at interpolated elevations, including the two shallow crossings.
  for (let j = 0; j < N; j++) {
    const v = (j + .5) * step / W.cell, iy = Math.floor(v), b = v - iy;
    const fibre = rand() * 5 - 2.5;
    for (let i = 0; i < N; i++) {
      const u = (i + .5) * step / W.cell, ix = Math.floor(u), a = u - ix;
      const n = iy * z + ix, q = n + z, h = W.h;
      const y = (1-b) * ((1-a)*h[n] + a*h[n+1]) + b * ((1-a)*h[q] + a*h[q+1]);
      const id = n + (b > .5 ? z : 0) + (a > .5 ? 1 : 0);
      const o = 4 * (j*N+i), grain = fibre + (rand() - .5) * 18;
      let r, g, blue;
      if (y < level) {
        const d = Math.min(1, (level-y)*.64);
        r = 155 - 66*d; g = 183 - 38*d; blue = 159 - 18*d;
      } else {
        const leaf = clamp((W.col[3*id+1] - W.col[3*id] + .095)*4,0,1);
        const slope = 1 - W.ny[id], line = Math.abs(y/3.6 - Math.round(y/3.6));
        const ink = Math.min(1, slope*7) * Math.max(0,1-line*10) * 40;
        const L = 30*(W.nx[id]-W.nz[id]) - ink - Math.min(23, y*.87);
        r = 236 - leaf*52 + L; g = 205 - leaf*21 + L; blue = 150 - leaf*33 + L*.78;
      }
      const l = grain - Math.max(0,1-Math.abs(y-level)*2.6)*48;
      img.data[o] = r+l; img.data[o+1] = g+l; img.data[o+2] = blue+l; img.data[o+3] = 255;
    }
  }
  c.putImageData(img,0,0);
  c.scale(1/step,1/step); c.translate(W.half,W.half);
  c.lineCap = c.lineJoin = 'round';
  const hills = new Path2D(), trees = new Path2D(), water = new Path2D(), dunes = new Path2D();
  for (let i=0; i<3700; i++) {
    const x = (rand()-.5)*W.size, y = (rand()-.5)*W.size;
    const id = Math.round((y+W.half)/W.cell)*z + Math.round((x+W.half)/W.cell);
    const s = .6 + rand()*.9;
    if (W.h[id] < level) {
      water.moveTo(x-1.5,y); water.quadraticCurveTo(x,y+.65,x+1.5,y-.25);
    } else if (W.ny[id] < .90) {
      // Downhill hatching.
      const dx = W.nx[id]*s*4, dy = W.nz[id]*s*4;
      for (let j=0; j<3; j++) {
        const u=x+dy*j*.41, v=y-dx*j*.41;
        hills.moveTo(u,v); hills.lineTo(u+dx,v+dy+rand());
      }
    } else if (W.col[3*id+1] > W.col[3*id]+.03) {
      trees.moveTo(x,y+1.4*s); trees.lineTo(x,y-.7*s);
      trees.moveTo(x-1.3*s,y); trees.quadraticCurveTo(x-1.9*s,y-1.2*s,x,y-3*s);
      trees.quadraticCurveTo(x+2*s,y-1.1*s,x+s,y);
    } else if (rand() < .13 && W.col[3*id] > .68) {
      dunes.moveTo(x-4*s,y); dunes.quadraticCurveTo(x,y-2*s,x+4*s,y);
      dunes.moveTo(x,y-.8*s); dunes.lineTo(x+2*s,y+.25);
    }
  }
  return {canvas,hills,trees,dunes,water};
}
// Trace the bank and 1.8 m elevation bands on the same triangulated surface
// as the terrain. Drawing in map coordinates keeps the close view crisp.
function contours(W){
  const contours=new Path2D(),shore=new Path2D();
  const L=W.water?.level??-1000,N=W.N,dx=W.cell,H=W.h;
  const cross=(x,y,h,x2,y2,h2,t)=>{const a=(t-h)/(h2-h);return [x+(x2-x)*a,y+(y2-y)*a];};
  function cut(a,b,c,t,d){
    const pts=[];
    for(const [i,j] of [[a,b],[b,c],[c,a]]){
      if((H[i]>t)===(H[j]>t))continue;
      pts.push(cross(i%N,Math.floor(i/N),H[i],j%N,Math.floor(j/N),H[j],t));
    }
    if(pts.length===2){
      d.moveTo(pts[0][0]*dx-W.half,pts[0][1]*dx-W.half);
      d.lineTo(pts[1][0]*dx-W.half,pts[1][1]*dx-W.half);
    }
  }
  for(let j=1;j<N;j++)for(let i=1;i<N;i++){
    const a=(j-1)*N+i-1,b=a+1,c=a+N,d=c+1;
    const lo=Math.min(H[a],H[b],H[c],H[d]),hi=Math.max(H[a],H[b],H[c],H[d]);
    if(hi-lo<.003)continue;
    if(lo<=L&&hi>L){cut(a,b,c,L,shore);cut(c,b,d,L,shore);}
    for(let t=Math.ceil(Math.max(L+.35,lo)/1.8)*1.8;t<hi;t+=1.8){
      cut(a,b,c,t,contours);cut(c,b,d,t,contours);
    }
  }
  return {contours,shore};
}
A.build = function (W, ep) {
  const rand = G.rng(3719), rel = relief(W,rand);
  const roads = new Path2D(), walls = new Path2D();
  for (const road of ep.roads || []) {
    road.forEach(([x,z],i) => { if (i) roads.lineTo(x,z); else roads.moveTo(x,z); });
  }
  for (const b of W.cols) if (b.t === 'b' && b.cam && !b.stage) {
    const cs=Math.cos(b.a||0), sn=Math.sin(b.a||0);
    for (const [x,z] of [[-b.hw,-b.hd],[b.hw,-b.hd],[b.hw,b.hd],[-b.hw,b.hd]]) {
      const u=b.x + cs*x + sn*z, v=b.z - sn*x + cs*z;
      if (x===-b.hw && z===-b.hd) walls.moveTo(u,v); else walls.lineTo(u,v);
    }
    walls.closePath();
  }
  const flecks = document.createElement('canvas'); flecks.width = flecks.height = 144;
  const f = flecks.getContext('2d');
  for (let i=0; i<1100; i++) {
    f.fillStyle = i%3 ? '#5a2e0e18' : '#fff8e133';
    f.fillRect(rand()*144,rand()*144,i%7 ? 1 : 2 + rand()*6,.45 + rand()*.7);
  }
  return {base:rel.canvas,rel, roads, walls, flecks,...contours(W)};
};
A.draw = function (a,c,W,sx,sz,k,w,h) {
  c.save();
  const x=sx(-W.half), y=sz(-W.half), l=W.size*k;
  c.fillStyle='#dfbe87'; c.fillRect(0,0,w,h);
  c.drawImage(a.base,x,y,l,l);
  c.save(); c.translate(sx(0),sz(0)); c.scale(k,k);
  c.lineCap = c.lineJoin = 'round';
  const r=a.rel, w0=Math.min(.55, .14+.84/k);
  stroke(c,a.shore,'#396457a5',.14+.61/k);
  if(k>2.15)stroke(c,a.contours,'#8e491d54',.056+.61/k);
  stroke(c,r.hills,'#57361768',w0);stroke(c,r.trees,'#3645209c',w0);
  stroke(c,r.dunes,'#99511e82',w0);stroke(c,r.water,'#f2efcdb5',w0);
  stroke(c,a.roads,'#93572dc9', 1.45+1.4/k);
  stroke(c,a.roads,'#ffe9af', 1.45+.15/k);
  if(k>5){
    c.setLineDash([.46,.32]);stroke(c,a.roads,'#ae765439',.085);c.setLineDash([]);
    c.save();c.translate(.28,.31);c.fillStyle='#522f194b';c.fill(a.walls);c.restore();
  }
  c.fillStyle='#926138bf'; c.fill(a.walls);
  stroke(c,a.walls,'#58361ecc', .18+.55/k);
  c.restore();
  c.strokeStyle='#925926a6'; c.lineWidth=1; c.strokeRect(x,y,l,l);
  c.setLineDash([2,5]); c.strokeRect(x-4,y-4,l+8,l+8);
  if (!a.pattern) a.pattern = c.createPattern(a.flecks, 'repeat');
  c.fillStyle=a.pattern; c.fillRect(0,0,w,h);
  const edge=c.createLinearGradient(0,0,w,0);
  edge.addColorStop(0,'#7239106b'); edge.addColorStop(.05,'#71381000');
  edge.addColorStop(.95,'#71381000'); edge.addColorStop(1,'#7239106b');
  c.fillStyle=edge; c.fillRect(0,0,w,h); c.restore();
  if (y > 94 && h-l-y > 70) {
    c.save(); c.translate(w/2, y*.57); c.textAlign='center'; c.textBaseline='middle';
    c.fillStyle='#67391d'; c.font='34px Journey, serif'; c.fillText('약속의 길',0,0);
    c.translate(0, h-y*.57-(h-y-l)*.52);
    // Eleven stars from Joseph's dream.
    for (let i=-5; i<=5; i++) {
      c.save(); c.translate(i*17, -12+i*i*.46); c.rotate(.12);
      const size = i===0 ? 1.6 : .82; c.scale(size,size);
      pen(c,'M-4 0 Q0 0 0 -6 Q0 0 4 0 Q0 0 0 6 Q0 0 -4 0','#8d5327','#6e391b',.65);
      c.restore();
    }
    c.restore();
  }
};

// Small pen drawings only for places which have been discovered.
const signs = {
  tent: 'M-12 5 Q-5 0 -3 -6 L3 -6 L11 4 L5 6 Z M-3 -6 L5 6 M-6 5 L-3 -1 L-1 5 M-5 -8 L-3 -6 L-1 -8',
  city: 'M-11 6 L-10 -6 H-4 L-3 -2 H3 L4 -6 H10 L11 6 Z M-2 6 V1 Q0 -2 2 1 V6 M-10 -3 H-4 M4 -3 H10',
  pyramid: 'M-13 6 L-3 -8 L4 6 Z M-3 -8 L13 5 L4 6 M0 -5 L8 6',
  boat: 'M-11 3 Q0 5 11 2 L6 7 H-6 Z M-1 4 V-9 L8 0 L-1 1 M-3 -6 L-8 1 L-3 0 Z',
  tree: 'M-3 7 L-1 0 C-11 3 -10 -5 -6 -5 Q-3 -12 2 -7 C10 -9 12 3 2 0 L3 7 Z M0 2 L-3 -3 M0 1 L4 -4',
  home: 'M-7 6 V-4 H-9 V-6 H8 V-4 H6 V6 Z M-2 6 V0 H2 V6 M-6 -3 H5',
};
function sign(p) {
  if (/나루|나일/.test(p.n)) return signs.boat;
  if (/피라미드/.test(p.n)) return signs.pyramid;
  if (/상수리|목초지/.test(p.n)) return signs.tree;
  if (/헤브론|세겜|도단|장터/.test(p.n)) return signs.tent;
  if (/궁|도성|신전|옥/.test(p.n)) return signs.city;
  return signs.home;
}
const collision = (boxes,b) => boxes.some(q=>q[0]<b[2] && q[2]>b[0] && q[1]<b[3] && q[3]>b[1]);
const inkPaths = new Map();
function pen(c, d, fill, line, width) {
  if (!inkPaths.has(d)) inkPaths.set(d, new Path2D(d));
  const path=inkPaths.get(d);
  if (fill) { c.fillStyle=fill; c.fill(path); }
  stroke(c,path,line,width);
}
/* the brush font holds only some of the letters: a name it cannot write whole is written in the plain one, not half and half */
const PLAIN='"Gowun Batang", serif', letters=new Map();
function brushed(c,t) {
  if (!document.fonts.check('20px Journey')) return true;
  const box=(f,ch)=>{ c.font='20px '+f; const m=c.measureText(ch); return [m.width,m.actualBoundingBoxLeft+m.actualBoundingBoxRight,m.actualBoundingBoxAscent+m.actualBoundingBoxDescent].map(v=>v.toFixed(1)).join(); }; /* (sums: the base line follows the first font of the list) */
  for (const ch of t) {
    if (ch<'가' || ch>'힣') continue;
    if (!letters.has(ch)) letters.set(ch,box('Journey, '+PLAIN,ch)!==box(PLAIN,ch));
    if (!letters.get(ch)) return false;
  }
  return true;
}
A.places = function (c,ep,S,sx,sz,k,w,h,boxes) {
  const list = [], hits = [];
  for (const p of ep.places || []) {
    if (p.when && !p.when(S)) continue;
    const state=G.UI.placeKnown ? G.UI.placeKnown(p,S) : 'seen';
    if (!state) continue;
    const x=sx(p.x), y=sz(p.z);
    if (x < -5 || x > w+5 || y < -5 || y > h+5) continue;
    list.push({p,x,y,town:p.k==='town',heard:state==='heard'});
  }
  c.save(); c.textAlign='center'; c.textBaseline='middle'; c.lineJoin='round';
  list.sort((a,b)=>b.town-a.town || a.heard-b.heard);
  for (const {p,x,y,town,heard} of list) {
    const box=[x-10,y-9,x+10,y+9];
    if (collision(boxes,box)) continue;
    if (!heard && (town || k>1.6)) {
      c.save(); c.translate(x,y);
      if (!town) c.scale(.76,.76);
      pen(c,sign(p),paper,umber,1.55); c.restore();
    } else {
      disc(c,x,y,4.7,heard?'#395460':umber); disc(c,x,y,2.7,heard?'#fbeaaf':'#cf7540');
    }
    boxes.push(box);
  }
  for (const {p,x,y,town,heard} of list) {
    const t=p.n+(heard?' ?':''), size=town ? 24 : 20;
    c.font=brushed(c,p.n) ? size+'px Journey, '+PLAIN : size-4+'px '+PLAIN;
    const half=Math.min(c.measureText(t).width/2+4, w/2-8);
    const ax=clamp(x,half+6,w-half-6);
    const options=[[ax,y-23],[ax,y+22],[x+half+15,y],[x-half-15,y],[ax,y-39],[ax,y+39]];
    for (const [u,v] of options) {
      const b=[u-half,v-11,u+half,v+11];
      if (b[0]<3 || b[1]<2 || b[2]>w-3 || b[3]>h-2 || collision(boxes,b)) continue;
      boxes.push(b); hits.push({b,p});
      c.lineWidth=3.8; c.strokeStyle='#ffedc1eb'; c.strokeText(t,u,v,2*half-8);
      c.fillStyle=heard?'#214859':town?'#64210f':'#40261a'; c.fillText(t,u,v,2*half-8);
      break;
    }
  }
  c.restore();
  return hits;
};
A.furniture = function (c,k,w,h) {
  c.save(); c.lineJoin='round'; c.translate(w-37,37);
  disc(c,0,0,26,'#fff1c7bb');
  for (const r of [17,25]) {
    c.strokeStyle='#713c23'; c.lineWidth=r===17 ? .7 : 1;
    c.beginPath(); c.arc(0,0,r,0,tau); c.stroke();
  }
  for (let i=0; i<8; i++) {
    const long=i%2===0;
    c.save(); c.rotate(i*tau/8);
    if (long) {
      pen(c,'M0 -24 L4 0 H-4 Z',paper,umber,.9);
      pen(c,'M0 -24 V0 H-4 Z',i===0?'#a72815':umber,umber,.6);
    } else pen(c,'M0 -14 L2 0 H-2 Z',umber,umber,.8);
    c.restore();
  }
  disc(c,0,0,4,umber); disc(c,0,0,2.5,'#f2bd62');
  c.font='18px Journey, serif'; c.textAlign='center'; c.textBaseline='middle';
  c.lineWidth=3; c.strokeStyle=paper; c.strokeText('북',0,-28); c.fillStyle='#822313'; c.fillText('북',0,-28);
  c.restore();
  c.save();
  const L=[100,50,20,10,5,2].find(d=>d*k<=92) || 2;
  c.translate(17,h-15);
  c.font='600 11px sans-serif'; c.textAlign='left'; c.textBaseline='bottom';
  c.lineWidth=3; c.strokeStyle=paper; c.strokeText(L+'걸음',0,-5); c.fillStyle=umber; c.fillText(L+'걸음',0,-5);
  c.fillRect(0,0,L*k,3); c.fillRect(0,-3,1.4,6); c.fillRect(L*k-1.4,-3,1.4,6);
  c.fillStyle=paper; c.fillRect(L*k/2,0,L*k/2-1.5,2); c.restore();
};
})(window.G);
