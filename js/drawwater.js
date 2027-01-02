/* 약속의 길 — v59 물 긷기 (drawwater.js)
   전에는 어느 우물에서든 우물 바깥에 쪼그려 앉아 돌벽 속으로 손을 넣었다(서는 자리도 몸짓도 우물의 크기를 몰랐다).
   · 서는 자리 · 손 · 줄 · 항아리가 모두 우물의 치수(models.js의 G.WELL · G.BASIN) 하나에서 나온다.
   · 우물 (v61): 언저리에 놓인 두레박을 들어 아가리 한가운데로 내려보내고, 물이 차면 두 손으로 번갈아 줄을 당겨 올려 언저리에 올려놓는다.
     그다음은 마음대로: 두레박째 마시거나(마시기), 바닥에 세운 항아리에 기울여 붓는다(항아리에 붓기). 길어 둔 물은 두레박에 그대로 남아 있다.
   · 물두멍: 두 손으로 항아리를 뉘어 물에 담갔다가 들어 올린다. 강가와 못가: 얕은 물에 들어서서 몸을 낮추어 뜬다.
   · 줄이나 항아리는 처음부터 끝까지 손에 있다. 마을 사람들도 같은 자리에서 같은 동작으로 긷는다.
   끄기: ?drawwater=0 */
