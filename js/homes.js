/* 약속의 길 — 마을 집에 들어가기 (v18.14)
   애굽의 성읍·서쪽 마을·남쪽 마을 집 앞에서 「집에 들어가기」. 집집마다 사는 사람과 살림이 달라요:
   빵 굽는 집 · 베 짜는 집 · 토기장이 집 · 저녁 밥상이 차려진 집 · 아이들이 노는 집.
   안에서: 짚자리에서 잠깐 쉬기, 물항아리(물 마시기 · 내 항아리 채우기), 그 집의 일 거들기, 문으로 나가기.
   방은 지도 바깥쪽 한 곳에 하나 지어 두고, 들어갈 때마다 그 집의 살림으로 바꿔 보여 줘요 (지붕은 열어 두어 카메라가 위에서 봐요). */
'use strict';
(function (G) {
const Game = G.Game, EP = G.EP && G.EP.joseph; if (!EP) return;
const S = () => Game.S(), P = () => Game.P, sfx = (n, o) => G.Audio && G.Audio.sfx(n, o);
const hash = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0) / 4294967296; };
const Ho = G.Homes = {};
const RW = 7.2, RD = 6.2, WH = 2.8; // room width (x) · depth (z) · wall height
const CAND = [[226, -226], [-226, 226], [226, 0], [0, -228], [-228, -226]];
let IX = CAND[0][0], IZ = CAND[0][1], IY = 0;
const inRoom = (x, z) => Math.abs(x - IX) < RW / 2 + 0.6 && Math.abs(z - IZ) < RD / 2 + 0.6;

// ------------------------------------------------------------------ the room, built once at world build (somewhere nobody walks)
const pb = EP.build; EP.build = function (W, G2) { for (const k in DOORS) delete DOORS[k]; if (pb) pb.apply(this, arguments); try {
  let best = null; for (const [cx, cz] of CAND) { let lo = 1e9, hi = -1e9; for (let i = 0; i <= 6; i++) for (let j = 0; j <= 6; j++) { const h = W.heightAt(cx - 5 + i * 10 / 6, cz - 5 + j * 10 / 6); lo = Math.min(lo, h); hi = Math.max(hi, h); }
    const wl = W.water ? W.water.level : -99; if (lo < wl + 0.3) continue; if (!best || hi - lo < best[2]) best = [cx, cz, hi - lo, hi]; }
  if (best) { IX = best[0]; IZ = best[1]; IY = best[3] + 0.25; }
  const y0 = IY - 4, y1 = IY + WH + 0.4, hw = RW / 2, hd = RD / 2;
  W.addCol({ x: IX, z: IZ + hd + 0.15, w: RW + 0.6, d: 0.3, y0, y1 }); W.addCol({ x: IX - hw - 0.15, z: IZ, w: 0.3, d: RD + 0.6, y0, y1 }); W.addCol({ x: IX + hw + 0.15, z: IZ, w: 0.3, d: RD + 0.6, y0, y1 });
  W.addCol({ x: IX - (hw + 0.7) / 2 - 0.35, z: IZ - hd - 0.15, w: hw - 0.7 + 0.3, d: 0.3, y0, y1 }); W.addCol({ x: IX + (hw + 0.7) / 2 + 0.35, z: IZ - hd - 0.15, w: hw - 0.7 + 0.3, d: 0.3, y0, y1 });
  W.addCol({ x: IX, z: IZ - hd - 0.9, w: 1.6, d: 0.3, y0, y1 }); // the doorway leads nowhere: the door itself takes you out
  for (const [x, z, r] of [[-2.5, 2.2, 0.55], [2.9, -2.0, 0.45], [0.3, 0.5, 0.75]]) W.addCol({ x: IX + x, z: IZ + z, r, y0, y1: IY + 0.9 });
} catch (e) { console.error('homes', e); } };
const fl0 = EP.floor; EP.floor = function (x, z, s) { if (inRoom(x, z)) return IY; return fl0 ? fl0.apply(this, arguments) : null; };

// ------------------------------------------------------------------ meshes: the room and each kind of household
const MESH = {}; const mk = (k, fn) => MESH[k] || (MESH[k] = (() => { const g = new G.GB(k.length * 9 + 11); fn(g); return G.R.mesh(g); })());
const WALL = 0xdcc8a4, BAND = 0x9a6a40, FLOOR = 0xb89a70, WOOD = 0x7a5a3a;
function room(g) { const hw = RW / 2, hd = RD / 2;
  g.box(RW + 0.6, 0.3, RD + 0.6, { at: [0, -0.15, 0], c: FLOOR }); g.box(RW + 0.6, 4, RD + 0.6, { at: [0, -2.3, 0], c: 0xa88a60 }); // packed-earth floor on a plinth
  const wall = (x, z, w, d) => { g.box(w, WH, d, { at: [x, WH / 2, z], b: -3, c: (px, py) => py < 0.32 ? BAND : WALL }); };
  wall(0, hd + 0.15, RW + 0.6, 0.3); wall(-hw - 0.15, 0, 0.3, RD + 0.6); wall(hw + 0.15, 0, 0.3, RD + 0.6);
  wall(-(hw + 0.7) / 2 - 0.35, -hd - 0.15, hw - 0.7 + 0.3, 0.3); wall((hw + 0.7) / 2 + 0.35, -hd - 0.15, hw - 0.7 + 0.3, 0.3);
  g.box(1.6, 0.4, 0.34, { at: [0, WH - 0.2, -hd - 0.15], c: WALL }); // lintel over the doorway
  /* (no roof and no beams: the camera looks down into the room) */
  for (const x of [-1.6, 1.6]) g.box(0.7, 0.35, 0.34, { at: [x, 2.05, hd + 0.15], c: 0x3a3028 }); // window slits
  g.box(2.6, 0.03, 1.8, { at: [0.3, 0.02, 0.4], c: (x, y, z) => Math.floor((x + 3) * 4) % 3 ? 0x9a3a2e : 0x2c5aa0 }); // a woven rug
  g.box(0.95, 0.08, 2.0, { at: [-2.5, 0.05, 1.9], c: 0xc8a868 }); g.box(0.6, 0.1, 0.3, { at: [-2.5, 0.12, 2.75], c: 0xe8dcc0 }); // sleeping mat and pillow
  g.lathe([[0.1, 0], [0.34, 0.2], [0.4, 0.6], [0.24, 0.95], [0.2, 1.05]], 12, { at: [2.9, 0, -2.0], c: 0xb5673a }); // the big water jar
  g.box(2.2, 0.06, 0.4, { at: [0.6, 1.5, hd - 0.2], c: WOOD }); for (let i = 0; i < 4; i++) g.lathe([[0.05, 0], [0.13, 0.08], [0.14, 0.2], [0.08, 0.28]], 8, { at: [-0.2 + i * 0.55, 1.53, hd - 0.2], c: [0xb5673a, 0xc0784a, 0x8a5a3a, 0xd8c49a][i] }); // shelf with pots
  g.cyl(0.08, 0.1, 0.08, 8, { at: [1.5, 1.58, hd - 0.2], c: 0xc8a040 }); }
