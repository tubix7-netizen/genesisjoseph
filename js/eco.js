/* 약속의 길 — v31 들판의 먹이사슬 (eco.js · combat.js 의 들짐승에 「마음」을 줘요)
   요셉이 보든 보지 않든 짐승들이 서로를 알고 하루를 살아요.
   · 배고픔: 늑대 · 사자 · 표범 · 하이에나 · 치타 · 자칼 · 여우 · 들고양이는 배가 고프면 사냥감을 찾아 살금살금 다가가(잠행) 한달음에 덮쳐요.
     쫓기는 짐승은 이리저리 꺾어 달아나고, 같은 무리도 함께 내달려요. 지치면 사냥꾼이 포기해요.
   · 뒤처리: 잡은 것을 먹고 나면 배를 깔고 쉬어요. 남은 자리엔 독수리가 하늘을 돌다 내려앉고, 하이에나와 자칼이 어슬렁거려요. 요셉이 다가가면 날아올라요.
   · 하루: 초식 짐승은 새벽과 해 질 녘 물가로 내려가 물을 마시고, 한낮과 밤에는 엎드려 쉬어요. 무리 짐승은 앞장선 한 마리를 따라 함께 다녀요.
   · 사냥의 무게: 한 골짜기에서 너무 많이 잡으면 짐승이 줄고(S.eco.pop), 며칠 쉬게 두면 돌아와요. 흉년(창 41:54)에는 들짐승도 줄어요.
   저장: S.eco = { pop: { 골짜기: 0.25~1 }, day }. 끄기: ?eco=0. API: G.Eco.pop(zone) · G.Eco.hunted(a) */
