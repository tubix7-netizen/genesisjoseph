/* 약속의 길 — v31 짐승 (beasts.js · motion.js 다음, game.js 앞)
   모든 짐승을 이음매 없는 한 덩어리로 새로 빚었어요(tools/beast_shapes.mjs → assets/beasts/*.bin). 여기서는
   · 색칠: 털빛 · 배 · 무늬(얼룩 · 점 · 줄) · 갈기 · 부리를 꼭짓점마다 칠해요.
   · 마구: 안장 깔개 · 짐 · 가죽 가방 · 고삐를 몸통 모양에 맞춰 둘러요.
   · 움직임: 무릎과 발목이 있는 다리가 땅을 딛고 걸어요(발이 미끄러지지 않아요). 걷기 · 속보 · 습보 · 뛰기, 풀 뜯기, 되새김질,
     엎드리기, 귀 쫑긋, 꼬리치기. 새는 날개를 펴고 날아요. 비탈에서는 몸이 기울고 발이 땅을 찾아가요.
   끄기: ?beasts=0 (예전 모델) */
'use strict';
(function (G) {
const D = G.BEAST_DEF; if (!D || !G.AB || /[?&]beasts=0/.test(location.search)) return;
const B = G.Beast = { V: 'b58i' }, R = G.R, AB = G.AB, PI = Math.PI, TAU = PI * 2, clamp = G.clamp, lerp = G.lerp, hyp = Math.hypot;
const sst = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
for (const k in D) { const a = AB[k] = D[k].b.map(b => b.slice()); a.sp = k; a.meta = D[k];
  if(a[20]&&!D[k].bird&&!D[k].rep){
    a.order=[0,1,2,3,4,5,6,17,18,19,20,7,8,9,10,11,12,13,14,15,16,21,22,23,24];
  }
  if (D[k].bird) {
    a.bird = true;
    if (a[14]) {
      // Keep stable skull / wing tip indices used by gameplay and tools.
      a[11][1] = 14;
      a.order = [0,1,2,3,4,5,6,7,8,9,10,14,12,13,11,15];
    }
  } }
// ------------------------------------------------------------------ colours
const hx = h => [(h >> 16 & 255) / 255, (h >> 8 & 255) / 255, (h & 255) / 255], mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t], sh = (c, k) => k > 0 ? mix(c, [1, 1, 1], k) : mix(c, [0, 0, 0], -k);
const h3 = (x, y, z) => { let h = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 1274126177); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
function cell(x, y, z) { const X = Math.floor(x), Y = Math.floor(y), Z = Math.floor(z); let m = 9, id = 0; for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) for (let k = -1; k < 2; k++) { const a = X + i, b = Y + j, c = Z + k, q = h3(a, b, c), dx = a + 0.15 + 0.7 * q - x, dy = b + 0.15 + 0.7 * h3(b, c, a + 7) - y, dz = c + 0.15 + 0.7 * h3(c, a, b + 13) - z, d = dx * dx + dy * dy + dz * dz; if (d < m) { m = d; id = q; } } return [Math.sqrt(m), id]; }
const vn = (x, y, z) => { const X = Math.floor(x), Y = Math.floor(y), Z = Math.floor(z), u = x - X, v = y - Y, w = z - Z, s = t => t * t * (3 - 2 * t), a = (i, j, k) => h3(X + i, Y + j, Z + k); return lerp(lerp(lerp(a(0, 0, 0), a(1, 0, 0), s(u)), lerp(a(0, 1, 0), a(1, 1, 0), s(u)), s(v)), lerp(lerp(a(0, 0, 1), a(1, 0, 1), s(u)), lerp(a(0, 1, 1), a(1, 1, 1), s(u)), s(v)), s(w)); };
const BASE = { 0: 0xb08a5c, 1: 0xe8dcc4, 2: 0x4a3a2c, 3: 0x6a5648, 4: 0x3a302a, 5: 0xd8a090, 6: 0x3a2c22, 7: 0xb8a888, 8: 0x17110f, 9: 0xfffdf6, 10: 0x2c2220, 11: 0xf3eee2, 12: 0xf4ecdc, 13: 0x96613a, 14: 0x261916, 15: 0x725743, 16: 0x544039 };
const PAL = {
  sheep: { 0: 0xe9dcc8, 1: 0xefe4d2, 2: 0x9a8672, 3: 0xe2cdbc, 5: 0xe0ac9c, 11: 0xf6f0e2 }, goat: { 0: 0x6a5a4e, 1: 0x86766a, 2: 0x3a2e28, 3: 0x8a7664, 6: 0x40342c, 7: 0xa8967c, 13: 0xe0b84a },
  cow: { 0: 0xc4955e, 1: 0xe6c8a0, 2: 0x7a5430, 3: 0xe8c8b0, 5: 0xe6b0a0, 6: 0x5a3c24, 7: 0xe8dcc0, 10: 0x8a5a50 }, camel: { 0: 0xdcb880, 1: 0xe2c894, 2: 0x9a7848, 3: 0xdcbc8a, 4: 0x8a7258, 6: 0xa47c4a, 10: 0x6a4e38 },
  donkey: { 0: 0xaaa098, 1: 0xe6dfd4, 2: 0x5a504a, 3: 0xeee6da, 6: 0x3e3530, 10: 0x5a4c48 }, horse: { 0: 0xc08c5a, 1: 0xd2a676, 2: 0x5a3c28, 3: 0x7a5640, 6: 0x3a281e, 10: 0x3a2a24 }, wildass: { 0: 0xc2a582, 1: 0xf2ead8, 2: 0x7a6248, 3: 0xf0e8da, 6: 0x46362a },
  wolf: { 0: 0x969088, 1: 0xd8d0c0, 2: 0x4a4642, 3: 0xc8bfae, 13: 0xe0a83a }, jackal: { 0: 0xb8935c, 1: 0xecdcb8, 2: 0x5c4c3a, 3: 0xe0cca4, 13: 0xd89a34 }, fox: { 0: 0xd8874e, 1: 0xf6ead8, 2: 0x2e221e, 3: 0xf2e2cc, 12: 0xf8f0e2, 13: 0xe0a030 }, dog: { 0: 0xd8b684, 1: 0xf6ecda, 2: 0x6a4a30, 3: 0xf0e2ca, 5: 0xd8a290, 10: 0x3a2a26, 12: 0xf6ecda, 13: 0x8a5a2c }, hound: { 0: 0xd29a5c, 1: 0xf8f0e2, 2: 0x7a5232, 3: 0xf2e6d2, 5: 0xe0a896, 10: 0x3a2a26, 12: 0xf8f0e2, 13: 0xa06a30 }, hyena: { 0: 0xb09a72, 1: 0xcdbb96, 2: 0x3a2e26, 3: 0x4a3c32, 6: 0x4e4032, 13: 0xa06a2c },
  gazelle: { 0: 0xc89454, 1: 0xf8f0e0, 2: 0x5a3c26, 3: 0xe8d4b4, 7: 0x4a3c34 }, oryx: { 0: 0xf0e8da, 1: 0xf8f4ec, 2: 0x4a3a30, 3: 0x5a463a, 6: 0x3a2c24, 7: 0x40362e }, addax: { 0: 0xeee4d0, 1: 0xf8f4ea, 2: 0x8a7050, 3: 0xd8cab0, 6: 0x6a5238, 7: 0x5a4a3a }, ibex: { 0: 0xa88660, 1: 0xe8dcc6, 2: 0x4a382a, 3: 0xc8b090, 7: 0x6e5c48, 13: 0xd8a83c }, wgoat: { 0: 0x9a7650, 1: 0xd8c6a6, 2: 0x40322a, 3: 0xb89c7a, 7: 0x7a6852, 13: 0xd8a83c },
  deer: { 0: 0xb88052, 1: 0xe8d4b4, 2: 0x5a3a26, 3: 0xd0b08a, 7: 0x9a7e5c }, fallow: { 0: 0xcc9460, 1: 0xf4e8d2, 2: 0x5a3c26, 3: 0xdcc09a, 7: 0xa68a66 }, hare: { 0: 0xb0946c, 1: 0xf0e6d2, 2: 0x6a543c, 3: 0xd8c4a2, 12: 0xf6f0e4 }, boar: { 0: 0x7c685a, 1: 0x927c6a, 2: 0x332822, 3: 0x7c6258, 6: 0x2c221e, 9: 0xf2ead6, 10: 0x8a625a },
  bear: { 0: 0x94704e, 1: 0xa4825c, 2: 0x5a3e28, 3: 0xc8a47a, 5: 0x9a7452 }, lion: { 0: 0xd8a654, 1: 0xf2dcae, 2: 0x9a6c34, 3: 0xf4e4c4, 6: 0x8a5226, 13: 0xe8b040 }, leopard: { 0: 0xe0b466, 1: 0xf8ecd0, 2: 0x4a3420, 3: 0xf6ead2, 13: 0xc8c050 }, cheetah: { 0: 0xe6c078, 1: 0xfaf0da, 2: 0x3a2a1c, 3: 0xf8eed8, 13: 0xe0a040 },
  cat: { 0: 0xb89464, 1: 0xf0e2c6, 2: 0x6a5034, 3: 0xf4e8d2, 5: 0xe8b0a4, 10: 0xc87a6c, 13: 0x9cc850 }, wildcat: { 0: 0xb09c74, 1: 0xe8dcc0, 2: 0x5e4c38, 3: 0xeee2ca, 13: 0xb8c04c }, mongoose: { 0: 0x8e8270, 1: 0xb4a78f, 2: 0x564c40, 3: 0x7c6e5c }, hyrax: { 0: 0x947a58, 1: 0xd0bc98, 2: 0x5c4a36, 3: 0xa88c68 }, porcupine: { 0: 0x6e5e52, 1: 0x6a5a4c, 3: 0x7a6858, 11: 0xe8e0d0, 12: 0x3a302a }, baboon: { 0: 0x968360, 1: 0xb8a584, 2: 0x5a4a38, 3: 0xc88a78, 6: 0xb4a07a, 10: 0x7a4a44, 13: 0xb87a34 },
  hippo: { 0: 0xa8968c, 1: 0xd8b0a4, 2: 0x5a4850, 3: 0xb0888a, 5: 0xd09a96 }, croc: { 0: 0x7e8450, 1: 0xcfc894, 2: 0x47522c, 9: 0xf4eeda, 13: 0xe0c040 }, monitor: { 0: 0x8c8450, 1: 0xd4c998, 2: 0x4a452a, 13: 0xd8a838 }, tortoise: { 0: 0x9a8c60, 1: 0xc8bb8c, 2: 0x7a6236, 7: 0x5c4a2c, 13: 0x5a4a30 },
  partridge: { 0: 0xb8916a, 1: 0xd8c4a4, 2: 0x9a704a, 3: 0xd8523a, 7: 0xd8482e, 12: 0x7a5438 }, dove: { 0: 0xb8bec8, 1: 0xc4c4cc, 2: 0x8a98ac, 3: 0xd8606a, 7: 0x4a4048, 11: 0x6a9a90, 12: 0x5c687c, 13: 0xe07a3a }, goose: { 0: 0xd8c0a0, 1: 0xf0e6d6, 2: 0x9a7048, 3: 0xe89a4a, 7: 0xe88a5a, 11: 0xe6d2b4, 12: 0x4a3426 },
  pelican: { 0: 0xfaf4ea, 1: 0xfaf0e2, 2: 0xf0e8dc, 3: 0xe8a860, 5: 0xf0b860, 7: 0xe8b46a, 12: 0x4a4444 }, vulture: { 0: 0x6a563e, 1: 0xe4d4b4, 2: 0x7c6446, 3: 0x9a8a78, 7: 0x5a4e46, 11: 0xe0b4a0, 12: 0x382c22 }, ibis: { 0: 0xf8f4ec, 1: 0xf8f4ec, 2: 0xf6f2ea, 3: 0x34302e, 7: 0x2a2626, 11: 0x2c2828, 12: 0x2e2a2e }, heron: { 0: 0xb0b8be, 1: 0xe4e6e6, 2: 0x8c98a2, 3: 0x8a7a58, 7: 0xe0b04c, 12: 0x3c4654 }, stork: { 0: 0xf8f4ec, 1: 0xf8f4ec, 2: 0xf4f0e8, 3: 0xe05434, 7: 0xe0502e, 12: 0x2a2628 },
  flamingo: { 0: 0xf6b8b4, 1: 0xfacfc8, 2: 0xf08c94, 3: 0xf09a98, 7: 0xe88a86, 12: 0xc83e54 }, ostrich: { 0: 0x5a5050, 1: 0x6a5e5a, 2: 0x4a4242, 3: 0xd8a890, 7: 0xd89a7a, 11: 0xdcb49c, 12: 0xf4ece0 } };