'use strict';
(function (G) {
const Game = G.Game, M = G.Motion, H = G.Human, GR = G.Grasp, B = G.HBI, Cr = G.Craft;
if (!Game || !M || !M.POSES || !H || !GR || !GR.place || !B || !Game.CTX || /[?&]drawwater=0\b/.test(location.search)) return;
const D = G.DrawWater = {}, { sin, cos, PI, hypot, max, min, atan2 } = Math, { angDiff } = G;
const clamp = (x, a, b) => x < a ? a : x > b ? b : x, lerp = (a, b, k) => a + (b - a) * k, ez = k => { k = clamp(k, 0, 1); return k * k * (3 - 2 * k); };
const sst = (a, b, x) => ez((x - a) / (b - a)), sfx = (n, o) => G.Audio && G.Audio.sfx(n, o);
/* a value (or a point) that moves with the time: [[t, v], …], each stretch starts and ends at rest */
const kf = (x, A) => { if (x <= A[0][0]) return A[0][1]; for (let i = 1; i < A.length; i++) if (x <= A[i][0]) { const k = ez((x - A[i - 1][0]) / (A[i][0] - A[i - 1][0])), a = A[i - 1][1], b = A[i][1]; return Array.isArray(a) ? a.map((v, j) => lerp(v, b[j], k)) : lerp(a, b, k); } return A[A.length - 1][1]; };

// =================================================================== 1. 어디에 서서 긷는가
const EDGE = { edge: 1, stand: 0 };
/* the measures of the place: a walled well, a basin to dip into, or the edge of open water */
D.geo = st => st.edge ? EDGE : st.basin || st.rim && st.rim < 1.6 ? G.BASIN : G.WELL;
/* every well one could stand at: the stations, and any other well that stands in the land (without one of its own) */
D.wells = S => { const L = [], E = Game.EP().stations || [], W = Game.W(), P = Game.P; for (const st of E) if (st.type === 'well' && !(st.on && !st.on(S, Game))) L.push(st);
  for (const w of (W && W.wells) || []) { if (Math.abs(w.x - P.x) > 5 || Math.abs(w.z - P.z) > 5 || Math.abs(w.y - P.y) > 1.2) continue; if (E.some(s => s.type === 'well' && hypot(s.x - w.x, s.z - w.z) < 2.2)) continue;
    L.push(w.st || (w.st = { id: 'w' + Math.round(w.x) + '_' + Math.round(w.z), type: 'well', x: w.x, z: w.z, r: 2.7, auto: 1, basin: w.basin })); } return L; };
/* the place at the rim: where he comes from if it is free, or the next free one round the well (never against the rope post, a neighbour or a trough) */
const P0 = () => Game.P.col;
D.post = function (st, from, self) { const g = D.geo(st), W = Game.W(), w = ((W && W.wells) || []).find(q => hypot(q.x - st.x, q.z - st.z) < 1), a0 = atan2(from.x - st.x, from.z - st.z); let best = null, free = null;
  for (const d of [0, 0.3, -0.3, 0.6, -0.6, 0.95, -0.95, 1.4, -1.4, 1.9, -1.9, 2.5, -2.5, PI]) { const a = a0 + d; if (g === G.WELL && w && Math.abs(angDiff(a, w.a)) < 0.62) continue; if (self !== P0() && g === G.WELL) { const k = bkOf(st); if (k.a !== null && Math.abs(angDiff(a, k.a)) < 0.5) continue; } /* (not where Joseph's bucket stands) */ const x = st.x + sin(a) * g.stand, z = st.z + cos(a) * g.stand, q = { x, z, face: a + PI, a }; if (!best) best = q;
    if (Game.solidAt(x + sin(a) * 0.06, z + cos(a) * 0.06, 0.3, self)) continue; if (self !== P0() && Object.keys(Game.ENT.npcs).some(id => { const o = Game.ENT.npcs[id]; return o._rim && o !== from && hypot(o._rim.x - x, o._rim.z - z) < 0.75; })) continue; const N = Game.ENT.npcs, sx = x - from.x, sz = z - from.z, sl = sx * sx + sz * sz || 1e-6; let busy = false, here = false; for (const id in N) { const n = N[id]; if (n === from || !n.vis || n.d.animal && !n.d.big) continue; if (hypot(n.x - x, n.z - z) < 0.75) here = true; const k = clamp(((n.x - from.x) * sx + (n.z - from.z) * sz) / sl, 0, 1); /* nobody stands there, nor on the way to it */ if (hypot(n.x - from.x - sx * k, n.z - from.z - sz * k) < 0.62 && !(k < 0.05 && hypot(n.x - x, n.z - z) > 1)) { busy = true; if (here) break; } } if (!busy) return q; if (!here && !free) free = q; /* v61 가는 길이 막혀도, 남이 서 있는 자리에 겹쳐 서지는 않아요 */ }
  return free || best; };
/* open water: a place ankle-deep, facing the deeper side */
D.shore = function (p) { const W = Game.W(); if (!W || !W.water || p.x > 1000) return null; const lv = W.water.level, dep = (x, z) => lv - W.heightAt(x, z); if (dep(p.x, p.z) < -1.2) return null; let best = null, bd = 9;
  for (let i = 0; i < 12; i++) { const a = p.face + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * 0.3; for (const r of [0, 0.35, 0.7, 1.05, 1.4, 1.8]) { const x = p.x + sin(a) * r, z = p.z + cos(a) * r, d = dep(x, z); if (d < 0.05 || d > 0.2) continue; const d2 = dep(x + sin(a) * 0.62, z + cos(a) * 0.62); if (d2 < 0.12 || d2 > 1.4 || d2 < d) continue; const c = r + Math.abs(angDiff(p.face, a)) * 0.5; if (c < bd && !Game.solidAt(x, z, 0.3)) { bd = c; best = { x, z, face: a, water: d }; } } }
  return best; };

// =================================================================== 2. 무엇을 하는가 (단추 하나)
const hasJar = () => Game.tool('bigjar') || Game.tool('jar');
function filled(S, pour) { S.water = S.jarMax; D.wetT = 9; G.UI.toast(pour ? `항아리를 가득 채웠어요 (${S.water}/${S.jarMax})` : `물을 길었어요 (${S.water}/${S.jarMax})`); G.UI.hud(); }
/* v61 the bucket of a walled well. It stands on the lip, its rope coiled a little way round; what was drawn stays in it until it is drunk or poured out.
   b.a: the bearing at which it stands (from the middle of the well), b.f: how full it is (0…1) */
const GRIP = 0.245, LIP = (G.WELL.r + G.WELL.out) / 2, AIM = -0.5, REACH = [-1.05, 0.1]; /* (its handle above the lip · where on the lip · best and possible bearings of the man, counted from the bucket) */
let BK = { S: null, m: {} }; const mapWell = (x, z) => ((Game.W() && Game.W().wells) || []).find(q => hypot(q.x - x, q.z - z) < 1);
const bkOf = st => { const S = Game.S(); if (BK.S !== S) BK = { S, m: {} }; const k = Math.round(st.x * 2) + '_' + Math.round(st.z * 2); return BK.m[k] || (BK.m[k] = { x: st.x, z: st.z, y: 0, a: null, f: 0, w: mapWell(st.x, st.z) }); };
D.bucket = bkOf; D.walled = st => !st.edge && D.geo(st) === G.WELL;
const against = (b, a, r) => !!b.w && Math.abs(angDiff(a, b.w.a)) < r, /* the rope post */ rims = (b, a, r) => { const N = Game.ENT.npcs; for (const id in N) { const q = N[id]._rim; if (q && hypot(q.w.x - b.x, q.w.z - b.z) < 1 && Math.abs(angDiff(a, atan2(q.x - b.x, q.z - b.z))) < r) return true; } return false; };
/* where it stands: at the right hand of whoever comes, settled while he is still far off */
function aimBucket(b, from) { const a0 = atan2(from.x - b.x, from.z - b.z) - AIM; let best = a0; for (const d of [0, 0.3, -0.3, 0.6, -0.6, 0.95, -0.95, 1.4, -1.4, 2, -2, 2.6, -2.6]) { const a = a0 + d, m = a + AIM; if (against(b, a, 0.42) || against(b, m, 0.66) || rims(b, a, 0.55) || Game.solidAt(b.x + sin(m) * (G.WELL.stand + 0.06), b.z + cos(m) * (G.WELL.stand + 0.06), 0.3, Game.P.col)) continue; best = a; break; } b.a = best; }
/* the place at the rim from which he can take it, as near as may be; he walks round the wall to it */
function reachPost(b, st) { const P = Game.P, W = G.WELL, a0 = atan2(P.x - b.x, P.z - b.z), N = Game.ENT.npcs; let q = null, bd = 99; if (b.a === null) aimBucket(b, P);
  for (let i = 0; i <= 11; i++) { const d = lerp(REACH[0], REACH[1], i / 11), a = b.a + d, x = b.x + sin(a) * W.stand, z = b.z + cos(a) * W.stand, c = Math.abs(angDiff(a0, a)) + 0.3 * Math.abs(d - AIM); if (c >= bd || against(b, a, 0.62) || Game.solidAt(x + sin(a) * 0.06, z + cos(a) * 0.06, 0.3, P.col)) continue; let by = false; for (const id in N) { const n = N[id]; if (n.vis && hypot(n.x - x, n.z - z) < 0.66) { by = true; break; } } if (by) continue; bd = c; q = { x, z, face: a + PI, a }; }
  if (!q) { q = D.post(st, P, P.col); if (q) b.a = q.a - AIM; } /* (no free place beside it: it is handed to where there is one) */
  if (q) { const t = angDiff(a0, q.a); if (Math.abs(t) > 1.05) q.via = [b.x + sin(a0 + t * 0.55) * 1.5, b.z + cos(a0 + t * 0.55) * 1.5]; } return q; }
const WELLT = 2.35; // (how near one stands to be offered what is in the bucket)
function atWell(st, S) { const P = Game.P, b = bkOf(st), jar = hasJar() && S.water < S.jarMax, full = b.f > 0.05, kind = !full ? 'drawWater' : jar ? 'pourWater' : 'sipBucket', q0 = { st, g: G.WELL, b, water: 0 };
  const a = { anim: kind, x: st.x, z: st.z, post: { x: P.x, z: P.z, face: P.face }, far: '조금 더 가까이 다가가세요', prepare() { const q = reachPost(b, st); if (q) { this.post.x = q.x; this.post.z = q.z; this.post.face = q.face; this.post.via = q.via; } D.q = q0; b.f0 = b.f; } };
  if (kind === 'drawWater') return Object.assign(a, { label: '물 긷기', dur: D.T.end, hit: 0.9, fn: () => { b.f = 1; b.t = 0; const F = S.flags; if (!F.wellTip) { F.wellTip = 1; G.UI.toast(jar ? '두레박에 물이 찼어요 · 항아리에 붓거나 그대로 마셔요' : '두레박에 물이 찼어요 · 그대로 마셔요'); } } });
  if (kind === 'pourWater') return Object.assign(a, { label: '항아리에 붓기', prop: 'jar', dur: D.Q.end, hit: 0.66, fn: () => { b.f = 0; filled(S, 1); } });
  return Object.assign(a, { label: '마시기', dur: D.K.end, hit: 0.72, fn: () => drunk(b) }); }
/* three good draughts to a bucket */
function drunk(b) { const S = Game.S(), P = Game.P, H = S.hero || {}, cap = (G.Vitals && G.Vitals.cap) || H.stamMax || 140; b.f = b.f > 0.7 ? 0.66 : b.f > 0.4 ? 0.33 : 0; P.stam = min(cap, (P.stam || 0) + 60); P.exhausted = false; G.UI.toast('시원한 우물물 · 기력이 차올라요'); G.UI.hud(); }
D.action = function (st) { const S = Game.S(), P = Game.P, g = D.geo(st), mx = S.jarMax;
  if (D.walled(st)) return P.carry || (G.Phys && G.Phys.held) || Game.handLock() || P.kneel || P.sit ? null : atWell(st, S);
  if (!hasJar()) return st.auto || st.edge ? null : { label: '물항아리가 없어요', disabled: true };
  if (S.water >= mx && !st.force) return st.auto || st.edge ? null : { label: '항아리가 가득 찼어요', disabled: true };
  if (P.carry || (G.Phys && G.Phys.held) || Game.handLock()) return null;
  return { label: '물 긷기', anim: 'dipWater', dur: D.U.end, hit: 0.62, prop: 'jar', post: { x: P.x, z: P.z, face: P.face }, far: '조금 더 가까이 다가가세요',
    prepare() { const q = st.edge ? st.at : D.post(st, P, P.col); if (q) { this.post.x = q.x; this.post.z = q.z; this.post.face = q.face; if (st.edge) { this.x = q.x + sin(q.face); this.z = q.z + cos(q.face); } } D.q = { st, g, water: st.edge ? q.water : g.water }; }, fn: () => filled(S) }; };
{ const near = p => D.wells(Game.S()).filter(st => st.auto && hypot(st.x - p.x, st.z - p.z) < st.r);
  Game.CTX.push(function (S) { const P = Game.P; if (P.ride || P.swim || P.act || P.climb || Game.cineOn) return null; const out = [], jar = hasJar() && S.water < S.jarMax;
    for (const st of near(P)) { const w = D.walled(st); if (!jar && !w) continue; const d = hypot(st.x - P.x, st.z - P.z); /* without need of water the well asks only whoever steps up to it */ if (w && !jar && (d > WELLT || Math.abs(angDiff(P.face, atan2(st.x - P.x, st.z - P.z))) > 1.1)) continue; const a = D.action(st); if (a) out.push(Object.assign({ d: d - (jar ? 1 : 0.35), x: st.x, z: st.z, y: 1.1, key: 'st:' + st.id }, a)); }
    if (jar && !out.length && P.grounded && P.spd < 0.6) { D.shT = (D.shT || 0) - 1; if (D.shT < 0) { D.shT = 12; D.sh = D.shore(P); } const q = D.sh; if (q && hypot(q.x - P.x, q.z - P.z) < 1.9) { const st = { id: 'shore', edge: 1, at: q, x: q.x + sin(q.face), z: q.z + cos(q.face) }, a = D.action(st); if (a) out.push(Object.assign({ d: S.water < S.jarMax * 0.34 ? 1.5 : 1.95, x: st.x, z: st.z, y: 0.6, key: 'shore' }, a)); } }
    return out.length ? out : null; }); }
/* B beside a full bucket: with a jar that wants filling A pours, B drinks */
D.sipCtx = function () { const S = Game.S(), P = Game.P; if (!S || Game.mode !== 'play' || Game.cineOn || P.act || P.ride || P.swim || P.climb || P.magnet || G.UI.busy() || !hasJar() || S.water >= S.jarMax || BK.S !== S || (G.Combat && G.Combat.inCombat)) return null; let b = null; for (const k in BK.m) { const q = BK.m[k]; if (q.f > 0.05 && Math.abs(q.y - P.y) < 1.2 && hypot(q.x - P.x, q.z - P.z) < WELLT) { b = q; break; } } if (!b) return null;
  const st = D.wells(S).find(q => hypot(q.x - b.x, q.z - b.z) < 1), a = st && D.action(st); if (!a || a.anim !== 'pourWater') return null; return { k: 'wellSip', label: '마시기', fn: () => { const s0 = S.water; S.water = S.jarMax; let q; try { q = atWell(st, S); } finally { S.water = s0; } Game.useAction(q); } }; };
if (G.Cart && G.Cart.bCtx) { const b0 = G.Cart.bCtx; G.Cart.bCtx = function () { return b0.apply(this, arguments) || D.sipCtx(); }; }

/* a drink at the well or on the way: from the jar in his own two hands */
D.sip = function (fn) { const P = Game.P; if (!hasJar() || P.act || P.ride || P.swim || P.carry || (G.Phys && G.Phys.held) || Game.handLock()) return false; Game.useAction({ anim: 'sipJar', dur: 2.9, hit: 0.5, prop: 'jar', fn }, true); return true; };

/* a drink from the river, out of his own two hands: he goes to the edge, crouches, scoops and drinks */
D.scoop = function (fn) { const P = Game.P, q = D.shore(P); if (!q || P.act || P.carry || (G.Phys && G.Phys.held) || Game.handLock()) return false; D.q = { st: { edge: 1 }, g: EDGE, water: q.water }; Game.useAction({ anim: 'sipHands', dur: HANDS, hit: 0.6, post: q, x: q.x + sin(q.face), z: q.z + cos(q.face), key: 'drinkRiver', far: '조금 더 가까이 다가가세요', fn }); return true; };

// =================================================================== 3. 몸: 때를 따라
/* [우물] 두레박 들기 · 내리기 · 물에 잠기기 · 다섯 번 당기기 · 벽 위로 넘겨 언저리에 놓기 */
const T = D.T = { take: 0.4, hitch: 0.82, water: 1.58, full: 2.06, pull: 0.3, n: 5, over: 4.1, end: 4.5 }; T.up = T.full + T.pull * T.n;
/* [항아리에 붓기] 항아리 내려놓기 · 두레박 들기 · 기울여 붓기 · 도로 놓기 · 항아리 들기 */
const Q = D.Q = { put: 0.58, free: 0.66, take: 1.12, over: 1.6, tip: 1.74, pour: 2.7, back: 3.18, hold: 3.66, end: 4.1 };
/* [두레박으로 마시기] 들기 · 입으로 · 꿀꺽 · 놓기 */
const K = D.K = { take: 0.4, mouth: 1.02, low: 2.3, set: 2.8, end: 3.1 };
const LO = 1.0, HI = 1.36, CORD = 1.15, DEEP = -0.62; // (heights of the hands on the rope, of the cord when it is up, of the cord at the water)
const zR = () => G.WELL.stand - 0.29; // the rope runs near the middle of the opening
D.cordY = t => t < T.water ? lerp(1.18, DEEP, ez((t - T.hitch) / (T.water - T.hitch))) : t < T.full ? DEEP - 0.05 * sin((t - T.water) / (T.full - T.water) * PI) : t < T.up ? DEEP + (CORD - DEEP) * (Math.floor((t - T.full) / T.pull) + ez(((t - T.full) % T.pull) / T.pull)) / T.n : CORD;
/* the two hands on the rope: one pulls up while the other goes down for the next grip */
function rope(t, hand) { const z = zR(); if (t < T.full) { const run = sst(T.hitch, T.hitch + 0.2, t), dip = 0.05 * sin(clamp((t - T.water) / 0.5, 0, 1) * PI); return hand === 'R' ? [-0.012, lerp(1.18, 1.03, run) - dip + 0.006 * sin(t * 47) * run, z] : [0.012, lerp(1.3, 1.2, run) - dip, z - 0.01]; }
  const i = Math.min(T.n - 1, Math.floor((t - T.full) / T.pull)); return grip(i, clamp((t - T.full) / T.pull - i, 0, 1), hand, z); }
/* the i-th pull, u of it done */
function grip(i, u, hand, z) { const k = ez(u), me = (i % 2 === 0) === (hand === 'L'), s = hand === 'L' ? 1 : -1;
  if (me) return [0.012 * s, lerp(LO, HI, k), z - 0.09 * k]; const from = i === 0 ? (hand === 'R' ? 1.03 : 1.2) : HI; return [0.012 * s + 0.075 * s * sin(u * PI), lerp(from, LO, k), z - 0.09 * (1 - k) * (i ? 1 : 0) + 0.02 * sin(u * PI)]; }
const COIL = [0.33, 0.27]; // (a villager's rope lies on the lip by her left hand: x, z)
/* a point on the lip, or beside the well, in the space of the man who stands there */
const mine = (wx, wz) => { const P = Game.P, c = cos(P.face), s = sin(P.face), dx = wx - P.x, dz = wz - P.z; return [dx * c - dz * s, dx * s + dz * c]; };
const spot = (b, da, r) => mine(b.x + sin(b.a + da) * r, b.z + cos(b.a + da) * r);
/* the handle of the bucket where it stands on the lip */
const handle = () => { const b = D.q && D.q.b; if (!b || b.a === null) return [-0.3, G.WELL.top + GRIP, 0.34]; const q = spot(b, 0, LIP); return [q[0], G.WELL.top + GRIP, q[1]]; };
const mid2 = (a, b, k, up) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k) + up, lerp(a[2], b[2], k)], REST_R = [-0.28, 0.86, 0.05], REST_L = [0.25, 0.92, 0.02];
function wellR(t) { const h = handle(), c = [-0.012, 1.18, zR()]; return t < T.hitch ? kf(t, [[0, REST_R], [0.14, [-0.3, 1.0, 0.16]], [T.take - 0.06, h], [T.take, h], [T.take + 0.22, mid2(h, c, 0.5, 0.1)], [T.hitch, c]]) : t < T.up ? rope(t, 'R')
  : kf(t, [[T.up, [-0.012, LO, zR()]], [T.up + 0.12, [-0.012, CORD, zR()]], [T.up + 0.34, mid2([-0.012, CORD, zR()], h, 0.5, 0.1)], [T.over, h], [T.over + 0.06, h], [T.end, REST_R]]); }
