/* 약속의 길 — 아스낫과 함께하는 식사 장면 (v18.34)
   「함께 식사하기」를 고르면: 요셉의 집이 가까우면(45 m) 집 안 식탁에 마주 앉아 먹고, 멀면 그 자리에 작은 모닥불을 피워 곁에 앉아 먹어요.
   카메라가 두 사람을 비추는 동안 원래의 식탁 대화가 흘러가요. 끝나면 모닥불은 꺼져 사라지고 아스낫은 하던 일로 돌아가요. */
'use strict';
(function (G) {
const Game = G.Game, B = G.Bond, Ho = G.Homes, EPJ = G.EP && G.EP.joseph; if (!B || !B.meal || !Game || !EPJ) return;
const meal0 = B.meal;
/* v18.34 eating for real: sitting on the floor while the right hand brings bread to the mouth (or lifts the bowl to drink) — the floor-sitting
   pose plus the eating arms, as one pose (added from here so motion.js stays as it is) */
const MP = G.Motion && G.Motion.POSES;
if (MP && MP.sitg && MP.eat && MP.drink) {
  const mk2 = (k, sp) => { const f = (rig, p, t) => { MP.sitg(rig, p, t); const o = rig.mealO === undefined ? (rig.mealO = Math.random()) : rig.mealO; MP[k](rig, (t * sp + o) % 1, t); }; f.up = false; MP['sit_' + k] = f; };
  mk2('eat', 0.34); mk2('drink', 0.24); { const f = (rig, p, t, st) => { MP.stoolWarm(rig, 0, t, st || {}); const o = rig.mealO === undefined ? (rig.mealO = Math.random()) : rig.mealO; MP.drink(rig, (t * 0.24 + o) % 1, t); }; f.up = false; MP.stool_drink = f; if (G.Motion.HOLD_IK_OFF) G.Motion.HOLD_IK_OFF.add('stool_drink'); const r0 = G.Motion.isRest; if (r0) G.Motion.isRest = k => k === 'stool_drink' || r0(k); } if (G.Motion.HOLD_IK_OFF) { G.Motion.HOLD_IK_OFF.add('sit_eat'); G.Motion.HOLD_IK_OFF.add('sit_drink'); } }
const MEAL = { on: false, t: 0, n: null };
let spreadMesh = null; const SM = G.m4(), HM = G.m4(), HM2 = G.m4(), FLIP = G.m4trs(G.m4(), 0, -0.06, 0.12, 0, Math.PI, 0, 1, 1, 1); /* v18.34 the bowl turned the right way up when it is lifted to the mouth */
const spreads = {}; /* v46 e = how far the meal has gone (0..5): dishes empty one after another, plates and bowls stay */
function spread(cloth, e) { e = e | 0; const key = (cloth ? 'c' : 'n') + e; if (spreads[key]) return spreads[key]; const g = new G.GB(31);
  /* v18.34 laid along the table (1.4 × 0.7 m): a white linen cloth a little smaller than the top, and everything resting on it */
  const T = 0.012; g.box(1.16, T, 0.5, { at: [0, T / 2, 0], c: (x, y, z) => (Math.abs(z) > 0.215 || Math.abs(x) > 0.54 ? 0xd8c8a0 : 0xf2ece0), j: 0 });
  const on = T; /* everything sits on the cloth's top */
  const plate = (x, z, r, c) => g.cyl(r, r * 0.86, 0.018, 12, { at: [x, on + 0.009, z], c: c || 0xc89a6a });
  const bowl = (x, z, food, end) => { g.lathe([[0.03, 0], [0.085, 0.008], [0.1, 0.05], [0.105, 0.065]], 12, { at: [x, on, z], c: 0xb5673a }); const l = Math.min(1, e / end), q = 0.092 - 0.03 * l; g.cyl(q, q, 0.008, 12, { at: [x, on + 0.056 - 0.045 * l, z], c: l >= 1 ? 0x8a4c2c : food }); };
  /* bread: a stack of flat loaves on a board */
  g.box(0.26, 0.02, 0.18, { at: [-0.42, on + 0.01, -0.06], c: 0x8a6440 }); for (let i = 0; i < 3 - Math.min(3, e); i++) g.sph(0.07, 9, 5, { at: [-0.46 + i * 0.045, on + 0.035 + i * 0.022, -0.06], s: [1, 0.3, 1], c: i % 2 ? 0xd8a060 : 0xc8884a });
  /* a grilled Nile fish on a plate, with a lemon-less herb garnish */
  plate(-0.1, -0.1, 0.13); if (e < 3) g.sph(1, 10, 6, { at: [-0.1, on + 0.045, -0.1], s: [0.11, 0.026, e > 1 ? 0.018 : 0.035], c: (x) => (Math.floor((x + 1) * 40) % 2 ? 0xb07840 : 0x8a5a2a) }); g.box(0.008, 0.04, 0.04, { at: [0.02, on + 0.045, -0.1], rx: 0.785, c: 0x8a5a2a }); g.sph(0.018, 5, 4, { at: [-0.16, on + 0.04, -0.06], c: 0x5a8a3a });
  /* lentil stew and greens */
  bowl(0.17, -0.1, 0x8a4a22, 2); bowl(0.38, -0.1, 0x6a8a3a, 4);
  /* fruit: figs, a pomegranate, grapes, dates */
  plate(0.12, 0.12, 0.1, 0xb5673a); for (let i = 0; i < 4 - Math.min(4, e); i++) g.sph(0.026, 6, 5, { at: [0.08 + (i % 2) * 0.06, on + 0.04, 0.09 + Math.floor(i / 2) * 0.055], s: [1, 1.15, 1], c: 0x5a3050 }); if (e < 4) g.sph(0.04, 8, 6, { at: [0.15, on + 0.06, 0.15], c: 0xa8302a });
  for (let i = 0; i < 9 - Math.min(9, e * 2); i++) g.sph(0.017, 5, 4, { at: [0.33 + (i % 3) * 0.03, on + 0.02 + Math.floor(i / 3) * 0.022, 0.12 + (i % 2) * 0.015 - Math.floor(i / 3) * 0.006], c: 0x6a7a2a });
  for (let i = 0; i < 6 - Math.min(6, e * 2); i++) g.sph(0.02, 5, 4, { at: [0.47 + (i % 2) * 0.035, on + 0.018, 0.06 + Math.floor(i / 2) * 0.04], s: [1, 0.7, 1.4], c: 0x5a2a18 });
  /* cheese, honey, onions */
  if (e < 4) g.cyl(0.05 - 0.008 * e, 0.05 - 0.008 * e, 0.04, 10, { at: [-0.32, on + 0.02, 0.13], c: 0xf0e2b8 }); g.lathe([[0.02, 0], [0.045, 0.02], [0.04, 0.06], [0.025, 0.07]], 9, { at: [-0.18, on, 0.14], c: 0x8a5a2a }); g.cyl(0.026, 0.026, 0.006, 9, { at: [-0.18, on + 0.072, 0.14], c: 0xe0a030 });
  for (let i = 0; i < 2 - Math.min(2, e); i++) g.sph(0.026, 7, 5, { at: [-0.04 + i * 0.05, on + 0.024, 0.15], c: 0xe8d8b0 });
  /* a water jug and two cups */
  g.lathe([[0.03, 0], [0.07, 0.05], [0.075, 0.16], [0.04, 0.22], [0.045, 0.25]], 9, { at: [-0.5, on, 0.15], c: 0xc0784a });
  for (const [x, z] of [[-0.42, 0.21], [0.5, -0.19]]) g.lathe([[0.02, 0], [0.032, 0.01], [0.034, 0.06], [0.036, 0.065]], 9, { at: [x, on, z], c: 0xb87a4a });
  return (spreads[key] = G.R.mesh(g)); }
let spreadAt = null, used = 0; /* [x, y, z, ry, 상 길이 배율]; used = 다 먹은 뒤 빈 그릇의 모양 */
const HOUSE = [10, -144];
let fireAt = null, fireMesh = null; const FM = G.m4();
function campfireMesh() { if (fireMesh) return fireMesh; const g = new G.GB(23); G.env.campfire(g, G.m4(), G.rng(7)); fireMesh = G.R.mesh(g); return fireMesh; }
const dyn0 = EPJ.dyn; EPJ.dyn = function (list) { if (dyn0) dyn0.apply(this, arguments);
  if (spreadAt) { G.m4trs(SM, spreadAt[0], spreadAt[1], spreadAt[2], spreadAt[3], 0, 0, spreadAt[4] || 1, 1, 1); list.push({ mesh: spread(true, MEAL.on ? Math.min(5, MEAL.t / 5) : used), m: SM, outline: true }); }
  if (MEAL.on) { const P = Game.P, n = MEAL.n, HB = G.HBI; /* bread or bowl in the eating hand */
    if (P.rig && P.rig.world && P.emote && !/^(sitg|stoolWarm)$/.test(P.emote.k)) { const dr = /_drink$/.test(P.emote.k); list.push({ mesh: Game.propMesh(dr ? 'bowl' : 'bread'), m: dr ? G.m4mul(HM, P.rig.world[HB.handR], FLIP) || HM : (HM.set(P.rig.world[HB.handR]), HM), outline: true }); }
    if (n && n.rig && n.rig.world && n.act && /^(sit_|stoolEat|stool_)/.test(n.act)) { const dr = /_drink$/.test(n.act); list.push({ mesh: Game.propMesh(dr ? 'bowl' : 'bread'), m: dr ? G.m4mul(HM2, n.rig.world[HB.handR], FLIP) || HM2 : (HM2.set(n.rig.world[HB.handR]), HM2), outline: true }); } }
  if (!fireAt) return; G.m4trs(FM, fireAt[0], fireAt[1], fireAt[2], 0, 0, 0, 1, 1, 1); list.push({ mesh: campfireMesh(), m: FM, outline: true }); };
const up0 = EPJ.update; let fxT = 0; EPJ.update = function (dt) { const r = up0 ? up0.apply(this, arguments) : undefined; homeTick();
  if (MEAL.on) { MEAL.t += dt || 0.016; const P = Game.P, n = MEAL.n, a = Math.floor(MEAL.t / 4.5) % 3, b = Math.floor((MEAL.t + 2.2) / 4.5) % 3;
    const c = MEAL.chair, drink = c ? 'stool_drink' : 'sit_drink', rest = c ? 'stoolWarm' : 'sitg', eat = c ? 'stoolEat' : 'sit_eat', k1 = a === 2 ? drink : a === 1 ? rest : eat, k2 = b === 2 ? drink : b === 0 ? rest : eat;
    if (!P.emote || P.emote.k !== k1) P.emote = { k: k1, t: 0, dur: 0 }; if (n && n.act !== k2) n.act = k2;
    /* (her little lines are in the meal talk itself: bubbles are hidden while a dialogue is up) */ }
  if (fireAt && (fxT -= (dt || 0.016)) <= 0) { fxT = 0.07; G.FX && G.FX.burst(fireAt[0], fireAt[1] + 0.15, fireAt[2], 2, { c: [1, 0.6 + Math.random() * 0.25, 0.18], sp: 0.25, up: 1.1, g: -0.6, life: 0.55, size: 0.22, a: 0.9, spread: 0.4, drag: 1 }); } return r; };
/* v66 집에서 먹는 저녁은 다른 방으로 건너뛰지 않는다: 둘이 마당에서 문까지 걸어가, 요셉이 문을 밀고, 차례로 문턱을 넘어 바로 그 집의 식탁에 앉는다.
   다 먹으면 그 자리에서 일어난다. 빈 그릇은 그가 집을 나설 때까지 상에 남는다. */
let stay = null, mine = false; /* she is at home until he has gone some way off: { x, z, face, step, day } */
/* a walk along points [x, z, wait]: where somebody is at time t, which way they face, how fast they go */
function stroll(pts, v, delay) { const legs = []; let t = delay || 0; for (let i = 1; i < pts.length; i++) { const a = pts[i - 1], b = pts[i], L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (L > 0.02) legs.push({ a, b, t0: t, t1: t + L / v, f: Math.atan2(b[0] - a[0], b[1] - a[1]) }); t += L / v + (b[2] || 0); }
  const end = pts[pts.length - 1]; return { end: t, at(u) { for (const q of legs) if (u < q.t1) { const go = u > q.t0, k = go ? (u - q.t0) / (q.t1 - q.t0) : 0; return { x: q.a[0] + (q.b[0] - q.a[0]) * k, z: q.a[1] + (q.b[1] - q.a[1]) * k, f: q.f, v: go ? v : 0, k: go }; } return { x: end[0], z: end[1], f: null, v: 0 }; } }; }
function homeMeal(n, done) { const D = Ho.doors, v = Ho.allV().find(q => q.id === 'jhouse'), d = v && Ho.door(v, 0), T = d && D && D.film && D.threshold(d); if (!T) return false;
  const S = Game.S(), P = Game.P, W = Game.W(), si = Math.sin(T.a), co = Math.cos(T.a), cx = T.x - si * T.depth, cz = T.z - co * T.depth, hd = T.depth;
  const at = (u, w) => [cx + co * u + si * w, cz - si * u + co * w], inside = !!(S.flags.inHouse && S.flags.inHouse.inPlace && D.visit());
  const ground = (x, z) => { const f = EPJ.floor && EPJ.floor(x, z, S), h = W.heightAt(x, z); return f != null && f > h - 0.3 ? f : h; };
  /* the table of the room, in the house's own measure */
  const R = Ho.room(), sx = (2 * T.w - 0.53) / R.w, sz = (2 * hd - 0.53) / R.d, tu = -0.3 * sx, tw = -0.5 * sz, hv = 0.38 * sz, seatP = at(tu, tw + hv + 0.34), seatA = at(tu, tw - hv - 0.34), byP = at(tu + 0.62, tw + hv + 0.42), byA = at(tu - 0.62, tw - hv - 0.42), fP = T.a + Math.PI, fA = T.a;
  const save = { x: stay ? stay.x : n.x, z: stay ? stay.z : n.z, face: stay ? stay.face : n.face, step: S.step, day: S.day }; stay = null;
  const V = 1.3, film = []; let door = null, wP, wA, h;
  const pose = (q, w, t, dt, f) => { const o = w.at(t), y = ground(o.x, o.z); q.x = o.x; q.z = o.z; const g = o.f === null ? f : o.f, b = Math.atan2(Math.sin(g - q.face), Math.cos(g - q.face)); q.face += b * Math.min(1, dt * 7); return [o, y]; };
  /* beside the stool they turn to the table, then sit down on it sideways */
  const sit = (q, w, t, to, hero) => { const k0 = (t - w.end - 0.25) / 0.7; if (k0 <= 0 || w.yard) return; const k = Math.min(1, k0), e = k * k * (3 - 2 * k), o = w.at(1e9); q.x = o.x + (to[0] - o.x) * e; q.z = o.z + (to[1] - o.z) * e; if (hero) { if (!P.emote || P.emote.k !== 'stoolWarm') P.emote = { k: 'stoolWarm', t: 0, dur: 1e4 }; } else q.act = 'stoolWarm'; };
  let last = 0; const walk = t => { const dt = Math.max(0, Math.min(0.1, t - last)); last = t; let [o, y] = pose(P, wP, t, dt, fP); P.y += (y - P.y) * Math.min(1, dt * 12); if (Math.abs(y - P.y) > 1) P.y = y; P.airTop = P.y; P.spd = o.v; P.vx = P.vz = 0; sit(P, wP, t, seatP, 1); [o, y] = pose(n, wA, t, dt, fA); n.homeFace = n.face; n.cineSpeed = o.v; n.walk = null; sit(n, wA, t, seatA); n.col.x = n.x; n.col.z = n.z; };
  const table = () => { spreadAt = [...at(tu, tw), T.a, sx]; spreadAt.splice(1, 0, T.floor + 0.7); Ho.mealSet = true; used = 0; };
  const eye = { x: 0, y: T.floor + 1.72, z: 0, lx: 0, ly: T.floor + 0.72, lz: 0, fov: 0.94 }; [eye.x, eye.z] = at(tu + 3.9, tw - 0.15); [eye.lx, eye.lz] = at(tu, tw);
  const round = [at(tu - sx * 0.75 - 0.5, tw + hv + 0.5), at(tu - sx * 0.75 - 0.5, tw - hv - 0.42), byA];
  if (inside) { table(); wP = stroll([[P.x, P.z], byP], V); wA = stroll([[n.x, n.z]].concat(Math.hypot(n.x - seatA[0], n.z - seatA[1]) < 1 ? [byA] : round), V); const t1 = Math.max(wP.end, wA.end) + 1.3; film.push({ fn: () => { last = 0; }, each: walk, keepFrame: true, cam: [eye.x, eye.y + 0.3, eye.z], cam2: [eye.x, eye.y, eye.z], look: [eye.lx, eye.ly + 0.3, eye.lz], look2: [eye.lx, eye.ly, eye.lz], fov: eye.fov, dur: t1 }); }
  else { h = { v: 'jhouse', i: 0, t: 'mine', x: d.fx, z: d.fz, f: d.a, ow: null, L: Ho.layoutOf ? Ho.layoutOf(v, 0) : 'plain' };
    const gate = at(0, hd + 1.9), way = (G.NpcAI && G.NpcAI.pathTo && G.NpcAI.pathTo(P.x, P.z, gate[0], gate[1], false)) || [], line = [[P.x, P.z], ...way.map(q => [q[0], q[1]]), gate];
    const len = a => { let L = 0; for (let i = 1; i < a.length; i++) L += Math.hypot(a[i][0] - a[i - 1][0], a[i][1] - a[i - 1][1]); return L; };
    const hit = (x, z) => (Math.abs(x - 4) < 2.8 && Math.abs(z + 134) < 1.8) /* the lotus pool */ || Game.solidAt(x, z, 0.2);
    /* from far across the yard: they set off together, and the picture meets them again a few steps before the door */
    let near = line; if (len(line) > 9) { const out = [gate]; let left = 4.5; for (let i = line.length - 2; i >= 0 && left > 0; i--) { const a = out[0], b = line[i], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; let k = Math.min(1, left / L); for (let d = 0.3; d < L * k; d += 0.2) if (hit(a[0] + (b[0] - a[0]) * d / L, a[1] + (b[1] - a[1]) * d / L)) { k = Math.max(0, d - 0.3) / L; left = 0; break; } out.unshift([a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]); left -= L; } near = out;
      const f = Math.atan2(line[1][0] - P.x, line[1][1] - P.z), ox = Math.sin(f), oz = Math.cos(f), y = P.y;
      /* as far as the way is free for him, and a side on which she fits; the eye does not stand in a wall */
      const free = side => { let d = 0; for (; d < 4.6; d += 0.2) if (hit(P.x + ox * (d + 0.2) + oz * side, P.z + oz * (d + 0.2) - ox * side)) break; return d; };
      const sd = free(0.85) >= free(-0.85) ? 0.85 : -0.85, room = Math.min(free(0), Math.max(1.5, free(sd))), eyeK = W.ray ? Math.max(0.35, Math.min(1, W.ray(P.x, y + 1.6, P.z, P.x - ox * 3.2 + oz * 1.3, y + 1.9, P.z - oz * 3.2 - ox * 1.3) - 0.06)) : 1; let L = room; const go = [line[0]]; for (let i = 1; i < line.length && L > 0; i++) { const a = line[i - 1], b = line[i], q = Math.hypot(b[0] - a[0], b[1] - a[1]), k = Math.min(1, L / (q || 1)); go.push([a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]); L -= q; }
      const beside = [[n.x, n.z], ...go.slice(1).map(q => [q[0] + oz * sd, q[1] - ox * sd])];
      if (room > 1.4) film.push({ fn: () => { wP = stroll(go, V, 0.35); wA = stroll(beside, V, 0.15); wP.yard = wA.yard = true; /* this walk ends out here, not at the table */ last = 0; }, each: walk, keepFrame: true, cam: [P.x + (oz * 1.3 - ox * 3.2) * eyeK, y + 1.6 + 0.3 * eyeK, P.z - (oz * 3.2 + ox * 1.3) * eyeK], look: [P.x + ox * 3, y + 1.1, P.z + oz * 3], look2: [P.x + ox * 6, y + 1.2, P.z + oz * 6], fov: 0.9, dur: Math.min(3.7, 0.15 + room / V) }); }
    const cut = near !== line, a0 = near[0], a1 = near[1] || gate, f0 = Math.atan2(a1[0] - a0[0], a1[1] - a0[1]);
    const by = (b, r) => [a0[0] - Math.sin(f0) * b + Math.cos(f0) * r, a0[1] - Math.cos(f0) * b - Math.sin(f0) * r], spots = [by(0.95, 0.5), by(0.95, -0.5), by(0.3, 0.8), by(0.3, -0.8), by(0.95, 0)]; /* a step behind him, on dry ground */
    const A0 = cut ? spots.find(q => !hit(q[0], q[1])) || spots[4] : [n.x, n.z];
    const hand = at(0, hd + 0.62), sill = at(0, hd - 0.9), behind = at(0.28, hd + 1.75);
    const pP = near.concat([[hand[0], hand[1], 0.42], sill, byP]), pre = len(near.concat([hand])) / V + (cut ? 0 : 0.3);
    /* she waits a step behind him while the door goes, then follows over the sill */
    const pA = [A0, ...near.slice(1, -1), [behind[0], behind[1], 0], at(0, hd + 0.5), sill, ...round], lenA = len([A0, ...near.slice(1, -1), behind]) / V, hold = Math.max(0.25, pre + 0.42 + 1.05 - lenA - 0.3); pA[pA.length - 2 - round.length - 1 + 0][2] = hold;
    const tIn = pre + 0.42 + 1.25 / V, all = () => Math.max(wP.end, wA.end) + 1.3; wP = stroll(pP, V, cut ? 0 : 0.3); wA = stroll(pA, V, 0.3); const end = all(), nP = wP, nA = wA; let opened = 0, sat = 0;
    const open = () => { if (opened) return; opened = 1; table(); door = D.film(v, d, h, () => { const w = (n.x - cx) * si + (n.z - cz) * co; return w > hd - 1.3; }); P.emote = { k: 'latch', t: 0, dur: 0.667 }; };
    const step = t0 => t => { const u = t0 + t; if (u > pre + 0.05) open(); walk(u); };
    /* outside the eye stands back in the yard and keeps both of them and the door; inside it turns with them from the door to the table */
    const mix = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k], dl = at(0, hd), yard = at(1.1, hd + (cut ? 8.8 : 6.6)), yard2 = at(0.75, hd + 5.4);
    const lookOut = y => t => { const m = mix([(P.x + n.x) / 2, (P.z + n.z) / 2], dl, 0.35 * Math.max(0, 1 - Math.hypot(P.x - dl[0], P.z - dl[1]) / 5)); return [m[0], T.floor + y, m[1]]; };
    film.push({ fn: () => { wP = nP; wA = nA; last = 0; if (cut) { Game.teleport(a0[0], a0[1], f0, true); n.x = A0[0]; n.z = A0[1]; n.face = n.homeFace = f0; } }, each: step(0), keepFrame: true, cam: [yard[0], T.floor + 2.1, yard[1]], cam2: [yard2[0], T.floor + 1.9, yard2[1]], look: lookOut(1), fov: 0.86, dur: tIn });
    const c1 = at(tu + 2.75, tw - 1), l1 = at(0, hd - 0.4), span = end - tIn; film.push({ fn: () => { open(); last = tIn; }, each: step(tIn), keepFrame: true, cam: [c1[0], T.floor + 1.7, c1[1]], cam2: [eye.x, eye.y, eye.z], look: t => { const u = tIn + t, a = Math.max(0, Math.min(1, (u - tIn - 1.6) / (span - 3.4))), e = a * a * (3 - 2 * a), m = mix(l1, [(P.x + n.x) / 2, (P.z + n.z) / 2], Math.min(1, e * 2)), q = mix(m, [eye.lx, eye.lz], e); return [q[0], T.floor + 1.1 + (eye.ly - T.floor - 1.1) * e, q[1]]; }, fov: 0.98, fov2: eye.fov, dur: span }); }
  const seated = () => { if (!inside) { if (!door) { table(); door = D.film(v, d, h, null); } door && door.settle(); }
    P.x = seatP[0]; P.z = seatP[1]; P.face = fP; P.y = P.airTop = T.floor; P.spd = 0; n.x = n.col.x = seatA[0]; n.z = n.col.z = seatA[1]; n.y = T.floor; n.face = n.homeFace = fA; n.cineSpeed = 0; n.walk = null; if (n.wander) n.wander = null;
    P.emote = { k: 'stoolWarm', t: 1, dur: 1e4 }; n.act = 'stoolWarm'; n.sit = false; n.talking = true; n.atWork = true; Game.noDlgCam = true; Game.camBlend = null; Game.cineCam = eye; Object.assign(MEAL, { on: true, t: 0, n, chair: true });
    if (!fol) keepHome(save, byA, fA, 2);
    const f0 = G.UI.fade; G.UI.fade = (m, a2) => { m && m(); P.emote = { k: 'stoolWarm', t: 1, dur: 1e4 }; a2 && a2(); };
    try { meal0.call(B, n, () => { used = Math.max(2, Math.min(5, MEAL.t / 5)); if (fol) delete S.flags.supperHome; MEAL.on = MEAL.chair = false; P.emote = null; n.act = null; n.talking = false; n.atWork = false; n.cineSpeed = undefined; rise(P, seatP, byP); rise(n, seatA, byA); Game.camBlend = Object.assign({ t: 0, dur: 0.9 }, eye); Game.cineCam = null; Game.noDlgCam = false; n.follow = fol; stay = fol ? null : save; done && done(); }); } finally { G.UI.fade = f0; } };
  /* they get up to the side of the stool, never through the table */
  const rise = (q, a, b) => { const c = W.near(a[0], a[1]).find(o => o.on && o.seat && Math.hypot(o.x - a[0], o.z - a[1]) < 0.3); if (!c) return; const L = Math.hypot(b[0] - a[0], b[1] - a[1]); q._rest = false; q.onSeat = c; q._up = { x: (b[0] - a[0]) / L, z: (b[1] - a[1]) / L, d: -9, t: 0, set: 1 }; };
  const fol = n.follow; n.follow = false; /* (walking together: the film leads her now) */
  Game.freeHands(); n.walk = null; n.act = null; n.sit = false; n.talking = true; n.emote = null; P.emote = null; mine = true; try { G.Cine.play(film, seated); } finally { mine = false; } return true; }
/* he has left: the table is cleared, and once he is well away she goes about her day again.
   Whatever else needs her (a film, a walk together, an errand, a new chapter) has her back at once. */
const clearTable = () => { spreadAt = null; Ho.mealSet = false; };
/* a save made at home after the meal keeps her (and the dishes) where they were */
function keepHome(q, at, f, u) { const F = Game.S().flags, o = F.supperHome || (F.supperHome = {}); o.x = q.x; o.z = q.z; o.face = q.face; o.step = q.step; o.day = q.day; o.at = [at[0], at[1], f]; o.t = spreadAt ? spreadAt.slice() : null; o.u = u; }
function atHome() { const S = Game.S(), F = S && S.flags, o = F && F.supperHome; if (!o) return; const n = Game.npc('asenath'), h = F.inHouse;
  if (!n || n.follow || !h || h.t !== 'mine' || o.step !== S.step || !o.at || !o.at.every(Number.isFinite)) { delete F.supperHome; return; }
  stay = { x: o.x, z: o.z, face: o.face, step: o.step, day: o.day }; n.walk = null; n.act = null; n.sit = false; n.x = n.col.x = o.at[0]; n.z = n.col.z = o.at[1]; n.face = n.homeFace = o.at[2]; n.y = EPJ.floor(n.x, n.z, S) ?? n.y; if (n.rig) n.rig.cut = 1; if (n.wander) n.wander = null;
  if (o.t) { spreadAt = o.t.slice(); used = o.u || 2; Ho.mealSet = true; } }
function letGo(n, back) { const q = stay; stay = null; if (Game.S()) delete Game.S().flags.supperHome; if (!q || !n) return; if (q.in) { n._inCart = false; n.vis = true; } if (back) Game.npcTo('asenath', q.x, q.z, q.face, false); }
const jdoor = () => { const D = Ho.doors, v = Ho.allV().find(q => q.id === 'jhouse'); return D && v && D.threshold(Ho.door(v, 0)); };
function homeTick() { if (!stay || MEAL.on || Game.cineOn) return; const S = Game.S(), P = Game.P, n = Game.npc('asenath'), here = !!(S.flags.inHouse && S.flags.inHouse.t === 'mine');
  if (!n || n.follow || S.step !== stay.step) { letGo(n, n && stay.in && !n.follow); if (!here) clearTable(); return; }
  if (stay.film) { const f = stay.film; stay.film = null; if (!here) { letGo(n, Math.hypot(n.x - f[0], n.z - f[1]) < 0.5); clearTable(); return; } } /* a film has led him out of the house */
  /* the door has shut between them: she stays in the room, where he finds her when he comes back (the closed house would push her out through its wall) */
  const T = jdoor(), open = T && (T.angle > 0 || !T.solid);
  if (here) { if (stay.in) { n._inCart = false; n.vis = true; stay.in = null; } stay.at = [n.x, n.z]; keepHome(stay, stay.at, n.face, used); return; }
  if (stay.in && n.walk && T) { /* she is called away: out of her door */ n.x = n.col.x = T.x + Math.sin(T.a) * 0.7; n.z = n.col.z = T.z + Math.cos(T.a) * 0.7; letGo(n); clearTable(); return; }
  if (stay.at) { stay.in = stay.at; n._inCart = true; n.walk = null; n.x = n.col.x = stay.at[0]; n.z = n.col.z = stay.at[1]; n.vis = n.vis && !!open; }
  const far = Math.hypot(P.x - HOUSE[0], P.z - HOUSE[1]); if (far > 7 && spreadAt) clearTable();
  if (far > 24 || S.day !== stay.day) letGo(n, true); }
{ const C = G.Cine, play0 = C.play; C.play = function () { if (stay && !mine) { const n = Game.npc('asenath'), S = Game.S(); if (n && S.flags.inHouse && S.flags.inHouse.t === 'mine') stay.film = [n.x, n.z]; else letGo(n, true); } return play0.apply(this, arguments); };
  /* put somewhere else by a scene: she is theirs */
  const to0 = Game.npcTo; Game.npcTo = function (id) { if (id === 'asenath' && stay && stay.in) letGo(Game.npc(id)); return to0.apply(this, arguments); };
  /* another save: nothing of the last meal goes with it */
  const start0 = Game.start; Game.start = function () { stay = null; fireAt = null; MEAL.on = MEAL.chair = false; MEAL.n = null; clearTable(); Game.noDlgCam = false; const r = start0.apply(this, arguments); try { if (Game.EP() === EPJ) atHome(); } catch (e) { } return r; };
  /* she stays up while he is at home with her, and her morning starts where her day was */
  const N = G.Night, go0 = N && N.go; if (go0) N.go = function (n, id) { if (id !== 'asenath' || !stay) return go0.apply(this, arguments); const S = Game.S(); if (S.flags.inHouse && S.flags.inHouse.t === 'mine') return false; const r = go0.apply(this, arguments), b = n._nh; if (b) { b.ox = stay.x; b.oz = stay.z; b.of = stay.face; if (stay.in) n.walk = null; /* she is home already */ } return r; }; }
B.meal = function (n, done) { if (!n || n.id !== 'asenath') return meal0.apply(this, arguments);
  const S = Game.S(), P = Game.P, W = Game.W();
  if (P.ride && G.Ride) G.Ride.dismount(true); if (S.q && S.q.riding) { G.UI.toast('수레에서 먼저 내려요'); done && done(); return; } /* v18.34 not on a horse or the wagon */
  if (Ho && Ho.inside && Ho.inside() && S.flags.inHouse && S.flags.inHouse.t !== 'mine') { G.UI.toast('집에 가서 함께 먹어요'); done && done(); return; } /* not in a neighbour's house */
  const near = Math.hypot(P.x - HOUSE[0], P.z - HOUSE[1]) < 45 && Ho && Ho.room && !(Ho.inside && Ho.inside() && S.flags.inHouse && S.flags.inHouse.t !== 'mine');
  if (near && homeMeal(n, done)) return;
  const save = { x: n.x, z: n.z, face: n.face }; let setup;
  if (near || (Ho && Ho.inside && Ho.inside() && S.flags.inHouse && S.flags.inHouse.t === 'mine')) {
    const v = Ho.allV().find(q => q.id === 'jhouse'), d = v && Ho.door(v, 0), R = Ho.room();
    setup = () => { if (!(S.flags.inHouse && S.flags.inHouse.t === 'mine')) S.flags.inHouse = { v: 'jhouse', i: 0, t: 'mine', x: d ? d.fx : P.x, z: d ? d.fz : P.z, f: d ? d.a : P.face + Math.PI, ow: null, L: Ho.layoutOf ? Ho.layoutOf(v, 0) : 'plain' };
      // The scripted family supper uses the original full-size dining set.
      if (S.flags.inHouse.inPlace) S.flags.inHouse = Object.assign({}, S.flags.inHouse, { inPlace: false });
      Game.teleport(R.x - 0.75, R.z + 0.5, Math.PI / 2); P.y = R.y; Game.npcTo('asenath', R.x + 1.35, R.z + 0.5, -Math.PI / 2, false); n.y = R.y; spreadAt = [R.x + 0.3, R.y + 0.7, R.z + 0.5, 0, 1]; Ho.mealSet = true; /* straight on the cleared table top */
      Game.cineCam = { x: R.x + 0.3, y: R.y + 1.9, z: R.z - 2.1, lx: R.x + 0.3, ly: R.y + 0.75, lz: R.z + 0.5, fov: 0.9 }; };
  } else {
    /* v18.34 the fire goes where it can burn: on dry ground, not in the river, on a floor or inside a tent — the other side is tried first */
    const bad = (x, z) => (W.water && W.heightAt(x, z) < W.water.level + 0.15) || (EPJ.floor && EPJ.floor(x, z, S) != null) || (EPJ.roadD && EPJ.roadD(x, z) < 1.6);
    let a = P.face; if (bad(P.x + Math.sin(a) * 1.3, P.z + Math.cos(a) * 1.3)) a += Math.PI; if (bad(P.x + Math.sin(a) * 1.3, P.z + Math.cos(a) * 1.3)) a += Math.PI / 2;
    const fx = P.x + Math.sin(a) * 1.3, fz = P.z + Math.cos(a) * 1.3, fy = W.heightAt(fx, fz), ox = Math.cos(a), oz = -Math.sin(a);
    setup = () => { fireAt = [fx, fy, fz]; spreadAt = [fx + ox * 0.95, W.heightAt(fx + ox * 0.95, fz + oz * 0.95), fz + oz * 0.95, a + Math.PI / 2, 1]; /* a cloth on the ground beside the fire */ Game.npcTo('asenath', fx + Math.sin(a) * 1.2, fz + Math.cos(a) * 1.2, a + Math.PI, false); P.face = a;
      Game.cineCam = { x: fx + ox * 3.4, y: fy + 1.6, z: fz + oz * 3.4, lx: fx, ly: fy + 0.6, lz: fz, fov: 0.9 }; G.Audio && G.Audio.sfx('fire', { vol: 0.6 }); };
  }
  G.UI.fade(() => { setup(); P.emote = { k: 'sit_eat', t: 0, dur: 0 }; n.act = 'sit_eat'; n.sit = false; n.talking = true; Game.noDlgCam = true; Object.assign(MEAL, { on: true, t: 0, n }); Game.freeHands(); /* the staff is laid aside for the meal */ }, () => {
    if (fireAt) G.UI.toast('마른 가지를 모아 작은 모닥불을 피웠어요');
    /* the original meal (its words, rewards and bonds) plays while they sit; then everything is put back */
    const f0 = G.UI.fade; G.UI.fade = (m, a2) => { m && m(); a2 && a2(); }; /* one black-out, not two (bond.js fades again) */
    try { meal0.call(B, n, () => { G.UI.fade(() => { MEAL.on = false; spreadAt = null; Ho.mealSet = false; /* the table as it was */ P.emote = null; n.act = null; n.talking = false; Game.cineCam = null; Game.noDlgCam = false; fireAt = null; Game.npcTo('asenath', save.x, save.z, save.face, false); /* v18.34 she goes back to where she was (after a meal at home she stayed in the shared room) */ }, () => { done && done(); }); }); } finally { G.UI.fade = f0; }
  }); };
})(window.G);