/* extra marks for each kind: c = the colour so far, (x,y,z) in units of its height, n = normal, s = main paint slot, S = its palette */
const MARK = {
  camel: (c, x, y, z, n, s, S) => s === 0 && y > 0.98 && z < 0.3 ? mix(c, S[6], 0.35 * sst(0.98, 1.15, y)) : c,
  donkey: (c, x, y, z, n, s, S) => { if (s !== 0) return c; if (Math.abs(x) < 0.03 && y > 0.85 && z < 0.4) c = mix(c, S[6], 0.8); if (Math.abs(z - 0.3) < 0.028 && y > 0.62) c = mix(c, S[6], 0.7); return c; }, wildass: (c, x, y, z, n, s, S) => MARK.donkey(c, x, y, z, n, s, S),
  oryx: (c, x, y, z, n, s, S) => s === 0 && Math.abs(z) < 0.4 && Math.abs(y - 0.645) < 0.022 ? mix(c, S[2], 0.8) : s === 0 && y < 0.5 ? mix(c, S[2], 0.55) : c,
  addax: (c, x, y, z, n, s, S) => s === 0 && z > 0.72 && y > 1.0 ? mix(c, S[2], 0.6) : c,
  ibex: (c, x, y, z, n, s, S) => s === 0 && y < 0.42 && n[2] > 0.2 ? mix(c, S[2], 0.8) : c, wgoat: (c, x, y, z, n, s, S) => s === 0 && (Math.abs(x) < 0.03 && y > 0.9 && z < 0.4 || Math.abs(z - 0.3) < 0.03 && y > 0.6) ? mix(c, S[2], 0.75) : c,
  deer: (c, x, y, z, n, s, S) => s === 0 && z > 0.38 && y > 0.6 && y < 1.15 && z < 0.72 ? mix(c, S[2], 0.35) : c,
  dog: (c, x, y, z, n, s, S, o) => { if (s !== 0) return c; if (y < 0.2) return mix(c, S[1], 0.85 * sst(0.2, 0.13, y)); if (o.pattern === 'patch') { const q = vn(x * 4.6 + 2.1, y * 4.2, z * 3.6 + 7.7); if (q > 0.52) return mix(c, S[1], sst(0.52, 0.57, q)); } else if (o.pattern === 'saddle' && y > 0.62 && z < 0.45) return mix(c, S[2], 0.9 * sst(0.68, 0.8, y + 0.05 * vn(x * 9, y * 9, z * 9))); return z > 0.42 && y < 0.95 && n[2] > 0.1 ? mix(c, S[1], 0.7) : c; }, hound: (c, x, y, z, n, s, S, o) => MARK.dog(c, x, y, z, n, s, S, o),
  cat: (c, x, y, z, n, s, S, o) => { if (s !== 0 || o.solid) return c; const w = Math.sin(z * 34 + Math.sin(y * 13) * 0.9); return y > 0.42 && w > 0.35 ? mix(c, S[2], 0.6 * sst(0.35, 0.6, w)) : y <= 0.42 && Math.sin(y * 46) > 0.35 ? mix(c, S[2], 0.5) : c; }, wildcat: (c, x, y, z, n, s, S) => MARK.cat(c, x, y, z, n, s, S, {}),
  hare: (c, x, y, z, n, s, S) => s === 0 ? mix(c, S[2], 0.35 * vn(x * 16, y * 16, z * 16)) : c, wolf: (c, x, y, z, n, s, S) => s === 0 && n[1] > -0.1 && y > 0.6 ? mix(c, S[2], 0.6 * sst(0.75, 1.05, y + 0.12 * vn(x * 9, y * 9, z * 9))) : c, jackal: (c, x, y, z, n, s, S) => s === 0 && y > 0.66 && z < 0.5 ? mix(c, S[2], 0.65 * sst(0.75, 0.95, y + 0.1 * vn(x * 9, y * 9, z * 9))) : c,
  boar: (c, x, y, z, n, s, S) => s === 0 ? mix(c, S[2], 0.4 * vn(x * 7, y * 15, z * 9)) : c, bear: (c, x, y, z, n, s, S) => s === 0 && y < 0.34 ? mix(c, S[2], 0.5) : c, croc: (c, x, y, z, n, s, S) => { if (s !== 0) return c; const q = cell(x * 5.5, y * 5.5, z * 5.5); return mix(c, S[2], q[0] < 0.4 ? 0.4 : q[0] > 0.72 ? 0.18 : 0); }, monitor: (c, x, y, z, n, s, S) => s === 0 && Math.sin(z * 17) > 0.35 && n[1] > -0.2 ? mix(c, S[2], 0.55) : c,
  tortoise: (c, x, y, z, n, s, S) => { if (s !== 2) return c; const q = cell(x * 1.87, 0.5, z * 1.87); return q[0] > 0.52 ? mix(c, S[7], 0.75) : mix(c, [0.86, 0.74, 0.42], 0.55 * (1 - q[0] / 0.52)); },
  partridge: (c, x, y, z, n, s, S) => s === 0 && Math.sin(z * 40) > 0.4 && Math.abs(x) > 0.25 && y < 0.75 ? mix(c, S[2], 0.6) : c, hippo: (c, x, y, z, n, s, S) => s === 0 && z > 0.55 && y < 0.52 ? mix(c, S[1], 0.5) : c,
  lion: (c, x, y, z, n, s, S) => s === 6 ? mix(c, [0.95, 0.66, 0.3], 0.42 * sst(0.62, 0.9, z + 0.25 * vn(x * 12, y * 12, z * 5))) : c, sheep: (c, x, y, z, n, s) => s === 11 ? sh(c, -0.16 * sst(0.4, 0.8, cell(x * 6.2, y * 6.2, z * 6.2)[0])) : c };
const DOWN = { sheep: 0, camel: 0.5, horse: 0.35, bear: 0.2, hippo: 0.9, oryx: 0.6, croc: 1, monitor: 0.9, boar: 0.4, goat: 0.4 };
function palette(sp, o) { const S = {}; for (const k in BASE) S[k] = hx(BASE[k]); const P = PAL[sp] || {}; for (const k in P) S[k] = hx(P[k]);
  if (o.hide !== undefined) { const c = hx(o.hide); S[0] = c; if (sp !== 'cat') S[1] = sh(c, 0.3); if (sp === 'goat') { S[6] = sh(c, -0.2); S[3] = sh(c, 0.25); } if (sp === 'horse' || sp === 'cow') { S[2] = sh(c, -0.4); S[3] = sh(c, sp === 'horse' ? -0.35 : 0.4); S[6] = sh(c, -0.5); } if (sp === 'cat') { S[2] = sh(c, -0.45); S[1] = sh(c, 0.55); } if (sp === 'donkey') S[1] = sh(c, 0.6); if (sp === 'dog' || sp === 'hound') { S[1] = o.under !== undefined ? hx(o.under) : sh(c, 0.6); S[2] = sh(c, -0.5); S[3] = S[1]; S[12] = S[1]; } }
  if (o.mane !== undefined) S[6] = hx(o.mane); if (o.wool !== undefined) S[11] = hx(o.wool); if (o.face !== undefined) { S[0] = hx(o.face); S[1] = sh(S[0], 0.1); S[2] = sh(S[0], -0.3); S[3] = sh(S[0], 0.12); }
  if(/^(horse|cow|donkey|wildass|camel)$/.test(sp))S[13]=hx(0x754125);
  if(/^(sheep|goat|wgoat|ibex)$/.test(sp))S[13]=hx(0xb78343);
  if(/^(hippo|hare|bear|hyrax)$/.test(sp))S[13]=hx(0x6a4534);
  if(/^(lion|leopard|cheetah|wolf|fox|dog|hyena)$/.test(sp))S[13]=hx(0xb78b48);
  if(sp==='croc')S[13]=mix(S[13],S[2],.294);
  if(D[sp].bird && sp!=='dove')S[13]=hx(['heron','flamingo','pelican'].includes(sp)?0xe9bd60:0x834c32);
  S[15]=mix(S[0],hx(0x563629),.5);
  S[16]=mix(S[3],S[10],.65);
  if (o.royal) { S[0] = hx(0xfaf6ee); S[1] = hx(0xf6efe4); S[2] = hx(0xe0d6c8); S[3] = hx(0xd8c8bc); S[6] = hx(0xf0dca8); S[4] = hx(0xd8a83a); } return S; }
function patch(sp, o, H) { const p = o.pattern; if (sp === 'cow') { if (p === 'black') return null; return (c, x, y, z, S) => { const q = vn(x * 5.2 + 3.3, y * 5.2, z * 4.4 + 5); return p === 'brown' ? c : mix(c, [0.96, 0.92, 0.85], sst(0.6, 0.64, q)); }; }
  if (sp !== 'sheep' && sp !== 'goat') return null; const dk = hx(o.dark || (sp === 'sheep' ? 0x5a463a : 0xe8dcc6));
  if (p === 'streaked') return (c, x, y, z) => mix(c, dk, sst(0.1, 0.35, Math.sin(z * 17 + Math.sin(y * 7) * 1.1))); if (p === 'speckled') return (c, x, y, z) => mix(c, dk, cell(x * 9, y * 9, z * 9)[0] < 0.33 ? 0.9 : 0); if (p === 'spotted') return (c, x, y, z) => { const q = cell(x * 3.4, y * 3.4, z * 3.4); return mix(c, dk, q[1] > 0.45 ? 1 - sst(0.4, 0.48, q[0]) : 0); }; return null; }
function paint(sp, f, o) { // → 11 floats per vertex
  const { n, P, N, W, q } = f, S = palette(sp, o), H = D[sp].H, out = new Float32Array(n * 11), pt = patch(sp, o, H), mk = MARK[sp], dn = DOWN[sp] ?? 1, bird = D[sp].bird, coatS = sp === 'sheep' ? 11 : 0;
  for (let i = 0; i < n; i++) { const px = P[i * 3] * q, py = P[i * 3 + 1] * q, pz = P[i * 3 + 2] * q, nx = N[i * 3] / 127, ny = N[i * 3 + 1] / 127, nz = N[i * 3 + 2] / 127, w = i * 8, ba = W[w], bb = W[w + 1], wt = W[w + 2] / 255, sa = W[w + 3], sb = W[w + 4], m = W[w + 5] / 255, ao = W[w + 6] / 255, ol = W[w + 7] / 255, x = px / H, y = py / H, z = pz / H;
    let c = S[sa]; if (sa === 0 && !bird) c = mix(c, S[1], dn * sst(0.15, 0.75, -ny) * sst(0.18, 0.34, y));
    if (pt && (sa === coatS || sa === 0 && sp === 'goat')) c = pt(c, x, y, z, S); if (mk && sa<8) c = mk(c, x, y, z, [nx, ny, nz], sa, S, o); if (m > 0) c = mix(c, S[sb], m);
    if (sa !== 8 && sa !== 9 && sa !== 13) { const g = 1 + 0.1 * (vn(x * 11, y * 11, z * 11) - 0.5); c = [c[0] * g, c[1] * g, c[2] * g]; const a = lerp(0.52, 1, ao); c = [c[0] * lerp(a, 1, 0.3), c[1] * lerp(a, 1, 0.16), c[2] * lerp(a, 1, 0.1)]; }
    let px1 = px, py1 = py; if (o.shape && ba < 7 && sa !== 8) { /* v50 the cows of Pharaoh's dream (창 41:2–4): one starved to the ribs, one round with grass */ const mid = sst(-0.72, -0.4, z) * sst(0.58, 0.3, z), bod = sst(0.5, 0.62, y), leg = (1 - bod) * sst(0.42, 0.3, y);
      if (o.shape === 'lean') { const rib = Math.sin(z * 46 + y * 5) * sst(-0.3, -0.18, z) * sst(0.34, 0.24, z) * sst(0.56, 0.66, y) * sst(0.98, 0.86, y); px1 = px * (1 - 0.4 * mid * bod - 0.34 * leg - 0.2 * bod * (1 - mid)) * (1 + 0.1 * rib * bod); py1 = py + Math.max(0, 0.74 - y) * 0.62 * H * mid * bod - 0.05 * H * mid * sst(0.86, 0.95, y) * (1 - Math.exp(-px * px * 400)); c = sh(c, rib > 0 ? 0.1 * rib : 0.34 * rib); if (y > 0.6 && z < -0.3) c = sh(c, -0.12 * (1 - bod * 0.5)); }
      else { px1 = px * (1 + 0.24 * mid * bod); py1 = py - Math.max(0, 0.72 - y) * 0.26 * H * mid * bod; } }
    if(bird && sa===7 && sp==='flamingo') c=mix(c,S[8],.957*sst(.026,.067,(pz-D[sp].n[2])/H));
    if(bird && sa===2 && ba===11 && sp==='heron')c=mix(c,S[8],.68);
    const k = i * 11; out[k] = px1; out[k + 1] = py1; out[k + 2] = pz; out[k + 3] = nx; out[k + 4] = ny; out[k + 5] = nz; out[k + 6] = clamp(c[0], 0, 1); out[k + 7] = clamp(c[1], 0, 1); out[k + 8] = clamp(c[2], 0, 1); out[k + 9] = ol > 0.99 ? 0 : -(1 - ol) - 1e-4; if(bird){
      if(ba===15 && sa!==9)out[k+9]=-13;
      else if(![3,7,8,9,13,14].includes(sa)){
        out[k+9]=[2,3].includes(ba)?-15:[7,8,12,13].includes(ba)?-16:-14;
      }
    }else if(sp==='hippo'){
      if(ba===15&&sa!==9)out[k+9]=-13;
      else if(sa===0||sa===1||sa===3)out[k+9]=-14;
    }else if(D[sp].rep){
      if(sa===13||sa===8)out[k+9]=-13;
      if(sa<=2)out[k+9]=sa===2?-15:-14;
    }
    out[k + 10] = wt < 0.02 || ba === bb ? ba : ba + bb * 32 + Math.round(wt * 255) * 1024; }
  return out; }
