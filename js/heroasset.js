/* 약속의 길 — v19 GLB 캐릭터 에셋 (Higgsfield/Meshy → tools/glb2hero.py → assets/heroes/<이름>.{json,bin,jpg})
   변환된 캐릭터는 게임의 뼈대 순서(models.js HB)를 그대로 쓰므로 걷기·발 IK·감정 연기·물매 같은 기존 절차적 동작이
   그대로 적용된다. 뼈 위치(def)만 캐릭터마다 다르다. 셰이딩은 기존 캐릭터와 같은 셀 셰이딩에 색만 텍스처에서 읽는다.
   ?glb=0 이면 끈다 (예전 코드 캐릭터와 비교할 때). */
'use strict';
(function (G) {
const H = G.HeroAsset = { assets: {}, off: /[?&]glb=0/.test(location.search), av: 'a31' }; // av: bump when the files in assets/heroes change (browser cache)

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
    get(dir + '.bin?' + H.av, 'arrayBuffer'), G.R.whenUp, /^joseph/.test(name) ? H.img(root + 'folk_mask.png?m4').catch(() => null) : null
  ]).then(([[meta, img], bin, , mask]) => {
    const nv = meta.verts; let o = 0;
    const take = (T, n) => { const v = new T(bin, o, n); o += n * T.BYTES_PER_ELEMENT; return v; };
    const pos = take(Float32Array, nv * 3), nrm = take(Float32Array, nv * 3), uv = take(Float32Array, nv * 2),
      bone = take(Float32Array, nv), soft = take(Float32Array, nv), idx = take(Uint16Array, meta.tris * 3);
    /* v61 the pieces of the painted picture lie edge to edge, so a point read at the rim of one piece took in the colour of the next (hair, gold and leather ran down a white robe as thin
       slits). For drawing, the rims lie up to a point further in (tools/uvinset.py); what a place is made of is still looked up where it was painted. */
    let uvD = uv; if (meta.inset) { const q = take(Int8Array, nv * 2), W = img.width * meta.inset; uvD = new Float32Array(uv.length); for (let i = 0; i < uvD.length; i++) uvD[i] = uv[i] + q[i] / W; }
    try { waist(bone, pos, uv, idx, meta.def, mask); } catch (e) { console.warn('[HeroAsset] waist', e); } // v61
    const hull = cleanNormals(pos, nrm, uv, bone, idx, mask); // v30
    const d = new Float32Array(nv * 11);
    for (let i = 0; i < nv; i++) { const b = i * 11;
      d[b] = pos[i * 3]; d[b + 1] = pos[i * 3 + 1]; d[b + 2] = pos[i * 3 + 2];
      d[b + 3] = nrm[i * 3]; d[b + 4] = nrm[i * 3 + 1]; d[b + 5] = nrm[i * 3 + 2];
      d[b + 6] = hull[i * 3]; d[b + 7] = hull[i * 3 + 1]; d[b + 8] = hull[i * 3 + 2]; /* v30 (was one constant line colour) the direction the ink line is pushed out */ d[b + 9] = soft[i]; d[b + 10] = bone[i]; }
    let fl = null; if (mask) try { fl = swayWeights(d, pos, uv, bone, idx, mask); } catch (e) { console.warn('[HeroAsset] sway', e); }
    a.mesh = G.R.meshTex(d, uvD, idx); a.mesh.hull = 1; a.mesh.folkUV = mask ? 1 : 0; a.tex = img.glTex || (img.glTex = G.R.texture(img, null, 3));
    if (mask) a.src = { d, uv, uvD, idx, img: mask }; // (js/folk.js asks for a shaven head: H.shaven)
    a.def = meta.def.map(e => [e[0], e[1], e[2], e[3], e[4]]); a.meta = meta; a.cpu = { pos, bone, fl }; // v23 js/folk.js measures the head and body outlines from these
    if (name === 'joseph') prepareJoseph(a, d, uv, uvD, idx, img);
    return a;
  }).catch(e => { console.warn('[HeroAsset] ' + name + ' 불러오기 실패', e); a.failed = true; return null; });
  return a.ready;
};
const IMGS = {};
H.img = url => IMGS[url] || (IMGS[url] = new Promise((ok, no) => { const im = new Image(); im.onload = () => ok(im); let n = 2; const go = () => { im.src = url + (url.includes('?') ? '' : '?' + H.av); }; im.onerror = e => n-- ? setTimeout(go, 500) : no(e); go(); }));
/* v30 the models came with their surface split along thousands of edges: at one and the same point two or three directions, up to 90° apart.
   Light broke into facets on the cheeks and the hair, and the ink line (the body pushed out along those directions) tore open into dashes all
   over the head. Here every point gets one direction for the line (returned), and the shading follows the form: hair and skin smooth
   (hair half rounded to the shape of the head, so the curls read as a few big locks), cloth smooth except at real folds. */