function wellL(t) { const h = handle(); if (t < T.hitch) return kf(t, [[0, REST_L], [0.3, [h[0] + 0.14, 1.04, h[2] - 0.04]], [T.take + 0.04, [h[0] + 0.1, 1.1, h[2]]], [T.hitch, [0.012, 1.3, zR() - 0.01]]]); if (t < T.up) return rope(t, 'L');
  const f = wellR(t), base = [f[0] + 0.05, f[1] - 0.2, f[2] - 0.05], k = sst(T.up + 0.06, T.up + 0.3, t) * (1 - sst(T.over - 0.04, T.over + 0.2, t)), free = kf(t, [[T.up, [0.012, HI, zR() - 0.09]], [T.up + 0.3, [0.05, 1.0, 0.34]], [T.over, [0.08, 0.98, 0.3]], [T.end, REST_L]]); return free.map((v, i) => lerp(v, base[i], k)); }

/* the trunk leans over the wall, the knees against it, both feet where they stand */
/* the sole on the ground whatever the leg above it does */
const E9 = new Float64Array(9), flat = (rig, sh, ft, pitch, yaw) => { const F = H.frameOf(rig, sh).R, T = [F[0], F[3], F[6], F[1], F[4], F[7], F[2], F[5], F[8]], a = H.angles(H.mul(T, H.eul(E9, pitch, yaw || 0, 0)), 0, 0, 0); rig.set(ft, a[0], a[1], a[2]); };
D.flat = flat;
const BACK = 0.24; // with the full jar at his side he takes one step back from the wall
function stance(rig, o) { const h = o.hip, b = o.bend || 0, ky = 0.7 * (cos(h) + sin(h)), kz = 0.7 * (cos(h) - sin(h)); /* the knees point forward and up in the world, however far the pelvis tips */ rig.off[0] = o.x || 0; rig.off[1] = -(b + 0.05 * h); rig.off[2] = o.z || 0; rig.set(B.pelvis, h, o.tw || 0, o.roll || 0); rig.set(B.chest, o.chest, o.ctw || 0, o.croll || 0); rig.set(B.head, o.head || 0, o.htw || 0, 0);
  const w = 0.095 + (o.wide || 0), fr = o.fr || 0; for (const [s, th, sh, ft, z] of [['L', B.thighL, B.shinL, B.footL, 0.02 + fr], ['R', B.thighR, B.shinR, B.footR, -0.05 - fr]]) { const lift = (s === 'R' && o.heel) || 0, bk = o.back ? o.back[s] : null; H.plant(rig, s, [s === 'L' ? w : -w, 0.074 + lift * 0.09 + (bk ? 0.06 * sin(bk[1] * PI) : 0), z - lift * 0.05 + (bk ? bk[0] - (D.went || BACK) * ez(bk[1]) : 0)], 1, [(s === 'L' ? 1 : -1) * (0.14 + (o.wide || 0) * 2.2), ky, kz]); flat(rig, sh, ft, lift * 0.55, s === 'L' ? 0.12 : -0.12); } }
/* how far the body has gone back (moved in tick()), and each foot's own step: the right one first */
const stepBack = (t, t0) => t < t0 ? null : { R: [D.gone || 0, clamp((t - t0) / 0.3, 0, 1)], L: [D.gone || 0, clamp((t - t0 - 0.24) / 0.3, 0, 1)] };
/* the fist (its hole) at a point of the body space; k: how much of it (the arm comes from and goes back to where it hangs) */
const F0 = GR.F0 || [0.004, -0.098, 0.012], hand3 = { L: B.handL, R: B.handR };
function fist(rig, side, Q, k, pole) { if (k <= 0) return; let t = Q; const s = side === 'L' ? -1 : 1, bones = side === 'L' ? [B.uArmL, B.fArmL] : [B.uArmR, B.fArmR], r = rig.rot, sv = []; for (const b of bones) for (let i = 0; i < 3; i++) sv.push(r[b * 3 + i]);
  const back = () => { let j = 0; for (const b of bones) for (let i = 0; i < 3; i++) r[b * 3 + i] = sv[j++]; };
  for (let n = 0; n < 2; n++) { H.reach(rig, side, 'w', t, 1, pole); const F = H.frameOf(rig, hand3[side]), v = [F0[0] * s, F0[1], F0[2]], R = F.R, p = [F.p[0] + R[0] * v[0] + R[1] * v[1] + R[2] * v[2], F.p[1] + R[3] * v[0] + R[4] * v[1] + R[5] * v[2], F.p[2] + R[6] * v[0] + R[7] * v[1] + R[8] * v[2]]; t = [t[0] + Q[0] - p[0], t[1] + Q[1] - p[1], t[2] + Q[2] - p[2]]; back(); }
  H.reach(rig, side, 'w', t, k, pole); }
D.fist = fist; D.stance = stance;
const POLE = [0.75, -1, -0.25];
M.POSES.drawWater = (rig, p, tt, st) => { const t = p * T.end, h = handle(), sd = clamp(h[0] / 0.5, -1, 1); let lean = kf(t, [[0, 0], [T.take - 0.06, 0.42], [T.take, 0.42], [T.hitch, 0.8], [T.water, 1], [T.full, 0.96], [T.up, 0.72], [T.up + 0.36, 0.16], [T.over, 0.4], [T.over + 0.06, 0.4], [T.end, 0]]), tw = 0, x = 0;
  if (t > T.full && t < T.up) { const i = Math.floor((t - T.full) / T.pull), u = clamp((t - T.full) / T.pull - i, 0, 1), s = i % 2 === 0 ? 1 : -1; lean += 0.09 * (1 - 2 * ez(u)); tw = -0.13 * s * (0.5 - ez(u)) * 2; x = 0.018 * s * sin(u * PI); }
  const load = sst(T.up, T.up + 0.2, t) * (1 - sst(T.over - 0.1, T.over + 0.1, t)), to = (sst(0.05, T.take - 0.05, t) * (1 - sst(T.take + 0.05, T.hitch, t)) + sst(T.up + 0.16, T.over, t) * (1 - sst(T.over + 0.06, T.end, t))) * sd;
  stance(rig, { hip: 0.36 * lean, chest: 0.42 * lean - 0.1 * load, head: 0.2 * lean - 0.05 * load, bend: 0.045 + 0.05 * load, z: -0.05 * max(0, lean) - 0.03 * load, x: x + 0.02 * to, tw: tw * 0.4 + 0.14 * to, ctw: tw + 0.26 * to, croll: 0.05 * to, fr: 0.03, htw: 0.16 * to });
  const kR = sst(0, 0.16, t) * (1 - sst(T.end - 0.2, T.end, t)), kL = sst(0, 0.18, t) * (1 - sst(T.end - 0.26, T.end, t)); fist(rig, 'R', wellR(t), kR, POLE); fist(rig, 'L', wellL(t), kL, POLE); };

/* the jar stands on the ground at his right, its neck in reach of a bent body; the bucket is tipped over it */
const JAR1 = [-0.47, 0.41, 0.05], FAR = [-0.345, 1.1, 0.07];
const qRoll = t => 1.9 * sst(Q.over - 0.04, Q.tip + 0.34, t) * (1 - sst(Q.pour, Q.pour + 0.34, t));
function pourR(t) { const h = handle(); return kf(t, [[0, REST_R], [Q.put, JAR1], [Q.free, JAR1], [Q.take - 0.05, h], [Q.take, h], [Q.take + 0.22, mid2(h, FAR, 0.5, 0.12)], [Q.over, FAR], [Q.pour + 0.1, FAR], [Q.back - 0.22, mid2(FAR, h, 0.5, 0.1)], [Q.back, h], [Q.back + 0.05, h], [Q.hold, JAR1], [Q.hold + 0.06, JAR1], [Q.end, REST_R]]); }
function pourL(t) { const f = pourR(t), r = qRoll(t), h = handle(), base = [f[0] + sin(r) * 0.22 + 0.04, f[1] - cos(r) * 0.21, f[2] - 0.02], k = sst(Q.take - 0.3, Q.take - 0.02, t) * (1 - sst(Q.back, Q.back + 0.22, t)); return [0.2, 0.95, 0.14].map((v, i) => lerp(v, base[i], k)); }
M.POSES.pourWater = (rig, p, tt, st) => { const t = p * Q.end, dn = kf(t, [[0, 0], [Q.put, 1], [Q.free, 1], [Q.take - 0.06, 0], [Q.back, 0], [Q.hold, 1], [Q.hold + 0.06, 1], [Q.end, 0]]), h = handle(), sd = clamp(h[0] / 0.5, -1, 1), at1 = sst(Q.free, Q.take - 0.05, t) * (1 - sst(Q.take + 0.05, Q.over, t)) + sst(Q.pour + 0.15, Q.back, t) * (1 - sst(Q.back + 0.05, Q.hold - 0.1, t)), out = sst(Q.take + 0.1, Q.over, t) * (1 - sst(Q.pour + 0.1, Q.back, t));
  stance(rig, { hip: 0.52 * dn + 0.17 * at1 + 0.05 * out, chest: 0.34 * dn + 0.2 * at1 + 0.1 * out, head: 0.1 * dn + 0.1 * at1 + 0.2 * out, bend: 0.045 + 0.3 * dn + 0.02 * out, z: -0.1 * dn - 0.02 * at1, x: -0.04 * dn - 0.02 * out, tw: -0.2 * dn - 0.24 * out + 0.12 * at1 * sd, ctw: -0.26 * dn - 0.4 * out + 0.24 * at1 * sd, croll: -0.13 * dn - 0.06 * out, fr: 0.03 + 0.04 * dn, wide: 0.03 * dn, htw: -0.1 * dn - 0.16 * out + 0.14 * at1 * sd });
  const kR = sst(0, 0.14, t) * (1 - sst(Q.end - 0.2, Q.end, t)), kL = sst(Q.free, Q.take - 0.1, t) * (1 - sst(Q.back + 0.1, Q.back + 0.45, t)); fist(rig, 'R', pourR(t), kR, POLE); fist(rig, 'L', pourL(t), kL, POLE); };