// ------------------------------------------------------------------ tack, fitted to the body
function dress(sp, o, f) { if (!(o.saddle || o.pack || o.bags || o.royal || o.collar)) return null; const g = new G.GB(5); g.plain = 1; const d = D[sp], H = d.H, b = d.b, { P, W, n, q } = f, v3 = (a, c, k) => [a[0] + c[0] * k, a[1] + c[1] * k, a[2] + c[2] * k];
  const near = (bones, test) => { const L = []; for (let i = 0; i < n; i++) if (bones.has(W[i * 8]) && W[i * 8 + 3] < 8) { const p = [P[i * 3] * q, P[i * 3 + 1] * q, P[i * 3 + 2] * q]; if (test(p)) L.push(p); } return L; };
  const cy=b[0][3],rings=new Map();
  // A blanket lies on the convex perimeter of a transverse section.
  // In particular the underside of a hump is not a circular arc.
  const arc=64,cosines=Array.from({length:arc},(_,j)=>Math.cos(j*TAU/arc));
  function ring(z){
    const key=Math.round(z/H*2048);
    if(rings.has(key))return rings.get(key);
    const section=new Float32Array(arc);
    const idx=f.near;
    for(let j=0;j<idx.length;j+=3){
      const a=idx[j],h=idx[j+1],k=idx[j+2];
      if(W[a*8]>5||W[a*8]===1)continue;
      const za=P[3*a+2]*q-z,zh=P[3*h+2]*q-z,zk=P[3*k+2]*q-z;
      if((za<0)===(zh<0)&&(zh<0)===(zk<0))continue;
      for(let i=0;i<3;i++){
        const l=idx[j+i],r=idx[j+(i+1)%3],lo=P[l*3+2]*q-z,hi=P[r*3+2]*q-z;
        if((lo<0)===(hi<0))continue;
        const t=lo/(lo-hi), x=lerp(P[l*3],P[r*3],t)*q,y=lerp(P[l*3+1],P[r*3+1],t)*q-cy;
        if(y<-.38*H)continue;
        for(let k=0;k<arc;k++)section[k]=Math.max(section[k],y*cosines[k]+x*cosines[(k+48)%64]);
      }
    }
    rings.set(key,section);
    return section;
  }
  function rad(z,a,pad){
    const row=ring(z),x=Math.sin(a),y=Math.cos(a);
    let radius=H;
    for(let i=0;i<arc;i++){
      const da=y*cosines[i]+x*cosines[(i+48)%64];
      if(da>.29)radius=Math.min(radius,(row[i]+pad)/da);
    }
    return clamp(radius,.094*H,H);
  }
  const atRing=(z,a,pad)=>{
    const r=rad(z,a,pad);
    return [Math.sin(a)*r,cy+Math.cos(a)*r,z];
  };
  function cloth(z0,z1,angle,pad,c,trim){
    const woven=trim&&o.saddle;
    // 16 intervals from the spine to each selvage and 16 longitudinal
    // bands. The packed pair is exact even in a half-float vertex colour.
    const sw=woven?(x,y,z)=>-64-32*Math.round(16*Math.abs(Math.atan2(x,y-cy))/angle)
      -Math.round(16*(z-z0)/(z1-z0)):0;
    const drape=(u,v)=>{
      const a=(u*2-1)*angle,z=lerp(z0,z1,v);
      const loose=Math.abs(a)/angle;
      const wave=(.0031*Math.sin(v*34+a)+.0017*Math.cos(v*17-a*5))*loose**2;
      return atRing(z,a,pad+H*wave);
    };
    g.surf(drape,woven?32:24,16,{b:0,j:0,sw,c,cuv:!woven&&trim?(u,v)=>v<.06||v>.94?trim:c:null});
    const edge=G.mixHex(c,0x24170a,.53);
    // Hem has a return on all four sides, so the cloth cannot float off
    // the back when viewed along its edge.
    for(const end of [0,1])for(const across of [false,true]){
      g.surf((u,v)=>{
        const U=across?u:end,V=across?end:u;
        const p=drape(U,V),q=atRing(p[2],(U*2-1)*angle,pad*.24);
        return p.map((x,i)=>lerp(x,q[i],v));
      },across?32:16,1,{b:0,j:0,c:edge,ds:true,ol:.3});
    }
  }
  function strap(z,w,c){
    g.surf((u,v)=>atRing(z+(v*2-1)*w,TAU*u,.012*H),48,4,
      {b:0,j:0,cuv:(u,v)=>v===1||v===0?G.mixHex(c,0x250e04,.66):c});
  }
  // head frame: straps that go round the muzzle and behind the cheeks
  const hs = [0, b[11][3], b[11][4]], u = (() => { const e = [0, d.n[1] - hs[1], d.n[2] - hs[2]], l = hyp(...e); return [0, e[1] / l, e[2] / l]; })(), vv = [0, u[2], -u[1]], hl = hyp(d.n[1] - hs[1], d.n[2] - hs[2]), headV = near(new Set([11]), () => true);
  const band = (t, w, c, tilt = 0) => { const L = headV.map(p => { const e = [p[0], p[1] - hs[1], p[2] - hs[2]]; return [e[0], e[1] * vv[1] + e[2] * vv[2], e[1] * u[1] + e[2] * u[2]]; }).filter(p => Math.abs(p[2] - t * hl - tilt * p[1]) < 0.05 * H), cU = (Math.max(...L.map(p => p[1])) + Math.min(...L.map(p => p[1]))) / 2, rr = a => { let r = 0.02; for (const p of L) { const e = Math.abs(Math.atan2(Math.sin(Math.atan2(p[0], p[1] - cU) - a), Math.cos(Math.atan2(p[0], p[1] - cU) - a))); if (e < 0.55) r = Math.max(r, hyp(p[0], p[1] - cU) * Math.cos(e)); } return r + 0.008 * H; };
    if (L.length < 4) return; const pt = (a, s) => { const r = rr(a), X = Math.sin(a) * r, Y = cU + Math.cos(a) * r, Z = t * hl + tilt * Y + s; return [X, hs[1] + vv[1] * Y + u[1] * Z, hs[2] + vv[2] * Y + u[2] * Z]; }; for (let i = 0; i < 12; i++) { const a = i / 12 * TAU, a2 = (i + 1) / 12 * TAU; g.tri(pt(a, -w), pt(a, w), pt(a2, -w), { b: 11, c, j: 0 }); g.tri(pt(a2, -w), pt(a, w), pt(a2, w), { b: 11, c, j: 0 }); } return pt; };
  const mz = 0, top = z => rad(z, 0, 0), dark = c => G.mixHex(c, 0, 0.35), lite = c => G.mixHex(c, 0xffffff, 0.3), sph = (at, r, c, bone = 0, s) => g.sph(1, 9, 7, { at, s: s || [r, r, r], c, b: bone, j: 0 });
  if(o.saddle){
    const cam=sp==='camel',z0=-.224*H,z1=.19*H,angle=cam?1.695:1.76;
    cloth(z0,z1,angle,.022*H,o.saddle,0xe6c268);
    cloth(z0+.06*H,z1-.05*H,.58,.036*H,dark(o.saddle));
    strap(.117*H,.018*H,0x604028);
    // Raised rolls are shaped over the cloth and turn down at the sides.
    for(const j of [-1,1]){
      const z=(j===1?.109:-.133)*H,front=j===1;
      const xw=front?.068:.105,depth=front?.031:.039;
      g.surf((u,v)=>{
        const x=(v*2-1)*xw,t=u*TAU,l=Math.sqrt(Math.max(0,1-(x/xw)**4));
        return [x*H,cy+top(z)+H*(.028-.37*Math.abs(x)+.039*l*Math.sin(t)),z+H*l*depth*Math.cos(t)];
      },12,12,{cuv:(u,v)=>u<.07?0x42251b:Math.abs(v-.5)>.35?0x633a27:0x81502c,j:0,ds:true,ol:.56});
    }
    const nose=band(cam?.66:.603,.0092*H,0x69452c);
    const brow=band(.063,.009*H,0x6a4428,-.29);
    if(nose&&brow)for(const sg of [1,-1]){
      const a=nose(sg*1.877,0),b=brow(sg*1.908,0);
      const pt=(u,v)=>{
        const bend=Math.sin(PI*u),w=(v-.5)*H*.018;
        return [lerp(a[0],b[0],u)+.011*H*bend*sg,
           lerp(a[1],b[1],u)+vv[1]*(w-.008*H*bend),
           lerp(a[2],b[2],u)+vv[2]*(w-.008*H*bend)];
      };
      g.surf(pt,8,3,{b:11,j:0,cuv:(u,v)=>v===0||v===1?0x382216:0x754229,ds:true});
      sph(a,.012*H,0xcb9a45,11);
      sph(b,.008*H,0xb6894c,11);
    }
    if(cam)for(const s of [1,-1])for(let i=0;i<5;i++){
      const z0=(-.176+i*.078)*H;
      const [x,y,z]=atRing(z0,angle*s,.022*H);
      const col=[0xb3472e,0xdeb662,0x254e87,0xe0b25f,0xad4629][i];
      g.cyl(.0032*H,.0036*H,.035*H,5,{at:[x,y-.014*H,z],j:0,c:0x795532,ol:0});
      sph([x,y-.025*H,z],.006*H,0xe4b774);
      g.cyl(.0046*H,.0108*H,.029*H,7,{at:[x,y-.041*H,z],c:col,j:.065,ol:.26});
    }
  }
  if (o.pack) { cloth(-0.2 * H, 0.18 * H, 1.45, 0.02 * H, dark(o.pack)); for (const s of [1, -1]) { const r = rad(0, 1.45 * s, 0.09 * H); sph([s * r, cy + 0.06 * H, -0.01 * H], 0, o.pack, 0, [0.1 * H, 0.15 * H, 0.19 * H]); sph([s * r, cy + 0.19 * H, -0.01 * H], 0, lite(o.pack), 0, [0.05 * H, 0.03 * H, 0.09 * H]); } const y = cy + top(0) + 0.06 * H; g.cyl(0.07 * H, 0.07 * H, 0.46 * H, 9, { at: [0, y, 0.03 * H], rz: PI / 2, c: 0xb8986a, b: 0, j: 0 }); g.cyl(0.055 * H, 0.055 * H, 0.4 * H, 9, { at: [0, y - 0.01 * H, -0.12 * H], rz: PI / 2, c: 0x9a5a3a, b: 0, j: 0 }); strap(0.1 * H, 0.014 * H, 0x8a7048); strap(-0.13 * H, 0.014 * H, 0x8a7048); band(0.62, 0.012 * H, 0x8a6a44); band(0.06, 0.012 * H, 0x8a6a44, -0.35); }
  if (o.bags) for (const s of [1, -1]) { const z = -0.27 * H, r = rad(z, 1.35 * s, 0.05 * H); sph([s * r, cy + 0.05 * H, z], 0, 0x6e4a2c, 0, [0.05 * H, 0.1 * H, 0.11 * H]); sph([s * (r + 0.012 * H), cy + 0.11 * H, z], 0, 0x50341e, 0, [0.052 * H, 0.045 * H, 0.115 * H]); sph([s * (r + 0.065 * H), cy + 0.075 * H, z], 0, 0xe0b850, 0, [0.008 * H, 0.014 * H, 0.014 * H]); }
  if(o.bags){
    const z=-.271*H,y=cy+top(z)+.034*H;
    const roll=(x,r,len,c)=>g.cyl(r*H,r*H,len*H,14,
      {at:[x*H,y,z],rz:PI/2,c,j:0,capB:true,capT:true,ol:.46});
    roll(0,.051,.343,0xc0a878);
    for(const sg of [1,-1]){
      roll(.121*sg,.053,.018,0x63412c);
      roll(.171*sg,.032,.009,0x917253);
      roll(.174*sg,.023,.009,0xb99868);
      const x=.114*sg*H;
      g.surf((u,v)=>[x+(v-.5)*H*.017,y-H*.008-u*.121*H,z+H*.054],
             4,1,{j:0,ds:true,c:0x624529,ol:.5});
    }
  }
  if (o.royal) { const GO = 0xe8b840; cloth(-0.25 * H, 0.17 * H, 1.7, 0.018 * H, 0x2c55a8, GO); cloth(-0.09 * H, 0.03 * H, 1.72, 0.028 * H, 0xb8402e, GO); strap(0.23 * H, 0.02 * H, GO); band(0.6, 0.014 * H, GO); band(0.06, 0.014 * H, GO, -0.35); const p = v3(hs, vv, 0.13 * H); g.cyl(0.02 * H, 0.03 * H, 0.05 * H, 8, { at: p, c: GO, b: 11, j: 0 }); for (const s of [-1, 0, 1]) g.sph(1, 7, 6, { at: [s * 0.022 * H, p[1] + 0.12 * H, p[2] - 0.02 * H - Math.abs(s) * 0.012 * H], s: [0.018 * H, 0.1 * H, 0.022 * H], rz: -s * 0.2, rx: -0.15, c: s ? 0xb8402e : 0xe8b840, b: 11, j: 0 }); }
  if (o.collar) { const p = b[1], N = b[11], t = 0.55, c = [0, lerp(p[3], N[3], t), lerp(p[4], N[4], t)], e = Math.atan2(N[4] - p[4], N[3] - p[3]); g.cyl(0.128 * H, 0.142 * H, 0.05 * H, 12, { at: c, rx: e, c: o.collar, b: 1, j: 0 }); sph(v3(c, [0, -Math.sin(e) * 0.6, Math.cos(e)], 0.135 * H), 0.026 * H, 0xf0cc58, 1); }
  return g.count ? g : null; }
