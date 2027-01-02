// node tools/mocap_sheet.cjs <bvh folder> <out.svg> <columns> <clip:from:step> … — proof of the retargeting:
// black = the recorded person, red = the same moment on the game's skeleton (front, then from the left side).
'use strict';
const fs = require('fs'), path = require('path'), M = require('./mocap.cjs'), { mul, app, rx, ry, rz } = M;
global.window = global; global.location = { search: '' }; for (const f of ['core', 'models']) require('../js/' + f + '.js');
const B = G.HBI, D = G.HB.map(b => b.slice(2)), [, , DIR, OUT, COLS, ...CL] = process.argv, rot = (x, y, z) => mul(ry(y), mul(rx(x), rz(z)));
const S2 = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], A2 = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
function rig(k) { const P = {}, R = {}, off = [k[3], k[4] - 1.0, k[5]]; const put = (n, p, r) => { const b = B[n]; if (!p) { P[n] = A2(D[b], off); R[n] = r; } else { P[n] = A2(P[p], app(R[p], S2(D[b], D[B[p]]))); R[n] = mul(R[p], r); } };
  put('pelvis', null, rot(k[0], k[1], k[2])); put('chest', 'pelvis', rot(k[6], k[7], k[8])); put('head', 'chest', rot(k[9], k[10], k[11]));
  put('uArmL', 'chest', rot(k[12], k[13], k[14])); put('fArmL', 'uArmL', rot(k[15], k[16], 0)); put('handL', 'fArmL', rot(0, 0, 0)); put('uArmR', 'chest', rot(k[17], k[18], k[19])); put('fArmR', 'uArmR', rot(k[20], k[21], 0)); put('handR', 'fArmR', rot(0, 0, 0));
  put('thighL', 'pelvis', rot(0, 0, 0)); put('thighR', 'pelvis', rot(0, 0, 0)); P.top = A2(P.head, app(R.head, [0, 0.24, 0])); P.nose = A2(P.head, app(R.head, [0, 0.13, 0.14])); return P; }
const W = 92, HH = 150, SC = 70, rows = []; let svg = '', y0 = 0; const ln = (p, q, v, x, c, w) => { const u = a => [(x + (v ? a[2] : a[0]) * SC).toFixed(1), (y0 + HH - 12 - a[1] * SC).toFixed(1)]; const [a, b] = [u(p), u(q)]; svg += `<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" stroke="${c}" stroke-width="${w}"/>`; };
for (const c of CL) { const [n, from, step] = c.split(':'), r = M.retarget(M.read(path.join(DIR, n + '.bvh'))), ix = r.ix;
  for (let i = 0; i < +COLS; i++) { const f = Math.round((+from + i * +step) * 120); if (f >= r.N || f < 1) continue; const F = r.raw[f], U = ry(-r.head[f]), h = F.P[ix.Hips], l = r.legs[f];
    const q = m => { const v = app(U, S2(F.P[ix[m]], h)); return [v[0] * r.sc + r.K[f][3], F.P[ix[m]][1] * r.sc, v[2] * r.sc + r.K[f][5]]; }, P = rig(r.K[f]);
    for (const v of [0, 1]) { const x = i * W * 2 + W * (v + 0.5), k = '#222', R = '#d33';
      for (const [a, b] of [['Hips', 'Spine1'], ['Spine1', 'Neck1'], ['Neck1', 'Head'], ['LeftArm', 'RightArm'], ['LeftArm', 'LeftForeArm'], ['LeftForeArm', 'LeftHand'], ['RightArm', 'RightForeArm'], ['RightForeArm', 'RightHand'], ['LeftUpLeg', 'LeftLeg'], ['LeftLeg', 'LeftFoot'], ['RightUpLeg', 'RightLeg'], ['RightLeg', 'RightFoot'], ['LeftUpLeg', 'RightUpLeg']]) ln(q(a), q(b), v, x - 14, k, /Left(Fore)?Arm/.test(a) && /Left/.test(b) ? 3 : 1.6);
      for (const [a, b] of [['pelvis', 'chest'], ['chest', 'head'], ['head', 'top'], ['top', 'nose'], ['nose', 'head'], ['uArmL', 'uArmR'], ['uArmL', 'fArmL'], ['fArmL', 'handL'], ['uArmR', 'fArmR'], ['fArmR', 'handR'], ['thighL', 'thighR']]) ln(P[a], P[b], v, x + 22, R, /L$/.test(b) && /L$/.test(a) ? 3 : 1.6);
      ln(P.thighL, l.wl, v, x + 22, '#e99', 1.2); ln(P.thighR, l.wr, v, x + 22, '#e99', 1.2); }
    svg += `<text x="${i * W * 2 + 3}" y="${y0 + 10}" font-size="9">${n} ${(f / 120).toFixed(1)}</text>`; }
  y0 += HH; }
fs.writeFileSync(OUT, `<svg xmlns="http://www.w3.org/2000/svg" width="${W * 2 * COLS}" height="${y0}"><rect width="100%" height="100%" fill="#fff"/>${svg}</svg>`);