/* the bucket in both hands, its rim at his mouth; the emptier it is, the farther it is tipped (o: its handle, tip: how far the mouth of it leans to him) */
function sipB(rig, t) { const h = handle(), b = D.q && D.q.b, f = b ? b.f0 === undefined ? b.f : b.f0 : 1, m = sst(K.take, K.mouth, t) * (1 - sst(K.low, K.set, t)), full = lerp(1.25, 0.62, f), tip = full * kf(t, [[0, 0], [K.take + 0.1, 0], [K.mouth, 0.42], [K.mouth + 0.45, 0.8], [K.mouth + 0.75, 0.74], [K.low - 0.1, 1], [K.low + 0.3, 0.1], [K.set, 0]]);
  const mo = H.pointOn(rig, 'h', [0, 1.548, 0.135]), s = sin(tip), c = cos(tip), at2 = [mo[0], mo[1] + s * 0.126 + c * 0.055, mo[2] + c * 0.126 - s * 0.055]; return { o: [lerp(h[0], at2[0], m), lerp(h[1], at2[1], m) + 0.05 * sin(m * PI), lerp(h[2], at2[2], m)], tip, m }; }
M.POSES.sipBucket = (rig, p, tt, st) => { const t = p * K.end, h = handle(), sd = clamp(h[0] / 0.5, -1, 1), at1 = sst(0, K.take - 0.04, t) * (1 - sst(K.take + 0.06, K.mouth - 0.1, t)) + sst(K.low + 0.1, K.set, t) * (1 - sst(K.set + 0.02, K.end, t)), m = sst(K.take, K.mouth, t) * (1 - sst(K.low, K.set, t)), gulp = m * 0.016 * sin(t * 11);
  stance(rig, { hip: 0.2 * at1 - 0.03 * m, chest: 0.24 * at1 - 0.1 * m, head: 0.12 * at1 - (0.13 + gulp) * m * sst(K.mouth, K.mouth + 0.5, t), bend: 0.04 + 0.02 * m, z: -0.02 * at1 - 0.03 * m, tw: 0.12 * at1 * sd, ctw: 0.24 * at1 * sd, fr: 0.03, htw: 0.14 * at1 * sd });
  const q = sipB(rig, t), u = [0, cos(q.tip), -sin(q.tip)], hold = y => [q.o[0], q.o[1] + u[1] * y, q.o[2] + u[2] * y], a = hold(-0.13), k = sst(0, K.take - 0.06, t) * (1 - sst(K.set + 0.04, K.end, t)); fist(rig, 'R', [a[0] - 0.128, a[1], a[2] - 0.015], k, POLE); fist(rig, 'L', [a[0] + 0.128, a[1], a[2] - 0.015], k, POLE); };

/* [물두멍 · 물가] 두 손에 들고 · 뉘어 담그고 · 차기를 기다려 · 세워 들어 올린다 */
const U = D.U = { over: 0.6, down: 1.1, full: 2.1, up: 2.65, end: 3.7 };
/* the jar as one body in his two hands: its middle c, and how far it is laid over (mouth to his right) */
function dip(t, q) { const w = q.water, far = q.g.edge ? 0.47 : G.BASIN.stand - G.BASIN.r + 0.2, top = q.g.edge ? w + 0.42 : G.BASIN.top + 0.24; const bob = t > U.down && t < U.full ? 0.012 * sin((t - U.down) * 9) : 0;
  const c = kf(t, [[0, [-0.28, 0.62, 0.05]], [0.35, [-0.12, max(0.86, top - 0.06), 0.36]], [U.over, [0, top, far - 0.05]], [U.down, [0, w + 0.02, far]], [U.full - 0.25, [0, w - 0.02, far]], [U.full + 0.12, [0, w + 0.05, far]], [U.up, [0, top + 0.03, far - 0.07]], [U.up + 0.4, [-0.2, max(0.98, top), 0.3]], [U.end - 0.18, [-0.33, 0.66, 0.05]], [U.end, [-0.29, 0.62, 0.05]]]);
  const roll = kf(t, [[0, 0], [0.35, 0.1], [U.over, 0.7], [U.down, 1.72], [U.full - 0.3, 1.6], [U.full + 0.2, 0.55], [U.up, 0.1], [U.up + 0.4, 0]]); return { c: [c[0], c[1] + bob, c[2]], roll }; }
const NECK = 0.2, BASE = -0.13, off = (d, r) => [-sin(d.roll) * r, cos(d.roll) * r]; // (along the jar's own axis, from its middle)
M.POSES.dipWater = (rig, p, tt, st) => { const t = p * U.end, q = D.q || { g: G.BASIN, water: G.BASIN.water }, d = dip(t, q), low = q.g.edge ? 1 : 0, k = kf(t, [[0, 0], [U.over, 0.75], [U.down, 1], [U.full, 0.98], [U.up, 0.45], [U.up + 0.45, 0.02], [U.end, 0]]);
  stance(rig, low ? { hip: 0.8 * k, chest: 0.6 * k, head: -0.3 * k, bend: 0.5 * k + 0.02, z: -0.2 * k, wide: 0.1 * k, fr: 0.12 * k, heel: 0.8 * k } : { hip: 0.5 * k, chest: 0.5 * k, head: 0.12 * k, bend: 0.05 * k + 0.02, z: -0.07 * k, fr: 0.03, ctw: -0.12 * sst(U.up, U.up + 0.4, t) * (1 - sst(U.up + 0.6, U.end, t)), back: stepBack(t, U.up + 0.3) });
  const n = off(d, NECK), b = off(d, BASE), kR = sst(0, 0.2, t) * (1 - sst(U.end - 0.2, U.end, t)), kL = sst(0.12, 0.4, t) * (1 - sst(U.up + 0.32, U.up + 0.62, t));
  fist(rig, 'R', [d.c[0] + n[0], d.c[1] + n[1], d.c[2]], kR, POLE); fist(rig, 'L', [d.c[0] + b[0] + 0.05, d.c[1] + b[1] - 0.03, d.c[2] - 0.01], kL, POLE); };

/* [마시기] 한 손은 목을, 한 손은 배를 받쳐 입으로 가져가 기울인다: the lip of the jar comes to his mouth */
const SIP = 2.9, sip = t => ({ m: sst(0.12, 0.85, t) * (1 - sst(2.05, 2.6, t)), tip: kf(t, [[0, 0], [0.45, 0.1], [0.95, 1.12], [1.35, 1.28], [1.65, 1.2], [1.95, 1.34], [2.2, 0.7], [2.6, 0.05]]) });
const sipAt = (rig, s) => { const mo = H.pointOn(rig, 'h', [0, 1.555, 0.13]), u = [0, cos(s.tip), -sin(s.tip)]; const mid = [-0.06, 1.05, 0.33], k = sst(0.35, 1, s.m), rim = [lerp(mid[0], mo[0], k), lerp(mid[1] + 0.17, mo[1], k), lerp(mid[2], mo[2] + 0.02, k)]; return { rim, u }; };
M.POSES.sipJar = (rig, p, tt, st) => { const t = p * SIP, s = sip(t); rig.set(B.chest, -0.1 * s.m, 0, 0); rig.set(B.head, -0.2 * s.m * sst(0.9, 1.4, t), 0, 0); const a = sipAt(rig, s), on = (d, x, z) => [a.rim[0] + x, a.rim[1] - a.u[1] * d - z * a.u[2], a.rim[2] - a.u[2] * d + z * a.u[1]]; // (d down the jar from its rim; z < 0: the side that is turned to him, the under side once it is tipped)
  const k = sst(0, 0.35, t) * (1 - sst(2.45, 2.88, t)); fist(rig, 'R', on(0.07, -0.1, 0), k, POLE); fist(rig, 'L', on(0.37, 0.045, -0.085), sst(0.2, 0.6, t) * (1 - sst(2.2, 2.65, t)), POLE); };
M.POSES.sipJar.up = true;

/* [손으로 떠 마시기] 물가에 몸을 낮추고 · 두 손을 모아 담그고 · 입으로 가져가 마시고 · 남은 물을 털고 일어선다 */
const HANDS = 3.6;
M.POSES.sipHands = (rig, p, tt, st) => { const t = p * HANDS, w = (D.q && D.q.water) || 0.12, k = kf(t, [[0, 0], [0.7, 1], [1.15, 1], [1.75, 0.5], [2.45, 0.46], [2.95, 0.5], [HANDS, 0]]), low = kf(t, [[0, 0], [0.7, 1], [1.15, 1.02], [1.75, 0.94], [2.8, 0.94], [HANDS, 0]]);
  stance(rig, { hip: 0.72 * k + 0.08 * low, chest: 0.6 * k, head: -0.22 * k - 0.16 * sst(1.7, 2.1, t) * (1 - sst(2.35, 2.7, t)), bend: 0.5 * low, z: -0.2 * low, wide: 0.1 * low, fr: 0.12 * low, heel: 0.8 * low });
  const mo = H.pointOn(rig, 'h', [0, 1.55, 0.12]), m = sst(1.15, 1.75, t) * (1 - sst(2.45, 2.85, t)), dn = sst(0.1, 0.68, t) * (1 - sst(3.0, 3.55, t)), dipY = w + 0.055 + 0.05 * (1 - sst(0.62, 0.85, t)) + 0.012 * sin(t * 9) * (1 - m), away = sst(2.5, 2.9, t);
  for (const s of [1, -1]) { const side = s > 0 ? 'L' : 'R', a = [0.062 + 0.05 * away, dipY + 0.22 * away, 0.46 - 0.02 * away], b = [0.062, mo[1] - 0.105, mo[2] + 0.03], q = [lerp(a[0], b[0], m) * s, lerp(a[1], b[1], m) + 0.05 * sin(m * PI), lerp(a[2], b[2], m)]; H.reach(rig, side, 'w', q, dn, [0.7, -1, -0.2]); rig.set(side === 'L' ? B.handL : B.handR, lerp(-0.5, 0.32, m) * dn, -0.5 * s * dn, (0.2 - 0.35 * m) * s * dn); } };