// ------------------------------------------------------------------ files and meshes
// The contact point is the underside of the rotated pad, which on short
// legs can be considerably lower than the nominal toe. Keep only support
// vertices, sampled once per species from the actual near mesh.
const pads=new Map();
function indexPads(sp,file){
  if(!AB[sp]?.[24])return file;
  const {P,W,n,q}=file,H=D[sp].H,sets=[[],[],[],[]];
  const leg=b=>b>=21?b-21:b>=17?b-17:b>=7&&b<=10?b-7:b>=2&&b<=5?b-2:-1;
  for(let i=0;i<n;i++){
    const k=i*8,a=W[k],b=W[k+1],j=leg(a),y=P[3*i+1]*q;
    if(j<0||y>.67*H)continue;
    const w=W[k+2]/255;
    if(w>.16&&leg(b)!==j)continue;
    sets[j].push([P[i*3]*q,y,P[i*3+2]*q,a*16,b*16,w]);
  }
  const dirs=Array.from({length:24},(_,j)=>[Math.sin(j*TAU/24),Math.cos(j*TAU/24)]);
  const data=sets.map(set=>{
    const ids=new Set();
    for(const id of new Set(set.map(p=>p[3])))for(const [s,c] of dirs){
      let low=Infinity,out;
      for(const p of set)if(p[3]===id){
        const d=p[1]*c+p[2]*s;
        if(d<low){out=p;low=d;}
      }
      if(out)ids.add(out);
    }
    return new Float32Array(Array.from(ids).flat());
  });
  pads.set(sp,data);
  return file;
}
function supportPads(rig,m,st){
  const d=rig.def,lowBody=m.paw&&m.b[0][3]<.748*m.H;
  if(!lowBody&&!st.lie&&!rig.am?.remaining||st.grip||st.dead||st.mv||st.atk)return;
  const pts=pads.get(d.sp);
  if(!pts)return;
  const slide=rig.slide||(rig.slide=new Float32Array(rig.rot.length));
  up0.call(rig,poseMatrix);
  const b=rig.bones,gy=rig.gy;
  for(let j=0;j<4;j++){
    const p=pts[j];
    let low=m.H;
    for(let i=0;i<p.length;i+=6){
      const x=p[i],y=p[i+1],z=p[i+2],u=p[i+3],v=p[i+4],w=p[i+5];
      const y1=b[u+1]*x+b[u+5]*y+b[u+9]*z+b[u+13];
      const y2=b[v+1]*x+b[v+5]*y+b[v+9]*z+b[v+13];
      low=Math.min(low,y1+(y2-y1)*w);
    }
    const diff=gy[j]-low-.008*m.H;
    if(diff>0)slide[(j+2)*3+1]+=Math.min(diff,.136*m.H);
  }
}

const FILES = {}, LIVE = [];
function parse(ab) { const dv = new DataView(ab), hl = dv.getUint32(0, true), h = JSON.parse(new TextDecoder().decode(new Uint8Array(ab, 4, hl))); let o = 4 + hl; const n = h.n, P = new Int16Array(ab.slice(o, o + n * 6)); o += n * 6; const near = new Uint16Array(ab.slice(o, o + h.near * 2)); o += h.near * 2; const far = new Uint16Array(ab.slice(o, o + h.far * 2)); o += h.far * 2; const N = new Int8Array(ab.slice(o, o + n * 3)); o += n * 3; return { n, P, near, far, N, W: new Uint8Array(ab.slice(o, o + n * 8)), q: h.q, bs: h.bs }; }
B.file = sp => FILES[sp] || (FILES[sp] = (function go(k) { return fetch(`assets/beasts/${sp}.bin?${B.V}`).then(r => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); }).then(bytes=>indexPads(sp,parse(bytes))).catch(e => { if (k) return new Promise(r => setTimeout(r, 700)).then(() => go(k - 1)); FILES[sp] = null; throw e; }); })(2));
// Make the field notebook from the standing skin, including folded wings.
// Its dimensions stay in metres until the whole illustration is laid out.
B.illustration = sp => B.file(sp).then(f => {
  const verts=paint(sp,f,{}),rig=new G.Rig(AB[sp]),b=rig.bones;
  G.animAnimal(rig,{seed:1.5,speed:0,phase:0},4.66);rig.update(G.m4());
  for(let i=0,j=0;i<f.n;i++,j+=11){
    const o=i*8,a=f.W[o]*16,h=f.W[o+1]*16,w=f.W[o+2]/255;
    for(let q=j;q<=j+3;q+=3){
      const x=verts[q],y=verts[q+1],z=verts[q+2],l=q===j?1:0;
      for(let c=0;c<3;c++)verts[q+c]=lerp(
        b[a+c]*x+b[a+c+4]*y+b[a+c+8]*z+b[a+c+12]*l,
        b[h+c]*x+b[h+c+4]*y+b[h+c+8]*z+b[h+c+12]*l,w);
    }
  }
  return {verts,ind:f.near};
});
function assemble(sp, o, f) { const main = paint(sp, f, o), g = dress(sp, o, f), coat = G.Fleece && G.Fleece.coat(sp, f, main, o); let verts = main, ind = f.near, far = f.far; if (g) { const w = G.weld(g), n = f.n; verts = new Float32Array(main.length + w.verts.length); verts.set(main); verts.set(w.verts, main.length); const add = src => { const a = new Uint16Array(src.length + w.ind.length); a.set(src); for (let i = 0; i < w.ind.length; i++) a[src.length + i] = w.ind[i] + n; return a; }; ind = add(f.near); far = add(f.far); }
  if(coat) ({verts,ind}=G.Fleece.round(coat,verts,ind));
  if(o.drape) drapeSkin(sp,verts);
  const m = R.meshWelded({ verts, ind, big: false, uniq: verts.length / 11, count: ind.length }, f.bs.slice()); m.far = R.meshShare(m, far); if (coat) m.coat = coat;
  // The field journal can hit-test the animated silhouette. The geometry
  // already lives in the shared species cache; no WebGL readback is needed.
  m.outlineFile=f;
  if (D[sp].bird||D[sp].rep||sp==='hippo') {
    const H=D[sp].H,b=D[sp].b,kind=({tortoise:1,croc:2,monitor:3,hippo:4,partridge:20,goose:21,heron:22,dove:23})[sp]||24;
    const eye=b[15]||b[11],radius=Math.max(.018,Math.hypot(eye[3]-b[11][3],eye[4]-b[11][4])/(H*.732));
    m.hide={H,dye:new Float32Array([kind,eye[3]/H,eye[4]/H,radius])};
  }
  return m; }
/* v61 어깨에 멜 때: 통째로 한 뼈이던 몸통을 앞 · 가운데 · 뒤로 나눈 살갗. 쓰러진 짐승의 귀 뼈 두 자리(13 · 14)를 앞몸 · 뒷몸으로 빌려 써요 */
function drapeSkin(sp,V){const HIND=new Set([4,5,6,9,10,12,19,20,23,24]),z1=D[sp].b[2][4]*.82,z0=D[sp].b[4][4]*.82,end=(b,z)=>b===0?(z>0?13:14):b===13||b===14?11:b;
  for(let i=0;i<V.length;i+=11){const c=Math.abs(V[i+10]),q=V[i+10]<0?Math.round(c-1):Math.round(c),top=Math.floor(q/262144)*262144,r=q-top,b0=r&31,b1=(r>>5)&31,w=(r>>10)&255,z=V[i+2];let n;
    if((b0===0||w===255)&&(b1===0||w===0)){const t=z>0?clamp(z/z1,0,1):clamp(z/z0,0,1),e=t*t*(3-2*t);n=((z>0?13:14)<<5)+(Math.round(e*255)<<10);}
    else{const o=b0===0?b1:b0;n=b0===0||b1===0?(b0===0?(HIND.has(o)?14:13):end(b0,z))+((b1===0?(HIND.has(o)?14:13):end(b1,z))<<5)+(w<<10):end(b0,z)+(end(b1,z)<<5)+(w<<10);}
    n+=top;V[i+10]=V[i+10]<0?-n-1:n;}}
B.drape = m => { if (!m || !D[m.species] || D[m.species].bird || D[m.species].rep || D[m.species].b.length !== 25) return null; if (m.drape === undefined) { m.drape = null; B.file(m.species).then(f => { m.drape = assemble(m.species, Object.assign({}, m.opt, { drape: 1 }), f); }).catch(() => { }); } return m.drape; };
let blank = null; const queue = []; let busy = false;
function pump() { if (busy || !queue.length) return; busy = true; const j = queue.shift(); B.file(j.sp).then(f => { const m = assemble(j.sp, j.o, f), h = j.m; if (h.freed) R.free(m); else Object.assign(h, m, { wait: false }); }).catch(e => { console.warn('beast', j.sp, e && e.message); try { Object.assign(j.m, R.meshIdx(G.animalOld(j.sp, Object.assign({ seed: 5 }, j.o)).gb), { wait: false }); } catch (e2) { } }).finally(() => { busy = false; setTimeout(pump, 0); }); }
/* the mesh is handed out at once (empty) and filled in as soon as its file is here */
B.mesh = function (sp, o) { if (!D[sp]) return null; const g = new G.GB(1); if (!blank) { g.tri([0, 0, 0], [0, 0.001, 0], [0.001, 0, 0], { c: 0 }); blank = g.take(); } const m = R.meshIdx({ d: blank }); m.bs = [0, 1, 0, 2.5]; m.wait = true; m.species = sp; m.opt = o || {}; queue.push({ sp, o: o || {}, m }); pump(); return m; };
B.busy = () => busy || queue.length > 0;
G.animalOld = G.animal;
// ------------------------------------------------------------------ motion
const up0 = G.Rig.prototype.update; G.Rig.prototype.update = function (M) { this.root = M; return up0.call(this, M); };
// Phase offsets are added. LH → LF → RH → RF at the walk, diagonal pairs
// at the trot, same-side pairs at the pace.
const GAITS = B.gaits = { walk: { o: [0.75, 0.25, 0, 0.5], duty: 0.595, lift: 0.075 }, trot: { o: [0, 0.5, 0.5, 0], duty: 0.41, lift: 0.12 }, pace: { o: [0, 0.5, 0.04, 0.54], duty: 0.465, lift: 0.1 }, gallop: { o: [0.52, 0.66, 0, 0.14], duty: 0.235, lift: 0.145 }, bound: { o: [0.5, 0.55, 0, 0.03], duty: 0.245, lift: 0.18 } }, GN = Object.keys(GAITS);
const old = G.animAnimal;
function limb(rig, S, J, F, bU, bL, T, body, keep) { // bends a leg so its foot is at T (z forward, y up; the animal's own frame)
  const c = Math.cos(body.p), s = Math.sin(body.p), dy = T[1] - body.y - body.oy, dz = T[0], ty = (dy * c + dz * s - (body.roll || 0) * F[0]) / (body.cr || 1) + body.y, tz = -dy * s + dz * c; // into the body's frame
  const ay = J[1] - S[1], az = J[2] - S[2], by = F[1] - J[1], bz = F[2] - J[2], l1 = hyp(ay, az), l2 = hyp(by, bz), side = (J[2] - S[2]) * (F[1] - S[1]) - (J[1] - S[1]) * (F[2] - S[2]) < 0 ? 1 : -1;
  let vy = ty - S[1], vz = tz - S[2];
  const mx = (l1 + l2) * 0.9985, mn = Math.abs(l1 - l2) + 0.02 * l1;
  if (body.plant) {
    // A rigid pivot made the hoof leave the ground at both ends of a stride.
    // Travel is limited independently of stride length and leg joint angles.
    const slide = rig.slide || (rig.slide = new Float32Array(rig.rot.length)), k = bU * 3;
    const dz = clamp((tz - F[2]) * (bU < 4 ? .24 : .18), -.115*mx, .115*mx);
    vz -= dz;
    const down = Math.sqrt(Math.max(0, mx*mx-vz*vz));
    const dy = clamp(vy + down - Math.max(0, mx - hyp(F[1]-S[1],F[2]-S[2])) - .004*mx, -.105*mx, bU<4?.075*mx:.031*mx);
    vy -= dy; slide[k+1] = dy; slide[k+2] = dz;
  }
  let L = hyp(vy, vz) || 1e-4;
  if (L > mx || L < mn) { const k = clamp(L, mn, mx) / L; vy *= k; vz *= k; L *= k; }
  const ph = Math.atan2(vz, -vy), al = Math.acos(clamp((l1 * l1 + L * L - l2 * l2) / (2 * l1 * L), -1, 1)), t1 = ph + side * al, jy = -Math.cos(t1) * l1, jz = Math.sin(t1) * l1, t2 = Math.atan2(vz - jz, -(vy - jy)), r1 = -(t1 - Math.atan2(az, -ay)), r2 = -(t2 - Math.atan2(bz, -by)) - r1;
  rig.rot[bU * 3] = Math.atan2(Math.sin(r1), Math.cos(r1)); rig.rot[bL * 3] = Math.atan2(Math.sin(r2), Math.cos(r2)); if (keep) { rig.rot[bU * 3] *= keep; rig.rot[bL * 3] *= keep; } }
function reachDown(def, m, want, faces) { // how far the neck and head must turn for the mouth to touch the ground
  const N = def[1], S = def[11], ny = S[3] - N[3], nz = S[4] - N[4], hy = m.n[1] - S[3], hz = m.n[2] - S[4]; let best = [0.8, 0.4], bd = 9; const rest = Math.atan2(-hy, hz); for (let a = 0; a < 2.7; a += 0.05) for (const face of faces || [1.0, 1.25, 1.45]) { const c = Math.cos(a), s = Math.sin(a), sy = N[3] + ny * c - nz * s, l = hyp(hy, hz), y = sy - Math.sin(face) * l, e = Math.abs(y - want) + 0.02 * a; if (e < bd) { bd = e; best = [a, face - rest - a]; } } return best; }
