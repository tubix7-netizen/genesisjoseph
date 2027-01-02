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
  for (let q = 0; q < NC; q++) { const v = c.lo[q] + c.st[q] * (u[a + q] * wa + u[b + q] * wb + u[d + q] * wd + u[e + q] * we) - c.m[q], o = mir ? SWAP[q] : q, s = mir ? SIGN[q] : 1; out[o] += s * v * w * (q > 11 ? c.g : 1); out[NC + o] += s * c.m[q] * w; } }
const W = new Float64Array(NC * 2), T = new Float64Array(NC * 2), F = new Float64Array(NC * 2);
const seedOf = rig => ((rig.lm && rig.lm.seed) || 0) * 3.7 + ((rig.fid && rig.fid.seed) || 0), LOWMOOD = /^(sad|weary|tired|cry|sorrow|mourn)/;

// =================================================================== 걷기
/* how much of the swing the record gives now (asked by locoPose before it draws its own) */
R.weight = function (rig, st, lm, sp, dt) {
  const want = R.on && M.rec !== false && (lm.mode === 'move' || lm.mode === 'stop') && !st.limp && !st.swim && !st.air && !st.crouch && !st.ready && !st.hurt ? sst(0.05, 0.7, lm.reach || 0) * (1 - 0.4 * (lm.run || 0)) : 0;
  return lm.rw = lerp(lm.rw || 0, want, -Math.expm1(-dt * 9)); };
const CALM = ['calmA', 'calmB', 'calmC'], DEV = [0, 1, 2, 6, 7, 8, 9, 10, 11], BONE = [B.pelvis * 3, B.pelvis * 3 + 1, B.pelvis * 3 + 2, B.chest * 3, B.chest * 3 + 1, B.chest * 3 + 2, B.head * 3, B.head * 3 + 1, B.head * 3 + 2];
function arm(rig, L, w, amp, spread) { const o = L ? 12 : 17, u = (L ? B.uArmL : B.uArmR) * 3, f = (L ? B.fArmL : B.fArmR) * 3, r = rig.rot, s = L ? 1 : -1; if (w < 0.004) return;
  const z = W[NC + o + 2] + W[o + 2] * amp; r[u] = lerp(r[u], W[NC + o] + W[o] * amp, w); r[u + 1] = lerp(r[u + 1], W[NC + o + 1] + W[o + 1] * amp, w); r[u + 2] = lerp(r[u + 2], s * Math.max(0.015, s * z) + s * spread, w);
  r[f] = lerp(r[f], Math.min(-0.06, W[NC + o + 3] + W[o + 3] * amp), w); r[f + 1] = lerp(r[f + 1], W[NC + o + 4] + W[o + 4] * amp, w); r[f + 2] *= 1 - w; }
const AL = [0, 0, 0], AR = [0, 0, 0], PO = [0, 0, 0];
/* the knee points the way the foot stands, whatever the hips are turning to */
const pole = (rig, x) => { const a = rig.rot[B.pelvis * 3 + 1], c = Math.cos(a), s = Math.sin(a); PO[0] = x * c - s; PO[1] = 0; PO[2] = x * s + c; return PO; };
R.walk = function (rig, st, t) {
  const lm = rig.lm, w = lm && lm.rw || 0; if (w < 0.01) return; const sp = Math.max(st.speed || 0, 0.3), bd = rig.body || {}, p = rig.rp || (rig.rp = (q => ({ c: st.hero ? 'calmB' : CALM[Math.floor(hashf(q) * 3)], s: hashf(q + 2) < 0.5 ? 'slowA' : 'slowB', b: hashf(q + 3) < 0.5 ? 'briskA' : 'briskB', r: hashf(q + 4) < 0.5 ? 'runA' : 'runB', mir: !st.hero && hashf(q + 5) < 0.5, n: Math.floor(hashf(q + 6) * 7), a: 0.86 + 0.3 * hashf(q + 7) }))(seedOf(rig)));
  const cy = ((st.phase || 0) + (lm.ext || 0) - PI / 2) / (2 * PI) + p.n + (p.mir ? 0.5 : 0), run = lm.run || 0, k = 1 - run; W.fill(0); let v = 0;
  const on = (n, x) => { if (x < 0.02) return; const c = C[n]; take(c, cy * KEYS, true, p.mir, x, W); v += c.v * x; };
  const low = p.low = lerp(p.low || 0, LOWMOOD.test(st.emo || '') ? 1 : 0, 0.04), load = st.carry ? 0.8 : 0, old = bd.old ? 0.55 : 0, a = sst(0.95, 0.55, sp), b = sst(1.5, 2.3, sp); let rest = k;
  for (const [n, x] of [['load', load], ['sad', low * 0.85], ['old', old]]) { on(n, rest * x); rest *= 1 - x; } on(p.s, rest * a); on(p.b, rest * b); on(p.c, rest * (1 - a - b)); on(p.r, run);
  const amp = clamp(Math.pow(sp / (v || 1), 0.5), 0.6, 1.3) * p.a, r = rig.rot; if (!(amp > 0)) return;
  for (let i = 0; i < 2; i++) { const q = H.frameOf(rig, i ? B.footR : B.footL).p, o = i ? AR : AL; o[0] = q[0]; o[1] = q[1]; o[2] = q[2]; }
  const d = w * amp; for (let i = 0; i < 9; i++) r[BONE[i]] += W[DEV[i]] * d * (i > 5 ? 0.8 : i === 3 && !st.hero ? 1 : 0.85); rig.off[0] += W[3] * d * 0.9;
  if (low > 0.01) { r[B.chest * 3] += 0.07 * low * w; r[B.head * 3] += 0.16 * low * w; }
  // the hips may move, the feet stay on their own way
  H.plant(rig, 'L', AL, 1, pole(rig, 0.06)); H.plant(rig, 'R', AR, 1, pole(rig, -0.06));
  if (st.talk) return; const c = st.carry, z = 0.03 * (bd.mus || 0) + (bd.fem ? -0.01 : 0), hold = st.staff || st.prop || st.pole || st.torch;
  if (!c || c === 'one') arm(rig, true, w, amp, z); if (!c && !hold) arm(rig, false, w, amp, z); };

