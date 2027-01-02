/* 약속의 길 — v55 불가의 자리 (seats.js)
   불가에 함께 앉는 사람들도 통나무 걸상에 앉아요. 이미 놓인 의자(PROPLOG · 베이스캠프)가 먼저이고, 모자라면 통나무 걸상을 둘러 놓아요.
   걸상에 앉은 채 받아 먹는 자세 · 먹을 때 카메라가 옆 사람 뒤로 들어가지 않기 · 끝에 요셉까지 다 같이 먹는 한 장면.
   API: G.Seats.set(ring, dry) · G.Seats.pick(ring, P, cam) · G.Seats.together(ids, done) · ?seats=0 끄기 */
'use strict';
(function (G) {
const Game = G.Game, H = G.Human, MO = G.Motion, Cine = G.Cine, SV = G.Savor, Sh = G.Share; if (!Game || !H || !MO || !Cine || !SV || !Sh || /[?&]seats=0/.test(location.search)) return;
const { B, set, add, sst } = MO._, sin = Math.sin, cos = Math.cos, hyp = Math.hypot, N = id => Game.ENT.npcs[id], KEY = /^(logSeat|stool|seatEg|bench)$/;
const Se = G.Seats = { logs: [] };
// ------------------------------------------------------------------ 자세: 걸상에 앉아 먹기 · 받기
/* the seat's own height comes with the pose (st.seatH, js/game.js): smaller people sit just as high, with their feet hanging, not sunk into the log */
const base = (rig, t, st) => { MO.POSES.stoolWarm(rig, 0, t, st || {}); set(rig, B.chest, 0.12 + sin(t * 1.5) * 0.012, 0, 0); };
const E = MO.POSES.stoolEat = (rig, p, t, st) => { base(rig, t, st); const o = rig.mealO === undefined ? (rig.mealO = Math.random()) : rig.mealO; H.reach(rig, 'L', 'c', [0.1, 1.0, 0.3], 1, [0.8, -1, 0]); MO.POSES.eat(rig, (t * 0.3 + o) % 1, t); }; E.up = false;
const T = MO.POSES.stoolTake = (rig, p, t, st) => { base(rig, t || 0, st); const k = sst(0.15, 0.5, p); add(rig, B.chest, 0.06 * k, 0, 0, 1); add(rig, B.head, -0.16 * k, 0, 0, 1); H.reach(rig, 'R', 'c', [-0.075, 1.0, 0.37], 1, [0.9, -0.8, 0]); H.reach(rig, 'L', 'c', [0.075, 1.0, 0.37], 1, [0.9, -0.8, 0]); }; T.up = false;
/* v60 앉은 자리에서 드리는 기도: 걸상에 앉은 채 두 손을 모으고 고개를 숙여요 (무릎 꿇는 자세로 바뀌며 통나무 속에 들어가 있었어요) */
const R = MO.POSES.stoolPray = (rig, p, t, st) => { base(rig, t, st); const b = sin(t * 1.4) * 0.012; set(rig, B.chest, 0.22 + b, 0, 0); set(rig, B.head, 0.36 + b, 0, 0); H.reach(rig, 'L', 'c', [0.026, 1.16, 0.24], 1, [0.7, -1, 0]); H.reach(rig, 'R', 'c', [-0.022, 1.165, 0.25], 1, [0.7, -1, 0]); }; R.up = false;
if (MO.HOLD_IK_OFF) { MO.HOLD_IK_OFF.add('stoolEat'); MO.HOLD_IK_OFF.add('stoolTake'); MO.HOLD_IK_OFF.add('stoolPray'); }
if (G.LOW) { G.LOW.c.stoolPray = 0.3; G.LOW.s.stoolPray = 0.74; G.LOW.w.stoolPray = 1.2; }
const r0 = MO.isRest; if (r0) MO.isRest = k => k === 'stoolEat' || k === 'stoolPray' || r0(k);

// ------------------------------------------------------------------ 자리 찾기 · 통나무 놓기
const real = f => { const L = []; const push = (x, z) => { const d = hyp(x - f.x, z - f.z); if (d > 0.9 && d < 3.2 && !L.some(q => hyp(q.x - x, q.z - z) < 0.5)) L.push({ x, z }); }; const b = G.Base && G.Base.cur && G.Base.cur();
  if (b && b.fire && G.Base.seats && hyp(b.fire[0] - f.x, b.fire[1] - f.z) < 1.5) for (const q of G.Base.seats(b)) for (const u of [-0.42, 0.42]) push(q.x + cos(q.a) * u, q.z - sin(q.a) * u);
  for (const [k, x, z] of G.PROPLOG || []) if (KEY.test(k)) push(x, z); return L; };
// A place belongs to its guest from invitation through the approach.
// Keep Joseph's spot while he walks around to hand out food.
const gap=.755;
function taken(x,z,guest){
  const near=q=>q&&Math.abs(q.x-x)<gap&&Math.abs(q.z-z)<gap&&hyp(q.x-x,q.z-z)<gap;
  const P=Game.P;
  if(guest!==P&&(near(P)||near(G.Fireside?.reserved?.())))return true;
  for(const id in Game.ENT.npcs){
    const n=N(id);
    if(n===guest||!n.vis||n.d.animal)continue;
    if(near(n)||near(n._seat)||near(n._chair)||(n.walk?.toSeat&&near(n.walk)))return true;
  }
  return false;
}
Se.busy=taken;
// Keep each approach outside both hips and knees. Move tangentially when
// the shortest line to a free place would cut through a seated guest.
Se.approach=(n,q,step)=>{
  const slide=o=>{
    const x=q.x-o.x,z=q.z-o.z,d=hyp(x,z);
    if(d>=gap||d<.00001)return;
    const a=n._chair||n.walk||q;
    const s=x*(a.z-o.z)-z*(a.x-o.x)<0?-1:1;
    const r=Math.min(gap,hyp(n.x-o.x,n.z-o.z)+step);
    const t=s*Math.min(step,.6*(gap-d));
    q.x=o.x+(x*r-z*t)/d;q.z=o.z+(z*r+x*t)/d;
  };
  slide(Game.P);
  for(const id in Game.ENT.npcs){
    const o=N(id);
    if(o!==n&&o.vis&&(o._eve||o._seat||o.sit)&&Math.abs(q.x-o.x)<gap&&Math.abs(q.z-o.z)<gap)slide(o);
  }
};

Se.reserve=(n,q)=>{
  if(!n||!q||taken(q.x,q.z,n))return false;
  n._chair=q;
  return true;
};
Se.leave=n=>{if(n){n._chair=null;n._seat=null;}};
const place = (x, z) => { const L = Se.logs; if (L.some(q => hyp(q.x - x, q.z - z) < 0.6)) return; const e = ['logSeat', x, z], W = Game.W(); L.push({ x, z, y: W.heightAt(x, z), a: x * 7 + z * 3, e, log: G.PROPLOG, W, col: W.addCol({ x, z, r: 0.24, h: 0.46, seat: true }) /* v60 solid like the others */ }); if (G.PROPLOG) G.PROPLOG.push(e); while (L.length > 10) drop(L[0]); };
const drop = q => { const i = Se.logs.indexOf(q); if (i >= 0) Se.logs.splice(i, 1); if (q.col && q.W) q.W.dropCol(q.col); const L = q.log, j = L ? L.indexOf(q.e) : -1; if (j >= 0) L.splice(j, 1); };
Se.near = f => real(f);
/* called while the screen is dark: everyone who may come finds a seat already standing there */
Se.set = (r, me) => { const f = r.f, W = Game.W(), wl = W.water ? W.water.level : -99, P = Game.P, ok = (x, z) => W.heightAt(x, z) > wl + 0.25 && Math.abs(W.heightAt(x, z) - W.heightAt(f.x, f.z)) < 0.4 && !Game.solidAt(x, z, 0.28) && !(G.PROPLOG || []).some(q => !/campfire|cookTripod|grass|flower|pebble|decal|rug|mat|path/i.test(q[0]) && hyp(q[1] - x, q[2] - z) < 0.55);
  if (me) { for (const o of [0, 0.3, -0.3, 0.6, -0.6, 0.95, -0.95]) for (const d of [1.7, 1.95, 1.45]) { const x = f.x + sin(r.a0 + o) * d, z = f.z + cos(r.a0 + o) * d; if (!ok(x, z)||taken(x,z,P)) continue; place(x, z); P.x = x; P.z = z; P.face = Math.atan2(f.x - x, f.z - z); r.a0 += o; return { x, z }; } return null; }
  let free = real(f).filter(q => !taken(q.x, q.z) && !Se.blocks(r, q)).length; for (const a of r.seats) { if (free >= 3) break; const x = f.x + sin(a) * 1.75, z = f.z + cos(a) * 1.75; if (!ok(x, z) || taken(x, z)) continue; place(x, z); free++; } return null; };
/* a seat between the camera and Joseph would hide him */
const onLine = (x, z, ax, az, bx, bz) => { const dx = bx - ax, dz = bz - az, l = dx * dx + dz * dz || 1, t = ((x - ax) * dx + (z - az) * dz) / l; return t > -0.05 && t < 0.93 ? hyp(ax + dx * t - x, az + dz * t - z) : 9; };
Se.blocks = (r, q) => { const c = r.cam, P = Game.P; return !!c && onLine(q.x, q.z, c.x, c.z, P.x, P.z) < 0.62; };
Se.pick = (r, i, guest) => { const P = Game.P, mine = r.come.map(c => c.spot).filter(Boolean), L = real(r.f).filter(q => !taken(q.x, q.z,guest) && !Se.blocks(r, q) && !mine.some(m => hyp(m.x - q.x, m.z - q.z) < 0.6)); if (!L.length) return null; const far = q => hyp(q.x - P.x, q.z - P.z) * (guest ? 0.2 : 1) + (guest ? hyp(q.x - guest.x, q.z - guest.z) : 0); /* the seat on their own side of the fire */ L.sort((a, b) => far(a) - far(b)); const s = L[0], a = Math.atan2(s.x - r.f.x, s.z - r.f.z); return { a, x: s.x, z: s.z, stool: 1 }; };
/* they stop in front of the seat, then step back and sit down on it */
Se.settle = (n, s, f) => { n._chair=null; n._seat = { x0: n.x, z0: n.z, x: s.x, z: s.z, t: 0, f }; };
Se.on = n => !!(n && real({ x: n.x, z: n.z - 1.5 }).some(q => hyp(q.x - n.x, q.z - n.z) < 0.3));
let mesh = null; const EP = G.EP.joseph, d0 = EP.dyn, u0 = EP.update;
const build = () => { const g = new G.GB(41), s = (x, y, z) => (Math.floor(Math.atan2(z, x) * 5 + y * 9) % 3 ? 0x5a3e28 : 0x4a3220); g.cyl(0.215, 0.235, 0.365, 12, { at: [0, 0.1825, 0], c: s, j: 0.05 }); /* v60 0.46 m to the top of the cushion: the seated pose rests exactly there (they sat 7 cm deep in it) */ for (let i = 0; i < 4; i++) g.cyl(0.2 - i * 0.05, 0.2 - i * 0.05, 0.008, 12, { at: [0, 0.366 + i * 0.002, 0], c: i % 2 ? 0xb88a5a : 0xcca070, j: 0 }); g.sph(0.25, 18, 9, { at: [0, 0.4, 0], s: [1, 0.24, 0.94], c: (x, y, z) => { const r = Math.hypot(x, z / 0.94); return r > 0.2 ? 0x8a4a30 : r > 0.15 ? 0xc8a05c : 0xc2a478; } /* v61 rings, not stripes: across so few corners the stripes ran together into a scribble */, j: 0.01 }); return G.R.mesh(g); };
EP.dyn = function (list) { if (d0) d0.apply(this, arguments); if (!Se.logs.length) return; if (!mesh) mesh = build(); const P = Game.P; for (const q of Se.logs) { if (hyp(q.x - P.x, q.z - P.z) > 45) continue; list.push({ mesh, m: G.m4trs(q.m || (q.m = G.m4()), q.x, q.y, q.z, q.a, 0, 0, 1, 1, 1), outline: true }); } };
EP.update = function (dt) { const r = u0 ? u0.apply(this, arguments) : undefined; for (const q of Se.logs.slice()) if (q.log !== G.PROPLOG || hyp(q.x - Game.P.x, q.z - Game.P.z) > 60) drop(q); /* out of sight: tidied away */
  for (const id in Game.ENT.npcs) { const n = N(id), s = n._seat; if (!s) continue; if (n.act !== 'stoolWarm' && n.act !== 'stoolEat' && n.act !== 'stoolTake') { n._seat = null; continue; } if (s.t >= 1) continue; s.t = Math.min(1, s.t + (dt || 0.016) / 0.7); const k = s.t * s.t * (3 - 2 * s.t); n.x = s.x0 + (s.x - s.x0) * k; n.z = s.z0 + (s.z - s.z0) * k; if (s.f !== undefined) n.face = s.f + G.angDiff(s.f, n.homeFace) * Math.min(1, k * 1.7); /* v60 they turn their back to the seat as they sit down (they used to snap round) */ } return r; };

// ------------------------------------------------------------------ 카메라: 옆 사람이 요셉을 가리지 않게
const crowd = () => { const P = Game.P, L = []; for (const id in Game.ENT.npcs) { const n = N(id); if (n.vis && !n._hid && hyp(n.x - P.x, n.z - P.z) < 5) L.push(n); } return L; };
/* az: how far to swing round Joseph so nobody stands in the view (0 = the first choice is already clear) */
Se.swing = (az, d, look, keep) => { const L = crowd(); if (!L.length) return 0; let best = 0, bs = 1e9; for (const o of [0, 0.3, -0.3, 0.6, -0.6, 0.95, -0.95, 1.35, -1.35, 1.8, -1.8]) { const a = az + o, cx = look[0] + sin(a) * d, cz = look[2] + cos(a) * d; let s = Math.abs(o) * 0.5 + (Math.abs(G.angDiff(Game.P.face, a)) > 1.6 ? 2 : 0); for (const n of L) { const h = n.y + (/^sit|^stool/.test(n.act || '') || n.sit ? 1.35 : 1.75) * (n.scale || 1); if (h < look[1] - 0.45) continue; const q = onLine(n.x, n.z, cx, cz, look[0], look[2]); if (q < 0.5) s += 6 * (1 - q / 0.62) + 2; if (hyp(n.x - cx, n.z - cz) < 0.55) s += 6; } const W = Game.W(); if (W.ray && W.ray(look[0], look[1], look[2], cx, look[1] + 0.15, cz) < 0.9) s += 2.5; if (s < bs) { bs = s; best = o; } } return best; };

// ------------------------------------------------------------------ 다 같이 먹는 모습 (요셉이 꼭 가운데 보여요)
Se.together = (ids, done) => { const P = Game.P, W = Game.W(), f = G.Fireside.fireOf(), who = ids.map(N).filter(n => n && n.vis && f && hyp(n.x - f.x, n.z - f.z) < 3.6); if (!who.length || !f || hyp(P.x - f.x, P.z - f.z) > 3.6) { done(); return; } const seat = real(f).some(q => hyp(q.x - P.x, q.z - P.z) < 0.4), was = P.emote; const gy = W.heightAt(P.x, P.z), near = who.slice().sort((a, b) => hyp(a.x - P.x, a.z - P.z) - hyp(b.x - P.x, b.z - P.z)), fov = 0.92, half = Math.tan(fov / 2) * Math.min(1.5, innerWidth / innerHeight) * 0.86;
  let bc = null, bs = -1e9; for (const m of [near.slice(0, 1), near.slice(0, 2), near]) { const all = [P].concat(m), mx = all.reduce((s, n) => s + n.x, 0) / all.length, mz = all.reduce((s, n) => s + n.z, 0) / all.length;
    for (let i = 0; i < 24; i++) for (const d of [3.2, 4.2, 5.4, 6.6, 7.8]) { const a = i / 24 * Math.PI * 2, x = mx + sin(a) * d, z = mz + cos(a) * d, y = Math.max(gy, W.heightAt(x, z)) + 1.45, vx = -sin(a), vz = -cos(a); let s = -d * 0.25; const see = (n, w) => { const dx = n.x - x, dz = n.z - z, dep = dx * vx + dz * vz, side = dx * vz - dz * vx; if (dep < 1 || Math.abs(side) / dep > half + 0.34 / dep) return; if (Math.abs(side) / dep > half - 0.1 / dep) { s -= 1.5; return; } /* cut off at the edge of the picture */ let q = w; for (const o of [P].concat(who)) if (o !== n && onLine(o.x, o.z, x, z, n.x, n.z) < 0.42) q -= w * 1.2; if (onLine(f.x, f.z, x, z, n.x, n.z) < 0.45) q -= w * 0.5; if (W.ray(x, y, z, n.x, n.y + 1, n.z) < 0.9) q -= w; const fa = cos((n.face || 0) - Math.atan2(x - n.x, z - n.z)); q += w * (n === P ? 0.9 : 0.8) * fa - (n === P && fa < 0 ? 5 : 0); if (dep < 2.3) q -= 4; /* no back of a head filling the middle */ s += q; }; let seen = 0; see(P, 8); { const s0 = s; for (const n of who) { const b4 = s; see(n, 4); if (s > b4 + 2) seen++; } if (!seen) s = s0 - 9; /* never Joseph on his own: at least one of them eats beside him */ } if (Game.solidAt(x, z, 0.2)) s -= 4; if (W.inRoof && W.inRoof(x, z, y, null)) s -= 1; if (s > bs) { bs = s; bc = { x, y, z, mx, mz }; } } }
  const D = 4.6; Se.meal = 1; Se.last = [bs, who.length]; Se.bc = bc; P.emote = { k: seat ? 'stoolEat' : 'sit_eat', t: 0, dur: 1e4 }; if (P.rig) P.rig.cut = 1; for (const n of who) n.act = Se.sits(n) ? 'stoolEat' : 'sit_eat';
  let t1 = 0; Cine.play([{ cam: () => [bc.x + (bc.mx - bc.x) * 0.05 * t1, bc.y - 0.04 * t1, bc.z + (bc.mz - bc.z) * 0.05 * t1], look: () => [bc.mx, gy + 0.78, bc.mz], fov, dur: D, still: true, keepFrame: true, fadeIn: 0.25, bars: true, each: t => { t1 = Math.min(1, t / D); } }], () => { Se.meal = 0; P.emote = was && was.k !== 'savor' ? was : null; done(); }, { cut: true }); };
Se.sits = n => /^stool/.test(n.act || '');
/* v61 after a meal or a film on a seat he was lifted onto its top and stood there like a statue on a stump: the moment he is free again he stands in front of it, on the ground */
let satX = 0, satZ = 0, satF = 0, satN = 0; const u1 = EP.update; EP.update = function (dt) { const r = u1 ? u1.apply(this, arguments) : undefined, P = Game.P, k = P.emote && P.emote.k;
  if (k && (k === 'savor' || MO.isRest(k)) || Cine.on && hyp(P.x - satX, P.z - satZ) < 0.3) { satX = P.x; satZ = P.z; satF = P.face; satN = 20; return r; }
  if (satN > 0 && !Game.cineOn && !P.ride && !P.act) { satN--; const g = Game.W().heightAt(P.x, P.z); if (hyp(P.x - satX, P.z - satZ) < 0.3 && P.y > g + 0.2 && P.y < g + 0.8) { satN = 0; for (const o of [0, 0.7, -0.7, 1.4, -1.4]) { const x = satX + sin(satF + o) * 0.64, z = satZ + cos(satF + o) * 0.64; if (Game.solidAt(x, z, 0.28)) continue; P.x = x; P.z = z; P.y = Game.W().heightAt(x, z); P.vx = P.vz = P.vy = 0; P.grounded = true; if (P.rig) P.rig.cut = 1; break; } } }
  return r; };
})(window.G);