const TYPE = {
  ruin: { n:'빈집' },
  bake: { n: '빵 굽는 집', model(g) { g.sph(0.75, 10, 6, { at: [2.4, 0.2, 2.1], s: [1, 0.9, 1], c: 0xb8865a }); g.box(0.4, 0.3, 0.1, { at: [2.4, 0.35, 1.4], c: 0x2a1a10 }); g.box(1.2, 0.75, 0.7, { at: [0.3, 0.38, 0.5], c: WOOD }); for (let i = 0; i < 4; i++) g.sph(0.14, 7, 5, { at: [-0.1 + i * 0.27, 0.8, 0.5], s: [1, 0.55, 1], c: 0xd8a060 }); },
    act: { label: '빵 굽기 돕기', give: 'bread', msg: '반죽을 치대고 화덕에 붙였어요 · 갓 구운 빵을 하나 받았어요' } },
  loom: { n: '베 짜는 집', model(g) { for (const x of [-0.9, 0.9]) g.cyl(0.05, 0.06, 1.9, 6, { at: [x - 0.2, 0.95, 2.3], c: WOOD }); g.cyl(0.05, 0.05, 1.9, 6, { at: [-0.2, 1.85, 2.3], rz: Math.PI / 2, c: WOOD }); g.box(1.7, 1.4, 0.02, { at: [-0.2, 1.05, 2.3], c: 0xece2c8 }); g.box(1.2, 0.7, 0.7, { at: [0.3, 0.35, 0.5], c: WOOD }); g.sph(0.2, 6, 5, { at: [0.2, 0.82, 0.5], c: 0xe8dcc0 }); },
    act: { label: '베 짜기 돕기', give: 'thread', msg: '북을 넘기며 몇 줄 짰어요 · 실 한 타래를 받았어요' } },
  potter: { n: '토기장이 집', model(g) { g.cyl(0.45, 0.5, 0.5, 12, { at: [0.3, 0.25, 0.5], c: WOOD }); g.cyl(0.3, 0.3, 0.06, 12, { at: [0.3, 0.53, 0.5], c: 0x8a6a4a }); g.lathe([[0.05, 0], [0.16, 0.1], [0.18, 0.24], [0.1, 0.34]], 10, { at: [0.3, 0.56, 0.5], c: 0xa86a42 }); for (let i = 0; i < 5; i++) g.lathe([[0.06, 0], [0.18, 0.12], [0.2, 0.3], [0.1, 0.42]], 8, { at: [2.0 + (i % 3) * 0.45, 0, 1.6 + Math.floor(i / 3) * 0.5], c: 0xc0784a }); },
    act: { label: '토기 빚기 돕기', silver: 3, msg: '물레를 돌려 작은 단지 하나를 빚었어요 · 일삯으로 은 3을 받았어요' } },
  family: { n: '밥상이 차려진 집', model(g) { g.box(1.6, 0.4, 0.9, { at: [0.3, 0.2, 0.5], c: WOOD }); for (let i = 0; i < 5; i++) g.cyl(0.14, 0.1, 0.06, 8, { at: [-0.3 + i * 0.3, 0.43, 0.5 + (i % 2 ? 0.2 : -0.2)], c: [0xc0784a, 0xd8c49a, 0x9a5a2a, 0x6e9a3a, 0xd8a43a][i] }); for (const x of [-0.7, 1.3]) g.box(0.5, 0.06, 0.5, { at: [x, 0.03, 0.5], c: 0xb8483a }); g.sph(0.4, 8, 6, { at: [2.4, 0.15, 2.1], s: [1, 0.5, 1], c: 0x5a4a3a }); },
    act: { label: '함께 밥 먹기', meal: true, msg: '「어서 앉으세요!」 · 한 상에 둘러앉아 배불리 먹었어요 · 체력과 기력이 차올라요' } },
  kids: { n: '아이들이 노는 집', model(g) { for (let i = 0; i < 3; i++) g.sph(0.12, 8, 6, { at: [-0.4 + i * 0.6, 0.12, 0.2 + i * 0.3], c: [0xc04a3a, 0x2c5aa0, 0xe5b552][i] }); g.box(0.3, 0.18, 0.12, { at: [1.1, 0.12, 1.2], c: WOOD }); g.cyl(0.03, 0.03, 0.2, 5, { at: [1.1, 0.25, 1.2], c: WOOD }); g.box(1.2, 0.7, 0.7, { at: [0.3, 0.35, -0.6], c: WOOD }); g.sph(0.4, 8, 6, { at: [2.4, 0.15, 2.1], s: [1, 0.5, 1], c: 0x5a4a3a }); },
    act: { label: '아이들과 놀기', mind: 20, msg: '공 던지기·숨바꼭질 한 판! 아이들이 깔깔 웃어요 · 마음이 가벼워졌어요 (정신력 +20)' } },
};
TYPE.mine = { n: '요셉의 집', model(g) { g.box(1.1, 0.45, 2.1, { at: [-2.5, 0.22, 1.9], c: 0x8a6440 }); g.box(1.0, 0.12, 2.0, { at: [-2.5, 0.5, 1.9], c: 0xece2c8 }); g.box(0.7, 0.14, 0.32, { at: [-2.5, 0.6, 2.7], c: 0xd8c8a8 });
    g.box(0.9, 0.55, 0.55, { at: [2.4, 0.28, 2.3], c: 0x8a5a32 }); g.box(0.94, 0.12, 0.59, { at: [2.4, 0.6, 2.3], c: 0x6e4424 }); g.box(0.12, 0.12, 0.04, { at: [2.4, 0.46, 2.0], c: 0xc8a040 });
    g.box(1.4, 0.7, 0.7, { at: [0.3, 0.35, 0.5], c: 0x7a5a3a }); for (let i = 0; i < 3; i++) g.cyl(0.05, 0.05, 0.5, 6, { at: [0.88, 0.75 + (i === 2 ? 0.08 : 0), 0.38 + (i % 2) * 0.12 + (i === 2 ? 0.06 : 0)], rx: Math.PI / 2, c: 0xe8dcb8 }); g.cyl(0.08, 0.1, 0.08, 8, { at: [-0.3, 0.76, 0.75], c: 0xc8a040 }); } /* v18.34 the scrolls at the end of the table, so the supper has room */, act: null };