/* [얼굴 씻기] 뜬 물을 얼굴에 끼얹고 문지르기를 두 번, 손을 털고 일어선다 (js/wayside.js) */
const WASH = [0.75, 3.0], WEND = 5.3;
M.POSES.washFace = (rig, p, tt, st) => { const e = rig === Game.P.rig && Game.P.emote; if (e && e.s0 === undefined) e.s0 = tt; /* (in a film the clock of a gesture stands still) */ const t = Math.min(e ? tt - e.s0 : tt % (WEND + 2), WEND), w = (D.q && D.q.water) || 0.12, up = kf(t, [[0, 0], [1.2, 0], [1.7, 1], [2.35, 1], [2.75, 0], [3.35, 0], [3.85, 1], [4.4, 1], [4.8, 0]]), k = kf(t, [[0, 0], [0.7, 1], [1.2, 1], [1.7, 0.55], [2.35, 0.55], [2.8, 1], [3.35, 1], [3.85, 0.55], [4.4, 0.5], [WEND, 0]]), low = kf(t, [[0, 0], [0.7, 1], [4.6, 0.97], [WEND, 0]]);
  stance(rig, { hip: 0.72 * k + 0.08 * low, chest: 0.6 * k, head: -0.22 * k + 0.3 * up, bend: 0.5 * low, z: -0.2 * low, wide: 0.1 * low, fr: 0.12 * low, heel: 0.8 * low });
  const f = H.pointOn(rig, 'h', [0, 1.58, 0.13]), dn = sst(0.1, 0.68, t) * (1 - sst(4.75, WEND - 0.02, t)), rub = up * sin(t * 13) * 0.022, y = w + 0.055 + 0.012 * sin(t * 9) * (1 - up);
  for (const s of [1, -1]) { const side = s > 0 ? 'L' : 'R', b = [0.05, f[1] - 0.115 + rub, f[2] + 0.02], q = [lerp(0.062, b[0], up) * s, lerp(y, b[1], up) + 0.05 * sin(up * PI), lerp(0.46, b[2], up)]; H.reach(rig, side, 'w', q, dn, [0.75, -1, -0.15]); rig.set(side === 'L' ? B.handL : B.handR, lerp(-0.5, 0.1, up) * dn, -0.5 * s * dn * (1 - up), 0.2 * s * dn * (1 - up)); } };
D.washAt = p => { const q = D.shore(p); if (q) D.q = { st: { edge: 1 }, g: EDGE, water: q.water }; return q; };

// =================================================================== 4. 항아리와 줄을 그 자리에
const loc = G.m4(), V = [0, 0, 0], world = (o, x, y, z) => { const c = cos(o.face), s = sin(o.face), k = o.scale || 1, X = o.rig.world[B.pelvis]; V[0] = o.x + (x * c + z * s) * k; V[1] = o.y + y * k; V[2] = o.z + (-x * s + z * c) * k; return V; };
const at = { x: 0, y: 0, z: 0, face: 0, scale: 1, rig: null };
/* a jar on its cord in the fist, on the rope in the shaft, or lying in both hands in the water */
const place0 = GR.place; GR.place = function (out, o) { const P = Game.P; if (o.kind !== 'jarHang' || o.rig !== P.rig || !(o.act === 'pourWater' || o.act === 'dipWater' || o.act === 'sipJar') || P.act !== o.act) return place0.apply(this, arguments);
  at.x = P.x; at.y = o.y; at.z = P.z; at.face = o.face; at.rig = o.rig; const f = GR.fist(o.rig.world[B.handR]); D.fistR = f; D.fistL = GR.fist(o.rig.world[B.handL], true);
  if (o.act === 'sipJar') { const t = o.p * SIP, s = sip(t), a = sipAt(o.rig, s), hang = 1 - sst(0.1, 0.45, t) + sst(2.3, 2.7, t), c = world(at, a.rim[0], a.rim[1], a.rim[2]); G.m4trs(out, lerp(c[0], f[0], hang), lerp(c[1], f[1], hang), lerp(c[2], f[2], hang), o.face, -s.tip, 0, 1, 1, 1); D.jarAt = [out[12], out[13], out[14]]; return 'jarHang'; }
  if (o.act === 'pourWater') { const t = o.p * Q.end, on = sst(Q.put - 0.1, Q.put, t) * (1 - sst(Q.hold + 0.04, Q.hold + 0.14, t)), c = world(at, JAR1[0], JAR1[1], JAR1[2]), sw = 0.1 * sin(t * 4.2) * (1 - on) * sst(0, 0.3, t) * (1 - sst(Q.end - 0.3, Q.end, t)); G.m4trs(out, lerp(f[0], c[0], on), lerp(f[1], c[1], on), lerp(f[2], c[2], on), o.face, 0, sw, 1, 1, 1); D.jarAt = [out[12], out[13] - 0.405, out[14]]; return 'jarHang'; }
  const t = o.p * U.end, d = dip(t, D.q || { g: G.BASIN, water: G.BASIN.water }), hang = 1 - sst(0.1, 0.4, t) + sst(U.up + 0.45, U.end - 0.1, t), r = d.roll * (1 - hang), n = off(d, 0.235), c = world(at, d.c[0] + n[0], d.c[1] + n[1], d.c[2]); G.m4trs(out, lerp(c[0], f[0], hang), lerp(c[1], f[1], hang), lerp(c[2], f[2], hang), o.face, 0, r, 1, 1, 1); D.jarAt = [out[12], out[13] - 0.3, out[14]]; return 'jarHang'; };

/* the rope itself */
const MS = {}, mesh = (k, f) => MS[k] || (MS[k] = (() => { const g = new G.GB(31); f(g); return G.R.mesh(g); })());
D.ropeMesh = () => mesh('rope', g => g.cyl(0.0115, 0.0115, 1, 6, { at: [0, -0.5, 0], c: 0xb8986a, cap: false }));
D.coilMesh = () => mesh('coil', g => { for (let i = 0; i < 4; i++) { const r = 0.078 + 0.008 * (i % 2); g.surf((u, v) => { const a = u * 2 * PI, b = v * 2 * PI; return [cos(a) * (r + 0.011 * cos(b)), 0.012 + i * 0.019 + 0.011 * sin(b), sin(a) * (r + 0.011 * cos(b)) * 0.9]; }, 18, 5, { c: i % 2 ? 0xb8986a : 0xa88858 }); } });
const slot = k => ({ m: G.m4(), mesh: null, outline: !k, shadow: true });
/* a thin rope from a to b (its mesh hangs one metre down from its origin) */
function span(q, a, b) { const x = b[0] - a[0], y = b[1] - a[1], z = b[2] - a[2], L = hypot(x, y, z) || 1e-3, dx = -x / L, dy = -y / L, dz = -z / L; const m = q.m, ux = Math.abs(dy) > 0.95 ? 1 : 0, uy = ux ? 0 : 1; let ax = uy * dz, ay = -ux * dz, az = ux * dy - uy * dx; const l = hypot(ax, ay, az) || 1; ax /= l; ay /= l; az /= l; const bx = ay * dz - az * dy, by = az * dx - ax * dz, bz = ax * dy - ay * dx;
  m[0] = ax; m[1] = ay; m[2] = az; m[3] = 0; m[4] = dx * L; m[5] = dy * L; m[6] = dz * L; m[7] = 0; m[8] = bx; m[9] = by; m[10] = bz; m[11] = 0; m[12] = a[0]; m[13] = a[1]; m[14] = a[2]; m[15] = 1; q.mesh = D.ropeMesh(); q.on = 1; return q; }
D.span = span;

/* [두레박] v61 the leather bucket, the water in it and its rope: standing on the lip, in his hands, or down the shaft */
D.bucketMesh = () => mesh('bkt', g => { const skin = (x, y) => y < -0.19 ? 0x7a5230 : y > -0.085 ? 0x6e4626 : 0x94663a; g.lathe([[0.001, 0], [0.074, 0.002], [0.094, 0.026], [0.115, 0.1], [0.126, 0.172]], 18, { at: [0, -GRIP, 0], c: skin, j: 0.05 }); g.lathe([[0.126, 0.172], [0.133, 0.176], [0.133, 0.19], [0.122, 0.193], [0.117, 0.184]], 18, { at: [0, -GRIP, 0], c: 0x5c3a20 });
  g.lathe([[0.117, 0.184], [0.106, 0.1], [0.086, 0.032], [0.001, 0.024]], 18, { at: [0, -GRIP, 0], c: 0x4a3018, ol: 0 }); /* (its dark inside) */ for (let i = 0; i < 9; i++) { const a = i / 9 * 2 * PI; g.box(0.007, 0.022, 0.006, { at: [cos(a) * 0.127, -GRIP + 0.158, sin(a) * 0.127], ry: -a + PI / 2, c: 0xd8bd86, ol: 0 }); } // (the thong that sews the rim)
  for (const s of [-1, 1]) g.cyl(0.0075, 0.0075, 0.136, 5, { at: [s * 0.062, -0.026, 0], rz: s * 1.1, c: 0xb8986a, ol: 0 }); g.cyl(0.011, 0.011, 0.05, 6, { at: [0, 0.006, 0], rz: PI / 2, c: 0xa88858, ol: 0 }); });
D.discMesh = () => mesh('disc', g => g.lathe([[1, 0], [0.5, 0.004], [0.001, 0.005]], 18, { c: (x, y) => y > 0.003 ? 0x8cc8d6 : 0x6aa9bd, ol: 0 }));
const BS = { b: slot(), w: slot(1), c: slot(), r: [slot(1), slot(1), slot(1)], up: slot(1), s: [slot(1), slot(1), slot(1)] }; BS.w.shadow = BS.up.shadow = false; for (const q of BS.s) q.shadow = false;
const BALL = [BS.b, BS.w, BS.c, ...BS.r, BS.up, ...BS.s], off2 = () => { for (const q of BALL) q.on = 0; };
const hang = (a, b, k, dip) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k) - dip, lerp(a[2], b[2], k)], lipAt = (b, da, r, h) => [b.x + sin(b.a + da) * r, b.y + G.WELL.top + h, b.z + cos(b.a + da) * r];
/* draw it: where its handle is, how it is turned and tipped, how full it looks, and the end of the rope that is fast to it or in his hand (rest: how much the rope lies along the lip) */
function showBucket(b, h, yaw, rx, rz, f, end, out, rest) { const B0 = BS.b; B0.mesh = D.bucketMesh(); B0.on = 1; G.m4trs(B0.m, h[0], h[1], h[2], yaw, rx, rz, 1, 1, 1); const tilt = Math.acos(clamp(B0.m[5], -1, 1));
  if (f > 0.03 && tilt < 1.15) { const y = -GRIP + 0.03 + f * 0.132, q = lerp(0.088, 0.114, f) * (1 - 0.22 * tilt), W0 = BS.w, m = B0.m; W0.mesh = D.discMesh(); W0.on = 1; G.m4trs(W0.m, m[4] * y + m[12], m[5] * y + m[13], m[6] * y + m[14], yaw, rx * 0.45, rz * 0.45, q, 1, q); }
  const c = lipAt(b, -1.0, 0.71, 0.004), C0 = BS.c; C0.mesh = D.coilMesh(); C0.on = 1; G.m4trs(C0.m, c[0], c[1], c[2], b.a, 0, 0, 1, 0.4 + 0.6 * out, 1);
  const c1 = [c[0], c[1] + 0.02 + 0.05 * out, c[2]], p1 = lipAt(b, -0.64, 0.67, 0.013), p2 = lipAt(b, -0.3, 0.655, 0.013), s1 = hang(c1, end, 0.36, 0.03), s2 = hang(c1, end, 0.7, 0.045), a = p1.map((v, i) => lerp(s1[i], v, rest)), d = p2.map((v, i) => lerp(s2[i], v, rest)); span(BS.r[0], c1, a); span(BS.r[1], a, d); span(BS.r[2], d, end); }
