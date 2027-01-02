
// ------------------------------------------------------------------ props for this episode
const PI = Math.PI;
const WHITE = 0xeee6d2, SAND = 0xe4d2a9, LAPIS = 0x2c5aa0, OCHRE = 0xb3472e, TURQ = 0x2f8a77, GOLD = 0xd9a73a, MUD = 0xc49a6c, WOOD = 0x7a5a3a, LINEN = 0xf4efe2;
const band = (g, M, w, y, d, z) => { g.box(w, 0.22, 0.04, { m: M, at: [0, y, z], c: (x) => [LAPIS, OCHRE, TURQ, GOLD][Math.floor((x + w) * 1.4) % 4], j: 0 }); };
/* v18.35 pools you can stand in: the rim is a little step (EP.floor), the bed is the ground, the water comes up to the ankles; only people on a schedule are kept out by a collider */
G.WADE = []; G.wade = (W, x, z, w, d) => { G.WADE.push({ x, z, w, d, y: W.heightAt(x, z) }); for (const s of [1, -1]) { W.addCol({ x, z: z + s * (d / 2 + 0.2), w: w + 0.8, d: 0.4, h: 0.42, npcOnly: true }); W.addCol({ x: x + s * (w / 2 + 0.2), z, w: 0.4, d, h: 0.42, npcOnly: true }); } };
const ENVX = {
  egWall(g, M, r, len, h, col) { h = h || 3; const c = col || WHITE; g.box(len, h, 0.7, { m: M, at: [0, h / 2, 0], c, j: 0.02, b: -2.8 }); g.box(len + 0.1, 0.18, 0.86, { m: M, at: [0, h + 0.06, 0], c: 0xd8c8a8, j: 0.02 }); },
  mudWall(g, M, r, len, h) { h = h || 2.4; const n = Math.max(1, Math.round(len / 2)); for (let i = 0; i < n; i++) g.box(len / n + 0.02, h, 0.6, { m: M, at: [-len / 2 + (i + 0.5) * len / n, h / 2, 0], c: [0xc49a6c, 0xbc9264, 0xcaa274][i % 3], j: 0.03, b: -3 }); },
  tileFloor(g, M, r, w, d, a, b, t) { t = t || 1.5; const nx = Math.max(1, Math.round(w / t)), nz = Math.max(1, Math.round(d / t)), tw = w / nx, td = d / nz; for (let i = 0; i < nx; i++) for (let k = 0; k < nz; k++) g.box(tw - 0.026, 0.039, td - 0.026, { m: M, at: [-w / 2 + (i + 0.5) * tw, -0.0065, -d / 2 + (k + 0.5) * td], c: (i + k) % 2 ? (a || 0xe8dcc4) : (b || 0xcdbb98), j: 0.015 }); g.box(w, 0.03, d, { m: M, at: [0, -0.009, 0], c: 0x9a8a6a, j: 0 }); },
  pillarEg(g, M, r, h) { h = h || 4; g.cyl(0.42, 0.46, 0.22, 12, { m: M, at: [0, 0.11, 0], c: 0xcdbb98, j: 0 }); g.cyl(0.3, 0.34, h - 0.3, 12, { m: M, at: [0, (h - 0.3) / 2, 0], c: SAND, j: 0.02 }); g.cyl(0.46, 0.3, 0.5, 12, { m: M, at: [0, h - 0.45, 0], c: TURQ }); for (const y of [0.3, 0.5, 0.7]) g.cyl(0.33, 0.33, 0.14, 12, { m: M, at: [0, h * y, 0], c: y === 0.5 ? LAPIS : OCHRE, j: 0 }); },
  brickTower(g, M, r, w, d, h) { g.box(w, h, d, { m: M, at: [0, h / 2, 0], c: 0xd8c8a8, j: 0.03 }); g.box(w + 0.3, 0.4, d + 0.3, { m: M, at: [0, h + 0.2, 0], c: 0xc4b08a }); for (const s of [1, -1]) g.box(w + 0.02, 0.35, 0.02, { m: M, at: [0, h * 0.72, s * (d / 2 + 0.01)], c: 0x2c5aa0, j: 0 }); for (let i = 0; i < Math.floor(w / 0.7); i++) g.box(0.36, 0.3, d + 0.36, { m: M, at: [-w / 2 + 0.35 + i * 0.7, h + 0.55, 0], c: 0xc4b08a, j: 0 }); }, /* v18.55 */
  slab(g, M, r, w, d, y) { g.box(w, 0.32, d, { m: M, at: [0, y + 0.16, 0], c: 0xe6dcc4, j: 0.02 }); g.box(w, 0.03, d, { m: M, at: [0, y - 0.015, 0], c: 0x27477e, j: 0 }); for (let i = 0; i < 260; i++) g.box(0.13, 0.02, 0.13, { m: M, at: [(r() - 0.5) * w, y - 0.04, (r() - 0.5) * d], ry: 0.78, c: 0xf0d070, j: 0 }); g.box(w + 0.3, 0.14, d + 0.3, { m: M, at: [0, y + 0.36, 0], c: 0xc8a050, j: 0 }); },
  frieze(g, M, r, len, y) { y = y || 3; g.box(len, 0.5, 0.03, { m: M, at: [0, y, 0], c: 0xf0e6cc, j: 0 }); g.box(len, 0.07, 0.04, { m: M, at: [0, y + 0.25, 0], c: LAPIS, j: 0 }); g.box(len, 0.07, 0.04, { m: M, at: [0, y - 0.25, 0], c: OCHRE, j: 0 }); const n = Math.floor(len / 0.62); for (let i = 0; i < n; i++) { const x = -len / 2 + (i + 0.5) * len / n; g.cyl(0.015, 0.1, 0.22, 6, { m: M, at: [x, y + 0.02, 0.02], s: [1, 1, 0.2], c: [TURQ, GOLD, OCHRE][i % 3], j: 0 }); g.sph(0.045, 6, 4, { m: M, at: [x + len / n / 2, y, 0.02], s: [1, 1, 0.3], c: LAPIS, j: 0 }); } },
  plainRoof(g, M, r, w, d, y, c) { g.box(w, 0.2, d, { m: M, at: [0, y + 0.1, 0], c: c || 0xd8c8a4, j: 0.02 }); for (let i = 0; i < 7; i++) g.box(w - 0.3, 0.1, 0.14, { m: M, at: [0, y - 0.05, -d / 2 + (i + 0.5) * d / 7], c: 0x7a5a3a, j: 0.03 }); },
  lintel(g, M, r, w, y0, y1) { g.box(w + 0.1, y1 - y0, 0.72, { m: M, at: [0, (y0 + y1) / 2, 0], c: WHITE, j: 0.02 }); g.box(w + 0.1, 0.16, 0.76, { m: M, at: [0, y0 + 0.1, 0], c: OCHRE, j: 0 }); },
  prisonWall(g, M, r, len, h) { h = h || 3.4; g.box(len, 0.9, 0.72, { m: M, at: [0, 0.45, 0], c: 0xa89a84, j: 0.05, b: -3.2 }); g.box(len, h - 0.9, 0.6, { m: M, at: [0, 0.9 + (h - 0.9) / 2, 0], c: 0xe0d2b4, j: 0.02, b: -3 }); g.box(len + 0.04, 0.22, 0.64, { m: M, at: [0, h - 0.55, 0], c: 0x2c5a8a, j: 0 }); g.box(len + 0.04, 0.08, 0.65, { m: M, at: [0, h - 0.7, 0], c: OCHRE, j: 0 }); g.box(len + 0.1, 0.2, 0.84, { m: M, at: [0, h + 0.04, 0], c: 0xcdbb98, j: 0.02 }); const n = Math.floor(len / 1.4); for (let i = 0; i < n; i++) g.box(0.5, 0.26, 0.5, { m: M, at: [-len / 2 + (i + 0.5) * len / n, h + 0.26, 0], c: 0xd8c8a8, j: 0.03 }); },
  portico(g, M, r, w, d, h, n, gap, colR) { // flat roof on painted papyrus columns + back wall: the open front hall of a great house
    h = h || 4; n = n || 6; if (gap) { /* v18.35 the hall of Potiphar's house goes on through the back wall */ const lw = gap[0] + w / 2, rw = w / 2 - gap[1]; g.box(lw, h, 0.6, { m: M, at: [-w / 2 + lw / 2, h / 2, -d / 2], c: WHITE, j: 0.02 }); g.box(rw, h, 0.6, { m: M, at: [w / 2 - rw / 2, h / 2, -d / 2], c: WHITE, j: 0.02 }); } else { g.box(w, h, 0.6, { m: M, at: [0, h / 2, -d / 2], c: WHITE, j: 0.02 }); band(g, M, w, h - 0.6, 0, -d / 2 + 0.31); }
    for (const s of [1, -1]) g.box(0.6, h, d, { m: M, at: [s * (w / 2 - 0.3), h / 2, 0], c: WHITE, j: 0.02 });
    for (let i = 0; i < n; i++) { const x = colR ? colR[0] + i * (colR[1] - colR[0]) / (n - 1) : -w / 2 + 1.2 + i * (w - 2.4) / (n - 1); g.cyl(0.3, 0.34, h - 0.3, 10, { m: M, at: [x, (h - 0.3) / 2, d / 2 - 0.5], c: SAND, j: 0.02 }); g.cyl(0.46, 0.3, 0.5, 10, { m: M, at: [x, h - 0.45, d / 2 - 0.5], c: TURQ }); g.cyl(0.32, 0.32, 0.16, 10, { m: M, at: [x, h * 0.7, d / 2 - 0.5], c: OCHRE }); }
    g.box(w + 0.6, 0.35, d + 0.4, { m: M, at: [0, h + 0.1, 0], c: 0xe6dcc4, j: 0.02 }); band(g, M, w + 0.6, h + 0.1, 0, d / 2 + 0.21);
    g.box(w - 1.4, 0.06, d - 1.4, { m: M, at: [0, colR ? -.034 : -.02, -0.2], c: (x, y, z) => (Math.floor(x * 0.8) + Math.floor(z * 0.8)) % 2 ? 0xd8c8a4 : 0xcab890, j: 0 }); },
  pavilion(g, M, r, w, d, h, col) { h = h || 2.6; for (const [x, z] of [[-w / 2, -d / 2], [w / 2, -d / 2], [-w / 2, d / 2], [w / 2, d / 2], [0, d / 2], [0, -d / 2]]) g.cyl(0.12, 0.14, h, 6, { m: M, at: [x, h / 2, z], c: WOOD });
    g.box(w + 0.6, 0.18, d + 0.6, { m: M, at: [0, h + 0.05, 0], c: col || 0xc8b48a, j: 0.04 }); for (let i = 0; i < 7; i++) g.cyl(0.05, 0.05, d + 0.8, 4, { m: M, at: [-w / 2 + i * w / 6, h + 0.18, 0], rx: PI / 2, c: 0x9a7a4a }); },
  /* v48 the oven with an open mouth: bread is slapped on its inner wall (the same shape as in js/labor.js, which lights and fills it) */
  tannur(g, M) { g.lathe([[0.37, 0], [0.395, 0.05], [0.395, 0.32], [0.37, 0.56], [0.34, 0.67], [0.335, 0.705], [0.31, 0.715], [0.286, 0.70]], 28, { m: M, c: 0xb07a52, j: 0.03 }); g.lathe([[0.286, 0.70], [0.284, 0.66], [0.296, 0.54], [0.31, 0.34], [0.305, 0.12], [0, 0.08]], 28, { m: M, c: 0x5a3626, j: 0.05 }); for (let i = 0; i < 9; i++) g.sph(0.05, 6, 4, { m: M, at: [Math.cos(i * 2.4) * 0.06 * Math.sqrt(i), 0.11, Math.sin(i * 2.4) * 0.06 * Math.sqrt(i)], c: i % 3 ? 0xd8602a : 0xff9a4a, j: 0.2 }); },
  oven(g, M) { g.lathe([[0.75, 0], [0.8, 0.4], [0.62, 0.9], [0.28, 1.15], [0.2, 1.2]], 12, { m: M, c: 0xb07448, j: 0.04 }); g.box(0.45, 0.4, 0.1, { m: M, at: [0, 0.35, 0.74], c: 0x2a1810, j: 0 }); g.sph(0.12, 6, 4, { m: M, at: [0, 0.3, 0.8], c: 0xff8a3a, j: 0.1 }); },
  quern(g, M) { g.box(1.0, 0.25, 0.55, { m: M, at: [0, 0.13, 0], c: 0x8a8278, j: 0.06, flat: true }); g.box(0.5, 0.14, 0.32, { m: M, at: [0.05, 0.32, 0], c: 0x9a9288, j: 0.06 }); g.sph(0.18, 6, 4, { m: M, at: [0.62, 0.12, 0.1], s: [1, 0.4, 1], c: 0xe8d8a0 }); },
  jars(g, M, r, n) { n = n || 4; for (let i = 0; i < n; i++) g.lathe([[0.06, 0], [0.24, 0.18], [0.27, 0.5], [0.16, 0.85], [0.1, 0.95], [0.13, 1.02]], 10, { m: M, at: [(i - (n - 1) / 2) * 0.62, 0, (i % 2) * 0.2], c: [0xc8865a, 0xb5673a, 0xd09868][i % 3] }); },
  shelves(g, M, r, kind) { g.box(2.4, 1.9, 0.5, { m: M, at: [0, 0.95, -0.15], c: 0x8a6a48, j: 0.03 }); for (const y of [0.55, 1.2]) g.box(2.5, 0.06, 0.62, { m: M, at: [0, y, 0.05], c: 0x6a4a30 });
    const col = { wine: 0x8a3a3a, oil: 0xd8b860, grain: 0xe2cfa0, figs: 0x6a4a6a }[kind] || 0xb5673a;
    for (let k = 0; k < 2; k++) for (let i = 0; i < 4; i++) { const y = 0.6 + k * 0.65; if (kind === 'grain') g.lathe([[0.12, 0], [0.2, 0.12], [0.19, 0.35], [0.09, 0.48], [0.12, 0.52]], 8, { m: M, at: [-0.9 + i * 0.6, y, 0.08], c: col }); else if (kind === 'figs') { g.cyl(0.22, 0.17, 0.2, 8, { m: M, at: [-0.9 + i * 0.6, y + 0.1, 0.08], c: 0xa57a3c }); g.sph(0.15, 6, 4, { m: M, at: [-0.9 + i * 0.6, y + 0.22, 0.08], s: [1, 0.5, 1], c: col }); }
      else g.lathe([[0.04, 0], [0.13, 0.1], [0.15, 0.3], [0.08, 0.48], [0.07, 0.56]], 8, { m: M, at: [-0.9 + i * 0.6, y, 0.08], c: kind === 'oil' ? 0xc8a050 : 0xb5673a }); } },
  room(g, M, r, w, d, h, doorW) { // walled storeroom open at the front door, flat roof
    h = h || 3; doorW = doorW || 1.6; g.box(w, h, 0.5, { m: M, at: [0, h / 2, -d / 2], c: WHITE, j: 0.02 }); for (const s of [1, -1]) g.box(0.5, h, d, { m: M, at: [s * w / 2, h / 2, 0], c: WHITE, j: 0.02 });
    const side = (w - doorW) / 2; for (const s of [1, -1]) g.box(side, h, 0.5, { m: M, at: [s * (doorW / 2 + side / 2), h / 2, d / 2], c: WHITE, j: 0.02 }); g.box(doorW, 0.6, 0.5, { m: M, at: [0, h - 0.3, d / 2], c: WHITE });
    g.box(w + 0.4, 0.22, d + 0.4, { m: M, at: [0, h + 0.05, 0], c: 0xe0d4b8, j: 0.02 }); band(g, M, w, h - 0.45, 0, d / 2 + 0.26); },
  /* v18.35 the rear wing of Potiphar's house: the hall runs on to a wall with one door; behind it the master's bedroom */
  potRear(g, M, r) { const h = 4.2; g.box(0.6, h, 10.6, { m: M, at: [-6.35, h / 2, 0], c: WHITE, j: 0.02 }); g.box(0.6, h, 10.6, { m: M, at: [6.35, h / 2, 0], c: WHITE, j: 0.02 }); g.box(13.3, h, 0.6, { m: M, at: [0, h / 2, -5.15], c: WHITE, j: 0.02 });
    g.box(5.15, h, 0.5, { m: M, at: [-3.45, h / 2, 0.5], c: WHITE, j: 0.02 }); g.box(5.1, h, 0.5, { m: M, at: [3.5, h / 2, 0.5], c: WHITE, j: 0.02 }); g.box(1.95, h - 2.5, 0.5, { m: M, at: [0.05, 2.5 + (h - 2.5) / 2, 0.5], c: WHITE, j: 0.02 });
    for (const s of [-1, 1]) g.box(0.2, 2.5, 0.62, { m: M, at: [0.05 + s * 1.02, 1.25, 0.5], c: OCHRE }); g.box(2.3, 0.22, 0.64, { m: M, at: [0.05, 2.6, 0.5], c: TURQ }); band(g, M, 12, h - 0.6, 0, 0.77);
    g.box(13.9, 0.35, 11, { m: M, at: [0, h + 0.1, 0], c: 0xe6dcc4, j: 0.02 });
    g.box(12.1, 0.06, 4.3, { m: M, at: [0, -.034, 2.8], c: (x, y, z) => (Math.floor(x * 0.8) + Math.floor(z * 0.8)) % 2 ? 0xd8c8a4 : 0xcab890, j: 0 }); g.box(12.1, 0.06, 5.2, { m: M, at: [0, -.034, -2.3], c: 0xb8a282, j: 0.01 }); },
  bedBig(g, M) { g.box(2.5, 0.34, 2.1, { m: M, at: [0, 0.3, 0], c: 0x7a5232 }); g.box(2.4, 0.16, 2.0, { m: M, at: [0, 0.54, 0], c: LINEN, j: 0.01 }); for (const s of [-1, 1]) g.box(1.0, 0.14, 0.5, { m: M, at: [s * 0.58, 0.68, -0.68], c: 0xf0e8d8 }); g.box(2.42, 0.06, 1.1, { m: M, at: [0, 0.64, 0.42], c: LAPIS });
    g.box(2.7, 1.3, 0.1, { m: M, at: [0, 0.75, -1.08], c: 0x6a4428 }); g.box(2.3, 0.3, 0.04, { m: M, at: [0, 1.2, -1.02], c: GOLD }); for (const [x, z] of [[-1.2, -1], [1.2, -1], [-1.2, 1], [1.2, 1]]) { g.cyl(0.05, 0.07, 2.3, 8, { m: M, at: [x, 1.15, z], c: GOLD }); g.box(0.16, 0.2, 0.16, { m: M, at: [x, 0.08, z], c: 0x4a3020 }); }
    g.box(2.6, 0.06, 2.2, { m: M, at: [0, 2.3, 0], c: 0xe8dfca }); for (const s of [-1, 1]) g.box(0.03, 1.5, 2.1, { m: M, at: [s * 1.24, 1.55, 0], c: 0xefe7d6 }); },
  dutyBoard(g, M) { for (const s of [-1, 1]) g.cyl(0.05, 0.06, 1.7, 6, { m: M, at: [s * 0.62, 0.85, 0], c: 0x6a4a30 }); g.box(1.4, 0.95, 0.06, { m: M, at: [0, 1.15, 0.02], c: 0x8a6440 }); g.box(1.5, 0.08, 0.1, { m: M, at: [0, 1.66, 0.02], c: 0x5a3e28 }); g.box(1.5, 0.06, 0.16, { m: M, at: [0, 0.66, 0.06], c: 0x5a3e28 });
    for (let i = 0; i < 5; i++) { g.box(0.2, 0.26, 0.03, { m: M, at: [-0.48 + i * 0.24, 1.32, 0.06], c: 0xd8c49a }); g.box(0.12, 0.02, 0.01, { m: M, at: [-0.48 + i * 0.24, 1.36, 0.08], c: 0x4a3a2a }); g.box(0.1, 0.02, 0.01, { m: M, at: [-0.48 + i * 0.24, 1.29, 0.08], c: 0x4a3a2a }); g.box(0.16, 0.1, 0.03, { m: M, at: [-0.48 + i * 0.24, 0.96, 0.06], c: [LAPIS, OCHRE, TURQ, GOLD, 0x7a3a6a][i] }); }
    g.box(0.5, 0.06, 0.24, { m: M, at: [0.3, 0.72, 0.1], c: 0xc8b890 }); g.cyl(0.05, 0.06, 0.1, 8, { m: M, at: [-0.4, 0.74, 0.1], c: 0x2a2018 }); },
  pool(g, M, r, w, d) { /* v18.24 a sunken basin of real water: a stone rim, a tiled bed below, and the water surface (drawn by the water shader, GG.POOLS) between */
    const RIM = 0.42, LV = 0.36; for (const s of [1, -1]) { g.box(w + 0.8, RIM, 0.4, { m: M, at: [0, RIM / 2, s * (d / 2 + 0.2)], c: 0xd8c8a4, j: 0.02 }); g.box(0.4, RIM, d, { m: M, at: [s * (w / 2 + 0.2), RIM / 2, 0], c: 0xd8c8a4, j: 0.02 }); }
    g.box(w, 0.05, d, { m: M, at: [0, 0.025, 0], c: 0x3f8a8e, j: 0 }); for (let i = 1; i < Math.floor(w); i++) g.box(0.03, 0.006, d, { m: M, at: [-w / 2 + i, 0.052, 0], c: 0x7ab8b4 });
    for (let i = 0; i < 9; i++) { const x = (r() - 0.5) * (w - 0.8), z = (r() - 0.5) * (d - 0.8); g.cyl(0.28, 0.28, 0.015, 8, { m: M, at: [x, LV + 0.012, z], c: 0x4a8a4a, j: 0.1 }); if (i % 3 === 0) g.sph(0.09, 6, 4, { m: M, at: [x + 0.1, LV + 0.08, z], c: [0xf0e0f0, 0x8aa0e0, 0xf0f0f8][i % 3] }); }
    const P4 = (x, z) => [M[0] * x + M[8] * z + M[4] * LV + M[12], M[1] * x + M[9] * z + M[5] * LV + M[13], M[2] * x + M[10] * z + M[6] * LV + M[14]];
    (GG.POOLS = GG.POOLS || []).push([P4(-w / 2, -d / 2), P4(w / 2, -d / 2), P4(w / 2, d / 2), P4(-w / 2, d / 2)]); },
  /* v49 an irrigation ditch: water between two trodden banks, reeds, and the soft mud beside it (the 'canal' had been bare ground) */
  ditch(g, M, r, w, d) { const LV = 0.13; g.box(w + 1, 0.04, d + 0.5, { m: M, at: [0, 0.02, 0], c: 0x4a3a28, j: 0.03 });
    for (const s of [1, -1]) for (let i = 0; i <= w * 1.1; i++) g.sph(0.62, 10, 7, { m: M, at: [-w / 2 + i / 1.1, 0.02, s * (d / 2 + 0.42 + r() * 0.08)], s: [1.5, 0.42 + r() * 0.08, 0.95], ry: r() * 0.4, c: [0x8a6a44, 0x7c5e3c, 0x94744c][i % 3], j: 0.04 });
    for (const s of [1, -1]) g.sph(0.7, 10, 7, { m: M, at: [s * (w / 2 + 0.4), 0.02, 0], s: [0.9, 0.42, d * 0.95], c: 0x7c5e3c, j: 0.04 });
    for (let i = 0; i < 26; i++) { const s = r() < 0.8 ? 1 : -1, x = (r() - 0.5) * w; if (s < 0 && Math.abs(x) < 2.6) continue; const h = 0.8 + r() * 0.8, z = s * (d / 2 - 0.05 + r() * 0.2), a = (r() - 0.5) * 0.3; g.cyl(0.012, 0.022, h, 5, { m: M, at: [x, h / 2 + 0.1, z], rz: a, c: [0x6a8a3e, 0x7f9a4a, 0x587a36][i % 3] }); if (i % 3 === 0) g.sph(0.05, 6, 5, { m: M, at: [x - Math.sin(a) * h / 2, h + 0.12, z], s: [0.7, 2.4, 0.7], c: 0x9a7a4a }); }
    for (const [x, z, a, b2, c] of [[0, -d / 2 - 1.75, 2.0, 1.25, 0x4e3824], [0.2, -d / 2 - 1.8, 1.45, 0.86, 0x402d1c], [-2.1, -d / 2 - 1.5, 0.8, 0.5, 0x4e3824]]) g.sph(1, 18, 6, { m: M, at: [x, 0.0, z], s: [a, c === 0x402d1c ? 0.062 : 0.05, b2], c, j: 0.05 });
    const P4 = (x, z) => [M[0] * x + M[8] * z + M[4] * LV + M[12], M[1] * x + M[9] * z + M[5] * LV + M[13], M[2] * x + M[10] * z + M[6] * LV + M[14]];
    (GG.POOLS = GG.POOLS || []).push([P4(-w / 2 - 0.3, -d / 2 - 0.2), P4(w / 2 + 0.3, -d / 2 - 0.2), P4(w / 2 + 0.3, d / 2 + 0.2), P4(-w / 2 - 0.3, d / 2 + 0.2)]); },
  cellRow(g, M, r, n, w, d, h, doorCell) { // prison cells: back wall, side walls, roof, iron/wood bars in front (v18.35 doorCell: that cell has a barred door, drawn apart)
    h = h || 2.8; const W2 = n * w; g.box(W2, h, 0.5, { m: M, at: [0, h / 2, -d / 2], c: 0xb8a888, j: 0.03 }); g.box(W2 + 0.5, 0.25, d + 0.3, { m: M, at: [0, h + 0.05, 0], c: 0xa89878, j: 0.03 });
    for (let i = 0; i <= n; i++) g.box(0.4, h, d, { m: M, at: [-W2 / 2 + i * w, h / 2, 0], c: 0xb0a080, j: 0.03 });
    for (let i = 0; i < n; i++) for (let k = 0; k < 9; k++) { if ((doorCell === 'all' || i === doorCell) && k >= 2 && k <= 5) continue; g.cyl(0.035, 0.035, h - 0.2, 4, { m: M, at: [-W2 / 2 + i * w + 0.5 + k * (w - 1) / 8, (h - 0.2) / 2, d / 2 - 0.1], c: 0x4a3a2a, j: 0 }); }
    if (doorCell === 'all') for (let i = 0; i < n; i++) { const x0 = -W2 / 2 + (i + 0.5) * w; for (const [x, l] of [[-2.02, 1.06], [1.76, 1.58]]) g.box(l, 0.12, 0.12, { m: M, at: [x0 + x, 1.9, d / 2 - 0.1], c: 0x4a3a2a, j: 0 }); for (const x of [-1.5, 0.94]) g.box(0.11, h - 0.15, 0.13, { m: M, at: [x0 + x, (h - 0.15) / 2, d / 2 - 0.1], c: 0x54402c, j: 0 }); } /* v59 every cell has a door of its own, hung on two posts */
    else for (let i = 0; i < n; i++) if (i !== doorCell) g.box(w - 0.4, 0.12, 0.12, { m: M, at: [-W2 / 2 + (i + 0.5) * w, 1.9, d / 2 - 0.1], c: 0x4a3a2a }); },
  straw(g,M,r){ GG.CampProps.straw(g,M,r); },
  dais(g, M, r, w, d, h) { g.box(w, h, d, { m: M, at: [0, h / 2, 0], c: SAND, j: 0.02 }); for (let i = 0; i < 3; i++) g.box(w * 0.5, h / 3, 0.4, { m: M, at: [0, h / 6 + i * h / 3 - 0.02, d / 2 + 0.6 - i * 0.4], c: 0xd8c49a }); band(g, M, w, h - 0.2, 0, d / 2 + 0.02); },
  throne(g, M) { g.box(1.2, 0.42, 0.74, { m: M, at: [0, 0.21, -0.13], c: GOLD }); g.box(1.2, 1.5, 0.15, { m: M, at: [0, 1.0, -0.45], c: GOLD }); for (const s of [1, -1]) g.box(0.12, 0.45, 0.9, { m: M, at: [s * 0.55, 0.7, 0], c: LAPIS });
    for (const [x, z] of [[-1.5, -1.2], [1.5, -1.2], [-1.5, 1.4], [1.5, 1.4]]) g.cyl(0.08, 0.08, 3.6, 6, { m: M, at: [x, 1.8, z], c: GOLD }); g.box(3.4, 0.12, 2.9, { m: M, at: [0, 3.6, 0.1], c: (x) => Math.floor((x + 2) * 3) % 2 ? LAPIS : WHITE }); },
  brazier(g, M) { g.cyl(0.05, 0.08, 1.1, 6, { m: M, at: [0, 0.55, 0], c: 0x6a5a3a }); g.lathe([[0.1, 1.05], [0.42, 1.25], [0.46, 1.4]], 10, { m: M, c: 0xb08a4a }); g.sph(0.28, 6, 4, { m: M, at: [0, 1.38, 0], s: [1, 0.5, 1], c: 0xff9a3a, j: 0.15 }); },
  logX(g, M) { g.cyl(0.34, 0.4, 7.5, 9, { m: M, at: [0, 0.38, 0], rz: PI / 2, c: 0x6a4a30, j: 0.06 }); for (let i = 0; i < 4; i++) g.cyl(0.07, 0.1, 1.1, 5, { m: M, at: [-2.6 + i * 1.8, 0.75, 0.15], rz: 0.6 - i * 0.3, rx: 0.4, c: 0x5a3a24 }); g.sph(0.45, 7, 5, { m: M, at: [3.8, 0.4, 0], s: [0.6, 1, 1], c: 0x8a6a48, flat: true }); },
  pitWell(g, M, r) { // the cistern: stone-lined walls (seen from inside) and a ring of rim stones
    const R0 = PIT.wall, H = PIT.depth + 0.06, n = 22;
    for (let k = 0; k < Math.ceil(H / 0.42); k++) for (let i = 0; i < n; i++) { const a = (i + (k % 2) * 0.5) / n * PI * 2, y = 0.2 + k * 0.42; g.box(0.72, 0.44, 0.4, { m: M, at: [Math.cos(a) * (R0 + 0.2), y, Math.sin(a) * (R0 + 0.2)], ry: -a + PI / 2, c: [0x9a8a72, 0x8a7a64, 0xa89880, 0x7a6c58][(i + k) % 4], j: 0.08, flat: true }); }
    g.cyl(R0 + 0.1, R0 + 0.1, 0.05, 16, { m: M, at: [0, 0.02, 0], c: 0x6a5a48, j: 0.1 });
    g.lathe([[R0 + 4.6, PIT.depth - 0.12], [R0 + 3.6, PIT.depth - 0.03], [R0 + 2.4, PIT.depth - 0.0], [R0 + 1.3, PIT.depth + 0.01], [R0 + 0.3, PIT.depth + 0.03]], 48, { m: M, c: 0x9a8668, j: 0.05 });
    g.lathe([[R0 + 0.48, -0.1], [R0 + 0.5, PIT.depth * 0.5], [R0 + 0.48, PIT.depth + 0.02]], 32, { m: M, c: 0x7e6a50, j: 0.06 }); // v13: packed earth behind the stones — nothing of the shaft shows from outside // v12: one smooth collar of trodden earth, flush with the field, over the coarse terrain slope
    for (let i = 0; i < 13; i++) { const a = (i + r() * 0.5) / 13 * PI * 2, rr = R0 + 0.55 + r() * 0.35; g.sph(0.28 + r() * 0.2, 6, 4, { m: M, at: [Math.cos(a) * rr, PIT.depth + 0.04, Math.sin(a) * rr], ry: r() * 6, s: [1.2 + r() * 0.5, 0.35 + r() * 0.2, 0.9 + r() * 0.3], c: [0xa89880, 0x9a8a72, 0xb8a890][i % 3], flat: true, j: 0.08 }); }
    for (let i = 0; i < 5; i++) { const q = 0.13 + r() * 0.12, a = 1.1 + i * 0.42 + r() * 0.2, d = 1.85 + r() * 0.2; g.sph(q, 6, 5, { m: M, at: [Math.cos(a) * d, 0.06, Math.sin(a) * d], s: [1.2, 0.7, 1], c: 0x8a7a64, flat: true }); } }, /* v51 the fallen stones lie by the wall: they stood between the camera and the boy */
  cistern(g, M, r) { g.cyl(1.5, 1.7, 0.4, 12, { m: M, at: [0, 0.18, 0], c: 0xa89880, flat: true, j: 0.08 }); g.cyl(1.1, 1.1, 0.05, 12, { m: M, at: [0, 0.38, 0], c: 0x1a1612, j: 0 }); },
  fort(g, M) { g.box(5, 7, 5, { m: M, at: [0, 3.5, 0], c: MUD, j: 0.03, taper: 0.92 }); for (let i = 0; i < 4; i++) for (const s of [1, -1]) { g.box(0.8, 0.7, 0.8, { m: M, at: [-1.8 + i * 1.2, 7.2, s * 2.1], c: 0xb48a5c }); g.box(0.8, 0.7, 0.8, { m: M, at: [s * 2.1, 7.2, -1.8 + i * 1.2], c: 0xb48a5c }); } g.box(1.2, 2, 0.1, { m: M, at: [0, 1, 2.52], c: 0x3a2618 }); },
  felucca(g, M, r, afloat) { if(!afloat)GG.ReedBoats.fixed(g,M); },
  bales(g,M,r,burnt){ GG.CampProps.bales(g,M,r,burnt); },
  sheafField(g,M,r,n){
    for(let i=0;i<(n||10);i++){
      const x=(r()-.5)*9,z=(r()-.5)*6;
      GG.CampProps.smallSheaf(g,GG.m4mul(GG.m4(),M,GG.m4trs(GG.m4(),x,0,z,i*.336,0,0,1,1,1)),GG.rng(711+i));
    }
  },
  ledgerDesk(g,M){ ENVX.tableEg(g,M); tableScroll(g,M); },
  tableEg(g, M) { g.box(1.8, 0.08, 0.8, { m: M, at: [0, 0.8, 0], c: 0x8a6440 }); for (const [x, z] of [[-0.8, -0.3], [0.8, -0.3], [-0.8, 0.3], [0.8, 0.3]]) g.cyl(0.04, 0.04, 0.8, 5, { m: M, at: [x, 0.4, z], c: 0x6a4a30 }); },
  couch(g, M) { g.box(2.0, 0.45, 0.8, { m: M, at: [0, 0.32, 0], c: 0x8a6440 }); g.box(2.0, 0.12, 0.8, { m: M, at: [0, 0.6, 0], c: LINEN }); g.box(0.2, 0.5, 0.8, { m: M, at: [-0.95, 0.75, 0], c: 0x8a6440 }); },
  seatEg(g, M) { g.box(0.6, 0.45, 0.55, { m: M, at: [0, 0.22, 0], c: 0x8a6440 }); g.box(0.6, 0.5, 0.08, { m: M, at: [0, 0.65, -0.24], c: 0x8a6440 }); },
  palmRow(g, M, r, n) { for (let i = 0; i < n; i++) G.env.datePalm(g, m4mul(m4(), M, m4trs(m4(), i * 4, 0, (r() - 0.5) * 0.6, r() * 6)), r); },
  hieroWall(g, M, r, len, h) { ENVX.egWall(g, M, r, len, h, SAND); for (let i = 0; i < Math.floor(len / 0.9); i++) for (let k = 0; k < 3; k++) if (r() < 0.75) g.box(0.32, 0.36, 0.04, { m: M, at: [-len / 2 + 0.6 + i * 0.9, h * 0.35 + k * 0.55, 0.37], c: [LAPIS, OCHRE, 0x2a2018, TURQ][Math.floor(r() * 4)], j: 0 }); },
  gatePosts(g, M, r, w) { for (const s of [1, -1]) g.box(1.2, 4, 1.4, { m: M, at: [s * (w / 2 + 0.6), 2, 0], c: WHITE, j: 0.02, taper: 0.9 }); g.box(w + 2.6, 0.7, 1.6, { m: M, at: [0, 4.1, 0], c: 0xe6dcc4 }); band(g, M, w + 2.6, 4.0, 0, 0.82); },
  crops(g, M, r, w, d, ripe) { for (let i = 0; i < Math.round(w / 1.1); i++) { const x = -w / 2 + (i + 0.5) * w / Math.round(w / 1.1); g.box(0.7, 0.08, d, { m: M, at: [x, 0.03, 0], c: 0x4a3a2a, j: 0.03 });
      for (let k = 0; k < Math.round(d / 0.5); k++) { const z = -d / 2 + (k + 0.5) * 0.5, h = 0.5 + r() * 0.3; g.cyl(0.02, 0.05, h, 3, { m: M, at: [x + (r() - 0.5) * 0.3, h / 2, z], c: ripe ? [0xd8b850, 0xe0c060][k % 2] : [0x6aa048, 0x7ab050][k % 2], sw: 0.6 }); } } },
  loomX(g, M) { g.cyl(0.07, 0.08, 2.2, 6, { m: M, at: [-0.9, 1.1, 0], c: WOOD }); g.cyl(0.07, 0.08, 2.2, 6, { m: M, at: [0.9, 1.1, 0], c: WOOD }); g.cyl(0.06, 0.06, 2, 6, { m: M, at: [0, 2.1, 0], rz: PI / 2, c: WOOD });
    g.box(1.6, 1.6, 0.03, { m: M, at: [0, 1.2, 0], c: (x, y) => (Math.floor((y + 2) * 8) % 2 ? LINEN : 0xe0d8c4) }); },
  dovecote(g, M) { g.lathe([[1.1, 0], [1.0, 2.2], [0.6, 3.4], [0.2, 3.9]], 10, { m: M, c: MUD, j: 0.04 }); for (let i = 0; i < 8; i++) { const a = i / 8 * PI * 2; g.box(0.12, 0.12, 0.05, { m: M, at: [Math.cos(a) * 0.9, 2.6, Math.sin(a) * 0.9], ry: -a, c: 0x2a1810, j: 0 }); } },
};
function tentHeb(g, M, r, col) { G.env.tent(g, M, r, col); }