TYPE.mineMeal = { n: '요셉의 집', model(g) { /* v18.34 the same room with the table cleared for supper (scrolls and ink put away) */ g.box(1.1, 0.45, 2.1, { at: [-2.5, 0.22, 1.9], c: 0x8a6440 }); g.box(1.0, 0.12, 2.0, { at: [-2.5, 0.5, 1.9], c: 0xece2c8 }); g.box(0.7, 0.14, 0.32, { at: [-2.5, 0.6, 2.7], c: 0xd8c8a8 });
    g.box(0.9, 0.55, 0.55, { at: [2.4, 0.28, 2.3], c: 0x8a5a32 }); g.box(0.94, 0.12, 0.59, { at: [2.4, 0.6, 2.3], c: 0x6e4424 }); g.box(0.12, 0.12, 0.04, { at: [2.4, 0.46, 2.0], c: 0xc8a040 });
    g.box(1.4, 0.7, 0.7, { at: [0.3, 0.35, 0.5], c: 0x7a5a3a }); } /* v18.34 the scrolls at the end of the table, so the supper has room */, act: null };
const TYPES = Object.keys(TYPE).filter(k => k !== 'mine' && k !== 'mineMeal');
Ho.TYPE = TYPE; Ho.room = () => ({ x: IX, z: IZ, y: IY, w: RW, d: RD, h: WH }); Ho.mk = mk; /* v18.23 rooms.js adds shops, a senet room, a scribe school, a healer and room layouts */
/* v18.22 Joseph's house (the vizier's house) can be entered too: his bed and his chest are inside */
const ord = () => Game.stepOrder(), afterStep = k => { const o = ord(), s = S(); return !!s && o.indexOf(s.step) >= o.indexOf(k); };
const MINE = { id: 'jhouse', n: '요셉의 집', x: 10, z: -144, r: 9, homes: [[10, -144, 0]], folk: [], mine: true, when: () => afterStep('c5_patrol') };
const KEEPH = { id: 'keeperH', n: '간수 숙소', x: -20, z: 8.6, r: 9, homes: [[-20, 8.6, 0]], folk: [], open: true, when: () => afterStep('c5_patrol') }; /* v18.37 the house in the prison yard */
const allV = () => (EP.villages || []).concat([MINE, KEEPH], (G.Cy && G.Cy.extraV) || [], Ho.retreats||[]); /* v18.24 (+ lone houses whose painted door is a real door now, city.js) */
{ const b = (EP.stations || []).find(s => s.id === 'bJos'); if (b) b.on = () => false; } // his bed now stands inside his house
const houseKey = (v, i) => v.id + ':' + i;
const typeOf = (v, i) => v.retreat ? 'ruin' : v.mine ? 'mine' : Ho.typeOf ? Ho.typeOf(v, i, TYPES, hash(houseKey(v, i))) : TYPES[Math.floor(hash(houseKey(v, i)) * TYPES.length)];
Ho.houseKey = houseKey; Ho.ownerOf = (v, i) => ownerOf(v, i); Ho.allV = () => allV();

