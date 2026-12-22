/* 약속의 길 — v19 GLB 캐릭터 에셋 (Higgsfield/Meshy → tools/glb2hero.py → assets/heroes/<이름>.{json,bin,jpg})
   변환된 캐릭터는 게임의 뼈대 순서(models.js HB)를 그대로 쓰므로 걷기·발 IK·감정 연기·물매 같은 기존 절차적 동작이
   그대로 적용된다. 뼈 위치(def)만 캐릭터마다 다르다. 셰이딩은 기존 캐릭터와 같은 셀 셰이딩에 색만 텍스처에서 읽는다.
   ?glb=0 이면 끈다 (예전 코드 캐릭터와 비교할 때). */
'use strict';
(function (G) {
const H = G.HeroAsset = { assets: {}, off: /[?&]glb=0/.test(location.search), av: 'a28' }; // av: bump when the files in assets/heroes change (browser cache)
const LINE = [0.55, 0.42, 0.36]; // 외곽선 색이 섞일 정점색 (따뜻한 갈색)

H.load = function (name, base) {
  if (H.off) return Promise.resolve(null);
  if (H.assets[name]) return H.assets[name].ready;
  const a = H.assets[name] = { name, mesh: null, tex: null, def: null };
  const root = base || 'assets/heroes/', dir = root + name;
  /* v23 the texture is the one the json names (a LOD mesh shares its full mesh's texture: one image, one GL texture) */
  /* v29 a file that failed on a shaky line is asked for twice more, and nothing touches the GPU before the canvas is up
     (cached files used to win that race on a second visit: the people fell back to the old code-built look) */
  const get = (url, as, n = 2) => fetch(url).then(r => { if (!r.ok) throw new Error(r.status); return r[as](); }).catch(e => { if (!n) throw e; return new Promise(ok => setTimeout(ok, 500)).then(() => get(url, as, n - 1)); });
  a.ready = Promise.all([
    get(dir + '.json?' + H.av, 'json').then(meta => H.img(root + (meta.tex || name + '.jpg')).then(img => [meta, img])),
    get(dir + '.bin?' + H.av, 'arrayBuffer'), G.R.whenUp, /^joseph/.test(name) ? H.img(root + 'folk_mask.png').catch(() => null) : null
  ]).then(([[meta, img], bin, , mask]) => {
    const nv = meta.verts; let o = 0;
    const take = (T, n) => { const v = new T(bin, o, n); o += n * T.BYTES_PER_ELEMENT; return v; };
    const pos = take(Float32Array, nv * 3), nrm = take(Float32Array, nv * 3), uv = take(Float32Array, nv * 2),
      bone = take(Float32Array, nv), soft = take(Float32Array, nv), idx = take(Uint16Array, meta.tris * 3);
    const d = new Float32Array(nv * 11);
    for (let i = 0; i < nv; i++) { const b = i * 11;
      d[b] = pos[i * 3]; d[b + 1] = pos[i * 3 + 1]; d[b + 2] = pos[i * 3 + 2];
      d[b + 3] = nrm[i * 3]; d[b + 4] = nrm[i * 3 + 1]; d[b + 5] = nrm[i * 3 + 2];
      d[b + 6] = LINE[0]; d[b + 7] = LINE[1]; d[b + 8] = LINE[2]; d[b + 9] = soft[i]; d[b + 10] = bone[i]; }
    let fl = null; if (mask) try { fl = swayWeights(d, pos, uv, bone, idx, mask); } catch (e) { console.warn('[HeroAsset] sway', e); }
    a.mesh = G.R.meshTex(d, uv, idx); a.tex = img.glTex || (img.glTex = G.R.texture(img));
    a.def = meta.def.map(e => [e[0], e[1], e[2], e[3], e[4]]); a.meta = meta; a.cpu = { pos, bone, fl }; // v23 js/folk.js measures the head and body outlines from these
    if (name === 'joseph') prepareJoseph(a, d, uv, idx, img);
    return a;
  }).catch(e => { console.warn('[HeroAsset] ' + name + ' 불러오기 실패', e); a.failed = true; return null; });
  return a.ready;
};
const IMGS = {};
H.img = url => IMGS[url] || (IMGS[url] = new Promise((ok, no) => { const im = new Image(); im.onload = () => ok(im); let n = 2; const go = () => { im.src = url + (url.includes('?') ? '' : '?' + H.av); }; im.onerror = e => n-- ? setTimeout(go, 500) : no(e); go(); }));
/* v29 cloth and hair that follow a moment later. Every vertex of the coat's skirt, the belt's loose end, the cuffs and the hair gets a
   weight 0..31 (from the garment mask, growing towards the hem and the tips, smoothed over the surface) in the high bits of its bone code;
   the shader moves it by H.sway(), a spring that trails behind the body, swings through when he stops and lifts when he falls. */
let MASK = null;
function maskAt(img) { if (MASK) return MASK; const w = 256, h = 768, c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(img, 0, 0, w, h); MASK = { w, h: h / 3, d: x.getImageData(0, 0, w, h).data }; return MASK; }
function swayWeights(d, pos, uv, bone, idx, img) {
  const M = maskAt(img), nv = bone.length, id = new Int32Array(nv), seen = new Map(), W = []; let n = 0; const FL = [];
  const m = (l, u, v, c) => M.d[((l * M.h + Math.min(M.h - 1, Math.max(0, Math.floor(v * M.h)))) * M.w + Math.min(M.w - 1, Math.max(0, Math.floor(u * M.w)))) * 4 + c] / 255;
  for (let i = 0; i < nv; i++) { const x = pos[i * 3], y = pos[i * 3 + 1], z = pos[i * 3 + 2], k = Math.round(x * 2000) + '_' + Math.round(y * 2000) + '_' + Math.round(z * 2000); let j = seen.get(k); if (j === undefined) { j = n++; seen.set(k, j); W.push(0); FL.push(0); } id[i] = j;
    const b0 = bone[i] % 32, u = uv[i * 2], v = uv[i * 2 + 1], coat = m(0, u, v, 2), hair = m(0, u, v, 1), cloth = m(1, u, v, 0), lea = m(1, u, v, 1), arm = b0 >= 3 && b0 <= 6; let w = 0;
    if (b0 === 2 || b0 === 15 || b0 === 16) w = hair > 0.4 ? 0.34 * G.clamp((Math.hypot(x, y - 1.67, z + 0.01) - 0.1) / 0.075, 0, 1) : 0;
    else if (arm) w = coat > 0.4 && y < 1.08 ? 0.16 * G.clamp((1.08 - y) / 0.14, 0, 1) : 0;
    else if (y < 0.98 && y > 0.4) w = Math.max(coat, lea * (y > 0.55 ? 1 : 0), cloth * (y > 0.62 ? 0.75 : 0) * G.clamp((y - 0.58) / 0.1, 0, 1)) * Math.pow(G.clamp((0.98 - y) / 0.48, 0, 1), 1.25);
    if ((b0 === 2 && hair > 0.4 && y > 1.5) || (lea > 0.45 && !arm && b0 !== 11 && b0 !== 12 && y > 0.48 && y < 0.975 && x > 0.055 && z > -0.06)) FL[j] = 1; /* v30 the hair; the satchel and the rope */
    if (w > W[j]) W[j] = w; }
  let A = Float32Array.from(W); const S = new Float32Array(n), C = new Float32Array(n); // three rounds of smoothing over the surface
  for (let r = 0; r < 3; r++) { S.fill(0); C.fill(0); for (let t = 0; t < idx.length; t += 3) { const a = id[idx[t]], b = id[idx[t + 1]], c = id[idx[t + 2]], s = A[a] + A[b] + A[c]; S[a] += s; S[b] += s; S[c] += s; C[a] += 3; C[b] += 3; C[c] += 3; }
    for (let j = 0; j < n; j++) if (C[j]) A[j] = A[j] * 0.35 + S[j] / C[j] * 0.65; }
  for (let i = 0; i < nv; i++) { const c = bone[i] + Math.round(G.clamp(A[id[i]], 0, 1) * 31) * 262144; d[i * 11 + 10] = FL[id[i]] ? -c - 1 : c; }
  return Uint8Array.from(id, j => FL[j]);
}
/* the spring: o = the state kept on the person. Position (not velocity) goes in, so it is right on foot, in a cutscene or on a cart. */
H.sway = function (o, x, y, z, face, dt, wind) {
  if (!o) return { x: 0, y: 0, z: 0, f: 0.003, s: 0, vx: 0, vy: 0, vz: 0, vs: 0, px: x, py: y, pz: z, pf: face };
  if (!(dt > 0.0005)) return o; dt = Math.min(dt, 0.05);
  let ux = (x - o.px) / dt, uy = (y - o.py) / dt, uz = (z - o.pz) / dt, uf = G.angDiff(o.pf, face) / dt; o.px = x; o.py = y; o.pz = z; o.pf = face;
  const sp = Math.hypot(ux, uz); if (sp > 16 || Math.abs(uy) > 20) { ux = uy = uz = uf = 0; } // teleported
  const c = G.clamp, k = sp > 0.01 ? Math.min(0.2, sp * 0.027) / sp : 0, tx = -ux * k, tz = -uz * k, ty = c(-uy * 0.022, -0.05, 0.17), ts = c(-uf * 0.018, -0.13, 0.13), n = dt > 0.02 ? 3 : 2, h = dt / n;
  for (let i = 0; i < n; i++) { const K = 190, D = 11.5; /* ≈2.2 swings a second, two of them before it hangs still */
    o.vx += (K * (tx - o.x) - D * o.vx) * h; o.vy += (K * (ty - o.y) - D * o.vy) * h; o.vz += (K * (tz - o.z) - D * o.vz) * h; o.vs += (K * (ts - o.s) - D * o.vs) * h;
    o.x += o.vx * h; o.y += o.vy * h; o.z += o.vz * h; o.s += o.vs * h; }
  o.f += ((0.003 + 0.004 * (wind || 1) + Math.min(0.016, sp * 0.0024)) - o.f) * Math.min(1, dt * 5); return o;
};
/* v30 how closed the hands are: open while he prays, waves, begs or offers something; a loose hand at rest; closing with the pace of the run; a fist round a tool */
const OPEN = new Set(['pray', 'wave', 'clap', 'present', 'reach', 'beg', 'raiseHands', 'prostrate', 'warmHands', 'pet', 'point', 'bless', 'crossArms', 'smoothMat', 'kneelPray', 'weep', 'laugh', 'stretch', 'lie', 'sleep']), GRIP = new Set(['swingStaffGuard', 'swing', 'thrust', 'sling', 'hoe', 'chop', 'mine', 'climb', 'push', 'shakeMat', 'grab', 'fish', 'shoot', 'flute']);
H.curl = function (now, act, sp, hold, talk, dt) { const want = act ? OPEN.has(act) ? 0.08 : GRIP.has(act) ? 1 : 0.4 : hold ? 0.95 : talk ? 0.22 : 0.34 + 0.6 * G.clamp((sp - 1.8) / 2.2, 0, 1); return now === undefined ? want : now + (want - now) * Math.min(1, dt * 9); };
H.get = name => { const a = H.assets[name]; return a && a.mesh ? a : null; };

function prepareJoseph(asset, data, uv, indices, img) {
  const { handL, handR } = G.HBI;
  // Taper the deformation out at the wrist so the original hand and sleeve stay joined.
  for (let i = 0; i < data.length; i += 11) {
    const side = data[i] > 0 ? handL : handR;
    const [, , x, y, z] = asset.def[side];
    if (Math.abs(data[i]) < 0.16 || data[i + 1] >= y) continue;
    const code = data[i + 10] < 0 ? -data[i + 10] - 1 : data[i + 10];
    if (code % 32 !== side && Math.floor(code / 32) % 32 !== side) continue;
    const amount = G.clamp((y - data[i + 1]) / 0.09, 0, 1);
    const scale = 1 - 0.18 * amount;
    data[i] = x + (data[i] - x) * scale;
    data[i + 1] = y + (data[i + 1] - y) * scale;
    data[i + 2] = z + (data[i + 2] - z) * scale;
  }
  asset.playerMesh = G.R.meshTex(data, uv, indices);
  asset.makeCloth = () => makeClothAtlas(img, asset.cpu.pos, uv, indices);
}

// The source model has a single baked atlas. Mark garment texels using the
// original surface, so the face, hair, neck and exposed hands keep their texture.
const CLOTH = { skin: 1, robe: 2, lining: 3, leather: 4, collar: 5, collarEdge: 6, hem: 7, cuff: 8, sandals: 9 };
function clothZone(x, y, z, r, g, b) {
  x = Math.abs(x);
  const peach = r > 156 && r - g > 32 && r - g < 105 && g >= b + 5 && g - b < 53 && r - b < 121;
  if (y > 1.484 || (y > 1.392 && x < 0.097 && peach) || (y < 1.01 && y > 0.69 && x > 0.17 && peach) || (y < 0.28 && peach)) return CLOTH.skin;
  if (y < 0.25) return CLOTH.sandals;
  const front = z > 0.036;
  const neck = Math.hypot(x / 0.151, (y - 1.49) / 0.199);
  if (front && y > 1.25 && neck > 0.58 && neck < 1.02) return neck < 0.66 || neck > 0.93 ? CLOTH.collar : CLOTH.collarEdge;
  if (y > 0.92 && y < 1.06 && (front || Math.abs(z) > 0.06) && x < 0.206 && r > g + 7 && g > b + 10 && r - b < 83) return CLOTH.leather;
  if ((y > 0.84 && y < 0.97 && x > 0.22) || (y > 0.421 && y < 0.477 && x < 0.17)) return y > 0.6 ? CLOTH.cuff : CLOTH.hem;
  if (y < 0.44 || (front && x < 0.057 && r - b < 47 && r - g < 28 && r + g + b > 390)) return CLOTH.lining;
  return CLOTH.robe;
}
function makeClothAtlas(img, pos, uv, indices) {
  const canvas = document.createElement('canvas'), w = canvas.width = img.width, h = canvas.height = img.height;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  ctx.drawImage(img, 0, 0);
  const original = ctx.getImageData(0, 0, w, h), src = original.data, zones = new Uint8Array(w * h);
  for (let i = 0; i < indices.length; i += 3) {
    const a = indices[i], b = indices[i + 1], c = indices[i + 2];
    const ax = uv[a * 2] * w, ay = uv[a * 2 + 1] * h;
    const bx = uv[b * 2] * w, by = uv[b * 2 + 1] * h;
    const cx = uv[c * 2] * w, cy = uv[c * 2 + 1] * h;
    const det = (bx - ax) * (cy - ay) - (by - ay) * (cx - ax);
    if (Math.abs(det) < 0.001) continue;
    const loX = Math.max(0, Math.floor(Math.min(ax, bx, cx))), hiX = Math.min(w, Math.ceil(Math.max(ax, bx, cx)));
    const loY = Math.max(0, Math.floor(Math.min(ay, by, cy))), hiY = Math.min(h, Math.ceil(Math.max(ay, by, cy)));
    for (let y = loY; y < hiY; y++) for (let x = loX; x < hiX; x++) {
      const dx = x + 0.5 - ax, dy = y + 0.5 - ay;
      const j = (dx * (cy - ay) - dy * (cx - ax)) / det, k = ((bx - ax) * dy - (by - ay) * dx) / det;
      if (j < -0.001 || k < -0.001 || j + k > 1.001) continue;
      const ix = y * w + x, t = ix * 4;
      if (zones[ix] === CLOTH.skin) continue;
      const l = 1 - j - k;
      zones[ix] = clothZone(pos[a * 3] * l + pos[b * 3] * j + pos[c * 3] * k,
        pos[a * 3 + 1] * l + pos[b * 3 + 1] * j + pos[c * 3 + 1] * k,
        pos[a * 3 + 2] * l + pos[b * 3 + 2] * j + pos[c * 3 + 2] * k, src[t], src[t + 1], src[t + 2]);
    }
  }
  // Color the atlas gutters too, keeping the original skin at UV seams and mip levels.
  for (let n = 0; n < 5; n++) {
    const snapshot = zones.slice();
    for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
      const i = y * w + x;
      if (!snapshot[i]) zones[i] = snapshot[i - 1] || snapshot[i + 1] || snapshot[i - w] || snapshot[i + w];
    }
  }
  return { canvas, ctx, original, zones, paint: ctx.createImageData(w, h) };
}

H.josephClothes = function (asset, look) {
  const top = look.top || look.bottom || 0xc7b896, linen = look.under || look.bottom || top;
  const trim = look.trim || look.collar || top, belt = look.belt || look.sash || 0x574132;
  const ornate = !!(look.collar || look.sash || look.mantle), outer = look.mantle || top;
  const sandals = look.sandal ? G.mixHex(look.sandal, 0x644830, 0.32) : look.barefoot ? 0x856a50 : 0x664a33;
  const colors = [0, 0, outer, linen, belt, look.collar || trim, look.collar2 || trim, ornate ? trim : top, look.gloves || (ornate ? trim : top), sandals];
  const polished = !!look.sash, key = colors.join('/') + '/' + polished;
  if (asset.clothKey === key) return asset.clothTex;
  const atlas = asset.clothAtlas || (asset.clothAtlas = asset.makeCloth());
  const { canvas, ctx, original, zones, paint } = atlas, src = original.data, dst = paint.data;
  dst.set(src);
  const rgb = colors.map(c => [c >> 16, (c >> 8) & 255, c & 255]);
  for (let i = 0; i < zones.length; i++) {
    const zone = zones[i];
    if (zone < CLOTH.robe) continue;
    const p = i * 4, r = src[p], g = src[p + 1], b = src[p + 2], l = r * 0.24 + g * 0.65 + b * 0.11;
    const neutral = Math.max(r, g, b) - Math.min(r, g, b) < 44;
    const standard = zone === CLOTH.leather || zone === CLOTH.sandals ? 109 : neutral && l > 159 ? 190 : g > r + 7 ? 128 : b > r + 12 ? 115 : 130;
    const shade = G.clamp((l - standard) * (polished ? 0.32 : 0.44), -43, 32), tint = rgb[zone];
    dst[p] = tint[0] + shade;
    dst[p + 1] = tint[1] + shade;
    dst[p + 2] = tint[2] + shade;
  }
  ctx.putImageData(paint, 0, 0);
  asset.clothTex = G.R.texture(canvas, asset.clothTex);
  asset.clothKey = key;
  return asset.clothTex;
};

/* 같은 객체의 rig를 다른 뼈 위치(def)의 rig로 바꾼다. 동작 상태(브레이크, IK, 천 시뮬레이션 등 rig에 붙은 값)는 그대로 옮긴다. */
const CORE = new Set(['def', 'n', 'rot', 'scl', 'off', 'world', 'bones', 'L']);
H.swapRig = function (rig, def) {
  if (rig.def === def) return rig;
  const r = new G.Rig(def); for (const k of Object.keys(rig)) if (!CORE.has(k)) r[k] = rig[k];
  r.rot.set(rig.rot); r.scl.set(rig.scl); r.off[0] = rig.off[0]; r.off[1] = rig.off[1]; r.off[2] = rig.off[2];
  return r;
};
})(window.G);
