// node tools/mocap.cjs <bvh folder> [sheet <clip> <seconds from> <step> <out.svg>]
// Recorded people (CMU BVH) → the small Euler rig of js/models.js → js/mocap.js.
// Limbs are carried over by DIRECTION, never by raw angles; the way the person travels is taken out;
// walks are cut at the left heel strike so that the game's own footpath (gaitFoot) keeps the feet.
'use strict';
const fs = require('fs'), path = require('path');
const DIR = process.argv[2], PI = Math.PI, CM = 2.54 / 0.45; // BVH unit → centimetres

// ---------------------------------------------------------------- small maths (row major, rig order Ry·Rx·Rz)
const mul = (a, b) => { const o = new Array(9); for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) o[i * 3 + j] = a[i * 3] * b[j] + a[i * 3 + 1] * b[3 + j] + a[i * 3 + 2] * b[6 + j]; return o; };
const app = (R, v) => [R[0] * v[0] + R[1] * v[1] + R[2] * v[2], R[3] * v[0] + R[4] * v[1] + R[5] * v[2], R[6] * v[0] + R[7] * v[1] + R[8] * v[2]];
const tr = a => [a[0], a[3], a[6], a[1], a[4], a[7], a[2], a[5], a[8]];
const rx = a => { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; };
const ry = a => { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; };
const rz = a => { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; };
const eul = R => [Math.asin(Math.max(-1, Math.min(1, -R[5]))), Math.atan2(R[2], R[8]), Math.atan2(R[3], R[4])];
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const nrm = v => { const l = Math.hypot(...v) || 1; return v.map(x => x / l); };
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const wrap = d => Math.atan2(Math.sin(d), Math.cos(d));

// ---------------------------------------------------------------- BVH
function read(file) {
  const tk = fs.readFileSync(file, 'latin1').split(/\s+/); let i = 0; const J = [], st = [];
  while (tk[i] !== 'MOTION') { const w = tk[i++];
    if (w === 'ROOT' || w === 'JOINT') { J.push({ n: tk[i++], p: st.length ? st[st.length - 1] : -1, ch: [] }); st.push(J.length - 1); i++; }
    else if (w === 'End') { i += 2; st.push(-9); } else if (w === '}') st.pop();
    else if (w === 'OFFSET') { const v = [+tk[i], +tk[i + 1], +tk[i + 2]]; i += 3; if (st[st.length - 1] >= 0) J[st[st.length - 1]].o = v; }
    else if (w === 'CHANNELS') { const n = +tk[i++]; J[st[st.length - 1]].ch = tk.slice(i, i + n); i += n; } }
  const nf = +tk[i + 2]; i += 6; const F = []; const ix = {}; J.forEach((j, k) => ix[j.n] = k);
  for (let f = 0; f < nf; f++) { const P = [], R = [];
    for (const j of J) { let v = j.o.slice(), m = [1, 0, 0, 0, 1, 0, 0, 0, 1];
      for (const c of j.ch) { const x = +tk[i++]; if (c[1] === 'p') v['XYZ'.indexOf(c[0])] += x; else m = mul(m, { X: rx, Y: ry, Z: rz }[c[0]](x * PI / 180)); }
      if (j.p < 0) { P.push(v); R.push(m); } else { const a = app(R[j.p], v), b = P[j.p]; P.push([a[0] + b[0], a[1] + b[1], a[2] + b[2]]); R.push(mul(R[j.p], m)); } }
    F.push({ P, R }); }
  return { ix, F };
}

// ---------------------------------------------------------------- one frame → rig channels
const CH = ['pX', 'pY', 'pZ', 'oX', 'oY', 'oZ', 'cX', 'cY', 'cZ', 'hX', 'hY', 'hZ', 'aLX', 'aLY', 'aLZ', 'eLX', 'eLY', 'aRX', 'aRY', 'aRZ', 'eRX', 'eRY'], NC = CH.length;
/* upper arm and forearm directions (chest space) → shoulder angles and elbow hinge; half of the arm's own turn goes to the forearm, as in js/human.js */
function arm(d1, d2, side) {
  const y = d1.map(v => -v), bend = Math.acos(Math.max(-1, Math.min(1, dot(d1, d2)))), k = dot(d2, d1);
  let f = [d2[0] - d1[0] * k, d2[1] - d1[1] * k, d2[2] - d1[2] * k]; // the forearm folds this way
  const def = [-side * 0.35, 0, 1], kd = dot(def, d1), g = def.map((v, i) => v - d1[i] * kd), w = Math.max(0, 0.3 - Math.hypot(...f)); // a nearly straight arm has no fold of its own
  f = nrm(f.map((v, i) => v + g[i] * w)); const x = nrm(cross(y, f)), z = cross(x, y);
  const R = [x[0], y[0], z[0], x[1], y[1], z[1], x[2], y[2], z[2]], t = R[0] + R[4] + R[8]; let qw = Math.sqrt(Math.max(1e-6, 1 + t)) / 2, tw = wrap(2 * Math.atan2((R[2] - R[6]) / (4 * qw), qw));
  const phi = Math.max(-1.1, Math.min(1.1, tw * 0.5)), c = Math.cos(bend), s = Math.sin(bend);
  // same hand, half the turn: the upper arm is unwound by phi about its own axis, the forearm wound back
  const e = eul(mul(R, ry(-phi))); return [e[0], e[1], e[2], -bend, phi]; }