// ------------------------------------------------------------------ going in and out
const cur = () => S().flags.inHouse || null;
function ownerOf(v, i) { return (v.folk || []).find(f => (f.home || 0) === i); }
// One classification for door prompts, answers, addresses, signs and map.
// A family oven is private. A baker's workshop is open to visitors.
const OPEN_TYPES = new Set(['shop','loom','potter','senet','school','healer','keep']);
Ho.describe = function(v,i) {
  const t=typeOf(v,i), bakery=t==='bake' && v.folk?.some(f=>(f.home||0)===i && f.role==='baker');
  const open=!!(v.open || OPEN_TYPES.has(t) || bakery);
  const kind=v.mine ? 'mine' : open ? 'public' : 'private';
  const title=v.mine || v.open ? v.n : open ? (bakery ? '빵집' : TYPE[t].n) : whoOf(v,i);
  return {kind,title,t,k:houseKey(v,i)};
};
const DOORS = {};
function doorOf(v, i) { const k = houseKey(v, i); if (DOORS[k] !== undefined) return DOORS[k]; const W = Game.W(), hm = v.homes[i]; let best = null, bd = 1e9;
  const seen = new Set(); for (const ox of [-5, 0, 5]) for (const oz of [-5, 0, 5]) for (const c of W.near(hm[0] + ox, hm[1] + oz)) seen.add(c); // the house may stand a few steps from the home spot
  for (const c of seen) { if (!c.on || c.t !== 'b' || c.hw < 1.8 || c.hd < 1.5) continue; const d = Math.hypot(c.x - hm[0], c.z - hm[1]); if (d < bd && d < 7.5) { bd = d; best = c; } }
  if (!best) return (DOORS[k] = null); const a = Math.atan2(best.sa, best.ca), ox = Math.sin(a), oz = Math.cos(a), x = best.x + ox * (best.hd + 0.06), z = best.z + oz * (best.hd + 0.06);
  return (DOORS[k] = { k, x, z, a, y: W.heightAt(x, z), fx: x + ox * 0.95, fz: z + oz * 0.95 }); }
const pop = (t, sub, ic) => G.UI.pop ? G.UI.pop(t, sub, ic) : G.UI.toast(sub ? t + ' · ' + sub : t);
const whoOf = (v, i) => { if (v.mine) return '내 집'; const ow = ownerOf(v, i); return ow ? ow.name.split(' ').pop() + '네' : '이웃집'; };
const FAM = ['할머니', '할아버지', '어머니', '맏딸', '아들'];
function famHome(v, i) { if (v.mine) return null; const k = houseKey(v, i), h = S().time % 24; if (h < 7 || h > 21.5) return null; return FAM[Math.floor(hash(k + 'who') * FAM.length)]; } /* v18.35 by day somebody is always home */
/* v18.40 who is home right now, and may a man who is not family come in?
   A woman on her own (or only women) does not let a visitor in; with a child at home, or her husband back, she does. A child alone doesn't open the door either. */
const FAMG = { 할머니: 'woman', 할아버지: 'man', 어머니: 'woman', 맏딸: 'woman', 아들: 'kid' };
function household(v, i, d) { const out = [], k = houseKey(v, i), h = S().time % 24, ow = ownerOf(v, i), real = d && ownerNearReal(v, i, d);
  if (real?.home && ow) { const pr = G.Persona && G.Persona.of(ow.id); out.push({ who: ow.name, g: ow.age === 'kid' || (pr && pr.age === 'kid') ? 'kid' : (pr ? pr.fem : /어머니|아내|딸|할머니|여인|아주머니/.test(ow.name)) ? 'woman' : 'man' }); }
  const fm = famHome(v, i); if (fm) out.push({ who: fm, g: FAMG[fm] || 'woman' });
  if (h >= 7 && h < 19.5 && hash(k + 'kids') < 0.55) out.push({ who: '아이들', g: 'kid' });
  // Every household has a supper window, including addresses without a
  // scheduled street actor. Before dawn an empty home still stays closed.
  if (h>=17.5 && h<21 && (h>=18.75 || hash(k+'man')<.75) && !out.some(o=>o.g==='man')) out.push({ who: '바깥양반', g: 'man' });
  return out; }
function mayEnter(v, i, d) {
  if (Ho.describe(v,i).kind!=='private') return true;
  if (!d || isNightH()) return false; const L = household(v, i, d); if (!L.length) return false; if (L.some(o => o.g === 'man')) return true; return L.some(o => o.g === 'kid') && L.some(o => o.g === 'woman'); }
Ho.household = (v, i) => household(v, i, doorOf(v, i)); Ho.mayEnter = (v, i) => mayEnter(v, i, doorOf(v, i));
function ownerNear(v, i, d) { if (v.mine || v.open) return { home: true, me: true }; const f0 = ownerNearReal(v, i, d); if (f0) return f0; const fm = famHome(v, i); return fm ? { home: true, fam: fm } : null; }
function ownerNearReal(v, i, d) { const ow = ownerOf(v, i), n = ow && Game.ENT.npcs[ow.id]; if (!n || !n.vis && !n.schedHidden) return null; const hm = v.homes[i];
  if (n.schedHidden && Math.hypot(n.x - hm[0], n.z - hm[1]) < 6.5) return { n, home: true }; /* v18.34 (gone in through the door, which is a few steps from the middle) */ if (n.vis && !n.schedHidden && Math.hypot(n.x - d.x, n.z - d.z) < 9) return { n, home: false }; return null; }
/* v18.34 at night (9 pm – 6 am) nobody opens the door to a visitor, not even for the vizier: you may knock, but you stay outside */
const isNightH = () => { const h = S().time % 24; return h >= 21 || h < 6; };
Ho.night = isNightH;
function nearDoor() { const s = S(), p = P(); let best = null, bd = 1e9; for (const v of allV()) { if (v.when && !v.when(s)) continue; if (Math.hypot(v.x - p.x, v.z - p.z) > v.r + 12) continue;
    v.homes.forEach((hm, i) => { const d = doorOf(v, i); if (!d) return; const dd = Math.hypot(d.fx - p.x, d.fz - p.z); if (dd < bd) { bd = dd; best = [v, i, d]; } }); }
  return best && bd <= 2.3 ? best.concat([bd]) : null; }