// Match the muzzle to a raised water surface or a bundle. The horizontal
// distance follows from the same neck and skull rotations as the pose.
B.rim=function(def,y){
  const m=def?.meta,N=def[1],S=def[11];
  if(!m?.n||!N||!S)return null;
  const [pitch,skull]=reachDown(def,m,y,[.15,.29,.43,.55,.66,.82,.94,1.14,1.27]);
  const a=pitch+skull;
  const z=N[4]+(S[3]-N[3])*Math.sin(pitch)+(S[4]-N[4])*Math.cos(pitch)+
    (m.n[1]-S[3])*Math.sin(a)+(m.n[2]-S[4])*Math.cos(a);
  return {pitch,skull,z};
};
const nz = (t, s) => { const i = Math.floor(t), f = t - i, a = h3(i, s | 0, 3), b = h3(i + 1, s | 0, 3); return a + (b - a) * f * f * (3 - 2 * f); };
function settle(rig, key, dt, rate) { const n = rig.rot.length, m = rig.am || (rig.am = { rot: new Float32Array(n), off: [0, 0, 0], key: '' }); if (!m.init || m.rot.length !== n) { m.rot = new Float32Array(rig.rot); m.off = rig.off.slice(); m.init = true; m.key = key; m.b = 0; if (rig.slide) m.slide = rig.slide.slice(); return; }
  if(key!==m.key){
    if(rig.def[24]&&(key==='L'||m.key==='L')){
      m.foldDuration=rig.boardKneel?.727:key==='L'?1.18+rig.def.meta.H*.273:.877;
      m.remaining=m.foldDuration;
    }
    m.key=key;m.b=1;
  }
  let k=m.b>0?-Math.expm1(-dt*(rate||6)*(1+(1-m.b)*5)):1;
  if(m.b>0)m.b-=dt*1.6;
  if(m.remaining>0){
    const w=sst(0,m.foldDuration,m.remaining);
    m.remaining=Math.max(0,m.remaining-dt);
    k=1-sst(0,m.foldDuration,m.remaining)/w;
  }
  if (rig.slide) {
    if (!m.slide) m.slide = new Float32Array(n);
    for (let i = 4; i < 36; i++) rig.slide[i] = m.slide[i] += (rig.slide[i] - m.slide[i]) * k;
  }
  for (let i = 0; i < n; i++) { m.rot[i] += (rig.rot[i] - m.rot[i]) * k; rig.rot[i] = m.rot[i]; } for (let c = 0; c < 3; c++) { m.off[c] += (rig.off[c] - m.off[c]) * k; rig.off[c] = m.off[c]; }
  // The rotating pastern and hoof follow an arc, so linear translation
  // alone would take the toes through the ground halfway into a rest.
  if(m.remaining>0) supportFold(rig,m);
}
const poseMatrix=G.m4();
function supportFold(rig,mem){
  const H=rig.def.meta.H,b=rig.def;
  up0.call(rig,poseMatrix);
  const heel=rig.def.meta.paw?.033:.046;
  let low=H;
  for(let j=0;j<4;j++){
    const foot=rig.world[21+j],knee=rig.world[7+j],ground=rig.gy?.[j]||0;
    const toe=Math.min(foot[13]-b[21+j][3]*foot[5]+Math.min(0,.073*H*foot[9]),
        foot[13]-heel*H,knee[13]-.046*H);
    low=Math.min(low,toe-ground);
  }
  const a=mem.remaining/mem.foldDuration;
  rig.off[1]-=clamp(low,-.24*H,(b.sp==='hippo'?.004:.054)*H)*sst(0,.17,Math.min(a,1-a));
}
// In a grazing pose the base of the neck comes out of the shoulder.
// Solve for the forward branch of the arc. A short neck must never fold
// back through the brisket to try to reach a patch below the hooves.
function forage(def,m){
  const H=m.H,N=def[1],S=def[11],ny=S[3]-N[3],nz=S[4]-N[4],
        hy=m.n[1]-S[3],hz=m.n[2]-S[4],nl=hyp(ny,nz),hl=hyp(hy,hz);
  const face=m.paw?1.228:1.341, target=N[3]-(def.sp==='hare'?.158:.093)*H;
  const dip=Math.asin(clamp((target-Math.sin(face)*hl)/nl,.13,.854));
  const pitch=dip+Math.atan2(ny,nz), skull=face+Math.atan2(hy,hz)-pitch;
  const lack=Math.max(0,target-Math.sin(face)*hl-Math.sin(dip)*nl);
  const extend=Math.min(lack*.563,nl*.438),drop=Math.min(.196*H,lack-extend*Math.sin(dip));
  const reach=Math.max(.044*H, m.f[0][2]+(def.sp==='camel'?.565:.407)*H-N[4]-(nl+extend)*Math.cos(dip)-hl*Math.cos(face));
  return {pitch,skull,drop,reach,sy:ny*extend/nl,sz:nz*extend/nl};
}
function feedPose(rig,m,g,k,tilt,dt,near){
  const H=m.H, M=rig.root, W=near&&M&&G.Game?.W?.(),b=rig.bones;
  let raise=rig.lips||0;
  if(k>.945&&W){
    const x=b[180]*m.n[1]+b[184]*m.n[2]+b[188],
          y=b[181]*m.n[1]+b[185]*m.n[2]+b[189],
          z=b[182]*m.n[1]+b[186]*m.n[2]+b[190];
    const sc=hyp(M[0],M[1],M[2])||1;
    const d=(W.heightAt(x,z)-y)/sc+.079*H;
    if(Math.abs(d)<.62*H)raise=clamp(raise+clamp(d,-.095*H,.095*H)*Math.min(.53,dt*7),-.098*H,.126*H);
  }else if(k<.67)raise*=Math.exp(-dt*6);
  rig.lips=raise;
  const tr=rig.slide;
  tr[4]=(raise-g.drop)*k;
  tr[5]=(g.reach+H*clamp(tilt*.41,-.031,.178))*k;
  tr[34]=g.sy*k;tr[35]=g.sz*k;
}
function ground(rig, m, on) { // how far each foot must go up or down for the slope under it
  const g = rig.gy || (rig.gy = [0, 0, 0, 0]), M = rig.root, W = on && M && G.Game && G.Game.W && G.Game.W(); if (!W) { for (let i = 0; i < 4; i++) g[i] *= 0.8; return g; } const y0 = W.heightAt(M[12], M[14]); if (Math.abs(y0 - M[13]) > 0.06) { for (let i = 0; i < 4; i++) g[i] *= 0.8; return g; }
  const sc = hyp(M[0], M[1], M[2]) || 1; for (let i = 0; i < 4; i++) { const f = m.f[i], x = M[12] + M[0] * f[0] + M[8] * f[2], z = M[14] + M[2] * f[0] + M[10] * f[2], y = clamp((W.heightAt(x, z) - y0) / sc, -0.3 * m.H, 0.3 * m.H); g[i] += (y - g[i]) * 0.3; } return g; }
function step(rig, st, t, legH) { // speed, phase, gait weights: shared by everything on legs
  const tm = rig.mt === undefined ? t - 1 / 60 : rig.mt; let dt = t - tm; rig.mt = t; if (!(dt > 0)) dt = 1 / 60; dt = Math.min(dt, 0.1); const sc = rig.root ? hyp(rig.root[0], rig.root[1], rig.root[2]) || 1 : 1, v = (st.speed || 0) / sc, q = rig.bs || (rig.bs = { v: 0, ph: Math.random(), w: { walk: 1, trot: 0, pace: 0, gallop: 0, bound: 0 }, f: 1 }); q.v += (v - q.v) * Math.min(1, dt * 9); const u = q.v, fr = u * u / (9.8 * legH);
  let lam = legH * clamp(2.3 * Math.pow(Math.max(fr, 0.01), 0.3), 0.7, 5.2); if (st.gw) { let d = (st.phase || 0) - (q.lp || 0); q.lp = st.phase || 0; const f = clamp(Math.abs(d) / TAU / dt, 0, 7); q.f += (f - q.f) * Math.min(1, dt * 8); if (q.f > 0.2 && u > 0.2) lam = clamp(u / q.f, 0.6 * legH, 5.5 * legH); q.ph = (st.phase || 0) / TAU; } else q.ph += (st.back ? -1 : 1) * u / lam * dt;
  return { dt, u, fr, lam, q }; }