const rimOf = b => lipAt(b, -0.16, LIP, 0.185);
/* on its own, beside whoever walks past the well */
function restBucket(b) { showBucket(b, lipAt(b, 0, LIP, GRIP), b.a, 0, 0, b.f, rimOf(b), 1, 1); BS.up.on = 0; }
/* in his hands (called when his bones stand for this picture) */
function handBucket() { const P = Game.P, k = P.act, b = D.q && D.q.b; if (!b || b.a === null || !(k === 'drawWater' || k === 'pourWater' || k === 'sipBucket')) return false; at.x = P.x; at.y = P.y; at.z = P.z; at.face = P.face; at.rig = P.rig; off2();
  const fr = GR.fist(P.rig.world[B.handR]), fl = GR.fist(P.rig.world[B.handL], true), L0 = lipAt(b, 0, LIP, GRIP), t = P.actT, yaw = w => b.a + angDiff(b.a, P.face) * w, mix = (a, c, w) => [lerp(a[0], c[0], w), lerp(a[1], c[1], w), lerp(a[2], c[2], w)]; D.fistR = fr; D.fistL = fl; let h, rest;
  if (k === 'drawWater') { const w = sst(T.take - 0.03, T.take + 0.05, t) * (1 - sst(T.over, T.over + 0.06, t)), d = sst(T.hitch - 0.06, T.hitch + 0.05, t) * (1 - sst(T.up + 0.02, T.up + 0.16, t)), sh = world(at, 0.012 * sin(t * 5), D.cordY(t), zR()).slice(); h = mix(L0, mix(fr, sh, d), w); rest = 1 - sst(T.take, T.take + 0.25, t) * (1 - sst(T.over - 0.12, T.over + 0.1, t));
    const out = t < T.hitch ? 1 : t < T.water ? 1 - 0.55 * ez((t - T.hitch) / (T.water - T.hitch)) : t < T.full ? 0.45 : 0.45 + 0.55 * clamp((t - T.full) / (T.up - T.full), 0, 1), top = t < T.up ? (fl[1] > fr[1] ? fl : fr) : fr, deep = h[1] < b.y + 0.55;
    showBucket(b, h, yaw(w), 0, 0.06 * sin(t * 4.2) * w * (1 - 0.5 * d), t < T.water + 0.25 ? b.f0 || 0 : 1, rest > 0.98 ? rimOf(b) : mix(top, rimOf(b), rest), out, rest); if (t > T.hitch - 0.1 && t < T.up + 0.14 && top[1] > h[1] + 0.01) span(BS.up, top, h); if (deep) BS.w.on = 0; }
  else if (k === 'pourWater') { const w = sst(Q.take - 0.03, Q.take + 0.05, t) * (1 - sst(Q.back, Q.back + 0.06, t)), roll = qRoll(t), lv = 1 - sst(Q.tip + 0.05, Q.pour - 0.1, t); h = mix(L0, fr, w); rest = 1 - w; showBucket(b, h, yaw(w), 0, roll * w, (b.f0 || 1) * lv, mix(h, rimOf(b), rest), 1, rest);
    const u = sst(Q.tip + 0.12, Q.tip + 0.3, t) * (1 - sst(Q.pour - 0.12, Q.pour + 0.06, t)); if (u > 0.02) { const m = BS.b.m, l = -GRIP + 0.186, e = 0.118, a = [m[4] * l - m[0] * e + m[12], m[5] * l - m[1] * e + m[13], m[6] * l - m[2] * e + m[14]]; /* the lowest point of its rim */ const j = world(at, JAR1[0], JAR1[1] + 0.03, JAR1[2]), e0 = [j[0], j[1], j[2]], pt = s => [lerp(a[0], e0[0], 1 - (1 - s) * (1 - s)), lerp(a[1], e0[1], s * s * 0.72 + s * 0.28), lerp(a[2], e0[2], 1 - (1 - s) * (1 - s))]; let p0 = a; for (let i = 0; i < 3; i++) { const p1 = pt((i + 1) / 3); span(BS.s[i], p0, p1); BS.s[i].mesh = D.streamMesh(); const g = u * (1.25 - 0.2 * i), M0 = BS.s[i].m; for (const c of [0, 1, 2, 8, 9, 10]) M0[c] *= g; p0 = p1; } } }
  else { const s = sipB(P.rig, t), c = world(at, s.o[0], s.o[1], s.o[2]).slice(), w = sst(K.take - 0.03, K.take + 0.05, t) * (1 - sst(K.set, K.set + 0.06, t)), f0 = b.f0 === undefined ? b.f : b.f0, f1 = f0 > 0.7 ? 0.66 : f0 > 0.4 ? 0.33 : 0; h = mix(L0, c, w); rest = 1 - w; showBucket(b, h, yaw(w), -s.tip * w, 0, lerp(f0, f1, sst(K.mouth + 0.2, K.low, t)), mix(h, rimOf(b), rest), 1, rest); }
  D.jarAt = [h[0], h[1] - 0.2, h[2]]; D.near0 = b; return true; }
if (G.Continuity && G.Continuity.clearance) { const c0 = G.Continuity.clearance; G.Continuity.clearance = function (rig) { const r = c0.apply(this, arguments); if (rig === Game.P.rig) try { handBucket(); } catch (e) { if (!D.err2) { D.err2 = 1; console.error('drawwater', e); } } return r; }; }
/* which bucket is seen: the nearest one. It is set at the right hand of the one who comes while he is still far away, and nobody sees it move */
let seenT = 0; function pickBucket(dt) { const P = Game.P, W = Game.W(); if ((seenT -= dt) > 0) return; seenT = 0.3; let b = null, bd = 17; for (const w of (W && W.wells) || []) { if (w.basin || Math.abs(w.y - P.y) > 9) continue; const d = hypot(w.x - P.x, w.z - P.z); if (d < bd) { bd = d; b = w; } } if (!b) { D.near0 = null; return; } const q = bkOf(b); q.y = b.y; q.w = b; if (D.near0 !== q || q.a === null) { if (q.a === null || bd > 9) aimBucket(q, P); D.near0 = q; } }

// =================================================================== 5. 마을 사람들도 같은 우물에서
/* one round: let the bucket down · full · five pulls · over the wall into her own jar · back over the opening (seconds) */
const O = D.O = { low: 1.2, fill: 1.9, pull: 0.5, n: 5, over: 5.05, tip: 5.4, pour: 6.5, end: 8 }; O.up = O.fill + O.pull * O.n; const JAR = [-0.46, 0, -0.03];
const oRoll = t => 1.95 * sst(O.over, O.tip + 0.25, t) * (1 - sst(O.pour, O.pour + 0.4, t)), oCord = t => t < O.low ? lerp(CORD, DEEP, ez(t / O.low)) : t < O.fill ? DEEP - 0.05 * sin((t - O.low) / (O.fill - O.low) * PI) : t < O.up ? DEEP + (CORD - DEEP) * (Math.floor((t - O.fill) / O.pull) + ez(((t - O.fill) % O.pull) / O.pull)) / O.n : CORD;
function oHand(t, h) { const z = zR(), R = h === 'R'; if (t < O.fill) { const dip = 0.05 * sin(clamp((t - O.low) / (O.fill - O.low), 0, 1) * PI); return R ? [-0.012, 1.03 - dip, z] : [0.012, 1.2 - dip, z - 0.01]; } if (t < O.up) { const i = Math.min(O.n - 1, Math.floor((t - O.fill) / O.pull)); return grip(i, clamp((t - O.fill) / O.pull - i, 0, 1), h, z); }
  const far = [JAR[0] + 0.1, 1.16, JAR[2] + 0.03], b = oRoll(t); if (R) return kf(t, [[O.up, [-0.012, LO, z]], [O.up + 0.14, [-0.012, CORD, z]], [O.up + 0.34, [-0.16, 1.22, z - 0.16]], [O.over, far], [O.pour + 0.4, far], [O.pour + 0.85, [-0.1, 1.16, z - 0.1]], [O.end, [-0.012, 1.03, z]]]);
  const f = oHand(t, 'R'), base = [f[0] + sin(b) * 0.22 + 0.03, f[1] - cos(b) * 0.22, f[2] + 0.02], k = sst(O.up + 0.25, O.over, t) * (1 - sst(O.pour + 0.3, O.pour + 0.75, t)), free = kf(t, [[O.up, [0.012, HI, z - 0.09]], [O.up + 0.3, [0.05, 1.05, z - 0.12]], [O.pour + 0.75, [0.05, 1.1, z - 0.1]], [O.end, [0.012, 1.2, z - 0.01]]]); return free.map((v, i) => lerp(v, base[i], k)); }
M.POSES.cr_drawW = (rig, p, tt, st) => { const t = (p - Math.floor(p)) * O.end; let lean = kf(t, [[0, 0.86], [O.low, 1], [O.fill, 0.96], [O.up, 0.74], [O.over, 0.12], [O.pour, 0.12], [O.end, 0.86]]), tw = 0, x = 0; const out = sst(O.up + 0.1, O.over, t) * (1 - sst(O.pour + 0.2, O.pour + 0.8, t));
  if (t > O.fill && t < O.up) { const i = Math.floor((t - O.fill) / O.pull), u = clamp((t - O.fill) / O.pull - i, 0, 1), s = i % 2 === 0 ? 1 : -1; lean += 0.09 * (1 - 2 * ez(u)); tw = -0.13 * s * (0.5 - ez(u)) * 2; x = 0.018 * s * sin(u * PI); }
  stance(rig, { hip: 0.34 * lean, chest: 0.4 * lean + 0.06 * out, head: 0.2 * lean + 0.16 * out, bend: 0.045, z: -0.05 * lean, x: x - 0.02 * out, tw: tw * 0.4 - 0.3 * out, ctw: tw - 0.42 * out, croll: -0.05 * out, fr: 0.03, htw: -0.14 * out }); fist(rig, 'R', oHand(t, 'R'), 1, POLE); fist(rig, 'L', oHand(t, 'L'), 1, POLE); };