Ho.door = (v, i) => doorOf(v, i); // (for checking)
Ho.setDoor = (k, d) => { DOORS[k] = d; }; /* v18.24 city.js knows the exact painted door of the houses it registers */
function doorAction(v,i,d,bd) {
  const {kind,t,title}=Ho.describe(v,i), priv=kind==='private', r=Ho.doors?.threshold(d);
  if(!r || Math.abs(P().y-r.floor)>1.58)return null;
  const u=priv ? -.067 : .08, out=.566;
  const si=Math.sin(r.a), co=Math.cos(r.a);
  // The landing must be reached from the street, never a roof or the side wall.
  if((P().x-r.x)*si+(P().z-r.z)*co<.17)return null;
  const post={x:r.x+u*co+out*si,z:r.z-u*si+out*co,face:r.a+Math.PI};
  // Looking straight at the latch from the landing is intentional. A
  // passer-by shouldn't steal the button. Turning to them restores talk.
  const dx=r.x-P().x,dz=r.z-P().z;
  const aim=(Math.sin(P().face)*dx+Math.cos(P().face)*dz)/(Math.hypot(dx,dz)||1);
  const focus=G.clamp((1.21-bd)/.89,0,1)*G.clamp((aim-.668)/.241,0,1);
  const away=G.clamp((.56-aim)*1.92,0,1);
  return {d:bd-.93-.86*focus+.45*away,label:priv?'문 두드리기 · '+title:'',
    x:r.x,z:r.z,yAbs:r.floor+1.26, key:'house',approach:out,post,noMagnet:true,prepare:()=>Ho.doors.prepare(d),
    use:()=>{
      const s=S();
      if(cur() || G.UI.busy() || v.when && !v.when(s))return;
      const ow=ownerOf(v,i), visit={v:v.id,i,t,kind,x:d.fx,z:d.fz,f:d.a,
        ow:ow?.name||null,age:ow?.age||null,L:v.retreat?'plain':Ho.layoutOf ? Ho.layoutOf(v,i) : 'plain'};
      Ho.doors.request(v,d,visit,()=>{
        if(v.retreat)return;
        if(v.mine) pop('요셉의 집','잠자리 · 개인 창고','house');
        else if(kind==='public') pop(title,TYPE[t]?.act?.label || v.n,'house');
        else pop(title,TYPE[t].n,'house');
      });
    }};
}
// Use the actual movement vector after the normal input locks and camera rotation.
// A glance, drifting into the door or walking parallel to it cannot open it.
Ho.pushDoor=function(dx,dz) {
  const D=Ho.doors,p=P();
  if(!D || Game.EP()!==G.EP.joseph || cur() || D.outside() || D.pending() || Game.cineOn ||
    !p.grounded || p.ride || p.swim || p.carry || p.climb || p.atk || p.magnet ||
    G.Phys?.held || S().q?.riding || Game.inCave?.() || G.DW?.on?.() || G.Byblos?.inBy?.())return;
  if(G.pushWicket?.(p,dx,dz))return;
  const nd=nearDoor();
  if(!nd)return;
  const [v,i,d,bd]=nd;
  if(bd>1.75 || dx*Math.sin(d.a)+dz*Math.cos(d.a)>-.54 || Ho.describe(v,i).kind==='private')return;
  doorAction(v,i,d,bd)?.use();
};
// Scripted knocks use the same approach and consent flow as the action button.
Ho.enter=function(v,i) {
  const d=doorOf(v,i), p=P();
  if(!d || cur() || Ho.doors?.outside() || Ho.doors?.pending() || Game.cineOn ||
    G.UI.busy() || p.act || p.climb || p.ride || p.swim || v.when && !v.when(S()))return;
  const dist=Math.hypot(p.x-d.fx,p.z-d.fz);
  if(dist<=2.3 && Ho.describe(v,i).kind==='private')Game.useAction(doorAction(v,i,d,dist));
};
Ho.point = (h,x,z) => Ho.doors?.point(h,x,z) || [IX+x, IZ+z];
const HOSTLOOK=()=>(EP.villages||[]).flatMap(v=>v.folk||[]).filter(f=>f.look && f.age!=='kid');
Ho.answer=function(v,i) {
  const L=Ho.household(v,i);
  if(!Ho.mayEnter(v,i)){
    if(isNightH())return {no:'밤이 깊어 대답이 없어요. 아침에 다시 와 보세요.'};
    if(!L.length)return {no:'안에서 아무 소리도 들리지 않아요.'};
    if(L.every(o=>o.g==='kid'))return {no:'“어른들이 오시면 다시 와 주세요.”'};
    return {no:'“지금은 손님을 맞기 어려워요. 저녁 일곱 시쯤 다시 오세요.”'};
  }
  const host=L.find(o=>o.g!=='kid'), ow=ownerOf(v,i);
  if(!host)return {no:'안에서 대답이 없어요.'};
  const ofOwner=ow && ow.name===host.who;
  const name=ofOwner ? ow.name : (ow ? ow.name.split(' ').pop()+'네 ' : '이웃집 ')+host.who;
  return {name,own:!!ofOwner,fem:host.g==='woman',elder:/할머|할아/.test(host.who)};
};
Ho.restoreHost=(v,i)=>Ho.placeHost(v,cur());
Ho.placeHost=function(v,h,post) {
  if(!h || v.mine || v.open)return;
  dropHost();
  const ow=ownerOf(v,h.i), guest=h.guest;
  const adult=HOSTLOOK(), visible=f=>f && Game.npc(f.id)?.vis && !Game.npc(f.id)?.schedHidden;
  const suitable=(f)=> f.id!==ow?.id && (!guest || !!G.Persona?.of(f.id)?.fem===guest.fem);
  const matches=adult.filter(suitable), older=matches.filter(f=>f.age==='old');
  const pool=guest?.elder && older.length ? older : matches.length ? matches : adult;
  const real=ow?.look && !visible(ow) && (!guest || guest.own);
  const f=real ? ow : pool[Math.floor(hash(houseKey(v,h.i)+'inside')*pool.length)];
  if(!f)return;
  const [x,z]=post || Ho.point(h,1.9,1.1);
  const name=guest?.name || (real ? ow.name : h.kind==='public' ? '일손을 돕는 이' : '집주인');
  const n=Game.spawnNPC({id:'hHost',name,look:f.look,x,z,face:h.inPlace ? h.f : Math.PI,
    fixed:true,noTag:!!post,scale:1,show:()=>!real || !visible(ow),
    chat:h.kind==='public'?['필요한 것이 있으면 둘러보세요.','안쪽에 자리가 있어요.']:
      ['편히 쉬다 가세요.','목이 마르시면 저기 물항아리가 있어요.','식구들이 오면 들르셨다고 전할게요.']});
  if(n) { n.y=Ho.doors?.floor(h) ?? IY; n.dyHost=1; n.vis=n.col.on=true; n.noTalkNow=!!post; }
  return n;
};
function dropHost() { if (Game.ENT && Game.ENT.npcs.hHost) Game.removeNPC('hHost'); }
Ho.dropHost = dropHost;
Ho.leave = function () { const h = cur(); if (!h) return; if (h.lockReq) { Ho.lockUp(); return; } // Old remote-room saves keep their original exit.
  if(h.inPlace){G.UI.toast('열린 문으로 걸어 나가세요.');return;}
  G.UI.fade(() => { dropHost(); S().flags.inHouse = null; Game.teleport(h.x, h.z, h.f); if (Game.CAM) { Game.CAM.yaw = h.f + Math.PI; Game.CAM.cDist = undefined; } sfx('door', { vol: 0.5, pitch: 0.9 }); }, () => { }); };
