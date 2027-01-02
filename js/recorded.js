/* 약속의 길 — 기록된 몸 (recorded.js)
   걷기·서 있기·말하기를 사인 곡선 대신 실제 사람의 움직임(js/mocap.js)으로 채운다. 발은 그대로 발자국(gaitFoot)이 맡고,
   여기서는 골반·몸통·머리·팔만 온다. 사람마다 다른 기록을, 좌우를 바꾸고 시작을 달리해서 쓴다. 끄기: ?rec=0 또는 G.Recorded.on = false */
'use strict';
(function (G) {
const M = G.Motion, H = G.Human, DB = G.MOCAP; if (!M || !H || !DB || /[?&]rec=0\b/.test(location.search)) return;
const { B, sst, hashf } = M._, PI = Math.PI, NC = DB.ch, KEYS = DB.keys, FPS = DB.fps, C = DB.clips, R = G.Recorded = { on: true };
const clamp = (x, a, b) => x < a ? a : x > b ? b : x, lerp = (a, b, k) => a + (b - a) * k;
// channels: pelvis 0-2, its travel 3-5, chest 6-8, head 9-11, left arm 12-14 + elbow 15-16, right arm 17-19 + elbow 20-21
const SIGN = [1, -1, -1, -1, 1, 1, 1, -1, -1, 1, -1, -1, 1, -1, -1, 1, -1, 1, -1, -1, 1, -1], SWAP = SIGN.map((_, i) => i < 12 ? i : i < 17 ? i + 5 : i - 5);
for (const n in C) { const c = C[n], s = atob(c.d), u = c.u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); c.d = null; c.len = c.n / FPS; c.g = 1; }
for (const [n, g] of [['slowA', 0.6], ['slowB', 0.55], ['calmB', 1.25], ['calmC', 1.3], ['briskA', 0.72], ['briskB', 0.68], ['runA', 1.5], ['runB', 1.4]]) if (C[n]) C[n].g = g; // how far the arms go, evened out between the people recorded
/* clip c at key x → out += w · (difference from its own mean); the means go to out[NC…] */
function take(c, x, loop, mir, w, out) {
  const n = c.n, i = Math.floor(x), f = x - i, id = k => (loop ? ((i + k) % n + n) % n : clamp(i + k, 0, n - 1)) * NC, a = id(-1), b = id(0), d = id(1), e = id(2), u = c.u;
  const f2 = f * f, f3 = f2 * f, wa = (-f3 + 2 * f2 - f) / 2, wb = (3 * f3 - 5 * f2 + 2) / 2, wd = (-3 * f3 + 4 * f2 + f) / 2, we = (f3 - f2) / 2;
  for (let q = 0; q < NC; q++) { const v = c.lo[q] + c.st[q] * (u[a + q] * wa + u[b + q] * wb + u[d + q] * wd + u[e + q] * we) - c.m[q], o = mir ? SWAP[q] : q, s = mir ? SIGN[q] : 1; out[o] += s * v * w * (q > 11 ? q === 15 || q === 20 ? c.v > 2.4 ? 1 : 0.55 : c.g : 1); out[NC + o] += s * c.m[q] * w; } }
const W = new Float64Array(NC * 2), T = new Float64Array(NC * 2), F = new Float64Array(NC * 2);
const seedOf = rig => ((rig.lm && rig.lm.seed) || 0) * 3.7 + ((rig.fid && rig.fid.seed) || 0), LOWMOOD = /^(sad|weary|tired|cry|sorrow|mourn)/;

// =================================================================== 걷기
/* how much of the swing the record gives now (asked by locoPose before it draws its own) */
R.weight = function (rig, st, lm, sp, dt) {
  const want = R.on && M.rec !== false && (lm.mode === 'move' || lm.mode === 'stop') && !st.limp && !st.swim && !st.air && !st.crouch && !st.ready && !st.hurt ? sst(0.05, 0.7, lm.reach || 0) * (1 - 0.4 * (lm.run || 0)) : 0;
  return lm.rw = lerp(lm.rw || 0, want, -Math.expm1(-dt * (st.air || st.flight ? 30 : 9))); /* in the air the jump owns the whole body */ };
R.hero = { c: 'calmB', s: 'slowB', b: 'briskB', r: 'runA', mir: false, n: 0, a: 1 }; // v60 he is one man: his walk and run are the same every day (they used to be drawn by lot at each start)
const CALM = ['calmA', 'calmB', 'calmC'], DEV = [0, 1, 2, 6, 7, 8, 9, 10, 11], BONE = [B.pelvis * 3, B.pelvis * 3 + 1, B.pelvis * 3 + 2, B.chest * 3, B.chest * 3 + 1, B.chest * 3 + 2, B.head * 3, B.head * 3 + 1, B.head * 3 + 2];
function arm(rig, L, w, amp, spread) { const o = L ? 12 : 17, u = (L ? B.uArmL : B.uArmR) * 3, f = (L ? B.fArmL : B.fArmR) * 3, r = rig.rot, s = L ? 1 : -1; if (w < 0.004) return;
  const z = W[NC + o + 2] + W[o + 2] * amp; r[u] = lerp(r[u], W[NC + o] + W[o] * amp, w); r[u + 1] = lerp(r[u + 1], W[NC + o + 1] + W[o + 1] * amp, w); r[u + 2] = lerp(r[u + 2], s * Math.max(0.015, s * z) + s * spread, w);
  r[f] = lerp(r[f], Math.min(-0.06, W[NC + o + 3] + W[o + 3] * amp), w); r[f + 1] = lerp(r[f + 1], W[NC + o + 4] + W[o + 4] * amp, w); r[f + 2] *= 1 - w; }
/* w1 THE WEIGHT of a body that gains or loses speed. Setting off, it falls into the first strides; pulled up, the hips stay behind the feet and
   sink, the back leans away, and the trunk swings once over upright before it is still; at a run it leans the way it goes.
   Turned on before the feet are set, so the soles stay in their prints. Once per frame, whoever sets the feet. */
R.heave = function (rig, st, t) {
  const lm = rig.lm, h = rig.hv || (rig.hv = { t, a: 0, v: 0 }); if (h.at === t || !lm || R.weightOff) return; h.at = t; let dt = t - h.t; h.t = t; if (!(dt > 0) || dt > 0.1) dt = 1 / 60;
  const load = st.carry || st.pole ? 0.5 : 1, run = lm.run || 0, free = !st.act && !st.air && !st.flight && !st.crouch && !st.swim, want = free ? clamp((lm.acc || 0) * 0.024, -0.21, 0.15) * load : 0;
  for (let n = dt > 0.02 ? 2 : 1, d = dt / n; n--;) { h.v += ((want - h.a) * 95 - h.v * 12.5) * d; h.a += h.v * d; } if (!free) return;
  const a = clamp(h.a, -0.2, 0.16), b = (0.055 * run + 0.06 * (lm.spr || 0)) * load, r = rig.rot, back = Math.max(0, -a); if (Math.abs(a) + b < 0.002) return;
  r[B.pelvis * 3] += a * 0.5 + b * 0.45; r[B.chest * 3] += a * 0.55 + b * 0.55; r[B.head * 3] -= a * 0.7 + b * 0.8; rig.off[2] += a * 0.42; rig.off[1] -= back * 0.3 + Math.max(0, a) * 0.06;
  if (back > 0.01 && !st.carry && !st.staff) { r[B.uArmL * 3 + 2] += back * 0.9; r[B.uArmR * 3 + 2] -= back * 0.9; } };
const AL = [0, 0, 0], AR = [0, 0, 0], PO = [0, 0, 0];
/* the knee points the way the foot stands, whatever the hips are turning to */
const pole = (rig, x) => { const a = rig.rot[B.pelvis * 3 + 1], c = Math.cos(a), s = Math.sin(a); PO[0] = x * c - s; PO[1] = 0; PO[2] = x * s + c; return PO; };
R.walk = function (rig, st, t) {
  const lm = rig.lm, w = lm && lm.rw || 0; if (w < 0.01) return; const sp = Math.max(st.speed || 0, 0.3), bd = rig.body || {}, p = rig.rp || (rig.rp = st.hero ? Object.assign({}, R.hero) : (q => ({ c: CALM[Math.floor(hashf(q) * 3)], s: hashf(q + 2) < 0.5 ? 'slowA' : 'slowB', b: hashf(q + 3) < 0.5 ? 'briskA' : 'briskB', r: hashf(q + 4) < 0.5 ? 'runA' : 'runB', mir: hashf(q + 5) < 0.5, n: Math.floor(hashf(q + 6) * 7), a: 0.86 + 0.3 * hashf(q + 7) }))(seedOf(rig)));
  const cy = ((st.phase || 0) + (lm.ext || 0) - PI / 2) / (2 * PI) + p.n + (p.mir ? 0.5 : 0), run = lm.run || 0, k = 1 - run; W.fill(0); let v = 0;
  const on = (n, x) => { if (x < 0.02) return; const c = C[n]; take(c, cy * KEYS, true, p.mir, x, W); v += c.v * x; };
  const low = p.low = lerp(p.low || 0, LOWMOOD.test(st.emo || '') ? 1 : 0, 0.04), load = st.carry ? 0.8 : 0, old = bd.old ? 0.55 : 0, a = sst(0.95, 0.55, sp), b = sst(1.5, 2.3, sp); let rest = k;
  for (const [n, x] of [['load', load], ['sad', low * 0.85], ['old', old]]) { on(n, rest * x); rest *= 1 - x; } on(p.s, rest * a); on(p.b, rest * b); on(p.c, rest * (1 - a - b)); on(p.r, run);
  const amp = clamp(Math.pow(sp / (v || 1), 0.6), 0.4, 1.3) * p.a, r = rig.rot; if (!(amp > 0)) return;
  for (let i = 0; i < 2; i++) { const q = H.frameOf(rig, i ? B.footR : B.footL).p, o = i ? AR : AL; o[0] = q[0]; o[1] = q[1]; o[2] = q[2]; }
  if (lm.mode === 'move') { const z = rig.wf || (rig.wf = { l: [0, 0, 0], r: [0, 0, 0], t: 0 }); for (let c = 0; c < 3; c++) { z.l[c] = AL[c]; z.r[c] = AR[c]; } z.t = t; } // where the last whole stride had them
  R.heave(rig, st, t); const d = w * amp; for (let i = 0; i < 9; i++) r[BONE[i]] += W[DEV[i]] * d * (i > 5 ? 0.8 : i === 3 && !st.hero ? 1 : 0.85); rig.off[0] += W[3] * d * 0.9;
  if (low > 0.01) { r[B.chest * 3] += 0.07 * low * w; r[B.head * 3] += 0.16 * low * w; }
  // the hips may move, the feet stay on their own way
  H.plant(rig, 'L', AL, 1, pole(rig, 0.06)); H.plant(rig, 'R', AR, 1, pole(rig, -0.06));
  if (st.talk) return; const c = st.carry, z = 0.03 * (bd.mus || 0) + (bd.fem ? -0.01 : 0), hold = st.staff || st.prop || st.pole || st.torch;
  if (!c || c === 'one') arm(rig, true, w, amp, z); if (!c && !hold) arm(rig, false, w, amp, z); };

// =================================================================== 서 있기
const IDLE = ['idleA', 'idleB', 'idleC', 'idleD', 'idleE', 'idleF'], HEAR = ['hearA', 'idleD', 'idleF', 'idleE'], FADE = 1.3;
/* one take flows into another; every body has its own order */
R.idle = function (rig, st, t) {
  if (M.rec === false) return null; const s = rig.ri || (rig.ri = { q: seedOf(rig), k: 0, c: null }), hear = !!st.listen;
  const next = at => { const set = hear ? HEAR : IDLE; let n; do n = set[Math.floor(hashf(s.q + s.k++ * 1.37) * set.length)]; while (s.c === C[n]); return { c: C[n], m: hashf(s.q + s.k * 2.11) < 0.5, at, hear }; };
  if (!s.c || t < s.at || t > s.at + 90) { const n = next(t); s.c = n.c; s.m = n.m; s.at = t - hashf(s.q + 9) * (n.c.len - 2 * FADE); s.hear = hear; s.b = null; s.end = s.at + n.c.len; }
  if (!s.b && (t > s.end - FADE || s.hear !== hear)) { s.b = next(t); s.hear = hear; }
  T.fill(0); const x = (t - s.at) * FPS, k = s.b ? sst(0, FADE, t - s.b.at) : 0; take(s.c, x, false, s.m, 1 - k, T); if (s.b) { take(s.b.c, (t - s.b.at) * FPS, false, s.b.m, k, T); if (k >= 1) { s.c = s.b.c; s.m = s.b.m; s.at = s.b.at; s.end = s.at + s.c.len; s.b = null; } }
  return T; };
R.stand = function (rig, st, t, dt, k, K, steady) {
  const g = (steady ? 0.6 : 1) * (st.staff || st.carry ? 0.6 : 1) * (rig.body && rig.body.kid ? 1.15 : 1) * k, r = rig.rot, x = clamp(K[3] * 1.15, -0.055, 0.055) * g;
  rig.off[0] += x; rig.off[2] += clamp(K[5], -0.03, 0.03) * g; rig.off[1] -= 0.016 * k + Math.abs(x) * 0.22;
  for (let i = 0; i < 9; i++) { const v = K[DEV[i]], m = i === 7 ? 0.45 : 0.3; r[BONE[i]] += clamp(v, -m, m) * g * (i > 5 ? (st.talk ? 0.3 : 0.8) : 0.9); }
  if (st.talk || st.carry || st.torch || (st.emo && !st.idle && !st.listen)) return;
  const c = W; c.set(K); const z = 0.02 + 0.03 * ((rig.body && rig.body.mus) || 0), hold = st.staff || st.prop || st.pole; arm(rig, true, k, steady ? 0.6 : 0.85, z); if (!hold) arm(rig, false, k, steady ? 0.6 : 0.85, z); };

/* THE FEET of a standing man. Each has its own print on the ground and stays in it while the body sways, turns or runs out of
   speed above it. When the body has gone too far, the foot that is worse off is lifted and set down where it will be needed:
   so a turn on the spot, the last step of a walk and a lazy change of stance are all the same small thing. */
const LP = [0, 0, 0];
R.feet = function (rig, st, t, dt, steady) {
  const lm = rig.lm || {}, d = rig.def, fx = d[B.footL][2], fy = d[B.footL][3], q = seedOf(rig), face = st.face || 0, old = rig.body && rig.body.old; let p = rig.pr;
  if (!p || t - p.t > 0.5 || Math.abs(G.angDiff(p.face, face)) > 1) { // the feet as they are now, whether the last stride was finished or not
    const walk = !p && lm.mode === 'stop'; p = rig.pr = { t, face, f: [], nx: t + 5 + 12 * hashf(q + 4), n: 0, st: [[0.02, 0.012], [0.018, 0.05 * hashf(q)]] };
    for (let i = 0; i < 2; i++) { const w = walk && rig.wf && t - rig.wf.t < 0.12 ? rig.wf : null, a = w ? (i ? w.r : w.l) : H.frameOf(rig, i ? B.footR : B.footL).p; p.f.push(walk ? { x: a[0], z: a[2], y: 0, u: 1, h: a[1] - fy } : { x: (i ? -1 : 1) * (fx + p.st[i][0]), z: p.st[i][1], y: i ? -0.1 : 0.1, u: 1, h: 0 }); } }
  const da = clamp(G.angDiff(p.face, face), -1, 1), c = Math.cos(da), s = Math.sin(da), go = (st.speed || 0) * dt; p.t = t; p.face = face;
  const back = f => { const x = f.x * c - f.z * s, z = f.x * s + f.z * c - go; f.x = x; f.z = z; f.y -= da; }; for (const f of p.f) { back(f); if (f.u < 1) back(f.o); }
  R.heave(rig, st, t); const rate = clamp(lm.turn || 0, -4, 4), lead = clamp(rate * 0.2, -0.55, 0.55), cl = Math.cos(lead), sl = Math.sin(lead), want = i => { const x = (i ? -1 : 1) * (fx + p.st[i][0]), z = p.st[i][1] + (st.speed || 0) * 0.16; return { x: x * cl + z * sl, z: -x * sl + z * cl, y: lead + (i ? -0.1 : 0.1) }; };
  const calm = Math.abs(rate) < 0.5 && (st.speed || 0) < 0.06;
  if (calm && t > p.nx && Math.abs(rig.off[0]) > (steady ? 0.008 : 0.015)) { const i = rig.off[0] > 0 ? 1 : 0; p.n++; p.st[i] = [0.008 + 0.04 * hashf(q + p.n), -0.02 + 0.09 * hashf(q + p.n * 1.9)]; p.nx = t + 9 + 14 * hashf(q + p.n * 2.3); }
  const busy = p.f[0].u < 1 || p.f[1].u < 1; if (!busy) { let bi = -1, bv = 1; for (let i = 0; i < 2; i++) { const f = p.f[i], w = want(i), e = Math.hypot(f.x - w.x, f.z - w.z) / (calm ? 0.028 : 0.1) + Math.abs(G.angDiff(f.y, w.y)) / (calm ? 0.16 : 0.34) + (f.h > 0.012 ? 50 : 0); if (e > bv) { bv = e; bi = i; } }
    if (bi >= 0) { const f = p.f[bi], w = want(bi), l = Math.hypot(f.x - w.x, f.z - w.z), r = Math.abs(G.angDiff(f.y, w.y)); f.o = { x: f.x, z: f.z, y: f.y }; f.u = 0; f.h0 = Math.max(0, f.h); f.h = 0; f.T = (Math.abs(rate) > 1.5 ? 0.27 : 0.36) * (old ? 1.25 : 1); f.L = clamp(0.02 + 0.16 * l + 0.03 * r, 0.02, 0.07); } }
  rig.gf = rig.gf || [0, 0]; rig.gfW = 1;
  for (let i = 0; i < 2; i++) { const f = p.f[i]; let y = Math.max(0, f.h), pitch = 0;
    if (f.u < 1) { f.u = Math.min(1, f.u + dt / f.T); const w = want(i), e = sst(0, 1, f.u), a = Math.sin(PI * f.u); f.x = lerp(f.o.x, w.x, e); f.z = lerp(f.o.z, w.z, e); f.y = f.o.y + G.angDiff(f.o.y, w.y) * e; y = f.L * a + f.h0 * (1 - e); pitch = 0.3 * a * (1 - f.u); }
    f.y = clamp(f.y, -0.95, 0.95); rig.gf[i] = pitch; LP[0] = f.x; LP[1] = fy + y; LP[2] = f.z; const a = f.y - rig.rot[B.pelvis * 3 + 1]; PO[0] = Math.sin(a); PO[1] = 0; PO[2] = Math.cos(a); H.plant(rig, i ? 'R' : 'L', LP, 1, PO); } };

/* w1 THE STROKE of an axe, a hoe or a pick, from a man splitting wood: the weight goes back onto the far hip with the tool, the whole trunk unwinds,
   the back folds after the blow and the knees take it. a = the stroke's own clock, K = [clock, second of the record]; the hands stay with the tool. */
const CUT = { act: [[0, 0], [0.17, 0.83], [0.37, 1.23], [0.64, 1.43], [0.8, 1.68], [1, 2]], hoe: [[0, 0], [0.19, 0.83], [0.43, 1.23], [0.64, 1.43], [0.8, 1.68], [1, 2]], axe: [[0, 0.5], [0.16, 0.95], [0.34, 1.23], [0.46, 1.43], [0.62, 1.66], [1, 2]] };
R.stroke = function (kind, a) { if (!R.on || M.rec === false || !C.chopA) return null; const K = CUT[kind]; a = clamp(a, 0, 1); let i = 1; while (i < K.length - 1 && a > K[i][0]) i++; const p = K[i - 1], q = K[i], s = p[1] + (q[1] - p[1]) * (a - p[0]) / (q[0] - p[0]); T.fill(0); take(C.chopA, Math.min(s * FPS, C.chopA.n - 1.001), false, false, 1, T); return T; };
for (const n of ['hoe', 'chop', 'mine']) { const f0 = M.POSES[n]; if (!f0) continue; const f = function (rig, p, t, st) {
    f0(rig, p, t, st); if (rig.n < 17 || st && (st.sit || st.ride)) return; const k = R.stroke(n === 'hoe' ? 'hoe' : 'act', p); if (!k) return; const r = rig.rot, v = i => k[i] + k[NC + i], hit = sst(0.46, 0.66, p) * (1 - sst(0.72, 1, p)), back = sst(0.02, 0.26, p) * (1 - sst(0.38, 0.6, p)), deep = n === 'hoe' && rig.tgK === 'hoe' ? 1 - (p < 0.42 ? sst(0, 0.42, p) : 1 - sst(0.42, 0.67, p)) : 0, fy = rig.def[B.footL][3], fx = rig.def[B.footL][2];
    r[B.pelvis * 3] = v(0) * 0.7 + 0.2 * deep; r[B.pelvis * 3 + 1] = v(1); r[B.pelvis * 3 + 2] = v(2); r[B.chest * 3] = v(6) * 0.8 + 0.12 * deep; r[B.chest * 3 + 1] = v(7); r[B.chest * 3 + 2] = v(8) * 0.7; r[B.head * 3] = clamp(v(9) * 0.5, -0.2, 0.25) - 0.1 * deep; r[B.head * 3 + 1] = -(v(1) + v(7)) * 0.6; r[B.head * 3 + 2] = -v(8) * 0.35;
    rig.off[0] = k[3] - 0.035 * back; rig.off[1] = k[4] - 0.045 - 0.065 * hit - 0.06 * deep; rig.off[2] = k[5] * 0.7 - 0.03 * back - 0.07 * deep;
    H.plant(rig, 'L', [fx + 0.07, fy, 0.09], 1, pole(rig, 0.22)); H.plant(rig, 'R', [-fx - 0.08, fy, -0.05], 1, pole(rig, -0.28)); }; f.up = f0.up; M.POSES[n] = f; }

// =================================================================== 말하기
const TALK = ['talkA', 'talkB', 'talkC', 'talkD', 'talkE', 'talkF', 'talkG'], REST = [0.04, 0.1, 0.05, -0.3, -0.3, 0.03, -0.1, -0.05, -0.28, 0.3];
/* the first gesture comes with the first word; between two of them the hands come down and wait */
R.speak = function (rig, st, t, el, sd, free) {
  const s = rig.rk && rig.rk.st === rig.roleStart ? rig.rk : (rig.rk = { st: rig.roleStart, n: 0, c: null, at: 0, end: 0 }), r = rig.rot;
  if (el >= s.end) { let c; do c = C[TALK[Math.floor(hashf(sd * 1.3 + s.n++ * 2.17) * TALK.length)]]; while (c === s.c); s.c = c; s.m = hashf(sd + s.n * 3.3) < 0.5; s.at = el; s.cut = el ? 0 : 0.15; s.len = c.len - s.cut; s.end = el + s.len + 0.3 + 1.5 * hashf(sd + s.n * 0.77); }
  const u = el - s.at, e = sst(0, 0.5, u) * (1 - sst(s.len - 0.6, s.len, u)), g = rig.gk = lerp(rig.gk === undefined ? 1 : rig.gk, st.gest === undefined ? 1 : st.gest, 0.12);
  W.fill(0); take(s.c, (u + s.cut) * FPS, false, s.m, 1, W); const big = /^(angry|shout|urgent)/.test(st.emo || '') ? 0.78 : (LOWMOOD.test(st.emo || '') || st.emo === 'calm' ? 0.42 : 0.7) * (0.85 + 0.3 * hashf(sd + s.n)), k = e * g;
  for (let i = 3; i < 9; i++) r[BONE[i]] += clamp(W[DEV[i]], -0.3, 0.3) * k * (i > 5 ? 0.45 : 0.6);
  if (!free) return; for (let i = 0; i < 10; i++) { const a = W[NC + 12 + i] + W[12 + i]; F[i] = REST[i] + (a - REST[i]) * big * k; }
  const put = (o, up, fo, sg) => { r[up * 3] = clamp(F[o], -1.1, 0.5); r[up * 3 + 1] = F[o + 1]; r[up * 3 + 2] = sg * clamp(sg * F[o + 2], 0.02, 0.62); r[fo * 3] = clamp(F[o + 3], -2, -0.12); r[fo * 3 + 1] = clamp(F[o + 4], -1, 1); r[fo * 3 + 2] = 0; }; put(0, B.uArmL, B.fArmL, 1); put(5, B.uArmR, B.fArmR, -1); };
})(window.G = window.G || {});
