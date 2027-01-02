// ------------------------------------------------------------------ v50 THE OFFICERS' DREAMS (창 40:9–19) AND PHARAOH'S (창 41:1–7, 17–24)
/* The dreams used to be told over toys: sticks with green discs, a cup standing in the air, three white drums, cows that shrank to nothing. Now each man
   stands in his own dream and does what he says he did: the vine grows by his side, he presses the grapes, the birds come down to the basket on his head.
   Nothing is said that is not in Genesis 40–41. DN holds how far each thing has come (0–1); the films move it and dreamDyn draws it. */
const DREAM = { x: DWX, z: DWZ - 72 };
const DN = { fat: 0, grow: 0, bloom: 0, ripe: 0, pick: 0, juice: 0, serve: 0, birds: 0, eat: 0, ears: 0, lean: 0, take: 0, wind: 0, swallow: 0 };
const DH = {}; // where the hands of the men of the dream are, read back from their rigs
const dcine = (L, end) => cine(L.map(q => Object.assign({ keepFrame: true }, q)), end); // these pictures are composed by hand
const dk = (t, a, b) => softK((t - a) / (b - a));
// ---- poses (js/human.js inverse kinematics: metres of the body as it stands)
{ const PO = GG.Motion._.P, HU = GG.Human, rch = (rig, sd, p, k, pole) => HU.reach(rig, sd, 'w', p, k, pole), mix3 = (a, b, k) => a.map((v, i) => lerp(v, b[i], k));
  // Left hand holds the stem. The right plucks, squeezes, then supports
  // the foot of the goblet. The baker and king use independent hand poses.
  PO.dreamCup = (r,st,t) => {
    const u=DN.pick,g=DN.serve,br=.005*Math.sin(1.73*t);
    const high=beatWindow(u,.018,.402,.505,.925),over=dk(u,.524,.949);
    const closing=DN.juice>0&&DN.juice<.998?.5-.5*Math.cos(t*6.22):0;
    const support=dk(DN.juice,.843,1), lift=beatWindow(g,.23,2.541,3.976,5.487);
    const bow=beatWindow(g,3.538,5.46,5.779,7.33),release=dk(g,3.775,5.598);
    const close=support*(1-release);
    r.set(B.pelvis,0,0,0);
    r.set(B.chest,.037-.072*high+.104*lift+.234*bow+br,-.084*high,.037*high);
    r.set(B.head,.082+.196*over-.414*high-.114*lift+.175*bow,-.12*high,0);
    const cup=[.096-.042*lift,1.073+.083*lift+br,.289+.143*lift];
    const resting=[-.189,.93+br,.173], reach=[-.192,1.945,.207];
    const crush=[.048,1.484+br-.035*closing,.33];
    const under=[-.021,.968+.064*lift+br,.34+.137*lift];
    const right=mix3(mix3(mix3(resting,reach,high),crush,over),under,support);
    right[0]-=.232*Math.sin(Math.PI*support);
    const pole=[.743,-1,-.498];
    rch(r,'L',cup,1-release,pole);
    rch(r,'R',right,(1-release)*dk(u,0,.165),pole);
    turnPalm(r,'R',-1,close);
  };
  PO.dreamCup.up=true;
  PO.dreamReceive=(r,st,t)=>{
    const g=DN.serve,br=.006*Math.sin(1.49*t);
    const take=dk(g,.923,2.83),draw=dk(g,4.17,6.421),lift=dk(g,5.03,6.726);
    const weight=take*(1-draw);
    r.set(B.pelvis,0,0,0);
    r.set(B.chest,.018+.091*weight+br,.033*draw,0);
    r.set(B.head,.04+.157*dk(g,.48,2.29)+.079*draw+br,0,0);
    rch(r,'R',[-.05,1.027+.177*lift+br,.454-.124*draw],take,[.59,-1,-.537]);
    rch(r,'L',[.053,1.138+.126*lift+br,.399-.128*draw],take,[.61,-1,-.539]);
    turnPalm(r,'R',-1,take);
  };
  PO.dreamReceive.up=true;
  /* three baskets on the head: the back straight, one hand up to steady them */
  PO.dreamLoad = (rig, st, t) => { const sw = Math.sin(t * 1.1) * 0.02, e = DN.birds; rig.set(B.pelvis, 0, 0, sw * 0.5); rig.set(B.chest, -0.02, 0, sw); rig.set(B.head, 0.02, 0, -sw); rch(rig, 'R', [-0.2, 1.9, 0.06], 1, [1, -0.2, -0.3]); rch(rig, 'L', mix3([0.24, 0.92, 0.16], [0.42 + Math.sin(t * 9) * 0.1, 1.86 + Math.sin(t * 7) * 0.08, 0.2], dk(e, 0.45, 0.8)), 1); };
  if (GG.Motion.HOLD_IK_OFF) { GG.Motion.HOLD_IK_OFF.add('dreamCup'); GG.Motion.HOLD_IK_OFF.add('dreamReceive'); GG.Motion.HOLD_IK_OFF.add('dreamLoad'); } }