// The shoulder, elbow and carpus are distinct pivots. The hind limb folds
// the other way at the stifle and hock. Work down from the trunk so the
// coat stays continuous and no long segment is folded through the floor.
function foldLegs(rig,m,drop){
  const b=rig.def,H=m.H,sp=b.sp,cat=m.paw&&sp!=='hippo';
  const angle=(a,z)=>Math.atan2(z[4]-a[4],a[3]-z[3]);
  const bend=(a,z,dy,dir)=>dir*Math.acos(clamp(dy/hyp(z[3]-a[3],z[4]-a[4]),-.97,.997));
  for(let i=0;i<4;i++){
    const side=(i%2?-1:1),front=i<2,s=b[2+i],e=b[17+i],k=b[7+i];
    const foot=b[21+i],dir=front?1:-1;
    const ey=(front?(cat?.098:.086):.136)*H;
    const thick={hippo:.122,bear:.061,hyrax:.033,hare:.035,porcupine:.035,mongoose:.029,cat:.024}[sp]||0;
    const ky=((m.paw?(front?.076:.069):(front?.035:.045))+thick)*H;
    const fy=foot[3]+(m.paw?.004:front?-.006:-.004)*H;
    const a=bend(s,e,s[3]-drop-ey,-dir);
    const ey1=s[3]-drop-Math.cos(a)*hyp(e[3]-s[3],e[4]-s[4]);
    const d=bend(e,k,ey1-ky,dir);
    const l=bend(k,foot,ky-fy,m.paw&&front?1:-dir);
    const r0=angle(s,e)-a,r1=angle(e,k)-d;
    rig.set(2+i,r0,side*(front?-.085:.123),0);
    rig.set(17+i,r1-r0,side*dir*.122,0);
    const r2=angle(k,foot)-l;
    rig.set(7+i,r2-r1,0,0);
    const toes=m.paw?.011:front?1.44:-.667;
    rig.set(21+i,toes-r2,side*(front?.066:.209),0);
  }
}
function recline(rig,st,t,m,gy,tilt,dt,seed,ear){
  const b=rig.def,H=m.H,by=b[0][3],camel=b.sp==='camel';
  const height=({sheep:.144-.052*(st.clip||0),camel:.006,boar:.012,cow:.007,hyena:.074,hippo:.007,
    bear:.012,hare:.009,hyrax:.006,wolf:-.001,cat:-.021}[b.sp]??(m.paw?-.012:-.011))*H;
  const breath=Math.sin(t*1.54+seed);
  const drop=2*by-H-height-.0038*H*breath;
  const roll=clamp(Math.atan2(.5*(gy[0]+gy[2]-gy[1]-gy[3]),m.f[0][0]-m.f[1][0]),-.245,.245);
  rig.off[1]=-drop;
  rig.set(0,tilt,0,roll);
  foldLegs(rig,m,drop);
  const target=st.sleep?1:sst(.605,.805,nz(t*.068+seed,5))*(1-clamp(Math.abs(st.attend||0)*2.2,0,1));
  const nap=rig.restNod=lerp(rig.restNod??target,target,-Math.expm1(-dt*2.27));
  const look=(nz(t*.19+seed,9)-.5)+clamp(st.attend||0,-.49,.49);
  const nod=.036*Math.sin(t*.72+seed*2)+breath*.015;
  const broad=b.sp==='boar'||b.sp==='hippo';
  const neck=broad?(b.sp==='hippo'?-.158+.047*nap:-.044+.129*nap):(camel?-.115:.047)+nap*(camel?.444:.294);
  rig.set(1,neck+nod,.52*look+nap*.37,nap*.046);
  rig.set(11,-nod*.58+nap*(broad?.053:.158),.46*look+.115*nap,.038*Math.sin(t*.55+seed));
  ear(.161*nap);
  rig.snooze=nap;
  rig.kg=(1-nap)*(camel||/^(cow|sheep|goat)$/.test(b.sp)?.75:.017)*sst(.23,.44,nz(t*.32+seed,11));
  const sway=(seed%2<1?-1:1);
  // Settle the tail behind the flank, also for a naturally raised tail.
  const base=b[6],mid=b[12],tip=m.tip;
  const length=hyp(mid[3]-base[3],mid[4]-base[4]);
  const end=hyp(tip[1]-mid[3],tip[2]-mid[4]);
  const baseY=base[3]-drop,pad=({horse:.108,donkey:.086,wildass:.083,cow:.087,oryx:.079,camel:.085,lion:.133,cheetah:.079}[b.sp]||.052)*H;
  const a=-Math.asin(clamp((baseY-pad)/(length+.39*end),-.1,.924));
  const tailY=baseY+length*Math.sin(a);
  const c=-Math.asin(clamp((tailY-pad)/end,-.144,.825));
  const tx=a-Math.atan2(mid[3]-base[3],base[4]-mid[4]);
  const wrap=v=>Math.atan2(Math.sin(v),Math.cos(v));
  rig.set(6,wrap(tx),.182*sway,.042*sway);
  rig.set(12,wrap(c-Math.atan2(tip[1]-mid[3],mid[4]-tip[2])-tx),.782*sway,.061*Math.sin(t*.87+seed));
  if(rig.bs)rig.bs.touch=rig.bs.contacts=0;
  return settle(rig,'L',dt,3.2);
}
function quad(rig, st, t, def, m) {
  rig.zero(); const H = m.H, legH = def[2][3], s = step(rig, st, t, legH), { dt, u, fr, lam, q } = s, sd = st.seed || 0, A = clamp(u / (0.9 * Math.sqrt(legH)), 0, 1), small = H < 0.5, by = def[0][3], R3 = rig.rot; rig.scl.fill(1);
  const say = (b, x, y, z) => { R3[b * 3] += x; R3[b * 3 + 1] += y || 0; R3[b * 3 + 2] += z || 0; };
  const tg = { walk: 0, trot: 0, pace: 0, gallop: 0, bound: 0 }; if (st.gw) Object.assign(tg, st.gw); else if (def.sp === 'hare') tg.bound = 1; else { const run = sst(1.6, 2.6, fr) , tr = sst(0.45, 0.8, fr); tg.gallop = run; tg[def.sp === 'camel' ? 'pace' : 'trot'] = tr * (1 - run); tg.walk = 1 - Math.max(tr, run); }
  let sum = 0; for (const n of GN) { q.w[n] += ((tg[n] || 0) - q.w[n]) * Math.min(1, dt * 6); sum += q.w[n]; } const w = q.w, ph = q.ph, wR = (w.gallop + w.bound) / (sum || 1);
  const body = { y: by, oy: 0, p: 0 }, gy = ground(rig, m, st.near !== false), tilt = clamp(Math.atan2((gy[2] + gy[3] - gy[0] - gy[1]) / 2, m.f[0][2] - m.f[2][2]), -0.4, 0.4), lift = (gy[0] + gy[1] + gy[2] + gy[3]) / 4;
  const legs = (fn, keep) => { for (let i = 0; i < 4; i++) { const T = fn(i); limb(rig, [0, def[2 + i][3], def[2 + i][4]], [0, def[7 + i][3], def[7 + i][4]], m.f[i], 2 + i, 7 + i, T, body, keep); } };
  const ear = (a, b) => { const f = Math.pow(Math.max(0, Math.sin(t * 0.9 + sd * 3)), 16), g = Math.pow(Math.max(0, Math.sin(t * 1.13 + sd)), 20); say(13, a, -f * 0.7, (b || 0) + f * 0.35 * Math.sin(t * 30)); say(14, a, g * 0.7, -(b || 0) - g * 0.35 * Math.sin(t * 27)); };
  const tail = (l, sw) => { const f = Math.pow(Math.max(0, Math.sin(t * 0.7 + sd)), 6); say(6, l, 0, Math.sin(t * 2.1 + sd) * 0.12 * sw + Math.sin(t * 8 + sd) * 0.4 * f * sw); say(12, l * 0.4, 0, Math.sin(t * 2.1 + sd - 0.8) * 0.2 * sw + Math.sin(t * 8 + sd - 0.9) * 0.55 * f * sw); };
  if (st.dead) { const w2 = Math.abs(def[2][2]) * 1.25; rig.off[1] = -by + w2; rig.set(0, 0, 0, 1.52); for (let i = 0; i < 4; i++) { rig.set(2 + i, (i < 2 ? -0.28 : 0.22) + (i % 2 ? 0.16 : -0.08), 0, 0); rig.set(7 + i, i < 2 ? 0.35 : -0.25, 0, 0); } rig.set(1, 0.2, 0, 0.12); rig.set(11, -0.1, 0, 0.1); rig.set(6, 0.3, 0, 0); return settle(rig, 'D', dt, 9); }
  rig.snooze=0;
  if(st.lie&&def[24])return recline(rig,st,t,m,gy,tilt,dt,sd,ear);
  /* v51 js/maul.js: the blows. w = gathering, a = the blow, r = after it. The hind feet stay where they are; the weight goes back, then through */
  q.touch = 0;
  if(st.grip){
    G.Struggle.beast(st.grip,rig,m,body,gy,legs,ear,tail);
    return settle(rig,'defend',dt,9.5);
  }
  const V = st.mv; if (V && V.k !== 'ram' && V.ph !== 'r') { const w = V.ph === 'w', x = V.u, sd2 = V.side, z0 = Math.abs(def[4][4]); let p = 0, oy = 0, fw = 0, paw = null;
    if (V.k === 'slam') { const up = w ? sst(0.08, 0.8, x) : 1 - sst(0.12, 0.62, x), a = (def.sp === 'bear' ? 1.12 : 0.82) * up, dn = w ? 0 : Math.sin(PI * clamp((x - 0.55) / 0.45, 0, 1)); p = -a + 0.1 * dn; oy = z0 * Math.sin(a) - 0.05 * H * up - 0.12 * H * dn; fw = -z0 * (1 - Math.cos(a)); paw = up > 0.04 ? up : null; say(1, 0.35 * up + (w ? 0.08 * Math.sin(t * 21) * up : 0) + 0.2 * dn); say(11, 0.35 * up - 0.1 * dn); ear(0.6); }
    else if (V.k === 'claw') { const g = w ? sst(0, 0.75, x) : 1, s = w ? 0 : sst(0.12, 0.6, x), f = w ? 0 : 1 - sst(0.72, 1, x); p = w ? -0.24 * g : -0.24 * (1 - s) - 0.24 * Math.sin(PI * s) + 0.08 * s * f; oy = z0 * Math.sin(-p) * 0.75 - 0.08 * H * g * f; fw = -0.13 * H * g * (1 - s) + 0.12 * H * s * f; R3[1] = sd2 * (0.24 * g * (1 - s) - 0.38 * s * f); R3[2] = sd2 * (-0.1 * g * (1 - s) + 0.1 * s * f); paw = -1 - (w ? g : 1 - s) ; V.s = s; V.g = g; V.f = w ? 1 : f; say(1, -0.08 * g + 0.2 * s, sd2 * (-0.2 * g * (1 - s) + 0.25 * s * f)); say(11, 0.05, sd2 * 0.1 * s); ear(0.7); }
    else { const g = w ? sst(0, 0.7, x) : 1, s = w ? 0 : sst(0.05, 0.5, x), sh = w ? 0 : Math.sin(PI * clamp((x - 0.5) / 0.5, 0, 1)); p = 0.13 * g * (1 - s) - 0.05 * s; oy = -(0.17 * g * (1 - s) + 0.05 * s) * H; fw = (-0.16 * g * (1 - s) + 0.2 * s) * H; const tossU = V.k === 'toss' ? 1 : 0; say(1, -0.22 * g * (1 - s) + (tossU ? -0.35 : 0.3) * s, sh * 0.35 * Math.sin(x * 30)); say(11, 0.24 * g * (1 - s) - 0.2 * s, 0, sh * 0.3 * Math.sin(x * 30 + 1)); ear(0.8); }
    body.p = R3[0] = p; body.oy = rig.off[1] = oy; rig.off[2] = fw; legs(i => [m.f[i][2] - fw + (i < 2 && !w && V.k !== 'slam' ? 0.16 * H * Math.sin(PI * clamp(x * 1.6, 0, 1)) : 0), gy[i] + (i < 2 && !w && V.k !== 'slam' ? 0.05 * H * Math.sin(PI * clamp(x * 2, 0, 1)) : 0)]);
    if (paw > 0) { const k = sst(0.04, 0.5, paw), o = Math.sin(t * 11) * 0.05 * (w ? 1 : 0); for (const i of [0, 1]) { rig.set(2 + i, lerp(R3[(2 + i) * 3], -0.55 + o * (i ? 1 : -1), k), 0, (i ? 1 : -1) * 0.18 * k); rig.set(7 + i, lerp(R3[(7 + i) * 3], w ? 0.95 : 0.35, k)); } }
    else if (paw !== null) { const i = sd2 > 0 ? 0 : 1, g = V.g, s = V.s, f = V.f, z = m.f[i][2] - fw + H * lerp(0.2, 0.8, Math.sin(PI * Math.min(1, s * 0.75))) * g * f, y = H * (0.62 * g * (1 - s) + 0.62 * s * (1 - 0.5 * s)) * f; limb(rig, [0, def[2 + i][3], def[2 + i][4]], [0, def[7 + i][3], def[7 + i][4]], m.f[i], 2 + i, 7 + i, [z, y], body); say(2 + i, 0, 0, sd2 * (0.55 * g * (1 - s) - 0.75 * s) * f); }
    say(6, -0.4); say(12, 0, 0, Math.sin(t * 9) * 0.4); return settle(rig, 'M', dt, w ? 13 : 30); }
  if (st.atk === 1) { const k = Math.sin(t * 34) * 0.012; body.oy = rig.off[1] = -0.13 * H; body.p = R3[0] = 0.12 + k; legs(i => [m.f[i][2] - (i < 2 ? -0.05 : 0.02) * H, 0]); say(1, 0.32); say(11, -0.25, 0, k * 3); ear(m.paw ? 0.8 : 0.5); say(6, -0.4); say(12, 0, 0, Math.sin(t * 9) * 0.4); return settle(rig, 'W', dt, 16); }
  if (st.atk === 2) { const rear = def.sp === 'bear' || def.sp === 'lion' ? 1 : 0.35; body.p = R3[0] = -0.28 - rear * 0.35; body.oy = rig.off[1] = (0.1 + rear * 0.16) * H; limb(rig, [0, def[4][3], def[4][4]], [0, def[9][3], def[9][4]], m.f[2], 4, 9, [m.f[2][2] - 0.1 * H, 0], body); limb(rig, [0, def[5][3], def[5][4]], [0, def[10][3], def[10][4]], m.f[3], 5, 10, [m.f[3][2] - 0.04 * H, 0], body); rig.set(2, -1.05); rig.set(3, -0.7); rig.set(7, 0.5); rig.set(8, 0.25); say(1, -0.1); say(11, 0.12); ear(m.paw ? 0.9 : 0.5); say(6, -0.6); return settle(rig, 'S', dt, 20); }
  // standing and moving
  const TM = rig.tame, tw = TM ? sst(0, 1, TM.w) : 0, gr = st.graze && A < 0.4 && !TM, look = gr ? sst(0.62, 0.72, nz(t * 0.16 + sd, 4)) : 1, kg = rig.kg = lerp(rig.kg || 0, gr ? 1 - look : 0, Math.min(1, dt * 2.6)), g = rig.grass || (rig.grass = forage(def,m)), c2 = Math.cos(ph * TAU * 2), c1 = Math.sin(ph * TAU);
  const shift = (1 - A) * Math.sin(t * 0.35 + sd) * 0.01 * H, br = (1 - A) * Math.sin(t * 1.7 + sd) * 0.004 * H; body.oy = rig.off[1] = lift + br - A * H * (0.014 + 0.02 * wR) + A * H * (0.008 * c2 * (1 - wR) + 0.035 * Math.sin(ph * TAU - 0.6) * wR) - kg * .008 * H; body.p = R3[0] = tilt + A * (0.055 * Math.sin(ph * TAU + 0.9) * wR) + kg * .019; rig.off[0] = shift; R3[2] = A * (1 - wR) * c1 * 0.018;
  const river=st.river?.deep&&def.sp==='hippo'?st.river:null;
  if(river){
    const r=river.deep;
    body.oy=rig.off[1]-=H*.058*r*river.push;
    body.p=R3[0]-=r*(.038*river.air+.061*river.push+.038*river.breath);
  }
  const tuck = def.sp === 'hare' ? 1 - A : 0;
  body.oy = rig.off[1] -= H*(.081*tuck + .011*A);
  body.p = R3[0] -= .12*tuck;
  body.roll = Math.sin(R3[2]); body.cr = Math.cos(R3[2]); body.plant = true;
  const motion = sst(.015,.29,A);
  // Same support phase for animation and sound. At speed, adjust contact
  // duration first. A foot planted on the ground moves backwards at v.
  const pivot=(1-A)*sst(.103,1.639,Math.abs(st.pivot||0));
  rig.pivot=(rig.pivot||0)+pivot*dt*1.814;
  const oldContacts = q.contacts; q.contacts = 0;
  legs(i => {
    let z = 0, y = 0, contact = 0;
    for (const n of GN) {
      const k = q.w[n] / (sum || 1); if (k < .003) continue;
      const gt = GAITS[n], duty = Math.max(gt.duty*.76, Math.min(gt.duty, legH * 1.018 / lam));
      let p = (ph + gt.o[i]) % 1; if (p < 0) p += 1;
      const tr = Math.min(lam*duty, legH*1.09);
      if (p < duty) { z += k * tr * (.5 - p/duty); contact += k; }
      else {
        const e = (p-duty)/(1-duty);
        // Ease up from the toe and reach forward before setting down.
        const forward = e*e*(3-2*e) - Math.min(1.4,(1-duty)/duty)*e*(1-e)*(1-2*e);
        z += k * tr * (forward-.5);
        y += k * gt.lift * H * Math.pow(Math.sin((e + .17*e*(1-e))*PI),1.34) * clamp(.45 + u/(2.2*Math.sqrt(legH)),0,1.25);
      }
    }
    if (contact >= .5) q.contacts |= 1<<i;
    const f = m.f[i], rest = (1-A) * (i>=2 && !small && !m.paw ? sst(.35,.57,Math.sin(t*.21+sd*2))*sst(0,.23,(i===2?1:-1)*Math.sin(t*.09+sd)) : 0);
    z = motion * (z + (def[2+i][4] - f[2])*.61*A) + (.05*rest + (i<2 ? -.017 : .183)*tuck)*H;
    if (i<2) z+=kg*(i===(sd%2>=1?0:1)?.092:-.072)*H;
    let terrain = gy[i];
    const M = rig.root, W = st.near !== false && M && G.Game && G.Game.W && G.Game.W();
    if (W && Math.abs(z)>.004 && Math.abs(W.heightAt(M[12],M[14])-M[13])<.06) {
      const x0 = M[12]+M[0]*f[0]+M[8]*f[2], z0 = M[14]+M[2]*f[0]+M[10]*f[2];
      terrain += clamp((W.heightAt(x0+M[8]*z,z0+M[10]*z)-W.heightAt(x0,z0))/(hyp(M[0],M[1],M[2])||1),-.15*H,.15*H);
    }
    const shiftStep=pivot*Math.max(0,Math.sin(TAU*rig.pivot+(i===0||i===3?0:PI)));
    const adjust=.067*H*shiftStep+(i<2?.043*H*Math.sin(PI*sst(i*.23,i*.23+.69,kg)):0);
    // The long hind foot of the hare and the deep pads of the hippo
    // carry weight at the heel as well as at the toes.
    const padH=def.sp==='hippo'?.022:0;
    const air=river?river.deep*river.air:0;
    const reach=air*H*(i<2?.056:.148);
    const fold=air*H*(i<2?.076:.105);
    return [f[2]+z*(1-.75*air)-reach,terrain+y*motion*(1-.8*air)+rest*.02*H+adjust+padH*H+fold];
  });
  q.touch = oldContacts === undefined || u < .23 ? 0 : q.contacts & ~oldContacts;
  body.plant = false;
  const tg2 = TM ? TM.g || (TM.g = reachDown(def, m, (TM.k === 'feed' ? 0.8 : 0.87) * H, [0.7, 0.85, 1])) : null;
  if(kg>.0001)feedPose(rig,m,g,kg,tilt,dt,st.near!==false);
  const yaw = clamp((1 - tw) * (st.headYaw || 0) + (tw ? TM.side * 0.3 * tw : 0) + (1 - tw) * (1 - A) * (1 - kg) * (nz(t * 0.22 + sd, 1) - 0.5) * 1.5 * (st.graze ? look : 1), -1.2, 1.2), nib = kg * Math.sin(t * 6 + sd) * 0.05, al = rig.listen = lerp(rig.listen || 0, st.alert ? 1 : 0, -Math.expm1(-dt * (st.alert ? 13 : 4)));
  say(1, kg * g.pitch + (tw ? tw * (tg2[0] + 0.02 * Math.sin(t * 1.3)) : 0) + A * (0.05 * c2 * (1 - wR) - 0.1 * Math.sin(ph * TAU + 0.5) * wR + 0.12 * wR) - tilt * 0.7 * (1 - kg) - al * 0.12, yaw * 0.5 + kg * Math.sin(t * 0.8 + sd) * 0.12); say(11, kg * g.skull + (tw ? tw * (tg2[1] + (TM.k === 'feed' ? 0.035 * Math.sin(t * 9) : 0.02 * Math.sin(t * 2.1))) : 0) + nib - A * (0.03 * c2 + 0.06 * wR) - tilt * 0.3 * (1 - kg) + al * 0.05, yaw * 0.5, kg * Math.sin(t * 3.1 + sd) * 0.04 + (1 - A) * (1 - kg) * (nz(t * 0.2 + sd, 6) - 0.5) * 0.16);
  if(st.rack?.w){
    const q=st.rack,k=q.w;
    for(const b of [1,11]){
      const i=b*3;
      const bite=b===1?.012*Math.sin(2.8*t+sd):.044*Math.sin((q.kind==='water'?4.3:7.1)*t+sd);
      R3[i]=lerp(R3[i],(b===1?q.pitch:q.skull)+bite,k);
      R3[i+1]*=1-k;R3[i+2]*=1-k;
    }
    say(6,0,.184*k*Math.sin(t*4.6+sd));
  }
  if(st.relax){
    const w=st.relax,turn=st.attend||0;
    say(1,-.087*w,.16*w*turn,-.049*w*turn);
    say(11,.046*w,.097*w*turn,.105*w*turn);
    say(6,-.143*w,.129*w*Math.sin(t*8.76+sd));
    say(12,0,.183*w*Math.sin(t*8.76+sd-.51));
    say(13,.116*w,-.117*w,.066*w);
    say(14,.116*w,.117*w,-.066*w);
  }
  if (V && V.k === 'ram') { const w = V.ph === 'w', g = w ? sst(0, 0.4, V.u) : V.ph === 'a' ? 1 : 1 - sst(0, 0.4, V.u), ts = V.toss ? Math.sin(PI * clamp(V.toss / 0.42, 0, 1)) : 0; say(1, 0.5 * g - 1.05 * ts, 0); say(11, 0.32 * g - 0.4 * ts); /* head down, then up under him */
    if (w) { const k = g * (1 - sst(0.86, 1, V.u)), c = Math.sin(V.u * 17), i = V.side > 0 ? 0 : 1; body.oy = rig.off[1] -= 0.05 * H * g; body.p = R3[0] += 0.06 * g; rig.off[2] = -0.07 * H * g; limb(rig, [0, def[2 + i][3], def[2 + i][4]], [0, def[7 + i][3], def[7 + i][4]], m.f[i], 2 + i, 7 + i, [m.f[i][2] + 0.07 * H + 0.2 * H * c * k, gy[i] + 0.12 * H * Math.max(0, Math.cos(V.u * 17)) * k], body); } }
  if (st.hit > 0) { const k = st.hit * st.hit, s = st.hitS || 1; rig.off[1] -= 0.1 * H * k; rig.off[0] += s * 0.05 * H * k; R3[2] -= s * 0.3 * k; R3[1] += s * 0.16 * k; say(1, -0.35 * k, -s * 0.5 * k); say(11, 0.2 * k, 0, s * 0.3 * k); } /* v51 the blow goes through the whole body */
  if (st.kneel > 0.01) { /* struck again while it reels: the forelegs give way, the chest goes down, the hind legs still stand (js/hitfeel.js) */ const k = st.kneel, s = st.hitS || 1; body.oy = rig.off[1] -= 0.2 * H * k; body.p = R3[0] += 0.3 * k; R3[2] -= s * 0.08 * k;
    for (let i = 0; i < 4; i++) limb(rig, [0, def[2 + i][3], def[2 + i][4]], [0, def[7 + i][3], def[7 + i][4]], m.f[i], 2 + i, 7 + i, [m.f[i][2] - (i < 2 ? 0.1 * H * k : 0), gy[i]], body); say(1, 0.5 * k, -s * 0.2 * k); say(11, 0.22 * k); }
  else if ((rig.lm = lerp(rig.lm || 0, st.limp > 0 && u > 0.3 ? st.limp : 0, -Math.expm1(-dt * 6))) > 0.01) { /* a wounded animal runs unevenly: it spares the foreleg on the hurt side (carried bent, only brushing the ground), and nods and dips at every stride */ const L = rig.lm * (1 - wR * 0.3), c = Math.max(0, Math.sin(ph * TAU)), s = st.hitS || 1, i = s > 0 ? 0 : 1;
    body.oy = rig.off[1] -= 0.05 * H * L * c; R3[2] -= s * 0.13 * L * c; say(1, 0.38 * L * c, 0); say(11, 0.12 * L * c);
    const sw = Math.sin(ph * TAU + 0.6), k = Math.min(1, L * 1.25), F = m.f[i]; if (k > 0.35) limb(rig, [0, def[2 + i][3], def[2 + i][4]], [0, def[7 + i][3], def[7 + i][4]], F, 2 + i, 7 + i, [F[2] + (0.04 * sw - 0.05) * H, gy[i] + (0.13 + 0.035 * sw) * H * k], body); }
  ear(wR * 0.7 * A + kg * 0.2 - al * 0.2 - tuck * .21, tuck*.085);
  if(river){
    const r=river.deep,air=r*river.air,breathe=r*river.breath;
    say(1,-.083*r-.034*air-.062*breathe,.032*air*Math.sin(t*1.69+sd));
    say(11,-.044*r-.083*breathe,0,.037*air*Math.sin(t*1.11+sd));
    // Flick water off each ear in succession as the nostrils break the surface.
    for(const s of [-1,1]){
      const q=r*river.ears*Math.sin(t*30.17+s*.907);
      say(s===-1?13:14,.356*q+.253*river.hidden,s*(.467*q+.342*river.hidden),s*.567*q);
    }
  }
  if(def[13]&&!/^(hippo|porcupine)$/.test(def.sp)){
    const turn=rig.earLook=lerp(rig.earLook||0,st.earTurn||0,-Math.expm1(-dt*15));
    say(13,-.142*Math.max(0,turn),-.38*turn,.096*turn);
    say(14,.142*Math.min(0,turn),-.38*turn,.096*turn);
  }
  if (tuck) { say(13,-.18*tuck,.26*tuck*Math.sin(t*2.3+sd)); say(14,-.11*tuck,-.31*tuck*Math.cos(t*2.45+sd)); }
  tail(wR * -0.75 * A - 0.15 * A, 1 - 0.7 * A); if (st.wag) { say(6, 0, Math.sin(t * 15) * 0.55 * st.wag); say(12, 0, Math.sin(t * 15 - 0.8) * 0.5 * st.wag); say(0, 0, Math.sin(t * 15 + 1.2) * 0.035 * st.wag); } if (A > 0.05) say(6, 0, 0, c1 * 0.12 * A);
  settle(rig, (gr ? 'G' : '') + 'M', dt, 7); }