// ------------------------------------------------------------------ BUILD
const campAnimals=[
  [SPOTS.caravanNight[0]-4,SPOTS.caravanNight[1]+2,.8,OCHRE],
  [SPOTS.caravanNight[0]+5,SPOTS.caravanNight[1]+3,-1.2,LAPIS],
  [10,118,2.4,TURQ],[13,114,2,OCHRE]
].map(([x,z,face,saddle],i)=>({x,z,face,extra:{saddle},sp:'camel',seed:1.27+i*2.63}));
/* v59 the south village's field channel (e_plenty.js, Genesis 41:46): from a head basin under a shaduf on the river bank to the village field. [x of the head, x of the far end, z] */
const CHAN5 = [-99.5, -117.5, 112.6];
ENVX.runnel = function (g, M, r, w, d) { g.box(w + 0.1, 0.05, d + 0.5, { m: M, at: [0, 0.025, 0], c: 0x5a4632, j: 0.03 });
  for (const s of [1, -1]) for (let i = 0; i < 2; i++) g.sph(0.5, 8, 5, { m: M, at: [-w / 2 + (i + 0.5) * w / 2 + (r() - 0.5) * 0.2, 0.02, s * (d / 2 + 0.34 + r() * 0.06)], s: [1.25, 0.5 + r() * 0.1, 0.8], ry: r() * 0.4, c: [0x8a6a44, 0x7c5e3c, 0x94744c][(i + (s > 0 ? 1 : 0)) % 3], j: 0.04 }); };
