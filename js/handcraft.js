/* 약속의 길 · 요셉 편 — 장막의 살림, 목자의 연장, 장터와 애굽의 세공.
   Fit everything to existing solid footprints. Keep the entrances, quest props,
   sellers' movable wares and the centre of each watering place clear. */
'use strict';
(function (G) {
const EP = G.EP.joseph;
const { PI, sin, cos } = Math;
const linen = 0xe8d6af, flax = 0xc49a61, oak = 0x7a5033, bark = 0x503523;
const madder = 0x993e2f, indigo = 0x395875, bronze = 0xc58a43, reed = 0x537768;
const at = (M, x, y, z, angle = 0, size = 1) =>
  G.m4mul(G.m4(), M, G.m4trs(G.m4(), x, y, z, angle, 0, 0, size));
function plank(g, m, x, y, z, w, h, d, c) {
  g.box(w, h, d, { m, at: [x, y, z], c, j: 0.02 });
}
function lozenge(g, m, x, y, z, w, h, c) {
  g.quadN([x, y-h, z], [x+w, y, z], [x, y+h, z], [x-w, y, z], { m, c, j: 0 });
}
// An arc in the vertical plane, for the clay handles, crooks and the bucket.
function bend(g, m, x, y, z, w, h, thickness, start, arc, c) {
  g.surf((u, v) => {
    const a = start + arc * v, r = cos(u * 2 * PI) * thickness;
    return [x + (w + r) * cos(a), y + (h + r) * sin(a), z + thickness * sin(u * 2 * PI)];
  }, 4, 7, { m, c, j: 0.02 });
}
function jug(g, m, paint) {
  const c = 0xb66b43;
  g.lathe([[0.12,0],[0.15,0.04],[0.24,0.21],[0.255,0.38],[0.226,0.46],
    [0.111,0.56],[0.096,0.66],[0.126,0.675],[0.12,0.71],[0.079,0.71],[0.074,0.635],[0,0.62]],
    9, { m, c: (x,y) => y > 0.66 ? paint : y > 0.54 ? 0x97502c : c, raw: true });
  for (const side of [-1, 1]) bend(g, m, side*0.15, 0.5, 0, 0.148, 0.131, 0.027, (side > 0 ? -0.37 : 0.33)*PI, 1.04*PI, c);
  g.cyl(0.259, 0.254, 0.065, 9, { m, at: [0,0.337,0], c: paint, cap: false, raw: true });
}
function bindings(g, m, x, y, z, rad) {
  for (let i = -1; i <= 1; i++) g.cyl(rad, rad, 0.034, 7, {
    m, at: [x, y + i * 0.037, z], c: i ? flax : linen, rz: 0.06, cap: false
  });
}
function tent(g, m, r, dye, family) {
  // Embroidered edging under the crossbar, knotted cords and corner tassels.
  plank(g,m, 0,2.316,1.91, 5.42,0.147,0.044, dye);
  for (let i = -9; i <= 9; i++) lozenge(g,m, i*0.28,2.316,1.937, 0.092,0.053, i%2 ? flax : linen);
  for (const side of [-1,1]) {
    const x = side*1.4;
    bindings(g,m,x,2.18,1.8,0.072);
    for (const u of [-1,0,1]) {
      const xx = x + u*0.075, y = 2.1 + Math.abs(u)*0.054;
      plank(g,m, xx,(y+2.29)/2,1.928, 0.016,2.29-y,0.016, flax);
      g.cyl(0.015, 0.045, 0.12, 6, { m, at: [xx,y-0.05,1.928], c: u ? dye : linen });
      g.sph(0.026,5,3,{m, at:[xx,y+0.014,1.928], c: bronze});
    }
  }
  // Striped runner on a rod against the rear wall. Keep Joseph's walk-in tent
  // free of extra furniture, including the area where Benjamin stands.
  const x = family === 'jacob' || family === 'wool' ? 0.82 : -0.78;
  plank(g,m, x,2.01,-1.39, 1.65,0.055,0.075, oak);
  plank(g,m, x,1.36,-1.38, 1.34,1.31,0.034, dye);
  for (const yy of [0.79,0.93,1.84,1.96]) plank(g,m,x,yy,-1.358,1.34,0.042,0.009,linen);
  for (const dx of [-0.4,0,0.4]) {
    lozenge(g,m,x+dx,1.38,-1.348,0.195,0.318,flax);
    lozenge(g,m,x+dx,1.38,-1.344,0.108,0.186,dye);
  }
  for (let i=-5;i<=5;i++) plank(g,m,x+i*0.12,0.66,-1.38,0.036,0.125,0.032,linen);
  if (!family) return;
  if (family === 'shepherd') {
    // A bedroll and a spare crook in the brothers' camp in Dothan.
    for (const z of [0.22, 0.74]) {
      g.cyl(0.24,0.24,1.4,10,{m,at:[-1.35,0.28,z],rz:PI/2,c:z>0.5?linen:reed,capB:true});
      for (const x of [-1.8,-0.9]) g.cyl(0.254,0.254,0.071,10,{m,at:[x,0.28,z],rz:PI/2,c:bark,cap:false});
    }
    crook(g,at(m,1.42,0,1.69),0);
    jug(g,at(m,1.93,0,0.98,-0.3),dye);
    return;
  }
  // A floor chest, folded blankets and a low table. The original chest is the base.
  for (const dx of [-0.19,0.19]) plank(g,m,1.5+dx,0.16,-0.59,0.044,0.31,0.032,bark);
  for (let i=0;i<3;i++) g.box(0.65,0.083,0.51,{m,at:[1.5,0.34+i*0.083,-0.89],ry:(i-1)*0.09,c:[linen,dye,flax][i]});
  const tentFrame=m; m=at(m,.416,0,-.019);
  for (const xx of [-0.6,0.6]) for (const zz of [-0.235,0.235]) plank(g,m,xx,0.183,0.71+zz,0.09,0.28,0.09,oak);
  plank(g,m,0,0.335,0.71,1.47,0.086,0.7,oak);
  if (family === 'jacob') {
    jug(g,at(m,-0.435,0.378,0.67,0.35,0.83),linen);
    g.lathe([[0.18,0],[0.26,0.025],[0.3,0.105],[0.26,0.09],[0,0.017]],10,
      {m,at:[0.24,0.378,0.72],c:flax,flat:true});
    for (let i=0;i<7;i++) g.sph(0.081,6,4,{m,at:[0.24+0.155*sin(i*2.4),0.46+(i>4?0.12:0),0.72+0.139*cos(i*2.4)],c:i%2?0x7d4441:0xc58943});
  } else if (family === 'baker') {
    for (let i=0;i<3;i++) {
      g.sph(1,8,4,{m,at:[-0.28+i*0.047,0.446+i*0.111,0.71],s:[0.303,0.071,0.242],c:i===1?0xb06a38:0xdf9f4b});
    }
    jug(g,at(m,0.385,0.378,0.73,0.5,0.69),indigo);
  } else {
    // Wool dyed in three colours on the weaver's table.
    for (let i=-1;i<=1;i++) {
      const roll = at(m,0.368*i,0.522,0.68,i*0.1);
      g.cyl(0.143,0.143,0.51,9,{m:roll,rx:PI/2,c:[madder,linen,indigo][i+1],capB:true});
      g.cyl(0.148,0.148,0.058,9,{m:roll,rx:PI/2,c:flax,cap:false});
    }
  }
  m=tentFrame;
  jug(g,at(m,2.055,0,1.13,-0.33,1.18),linen);
  if (family === 'jacob') jug(g,at(m,1.68,0,0.81,0.57,0.77),dye);
  g.sph(0.33,8,5,{m,at:[-1.22,0.16,0.84],ry:-0.28,s:[1.42,0.47,0.85],c:dye});
}
function well(g,m,r,dye) {
  // Spare water jar and a coil of rope on the stone lip, not in the dipping area.
  jug(g,at(m,-1.32,0.884,0.61,0.47,0.88),dye);
  bindings(g,m,1.62,1.436,0.2,0.088);
  bend(g,m,1.25,1.13,-0.35,0.144,0.164,0.016,0,PI,flax);
  g.surf((u,v)=>{
    const a = 6*PI*v, rad = 0.12 + v*0.1 + 0.018*cos(2*PI*u);
    return [1.16+rad*cos(a),0.91+0.018*sin(2*PI*u),0.922+rad*sin(a)];
  },4,32,{m,c:0xa77747});
}
function crook(g,m,x) {
  g.cyl(0.036,0.041,1.6,6,{m,at:[x,0.78,-0.078],c:oak});
  bend(g,m,x-0.135,1.58,-0.078,0.135,0.14,0.037,0,PI*1.15,oak);
  bindings(g,m,x,0.894,-0.078,0.06);
}
function fold(g,m,r,dye) {
  // A folded saddle cloth draped over the rail and a crook lashed beside it.
  g.surf((u,v)=>{
    const hang = Math.abs(v*2-1), x = (u-0.5)*1.27;
    return [x, 0.975-hang*0.56+0.024*cos(PI*u*4)*hang,
      (0.087 + hang*0.04 + 0.021*cos(u*PI*8))*Math.tanh((v-0.5)*24)];
  },12,10,{m,ds:true,inner:0.1,flatC:true,c:(x,y,z)=> {
    return Math.abs(x)>0.51?flax:(y>0.501&&y<0.599||Math.abs(x)>0.32&&Math.abs(x)<0.42)?linen:dye;
  }});
  for (let i=-5;i<=5;i++) plank(g,m,i*0.11,0.36,-0.129,0.025,0.15,0.026,i%2?linen:flax);
  crook(g,m,-0.9);
}
function medallion(g,m,kind,dye) {
  // A hanging trade symbol faces the aisle.
  for (const x of [-0.118,0.118]) plank(g,m,x,0.305,0,0.024,0.274,0.024,flax);
  for (const [rad,depth,c] of [[0.235,0.055,bronze],[0.203,0.066,dye]]) {
    g.cyl(rad,rad,depth,12,{m,rx:PI/2,c,capB:true,raw:true});
  }
  const mark = (x,y,w,h,c=linen,rz=0) => g.sph(1,6,4,{m,at:[x,y,0.042],s:[w,h,0.021],rz,c});
  if (kind==='fish') {
    mark(0.035,0,0.129,0.077);
    g.tri([-0.067,0,0.046],[-0.16,0.083,0.046],[-0.16,-0.083,0.046],{m,c:linen});
    mark(0.103,0.012,0.016,0.016,bark);
  } else if (kind==='fruit') {
    mark(0,0.1,0.031,0.093,linen,-1.14);
    for (let j=0;j<3;j++) for(let i=0;i<3-j;i++) mark((i+j*0.5-1)*0.08,0.04-j*0.079,0.034,0.034);
  } else if (kind==='herb'||kind==='grain') {
    plank(g,m,0,-0.02,0.04,0.014,0.28,0.012,linen);
    const n = kind==='grain'?3:2;
    for(let j=0;j<n;j++) for(const s of [-1,1]) mark(s*0.053,0.095-j*(0.17/(n-1)),0.028,0.066,linen,-s*0.78);
  } else {
    mark(-0.045,0.035,0.091,0.116,linen,-0.72);
    mark(0.065,-0.076,0.028,0.076,linen,0.81);
    mark(0.109,-0.125,0.056,0.021,linen,0.79);
  }
}
function stall(g,m,r,dye,kind) {
  // A scalloped hem and planked counter stay in place after the stall closes.
  for (let i=0;i<9;i++) {
    g.surf((u,v)=>[(i+u-4.5)*2.8/9, 2.079-v*(0.132+0.071*sin(u*PI)),1.097+v*0.038],
      4,1,{m,ds:true,c:i%2?linen:dye});
  }
  for(const y of [0.072,0.725]) plank(g,m,0,y,0.727,2.22,0.092,0.075,bark);
  for(let i=-3;i<=3;i++) plank(g,m,i*0.31,0.407,0.71,0.293,0.59,0.018,i%2?0x8f6142:0xa87a51);
  for(const s of [-1,1]) {
    bindings(g,m,s*1.1,1.905,0.8,0.067);
    plank(g,m,s*1.1,1.69,0.8,0.083,0.126,0.118,dye);
  }
  if (kind) medallion(g,at(m,kind==='grain'?0.808:-0.808,1.633,1.02),kind,dye);
  else {
    // Old market: the four pieces of fruit are part of the original model.
    for(let i=0;i<4;i++) g.lathe([[0.14,0],[0.221,0.103],[0.203,0.123],[0.117,0.03]],8,
      {m,at:[i*0.5-0.75,0.801,0.2],c:flax,flat:true});
  }
}
function gateway(g,m,r,w,dye) {
  // Painted jambs, a projecting cornice and a carved lotus on the lintel.
  const gold=0xd8a341;
  for (const side of [-1,1]) {
    const x = side*(w/2+0.6);
    for (const [y,h,c] of [[0.19,0.36,0xb8a281],[0.424,0.089,dye],[3.38,0.118,gold],[3.594,0.294,dye]]) {
      const width=1.29-y*0.028;
      plank(g,m,x,y,0,width,h,width+0.206,c);
    }
    plank(g,m,x,1.928,0.688,0.374,2.41,0.051,0xc6aa78);
    plank(g,m,x,1.928,0.717,0.304,2.315,0.025,dye);
    for(let i=0;i<5;i++) {
      const y=1.05+i*0.435;
      lozenge(g,m,x,y,0.734,0.114,0.166,linen);
      lozenge(g,m,x,y,0.741,0.074,0.082,gold);
    }
  }
  plank(g,m,0,4.39,0,w+2.72,0.148,1.68,dye);
  g.box(w+2.74,0.267,1.68,{m,at:[0,4.587,0],taper:1.075,c:0xe0cfab});
  plank(g,m,0,4.735,0,w+3.03,0.058,1.834,gold);
  plank(g,m,0,4.017,0.859,w+2.595,0.245,0.047,dye);
  for(const side of [-1,1]) for(let i=1;i<=Math.floor((w/2+0.85)/0.36);i++) {
    const x=side*(0.258+0.36*i);
    lozenge(g,m,x,4.016,0.89,0.132,0.088,i%2?linen:gold);
  }
  for(let i=-3;i<=3;i++) {
    const a=i*0.416;
    g.sph(1,7,4,{m,at:[0.221*sin(a),3.853+0.222*cos(a),0.902],s:[0.081,0.26,0.041],rz:-a,c:i%2?linen:gold});
  }
  g.sph(1,8,4,{m,at:[0,3.886,0.926],s:[0.184,0.091,0.058],c:reed});
}
function lilies(g,m,r,w,d) {
  // Use the same per-position seed as the nine pads of ENVX.pool. The original
  // round buds become the centres of the flowers without moving any leaf.
  for(let j=0;j<9;j++) {
    const x=(r()-0.5)*(w-0.8), z=(r()-0.5)*(d-0.8);
    if (j%3) continue;
    for (let k=0;k<12;k++) {
      const petal=at(m,x+0.1,0.404,z,k*2.4);
      const tip=k<7?0.239:0.145, h=k<7?0.113:0.164;
      const root=[0,0,0], end=[0,h,tip], mid=[0,h*0.23,tip*0.57];
      for(const s of [-1,1]) {
        const point=[s*0.069,h*0.58,tip*0.55],o={m:petal,c:k<7?0xb4bce4:0xeee4e2};
        if (s<0) g.quadN(root,point,end,mid,o); else g.quadN(root,mid,end,point,o);
      }
    }
    g.sph(0.055,6,4,{m,at:[x+0.1,0.525,z],c:0xf2bd50});
  }
}

function furnish(W) {
  const put = (fn,x,z,ry,s,...args) => W.place(fn,x,z,{ry,s,args,detail:true,col:null});
  // Canaan. These four tents have working tables or bedrolls. The open sleeping tent keeps its floor.
  put(tent,168,146,0.25,1.3,madder,'jacob');
  put(tent,163,162,0.9,1,indigo,'wool');
  put(tent,189,141,-1.1,1,reed,'baker');
  put(tent,151,-156,0.6,1,madder,'shepherd');
  put(tent,184,158,-2.24,1,madder,null);
  for (const [x,z] of [[160,150],EP.spots.hamletWell,EP.spots.dothanWell,[167,-104],
    EP.spots.well,[-21,-90],EP.spots.westVillage,EP.spots.southVillage]) {
    put(well,x,z,0,1,x<0?indigo:linen);
  }
  for (const [x,z,dye] of [[188.45,166.5,madder],[154,89.5,indigo],[152.05,-170,reed],[9,70.5,indigo]]) put(fold,x,z,0,1,dye);
  // The royal city market, the two village vendors, and the southern market.
  const half = PI/2;
  for (const [x,z,ry,dye,kind] of [
    [-26,-76,half,0x8a3a5a,'fruit'],[-18,-76,-half,indigo,'grain'],
    [-26,-66,half,reed,'herb'],[-18,-66,-half,0xab722c,'fish'],[-12.4,-69,-half,madder,'meat'],
    [-136,-48,0,reed,'fruit'],[-140,120,0,madder,'herb'],
    [2,124,0.3,madder],[-18,124,0.8,indigo],[4,110,1.3,reed],[-20,110,1.8,0xab722c]
  ]) put(stall,x,z,ry,1,dye,kind);
  put(gateway,-28,70,0,1,4,reed);
  put(gateway,-30,14,0,1,3.2,madder);
  put(gateway,-30,-142,0,1,5,indigo);
  for(const [x,z,w,d] of [[-18,58,8,5],[-44,-152,6,9],[-16,-152,6,9],[4,-134,5,3]]) put(lilies,x,z,0,1,w,d);
}
const build = EP.build;
EP.build = function (W) {
  const result = build.apply(this, arguments);
  // Append after nature, so the original geometry, seeded colours and collisions
  // have already been generated. World.finishStatics batches and culls the details.
  W._defer.push(() => furnish(W));
  return result;
};
})(window.G);