if (M.HOLD_IK_OFF) M.HOLD_IK_OFF.add('cr_drawW');
D.streamMesh = () => mesh('stream', g => g.cyl(0.013, 0.008, 1, 6, { at: [0, -0.5, 0], c: 0xa9d2de, cap: false }));
const NAT = { x: 0, y: 0, z: 0, face: 0, scale: 1, rig: null }, natOf = n => { NAT.x = n.x; NAT.y = n.y; NAT.z = n.z; NAT.face = n.face; NAT.scale = n.scale || 1; NAT.rig = n.rig; return NAT; };
if (Cr && Cr.DRAW && Cr.put) { const HL = Cr.HL, HR = Cr.HR, F = v => Math.abs(v) < 9;
  Cr.DRAW.drawW = function (l, b, d, p, r, n) { const c = n._cr, t = (p - Math.floor(p)) * O.end, y = oCord(t), z = zR(), top = G.WELL.top / (n.scale || 1), w = t < O.up + 0.02 ? 1 : 1 - sst(O.up + 0.02, O.up + 0.16, t) + sst(O.pour + 0.75, O.end - 0.05, t), roll = oRoll(t), fr1 = GR.fist(n.rig.world[B.handR]), fl1 = GR.fist(n.rig.world[B.handL], true), o = natOf(n), cs = cos(n.face), sn = sin(n.face), k = 1 / (n.scale || 1), L = q => { const x = q[0] - n.x, h = q[2] - n.z; return [(x * cs - h * sn) * k, (q[1] - n.y) * k, (x * sn + h * cs) * k]; }, R0 = L(fr1), L0 = L(fl1); if (!F(R0[0])) return;
    const bx = lerp(R0[0], 0, w), by = lerp(R0[1], y, w), bz = lerp(R0[2], z, w); Cr.put(l, b, Cr.T.jar(), d, JAR[0], 0, JAR[2]); Cr.put(l, b, Cr.T.bucket(), d, bx, by, bz, 0.4 * w * sin(t * 3), 0, roll);
    if (t > O.tip && t < O.pour + 0.15) { const u = sst(O.tip, O.tip + 0.2, t) * (1 - sst(O.pour - 0.1, O.pour + 0.15, t)), y1 = by - 0.04, y0 = 0.36; Cr.put(l, b, D.streamMesh(), d, JAR[0] + 0.01, y1, JAR[2], 0, 0, 0, u, y1 - y0, u).shadow = false; }
    const hold = L0[1] > R0[1] ? L0 : R0, coil = [COIL[0], top + 0.004, COIL[1]], W1 = q => world(o, q[0], q[1], q[2]).slice(), s = t < O.fill ? 1 - 0.5 * ez(t / O.low) : t < O.up ? 0.5 + 0.5 * (t - O.fill) / (O.up - O.fill) : 1; Cr.put(l, b, D.coilMesh(), d, coil[0], coil[1], coil[2], 0, 0, 0, 1, 0.4 + 0.6 * s, 1);
    if (d < 22) { const g = t < O.up || t > O.pour + 0.6 ? hold : R0, H1 = W1(g), C1 = W1([coil[0], coil[1] + 0.03, coil[2]]), mid = [lerp(H1[0], C1[0], 0.55), lerp(H1[1], C1[1], 0.66) - 0.05, lerp(H1[2], C1[2], 0.55)]; if (w > 0.5 && g[1] > by + 0.01) { const q = Cr.put(l, b, D.ropeMesh(), d); span(q, H1, W1([bx, by, bz])); } let q = Cr.put(l, b, D.ropeMesh(), d); span(q, H1, mid); q = Cr.put(l, b, D.ropeMesh(), d); span(q, mid, C1); }
    if (c && d < 11) { const a = c.lt === undefined ? t : c.lt, h = x => a < x && t >= x; if (h(O.low)) sfx('splash', { vol: 0.16 * (1 - d / 12), pitch: 0.75 }); if (h(O.tip + 0.1)) sfx('water', { vol: 0.2 * (1 - d / 12), pitch: 1.1 }); c.lt = t; } };
  /* only at a real opening; away from it a water carrier simply holds her jar */
  /* v62 one rope goes down a well at a time: whoever came first draws, the thirsty one beside her drinks out of a cup (they all lifted an empty hand to the mouth, and nobody ever drew) */
  const busy = (w, me) => { const N = Game.ENT.npcs; for (const id in N) { const o = N[id]; if (o !== me && o.vis && !o.walk && o._rim && o._rim.w === w && o._cr && o._cr.k === 'drawW') return true; } return false; };
  const of0 = Cr.of; Cr.of = function (n) { const q = n._rim, ok = q && hypot(n.x - q.x, n.z - q.z) < 0.5; if (n.act === 'drink' && ok && !n.d.animal && !n.d.kid && !(n.d.folk && n.d.folk.age === 'kid')) { let c = n._cr; if (!c || c.a !== 'drink' || !c.k) c = n._cr = { a: 'drink', k: 'sip', x: n.x, z: n.z, f: n.face, day: (Game.S() || {}).day, ph: 0, rt: 20, r: 0 }; return c.k = c.k === 'drawW' && n.vis || !busy(q.w, n) ? 'drawW' : 'sip'; }
    const k = of0.apply(this, arguments); if (k !== 'draw' && k !== 'drawW' && k !== 'hold') return k; const at = ok || D.settle(n); return n._cr.k = at && (k === 'drawW' || !busy(n._rim.w, n)) ? 'drawW' : 'hold'; };
  const sipK = t => { const u = (t / 6) % 1; return sst(0.08, 0.2, u) * (1 - sst(0.5, 0.62, u)); }, cup = () => mesh('cup', g => { g.lathe([[0.001, 0], [0.026, 0], [0.05, 0.035], [0.056, 0.075], [0.05, 0.075], [0.044, 0.038], [0.001, 0.016]], 14, { c: 0xe2c79a, j: 0.04 }); g.lathe([[0.049, 0.062], [0.001, 0.063]], 14, { c: 0x8fb9c4, ol: 0 }); });
  M.POSES.cr_sip = (rig, p, t) => { const k = rig._sip = sipK(t + (rig._sipS === undefined ? rig._sipS = Math.random() * 6 : rig._sipS)), set = (b, x, y, z) => { const i = b * 3; rig.rot[i] = x; rig.rot[i + 1] = y; rig.rot[i + 2] = z; }; set(B.uArmR, lerp(-0.42, -0.86, k), lerp(0.2, 0.34, k), lerp(0.2, 0.39, k)); set(B.fArmR, lerp(-1.5, -1.92, k), lerp(0.2, 0.42, k), 0); set(B.head, lerp(0.06, -0.24, k), 0, 0); rig.rot[B.chest * 3] = -0.05 * k; };
  Cr.DRAW.sip = (l, b, d, p, r, n, tt) => { if (!F(HR[0])) return; const k = n.rig._sip || 0; Cr.put(l, b, cup(), d, HR[0] + 0.035, HR[1] - 0.005, HR[2] + 0.035, 0, -0.95 * k, 0, 1.25, 1.25, 1.25); }; if (Cr.NAME) Cr.NAME.sip = '물을 마시고 있어요'; }
/* the nearest shaft */
D.near = (x, z, r) => { const L = (Game.W() && Game.W().wells) || []; let b = null, bd = r || 3.2; for (const w of L) { if (w.basin) continue; const d = hypot(w.x - x, w.z - z); if (d < bd) { bd = d; b = w; } } return b; };
/* someone who stands right at a well takes his place at the rim */
D.settle = n => { const w = D.near(n.x, n.z, 1.45); if (!w) return false; const q = D.post(w, n, n.col); if (!q || hypot(q.x - n.x, q.z - n.z) > 0.9) return false; n._rim = { x: q.x, z: q.z, face: q.face, w }; n.homeFace = q.face; return true; };
/* he glides the last hand's breadth and faces the opening */
if (Cr && Cr.act) { const act0 = Cr.act; Cr.act = function (n, dt) { const r = act0.apply(this, arguments), q = n._rim; if (r === 'cr_drawW' && q && !n.walk) { const k = 1 - Math.exp(-dt * 5); n.x += (q.x - n.x) * k; n.z += (q.z - n.z) * k; n.face += angDiff(n.face, q.face) * k; } return r; }; }
/* the day's plan sends the water carriers and the thirsty to a free place at the rim (two at most, the rest is for whoever comes) */
if (G.NpcAI && G.NpcAI.destination) { const AI = G.NpcAI, dest0 = AI.destination; AI.destination = function (n, row) { const r = dest0.apply(this, arguments); try { n._rim = null; const m = r[4] || '', f = n.d.folk; if (!/^act:(gather|drink)$/.test(m) || !f || f.stall || n.d.mount) return r; if (m === 'act:gather' && !/^(water|washer|weaver)$/.test(f.role)) return r; const w = D.near(r[1], r[2], 4.6); if (!w) return r;
  let c = 0; const N = Game.ENT.npcs; for (const id in N) if (N[id] !== n && N[id]._rim && N[id]._rim.w === w) c++; if (c >= 2) return r; const q = D.post(w, { x: r[1], z: r[2] }, n.col); if (!q) return r; n._rim = { x: q.x, z: q.z, face: q.face, w }; return [r[0], +q.x.toFixed(2), +q.z.toFixed(2), q.face, m, r[5]]; } catch (e) { return r; } }; }

/* [두레박 거들기] the labour scene at a real well (js/labor.js): the same rim, the same shaft, the same hands */
D.stage = () => { const P = Game.P, w = D.near(P.x, P.z, 5); if (!w) return null; const q = D.post(w, P, P.col); return q && { x: q.x, z: q.z, f: q.face, w }; };
D.pullPose = (q, rig, c, t) => { const u = clamp(c - 1, 0, 1), i = q.i, k = i ? 1 : ez(clamp(c, 0, 1)), s = i % 2 === 0 ? 1 : -1, lean = 0.9 + 0.09 * (1 - 2 * ez(u)); stance(rig, { hip: 0.36 * lean, chest: 0.42 * lean + 0.012 * sin(t * 2.1), head: 0.16, bend: 0.06, z: -0.05, x: 0.018 * s * sin(u * PI), tw: -0.05 * s * (0.5 - ez(u)) * 2, ctw: -0.13 * s * (0.5 - ez(u)) * 2, fr: 0.03 }); fist(rig, 'R', grip(i, u, 'R', zR()), k, POLE); fist(rig, 'L', grip(i, u, 'L', zR()), k, POLE); };
D.pullAt = q => { const P = Game.P; at.x = P.x; at.y = P.y; at.z = P.z; at.face = P.face; at.rig = P.rig; const fl = GR.fist(P.rig.world[B.handL], true), fr = GR.fist(P.rig.world[B.handR]), up = fl[1] > fr[1] ? fl : fr, lip = q.fin ? 1 : 0, b = world(at, lip ? -0.2 : 0, lip ? G.WELL.top + 0.245 : lerp(DEEP, CORD - 0.1, clamp(q.pp || 0, 0, 1)), lip ? 0.28 : zR()).slice(), c = world(at, COIL[0], G.WELL.top + 0.03, COIL[1]).slice(); return { up, b, c, lip, mid: [lerp(up[0], c[0], 0.55), lerp(up[1], c[1], 0.66) - 0.05, lerp(up[2], c[2], 0.55)] }; };