function build(W, Game) {
  const r = rng(91); W.nodes = []; let nid = 0;
  const node = (type, x, z, s) => { if (waterDist(x, z) < 4 && type !== 'reeds') return; const id = 'n' + (nid++), ry = r() * 6, sc = s || (0.85 + r() * 0.3); if (type === 'reeds' && roadD(x, z) < 4.5) return; /* v18.42 no reeds on the ferry roads (the same random numbers and ids are used up, so nothing else moves) */ W.nodes.push({ id, type, x, y: W.heightAt(x, z), z, ry, s: sc }); };
  // roofed buildings you can walk into register their roof, so the camera knows to stay under the ceiling inside them
  const CANOPY = { oak: [3.6, 11.5, 6], olive: [1.8, 6, 3.5], fig: [1.6, 5.2, 3.6], acacia: [3, 6.2, 4.5], tamarisk: [2, 7, 3.2], datePalm: [8, 12.5, 3.5], palm: [8, 13, 3.5] };
  W.canopies = [];
  const ROOFED = { portico: a => [a[0], a[1], a[2] || 4], room: a => [a[0], a[1], a[2] || 3], cellRow: a => [a[0] * a[1], a[2], a[3] || 2.8], pavilion: a => [a[0], a[1], a[2] || 2.6] };
  const CLEAR = [[-91, -69, 10], [78, 57, 5.5], [11.4, -127.2, 5]]; /* v18.52 the north Nile landing (the Byblos · Caphtor · Kush boats): open ground, no scattered trees or rocks */
  /* v18.66 nothing grows or lies on a road: a tree, bush or boulder that would stand on one is moved to the nearest spot beside it (trunks 3.2 m from the middle, the rest 2.4 m) */
  const offRoad = (fn, x, z) => { const clear = CANOPY[fn] ? 3.2 : 2.4; if (roadD(x, z) >= clear) return [x, z]; for (let r = 0.6; r <= 7; r += 0.6) for (let k = 0; k < 16; k++) { const a = k / 16 * Math.PI * 2, nx = x + Math.cos(a) * r, nz = z + Math.sin(a) * r; if (roadD(nx, nz) >= clear) return [nx, nz]; } return null; };
  GG.PROPLOG = []; W._defer = []; /* v18.85 nature that could land in a house is put down last (world.js finishStatics), once every building has its walls */ /* v18.72 every prop the story map puts down: [name, x, z] (for checking that a quest's 「대야」 really has a basin) */
  /* the three steps before a dais are walked (js/world.js addStair; the same numbers as dais() above) */
  const daisSteps = (x, z, w, d, h) => { try { W.addStair && W.addStair({ x, z, y: W.heightAt(x, z), u0: -w / 4, u1: w / 4, va: d / 2 - 0.4, vb: d / 2 + 1.08, v0: d / 2 + 0.8, y0: 0, v1: d / 2 - 0.4, y1: h, n: 3, npc: true }); } catch (e) { } };
  const P = (fn, x, z, o) => { if (fn === 'lampStand' || fn === 'oilLamp' || fn === 'brazier') try { (W._lamps = W._lamps || []).push([fn === 'oilLamp' ? x + 0.14 * Math.cos((o && o.ry) || 0) : x, (o && o.y !== undefined ? o.y : W.heightAt(x, z) + ((o && o.dy) || 0)) + (fn === 'lampStand' ? 1.72 : fn === 'brazier' ? 1.3 : 0.16), fn === 'oilLamp' ? z - 0.14 * Math.sin((o && o.ry) || 0) : z, fn === 'brazier' ? 8 : fn === 'lampStand' ? 6.5 : 4.2, fn === 'brazier' ? 0 : 1, undefined, undefined, fn === 'oilLamp' ? -0.085 : undefined /* (v66 where its flame stands on the spout) */]); } catch (e) { } /* v64 every lamp stand, oil lamp and brazier really gives light (firelight.js reads W._lamps) */ if (W._defer && typeof fn === 'string' && ((o && o._tile && !o.late) || !(o && (o.keep || o.y !== undefined || o.late)) && ((o && o.scatter) || CANOPY[fn] || /^(bush|rock|outcrop|retama|caperBush|herbBush)$/.test(fn)))) { W._defer.push(() => P(fn, x, z, Object.assign({}, o, { late: 1 }))); return { x, y: W.heightAt(x, z), z }; } /* v18.85 no tree, bush or rock inside a house, tent, pyramid or cave mouth */ if (typeof fn === 'string' && (CANOPY[fn] || /^(bush|rock|outcrop|retama|rockField|desertShrub|honeyRock|caperBush|herbBush)$/.test(fn)) && !(o && (o.keep || o.y !== undefined))) { const q = offRoad(fn, x, z); if (!q) return { x, y: W.heightAt(x, z), z }; x = q[0]; z = q[1]; }
    if (o && o.late && W.inBuilding && (W.inBuilding(x, z, CANOPY[fn] ? 0.7 : 0.35) || (CANOPY[fn] && W.inBuilding(x, z, CANOPY[fn][2] * (o.s || 1) * 0.85, W.heightAt(x, z) + CANOPY[fn][0] * (o.s || 1))))) return { x, y: W.heightAt(x, z), z }; /* (a crown that would reach into a roof counts too) */
    if (o && o.late && GG.Homes?.doors?.inWay?.(x, z, CANOPY[fn] ? 0.6 : 0.2)) return { x, y: W.heightAt(x, z), z }; /* 문 앞 디딤돌과 바깥 계단 발치는 비워 둔다 */
    if (typeof fn === 'string') GG.PROPLOG.push([fn, x, z]);
    if (typeof fn === 'string' && (CANOPY[fn] || /^(bush|rock|outcrop|retama)$/.test(fn)) && !(o && o.keep) && CLEAR.some(c => Math.hypot(x - c[0], z - c[1]) < c[2])) return { x, y: W.heightAt(x, z), z }; if (fn === 'rugEg') o = Object.assign({}, o, { dy: 0.06 }); if (fn === 'palmRow') for (let i = 0; i < ((o && o.args && o.args[0]) || 0); i++) W.addCol({ x: x + i * 4, z, r: 0.4, h: 3 }); /* v18.35b palms in a row are solid too */ if (fn === 'gatePosts' && o && o.args) for (const s of [1, -1]) W.addCol({ x: x + s * (o.args[0] / 2 + 0.6), z, w: 1.2, d: 1.4, h: 4, cam: true });
    if (fn === 'egHouse' && o) { // v12: houses were one low storey; raise them to a proper two-storey height (model and collider together)
      o = Object.assign({}, o); if (o.args && o.args[0]) o.args = [Object.assign({}, o.args[0], { h: (o.args[0].h || 3) * 1.45 })]; if (o.col) o.col = Object.assign({}, o.col, { h: (o.col.h || 3) * 1.45 }); }
    // v18.8: on phones (GG.treeLod) the trees standing beside the roads are left out, and the forest is thinned by a third (trees were most of the world's triangles); trees near a story place (SPOTS / PADS) are kept.
    if (GG.treeLod && typeof fn === 'string' && CANOPY[fn] && !(o && o.keep)) {
      const road = roadD(x, z) < 11, thin = Math.abs(Math.sin(x * 12.9898 + z * 78.233) * 43758.5453) % 1 < 0.34;
      if ((road || thin) && !PADS.some(p => Math.hypot(x - p.x, z - p.z) < p.r + 12) && !Object.keys(SPOTS).some(k => { const q = SPOTS[k]; return Array.isArray(q) && Math.hypot(x - q[0], z - q[1]) < 12; })) { W.skippedTrees = (W.skippedTrees || 0) + 1; return { x, y: W.heightAt(x, z), z }; }
    }
    if (fn === 'crops' && !(o && o._tile)) { // v18.14 a field of crops is laid in small patches, each on its own ground (one flat slab floated over the river banks); too steep a patch is left out
      const [w, d, rp] = (o && o.args) || [8, 6, false], a = (o && o.ry) || 0, ca = Math.cos(a), sa = Math.sin(a), nx = Math.max(1, Math.round(w / 2.2)), nz = Math.max(1, Math.round(d / 2)), tw = w / nx, td = d / nz, wl = W.water ? W.water.level : -99;
      for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) { const lx = -w / 2 + (i + 0.5) * tw, lz = -d / 2 + (j + 0.5) * td, px = x + lx * ca + lz * sa, pz = z - lx * sa + lz * ca; let lo = 1e9, hi = -1e9;
        for (const [u, v] of [[-1, -1], [1, -1], [1, 1], [-1, 1], [0, 0], [0, 1], [0, -1], [1, 0], [-1, 0]]) { const qx = px + u * tw / 2 * ca + v * td / 2 * sa, qz = pz - u * tw / 2 * sa + v * td / 2 * ca, h = W.heightAt(qx, qz); lo = Math.min(lo, h); hi = Math.max(hi, h); }
        if (hi - lo > 0.4 || lo < wl + 0.15) continue; P(fn, px, pz, Object.assign({}, o, { _tile: 1, args: [tw, td, rp], y: lo - 0.03 })); }
      return { x, y: W.heightAt(x, z), z }; }
    if (fn === 'palmRow' && o && o.args) for (let i = 0; i < o.args[0]; i++) W.addCol({ x: x + i * 4, z, r: 0.32, h: 5 }); /* v18.35 solid trunks */
    if (typeof fn === 'string') o = Object.assign({ kind: fn }, o || {}); // v16.1: lets W.place give it a default collider by name
    if (fn === 'palmRow' && (!o || o.col === undefined)) { const n = (o && o.args && o.args[0]) || 3, a = (o && o.ry) || 0; for (let i = 0; i < n; i++) W.addCol({ x: x + Math.cos(a) * i * 4, z: z - Math.sin(a) * i * 4, r: 0.32, h: 5 }); }
    const res = W.place(typeof fn === 'string' && ENVX[fn] ? ENVX[fn] : fn, x, z, o);
    if (typeof fn === 'string' && CANOPY[fn]) { const c = CANOPY[fn], k = (o && o.s) || 1; (W.canopies = W.canopies || []).push({ x, z, y0: res.y + c[0] * k, y1: res.y + c[1] * k, r: c[2] * k }); } // v15: tree crowns, so cutscene cameras keep out of them
    /* v18.85 rain shelter (not a ceiling for the camera): a market stall's awning and a house's door awning keep the rain off whoever stands beneath */
    if (fn === 'stallM') W.addCover(x, z, 3.4, 2.8, (o && o.ry) || 0, res.y + 2.1);
    if (fn === 'egHouse' && o && o.args && o.args[0] && o.args[0].awning) { const a = (o.ry || 0), q = o.args[0], lx = q.doorX || 0, lz = (q.d || 5) / 2 + 0.75; W.addCover(x + lx * Math.cos(a) + lz * Math.sin(a), z - lx * Math.sin(a) + lz * Math.cos(a), 2.4, 1.7, a, res.y + 2.1); }
    if (typeof fn === 'string' && ROOFED[fn] && W.addRoof) { const [w, d, h] = ROOFED[fn]((o && o.args) || []); W.addRoof({ x, z, w, d, a: (o && o.ry) || 0, y: res.y + h, k: fn }); }
    return res; };
  /* v18.35 pens: a real fence (you can jump over it, not walk through it) with a gate that swings open */
  G.GATES=[]; // A fresh world owns its gate colliders, including the stable.
  W.markers.basins=[];W.markers.racks=[];
  function fodder(id,x,z,ry=0){
    const box=P(GG.CampProps.hayrack,x,z,{ry,args:[true],col:{w:2.25,d:.788,h:.933}});
    W.markers.racks.push({id,x,z,y:box?.y??W.heightAt(x,z),ry});
  }
  function basin(id,x,z,ry=0){
    const box=P('trough',x,z,{ry,args:[true],col:{w:2.4,d:.8,h:.54}});
    W.markers.basins.push({id,x,z,y:box?.y??W.heightAt(x,z),ry});
  }
  const penF = (cx, cz, w, d, side) => { const hw = w / 2, hd = d / 2, G2 = 1.1, seg = (x0, z0, x1, z1) => { const L = Math.hypot(x1 - x0, z1 - z0); if (L < 0.2) return; P(GG.CampProps.rails, (x0 + x1) / 2, (z0 + z1) / 2, { ry: x0 === x1 ? PI / 2 : 0, args: [L], kind:'fence', col:{rail:true,w:L,d:.3,h:1.35,a:x0===x1?PI/2:0} }); };
    if (side === 'n') { seg(cx - hw, cz - hd, cx - G2, cz - hd); seg(cx + G2, cz - hd, cx + hw, cz - hd); } else seg(cx - hw, cz - hd, cx + hw, cz - hd);
    if (side === 's') { seg(cx - hw, cz + hd, cx - G2, cz + hd); seg(cx + G2, cz + hd, cx + hw, cz + hd); } else seg(cx - hw, cz + hd, cx + hw, cz + hd);
    if (side === 'w') { seg(cx - hw, cz - hd, cx - hw, cz - G2); seg(cx - hw, cz + G2, cx - hw, cz + hd); } else seg(cx - hw, cz - hd, cx - hw, cz + hd);
    if (side === 'e') { seg(cx + hw, cz - hd, cx + hw, cz - G2); seg(cx + hw, cz + G2, cx + hw, cz + hd); } else seg(cx + hw, cz - hd, cx + hw, cz + hd);
    const gx = side === 'w' ? cx - hw : side === 'e' ? cx + hw : cx, gz = side === 'n' ? cz - hd : side === 's' ? cz + hd : cz, along = side === 'n' || side === 's'; G.GATES = (G.GATES || []).filter(q => Math.hypot(q.x - gx, q.z - gz) > 1); G.GATES.push({ x: gx, z: gz, a: along ? 0 : PI / 2, col: W.addCol({ x: gx, z: gz, w: along ? 2.2 : 0.3, d: along ? 0.3 : 2.2, h: 0.95 }), open: 0, want: 0 }); };
  const wallL = (ax, az, bx, bz, h, kind) => { const L = Math.hypot(bx - ax, bz - az), a = -Math.atan2(bz - az, bx - ax); P(kind || 'egWall', (ax + bx) / 2, (az + bz) / 2, { ry: a, args: [L, h || 3], col: { w: L, d: 0.8, h: (h || 3) + 0.2, a, cam: true } }); };
  const ok = (x, z, m) => !inLevel(x, z, 2) && roadD(x, z) > (m || 4) && PADS.every(p => Math.hypot(x - p.x, z - p.z) > p.r + 2) && waterDist(x, z) > 5 && Math.max(Math.abs(x), Math.abs(z)) < 205 && Math.hypot(x - PIT.x, z - PIT.z) > 8;
  const tree = { r: 0.5, h: 3 };
  // ================= CANAAN
  // Hebron valley: the tents of Jacob
  P('tent', 168, 146, { ry: 0.25, s: 1.3, args: [0x3a302c], col: { w: 7.4, d: 4.8, h: 2.5, cam: true, a: 0.25 } });     // 야곱의 장막
  /* 요셉과 베냐민의 장막 (v16.9): you can walk in under the roof — the back and the sides are walls, the front is open — and
     Joseph's sleeping mat lies inside, so the story starts with him asleep under goat hair, not out on the bare ground */
  /* v18.28 the open front now faces Jacob's tent (the way the story sends you first) */
  P('tent', 184, 158, { ry: -2.24, args: [0x4a3e38], col: null });
  { const ca = Math.cos(-2.24), sa = Math.sin(-2.24), at = (lx, lz) => [184 + ca * lx + sa * lz, 158 - sa * lx + ca * lz];
    for (const [lx, lz, w, d] of [[0, -1.72, 5.7, 0.3], [2.78, 0, 0.3, 3.5], [-2.78, 0, 0.3, 3.5]]) { const [x, z] = at(lx, lz); W.addCol({ x, z, w, d, a: -2.24, h: 2.6, cam: true }); }
    if (W.addRoof) W.addRoof({ x: 184, z: 158, w: 5.6, d: 3.6, a: -2.24, y: W.heightAt(184, 158) + 2.35 });
    const [mx, mz] = at(0.35, -0.55); P((g, M) => { g.box(1.95, 0.05, 0.95, { m: M, at: [0, 0.03, 0], c: (x, y, z) => Math.abs(z) > 0.36 || Math.abs(x) > 0.86 ? 0x8a3a2a : Math.floor((x + 1) * 5) % 2 ? 0xc8b08a : 0xb89a70 });
      g.box(1.7, 0.06, 0.6, { m: M, at: [0.05, 0.07, -0.05], c: 0x6a5a4a, j: 0.04 }); g.sph(0.2, 8, 6, { m: M, at: [0.78, 0.12, 0], s: [1, 0.45, 1.2], c: 0xd8c8a8 }); }, mx, mz, { ry: -2.24, col: null }); }
  P('tent', 163, 162, { ry: 0.9, args: [0x5a4636], col: { w: 5.8, d: 3.8, h: 2.2, cam: true, a: 0.9 } });
  P('tent', 189, 141, { ry: -1.1, args: [0x3e342e], col: { w: 5.8, d: 3.8, h: 2.2, cam: true, a: -1.1 } });
  P('campfire', 176, 153, { col: { r: 0.8, h: 0.5 } }); /* v23 */ P('logSeat', 177.11, 153.76, { ry: 0.6 }); P('logSeat', 175.75, 151.57, { ry: -0.9 }); P('fireWood', 178.33, 151.57, { ry: 0.3, col: { r: 0.4, h: 0.4 } }); P('sheepskinRug', 175.0, 151.8, { ry: 0.5 }); P('waterSkin', 180.2, 155.4, { ry: 0.4, s: 1.25 }); P('quern', 166.2, 150.6, { ry: 0.3 }); P('loomUp', 158.4, 156.2, { ry: 0.5, col: { w: 1.4, d: 0.4, h: 2, a: 0.9 } }); P('herbRack', 186.6, 154.6, { ry: -0.6, col: { w: 1.8, d: 0.3, h: 1.6, a: -0.6 } }); P('sacks', 179, 147); P('pots', 188.3, 157.3, { ry: -0.5 }); // v18.13 the camp's pots stand together beside Joseph's tent, not in the middle
  P('well', 160, 150, { col: { r: 1.7, h: 1 } }); penF(192, 171, 12, 9, 'n');
  fodder('hebFlock',188.15,174.62);
  basin('hebFlock',195.83,174.62);
  for (const [x, z] of [[156, 140], [196, 150], [165, 172], [190, 130]]) P('olive', x, z, { s: 1.1, col: tree });
  P('oak', 148, 156, { s: 1.5, col: tree }); // 마므레의 상수리나무 (창 35:27)
  P('crops', 160, 128, { args: [10, 6, true] }); P('crops', 196, 124, { args: [8, 6, true] });
  // road north: the fallen trunk across the dry wadi (jump!) between two rock shoulders
  P('logX', SPOTS.log[0], SPOTS.log[1], { ry: 0.05, col: { w: 7.4, d: 0.8, h: 0.76, rail: 'log', noTop: true } });
  for (const s of [1, -1]) for (let i = 0; i < 3; i++) P('outcrop', SPOTS.log[0] + s * (5.8 + i * 2.2 + (s<0 && !i ? .98 : 0)), SPOTS.log[1] + (r() - 0.5) * 2, { s: 0.9 + r() * 0.3, ry: r() * 6, col: { r: 1.9, h: 3 } });
  // rest stop under the oak
  P('oak', 190, 29, { s: 1.7, col: { r: 0.7, h: 3 } }); P('campfire', SPOTS.restOak[0], SPOTS.restOak[1], { col: { r: 0.8, h: 0.5 } }); P('straw', SPOTS.restBed[0], SPOTS.restBed[1], { ry: 0.4 }); P('rock', 182, 30, { col: { r: 0.9, h: 1 } });
  // Shechem fields: grazing land, the brothers' old camp
  P('campfire', SPOTS.clue1[0], SPOTS.clue1[1]); P('cookTripod', SPOTS.clue1[0], SPOTS.clue1[1]); P('logSeat', SPOTS.clue1[0] - 1.3, SPOTS.clue1[1] + 0.4, { ry: 1.2 }); P('sacks', SPOTS.clue1[0] + 2, SPOTS.clue1[1] - 1.5); P('altar', SPOTS.clue3[0], SPOTS.clue3[1]);
  for (let i = 0; i < 8; i++) P('olive', 170 + (i % 4) * 9 + r() * 3, -40 - Math.floor(i / 4) * 9, { col: tree });
  // Dothan: the brothers' camp, cisterns
  P('campfire', 158, -150, { col: { r: 0.8, h: 0.5 } }); P('sacks', 154, -146); P('pots', 161, -154); P('tent', 151, -156, { ry: 0.6, args: [0x4a3e38], col: null }); W.addTent && W.addTent(151, -156, 0.6);
  P('pitWell', PIT.x, PIT.z, { y: PIT.floor }); W.markers.pit = PIT; if (W.addAvoid) W.addAvoid({ x: PIT.x, z: PIT.z, r: PIT.wall + 0.7, k: 'pit' }); // nobody strolls across the pit
  P('cistern', 146, -128); P('cistern', 178, -162); P('cistern', 140, -160);
  penF(148, -175, 14, 10, 's');
  fodder('dotFlock',152.473,-179.09,PI);
  basin('dotFlock',143.681,-179.12,PI);
  // Gilead / caravan road: acacias
  for (let i = 0; i < 6; i++) P('acacia', 205 + i * 5, -146 + (r() - 0.5) * 12, { col: tree });
  // ================= DESERT
  for(const a of campAnimals){
    a.rig=null;
    a.y=W.heightAt(a.x,a.z);
    W.addCol({x:a.x,z:a.z,w:.846,d:2.02,a:a.face,h:1.08});
  }
  P('campfire', SPOTS.caravanNight[0], SPOTS.caravanNight[1]); P('bales', SPOTS.caravanNight[0] + 3, SPOTS.caravanNight[1] - 2);
  P('fort', 34, 78, { ry: 0.3, col: { w: 5, d: 5, h: 7, cam: true, a: 0.3 } });  // 애굽 국경의 망루
  // ================= EGYPT · market
  P('dais', SPOTS.block[0], SPOTS.block[1] - 2, { args: [4, 3, 0.9], col: { w: 4, d: 3, h: 0.9 } }); daisSteps(SPOTS.block[0], SPOTS.block[1] - 2, 4, 3, 0.9);
  [[2, 124, 0xb3472e], [-18, 124, 0x2c5aa0], [4, 110, 0x3e8a66], [-20, 110, 0xd9a73a]].forEach(([x, z, c], i) => P('stallM', x, z, { ry: i * 0.5 + 0.3, args: [c], col: { w: 2.6, d: 2.2, h: 2.2, a: i * 0.5 + 0.3 } }));
  P('palmRow', -24, 132, { args: [4] }); P('palmRow', 8, 132, { args: [3] }); P('jars', -2, 126, { args: [5] }); P('bales', -15, 106);
  // ================= POTIPHAR'S HOUSE (captain of the guard)
  { const x0 = -50, x1 = -6, z0 = 26, z1 = 70, gx = -28;
    wallL(x0, z0, x1, z0); wallL(x0, z0, x0, z1); wallL(x1, z0, x1, 50.5); wallL(x1, 53.5, x1, z1); wallL(x0, z1, gx - 2, z1); wallL(gx + 2, z1, x1, z1);
    P('gatePosts', gx, z1, { args: [4] }); W.addCol({ x: gx - 2.6, z: z1, w: 1.2, d: 1.4, h: 4, cam: true }); W.addCol({ x: gx + 2.6, z: z1, w: 1.2, d: 1.4, h: 4, cam: true });
    P('portico', -28, 41.5, { args: [26, 9, 4.2, 4, [-8.6, 3.4], [-7.6, 2.4]], col: null }); W.addCol({ x: -38.8, z: 37.2, w: 4.4, d: 0.7, h: 4.2, cam: true }); W.addCol({ x: -19.8, z: 37.2, w: 9.6, d: 0.7, h: 4.2, cam: true }); W.addCol({ x: -41, z: 41.5, w: 0.7, d: 9, h: 4.2, cam: true }); W.addCol({ x: -15, z: 41.5, w: 0.7, d: 9, h: 4.2, cam: true });
    /* v18.35 a wider hall (the feast sits round one table) and the master's bedroom behind it: the door opens only when the mistress calls (창 39:11) */
    { const yH = W.heightAt(-30.6, 32); P('potRear', -30.6, 32, { col: null }); W.addCol({ x: -36.95, z: 32, w: 0.7, d: 10.6, h: 4.2, cam: true }); W.addCol({ x: -24.25, z: 32, w: 0.7, d: 10.6, h: 4.2, cam: true }); W.addCol({ x: -30.6, z: 26.85, w: 13.4, d: 0.7, h: 4.2, cam: true });
      W.addCol({ x: -34.05, z: 32.5, w: 5.15, d: 0.5, h: 4.2, cam: true }); W.addCol({ x: -27.1, z: 32.5, w: 5.1, d: 0.5, h: 4.2, cam: true }); GG.POTDOOR = W.addCol({ x: -30.55, z: 32.5, w: 2.0, d: 0.5, h: 4.2, cam: true });
      if (W.addRoof) { W.addRoof({ x: -30.6, z: 34.9, w: 12.7, d: 4.8, y: yH + 4.2, k: 'potHall' }); W.addRoof({ x: -30.6, z: 29.7, w: 12.7, d: 5.4, y: yH + 4.2, k: 'potBed' }); }
      P('bedBig', -30.6, 28.6, { col: { w: 2.7, d: 2.3, h: 1.1 } }); P('chestEg', -26.2, 28.2, { ry: -PI / 2, col: { w: 0.7, d: 1, h: 0.75, a: 0 } }); P('chestEg', -35.2, 28.2, { ry: PI / 2, col: { w: 0.7, d: 1, h: 0.75, a: 0 } }); P('rugEg', -30.6, 30.9, { args: [5, 1.6, LAPIS, GOLD] });
      P('lampStand', -33.4, 28, { col: { r: 0.22, h: 1.6 } }); P('lampStand', -27.8, 28, { col: { r: 0.22, h: 1.6 } }); P('banner', -35.2, 27.25, { ry: PI / 2, args: [2.3, OCHRE] }); P('banner', -26, 27.25, { ry: PI / 2, args: [2.3, TURQ] }); P('potPlant', -35.8, 31.6, { args: ['papyrus'], col: { r: 0.3, h: 1 } }); P('stool', -25.6, 31); P('tableEg', -25.6, 30, { ry: PI / 2, col: { w: 0.85, d: 1.8, h: 0.9, a: 0 } }); P('oilLamp', -25.6, 29.7, { dy: 0.84 });
      P('lampStand', -36, 36, { col: { r: 0.22, h: 1.6 } }); P('lampStand', -25.2, 36, { col: { r: 0.22, h: 1.6 } }); P('banner', -33.8, 32.9, { ry: PI / 2, args: [2.3, LAPIS] }); P('banner', -27.2, 32.9, { ry: PI / 2, args: [2.3, TURQ] }); P('potPlant', -35.9, 33.5, { args: ['palm'], col: { r: 0.3, h: 1 } }); P('potPlant', -25.2, 33.5, { args: ['palm'], col: { r: 0.3, h: 1 } }); }
    /* the feast: one round table in the hall, serving table in the pantry (solid only while the feast is on) */
    GG.BQ = { table: W.addCol({ x: -30.4, z: 38.9, r: 1.3, h: 0.9 }), serve: W.addCol({ x: -40.1, z: 43.1, w: 0.9, d: 1.9, h: 0.95 }) }; GG.BQ.table.on = false; GG.BQ.serve.on = false;
    P('dutyBoard', -30, 44.1, { col: { w: 1.5, d: 0.3, h: 1.7 } }); /* 일꾼 명부: the board Joseph assigns the work on */
    for (let i = 0; i < 4; i++) W.addCol({ x: -35.6 + i * 10 / 3, z: 45.5, r: 0.38, h: 4 }); /* v18.35b columns only across the hall: the wings are real rooms with walls */
    /* tiled floors, the lobby's painted pillars and the way to the door */
    P('tileFloor', -28, 41.9, { args: [26, 9.4], col: null }); P('tileFloor', -30.6, 29.8, { args: [12.6, 5.6, 0xdccdb0, 0xb9a988], col: null }); P('tileFloor', -30.6, 35, { args: [12.6, 4.6], col: null }); P('tileFloor', -10.5, 45, { args: [6, 9, 0xc8a878, 0xb08f62, 1.2], col: null }); P('tileFloor', -12.5, 64.5, { args: [9, 8, 0xc8b898, 0xb8a888, 1.6], col: null }); P('tileFloor', -29, 58.5, { args: [3, 23, 0xd8ccb0, 0xc8bb9c, 1.5], col: null });
    for (const [x, z] of [[-35.4, 39], [-25.8, 39]]) P('pillarEg', x, z, { args: [4.1], col: { r: 0.42, h: 4.2, cam: false } });
    for (const s of [-1, 1]) { P('potPlant', -30.6 + s * 3.6, 47.4, { args: ['palm'], col: { r: 0.32, h: 1 } }); }
    { const room = (x0, x1, z0, z1, y) => { const lx = x1 - x0, lz = z1 - z0, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2; P('frieze', cx, z0, { args: [lx, y], col: null }); P('frieze', cx, z1, { ry: PI, args: [lx, y], col: null }); P('frieze', x0, cz, { ry: PI / 2, args: [lz, y], col: null }); P('frieze', x1, cz, { ry: -PI / 2, args: [lz, y], col: null }); }; GG.friezeRoom = room;
      room(-36.65, -24.55, 27.2, 32.2, 3.3); room(-24.2, -15.65, 37.35, 46.2, 3.3); P('frieze', -30.6, 32.85, { args: [12, 3.3], col: null }); }
    P('banner', -19.2, 47.05, { ry: PI / 2, args: [2.6, LAPIS] }); P('banner', -39.4, 47.05, { ry: PI / 2, args: [2.6, LAPIS] }); P('flowers', -33, 49.5, { args: [0xd86a8a] }); P('flowers', -24, 49.5, { args: [0xe8c850] });
    /* v18.14 the house is not one open porch any more: the east wing is a closed room for the accounts (장부방, door to the yard) and
       the west wing a serving pantry (door to the hall); the hall in the middle stays open to the yard */
    wallL(-24.6, 37.6, -24.6, 41.2, 4); wallL(-24.6, 43.4, -24.6, 46.6, 4); P('lintel', -24.6, 42.3, { ry: PI / 2, args: [2.2, 2.7, 4], col: null }); P('lintel', -36.6, 42.5, { ry: PI / 2, args: [2.4, 2.7, 4], col: null }); wallL(-24.6, 46.6, -15, 46.6, 4); // 비서실 (door from the lobby)
    wallL(-36.6, 37.6, -36.6, 41.3, 4); wallL(-36.6, 43.7, -36.6, 46.6, 4); wallL(-41, 46.6, -36.6, 46.6, 4); // 시중 방
    P('seatEg', -28, 39.4, { args: [], ry: 0, col: { r: 0.45, h: 1 } }); /* (it stood turned to a table that is gone, and the master sat across it: its back is behind him now) */ P('ledgerDesk', -22, 40.4, { col: { w: 1.8, d: 0.8, h: 0.9 } }); P('shelves', -16, 41, { ry: -PI / 2, args: ['figs'] }); W.addCol({ x: -16, z: 41, w: 0.6, d: 2.2, h: 2 }); P('couch', -35, 35.4, { ry: PI / 2, col: { w: 2, d: 0.8, h: 0.8, a: PI / 2 } }); P('jars', -38.5, 39, { args: [3], col: { w: 1.9, d: 0.5, h: 1 } });
    P('pavilion', -45.5, 52, { args: [7, 15, 2.6] }); for (let i = 0; i < 4; i++) { P('straw', -47.6, 46 + i * 3.4, { ry: PI / 2 }); P('straw', -45.4, 46 + i * 3.4, { ry: PI / 2 }); }   // 종들의 숙소
    P('plainRoof', -10.5, 45, { args: [6.8, 9.8, 2.6, 0xd8c8a4], col: null }); if (W.addRoof) W.addRoof({ x: -10.5, z: 45, w: 6, d: 9, y: W.heightAt(-10.5, 45) + 2.6, k: 'kitchen' }); wallL(-13.5, 40.5, -7.5, 40.5, 2.6); wallL(-7.5, 40.5, -7.5, 49.5, 2.6); wallL(-13.5, 40.5, -13.5, 49.5, 2.6); wallL(-13.5, 49.5, -11.9, 49.5, 2.6); wallL(-8.9, 49.5, -7.5, 49.5, 2.6); wallL(-15, 46.6, -13.5, 46.6, 4); /* v18.39 a wide door on the yard; the old west door opened into a slit between two walls */ P('tannur', TANNUR.x, TANNUR.z, { col: { r: 0.42, h: 0.75 } }); P('quern', SPOTS.quern[0], SPOTS.quern[1], { ry: PI / 2, col: { w: 0.6, d: 1.1, h: 0.45, a: 0 } }); P('jars', -8.6, 47.8, { ry: PI / 2, args: [3], col: { w: 0.6, d: 1.9, h: 1, a: 0 } }); P('tableEg', -9.2, 45.4, { ry: PI / 2, col: { w: 0.85, d: 1.8, h: 0.9, a: 0 } });  // 부엌
    P('well', SPOTS.well[0], SPOTS.well[1], { col: { r: 1.7, h: 1 } });
    P('pool', SPOTS.pool[0], SPOTS.pool[1], { args: [8, 5] }); GG.wade(W, SPOTS.pool[0], SPOTS.pool[1], 8, 5); P('palmRow', -25, 63.5, { args: [2] }); P('datePalm', -13, 55); P('datePalm', -23.6, 54.5); P('flowers', -21, 61.5, { args: [0x8a6ad8] });
    P('room', SPOTS.store[0] - 0.5, SPOTS.store[1] + 0.5, { ry: -PI / 2, args: [8, 9, 3, 1.8] }); // 곳간 (문은 서쪽)
    { const sx = SPOTS.store[0] - 0.5, sz = SPOTS.store[1] + 0.5; W.addCol({ x: sx + 4.5, z: sz, w: 0.5, d: 8, h: 3, cam: true }); W.addCol({ x: sx, z: sz - 4, w: 9, d: 0.5, h: 3, cam: true }); W.addCol({ x: sx, z: sz + 4, w: 9, d: 0.5, h: 3, cam: true }); W.addCol({ x: sx - 4.5, z: sz - 2.45, w: 0.5, d: 3.1, h: 3 }); W.addCol({ x: sx - 4.5, z: sz + 2.45, w: 0.5, d: 3.1, h: 3 });
      const SH = [['wine', 3.4, -2.6, 0], ['oil', 3.4, 2.6, 0], ['grain', 0.6, -3.3, PI / 2], ['figs', 0.6, 3.3, -PI / 2]]; for (const [k, dx, dz, ry] of SH) P('shelves', sx + dx, sz + dz, { ry: ry + -PI / 2, args: [k] }); }
    P('loomX', SPOTS.loom[0], SPOTS.loom[1], { ry: PI / 2, col: { w: 2, d: 0.5, h: 2.2, a: PI / 2 } }); P('jars', -38, 67.5, { args: [3] }); P('dovecote', -47, 38.5);
    // fields and the cattle yard outside the east door
    penF(9, 76, 10, 11, 'w');
    P('shaduf', 16, 52, { ry: -PI / 2 }); basin('pcattle',9,72,PI); fodder('pcattle',12.42,76.3,PI/2); }
  // ================= THE KING'S PRISON (in the house of the captain of the guard, 창 40:3)
  { const x0 = -45, x1 = -15, z0 = -10, z1 = 14, gx = -30;
    wallL(x0, z0, x1, z0, 3.4, 'prisonWall'); wallL(x0, z0, x0, z1, 3.4, 'prisonWall'); wallL(x1, z0, x1, z1, 3.4, 'prisonWall'); wallL(x0, z1, gx - 1.6, z1, 3.4, 'prisonWall'); wallL(gx + 1.6, z1, x1, z1, 3.4, 'prisonWall');
    P('gatePosts', gx, z1, { args: [3.2] }); for (const s of [1, -1]) { P('brickTower', gx + s * 4.4, z1 + 0.2, { args: [3.4, 1.3, 3.6], col: { w: 3.6, d: 1.3, h: 3.8, cam: true } }); P('banner', gx + s * 8, z1 - 0.42, { ry: -PI / 2, args: [2.2, s > 0 ? LAPIS : OCHRE] }); P('banner', gx + s * 8, z1 + 0.42, { ry: PI / 2, args: [2.2, s > 0 ? LAPIS : OCHRE] }); P('lampStand', gx + s * 2.4, z1 - 1.6, { col: { r: 0.22, h: 1.6 } }); P('potPlant', x0 + 2 + (s > 0 ? 26 : 0), 12.2, { args: ['palm'], col: { r: 0.32, h: 1 } }); }
    P('tileFloor', gx, 2.5, { args: [29, 15, 0xd8ccb0, 0xc4b696, 1.8], col: null }); P('tileFloor', gx, 11.5, { args: [3, 4.6, 0xd8ccb0, 0xc4b696, 1.5], col: null }); P('flowers', -41, 3, { args: [0xd86a8a] }); P('flowers', -19, 3, { args: [0xe8c850] }); P('datePalm', -42.4, -2.4); P('datePalm', -17.6, 0.4);
    P('cellRow', -30, -7.6, { args: [5, 5.5, 4.4, 2.8, 'all'] }); for (let i = 0; i < 6; i++) W.addCol({ x: -43.75 + i * 5.5, z: -7.6, w: 0.4, d: 4.4, h: 2.8, cam: false }); /* the walls between the cells are walls */ for (const [x, w] of [[-43.175, 1.55], [-38.525, 3.25], [-33.025, 3.25], [-27.525, 3.25], [-22.025, 3.25]]) W.addCol({ x, z: -5.55, w, d: 0.4, h: 2.8, cam: false }); GG.CELLDOORS = [-41, -35.5, -30, -24.5].map(x => W.addCol({ x: x - 0.275, z: -5.55, w: 2.25, d: 0.4, h: 2.8, cam: false })); /* v59 an open door can be walked through */ W.addCol({ x: -17.1, z: -5.55, w: 2.1, d: 0.4, h: 2.8, cam: false }); GG.CELLDOOR = W.addCol({ x: -19.275, z: -5.55, w: 2.25, d: 0.4, h: 2.8, cam: false }); /* v18.35 Joseph is one prisoner among the others: the same row, the same bars, a door of his own */
    for (const x of [-41, -35.5, -24.5]) P('straw', x, -8.8); /* (the old man's bed of straw: e_prison.js) */
    W.addCol({ x: -19, z: -9.85, w: 5.9, d: 0.5, h: 2.9, cam: true }); W.addCol({ x: -21.75, z: -7.6, w: 0.5, d: 4.4, h: 2.9, cam: true }); W.addCol({ x: -16.25, z: -7.6, w: 0.5, d: 4.4, h: 2.9, cam: true });
    if (W.addRoof) W.addRoof({ x: -19, z: -7.6, w: 5.3, d: 4.2, y: W.heightAt(-19, -7.6) + 2.8, k: 'jcell' }); P('straw', -20.2, -8.6); P('egHouse', -20, 8.6, { ry: PI, args: [{ w: 6, d: 4.4, h: 2.8 }], col: { w: 6, d: 4.4, h: 3, a: PI, cam: true } });
    P('tableEg', SPOTS.yard[0] - 2, SPOTS.yard[1] + 4, { col: { w: 1.8, d: 0.8, h: 0.9 } }); P('well', SPOTS.basin[0], SPOTS.basin[1], { args: [{ r: 0.8, posts: false, basin: true }], col: { r: 1.2, h: 1 } }); P('jars', -43, 12.5, { args: [3] }); P('brazier', -26, 9); P('brazier', -34, 9); }
  // ================= THE ROYAL CITY
  const city = [[-40, -60], [-30, -58], [-12, -58], [-2, -62], [-42, -72], [-6, -74], [-40, -86], [-30, -88], [-12, -88], [-2, -84], [-46, -98], [-34, -104]];
  city.forEach(([x, z], i) => { const ry = (i % 4) * PI / 2 + (r() - 0.5) * 0.1; P('egHouse', x, z, { ry, args: [{ w: 6 + (i % 3), d: 5, h: 2.8 + (i % 2) * 1.2, awning: i % 3 === 0 ? OCHRE : null }], col: { w: 6 + (i % 3), d: 5, h: 3.4 + (i % 2) * 1.2, a: ry, cam: true } }); });
  [[-26, -76, 0x8a3a5a], [-18, -76, 0x2c5aa0], [-26, -66, 0x3e8a66], [-18, -66, 0xd9a73a]].forEach(([x, z, c]) => { const a = x < -22 ? PI / 2 : -PI / 2; P('stallM', x, z, { ry: a, args: [c, true], col: { w: 2.6, d: 2.2, h: 2.2, a } }); }); // v18.14 the four stalls face the middle aisle (they stood at odd angles)
  P('well', -21, -90, { col: { r: 1.7, h: 1 } }); // v18.14 the city well, at the south edge of the square (the well action used to sit in the middle of the market with no well)
  P('palmRow', -48, -114, { args: [5] }); /* v18.55 the square's obelisk is gone: obelisks and pylons belong to the temple of On */
  // temple of On (Heliopolis): Asenath's father Potiphera is its priest (창 41:45)
  P('obelisk', 5, -95, { col: { r: 0.8, h: 8 } }); P('obelisk', 19, -95, { col: { r: 0.8, h: 8 } }); for (const s of [1, -1]) P('pylon', 12 + s * 5.6, -98.2, { s: 0.42, col: { w: 5, d: 1.8, h: 4.8, cam: true } }); /* v18.55 the temple's own gate */ P('portico', 12, -102, { args: [12, 6, 3.6, 4], col: null }); /* the temple's front hall is open between its columns: only what is drawn is solid */ W.addCol({ x: 12, z: -105, w: 12, d: 0.7, h: 4, cam: true }); for (const s of [1, -1]) W.addCol({ x: 12 + s * 5.7, z: -102, w: 0.7, d: 6, h: 4, cam: true }); for (let i = 0; i < 4; i++) W.addCol({ x: 7.2 + i * 3.2, z: -99.5, r: 0.36, h: 3.6, cam: false });
  // ================= PHARAOH'S PALACE
  { const x0 = -54, x1 = -6, z0 = -182, z1 = -142, gx = -30;
    wallL(x0, z0, -47.2, z0, 5); wallL(-44.8, z0, -15.2, z0, 5); wallL(-12.8, z0, x1, z0, 5); wallL(x0, -212, x0, z1, 5); wallL(x1, -212, x1, z1, 5); wallL(x0, -212, x1, -212, 5); wallL(x0, z1, gx - 9.9, z1, 5);
    /* v18.36 the king's own house behind the throne court: a long hall, then the dining hall, his bedchamber and the vizier's office */
    { const y5 = W.heightAt(-30, -195) + 5; wallL(x0, -190, -47.2, -190, 5); wallL(-44.8, -190, -31.2, -190, 5); wallL(-28.8, -190, -15.2, -190, 5); wallL(-12.8, -190, x1, -190, 5); wallL(-38, -212, -38, -190, 5); wallL(-22, -212, -22, -190, 5);
      for (const [x, z] of [[-46, z0], [-14, z0], [-46, -190], [-30, -190], [-14, -190]]) P('lintel', x, z, { args: [2.4, 3, 5], col: null });
      P('slab', -30, -197, { args: [48, 30, 5], col: null }); if (W.addRoof) { W.addRoof({ x: -30, z: -186, w: 47.4, d: 7.4, y: y5, k: 'phHall' }); for (const [x, k] of [[-46, 'phDine'], [-30, 'phBed'], [-14, 'phOffice']]) W.addRoof({ x, z: -201, w: 15.4, d: 21.4, y: y5, k }); }
      P('tileFloor', -30, -186, { args: [47.4, 7.6, 0xece2cc, 0x3e6a8a, 1.9], col: null }); P('tileFloor', -46, -201, { args: [15.4, 21.6, 0xdccdb0, 0xbba980, 1.8], col: null }); P('tileFloor', -30, -201, { args: [15.4, 21.6, 0xe6dcc4, 0xd0b888, 1.8], col: null }); P('tileFloor', -14, -201, { args: [15.4, 21.6, 0xdcd6c4, 0xb8c0b0, 1.8], col: null });
      for (const x of [-52, -38, -22, -8]) P('pillarEg', x, -186, { args: [4.9], col: { r: 0.42, h: 5, cam: false } });
      for (const x of [-50.6, -41, -35, -25, -19, -9.4]) P('banner', x, -189.5, { ry: PI / 2, args: [2.8, [LAPIS, TURQ, OCHRE][Math.abs(Math.round(x)) % 3]] }); for (const x of [-42, -18]) { P('lampStand', x, -183.4, { col: { r: 0.22, h: 1.6 } }); P('potPlant', x + 8, -183.4, { args: ['papyrus'], col: { r: 0.32, h: 1 } }); }
      /* dining hall */ P('rugEg', -46, -202, { args: [11, 5, LAPIS, GOLD] }); for (const x of [-49.6, -46, -42.4]) { P('tableEg', x, -202, { col: { w: 1.9, d: 0.9, h: 0.9 } }); P('fruitBowl', x, -202, { dy: 0.84 }); for (const s of [1, -1]) P('stool', x, -202 + s * 1.1); } P('loaves', -46, -201.6, { dy: 0.84 }); P('oilLamp', -44.2, -202.2, { dy: 0.84 }); P('seatEg', -52.4, -202, { ry: PI / 2, col: { r: 0.45, h: 1 } }); P('jars', -46, -210.6, { args: [4], col: { w: 2.6, d: 0.6, h: 1 } }); for (const [x, z] of [[-52, -193], [-40, -193], [-52, -209.6], [-40, -209.6]]) P('lampStand', x, z, { col: { r: 0.22, h: 1.6 } }); P('banner', -50, -211.5, { ry: PI / 2, args: [2.8, TURQ] }); P('banner', -42, -211.5, { ry: PI / 2, args: [2.8, OCHRE] });
      /* the king's bedchamber */ P('bedBig', -30, -208.6, { dy: 0.14, col: null }); P('rugEg', -30, -203, { args: [7, 5, OCHRE, LAPIS] }); for (const s of [1, -1]) { P('lampStand', -30 + s * 2.6, -210.4, { col: { r: 0.22, h: 1.6 } }); P('chestEg', -30 + s * 6, -208, { ry: -s * PI / 2, col: { w: 0.7, d: 1, h: 0.75, a: 0 } }); P('potPlant', -30 + s * 6.2, -193, { args: ['palm'], col: { r: 0.32, h: 1 } }); P('banner', -30 + s * 4.6, -211.5, { ry: PI / 2, args: [2.8, s > 0 ? LAPIS : TURQ] }); P('fan', -30 + s * 2.4, -206.8); }
      /* the vizier's office */ P('scribeDesk', -14, -206.4, { col: { w: 1.3, d: 0.7, h: 0.6 } }); P('seatEg', -14, -207.8, { col: { r: 0.45, h: 1 } }); P('tableEg', -9.6, -200, { ry: PI / 2, col: { w: 0.9, d: 1.9, h: 0.9, a: 0 } }); P('oilLamp', -9.6, -200.4, { dy: 0.84 }); P('rugEg', -14, -200, { args: [6, 7, TURQ, LINEN] }); for (const [k, z] of [['wine', -196], ['grain', -200], ['figs', -204]]) { P('shelves', -20.8, z, { ry: PI / 2, args: [k] }); W.addCol({ x: -20.8, z, w: 0.6, d: 2.2, h: 2 }); } P('chestEg', -8, -209, { ry: -PI / 2, col: { w: 0.7, d: 1, h: 0.75, a: 0 } }); P('banner', -14, -211.5, { ry: PI / 2, args: [2.8, LAPIS] }); for (const x of [-18.6, -9.4]) P('lampStand', x, -210, { col: { r: 0.22, h: 1.6 } });
      if (GG.friezeRoom) { GG.friezeRoom(-53.55, -38.45, -211.5, -190.45, 3.9); GG.friezeRoom(-37.55, -22.45, -211.5, -190.45, 3.9); GG.friezeRoom(-21.55, -6.45, -211.5, -190.45, 3.9); }
      for (const x of [-46, -30, -14]) { P('hieroWall', x, -211.3, { args: [15, 5], col: { w: 15, d: 0.78, h: 5, cam: true } }); for (const [dx, z] of [[-5.6, -197], [5.6, -197], [-5.6, -205], [5.6, -205]]) P('pillarEg', x + dx, z, { args: [4.9], col: { r: 0.42, h: 5, cam: false } }); }
      P('dais', -30, -208.6, { args: [6, 4.4, 0.14], col: null }); for (const [x, z] of [[-24.2, -192.6], [-39.8, -192.6]]) P('brazier', x, z);
      GG.PALACE = { bedCol: W.addCol({ x: -30, z: -208.6, w: 2.7, d: 2.3, h: 1.1 }), bed: W.addCol({ x: -30, z: -190, w: 2.4, d: 0.4, h: 3 }), office: W.addCol({ x: -14, z: -190, w: 2.4, d: 0.4, h: 3 }) }; } wallL(gx + 9.9, z1, x1, z1, 5);
    for (const s of [1, -1]) P('brickTower', gx + s * 6.6, z1, { args: [6.2, 2.4, 6], col: { w: 6.6, d: 2.4, h: 6.4, cam: true } }); P('gatePosts', gx, z1, { args: [5] }); /* v18.55 a palace gate of plastered brick (no pylons, no obelisks) */
    /* v18.74 the palace front: long banners on both gate towers, a blue carpet out of the gate, braziers either side of it */
    for (const s of [1, -1]) for (const k of [0, 1]) { const fc = [[OCHRE, LAPIS], [TURQ, OCHRE]][k][s > 0 ? 0 : 1];
      P((g, M) => { g.box(1.5, 0.18, 0.12, { m: M, at: [0, 5.55, 0], c: GOLD, j: 0 }); g.box(1.3, 3.7, 0.05, { m: M, at: [0, 3.65, 0], c: fc, j: 0.02 }); g.box(1.3, 0.22, 0.06, { m: M, at: [0, 4.9, 0.01], c: GOLD, j: 0 }); g.box(1.3, 0.16, 0.06, { m: M, at: [0, 2.2, 0.01], c: LINEN, j: 0 }); g.box(0.5, 0.5, 0.06, { m: M, at: [0, 3.7, 0.015], c: GOLD, j: 0 }); }, gx + s * (4.9 + k * 3.4), z1 + 1.24, { col: null }); }
    P('rugEg', gx, z1 + 6, { args: [2.6, 12, LAPIS, GOLD], col: null }); for (const s of [1, -1]) P('brazier', gx + s * 3.4, z1 + 9.5);
    for (let row = 0; row < 3; row++) for (const s of [1, -1]) { const x = gx + s * 7.5, z = -150 - row * 7; P('column', x, z, { args: [6.5], col: { r: 0.85, h: 7, cam: true } }); }
    for (const s of [1, -1]) { P('pool', gx + s * 14, -152, { args: [6, 9] }); GG.wade(W, gx + s * 14, -152, 6, 9); }
    P('dais', gx, -176, { args: [10, 6, 1.1], col: { w: 10, d: 6, h: 1.1 } }); daisSteps(gx, -176, 10, 6, 1.1); P('throne', gx, -177.4, { y: padH(gx, -176) + 1.1 });
    { const yb = W.heightAt(gx, -170); for (const [x, z] of [[gx - 6.4, -170.2], [gx + 6.4, -170.2], [gx - 6.4, -180.2], [gx + 6.4, -180.2]]) P('pillarEg', x, z, { args: [6.4], col: { r: 0.42, h: 6.4, cam: false } }); P('slab', gx, -175.2, { args: [14.6, 11.6, 6.4], col: null, y: yb }); for (const z of [-170.2, -180.2]) P((g, M) => { g.box(14.4, 0.5, 0.6, { m: M, at: [0, 6.15, 0], c: GOLD }); g.box(14.4, 0.12, 0.62, { m: M, at: [0, 5.86, 0], c: LAPIS, j: 0 }); }, gx, z, { y: yb }); if (W.addRoof) W.addRoof({ x: gx, z: -175.2, w: 14.2, d: 11.2, y: yb + 6.4, k: 'phThrone' }); } /* v18.55 the throne under a roof on four pillars and two beams (it stood under the open sky) */ P('brazier', gx - 6, -172); P('brazier', gx + 6, -172);
    P('hieroWall', gx, -181.3, { args: [29.6, 5], col: { w: 29.6, d: 0.78, h: 5, cam: true } }); P('hieroWall', -50.1, -181.3, { args: [5.8, 5], col: { w: 5.8, d: 0.78, h: 5, cam: true } }); P('hieroWall', -9.9, -181.3, { args: [5.8, 5], col: { w: 5.8, d: 0.78, h: 5, cam: true } }); P('palmRow', -52, -158, { args: [3] }); }
  // the vizier's house
  P('egHouse', 10, -144, { args: [{ w: 12, d: 8, h: 4.2, awning: LAPIS }], col: { w: 12, d: 8, h: 4.4, cam: true } }); P('pool', 4, -134, { args: [5, 3] }); GG.wade(W, 4, -134, 5, 3); P('palmRow', 14, -132, { args: [2] }); P('datePalm', -2, -139);
  // ================= WEST BANK & SOUTH: villages, fields, pyramids
  for (const [cx, cz] of [SPOTS.westVillage, SPOTS.southVillage]) { for (let i = 0; i < 6; i++) { const a = i / 6 * PI * 2 + 0.3, d = 11 + (i % 2) * 4; P('egHouse', cx + Math.cos(a) * d, cz + Math.sin(a) * d, { ry: -a - PI / 2, args: [{ w: 5, d: 4, h: 2.6 }], col: { w: 5, d: 4, h: 3, a: -a - PI / 2, cam: true } }); } /* 문은 우물 마당 쪽으로 (등을 돌리고 둘러서 있었다) */
    P('well', cx, cz, { col: { r: 1.7, h: 1 } }); P('shaduf', cx + 18, cz + 4); P('dovecote', cx - 6, cz + 17); P('crops', cx + 22, cz - 10, { args: [12, 8, true] }); P('crops', cx - 24, cz + 6, { args: [10, 8, false] }); }
  { /* v59 the channel: trodden banks all the way, water only in the head basin (the rest is silted up until the vizier clears it, e_plenty.js); no grass in it, nor in the rows beside it, nor in the two worked fields */
    const [x0, x1, z] = CHAN5; for (let x = x0 - 1; x > x1; x -= 2) P('runnel', x, z, { args: [2, 0.72], col: null }); P('shaduf', x0 + 2.1, z, { ry: PI / 2 });
    for (const s of [1, -1]) P((g, M) => g.sph(0.5, 8, 5, { m: M, at: [0, 0.02, 0], s: [0.8, 0.55, 1.5], c: 0x7c5e3c, j: 0.04 }), s > 0 ? x0 + 0.35 : x1 - 0.35, z, { col: null });
    { const a = x0 - 4, ya = W.heightAt(a, z) + 0.14, yb = W.heightAt(x0, z) + 0.14; (GG.POOLS = GG.POOLS || []).push([[a, ya, z - 0.36], [x0, yb, z - 0.36], [x0, yb, z + 0.36], [a, ya, z + 0.36]]); }
    if (W.bare && W.colTexData) { for (let x = x0 + 1; x >= x1 - 1; x -= 1) W.bare(x, z, 1.5); for (let x = -115; x <= -105.5; x += 1.2) for (let zz = 114.4; zz <= 118.2; zz += 1.2) W.bare(x, zz, 1.3);
      for (const f of fields) { const ts = f.ts || 1.6; for (let i = 0; i < f.cols; i++) for (let j = 0; j < f.rows; j++) W.bare(f.x - f.cols * ts / 2 + (i + 0.5) * ts, f.z - f.rows * ts / 2 + (j + 0.5) * ts, ts * 0.8); } } }
  P('pyramid', -205, -175, { args: [30] }); P('pyramid', -178, -214, { args: [22] }); P('pyramid', -216, -122, { args: [18] });
  // the Nile: papyrus, palms, boats; fields along the banks
  for (let z = -205; z < 205; z += 7) { const s = r() < 0.5 ? -1 : 1; node('reeds', nileX(z) + s * (9.5 + r() * 2.5), z); if (r() < 0.22) P('datePalm', nileX(z) + s * (18 + r() * 8), z + r() * 3, { col: tree }); }
  GG.ReedBoats.place(W,P,nileX);
  for (let i = 0; i < 26; i++) { const z = -190 + i * 15 + r() * 6, s = r() < 0.5 ? -1 : 1, x = nileX(z) + s * (26 + r() * 22); if (!ok(x, z, 6)) continue; P('crops', x, z, { ry: r() * 0.4, args: [8 + r() * 6, 6 + r() * 4, r() < 0.5] }); }
  // decorative trees, rocks and shrubs across the land
  // v17.0 포아송 디스크: evenly scattered with a minimum gap (closer in green Canaan and by the Nile, wide apart in the desert)
  const bigPts = G.poisson ? G.poisson(r, -205, -205, 205, 205, (x, z) => { const C = canaanK(x), F = fert(x, z); return 19 - 7 * Math.max(C, F); }, 11, 19) : [];
  for (const bp of bigPts) {
    const x = bp[0], z = bp[1]; if (!ok(x, z, 6)) continue; const C = canaanK(x), F = fert(x, z) * (1 - C), k = r(); let t;
    if (C > 0.5) t = k < 0.3 ? 'olive' : k < 0.5 ? 'oak' : k < 0.62 ? 'fig' : k < 0.8 ? 'bush' : k < 0.9 ? 'rock' : 'outcrop';
    else if (F > 0.5) t = k < 0.42 ? 'datePalm' : k < 0.6 ? 'palm' : k < 0.75 ? 'acacia' : k < 0.88 ? 'bush' : 'tamarisk';
    else t = k < 0.18 ? 'acacia' : k < 0.3 ? 'tamarisk' : k < 0.46 ? 'retama' : k < 0.66 ? 'outcrop' : 'rock';
    const big = ['oak', 'olive', 'acacia', 'tamarisk', 'fig', 'datePalm', 'palm'].includes(t);
    P(t, x, z, { scatter: 1, stones: t === 'outcrop', ry: r() * 6, s: 0.8 + r() * 0.5, col: big ? tree : t === 'rock' ? { r: 1.1, h: 1.2 } : t === 'outcrop' ? { r: 1.8, h: 2 } : null });
  }
  const smallPts = G.poisson ? G.poisson(r, -200, -200, 200, 200, (x, z) => 13.5 - 4.5 * Math.max(canaanK(x), fert(x, z)), 9, 13.5) : []; // v17.0 포아송 디스크 (grass, flowers, shrubs)
  for (let i = 0; i < smallPts.length; i++) { const x = smallPts[i][0], z = smallPts[i][1]; if (!ok(x, z, 4)) continue; /* v18.40 keep shrubs off the road edge */ const C = canaanK(x), F = fert(x, z);
    if (C > 0.5) P(r() < 0.55 ? 'flowers' : r() < 0.7 ? 'dryGrass' : 'bush', x, z, { scatter: 1, ry: r() * 6, s: 0.6 + r() * 0.5, detail: 1, args: [[0xd8343a, 0xf0e0f0, 0xe8c040, 0x8a6ad8][i % 4]] });
    else if (F > 0.4) P(r() < 0.6 ? 'dryGrass' : 'flowers', x, z, { scatter: 1, ry: r() * 6, s: 0.6 + r() * 0.5, detail: 1, args: [[0xf0e0f0, 0xe8c040][i % 2]] });
    else P(r() < 0.8 ? 'dryGrass' : 'retama', x, z, { scatter: 1, ry: r() * 6, s: 0.7 + r() * 0.6, detail: 1 }); }
  // gathering: a few sticks and stones in Canaan, figs and olives
  const around = (cx, cz, rr, n, types) => { for (let i = 0; i < n; i++) { const a = r() * 6.28, d = rr * (0.4 + r() * 0.6), x = cx + Math.cos(a) * d, z = cz + Math.sin(a) * d; if (roadD(x, z) < 4.5 || PADS.some(p => Math.hypot(x - p.x, z - p.z) < p.r * 0.75)) continue; node(types[i % types.length], x, z); } };
  around(176, 152, 38, 14, ['fig', 'olive', 'deadwood', 'rock']); around(188, -12, 30, 8, ['olive', 'fig', 'deadwood']);
  { const r2 = GG.rng(9001); let nsid = 0; const near = (cx, cz, rr, n, types) => { for (let i = 0; i < n; i++) { const a = r2() * 6.28, d = rr * (0.4 + r2() * 0.6), x = cx + Math.cos(a) * d, z = cz + Math.sin(a) * d; if (roadD(x, z) < 4.5 || PADS.some(p => Math.hypot(x - p.x, z - p.z) < p.r * 0.75)) continue; if (waterDist(x, z) >= 4) W.nodes.push({ id: 'ns' + (nsid++), type: types[i % types.length], x, y: W.heightAt(x, z), z, ry: r2() * 6, s: 0.85 + r2() * 0.3 }); } }; // v18.12 stones: creek pebbles near the well, flint and black rock out on the hills
    near(160, 150, 26, 5, ['creek']); near(176, 152, 40, 4, ['flintrock', 'rock']); near(188, -12, 32, 6, ['creek', 'flintrock', 'blackrock']); near(150, 40, 40, 5, ['rock', 'creek', 'blackrock']); }
  if (typeof proBuild === 'function') proBuild(W, P); if (typeof ch2Build === 'function') ch2Build(W, P); if (typeof ch3Build === 'function') ch3Build(W, P); if (typeof ch5Build === 'function') ch5Build(W, P); if (typeof ch8Build === 'function') ch8Build(W, P); /* v18.67 the prologue's road places (e_prologue.js) */
  furnish(P, W);
}