'use strict';
(function (G) {
const Game = G.Game, C = G.Combat, EP = G.EP && G.EP.joseph; if (!Game || !C || !C.WILD || !EP) return;
const Eco = G.Eco = G.Eco || {}, OFF = /[?&]eco=0/.test(location.search), S = () => Game.S(), P = () => Game.P, rnd = (a, b) => a + Math.random() * (b - a), hyp = Math.hypot, sfx = (n, o) => G.Audio && G.Audio.sfx(n, o);
const wl = () => { const W = Game.W(); return W.water ? W.water.level : -99; };
const st = () => { const s = S(); return s.eco || (s.eco = { pop: {}, day: s.day }); };
const ORD = Object.keys(EP.steps), ix = k => ORD.indexOf(k), famine = () => { const i = ix(S().step); return i >= ix('c6_dry') && ix('c6_dry') >= 0; };
Eco.famine = famine;

// ------------------------------------------------------------------ 누가 누구를
const HUNT = { wolf: ['gazelle', 'hare', 'fallow', 'deer', 'hyrax'], lion: ['wildass', 'addax', 'gazelle', 'fallow', 'deer', 'boar', 'oryx'], leopard: ['gazelle', 'fallow', 'hare', 'baboon', 'hyrax'], cheetah: ['gazelle', 'hare', 'addax'], hyena: ['hare', 'gazelle', 'hyrax'],
  jackal: ['hare', 'hyrax', 'partridge', 'dove', 'goose'], fox: ['hare', 'hyrax', 'partridge', 'dove'], wildcat: ['hare', 'partridge', 'dove'], mongoose: ['monitor'] };
const SCAV = { hyena: 1, jackal: 1, vulture: 1, fox: 1 }, HERD = { gazelle: 3, deer: 2, fallow: 3, addax: 3, wildass: 2, oryx: 3, ibex: 3, wgoat: 3, hyrax: 3, baboon: 3, partridge: 3, dove: 3, goose: 3, flamingo: 4, pelican: 2, ibis: 2 };
const GRAZER = { gazelle: 1, deer: 1, fallow: 1, addax: 1, wildass: 1, oryx: 1, ibex: 1, wgoat: 1, boar: 1, hare: 1 };
C.HERD = OFF ? null : HERD;
Eco.pop = z => { if (OFF) return 1; const p = st().pop[z]; return (p === undefined ? 1 : p) * (famine() ? 0.7 : 1); };
Eco.hunted = a => { if (OFF || !a.zone || HUNT[a.sp]) return; const e = st(), z = a.zone, p = e.pop[z] === undefined ? 1 : e.pop[z], q = Math.max(0.25, p - 0.085); e.pop[z] = q;
  if (p >= 0.6 && q < 0.6 && G.UI && G.UI.toast) setTimeout(() => G.UI.toast('이 둘레의 짐승이 부쩍 줄었어요. 며칠 쉬게 두면 다시 늘어나요'), 2600); };
const d0 = C.onDay; C.onDay = function () { const r = d0 ? d0.apply(this, arguments) : undefined; try { const e = st(), n = Math.max(1, Math.min(30, S().day - (e.day || S().day))); e.day = S().day; for (const k in e.pop) { e.pop[k] = Math.min(1, e.pop[k] + 0.11 * n); if (e.pop[k] >= 1) delete e.pop[k]; } } catch (x) { console.error('eco', x); } return r; };

// ------------------------------------------------------------------ 마음
const mem = a => a.e || (a.e = { hun: a.zone && Math.random() < 0.35 ? rnd(0.7, 1) : rnd(0, 0.75), scan: rnd(0, 2), m: null, t: 0, stm: 1, cd: 0 });
const R = { sp: 0, f: 0 }, go = (a, sp, f) => { a.st = 'eco'; a.em = a.e.m; R.sp = sp; R.f = f; return R; }, to = (a, x, z) => Math.atan2(x - a.x, z - a.z);
const alive = b => b && b.st !== 'dead' && b.st !== 'gone';
function water(a) { const e = a.e; if (e.wat !== undefined) return e.wat; e.wat = null; const W = Game.W(), L = wl(); if (L < -50) return null; let bd = 46; for (let k = 0; k < 14; k++) { const an = k / 14 * 6.283, dx = Math.sin(an), dz = Math.cos(an); for (let r = 3; r < bd; r += 2.5) { if (W.heightAt(a.x + dx * r, a.z + dz * r) < L + 0.08) { if (r < bd) { bd = r; e.wat = [a.x + dx * (r - 1.2), a.z + dz * (r - 1.2)]; } break; } } } return e.wat; }
/* the hunter has its prey: what falls is left lying, and may be taken by whoever comes */
function fell(b, a) { b.st = 'dead'; b.hp = 0; b.fly = 0; b.deadT = 0; b.eco = 1; b.flash = 0; if (b.e) b.e.by = null; const d = hyp(b.x - P().x, b.z - P().z); if (d < 40) { sfx('die', { x: b.x, z: b.z, pitch: 1.2, vol: 0.5 }); if (G.FX) G.FX.burst(b.x, b.y + 0.4, b.z, 8, { c: [0.8, 0.74, 0.6], sp: 1.2, up: 0.9 }); }
  a.e.m = 'feed'; a.e.t = rnd(26, 44); a.e.tg = b; }
C.mind = OFF ? null : function (a, dt, t, dist, night, list) {
  const d = a.d, e = mem(a), h = S().time % 24; if (a.special || Game.cineOn) return null; if (HUNT[a.sp] && e.m !== 'feed') e.hun = Math.min(1.2, e.hun + dt / 260); e.t -= dt; if (e.cd > 0) e.cd -= dt;
  // --- 쫓기는 짐승
  if (e.by) { const b = e.by; if (!alive(b) || !b.e || b.e.m !== 'rush' || b.e.tg !== a) { e.by = null; e.m = 'scare'; e.t = 2.5; e.fx = b.x; e.fz = b.z; }
    else { e.m = 'prey'; e.zt = (e.zt || 0) - dt; if (e.zt <= 0) { e.zt = rnd(0.5, 1.3); e.zg = rnd(-0.75, 0.75); } e.stm = Math.max(0, e.stm - dt * 0.09); const f = Math.atan2(a.x - b.x, a.z - b.z) + e.zg; return go(a, d.speed * (0.84 + 0.16 * e.stm), f); } }
  if (e.m === 'scare') { if (e.t > 0) return go(a, d.speed * 0.9, Math.atan2(a.x - e.fx, a.z - e.fz) + Math.sin(t * 1.7 + a.home[0]) * 0.35); e.m = null; a.home = [a.x, a.z]; a.st = 'idle'; a.t = 1; }
  // --- 독수리
  if (a.sp === 'vulture') return bird(a, dt, t, dist, list, h);
  // --- 사냥하는 짐승
  const prey = HUNT[a.sp];
  if (prey) { const tg = e.tg;
    if (e.m === 'feed') { if (e.t <= 0 || !tg || tg.st !== 'dead') { e.m = 'rest'; e.t = rnd(40, 90); e.hun = 0; e.tg = null; if (tg && tg.eco) tg.deadT = Math.max(tg.deadT, 170); } else { const dd = hyp(tg.x - a.x, tg.z - a.z), off = d.big ? 1.3 : 0.75; return go(a, dd > off ? Math.min(2.2, d.speed * 0.3) : 0, to(a, tg.x, tg.z)); } }
    if (e.m === 'rest') { if (e.t <= 0 || (dist < 9 && P().spd > 1)) { e.m = null; a.st = 'idle'; a.t = 1; return null; } return go(a, 0, a.face); }
    if (e.m === 'pant') { if (e.t <= 0) { e.m = null; e.cd = rnd(20, 45); return null; } return go(a, 0, a.face); }
    if (e.m === 'stalk' || e.m === 'rush') { const dd = tg ? hyp(tg.x - a.x, tg.z - a.z) : 99;
      if (!alive(tg) || dd > 60 || tg.st === 'flee') { e.m = 'pant'; e.t = 3; e.tg = null; return go(a, 0, a.face); }
      if (e.m === 'stalk') { if (dd < (d.big ? 11 : 8) || e.t <= 0 || (tg.e && tg.e.m === 'scare')) { e.m = 'rush'; e.t = a.sp === 'cheetah' ? 7 : 9; const q = mem(tg); if (tg.d.beh === 'fly') { tg.st = 'flee'; tg.t = 4; tg.fly = 1; sfx('flap', { x: tg.x, z: tg.z, vol: 0.5 }); e.m = 'pant'; e.t = 4; e.hun -= 0.25; e.tg = null; return go(a, 0, a.face); } q.by = a; q.stm = 1; if (tg.st !== 'flee') tg.st = 'eco';
            for (const b of list) if (b !== tg && b !== a && alive(b) && GRAZER[b.sp] && hyp(b.x - tg.x, b.z - tg.z) < 17) { const w = mem(b); if (!w.by) { w.m = 'scare'; w.t = rnd(3, 5); w.fx = a.x; w.fz = a.z; if (b.st !== 'flee') b.st = 'eco'; } } if (hyp(a.x - P().x, a.z - P().z) < 38) sfx('hoof', { x: tg.x, z: tg.z, vol: 0.5, pitch: 1.3 }); }
        return go(a, Math.min(1.7, d.speed * 0.2), to(a, tg.x, tg.z)); }
      if (dd < (d.big ? 1.7 : 1.15)) { if (Math.random() < 0.62) fell(tg, a); else { const q = mem(tg); q.stm = 1; q.zg = rnd(0.9, 1.4) * (Math.random() < 0.5 ? -1 : 1); q.zt = 0.8; e.t -= 2; a.x -= Math.sin(a.face) * 0.6; a.z -= Math.cos(a.face) * 0.6; } return go(a, 0, a.face); }
      if (e.t <= 0) { e.m = 'pant'; e.t = rnd(6, 10); e.tg = null; if (tg.e) { tg.e.by = null; tg.e.m = 'scare'; tg.e.t = 2; tg.e.fx = a.x; tg.e.fz = a.z; } return go(a, 0, a.face); }
      return go(a, d.speed * (1.07 - 0.03 * Math.max(0, 5 - e.t)), to(a, tg.x + Math.sin(tg.face) * Math.min(2, dd * 0.2), tg.z + Math.cos(tg.face) * Math.min(2, dd * 0.2))); }
    if ((e.scan -= dt) <= 0) { e.scan = rnd(1.2, 2.4);
      if (SCAV[a.sp] && e.hun > 0.35) { let c = null, cd = 42; for (const b of list) if (b.st === 'dead' && !b.special && !b.looted) { const q = hyp(b.x - a.x, b.z - a.z), other = list.some(o => o !== a && o.e && o.e.m === 'feed' && o.e.tg === b && (o.d.big || o.sp !== a.sp) && !(o.sp === 'vulture')); if (q < cd && !other) { cd = q; c = b; } } if (c) { e.m = 'feed'; e.t = rnd(20, 34) + cd / 2; e.tg = c; return go(a, 1.6, to(a, c.x, c.z)); } }
      if (e.hun > 0.6 && e.cd <= 0 && dist > 9) { let c = null, cd = 36; for (const b of list) if (alive(b) && !b.special && prey.includes(b.sp) && !(b.e && b.e.by) && !b.fly) { const q = hyp(b.x - a.x, b.z - a.z) * (b.hp < b.hpMax ? 0.6 : 1); if (q < cd) { cd = q; c = b; } } if (c) { e.m = 'stalk'; e.t = 26; e.tg = c; return go(a, 1.4, to(a, c.x, c.z)); } } }
    if (!night && h > 10.5 && h < 15.5 && a.st === 'idle' && Math.random() < dt * 0.05 && dist > 12) { e.m = 'rest'; e.t = rnd(20, 60); return go(a, 0, a.face); }
    return null; }
  // --- 풀 뜯는 짐승의 하루
  if (GRAZER[a.sp]) {
    if (e.m === 'drinkgo') { const w = e.wat; if (!w || e.t <= 0) { e.m = null; return null; } if (hyp(w[0] - a.x, w[1] - a.z) < 1.1) { e.m = 'drink'; e.t = rnd(9, 17); } return go(a, d.speed * 0.17, to(a, w[0], w[1])); }
    if (e.m === 'drink') { if (e.t <= 0) { e.m = null; e.drank = S().day + (h > 12 ? 0.5 : 0); a.st = 'idle'; a.t = 0; return null; } return go(a, 0, a.face); }
    if (e.m === 'rest') { if (e.t <= 0 || a.alert > 0.3) { e.m = null; a.st = 'idle'; a.t = 1; return null; } return go(a, 0, a.face); }
    if ((e.scan -= dt) <= 0) { e.scan = rnd(2, 4); const ld = e.lead; if (ld && alive(ld)) { if (hyp(ld.x - a.x, ld.z - a.z) > 10 || Math.random() < 0.3) a.home = [ld.x + (e.ox || 0), ld.z + (e.oz || 0)]; if (ld.e && (ld.e.m === 'drinkgo' || ld.e.m === 'drink') && e.m !== 'drink') { const w = ld.e.wat; if (w) { e.wat = [w[0] + (e.ox || 0) * 0.4, w[1] + (e.oz || 0) * 0.4]; e.m = 'drinkgo'; e.t = 40; } } if (ld.e && ld.e.m === 'rest' && Math.random() < 0.6) { e.m = 'rest'; e.t = rnd(20, 50); return go(a, 0, a.face); } }
      const thirsty = (h > 5.3 && h < 8) || (h > 16.5 && h < 19.2), key = S().day + (h > 12 ? 0.5 : 0); if (thirsty && e.drank !== key && !e.lead && Math.random() < 0.5 && water(a)) { e.m = 'drinkgo'; e.t = 60; return go(a, d.speed * 0.17, to(a, e.wat[0], e.wat[1])); }
      if ((night || (h > 11.5 && h < 14.5)) && a.st === 'idle' && a.alert < 0.2 && Math.random() < 0.16) { e.m = 'rest'; e.t = rnd(25, 80); return go(a, 0, a.face); } } }
  return null; };
function bird(a, dt, t, dist, list, h) { const e = a.e, tg = e.tg;
  if (e.m === 'soar') { if (!tg || tg.st !== 'dead' || (e.t <= 0 && e.down)) { e.m = 'leave'; e.t = 9; return go(a, 7, a.face); } a.fly = 1; a.glide = 1; const pd = hyp(tg.x - P().x, tg.z - P().z), dd = hyp(tg.x - a.x, tg.z - a.z);
    if (e.t <= 0 && pd > 11 && !list.some(o => o.e && o.e.m === 'feed' && o.e.tg === tg && o.sp !== 'vulture')) { if (dd > 5.5 && a.fh > 5) { a.fh = 5; } if (dd < 1.6) { a.fly = 0; a.glide = 0; a.fh = 0; e.m = 'feed'; e.t = rnd(30, 55); sfx('flap', { x: a.x, z: a.z, vol: 0.6 }); return go(a, 0, a.face); } a.fh = Math.max(0.6, Math.min(a.fh, dd * 0.7)); return go(a, 5, to(a, tg.x, tg.z)); }
    if (e.t <= 0) e.t = 3; const an = Math.atan2(a.x - tg.x, a.z - tg.z) + 0.5, r = 11; return go(a, 6.4, to(a, tg.x + Math.sin(an) * r, tg.z + Math.cos(an) * r)); }
  if (e.m === 'feed') { if (e.t <= 0 || !tg || tg.st !== 'dead' || dist < 7) { e.m = 'leave'; e.t = 9; a.fly = 1; a.fh = 13; e.tg = null; sfx('flap', { x: a.x, z: a.z }); return go(a, 7, Math.atan2(a.x - P().x, a.z - P().z)); } const dd = hyp(tg.x - a.x, tg.z - a.z); return go(a, dd > 0.8 ? 0.7 : 0, to(a, tg.x, tg.z)); }
  if (e.m === 'leave') { a.fly = 1; a.glide = 0; a.fh = 15; if (e.t <= 0) { if (a.guest) a.st = 'gone'; else { e.m = null; a.fly = 0; a.fh = 0; a.st = 'idle'; a.t = 2; } return null; } return go(a, 7.5, a.face + Math.sin(t * 0.6) * 0.02); }
  if ((e.scan -= dt) <= 0) { e.scan = 3; if (h > 5.5 && h < 19) for (const b of list) if (b.st === 'dead' && !b.looted && b.deadT > 10 && b.deadT < 150 && hyp(b.x - a.x, b.z - a.z) < 60) { e.m = 'soar'; e.t = rnd(5, 10); e.tg = b; e.down = 0; a.fly = 1; a.fh = 11; return go(a, 5, to(a, b.x, b.z)); } }
  return null; }

// ------------------------------------------------------------------ 하늘의 손님 · 밤의 울음
let gT = 4, hT = 30;
Eco.tick = function (dt) { if (OFF || Game.mode !== 'play' || !S() || !S().hero) return; const p = P(), h = S().time % 24, L = C.wild();
  if ((gT -= dt) <= 0) { gT = 4; if (h > 6 && h < 18.5 && p.x < 1000 && !Game.cineOn && L.length < 18) { const c = L.find(b => b.st === 'dead' && !b.looted && !b.special && !b.vis2 && b.deadT > 14 && b.deadT < 110 && !GONE[b.sp] && hyp(b.x - p.x, b.z - p.z) < 60), v = L.filter(b => b.sp === 'vulture' && alive(b)).length;
      if (c && v < 2) { c.vis2 = 1; const an = Math.random() * 6.28, n = 1 + (Math.random() < 0.5 ? 1 : 0); for (let i = 0; i < n; i++) { const a = C.spawn('vulture', c.x + Math.sin(an + i) * 34, c.z + Math.cos(an + i) * 34, {}); a.guest = 1; a.fly = 1; a.fh = 13 + i * 2; a.fy = a.fh; a.glide = 1; const e = mem(a); e.m = 'soar'; e.tg = c; e.t = rnd(9, 15) + i * 3; a.st = 'eco'; a.face = to(a, c.x, c.z); } } } }
  if ((hT -= dt) <= 0) { hT = rnd(40, 90); if ((h > 20.5 || h < 4.5) && p.x < 1000 && !Game.cineOn && !(G.UI && G.UI.busy())) { const w = L.find(b => alive(b) && (b.sp === 'wolf' || b.sp === 'jackal') && hyp(b.x - p.x, b.z - p.z) < 75); if (w) sfx('howl', { x: w.x, z: w.z, range: 90, vol: 0.45, pitch: w.sp === 'jackal' ? 1.35 : 1 }); } } };
const GONE = { partridge: 1, dove: 1, ibis: 1, heron: 1, goose: 1, vulture: 1, hyrax: 1, mongoose: 1, tortoise: 1, monitor: 1 };
const up0 = EP.update; EP.update = function (dt) { const r = up0 ? up0.apply(this, arguments) : undefined; try { Eco.tick(typeof dt === 'number' && dt < 0.2 ? dt : 1 / 60); } catch (e) { console.error('eco', e); } return r; };
/* one line for the relationship page and the focus menu: what this animal is up to */
Eco.beast = a => { if (!a) return ''; if (a.st === 'dead') return a.eco ? '들짐승에게 잡힌 짐승이에요' : ''; if (a.st === 'eco') return { prey: '쫓기고 있어요!', scare: '놀라서 달아나요', stalk: '무언가를 노리고 있어요', rush: '사냥하고 있어요', feed: '먹이를 먹고 있어요', rest: '엎드려 쉬고 있어요', pant: '숨을 고르고 있어요', drinkgo: '물 마시러 가고 있어요', drink: '물을 마시고 있어요', soar: '하늘을 돌고 있어요', leave: '날아가고 있어요' }[a.em] || ''; return a.st === 'alert' ? '무언가 들은 듯해요' : ''; };
})(window.G);