// =================================================================== 6. 소리와 물방울 (그 순간에)
let last = null, lt = 0; const drip = (n, sp) => { const j = D.jarAt; if (j && G.FX) G.FX.burst(j[0], j[1] + 0.03, j[2], n, { c: [0.66, 0.82, 0.92], sp: sp || 0.25, up: 0.12, g: 9, size: 0.045, life: 0.42, a: 0.85, spread: 0.16 }); };
const cam = { y: 0, on: 0 };
function tick(dt) { const P = Game.P, S = Game.S(); if (D.wetT > 0) D.wetT -= dt; if (P.propD) P.propD.tint = D.wetT > 0 && P.propD.mesh === GR.mesh('jarHang') ? [0.72 + 0.28 * (1 - min(1, D.wetT / 4)), 0.7 + 0.3 * (1 - min(1, D.wetT / 4)), 0.72 + 0.28 * (1 - min(1, D.wetT / 4))] : null;
  if (P.emote && P.emote.k === 'washFace') { const t = P.emote.w = Math.min(WEND, (P.emote.w || 0) + dt), X = P.x + sin(P.face) * 0.5, Z = P.z + cos(P.face) * 0.5, Y = P.y + ((D.q && D.q.water) || 0.1) + 0.02; if (t < 0.1 || t < D.hT) D.hT = 0; for (const h of WASH) { if (D.hT < h && t >= h) { sfx('splash', { vol: 0.28, pitch: 1.3 }); G.FX && G.FX.burst(X, Y, Z, 7, { c: [0.72, 0.86, 0.94], sp: 0.5, up: 0.7, g: 7, size: 0.045, life: 0.4, a: 0.8 }); } if (D.hT < h + 0.98 && t >= h + 0.98) sfx('water', { vol: 0.32, pitch: 1.4 }); if (t > h + 0.9 && t < h + 1.9 && (D.drT = (D.drT || 0) - dt) < 0) { D.drT = 0.06; const f = GR.fist(P.rig.world[B.handR]), g = GR.fist(P.rig.world[B.handL], true); G.FX && G.FX.burst((f[0] + g[0]) / 2, min(f[1], g[1]) + 0.02, (f[2] + g[2]) / 2, 1, { c: [0.66, 0.82, 0.92], sp: 0.2, up: 0.05, g: 9, size: 0.045, life: 0.5, a: 0.85, spread: 0.08 }); } } D.hT = t; return; }
  if (P.act === 'sipHands') { const t = P.actT, hit = x => (D.hT || 0) < x && t >= x, X = P.x + sin(P.face) * 0.6, Z = P.z + cos(P.face) * 0.6, Y = P.y + ((D.q && D.q.water) || 0.1) + 0.02; if (t < 0.1) D.hT = 0; if (hit(0.72)) { sfx('splash', { vol: 0.28, pitch: 1.35 }); G.FX && G.FX.burst(X, Y, Z, 6, { c: [0.72, 0.86, 0.94], sp: 0.5, up: 0.7, g: 7, size: 0.045, life: 0.4, a: 0.8 }); } if (hit(1.25)) sfx('water', { vol: 0.4, pitch: 1.3 }); if (t > 1.2 && t < 2.9 && (D.drT = (D.drT || 0) - dt) < 0) { D.drT = 0.11; const f = GR.fist(P.rig.world[B.handR]); G.FX && G.FX.burst(f[0], f[1] - 0.02, f[2], 1, { c: [0.66, 0.82, 0.92], sp: 0.12, up: 0.05, g: 9, size: 0.04, life: 0.4, a: 0.85 }); } if (hit(2.62)) sfx('water', { vol: 0.25, pitch: 1.5 }); D.hT = t; if (last) last = null; return; }
  const a = P.act === 'drawWater' || P.act === 'dipWater' || P.act === 'pourWater' || P.act === 'sipBucket' ? P.act : null; if (!a) { if (last && last !== 'sipBucket' && D.wetT > 0 && D.jarAt) drip(1); last = null; return; } const well = a === 'drawWater', dips = a === 'dipWater', t = P.actT, hit = x => lt < x && t >= x; if (last !== a) { last = a; lt = -1; D.drT = 0; const f = P.face + PI, d = angDiff(f, Game.CAM.yaw); cam.y = f + (a === 'pourWater' || d >= 0 ? 1 : -1) * clamp(Math.abs(d), a === 'sipBucket' ? 1.1 : 0.72, a === 'sipBucket' ? 1.9 : 1.35); cam.on = 1; }
  /* the eye comes round to the side, so that his back is not in the way of the work */
  if (cam.on && !Game.cineOn) { const C = Game.CAM; if (Game.INPUT && (Game.INPUT.dragging || Game.INPUT.look)) cam.on = 0; else C.yaw += angDiff(C.yaw, cam.y) * -Math.expm1(-dt * 2.3); }
  if (dips) { const t0 = U.up + 0.3; if (t < t0) { D.gone = 0; D.went = BACK; } else if (!(D.q && D.q.g.edge)) { const s = BACK * ez((t - t0) / 0.54), ds = s - (D.gone || 0), W = Game.W(); if (ds > 0 && !D.stop) { const x = P.x, z = P.z; W.move(P, -sin(P.face) * ds, -cos(P.face) * ds, 0.38, P.y); if (hypot(P.x - x, P.z - z) < ds * 0.5) { D.stop = 1; D.went = D.gone; } else D.gone = s; } } if (t < 0.2) D.stop = 0; }
  if (well) { if (hit(T.take)) sfx('pickup', { vol: 0.4, pitch: 0.85 }); if (hit(T.hitch)) sfx('rope', { vol: 0.5 }); if (hit(T.water)) { sfx('splash', { vol: 0.5, pitch: 0.72 }); G.haptic && G.haptic('pickup'); const j = D.jarAt; if (j && G.FX) G.FX.burst(j[0], at.y + 0.3, j[2], 9, { c: [0.6, 0.78, 0.9], sp: 0.5, up: 1.9, g: 8, size: 0.05, life: 0.5, a: 0.8 }); } if (hit(T.water + 0.28)) sfx('water', { vol: 0.35, pitch: 0.8 });
    for (let i = 0; i < T.n; i++) if (hit(T.full + i * T.pull + 0.03)) sfx('rope', { vol: 0.42, pitch: 0.9 + 0.06 * (i % 2) }); if (hit(T.up - 0.15)) { D.wetT = max(D.wetT || 0, 3); sfx('water', { vol: 0.3, pitch: 1.2 }); } if (hit(T.over)) { sfx('water', { vol: 0.22, pitch: 1.35 }); sfx('pickup', { vol: 0.35, pitch: 0.62 }); } }
  else if (a === 'pourWater') { if (hit(Q.put)) sfx('pickup', { vol: 0.34, pitch: 0.6 }); if (hit(Q.take)) sfx('water', { vol: 0.18, pitch: 1.3 }); for (let i = 0; i < 3; i++) if (hit(Q.tip + 0.1 + i * 0.32)) sfx('pour', { vol: 0.5, pitch: 0.82 + 0.16 * i }); if (hit(Q.back)) sfx('pickup', { vol: 0.3, pitch: 0.75 }); if (hit(Q.hold + 0.05)) { sfx('pickup', { vol: 0.34, pitch: 0.9 }); D.wetT = max(D.wetT || 0, 5); } }
  else if (a === 'sipBucket') { for (const x of [K.mouth + 0.22, K.mouth + 0.62, K.mouth + 1.0]) if (hit(x)) sfx('water', { vol: 0.34, pitch: 1.22 }); if (hit(K.set)) sfx('pickup', { vol: 0.3, pitch: 0.75 }); if (t > K.mouth + 0.4 && t < K.low + 0.1 && (D.drT = (D.drT || 0) - dt) < 0) { D.drT = 0.17; const m = P.rig.world[B.head]; G.FX && G.FX.burst(m[12] + sin(P.face) * 0.1, m[13] - 0.03, m[14] + cos(P.face) * 0.1, 1, { c: [0.66, 0.82, 0.92], sp: 0.1, up: 0.02, g: 9, size: 0.035, life: 0.4, a: 0.85 }); } }
  else { if (hit(U.down - 0.1)) { sfx('splash', { vol: 0.42, pitch: 1.05 }); const j = D.jarAt; if (j && G.FX) G.FX.burst(j[0], at.y + (D.q ? D.q.water : 0.78) + 0.02, j[2], 10, { c: [0.72, 0.86, 0.94], sp: 0.7, up: 0.9, g: 7, size: 0.05, life: 0.45, a: 0.8 }); } if (hit(U.down + 0.35)) sfx('water', { vol: 0.5, pitch: 0.9 }); if (hit(U.full + 0.15)) { sfx('water', { vol: 0.35, pitch: 1.25 }); D.wetT = max(D.wetT || 0, 5); } }
  if (well || dips) { D.drT -= dt; if (D.drT < 0 && t > (well ? T.up - 0.2 : U.full + 0.2) && t < (well ? T.over : U.end)) { D.drT = 0.05; drip(2); } } lt = t; }
const EP = G.EP && G.EP.joseph; if (EP) { const d0 = EP.dyn; EP.dyn = function (list, s1, g1, tAll) { if (d0) d0.apply(this, arguments); try { const n = performance.now(), P = Game.P, t = tAll || 0; /* v61 (the game's own clock; there was no Game.now, so a wet jar never dried) */ const dt = clamp(P.act ? P.actT - (D.pt || 0) : t - (D.pt1 || t), 0, 0.1); D.pt1 = t; D.pt = P.act ? P.actT : 0; D.pn = n; tick(dt); pickBucket(dt); const busy = P.act === 'drawWater' || P.act === 'pourWater' || P.act === 'sipBucket'; if (!busy) { off2(); const b = D.near0; if (b && b.a !== null && !(G.Labor && G.Labor.on && hypot(b.x - P.x, b.z - P.z) < 3)) restBucket(b); } for (const q of BALL) if (q.on) list.push(q); } catch (e) { if (!D.err) { D.err = 1; console.error('drawwater', e); } } }; }
if (M.HOLD_IK_OFF) { M.HOLD_IK_OFF.add('drawWater'); M.HOLD_IK_OFF.add('pourWater'); M.HOLD_IK_OFF.add('sipBucket'); M.HOLD_IK_OFF.add('dipWater'); M.HOLD_IK_OFF.add('sipHands'); M.HOLD_IK_OFF.add('washFace'); }
})(window.G);