// ---- the vine
const VBR = [[-1, 0.12, -0.34], [0.08, 0.3, 0.2], [1, -0.06, 0.42]]; // three branches: which way, how high, how far forward
const vineAt = (b, u) => { const [dx, dy, dz] = VBR[b], s = Math.sin(u * 2.6 + b) * 0.07; return [dx * u * 1.45 + s, 1.32 + (0.62 + dy) * Math.sin(u * 1.9) + u * 0.16, dz * u + Math.cos(u * 3 + b) * 0.08]; };
function tube(g, f, n, r0, r1, c, seg) { const S = seg || 8; g.surf((u, v) => { const k = v * n / (n), p = f(k), q = f(Math.min(1, k + 0.02)), o = f(Math.max(0, k - 0.02)); let d = [q[0] - o[0], q[1] - o[1], q[2] - o[2]]; const l = Math.hypot(...d) || 1; d = d.map(v2 => v2 / l); const a0 = Math.abs(d[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0]; let x = [a0[1] * d[2] - a0[2] * d[1], a0[2] * d[0] - a0[0] * d[2], a0[0] * d[1] - a0[1] * d[0]]; const xl = Math.hypot(...x); x = x.map(v2 => v2 / xl); const y = [d[1] * x[2] - d[2] * x[1], d[2] * x[0] - d[0] * x[2], d[0] * x[1] - d[1] * x[0]], a = u * Math.PI * 2, R0 = lerp(r0, r1, k) * (1 + 0.14 * Math.sin(a * 3 + k * 16)); return [0, 1, 2].map(i => p[i] + (x[i] * Math.cos(a) + y[i] * Math.sin(a)) * R0); }, S, n, { c, ds: true, j: 0.04 }); }
const vineWood = () => mk('dVineT', g => { for (let i = 0; i < 2; i++) tube(g, k => { const a = k * 5 + i * Math.PI; return [Math.sin(a) * 0.075 * (1 - k * 0.4), k * 1.42 - 0.08, Math.cos(a) * 0.075 * (1 - k * 0.4)]; }, 16, 0.105, 0.062, (x, y, z) => mixHex(0x7a5a4a, 0xb08e74, clamp(y * 0.6 + 0.25 * Math.sin(y * 22 + x * 30), 0, 1)), 9); g.sph(0.085, 9, 7, { at: [0, 1.34, 0], c: 0xa08068, s: [1, 0.9, 1] }); for (let i = 0; i < 6; i++) { const a = i * 1.05; tube(g, k => [Math.sin(a) * (0.08 + k * 0.42), 0.1 - k * 0.16 + 0.04 * Math.sin(k * 5), Math.cos(a) * (0.08 + k * 0.42)], 5, 0.06, 0.012, 0x5a4038, 6); } });
const vineArm = b => mk('dVineA' + b, g => { tube(g, k => { const p = vineAt(b, k), o = vineAt(b, 0); return [p[0] - o[0], p[1] - o[1], p[2] - o[2]]; }, 16, 0.058, 0.016, (x, y) => mixHex(0x8a6850, 0xa39c5a, clamp(Math.hypot(x, y) * 0.6, 0, 1)), 8); });
/* a vine leaf: five lobes, a fold along the middle, paler veins */
function vleaf(g, at, s, ry, rx, c) { const L = [[0, 1], [0.34, 0.55], [0.86, 0.5], [0.6, 0.08], [0.72, -0.42], [0.2, -0.3], [0, -0.12], [-0.2, -0.3], [-0.72, -0.42], [-0.6, 0.08], [-0.86, 0.5], [-0.34, 0.55]], M = m4trs(m4(), at[0], at[1], at[2], ry, rx, 0, s, s, s), P = [], N = [], C = []; for (let i = 0; i < 12; i++) { const a = L[i], b = L[(i + 1) % 12], h = p => -0.22 * Math.abs(p[0]) - 0.1 * p[1] * p[1]; for (const [p, k] of [[[0, 0.1], 0], [a, 1], [b, 1]]) { P.push(p[0], h(p), p[1]); N.push(-p[0] * 0.3, 1, 0.12); C.push(k ? mixHex(c, 0x2f5a34, i % 2 ? 0.3 : 0.02) : mixHex(c, 0xe8f0a0, 0.45)); } } P.cols = C; g._emit(P, N, { m: M, j: 0.03, sw: 0.25 }); }
const vineLeaves = b => mk('dVineL' + b, (g, M, r) => { const o = vineAt(b, 0); for (let i = 0; i < 30; i++) { const u = 0.08 + i / 30 * 0.95, p = vineAt(b, Math.min(1, u)), a = i * 2.4, q = 0.1 + r() * 0.12; vleaf(g, [p[0] - o[0] + Math.cos(a) * q, p[1] - o[1] + 0.05 + r() * 0.12, p[2] - o[2] + Math.sin(a) * q], 0.1 + r() * 0.075, Math.atan2(Math.cos(a), Math.sin(a) + 0.5) + (r() - 0.5) * 0.7, 0.95 + r() * 0.55, [0x5a8f3e, 0x6c9e48, 0x4a7f3c, 0x86ab52][i % 4]); }
  for (let i = 0; i < 3; i++) { const p = vineAt(b, 0.35 + i * 0.28); tube(g, k => [p[0] - o[0] + Math.cos(k * 16) * 0.035 * (1 - k * 0.5), p[1] - o[1] - k * 0.26, p[2] - o[2] + 0.06 + Math.sin(k * 16) * 0.035 * (1 - k * 0.5)], 18, 0.006, 0.003, 0xa9c860, 4); } });
const CL = [[0, 0.62], [0, 0.96], [1, 0.6], [1, 0.98], [2, 0.58], [2, 0.96]]; // the clusters: branch, how far along it
const clusterAt = i => { const p = vineAt(...CL[i]); return [p[0] + (i % 2 ? 0.02 : -0.03), p[1] - 0.05, p[2] + 0.07]; };
const vineBloom = () => mk('dVineB', (g, M, r) => { for (let i = 0; i < 34; i++) { const y = i / 34, a = i * 2.4, q = 0.055 * Math.sqrt(1 - y); g.sph(0.017, 5, 4, { at: [Math.cos(a) * q, -y * 0.24, Math.sin(a) * q], c: i % 4 ? 0xfffbe0 : 0xf2f0a8, j: 0 }); } });
const grapeC = k => mk('dGrape' + k, (g, M, r) => { for (let i = 0; i < 46; i++) { const y = (i + 0.4) / 46, a = i * 2.39996, q = 0.105 * Math.pow(Math.sin(Math.min(1, y * 1.15 + 0.22) * Math.PI), 0.7), c = k ? [0x5a2a72, 0x6e3488, 0x4a225e, 0x8a4498][i % 4] : [0x9cc45c, 0xb0d070][i % 2]; g.sph(0.031 + r() * 0.005, 9, 7, { at: [Math.cos(a) * q, -0.03 - y * 0.3, Math.sin(a) * q], c: (x, yy, z) => mixHex(c, 0xffffff, clamp(yy * 14 - 0.05, 0, 0.42)), j: 0.03 }); } tube(g, t => [0, 0.09 - t * 0.12, 0], 3, 0.009, 0.007, 0x7a8a3c, 5); });
const gobletM = () => mk('dCup', g => { const c = (x, y) => mixHex(0xb07a1e, 0xffe08a, 0.5 + 0.5 * Math.sin(Math.atan2(x, 0.03) * 3 + y * 30)); g.lathe([[0.001, 0], [0.052, 0.002], [0.056, 0.01], [0.03, 0.022], [0.012, 0.035], [0.011, 0.062], [0.019, 0.07], [0.012, 0.078], [0.03, 0.092], [0.058, 0.118], [0.068, 0.155], [0.071, 0.196], [0.066, 0.197], [0.062, 0.156], [0.05, 0.122], [0.001, 0.1]], 28, { c, j: 0 }); for (let i = 0; i < 10; i++) { const a = i * 0.628; g.sph(0.007, 6, 4, { at: [Math.cos(a) * 0.0695, 0.17, Math.sin(a) * 0.0695], c: i % 2 ? 0x2c5aa0 : 0xc84a3a, j: 0 }); } });
const wineM = () => mk('dWine', g => { g.cyl(0.0605, 0.0605, 0.003, 22, { c: 0x7a1c48, j: 0 }); });
// ---- the baskets
const basketM = () => mk('dBasket', g => { /* white wicker: rows of weave going round, a rolled rim */ const n = 9; for (let k = 0; k < n; k++) { const y = 0.016 + k * 0.03, r0 = 0.27 + 0.075 * Math.sin(k / n * 1.4); g.surf((u, v) => { const a = u * 6.2832, b = v * 6.2832, w = r0 + 0.009 * Math.sin(a * 13 + (k % 2) * Math.PI) + Math.cos(b) * 0.015; return [Math.cos(a) * w, y + Math.sin(b) * 0.017, Math.sin(a) * w]; }, 52, 6, { c: k % 2 ? 0xf7f0de : 0xe9dec4, j: 0.03, ds: true }); }
  g.surf((u, v) => { const a = u * 6.2832, b = v * 6.2832, w = 0.352 + Math.cos(b) * 0.021; return [Math.cos(a) * w, 0.28 + Math.sin(b) * 0.021 + 0.006 * Math.sin(a * 24), Math.sin(a) * w]; }, 60, 7, { c: 0xfffaf0, j: 0.02, ds: true }); g.cyl(0.27, 0.27, 0.02, 24, { at: [0, 0.01, 0], c: 0xe0d2b4 }); });
const LOAF = Array.from({ length: 15 }, (_, i) => { const l = i < 8 ? 0 : i < 13 ? 1 : 2, n = [8, 5, 2][l], a = i * 2.39996 + l, q = [0.23, 0.13, 0.05][l]; return { x: Math.cos((i % n) / n * 6.283 + l) * q, y: 0.27 + l * 0.075, z: Math.sin((i % n) / n * 6.283 + l) * q, ry: a, k: i % 4 }; });
const loafM = k => mk('dLoaf' + k, (g, M, r) => { const crust = (x, y, z) => mixHex(0xe9b45c, 0x9a5420, clamp(0.4 + y * 9 + 0.2 * Math.sin(x * 60), 0, 1));
  if (k === 0) { g.sph(0.1, 14, 9, { s: [1, 0.56, 1], c: crust, j: 0.02 }); for (let i = 0; i < 22; i++) { const a = i * 2.4, q = Math.sqrt(i / 22) * 0.065; g.sph(0.006, 5, 4, { at: [Math.cos(a) * q, 0.054 - q * q * 4, Math.sin(a) * q], c: 0xfff0cc, j: 0 }); } }
  else if (k === 1) { for (let i = 0; i < 6; i++) g.sph(0.042, 10, 7, { at: [(i - 2.5) * 0.036, 0.006, (i % 2 ? 1 : -1) * 0.02], s: [1.05, 0.95, 1.25], ry: i % 2 ? 0.7 : -0.7, c: crust, j: 0.02 }); }
  else if (k === 2) { g.surf((u, v) => { const a = u * 6.2832, b = v * 6.2832; return [Math.cos(a) * (0.066 + 0.032 * Math.cos(b)), 0.03 * Math.sin(b), Math.sin(a) * (0.066 + 0.032 * Math.cos(b))]; }, 26, 9, { c: crust, j: 0.02, ds: true }); }
  else { g.lathe([[0.001, -0.02], [0.095, -0.016], [0.105, 0.012], [0.08, 0.026], [0.001, 0.03]], 20, { c: crust, j: 0.02 }); for (let i = 0; i < 7; i++) g.sph(0.017, 6, 5, { at: [Math.cos(i * 0.9) * 0.05, 0.034, Math.sin(i * 0.9) * 0.05], c: 0x8a3a22, j: 0 }); } });
const FLOCK = []; let flockT = 0;
function birdsTick(t, hx, hy, hz) { if (!FLOCK.length) for (let i = 0; i < 9; i++) FLOCK.push({ rig: new Rig(AB.dove), M: m4(), st: { seed: i * 1.7 }, a: i * 0.7, r: 6 + (i % 4) * 1.6, x: 0, y: 0, z: 0, i }); const dt = clamp(t - flockT, 0, 0.1), jump = Math.abs(t - flockT) > 0.5; flockT = t;
  for (const b of FLOCK) { const land = b.i < 5, k = land ? dk(DN.birds, 0.12 + b.i * 0.09, 0.42 + b.i * 0.09) : 0, a = b.a + t * (0.75 + b.i * 0.05), R0 = lerp(9, b.r * 0.55, dk(DN.birds, 0, 0.5)), fl = [hx + Math.cos(a) * R0, hy + 1.3 + (b.i % 3) * 0.7 + Math.sin(t * 1.3 + b.i) * 0.3, hz + Math.sin(a) * R0], pa = b.i * 1.2566 + 0.5, pr = b.i % 2 ? 0.33 : 0.12, pe = [hx + Math.cos(pa) * pr, hy + (b.i % 2 ? 0.0 : 0.13), hz + Math.sin(pa) * pr], tx = fl.map((v, j) => lerp(v, pe[j], k)), ox = b.x, oz = b.z; b.x = tx[0]; b.y = tx[1]; b.z = tx[2];
    const f = k > 0.985 ? pa + Math.PI * 0.5 + 0.9 : Math.atan2(b.x - ox, b.z - oz), cur = b.f === undefined || jump ? -a : b.f, want = Math.hypot(b.x - ox, b.z - oz) > 0.001 || k > 0.98 ? f : cur; let d = want - cur; while (d > Math.PI) d -= 6.2832; while (d < -Math.PI) d += 6.2832; b.f = cur + d * Math.min(1, dt * 9); b.st.fly = k < 0.97; b.st.graze = k >= 0.97; b.st.speed = 0; if (jump) b.rig.cut = 1; animAnimal(b.rig, b.st, t); b.rig.update(m4trs(b.M, b.x, b.y, b.z, b.f, 0, 0, 1.35, 1.35, 1.35)); } }
// ---- all of it, drawn
const handW = (n, s) => { const w = n && n.rig && n.rig.world && n.rig.world[s === 'L' ? B.handL : B.handR]; return w && isFinite(w[13]) ? [w[12], w[13], w[14]] : null; };
function dreamDyn(list, S, G, t) {
  const fx = RT.dreamFx; if (!fx) return; const x = DREAM.x, z = DREAM.z, h = hAt(x, z) - 0.03;
  if (fx === 'ears') earsDraw(list, t);
  if (fx === 'vine') { const g = DN.grow, tk = 0.12 + 0.88 * dk(g, 0, 0.42), wd = 0.45 + 0.55 * dk(g, 0, 0.5), sway = Math.sin(t * 0.9) * 0.012; list.push({ mesh: vineWood(), m: mat('dvT', x, h, z, 0, 0, sway, wd, tk, wd) });
    const top = h + 1.32 * tk; for (let b = 0; b < 3; b++) { const k = dk(g, 0.3 + b * 0.1, 0.72 + b * 0.1), o = vineAt(b, 0), Mx2 = [x + o[0] * wd, top - 0.0, z + o[2] * wd]; if (k <= 0.01) continue; list.push({ mesh: vineArm(b), m: mat('dvA' + b, Mx2[0], Mx2[1], Mx2[2], 0, 0, sway, k, k, k) }); const lk = dk(g, 0.45 + b * 0.1, 1) ; if (lk > 0.01) list.push({ mesh: vineLeaves(b), m: mat('dvL' + b, Mx2[0], Mx2[1], Mx2[2], 0, 0, sway * 1.6, k, k * (0.6 + 0.4 * lk), k) }); }
    for (let i = 0; i < 6; i++) { const p = clusterAt(i), q = i * 0.05, bl = dk(DN.bloom, q, 0.55 + q) * (1 - dk(DN.ripe, q, 0.25 + q)), gr = dk(DN.ripe, 0.1 + q, 0.6 + q), rp = DN.ripe > 0.52 + q, at = [x + p[0], h + p[1], z + p[2]], sw = Math.sin(t * 1.1 + i) * 0.05; if (bl > 0.01) list.push({ mesh: vineBloom(), m: mat('dvB' + i, at[0], at[1], at[2], 0, sw, 0, bl), emis: [0.3, 0.28, 0.16] });
      const gone = i === DN.took && DN.take>.001 ? 1 : 0; if (gr > 0.01 && gone < 0.98) list.push({ mesh: grapeC(rp ? 1 : 0), m: mat('dvG' + i, at[0], at[1], at[2], i, sw, 0, gr * (0.75 + 0.35 * dk(DN.ripe, 0.4 + q, 0.8 + q)) * (1 - gone)), emis: rp ? [0.05, 0.015, 0.07] : [0.03, 0.05, 0.01] }); }
    const n=G.npc('cupbearer'),L=n&&n.act==='dreamCup'&&handW(n,'L'),R1=L&&handW(n,'R');
    if(L){
      const f=n.face,fx2=Math.sin(f),fz2=Math.cos(f);
      const ruler=G.npc('pharaoh'),other=ruler?.act==='dreamReceive'&&handW(ruler,'L');
      const handOver=other?dk(DN.serve,3.038,3.712):0;
      const offer=dk(DN.serve,1.04,2.672);
      const settle=dk(DN.serve,4.245,6.478);
      const cx=lerp(L[0]+fx2*(.087+.041*offer)-fz2*.039,other?other[0]-.128+.011*settle:0,handOver);
      const cz=lerp(L[2]+fz2*.087+fx2*.041,other?other[2]-.049:0,handOver);
      const cy=lerp(L[1]-.072+.018*offer,other?other[1]-.058-.016*settle:0,handOver);
      DH.cup=[cx,cy+.215,cz];
      list.push({mesh:gobletM(),m:mat('dcup',cx,cy,cz,f,0,0,1.25),emis:[.16,.11,.03]});
      const w=DN.juice;
      if(w>.02)list.push({mesh:wineM(),m:mat('dwine',cx,cy+(.13+.055*w)*1.25,cz,0,0,0,(.72+.28*w)*1.22)});
      if(DN.take>.001&&w<.976&&R1){
        const p=clusterAt(5),u=DN.take;
        const s=lerp(1.1,.766,dk(DN.pick,.464,.994))*(1-.405*w)*(1-dk(w,.717,.976));
        const grip=[lerp(x+p[0],R1[0]+fx2*.064,u),lerp(h+p[1],R1[1]+.016,u),lerp(z+p[2],R1[2]+fz2*.064,u)];
        list.push({mesh:grapeC(1),m:mat('dheld',...grip,5-.66*w,.058*u,0,s)});
        if(w>.032&&w<.883){
          const stream=mk('dJuice',g=>g.sph(1,9,8,{c:0x852246,j:0}));
          const liquid=cy+(.13+.055*w)*1.25;
          for(let i=0;i<3;i++){
            const k=(t*1.92+i/3)%1, vol=Math.sin(k*Math.PI)**.37;
            const r=(.009+.0017*Math.sin(t*6.22))*vol;
            list.push({mesh:stream,m:mat('dJuice'+i,
              lerp(grip[0],cx,k),lerp(grip[1]-.26*s,liquid,k*k),lerp(grip[2],cz,k),0,0,0,r,r*(1.27+1.88*k),r)});
          }
        }
      }
    }
  }
  if (fx === 'sheaves') { for (let i = 0; i < 12; i++) { const center = i === 11, a = i / 11 * Math.PI * 2, R0 = center ? 0 : 2.2, sx = x + Math.cos(a) * R0, sz = z + Math.sin(a) * R0;
      const bow = center ? 0 : (RT.dreamK || 0) * 0.55, ry = Math.atan2(x - sx, z - sz);
      list.push({ mesh: mk('sheaf', g => { g.cyl(0.18, 0.26, 1.0, 8, { base: true, c: 0xe2b844, j: 0.06 }); g.cyl(0.27, 0.27, 0.07, 8, { at: [0, 0.55, 0], c: 0xb88a2a }); for (let q = 0; q < 8; q++) g.cyl(0.02, 0.03, 0.4, 3, { at: [Math.cos(q) * 0.12, 1.12, Math.sin(q) * 0.12], rx: Math.sin(q) * 0.3, rz: Math.cos(q) * 0.3, c: 0xf0d060 }); }),
        m: mat('shf' + i, sx, hAt(sx, sz), sz, ry, bow, 0, center ? 1.25 : 1), emis: center ? [0.4, 0.32, 0.1] : [0.18, 0.14, 0.05] }); } }
  if (fx === 'baskets') { const n = G.npc('baker'), w = n && n.rig && n.rig.world && n.rig.world[B.head]; if (!w || n.act !== 'dreamLoad') return; const hy = w[13] + 0.27, tl = Math.sin(t * 1.1) * 0.012; for (let i = 0; i < 3; i++) list.push({ mesh: basketM(), m: mat('dbk' + i, w[12] + Math.sin(t * 1.1 + i * 0.4) * 0.008 * (i + 1), hy + i * 0.295, w[14], i * 0.4, tl, tl, 1 - i * 0.035), emis: [0.17, 0.15, 0.1] }); const ty = hy + 0.59; DH.top = [w[12], ty + 0.31, w[14]];
    LOAF.forEach((o, i) => { const gone = dk(DN.eat, i / 15 * 0.86, i / 15 * 0.86 + 0.14); if (gone < 0.98) list.push({ mesh: loafM(o.k), m: mat('dlf' + i, w[12] + o.x * 0.92, ty + o.y - gone * 0.03, w[14] + o.z * 0.92, o.ry, 0, 0, 1 - gone * 0.85) }); }); if (DN.birds > 0) birdsTick(t, DH.top[0], DH.top[1], DH.top[2]); }
}
function dreamSkinned(list) { for (const c of RT.cows) if (!c.off && c.gone < 0.98) list.push({ mesh: c.mesh, bones: c.rig.bones, outline: c.gone < 0.05, tint: c.tint, gone: c.gone, emis: c.gone > 0 ? [0.5 * c.gone, 0.34 * c.gone, 0.12 * c.gone] : undefined });
  if (RT.dreamFx === 'baskets' && DN.birds > 0 && FLOCK.length) { const m = Gm().animalMesh('dove', 'plain'); for (const b of FLOCK) list.push({ mesh: m, bones: b.rig.bones, outline: true, tint: [0.34, 0.3, 0.36] }); } }
/* on his throne he sits; by the river of his dream he stands (창 41:17) */
const kingUp = on => { const p = Gm().npc('pharaoh'); if (p) p.d.sit = !on; };
const dreamReset = o => Object.assign(DN, { grow: 0, bloom: 0, ripe: 0, pick: 0, take: 0, took: 5, juice: 0, serve: 0, birds: 0, eat: 0, ears: 0, lean: 0, wind: 0, swallow: 0 }, o || {});
const motes = (x, y, z, n, c, r, o) => { for (let i = 0; i < n; i++) Gm().FX.burst(x + (Math.random() - 0.5) * r, y + (Math.random() - 0.5) * r * 0.7, z + (Math.random() - 0.5) * r, 1, Object.assign({ c, sp: 0.12, up: 0.3, g: -0.06, life: 2, size: 0.05, a: 0.9 }, o || {})); };
/* the men of the dream go back to the cell when it is over */
const cellAgain = () => { place('cupbearer', CELL[3][0] - 1.1, CELL[3][1] - 0.2, 0); place('baker', CELL[3][0] + 1.1, CELL[3][1] - 0.4, 0); if (Gm().S().step === 'c3_dreams') return; const p = Gm().npc('pharaoh'); if (p) p.forceVis = undefined; };
// Joseph is already at the edge of the dream. Begin the walk while the
// cup or basket fills the frame. A skipped close-up passes on its actual
// elapsed time, so the first visible step still starts from the last mark.
function prayerApproach(p,x,z,face,duration){
  const walk=followThrough(p,x,z,0,duration,face);
  let elapsed=0,last=0,continuation,praying=false;
  p.spd=p.travelSpeed=0;
  return {
    // Track the actual stride in the reverse shot. Looking past his
    // shoulder lined the baskets up with his own head on narrow screens.
    frame:{
      cam:()=>[p.x+2.8,p.y+1.124,p.z+.12],cam2:()=>[p.x+1.308,p.y+1.438,p.z-1.289],
      look:()=>[p.x,p.y+1.06,p.z-.079],look2:()=>[p.x,p.y+1.417,p.z-.086],
      fov:.79
    },
    begin(t){elapsed=Math.max(0,t);walk(elapsed);},
    arrive(t){
      last=t;
      const at=elapsed+t;
      walk(at);
      if(!praying&&at>=duration+.069){
        cpose('dreamPetition',1.81,true);
        praying=true;
      }
    },
    onward(t){
      if(continuation==null)continuation=last;
      this.arrive(continuation+t);
    },
    end(){p.spd=p.travelSpeed=0;cpose(null);}
  };
}
// The camera follows a single physical cup. Leave time to feel the weight
// change between the hands. Reading slowly or skipping retains the completed
// fraction of each walk in the following shot.
function vineDelivery(G,x,z,ph) {
  const cluster=clusterAt(5),tx=x+cluster[0]-.194,tz=z+cluster[2]+.309;
  const fx=ph[0]-.95, fz=ph[1], entry=2.3, heading=Math.PI+.479;
  let n,begin,carry,elapsed=0,travel=0,before=0,leg=-1,arrival;
  function nearVine(shot,t){
    if(shot!==leg){before=elapsed;leg=shot;}
    elapsed=before+t;
    begin(elapsed);
  }
  function step(t) {
    travel=clamp(t,0,3.186);
    carry(travel);
    DN.serve=Math.max(0,t-3.186);
  }
  return {
    start(){
      n=place('cupbearer',x+entry,z+3,Math.atan2(-entry,-3),{act:'dreamCup'});
      n.atWork=true;
      begin=actorPath(n,[[0,n.x,n.z,0,0],[2.6,tx,tz,0,0]],
        t=>lerp(heading,Math.PI,dk(t,1.67,2.552)));
      carry=actorPath(n,[[0,tx,tz,0,0],[.56,tx,tz,0,0],[2.73,fx,fz,0,0],[3.186,fx,fz,0,0]],
        t=>Math.PI-2.47*dk(t,.026,.792)+.8992*dk(t,2.371,3.18));
    },
    nearVine,
    press(t){if(t<4.281)nearVine(4,t);else step(t-4.281);},
    introduce(){
      DN.pick=DN.take=DN.juice=1;arrival=travel;
      kingUp(1);
      place('pharaoh',ph[0]+.12,ph[1],-Math.PI/2,{act:'dreamReceive',vis:true,dy:.001});
    },
    offer(t){step(arrival+t);},
    camera(){
      // A gentle dolly along the line of travel, independent of the
      // steward's pivot. Following his facing would spin the camera.
      const c=DH.cup||[tx,n.y+1.174,tz],a=Math.PI-.458*dk(travel,0,3.18);
      return [c[0]-1.271*Math.cos(a)+.472*Math.sin(a),
        c[1]+.271,c[2]+1.271*Math.sin(a)+.472*Math.cos(a)];
    },
    end(){if(n){n.atWork=false;n.cineSpeed=0;} DH.cup=null;}
  };
}
function vineVision(S, G) { const x = DREAM.x, z = DREAM.z, h = hAt(x, z), P = G.P; dreamReset({ grow: .02 });
  const approach=prayerApproach(P,x-.9,z+2.6,Math.PI-.3,3.837);
  const ph = [x + 3.6, z + 2.9], pour=vineDelivery(G,x,z,ph); GG.DW.look('night'); GG.DW.look('vine', 26);
  dcine([
    { fn: () => { RT.dreamFx = 'vine'; pour.start(); }, cam: [x + 3.9, h + 1.75, z + 7.6], cam2: [x + 2.9, h + 1.6, z + 6.2], look: [x + 0.9, h + 1.15, z], fov: 0.8, dur: 7.5, fadeIn: 1.4, music: 'j_dream', t: '「내가 꿈에 보니 내 앞에 포도나무가 있는데」', ref: '창세기 40:9', each: t => { DN.grow = 0.12 + 0.32 * dk(t, 0.6, 7.5); if (Math.random() < 0.4) motes(x, h + 0.5, z, 1, [1, 0.92, 0.72], 1.6); } },
    { cam: [x - 2.9, h + 0.75, z + 4.2], cam2: [x - 2.2, h + 1.35, z + 3.7], look: [x, h + 1.2, z], look2: [x + 0.1, h + 1.75, z], fov: 0.8, dur: 7.5, t: '「그 나무에 세 가지가 있고」', ref: '창세기 40:10', each: t => { pour.nearVine(1,t); DN.grow = 0.44 + 0.56 * dk(t, 0, 6.6); } },
    { cam: [x + 2.17, h + 2.05, z - .966], cam2: [x + 2.67, h + 1.84, z - .294], look: () => { const p = clusterAt(5); return [x + p[0], h + p[1] - .107, z + p[2]]; }, fov: .49, dur: 9, t: '「싹이 나서 꽃이 피고 포도송이가 익었고」', ref: '창세기 40:10', sfx: 'insight', each: t => { pour.nearVine(2,t); DN.grow = 1; DN.bloom = dk(t, 0, 3.4); DN.ripe = dk(t, 3.6, 9); if (t < 4.4 && Math.random() < 0.5) motes(x + 0.3, h + 2, z + 0.4, 1, [1, 0.96, 0.86], 1.6, { up: 0.12, size: 0.035 }); } },
    { fn: () => { DN.bloom = 1; DN.ripe = 1; DN.took = 5; DN.pick = .02; }, cam: [x+3.3,h+1.544,z-.553], cam2: [x+2.964,h+1.576,z-.513], look: [x+1.22,h+1.421,z+.677], fov: .763, dur: 8.5, t: '「내 손에 바로의 잔이 있기로 내가 포도를 따서」', ref: '창세기 40:11', each: t => { pour.nearVine(3,t); DN.pick = 0.02 + 0.98 * dk(t, 0.6, 5.2); DN.take = dk(DN.pick,.405,.502); if (t > 2.69 && !DN._rs) { DN._rs = 1; G.sfx('rustle', { vol: 0.6 }); } if (t < 1) DN._rs = 0; DN.juice = 0.02 * (t > 5.4 ? 1 : 0); } },
    { cam: pour.camera, look: () => { const c=DH.cup||[x,h+1.3,z]; return [c[0],c[1]+.022,c[2]]; }, fov: .517, dur: 7.5, t: '「그 즙을 바로의 잔에 짜서」', ref: '창세기 40:11', sfx: 'pour', each: t => { DN.pick = DN.take = 1; DN.juice = .02 + .98 * dk(t,.207,4.21); pour.press(t);  } },
    { fn: pour.introduce, cam: [ph[0]-.46,h+1.446,ph[1]+3.542], cam2: [ph[0]-.416,h+1.337,ph[1]+3.042], look: [ph[0]-.386,h+1.246,ph[1]], fov: .72, dur: 7.5, t: '「그 잔을 바로의 손에 드렸노라」', ref: '창세기 40:11', each: t => { approach.begin(t-4.99); pour.offer(t); if (Math.random() < 0.3) motes(ph[0] - 0.4, h + 1.4, ph[1], 1, [1, 0.88, 0.6], 1.4); } },
    { fn: () => { pour.end(); RT.godRay = 0.01; const p = G.npc('pharaoh'); if (p) p.forceVis = false; place('cupbearer', x + 60, z, 0); G.sfx('insight', { pitch: 0.6 }); }, ...approach.frame, dur: 7, t: '「해석은 하나님께 있지 아니하니이까」', ref: '창세기 40:8', e: 'solemn', each: t => { approach.arrive(t); RT.godRay = Math.min(1, t / 4); } },
    { cam: [x + 0.2, h + 1.6, z + 5.4], cam2: [x + 0.2, h + 1.75, z + 4.2], look: [x, h + 1.8, z], fov: 0.86, dur: 8.5, t: '「세 가지는 사흘이라」', ref: '창세기 40:12', e: 'solemn', each: t => { approach.onward(t); GG.DW.dawn = Math.pow(Math.max(0, Math.sin(clamp((t - 0.3) / 7.8, 0, 0.999) * 3 % 1 * Math.PI)), 0.8) * 0.9; const b = Math.min(2, Math.floor(clamp((t - 0.3) / 7.8, 0, 0.999) * 3)); const p = vineAt(b, 0.5 + Math.random() * 0.5); if (Math.random() < 0.7) motes(x + p[0], h + p[1], z + p[2], 1, [1, 0.9, 0.55], 0.3, { size: 0.07 }); } },
  ], () => { RT.dreamFx = null; RT.godRay = 0; GG.DW.dawn = 0; approach.end(); pour.end(); dreamReset(); S.q.dreamGo = null; S.q.cupSeen = 1; GG.DW.exit(() => cupTell(S, G)); cellAgain(); const p = G.npc('pharaoh'); if (p) { (kingUp(0), place('pharaoh', p.d.x, p.d.z, 0, { sit: true })); p.forceVis = undefined; } });
}
function basketVision(S, G) { const x = DREAM.x, z = DREAM.z, h = hAt(x, z), bx = x, bz = z + 0.6; dreamReset(); GG.DW.look('night'); GG.DW.look('dread', 18); const hd = () => DH.top || [bx, h + 2.9, bz];
  const approach=prayerApproach(G.P,x-1.9,z+3.3,2.6,3.472);
  dcine([
    { fn: () => { RT.dreamFx = 'baskets'; place('baker', bx, bz, 0.25, { act: 'dreamLoad' }); }, cam: [x + 2.4, h + 1.35, z + 6.4], cam2: [x + 1.6, h + 1.4, z + 4.9], look: [bx, h + 1.65, bz], fov: 0.8, dur: 7.5, fadeIn: 1.4, music: 'j_dread', t: '「나도 꿈에 보니 흰 떡 세 광주리가 내 머리에 있고」', ref: '창세기 40:16' },
    { cam: () => { const c = hd(); return [c[0] + 1.35, c[1] + 0.75, c[2] + 1.45]; }, cam2: () => { const c = hd(); return [c[0] + 1.0, c[1] + 0.62, c[2] + 1.2]; }, look: () => { const c = hd(); return [c[0], c[1] - 0.16, c[2]]; }, fov: 0.62, dur: 7.5, t: '「그 윗광주리에 바로를 위하여 만든 각종 구운 식물이 있는데」', ref: '창세기 40:17', each: t => { DN.birds = 0.1 * dk(t, 4, 7.5); } },
    { cam: [x - 2.5, h + 1.0, z + 4.3], cam2: [x - 1.9, h + 1.2, z + 3.5], look: () => { const c = hd(); return [c[0], c[1] - 0.25, c[2]]; }, fov: 0.84, dur: 7, sfx: 'flap', t: '「새들이 내 머리의 광주리에서」', ref: '창세기 40:17', each: t => { DN.birds = 0.1 + 0.7 * dk(t, 0, 6.5); if (Math.random() < 0.05) G.sfx('flap', { vol: 0.4, pitch: 0.8 + Math.random() * 0.4 }); } },
    { cam: () => { const c = hd(); return [c[0] - 1.15, c[1] + 0.5, c[2] + 1.05]; }, look: () => { const c = hd(); return [c[0], c[1] + 0.02, c[2]]; }, fov: 0.62, dur: 8, t: '「그것을 먹더라」', ref: '창세기 40:17', each: t => { approach.begin(t-5.828); DN.birds = 0.8 + 0.2 * dk(t, 0, 2); DN.eat = dk(t, 0.6, 8); const c = hd(); if (Math.random() < 0.5) G.FX.burst(c[0] + (Math.random() - 0.5) * 0.4, c[1] + 0.05, c[2] + (Math.random() - 0.5) * 0.4, 2, { c: [0.9, 0.7, 0.4], sp: 0.7, up: 0.7, g: 5, life: 0.6, size: 0.025 }); } },
    { fn: () => { DN.birds = 1; DN.eat = 1; G.sfx('insight', { pitch: 0.45 }); }, ...approach.frame, dur: 8.5, t: '「세 광주리는 사흘이라」', ref: '창세기 40:18', e: 'solemn', each: t => { approach.arrive(t); RT.godRay = Math.min(0.35, t / 9); } },
  ], () => { RT.dreamFx = null; RT.godRay = 0; approach.end(); dreamReset(); GG.DW.look('night'); S.q.dreamGo = null; S.q.bakeSeen = 1; GG.DW.exit(() => bakerTell(S, G)); cellAgain(); });
}

/* the story goes straight from the telling into the dream (the 「꿈의 세계」 button stays for a game that was closed in between) */
function intoDream(S, G, k) { S.q.dreamGo = k; G.UI.quest(); if (GG.DW.enter) GG.DW.enter('vine', { story: 1, arrival: [-4.48,4.48,Math.PI*.75] }); }
// ------------------------------------------------------------------ PHARAOH'S DREAM: two dreams, one after the other (창 41:4–5, 21–22)
const VX = x => DWX - 70 + (x + 78), VZ = z => DWZ + 10 + (z + 204);
const VISION = [{ id: 'cows', x: DWX - 73, z: DWZ + 15 }, { id: 'ears', x: DWX - 62.6, z: DWZ + 3.4 }];
const visSeen = (S, id) => { const q = S.q.seen || {}; return !!(q[id] || (id === 'cows' && q.thin) || (id === 'ears' && q.blight)); };
const EAR = [DWX - 60, DWZ + 0.6], PHB = [DWX - 79.2, DWZ + 20.2];
function visionEnter(S, G, re) {
  const go = () => { S.q.vision = 1; S.time = GG.Game.clockTo(S, 6.9, 1); GG.DW.ensure(); const x = DWX - 70.5, z = DWZ + 26; G.teleport(x, z, -2.7); G.P.y = G.P.airTop = hAt(x, z); if (GG.Game.CAM) GG.Game.CAM.yaw = 0.35; G.snapCam && G.snapCam(); document.body.classList.add('dreamOn'); dreamReset(); const c = visSeen(S, 'cows'); GG.DW.look(c ? 'gold' : 'river'); if (!c) { spawnCows(G); pharAt(); } G.UI.hint(c ? '빛나는 이삭 곁으로 가 보세요' : '하숫가에 바로가 서 있어요', 'vision', 'eye'); GG.Game.musicOverride = 'j_dream'; };
  if (re || !GG.DW.bloom) { go(); return; } GG.DW.bloom(go, null);
}
const pharAt = () => (kingUp(1), place('pharaoh', PHB[0], PHB[1], -1.75, { dy: 0.001, vis: true }));
function spawnCows(G) { RT.cows.length = 0;
  for (let i = 0; i < 14; i++) { const thin = i >= 7, k = i % 7, fx = DWX - 80.6 + (k % 2) * 1.5 + (k % 3) * 0.4, fz = DWZ + 9.4 + (k - 3) * 2.25;
    RT.cows.push({ thin, i: k, rig: new Rig(AB.cow), mesh: G.animalMesh('cow', 'brown', thin ? { shape: 'lean', hide: [0x8a8078, 0x7a7068, 0x968c80][k % 3] } : { shape: 'fat', hide: [0xb4683a, 0xc98250, 0xa85c34, 0xd6a070][k % 4] }), M: m4(), x: 0, y: 0, z: 0, tx: thin ? fx - 2.35 : fx, tz: thin ? fz + 1.0 : fz, sx: DWX - 96 - (k % 3) * 1.4, sz: DWZ + 9.4 + (k - 3) * 1.5, gone: 0, off: true, tint: thin ? [1.12, 1.1, 1.06] : [1.06, 1.02, 0.98], face: 1.57, st: { seed: k * 2.3 + (thin ? 9 : 0) } }); } }
const cowMouth = c => { const w = c.rig.world && c.rig.world[11]; return w && isFinite(w[13]) ? [w[12] + Math.sin(c.face) * 0.22, w[13] - 0.2, w[14] + Math.cos(c.face) * 0.22] : [c.x + 1.4, c.y + 1.1, c.z]; };
/* light drawn out of a body and into a mouth */
function stream(a, b, n, r, c) { const F = Gm().FX; for (let i = 0; i < n; i++) { const p = [a[0] + (Math.random() - 0.5) * r[0], a[1] + (Math.random() - 0.5) * r[1], a[2] + (Math.random() - 0.5) * r[2]], L = 0.8 + Math.random() * 0.5; F.list.push({ x: p[0], y: p[1], z: p[2], vx: (b[0] - p[0]) / L, vy: (b[1] - p[1]) / L, vz: (b[2] - p[2]) / L, life: L, t: 0, size: 0.04 + Math.random() * 0.05, c: c || [1, 0.84, 0.42], g: 0, a: 1, drag: 0 }); } }
function visionUpdate(dt, S, G, t) {
  if (!S.q.vision) return;
  for (const c of RT.cows) { const p = c.thin ? DN.lean : DN.fat || 0, k = clamp(p * 1.45 - c.i * 0.065 - (c.i % 2) * 0.03, 0, 1); c.off = k <= 0.001; if (c.off) { c.px = undefined; continue; }
    const e = k < 1 ? k : 1, x = lerp(c.sx, c.tx, e), z = lerp(c.sz, c.tz, softK(e)), g = hAt(x, z), y = Math.max(lerp(GG.DWORLD.Y - 1.75, GG.DWORLD.Y - 0.1, softK(e / 0.42)), e > 0.4 ? lerp(-9, g, softK((e - 0.36) / 0.2)) : -9);
    const jump = c.px === undefined || Math.hypot(x - c.px, z - c.pz) > 1.2, sp = jump || dt <= 0 ? 0 : Math.min(2.2, Math.hypot(x - c.px, z - c.pz) / dt); c.v = lerp(c.v || 0, sp, jump ? 1 : Math.min(1, dt * 6)); c.px = x; c.pz = z; c.x = x; c.z = z; c.y = Math.min(y, Math.max(g, GG.DWORLD.Y - 0.1));
    const want = e < 1 ? Math.atan2(c.tx - c.sx, (c.tz - c.sz) * 0.7) : c.thin ? 1.95 : 1.45 + Math.sin(c.i * 2.1) * 0.35; c.face = jump ? want : c.face + (want - c.face) * Math.min(1, dt * 1.6);
    c.gone = c.thin ? 0 : dk(DN.swallow, c.i * 0.07, c.i * 0.07 + 0.5); c.st.speed = c.v; c.st.graze = !c.thin && c.v < 0.2 && c.gone < 0.02 && Math.sin(t * 0.5 + c.i * 1.9) > -0.55; c.st.alert = c.thin && DN.swallow > 0 && DN.swallow < 1 ? 1 : 0; if (jump) c.rig.cut = 1;
    animAnimal(c.rig, c.st, t); const s = c.thin ? 1.02 : 1.08; c.rig.update(m4trs(c.M, c.x, c.y, c.z, c.face, 0, 0, s, s, s));
    if (e < 0.5 && Math.random() < dt * 14) G.FX.burst(c.x + (Math.random() - 0.5) * 1.6, GG.DWORLD.Y + 0.05, c.z + (Math.random() - 0.5) * 0.8, 2, { c: [0.86, 0.9, 1], sp: 0.7, up: 1.3, g: 6, life: 0.7, size: 0.05 });
    if (!c.thin && c.gone > 0.01 && c.gone < 0.97) { const o = RT.cows[c.i + 7]; if (o && !o.off && Math.random() < 0.9) stream([c.x, c.y + 0.95, c.z], cowMouth(o), 2, [1.5, 0.7, 0.9]); } }
  if (GG.Cine.on || GG.UI.busy()) return;
  const v = VISION.find(q => !visSeen(S, q.id)); if (!v) return;
  if (Math.hypot(G.P.x - v.x, G.P.z - v.z) < 4.2) (v.id === 'cows' ? cowVision : earVision)(S, G, v);
}
const phT = (t, ref, e) => ({ t: '「' + t + '」', ref: '창세기 41:' + ref, e });
function cowVision(S, G) { const O = (x, y, z) => [DWX + x, GG.DWORLD.Y + y, DWZ + z], near = i => { const c = RT.cows[i]; return c && !c.off ? c : null; },
  /* v60 the eye stays on those who are coming up out of the water */ herd = up => { const e = O(-90, up, 9); return () => { let x = 0, z = 0, n = 0; for (let i = 0; i < 4; i++) { const c = near(i); if (c) { x += c.x; z += c.z; n++; } } if (n) { e[0] += (x / n - e[0]) * 0.06; e[2] += (z / n - e[2]) * 0.06; } return e; }; }; GG.UI.hint(null); if (RT.cows.length !== 14) spawnCows(G); dreamReset({ fat: 0 }); GG.DW.look('river'); pharAt();
  dcine([
    { fn: () => G.teleport(DWX - 75.6, DWZ + 23.4, -2.0), cam: O(-74.4, 2.5, 23.6), cam2: O(-75.6, 2.45, 22.6), look: O(-88, 1.35, 15), fov: 0.86, dur: 7, fadeIn: 0.6, music: 'j_dream', ...phT('내가 꿈에 하숫가에 서서', 17, 'awe') },
    { cam: O(-77.6, 1.55, 19.4), cam2: O(-76.8, 1.7, 18.2), look: herd(0.5), fov: 0.86, dur: 10, sfx: 'splash', each: t => { DN.fat = 0.1 + 0.78 * t / 10; }, ...phT('보니 살지고 아름다운 일곱 암소가 하수에서 올라와', 18, 'awe') },
    { cam: O(-73.6, 1.9, 3.4), cam2: O(-74.4, 1.8, 5.6), look: O(-80.6, 1.3, 10.4), fov: 0.84, dur: 7.5, sfx: 'moo', each: t => { DN.fat = 0.88 + 0.12 * Math.min(1, t / 2); if (Math.random() < 0.25) motes(DWX - 79, GG.DWORLD.Y + 1.6, DWZ + 9, 1, [1, 0.9, 0.62], 9); }, ...phT('갈밭에서 뜯어먹고', 18, 'awe') },
    { fn: () => { DN.fat = 1; GG.DW.look('lean', 7); G.sfx('wind', { vol: 0.7 }); }, cam: O(-84.6, 1.35, -2.6), cam2: O(-84.0, 1.4, -1.8), look: O(-94.5, 0.7, 6.4), look2: O(-82.4, 1.0, 7.0), fov: 0.86, dur: 10, music: 'j_dread', each: t => { DN.lean = 0.02 + 0.84 * t / 10; }, ...phT('그 뒤에 또 약하고 심히 흉악하고 파리한 일곱 암소가 올라오니', 19, 'fear') },
    { fn: () => { DN.lean = 1; const c = near(7); if (c) c.px = undefined; }, cam: () => { const c = near(7); return c ? [c.x + 0.3, c.y + 1.45, c.z - 5.2] : O(-83, 1.6, 0); }, cam2: () => { const c = near(7); return c ? [c.x + 2.2, c.y + 1.35, c.z - 4.3] : O(-83, 1.6, 0); }, look: () => { const c = near(7); return c ? [c.x + 0.25, c.y + 0.95, c.z] : O(-83, 1.2, 4); }, fov: 0.92, dur: 7.5, ...phT('그같이 흉악한 것들은 애굽 땅에서 내가 아직 보지 못한 것이라', 19, 'fear') },
    { cam: O(-73.4, 2.5, 17.6), cam2: O(-74.6, 2.1, 16.4), look: O(-81.6, 1.35, 9.4), fov: 0.88, dur: 11, sfx: 'wind', each: t => { DN.lean = 1; DN.swallow = clamp((t - 0.8) / 9.2, 0, 1); }, ...phT('그 파리하고 흉악한 소가 처음의 일곱 살진 소를 먹었으며', 20, 'fear') },
    { fn: () => { DN.swallow = 1; }, cam: O(-76.2, 1.5, 12.6), cam2: O(-77.0, 1.45, 11.8), look: O(-83.0, 1.3, 9.0), fov: 0.84, dur: 8.5, ...phT('먹었으나 먹은 듯하지 아니하여 여전히 흉악하더라', 21, 'fear') },
    { keepFrame: true, cam: O(-77.0, 1.45, 11.8), cam2: O(-77.5, 1.5, 12.3), look: O(-83.0, 1.3, 9.0), fov: 0.84, dur: 3.8, fadeOut: 2.6, music: '', ...phT('내가 곧 깨었다가', 21) }, // (the picture sinks into the dark as he wakes: it was 3.8 s of plain black under the verse)
  ], () => { RT.cows.length = 0; dreamReset(); const p = G.npc('pharaoh'); kingUp(1); if (p) place('pharaoh', EAR[0] + 3.4, EAR[1] + 4.6, -2.5, { dy: 0.001, vis: true }); (S.q.seen = S.q.seen || {}).cows = 1; GG.DW.look('gold'); GG.Game.musicOverride = 'j_dream'; G.teleport(DWX - 69.5, DWZ + 11.5, 2.4); if (GG.Game.CAM) GG.Game.CAM.yaw = 2.4 + Math.PI; G.snapCam && G.snapCam(); G.UI.quest(); G.UI.hint('다시 꿈이 이어져요 · 빛나는 이삭 곁으로', 'visionears', 'eye'); });
}
// ---- the ears of corn (창 41:22–24)
const earM = good => mk(good ? 'dEarG' : 'dEarT', (g, M, r) => { const R0 = good ? 9 : 7, H = good ? 0.3 : 0.24; tube(g, k => [good ? 0 : Math.sin(k * 5) * 0.012, k * H, 0], 5, 0.012, 0.005, good ? 0xc79a3c : 0x7a6a50, 5);
  for (let i = 0; i < R0; i++) for (let s = 0; s < 6; s++) { if (!good && r() < 0.22) continue; const a = s * 1.0472 + (i % 2) * 0.52, y = 0.02 + i / R0 * H, q = (good ? 0.029 : 0.013) * Math.sin(Math.min(1, (i + 1.6) / (R0 * 0.62)) * 1.57) * (i > R0 * 0.7 ? 1 - (i / R0 - 0.7) * 1.7 : 1), c = good ? [0xf2c04a, 0xe6aa36, 0xffd670][(i + s) % 3] : [0x8a7a5c, 0x6e6048, 0x9a8a68][(i + s) % 3]; g.sph(good ? 0.0185 : 0.009, 7, 5, { at: [Math.cos(a) * q, y, Math.sin(a) * q], s: [0.85, good ? 1.75 : 2.3, 0.85], rz: -Math.cos(a) * 0.32, rx: Math.sin(a) * 0.32, c: good ? (x, yy) => mixHex(c, 0xfff2c0, clamp(yy * 22 + 0.1, 0, 0.5)) : c, j: 0.04 });
    if (i > 1 && s % 2 === i % 2) { const L = (good ? 0.17 : 0.09) * (0.8 + r() * 0.4), o = good ? 0.34 : 0.6; tube(g, k => [Math.cos(a) * (q + k * L * o), y + k * L, Math.sin(a) * (q + k * L * o)], 2, 0.0022, 0.0009, good ? 0xffe39a : 0x8a7c60, 3); } } });
const EN = Array.from({ length: 7 }, (_, i) => i === 6 ? { a: 0, q: 0, y: 1.42, tl: 0.02 } : { a: i * 1.0472 + 0.3, q: 0.17 + (i % 2) * 0.05, y: 1.2 + (i % 2) * 0.12, tl: 0.42 + (i % 3) * 0.08 });
const stalkM = good => mk(good ? 'dStkG' : 'dStkT', (g, M, r) => { const c = good ? (x, y) => mixHex(0x7fa04a, 0xd8b452, clamp(y * 0.72, 0, 1)) : 0x867658, w = good ? 1 : 0.6, wb = k => good ? 0 : Math.sin(k * 7) * 0.03; tube(g, k => [wb(k), k * 1.42, 0], 12, 0.024 * w, 0.013 * w, c, 7); for (const y of [0.36, 0.78]) g.sph(0.027 * w, 8, 5, { at: [wb(y / 1.42), y, 0], s: [1, 0.55, 1], c });
  for (let i = 0; i < 6; i++) { const e = EN[i]; tube(g, k => [Math.cos(e.a) * e.q * k * k + wb((e.y - 0.3 + k * 0.3) / 1.42) * (1 - k), e.y - 0.34 + k * 0.34, Math.sin(e.a) * e.q * k * k], 6, 0.011 * w, 0.008 * w, c, 5); }
  for (let i = 0; i < (good ? 5 : 3); i++) { const a = i * 2.2, y0 = 0.2 + i * 0.17, L = good ? 0.62 : 0.34, W = good ? 0.026 : 0.014; g.surf((u, v) => { const k = v, w2 = W * Math.sin(Math.min(1, k * 3 + 0.25) * 1.57) * (1 - k * k), x = k * L * 0.62, y = y0 + Math.sin(k * 2.3) * L * 0.5 - (good ? 0 : k * k * 0.3), s = (u - 0.5) * 2 * w2; return [Math.cos(a) * x - Math.sin(a) * s, y - Math.abs(u - 0.5) * w2 * 0.8, Math.sin(a) * x + Math.cos(a) * s]; }, 2, 10, { c: good ? 0x9ab455 : 0x8a7a58, ds: true, j: 0.05, sw: 0.2 }); } });
const EB = [m4(), m4()], EPOS = [[], []];
/* an ear stands where its stem ends, whatever the wind does to the stalk */
function earSet(list, key, x, z, good, gr, full, t) { const h = hAt(x, z) - 0.04, w = good ? 1 : 1.8, bx = Math.sin(t * (0.8 * w)) * 0.028 * w, bz = (good ? 0 : 0.12) + Math.sin(t * 1.1 * w + 1) * 0.026 * w, S0 = 1.25, k = 0.04 + 0.96 * gr, B0 = m4trs(EB[good ? 0 : 1], x, h, z, 0, bx, bz, S0 * (0.5 + 0.5 * k), S0 * k, S0 * (0.5 + 0.5 * k)); list.push({ mesh: stalkM(good), m: B0, emis: good ? [0.08, 0.07, 0.02] : null });
  EN.forEach((e, i) => { const q = dk(full, i * 0.06, 0.55 + i * 0.06); if (q <= 0.01) return; const lx = Math.cos(e.a) * e.q, lz = Math.sin(e.a) * e.q, px = B0[0] * lx + B0[4] * e.y + B0[8] * lz + B0[12], py = B0[1] * lx + B0[5] * e.y + B0[9] * lz + B0[13], pz = B0[2] * lx + B0[6] * e.y + B0[10] * lz + B0[14], gone = good ? dk(DN.swallow, i * 0.08, i * 0.08 + 0.42) : 0; EPOS[good ? 0 : 1][i] = [px, py + 0.15, pz]; if (gone > 0.98) return;
    const lean = good ? e.tl : e.tl * 0.8 - 0.55 * Math.sin(clamp(DN.swallow, 0, 1) * Math.PI) * 0.6; list.push({ mesh: earM(good), m: mat(key + i, px, py, pz, Math.atan2(Math.cos(e.a), Math.sin(e.a)), lean + bx, bz * 0.5, S0 * q, S0 * q, S0 * q), gone, emis: good ? [0.12 + 0.4 * gone, 0.09 + 0.26 * gone, 0.02 + 0.08 * gone] : null }); if (gone > 0.01 && EPOS[1][i] && Math.random() < 0.6) stream([px, py + 0.14, pz], EPOS[1][i], 1, [0.08, 0.3, 0.08]); }); }
function earsDraw(list, t) { earSet(list, 'eg', EAR[0], EAR[1], true, DN.grow, DN.ripe, t); if (DN.lean > 0) earSet(list, 'et', EAR[0] + 0.78, EAR[1] + 0.12, false, DN.lean, dk(DN.lean, 0.45, 1), t); }
const eastWind = n => { const F = Gm().FX; for (let i = 0; i < n; i++) F.list.push({ x: EAR[0] + 3 + Math.random() * 4, y: hAt(EAR[0], EAR[1]) + 0.1 + Math.random() * 2.4, z: EAR[1] + (Math.random() - 0.5) * 7, vx: -5 - Math.random() * 4, vy: (Math.random() - 0.4) * 0.5, vz: (Math.random() - 0.5) * 0.8, life: 1.4, t: 0, size: 0.05 + Math.random() * 0.22, c: [0.86, 0.68, 0.46], g: 0, a: 0.4, drag: 0 }); };
function earVision(S, G) { const x = EAR[0], z = EAR[1], h = hAt(x, z); GG.UI.hint(null); dreamReset(); GG.DW.look('gold');
  dcine([
    { fn: () => { RT.dreamFx = 'ears'; DN.grow = 0; G.teleport(x - 3.0, z + 3.4, 2.4); kingUp(1); place('pharaoh', x + 3.4, z + 4.6, -2.5, { dy: 0.001, vis: true }); }, cam: [x - 2.4, h + 0.9, z + 3.3], cam2: [x - 1.9, h + 1.4, z + 2.8], look: [x, h + 0.7, z], look2: [x, h + 1.35, z], fov: 0.78, dur: 8, fadeIn: 0.8, music: 'j_dream', each: t => { DN.grow = dk(t, 0.4, 6.4); DN.ripe = 0.16 * dk(t, 5, 8); }, ...phT('다시 꿈에 보니 한 줄기에', 22, 'awe') },
    { cam: [x + 0.95, h + 1.95, z + 1.45], cam2: [x + 0.6, h + 1.9, z + 1.35], look: [x, h + 1.72, z], fov: 0.72, dur: 8.5, sfx: 'insight', each: t => { DN.grow = 1; DN.ripe = 0.16 + 0.84 * dk(t, 0, 7); if (Math.random() < 0.4) motes(x, h + 1.8, z, 1, [1, 0.88, 0.5], 0.9, { size: 0.035 }); }, ...phT('무성하고 충실한 일곱 이삭이 나오고', 22, 'awe') },
    { fn: () => { DN.ripe = 1; GG.DW.look('east', 5); }, cam: [x - 1.5, h + 1.35, z + 2.5], cam2: [x - 1.2, h + 1.55, z + 2.2], look: [x + 0.4, h + 1.35, z], fov: 0.76, dur: 8.5, sfx: 'wind', music: 'j_dread', each: t => { DN.lean = 0.02 + 0.98 * dk(t, 0.5, 7.5); eastWind(2); }, ...phT('그 후에 또 세약하고 동풍에 마른 일곱 이삭이 나더니', 23, 'fear') },
    { fn: () => { DN.lean = 1; }, cam: [x + 0.35, h + 1.95, z + 1.9], cam2: [x + 0.45, h + 1.9, z + 1.55], look: [x + 0.42, h + 1.68, z], fov: 0.74, dur: 9.5, sfx: 'wind', each: t => { DN.swallow = clamp((t - 0.7) / 7.8, 0, 1); eastWind(1); }, ...phT('그 세약한 이삭이 좋은 일곱 이삭을 삼키더라', 24, 'fear') },
    { fn: () => { DN.swallow = 1; }, cam: [x - 1.4, h + 1.0, z + 3.4], cam2: [x - 1.7, h + 1.2, z + 4.0], look: [x + 0.4, h + 1.3, z], fov: 0.82, dur: 6, sfx: 'wind', fadeOut: 1.2, each: () => eastWind(2) },
  ], () => { (S.q.seen = S.q.seen || {}).ears = 1; const out = () => { S.q.vision = 0; RT.dreamFx = null; RT.cows.length = 0; dreamReset(); document.body.classList.remove('dreamOn'); GG.DW.look('night'); const p = G.npc('pharaoh'); if (p) { (kingUp(0), place('pharaoh', p.d.x, p.d.z, 0, { sit: true })); p.forceVis = undefined; } G.teleport(SPOTS.court[0], SPOTS.court[1], Math.PI); G.P.airTop = G.P.y; S.time = GG.Game.clockTo(S, 10.5, 1); GG.Game.musicOverride = null; G.UI.hint(null); }; if (GG.DW.bloom) GG.DW.bloom(out, () => G.go('c4_answer'), { wake: true }); else fade(out, () => G.go('c4_answer')); });
}