// ------------------------------------------------------------------ LOOKS
const KID = o => Object.assign({ wrap: 0x548178, kid: true, skin: 0xe2ab7c, top: 0xd8c8a0, trim: 0x8a5a3a, hair: 0x2a1810, hairStyle: 'curly', belt: 0x6a4428, noPouch: true }, o);
const HEB = (o) => Object.assign({ wovenWrap: true, skin: 0xd09868, hair: 0x2a1810, beard: 'short', beardCol: 0x2a1810, belt: 0x4a3022, legWrap: 0x8a7a5a }, o);
const EGM = (o) => Object.assign({ linenPanel: true, skin: 0xb07448, bare: true, kilt: true, kiltLong: true, bottom: LINEN, hair: 0x15100c, hairStyle: 'wig', barefoot: false, sandal: 0x8a6a40 }, o);
const EGF = (o) => Object.assign({ linenPanel: true, skin: 0xd8a070, fem: true, long: true, top: LINEN, under: LINEN, trim: 0xe8dcc0, hair: 0x15100c, hairStyle: 'wig', collar: TURQ, collar2: GOLD }, o);
const COAT = [0xb3472e, 0xe8dcc0, 0x2e4a78, 0xe0b040, 0x3e8a66, 0xe8dcc0, 0x8a3a8a, 0xd86a2a];   // 채색옷 (창 37:3)
const JO = { skin: 0xe2ab7c, hair: 0x2a1810, hairStyle: 'curly', eye: 0x5a3a20, build: 0.62, jaw: -0.25, browAng: 0.1, vary: false }; // v17.0: Joseph's face is hand-set (no per-NPC variation)
const JACOB_FACE = { width: 0.95, jaw: 1.02, length: 1.08, nose: 1.34, noseWidth: 0.98, eyeWidth: 1.08, brow: 0.83, moustache: 0.76 };
const LOOK = {
  // Joseph through the years
  // 채색옷 v12: a plain cream tunic, with the long striped coat worn open over it — three colours in vertical bands
  josephCoat: Object.assign({}, JO, { long: true, longSleeve: true, top: 0xeee4cc, bottom: 0xeee4cc, trim: 0xd8c49a, belt: 0x6a4428, mantle: 0x9a3226, mantleStripes: [0x9a3226, 0xd4a238, 0x2e4a78, 0x3e7a5a, 0x7a3a7a, 0xc8622a, 0x2a6a8a, 0xb84a2e], mantleWeave: true, mantleTrim: 0x5a2420 }), /* v18.40 woven, many colours */
  josephPlain: Object.assign({}, JO, { top: 0xd8ccb0, trim: 0x8a7a5a, under: 0xd0c4a8, belt: 0x6a4428 }),
  josephSlave: Object.assign({}, JO, { top: 0xcfc0a0, sleeveless: true, skin: 0xd9a070, kilt: true, kiltLong: true, bottom: 0xcfc0a0, barefoot: true, build: 0.72 }),
  josephServant: Object.assign({}, JO, { top: LINEN, sleeveless: true, skin: 0xd09868, kilt: true, kiltLong: true, bottom: LINEN, collar: 0xb8a070, build: 0.82, hairStyle: 'short' }),
  josephSteward: Object.assign({}, JO, { skin: 0xd09868, top: LINEN, sleeveless: true, kilt: true, bottom: LINEN, collar: TURQ, collar2: GOLD, sash: GOLD, build: 0.85, hairStyle: 'short', bands: GOLD }),
  josephPrisoner: Object.assign({}, JO, { top: 0x857965, sleeveless: true, skin: 0xc89060, kilt: true, kiltLong: true, bottom: 0x8c806d, beard: 'short', beardCol: 0x2a1810, hairStyle: 'wild', build: 0.8, barefoot: true }),
  josephFettered: Object.assign({}, JO, { top: 0x857965, sleeveless: true, skin: 0xc89060, kilt: true, kiltLong: true, bottom: 0x8c806d, beard: 'short', beardCol: 0x2a1810, hairStyle: 'wild', build: 0.8, barefoot: true, gloves: 0x4a4440, legWrap: 0x4a4440, limp: true }),
  josephShaved: Object.assign({}, JO, { skin: 0xd09868, bare: true, kilt: true, bottom: LINEN, hairStyle: 'short', build: 0.9, jaw: 0 }),
  josephVizier: Object.assign({}, JO, { skin: 0xd09868, long: true, top: LINEN, under: LINEN, trim: GOLD, trim2: LAPIS, collar: GOLD, collar2: LAPIS, sash: GOLD, bands: GOLD, hairStyle: 'wig', hair: 0x15100c, build: 0.95, jaw: 0.05, sandal: GOLD }),
  // family in Canaan
  jacob: { faceShape: JACOB_FACE, patriarch: true, wrap: 0x275765, yoke: 0x9e734a, skin: 0xd8a070, top: 0xc49c70, trim: 0x315b65, trim2: 0xd8c49a, under: 0xd8c49a, hair: 0xd8d0c4, hairStyle: 'short', beard: 'long', beardCol: 0xf1e5cf, mantle: 0x334e5a, mantleShort: true, mantleTrim: 0xc39651,
    headwear: 'turban', clothCol: 0xcbae78, clothStripe: 0x3a6aa0, bandCol: 0x5a3a24, belt: 0x5a3a24, legWrap: 0x8a7458, limp: 'R', age: 'old', eye: 0x6a3e22, browAng: -0.1, long: true },
  jacobMourn: { faceShape: JACOB_FACE, patriarch: true, wrap: 0x635548, skin: 0xd8a070, top: 0x5a4e40, trim: 0x3a3228, hair: 0xd8d0c4, hairStyle: 'wild', beard: 'long', beardCol: 0xece6dc, belt: 0x3a3228, limp: 'R', age: 'old', long: true, eye: 0x6a3e22, browAng: -0.45 },   // 굵은 베 (창 37:34)
  benjamin: KID({ yoke: 0x509473, top: 0xe0c8a0, trim: 0x3e8a66, sash: 0x3e8a66, hairStyle: 'curly', skin: 0xe8b48a }),
  // v30 the brothers are drawn from Joseph's face; what sets each apart follows his father's sayings about them (창 49장): Issachar broad-shouldered, Asher well fed, Naphtali light-footed…
  reuben: HEB({ own: true, faceShape: { width: 1.08, jaw: 1.03, length: 1.13, nose: 1.22, eyeSpacing: 1.07, eyeOpen: 0.96, eyeTilt: -0.0015, moustache: 0.93 }, skin: 0xc88e60, top: 0x9a5a3a, trim: 0x5a3a22, under: 0xd8c8a8, mantle: 0x6a5a40, mantleShort: true, hair: 0x4a3222, hairStyle: 'long', beard: 'long', beardCol: 0x4a3222, browAng: -0.1, build: 1.15, tall: 1.05, coatLen: 0.14 }),
  simeon: HEB({ own: true, faceShape: { width: 1.04, jaw: 1.24, length: 0.94, nose: 1.29, noseWidth: 1.23, eyeOpen: 0.76, brow: 1.45, eyeTilt: 0.0052, moustache: 0.5, beardLength: 1.1 }, skin: 0xb87a4c, hair: 0x1a100c, beardCol: 0x1a100c, top: 0x6a5a48, trim: 0x2a2018, sleeveless: true, hairStyle: 'wild', browAng: 0.65, build: 1.4, shoulders: 0.19, belly: 0.1, tall: 1.0, coatLen: -0.34, wraps: 0x4a3426 }),
  levi: HEB({ own: true, faceShape: { width: 0.90, jaw: 0.83, length: 1.13, nose: 1.39, noseWidth: 0.86, eyeSpacing: 0.95, eyeWidth: 0.91, eyeOpen: 0.87, eyeTilt: 0.0007, moustache: 0.66 }, hair: 0x241812, top: 0x5a6a7a, trim: 0x2a3a4a, hairStyle: 'tied', beard: 'chin', browAng: 0.5, build: 0.9, belly: 0, tall: 1.03, coatLen: 0.24 }),
  judah: HEB({ own: true, faceShape: { width: 1.12, jaw: 1.17, length: 1.03, nose: 1.05, noseWidth: 1.2, eyeSpacing: 1.09, eyeWidth: 1.1, eyeTilt: 0.0012, eyeOpen: 1.1, mouth: 1.15, moustache: 1.04, beardLength: 1.0 }, hair: 0x4c2a1a, beardCol: 0x4c2a1a, top: 0xa8402e, trim: 0xe0b040, sash: 0xe0b040, hairStyle: 'swept', beard: 'full', browAng: 0.25, build: 1.3, belly: 0.08, tall: 1.05, coatLen: 0.02, bag: 0x6a4428 }),
  dan: HEB({ own: true, faceShape: { width: 0.93, jaw: 0.95, length: 1.06, nose: 1.15, eyeOpen: 0.8, eyeTilt: 0.004, moustache: 0.9 }, top: 0x8aa0b8, trim: 0x4a5a7a, headwear: 'band', bandCol: 0x4a5a7a, hair: 0x1c1410, hairStyle: 'long', beard: 'stache', browAng: 0.3, build: 0.85, belly: 0, tall: 0.99, coatLen: 0.05 }),
  naphtali: HEB({ own: true, faceShape: { width: 0.92, jaw: 0.86, length: 0.97, nose: 0.85, eyeOpen: 1.16, eyeWidth: 1.08 }, top: 0xa0b888, trim: 0x5a6a3a, hairStyle: 'curls', hair: 0x3d2416, beard: 'none', browAng: 0.05, build: 0.75, belly: 0, tall: 0.95, coatLen: -0.36 }),
  gad: HEB({ own: true, faceShape: { width: 1.08, jaw: 1.12, length: 0.92, nose: 1.1, eyeOpen: 0.86, brow: 1.25, moustache: 0.8 }, skin: 0xb87e52, top: 0xb89a6a, trim: 0x5a3a22, headwear: 'cloth', clothCol: 0xd8ccb0, bandCol: 0x5a3a22, browAng: 0.4, build: 1.2, belly: 0.1, tall: 0.94, coatLen: -0.15 }),
  asher: HEB({ own: true, faceShape: { width: 1.17, jaw: 1.22, length: 0.93, nose: 0.95, noseWidth: 1.3, eyeOpen: 1.02, mouth: 1.12, moustache: 0.7 }, skin: 0xdaa274, top: 0xe0c070, trim: 0x8a6a2a, hairStyle: 'ring', hair: 0x4a2e1c, beardCol: 0x4a2e1c, beard: 'full', browAng: -0.1, smile: 0.4, build: 1.2, belly: 0.62, tall: 0.96, coatLen: 0.1 }),
  issachar: HEB({ own: true, faceShape: { width: 1.1, jaw: 1.2, length: 1.0, nose: 1.2, noseWidth: 1.2, eyeOpen: 0.88, moustache: 0.5 }, skin: 0xc08458, top: 0x8a7a5a, trim: 0x4a3a2a, hairStyle: 'crop', hair: 0x2a1810, build: 1.5, shoulders: 0.21, belly: 0.22, tall: 1.06, coatLen: -0.25, browAng: 0.15 }),
  zebulun: HEB({ own: true, faceShape: { width: 0.97, jaw: 0.95, length: 1.08, nose: 1.3, eyeOpen: 0.94, moustache: 0.85 }, skin: 0xb27a50, top: 0x7a9ab8, trim: 0x3a5a7a, headwear: 'turban', clothCol: 0xe0d8c8, bandCol: 0x3a5a7a, beard: 'chin', browAng: 0.1, build: 1.0, tall: 1.0, coatLen: 0.18 }),
  servantH: HEB({ top: 0xb8a888, trim: 0x6a4a30, headwear: 'cloth', clothCol: 0xd8ccb0, bandCol: 0x6a4a30, beard: 'short' }),
  leah: { faceShape: { width: 1.03, jaw: 0.92, length: 0.94, nose: 1.15, eyeWidth: 1.06, eyeOpen: 1.02, brow: 0.95 }, wrap: 0x844d68, yoke: 0xb28c98, skin: 0xe0b088, top: 0x98708e, long: true, trim: 0x5a3a5a, trim2: 0xe0c070, under: 0x98708e, hair: 0x6a5a50, hairStyle: 'bun', headwear: 'veil', clothCol: 0xd8c8a0, clothStripe: 0xa86a8a, age: 'old', browAng: -0.3 },
  dinah: { wrap: 0xb86354, skin: 0xe2ab7c, top: 0xd88a9a, long: true, trim: 0xa84a5a, hair: 0x2a1810, hairStyle: 'long', headwear: 'veil', clothCol: 0xe8dcc0, clothStripe: 0xa84a5a, fem: true, sash: 0xe0b040 },
  man: { skin: 0xc8a080, top: 0xd8d0c0, long: true, trim: 0x8a7a60, under: 0xd8d0c0, hair: 0x3a3028, headwear: 'cloth', clothCol: 0xe8e4dc, bandCol: 0x8a7a60, mantle: 0xb8b0a0, beard: 'short', beardCol: 0x5a5048, browAng: 0.2, age: 'old' },
  ishmael: { skin: 0xa86e44, long: true, stripes: [0x8a7458, 0x8a7458, 0x3a2a1a, 0x8a7458, 0xc8a050, 0x8a7458], stripesB: [0x8a7458, 0x3a2a1a, 0x8a7458, 0x8a7458, 0xc8a050, 0x8a7458], beard: 'long', beardCol: 0x1a1410, hair: 0x1a1410, headwear: 'turban', clothCol: 0xf0e8d8, bandCol: 0x3a2a1a, sash: 0xb3472e, boots: 0x4a3426, browAng: 0.3 },
  midian: { skin: 0xb07848, long: true, stripes: [0xe8dcc0, 0x7a3b2a, 0xe8dcc0, 0xc8963a], stripesB: [0xe8dcc0, 0x7a3b2a, 0xe8dcc0, 0xe8dcc0, 0xc8963a], beard: 'short', hair: 0x2a1810, headwear: 'turban', clothCol: 0xd9a73a, bandCol: 0x7a3b2a, sash: 0x2c5aa0, smile: 0.6 },
  ishBoy: KID({ skin: 0xb07848, top: 0xc8b890, trim: 0x7a3b2a, headwear: 'cloth', clothCol: 0xf0e8d8, bandCol: 0x7a3b2a, hairStyle: 'short' }),
  // Egypt
  auctioneer: EGM({ skin: 0xa86a40, hairStyle: 'bald', /* v18.42 Egyptians shaved */ collar: 0xb3472e, browAng: 0.4, build: 1.2 }),
  potiphar: EGM({ faceShape: { width: 1.13, jaw: 1.16, length: 1.12, nose: 1.30, eyeOpen: 0.92, brow: 1.19 }, skin: 0xa86a40, top: 0xd8b878, sleeveless: true, bare: false, collar: GOLD, collar2: LAPIS, bands: GOLD, sash: OCHRE, build: 1.35, jaw: 0.6, browAng: 0.35, bottom: LINEN }),
  wife: EGF({ skin: 0xe0aa78, top: 0xf8f2e6, collar: GOLD, collar2: LAPIS, sash: 0xb3472e, headband: GOLD, smile: 0.2, browAng: 0.1, bust: 1.0 }),
  ameni: EGM({ faceShape: { width: 0.95, jaw: 0.86, length: 1.02, nose: 0.98, noseWidth: 1.16, eyeOpen: 1.12, mouth: 1.11 }, skin: 0x9a6038, hairStyle: 'bald', age: 'old', bottom: 0xe0d4b8, hair: 0x9a9088, browAng: -0.2, smile: 0.5, build: 0.6 }),
  neb: EGM({ top: LINEN, sleeveless: true, bare: false, collar: TURQ, browAng: 0.45, narrow: true }),
  cook: EGM({ hairStyle: 'bald', build: 1.3, top: 0xe8dcc0, sleeveless: true, bare: false, sash: OCHRE, smile: 0.7 }),
  gardener: EGM({ hairStyle: 'short', skin: 0x9a6038, bottom: 0xd8c8a0, browAng: 0.1 }),
  cowboy: KID({ skin: 0xb07448, bare: true, kilt: true, bottom: LINEN, hairStyle: 'short', top: LINEN }),
  weaver: EGF({ skin: 0xc89060, top: 0xe8dcc0, collar: 0x8a6a48, collar2: 0, smile: 0.5 }),
  scribe: EGM({ hairStyle: 'bald', top: LINEN, bare: false, sleeveless: true, collar: 0xe0d0b0, build: 0.6, age: 'old', hair: 0xb8b0a8 }),
  official: EGM({ collar: GOLD, collar2: TURQ, bands: GOLD, top: LINEN, bare: false, sleeveless: true, long: true }),
  priest: EGM({ hairStyle: 'bald', top: LINEN, long: true, bare: false, collar: 0xe0d0b0, build: 0.8 }),
  soldierEg: EGM({ hairStyle: 'short', collar: 0x8a6a48, bottom: 0xd8c8a0, build: 1.2, browAng: 0.5, wraps: 0x6a4a30 }),
  maid: EGF({ skin: 0xb88050, top: 0xe0d4b8, collar: 0x8a6a48, collar2: 0, hairStyle: 'long' }),
  keeper: EGM({ skin: 0x9a6038, top: 0x6a4a30, bare: false, sleeveless: true, long: false, bottom: 0x8a6a48, hairStyle: 'short', build: 1.35, /* v18.42 shaved */ browAng: 0.55, jaw: 0.7 }),
  cupbearer: EGM({ top: LINEN, bare: false, long: true, collar: GOLD, collar2: TURQ, bands: GOLD, smile: 0.4 }),
  baker: EGM({ top: LINEN, bare: false, long: true, collar: 0xd8b878, build: 1.25, hairStyle: 'bald', browAng: -0.15 }),
  prisoner: EGM({ bottom: 0x9a8a6a, hairStyle: 'wild', beard: 'short', beardCol: 0x2a1810, skin: 0x9a6038 }),
  oldPrisoner: EGM({ bottom: 0x8a7a5a, hairStyle: 'wild', hair: 0xc8c0b8, beard: 'long', beardCol: 0xd8d0c8, age: 'old', skin: 0x9a6038 }),
  youngPrisoner: KID({ skin: 0xb07448, bare: true, kilt: true, bottom: 0x9a8a6a, hairStyle: 'wild', top: 0x9a8a6a }),
  pharaoh: EGM({ faceShape: { width: 0.95, jaw: 0.99, length: 1.15, nose: 1.38, noseWidth: 0.87, eyeWidth: 1.1, eyeOpen: 0.85 }, headwear: 'nemes', collar: GOLD, collar2: LAPIS, bands: GOLD, top: LINEN, bare: false, sleeveless: true, sash: GOLD, beard: 'false', beardCol: 0x15100c, /* v18.42 a false plaited beard, not a real one */ build: 1.1, jaw: 0.3, browAng: 0.2, sandal: GOLD }),
  magician: EGM({ hairStyle: 'bald', top: LINEN, long: true, bare: false, collar: 0x2a1810, sash: 0x2a1810, browAng: 0.35, age: 'old', hair: 0xb8b0a8 }),
  messenger: EGM({ collar: TURQ, bands: GOLD, top: LINEN, bare: false, sleeveless: true, build: 1.0 }),
  asenath: EGF({ skin: 0xe0aa78, top: 0xf8f2e6, collar: GOLD, collar2: TURQ, sash: TURQ, headband: GOLD, smile: 0.55, browAng: 0.05 }),
  manasseh: KID({ skin: 0xd8a070, bare: true, kilt: true, bottom: LINEN, top: LINEN, hairStyle: 'short' }),
  ephraim: KID({ skin: 0xd8a070, bare: true, kilt: true, bottom: LINEN, top: LINEN, hairStyle: 'curly' }),
  farmer: EGM({ hairStyle: 'short', bottom: 0xd8c8a0, skin: 0x9a6038 }),
  farmerThin: EGM({ hairStyle: 'short', bottom: 0x9a8a6a, skin: 0x9a6038, build: 0.4 }),
  woman: EGF({ skin: 0xb88050, top: 0xe0d4b8, collar: 0x8a6a48, collar2: 0, hairStyle: 'long' }),
  elder: EGM({ hairStyle: 'short', hair: 0xd8d0c8, age: 'old', top: 0xe8dcc0, bare: false, long: true }), /* v18.42 shaved */
  sidon: { skin: 0xd0a070, long: true, top: 0x6a2a5a, trim: 0xe0b040, under: 0xe8dcc0, beard: 'long', beardCol: 0x2a1810, hair: 0x2a1810, headwear: 'cap', capCol: 0x6a2a5a, sash: 0xe0b040, browAng: 0.2 },
  edom: { skin: 0xc0805a, top: 0x8a3a2a, trim: 0x4a2a1a, hair: 0x8a3a1e, hairStyle: 'wild', beard: 'long', beardCol: 0x8a3a1e, goatskin: true, belt: 0x3a2618, boots: 0x5a3a24, browAng: 0.3 },
  canaanite: { skin: 0xc0885a, top: 0x8a7a60, bottom: 0x6a5a48, trim: 0x4a3a2a, beard: 'long', beardCol: 0x6a5a4a, hair: 0x4a3a2a, headwear: 'cloth', clothCol: 0xb8a888, bandCol: 0x3a2a1a, mantle: 0x5a4a38, legWrap: 0x7a6a50, bag: 0x5a3a24, age: 'old' },
};