function cleanNormals(pos, nrm, uv, bone, idx, img) {
  const nv = bone.length, id = new Int32Array(nv), seen = new Map(); let n = 0;
  for (let i = 0; i < nv; i++) { const k = Math.round(pos[i * 3] * 1e5) + '_' + Math.round(pos[i * 3 + 1] * 1e5) + '_' + Math.round(pos[i * 3 + 2] * 1e5); let j = seen.get(k); if (j === undefined) seen.set(k, j = n++); id[i] = j; }
  const nt = idx.length / 3, FN = new Float32Array(nt * 3), CW = new Float32Array(nt * 3), A = new Float32Array(n * 3), first = new Int32Array(n + 1), P = i => [pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2]];
  for (let t = 0; t < nt; t++) { const v = [idx[t * 3], idx[t * 3 + 1], idx[t * 3 + 2]], p = v.map(P), e = (a, b) => [p[b][0] - p[a][0], p[b][1] - p[a][1], p[b][2] - p[a][2]], x = e(0, 1), y = e(0, 2);
    let nx = x[1] * y[2] - x[2] * y[1], ny = x[2] * y[0] - x[0] * y[2], nz = x[0] * y[1] - x[1] * y[0]; const l = Math.hypot(nx, ny, nz); if (l > 1e-12) { nx /= l; ny /= l; nz /= l; } FN[t * 3] = nx; FN[t * 3 + 1] = ny; FN[t * 3 + 2] = nz;
    for (let c = 0; c < 3; c++) { const a = e(c, (c + 1) % 3), b = e(c, (c + 2) % 3), la = Math.hypot(...a), lb = Math.hypot(...b), w = la && lb && l > 1e-12 ? Math.acos(Math.max(-1, Math.min(1, (a[0] * b[0] + a[1] * b[1] + a[2] * b[2]) / (la * lb)))) : 0; // each face counts by its angle at the point
      CW[t * 3 + c] = w; const j = id[v[c]]; A[j * 3] += nx * w; A[j * 3 + 1] += ny * w; A[j * 3 + 2] += nz * w; first[j + 1]++; } }
  const norm = (T, m) => { for (let j = 0; j < m; j++) { const l = Math.hypot(T[j * 3], T[j * 3 + 1], T[j * 3 + 2]) || 1; T[j * 3] /= l; T[j * 3 + 1] /= l; T[j * 3 + 2] /= l; } }; norm(A, n);
  for (let j = 0; j < n; j++) first[j + 1] += first[j]; const fill = first.slice(), list = new Int32Array(nt * 3); for (let k = 0; k < nt * 3; k++) list[fill[id[idx[k]]]++] = k;
  // what each point is: 1 skin, 2 hair, 0 cloth
  const kind = new Uint8Array(n), M = img ? maskAt(img) : null, m = (u, v, c) => M.d[(Math.min(M.h - 1, Math.max(0, Math.floor(v * M.h))) * M.w + Math.min(M.w - 1, Math.max(0, Math.floor(u * M.w)))) * 4 + c];
  for (let i = 0; i < nv; i++) { const b = bone[i] % 32, head = b === 2 || b === 15 || b === 16, y = pos[i * 3 + 1]; if (M) { if (head && y > 1.5 && m(uv[i * 2], uv[i * 2 + 1], 1) > 110) kind[id[i]] = 2; else if (!kind[id[i]] && m(uv[i * 2], uv[i * 2 + 1], 0) > 120) kind[id[i]] = 1; } else if (!kind[id[i]] && (head || b === 11 || b === 12)) kind[id[i]] = 1; }
  let S = Float32Array.from(A); for (let r = 0; r < 4; r++) { const T = new Float32Array(n * 3); // skin and hair: the directions are smoothed over the surface
    for (let t = 0; t < nt; t++) { const a = id[idx[t * 3]], b = id[idx[t * 3 + 1]], c = id[idx[t * 3 + 2]]; if (!kind[a] && !kind[b] && !kind[c]) continue; for (const [p, q] of [[a, b], [b, c], [c, a], [b, a], [c, b], [a, c]]) if (kind[p] === kind[q]) { T[p * 3] += S[q * 3]; T[p * 3 + 1] += S[q * 3 + 1]; T[p * 3 + 2] += S[q * 3 + 2]; } }
    norm(T, n); for (let j = 0; j < n; j++) if (kind[j]) for (let k = 0; k < 3; k++) T[j * 3 + k] = S[j * 3 + k] * 0.8 + T[j * 3 + k]; else for (let k = 0; k < 3; k++) T[j * 3 + k] = S[j * 3 + k]; norm(T, n); S = T; }
  for (let i = 0; i < nv; i++) { const j = id[i]; let x = 0, y = 0, z = 0;
    if (kind[j]) { x = S[j * 3]; y = S[j * 3 + 1]; z = S[j * 3 + 2]; if (kind[j] === 2) { const ex = pos[i * 3], ey = pos[i * 3 + 1] - 1.655, ez = pos[i * 3 + 2] + 0.016, l = Math.hypot(ex, ey, ez) || 1; x = x * 0.8 + ex / l * 0.42; y = y * 0.8 + ey / l * 0.42; z = z * 0.8 + ez / l * 0.42; } }
    else for (let q = first[j]; q < first[j + 1]; q++) { const k = list[q], t = (k / 3 | 0) * 3; if (FN[t] * nrm[i * 3] + FN[t + 1] * nrm[i * 3 + 1] + FN[t + 2] * nrm[i * 3 + 2] > 0.25) { x += FN[t] * CW[k]; y += FN[t + 1] * CW[k]; z += FN[t + 2] * CW[k]; } }
    const l = Math.hypot(x, y, z); if (l > 1e-6) { nrm[i * 3] = x / l; nrm[i * 3 + 1] = y / l; nrm[i * 3 + 2] = z / l; } }
  const H3 = new Float32Array(nv * 3); for (let i = 0; i < nv; i++) for (let k = 0; k < 3; k++) H3[i * 3 + k] = A[id[i] * 3 + k]; return H3;
}
/* v61 허리띠는 골반에 단단히 매여 있어요. 띠와 매듭의 점들이 절반쯤 왼쪽 허벅지에 묶여 있어서 걸을 때마다 띠가 다리를 따라 오르내렸고, 늘어진 끈은 왼다리와 오른다리에 번갈아 묶여 비틀렸어요.
   이제 허리 높이는 모두 골반이 잡고, 엉덩관절 아래로 내려가면서 다리가 옷을 조금씩 넘겨받아요. 주머니는 한 덩어리로, 끈은 두 다리 사이에서 똑바로 드리워요. */
