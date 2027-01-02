/* 약속의 길 — v51 짐승의 공격 (maul.js)
   예전에는 어느 짐승이든 똑같이 허공을 날아와 부딪혔다. 이제는 발이 땅을 딛고, 짐승마다 제 무기를 쓴다.
   · 늑대 · 하이에나: 낮게 웅크렸다가 한 발 파고들어 물고, 고개를 털고, 뒤로 튀어 물러선다.
   · 사자 · 표범: 앞발로 후려치고(때로는 양발 번갈아) 물러서서 둘레를 돈다. 사자는 앞몸을 일으켜 덮치기도 한다.
   · 곰: 벌떡 일어서서 온몸으로 내려찍는다. 가까우면 앞발을 두 번 휘두른다.
   · 멧돼지 · 하마 · 산양 · 오릭스: 땅을 긁고 머리를 낮춘 다음 곧장 들이받는다. 비켜서면 제 힘에 미끄러져 지나간다.
   들이받히거나 깔리면 요셉은 뒤로 넘어졌다가, 바닥을 짚고 무릎을 세워 일어난다. 쓰러져 있는 동안에는 더 맞지 않는다. */
'use strict';
(function (G) {
const Game = G.Game, C = G.Combat, H = G.Human, M = G.Motion; if (!Game || !C || !H || !M) return;
const { B, set, sst } = M._, P = Game.P, PI = Math.PI, sin = Math.sin, cos = Math.cos, hyp = Math.hypot, lerp = (a, b, k) => a + (b - a) * k, clamp = (v, a, b) => v < a ? a : v > b ? b : v, wrap = a => Math.atan2(sin(a), cos(a));
const sfx = (n, o) => G.Audio && G.Audio.sfx(n, o), BF = G.Maul = {};
/* w: seconds of warning · a: the blow · hit: when in it (0..1) · r: getting its breath · far: longest step · pow: how hard */
const MV = {
  bite: { w: 0.5, a: 0.34, hit: 0.5, r: 0.95, far: 1.5, back: 1.9, pow: 0.8 }, claw: { w: 0.55, a: 0.36, hit: 0.5, r: 1.05, far: 1.2, back: 1.7, pow: 1 }, slam: { w: 0.95, a: 0.4, hit: 0.62, r: 1.35, far: 1.5, back: 1.2, pow: 1.25, knock: 1 },
  ram: { w: 0.95, a: 1.5, r: 1.15, pow: 1.15, knock: 1 }, toss: { w: 0.45, a: 0.34, hit: 0.5, r: 0.9, far: 0.9, back: 1.6, pow: 0.8 } };
const KIT = { wolf: ['bite', 'bite', 'bite'], hyena: ['bite', 'bite'], jackal: ['bite'], leopard: ['claw', 'claw', 'claw2'], lion: ['claw', 'claw2', 'slam'], bear: ['slam', 'claw2', 'slam', 'claw'], boar: ['ram'], hippo: ['ram', 'bite'], ibex: ['ram'], oryx: ['ram'], croc: ['bite'], porcupine: ['toss'], baboon: ['claw', 'bite'] };
const kit = a => KIT[a.sp] || (a.rig.def.meta && a.rig.def.meta.paw ? ['bite'] : ['ram']), pick = L => L[Math.floor(Math.random() * L.length)];
const reach = a => a.rc || (a.rc = (a.rig.def.meta ? a.rig.def.meta.n[2] : 0.8) * (a.scale || 1)), touch = a => reach(a) + 0.32, big = a => a.d.big ? 1 : 0, mass = a => clamp(reach(a) / 1.1, 0.6, 1.4);
const dustAt = (x, z, n, k) => G.FX.burst(x, Game.W().heightAt(x, z) + 0.06, z, n, { c: [0.8, 0.72, 0.56], sp: 1.1 * k, up: 0.6 * k, size: 0.2 * k, g: 0.6, life: 0.7, a: 0.55 });
const snd = (a, k) => sfx(a.d.snd || 'grunt', Object.assign({ x: a.x, z: a.z, pitch: big(a) ? 0.8 : 1.05 }, k));

// =================================================================== 다가가서 고르기
/* returns { speed, face } while it closes in; sets the state when the blow begins */
const O = { speed: 0, face: 0, back: 0 };
BF.chase = (a, dist, dt) => { const d = a.d, to = Math.atan2(P.x - a.x, P.z - a.z); if (!a.next) { a.next = pick(kit(a)); a.twin = a.next === 'claw2'; if (a.twin) a.next = 'claw'; } O.face = to; O.back = 0; let want; const m = MV[a.next], off = Math.abs(wrap(to - a.face));
  if (P.knock || P.downed) { O.speed = dist < 4 ? -1.2 : 0; O.back = dist < 4 ? 1 : 0; a.sv = O.speed; return O; } /* it does not trample a man who lies there */
  if (a.wary > 0) { a.wary -= dt; const s = a.id.charCodeAt(1) % 2 ? 1 : -1; if (dist < 7) { O.face += s * (dist < 4 ? 2.1 : 1.5); want = d.speed * (dist < 4 ? 0.42 : 0.3); } else want = d.speed * 0.5; }
  else if (a.next === 'ram') { a.rm = (a.rm || 0) + dt; if (dist < 3.4 && a.rm < 2.6) { want = -1.7; O.back = 1; } /* it needs a run-up */ else if (dist > 8.5) want = d.speed; else { want = 0; if (off < 0.3) begin(a, dist); } }
  else if (dist > touch(a) + m.far * 0.8) want = d.speed * (dist < 5.5 ? 0.6 : 1); else { want = 0; if (off < 0.5) begin(a, dist); }
  a.sv = lerp(a.sv || 0, want, 1 - Math.exp(-dt * 5)); O.speed = a.sv; if (O.speed < 0) O.back = 1; return O; };
function begin(a) { const m = MV[a.next]; a.mv = { k: a.next, m, side: Math.random() < 0.5 ? 1 : -1, ph: 'w', n: 0, u: 0 }; a.st = 'windup'; a.t = m.w * (0.92 + Math.random() * 0.2); a.t0 = a.t; a.hitDone = false; a.rm = 0; a.sv = 0; snd(a, { vol: big(a) ? 1 : 0.7 }); }

// =================================================================== 힘을 모으고 · 치고 · 물러선다
BF.step = (a, dist, dt, aggro) => { const q = a.mv; O.speed = 0; O.face = a.face; O.back = 0; if (!q) { a.st = 'chase'; return O; } const m = q.m, to = Math.atan2(P.x - a.x, P.z - a.z), W = Game.W(), go = (v, f) => { const nx = sin(f) * v * dt, nz = cos(f) * v * dt; W.move(a, nx, nz, big(a) ? 0.8 : 0.4); };
  if (a.st === 'windup') { q.u = clamp(1 - a.t / a.t0, 0, 1); if (q.u < 0.72) O.face = to; if (q.k === 'ram' && (q.dT = (q.dT || 0) - dt) <= 0) { q.dT = 0.3; dustAt(a.x + sin(a.face) * 0.4 * reach(a), a.z + cos(a.face) * 0.4 * reach(a), 3, mass(a)); sfx('step', { x: a.x, z: a.z, vol: 0.5, pitch: 0.7 }); }
    if (a.t <= 0) { a.st = 'attack'; a.t = a.t0 = m.a; q.ph = 'a'; q.u = 0; a.hitDone = false; a.lx = sin(a.face); a.lz = cos(a.face); q.go = q.k === 'ram' ? 0 : clamp(dist - touch(a) + 0.1, 0, m.far); q.done = 0; snd(a, { pitch: big(a) ? 0.72 : 1.15 }); sfx('whoosh', { x: a.x, z: a.z, vol: 0.35, pitch: 0.8 }); if (q.k !== 'ram') dustAt(a.x - a.lx * 0.3, a.z - a.lz * 0.3, 4, mass(a)); } }
  else if (a.st === 'attack') { q.u = clamp(1 - a.t / a.t0, 0, 1);
    if (q.k === 'ram') { const top = Math.min(a.d.speed * 1.4, 10.5); a.sv = lerp(a.sv || 0, q.past ? 0 : top, 1 - Math.exp(-dt * (q.past ? 3.2 : 4.5))); /* it can bend its line a little, no more */ if (!q.past) O.face = a.face + clamp(wrap(to - a.face), -0.55, 0.55) * dt * 1.6; O.speed = a.sv; const ahead = (P.x - a.x) * sin(a.face) + (P.z - a.z) * cos(a.face), side = Math.abs((P.x - a.x) * cos(a.face) - (P.z - a.z) * sin(a.face));
      if ((q.dT = (q.dT || 0) - dt) <= 0) { q.dT = 0.13; dustAt(a.x - sin(a.face) * 0.4, a.z - cos(a.face) * 0.4, q.past ? 4 : 2, mass(a)); if (!q.past) sfx('hoof', { x: a.x, z: a.z, vol: 0.7, pitch: big(a) ? 0.55 : 0.8, gap: 0.05 }); }
      if (!a.hitDone && !q.past && ahead > 0 && ahead < reach(a) + 0.35 && side < 0.45 + 0.25 * big(a) + 0.15) { if (P.dodgeT > 0.05) q.past = 1; else { a.hitDone = true; q.past = 1; q.toss = 0.001; a.sv *= 0.35; blow(a, q); } }
      if (!q.past && ahead < -0.2) q.past = 1; if (q.toss) q.toss += dt; if (q.past && a.t > 0.5) a.t = 0.5; }
    else { const e = sst(0.02, m.hit + 0.08, q.u) * q.go, st = e - q.done; q.done = e; W.move(a, a.lx * st, a.lz * st, big(a) ? 0.8 : 0.4); O.go = st / Math.max(dt, 1e-3);
      if (!a.hitDone && q.u >= m.hit) { a.hitDone = true; if (q.k === 'slam') { const x = a.x + a.lx * reach(a) * 0.7, z = a.z + a.lz * reach(a) * 0.7; dustAt(x, z, 16, 1.4); sfx('thud', { x, z, vol: 1 }); Game.CAM.shake = Math.max(Game.CAM.shake || 0, 0.45); }
        const dx = P.x - a.x, dz = P.z - a.z, dd = hyp(dx, dz), front = (dx * a.lx + dz * a.lz) / (dd || 1); if (dd < touch(a) + 0.5 && front > 0.45) blow(a, q); } }
    if (a.st === 'attack' && a.t <= 0) { if (q.k === 'claw' && a.twin && !q.n && !P.knock && aggro) { q.n = 1; q.side = -q.side; a.st = 'windup'; a.t = a.t0 = 0.24; q.ph = 'w'; } /* and the other paw */ else { a.st = 'recover'; q.ph = 'r'; q.u = 0; a.t = a.t0 = m.r; a.hitDone = false; a.next = null; } } }
  else if (a.st === 'recover') { q.u = clamp(1 - a.t / a.t0, 0, 1); if (m.back) { O.face = to; const v = m.back / (m.r * 0.62) * sst(0.08, 0.25, q.u) * (1 - sst(0.62, 0.85, q.u)); go(-v, a.face); O.speed = -v; O.moved = 1; O.back = 1; } else O.face = q.u > 0.35 ? to : a.face; if (a.t <= 0) { a.mv = null; a.sv = 0; a.st = aggro ? 'chase' : 'idle'; a.wary = a.d.beh === 'hunt' ? 1.3 + Math.random() * 1.4 : a.d.big ? 0.6 + Math.random() * 0.6 : 0.3; } }
  return O; };

// =================================================================== 맞는 순간
function blow(a, q) {
  if(G.Struggle?.respite>0 || G.Struggle?.catch(a,q))return;
  const h = C.hero(), hp = h.hp, st = a.st, m = q.m, dx = P.x - a.x, dz = P.z - a.z, l = hyp(dx, dz) || 1, guard = !!P.staffGuard; BF.pow = m.pow; const kn = !!m.knock && !P.ride && !P.swim; BF.soft = kn; C.hurtPlayer(a.d.dmg * m.pow, a); BF.soft = false; if (h.hp >= hp) return; /* he was not there */
  const y = P.y + 1.05, x = P.x - dx / l * 0.25, z = P.z - dz / l * 0.25, light = guard && hp - h.hp < a.d.dmg * 0.4; C.hitStop = Math.max(C.hitStop || 0, light ? 0.06 : kn ? 0.13 : 0.085); Game.CAM.shake = Math.max(Game.CAM.shake || 0, kn ? 1 : 0.7); Game.CAM.punch = Math.max(Game.CAM.punch || 0, kn ? 0.1 : 0.05); if (light) return;
  sfx('slingHit', { vol: 1, pitch: kn ? 0.62 : 0.85 }); G.haptic && G.haptic(kn ? [70, 30, 90] : [40, 25, 30]); FXd(q, x, y, z, a);
  if (kn && !guard && !P.downed && h.hp > 0) BF.knock(dx / l, dz / l, m.pow * (0.8 + 0.25 * big(a))); }
/* three torn lines for a paw, a puff for a body */
function FXd(q, x, y, z, a) { const F = G.FX; F.burst(x, y, z, q.m.knock ? 14 : 8, { c: [0.95, 0.88, 0.72], sp: 2.6, up: 1, size: 0.07, g: 5, life: 0.35, a: 0.9 }); if (q.k !== 'claw') return; const f = a.face, s = q.side; for (let i = 0; i < 3; i++) for (let j = 0; j < 12; j++) { const u = j / 11 - 0.5, r = s * u * 0.75; if (F.list.length < F.max - 40) F.list.push({ x: x + cos(f) * r, y: y + 0.32 - i * 0.15 - u * 0.4, z: z - sin(f) * r, vx: 0, vy: 0, vz: 0, life: 0.2 + 0.06 * (j / 11), t: 0, size: 0.05 + 0.045 * cos(u * PI), c: [1, 0.95, 0.86], g: 0, a: 0.75, drag: 0 }); } }

// =================================================================== 넘어지고 일어나기
/* v62 two bodies never share a place: his own step into a blow used to carry him into the bear's chest. In front of it there is room for the whole head,
   at its flank for the ribs; the lighter one gives way, a step and not a jump */
function apart(dt) { if (P.ride || P.knock || P.downed || P.swim || P.dodgeT > 0 || P.roll || Game.cineOn) return; const W = Game.W();
  for (const a of C.wild()) { const fall = a.st === 'dead' && (a.fell0 || 0) < 1.3; /* he steps out from under the falling body */ if (!a.near || a.fly || !(fall || (a.hp > 0 && /^(chase|windup|attack|recover|hurt|stun)$/.test(a.st))) || (G.Struggle && G.Struggle.owns(a))) continue; const dx = P.x - a.x, dz = P.z - a.z, d = hyp(dx, dz); if (d > 2.6 || d < 1e-3) continue;
    const R = reach(a), f = sst(0.1, 0.8, (dx * sin(a.face) + dz * cos(a.face)) / d), need = lerp(0.42 * R + 0.24, 0.94 * R + 0.24, f), over = need - d; if (over <= 0.02) continue;
    const s = Math.min(over, dt * (2 + 6 * over)), h = fall ? 1 : big(a) ? 0.72 : 0.4; W.move(P, dx / d * s * h, dz / d * s * h, 0.35); if (!fall) W.move(a, -dx / d * s * (1 - h), -dz / d * s * (1 - h), big(a) ? 0.8 : 0.4); } }
const DUR = 2.35; BF.knock = (dx, dz, k) => { if (P.knock || P.ride || Game.cineOn) return; P.stag = P.roll = null; if (G.Audio && G.Audio.dull) G.Audio.dull(1, 1.5); Game.critSlow = 0.26; if (G.Sling && G.Sling.on) G.Sling.cancel(); if (C.fish) C.cancelFish && C.cancelFish(); if (P.crouch && G.Vitals) G.Vitals.crouch(false); if (G.Acts && P.emote) G.Acts.stop(); if (G.Stroke) P.act === 'horse' && (P.act = null); P.atk = null; P.atkQ = false; P.act = null; P.actProp = null; P.emote = null; P.dodgeT = 0; if (G.Phys && G.Phys.held) G.Phys.drop(); C.endGuard && C.endGuard();
  const to = Math.atan2(-dx, -dz), front = Math.abs(wrap(to - P.face)) < 1.75; P.knock = { t: 0, dx, dz, k: k || 1, front, f0: P.face, f1: front ? to : to + PI, land: 0 }; P.vx = P.vz = 0; };
BF.tick = dt => { const q = P.knock; if (q&&!q.brace) { if (Game.cineOn || P.downed || Game.mode !== 'play') { P.knock = null; return; } q.t += dt; P.vx = P.vz = 0; P.face = q.f0 + wrap(q.f1 - q.f0) * sst(0, 0.16, q.t); const v = q.t < 0.34 ? 5.2 * q.k : 5.2 * q.k * Math.exp(-(q.t - 0.34) * 8) * 0.6; if (v > 0.05) Game.W().move(P, q.dx * v * dt, q.dz * v * dt, 0.35);
    if (!q.land && q.t > 0.34) { q.land = 1; sfx('thud', { vol: 1, pitch: 0.9 }); dustAt(P.x, P.z, 16, 1.3); Game.CAM.shake = Math.max(Game.CAM.shake || 0, 0.7); G.haptic && G.haptic([45]); } if (q.land === 1 && q.t < 0.62 && Math.random() < dt * 30) dustAt(P.x, P.z, 2, 0.9); if (q.land === 1 && q.t > 1.55) { q.land = 2; sfx('cloth', { vol: 0.4 }); }
    if (q.t >= DUR) P.knock = null; }
  apart(dt);
  for (const a of C.wild()) if (a.st === 'dead' && a.near && !a.fellT) { a.fell0 = (a.fell0 || 0) + dt * (Game.worldScale || 1); if (a.fell0 > 0.3) { a.fellT = 1; const k = clamp((a.rig.def.meta ? a.rig.def.meta.H : 0.8), 0.3, 1.4); if (!a.d.fly && a.fell0 < 1) { sfx('thud', { x: a.x, z: a.z, vol: 0.35 + 0.45 * k, pitch: 1.35 - 0.45 * k }); dustAt(a.x, a.z, Math.round(5 + 9 * k), 0.6 + 0.6 * k); } } } };
{ const EP = G.EP && G.EP.joseph, u = EP && EP.update; if (EP) EP.update = function (dt) { const r = u ? u.apply(this, arguments) : undefined; try { BF.tick(typeof dt === 'number' && dt < 0.2 ? dt : 1 / 60); } catch (e) { console.error('maul', e); P.knock = null; } return r; }; }
BF.pose = pst => { const q = P.knock; if (!q) return; if(q.brace)return G.Struggle.pose(pst); pst.act = 'knock'; pst.actT = q.t / DUR; pst.speed = 0; pst.staff = false; pst.crouch = false; pst.air = false; };
/* keys: time · hips up from the ground (null = standing height) and back · pelvis, chest, head pitch · head roll · arms L/R (pitch, out, elbow) · legs L/R (thigh, shin) */
const KEY = [ [0, null, 0, -0.05, 0.1, 0, 0, [-0.3, 0.1, -0.4], [-0.3, 0.1, -0.4], [0, 0.1], [0, 0.1]],
  [0.07, null, -0.14, 0.25, 0.62, 0.45, 0, [-1.35, 0.2, -0.3], [-1.2, 0.25, -0.35], [-0.35, 0.35], [-0.2, 0.3]],
  [0.2, 0.72, -0.12, -0.7, 0.42, 0.3, 0.05, [-1.7, 0.5, -0.4], [-1.45, 0.6, -0.5], [-0.75, 0.55], [-0.5, 0.75]],
  [0.35, 0.17, -0.1, -1.36, 0.2, 0.32, 0.08, [-1.1, 0.95, -0.5], [-0.8, 1.05, -0.6], [-1.15, 0.85], [-0.8, 0.6]],
  [0.5, 0.15, -0.08, -1.5, -0.06, -0.22, 0.12, [-0.25, 1.15, -0.3], [-0.12, 1.2, -0.4], [-0.62, 0.95], [-0.28, 0.35]],
  [0.68, 0.13, -0.08, -1.5, 0, -0.04, 0.2, [0.02, 1.0, -0.3], [0.05, 1.05, -0.35], [-0.55, 1.1], [-0.08, 0.18]],
  [1.1, 0.13, -0.08, -1.48, 0.05, 0.1, -0.15, [-0.02, 0.85, -0.35], [0.04, 0.9, -0.3], [-0.62, 1.2], [-0.1, 0.22]],
  [1.5, 0.15, -0.05, -0.55, 0.5, 0.2, 0, [-0.55, 0.15, -0.5], [0.75, 0.3, -0.3], [-1.3, 1.55], [-0.75, 1.0]],
  [1.9, 0.5, 0.02, 0.15, 0.5, 0.1, 0, [-0.75, 0.05, -0.7], [-0.1, 0.35, -0.35], null, null],
  [2.35, null, 0, 0.02, 0.05, 0, 0, [0, 0.08, -0.15], [0, 0.08, -0.15], [0, 0.05], [0, 0.05]] ];
const mix = (a, b, u) => a + (b - a) * u;
M.POSES.knock = Object.assign((rig, p) => { const q = P.knock || { front: true }, T = p * DUR; let i = 0; while (i < KEY.length - 2 && T > KEY[i + 1][0]) i++; const a = KEY[i], b = KEY[i + 1], r = clamp((T - a[0]) / (b[0] - a[0]), 0, 1), u = i === 2 ? r * r : i < 2 ? r : r * r * (3 - 2 * r), hh = rig.def[B.pelvis][3], sg = q.front ? 1 : -1, up = v => v === null ? hh : v, LEG0 = [-0.6, 1.2];
  rig.off[1] = mix(up(a[1]), up(b[1]), u) - hh; rig.off[2] = mix(a[2], b[2], u) * sg; let pv = mix(a[3], b[3], u), ch = mix(a[4], b[4], u); if (!q.front) { const w = sst(1.2, 1.7, T); pv = mix(pv < 0 ? -pv * 0.98 : pv, pv, w); ch = mix(-ch * 0.4, ch, w); } /* struck from behind he falls on his chest */
  set(rig, B.pelvis, pv, 0, 0); set(rig, B.chest, ch, 0, 0); set(rig, B.head, mix(a[5], b[5], u) * sg - (q.front ? 0 : 0.3 * sst(0.2, 0.4, T) * (1 - sst(1.3, 1.7, T))), mix(a[6], b[6], u) * 2, 0);
  for (const [n, s, k] of [['L', 1, 7], ['R', -1, 8]]) { const A = a[k], Z = b[k]; set(rig, B['uArm' + n], q.front ? mix(A[0], Z[0], u) : mix(A[0], Z[0], u) - 1.4 * sst(0.1, 0.3, T) * (1 - sst(1.2, 1.7, T)), 0, s * mix(A[1], Z[1], u)); set(rig, B['fArm' + n], mix(A[2], Z[2], u)); const L0 = a[k + 2] || LEG0, L1 = b[k + 2] || LEG0, fl = q.front ? 1 : lerp(-0.12, 1, sst(1.2, 1.6, T)); set(rig, B['thigh' + n], mix(L0[0], L1[0], u) * fl, 0, s * 0.1); set(rig, B['shin' + n], mix(L0[1], L1[1], u) * (q.front ? 1 : lerp(0.3, 1, sst(1.2, 1.6, T)))); }
  const kn = sst(1.55, 1.85, T) * (1 - sst(2.12, 2.35, T)); if (kn > 0) { const y = rig.def[B.footL][3]; H.plant(rig, 'L', [0.12, y, 0.24], kn); H.plant(rig, 'R', [-0.12, y + 0.05 * (1 - sst(2, 2.3, T)), -0.26 + 0.2 * sst(1.95, 2.3, T)], kn); } rig.faceM = -0.5 * (1 - sst(1.8, 2.3, T)); }, { up: false });
})(window.G);
