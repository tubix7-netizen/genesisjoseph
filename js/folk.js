/* 약속의 길 — textured NPCs (Folk): the shared painted mesh uses each person's face proportions, palette and costume.
   1. RECOLOUR  the shader repaints skin, hair, the outer coat (two-tone bands), the light under-tunic and trousers, the leather,
                stubble, lips and cheeks per person (masks from tools/folkmask.py, palette from the person's old look).
   2. BUILD     each person's jaw, cheek, nose and eyelids deform independently of their clothes and pose.
   3. GEAR      what made the old code-built people recognisable is rebuilt around the GLB head and body (their outlines are
                measured from the mesh once): beards (short, long, the false Egyptian one), moustaches, cloth headdresses with a
                band, turbans, veils, wigs, linen caps, the nemes, round caps, long robes and dresses, shawls, sashes, Egyptian
                broad collars, long hair, buns and braids.
   Everyone keeps the motion engine (walk, sit, act, emotions) because the rig has the same bones. Far away (and in the shadow
   map) people use lighter copies of the mesh (joseph_lo, joseph_lo2). ?folk=0 brings back the old code-built people. */
'use strict';
(function (G) {
const F = G.Folk = { on: !/[?&]folk=0\b/.test(location.search), ready: false };
const { GB, mixHex, clamp } = G, PI = Math.PI, TAU = PI * 2;
const ROOT = 'assets/heroes/';
const hex3 = c => [((c >> 16) & 255) / 255, ((c >> 8) & 255) / 255, (c & 255) / 255];
const sst = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const BW = (b0, b1, w) => w <= 0.004 ? b0 : w >= 0.996 ? b1 : b0 + b1 * 32 + Math.round(w * 255) * 1024;
const BN = { pelvis: 0, chest: 1, head: 2, uArmL: 3, fArmL: 4, uArmR: 5, fArmR: 6, thighL: 7, shinL: 8, thighR: 9, shinR: 10, back: 13, cape: 14 };
const LINEN = 0xf0e8d6;

// ------------------------------------------------------------------ loading
F.load = function () {
  if (F._p || !F.on || (G.HeroAsset && G.HeroAsset.off)) return F._p;
  const HA = G.HeroAsset;
  F._p = fetch(ROOT + 'folk.json?' + G.HeroAsset.av).then(r => { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then(meta => Promise.all([HA.load(meta.base), HA.load(meta.lo), meta.lo2 ? HA.load(meta.lo2) : null, HA.img(ROOT + meta.mask + '?m3')]).then(([hi, lo, lo2, mask]) => {
      if (!hi || !mask) throw new Error('folk asset');
      G.R.folkMask = G.R.texArray(mask, meta.layers || 3);
      const r = meta.ref; G.R.folkRef = { s: r.skin.slice(0, 3), l: [r.hair[3], r.coat[3], r.cloth[3], r.leather[3]] };
      // Prepare once per mesh, starting with the light middle distance copy.
      for (const a of new Set([lo, hi, lo2])) HA.prepareCrown(a);
      F.hi = hi; F.lo = lo || hi; F.lo2 = lo2 || F.lo; F.def = hi.def; F.meta = meta; profiles(hi); skinProfile(meta.skinProf); F.ready = true; return F;
    })).catch(e => { console.warn('[Folk] 끔 (불러오기 실패)', e); F.on = false; return null; });
  return F._p;
};

// ------------------------------------------------------------------ outlines measured from the mesh
/* head: the farthest head/hair vertex from the head's vertical axis, per height (1 cm) and direction (7.5°);
   body: the same for the torso (no arms) — caps, beards, veils, shawls and collars are laid over these */
const SKY = 1.668, SK = [0.121, 0.142, 0.125]; // the skull (as in core.js sculptBody)
const HY0 = 1.40, HY1 = 1.86, HDY = 0.01, NA = 48, BY0 = 0.6, BY1 = 1.56, BDY = 0.02, ZC = -0.012;
let HP = null, BP = null;
const HEADS = []; // [natural outline, smoothed], [the same with the curls pressed to the skull]
function profiles(a) { profile(a, false); HEADS[0] = [HP, HS, BP]; profile(a, true); HEADS[1] = [HP, HS, BP]; [HP, HS] = HEADS[0]; F.HP = HP; }
function profile(a, press) {
  const pos = a.cpu.pos, bone = a.cpu.bone, nH = Math.round((HY1 - HY0) / HDY) + 1, nB = Math.round((BY1 - BY0) / BDY) + 1;
  HP = new Float32Array(nH * NA); BP = new Float32Array(nB * NA);
  for (let i = 0; i < bone.length; i++) {
    const b = bone[i] % 32; let x = pos[i * 3], y = pos[i * 3 + 1], z = pos[i * 3 + 2] - ZC;
    if (press && a.cpu.fl && a.cpu.fl[i] && y > 1.5) { const qx = x / SK[0], qy = (y - SKY) / SK[1], qz = (z + ZC + 0.016) / SK[2], l = Math.hypot(qx, qy, qz); if (l > 1) { x = qx / l * SK[0]; y = SKY + qy / l * SK[1]; z = qz / l * SK[2] - 0.016 - ZC; } }
    const body = b === 0 || b === 1 || b === 13 || b === 14; if (press && body && y > 0.66 && y < 1.12 && x > 0.04) { const zz = z + ZC - 0.006, r0 = Math.hypot(x, zz), sa = x / r0, f = sst(0.86, 1.06, y), R = (0.166 + 0.027 * sa * sa) * (1 - f) + (0.15 + 0.022 * sa * sa) * f; if (r0 > R) { x *= R / r0; z = zz * R / r0 + 0.006 - ZC; } }
    const r = Math.hypot(x, z), k = (Math.round(Math.atan2(x, z) / TAU * NA) + NA) % NA;
    if (b === 2 || b === 15 || b === 16) { const j = Math.round((y - HY0) / HDY); if (j >= 0 && j < nH && r > HP[j * NA + k]) HP[j * NA + k] = r; }
    else if (body) { const j = Math.round((y - BY0) / BDY); if (j >= 0 && j < nB && r > BP[j * NA + k]) BP[j * NA + k] = r; }
  }
  for (const [T, n] of [[HP, nH], [BP, nB]]) for (let pass = 0; pass < 3; pass++) for (let j = 0; j < n; j++) for (let k = 0; k < NA; k++) { // fill holes, then soften
    const o = j * NA + k, l = T[j * NA + (k + NA - 1) % NA], rr = T[j * NA + (k + 1) % NA], u = j + 1 < n ? T[o + NA] : 0, d = j > 0 ? T[o - NA] : 0;
    if (!T[o]) T[o] = Math.max(l, rr, u, d) * 0.98; else if (pass === 2) T[o] = Math.max(T[o], (l + rr) * 0.5);
  }
  HS = new Float32Array(HP); const nH2 = nH; for (let pass = 0; pass < 6; pass++) { const T = new Float32Array(HS); for (let j = 0; j < nH2; j++) for (let k = 0; k < NA; k++) { let s = 0, w = 0;
    for (let dj = -1; dj <= 1; dj++) for (let dk = -2; dk <= 2; dk++) { const jj = j + dj; if (jj < 0 || jj >= nH2) continue; s += T[jj * NA + (k + dk + NA) % NA]; w++; } HS[j * NA + k] = Math.max(T[j * NA + k], s / w); } }
  F.HP = HP; F.BP = BP;
}
let HS = null, SP = null;
/* the skin-only face outline (tools/folkmask.py): beards lie on the jaw and cheeks, not on the hair beside them. Holes are filled
   from the neighbours; jaw(az) is the height where the face ends and the neck begins */
function skinProfile(sp) {
  if (!sp) return; const ny = sp.r.length, na = sp.na, T = new Float32Array(ny * na);
  for (let j = 0; j < ny; j++) for (let k = 0; k < na; k++) T[j * na + k] = sp.r[j][k];
  for (let pass = 0; pass < 4; pass++) for (let j = 0; j < ny; j++) for (let k = 0; k < na; k++) { const o = j * na + k; if (T[o]) continue;
    const c = [T[j * na + (k + 1) % na], T[j * na + (k + na - 1) % na]].filter(Boolean); if (c.length) T[o] = c.reduce((a, b) => a + b) / c.length; }
  const jaw = new Float32Array(na); for (let k = 0; k < na; k++) { let jl = sp.y0 + (ny - 1) * sp.dy; for (let j = 0; j < ny; j++) if (T[j * na + k] > 0.08) { jl = sp.y0 + j * sp.dy; break; } jaw[k] = jl; }
  SP = { T, ny, na, y0: sp.y0, dy: sp.dy, jaw };
}
const skinR = (y, az) => SP ? samp(SP.T, SP.y0, SP.dy, SP.ny, y, az) : headR(y, az);
const jawY = az => { if (!SP) return 1.505; const fk = ((az / TAU * NA) % NA + NA) % NA, k = Math.floor(fk), t = fk - k; return SP.jaw[k] * (1 - t) + SP.jaw[(k + 1) % NA] * t; };
const headS = (y, az) => samp(HS, HY0, HDY, Math.round((HY1 - HY0) / HDY) + 1, y, az); // the same, smoothed and never inside the hair
function samp(T, y0, dy, n, y, az) { const fj = clamp((y - y0) / dy, 0, n - 1.001), j = Math.floor(fj), tj = fj - j, fk = ((az / TAU * NA) % NA + NA) % NA, k = Math.floor(fk), tk = fk - k, k1 = (k + 1) % NA;
  const a = T[j * NA + k] * (1 - tk) + T[j * NA + k1] * tk, b = T[(j + 1) * NA + k] * (1 - tk) + T[(j + 1) * NA + k1] * tk; return a * (1 - tj) + b * tj; }
const headR = (y, az) => samp(HP, HY0, HDY, Math.round((HY1 - HY0) / HDY) + 1, y, az);
const bodyR = (y, az) => samp(BP, BY0, BDY, Math.round((BY1 - BY0) / BDY) + 1, y, az);
const lerpN = (a, b, t) => a + (b - a) * t;
const at = (az, r, y) => [Math.sin(az) * r, y, ZC + Math.cos(az) * r]; // az = 0 is the face (+z)

// ------------------------------------------------------------------ palette
function robeCol(L) { const top = L.top === undefined ? 0xd9c9a6 : L.top; return F.isFem(L) ? (L.under !== undefined ? L.under : top) : L.under !== undefined ? L.under : mixHex(top, 0xeee6d2, 0.5); }
const PAL = new WeakMap();
function hash(s) { let h = 2166136261; for (const ch of String(s)) h = Math.imul(h ^ ch.charCodeAt(0), 16777619); return h >>> 0; }
function rnd(h, k) { let x = Math.imul(h ^ (k * 2654435761), 1597334677); x ^= x >>> 15; return (x >>> 0) / 4294967296; }
F.isFem = L => L.fem !== undefined ? !!L.fem : L.headwear === 'veil';
F.isEgy = L => !!(L.collar || L.kilt || L.linenPanel || L.headwear === 'nemes' || L.hairStyle === 'wig');
function palette(L) {
  let p = PAL.get(L); if (p) return p;
  const fem = F.isFem(L), egy = F.isEgy(L), kid = !!L.kid, old = L.age === 'old';
  const top = L.top === undefined ? 0xd9c9a6 : L.top, stripes = L.stripes;
  let coatA = stripes ? stripes[0] : L.bare && L.bottom !== undefined ? L.bottom : top, coatB;
  if (stripes) coatB = stripes.find(c => c !== coatA) || mixHex(coatA, 0x000000, 0.35);
  else if (egy) coatB = mixHex(coatA, 0xffffff, 0.12);
  else coatB = mixHex(coatA, L.trim !== undefined ? L.trim : mixHex(coatA, 0x000000, 0.45), 0.4);
  const under = (fem || L.long) ? robeCol(L) : L.under !== undefined ? L.under : L.bottom !== undefined && L.bottom !== top ? L.bottom : mixHex(top, egy ? 0xf4eee0 : 0xeee6d2, 0.62);
  const hair = L.hair !== undefined ? L.hair : old ? 0xc8c0b4 : 0x2a1a12;
  const sk = hex3(L.skin === undefined ? 0xd29a6c : L.skin); /* v29 a touch of blood under the tan: under the warm key light the old tones went orange */ sk[1] += (sk[0] - sk[1]) * 0.05; sk[2] += (sk[0] - sk[2]) * 0.2;
  p = { skin: sk, hair: hex3(L.hairStyle === 'bald' ? mixHex(L.skin || 0xb07448, 0x000000, 0.25) : hair), coatA: hex3(coatA), coatB: hex3(coatB),
    cloth: hex3(under), leath: hex3(L.belt || L.sandal || (egy ? 0x8a6a40 : 0x5a3a24)),
    rosy: fem ? [1.0, 0.66, 0.64] : kid ? [1.0, 0.8, 0.76] : [0.96, 0.76, 0.72],
    k: [egy ? 0.28 : stripes ? 0.4 : 0.55, fem || kid || old ? 0 : L.beard === 'chin' ? 0.3 : L.beard ? 0.65 : egy ? 0.12 : 0.25, old ? 0 : fem ? 0.7 : kid ? 0.5 : 0.3, old ? 1 : 0] };
  PAL.set(L, p); return p;
}
F.palette = palette;

// ------------------------------------------------------------------ faces (v24)
/* every person gets their own brows (height, thickness, tilt, arch, colour), eye colour, lashes, age lines, resting mouth and
   freckles; in a scene the feeling of the moment (rig.emF, rig.emW from the motion engine) bends the brows and the mouth */
const EXPR = { // tilt (+ inner ends up), smile, brow raise
  sad: [0.9, -0.7, 0], cry: [1.1, -0.9, 0], weary: [0.5, -0.4, -0.1], tired: [0.3, -0.3, -0.2], fear: [1, -0.4, 0.5], angry: [-1.2, -0.6, -0.3], shout: [-0.9, -0.2, 0],
  urgent: [-0.4, -0.1, 0.2], happy: [0.15, 1, 0.1], laugh: [0.2, 1.2, 0.2], tender: [0.35, 0.6, 0], solemn: [-0.25, -0.15, -0.1], pray: [0.3, 0.1, 0], awe: [0.6, 0.2, 0.6],
  whisper: [0.2, 0, 0], calm: [0, 0.25, 0], cold: [0.5, -0.4, 0], surprise: [0.7, 0, 0.9], startle: [0.8, -0.2, 0.8], think: [-0.45, -0.1, -0.1] };
const EYES = [0x4a2e1c, 0x5a3a20, 0x3a2416, 0x6a4a2a, 0x4a2e1c, 0x5a3a20, 0x2e2018, 0x6a4a2a, 0x6e5a30, 0x4a5638]; // mostly browns, a hazel and a dark green now and then
function faceOf(n) {
  const L = F.lookOf(n), identity = n.d.faceId || n.id;
  if (n.folkFace?.look === L && n.folkFace.identity === identity) return n.folkFace;
  const h = hash(identity + '#f'), fem = F.isFem(L), kid = !!L.kid, old = L.age === 'old', shape = L.faceShape || {};
  const vary = (k, spread) => (rnd(h, k) - 0.5) * spread;
  const hair = L.hair !== undefined ? L.hair : old ? 0xc8c0b4 : 0x2a1a12, hl = ((hair >> 16 & 255) + (hair >> 8 & 255) + (hair & 255)) / 765;
  const brow = hl > 0.6 ? mixHex(hair, 0x8a8078, 0.35) : mixHex(hair, 0x000000, 0.35);
  const thick = (fem || kid ? 0.0048 + rnd(h, 1) * 0.0016 : 0.0086 + rnd(h, 1) * 0.0036) * (shape.brow ?? 1);
  const tilt = (fem ? -0.12 : -0.05) + (L.browAng !== undefined ? -L.browAng * 1.1 : 0) + (rnd(h, 2) - 0.5) * 0.6;
  const arch = (fem ? 1.2 + rnd(h, 3) * 0.5 : 0.25 + rnd(h, 3) * 0.8) + (L.faceShape || kid ? 0 : rnd(h, 21) < 0.5 ? 10 : 20); // (+10, +20: one brow sits a millimetre higher than the other, as in most faces; those with a face of their own keep it)
  const eye = L.eye !== undefined ? L.eye : EYES[Math.floor(rnd(h, 4) * EYES.length)];
  const smile = L.smile !== undefined ? L.smile * 0.9 : (rnd(h, 5) - 0.4) * 0.6;
  const age = old ? 0.8 + rnd(h, 6) * 0.2 : 0;
  const freck = !old && !F.isEgy(L) && rnd(h, 7) < (kid ? 0.28 : 0.12) ? 0.36 + rnd(h, 8) * 0.28 : 0;
  const faceWidth = shape.width ?? 1 + vary(10, 0.26) - (fem ? 0.04 : 0);
  const jaw = shape.jaw ?? 1 + vary(11, 0.33) + (L.jaw || 0) * 0.12 - (fem ? 0.08 : 0);
  const lid = (shape.eyeOpen ?? 1 + vary(17, 0.2)) * (old ? (fem ? 0.86 : 0.74) : L.narrow ? 0.83 : 1);
  const head = [faceWidth - 1, jaw - 1, (shape.length ?? 1 + vary(12, 0.24)) - 1, (shape.mouth ?? 1 + vary(13, 0.36)) - 1];
  const features = [((shape.nose ?? 1 + vary(14, 1.3)) - 1) * 0.022, (shape.noseWidth ?? 1 + vary(15, 0.45)) - 1,
    (shape.eyeWidth ?? 1 + vary(16, 0.34)) - 1, ((shape.eyeSpacing ?? 1 + vary(18, 0.26)) - 1) * 0.05];
  const crown = hairOf(L)[0] > 0.55 || L.headwear ? 0 : { wild: 0.1, curly: 0.06 }[L.hairStyle] ?? vary(20, 0.12); // (hair laid on a pressed head must stay where the head is)
  const eyes = [lid - 1, shape.eyeTilt ?? vary(19, 0.011), crown, 1];
  const warp = { head, features, eyes }, gearWarp = { head, features, eyes: [eyes[0], eyes[1], 0, 1] };
  const f = { look: L, identity, warp, gearWarp, dy: 0.0014 + (rnd(h, 9) - 0.45) * 0.004, thick, tilt, arch, smile, age, lash: fem ? (old ? 0.42 : kid ? 0.55 : 0.85) : kid ? 0.45 : 0, freck, brow: hex3(brow), eye: hex3(eye),
    out: { f0: [0, 0, 0, 0], f1: [0, 0, 0, 0], brow: null, eye: null } };
  n.folkFace = f;
  return f;
}
function act(f, rig) { // the face of this moment: the person's own face, bent by the feeling of the scene
  const o = f.out, k = rig && rig.emF ? EXPR[rig.emF] : null, w = k ? Math.min(1, rig.emW || 0) : 0;
  o.f0[0] = f.dy + (k ? k[2] * 0.0035 * w : 0); o.f0[1] = f.thick; o.f0[2] = f.tilt * (1 - 0.6 * w) + (k ? k[0] * w : 0); o.f0[3] = f.arch + (k ? Math.max(0, k[2]) * 0.6 * w : 0);
  if (rig) { const t = performance.now(), dt = Math.min(0.1, (t - (rig.trT || t)) / 1000); rig.trT = t; const c = k && rig.emF === 'cry' && w > 0.55; rig.tear = Math.max(0, Math.min(1, (rig.tear || 0) + (c ? dt / 3.2 : -dt / 7))); o.tear = rig.tear; rig.lidP = true; o.shut = rig.shut || 0; o.mou = rig.mouO === undefined ? 0.16 : rig.mouO; } else { o.tear = o.shut = 0; o.mou = 0.16; } /* v32 tears well up and run down while someone weeps, and dry slowly */
  o.f1[0] = f.smile * (1 - w) + (k ? k[1] * w : 0); o.f1[1] = f.age; o.f1[2] = f.lash; o.f1[3] = f.freck; o.brow = f.brow; o.eye = f.eye; return o;
}
const HERO_F = { dy: 0.0030, thick: 0.0100, tilt: -0.22, arch: 0.62, /* v54 lighter, higher, the inner ends up: he looks open, not cross */ smile: 0, age: 0, lash: 0, freck: 0, brow: hex3(0x120a08), eye: [0, 0, 0] /* his own painted eyes */, out: { f0: [0, 0, 0, 0], f1: [0, 0, 0, 0] } };
F.heroFace = rig => (F.ready ? act(HERO_F, rig) : null);

// ------------------------------------------------------------------ gear
/* v30 the hair of a person: how far Joseph's curls are pressed down, how much they are fluffed, how shaven. Other styles are laid on the pressed head. */
const HAIR = { curly: [0, 0.03], wild: [0, 0.17], mop: [0.3, 0.06], short: [0.72, 0], crop: [0.88, 0], tied: [0.6, 0], bun: [0.6, 0], swept: [0.45, 0.1], long: [0.35, 0.02], braid: [0.6, 0], curls: [0.12, 0.1], wig: [1, 0, 1], roundwig: [1, 0, 1], bald: [1, 0, 1], ring: [1, 0, 1] };
const styleOf = L => { const fem = F.isFem(L), st = L.hairStyle || (fem ? 'long' : 'short'); return fem && L.collar && !/wig|bun|braid|bald/.test(st) ? 'bun' : st; }; // (over a broad collar a woman wears her hair up)
function hairOf(L) {
  const hw = L.headwear, st = styleOf(L);
  if (hw && hw !== 'band') return [hw === 'veil' ? 0.88 : 0.95, 0, st === 'bald' || hw === 'nemes' ? 0.6 : 0];
  return HAIR[st] || HAIR.short;
}
const GEAR = F.GEAR = {}, SOUP = []; // (js/steady.js lets go of what has not been worn for a while)
const gearKey = L => JSON.stringify([L.beard, L.beardCol, L.hair, L.headwear, L.hairStyle, L.clothCol, L.clothStripe, L.bandCol, L.capCol, L.mantle, L.mantleTrim, L.mantleShort, L.long, L.fem, L.kid,
  L.collar, L.collar2, L.sash, L.apron, L.robe, L.top, L.under, L.bottom, L.headband, L.stripesB, L.goatskin, L.age, L.skin, L.faceShape?.moustache, L.faceShape?.beardLength]);
const sewing = new Set();
F.profiles = () => ({heads: HEADS, skin: SP});
F.fit = (L, profiles) => {
  if (profiles) {
    HEADS[0] = profiles.heads[0];
    HEADS[1] = profiles.heads[1];
    SP = profiles.skin;
  }
  const g = new GB(hash(gearKey(L)) % 997 + 5); g.plain = 1; /* (people need the numbers the wood grain uses) */
  [HP, HS] = HEADS[hairOf(L)[0] > 0.55 && L.headwear !== 'turban' ? 1 : 0];
  BP = HEADS[L.satchel ? 0 : 1][2];
  build(g, L);
  [HP, HS, BP] = HEADS[0];
  return g;
};
function gearMesh(L, distant=false) {
  const key = gearKey(L);
  if (GEAR[key] !== undefined) return GEAR[key];
  if (sewing.has(key)) return null;
  // Nearby speakers keep the immediate path. For the crowd, fit a unique
  // garment only once and keep space in the queue for animals approaching.
  if (distant && G.Details?.enabled) {
    if (G.Details.pending >= 5) return null;
    const queued = G.Details.ask('gear', {look:L, profiles:F.profiles()}, w => {
      sewing.delete(key);
      if (w) GEAR[key] = w.count ? folded(w) : null;
    });
    if (queued) { sewing.add(key); return null; }
  }
  const now = performance.now();
  if (now - (F.bT || 0) > 16) { F.bT = now; F.bN = 0; }
  if (F.bN >= 2) return null;
  F.bN++;
  const g = F.fit(L);
  if (!g.count) return (GEAR[key] = null);
  const m = GEAR[key] = G.R.mesh(g); m.bytes = g.count * 28;
  if (G.Details?.enabled) SOUP.push([key, L]);
  return m;
}
const folded = w => { const m = G.R.meshWelded(w, w.bs); m.bytes = w.verts.length / 11 * 28 + w.ind.byteLength; return m; };
/* v59 a garment sewn in a hurry (someone he speaks with) is written out triangle by triangle, half a megabyte each.
   The background thread sews it once more with every corner kept once (a quarter of that), and the two change places unseen. */
function fold() {
  if (!SOUP.length || !G.Details?.enabled || G.Details.pending) return;
  const [key, L] = SOUP.shift(), m = GEAR[key]; if (!m || m.ib) return;
  G.Details.ask('gear', {look:L, profiles:F.profiles()}, w => { if (!w || !w.count || GEAR[key] !== m) return; const old = {buf:m.buf, vao:m.vao}; Object.assign(m, folded(w)); G.R.free(old); });
}
F.gearMesh = gearMesh;
/* v48 the headcloths and beards of people still far off are made ahead, one at a time (they used to be made as they came near, several in one frame) */
F.ahead = function () { if (!F.ready) return; fold(); const P = G.Game.P, N = G.Game.ENT.npcs; let best = null, bd = 130; for (const id in N) { const n = N[id]; if (n.vis === false || n.d.animal || !n.d.look || n.d.noFolk || F.HEROINES[id]) continue; const L = F.lookOf(n); if (n._gl === L || sewing.has(gearKey(L))) continue; const d = Math.hypot(n.x - P.x, n.z - P.z); if (d < bd) { bd = d; best = n; } }
  if (best) { const L = F.lookOf(best), k = gearKey(L); if (GEAR[k] === undefined) { gearMesh(L,true); if (GEAR[k] === undefined) return; } best._gl = L; } };
/* a sheet laid over a measured outline: az from a0 to a1 (u), height from yT(az) down to yB(az) (v), radius rad(az, y, v) */
function sheet(g, a0, a1, yT, yB, rad, nu, nv, o) {
  g.surf((u, v) => { const az = a0 + (a1 - a0) * u, y0 = yT(az), y1 = yB(az), y = y0 + (y1 - y0) * v; return at(az, rad(az, y, v, u), y); }, nu, nv, Object.assign({ ds: true, inner: 0.35 }, o));
}
/* v68 the loose ends of the warp along a hem: a row of small tassels (one tooth each), hanging from any edge given as u → point */
function fringe(g, edge, n, len, c, o) { const N = n * 2; g.surf((u, v) => { const i = Math.round(u * N), p = edge(u), d = v > 0.5 ? (i % 2 ? len * (0.86 + 0.28 * Math.abs(Math.sin(i * 2.7))) : len * 0.16) : -0.002; return [p[0] * (1 + d * 0.12), p[1] - d, p[2] * (1 + d * 0.12)]; }, N, 1, Object.assign({ c, ds: true, ol: 0 }, o)); }
const headToChest = (y0, y1) => (x, y, z) => BW(BN.head, BN.chest, sst(y0, y1, y));
function cap(g, col, edgeFront, edgeBack, pad, o) { // a cloth or wig shell over the hair, down to the brow in front and the nape behind
  const brow = az => { const f = Math.pow(Math.max(0, Math.cos(az)), 0.6); return edgeFront * f + edgeBack * (1 - f); };
  /* v29 a round crown (it used to run to a point): the first part of v goes over the dome, the rest down to the edge */
  g.surf((u, v) => { const az = u * TAU, yE = brow(az), low = HP === HEADS[1][0], Y0 = low ? 1.735 : 1.79, D = low ? 0.092 : 0.088; if (v < 0.42) { const a = v / 0.42 * PI / 2; return at(az, (headS(Y0, az) + pad * 0.75) * Math.sin(a), Y0 + D * Math.cos(a)); }
    const k = (v - 0.42) / 0.58, y = Y0 + (yE - Y0) * k; return at(az, headS(Math.max(y, 1.47), az) + pad * (0.75 + 0.25 * k), y); },
    30, 11, Object.assign({ c: col, b: BN.head, j: 0.03, ds: true }, o));
}
/* a point on the skull: az round the head (0 = the face), th down from the crown; and a lock of hair that lies on it from th0 to th1,
   then (yEnd) hangs straight down; it swells in the middle and runs to a tip (or is cut blunt) */
const skull = (az, th, pad) => { const s = Math.sin(th); return [(SK[0] + pad) * s * Math.sin(az), SKY + (SK[1] + pad) * Math.cos(th), -0.016 + (SK[2] + pad) * s * Math.cos(az)]; };
function lock(g, az0, th0, th1, w, o) {
  const hang = o.yEnd !== undefined, yS = hang ? skull(az0, th1, o.pad)[1] : 0, L1 = (th1 - th0) * 0.13, L2 = hang ? Math.max(0.01, yS - o.yEnd) : 0, kS = L1 / (L1 + L2), out = o.out || 0, nv = hang ? 9 : 6;
  g.surf((u, v) => { const a = u * PI, onS = v <= kS || !hang, t = onS ? (hang ? v / kS : v) : 1, th = th0 + (th1 - th0) * t, az = az0 + (o.sweep || 0) * t * t;
    const wide = (o.blunt ? 0.7 + 0.3 * Math.min(1, v * 4) : Math.pow(Math.sin(Math.min(1, 0.12 + v * 0.95) * PI), 0.55)) * (v > 0.999 && !o.blunt ? 0.05 : 1), rr = Math.max(0.03, (SK[0] + o.pad) * Math.max(0.3, Math.sin(th)));
    const x = -Math.cos(a) * w * 0.5 * wide, lift = o.pad + Math.sin(a) * o.thick * (o.blunt ? 1 : 0.35 + 0.65 * wide) - 0.004 + out * v * v, p = skull(az + x / rr, th, lift);
    if (!onS) { const d = (v - kS) / (1 - kS); p[1] = p[1] - L2 * d; p[0] *= 1 + (o.blunt ? 0 : 0.06 * Math.sin(d * PI)); }
    return p; }, 5, nv, { c: o.c, b: o.bf ? undefined : BN.head, bf: o.bf || undefined, soft: 0.45, j: 0, ds: true });
}
function build(g, L) {
  if (!g.flat) { g.flat = 1; for (const k of ['surf', 'cyl', 'sph', 'box']) { const f = g[k]; g[k] = function (...a) { const o = a[a.length - 1]; if (o && typeof o === 'object' && o.j === undefined) o.j = 0; return f.apply(g, a); }; } } // plain cel colours: no random tint from triangle to triangle
  const fem = F.isFem(L), egy = F.isEgy(L), hw = L.headwear, hs = styleOf(L), hair = L.hair !== undefined ? L.hair : L.age === 'old' ? 0xc8c0b4 : 0x2a1a12;
  const beardRaw = L.beardCol !== undefined ? L.beardCol : hair, bl = ((beardRaw >> 16 & 255) + (beardRaw >> 8 & 255) + (beardRaw & 255)) / 765, beardC = bl < 0.3 ? mixHex(beardRaw, 0x7a5638, 0.3) : beardRaw, /* a dark beard is lifted a little (in cel shade a black beard read as a mask) */ cloth = L.clothCol !== undefined ? L.clothCol : 0xe8e0cc, band = L.bandCol !== undefined ? L.bandCol : 0x5a3a24;
  const top = L.top === undefined ? 0xd9c9a6 : L.top;
  // ---- beards
  if (L.beard && L.beard !== 'false' && L.beard !== 'none' && !L.kid && !fem) { if (L.beard !== 'stache') {
    /* v29 a beard drawn like the hair: it starts flush with the cheek, closes round the mouth into the moustache, swells over the
       jaw and ends in a few thick locks (before, a stiff sheet hung under the chin like a bib) */
    const chin=L.beard==='chin', full=L.beard==='full', long=L.beard==='long'||full;
    const A0=chin?.52:1.4, len=(full?.056:long?.113:chin?.036:.018)*(L.faceShape?.beardLength??1);
    const yT=a=>1.553+.022*sst(.127,.459,Math.abs(a))+.055*sst(.65,1.4,Math.abs(a))+.0014*Math.sin(a*23);
    const fiber=(x,y,z)=>{
      const k=Math.sin(Math.atan2(x,z-ZC)*41+y*32);
      return mixHex(beardC,k>.42?0xb69a79:0x17100a,k>.42?.061:.047);
    };
    const bind=long?headToChest(1.445,1.285):headToChest(1.46,1.3);
    // Keep the lips clear and carry each lock round the actual jaw. In
    // silhouette a full beard has some width underneath the chin.
    function comb(a,v,pad=0) {
      const q=Math.min(1,Math.abs(a)/A0),jl=jawY(a),y0=yT(a);
      const curl=.5+.5*Math.cos(a*(long?17:24)+.4*Math.sin(a*13));
      const tip=(long?.012:.007)*curl*(1-.6*q);
      const yE=jl-len*(1-(long?.79:.56)*sst(.16,.95,q))-tip;
      const y=lerpN(y0,yE,v),t=clamp((jl-y)/Math.max(.004,jl-yE),0,1);
      const az=a*(1-(long?.286:.13)*t**1.22)+.033*v*Math.sin(a*18-v*5);
      const rj=Math.max(skinR(jl+.006,a),.05);
      const thickness=.001+(full?.019:long?.017:.011)*sst(0,.48,v)*(1-.45*q);
      const spread=(long?.021:.008)*Math.sin(t*PI*.74)*Math.max(0,Math.cos(a));
      const r=y>=jl?Math.max(skinR(y,az),.05)+thickness:rj*(1-.162*t)+thickness*(1-.73*t*t)+spread;
      return at(az,r+(.0025*curl+.001*Math.sin(az*47+v*6))*sst(.16,.74,v)+pad,y);
    }
    g.surf((u,v)=>comb((u*2-1)*A0,v),long?52:38,long?12:9,{c:fiber,bf:bind,soft:.45,ds:true});
    // Slender guard hairs follow that same surface, widening in the middle
    // and ending at different heights, including a fringe along the cheek.
    const N=chin?36:long?77:55;
    for(let i=0;i<N;i++){
      const a=A0*(2*(i+.5+.21*Math.sin(i*8.2))/N-1);
      const upper=i%3===1, start=upper?-.024-.015*Math.cos(i*5):.283+.214*Math.sin(i*8);
      const end=upper?.41+.15*Math.sin(i):1.029+.055*Math.cos(i*7);
      const s=Math.sin(i*55),w=(chin?.005:.008)+.0031*s;
      const tint=i%4?mixHex(beardC,0x170c09,.15+.07*s):mixHex(beardC,0xb59374,.122+.035*s);
      g.surf((u,v)=>{
        const ang=a+(2*u-1)*w*Math.sqrt(Math.max(0,Math.sin(v*PI)))+.025*Math.sin(i+v*3.6);
        return comb(ang,lerpN(start,end,v),.0008+.0026*v+.0012*s);
      },1,5,{c:tint,ol:0,bf:bind,ds:true,inner:.02});
    }
  }
    // the moustache: two locks from under the nose, thick in the middle, sweeping down past the corners of the mouth into the beard
    const stache = L.faceShape?.moustache ?? 0.84;
    if (stache > 0) for (const sd of [1, -1]) g.surf((u, v) => { const az = sd * (0.003 + u * (0.4 + 0.12 * stache)), y = 1.5895 + 0.003 * Math.sin(u * PI) - 0.031 * Math.pow(u, 2), a = (v - 0.5) * PI, pr = (0.62 + 0.38 * Math.sin(Math.min(1, u * 2.2) * PI * 0.5)) * Math.sqrt(Math.max(0, 1 - Math.pow(u, 3)));
      const yy = y - Math.sin(a) * (0.0047 + 0.0026 * stache) * pr; return at(az, skinR(yy, az) + 0.0012 + Math.cos(a) * 0.0125 * pr, yy); }, 9, 6, { c: mixHex(beardC, 0xffffff, 0.05), b: BN.head, ds: true, soft: 0.45, j: 0 });
  }
  if (L.beard === 'false') { // the plaited false beard of a pharaoh
    for (let i = 0; i < 6; i++) g.cyl(0.018 - i * 0.0015, 0.02 - i * 0.0015, 0.022, 8, { at: [0, 1.5 - i * 0.02, ZC + headR(1.5, 0) - 0.006 - i * 0.004], rx: 0.2, c: i % 2 ? 0x15100c : 0x3a2a1a, b: BN.head });
    g.cyl(0.004, 0.004, 0.1, 4, { at: [0.045, 1.53, ZC + headR(1.53, 0.5) - 0.01], rz: -0.3, c: GOLDC, b: BN.head }); g.cyl(0.004, 0.004, 0.1, 4, { at: [-0.045, 1.53, ZC + headR(1.53, -0.5) - 0.01], rz: 0.3, c: GOLDC, b: BN.head });
  }
  // ---- head coverings
  const stripe = L.clothStripe;
  const clothC = stripe ? (x, y, z) => (Math.abs(x) > 0.15 || y < 1.47) && Math.abs(Math.floor((y - 1.3) * 30)) % 6 === 2 ? stripe : cloth : cloth;
  if (hw === 'cloth' || hw === 'veil') {
    const veil = hw === 'veil', front = veil ? 1.69 : 1.715;
    cap(g, clothC, front, 1.6, 0.021); // (v46 0.01: the fringe came through the cloth in brown patches)
    const open = veil ? 0.62 : 0.78; // the face opening (half width, radians)
    const back = az => sst(1.9, 2.7, Math.abs(Math.atan2(Math.sin(az), Math.cos(az)))); // 0 at the sides and front, 1 down the back
    const head = (x, y, z) => BW(BN.head, BN.chest, sst(1.6, 1.4, y)), A0 = open, A1 = TAU - open;
    const yT = az => 1.66 - 0.05 * Math.max(0, Math.cos(az)), lap = az => 1 - sst(0, 0.62, Math.min(az - A0, A1 - az)); // the two ends in front hang a little lower and narrow
    const yB = az => (veil ? 1.4 : 1.42) - back(az) * (veil ? 0.32 : 0.06) - 0.034 * lap(az) + 0.010 * Math.sin(az * 9 + 0.6) + 0.005 * Math.sin(az * 17);
    const rad = (az, y, v) => { const sh = Math.abs(Math.sin(az)), r = y > 1.5 ? headR(y, az) + 0.024 : Math.max(bodyR(Math.min(y, 1.5), az) + 0.03, Math.min(headR(1.5, az) + 0.024 + (1.5 - y) * 1.3, 0.12 + 0.1 * sh));
      return r + (0.008 * Math.sin(az * 9) + 0.004 * Math.sin(az * 17 + 1)) * v; };
    const on = (az, v) => { const y = yT(az) + (yB(az) - yT(az)) * v; return at(az, rad(az, y, v), y); }, nu = 44, hemC = stripe || mixHex(cloth, 0x3a2414, 0.2);
    for (const [v0, v1, c, n] of [[0, 0.875, clothC, veil ? 11 : 7], [0.875, 0.9, hemC, 1], [0.9, 0.925, cloth, 1], [0.925, 0.95, hemC, 1], [0.95, 1, cloth, 1]]) g.surf((u, v) => on(A0 + (A1 - A0) * u, lerpN(v0, v1, v)), nu, n, { ds: true, inner: 0.35, c, bf: head, j: 0 });
    fringe(g, u => on(A0 + (A1 - A0) * u, 1), 84, 0.019, mixHex(cloth, 0x5a3a20, 0.12), { bf: head });
    if (!veil) { // the band (agal) holding the cloth
      for (const dy of [0, 0.026]) g.surf((u, v) => { const az = u * TAU, a = v * TAU, y = 1.742 + dy + Math.sin(a) * 0.011; return at(az, headR(1.742 + dy, az) + 0.022 + Math.cos(a) * 0.011, y); }, 24, 4, { c: band, b: BN.head });
    } else if (L.headband) g.surf((u, v) => { const az = -1.2 + 2.4 * u, y = 1.72 + v * 0.016; return at(az, headR(y, az) + 0.02, y); }, 12, 1, { c: L.headband, b: BN.head, ds: true });
  } else if (hw === 'turban') { // v29 a long cloth wound close to the head: a snug cap and three soft rolls that cross each other, the loose end down the back
    const tc = cloth, bc = mixHex(L.clothStripe || band, tc, 0.2);
    cap(g, mixHex(tc, 0x000000, 0.06), 1.705, 1.665, 0.004);
    // Neighbouring turns share both edge curves. A continuous outer surface
    // keeps the blue turn from flickering through another fold in close shots.
    const wrap=(u,t,i,stitch=0)=>{
      const a=u*TAU,ca=Math.cos(a),sa=Math.sin(a);
      const seams=[1.684+.014*ca+.008*sa,1.717+.014*ca+.012*sa,
        1.745+.013*ca+.014*sa,1.781+.012*ca-.013*sa,1.831+.007*ca+.01*sa];
      const y=lerpN(seams[i],seams[i+1],t);
      const w=Math.sin(t*PI),wrinkle=.0017*Math.cos(11*a+t*2+i);
      const crown=Math.max(0,(y-1.79)/.088);
      const r=(headS(Math.min(y,1.79),a)+.011)*Math.sqrt(Math.max(0,1-crown*crown));
      return at(a,r+w*(.012+wrinkle)+stitch,y);
    };
    for(let i=0;i<4;i++){
      const c=i===1?bc:tc;
      g.surf((u,v)=>wrap(u,1-v,i),52,6,{b:BN.head,soft:.73,
        cuv:(u,v)=>mixHex(c,0x30180e,.146*(2*v-1)**4)});
    }
    for(const t of [.21,.76])g.surf((u,v)=>wrap(u,t+.046*(1-v),1,.0009),
      52,1,{c:mixHex(tc,0xffffff,.38),b:BN.head,soft:.8});
    g.surf((u, v) => { const az = PI - 0.32 + u * 0.44, y = 1.7 - v * 0.2; return at(az, headS(Math.max(y, 1.55), az) + 0.02 + v * 0.012 + 0.004 * Math.sin(u * PI * 3), y); }, 6, 5, { c: (x, y) => y < 1.525 && y > 1.51 ? bc : tc, bf: headToChest(1.6, 1.45), ds: true });
  } else if (hw === 'band') {
    g.surf((u, v) => { const az = u * TAU, y = 1.71 + v * 0.022; return at(az, headR(y, az) + 0.012, y); }, 24, 1, { c: band, b: BN.head, ds: true });
  } else if (hw === 'cap') {
    cap(g, L.capCol || 0x6a2a5a, 1.75, 1.72, 0.016); g.surf((u, v) => { const az = u * TAU, y = 1.725 + v * 0.03; return at(az, headR(y, az) + 0.02, y); }, 24, 1, { c: GOLDC, b: BN.head, ds: true });
  } else if (hw === 'nemes') {
    const nc = (x, y) => Math.abs(Math.floor((y - 1.2) * 34)) % 2 ? GOLDC : 0x2a4a8a;
    cap(g, nc, 1.72, 1.6, 0.018);
    for (const s of [1, -1]) g.surf((u, v) => { const x = s * (0.1 + 0.07 * u + 0.05 * v), y = 1.66 - v * 0.34, z = 0.03 + 0.03 * u; return [x, y, z]; }, 3, 6, { c: nc, bf: headToChest(1.55, 1.38), ds: true });
    g.surf((u, v) => { const az = PI - 0.5 + u, y = 1.6 - v * 0.24; return at(az, headR(Math.max(y, 1.5), az) + 0.02 - v * 0.03, y); }, 6, 4, { c: nc, bf: headToChest(1.55, 1.4), ds: true });
    g.sph(0.014, 6, 4, { at: [0, 1.745, ZC + headR(1.745, 0) + 0.02], c: GOLDC, b: BN.head });
  }
  // ---- hair styles (only when the head is uncovered)
  if (!hw || hw === 'band') {
    const dark = mixHex(hair, 0x000000, 0.22), lite = mixHex(hair, 0xffffff, 0.09), R2 = (a, b) => a + (b - a) * g.r();
    /* v30 one mass, not a pile of locks: the top of the head is always Joseph's own hair (pressed or fluffed, HAIR above), and what hangs down is ONE
       surface that comes out from under it. Locks laid on top of each other looked like layers of leaves. */
    const fall = (a0, yB) => { const N = 52, X = [], Y = []; // it hangs straight down: at the sides it ends on the shoulder, behind it lies on the back
      const backZ = (x, y) => { let a = PI, r = 0.1; for (let k = 0; k < 4; k++) { r = Math.max(0.06, bodyR(y, a)); a = PI - Math.asin(clamp(x / r, -0.96, 0.96)); } return ZC + Math.cos(a) * r; };
      for (let i = 0; i <= N; i++) { const az = a0 + (TAU - 2 * a0) * i / N, b = -Math.cos(az), r = headR(1.565, az) + 0.004; X.push([Math.sin(az) * r, ZC - b * r]); Y.push(lerpN(1.5, yB, sst(-0.05, 0.6, b))); }
      g.surf((u, v) => { const i = Math.round(u * N), az = a0 + (TAU - 2 * a0) * u, end = Math.min(1, Math.min(u, 1 - u) * 9), yE = Y[i] + 0.012 * Math.abs(Math.sin(az * 6.5)) - 0.012, y = 1.655 + (yE - 1.655) * v, w = 0.003 * Math.sin(az * 19) * sst(0.2, 0.7, v) - 0.012 * (1 - end), tip = 0.01 * sst(0.88, 1, v);
        const p = at(az, headR(Math.max(y, 1.565), az) - 0.004 - 0.012 * sst(1.6, 1.65, y) + w, y); if (y > 1.565) return p; const q = X[i], k = 1 - 0.1 * sst(1.56, 1.3, y), x = q[0] * k + Math.sin(az) * w; let z = q[1] + Math.cos(az) * (w + 0.008);
        if (-Math.cos(az) > -0.1 && y < 1.5) { const zb = backZ(x, y) - 0.02; z = lerpN(z, Math.min(z + 0.03, zb), sst(1.52, 1.44, y)); } return [x, y, z + tip]; }, N, 16, { c: (x, y) => mixHex(hair, 0x000000, 0.02 + 0.07 * sst(1.6, 1.4, y) + 0.03 * Math.sin(x * 150)), bf: headToChest(1.52, 1.36), soft: 0.3, j: 0, ds: true }); };
    const rope = (pts, r, o) => { const n = pts.length - 1, P3 = t => { const q = Math.max(0, Math.min(n - 1e-4, t * n)), k = q | 0, f = q - k, a = pts[Math.max(0, k - 1)], b = pts[k], c = pts[k + 1], d = pts[Math.min(n, k + 2)]; return [0, 1, 2].map(m => 0.5 * (2 * b[m] + (c[m] - a[m]) * f + (2 * a[m] - 5 * b[m] + 4 * c[m] - d[m]) * f * f + (3 * b[m] - a[m] - 3 * c[m] + d[m]) * f * f * f)); }; // a smooth tube through the points
      g.surf((u, v) => { const p = P3(v), a = P3(v - 0.02), b = P3(v + 0.02), T = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(...T) || 1, t = T.map(c => c / l), X = Math.abs(t[0]) < 0.9 ? [1, 0, 0] : [0, 0, 1], k = X[0] * t[0] + X[2] * t[2]; let e = [X[0] - k * t[0], -k * t[1], X[2] - k * t[2]]; const el = Math.hypot(...e); e = e.map(c => c / el);
        const f = [t[1] * e[2] - t[2] * e[1], t[2] * e[0] - t[0] * e[2], t[0] * e[1] - t[1] * e[0]], an = u * TAU, R = r(v, an); return [0, 1, 2].map(m => p[m] + (e[m] * Math.cos(an) + f[m] * Math.sin(an)) * R); }, 10, o.nv || 24, Object.assign({ ds: true, j: 0, soft: 0.3 }, o)); };
    if (hs === 'wig' || hs === 'roundwig') { // plaited rows over the shaven head: long to the shoulders, or a round one cut above them
      const W1 = 0x17110d, W2 = 0x2c2018, round = hs === 'roundwig', yB = round ? 1.53 : L.collar ? 1.485 : fem ? 1.4 : 1.445;
      for (let i = 0; i < 26; i++) { const az = 1.0 + (TAU - 2.0) * (i / 25); lock(g, az, 0.12, 2.05, 0.036, { c: i % 2 ? W1 : W2, pad: 0.012, thick: 0.013, blunt: 1, yEnd: yB, out: 0.012, bf: fem && !round && !L.collar ? headToChest(1.5, 1.38) : null }); }
      for (let i = 0; i < 11; i++) { const az = -1.0 + 2.0 * i / 10; lock(g, az, 0.1, 1.33 + 0.13 * sst(0.55, 1, Math.abs(az)), 0.038, { c: i % 2 ? W1 : W2, pad: 0.014, thick: 0.011, blunt: 1 }); }
      if (L.headband) g.surf((u, v) => { const az = u * TAU, y = 1.72 + v * 0.02; return at(az, headR(y, az) + 0.03, y); }, 26, 1, { c: L.headband, b: BN.head, ds: true });
    } else if (hs === 'long' || (fem && hs !== 'bun' && hs !== 'braid')) fall(1.88, fem ? 1.24 : 1.41); // to the shoulders; a woman's down her back
    else if (hs === 'bun') { const zB = ZC - headR(1.69, PI); g.sph(0.052, 16, 11, { at: [0, 1.692, zB - 0.024], s: [1.12, 0.95, 0.82], c: mixHex(hair, 0x000000, 0.06), b: BN.head, soft: 0.3, j: 0 }); g.surf((u, v) => { const a = u * TAU, r = 0.036 - 0.004 * v; return [Math.cos(a) * r * 1.12, 1.692 + Math.sin(a) * r, zB + 0.012 - v * 0.016]; }, 16, 1, { c: L.headband || L.trim || dark, b: BN.head, ds: true, j: 0 }); }
    else if (hs === 'braid') { const sd = L.part || 1, up = L.collar ? 0.05 : 0.02, on = (az, y) => at(sd * az, bodyR(y, sd * az) + 0.012 + up, y), pts = [[sd * 0.075, 1.57, -0.07], [sd * 0.108, 1.525, -0.03], on(1.0, 1.45), on(0.72, 1.39), on(0.6, 1.32), on(0.56, 1.25)];
      rope(pts, v => (v > 0.93 ? 0.017 * (1 - (v - 0.93) / 0.075) : 0.0165 + 0.0075 * Math.abs(Math.sin(v * PI * 9))) * (1 - 0.18 * v), { nv: 64, c: (x, y) => mixHex(hair, 0x000000, 0.08 + 0.12 * Math.abs(Math.sin(y * 70 + x * 40))), bf: (x, y) => { const w = sst(1.55, 1.45, y); return w > 0.02 && w < 0.98 ? BW(BN.head, BN.chest, w) : w >= 0.98 ? BN.chest : BN.head; } });
      const e = on(0.565, 1.27); g.sph(0.0165, 8, 6, { at: e, s: [1.05, 0.7, 1.05], c: L.trim || 0xb3472e, b: BN.chest, j: 0 });
    } else if (hs === 'tied') { const z0 = ZC - headR(1.6, PI); // drawn back and bound with a cord
      rope([[0, 1.625, z0 + 0.022], [0, 1.612, z0 - 0.022], [0, 1.555, z0 - 0.04], [0, 1.48, z0 - 0.032], [0, 1.4, z0 - 0.022]], v => 0.026 * Math.pow(Math.sin(PI * Math.min(1, 0.16 + v * 0.84)), 0.6) + 0.001, { c: (x, y) => mixHex(hair, 0x000000, 0.06 + 0.1 * sst(1.55, 1.42, y)), b: BN.head });
      g.cyl(0.0215, 0.0215, 0.016, 10, { at: [0, 1.606, z0 - 0.026], rx: 0.7, c: L.trim || 0x5a3a24, b: BN.head, j: 0 });
    } else if (hs === 'ring') g.surf((u, v) => { const az = 1.5 + (TAU - 3.0) * u, e = sst(0, 0.2, Math.min(u, 1 - u)), yT = 1.662 + 0.036 * e, yL = 1.648 - (0.075 + 0.02 * -Math.cos(az)) * e, y = yT + (yL - yT) * v; return at(az, headR(y, az) + (-0.006 + (0.006 + 0.018 * e) * Math.pow(Math.sin(PI * v), 0.55)) + 0.0016 * Math.sin(az * 21) * Math.sin(PI * v) * e, y); }, 48, 9, { c: (x, y) => mixHex(hair, 0x000000, 0.03 + 0.04 * Math.sin(x * 120)), b: BN.head, soft: 0.3, j: 0, ds: true }); // bald on top, a wreath of hair round the back
    if (hs === 'bald' || hs === 'ring') { const q = palette(L).skin.map(c => Math.round(clamp(c * 1.03, 0, 1) * 255)), sk = (q[0] << 16) | (q[1] << 8) | q[2], in1 = mixHex(sk, 0x8a4a30, 0.2); // ears (Joseph's own are half hidden by his curls)
      for (const s of [-1, 1]) g.surf((u, v) => { const a = u * TAU, r = v, rim = Math.sin(Math.min(1, r) * PI), dent = r < 0.62 ? -0.005 * (1 - r / 0.62) : 0, y = Math.sin(a) * 0.029 * r, z = Math.cos(a) * 0.0175 * r * (1 - 0.3 * Math.max(0, -Math.sin(a))); // a shell: hollow in the middle, a rounded rim, narrower at the lobe
        return [s * (0.1075 + 0.011 * rim + dent + 0.006 * Math.max(0, -Math.cos(a)) * r + y * 0.1), 1.622 + y - z * 0.22, -0.018 + z + y * -0.18]; }, 18, 7, { c: (x, y, z) => mixHex(in1, sk, sst(0.3, 0.62, Math.hypot((y - 1.622) / 0.029, (z + 0.018) / 0.0175))), b: BN.head, j: 0, ds: true, soft: 1 }); }
    if (fem && L.headband && hs !== 'wig' && hs !== 'roundwig') g.surf((u, v) => { const az = u * TAU, y = 1.725 + v * 0.014; return at(az, headR(y, az) + 0.012, y); }, 26, 1, { c: L.headband, b: BN.head, ds: true });
  }
  // ---- long robe / dress over the trousers
  if (L.long || fem) {
    const col=robeCol(L),trim=L.trim2||L.trim||mixHex(col,0,0.4),hem=.088,y0=.86;
    // Fold ridges run down from the waist. Each edge of the hem follows
    // its own shin in a stride, and the front still settles on the lap.
    const pleat=(a,v)=>{
      const b=a+.067*v*Math.sin(5*a+.2);
      const fall=.011*Math.sin(12*b+.4)+.007*Math.sin(17*b+v*2)+.005*Math.sin(8*a);
      return (.17+.83*sst(0,.78,v))*fall;
    };
    const drape=(u,v)=>{
      const a=u*TAU,f=sst(0,1,v),r=pleat(a,v);
      const y=y0-(y0-hem)*v+(r*.64+.005*Math.cos(a*5))*f;
      return [Math.sin(a)*(.172+.073*f+r),y,.006+Math.cos(a)*(.14+.053*f+r)];
    };
    const weight=(x,y,z)=>{
      const left=x>=0,front=sst(-.02,.12,z)*sst(.86,.76,y);
      const k=.35+.35*sst(.86,.3,y),w=clamp(1-Math.abs(x-(left?.085:-.085))/(.2+.03*front),0,1)*lerpN(k,.97,front);
      return BW(0,y<.49?(left?8:10):(left?7:9),w);
    };
    const shadow=mixHex(col,0x25160d,.09);
    for(const [v0,v1,c,n] of [[0,.915,col,8],[.915,.925,shadow,1],[.925,.934,col,1],[.934,.956,trim,1],[.956,.989,col,1],[.989,1,shadow,1]]){
      g.surf((u,v)=>drape(u,lerpN(v0,v1,v)),52,n,{c,bf:weight,ds:true,soft:.68});
    }
  }
  // ---- shawl / mantle over the shoulders
  if (L.mantle && !egy) {
    /* v29 a shawl that really lies on the shoulders: from the neck out over them, then down in folds; open in front */
    const yB = L.mantleShort ? 1.17 : 0.93, mc = L.mantle, mt = L.mantleTrim || mixHex(mc, 0x000000, 0.35), O = 0.3;
    const hemY = cs => yB + (L.mantleShort ? 0.05 : 0.2) * Math.max(0, cs) - 0.03 * Math.max(0, -cs);
    const on = (u, v) => { const az = O + (TAU - 2 * O) * u, sn = Math.sin(az), cs = Math.cos(az), sh = Math.abs(sn), front = Math.max(0, cs), fl = Math.sin(az * 11) + 0.5 * Math.sin(az * 19 + 1);
      const hem = hemY(cs) + 0.007 * fl, k = v < 0.34 ? v / 0.34 : 1, d = v < 0.34 ? 0 : (v - 0.34) / 0.66;
      const y = v < 0.34 ? lerpN(1.508 - 0.02 * front, 1.425 + 0.022 * sh, Math.pow(k, 1.6)) : lerpN(1.425 + 0.022 * sh, hem, d);
      const rx = v < 0.34 ? lerpN(0.074, 0.212, Math.pow(k, 0.72)) : 0.212 + 0.05 * Math.sin(Math.min(1, d * 1.3) * PI * 0.5), rz = v < 0.34 ? lerpN(0.078, 0.137, Math.pow(k, 0.8)) : 0.137 + 0.03 * d;
      const fold = 0.0085 * fl * d; return [sn * (rx + fold), y, ZC + cs * (rz + fold) + (cs > 0 ? 0.004 : 0)]; };
    const bf = (x, y) => { const s = sst(0.15, 0.25, Math.abs(x)) * sst(1.44, 1.3, y); return s > 0.02 ? BW(BN.chest, x > 0 ? BN.uArmL : BN.uArmR, s * 0.42) : BW(BN.chest, BN.cape, sst(1.36, yB, y) * 0.35); };
    for (const [v0, v1, c, n] of [[0, 0.875, mc, 11], [0.875, 0.91, mt, 1], [0.91, 0.935, mc, 1], [0.935, 1, mt, 1]]) g.surf((u, v) => on(u, lerpN(v0, v1, v)), 56, n, { c, bf, ds: true, j: 0 }); // (strips of their own: one sheet coloured corner by corner left a blurred edge)
    fringe(g, u => on(u, 1), 92, 0.026, mixHex(mt, mc, 0.25), { bf });
  }
  // ---- Egyptian broad collar
  if (L.collar) { const c1 = L.collar, c2 = L.collar2 || mixHex(c1, 0xffffff, 0.3);
    // a broad collar of bead rows: from the neck out over the collarbones and the top of the shoulders, lying on the coat
    const cp = (az, v) => { const sh = Math.abs(Math.sin(az)), y = 1.492 - v * (0.1 + 0.03 * Math.max(0, Math.cos(az))) - v * v * 0.012 * sh, r = 0.075 + v * (0.122 + 0.064 * sh); return at(az, Math.max(r, bodyR(Math.min(y, 1.5), az) + 0.017 + 0.028 * sh * v), y + 0.034 * sh * v); };
    for (let k = 0; k < 5; k++) g.surf((u, v) => cp(u * TAU, (k + v * 1.02) / 5), 40, 1, { c: k % 2 ? c2 : c1, b: BN.chest, ds: true, j: 0 });
    for (let i = 0; i < 26; i++) { const p = cp(i / 26 * TAU, 1.0); g.sph(0.0085, 5, 4, { at: [p[0], p[1] - 0.004, p[2]], s: [1, 1.5, 1], c: i % 2 ? c1 : c2, b: BN.chest, j: 0, soft: 0.3 }); } } // the last row: drop beads
  // ---- sash
  if(L.sash){
    const base=L.sash,lit=mixHex(base,0xffefc6,.32),dark=mixHex(base,0x241b16,.27);
    const bandPoint=(az,v,pad=0)=>{
      const y=1.042-v*.063-.016*Math.cos(az+.75)+.005*Math.sin(az*3);
      const gather=.004*Math.sin(v*11+.4*Math.sin(az*4))+.002*Math.cos(az*21);
      const r=bodyR(y,az)+.022+pad+gather;
      return at(az,r,y);
    };
    const top=bandPoint(.8,.26,.014);
    for(const [v0,v1,c] of [[0,.09,dark],[.09,.19,lit],[.19,.78,base],[.78,.83,dark],[.83,.9,lit],[.9,1,dark]]){
      g.surf((u,v)=>bandPoint(TAU*u,lerpN(v0,v1,v)),36,c===base?4:1,{c,b:BN.pelvis,soft:.76,ds:true});
    }
    for(const j of [-1,1]){
      g.sph(.031,10,6,{at:[top[0]+j*.008,top[1]-j*.013,top[2]],s:[1.27,.58,.75],
        rz:.49*j,ry:.72,c:j===1?base:dark,b:BN.pelvis,soft:.8});
    }
    const tail=(u,v)=>{
      const q=(u-.5)*.062*(.65+.35*sst(0,.21,v)),bend=.012*Math.sin(v*4);
      const y=top[1]-.172*v+.3*q;
      const a=.8+q*5.3-.12*v,r=bodyR(y,a)+.04+.004*Math.sin(u*7+v*1.8)+bend;
      return at(a,r,y);
    };
    for(const [v0,v1,c] of [[0,.788,base],[.788,.82,dark],[.82,.865,lit],[.865,.926,base],[.926,.948,dark],[.948,1,base]]){
      g.surf((u,v)=>tail(u,lerpN(v0,v1,v)),8,v0?1:8,{c,b:BN.pelvis,soft:.75,ds:true});
    }
    for(let j=0;j<8;j++){
      const end=tail((j+.5)/8,1);
      g.cyl(.0014,.0027,.023,4,{at:[end[0],end[1]-.009,end[2]],c:j%2?base:lit,b:BN.pelvis,rx:-.24,ol:0});
    }
  }
}
const GOLDC = 0xe2b440;

// ------------------------------------------------------------------ the people
/* v30 the look of this person. The cast (faceShape or hairStyle chosen for one person: `own`) stay as they are; everybody who shares a look
   with others (townsfolk, guards, servants…) gets hair, beard, skin and cloth of their own out of a small pool, so no two neighbours match */
const POOL = { heb: ['short', 'curls', 'swept', 'long', 'tied', 'crop', 'mop', 'curly', 'ring', 'wild'], egm: ['wig', 'roundwig', 'bald', 'crop', 'roundwig', 'bald'], fem: ['long', 'braid', 'bun', 'long'], egf: ['wig', 'long', 'wig', 'braid', 'bun'], kid: ['curly', 'mop', 'crop', 'short', 'curls', 'swept'] };
const HAIRS = [0x2a1810, 0x1c120e, 0x3d2416, 0x54341e, 0x2a1810, 0x6a4022], VAR = new Map();
function personal(L, id) {
  if (L.own || L.faceShape || L.vary === false) return L;
  const h = hash(id + '#p'), fem = F.isFem(L), egy = F.isEgy(L), kid = !!L.kid, old = L.age === 'old', q = (k, n) => Math.floor(rnd(h, k) * n);
  let pool = kid ? POOL.kid : fem ? (egy ? POOL.egf : POOL.fem) : egy ? POOL.egm : POOL.heb; if (old && !fem && !egy) pool = ['ring', 'short', 'long', 'bald', 'swept'];
  const o = Object.assign({}, L), pick = q(1, pool.length + 1); if (pick < pool.length && !(L.hairStyle === 'wild')) o.hairStyle = pool[pick];
  const dk = [0, 0.1, -0.09, 0.05][q(2, 4)]; if (L.skin !== undefined) o.skin = dk >= 0 ? mixHex(L.skin, 0x5a3018, dk) : mixHex(L.skin, 0xf2c8a0, -dk * 1.4);
  if (!old && !egy && (L.hair === undefined || L.hair === 0x2a1810)) { o.hair = HAIRS[q(3, HAIRS.length)]; if (L.beardCol !== undefined) o.beardCol = mixHex(o.hair, L.beardCol, 0.3); }
  if (!egy && !fem && !kid && L.beard && L.beard !== 'false') o.beard = ['short', 'long', 'chin', 'short', 'full'][q(4, 5)];
  if (!L.stripes && L.top !== undefined) { const t = q(5, 5); if (t) o.top = mixHex(L.top, [0, 0x8a4a34, 0x4a6a80, 0x7a8a4a, 0xc89a50][t], egy ? 0.1 : 0.22); }
  const key = JSON.stringify(o); let v = VAR.get(key); if (!v) VAR.set(key, v = o); return v; // equal results share one object (and one gear mesh)
}
F.lookOf = n => (n.fl && n.flO === n.d.look ? n.fl : (n.flO = n.d.look, n.fl = personal(n.d.look, n.d.faceId || n.id)));
/* v30 everyone is Joseph's model, reshaped (core.js sculptBody): [shoulders, belly, coat length, 0.5 on | 1 without his satchel, curls pressed to the skull, curls fluffed] */
function bodyOf(n) {
  const L = F.lookOf(n), h = hash((n.d.faceId || n.id) + '#b'), fem = F.isFem(L), kid = !!L.kid, old = L.age === 'old', bld = L.build === undefined ? 1 : L.build, V = (k, s) => (rnd(h, k) - 0.5) * s;
  const sh = L.shoulders ?? (fem ? -0.13 : kid ? -0.1 : (bld - 1) * 0.42 + V(1, 0.1) - (old ? 0.05 : 0));
  const belly = L.belly ?? (fem || kid ? 0 : Math.max(0, bld > 1.15 ? (bld - 1.1) * 1.1 + V(2, 0.3) : V(2, 0.5) - 0.02));
  return [clamp(sh, -0.2, 0.22), clamp(belly, 0, 0.7), L.coatLen ?? V(3, 0.3) - 0.04, L.satchel ? 0.5 : 1, ...hairOf(L), 0].slice(0, 7);
}
/* called from Game's NPC drawing each frame: puts this person in the Joseph model (once), picks the mesh for the distance,
   hands the palette to the shader and adds their gear. Returns false when the old look should be drawn. */
/* v24 heroines: story women with a model of their own (Higgsfield → Meshy → tools/glb2hero.py), not the shared villager model.
   NPC id → asset name. Their painted faces stay as they are (no repaint, no drawn brows). */
F.HEROINES = { dinah: 'dinah', asenath: 'asenath' };
function heroine(n, sk, d, list, name) {
  const HA = G.HeroAsset, a = HA.get(name); if (!a) { HA.load(name); return false; } // the old look until it has arrived
  if (n.rig.def !== a.def) { n.rig = HA.swapRig(n.rig, a.def); n.sk = null; sk = null; n.fk = null; n.scale0 = n.d.scale || 1; n.scale = n.scale0 * 0.92;
    if (n.M) n.rig.update(G.m4trs(n.M, n.x, n.y + (n.d.dy || 0) + (n.hopY || 0), n.z, n.face, 0, 0, n.scale, n.scale, n.scale)); }
  if (!sk) sk = n.sk = { bones: n.rig.bones, bs: [0, 0, 0, 1.8] };
  const C = G.Game.COARSE; sk.mesh = a.mesh; sk.meshO = null; sk.tex = a.tex; sk.rc = null; sk.fx = null; sk.faceWarp = null; sk.bones = n.rig.bones;
  sk.outline = d < (C ? 24 : 40) && !n.d.emis; sk.shadow = !!(d < (C ? 22 : 34) || n.follow || G.Game.cineOn); sk.meshS = null;
  sk.emis = n.d.emis; sk.tint = n.tint || n.d.tint; sk.bs[0] = n.x; sk.bs[1] = n.y + 1; sk.bs[2] = n.z; sk.bs[3] = 1.9 * (n.scale || 1);
  list.push(sk); return true;
}
F.dress = function (n, sk, d, list) {
  if (!F.on || G.HeroAsset.off || n.d.animal || !n.d.look || n.d.noFolk) return false;
  { const hn = F.HEROINES[n.id]; if (hn && !(G.HeroAsset && G.HeroAsset.off)) return heroine(n, sk, d, list, hn); }
  if (!F.ready) { F.load(); return false; }
  const L = F.lookOf(n);
  if (n.rig.def !== F.def) { // first time: move them onto the GLB rig, pick their build
    n.rig = G.HeroAsset.swapRig(n.rig, F.def); n.sk = null; const h = hash(n.d.faceId || n.id), fem = F.isFem(L), kid = !!L.kid;
    const bld = L.build === undefined ? 1 : L.build;
    n.fk = { w: clamp(1 + (bld - 1) * 0.1 + (rnd(h, 1) - 0.5) * 0.06 - (fem ? 0.05 : 0), 0.9, 1.12), hd: (kid ? 1.16 : 1) * (1 + (rnd(h, 2) - 0.5) * 0.06), hx: 1 + (rnd(h, 4) - 0.5) * 0.12 - (fem ? 0.03 : 0), hy: 1 + (rnd(h, 5) - 0.5) * 0.08,
      mx: 0.91 + rnd(h, 8) * 0.18 }; // mouth animation keeps its small individual variation
    n.scale0 = n.d.scale || 1; n.scale = kid ? (n.d.scale || 0.7) * (0.97 + rnd(h, 3) * 0.06) /* children were already sized by their own scale */ : n.scale0 * (fem ? 0.95 : 1) * (L.tall || 0.95 + rnd(h, 3) * 0.1) * (L.age === 'old' ? 0.98 : 1);
    if (n.M) n.rig.update(G.m4trs(n.M, n.x, n.y + (n.d.dy || 0) + (n.hopY || 0), n.z, n.face, 0, 0, n.scale, n.scale, n.scale));
    sk = null;
  }
  if (!sk) { sk = n.sk = { bones: n.rig.bones, bs: [0, 0, 0, 1.8] }; }
  const C = G.Game.COARSE, lv = d > (C ? 19 : 34) ? F.lo2 : d > (C ? 9 : 18) ? F.lo : F.hi; // 15.5k / 7.5k / 3k triangles
  const face = faceOf(n);
  sk.mesh = lv.mesh; sk.tex = F.hi.tex; if (n.bodyL !== L) { n.bodyL = L; n.body = bodyOf(n); } sk.body = n.body; if (F.dbgBody) sk.body = F.dbgBody; sk.rc = palette(L); sk.bones = n.rig.bones;
  const bare = !!(sk.body && sk.body[6] > 0.9), bm = bare ? G.HeroAsset.shaven(lv) : null; if (bm) sk.mesh = bm; // v30 a shaven head is a head of its own, not a cap
  sk.fx = lv === F.lo2 ? null : act(face, n.rig); // (far away the face is a few pixels)
  sk.curl = n.curl = lv === F.lo2 ? 0.4 : G.HeroAsset.curl(n.curl, n.emote ? n.emote.k : n.act, n.st.speed || 0, !!(n.st.carry || n.st.staff || n.st.tool), n.talking, 1 / 60);
  // A rush stays between the clerk's fingers even when he pauses to reply.
  if(n.st.act==='registerGrain' && n.st.register)
    sk.curl=n.curl=.62+.053*n.st.register.touch-.044*n.st.register.rest;
  sk.faceWarp = face.warp; { const t = performance.now(), o = n.swayO; sk.sway = lv === F.lo2 ? null : (n.swayO = G.HeroAsset.sway(t - (n.swayT || 0) > 400 ? null : o, n.x, n.y, n.z, n.face, (t - (n.swayT || t)) / 1000)); n.swayT = t; } // v29
  sk.outline = d < (G.Game.COARSE ? 17 : 40) && !n.d.emis; sk.shadow = !!(d < (G.Game.COARSE ? 22 : 34) || n.follow || G.Game.cineOn); sk.meshS = sk.shadow ? F.lo2.mesh : null;
  sk.meshO = lv === F.hi && d > 7 ? (bare && G.HeroAsset.shaven(F.lo)) || F.lo.mesh : null; // v24 the outline pass draws the body again: beyond 7 m the 10k copy draws the same line
  sk.emis = n.d.emis; sk.tint = n.tint || n.d.tint; sk.bs[0] = n.x; sk.bs[1] = n.y + 1; sk.bs[2] = n.z; sk.bs[3] = 1.9 * (n.scale || 1);
  list.push(sk);
  const gm = d < (C ? 44 : 70) ? gearMesh(L, d > 7.8 && !n.talking) : null; // far away the headdress and beard are a few pixels
  if (gm) gm.use = G.Game.mw.frame;
  if (gm) { const gk = n.skG || (n.skG = { bs: sk.bs }); gk.meshO = null; gk.mesh = gm; gk.body = sk.body; gk.bones = n.rig.bones; gk.faceWarp = face.gearWarp; gk.outline = sk.outline; gk.shadow = sk.shadow && d < 16; gk.meshS = null; gk.emis = sk.emis; gk.tint = sk.tint; gk.bs = sk.bs; list.push(gk); }
  return true;
};
/* after the pose: a broader or slimmer frame, a bigger or smaller head (the shoulders carry the arms out without thickening them) */
F.shape = function (n) {
  const k = n.fk; if (!k || n.rig.def !== F.def) return; const s = n.rig.scl, w = k.w;
  s[BN.chest * 3] *= w; s[BN.chest * 3 + 2] *= 0.5 + 0.5 * w;
  for (const b of [BN.uArmL, BN.uArmR]) { s[b * 3] /= w; s[b * 3 + 2] /= 0.5 + 0.5 * w; }
  const bare = n.body && n.body[6] > 0.9; s[BN.head * 3] *= k.hd * (bare ? Math.max(1, k.hx || 1) : k.hx || 1) / w; s[BN.head * 3 + 1] *= k.hd * (bare ? Math.min(0.985, k.hy || 1) : k.hy || 1); /* (no egg heads among the shaven) */ s[BN.head * 3 + 2] *= k.hd / (0.5 + 0.5 * w);
  s[16 * 3] *= k.mx;
};
if (F.on && typeof document !== 'undefined') setTimeout(() => { F.load(); if (G.HeroAsset && !G.HeroAsset.off) for (const k in F.HEROINES) G.HeroAsset.load(F.HEROINES[k]); }, 0); // start fetching while the title screen shows, so nobody first appears in the old look
})(window.G);