const FLYN = { goose: 1.42, stork: 1.38, ibis: 1.36, flamingo: 1.46, heron: 0.55, pelican: 0.6, vulture: 1.0, ostrich: 1.2 }; // how far forward the neck lies in flight (0 = upright)
function birdA(rig, st, t, def, m) {
  rig.zero(); rig.scl.fill(1); const H = m.H, legH = def[4][3], { dt, u, lam, q } = step(rig, st, t, legH), sd = st.seed || 0, A = clamp(u / (0.6 * Math.sqrt(legH)), 0, 1), R3 = rig.rot, by = def[0][3], say = (b, x, y, z) => { R3[b * 3] += x; R3[b * 3 + 1] += y || 0; R3[b * 3 + 2] += z || 0; };
  const open = target => {
    if (def.sp === 'ostrich') target *= .22;
    if (rig.span === undefined) rig.span = target;
    const w = rig.span += clamp(target-rig.span,-dt*4.63,dt*6.215);
    const k = sst(0,1,w), out = Math.max(.001,Math.sqrt(k));
    for (const b of [2,3]) {
      const leave = Math.max(.001,1-sst(.17,.92,k));
      rig.scl.fill(leave,b*3,b*3+3);
      say(b,0,0,(b===2?1:-1)*.38*k);
    }
    for(const b of [7,8]){
      rig.scl[b*3] = Math.max(.001,k); rig.scl[b*3+1] = rig.scl[b*3+2] = out;
      say(b,0,(b===7?1:-1)*.368*(1-k),0);
    }
  };
  if(def[15]){
    const phase=t*.431+sd*1.43+.072*Math.sin(t*1.1+sd);
    const x=phase-Math.floor(phase);
    rig.scl[46] = st.dead||st.sleep?.084:1-.917*sst(0,.022,x)*(1-sst(.022,.064,x));
  }
  if (st.dead) { open(0); rig.off[1] = -by + 0.07 * H; rig.set(0, 0, 0, 2.6); rig.set(1, 0.4, 0, 0.5); rig.set(4, 0.6); rig.set(5, 0.4); return settle(rig, 'D', dt, 9); }
  if (st.fly && def.sp!=='ostrich') {
    const big=by>.45, f=(big?7.5:17)*(st.glide?.35:1);
    // Advance locally so switching to a glide never jumps to another beat.
    const a=rig.flap=(rig.flap??sd)+dt*f, k=rig.push=lerp(rig.push??1,st.glide?.145:1,1-Math.exp(-dt*6.4));
    open(1);
    const lift=.131+.731*Math.sin(a)*k, bend=.627*Math.sin(a-.898)*k;
    for(const i of [0,1]){
      const side=i?-1:1;
      say(7+i,.038+.169*Math.cos(a)*k,side*.041*k*Math.cos(a+.81),side*lift);
      say(12+i,-.091*Math.sin(a+.66)*k,side*.135*k*Math.sin(a-.38),side*bend);
    }
    rig.off[1]=-Math.sin(a-.19)*.043*H*k;
    say(0,-.05);say(4,1.28);say(5,1.28);say(9,.246);say(10,.246);
    const nk=clamp((FLYN[def.sp]??.9)-Math.atan2(def[11][4]-def[1][4],def[11][3]-def[1][3]),-.2,1.5);
    const fold=def.sp==='heron'||def.sp==='pelican';
    const long = def.sp==='flamingo';
    say(1,nk+(fold?-.348:long?-.428:0));
    if(def[14])say(14,fold?.973:long?.703:.083);
    say(11,-nk*.921-(fold?.737:long?.346:.072));
    return settle(rig,'F',dt,12);
  }
  const ph = q.ph, stretch = Math.pow(Math.max(0, Math.sin(t * 0.19 + sd * 4)), 40) * (1 - A), sit = st.lie ? 1 : 0; open(st.flap ? 1 : sst(.11,.951,stretch)); if (st.flap || stretch > .11) { const z = (0.35 + Math.sin(t * 14) * 0.5) * rig.span; say(7, 0, 0, z); say(8, 0, 0, -z); }
  const body = { y: by, oy: rig.off[1] = -A * 0.03 * legH + Math.sin(t * 1.8 + sd) * 0.003 * H - sit * legH * 0.82, p: 0 }; const gr = st.graze && A < 0.3 && !sit; const dip = rig.kg = lerp(rig.kg || 0, gr && nz(t * 0.3 + sd, 2) > 0.36 ? 1 : 0, Math.min(1, dt * 5)), peck = dip * (0.82 + 0.18 * Math.max(0, Math.sin(t * 7 + sd))); const g = rig.gd || (rig.gd = reachDown(def, m, 0.0)); R3[0] = body.p = dip * (legH < 0.3 ? 0.35 : 0.2);
  for (const i of [0, 1]) { let p = (ph + i * 0.5) % 1, z = 0, y = 0; const tr = Math.min(lam * 0.6, legH * 1.1); if (p < 0.6) z = tr * (0.5 - p / 0.6); else { const e = (p - 0.6) / 0.4; z = tr * (-0.5 + e * e * (3 - 2 * e)); y = 0.16 * legH * Math.sin(e * PI); } const K = sst(0.02, 0.2, A); limb(rig, [0, def[4 + i][3], def[4 + i][4]], [0, def[9 + i][3], def[9 + i][4]], m.f[i], 4 + i, 9 + i, [m.f[i][2] + z * K, m.f[i][1] + y * K], body); }
  if(def.sp==='flamingo'&&!sit){
    const rest=sst(.129,.761,Math.sin(.258*t+sd))*(1-A)*(1-dip);
    const leg=Math.sin(sd)>0?4:5;
    rig.rot[leg*3] = lerp(rig.rot[leg*3],1.608,rest);
    rig.rot[(leg+5)*3] = lerp(rig.rot[(leg+5)*3],-3.025,rest);
    rig.off[0]=(leg===4?1:-1)*rest*Math.abs(def[4][2]);
  }
  if(def[14]){
    const stir=(1-dip)*(1-A)*.089*Math.sin(t*1.72+sd);
    say(14,stir,0,stir*.187); say(11,-stir*.814);
  }
  const bob = Math.sin(ph * TAU * 2) * A, yw = (1 - A) * (1 - dip) * (Math.round(nz(t * 0.9 + sd, 1) * 4) / 4 - 0.5) * 1.6; rig.yw = lerp(rig.yw || 0, yw, Math.min(1, dt * 14)); say(1, peck * g[0] - body.p * dip * 0.6 + bob * 0.12, rig.yw * 0.3); say(11, peck * g[1] - bob * 0.16, rig.yw * 0.7); say(6, Math.sin(t * 1.3 + sd) * 0.06, 0, Math.sin(ph * TAU) * 0.08 * A); settle(rig, (gr ? 'G' : '') + (sit ? 'L' : 'M'), dt, 9); }