function retarget(b) {
  const { ix, F } = b, N = F.length, id = n => ix[n], H = [], out = [], legs = [];
  for (const f of F) { const l = f.P[id('LeftUpLeg')], r = f.P[id('RightUpLeg')]; H.push(Math.atan2(-(l[2] - r[2]), l[0] - r[0])); }
  for (let i = 1; i < N; i++) H[i] = H[i - 1] + wrap(H[i] - H[i - 1]);
  const smooth = (A, w) => A.map((_, i) => { let s = 0, n = 0; for (let k = -w; k <= w; k++) { const g = 0.5 + 0.5 * Math.cos(PI * k / (w + 1)); s += A[Math.max(0, Math.min(N - 1, i + k))] * g; n += g; } return s / n; });
  const head = smooth(H, 132), hp = F.map(f => f.P[id('Hips')]), mx = smooth(hp.map(p => p[0]), 132), mz = smooth(hp.map(p => p[2]), 132);
  const legLen = Math.hypot(...sub(F[0].P[id('LeftUpLeg')], F[0].P[id('LeftLeg')])) + Math.hypot(...sub(F[0].P[id('LeftLeg')], F[0].P[id('LeftFoot')])), sc = 0.858 / legLen;
  let pe = null;
  F.forEach((f, i) => { const U = ry(-head[i]), q = n => app(U, sub(f.P[id(n)], hp[i])), W = n => mul(U, f.R[id(n)]);
    const Rp = W('Hips'), Rc = W('Spine1'), Rh = W('Head'), o = eul(Rp); let off = app(U, [hp[i][0] - mx[i], 0, hp[i][2] - mz[i]]); o.push(off[0] * sc, hp[i][1] * sc, off[2] * sc);
    o.push(...eul(mul(tr(Rp), Rc)), ...eul(mul(tr(Rc), Rh)));
    for (const s of ['Left', 'Right']) { const a = q(s + 'Arm'), e = q(s + 'ForeArm'), h = q(s + 'Hand'), T = tr(Rc); o.push(...arm(nrm(app(T, sub(e, a))), nrm(app(T, sub(h, e))), s === 'Left' ? 1 : -1)); }
    if (pe) for (let c = 0; c < NC; c++) if (c < 3 || c > 5) o[c] = pe[c] + wrap(o[c] - pe[c]); pe = o; out.push(o);
    const L = q('LeftFoot'), R = q('RightFoot'), rel = n => { const v = app(U, [f.P[id(n)][0] - mx[i], 0, f.P[id(n)][2] - mz[i]]); return [v[0] * sc, f.P[id(n)][1] * sc, v[2] * sc]; }; legs.push({ L: L.map(v => v * sc), R: R.map(v => v * sc), wl: rel('LeftFoot'), wr: rel('RightFoot') }); });
  const vel = i => { const a = Math.max(0, i - 30), c = Math.min(N - 1, i + 30); return Math.hypot(mx[c] - mx[a], mz[c] - mz[a]) * sc / ((c - a) / 120); };
  return { K: out, legs, N, vel, head, raw: F, ix, sc };
}
/* left heel strikes = the left ankle farthest ahead of the hips */
function strikes(r) { const z = r.legs.map(l => l.L[2]), o = []; for (let i = 8; i < r.N - 8; i++) { let top = z[i] > 0.05; for (let k = -24; k <= 24 && top; k++) { const j = i + k; if (j >= 0 && j < r.N && (z[j] > z[i] || z[j] === z[i] && k < 0)) top = false; } if (top && r.vel(i) > 0.25) o.push(i); } return o; }
module.exports = { read, retarget, strikes, mul, app, tr, rx, ry, rz, eul, sub, dot, nrm, wrap, CH, NC };
if (require.main === module && process.argv[3] === 'info') for (const f of fs.readdirSync(DIR).filter(f => /\.bvh$/.test(f)).sort()) {
  const r = retarget(read(path.join(DIR, f))), s = strikes(r), m = CH.map((_, c) => { let a = 0, lo = 9, hi = -9; for (const k of r.K) { a += k[c]; lo = Math.min(lo, k[c]); hi = Math.max(hi, k[c]); } return (a / r.N).toFixed(2) + '±' + ((hi - lo) / 2).toFixed(2); });
  const v = s.length > 1 ? s.slice(1).map((e, i) => r.vel((e + s[i]) >> 1).toFixed(2) + '/' + ((e - s[i]) / 120).toFixed(2)).join(' ') : ''; console.log(f, (r.N / 120).toFixed(1) + 's', '|', v, '\n   ', CH.map((c, i) => c + ' ' + m[i]).join('  ')); }
