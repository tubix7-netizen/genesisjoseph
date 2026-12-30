/* 약속의 길 — v50 타고 내리는 몸짓 (js/getup.js)
   수레나 짐승 위로 순간에 옮겨 앉던 것을, 다가가 손으로 잡고 한 발을 올려 딛고 몸을 끌어올리는 동작으로 바꿔요.
   컷신이 시작되면(조용히 내릴 때) 동작 없이 바로 끝나요. ?getup=0 이면 끈다. */
'use strict';
(function (G) {
const { Game } = G, H = G.Human, Bd = G.Board = { on: () => !!Game.P.board, ok: !!H && !/[?&]getup=0\b/.test(location.search) }; if (!H) return;
const P = Game.P, lerp = (a, b, k) => a + (b - a) * k, cl = (x, a, b) => x < a ? a : x > b ? b : x, ss = (a, b, x) => { x = cl((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
const dA = (a, b) => { let d = (b - a) % (2 * Math.PI); return d > Math.PI ? d - 2 * Math.PI : d < -Math.PI ? d + 2 * Math.PI : d; };
const gy = (x, z) => { const W = Game.W(), g = W.heightAt(x, z), E = Game.EP(), f = E.floor ? E.floor(x, z, Game.S()) : null; return f === null || f === undefined ? g : Math.max(g, f); };
/* o: a = [x, z] foot of the climb · b = [x, z] where he ends · h = how high b stands above the ground · f0, f1 = where he looks at the start and the end
   kind 'step' (on to a floor), 'seat' (up to a bench), 'ride' (astride an animal; side = which hand the animal is on) */
Bd.up = function (o, done) { if (!Bd.ok || P.board) { done(); return; }
  P.board = Object.assign({ up: true, t: 0, dur: o.kind === 'ride' ? 1.5 : 1.35, w: 0, lift: 0, done, y0: gy(o.a[0], o.a[1]) }, o); P.magnet = null; P.sprint = false; P.vx = P.vz = 0; begin(); };
Bd.down = function (o, done) { if (!Bd.ok || P.board) { done && done(); return; }
  P.board = Object.assign({ up: false, t: 0, dur: o.kind === 'ride' ? 1.35 : 1.2, w: 1, lift: o.h, done, y0: gy(o.a[0], o.a[1]) }, o); P.x = o.b[0]; P.z = o.b[1]; P.y = P.airTop = P.board.y0; P.face = o.f1; P.vx = P.vz = P.vy = 0; P.grounded = true; begin(); };
function begin() { const k = P.board; k.d0 = Math.hypot(k.a[0] - P.x, k.a[1] - P.z); k.L = k.up && k.kind === 'ride' ? -1 : 1; P.act = 'getOn'; P.actT = 0; P.actDur = 99; k.hf = []; }
Bd.finish = function () { const k = P.board; if (!k) return; P.board = null; if (P.act === 'getOn') { P.act = null; P.actT = 0; } P.spd = 0; P.phase = 0; if (!k.up) { P.x = k.a[0]; P.z = k.a[1]; P.y = P.airTop = gy(P.x, P.z); } P.vx = P.vz = P.vy = 0; if (k.done) k.done(); };
/* the same motion inside a scene: u = 0..1 of the way (call it from a shot's each) */
Bd.film = function (o, u) { if (!Bd.ok) return; if (!P.board || P.board.key !== o.key) { P.board = Object.assign({ up: true, t: 0, dur: 1, w: 1, lift: 0, done: null, y0: gy(o.a[0], o.a[1]) }, o); P.act = 'getOn'; P.actDur = 99; } P.board.t = Math.min(0.999, u); P.board.c1 = P.board.c2 = 1; const C = Game.CAM, y = C.yaw; Bd.update(0); C.yaw = y; };
Bd.filmEnd = function () { if (P.board) { P.board = null; P.act = null; P.actT = 0; } };
Bd.update = function (dt) { const k = P.board, C = Game.CAM; dt = Math.min(dt, 0.05); P.vx = P.vz = P.vy = 0; P.grounded = true; P.swim = false;
  if (k.up && k.w < 1) { /* a few steps to the place where he climbs on */ const dx = k.a[0] - P.x, dz = k.a[1] - P.z, d = Math.hypot(dx, dz); k.wt = (k.wt || 0) + dt;
    if (d > 0.06 && k.wt < 2.4) { const v = Math.min(1.9, d / dt, 0.7 + d * 2.4), f = Math.atan2(dx, dz); P.act = null; P.x += dx / d * v * dt; P.z += dz / d * v * dt; P.y = P.airTop = gy(P.x, P.z); P.face += cl(dA(P.face, d > .35 ? f : k.f0)*-Math.expm1(-dt*10),-7.8*dt,7.8*dt); P.spd = v; P.phase += v * dt * 3.4; if ((k.sd = (k.sd || 0) + v * dt) > 0.62) { k.sd = 0; Game.sfx('step', { vol: 0.35 }); } return; }
    // Settle into the near-side grip even if he started beside the
    // saddle facing away from it. The climb starts from this exact angle.
    const turn=dA(P.face,k.f0);
    if(k.kind==='ride'&&Math.abs(turn)>.045&&k.wt<2.96){
      P.face+=cl(turn,-7.1*dt,7.1*dt);
      P.spd=0;P.act=null;return;
    }
    P.spd = 0; k.w = 1; P.act = 'getOn'; P.actT = 0; k.a = [P.x, P.z]; k.y0 = gy(P.x, P.z); }
  k.t += dt / k.dur; const t = cl(k.t, 0, 1), raw = k.up ? t : 1-t;
  // The camel bends before Joseph crosses the saddle, then rises with him.
  const u=k.pose=k.kneel?cl((raw-(k.up?.169:0))/(k.up?.515:.649),0,1):raw; P.spd = 0; P.act = 'getOn'; P.actT = 0.5;
  /* the body: first the knee, then the push, then it settles (down: the reverse, a little quicker at the end) */
  const span=Math.hypot(k.b[0]-k.a[0],k.b[1]-k.a[1]);
  const stepIn=k.animal?cl(1-.532/Math.max(.45,span),0,.68)*ss(0,.364,u):0;
  const m = k.kind === 'ride' ? stepIn+(1-stepIn)*ss(.318,.916,u) : ss(0.26, 0.9, u), v = k.kind === 'ride' ? ss(0.16, 0.72, u) : ss(0.2, 0.74, u), top = k.kind === 'ride' ? 0.1 * Math.sin(Math.PI * ss(0.45, 1, u)) : 0;
  P.x = lerp(k.a[0], k.b[0], m); P.z = lerp(k.a[1], k.b[1], m); P.y = P.airTop = lerp(k.y0, gy(k.b[0], k.b[1]), m); k.v=v;k.top=top;
  k.lift = (k.h+(k.dy||0)) * v + top;
  P.face = k.f0 + dA(k.f0, k.f1) * (k.kind === 'ride' ? ss(0.251, 0.805, u) : ss(0.55, 1, u));
  if (C) C.yaw += dA(C.yaw, k.f1 + Math.PI) * Math.min(1, dt * 1.6);
  const cue = (n, at, s, o) => { if (!k['c' + n] && t > at) { k['c' + n] = 1; Game.sfx(s, o); } };
  if (k.up) { cue(1, 0.3, 'step', { surf: 'wood', vol: 0.6 }); cue(2, 0.78, k.kind === 'ride' ? 'hoof' : 'step', { surf: 'wood', vol: 0.5, pitch: 0.8 }); } else { cue(1, 0.25, 'step', { surf: 'wood', vol: 0.45 }); cue(2, 0.8, 'step', { vol: 0.8, pitch: 0.85 }); }
  if (k.t >= 1) Bd.finish(); };
{ const up = Game.EP; const wrap = () => { const E = up(); if (!E || E._getup) return; E._getup = 1; const r0 = E.rootY; E.rootY = function () { return (r0 ? r0.apply(this, arguments) || 0 : 0) + (P.board ? P.board.lift : 0); }; }; const f0 = Game.frame; Game.frame = function () { wrap(); return f0.apply(this, arguments); }; }
if (G.Cine && G.Cine.play) { const c0 = G.Cine.play; G.Cine.play = function () { if (P.board) Bd.finish(); return c0.apply(this, arguments); }; }
{ const s0 = Game.start; Game.start = function () { P.board = null; return s0.apply(this, arguments); }; const t0 = Game.teleport; Game.teleport = function () { if (P.board && P.board.t < 1) { const k = P.board; P.board = null; P.act = null; k.done = null; } return t0.apply(this, arguments); }; }

// ------------------------------------------------------------------ the body itself (feet and hands are placed in the world, the joints follow)
const { B, P: PO } = G.Motion._, V = (k, x, y, z) => { /* world → standing on his root */ const c = Math.cos(P.face), s = Math.sin(P.face), dx = x - P.x, dz = z - P.z; return [dx * c - dz * s, y - (P.y + k.lift), dx * s + dz * c]; };
const fn = (rig, p, t) => { const k = P.board, r = rig; if (!k || k.w < 1) return; const u = k.pose??(k.up ? cl(k.t, 0, 1) : 1 - cl(k.t, 0, 1)), set = G.Motion._.set;
  const dx = k.b[0] - k.a[0], dz = k.b[1] - k.a[1], D = Math.hypot(dx, dz) || 1, ux = dx / D, uz = dz / D, fx = Math.sin(P.face), fz = Math.cos(P.face), rx = -Math.cos(P.face), rz = Math.sin(P.face), yb = gy(k.b[0], k.b[1]), eb = Math.min(D, 0.55);
  const lean = Math.sin(Math.PI * ss(0, 1, u)); r.off[1] = -0.16 * Math.sin(Math.PI * ss(0.05, 0.6, u)) - (k.kind === 'seat' ? 0.74 * ss(0.72, 1, u) : 0.02);
  set(r, B.pelvis, 0.12 * lean); set(r, B.chest, 0.34 * lean); set(r, B.head, -0.2 * lean);
  const side = (sg, w) => [rx * sg * w, rz * sg * w]; /* sg +1 = his right */
  const foot = (R, a0, a1, arc) => { const s = side(R ? 1 : -1, 0.1), e = ss(a0, a1, u), gx = k.a[0] + s[0] - ux * 0.02, gz = k.a[1] + s[1] - uz * 0.02, tx = k.b[0] + s[0], tz = k.b[1] + s[1]; return V(k, lerp(gx, tx, e), lerp(k.y0, yb + k.h, ss(a0, (a0 + a1) / 2, u)) + arc * Math.sin(Math.PI * e) + 0.09, lerp(gz, tz, e)); };
  if (k.kind === 'ride') { /* astride: the near foot pushes off, the far leg swings over the croup */ const nearR = k.side < 0, e = ss(.317,.931,u), g = ss(.628,.979,u);
    for(const right of [false,true]){
      const th=right?B.thighR:B.thighL,sh=right?B.shinR:B.shinL,sg=right?-1:1;
      if(right!==nearR){
        const lift=Math.sin(Math.PI*e);
        set(r,th,lerp(.048,-1.22,g)+.662*lift,sg*(.05*g+.368*lift),sg*(1.242*lift+.52*g));
        set(r,sh,.176+.569*lift+.874*g,0,-sg*.1*g);
      }else{
        const hold=ss(.096,.593,u);
        set(r,th,lerp(.04,-1.22,hold),sg*.05*hold,sg*.52*ss(.207,.721,u));
        set(r,sh,.203+.847*hold+.44*Math.sin(Math.PI*hold),0,-sg*.1*hold);
      }
    }
    if(u<.359){
      const side=nearR?'L':'R';
      const stride=D-Math.min(D,.637);
      const aim=V(k,k.a[0]+ux*stride*ss(.034,.254,u)-Math.sin(k.f1)*.109,
             k.y0+.078+.055*Math.sin(Math.PI*ss(.023,.26,u)),k.a[1]+uz*stride*ss(.034,.254,u)-Math.cos(k.f1)*.109);
      H.plant(r,side,aim,1-ss(.206,.359,u));
    }
    const grip=1-ss(.279,.556,u),across=k.side*(.118+.109*grip);
    const hx=k.b[0]+Math.sin(k.f1)*.195+Math.cos(k.f1)*across,
          hz=k.b[1]+Math.cos(k.f1)*.195-Math.sin(k.f1)*across;
    const q=V(k,hx,yb+k.h+(k.dy||0)+.941-.136*grip,hz),hold=ss(.036,.307,u);
    const reins=ss(.561,.949,u);
    if(u>.534&&G.Reins)G.Reins.pose(r,B,p,t,0);
    else for(const s of [1,-1]){
      set(r,s===1?B.uArmL:B.uArmR,.06,0,s*.11);
      set(r,s===1?B.fArmL:B.fArmR,-.128,0,0);
    }
    for(const sg of [1,-1]){
      const at=[lerp(q[0]+sg*.126,sg*.165,reins),lerp(q[1],1.177,reins),lerp(q[2],.398,reins)];
      H.reach(r,sg>0?'L':'R','w',at,hold*(1-ss(.735,1,u)));
    } return; }
  const sit = k.kind === 'seat' ? ss(0.72, 1, u) : 0;
  H.plant(r, 'R', foot(true, 0.04, 0.32, 0.14), 1 - sit); H.plant(r, 'L', foot(false, 0.52, 0.84, 0.12), 1 - sit);
  if (sit > 0) { const m = (b, x, z) => { const o = b * 3; r.rot[o] = lerp(r.rot[o], x, sit); r.rot[o + 2] = lerp(r.rot[o + 2], z, sit); }; m(B.thighL, -1.45, 0.45); m(B.thighR, -1.45, -0.45); m(B.shinL, 2.2, 0); m(B.shinR, 2.2, 0); }
  /* the hands take the rail on both sides of the way in, and let go when he stands */
  const hk = ss(0.0, 0.16, u) * (1 - ss(0.72, 0.95, u)), hy = yb + Math.min(k.h + 0.62, k.kind === 'seat' ? k.h + 0.3 : 9), ex = k.a[0] + ux * Math.min(D, 0.62), ez = k.a[1] + uz * Math.min(D, 0.62);
  if (hk > 0.01) for (const sg of [1, -1]) { const q = V(k, ex + rx * sg * 0.3, hy, ez + rz * sg * 0.3); H.reach(r, sg > 0 ? 'R' : 'L', 'w', q, hk * (sg > 0 || u < 0.6 ? 1 : 0.8)); }
  // Pass each hand from the rail to the reins before the team moves.
  // The same trajectory runs backwards on dismount.
  const take=k.kind==='step'||k.kind==='seat';
  if(take&&u>.632){
    const blend=(j,x,y,z,w)=>{
      const i=j*3;
      r.rot[i]=lerp(r.rot[i],x,w);r.rot[i+1]=lerp(r.rot[i+1],y,w);r.rot[i+2]=lerp(r.rot[i+2],z,w);
    };
    const f=ss(.647,.963,u);
    blend(B.chest,.12+Math.sin(t*7)*.012,0,0,f);blend(B.head,.05,0,0,f);
    for(const s of [-1,1]){
      const right=s>0,delay=right?0:.052,w=ss(.634+delay,.942+delay,u);
      blend(right?B.uArmR:B.uArmL,-1.05,0,s*.12,w);
      blend(right?B.fArmR:B.fArmL,-.75,0,0,w);
    }
  }
};
fn.up = false; PO.getOn = fn;
if (G.Motion.HOLD_IK_OFF) G.Motion.HOLD_IK_OFF.add('getOn');
})(window.G);