function crawl(rig, st, t, def, m) {
  rig.zero();
  const H=m.H,{dt,u,q}=step(rig,st,t,H*.6),sd=st.seed||0,by=def[0][3];
  const tort=def.sp==='tortoise',croc=def.sp==='croc',A=sst(0,tort?.13:.64,u);
  if(st.dead){
    rig.off[1]=-by*.3;rig.set(0,0,0,2.9);
    for(let i=2;i<=5;i++)rig.set(i,.3);
    if(rig.n>14)rig.scl[43]=.08;
    return settle(rig,'D',dt,8);
  }
  const M=rig.root,W=G.Game?.W?.();
  const deep=croc&&(st.river?st.river.deep>.89:M&&W?.water&&W.water.level-W.heightAt(M[12],M[14])>.35);
  const swim=rig.paddle=lerp(rig.paddle||0,deep?1:0,-Math.expm1(-dt*5));
  const wave=q.ph*TAU, beat=(rig.wake??sd)+dt*(1.48+.146*u);
  rig.wake=beat;
  const k=A*(1-swim);
  const gy=ground(rig,m,!deep&&st.near!==false);
  const tilt=clamp(Math.atan2((gy[2]+gy[3]-gy[0]-gy[1])*.5,m.f[0][2]-m.f[2][2]),-.32,.32);
  const f=tort?.017:.097;
  const sway=f*(k*Math.sin(wave)+.669*swim*Math.sin(beat));
  const lift=(gy[0]+gy[1]+gy[2]+gy[3])*.25;
  rig.off[1]=lift-.038*H*(1-A)*(1-swim)+.007*H*Math.sin(t*2.26+sd)+.006*H*swim*Math.sin(beat);
  rig.set(0,tilt,sway);
  const reach=clamp(st.headYaw||0,-.536,.536);
  const look=(1-A)*(nz(t*.195+sd,1)-.5)*(tort?.741:.438)+reach;
  const feed=(1-A)*((st.graze&&!croc)?.254:0);
  rig.dip=lerp(rig.dip||0,feed,-Math.expm1(-dt*3));
  rig.set(1,-swim*(.044+.034*(st.river?.breath||0))+rig.dip+Math.sin(t*1.68+sd)*.019,look-sway*1.21);
  rig.set(6,0,f*1.74*k*Math.sin(wave-.86)+(1-A)*.065*Math.sin(t*.72+sd)+swim*(.191+.053*A)*Math.sin(beat-1.01));
  rig.set(12,0,f*2.16*k*Math.sin(wave-1.824)+(1-A)*.109*Math.sin(t*.72+sd-1)+swim*(.26+.139*A)*Math.sin(beat-2.04));
  // Opposite fore and hind legs walk as pairs, or trail the body when
  // the tail is doing the work in the water.
  const tr=rig.slide||(rig.slide=new Float32Array(rig.n*3));
  for(let i=0;i<4;i++){
    const a=i%2?-1:1,leg=i+2,j=i+7,p=(q.ph-Math.floor(q.ph)+(i===0||i===3?0:.5))%1;
    const off=sst(.583,1,p);
    const swing=p<.583?p/.583:1-off;
    const raise=k*(tort?.127:.175)*H*Math.sin(off*PI);
    const turn=(swing-.5)*k*(tort?.61:1.096);
    const rot=turn*a+swim*a*(i<2?.921:1.163);
    rig.set(leg,0,rot);
    rig.set(j,-.137*Math.sin(off*PI)*A,rot*-.59+.159*a*swim);
    const r=m.f[i];
    tr[leg*3+1]=clamp(gy[i]+Math.sin(tilt)*r[2]-rig.off[1],-H*.167,H*.129)
         +raise+.127*H*swim;
  }
  const phase=t*(croc?.18:.24)+sd*.517;
  rig.scl[43]=1-.946*sst(.975,.998,1-Math.abs((phase%1+1)%1-.5));
  if(croc){
    const v=st.mv;
    const open=v?.ph==='w'?sst(0,.615,v.u):v?.ph==='a'?1-sst(.04,.47,v.u):st.atk===1?1:0;
    const g=rig.gape=lerp(rig.gape||0,open,1-Math.exp(-dt*(open>.5?13:33)));
    rig.rot[3]-=.227*g;
    rig.set(11,-.299*g,0,0);
    rig.set(13,.786*g+.003*(1+Math.sin(t*1.52+sd)));
  }else if(!tort){
    const out=sst(.721,.965,Math.cos(t*2.11+sd));
    rig.scl[40]=.041+.959*out;rig.scl[41]=.047+.952*out;
    rig.set(13,Math.sin(t*29+sd)*.126*out,.128*Math.cos(t*6.74+sd)*out);
    tr[41]=-.056*(1-out);
  }else{
    tr[5]=-.046*sst(.685,.988,Math.sin(t*.721+sd))*(1-k);
  }
  settle(rig,'M',dt,8);
}
// The two folds of an eyelid meet about the eye line. The lower jaw is
// weighted under the lips only. Each animal has its own blink rhythm.
function animalFace(rig,st,t,sp) {
  if(rig.def[15]?.[0]!=='blink')return;
  const seed=st.seed||0, cycle=3.1+1.8*nz(t*.041+seed,43);
  const rest=st.dead||st.sleep&&!st.lie, phase=t*.272+seed*1.461+.136*Math.sin(.682*t+seed*.62);
  const u=(phase-Math.floor(phase))*cycle;
  const close=rest?1:Math.min(sst(0,.073,u),sst(.215,.084,u));
  const f=rest?.074:1-.928*Math.max(close,rig.snooze||0);
  rig.scl[46]=f;
  const feed=rig.kg||0, pant=st.pant||0;
  if(!st.dead) {
    const chew=seed*4+t*(sp==='hare'?8.6:5.37)+.4*Math.sin(t*1.47+seed);
    const growl=st.snarl>0?Math.min(1,st.snarl*4)*(.154+.031*Math.sin(27*t)):0;
    rig.set(16,growl+feed*.034*(1-Math.cos(chew))+.031*pant*(1+Math.sin(16*t)),.012*feed*Math.sin(chew),0);
  }
}
G.animAnimal = function (rig, st, t) { const def = rig.def, m = def && def.meta; if (!m || rig.n < 13) return old(rig, st, t); if (m.bird) birdA(rig, st, t, def, m); else if (m.rep) crawl(rig, st, t, def, m); else { quad(rig, st, t, def, m); supportPads(rig,m,st); animalFace(rig, st, t, def.sp); } if (rig.rc && rig.rc.on && G.Motion && G.Motion.reactStep) G.Motion.reactStep(rig, 1 / 60, true); };
/* cats: 식빵 굽기 · 웅크려 자기 · 그루밍 · 앉기 · 배 까기 · 기지개 */
B.catPose = function (c, k, t) {
  /* v62 식빵 굽기와 웅크리기는 다른 짐승이 눕는 것과 같은 접기로 (three pivots in each leg: with two of them the cat stood on stumps, its tail in the air) */
  if ((k === 'loaf' || k === 'curl') && c.rig.def[24]) { const rig = c.rig, curl = k === 'curl', R = rig.rot, tt = t + c.seed * 3; G.animAnimal(rig, { speed: 0, phase: 0, lie: true, sleep: curl, seed: c.seed }, t); const am = rig.am, w = am && am.remaining > 0 && am.foldDuration ? 1 - am.remaining / am.foldDuration : 1;
    if (curl) { R[1] += 0.2 * w; R[4] += 0.62 * w; R[3] += 0.14 * w; R[34] += 0.55 * w; R[19] += 0.5 * w; R[37] += 0.5 * w; } else { R[19] += 0.35 * w; R[4] += 0.1 * Math.sin(tt * 0.21) * w; } return; }
  const rig = c.rig, def = rig.def, m = def.meta, H = m.H, sd = c.seed, by = def[0][3], b = { y: by, oy: 0, p: 0 }; rig.zero(); const S = (i, x, y, z) => rig.set(i, x, y || 0, z || 0), L = (i, z, y) => limb(rig, [0, def[2 + i][3], def[2 + i][4]], [0, def[7 + i][3], def[7 + i][4]], m.f[i], 2 + i, 7 + i, [z * H, y * H], b), F = i => m.f[i][2] / H;
  const low = -(def[0][3] - (H - def[0][3])) + 0.01 * H, blink = Math.sin(t * 0.5 + sd) > 0.92; let key = 'c' + k; const tr = Math.atan2(def[12][3], -def[12][4]), tdown = p => -tr - p - 0.12; /* the tail laid along the ground */
  if (k === 'loaf' || k === 'curl') { b.oy = rig.off[1] = low + Math.sin(t * 1.4 + sd) * 0.006 * H; for (const i of [0, 1]) L(i, F(i) - 0.02, 0.05); for (const i of [2, 3]) L(i, F(i) + 0.24, 0.03); if (k === 'loaf') { S(1, 0.04, Math.sin(t * 0.21 + sd) * 0.16); S(11, blink ? 0.12 : 0, Math.sin(t * 0.21 + sd) * 0.2); S(6, tdown(0), 0.95); S(12, 0, 1.15); } else { S(0, 0, 0.25); S(1, 0.7, 0.8, 0.2); S(11, 0.4, 0.5, 0.2); S(6, tdown(0), 1.1); S(12, 0, 1.4); } }
  else if (k === 'belly') { const w = Math.sin(t * 2.4 + sd); rig.off[1] = -by + (H - by) * 0.95; S(0, 0, 0, 2.75 + w * 0.09); S(2, -0.8 + Math.sin(t * 3 + sd) * 0.5); S(3, -0.7 + Math.sin(t * 3 + 2 + sd) * 0.5); S(7, 1.1); S(8, 1.2); S(4, 0.6 + w * 0.3); S(5, 0.6 - w * 0.3); S(9, -0.6); S(10, -0.6); S(1, -0.1, 0.3 * w, 0.2); S(6, 0.2, Math.sin(t * 1.6) * 0.5); }
  else if (k === 'stretch') { b.p = 0.32; b.oy = rig.off[1] = -0.12 * H; S(0, 0.32); for (const i of [0, 1]) L(i, F(i) + 0.32, 0); for (const i of [2, 3]) L(i, F(i) - 0.03, 0); S(1, -0.35); S(11, 0.05); S(6, -0.8); S(12, -0.4); }
  else { b.p = -0.72; b.oy = rig.off[1] = -0.2 * H; S(0, -0.72); for (const i of [2, 3]) L(i, F(i) + 0.26, 0.01); for (const i of [0, 1]) L(i, F(i) - 0.16, 0); const lick = Math.sin(t * 7 + sd); if (k === 'groom') { L(1, F(1) + 0.16, 0.62 + lick * 0.03); S(1, 0.72 + lick * 0.05, -0.25); S(11, 0.35 + lick * 0.08, -0.2); } else { const y = Math.sin(t * 0.3 + sd) * 0.5; S(1, 0.42, y * 0.4); S(11, 0.22 + (blink ? 0.08 : 0), y * 0.6); } { const w = c.wag ? Math.sin(t * 15) * 0.7 : 0; S(6, tdown(-0.72) + 0.1, w || 0.85 + Math.sin(t * 1.1 + sd) * 0.1); S(12, 0, w ? w * 0.6 : 1.05 + Math.sin(t * 1.1 + sd - 1) * 0.25); } if (c.pant) S(11, 0.12 + Math.sin(t * 16) * 0.03, 0); }
  if (Math.sin(t * 0.8 + sd * 2) > 0.95) S(13, 0, -0.5, 0.2); settle(rig, key, 1 / 60, 7); animalFace(rig,{seed:sd,sleep:k==='curl'},t,def.sp); };
})(window.G);