function waist(bone, pos, uv, idx, def, img) {
  const J = (def[7][3] + def[9][3]) / 2, M = img ? maskAt(img) : null, n = bone.length, key = i => Math.round(pos[i * 3] * 2000) + '_' + Math.round(pos[i * 3 + 1] * 2000) + '_' + Math.round(pos[i * 3 + 2] * 2000), K = new Array(n), lea = new Set(), end = new Set(); // (a point painted in two places is one point: both halves move alike)
  const strap = i => pos[i * 3] > -0.03 && pos[i * 3] < 0.058 && pos[i * 3 + 1] < J + 0.1 && pos[i * 3 + 1] > J - 0.2 && pos[i * 3 + 2] > 0.05;
  for (let i = 0; i < n; i++) K[i] = key(i);
  if (M) { for (let i = 0; i < n; i++) if (pos[i * 3 + 2] > 0.02 && pos[i * 3 + 1] > J - 0.24 && pos[i * 3 + 1] < J + 0.2 && M.d[((M.h + Math.min(M.h - 1, Math.max(0, Math.floor(uv[i * 2 + 1] * M.h)))) * M.w + Math.min(M.w - 1, Math.max(0, Math.floor(uv[i * 2] * M.w)))) * 4 + 1] > 110) lea.add(K[i]);
    for (let t = 0; t < idx.length; t += 3) { const v = [idx[t], idx[t + 1], idx[t + 2]]; if (v.filter(i => lea.has(K[i])).length > 1 && v.every(strap)) for (const i of v) end.add(K[i]); } }
  const sm = (a, b, x) => { const k = Math.max(0, Math.min(1, (x - a) / (b - a))); return k * k * (3 - 2 * k); };
  for (let i = 0; i < n; i++) { const x = pos[i * 3], y = pos[i * 3 + 1], z = pos[i * 3 + 2]; if (y < J - 0.24 || y > J + 0.3) continue;
    const c = bone[i], b0 = c % 32, b1 = Math.floor(c / 32) % 32, w = (Math.floor(c / 1024) % 256) / 255, s = [0, 0, 0, 0], at = b => b === 0 ? 0 : b === 1 ? 1 : b === 7 ? 2 : b === 9 ? 3 : -1, p = at(b0), q = w > 0 ? at(b1) : p; if (p < 0 || q < 0) continue;
    s[p] += 1 - w; s[q] += w;
    if (end.has(K[i])) { s[0] = 1; s[1] = s[2] = s[3] = 0; if (lea.has(K[i])) pos[i * 3 + 2] += 0.006; } // the loose end hangs straight down from the knot, a finger's breadth off the cloth
    else if (lea.has(K[i]) && x >= 0.058 && x < 0.2 && y > J - 0.1) { s[0] = 0.9; s[1] = s[3] = 0; s[2] = 0.1; } // the pouch
    else { let k = sm(J - 0.075, J + 0.085, y); if (z > 0.03) k = 1 - (1 - k) * (1 - 0.7 * (1 - sm(0.03, 0.1, Math.abs(x - 0.02))) * sm(J - 0.24, J - 0.14, y)); /* (in front, between the legs, the cloth hangs from the belt: each leg pulls it to its own side) */ s[0] += (s[2] + s[3]) * k; s[2] *= 1 - k; s[3] *= 1 - k; }
    const B = [0, 1, 7, 9], o = [0, 1, 2, 3].sort((a, b) => s[b] - s[a]), t = s[o[0]] + s[o[1]]; bone[i] = B[o[0]] + 32 * B[o[1]] + 1024 * Math.round(s[o[1]] / t * 255); }
}
/* v29 cloth and hair that follow a moment later. Every vertex of the coat's skirt, the belt's loose end, the cuffs and the hair gets a
   weight 0..31 (from the garment mask, growing towards the hem and the tips, smoothed over the surface) in the high bits of its bone code;
   the shader moves it by H.sway(), a spring that trails behind the body, swings through when he stops and lifts when he falls. */
let MASK = null;
function maskAt(img) { if (MASK) return MASK; const w = 256, h = 768, c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(img, 0, 0, w, h); MASK = { w, h: h / 3, d: x.getImageData(0, 0, w, h).data }; return MASK; }
/* v30 a shaven head. It used to be a shell laid over the pressed curls: its rim stood off the forehead like a swimming cap, and it took the light
   differently. Now the head itself has a crown: the skin of the brow, the temples and the nape is measured, the surface is carried on from there over
   the top (a height over the skull for every direction, relaxed until it is smooth), and every point of the hair is moved onto it and becomes skin. */
