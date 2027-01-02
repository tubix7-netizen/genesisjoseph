/* 약속의 길 — hero growth, weapons & armor, wildlife AI, hunting, butchering, projectiles, fishing */
'use strict';
(function (G) {
const { R, Rig, AB, animAnimal, m4, m4trs, m4mul, clamp, lerp, angDiff, GB, rng } = G;
const Game = G.Game, PI = Math.PI;
const C = G.Combat = {};
const sfx = (n, o) => G.Audio && G.Audio.sfx(n, o);

// =================================================================== ITEMS (registered into Game.ITEMS)
Object.assign(Game.ITEMS, {
  meat: { n: '생고기', cat: 'hunt', p: 6, ic: 'meat', c: '#c05a4a' }, roast: { n: '구운 고기', cat: 'food', p: 14, ic: 'meat', c: '#a8582a', stam: 60, hp: 45 },
  hide: { n: '짐승 가죽', cat: 'hunt', p: 9, ic: 'hide', c: '#a07850' }, leather: { n: '무두질한 가죽', cat: 'mat', p: 22, ic: 'hide', c: '#7a5232' },
  bone: { n: '뼈', cat: 'hunt', p: 3, ic: 'bone', c: '#ece4d0' }, horn: { n: '짐승 뿔', cat: 'hunt', p: 12, ic: 'horn', c: '#d8c8a0' },
  tusk: { n: '멧돼지 엄니', cat: 'hunt', p: 16, ic: 'horn', c: '#f0e8d8' }, fang: { n: '늑대 송곳니', cat: 'hunt', p: 10, ic: 'horn', c: '#f4f0e6' },
  claw: { n: '곰 발톱', cat: 'hunt', p: 20, ic: 'horn', c: '#3a3028' }, mane: { n: '사자 갈기', cat: 'hunt', p: 60, ic: 'wool', c: '#c8903a' },
  feather: { n: '깃털', cat: 'hunt', p: 2, ic: 'feather', c: '#c8b8a0' }, sinew: { n: '힘줄', cat: 'mat', p: 5, ic: 'thread', c: '#e0c8a8' },
  arrow: { n: '화살', cat: 'ammo', p: 2, ic: 'arrow', c: '#c8a878' }, herb: { n: '약초', cat: 'food', p: 4, ic: 'herb', c: '#6aa04a', hp: 25 },
  honey: { n: '석청', cat: 'food', p: 18, ic: 'oil', c: '#e8b030', hp: 30, stam: 80 }, flower: { n: '들꽃', cat: 'gift', p: 2, ic: 'flower', c: '#d84a5a' },
  carp: { n: '라베오', cat: 'fish', /* v18.42 the Nile's carp-like fish (true carp came much later) */ p: 7, ic: 'fish', c: '#c8a060' }, barbel: { n: '바벨', cat: 'fish', p: 9, ic: 'fish', c: '#a8a888' }, catfish: { n: '메기', cat: 'fish', p: 15, ic: 'fish', c: '#6a6458' },
  tilapia: { n: '틸라피아', cat: 'fish', p: 10, ic: 'fish', c: '#9aa0a8' }, gfish: { n: '황금 잉어', cat: 'fish', p: 80, ic: 'fish', c: '#f0c040' },
  roastfish: { n: '구운 생선', cat: 'food', p: 12, ic: 'fish', c: '#c88a40', hp: 35, stam: 50 },
  r_gazelleHorn: { n: '은빛 가젤뿔', cat: 'rare', p: 90, ic: 'horn', c: '#e0e8f0', rare: 1 }, r_ibexHorn: { n: '아이벡스 왕뿔', cat: 'rare', p: 110, ic: 'horn', c: '#c8a870', rare: 1 },
  r_wolfFang: { n: '잿빛 늑대 송곳니', cat: 'rare', p: 80, ic: 'horn', c: '#d0d4dc', rare: 1 }, r_boarTusk: { n: '늙은 멧돼지 엄니', cat: 'rare', p: 90, ic: 'horn', c: '#fff4d8', rare: 1 },
  r_bearClaw: { n: '큰곰 앞발톱', cat: 'rare', p: 140, ic: 'horn', c: '#2a2420', rare: 1 }, r_lionBone: { n: '사자의 넓적다리뼈', cat: 'rare', p: 200, ic: 'bone', c: '#fff8e0', rare: 1 },
});

// =================================================================== GEAR
const GEAR = C.GEAR = {
  staff: { n: '목자의 지팡이', kind: 'melee', dmg: 6, rate: 0.54, reach: 2.0, arc: 1.7, prop: 'staff', anim: 'swingStaff', d: '3타를 길게 누른 뒤 놓으면 강하게 내려쳐요' },
  club: { n: '뼈 몽둥이', kind: 'melee', dmg: 12, rate: 0.72, reach: 1.8, arc: 1.5, prop: 'club', anim: 'swing', recipe: { wood: 1, bone: 4 }, d: '묵직한 한 방' },
  knife: { n: '구리 칼', kind: 'melee', dmg: 9, rate: 0.36, reach: 1.45, arc: 1.3, prop: 'knife', anim: 'thrust', crit: 0.08, butcher: 1, d: '빠르고, 도축할 때 가죽을 하나 더 얻어요' },
  spear: { n: '사냥 창', kind: 'melee', dmg: 15, rate: 0.7, reach: 2.7, arc: 0.9, prop: 'spear', anim: 'thrust', recipe: { wood: 2, stone: 2, sinew: 1 }, d: '멀리서 찌르는 긴 창' },
  sling: { n: '물매', kind: 'ranged', dmg: 8, rate: 0.9, range: 18, ammo: 'stone', prop: 'sling', anim: 'sling', recipe: { thread: 1, hide: 1 }, d: '양 떼를 지키는 목동의 물매예요. 두 가닥 끈 사이에 작은 가죽 주머니가 달려 있어요.' },
  bow: { n: '사냥 활', kind: 'ranged', dmg: 13, rate: 0.85, range: 27, ammo: 'arrow', prop: 'bow', anim: 'shoot', recipe: { wood: 2, sinew: 2, thread: 1 }, d: '화살을 쏴요 (화살 소모) · 에서의 무기 (창 27:3)' },
  fangKnife: { n: '늑대 송곳니 단검', kind: 'melee', dmg: 17, rate: 0.36, reach: 1.5, arc: 1.4, prop: 'knife', anim: 'thrust', crit: 0.2, butcher: 1, recipe: { r_wolfFang: 1, bone: 2, leather: 1 }, rareW: 1, d: '치명타가 잘 터지는 단검' },
  ibexSpear: { n: '아이벡스 뿔창', kind: 'melee', dmg: 25, rate: 0.68, reach: 2.9, arc: 1.0, prop: 'spear', anim: 'thrust', recipe: { r_ibexHorn: 1, wood: 2, sinew: 2 }, rareW: 1, d: '산양의 왕뿔을 끝에 단 창' },
  tuskClub: { n: '엄니 박힌 몽둥이', kind: 'melee', dmg: 22, rate: 0.75, reach: 1.9, arc: 1.6, prop: 'club', anim: 'swing', recipe: { r_boarTusk: 1, wood: 1, bone: 3 }, rareW: 1, d: '늙은 멧돼지의 엄니를 박았어요' },
  lionClub: { n: '사자 뼈 몽둥이', kind: 'melee', dmg: 32, rate: 0.78, reach: 2.0, arc: 1.7, prop: 'club', anim: 'swing', recipe: { r_lionBone: 1, wood: 1, leather: 1 }, rareW: 1, d: '덤불의 사자를 이긴 증표' },
  hornBow: { n: '은빛 뿔활', kind: 'ranged', dmg: 21, rate: 0.75, range: 31, ammo: 'arrow', prop: 'bow', anim: 'shoot', recipe: { r_gazelleHorn: 1, sinew: 3, wood: 1 }, rareW: 1, d: '가젤뿔로 만든 강한 활' },
  vest: { n: '가죽 조끼', kind: 'armor', def: 3, recipe: { leather: 2, thread: 2 }, mantle: 0x7a5232, d: '받는 피해 감소' },
  bearCoat: { n: '곰 가죽 겉옷', kind: 'armor', def: 7, recipe: { r_bearClaw: 1, leather: 3 }, mantle: 0x4a3426, rareW: 1, d: '두껍고 따뜻한 겉옷' },
  maneCloak: { n: '사자 갈기 망토', kind: 'armor', def: 11, recipe: { mane: 1, leather: 2, thread: 2 }, mantle: 0xc8903a, rareW: 1, d: '용맹의 망토' },
};
const SKILL = C.SKILL = {
  str: { n: '힘', d: '근접 무기 피해 +12%' }, aim: { n: '물매·활 솜씨', d: '원거리 피해 +12%, 사거리 +2m' },
  agi: { n: '몸놀림', d: '구르기 기력 −15%, 무적 시간 +' }, guard: { n: '담대함', d: '받는 피해 −6%' }, eye: { n: '짐승을 읽는 눈', d: '치명타 +4%, 희귀 전리품 확률 +' },
};
C.newHero = () => ({ lvl: 1, xp: 0, hpMax: 100, hp: 100, stamMax: 140, ip: 0, insight: 0, sk: { str: 0, aim: 0, agi: 0, guard: 0, eye: 0 }, weapon: null, ranged: null, armor: null, mode: 'melee', gear: {}, kills: {}, fish: {} });
C.hero = () => Game.S().hero;
C.owns = k => !!C.hero().gear[k];
C.lv = k => (C.hero().gear[k] || { lv: 0 }).lv;
C.giveGear = function (k, quiet) {
  const h = C.hero(); if (h.gear[k]) return; h.gear[k] = { lv: 0 }; const g = GEAR[k];
  if (g.kind === 'melee' && (!h.weapon || GEAR[h.weapon].dmg < g.dmg)) h.weapon = k;
  if (g.kind === 'ranged' && (!h.ranged || GEAR[h.ranged].dmg < g.dmg)) h.ranged = k;
  if (g.kind === 'armor' && (!h.armor || GEAR[h.armor].def < g.def)) { h.armor = k; Game.refreshLook && Game.refreshLook(); }
  if (!quiet) { G.UI.toast(`얻었어요 · ${g.n}`); sfx('craft'); } G.UI.hud();
};
C.upCost = k => { const lv = C.lv(k), g = GEAR[k]; const base = g.kind === 'armor' ? { leather: 1 + lv, thread: 1 + lv } : g.kind === 'ranged' ? { sinew: 1 + lv, bone: 1 + lv } : { bone: 2 + lv * 2, sinew: lv };
  if (lv >= 2) base.hide = lv; if (lv >= 3 && g.rareW) base.horn = lv - 1; for (const x in base) if (!base[x]) delete base[x]; return { items: base, silver: 8 * (lv + 1) * (lv + 1) }; };
C.upgrade = function (k) {
  const lv = C.lv(k); if (lv >= 5) { G.UI.toast('이미 최고 단계예요'); return false; } const c = C.upCost(k), S = Game.S();
  if (S.silver < c.silver) { G.UI.toast('은이 부족해요'); return false; } for (const x in c.items) if (!Game.have(x, c.items[x])) { G.UI.toast(`${Game.ITEMS[x].n}이(가) 부족해요`); return false; }
  for (const x in c.items) Game.take(x, c.items[x]); Game.silver(-c.silver); C.hero().gear[k].lv = lv + 1; sfx('levelup'); G.UI.toast(`${GEAR[k].n} +${lv + 1} 강화 성공!`); Game.stat('upgraded'); Game.checkStep(); return true;
};
C.craftGear = function (k) {
  const g = GEAR[k]; if (C.owns(k)) return false; for (const x in g.recipe) if (!Game.have(x, g.recipe[x])) { G.UI.toast(`${Game.ITEMS[x].n}이(가) 부족해요`); return false; }
  for (const x in g.recipe) Game.take(x, g.recipe[x]); C.giveGear(k); Game.stat('gearMade'); Game.checkStep(); return true;
};
C.wdmg = k => { const g = GEAR[k]; return g.dmg * (1 + 0.15 * C.lv(k)); };
C.def = () => { const h = C.hero(); return h.armor ? GEAR[h.armor].def + C.lv(h.armor) : 0; };

// =================================================================== GROWTH
Game.addXP = function (n) {
  const S = Game.S(); if (!S || !S.hero) return; const h = S.hero; h.xp += n;
  const need = 40 + h.lvl * 25;
  if (h.xp >= need) { h.xp -= need; h.lvl++; h.hpMax += 8; h.stamMax += 5; h.hp = h.hpMax; Game.P.stam = h.stamMax; sfx('levelup'); G.UI.toast(`몸이 단단해졌어요 · 체력 Lv ${h.lvl} (최대 체력 ${h.hpMax})`); G.UI.hud(); }
};
Game.insight = function (n, why, quiet=false) {
  const S = Game.S(); if (!S || !S.hero || !n) return; S.hero.ip += n; S.hero.insight += n; sfx('insight');
  if (!quiet) G.UI.toast(`깨달음 +${n}${why ? ' · ' + why : ''}` +
    (G.UI.firstLesson('findInsight') ? ' · 메뉴 → 기록 → 배움' : ''));
  G.UI.hud();
};
C.learn = function (k) { const h = C.hero(); if (h.ip < 1 || h.sk[k] >= 5) return false; h.ip--; h.sk[k]++; sfx('insight'); G.UI.hud(); return true; };
C.heal = function (n) { const h = C.hero(); h.hp = Math.min(h.hpMax, h.hp + n); G.UI.hud(); };

// =================================================================== WILDLIFE
const WILD = C.WILD = {
  hare: { n: '들토끼', hp: 8, speed: 7.5, flee: 9, beh: 'flee', loot: { meat: 1, hide: [0, 1], bone: 1 }, xp: 3, sz: 1, snd: null },
  partridge: { n: '자고새', hp: 5, speed: 3, flee: 7, beh: 'fly', loot: { meat: 1, feather: [2, 3] }, xp: 2, snd: 'flap' },
  gazelle: { n: '가젤', hp: 18, speed: 9.5, flee: 15, beh: 'flee', loot: { meat: 2, hide: 1, horn: [0, 1], bone: 1 }, rare: ['r_gazelleHorn', 0.07], xp: 6 },
  deer: { n: '노루', hp: 26, speed: 9, flee: 14, beh: 'flee', loot: { meat: 3, hide: 1, horn: 1, sinew: 1, bone: 1 }, xp: 8 },
  ibex: { n: '아이벡스', hp: 34, speed: 6.5, flee: 10, beh: 'defend', dmg: 10, loot: { meat: 2, hide: 1, horn: 2, sinew: 1, bone: 1 }, rare: ['r_ibexHorn', 0.1], xp: 10, snd: 'goat' },
  boar: { n: '멧돼지', hp: 48, speed: 6.6, aggro: 9, beh: 'charge', dmg: 14, loot: { meat: 4, hide: 1, tusk: 1, sinew: 1, bone: 1 }, rare: ['r_boarTusk', 0.1], xp: 14, snd: 'grunt' },
  wolf: { n: '늑대', hp: 36, speed: 7.6, aggro: 16, beh: 'hunt', dmg: 9, loot: { hide: 1, fang: 1, bone: 1 }, rare: ['r_wolfFang', 0.1], xp: 12, snd: 'growl' },
  bear: { n: '곰', hp: 130, speed: 5.8, aggro: 12, beh: 'charge', dmg: 22, loot: { meat: 6, hide: 2, claw: 2, bone: 2, sinew: 2 }, rare: ['r_bearClaw', 0.35], xp: 40, snd: 'roar', big: 1 },
  lion: { n: '사자', hp: 170, speed: 8.2, aggro: 18, beh: 'hunt', dmg: 26, loot: { hide: 2, bone: 3, mane: 1, sinew: 2 }, rare: ['r_lionBone', 0.5], xp: 60, snd: 'roar', big: 1 },
};
const ENT = () => Game.ENT;
let tgt = null, tgtT = 0; C.target = () => tgt;
// A cave occupies a second height layer over the surface. Keep the
// animals outside in place, including named and tracked animals.
const outsideWild=()=>ENT().wild||(ENT().wild=[]), noWild=[];
C.wild = () => Game.inCave() ? noWild : outsideWild();
C.spawn = function (sp, x, z, o) {
  const d = WILD[sp], W = Game.W(); o = o || {};
  const a = { sp, d, x, z, y: W.heightAt(x, z), face: Math.random() * 6.28, hp: Math.round(d.hp * (o.hpMul || 1)), hpMax: Math.round(d.hp * (o.hpMul || 1)), st: 'idle', t: Math.random() * 3, tx: x, tz: z, rig: new Rig(AB[sp] || AB.gazelle), mesh: Game.animalMesh(sp, o.pattern || 'plain'), phase: 0, zone: o.zone, home: [x, z], spawn: [x, z], flash: 0, kb: [0, 0], vy: 0, fy: 0, special: o.special, name: o.name || d.n, scale: o.scale || 1, id: 'w' + Math.random().toString(36).slice(2, 8) };
  outsideWild().push(a); return a;
};
function canSee(a) { const P = Game.P; return Math.hypot(a.x - P.x, a.z - P.z); }
/* awareness 0..1.6: animals HEAR the hero's footsteps (the noise radius from vitals.js: speed, ground, crouch, landing)
   and SEE him in front of them (less while grazing, much less while he crouches and keeps still). Past 0.35 they freeze
   and stare; at 1 prey bolts and predators commit. Awareness fades slowly when nothing happens. */
C.sense = function (a, dist, dt, night) {
  const P = Game.P, d = a.d, V = G.Vitals, noise = V ? V.noise : 3 + P.spd * 3; let gain = 0;
  const sightR = (d.sight || (d.beh === 'fly' ? 13 : d.big ? 30 : 24)) * (night ? 0.5 : 1);
  const H=G.Habitat;
  H.listen(a,dist,dt,sightR*1.2);
  const weather=G.Weather?.cur,quiet=weather?.rain||0;
  const heard=noise*(a.blind?.48:1)*(1-.217*quiet);
  if(dist<heard)gain+=(1.6*(1-dist/heard)+.4)*(a.blind?.68:1);
  const visible=sightR*(1-.225*quiet-.266*(weather?.fog||0)-.261*(weather?.dust||0));
  if (!a.blind && dist < visible && !P.ride) { const fx = Math.sin(a.face), fz = Math.cos(a.face), dot = ((P.x - a.x) * fx + (P.z - a.z) * fz) / (dist || 1);
    const cone = dot > -0.2 ? 0.5 + 0.5 * dot : 0.12, still = P.spd > 0.4 ? 1.4 : 0.5, grazing = a.st === 'idle' && (a.alert || 0) < 0.25 ? 0.55 : 1;
    gain += (P.crouch ? 0.35 : 1) * still * cone * grazing * (1 - dist / visible) * 1.4; }
  else if (!a.blind && P.ride && dist < visible * 1.2) gain += 1.2 * (1 - dist / (visible * 1.2));
  if (dist < 2.6 && !a.blind) gain += 2.5; else if (dist < 4.5 && P.spd > 0.4) gain += 0.5; // close enough to feel the ground move
  H.notice(a,gain);
  const before = a.alert || 0; a.alert = clamp(before + gain * dt - dt * 0.16, 0, 1.6);
  if (before < 0.35 && a.alert >= 0.35 && (d.beh === 'flee' || d.beh === 'defend') && dist < 40) { a.ears = 1; }
  return a.alert;
};
// Attention travels through the herd in game time, even in slow motion.
C.panic=a=>G.Habitat.warn(a,true);
C.update = function (dt, t) {
  const S = Game.S(), P = Game.P, W = Game.W(), EP = Game.EP(); if (!S || !S.hero) return;
  const HF = G.HitFeel && G.HitFeel.on ? G.HitFeel : null; /* the feel of a hit: js/hitfeel.js */
  if (P.staffGuard) {
    if (!C.canGuard()) C.endGuard();
    else {
      P.staffGuard.age += dt;
      P.staffGuard.recoil = Math.max(0, P.staffGuard.recoil - dt * 4);
    }
  }
  const h = S.hero, list = C.wild(), hour = S.time % 24, night = hour < 5.2 || hour > 20.2;
  // spawning in zones
  C.spT = (C.spT || 0) - dt;
  if (C.spT <= 0 && EP.wildZones && !Game.inCave()) { C.spT = 1.2;
    for (const z of EP.wildZones) { if (z.on && !z.on(S, Game)) continue; const dz = Math.hypot(z.x - P.x, z.z - P.z); if (dz > z.r + 70) continue;
      const cnt = list.filter(a => a.zone === z.id && a.st !== 'gone').length; const max = (night && z.nightMax !== undefined) ? z.nightMax : z.max;
      if (cnt >= Math.max(1, Math.round(max * (G.Eco && G.Eco.pop ? G.Eco.pop(z.id) : 1)))) continue;
      const pool = z.sp.filter(e => !e[2] || (e[2] === 'night' ? night : !night)); if (!pool.length) continue;
      let tot = 0; for (const e of pool) tot += e[1]; let r = Math.random() * tot, pick = pool[0][0]; for (const e of pool) { r -= e[1]; if (r <= 0) { pick = e[0]; break; } }
      for (let k = 0; k < 6; k++) { const ang = Math.random() * 6.28, rr = Math.sqrt(Math.random()) * z.r, x = z.x + Math.cos(ang) * rr, zz = z.z + Math.sin(ang) * rr;
        if (Math.hypot(x - P.x, zz - P.z) < 28) continue; if (!WILD[pick]?.water && W.heightAt(x, zz) < (W.water ? W.water.level + 0.1 : -99)) continue; if (EP.wildOk && !EP.wildOk(x, zz)) continue;
        const pack = pick === 'wolf' ? 1 + Math.floor(Math.random() * 2) : C.HERD && C.HERD[pick] ? 1 + Math.floor(Math.random() * C.HERD[pick]) : 1; let ld = null; for (let p = 0; p < pack; p++) { const b = C.spawn(pick, x + (p ? Math.cos(p * 2.4) * (1.6 + p * 0.7) : 0), zz + (p ? Math.sin(p * 2.4) * (1.6 + p * 0.7) : 0), { zone: z.id }); if (!ld) ld = b; else b.e = { hun: 0.3, scan: p, m: null, t: 0, stm: 1, cd: 0, lead: ld, ox: b.x - ld.x, oz: b.z - ld.z }; } break; } } }
  // AI
  const dodging = P.dodgeT > 0; let MM = null;
  for (let i = list.length - 1; i >= 0; i--) {
    const a = list[i], d = a.d; const dist = Math.hypot(a.x - P.x, a.z - P.z);
    if (a.st === 'gone') { list.splice(i, 1); if (tgt === a) tgt = null; continue; }
    if (dist > 140 && !a.special) { list.splice(i, 1); if (tgt === a) tgt = null; continue; }
    a.near = dist < 80; if (!a.near) continue;
    if (HF && a.holdU > HF.T && a.M) { /* hit stop: the struck body holds, squashed, while the world goes on */ a.hl = (a.hl || 0) + HF.dt; const q = HF.body(a); a.rig.update(m4trs(a.M, a.x, a.y + a.fy + q[3], a.z, a.face, 0, q[4], a.scale * q[0], a.scale * q[1], a.scale * q[2])); continue; }
    a.flash = Math.max(0, a.flash - dt * 4); a.t -= dt;
    let speed = 0, wantFace = a.face;
    if (a.st === 'dead') { a.deadT = (a.deadT || 0) + dt; if (HF && a.deadT < 0.7 && a.kbV) HF.push(a, dt, W); /* the last blow carries the body a little */ if (a.deadT > 240 && !a.special) a.st = 'gone'; }
    else if (a.scenePace!==undefined) {
      speed=a.scenePace;
      if(a.caution>0&&!G.UI.busy()&&!Game.cineOn){
        if(a.hp<a.hpMax||a.st!=='alert'||(a.caution-=dt)<=0)delete a.scenePace;
        else W.move(a,Math.sin(a.face)*speed*dt,Math.cos(a.face)*speed*dt,.38);
      }
    }
    else if (G.Struggle?.owns(a)) { speed=0; }
    else {
      const al = C.sense(a, dist, dt, night), fleeD = (d.flee || 0);
      const hostile = d.beh === 'charge' || d.beh === 'hunt';
      if (P.downed) a.angry = false; // v16.9 a fallen hero is left alone: the hunt is over
      let aggro = hostile && !P.downed && (!a.blind || a.angry) && (a.angry || (al >= 1 && dist < (d.aggro || 0) * 1.6) || dist < (d.aggro || 0) * 0.45 * (night && d.beh === 'hunt' ? 1.4 : 1));
      if (hostile && a.hp < a.hpMax * 0.22 && d.beh === 'hunt' && !d.big) { a.st = 'flee'; aggro = false; }
      if (C.busy || Game.cineOn || Game.mode !== 'play' || G.UI.busy() || Game.P.downed) aggro = false;
      if (aggro && G.Chem && G.Chem.scared && G.Chem.scared(a)) { aggro = false; a.angry = false; if (a.st !== 'flee') { a.st = 'flee'; a.t = 3 + Math.random() * 2; } } // v17.9 P5: beasts keep away from fire and from a lit torch
      let BK = 0, moved = 0; const MF = G.Maul; if (a.st === 'windup' || a.st === 'attack' || a.st === 'recover') { if (MF) { const o = MF.step(a, dist, dt, aggro); speed = o.speed; wantFace = o.face; BK = o.back; moved = o.moved; o.moved = 0; } else a.st = 'chase'; } /* v51 every beast has its own blows: js/maul.js */
      else if (a.st === 'stun') { speed = 0; if (!(G.Stalk && G.Stalk.prey(a)) && (a.starT = (a.starT || 0) - dt) <= 0) { a.starT = 0.35; G.FX.burst(a.x + Math.sin(t * 5) * 0.3, a.y + (a.d.big ? 1.8 : 1.0), a.z + Math.cos(t * 5) * 0.3, 2, { c: [1, 0.95, 0.5], sp: 0.2, up: 0.4, g: 0, life: 0.6, size: 0.07 }); } if (a.t <= 0) { a.st = hostile || d.beh === 'defend' ? 'chase' : 'flee'; a.angry = hostile; } }
      else if (a.st === 'hurt') { if (HF) { speed = HF.push(a, dt, W); moved = 1; /* pushed along the blow through the world's colliders; the feet catch up */ } else { a.x += a.kb[0] * dt; a.z += a.kb[1] * dt; a.kb[0] *= 0.85; a.kb[1] *= 0.85; } if (a.t <= 0) a.st = hostile || d.beh === 'defend' ? 'chase' : 'flee'; }
      else if (!aggro && a.st !== 'flee' && (al < 1 || (a.e && a.e.by)) && dist > 1.8 && C.mind && (MM = C.mind(a, dt, t, dist, night, list))) { speed = MM.sp; wantFace = MM.f; if (a.st === 'dead') continue; } /* v31 the food chain (eco.js) */
      else if (aggro && hostile && a.river?.hidden>.2) { a.st="chase"; wantFace=Math.atan2(P.x-a.x,P.z-a.z); }
      else if (aggro && hostile) { a.st = 'chase'; const o = MF.chase(a, dist, dt); speed = o.speed; wantFace = o.face; BK = o.back;
        if (!a.roared && d.snd) { a.roared = 1; sfx(d.snd, { x: a.x, z: a.z }); } }
      else if (d.beh === 'defend' && (a.angry || (!a.blind&&dist < 3.2)) && dist < 6) { wantFace = Math.atan2(P.x - a.x, P.z - a.z); { const o = MF.chase(a, dist, dt); speed = o.speed; wantFace = o.face; BK = o.back; } a.angry = a.angry && dist < 10; }
      else if ((d.beh === 'flee' || d.beh === 'fly' || d.beh === 'defend' || (hostile && a.st === 'flee')) && (al >= 1 || a.st === 'flee' || dist < 1.8)) { /* v18.34 wolves and lions really back off from fire */
        if (a.st !== 'flee') { a.st = 'flee'; a.t = 4 + Math.random() * 2; C.panic(a); if (d.beh === 'fly') { a.fly = 1; sfx('flap', { x: a.x, z: a.z }); } else sfx(d.snd || 'hoof', { x: a.x, z: a.z, vol: 0.5, pitch: 1.3 }); }
        wantFace = Math.atan2(a.x - P.x, a.z - P.z) + Math.sin(t * 2 + a.home[0]) * 0.4; speed = d.speed * (a.lame === undefined ? 1 : a.lame); /* v42 js/stalk.js */ if (a.t <= 0 && dist > Math.max(fleeD * 2.2, 30)) { a.st = 'idle'; a.fly = 0; a.alert = 0.55; a.home = [a.x, a.z]; } }
      else if (al > 0.35 && !hostile) { // heard or glimpsed something: freeze, head up, stare toward the sound; one more step and it bolts
        if (a.st !== 'alert') { a.st = 'alert'; a.t = 0; a.freeze=.246; }
        a.freeze=Math.max(0,(a.freeze||0)-dt);
        wantFace=a.freeze?a.face:G.Habitat.face(a);speed=0; }
      else { // graze / wander
        if (a.st !== 'wander' && a.st !== 'idle') a.st = 'idle';
        if (a.st === 'idle' && a.t <= 0) { a.st = 'wander'; const ang = Math.random() * 6.28, rr = 4 + Math.random() * 10; a.tx = a.home[0] + Math.cos(ang) * rr; a.tz = a.home[1] + Math.sin(ang) * rr; a.t = 8; }
        if (a.st === 'wander') { const dx = a.tx - a.x, dz = a.tz - a.z, dd = Math.hypot(dx, dz); if (dd < 0.5 || a.t <= 0) { a.st = 'idle'; a.t = 2 + Math.random() * 5; } else { wantFace = Math.atan2(dx, dz); speed = d.speed * 0.18; } } }
      wantFace=G.Habitat.steer(a,dt,speed,wantFace,list);
      const turn=angDiff(a.face,wantFace);
      const fleeing=a.st==='flee'||a.em==='prey'||a.em==='rush'||a.em==='scare';
      const da=turn*(-Math.expm1(-dt*(fleeing?7.36:a.st==='alert'?2.657:4.25)));
      a.face+=da;
      a.pivot=a.st==='alert'?clamp(da/Math.max(.008,dt),-2.4,2.4):0;
      speed=G.Habitat.stride(a,speed,turn,dt);
      if(a.river?.deep){
        const w=a.river;
        speed*=1-w.deep*(a.sp==='hippo'?.418+.209*w.air:.16);
      }
      if (speed && !moved) { const nx = a.x + Math.sin(a.face) * speed * dt, nz = a.z + Math.cos(a.face) * speed * dt; const wl = W.water ? W.water.level : -99;
        if (W.heightAt(nx, nz) > wl + 0.05 || a.fly || (d.water && W.heightAt(nx, nz) > wl - 3.5)) { W.move(a, nx - a.x, nz - a.z, d.big ? 0.8 : 0.4); } else {a.avoidT=0; a.face+=(a.bypass||1)*5.068*dt;} }
      const hlim = W.half - 8; a.x = clamp(a.x, -hlim, hlim); a.z = clamp(a.z, -hlim, hlim);
    }
    a.y = W.heightAt(a.x, a.z);
    if(d.water)G.RiverLife.level(a,W.water,t,dt);
    a.fy = lerp(a.fy, a.fly ? (a.fh || 3.2) + Math.sin(t * 3 + a.home[1]) * 0.5 : 0, Math.min(1, dt * (a.fh ? 1.1 : 3)));
    a.back = a.st !== 'dead' && speed < 0; if (speed < 0) speed = -speed; if (a.mv && !/^(windup|attack|recover)$/.test(a.st)) a.mv = null; a.hitK = Math.max(0, (a.hitK || 0) - dt * 3.2); if (HF) HF.ease(a, dt); a.speed = speed; a.phase += speed * dt * (a.sp === 'hare' ? 5 : 3.2);
    if(a.snarl>0)a.snarl=Math.max(0,a.snarl-dt);
    animAnimal(a.rig, { speed, snarl:a.snarl, river:a.river, phase: a.phase, headYaw:G.Habitat.look(a,t,dt),pivot:a.pivot,
      earTurn: a.listenT>0 ? clamp(angDiff(a.face,G.Habitat.face(a)),-1.1,1.1) : 0, gallop: speed > 3, graze: a.river?.deep>.18 ? false : a.st === 'eco' ? !speed && (a.em === 'feed' || a.em === 'drink') : a.st === 'idle' && !a.watch && (a.alert || 0) < 0.25 && Math.sin(t * 0.5 + a.home[0]) > 0, lie: !a.river?.deep && a.st === 'eco' && a.em === 'rest', alert: a.st === 'alert' || a.watch&&a.st==='idle' || (a.st === 'eco' && a.em === 'stalk'), glide: a.glide && a.fly, dead: a.st === 'dead', grip:G.Struggle?.owns(a)?G.Struggle.current:null, mv: a.mv, back: a.back, hit: a.hitK, hitS: a.hitS, kneel: a.kn || 0, limp: HF ? HF.limp(a) : 0, fly: a.fly, seed: a.home[0] }, HF ? t - HF.lag - (a.hl || 0) : t /* the body's own clock: it holds in a hit stop and slows with the world */);
    if(a.scenePace===undefined&&!G.Struggle?.owns(a))G.Habitat.contact(a,dist,dt);
    if (HF && a.sqT !== undefined) { const q = HF.body(a); a.rig.update(m4trs(a.M || (a.M = m4()), a.x, a.y + a.fy + q[3], a.z, a.face, 0, q[4], a.scale * q[0], a.scale * q[1], a.scale * q[2])); } /* squash and stretch, the hop of a small animal */
    else a.rig.update(m4trs(a.M || (a.M = m4()), a.x, a.y + a.fy, a.z, a.face, 0, 0, a.scale, a.scale, a.scale));
  }
  // target selection
  tgtT -= dt; if (tgtT <= 0) { tgtT = 0.2; tgt = C.pickTarget(); }
  if (tgt && (tgt.st === 'dead' || tgt.st === 'gone')) tgt = null;
  // combat state for music / UI
  const threat = !!G.Struggle?.current || list.some(a => a.st !== 'dead' && (a.st === 'chase' || a.st === 'windup' || a.st === 'attack' || a.st === 'recover') && Math.hypot(a.x - P.x, a.z - P.z) < 22);
  C.inCombat = threat; C.calmT = threat ? 0 : (C.calmT || 0) + dt;
  // player regen out of combat
  if (!threat && !(G.Climate && (G.Climate.cold || (G.Climate.heat || 0) > 70)) /* v18.58 no mending while heat-struck */ && h.hp < h.hpMax && (C.lastHurt || 0) + 6 < t) { h.hp = Math.min(h.hpMax, h.hp + dt * 1.2); C.hpDirty = 1; }
  C.tAll = t;
  updateAttack(HF && HF.heroHeld() ? dt * 0.02 : dt); if (G.Swift) G.Swift.tick(dt);
  updateProjectiles(dt);
  if (C.fish) fishUpdate(dt, t); if (G.Angler) G.Angler.after(dt);
};
C.pickTarget = function () {
  const P = Game.P, CAM = Game.CAM, h = C.hero(); const g = GEAR[h.mode === 'ranged' && h.ranged ? h.ranged : h.weapon || 'staff'];
  const range = g ? (g.kind === 'ranged' ? g.range + h.sk.aim * 2 : 9) : 9; const fx = -Math.sin(CAM.yaw), fz = -Math.cos(CAM.yaw);
  let best = null, bs = 1e9;
  for (const a of C.wild()) { if (a.st === 'dead' || a.st === 'gone' || !a.near) continue; const dx = a.x - P.x, dz = a.z - P.z, d = Math.hypot(dx, dz); if (d > range + 2) continue;
    const dot = (dx * fx + dz * fz) / (d || 1); if (dot < 0.2 && d > 3.5) continue; const hostile = a.st === 'chase' || a.st === 'windup' || a.st === 'attack';
    const s = d * (1.6 - dot) * (hostile ? 0.5 : 1); if (s < bs) { bs = s; best = a; } }
  return best;
};

// =================================================================== PLAYER COMBAT
const COMBO_WINDOW = 0.8, STAFF_CHARGE_TIME = 0.85, STAFF_BRACE = 0.29;
function canWindStaff(P) {
  return Game.mode === 'play' && !Game.cineOn && !(G.Cine && G.Cine.on) && !G.UI.busy() && !P.act && !P.downed && !P.climb && !P.swim && !P.ride && !P.lock && !P.magnet && P.grounded;
}
C.canGuard = function () {
  const P = Game.P;
  return canWindStaff(P) && C.armedK() === 'staff' && !P.carry && !P.crouch &&
    !P.sleeping && !P.sit && !P.kneel && !(P.dodgeT > 0) && !(G.Phys && G.Phys.held);
};
C.beginGuard = function () {
  const P = Game.P;
  if (P.staffGuard || !C.canGuard() || (P.atk && !P.atk.charging) || P.stam < 4) return false;
  if (P.atk?.charging) C.releaseAttack(true);
  if (G.Acts) G.Acts.stop();
  P.sprint = false;
  P.staffGuard = { age: 0, recoil: 0 };
  return true;
};
C.endGuard = () => { Game.P.staffGuard = null; };
function guardHit(P, src) {
  const guard = P.staffGuard;
  if (!guard || !C.canGuard() || src?.st !== 'attack') return 0;
  const dx = src.x - P.x, dz = src.z - P.z;
  const facing = (dx * Math.sin(P.face) + dz * Math.cos(P.face)) / (Math.hypot(dx, dz) || 1);
  if (facing < 0.25) return 0;
  const timed = guard.age < 0.31 && guard.recoil === 0;
  const cost = timed ? 4 : 12;
  if (P.stam < cost) {
    C.endGuard();
    G.UI.toast('막을 기력이 모자라요');
    return 0;
  }
  P.stam -= cost;
  P.stamT = 0;
  guard.recoil = 1;
  if (timed) {
    stun(src, src.d.big ? 0.9 : 1.25);
    C.hitStop = 0.055;
  } else sfx('thud', { pitch: 0.9, vol: 0.8 });
  Game.CAM.shake = Math.max(Game.CAM.shake || 0, timed ? 0.4 : 0.24);
  Game.haptic && Game.haptic(timed ? 'hit' : 'thud');
  G.UI.dmg && G.UI.dmg(P.x, P.y + 1.85, P.z, timed ? '받아치기' : '막기', 'guard');
  G.UI.hud();
  return timed ? 2 : 1;
}
function nextCombo(P, k) {
  const last = P.lastAtk;
  return last && last.k === k && (C.tAll || 0) - last.end < COMBO_WINDOW ? (last.combo + 1) % 3 : 0;
}
function canQueue(atk) {
  return atk.g.kind === 'melee' && atk.combo < 2 && atk.t >= atk.dur * (atk.k === 'staff' ? 0.32 : 0.4);
}
function playSwing(atk) {
  const { g, fin, combo } = atk; if (g.ammo === 'stone' && G.Marksman) return; /* v51 js/marksman.js times it to the arm */
  sfx(g.kind === 'ranged' ? (g.ammo === 'stone' ? 'sling' : 'bow') : 'swing', { pitch: (0.9 + Math.random() * 0.2) * (fin ? 0.8 : 1 + combo * 0.08) });
}
function updateAttack(dt) {
  const P = Game.P, atk = P.atk;
  if (!atk) { P.atkQ = false; return; }
  if (atk.charging) {
    if (!canWindStaff(P) || C.armedK() !== 'staff') { C.releaseAttack(true); return; }
    atk.t = Math.min(atk.t + dt, atk.dur * STAFF_BRACE);
    atk.charge = Math.min(1, atk.charge + dt / STAFF_CHARGE_TIME);
    return;
  }
  atk.t += dt; if (G.Swift) { if (atk.hush && atk.t >= atk.hit - 0.075) { atk.hush = false; playSwing(atk); } }
  if (!atk.fired && atk.t >= atk.hit) { atk.fired = true; fireAttack(atk); }
  /* v32 blows run into one another: a queued one starts out of the follow-through; a pushed stick ends the recovery */
  const over = P.atkQ && atk.t >= atk.dur * 0.64 || atk.fired && atk.t >= atk.dur * 0.76 && Math.hypot(Game.INPUT.mx, Game.INPUT.my) > 0.4;
  if (atk.t < atk.dur && !over) return;
  P.lastAtk = { k: atk.k, combo: atk.combo || 0, end: C.tAll };
  P.atk = null;
  const queued = P.atkQ;
  P.atkQ = false;
  if (P.dodgeQ) { P.dodgeQ = 0; C.dodge(); }
  else if (queued) C.attack(queued === 'held');
}
C.releaseAttack = function (cancel = false) {
  const P = Game.P, atk = P.atk;
  if (P.atkQ === 'held') P.atkQ = cancel ? false : 'tap';
  if (!atk || !atk.charging) return;
  if (cancel || !canWindStaff(P) || C.armedK() !== 'staff') { P.atk = P.lastAtk = null; P.dodgeQ = 0; return; }
  atk.charging = false;
  atk.power = clamp((atk.charge - 0.12) / 0.88, 0, 1);
  playSwing(atk);
};
C.staffComboReady = function () {
  const P = Game.P, atk = P.atk;
  return !P.staffGuard && canWindStaff(P) && C.armedK() === 'staff' && (atk ? atk.k === 'staff' && atk.combo === 1 && canQueue(atk) && !P.atkQ : nextCombo(P, 'staff') === 2);
};
/* 바라보는 쪽(양옆 70도 안) 손 닿을 만한 곳에서 가장 가까운 짐승. 도망가는 중이거나 나는 새는 쫓아 돌지 않아요 */
function nearFoe(P, r) { let b = null, bs = 1e9; for (const a of C.wild()) { if (a.st === 'dead' || a.st === 'gone' || !a.near || (a.fy || 0) > 1 || a.snr) continue; const dx = a.x - P.x, dz = a.z - P.z, d = Math.hypot(dx, dz) - (a.d.big ? 0.6 : 0.2); if (d > r) continue; let f = Math.atan2(dx, dz) - P.face; f = Math.abs(Math.atan2(Math.sin(f), Math.cos(f))); if (f > 1.25) continue; const s = d + f * 0.9; if (s < bs) { bs = s; b = a; } } return b; }
C.attack = function (held = false) {
  const P = Game.P, S = Game.S();
  if (!S || !S.hero || Game.mode !== 'play' || Game.cineOn || (G.Cine && G.Cine.on) || G.UI.busy() || P.act || P.downed || P.knock || P.climb || P.swim) return;
  if (P.atk) { if (canQueue(P.atk)) P.atkQ = held ? 'held' : 'tap'; return; }
  if (P.dodgeT > 0 || P.staffGuard) return;
  const k=C.armedK();
  if(!k){
    if(Game.handLock())G.UI.toast('지금은 손에 아무것도 들 수 없어요');
    else if(C.hasWeapon()||Game.tool('staff'))
      G.UI.status('weaponHand',Game.hand()==='torch'?'횃불을 들고 있어요':'빈손이에요','손 단추로 지팡이나 무기를 들어요');
    else G.UI.status('makeWeapon','무기가 없어요','장비에서 무기를 만들어요');
    return;
  }
  const g = GEAR[k];
  if (g.kind === 'ranged') { if (!(g.ammo === 'stone' && G.Stones ? G.Stones.has() : Game.have(g.ammo))) { G.UI.toast(g.ammo === 'stone' ? '돌이 없어요' : '화살이 없어요'); return; } }
  const cost = g.kind === 'ranged' ? 3 : 5;
  if (P.stam < cost) return;
  P.stam -= cost; P.stamT = 0;
  let tg = tgt && tgt.st !== 'dead' && tgt.st !== 'gone' ? tgt : null;
  if (k === 'staff') { P.lungeT = 0; P.magnet = null; }
  if (!tg && g.kind === 'melee') { const I = Game.INPUT, m = Math.hypot(I.mx, I.my); if (m > 0.3) { const y = Game.CAM.yaw; P.face = Math.atan2(Math.sin(y) * I.my + Math.cos(y) * I.mx, Math.cos(y) * I.my - Math.sin(y) * I.mx); } } /* v32 he strikes where the stick points */
  const soft = !tg && g.kind === 'melee' ? nearFoe(P, g.reach + 1.5) : null; /* 조준하지 않아도 바로 곁의 짐승에게 몸을 돌려 내질러요 (허공을 찌르지 않게) */
  if (tg && k !== 'staff') { P.face = Math.atan2(tg.x - P.x, tg.z - P.z); const d = Math.hypot(tg.x - P.x, tg.z - P.z) - (tg.d.big ? 0.6 : 0.2);
    if (g.kind === 'melee' && d > g.reach * 0.6 && d < g.reach + 2.2) { P.lungeT = 0.2; P.lungeV = Math.min(9, (d - g.reach * 0.55) / 0.2); P.lungeDir = [Math.sin(P.face), Math.cos(P.face)]; } }
  if (soft) tg = soft;
  // melee combo: attacks chained within a short window cycle through three moves; the third is a heavier finisher
  const combo = g.kind === 'melee' ? nextCombo(P, k) : 0, fin = combo === 2;
  const rate = g.rate * (P.limp ? 1.15 : 1) * (fin ? 1.22 : combo === 1 ? 0.92 : 1);
  const anim = g.kind === 'melee' ? g.anim + (combo ? String(combo + 1) : '') : g.anim;
  if (fin && k !== 'staff' && !(P.lungeT > 0) && !tg) { P.lungeT = 0.16; P.lungeV = 3.2; P.lungeDir = [Math.sin(P.face), Math.cos(P.face)]; }
  if (G.Acts) G.Acts.stop();
  const charging = k === 'staff' && fin && held && canWindStaff(P);
  P.atk = { k, g, t: 0, dur: rate, hit: g.kind === 'ranged' ? rate * 0.55 : rate * (fin ? 0.46 : 0.42), fired: false, tg, anim, combo, fin, charging, charge: 0, power: 0 };
  if (g.kind === 'melee' && !(P.lungeT > 0)) { const d = tg ? Math.hypot(tg.x - P.x, tg.z - P.z) - (tg.d.big ? 1.7 : 1.15) : fin ? 1.05 : combo ? 0.62 : 0.5; P.atk.step = { d: clamp(d, tg ? -0.1 : 0, fin ? 2.3 : 1.9) /* v54 he is drawn in to them */, a: rate * 0.12, b: rate * (fin ? 0.5 : 0.46), f: tg ? Math.atan2(tg.x - P.x, tg.z - P.z) : P.face }; }
  C.lastBlow = C.tAll || 0;
  if (!charging && !(G.Swift && !G.Swift.off && g.kind === 'melee')) playSwing(P.atk); else if (!charging) P.atk.hush = true; /* v54 the whoosh comes with the snap */
};
/* v32 on his guard: a weapon in hand and an angry beast near, or a blow just struck */
C.ready = function () { const P = Game.P; if (P.ride || P.swim || P.act || P.crouch || Game.cineOn || !C.armedK()) return false; if ((C.tAll || 0) - (C.lastBlow ?? -9) < 1.6) return true; for (const a of C.wild()) if (a.st !== 'dead' && a.st !== 'gone' && (a.angry || a.st === 'windup' || a.st === 'attack') && Math.hypot(a.x - P.x, a.z - P.z) < 9) return true; return false; };
let pip = null, pipT = 0;
C.comboPip = function (n) { if (!pip) { pip = document.createElement('div'); pip.style.cssText = 'position:fixed;left:50%;top:38%;transform:translateX(-50%);z-index:30;pointer-events:none;font:800 22px/1 system-ui,sans-serif;color:#ffe9a8;text-shadow:0 2px 6px #000a;opacity:0;transition:opacity .15s'; document.body.appendChild(pip); } pip.textContent = n === 2 ? '3타! 마무리' : n + 1 + '타'; pip.style.opacity = '1'; clearTimeout(pipT); pipT = setTimeout(() => { pip.style.opacity = '0'; }, 550); };
function critRoll(g) { const h = C.hero(); return Math.random() < 0.06 + (g.crit || 0) + h.sk.eye * 0.04; }
function rangedShot(atk){
  const P=Game.P,g=atk.g,h=C.hero(),sling=g.ammo==='stone';
  const key=sling&&G.Stones?G.Stones.use(atk.tg,atk.stone):null;
  if(sling&&G.Stones ? !key : !Game.take(g.ammo,1))return;
  const stone=key&&G.Stones.T[key];
  const tg=atk.tg&&atk.tg.st!=='dead'&&atk.tg.st!=='gone'&&!atk.miss?atk.tg:null;
  const sy=(P.ride&&G.Saddle?G.Saddle.y():P.y)+1.5;
  const face=P.ride&&G.Saddle?G.Saddle.face():P.face;
  const angle=face+(atk.miss?(Math.random()<.5?-1:1)*(.12+Math.random()*.12):0);
  const speed=sling?26:34;
  let vx=Math.sin(angle),vz=Math.cos(angle),vy=atk.short?-.05:.08;
  if(tg){
    const point=shotPoint(tg,sling,atk.timed);
    const ahead=Math.hypot(point.x-P.x,point.z-P.z)/speed*(1+(tg.speed||0)/speed*.5);
    const dx=point.x-P.x+Math.sin(tg.face)*(tg.speed||0)*ahead;
    const dz=point.z-P.z+Math.cos(tg.face)*(tg.speed||0)*ahead;
    const d=Math.max(.001,Math.hypot(dx,dz));
    vx=dx/d;vz=dz/d;
    const travel=Math.max(.286,d-(sling?.55:0));
    vy=(point.y-sy)/travel+4.9*travel/(speed*speed);
  }
  const base=C.wdmg(atk.k)*(1+h.sk.aim*.12)*(stone?.mul||1);
  const crit=(atk.crit===undefined?critRoll(g):atk.crit)||!!(stone?.crit&&Math.random()<stone.crit);
  proj.push({x:P.x+vx*.6,y:sy,z:P.z+vz*.6,vx:vx*speed,vy:vy*speed,vz:vz*speed,t:0,
    base,dmg:base*(atk.mul??1),crit,stun:stone?.stun||0,sk:key||'stone',head:!!atk.head,
    timed:!!atk.timed,kind:g.ammo,tg,range:(g.range+h.sk.aim*2)*(atk.short?.6:1)});
  if(sling)G.UI.hud();
}
function shotPoint(a,stone,timed){
  return stone&&G.Sling?.point?G.Sling.point(a,timed):
    {x:a.x,y:a.y+(a.fy||0)+(a.d.big?.9:.5),z:a.z};
}
function fireAttack(atk) {
  const P = Game.P, h = C.hero(), g = atk.g;
  if(g.kind==='ranged')return rangedShot(atk);
  const power = atk.power || 0, reach = g.reach + 0.3 + power * 0.65, fx = Math.sin(P.face), fz = Math.cos(P.face); let hit = false;
  for (const a of C.wild()) { if (a.st === 'dead' || a.st === 'gone') continue; const dx = a.x - P.x, dz = a.z - P.z, d = Math.hypot(dx, dz) - (a.d.big ? 0.6 : 0.2); if (d > reach) continue;
    const ang = Math.acos(clamp((dx * fx + dz * fz) / (Math.hypot(dx, dz) || 1), -1, 1)); if (ang > g.arc * 0.5 + (atk.fin ? 0.4 : 0) + power * 0.15 + (d < 1 ? 0.6 : 0)) continue;
    const cr = critRoll(g); if (G.HitFeel) G.HitFeel.src = { w: g.prop === 'club' || g.prop === 'knife' || g.prop === 'spear' ? g.prop : 'staff', fin: atk.fin, power, heavy: atk.combo === 2 }; damage(a, C.wdmg(atk.k) * (1 + h.sk.str * 0.12) * (cr ? 1.8 : 1) * (atk.fin ? 1.35 : 1) * (1 + power * 0.85), cr, fx, fz); hit = true; }
  if (atk.fin) { if (!(G.HitFeel && G.HitFeel.on)) Game.CAM.shake = Math.max(Game.CAM.shake || 0, 0.45 + power * 0.16); /* a blow into the air does not shake the picture: js/hitfeel.js shakes it when it lands */ G.FX.burst(P.x + fx * 1.1, P.y + 0.08, P.z + fz * 1.1, 10 + Math.round(power * 12), { c: [0.8 + 0.2 * power, 0.72, 0.58 - 0.3 * power], sp: 1.8 + power * 1.7, up: 0.7, size: 0.22 }); }
  if (Game.EP().onSwing) Game.EP().onSwing(atk, hit);
}
// v16.9 sling head shot: the beast staggers and stands dazed for a moment (stars over its head), then comes back angry
function stun(a, s) { a.st = 'stun'; a.t = s; a.kb[0] = a.kb[1] = 0; if (!(G.Stalk && G.Stalk.prey(a))) G.FX.burst(a.x, a.y + (a.d.big ? 1.9 : 1.1), a.z, 12, { c: [1, 0.92, 0.45], sp: 0.8, up: 1.2, g: 0.2, life: 1.2, size: 0.09 }); sfx('crit', { x: a.x, z: a.z, pitch: 1.4 }); }
C.stun = stun;
C.damage = (...a) => damage(...a); // (exported for tests and for other modules)
function damage(a, dmg, crit, kx, kz) {
  const HF = G.HitFeel && G.HitFeel.on && !Game.cineOn ? G.HitFeel : null; /* the nine parts of a hit are dressed in ONE place: js/hitfeel.js (?impact=0 gives the old way below) */
  a.alert = 1.6; C.panic(a);
  dmg = Math.round(dmg); a.hp -= dmg; a.flash = 1; a.angry = true; if (!HF) sfx(crit ? 'crit' : 'hit', { x: a.x, z: a.z, pitch: (a.d.big ? 0.75 : 1.1) * (C.sndK || 1) });
  const hush = G.Stalk && G.Stalk.prey(a); /* v42 hunted game: no numbers over it, no shaking picture; its body shows the blow */
  if (!hush && !HF) G.UI.dmg && G.UI.dmg(a.x, a.y + a.fy + (a.d.big ? 1.6 : 0.9), a.z, dmg, crit ? 'crit' : 'hit'); /* no numbers over an animal: its body tells it */
  a.hitK = 1; a.hitS = kx * Math.cos(a.face) - kz * Math.sin(a.face) >= 0 ? 1 : -1;
  if (HF) HF.dress(a, dmg, crit, kx, kz, a.hp <= 0);
  else { Game.CAM.shake = Math.max(Game.CAM.shake || 0, crit ? 0.7 : hush ? 0.38 : 0.45); C.hitStop = Math.max(C.hitStop || 0, crit ? 0.12 : 0.075); if (G.Impact) G.Impact.hit({ x: a.x, y: a.y + (a.d.big ? 1 : 0.6), z: a.z, dx: kx, dz: kz, k: crit ? 1 : 0.62 }); G.haptic && G.haptic('thud'); if (G.HitFeel) G.HitFeel.src = null; } /* v51 a blow is felt: a held breath, a jolt, the body gives */
  if (a.hp <= 0) { kill(a); if (HF) HF.knock(a); return; } if (hush) G.Stalk.wound(a);
  if (G.Motion && a.rig) G.Motion.react(a.rig, kx, kz, a.face, Math.min(1.4, 0.4 + dmg / (a.hpMax || 20) * 2.5 + (crit ? 0.3 : 0))); // v18.1 P8
  if (a.st !== 'attack' && !(a.d.big && a.st === 'windup')) { a.st = 'hurt'; /* v18.34 a bear or lion is not stun-locked out of its windup */ a.t = 0.28; a.kb[0] = kx * (a.d.big ? 2 : 6); a.kb[1] = kz * (a.d.big ? 2 : 6); if (HF) HF.knock(a); }
  if (a.fly) a.fly = 0;
}
function kill(a) {
  const h = C.hero(); a.st = 'dead'; a.hp = 0; a.fly = 0; a.deadT = 0; sfx('die', { x: a.x, z: a.z, pitch: a.d.big ? 0.6 : 1.2 }); h.kills[a.sp] = (h.kills[a.sp] || 0) + 1; Game.stat('kills');
  if (G.Eco && G.Eco.hunted) G.Eco.hunted(a); Game.addXP(a.d.xp); if (!(G.HitFeel && G.HitFeel.on && a.hfT === G.HitFeel.T)) G.FX.burst(a.x, a.y + 0.6, a.z, 14, { c: [0.85, 0.8, 0.7], sp: 1.6, up: 1.2 }); /* a blow has thrown its own dust along its way */
  if (tgt === a) tgt = null; const EP = Game.EP(); if (EP.onKill) EP.onKill(a, Game.S(), Game); if (G.Life && G.Life.onKill) G.Life.onKill(a); Game.checkStep();
}
C.kill = kill;
C.hurtPlayer = function (dmg, src) {
  const P = Game.P, h = C.hero(); if (P.dodgeT > 0.05 || Game.mode !== 'play' || G.UI.busy() || Game.cineOn || P.downed || P.knock) { if (P.dodgeT > 0) { G.UI.dmg && G.UI.dmg(P.x, P.y + 2, P.z, 0, 'dodge'); } return; }
  const red = Math.min(0.65, C.def() * 0.035 + h.sk.guard * 0.06); dmg = Math.max(1, Math.round(dmg * (1 - red)));
  const defended = guardHit(P, src); if (defended && src && G.Impact) G.Impact.hit({ x: P.x, y: P.y + 1.1, z: P.z, dx: P.x - src.x, dz: P.z - src.z, k: defended === 2 ? 0.8 : 0.55 }); /* v52 the staff takes it, and he feels it in the arms */
  if (defended === 2) return;
  if (defended === 1) {
    h.hp = Math.max(0, h.hp - Math.max(1, Math.floor(dmg * 0.25)));
    C.lastHurt = C.tAll || 0;
    if (h.hp <= 0) C.faint();
    G.UI.hud();
    return;
  }
  h.hp -= dmg; C.lastHurt = C.tAll || 0; P.tint = [1.2, 0.95, 0.92]; P.tintT = 0.1; /* v52 a flicker, not a red man */ sfx('hurt'); Game.haptic && Game.haptic('hurt'); Game.CAM.shake = 0.8;
  if (!(G.HitFeel && G.HitFeel.on)) G.UI.dmg && G.UI.dmg(P.x, P.y + 2.1, P.z, dmg, 'me'); /* no number over him either: his body and the bar tell it */
  if (src) { const dx = P.x - src.x, dz = P.z - src.z, d = Math.hypot(dx, dz) || 1; const sh = G.Maul && G.Maul.soft ? 0 : 5; P.vx += dx / d * sh; P.vz += dz / d * sh; G.Motion && G.Motion.react(P.rig, dx, dz, P.face, Math.min(1.4, 0.4 + dmg / (h.hpMax || 100) * 3)); if (G.Impact) { const k = 0.55 + Math.min(0.6, dmg / (h.hpMax || 100) * 3); G.Impact.hit({ x: P.x, y: P.y + 1.1, z: P.z, dx, dz, k: sh ? k : Math.max(1.1, k), me: 1 }); if (sh && h.hp > 0) G.Impact.stagger(dx, dz, k); } } // v18.1 P8: a spring reaction away from the blow
  if (h.hp <= 0) { h.hp = 0; C.faint(); } G.UI.hud();
};
C.faint = function () {
  const S = Game.S(), EP = Game.EP(); C.busy = true;
  G.UI.fade(() => { const lost = Math.floor(S.silver * 0.1); Game.silver(-lost); const b = (EP.stations || []).find(s => s.type === 'bed' && (!s.on || s.on(S, Game))); if (b) Game.teleport(b.x + 1, b.z + 1, 0);
    for (const a of C.wild()) if (a.st !== 'dead') { a.st = 'idle'; a.angry = false; } S.hero.hp = Math.round(S.hero.hpMax * 0.6); S.time = Math.max(S.time, (S.time % 24 > 17 ? S.time : S.time) + 3); Game.P.stam = S.hero.stamMax;
    G.UI.toast(lost ? `쓰러졌다가 장막에서 깨어났다… (은 ${lost}을 잃었다)` : '쓰러졌다가 장막에서 깨어났다…'); }, () => { C.busy = false; });
};
C.dodge = function () {
  const P = Game.P, h = C.hero(); if (P.dodgeT > 0 || (P.atk && !P.atk.charging) || G.UI.busy() || P.ride || P.climb || P.downed || P.knock || P.act || P.lock || P.swim || (Game.S().q && Game.S().q.riding)) return false; /* v18.34 no rolling on a donkey, a ladder or the floor */ const cost = Math.round(18 * (1 - h.sk.agi * 0.15)); if (P.stam < cost) return false;
  if (P.atk && P.atk.charging) C.releaseAttack(true);
  C.endGuard();
  P.stam -= cost; P.stamT = 0; P.dodgeT = P.dodgeDur = 0.42 + h.sk.agi * 0.03; P.dodgeDir = null; sfx('dodge'); return true;
};
C.toggleMode = function () { const h = C.hero(); if (!h.ranged) { G.UI.toast('물매나 활이 있어야 바꿀 수 있어요'); return; } h.mode = h.mode === 'ranged' ? 'melee' : 'ranged'; G.UI.toast(h.mode === 'ranged' ? `원거리 · ${GEAR[h.ranged].n}` : `근접 · ${GEAR[h.weapon || 'staff'].n}`); sfx('click'); G.UI.hud(); };
C.heldProp = function () { const P = Game.P, h = C.hero(); if (!h) return null; if (P.atk) return P.atk.g.prop; if (G.Sling && G.Sling.on && GEAR[G.Sling.on.k]) return GEAR[G.Sling.on.k].prop; /* v51 after a calm while the sling he was whirling was not drawn */ if (P.staffGuard) return 'staff'; if (C.inCombat || (C.calmT || 0) < 4) { const k = C.armedK(); return k ? GEAR[k].prop : null; } return null; };
/* v18.14 what is in the hand decides the attack: the staff (a tool) or 'weapon' (the gear-menu weapon; the sling/bow in ranged mode) */
C.hasWeapon = function () { const h = C.hero(); return !!(h && ((h.weapon && h.weapon !== 'staff') || h.ranged)); };
C.curK = function () { const h = C.hero(); if (!h) return null; return h.mode === 'ranged' && h.ranged ? h.ranged : h.weapon || (Game.tool('staff') ? 'staff' : null); };
C.armedK = function () { const hk = Game.hand(); return hk === 'weapon' ? C.curK() : hk === 'staff' ? 'staff' : null; };
C.weaponName = function () { const k = C.curK(); return k ? GEAR[k].n : '무기'; };
C.wProp = function () { const k = C.curK(); return k ? GEAR[k].prop : null; };

// =================================================================== PROJECTILES
const proj = [];
// The same point drives the sight, the lead and the contact test.
function lead(p,dt){
  const a=p.tg;
  if(a.st==='dead'||a.st==='gone'||a.river?.hidden>.08){p.tg=null;return}
  const stone=p.kind==='stone',aim=shotPoint(a,stone,p.timed);
  const v=Math.hypot(p.vx,p.vz)||1,dx=aim.x-p.x,dz=aim.z-p.z,d=Math.hypot(dx,dz);
  if(d<(stone?.14:.6)||dx*p.vx+dz*p.vz<0)return;
  const time=d/v,s=(a.speed||0)*time;
  const tx=dx+Math.sin(a.face)*s,tz=dz+Math.cos(a.face)*s;
  const e=Math.atan2(tx,tz)-Math.atan2(p.vx,p.vz),bound=(p.timed?4.29:2.4)*dt;
  const k=clamp(Math.atan2(Math.sin(e),Math.cos(e)),-bound,bound),co=Math.cos(k),sn=Math.sin(k),x=p.vx;
  p.vx=x*co+p.vz*sn;p.vz=p.vz*co-x*sn;
  const tt=Math.max(stone?.022:.05,Math.hypot(tx,tz)/v);
  const wy=(aim.y-p.y)/tt+4.9*tt,acc=(p.timed?39:22)*dt;
  p.vy+=clamp(wy-p.vy,-acc,acc);
}
function hitAnimal(p,a){
  if(a.st==='gone'||a.st==='dead'||a.river?.hidden>.08||a.d.beh==='herd')return false;
  const stone=p.kind==='stone',right=p.tg===a;
  const aim=shotPoint(a,stone,p.timed&&right);
  const r=a.d.big?1.1:a.sp==='hare'||a.sp==='partridge'?.55:.75;
  const rad=p.timed&&right?clamp(r*.76,.416,.612):r;
  if(Math.hypot(aim.x-p.x,aim.z-p.z,(aim.y-p.y)*.7)>=rad)return false;
  const v=Math.hypot(p.vx,p.vz)||1;
  const fit=stone&&G.Stones?.fit(a,p.sk);
  const ar=fit?.best?fit.power:stone&&a.d.big?(ARMOR[p.sk]||1):1;
  // A passing animal can't inherit the selected target's timed bonus.
  if(p.timed&&!right){p.timed=p.crit=p.head=false;p.dmg=p.base}
  if(stone)G.Stones?.mark(a,p.sk,p.timed);
  p.hitA=1;C.sndK=p.sk==='basalt'?.72:p.sk==='flint'?1.3:p.sk==='smooth'?1.08:1;
  const HF=G.HitFeel&&G.HitFeel.on?G.HitFeel:null;
  if(G.HitFeel)G.HitFeel.src={w:stone?'stone':'arrow',head:p.head||p.timed,heavy:p.sk==='basalt',x:p.x,y:p.y,z:p.z};
  damage(a,p.dmg*ar*(p.crit?1.8:1),p.crit,p.vx/v,p.vz/v);
  C.sndK=1;
  if(stone)G.Marksman?.struck(p,a);
  if(p.sk==='flint')G.FX.burst(p.x,p.y,p.z,9,{c:[1,.86,.4],sp:2.6,up:1.3,size:.06,g:6,life:.5});
  else if(p.sk==='basalt')G.FX.burst(p.x,p.y,p.z,9,{c:[.3,.28,.3],sp:1.6,up:1,size:.16});
  if((p.crit||p.head)&&!HF){
    C.hitStop=Math.max(C.hitStop||0,.09);Game.critSlow=.32;
    Game.CAM.punch=.1;
  }
  if((p.head||(p.stun&&Math.random()<p.stun))&&a.st!=='dead')stun(a,a.d.big?1.6:2.6);
  if(!stone)G.Marksman?.struck(p,a,1);
  if(!HF)sfx('arrowHit',{x:p.x,z:p.z});
  return true;
}
function moveShot(p,dt,W){
  const stone=p.kind==='stone',before={x:p.x,y:p.y,z:p.z};
  p.t+=dt;p.vy-=9.8*dt;
  if(p.tg&&!p.hitA)lead(p,dt);
  p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;
  if(p.t>2.5||p.y<W.heightAt(p.x,p.z))return true;
  if(stone){
    if(W.water&&p.y<W.water.level){
      G.RiverLife?.pulse(p.x,p.z,.752,Game.scene.time);
      sfx('splash',{vol:.55,x:p.x,z:p.z});
      return true;
    }
  }
  // v61 an arrow stops at a tent wall or a trunk just as a stone does.
  if(!p.tg?.mark&&G.Habitat&&!G.Habitat.clear(before,p))return true;
  for(const a of C.wild())if(hitAnimal(p,a))return true;
  return !!G.Phys?.hitAt(p.x,p.y,p.z,p.vx,p.vy,p.vz);
}
function updateProjectiles(dt){
  const W=Game.W();
  for(let i=proj.length-1;i>=0;i--){
    const p=proj[i];
    // A small target or a practice pot can fit between two 24 Hz frames.
    const count=p.kind==='stone'?Math.max(1,Math.ceil(dt/.01)):1;
    let done=false;
    for(let n=0;n<count&&!done;n++)done=moveShot(p,dt/count,W);
    if(!done&&G.Stalk?.whiz)G.Stalk.whiz(p);
    if(!done&&p.kind==='stone'&&G.Marksman)G.Marksman.flying(p,dt);
    if (done && !p.hitA && p.kind === 'stone' && G.Loot && G.Loot.spill) { /* v18.12j a sling stone that lands on the ground or knocks into something cracks: most leave a stone to pick up again */ const gy = W.heightAt(p.x, p.z); if (!(W.water && gy < W.water.level)) { if (Math.random() < 0.7) { G.Loot.spill(p.x, gy, p.z, { [p.sk || 'stone']: 1 }); } else G.FX.burst(p.x, gy + 0.1, p.z, 8, { c: [0.7, 0.66, 0.58], sp: 1.4, up: 1.2, size: 0.07, g: 9 }); } }
    if (done && !p.hitA && G.Stalk) G.Stalk.thud(p); /* v42 */
    if (done) { proj.splice(i, 1); if (p.y < W.heightAt(p.x, p.z) + 0.3) { const gy = W.heightAt(p.x, p.z) + 0.05;
      if (p.kind === 'stone' && !p.hitA && !(W.water && gy < W.water.level)) { /* v61 the stone kicks up earth where it lands, on past the animal: a low cloud and a few clods, thrown forward */ const v = Math.hypot(p.vx, p.vz) || 1, fx = p.vx / v, fz = p.vz / v; for (let q = 0; q < 3; q++) G.FX.burst(p.x + fx * q * 0.22, gy + 0.06 + q * 0.05, p.z + fz * q * 0.22, 4, { c: [0.8, 0.71, 0.54], sp: 0.7 + q * 0.3, up: 0.9 - q * 0.15, size: 0.34 - q * 0.05, g: 0.5, life: 0.85, a: 0.5 }); G.FX.burst(p.x + fx * 0.1, gy + 0.05, p.z + fz * 0.1, 7, { c: [0.45, 0.36, 0.25], sp: 1.7, up: 2.1, size: 0.07, g: 9, life: 0.6 }); }
      else G.FX.burst(p.x, gy, p.z, 5, { c: [0.75, 0.68, 0.55], sp: 0.8, up: 1 }); } } }
}

// =================================================================== BUTCHERING (context action)
C.context = function () {
  const P = Game.P, S = Game.S(); const out = [];
  for (const a of C.wild()) { if (a.st !== 'dead') continue; if (G.HitFeel && G.HitFeel.on && (a.deadT || 0) < 0.9) continue; /* not while it is still falling from the blow */ const d = Math.hypot(a.x - P.x, a.z - P.z); if (d > 2.4) continue;
    out.push({ d: d - 0.8, label: `${a.name} 손질하기`, x: a.x, z: a.z, yAbs: a.y + 1, anim: 'gather', dur: 1.1, prop: 'knife', fn: () => butcher(a), key: 'carcass:' + a.id }); }
  // fishing
  const W = Game.W(); if (W && W.water && Game.hand() === 'fishrod' && !C.fish) { /* v18.21 only with the rod in hand */ const fx = Math.sin(P.face), fz = Math.cos(P.face);
    for (const r of [2.2, 3.4]) { const wx = P.x + fx * r, wz = P.z + fz * r; const q = waterOf(wx, wz), me = waterOf(P.x, P.z); if (q.b < q.l - 0.35 && me.b > me.l - 0.2 && Math.abs(P.y - q.l) < 4) { out.push({ d: 1.4, label: '낚시하기', x: wx, z: wz, y: 0.8, use: () => C.startFish(wx, wz), key: 'fish' }); break; } } }
  return out;
};
C.butcher = a => butcher(a);
function butcher(a) {
  if (a.st !== 'dead') return; const h = C.hero(), loot = {};
  for (const k in a.d.loot) { const v = a.d.loot[k]; const n = Array.isArray(v) ? v[0] + Math.floor(Math.random() * (v[1] - v[0] + 1)) : v; if (n > 0) loot[k] = n; }
  if (h.weapon && GEAR[h.weapon].butcher && loot.hide) loot.hide++;
  if (a.d.rare) { const p = a.d.rare[1] * (1 + h.sk.eye * 0.35) * (a.special ? 3 : 1); if (Math.random() < p || (a.special && a.d.big)) loot[a.d.rare[0]] = 1; }
  G.Stones?.trim(a,loot);
  for(const k in loot)Game.give(k,loot[k]);
  G.Stones?.finish(loot);
  const rareK = Object.keys(loot).find(k => Game.ITEMS[k] && Game.ITEMS[k].rare); if (rareK) { G.UI.toast(`${Game.ITEMS[rareK].n} · 좀처럼 보기 힘든 것이에요 · 가방의 장비에서 쓸 수 있어요`); sfx('levelup'); }
  sfx('butcher', { x: a.x, z: a.z }); a.st = 'gone'; Game.stat('butchered'); G.FX.burst(a.x, a.y + 0.3, a.z, 12, { c: [0.6, 0.35, 0.3], sp: 1, up: 1 });
  const EP = Game.EP(); if (EP.onButcher) EP.onButcher(a, Game.S(), Game); Game.checkStep();
}

// =================================================================== FISHING
/* v50 the water he stands by: the map's river, or a sea of its own (Byblos) */
const waterOf = (x, z) => { const W = Game.W(), E = Game.EP(), S = Game.S(), o = E && E.waterAt ? E.waterAt(x, z, S) : null; if (o) return { l: o.level, b: o.bed }; const f = E && E.floor ? E.floor(x, z, S) : null; return { l: W.water ? W.water.level : -99, b: f === null || f === undefined ? W.heightAt(x, z) : f }; };
C.waterAt = waterOf;
C.startFish = function (wx, wz) {
  const P = Game.P, A = G.Angler; if (C.fish) return; P.face = Math.atan2(wx - P.x, wz - P.z); if (A) [wx, wz] = A.aim(wx, wz);
  C.fish = { x: wx, z: wz, st: 'cast', t: 0, castDur: 1.35, liftDur: 1.15, stopDur: 0.7, wait: 2 + Math.random() * 4.5, tension: 0.3, prog: 0, pull: 0, dir: 1, power: 0.6, px: P.x, pz: P.z, hp: C.hero() && C.hero().hp }; P.act = 'fish'; P.actT = 0; P.actDur = 99; P.actProp = 'fishrod'; P.lock = true; P.vx = P.vz = 0; P.emote = null; if (P.crouch) P.crouch = false;
  document.body.classList.add('fishing'); if (A) A.start(C.fish); G.UI.fishUI && G.UI.fishUI(true);
};
/* v51 the rod is put away, whatever happened */
function fishEnd(keepCam) { const P = Game.P; C.fish = null; document.body.classList.remove('fishing'); if (P.act === 'fish' || P.act === 'cast') { P.act = null; P.actProp = null; } P.lock = false; G.UI.fishUI && G.UI.fishUI(false); if (G.Angler) G.Angler.letCam(keepCam); Game.checkStep(); }
/* fishing, RDR2-style: cast → the float sits → small nibbles (strike now and the fish is gone) → the real bite pulls the
   float under (strike within a second) → the fight. The fish runs left or right; push the stick the OTHER way to ease
   the line, hold A to reel. Too much tension snaps the line. Every catch is weighed; big ones are remembered. */
const FISHW = { carp: [0.6, 3.2], barbel: [0.5, 2.6], tilapia: [0.3, 1.8], catfish: [1.5, 9], gfish: [1.2, 3], perch: [2, 18], mullet: [0.4, 2.2], bream: [0.6, 4.5] };
function fishUpdate(dt, t) {
  const f = C.fish, P = Game.P, IN = Game.INPUT; f.t += dt; const h0 = C.hero();
  /* v51 a scene, a blow, a horse, a journey: he simply lets the rod go (the body and the camera used to stay locked) */
  if (Game.mode !== 'play' || Game.cineOn || P.ride || P.downed || P.swim || Math.hypot(P.x - f.px, P.z - f.pz) > 1.5 || (h0 && f.hp !== undefined && h0.hp < f.hp - 1.5)) { fishEnd(Game.cineOn); return; } if (h0) f.hp = h0.hp;
  P.actProp = 'fishrod'; if (P.act !== 'fish') { P.act = 'fish'; P.actT = 0; } P.actDur = 99; if (P.actT > 60) P.actT = 1; f.held = f.st === 'reel' && !!IN.actHeld;
  if (f.st === 'cast' && f.t > f.castDur) { f.st = 'wait'; f.t = 0; f.nibbles = Math.floor(Math.random() * 3); f.nextN = 0.8 + Math.random() * 1.6; sfx('splash', { vol: 0.35 }); if (G.FX) G.FX.burst(f.x, waterOf(f.x, f.z).l + 0.05, f.z, 8, { c: [0.86, 0.94, 1], sp: 0.6, up: 1.4, g: 7, life: 0.5, size: 0.05 }); }
  else if (f.st === 'wait') { if (f.nibbles > 0 && f.t > f.nextN) { f.st = 'nibble'; f.t = 0; f.nibbles--; sfx('bite', { vol: 0.35, pitch: 1.4 }); } else if (f.nibbles <= 0 && f.t > f.wait) { f.st = 'bite'; f.t = 0; sfx('bite'); Game.haptic && Game.haptic('hit'); } }
  else if (f.st === 'nibble' && f.t > 0.35) { f.st = 'wait'; f.t = 0; f.nextN = 0.7 + Math.random() * 1.8; f.wait = 1 + Math.random() * 2.5; }
  else if (f.st === 'bite' && f.t > 1.35) { again(f, '미끼만 물고 갔어요'); }
  else if (f.st === 'reel') { const hold = IN.actHeld;
    f.dirT -= dt; if (f.dirT <= 0) { f.dir = Math.random() < 0.5 ? -1 : 1; f.dirT = 1.2 + Math.random() * 2.2 / (0.6 + f.power); f.rest = Math.random() < 0.25 ? 0.9 : 0; }
    if (f.rest > 0) f.rest -= dt; const run = f.rest > 0 ? 0.2 : 1;
    const stick = clamp(IN.mx + ((IN.keys.KeyD ? 1 : 0) - (IN.keys.KeyA ? 1 : 0)), -1, 1), counter = -stick * f.dir; // pushing against the run eases the line
    f.pull = (0.55 + 0.45 * Math.sin(t * 2.3 + f.seed)) * run;
    f.tension = clamp(f.tension + ((hold ? 0.5 : -0.75) + f.pull * 0.6 * f.power - Math.max(0, counter) * 0.75 + Math.max(0, -counter) * 0.35) * dt, 0, 1.05);
    if (hold) { f.prog += dt * (0.3 - f.power * 0.09) * (f.tension < 0.85 ? 1 : 0.3) * (f.rest > 0 ? 1.6 : 1); sfx('reel', { vol: 0.35, gap: 0.12 }); } else f.prog -= dt * 0.05 * run;
    f.prog = Math.max(0, f.prog); f.bx = (f.bx || 0) + (f.dir * run * 0.9 - (f.bx || 0) * 0.6) * dt; // the float swims off to the side
    if (f.tension >= 1.0) { f.st = 'snap'; f.t = 0; sfx('rope', { vol: 0.6, pitch: 1.5 }); Game.haptic && Game.haptic('thud'); } else if (f.prog >= 1) { f.st = 'lift'; f.t = 0; sfx('splash', { vol: 0.7 }); Game.haptic && Game.haptic('quest'); } }
  if (G.Angler) G.Angler.tick(dt, f, clamp(IN.mx + ((IN.keys.KeyD ? 1 : 0) - (IN.keys.KeyA ? 1 : 0)), -1, 1), f.held);
  G.UI.fishUI && G.UI.fishUI(f.st !== 'lift' && f.st !== 'snap' && f.st !== 'stop', f);
  if (f.st === 'lift' && f.t > f.liftDur) { const S = Game.S(), k = f.fish, h = C.hero(); Game.give(k, 1); h.fish[k] = (h.fish[k] || 0) + 1; Game.stat('fish'); Game.addXP(k === 'gfish' ? 20 : Math.round(3 + f.kg)); h.fishRec = h.fishRec || {};
    const rec = f.kg > (h.fishRec[k] || 0); if (rec) h.fishRec[k] = f.kg; fishEnd(!!G.Catch);
    if (Game.EP().onFish) Game.EP().onFish(k, S, Game); if (G.Catch) G.Catch.show(k, f.kg, rec && h.fish[k] > 1, h.fish[k] === 1, h.fishRec[k]); else G.UI.toast(`${Game.ITEMS[k].n}을(를) 낚았어요!`); }
  else if (f.st === 'snap' && f.t > 0.9) { fishEnd(); G.UI.toast('줄이 툭 끊어졌어요'); }
  else if (f.st === 'stop' && f.t > f.stopDur) fishEnd();
}
/* v51 a bite missed is not the end: the line stays in the water */
function again(f, msg) { f.st = 'wait'; f.t = 0; f.nibbles = Math.floor(Math.random() * 3); f.nextN = 1.2 + Math.random() * 1.6; f.wait = 2 + Math.random() * 3; if (msg) G.UI.toast(msg); }
C.fishPress = function () {
  const f = C.fish; if (!f) return false;
  if (f.st === 'bite') { const EP = Game.EP(); const table = (EP.fishAt && EP.fishAt(f.x, f.z)) || [['carp', 6], ['barbel', 3], ['catfish', 1]];
    let tot = 0; for (const e of table) tot += e[1]; let r = Math.random() * tot; f.fish = table[0][0]; for (const e of table) { r -= e[1]; if (r <= 0) { f.fish = e[0]; break; } }
    const wr = FISHW[f.fish] || [0.5, 3], q = Math.pow(Math.random(), 2.2); f.kg = wr[0] + (wr[1] - wr[0]) * q;
    f.power = ({ carp: 0.5, barbel: 0.6, tilapia: 0.55, catfish: 0.9, gfish: 1.2, perch: 1.0, mullet: 0.6, bream: 0.8 }[f.fish] || 0.6) * (0.75 + q * 0.6);
    f.st = 'reel'; f.t = 0; f.seed = Math.random() * 10; f.dir = 1; f.dirT = 0; f.rest = 0; sfx('splash', { vol: 0.6 }); Game.haptic && Game.haptic('thud'); return true; }
  if (f.st === 'nibble') { again(f, '아직 입질이 아니에요'); return true; }
  if (f.st === 'wait') { f.st = 'stop'; f.t = 0; return true; } /* he winds the line in */
  return true;
};
C.cancelFish = function () { if (C.fish) fishEnd(); };

// =================================================================== RENDER
const ARMOR = { stone: 0.55, smooth: 0.8, flint: 1, basalt: 1 }, STONE_C = { stone: 0xa8a090, smooth: 0x8fb4c4, flint: 0x58586a, basalt: 0x2c2c36 };
let projMesh = { stone: null, arrow: null }, ringMesh = null;
const TM = m4(), RM = m4();
const SPECIAL_E = [0.12, 0.05, 0.0];
C.render = function (scene) {
  const CAM = Game.CAM;
  for (const a of C.wild()) { if (!a.near) continue; const d = Math.hypot(a.x - CAM.x, a.z - CAM.z); if (d > 75 || d < 0.8) continue;
    const sk = a.sk || (a.sk = { mesh: a.mesh, bones: a.rig.bones, wild: true, bs: [0, 0, 0, a.d.big ? 2.2 : 1.4] }); sk.outline = d < 40; sk.bs[0] = a.x; sk.bs[1] = a.y + 0.7 + a.fy; sk.bs[2] = a.z;
    if (G.HitFeel && G.HitFeel.on) { if (!G.HitFeel.tint(a, sk)) { sk.tint = null; sk.emis = a.special ? SPECIAL_E : null; } } /* the struck body flashes pale for two or three pictures: js/hitfeel.js */
    else { sk.tint = a.flash > 0 ? (a.flashT || (a.flashT = [1, 1, 1])) : null; if (sk.tint) { const k = 1 + a.flash * 1.5; sk.tint[0] = k; sk.tint[1] = 1 + a.flash * 0.4; sk.tint[2] = 1 + a.flash * 0.3; }
      sk.emis = a.special ? SPECIAL_E : null; } scene.skinned.push(sk); }
  for (const p of proj) { const k = p.kind === 'stone' && p.sk && p.sk !== 'stone' ? 'stone_' + p.sk : p.kind; if (!projMesh[k]) { const g = new GB(3); if (p.kind === 'stone') g.sph(p.sk === 'basalt' ? 0.08 : 0.07, 6, 4, { c: STONE_C[p.sk || 'stone'] }); else { g.cyl(0.012, 0.012, 0.75, 4, { rx: PI / 2, c: 0xc8a070 }); g.cyl(0, 0.025, 0.08, 4, { rx: PI / 2, at: [0, 0, 0.4], c: 0x8a8a90 }); g.box(0.005, 0.05, 0.1, { at: [0, 0, -0.33], c: 0xe8e0d0 }); } projMesh[k] = R.mesh(g); }
    const yaw = Math.atan2(p.vx, p.vz), pit = -Math.atan2(p.vy, Math.hypot(p.vx, p.vz)); scene.dyn.push({ mesh: projMesh[k], m: m4trs(p.m || (p.m = m4()), p.x, p.y, p.z, yaw, pit, 0), shadow: false }); }
  if (tgt && tgt.st !== 'dead' && !G.Stalk) { if (!ringMesh) { const g = new GB(2); for (let i = 0; i < 24; i++) { const a0 = i / 24 * PI * 2, a1 = (i + 1) / 24 * PI * 2; const q = (a, r) => [Math.cos(a) * r, 0, Math.sin(a) * r]; for (const v of [q(a0, 0.85), q(a1, 0.85), q(a1, 1.0), q(a0, 0.85), q(a1, 1.0), q(a0, 1.0)]) g.d.push(v[0], v[1], v[2], 0, 1, 0, 1, 0.35, 0.25, 0.8, 0); } ringMesh = R.mesh(g); }
    const s = tgt.d.big ? 1.6 : tgt.sp === 'hare' || tgt.sp === 'partridge' ? 0.6 : 1.0; scene.flats.push({ mesh: ringMesh, m: m4trs(RM, tgt.x, tgt.y + 0.1, tgt.z, (C.tAll || 0) * 1.5, 0, 0, s, 1, s), color: [1, 0.55, 0.45, 0.85] }); }
  if (G.Angler) { G.Angler.draw(scene); G.Angler.drawHeld(scene); } /* v51 rod, line, float, fish: js/angler.js */
};

C.onDay = function () { for (const a of C.wild()) if (a.st === 'dead' && !a.special) a.st = 'gone'; };
C.reset = function (S) { G.Struggle?.reset(); if (!S.hero) S.hero = C.newHero(); ENT().wild = []; proj.length = 0; tgt = null; if (C.fish) { document.body.classList.remove('fishing'); if (G.Angler) G.Angler.letCam(true); } C.fish = null; C.inCombat = false;
  const P = Game.P; P.atk = P.lastAtk = null; P.atkQ = false; P.dodgeQ = P.lungeT = 0; C.endGuard(); };
})(window.G);
