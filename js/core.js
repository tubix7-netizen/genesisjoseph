/* 약속의 길 — engine core: math, noise, geometry builder, WebGL2 renderer */
'use strict';
window.G = window.G || {};
(function (G) {
/* v61 the look table (Breath-of-the-Wild direction). ONE place: every value scales one change and 0 leaves the old formula exactly as it was.
   ?gfx=0 (or on:0) = the old picture, bit for bit. window.__GFX = {name: value}, set before this file runs, overrides. (Also read in the mesh worker: no DOM here.)
   shade  = shade is the thing's own colour in a lighter, cool light (lilac on cream, rose-violet on sand, blue on white) instead of grey
   bounce = warm light thrown up by the sunlit ground onto walls and undersides      room  = a warm, readable light under a roof (js/game.js sets scene.indoor)
   flat   = plaster, brick and wood lose most of their brush noise                    ground= sand and bare earth: soft patches, no mud at a low sun
   cel    = people and animals: two clear values with a soft edge, clean light cloth  rim   = a thin rim of light on the far edge of a body
   ink/ao = the drawn line and the contact shade of js/post.js (thinner, in the colour of what lies under it)
   dream  = how much of shade, bounce, ground and cel reaches the dream and vision lands (their moods are painted light: mostly left alone)
   sGain, sViolet, sVeil, bK: the numbers behind shade and bounce (level of the shade light, its violet, the sky veil laid into it, strength of the bounce). */
const GFX = G.GFX = { on: 1, skin: 1, shade: 1, bounce: 1, room: 1, flat: 1, ground: 1, cel: 1, rim: 1, ink: 1, ao: 1, dream: 0.3, sGain: 1.12, sViolet: 1, sVeil: 1, bK: 1,
  /* v62 part two: water = clear stylised water (colour by depth, calm far water, the sun's road, a foam line, the sky in it) · caustic = the net of light on a shallow bed
     air = the distance fades into the colour the sky has in that direction, low land hazier than heights, clean far ridges · hours = the colour script by hour (js/world.js)
     cloud = clouds with a lit edge and a cool underside, a soft sun with a wide glow · grass = blades that grow out of the ground's own colour · glow = the soft glow of js/post.js */
  water: 1, caustic: 1, air: 1, hours: 1, cloud: 1, grass: 1, glow: 1,
  /* v63 part three: atmo = ONE model of the air (js/world.js G.Atmo) gives the colour of sun, moon, sky, shade and distance at every hour; 0 = the keys of part two alone
     turb = haze in the air, x the place's own (1 = as set) · aSunSat, aSkySat = how much of the model's colour the light and the sky take (1 = all)
     aGold = the low sun weighs more against the sky (aHold: and keeps its strength until it touches the rim of the land) · aShade = the sky's light sinks a little when the sun is low (gold light, blue-violet shade)
     aAmb = how much of the sky's own colour is in the shade · aDir = the rim of the sky toward the light and away from it · aWarm = faces turned to that side of the sky
     aExt = blue fades first with distance · aHalo = the glow of haze round the sun · aMist = mist in the low land at dawn · road = the sun's road on water · shaft = rays of light */
  atmo: 1, turb: 1, aSunSat: 0.82, aSkySat: 1.3, aGold: 0.32, aHold: 0.4, aShade: 0.26, aAmb: 0.4, aDir: 1, aWarm: 0.5, aExt: 1, aHalo: 0.75, aMist: 1, road: 1, shaft: 1,
  /* v64 part 3b, shadows and lights: soft = soft shadows (tight at the caster's foot, wider with the distance to it; they thin out toward the rim of the map; 0 = the old four taps)
     pen = how fast the edge widens and how wide it gets, x · fringe = a thin warm edge where sun meets shade on pale ground · lowSh = the lowest tier gets a small shadow map too (0 = none, as before)
     lamp = every flame its own colour, a long soft reach, lamps that burn in films and in dim rooms (0 = one colour, as before) · halo = the soft glow one sees round a flame */
  soft: 1, pen: 1, fringe: 1, lowSh: 1, lamp: 1, halo: 1, moonSh: 1,
  /* v65 part 3b finished and part four: cshadow = cloud shadows one sees, on every tier (0 = the faint old ones) */
  cshadow: 1, beam: 1, window: 1, moonCool: 1, flames: 1,
  /* v66 fireSoft = pale cloth beside a fire takes its colour, not a white glare (0 = as before) */
  fireSoft: 1,
  /* v66 live = pollen, falling leaves, sand streams, dawn mist on the river, fireflies (js/livingair.js) */
  live: 1,
  /* mirror = fires and lamps lie on the water as long trembling streaks */
  mirror: 1,
  /* wall = courses of mud brick where the plaster has come away (walls built with the code b: -3, footings -3.2, well-kept white walls -2.8: whole, only the courses press through) */
  wall: 1,
  /* wood = grain, boards and joints on everything of wood (GB box/cyl in a wooden colour, or o.grain) */
  wood: 1,
  /* v68 land = sand, soil, dry mud, limestone, layered cliff and bark near the eye, from the painted atlas assets/land.webp (height and tone; docs/출처.md) · lens = crops and loose things thin out right before the lens */
  land: 1, lens: 1,
  /* ridge = buttresses, gullies and layers of stone on the far ranges (js/vista.js) */
  ridge: 1,
  /* skies = heaped clouds in two depths with lit lobes and blue shade, brushed streaks high up, the bands of colour of a low sun, a field of stars and a moon with a face (0 = the clouds of v62) */
  skies: 1,
  /* turf = what lies on the ground: the torn edge of a road with tongues of grass, its ruts and worn middle, pale and damp earth in big patches, strokes of blades and drifts of flowers on the meadow (G.WAYS = the roads, js/ep_joseph.js) */
  turf: 1,
  /* clump = grass gathers in tufts and near blades are fuller · gust = a gust is seen to run over grass and corn · under = leaves and flowers round the foot of trees (js/fieldplants.js; read when a land is built) */
  clump: 1, gust: 1, under: 1,
  /* roomShaft = beams, motes and sun patches from windows and doorways (js/shafts.js) */
  roomShaft: 1,
  /* flame = a fire has a flame with a shape, over the simulated puffs (js/firesim.js) */
  flame: 1,
  /* gloss = gold and brass shine */
  gloss: 1,
  /* weave = linen, wool and leather show their own surface near the eye, cloth falls in soft folds (people and what they wear; assets/look/weave.webp, docs/출처.md) */
  weave: 1,
  /* worn = lived-in walls: splashed mud along the foot, warm brick showing where the plaster has come away, repaired patches, streaks of rain (the height over the ground comes with the wall, see _emit) */
  worn: 1,
  /* reflect = the scene lies mirrored on the water (mirrorPass: drawn once more from below into a small picture; 0 = the water shows the sky alone) */
  reflect: 1,
  /* castLens = a shadow that cannot fall into the picture is not drawn (0 = every one is) */
  castLens: 1,
  /* fire2 = the drawn fire: a flame of tongues that lick, part and tear off at the tip, in two or three sheets; coals that glow in patches; few sparks in curls and a thin smoke;
     and its light: a round warm pool in two or three soft steps that breathes and wanders with the flame, a warm and a blue side on whoever stands by it (0 = the fire of v66)
     fireSh = the strongest fire close by throws long soft shadows that sway with the flame (0 = none; never on 「낮음」) */
  fire2: 1, fireSh: 1,
  /* v72 sand2 = soft sand: broad warm light with a long turn into rose-violet shade, the wind's ripples (a hand apart near the eye, a man's length apart farther off) that bend, join and fork, a few grains that flash at a low sun; no spots, no cut straws
     dunes = the painted form of dunes on the open desert (their light only; the real heights at the rim of the land stay) · flow = thin streams of sand that slide over the ground · gust2 = a curtain of dust that passes now and then (js/sandwind.js)
     prints = footprints in sand that the wind fills again · edge = grass meets earth and sand in tufts and islands, dry ground is a soft wash with real tufts, trodden ground of towns (0 = today's picture) */
  sand2: 1, dunes: 1, flow: 1, gust2: 1, prints: 1, edge: 1 }; /* flames = whatever burns gives light (js/firesim.js tells where) · /* moonCool = silver-blue moonlight on the ground from the first hour of the night */ /* window = houses light their windows at dusk, one after another (js/doors.js) · beam = the sun's rays gathered into a few soft beams through trees, colonnades and awnings (0 = the even glow of part three) */ /* moonSh = shadows by moonlight through the whole night */
try { if (typeof window !== 'undefined' && window.__GFX) Object.assign(GFX, window.__GFX); if (typeof location !== 'undefined' && /[?&]gfx=0\b/.test(location.search)) GFX.on = 0; } catch (e) { }
// ------------------------------------------------------------------ math
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const angDiff = (a, b) => Math.atan2(Math.sin(b - a), Math.cos(b - a));
function m4() { const m = new Float32Array(16); m[0] = m[5] = m[10] = m[15] = 1; return m; }
function m4id(m) { m.fill(0); m[0] = m[5] = m[10] = m[15] = 1; return m; }
function m4mul(o, a, b) {
  const a00 = a[0], a01 = a[1], a02 = a[2], a03 = a[3], a10 = a[4], a11 = a[5], a12 = a[6], a13 = a[7],
    a20 = a[8], a21 = a[9], a22 = a[10], a23 = a[11], a30 = a[12], a31 = a[13], a32 = a[14], a33 = a[15];
  for (let i = 0; i < 4; i++) {
    const b0 = b[i * 4], b1 = b[i * 4 + 1], b2 = b[i * 4 + 2], b3 = b[i * 4 + 3];
    o[i * 4] = b0 * a00 + b1 * a10 + b2 * a20 + b3 * a30;
    o[i * 4 + 1] = b0 * a01 + b1 * a11 + b2 * a21 + b3 * a31;
    o[i * 4 + 2] = b0 * a02 + b1 * a12 + b2 * a22 + b3 * a32;
    o[i * 4 + 3] = b0 * a03 + b1 * a13 + b2 * a23 + b3 * a33;
  }
  return o;
}
function m4persp(o, fovy, asp, n, f) {
  const t = 1 / Math.tan(fovy / 2), nf = 1 / (n - f); o.fill(0);
  o[0] = t / asp; o[5] = t; o[10] = (f + n) * nf; o[11] = -1; o[14] = 2 * f * n * nf; return o;
}
function m4ortho(o, l, r, b, t, n, f) {
  const lr = 1 / (l - r), bt = 1 / (b - t), nf = 1 / (n - f); o.fill(0);
  o[0] = -2 * lr; o[5] = -2 * bt; o[10] = 2 * nf; o[12] = (l + r) * lr; o[13] = (t + b) * bt; o[14] = (f + n) * nf; o[15] = 1; return o;
}
/* v52 the picture may lean a little when something hits (S.roll, radians) */
let UPZ = 0; const upX = S => { const dx = S.target[0] - S.cam[0], dz = S.target[2] - S.cam[2], l = Math.hypot(dx, dz) || 1, k = Math.tan(S.roll); UPZ = dx / l * k; return -dz / l * k; };
function m4look(o, ex, ey, ez, cx, cy, cz, ux, uy, uz) {
  let z0 = ex - cx, z1 = ey - cy, z2 = ez - cz; let l = Math.hypot(z0, z1, z2) || 1; z0 /= l; z1 /= l; z2 /= l;
  let x0 = uy * z2 - uz * z1, x1 = uz * z0 - ux * z2, x2 = ux * z1 - uy * z0; l = Math.hypot(x0, x1, x2) || 1; x0 /= l; x1 /= l; x2 /= l;
  const y0 = z1 * x2 - z2 * x1, y1 = z2 * x0 - z0 * x2, y2 = z0 * x1 - z1 * x0;
  o[0] = x0; o[1] = y0; o[2] = z0; o[3] = 0; o[4] = x1; o[5] = y1; o[6] = z1; o[7] = 0; o[8] = x2; o[9] = y2; o[10] = z2; o[11] = 0;
  o[12] = -(x0 * ex + x1 * ey + x2 * ez); o[13] = -(y0 * ex + y1 * ey + y2 * ez); o[14] = -(z0 * ex + z1 * ey + z2 * ez); o[15] = 1; return o;
}
function m4inv(o, a) {
  const a00 = a[0], a01 = a[1], a02 = a[2], a03 = a[3], a10 = a[4], a11 = a[5], a12 = a[6], a13 = a[7],
    a20 = a[8], a21 = a[9], a22 = a[10], a23 = a[11], a30 = a[12], a31 = a[13], a32 = a[14], a33 = a[15];
  const b00 = a00 * a11 - a01 * a10, b01 = a00 * a12 - a02 * a10, b02 = a00 * a13 - a03 * a10, b03 = a01 * a12 - a02 * a11,
    b04 = a01 * a13 - a03 * a11, b05 = a02 * a13 - a03 * a12, b06 = a20 * a31 - a21 * a30, b07 = a20 * a32 - a22 * a30,
    b08 = a20 * a33 - a23 * a30, b09 = a21 * a32 - a22 * a31, b10 = a21 * a33 - a23 * a31, b11 = a22 * a33 - a23 * a32;
  let det = b00 * b11 - b01 * b10 + b02 * b09 + b03 * b08 - b04 * b07 + b05 * b06; if (!det) return null; det = 1 / det;
  o[0] = (a11 * b11 - a12 * b10 + a13 * b09) * det; o[1] = (a02 * b10 - a01 * b11 - a03 * b09) * det;
  o[2] = (a31 * b05 - a32 * b04 + a33 * b03) * det; o[3] = (a22 * b04 - a21 * b05 - a23 * b03) * det;
  o[4] = (a12 * b08 - a10 * b11 - a13 * b07) * det; o[5] = (a00 * b11 - a02 * b08 + a03 * b07) * det;
  o[6] = (a32 * b02 - a30 * b05 - a33 * b01) * det; o[7] = (a20 * b05 - a22 * b02 + a23 * b01) * det;
  o[8] = (a10 * b10 - a11 * b08 + a13 * b06) * det; o[9] = (a01 * b08 - a00 * b10 - a03 * b06) * det;
  o[10] = (a30 * b04 - a31 * b02 + a33 * b00) * det; o[11] = (a21 * b02 - a20 * b04 - a23 * b00) * det;
  o[12] = (a11 * b07 - a10 * b09 - a12 * b06) * det; o[13] = (a00 * b09 - a01 * b07 + a02 * b06) * det;
  o[14] = (a31 * b01 - a30 * b03 - a32 * b00) * det; o[15] = (a20 * b03 - a21 * b01 + a22 * b00) * det; return o;
}
// R = Ry * Rx * Rz ; o = T * R * S
function m4trs(o, x, y, z, ry, rx, rz, sx, sy, sz) {
  const cy = ry ? Math.cos(ry) : 1, syn = ry ? Math.sin(ry) : 0, cx = rx ? Math.cos(rx) : 1, sxn = rx ? Math.sin(rx) : 0, cz = rz ? Math.cos(rz) : 1, szn = rz ? Math.sin(rz) : 0; // (v48 most joints turn about one axis only)
  // Ry*Rx
  const a00 = cy, a01 = syn * sxn, a02 = syn * cx, a10 = 0, a11 = cx, a12 = -sxn, a20 = -syn, a21 = cy * sxn, a22 = cy * cx;
  // *Rz
  const r00 = a00 * cz + a01 * szn, r01 = -a00 * szn + a01 * cz, r02 = a02;
  const r10 = a10 * cz + a11 * szn, r11 = -a10 * szn + a11 * cz, r12 = a12;
  const r20 = a20 * cz + a21 * szn, r21 = -a20 * szn + a21 * cz, r22 = a22;
  sx = sx === undefined ? 1 : sx; sy = sy === undefined ? sx : sy; sz = sz === undefined ? sx : sz;
  o[0] = r00 * sx; o[1] = r10 * sx; o[2] = r20 * sx; o[3] = 0;
  o[4] = r01 * sy; o[5] = r11 * sy; o[6] = r21 * sy; o[7] = 0;
  o[8] = r02 * sz; o[9] = r12 * sz; o[10] = r22 * sz; o[11] = 0;
  o[12] = x; o[13] = y; o[14] = z; o[15] = 1; return o;
}
function nmat(m) { // inverse-transpose of upper 3x3 -> array(9) row-major-ish usage
  const a = m[0], b = m[1], c = m[2], d = m[4], e = m[5], f = m[6], g = m[8], h = m[9], i = m[10];
  const A = e * i - f * h, B = -(d * i - f * g), C = d * h - e * g;
  const D = -(b * i - c * h), E = a * i - c * g, F = -(a * h - b * g);
  const Gx = b * f - c * e, H = -(a * f - c * d), I = a * e - b * d;
  const det = a * A + b * B + c * C || 1;
  // inverse = adj/det ; transpose -> columns become rows
  return [A / det, B / det, C / det, D / det, E / det, F / det, Gx / det, H / det, I / det];
}
// cubic Hermite (Catmull-Rom tangents) through keys [[t, a, b, ...], ...] sorted by t -> fn(t) -> [a, b, ...]
function spline(keys) {
  const n = keys.length, dim = keys[0].length - 1;
  const m = keys.map((k, i) => { const a = keys[Math.max(0, i - 1)], b = keys[Math.min(n - 1, i + 1)], dt = (b[0] - a[0]) || 1, out = []; for (let d = 1; d <= dim; d++) out.push((b[d] - a[d]) / dt); return out; });
  return function (t) {
    if (t <= keys[0][0]) return keys[0].slice(1);
    if (t >= keys[n - 1][0]) return keys[n - 1].slice(1);
    let i = 0; while (i < n - 2 && t > keys[i + 1][0]) i++;
    const k0 = keys[i], k1 = keys[i + 1], h = k1[0] - k0[0], s = (t - k0[0]) / h, s2 = s * s, s3 = s2 * s;
    const h00 = 2 * s3 - 3 * s2 + 1, h10 = s3 - 2 * s2 + s, h01 = -2 * s3 + 3 * s2, h11 = s3 - s2, out = [];
    for (let d = 1; d <= dim; d++) out.push(h00 * k0[d] + h10 * h * m[i][d - 1] + h01 * k1[d] + h11 * h * m[i + 1][d - 1]);
    return out;
  };
}
// ------------------------------------------------------------------ noise / rng
function hash2(x, z) { let h = (Math.imul(x | 0, 374761393) + Math.imul(z | 0, 668265263)) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967295; }
function vnoise(x, z) {
  const xi = Math.floor(x), zi = Math.floor(z), xf = x - xi, zf = z - zi, u = xf * xf * (3 - 2 * xf), v = zf * zf * (3 - 2 * zf);
  const a = hash2(xi, zi), b = hash2(xi + 1, zi), c = hash2(xi, zi + 1), d = hash2(xi + 1, zi + 1);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
function fbm(x, z, o) { o = o || 4; let s = 0, a = 0.5, f = 1, n = 0; for (let i = 0; i < o; i++) { s += a * vnoise(x * f, z * f); n += a; f *= 2.03; a *= 0.5; } return s / n; }
function rng(seed) { let a = seed >>> 0; return function () { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const hexRGB = h => [((h >> 16) & 255) / 255, ((h >> 8) & 255) / 255, (h & 255) / 255];
function mixHex(a, b, t) { const A = hexRGB(a), B = hexRGB(b); return ((Math.round(lerp(A[0], B[0], t) * 255) << 16) | (Math.round(lerp(A[1], B[1], t) * 255) << 8) | Math.round(lerp(A[2], B[2], t) * 255)); }

// ------------------------------------------------------------------ geometry builder
const TMP = m4();
/* v41 rounder things: nothing a hand can hold is a prism any more. (?paint=0 and ?toon=1 keep the old shapes) */
const FINE = !/[?&](paint=0|toon=1)/.test(location.search), JIT = FINE ? 0.28 : 1;
const finer = (seg, r, o, z) => { if (!FINE || o.flat || seg < (z ? 8 : 7) || o.raw) return seg; const k = r * (o.s ? Math.max(Math.abs(o.s[0]), Math.abs(o.s[2])) : 1) * mScale(o.m); return k < 0.1 || k > 3 ? seg : Math.max(seg, Math.min(16, Math.round(8 + Math.sqrt(k) * 9))); }; // (only what is big enough to show its corners, and only shapes that were meant to be round)
/* v66 wood: a box or a pole in the colour of wood takes the grain of wood along its longest side (js/core.js FS_LIT, codes -9 one board, -10 sawn end, -11 boards side by side, each BOARD wide).
   The two unused numbers of a corner (sway, bone) carry its place on the board, so the grain travels with a door, a cart or a boat. o.grain: 0 = not wood, 1 = wood whatever the colour. People and beasts need those numbers themselves (GB.plain). */
const BOARD = 0.23, woody = c => { if (typeof c !== 'number') return false; const r = c >> 16 & 255, g = c >> 8 & 255, b = c & 255; if (r < 84 || r > 176 || g <= b || g >= r) return false; const sat = (r - b) / r, hue = (g - b) / (r - b); return sat > 0.43 && sat < 0.72 && hue > 0.27 && hue < 0.60; };
function grainOf(w, h, d, o, round) {
  if (o.grain === 0 || o.fibre || o.b !== undefined || o.bf || o.sw !== undefined || o.soft || o.metal || !(o.grain || woody(o.c))) return o;
  const k = mScale(o.m), s = o.s || [1, 1, 1], D = [w * k * Math.abs(s[0]), h * k * Math.abs(s[1]), d * k * Math.abs(s[2])], L = D[0] >= D[1] && D[0] >= D[2] ? 0 : D[1] >= D[2] ? 1 : 2, A = D[(L + 1) % 3] >= D[(L + 2) % 3] ? (L + 1) % 3 : (L + 2) % 3, B = 3 - L - A;
  if (D[L] < 0.22 || D[L] > 14 || D[B] > 1.6 || round && D[L] < D[A] * 2.2) return o;
  const K = [k * s[0], k * s[1], k * s[2]], at = o.at || [0, 0, 0], sd = at[0] * 12.9898 + at[1] * 78.233 + at[2] * 37.719 + (o.m ? o.m[12] * 3.17 + o.m[14] * 5.91 : 0) + D[L] * 9.7, f = Math.sin(sd) * 43758.5453, r0 = f - Math.floor(f), u0 = D[L] / 2 + r0 * 9, v0 = r0 * 7 % 1 - 0.5;
  const nA = Math.max(1, Math.round(D[A] / BOARD)), many = !round && D[A] > 0.36, nB = Math.max(1, Math.round(D[B] / BOARD)), thick = D[B] > 0.36, y0 = o.base ? h / 2 : 0;
  return Object.assign({}, o, { _gr: (x, y, z, nx, ny, nz) => { const q = [x * K[0], (y - y0) * K[1], z * K[2]], n = [Math.abs(nx), Math.abs(ny), Math.abs(nz)], a = q[A], b = q[B];
    if (n[L] > 0.75) return [10, a + v0, Math.max(-3.9, Math.min(3.9, b + 0.31))];
    if (many) { if (n[A] > n[B]) return thick ? [11, q[L] + u0 + 3, Math.max(-3.98, Math.min(3.98, (b / D[B]) * nB + (nB % 2 ? 0 : 0.5)))] : [9, q[L] + u0, b + v0]; const nn = Math.min(nA, 7); return [11, q[L] + u0, (a / D[A]) * nn + (nn % 2 ? 0 : 0.5)]; }
    return [9, q[L] + u0, Math.max(-3.9, Math.min(3.9, a + 0.77 * b + v0))]; } });
}
/* v66 a turned pot in the colour of clay shows the rings of the potter's hand (code -12); sackcloth (o.weave, -13) its coarse threads; a heap of corn (o.corn, -14) its kernels. The place on the thing is taken whole (x and z together), so there is no seam. */
/* v68 a coiled basket (o.wicker, -15): coils of straw, each sewn to the one below. A painted pot: about half of the clay pots carry bands of slip on the shoulder (their place lies 3 above nothing, all the others start at 4.5) */
function clayOf(o, prof) { const c = o.c; if (o.wicker) { const k = mScale(o.m); return Object.assign({}, o, { _gr: (x, y, z) => [15, y * k + 1, Math.max(-3.9, Math.min(3.9, (x + 0.63 * z) * k))] }); } if (o.weave || o.corn) { const k = mScale(o.m), q = o.weave ? 13 : 14; return Object.assign({}, o, { _gr: (x, y, z) => q === 14 ? [q, z * k + 3, Math.max(-3.9, Math.min(3.9, x * k))] : [q, y * k + 2, Math.max(-3.9, Math.min(3.9, (x + 0.63 * z) * k))] }); }
  if (typeof c !== 'number' || o.b !== undefined || o.bf || o.sw !== undefined || o.fibre || o.metal || o.soft || o.grain === 0) return o;
  const r = c >> 16 & 255, g = c >> 8 & 255, b = c & 255, sat = (r - b) / Math.max(1, r), hue = (g - b) / Math.max(1, r - b); if (r < 128 || sat < 0.36 || sat > 0.76 || hue < 0.20 || hue > 0.56) return o;
  const k = mScale(o.m), s = o.s || [1, 1, 1], at = o.at || [0, 0, 0], v1 = Math.abs(Math.sin(at[0] * 12.99 + at[2] * 78.2 + (o.m ? o.m[12] + o.m[14] * 3 : 0)));
  let v0 = 2.5 + v1 * 2; if (prof && v1 * 7.3 % 1 < 0.55) { let yr = 0, rm = 0, lo = 1e9, hi = -1e9; for (const [a, b] of prof) { if (a >= rm - 1e-6) { rm = a; yr = b; } lo = Math.min(lo, b); hi = Math.max(hi, b); } const H = (hi - lo) * k * s[1]; if (H > 0.3 && H < 1.7 && rm * k > 0.1 && hi - yr > 0.25 * (hi - lo)) v0 = 1 - (yr + (hi - yr) * 0.16) * k * s[1]; }
  return Object.assign({}, o, { j: 0, _gr: (x, y, z) => [12, y * k * s[1] + 2 + v0, Math.max(-3.9, Math.min(3.9, (x + 0.63 * z) * k * s[0]))] }); }
/* v66 a wall: an upright slab in the colour of mud, plaster or pale stone takes the courses of brick (code -3, or -2.8 when it is white and well kept) */
function wallOf(w, h, d, o) { const c = o.c; if (typeof c !== 'number' || o.b !== undefined || o._gr || o.bf || o.sw !== undefined || o.fibre || o.metal || o.soft || o.rx || o.rz || o.taper && o.taper < 0.8) return o;
  const k = mScale(o.m), a = Math.max(w, d) * k; h *= k; if (h < 1.3 || a < 1.5 || Math.min(w, d) * k < 0.14 || h > 16) return o;
  const r = c >> 16 & 255, g = c >> 8 & 255, b = c & 255, sat = (r - b) / Math.max(1, r), hue = (g - b) / Math.max(1, r - b); if (r < 150 || sat < 0.05 || sat > 0.46 || hue < 0.38 || hue > 0.82) return o;
  return Object.assign({}, o, { b: sat < 0.17 && r > 214 ? -2.8 : -3 }); }
/* v68 a flat roof (a wide thin slab above head height, in mud or plaster): seen from below it is palm logs with a mat of reeds over them. Code -3.30 … -3.47, which also says how the logs lie (across the shorter side) */
function roofOf(w, h, d, o) { const c = o.c; if (typeof c !== 'number' || o.b !== undefined || o._gr || o.bf || o.sw !== undefined || o.fibre || o.metal || o.soft || o.rx || o.rz || o.taper || !o.at) return o;
  const k = mScale(o.m); if (h * k > 0.5 || Math.min(w, d) * k < 1.8 || o.at[1] * k < 1.8) return o;
  const r = c >> 16 & 255, b = c & 255; if (r < 105 || b > r) return o;
  const m = o.m, a = (o.ry || 0) + (m ? Math.atan2(-m[2], m[0]) : 0) + (w > d ? Math.PI / 2 : 0), q = Math.round((((a / Math.PI) % 1 + 1) % 1) * 40) % 40; // (a = the way the logs run, 0 = along x)
  return Object.assign({}, o, { b: -(846 + q) / 256 }); }
const mScale = m => m ? Math.hypot(m[0], m[1], m[2]) : 1;
const P0y = (P, M) => { let y = 1e9; for (let i = 0; i < P.length; i += 3) y = Math.min(y, M[1] * P[i] + M[5] * P[i + 1] + M[9] * P[i + 2] + M[13]); return y; };
class GB {
  /* v18.12: vertices used to be pushed into one plain JS array (8 bytes per number, doubled again while it grew). Building the whole
     world that way peaked at ~650-880 MB of JS memory, which killed the tab on iPhone. Now they are written straight into Float32
     blocks (4 bytes per number, no regrowth copies); `d` still gives one contiguous Float32Array on demand, so older code keeps working. */
  constructor(seed) { this._f = null; this._k = 0; this._cap = 0; this._bl = []; this._tot = 0; this.r = rng(seed || 7); }
  get count() { return (this._tot + this._k) / 11; }
  _v(a, b, c, d, e, f, g, h, i, j, k) { // append one 11-float vertex
    if (this._k === this._cap) {
      if (this._f) { this._bl.push(this._f); this._tot += this._k; }
      this._cap = Math.min(11 * 6144, Math.max(11 * 128, this._tot)); this._f = new Float32Array(this._cap); this._k = 0; // blocks double up to 67584 floats (270 KB)
    }
    const F = this._f; let o = this._k; F[o] = a; F[o + 1] = b; F[o + 2] = c; F[o + 3] = d; F[o + 4] = e; F[o + 5] = f; F[o + 6] = g; F[o + 7] = h; F[o + 8] = i; F[o + 9] = j; F[o + 10] = k; this._k = o + 11;
  }
  _flat() { // one contiguous Float32Array holding everything so far (the blocks are merged and released)
    const n = this._tot + this._k;
    if (!this._bl.length && this._f && this._f.length === n) return this._f;
    const out = new Float32Array(n); let o = 0; for (const b of this._bl) { out.set(b, o); o += b.length; }
    if (this._f) out.set(this._k === this._f.length ? this._f : this._f.subarray(0, this._k), o);
    this._bl = []; this._tot = 0; this._f = out; this._k = this._cap = n;
    const gb = this; out.push = function () { for (let i = 0; i + 10 < arguments.length; i += 11) gb._v(arguments[i], arguments[i + 1], arguments[i + 2], arguments[i + 3], arguments[i + 4], arguments[i + 5], arguments[i + 6], arguments[i + 7], arguments[i + 8], arguments[i + 9], arguments[i + 10]); return gb.count * 11; }; // old `g.d.push(...)` callers
    return out;
  }
  get d() { return this._flat(); }
  set d(v) { this._f = null; this._bl = []; this._tot = this._k = this._cap = 0; if (v && v.length) { const f = v instanceof Float32Array ? v : Float32Array.from(v); this._f = f; this._k = this._cap = f.length; } }
  take() { const f = this._flat(); delete f.push; this._f = null; this._bl = []; this._tot = this._k = this._cap = 0; return f; } // hand over the data and let go of it
  _emit(P, N, o, flat) { // flat: every face is a plane (box, tri)
    const gr = o._gr || null;
    const m = m4trs(TMP, o.at ? o.at[0] : 0, o.at ? o.at[1] : 0, o.at ? o.at[2] : 0, o.ry || 0, o.rx || 0, o.rz || 0,
      o.s ? o.s[0] : 1, o.s ? o.s[1] : 1, o.s ? o.s[2] : 1);
    const M = o.m ? m4mul(m4(), o.m, m) : m; const nm = nmat(M);
    const b = o.b || 0, sw = o.sw || 0, j = o.j === undefined ? 0.05 : o.j, bf = o.bf || null;
    // ol: outline weight 0..1 (stored as negative "sway" so the outline shader can thin it)
    const olv = o.ol === undefined || o.ol >= 1 ? (o.soft ? clamp(o.soft, 0, 1) * 0.5 + 0.01 : null) : -(1 - clamp(o.ol, 0, 1)) - 1e-4;
    const foot = (flat || o.foot) && !gr && !bf && !sw && olv === null && b < -2.75 && b > -3.25 ? (o.m ? o.m[13] : P0y(P, M)) : null; // a wall knows how high over its foot every corner lies (w1 worn)
    const base = typeof o.c === 'number' ? hexRGB(o.c) : [1, 1, 1];
    const fn = typeof o.c === 'function' ? o.c : null; const dk = o.dark || 0;
    for (let t = 0; t < P.length; t += 9) {
      const jj = j ? (this.r() - 0.5) * 2 * j * JIT : 0;
      const tc = fn && o.flatC ? hexRGB(fn((P[t] + P[t + 3] + P[t + 6]) / 3, (P[t + 1] + P[t + 4] + P[t + 7]) / 3, (P[t + 2] + P[t + 5] + P[t + 8]) / 3)) : null;
      for (let k = 0; k < 3; k++) {
        const x = P[t + k * 3], y = P[t + k * 3 + 1], z = P[t + k * 3 + 2];
        const nx = N[t + k * 3], ny = N[t + k * 3 + 1], nz = N[t + k * 3 + 2];
        const wx = M[0] * x + M[4] * y + M[8] * z + M[12], wy = M[1] * x + M[5] * y + M[9] * z + M[13], wz = M[2] * x + M[6] * y + M[10] * z + M[14];
        let ox = nm[0] * nx + nm[1] * ny + nm[2] * nz, oy = nm[3] * nx + nm[4] * ny + nm[5] * nz, oz = nm[6] * nx + nm[7] * ny + nm[8] * nz;
        const l = Math.hypot(ox, oy, oz) || 1; ox /= l; oy /= l; oz /= l;
        let c = base; if (P.cols) c = hexRGB(P.cols[t / 3 + k]); else if (tc) c = tc; else if (fn) c = hexRGB(fn(x, y, z, wx, wy, wz));
        if ((fn || P.cols || sw || o.ds) && !o.metal && c[0] > 0.68 && c[2] < c[0] * 0.342) c = [c[0], c[1], c[0] * 0.342]; // v66 a colour that changes from place to place (and a cloth that sways, a sheet with two sides) is dye, straw or paint, not metal: a hair less yellow, so that the shine of gold (known by its colour, FS_LIT) does not fall on it
        const swv = olv !== null ? olv : typeof sw === 'function' ? sw(x, y, z) : sw;
        const kk = (1 + jj) * (1 - (P.dk ? P.dk[t / 9 | 0] : dk));
        // Rigid props can use the two unused joint and sway channels
        // for local coordinates, with no change to the vertex stride.
        const uv=o.fibre?o.fibre(x,y,z):gr?gr(x,y,z,nx,ny,nz):null;
        this._v(wx, wy, wz, ox, oy, oz, clamp(c[0] * kk, 0, 1), clamp(c[1] * kk, 0, 1), clamp(c[2] * kk, 0, 1),
          uv ? -8-uv[1] : foot !== null ? -12 - clamp(wy - foot, -3, 16) : swv, uv ? -uv[0]*8-uv[2] : bf ? bf(wx, wy, wz) : b);
      }
    }
    return this;
  }
  tri(a, b, c, o) { // raw world-ish triangle with flat normal
    const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2];
    let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx; const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l;
    return this._emit([...a, ...b, ...c], [nx, ny, nz, nx, ny, nz, nx, ny, nz], o || {}, true);
  }
  quadN(a, b, c, d, o) { this.tri(a, b, c, o); this.tri(a, c, d, o); return this; }
  box(w, h, d, o) {
    o = o || {}; const x = w / 2, z = d / 2, y0 = o.base ? 0 : -h / 2, y1 = y0 + h, tp = o.taper || 1, tx = x * tp, tz = z * tp;
    const v = [[-x, y0, z], [x, y0, z], [tx, y1, tz], [-tx, y1, tz], [-x, y0, -z], [x, y0, -z], [tx, y1, -tz], [-tx, y1, -tz]];
    const F = [[0, 1, 2, 3], [5, 4, 7, 6], [4, 0, 3, 7], [1, 5, 6, 2], [3, 2, 6, 7], [4, 5, 1, 0]];
    const P = [], N = [];
    for (const f of F) {
      const a = v[f[0]], b = v[f[1]], c = v[f[2]], dd = v[f[3]];
      const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2];
      let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx; const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l;
      P.push(...a, ...b, ...c, ...a, ...c, ...dd); for (let i = 0; i < 6; i++) N.push(nx, ny, nz);
    }
    return this._emit(P, N, this.plain ? o : roofOf(w, h, d, wallOf(w, h, d, grainOf(w, h, d, o))), true);
  }
  cyl(rt, rb, h, seg, o) {
    o = o || {}; seg = finer(seg || 8, Math.max(rt, rb), o); const y0 = o.base ? 0 : -h / 2, y1 = y0 + h, P = [], N = [];
    const sl = (rb - rt) / h; const a0 = o.a0 || 0, al = o.al || Math.PI * 2;
    for (let i = 0; i < seg; i++) {
      const A = a0 + al * i / seg, B = a0 + al * (i + 1) / seg, ca = Math.cos(A), sa = Math.sin(A), cb = Math.cos(B), sb = Math.sin(B);
      const na = [ca, sl, sa], nb = [cb, sl, sb]; const la = Math.hypot(...na), lb = Math.hypot(...nb);
      const n1 = [ca / la, sl / la, sa / la], n2 = [cb / lb, sl / lb, sb / lb];
      const p00 = [ca * rb, y0, sa * rb], p10 = [cb * rb, y0, sb * rb], p01 = [ca * rt, y1, sa * rt], p11 = [cb * rt, y1, sb * rt];
      if (o.flat) { const fn = [Math.cos((A + B) / 2) / la, sl / la, Math.sin((A + B) / 2) / la]; P.push(...p00, ...p01, ...p11, ...p00, ...p11, ...p10); for (let k = 0; k < 6; k++) N.push(...fn); }
      else { P.push(...p00, ...p01, ...p11, ...p00, ...p11, ...p10); N.push(...n1, ...n1, ...n2, ...n1, ...n2, ...n2); }
      if (rt > 0 && o.cap !== false) { P.push(0, y1, 0, ...p11, ...p01); N.push(0, 1, 0, 0, 1, 0, 0, 1, 0); }
      if (o.capB) { P.push(0, y0, 0, ...p00, ...p10); N.push(0, -1, 0, 0, -1, 0, 0, -1, 0); }
    }
    return this._emit(P, N, this.plain ? o : grainOf(rb * 2, h, rb * 2, o, 1));
  }
  sph(r, ws, hs, o) {
    o = o || {}; ws = ws || 10; hs = hs || 7; const t0 = o.t0 || 0, tl = o.tl || Math.PI, P = [], N = [];
    if (FINE && o.flat && t0 === 0 && tl === Math.PI && ws >= 5) return this.stone(r, ws, hs, o);
    if (FINE && ws >= 8 && r > 0.14) { const w2 = finer(ws, r, o, 1); if (w2 > ws) { hs = Math.max(hs, Math.min(12, Math.round(hs * Math.min(1.6, w2 / ws)))); ws = w2; } }
    const pt = (i, j) => { const th = t0 + tl * j / hs, ph = Math.PI * 2 * i / ws; const x = -Math.cos(ph) * Math.sin(th), y = Math.cos(th), z = Math.sin(ph) * Math.sin(th); return [x, y, z]; };
    for (let j = 0; j < hs; j++) for (let i = 0; i < ws; i++) {
      const a = pt(i, j), b = pt(i + 1, j), c = pt(i + 1, j + 1), d = pt(i, j + 1);
      const add = (p, q, s) => { P.push(p[0] * r, p[1] * r, p[2] * r, q[0] * r, q[1] * r, q[2] * r, s[0] * r, s[1] * r, s[2] * r); if (o.flat) { const n = [(p[0] + q[0] + s[0]) / 3, (p[1] + q[1] + s[1]) / 3, (p[2] + q[2] + s[2]) / 3]; N.push(...n, ...n, ...n); } else N.push(...p, ...q, ...s); };
      if (j > 0 || t0 > 0) add(a, c, b);
      if (j + 1 < hs || Math.abs(t0 + tl - Math.PI) > 1e-8) add(a, d, c);
    }
    return this._emit(P, N, o);
  }
  /* v41 a field stone: a ball cut by a dozen soft planes, so it has broad worn faces with rounded edges (it was a ball of five flat facets) */
  stone(r, ws, hs, o) {
    const rr = rng(((o.at ? o.at[0] * 917 + o.at[2] * 353 + o.at[1] * 71 : 3) * 131 + r * 7919 + (o.m ? o.m[12] * 57 + o.m[14] * 91 : 0)) | 0), Q = [];
    for (let i = 0; i < 11; i++) { const z = 1 - 2 * (i + 0.5) / 11, a = i * 2.39996 + rr() * 0.9, q = Math.sqrt(1 - z * z); Q.push([Math.cos(a) * q, z, Math.sin(a) * q, 0.80 + rr() * 0.20]); }
    const big = r * mScale(o.m) > 0.5, o2 = Object.assign({}, o); delete o2.flat;
    return this.surf((u, v) => { const th = Math.PI * (1 - v), a = -u * Math.PI * 2, x = Math.cos(a) * Math.sin(th), y = Math.cos(th), z = Math.sin(a) * Math.sin(th); let s = 0;
      for (let i = 0; i < 11; i++) { const p = Q[i], d = (x * p[0] + y * p[1] + z * p[2]) / p[3]; if (d > 0) { const d2 = d * d, d4 = d2 * d2; s += d4 * d4 * d4 * d2; } } const k = r * 1.04 * Math.pow(s + 1e-6, -1 / 14); return [x * k, y * k, z * k]; }, big ? 14 : r * mScale(o.m) > 0.24 ? 9 : Math.min(ws, 6), big ? 8 : r * mScale(o.m) > 0.24 ? 5 : Math.min(hs, 4), o2);
  }
  lathe(prof, seg, o) { // prof: [[r,y],...] bottom->top
    o = o || {}; seg = finer(seg || 10, prof.reduce((a, q) => Math.max(a, q[0]), 0), o); const P = [], N = [];
    if (FINE && !o.flat && prof.length > 2) { // the outline is one curve: neighbouring bands share their normal unless a real edge lies between them
      if (prof.length < 9 && prof.reduce((a, q) => Math.max(a, q[0]), 0) * mScale(o.m) > 0.09) { // a potter's outline: the few points given are joined by a curve, real edges stay
        const n = prof.length, d = (a, b) => { const x = b[0] - a[0], y = b[1] - a[1], l = Math.hypot(x, y) || 1; return [x / l, y / l, l]; }, sg = []; for (let k = 0; k < n - 1; k++) sg.push(d(prof[k], prof[k + 1]));
        const soft = k => k > 0 && k < n - 1 && sg[k - 1][0] * sg[k][0] + sg[k - 1][1] * sg[k][1] > 0.35, tn = (k, s) => { if (!soft(k)) return sg[s]; const x = sg[k - 1][0] + sg[k][0], y = sg[k - 1][1] + sg[k][1], l = Math.hypot(x, y) || 1; return [x / l, y / l]; }, q = [prof[0]];
        for (let k = 0; k < n - 1; k++) { if (soft(k) || soft(k + 1)) { const a = tn(k, k), b = tn(k + 1, k), l = sg[k][2], p = prof[k], r = prof[k + 1]; q.push([Math.max(0, (p[0] + r[0]) / 2 + (a[0] - b[0]) * l / 8), (p[1] + r[1]) / 2 + (a[1] - b[1]) * l / 8]); } q.push(prof[k + 1]); }
        prof = q;
      }
      const S = prof.length - 1, nn = []; for (let k = 0; k < S; k++) { const dy = prof[k + 1][1] - prof[k][1], dr = prof[k + 1][0] - prof[k][0], l = Math.hypot(dy, dr) || 1; nn.push([dy / l, -dr / l, l]); }
      const at = (k, j) => { const a = nn[k], b = nn[j]; if (!b || a[0] * b[0] + a[1] * b[1] < 0.35) return a; const x = a[0] + b[0], y = a[1] + b[1], l = Math.hypot(x, y) || 1; return [x / l, y / l]; };
      for (let k = 0; k < S; k++) { const [r0, y0] = prof[k], [r1, y1] = prof[k + 1], a = at(k, k - 1), b = at(k, k + 1); if (Math.abs(r0) + Math.abs(r1) < 1e-6) continue;
        for (let i = 0; i < seg; i++) { const A = Math.PI * 2 * i / seg, B = Math.PI * 2 * (i + 1) / seg, ca = Math.cos(A), sa = Math.sin(A), cb = Math.cos(B), sb = Math.sin(B);
          P.push(ca * r0, y0, sa * r0, ca * r1, y1, sa * r1, cb * r1, y1, sb * r1, ca * r0, y0, sa * r0, cb * r1, y1, sb * r1, cb * r0, y0, sb * r0);
          N.push(ca * a[0], a[1], sa * a[0], ca * b[0], b[1], sa * b[0], cb * b[0], b[1], sb * b[0], ca * a[0], a[1], sa * a[0], cb * b[0], b[1], sb * b[0], cb * a[0], a[1], sb * a[0]); } }
      return this._emit(P, N, this.plain ? o : clayOf(o, prof));
    }
    for (let k = 0; k < prof.length - 1; k++) {
      const [r0, y0] = prof[k], [r1, y1] = prof[k + 1]; const dy = y1 - y0, dr = r1 - r0, l = Math.hypot(dy, dr) || 1; const ny = -dr / l, nr = dy / l;
      for (let i = 0; i < seg; i++) {
        const A = Math.PI * 2 * i / seg, B = Math.PI * 2 * (i + 1) / seg, ca = Math.cos(A), sa = Math.sin(A), cb = Math.cos(B), sb = Math.sin(B);
        P.push(ca * r0, y0, sa * r0, ca * r1, y1, sa * r1, cb * r1, y1, sb * r1, ca * r0, y0, sa * r0, cb * r1, y1, sb * r1, cb * r0, y0, sb * r0);
        N.push(ca * nr, ny, sa * nr, ca * nr, ny, sa * nr, cb * nr, ny, sb * nr, ca * nr, ny, sa * nr, cb * nr, ny, sb * nr, cb * nr, ny, sb * nr);
      }
    }
    return this._emit(P, N, this.plain ? o : clayOf(o, prof));
  }
  /* parametric surface: fn(u,v) -> [x,y,z]; u runs around (CCW seen from +y when it is an angle), v runs bottom -> top.
     Smooth normals from finite differences (poles averaged). o.ds: double sided (inner side darkened by o.inner, default 0.28). */
  surf(fn, nu, nv, o) {
    o = o || {}; const pts = [], nrm = [], cls = [], e = 1e-3, W = nu + 1;
    const F = (u, v) => fn(u, v < 0 ? 0 : v > 1 ? 1 : v);
    const nAt = (u, v) => {
      const a = F(u + e, v), b = F(u - e, v), c = F(u, v + e), d = F(u, v - e);
      const ux = a[0] - b[0], uy = a[1] - b[1], uz = a[2] - b[2], vx = c[0] - d[0], vy = c[1] - d[1], vz = c[2] - d[2];
      return [vy * uz - vz * uy, vz * ux - vx * uz, vx * uy - vy * ux];
    };
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const u = i / nu, v = j / nv; pts.push(F(u, v)); if (o.cuv) cls.push(o.cuv(u, v)); }
    // normals from the point grid (one evaluation per vertex); seams that close in u are treated as periodic,
    // degenerate spots (poles, tips) fall back to finite differences of fn
    const jm = nv >> 1, A0 = pts[jm * W], A1 = pts[jm * W + nu], perU = Math.hypot(A0[0] - A1[0], A0[1] - A1[1], A0[2] - A1[2]) < 1e-6;
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
      let iL = i - 1, iR = i + 1; if (perU) { if (iL < 0) iL = nu - 1; if (iR > nu) iR = 1; } else { if (iL < 0) iL = 0; if (iR > nu) iR = nu; }
      const jD = j > 0 ? j - 1 : 0, jU = j < nv ? j + 1 : nv;
      const pa = pts[j * W + iR], pb = pts[j * W + iL], pc = pts[jU * W + i], pd = pts[jD * W + i];
      const ux = pa[0] - pb[0], uy = pa[1] - pb[1], uz = pa[2] - pb[2], vx = pc[0] - pd[0], vy = pc[1] - pd[1], vz = pc[2] - pd[2];
      let n = [vy * uz - vz * uy, vz * ux - vx * uz, vx * uy - vy * ux], l = Math.hypot(n[0], n[1], n[2]);
      const ul = Math.hypot(ux, uy, uz), vl = Math.hypot(vx, vy, vz);
      if (l < 1e-9 * (ul * vl + 1e-12) * 1e3 || ul < 1e-9 || vl < 1e-9) { const u = i / nu, v = j / nv; n = nAt(u, v); l = Math.hypot(n[0], n[1], n[2]);
        if (l < 1e-12) { const vv = v < 0.5 ? v + 0.03 : v - 0.03; n = [0, 0, 0]; for (let k = 0; k < 12; k++) { const q = nAt(k / 12, vv), ql = Math.hypot(q[0], q[1], q[2]) || 1; n[0] += q[0] / ql; n[1] += q[1] / ql; n[2] += q[2] / ql; } l = Math.hypot(n[0], n[1], n[2]) || 1; } }
      nrm.push([n[0] / l, n[1] / l, n[2] / l]);
    }
    if (o.nrm) for (let k = 0; k < nrm.length; k++) nrm[k] = o.nrm(pts[k], nrm[k]); // v17.0: optional normal edit (e.g. face normals bent toward a proxy shape)
    const P = [], N = [], dk = o.ds ? [] : null, s = o.flip ? -1 : 1, C = o.cuv ? [] : null;
    const put = (k, sg) => { const p = pts[k], n = nrm[k]; P.push(p[0], p[1], p[2]); N.push(n[0] * sg, n[1] * sg, n[2] * sg); if (C) C.push(cls[k]); };
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) {
      const a = j * W + i, b = a + W, c = b + 1, d = a + 1;
      const quad = (sg, flip) => { const T = flip ? [[a, c, b], [a, d, c]] : [[a, b, c], [a, c, d]]; for (const t of T) { put(t[0], sg); put(t[1], sg); put(t[2], sg); if (dk) dk.push(sg === s ? 0 : (o.inner === undefined ? 0.28 : o.inner)); } };
      quad(s, s < 0); if (o.ds) quad(-s, s > 0);
    }
    if (dk) P.dk = dk; if (C) P.cols = C;
    return this._emit(P, N, o);
  }
  /* tube around the y axis. sp(y) -> [rx, rz, cx, cz, p(superellipse, default 2)]; y0/y1 may be functions of angle.
     o.a0/o.al: angle range; o.mod(a,y,v) radius multiplier; o.cap0/o.cap1: rounded end length. */
  tube(sp, y0, y1, nu, nv, o) {
    o = o || {}; const a0 = o.a0 === undefined ? 0 : o.a0, al = o.al === undefined ? Math.PI * 2 : o.al, mod = o.mod;
    const c0 = o.cap0 || 0, c1 = o.cap1 || 0, n0 = c0 ? (o.capN || 3) : 0, n1 = c1 ? (o.capN || 3) : 0, nt = nv + n0 + n1;
    const sup = (c, p) => p === 2 || !p ? c : Math.sign(c) * Math.pow(Math.abs(c), 2 / p);
    return this.surf((u, v) => {
      const a = a0 + al * u, Y0 = typeof y0 === 'function' ? y0(a) : y0, Y1 = typeof y1 === 'function' ? y1(a) : y1;
      const j = v * nt; let y, k = 1;
      if (j < n0) { const th = (j / n0) * Math.PI / 2; y = Y0 - c0 * Math.cos(th); k = Math.sin(th); }
      else if (j > n0 + nv) { const th = ((nt - j) / n1) * Math.PI / 2; y = Y1 + c1 * Math.cos(th); k = Math.sin(th); }
      else y = Y0 + (Y1 - Y0) * ((j - n0) / nv);
      const yy = Math.min(Math.max(y, Math.min(Y0, Y1)), Math.max(Y0, Y1)), r = sp(yy), m = (mod ? mod(a, yy, (j - n0) / nv) : 1) * k;
      return [(r[2] || 0) + sup(Math.cos(a), r[4]) * Math.max(0, r[0]) * m, y, (r[3] || 0) + sup(Math.sin(a), r[4]) * Math.max(0, r[1]) * m];
    }, nu, nt, o);
  }
  plane(w, d, o) { o = o || {}; const x = w / 2, z = d / 2; return this._emit([-x, 0, z, x, 0, z, x, 0, -z, -x, 0, z, x, 0, -z, -x, 0, -z], [0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0], o); }
  /* v29 a leaf card: six vertices at ONE point (the card's middle); the LEAF programs open it towards the eye, so a crown stays
     fluffy from every side with two triangles per tuft. size (metres) rides in the sway channel, 2 + kind*4 + corner in the bone
     channel (kind: 0 broad leaves, 1 slender, 2 lobed, 3 fine sprays). n is the crown's normal, not the card's. */
  card(M, p, n, size, c, kind) {
    const w = M ? [M[0] * p[0] + M[4] * p[1] + M[8] * p[2] + M[12], M[1] * p[0] + M[5] * p[1] + M[9] * p[2] + M[13], M[2] * p[0] + M[6] * p[1] + M[10] * p[2] + M[14]] : p;
    const k = M ? Math.hypot(M[0], M[1], M[2]) : 1; let nx = n[0], ny = n[1], nz = n[2];
    if (M) { nx = M[0] * n[0] + M[4] * n[1] + M[8] * n[2]; ny = M[1] * n[0] + M[5] * n[1] + M[9] * n[2]; nz = M[2] * n[0] + M[6] * n[1] + M[10] * n[2]; }
    const l = Math.hypot(nx, ny, nz) || 1, C = typeof c === 'number' ? hexRGB(c) : c, b = 2 + (kind || 0) * 4, s = size * k;
    for (const q of [0, 1, 3, 0, 3, 2]) this._v(w[0], w[1], w[2], nx / l, ny / l, nz / l, C[0], C[1], C[2], s, b + q);
    this.hasLeaf = true; this.leafR = Math.max(this.leafR || 0, s * 0.7); return this;
  }
  add(other) { if (other.hasLeaf) { this.hasLeaf = true; this.leafR = Math.max(this.leafR || 0, other.leafR || 0); } const d = other.d; for (let i = 0; i + 10 < d.length; i += 11) this._v(d[i], d[i + 1], d[i + 2], d[i + 3], d[i + 4], d[i + 5], d[i + 6], d[i + 7], d[i + 8], d[i + 9], d[i + 10]); return this; }
  takeBlocks() { // hand over the Float32 blocks as they are (no merged copy) and let go of them; { blocks, n floats }
    const bl = this._bl.slice(); if (this._f && this._k > 0) bl.push(this._k === this._f.length ? this._f : this._f.slice(0, this._k)); const n = this._tot + this._k;
    this._f = null; this._bl = []; this._tot = this._k = this._cap = 0; return { blocks: bl, n };
  }
  bounds() {
    let x0 = 1e9, y0 = 1e9, z0 = 1e9, x1 = -1e9, y1 = -1e9, z1 = -1e9; // v18.12: walks the blocks, so measuring a chunk no longer makes a merged copy
    const parts = this._bl.slice(); if (this._f) parts.push(this._f.subarray(0, this._k));
    for (const d of parts) for (let i = 0; i + 2 < d.length; i += 11) { const x = d[i], y = d[i + 1], z = d[i + 2]; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; if (z < z0) z0 = z; if (z > z1) z1 = z; }
    const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, cz = (z0 + z1) / 2; return [cx, cy, cz, Math.hypot(x1 - cx, y1 - cy, z1 - cz) + (this.leafR || 0)];
  }
}

/* v68 the four cloths (tools/weave.py): one grey picture of four quarters becomes the four channels of one small texture. Until it is there, and without it, clothes are as plain as before */
function weaveTex() {
  if (typeof Image === 'undefined' || typeof document === 'undefined') return;
  const im = new Image(); let n = 2; const src = 'assets/look/weave.webp?1';
  im.onload = () => { try { const gl = R.gl, S = im.width >> 1, c = document.createElement('canvas'); c.width = c.height = S * 2; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(im, 0, 0);
    const a = x.getImageData(0, 0, S * 2, S * 2).data, d = new Uint8Array(S * S * 4); c.width = c.height = 0;
    for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) for (let k = 0; k < 4; k++) d[(j * S + i) * 4 + k] = a[((j + (k >> 1) * S) * S * 2 + i + (k & 1) * S) * 4];
    const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE12); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, S, S, 0, gl.RGBA, gl.UNSIGNED_BYTE, d); gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.activeTexture(gl.TEXTURE0); R.fabTex = t; } catch (e) { } };
  im.onerror = () => { if (n--) setTimeout(() => { im.src = src; }, 800); }; im.src = src;
}
// ------------------------------------------------------------------ shaders
/* v34 영화 화풍: 셀 음영 · 외곽선 · 사탕색 대신 실제 햇빛과 깊은 그늘. ?toon=1 이면 예전 만화 화풍 */
const REAL = G.REAL = !/[?&]toon=1/.test(location.search);
/* v41 the painted look: the cooking scenes' hand (js/foodview.js) for the whole world — clean colour, light laid on in soft-edged steps, shade that turns
   blue-violet instead of grey, brush marks and small drawn stones on the ground, and in js/post.js a fine ink line and a soft contact shade. ?paint=0: v34 as it was. */
const PAINT = G.PAINT = REAL && !/[?&]paint=0/.test(location.search);
const HEAD = '#version 300 es\nprecision highp float;\nprecision highp sampler2DShadow;\n' + (REAL ? '#define REAL\n' : '') + (PAINT ? '#define PAINT\n' : '');
const NOISE = `
uniform highp sampler2D uNoise; // v26: the lattice values come from a 256×256 table (R.init: each texel holds its own corner and its three neighbours), one texelFetch instead of four sin() hashes per noise()
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);vec4 h=texelFetch(uNoise,ivec2(mod(i,256.0)),0);return mix(mix(h.x,h.y,f.x),mix(h.z,h.w,f.x),f.y);}
float fbm(vec2 p){float s=0.0,a=0.5;for(int i=0;i<5;i++){s+=a*noise(p);p=p*2.03+vec2(1.7,9.2);a*=0.5;}return s/0.97;}
`;
const VS_LIT = `
#ifdef SKIN
layout(location=0) in vec3 aPos;layout(location=1) in vec3 aNrm;layout(location=2) in vec4 aCol;layout(location=3) in float aBone;
#else
/* v59 still things come as 16-byte vertices (R.packQ): uQ = where their box starts and how long it is. uQ.w = 0: the ordinary 28-byte ones */
layout(location=0) in vec3 aPos0;layout(location=1) in vec4 aNrm0;layout(location=2) in vec4 aCol0;layout(location=3) in float aBone0;layout(location=7) in vec2 aQ;
uniform vec4 uQ;vec3 aPos,aNrm;vec4 aCol;float aBone;
#endif
#ifdef INST
layout(location=4) in vec4 iA;layout(location=5) in vec4 iB;
#endif
uniform mat4 uVP,uModel,uShadowVP;uniform float uTime,uWind;
#ifdef PANO
/* v70 the shadows of a fire (G.GFX.fireSh): everything as the flame sees it, laid out flat: x = the bearing all the way round, y = how steeply up or down. uPano: the flame, the bearing in the middle · uPano2: nothing nearer than x counts, y = where the bearing starts, z, w = the steepest down and the scale */
uniform vec4 uPano,uPano2;out vec3 vPa;
vec4 pano(vec3 w){vPa=w-uPano.xyz;float h=length(vPa.xz),a=mod(atan(vPa.z,vPa.x)-uPano.w-uPano2.y,6.2831853)+uPano2.y;return vec4(a*0.31830989,(vPa.y/max(h,0.05)-uPano2.z)*uPano2.w*2.0-1.0,h<uPano2.x?-2.0:h*0.2-1.0,1.0);}
#endif
uniform vec4 uBreeze;
#if defined(INST) && !defined(DEPTH) && !defined(LEAF)
uniform highp sampler2D uNoise;uniform float uGust;
float gustN(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);vec4 h=texelFetch(uNoise,ivec2(mod(i,256.0)),0);return mix(mix(h.x,h.y,f.x),mix(h.z,h.w,f.x),f.y);}
float gustAt(vec2 p){vec2 d=uBreeze.xy;float t=uBreeze.z,a=dot(p,d),b=dot(p,vec2(-d.y,d.x));return smoothstep(0.60,0.86,gustN(vec2(a*0.185-t*1.02,b*0.052+3.0)))*(0.55+0.45*gustN(vec2(a*0.5-t*2.2,b*0.3)));} // (the same gust as WIND_BAND)
#endif
float waveTravel(vec3 w){
  float phase=dot(w.xz,uBreeze.xy);
  return .58*sin(uBreeze.z*1.9-.411*phase-.173*w.y)+.284*sin(uBreeze.z*3.1-.866*phase);
}
#ifdef SKIN
uniform mat4 uBones[25];
uniform float uSleeve;
uniform vec4 uFaceContour,uFaceFeatures,uFaceEyes;
uniform vec2 uCurl; // v30 the hands of the textured people: how far the fingers are closed (0 open … 1 a fist), and the size of the hand in this mesh
vec2 crl(vec2 p,vec2 j,float a){float c=cos(a),s=sin(a);p-=j;return vec2(c*p.x+s*p.y,-s*p.x+c*p.y)+j;}
uniform vec4 uSway;uniform float uSwirl; // v29 how far the hem and the hair trail behind the body (metres, world), flutter, and the same for turning (js/heroasset.js H.sway)
// v30 every villager is Joseph's model reshaped. uBody: shoulders, belly, length of the coat (0 = as it is), 1 = without Joseph's satchel and rope.
// uHair: how far his curls are pressed down to the skull (so another hairstyle, a turban or a bald head can sit on it), and how much they are fluffed up.
uniform vec4 uBody;uniform vec2 uHair;
uniform highp float uBald;
void sculptBody(inout vec3 p,inout vec3 n,int code,int flag,float mixw){
  int a0=code&31,a1=(code>>5)&31;float arm=((a0>2&&a0<7)||a0==11||a0==12?1.0-mixw:0.0)+((a1>2&&a1<7)||a1==11||a1==12?mixw:0.0);
  float y=p.y,s=sign(p.x);
  if(flag==1&&uHair.x!=0.0&&y>1.5){ vec3 c=vec3(0.0,1.668,-0.016),r=vec3(0.121,0.142,0.125),q=(p-c)/r;float l=length(q);if(l>1.0){vec3 t=c+q/l*r*(1.0+0.05*min(1.0,l-1.0));
    if(uBald>0.0)t=mix(c,t,0.92); // (a smooth scalp from js/folk.js lies over it)
    p=mix(p,t,uHair.x);n=normalize(mix(n,q/l,uHair.x*0.8));} }
  if(flag==1&&uHair.y>0.0){float k=smoothstep(1.6,1.72,y);p.xz*=1.0+uHair.y*k;p.y+=(y-1.67)*uHair.y*k;}
  if(uBody.w>0.75&&y<1.12&&y>0.66&&arm<0.5&&p.x>0.04){ // his satchel (at the belt) and the rope below it are pressed flat into the coat; the fragment shader paints them as cloth
    vec2 q=vec2(p.x,p.z-0.006);float r=length(q),sa=q.x/max(r,1e-4),R=mix(mix(0.166,0.193,sa*sa),mix(0.15,0.172,sa*sa),smoothstep(0.86,1.06,y));
#ifdef OUTLINE
    if(r>R)p.xz=vec2(0.0,0.006)+q/r*(R*0.9); // no ink line round what is pressed flat
    else
#endif
    if(r>R){float k=smoothstep(0.04,0.08,p.x)*smoothstep(0.66,0.7,y);p.xz=mix(p.xz,vec2(0.0,0.006)+q/r*(R+(r-R)*0.1),k);n=normalize(mix(n,vec3(q.x/r,0.05,q.y/r),0.8*k));} }
  float sh=smoothstep(0.98,1.34,y)*(1.0-smoothstep(1.455,1.52,y));
  p.x+=mix(p.x*sh,s*0.19,arm)*uBody.x+s*arm*max(0.0,uBody.y)*0.03;
  float dy=y-1.03,bl=exp(-dy*dy/(dy>0.0?0.034:0.075))*(1.0-arm);
  p.z+=uBody.y*0.1*bl*smoothstep(-0.05,0.12,p.z);p.x*=1.0+uBody.y*0.3*bl;
  if((code>>18)>0&&y<0.9&&arm<0.5)p.y=0.9-(0.9-y)*(1.0+uBody.z);
}
// Deform the bind pose so the UVs, animation, outlines and shadows follow the same face.
void sculptFace(inout vec3 p,inout vec3 n){
  float x=abs(p.x),y=p.y,z=p.z,s=sign(p.x);
  float head=smoothstep(1.462,1.55,y)*(1.0-smoothstep(0.13,0.22,x));
  float jaw=1.0-smoothstep(1.545,1.632,y);
  float width=mix(uFaceContour.x,uFaceContour.y,jaw);
  float crown=smoothstep(1.671,1.795,y);
  p.x*=1.0+head*(width+uFaceEyes.z*crown*0.75);
  { // v54 the line of the face: from the cheekbone it runs in to a small chin, instead of a round bowl
    float fr=smoothstep(-0.045,0.05,z)*smoothstep(1.475,1.515,y),lo=1.0-smoothstep(1.528,1.625,y),ck=exp(-pow((y-1.600)/0.024,2.0));
    p.x*=1.0-fr*(0.095*lo*lo+0.012*ck);
    float ch=(1.0-smoothstep(1.52,1.556,y))*smoothstep(0.03,0.075,z)*smoothstep(1.485,1.515,y);
    p.y-=0.0022*ch*(1.0-smoothstep(0.0,0.05,x));p.z+=0.0015*ch*(1.0-smoothstep(0.0,0.03,x)); }
  p.x+=uFaceEyes.z*crown*smoothstep(-0.075,0.08,z)*0.08;
  p.y+=(y-1.642)*head*(uFaceContour.z+uFaceEyes.z*crown);
  n.x/=1.0+head*width;
  n.y/=1.0+head*uFaceContour.z;
  float front=smoothstep(0.019,0.067,z),eyeX=x-0.047,eyeY=y-1.634;
  float eye=(1.0-smoothstep(0.32,1.0,length(vec2(eyeX/0.048,eyeY/0.043))))*front;
  p.x+=s*(eyeX*uFaceFeatures.z+uFaceFeatures.w)*eye;
  p.y+=(eyeY*uFaceEyes.x + clamp(eyeX/0.024,-1.1,1.1)*uFaceEyes.y)*eye;
  float nose=(1.0-smoothstep(0.18,1.0,length(vec2(x/0.032,(y-1.607)/0.037))))*front;
  p.z+=nose*uFaceFeatures.x;
  p.x+=s*x*nose*uFaceFeatures.y;
  float mouth=(1.0-smoothstep(0.28,1.0,length(vec2(x/0.055,(y-1.566)/0.030))))*front;
  p.x+=s*x*mouth*uFaceContour.w;
}
#endif
#ifdef TEX
layout(location=6) in vec2 aUV;out vec2 vUV;out vec3 vBP;out vec3 vBN;out float vLoose; // v19 GLB 캐릭터: 텍스처 좌표 (assets/heroes, js/heroasset.js) · v24 vBP: the bind-pose position (the face is drawn on in these metres)
#endif
#ifdef OUTLINE
uniform float uOutline,uHull,uPxK;uniform vec3 uCamPos;
#endif
#ifdef LEAF
uniform vec3 uCamR,uCamU;out vec3 vLeaf;
#ifndef DEPTH
uniform vec3 uSunDir,uCamPos;
#endif
#endif
out vec3 vN;out vec3 vC;out vec3 vW;out vec4 vS;out float vSoft;
#ifndef DEPTH
uniform vec4 uShN; // v64 soft shadows: xyz = toward the light, w = how far (m) off a surface that the light only grazes its point is looked up in the shadow map, so a wide soft edge does not stripe it (0 = as before)
#endif
#if !defined(SKIN) && !defined(TERRAIN)
out vec2 vGrowth;
#endif
#ifdef TERRAIN
out vec2 vGrd; // v72 how trodden, how stony
#endif
#if defined(SKIN) && !defined(TEX) && !defined(OUTLINE) && !defined(DEPTH)
out vec4 vCoat;out vec3 vComb;uniform float uFleece;uniform vec4 uBrush;flat out float vNap;
#endif
void main(){
#ifndef SKIN
  aPos=aPos0;aNrm=aNrm0.xyz;aCol=aCol0;aBone=aBone0;
  if(uQ.w>0.0){aPos=aPos0*uQ.w+uQ.xyz;aCol.a=unpackHalf2x16(uint(aQ.y*65535.0+0.5)).x;aBone=-(floor(aCol0.a*255.0+0.5)*128.0+floor(aNrm0.w*127.0+0.5))/256.0;}
#endif
  vec4 p=vec4(aPos,1.0);vec3 n=aNrm;
#ifdef OUTLINE
  if(uHull>0.5)n=aCol.rgb; // v30 the textured people carry an unbroken direction for their ink line
#endif
#ifdef TEX
  vUV=aUV;vBP=aPos;vBN=aNrm;vLoose=step(aCol.a,-1.5);
#endif
#ifdef SKIN
  float ab=aBone<0.0?-aBone-1.0:aBone;int flg=aBone<0.0?1:0,bi=int(ab+0.5); // a negative code marks the hair and the satchel (js/heroasset.js)
#ifdef TEX
  {int ha=bi&31,hb=(bi>>5)&31;if(vLoose<0.5&&(ha==11||ha==12||hb==11||hb==12))vLoose=-1.0;} // v67 a hand (and its wrist)
#endif
  if(uBody.w>0.25)sculptBody(p.xyz,n,bi,flg,float((bi>>10)&255)/255.0);
  if(uFaceEyes.w>0.5 && p.y>1.462)sculptFace(p.xyz,n);
  if(uCurl.x>0.01 && p.y<0.875 && abs(p.x)>0.15){int hb=bi&31;if(hb==11||hb==12){ // every finger folds at its three joints toward the palm, the thumb lies over them
    float sd=sign(p.x);vec2 wr=vec2(0.2079,0.9443);vec3 q=vec3((vec2(p.x*sd,p.y)-wr)/uCurl.y+wr,p.z);vec2 m=vec2(n.x*sd,n.y);
    if(q.z>0.046&&q.x<0.226&&q.y>0.785){float a=uCurl.x*0.6*smoothstep(0.862,0.82,q.y);q.zy=crl(q.zy,vec2(0.066,0.85),a);q.x-=0.012*uCurl.x*smoothstep(0.85,0.8,q.y);}
    else if(q.y<0.84){float a3=uCurl.x*0.75*smoothstep(0.75,0.736,q.y),a2=uCurl.x*1.5*smoothstep(0.786,0.766,q.y),a1=uCurl.x*1.25*smoothstep(0.838,0.806,q.y);
      q.xy=crl(q.xy,vec2(0.221,0.743),a3);q.xy=crl(q.xy,vec2(0.239,0.776),a2);q.xy=crl(q.xy,vec2(0.243,0.822),a1);m=crl(m,vec2(0.0),a1+a2+a3);}
    p.xyz=vec3(((q.xy-wr)*uCurl.y+wr)*vec2(sd,1.0),q.z);n.xy=vec2(m.x*sd,m.y);}}
  int b0=bi&31;int b1=(bi>>5)&31;float bw=float((bi>>10)&255)/255.0;
  mat4 B=uBones[b0]*(1.0-bw)+uBones[b1]*bw;
  // When the arm is overhead, the two linear skin frames almost cancel.
  // Build an intermediate shoulder frame on the OUTSIDE of the chest.
  // Its direction stays continuous even as the elbow rolls past 180°.
  int armBone=b0==1?b1:b0;
  if(uSleeve>.5 && (b0==1||b1==1) && (armBone==3||armBone==5)){
    mat3 spine=mat3(uBones[1]),arm=mat3(uBones[armBone]);
    float sd=armBone==5?-1.0:1.0;
    float raised=1.0-smoothstep(-.91,.37,dot(normalize(arm[1]),normalize(spine[1])));
    vec3 Z=normalize(spine[2]+.68*arm[2]);
    vec3 X=normalize(cross(spine[1]+arm[1]-sd*1.5*spine[0],Z));
    vec3 Y=cross(Z,X);
    mat3 arc=mat3(X,Y,Z)*length(spine[0]);
    mat3 turn=(arc-(spine+arm)*.5)*(3.48*bw*(1.0-bw)*raised*smoothstep(1.20,1.355,aPos.y));
    turn[1]*=mix(.33,1.,smoothstep(1.34,1.422,aPos.y));
    vec3 pivot=sd<0.?vec3(-.1577,1.41,-.0191):vec3(.154,1.41,-.0187);
    B[0].xyz+=turn[0];B[1].xyz+=turn[1];B[2].xyz+=turn[2];
    B[3].xyz-=turn*pivot;
  }
  p=B*p;n=mat3(B)*n;
  if(bi>=262144){ // cloth and hair: weight 0..1 in the high bits
    float sy=float(bi>>18)/31.0,dl=length(uSway.xz);vec3 nn=normalize(n);
    vec3 o=uSway.xyz;o.xz*=dl>0.001?mix(0.06,1.0,smoothstep(-0.5,0.4,dot(nn.xz,uSway.xz/dl))):1.0; // the side that meets the wind lies against the legs
    o.xz+=vec2(nn.z,-nn.x)*uSwirl;o+=nn*sin(uTime*7.0-aPos.y*13.0+aPos.x*9.0)*uSway.w;o.y+=dl*dl*1.6*sy;
    p.xyz+=o*sy;}
#endif
#ifdef INST
  float c=cos(iA.w),s=sin(iA.w);p.xyz*=iB.x;p.xz=vec2(c*p.x+s*p.z,-s*p.x+c*p.z);n.xz=vec2(c*n.x+s*n.z,-s*n.x+c*n.z);p.xyz+=iA.xyz;
#endif
  vec4 w=uModel*p;
  float sw=aCol.a;vSoft=0.0;
#ifndef SKIN
  vSoft=min(0.0,aBone); // -1 bark, -2 date palm
#ifndef TERRAIN
  float mode=floor(aBone*.125+.5);
  vGrowth=vec2(-sw-8.,mode*8.-aBone);
  if(aBone< -28.)vSoft=mode;
#else
  vGrd=vec2(0.0,clamp(-sw,0.0,1.0)); // v72 the ground (js/world.js groundLight): one number holds the slope ten bits fine (eight bits drew steps on a smooth dune) and how trodden the place is
  if(aBone>0.5){float q=aBone-1.0,t=floor(q/1048576.0);q-=t*1048576.0;float iz=floor(q/1024.0);vec2 h=vec2(q-iz*1024.0,iz)/1023.0*2.0-1.0;n=vec3(h.x,sqrt(max(0.0,1.0-dot(h,h))),h.y);vGrd.x=t/15.0;}
#endif
#endif
#ifdef SKIN
  vSoft=clamp(sw*2.0,0.0,1.0);
#if !defined(TEX) && !defined(OUTLINE) && !defined(DEPTH)
  vComb=aNrm;
  vNap=float(gl_InstanceID)*.2;
  if(gl_InstanceID>0 && sw< -1.5 && sw>=-5.0){
    // Short down in the gap between the guard hairs. Keep the root on its
    // own skinned surface, including when the head turns to graze.
    float nap=sw< -4.5?.024:sw< -3.5?.013:sw< -2.5?.021:.003;
    vec3 flow=vec3(.14*sin(aPos.y*uFleece*47.0),-.31,-.31)*vNap;
    if(sw== -3.){
      vec3 q=aPos*uFleece;
      nap=.035+.007*sin(q.z*49.+q.y*21.)+.005*cos(q.x*39.+q.z*13.);
      flow=vec3(q.x*.67,-.619,-.271)*vNap;
    }
    if(sw== -3.&&uBrush.w>0.){
      float press=uBrush.w*(1.-smoothstep(.034,.157,distance(w.xyz,uBrush.xyz)));
      nap*=1.-.43*press;
    }
    w.xyz+=mat3(uModel)*mat3(B)*(aNrm+flow)*nap*vNap/max(.01,uFleece);
  }
  vCoat=vec4(aPos*(uFleece>.01?uFleece:1.0),max(0.0,-sw-1.0)*step(0.01,uFleece));
  if(sw< -63.5){
    float pair=-sw-64.;
    vCoat=vec4(floor(pair/32.)/16.,mod(pair,32.)/16.,0.,40.);
  }
  else if(sw<= -26. && sw>= -35.){
    // A gust rolls over the loose ends in step with the pasture.
    // The root and every weighted joint stay attached to the same skin.
    bool staple=sw<= -32.;
    float d=-sw-(staple?32.:26.),u=step(1.5,d),tip=d-u*2.;
    vCoat=vec4(u,tip,1.,staple?6.:5.);
    float phase=-dot(w.xz,uBreeze.xy);
    float sway=waveTravel(w.xyz);
    float gust=(.0034+.0031*sway)*tip*tip*min(uWind,1.5)/max(.01,uFleece);
    if(uBrush.w>0.){
      // Compress the tips under the palm. Weight by distance to the palm
      // on this animal only. The roots stay put as it lifts away.
      vec3 d=w.xyz-uBrush.xyz;
      float press=uBrush.w*(1.-smoothstep(.033,.155,length(d)))*tip;
      w.xyz+=vec3(d.x*.086,-.0215,d.z*.128)*press;
    }
    w.xz+=gust*uBreeze.xy;
    w.y+=gust*.386*cos(3.1*uBreeze.z+phase+aPos.z*18.);
  }
  else if(sw< -13.5){vCoat.w=-sw-6.0;}
  else if(sw< -12.0){ vCoat.w=7.0; }
  else if(sw< -7.0){
    float d=-sw-8.0,u=step(1.5,d);
    vCoat=vec4(u,d-u*2.0,0.0,6.0);
  }
#endif
  sw=0.0;
#endif
#ifdef LEAF
  vLeaf=vec3(0.0);vec3 leafO=vec3(0.0);float leafK=0.0;
  if(aBone>=64.0){ // palm frond. 32 u intervals and 96 v intervals
    float q=aBone-64.0,x=floor(q/128.0);
    vLeaf=vec3((vec2(x/32.0,(q-x*128.0)/96.0)*.985+vec2(1.0075,3.0075))*vec2(.5,.25),5.0);
  }else if(aBone>1.5){ // a leaf card: open it towards the eye (or, in the shadow map, towards the sun), each at its own roll
    float q0=aBone-2.0,kd=floor(q0*0.25+0.01),q1=q0-kd*4.0;vec2 cq=vec2(mod(q1+0.01,2.0),floor(q1*0.5+0.01));cq.x=floor(cq.x+0.02);
    vec2 atlas=vec2(mod(kd,2.0),floor(kd*.5+.01));
    if(kd>3.5&&kd<5.5){
      // Crossed grain planes are fixed in the field, also in the shadow pass.
      vLeaf=vec3((vec2(cq.x,1.0-cq.y)*.986+.007+atlas)*vec2(.5,.25),kd-1.0);
    }else{
    float hr=fract(sin(dot(aPos,vec3(12.99,78.23,37.72)))*4375.85),ro=(hr-0.5)*2.6+(waveTravel(w.xyz)*.087+sin(uBreeze.z*3.36+hr*6.28)*.027)*min(2.1,uBreeze.w);
    float sz=sw;
#ifdef INST
    sz*=iB.x;
#endif
#ifndef DEPTH
    sz*=smoothstep(0.35,1.0,length(w.xyz-uCamPos)/max(sw,0.4)); // a tuft right in front of the eye shrinks away instead of filling the picture
#endif
    vec2 k=cq-0.5;k=vec2(cos(ro)*k.x-sin(ro)*k.y,sin(ro)*k.x+cos(ro)*k.y);
    leafO=(uCamR*k.x+uCamU*k.y)*sz;leafK=1.0;vLeaf=vec3((cq*.985+.0075+atlas)*vec2(.5,.25),kd>3.5?2.0:1.0);
    sw=0.6;
    }
  }
#endif
  if(sw>0.0){
    float phase=dot(w.xz,uBreeze.xy);
    float arch=waveTravel(w.xyz),sway=sw*min(2.24,uBreeze.w);
    float twist=sin(uBreeze.z*2.73-phase*.51+w.y*.56);
    w.xz+=sway*(uBreeze.xy*(.036+.117*arch)+vec2(-uBreeze.y,uBreeze.x)*(.034*twist));
#ifdef LEAF
    w.y+=sway*(.031*twist-.015*arch);
#endif
  }
  vN=normalize(mat3(uModel)*n);
#ifdef LEAF
  if(leafK>0.5){w.xyz+=leafO;vN=normalize(vN+normalize(leafO)*0.62);}
#endif
#ifdef OUTLINE
  float d=length(w.xyz-uCamPos);float ow=aCol.a< -1.5?0.33:aCol.a<0.0?1.0+aCol.a:1.0;
#ifdef SKIN
  ow*=aCol.a>0.3?0.55:1.0; // v17.0 외곽선: skin (face, neck, hands) gets a thinner line than cloth and hair
#endif
  float pxw=uPxK*d,lw=uOutline*ow*clamp(d*0.045,0.7,4.0),lt=lw/max(pxw,1e-6); // v30 a line thinner than a pixel came out as a row of dots: it is never drawn thinner than one, it grows paler instead (and very far off there is none, see the outline pass)
  w.xyz+=vN*max(lw,pxw*1.15);
#ifdef SKIN
  if(uHull>0.5)w.xyz+=(w.xyz-uCamPos)/d*(flg==1&&aPos.y>1.5?0.035:0.02); // and it stands a little behind them: an edge against something farther off is inked, a crease within the hair or the cheek is not
#endif
#endif
  vW=w.xyz;vC=aCol.rgb;
#ifdef OUTLINE
  if(uHull>0.5)vC=vec3(0.55,0.42,0.36)*mix(2.7,1.0,smoothstep(0.25,0.95,lt));
#endif
#ifdef INST
  vC*=iB.yzw;
#if !defined(DEPTH) && !defined(LEAF)
  if(uGust>0.0&&aCol.a>0.05)vC*=1.0+uGust*min(aCol.a,1.0)*(0.52*gustAt(w.xz)-0.06)*vec3(1.0,0.96,0.72); // v68 the gust that runs over the grass runs on through the corn and the reeds
#endif
#endif
#ifdef DEPTH
  vS=uShadowVP*w;
#elif defined(SKIN)
  vS=uShadowVP*(w+vec4(vN*(uShN.w*0.6*(1.0-clamp(dot(vN,uShN.xyz),0.0,1.0))),0.0));
#else
  vS=uShadowVP*(w+vec4(vN*(uShN.w*(1.0-clamp(dot(vN,uShN.xyz),0.0,1.0))),0.0));
#endif
#ifdef LEAF
#ifndef DEPTH
  if(leafK>0.5)vS=uShadowVP*(w+vec4(uSunDir*1.5,0.0)); // a crown is shaded by its own round shape, not by speckles of its own shadow
#endif
#endif
#ifdef PANO
  gl_Position=pano(w.xyz);
#else
#ifdef DEPTH
  gl_Position=uVP*w;
#else
  gl_Position=uVP*w;
#endif
#endif
}`;
const WIND_BAND = `
uniform vec4 uBreeze; // xz direction, integrated travel time, strength
float wbN(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);vec4 h=texelFetch(uNoise,ivec2(mod(i,256.0)),0);return mix(mix(h.x,h.y,f.x),mix(h.z,h.w,f.x),f.y);}
// One slow shadow crosses earth, trees, people and blades without a
// phase change. Soft edges do not shimmer on thin moving geometry.
float cloudLight(vec2 p,float cover,float mobile){
  if(cover<.01)return 1.;
  vec2 a=(p-uBreeze.xy*uBreeze.z*1.425)*(cover>=2.?.041:.0228);
  float big=wbN(a+vec2(3.5,7.16));
  float soft=mobile>.5?.5:wbN(a*2.342+5.17);
  if(cover>=2.){float cv=cover-2.,n=big*.813+.187*soft,th=mix(.66,.40,cv);return 1.-smoothstep(th,th+.19,n)*mix(.42,.58,cv);} // v65 cloud shadows one sees: under a clear sky a few dark, soft-edged islands drift over the land; more and wider ones as it clouds over
  return 1.-smoothstep(.427,.704,big*.813+.187*soft)*cover*.542;
}
float windBand(vec2 p,float t){vec2 d=uBreeze.xy;t=uBreeze.z;float a=dot(p,d),b=dot(p,vec2(-d.y,d.x));return smoothstep(0.60,0.86,wbN(vec2(a*0.185-t*1.02,b*0.052+3.0)))*(0.55+0.45*wbN(vec2(a*0.5-t*2.2,b*0.3)));}
`;
/* v62 the colour the air has at the horizon in one direction: warmer and brighter toward the sun, a little rose-violet away from a low sun.
   The far land (fog), the far ridges (js/vista.js), the foot of the sky and the sky mirrored in water all take it, so they sit in one air. */
const AIRCOL = G.AIRCOL = `uniform vec4 uAtmS,uAtmA; // v63 the model of the air (js/world.js G.Atmo): rgb = what the rim of the sky is multiplied by toward the light (S) and away from it (A) · S.a = on · A.a = the shadow of the earth opposite a set sun
vec3 airCol(vec3 base,vec3 sunCol,vec3 L,vec3 dir,float day){
  float cs=dot(normalize(dir.xz+vec2(1e-4)),normalize(L.xz+vec2(1e-4)));
  if(uAtmS.a>0.5){float s=max(cs,0.0),a=max(-cs,0.0);a*=a;return base*(1.0+(uAtmS.rgb-1.0)*(s*s)+(uAtmA.rgb-1.0)*a)*mix(vec3(1.0),vec3(0.62,0.70,0.90),a*uAtmA.a);}
  float side=cs*0.5+0.5;float low=pow(1.0-clamp(L.y,0.0,1.0),5.0)*day;
  vec3 c=mix(base,base*vec3(1.08,1.0,0.92)+vec3(0.04,0.028,0.01),side*0.55*day);
  c+=sunCol*vec3(1.0,0.5,0.26)*(low*side*side*side*0.42);
  c+=vec3(0.18,0.08,0.22)*(low*(1.0-side)*(1.0-side)*0.30);
  return c;}
`;
const FS_COMMON = `
uniform vec3 uSunDir,uSunCol,uSkyAmb,uGndAmb,uFogCol,uCamPos;uniform float uFogDen,uShadowOn,uShadowTexel;
uniform float uValley;
uniform vec4 uGfxD; // v62 G.GFX part two: water, air, grass, day (1 - night)
uniform vec4 uAtmX,uAtmL; // v63 the model of the air: X.rgb = how fast each colour is lost with distance, X.a = mist in the low land · L.rgb = warmer light on faces turned to the low sun's side of the sky (cooler on the others), L.a = the glow of haze round the sun
uniform vec4 uGfxA,uGfxB,uGfxC; // v61 G.GFX: A = shade, bounce, flat, ground · B = cel, rim, room (already × indoors), 0 · C = sGain, sViolet, sVeil, bK. All 0 = the old picture
uniform vec3 uFogX; // (z = v18.6 draw-distance factor: 1 = the old 105–170 m full-fog band, 0.7 = 74–119 m)  // v18.3 P10: x = how much the haze glows towards the sun, y = how fast the air thins with height (0, 0 = the old fog exactly)
uniform highp sampler2DShadow uShadow;
uniform highp sampler2D uShadowD; // v64 the same map read as plain depth (a sampler object without the compare): how far above a point its caster stands
uniform vec4 uShK; // v64 soft shadows (G.GFX.soft): x = 0 the old four taps · 1 one tap (the lowest tier) · 2 a soft disc of one width · 3 a disc that is tight at the caster's foot and widens with the distance to it; y = width at the foot, z = widening per unit of depth, w = the widest (all in the map's own measure)
uniform vec4 uGfxE; // v64 G.GFX part 3b: x = the warm edge of a shadow, y = cloud shadows one sees, z = the new falloff of lamps and fires, w = how faint a shadow is by moonlight
const vec2 SHD[12]=vec2[12](vec2(0.2041,0.0),vec2(-0.2607,0.2388),vec2(0.0399,-0.4547),vec2(0.3286,0.4286),vec2(-0.6030,-0.1067),vec2(0.5712,-0.3634),vec2(-0.1911,0.7108),vec2(-0.3642,-0.7017),vec2(0.7905,0.2887),vec2(-0.8225,0.3395),vec2(0.3966,-0.8472),vec2(0.2929,0.9341));
#ifdef TERRAIN
const float GZC=0.008; // v72 open ground under a low sun runs steeply in depth: held at 0.003 the shadow of a dune ended in stairs
#else
const float GZC=0.003;
#endif
float shadowF0(vec4 S){
  if(uShadowOn<0.5)return 1.0;
  vec3 c=S.xyz/S.w*0.5+0.5;
  if(uShK.x<0.5){
    if(c.x<0.0||c.x>1.0||c.y<0.0||c.y>1.0||c.z>1.0)return 1.0;
    float t=uShadowTexel,z=c.z-0.00035;
    float s=texture(uShadow,vec3(c.xy+vec2(-t,-t),z))+texture(uShadow,vec3(c.xy+vec2(t,-t),z))+texture(uShadow,vec3(c.xy+vec2(-t,t),z))+texture(uShadow,vec3(c.xy+vec2(t,t),z));
    float e=smoothstep(0.9,1.0,max(abs(c.x-0.5),abs(c.y-0.5))*2.0);
    return mix(s*0.25,1.0,e);
  }
  vec3 dx=dFdx(c),dy=dFdy(c); // (how the depth of this very surface runs across the map: each tap is compared with the surface where IT lies, so a wide disc does not stripe a slope)
  if(c.x<0.0||c.x>1.0||c.y<0.0||c.y>1.0||c.z>1.0)return 1.0;
  vec2 q=(c.xy-0.5)*2.0;float e=smoothstep(0.40,0.98,dot(q,q)); // the shadow thins out in a round toward the rim of the map instead of ending at a straight line
  if(e>0.995)return 1.0;
  float z=c.z-0.00035;
  if(uShK.x<1.5)return mix(texture(uShadow,vec3(c.xy,z)),1.0,e);
  float det=dx.x*dy.y-dx.y*dy.x;vec2 gz=abs(det)>1e-13?vec2(dy.y*dx.z-dx.y*dy.z,dx.x*dy.z-dy.x*dx.z)/det:vec2(0.0);
  /* five probes over the widest disc say at once whether the point lies wholly in the light or wholly in the shade (most points do: they cost what the old four taps cost).
     Only along an edge the distance to the caster is read (plain depth at the same five places) and a disc of twelve taps is laid out: tight at the caster's foot, wider far from it.
     Nothing in it is left to chance: the pattern is fixed to the map, and the map moves in whole texels, so the edge neither crawls nor sparkles. */
  vec2 k=vec2(uShK.w*0.62,-uShK.w*0.62);float g1=clamp(dot(gz,k.xx),-GZC,GZC),g2=clamp(dot(gz,k.yx),-GZC,GZC);
  float ps=texture(uShadow,vec3(c.xy,z))+texture(uShadow,vec3(c.xy+k.xx,z+g1))+texture(uShadow,vec3(c.xy-k.xx,z-g1))+texture(uShadow,vec3(c.xy+k.yx,z+g2))+texture(uShadow,vec3(c.xy-k.yx,z-g2));
  if(ps>4.995)return 1.0;
  if(ps<0.005)return e;
  float r=uShK.w*0.6;
  if(uShK.x>2.5){
    float zb=0.0,nb=0.0,d;
    d=texture(uShadowD,c.xy).r;if(d<z){zb+=d;nb+=1.0;}
    d=texture(uShadowD,c.xy+k.xx).r;if(d<z+g1){zb+=d;nb+=1.0;}
    d=texture(uShadowD,c.xy-k.xx).r;if(d<z-g1){zb+=d;nb+=1.0;}
    d=texture(uShadowD,c.xy+k.yx).r;if(d<z+g2){zb+=d;nb+=1.0;}
    d=texture(uShadowD,c.xy-k.yx).r;if(d<z-g2){zb+=d;nb+=1.0;}
    r=nb>0.5?clamp(uShK.y+(z-zb/nb)*uShK.z,uShK.y,uShK.w):uShK.y;
  }
#ifdef TERRAIN
  r=mix(r,uShK.w,0.85*(1.0-smoothstep(0.14,0.36,uSunDir.y))); // v72 (the width read from single texels jumped from one to the next)
#endif
  float s=0.0;
  for(int i=0;i<12;i++){vec2 o=SHD[i]*r;s+=texture(uShadow,vec3(c.xy+o,z+clamp(dot(gz,o),-GZC,GZC)));}
  return mix(s*0.083333,1.0,e);
}
float shadowF(vec4 S){float s=shadowF0(S);return uGfxE.w>0.0?mix(s,1.0,uGfxE.w):s;} // v64 by moonlight a shadow is faint (uGfxE.w: how much of it the night takes away)
uniform float uGfxN,uGlo;vec3 moonC(vec3 c){if(uGfxN<=0.0)return c;float l=dot(c,vec3(0.3,0.55,0.15));return mix(c,l*vec3(0.74,0.95,1.36),uGfxN);} // v65 by moonlight open ground and grass are silver-blue, not the yellow-green of sand under a blue light (G.GFX.moonCool); the warm pool of a lamp is laid on after it
// v31 firelight: camp fires, lamps and torches light the ground, walls and people round them (js/firelight.js gathers them; w = reach in metres)
uniform vec4 uPt[8];uniform vec3 uPtC;uniform int uPtN;
uniform vec3 uPtK[8]; // v64 each flame its own colour and strength (G.GFX.lamp; uGfxE.z = 0: the one colour uPtC, as before)
vec3 ptS(vec3 c,vec3 a,float k){if(uGfxE.z<1.01)return a;k*=uGfxE.z-1.0;vec3 w=vec3(0.3,0.5,0.2);float la=dot(a,w),x=max(dot(c,w)*0.8+la-0.34,0.0)*k;return a/(1.0+x*3.0)*mix(vec3(1.0),vec3(1.05,1.02,0.72),min(x*1.6,1.0))-c*vec3(0.03,0.10,0.26)*min(la*2.2*k,1.0);} // v66 what is bright already takes less of the flame, and that part deeper in colour: linen by the fire is honey-coloured, not white (k: cloth and skin 1, ground and walls less)
vec3 ptL(vec3 p,vec3 n,float k){
  if(uGfxE.z>0.5){ // a light out of reach costs one compare; within reach it falls off like a real flame (steep near it, a long soft skirt that ends exactly at its reach)
    vec3 s=vec3(0.0);float far=smoothstep(24.0,40.0,distance(p,uCamPos)); // v66 far off, the corners of a house are merged (lodBuild) and its normals run round them: a lamp drew a hard fan of triangles there, now it wraps softly
    for(int i=0;i<8;i++){if(i>=uPtN)break;vec3 d=uPt[i].xyz-p;float r2=dot(d,d),q2=uPt[i].w*uPt[i].w;if(r2>=q2)continue;float x=r2/q2,a=(1.0-x)*(1.0-x)/(1.0+5.0*x),nd=dot(n,d*inversesqrt(max(r2,0.0025)));s+=uPtK[i]*(a*mix(1.0,mix(max(nd,0.0),0.62+0.18*nd,far),k));}
    float l=dot(s,vec3(0.3,0.5,0.2));if(l<=0.44)return s; // (several lamps together never burn a wall or a coat out)
    return s*((0.44+0.36*(1.0-exp((0.44-l)/0.36)))/l);}
  float s=0.0;for(int i=0;i<8;i++){if(i>=uPtN)break;vec3 d=uPt[i].xyz-p;float r=length(d),a=max(1.0-r/uPt[i].w,0.0);s+=a*a*mix(1.0,max(dot(n,d/max(r,0.05)),0.0),k);}s=s<0.55?s:0.55+0.45*(1.0-exp((0.55-s)/0.45));return uPtC*s;}
/* v70 the light of the drawn fire (G.GFX.fire2): a round pool, near the flame bright and yellowish, farther out deeper orange, sinking in three soft steps into the blue of the night.
   uFl: x on · y how much it is day (then only what lies in the shade takes the light) · z how dark the shadows of light 0 are · w time.
   kind: 0 walls, things · 4 open ground and grass · 1 people and animals: a warm bright side, a thin warm edge, and the side turned away keeps the night · 2 leaves · 3 what polished brass mirrors */
uniform vec4 uFl;
/* uFlA: the flame as its map was drawn, the bearing in the middle · uFlB: steepest down, scale, nearest caster, size of the flame · uFlW: how far the heart of the flame has wandered from there */
uniform highp sampler2D uFlS;uniform vec4 uFlA,uFlB,uFlW;
vec4 fsAt(vec3 e){return textureLod(uFlS,vec2((atan(e.z,e.x)-uFlA.w)*0.15915494+0.5,(e.y/max(length(e.xz),0.05)-uFlB.x)*uFlB.y),0.0);}
float fireSh(vec3 p,vec3 n,int kind){
  vec3 e=p-uFlA.xyz;if(kind!=4)e+=n*(0.02+0.030*length(e)*(1.0-max(-dot(n,e)/max(length(e),0.1),0.0)));float h=length(e.xz),t=(e.y/max(h,0.05)-uFlB.x)*uFlB.y;if(h<uFlB.z*1.02||t<=0.0||t>=1.0)return 1.0;
  vec4 m=fsAt(e);if(max(m.r,m.b)<0.008)return 1.0; /* nothing stands that way */
  float D=uFlB.z*(m.b>m.r?m.b/max(m.a,0.002):m.r/max(m.g,0.002)),q=clamp(h/max(D,0.1)-1.0,0.0,2.5);
  m=fsAt(e+uFlW.xyz*q); /* the farther behind its caster, the wider the shadow swings when the flame sways */
  float k=smoothstep(0.008,0.085,uFlB.w*(1.0/max(D,0.1)-1.0/h)); /* and the softer is its edge */
  vec2 c=mix(m.rg,m.ba,max(k,0.15));if(c.x<0.004)return 1.0;D=uFlB.z*c.x/max(c.y,0.002);
  float bi=kind==4?0.10:kind==1?0.34:0.14+0.035*h*h/max(abs(e.y),0.15); /* (nobody shades himself: his own dark side does that) */
  return 1.0-uFl.z*smoothstep(0.0,0.92,c.x)*smoothstep(bi*0.35,bi,h-D)*mix(1.0,0.55,smoothstep(0.5,6.0,h-D));}
float fireNear=0.0; // how deep in the pool a point lies, whether the light reaches it or not
vec3 fireL(vec3 p,vec3 n,vec3 v,int kind){
  vec3 s=vec3(0.0);float far=smoothstep(24.0,40.0,distance(p,uCamPos)),w=0.05*sin(p.x*1.9+1.6*sin(p.z*1.7)+0.9*p.y),bounce=mix(0.08,0.27,uGfxB.z); /* (between walls the light comes back from everywhere) */
  for(int i=0;i<8;i++){if(i>=uPtN)break;vec3 d=uPt[i].xyz-p;float q=uPt[i].w,r2=dot(d,d),x=r2/(q*q);if(x>=1.0)continue;
    float r=sqrt(r2),u=r/(q*(0.215+0.085*uGfxB.z))+w;u-=0.072*sin(6.9813*u); /* the steps: wide soft bands, their edges a little uneven as if laid on with a brush */
    float e=(1.0-x)*(1.0-x)/(1.0+u*u),a;
    if(kind==0||kind==4)d.y+=max(0.06*q,0.36)*smoothstep(0.045*q,0.23*q,r)*max(n.y,0.0); /* (open ground and walls take it as from a little higher up: a flame is tall) */
    float nd=dot(n,d)/max(length(d),0.05);
    if(kind==1){float ne=smoothstep(1.7,0.5,r);a=smoothstep(-0.34-0.18*ne,0.34,nd)*mix(0.66,1.0,smoothstep(0.25,0.85,nd));a=max(a,max(0.20+0.06*ne,bounce));float nv=1.0-max(dot(n,v),0.0);a+=0.40*nv*nv*nv*smoothstep(-0.55,0.15,nd);a*=mix(0.60,1.0,smoothstep(0.35,1.5,r));} /* (a little of it comes back from the ground: the dark side is never black) */
    else if(kind==2)a=0.50+0.42*nd;
    else if(kind==3)a=max(nd,0.0);
    else{a=smoothstep(-0.06,0.16,nd)*mix(mix(0.16,0.42,smoothstep(0.7,2.2,r)),1.0,max(nd,0.0));a=mix(bounce+(1.0-bounce)*a,0.62+0.18*nd,far);}
    fireNear=max(fireNear,e*clamp(uPtK[i].r-0.9,0.0,1.0));if(a<=0.001)continue;
    if(i==0&&uFl.z>0.0){float am=min(a,bounce);a=am+(a-am)*fireSh(p,n,kind);} /* (what comes back from the walls fills the shadow) */
    vec3 k=uPtK[i];s+=k*(k.b>k.r?vec3(1.0):exp2(log2(max(e,0.0001))*vec3(0.0,0.22,0.44)*(1.0-0.6*uGfxB.z)))*(e*a);}
  float l=dot(s,vec3(0.3,0.5,0.2));return l<=0.72?s:s*((0.72+0.36*(1.0-exp((0.72-l)/0.36)))/l);}
/* laid over what the night shows: greens turn to olive and gold, and where the fire rules, the blue of the moon gives way */
vec3 fireOn(vec3 c,vec3 col,vec3 p,vec3 n,vec3 v,int kind,float lit){vec3 s=fireL(p,n,v,kind)*(1.0-uFl.y*lit);float l=min(dot(s,vec3(0.3,0.5,0.2))*1.7,1.0);if(kind!=1){col.g=mix(col.g,min(col.g,col.r*0.84+0.02),0.8);col=mix(col,vec3(dot(col,vec3(0.36,0.50,0.14))),0.30);}
  s*=col/(0.82+(kind==1?0.55:0.95)*dot(col,vec3(0.3,0.5,0.2)));float ls=dot(s,vec3(0.3,0.5,0.2));float t0=kind==1?0.24:0.21,t1=kind==1?0.22:0.18;if(ls>t0){float m=t0+t1*(1.0-exp((t0-ls)/t1));s*=m/ls*mix(vec3(1.0),vec3(1.06,0.95,0.80),(m-t0)/t1);} /* white linen and limewash turn to honey and never burn out: the flame stays the brightest thing */
  return c*((1.0-(kind==1?0.14:0.45)*fireNear*(1.0-uFl.y))*(1.0-l*(1.0-uFl.y)*vec3(0.0,0.09,0.30)))+s;} /* (the eye gets used to the fire: beside it the night looks darker) */
#ifdef PAINT
vec3 tone(vec3 c){c*=0.96;c=clamp((c*(2.51*c+0.03))/(c*(2.43*c+0.59)+0.14),0.0,1.0);return clamp(mix(vec3(dot(c,vec3(0.299,0.587,0.114))),c,1.16),0.0,1.0);}
float stp(float a,float b,float x){return smoothstep(a,b,x);}
vec3 shadeT(vec3 col,float lit){float l=dot(col,vec3(0.34));return mix(mix(vec3(0.86,0.91,1.13),vec3(0.98,0.89,1.02),smoothstep(0.05,0.5,col.r-col.b)),vec3(1.0),lit);} // what lies in the shade takes the sky's blue; warm things keep some of their own warmth
#elif defined(REAL)
vec3 tone(vec3 c){c*=0.92;c=clamp((c*(2.51*c+0.03))/(c*(2.43*c+0.59)+0.14),0.0,1.0);return clamp(mix(vec3(dot(c,vec3(0.299,0.587,0.114))),c,1.04),0.0,1.0);}
#else
vec3 tone(vec3 c){c*=0.98;c=clamp((c*(2.51*c+0.03))/(c*(2.43*c+0.59)+0.14),0.0,1.0);return clamp(mix(vec3(dot(c,vec3(0.299,0.587,0.114))),c,1.3),0.0,1.0);}
#endif
` + AIRCOL + `
vec3 fog(vec3 c,vec3 w){
  vec3 rv=w-uCamPos;float d=length(rv);
  float hk=exp(-max(rv.y,0.0)*uFogX.y); // things above the eye stand in thinner air (a valley is hazier than a ridge)
  if(uGfxD.y>0.0)hk*=mix(1.0,0.66+0.52*exp(-max(w.y+0.5,0.0)*0.10),uGfxD.y); // v62 and low land lies in thicker air than the heights, by its own height: the river plain hazy, the ridges clear
  bool atm=uAtmS.a>0.5;float band=smoothstep(105.0*uFogX.z,170.0*uFogX.z,d);vec3 f3;
  if(atm){hk*=1.0+uAtmX.a*exp(-max(w.y+0.4,0.0)*0.5); // v63 mist lies in the low land and over the river at dawn
    f3=1.0-exp(-(d*uFogDen*hk)*uAtmX.rgb);f3=max(f3*f3*(3.0-2.0*f3),vec3(band));} // v63 blue is lost first: what is far turns blue, then pale, range behind range
  else{float f=1.0-exp(-d*uFogDen*hk);f=f*f*(3.0-2.0*f);f3=vec3(max(f,band));}
  float sc=pow(max(dot(rv/max(d,1e-3),uSunDir),0.0),5.0); // looking towards the sun the haze glows with its light
  vec3 haze=uFogCol+uSunCol*(uFogX.x*sc);
  if(uGfxD.y>0.0)haze=mix(haze,airCol(uFogCol,uSunCol,uSunDir,rv,uGfxD.w)+uSunCol*((atm?min(uAtmL.a,0.4):uFogX.x)*sc),uGfxD.y); // v62 the far land fades into the colour the sky has in that direction
  // The high edge of the playable hills used to turn solid white
  // against the sky. Use the sky light on that side of the valley.
  float shoulder=smoothstep(.012,.196,rv.y/max(1.,d))*uValley;
  haze=mix(haze,haze*.298+uSkyAmb*vec3(.897,1.045,1.265),shoulder*.782);
  float farEdge=170.*uFogX.z;
  float fade=smoothstep(135.*uFogX.z,farEdge,d);
  float form=.18*(1.-fade);
#ifdef TERRAIN
  // The high ground holds a little of its own colour longer than
  // actors in the valley. Let the ridge cast a visible sunward face.
  float height=smoothstep(7.,31.,rv.y);
  float end=farEdge+62.*uValley;
  float edge=1.-smoothstep(.721*end,end,d);
  form+=height*edge*(.109+.157*fade);
#endif
  f3*=1.-shoulder*form;
  return mix(c,haze,clamp(f3,0.0,1.0));}
`;
const FS_LIT = `
in vec3 vN;in vec3 vC;in vec3 vW;in vec4 vS;in float vSoft;
#if !defined(SKIN) && !defined(TERRAIN)
in vec2 vGrowth;
#endif
#ifdef SKIN
uniform highp sampler2D uFibre;uniform mediump sampler2D uFab;uniform float uWeave;
#ifndef TEX
uniform highp float uFleece;in vec4 vCoat;in vec3 vComb;uniform float uCoverage;flat in float vNap;
#endif
#endif
#ifdef CONTACT
uniform vec3 uFootL,uFootR;uniform vec4 uBed[2];
float contact(vec3 foot){
  vec3 delta=vW-foot;
  float radial=dot(delta.xz,delta.xz);
  return (1.0-smoothstep(0.001,0.055,radial))*(1.0-smoothstep(0.065,0.34,abs(delta.y+0.055)));
}
#endif
#ifdef LEAF
in vec3 vLeaf;uniform sampler2D uLeaf;uniform float uA2C;
#endif
uniform vec4 uSight;uniform vec3 uTint,uEmis,uRock;uniform float uBlade,uGone,uDet,uTime,uCloudSh,uCloudLo,uWall,uWorn,uWood,uLens; // uWall: v66 G.GFX.wall · uCloudSh: v18.3 P10 how dark a passing cloud's shadow is (0 = none)
#ifdef TEX
in vec2 vUV;uniform sampler2D uTex;
/* v23 마을 사람: 요셉 모델 하나를 사람마다 다시 칠한다 (js/folk.js). uMask 층 0 = 피부·머리카락·겉옷, 1 = 밝은 천·가죽·수염 자리,
   2 = 입술·볼. 새 색 × (텍셀 / 그 부위의 기준 색)이라 그려진 명암과 천의 짜임은 그대로 남는다. */
uniform mediump sampler2DArray uMask;uniform float uRe;uniform vec3 uRcSkin,uRcHair,uRcCoatA,uRcCoatB,uRcCloth,uRcLeath,uRcRosy,uRefS;uniform vec4 uRcK,uRefL;
/* v24 얼굴: the painted brows are wiped and drawn again per person (uFx0: height, thickness, tilt (+ = inner ends up: worried;
   - = down: stern), arch), with eye colour, lashes, age lines, the corners of the mouth and freckles (uFx1: smile, age, lashes,
   freckles). Emotions in a scene move the brows and the mouth (js/folk.js). Coordinates: the Joseph mesh's bind pose, metres. */
in vec3 vBP;in vec3 vBN;in float vLoose;uniform float uPlain,uClean,uGfxSkin;uniform highp float uBald;uniform float uFx;uniform vec4 uFx0,uFx1;uniform vec3 uBrowC,uEyeC;uniform float uShut,uMou;
float sdSeg(vec2 p,vec2 a,vec2 b){vec2 pa=p-a,ba=b-a;float h=clamp(dot(pa,ba)/dot(ba,ba),0.0,1.0);return length(pa-ba*h);}
float line(vec2 p,vec2 a,vec2 b,float w,float px){return 1.0-smoothstep(w*0.5-px,w*0.5+px,sdSeg(p,a,b));}
float hash2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
#endif
#if !defined(SKIN) && !defined(LEAF)
/* v68 the painted land (R.landTex): one layer = one ground; rg = its slope, b = its tone in a few values, a = its height. uLand: strength, level of the water. All of it is gone before its drawing is finer than a pixel. */
uniform mediump sampler2DArray uLandT;uniform vec4 uLand;
#ifdef TERRAIN
uniform vec4 uWay[6];uniform int uWayN;uniform float uTurf; // v69 the pieces of road near the eye: a.xz, b.xz
in vec2 vGrd;uniform vec4 uSand,uSandK; // v72 uSand: soft sand, blown sand over the ground, borders, painted wind · uSandK: gust overhead, fine drawing (1; 0 = the phones' cheap way), time of the wind, 0
#endif
vec4 landAt(vec2 uv,float l,float lod){return textureLod(uLandT,vec3(uv,l),lod)*2.0-1.0;}
#endif
out vec4 o;
` + NOISE + WIND_BAND + FS_COMMON + `
#ifdef TERRAIN
// one touch of the brush in every cell: a short bent stroke, thick at its foot, pointed at its tip. x = how much of it is here, y = its own tone
vec2 dab(vec2 p,float sz,float px,float lean,float few,float salt){vec2 q=p/sz,c=floor(q);vec4 h=texelFetch(uNoise,ivec2(mod(c+salt,256.0)),0);if(h.w>few)return vec2(0.0);
  float an=lean+(h.z-0.5)*2.4,cs=cos(an),sn=sin(an);vec2 v=q-c-0.34-0.32*h.xy;v=vec2(cs*v.x+sn*v.y,cs*v.y-sn*v.x);v.y+=v.x*v.x*(h.x-0.5)*1.6;
  float t=clamp(v.x/0.64+0.5,0.0,1.0),w=0.043*(1.0-t*t)*step(abs(v.x),0.32);return vec2(1.0-smoothstep(w,w+0.02+px/sz,abs(v.y))*1.0,h.z)*step(0.001,w);}
#ifdef PAINT
/* v72 the ripples of the wind: a wave across the wind. Two slow noises are read as one turning arrow and its angle is added to the phase: round every point where the arrow vanishes one crest more begins,
   so the crests bend, join and fork as real ones do (no tile, nothing stored). x = how the surface leans along the wind (long to windward, short to leeward), y = its height; both calm down at a fork. */
const vec2 WND=vec2(0.9052,0.4250);
vec2 ripple(vec2 P,float a,float k,float s,float bend,vec2 o){
  vec2 w=vec2(noise(P*s+o),noise(P*s*1.17+o.yx+31.7))-0.5;
  float ph=k*a+bend*(noise(P*s*2.3+o+7.0)-0.5)+atan(w.y,w.x),q=ph-0.55*sin(ph);
  return vec2(cos(q)*(1.0-0.55*cos(ph)),sin(q))*smoothstep(0.015,0.13,length(w));}
#endif
#endif
#ifdef SKIN
// A rosette is only a few pixels wide in the field. Resolve pigment in
// bind space, including the undercoat, instead of across a whole haunch.
#ifndef TEX
uniform vec4 uPelt;
uniform float uSurface;
// The down on the breast is much shorter than a folded flight feather.
// Coordinates stay attached to the skin when the wing spreads or is tucked.
vec3 wildlifeSkin(vec3 colour,vec3 p,float part){
  float kind=uPelt.x;
  if(kind==4.0){
    // Follow the transverse folds on the neck and the elbows. Use skin
    // coordinates for the pink orbital rims, pores and cheek stippling.
    vec3 q=vec3(abs(p.x),p.yz);
    vec2 uv=vec2(q.z-.41*q.x,q.y-.42*q.x);
    float pixel=length(fwidth(uv)), detail=1.-smoothstep(.003,.02,pixel);
    float mottles=noise(uv*14.2)-.5, pits=noise(uv*86.3);
    float neck=smoothstep(.537,.651,q.z)*(1.-smoothstep(.781,.842,q.z))*smoothstep(.21,.459,q.y)*(1.-smoothstep(.751,.913,q.y));
    float rolls=q.z-.128*q.y+.057*sin(5.21*q.y+.48)+.018*mottles+.004*noise(uv*44.);
    float stripe=abs(fract(11.5*rolls)-.5);
    float fold=1.-smoothstep(.04,.215,stripe);
    float joint=abs(fract((q.y+.012*mottles+.015*sin(21.*q.z))*21.)-.5);
    float cuff=(1.-smoothstep(.075,.266,joint))*(1.-smoothstep(.234,.319,q.y));
    float ring=length((q.yz-uPelt.yz)*vec2(1.,.849));
    float cheek=(1.-smoothstep(.02,.115,ring))*smoothstep(.085,.157,q.x);
    float nostril=smoothstep(1.109,1.378,q.z)*smoothstep(.45,.64,q.y);
    float skin=clamp(.68*cheek+.586*nostril+.194*neck+.171*mottles,0.,1.);
    colour=mix(colour,colour*vec3(1.19,.842,.796),skin);
    float line=1.-smoothstep(.002,.007,abs(ring-.044+.004*mottles));
    float spot=smoothstep(.739,.862,pits)*(.27+.69*smoothstep(.17,.377,mottles));
    return colour*(.997+.093*mottles+detail*(.08*(pits-.5)+.135*spot-.073*cuff
      -.143*line*cheek+.032*neck*cos(72.26*rolls)-.106*neck*fold));
  }
  if(kind<20.0){
    if(kind==1.0&&part>8.5){
      // Hexagonal scutes over the dome, with a separate band at its rim.
      vec2 a=vec2(p.x,p.z*.822)*(2.18+.51*(1.29-p.y));
      vec2 s=vec2(1.732,1.0);
      vec2 r=mod(a+.5*s,s)-.5*s,r2=mod(a,s)-.5*s;
      vec2 g=abs(dot(r,r)<dot(r2,r2)?r:r2);
      float u=max(g.y,dot(g,vec2(.866,.50)))*2.0;
      float ridge=1.0-smoothstep(.914,.999,u);
      float scratch=noise(a*9.0)-.5;
      float ring=cos(38.0*u+scratch*4.2+noise(a*3.51)*4.7);
      colour*=mix(.447,1.0,ridge)*(.995+.065*ring+.176*scratch);
      colour+=vec3(.148,.112,.052)*(1.0-smoothstep(.06,.56,u))*ridge;
      return colour;
    }
    vec2 a=vec2(p.z+.32*p.x,mix(p.x,p.y,abs(vComb.x)));
    a+=vec2(.017,.023)*noise(a*19.0);
    if(kind==2.0 || kind==3.0){
      float scaleBand=sin(9.4*p.z+3.2*p.x+2.6*noise(p.yz*4.0));
      colour*=1.0-.22*smoothstep(.15,.989,scaleBand);
    }
    a*=kind==2.0?vec2(6.,9.):vec2(15.,17.);
    a.x+=.37*mod(floor(a.y),2.);
    vec2 b=fract(a)-.5;
    float d=kind==2.0?max(abs(b.x),abs(b.y)):length(b);
    float mask=1.0-smoothstep(.383,.507,d);
    float v=clamp(1.-length(fwidth(a))*.951,0.0,1.0);
    return colour*(1.+v*(.242*mask-.16));
  }
  vec2 eye=uPelt.yz;
  float h=uPelt.w;
  vec2 a=vec2(p.z, p.y+.15*p.z-.23*abs(p.x));
  float down=1.-smoothstep(8.,9.,part);
  float neck=smoothstep(1.0,1.17,p.y);
  vec2 fibres=texture(uFibre,vec2(a.y*4.,a.x*2.73)).rg;
  a*=mix(vec2(6.4,14.9),vec2(10.4,21.7),down)*(1.+neck*.44);
  if(part>9.5)a=vec2(p.z*4.4,p.x*8.3);
  a+=.21*vec2(noise(a*.48),noise(a*1.06));
  a.x+=.37*mod(floor(a.y),3.);
  vec2 r=fract(a)-.5;
  float rib=abs(r.y+.048*sin(r.x*4.));
  float taper=smoothstep(.14,.473,rib);
  float d=.20-r.x-.43*taper;
  float tip=1.-smoothstep(.018,.135,abs(d));
  float vane=(1.-smoothstep(.016,.098,rib))+.336*cos((r.x-rib*.61)*54.);
  float fine=clamp(1.-length(fwidth(a))*1.67,0.,1.)*(1.-.64*neck);
  colour*=1.+fine*(.069*vane-.068*tip-.046*taper+.015)+.21*(fibres.r-.5);
  if(down>.5) {
    vec2 eyeAt=(p.yz-eye)/h;
    float radial=length(eyeAt);
    if(kind==21.0){
      float ring=1.-smoothstep(.69,1.06,length(eyeAt*vec2(1.16,1.)));
      colour=mix(colour,vec3(.274,.16,.118),.79*ring);
      float bar=1.-smoothstep(.118,.304,abs(eyeAt.x+1.79));
      colour*=1.-.22*bar;
    }
    if(kind==20.0){
      float cheek=length(eyeAt-vec2(-.732,.255));
      colour=mix(colour,vec3(.894,.823,.714),.85*(1.-smoothstep(.661,.816,cheek)));
      colour*=1.-.72*(1.-smoothstep(.048,.188,abs(cheek-.912)));
    }
    if(kind==22.0){
      float brow=abs(eyeAt.x-.159-.071*eyeAt.y);
      colour*=1.-.73*(1.-smoothstep(.157,.355,brow))*(1.-smoothstep(.05,.95,eyeAt.y));
    }
  }
  if(kind==23.0&&part>8.5&&part<9.5){
    float stripe=abs(abs(p.z+.41*p.y-.246)-.058);
    colour*=1.-.47*(1.-smoothstep(.012,.034,stripe));
  }
  return colour;
}
vec3 patternedCoat(vec3 col,vec3 p,float brush){
  float id=uPelt.x;
  vec2 eye=uPelt.yz;
  float width=max(.06,uPelt.w);
  float limb=1.0-smoothstep(.44,.69,p.y);
  float head=smoothstep(eye.y-width*.981,eye.y-.17*width,p.z);
  if(id>=1.0&&id<3.5){
    vec2 a=vec2(p.z+.039*sin(p.y*12.0),p.y-.49*abs(p.x)-.057*sin(p.z*5.0));
    a+=vec2(.029,.028)*vec2(noise(a*12.2),noise(a*14.0+17.0));
    a.y-=.65*max(.53-p.y,0.0);
    a.x+=.83*max(.0,p.z-eye.y+width);
    vec2 b=(a+.009*brush)*(id<1.5?14.6:id<2.5?17.3:10.4);
    b.x+=.37*mod(floor(b.y),2.0);
    vec4 t=texelFetch(uNoise,ivec2(mod(floor(b),256.0)),0);
    vec2 r=fract(b)-.5-.326*(t.xy-.5);
    r.x+=.25*r.y*(t.z-.5);
    float d=length(r*vec2(1.0,.793+.321*t.w))+.038*(brush-.5);
    d+=.026*sin((r.x+1.213*r.y)*21.0+8.7*t.y);
    float px=clamp(fwidth(a.y)*8.2,.017,.118);
    float radius=(id<1.5?.31:id<2.5?.213:.228)*(.717+.464*t.z);
    radius*=1.0-.34*max(head,limb);
    float spot=1.0-smoothstep(radius-px,radius+px,d);
    float mask=1.0-.33*smoothstep(.45,.75,-vComb.y);
    spot*=mask*(1.0-smoothstep(eye.y+.045*width,eye.y+.503*width,p.z));
    if(id<1.5){
      float ring=1.0-.78*(1.0-smoothstep(radius*.38,radius*.677,d))*(1.0-max(limb,head));
      float nick=smoothstep(-.03,.058,abs(r.x+(t.w-.5)*r.y*1.59)-.054);
      spot*=ring*mix(.379+.621*nick,1.0,max(limb,head));
    }
    if(id>2.5)col=mix(col,vec3(.96,.847,.716),spot*.76*(1.0-limb)*(1.0-head));
    else col=mix(col,vec3(.156,.105,.08),spot*.837);
  }
  if(head>.04){
    // Paler brow, a shadow where the lid sits and narrower stripes under
    // the eye. The dark marks are kept off the round of the cheek.
    vec2 d=(p.yz-eye)/width;
    float oc=length(d*vec2(1.28,.97));
    float rim=1.0-smoothstep(.038,.257,oc);
    col*=1.0+head*(.10*(1.0-smoothstep(.11,.29,abs(oc-.329)))-.394*rim);
    if(id==9.0 || id==1.0 || id==2.0 || id==14.0){
      // The lifted arc above the eye and the pale inner corner are visible
      // at an angle as well as head-on. Small follicles beside the nose.
      float brow=d.x-.167+.162*d.y;
      float bar=(1.0-smoothstep(.017,.103,abs(brow)))*(1.0-smoothstep(.05,.215,abs(d.y)));
      float under=1.0-smoothstep(.061,.212,length((d-vec2(-.124,.088))*vec2(1.3,.892)));
      col=mix(col,vec3(.903,.815,.66),.47*(bar+under));
      float nose=smoothstep(.42,.761,d.y)*(1.0-smoothstep(.35,.63,dot(d.xy,vec2(-1.0,-.08))));
      float dotD=length(fract(vec2(d.y*8.7,d.x*12.0)+d.y*vec2(0,3.3))-.5);
      col*=1.0-.63*nose*(1.0-smoothstep(.062,.173,dotD))*smoothstep(.124,.4,abs(p.x)/width);
    }
    if(id==10.0){
      col=mix(col,vec3(.893,.795,.679),.37*(1.0-smoothstep(.025,.144,abs(oc-.341))));
      col*=1.0-.64*smoothstep(1.145,1.522,d.x);
    }
    if(id==2.0 || id==5.0 || id==6.0 || id==7.0){
      float x=d.y,y=d.x;
      float delta=abs(y+x*(id==2.0?.96:.73)+.044+.048*brush);
      float f=smoothstep(-.08,.067,x)*(1.0-smoothstep(.60,.881,x));
      float stripe=1.0-smoothstep(.044,.107,delta);
      if(id==7.0)stripe=1.0-smoothstep(.113,.213,delta);
      col=mix(col,vec3(.86,.766,.611),.65*f*(1.0-smoothstep(.085,.213,abs(y+x*.85-.11))));
      col*=1.0-stripe*f*(id==5.0?.49:id==6.0?.535:.713);
    }
  }
  if(id==4.0){
    float warp=noise(p.zy*vec2(12.0,6.0)+p.x);
    float rump=1.0-smoothstep(-.47,-.14,p.z);
    float l=p.z*45.0+1.91*warp+.724*sin(p.y*13.0+3.0*p.z)+mix(11.1,-23.0,rump)*p.y;
    float sw=sin(l)+.447*sin(l*1.47+.49)+.46*(brush-.5);
    float skirt=(1.0-smoothstep(.55,.71,abs(p.z)))*(1.0-smoothstep(.704,.92,p.y));
    float shank=(1.0-smoothstep(.29,.491,p.y))*smoothstep(.043,.21,p.y);
    float bars=sin(61.0*p.y+4.7*p.z+warp*1.61);
    float ribs=smoothstep(.28,.95,sw)*(.53+.46*warp);
    col*=1.0-.52*mix(ribs,smoothstep(.36,.99,bars)*.83,shank)*skirt*smoothstep(.04,.171,p.y);
  }
  if(id==5.0){
    float s=.638+.052*sin(p.z*4.0);
    float band=1.0-smoothstep(.021,.054,abs(p.y-s));
    col*=1.0-.56*band*(1.0-smoothstep(.33,.55,abs(p.z)));
  }
  return col;
}
#endif
// A comb that follows the latitude of the existing curls. Two widths of
// strands, with mipmapped glints that fade out in wider shots.
float hairSheen(vec3 p,float beard){
  vec3 q=p-vec3(0.0,1.668,-.016);
  float az=atan(q.x,q.z),e=q.y+beard*.102,h=e*22.0;
  float curl=.044*sin(az*4.0+h)+.027*sin(az*9.0-h*.75)+.021*sin(az*3.0-2.0*h);
  float angle=az+curl+.39*h*beard;
  float radial=length(q.xz),f=angle*1.1140846;
  float strand=texture(uFibre,vec2(f,e*4.3)).b-.502;
  float clump=texture(uFibre,vec2(f*.428571,e*2.48)).b-.502;
  float wave=.023*sin(angle*8.0+.8)+.014*sin(az*4.0+h);
  float line=e-.061+wave;
  float glint=exp(-line*line*1200.0)*(.7+.3*sin(az*3.0+h*.5));
  float tone=.985+.62*strand+.38*clump+.078*sin(angle*16.0+h*.4);
  tone+=glint*(.30+strand*.49+.13*sin(angle*36.0));
  return mix(1.03,tone,smoothstep(.014,.074,radial));
}
#endif
void main(){
  vec3 N=normalize(vN);float oa=1.0;
#ifdef TERRAIN
  // No texture, cloud or shadow samples beyond the object horizon.
  if(length(vW-uCamPos)>168.7*uFogX.z){
    float sun=.669*smoothstep(-.058,.212,dot(N,uSunDir))+.331*smoothstep(.15,.714,dot(N,uSunDir));
    vec3 top=vC*(uSkyAmb*.855+uSunCol*sun*.78);
    o=vec4(tone(fog(top,vW)),.843);
    return;
  }
#endif
#ifndef TERRAIN
  // What stands between the lens and the hero (a pot plant, a notice board, a hanging jar, a low crown) opens where he is seen:
  // measured on his own plane, so the opening keeps his size. uSight: his feet, strength.
  if(uSight.w>.01){
#if defined(INST)&&!defined(LEAF)
    // v68 an ear of wheat or a reed right before the lens was as tall as the picture: it thins out like the leaves do (never what stands at the hero's own depth).
    if(uLens>.0){float ld=length(vW-uCamPos);if(ld<2.3&&fract(52.982*fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715))))<uSight.w*uLens*(1.0-smoothstep(1.35,2.3,ld))*smoothstep(.5,1.1,length(uSight.xz-uCamPos.xz)-ld))discard;}
#endif
#ifdef LEAF
    // Leaves that hang right before the lens thin out (also beside him), so a low crown never fills the picture.
    if(fract(52.982*fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715))))<uSight.w*(1.0-smoothstep(1.8,2.6,length(vW-uCamPos))))discard;
#endif
    vec2 sl=uSight.xz-uCamPos.xz;float sL=length(sl),st=dot(vW.xz-uCamPos.xz,sl)/max(sL,.01);
    if(st<sL-.7){
      vec3 q=uCamPos+(vW-uCamPos)*(sL/max(st,.05))-uSight.xyz; // (no wider than his shoulders: a wall he walks along stays whole)
      float f=uSight.w*(1.0-smoothstep(.3,.44,length(q.xz)))*smoothstep(.6,.95,q.y)*(1.0-smoothstep(1.85,2.05,q.y))*(1.0-smoothstep(sL-1.05,sL-.7,st));
      if(fract(52.982*fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715))))<f)discard;
    }
  }
#endif
#ifndef LEAF
  // Negative values are ordinary camera occlusion, with no gold edge.
  if(uGone<0.0){
    float n=fract(52.982*fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715))));
    if(n < -uGone) discard;
  }
  float gnE=0.0;if(uGone>0.0){vec3 gq=mod(floor(vW*90.0),64.0);float gn=fract(sin(dot(gq,vec3(12.9898,78.233,37.719)))*4375.85);if(gn<uGone)discard;gnE=1.0-smoothstep(0.0,0.3,gn-uGone);} // (v50 a thing of a dream goes to light, grain by grain)
#endif
#ifdef LEAF
  bool leaf=vLeaf.z>0.5;float lfS=0.5;
  if(leaf){
    vec4 lt=texture(uLeaf,vLeaf.xy);
    if(vLeaf.z>4.5&&!gl_FrontFacing)N=-N;
    float cut=vLeaf.z<2.5?.405:vLeaf.z<3.5?.304:vLeaf.z<4.5?.198:.315;
    oa=clamp((lt.a-cut)/max(fwidth(lt.a),.055)+.5,0.0,1.0);
    if(oa<mix(.5,.035,uA2C))discard;
    lfS=clamp(lt.r/max(lt.a,0.05),0.0,1.0);
  }
  else if(!gl_FrontFacing&&vSoft> -2.5)N=-N;
#else
  if(!gl_FrontFacing&&uBlade<0.5)N=-N; // (v50 a blade of dream grass is lit from above on both its sides)
#endif
  vec3 col=vC;float faceAge=0.0,skinM=0.0,leaM=-1.0;
#if defined(SKIN) && !defined(TEX)
  if(vCoat.w<.01&&vSoft>.438&&vSoft<.491&&vCoat.y>1.24){
    col*=hairSheen(vCoat.xyz,1.0-smoothstep(1.56,1.65,vCoat.y));
  }
  if(vNap>.0 && (vCoat.w<.98||vCoat.w>4.5))discard;
  if(vCoat.w>39.5){
    // Woven saddle rug. The channels follow the drape even over a hump.
    vec2 st=vCoat.xy;
    vec2 a=vec2(1.-st.x,.5-abs(st.y-.5));
    float d=min(a.x,a.y*.776),px=max(.0006,fwidth(d));
    float show=1.-smoothstep(.012,.05,px);
    vec3 flax=vec3(.938,.793,.517),ink=mix(vec3(.128,.084,.061),col,.346);
    vec3 band=mix(col,ink,1.-smoothstep(.127-px,.127+px,d));
    float stripe=1.-smoothstep(.005,.011+px,min(abs(d-.03),abs(d-.105)));
    band=mix(band,flax,stripe*show);
    vec2 m=vec2(st.y*7.,st.x*9.);
    float repeatX=abs(fract((a.x<a.y*.776?m.x:m.y)+.5)-.5);
    float arrow=repeatX*.055+abs(d-.066);
    float diamonds=1.-smoothstep(.020,.025+px,arrow);
    band=mix(band,mix(flax,col,.364),diamonds*show);
    float centre=abs(st.y-.5)*.77+abs(st.x-.672);
    float motif=min(abs(centre-.141),abs(centre-.099));
    band=mix(band,ink,(1.-smoothstep(.006,.014+px,motif))*show);
    band=mix(band,flax,show*(1.-smoothstep(.003,.006+px,min(abs(centre-.127),abs(centre-.052)))));
    float grain=.05*cos(816.*st.y)*sin(617.*st.x)+.03*cos(734.*st.x);
    col=band*(1.+grain*(1.-smoothstep(.001,.008,px))+.03*sin(st.x*112.));
  }
  else if(vCoat.w>7.5){ col=wildlifeSkin(col,vCoat.xyz,vCoat.w); }

  else if(vCoat.w>4.5){
    // Loose locks are open on both sides. Light falls on the skin beneath,
    // rather than turning black as the ribbon rotates across the sightline.
    N=normalize(vN);
    if(vCoat.w>5.5&&vCoat.w<6.5){
      vec4 hair=texture(uFibre,clamp(vCoat.xy,0.007,0.993));
      oa=smoothstep(0.18,0.69,hair.a);
      if(vCoat.z>.5){
        // Crimped staples. A soft core fans out into separate fibres.
        vec2 st=vCoat.xy;
        vec2 clip=vec2(st.x+.091*sin(14.*st.y+3.*st.x)+.043*sin(32.*st.y),st.y);
        vec3 fil=texture(uFibre,clip*vec2(.27,.322)).rgb;
        float edge=abs(2.*clip.x-1.)+.56*st.y+.34*st.y*st.y;
        float lock=1.-smoothstep(.52,1.,edge+(fil.g-.5)*1.46);
        float openTip=1.-smoothstep(.41,.86,st.y-.41*(fil.b-.5));
        oa=max(oa,lock*openTip);
        oa*=1.-smoothstep(.68,.96,max(abs(st.x-.5)*2.,st.y));
        col*=.953+.749*(fil.g-.5)+.275*(fil.b-.5)+.067*lock;
      }
      if(oa<mix(0.46,0.08,uCoverage*(1.-vCoat.z)))discard;
      col*=1.+(hair.b-.5)*(.3-.253*vCoat.z);
    }
  }else if(vCoat.w>.01){
    // Triplanar in the rest pose. Up the spine, down on the legs, outward
    // from the neck. Mipmaps resolve the fine curls into the same base dye.
    vec3 p=vCoat.xyz;
    vec3 a=vComb*vComb; a*=a; a/=max(.0001,a.x+a.y+a.z);
    float slope=mix(.16,.77,smoothstep(.20,.69,p.y))*(1.0-.79*smoothstep(.44,.66,p.z));
    float fleece=1.0-smoothstep(.15,.69,abs(vCoat.w-2.0));
    float spread=mix(2.59,2.24,smoothstep(1.0,2.0,vCoat.w));
    if(fleece>.5){
      spread=1.725;
      slope=.273;
      p+=.0061*sin(26.7*p.yzx+14.6*p.zxy);
    }
    vec2 side=vec2(p.z-p.y*slope,p.y+p.z*slope)*spread;
    vec3 h=texture(uFibre,side).rgb*a.x
      +texture(uFibre,vec2(p.x+.04*p.z,p.z)*spread).rgb*a.y
      +texture(uFibre,vec2(p.x,p.y+.21*p.x)*spread).rgb*a.z;
    float grain=mix(h.x,h.z,smoothstep(2.7,4.0,vCoat.w));
    if(uPelt.x>.01)col=patternedCoat(col,p,grain);
    float relief=mix(grain-.502,(h.y-.502)*1.28+.28*(h.x-.502),fleece);
    if(vNap>0.0){
      float mask=mix(h.r,h.g,fleece)*.63+.37*h.b;
      float cover=.435+.211*vNap;
      if(mask<cover)discard;
      col*=1.0+clamp((mask-.49)*.77-.054,-.11,.23);
    }
    col*=max(.54,1.0+relief*.68*clamp(vCoat.w,0.0,1.0));
    { // w1 the coat as a whole: wool hangs in clumps with a shaded parting between them; hair lies in broad locks; dust and dung colour the belly and the legs, the sun bleaches the back
      float body=smoothstep(.25,.45,p.y),c1=.5,part=0.;
      if(fleece>.5){ // tufts lie round the barrel of the body like shingles (2 x 2 nearest of a jittered lattice)
        vec2 cu=vec2(atan(p.x,p.y-.60)*4.4,p.z*13.5+.35*p.y);cu+=.22*sin(cu.yx*1.9);vec2 ci=floor(cu-.5),cf=cu-ci;float d1=9.,hh=0.;
        for(int k=0;k<4;k++){vec2 o=vec2(float(k&1),float(k>>1));vec4 r=texelFetch(uNoise,ivec2(mod(ci+o+64.,256.)),0);vec2 e=o+.28+.44*r.xy-cf;float d=dot(e,e);if(d<d1){d1=d;hh=r.z;}}
        d1=sqrt(d1);c1=hh;part=smoothstep(.30,.74,d1);
      }
      float dust=(1.0-smoothstep(.20,.60,p.y+.16*(c1-.5)))*(.35+.65*fleece);
      float lk=noise(vec2(p.z*5.0-p.y*2.2,p.y*2.1+p.x*3.0)+2.0);
      col*=mix(1.0,(1.03-.34*part)*(.92+.14*c1),fleece*body)*mix(.84+.34*lk,1.0,fleece);
      col=mix(col,col*vec3(1.04,1.0,.90),fleece);col=mix(col,(col*.55+vec3(.13,.09,.05))*vec3(1.05,.93,.76),dust*.55);
    }
  }
#endif
#ifdef TEX
  col=texture(uTex,vUV).rgb; // v19: the painted texture replaces the vertex colour (same cel shading below)
  vec3 painted=col;
  vec3 mask0=vec3(0.0);
  if(uRe>0.5){
    faceAge=uRcK.w;
    mask0=texture(uMask,vec3(vUV,0.0)).rgb;
    vec3 t=col;float L=dot(t,vec3(0.3,0.59,0.11));
    vec3 ma=mask0,mb=texture(uMask,vec3(vUV,1.0)).rgb;leaM=mb.g;
    { float sw=step(0.465,vBP.y)*(1.0-step(0.93,vBP.y))*step(-0.2,vLoose),th=step(0.03,vBP.z)*step(-0.014,vBP.x)*(1.0-step(0.060,vBP.x))*step(0.785,vBP.y); // v61 the skirt of the robe is cloth and nothing else (but for the thong of the belt): a texel of skin or leather from the next island ran down it as a thin dark slit
      float bad=sw*(1.0-th)*max(ma.r,max(ma.g,mb.g));ma=mix(ma,vec3(0.0,0.0,1.0),smoothstep(0.02,0.15,bad));mb*=1.0-smoothstep(0.02,0.15,bad);leaM=mb.g;mask0=mix(mask0,vec3(0.0,0.0,1.0),smoothstep(0.02,0.15,bad));L=mix(L,uRefL.y,smoothstep(0.02,0.15,bad)); }
    float q=0.0;
    if(uPlain>0.5&&vBP.x>0.075&&vBP.y<1.066&&vBP.y>0.69){vec2 h=vec2(vBP.x,vBP.z-0.006);float r=length(h),sa=h.x/r;
q=(1.0-step(0.5,ma.r))*smoothstep(0.36,0.43,sa);ma=mix(ma,vec3(0.0,0.0,1.0),q);mb*=1.0-q;L=mix(L,uRefL.y*(0.93+0.07*sin(vBP.y*31.0+vBP.x*40.0)),q);}
    vec3 mf=texture(uMask,vec3(vUV,2.0)).rgb;skinM=ma.r;
    if(uBald>0.5&&vBP.y>1.5){float hq=ma.g;ma.r=max(ma.r,hq);ma.g=0.0;t=mix(t,uRefS,hq);} // what is left of the curls round the ears of a shaven head
    col=mix(uRcCoatA*0.95,col,smoothstep(1.5,1.54,vBP.y)); // v30 below the neck nothing of Joseph's own coat shows through, whatever the masks leave open
    col=mix(col,uRcSkin*clamp(t/uRefS,vec3(0.3),vec3(1.12)),ma.r); // v25 (was ≤1.5): whitish paint round Joseph's eyes no longer leaves a pale ring on darker skin
    col=mix(col,uRcHair*clamp(pow(L/uRefL.x,0.7),0.3,2.0),ma.g);
    float sel=mix(smoothstep(-0.07,0.07,t.b+t.g*0.35-t.r*0.92),smoothstep(-0.12,0.12,sin(atan(vBP.x,vBP.z)*13.0)),q); // blue and green bands take the second colour, red, orange and yellow the first
    col=mix(col,mix(uRcCoatA,uRcCoatB,sel)*mix(1.0,clamp(L/uRefL.y,0.5,1.6),uRcK.x),ma.b);
    col=mix(col,mix(uRcCloth,uRcCoatA*0.72,smoothstep(0.40,0.52,vBP.y)*(1.0-smoothstep(0.98,1.06,vBP.y)))*clamp(mix(1.0,L/uRefL.z,0.85),0.55,1.2),mb.r); // v37 what a bent knee pushes through the skirt has the skirt's colour (white holes in the robe of anyone who sat or knelt)
    col=mix(col,uRcLeath*clamp(L/uRefL.w,0.45,1.7),mb.g);
    col=mix(col,mix(col,uRcHair,0.6),mb.b*uRcK.y); // stubble / the edge of a beard
    col=mix(col,col*uRcRosy,mf.r*uRcK.z); // lips and cheeks
    // Repaint just the facial skin with low-contrast painted light. Keep the source eyes and lips.
    vec2 f=vec2(abs(vBP.x),vBP.y);
    float front=smoothstep(0.016,0.059,vBP.z)*(1.0-smoothstep(0.088,0.124,f.x));
    float face=front*smoothstep(1.469,1.511,f.y)*(1.0-smoothstep(1.689,1.741,f.y));
    float neck=faceAge*front*smoothstep(1.393,1.442,f.y)*(1.0-smoothstep(1.493,1.52,f.y))*(1.0-smoothstep(0.053,0.084,f.x));
    if(max(face,neck)>0.01){
      vec2 eye=(f-vec2(0.047,1.633))/vec2(0.025,0.0142);
      vec2 mouth=(f-vec2(0.0,1.566))/vec2(0.028,0.0078);
      float skinHue=smoothstep(0.13,0.22,t.r-t.b)*smoothstep(0.065,0.12,t.r-t.g)*smoothstep(0.38,0.63,L);
      float art=max(1.0-smoothstep(0.82,1.2,length(eye)),1.0-smoothstep(0.55,1.05,length(mouth)));
      float hair=1.0-smoothstep(0.21,0.75,ma.g);
      float coverage=max(neck*ma.r,face*(1.0-art*(1.0-max(skinHue,ma.r*0.72))))*hair*smoothstep(0.62,1.05,length((f-vec2(0.0,1.566))/vec2(0.03,0.0105))); // v30 (the lips stay as they are painted: they used to be washed over and the people had no mouths)
      float refL=dot(uRefS,vec3(0.3,0.59,0.11));
      float detail=mix(0.60,0.19,faceAge)*(1.0-0.55*art);
      float softTone=1.0+detail*(clamp(L/refL,0.72,1.13)-1.0);
      col=mix(col,uRcSkin*softTone,coverage);
    }
  }
  if(uClean>0.5){ // v30 clean paint: the baked texture is full of smudges and hairline seams, so skin and hair are laid on fresh and only the features (eyes, lips) are kept
    if(uRe<0.5)mask0=texture(uMask,vec3(vUV,0.0)).rgb;
    vec3 ref=uRe>0.5?uRcSkin:vec3(0.965,0.735,0.62),hc=uRe>0.5?uRcHair:vec3(0.215,0.15,0.125);
    float L=dot(painted,vec3(0.3,0.59,0.11)),nr=length(vec2(vBP.x,vBP.z+0.018));vec2 f=vec2(abs(vBP.x),vBP.y);
    float nk=(1.0-smoothstep(0.074,0.084,nr))*smoothstep(1.44,1.455,f.y)*(1.0-smoothstep(1.525,1.545,f.y))*smoothstep(0.25,0.5,mask0.g)*(1.0-smoothstep(0.2,0.45,mask0.b)); // stray locks painted on the neck
    float hr=mask0.g*(1.0-nk)*step(1.5,f.y)*(1.0-step(0.3,uBald)),sk=max(max(mask0.r,nk),mask0.g*step(0.3,uBald)*step(1.5,f.y))*(1.0-hr);
    { float nz=length(vec2(vBP.x/0.98,vBP.z+0.022)),nf=(1.0-smoothstep(0.083,0.092,nz))*smoothstep(1.447,1.456,f.y)*(1.0-smoothstep(1.53,1.55,f.y))*(1.0-hr);sk=max(sk,nf); } // v46 the whole column of the neck is skin: the shirt's pale paint ran up it in blotches
    skinM=max(skinM,sk);
    float fr=smoothstep(0.02,0.055,vBP.z)*step(1.53,f.y)*(1.0-step(1.7,f.y));
    float art=fr*max(1.0-smoothstep(0.92,1.25,length((f-vec2(0.047,1.634))/vec2(0.0275,0.0175))),1.0-smoothstep(0.6,1.1,length((f-vec2(0.0,1.566))/vec2(0.028,0.0085))));
    float ear=smoothstep(0.098,0.106,f.x)*step(1.57,f.y)*(1.0-step(1.7,f.y)),low=1.0-smoothstep(1.43,1.455,f.y),lim=low*step(f.x,0.15)*step(1.1,f.y); // (the ear keeps its folds; the open collar keeps its hem)
    vec3 s0=ref*(1.0+mix(0.3,1.0,max(ear,lim*0.3))*(clamp(L/0.76,mix(0.86,0.55,max(ear,lim)),1.08)-1.0));
    float bl=fr*(1.0-smoothstep(0.35,1.0,length((f-vec2(0.066,1.594))/vec2(0.03,0.017))));s0=mix(s0,s0*vec3(1.02,0.85,0.83),bl*(0.14+0.4*max(uFx1.z,0.0))*(1.0-faceAge)); // a little colour in the cheeks
    s0=mix(s0,s0*vec3(1.0,0.9,0.88),(1.0-smoothstep(0.006,0.014,length(f-vec2(0.0,1.603))))*fr*0.5);
    sk=max(sk,uGfxSkin*smoothstep(0.45,0.60,-vLoose)*(1.0-smoothstep(0.895,0.907,f.y))); // v67 below the sleeve a hand is skin all over: the painted scraps of linen on its back took the colour of every robe
    { // v67 one colour from the face to the collar, the cuffs and the feet: below the chin the paint keeps only a breath of its own light and dark, and where skin meets cloth it is one or the other, never a pale mixture
      float bod=uGfxSkin*(1.0-smoothstep(1.50,1.535,f.y))*(1.0-smoothstep(0.0,0.2,hr));
      sk=mix(sk,smoothstep(0.30,0.58,sk),bod);skinM=mix(skinM,sk,bod);
      s0=mix(s0,ref*(0.975+0.07*(clamp(L/0.76,0.45,1.05)-0.9)),bod);lim*=1.0-bod;
    }
    if(uWeave>0.0&&uBald>0.3&&uRe>0.5&&uFx0.w>8.0){ // v68 a shaven head is not an egg: where the hair grows the skin is cooler and darker, with a hairline over the brow, round the ears and down to the nape
      float l0=1.660+0.078*smoothstep(-0.02,0.085,vBP.z)-0.010*smoothstep(0.03,0.0,f.x)*step(0.0,vBP.z)-0.085*smoothstep(0.0,-0.085,vBP.z),sv=smoothstep(l0-0.004,l0+0.012,vBP.y+0.004*sin(vBP.x*130.0))*(1.0-0.75*faceAge*smoothstep(1.72,1.76,vBP.y));
      s0*=mix(vec3(1.0),vec3(0.84,0.835,0.86),uWeave*sv*(1.0-0.5*ear)*(0.85+0.3*noise(vBP.xy*260.0+vBP.z*190.0)));}
    col=mix(col,s0,sk*(1.0-art)*(1.0-0.12*lim));
    vec3 h0=hc*(.93+.14*smoothstep(.02,.3,L))*mix(.78,1.06,smoothstep(1.5,1.72,vBP.y));
    if(hr>.001||vLoose>.5)h0*=hairSheen(vBP,0.0);
    if(vLoose>.5){N=normalize(vN);hr=1.0;h0*=1.03;}
    col=mix(col,h0,hr);
  }
  if(uFx>0.5&&vBP.z>0.03&&vBP.y>1.535&&vBP.y<1.7&&abs(vBP.x)<0.1){
    vec2 f=vec2(abs(vBP.x),vBP.y);float px=max(fwidth(f.y),0.00025);
    vec3 mm=uRe>0.5?mask0:texture(uMask,vec3(vUV,0.0)).rgb;vec3 sk=(uRe>0.5?uRcSkin:vec3(0.965,0.735,0.62));
    float eb=(1.0-smoothstep(0.7,1.0,length(vec2((f.x-0.044)/0.043,(f.y-1.6675)/0.011))))*(1.0-mm.g); // wipe the painted brow (hair strands over it stay)
    col=mix(col,sk,eb);
    float up=clamp(max(smoothstep(0.05,0.5,uShut),smoothstep(0.0018,0.004,uFx0.x)),0.0,1.0);if(up>0.0)col=mix(col,sk,up*(1.0-smoothstep(0.75,1.0,length(vec2((f.x-0.046)/0.040,(f.y-1.6585)/0.0125))))*(1.0-mm.g)*step(1.6335+0.0165*sqrt(max(0.0,1.0-pow((f.x-0.0475)/0.0265,2.0)))*(1.0-uShut)+0.0012,f.y)); // v54 a raised brow leaves no smudge of the old one below it
    float u=(f.x-0.011)/0.068,ak=floor((uFx0.w+3.0)*0.1),yc=1.6635+uFx0.x+(ak>0.5?(ak-1.5)*0.0022*sign(vBP.x):0.0)+(uFx0.w-10.0*ak)*0.026*u*(1.0-u)+uFx0.z*(0.5-u)*0.013,th=uFx0.y*(1.0-0.5*u)*smoothstep(-0.03,0.07,u);
    float bw=(1.0-smoothstep(th*0.5-px,th*0.5+px,abs(f.y-yc)))*step(0.0,u)*(1.0-smoothstep(0.88,1.02,u))*max(mm.r,eb);
    col=mix(col,uBrowC,bw*0.95);
    vec3 dk=col*0.45;float sm=uFx1.x,ag=uFx1.y,la=uFx1.z;
    { // v54 eyes drawn the way an animation draws them: a heavy upper lash line, a tall iris that touches both lids (no white ring round it: that was the stare), two lights in it. uShut lowers the lid
      float ex=(f.x-0.0472)/0.0240,ar=abs(ex),ax=min(1.0,ar),e2=1.0-ax*ax,rd=sqrt(max(0.0,e2)),hp=smoothstep(0.35,0.8,sm),sh=smoothstep(0.0,1.0,uShut),wd=max(la,0.0);
      float yu=1.6325+(0.0098+0.0048*wd)*pow(max(0.0,1.0-pow(ax,2.5)),0.60)+(0.0016+0.0014*wd)*ex,yd=1.6325-(0.0084+0.0026*wd)*pow(max(0.0,1.0-pow(ax,2.2)),0.66)+0.0018*ex;
      float cl=mix(1.6262-0.0036*e2,1.6268+0.0080*e2,hp)+0.0012*ex,ly=mix(yu,cl,sh),lo=mix(yd+0.0022*hp*e2,cl,smoothstep(0.55,1.0,uShut));
      float reg=(1.0-smoothstep(1.02,1.16,length(vec2((f.x-0.0475)/0.0300,(f.y-1.6340)/0.0205))))*(1.0-mm.g);
      col=mix(col,sk,reg);
      float in_=(1.0-smoothstep(ly-px,ly+px,f.y))*smoothstep(lo-px,lo+px,f.y)*step(ar,0.999)*(1.0-mm.g);
      vec3 wh=vec3(0.955,0.945,0.93)*mix(0.70,1.0,smoothstep(0.0,0.0075,ly-f.y));
      vec3 ic=uEyeC.r+uEyeC.g+uEyeC.b>0.001?uEyeC*1.25:vec3(0.30,0.18,0.11);
      vec2 iq=vec2((f.x-0.0466)/(0.0113+0.0024*wd),(f.y-1.6332)/(0.0131+0.0030*wd));float ir=length(iq),pw=fwidth(ir);
      vec3 ey=ic*mix(1.25,0.45,smoothstep(-0.75,0.75,iq.y));ey+=ic*0.35*(1.0-smoothstep(0.0,0.55,length(iq-vec2(0.0,-0.62))));
      ey=mix(ey,ic*0.22,smoothstep(0.74,0.90,ir));ey=mix(ey,vec3(0.05,0.03,0.035),1.0-smoothstep(0.40,0.50,length(iq*vec2(1.0,0.86))));
      ey*=mix(0.62,1.0,smoothstep(0.0,0.0065,ly-f.y));
      vec3 ev=mix(wh,ey,1.0-smoothstep(1.0-pw,1.0+pw,ir));
      float sx=vBP.x<0.0?-1.0:1.0;vec2 h1=vec2(iq.x*sx+0.34,iq.y-0.40),h2=vec2(iq.x*sx-0.36,iq.y+0.44); // the light falls on both eyes from the same side
      ev=mix(ev,vec3(1.0),(1.0-smoothstep(0.17+0.06*wd-pw,0.17+0.06*wd+pw,length(h1*vec2(1.0,0.80))))*0.9*mix(0.8,1.0,wd));ev=mix(ev,vec3(1.0),(1.0-smoothstep(0.12-pw,0.12+pw,length(h2)))*0.6*wd);
      col=mix(col,ev,in_);
      vec3 ink=mix(vec3(0.115,0.065,0.06),uBrowC*0.55,0.25);
      float lw=mix(0.0021+0.0011*wd+0.0009*smoothstep(-0.4,0.9,ex),0.0017,sh)*(1.0-0.55*smoothstep(0.55,1.0,-ex)); // thicker towards the outer corner
      float ll=(1.0-smoothstep(lw-px,lw+px,abs(f.y-ly-lw*0.55*(1.0-sh))))*(1.0-smoothstep(0.98,1.05,ar));
      float tl=smoothstep(0.1,0.4,wd)*line(f,vec2(0.0695,1.6362-0.0088*sh+0.001*hp),vec2(0.0742+0.0022*wd,1.6345+0.0052*wd-0.0072*sh),0.0014+0.0005*wd,px);
      col=mix(col,ink,clamp(ll+tl,0.0,1.0)*(1.0-mm.g));
      float lw2=0.00085,ld=(1.0-smoothstep(lw2-px,lw2+px,abs(f.y-lo+0.0004)))*smoothstep(-0.15,0.6,ex)*(1.0-smoothstep(0.88,0.98,ar))*(1.0-sh);
      col=mix(col,sk*vec3(0.50,0.36,0.34),ld*0.75*(1.0-mm.g));
      float cr=ly+0.0066+0.0008*ex,cd=(1.0-smoothstep(0.0007-px,0.0007+px,abs(f.y-cr)))*(1.0-smoothstep(0.55,0.86,ax))*(1.0-sh);
      col=mix(col,sk*vec3(0.70,0.55,0.52),cd*0.6*(1.0-mm.g));
      // the nose: only its shade, and a small light on the tip
      float ns=(1.0-smoothstep(0.35,1.0,length(vec2(vBP.x/0.0085,(f.y-1.5925)/0.0034))));col=mix(col,sk*vec3(0.80,0.64,0.60),ns*0.55*mm.r);
      col=mix(col,sk*vec3(1.09,1.05,1.02),0.25*(1.0-smoothstep(0.3,1.0,length(vec2(vBP.x/0.0038,(f.y-1.6035)/0.0050))))*mm.r);
      // a soft shade down one side of the bridge, so the nose stands up from the front too (stronger on men)
      col=mix(col,sk*vec3(0.88,0.74,0.69),(0.42-0.2*wd)*mm.r*(1.0-smoothstep(0.15,1.0,abs(vBP.x-0.0062)/0.0042))*smoothstep(1.598,1.607,f.y)*(1.0-smoothstep(1.618,1.644,f.y)));
      // the mouth: uMou 0.16 = closed, 1 = wide open; the corners go with the feeling (sm)
      float o=clamp((uMou-0.19)/0.85,0.0,1.15),gr=smoothstep(0.05,0.35,-uMou),S=clamp(sm-gr*1.6,-1.2,1.35),hw=mix(0.0195,0.0250,smoothstep(0.2,1.1,S))*(1.0-0.16*o*(1.0-smoothstep(0.3,1.0,S))),q=f.x/hw,q2=min(1.0,q*q);
      float wd2=max(la,0.0),cv=0.0044*S,b=pow(max(0.0,1.0-pow(min(1.0,q),2.5)),0.65),yt=1.5662-cv*0.45+cv*q2+0.0022*o*(1.0-q2)-0.0007*(1.0-smoothstep(0.0,0.004,f.x))*(1.0-o),yb=yt-o*0.0190*b,mg=1.0-mm.g;
      col=mix(col,sk,(1.0-smoothstep(0.82,1.0,length(vec2(f.x/0.044,(f.y-1.566)/0.0170))))*mg);
      col=mix(col,sk*vec3(1.0,0.82,0.78),(0.22+0.5*wd2)*(1.0-smoothstep(0.45,1.0,length(vec2(f.x/(hw*0.72),(f.y-yb+0.0034)/0.0036))))*mg); // the lower lip, only a breath of colour
      col*=1.0-0.10*mg*(1.0-smoothstep(0.2,1.0,length(vec2(f.x/0.0115,(f.y-(yb-0.0092))/0.0026))));
      float in2=smoothstep(yb-px,yb+px,f.y)*(1.0-smoothstep(yt-px,yt+px,f.y))*step(q,1.0)*smoothstep(0.02,0.10,o);
      vec3 mi=mix(vec3(0.36,0.12,0.12),vec3(0.82,0.42,0.40),1.0-smoothstep(0.7,1.0,length(vec2(f.x/(hw*0.62),(f.y-yb-0.0005)/(0.0075*o+0.0001)))));
      mi=mix(mi,vec3(0.96,0.94,0.91),(1.0-smoothstep(0.0036-px,0.0036+px,yt-f.y))*smoothstep(0.22,0.4,o)*(1.0-smoothstep(0.80,0.90,q)));
      col=mix(col,mi,in2*mg);
      float mw=0.00135*(1.0-0.5*q2),ln=(1.0-smoothstep(mw-px,mw+px,abs(f.y-yt)))*(1.0-smoothstep(0.95,1.06,q)),l2=(1.0-smoothstep(0.0008-px,0.0008+px,abs(f.y-yb)))*(1.0-smoothstep(0.95,1.03,q))*smoothstep(0.06,0.2,o);
      col=mix(col,sk*vec3(0.36,0.20,0.19),max(ln,l2*0.8)*mg);
      col*=1.0-smoothstep(0.5,1.1,S)*0.13*(1.0-smoothstep(0.1,1.0,length(vec2((f.x-hw-0.0025)/0.0032,(f.y-1.5662-cv*0.7)/0.0050))));
    }
    if(ag>0.0){float w=line(f,vec2(0.073,1.638),vec2(0.084,1.641),0.0012,px)+line(f,vec2(0.073,1.631),vec2(0.082,1.628),0.0011,px)
        +line(f,vec2(0.033,1.6165),vec2(0.047,1.614),0.0011,px)+line(f,vec2(0.047,1.614),vec2(0.061,1.617),0.0011,px)
        +line(f,vec2(0.006,1.690),vec2(0.034,1.687),0.0011,px);
      col=mix(col,col*0.76,clamp(w,0.0,1.0)*ag*mm.r);}
    if(uFx>1.02){float tr=uFx-1.0,rt=smoothstep(0.0,0.25,tr),x0=0.0515+sin(f.y*190.0)*0.0011+(1.62-f.y)*0.05,run=smoothstep(0.18,1.0,tr)*0.058,end=1.6185-run; // eyes brim over, a tear runs down the cheek
      vec2 dc=vec2(f.x-(0.0515+(1.62-end)*0.05),f.y-end-0.003);float wd=0.0030+0.0009*sin(f.y*150.0),ax=abs(f.x-x0),on=step(end,f.y)*step(f.y,1.619),live=step(0.004,run);
      float w=(1.0-smoothstep(wd-px,wd+px,ax))*on,dl=length(dc/vec2(0.0058,0.0078)),dr=(1.0-smoothstep(1.0-px*150.0,1.0+px*150.0,dl))*live,body=max(w,dr);
      float edge=max((1.0-smoothstep(wd+0.0010-px,wd+0.0010+px,ax))*on,(1.0-smoothstep(1.17,1.24,dl))*live)*(1.0-body); // a thin darker rim, like the drawn lines of the face
      float gl=max((1.0-smoothstep(0.0006,0.0014,abs(f.x-x0+0.0011)))*on,(1.0-smoothstep(0.55,1.0,length((dc-vec2(-0.0018,0.0022))/vec2(0.0019,0.0026))))*live);
      float lid=(1.0-smoothstep(0.0012,0.0028,abs(f.y-(1.6185+1.8*(f.x-0.047)*(f.x-0.047)))))*step(0.028,f.x)*step(f.x,0.067),sk=1.0-mm.g;
      col=mix(col,col*vec3(1.04,0.84,0.82),0.45*rt*(1.0-smoothstep(0.4,1.0,length(vec2((f.x-0.045)/0.03,(f.y-1.606)/0.013))))*mm.r);
      col=mix(col,col*vec3(0.62,0.66,0.78),edge*rt*0.75*sk);col=mix(col,vec3(0.62,0.85,1.0),max(body*0.88,lid*0.8)*rt*sk);col=mix(col,vec3(1.0),gl*rt*0.95*sk);}
    if(uFx1.w>0.0){vec2 c=floor(f/0.0042),o2=f-(c+0.5)*0.0042-(vec2(hash2(c),hash2(c+7.3))-0.5)*0.0025;float e=length(vec2((f.x-0.03)/0.042,(f.y-1.603)/0.012));
      col=mix(col,col*vec3(0.78,0.64,0.55),(1.0-smoothstep(0.0006,0.0009,length(o2)))*step(hash2(c+3.1),0.45)*(1.0-smoothstep(0.8,1.0,e))*uFx1.w*mm.r);}
  }
#endif
#ifdef TERRAIN
  float n1=noise(vW.xz*0.35),n2=noise(vW.xz*2.1),n3=noise(vW.xz*7.0);
  float detail=1.0-smoothstep(0.04,0.21,max(fwidth(vW.x),fwidth(vW.z)));
  float sd=0.0,wayK=0.0; // v72 how much of this is open sand, how much is road
#ifdef PAINT
  if(uSand.z>0.0){ // v72 where grass ends: the corner colours run into each other over two metres (an airbrush). Near the eye a line with tufts, tongues and islands is cut out of that blend
    float ga=clamp((col.g-col.r+0.175)/0.325,0.0,1.0),gm=4.0*ga*(1.0-ga);
    if(gm>0.03){float px0=max(fwidth(vW.x),fwidth(vW.z)),tn=(noise(vW.xz*0.83+3.0)-0.5)*0.50+(n2-0.5)*0.50+(n3-0.5)*0.42*detail,wd=mix(0.24,0.40,smoothstep(0.015,0.20,px0));
      float gb=smoothstep(0.5-wd,0.5+wd,ga+tn*gm);col+=vec3(0.44,0.115,0.19)*((ga-gb)*0.42*uSand.z);}
  }
#endif
  col*=0.93+0.11*n1+0.05*n2+0.045*(n3-0.5)*detail;
  float slope=1.0-N.y,green=clamp((col.g-max(col.r*0.94,col.b))*7.0,0.0,1.0)*(1.0-smoothstep(0.2,0.45,slope));
  if(green>0.01){ // v29 painted meadow: broad brush patches, short strokes, and the wind running over it in light bands (the blades use the same band)
    float br=noise(vW.xz*0.13+7.0),st=noise(vec2(vW.x*1.7+vW.z*0.5,vW.z*0.55-vW.x*0.2)*1.6);
    col=mix(col,col*mix(vec3(0.86,0.96,0.92),vec3(1.16,1.09,0.84),smoothstep(0.35,0.65,br)),0.75*green);
    col*=1.0+(st-0.5)*0.07*green*(0.35+0.65*detail);
    float ribbon=windBand(vW.xz,uTime);
    col=mix(col*(1.0-0.07*green*uTurf),col+mix(vec3(0.075,0.085,0.02),vec3(0.155,0.165,0.105),uTurf),ribbon*green); // v69 the crest of a gust is silver-green, the grass between two gusts a little deeper
    // On the gentle slopes, overlapping swaths carry the last visible
    // blades into the field. Keep single strokes below the skyline.
    float bed=smoothstep(.338,.661,br*.698+.302*n1);
    float slopeLight=smoothstep(.03,.24,slope);
    float grassMix=green*(.67+.33*slopeLight);
    float cut=smoothstep(.523,.766,st*.785+.215*n1)*detail;
    col*=1.+grassMix*((bed-.49)*.114+(cut-.28)*.089);
    col+=ribbon*green*vec3(.039,.037,.021)*(.36+.64*bed);
  }
  float strata=sin(vW.y*2.1+3.5*n1+0.55*n2);
  vec3 stone=mix(uRock*vec3(0.79,0.83,0.89),uRock*vec3(1.14,1.08,0.99),smoothstep(-0.65,0.65,strata)*detail+0.5*(1.0-detail));
  col=mix(col,stone*(0.91+0.17*n2),smoothstep(0.27,0.55,slope));
  float sandy=clamp((col.r-col.b)*3.2-0.75,0.0,1.0)*(1.0-smoothstep(0.2,0.45,slope));
  float rip=sin(dot(vW.xz,vec2(0.83,0.56))*4.2+n1*7.0);
#ifdef PAINT
  if(uSand.x>0.0)sd=uSand.x*smoothstep(0.17,0.28,col.r-col.b)*smoothstep(0.40,0.53,dot(col,vec3(0.34)))*(1.0-smoothstep(0.80,0.97,col.g/max(col.r,0.05)))*(1.0-smoothstep(0.24,0.40,slope));
#endif
  col*=1.0+0.055*rip*sandy*detail*(1.0-sd);
#ifdef PAINT
  { // v41 painted earth: broad washes with a soft torn edge, dry-brush strokes, and near the eye drawn stones, cracks and straw, each with its lit side and its little shade
    float px=max(fwidth(vW.x),fwidth(vW.z)),near=1.0-smoothstep(0.010,0.075,px),mid=1.0-smoothstep(0.05,0.30,px),flat0=1.0-smoothstep(0.22,0.5,slope);
    float w0=noise(vW.xz*0.42+13.0)*0.62+noise(vW.xz*1.9+5.0)*0.26+n3*0.12,ed=0.018+px*0.5;
    float gq=uGfxA.w*(1.0-green); // v61 sand and bare earth: big soft patches of colour; the dry strokes (mud at a low sun) go, stones stay near the eye and quiet
    if(gq>0.0)ed=mix(ed,0.15,gq);
    float wa=smoothstep(0.56-ed,0.56+ed,w0),wb=smoothstep(0.40+ed,0.40-ed,w0);
    vec3 warm=mix(vec3(1.0),vec3(1.07,1.035,0.95),wa),cool=mix(vec3(1.0),vec3(0.90,0.885,0.90),wb);
    col*=mix(vec3(1.0),warm*cool,flat0*mix(0.55,1.0,mid)*(1.0-0.85*sd));
    if(uSand.x>0.0)near*=clamp(vGrd.y+0.55*(1.0-sd)*(1.0-0.7*green)*smoothstep(0.52,0.70,noise(vW.xz*0.23+77.0)),0.0,1.0); // v72 pebbles lie in small groups, by rocks and along the roads; open sand is clean
    vec2 sd2=vec2(vW.x*0.83+vW.z*0.56,vW.z*0.83-vW.x*0.56);
    if(gq>0.0){if(gq<0.7){float sa=1.0-gq/0.7,st2=noise(sd2*vec2(1.3,9.0));
      col*=1.0-0.075*smoothstep(0.62,0.70,st2)*mid*flat0*(1.0-green*0.5)*sa;col*=1.0+0.06*smoothstep(0.68,0.75,noise(sd2*vec2(1.7,11.0)+31.0))*mid*flat0*sa;}
    }else{float st2=noise(sd2*vec2(1.3,9.0));
    col*=1.0-0.075*smoothstep(0.62,0.70,st2)*mid*flat0*(1.0-green*0.5);col*=1.0+0.06*smoothstep(0.68,0.75,noise(sd2*vec2(1.7,11.0)+31.0))*mid*flat0;
    }
    if(near>0.01){
      vec2 sl=normalize(uSunDir.xz+vec2(1e-4));
      for(int i=0;i<2;i++){float cs=i==0?0.71:0.19;vec2 q=vW.xz/cs+float(i)*17.3,ci=floor(q),fq=q-ci;vec4 r=texelFetch(uNoise,ivec2(mod(ci,256.0)),0);
        float some=noise(vW.xz*0.31+float(i)*9.0);if(r.x<(i==0?0.30:0.36)*smoothstep(0.50,0.82,some)*(1.0-0.6*green)){
          float rd=0.035+0.20*r.y*r.y*r.y+0.03*r.z;vec2 c0=vec2(0.28)+0.44*r.zw,dq=fq-c0;float an=r.y*19.0;dq=vec2(cos(an)*dq.x-sin(an)*dq.y,sin(an)*dq.x+cos(an)*dq.y)*vec2(1.0,1.35+r.z*0.5);
          float l=length(dq)*(1.0+0.10*sin(atan(dq.y,dq.x)*3.0+an)),aa=px/cs*0.8+0.004;
          float tg=uGfxA.w;vec2 sq=fq-c0+sl*rd*mix(0.55,0.42,tg);if(tg>0.5)sq=vec2(cos(an)*sq.x-sin(an)*sq.y,sin(an)*sq.x+cos(an)*sq.y)*vec2(1.0,1.35+r.z*0.5); /* v66 the shade has the stone's own long shape and its blue: a round brown patch made it hover */
          float shd=1.0-smoothstep(rd*mix(0.9,0.96,tg)-aa,rd*mix(1.35,1.22,tg)+aa,length(sq));
          col*=mix(vec3(1.0),vec3(0.66,0.66,mix(0.66,0.80,tg)),shd*near*flat0*smoothstep(rd,rd+aa,l)*(1.0-0.45*gq*(1.0-tg)));
          float on=(1.0-smoothstep(rd-aa,rd+aa,l))*near*flat0,li=dot(normalize(fq-c0+1e-4),sl)*l/rd;
          vec3 st0=mix(vec3(0.70,0.655,0.60),vec3(0.80,0.70,0.56),r.w)*mix(mix(0.86,0.74,tg),1.12,smoothstep(-0.05,0.12,li+0.15))*(1.0+0.12*smoothstep(0.42,0.5,li));
          st0=mix(st0,st0*0.66,smoothstep(rd-aa*2.6,rd-aa*0.6,l)*0.8);col=mix(col,mix(col*1.04,st0*(0.55+0.6*dot(col,vec3(0.34))),0.78),on);}}
      if(gq<0.5){vec2 e3=vec2(noise(vW.xz*3.1+vec2(0.22,0.0))-noise(vW.xz*3.1),noise(vW.xz*3.1+vec2(0.0,0.22))-noise(vW.xz*3.1))*0.75;N=normalize(N-vec3(e3.x,0.0,e3.y)*(0.35/(1.0+14.0*slope))*near*(1.0-2.0*gq));} // (v61 bare ground: no bent light)
    }
    col=mix(col,col*mix(vec3(0.80,0.93,0.88),vec3(1.12,1.09,0.80),wa),green*0.6);
  }
#elif defined(REAL)
  { // earth, grit and small stones: the light catches them (a bent normal), dry patches and trodden dust
    float near=1.0-smoothstep(0.012,0.09,max(fwidth(vW.x),fwidth(vW.z)));
    vec2 p1=vW.xz*3.1,p2=vW.xz*13.0;float a0=noise(p1),b0=noise(p2);
    vec2 g=vec2(noise(p1+vec2(0.22,0.0))-a0,noise(p1+vec2(0.0,0.22))-a0)*1.5*detail+vec2(noise(p2+vec2(0.3,0.0))-b0,noise(p2+vec2(0.0,0.3))-b0)*1.0*near;
    g+=vec2(0.83,0.56)*cos(dot(vW.xz,vec2(0.83,0.56))*4.2+n1*7.0)*0.10*sandy*detail;
    N=normalize(N-vec3(g.x,0.0,g.y)*(0.55/(1.0+14.0*slope))); // v37 (it grew with the slope: hillsides were covered in streaks)
    float peb=smoothstep(0.74,0.86,b0)*near;col=mix(col,vec3(dot(col,vec3(0.34)))*vec3(1.16,1.06,0.92),peb*0.45);
    float fl=1.0/(1.0+6.0*slope);col*=mix(1.0,0.95+0.10*a0,0.8*detail*fl);col*=0.95+0.10*b0*near+0.05*(1.0-near);
    float dry=smoothstep(0.42,0.75,noise(vW.xz*0.055+31.0));col=mix(col,vec3(0.56,0.49,0.34)*(0.72+0.5*n2),green*(0.22+0.42*dry));
  }
#endif
  if(uTurf>0.0){ // v69 the ground tells where people walk and where the water stays (GFX.turf)
    float pt=max(fwidth(vW.x),fwidth(vW.z)),nr=1.0-smoothstep(0.03,0.13,pt),fl=1.0-smoothstep(0.16,0.36,slope),lush=smoothstep(0.25,0.85,green);
    vec2 P=vW.xz;float way=0.0;
    if(uWayN>0){float d=99.0,sd=0.0;
      for(int i=0;i<6;i++){if(i>=uWayN)break;vec2 a=uWay[i].xy,b=uWay[i].zw-a,q=P-a;float t=clamp(dot(q,b)/dot(b,b),0.0,1.0),e=length(q-b*t);if(e<d){d=e;sd=b.x*q.y>b.y*q.x?1.0:-1.0;}}
      if(d<4.0){
        float n5=noise(P*5.3+1.0),n6=noise(P*15.0+4.0),wob=(n1-0.5)*0.9,tongue=(n2-0.5)*0.50+(n5-0.5)*0.48*nr+(n3-0.5)*0.34*nr+(n6-0.5)*0.34*nr,e=d+wob*0.5+tongue,aw=0.05+pt*1.2;
        way=(1.0-smoothstep(1.62-aw,1.62+aw,e))*fl*uTurf;wayK=way;
        float k0=(1.0-smoothstep(0.8,2.6,d))*0.96;vec3 rd=vec3(0.77,0.62,0.44)*(0.90+0.12*n2),gr=clamp((col-rd*k0)/max(1.0-k0,0.30),vec3(0.16,0.20,0.08),vec3(0.95));gr=mix(gr,max(gr,vec3(0.34,0.46,0.20)),smoothstep(0.0,0.06,gr.g-max(gr.r*0.94,gr.b)));
        float vg=clamp((gr.g-max(gr.r*0.94,gr.b))*7.0,0.0,1.0); // (only where something green stands beside the road; a road over sand keeps a soft edge)
        gr=mix(col,gr,smoothstep(1.0,1.5,d)*mix(0.35,1.0,vg));
        col=mix(col,mix(gr,rd,way),(1.0-smoothstep(3.0,4.0,d))*fl*uTurf);
        float lip=smoothstep(0.30,0.02,abs(e-1.70))*fl*uTurf*(0.35+0.65*vg);col*=1.0-0.20*lip*smoothstep(1.60,1.75,e); // the sod stands a hand over the road: a dark line under it
        float s1=d+wob*0.20+(n5-0.5)*0.05,rut=exp(-pow((s1-0.66)/0.15,2.0)),rl=exp(-pow((s1-0.90)/0.10,2.0))+exp(-pow((s1-0.42)/0.10,2.0)),br=smoothstep(0.24,0.50,noise(P*0.7+40.0))*way*(0.30+0.70*nr);
        col*=mix(vec3(1.0),vec3(0.70,0.67,0.70),rut*br*0.95);col*=1.0+0.13*rl*br*(1.0-rut);
        float mid=(1.0-smoothstep(0.16,0.42,d+wob*0.3))*way;col*=1.0+0.08*mid;
        float tuft=mid*vg*smoothstep(0.50,0.62,n2)*nr;vec2 tb=tuft>0.01?dab(P,0.13,pt,1.1,0.8,31.0):vec2(0.0);col=mix(col,vec3(0.43,0.50,0.22)*(0.8+0.4*tb.y),tb.x*tuft*0.85);
      }
    }
    float bare=(1.0-lush)*fl*(1.0-smoothstep(0.27,0.55,slope))*uTurf;
    if(bare>0.01){ // earth: pale where feet and wind have swept it, ochre and dark where the damp stays; a torn edge near the eye
      float g1=noise(P*0.17+21.0)*0.64+noise(P*0.63+3.0)*0.26+n2*0.10,tw=0.05+0.10*(1.0-nr);
      float dk=smoothstep(0.47+tw,0.47-tw,g1),pl=smoothstep(0.60-tw,0.60+tw,g1);
      bare*=1.0-0.80*sd;
      col*=mix(vec3(1.0),vec3(0.84,0.765,0.70),dk*bare*(1.0-0.6*way));col*=mix(vec3(1.0),vec3(1.10,1.09,1.07),pl*bare);
      float cr=smoothstep(0.035,0.0,abs(g1-0.47+0.035*(n3-0.5)))*nr*(1.0-way);col*=1.0-0.10*cr*bare; // (the dried rim of a damp place)
      float cl=smoothstep(0.56,0.72,noise(P*0.55+61.0));if(uLand.y>-900.0)cl*=smoothstep(0.10,0.42,vW.y-uLand.y); // (v70 no dry grass on the bed of the river)
      if(uSand.z>0.0)col=mix(col,vec3(0.80,0.665,0.385)*(0.90+0.16*n2),0.34*uSand.z*bare*smoothstep(0.44,0.74,noise(P*0.55+61.0)*0.72+n2*0.28)*(1.0-0.85*way)); // v72 dry grass is a soft wash of straw gold; what stands up in it are real tufts (VS_GRASS)
      else if(cl*nr>0.01){vec2 s2=dab(P,0.21,pt,0.5,0.75*cl,7.0),s3=dab(P+0.07,0.15,pt,-0.5,0.7*cl,77.0),s4=dab(P-0.05,0.26,pt,1.3,0.6*cl,137.0);if(s3.x>s2.x)s2=s3;if(s4.x>s2.x)s2=s4; // dry grass blown together in clusters
        float st=s2.x*nr*bare*(1.0-0.85*way);col*=1.0-0.10*cl*nr*bare;col=mix(col,mix(vec3(0.90,0.77,0.45),vec3(0.62,0.56,0.27),s2.y),st*0.8);}
    }
    float mead=lush*fl*uTurf*(1.0-way);
    if(mead>0.01){
      float dryp=smoothstep(0.56,0.70,noise(P*0.095+70.0)*0.7+n2*0.3),deep=smoothstep(0.42,0.28,noise(P*0.14+33.0)*0.75+n2*0.25);
      col=mix(col,vec3(0.66,0.58,0.27)*(0.9+0.2*n2),dryp*0.42*mead);col*=mix(vec3(1.0),vec3(0.72,0.86,0.80),deep*mead);
      if(nr>0.01){ // strokes of blades that fan out of their tufts: the lawn between the real blades is drawn grass, not felt
        vec2 s1=dab(P,0.19,pt,1.2,0.9,11.0),s2=dab(P+vec2(0.09,0.05),0.24,pt,1.9,0.85,61.0),s3=dab(P-vec2(0.04,0.11),0.15,pt,0.6,0.8,171.0);if(s2.x>s1.x)s1=s2;if(s3.x>s1.x)s1=s3;
        float tu=smoothstep(0.34,0.66,noise(P*1.15+17.0)),ink=smoothstep(0.52,0.30,noise(P*3.4+5.0))*(0.4+0.6*tu);
        col*=1.0+nr*mead*(s1.x*mix(-0.15,0.21,step(0.38,s1.y))*(0.45+0.55*tu)-0.13*ink);col+=vec3(0.03,0.026,0.0)*s1.x*step(0.38,s1.y)*nr*mead;
      }
      float fp=smoothstep(0.60,0.72,noise(P*0.21+121.0)*0.8+n1*0.2)*(1.0-smoothstep(0.02,0.085,pt));
      if(fp>0.01){ // drifts of small flowers; every drift keeps to one colour
        vec2 q=P*4.2,ci=floor(q);vec4 h=texelFetch(uNoise,ivec2(mod(ci+vec2(13.0,201.0),256.0)),0);vec2 v=q-ci-vec2(0.28)-0.44*h.xy;float rr=length(v),rd=0.085+0.08*h.z,aa=pt*4.2+0.02;
        float on=step(h.w,0.40*fp+0.03)*fp,pe=rd*(0.78+0.22*cos(atan(v.y,v.x)*5.0+h.z*6.0));
        float kd=noise(P*0.06+15.0);vec3 fc=kd<0.42?vec3(0.98,0.96,0.90):kd<0.58?vec3(1.0,0.80,0.24):vec3(0.74,0.56,0.94);
        col*=1.0-0.32*on*mead*(1.0-smoothstep(rd,rd*1.9,length(v-vec2(0.05,0.05))));
        col=mix(col,fc,on*mead*(1.0-smoothstep(pe-aa,pe+aa,rr)));col=mix(col,vec3(0.95,0.66,0.15),on*mead*(1.0-smoothstep(rd*0.28,rd*0.28+aa,rr)));
      }
    }
  }
  if(uLand.x>0.0&&uLand.y>-900.0){ // v68 the edge of the water: sand and earth are dark and smooth as far as the last ripple ran, with a soft broken line where it dries
    float wl=vW.y-uLand.y,lap=0.17+0.10*n1+0.05*n2+0.018*sin(uTime*0.55+n1*9.0),wet=(1.0-smoothstep(lap-0.05,lap+0.05,wl))*smoothstep(-1.2,-0.05,wl)*(1.0-slope)*(1.0-0.55*green)*uLand.x;
    col*=mix(vec3(1.0),vec3(0.66,0.66,0.72),wet);
    col*=1.0+0.10*uLand.x*(1.0-green)*(1.0-smoothstep(0.0,0.035,abs(wl-lap-0.045)))*detail;
  }
  if(uLand.x>0.0){ // v68 what the ground is made of, near the eye: wind-combed sand, crumbs of soil, mud cracked by the sun beside the water, layers in the cut of a slope
    float px=max(fwidth(vW.x),fwidth(vW.z)),rk=smoothstep(0.24,0.42,slope),s=rk>0.5?3.1:2.3,lod=log2(max(px,1e-5)*256.0/s),f=uLand.x*(1.0-smoothstep(3.1,5.2,lod+uLand.z));
    if(f>0.01){
      vec4 t;
      if(rk>0.01){vec2 sd=abs(N.x)>abs(N.z)?vec2(vW.z,vW.y):vec2(vW.x,vW.y);float ly=uRock.r-uRock.b>0.17?4.0:3.0;t=landAt(sd/3.1+vec2(0.0,n1*0.05),ly,max(lod,0.0));
        vec3 tg=abs(N.x)>abs(N.z)?vec3(0.0,0.0,1.0):vec3(1.0,0.0,0.0);N=normalize(N+(tg*t.r+vec3(0.0,1.0,0.0)*t.g)*(0.42*f*rk));
        col*=1.0+(0.17*t.b-0.22*smoothstep(0.25,0.85,-t.a))*f*rk;}
      if(rk<0.99){
        float wl=vW.y-uLand.y,mud=uLand.y>-900.0?smoothstep(0.16,0.34,wl)*(1.0-smoothstep(0.85,1.5,wl+n1*0.7))*(1.0-green):0.0;
        float sk=smoothstep(0.10,0.30,(col.r-col.b)-0.10)*smoothstep(0.40,0.56,dot(col,vec3(0.34))),g=(1.0-rk)*f;
        vec2 q=vW.xz+0.10*vec2(n2,n3);
        if(mud<0.5)g*=1.0-sd;
        t=landAt(q/2.3,mud>0.5?2.0:sk>0.5&&uSand.x<0.5?0.0:1.0,max(lod,0.0));
        float edge=min(1.0,abs((mud>0.5?mud:sk)-0.5)*5.0+(mud>0.5?0.0:0.15)); // (two grounds meet where both are quiet)
        g*=edge*(1.0-0.62*green);
        N=normalize(N+vec3(t.r,0.0,t.g)*(g*(mud>0.5?0.30:sk>0.5?0.20:0.26)*smoothstep(0.10,0.42,uSunDir.y)));
        col*=1.0+g*((mud>0.5?0.07:sk>0.5?0.075:0.13)*t.b-(mud>0.5?0.30:0.10)*smoothstep(0.30,0.90,-t.a));
      }
    }
  }
#ifdef PAINT
  float sflow=0.0;
  if(sd>0.01){ // v72 open sand: few tones, big soft shapes, the wind's ripples
    vec2 P=vW.xz;float a=dot(P,WND),b=dot(P,vec2(-WND.y,WND.x)),da=max(fwidth(a),1e-4),pxs=max(fwidth(P.x),fwidth(P.y));
    float big=noise(P*0.043+31.0)*0.62+noise(vec2(a*0.036,b*0.13)+9.0)*0.38;
    vec3 sc=mix(vec3(0.845,0.640,0.400),vec3(0.915,0.745,0.515),smoothstep(0.28,0.72,big));
    col=mix(col,sc,0.70*sd);
    if(vGrd.x>0.05&&uSand.z>0.0){float tp=noise(P*0.17+90.0)*0.6+noise(P*0.47+13.0)*0.4;col*=mix(vec3(1.0),mix(vec3(0.885,0.845,0.835),vec3(1.05,1.04,1.02),smoothstep(0.34,0.64,tp)),0.85*vGrd.x*sd*uSand.z);} // beaten ground of towns and roads: large soft patches, darker where many feet go
    float open=sd*(1.0-vGrd.x)*(1.0-wayK)*(1.0-smoothstep(0.06,0.17,slope)),f2=1.0-smoothstep(0.16,0.46,da);
    if(open*f2>0.01){
      float lw=dot(WND,normalize(uSunDir.xz+vec2(1e-4))),low=1.0-smoothstep(0.20,0.90,uSunDir.y),f1=1.0-smoothstep(0.011,0.034,da),r=0.0;
      float here=0.35+0.65*smoothstep(0.30,0.62,noise(P*0.085+50.0)); // (strong here, smoothed out there)
      vec2 g2=ripple(P,a,4.05,0.118,3.4,vec2(11.0,83.0));r+=(-0.72*g2.x*lw+0.34*g2.y)*f2*here*0.80;
      if(f1>0.01){vec2 g1=ripple(P,a,51.0,1.06,3.0,vec2(5.0,47.0));r+=(-0.72*g1.x*lw+0.38*g1.y)*f1*(0.45+0.55*here);}
      r=clamp(r,-1.3,1.3)*open*(0.80+0.55*low);
      col*=1.0+(r>0.0?vec3(0.066,0.054,0.016)*r:vec3(0.082,0.112,0.052)*r);
    }
    float gs=uSand.y+0.30*uSandK.x;
    if(gs*open>0.01){ // thin streams of sand that the wind drives over the ground: long and soft, in flocks, brighter against the light; gone before they are finer than a pixel
      float T=uBreeze.z,bw=b+0.55*sin(a*0.33+b*0.11)+1.3*(noise(P*0.13+21.0)-0.5),db=max(fwidth(b),1e-4);
      float fl=smoothstep(0.32,0.62,noise(vec2(a*0.055-T*0.42,b*0.14+4.0))+0.10*uSandK.x),st=noise(vec2(a*0.24-T*2.1,bw*3.6)),s2=noise(vec2(a*0.50-T*3.0,bw*5.6+40.0));
      st=smoothstep(0.40,0.95,st)*(1.0-smoothstep(0.10,0.34,db))+0.45*smoothstep(0.55,0.9,s2)*(1.0-smoothstep(0.03,0.12,db));
      vec2 tw=normalize(vW.xz-uCamPos.xz+1e-4);float ag=0.55+0.75*max(0.0,dot(tw,normalize(uSunDir.xz+1e-4)))*(1.0-0.6*smoothstep(0.5,0.95,uSunDir.y));
      sflow=min(1.0,st*fl*gs*open*ag);col=mix(col,vec3(1.0,0.90,0.70),0.62*sflow);}
    float gr=1.0-smoothstep(0.0015,0.0065,pxs);if(gr>0.01)col*=1.0+(noise(P*83.0)-0.5+0.7*(noise(P*197.0)-0.5))*0.05*gr*sd*uSandK.y; // a hint of grains near the feet
  }
#endif
#endif
#if !defined(SKIN) && !defined(TERRAIN)
#ifndef LEAF
  if(vSoft< -14.5&&vGrowth.x<0.5&&vGrowth.y>1.0){ // (turned soil of a field: clods with a lit side, crumbs, dark hollows)
    float px=max(fwidth(vW.x),fwidth(vW.z)),lod=log2(max(px,1e-5)*256.0/1.25),f=uLand.x*(1.0-smoothstep(3.3,5.4,lod));
    if(f>0.01){vec4 t=landAt(vW.xz/1.25,1.0,max(lod,0.0));N=normalize(N+vec3(t.r,0.0,t.g)*0.46*f);col*=1.0+f*(0.20*t.b+0.16*smoothstep(0.35,0.9,t.a)-0.24*smoothstep(0.25,0.85,-t.a));}
  }else if(vSoft< -14.5&&vGrowth.x<0.5){ /* v68 a rock (code -15, its first coordinate 0; a coiled basket has the same code and starts at 1): the layers of the stone go round it, a crack is a dark line with a lit lip, and the top is plain weathered stone */
    vec2 ax=abs(N.xz);bool sx=ax.x>ax.y;float s=2.9,px=length(fwidth(vW))*0.7,lod=log2(max(px,1e-5)*256.0/s),f=uLand.x*(1.0-smoothstep(3.3,5.4,lod+uLand.z));
    float far=1.0-smoothstep(0.10,0.55,px),y=vW.y+0.22*noise(vW.xz*0.55); // (broad layers carry it on into the distance)
    float bd=noise(vec2(y*1.9,3.0))*0.62+noise(vec2(y*5.3,9.0))*0.38;
    col*=mix(vec3(1.0),mix(vec3(0.84,0.82,0.86),vec3(1.10,1.06,0.98),smoothstep(0.36,0.60,bd)),far*uLand.x*smoothstep(0.95,0.55,N.y));
    if(f>0.01){
      float warm=(col.r-col.b)/max(col.r,0.05)>0.20?4.0:3.0,top=smoothstep(0.50,0.78,abs(N.y)),l=max(lod,0.0);vec4 t=vec4(0.0);vec3 b=vec3(0.0);
      if(top<0.99){t=landAt((sx?vW.zy:vW.xy)/s+vec2(0.0,0.05*bd),warm,l);b=((sx?vec3(0.0,0.0,1.0):vec3(1.0,0.0,0.0))*t.r+vec3(0.0,1.0,0.0)*t.g)*(1.0-top);}
      if(top>0.01){vec4 t2=landAt(vW.xz/2.1+0.37,3.0,l);b+=vec3(t2.r,0.0,t2.g)*top;t=mix(t,t2,top);}
      N=normalize(N+b*0.36*f);col*=1.0+f*(0.13*t.b-0.24*smoothstep(0.25,0.85,-t.a)+0.10*smoothstep(0.45,0.9,t.a));
    }
  }else
#endif
  if(vSoft< -8.5){ /* v66 wood: long strokes of lighter and darker grain that bend round a knot, boards side by side of slightly different tone, a dark joint between them; all of it fades before it is finer than a pixel */
    if(uWood>0.0){
      vec2 uv=vGrowth;float c=1.0;
      if(vSoft< -11.5){ // (12 clay, 13 sackcloth, 14 corn)
        float px=length(fwidth(uv)),md=1.0-smoothstep(.010,.045,px),fn=1.0-smoothstep(.002,.009,px);
        if(vSoft> -12.5){float w=uv.x+.012*noise(uv*vec2(3.0,5.0));
          if(uv.x<4.05){float d=uv.x-3.0+.004*noise(vec2(uv.y*9.0,1.0)),e=.0016+px*.5,w1=.009*sin(uv.y*52.0); // bands of slip: a dark line, a broad stroke, a wave between two thin lines
            float a=max(1.0-smoothstep(.011-e,.011+e,abs(d)),max(1.0-smoothstep(.004-e,.004+e,abs(d-.030)),1.0-smoothstep(.0045-e,.0045+e,abs(d-.058-w1))*step(px,.02)));a=max(a,1.0-smoothstep(.004-e,.004+e,abs(d-.088)));
            float cr=(1.0-smoothstep(.045,.050,abs(d-.046)))*(1.0-a);col=mix(col,mix(col,vec3(.97,.86,.66),.55),cr*uWood);col=mix(col,vec3(.36,.165,.12),a*(.72+.2*noise(uv*40.0))*uWood);}
          c=1.0+.20*(noise(uv*vec2(5.0,4.0)+3.0)-.5)+md*.20*(noise(vec2(w*44.0,uv.y*1.3))-.5)+fn*.16*(noise(vec2(w*170.0,uv.y*3.0))-.5)-fn*.16*smoothstep(.86,.93,noise(uv*vec2(70.0,64.0)));
        }else if(vSoft< -14.5){ // a coiled basket
          float q=uv.x*38.0,f=abs(fract(q)-.5)*2.0,id=floor(q),st=abs(fract(uv.y*46.0+id*.5)-.5)*2.0;
          c=mix(1.0,(1.10-.44*f*f*f)*(.90+.16*st),md*.6+.4*(1.0-smoothstep(.01,.02,px)))+.14*(noise(vec2(uv.y*9.0,id*3.1))-.5);
        }else if(vSoft> -13.5){
          c=1.0+.16*(noise(uv*6.0)-.5)+md*.22*(noise(vec2(uv.x*13.0,uv.y*105.0))+noise(vec2(uv.x*105.0,uv.y*13.0))-1.0)+fn*.10*(sin(uv.x*900.0)*sin(uv.y*900.0));
        }else{float k1=noise(uv*vec2(118.0,90.0)+.35*noise(uv*31.0)),k2=noise(uv*17.0);
          c=1.0+.12*(k2-.5)+md*.22*(noise(uv*46.0)-.5)+fn*(.30*(k1-.5)-.26*(1.0-smoothstep(.22,.36,k1))+.22*smoothstep(.70,.80,k1));}
      }else if(vSoft< -9.5&&vSoft> -10.5){ // a sawn end: rings round a heart that lies off the middle
        vec2 d=uv+vec2(.03,-.27);float px=length(fwidth(uv)),a=length(d)*(1.0+.05*sin(atan(d.y,d.x)*3.0)),g=a*46.0+noise(d*9.0)*.7;
        c=.97+(.10*sin(g*6.283)+.10*(noise(d*60.0)-.5))*(1.0-smoothstep(.003,.010,px));
      }else{
        float w=vSoft< -10.5?.23:1.0,id=0.0,v=uv.y,rim=1.0;float px=fwidth(uv.y)*w,pl=max(px,length(fwidth(uv))*(w<.5?.5:1.0));
        if(w<.5){id=floor(v+.5);float f=abs(v-id-sign(v-id)*.5)*w;rim=smoothstep(.0015+px*.3,.0055+px*1.1,f);v=(v-id)*w;}
        float hs=fract(sin(id*12.99+4.1)*437.58),u=uv.x+hs*5.3;v+=hs*3.1;
        float md=1.0-smoothstep(.012,.050,pl),fn=1.0-smoothstep(.003,.014,pl);
        c=1.0+(w<.5?.20*(hs-.5):0.0);
        if(md>.0){
          float kc=floor(u/.83),kr=fract(sin(kc*7.13+hs*31.0)*915.7);vec2 kd=vec2(u-(kc+.5)*.83,v-hs*3.1-(kr-.5)*.16);float kn=exp(-dot(kd*vec2(7.5,24.0),kd*vec2(7.5,24.0)))*step(.45,kr);
          float h=v+.016*sin(u*2.1+hs*9.0)+.018*noise(vec2(u*1.3,v*5.0))+kd.y*kn*1.6;
          float g1=noise(vec2(u*.9,h*34.0)),g2=noise(vec2(u*3.1,h*118.0));
          c+=md*(.30*(g1-.5)-.17*(1.0-smoothstep(.20,.31,g1))+.10*smoothstep(.70,.80,g1)-.30*kn*kn)+fn*.20*(g2-.5);
        }
        c*=mix(.52,1.0,rim);
      }
      col*=mix(1.0,c,uWood);
    }
  }else if(vSoft < -3.5){
    // Coordinates travel with the prop, including a log which has been
    // split and thrown. Fade the fine work before its pitch is sub-pixel.
    vec2 uv=vGrowth;
    if(vSoft > -4.5){
      vec2 d=uv+vec2(.135,-.075);
      float a=length(d),p=atan(d.y,d.x);
      float q=a*(1.0+.024*sin(4.*p)+.012*sin(7.*p+.58)+.012*cos(3.*p));
      float detail=1.-smoothstep(.032,.215,length(fwidth(uv)));
      float growth=q*10.2+noise(d*3.4)*.472;
      float width=max(.035,fwidth(growth));
      float ring=abs(fract(growth)-.5);
      float band=1.-smoothstep(.016,.052+width,ring);
      float split=(1.-smoothstep(.0,.026+width*.21,abs(sin(p*2.0+a*.24))))*smoothstep(.52,1.04,a);
      col*=.995-.122*smoothstep(.886,1.018,length(uv))+.084*sin(q*18.)+
          detail*(.08-.256*band-.412*split+.124*(noise(d*18.)-.5));
    }else if(vSoft < -7.5){
      // Broken, hollow tips across the pressed end of the sheaf.
      vec2 local=uv*53.;
      float nearStraw=1.-smoothstep(.316,1.385,length(fwidth(local)));
      vec2 cell=floor(local),q=fract(local)-.5;
      float rand=noise(cell*3.61);
      q+=.42*vec2(rand-.5,noise(cell.yx*3.81)-.5);
      float r=length(q);
      float stem=smoothstep(.093,.21,r)*(1.-smoothstep(.24,.41,r));
      col*=.961+.265*(noise(uv*18.)-.5)+nearStraw*(.54*(rand-.5)+.198*stem-.294*(1.-smoothstep(.04,.18,r)));
    }else{
      float k=1.-smoothstep(.005,.043,length(fwidth(uv)));
      if(k>.002){
        float c=1.;
        if(vSoft > -5.5){
          float h=uv.x+.007*sin(uv.y*14.+uv.x*7.)+.024*noise(uv*vec2(13.,3.1));
          float furrow=noise(vec2(h*62.,uv.y*5.1));
          c=.928+.224*furrow+.177*(noise(vec2(h*141.,uv.y*12.))-.5)-.241*(1.-smoothstep(.18,.343,furrow));
        }else if(vSoft > -6.5){
          float j=uv.x+.007*sin(7.*uv.y+uv.x*31.)+.005*noise(uv*9.);
          float s=j*94.,h=noise(vec2(floor(s),uv.y*4.7));
          float vein=1.-smoothstep(.002,.19+max(.01,fwidth(s)),abs(fract(s)-.5));
          c=1.02+.346*(h-.5)+.092*cos(35.*uv.y+h*14.)-.153*vein;
        }else{
          float a=sin(uv.x*525.),b=sin(uv.y*476.);
          c=1.+.086*(a+b)+.073*sign(a*b)*cos(uv.x*266.-uv.y*238.);
        }
        col*=mix(1.,c,k);
      }
    }
  }
  if(vSoft<-.5&&vSoft> -2.5){
    // Trunk fibres follow the growth rings. No extra colour ramps.
    float nearBark=1.0-smoothstep(.014,.085,length(fwidth(vW)));
#ifndef LEAF
    if(uLand.x>.5){ // v68 bark out of the atlas: ridges that stand up in the light, the ringed scars of a palm
      float s=vSoft< -1.5?1.25:.95,lod=log2(max(length(fwidth(vW))*.7,1e-5)*256./s),f=1.-smoothstep(3.3,5.2,lod);
      if(f>.01){bool sx=abs(N.x)>abs(N.z);vec4 t=landAt((sx?vW.zy:vW.xy)/s,vSoft< -1.5?6.:5.,max(lod,0.));
        N=normalize(N+((sx?vec3(0.,0.,1.):vec3(1.,0.,0.))*t.r+vec3(0.,1.,0.)*t.g)*.42*f);
        col*=1.+f*(.20*t.b-.30*smoothstep(.15,.8,-t.a)+.10*smoothstep(.4,.9,t.a));}
    }else
#endif
    if(nearBark>.0){
      vec2 w=N.xz*N.xz;w/=max(.001,w.x+w.y);
      float y=vW.y,d=noise(vW.xz*3.1+y*.17);
      vec2 b=vW.xz+vec2(.043*sin(y*3.0+d*4.0),.033*sin(y*4.0-d*5.0));
      float ax=dot(w,vec2(noise(vec2(b.y*23.0,y*1.7)),noise(vec2(b.x*23.0,y*1.7))));
      float grain=dot(w,vec2(noise(vec2(b.y*94.0,y*11.0)),noise(vec2(b.x*94.0,y*11.0))));
      float k=1.0+.26*(d-.5)+.27*(grain-.5)+.23*(ax-.5)-.23*(1.0-smoothstep(.13,.26,ax));
      if(vSoft< -1.5){
        float f=fract(y*6.2+.28*ax+.08*sin(vW.x*12.0));
        k*=.84+.26*smoothstep(.0,.28,f)+.13*(1.0-smoothstep(.0,.16,f))-.23*smoothstep(.77,.99,f);
      }
      col*=mix(1.0,k,nearBark);
    }
  }
#endif
#ifdef SKIN
  { /* v68 what the clothes are made of: the slubs of linen, the curl of wool, the grain of leather (one picture, four cloths, laid on in the pose of rest so that it travels with the body),
       and folds that fall from the belt and gather at the elbow. A height, so the light itself finds it; all of it fades before a thread gets thinner than a pixel */
    float fH=0.0,fw=0.0;
    if(uWeave>0.0){
#ifdef TEX
      vec3 bp=vBP,bn=vBN*vBN;float y=bp.y;fw=(1.0-skinM)*(1.0-smoothstep(1.45,1.485,y))*(1.0-step(0.5,vLoose));
      if(uClean<0.5)fw*=1.0-smoothstep(0.10,0.16,col.r-col.g)*step(0.60,col.r)*smoothstep(0.02,0.07,col.g-col.b); // (a body without a painted mask: skin is known by its colour)
      float lea=fw>0.01?(leaM<0.0&&uClean>0.5?texture(uMask,vec3(vUV,1.0)).g:max(leaM,0.0)):0.0;lea=max(smoothstep(0.35,0.65,lea),1.0-smoothstep(0.20,0.27,y));
#else
      vec3 bp=vCoat.xyz,bn=vComb*vComb;float y=bp.y,lea=0.0;fw=uFleece>0.0?0.0:(1.0-smoothstep(0.20,0.30,vSoft)*(1.0-smoothstep(0.58,0.62,vSoft)))*(1.0-smoothstep(0.84,0.90,vSoft));
#endif
      if(fw>0.01){
        float px=length(fwidth(bp)),mx=max(col.r,max(col.g,col.b)),woo=smoothstep(0.16,0.34,(mx-min(col.r,min(col.g,col.b)))/max(mx,0.05)),fine=1.0-smoothstep(0.0011,0.0034,px);
        bn*=bn;bn/=max(bn.x+bn.y+bn.z,1e-4);
        float sc=lea>0.5?17.0:6.0;vec3 t=fine<=0.0?vec3(0.5):texture(uFab,bp.zy*sc).rgb*bn.x+texture(uFab,bp.xy*sc).rgb*bn.z+texture(uFab,bp.xz*sc).rgb*bn.y;
        float h=mix(mix(t.r,t.g,woo),t.b,lea)-0.5,am=mix(mix(0.24,0.34,woo),0.22,lea);
        vec2 rd=bp.xz/max(length(bp.xz),0.02)*3.1;
        float arm=smoothstep(0.165,0.20,abs(bp.x))*smoothstep(0.90,0.94,y),sk=(1.0-smoothstep(0.84,1.03,y));
        float f1=noise(rd+vec2(y*0.55,-y*0.35)+5.0)-0.5,f2=noise(vec2(bp.z*8.0+bp.x*5.0,y*15.0+bp.z*6.0)+11.0)-0.5;
        float fo=mix(f1*mix(0.45,1.15,sk)+f2*0.45*smoothstep(0.96,1.06,y)*(1.0-smoothstep(1.16,1.34,y)),f2*0.9,arm)*(1.0-lea)*(1.0-bn.y)*smoothstep(0.26,0.34,y)*(1.0-smoothstep(1.34,1.46,y));
        fw*=uWeave;
        fH=(h*fine*mix(0.0013,0.0019,woo)*(1.0-0.3*lea)+fo*0.034)*fw;
        col*=1.0+fw*(am*h*fine*2.0+0.62*fo);
      }
    }
    vec3 dX=dFdx(vW),dY=dFdy(vW),r1=cross(dY,N),r2=cross(N,dX);float dt=dot(dX,r1);vec3 gr=sign(dt)*(dFdx(fH)*r1+dFdy(fH)*r2);
    if(fw>0.01)N=normalize(N-gr/max(abs(dt),1e-9)*min(1.0,0.55*abs(dt)/max(length(gr),1e-9))*smoothstep(0.12,0.45,abs(dot(N,normalize(uCamPos-vW)))));
  }
#endif
  float ndl=dot(N,uSunDir);
  float sh=shadowF(vS),sh0=sh;
  float daylight=cloudLight(vW.xz,uCloudSh,uCloudLo);
#ifdef SKIN
  sh*=mix(1.,daylight,.754);
#else
  sh*=daylight;
#endif
  vec3 amb=mix(uGndAmb,uSkyAmb,N.y*0.5+0.5);
  amb*=1.0+uAtmL.rgb*dot(N.xz,uSunDir.xz); // v63 the sky is warm and bright on the low sun's side and cool on the other: so is its light on the faces turned there (all 0 = as before)
  if(uGfxA.y>0.0){float up=0.5-0.5*N.y;amb+=uSunCol*vec3(0.80,0.60,0.40)*(uGfxA.y*uGfxC.w*0.30*up*(1.0-0.55*up)*max(uSunDir.y,0.0)*(1.0-uGfxB.z));} // v61 bounce: the sunlit ground throws warm light up onto walls and undersides (none onto what faces the sky)
  if(uGfxB.z>0.0)amb=mix(amb,(uSunCol*0.31+uSkyAmb*0.31+uGndAmb*0.26)*vec3(1.06,1.0,0.89)*(0.81+0.19*N.y),uGfxB.z); // v61 under a roof: the light of door and window thrown about the room, warm and even, never the blue of the open sky
  vec3 V=normalize(uCamPos-vW);
#ifdef SKIN
  // characters: authored colours are sRGB-ish; a partial decode keeps dyed cloth, hair and leather rich instead of pastel
  col=pow(col,vec3(1.38));
  // v16.5 cel look (anime adventure style): cloth and hair get a crisp two-tone edge; faces stay evenly lit (only a truly
  // back-lit face falls into shadow) so features read cleanly; shadows are tinted (warm peach on skin, cool violet on cloth)
  // instead of grey, lit areas are flat and bright, and a soft rim outlines the silhouette.
  float faceK=smoothstep(0.6,1.0,vSoft),neckK=0.0,skinL=0.0;
#ifdef TEX
  { float s1=smoothstep(0.35,0.75,skinM);neckK=s1*(1.0-faceK);faceK=max(faceK,s1);skinL=uGfxSkin*faceK; } // v46 one skin, one light: the neck, the chest and the hands were shaded as cloth (cool, hard-edged) under a warm, evenly lit face
#endif
#ifdef PAINT
  { }
  float hk=clamp(1.0-abs(vSoft-0.45)*6.0,0.0,1.0),fr=1.0-max(dot(N,V),0.0);
  col=mix(col,pow(col,vec3(0.94)),1.0);
  amb=mix(amb,dot(amb,vec3(0.30,0.59,0.11))*vec3(1.13,0.97,0.86),0.72*skinL); // v67 the shade on skin is the same skin, darker: sky light turned a neck under the chin and the open collar grey and mauve beside a warm face
  float shs=mix(sh,1.0,mix(0.08,0.30,faceK)+(0.34-0.20*skinL)*neckK);
  float bl=0.66*smoothstep(-0.13,0.09,ndl)+0.34*smoothstep(0.30,0.58,ndl),fl=mix(0.10,0.0,faceAge)+0.90*smoothstep(-0.30,0.16,ndl);
  if(uGfxB.x>0.0){shs=mix(shs,max(shs,mix(sh,1.0,0.22)),uGfxB.x);bl=mix(bl,smoothstep(-0.10,0.16,ndl),0.75*uGfxB.x);} // v61 two clear values with one soft edge; a body's own shadow blotches less
  float lit=mix(bl,fl,faceK)*shs;
  vec3 shT=mix(shadeT(col,0.0)*0.98,vec3(1.10,0.90,0.92),faceK);
  float fill=max(dot(N,V),0.0)*mix(0.16,0.34,faceK)*(1.0-0.6*lit);
  vec3 sunS=mix(uSunCol,vec3(dot(uSunCol,vec3(0.35,0.45,0.2))),0.35*faceK);
  vec3 aP=amb*mix(shT,vec3(0.86),lit);
  if(uGfxB.x>0.0){ // v61 cloth and hide in the shade keep their colour in a light, cool light: white linen turns pale blue, not lavender-grey
    float al=dot(amb,vec3(0.30,0.59,0.11));vec3 cool=mix(vec3(1.0),amb/max(al,0.02),0.7)*mix(vec3(1.0),vec3(0.97,0.95,1.11),uGfxC.y*(1.0-uGfxB.z));
    float mx=max(col.r,max(col.g,col.b)),sa=(mx-min(col.r,min(col.g,col.b)))/max(mx,0.05); // (dyed cloth keeps its depth: the coat of many colours must stay vivid)
    aP=mix(aP,mix(al*cool*mix(mix(uGfxC.x*1.04,0.98,sa*sa),0.86,lit),aP*1.05,faceK),uGfxB.x);}
  vec3 c=col*(aP+sunS*1.12*lit+(amb*0.55+uSunCol*0.18+vec3(0.10,0.095,0.11))*fill);
  c+=col*sunS*vec3(0.42,0.10,0.03)*faceK*(1.0-0.6*neckK*skinL)*smoothstep(0.02,0.25,lit)*(1.0-smoothstep(0.35,0.85,lit))*0.55; // the warm edge where skin turns away from the sun
  vec3 Hv=normalize(uSunDir+V);float nh=max(dot(N,Hv),0.0);
  c+=uSunCol*(smoothstep(0.90,0.935,nh)*0.10*hk*col*4.0+pow(nh,20.0)*0.05*faceK)*shs;
  vec2 sx=normalize(uSunDir.xz+vec2(1e-4)),nx=N.xz/max(length(N.xz),1e-3);float side=smoothstep(-0.25,0.55,dot(nx,sx));
  vec3 rimO=(col*0.75+0.10)*uSunCol*smoothstep(0.52,0.70,fr)*side*0.50*mix(sh,1.0,0.2)+uSkyAmb*(col*0.6+0.06)*smoothstep(0.62,0.86,fr)*0.28*(1.0-side);
  if(uGfxB.y>0.0){ // v61 a thin rim of light on the far edge only: warm where the sun stands behind it, sky-coloured elsewhere, weaker in shade, on faces and under a roof
    float r4=fr*fr;r4*=r4;float sunK=smoothstep(-0.30,0.40,ndl)*(1.0-0.7*max(N.y,0.0));
    vec3 rimN=(uSunCol*(col*0.55+0.45)*1.9*sunK*mix(sh,1.0,0.25)+uSkyAmb*(col*0.5+0.25)*0.85*(1.0-sunK))*(r4*(1.0-0.6*uGfxB.z)*(1.0-0.5*faceK));
    rimO=mix(rimO,rimO*0.35+rimN,uGfxB.y);}
  c+=rimO;
#elif defined(REAL)
  /* v34 one sun, real shade: wrapped light on skin with a warm edge where it turns into shadow, plain cloth, a thin sky sheen */
  vec3 sunC=uSunCol*1.62;float hk=clamp(1.0-abs(vSoft-0.45)*6.0,0.0,1.0);
  float wr=mix(0.10,0.34,faceK),nl=clamp((ndl+wr)/(1.0+wr),0.0,1.0);nl*=mix(1.0,nl,0.35);
  float shs=mix(sh,1.0,0.10*faceK);
  vec3 lt=vec3(nl*shs);lt+=vec3(0.20,0.055,0.02)*faceK*smoothstep(0.0,0.35,nl)*(1.0-smoothstep(0.30,0.75,nl))*shs;
  vec3 ambR=amb*mix(vec3(0.92,0.95,1.04),vec3(1.10,1.0,0.98),faceK);
  col=mix(vec3(dot(col,vec3(0.30,0.59,0.11))),col,0.86);
  float fill=max(dot(N,V),0.0)*mix(0.10,0.34,faceK)*(1.0-0.55*dot(lt,vec3(0.34))); // a soft bounce from the camera's side, as on a film set: a face in the shade can still act
  vec3 c=col*(ambR+sunC*lt+(amb*0.75+uSunCol*0.25+vec3(0.13,0.125,0.13))*fill);
  float fr=1.0-max(dot(N,V),0.0);vec3 Hv=normalize(uSunDir+V);float nh=max(dot(N,Hv),0.0);
  c+=sunC*(pow(nh,22.0)*0.055*faceK+pow(nh,34.0)*0.10*hk+pow(nh,8.0)*0.012)*shs*smoothstep(0.0,0.2,ndl);
  c+=(uSkyAmb*0.10+sunC*col*0.55*smoothstep(-0.15,0.55,dot(N,uSunDir)+0.35)*pow(max(dot(-V,uSunDir)*0.5+0.5,0.0),2.0)*shs)*pow(fr,3.2);
#else
  float bodyLit=(0.19+0.51*smoothstep(-0.23,0.17,ndl)+0.30*smoothstep(0.18,0.86,ndl))*mix(sh,1.0,0.12); // v16.6: a smoother body terminator (still two-tone, no hard facets)
  float faceLit=mix(mix(0.66,0.77,faceAge),1.0,smoothstep(-0.34,0.28,ndl))*mix(sh,1.0,mix(0.30,0.52,faceAge));
  float lit=mix(bodyLit,faceLit,faceK);
  vec3 tintS=mix(vec3(0.78,0.74,0.84),vec3(0.94,0.77,0.73),faceK);
  vec3 cS=col*tintS*(amb*0.95+0.12);
  vec3 sunS=mix(uSunCol,vec3(dot(uSunCol,vec3(0.35,0.45,0.2))),0.45*faceK); // v30 skin under a red sun stays skin
  vec3 cL=col*(amb*0.5+sunS*0.92)*mix(1.0,1.05,faceK);
  if(faceK>0.0){cS=mix(cS,col*tintS*(amb*0.95+sunS*0.16),faceK);} // a face's shade side stays light and warm
  vec3 c=mix(cS,cL,lit);
  float fr=1.0-max(dot(N,V),0.0),rim=pow(fr,3.0);
  c+=col*uSunCol*rim*0.3*(0.3+0.7*lit)+uSkyAmb*rim*0.06;
  // v17.0 테두리 빛: a crisp, light rim on the side facing the sun (a cel "kick" that lifts the figure off a hazy background)
  vec2 sx=normalize(uSunDir.xz+vec2(1e-4)),nx=N.xz/max(length(N.xz),1e-3);float side=smoothstep(-0.2,0.6,dot(nx,sx));
  c+=(col*0.6+uSunCol*0.25)*smoothstep(0.55,0.72,fr)*side*0.55*mix(sh,1.0,0.3);
  // a little sheen on hair (the half-soft strands)
  float hairK=1.0-abs(vSoft-0.45)*6.0; if(hairK>0.0){vec3 H2=normalize(uSunDir+V);c+=uSunCol*col*pow(max(dot(N,H2),0.0),28.0)*0.5*hairK*lit;}
#endif
#else
  // v29 cartoon light on the whole world, not only on the people: a clear light side and shade side with a short painted edge, a second
  // soft step where the sun strikes full, and shade that turns cool blue instead of grey
#ifdef TERRAIN
  float lit=(0.72*smoothstep(-0.06,0.24,ndl)+0.28*smoothstep(0.3,0.85,ndl))*sh;
#else
#if defined(PAINT)&&!defined(LEAF)
  if(uDet>0.5){ // v41 plaster, brick, wood and rock as a brush would do them: washes with an edge, a few dry strokes along the grain, chipped light spots
    vec3 an=abs(N);vec2 q=an.y>0.6?vW.xz:(an.x>an.z?vW.zy:vW.xy);float px=length(fwidth(q)),nr=1.0-smoothstep(0.008,0.06,px),md=1.0-smoothstep(0.05,0.3,px),e0=0.02+px*0.6;
    float fk=uGfxA.z*(uDet>1.5?0.45:0.85); // v61 built things stay clean: one broad, soft-edged wash; the dry strokes and chips go (and their two look-ups with them)
    if(fk>0.0){
      float k1=noise(q*1.15+3.0)*0.7+noise(q*4.6+1.0)*0.3,e1=mix(e0,0.16,fk),wk=1.0-0.55*fk;
      col*=mix(1.0,1.0+0.075*wk,smoothstep(0.55-e1,0.55+e1,k1))*mix(1.0,1.0-0.10*wk,smoothstep(0.41+e1,0.41-e1,k1));
      if(fk<0.6){float k2=noise(q*vec2(2.6,13.0)+7.0),k3=noise(q*vec2(17.0,19.0)),sk=1.0-fk/0.6;
        col*=1.0-0.10*smoothstep(0.64,0.71,k2)*md*sk;col*=1.0+0.10*smoothstep(0.80,0.86,k3)*nr*sk;col*=1.0-0.10*smoothstep(0.17,0.11,k3)*nr*sk;}
    }else{
    float k1=noise(q*1.15+3.0)*0.7+noise(q*4.6+1.0)*0.3,k2=noise(q*vec2(2.6,13.0)+7.0),k3=noise(q*vec2(17.0,19.0));
    col*=mix(1.0,1.075,smoothstep(0.55-e0,0.55+e0,k1))*mix(1.0,0.90,smoothstep(0.41+e0,0.41-e0,k1));
    col*=1.0-0.10*smoothstep(0.64,0.71,k2)*md;col*=1.0+0.10*smoothstep(0.80,0.86,k3)*nr;col*=1.0-0.10*smoothstep(0.17,0.11,k3)*nr;
    }
    if(an.y<0.6)col*=mix(vec3(0.93,0.90,0.95),vec3(1.0),smoothstep(0.0,0.55,noise(vec2(q.x*0.9,3.0))*0.3+fract(vW.y*0.0)+0.55)); 
  }
  if(vSoft>-3.28&&vSoft<-2.5&&abs(N.y)<0.35&&uWall>0.0){ /* v66 a wall of mud brick under plaster (code -3; -3.2 = bare courses): here and there the plaster has come away along the bricks and the courses show,
      each brick a small bent plane with a lit edge and a shaded joint; the bricks fade before their joints get thinner than a pixel, the bare places keep their tone at any distance */
      vec2 wt=normalize(vec2(-N.z,N.x)),w=vec2(dot(vW.xz,wt),vW.y),sz=vec2(0.44,0.17);float row=floor(w.y/sz.y);vec2 b=vec2(w.x/sz.x+0.5*mod(row,2.0),w.y/sz.y),id=floor(b),f=b-id;
      vec2 mid2=vec2((id.x+0.5-0.5*mod(row,2.0))*sz.x,(row+0.5)*sz.y),mq=mix(w,mid2,0.72);float pw=max(fwidth(w.x),fwidth(w.y)),bn=1.0-smoothstep(0.016,0.044,pw),e=0.012+pw*0.45;
      float hk=step(0.5,vGrowth.x)*uWorn,hh=vGrowth.x-4.0,hm=hh+(mid2.y-w.y)*0.72,n1=hk>0.0?noise(w*vec2(1.5,0.9)+31.0):0.5,pale=vSoft>-2.9?0.36:1.0;
      float th=0.655+hk*(0.05-0.20*(1.0-smoothstep(0.15,1.25,hm)));
      float mk=vSoft<-3.1?1.0:vSoft>-2.9?0.0:smoothstep(th-e,th+e,noise(mq*vec2(0.42,0.62)+21.0)*0.74+noise(mq*2.3+4.0)*0.26);
      if(hk>0.0){ // w1 a wall that people live behind: patches of newer plaster, rain streaks under the roof, mud splashed up along the foot with a ragged edge
        float pn=noise(w*vec2(0.62,0.80)+57.0)+0.10*(noise(w*5.0)-0.5),pt=smoothstep(0.66-e,0.68+e,pn),pe=pt*(1.0-smoothstep(0.68,0.71+pw,pn));
        col=mix(col,col*vec3(1.13,1.06,0.93),pt*hk*(1.0-mk)*pale);col*=1.0-0.13*pe*hk*(1.0-mk)*pale;
        float sk=smoothstep(0.60,0.80,noise(vec2(w.x*3.4+3.0,w.y*0.20+8.0)))*smoothstep(0.9,2.5,hh+1.1*(noise(vec2(w.x*3.4,7.0))-0.5));col*=mix(vec3(1.0),vec3(0.80,0.74,0.70),sk*hk*pale*(1.0-0.6*mk));
        float mu=1.0-smoothstep(0.05,1.25,hh+1.1*(n1-0.5)),tl=1.0-smoothstep(0.0,0.05+pw,abs(hh+0.9*(n1-0.5)-0.62));
        col=mix(col,vec3(0.58,0.42,0.26)*(0.60+0.45*dot(col,vec3(0.34))),mu*0.85*hk*pale);col*=1.0-0.12*tl*hk*pale;}
      if(mk+bn>0.0){ // (whole plaster far off: nothing to draw)
      vec4 rb=texelFetch(uNoise,ivec2(mod(id,256.0)),0);vec2 ed=min(f,1.0-f)*sz;float jw=0.011+pw*0.5,jt=1.0-smoothstep(jw*0.55,jw*1.25,min(ed.x,ed.y));
      vec3 br=col*mix(vec3(0.90,0.80,0.68),vec3(1.0,0.90,0.77),rb.x);br=mix(br,mix(vec3(0.53,0.35,0.21),vec3(0.70,0.48,0.30),rb.x)*(0.66+0.40*dot(col,vec3(0.34))),0.80*hk);br=mix(br,br*mix(vec3(1.0),vec3(0.79,0.74,0.77),jt),bn);
      float lip=mk*(1.0-smoothstep(0.0,0.05+pw,abs(mk-0.5)))*bn;
      vec2 tilt=vec2(smoothstep(0.045,0.0,(1.0-f.x)*sz.x)-smoothstep(0.045,0.0,f.x*sz.x),smoothstep(0.045,0.0,(1.0-f.y)*sz.y)-smoothstep(0.045,0.0,f.y*sz.y))*0.42+(rb.yz-0.5)*0.22;
      float pr=mk+(1.0-mk)*0.10;tilt*=bn*pr*uWall;N=normalize(N+vec3(wt.x*tilt.x,tilt.y,wt.y*tilt.x));ndl=dot(N,uSunDir);
      col=mix(col,br,mk*uWall);col*=1.0-((jt*(1.0-mk)*bn>0.0?0.05*jt*(1.0-mk)*bn*smoothstep(0.35,0.62,noise(w*0.8+9.0)):0.0)+0.22*lip)*uWall;}
    }
  if(vSoft>-3.5&&vSoft<-3.28&&N.y<-0.7&&uWall>0.0){ /* v68 under a roof (code of roofOf): logs, the reeds laid across them, soft dark where the two meet */
      float an=floor(-vSoft*256.0-846.0+0.5)*0.0785398;vec2 ax=vec2(cos(an),-sin(an)),pq=vec2(dot(vW.xz,ax),dot(vW.xz,vec2(-ax.y,ax.x)));
      float pw=length(fwidth(pq)),nr=1.0-smoothstep(0.006,0.024,pw),id=floor(pq.y/0.70),rn=fract(sin(id*17.3)*437.5),R=0.078+0.016*rn,f=(fract(pq.y/0.70)-0.5)*0.70+0.02*(noise(vec2(pq.x*0.9,id*3.7))-0.5),on=1.0-smoothstep(R-0.004-pw,R+0.004+pw,abs(f));
      float rd=noise(vec2(pq.y*2.4,pq.x*46.0)),st=sin(pq.x*138.0+2.0*rd),tie=(1.0-smoothstep(0.012,0.02+pw,abs(fract(pq.y/0.35)-0.5)*0.35))*nr;
      vec3 reed=col*mix(vec3(0.90,0.76,0.52),vec3(1.02,0.90,0.66),0.5+0.35*(rd-0.5)*(0.4+0.6*nr)+0.35*st*nr)*(1.0-0.24*tie);reed*=mix(0.68,1.0,smoothstep(R*0.9,R+0.14,abs(f)));
      vec3 lg=vec3(0.56,0.40,0.26)*(0.86+0.28*rn)*(1.0+nr*0.34*(noise(vec2(pq.x*1.7,pq.y*62.0+id*9.0))-0.5))*mix(0.60,1.0,sqrt(max(0.0,1.0-f*f/(R*R))));
      float e=clamp(f/R,-1.0,1.0)*on*0.85;N=normalize(N+vec3(-ax.y,0.0,ax.x)*e);ndl=dot(N,uSunDir);col=mix(col,mix(reed,lg,on),uWall);}
#elif defined(REAL)&&!defined(LEAF)
  if(uDet>0.5){ // plaster, mud brick, wood and rock are never one flat colour
    vec3 an=abs(N);vec2 q=an.y>0.6?vW.xz:(an.x>an.z?vW.zy:vW.xy);float k1=noise(q*1.7+3.0),k2=noise(q*vec2(9.0,11.0)),k3=noise(q*vec2(31.0,27.0));float nr=1.0-smoothstep(0.006,0.05,length(fwidth(q)));
    col*=(0.80+0.36*k1)*(0.93+0.16*k2)*(1.0+0.16*(k3-0.5)*nr);
    vec2 e2=vec2(noise(q*vec2(9.0,11.0)+vec2(0.3,0.0))-k2,noise(q*vec2(9.0,11.0)+vec2(0.0,0.3))-k2)*0.42*nr;N=normalize(N-(an.y>0.6?vec3(e2.x,0.0,e2.y):(an.x>an.z?vec3(0.0,e2.y,e2.x):vec3(e2.x,e2.y,0.0))));ndl=dot(N,uSunDir);
  }
#endif
  float tn=ndl;
#ifdef LEAF
  if(leaf)tn=ndl+(lfS-0.5)*0.75;
#endif
  float lit=(0.70*smoothstep(-0.03,0.09,tn)+0.30*smoothstep(0.34,0.62,tn))*sh;
#endif
#ifdef PAINT
  lit=lit;
#ifdef TERRAIN
  lit=(0.60*smoothstep(-0.04,0.18,dot(N,uSunDir))+0.40*smoothstep(0.12,0.72,dot(N,uSunDir)))*sh;
  if(uGfxA.w>0.0){float nd=dot(N,uSunDir);lit=mix(lit,(0.60*smoothstep(-0.04,0.18,nd)+0.40*smoothstep(0.04,0.38,nd))*sh,uGfxA.w);} // v61 open ground takes a low sun whole, not in patches
  if(sd>0.0){ // v72 sand: the light turns long and softly from warm to cool, at every hour, measured from the level ground
    float y=uSunDir.y,nd=dot(N,uSunDir),L0=0.60*smoothstep(-0.04,0.18,y)+0.40*smoothstep(0.04,0.38,y),q=nd-y,t1=clamp(q/0.34,0.0,1.0),t2=clamp(-q/(0.30+0.42*y),0.0,1.0);
    t1=mix(t1,t1*t1*(3.0-2.0*t1),0.5);t2=mix(t2,t2*t2*(3.0-2.0*t2),0.5);
    lit=mix(lit,(q>0.0?mix(L0,1.10,t1):L0*(1.0-t2))*sh,sd);}
#endif
#elif defined(REAL)
#ifdef TERRAIN
  lit=clamp((dot(N,uSunDir)+0.04)/1.04,0.0,1.0)*sh;
#else
  lit=clamp((tn+0.06)/1.06,0.0,1.0)*sh;
#endif
#endif

  float rim=pow(1.0-max(dot(N,V),0.0),4.0);
#ifdef LEAF
  if(leaf)col*=mix(0.76,1.226,lfS);
  if(vLeaf.z>2.5&&vLeaf.z<4.5){
    col*=mix(.73,1.09,lfS); lit*=.69;
  }
#ifdef PAINT
  if(leaf&&vLeaf.z<1.5){float hv=noise(vW.xz*0.11+19.0),hs=noise(vW.xz*0.9+vW.y*0.7);float gl=dot(col,vec3(0.34)); // each tree its own green: olive-silver, warm oak, deep shade
    col=mix(col,mix(vec3(0.40,0.52,0.30),vec3(0.58,0.60,0.26),hv)*(0.35+1.25*gl),0.55);col*=mix(vec3(0.86,0.95,1.02),vec3(1.10,1.05,0.86),smoothstep(0.45,0.58,hs));}
#elif defined(REAL)
  if(leaf&&vLeaf.z<1.5)col=mix(col,vec3(0.50,0.49,0.30)*(0.45+0.9*dot(col,vec3(0.34))),0.48)*0.86; // olive and dust, not lime
#endif
#endif
#ifdef PAINT
  col=mix(col,pow(col,vec3(1.30)),0.8);
  vec3 aS=amb*shadeT(col,lit)*mix(1.10,0.92,lit);
  float wv=0.0;
  if(uGfxA.x>0.0){ // v61 shade is the thing's own colour in a lighter, cool light (lilac on cream, rose-violet on sand, blue-green on grass), not grey
    float al=dot(amb,vec3(0.30,0.59,0.11));
    wv=smoothstep(0.30,0.75,(col.r-col.b)/max(col.r,0.05))*(1.0-smoothstep(0.25,0.55,dot(col,vec3(0.30,0.59,0.11)))); // (dark warm things, wood, leather, fired clay, stay warm in the shade: no plum)
    vec3 cool=mix(vec3(1.0),amb/max(al,0.02),0.7)*mix(vec3(1.0),mix(vec3(0.97,0.95,1.11),vec3(1.03,0.96,1.0),wv),uGfxC.y*(1.0-uGfxB.z));
    aS=mix(aS,al*cool*mix(uGfxC.x,0.92,lit),uGfxA.x);}
#ifdef TERRAIN
  if(sd>0.0){float al2=dot(amb,vec3(0.30,0.59,0.11));aS=mix(aS,al2*vec3(1.07,0.95,1.22)*mix(uGfxC.x,0.92,lit),0.55*sd*(1.0-lit)*uGfxD.w);} // (rose-violet, never brown or grey)
#endif
  vec3 c=col*(aS+uSunCol*1.24*lit);
#ifdef TERRAIN
  if(sd>0.01&&uSandK.y>0.5){ // v72 a few grains flash at a low sun: each lies still in its own cell and has its own facet, so it is seen only from where the sun strikes the eye
    float ps=max(fwidth(vW.x),fwidth(vW.z)),nk=(1.0-smoothstep(0.004,0.012,ps))*(1.0-smoothstep(0.30,0.75,uSunDir.y))*sh*sd;
    if(nk>0.01){vec2 q=vW.xz/0.045,ci=floor(q);vec4 h=texelFetch(uNoise,ivec2(mod(ci,256.0)),0);if(h.w>0.80){vec2 v=q-ci-0.25-0.5*h.xy;vec3 fn=normalize(vec3((h.x-0.5)*1.5,0.62,(h.z-0.5)*1.5));
      c+=uSunCol*vec3(1.0,0.90,0.66)*(1.3*nk*smoothstep(0.985,0.998,dot(fn,normalize(uSunDir+V)))*(1.0-smoothstep(0.05,0.12+ps/0.045,length(v))));}}}
#endif
  if(uGfxE.x>0.0&&uShK.x>1.5){float fe=sh0*(1.0-sh0)*4.0;c+=col*uSunCol*vec3(1.0,0.46,0.16)*(fe*fe*0.26*uGfxE.x*smoothstep(0.30,0.62,dot(col,vec3(0.34)))*max(ndl,0.0));} // v64 where sun meets shade on pale ground, the edge of the shadow glows warm for a finger's width (the painted look)
  c+=col*uSunCol*smoothstep(0.35,0.62,rim)*0.30*(0.25+0.75*lit)+uSkyAmb*vec3(0.020,0.024,0.040)*(1.0-lit);
  if(uGfxA.x>0.0)c+=uSkyAmb*vec3(0.035,0.05,0.15)*((1.0-lit)*(1.0-0.8*wv)*uGfxA.x*uGfxC.z*(1.0-uGfxB.z)*(0.35+0.65*min(dot(col,vec3(0.5)),1.0))); // (and a veil of the sky lies in it, less on dark things)
#elif defined(REAL)
  col=mix(vec3(dot(col,vec3(0.30,0.59,0.11))),pow(col,vec3(1.40)),0.86);
  vec3 c=col*(amb*mix(vec3(0.86,0.94,1.10),vec3(0.80),lit)+uSunCol*1.66*lit);
  c+=col*uSunCol*rim*0.18*sh+uSkyAmb*vec3(0.014,0.017,0.024);
#else
  vec3 c=col*(amb*mix(vec3(0.93,1.02,1.20),vec3(1.0),lit)+uSunCol*lit);
  c+=col*uSunCol*rim*0.28*(0.35+0.65*lit)+uSkyAmb*vec3(0.030,0.036,0.052)*(1.0-lit);
#endif
 // (a little sky in every shade: dark wool in the shade is deep blue-brown, never a black hole)
#ifdef LEAF
  if(leaf){
    float bk=pow(max(dot(-V,uSunDir),0.0),3.0);
    c+=col*vec3(1.1,1.2,0.45)*uSunCol*bk*(0.25+0.6*lfS);
    float fold=smoothstep(.582,.748,lfS);
    float reach=1.-smoothstep(6.,29.,length(vW-uCamPos));
    // A thin strip of sky on the folded side, sunlight on the pale back.
    c+=reach*fold*(uSkyAmb*vec3(.037,.057,.042)+uSunCol*vec3(.17,.158,.061)*
        (.55*sh*lit+.375*bk+.135*rim));
  }
#endif
#endif
#ifdef CONTACT
#ifdef PAINT
  c*=1.0-0.20*max(contact(uFootL),contact(uFootR))*smoothstep(0.35,0.85,N.y);
#else
  c*=1.0-0.38*max(contact(uFootL),contact(uFootR))*smoothstep(0.35,0.85,N.y);
#endif
#endif
#ifdef SKIN
  if(uPtN>0){if(uFl.x>0.5)c=fireOn(c,col,vW,N,V,1,lit);else c+=ptS(c,col*ptL(vW,N,0.62)*1.05,1.0);}
#elif defined(LEAF)
  if(uPtN>0){if(uFl.x>0.5)c=fireOn(c,col,vW,N,V,leaf?2:0,lit);else c+=ptS(c,col*ptL(vW,N,leaf?0.35:0.72),0.25);}
#else
#ifdef TERRAIN
  c=moonC(c);
#endif
#if defined(CONTACT)&&!defined(TERRAIN)
  if(uFl.x>0.5)for(int i=0;i<2;i++){if(uBed[i].w<=0.0)break;vec3 q=vW-uBed[i].xyz;float rr=length(q.xz)/uBed[i].w;if(rr>1.9||q.y<-0.35||q.y>0.75)continue;
    /* v70 the bed of the fire: what lies in its heart is charcoal that glows in slow patches, brighter in the cracks; log ends and the feet of the sticks smoulder */
    bool coal=vC.r>0.45&&vC.b<vC.r*0.20&&vC.g<vC.r*0.42;
    float n0=noise(vW.xz*17.0+vec2(vW.y*13.0,uFl.w*0.10)),n1=noise(vW.zx*43.0+vW.y*31.0),br=0.5+0.5*sin(uFl.w*0.75+n0*11.0+float(i)*2.0);
    float heat=(1.0-smoothstep(0.55,coal?1.9:1.45,rr+0.5*(n0-0.5)))*(1.0-smoothstep(0.02,0.34,q.y+0.18*(n0-0.5))),g=heat*smoothstep(0.30,0.72,n0*0.62+n1*0.26+br*0.26);
    if(coal){c*=0.10;g=heat*smoothstep(0.36,0.80,n0*0.35+n1*0.50+br*0.22);}
    c=mix(c,c*0.45,heat*0.75)+mix(vec3(0.62,0.05,0.008),vec3(1.55,0.38,0.055),g*g)*(g*(1.0-0.35*uFl.y));}
#endif
#ifdef TERRAIN
#define FKIND 4
#else
#define FKIND 0
#endif
  if(uPtN>0){if(uFl.x>0.5)c=fireOn(c,col,vW,N,V,FKIND,lit);else c+=ptS(c,col*ptL(vW,N,0.72),0.25);}
#ifndef TERRAIN
  if(uGlo>0.0&&vC.r>0.70&&vC.b<vC.r*0.335){ // v66 gold and polished brass (known by their colour) shine: one clean highlight of the sun, a band of the sky, the lamps in it
    float au=uGlo*smoothstep(0.335,0.30,vC.b/vC.r)*smoothstep(0.742,0.757,vC.g/vC.r)*smoothstep(0.85,0.825,vC.g/vC.r) /* (ochre dye lies just below; woven patterns are kept out where they are made: GB._emit) */;vec3 R2=reflect(-V,N);
    float sl=dot(uSkyAmb,vec3(0.3,0.5,0.2));c+=au*(uSunCol*vec3(1.0,0.90,0.62)*(smoothstep(0.90,0.945,max(dot(N,normalize(uSunDir+V)),0.0))*0.85*sh)+vec3(0.95,0.62,0.16)*(sl*(0.20*(1.0-lit)+0.42*smoothstep(0.10,0.22,R2.y)*smoothstep(0.50,0.38,R2.y))));
    if(uPtN>0){vec3 pl=uFl.x>0.5?fireL(vW,R2,V,3)*0.75:ptL(vW,R2,1.0);c+=au*pl*pl*vec3(1.5,1.3,1.0);}}
#endif
#endif
#if defined(SKIN) && !defined(TEX)
  if(vCoat.w>4.5&&vCoat.w<6.5){
    float fringe=smoothstep(.18,.943,vCoat.y)*smoothstep(.37,.85,dot(-V,uSunDir));
    c+=fringe*sh*uSunCol*(.149+.402*col);
  }
  if((uPelt.x==2.||uPelt.x==4.)&&vCoat.w>7.5&&vCoat.w<14.){
    float wet=1.-smoothstep(.094,.463,vW.y-uSurface);
    vec3 ref=reflect(-V,N);
    float beads=noise(vCoat.zy*103.31);
    c*=1.-wet*.281;
    c+=wet*(.31+.69*beads)*(pow(max(.0,dot(ref,uSunDir)),69.)*.791*uSunCol*sh+
       uSkyAmb*(.044+.174*pow(1.-clamp(dot(N,V),0.,1.),4.)));
  }
  if(vCoat.w>6.5&&vCoat.w<7.5){
    vec3 envRef=reflect(-V,N);
    float glass=smoothstep(.0,.9,envRef.y)*.13+.052*pow(1.0-max(dot(N,V),0.0),2.0);
    c+=uSkyAmb*glass+uSunCol*pow(max(dot(envRef,uSunDir),0.0),44.0)*.13*sh;
    c+=vec3(.045,.023,.009)*smoothstep(.16,.94,-envRef.y);
    vec3 cl=normalize(V+vec3(0.0,0.62,0.0)+0.30*cross(vec3(0.0,1.0,0.0),V));c=mix(c,vec3(0.95,0.96,1.0),0.9*smoothstep(0.955,0.975,dot(N,cl))); // w1 the sky as a small bright point: the eye is alive from any side
  }
#endif
#if defined(TERRAIN)&&defined(PAINT)
  if(sd>0.5)oa=min(oa,0.95); // v72 (js/post.js: no ink on the soft crest of a dune)
#endif
  c=c*uTint+uEmis;
#ifndef LEAF
  c+=vec3(1.0,0.74,0.32)*gnE*1.3;
#endif
  #if defined(SKIN)&&defined(PAINT)
  if(faceK>0.5)oa=min(oa,0.9922); // v67 skin is marked for the contact shade of js/post.js
#endif
  o=vec4(tone(fog(c,vW)),oa);
#ifndef LEAF
  if(uBlade>0.5)o.a=0.90;
#ifdef TEX
  if(vLoose>.5)o.a=.83;
#endif
#endif
#if defined(PAINT) && defined(SKIN) && !defined(TEX)
  // Use the same ink exclusion as soft grass. A one-pixel outline would
  // otherwise turn every individual hair into a dark wire.
  if(vCoat.w>.45&&vCoat.w<6.5) o.a=min(oa,vCoat.w>4.5?.824:.894);
#endif
#if defined(PAINT)&&defined(LEAF)
  if(leaf)o.a=(uA2C>.5?oa:min(oa,vLeaf.z>2.5?.89:.97)); // (js/post.js draws a paler line round leaves, and none round blades of grass)
#endif
}`;
const FS_OUT = `in vec3 vN;in vec3 vC;in vec3 vW;in vec4 vS;in float vSoft;uniform vec3 uLineCol;out vec4 o;` + FS_COMMON + `void main(){vec3 lc=mix(uLineCol,vC*0.3,0.5);
  lc=mix(lc,pow(min(vC,vec3(1.1)),vec3(1.38))*vec3(0.55,0.4,0.36),smoothstep(0.6,1.0,vSoft)*0.7); // v17.0 외곽선: a skin line is a darker skin tone, not a brown stroke
  o=vec4(tone(fog(lc,vW)),1.0);}`;
const FS_DEPTH = `out vec4 o;
#ifdef LEAF
in vec3 vLeaf;uniform sampler2D uLeaf;
void main(){if(vLeaf.z>.5&&texture(uLeaf,vLeaf.xy).a<(vLeaf.z>4.5?.315:vLeaf.z>3.5?.198:vLeaf.z>2.5?.304:.405))discard;o=vec4(1.0);}
#else
void main(){o=vec4(1.0);}
#endif`;
/* v70 the fire's own shadow map: red = something stands there, green = how near (times red). What lies flat on the ground round the fire throws nothing (uFloor); a triangle torn across the seam is left out */
const FS_PANO = `in vec3 vPa;out vec4 o;uniform vec4 uPano,uPano2;uniform float uFloor;
void main(){if(vPa.y<uFloor)discard;float h=length(vPa.xz),a=atan(vPa.z,vPa.x)-uPano.w-(gl_FragCoord.x*${(2 / 512).toFixed(8)}-1.0)*3.14159265;a=abs(mod(a+3.14159265,6.2831853)-3.14159265);if(a>0.6||h<uPano2.x)discard;o=vec4(1.0,uPano2.x/h,0.0,1.0);}`;
const VS_FULL = `out vec2 v;void main(){vec2 p=vec2(gl_VertexID==1?3.0:-1.0,gl_VertexID==2?3.0:-1.0);v=p*0.5+0.5;gl_Position=vec4(p,0.0,1.0);}`;
/* first wide across, then down; the finished map holds both the clear shape (red, green) and the soft one (blue, alpha) */
const FS_PBH = `in vec2 v;out vec4 o;uniform sampler2D uA;void main(){vec2 s=texture(uA,v).rg*0.0945;const float w[5]=float[5](0.1740,0.1380,0.0850,0.0400,0.0158);for(int i=0;i<5;i++){float d=(float(i)*2.0+1.5)/512.0;s+=(texture(uA,v+vec2(d,0.0)).rg+texture(uA,v-vec2(d,0.0)).rg)*w[i];}o=vec4(s,0.0,1.0);}`;
const FS_PBV = `in vec2 v;out vec4 o;uniform sampler2D uA,uB;void main(){const float k=1.0/128.0;vec2 s=texture(uB,v).rg*0.24+(texture(uB,v+vec2(0.0,1.5*k)).rg+texture(uB,v-vec2(0.0,1.5*k)).rg)*0.28+(texture(uB,v+vec2(0.0,3.5*k)).rg+texture(uB,v-vec2(0.0,3.5*k)).rg)*0.10;
vec2 c=vec2(0.55/512.0,0.55*k),q=(texture(uA,v+c).rg+texture(uA,v-c).rg+texture(uA,v+vec2(c.x,-c.y)).rg+texture(uA,v+vec2(-c.x,c.y)).rg)*0.25;o=vec4(q,s);}`;
/* v29 grass: the foot of every blade has exactly the ground's colour and light, so a meadow reads as one soft carpet with sunlit tips
   (it used to be dark tufts standing on a pale floor). Farther tufts are wider so the field stays closed, and bands of wind run through. */
const VS_GRASS = `
uniform highp sampler2D uNoise;
layout(location=0) in vec3 aPos;layout(location=1) in vec3 aBlade;layout(location=2) in vec4 aRoot;layout(location=4) in vec4 iA;
uniform mat4 uVP,uShadowVP;uniform vec2 uCenter;uniform float uPatch,uTime,uGrassH;uniform vec4 uMap;uniform vec3 uCamPos;
uniform sampler2D uHeight,uColTex,uPress;uniform vec4 uField;
uniform float uCloudSh,uCloudLo;
uniform vec4 uGfxB; // v62 w = G.GFX.grass
uniform vec2 uTuft; // v68 clump, gust
uniform vec4 uSand; // v72 z = borders and dry tufts (G.GFX.edge)
out float vSun;
out vec3 vC;out vec3 vW;out vec4 vS;out float vY;out vec2 vBrush;
` + WIND_BAND + `
void main(){
  vec2 base=iA.xy+uPatch*floor((uCenter-iA.xy)/uPatch+0.5);
  if(uTuft.x>0.0){ // v68 blades gather round a tuft of their own (fixed in the field)
    vec2 cc=floor(base/.84);vec4 hr=texelFetch(uNoise,ivec2(mod(cc,256.0)),0);vec2 to=(cc+.22+.56*hr.xy)*.84-base;float tl=length(to);
    base+=to*(.62*uTuft.x*step(.22,hr.z)*smoothstep(.06,.30,tl));
  }
  vec2 uv=(base-uMap.xy)/uMap.z;
  vec4 ct=texture(uColTex,uv);float dens=ct.a;float h=texture(uHeight,uv).r,straw0=0.0;
  if(uSand.z>0.0){ // v72 at the edge of a meadow the blades gather on the same tongues and islands that the ground is painted with; open sand is bare but for a group of straw tufts here and there
    float nb=wbN(base*2.1),dm=4.0*dens*(1.0-dens),tn=(wbN(base*0.83+3.0)-0.5)*0.50+(nb-0.5)*0.50;
    dens=mix(dens,smoothstep(0.24,0.80,dens+tn*dm),uSand.z*smoothstep(0.05,0.45,dm));
    float dry=smoothstep(0.17,0.28,ct.r-ct.b)*(1.0-smoothstep(0.84,0.95,ct.g/max(ct.r,0.05)))*(1.0-smoothstep(0.30,0.60,ct.a));
    float gr=smoothstep(0.69,0.80,wbN(base*0.55+61.0)*0.72+nb*0.28)*smoothstep(0.04,0.07,ct.a);
    straw0=dry*uSand.z;dens=mix(dens,mix(dens*0.10,0.42,gr),straw0);straw0*=gr;
  }
  float dl=length(base-uCenter);
  float fade=1.0-smoothstep(uPatch*0.30,uPatch*0.49,dl);
  float patchy=0.62+0.62*wbN(base*0.21+11.0);
  float sc=step(iA.z,dens*1.12)*fade*(0.55+0.5*iA.w)*min(1.0,dens*1.5)*patchy*uGrassH;
  float eye=length(vec3(base.x,h+0.3,base.y)-uCamPos);
  float nearK=1.0-smoothstep(2.6,8.5,eye);
  float spike=1.-step(.5,aRoot.z);
  float fine=max(spike,step(uPatch,16.0));
  if(spike>.5){
    float flower=smoothstep(.364,.652,wbN(base*.287+19.));
    sc*=mix(.72,1.26,flower)*smoothstep(.022,.39,flower);
  }
  float cb=uTuft.x*step(uPatch,12.0)*(1.0-spike); // (the fine blades, v68, may stand nearer: the foot of the picture was bare lawn)
  sc*=mix(0.12+.14*cb,1.0,smoothstep(0.8-.25*cb,mix(3.0,4.6,spike)-1.1*cb,eye)); // v66 right before the lens the blades stay low, seed heads more so (big pale seeds there looked cut from paper)
  if(sc<.008){gl_Position=vec4(2.0,2.0,2.0,1.0);return;}
  float ang=iA.z*61.0+iA.w*13.0,c=cos(ang),s=sin(ang);
  float wd=(.85+.4*sc)*(1.0+dl*mix(.075,.021,fine));
  float y01=aPos.y;
  // Recover sub-centimetre offsets from snorm8. A shortened blade
  // near the lens also bends less, leaving its foot in the same place.
  vec2 mid=mix(aPos.xz,aRoot.xy,(1.0-smoothstep(0.0,.4,sc))*.87);
  vec2 off=mid+aBlade.xz*(1.0-mix(.63,.40,uTuft.x)*nearK*(1.0-fine))/32.0;
  vec3 p=vec3((off.x*c-off.y*s)*wd,y01*sc,(off.x*s+off.y*c)*wd);
  vBrush=vec2(aBlade.y,nearK);
  float t=uBreeze.z,flow=dot(base,uBreeze.xy);
  float wv=sin(t*1.9-flow*.411)*.58+sin(t*3.1-flow*.866+aPos.x*.873)*.284;
  float band=windBand(base,uTime);
  vSun=cloudLight(base,uCloudSh,uCloudLo);
  vec2 bend=uBreeze.xy*(.12+wv*.17+band*(.62+.34*uTuft.y))*min(2.36,uBreeze.w)*y01*y01*sc;
  vec2 uvStep=(base-uField.xy)*uField.z;
  vec2 press=vec2(0.);float sink=0.;
  if(uField.w>.5&&min(uvStep.x,uvStep.y)>.0&&max(uvStep.x,uvStep.y)<1.){
    vec3 tile=texture(uPress,uvStep).rgb;
    float envelope=1.-smoothstep(.42,.495,max(abs(uvStep.x-.5),abs(uvStep.y-.5)));
    press=(tile.xy*255.-128.)/126.*envelope;
    sink=tile.z*envelope;
  }
  bend=bend*(1.-.75*sink)+press*(.63+.35*y01)*sc*y01;
  float drop=sink*(.3+.385*y01);
  float height=max(p.y*(1.-drop)-length(bend)*.27*y01,.055*p.y);
  vec3 w=vec3(base.x+p.x+bend.x,h+height-.019,base.y+p.z+bend.y);
  vec3 gc=ct.rgb;
  // Soft gaps between tufts and a cooler brush stroke at the root.
  gc*=mix(vec3(.845,.87,.929),vec3(1.046,1.022,1.),smoothstep(.02,.773,y01));
  vec3 tip=gc*vec3(1.14,1.17,0.86)+vec3(0.05,0.055,0.005)+vec3(0.075,0.085,0.02)*band*(1.5+1.9*uTuft.y)+vec3(0.05,0.035,0.0)*(iA.w-0.5);
  vC=mix(gc*0.99+vec3(0.075,0.085,0.02)*band,tip,smoothstep(0.05,1.0,y01));
  vC*=1.-.138*sink+.033*(iA.w-.5);
  if(uGfxB.w>0.0){ // v62 a carpet, not blades on a floor: the root has the colour the ground is painted with under it (its broad patches too), the tip is lighter and warmer, and the wind's light band runs over both
    float n1g=wbN(base*0.35),brg=wbN(base*0.13+7.0);vec3 g0=ct.rgb*(0.955+0.11*n1g);
    float grn=clamp((g0.g-max(g0.r*0.94,g0.b))*7.0,0.0,1.0);
    g0=mix(g0,g0*mix(vec3(0.86,0.96,0.92),vec3(1.16,1.09,0.84),smoothstep(0.35,0.65,brg)),0.75*grn);
    vec3 t2=g0*vec3(1.17,1.15,0.90)+vec3(0.045,0.05,0.0)+mix(vec3(0.15,0.17,0.04),vec3(0.27,0.28,0.17),uTuft.y)*band+vec3(0.05,0.035,0.0)*(iA.w-0.5);
    t2=mix(t2,vec3(0.47,0.385,0.155)*(0.84+0.30*iA.w),max(straw0*0.92,0.80*uSand.z*(1.0-grn)));g0=mix(g0,g0*vec3(0.86,0.83,0.72),straw0);
    vec3 v2=mix(g0+mix(vec3(0.075,0.085,0.02),vec3(0.155,0.165,0.105),uTuft.y)*band*grn,t2,smoothstep(0.18,1.0,y01))*(1.-.138*sink);
    vC=mix(vC,v2,uGfxB.w);
  }
  if(spike>.5){
    // A few pale seeds at the top of a darker stem.
    vec3 straw=gc*vec3(1.185,1.041,.86)+vec3(.217,.118,.047);
    vC=mix(vC*.88,straw,aRoot.w*mix(.45,1.,smoothstep(2.5,6.,eye)));
  }
  vY=y01;vW=w;vS=uShadowVP*vec4(w.x,h+0.05,w.z,1.0);
  gl_Position=uVP*vec4(w,1.0);
}`;
const FS_GRASS = `in float vSun;in vec3 vC;in vec3 vW;in vec4 vS;in float vY;in vec2 vBrush;out vec4 o;` + FS_COMMON + `
void main(){
  float sh=shadowF(vS)*vSun;
  float lit=(0.72*smoothstep(-0.06,0.24,uSunDir.y)+0.28*smoothstep(0.3,0.85,uSunDir.y))*sh;
#ifdef PAINT
  vec3 gv=pow(vC,vec3(1.26));lit=smoothstep(-0.04,0.30,uSunDir.y)*sh;
  vec3 c=gv*(uSkyAmb*mix(vec3(0.82,0.96,1.16),vec3(0.95),lit)+uSunCol*1.22*lit)*(0.86+0.10*smoothstep(0.30,0.36,vY)+0.26*smoothstep(0.62,0.72,vY));
#elif defined(REAL)
  vec3 gv=mix(vC,vec3(0.66,0.54,0.33)*(0.55+0.75*dot(vC,vec3(0.34))),0.30+0.38*vY);gv=pow(gv,vec3(1.40));lit=clamp(uSunDir.y*0.75+0.18,0.0,1.0)*sh;
  vec3 c=gv*(uSkyAmb*mix(vec3(0.86,0.94,1.10),vec3(0.80),lit)+uSunCol*1.66*lit)*mix(0.90,1.16,vY);
#else
  vec3 c=vC*(uSkyAmb*mix(vec3(0.93,1.02,1.20),vec3(1.0),lit)+uSunCol*lit);
#endif
  // A fold and a hairline midrib. Fade to the single painted tone
  // as the leaf narrows to a pixel to avoid sparkling distant fields.
  float span=min(1.,fwidth(vBrush.x));
  float fil=clamp(vBrush.y,0.,1.)*(1.0-smoothstep(.18,.92,span));
  float rib=1.0-smoothstep(.014,.119+span*.45,abs(vBrush.x));
  c*=1.0+fil*(.079*sign(vBrush.x)+.085*rib+.026*sin(vBrush.x*21.0+vY*2.0));
  if(uGfxB.w>0.0){ // v62 the root is lit exactly as the open ground under it (js: the v61 shade), so blade and ground are one surface; the tip is lighter, warmer in the sun, and glints
    vec3 gcol=mix(vC,pow(vC,vec3(1.30)),0.8);float nd=uSunDir.y,tl=(0.60*smoothstep(-0.04,0.18,nd)+0.40*smoothstep(0.04,0.38,nd))*sh;
    float al=dot(uSkyAmb,vec3(0.30,0.59,0.11));vec3 cool=mix(vec3(1.0),uSkyAmb/max(al,0.02),0.7)*mix(vec3(1.0),vec3(0.97,0.95,1.11),uGfxC.y);
    vec3 aS=mix(uSkyAmb*vec3(0.86,0.91,1.13)*1.10,al*cool*uGfxC.x,uGfxA.x);aS=mix(aS,mix(uSkyAmb*0.92,al*cool*0.92,uGfxA.x),tl);
    float tip=smoothstep(0.22,1.0,vY);
    vec3 g2=gcol*(aS+uSunCol*1.24*tl)*(1.0+0.38*tip)+gcol*uSunCol*vec3(1.0,0.93,0.55)*(tl*(0.20*tip+0.30*smoothstep(0.80,1.0,vY)));
    c=mix(c,g2*(1.0+fil*(.079*sign(vBrush.x)+.085*rib+.026*sin(vBrush.x*21.0+vY*2.0))),uGfxB.w);
  }
  float bk=pow(max(dot(normalize(vW-uCamPos),uSunDir),0.0),4.0);
  c+=vC*vec3(1.1,1.15,0.4)*uSunCol*(0.05+0.55*bk)*vY*sh;
  c=moonC(c);
  if(uPtN>0){if(uFl.x>0.5)c=fireOn(c,vC,vW,vec3(0.0,1.0,0.0),vec3(0.0,1.0,0.0),4,lit);else c+=ptS(c,vC*ptL(vW,vec3(0.0,1.0,0.0),0.72),0.25);}
#ifdef PAINT
  o=vec4(tone(fog(c,vW)),.778);
#else
  o=vec4(tone(fog(c,vW)),1.0);
#endif
}`;
const VS_WATER = `layout(location=0) in vec3 aPos;uniform mat4 uVP,uStillM;uniform vec4 uStill;uniform float uLevel,uTime,uPool;out vec3 vW;out float vE; // (vE: how far from the rim of a still water, 0 … 1)
void main(){vec3 w=aPos;vE=1.0;if(uStill.x>0.0){w=(uStillM*vec4(aPos.x,0.0,aPos.z,1.0)).xyz;vE=aPos.y;}else w.y=(uPool>0.5?aPos.y:uLevel)+(sin(uTime*1.3+w.x*0.35)*0.03+cos(uTime*1.1+w.z*0.3)*0.03)*(uPool>0.5?0.2:1.0);vW=w;gl_Position=uVP*vec4(w,1.0);}`; /* v18.24 uPool: garden pools keep their own height per vertex */
/* v70 water. The surface is one tile of ripples (R.ripTex, made at the start: slope, height, a net of cells) laid three times, each turned and drifting its own way;
   its mip maps calm the far water by themselves. What lies mirrored on it is the scene itself (mirrorPass below), bent by the broad ripples; where there is no such
   picture (the lowest tier, water at another height) it is the sky alone. Colour by depth, a net of light on a shallow bed, the sun's road by the rule of sea glitter
   (Cox and Munk 1954: a patch flashes when its slope sends the sun to the eye), a lapping line of foam, rings of rain. */
const FS_WATER = `uniform float uMir;uniform float uRoad; // v63 the sun's road: 0 = as before, up to 1 under a low sun in hazy air (the model of the air)
uniform vec4 uPulses[7],uHull;
uniform int uPulseCount;
in vec3 vW;in float vE;out vec4 o;uniform sampler2D uHeight,uMirT,uRip;uniform vec4 uStill,uStillR;uniform vec4 uMap,uMirK,uFlow;uniform vec2 uMirS;uniform float uLevel,uTime,uPool;uniform vec3 uShallow,uDeep,uSkyTop,uSkyHor;uniform mat4 uShadowVP,uMirVP;
/* uMirK: x = how much of the mirrored picture is there, y = the level it was drawn for, z = how far ripples bend it, w = blur · uMirS = its picture's size in units of slope
   uFlow: xy = the stream (m/s), z = how ruffled, w = rain · uMap: xy = corner, z = size of the map of the bed, w = what its heights are counted from
   v61 what stands in a well, a basin, a bucket is the same water, seen from near: uStill: x = how much finer its ripples are (0: this is no such water), y = how deep it looks in the middle (m),
   z = how soon it is that deep, counted from the rim · uStillR: xy = where something has touched it, z = how long ago (s), w = how hard */
` + NOISE + FS_COMMON + `
const mat2 RA=mat2(0.80,0.60,-0.60,0.80),RB=mat2(0.28,0.96,-0.96,0.28);
void main(){
  vec2 p=vW.xz;
  bool still=uStill.x>0.0;vec2 pr=still?p*uStill.x:p;
  float depth=still?uStill.y*min(1.0,vE*uStill.z)+0.02:uPool>0.5?uPool:uLevel-uMap.w-texture(uHeight,(p-uMap.xy)/uMap.z).r; /* a pool: a fixed depth (uPool metres) over its tiled bed */
  float px=length(fwidth(pr))+1e-4,dg=fwidth(depth); // metres of water under one pixel
  vec2 fl=uFlow.xy*uTime;
  vec4 r1=texture(uRip,RA*(pr-fl)*0.062+uTime*vec2(0.006,0.010)),r2=texture(uRip,RB*(pr-fl*1.2)*0.147-uTime*vec2(0.014,0.011)),r3=texture(uRip,(pr-fl*1.5)*0.37+uTime*vec2(-0.027,0.021));
  if(depth<-0.03)discard;
  vec3 V=uCamPos-vW;float dist=length(V);V/=dist;
  float calm=noise(pr*0.047+vec2(uTime*0.013,-uTime*0.019)-fl*0.03),wv=uFlow.z*mix(0.30,1.25,smoothstep(0.22,0.78,calm)); // broad patches lie smooth, others are ruffled
  float kN=1.0-smoothstep(0.16,0.55,px);
  vec2 g=((r1.xy*2.0-1.0)*RA*0.17+(r2.xy*2.0-1.0)*RB*0.13)*wv,gs=(r3.xy*2.0-1.0)*0.16*wv;
  float hs=((r1.z-0.5)*0.12+(r2.z-0.5)*0.05)*wv;
  // Radial displacement at a foot, oar, breathing animal or float.
  float ripple=0.0;
  if(still&&uStillR.w>0.0){ // the rings that run out from where the bucket went in, and come back from the wall
    vec2 q=p-uStillR.xy;float d=length(q),t=uStillR.z,e=uStillR.w*exp(-t*0.75),w1=sin(d*46.0-t*17.0),w2=sin(d*31.0+t*12.0)*0.45*smoothstep(0.5,1.3,t);e*=smoothstep(0.0,0.05,t*0.62-d+0.05)*(1.0-0.55*smoothstep(0.1,0.6,d));
    g+=q/max(d,0.02)*(w1+w2)*e*0.20;hs+=w1*e*0.03;ripple+=(smoothstep(0.72,0.98,w1)*0.62+smoothstep(0.30,0.44,w2)*0.3)*e;
  }
  if(uPool<.5&&dist<38.){
    for(int j=0;j<7;j++){
      if(j>=uPulseCount)break;
      vec4 q=uPulses[j];
      vec2 r=p-q.xy;
      if(max(abs(r.x),abs(r.y))>3.8)continue;
      float d=length(r);
      float radial=d-.117-1.87*q.z+.216*q.z*q.z;
      float wave=radial+hs*.12;
      float size=q.w*smoothstep(.0,.112,q.z)*(1.-smoothstep(26.,38.,dist));
      float outer=1.-smoothstep(.012,.134,abs(wave));
      float inner=1.-smoothstep(.003,.096,abs(wave+.257));
      float crest=(outer+.422*inner)*size;
      g+=r/(.071+d)*(.123*crest-.1*size*(1.-smoothstep(.014,.096,abs(wave+.122))));
      ripple+=crest;
    }
  }
  if(uFlow.w>0.02&&dist<30.0){ // rings where the drops fall
    for(int i=0;i<2;i++){vec2 q=p*(i==0?1.9:2.7)+float(i)*7.3,c=floor(q),f=q-c-0.5;vec4 h=texelFetch(uNoise,ivec2(mod(c,256.0)),0);float t=fract(uTime*1.25+h.x),d=length(f-(h.yz-0.5)*0.5),w=d-t*0.34;
      float e=(1.0-smoothstep(0.0,0.05,abs(w)))*(1.0-t)*step(h.w,0.25+uFlow.w*0.75)*(1.0-smoothstep(16.0,30.0,dist));g+=(f-(h.yz-0.5)*0.5)/max(d,0.05)*e*0.16;ripple+=e*0.20;}
  }
  float sh=shadowF(uShadowVP*vec4(vW,1.0)),day=uGfxD.w;
  // ---- the mirror
  vec3 Ns=normalize(vec3(-g.x*0.6,1.0,-g.y*0.6));float cv=max(dot(Ns,V),0.0),F=min(0.07+0.93*pow(1.0-cv,2.7),0.90); // (a painter's mirror: more of it than the law gives, so that it can be read from a man's height)
  vec3 Rr=reflect(-V,Ns);Rr.y=abs(Rr.y);
  vec3 sky=mix(airCol(uSkyHor,uSunCol,uSunDir,Rr,day),uSkyTop,pow(clamp(Rr.y,0.0,1.0),0.55));sky+=uSunCol*pow(max(dot(Rr,uSunDir),0.0),20.0)*0.22;
  vec3 mir=tone(sky);
  float mk=uMirK.x*(1.0-smoothstep(0.10,0.30,abs(vW.y-uMirK.y)));
  if(mk>0.004){
    vec4 mc=uMirVP*vec4(p.x,uMirK.y,p.y,1.0);vec2 mu=mc.xy/mc.w*0.5+0.5,hv=V.xz/max(length(V.xz),0.02),tilt=(g+gs*0.12)*mix(1.0,0.42,smoothstep(10.0,55.0,dist));
    vec2 off=vec2(dot(tilt,vec2(-hv.y,hv.x))*(0.25+V.y),dot(tilt,hv))*uMirS*uMirK.z*min(1.0,dist*0.22);
    float bl=uMirK.w*(0.35+wv)*min(1.0,dist*0.10),lod=clamp(log2(bl*float(textureSize(uMirT,0).y)*0.85),0.0,3.0); // (long and soft from top to bottom, as a mirror on moving water is)
#ifdef LITE
    vec3 m=textureLod(uMirT,mu+off+vec2(0.0,bl*0.6),lod).rgb*0.5+textureLod(uMirT,mu+off*0.8-vec2(0.0,bl*0.6),lod).rgb*0.5;
#else
    lod=max(lod-0.7,0.0);vec3 m=textureLod(uMirT,mu+off,lod).rgb*0.40+textureLod(uMirT,mu+off*1.15+vec2(0.0,bl),lod).rgb*0.30+textureLod(uMirT,mu+off*0.85-vec2(0.0,bl),lod).rgb*0.30;
#endif
    { float lm=dot(m,vec3(0.30,0.55,0.15)),dw=smoothstep(0.25,0.6,dot(uSkyHor,vec3(0.333)))*0.60; m=mix(m,mix(mir,lm*vec3(0.40,0.98,1.30),0.7),dw); } // (by day the water keeps a clear blue of its own, also where it mirrors sand)
    mir=mix(mir,m,mk);
  }
  // A broken reflection of the adjacent vessel, in hull coordinates, where no mirrored picture serves; the cream along its waterline always.
  float shade=0.;
  if(uPool<.5&&dot(uHull.zw,uHull.zw)>.5){
    vec2 f=uHull.zw,ri=vec2(f.y,-f.x),r=p-uHull.xy;
    float dst=dot(r,r);
    if(dst<145.){
      vec2 b=vec2(dot(ri,r),dot(f,r));
      float waterline=length(b*vec2(1.39,.4));
      shade=1.-smoothstep(.823,1.32,waterline);
      float cream=1.-smoothstep(.02,.146,abs(waterline-1.06+hs*.583));
      ripple+=cream*.686;
      if(mk<0.5){
      vec3 ray=vec3(dot(ri,-V.xz),abs(V.y),dot(f,-V.xz));
      vec2 warp=vec2(dot(ri,g),dot(f,g));
      ray.xz+=warp*.354;
      ray.y=max(.03,ray.y-.465*dot(warp,-ray.xz));
      float along=clamp(-dot(b,ray.xz)/(.001+dot(ray.xz,ray.xz)),0.,12.);
      float y0=along*ray.y;
      vec2 shift=(b+along*ray.xz);
      float h=length(shift*vec2(1.1,.392));
      float board=(1.-smoothstep(.73,1.06,h))*(1.-smoothstep(.254,.62,y0+hs));
      float t0=(-.38-b.y)/(abs(ray.z)<.01?.01:ray.z);
      float edge=abs(b.x+ray.x*t0)+g.y*.39;
      float yi=abs(t0*ray.y-2.738);
      float sail=(1.-smoothstep(1.21,1.62,edge))*(1.-smoothstep(1.15,1.412,yi));
      float spar=(1.-smoothstep(.018,.116,edge))*(1.-smoothstep(1.897,2.35,abs(t0*ray.y-2.16)));
      float ragged=1.-smoothstep(6.,11.4,along);
      vec3 timber=vec3(.44,.245,.117)*(uSkyAmb+uSunCol*.426);
      vec3 linen=vec3(.98,.873,.729)*(uSkyAmb+uSunCol*.517);
      mir=mix(mir,tone(linen),ragged*sail*.72);
      mir=mix(mir,tone(timber),ragged*max(spar*.72,board*.893));
      F=max(F,ragged*(.426*board+.234*sail));
      }
    }
  }
  // ---- the body of the water: clear at the very edge, light turquoise over the shelf, a deeper blue in the channel
  float dp=max(depth,0.0),own=uPool>0.5&&!still?0.0:0.62; // (garden pools and rain puddles keep the colours they were given)
  float kd=1.0-exp(-dp*0.95);kd=kd*kd*(3.0-2.0*kd);
  vec3 wc=mix(mix(uShallow,vec3(0.30,0.82,0.76),own),mix(uDeep,vec3(0.09,0.38,0.66),own),kd)*(uSkyAmb*0.95+uSunCol*0.60*sh);
  float lowS=(1.0-smoothstep(0.10,0.42,uSunDir.y))*day;wc*=mix(vec3(1.0),vec3(0.86,0.66,0.72),lowS*own);F=min(F*(1.0+0.35*lowS),0.92); // (evening and morning: the water gives up its own blue to the sky's gold and rose)
  wc*=1.0+(hs*3.2+(calm-0.5)*0.10)*own; // the swell shows as broad soft bands of lighter and deeper colour
  wc+=vec3(0.03,0.16,0.13)*uSunCol*(clamp(hs*9.0+0.25,0.0,1.0)*own*sh*(1.0-cv)*0.55); // light shines through the crests
  float a0=uPool>0.5&&!still?mix(0.3,0.95,1.0-exp(-0.52*dp)):mix(0.14,0.96,smoothstep(0.0,1.15,dp));
  vec3 body=tone(fog(wc*(1.0-shade*0.337),vW));
  float a=1.0-(1.0-a0)*(1.0-F);vec3 c=(body*a0*(1.0-F)+mir*F)/max(a,1e-3);
  // the net of light the ripples throw on a shallow bed, by day
  float net=smoothstep(0.30,0.95,r3.a*0.62+r2.a*0.55)*kN*(1.0-smoothstep(0.12,1.5,dp))*smoothstep(0.02,0.20,dp)*sh*day*uGfxD.z*(1.0-F)*0.42*min(1.0,uSunCol.g);
  c=mix(c,vec3(0.86,1.0,0.90),net/max(a+net,0.05));a=a+net*(1.0-a);
  // ---- the road of the sun (or the moon): a patch flashes when its slope sends the light to the eye
  vec3 Hh=normalize(V+normalize(uSunDir*vec3(1.0,mix(0.42,1.0,day),1.0)));vec2 want=-Hh.xz/max(Hh.y,0.06),hq=V.xz/max(length(V.xz),0.02);
  float s2=(0.0035+0.0085*wv)*(1.0+1.3*uRoad),road=exp(-dot(want,want)/(2.0*s2)); // (from afar: one band of light, in streaks)
  float streak=smoothstep(0.40,0.66,r1.z*0.45+r2.z*0.55+0.10*road),far=1.0-smoothstep(0.05,0.30,px); // (far = 1 close by: there single facets flash)
  float gs1=length(g+gs*1.7-want),facet=smoothstep(0.060+0.05*uRoad,0.022,gs1)*smoothstep(0.02,0.30,wv);
  float gl=mix(road*(0.16+1.05*streak),facet*(0.55+0.60*road)+road*0.13,far)*mix(sh,1.0,0.3)*(0.72+0.28*day);
  vec3 sc=uSunCol/max(max(uSunCol.r,uSunCol.g),max(uSunCol.b,0.01));sc=mix(sc,vec3(1.0,0.97,0.84),day*mix(0.34,0.66,smoothstep(0.050,0.012,gs1+0.03*(1.0-road)))); // (white gold in the heart of a flash, deeper at its rim)
  gl=clamp(gl*min(1.0,dot(uSunCol,vec3(0.6))+0.25),0.0,0.96);c=mix(c,sc,gl);a=max(a,gl);
  if(uPtN>0&&uGfxE.z>0.0&&uMir>0.0){ // v66 fires and lamps lie on the water too: under each a long trembling streak of its own colour, broken by the ripples
    vec2 hr=-hq;float up=V.y/max(length(V.xz),0.05);
    for(int i=0;i<4;i++){if(i>=uPtN)break;vec3 d=uPt[i].xyz-vW;float al=dot(d.xz,hr);if(al<0.2||al>34.0||d.y<0.0)continue;
      float sd=(dot(d.xz,vec2(-hr.y,hr.x))+(g.x+gs.x)*(2.0+al*0.6)*kN+hs*al*0.5)/(0.16+al*0.035),tl=(up-d.y/al)/(0.10+up*0.55);
      if(abs(sd)>2.6)continue;float fs=exp(-sd*sd)*exp(-tl*tl)*(0.30+1.2*smoothstep(0.42,0.66,mix(r1.z*0.45+r2.z*0.55,r2.z*0.4+r3.z*0.6,far)))*(1.0-smoothstep(18.0,34.0,al))*uMir;c=c*(1.0-min(0.75,fs*0.8*min(1.0,uPtK[i].x)))+uPtK[i]*(fs*0.8);a=max(a,min(0.95,fs));}
  }
  // ---- a thin white line where the water meets the bank, lapping in and out, and one fainter lace line drifting farther out
  float lap=0.045+0.03*sin(uTime*1.3+calm*9.0+p.x*0.7);
  float fine=1.0-smoothstep(0.05,0.22,dg); // (where the whole lapping line is thinner than a pixel it is left out)
  float edge=(1.0-smoothstep(lap,lap+max(0.045,dg*1.6),dp))*fine;
  float rim=1.0-smoothstep(0.03,0.36+0.09*sin(uTime*0.8+r1.z*5.0),dp); // (farther out only the seams between the cells stay white: lace)
  float lace=smoothstep(0.98-0.62*rim,1.20-0.62*rim,r3.a*0.50+r2.a*0.62)*smoothstep(0.0,0.45,rim)*kN*fine*(0.55+0.45*step(uPool,0.5));
  float foam=max(edge,lace),contact=clamp(ripple*0.72,0.0,1.0),fk=max(foam*0.88,contact*0.78);
  c=mix(c,tone(fog(vec3(0.93,0.985,0.98)*(uSkyAmb+uSunCol*0.71*sh),vW)),fk);
  o=vec4(c,clamp(max(a,foam*0.9),0.0,0.985)*mix(smoothstep(-0.5,1.0,depth/max(dg,1e-3)),1.0,fine*step(uPool,0.5)+step(0.5,uPool)));
}`;
const VS_SKY = `layout(location=0) in vec3 aPos;out vec2 vP;void main(){vP=aPos.xy;gl_Position=vec4(aPos.xy,0.99999,1.0);}`;
const FS_SKY = `in vec2 vP;out vec4 o;uniform mat4 uInvVP;uniform vec3 uCamPos,uSunDir,uSunCol,uTop,uHor,uGround,uCloudCol;uniform float uTime,uNight,uCloud,uFlash;
uniform vec4 uGfxS; // v62 G.GFX for the sky: x = clouds and sun, y = air, z = how much of the sun or moon disc shows (0 while one hands over to the other), w = free
uniform vec4 uAtmL; // v63 a = the glow of haze round the sun (the model of the air; uAtmS, uAtmA come with airCol)
` + NOISE + AIRCOL + `
float h3(vec3 p){return fract(sin(dot(p,vec3(12.9898,78.233,37.719)))*43758.5453);}
float fbm3(vec2 p){float s=0.0,a=0.5;for(int i=0;i<3;i++){s+=a*noise(p);p=p*2.07+vec2(3.1,1.7);a*=0.5;}return s/0.875;}
/* v69 heaped clouds (GFX.skies). q = (angle round the sky, height over the rim). One slow noise says where a heap stands and how high it goes, lobes (|2n-1|: round
   tops, sharp creases) make its outline and its body; the same field a step toward the light tells which lobe is lit. */
float lobes(vec2 p){float a=abs(noise(p)*2.0-1.0),b=abs(noise(p*2.13+vec2(5.3,1.7))*2.0-1.0),c=abs(noise(p*4.7+vec2(2.1,8.3))*2.0-1.0);return a*0.60+b*0.28+c*0.12;}
float heap(vec2 q,vec3 k,float gap,vec2 wq,out float y,out float lb){ // k: heaps per radian, height, where the foot lies
  y=(q.y-k.z)/k.y;float m=noise(vec2(q.x*k.x,k.x*7.0+3.0))*0.70+noise(vec2(q.x*k.x*3.3,y*1.5+k.x*5.0))*0.30,top=smoothstep(0.49-0.12*uCloud,0.84,m)*gap;
  lb=lobes(q/k.y*vec2(2.7,2.9)+k.x+wq);return top-max(y,0.0)*0.95+(lb-0.50)*0.70*smoothstep(0.03,0.45,top)*mix(0.30,1.0,smoothstep(0.02,0.40,y));}
void heaps(inout vec3 c,vec2 q,vec3 k,vec2 ld,float sd,float low,float day,float far,float gap){
  if(q.y<k.z-k.y*0.08||q.y>k.z+k.y*1.35)return;
  vec2 wq=vec2(noise(q/k.y*1.5+3.0),noise(q/k.y*1.5+31.0))*0.45;float y,lb,d=heap(q,k,gap,wq,y,lb);float al=smoothstep(0.0,0.055+0.05*far,d)*smoothstep(-0.07,0.05,y);if(al<0.004)return;
  float l2=lobes((q+ld*k.y*0.075)/k.y*vec2(2.7,2.9)+k.x+wq),li=0.46+(lb-l2)*2.1+(min(y,0.9)-0.30)*0.28+(1.0-smoothstep(0.0,0.35,d))*0.16;
  li=0.50*smoothstep(0.22,0.46,li)+0.50*smoothstep(0.50,0.74,li); // two broad steps of the brush
  li=mix(li,0.40+0.60*li,1.0-smoothstep(0.12,0.40,q.y)); // (low over the rim the air takes the modelling out of them)
  vec3 sh=mix(uCloudCol*vec3(0.50,0.66,0.95),uHor,0.20)*mix(1.0,0.93,smoothstep(0.35,0.0,y)),lt=uCloudCol*1.02+uSunCol*vec3(0.12,0.08,0.03);
  sh=mix(sh,uTop*0.9+uSunCol*vec3(0.30,0.10,0.20),0.55*low);lt=mix(lt,uSunCol*vec3(1.05,0.98,0.80)+vec3(0.14,0.05,0.04),0.75*low); // a low sun: gold and rose on blue-violet
  sh*=mix(1.0,0.62,uNight);lt*=mix(1.0,0.85,uNight);
  vec3 cc=mix(sh,lt,li*(0.42+0.58*max(day,0.5)));
  float rim=(1.0-smoothstep(0.03,0.30,d))*(0.35+0.65*li);cc+=uSunCol*vec3(1.0,0.93,0.80)*rim*(0.16+0.75*pow(sd,5.0))*(0.25+0.75*day);
  cc=mix(cc,mix(uHor,uGround,0.35),far*0.38+0.45*(1.0-smoothstep(0.0,0.12,q.y)));
  c=mix(c,cc,al*mix(0.97,0.86,far)*mix(1.0,0.72,uNight));
}
void main(){
  vec4 a=uInvVP*vec4(vP,1.0,1.0);vec3 dir=normalize(a.xyz/a.w-uCamPos);float h=dir.y;
  vec3 L=uSunDir;float day=1.0-uNight;float sd=max(dot(dir,L),0.0);
  vec2 dxz=normalize(dir.xz+vec2(1e-4)),lxz=normalize(L.xz+vec2(1e-4));float side=dot(dxz,lxz)*0.5+0.5;
  float low=pow(1.0-clamp(L.y,0.0,1.0),5.0)*day;
  // gradient: horizon -> zenith, warmer and brighter on the sun side; a sunset band hugging the horizon
  float g=pow(smoothstep(-0.03,0.62,h),0.62);
  vec3 c=mix(uHor,uTop,g);
  if(uAtmS.a>0.5){ // v63 the model of the air: the rim takes the colours it has toward the light and away from it (a warm bright band under a low sun, rose opposite), fading upward; low opposite a set sun the blue shadow of the earth
    float cs=dot(dxz,lxz),s2=max(cs,0.0),a2=max(-cs,0.0),hb=exp(-max(h,0.0)*(3.2+2.0*L.y));s2*=s2;a2*=a2;
    c*=1.0+((uAtmS.rgb-1.0)*s2+(uAtmA.rgb-1.0)*a2)*hb;
    c=mix(c,c*vec3(0.62,0.70,0.90),a2*uAtmA.a*(1.0-smoothstep(0.03,0.22,h)));
  }else{
  c=mix(c,c*vec3(1.07,1.0,0.94)+vec3(0.035,0.025,0.01),side*(1.0-g)*0.55*day);
  c+=uSunCol*vec3(1.0,0.5,0.26)*low*pow(side,3.0)*exp(-max(h,0.0)*6.5)*0.6;
  c+=vec3(0.18,0.08,0.22)*low*pow(1.0-side,2.0)*exp(-max(h,0.0)*5.0)*0.35;}
  if(uGfxS.w>0.0&&low>0.02){ // v69 the bands of a low sun: gold at the rim, coral over it, rose, then the blue that is still up there
    float k=uGfxS.w*smoothstep(0.02,0.45,low),hh=max(h,0.0),sw=0.30+0.70*side*side,lv=dot(uHor,vec3(0.3,0.55,0.15));
    vec3 b=mix(vec3(1.34,0.84,0.36),vec3(1.24,0.56,0.40),smoothstep(0.02,0.15,hh));b=mix(b,vec3(0.86,0.46,0.66),smoothstep(0.12,0.30,hh));b=mix(b,vec3(0.30,0.40,0.86),smoothstep(0.26,0.60,hh));
    c=mix(c,b*lv,k*mix(0.45,0.80,sw)*(1.0-0.35*smoothstep(0.5,0.9,hh)));}
  if(h<0.0)c=mix(c,uGround,(1.0-smoothstep(-0.18,0.0,h)));
  // sun (disc + glare + wide glow) / moon (disc + halo)
  float sunT=0.0;
  if(uAtmS.a>0.5){float q=1.5776-1.52*sd;sunT=smoothstep(0.99925,0.99975,sd)*5.5+pow(sd,420.0)*1.5+uAtmL.a*(0.0138/(q*sqrt(q))+0.05*sd*sd*sd);} // v63 the sun in its haze: forward scattering (Henyey-Greenstein, g 0.76), wider and stronger in dusty air and at a low sun
  else if(uGfxS.x>0.0)sunT=smoothstep(0.99925,0.99975,sd)*5.5+pow(sd,420.0)*1.5+pow(sd,64.0)*0.46+pow(sd,9.0)*0.15+low*pow(sd,3.5)*0.24; // v62 a soft round sun inside a wide glow
  else sunT=pow(sd,1500.0)*7.0+pow(sd,110.0)*0.42+pow(sd,10.0)*0.13+low*pow(sd,4.0)*0.18;
  c+=uSunCol*sunT*day*(1.0-uCloud*0.55)*uGfxS.z;
  c+=vec3(0.92,0.95,1.0)*(smoothstep(0.99935,0.9997,sd)*1.5+pow(sd,70.0)*0.1+pow(sd,8.0)*0.03)*uNight*(1.0-uCloud*0.6)*uGfxS.z;
  if(uGfxS.w>0.0&&uNight>0.01&&sd>0.99935){vec2 m=vec2(dot(dir,normalize(vec3(L.z,0.0,-L.x))),dir.y-L.y)*60.0;c*=1.0-0.30*uNight*uGfxS.z*smoothstep(0.46,0.66,noise(m+20.0)*0.7+noise(m*2.3+4.0)*0.3);} // v69 the seas of the moon
  // stars + milky way
  if(uNight>0.01&&h>0.0){
    vec3 sp=floor(dir*270.0);float r=h3(sp);float st=step(0.9972,r)*(0.45+0.55*h3(sp+3.0));
    float tw=0.6+0.4*sin(uTime*(2.0+h3(sp+7.0)*3.0)+r*60.0);
    float band=exp(-pow(dot(dir,normalize(vec3(0.35,0.55,-0.76))),2.0)*20.0);
    float mw=band*(0.3+0.7*fbm3(dir.xz/(h+0.35)*3.2+vec2(5.0)));
    float clr=1.0-uCloud*0.85;
    if(uGfxS.w>0.0){ // v69 round stars in two sizes, some warm, some blue, thicker along the milky way
      st=0.0;vec3 sc=vec3(0.0);for(int i=0;i<2;i++){vec3 q=dir*(i==0?62.0:118.0),c0=floor(q);float r0=h3(c0+float(i)*17.0);if(r0>(i==0?0.86:0.78)-0.22*band){vec3 o0=vec3(h3(c0+1.3),h3(c0+5.1),h3(c0+9.7))*0.5+0.25;float d0=length(q-c0-o0),z=fract(r0*91.7),w0=(i==0?0.075+0.11*z*z:0.11);
        float s0=smoothstep(w0,w0*0.25,d0)*(0.75+0.9*z)+(i==0?0.22*z*z*smoothstep(0.34,0.0,d0):0.0);sc+=s0*mix(vec3(0.72,0.84,1.15),vec3(1.1,0.94,0.74),fract(r0*37.1))*(0.72+0.28*sin(uTime*(1.1+z*2.2)+r0*80.0));}}
      c+=sc*uNight*smoothstep(0.02,0.16,h)*clr*(1.0-0.9*smoothstep(0.985,0.999,sd));mw*=1.7;}
    c+=vec3(st*tw)*uNight*smoothstep(0.0,0.2,h)*clr+vec3(0.5,0.56,0.82)*mw*0.17*uNight*smoothstep(0.0,0.3,h)*clr;
  }
  /* v29 clouds: big cartoon cumulus standing over the horizon (each a bunch of round puffs with a flat foot, a lit side and a cool shade
     side), thin brushed cirrus high up; only when the weather closes in does the old overcast sheet cover the sky */
  if(h>-0.02){
    float az=atan(dir.z,dir.x),el=asin(clamp(h,0.0,1.0)),saz=atan(L.z,L.x),sel=asin(clamp(L.y,0.0,1.0));
    vec2 uv2=dir.xz/(max(h,0.0)+0.16)*0.3+vec2(uTime*0.006,-uTime*0.003);
    float ci=noise(vec2(uv2.x*0.6+uv2.y*0.9,uv2.y*3.4-uv2.x*0.7)*1.5)*0.6+noise(vec2(uv2.x*1.5+uv2.y*2.1,uv2.y*8.0-uv2.x*1.6)*1.4)*0.4;
    ci=smoothstep(0.56,0.86,ci)*smoothstep(0.16,0.5,h)*0.42;
    if(uGfxS.w>0.0){ // v69 mares' tails: long streaks combed by the high wind, warped, feathered at one end
      vec2 w=dir.xz/(max(h,0.0)+0.22)+vec2(uTime*0.0022,0.0);w+=(vec2(noise(w*0.9),noise(w*0.9+7.0))-0.5)*0.46;
      float f=noise(vec2(w.x*0.8+w.y*0.3,w.y*6.0-w.x*2.0+noise(w*1.9+2.0)*1.6))*0.42+noise(vec2(w.x*1.7+w.y*0.6,w.y*21.0-w.x*7.6))*0.36+noise(vec2(w.x*3.0,w.y*47.0-w.x*17.0))*0.22,pt=noise(w*vec2(1.5,2.3)+11.0);
      ci=smoothstep(0.38,0.80,f)*smoothstep(0.44,0.80,pt)*smoothstep(0.10,0.34,h)*0.56;
      c=mix(c,mix(uCloudCol*1.05,uSunCol*vec3(1.05,0.66,0.60)+vec3(0.10,0.02,0.08),0.8*low),ci*(0.16+0.84*day)*mix(1.0,0.72,low));
    }else
    c=mix(c,uCloudCol*1.04+uSunCol*0.06*day,ci*(0.3+0.7*day));
#if defined(REAL)&&!defined(PAINT)
    { // v34 clouds on a real ceiling: torn banks lit from the sun's side, thinning into the haze
      float hh=h+0.10;vec2 uv=dir.xz/hh*0.55+vec2(uTime*0.0035,uTime*0.0016);
      vec2 wq=vec2(noise(uv*1.3+4.0),noise(uv*1.3+9.0))-0.5;uv+=wq*0.55;
      float cov=mix(0.66,0.46,clamp(uCloud,0.0,1.0)),d0=fbm(uv*1.5+7.0),dn=smoothstep(cov,cov+0.24,d0);
      if(dn>0.002){float d1=fbm(uv*1.5+7.0+lxz*0.16*(1.0-0.5*L.y)),li=clamp(0.52+(d0-d1)*4.2,0.0,1.0),thick=smoothstep(cov+0.05,cov+0.36,d0);
        vec3 dk=mix(uHor,uTop,0.45)*0.78+vec3(0.03),lc=uCloudCol*0.96+uSunCol*vec3(0.26,0.17,0.09)*(0.4+low);
        vec3 cc=mix(dk,lc,li*(1.0-0.45*thick));cc+=uSunCol*pow(sd,6.0)*(1.0-thick)*0.55*day;
        cc=mix(cc,uHor,1.0-smoothstep(0.02,0.24,h));c=mix(c,cc,dn*0.90*smoothstep(0.015,0.12,h)*(1.0-0.72*uNight));}
    }
#else
    if(uGfxS.w>0.0){
      float a0=atan(dir.x,dir.z),gap=smoothstep(3.13,2.72,abs(a0)); // (the seam of the angle lies to the north, in a stretch of open sky)
      vec2 ld=normalize(vec2(sin(atan(L.x,L.z)-a0),clamp(sel-el,-0.4,1.0)*1.1+0.30));
      vec3 c1=c;
      heaps(c1,vec2(a0+uTime*0.00030+9.0,el),vec3(3.3,0.20,0.060),ld,sd,low,day,1.0,gap);
      heaps(c1,vec2(a0+uTime*0.00055+4.0,el),vec3(1.95,0.42,0.12),ld,sd,low,day,0.0,gap);
      c=c1;
    }else if(el<0.75){
      float wob=(noise(vec2(az*9.0,el*20.0)+uTime*0.02)-0.5)*0.030+(noise(vec2(az*28.0,el*55.0))-0.5)*0.012;
#ifdef PAINT
      vec2 fz=(vec2(noise(vec2(az*17.0,el*19.0)+3.0),noise(vec2(az*17.0,el*19.0)+41.0))-0.5)*0.050+(vec2(noise(vec2(az*52.0,el*58.0)),noise(vec2(az*52.0,el*58.0)+27.0))-0.5)*0.022;
#endif
      vec3 shC=mix(uCloudCol*vec3(0.66,0.76,0.95),uHor,0.30),liC=uCloudCol*1.06+uSunCol*vec3(0.10,0.07,0.03);
      liC+=uSunCol*vec3(0.20,0.06,0.0)*low;shC+=vec3(0.10,0.02,0.05)*low;
      if(uGfxS.x>0.0){liC+=uSunCol*vec3(0.16,0.03,0.0)*(low*uGfxS.x);shC+=vec3(0.06,0.01,0.07)*(low*uGfxS.x);} // v62 warmer at dawn and dusk
      for(int ly=0;ly<2;ly++){
        float n=ly==0?11.0:7.0,far=ly==0?1.0:0.0;
        float u=(az+3.14159265)/6.2831853*n+uTime*(ly==0?0.0011:0.0019),ci0=floor(u),best=0.0,bn=0.0,by=0.0;vec2 bd=vec2(0.0);
        for(int j=-1;j<=1;j++){
          float id=mod(ci0+float(j),n);vec4 r1=texelFetch(uNoise,ivec2(int(id)*13+5+ly*91,17+ly*40),0),r2=texelFetch(uNoise,ivec2(int(id)*13+9+ly*91,33+ly*40),0);
          if(r1.x>0.50+0.42*uCloud+0.12*far)continue;
          float w=(ly==0?0.17:0.27)*(0.55+0.75*r1.y),b=(ly==0?0.035:0.13)+r1.z*(ly==0?0.05:0.13);
          float cx=(ci0+float(j)+0.5+(r1.w-0.5)*0.5-u)*6.2831853/n; // radians from here to the cloud's middle
          float X=-cx*max(cos(el),0.35)+wob,Y=el-b+wob*0.7;
#ifdef PAINT
          X+=fz.x*(0.4+w*2.6);Y+=fz.y*(0.4+w*2.6);
#endif
          if(abs(X)>w*1.45||Y>w*1.35||Y<-0.05)continue;
          for(int k=0;k<7;k++){
            float t=float(k)/6.0*2.0-1.0,hk=fract(r2[k&3]*7.31+float(k)*0.37+r1.y*3.0),rd=w*(0.24+0.24*(1.0-t*t)+0.12*hk);
            vec2 q=vec2(X-t*w*0.86+(hk-0.5)*w*0.16,Y-(1.0-t*t)*w*(0.20+0.26*hk));
            float d=1.0-length(q)/rd;if(d>best){best=d;bd=q/rd;by=Y/w;}
          }
          bn=max(bn,1.0);
        }
        if(best>0.0){
          vec2 ld=normalize(vec2(sin(saz-az),sel-el)+vec2(0.0,0.35));
          float foot=smoothstep(-0.02,0.10,by),li=dot(bd,ld)*0.8+bd.y*0.25+(by-0.35)*0.75;
          float band=0.62*smoothstep(-0.16,0.02,li)+0.38*smoothstep(0.28,0.46,li);
#ifdef PAINT
          li+=(fz.x-fz.y)*9.0;band=0.50*smoothstep(-0.30,0.10,li)+0.30*smoothstep(0.10,0.42,li)+0.20*smoothstep(0.45,0.70,li);
#endif
          vec3 cc=mix(shC,liC,band);cc+=uSunCol*pow(sd,8.0)*0.35*day;
          if(uGfxS.x>0.0){ // v62 a lit edge on the side toward the sun, a cooler underside
            float rimc=(1.0-smoothstep(0.0,0.32,best))*smoothstep(-0.1,0.7,dot(bd,ld));cc+=uSunCol*vec3(1.0,0.92,0.80)*(rimc*0.50*day*uGfxS.x);
            float under=(1.0-smoothstep(-0.02,0.42,by))*(1.0-band);cc=mix(cc,cc*vec3(0.80,0.88,1.05)+uTop*0.05,under*0.55*uGfxS.x);}
          cc=mix(cc,mix(uHor,uGround,0.35),far*0.30+(1.0-smoothstep(0.0,0.16,h))*0.35);
          float al=smoothstep(0.0,0.07,best)*foot*(1.0-0.75*uNight);
#ifdef PAINT
          al=smoothstep(0.0,0.13,best)*smoothstep(-0.05,0.24,by+fz.x*3.0)*(1.0-0.75*uNight);
#endif
          c=mix(c,cc,al*mix(0.96,0.80,far));
        }
      }
    }
#endif
    if(uCloud>0.56){
      float hh=max(h,0.0)+0.06,ov=smoothstep(0.56,0.95,uCloud);vec2 uv=dir.xz/hh*0.5+vec2(uTime*0.007,uTime*0.0035);
      float cov=mix(0.72,0.26,ov),d0=fbm(uv*1.2),dens=smoothstep(cov,cov+0.26,d0)*smoothstep(-0.02,0.12,h);
      if(dens>0.002){float d1=fbm(uv*1.2+lxz*0.085),li=clamp(0.6+(d0-d1)*3.4,0.0,1.0);
        vec3 cc=mix(mix(uCloudCol*vec3(0.6,0.64,0.76),uTop,0.22),uCloudCol*1.08,0.4*li+0.6*smoothstep(0.35,0.68,li));cc=mix(cc,cc*vec3(0.55,0.57,0.62),uCloud*uCloud*0.75);c=mix(c,cc,dens*0.93*ov);}
    }
    c=mix(c,mix(uHor,uGround,0.35),(1.0-smoothstep(0.0,0.1,h))*0.35);
  }
  float hzb=0.0;
  if(uGfxS.y>0.0){ // v62 the foot of the sky is the same air the far land fades into, so there is no band where they meet
    hzb=(1.0-smoothstep(-0.01,0.085,h))*uGfxS.y;c=mix(c,airCol(uGround,uSunCol,L,dir,day)+uSunCol*((uAtmS.a>0.5?min(uAtmL.a,0.4):0.6)*pow(sd,5.0)),hzb*0.94);}
  c+=vec3(0.75,0.8,1.0)*uFlash;
#ifdef PAINT
  c*=0.96;c=clamp((c*(2.51*c+0.03))/(c*(2.43*c+0.59)+0.14),0.0,1.0);c=clamp(mix(vec3(dot(c,vec3(0.299,0.587,0.114))),c,mix(1.10,1.16,hzb)),0.0,1.0);
#elif defined(REAL)
  c*=0.94;c=clamp((c*(2.51*c+0.03))/(c*(2.43*c+0.59)+0.14),0.0,1.0);
#else
  c*=0.98;c=clamp((c*(2.51*c+0.03))/(c*(2.43*c+0.59)+0.14),0.0,1.0);c=clamp(mix(vec3(dot(c,vec3(0.299,0.587,0.114))),c,1.3),0.0,1.0);
#endif
  o=vec4(c,0.0); // (alpha 0 marks the sky for js/post.js: light shafts are cut by everything that is not sky)
}`;
// rain streaks: instanced thin quads that fall through a box that wraps around the camera
const VS_RAIN = `layout(location=0) in vec3 aPos;layout(location=4) in vec4 iA;
uniform mat4 uVP;uniform vec3 uCamPos;uniform float uTime,uRain,uBox,uRfN;uniform vec2 uWindXZ;uniform vec4 uRf[16];out float vA;out vec3 vW;
void main(){
  float H=16.0,sp=10.0+iA.w*5.0;
  float y=mod(iA.y-uTime*sp,H);
  vec3 p=vec3(uCamPos.x+mod(iA.x-uCamPos.x+uWindXZ.x*uTime*0.7,uBox)-uBox*0.5,uCamPos.y-5.0+y,uCamPos.z+mod(iA.z-uCamPos.z+uWindXZ.y*uTime*0.7,uBox)-uBox*0.5);
  vec3 vel=normalize(vec3(uWindXZ.x,-sp,uWindXZ.y));
  vec3 sd=normalize(cross(vel,normalize(uCamPos-p)+vec3(1e-4)));
  float len=0.42+0.3*iA.w;
  vec3 wp=p+vel*(aPos.y*len)+sd*(aPos.x*0.022);
  vA=(1.0-aPos.y*0.75)*step(iA.w,uRain)*smoothstep(0.6,2.5,length(p-uCamPos));
  /* v18.35 no rain under a roof: the drop is dropped when it falls inside the footprint of a nearby roof, below that roof */
  for(int i=0;i<8;i++){if(float(i)>=uRfN)break;vec4 a=uRf[i*2],b=uRf[i*2+1];vec2 d=p.xz-a.xy;float lx=d.x*b.x-d.y*b.y,lz=d.x*b.y+d.y*b.x;if(abs(lx)<a.z&&abs(lz)<a.w&&p.y<b.z)vA=0.0;}
  vW=wp;gl_Position=uVP*vec4(wp,1.0);
}`;
const FS_RAIN = `in float vA;in vec3 vW;uniform vec3 uRainCol;out vec4 o;void main(){if(vA<=0.002)discard;o=vec4(uRainCol,vA*0.32);}`;
const VS_FLAT = `layout(location=0) in vec3 aPos;layout(location=2) in vec4 aCol;uniform mat4 uVP,uModel;out vec4 vC;out vec3 vW;
void main(){vec4 w=uModel*vec4(aPos,1.0);vW=w.xyz;vC=aCol;gl_Position=uVP*w;}`;
const FS_FLAT = `in vec4 vC;in vec3 vW;uniform vec4 uColor;out vec4 o;void main(){o=vec4(vC.rgb*uColor.rgb,vC.a*uColor.a);}`;
const VS_PTS = `layout(location=0) in vec3 aPos;layout(location=2) in vec4 aCol;layout(location=3) in float aSize;uniform mat4 uVP;uniform float uScale;out vec4 vC;flat out vec2 vT;
void main(){vec4 p=uVP*vec4(aPos,1.0);gl_Position=p;float ps=aSize*uScale/max(p.w,0.1);gl_PointSize=clamp(ps,1.0,256.0);vC=aCol;vT=vec2(0.0);if(aCol.a>=2.0){vec2 q=floor(aCol.xy*0.5);vC=vec4(aCol.xy-q*2.0,aCol.z,aCol.a-2.0);vT=vec2(q.x*0.10134,max(q.y*0.05,0.12));}vC.a*=1.0-smoothstep(170.0,330.0,ps);}`; /* v65 a puff right before the lens thins out instead of filling the screen */ // (v64 256: the soft glow round a flame is a wide sprite)
const FS_PTS = `in vec4 vC;flat in vec2 vT;out vec4 o;void main(){vec2 d=gl_PointCoord-0.5;if(vT.y>0.0){ /* v66 a falling leaf: turned by x, tipped to the lens by y */ d=vec2(cos(vT.x)*d.x-sin(vT.x)*d.y,(sin(vT.x)*d.x+cos(vT.x)*d.y)/vT.y)*2.0;float w=0.52*(1.0-d.x*d.x)*(1.0-0.28*d.x);if(abs(d.x)>1.0||abs(d.y)>w)discard;o=vec4(vC.rgb*(d.y>0.0?1.0:0.74),vC.a);return;}float r=dot(d,d)*4.0;if(r>1.0)discard;o=vec4(vC.rgb,vC.a*(1.0-r));}`;
/* v18.35 fire: soft round puffs, premultiplied so flames add up and soot covers */
const FS_FIRE = `in vec4 vC;out vec4 o;void main(){vec2 d=gl_PointCoord-0.5;float r=dot(d,d)*4.0;if(r>1.0)discard;if(vC.a<0.0){float b=(1.0-r)*(1.0-r)*-vC.a;o=vec4(vC.rgb*b,b);return;} /* (v70 smoke with a colour of its own) */ float a=exp(-r*3.4)*vC.a;float soot=step(vC.r,0.11);o=vec4(vC.rgb*a*(1.0+1.1*(1.0-soot)),a*mix(0.32,1.0,soot));}`;

/* v66 the flame itself: one upright card a fire, its shape cut out of rising noise: a deep orange coat, a gold body and a pale heart, with tongues that part and lick upward, as in a painted film */
const VS_FLAME = `uniform mat4 uVP;uniform vec4 uF[12];uniform vec4 uFs;uniform vec3 uCam;out vec2 v;flat out vec2 vS;
void main(){vec4 f=uF[gl_InstanceID];vec2 c=vec2(gl_VertexID==1||gl_VertexID==4||gl_VertexID==5?1.0:-1.0,gl_VertexID==2||gl_VertexID==3||gl_VertexID==5?1.0:0.0);
vec2 d=uCam.xz-f.xz;d/=max(length(d),0.01);float s=f.w;vec3 p=f.xyz+vec3(d.y,0.0,-d.x)*(c.x*s*0.78)+vec3(d.x,0.0,d.y)*0.05*s;p.y+=(c.y*1.9-0.14)*s;p.xz+=uFs.yz*c.y*c.y*s;v=c;vS=vec2(fract(dot(f.xz,vec2(0.37,0.73)))*40.0,s);gl_Position=uVP*vec4(p,1.0);}`;
const FS_FLAME = `in vec2 v;flat in vec2 vS;out vec4 o;uniform vec4 uFs;uniform sampler2D uNoise;
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);vec4 h=texelFetch(uNoise,ivec2(mod(i,256.0)),0);return mix(mix(h.x,h.y,f.x),mix(h.z,h.w,f.x),f.y);}
void main(){float t=uFs.x/sqrt(max(vS.y,0.12)),y=v.y;vec2 q=vec2(v.x*1.7+vS.x,y*2.1-t*1.9);float a=noise(q*1.25),b=noise(q*2.9+vec2(7.3,-t*1.1));
float x=v.x+(a-0.5)*0.95*y+(b-0.5)*0.34*y; /* the whole body sways, more toward the tip */
float w=0.62*pow(max(1.0-y,0.0),0.62)*smoothstep(-0.16,0.20,y); /* broad on the wood, drawn in to a point */
float g=noise(vec2(x*3.4+vS.x*3.0,y*1.5-t*2.3)); /* the gaps between the tongues */
float F=w-abs(x)-max(g-0.42,0.0)*0.82*smoothstep(0.12,0.8,y)-0.10*(b-0.3)*y;
float e=fwidth(F)+0.012,k1=smoothstep(0.0,e+0.02,F),k2=smoothstep(0.10,0.10+e+0.03,F-0.05*y),k3=smoothstep(0.23,0.25+e+0.03,F-0.12*y);if(k1<0.01)discard;
vec3 c=mix(vec3(1.0,0.34,0.07),vec3(1.0,0.66,0.17),k2);c=mix(c,vec3(1.0,0.93,0.58),k3);c=mix(c,vec3(0.95,0.30,0.08),smoothstep(0.55,1.0,y)*0.5);
float al=k1*mix(0.80,1.0,k2)*(1.0-0.75*smoothstep(0.55,0.95,y))*smoothstep(0.0,0.10,y+0.03)*uFs.w;o=vec4(c*al,al*0.86);}`;

/* v70 the drawn fire (G.GFX.fire2). A fire = up to three upright sheets, one behind the other. In each the tongues are true shapes: born on the wood, they grow, sway, narrow to a point, let go of the bed and go out
   as a torn lick above it. They stand round the bed in the world, so going round the fire shows others, and the sheets slide over each other.
   uF: foot x,y,z and height · uG: half-width of the bed, lean at the tip x,z (in heights), kind (0 oil lamp, 1 torch, 2 wood fire) + its own number 0…1 · uT: its own clock · uFs: day 0…1, strength */
const VS_FLAME2 = `uniform mat4 uVP;uniform vec4 uF[12],uG[12];uniform float uT[12];uniform vec3 uCam;uniform vec4 uFs;out vec2 v;flat out vec4 vA,vB,T0,T1,T2,T3,T4;
float h1(float n){return fract(sin(n*12.9898+4.1)*43758.5453);}
void main(){int i=gl_InstanceID/3,k=gl_InstanceID-i*3;vec4 f=uF[i],g=uG[i];float kd=floor(g.w),sd=g.w-kd,H=f.w,R=g.x/H,t=uT[i],sh=float(k)-1.0;
if((kd<0.5&&k!=1)||(kd>0.5&&kd<1.5&&k==0)){gl_Position=vec4(2.0,2.0,2.0,1.0);return;} /* a lamp is one sheet, a torch two */
if(kd<1.5)sh=kd<0.5?0.0:sh*2.0-1.0;
vec2 c=vec2(gl_VertexID==1||gl_VertexID==4||gl_VertexID==5?1.0:-1.0,gl_VertexID==2||gl_VertexID==3||gl_VertexID==5?1.0:0.0);
vec3 e=uCam-f.xyz;vec2 d=e.xz/max(length(e.xz),0.01),r=vec2(d.y,-d.x);float lr=dot(g.yz,r),ld=dot(g.yz,d);
vec4 T[5];for(int j=0;j<5;j++)T[j]=vec4(0.0,0.0,0.01,0.0);int m=0,N=kd>1.5?9:kd>0.5?4:1;
for(int j=0;j<N&&m<5;j++){float J=float(j)+(kd<1.5?sh*4.0+4.0:0.0),h=h1(J+sd*17.0),h2=h1(J*3.7+sd*31.0),a=J*2.39996+sd*6.2832+0.35*sin(t*0.37+J*1.7),p=j==0?0.10:sqrt((float(j)+0.3)/float(N));vec2 o=vec2(cos(a),sin(a))*(p*R);
float q=kd>1.5?dot(o,d)/(R*0.62)-sh:0.0,w=smoothstep(1.0,0.35,abs(q));if(w<0.02)continue; /* which sheet it stands in: it passes softly from one to the next as the eye goes round */
float y0=0.0,y1=1.0,wd=R;if(kd>0.5){float l=t/mix(0.95,1.55,h)+h2*7.0,hj=mix(0.72,1.08,h1(J*5.1+sd*7.0+floor(l)))*(1.0-0.36*p*p)*mix(0.6,1.0,w);l=fract(l);
y1=hj*(0.40+0.64*smoothstep(0.0,0.50,l)+0.36*smoothstep(0.52,1.0,l));y0=hj*1.05*smoothstep(0.58,1.0,l)-0.04;wd=R*mix(0.46,0.68,h2)*smoothstep(0.0,0.20,l)*(1.0-smoothstep(0.72,1.0,l));if(kd<1.5)wd*=1.35;}
if(wd<0.004)continue;T[m]=vec4(dot(o,r),y0,y1,J+min(wd,0.95));m++;}
T0=T[0];T1=T[1];T2=T[2];T3=T[3];T4=T[4];
float X=R*1.15+0.34+abs(lr)*1.2,Y=1.52;v=vec2(c.x*X,mix(-0.06,Y,c.y));
vec3 up=normalize(vec3(0.0,1.0,0.0)-vec3(d.x,0.0,d.y)*(0.5*clamp(e.y/max(length(e),0.01),0.0,1.0))); /* seen from above, the sheets lie back a little */
vec3 P=f.xyz+(vec3(r.x,0.0,r.y)*v.x+up*v.y+vec3(d.x,0.0,d.y)*(sh*0.34*R+ld*v.y*max(v.y,0.0)))*H;vA=vec4(R,sh,lr,sd*40.0+kd*100.0);vB=vec4(t,H,uFs.z*smoothstep(0.015,0.11,g.x/max(length(e),0.1)),0.0);gl_Position=uVP*vec4(P,1.0);}`;
const FS_FLAME2 = `in vec2 v;flat in vec4 vA,vB,T0,T1,T2,T3,T4;out vec4 o;uniform vec4 uFs;uniform sampler2D uNoise;
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);vec4 h=texelFetch(uNoise,ivec2(mod(i,256.0)),0);return mix(mix(h.x,h.y,f.x),mix(h.z,h.w,f.x),f.y);}
float tg(vec4 T,float x,float y,float t,float am){float j=floor(T.w),w=T.w-j;if(w<0.003)return 0.0;float L=T.z-T.y,u=(y-T.y)/L,c=clamp(u,0.0,1.0);
float xc=T.x*(1.0-0.46*min(y,1.0))+am*y*(sin(y*5.2-t*5.0+j*2.1)+0.45*sin(y*9.5-t*8.3+j*4.7));
return exp2(34.0*(w*smoothstep(-0.02,0.30+1.1*max(T.y,0.0),c)*(1.0-c)*(1.0+0.9*c*(1.0-c))*(1.25+1.2*max(T.y,0.0))-abs(x-xc)-abs(u-c)*L*0.6));} /* (torn off, it is pointed at both ends) */
void main(){float kd=floor(vA.w*0.01),sd=vA.w-kd*100.0,t=vB.x,R=vA.x,x=v.x,y=v.y;x-=vA.z*y*abs(y); /* the wind lays it over, more toward the tip */
float n1=noise(vec2(x*4.6+sd+vA.y*9.0,y*2.7-t*2.6)),n2=noise(vec2(x*9.0-sd+vA.y*5.0,y*5.2-t*4.4));
x+=(n1-0.5)*0.16*y*(kd<0.5?0.35:1.0);float am=kd<0.5?0.020:0.060,bw=R*(kd<0.5?0.0:0.94-0.16*vA.y*vA.y),yb=y/(kd<0.5?0.2:0.52);
float s=exp2(34.0*(bw*sqrt(max(1.0-yb,0.0))*smoothstep(-0.10,0.10,y)-abs(x-0.05*y*sin(t*2.1+sd))-max(yb-1.0,0.0)*0.5-max(-y,0.0))); /* the low broad body on the wood */
s+=tg(T0,x,y,t,am)+tg(T1,x,y,t,am)+tg(T2,x,y,t,am)+tg(T3,x,y,t,am)+tg(T4,x,y,t,am);
float F=log2(max(s,1e-6))*0.0294+(n2-0.5)*0.045*smoothstep(0.0,0.35,y),e=fwidth(F)*0.9+0.003;if(F<-e)discard;
float q=(n1-0.5)*0.05+(n2-0.5)*0.03,k1=smoothstep(-e,e+0.010,F),g=max(e-0.006,0.0),k2=smoothstep(0.016-g,0.034+e,F),k3=smoothstep(0.036-g,0.060+e,F+q-0.030*y),k4=smoothstep(0.074-g,0.112+e*0.6,F+q*1.2-0.085*y); /* (far off the tones melt into one warm gold) */
vec3 c=mix(vec3(0.98,0.24,0.045),vec3(1.0,0.47,0.08),k2);c=mix(c,vec3(1.0,0.70,0.19),k3);c=mix(c,vec3(1.0,0.94,0.66),k4); /* red-orange rim, orange, gold, the pale heart low down */
c=mix(c,c*vec3(1.0,0.72,0.55),0.5*max(-vA.y,0.0)); /* the sheet behind is deeper in colour */
float lo=smoothstep(-0.02,0.15,y+F*0.25),al=k1*mix(0.70,0.98,k2)*mix(0.16,1.0,lo)*(1.0-0.45*smoothstep(0.85,1.35,y));c=mix(vec3(0.20,0.27,0.74),c,smoothstep(0.0,0.09,y+F*0.2)); /* a breath of blue where it leaves the wood */
c=mix(c,c*0.90+vec3(0.10),uFs.x*0.6);c.gb*=1.0-vB.z*vec2(0.24,0.38); /* (the glow that js/post.js lays over it would turn a big flame yellow all over) */ al*=uFs.y*(1.0-0.20*uFs.x)*(1.0-0.45*max(vA.y,0.0)*(1.0-smoothstep(0.12,0.55,y)));o=vec4(c*al,al*mix(0.66,0.97,k2));}`;

// ------------------------------------------------------------------ renderer
const R = {};
let gl;
/* v48 a shader is handed over first and asked about later: asking at once made the browser finish them one after another, while it can work on several at a time */
function handOver(vs, fs, defs) {
  const pre = HEAD + (defs || []).map(d => '#define ' + d + '\n').join('');
  const mk = (t, s) => { const sh = gl.createShader(t); gl.shaderSource(sh, pre + s); gl.compileShader(sh); return sh; };
  const p = gl.createProgram(), v = mk(gl.VERTEX_SHADER, vs), f = mk(gl.FRAGMENT_SHADER, fs); gl.attachShader(p, v); gl.attachShader(p, f); gl.linkProgram(p);
  return { p, U: null, v, f, defs };
}
function ready(o) {
  if (o.U) return o; const p = o.p;
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) { for (const sh of [o.v, o.f]) if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) throw new Error('shader: ' + gl.getShaderInfoLog(sh) + '\n' + (o.defs || []).join(',')); throw new Error('link: ' + gl.getProgramInfoLog(p)); }
  const U = {}; const n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
  for (let i = 0; i < n; i++) { const info = gl.getActiveUniform(p, i); const nm = info.name.replace('[0]', ''); U[nm] = gl.getUniformLocation(p, info.name); }
  o.U = U; gl.deleteShader(o.v); gl.deleteShader(o.f); o.v = o.f = null; return o;
}
const compile = (v, f, d) => ready(handOver(v, f, d));
/* v29 what has to touch the GPU waits for this: files that come straight from the browser cache can be ready before the canvas is */
let glUp; R.whenUp = new Promise(ok => { glUp = ok; });
R.init = function (canvas, opt) { // v18.11 opt.aa === false: no multisampling (phones below 「높음」: it costs a lot of fill rate and heat; the 1.4× upscale smooths the edges anyway)
  gl = canvas.getContext('webgl2', { antialias: !(opt && opt.aa === false), alpha: false, powerPreference: 'high-performance', preserveDrawingBuffer: false });
  if (!gl) return false;
  R.gl = gl;
  const P = R.P = {};
  P.lit = handOver(VS_LIT, FS_LIT, ['CONTACT']); P.skin = handOver(VS_LIT, FS_LIT, ['SKIN']); P.inst = handOver(VS_LIT, FS_LIT, ['INST']);
  P.skinTex = handOver(VS_LIT, FS_LIT, ['SKIN', 'TEX']); // v19 textured GLB characters
  P.terrain = handOver(VS_LIT, FS_LIT, ['TERRAIN','CONTACT']);
  P.leaf = handOver(VS_LIT, FS_LIT, ['LEAF']); P.instLeaf = handOver(VS_LIT, FS_LIT, ['INST', 'LEAF']); P.dLeaf = handOver(VS_LIT, FS_DEPTH, ['DEPTH', 'LEAF']); P.dInstLeaf = handOver(VS_LIT, FS_DEPTH, ['DEPTH', 'INST', 'LEAF']); // v29 leaf cards
  P.outSkin = handOver(VS_LIT, FS_OUT, ['SKIN', 'OUTLINE']); P.out = handOver(VS_LIT, FS_OUT, ['OUTLINE']);
  P.dLit = handOver(VS_LIT, FS_DEPTH, ['DEPTH']); P.dSkin = handOver(VS_LIT, FS_DEPTH, ['DEPTH', 'SKIN']); P.dInst = handOver(VS_LIT, FS_DEPTH, ['DEPTH', 'INST']);
  P.grass = handOver(VS_GRASS, FS_GRASS); P.water = handOver(VS_WATER, FS_WATER); P.waterLite = handOver(VS_WATER, FS_WATER, ['LITE']); /* v18.24 phones: the same water with fewer noise lookups per pixel */ P.sky = handOver(VS_SKY, FS_SKY);
  P.flat = handOver(VS_FLAT, FS_FLAT); P.pts = handOver(VS_PTS, FS_PTS); P.fire = handOver(VS_PTS, FS_FIRE); P.flame = handOver(VS_FLAME, FS_FLAME); P.flame2 = handOver(VS_FLAME2, FS_FLAME2); R.FP = { skin: handOver(VS_LIT, FS_PANO, ['DEPTH', 'PANO', 'SKIN']), lit: handOver(VS_LIT, FS_PANO, ['DEPTH', 'PANO']), inst: handOver(VS_LIT, FS_PANO, ['DEPTH', 'PANO', 'INST']), bh: handOver(VS_FULL, FS_PBH), bv: handOver(VS_FULL, FS_PBV) }; /* v70 (asked for only when the first fire throws shadows) */ P.rain = handOver(VS_RAIN, FS_RAIN);
  if(G.Vista&&R.skyOn)P.hills=G.Vista.make(gl,handOver,NOISE+FS_COMMON);
  R.fibreTex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,R.fibreTex);
  { const {data,n}=G.Fleece?G.Fleece.tile():{n:1,data:new Uint8Array([128,128,128,255])};
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,n,n,0,gl.RGBA,gl.UNSIGNED_BYTE,data);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
  }
  R.fabTex = null; weaveTex();
  R.leafTex = leafAtlas(); for (const k in P) ready(P[k]); if (GFX.on && GFX.land) R.landLoad('assets/land.webp?v=60a');
  /* v26 noise table for the shaders' noise() (terrain grain, cloud shadows, sky, water): texel (x, y) = the random values at the lattice corners
     (x, y), (x+1, y), (x, y+1), (x+1, y+1), wrapping at 256. It sits on texture unit 7 for good (nothing else uses that unit). */
  { const N = 256, h = new Uint8Array(N * N), r = rng(2611); for (let i = 0; i < N * N; i++) h[i] = Math.floor(r() * 256) & 255;
    const d = new Uint8Array(N * N * 4); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const o = (y * N + x) * 4, x1 = (x + 1) & 255, y1 = (y + 1) & 255; d[o] = h[y * N + x]; d[o + 1] = h[y * N + x1]; d[o + 2] = h[y1 * N + x]; d[o + 3] = h[y1 * N + x1]; }
    const t = R.noiseTex = gl.createTexture(); gl.activeTexture(gl.TEXTURE7); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, N, N, 0, gl.RGBA, gl.UNSIGNED_BYTE, d);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST); gl.activeTexture(gl.TEXTURE0);
    for (const k in P) if (P[k].U.uNoise) { gl.useProgram(P[k].p); gl.uniform1i(P[k].U.uNoise, 7); } gl.useProgram(null); }
  rippleTile();
  // fullscreen tri
  R.fs = R.mesh(new Float32Array([-1, -1, 0, 0, 0, 0, 1, 1, 1, 0, 0, 3, -1, 0, 0, 0, 0, 1, 1, 1, 0, 0, -1, 3, 0, 0, 0, 0, 1, 1, 1, 0, 0]));
  // A shared blade stores its lateral offset and side in the normal slot.
  // Narrow the ribbon, but keep the tip, root and centreline fixed.
  function meadowBlades(fine){
    const data=[],r=rng(411);
    for(let k=0;k<(fine?6:5);k++){
      const a=k*2.39996+.4,sp=.045+(k%3)*.045;
      const rootX=Math.cos(a*1.7+1)*sp,rootZ=Math.sin(a*1.7+1)*sp;
      const width=fine?.0035+r()*.004:.021+(k%2)*.006;
      const height=fine?.53+.45*r():1-((k*3)%5)*.11;
      const lean=fine?.034+.201*r():.094+(k%3)*.063;
      const curl=(r()-.5)*.17,sections=fine?4:2;
      const vertex=(side,t)=>{
        const f=width*side*Math.sqrt(Math.max(0,1-t*t))*(1-.25*t);
        const twist=a+.498*t,dx=f*Math.cos(twist),dz=f*Math.sin(twist);
        const x=rootX+Math.sin(a+1)*lean*t*t+curl*t*(1-t);
        const z=rootZ-Math.cos(a+1)*lean*t*t-curl*t*(1-t);
        return [x,t*height,z,dx*32,side,dz*32,rootX,rootZ,1,0,0];
      };
      for(let j=0;j<sections;j++){
        const t=j/sections,u=(j+1)/sections;
        const l=vertex(-1,t),b=vertex(1,t);
        if(j===sections-1)data.push(...l,...b,...vertex(0,1));
        else {
          const c=vertex(1,u),d=vertex(-1,u);data.push(...l,...b,...c,...l,...c,...d);
        }
      }
    }
    return new Float32Array(data);
  }
  R.bladeData=meadowBlades(false);R.fineBlades=meadowBlades(true);

  R.shadowSize = 0; R.setShadow(2048);
  gl.enable(gl.DEPTH_TEST); gl.enable(gl.CULL_FACE);
  glUp();
  return true;
};
/* Broad, narrow, lobed and feathery sprays, grain, straw, the golden
   olive and the comb of a date palm. The red channel carries light. */
function leafAtlas() {
  const N=896, cv=document.createElement('canvas');
  cv.width=N;cv.height=2*N;G.Botany.atlas(cv.getContext('2d'),N/2);
  const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, cv); gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAX_LOD, 5);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); return t;
}
R.compile = (v, f, d) => compile(v, f, d); R.handOver = handOver; R.ready = ready;
R.setShadow = function (size) {
  if (R.shadowTex) { gl.deleteTexture(R.shadowTex); gl.deleteFramebuffer(R.shadowFB); R.shadowTex = null; }
  if (R.shadowTex0) { gl.deleteTexture(R.shadowTex0); gl.deleteFramebuffer(R.shadowFB0); R.shadowTex0 = null; R.shadowFB0 = null; }
  R.shadowSize = size; R.shadowValid = false; if (!size) return;
  const mk = () => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, size, size);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL);
    const fb = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, t, 0); gl.drawBuffers([gl.NONE]); gl.readBuffer(gl.NONE);
    const ok = gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE; gl.bindFramebuffer(gl.FRAMEBUFFER, null); return { t, fb, ok }; };
  const a = mk(); R.shadowTex = a.t; R.shadowFB = a.fb;
  /* v26 split shadows: when the map is redrawn only every few frames (R.shadowRate > 1, phones), the still casters (ground, buildings, trees) go into a
     map of their own that is kept, and each frame it is copied into the shadow map and the moving ones (people, animals, carried things) are drawn on top.
     So a walking person's shadow moves every frame (it stepped at 30 Hz on phones) while the heavy part is still drawn only every 3rd frame. ?ssplit=0 = the old way. */
  if (!R.noSplit && !/[?&]ssplit=0\b/.test(location.search)) { const b = mk(); if (b.ok && a.ok) { R.shadowTex0 = b.t; R.shadowFB0 = b.fb; } else { gl.deleteTexture(b.t); gl.deleteFramebuffer(b.fb); } }
};
/* v18.13 packed vertices on the GPU: 44 → 28 bytes each (position float ×3, normal snorm8 ×4, colour half ×4, bone float).
   The JS side keeps the 11-float layout (GB, the worker, weld, LOD); only the upload packs. Same picture, ~36% less vertex memory
   and bandwidth (less heat on phones). ?pack=0 uploads the old 44-byte layout. */
const PACK = !/[?&]pack=0/.test(location.search), VB = PACK ? 28 : 44; R.vb = VB;
const HF = new Float32Array(1), HU = new Uint32Array(HF.buffer);
function half(v) { HF[0] = v; const x = HU[0], s = (x >>> 16) & 0x8000, e = ((x >>> 23) & 0xff) - 112; if (e <= 0) return s; if (e > 30) return s | 0x7bff; return s | ((e << 10) + (((x & 0x7fffff) + 0x1000) >>> 13)); }
function packInto(out, v, d, o) { // vertex v of the packed buffer from 11 floats of d at o
  const F = out.f, B = out.b, U = out.u, fi = v * 7, bi = v * 28 + 12, ui = v * 14 + 8;
  F[fi] = d[o]; F[fi + 1] = d[o + 1]; F[fi + 2] = d[o + 2];
  for (let k = 0; k < 3; k++) { const n = d[o + 3 + k]; B[bi + k] = Math.round((n > 1 ? 1 : n < -1 ? -1 : n) * 127); } B[bi + 3] = 0;
  U[ui] = half(d[o + 6]); U[ui + 1] = half(d[o + 7]); U[ui + 2] = half(d[o + 8]); U[ui + 3] = half(d[o + 9]); F[fi + 6] = d[o + 10]; }
function packBuf(nV) { const ab = new ArrayBuffer(nV * 28); return { ab, f: new Float32Array(ab), b: new Int8Array(ab), u: new Uint16Array(ab) }; }
function pack(data) { if (!PACK) return data; const nV = Math.floor(data.length / 11), out = packBuf(nV); for (let v = 0; v < nV; v++) packInto(out, v, data, v * 11); return out.f; }
function packBlocks(blocks, n) { const nV = Math.floor(n / 11), out = packBuf(nV), tmp = new Float32Array(11); let v = 0, k = 0;
  for (const b of blocks) { let i = 0, L = b.length;
    if (k) { while (k < 11 && i < L) tmp[k++] = b[i++]; if (k === 11) { packInto(out, v++, tmp, 0); k = 0; } }
    for (; i + 11 <= L && v < nV; i += 11) packInto(out, v++, b, i);
    while (i < L) tmp[k++] = b[i++]; }
  return out.f; }
/* v59 still things (walls, pots, trunks: 4 million corners) in 16 bytes a corner instead of 28, ~50 MB less for the graphics chip and less to read every frame:
   position 3 × 16 bit on a lattice of 1/1024 m (1/512, 1/256 for a piece wider than 64, 128 m) that all pieces share, so nothing shifts against its neighbour;
   sway half; normal 3 × 8 bit and colour 3 × 8 bit; the wood-grain / bark code (0 … −127.99 in steps of 1/256) in the two bytes left over.
   Returns { ab, q: [x, y, z, size] }, or null when a piece does not fit (leaf cards, colours over 1): it then stays in the 28-byte form. The same code is in js/meshworker.js. */
R.packQ = function (blocks, n) {
  let x0 = 1e9, y0 = 1e9, z0 = 1e9, x1 = -1e9, y1 = -1e9, z1 = -1e9;
  for (const b of blocks) { if (b.length % 11) return null; for (let i = 0, L = b.length; i < L; i += 11) { const x = b[i], y = b[i + 1], z = b[i + 2], k = b[i + 10], r = b[i + 6], g = b[i + 7], u = b[i + 8]; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; if (z < z0) z0 = z; if (z > z1) z1 = z; if (!(k <= 0 && k > -127.99) || !(r >= 0 && r <= 1.002 && g >= 0 && g <= 1.002 && u >= 0 && u <= 1.002)) return null; } }
  const ext = Math.max(x1 - x0, y1 - y0, z1 - z0), st = ext < 63.9 ? 1 / 1024 : ext < 127.9 ? 1 / 512 : ext < 255.9 ? 1 / 256 : 0; if (!st) return null;
  const ox = Math.floor(x0 / st) * st, oy = Math.floor(y0 / st) * st, oz = Math.floor(z0 / st) * st, iv = 1 / st, nV = Math.floor(n / 11), ab = new ArrayBuffer(nV * 16), U = new Uint16Array(ab), I = new Int8Array(ab), C = new Uint8Array(ab); let v = 0;
  for (const b of blocks) for (let i = 0, L = b.length; i < L && v < nV; i += 11, v++) { const u = v * 8, c = v * 16;
    U[u] = (b[i] - ox) * iv + 0.5; U[u + 1] = (b[i + 1] - oy) * iv + 0.5; U[u + 2] = (b[i + 2] - oz) * iv + 0.5; U[u + 3] = half(b[i + 9]);
    for (let k = 0; k < 3; k++) { const m = b[i + 3 + k]; I[c + 8 + k] = Math.round((m > 1 ? 1 : m < -1 ? -1 : m) * 127); const w = b[i + 6 + k]; C[c + 12 + k] = (w > 1 ? 1 : w) * 255 + 0.5; }
    const h = Math.round(-b[i + 10] * 256); C[c + 11] = h & 127; C[c + 15] = h >> 7; }
  return { ab, q: [ox, oy, oz, 65535 * st] };
};
function bindQ() {
  gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.UNSIGNED_SHORT, true, 16, 0); gl.enableVertexAttribArray(7); gl.vertexAttribPointer(7, 2, gl.UNSIGNED_SHORT, true, 16, 4);
  gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 4, gl.BYTE, true, 16, 8); gl.enableVertexAttribArray(2); gl.vertexAttribPointer(2, 4, gl.UNSIGNED_BYTE, true, 16, 12);
}
function meshQ(ab) { const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, ab, gl.STATIC_DRAW); const vao = gl.createVertexArray(); gl.bindVertexArray(vao); bindQ(); gl.bindVertexArray(null); return { buf, vao, count: ab.byteLength / 16 }; }
const QOK = PACK && !/[?&]q16=0\b/.test(location.search); // ?q16=0: the 28-byte form for everything (for comparing)
R.meshStill = function (blocks, n) { // a piece of the still world (only drawn through drawStatic)
  const k = QOK ? R.packQ(blocks, n) : null; if (!k) return R.meshBlocks(blocks, n); const m = meshQ(k.ab); m.q = k.q; m.bs = [0, 0, 0, 1e6]; return m;
};
function bindLayout() {
  if (PACK) { gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 28, 0);
    gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 3, gl.BYTE, true, 28, 12);
    gl.enableVertexAttribArray(2); gl.vertexAttribPointer(2, 4, gl.HALF_FLOAT, false, 28, 16);
    gl.enableVertexAttribArray(3); gl.vertexAttribPointer(3, 1, gl.FLOAT, false, 28, 24); return; }
  gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 44, 0);
  gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 44, 12);
  gl.enableVertexAttribArray(2); gl.vertexAttribPointer(2, 4, gl.FLOAT, false, 44, 24);
  gl.enableVertexAttribArray(3); gl.vertexAttribPointer(3, 1, gl.FLOAT, false, 44, 40);
}
R.meshBlocks = function (blocks, n) { // upload a chunk straight from its blocks (no merged JS copy)
  const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  if (PACK) gl.bufferData(gl.ARRAY_BUFFER, packBlocks(blocks, n), gl.STATIC_DRAW);
  else { gl.bufferData(gl.ARRAY_BUFFER, n * 4, gl.STATIC_DRAW); let o = 0; for (const b of blocks) { gl.bufferSubData(gl.ARRAY_BUFFER, o * 4, b); o += b.length; } }
  const vao = gl.createVertexArray(); gl.bindVertexArray(vao); bindLayout(); gl.bindVertexArray(null);
  return { vao, buf, count: n / 11, bs: [0, 0, 0, 1e6] };
};
R.mesh = function (src) {
  const data = src instanceof Float32Array ? src : src instanceof GB ? src.d : new Float32Array(src.d);
  const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, pack(data), gl.STATIC_DRAW);
  const vao = gl.createVertexArray(); gl.bindVertexArray(vao); bindLayout(); gl.bindVertexArray(null);
  let bs = [0, 0, 0, 1e6]; if (src instanceof GB) bs = src.bounds();
  return { vao, buf, count: data.length / 11, bs, leaf: !!src.hasLeaf };
};
/* v17.3 P13: a static chunk (up to ~48 m wide, up to 170 000 triangles) used to be drawn whole as soon as any corner of it touched the view,
   and the shadow pass touches a lot of them. js/meshworker.js sorts the triangles of the big chunks into 12 m cells in a Web Worker and
   R.applyCells swaps the sorted buffer in (m.cells = each cell's range and bounding sphere); drawStatic then draws only the cells that are
   inside the current frustum, neighbouring visible cells in one call. Until the sorted buffer arrives (or without a worker) the chunk is drawn whole, as before. */
R.applyCells = function (m, data, cells, lod, q) { // (v59 q: data and lod are already packed in the 16-byte form by the worker)
  if (m.freed) return; const m2 = q ? meshQ(data) : R.mesh(data); gl.deleteBuffer(m.buf); gl.deleteVertexArray(m.vao); m.buf = m2.buf; m.vao = m2.vao; m.q = q || null; m.cells = cells; if (m.leaf) for (const c of cells) c.bs[3] += m.leafR || 2;
  if (lod && (lod.byteLength || lod.length)) { const m3 = q ? meshQ(lod) : R.mesh(lod); m.lbuf = m3.buf; m.lvao = m3.vao; } // v18.9 the far-LOD copy of the same cells (cells[i].lf / lc)
};
R.q16 = QOK;
let UQ = null; // the uQ of the program in use (set where drawStatic is called)
function drawStatic(m, cam, far, lodD) { if (!m.q || !UQ) { drawStill(m, cam, far, lodD); return; } gl.uniform4f(UQ, m.q[0], m.q[1], m.q[2], m.q[3]); drawStill(m, cam, far, lodD); gl.uniform4f(UQ, 0, 0, 0, 0); }
function drawStill(m, cam, far, lodD) { // draws the cells of m that are inside the current frustum (R.noCellCull = true draws it whole, for comparing); v18.6: with cam/far, cells wholly beyond the draw distance (all fog there) are skipped too
  gl.bindVertexArray(m.vao); const cs = m.cells;
  if (!cs || R.noCellCull) { gl.drawArrays(gl.TRIANGLES, 0, m.count); return; }
  let first = -1, cnt = 0; const lod = lodD && m.lvao && cam && !R.noLod, L = lod ? (m.visibleLod || (m.visibleLod = [])) : null; if (L) L.length = 0; // v18.9: cells farther than lodD from the camera are drawn from the simplified copy (second pass below)
  for (let i = 0; i < cs.length; i++) { const e = cs[i];
    const dx = cam ? e.bs[0] - cam[0] : 0, dz = cam ? e.bs[2] - cam[2] : 0;
    const dist2 = dx * dx + dz * dz, limit = far + e.bs[3];
    let ok = visible(e.bs) && !(cam && far && dist2 > limit * limit);
    if (ok && lod && e.lc !== undefined && dist2 > lodD * lodD) { if (e.lc) L.push(e); ok = false; }
    if (ok) { if (first < 0) first = e.first; cnt += e.count; } else if (first >= 0) { gl.drawArrays(gl.TRIANGLES, first, cnt); first = -1; cnt = 0; } }
  if (first >= 0) gl.drawArrays(gl.TRIANGLES, first, cnt);
  if (L && L.length) { gl.bindVertexArray(m.lvao); let lf = -1, lc = 0; for (const e of L) { if (lf >= 0 && lf + lc === e.lf) lc += e.lc; else { if (lf >= 0) gl.drawArrays(gl.TRIANGLES, lf, lc); lf = e.lf; lc = e.lc; } } if (lf >= 0) gl.drawArrays(gl.TRIANGLES, lf, lc); }
}
// indexed mesh: identical vertices (all 11 floats) are merged so smooth surfaces are shaded once per vertex
/* v17.2 P12: the welding step is pure (no GL), so a Web Worker can run it (js/meshworker.js); R.meshWelded then only uploads */
/* v18.10 the same grid merge as meshworker.js lodBuild, for ONE mesh (a triangle soup of 11-float vertices): used for the far copy of instanced trees */
G.clusterLOD = function (d, gs) {
  const nV = Math.floor(d.length / 33) * 3, ids = new Int32Array(nV), map = new Map(), sum = []; let nc = 0;
  for (let v = 0; v < nV; v++) { const b = v * 11, key = ((Math.floor(d[b] / gs) + 1024) * 2048 + Math.floor(d[b + 1] / gs) + 1024) * 2048 + Math.floor(d[b + 2] / gs) + 1024;
    let id = map.get(key); if (id === undefined) { id = nc++; map.set(key, id); for (let k = 0; k < 12; k++) sum.push(0); } const s = id * 12; for (let k = 0; k < 11; k++) sum[s + k] += d[b + k]; sum[s + 11]++; ids[v] = id; }
  const seen = new Set(), keep = [], K = nc + 1;
  for (let t = 0; t < nV; t += 3) { const a = ids[t], b = ids[t + 1], c = ids[t + 2]; if (a === b || b === c || a === c) continue; const lo = Math.min(a, b, c), hi = Math.max(a, b, c), mid = a + b + c - lo - hi, k3 = (lo * K + mid) * K + hi; if (seen.has(k3)) continue; seen.add(k3); keep.push(a, b, c); }
  const out = new Float32Array(keep.length * 11);
  for (let i = 0; i < keep.length; i++) { const s = keep[i] * 12, n = sum[s + 11], o = i * 11; for (let k = 0; k < 11; k++) out[o + k] = sum[s + k] / n; let l = Math.hypot(out[o + 3], out[o + 4], out[o + 5]); if (l < 1e-4) { out[o + 4] = l = 1; } out[o + 3] /= l; out[o + 4] /= l; out[o + 5] /= l; }
  return out;
};
G.weld = function (src) {
  const data = src instanceof Float32Array ? src : src instanceof GB ? src.d : new Float32Array(src.d), n = data.length / 11, U = new Uint32Array(data.buffer, data.byteOffset, data.length);
  const map = new Map(), next = new Int32Array(n).fill(-1), out = new Float32Array(data.length), idx = new Uint32Array(n); let uc = 0;
  for (let i = 0; i < n; i++) {
    let h = 2166136261 >>> 0; const o = i * 11; for (let k = 0; k < 11; k++) h = Math.imul(h ^ U[o + k], 16777619) >>> 0;
    let j = map.has(h) ? map.get(h) : -1, found = -1;
    while (j >= 0) { let same = true; const p = j * 11; for (let k = 0; k < 11; k++) if (out[p + k] !== data[o + k] && !(isNaN(out[p + k]) && isNaN(data[o + k]))) { same = false; break; } if (same) { found = j; break; } j = next[j]; }
    if (found < 0) { found = uc++; out.set(data.subarray(o, o + 11), found * 11); next[found] = map.has(h) ? map.get(h) : -1; map.set(h, found); }
    idx[i] = found;
  }
  const verts = out.slice(0, uc * 11), big = uc > 65535, ind = big ? idx : Uint16Array.from(idx);
  return { verts, ind, big, uniq: uc, count: n };
};
R.meshWelded = function (w, bs) {
  const { verts, ind, big, uniq: uc, count: n } = w;
  const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, pack(verts), gl.STATIC_DRAW);
  const vao = gl.createVertexArray(); gl.bindVertexArray(vao); bindLayout();
  const ibuf = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ibuf); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, ind, gl.STATIC_DRAW);
  gl.bindVertexArray(null);
  return { vao, buf, ibuf, count: n, ib: true, it: big ? gl.UNSIGNED_INT : gl.UNSIGNED_SHORT, uniq: uc, bs: bs || [0, 0, 0, 1e6] };
};
/* v59 one piece of ground: its corners (11 floats each) and an index list shared by all pieces of the same size (R.groundIdx). R.groundSet writes new corners into it. */
R.groundIdx = function (ind) { const b = gl.createBuffer(); gl.bindVertexArray(null); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, b); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, ind, gl.STATIC_DRAW); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, null); return { b, n: ind.length }; };
R.ground = function (verts, idx) { const m = R.mesh(verts); gl.bindVertexArray(m.vao); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, idx.b); gl.bindVertexArray(null); m.ib = true; m.it = gl.UNSIGNED_SHORT; m.count = idx.n; return m; };
R.groundSet = function (m, verts) { gl.bindBuffer(gl.ARRAY_BUFFER, m.buf); gl.bufferSubData(gl.ARRAY_BUFFER, 0, pack(verts)); };
/* v31 the same vertices drawn with another, shorter index list (far copies of the animals) */
R.meshShare = function (m, ind) { const vao = gl.createVertexArray(); gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, m.buf); bindLayout(); const ibuf = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ibuf); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, ind, gl.STATIC_DRAW); gl.bindVertexArray(null); return { vao, ibuf, count: ind.length, ib: true, it: gl.UNSIGNED_SHORT, bs: m.bs }; };
R.meshIdx = function (src) { let bs = [0, 0, 0, 1e6]; if (src instanceof GB) bs = src.bounds(); const m = R.meshWelded(G.weld(src), bs); m.leaf = !!src.hasLeaf; return m; };
/* v19 textured, indexed mesh for GLB characters (tools/glb2hero.py → js/heroasset.js): data = 11 floats per vertex (as GB),
   uv = 2 floats per vertex (attribute 6, only read by the TEX programs), idx = Uint16Array triangle indices */
R.meshTex = function (data, uv, idx, bs) {
  const m = R.mesh(data); gl.bindVertexArray(m.vao);
  const ub = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, ub); gl.bufferData(gl.ARRAY_BUFFER, uv, gl.STATIC_DRAW);
  gl.enableVertexAttribArray(6); gl.vertexAttribPointer(6, 2, gl.FLOAT, false, 8, 0);
  const ib = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, idx, gl.STATIC_DRAW);
  gl.bindVertexArray(null);
  m.ub = ub; m.ib = ib; m.it = gl.UNSIGNED_SHORT; m.count = idx.length; if (bs) m.bs = bs; return m;
};
/* v23 a stack of equal square layers (one image, the layers one under another) as a 2D texture array, with mipmaps per layer */
R.texArray = function (img, layers) {
  const t = gl.createTexture(), w = img.width, h = img.height / layers; gl.bindTexture(gl.TEXTURE_2D_ARRAY, t);
  gl.texImage3D(gl.TEXTURE_2D_ARRAY, 0, gl.RGBA, w, h, layers, 0, gl.RGBA, gl.UNSIGNED_BYTE, img); gl.generateMipmap(gl.TEXTURE_2D_ARRAY);
  gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  return t;
};
/* v68 assets/land.webp holds seven grounds side by side, 256 px each: height above, tone below. Here they become one texture array with the slope worked out from the height, so that nothing but two grey pictures travels to the phone. */
R.landLoad = function (url) {
  if (R.landTex || R._land || typeof Image === 'undefined') return; R._land = 1; const im = new Image();
  im.onload = () => { try { const N = 256, K = 7, cv = document.createElement('canvas'); cv.width = N * K; cv.height = N * 2; const c = cv.getContext('2d', { willReadFrequently: true }); c.drawImage(im, 0, 0); const d = c.getImageData(0, 0, N * K, N * 2).data, W = N * K, out = new Uint8Array(N * N * 4 * K);
    for (let l = 0, o = 0; l < K; l++) { const h = (x, y) => d[((y & 255) * W + l * N + (x & 255)) * 4], q = l === 0 || l === 2 ? 1.1 : 0.8;
      for (let y = 0; y < N; y++) for (let x = 0; x < N; x++, o += 4) { const v = N - 1 - y; /* (up in the picture is up on the rock) */
        out[o] = clamp(128 + (h(x - 1, v) - h(x + 1, v)) * q, 0, 255); out[o + 1] = clamp(128 + (h(x, v + 1) - h(x, v - 1)) * q, 0, 255); out[o + 2] = d[((v + N) * W + l * N + x) * 4]; out[o + 3] = h(x, v); } }
    const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE9); gl.bindTexture(gl.TEXTURE_2D_ARRAY, t); gl.texImage3D(gl.TEXTURE_2D_ARRAY, 0, gl.RGBA8, N, N, K, 0, gl.RGBA, gl.UNSIGNED_BYTE, out); gl.generateMipmap(gl.TEXTURE_2D_ARRAY);
    gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.activeTexture(gl.TEXTURE0); R.landTex = t; } catch (e) { console.warn('land', e); } };
  im.src = url;
};
R.dummyArr = function () { if (R._da) return R._da; const t = R._da = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D_ARRAY, t);
  gl.texImage3D(gl.TEXTURE_2D_ARRAY, 0, gl.RGBA, 1, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4)); return t; };
R.texture = function (img, reuse, maxLod) { // an sRGB-ish colour texture with mipmaps (glTF uv: no y flip)
  const t = reuse || gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img); gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  if (maxLod) gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAX_LOD, maxLod); // v30 the character pictures are cut into hundreds of pieces: read in blocks larger than 8 texels, neighbours' colours ran into each other
  return t;
};
R.draw = function (m) { if (m.ib) gl.drawElements(gl.TRIANGLES, m.count, m.it, 0); else gl.drawArrays(gl.TRIANGLES, 0, m.count); };
R.updateMesh = function (m, src) {
  const data = src instanceof Float32Array ? src : src instanceof GB ? src.d : new Float32Array(src.d);
  gl.bindBuffer(gl.ARRAY_BUFFER, m.buf); gl.bufferData(gl.ARRAY_BUFFER, pack(data), gl.DYNAMIC_DRAW); m.count = data.length / 11; if (src instanceof GB) m.bs = src.bounds();
};
R.free = function (m) { if (!m) return; m.freed = true; if(m.coat)G.Fleece.free(m); gl.deleteBuffer(m.buf); gl.deleteVertexArray(m.vao); if (m.ibuf) gl.deleteBuffer(m.ibuf); if (m.far) { gl.deleteVertexArray(m.far.vao); gl.deleteBuffer(m.far.ibuf); } if (m.ibufS) gl.deleteBuffer(m.ibufS); if (m.vaoS) gl.deleteVertexArray(m.vaoS); if (m.ibufL) gl.deleteBuffer(m.ibufL); if (m.vaoL) gl.deleteVertexArray(m.vaoL); if (m.ibufM) gl.deleteBuffer(m.ibufM); if (m.vaoM) gl.deleteVertexArray(m.vaoM); if (m.lodMesh) R.free(m.lodMesh); if (m.own && m.own === m.mesh) R.free(m.own); if (m.lbuf) gl.deleteBuffer(m.lbuf); if (m.lvao) gl.deleteVertexArray(m.lvao); };
// instanced: mesh + instance buffer (8 floats: x,y,z,rotY, scale, r,g,b)
function instVao(mesh, ib) {
  const vao = gl.createVertexArray(); gl.bindVertexArray(vao);
  gl.bindBuffer(gl.ARRAY_BUFFER, mesh.buf); bindLayout();
  gl.bindBuffer(gl.ARRAY_BUFFER, ib);
  gl.enableVertexAttribArray(4); gl.vertexAttribPointer(4, 4, gl.FLOAT, false, 32, 0); gl.vertexAttribDivisor(4, 1);
  gl.enableVertexAttribArray(5); gl.vertexAttribPointer(5, 4, gl.FLOAT, false, 32, 16); gl.vertexAttribDivisor(5, 1);
  gl.bindVertexArray(null); return vao;
}
/* v17.3 P13: an instance set (all the trees of one kind, all the herbs…) used to be drawn whole whenever any part of it was in view, in
   both the shadow pass and the main pass. Now each instance is tested against the current frustum and only the ones that could be seen
   are drawn — the picture is the same (compared pixel by pixel). A distance cut at the fog limit was tried too, but a far tree can still
   tint a pixel there, so it is left out. The shadow pass has its own buffer so the two passes never overwrite one buffer in a frame. */
function instDraw(s, shadow, cam, farArg) {
  let n = s.n, vao = s.vao;
  if (n > 8 && s.data && R.noInstCull !== true && R.noInstCull !== (shadow ? 'shadow' : 'main')) { // R.noInstCull = true / 'shadow' / 'main' switches it off (for comparing)
    const d = s.data, o = s.cdata || (s.cdata = new Float32Array(d.length)), bs = s.mesh.bs, br = (bs ? bs[3] + Math.hypot(bs[0], bs[2]) : 4), by = bs ? bs[1] : 0;
    n = 0; let n2 = 0; const lodD = !shadow && cam && s.lodMesh && R.lodDist && !R.noLod ? (s.lodDist || R.lodDist) : 0, lodD2 = lodD * lodD, o2 = lodD ? (s.cdata2 || (s.cdata2 = new Float32Array(d.length))) : null; const far = farArg || s.cullDist || (!shadow && cam && R.farK < 1 ? R_FAR : 0); // v18.6: with a shortened draw distance (phones) instances wholly beyond it (all fog) are skipped
    for (let i = 0, N = s.n; i < N; i++) {
      const b = i * 8, sc = d[b + 4] || 1, x = d[b], y = d[b + 1] + by * sc, z = d[b + 2], r = br * sc + 1.5; const dx = cam ? x - cam[0] : 0, dz = cam ? z - cam[2] : 0;
      const distance2 = dx * dx + dz * dz;
      let ok = !far || distance2 <= (far + r) * (far + r);
      if (ok) for (let p = 0; p < 24; p += 4) if (FR[p] * x + FR[p + 1] * y + FR[p + 2] * z + FR[p + 3] < -r) { ok = false; break; }
      if (ok) { if (lodD && distance2 > lodD2) { const q = n2 * 8; for (let k = 0; k < 8; k++) o2[q + k] = d[b + k]; n2++; } else { const q = n * 8; for (let k = 0; k < 8; k++) o[q + k] = d[b + k]; n++; } }
    }
    if (n2) { if (!s.ibufL) { s.ibufL = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, s.ibufL); gl.bufferData(gl.ARRAY_BUFFER, s.max * 32, gl.DYNAMIC_DRAW); s.vaoL = instVao(s.lodMesh, s.ibufL); }
      gl.bindBuffer(gl.ARRAY_BUFFER, s.ibufL); gl.bufferSubData(gl.ARRAY_BUFFER, 0, o2, 0, n2 * 8); gl.bindVertexArray(s.vaoL); gl.drawArraysInstanced(gl.TRIANGLES, 0, s.lodMesh.count, n2); s.dirty = true; } // the far ones, from the simplified mesh
    if (!n) return;
    if (shadow === 2) { if (!s.vaoM) { s.ibufM = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, s.ibufM); gl.bufferData(gl.ARRAY_BUFFER, s.max * 32, gl.DYNAMIC_DRAW); s.vaoM = instVao(s.mesh, s.ibufM); } vao = s.vaoM; gl.bindBuffer(gl.ARRAY_BUFFER, s.ibufM); } // (v70 the picture in the water)
    else if (shadow) { if (!s.vaoS) { s.ibufS = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, s.ibufS); gl.bufferData(gl.ARRAY_BUFFER, s.max * 32, gl.DYNAMIC_DRAW); s.vaoS = instVao(s.mesh, s.ibufS); } vao = s.vaoS; gl.bindBuffer(gl.ARRAY_BUFFER, s.ibufS); }
    else { gl.bindBuffer(gl.ARRAY_BUFFER, s.ibuf); s.dirty = true; } // the main buffer now holds this frame's subset, not the whole list
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, o, 0, n * 8);
  } else if (s.dirty && s.data) { gl.bindBuffer(gl.ARRAY_BUFFER, s.ibuf); gl.bufferSubData(gl.ARRAY_BUFFER, 0, s.data, 0, s.n * 8); s.dirty = false; }
  gl.bindVertexArray(vao); gl.drawArraysInstanced(gl.TRIANGLES, 0, s.mesh.count, n);
}
R.inst = function (mesh, max) {
  const ib = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, ib); gl.bufferData(gl.ARRAY_BUFFER, max * 32, gl.DYNAMIC_DRAW);
  const vao = instVao(mesh, ib);
  return { mesh, vao, ibuf: ib, max, n: 0, data: new Float32Array(max * 8), bs: [0, 0, 0, 1e6], shadow: true,
    set(list) { // list of [x,y,z,ry,s,r,g,b]
      const n = Math.min(list.length, this.max); let x0 = 1e9, z0 = 1e9, x1 = -1e9, z1 = -1e9, y = 0;
      for (let i = 0; i < n; i++) { const e = list[i]; this.data.set(e.length === 8 ? e : [e[0], e[1], e[2], e[3] || 0, e[4] || 1, e[5] === undefined ? 1 : e[5], e[6] === undefined ? 1 : e[6], e[7] === undefined ? 1 : e[7]], i * 8); if (e[0] < x0) x0 = e[0]; if (e[0] > x1) x1 = e[0]; if (e[2] < z0) z0 = e[2]; if (e[2] > z1) z1 = e[2]; y = e[1]; }
      this.n = n; gl.bindBuffer(gl.ARRAY_BUFFER, this.ibuf); gl.bufferSubData(gl.ARRAY_BUFFER, 0, this.data, 0, n * 8); this.dirty = false;
      const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2; this.bs = n ? [cx, y, cz, Math.hypot(x1 - cx, z1 - cz) + (this.mesh.bs[3] || 4) + 4] : [0, 0, 0, 0];
    } };
};
R.rainInit = function (count, box) {
  const q = []; const v = (x, y) => q.push(x, y, 0, 0, 1, 0, 1, 1, 1, 0, 0); v(-0.5, 0); v(0.5, 0); v(0.5, 1); v(-0.5, 0); v(0.5, 1); v(-0.5, 1);
  const g = R.inst(R.mesh(new Float32Array(q)), count); const r = rng(51); const arr = [];
  for (let i = 0; i < count; i++) arr.push([r() * box, r() * 16, r() * box, r(), 1, 1, 1, 1]);
  g.set(arr); g.box = box; R.rain = g;
};
R.grassInit = function (count, patch) {
  const mesh = R.mesh(R.bladeData); const g = R.inst(mesh, count); const r = rng(99); const arr = [];
  for (let i = 0; i < count; i++) arr.push([r() * patch, r() * patch, r(), r(), 1, 1, 1, 1]);
  // iA = (x, z, rnd, rnd) packed into first 4 floats
  g.set(arr.map(a => [a[0], a[1], a[2], a[3], 1, 1, 1, 1])); g.patch = patch; R.grass = g;
  // A short repeated patch can carry more bend segments than the far
  // meadow. The coordinates stay locked to the world while the eye moves.
  const n=Math.ceil(count*.18),fine=g.fine=R.inst(R.mesh(R.fineBlades),n);
  if(G.Vista){
    const k=Math.ceil(count*.029);
    const seed=g.seed=R.inst(R.mesh(G.Vista.oats()),k),a=rng(472);
    seed.patch=15.9;
    seed.set(Array.from({length:k},()=>[a()*seed.patch,a()*seed.patch,a(),a(),1,1,1,1]));
  }
  fine.patch=11.7;
  fine.set(Array.from({length:n},()=>[r()*fine.patch,r()*fine.patch,r(),r(),1,1,1,1]));
};
R.tex = function (w, h, data, fmt) {
  const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
  if (fmt === 'r16f') gl.texImage2D(gl.TEXTURE_2D, 0, gl.R16F, w, h, 0, gl.RED, gl.FLOAT, data);
  else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, data);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  return t;
};
R.texUpdate = function (t, w, h, data) { gl.bindTexture(gl.TEXTURE_2D, t); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, data); };
// particles buffer
R.fireInit = function (max) { const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, max * 32, gl.DYNAMIC_DRAW); const vao = gl.createVertexArray(); gl.bindVertexArray(vao); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 32, 0); gl.enableVertexAttribArray(2); gl.vertexAttribPointer(2, 4, gl.FLOAT, false, 32, 12); gl.enableVertexAttribArray(3); gl.vertexAttribPointer(3, 1, gl.FLOAT, false, 32, 28); gl.bindVertexArray(null); R.fireBuf = { buf, vao, max, data: new Float32Array(max * 8) }; };
R.ptsInit = function (max) {
  const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, max * 32, gl.DYNAMIC_DRAW);
  const vao = gl.createVertexArray(); gl.bindVertexArray(vao);
  gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 32, 0);
  gl.enableVertexAttribArray(2); gl.vertexAttribPointer(2, 4, gl.FLOAT, false, 32, 12);
  gl.enableVertexAttribArray(3); gl.vertexAttribPointer(3, 1, gl.FLOAT, false, 32, 28);
  gl.bindVertexArray(null); R.ptsBuf = { buf, vao, max, data: new Float32Array(max * 8) };
};

// frustum
const FR = new Float32Array(24);
function frustum(m) {
  const p = [[m[3] + m[0], m[7] + m[4], m[11] + m[8], m[15] + m[12]], [m[3] - m[0], m[7] - m[4], m[11] - m[8], m[15] - m[12]],
    [m[3] + m[1], m[7] + m[5], m[11] + m[9], m[15] + m[13]], [m[3] - m[1], m[7] - m[5], m[11] - m[9], m[15] - m[13]],
    [m[3] + m[2], m[7] + m[6], m[11] + m[10], m[15] + m[14]], [m[3] - m[2], m[7] - m[6], m[11] - m[10], m[15] - m[14]]];
  for (let i = 0; i < 6; i++) { const l = Math.hypot(p[i][0], p[i][1], p[i][2]); FR[i * 4] = p[i][0] / l; FR[i * 4 + 1] = p[i][1] / l; FR[i * 4 + 2] = p[i][2] / l; FR[i * 4 + 3] = p[i][3] / l; }
}
function visible(bs, mm) {
  let x = bs[0], y = bs[1], z = bs[2];
  if (mm) { const tx = mm[0] * x + mm[4] * y + mm[8] * z + mm[12], ty = mm[1] * x + mm[5] * y + mm[9] * z + mm[13], tz = mm[2] * x + mm[6] * y + mm[10] * z + mm[14]; x = tx; y = ty; z = tz; }
  const r = bs[3] * (mm ? Math.max(Math.hypot(mm[0], mm[1], mm[2]), 1) : 1);
  for (let i = 0; i < 6; i++) if (FR[i * 4] * x + FR[i * 4 + 1] * y + FR[i * 4 + 2] * z + FR[i * 4 + 3] < -r) return false;
  return true;
}
R.visible = visible;
let R_FAR = 172; R.FAR = R_FAR; R.farK = 1; R.setFarK = k => { k = Math.max(0.5, Math.min(1, k)); if (k === R.farK) return; R.farK = k; R_FAR = 172 * k; R.FAR = R_FAR; }; // v18.6: phones draw less far (the full-fog band moves in with it, so the picture stays consistent) // v16.6 draw distance: beyond it the fog is total, so nothing is drawn
function farOff(m, c, d) { const b = m.bs, x = b[0] - c[0], z = b[2] - c[2], r = d + b[3]; return x * x + z * z > r * r; }
/* v48 the still things in the picture, once a frame and the near ones first: what stands behind them is then skipped by the depth test. (It used to be worked out four times.) */
const openSight = (P, S) => { if (P.U.uSight) { const q = S.sight; gl.uniform4f(P.U.uSight, q ? q[0] : 0, q ? q[1] : 0, q ? q[2] : 0, q ? q[3] : 0); } };
const SEEN = [], byDist = (a, b) => a._sd - b._sd; function seenStatics(S) { SEEN.length = 0; const L = S.statics, c = S.cam; for (let i = 0; i < L.length; i++) { const m = L[i]; if (farOff(m, c, m.cullDist || R_FAR) || !visible(m.bs)) continue; const b = m.bs, x = b[0] - c[0], y = b[1] - c[1], z = b[2] - c[2]; m._sd = Math.sqrt(x * x + y * y + z * z) - b[3]; SEEN.push(m); } return SEEN.sort(byDist); }

/* v69 the (at most six) pieces of road nearest to the eye, for the ground shader */
const WAYB = new Float32Array(24); let wayN = 0, wayX = 1e9, wayZ = 0, wayL = null;
function waysNear(S) { const L = G.WAYS, t = S.target || S.cam; if (!L || !t) return 0; const x = t[0], z = t[2]; if (wayL === L && Math.hypot(x - wayX, z - wayZ) < 1.5) return wayN; wayL = L; wayX = x; wayZ = z;
  const C = []; for (const r of L) for (let i = 0; i < r.length - 1; i++) { const a = r[i], b = r[i + 1], vx = b[0] - a[0], vz = b[1] - a[1], k = clamp(((x - a[0]) * vx + (z - a[1]) * vz) / (vx * vx + vz * vz), 0, 1), d = Math.hypot(x - a[0] - vx * k, z - a[1] - vz * k); if (d < 45) C.push([d, a[0], a[1], b[0], b[1]]); }
  C.sort((p, q) => p[0] - q[0]); wayN = Math.min(6, C.length); for (let i = 0; i < wayN; i++) for (let j = 0; j < 4; j++) WAYB[i * 4 + j] = C[i][j + 1]; return wayN; }
R.skyOn = !/[?&]sky=0\b/.test(location.search); R.fogX = R.skyOn ? [0.6, 0.03] : [0, 0]; R.cloudSh = R.skyOn ? 1 : 0; // v18.3 P10: ?sky=0 = the old look
const VP = m4(), V = m4(), PR = m4(), IVP = m4(), LV = m4(), LP = m4(), LVP = m4(), IDM = m4();
R.VP = VP; R.LVP = LVP; R.V = V; R.PR = PR;
/* v63 the model of the air (js/world.js G.Atmo → env.atm) for every program that asks: S, A = the rim of the sky toward the light and away from it (A.a: the shadow of the earth
   after sunset), X = how fast each colour is lost with distance (a: mist in the low land), L = warmer light on faces turned to the low sun's side of the sky (a: the glow of
   haze round the sun). Off (the old formulas) in the dream and vision lands and wherever a mood paints its own sky; under a roof only the distance keeps it. */
function setAtm(u, S) {
  if (!u.uAtmS && !u.uAtmX && !u.uAtmL && !u.uRoad) return;
  const e = S.env, a = GFX.on && GFX.atmo && e.atm && !(S.cam && S.cam[0] > 1500) ? e.atm : null;
  if (u.uAtmS) { if (a) gl.uniform4f(u.uAtmS, a.s[0], a.s[1], a.s[2], 1); else gl.uniform4f(u.uAtmS, 1, 1, 1, 0); }
  if (u.uAtmA) { if (a) gl.uniform4f(u.uAtmA, a.a[0], a.a[1], a.a[2], a.es); else gl.uniform4f(u.uAtmA, 1, 1, 1, 0); }
  if (u.uAtmX) { if (a) gl.uniform4f(u.uAtmX, a.x[0], a.x[1], a.x[2], a.mist); else gl.uniform4f(u.uAtmX, 1, 1, 1, 0); }
  if (u.uRoad) gl.uniform1f(u.uRoad, a ? clamp(a.low * (0.55 + 0.45 * Math.min(1, a.halo)) * GFX.road, 0, 1) : 0);
  if (u.uAtmL) { if (a) { const d = e.sunDir, q = (1 - (R.gfxRoom || 0) * GFX.room) / Math.max(0.25, Math.hypot(d[0], d[2])); gl.uniform4f(u.uAtmL, a.w[0] * q, a.w[1] * q, a.w[2] * q, a.halo); } else gl.uniform4f(u.uAtmL, 0, 0, 0, 0); }
}
const NOBED = new Float32Array(8);
function setCommon(P, S) {
  if (P.U.uFootL) {
    const l = S.footL, r = S.footR;
    if (l && r) {
      gl.uniform3f(P.U.uFootL, l[12], l[13], l[14]);
      gl.uniform3f(P.U.uFootR, r[12], r[13], r[14]);
    } else {
      gl.uniform3f(P.U.uFootL, 0, -10000, 0);
      gl.uniform3f(P.U.uFootR, 0, -10000, 0);
    }
  }
  const u = P.U;
  if (u.uVP) gl.uniformMatrix4fv(u.uVP, false, VP);
  if (u.uShadowVP) gl.uniformMatrix4fv(u.uShadowVP, false, LVP);
  if (u.uCamPos) gl.uniform3fv(u.uCamPos, S.cam);
  if (u.uSunDir) gl.uniform3fv(u.uSunDir, S.env.sunDir);
  if (u.uSunCol) gl.uniform3fv(u.uSunCol, S.env.sunCol);
  if (u.uSkyAmb) gl.uniform3fv(u.uSkyAmb, S.env.skyAmb);
  if (u.uGndAmb) gl.uniform3fv(u.uGndAmb, S.env.gndAmb);
  if (u.uFl) { const f = S.fl; if (f) gl.uniform4f(u.uFl, 1, f[0], f[1], f[2]); else gl.uniform4f(u.uFl, 0, 0, 0, 0); if (u.uBed) gl.uniform4fv(u.uBed, f ? S.bed : NOBED);
    if (u.uFlS) { const q = f && f[1] > 0 && R.fsh ? R.fsh : null; gl.activeTexture(gl.TEXTURE15); gl.bindTexture(gl.TEXTURE_2D, q ? q.C : R.noiseTex); gl.activeTexture(gl.TEXTURE0); gl.uniform1i(u.uFlS, 15); if (q) { gl.uniform4fv(u.uFlA, q.a); gl.uniform4fv(u.uFlB, q.b); gl.uniform4fv(u.uFlW, q.w); } } }
  if (u.uPtN) { gl.uniform1i(u.uPtN, S.ptN || 0); if (S.ptN) { gl.uniform4fv(u.uPt, S.pt); gl.uniform3fv(u.uPtC, S.ptC); if (u.uPtK && S.ptK) gl.uniform3fv(u.uPtK, S.ptK); } }
  if (u.uFogCol) gl.uniform3fv(u.uFogCol, S.env.fogCol);
  if (u.uFogDen) gl.uniform1f(u.uFogDen, S.env.fogDen);
  if(u.uFibre){gl.activeTexture(gl.TEXTURE8);gl.bindTexture(gl.TEXTURE_2D,R.fibreTex);gl.activeTexture(gl.TEXTURE0);gl.uniform1i(u.uFibre,8);}
  if(u.uFab){gl.activeTexture(gl.TEXTURE12);gl.bindTexture(gl.TEXTURE_2D,R.fabTex||R.noiseTex);gl.activeTexture(gl.TEXTURE0);gl.uniform1i(u.uFab,12);gl.uniform1f(u.uWeave,GFX.on&&R.fabTex?GFX.weave:0);}
  if(u.uLandT){gl.activeTexture(gl.TEXTURE9);gl.bindTexture(gl.TEXTURE_2D_ARRAY,R.landTex||R.dummyArr());gl.activeTexture(gl.TEXTURE0);gl.uniform1i(u.uLandT,9);gl.uniform4f(u.uLand,GFX.on&&R.landTex?GFX.land*(S.cam&&S.cam[0]>1500?GFX.dream:1):0,S.water?.level??-1000,R.shadowOne?1.3:0,0);} // (z: the lowest tier keeps it to the nearest ground)
  if(u.uTuft){const o=GFX.on?1:0;gl.uniform2f(u.uTuft,o*GFX.clump,o*GFX.gust);}
  if(u.uGust)gl.uniform1f(u.uGust,GFX.on?GFX.gust:0);
  if(u.uLens)gl.uniform1f(u.uLens,GFX.on?GFX.lens:0);
  if(u.uWood)gl.uniform1f(u.uWood,GFX.on?GFX.wood:0);
  if(u.uCoverage)gl.uniform1f(u.uCoverage,R.a2c?1:0);
  if(u.uValley)gl.uniform1f(u.uValley,S.air||0);
  if (u.uGfxA || u.uGfxB || u.uGfxC) { const g = GFX, on = g.on ? 1 : 0, dk = S.cam && S.cam[0] > 1500 ? g.dream : 1; // v61 the look table (top of this file); the dream and vision lands (x > 1500) keep most of the light their moods were painted with
    if (u.uGfxA) gl.uniform4f(u.uGfxA, on * g.shade * dk, on * g.bounce * dk, on * g.flat, on * g.ground * dk);
    if (u.uGfxB) gl.uniform4f(u.uGfxB, on * g.cel * dk, on * g.rim, on * g.room * (R.gfxRoom || 0), on * g.grass * dk);
    if (u.uGfxC) gl.uniform4f(u.uGfxC, g.sGain, g.sViolet, g.sVeil, g.bK); }
  setAtm(u, S);
  if (u.uGfxD) { const g = GFX, on = g.on ? 1 : 0, dk = S.cam && S.cam[0] > 1500 ? g.dream : 1; gl.uniform4f(u.uGfxD, on * g.water, on * g.air * dk, on * g.caustic, 1 - (S.env.night || 0)); } // v62 (z: the net of light in the water; the grass has its own uniform)
  if(u.uSurface)gl.uniform1f(u.uSurface,S.water?.level??-1000);
  if (u.uFogX) gl.uniform3f(u.uFogX, R.fogX[0], R.fogX[1], R.farK); // v18.3 P10 (R.fogX = [0, 0] switches the new fog off)
  if(u.uBreeze){
    if(S.breeze)gl.uniform4fv(u.uBreeze,S.breeze);
    else gl.uniform4f(u.uBreeze,.905,.425,S.time||0,S.env.wind||1);
  }
  if (u.uSand) { const g = GFX, on = g.on && !S.indoor ? (S.cam && S.cam[0] > 1500 ? 0 : 1) : 0, w = S.env.wind || 1; gl.uniform4f(u.uSand, on * g.sand2, on * g.flow * clamp(0.34 + (w - 0.8) * 0.5, 0, 1) * (1 - Math.min(1, (S.rain || 0) * 3)), on * g.edge, 0); gl.uniform4f(u.uSandK, S.gust || 0, R.waterLite || R.shadowOne ? 0 : 1, 0, 0); } // v72
  if (u.uTurf) { const on = GFX.on && !S.indoor && !(S.cam && S.cam[0] > 1500) ? GFX.turf : 0; gl.uniform1f(u.uTurf, on); const n = on ? waysNear(S) : 0; gl.uniform1i(u.uWayN, n); if (n) gl.uniform4fv(u.uWay, WAYB); } // v69
  if (u.uCloudLo) gl.uniform1f(u.uCloudLo, R.cloudLo ? 1 : 0); // v18.11 phones: one noise layer instead of two
  if (u.uCloudSh) { const cs = GFX.on && GFX.cshadow && R.skyOn && !S.indoor; gl.uniform1f(u.uCloudSh, cs ? 2 + Math.min(1, (S.env.cloud || 0) * 1.1) * GFX.cshadow : R.cloudSh * Math.min(1, (S.env.cloud || 0) * 1.2)); } /* v65 on every tier: the lowest pays one noise fetch (uCloudLo) */
  if (u.uTime) gl.uniform1f(u.uTime, S.time);
  if (u.uWind) gl.uniform1f(u.uWind, S.env.wind);
  if (u.uShadowOn) gl.uniform1f(u.uShadowOn, R.shadowSize && S.shadowOn ? 1 : 0);
  if (u.uShadowTexel) gl.uniform1f(u.uShadowTexel, 0.75 / (R.shadowSize || 1024));
  if (u.uShadow) { gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, R.shadowTex || R.dummyShadow()); gl.uniform1i(u.uShadow, 0); }
  if (u.uShadowD) { gl.activeTexture(gl.TEXTURE5); gl.bindTexture(gl.TEXTURE_2D, R.shadowTex || R.dummyShadow()); gl.bindSampler(5, R.shadowSamp()); gl.uniform1i(u.uShadowD, 5); gl.activeTexture(gl.TEXTURE0); } // v64 (unit 5 is nobody else's)
  if (u.uShK) { const g = GFX, sz = R.shadowSize || 1024, e2 = 2 * (R.shadowExtNow || S.shadowExt || 30), pen = g.pen || 0; // v64 the soft shadow's numbers, in the map's own measure (1 = the whole width of the map)
    if (!(g.on && g.soft > 0)) gl.uniform4f(u.uShK, 0, 0, 0, 0);
    else gl.uniform4f(u.uShK, R.shadowOne ? 1 : R.shadowSamp() && pen > 0 ? 3 : 2, 1.25 / sz, 259 * 0.05 * pen / e2, Math.max(1.25 / sz, Math.min(0.34 * Math.max(pen, 0.4) / e2, (sz >= 2048 ? 5 : 3.2) * Math.max(pen, 0.4) / sz))); } // (the widest stays a few texels: a wider disc cannot be kept free of grain with a dozen taps)
  if (u.uMir) gl.uniform1f(u.uMir, GFX.on ? GFX.mirror : 0);
  if (u.uGlo) gl.uniform1f(u.uGlo, GFX.on ? GFX.gloss || 0 : 0);
  if (u.uGfxN) gl.uniform1f(u.uGfxN, GFX.on && GFX.moonCool ? 0.58 * GFX.moonCool * smooth(0.45, 0.85, S.env.night || 0) * (1 - Math.min(1, R.gfxRoom || 0)) : 0); /* (not under a roof: there the lamp colours the floor) */
  if (u.uGfxE) { const g = GFX, on = g.on ? 1 : 0; gl.uniform4f(u.uGfxE, on * g.fringe, on, on && g.lamp && S.ptK ? 1 + (g.fireSoft || 0) : 0, on && g.moonSh ? Math.max(0.5 * clamp(((S.env.night || 0) - 0.5) / 0.4, 0, 1), 1 - clamp(Math.abs((S.env.night || 0) - 0.5) / 0.14, 0, 1)) : 0); /* (and where the sun hands over to the moon, night = 0.5, the shadows are gone for a moment: their turn to the other side is not seen) */ }
  if (u.uShN) { const d = S.env.sunDir; gl.uniform4f(u.uShN, d[0], d[1], d[2], GFX.on && GFX.soft > 0 && R.shadowSize ? 2 * 2 * (R.shadowExtNow || S.shadowExt || 30) / R.shadowSize : 0); }
  if (u.uLeaf) { gl.activeTexture(gl.TEXTURE6); gl.bindTexture(gl.TEXTURE_2D, R.leafTex); gl.activeTexture(gl.TEXTURE0); gl.uniform1i(u.uLeaf, 6); gl.uniform1f(u.uA2C, R.a2c ? 1 : 0); }
  if (u.uCamR) { gl.uniform3f(u.uCamR, V[0], V[4], V[8]); gl.uniform3f(u.uCamU, V[1], V[5], V[9]); }
  if (u.uTint) gl.uniform3f(u.uTint, 1, 1, 1);
  if (u.uEmis) gl.uniform3f(u.uEmis, 0, 0, 0);
  if (u.uModel) gl.uniformMatrix4fv(u.uModel, false, IDM);
}
R.shadowSamp = function () { // v64 a second way to read the shadow map: its plain depth, unfiltered (WebGL2 sampler object; the map itself keeps its compare)
  if (R._ss !== undefined) return R._ss; let s = null; try { s = gl.createSampler(); gl.samplerParameteri(s, gl.TEXTURE_MIN_FILTER, gl.NEAREST); gl.samplerParameteri(s, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
    gl.samplerParameteri(s, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.samplerParameteri(s, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); gl.samplerParameteri(s, gl.TEXTURE_COMPARE_MODE, gl.NONE); } catch (e) { s = null; }
  return R._ss = s; };
R.dummyShadow = function () {
  if (R._ds) return R._ds; const t = R._ds = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
  gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, 1, 1);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
  return t;
};
/* v18.6: only things that could throw a shadow into the map's ±ext square are drawn: a caster of height h at horizontal distance D from the focus reaches it only if h ≥ D·tan(sun height),
   so with ~16 m the tallest caster that matters, D ≤ ext·1.42 + 16/tan(sun) (cells wholly beyond that are skipped; R.noShadowFar = true draws them all, for comparing) */
function shFarOf(sd, ext) { const sunH = Math.hypot(sd[0], sd[2]); return R.noShadowFar ? 0 : Math.min(150, ext * 1.42 + 16 * sunH / Math.max(sd[1], 0.08)); }
/* v66 the lowest tier: of what moves only the near and the not-too-small things in front of the lens cast (a street used to draw 150 pieces into the map in every frame, twice the picture itself) */
function lowSkip(S, x, z, r) { if (!R.shadowOne) return false; const fx = x - S.focus[0], fz = z - S.focus[2], q = fx * fx + fz * fz; if (q > 121) return true; if (r !== undefined && r < (q > 16 ? 0.45 : 0.16)) return true; const tx = S.target[0] - S.cam[0], tz = S.target[2] - S.cam[2]; return (x - S.cam[0]) * tx + (z - S.cam[2]) * tz < -3 * Math.hypot(tx, tz); }
/* whose shadow can be seen at all: the body and the whole way its shadow falls, against the lens. Used only for the casters that are drawn anew every frame; the kept map holds everyone, for the eye may turn before it is drawn again */
const FC = new Float32Array(20); let fcOn = false, fcx = 0, fcy = 0, fcz = 0;
function castLens(S, m) { fcOn = GFX.castLens !== 0; if (!fcOn) return; const sd = S.env.sunDir, k = Math.min(64, 7 / Math.max(0.05, sd[1])); fcx = -sd[0] * k; fcy = -sd[1] * k; fcz = -sd[2] * k; const a = S.cam, g = -((S.focus && S.focus[1]) || 0);
  for (let i = 0; i < 5; i++) { const q = i >> 1, w = i & 1 ? -1 : 1, x = m[3] + w * m[q], y = m[7] + w * m[4 + q], z = m[11] + w * m[8 + q], d = m[15] + w * m[12 + q], l = Math.hypot(x, y, z) || 1; FC[i * 4] = x / l; FC[i * 4 + 1] = y / l; FC[i * 4 + 2] = z / l; FC[i * 4 + 3] = d / l; } }
function castSeen(x, y, z, r) { if (!fcOn) return true; const k = 1 + r * 0.5; /* (tall things throw longer shadows) */ for (let i = 0; i < 20; i += 4) { const d = FC[i] * x + FC[i + 1] * y + FC[i + 2] * z + FC[i + 3], e = (FC[i] * fcx + FC[i + 1] * fcy + FC[i + 2] * fcz) * k; if (d < -r - 0.5 && d + e < -r - 0.5) return false; } return true; }
function castDyn(d) { const b = d.mesh.bs, m = d.m; if (!fcOn || !b) return true; return castSeen(m[0] * b[0] + m[4] * b[1] + m[8] * b[2] + m[12], m[1] * b[0] + m[5] * b[1] + m[9] * b[2] + m[13], m[2] * b[0] + m[6] * b[1] + m[10] * b[2] + m[14], b[3] * Math.max(1, Math.hypot(m[0], m[1], m[2]))); }
function shadowMovers(S, SV, P) { for (const d of S.dyn) if (d.shadow !== false && !d.mesh.leaf && castDyn(d) && !lowSkip(S, d.m[12], d.m[14], d.mesh.bs ? d.mesh.bs[3] * Math.hypot(d.m[0], d.m[1], d.m[2]) : 1) && visible(d.mesh.bs, d.m)) { gl.uniformMatrix4fv(P.U.uModel, false, d.m); gl.bindVertexArray(d.mesh.vao); R.draw(d.mesh); } }
const NO_FACE_WARP = [0, 0, 0, 0], ROCK0 = [0.6, 0.5, 0.42];
function skinBones(P, k) {
  gl.uniformMatrix4fv(P.U.uBones, false, k.bones);
  { const b = k.body; if (P.U.uBody) { if (b) { gl.uniform4f(P.U.uBody, b[0], b[1], b[2], b[3]); if (P.U.uPlain) gl.uniform1f(P.U.uPlain, b[3] > 0.75 ? 1 : 0); if (P.U.uBald) gl.uniform1f(P.U.uBald, b[6] || 0); gl.uniform2f(P.U.uHair, b[4], b[5]); } else { gl.uniform4f(P.U.uBody, 0, 0, 0, 0); if (P.U.uPlain) gl.uniform1f(P.U.uPlain, 0); if (P.U.uBald) gl.uniform1f(P.U.uBald, 0); gl.uniform2f(P.U.uHair, 0, 0); } } }
  const sleeve=k.mesh.folkUV || 0;
  if(P.sleeve!==sleeve)gl.uniform1f(P.U.uSleeve,P.sleeve=sleeve);
  if (P.U.uCurl) gl.uniform2f(P.U.uCurl, k.curl || 0, k.handK || 1);
  { const w = k.sway; if (w) { gl.uniform4f(P.U.uSway, w.x, w.y, w.z, w.f); gl.uniform1f(P.U.uSwirl, w.s); } else { gl.uniform4f(P.U.uSway, 0, 0, 0, 0); gl.uniform1f(P.U.uSwirl, 0); } }
  const warp = k.faceWarp;
  if (P.faceWarp === warp) return;
  gl.uniform4fv(P.U.uFaceContour, warp ? warp.head : NO_FACE_WARP);
  gl.uniform4fv(P.U.uFaceFeatures, warp ? warp.features : NO_FACE_WARP);
  gl.uniform4fv(P.U.uFaceEyes, warp ? warp.eyes : NO_FACE_WARP);
  P.faceWarp = warp;
}
function shadowSkinned(S, SV) { const P = R.P.dSkin; gl.useProgram(P.p); setCommonDepth(P, SV);
  for (const k of S.skinned) { if (k.shadow === false || (k.bs && (lowSkip(S, k.bs[0], k.bs[2]) || !visible(k.bs) || !castSeen(k.bs[0], k.bs[1], k.bs[2], k.bs[3] + 0.6)))) continue; const mm = k.meshS || k.mesh.far || k.mesh; skinBones(P, k); gl.bindVertexArray(mm.vao); R.draw(mm); } } /* v18.94 k.meshS: a coarser body for the shadow pass */
/* the people and animals of a picture; mir = metres: only those that near, without fleece and loose locks (for the picture in the water) */
function drawPeople(S, mir) {
  let P = R.P.skin; if (mir) mirrorUse(P, S); else { gl.useProgram(P.p); setCommon(P, S); }
  if (mir) for (const k of S.skinned) { k.cull = k.sight > .5 || !k.bs || Math.hypot(k.bs[0] - S.cam[0], k.bs[2] - S.cam[2]) > mir || !visible(k.bs); k.mm = k.mesh.far || k.mesh; }
  else for (const k of S.skinned) { k.cull = k.sight>.982 || !!(k.bs && !visible(k.bs)); k.mm = k.mesh.far && k.bs && Math.hypot(k.bs[0] - S.cam[0], k.bs[1] - S.cam[1], k.bs[2] - S.cam[2]) * S.fov > 8 * k.mesh.bs[3] ? k.mesh.far : k.mesh; }
  let nTex = 0;
  for (const k of S.skinned) {
    if (k.cull) continue; if (k.tex) { nTex++; continue; } skinBones(P, k);
    if (k.tint) gl.uniform3fv(P.U.uTint, k.tint); if (k.emis) gl.uniform3fv(P.U.uEmis, k.emis);
    if ((k.sight || k.gone) && P.U.uGone) gl.uniform1f(P.U.uGone, k.sight ? -k.sight : k.gone);
    const hide = k.mesh.coat || k.mesh.hide;
    gl.uniform1f(P.U.uFleece,hide?1/hide.H:0);
    if(hide) gl.uniform4fv(P.U.uPelt,hide.dye);
    if(k.brush)gl.uniform4fv(P.U.uBrush,k.brush);
    gl.bindVertexArray(k.mm.vao);
    if(k.mesh.coat&&!mir) G.Fleece.draw(k,S); else R.draw(k.mm);
    if(k.brush)gl.uniform4f(P.U.uBrush,0,0,0,0);
    if ((k.gone || k.sight) && P.U.uGone) gl.uniform1f(P.U.uGone, 0);
    if (k.tint) gl.uniform3f(P.U.uTint, 1, 1, 1); if (k.emis) gl.uniform3f(P.U.uEmis, 0, 0, 0);
  }
  if (nTex) { // v19 textured GLB characters: the same cel shading, colour from their texture (unit 3)
    P = R.P.skinTex; if (mir) mirrorUse(P, S); else { gl.useProgram(P.p); setCommon(P, S); } gl.uniform1i(P.U.uTex, 3);
    gl.activeTexture(gl.TEXTURE4); gl.bindTexture(gl.TEXTURE_2D_ARRAY, R.folkMask || R.dummyArr()); gl.uniform1i(P.U.uMask, 4);
    if (P.U.uGfxSkin) gl.uniform1f(P.U.uGfxSkin, GFX.skin); if (R.folkRef) { gl.uniform3fv(P.U.uRefS, R.folkRef.s); gl.uniform4fv(P.U.uRefL, R.folkRef.l); } let re = -1;
    gl.activeTexture(gl.TEXTURE3);
    for (const k of S.skinned) {
      if (k.cull || !k.tex) continue; skinBones(P, k); gl.bindTexture(gl.TEXTURE_2D, k.tex); if (P.clean !== (k.mesh.folkUV || 0)) gl.uniform1f(P.U.uClean, P.clean = k.mesh.folkUV || 0);
      const rc = k.rc && R.folkMask ? k.rc : null; if (rc || re !== 0) { gl.uniform1f(P.U.uRe, rc ? 1 : 0); re = rc ? 1 : 0; }
      const fx = k.fx && R.folkMask ? k.fx : null; gl.uniform1f(P.U.uFx, fx ? 1 + (fx.tear || 0) : 0);
      if (fx) { gl.uniform4fv(P.U.uFx0, fx.f0); gl.uniform4fv(P.U.uFx1, fx.f1); gl.uniform1f(P.U.uShut, fx.shut || 0); gl.uniform1f(P.U.uMou, fx.mou === undefined ? 0.16 : fx.mou); gl.uniform3fv(P.U.uBrowC, fx.brow); gl.uniform3fv(P.U.uEyeC, fx.eye); }
      if (rc) { gl.uniform3fv(P.U.uRcSkin, rc.skin); gl.uniform3fv(P.U.uRcHair, rc.hair); gl.uniform3fv(P.U.uRcCoatA, rc.coatA); gl.uniform3fv(P.U.uRcCoatB, rc.coatB);
        gl.uniform3fv(P.U.uRcCloth, rc.cloth); gl.uniform3fv(P.U.uRcLeath, rc.leath); gl.uniform3fv(P.U.uRcRosy, rc.rosy); gl.uniform4fv(P.U.uRcK, rc.k); }
      if (k.tint) gl.uniform3fv(P.U.uTint, k.tint); if (k.emis) gl.uniform3fv(P.U.uEmis, k.emis);
      if (k.sight && P.U.uGone)gl.uniform1f(P.U.uGone,-k.sight);
      gl.bindVertexArray(k.mesh.vao); R.draw(k.mesh);
      if(!mir&&k.mesh.locks&&!(k.body&&(k.body[4]>.43||k.body[6]>.1))&&k.bs&&
        Math.hypot(k.bs[0]-S.cam[0],k.bs[1]-S.cam[1]+.62,k.bs[2]-S.cam[2])*S.fov<2.65){
        gl.disable(gl.CULL_FACE);gl.bindVertexArray(k.mesh.locks.vao);
        R.draw(k.mesh.locks);gl.enable(gl.CULL_FACE);
      }
      if (k.sight && P.U.uGone)gl.uniform1f(P.U.uGone,0);
      if (k.tint) gl.uniform3f(P.U.uTint, 1, 1, 1); if (k.emis) gl.uniform3f(P.U.uEmis, 0, 0, 0);
    }
    gl.activeTexture(gl.TEXTURE0);
  }
}
function drawSky(S) {
  const env = S.env, P = R.P.sky; gl.useProgram(P.p); gl.depthMask(false);
  gl.uniformMatrix4fv(P.U.uInvVP, false, IVP); gl.uniform3fv(P.U.uCamPos, S.cam); gl.uniform3fv(P.U.uSunDir, env.sunDir); gl.uniform3fv(P.U.uSunCol, env.sunCol);
  gl.uniform3fv(P.U.uTop, env.skyTop); gl.uniform3fv(P.U.uHor, env.skyHor); gl.uniform3fv(P.U.uGround, env.fogCol); gl.uniform3fv(P.U.uCloudCol, env.cloudCol);
  setAtm(P.U, S);
  if (P.U.uGfxS) { const g = GFX, on = g.on ? 1 : 0, dk = S.cam && S.cam[0] > 1500 ? g.dream : 1; gl.uniform4f(P.U.uGfxS, on * g.cloud * dk, on * g.air * dk, on && g.hours && env.swap !== undefined ? env.swap : 1, on * g.skies * (dk < 1 ? 0 : 1)); }
  gl.uniform1f(P.U.uTime, S.time); gl.uniform1f(P.U.uNight, env.night); gl.uniform1f(P.U.uCloud, env.cloud); gl.uniform1f(P.U.uFlash, env.flash || 0);
  gl.bindVertexArray(R.fs.vao); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.depthMask(true);
}
function drawFlames(S) { let P;
  if (S.flames && S.flames.n && R.noiseTex) { // v66 (js/firesim.js gathers them; the puffs, embers and the glow are laid over it below)
    if (!R.noVao) R.noVao = gl.createVertexArray(); P = R.ready(R.P.flame); gl.useProgram(P.p); gl.uniformMatrix4fv(P.U.uVP, false, VP); gl.uniform4fv(P.U.uF, S.flames.f); gl.uniform4f(P.U.uFs, S.flames.t, S.flames.wx, S.flames.wz, 1); gl.uniform3f(P.U.uCam, S.cam[0], S.cam[1], S.cam[2]); if (P.U.uNoise) gl.uniform1i(P.U.uNoise, 7);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false); gl.disable(gl.CULL_FACE); gl.bindVertexArray(R.noVao); gl.drawArraysInstanced(gl.TRIANGLES, 0, 6, S.flames.n); gl.depthMask(true); gl.disable(gl.BLEND); gl.enable(gl.CULL_FACE); }
}
/* ------------------------------------------------------------------ v70 what lies mirrored on the water
   The scene is drawn once more as the water sees it, from the eye's place under the surface, into a small picture of its own (phones: about a third of the screen, every second
   frame); FS_WATER lays it on the surface, bent by the ripples. Only when water is really in sight (rays over the river, the corners of the pools, and a query that tells whether
   any of it reached the screen lately), only the part of the picture the water covers, without grass, ink lines and fine detail, with the far, simple copies of things. */
const MIR = R.mir = { k: 0.5, rate: 1, far: 120, men: 30, lod: 18, on: 0, lev: 0, body: -1, x0: -1, y0: -1, x1: 1, y1: 1, VP: m4(), n: 0, hold: 0, last: [0, -1e9, 0], q: [], seen: [1, 1, 1, 1], w: 0, h: 0, draws: 0 };
const STREAM = [0.04, -0.26, 0.85]; // the Nile runs north (−z)
const MV = m4(), MP = m4(), SAV = [m4(), m4(), m4()], MC = [0, 0, 0], MDIST = [2.5, 4, 6, 9, 13, 19, 28, 42, 64, 100, 150];
function mirrorFind(S) { // which water, and where on the screen
  const c = S.cam, m = VP; let body = -1, best = 0;
  const box = { x0: 9, y0: 9, x1: -9, y1: -9, n: 0 }, put = (x, y, z, o) => { const w = m[3] * x + m[7] * y + m[11] * z + m[15]; if (w < 0.1) return 0; const X = (m[0] * x + m[4] * y + m[8] * z + m[12]) / w, Y = (m[1] * x + m[5] * y + m[9] * z + m[13]) / w; o[0] = X; o[1] = Y; return w; };
  const take = (b, lev, x0, y0, x1, y1, k) => { x0 = Math.max(-1, x0); y0 = Math.max(-1, y0); x1 = Math.min(1, x1); y1 = Math.min(1, y1); const a = (x1 - x0) * (y1 - y0) * k * (MIR.body === b && Math.abs(MIR.lev - lev) < 0.05 ? 1.6 : 1); if (x1 <= x0 || y1 <= y0 || a <= best) return; best = a; body = b; MIR.nl = lev; MIR.x0 = x0; MIR.y0 = y0; MIR.x1 = x1; MIR.y1 = y1; };
  const w = S.water, o = MIRO;
  if (w && w.mesh && c[1] > w.level + 0.05) {
    const L = w.level, yaw = Math.atan2(-V[2], -V[10]) /* (the way the lens looks, seen from above) */, hw = Math.min(1.5, Math.atan(1 / PR[0]) * (1 + 1.6 * Math.abs(V[6]))); let n = 0, cols = 0;
    for (let i = 0; i <= 10; i++) { const a = yaw + (i / 5 - 1) * hw, sx = Math.sin(a), sz = Math.cos(a); let hit = 0, py = -9, was = false;
      for (let j = 0; j < MDIST.length; j++) { const d = MDIST[j], x = c[0] + sx * d, z = c[2] + sz * d, W = put(x, L, z, o); if (!W) { py = -1.2; was = false; continue; } const inn = Math.abs(o[0]) < 1.08 && Math.abs(o[1]) < 1.08, wet = (inn || was) && (!w.has || w.has(x, z));
        if (wet) { hit = 1; n++; box.x0 = Math.min(box.x0, o[0]); box.x1 = Math.max(box.x1, o[0]); box.y0 = Math.min(box.y0, o[1], py > -8 ? py : o[1]); box.y1 = Math.max(box.y1, o[1]); if (j + 1 < MDIST.length) { const d2 = MDIST[j + 1]; if (put(c[0] + sx * d2, L, c[2] + sz * d2, o)) box.y1 = Math.max(box.y1, Math.min(1, o[1])); } put(x, L, z, o); }
        was = wet; py = o[1]; } cols += hit; }
    if (n) take(0, L, box.x0 - 0.24, box.y0 - 0.10, box.x1 + 0.24, box.y1 + 0.04, 0.35 + 0.65 * Math.min(1, n / 24));
  }
  const quads = (list, b, k, same) => { if (!list) return; for (const q of list) { if (q[4] > c[1] - 0.05) continue; const mx = clamp(c[0], q[0], q[2]), mz = clamp(c[2], q[1], q[3]), d = Math.hypot(mx - c[0], mz - c[2]); if (d > (b === 1 ? 46 : b === 3 ? 7 : 16)) continue;
    let x0 = 9, y0 = 9, x1 = -9, y1 = -9, cut = 0; for (let i = 0; i < 4; i++) { if (!put(i & 1 ? q[2] : q[0], q[4], i & 2 ? q[3] : q[1], o)) { cut++; continue; } x0 = Math.min(x0, o[0]); x1 = Math.max(x1, o[0]); y0 = Math.min(y0, o[1]); y1 = Math.max(y1, o[1]); }
    if (cut === 4) continue; if (cut) { x0 = -1; x1 = 1; y0 = -1; } if (same) { x0 = y0 = -1; x1 = 1; } take(b, q[4], x0 - 0.06, y0 - 0.06, x1 + 0.06, y1 + 0.06, k); } };
  if (S.pools && S.pools.count) quads(S.pools.pl, 1, 1.6);
  if (S.still && S.still.n) quads(S.still.pl, 3, 2); // v61 a well or a basin he stands at
  if (S.puddles && S.puddles.count && !(body >= 0 && best > 0.25)) quads(S.puddles.pl, 2, 0.5, true);
  return body;
}
const MIRO = [0, 0];
const DRY = { level: 0, map: [0, 0, 1, 0], shallow: [0.16, 0.5, 0.5], deep: [0.05, 0.22, 0.3], heightTex: null }; // (a land without a river still has its wells)
/* the two shapes of a still water, one metre each way; the height of a corner says how far it is from the rim (0 … 1) */
const STILL = []; function stillMesh(k) { if (STILL[k]) return STILL[k]; const d = [], v = (x, e, z) => d.push(x, e, z, 0, 1, 0, 1, 1, 1, 0, 0);
  if (!k) { const n = 44; for (let i = 0; i < n; i++) { const a = i / n * 2 * Math.PI, b = (i + 1) / n * 2 * Math.PI; v(0, 1, 0); v(Math.cos(b), 0, Math.sin(b)); v(Math.cos(a), 0, Math.sin(a)); } }
  else { const q = [[-1, -1], [1, -1], [1, 1], [-1, 1]]; for (let i = 0; i < 4; i++) { const a = q[i], b = q[(i + 1) % 4]; v(0, 1, 0); v(b[0], 0, b[1]); v(a[0], 0, a[1]); } }
  return STILL[k] = R.mesh(new Float32Array(d)); }
function mirrorTarget(W, H) {
  const M = MIR, w = Math.max(48, Math.round(W * M.k)), h = Math.max(48, Math.round(H * M.k)); if (M.fb && M.w === w && M.h === h) return true;
  if (!M.fb) { M.fb = gl.createFramebuffer(); M.tex = gl.createTexture(); M.rb = gl.createRenderbuffer(); }
  gl.activeTexture(gl.TEXTURE13); gl.bindTexture(gl.TEXTURE_2D, M.tex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
  for (const [a, b] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MAX_LEVEL, 3]]) gl.texParameteri(gl.TEXTURE_2D, a, b); gl.activeTexture(gl.TEXTURE0);
  gl.bindRenderbuffer(gl.RENDERBUFFER, M.rb); gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT24, w, h); gl.bindRenderbuffer(gl.RENDERBUFFER, null);
  gl.bindFramebuffer(gl.FRAMEBUFFER, M.fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, M.tex, 0); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, M.rb);
  M.w = w; M.h = h; if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) { gl.bindFramebuffer(gl.FRAMEBUFFER, null); M.k = 0; M.on = 0; return false; } return true;
}
/* how much of it each quality can carry: k = size against the screen, rate = every how many frames, far = how far things are mirrored, men = and people (metres).
   While the frames come slowly it is drawn less often and less far (ease), before anything else of the picture is taken away. */
R.mirSet = function (k, rate, far, men) { const M = MIR; M.t0 = [rate, far, men]; M.k = k; M.ease = 0; M.rate = rate; M.far = far; M.men = men; if (!(k > 0)) R.mirFree(); };
R.mirEase = function (d) { const M = MIR, t = M.t0; if (!t) return; const e = clamp((M.ease || 0) + d, 0, 3); if (e === M.ease) return; M.ease = e; M.rate = t[0] + Math.min(2, e); M.far = t[1] * (1 - 0.18 * e); M.men = t[2] * (1 - 0.2 * e); };
R.mirFree = function () { const M = MIR; if (!M.fb) return; gl.deleteFramebuffer(M.fb); gl.deleteTexture(M.tex); gl.deleteRenderbuffer(M.rb); M.fb = M.tex = M.rb = null; M.w = M.h = 0; M.on = 0; };
function mirrorQuery(i) { // did any of this water reach the screen? (asked when the last answer has come)
  const q = MIR.q[i]; if (!q || !q.busy) return; if (gl.getQueryParameter(q.q, gl.QUERY_RESULT_AVAILABLE)) { q.busy = false; const v = gl.getQueryParameter(q.q, gl.QUERY_RESULT) ? 1 : 0; q.no = v ? 0 : (q.no || 0) + 1; MIR.seen[i] = v || q.no < 4 ? 1 : 0; }
}
function mirrorAsk(i, draw) { const q = MIR.q[i] || (MIR.q[i] = { q: gl.createQuery(), busy: false, no: 0 }); if (q.busy) { draw(); return; } gl.beginQuery(gl.ANY_SAMPLES_PASSED_CONSERVATIVE, q.q); draw(); gl.endQuery(gl.ANY_SAMPLES_PASSED_CONSERVATIVE); q.busy = true; }
function mirrorUse(P, S) { gl.useProgram(P.p); setCommon(P, S); const u = P.U; if (u.uShK) gl.uniform4f(u.uShK, 1, 0, 0, 0); if (u.uDet) gl.uniform1f(u.uDet, 0); if (u.uWall) gl.uniform1f(u.uWall, 0); if (u.uWorn) gl.uniform1f(u.uWorn, 0); if (u.uSight) gl.uniform4f(u.uSight, 0, 0, 0, 0); if (u.uLand) gl.uniform4f(u.uLand, 0, S.water?.level ?? -1000, 0, 0); if (u.uTurf) gl.uniform1f(u.uTurf, 0); if (u.uWeave) gl.uniform1f(u.uWeave, 0); return P; }
function mirrorPass(S, W, H) {
  const M = MIR, c = S.cam; M.n++; M.drawn = false;
  if (!(GFX.on && GFX.reflect) || !(M.k > 0) || !S.env) { M.on = 0; return; }
  for (let i = 0; i < 4; i++) mirrorQuery(i);
  const jump = Math.hypot(c[0] - M.last[0], c[1] - M.last[1], c[2] - M.last[2]) > 2.2; M.last[0] = c[0]; M.last[1] = c[1]; M.last[2] = c[2]; if (jump) M.hold = 6; else if (M.hold) M.hold--;
  const warm = R.warm === 1 && S.cam[1] > -900, b0 = mirrorFind(S), b = b0 < 0 && warm ? 0 : b0; if (b0 < 0 && warm) { M.nl = S.water ? Math.min(S.water.level, c[1] - 1) : c[1] - 4; M.x0 = M.y0 = -1; M.x1 = M.y1 = 1; } // (while loading it is drawn once whatever is in sight, into a few pixels: the browser prepares each kind of draw the first time it is used)
  if (b < 0 || !(M.hold || M.seen[b] || warm)) { M.on = Math.max(0, M.on - 0.2); if (!M.on) M.body = -1; return; }
  const fresh = M.body !== b || Math.abs(M.lev - M.nl) > 0.05;
  if (!fresh && !jump && M.rate > 1 && M.n % M.rate) return; // (the last picture still serves: the surface finds its place in it through the matrix it was drawn with)
  if (fresh) M.on = 0; M.on = jump || M.hold > 3 ? 1 : Math.min(1, M.on + 0.25); M.body = b; M.lev = M.nl;
  if (!mirrorTarget(W, H)) return; gl.bindFramebuffer(gl.FRAMEBUFFER, M.fb); M.drawn = true; M.draws++;
  const L = M.lev, e = S.env, guard = 1.1;
  // the lens under the water: V · (y → 2L − y); a little wider than the screen, so that ripples at its edge still find something
  MV.set(V); MV[4] = -V[4]; MV[5] = -V[5]; MV[6] = -V[6]; MV[12] = V[12] + 2 * L * V[4]; MV[13] = V[13] + 2 * L * V[5]; MV[14] = V[14] + 2 * L * V[6];
  MP.set(PR); MP[0] /= guard; MP[5] /= guard; m4mul(M.VP, MP, MV); SAV[0].set(VP); SAV[1].set(V); SAV[2].set(IVP); m4inv(IVP, M.VP);
  { // the near side of its view is the surface itself (Lengyel 2005, oblique near-plane clipping): nothing that stands under water is mirrored
    const nx = MV[4], ny = MV[5], nz = MV[6], d = -(L - 0.015) - (nx * MV[12] + ny * MV[13] + nz * MV[14]), qx = (Math.sign(nx) + MP[8]) / MP[0], qy = (Math.sign(ny) + MP[9]) / MP[5], qw = (1 + MP[10]) / MP[14], k = 2 / (nx * qx + ny * qy - nz + d * qw);
    MP[2] = nx * k; MP[6] = ny * k; MP[10] = nz * k + 1; MP[14] = d * k; }
  m4mul(VP, MP, MV); V.set(MV); MC[0] = c[0]; MC[1] = 2 * L - c[1]; MC[2] = c[2]; S.cam = MC;
  const far = Math.min(R_FAR, M.far), w = M.w, h = M.h, px0 = Math.max(0, Math.floor((M.x0 / guard * 0.5 + 0.5) * w) - 4), py0 = Math.max(0, Math.floor((M.y0 / guard * 0.5 + 0.5) * h) - 6), px1 = Math.min(w, Math.ceil((M.x1 / guard * 0.5 + 0.5) * w) + 4), py1 = Math.min(h, Math.ceil((M.y1 / guard * 0.5 + 0.5) * h) + 6);
  try {
    gl.viewport(0, 0, w, h); gl.clearColor(e.skyHor[0] * 0.9, e.skyHor[1] * 0.9, e.skyHor[2] * 0.9, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.enable(gl.SCISSOR_TEST); if (b0 < 0) gl.scissor(0, 0, 2, 2); else gl.scissor(px0, py0, Math.max(1, px1 - px0), Math.max(1, py1 - py0)); frustumPart(VP, px0 / w * 2 - 1, py0 / h * 2 - 1, px1 / w * 2 - 1, py1 / h * 2 - 1);
    gl.frontFace(gl.CW); gl.disable(gl.CULL_FACE);
    const small = (bs, x, y, z, r) => { const d2 = (x - c[0]) * (x - c[0]) + (z - c[2]) * (z - c[2]); return r * r < d2 * 0.00016; }; // (less than about a hundredth of its distance: not worth a draw)
    SEEN.length = 0; let leaves = 0; for (let i = 0, T = S.statics; i < T.length; i++) { const m = T[i], bs = m.bs; if (farOff(m, c, Math.min(m.cullDist || R_FAR, bs[3] > 14 ? R_FAR : far)) || !visible(bs) || small(bs, bs[0], bs[1], bs[2], bs[3])) continue; if (m.leaf) leaves++; SEEN.push(m); }
    let P = mirrorUse(R.P.lit, S); UQ = P.U.uQ; for (const m of SEEN) if (!m.leaf) drawStatic(m, c, R_FAR, M.lod);
    let dl = 0; for (const d of S.dyn) { const bs = d.mesh.bs, a = d.m; if (d.noMir || !visible(bs, a)) continue; const r = bs[3] * Math.hypot(a[0], a[1], a[2]); if (small(bs, a[12], a[13], a[14], r) || Math.hypot(a[12] - c[0], a[14] - c[2]) > far + r) continue; if (d.mesh.leaf) { dl++; continue; }
      gl.uniformMatrix4fv(P.U.uModel, false, a); if (d.tint) gl.uniform3fv(P.U.uTint, d.tint); if (d.emis) gl.uniform3fv(P.U.uEmis, d.emis); gl.bindVertexArray(d.mesh.vao); R.draw(d.mesh); if (d.tint) gl.uniform3f(P.U.uTint, 1, 1, 1); if (d.emis) gl.uniform3f(P.U.uEmis, 0, 0, 0); }
    gl.uniformMatrix4fv(P.U.uModel, false, IDM);
    let il = 0, any = false; for (const s of S.insts) if (s.n && !s.noMir && !farOff(s, c, far) && visible(s.bs)) { if (s.mesh.leaf) il++; else if ((s.mesh.bs[3] || 1) > 0.25) { if (!any) { any = true; P = mirrorUse(R.P.inst, S); } instDraw(s, 2, c, Math.min(far, s.cullDist || far)); } }
    gl.enable(gl.CULL_FACE); P = mirrorUse(R.P.terrain, S); gl.uniform3fv(P.U.uRock, e.rock || ROCK0); const tf = Math.min(far * 1.5, R_FAR) + 62 * (S.air || 0); for (let i = 0, T = S.terrain; i < T.length; i++) { const m = T[i]; if (m.bs[1] + m.bs[3] > L && !farOff(m, c, tf) && visible(m.bs)) { gl.bindVertexArray(m.vao); R.draw(m); } } gl.disable(gl.CULL_FACE);
    if (leaves || dl) { P = mirrorUse(R.P.leaf, S); UQ = P.U.uQ; for (const m of SEEN) if (m.leaf) drawStatic(m, c, far); if (dl) for (const d of S.dyn) { if (!d.mesh.leaf || d.noMir || !visible(d.mesh.bs, d.m)) continue; gl.uniformMatrix4fv(P.U.uModel, false, d.m); gl.bindVertexArray(d.mesh.vao); R.draw(d.mesh); } gl.uniformMatrix4fv(P.U.uModel, false, IDM); }
    if (il) { P = mirrorUse(R.P.instLeaf, S); for (const s of S.insts) if (s.n && s.mesh.leaf && !s.noMir && !farOff(s, c, far) && visible(s.bs)) instDraw(s, 2, c, Math.min(far, s.cullDist || far)); }
    gl.enable(gl.CULL_FACE); drawPeople(S, M.men);
    if (S.air > .001 && R.P.hills) G.Vista.draw(gl, R.P.hills, S, setCommon);
    gl.disable(gl.CULL_FACE); drawSky(S); if (S.flames && S.flames.two) drawFire2(S, VP, 0, 1); else drawFlames(S);
  } finally {
    gl.frontFace(gl.CCW); gl.disable(gl.SCISSOR_TEST); gl.enable(gl.CULL_FACE); gl.depthMask(true); S.cam = c; VP.set(SAV[0]); V.set(SAV[1]); IVP.set(SAV[2]);
    if (gl.invalidateFramebuffer) gl.invalidateFramebuffer(gl.FRAMEBUFFER, [gl.DEPTH_ATTACHMENT]); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.activeTexture(gl.TEXTURE13); gl.bindTexture(gl.TEXTURE_2D, M.tex); gl.generateMipmap(gl.TEXTURE_2D); gl.activeTexture(gl.TEXTURE0); if (b0 < 0) { M.body = -1; M.on = 0; }
  }
}
function frustumPart(m, x0, y0, x1, y1) { // the planes of a part of the picture (its corners in −1 … 1)
  const r = (i, a, b, c, d) => { const l = Math.hypot(a, b, c) || 1; FR[i * 4] = a / l; FR[i * 4 + 1] = b / l; FR[i * 4 + 2] = c / l; FR[i * 4 + 3] = d / l; };
  r(0, m[0] - x0 * m[3], m[4] - x0 * m[7], m[8] - x0 * m[11], m[12] - x0 * m[15]); r(1, x1 * m[3] - m[0], x1 * m[7] - m[4], x1 * m[11] - m[8], x1 * m[15] - m[12]);
  r(2, m[1] - y0 * m[3], m[5] - y0 * m[7], m[9] - y0 * m[11], m[13] - y0 * m[15]); r(3, y1 * m[3] - m[1], y1 * m[7] - m[5], y1 * m[11] - m[9], y1 * m[15] - m[13]);
  r(4, m[3] + m[2], m[7] + m[6], m[11] + m[10], m[15] + m[14]); r(5, 0, 1, 0, 1e7);
}
/* the tile of ripples: RG = slope, B = height (forty-four waves that fit the tile, longer ones higher, most of them running one way), A = the seams between cells (foam, the net of light) */
function rippleTile() {
  const N = 256, K = 44, r = rng(907), h = new Float32Array(N * N), sx = new Float32Array(N * N), sz = new Float32Array(N * N), T = Math.PI * 2;
  for (let i = 0; i < K; i++) { const len = 2 + Math.pow(r(), 1.5) * 20, a = (r() + r() + r() - 1.5) * 1.15 + 0.35, kx = Math.round(Math.cos(a) * len), kz = Math.round(Math.sin(a) * len); if (!kx && !kz) continue; const k = Math.hypot(kx, kz), A = Math.pow(k, -1.45), f = r() * T, cx = new Float32Array(N), ix = new Float32Array(N);
    for (let x = 0; x < N; x++) { cx[x] = Math.cos(kx * x / N * T + f); ix[x] = Math.sin(kx * x / N * T + f); }
    for (let z = 0; z < N; z++) { const c = Math.cos(kz * z / N * T), s = Math.sin(kz * z / N * T); for (let x = 0, o = z * N; x < N; x++, o++) { const S0 = ix[x] * c + cx[x] * s, C0 = cx[x] * c - ix[x] * s; h[o] += A * S0; sx[o] += A * kx * C0; sz[o] += A * kz * C0; } } }
  let mh = 0, ms = 0; for (let o = 0; o < N * N; o++) { mh += h[o] * h[o]; ms += sx[o] * sx[o] + sz[o] * sz[o]; } mh = Math.sqrt(mh / N / N) * 2.7; ms = Math.sqrt(ms / N / N / 2) * 2.7;
  const C = 7, cp = []; for (let i = 0; i < C * C; i++) cp.push([0.5 + (r() - 0.5) * 0.86, 0.5 + (r() - 0.5) * 0.86]); const d = new Uint8Array(N * N * 4);
  for (let z = 0; z < N; z++) for (let x = 0; x < N; x++) { const o = z * N + x, wx = x / N * C + h[o] / mh * 0.16, wz = z / N * C + sx[o] / ms * 0.10, gx = Math.floor(wx), gz = Math.floor(wz); let a = 9, b = 9;
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const p = cp[((gz + j + C * 2) % C) * C + (gx + i + C * 2) % C], q = (gx + i + p[0] - wx) * (gx + i + p[0] - wx) + (gz + j + p[1] - wz) * (gz + j + p[1] - wz); if (q < a) { b = a; a = q; } else if (q < b) b = q; }
    const e = Math.sqrt(b) - Math.sqrt(a); d[o * 4] = clamp(128 + sx[o] / ms * 127, 0, 255); d[o * 4 + 1] = clamp(128 + sz[o] / ms * 127, 0, 255); d[o * 4 + 2] = clamp(128 + h[o] / mh * 127, 0, 255); d[o * 4 + 3] = clamp(1 - e / 0.30, 0, 1) * 255; }
  const t = R.ripTex = gl.createTexture(); gl.activeTexture(gl.TEXTURE14); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, N, N, 0, gl.RGBA, gl.UNSIGNED_BYTE, d); gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  const ax = gl.getExtension('EXT_texture_filter_anisotropic'); if (ax) gl.texParameterf(gl.TEXTURE_2D, ax.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(4, gl.getParameter(ax.MAX_TEXTURE_MAX_ANISOTROPY_EXT))); gl.activeTexture(gl.TEXTURE0);
}
/* scene: {cam:[x,y,z], target:[x,y,z], fov, near, far, env:{...}, time, focus:[x,y,z], shadowOn,
   terrain:[mesh], statics:[mesh], insts:[inst], dyn:[{mesh, m, tint, emis, outline}], skinned:[{mesh, bones, outline, tint}],
   grass:{on, center, map, heightTex, colTex, h}, water:{mesh, level, ...}, flats:[{mesh,m,color}], pts:{n}} */
/* v70 the shadows of a fire (G.GFX.fireSh). js/firelight.js says which fire throws them (S.fsh: its place, its wandering heart, how dark). Everything round it is drawn once as the flame sees it, unrolled into one
   strip of 512×128: what stands still is kept and copied, people and loose things are drawn anew (on phones every second time). Two small passes soften it. The sway is not in the map: the ground that looks it up
   moves the question by the flame's own wandering, so it stays smooth however seldom the map is drawn. Texture unit 15. */
function fsMake() { const W = 512, H = 128, tex = (i, f, w) => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texStorage2D(gl.TEXTURE_2D, 1, i, w || W, H); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); return t; };
  const fb = (t, dep) => { const f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); if (dep) { const r = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, r); gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT16, W, H); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, r); } return f; };
  gl.activeTexture(gl.TEXTURE0); const S0 = tex(gl.RG8), A = tex(gl.RG8), B = tex(gl.RG8, 0, 256), C = tex(gl.RGBA8), q = { S0, A, B, C, fS: fb(S0, 1), fA: fb(A, 1), fB: fb(B), fC: fb(C), a: new Float32Array(4), b: new Float32Array(4), w: new Float32Array(4), key: '', age: 99, n: 0, last: -99 };
  q.ok = gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE; gl.bindFramebuffer(gl.FRAMEBUFFER, null); return R.fsh = q; }
function fsBox(x, y, z, r) { for (let i = 0; i < 6; i++) { const k = i >> 1, s = i & 1 ? -1 : 1, c = k === 0 ? x : k === 1 ? y : z; FR[i * 4] = k === 0 ? s : 0; FR[i * 4 + 1] = k === 1 ? s : 0; FR[i * 4 + 2] = k === 2 ? s : 0; FR[i * 4 + 3] = r - s * c; } } /* (what lies within r of the fire, for visible()) */
function fsSet(P, SV, q, f, lo) { gl.useProgram(P.p); setCommonDepth(P, SV); gl.uniform4f(P.U.uPano, q.a[0], q.a[1], q.a[2], q.a[3]); gl.uniform4f(P.U.uPano2, q.b[2], lo, q.b[0], q.b[1]); gl.uniform1f(P.U.uFloor, f.gy + 0.13 - q.a[1]); }
const SV = { cam: null, env: null, time: 0, breeze: null, shadowOn: 0 }; // (the scene as the depth programs need it)
function fireShadow(S) {
  const f = S.fsh, on = f && f.k > 0.01 && !R.shadowOne && R.FP; if (!on) return; const q = R.fsh || fsMake(); if (!q.ok) { f.k = 0; S.fl[1] = 0; return; }
  const FP = R.FP, coarse = f.coarse, still = f.key !== 'hand', fresh = q.key !== f.key || q.n !== S.statics.length || Math.hypot(q.a[0] - f.x, q.a[1] - f.y, q.a[2] - f.z) > 0.25 && still; q.age++;
  if (fresh || q.age >= (coarse ? 2 : 1)) { q.age = 0;
    SV.cam = S.cam; SV.env = S.env; SV.time = S.time; SV.breeze = S.breeze; if (!still || fresh) { q.a[0] = f.x; q.a[1] = f.y; q.a[2] = f.z; q.a[3] = 0.6; const dn = Math.max(1.05, (f.y - f.gy) * 1.12); q.b[0] = -dn; q.b[1] = 1 / (dn + 1.35); q.b[2] = f.near; q.b[3] = f.size; }
    gl.viewport(0, 0, 512, 128); gl.disable(gl.BLEND); gl.disable(gl.CULL_FACE); gl.enable(gl.DEPTH_TEST); gl.depthMask(true); gl.clearColor(0, 0, 0, 0); fsBox(f.x, f.y, f.z, f.r); let P;
    if (fresh || !still) { q.key = f.key; q.n = S.statics.length; gl.bindFramebuffer(gl.FRAMEBUFFER, q.fS); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); }
    if (fresh && still) { /* (a torch that is carried lights walls and posts, but only people and loose things throw shadows from it) walls, posts, seats, jars, trunks: three times over, so that what crosses the seam is whole on both sides */
      for (let k = 0; k < 3; k++) { P = ready(FP.lit); fsSet(P, SV, q, f, k === 0 ? -Math.PI : k === 1 ? 0 : -2 * Math.PI); UQ = P.U.uQ; for (const m of S.statics) if (m.shadow !== false && !m.leaf && visible(m.bs)) drawStatic(m, null, 0, 0);
        { let any = 0; for (const s of S.insts) if (s.n && s.shadow && !s.mesh.leaf && visible(s.bs)) { if (!any++) { P = ready(FP.inst); fsSet(P, SV, q, f, k === 0 ? -Math.PI : k === 1 ? 0 : -2 * Math.PI); } instDraw(s, true, null, 0); } } } }
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER, q.fS); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, q.fA); gl.blitFramebuffer(0, 0, 512, 128, 0, 0, 512, 128, gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT, gl.NEAREST); gl.bindFramebuffer(gl.FRAMEBUFFER, q.fA);
    P = ready(FP.lit); fsSet(P, SV, q, f, -Math.PI); for (const d of S.dyn) { if (d.shadow === false || d.mesh.leaf || d.mesh.bs && d.mesh.bs[3] > 6 || !visible(d.mesh.bs, d.m) || f.not && Math.hypot(d.m[12] - f.px, d.m[14] - f.pz) < 1.1) continue; gl.uniformMatrix4fv(P.U.uModel, false, d.m); gl.bindVertexArray(d.mesh.vao); R.draw(d.mesh); }
    P = ready(FP.skin); fsSet(P, SV, q, f, -Math.PI); for (const k of S.skinned) { if (k === f.not || k.shadow === false || k.bs && !visible(k.bs)) continue; const mm = k.meshS || k.mesh.far || k.mesh; skinBones(P, k); gl.bindVertexArray(mm.vao); R.draw(mm); }
    gl.disable(gl.DEPTH_TEST); gl.depthMask(false); if (!R.noVao) R.noVao = gl.createVertexArray(); gl.bindVertexArray(R.noVao); gl.activeTexture(gl.TEXTURE0);
    P = ready(FP.bh); gl.useProgram(P.p); gl.bindFramebuffer(gl.FRAMEBUFFER, q.fB); gl.viewport(0, 0, 256, 128); gl.bindTexture(gl.TEXTURE_2D, q.A); gl.uniform1i(P.U.uA, 0); gl.drawArrays(gl.TRIANGLES, 0, 3);
    P = ready(FP.bv); gl.useProgram(P.p); gl.bindFramebuffer(gl.FRAMEBUFFER, q.fC); gl.viewport(0, 0, 512, 128); gl.uniform1i(P.U.uA, 0); gl.uniform1i(P.U.uB, 15); gl.activeTexture(gl.TEXTURE15); gl.bindTexture(gl.TEXTURE_2D, q.B); gl.activeTexture(gl.TEXTURE0); gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.bindTexture(gl.TEXTURE_2D, null); gl.enable(gl.DEPTH_TEST); gl.depthMask(true); gl.enable(gl.CULL_FACE); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.bindVertexArray(null); }
  q.w[0] = f.x + f.wx - q.a[0]; q.w[1] = f.y + f.wy - q.a[1]; q.w[2] = f.z + f.wz - q.a[2]; q.w[3] = 0;
}
/* v70 the drawn fire: first what hangs round it (its glow, smoke, sparks), then the flames over it, so that they stay clear; the far fires before the near ones */
function drawFire2(S, VP, H, mir) { // (mir: in the water only the flame itself, no sparks)
  let P; const F = S.flames;
  if (!mir && S.fire && S.fire.n && R.fireBuf) { const pb = R.fireBuf; P = R.P.fire; gl.useProgram(P.p); gl.uniformMatrix4fv(P.U.uVP, false, VP); gl.uniform1f(P.U.uScale, H * 0.9); gl.bindBuffer(gl.ARRAY_BUFFER, pb.buf); gl.bufferSubData(gl.ARRAY_BUFFER, 0, pb.data, 0, S.fire.n * 8); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false); gl.bindVertexArray(pb.vao); gl.drawArrays(gl.POINTS, 0, S.fire.n); gl.depthMask(true); gl.disable(gl.BLEND); }
  if (!F.n || !R.noiseTex) return;
  if (!R.noVao) R.noVao = gl.createVertexArray(); P = R.ready(R.P.flame2); gl.useProgram(P.p); gl.uniformMatrix4fv(P.U.uVP, false, VP); gl.uniform4fv(P.U.uF, F.f); gl.uniform4fv(P.U.uG, F.g); gl.uniform1fv(P.U.uT, F.p); gl.uniform4f(P.U.uFs, F.day, 1, R.post && R.post.level > 0 ? 1 - 0.6 * F.day : 0, 0); gl.uniform3f(P.U.uCam, S.cam[0], S.cam[1], S.cam[2]); gl.uniform1i(P.U.uNoise, 7);
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false); gl.disable(gl.CULL_FACE); gl.bindVertexArray(R.noVao); gl.drawArraysInstanced(gl.TRIANGLES, 0, 6, F.n * 3); gl.depthMask(true); gl.disable(gl.BLEND); gl.enable(gl.CULL_FACE);
}
R.render = function (S, W, H) {
  const env = S.env;
  { const t = S.indoor ? 1 : 0, r = R.gfxRoom || 0; R.gfxRoom = Math.abs(t - r) < 0.01 ? t : r + (t - r) * 0.12; } // v61 under a roof the light turns warm over half a second, not at the doorstep
  if (R.noiseTex) { gl.activeTexture(gl.TEXTURE7); gl.bindTexture(gl.TEXTURE_2D, R.noiseTex); gl.activeTexture(gl.TEXTURE0); } // v26 (kept on unit 7)
  // ---- camera matrices
  m4persp(PR, S.fov, W / H, S.near || 0.15, S.far || 900); // (the sky is drawn separately; geometry beyond R_FAR is culled above)
  m4look(V, S.cam[0], S.cam[1], S.cam[2], S.target[0], S.target[1], S.target[2], S.roll ? upX(S) : 0, 1, S.roll ? UPZ : 0);
  m4mul(VP, PR, V); m4inv(IVP, VP);
  // ---- shadow pass
  /* v17.3 P13 shadow update rate: R.shadowRate = 2 redraws the shadow map every second frame and reuses the last map (and its matrix) in between.
     Game sets it only while frames are slow; at 1 (the default) nothing changes. A fresh map is forced when the hero has moved >2.5 m since the last one. */
  const useShadow = R.shadowSize && S.shadowOn; let redo = useShadow;
  const split = !!(useShadow && R.shadowFB0 && ((R.shadowRate || 1) > 1 || R.shadowOne)), rate = R.shadowOne ? 12 : (R.shadowRate || 1) + (split ? (R.shStill ? 4 : 1) : 0); /* (shStill: no leaves in the kept map: walls do not sway, every sixth frame is plenty) */ // (v64 the lowest tier: its small map of still casters only every 6th frame, or when the hero has moved) // v26 (split: the still casters every 3rd frame, the moving ones every frame)
  if (split !== R.shadowSplit) { R.shadowSplit = split; R.shadowValid = false; }
  if (!useShadow) R.shadowValid = false;
  else if (rate > 1 && R.shadowValid && R.shadowAge + 1 < rate && Math.hypot(S.focus[0] - R.shadowFx, S.focus[2] - R.shadowFz) < 2.5) { redo = false; R.shadowAge++; }
  if (redo) {
    R.shadowValid = true; R.shadowAge = 0; R.shadowFx = S.focus[0]; R.shadowFz = S.focus[2];
    const ext = S.shadowExt || 30, sd = env.sunDir, f = S.focus; R.shadowExtNow = ext;
    // light basis
    let rx = sd[2], rz = -sd[0]; let rl = Math.hypot(rx, rz) || 1; rx /= rl; rz /= rl; // right ⟂ sun on xz
    const ux = -sd[1] * rz * 0 + (sd[1] * 0), uy = 0; // unused
    const texel = ext * 2 / R.shadowSize;
    // snap focus along right & a 'forward' axis
    const fx = rx, fz = rz; const dot = f[0] * fx + f[2] * fz; const snap = Math.round(dot / texel) * texel - dot;
    const cx = f[0] + fx * snap, cy = f[1], cz = f[2] + fz * snap;
    const upv = Math.abs(sd[1]) > 0.99 ? [0, 0, 1] : [0, 1, 0];
    m4look(LV, cx + sd[0] * 120, cy + sd[1] * 120, cz + sd[2] * 120, cx, cy, cz, upv[0], upv[1], upv[2]);
    // snap translation in light space
    LV[12] = Math.round(LV[12] / texel) * texel; LV[13] = Math.round(LV[13] / texel) * texel;
    m4ortho(LP, -ext, ext, -ext, ext, 1, 260); m4mul(LVP, LP, LV);
    gl.bindFramebuffer(gl.FRAMEBUFFER, split ? R.shadowFB0 : R.shadowFB); gl.viewport(0, 0, R.shadowSize, R.shadowSize);
    gl.clear(gl.DEPTH_BUFFER_BIT); gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(2.0, 4.0);
    gl.disable(gl.CULL_FACE);
    frustum(LVP);
    const SV = { cam:S.cam, env, time:S.time, breeze:S.breeze, shadowOn:0 };
    // static + terrain
    let P = R.P.dLit; gl.useProgram(P.p); setCommonDepth(P, SV);
    for (const m of S.terrain) if (visible(m.bs)) { gl.bindVertexArray(m.vao); R.draw(m); }
    const shFar = shFarOf(sd, ext); // (v18.6, see shFarOf)
    UQ = P.U.uQ; let shLeaf = 0; for (let i = 0, L = S.statics; i < L.length; i++) { const m = L[i]; m._sv = m.shadow !== false && !(m.cullDist && farOff(m, S.cam, 40)) && visible(m.bs); if (!m._sv) continue; if (m.leaf) shLeaf++; else drawStatic(m, shFar ? f : null, shFar); }
    if (!split) shadowMovers(S, SV, P);
    gl.uniformMatrix4fv(P.U.uModel, false, IDM);
    P = R.P.dInst; gl.useProgram(P.p); setCommonDepth(P, SV); let nLeaf = 0;
    for (const s of S.insts) if (s.n && s.shadow && visible(s.bs)) { if (s.mesh.leaf) nLeaf++; else instDraw(s, true, f, shFar); }
    if (nLeaf) { P = R.P.dInstLeaf; gl.useProgram(P.p); setCommonDepth(P, SV); for (const s of S.insts) if (s.n && s.shadow && s.mesh.leaf && visible(s.bs)) instDraw(s, true, f, shFar); }
    P = R.P.dLeaf; gl.useProgram(P.p); setCommonDepth(P, SV);
    UQ = P.U.uQ; if (shLeaf) for (let i = 0, L = S.statics; i < L.length; i++) { const m = L[i]; if (m._sv && m.leaf) drawStatic(m, shFar ? f : null, shFar); }
    R.shStill = GFX.castLens !== 0 && !shLeaf && !nLeaf; for (const d of S.dyn) if (d.mesh.leaf && d.shadow !== false && visible(d.mesh.bs, d.m)) { R.shStill = false; gl.uniformMatrix4fv(P.U.uModel, false, d.m); gl.bindVertexArray(d.mesh.vao); R.draw(d.mesh); }
    if (!split) shadowSkinned(S, SV);
    gl.disable(gl.POLYGON_OFFSET_FILL); gl.enable(gl.CULL_FACE);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  }
  if (split && R.shadowValid) { // v26 every frame: the kept still-caster map, then the moving casters on top (with the same light matrix)
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER, R.shadowFB0); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, R.shadowFB);
    const chk = !R.blitOk; if (chk) gl.getError(); // (the first copy only: if this browser refuses it, the split is switched off for good and the map is drawn whole again)
    gl.blitFramebuffer(0, 0, R.shadowSize, R.shadowSize, 0, 0, R.shadowSize, R.shadowSize, gl.DEPTH_BUFFER_BIT, gl.NEAREST);
    if (chk) { R.blitOk = true; if (gl.getError()) { gl.deleteTexture(R.shadowTex0); gl.deleteFramebuffer(R.shadowFB0); R.shadowTex0 = R.shadowFB0 = null; R.shadowValid = false; R.noSplit = true; } }
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER, null); gl.bindFramebuffer(gl.FRAMEBUFFER, R.shadowFB); gl.viewport(0, 0, R.shadowSize, R.shadowSize);
    gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(2.0, 4.0); gl.disable(gl.CULL_FACE); frustum(LVP);
    const SV = { cam:S.cam, env, time:S.time, breeze:S.breeze, shadowOn:0 }; const P = R.P.dLit; gl.useProgram(P.p); setCommonDepth(P, SV);
    castLens(S, VP); shadowMovers(S, SV, P); gl.uniformMatrix4fv(P.U.uModel, false, IDM); shadowSkinned(S, SV); fcOn = false;
    gl.disable(gl.POLYGON_OFFSET_FILL); gl.enable(gl.CULL_FACE); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  }
  if (S.fsh && S.fl) fireShadow(S); // v70
  mirrorPass(S, W, H);
  // ---- main pass (v29: into the picture js/post.js finishes, when it is on)
  const post = !!(R.post && R.post.begin(W, H, S)); if (!post) gl.viewport(0, 0, W, H);
  gl.clearColor(env.fogCol[0], env.fogCol[1], env.fogCol[2], 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
  frustum(VP);
  // terrain (v26: the sky is drawn after the solid things, below, so its clouds and stars are worked out only where the sky shows)
  // statics + dynamic
  const seen = seenStatics(S); let P = R.P.lit; gl.useProgram(P.p); setCommon(P, S); openSight(P, S); if (P.U.uDet) gl.uniform1f(P.U.uDet, 1); if (P.U.uWall) gl.uniform1f(P.U.uWall, GFX.on ? GFX.wall : 0); if (P.U.uWorn) gl.uniform1f(P.U.uWorn, GFX.on ? GFX.worn : 0);
  gl.disable(gl.CULL_FACE); UQ = P.U.uQ;
  for (let i = 0; i < seen.length; i++) { const m = seen[i]; if (!m.leaf) drawStatic(m, R.farK < 1 || R.lodDist ? S.cam : null, R.farK < 1 ? (m.cullDist || R_FAR) : 0, R.lodDist); }
  let dynLeaf = 0; if (P.U.uDet) gl.uniform1f(P.U.uDet, 0);
  for (const d of S.dyn) {
    if (!visible(d.mesh.bs, d.m)) continue; if (d.mesh.leaf) { dynLeaf++; continue; }
    gl.uniformMatrix4fv(P.U.uModel, false, d.m);
    if (d.tint) gl.uniform3fv(P.U.uTint, d.tint); if (d.emis) gl.uniform3fv(P.U.uEmis, d.emis);
    if (d.blade && P.U.uBlade) gl.uniform1f(P.U.uBlade, 1); if (d.gone && P.U.uGone) gl.uniform1f(P.U.uGone, d.gone);
    gl.bindVertexArray(d.mesh.vao); R.draw(d.mesh);
    if (d.blade && P.U.uBlade) gl.uniform1f(P.U.uBlade, 0); if (d.gone && P.U.uGone) gl.uniform1f(P.U.uGone, 0);
    if (d.tint) gl.uniform3f(P.U.uTint, 1, 1, 1); if (d.emis) gl.uniform3f(P.U.uEmis, 0, 0, 0);
  }
  gl.uniformMatrix4fv(P.U.uModel, false, IDM);
  P = R.P.inst; gl.useProgram(P.p); setCommon(P, S); openSight(P, S); if (P.U.uDet) gl.uniform1f(P.U.uDet, GFX.on ? 2 : 1); // v61 2 = stones, trunks, herbs: they keep more of the brush than built walls
  let instLeaf = 0;
  for (const s of S.insts) if (s.n && !farOff(s, S.cam, R_FAR) && visible(s.bs)) { if (s.mesh.leaf) instLeaf++; else instDraw(s, false, S.cam); }
  /* v48 the ground after what stands on it: walls, trunks and rocks hide much of it */
  gl.enable(gl.CULL_FACE); P = R.P.terrain; gl.useProgram(P.p); setCommon(P, S); gl.uniform3fv(P.U.uRock, env.rock || ROCK0);
  const terrainFar=R_FAR+62*(S.air||0);
  for (let i = 0, T = S.terrain; i < T.length; i++) { const m = T[i]; if (!farOff(m, S.cam, terrainFar) && visible(m.bs)) { gl.bindVertexArray(m.vao); R.draw(m); } }
  gl.disable(gl.CULL_FACE);
  // v29 leaves (cut out of their cards; with multisampling the cut edge is smoothed by coverage)
  if (R.a2c) gl.enable(gl.SAMPLE_ALPHA_TO_COVERAGE);
  P = R.P.leaf; gl.useProgram(P.p); setCommon(P, S); openSight(P, S);
  UQ = P.U.uQ; for (let i = 0; i < seen.length; i++) { const m = seen[i]; if (m.leaf) drawStatic(m, R.farK < 1 ? S.cam : null, R.farK < 1 ? (m.cullDist || R_FAR) : 0); }
  if(dynLeaf) for(const d of S.dyn){
    if(!d.mesh.leaf || !visible(d.mesh.bs,d.m))continue;
    gl.uniformMatrix4fv(P.U.uModel,false,d.m);
    if(d.tint)gl.uniform3fv(P.U.uTint,d.tint);
    if(d.emis)gl.uniform3fv(P.U.uEmis,d.emis);
    gl.bindVertexArray(d.mesh.vao); R.draw(d.mesh);
    if(d.tint)gl.uniform3f(P.U.uTint,1,1,1);
    if(d.emis)gl.uniform3f(P.U.uEmis,0,0,0);
  }
  if (instLeaf) { P = R.P.instLeaf; gl.useProgram(P.p); setCommon(P, S); openSight(P, S); for (const s of S.insts) if (s.n && s.mesh.leaf && !farOff(s, S.cam, R_FAR) && visible(s.bs)) instDraw(s, false, S.cam); }
  if (R.a2c) gl.disable(gl.SAMPLE_ALPHA_TO_COVERAGE);
  gl.enable(gl.CULL_FACE);
  drawPeople(S);
  // outlines (back faces)
  if (!REAL) { gl.cullFace(gl.FRONT); const lnK = 2 * Math.tan(S.fov / 2) / H;
  P = R.P.outSkin; gl.useProgram(P.p); setCommon(P, S); gl.uniform1f(P.U.uOutline, 0.0058); gl.uniform1f(P.U.uPxK, lnK); gl.uniform3fv(P.U.uLineCol, [0.27, 0.18, 0.15]); // v16.7 야숨: a finer, warmer line round the characters
  for (const k of S.skinned) { if (!k.outline || k.cull || k.sight>.046) continue; if (k.bs) { const d = Math.hypot(k.bs[0] - S.cam[0], k.bs[1] - S.cam[1], k.bs[2] - S.cam[2]); if (0.0058 * Math.min(4, Math.max(0.7, d * 0.045)) < d * lnK * 0.2) continue; } const mo = k.meshO || k.mm; if (P.hull !== (mo.hull || 0)) gl.uniform1f(P.U.uHull, P.hull = mo.hull || 0); /* v24 a lighter body is enough for the ink line beyond a few metres */ skinBones(P, k); gl.bindVertexArray(mo.vao); R.draw(mo); }
  P = R.P.out; gl.useProgram(P.p); setCommon(P, S); gl.uniform1f(P.U.uOutline, 0.016); gl.uniform1f(P.U.uPxK, lnK); gl.uniform3fv(P.U.uLineCol, env.line || [0.16, 0.11, 0.09]);
  for (const d of S.dyn) { if (!d.outline || d.mesh.leaf || !visible(d.mesh.bs, d.m)) continue; gl.uniformMatrix4fv(P.U.uModel, false, d.m); gl.bindVertexArray(d.mesh.vao); R.draw(d.mesh); }
  UQ = P.U.uQ; for (let i = 0; i < seen.length; i++) { const m = seen[i]; if (!m.outline) continue; gl.uniformMatrix4fv(P.U.uModel, false, IDM); drawStatic(m); }
  gl.cullFace(gl.BACK); }
  // grass
  if (S.grass && S.grass.on && R.grass) {
    const g = S.grass; P = R.P.grass; gl.useProgram(P.p); setCommon(P, S); gl.disable(gl.CULL_FACE);
    gl.uniform2f(P.U.uCenter, g.center[0], g.center[1]); gl.uniform1f(P.U.uPatch, R.grass.patch); gl.uniform4fv(P.U.uMap, g.map);
    if(G.Vista)G.Vista.bind(gl,P.U);else gl.uniform1i(P.U.uPress,11);
    gl.uniform1f(P.U.uGrassH,g.h||.72);
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, g.heightTex); gl.uniform1i(P.U.uHeight, 1);
    gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, g.colTex); gl.uniform1i(P.U.uColTex, 2);
    const grass=R.grass,fine=grass.fine,count=g.count||grass.n;
    gl.bindVertexArray(grass.vao);
    gl.drawArraysInstanced(gl.TRIANGLES,0,grass.mesh.count,count);
    const seed=grass.seed;
    if(seed&&count>grass.max*.323){
      gl.uniform1f(P.U.uPatch,seed.patch);
      gl.bindVertexArray(seed.vao);
      gl.drawArraysInstanced(gl.TRIANGLES,0,seed.mesh.count,Math.min(seed.n,Math.round(seed.n*count/grass.max)));
    }
    if(fine && count>grass.max*.42){
      gl.uniform2f(P.U.uCenter,g.center[0]*.65+S.cam[0]*.35,g.center[1]*.65+S.cam[2]*.35);
      gl.uniform1f(P.U.uPatch,fine.patch);
      gl.bindVertexArray(fine.vao);
      gl.drawArraysInstanced(gl.TRIANGLES,0,fine.mesh.count,Math.min(fine.n,Math.round(fine.n*count/grass.max)));
    }
    gl.enable(gl.CULL_FACE);
  }
  /* sky — v26: after every solid thing and before the see-through ones. It sits at the far depth and is depth-tested, so the GPU skips every pixel
     already covered by ground, walls, trees or people (it used to run its cloud maths over the whole screen first). Same picture. */
  if(S.air>.001&&R.P.hills)G.Vista.draw(gl,R.P.hills,S,setCommon);
  drawSky(S);
  // water
  if (S.water && S.water.mesh || S.still && S.still.n) {
    const w = S.water && S.water.mesh ? S.water : DRY; P = R.waterLite ? R.P.waterLite : R.P.water; gl.useProgram(P.p); setCommon(P, S);
    // Blend cover separately. With standard alpha an almost opaque river
    // restored the ink mask over an animal two metres below the surface.
    gl.enable(gl.BLEND);gl.blendColor(0,0,0,.807);
    gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.CONSTANT_ALPHA,gl.ONE_MINUS_SRC_ALPHA);
    gl.depthMask(false);gl.disable(gl.CULL_FACE);
    G.RiverLife?.bind(gl,P.U); const M = MIR, U = P.U, wind = env.wind || 1, rn = S.rain || 0; // v70
    gl.uniform1i(U.uRip, 14); gl.uniform1i(U.uMirT, 13); if (!M.tex) { gl.activeTexture(gl.TEXTURE13); gl.bindTexture(gl.TEXTURE_2D, R.ripTex); gl.activeTexture(gl.TEXTURE0); } gl.uniformMatrix4fv(U.uMirVP, false, M.VP);
    gl.uniform4f(U.uMirK, M.body >= 0 && M.tex ? M.on : 0, M.lev, 0.46, 0.015); gl.uniform2f(U.uMirS, PR[0] * 0.5, PR[5] * 0.5);
    gl.uniform4f(U.uStill, 0, 0, 0, 0); gl.uniform1f(U.uLevel, w.level); gl.uniform4fv(U.uMap, w.map); gl.uniform3fv(U.uShallow, w.shallow); gl.uniform3fv(U.uDeep, w.deep);
    gl.uniform3fv(U.uSkyTop, env.skyTop); gl.uniform3fv(U.uSkyHor, env.skyHor);
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, w.heightTex); gl.uniform1i(U.uHeight, 1);
    { const f = w.flow || STREAM; gl.uniform4f(U.uFlow, f[0], f[1], f[2] * (0.62 + 0.38 * Math.min(1.8, wind)), rn); }
    gl.uniform1f(U.uPool, 0); if (w.mesh) { gl.bindVertexArray(w.mesh.vao); mirrorAsk(0, () => gl.drawArrays(gl.TRIANGLES, 0, w.mesh.count)); }
    /* v18.24 garden pools (Potiphar's court, the palace, the vizier's house): the same water, each at its own height */
    if (S.pools && S.pools.count) { const pl = S.poolLook; gl.uniform4f(U.uFlow, 0.015, 0.02, 0.36 * (0.7 + 0.3 * Math.min(2, wind)), rn); gl.uniform1f(U.uPool, pl ? pl.d : 0.62); gl.uniform3fv(U.uShallow, pl ? pl.shallow : [0.42, 0.72, 0.7]); gl.uniform3fv(U.uDeep, pl ? pl.deep : [0.08, 0.3, 0.36]); gl.bindVertexArray(S.pools.vao); mirrorAsk(1, () => gl.drawArrays(gl.TRIANGLES, 0, S.pools.count)); }
    /* v18.35 puddles after long rain: the same water over the ground */
    if (S.puddles && S.puddles.count) { gl.uniform4f(U.uFlow, 0, 0, 0.14, rn); gl.uniform1f(U.uPool, 0.52); gl.uniform3fv(U.uShallow, [0.34, 0.35, 0.34]); gl.uniform3fv(U.uDeep, [0.16, 0.17, 0.18]); gl.bindVertexArray(S.puddles.vao); mirrorAsk(2, () => gl.drawArrays(gl.TRIANGLES, 0, S.puddles.count)); }
    /* v61 the water in wells, basins, buckets and troughs (js/world.js G.Pool): the river's own, each on its little disc or box */
    if (S.still && S.still.n) { gl.uniform4f(U.uFlow, 0.01, 0.014, 0.62, rn); gl.uniform1f(U.uPool, 1); gl.uniform3fv(U.uShallow, w.shallow); gl.uniform3fv(U.uDeep, w.deep); mirrorAsk(3, () => { let at = -1; for (let i = 0; i < S.still.n; i++) { const q = S.still[i], k = q.box ? 1 : 0; if (k !== at) { at = k; gl.bindVertexArray(stillMesh(k).vao); } gl.uniformMatrix4fv(U.uStillM, false, q.m); gl.uniform4f(U.uStill, q.k, q.deep, q.soon, 0); gl.uniform4f(U.uStillR, q.rx, q.rz, q.rt, q.ra); gl.drawArrays(gl.TRIANGLES, 0, stillMesh(k).count); } }); gl.uniform4f(U.uStill, 0, 0, 0, 0); }
    gl.depthMask(true); gl.disable(gl.BLEND); gl.enable(gl.CULL_FACE);
  }
  // rain
  if (S.rain > 0.01) {
    if (!R.rain) R.rainInit(1600, 34);
    const rn = R.rain; P = R.P.rain; gl.useProgram(P.p); gl.uniformMatrix4fv(P.U.uVP, false, VP); gl.uniform3fv(P.U.uCamPos, S.cam); gl.uniform1f(P.U.uTime, S.time);
    gl.uniform1f(P.U.uRain, S.rain); gl.uniform1f(P.U.uBox, rn.box); gl.uniform2f(P.U.uWindXZ, S.rainWind ? S.rainWind[0] : 1.2, S.rainWind ? S.rainWind[1] : 0.4);
    gl.uniform3fv(P.U.uRainCol, S.rainCol || [0.78, 0.82, 0.9]); gl.uniform1f(P.U.uRfN, S.rainRoofN || 0); if (S.rainRoofs) gl.uniform4fv(P.U.uRf, S.rainRoofs);
    gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false); gl.disable(gl.CULL_FACE);
    gl.bindVertexArray(rn.vao); gl.drawArraysInstanced(gl.TRIANGLES, 0, 6, rn.n);
    gl.depthMask(true); gl.disable(gl.BLEND); gl.enable(gl.CULL_FACE);
  }
  // flats (transparent unlit)
  if (S.flats && S.flats.length) {
    P = R.P.flat; gl.useProgram(P.p); gl.uniformMatrix4fv(P.U.uVP, false, VP);
    gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE); gl.depthMask(false); gl.disable(gl.CULL_FACE);
    let alpha = false;
    for (const f of S.flats) {
      if (!!f.alpha !== alpha) {
        alpha = !!f.alpha;
        gl.blendFunc(gl.SRC_ALPHA, alpha ? gl.ONE_MINUS_SRC_ALPHA : gl.ONE);
      }
      if (f.pull) { gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(0, -f.pull); } /* v42 tracks show between the blades of grass */
      gl.uniformMatrix4fv(P.U.uModel, false, f.m);
      gl.uniform4fv(P.U.uColor, f.color);
      gl.bindVertexArray(f.mesh.vao);
      gl.drawArrays(gl.TRIANGLES, 0, f.mesh.count);
      if (f.pull) gl.disable(gl.POLYGON_OFFSET_FILL);
    }
    gl.depthMask(true); gl.disable(gl.BLEND); gl.enable(gl.CULL_FACE);
  }
  if (S.flames && S.flames.two) drawFire2(S, VP, H); else {
  drawFlames(S);
  // v18.35 fire
  if (S.fire && S.fire.n && R.fireBuf) { const pb = R.fireBuf; P = R.P.fire; gl.useProgram(P.p); gl.uniformMatrix4fv(P.U.uVP, false, VP); gl.uniform1f(P.U.uScale, H * 0.9); gl.bindBuffer(gl.ARRAY_BUFFER, pb.buf); gl.bufferSubData(gl.ARRAY_BUFFER, 0, pb.data, 0, S.fire.n * 8); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false); gl.bindVertexArray(pb.vao); gl.drawArrays(gl.POINTS, 0, S.fire.n); gl.depthMask(true); gl.disable(gl.BLEND); }
  }
  // particles
  if (S.pts && S.pts.n && R.ptsBuf) {
    const pb = R.ptsBuf; P = R.P.pts; gl.useProgram(P.p); gl.uniformMatrix4fv(P.U.uVP, false, VP); gl.uniform1f(P.U.uScale, H * 0.9);
    gl.bindBuffer(gl.ARRAY_BUFFER, pb.buf); gl.bufferSubData(gl.ARRAY_BUFFER, 0, pb.data, 0, S.pts.n * 8);
    gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false);
    gl.bindVertexArray(pb.vao); gl.drawArrays(gl.POINTS, 0, S.pts.n);
    gl.depthMask(true); gl.disable(gl.BLEND);
  }
  if (R.warm > 0) { R.warm--; try { warmUp(S); } catch (e) { R.warm = 0; } finally { gl.disable(gl.SCISSOR_TEST); gl.disable(gl.BLEND); gl.depthMask(true); gl.enable(gl.CULL_FACE); } }
  if (post) R.post.end(W, H, S);
  gl.bindVertexArray(null);
};
/* v26 warm-up: Safari (Metal) prepares each kind of draw the first time it is used, which can hold that frame for a tenth of a second — the first rain,
   the first campfire, the first look at the river. In the first frames (the title picture) each of those is drawn once into a single pixel in the corner,
   so the preparing happens before play. The pixel is drawn over by the next frame. */
R.warm = 3;
function warmUp(S) {
  gl.enable(gl.SCISSOR_TEST); gl.scissor(0, 0, 1, 1); gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false); gl.disable(gl.CULL_FACE);
  let P;
  if (!R.rain) R.rainInit(1600, 34);
  P = R.P.rain; gl.useProgram(P.p); gl.uniformMatrix4fv(P.U.uVP, false, VP); gl.uniform1f(P.U.uRain, 1); gl.uniform1f(P.U.uBox, R.rain.box); gl.bindVertexArray(R.rain.vao); gl.drawArraysInstanced(gl.TRIANGLES, 0, 6, 1);
  const wm = (S.water && S.water.mesh) || (S.terrain && S.terrain[0]); // (the water program with any mesh of the usual layout)
  if (wm) for (const W of [R.P.water, R.P.waterLite]) { gl.useProgram(W.p); setCommon(W, S); if (W.U.uHeight) gl.uniform1i(W.U.uHeight, 1); if (W.U.uRip) gl.uniform1i(W.U.uRip, 14); if (W.U.uMirT) gl.uniform1i(W.U.uMirT, MIR.tex ? 13 : 14); gl.bindVertexArray(wm.vao); gl.drawArrays(gl.TRIANGLES, 0, 3); }
  if (R.ptsBuf) { P = R.P.pts; gl.useProgram(P.p); gl.uniformMatrix4fv(P.U.uVP, false, VP); gl.bindVertexArray(R.ptsBuf.vao); gl.drawArrays(gl.POINTS, 0, 1); }
  if (!R.fireBuf && R.fireInit) R.fireInit(320);
  if (R.fireBuf) { P = R.P.fire; gl.useProgram(P.p); gl.uniformMatrix4fv(P.U.uVP, false, VP); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.bindVertexArray(R.fireBuf.vao); gl.drawArrays(gl.POINTS, 0, 1); }
  P = R.P.flat; gl.useProgram(P.p); gl.uniformMatrix4fv(P.U.uVP, false, VP); gl.blendFunc(gl.SRC_ALPHA, gl.ONE); gl.uniformMatrix4fv(P.U.uModel, false, IDM); gl.bindVertexArray(R.fs.vao); gl.drawArrays(gl.TRIANGLES, 0, 3);
  gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
}
function setCommonDepth(P, S) {
  const u = P.U; gl.uniformMatrix4fv(u.uVP, false, LVP); if (u.uModel) gl.uniformMatrix4fv(u.uModel, false, IDM);
  if (u.uTime) gl.uniform1f(u.uTime, S.time); if (u.uWind) gl.uniform1f(u.uWind, S.env.wind);
  if(u.uBreeze){
    if(S.breeze)gl.uniform4fv(u.uBreeze,S.breeze);
    else gl.uniform4f(u.uBreeze,.905,.425,S.time||0,S.env.wind||1);
  }
  if (u.uShadowVP) gl.uniformMatrix4fv(u.uShadowVP, false, LVP);
  if (u.uLeaf) { gl.activeTexture(gl.TEXTURE6); gl.bindTexture(gl.TEXTURE_2D, R.leafTex); gl.activeTexture(gl.TEXTURE0); gl.uniform1i(u.uLeaf, 6); }
  if (u.uCamR) { gl.uniform3f(u.uCamR, LV[0], LV[4], LV[8]); gl.uniform3f(u.uCamU, LV[1], LV[5], LV[9]); }
}
// project world point to screen
const PV = new Float32Array(4);
R.project = function (x, y, z, W, H) {
  const m = VP; const cx = m[0] * x + m[4] * y + m[8] * z + m[12], cy = m[1] * x + m[5] * y + m[9] * z + m[13], cw = m[3] * x + m[7] * y + m[11] * z + m[15];
  if (cw <= 0.05) return null; return [(cx / cw * 0.5 + 0.5) * W, (1 - (cy / cw * 0.5 + 0.5)) * H, cw];
};

Object.assign(G, { clamp, lerp, smooth, angDiff, m4, m4id, m4mul, m4trs, m4inv, hash2, vnoise, fbm, rng, hexRGB, mixHex, spline, GB, R });
})(window.G);