Ho.inside = () => !!cur();
/* 문단속 — a little scene: Joseph steps out, pulls the door shut, slides the outer bar across (click), tests it once, and the
   family's thanks follow. The camera watches from the side of the doorway. */
Ho.lockUp = function () { const h = cur(); if (!h || UI_busy()) return; const v = allV().find(q => q.id === h.v), d = v ? doorOf(v, h.i) : null, p = P(); if (!v || !d) { h.lockReq = 0; Ho.leave(); return; }
  if(h.inPlace){
    h.lockReady=true;
    G.UI.toast('문밖으로 걸어 나가면 빗장을 걸어요.');
    return;
  }
  const push = dur => Object.assign(p, { act: 'push', actT: 0, actDur: dur, actHits: 1, actFn: null, actProp: null, fired: false, actRepeat: false }); // hands forward on the door
  G.UI.setBusy('lockup', true); const ox = Math.sin(d.a), oz = Math.cos(d.a), sx = Math.cos(d.a), sz = -Math.sin(d.a), at = (t, f) => setTimeout(f, t);
  G.UI.fade(() => { dropHost(); S().flags.inHouse = null; Game.teleport(d.x + ox * 0.6, d.z + oz * 0.6, d.a + Math.PI);
    Game.cineCam = { x: d.x + ox * 2.6 + sx * 2.1, y: d.y + 1.9, z: d.z + oz * 2.6 + sz * 2.1, lx: d.x + ox * 0.3, ly: d.y + 1.0, lz: d.z + oz * 0.3, fov: 0.75 }; }, () => {
    at(250, () => { p.face = d.a + Math.PI; push(0.7); sfx('door', { vol: 0.5, pitch: 0.85 }); });
    at(1150, () => { push(0.9); setTimeout(() => sfx('click', { pitch: 0.55, vol: 0.8 }), 160); });
    at(2150, () => { push(0.4); sfx('thud', { vol: 0.35, pitch: 1.3 }); });
    at(2900, () => { Game.cineCam = null; G.UI.setBusy('lockup', false); const s = S(), H = s.hero; if (H) H.mind = Math.min(H.mindMax || 100, (H.mind || 0) + 5);
      pop('문단속 끝!', `${h.ow ? h.ow.split(' ').pop() + '네가' : '주인이'} 고마워해요 · 정신력 +5`, 'star'); }); }); };
Ho.seal=function(h) {
  const hero=S().hero;
  if(hero)hero.mind=Math.min(hero.mindMax||100,(hero.mind||0)+5);
  sfx('click',{pitch:.58,vol:.7});
  pop('문단속 끝', (h.ow ? h.ow.split(' ').pop()+'네' : '집주인')+'의 부탁을 지켰어요 · 정신력 +5','star');
};
const UI_busy = () => G.UI.busy() || Game.cineOn;
// B: 「문단속」 at the room's door when the family asked you to
Ho.lockCtx = function () { const s = S(), p = P(); if (!s || p.ride || p.act || p.climb || Game.cineOn || (G.Phys && G.Phys.held) || G.UI.busy()) return null; const h = cur();
  if (!h || !h.lockReq || h.lockReady) return null; const [x,z] = Ho.point(h,0,-RD/2+0.2); if (Math.hypot(x-p.x,z-p.z) > 1.9) return null; return { label: '문단속', fn: () => Ho.lockUp() }; };
if (G.Combat) { const atk0 = G.Combat.attack; G.Combat.attack = function () { const c = Ho.lockCtx(); if (c) { c.fn(); G.UI.hud(); return; } return atk0.apply(this, arguments); }; }
{ const hud0 = G.UI.hud; G.UI.hud = function () { const r = hud0.apply(this, arguments); try { const c = Game.mode === 'play' && Ho.lockCtx(), b = document.getElementById('btnAtk'); if (c && b) { b.hidden = false; document.getElementById('btnAtkL').textContent = c.label; } } catch (e) { } return r; }; }

