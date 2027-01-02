/* 약속의 길 — climbing (BotW-style) and ladders.
   · Walk into a wall, a house front or a big block (box colliders 1.1–7 m tall) and keep pushing: Joseph grabs it and
     climbs. Stick up/down/left/right moves on the face; stamina drains while he climbs (slowly while he just hangs) and
     when it runs out he lets go. Jump while climbing is a quick lunge upward for a chunk of stamina. At the top he hauls
     himself over and stands on it — flat roofs and wall tops are walkable (W.topAt).
   · Ladders (W.addLadder): press A at the foot, climb without tiring, step off at the top.
   · Not while riding, carrying, swimming, in a cutscene, or where the episode says no (EP.noClimb(x, z, S)). */
'use strict';
(function (G) {
const Game = G.Game, clamp = G.clamp, lerp = G.lerp, PI = Math.PI;
const Cl = G.Climb = {};
const sfx = (n, o) => G.Audio && G.Audio.sfx(n, o);

// world support: walkable tops of boxes and roofs
G.climbTopAt = function (W, x, z, y, sits) { // highest walkable top under the feet (within a step), or -Infinity
  let best = -Infinity; const over = Game.P.jumpAir && Game.P.jumpAir.rail && Game.P.jumpAir.rail.c; /* v60 (vaulting over it he does not land on it) · sits: he is sitting on a log, or just getting up: his feet stay on the ground, not on the seat */
  for (const c of W.near(x, z)) { if (!c.on || c === over || c.noTop || (c.t !== 'b' && !c.seat) || (sits && c.seat && y < c.y1 - 0.1)) continue; if (c.y1 > y + 0.45 || c.y1 < y - 1.2) continue;
    if (c.t !== 'b') { if (c.r >= 0.2 && Math.hypot(x - c.x, z - c.z) <= c.r && c.y1 > best) best = c.y1; continue; } /* (a log stool can be stood on) */ if (Math.min(c.hw, c.hd) < 0.22) continue;
    const dx = x - c.x, dz = z - c.z, lx = dx * c.ca - dz * c.sa, lz = dx * c.sa + dz * c.ca; if (Math.abs(lx) <= c.hw && Math.abs(lz) <= c.hd && c.y1 > best) best = c.y1; }
  for (const r of W.roofs || []) { const top = r.top ?? r.y + 0.28; if (top > y + 0.45 || top < y - 1.2) continue; const dx = x - r.x, dz = z - r.z, lx = dx * r.ca - dz * r.sa, lz = dx * r.sa + dz * r.ca; if (Math.abs(lx) <= r.hw + 0.2 && Math.abs(lz) <= r.hd + 0.2 && top > best) best = top; }
  return best;
};
function climbable(c) { return c && c.on && c.t === 'b' && !c.noClimb && (c.y1 - c.y0) >= 1.1 && (c.y1 - c.y0) <= 7.5; }
function faceOf(c, x, z) { // local coords on the box and the outward normal of the face the point is against
  const dx = x - c.x, dz = z - c.z, lx = dx * c.ca - dz * c.sa, lz = dx * c.sa + dz * c.ca;
  const ox = Math.abs(lx) - c.hw, oz = Math.abs(lz) - c.hd; let nlx = 0, nlz = 0; if (ox > oz) nlx = Math.sign(lx) || 1; else nlz = Math.sign(lz) || 1;
  return { lx, lz, nlx, nlz, nx: nlx * c.ca + nlz * c.sa, nz: -nlx * c.sa + nlz * c.ca };
}
const toWorld = (c, lx, lz) => [c.x + lx * c.ca + lz * c.sa, c.z - lx * c.sa + lz * c.ca];

// ------------------------------------------------------------------ start
Cl.tryGrab = function (P, dt, mag, dx, dz) { // called after movement: pushing into a climbable wall for a moment grabs it
  if (!Cl.walls) { P.grabT = 0; return; } /* v18.21 only ladders are climbed now (walls are not); set G.Climb.walls = true to bring wall climbing back */
  const S = Game.S(), W = Game.W(), EP = Game.EP(); const c = P.hit;
  if (!climbable(c) || mag < 0.6 || P.ride || (S.q && S.q.riding) /* v18.14 never climb walls from the chariot */ || P.carry || P.swim || P.act || P.atk || P.downed || Game.cineOn || P.climbCool > 0 || (EP.noClimb && EP.noClimb(P.x, P.z, S))) { P.grabT = 0; return; }
  if (P.y > c.y1 - 0.5) { P.grabT = 0; return; } // already up there
  const f = faceOf(c, P.x, P.z); if (dx * f.nx + dz * f.nz > -0.55) { P.grabT = 0; return; } // must push into the face
  if (P.stam < 8) { if (!P.tipTired) { P.tipTired = 1; G.UI.toast('기력이 모자라 오를 수 없어요'); } return; }
  P.grabT = (P.grabT || 0) + dt; if (P.grabT < (P.grounded ? 0.28 : 0.05)) return;
  Cl.start(P, c, f);
};
Cl.start = function (P, c, f, ladder) {
  const fc = f || faceOf(c, P.x, P.z);
  P.climb = { c, nlx: fc.nlx, nlz: fc.nlz, nx: fc.nx, nz: fc.nz, ladder: !!ladder, t: 0, ph: 0, mantle: 0 };
  P.vx = P.vz = P.vy = 0; P.grounded = false; P.sprint = false; P.crouch = false; P.grabT = 0; P.face = Math.atan2(-fc.nx, -fc.nz); snap(P); sfx('rustle', { vol: 0.6 });
  if (!Game.S().flags.tipClimb) { Game.S().flags.tipClimb = 1; G.UI.tipOnce(ladder?'ladder':'climb',ladder ? '사다리 · 위아래로 움직여요' : '벽 타기 · 스틱으로 오르내려요 · 점프로 훌쩍 · 기력이 다하면 떨어져요'); }
};
function snap(P) { // keep the hero on the face, 0.36 m off it, inside its width
  const k = P.climb, c = k.c; if (k.ladder) { P.x = k.lx; P.z = k.lz; return; }
  const f = faceOf(c, P.x, P.z); let lx = f.lx, lz = f.lz;
  if (k.nlx) { lx = k.nlx * (c.hw + 0.36); lz = clamp(lz, -c.hd + 0.25, c.hd - 0.25); } else { lz = k.nlz * (c.hd + 0.36); lx = clamp(lx, -c.hw + 0.25, c.hw - 0.25); }
  const w = toWorld(c, lx, lz); P.x = w[0]; P.z = w[1];
}
Cl.ladderAt = function (x, z) { const W = Game.W(); for (const l of W.ladders || []) if (Math.hypot(l.x - x, l.z - z) < 1.3) return l; return null; };
Cl.useLadder = function (l) { const P = Game.P, W = Game.W(); const top = l.y0 + l.h, onTop = P.y > top - 0.6;
  const c = { x: l.x, z: l.z, y0: l.y0, y1: top, t: 'b', hw: 0.4, hd: 0.1, ca: Math.cos(l.a), sa: Math.sin(l.a), on: true };
  P.climb = { c, ladder: true, nx: Math.sin(l.a), nz: Math.cos(l.a), lx: l.x + Math.sin(l.a) * 0.42, lz: l.z + Math.cos(l.a) * 0.42, t: 0, ph: 0, mantle: 0 };
  const k=P.climb;
  const dest=onTop?[k.lx-1.26*k.nx,P.y,k.lz-1.26*k.nz]:[k.lx,l.y0,k.lz];
  const dist=Math.hypot(dest[0]-P.x,dest[2]-P.z);
  k.approach={x:P.x,y:P.y,z:P.z,dest,time:Math.max(.152,dist*.42)};
  if(onTop){
    k.m0=[k.lx,top-1.04,k.lz];k.m1=dest;
    k.down=true;k.mantle=1;
  }
  P.face = l.a + PI;
  P.vx = P.vz = P.vy = P.spd = P.travelSpeed = 0;
  P.grounded = P.sprint = false;
  sfx('step', { surf:'wood' });
};
// interaction: ladders are used with A
Game.CTX.push(function (S, G2) { const P = Game.P, W = Game.W(); if (!W || P.climb || P.ride || (S.q && S.q.riding)) return null; const out = [];
  for (const l of W.ladders || []) { const d = Math.hypot(l.x - P.x, l.z - P.z); const top = l.y0 + l.h; const on = d < 1.05 && Math.sin(P.face) * (l.x - P.x) + Math.cos(P.face) * (l.z - P.z) > 0.8 * d; /* v60 he stands at its foot and looks at it: a passer-by does not take the button away */ if (d < 1.8 && Math.abs(P.y - l.y0) < 1) out.push({ d: d - (on ? 1.6 : 0.3), label: '사다리 오르기', x: l.x, z: l.z, y: 1.2, use: () => Cl.useLadder(l), key: 'ladder', noMagnet: true });
    else if (Math.abs(P.y - top) < 0.8) { const tx = l.x - Math.sin(l.a) * 0.6, tz = l.z - Math.cos(l.a) * 0.6; const dd = Math.hypot(tx - P.x, tz - P.z); if (dd < 1.6) out.push({ d: dd - 0.3, label: '사다리 내려가기', x: tx, z: tz, y: 0.6, use: () => Cl.useLadder(l), key: 'ladderDown', noMagnet: true }); } }
  return out; });

// The rungs of the wooden ladders are spaced .34 m apart. Drive the
// alternating grips by actual distance, so stopping or reversing is safe.
const step=.34,blend=v=>{v=clamp(v,0,1);return v*v*(3-2*v);};
const between=(a,b,x)=>blend((x-a)/(b-a));
const rail=(y,h)=>(y-(h+.5)*.5)*.08;
const phase=(v,offset)=>((v/step+offset)%2+2)%2;
const contact=(y,f)=>y+step*(1-f+2*between(1,2,f));

Cl.ladderPose=function(r,k) {
  const B=G.HBI,H=G.Human,p=Game.P,c=k.c,h=c.y1-c.y0;
  const u=k.mantle||0,top=k.m1?.[1]??c.y1;
  const base=u?k.m0[1]:p.y,y=base-c.y0,dy=p.y-base;
  const z=.42+(p.x-k.lx)*k.nx+(p.z-k.lz)*k.nz;
  const footL=phase(y,0),footR=phase(y,1);
  const side=contact(y,footL)>=contact(y,footR)?1:-1;
  const lean=between(.01,.43,u)*(1-between(.54,.965,u));
  const stand=between(.67,1,u),hold=1-stand;
  const sway=.028*Math.sin(PI*y/step)*(1-between(0,.44,u));
  const turn=side*.128*lean;
  r.off[0]=sway+side*.052*lean;
  r.off[1]=-.064*hold-.154*lean;
  r.off[2]=(rail(y+.8,h)+.036)*(1-between(.09,.62,u))-.09*lean;
  r.set(B.pelvis,.069*hold+.19*lean,-turn,-sway);
  r.set(B.chest,.049+.176*hold+.498*lean,turn*1.74,sway-side*.088*lean);
  r.set(B.head,-.047-.39*hold-.03*lean,side*.065*lean,-sway*.44);
  for(let i=0;i<2;i++){
    const s=i?-1:1,leg=i?'R':'L',first=side===s;
    const arm=i?B.uArmR:B.uArmL,elbow=i?B.fArmR:B.fArmL;
    // One palm bears the load on the rail while the other hand counterbalances.
    const grab=phase(y,i?0:1),lift=4*Math.max(0,grab-1)*(2-grab);
    const level=Math.min(h+(first?.34:.416),contact(y,grab)+1.466);
    const release=between(first?.155:.345,first?.552:.703,u);
    const sweep=between(.21,.54,u)*(1-between(.61,1,u));
    r.set(arm,.09+(first?.22:-.74)*sweep,s*.072,s*(.119+(first?.49:.22)*sweep));
    r.set(elbow,-.168-.63*sweep,-s*.156,0);
    r.set(i?B.handR:B.handL,-.112+.198*sweep,0,0);
    if(release<1){
      const reach=z+rail(level,h)-.062-.058*lift;
      H.reach(r,leg,'w',[s*(.26+.026*lift),level-y-dy,reach],1-release,[.73,-.78,-.66]);
    }
    const f=i?footR:footL;
    const rung=contact(y,f);
    const arc=4*Math.max(0,f-1)*(2-f);
    let height=rung-y-dy+.1+.039*arc;
    let forward=z+rail(rung,h)-.103-.083*arc;
    let toe=.127+.175*arc;
    if(u){
      // Lift the leading knee over the lip, then bring the trailing heel
      // through. Both feet follow the real roof, including the taller sill.
      const w=between(first?.068:.166,first?.602:.812,u);
      const shift=between(first?.22:.448,first?.6:.89,u);
      const ankle=first?.693:.882;
      const end=lerp(ankle,.84,between(.783,1,u));
      const clear=4*w*(1-w);
      const over=between(first?.282:.463,first?.482:.659,u)*(1-between(first?.482:.659,first?.66:.851,u));
      height=lerp(height,top-p.y+.075,w)+.123*clear+.111*over;
      forward=lerp(forward,z+end,shift)-.079*clear;
      toe=toe*(1-w)+.148*clear;
    }
    if(i)k.rightToe=toe;else k.leftToe=toe;
    H.plant(r,leg,[s*(.109+.048*lean),height,forward],1,[s*.216,.82*lean,1]);
  }
};

// ------------------------------------------------------------------ per frame while climbing (replaces walking)
Cl.update = function (dt) {
  const P = Game.P, k = P.climb, c = k.c, IN = Game.INPUT, W = Game.W(), V = G.Vitals; k.t += dt; P.jumpBuf = Math.max(0, (P.jumpBuf || 0) - dt); /* v18.34 a jump pressed on the ladder does not fire later */
  if (Game.cineOn || P.downed) { Cl.release(P, 0); return; }
  if (k.rope) {
    const blend=t=>{t=clamp(t,0,1);return t*t*(3-2*t);};
    const face=Math.atan2(-k.nx,-k.nz);
    if(k.t<k.reach){
      const u=k.t/k.reach,b=blend(u/.79);
      P.face=k.startFace+Math.atan2(Math.sin(face-k.startFace),Math.cos(face-k.startFace))*blend(u/.71);
      P.x=lerp(k.startX,k.rx+k.nx*.4,b);
      P.z=lerp(k.startZ,k.rz+k.nz*.4,b);
      P.y=k.startY-.9*blend((u-.62)/.38);
      P.airTop=P.y;P.climbPh=0;P.climbMove=false;
      return;
    }
    const down=IN.my+(IN.keys.KeyS?1:0)-(IN.keys.KeyW?1:0);
    const rate=(down>.3?2.9:2)*Math.min(1,(k.t-k.reach)*4)*Math.min(1,.35+(P.y-k.y0)/1.2);
    P.y=Math.max(k.y0,Math.min(k.startY-.9,P.y)-rate*dt);
    const stepOff=.4+.27*blend(1-(P.y-k.y0)/.66);
    P.x=k.rx+k.nx*stepOff;P.z=k.rz+k.nz*stepOff;
    P.airTop=P.y;k.ph-=rate*dt*3.6;P.face=face;P.climbPh=k.ph;P.climbMove=true;
    if((k.sT=(k.sT||0)-dt)<=0){k.sT=.42;sfx('cloth',{vol:.35,pitch:.8});}
    if(P.y<=k.y0+.016){P.y=k.y0;Cl.release(P,0,true);sfx('step',{surf:'stone'});}
    return;
  }
  if(k.approach){
    const a=k.approach,u=blend(k.t/a.time);
    P.x=lerp(a.x,a.dest[0],u);P.z=lerp(a.z,a.dest[2],u);
    P.y=lerp(a.y,a.dest[1],u);
    if(u>=1)k.approach=null;
    return;
  }
  if(k.ladder && k.mantle>0){
    const was=k.mantle;
    k.mantle=clamp(was+(k.down?-dt:dt)/.82,0,1);
    const u=k.mantle,advance=between(.129,1,u);
    P.x=lerp(k.m0[0],k.m1[0],advance);
    P.z=lerp(k.m0[2],k.m1[2],advance);
    P.y=lerp(k.m0[1],k.m1[1],between(0,.63,u));
    if(was<.49 && u>=.49)sfx('step',{surf:'stone',vol:.78});
    if(u<=0){
      k.down=false;k.hanging=true;
    }else if(u>=1){
      P.climb=null;P.grounded=P.onTop=true;P.vy=P.jumpBuf=0;
      P.climbCool=.4;P.airTop=P.y;
    }
    return;
  }
  if (k.mantle > 0) { // hauling over the top
    k.mantle += dt / 0.5; const e = clamp(k.mantle, 0, 1), ee = e * e * (3 - 2 * e); P.y = lerp(k.m0[1], k.m1[1], Math.min(1, ee * 1.6)); P.x = lerp(k.m0[0], k.m1[0], ee); P.z = lerp(k.m0[2], k.m1[2], ee);
    if (k.mantle >= 1) { P.climb = null; P.grounded = true; P.vy = 0; P.climbCool = 0.4; P.onTop = true; P.jumpBuf = 0; } return; }
  let up = -(IN.my + ((IN.keys.KeyS ? 1 : 0) - (IN.keys.KeyW ? 1 : 0))), side = IN.mx + ((IN.keys.KeyD ? 1 : 0) - (IN.keys.KeyA ? 1 : 0));
  if (G.UI.busy()) { up = 0; side = 0; } /* v18.34 no climbing under a dialogue or a card */
  if (Math.abs(up) < 0.2) up = 0; if (Math.abs(side) < 0.25 || k.ladder) side = 0; up = clamp(up, -1, 1); side = clamp(side, -1, 1);
  const tired = P.stam < 1, moving = up || side;
  if (!k.ladder && V) { V.spend((moving ? 11 : 2.6) * dt); P.stamT = 0; } else if (k.ladder) { if (V && moving) V.spend(3 * dt); P.stamT = 0; } // v16.6: climbing costs more breath
  if (!k.ladder && P.stam <= 0) { G.UI.toast('기력이 다해 손을 놓쳤어요!'); Cl.release(P, 1.5); return; }
  // let go: jump while pulling away from the wall
  if (P.jumpBuf > 0 && IN.my > 0.6) { P.jumpBuf = 0; Cl.release(P, 2.5); P.vy = 4; return; }
  // lunge
  if (P.jumpBuf > 0 && !k.ladder) { P.jumpBuf = 0; if (P.stam > 12) { V && V.spend(14); k.lunge = 0.28; sfx('whoosh', { vol: 0.5 }); } }
  if(up)k.hanging=false;
  let vy = up * (k.ladder ? 1.36 : tired ? 0 : 1.05); if (k.lunge > 0) { k.lunge -= dt; vy = 4.2; }
  P.y += vy * dt; k.ph += (Math.abs(vy) + Math.abs(side) * 1.1) * dt * (k.ladder ? 3.4 : 4.2);
  // sideways along the face (the face's tangent, from the climber's point of view: right = stick right)
  if (side && !k.ladder) { const tx = -k.nz, tz = k.nx; P.x -= tx * side * 0.95 * dt; P.z -= tz * side * 0.95 * dt; snap(P); }
  const ground = W.heightAt(P.x + k.nx * 0.4, P.z + k.nz * 0.4);
  if (P.y <= ground + 0.02 && up < 0) { P.y = ground; Cl.release(P, 0, true); return; }
  if (P.y < ground) P.y = ground;
  // reached the top: mantle onto it (or step off a ladder on to whatever is up there)
  const top = c.y1; if (!k.hanging && P.y + 1.05 >= top && up >= 0 && vy >= 0) {
    const inw = k.ladder ? 0.9 : 0.55; const m1x = P.x - k.nx * (0.36 + inw), m1z = P.z - k.nz * (0.36 + inw); const stand = G.climbTopAt(W, m1x, m1z, top + 0.2);
    if (stand > -Infinity && Math.abs(stand - top) < 0.6) { k.mantle = 0.001; k.m0 = [P.x, P.y, P.z]; k.m1 = [m1x, stand, m1z]; if(!k.ladder)sfx('step', { surf: 'stone' }); return; }
    P.y = Math.min(P.y, top - 1.05); // nothing to stand on (a thin edge): stay hanging at the top
  }
  P.spd = 0; P.vx = P.vz = 0; P.climbPh = k.ph; P.climbMove = !!moving;
};
Cl.rope = (x,z,nx,nz,y1,y0) => {
  const p=Game.P;
  if(p.climb||p.ride||!p.grounded)return;
  if(p.crouch)G.Vitals?.crouch(false);
  const len=Math.hypot(x+nx*.4-p.x,z+nz*.4-p.z);
  p.climb={rope:true,ladder:true,c:{y1},rx:x,rz:z,nx,nz,y0,t:0,ph:0,mantle:0,
    startX:p.x,startY:p.y,startZ:p.z,startFace:p.face,reach:.54+len*.27};
  p.grounded=false;p.vy=p.vx=p.vz=p.spd=p.balance=0;
  p.sprint=false;sfx('cloth',{vol:.5});
};
Cl.release = function (P, push, landed) { const k = P.climb; if (!k) return; P.climb = null; P.climbCool = 0.6; P.grounded = !!landed; P.vy = landed ? 0 : -0.5;
  if((k.rope||k.ladder)&&landed){P.climbMove=false;P.airTop=P.y;return;}
  P.x += k.nx * (0.25 + (push || 0) * 0.2); P.z += k.nz * (0.25 + (push || 0) * 0.2); if (push) { P.vx = k.nx * push; P.vz = k.nz * push; } };
Cl.frame = function (dt) { const P = Game.P; if (P.climbCool > 0) P.climbCool -= dt; };
})(window.G);
