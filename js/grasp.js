/* 약속의 길 — v46 손에 쥐기
   예전에는 물건을 손목 뼈에 그대로 붙여서 도끼도 지팡이도 팔뚝을 따라 꽂힌 것처럼 보였고, 바구니는 머리 위에 떠 있었다.
   여기서는 「말아 쥔 손아귀의 구멍」을 기준으로 자루를 끼운다. 자루가 갈 방향을 정하면 손목이 그쪽으로 꺾이고, 물건은 언제나 손아귀를 따른다.
   두 손으로 드는 것은 뒷손이 같은 자루를 잡는다. 물건의 원점은 쥐는 자리, +Y는 머리 쪽, +Z는 날 쪽이다. ?grasp=0 이면 끈다. */
'use strict';
(function (G) {
const H = G.Human, M = G.Motion; if (!H || !M || !M._ || /[?&]grasp=0/.test(location.search)) return;
const { B, add, sst } = M._, GR = G.Grasp = {}, PI = Math.PI, TAU = PI * 2, sin = Math.sin, cos = Math.cos;
const clamp = (x, a, b) => x < a ? a : x > b ? b : x, lerp = (a, b, k) => a + (b - a) * k, nrm = v => { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };

// =================================================================== 1. 물건 (원점 = 쥐는 자리)
const WD = [0x8a5f3a, 0x7a5232, 0x9a6d44], BRZ = 0xc08a4a, BRZ_E = 0xe6c48c, HIDE = 0x5c3a24, CORD = 0xc8a874;
/* a piece of wood worked by hand: never quite straight, thicker at the butt */
const haft = (g, y0, y1, r0, r1, bend, c) => { const L = y1 - y0; g.tube(y => { const t = (y - y0) / L, r = lerp(r0, r1, t) * (1 + 0.05 * sin(t * 17) + 0.16 * Math.max(0, 1 - t * 14)); return [r, r * 1.12, 0.002 * sin(t * 9), (bend || 0) * sin(clamp(t, 0, 1) * PI) - (bend || 0) * sin(clamp(-y0 / L, 0, 1) * PI)]; }, y0, y1, 10, 18, { cap0: 0.012, cap1: 0.01, c: (x, y) => { const s = sin(y * 90 + x * 260) + sin(y * 37); return s > 1.1 ? WD[1] : s < -1.2 ? WD[2] : c || WD[0]; }, j: 0.03 }); };
/* a blade: cross-sections along a line, [y, z, half width toward (wy, wz), half thickness] */
const blade = (g, S, c, o) => { const n = S.length - 1, at = v => { const q = clamp(v, 0, 1) * n, i = Math.min(n - 1, q | 0), f = q - i, a = S[i], b = S[i + 1]; return a.map((x, k) => lerp(x, b[k], f)); };
  const A = at(0.45), Q = at(0.55), flip = A[3] * (Q[0] - A[0]) - A[2] * (Q[1] - A[1]) > 0;
  g.surf((u, v) => { const s = at(v), a = u * TAU, k = cos(a); return [s[4] * sin(a), s[0] + s[2] * k, s[1] + s[3] * k]; }, 12, (o && o.nv) || n * 3, Object.assign({ c: c, j: 0.02, flip }, o || {})); };
const wrapR = (g, y, n, r, c, dz) => { for (let i = 0; i < n; i++) g.cyl(r, r, 0.009, 10, { at: [0, y + i * 0.0105, dz || 0], rx: (i % 2 ? 0.12 : -0.1), c: c || HIDE, j: 0.05, ol: 0 }); };
const K = {
  axe(g) { haft(g, -0.3, 0.37, 0.0175, 0.0155, 0.022); const by = 0.31; blade(g, [[by, -0.035, 0.026, 0, 0.018], [by, 0.02, 0.028, 0, 0.02], [by, 0.05, 0.034, 0, 0.014], [by - 0.004, 0.085, 0.052, 0, 0.009], [by - 0.008, 0.112, 0.07, 0, 0.005], [by - 0.01, 0.126, 0.072, 0, 0.0012]], (x, y, z) => z > 0.104 ? BRZ_E : BRZ); for (const s of [-1, 1]) for (let i = 0; i < 3; i++) g.cyl(0.0225, 0.0225, 0.008, 9, { at: [0, by + s * (0.036 + i * 0.009), -0.002], rx: s * 0.25, c: HIDE, ol: 0 }); wrapR(g, -0.05, 9, 0.02, 0x4e3120); },
  hammer(g) { haft(g, -0.26, 0.33, 0.017, 0.015, 0.01); g.sph(1, 14, 10, { at: [0, 0.29, 0.004], s: [0.05, 0.047, 0.086], c: (x, y, z) => sin(z * 5 + x * 7) > 0.55 ? 0x8f897d : 0x7c766c, j: 0.05 }); for (const z of [-0.018, 0.024]) g.cyl(0.053, 0.053, 0.013, 12, { at: [0, 0.29, z], rx: PI / 2, c: HIDE, ol: 0 }); for (const s of [-1, 1]) g.cyl(0.021, 0.021, 0.012, 9, { at: [0, 0.29 + s * 0.05, 0], rz: s * 0.3, c: HIDE, ol: 0 }); wrapR(g, -0.05, 9, 0.02, 0x4e3120); },
  hoe(g) { haft(g, -0.5, 0.66, 0.019, 0.016, 0.018); blade(g, [[0.63, -0.03, 0.016, 0.006, 0.02], [0.625, 0.02, 0.012, 0.006, 0.03], [0.585, 0.07, 0.009, 0.006, 0.052], [0.52, 0.12, 0.006, 0.005, 0.066], [0.44, 0.155, 0.003, 0.003, 0.07], [0.41, 0.163, 0.001, 0.001, 0.066]], (x, y) => y < 0.44 ? 0xb89a72 : 0x8c6846); for (let i = 0; i < 4; i++) g.cyl(0.026, 0.026, 0.009, 9, { at: [0, 0.585 + i * 0.022, 0.004], rx: i % 2 ? 0.5 : -0.4, c: CORD, ol: 0 }); },
  sickle(g) { haft(g, -0.075, 0.075, 0.017, 0.0155, 0.004, WD[1]); const S = [], n = 11; for (let i = 0; i <= n; i++) { const t = i / n, a = lerp(-0.5, 2.55, t), R = 0.125, cy = 0.19, w = 0.021 * Math.pow(1 - t, 0.55) + 0.0015; S.push([cy + R * sin(a - 0.75), 0.075 - R * cos(a - 0.75) * 0.95, w * sin(a - 0.75), -w * cos(a - 0.75), 0.0042 * (1 - t * 0.6)]); } S.unshift([0.06, 0, 0.004, 0.009, 0.008]); blade(g, S, BRZ, { nv: 34 }); for (let i = 0; i < 4; i++) g.cyl(0.019, 0.019, 0.008, 9, { at: [0, 0.045 + i * 0.01, 0], c: HIDE, ol: 0 }); },
  knife(g) { haft(g, -0.055, 0.06, 0.0135, 0.0125, 0.003, 0xe0cfac); g.sph(0.017, 8, 6, { at: [0, -0.062, 0], c: 0xd6c39c }); g.sph(1, 10, 6, { at: [0, 0.064, 0], s: [0.012, 0.009, 0.024], c: BRZ }); blade(g, [[0.066, 0, 0, 0.012, 0.0048], [0.1, 0.002, 0, 0.0165, 0.005], [0.15, 0.004, 0, 0.0185, 0.0045], [0.19, 0.003, 0, 0.0145, 0.0035], [0.22, 0, 0, 0.007, 0.002], [0.232, -0.001, 0, 0.0008, 0.0006]], (x, y, z) => Math.abs(z) > 0.012 ? BRZ_E : BRZ); wrapR(g, -0.03, 5, 0.0155, HIDE); },
  razor(g) { g.tube(y => [0.0078, 0.0088, 0, 0.012 * Math.cos((y + 0.07) * 15)], -0.07, 0.066, 9, 14, { cap0: 0.008, c: WD[1], j: 0.04 }); wrapR(g, 0.05, 2, 0.0105, CORD); /* the Egyptian razor: a short curved handle, a thin bronze leaf that widens to a rounded edge */
    blade(g, [[0.062, 0, 0, 0.0065, 0.0028], [0.078, 0.001, 0, 0.0085, 0.0028], [0.094, 0.005, 0, 0.016, 0.0024], [0.112, 0.01, 0, 0.026, 0.002], [0.13, 0.013, 0, 0.032, 0.0017], [0.143, 0.013, 0, 0.029, 0.0013], [0.152, 0.012, 0, 0.018, 0.0008], [0.155, 0.012, 0, 0.001, 0.0004]], (x, y, z) => y > 0.138 || Math.abs(z - 0.012) > 0.024 ? BRZ_E : BRZ); },
  club(g) { haft(g, -0.13, 0.4, 0.0175, 0.021, 0.012, 0xe6d8b6); g.sph(1, 14, 10, { at: [0.012, 0.44, 0.012], s: [0.05, 0.058, 0.05], c: 0xf0e4c8, j: 0.03 }); g.sph(1, 12, 9, { at: [-0.022, 0.452, -0.012], s: [0.04, 0.05, 0.042], c: 0xe8dabc, j: 0.03 }); wrapR(g, -0.075, 13, 0.021, 0x6a4428); g.cyl(0.004, 0.004, 0.09, 5, { at: [0.014, -0.17, 0], rz: 0.35, c: 0x6a4428, ol: 0 }); },
  spear(g) { haft(g, -0.95, 1.0, 0.0165, 0.013, 0.008, 0x946a42); blade(g, [[0.96, 0, 0.0, 0.0145, 0.0145], [1.02, 0, 0, 0.014, 0.011], [1.05, 0, 0, 0.032, 0.009], [1.1, 0, 0, 0.036, 0.0085], [1.17, 0, 0, 0.022, 0.006], [1.235, 0, 0, 0.001, 0.001]], (x, y, z) => Math.abs(z) > 0.022 ? BRZ_E : BRZ, { nv: 20 }); for (let i = 0; i < 7; i++) g.cyl(0.0185, 0.0185, 0.008, 9, { at: [0, 0.93 + i * 0.009, 0], c: 0x8a3a2a, ol: 0 }); wrapR(g, -0.07, 13, 0.0205, 0x5c3a24); },
  staff(g) { g.tube(y => { const t = (y + 0.95) / 1.86; return [0.0205 - 0.004 * t + 0.0025 * sin(y * 23), 0.021 - 0.004 * t + 0.0025 * sin(y * 19 + 1), 0.006 * sin(y * 4.2), 0.03 + 0.008 * sin(y * 3.1 + 0.6)]; }, -0.95, 0.74, 10, 34, { cap0: 0.01, c: (x, y) => sin(y * 70 + x * 200) > 0.82 ? 0x69462a : sin(y * 23) > 0.93 ? 0x5e3e26 : 0x86603c, j: 0.03 });
    { const S = []; for (let i = 0; i <= 10; i++) { const t = i / 10, a = t * 3.5, R = 0.052; S.push([0.735 + R * sin(a) + (t > 0.85 ? 0.0 : 0), 0.036 + R - R * cos(a), 0.017 * sin(a - PI / 2) * (1 - t * 0.35), 0.017 * cos(a - PI / 2) * -(1 - t * 0.35), 0.017 * (1 - t * 0.35)]); } blade(g, S.map(s => { return s; }), 0x7c5634, { nv: 26 }); g.sph(0.0125, 8, 6, { at: [0, S[10][0], S[10][1]], c: 0x6a4428 }); } wrapR(g, 0.03, 9, 0.0235, 0x5c3a24, 0.032); }, // (a shepherd's crook; the shaft 3 cm forward, as before)
  torch(g) { haft(g, -0.17, 0.44, 0.017, 0.022, 0.006, 0x6e4a2c); g.tube(y => { const t = (y - 0.36) / 0.17; return [0.032 + 0.018 * sin(t * PI) + 0.003 * sin(y * 150), 0.032 + 0.018 * sin(t * PI) + 0.003 * sin(y * 150)]; }, 0.36, 0.53, 12, 14, { cap0: 0.01, cap1: 0.02, c: (x, y) => y > 0.47 ? 0x1e1712 : sin(y * 150) > 0.2 ? 0x54402c : 0x3a2c20, j: 0.06 }); g.cyl(0.036, 0.036, 0.012, 10, { at: [0, 0.37, 0], rx: 0.1, c: CORD, ol: 0 }); },
  fishrod(g) { g.tube(y => { const t = clamp((y + 0.36) / 1.86, 0, 1), k = Math.max(0, y) / 1.5; return [0.0175 * (1 - t) + 0.0035 + 0.0016 * Math.pow(Math.abs(sin(y * 11)), 24), 0.0175 * (1 - t) + 0.0035 + 0.0016 * Math.pow(Math.abs(sin(y * 11)), 24), 0, 0.3 * k * k * k]; }, -0.36, 1.5, 9, 34, { cap0: 0.008, c: (x, y) => Math.abs(sin(y * 11)) > 0.985 ? 0x6e5230 : 0xb0905a, j: 0.03 }); wrapR(g, -0.09, 17, 0.0195, 0x5a4028); g.cyl(0.0022, 0.0022, 0.42, 4, { at: [0, 1.3, 0.31], rx: 0.03, c: 0xf0ece0, ol: 0 }); g.sph(0.011, 6, 5, { at: [0, 1.09, 0.305], c: 0xe8dcc0 }); },
  bow(g) { bowOf(g, 0); }, bow1(g) { bowOf(g, 0.34); }, bow2(g) { bowOf(g, 0.68); }, bow3(g) { bowOf(g, 1); }, // (+Z away from the archer; bow1..3: the string drawn, an arrow on it)
  sling(g) { for (const s of [-1, 1]) g.tube(y => [0.0045, 0.0045, s * 0.022 * sin((y + 0.52) / 0.52 * PI), 0], -0.52, 0.02, 6, 12, { c: CORD, ol: 0 }); g.sph(1, 12, 8, { at: [0, -0.545, 0], s: [0.034, 0.03, 0.05], c: HIDE }); g.sph(0.026, 9, 7, { at: [0, -0.533, 0], c: 0x9a948a }); g.cyl(0.0045, 0.0045, 0.1, 5, { at: [0.012, -0.075, 0.012], rx: 0.2, c: CORD, ol: 0 }); },
  jar(g) { pot(g, 0); }, // (its foot at 0: on the shoulder, on the head, on the ground)
  jarHang(g) { pot(g, -0.405, 1); }, // (hanging from the fist by the cord round its neck)
  basket(g) { g.lathe([[0.001, 0], [0.15, 0], [0.19, 0.05], [0.215, 0.12], [0.225, 0.165], [0.205, 0.168], [0.19, 0.12], [0.001, 0.1]], 22, { c: (x, y, z) => { const a = Math.floor((Math.atan2(z, x) / TAU + 1) * 26), r = Math.floor(y * 46); return (a + r) % 2 ? 0xb98d50 : 0x9c7440; }, j: 0.05 }); g.cyl(0.226, 0.224, 0.018, 24, { at: [0, 0.162, 0], c: 0x8a6236 }); g.cyl(0.2, 0.2, 0.012, 22, { at: [0, 0.15, 0], c: 0xe8dcc0, ol: 0 });
    for (let i = 0; i < 6; i++) { const a = i * 1.05 + 0.3, r = i ? 0.115 : 0; g.sph(1, 12, 8, { at: [cos(a) * r, 0.175 + (i ? 0 : 0.03), sin(a) * r], s: [0.062, 0.036, 0.062], c: (x, y) => y > 0.45 ? 0xb87a40 : 0xdcae6e, j: 0.04 }); } for (const s of [-1, 1]) for (let i = 0; i < 6; i++) { const a = i / 5 * PI; g.sph(0.011, 6, 5, { at: [s * (0.222 + 0.022 * sin(a)), 0.15 + 0.045 * sin(a), 0.055 * cos(a)], c: 0x8a6236, ol: 0 }); } },
  sheaf(g) { const n = 74; for (let i = 0; i < n; i++) { const a = i * 2.4, q = 0.0098 * Math.sqrt(i) * 1.15, s = sin(i * 7.1), x0 = -0.46 + 0.05 * s, t = 0.02 + 0.07 * (q / 0.1); g.cyl(0.0055, 0.0075, 0.86, 5, { at: [x0 + 0.42, cos(a) * q * 1.5, sin(a) * q * 1.5], rz: PI / 2 + cos(a) * t, ry: sin(a) * t, c: [0xd9b04a, 0xe6c264, 0xc99a3a][i % 3], ol: i > 30 ? 1 : 0 }); if (i > 5) g.sph(1, 7, 5, { at: [-0.44 + 0.04 * s, cos(a) * (q * 1.5 + 0.045), sin(a) * (q * 1.5 + 0.045)], s: [0.06, 0.017, 0.017], rz: cos(a) * t, c: i % 2 ? 0xe8c468 : 0xd2a444, ol: 0 }); } for (const x of [0, 0.02, 0.04]) g.cyl(0.15, 0.15, 0.013, 16, { at: [x, 0, 0], rz: PI / 2, c: 0xa87c3a, ol: 0 }); },
  straw(g) { if (G.CampProps && G.CampProps.bale) G.CampProps.bale(g, G.m4trs(G.m4(), 0, 0, 0, PI / 2, 0, 0, 0.8, 0.8, 0.8), G.rng(5), false, true); else K.sheaf(g); }, // (a tied bundle of dry straw, along x)
  bowl(g) { g.lathe([[0.001, 0.006], [0.035, 0.006], [0.07, 0.035], [0.088, 0.075], [0.084, 0.078], [0.066, 0.04], [0.001, 0.016]], 16, { c: 0xb0683e, ds: true, j: 0.02 }); g.cyl(0.074, 0.07, 0.004, 14, { at: [0, 0.056, 0], c: 0x7fa9b4 }); }, /* (a bowl of water) */
  claylamp(g) { g.lathe([[0.001, 0.004], [0.034, 0.006], [0.062, 0.03], [0.058, 0.05], [0.036, 0.052], [0.024, 0.044], [0.001, 0.042]], 18, { c: 0xb0603a, j: 0.03 }); g.tube(z => [0.02 - 0.05 * Math.max(0, z - 0.08), 0.014, 0, 0], 0.045, 0.105, 8, 5, { at: [0, 0.036, 0], rx: PI / 2 - 0.25, c: 0xa85a36, cap0: 0.004, cap1: 0.006 }); g.sph(0.008, 6, 5, { at: [0, 0.052, 0.1], c: 0x2a1c12, ol: 0 }); }, // (the wick toward +Z)
};
/* a self bow, one smooth limb: thick at the grip, thin and turned forward at the tips */
function bowOf(g, d) { const L = 0.62 - 0.05 * d, zb = t => -(0.135 + 0.1 * d) * t * t + 0.035 * Math.pow(Math.abs(t), 6), S = 0.5;
  g.tube(y => { const t = y / L, r = 0.0165 - 0.0085 * Math.abs(t); return [r * 1.12, r * 0.92, 0, zb(t)]; }, -L, L, 10, 40, { cap0: 0.006, cap1: 0.006, c: (x, y) => Math.abs(y) > L - 0.05 ? 0xe6d8b6 : sin(y * 70 + x * 300) > 0.8 ? 0x5e3e26 : 0x7c5230, j: 0.03 });
  wrapR(g, -0.05, 10, 0.0195, HIDE); for (const s of [-1, 1]) for (let i = 0; i < 3; i++) g.cyl(0.0125, 0.0125, 0.007, 8, { at: [0, s * (L * 0.62 + i * 0.01), zb(0.62 + i * 0.015)], rx: s * 0.4, c: 0x8a3a2a, ol: 0 });
  const yt = L - 0.022, zt = zb(yt / L), zp = zt - 0.44 * d; for (const s of [-1, 1]) { const ln = Math.hypot(yt, zp - zt), a = Math.atan2(zt - zp, yt) * s; g.cyl(0.0028, 0.0028, ln, 4, { at: [0, s * yt / 2, (zt + zp) / 2], rx: a, c: 0xf0e8d4, ol: 0 }); }
  if (d) { const l = 0.74; g.cyl(0.0052, 0.0052, l, 6, { at: [0.017, 0.028, zp + l / 2], rx: PI / 2, c: 0xc49a62 }); g.cone && g.cone(0.012, 0.045, 6, { at: [0.017, 0.028, zp + l + 0.02], rx: PI / 2, c: BRZ }); for (let i = 0; i < 3; i++) { const a = i * TAU / 3; g.sph(1, 6, 5, { at: [0.017 + 0.012 * sin(a), 0.028 + 0.012 * cos(a), zp + 0.07], s: [0.004 + 0.009 * Math.abs(sin(a)), 0.004 + 0.009 * Math.abs(cos(a)), 0.04], c: 0xe9e2d2, ol: 0 }); } } }
GR.bowOf = bowOf;
function pot(g, y0, cord) { g.lathe([[0.001, 0], [0.055, 0.004], [0.115, 0.05], [0.158, 0.13], [0.165, 0.2], [0.135, 0.275], [0.078, 0.325], [0.058, 0.35], [0.06, 0.378], [0.082, 0.402], [0.074, 0.408], [0.05, 0.38], [0.04, 0.34], [0.001, 0.32]], 24, { at: [0, y0, 0], c: (x, y) => y > 0.222 && y < 0.236 || y > 0.246 && y < 0.252 ? 0x7a3a22 : y < 0.05 ? 0xa8623a : 0xbd7446, j: 0.03 });
  for (const s of [-1, 1]) g.surf((u, v) => { const a = lerp(-0.75, 2.75, v), b = u * TAU, r = 0.0125, R = 0.05 + r * cos(b); return [s * (0.098 + R * sin(a)), y0 + 0.322 + R * cos(a) * 1.1, r * 1.25 * sin(b)]; }, 9, 14, { c: 0xb06a3e, j: 0.03, flip: s > 0 });
  if (cord) for (const s of [-1, 1]) g.cyl(0.0065, 0.0065, 0.15, 6, { at: [s * 0.05, y0 + 0.385 + 0.0, 0], rz: s * 0.8, c: CORD, ol: 0 }); }
const cache = {}; GR.K = K; GR.mesh = k => { if (!K[k]) return null; if (!cache[k]) { const g = new G.GB(5); K[k](g); cache[k] = G.R.mesh((G.softG ? G.softG(g, 0.35) : g)); } return cache[k]; };

// =================================================================== 2. 손아귀
/* the hole of the closed fist, from the wrist (metres on Joseph; a right hand, x mirrored for the left), and how the handle leans in it */
const F0 = [0.004, -0.098, 0.012], TILT = 0.3; GR.F0 = F0;
const AX = [0, -sin(TILT), cos(TILT)], ED = [0, -cos(TILT), -sin(TILT)]; // handle, blade
GR.mat = function (out, w, left, slide) { const s = left ? -1 : 1, x = F0[0] * s, y = F0[1] + AX[1] * (slide || 0), z = F0[2] + AX[2] * (slide || 0); // +Y → AX, +Z → ED, +X → AX×ED
  const cx = AX[1] * ED[2] - AX[2] * ED[1]; for (let i = 0; i < 3; i++) { const X = w[i], Y = w[4 + i], Z = w[8 + i]; out[i] = X * cx; out[4 + i] = Y * AX[1] + Z * AX[2]; out[8 + i] = Y * ED[1] + Z * ED[2]; out[12 + i] = w[12 + i] + X * x + Y * y + Z * z; } out[3] = out[7] = out[11] = 0; out[15] = 1; return out; };
const fistW = (w, left) => { const s = left ? -1 : 1, o = [0, 0, 0]; for (let i = 0; i < 3; i++) o[i] = w[12 + i] + w[i] * F0[0] * s + w[4 + i] * F0[1] + w[8 + i] * F0[2]; return o; }; GR.fist = fistW;
const T9 = R => [R[0], R[3], R[6], R[1], R[4], R[7], R[2], R[5], R[8]], app = (R, v) => [R[0] * v[0] + R[1] * v[1] + R[2] * v[2], R[3] * v[0] + R[4] * v[1] + R[5] * v[2], R[6] * v[0] + R[7] * v[1] + R[8] * v[2]];
/* bend the wrist so the handle points along d (body space), as far as a wrist goes */
function aim(rig, left, d, k, max) { if (k <= 0.004) return; const f = left ? B.fArmL : B.fArmR, h = (left ? B.handL : B.handR) * 3, Fr = H.frameOf(rig, f), v = nrm(app(T9(Fr.R), d)), a = AX; let x = a[1] * v[2] - a[2] * v[1], y = a[2] * v[0] - a[0] * v[2], z = a[0] * v[1] - a[1] * v[0]; const s = Math.hypot(x, y, z), c = a[0] * v[0] + a[1] * v[1] + a[2] * v[2]; if (s < 1e-5) return;
  const th = Math.min(Math.atan2(s, c), max || 0.85) * k, S = sin(th), C = cos(th), q = 1 - C; x /= s; y /= s; z /= s; const R = [C + x * x * q, x * y * q - z * S, x * z * q + y * S, y * x * q + z * S, C + y * y * q, y * z * q - x * S, z * x * q - y * S, z * y * q + x * S, C + z * z * q], e = H.angles(R, 0, 0, 0), r = rig.rot; for (let i = 0; i < 3; i++) r[h + i] = lerp(r[h + i], e[i], k); }
GR.aim = aim;
/* where the handle of the right fist really runs (body space) */
function line(rig) { const Fr = H.frameOf(rig, B.handR), a = app(Fr.R, AX), c = app(Fr.R, F0); return { p: [Fr.p[0] + c[0], Fr.p[1] + c[1], Fr.p[2] + c[2]], d: a }; }
/* the other hand closes round the same handle, s metres from the first */
function second(rig, s, k, pole) { const L = line(rig), Q = [L.p[0] + L.d[0] * s, L.p[1] + L.d[1] * s, L.p[2] + L.d[2] * s]; let T = Q; for (let i = 0; i < 3; i++) { H.reach(rig, 'L', 'w', T, i ? 1 : k, pole || [0.8, -1, 0]); if (k < 0.98) break; aim(rig, true, L.d, 1, 0.9); const Fr = H.frameOf(rig, B.handL), c = app(Fr.R, [-F0[0], F0[1], F0[2]]); T = [Q[0] - c[0], Q[1] - c[1], Q[2] - c[2]]; } }
GR.second = second;

// =================================================================== 3. 드는 자세
const SGN = -1, up = (a, x) => nrm([x || 0, sin(a), cos(a)]), swing = st => sin(st.phase || 0) * Math.min(1, (st.speed || 0) / 2.2), R = (rig, p, k, pole) => H.reach(rig, 'R', 'c', p, k, pole || [0.7, -1, -0.35]);
const hang = (a, x) => (rig, st, t, k) => { const f = B.fArmR * 3; rig.rot[f] = lerp(rig.rot[f], Math.min(rig.rot[f], -0.34), k); aim(rig, false, up(a, x), k); }; // (the arm keeps swinging, the wrist carries)
const strike = p => p < 0.45 ? sst(0, 0.45, p) : 1 - sst(0.45, 0.64, p);
const IDLE = {
  axe: hang(-0.42, 0.04), hammer: hang(-0.42, 0.04), sickle: hang(-0.1, 0.06), knife: hang(-0.35, 0.05), club: hang(-0.5, 0.05),
  bow: (rig, st, t, k) => { const f = B.fArmL * 3; rig.rot[f] = lerp(rig.rot[f], Math.min(rig.rot[f], -0.42), k); aim(rig, true, up(0.42, 0.05), k); }, // hanging from the left hand, string up
  hoe: (rig, st, t, k) => { const s = swing(st) * 0.02; add(rig, B.head, 0, 0.04, 0.06, k); R(rig, [-0.15, 1.2 + s, 0.235], k, [0.75, -1, 0.1]); aim(rig, false, nrm([-0.24, 0.6, -0.76]), k, 1.25); }, // over the shoulder
  spear: (rig, st, t, k) => { R(rig, [-0.235, 1.1, 0.2 + 0.05 * swing(st)], k, [0.8, -1, -0.4]); aim(rig, false, [0.0, 1, 0.03], k, 1.1); },
  torch: (rig, st, t, k) => { const s = 0.02 * swing(st); R(rig, st.torch ? [-0.23, 1.38 + s, 0.34] : [-0.22, 1.12 + s, 0.3], k, [0.7, -1, 0]); aim(rig, false, up(1.3, -0.12), k, 1.1); },
  fishrod: (rig, st, t, k) => { R(rig, [-0.2, 1.06 + 0.015 * swing(st), 0.26], k); aim(rig, false, up(1.12, -0.06), k, 1.0); },
  jarHang: (rig, st, t, k) => { const f = B.fArmR * 3; rig.rot[f] = lerp(rig.rot[f], -0.22, k); const u = B.uArmR * 3; rig.rot[u] = lerp(rig.rot[u], rig.rot[u] * 0.35, k); rig.rot[u + 2] = lerp(rig.rot[u + 2], -0.2, k); add(rig, B.chest, 0, 0, 0.05, k); },
  basket: (rig, st, t, k) => { const y = 1.0 + 0.008 * swing(st); add(rig, B.chest, -0.07, 0, 0, k); H.both(rig, 'c', [0.185, y, 0.235], k, [1, -0.7, -0.35]); }, // against the belly, a hand under each side
  sheaf: (rig, st, t, k) => { add(rig, B.chest, 0.06, 0, 0.05, k); add(rig, B.head, 0, 0.05, 0.1, k); R(rig, [-0.23, 1.4, 0.27], k, [1, -0.9, 0.1]); },
  straw: (rig, st, t, k) => { add(rig, B.chest, 0.09, 0, 0.06, k); add(rig, B.head, 0, 0.06, 0.13, k); R(rig, [-0.25, 1.47, 0.3], k, [1, -0.8, 0.15]); }, // on the shoulder, the hand over the front of it
  bowl: (rig, st, t, k) => { const s = 0.006 * swing(st); R(rig, [-0.07, 1.06 + s, 0.38], k, [0.7, -1, -0.1]); H.reach(rig, 'L', 'c', [0.07, 1.05 + s, 0.37], k, [1, -0.7, -0.3]); }, // both hands round it, level
  claylamp: (rig, st, t, k) => { const s = 0.012 * swing(st); R(rig, [-0.17, 1.13 + s, 0.4], k, [0.7, -1, -0.1]); rig.rot[B.handR * 3] = lerp(rig.rot[B.handR * 3], -0.25, k); }, // held out before the chest, level
  jar: (rig, st, t, k) => { add(rig, B.chest, 0.02, 0, 0.07, k); add(rig, B.head, 0, 0.03, 0.09, k); R(rig, [-0.29, 1.52, 0.17], k, [1, -0.9, 0.35]); rig.rot[B.handR * 3] = lerp(rig.rot[B.handR * 3], 0.35, k); }, // on the shoulder, a hand on its side
  jarHead: (rig, st, t, k) => { add(rig, B.chest, -0.03, 0, 0, k); H.reach(rig, 'R', 'h', [-0.185, 1.8, 0.03], k, [1, -0.15, 0.25]); } };
const two = (hi, lo, s, HR, LR) => (rig, st, t, k) => { const u = strike(st.actT || 0); R(rig, [lerp(LR[0], HR[0], u), lerp(LR[1], HR[1], u), lerp(LR[2], HR[2], u)], k, [1, -0.5, -0.2]); aim(rig, false, up(lerp(lo, hi, u), 0.06), k, 1.15); second(rig, s, k); };
const ACT = {
  shoot: (rig, st, t, k) => { if (rig.tgK !== 'bow') return; const p = st.actT || 0, d = p < 0.12 ? 0 : p < 0.55 ? sst(0.12, 0.38, p) : 0, rel = sst(0.55, 0.66, p); const dn = GR.lowY ? GR.lowY(rig) : 0; add(rig, B.chest, 0, SGN * -0.38 * k, 0, 1); add(rig, B.head, 0, SGN * 0.36 * k, 0.04, 1); /* v51 side on */ H.reach(rig, 'L', 'c', [0.07, 1.4 - dn, 0.56], k, [0.9, -0.6, 0]); aim(rig, true, [0.05, 1, 0.02], k, 1.3); // the bow arm holds, the other hand draws the string to the cheek
    const Fr = H.frameOf(rig, B.handL), c = app(Fr.R, [-F0[0], F0[1], F0[2]]), z = Fr.p[2] + c[2]; R(rig, rel > 0 ? [-0.2 - 0.06 * rel, 1.42 - dn, lerp(0.02, -0.04, rel)] : [lerp(-0.02, -0.075, d), Fr.p[1] + c[1] + 0.03, z - 0.14 - 0.47 * d], k, [1, 0.25, -0.5]); },
  chop: two(2.35, -0.2, -0.19, [-0.13, 1.6, 0.14], [-0.05, 1.12, 0.47]), mine: two(2.35, -0.3, -0.17, [-0.13, 1.58, 0.14], [-0.05, 1.08, 0.47]),
  hoe: (rig, st, t, k) => (rig.tgK === 'hoe' ? HOE : ACT.mine)(rig, st, t, k),
  harvest: (rig, st, t, k) => { if (rig.tgK !== 'sickle') return; aim(rig, false, [0.75, -0.1, 0.65], k, 1); },
  gather: (rig, st, t, k) => aim(rig, false, [0.15, -0.6, 0.78], k, 1), pick: (rig, st, t, k) => { },
  water: (rig, st, t, k) => { R(rig, [-0.16, 1.17, 0.36], k); H.reach(rig, 'L', 'c', [0.15, 1.05, 0.38], k); },
  fish: (rig, st, t, k) => { if (G.Angler && G.Angler.pose(rig, k)) return; R(rig, [-0.12, 1.08, 0.3], k); aim(rig, false, up(0.62, 0), k, 1.1); second(rig, -0.2, k); },
  cast: (rig, st, t, k) => { const p = st.actT || 0, u = p < 0.4 ? sst(0, 0.4, p) : 1 - sst(0.4, 0.62, p); R(rig, [-0.16, lerp(1.12, 1.4, u), lerp(0.36, 0.2, u)], k); aim(rig, false, up(lerp(0.5, 2.1, u), -0.12), k, 1.2); second(rig, -0.22, k); },
  thrust: (rig, st, t, k) => { aim(rig, false, [0.02, 0.02, 1], k, 1.35); if (rig.tgK === 'spear') second(rig, 0.34, k); } };
/* w1 v61 folded him double to get the short hoe down, and the blade landed between his own feet. The low end of the stroke is a place on the earth before him. */
const HOE_LO = [-0.07, 0.6, 0.44], HOE = (rig, st, t, k) => { const u = strike(st.actT || 0), a = H.pointOn(rig, 'c', [-0.13, 1.5, 0.2]), dr = (st.actT || 0) > 0.64 ? 0.13 * sst(0.64, 0.92, st.actT) : 0.13 * (1 - sst(0, 0.16, st.actT || 0)); /* the blade is drawn back through the soil */
  H.reach(rig, 'R', 'w', [lerp(HOE_LO[0], a[0], u), lerp(HOE_LO[1] + rig.off[1] * 0.4, a[1], u), lerp(HOE_LO[2] - dr, a[2], u)], k, [1, -0.5, -0.2]); aim(rig, false, up(lerp(-0.78, 2.0, u), 0.06), k, 1.15); second(rig, -0.3, k); }; ACT.thrust2 = ACT.thrust3 = ACT.thrust;
const FREE = /^(sling|dodge|climb|swim|fallen|sleep|lie|swingStaff)/;
/* v59 the same turn of the arm can be written in two ways, half a turn apart on every axis. The holds below scale and mix the angles themselves, so they
   need the near one: after a deed that ended on the far one the arm with the tool swung once round the shoulder on its way down */
const wr = a => a - TAU * Math.round(a / TAU), near0 = (r, b) => { const o = b * 3, x = wr(r[o]); if (Math.abs(x) > PI / 2) { r[o] = wr(PI - x); r[o + 1] = wr(r[o + 1] + PI); r[o + 2] = wr(r[o + 2] + PI); } else { r[o] = x; r[o + 1] = wr(r[o + 1]); r[o + 2] = wr(r[o + 2]); } };
const drag0 = M.drag; M.drag = function (rig, st, dt) { if (drag0) drag0(rig, st, dt); let k = st.tool && K[st.tool] && !st.ride && !st.sleep && !st.swim && !(st.act && FREE.test(st.act)) ? st.tool : null; if (k === 'staff') k = null;
  const fn = k && (st.act ? ACT[st.act] || (M.POSES[st.act] && !M.POSES[st.act].up ? null : /^(talk|look)/.test(st.act) ? IDLE[k] : null) : (st.sit || st.kneel || st.air && k !== 'jar') ? null : IDLE[k]);
  if (k) rig.tgK = k; const z = rig.tgW = clamp((rig.tgW || 0) + (fn ? dt * 7 : -dt * 9), 0, 1); if (fn) rig.tgF = fn; if (z <= 0 || !rig.tgF) { rig.tgF = null; return; } if (!(st.act && !fn)) { near0(rig.rot, B.uArmR); near0(rig.rot, B.uArmL); rig.tgF(rig, st, st.t || 0, z * z * (3 - 2 * z)); } };

// =================================================================== 4. 그리기: 그 사람의 뼈에서 물건의 자리를
const loc = G.m4(), mm = G.m4(), HBI = G.HBI;
const upright = (out, p, yaw, sc, pitch, roll) => G.m4trs(out, p[0], p[1], p[2], yaw, pitch || 0, roll || 0, sc, sc, sc);
/* o: { rig, face, y (ground), scale, kind, act, phase, speed } → fills out, returns the mesh's name (or null: the old way) */
GR.place = function (out, o) { const k = o.kind, w = o.rig.world, sc = o.scale || 1, hr = w[HBI.handR]; if (!K[k]) return null;
  if (k === 'staff') return 'staff'; if (k === 'fishrod' && o.act === 'fish' && G.Angler) { const q = G.Angler.rod(out, o.rig); if (q) return q; }
  if (k === 'spear' && !o.act) { const p = fistW(hr); upright(out, [p[0], Math.max(p[1], o.y + 0.965 * sc), p[2]], o.face, sc, 0.03 + 0.06 * sin(o.phase || 0) * Math.min(1, (o.speed || 0) / 2)); return k; } // stands on the ground
  if (k === 'bow' && GR.bow) return GR.bow(out, o); if (k === 'sling' && GR.sling) return GR.sling(out, o, fistW(hr)); /* v51 js/marksman.js */
  if (k === 'bow') { GR.mat(out, w[HBI.handL], true); const p = o.p || 0; return o.act === 'shoot' && p > 0.12 && p < 0.55 ? p < 0.24 ? 'bow1' : p < 0.36 ? 'bow2' : 'bow3' : k; }
  if (k === 'sling') { const p = fistW(hr); upright(out, p, o.face, sc, o.act === 'sling' && (o.p || 0) < 0.6 ? performance.now() * 0.022 % TAU : 0.12 * sin(o.phase || 0) * Math.min(1, (o.speed || 0) / 2)); return k; }
  if (k === 'jarHang') { const p = fistW(hr); if (/^(douse|pour|jar)3$/.test(o.act)) { /* v59 thrown with both hands: the right at its neck, the left under its foot */ const l = fistW(w[HBI.handL], true), y = nrm([p[0] - l[0], p[1] - l[1], p[2] - l[2]]), sd = nrm([cos(o.face), 0, -sin(o.face)]), z = nrm([sd[1] * y[2] - sd[2] * y[1], sd[2] * y[0] - sd[0] * y[2], sd[0] * y[1] - sd[1] * y[0]]), x = [y[1] * z[2] - y[2] * z[1], y[2] * z[0] - y[0] * z[2], y[0] * z[1] - y[1] * z[0]]; for (let i = 0; i < 3; i++) { out[i] = x[i] * sc; out[4 + i] = y[i] * sc; out[8 + i] = z[i] * sc; out[12 + i] = p[i] + y[i] * 0.06 * sc; } out[3] = out[7] = out[11] = 0; out[15] = 1; return k; }
    if (o.act === 'water') { const l = fistW(w[HBI.handL], true); upright(out, [(p[0] + l[0]) / 2 + sin(o.face) * 0.2 * sc, (p[1] + l[1]) / 2 + 0.09 * sc, (p[2] + l[2]) / 2 + cos(o.face) * 0.2 * sc], o.face, sc, 1.15); return k; } upright(out, p, o.face + PI / 2, sc, 0, 0.1 * sin(o.phase || 0) * Math.min(1, (o.speed || 0) / 2)); return k; }
  if (k === 'basket') { const p = fistW(hr), l = fistW(w[HBI.handL], true), f = o.face; upright(out, [(p[0] + l[0]) / 2 + sin(f) * 0.03 * sc, (p[1] + l[1]) / 2 - 0.06 * sc, (p[2] + l[2]) / 2 + cos(f) * 0.03 * sc], f, sc, -0.05); return k; }
  if (k === 'sheaf') { G.m4mul(out, w[HBI.chest], G.m4trs(loc, -0.2, 0.41, 0.0, PI / 2 + PI, 0, -0.16, 1, 1, 1)); return k; }
  if (k === 'straw') { G.m4mul(out, w[HBI.chest], G.m4trs(loc, -0.25, 0.43, 0.02, PI / 2, 0, -0.08, 1, 1, 1)); return k; }
  if (k === 'bowl') { const hl = o.rig.world[B.handL], f = o.face; upright(out, [(hr[12] + hl[12]) / 2 + sin(f) * 0.05, (hr[13] + hl[13]) / 2 - 0.02, (hr[14] + hl[14]) / 2 + cos(f) * 0.05], f, sc); return k; }
  if (k === 'claylamp') { const f = o.face; upright(out, [hr[12] + sin(f) * 0.05, hr[13] + 0.005, hr[14] + cos(f) * 0.05], f, sc); return k; }
  if (k === 'jar') { G.m4mul(out, w[HBI.chest], G.m4trs(loc, -0.225, 0.315, -0.01, 0.4, 0, 0.12, 1, 1, 1)); return k; }
  if (k === 'jarHead') { G.m4mul(out, w[HBI.head], G.m4trs(loc, 0, 0.385, -0.01, 0.4, 0, 0, 1, 1, 1)); return 'jar'; }
  GR.mat(out, hr, false); return k; };
K.jarHead = K.jar;
/* what a carried thing or a chosen tool is called here */
GR.CARRY = { basket: 'basket', sheaf: 'sheaf', straw: 'straw', jar: 'jar', bigjar: 'jar' };
})(window.G);