// ------------------------------------------------------------------ actions
Game.CTX.push(function (s) { const p = P(); if (p.ride || p.swim || p.act || p.climb || Game.cineOn || (G.Phys && G.Phys.held) || (s.q && s.q.riding)) return null;
  const h = cur(); if (!h && ((G.Caves && G.Caves.inside && G.Caves.inside()) || (G.Cave && G.Cave.inside && G.Cave.inside()) || (G.DW && G.DW.on && G.DW.on()) || (G.Byblos && G.Byblos.inBy && G.Byblos.inBy()))) return null; /* v18.58 a cave (or a far land, or a dream) lies over the map: the doors of the village below are not here */
  if (!h) { // outside: the nearest house door
    if(Ho.doors?.pending())return [Ho.doors.pendingAction()];
    const nd=nearDoor(); if(!nd)return null;
    const [v,i,d,bd]=nd;
    if(Ho.doors?.outside() || Ho.describe(v,i).kind!=='private')return null;
    const entry=doorAction(v,i,d,bd);
    return entry ? [entry] : null;
  }
  // inside
  const L = (x, z) => Ho.point(h, x, z), out = [], add = (x, z, r, c) => { const [wx, wz] = L(x, z), d = Math.hypot(wx - p.x, wz - p.z); if (d < r) out.push(Object.assign({ d: d - 0.4, x: wx, z: wz, y: 1.2, noMagnet: true }, c)); };
  if(h.t==='ruin'){G.Shelters.actions(h,s,add);return out;}
  if (!h.inPlace || h.lockReq && !h.lockReady) add(0, -RD / 2 + 0.2, 1.6, { label: h.lockReq ? '문단속하고 나가기' : '밖으로 나가기', use: Ho.leave, key: 'hLeave' });
  if (h.t === 'mine') { add(-2.5, 1.9, 1.8, { label: '잠자기', key: 'hBed', use: () => G.UI.sleepAsk() }); add(2.4, 2.0, 1.7, { label: '개인 창고 열기', key: 'hChest', use: () => G.Storage && G.Storage.open() });
    add(2.9, -2.0, 1.7, { label: '물항아리에서 물 마시기', key: 'hJar', use: () => { const H = s.hero, cap = (G.Vitals && G.Vitals.cap) || (H && H.stamMax) || 140; p.stam = Math.min(cap, p.stam + 30); if ((Game.tool('jar') || Game.tool('bigjar')) && s.water < s.jarMax) s.water = s.jarMax; if (G.Acts) G.Acts.play('drink', { quiet: true }); pop('꿀꺽!', '기력 +30', 'drop'); G.UI.hud(); } }); return out; }
  const rest = s.flags.hRest || -99, abs = s.day * 24 + s.time % 24;
  if (false) add(-2.5, 1.9, 1.8, abs - rest < 4 ? { label: '방금 쉬었어요', disabled: true, key: 'hRest' } : { label: '짚자리에서 잠깐 쉬기', /* v18.40 a guest doesn't lie down on the family's bed */ key: 'hRest', use: () => G.UI.fade(() => { s.flags.hRest = abs + 1.5; s.time += 1.5; const H = s.hero; p.stam = (G.Vitals && G.Vitals.cap) || H.stamMax || 140; p.exhausted = false; if (H) H.hp = Math.min(H.hpMax, H.hp + H.hpMax * 0.15); }, () => G.UI.toast('한숨 쉬었어요 · 기력이 다 차고 몸이 조금 나았어요')) });
  add(2.9, -2.0, 1.7, { label: (Game.tool('jar') || Game.tool('bigjar')) && s.water < s.jarMax ? '물항아리 · 마시고 내 항아리 채우기' : '물항아리에서 물 마시기', key: 'hJar', use: () => { const H = s.hero, cap = (G.Vitals && G.Vitals.cap) || (H && H.stamMax) || 140; p.stam = Math.min(cap, p.stam + 30); p.exhausted = false; let msg = '시원한 물 · 기력 +30';
    if ((Game.tool('jar') || Game.tool('bigjar')) && s.water < s.jarMax) { s.water = s.jarMax; msg += ' · 내 항아리도 가득 채웠어요'; } if (G.Acts) G.Acts.play('drink', { quiet: true }); sfx('water', { vol: 0.6 }); G.UI.toast(msg); G.UI.hud(); } });
  const T = TYPE[h.t], a = T.act; if (a && a.use) { const c = a.use(h, s); if (c) add(0.3, 0.5, 2.1, Object.assign({ key: 'hAct' }, c)); return out; }
  const did = (s.flags.hDid || {})[h.v + h.i] === s.day, meal = a.meal && !(s.time % 24 > 16.5 && s.time % 24 < 21.5);
  add(0.3, 0.5, 2.1, did ? { label: `${a.label} · 오늘은 했어요`, disabled: true, key: 'hAct' } : meal ? { label: '저녁때(오후 5시~9시)에 밥상이 차려져요', disabled: true, key: 'hAct' } : { label: a.label, key: 'hAct', anim: a.meal ? 'eat' : 'gather', dur: 0.9, hits: 2, fn: () => { (s.flags.hDid = s.flags.hDid || {})[h.v + h.i] = s.day; const H = s.hero;
    if (a.give && Game.ITEMS[a.give]) Game.give(a.give, 1); if (a.silver) Game.silver(a.silver); if (a.meal) { if (H) H.hp = H.hpMax; p.stam = (G.Vitals && G.Vitals.cap) || (H && H.stamMax) || 140; if (G.Surv && G.Surv.fed) G.Surv.fed('bread', 60); } if (a.mind && H) H.mind = Math.min(H.mindMax || 100, (H.mind || 0) + a.mind);
    pop(a.label + ' 끝!', a.msg.split(' · ').slice(-1)[0], 'star'); sfx('pickup'); G.UI.hud(); } });
  return out; });
// draw the room only when someone is in it (or near)
const MX = G.m4(), MX2 = G.m4();
const dyn0 = EP.dyn; EP.dyn = function (list) { if (dyn0) dyn0.apply(this, arguments); if (Game.mode !== 'play') return; const h = cur(), p = P();
  if (!h || h.inPlace || Math.hypot(p.x - IX, p.z - IZ) > 40) return;
  G.m4trs(MX, IX, IY, IZ, 0, 0, 0, 1, 1, 1); Ho.drawRoom(list,h,MX); };