// =================================================================== 서 있기
const IDLE = ['idleA', 'idleB', 'idleC', 'idleD', 'idleE', 'idleF'], HEAR = ['hearA', 'hearB', 'idleD', 'idleA'], FADE = 1.3;
/* one take flows into another; every body has its own order */
R.idle = function (rig, st, t) {
  if (M.rec === false) return null; const s = rig.ri || (rig.ri = { q: seedOf(rig), k: 0, c: null }), hear = !!st.listen;
  const next = at => { const set = hear ? HEAR : IDLE; let n; do n = set[Math.floor(hashf(s.q + s.k++ * 1.37) * set.length)]; while (s.c === C[n]); return { c: C[n], m: hashf(s.q + s.k * 2.11) < 0.5, at, hear }; };
  if (!s.c || t < s.at || t > s.at + 90) { const n = next(t); s.c = n.c; s.m = n.m; s.at = t - hashf(s.q + 9) * (n.c.len - 2 * FADE); s.hear = hear; s.b = null; s.end = s.at + n.c.len; }
  if (!s.b && (t > s.end - FADE || s.hear !== hear)) { s.b = next(t); s.hear = hear; }
  T.fill(0); const x = (t - s.at) * FPS, k = s.b ? sst(0, FADE, t - s.b.at) : 0; take(s.c, x, false, s.m, 1 - k, T); if (s.b) { take(s.b.c, (t - s.b.at) * FPS, false, s.b.m, k, T); if (k >= 1) { s.c = s.b.c; s.m = s.b.m; s.at = s.b.at; s.end = s.at + s.c.len; s.b = null; } }
  return T; };