H.crownGeometry = function (sr, M) {
  const d0 = sr.d, idx = sr.idx, nv = d0.length / 11, d = new Float32Array(d0), uv = new Float32Array(sr.uv), PI = Math.PI;
  const C = [0, 1.668, -0.016], S = [0.121, 0.142, 0.125], NA = 96, NT = 64, G0 = new Float32Array(NA * NT).fill(NaN), HD = new Uint8Array(nv), HR = new Uint8Array(nv);
  const mk = (i, c) => M.d[(Math.min(M.h - 1, Math.max(0, Math.floor(uv[i * 2 + 1] * M.h))) * M.w + Math.min(M.w - 1, Math.max(0, Math.floor(uv[i * 2] * M.w)))) * 4 + c];
  let plain = -1, pb = 9; for (let i = 0; i < nv; i++) { const b = i * 11, code = d[b + 10] < 0 ? -d[b + 10] - 1 : d[b + 10], bn = code % 32; HD[i] = bn === 2 || bn === 15 || bn === 16 ? 1 : 0; HR[i] = HD[i] && d[b + 10] < 0 && d[b + 1] > 1.5 ? 1 : 0;
    if (HD[i] && !HR[i] && mk(i, 0) > 240) { const e = Math.hypot(d[b], d[b + 1] - 1.69, d[b + 2] - 0.11); if (e < pb) { pb = e; plain = i; } } }
  if (plain < 0) return null;
  // direction from the middle of the skull → [round the head 0..NA, down from the crown 0..NT, height over the skull in metres]
  const dir = (x, y, z) => { const qx = (x - C[0]) / S[0], qy = (y - C[1]) / S[1], qz = (z - C[2]) / S[2], l = Math.hypot(qx, qy, qz) || 1, k = Math.hypot(qx * S[0], qy * S[1], qz * S[2]); return [((Math.atan2(qx, qz) / (2 * PI) + 1) % 1) * NA, Math.acos(Math.max(-1, Math.min(1, qy / l))) / PI * NT, k * (1 - 1 / l)]; };
  const put = (x, y, z) => { if (Math.abs(x) > 0.094 && y > 1.565 && y < 1.7 && z < 0.03 && z > -0.075) return; /* (not the ear: the skull runs on beneath it) */ const [u, v, h] = dir(x, y, z), k = Math.min(NT - 1, v | 0) * NA + (u | 0) % NA, hh = Math.max(-0.02, Math.min(0.0095, h)); if (!(G0[k] >= hh)) G0[k] = hh; };
  for (let t = 0; t < idx.length; t += 3) { const A = idx[t] * 11, B = idx[t + 1] * 11, D = idx[t + 2] * 11, hr = HR[idx[t]] + HR[idx[t + 1]] + HR[idx[t + 2]]; if (!HD[idx[t]] || hr === 3 || Math.min(d[A + 1], d[B + 1], d[D + 1]) < 1.44) continue;
    const n = hr ? 2 : 8; for (let i = 0; i <= n; i++) for (let j = 0; i + j <= n; j++) { const u = i / n, v = j / n, w = 1 - u - v, s = [0, 1, 2].map(k => d[A + k] * w + d[B + k] * u + d[D + k] * v); if (!hr || (i === n && !HR[idx[t + 1]]) || (j === n && !HR[idx[t + 2]]) || (w === 1 && !HR[idx[t]])) put(...s); } }
  const want = (u, v) => { const az = u / NA * 2 * PI, th = v / NT * PI, c = Math.cos(az), top = 1 - Math.min(1, th / 0.95), side = c > 0 ? 0.007 * c - 0.010 * (1 - c) : -0.010 * (1 + c) + 0.001 * -c; return side * (1 - top * top) - 0.019 * top * top; };
  // The shape target and latitude weights are invariant over all passes.
  const target = new Float64Array(NA * NT), latitude = new Float64Array(NT);
  for (let v = 0; v < NT; v++) {
    const sv = Math.sin((v + 0.5) / NT * PI);
    latitude[v] = Math.min(1, 0.25 / (sv * sv + 0.02));
    for (let u = 0; u < NA; u++) target[v * NA + u] = want(u, v);
  }
  const known = new Uint8Array(NA * NT), F = new Float32Array(NA * NT); for (let k = 0; k < NA * NT; k++) { const v = k / NA | 0; known[k] = G0[k] === G0[k] && v > NT * 0.3 ? 1 : 0; F[k] = known[k] ? G0[k] : target[k]; }
  for (let r = 0; r < 260; r++) for (let v = 0; v < NT; v++) for (let u = 0; u < NA; u++) { const k = v * NA + u; if (known[k] && r < 220) continue; // (in the last rounds the skin's own little steps are smoothed out too)
    const up = v ? k - NA : v * NA + (u + NA / 2) % NA, dn = v < NT - 1 ? k + NA : k, l = v * NA + (u + NA - 1) % NA, q = v * NA + (u + 1) % NA, wa = latitude[v]; F[k] += ((F[up] + F[dn] + (F[l] + F[q]) * wa) / (2 + 2 * wa) - F[k]) * (known[k] ? 0.12 : 0.97); if (!known[k]) F[k] += (target[k] - F[k]) * 0.012; }
  const at = (u, v) => { u = ((u - 0.5) % NA + NA) % NA; v = Math.max(0, Math.min(NT - 1.001, v - 0.5)); const a0 = u | 0, b0 = v | 0, fu = u - a0, fv = v - b0, a1 = (a0 + 1) % NA; return (F[b0 * NA + a0] * (1 - fu) + F[b0 * NA + a1] * fu) * (1 - fv) + (F[(b0 + 1) * NA + a0] * (1 - fu) + F[(b0 + 1) * NA + a1] * fu) * fv; };
  const on = (u, v, sink) => { const az = u / NA * 2 * PI, th = v / NT * PI, st = Math.sin(th), q = [st * Math.sin(az) * S[0], Math.cos(th) * S[1], st * Math.cos(az) * S[2]], k = Math.hypot(...q), h = 1 + (at(u, v) - sink) / k; return [C[0] + q[0] * h, C[1] + q[1] * h, C[2] + q[2] * h]; };
  const nor = (x, y, z) => { const [u, v] = dir(x, y, z), e = 1.6, vv = Math.max(1.2, Math.min(NT - 1.2, v)), eu = e / Math.max(0.15, Math.sin(vv / NT * PI)), a1 = on(u + eu, vv, 0), a0 = on(u - eu, vv, 0), b1 = on(u, vv + e, 0), b0 = on(u, vv - e, 0), p = [0, 1, 2].map(k => a1[k] - a0[k]), q = [0, 1, 2].map(k => b1[k] - b0[k]);
    let n = [p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]]; const l = (Math.hypot(...n) || 1) * (n[0] * x + n[1] * (y - C[1]) + n[2] * (z - C[2]) < 0 ? -1 : 1); return n.map(c => c / l); };
  // how near each point lies to the old hairline, over the surface (1 on it … 0 three steps away)
  const id = new Int32Array(nv), seen = new Map(); let n = 0; for (let i = 0; i < nv; i++) { const k = Math.round(d0[i * 11] * 1e5) + '_' + Math.round(d0[i * 11 + 1] * 1e5) + '_' + Math.round(d0[i * 11 + 2] * 1e5); let j = seen.get(k); if (j === undefined) seen.set(k, j = n++); id[i] = j; }
  const hair = new Uint8Array(n), skin = new Uint8Array(n), nearH = new Float32Array(n); for (let t = 0; t < idx.length; t += 3) { const v = [idx[t], idx[t + 1], idx[t + 2]], h = v.every(i => HR[i]); for (const i of v) (h ? hair : skin)[id[i]] = 1; } for (let j = 0; j < n; j++) nearH[j] = hair[j] ? 1 : 0;
  for (let r = 0; r < 4; r++) { const T = nearH.slice(); for (let t = 0; t < idx.length; t += 3) { const j = [id[idx[t]], id[idx[t + 1]], id[idx[t + 2]]], m = Math.max(nearH[j[0]], nearH[j[1]], nearH[j[2]]) - 0.24; for (const q of j) if (T[q] < m) T[q] = m; } nearH.set(T); }
  const P0 = plain * 11, pu = uv[plain * 2], pv = uv[plain * 2 + 1], soft = d0[P0 + 9];
  for (let i = 0; i < nv; i++) { const b = i * 11, j = id[i]; if (!HD[i] || nearH[j] <= 0.03) continue; const x = d0[b], y = d0[b + 1], z = d0[b + 2];
    if (HR[i]) { const edge = skin[j] && !hair[j], [u, v] = dir(x, y, z), p = on(u, v, 0), k = Math.min(NT - 1, v | 0) * NA + (u | 0) % NA, q = !edge && known[k] && !skin[j] ? on(u, v, 0.0016) : p; d[b] = q[0]; d[b + 1] = q[1]; d[b + 2] = q[2]; const c = -d0[b + 10] - 1; d[b + 10] = c % 262144; d[b + 9] = soft; uv[i * 2] = pu; uv[i * 2 + 1] = pv; }
    const nn = nor(x, y, z), w = HR[i] ? 1 : nearH[j] * (y > 1.6 ? 1 : 0.6); for (const o of [3, 6]) { let l = 0; for (let k = 0; k < 3; k++) { d[b + o + k] = d0[b + o + k] * (1 - w) + nn[k] * w; l += d[b + o + k] ** 2; } l = Math.sqrt(l) || 1; for (let k = 0; k < 3; k++) d[b + o + k] /= l; } }
  const keep = [], ex = new Map(), exD = [], exU = [], twin = i => { let k = ex.get(i); if (k === undefined) { ex.set(i, k = nv + ex.size); for (let q = 0; q < 11; q++) exD.push(d[i * 11 + q]); exU.push(pu, pv); } return k; }; // (a triangle that is half hair takes one plain colour: its skin corners get a twin)
  for (let t = 0; t < idx.length; t += 3) { const v = [idx[t], idx[t + 1], idx[t + 2]]; if (v.every(i => HR[i])) { const [p, q, r] = v.map(i => [d[i * 11], d[i * 11 + 1], d[i * 11 + 2]]), e = [0, 1, 2].map(k => q[k] - p[k]), f = [0, 1, 2].map(k => r[k] - p[k]), m = [e[1] * f[2] - e[2] * f[1], e[2] * f[0] - e[0] * f[2], e[0] * f[1] - e[1] * f[0]]; if (m[0] * (p[0] - C[0]) + m[1] * (p[1] - C[1]) + m[2] * (p[2] - C[2]) <= 1e-12) continue; } keep.push(...(v.some(i => HR[i]) ? v.map(i => HR[i] ? i : twin(i)) : v)); } // the undersides of the curls are gone
  const D2 = new Float32Array(d.length + exD.length), U2 = new Float32Array(uv.length + exU.length); D2.set(d); D2.set(exD, d.length); U2.set(uv); U2.set(exU, uv.length);
  return {d: D2, uv: U2, idx: Uint16Array.from(keep)};
};
H.prepareCrown = a => {
  if (!a || !a.src || a.bald !== undefined || a.crown || a.preparing || !G.Details?.enabled) return;
  const {d, uv, idx, img} = a.src;
  a.preparing = G.Details.ask('crown', {d, uv, idx, mask: maskAt(img)}, result => {
    a.preparing = false;
    if (a.bald === undefined && result) a.crown = result;
  });
};
H.shaven = function (a) {
  if (a.bald !== undefined) return a.bald;
  if (!a.src) return null;
  // On a direct load into the city, use the first available resolution
  // for a moment while the other two are still being computed.
  if (a.preparing) {
    const {lo, lo2, hi} = G.Folk;
    const alt = [lo, lo2, hi].find(b => b && (b.crown || b.bald));
    return alt ? H.shaven(alt) : null;
  }
  const q = a.crown || H.crownGeometry(a.src, maskAt(a.src.img));
  a.crown = null;
  if (!q) return a.bald = null;
  const m = G.R.meshTex(q.d, q.uv, q.idx);
  m.hull = 1; m.folkUV = 1;
  return a.bald = m;
};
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
const OPEN = new Set(['dreamPetition', 'pray', 'wave', 'clap', 'present', 'reach', 'beg', 'raiseHands', 'prostrate', 'warmHands', 'pet', 'point', 'bless', 'crossArms', 'smoothMat', 'kneelPray', 'weep', 'laugh', 'stretch', 'lie', 'sleep', 'cloakReach']), GRIP = new Set(['swingStaffGuard', 'swing', 'thrust', 'sling', 'hoe', 'chop', 'mine', 'climb', 'push', 'shakeMat', 'grab', 'fish', 'shoot', 'flute', 'cloakHold', 'cloakCarry', 'cloakShow', 'cloakFist']);
H.curl = function (now, act, sp, hold, talk, dt) { const want = act ? OPEN.has(act) ? 0.08 : (act==='tapDoor' || act==='latch' || GRIP.has(act)) ? 1 : 0.4 : hold ? 0.95 : talk ? 0.22 : 0.34 + 0.6 * G.clamp((sp - 1.8) / 2.2, 0, 1); return now === undefined ? want : now + (want - now) * Math.min(1, dt * 9); };
H.get = name => { const a = H.assets[name]; return a && a.mesh ? a : null; };