Ho.drawRoom = function (list,h,MX) {
  if(h.t==='ruin')return G.Shelters.draw(list,h,MX);
  list.push({ mesh: Ho.roomMesh ? Ho.roomMesh(h, room) : mk('hRoom', room), m: MX, outline: true }); if (Ho.decoMesh) { const dm = Ho.decoMesh(h); if (dm) list.push({ mesh: dm, m: MX, outline: true }); } { const tk = h.t === 'mine' && Ho.mealSet ? 'mineMeal' : h.t; list.push({ mesh: mk('hT_' + tk, TYPE[tk].model), m: MX, outline: true }); } };
/* inside: the camera looks down over the open-topped walls instead of hiding behind them */
/* v18.34 inside: one steady view from just inside the doorway, up near the top of the wall, looking into the room (it used to follow the outside camera's angle and,
   clamped to the room, swung round to the far side as Joseph neared the door). Forward on the stick = into the room. */
const cam0 = EP.camera; EP.camera = function (s, g, dt) { const h = cur(), p = P(); if (h && Math.hypot(p.x - IX, p.z - IZ) < 12 && !Game.cineCam) {
    const k = 1 - Math.exp(-(dt || 1 / 60) * 6), C = Game.CAM, z0 = IZ - RD / 2 + 0.3, near = Math.max(0, 2.6 - (p.z - z0)); if (Math.abs(p.x - IX) > 0.8 || !Ho._side) Ho._side = p.x >= IX ? -1 : 1; /* v18.42 by the door the camera was right above Joseph's head: it slides to the side (and sits lower) so you look at him from a corner */
    const wx = Math.max(IX - RW / 2 + 0.45, Math.min(IX + RW / 2 - 0.45, IX + (p.x - IX) * 0.55 + Ho._side * near * 1.8)), wz = z0 + Math.max(0, p.z - (IZ - RD / 2 + 2.6)) * 0.3;
    const RC = Ho._rc || (Ho._rc = { x: wx, z: wz, lx: p.x, lz: p.z }); if (Ho._rcT !== h) { Ho._rcT = h; Object.assign(RC, { x: wx, z: wz, lx: p.x, lz: p.z }); }
    RC.x += (wx - RC.x) * k; RC.z += (wz - RC.z) * k; RC.lx += (p.x - RC.lx) * k * 1.4; RC.lz += (p.z - RC.lz) * k * 1.4;
    return { x: RC.x, y: IY + 4.25, z: RC.z, lx: RC.lx, ly: IY + 0.9, lz: RC.lz + 0.9, fov: 1.05, yaw: Math.atan2(RC.x - RC.lx, RC.z - (RC.lz + 0.9)) }; } /* v18.34 yaw = the real view direction, so up on the stick is up on the screen */ return cam0 ? cam0.apply(this, arguments) : null; };
// a safety net: inside the room but no house remembered (an old save) → the door still works; far from the room → you are outside
const up0 = EP.update; EP.update = function (dt) { const r = up0 ? up0.apply(this, arguments) : undefined; const s = S(); if (Game.mode !== 'play' || !s) return r;
  if (s.flags.inHouse && !s.flags.inHouse.inPlace && Math.hypot(P().x - IX, P().z - IZ) > 30) s.flags.inHouse = null;
  if ((ownT += typeof dt === 'number' && dt < 1 ? dt : 1 / 60) > 0.5) { ownT = 0; try { ownerWatch(s); } catch (e) { console.error('homes', e); } } return r; };
/* v18.18 the one exception: you are already inside when the family has to go out. The owner asks you to lock up when you leave
   and you may stay as long as you like — but once you step out, the usual rule holds again. v18.19: no key is needed: at the door
   the attack button reads 「문단속」 and plays a short scene (Ho.lockUp); leaving the plain way still reminds you to lock it. */
let ownT = 0;
function ownerWatch(s) { const h = cur(), p = P();
  if(h && h.kind==='public')return;
  if (h && h.t !== 'mine' && h.t !== 'keep' && !h.nightOut && isNightH() && !G.UI.busy() && !Game.cineOn) { h.nightOut = 1;
    if (h.lockReq) { G.UI.say([{ n: '', t: '(어느새 밤이 깊었다. 식구들이 돌아오기 전에 문단속을 하고 나가야지.)' }], () => setTimeout(() => Ho.lockUp(), 60)); return; } /* v18.34 the owner is out: no one to say good night */
    const v = allV().find(q => q.id === h.v), d = v && doorOf(v, h.i), real = v && d && ownerNearReal(v, h.i, d), nm = real ? h.ow : h.ow ? h.ow.split(' ').pop() + '네 식구' : '집주인';
    G.UI.say([{ n: nm, t: '어느새 밤이 깊었네요, 총리님. 저희도 이제 잠자리에 들어야겠어요.' }, { n: nm, t: '오늘 와 주셔서 고마웠어요. 조심히 들어가세요!' }], () => { h.lockReq = 0; Ho.leave(); }); return; }
  if (h && h.ow && !h.asked && !h.nightOut) { const v = allV().find(q => q.id === h.v), d = v && doorOf(v, h.i); if (!v || !d) return;
    if (ownerNear(v, h.i, d)) return; if (G.UI.busy() || Game.cineOn) return; h.asked = 1; h.lockReq = 1;
    G.UI.say([{ n: h.ow, t: '총리님, 저는 잠깐 일 보러 나가 봐야 해요. 편히 계시다 가세요!' }, { n: h.ow, t: '나가실 때 문단속만 부탁드려요!' }],
      () => pop('문단속 부탁', '문밖으로 걸어 나가면 빗장을 걸어요', 'house')); return; }
  s.flags.hLockReq = null; }
})(window.G);
