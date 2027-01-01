/* 약속의 길 — 맞는 순간의 아홉 가지 (hitfeel.js)
   짐승이 맞는 모든 순간을 이 한곳에서 입힌다. 무기와 세기, 짐승의 덩치에 따라 아래 표가 정한다.
   1 멈춤 (맞은 짐승과 요셉만 잠깐 굳고, 세상은 흐른다) · 2 번쩍 (몸이 따뜻한 흰빛으로) · 3 찌그러졌다 펴짐 · 4 맞은 쪽으로 밀림 (발이 따라간다)
   5 겹친 소리 (닿는 소리 · 몸의 무게 · 짐승의 대답) · 6 먼지와 털, 돌 부스러기 (피는 없다) · 7 힘이 간 쪽으로 밀리는 화면
   8 사냥을 끝내는 한 방만 느리게 · 9 휘청 → 또 맞으면 앞무릎이 꺾임 → 쓰러짐, 다친 짐승은 절면서 달아난다.
   js/combat.js 의 damage() 가 G.HitFeel.dress() 를 부르고, 때린 쪽은 그 전에 G.HitFeel.src 에 무기를 적어 둔다.
   ?impact=0 이면 꺼지고 예전 방식으로 돌아간다. */
'use strict';
(function (G) {
const Game = G.Game; if (!Game) return;
const OFF = /[?&]impact=0\b/.test(location.search), CALM = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
const PI = Math.PI, hyp = Math.hypot, clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const HF = G.HitFeel = { on: !OFF, T: 0, dt: 0, lag: 0, src: null, log: null, S: [1, 1, 1, 0, 0], slow0: -9, heroU: 0, pairU: 0, stopAt: -9, stopEnd: -9 };
/* the same blow gives the same picture: its own seeded dice */
let seed = 0x9e3779b1; const rnd = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296, rr = (a, b) => a + (b - a) * rnd();

// =================================================================== 표: 세기 (0 가벼운 타격 · 1 묵직한 타격 · 2 사냥을 끝내는 한 방)
const STOP = [0.05, 0.08, 0.11], KICK = [0.3, 0.8, 1.25], SHAKE = [0, 0.36, 0.55], PUNCH = [0, 0.04, 0.09], FLASH = [0.8, 1, 1], BUZZ = ['hit', 'thud', [35, 25, 60]];
// 표: 덩치 (0 토끼·새 · 1 가젤·사슴·염소·이리 · 2 멧돼지·곰·사자)
const SQUASH = [0.14, 0.11, 0.08], PUSH = [[0.7, 1.1, 1.5], [0.35, 0.6, 0.9], [0.1, 0.2, 0.34]], HOP = [0.26, 0.07, 0], MASS = [0.12, 0.5, 1], KNEEL = [0, 0.95, 0.7], DECAY = 9;
// 표: 무기 (닿는 소리와 높낮이, 내려치는 정도, 돌 부스러기)
const ARM = { staff: { snd: 'knock', p: 1 }, club: { snd: 'knock', p: 0.76 }, knife: { snd: 'hit', p: 1.5 }, spear: { snd: 'hit', p: 1.22 }, stone: { snd: 'slingHit', p: 1, chips: 1, down: 0.15 }, arrow: { snd: 'arrowHit', p: 1, down: 0.1 }, thrown: { snd: 'thud', p: 1.45, chips: 1, down: 0.3 }, trap: { snd: 'knock', p: 0.7 } };
// 표: 짐승의 대답과 털빛
const CRY = { partridge: ['chirp', 1.3, 0.5], gazelle: ['bleat', 1.55, 0.7], deer: ['bleat', 1.2, 0.7], ibex: ['goat', 1, 0.7], boar: ['grunt', 1, 0.8], wolf: ['whine', 1, 0.7], bear: ['grunt', 0.6, 1], lion: ['growl', 0.85, 0.7] };
const COAT = { hare: [0.74, 0.64, 0.5], partridge: [0.78, 0.72, 0.62], gazelle: [0.82, 0.66, 0.44], deer: [0.62, 0.47, 0.32], ibex: [0.6, 0.5, 0.38], boar: [0.34, 0.29, 0.25], wolf: [0.56, 0.55, 0.53], bear: [0.38, 0.28, 0.2], lion: [0.84, 0.68, 0.42] }, FUR = [0.7, 0.62, 0.5];
const SOIL = [0.8, 0.72, 0.56], CHIP = [0.72, 0.68, 0.6], STAR = [1, 0.96, 0.84], PALE = [0.95, 0.9, 0.78], MELEE = { w: 'staff' };

HF.size = a => { const d = a.d || {}, hp = d.hp || a.hpMax || 20; return d.big || hp >= 45 ? 2 : hp <= 10 || d.beh === 'fly' ? 0 : 1; };
const night = () => { try { const h = Game.S().time % 24; return h < 5 || h > 20.6 ? 0.55 : h < 6.2 || h > 19.2 ? 0.78 : 1; } catch (e) { return 1; } };
/* is this the blow that ends the hunt? not while another beast is still on him, and not twice in a row */
const ends = a => { const P = Game.P; try { for (const b of G.Combat.wild()) if (b !== a && b.near && /^(chase|windup|attack|recover)$/.test(b.st) && hyp(b.x - P.x, b.z - P.z) < 24) return false; } catch (e) { } return HF.T - HF.slow0 > 4; };
const snd = (n, o, L) => { if (L) L.push(n + '@' + Math.round((o.at || 0) * 1000)); try { G.Audio && G.Audio.sfx(n, o); } catch (e) { } };
const put = (x, y, z, vx, vy, vz, life, size, c, g, al, drag) => { const F = G.FX; if (F && F.list.length < F.max - 60) F.list.push({ x, y, z, vx, vy, vz, life, t: 0, size, c, g, a: al, drag }); };

// =================================================================== 한 번의 타격을 입힌다
HF.dress = (a, dmg, crit, kx, kz, dead) => {
  const src = HF.src || MELEE; HF.src = null; if (!HF.on || Game.cineOn) return;
  const arm = ARM[src.w] || ARM.staff, z = HF.size(a), l = hyp(kx, kz) || 1; kx /= l; kz /= l;
  const heavy = !!(crit || src.fin || src.head || src.heavy || (src.power || 0) > 0.3), last = dead && ends(a), s = last ? 2 : heavy || dead ? 1 : 0, T = HF.T, L = HF.log ? [] : null;
  const sf = Math.sin(a.face), cf = Math.cos(a.face), side = kx * cf - kz * sf, fwd = kx * sf + kz * cf, H = a.rig && a.rig.def && a.rig.def.meta ? a.rig.def.meta.H || 0.8 : 0.8, fy = a.fy || 0;
  // 9 휘청이는 동안 또 맞으면 (또는 크게 맞아 힘이 다하면) 앞무릎이 꺾인다
  const reel = T - (a.hitAt === undefined ? -9 : a.hitAt) < 1.25; a.hitAt = T; a.hitN = reel ? (a.hitN || 1) + 1 : 1;
  if (!dead && KNEEL[z] && !a.fly && (a.hitN >= 2 || (heavy && a.hp < (a.hpMax || 1) * 0.3))) a.knU = T + KNEEL[z];
  // 1 멈춤: 잇단 타격에서 쌓여 덜컥거리지 않게
  let stop = STOP[s]; if (T > HF.stopAt && T < HF.stopEnd + 0.12) stop *= 0.4; HF.stopAt = T; const U = T + stop; a.holdU = U; HF.heroU = Math.max(HF.heroU, U); HF.pairU = Math.max(HF.pairU, U); HF.stopEnd = Math.max(HF.stopEnd, U);
  if (G.Combat) G.Combat.hitStop = Math.max(G.Combat.hitStop || 0, stop);
  // 2 번쩍
  a.hfT = T; a.hfK = FLASH[s];
  // 3 찌그러짐 (맞은 방향으로 눌리고 옆으로 부푼다) · 작은 짐승은 튀어 오른다
  const down = src.down !== undefined ? src.down : src.fin ? 0.92 : 0.12, hz = Math.sqrt(1 - down * down); a.sqT = T; a.sqH = stop; a.sqA = SQUASH[z] * (0.78 + 0.11 * s); a.sqX = side * hz; a.sqY = down; a.sqZ = fwd * hz;
  a.hopH = a.fly ? 0 : HOP[z] * (0.75 + 0.2 * s); a.hopD = 0.24 + 0.05 * s; a.hopR = z === 0 ? (side >= 0 ? -1 : 1) * 0.5 : 0;
  // 4 밀림: 거리 = 처음 빠르기 / DECAY
  a.kbV = PUSH[z][s] * DECAY; a.kbX = kx; a.kbZ = kz;
  // 5 겹친 소리: 닿는 소리 → 몸의 무게 → 짐승의 대답
  const pj = rr(0.95, 1.05), at = { x: a.x, z: a.z }, sk = (G.Combat && G.Combat.sndK) || 1;
  snd(crit && arm.snd === 'hit' ? 'crit' : arm.snd, { x: a.x, z: a.z, pitch: arm.p * sk * (z === 2 ? 0.86 : 1.06) * pj, vol: 0.62 + 0.14 * s }, L);
  if (arm.snd === 'knock' && s) snd(crit ? 'crit' : 'hit', { x: a.x, z: a.z, pitch: (z === 2 ? 0.75 : 1.1) * pj, vol: 0.5, at: 0.006 }, L);
  snd('body', { x: a.x, z: a.z, m: MASS[z], pitch: rr(0.94, 1.06), vol: 0.55 + 0.2 * s, at: 0.014 }, L);
  const cry = CRY[a.sp] || (z === 2 ? CRY.boar : null); if (cry && !dead) snd(cry[0], { x: a.x, z: a.z, pitch: cry[1] * rr(1.02, 1.14), vol: cry[2] * (0.5 + 0.15 * s), at: 0.06 }, L);
  snd('rustle', { x: at.x, z: at.z, vol: 0.5 + 0.2 * s, pitch: rr(0.9, 1.1), at: 0.09 }, L);
  // 6 먼지 · 털과 깃 · 돌 부스러기 (맞은 쪽으로 날린다)
  try { const r = z === 2 ? 0.55 : z ? 0.32 : 0.16, cx = src.x !== undefined ? src.x : a.x - kx * r, cy = src.y !== undefined ? src.y : a.y + fy + H * (down > 0.5 ? 0.95 : 0.62), cz = src.z !== undefined ? src.z : a.z - kz * r, bird = (a.d && a.d.beh === 'fly') || a.sp === 'partridge', coat = COAT[a.sp] || FUR;
    put(cx, cy, cz, 0, 0, 0, 0.075, 0.26 + 0.14 * s, STAR, 0, 0.75, 0);
    for (let i = 0, n = (bird ? 7 : 4) + s * 2; i < n; i++) { const v = rr(1.4, 3), w = rr(-1, 1); put(cx + rr(-0.08, 0.08), cy + rr(-0.06, 0.1), cz + rr(-0.08, 0.08), kx * v - kz * w, rr(0.7, 2.1), kz * v + kx * w, rr(0.5, 0.85), rr(0.045, 0.07) * (bird ? 1.3 : 1), coat, bird ? 1.5 : 3.2, 0.9, bird ? 2.6 : 1.6); }
    if (!fy) for (let i = 0, n = 4 + z * 2 + s * 3; i < n; i++) { const v = rr(0.7, 2) * (0.7 + 0.3 * s), w = rr(-0.7, 0.7); put(a.x + rr(-0.28, 0.28), a.y + 0.06, a.z + rr(-0.28, 0.28), kx * v - kz * w, rr(0.25, 0.9), kz * v + kx * w, rr(0.45, 0.8), rr(0.15, 0.23), SOIL, 0.6, 0.45, 0.9); }
    if (arm.chips) for (let i = 0, n = 4 + s * 2; i < n; i++) { const v = rr(0.8, 2.4), w = rr(-1.3, 1.3); put(cx, cy, cz, -kx * v - kz * w, rr(1.2, 2.8), -kz * v + kx * w, rr(0.3, 0.45), rr(0.04, 0.06), CHIP, 9, 1, 0.3); } } catch (e) { }
  // 7 화면: 힘이 간 쪽으로 밀렸다 돌아온다. 가벼운 타격은 거의 없이, 끝내는 한 방은 분명하게
  const m = (CALM ? 0.35 : 1) * (0.85 + 0.075 * z), CAM = Game.CAM, kick = KICK[s] * m;
  try { if (G.Impact) G.Impact.hit({ x: a.x, y: a.y + (z === 2 ? 1 : 0.6), z: a.z, dx: kx, dz: kz, k: kick }); } catch (e) { }
  if (SHAKE[s]) CAM.shake = Math.max(CAM.shake || 0, SHAKE[s] * m); if (PUNCH[s]) CAM.punch = Math.max(CAM.punch || 0, PUNCH[s] * (CALM ? 0.35 : 1)); G.haptic && G.haptic(BUZZ[s]);
  // 8 사냥을 끝내는 한 방: 숨이 느려지고 소리가 조금 먹먹해진다
  if (s === 2) { HF.slow0 = T; try { G.Audio && G.Audio.dull && G.Audio.dull(0.88, 0.95); } catch (e) { } }
  if (HF.log) HF.log.push({ T: +T.toFixed(3), sp: a.sp, w: src.w, s, z, stop: +stop.toFixed(3), kick: +kick.toFixed(2), shake: +(SHAKE[s] * m).toFixed(2), squash: +a.sqA.toFixed(3), push: PUSH[z][s], hop: +a.hopH.toFixed(2), kneel: a.knU > T ? 1 : 0, slow: s === 2 ? 1 : 0, snd: L });
};
/* after combat.js has put the animal into its state: the push, and how long it stays down on its knees */
HF.knock = a => { if (!a.kbV || !a.kb) return; a.kb[0] = a.kbX * a.kbV; a.kb[1] = a.kbZ * a.kbV; if (a.st === 'hurt') a.t = Math.max(a.t || 0, a.knU > HF.T ? a.knU - HF.T + 0.1 : 0.3); };

// =================================================================== 한 장면마다
HF.frame = dt => { HF.dt = dt; HF.T += dt; };
HF.pair = () => HF.on && HF.T < HF.pairU;
HF.heroHeld = () => HF.on && HF.T < HF.heroU;
HF.held = a => HF.on && a.holdU > HF.T;
/* 8 the world's speed: quickly down, a held slow breath, then eased back */
const SLOW_H = 0.6, SLOW_D = 0.86, SLOW = 0.35;
HF.ws = () => { const u = HF.T - HF.slow0; if (!HF.on || u < 0 || u >= SLOW_D || Game.cineOn || Game.mode !== 'play') return 1; if (u < 0.05) return 1 - (1 - SLOW) * (u / 0.05); if (u < SLOW_H) return SLOW; const k = (u - SLOW_H) / (SLOW_D - SLOW_H); return SLOW + (1 - SLOW) * k * k * (3 - 2 * k); };
/* 3 the body's scale (side, up, along) + the hop and its roll; held squashed during the stop, then it springs back */
HF.body = a => { const S = HF.S; S[0] = S[1] = S[2] = 1; S[3] = S[4] = 0; if (a.sqT === undefined) return S; const u0 = HF.T - a.sqT; if (u0 > 0.8 || u0 < 0) return S;
  const u = Math.max(0, u0 - a.sqH), q = u > 0 ? a.sqA * Math.exp(-u * 9) * Math.cos(u * 26) : a.sqA, p = 1 / Math.sqrt(1 - q), e = 1 - q - p;
  S[0] = p + e * a.sqX * a.sqX; S[1] = p + e * a.sqY * a.sqY; S[2] = p + e * a.sqZ * a.sqZ;
  if (a.hopH && u > 0 && u < a.hopD) { const h = Math.sin(PI * u / a.hopD); S[3] = a.hopH * h; S[4] = a.hopR * h; } return S; };
/* 2 the pale flash: two or three pictures at full, gone in about 0.12 s; dimmer at night */
HF.tint = (a, sk) => { if (a.hfT === undefined) return false; const u = HF.T - a.hfT; if (u > 0.17 || u < 0) return false; const k = (u < 0.05 ? 1 : 1 - (u - 0.05) / 0.11) * (a.hfK || 1); if (k <= 0) return false;
  const n = night(), m = 0.72 * k, t = a.flashT || (a.flashT = [1, 1, 1]), e = a.flashE || (a.flashE = [0, 0, 0]); t[0] = t[1] = t[2] = 1 - m * 0.85; e[0] = PALE[0] * m * n + (a.special ? 0.12 : 0); e[1] = PALE[1] * m * n + (a.special ? 0.05 : 0); e[2] = PALE[2] * m * n; sk.tint = t; sk.emis = e; return true; };
/* 4 the push: through the world's colliders, never into water; gives back the pace of the feet that catch up */
HF.push = (a, dt, W) => { const kb = a.kb, v = hyp(kb[0], kb[1]); if (v < 0.06) { kb[0] = kb[1] = 0; return 0; } const dx = kb[0] * dt, dz = kb[1] * dt, wl = W.water ? W.water.level : -99;
  if (W.heightAt(a.x + dx, a.z + dz) > wl + 0.05 || (a.d && a.d.water)) W.move(a, dx, dz, a.d && a.d.big ? 0.8 : 0.4); else { kb[0] = kb[1] = 0; return 0; }
  const f = Math.exp(-dt * DECAY); kb[0] *= f; kb[1] *= f; return (kb[0] * Math.sin(a.face) + kb[1] * Math.cos(a.face) < 0 ? -1 : 1) * Math.min(v, 2.4); };
/* 9 the knees: they give way fast and come up slowly */
HF.ease = (a, dt) => { const g = a.knU > HF.T && a.st !== 'dead' ? 1 : 0, k = a.kn || 0; a.kn = g || k > 0.002 ? k + (g - k) * Math.min(1, dt * (g ? 11 : 3.5)) : 0; };
/* a wounded animal does not run as if nothing happened */
HF.limp = a => a.hp < a.hpMax && a.st !== 'dead' && a.hitAt !== undefined ? clamp((1 - a.hp / (a.hpMax || 1)) * 1.6, 0.3, 1) : 0;
})(window.G);