function prepareJoseph(asset, data, uv, uvD, indices, img) {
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
  asset.playerMesh = G.R.meshTex(data, uvD, indices); asset.playerMesh.hull = asset.playerMesh.folkUV = 1;
  if(G.Fleece&&asset.cpu.fl) asset.mesh.locks=asset.playerMesh.locks=G.Fleece.hair(data,uv,indices);
  const mask = asset.src && asset.src.img, shape = { pos: asset.cpu.pos, uv, indices, bone: asset.cpu.bone };
  asset.makeCloth = () => Object.assign(H.clothZones(clothPixels(img, mask, shape)), { img });
  /* v59 worked out in the background thread while the title is up; made here on the spot only when he is needed sooner than that */
  if (G.Details && G.Details.enabled) try { G.Details.ask('cloth', clothPixels(img, mask, shape), r => { if (r && r.zones && !asset.clothAtlas) asset.clothAtlas = Object.assign(r, { img }); }); } catch (e) { }
}

// The source model has a single baked atlas. Mark garment texels using the
// original surface, so the face, hair, neck and exposed hands keep their texture.
const CLOTH = { skin: 1, robe: 2, lining: 3, leather: 4, collar: 5, collarEdge: 6, hem: 7, cuff: 8, sandals: 9 };
// How far out a point of the shoulders lies in the broad collar (0 at the neck, 1 at its rim): deep on the breast, shallower behind.
const yoke = (x, y, z) => { const k = G.clamp((z + 0.05) / 0.086, 0, 1); return Math.hypot(x / 0.151, (y - 1.49) / (0.118 + 0.081 * k * k * (3 - 2 * k))); };
function clothZone(x, y, z, r, g, b, bare, hide) {
  x = Math.abs(x);
  if (hide > 110 && y > 0.45 && y < 1.2 && x < 0.27) return CLOTH.leather; // v67 belt and pouch are one piece of leather, as the painted mask has them (half of each used to take the robe's colour)
  if (y < 1.6 && y > 0.28 && ((b > r + 12 && b > g - 6) || (g > r + 14 && b > r + 4))) return y > 1.25 && yoke(x, y, z) < 1.02 ? CLOTH.collar : CLOTH.robe; /* v46 blue and teal thread of the old coat is never skin; only inside the ring of the collar is it gold (it left yellow rags on his shoulder blades) */
  const peach = bare >= 0 ? bare > 110 : r > 156 && r - g > 32 && r - g < 105 && g >= b + 5 && g - b < 53 && r - b < 121;
  if (y > 1.484 || (y > 1.392 && x < 0.097 && peach) || (y < 1.01 && y > 0.69 && x > 0.17 && peach) || (y < 0.28 && peach)) return CLOTH.skin;
  if (y < 0.25) return CLOTH.sandals;
  const front = z > 0.036;
  const neck = Math.hypot(x / 0.151, (y - 1.49) / 0.199);
  if (z <= 0.036 && y > 1.3 && yoke(x, y, z) < 1.02) return yoke(x, y, z) < 0.5 || yoke(x, y, z) > 0.84 ? CLOTH.collar : CLOTH.collarEdge; // the same ring over the shoulders and round the back of the neck
  if (front && y > 1.25 && neck > 0.58 && neck < 1.02) return neck < 0.66 || neck > 0.93 ? CLOTH.collar : CLOTH.collarEdge;
  if (y > 0.92 && y < 1.06 && (front || Math.abs(z) > 0.06) && x < 0.206 && r > g + 7 && g > b + 10 && r - b < 83) return CLOTH.leather;
  if ((y > 0.84 && y < 0.97 && x > 0.22) || (y > 0.421 && y < 0.477 && x < 0.17)) return y > 0.6 ? CLOTH.cuff : CLOTH.hem;
  if (y < 0.44 || (front && x < 0.057 && r - b < 47 && r - g < 28 && r + g + b > 390)) return CLOTH.lining;
  return CLOTH.robe;
}
function clothPixels(img, mask, shape) {
  const w = img.width, h = img.height, px = pixels(img), src = px.d.data; px.c.width = px.c.height = 0;
  let bare = null, hide = null; if (mask) { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(mask, 0, 0, mask.width, mask.height / 3, 0, 0, w, h); const d = x.getImageData(0, 0, w, h).data; bare = new Uint8Array(w * h); for (let i = 0; i < bare.length; i++) bare[i] = d[i * 4];
    x.clearRect(0, 0, w, h); x.drawImage(mask, 0, mask.height / 3, mask.width, mask.height / 3, 0, 0, w, h); const e = x.getImageData(0, 0, w, h).data; hide = new Uint8Array(w * h); for (let i = 0; i < hide.length; i++) hide[i] = e[i * 4 + 1]; c.width = c.height = 0; } // v37 bare skin is read from the painted mask, not guessed from its colour (orange stripes of the coat were taken for skin and stayed on every other robe)
  return Object.assign({ src, bare, hide, w, h }, shape);
}
H.clothZones = function ({ src, bare, hide, w, h, pos, uv, indices, bone }) { // (js/details.js runs this in the background thread too)
  const zones = new Uint8Array(w * h), held = bone ? new Uint8Array(w * h) : null; // held: points of the belt and the collar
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
      const zone = zones[ix] = clothZone(pos[a * 3] * l + pos[b * 3] * j + pos[c * 3] * k,
        pos[a * 3 + 1] * l + pos[b * 3 + 1] * j + pos[c * 3 + 1] * k,
        pos[a * 3 + 2] * l + pos[b * 3 + 2] * j + pos[c * 3 + 2] * k, src[t], src[t + 1], src[t + 2], bare ? bare[ix] : -1, hide ? hide[ix] : -1);
      if (held && (zone === CLOTH.leather || zone === CLOTH.collar || zone === CLOTH.collarEdge)) held[ix] = 1;
    }
  }
  // v37 The zones were judged point by point from the painted colours, so their edges were frayed and full of single stray points
  // (gold specks on white linen). Points on an edge take what most of their neighbours are, a few times over.
  for (let n = 0; n < 4; n++) {
    const s = zones.slice(), c = new Uint8Array(10), R = n < 2 ? 3 : 2;
    for (let y = R; y < h - R; y++) for (let x = R; x < w - R; x++) {
      const i = y * w + x, z = s[i]; if (z < 2 || /* (skin and hair stay as they are; a scrap of cloth between them must not be eaten) */ ((s[i - 1] === z || !s[i - 1]) && (s[i + 1] === z || !s[i + 1]) && (s[i - w] === z || !s[i - w]) && (s[i + w] === z || !s[i + w]))) continue;
      c.fill(0); for (let b = -R; b <= R; b++) for (let a = -R; a <= R; a++) c[s[i + b * w + a]]++;
      let best = z, m = c[z]; for (let k = 2; k < 10; k++) if (c[k] > m) { m = c[k]; best = k; } zones[i] = best;
    }
  }
  /* v61 a face that is long on the body but only a hair wide in the picture has no point of its own there, and the thin tips of the others lost theirs to their neighbours just above:
     leather, skin and gold ran down the white robe as thin slits. On the plain of the robe (between belt and hem, and between belt and collar) the faces are laid in last, almost a point
     wider than they are, with the lightness of the cloth round them instead of what the picture happens to have there. */
  const thin = bone ? new Uint8Array(w * h) : null; if (bone) for (let i = 0; i < indices.length; i += 3) {
    const a = indices[i], b = indices[i + 1], c = indices[i + 2], y = (pos[a * 3 + 1] + pos[b * 3 + 1] + pos[c * 3 + 1]) / 3, k0 = bone[a] % 32;
    if (!((y > 0.485 && y < 0.9) || (y > 1.07 && y < 1.24)) || !(k0 < 2 || k0 === 7 || k0 === 9)) continue;
    const U = [uv[a * 2] * w, uv[b * 2] * w, uv[c * 2] * w], V = [uv[a * 2 + 1] * h, uv[b * 2 + 1] * h, uv[c * 2 + 1] * h];
    const x0 = Math.max(1, Math.floor(Math.min(...U) - 1)), x1 = Math.min(w - 2, Math.ceil(Math.max(...U) + 1)), y0 = Math.max(1, Math.floor(Math.min(...V) - 1)), y1 = Math.min(h - 2, Math.ceil(Math.max(...V) + 1));
    for (let yy = y0; yy <= y1; yy++) for (let xx = x0; xx <= x1; xx++) { const px = xx + 0.5, py = yy + 0.5; let best = 9; // how far the point lies from the face
      for (let n = 0; n < 3; n++) { const m = (n + 1) % 3, ex = U[m] - U[n], ey = V[m] - V[n], t = G.clamp(((px - U[n]) * ex + (py - V[n]) * ey) / (ex * ex + ey * ey || 1), 0, 1); best = Math.min(best, Math.hypot(px - U[n] - ex * t, py - V[n] - ey * t)); }
      const ix = yy * w + xx; if (best < 0.85 && !held[ix] && zones[ix] !== CLOTH.robe && zones[ix] !== CLOTH.lining && zones[ix] !== CLOTH.hem && zones[ix] !== CLOTH.cuff) { zones[ix] = CLOTH.robe; thin[ix] = 1; } }
  }
  // Every empty point of the atlas takes after the nearest garment or skin (seams used to show hairlines of the old striped coat).
  const from = new Int32Array(w * h); let q = []; for (let i = 0; i < from.length; i++) { from[i] = i; if (zones[i]) { const x = i % w; if ((x && !zones[i - 1]) || (x < w - 1 && !zones[i + 1]) || (i >= w && !zones[i - w]) || (i < from.length - w && !zones[i + w])) q.push(i); } }
  for (let n = 0; n < 14 && q.length; n++) { const nx = [], grow = (i, j) => { if (!zones[j]) { zones[j] = zones[i]; from[j] = from[i]; nx.push(j); } };
    for (const i of q) { const x = i % w; if (x) grow(i, i - 1); if (x < w - 1) grow(i, i + 1); if (i >= w) grow(i, i - w); if (i < from.length - w) grow(i, i + w); } q = nx; }
  /* v59 what is kept until he changes his clothes again: the zones, how light each point of the cloth is (one byte each), and where the skin runs on under the
     seams. The four full-size pictures this used to hold as well (20 MB of a phone's memory for the whole game) are made when they are needed. */
  const t0 = new Float32Array(w * h), tone = new Int8Array(w * h), W = w, skin = []; // how light or dark each point of the cloth is against its own dye, softened so no single point stands out
  for (let i = 0; i < zones.length; i++) { const zone = zones[i]; if (zone && zone < CLOTH.robe && from[i] !== i && i > W && i < zones.length - W - 1) skin.push(i, from[i]); if (zone < CLOTH.robe) continue; const p = from[i] * 4, r = src[p], g = src[p + 1], b = src[p + 2], l = r * 0.24 + g * 0.65 + b * 0.11, neutral = Math.max(r, g, b) - Math.min(r, g, b) < 44;
    if (thin && thin[i]) { t0[i] = -12; continue; }
    t0[i] = G.clamp(l - (zone === CLOTH.leather || zone === CLOTH.sandals ? 109 : neutral && l > 159 ? 190 : g > r + 7 ? 128 : b > r + 12 ? 115 : 130), -90, 55); }
  for (let i = W + 1; i < zones.length - W - 1; i++) { if (zones[i] < CLOTH.robe) continue; let s = 0, n = 0; for (let r = i - W; r <= i + W; r += W) for (let j = r - 1; j <= r + 1; j++) if (zones[j] >= CLOTH.robe) { s += t0[j]; n++; } tone[i] = Math.round(s / n * TONE); }
  return { zones, tone, skin: Int32Array.from(skin), w, h };
};
const TONE = 127 / 90;
function pixels(img) { const c = document.createElement('canvas'); c.width = img.width; c.height = img.height; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(img, 0, 0); return { c, x, d: x.getImageData(0, 0, c.width, c.height) }; }