// ------------------------------------------------------------------ v15 INTERIORS: the rooms you walk into are lived in
Object.assign(ENVX, {
  rugEg(g, M, r, w, d, c1, c2) { const A = c1 || OCHRE, B = c2 || LINEN; g.box(w, 0.025, d, { m: M, at: [0, 0.015, 0], c: (x, y, z) => { const bx = Math.abs(x) > w / 2 - 0.25 || Math.abs(z) > d / 2 - 0.25; return bx ? LAPIS : (Math.floor((x + w) * 1.6) % 3 === 0 ? A : B); }, j: 0 });
    for (const s of [1, -1]) for (let i = 0; i < Math.floor(d / 0.12); i++) g.box(0.12, 0.01, 0.03, { m: M, at: [s * (w / 2 + 0.05), 0.012, -d / 2 + 0.06 + i * 0.12], c: 0xe8dcc0, j: 0 }); },
  lampStand(g, M) { g.cyl(0.16, 0.2, 0.06, 8, { m: M, at: [0, 0.03, 0], c: 0x6a5030 }); g.cyl(0.03, 0.04, 1.35, 6, { m: M, at: [0, 0.7, 0], c: GOLD }); g.lathe([[0.04, 1.36], [0.16, 1.42], [0.19, 1.48]], 10, { m: M, c: 0xc0844a });
    g.sph(0.06, 6, 4, { m: M, at: [0.12, 1.53, 0], s: [0.8, 1.6, 0.8], c: 0xffc860, j: 0 }); g.sph(0.035, 5, 3, { m: M, at: [0.12, 1.58, 0], s: [0.8, 1.5, 0.8], c: 0xfff4c8, j: 0 }); },
  oilLamp(g, M) { g.lathe([[0.02, 0], [0.09, 0.03], [0.08, 0.06], [0.03, 0.07]], 8, { m: M, c: 0xb5673a }); g.box(0.08, 0.03, 0.05, { m: M, at: [0.1, 0.05, 0], c: 0xb5673a }); g.cyl(0.007, 0.009, 0.035, 5, { m: M, at: [0.14, 0.075, 0], c: 0x2a1c14, j: 0 }); /* (a dark wick: the flame itself burns only when the lamp is lit, js/firesim.js) */ },
  potPlant(g, M, r, kind) { g.lathe([[0.16, 0], [0.26, 0.1], [0.3, 0.42], [0.33, 0.48]], 10, { m: M, c: 0xb5673a, j: 0.03 }); g.cyl(0.29, 0.29, 0.03, 10, { m: M, at: [0, 0.45, 0], c: 0x4a3420 });
    if (kind === 'papyrus') { for (let i = 0; i < 9; i++) { const a = i * 2.4, l = 1.1 + r() * 0.5, tx = Math.cos(a) * 0.18, tz = Math.sin(a) * 0.18; g.cyl(0.012, 0.018, l, 3, { m: M, at: [tx * 0.5, 0.45 + l / 2, tz * 0.5], rz: tx * 0.6, rx: -tz * 0.6, c: 0x5f8a3a, sw: 0.4 }); g.sph(0.13, 6, 3, { m: M, at: [tx * 1.4, 0.45 + l, tz * 1.4], s: [1, 0.45, 1], c: 0x7aa04a, sw: 0.7 }); } }
    else { g.cyl(0.04, 0.06, 1.1, 5, { m: M, at: [0, 1.0, 0], c: 0x7a5a3a }); for (let i = 0; i < 7; i++) { const a = i * PI * 2 / 7; g.box(0.16, 0.02, 0.85, { m: M, at: [Math.cos(a) * 0.36, 1.48, Math.sin(a) * 0.36], ry: -a + PI / 2, rx: 0.5, c: [0x4f7a32, 0x5f8a3a][i % 2], sw: 0.8 }); } } },
  chestEg(g, M) { g.box(0.9, 0.5, 0.55, { m: M, at: [0, 0.32, 0], c: 0x7a5232, j: 0.02 }); g.box(0.95, 0.1, 0.6, { m: M, at: [0, 0.6, 0], c: 0x6a4428 }); for (const s of [1, -1]) g.box(0.06, 0.08, 0.06, { m: M, at: [s * 0.4, 0.04, 0], c: 0x4a3020 });
    g.box(0.9, 0.08, 0.02, { m: M, at: [0, 0.45, 0.28], c: (x) => [LAPIS, GOLD, OCHRE][Math.floor((x + 1) * 6) % 3], j: 0 }); g.box(0.1, 0.1, 0.03, { m: M, at: [0, 0.5, 0.29], c: GOLD }); },
  senet(g, M) { g.box(1.1, 0.4, 0.5, { m: M, at: [0, 0.2, 0], c: 0x8a6440, j: 0.02 }); g.box(1.04, 0.03, 0.36, { m: M, at: [0, 0.415, 0], c: (x, y, z) => ((Math.floor((x + 0.52) / 0.104) + Math.floor((z + 0.18) / 0.12)) % 2 ? 0xe8d8b0 : 0xb89060), j: 0 });
    for (let i = 0; i < 5; i++) { g.cyl(0.03, 0.035, 0.07, 6, { m: M, at: [-0.46 + i * 0.21, 0.46, -0.12], c: 0x2a1a10 }); g.cyl(0.03, 0.035, 0.05, 6, { m: M, at: [-0.36 + i * 0.21, 0.45, 0.12], c: 0xf0e8d0 }); }
    for (let i = 0; i < 4; i++) g.box(0.12, 0.01, 0.02, { m: M, at: [0.42, 0.44, -0.15 + i * 0.05], c: i % 2 ? 0x3a2a1a : 0xf0e0c0 }); },
  /* v23 camp furniture by the morning fire (the opening: Joseph sits on the log instead of crouching on the bare ground) */
  logSeat(g,M){ GG.CampProps.seat(g,M); },
  fireWood(g,M,r){ GG.CampProps.woodpile(g,M,r); },
  cookTripod(g,M){ GG.CampProps.tripod(g,M,.767); },
  sheepskinRug(g, M, r) { // v29 a woven sleeping mat: bands of madder, ochre and blue with a fringe at each end
    g.surf((u, v) => [(u - 0.5) * 1.5, 0.028 + 0.014 * Math.sin(u * 9) * Math.sin(v * 5), (v - 0.5) * 0.86], 30, 6, { m: M, flip: true, c: (x, y, z) => { const t = Math.abs(x) / 0.75, b = Math.floor(t * 9.99); return [0xb98f5a, 0xb98f5a, 0x9a4030, 0xd8b070, 0x3f5a78, 0xd8b070, 0x9a4030, 0xb98f5a, 0x6a3428, 0xd8b070][b]; }, j: 0.03 });
    for (let i = 0; i < 26; i++) { const s = i % 2 ? 1 : -1, z = (Math.floor(i / 2) - 6) * 0.066; g.box(0.09, 0.012, 0.022, { m: M, at: [s * 0.785, 0.02, z], c: 0xe0c896, j: 0.05 }); } },
  waterSkin(g, M, r) { // a goatskin of water slung from a little three-pole stand, sweating in the shade
    for (let i = 0; i < 3; i++) { const a = i * PI * 2 / 3; g.cyl(0.016, 0.02, 1.25, 4, { m: M, at: [Math.cos(a) * 0.2, 0.6, Math.sin(a) * 0.2], ry: -a, rz: 0.17, c: 0x7a5a3a }); }
    g.cyl(0.006, 0.006, 0.18, 3, { m: M, at: [0, 1.06, 0], c: 0x8a7a5a });
    g.surf((u, v) => { const a = u * PI * 2, y = 0.55 + v * 0.42, bulge = Math.sin(v * PI) * (0.16 - v * 0.05) + 0.02; return [Math.cos(a) * bulge * 1.15, y - Math.max(0, Math.cos(a)) * 0.04 * Math.sin(v * PI), Math.sin(a) * bulge * 0.8]; }, 14, 6, { m: M, c: (x, y) => (y > 0.92 ? 0x3a2a1a : 0x6e4a2e), j: 0.06 });
    for (const s of [1, -1]) g.cyl(0.03, 0.02, 0.12, 5, { m: M, at: [s * 0.14, 0.62, 0.05], rz: s * 0.9, c: 0x5e3e26 }); },
  quern(g, M, r) { // a saddle quern: the long lower stone, the rubbing stone, a spill of grain and a basket
    g.box(0.62, 0.14, 0.34, { m: M, at: [0, 0.07, 0], rx: 0.08, taper: 0.9, c: 0x8a8278, j: 0.06 }); g.box(0.5, 0.02, 0.24, { m: M, at: [0, 0.155, 0], rx: 0.08, c: 0xa09888, j: 0.04 });
    g.sph(0.09, 7, 5, { m: M, at: [0.06, 0.2, 0], s: [1.4, 0.55, 0.9], c: 0x6e6a62, flat: true });
    for (let i = 0; i < 16; i++) g.sph(0.012, 3, 2, { m: M, at: [0.3 + r() * 0.12, 0.03, (r() - 0.5) * 0.2], c: 0xd8b878, j: 0.1 });
    g.lathe([[0.1, 0], [0.16, 0.04], [0.18, 0.14], [0.17, 0.15]], 10, { m: M, at: [-0.48, 0, 0.08], c: (x, y) => (Math.floor(y * 40) % 2 ? 0xb8925a : 0x9a7444) }); g.cyl(0.15, 0.15, 0.03, 10, { m: M, at: [-0.48, 0.12, 0.08], c: 0xe0c890 }); },
  loomUp(g, M, r) { // an upright loom: two posts and a beam, warp threads weighted with clay rings, a band of striped cloth begun at the top
    for (const s of [1, -1]) g.cyl(0.035, 0.04, 1.9, 6, { m: M, at: [s * 0.62, 0.95, 0], rx: -0.12, c: 0x6a4a30 });
    g.cyl(0.03, 0.03, 1.36, 6, { m: M, at: [0, 1.84, -0.11], rz: PI / 2, c: 0x7a5636 });
    const cols = [0xb3472e, 0xe8dcc0, 0x2e4a78, 0xe8dcc0, 0xd4a238];
    for (let i = 0; i < 12; i++) { const y = 1.79 - i * 0.05; g.box(1.16, 0.05, 0.02, { m: M, at: [0, y, -0.11 + (1.84 - y) * 0.12], rx: -0.12, c: cols[i % cols.length], j: 0.03 }); }
    for (let i = 0; i < 22; i++) { const x = -0.55 + i * 0.052; g.cyl(0.003, 0.003, 0.72, 3, { m: M, at: [x, 0.84, 0.03], rx: -0.12, c: 0xe8dcc0, j: 0 }); g.cyl(0.03, 0.03, 0.035, 6, { m: M, at: [x, 0.44, 0.08], rx: PI / 2, c: 0x9a6a46, j: 0.08 }); } },
  herbRack(g, M, r) { // a rail between two forked sticks, bundles of herbs and a fleece hung to dry
    for (const s of [1, -1]) { g.cyl(0.025, 0.03, 1.45, 5, { m: M, at: [s * 0.8, 0.72, 0], c: 0x6a4c30 }); g.cyl(0.015, 0.02, 0.2, 4, { m: M, at: [s * 0.8 + 0.05, 1.47, 0], rz: -0.5, c: 0x6a4c30 }); }
    g.cyl(0.02, 0.02, 1.7, 5, { m: M, at: [0, 1.42, 0], rz: PI / 2, c: 0x7a5a3a });
    for (let i = 0; i < 5; i++) { const x = -0.6 + i * 0.22; g.cyl(0.004, 0.004, 0.1, 3, { m: M, at: [x, 1.36, 0], c: 0x8a7a5a }); g.lathe([[0.005, 0.95], [0.05, 1.08], [0.035, 1.24], [0.012, 1.31]], 6, { m: M, at: [x, 0, 0], c: [0x6e8a3a, 0x8a9a4a, 0x5a7a32, 0xa08a3a, 0x7a8a42][i], j: 0.08 }); }
    g.surf((u, v) => [0.15 + u * 0.55, 1.4 - v * 0.75, 0.03 + 0.04 * Math.sin(u * 9 + v * 4)], 8, 6, { m: M, c: 0xece2c8, ds: true, j: 0.05 }); },
  stool(g, M) { g.box(0.42, 0.06, 0.36, { m: M, at: [0, 0.42, 0], c: 0x8a6440 }); for (const [x, z] of [[-0.16, -0.13], [0.16, -0.13], [-0.16, 0.13], [0.16, 0.13]]) g.cyl(0.025, 0.03, 0.4, 4, { m: M, at: [x, 0.2, z], rz: x * 0.6, c: 0x6a4a30 }); },
  banner(g, M, r, h, col) { h = h || 2.2; g.box(0.04, 0.04, 1.0, { m: M, at: [0, h + 0.4, 0], c: 0x6a4a30 }); g.box(0.015, h, 0.9, { m: M, at: [0.02, h / 2 + 0.4, 0], c: (x, y) => { const k = Math.floor((y + h) * 3.2) % 6; return k === 0 ? (col || LAPIS) : k === 3 ? OCHRE : LINEN; }, j: 0 }); },
  scribeDesk(g, M) { g.box(1.2, 0.06, 0.6, { m: M, at: [0, 0.48, 0], c: 0x8a6440 }); for (const [x, z] of [[-0.5, -0.22], [0.5, -0.22], [-0.5, 0.22], [0.5, 0.22]]) g.cyl(0.03, 0.03, 0.46, 4, { m: M, at: [x, 0.24, z], c: 0x6a4a30 });
    g.box(0.55, 0.005, 0.32, { m: M, at: [-0.15, 0.515, 0], c: 0xf0e4c0, j: 0 }); g.cyl(0.04, 0.04, 0.34, 8, { m: M, at: [-0.45, 0.55, 0], rx: PI / 2, c: 0xe8d8b0 }); g.cyl(0.04, 0.04, 0.34, 8, { m: M, at: [0.14, 0.55, 0], rx: PI / 2, c: 0xe8d8b0 });
    g.box(0.24, 0.02, 0.06, { m: M, at: [0.38, 0.52, 0.12], c: 0x9a7a4a }); g.cyl(0.018, 0.018, 0.01, 6, { m: M, at: [0.33, 0.535, 0.12], c: 0x101010 }); g.cyl(0.018, 0.018, 0.01, 6, { m: M, at: [0.42, 0.535, 0.12], c: 0xb02a1a });
    for (let i = 0; i < 3; i++) g.cyl(0.004, 0.004, 0.26, 3, { m: M, at: [0.38, 0.53, -0.08 + i * 0.03], rz: PI / 2, c: 0xc8b070 });
    for (let i = 0; i < 4; i++) g.cyl(0.035, 0.035, 0.36, 7, { m: M, at: [-0.7 - (i % 2) * 0.08, 0.05 + Math.floor(i / 2) * 0.07, -0.1 + i * 0.07], rz: PI / 2, c: 0xe0d0a8 }); },
  bedEg(g, M) { g.box(1.9, 0.08, 0.8, { m: M, at: [0, 0.38, 0], c: 0x7a5232 }); g.box(1.85, 0.1, 0.75, { m: M, at: [0, 0.46, 0], c: LINEN, j: 0.02 }); for (const [x, z] of [[-0.85, -0.32], [0.85, -0.32], [-0.85, 0.32], [0.85, 0.32]]) g.cyl(0.04, 0.05, 0.36, 5, { m: M, at: [x, 0.18, z], c: 0x5a3a24 });
    g.box(0.2, 0.06, 0.3, { m: M, at: [-0.75, 0.53, 0], c: 0x8a6440 }); g.cyl(0.11, 0.11, 0.3, 8, { m: M, at: [-0.75, 0.66, 0], rx: PI / 2, s: [1, 1, 0.6], c: 0x9a7448 }); g.box(1.0, 0.04, 0.78, { m: M, at: [0.4, 0.53, 0], c: (x) => Math.floor((x + 2) * 5) % 2 ? 0xb3472e : 0xd8c49a }); },
  blanket(g, M, r, c) { g.box(1.5, 0.05, 0.7, { m: M, at: [0.1, 0.13, 0], c: (x) => Math.floor((x + 2) * 4) % 3 === 0 ? (c || 0x8a3a2a) : 0xc8b490, j: 0.06 }); g.cyl(0.1, 0.1, 0.55, 6, { m: M, at: [-0.75, 0.16, 0], rx: PI / 2, c: 0xa89070 }); },
  loaves(g, M, r, n) { n = n || 5; for (let i = 0; i < n; i++) g.sph(0.1, 7, 4, { m: M, at: [(i - (n - 1) / 2) * 0.22, 0.04, (i % 2) * 0.12], s: [1.1, 0.5, 1.1], c: [0xc8904a, 0xb87a3a][i % 2], j: 0.03 });
    g.cyl(0.16, 0.12, 0.08, 10, { m: M, at: [0.5, 0.04, -0.12], c: 0xb5673a }); for (let i = 0; i < 6; i++) g.sph(0.04, 5, 3, { m: M, at: [0.45 + (i % 3) * 0.05, 0.1, -0.15 + Math.floor(i / 3) * 0.06], c: [0x6a3a5a, 0x5a2a4a][i % 2] }); },
  fruitBowl(g, M) { g.lathe([[0.02, 0], [0.18, 0.04], [0.24, 0.12]], 10, { m: M, c: 0x2f8a77 }); for (let i = 0; i < 7; i++) { const a = i * 0.9; g.sph(0.06, 6, 4, { m: M, at: [Math.cos(a) * 0.1, 0.12 + (i % 2) * 0.04, Math.sin(a) * 0.1], c: [0x6a3a5a, 0xd8a040, 0x8a2a2a, 0x7aa04a][i % 4] }); } },
  hangRack(g, M) { for (const s of [1, -1]) g.cyl(0.04, 0.05, 2.0, 5, { m: M, at: [s * 0.9, 1.0, 0], c: 0x6a4a30 }); g.cyl(0.03, 0.03, 2.0, 5, { m: M, at: [0, 1.95, 0], rz: PI / 2, c: 0x7a5a3a });
    for (let i = 0; i < 7; i++) { const x = -0.75 + i * 0.25; g.cyl(0.004, 0.004, 0.3, 3, { m: M, at: [x, 1.8, 0], c: 0xc8b070 }); if (i % 3 === 1) g.box(0.06, 0.35, 0.02, { m: M, at: [x, 1.5, 0], c: 0x9a9a8a });
      else for (let k = 0; k < 3; k++) g.sph(0.055, 5, 4, { m: M, at: [x + (k - 1) * 0.04, 1.62 - k * 0.07, 0.02], s: [1, 1.15, 1], c: i % 3 === 0 ? 0xd8b070 : 0xf0e8e0 }); } },
  baskets(g, M, r, n) { n = n || 3; for (let i = 0; i < n; i++) { const x = (i - (n - 1) / 2) * 0.62; g.lathe([[0.19, 0], [0.24, 0.05], [0.28, 0.14], [0.285, 0.24], [0.275, 0.32], [0.288, 0.335], [0.285, 0.355], [0.262, 0.355], [0.25, 0.29]], 18, { m: M, at: [x, 0, (i % 2) * 0.2], wicker: 1, c: (xx, y) => y > 0.19 && y < 0.235 ? [0x8a3a2a, 0x3a5a6a, 0x6a4a2a][i % 3] : y > 0.325 ? 0xa8824a : 0xc8a465, j: 0 });
    g.sph(0.255, 14, 6, { m: M, at: [x, 0.29, (i % 2) * 0.2], s: [1, 0.3, 1], c: [0xe2cfa0, 0xd8b060, 0x6a4a6a][i % 3], corn: i % 3 < 2 ? 1 : 0 }); } },
  woodStack(g, M, r) { for (let i = 0; i < 9; i++) g.cyl(0.06, 0.07, 0.9, 5, { m: M, at: [(i % 4) * 0.13 - 0.2 + Math.floor(i / 4) * 0.06, 0.06 + Math.floor(i / 4) * 0.11, 0], rx: PI / 2, ry: (r() - 0.5) * 0.2, c: [0x6a4a30, 0x7a5a3a][i % 2], j: 0.05 }); },
  jugBowl(g, M) { g.lathe([[0.05, 0], [0.13, 0.08], [0.14, 0.25], [0.07, 0.38], [0.06, 0.44], [0.08, 0.46]], 9, { m: M, c: 0xa86a42, j: 0.04 }); g.lathe([[0.02, 0], [0.12, 0.03], [0.14, 0.08]], 9, { m: M, at: [0.32, 0, 0.1], c: 0x8a5a3a }); g.sph(0.06, 5, 3, { m: M, at: [0.32, 0.05, 0.1], s: [1.4, 0.4, 1.4], c: 0xc89a5a }); },
  fan(g, M) { /* v50 an ostrich-feather fan: thin separate sticks read as an open white hand */ g.cyl(0.025, 0.03, 2.2, 6, { m: M, at: [0, 1.1, 0], c: GOLD });
    for (let i = 0; i < 13; i++) { const a = (i - 6) * 0.225, s = Math.sin(a), c = Math.cos(a); g.sph(1, 8, 6, { m: M, at: [s * 0.4, 2.2 + c * 0.4, i % 2 ? 0.012 : -0.012], rz: -a, s: [0.075, 0.27, 0.014], c: 0xf6f0e2, j: 0.01 }); g.sph(1, 8, 6, { m: M, at: [s * 0.63, 2.2 + c * 0.63, i % 2 ? 0.014 : -0.014], rz: -a, s: [0.066, 0.075, 0.018], c: i % 2 ? 0x2c5aa0 : 0xb3472e, j: 0.01 }); }
    g.cyl(0.21, 0.21, 0.05, 20, { m: M, at: [0, 2.2, 0], rx: Math.PI / 2, c: GOLD }); g.cyl(0.16, 0.16, 0.065, 20, { m: M, at: [0, 2.2, 0], rx: Math.PI / 2, c: LAPIS }); g.sph(0.06, 8, 6, { m: M, at: [0, 2.2, 0.03], c: GOLD }); },
  offering(g, M) { ENVX.tableEg(g, M); for (let i = 0; i < 3; i++) g.sph(0.1, 7, 4, { m: M, at: [-0.55 + i * 0.22, 0.88, -0.1], s: [1.1, 0.5, 1.1], c: 0xc8904a }); g.lathe([[0.02, 0.84], [0.18, 0.88], [0.22, 0.96]], 10, { m: M, at: [0.2, 0, 0], c: 0x2f8a77 });
    for (let i = 0; i < 5; i++) g.sph(0.06, 6, 4, { m: M, at: [0.16 + (i % 3) * 0.06, 0.98, -0.05 + Math.floor(i / 3) * 0.08], c: [0xd8a040, 0x8a2a2a, 0x7aa04a][i % 3] });
    for (let i = 0; i < 3; i++) { g.cyl(0.008, 0.008, 0.4, 3, { m: M, at: [0.65, 1.0, -0.2 + i * 0.12], c: 0x5f8a3a }); g.sph(0.06, 6, 3, { m: M, at: [0.65, 1.22, -0.2 + i * 0.12], s: [1, 0.7, 1], c: [0xf0f0f8, 0x8aa0e0, 0xf0e0f0][i] }); }
    g.lathe([[0.03, 0.84], [0.09, 0.9], [0.1, 0.98]], 8, { m: M, at: [-0.7, 0, 0.2], c: 0x6a5a3a }); },
  ampRack(g, M) { g.box(1.8, 0.08, 0.5, { m: M, at: [0, 0.3, 0], c: 0x7a5a3a }); for (let i = 0; i < 4; i++) { g.lathe([[0.02, -0.3], [0.12, -0.15], [0.16, 0.2], [0.07, 0.42], [0.08, 0.5]], 9, { m: M, at: [-0.66 + i * 0.44, 0.62, 0], c: [0xc8865a, 0xb5673a][i % 2] }); } },
});
function furnish(P, W) {
  // Potiphar's great hall (the portico): rug, lamps, wall hangings, plants, a scribe's desk, a game of senet, a chest
  P('rugEg', -30.4, 38.9, { args: [7.4, 6.4] }); P('rugEg', -35.8, 42.4, { ry: PI / 2, args: [2.4, 3.2, TURQ, LINEN] });
  for (const x of [-39.4, -17.2]) P('lampStand', x, 38.6, { col: { r: 0.22, h: 1.6 } });
  for (const x of [-38.9, -19.2]) P('banner', x, 37.65, /* v18.40 moved off the wall's end so the side wall no longer cuts it */ { ry: PI / 2, args: [2.3, x < -28 ? LAPIS : TURQ] });
  P('potPlant', -40.1, 44.6, { args: ['palm'], col: { r: 0.32, h: 1 } }); P('potPlant', -16, 44.6, { args: ['palm'], col: { r: 0.32, h: 1 } }); P('potPlant', -39.9, 38.4, { args: ['papyrus'] });
  P('scribeDesk', -17.8, 44.9, { ry: PI, col: { w: 1.2, d: 0.6, h: 0.6 } }); P('stool', -17.8, 44.1);
  P('senet', -33, 44.4, { col: { w: 1.1, d: 0.5, h: 0.5 } }); P('stool', -33, 45.2); P('stool', -33, 43.6);
  P('chestEg', -40.2, 41, { ry: PI / 2, col: { w: 0.6, d: 0.9, h: 0.7, a: 0 } }); P('fruitBowl', -22.4, 40.3, { dy: 0.84 }); P('oilLamp', -21.4, 40.5, { dy: 0.84 });
  // servants' quarters: bedding, a lamp, water and baskets
  [0x8a3a2a, 0x2c5aa0, 0x3e8a66, 0x7a3a6a].forEach((c, i) => P('blanket', -47.6, 46 + i * 3.4, { ry: PI / 2, args: [c] }));
  P('jugBowl', -43.4, 47.4); P('jugBowl', -43.4, 54.2, { ry: 1 }); P('lampStand', -43.2, 50.8, { col: { r: 0.22, h: 1.6 } }); P('baskets', -43.4, 58, { ry: PI / 2, args: [2] }); P('chestEg', -43.6, 44.6, { ry: -PI / 2 });
  // the kitchen: bread on the table, a drying rack, grain baskets, firewood by the oven
  P('loaves', -9.2, 45.4, { ry: PI / 2, dy: 0.84 }); P('oilLamp', -9.2, 46.1, { ry: 2.4, dy: 0.84 }); P('hangRack', -8.3, 42.9, { ry: PI / 2, col: { w: 0.2, d: 2, h: 2, a: PI / 2 } });
  P('baskets', -12.6, 41.6, { args: [3] }); P('woodStack', -8.5, 41.5, { ry: 0.3 }); P('stool', -10.4, 44.1);
  // the storeroom (곳간): stacked sacks, an amphora rack and the steward's tally desk
  P('ampRack', -12.5, 66.6, { col: { w: 1.8, d: 0.5, h: 1.2 } }); P('sacks', -10.4, 64.2); P('scribeDesk', -14.4, 62.2, { ry: PI / 2 }); P('oilLamp', -14.4, 62.6, { dy: 0.52 });
  // Joseph's cell: a jug and bowl, a lamp on a ledge, a blanket on the straw
  P('jugBowl', -16.4, -8.9, { ry: 2 }); P('oilLamp', -20.7, -9.2, { dy: 0.02 }); P('blanket', -19.6, -8.2, { args: [0x6a5a4a] });
  // the other cells: straw and a water jug in each
  for (let i = 0; i < 4; i++) { const cx = -32.75 - 11 + (i + 0.5) * 5.5; P('straw', cx - 1.5, -8.7, { ry: PI / 2 + 0.2 }); P('jugBowl', cx + 1.7, -9.1, { ry: i }); }
  // Pharaoh's hall: a long runner to the throne, lamps, papyrus in pots, feather fans by the throne
  P('rugEg', -30, -160, { ry: PI / 2, args: [24, 2.4, OCHRE, LINEN] });
  for (let i = 0; i < 4; i++) for (const s of [1, -1]) P('lampStand', -30 + s * 3.2, -150 - i * 6, { col: { r: 0.22, h: 1.6 } });
  for (const s of [1, -1]) { P('potPlant', -30 + s * 5.6, -171.6, { args: ['papyrus'], col: { r: 0.32, h: 1 } }); P('fan', -30 + s * 1.6, -178.2, { y: padH(-30, -176) + 1.1 }); P('offering', -30 + s * 3.6, -175.2, { ry: PI / 2, y: padH(-30, -176) + 1.1 }); }
  // the temple of On: an offering table, lamps and papyrus
  P('offering', 12, -103.6, { col: { w: 1.8, d: 0.8, h: 0.9 } }); P('lampStand', 9.4, -104, { col: { r: 0.22, h: 1.6 } }); P('lampStand', 14.6, -104, { col: { r: 0.22, h: 1.6 } }); P('potPlant', 7.2, -100.4, { args: ['papyrus'] }); P('potPlant', 16.8, -100.4, { args: ['papyrus'] });
}