R.stand = function (rig, st, t, dt, k, K, steady, plant) {
  const g = (steady ? 0.6 : 1) * (st.staff || st.carry ? 0.6 : 1) * (rig.body && rig.body.kid ? 1.15 : 1) * k, r = rig.rot, x = clamp(K[3] * 1.15, -0.055, 0.055) * g;
  rig.off[0] += x; rig.off[2] += clamp(K[5], -0.03, 0.03) * g; rig.off[1] -= 0.016 * k + Math.abs(x) * 0.22;
  for (let i = 0; i < 9; i++) { const v = K[DEV[i]], m = i === 7 ? 0.45 : 0.3; r[BONE[i]] += clamp(v, -m, m) * g * (i > 5 ? (st.talk ? 0.3 : 0.8) : 0.9); }
  /* the feet: they stay where they are; once in a while the free one is lifted and set down a little differently */
  const q = seedOf(rig), f = rig.rf || (rig.rf = { a: [0.02, 0.012], b: [0.018, 0.05 * hashf(q)], from: null, u: 1, side: 0, nx: t + 6 + 12 * hashf(q + 4), n: 0 }), d = rig.def, fx = d[B.footL][2], fy = d[B.footL][3];
  if (k < 0.5) { f.u = 1; f.nx = Math.max(f.nx, t + 4); } else if (t > f.nx && f.u >= 1 && Math.abs(x) > 0.014 * (steady ? 0.6 : 1)) { f.side = x > 0 ? 1 : 0; /* 1: the weight is on the left, the right foot is free */ const o = f.side ? f.b : f.a; f.from = o.slice(); f.n++; o[0] = 0.008 + 0.045 * hashf(q + f.n); o[1] = -0.02 + 0.095 * hashf(q + f.n * 1.9); f.u = 0; f.nx = t + 9 + 14 * hashf(q + f.n * 2.3); }
  let lift = 0; const P = [f.a, f.b]; let mv = null; if (f.u < 1) { f.u = Math.min(1, f.u + dt / 0.55); const e = sst(0, 1, f.u), o = P[f.side]; lift = Math.sin(PI * f.u) * 0.028; mv = [lerp(f.from[0], o[0], e), lerp(f.from[1], o[1], e)]; }
  const at = i => mv && f.side === i ? mv : P[i], L = at(0), Rr = at(1), ok = k * (1 - sst(0.05, 0.7, (rig.lm && rig.lm.reach) || 0));
  plant(rig, 'L', [fx + L[0], fy + (f.side === 0 ? lift : 0), L[1]], ok, pole(rig, 0.24)); plant(rig, 'R', [-fx - Rr[0], fy + (f.side === 1 ? lift : 0), Rr[1]], ok, pole(rig, -0.24));
  if (st.talk || st.carry || st.torch || (st.emo && !st.idle && !st.listen)) return;
  const c = W; c.set(K); const z = 0.02 + 0.03 * ((rig.body && rig.body.mus) || 0), hold = st.staff || st.prop || st.pole; arm(rig, true, k, steady ? 0.6 : 0.85, z); if (!hold) arm(rig, false, k, steady ? 0.6 : 0.85, z); };

// =================================================================== 말하기
const TALK = ['talkA', 'talkB', 'talkC', 'talkD', 'talkE', 'talkF', 'talkG'], REST = [0.04, 0.1, 0.05, -0.3, -0.3, 0.03, -0.1, -0.05, -0.28, 0.3];
/* the first gesture comes with the first word; between two of them the hands come down and wait */
R.speak = function (rig, st, t, el, sd, free) {
  const s = rig.rk && rig.rk.st === rig.roleStart ? rig.rk : (rig.rk = { st: rig.roleStart, n: 0, c: null, at: 0, end: 0 }), r = rig.rot;
  if (el >= s.end) { let c; do c = C[TALK[Math.floor(hashf(sd * 1.3 + s.n++ * 2.17) * TALK.length)]]; while (c === s.c); s.c = c; s.m = hashf(sd + s.n * 3.3) < 0.5; s.at = el; s.cut = el ? 0 : 0.15; s.len = c.len - s.cut; s.end = el + s.len + 0.3 + 1.5 * hashf(sd + s.n * 0.77); }
  const u = el - s.at, e = sst(0, 0.5, u) * (1 - sst(s.len - 0.6, s.len, u)), g = rig.gk = lerp(rig.gk === undefined ? 1 : rig.gk, st.gest === undefined ? 1 : st.gest, 0.12);
  W.fill(0); take(s.c, (u + s.cut) * FPS, false, s.m, 1, W); const big = /^(angry|shout|urgent)/.test(st.emo || '') ? 0.78 : (LOWMOOD.test(st.emo || '') || st.emo === 'calm' ? 0.42 : 0.6) * (0.85 + 0.3 * hashf(sd + s.n)), k = e * g;
  for (let i = 3; i < 9; i++) r[BONE[i]] += clamp(W[DEV[i]], -0.3, 0.3) * k * (i > 5 ? 0.45 : 0.6);
  if (!free) return; for (let i = 0; i < 10; i++) { const a = W[NC + 12 + i] + W[12 + i]; F[i] = REST[i] + (a - REST[i]) * big * k; }
  const put = (o, up, fo, sg) => { r[up * 3] = clamp(F[o], -1.1, 0.5); r[up * 3 + 1] = F[o + 1]; r[up * 3 + 2] = sg * clamp(sg * F[o + 2], 0.02, 0.62); r[fo * 3] = clamp(F[o + 3], -2, -0.12); r[fo * 3 + 1] = clamp(F[o + 4], -1, 1); r[fo * 3 + 2] = 0; }; put(0, B.uArmL, B.fArmL, 1); put(5, B.uArmR, B.fArmR, -1); };
})(window.G = window.G || {});
