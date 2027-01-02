/* 약속의 길 — v18.35 장터 · 잔치 음식.
   · 도성 장터에 과일 · 곡식과 잡화 · 약초와 채소 · 생선 · 고기 장수가 있어요. 서쪽·남쪽 마을엔 마을 좌판이 하나씩.
   · 좌판 앞에서 바로 사고팔아요(장수마다 다른 물건). 아침에 펼치고, 저녁 6시쯤 장수가 하나씩 거두어 상자에 담은 뒤 집으로 돌아가요.
     장이 닫힌 뒤엔 빈 좌판과 덮어 둔 상자만 남아요. 밤엔 살 수 없어요.
   · 잔치가 열리는 저녁엔 잔치 음식 상이 서요: 그날만 파는 음식(요셉이 만들 수 없어요)과 조금 싼 음식. */
'use strict';
(function (G) {
const Game = G.Game, EP = G.EP && G.EP.joseph, AI = G.NpcAI; if (!EP || !AI || !AI.addFolk) return;
const S = () => Game.S(), P = () => Game.P, PI = Math.PI;
const after = k => { const o = Game.stepOrder(), s = S(); return !!s && o.indexOf(s.step) >= o.indexOf(k); };
const OPEN = 6.2, PACK = 17.9, SHUT = 19.1, SET0 = 5.3;
/* 0 = packed away, 1 = everything out */
const out = () => { const h = S().time % 24; return h >= OPEN && h < PACK ? 1 : h >= PACK && h < SHUT ? 1 - (h - PACK) / (SHUT - PACK) : h >= SET0 && h < OPEN ? (h - SET0) / (OPEN - SET0) : 0; };
const shopOpen = () => { const h = S().time % 24; return h >= OPEN && h < PACK + 0.4; };
const P3 = (n, k, q, m) => ({ n: `${n} ×${q}`, item: k, qty: q, price: Math.max(2, Math.round(Game.ITEMS[k].p * q * (m || 1.7))) });
const STALLS = [
  { id: 'fruit', n: '과일 장수', x: -26, z: -76, a: PI / 2, v: 'ct_mer', vil: 'city' },
  { id: 'grain', n: '곡식·잡화 장수', x: -18, z: -76, a: -PI / 2, name: '곡식 장수 호리', vil: 'city', home: 4 },
  { id: 'herb', n: '약초·채소 장수', x: -26, z: -66, a: PI / 2, name: '약초 파는 여인 이시', vil: 'city', home: 5, fem: 1 },
  { id: 'fish', n: '생선 장수', x: -18, z: -66, a: -PI / 2, name: '생선 장수 우세르', vil: 'city', home: 1 },
  { id: 'meat', n: '고기 장수', x: -12.4, z: -69, a: -PI / 2, name: '고기 장수 후니', vil: 'city', home: 3, add: 1 },
  { id: 'fruitW', kind: 'fruit', n: '서쪽 마을 좌판', x: -136, z: -48, a: 0, name: '좌판 아낙 메루', vil: 'west', home: 1, fem: 1, add: 1 },
  { id: 'herbS', kind: 'herb', n: '남쪽 마을 좌판', x: -140, z: 120, a: 0, name: '좌판 할아범 케티', vil: 'south', home: 2, add: 1 },
];
const lz = (st, l) => [st.x + Math.sin(st.a) * l, st.z + Math.cos(st.a) * l];
// ------------------------------------------------------------------ the sellers
const pending = [];
for (const st of STALLS) { const v = (EP.villages || []).find(q => q.id === st.vil); if (!v) continue; const [wx, wz] = lz(st, -1.6);
  if (st.v) { const f = v.folk.find(q => q.id === st.v); if (f) { f.work = [wx, wz, st.a, 0.15]; f.stall = st.id; } continue; }
  const base = (v.folk.find(q => q.role === 'merchant') || v.folk.find(q => q.age !== 'kid' && q.age !== 'old' && !!q.look === !!1 && (st.fem ? q.role === 'water' || q.role === 'weaver' : q.role === 'farmer' || q.role === 'potter')) || v.folk[0]); if (!base) continue;
  const f = { id: 'mk_' + st.id, name: st.name, role: 'merchant', look: base.look, home: Math.min(st.home || 0, v.homes.length - 1), work: [wx, wz, st.a, 0.15], stall: st.id, persona: `${st.n}. 자기 물건에 자부심이 있고 단골을 알아본다.` }; pending.push([v, f]); }
for (const [v, f] of pending) { AI.addFolk(EP, v, f); const d = EP.npcs.find(n => n.id === f.id); if (d) d.talkR = 3.4; }
{ const d = EP.npcs.find(n => n.id === 'ct_mer'); if (d) d.talkR = 3.4; }
// vendors pack up at dusk, then go home
AI.ROUT.merchant = [[5.5, 'work:act:gather'], [6.3, 'work:wander:0.3'], [12.4, 'work:sit'], [13.2, 'work:wander:0.3'], [17.9, 'work:act:gather'], [19.1, 'home']];
// ------------------------------------------------------------------ what each one sells
const buildShops = () => { const I = Game.ITEMS, has = k => !!I[k], L = (...a) => a.filter(x => has(x[1])).map(x => P3(x[0], x[1], x[2], x[3]));
  EP.shops.mFruit = { n: '과일 장수', sells: ['crop', 'food'], buy: L(['무화과', 'fig', 4], ['대추야자', 'dates', 4], ['석류', 'pomegranate', 2], ['포도', 'grapes', 3], ['참외', 'melon', 2], ['건포도', 'raisins', 3], ['아몬드', 'almond', 3], ['쥐엄 열매', 'carob', 4]) };
  EP.shops.mHerb = { n: '약초·채소 장수', sells: ['crop', 'mat'], buy: L(['약초', 'herb', 3], ['양파', 'onion', 3], ['마늘', 'garlic', 3], ['부추', 'leek', 3], ['고수', 'coriander', 3], ['박하', 'mint', 3], ['커민', 'cumin', 3], ['겨자씨', 'mustard', 3], ['소금', 'salt', 3]) };
  EP.shops.mFish = { n: '생선 장수', sells: ['fish'], mul: { fish: 1.05 }, buy: L(['라베오', 'carp', 2], ['숭어', 'mullet', 2], ['틸라피아', 'tilapia', 2], ['메기', 'catfish', 1], ['구운 생선', 'roastfish', 2]) };
  EP.shops.mMeat = { n: '고기 장수', sells: ['hunt'], mul: { hunt: 1.05 }, buy: L(['생고기', 'meat', 2], ['메추라기 고기', 'fowl', 2], ['거위 고기', 'goose', 1], ['염소 고기', 'goatMeat', 2], ['고기 꼬치', 'skewer', 1]) };
  EP.shops.market.n = '곡식·잡화 장수'; if (!EP.shops.market._mk) { EP.shops.market._mk = 1; } else return; for (const e of L(['보리', 'barley', 5], ['밀', 'wheat', 5], ['렌틸콩', 'lentil', 4], ['병아리콩', 'chickpea', 4], ['잠두', 'fava', 4])) EP.shops.market.buy.unshift(e); { const seen = new Set(); EP.shops.market.buy = EP.shops.market.buy.filter(e => { if (!e.item) return true; if (seen.has(e.item)) return false; seen.add(e.item); return true; }); } /* v18.38 one line per kind of goods */
  EP.shops.feast = { n: '잔치 음식 상', sells: ['food'], buy: [{ n: '잔치 꿀 떡', item: 'fCake', qty: 1, price: 16, d: '오늘만 파는 음식' }, { n: '양고기 대추 찜', item: 'fLamb', qty: 1, price: 26, d: '오늘만 파는 음식' }, { n: '잔치 포도 음료', item: 'fWine', qty: 1, price: 12, d: '오늘만 파는 음식' }, { n: '참깨 납작빵 ×2', item: 'fBread', qty: 2, price: 14, d: '오늘만 파는 음식' }, { n: '빵 ×3 · 잔치 할인', item: 'bread', qty: 3, price: 24 }, { n: '구운 고기 · 잔치 할인', item: 'roast', qty: 1, price: 11 }, { n: '붉은 렌틸 죽 · 잔치 할인', item: 'lentilStew', qty: 1, price: 21 }] }; };
Object.assign(Game.ITEMS, { fCake: { n: '잔치 꿀 떡', cat: 'food', p: 24, ic: 'bread', c: '#e8c060', food: 45, stam: 30 }, fLamb: { n: '양고기 대추 찜', cat: 'food', p: 38, ic: 'bread', c: '#a85a3a', food: 70, stam: 40 }, fWine: { n: '잔치 포도 음료', cat: 'food', p: 18, ic: 'jar', c: '#7a3a6a', food: 15, stam: 45 }, fBread: { n: '참깨 납작빵', cat: 'food', p: 12, ic: 'bread', c: '#d8a860', food: 30, stam: 16 } });
for (const st of STALLS) { const [fx, fz] = lz(st, 1.75), k = st.kind || st.id, shop = { fruit: 'mFruit', grain: 'market', herb: 'mHerb', fish: 'mFish', meat: 'mMeat' }[k];
  EP.stations.push({ id: 'stall_' + st.id, type: 'shop', shop, label: `${st.n} · 사고팔기`, x: fx, z: fz, r: 2, closed: '장사가 끝났어요 · 아침에 다시 열어요', open: shopOpen, on: s => after('c1_market') && !(st.vil === 'city' && !after('c2_arrive')) }); }
{ const m = EP.stations.find(s => s.id === 'shopM'); if (m) m.on = () => false; }
// ------------------------------------------------------------------ the stalls in the two villages, and shops once the items exist
const pb = EP.build; EP.build = function (W) { if (pb) pb.apply(this, arguments); buildShops(); for (const st of STALLS) { if (!st.add) continue; const col = st.id === 'meat' ? 0x7a3a2a : st.id === 'fruitW' ? 0x3e8a66 : 0xb3472e; W.place((g, M, r) => G.env.stallM(g, M, r, col, true), st.x, st.z, { ry: st.a, col: { w: 2.6, d: 2.2, h: 2.2, a: st.a } }); if (G.Rain2) G.Rain2.addCover(st.x, st.z, 2.8, 2.2, st.a, W.heightAt(st.x, st.z) + 2.1); } for (const st of STALLS) if (!st.add && G.Rain2) G.Rain2.addCover(st.x, st.z, 2.8, 2.2, st.a, W.heightAt(st.x, st.z) + 2.1); };
// ------------------------------------------------------------------ goods
const GB = c => new G.GB(c), MESH = {}, T = 0.82;
const part = (g, k, i) => { const R = (a, b) => a + (b - a) * ((Math.sin(i * 12.9 + a * 7.1 + b) * 43758.5453) % 1 + 1) % 1;
  if (k === 'fruit') { if (i === 0) for (let n = 0; n < 12; n++) g.sph(0.075, 6, 5, { at: [-0.86 + (n % 4) * 0.15, T + 0.08 + Math.floor(n / 8) * 0.1, 0.02 + (Math.floor(n / 4) % 2) * 0.15], c: 0x5a2f4a }); if (i === 1) { g.cyl(0.26, 0.2, 0.14, 12, { at: [-0.1, T + 0.07, 0.2], c: 0xb08a4a }); for (let n = 0; n < 9; n++) g.sph(0.06, 5, 4, { at: [-0.1 + Math.cos(n) * 0.13, T + 0.16, 0.2 + Math.sin(n) * 0.13], s: [1, 0.8, 1.6], c: 0x7a3a18 }); }
    if (i === 2) for (let n = 0; n < 7; n++) g.sph(0.1, 7, 5, { at: [0.5 + (n % 3) * 0.2, T + 0.1 + Math.floor(n / 3) * 0.14, 0.14 + (n % 2) * 0.06], c: n % 2 ? 0xc0304a : 0xa82a3e }); if (i === 3) { for (let n = 0; n < 3; n++) g.sph(0.22, 8, 6, { at: [-0.7 + n * 0.5, 0.2, 1.05], s: [1, 0.85, 1.2], c: n % 2 ? 0xb8c070 : 0xa4b860 }); for (let n = 0; n < 8; n++) g.sph(0.05, 5, 4, { at: [0.72 + (n % 3) * 0.08, 0.36 + Math.floor(n / 3) * 0.06, 1.02], c: 0x4a2a6a }); g.cyl(0.25, 0.2, 0.3, 10, { at: [0.8, 0.15, 1.02], c: 0xa07a40 }); } }
  else if (k === 'fish') { if (i === 0) { g.box(1.9, 0.05, 0.85, { at: [0, T + 0.02, 0.2], c: 0x9ab0b0 }); for (let n = 0; n < 6; n++) { g.sph(0.09, 6, 4, { at: [-0.7 + n * 0.28, T + 0.1, 0.05 + (n % 2) * 0.3], s: [2.6, 0.7, 1], c: n % 2 ? 0x9aa8a8 : 0xb8b09a }); g.cyl(0.002, 0.06, 0.1, 4, { at: [-0.92 + n * 0.28, T + 0.1, 0.05 + (n % 2) * 0.3], rz: 1.57, c: 0x7a8888 }); } } if (i === 1) { for (const x of [-1, 1]) g.cyl(0.02, 0.02, 1.2, 4, { at: [x * 0.95, 1.5, -0.1], c: 0x6a4a30 }); g.cyl(0.02, 0.02, 1.95, 4, { at: [0, 2.0, -0.1], rz: 1.57, c: 0x6a4a30 }); for (let n = 0; n < 6; n++) { g.box(0.004, 0.18, 0.004, { at: [-0.75 + n * 0.3, 1.92, -0.1], c: 0x806040 }); g.sph(0.07, 6, 4, { at: [-0.75 + n * 0.3, 1.72, -0.1], s: [0.7, 2.1, 0.4], c: 0xb89a62 }); } }
    if (i === 2) { g.cyl(0.3, 0.24, 0.34, 12, { at: [-0.75, 0.17, 1.02], c: 0x8a6a40 }); for (let n = 0; n < 6; n++) g.sph(0.08, 6, 4, { at: [-0.75 + Math.cos(n) * 0.14, 0.36, 1.02 + Math.sin(n) * 0.14], s: [2, 0.7, 1], c: 0x8a9a9a }); } if (i === 3) { g.box(0.8, 0.26, 0.5, { at: [0.72, 0.13, 1.02], c: 0x7a5a38 }); for (let n = 0; n < 4; n++) g.sph(0.09, 6, 4, { at: [0.5 + n * 0.15, 0.3, 1.02], s: [2.4, 0.6, 1], c: 0xa8a890 }); } }
  else if (k === 'meat') { if (i === 0) { g.box(0.8, 0.12, 0.6, { at: [-0.5, T + 0.06, 0.2], c: 0x7a5232 }); g.sph(0.14, 7, 5, { at: [-0.55, T + 0.2, 0.2], s: [1.6, 0.8, 1], c: 0x9a3a2e }); g.box(0.26, 0.015, 0.08, { at: [-0.2, T + 0.14, 0.34], ry: 0.5, c: 0xb8b8c0 }); } if (i === 1) { for (const x of [-1, 1]) g.cyl(0.02, 0.02, 1.2, 4, { at: [x * 0.95, 1.5, -0.1], c: 0x6a4a30 }); g.cyl(0.02, 0.02, 1.95, 4, { at: [0, 2.0, -0.1], rz: 1.57, c: 0x6a4a30 }); for (let n = 0; n < 3; n++) { g.box(0.006, 0.16, 0.006, { at: [-0.6 + n * 0.6, 1.92, -0.1], c: 0x806040 }); g.sph(0.14, 7, 5, { at: [-0.6 + n * 0.6, 1.62, -0.1], s: [0.9, 1.7, 0.8], c: n % 2 ? 0x8a2e26 : 0xa0443a }); } }
    if (i === 2) for (let n = 0; n < 5; n++) { g.sph(0.08, 6, 5, { at: [0.3 + (n % 3) * 0.24, T + 0.08 + Math.floor(n / 3) * 0.09, 0.1 + (n % 2) * 0.2], s: [1.3, 0.8, 1], c: 0xc07a58 }); } if (i === 3) { g.cyl(0.26, 0.26, 0.5, 10, { at: [0.8, 0.25, 1.02], c: 0x6a5238 }); g.box(0.5, 0.2, 0.4, { at: [-0.8, 0.1, 1.02], c: 0x5a3e28 }); } }
  else if (k === 'herb') { if (i === 0) for (let n = 0; n < 6; n++) { g.cyl(0.05, 0.08, 0.26, 6, { at: [-0.8 + n * 0.14, T + 0.13, 0.04 + (n % 2) * 0.2], rz: 0.2, c: [0x5a8a3a, 0x6a9a48, 0x4a7a38][n % 3] }); } if (i === 1) for (let n = 0; n < 8; n++) g.sph(0.085, 6, 5, { at: [0.1 + (n % 4) * 0.17, T + 0.09, 0.08 + Math.floor(n / 4) * 0.2], c: n % 3 ? 0xc89a4a : 0xe8dcc0 });
    if (i === 2) { for (const [x, c] of [[-0.75, 0xc8783a], [-0.25, 0x8a9a3a], [0.25, 0xd8b84a], [0.75, 0xa04a3a]]) { g.cyl(0.2, 0.17, 0.2, 10, { at: [x, 0.1, 1.04], c: 0x9a7a48 }); g.sph(0.17, 7, 4, { at: [x, 0.2, 1.04], s: [1, 0.5, 1], c }); } } if (i === 3) { for (const x of [-1, 1]) g.cyl(0.02, 0.02, 1.2, 4, { at: [x * 0.95, 1.5, -0.1], c: 0x6a4a30 }); g.cyl(0.02, 0.02, 1.95, 4, { at: [0, 2.0, -0.1], rz: 1.57, c: 0x6a4a30 }); for (let n = 0; n < 7; n++) g.cyl(0.05, 0.015, 0.34, 5, { at: [-0.8 + n * 0.27, 1.8, -0.1], c: [0x6a8a44, 0x8a7a3a, 0x5a7a3a][n % 3] }); } }
  else { if (i === 0) for (let n = 0; n < 3; n++) { g.lathe([[0.17, 0], [0.3, 0.14], [0.28, 0.42], [0.2, 0.52]], 9, { at: [-0.8 + n * 0.8, 0, 1.06], c: 0xd8c49a }); g.sph(0.2, 8, 5, { at: [-0.8 + n * 0.8, 0.5, 1.06], s: [1, 0.45, 1], c: [0xe0b040, 0xd8c870, 0xc0603a][n] }); } if (i === 1) { g.cyl(0.14, 0.14, 0.1, 10, { at: [-0.5, T + 0.05, 0.2], c: 0x8a6a40 }); g.box(0.28, 0.14, 0.2, { at: [0.1, T + 0.07, 0.2], c: 0x8a6440 }); g.cyl(0.03, 0.03, 0.4, 4, { at: [0.1, T + 0.2, 0.2], rz: 1.57, c: 0x5a3e28 }); for (const x of [-0.02, 0.22]) g.cyl(0.08, 0.08, 0.02, 8, { at: [x, T + 0.26, 0.2], c: 0xc8a050 }); }
    if (i === 2) for (let n = 0; n < 3; n++) g.lathe([[0.08, 0], [0.2, 0.14], [0.22, 0.42], [0.1, 0.62], [0.12, 0.66]], 9, { at: [0.45 + n * 0.25, T - 0.02, 0.1 + (n % 2) * 0.16], s: [0.8, 0.8, 0.8], c: [0xb5673a, 0xc8865a, 0xa85a30][n] }); if (i === 3) { for (let n = 0; n < 2; n++) g.box(0.6, 0.45, 0.4, { at: [-1.5 + n * 3, 0.22, 0.2], c: 0xc8b890 }); } } };
// Reed trays and hanging produce belong to the same four movable stock meshes
// as their contents. They leave with the seller's goods when the stall closes.
function dressStock(g, kind, i) {
  const straw = 0xd2aa6a, brown = 0x8b5c32;
  function basket(x, y, z, rx, rz, h) {
    const o = { at: [x,y,z], s: [rx,h,rz], raw: true, flat: true };
    g.lathe([[0.72,0],[0.88,0.15],[1,0.82],[1.04,0.92],[1,1],[0.93,1],[0.7,0.06],[0,0.05]],
      12, { ...o, c: (x,y) => y >= 0.9 ? straw : 0xb47e42 });
    for (const v of [0.32,0.65]) {
      const r = 0.87 + v * 0.18;
      g.lathe([[r,v-0.06],[r+0.025,v+0.06]],12,{ ...o, c: brown });
    }
    for (let n=0;n<12;n++) {
      const a = n*Math.PI/6;
      g.box(0.018,h*0.83,0.02,{at:[x+rx*0.947*Math.sin(a),y+h*0.51,z+rz*0.947*Math.cos(a)],ry:a,rx:0.31,c:straw});
    }
  }
  if (kind==='fruit' && i===2) {
    basket(-0.64,T-0.019,0.096,0.365,0.232,0.106);
    basket(0.70,T-0.019,0.18,0.36,0.29,0.12);
    // A cluster of grapes tied to the beam, above the pomegranates.
    g.cyl(0.011,0.011,0.31,4,{at:[0.79,1.984,0.46],c:brown});
    for(let row=0;row<4;row++) for(let j=0;j<4-row;j++) {
      g.sph(0.057,6,4,{at:[0.79+(j-1.5+row*0.5)*0.093,1.814-row*0.086,0.46+(j%2)*0.044],c:(row+j)%2?0x65386a:0x764476});
    }
    for (const s of [-1,1]) g.sph(1,6,3,{at:[0.79+s*0.108,1.89,0.47],s:[0.137,0.049,0.044],rz:s*0.36,c:0x6b933e});
  } else if (kind==='grain' && i===2) {
    // A cut sheaf flares above and below its binding, beside the merchant's scales.
    g.lathe([[0.15,0],[0.083,0.205],[0.166,0.482]],10,{at:[-0.81,0.8,0.315],flat:true,c:0xd2a04a});
    g.cyl(0.103,0.107,0.065,9,{at:[-0.81,1.005,0.315],c:brown});
    for (let j=0;j<14;j++) {
      const a=j*2.4, d=0.047*Math.sqrt(j);
      g.sph(1,5,3,{at:[-0.81+Math.sin(a)*d,1.371-d*0.58,0.315+Math.cos(a)*d],
        ry:a,rx:d*2.1,s:[0.038,0.115,0.038],c:j%2?0xf4cd6d:0xe3b656});
    }
  } else if (kind==='herb' && i===2) {
    basket(-0.474,T-0.019,0.137,0.46,0.263,0.108);
    basket(0.365,T-0.019,0.18,0.39,0.25,0.087);
  }
}
const meshOf = (k, i) => { const key = k + i; if (!MESH[key]) { const g = GB(171 + i); part(g, k, i); dressStock(g, k, i); MESH[key] = G.R.mesh(g); } return MESH[key]; };
const crate = () => { if (!MESH.crate) { const g = GB(177); g.box(1.0, 0.5, 0.6, { at: [-0.5, T + 0.25, 0.2], c: 0x8a6a40 }); g.box(1.04, 0.05, 0.64, { at: [-0.5, T + 0.52, 0.2], c: 0xc8b890 }); g.box(0.72, 0.42, 0.55, { at: [0.5, T + 0.21, 0.2], c: 0x7a5a38 }); for (const x of [-0.8, -0.2, 0.2, 0.8]) g.box(0.03, 0.44, 0.62, { at: [x, T + 0.22, 0.2], c: 0x5a3e28 }); g.box(0.9, 0.34, 0.5, { at: [0.8, 0.17, 1.02], c: 0x8a6a40 }); MESH.crate = G.R.mesh(g); } return MESH.crate; };
const SM = {};
const dyn0 = EP.dyn; EP.dyn = function (list) { if (dyn0) dyn0.apply(this, arguments); const s = S(); if (Game.mode !== 'play' || !s || !after('c1_market')) return; const p = P(), o = out(), n = Math.ceil(o * 4 - 0.001), W = Game.W();
  for (const st of STALLS) { if (Math.hypot(st.x - p.x, st.z - p.z) > 62) continue; const k = st.kind || st.id, m = SM[st.id] || (SM[st.id] = G.m4()); G.m4trs(m, st.x, W.heightAt(st.x, st.z), st.z, st.a, 0, 0, 1, 1, 1); for (let i = 0; i < n; i++) list.push({ mesh: meshOf(k, i), m, outline: true }); if (o < 0.5) list.push({ mesh: crate(), m, outline: true }); } };
/* v18.37 in opening hours the seller is at the stall: faces the customers, greets them, and if the day took them away they are back before you arrive */
const vend = st => st.v || 'mk_' + st.id; let vT = 0;
const up0 = EP.update; EP.update = function (dt) { if (up0) up0.apply(this, arguments); const s = S(); if (Game.mode !== 'play' || !s || !after('c1_market') || Game.cineOn) return; if ((vT -= (typeof dt === 'number' && dt < 1 ? dt : 1 / 60)) > 0) return; vT = 1; const open = shopOpen() && out() >= 1; for (const st of STALLS) { const n = Game.npc(vend(st)); if (!n || !n.vis || n.talking || n.pass || n.follow) continue; const [wx, wz] = lz(st, -1.6), d = Math.hypot(n.x - wx, n.z - wz); if (!open) continue; if (d > 1.2) { if (Game.dist(wx, wz) > 26 || (n.near && !n.walk)) { Game.npcTo(n.id, wx, wz, st.a, false); n.schedSlot = 1; } } else if (!n.walk) { n.face = n.homeFace = st.a; n.sit = false; n.act = null; n.wander = null; } } };
G.Market = { talk(n) { const st = STALLS.find(q => vend(q) === n.id); if (!st || !shopOpen() || !after('c1_market')) return false; const k = st.kind || st.id, sid = { fruit: 'mFruit', grain: 'market', herb: 'mHerb', fish: 'mFish', meat: 'mMeat' }[k]; if (!sid) return false; n.talking = false; G.UI.shop(sid); return true; } };
const shop0 = G.UI.shop; G.UI.shop = function (id) { const p = P(); for (const st of STALLS) { if (Math.hypot(st.x - p.x, st.z - p.z) > 4.5) continue; const n = Game.npc(vend(st)); if (n && G.Life && G.Life.bubble) { if (!n.sit && !n.d.sit) n.face = Math.atan2(p.x - n.x, p.z - n.z); G.Life.bubble(n.id, ['어서 오세요!', '오늘 물건이 좋아요!', '천천히 골라 보세요.'][Math.floor(Math.random() * 3)], 2.4); } break; } return shop0.apply(this, arguments); };
// ------------------------------------------------------------------ the feast table
Game.CTX.push(function (s) { const Fe = G.Feast, p = P(); if (!Fe || !Fe.today || !Fe.spotOf || p.ride || Game.cineOn) return null; const f = Fe.today(); if (!f) return null; const h = s.time % 24; if (h < 16.5 || h > 21.5) return null; const v = (EP.villages || []).find(q => q.id === f.v); if (!v) return null; const sp = Fe.spotOf(v), x = sp[0] + 5.6, z = sp[1] + 1.2; const d = Math.hypot(p.x - x, p.z - z); if (d > 2.4) return null; return [{ d: d - 0.2, label: '잔치 음식 상 · 오늘만 파는 음식', x, z, y: 1.3, noMagnet: true, key: 'feastShop', use: () => G.UI.shop('feast') }]; });
const dyn1 = EP.dyn; let ftable = null; const FTM = G.m4(); EP.dyn = function (list) { dyn1.apply(this, arguments); const s = S(), Fe = G.Feast; if (Game.mode !== 'play' || !s || !Fe || !Fe.today || !Fe.spotOf) return; const f = Fe.today(); if (!f) return; const h = s.time % 24; if (h < 16.5 || h > 21.5) return; const v = (EP.villages || []).find(q => q.id === f.v); if (!v) return; const sp = Fe.spotOf(v); if (Math.hypot(sp[0] - P().x, sp[1] - P().z) > 50) return; if (!ftable) { const g = GB(178); g.box(2.2, 0.08, 1, { at: [0, 0.8, 0], c: 0x8a6440 }); for (const [x, z] of [[-1, -0.4], [1, -0.4], [-1, 0.4], [1, 0.4]]) g.cyl(0.04, 0.04, 0.8, 5, { at: [x, 0.4, z], c: 0x6a4a30 }); g.box(2.3, 0.02, 1.1, { at: [0, 0.85, 0], c: 0xe8dcc0 }); for (let i = 0; i < 6; i++) { g.cyl(0.17, 0.13, 0.04, 10, { at: [-0.85 + i * 0.34, 0.88, (i % 2) * 0.3 - 0.15], c: 0xc8a050 }); g.sph(0.1, 7, 5, { at: [-0.85 + i * 0.34, 0.95, (i % 2) * 0.3 - 0.15], s: [1.3, 0.7, 1.2], c: [0xe8c060, 0xa85a3a, 0xd8a860, 0x7a3a6a, 0xc8783a, 0xe8c060][i] }); } ftable = G.R.mesh(g); } G.m4trs(FTM, sp[0] + 5.6, Game.W().heightAt(sp[0] + 5.6, sp[1]), sp[1], 0, 0, 0, 1, 1, 1); list.push({ mesh: ftable, m: FTM, outline: true }); };
})(window.G);