H.josephClothes = function (asset, look) {
  const top = look.top || look.bottom || 0xc7b896, linen = look.under || look.bottom || top;
  const trim = look.trim || look.collar || top, belt = look.belt || 0x574132; /* v46 the pouch and straps are leather whatever he wears: a gold sash left yellow stains on white linen */
  const ornate = !!(look.collar || look.sash || look.mantle), outer = look.mantle || top;
  const sandals = look.sandal ? G.mixHex(look.sandal, 0x644830, 0.32) : look.barefoot ? 0x856a50 : 0x664a33;
  const colors = [0, 0, outer, linen, belt, look.long ? look.collar || trim : outer, look.long ? look.collar || trim : outer, outer, look.gloves || outer, sandals] /* one plain gold collar: a second colour came out as loose blue patches */ /* v46 no dyed hem or cuff: the wavy edge caught it in ragged spots */;
  const polished = !!look.sash, key = colors.join('/') + '/' + polished;
  if (asset.clothKey === key) return asset.clothTex;
  const atlas = asset.clothAtlas || (asset.clothAtlas = asset.makeCloth());
  const { zones, tone, skin, w: W } = atlas, P = pixels(atlas.img), dst = P.d.data;
  for (let k = 0; k < skin.length; k += 2) { const p = skin[k] * 4, q = skin[k + 1] * 4; dst[p] = dst[q]; dst[p + 1] = dst[q + 1]; dst[p + 2] = dst[q + 2]; } // (from[i] is a point of the skin itself, never one that is filled here)
  const rgb = colors.map(c => [c >> 16, (c >> 8) & 255, c & 255]);
  for (let i = W + 1; i < zones.length - W - 1; i++) {
    const zone = zones[i], p = i * 4; if (!zone) continue;
    if (zone < CLOTH.robe) continue;
    const shade = G.clamp(tone[i] / TONE * (polished ? 0.30 : 0.40), -36, 22); let a = rgb[zone];
    if (zones[i - 1] !== zone || zones[i + 1] !== zone || zones[i - W] !== zone || zones[i + W] !== zone) { let r = 0, g = 0, b = 0, n = 0; for (const j of [i - W - 1, i - W, i - W + 1, i - 1, i, i, i + 1, i + W - 1, i + W, i + W + 1]) { const z = zones[j]; if (z >= CLOTH.robe) { r += rgb[z][0]; g += rgb[z][1]; b += rgb[z][2]; n++; } } a = [r / n, g / n, b / n]; } // (the line between two dyes is soft)
    dst[p] = a[0] + shade; dst[p + 1] = a[1] + shade; dst[p + 2] = a[2] + shade;
  }
  for (let x = 0; x < W; x++) for (const [to, of] of [[x, x + W], [zones.length - W + x, zones.length - 2 * W + x]]) if (zones[to] >= CLOTH.robe && zones[of] >= CLOTH.robe) for (let c = 0; c < 3; c++) dst[to * 4 + c] = dst[of * 4 + c]; // v61 the first and the last row too (they kept the old striped coat)
  P.x.putImageData(P.d, 0, 0);
  asset.clothTex = G.R.texture(P.c, asset.clothTex); P.c.width = P.c.height = 0;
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
