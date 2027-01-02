/* 약속의 길 — v18.81 곁이야기 「가. 고센 가족」 깊게 (goshenq.js · tentq.js 다음)   설계표_곁이야기_v18_80.md
   메인이 끝난 뒤의 성경 밖 이야기예요. 부탁 하나 = 서로 다른 일 3~5가지(같은 동작을 되풀이하지 않아요) · 함께 하는 사람 · 기다림 · 흔적.
   ① 르우벤의 길 잃은 어린양: 우리 살피기 → 발자국 따라 광야로(르우벤과 함께) → 부목 대기 → 바위 그늘에서 하룻밤 → 울타리 막기 → 어린양이 우리에 남음
   ② 레위의 장막 말뚝: 무너진 장막 → 아카시아에서 나무 고르기 → 손도끼로 깎기 → 말뚝 박기 → 이튿날 모래바람에 버티는지 보기
   ③ 유다네 아이들의 빵: 손주 둘 → 돌 화덕 쌓기 → 반죽 → 반나절 부풀기 → 달군 돌판에 굽기 → 밤에 돌아온 유다에게 남긴 빵
   ④ 아버지와 저녁 이야기: 세 밤, 밤마다 다른 일(땔감과 불 · 지팡이 손질 · 등잔 기름)과 이야기(하란 우물 · 얍복 나루 · 열네 해)
   ⑤ 베냐민과 별 세기: 등불 들고 밤길 → 별 잇기 → 열한 별 꿈 이야기 → 잠든 베냐민 업고 오기
   ⑥ 시므온과 무화과: 나무 흔들어 받기 → 돗자리에 널어 이틀 말리기 → 무화과 떡 누르기 → 시므온의 이야기(창 42:24)
   ⑦ 아셀의 나그네 도시락: 빵(화덕) · 치즈(염소 우리) · 올리브(아버지 장막) → 천에 싸 매듭 → 새벽 배웅 → 사흘 뒤 길 소식
   ⑧ 르우벤의 빈 구덩이(deepq.js): 도단까지 르우벤과 함께 걸어요 · 길 위 야영 한 밤
   ⑨ 세라의 검은 염소털 장막(tentq.js): 털 빗기 다섯 번 → 한 번 · 세라와 실 잣기
   그리고 모든 「되풀이 부탁」(repeat)을 없애요: 한 번 끝난 부탁은 다시 열리지 않아요.
   저장: S.flags.gq = { lamb, tent, bread, story, benj, figs, pack, pit, tq } (각각 { s, day, t0 … }) */
'use strict';
(function (G) {
const Game = G.Game, EP = G.EP && G.EP.joseph; if (!Game || !EP || !EP.quests || !G.Life) return;
const QS = EP.quests, S = () => Game.S(), P = () => Game.P;
const F = k => { const s = S(), f = s.flags.gq || (s.flags.gq = {}); return f[k] || (f[k] = { s: 0 }); };
const say = (l, cb) => G.UI.say(l, cb), narr = (c, cb) => G.UI.narr(c, cb), pop = (a, b, c) => (G.UI.pop || G.UI.toast)(a, b, c), toast = m => G.UI.toast(m);
const sfx = (n, o) => G.Audio && G.Audio.sfx(n, o), cine = (sh, cb) => G.Cine.play(sh, cb);
const nm = id => { const n = Game.npc(id) || (EP.npcs || []).find(d => d.id === id); return n ? n.name : id; }; /* (also before anybody stands in the world) */
const L = (id, t, e, ref) => ({ n: nm(id), t, e, ref }), J = (t, e) => ({ n: '요셉', t, e }), T = (t, ref) => ({ n: '', t, ref });
const hAt = (x, z) => Game.W().heightAt(x, z), hour = () => S().time % 24, night = () => { const h = hour(); return h >= 18.5 || h < 4.5; };
const mg = (kind, o, then) => G.UI.minigame(kind, o, ok => { if (!ok) { toast('한 번 더 해 봐요'); return; } then(); });
const after = s => !!s && s.step === 'j_end' && !!(s.q && s.q.goshen);
const GO = [78, 56];
const bp = (name, fb) => { const b = (S().bld || []).find(q => q.pre && q.name === name); return b ? [b.x, b.z] : [GO[0] + fb[0], GO[1] + fb[1]]; };
const PEN = () => bp('고센 양 우리', [-14, -10]), GOATS = () => bp('고센 염소 우리', [14, -12]), FIRE = () => bp('고센 모닥불', [0, 1]), OVEN = () => bp('고센 화덕', [-3, -6]);
const TENT = { jacob: () => bp('야곱의 장막', [-6, -3]), reuben: () => bp('르우벤의 장막', [4, -6]), judah: () => bp('유다의 장막', [9, 2]), levi: () => bp('레위의 장막', [-9, 6]), benjamin2: () => bp('베냐민의 장막', [2, 9]) };
const TRACK = [[-8, -14], [-1, -19], [7, -23], [14, -27], [19, -31], [22, -35]].map(([x, z]) => [GO[0] + x, GO[1] + z]), ROCK = [GO[0] + 24, GO[1] - 37];
const DUNE = [GO[0] + 22, GO[1] + 34], FIG = [GO[0] + 18, GO[1] + 11], MAT = [GO[0] + 15, GO[1] + 14];
let ACACIA = null; const acacia = () => { if (ACACIA) return ACACIA; const W = Game.W(); let best = null; for (const c of (W && W.canopies) || []) { const d = Math.hypot(c.x - GO[0], c.z - GO[1]); if (d > 14 && d < 70 && (!best || d < best.d)) best = { d, c }; } ACACIA = best ? [best.c.x + best.c.r * 0.6, best.c.z] : [GO[0] - 30, GO[1] + 20]; return ACACIA; };
const near = (p, r) => Math.hypot(P().x - p[0], P().z - p[1]) < r;
const homeOf = id => { const n = Game.npc(id); return n ? { x: n.x, z: n.z, f: n.face } : null; };
function walkWith(id, on) { const n = Game.npc(id); if (!n) return; if (on) { n.walk = null; n.wander = null; n.sit = false; n.act = null; Game.npcFollow(id, true); } else { Game.npcFollow(id, false); } }
function goHome(id) { const n = Game.npc(id), T0 = TENT[id] ? TENT[id]() : null; if (!n) return; Game.npcFollow(id, false); const x = T0 ? T0[0] + 1.6 : n.x, z = T0 ? T0[1] + 2.2 : n.z; Game.npcWalk(id, x, z, () => { n.wander = { r: 3, cx: x, cz: z, tx: null, wait: 2 }; }, 1.6); }
function sleepHere(kind, text, then) { /* fair weather: by the fire · foul weather: a tent (the rule of the road) */ const bad = G.Sleep && G.Sleep.bad && G.Sleep.bad(); if (G.Sleep && G.Sleep.sky) G.Sleep.sky(bad ? '궂은 밤이라 작은 텐트를 치고 그 안에서 잤어요.' : text, () => { Game.sleep(); setTimeout(() => then && then(), 1400); }); else { Game.sleep(); then && then(); } }
const spawn = (id, o) => { if (!Game.npc(id)) Game.spawnNPC(Object.assign({ id, noTalk: true, noTag: true, noBond: true }, o)); return Game.npc(id); };
const kill = id => { if (Game.npc(id)) { Game.npcFollow(id, false); Game.removeNPC(id); } };
const act = k => { const p = P(); p.emote = { k, t: 0, dur: 1.4 }; };
const stageObj = (key, list) => list.map(([t, k]) => ({ t, ok: () => (F(key).s | 0) >= k }));


// ------------------------------------------------------------------ v62 짧은 영화 넷 (말 없이). 웃김: 줄어드는 빵 · 마지막 무화과 / 감동: 어미와 새끼 / 교훈: 무른 말뚝, 단단한 말뚝
const film = (shots, end) => { const f = G.EgyptQ && G.EgyptQ.sideFilm; if (!(G.Cine && G.Cine.play)) { end && end(); return; } (f || ((a, e) => G.Cine.play(a, e)))(shots.map(o => Object.assign({ cut: true, keepFrame: true }, o)), end); };
const up = (x, z, h) => [x, hAt(x, z) + h, z], ln = (a, b, k) => a + (b - a) * k, c01 = k => Math.max(0, Math.min(1, k)), es = k => { k = c01(k); return k * k * (3 - 2 * k); };
const pose = (n, k, f) => { if (!n) return; n.walk = n.wander = null; n.sit = false; n.talking = false; n.emote = null; n.act = k; if (f !== undefined) n.face = n.homeFace = f; if (n.rig) n.rig.cut = 1; };
const hero = (x, z, f, k) => { const p = P(); Game.teleport(x, z, f); p.emote = null; p.cpose = k ? { k, t: 0, dur: 90, hold: true } : null; if (p.rig) p.rig.cut = 1; };
{ const M0 = G.Motion, H = G.Human; if (M0 && M0._ && H && H.reach) { const { B, P: POSE, add } = M0._, N = [];
  const def = (k, f) => { POSE[k] = f; N.push(k); };
  /* (the children stand: a knee-high oven would hide them sitting) */
  const belly = rig => { H.reach(rig, 'L', 'w', [0.1, 1.0, 0.2], 1); H.reach(rig, 'R', 'w', [-0.1, 1.0, 0.2], 1); }, back = rig => { H.reach(rig, 'L', 'w', [0.07, 0.94, -0.2], 1); H.reach(rig, 'R', 'w', [-0.07, 0.94, -0.2], 1); };
  def('gqSit', (rig, p, t) => { belly(rig); add(rig, B.chest, 0.1, 0, 0, 1); add(rig, B.head, 0.34, 0, 0, 1); });
  def('gqChew', (rig, p, t) => { const d = es((t - 1.2) / 0.5); H.reach(rig, 'L', 'w', [0.1, 1.0, 0.2], 1); H.reach(rig, 'R', 'w', [-0.03, 1.4 + 0.015 * Math.sin(t * 9) - 0.3 * d, 0.2], 1); add(rig, B.head, 0.05 + 0.06 * Math.sin(t * 9), 0, 0, 1); });
  def('gqPeek', (rig, p, t) => { const y = 0.8 * (es(t / 0.3) - 2 * es((t - 0.75) / 0.35) + es((t - 1.45) / 0.3)), k = es((t - 1.65) / 0.5); belly(rig); add(rig, B.head, 0.05 + 0.15 * k, y, 0, 1); if (k > 0) { add(rig, B.pelvis, 0.3 * k, 0, 0, 1); add(rig, B.chest, 0.45 * k, 0, 0, 1); H.reach(rig, 'R', 'w', [-0.05, 0.86, 0.72], k); } });
  def('gqSky', (rig, p, t) => { back(rig); add(rig, B.chest, -0.1, 0, 0.05 * Math.sin(t * 2), 1); add(rig, B.head, -0.5, 0, 0.1 * Math.sin(t * 2), 1); });
  def('gqRope', (rig, p, t) => { const q = Math.sin(t * 7) * 0.03, y = rig.def[B.footL][3]; rig.off[1] -= 0.1; rig.off[2] -= 0.12; add(rig, B.pelvis, -0.14 + q, 0, 0, 1); add(rig, B.chest, -0.14 + q, 0, 0, 1); add(rig, B.head, 0.16, 0, 0, 1); H.plant(rig, 'L', [0.14, y, 0.28], 1); H.plant(rig, 'R', [-0.14, y, -0.16], 1); H.reach(rig, 'L', 'w', [0.05, 1.12, 0.42 + q], 1); H.reach(rig, 'R', 'w', [-0.05, 1.02, 0.3 + q], 1); });
  def('gqArm', (rig, p, t) => { const q = Math.sin(t * 6) * 0.03; add(rig, B.chest, 0.16 + q, 0, 0, 1); add(rig, B.head, 0.22, 0, 0, 1); H.reach(rig, 'L', 'w', [0.0, 1.62 + q, 0.3], 1); H.reach(rig, 'R', 'w', [-0.2, 1.02, 0.2], 0.8); });
  def('gqBask', (rig, p, t) => { H.reach(rig, 'L', 'w', [0.2, 1.0, 0.3], 1); H.reach(rig, 'R', 'w', [-0.2, 1.0, 0.3], 1); add(rig, B.head, 0.16, 0, 0, 1); });
  def('gqBonk', (rig, p, t) => { const b = t < 0.05 ? 0 : Math.exp(-(t - 0.05) * 5) * Math.cos((t - 0.05) * 16), u = es((t - 1) / 0.5); rig.off[1] -= 0.05 * Math.max(0, b); H.reach(rig, 'L', 'w', [0.2, 1.0, 0.3], 1); H.reach(rig, 'R', 'w', [-0.2, 1.0, 0.3], 1); add(rig, B.head, 0.35 * b - 0.6 * u, 0, 0, 1); add(rig, B.chest, 0.1 * b - 0.08 * u, 0, 0, 1); });
  def('gqWall', (rig, p, t) => { const q = Math.sin(t * 1.3) * 0.01; add(rig, B.chest, 0.14 + q, 0, 0, 1); add(rig, B.head, 0.1, 0, 0, 1); H.reach(rig, 'L', 'w', [0.16, 1.02, 0.42], 1); H.reach(rig, 'R', 'w', [-0.12, 1.02, 0.42], 1); });
  /* the old man nods off by the fire and his head comes to rest on his son's shoulder; the son holds still */
  const lap = (rig, d) => { H.reach(rig, 'L', 'w', [0.13, 0.36 - (d || 0), 0.3], 1); H.reach(rig, 'R', 'w', [-0.13, 0.36 - (d || 0), 0.3], 1); };
  def('gsNod', (rig, p, t) => { POSE.sitg(rig, p, t); const d = es((t - 0.5) / 1.1) - es((t - 1.9) / 0.3) * 0.9, l = es((t - 2.9) / 1.3); lap(rig); rig.rot[B.head * 3 + 1] = 0; add(rig, B.head, 0.42 * Math.max(0, d) + 0.2 * l, 0, 0.3 * l, 1); add(rig, B.chest, 0.12 * Math.max(0, d) + 0.04 * l, 0, 0.26 * l, 1); rig.scl[46] = 1 - 0.9 * Math.max(c01(d * 1.3), l); });
  def('gsLean', (rig, p, t) => { POSE.sitg(rig, p, t); const q = Math.sin(t * 1.5) * 0.012; lap(rig); rig.rot[B.head * 3 + 1] = 0; add(rig, B.head, 0.2 + q, 0, 0.3, 1); add(rig, B.chest, 0.04 + q, 0, 0.26, 1); rig.scl[46] = 0.1; });
  def('gsStill', (rig, p, t) => { POSE.sitg(rig, p, t); lap(rig); rig.rot[B.head * 3 + 1] = 0; add(rig, B.head, 0.08, 0, 0, 1); });
  def('gsHand', (rig, p, t) => { POSE.sitg(rig, p, t); const k = es((t - 0.3) / 0.7) - es((t - 2.7) / 0.8), h = es((t - 1.0) / 0.8); H.reach(rig, 'R', 'w', [-0.13, 0.36, 0.3], 1); H.reach(rig, 'L', 'w', [0.13 + 0.3 * h, 0.36 + 0.06 * Math.sin(h * Math.PI), 0.3], 1); rig.rot[B.head * 3 + 1] = 0.62 * k; add(rig, B.head, 0.08 + 0.2 * k, 0, 0, 1); });
  def('gsStars', (rig, p, t) => { POSE.sitg(rig, p, t); lap(rig); rig.rot[B.head * 3 + 1] = 0.12 * Math.sin(t * 0.6); add(rig, B.chest, -0.1, 0, 0, 1); add(rig, B.head, -0.42, 0, 0, 1); });
  def('gsDoze', (rig, p, t) => { POSE.sitg(rig, p, t); const q = Math.sin(t * 1.4) * 0.015; lap(rig); rig.rot[B.head * 3 + 1] = 0; add(rig, B.chest, 0.16 + q, 0, 0, 1); add(rig, B.head, 0.5 + q, 0, 0.06, 1); rig.scl[46] = 0.1; });
  if (M0.HOLD_IK_OFF) for (const k of N) M0.HOLD_IK_OFF.add(k); } }
const FX = { loaf: null, figs: null, wind: 0, roll: null, lamb: null, ewe: null };
/* 웃김 · 할아버지 몫: 한 덩이를 남겨 두었는데, 볼 때마다 작아져요 */
const ovenAt = () => { const t = TENT.judah(); return [t[0] + 3.8, t[1] + 3.6]; };
function loafFilm(done) { const O = ovenAt(), D = [-0.5, 0.866], R = [0.866, 0.5], at = (u, v) => [O[0] + R[0] * u + D[0] * v, O[1] + R[1] * u + D[1] * v], C = (u, v, h) => { const q = at(u, v); return up(q[0], q[1], h); }, fC = Math.atan2(D[0], D[1]); spawnKids();
  const K = i => Game.npc('gqKid' + i), kid = (i, k) => { const q = at(i ? 0.5 : -0.5, -0.72), n = K(i); if (!n) return; if (Math.hypot(n.x - q[0], n.z - q[1]) > 0.05) Game.npcTo('gqKid' + i, q[0], q[1], fC, false); pose(n, k, Math.atan2(at(0, 0.7)[0] - q[0], at(0, 0.7)[1] - q[1])); };
  const two = { cam: C(0, 3.1, 1.25), look: C(0, -0.35, 0.62), fov: 0.86 }, tick = () => sfx('eat', { vol: 0.3 });
  film([
    { fn: () => { kid(0, 'gqSit'); kid(1, 'gqSit'); const q = at(1.05, 0.5); hero(q[0], q[1], Math.atan2(O[0] - q[0], O[1] - q[1]), 'squat'); FX.loaf = 1; }, cam: C(-1.2, 4.1, 1.65), cam2: C(-0.9, 3.9, 1.5), look: C(0.16, -0.1, 0.62), fov: 0.96, dur: 4.2, min: 1.8, t: '마지막 한 덩이는 할아버지 몫으로 남겨 두었어요.' },
    Object.assign({ fn: () => { const q = at(-3.4, -4.6); hero(q[0], q[1], fC + Math.PI); kid(0, 'gqPeek'); kid(1, 'gqSit'); } , dur: 2.5, min: 1.2 }, two),
    Object.assign({ fn: () => { kid(0, 'gqChew'); kid(1, 'gqPeek'); FX.loaf = 2; tick(); }, dur: 2.5, min: 1.2 }, two),
    Object.assign({ fn: () => { kid(0, 'gqPeek'); kid(1, 'gqChew'); FX.loaf = 3; tick(); }, dur: 2.5, min: 1.2 }, two),
    { fn: () => { kid(0, 'gqSky'); kid(1, 'gqSky'); FX.loaf = 4; const q = at(1.05, 0.5); hero(q[0], q[1], Math.atan2(O[0] - q[0], O[1] - q[1]), 'squat'); }, cam: C(-0.9, 3.9, 1.5), cam2: C(-0.6, 3.4, 1.35), look: C(0.16, -0.1, 0.64), fov: 0.96, dur: 4.6, min: 2.2 }
  ], () => { FX.loaf = null; const p = P(); p.cpose = null; p.emote = null; for (const i of [0, 1]) { const n = K(i); if (n) { n.act = null; n.wander = { r: 1.2, cx: n.x, cz: n.z, tx: null, wait: 3 }; } } done(); }); }
/* 감동 · 어미와 새끼: 절뚝이며 걸어온 새끼의 냄새를 어미가 맡아요. 두 사람은 담 밖에서 보고만 있어요 */
const EWE = () => { const p = PEN(); return [p[0] + 1.2, p[1] + 1.5]; };
function lambFilm(done) { const p = PEN(), E0 = EWE(), A = [p[0] + 4.6, p[1] + 1.9], Z = [E0[0] + 1.32, E0[1] + 0.1], fE = Math.atan2(Z[0] - E0[0], Z[1] - E0[1]), fL = Math.atan2(E0[0] - A[0], E0[1] - A[1]), C = (x, z, h) => up(p[0] + x, p[1] + z, h), n = Game.npc('gqLamb'), r = Game.npc('reuben'); let b = 0;
  const S0 = (k, o) => { FX[k] = Object.assign(FX[k] || { phase: 0 }, o); }, walk = t => { const a = c01(t), q = [ln(A[0], Z[0], a), ln(A[1], Z[1], a)], o = FX.lamb; const d = o ? Math.hypot(q[0] - o.x, q[1] - o.z) : 0; S0('lamb', { x: q[0], z: q[1], f: fL, speed: a > 0 && a < 1 ? 0.7 : 0, limp: a > 0 && a < 1 }); FX.lamb.phase += d * 9; };
  const clear = () => { let i = 0; for (const a of Game.ENT.animals || []) if (Math.hypot(a.x - p[0] - 1.5, a.z - p[1] - 1) < 5.2) { a.x = p[0] - 4.2 + (i % 3) * 1.4; a.z = p[1] - 2.2 - (i / 3 | 0) * 0.9; if (a.tx !== undefined) { a.tx = a.x; a.tz = a.z; } i++; } for (const id of ['gad', 'asher', 'dan', 'simeon']) { const m = Game.npc(id); if (m && Math.hypot(m.x - p[0] - 2, m.z - p[1] - 1) < 6) { m.walk = null; Game.npcTo(id, p[0] + 5 + i * 1.2, p[1] - 7, 0.4, false); if (m.wander) m.wander = Object.assign({}, m.wander, { tx: null, wait: 25 }); i++; } } };
  const men = () => { const q = C(8.0, 1.0, 0); hero(q[0], q[2], -1.45, 'gqWall'); if (r) { const w = C(7.9, 2.1, 0); Game.npcFollow('reuben', false); Game.npcTo('reuben', w[0], w[2], -1.6, false); pose(r, 'gqWall', -1.6); } };
  film([
    { fn: () => { if (n) { Game.npcFollow('gqLamb', false); n.forceVis = false; } clear(); men(); S0('ewe', { x: E0[0], z: E0[1], f: fE + 2.2, graze: true, head: 0, speed: 0 }); walk(0); }, cam: C(-2.2, 2.9, 1.7), cam2: C(-1.9, 2.8, 1.6), look: C(4.2, 1.4, 0.7), fov: 0.84, dur: 3.6, min: 1.6, music: 'j_hope', each: t => { if (t > 1 && !b) { b = 1; sfx('sheep', { soft: 1, pitch: 1.5 }); } const u = es((t - 1.3) / 0.9); S0('ewe', { graze: t < 1.3, f: fE + 2.2 * (1 - u), speed: u > 0 && u < 1 ? 0.4 : 0 }); } },
    { fn: () => { b = 0; S0('ewe', { graze: false, f: fE, speed: 0 }); }, cam: C(2.7, -0.7, 0.7), cam2: C(2.4, -0.6, 0.6), look: C(4.1, 1.8, 0.38), look2: C(3.0, 1.7, 0.42), fov: 0.84, dur: 4.2, min: 1.8, each: t => walk((t + 0.2) / 4.9) },
    { fn: () => { walk(1); b = 0; }, cam: C(1.9, -1.35, 0.95), cam2: C(1.95, -1.05, 0.85), look: C(1.9, 1.55, 0.48), fov: 0.8, dur: 4.6, min: 2.2, each: t => { walk(1); S0('ewe', { nuz: es((t - 0.4) / 1.1) }); if (t > 1.9 && !b) { b = 1; sfx('sheep', { soft: 1 }); } } },
    { fn: () => { b = 0; }, cam: C(3.6, 0.4, 1.25), cam2: C(3.9, 0.5, 1.25), look: C(7.9, 1.55, 1.3), fov: 0.72, dur: 3.2, min: 1.5 },
    { fn: () => { const p0 = P(); p0.cpose = null; }, cam: C(10.4, -0.3, 2.0), cam2: C(10.6, -0.4, 2.05), look: C(2.6, 1.3, 0.5), fov: 0.84, dur: 2.8, min: 1, home: true }
  ], () => { FX.lamb = FX.ewe = null; const p0 = P(); p0.cpose = null; p0.emote = null; if (r) { r.act = null; } if (n) { n.forceVis = undefined; Game.npcTo('gqLamb', Z[0], Z[1], fL, false); n.wander = { r: 1.1, cx: Z[0] + 0.6, cz: Z[1], tx: null, wait: 4 }; } done(); }); }
/* 교훈 · 모래바람: 무른 애굽 말뚝은 굴러가고, 공들여 깎은 말뚝은 버텨요 */
const PEGS = [[3.6, 3.7], [1.5, 4.2], [-1.5, 4.2], [-3.6, 3.7]];
const tentRy = () => { const b = (S().bld || []).find(q => q.pre && q.name === '레위의 장막'); return b ? b.ry || 0 : 1.1; };
const tl = (lx, lz) => { const t = TENT.levi(), a = tentRy(); return [t[0] + lx * Math.cos(a) + lz * Math.sin(a), t[1] - lx * Math.sin(a) + lz * Math.cos(a)]; };
function gust(a, b, h) { if (!G.FX) return; for (let i = 0; i < 3; i++) { const q = tl(a + Math.random() * 3, b + Math.random() * 3); G.FX.burst(q[0], hAt(q[0], q[1]) + Math.random() * (h || 1.6), q[1], 1, { c: [0.84, 0.74, 0.54], sp: 2.6, up: 0.2, size: 0.34, a: 0.26, life: 1.1, drag: 0.5 }); } }
function pegFilm(done) { const C = (x, z, h) => { const q = tl(x, z); return up(q[0], q[1], h); }, a = tentRy(), n = Game.npc('levi'), fA = (q, w) => Math.atan2(w[0] - q[0], w[1] - q[1]); let g = 0, hit = 0;
  const wind = (x, z, h) => t => { if (t > g) { g = t + 0.07; gust(x, z, h); } }, PL = tl(2.15, 3.35), PJ = tl(-0.5, 5.5);
  film([
    { hour: 15, fn: () => { g = 0; FX.wind = 1; FX.roll = null; if (n) { Game.npcFollow('levi', false); Game.npcTo('levi', PL[0], PL[1], 0, false); pose(n, 'gqRope', fA(PL, tl(1.45, 3.1))); } hero(PJ[0], PJ[1], fA(PJ, tl(0, 1.9)), 'gqArm'); }, cam: C(-1.6, 11.2, 2.0), cam2: C(-1.2, 10.6, 1.85), look: C(0.85, 3.0, 1.2), fov: 0.95, dur: 4.2, min: 1.8, sfx: 'wind', each: wind(-4, 2, 2.2) },
    { fn: () => { g = 0; }, cam: C(2.5, 5.9, 0.42), cam2: C(2.35, 5.6, 0.36), look: C(1.5, 4.1, 0.16), fov: 0.6, dur: 3.4, min: 1.5, each: wind(0, 3, 0.5) },
    { fn: () => { g = 0; hit = 0; }, cam: C(-1.0, 7.9, 1.15), cam2: C(-0.95, 7.6, 1.05), look: C(-0.95, 5.8, 0.1), fov: 0.72, dur: 3.8, min: 1.8, each: t => { wind(-3, 4, 0.6)(t); const k = es((t - 0.3) / 2.1); FX.roll = { q: tl(-2.3 + 1.55 * k, 6.15 - 0.2 * k), r: k * 15, a }; if (k >= 1 && !hit) { hit = 1; sfx('thud', { vol: 0.25, pitch: 1.8 }); } } },
    { fn: () => { FX.wind = 0; if (n) pose(n, 'standTall', fA(PL, PJ)); hero(PJ[0], PJ[1], fA(PJ, PL), 'standTall'); }, cam: C(-1.2, 10.4, 1.8), look: C(0.85, 3.2, 1.15), fov: 0.95, dur: 3.6, min: 1.6, t: '무른 말뚝은 바람에 굴러갔고, 깎아 박은 말뚝은 꿈쩍도 하지 않았어요.' }
  ], () => { FX.wind = 0; FX.roll = null; const p = P(); p.cpose = null; p.emote = null; if (n) n.act = null; done(); }); }
/* 웃김 · 마지막 무화과: 다 떨어졌다 싶을 때 하나가 머리에 톡. 옆으로 비켜서자 또 톡 */
function figFilm(done) { const a0 = [FIG[0] + 0.55, FIG[1] + 1.15], a1 = [FIG[0] - 0.55, FIG[1] + 1.25], C = (x, z, h) => up(FIG[0] + x, FIG[1] + z, h), n = Game.npc('simeon'); let hit = 0;
  const drop = (q, t, t0) => { const y0 = 2.35, top = 1.86, d = t - t0; if (d < 0) { FX.figs = [{ q, y: y0 }]; return; } const y = y0 - 4.9 * d * d; if (y > top) { FX.figs = [{ q, y }]; return; } if (!hit) { hit = 1; P().cpose = { k: 'gqBonk', t: 0, dur: 90, hold: true }; sfx('thud', { vol: 0.35, pitch: 2 }); } const e = d - 0.316; const x = q[0] + Math.min(0.5, e * 0.9), h = Math.max(0.05, top + 1.4 * e - 4.9 * e * e); FX.figs = [{ q: [x, q[1] + Math.min(0.45, e * 0.8)], y: h }]; };
  const wide = { cam: C(-0.1, 6.0, 1.5), look: C(-0.25, 0.9, 1.25), fov: 0.92 };
  film([
    Object.assign({ fn: () => { hit = 0; if (n) { const q = [FIG[0] - 1.45, FIG[1] + 0.45]; Game.npcTo('simeon', q[0], q[1], 0, false); pose(n, null, Math.atan2(a0[0] - q[0], a0[1] - q[1])); } hero(a0[0], a0[1], 0.1, 'gqBask'); }, dur: 4.4, min: 2, each: t => drop(a0, t, 1.5) }, wide),
    { cam: C(0.9, 2.75, 1.55), cam2: C(0.85, 2.6, 1.55), look: C(0.55, 1.15, 1.6), fov: 0.6, dur: 2.2, min: 1, fn: () => { const c = P().cpose; if (c) c.t = 1.1; } },
    Object.assign({ fn: () => { hit = 0; hero(a1[0], a1[1], 0.1, 'gqBask'); }, dur: 4.6, min: 2.2, each: t => drop(a1, t, 1.7) }, wide)
  ], () => { FX.figs = null; const p = P(); p.cpose = null; p.emote = null; if (n) n.act = null; done(); }); }
/* 감동 · 셋째 밤: 이야기를 마친 아버지가 불가에서 졸다가 아들 어깨에 머리를 기대요. 요셉은 깨우지 않고 날이 샐 때까지 그대로 앉아 있어요 */
function storyFilm(done) { const p = FIRE(), A = [p[0] - 0.25, p[1] + 1.45], B0 = [p[0] + 0.25, p[1] + 1.45], C = (x, z, h) => up(p[0] + x, p[1] + z, h); let n = null;
  const set = (ja, jo) => { n = Game.npc('jacob'); if (n) { Game.npcFollow('jacob', false); if (Math.hypot(n.x - A[0], n.z - A[1]) > 0.03) Game.npcTo('jacob', A[0], A[1], Math.PI, false); pose(n, ja, Math.PI); } hero(B0[0], B0[1], Math.PI, jo); }, clear = () => { let i = 0; for (const id in Game.ENT.npcs) { const m = Game.ENT.npcs[id]; if (id !== 'jacob' && m.vis && !m.d.animal && Math.hypot(m.x - p[0], m.z - p[1]) < 5) { m.walk = null; Game.npcTo(id, p[0] - 7 - i * 1.1, p[1] - 6, 0.6, false); i++; } } };
  const back = { cam: C(0.9, 4.6, 1.5), look: C(0, 0.9, 0.72), fov: 0.84 };
  film([
    Object.assign({ fn: () => { clear(); set('gsStill', 'gsStill'); }, cam2: C(0.8, 4.3, 1.42), dur: 3.4, min: 1.6, music: 'j_hope' }, back),
    { fn: () => set('gsNod', 'gsStill'), cam: C(1.1, -1.35, 1.05), cam2: C(1.0, -1.15, 1.02), look: C(0, 1.45, 0.62), fov: 0.7, dur: 5.4, min: 2.6 },
    { fn: () => set('gsLean', 'gsHand'), cam: C(-0.9, -0.75, 0.9), cam2: C(-0.8, -0.6, 0.88), look: C(0.02, 1.45, 0.66), fov: 0.6, dur: 5.0, min: 2.4 },
    Object.assign({ hour: 5.6, fn: () => set('gsLean', 'gsStill'), cam2: C(1.0, 5.0, 1.62), dur: 5.2, min: 2.4 }, back)
  ], () => { const q = P(); q.cpose = null; q.emote = null; if (n) n.act = null; done(); }); }
/* 웃김 + 따뜻함 · 겉옷 한 벌: 요셉이 동생에게 덮어 준 겉옷이, 깜빡 졸고 나니 요셉 어깨에 와 있어요 */
function starFilm(b, done) { const X = b.x, Z = b.z, J0 = [X + 0.85, Z + 0.1], f0 = Math.PI, C = (x, z, h) => up(X + x, Z + z, h); let k = 0;
  const ben = (q, act) => { if (Math.hypot(b.x - q[0], b.z - q[1]) > 0.03) Game.npcTo('benjamin2', q[0], q[1], f0, false); pose(b, act, f0); }, BS = [X - 0.12, Z + 0.1];
  const two = { cam: C(1.9, -3.5, 1.0), look: C(0.35, 0.1, 0.55), fov: 0.78 };
  film([
    { fn: () => { k = 0; FX.cloak = null; FX.peb = 0; pose(b, 'lie', 0); hero(J0[0], J0[1], -1.5, 'kneelRest'); }, cam: C(2.6, 2.7, 1.5), cam2: C(2.35, 2.45, 1.4), look: C(0.2, 0, 0.4), fov: 0.8, dur: 3.6, min: 1.8, music: 'j_hope', each: t => { if (t > 1.1 && !k) { k = 1; FX.cloak = 'lie'; sfx('cloth', { vol: 0.3 }); } } },
    { fn: () => { k = 0; hero(J0[0], J0[1], f0, 'gsStars'); FX.cloak = 'lie'; }, cam: C(-1.5, -3.6, 1.15), cam2: C(-1.3, -3.4, 1.1), look: C(0.45, -0.1, 0.6), fov: 0.8, dur: 4.6, min: 2, t: '별 하나에 조약돌 하나.', each: t => { FX.peb = Math.min(12, 1 + t * 3 | 0); if (FX.peb !== k) { k = FX.peb; if (k < 12) sfx('thud', { vol: 0.12, pitch: 2.4 }); } } },
    Object.assign({ fn: () => { FX.peb = 12; hero(J0[0], J0[1], f0, 'gsDoze'); FX.cloak = 'lie'; }, dur: 3.4, min: 1.6 }, two),
    Object.assign({ hour: 2.5, fn: () => { FX.peb = 12; hero(J0[0], J0[1], f0, 'gsDoze'); ben(BS, 'gsStars'); FX.cloak = 'hero'; }, dur: 5.6, min: 2.4 }, two)
  ], () => { FX.cloak = null; FX.peb = 0; const q = P(); q.cpose = null; q.emote = null; b.act = null; done(); }); }
/* 웃김 · 길양식 냄새를 맡은 염소: 아셀이 돌아보면 풀만 뜯고 있고, 걸으면 또 보자기를 물어요 */
let LANE = null; function packLane() { if (LANE) return LANE; const g0 = GOATS(); let best = null; for (let i = 0; i < 24; i++) for (const r of [7, 11, 16, 22]) { const a = i / 24 * 6.283, x = g0[0] + Math.sin(a) * r, z = g0[1] + Math.cos(a) * r; for (const da of [0, 0.5, -0.5, 1, -1]) { const d = [Math.sin(a + da), Math.cos(a + da)], R = [d[1], -d[0]]; let bad = 0; const h0 = hAt(x, z); for (let u = -4; u <= 13; u += 1) for (const v of [-2, -0.7, 0.7, 2.2, 3.6]) { const q = [x + d[0] * u + R[0] * v, z + d[1] * u + R[1] * v]; if (Game.solidAt(q[0], q[1], 0.5)) bad += Math.abs(v) < 1 ? 6 : 3; bad += Math.abs(hAt(q[0], q[1]) - h0) > 0.8 ? 0.5 : 0; } const c = bad + r * 0.15 - 0.5 * d[0]; if (!best || c < best.c) best = { c, a: [x, z], d }; } } return LANE = best; }
function packFilm(done) { const LN = packLane(), A = LN.a, D = LN.d, R = [D[1], -D[0]], at = (u, v) => [A[0] + D[0] * u + R[0] * v, A[1] + D[1] * u + R[1] * v], C = (u, v, h) => { const q = at(u, v); return up(q[0], q[1], h); }, f = Math.atan2(D[0], D[1]), n = Game.npc('asher'); let k = 0;
  const SP = 0.8, walk = (u0, t) => { const u = u0 + t * SP, q = at(u, 0); if (!n) return; n.x = q[0]; n.z = q[1]; n.face = n.homeFace = f; n.st.speed = SP; n.emote = null; }, goat = (u, v, o) => { const q = at(u, v), c = FX.goat, d = c ? Math.hypot(q[0] - c.x, q[1] - c.z) : 0; FX.goat = Object.assign(c || { phase: 0 }, { x: q[0], z: q[1], f, speed: 0, graze: false, tug: 0 }, o); if (d < 0.5) FX.goat.phase += d * 7; };
  const J = at(-2.6, 0.9), clear = () => { let i = 0; for (const id in Game.ENT.npcs) { const m = Game.ENT.npcs[id]; if (m === n || !m.vis || Math.hypot(m.x - at(4, 1)[0], m.z - at(4, 1)[1]) > 13) continue; const q = at(-9 - i * 0.9, -3 + (i % 3) * 1.6); m.walk = null; m.sit = false; Game.npcTo(id, q[0], q[1], f, false); if (m.wander) m.wander = Object.assign({}, m.wander, { tx: null, wait: 25 }); i++; } };
  film([
    { fn: () => { clear(); FX.goat = null; FX.pack = 'back'; if (n) { Game.npcFollow('asher', false); const q = at(0, 0); Game.npcTo('asher', q[0], q[1], f, false); pose(n, null, f); } hero(J[0], J[1], f, 'wave'); }, cam: C(5.2, -1.6, 1.5), cam2: C(5.6, -1.5, 1.45), look: C(0.2, 0.2, 0.95), fov: 0.85, dur: 3.8, min: 1.8, each: t => { walk(0, t); const e = es((t - 0.9) / 1.5); goat(ln(-1.2, t * SP - 1.02, e), ln(2.2, 0, e), { speed: 0.9, f: f - 1.0 * (1 - e) }); } },
    { fn: () => { k = 0; }, dur: 3.6, min: 1.8, cam: t => C(2.7 + t * SP, 2.9, 1.1), look: t => C(2.45 + t * SP, 0, 0.85), fov: 0.8, each: t => { walk(3, t); goat(3 + t * SP - 1.02, 0, { speed: 0.8, tug: 1 }); if (t > k * 0.9 + 0.5) { k++; sfx('cloth', { vol: 0.25 }); } } },
    { fn: () => { k = 0; if (n) { const q = at(6, 0); Game.npcTo('asher', q[0], q[1], f + 2.6, false); pose(n, null, f + 2.6); } FX.pack = 'bit'; }, cam: C(5.4, 4.0, 1.25), cam2: C(5.45, 3.8, 1.2), look: C(5.48, 0, 0.9), fov: 0.84, dur: 3.2, min: 1.6, each: t => goat(4.85, 0.2, { graze: true, f: f + 1.2 }) },
    { fn: () => { const q = at(3.4, -1.3); hero(q[0], q[1], f, 'wave'); if (n) pose(n, null, f); }, cam: C(0.4, 1.0, 1.6), cam2: C(0.8, 1.0, 1.55), look: C(7.4, -0.45, 0.95), fov: 0.8, fadeOut: 0.7, dur: 4.2, min: 1.8, each: t => { walk(6.4, t); goat(6.4 + t * SP - 1.02, 0, { speed: 0.8, tug: 1 }); } }
  ], () => { FX.goat = null; FX.pack = null; const q = P(); q.cpose = null; q.emote = null; if (n) n.st.speed = 0; done(); }); }
/* the cloak, the bundle and the goat of these films; what stays: a lit lamp by Jacob's tent, the row of pebbles on the dune, the cloth with a bite out of it on the goats' wall */
/* (what stays in the world is solid: nobody walks through the posts or the lamp stone) */
let SOLW = null, SOL = {}; const solid = (k, x, z, r, h) => { const W = Game.W(); if (!W) return; if (SOLW !== W) { SOLW = W; SOL = {}; } if (SOL[k]) return; SOL[k] = 1; const y = hAt(x, z); W.addCol({ x, z, r, y0: y - 1, y1: y + h, cam: false }); };
const CLOTH = (g, bit) => { for (let i = 0; i < 6; i++) for (let j = 0; j < 5; j++) { if (bit && i >= 4 && j === 0 || bit && i === 5 && j === 1) continue; g.box(0.105, 0.11, 0.014, { at: [-0.25 + i * 0.1, 0.5 - j * 0.105 - 0.05, 0.02 * Math.sin(i * 1.3) + 0.006 * j], c: (i === 0 || i === 5) ? 0xb0563a : 0xe6d6b0, j: 0 }); } };
function extras(list, s, act0, dn, P0) { if (act0.d_pack) Game.animalMesh('goat', 'plain'); /* (asked for early: the coat is painted in the background) */  const C0 = G.Cine && G.Cine.on, H = G.HBI, bone = (r, b) => r && r.world && r.world[H[b]];
  if (FX.cloak && C0) { const b = Game.npc('benjamin2'), who = FX.cloak === 'hero' ? P0 : b; if (who && who.rig) { const c = bone(who.rig, 'chest'), p = bone(who.rig, 'pelvis'), h = bone(who.rig, 'head'); if (c && p && h) { if (FX.cloak === 'lie') { const a = Math.atan2(p[12] - h[12], p[14] - h[14]), x = p[12] + Math.sin(a) * 0.1, z = p[14] + Math.cos(a) * 0.1; list.push({ mesh: mk('gqCloakL', g => { g.sph(0.5, 14, 7, { at: [0, 0, 0], s: [0.78, 0.52, 1.45], c: 0xa8622e, j: 0.03 }); g.sph(0.5, 14, 5, { at: [0, -0.06, 0.0], s: [0.86, 0.34, 1.55], c: 0xd8b070, j: 0.02 }); }), m: mat('gqCloak', x, hAt(x, z), z, a), outline: true }); }
      else list.push({ mesh: mk('gqCloakS', g => { const R = [[0.12, 0.12], [0.07, 0.26], [-0.05, 0.33], [-0.22, 0.34], [-0.42, 0.36], [-0.6, 0.4]]; for (let j = 0; j < 5; j++) for (let i = 0; i < 12; i++) { const a = 0.74 + i * 0.4, q = (k, b) => { const r = R[k][1] * (1 + 0.05 * Math.sin(b * 7 + k)); return [Math.sin(b) * r * 1.05, R[k][0], Math.cos(b) * r * 0.78 - 0.03]; }, p0 = q(j, a), p1 = q(j, a + 0.4), p2 = q(j + 1, a + 0.4), p3 = q(j + 1, a), cx = [0, 1, 2].map(n => (p0[n] + p1[n] + p2[n] + p3[n]) / 4), w = Math.hypot(p2[0] - p3[0], p2[2] - p3[2]), h = Math.hypot(p3[1] - p0[1], Math.hypot(p3[0] - p0[0], p3[2] - p0[2])), am = a + 0.2, out = (R[j + 1][1] - R[j][1]); g.box(w * 1.06, h * 1.12, 0.03, { at: cx, ry: am, rx: -Math.atan2(out, R[j][0] - R[j + 1][0]), c: j === 4 ? 0xd8b070 : 0xa8622e, j: 0 }); } }), m: mat('gqCloak', c[12], c[13] + 0.1, c[14], P0.face), outline: true }); } } }
  const row = (act0.g_benj && C0 ? FX.peb : 0) || (dn.g_benj !== undefined || (F('benj').carry || (F('benj').s | 0) >= 5) ? 12 : 0), bq = F('benj').peb; if (row && bq) for (let i = 0; i < row; i++) { const x = bq[0] + 0.45 + 0.34 * (i - 5.5) * 0.62, z = bq[1] - 0.75 - 0.22 * Math.sin(i / 11 * Math.PI); list.push({ mesh: mk('gqPeb' + i % 3, g => g.sph(0.055, 7, 5, { s: [1.1, 0.7, 1], c: [0xe8dcc8, 0xc8b8a0, 0xb0a090][i % 3] })), m: mat('gqPeb' + i, x, hAt(x, z) + 0.03, z, i * 1.9), outline: true }); }
  if (FX.pack && C0) { const a = Game.npc('asher'), c = a && bone(a.rig, 'chest'); if (c) { const w = FX.goat && FX.goat.tug ? 0.05 * Math.sin(performance.now() / 90) : 0, x = c[12] - Math.sin(a.face) * 0.25, z = c[14] - Math.cos(a.face) * 0.25, y = c[13] - 0.34; list.push({ mesh: mk('gqPack', g => { g.sph(0.19, 10, 7, { s: [1.05, 0.95, 0.85], c: 0xe6d6b0, j: 0.02 }); g.sph(0.06, 6, 5, { at: [0, 0.19, 0], c: 0xb0563a }); for (const k of [-1, 1]) g.cyl(0.055, 0.015, 0.13, 6, { at: [0.07 * k, 0.24, 0], rz: -0.9 * k, c: 0xe6d6b0 }); for (const k of [-1, 1]) { g.cyl(0.014, 0.014, 0.42, 5, { at: [0.1 * k, 0.32, 0.1], rx: 0.45, rz: -0.25 * k, c: 0x8a5a34 }); } }), m: G.m4trs(MX.gqPack || (MX.gqPack = G.m4()), x - Math.sin(a.face) * Math.abs(w), y, z - Math.cos(a.face) * Math.abs(w), a.face, w * 3, w * 2, 1, 1, 1), outline: true }); } }
  if (dn.d_pack !== undefined || act0.d_pack && (F('pack').s | 0) >= 3) { const q = GOATS(), x = q[0] - 3, z = q[1] + 4.6; for (const k of [-1, 1]) solid('cloth' + k, x + 0.42 * k * Math.cos(0.15), z - 0.42 * k * Math.sin(0.15), 0.1, 1.5); list.push({ mesh: mk('gqClothBit', g => { g.cyl(0.045, 0.055, 1.5, 7, { at: [-0.42, 0.75, 0], c: 0x7a5a3a }); g.cyl(0.045, 0.055, 1.5, 7, { at: [0.42, 0.75, 0], c: 0x7a5a3a }); g.cyl(0.02, 0.02, 1.0, 5, { at: [0, 1.38, 0], rz: Math.PI / 2, c: 0x8a6a44 }); const g2 = { box: (w, h, d, o) => g.box(w, h, d, Object.assign({}, o, { at: [o.at[0], o.at[1] + 0.87, o.at[2]] })) }; CLOTH(g2, 1); }), m: mat('gqClothBit', x, hAt(x, z), z, 0.15), outline: true }); }
  if (dn.g_story !== undefined || act0.g_story && (F('story').s | 0) >= 3) { const q = TENT.jacob(), x = q[0] + 0.3, z = q[1] + 2.9, y = hAt(x, z); solid('lamp', x, z, 0.24, 0.5); /* (on a flat stone by his seat; it burns from dusk) */ list.push({ mesh: mk('gqLampS', g => { g.cyl(0.21, 0.26, 0.46, 9, { at: [0, -0.23, 0], c: 0xb0a088, flat: true }); g.sph(0.13, 12, 7, { at: [0, 0.07, 0], s: [1.15, 0.5, 1], c: 0xb0683c }); g.cyl(0.075, 0.06, 0.02, 10, { at: [0, 0.13, 0], c: 0x7a4428 }); g.cyl(0.022, 0.045, 0.13, 7, { at: [0.17, 0.09, 0], rz: -1.05, c: 0xb0683c }); }), m: mat('gqLampS', x, y + 0.46, z, -0.5), outline: true }); if (night()) { const t = performance.now() / 1000, k = 1 + 0.12 * Math.sin(t * 11) + 0.08 * Math.sin(t * 17.3); list.push({ mesh: mk('gqFlame', g => { g.sph(0.035, 8, 7, { at: [0, 0.05, 0], s: [0.85, 1.9, 0.85], c: 0xffc860 }); }), m: mat('gqFlame', x + Math.cos(0.5) * 0.23, y + 0.58, z + Math.sin(0.5) * 0.23, t, k, 1.1 + 0.25 * (k - 1), k), emis: [1, 0.62, 0.2], outline: false }); } } }
/* the ewe and the lamb of the film, and the ewe that stays by her lamb afterwards */
{ const sk0 = EP.skinned; EP.skinned = function (list, s, g0, t) { if (sk0) sk0.apply(this, arguments); if (!s || Game.mode !== 'play' || !after(s)) return; try { const p = PEN(), tt = typeof t === 'number' ? t : performance.now() / 1000; if (Math.hypot(Game.CAM.x - p[0], Game.CAM.z - p[1]) > 60 && !(G.Cine && G.Cine.on)) return;
    const f = s.flags.gq && s.flags.gq.lamb, stay = s.side && ((s.side.done && s.side.done.g_lamb !== undefined) || (s.side.act && s.side.act.g_lamb && f && (f.s | 0) >= 5)), act0 = s.side && s.side.act && s.side.act.g_lamb; let ewe = FX.ewe;
    if (!ewe && (stay || act0)) { const q = EWE(); ewe = FX.eweStay || (FX.eweStay = { phase: 0 }); Object.assign(ewe, { x: q[0], z: q[1], f: stay ? 1.3 : Math.sin(tt * 0.3) * 1.2, graze: stay && Math.sin(tt * 0.21) > -0.3, speed: 0, nuz: 0 }); }
    for (const [c, sc, k0] of [[ewe, 0.96, 'E'], [FX.lamb, 0.6, 'L'], [FX.goat, 0.92, 'G']]) { if (!c) continue; const r = FX['r' + k0] || (FX['r' + k0] = { rig: new G.Rig(k0 === 'G' ? G.AB.goat : G.AB.sheep), mesh: k0 === 'G' ? Game.animalMesh('goat', 'plain') : Game.animalMesh('sheep', 'plain'), M: G.m4(), ast: { graze: false, legH: 0.3, seed: k0 === 'E' ? 5.1 : 2.7, headYaw: 0 } });
      r.ast.speed = c.speed || 0; r.ast.phase = c.phase || 0; r.ast.graze = !!c.graze; G.animAnimal(r.rig, r.ast, tt); if (c.nuz && r.rig.rot) { r.rig.rot[3] += 0.62 * c.nuz + 0.05 * c.nuz * Math.sin(tt * 3); } if (c.tug && r.rig.rot) { r.rig.rot[3] += 0.1 + 0.16 * Math.sin(tt * 8); r.rig.rot[5] += 0.12 * Math.sin(tt * 5.3); }
      const hop = c.limp ? Math.abs(Math.sin(tt * 4.2)) : 0; r.rig.update(G.m4trs(r.M, c.x, hAt(c.x, c.z) + 0.02 * hop, c.z, c.f, 0.07 * hop, 0.05 * hop, sc, sc, sc)); const k = r.sk || (r.sk = { mesh: r.mesh, bones: r.rig.bones, outline: true, bs: [0, 0, 0, 1.2] }); k.bs[0] = c.x; k.bs[1] = hAt(c.x, c.z) + 0.5; k.bs[2] = c.z; list.push(k); }
  } catch (e) { console.error('goshen sheep', e); } }; }

// ------------------------------------------------------------------ ① 르우벤의 길 잃은 어린양
QS.g_lamb = { giver: 'reuben', title: '르우벤의 길 잃은 어린양', when: after,
  offer: ['아우야, 어미양이 아침부터 울기만 한다. 새끼 하나가 안 보여.', '…예전 같으면 내가 너를 찾으러 갔어야 했는데. 같이 가 주겠느냐? 우리부터 보자.'],
  start() { F('lamb').s = 0; },
  obj: stageObj('lamb', [['양 우리 살피기', 1], ['발자국 따라 광야로 (르우벤과 함께)', 2], ['다친 어린양에게 부목 대기', 3], ['바위 그늘에서 하룻밤', 4], ['울타리 구멍 막기', 5]]),
  loc: () => { const s = F('lamb').s | 0; if (s === 0 || s === 4) return { x: PEN()[0] + 7.6, z: PEN()[1] }; if (s === 5) return 'npc:reuben'; if (s === 1) { const i = Math.min(TRACK.length - 1, F('lamb').k | 0); return { x: TRACK[i][0], z: TRACK[i][1] }; } if (s === 2 || s === 3) return { x: ROCK[0] - 1.6, z: ROCK[1] + 1 }; return null; }, /* (the pen is 12.6 × 9.6: stand outside it, on the camp side) */
  prog: () => ['우리부터 보자. 울타리 어디가 터졌을 거다.', '발자국을 놓치지 마라. 집중해서 보면 작은 발굽 자국이 보일 게다.', '저기다! 바위틈에… 다리를 다쳤구나.', '해가 졌다. 이 녀석을 안고 밤길을 갈 순 없지. 여기서 불을 피우자.', '우리로 돌아가자. 그 구멍부터 막아야지.', '…고맙다, 아우야.'][Math.min(5, F('lamb').s | 0)],
  done: [L('reuben', '(어미양에게 새끼를 안겨 주며) 봐라, 어미가 금세 알아보는구나.', 'happy'), L('reuben', '…그날 도단에서 나는 너를 찾으러 다시 갔는데, 너는 없었다. 오늘은 찾았구나. 잃은 하나를 찾아 돌아오는 게 이렇게 기쁜 일이었구나.', 'tender'), T('르우벤의 어린양은 고센 양 우리에 남았어요. 이제는 어미 곁을 떠나지 않아요.')],
  finish() { walkWith('reuben', false); goHome('reuben'); const l = Game.npc('gqLamb'); if (l) { Game.npcFollow('gqLamb', false); const p = PEN(); l.name = '르우벤의 어린양'; const q = EWE(); Game.npcTo('gqLamb', q[0] + 0.85, q[1] + 0.22, -1.7, false); l.wander = { r: 1.1, cx: q[0] + 1.4, cz: q[1] + 0.2, tx: null, wait: 3 }; } },
  reward: { silver: 8, items: { wool: 2, milk: 1 }, heart: 1 } };
function lambPen() { const p = PEN(), h = hAt(p[0], p[1]); walkWith('reuben', true); cine([{ hour: 9, cam: [p[0] + 6, h + 2.4, p[1] + 6], look: [p[0], h + 0.6, p[1]], dur: 6, t: '어미양 한 마리가 울타리 모퉁이에서 자꾸 울어요. 담 모퉁이가 무너져 틈이 벌어져 있어요.' }],
  () => say([L('reuben', '여기로 빠져나갔구나. 발자국이 남쪽 광야로 나 있다. 같이 따라가자.', 'calm'), T('발자국이 이어져요. 「집중」을 켜면 더 잘 보여요. 르우벤이 함께 걸어요.')], () => { F('lamb').s = 1; F('lamb').k = 0; G.UI.quest(); })); }
function lambSplint() { mg('balance', { title: '부목 대기', hint: '어린양 다리를 곧게 잡고, 막대와 천을 고르게 감아요. 한쪽으로 기울면 다리가 틀어져요.', dur: 9 }, () => { const f = F('lamb'); f.s = 3; sfx('sheep', { soft: 1 }); G.UI.quest();
  say([L('reuben', '목자 손이구나. 아버지가 너한테만 그런 걸 가르치셨지. …그땐 그게 그렇게 샘이 났다.', 'tender'), T('해가 졌어요. 바위 그늘에서 불을 피우고 밤을 지내요.')]); }); }
function lambNight() { const r = ROCK, h = hAt(r[0], r[1]); cine([{ hour: 20.6, fn: () => { Game.teleport(r[0] - 1.6, r[1] + 1.2, 1.2); const n = Game.npc('reuben'); if (n) { Game.npcFollow('reuben', false); Game.npcTo('reuben', r[0] - 3.2, r[1] + 0.2, 1.4, false); n.sit = true; } Game.FX && Game.FX.burst(r[0] - 2.4, h + 0.3, r[1] + 1.4, 30, { c: [1, 0.6, 0.2], sp: 0.6, up: 1.6, size: 0.08, life: 1 }); sfx('fire', { vol: 0.5 }); },
  cam: [r[0] - 6, h + 1.8, r[1] + 5], look: [r[0] - 2, h + 0.8, r[1] + 0.6], dur: 8, t: '바위 그늘에 불을 피웠어요. 요셉은 어린양을 품에 안고, 르우벤은 불 건너편에서 밤새 불을 지켰어요.' }],
  () => sleepHere('fire', '불이 사위어 가고, 품속의 어린양이 따뜻했어요. 요셉은 별을 보다 잠이 들었어요.', () => { const f = F('lamb'); f.s = 4; const n = Game.npc('reuben'); if (n) n.sit = false; walkWith('reuben', true); const l = spawn('gqLamb', { name: '다친 어린양', animal: 'sheep', scale: 0.6, x: r[0] - 1, z: r[1] + 2, face: 0 }); l.noTalk = true; Game.npcFollow('gqLamb', true); G.UI.quest(); toast('어린양이 절뚝이며 따라와요 · 우리로 돌아가요'); })); }
function lambFence() { mg('wrestle', { title: '울타리 구멍 막기', hint: '무너진 담 틈에 가시나무 가지를 엮어 메워요. 르우벤이 말뚝을 잡아 줘요.', need: 6, dur: 14, btn: '엮기', unit: '번' }, () => { F('lamb').s = 5; sfx('rustle'); const p = PEN(), r = Game.npc('reuben'), l = Game.npc('gqLamb'); walkWith('reuben', false); if (r) { Game.npcTo('reuben', p[0] + 8.6, p[1] + 1.2, -Math.PI / 2, false); r.walk = null; r.wander = null; } if (l) Game.npcFollow('gqLamb', false); lambFilm(() => { if (r) { Game.npcTo('reuben', p[0] + 8.6, p[1] + 1.2, -Math.PI / 2, false); r.walk = r.wander = null; } G.UI.quest(); toast('어린양이 어미 곁에 있어요 · 르우벤에게 말해요'); }); }); } /* (he stops following, so he can be talked to) */

// ------------------------------------------------------------------ ② 레위의 장막 말뚝
QS.g_tent = { giver: 'levi', title: '레위의 장막 말뚝', when: after,
  offer: ['간밤 모래바람에 장막이 통째로 주저앉았다. 애굽 말뚝은 무른 나무라 모래에서 버티질 못해.', '아카시아 숲에 가서 단단한 나무로 새 말뚝을 깎자. 같이 가겠느냐?'],
  start() { F('tent').s = 0; walkWith('levi', true); },
  obj: stageObj('tent', [['아카시아 숲에서 말뚝 나무 고르기', 1], ['손도끼로 말뚝 깎기', 2], ['레위와 말뚝 박기', 3], ['이튿날 모래바람에 버티는지 보기', 4]]),
  loc: () => { const s = F('tent').s | 0; if (s === 0 || s === 1) { const a = acacia(); return { x: a[0], z: a[1] }; } if (s === 2) { const t = TENT.levi(); return { x: t[0] + 2.4, z: t[1] + 2 }; } if (s === 3) { const t = TENT.levi(); return { x: t[0] + 2.4, z: t[1] + 2 }; } return null; },
  prog: () => ['동쪽 아카시아 숲이다. 마르고 곧은 걸로 골라라.', '이제 깎자. 끝은 뾰족하게, 머리는 뭉툭하게.', '내가 줄을 잡으마. 네가 박아라.', '모래바람이 다시 불 때 보자. 내일이면 알겠지.', '버텼다!'][Math.min(4, F('tent').s | 0)],
  done: [L('levi', '(말뚝을 쓰다듬으며) 이 손이 예전엔 세겜에서 칼을 들었었다. 아버지가 우리 이름을 들으면 지금도 한숨을 쉬시지.', 'sad'), T('요셉은 말없이 망치를 받아, 장막 줄 하나를 더 단단히 맸어요.'), L('levi', '…집을 세우는 손이라. 그래, 그런 손으로 살아 보마. 고맙다, 아우야.', 'tender')],
  finish() { goHome('levi'); }, reward: { silver: 6, items: { cheese: 1 }, heart: 1 } };
function tentPick() { say([{ n: '레위', t: '어떤 나무로 말뚝을 깎을까?', choices: [{ t: '마르고 곧은 아카시아 가지', then: () => setTimeout(() => { act('gather'); sfx('rustle'); F('tent').s = 1; G.UI.quest(); say([L('levi', '그거다. 아카시아는 마르면 쇠처럼 단단해지지.', 'happy')]); }, 30) },
  { t: '푸른 생가지', ok: false, fb: '생가지는 마르면서 줄어들어 모래에서 쑥 빠져요.' }, { t: '속이 빈 썩은 가지', ok: false, fb: '썩은 가지는 망치 한 번에 부서져요.' }] }], null); }
function tentCarve() { mg('rhythm', { title: '손도끼로 말뚝 깎기', hint: '도끼날이 줄에 닿을 때 내리쳐요. 끝은 뾰족하게, 머리는 뭉툭하게.', need: 5 }, () => { F('tent').s = 2; sfx('thud'); G.UI.quest(); toast('말뚝 넷을 깎았어요 · 레위의 장막으로'); }); }
function tentDrive() { const t = TENT.levi(), lv = Game.npc('levi'); walkWith('levi', false); if (lv) { Game.npcTo('levi', t[0] + 1.2, t[1] + 2.8, 0.6, false); lv.walk = null; lv.wander = null; } mg('count', { title: '말뚝 박기', hint: '레위가 줄을 팽팽히 잡는 동안, 망치로 말뚝 머리를 내리쳐요.', need: 5, btn: '탕!', unit: '번', onPress: () => sfx('thud', { pitch: 1.2, vol: 0.5 }) }, () => { const f = F('tent'); f.s = 3; f.day = S().day; G.UI.quest(); say([L('levi', '이제 기다려 보자. 내일 바람이 불면 알게 된다.', 'calm'), T('하루가 지나야 해요. 그동안 다른 일을 해도 돼요.')]); }); }
function tentStorm() { pegFilm(() => { F('tent').s = 4; G.UI.quest(); toast('장막이 버텼어요 · 레위에게 말해요'); }); }

// ------------------------------------------------------------------ ③ 유다네 아이들의 빵
QS.g_bread = { giver: 'judah', title: '유다네 아이들의 빵', when: after,
  offer: ['우리 집 손주 녀석들이 애굽 빵 타령이다. 장터 빵 말고, 삼촌이 같이 구워 주면 얼마나 좋아하겠느냐.', '나는 오늘 들에 나가 밤에나 온다. 녀석들을 부탁한다.'],
  start() { F('bread').s = 0; spawnKids(); },
  obj: stageObj('bread', [['유다네 손주들 만나기', 1], ['돌과 진흙으로 작은 화덕 쌓기', 2], ['아이들과 반죽 치대기', 3], ['반죽이 부풀기를 기다리기 (반나절)', 4], ['달군 돌판에 굽기', 5]]).concat([{ t: '밤에 돌아온 유다에게 빵 건네기', ok: () => (F('bread').s | 0) >= 5 && night() }]),
  loc: () => { const s = F('bread').s | 0, t = TENT.judah(); if (s === 5) return 'npc:judah'; return { x: t[0] + 3, z: t[1] + 3 }; },
  prog: () => (F('bread').s | 0) >= 5 ? '애들이 벌써 자랑을 하던데? 하나 남겨 뒀다고.' : '녀석들이 장막 앞에서 기다린다.',
  done: [L('judah', '(빵을 받아 들고) …남겨 둔 거라고? 이 녀석들이?', 'awe'), L('judah', '흉년에 이 아이들이 굶을까 밤마다 잠을 못 잤다. 그런데 오늘은 삼촌이랑 화덕까지 쌓았다고 자랑이구나.', 'tender'), T('유다의 장막 앞에 작은 돌 화덕이 남았어요. 아이들은 그 뒤로도 그 화덕에서 빵을 구워요.')],
  finish() { kill('gqKid0'); kill('gqKid1'); S().flags.gqOven = 1; const j = Game.npc('judah'); if (j) j.forceVis = undefined; }, reward: { silver: 10, heart: 1 } };
const KIDS = [['헤스론', { look: { kid: true, skin: 0xc8946a, top: 0xb0784a, under: 0xd8c4a4, trim: 0x6a4a2a, hair: 0x2a1a10 } }], ['하물', { look: { kid: true, skin: 0xc08a5a, top: 0x8a9a5a, under: 0xd8c4a4, trim: 0x4a3a2a, hair: 0x241810 } }]];
function spawnKids() { const t = TENT.judah(); KIDS.forEach(([n, o], i) => { const k = spawn('gqKid' + i, Object.assign({ name: '유다의 손주', scale: 0.62, x: t[0] + 2.2 + i * 1.2, z: t[1] + 3.2, face: Math.PI, wander: 1.2 }, o)); if (k) k.noTalk = true; }); }
const bake = () => { const f = F('bread'); return f; };
function breadMeet() { say([{ n: '유다의 손주', t: '진짜 총리님이에요? 우리 보러 오신 거예요?', e: 'awe' }, { n: '유다의 손주', t: '우리 빵 구워요? 화덕은 어디 있어요?', e: 'happy' }, T('화덕부터 쌓아요. 장막 옆 돌무더기와 우물가 진흙이면 돼요.')], () => { bake().s = 1; G.UI.quest(); }); }
function breadOven() { mg('balance', { title: '돌 화덕 쌓기', hint: '납작한 돌을 둥글게 쌓고 틈에 진흙을 발라요. 한쪽으로 기울지 않게.', dur: 9 }, () => { bake().s = 2; sfx('thud'); G.UI.quest(); GG_bub('gqKid1', '화덕이다!'); }); }
function breadKnead() { mg('push', { title: '반죽 치대기', hint: '꾹 눌러 치대다가, 팔이 아프면 잠깐 쉬어요. 아이들이 밀가루를 날려요.', btn: '치대기' }, () => { const f = bake(); f.s = 3; f.t0 = (S().day | 0) * 24 + S().time; /* v18.84 counted across days (the clock goes 6 → 30 and starts again) */ G.UI.quest(); say([T('반죽을 젖은 천으로 덮었어요. 반나절쯤 부풀어야 해요. 그동안 다른 일을 해도 돼요.')]); }); }
function breadBake() { mg('rhythm', { title: '달군 돌판에 굽기', hint: '반죽을 돌판에 펴 얹었다가, 노릇해지면 뒤집어요.', need: 5 }, () => { const f = bake(); f.s = 5; sfx('eat'); G.UI.quest();
  loafFilm(() => toast('밤에 돌아온 유다에게 빵을 건네요')); }); }
function GG_bub(id, t) { if (G.Life && G.Life.bubble && Game.npc(id)) G.Life.bubble(id, t, 2.6); }

// ------------------------------------------------------------------ ④ 아버지와 저녁 이야기 (세 밤, 밤마다 다른 일)
const NIGHTS = [
  { job: '아버지와 땔감 줍고 모닥불 피우기', mg: ['wrestle', { title: '마른 가지 꺾기', hint: '아버지가 가리키는 마른 덤불을 꺾어 한 아름 모아요.', need: 5, dur: 14, btn: '꺾기', unit: '번' }], at: () => FIRE(),
    talk: [L('jacob', '이전에 가나안 땅 루스에서 전능한 하나님이 내게 나타나 복을 허락하여 내게 이르시되, 내가 너로 생육하게 하며 번성하게 하여 네게서 많은 백성이 나게 하고 내가 이 땅을 네 후손에게 주어 영원한 기업이 되게 하리라 하셨느니라.', 'tender', '창세기 48:3–4')] },
  { job: '아버지 지팡이 끝을 숫돌에 갈기', mg: ['rhythm', { title: '지팡이 손질', hint: '숫돌에 지팡이 끝을 대고, 줄에 닿을 때 밀어요.', need: 5 }], at: () => TENT.jacob(),
    talk: [L('jacob', '내가 이전에 내가 밧단에서 올 때에 라헬이 나를 따르는 노중 가나안 땅에서 죽었는데, … 내가 거기서 그를 에브랏 길에 장사하였느니라.', 'sad', '창세기 48:7')] },
  { job: '아버지 장막의 등잔에 기름 채우기', mg: ['balance', { title: '등잔에 기름 붓기', hint: '좁은 주둥이에 기름이 흘러넘치지 않게 천천히 기울여요.', dur: 8 }], at: () => TENT.jacob(),
    talk: [L('jacob', '내가 네 얼굴을 보리라고는 뜻하지 못하였더니 하나님이 내게 네 소생까지 보이셨도다.', 'tender', '창세기 48:11')] }];
QS.g_story = { giver: 'jacob', title: '아버지와 저녁 이야기', when: after,
  offer: ['요셉아, 해가 지면 이 늙은 아비와 앉아 있자꾸나. 오늘만이 아니라, 며칠 밤만.'],
  start() { const f = F('story'); f.s = 0; f.day = -1; },
  obj: NIGHTS.map((n, i) => ({ t: `${['첫째', '둘째', '셋째'][i]} 밤 · ${n.job}`, ok: () => (F('story').s | 0) > i })),
  loc: () => { const f = F('story'), n = NIGHTS[f.s | 0]; if (!n) return null; const p = n.at(); return { x: p[0] + 1.2, z: p[1] + 1.6 }; },
  prog: () => { const f = F('story'); if ((f.s | 0) >= 3) return '세 밤이 다 지났구나.'; if (f.day === S().day) return '오늘 밤은 다 이야기했다. 내일 밤에 또 오너라.'; return night() ? '왔구나. 앉자.' : '해가 지면 오너라.'; },
  done: [L('jacob', '내 조부 아브라함과 아버지 이삭의 섬기던 하나님, 나의 남으로부터 지금까지 나를 기르신 하나님,', 'tender', '창세기 48:15')],
  finish() { goHome('jacob'); }, reward: { insight: 1, items: { jacobGift: 1 } } };
function storyNight(i) { const n = NIGHTS[i]; mg(n.mg[0], n.mg[1], () => { const p = FIRE(), h = hAt(p[0], p[1]); if (i === 0) { sfx('fire', { vol: 0.6 }); }
  cine([{ hour: Math.max(19.5, hour()), fn: () => { Game.teleport(p[0] + 1.3, p[1] + 0.6, -1.6); const j = Game.npc('jacob'); if (j) { j.walk = null; j.wander = null; Game.npcTo('jacob', p[0] - 1.3, p[1] + 0.4, 1.6, false); j.sit = true; } P().cpose = { k: 'sitg', t: 0, dur: 30, hold: true }; },
    cam: [p[0], h + 1.5, p[1] + 3.6], look: [p[0], h + 0.9, p[1] + 0.4], dur: 6, t: ['불을 피웠어요. 야곱이 지팡이를 무릎에 눕히고 불 곁에 앉았어요.', '지팡이 끝이 매끈해졌어요. 야곱이 그 끝을 오래 쓰다듬었어요.', '등잔 심지가 밝아졌어요. 야곱이 등잔을 들고 불가로 나왔어요.'][i] }],
    () => say(n.talk, () => { const fin = () => { P().cpose = null; const j = Game.npc('jacob'); if (j) j.sit = false; const f = F('story'); f.s = i + 1; f.day = S().day; G.UI.quest(); if (f.s < 3) toast('내일 밤에 또 아버지께 가요'); }; if (i === 2) storyFilm(fin); else fin(); })); }); }

// ------------------------------------------------------------------ ⑤ 베냐민과 별 세기
QS.g_benj = { giver: 'benjamin2', title: '베냐민과 별 세기', when: after,
  offer: ['형! 어릴 때 형이 별 이야기 해 줬던 거 기억나? 오늘 밤 모래 언덕에서 같이 별 보자. 등불은 형이 들어!'],
  start() { F('benj').s = 0; },
  obj: stageObj('benj', [['밤에 베냐민의 장막 앞에서 등불 들기', 1], ['모래 언덕까지 함께 밤길 걷기', 2], ['하늘의 별 잇기 (✦ 별자리)', 3], ['베냐민과 이야기하기', 4], ['겉옷 덮어 주고, 별이 기울면 함께 장막으로', 5]]),
  loc: () => { const s = F('benj').s | 0, t = TENT.benjamin2(); if (s === 4 && !F('benj').carry) return 'npc:benjamin2'; /* v62 he lies asleep on the sand: first to him (the pointer already led to the tent) */ if (s === 0 || s === 4) return { x: t[0] + 1.6, z: t[1] + 2.2 }; if (s === 1 || s === 2 || s === 3) return { x: DUNE[0], z: DUNE[1] }; return null; },
  prog: () => night() ? '형, 등불 들었어?' : '밤에! 해 지면 와.',
  done: [L('benjamin2', '(졸린 눈으로) …형, 별이 정말 셀 수 없이 많더라. 아브라함 할아버지 약속 이야기, 이제 나도 내 아이들한테 해 줄 거야.', 'tender')],
  finish() { goHome('benjamin2'); }, reward: { heart: 1, items: { raisins: 2 } } };
function benjLamp() { const f = F('benj'); f.s = 1; walkWith('benjamin2', true); S().q.gbStars = ((S().flags.sev || {}).stars || {}).n || 0; G.UI.quest(); toast('등불을 들었어요 · 베냐민이 따라와요 · 모래 언덕으로'); }
function benjTalk() { say([L('benjamin2', '형… 형이 꾼 꿈 있잖아. 해와 달과 열한 별이 형한테 절하던 꿈.', 'awe'), L('benjamin2', '그 열한 별에 나도 있었어? 그때 나는 아기였잖아.', 'tender'), J('그래, 너도 있었지. 꿈은 하나님이 주신 것이고, 그 뜻도 하나님께 있단다. 나는 이제야 조금 알 것 같아.', 'tender'),
  L('benjamin2', '…형 옆에서 별 보니까 좋다. (하품)', 'happy'), T('베냐민이 모래 위에서 스르르 잠이 들었어요.')], () => { const f = F('benj'); f.s = 4; walkWith('benjamin2', false); const b = Game.npc('benjamin2'); if (b) { b.walk = null; b.act = 'lie'; } G.UI.quest(); }); }
function benjCarry() { const b = Game.npc('benjamin2'), h = b ? hAt(b.x, b.z) : 0; if (!b) return; /* (he is a grown man with sons of his own (46:21): no carrying — a cloak, a quiet wait, a walk home together) */
  F('benj').peb = [b.x, b.z]; starFilm(b,
    () => { P().cpose = null; b.act = null; F('benj').carry = 1; walkWith('benjamin2', true); say([L('benjamin2', '…형? 나 잠들었었어? 형 옷이네. 가자, 형.', 'tender')], () => toast('베냐민과 함께 장막으로 돌아가요')); }); }
function benjHome() { const b = Game.npc('benjamin2'), t = TENT.benjamin2(); F('benj').carry = 0; walkWith('benjamin2', false); if (b) { Game.npcTo('benjamin2', t[0] + 1.2, t[1] + 2.2, Math.PI, false); b.walk = null; b.wander = null; } F('benj').s = 5; G.UI.quest(); toast('장막에 닿았어요 · 베냐민에게 말을 걸어요'); }

// ------------------------------------------------------------------ ⑥ 시므온과 무화과
QS.d_figs = { giver: 'simeon', title: '시므온과 무화과', when: after,
  offer: ['요셉, 고센 무화과가 아주 탐스럽게 익었다. 내가 나무를 흔들 테니 너는 바구니로 받아라. 돌멩이는 피하고!'],
  start() { F('figs').s = 0; const n = Game.npc('simeon'); if (n) { n.wander = null; Game.npcWalk('simeon', FIG[0] - 1.4, FIG[1] + 0.6, () => { n.face = 1.2; }, 1.6); } },
  obj: stageObj('figs', [['무화과나무 흔들어 바구니로 받기', 1], ['돗자리에 무화과 널기', 2], ['이틀 볕에 말리기', 3], ['무화과 떡 누르기', 4]]),
  loc: () => { const s = F('figs').s | 0; if (s === 0) return { x: FIG[0] + 1.6, z: FIG[1] }; if (s <= 3) return { x: MAT[0], z: MAT[1] + 1.4 }; return null; },
  prog: () => (F('figs').s | 0) === 2 ? '이틀은 말려야 달아진다. 기다려라.' : '무화과나무는 장막촌 동쪽에 있다.',
  done: [L('simeon', '(무화과 떡을 쪼개 주며) …애굽 옥에 혼자 남았던 날들 말이다(창 42:24). 형제들이 돌아올지 안 올지 몰랐지.', 'sad'), L('simeon', '그때 옥에서 받던 떡이 이것보다 훨씬 거칠었는데… 그 떡을 누가 보내 줬는지 이제 안다.', 'tender'), T('시므온의 장막 앞 돗자리에는 그 뒤로도 늘 무화과가 말라 가요.')],
  finish() { goHome('simeon'); }, reward: { items: { fig: 4, figAlmond: 1 }, heart: 1, xp: 14 } };
/* v59f the fig tree had neither trunk nor crown for the world: he walked through it, and the lens of this scene stood inside the leaves */
let FIGW = null; function figCrown() { const W = Game.W(); if (!W || FIGW === W) return; FIGW = W; const y = hAt(FIG[0], FIG[1]); (W.canopies = W.canopies || []).push({ x: FIG[0], z: FIG[1], y0: y + 1.5, y1: y + 3.4, r: 1.7 }); W.addCol({ x: FIG[0], z: FIG[1], r: 0.22, y0: y - 1, y1: y + 2, cam: false }); }
function figsCatch() { figCrown(); const p = P(), f = Math.atan2(p.x - FIG[0], p.z - FIG[1]); mg('catch', { title: '무화과 받기', item: 'fig', need: 10, dur: 32, at: { x: FIG[0] + Math.sin(f) * 1.25, z: FIG[1] + Math.cos(f) * 1.25, f } }, () => { F('figs').s = 1; G.UI.quest(); figFilm(() => toast('바구니가 가득해요 · 돗자리에 널어요')); }); }
function figsLay() { const sm = Game.npc('simeon'); if (sm) Game.npcWalk('simeon', MAT[0] - 1.6, MAT[1] + 0.8, null, 1.4); act('gather'); const f = F('figs'); f.s = 2; f.day = S().day; sfx('rustle'); G.UI.quest(); say([L('simeon', '이렇게 한 알씩 떨어지게 널어야 곰팡이가 안 핀다. 이틀 지나면 달아질 거다.', 'calm'), T('이틀이 지나야 해요. 그동안 다른 일을 해도 돼요.')]); }
function figsPress() { mg('push', { title: '무화과 떡 누르기', hint: '마른 무화과를 틀에 담고 꾹 눌러 한 덩이로 만들어요.', btn: '누르기' }, () => { F('figs').s = 4; G.UI.quest(); toast('무화과 떡이 됐어요 · 시므온에게'); }); }

// ------------------------------------------------------------------ ⑦ 아셀의 나그네 도시락
QS.d_pack = { giver: 'asher', title: '아셀의 나그네 도시락', when: after,
  offer: ['요셉, 내일 새벽 가나안 쪽으로 양을 몰고 간다. 나그네 도시락 하나 싸 줄 수 있겠느냐?', '빵은 화덕에, 치즈는 염소 우리 곁 항아리에, 올리브는 아버지 장막에 있다.'],
  start() { F('pack').s = 0; F('pack').got = {}; },
  obj: [{ t: '빵 · 치즈 · 올리브 모으기', ok: () => ['b', 'c', 'o'].every(k => (F('pack').got || {})[k]) }, { t: '천에 싸서 매듭 짓기', ok: () => (F('pack').s | 0) >= 1 }, { t: '새벽에 아셀 배웅하기', ok: () => (F('pack').s | 0) >= 2 }, { t: '사흘 뒤 돌아온 아셀 만나기', ok: () => (F('pack').s | 0) >= 3 }],
  loc: () => { const f = F('pack'), g = f.got || {}; if (!g.b) { const o = OVEN(); return { x: o[0] + 1.6, z: o[1] + 1 }; } if (!g.c) { const o = GOATS(); return { x: o[0] - 3, z: o[1] + 3 }; } if (!g.o) { const o = TENT.jacob(); return { x: o[0] + 1.6, z: o[1] + 2 }; } if ((f.s | 0) === 0 || (f.s | 0) === 1) return 'npc:asher'; return null; },
  prog: () => { const f = F('pack'); if ((f.s | 0) === 1) return hour() >= 4.5 && hour() < 7.5 ? '이제 떠난다. 고맙다.' : '새벽에 떠난다. 해 뜰 무렵 내 장막 앞으로 오너라.'; if ((f.s | 0) === 2) return '…'; return '빵, 치즈, 올리브. 천에 싸 주면 된다.'; },
  done: [L('asher', '다녀왔다! 네 도시락 덕에 사흘 길이 든든했다.', 'happy'), L('asher', '가나안 들에도 이제 비가 온다더구나. 헤브론 상수리나무 아래엔 아직도 아버지 장막 자리가 그대로 있더라.', 'tender'), T('아셀이 길에서 주운 매끈한 돌 하나를 건넸어요. 「헤브론 길가 돌이다.」')],
  reward: { silver: 10, items: { wool: 2, smooth: 1 }, heart: 1, xp: 18 } };
function packWrap() { mg('count', { title: '천에 싸 매듭 짓기', hint: '빵 · 치즈 · 올리브를 천 가운데 놓고, 네 귀를 모아 단단히 매요.', need: 4, btn: '매기', unit: '번' }, () => { F('pack').s = 1; G.UI.quest(); say([L('asher', '이거면 사흘은 든든하겠다. 새벽에 떠난다. 해 뜰 무렵 와 주겠느냐?', 'happy')]); }); }
function packFarewell() { const a = Game.npc('asher'); const f = F('pack'); say([L('asher', '다녀오마, 아우야. 사흘이면 돌아온다.', 'tender'), T('아셀이 양 떼를 몰고 북쪽 길로 떠났어요. 사흘 뒤에 돌아와요.')], () => packFilm(() => { f.s = 2; f.day = S().day; if (a) { Game.npcWalk('asher', GO[0] + 40, GO[1] - 40, () => { a.forceVis = false; }, 1.8); } G.UI.quest(); })); }

// ------------------------------------------------------------------ ⑧ 르우벤의 빈 구덩이 · 함께 걷는 길 (deepq.js 위에)
const PITM = [130, -40]; /* (a halfway camp on the road north) */
if (QS.dq_pit) { const q0 = QS.dq_pit;
  q0.offer = q0.offer.map(t => t.replace('내가 먼저 가 있으마. 도단 들판, 북쪽 길 끝이다.', '이틀길이다. 이번엔 같이 걸어가자.'));
  const st0 = q0.start; q0.start = function (s) { st0 && st0.apply(this, arguments); F('pit').s = 0; walkWith('reuben', true); };
  const o0 = q0.obj; q0.obj = [{ t: '르우벤과 함께 북쪽 길 · 길 위에서 야영 한 밤', ok: () => (F('pit').s | 0) >= 1 }].concat(o0);
  const l0 = q0.loc; q0.loc = s => (F('pit').s | 0) < 1 ? { x: PITM[0], z: PITM[1] } : l0(s);
  const f0 = q0.finish; q0.finish = function (s) { f0 && f0.apply(this, arguments); walkWith('reuben', false); goHome('reuben'); }; }
function pitCamp() { const p = PITM, h = hAt(p[0], p[1]); cine([{ hour: 20.4, fn: () => { Game.teleport(p[0] + 1.4, p[1], -1.6); const n = Game.npc('reuben'); if (n) { Game.npcFollow('reuben', false); Game.npcTo('reuben', p[0] - 1.4, p[1] + 0.3, 1.6, false); n.sit = true; } Game.FX && Game.FX.burst(p[0], h + 0.3, p[1], 30, { c: [1, 0.6, 0.2], sp: 0.6, up: 1.6, size: 0.08, life: 1 }); sfx('fire', { vol: 0.5 }); },
  cam: [p[0] + 0.4, h + 1.6, p[1] + 4.4], look: [p[0], h + 0.8, p[1]], dur: 8, t: '길가에 불을 피웠어요. 르우벤은 한참 말이 없다가, 도단 쪽 하늘을 오래 바라보았어요.' }],
  () => say([L('reuben', '…스무 해 동안 이 길을 다시 걷는 꿈을 꿨다. 혼자서. 오늘은 네가 옆에 있구나.', 'tender')], () => sleepHere('fire', '형제는 불가에서 잠이 들었어요.', () => { const n = Game.npc('reuben'); if (n) n.sit = false; F('pit').s = 1; walkWith('reuben', true); G.UI.quest(); toast('도단까지 남은 길 · 르우벤과 함께'); }))); }

// ------------------------------------------------------------------ ⑨ 세라의 검은 염소털 장막 (tentq.js 위에) · 털 빗기 다섯 번 → 한 번, 실 잣기
if (QS.tq_tent) { const q0 = QS.tq_tent; const SERAH = [GO[0] - 14.5, GO[1] + 1.5];
  q0.obj = [{ t: '고센 염소 우리에서 염소 털 빗기', ok: () => ((S().flags.tq || {}).comb | 0) >= 5 }, { t: '세라와 실 잣기', ok: () => (F('tq').s | 0) >= 1 }].concat(q0.obj.slice(1));
  q0.loc = s => ((S().flags.tq || {}).comb | 0) < 5 ? { x: GOATS()[0], z: GOATS()[1] } : (F('tq').s | 0) < 1 ? { x: SERAH[0], z: SERAH[1] + 1.6 } : null;
  q0.done = q0.done.concat([T('세라가 다 짠 장막을 개어 요셉의 짐 위에 얹어 주었어요.')]); }
function tqSpin() { mg('rhythm', { title: '실 잣기', hint: '세라가 가락을 돌리면, 털 뭉치에서 실을 길게 뽑아요. 줄에 닿을 때 당겨요.', need: 6 }, () => { F('tq').s = 1; G.UI.quest(); say([{ n: '세라', t: '삼촌 손이 참 빨라요! 이제 나뭇가지랑 가죽만 있으면 짤 수 있어요.', e: 'happy' }]); }); }

// ------------------------------------------------------------------ the actions (A)
Game.CTX.push(function (s) { const p = P(); if (!s || !after(s) || p.ride || p.act || Game.cineOn || G.UI.busy()) return null; const act0 = (s.side && s.side.act) || {}, out = [];
  const at = (pt, r, label, key, use) => { const d = Math.hypot(pt[0] - p.x, pt[1] - p.z); if (d < r) out.push({ d: Math.min(d - 1, 0.4), x: pt[0], z: pt[1], y: 1, label, key, story: true, noMagnet: true, use, ...(G.Fit && G.Fit.near && G.Fit.near(d)) }); }; /* (in range, the errand's own step comes before chatting with whoever stands closer) */
  if (act0.g_lamb) { const f = F('lamb'), sg = f.s | 0; if (sg === 0) at(PEN(), 9, '양 우리 살피기', 'gqPen', lambPen);
    if (sg === 2) at(ROCK, 3, '다친 어린양에게 부목 대기', 'gqSplint', lambSplint); if (sg === 3) at(ROCK, 3.4, '바위 그늘에 불 피우고 하룻밤', 'gqNight', lambNight); if (sg === 4) { const l = Game.npc('gqLamb'); if (near(PEN(), 9) && l && Math.hypot(l.x - p.x, l.z - p.z) < 9) at(PEN(), 9, '울타리 구멍 막기', 'gqFence', lambFence); } }
  if (act0.g_tent) { const f = F('tent'), sg = f.s | 0, t = TENT.levi(); if (sg === 0) at(acacia(), 4, '말뚝 나무 고르기', 'gqWood', tentPick); if (sg === 1) at(acacia(), 4.5, '손도끼로 말뚝 깎기', 'gqCarve', tentCarve);
    if (sg === 2) at([t[0] + 2.4, t[1] + 2], 4, '레위와 말뚝 박기', 'gqDrive', tentDrive); if (sg === 3 && s.day > (f.day | 0) && hour() > 9 && hour() < 18) at([t[0] + 2.4, t[1] + 2], 6, '모래바람 속 장막 지켜보기', 'gqStorm', tentStorm); }
  if (act0.g_bread) { const f = F('bread'), sg = f.s | 0, t = TENT.judah(), spot = [t[0] + 3, t[1] + 3]; if (!Game.npc('gqKid0') && sg < 6) spawnKids();
    if (sg === 0) at(spot, 4, '유다네 손주들 만나기', 'gqKids', breadMeet); if (sg === 1) at(spot, 4, '돌과 진흙으로 화덕 쌓기', 'gqOven', breadOven); if (sg === 2) at(spot, 4, '아이들과 반죽 치대기', 'gqKnead', breadKnead);
    if (sg === 3) { const left = (f.t0 || 0) <= 30 ? 0 : (f.t0 + 5) - ((s.day | 0) * 24 + s.time); if (left <= 0) { f.s = 4; G.UI.quest(); toast('반죽이 부풀었어요 · 굽자!'); } }
    if (sg === 4) at(spot, 4, '달군 돌판에 굽기', 'gqBake', breadBake); }
  if (act0.g_story) { const f = F('story'), i = f.s | 0, n = NIGHTS[i]; if (n && night() && f.day !== s.day) at(n.at(), 4.5, n.job, 'gqStory', () => storyNight(i)); }
  if (act0.g_benj) { const f = F('benj'), sg = f.s | 0, t = TENT.benjamin2(); if (sg === 0 && night()) at([t[0] + 1.6, t[1] + 2.2], 4, '등불 들기 · 베냐민과 밤길', 'gqLamp', benjLamp);
    if (sg === 1 && near(DUNE, 6)) { f.s = 2; G.UI.quest(); toast('모래 언덕이에요 · ✦ 「별자리」로 별을 이어 보세요'); }
    if (sg === 2) { const r = (s.flags.sev || {}).stars; if (r && r.n > (s.q.gbStars || 0)) { f.s = 3; G.UI.quest(); } }
    if (sg === 3) { const b = Game.npc('benjamin2'); if (b) at([b.x, b.z], 3, '베냐민과 이야기하기', 'gqBTalk', benjTalk); }
    if (sg === 4 && !f.carry) { const b = Game.npc('benjamin2'); if (b) at([b.x, b.z], 3, '겉옷 덮어 주고 곁에 앉기', 'gqCarryB', benjCarry); }
    if (sg === 4 && f.carry && near([t[0] + 1.2, t[1] + 2.2], 5)) benjHome(); }
  if (act0.d_figs) { const f = F('figs'), sg = f.s | 0; if (sg === 0) at(FIG, 3.6, '무화과나무 흔들어 받기', 'gqFig', figsCatch); if (sg === 1) at(MAT, 3.4, '돗자리에 무화과 널기', 'gqLay', figsLay);
    if (sg === 2 && s.day >= (f.day | 0) + 2) { f.s = 3; G.UI.quest(); toast('무화과가 다 말랐어요'); } if (sg === 3) at(MAT, 3.4, '무화과 떡 누르기', 'gqPress', figsPress); }
  if (act0.d_pack) { const f = F('pack'), g = f.got || (f.got = {}); const grab = (k, pt, label, item) => { if (!g[k]) at(pt, 3.4, label, 'gqP' + k, () => { g[k] = 1; act('pick'); sfx('pickup'); G.UI.quest(); toast(item + ' 챙겼어요'); }); };
    grab('b', OVEN(), '화덕에서 빵 꺼내기', '빵을'); grab('c', [GOATS()[0] - 3, GOATS()[1] + 3], '항아리에서 치즈 꺼내기', '치즈를'); grab('o', [TENT.jacob()[0] + 1.6, TENT.jacob()[1] + 2], '아버지 장막의 올리브 담기', '올리브를');
    const a = Game.npc('asher'); if (a && (f.s | 0) === 0 && ['b', 'c', 'o'].every(k => g[k])) at([a.x, a.z], 3, '천에 싸서 매듭 짓기', 'gqWrap', packWrap);
    if (a && (f.s | 0) === 1 && hour() >= 4.5 && hour() < 7.5) at([a.x, a.z], 3.4, '새벽 · 아셀 배웅하기', 'gqBye', packFarewell);
    if ((f.s | 0) === 2 && s.day >= (f.day | 0) + 3) { f.s = 3; const n = Game.npc('asher'); if (n) { n.forceVis = undefined; Game.npcTo('asher', GO[0] - 11, GO[1] - 4.6, 1.2, false); } G.UI.quest(); pop('아셀이 돌아왔어요', '고센에서 아셀에게 말을 걸어요', 'star'); } }
  if (act0.dq_pit && (F('pit').s | 0) === 0) { const r = Game.npc('reuben'); if (near(PITM, 5) && r && Math.hypot(r.x - p.x, r.z - p.z) < 9) at(PITM, 5, '길가에서 야영하기 (르우벤과)', 'gqPitCamp', pitCamp); }
  if (act0.tq_tent && ((s.flags.tq || {}).comb | 0) >= 5 && (F('tq').s | 0) < 1) { const sr = Game.npc('tqSerah'); if (sr) at([sr.x, sr.z], 3, '세라와 실 잣기', 'gqSpin', tqSpin); }
  return out.length ? out : null; });

// ------------------------------------------------------------------ every second: the lamb's trail, the bread's rising (also when away)
let tk = 0;
const up0 = EP.update; EP.update = function (dt, s, g, t) { if (up0) up0.apply(this, arguments); if (!s || !after(s) || (tk -= dt) > 0) return; tk = 0.5; const act0 = (s.side && s.side.act) || {};
  if (act0.g_lamb) { const f = F('lamb'); if ((f.s | 0) === 1) { const k = f.k | 0, q = TRACK[Math.min(k, TRACK.length - 1)]; if (near(q, 4)) { f.k = k + 1; if (f.k === 2 && G.Life.bubble) G.Life.bubble('reuben', '발굽 자국이 작다. 새끼가 맞다.', 3); if (f.k === 4 && G.Life.bubble) G.Life.bubble('reuben', '털 뭉치다. 가시에 걸렸었구나.', 3); if (f.k >= TRACK.length) { f.s = 2; G.UI.quest(); spawn('gqLamb', { name: '다친 어린양', animal: 'sheep', scale: 0.6, x: ROCK[0], z: ROCK[1], face: 0 }); toast('바위틈에서 어린양 우는 소리가 나요'); } } } }
  if (act0.g_bread) { const f = F('bread'), j = Game.npc('judah'); if ((f.s | 0) === 3 && ((f.t0 || 0) <= 30 || ((s.day | 0) * 24 + s.time) - f.t0 >= 5)) { f.s = 4; G.UI.quest(); toast('유다네 반죽이 다 부풀었어요'); } if (j && !j.talking) j.forceVis = night() ? undefined : false; } /* (he said he'd be in the fields till night) */
  if (act0.d_pack) { const f = F('pack'), a = Game.npc('asher'); if ((f.s | 0) === 2 && a && !a.walk) a.forceVis = false; }
  if (act0.dq_pit) { const dq = s.flags.dq || {}, r = Game.npc('reuben'), pit = dq.pit || 0, fp = F('pit'); /* the walking Reuben hands over to the one at the pit (deepq.js), then walks home with Joseph (by the errand's state) */
    if (r && pit === 1 && !fp.hand) { if (near([168, -140], 22)) { fp.hand = 1; walkWith('reuben', false); r.forceVis = false; } else if (!r.follow && !near(GO, 20)) walkWith('reuben', true); }
    if (r && pit >= 2 && fp.hand && !fp.home) { if (!fp.back) { fp.back = 1; r.forceVis = undefined; const P0 = P(); Game.npcTo('reuben', P0.x - Math.sin(P0.face) * 1.6, P0.z - Math.cos(P0.face) * 1.6, P0.face, false); walkWith('reuben', true); toast('르우벤과 함께 고센으로 돌아가요'); }
      else if (near(GO, 24)) { fp.home = 1; walkWith('reuben', false); const t = TENT.reuben(); Game.npcTo('reuben', t[0] + 1.6, t[1] + 2.2, 0, false); r.walk = null; r.wander = null; }
      else if (!r.follow) walkWith('reuben', true); } }
  if (s.side && s.side.done && s.side.done.g_lamb !== undefined && !Game.npc('gqLamb')) { const q = EWE(), l = spawn('gqLamb', { name: '르우벤의 어린양', animal: 'sheep', scale: 0.62, x: q[0] + 1, z: q[1] + 0.2, face: -1.7 }); if (l) l.wander = { r: 1.1, cx: q[0] + 1.4, cz: q[1] + 0.2, tx: null, wait: 3 }; } /* (the lamb stays in the fold, also after loading) */ };

// ------------------------------------------------------------------ things to see: the footprints, the fig tree and the mat, the oven (dyn)
const figBasket = empty => mk(empty ? 'gqBk0' : 'gqBk1', g => { for (let i = 0; i < 6; i++) { const r = 0.15 + i * 0.013; g.cyl(r + 0.012, r, 0.045, 12, { at: [0, 0.02 + i * 0.036, 0], c: i % 2 ? 0xc8a060 : 0xb08848, cap: i === 0 }); } if (!empty) for (let i = 0; i < 9; i++) g.sph(0.065, 6, 5, { at: [Math.cos(i * 2.4) * 0.03 * Math.sqrt(i) * 1.3, 0.22 + (i < 3 ? 0.04 : 0), Math.sin(i * 2.4) * 0.03 * Math.sqrt(i) * 1.3], c: i % 2 ? 0x6a3a5a : 0x7a4462 }); });
const MESH = {}, mk = (k, fn) => { if (!MESH[k]) { const g = new G.GB(k.length * 7 + 5); fn(g); MESH[k] = G.R.mesh(g); } return MESH[k]; }, MX = {}, mat = (k, x, y, z, ry, sx, sy, sz) => G.m4trs(MX[k] || (MX[k] = G.m4()), x, y, z, ry || 0, 0, 0, sx || 1, sy || 1, sz || 1);
const dy0 = EP.dyn; EP.dyn = function (list, s) { if (dy0) dy0.apply(this, arguments); if (!s || !after(s) || Game.mode !== 'play') return; const act0 = (s.side && s.side.act) || {}, P0 = P(); if (Math.hypot(P0.x - GO[0], P0.z - GO[1]) > 90) return;
  if (act0.g_lamb && (F('lamb').s | 0) === 1) { const pr = mk('gqPrint', g => { for (let i = 0; i < 2; i++) g.sph(0.05, 5, 3, { at: [i * 0.07 - 0.035, 0.01, 0], s: [1, 0.15, 1.4], c: 0x6a5a40, j: 0 }); });
    TRACK.forEach((q, i) => { if (i < (F('lamb').k | 0) - 1) return; for (let j = 0; j < 3; j++) { const n = TRACK[Math.min(TRACK.length - 1, i + 1)], u = j / 3, x = q[0] + (n[0] - q[0]) * u, z = q[1] + (n[1] - q[1]) * u; list.push({ mesh: pr, m: mat('pr' + i + '_' + j, x, hAt(x, z) + 0.02, z, Math.atan2(n[0] - q[0], n[1] - q[1])) }); } }); }
  if (act0.g_lamb && (F('lamb').s | 0) >= 1) list.push({ mesh: mk('gqRock', g => { const R = [[0, 0.7, 0, 1.5, 1.2], [1.4, 0.5, -0.6, 1.1, 0.9], [-1.2, 0.45, -0.8, 1.0, 0.8], [0.4, 1.5, -0.4, 0.9, 0.7]]; R.forEach(([x, y, z, r, sy]) => g.sph(r, 6, 5, { at: [x, y, z], s: [1.2, sy, 1], c: 0xa89a84, flat: true, j: 0.08 })); }), m: mat('gqRock', ROCK[0] + 0.6, hAt(ROCK[0], ROCK[1]) - 0.1, ROCK[1] - 1.6, 0.3), outline: true }); /* the rocks the lamb hid among */
  if (act0.d_figs || (s.side && s.side.done && s.side.done.d_figs !== undefined)) { figCrown(); list.push({ mesh: mk('gqFigTree', g => { g.cyl(0.14, 0.2, 1.8, 7, { at: [0, 0.9, 0], c: 0x7a6a58 }); for (let i = 0; i < 6; i++) g.sph(0.8 - (i % 2) * 0.15, 7, 5, { at: [Math.cos(i * 1.05) * 0.8, 2.2 + (i % 3) * 0.25, Math.sin(i * 1.05) * 0.8], c: i % 2 ? 0x4a7a3a : 0x5a8a42 }); for (let i = 0; i < 10; i++) g.sph(0.07, 5, 4, { at: [Math.cos(i * 2.3) * 1.1, 1.8 + (i % 4) * 0.2, Math.sin(i * 2.3) * 1.1], c: 0x6a3a5a }); }), m: mat('gqFigTree', FIG[0], hAt(FIG[0], FIG[1]), FIG[1], 0.4), outline: true });
    const fs = F('figs').s | 0; if (fs >= 2 || (s.side.done && s.side.done.d_figs !== undefined)) list.push({ mesh: mk('gqMat', g => { g.box(1.6, 0.02, 1.0, { at: [0, 0.01, 0], c: 0xc8a868, j: 0 }); for (let i = 0; i < 18; i++) g.sph(0.06, 5, 3, { at: [-0.65 + (i % 6) * 0.26, 0.04, -0.3 + Math.floor(i / 6) * 0.3], s: [1, 0.6, 1], c: 0x6a3a4a }); }), m: mat('gqMat', MAT[0], hAt(MAT[0], MAT[1]), MAT[1], 0.2), outline: false }); }
  /* what the films use and what stays: the thorn branches in the gap of the fold, the pegs and ropes of Levi's tent, the loaf on the oven, the last fig */
  const dn = (s.side && s.side.done) || {}, ls = F('lamb').s | 0, ts = F('tent').s | 0;
  if (act0.g_lamb && ls >= 5 || dn.g_lamb !== undefined) { const p = PEN(), x = p[0] + 6.7, z = p[1] + 3.4; list.push({ mesh: mk('gqThorn', g => { for (let i = 0; i < 11; i++) g.cyl(0.02, 0.03, 1.3, 4, { at: [-0.2 + 0.08 * (i % 5), 0.35 + (i % 4) * 0.16, -0.75 + i * 0.15], rx: 1.1 + 0.3 * Math.sin(i * 3), rz: 0.5 * Math.cos(i * 2.1), c: i % 2 ? 0x8a6a44 : 0x6a4e32 }); for (const k of [-0.7, 0, 0.7]) g.cyl(0.05, 0.06, 1.25, 6, { at: [0.05, 0.6, k], c: 0x7a5a3a }); for (let i = 0; i < 14; i++) g.sph(0.09, 5, 3, { at: [-0.15 + 0.3 * Math.abs(Math.sin(i * 1.7)), 0.3 + (i % 5) * 0.18, -0.75 + i * 0.11], s: [1, 0.6, 1.2], c: i % 2 ? 0x6f8a4a : 0x8a9a58 }); }), m: mat('gqThorn', x, hAt(x, z), z, 0), outline: true }); }
  if (act0.g_tent || dn.g_tent !== undefined) { const ok = dn.g_tent !== undefined || ts >= 3, t = performance.now() / 1000, T0 = TENT.levi(); if (Math.hypot(P0.x - T0[0], P0.z - T0[1]) < 45) { PEGS.forEach(([lx, lz], i) => { const q = tl(lx, lz), h = hAt(q[0], q[1]), top = tl(Math.abs(lx) > 2 ? Math.sign(lx) * 2.68 : lx * 0.94, 1.86), ty = hAt(T0[0], T0[1]) + 2.3;
      if (ok) { const sh = FX.wind ? 0.012 * Math.sin(t * 31 + i * 2) : 0; list.push({ mesh: mk('gqPeg', g => { g.cyl(0.045, 0.055, 0.42, 7, { at: [0, 0.16, 0], c: 0x9a6a3e }); g.cyl(0.06, 0.05, 0.05, 7, { at: [0, 0.38, 0], c: 0xc79a66 }); g.cyl(0.066, 0.066, 0.05, 7, { at: [0, 0.27, 0], c: 0xd8c49a }); }), m: G.m4trs(MX['peg' + i] || (MX['peg' + i] = G.m4()), q[0], h - 0.07, q[1], tentRy() + Math.atan2(lx - 0, lz), 0.3, 0, 1, 1, 1), outline: true });
        const e = [q[0], h + 0.2, q[1]], dx = top[0] - e[0] + sh * 3, dy = ty - e[1], dz = top[1] - e[2] + sh * 3, l = Math.hypot(dx, dy, dz); list.push({ mesh: mk('gqRopeM', g => g.cyl(0.016, 0.016, 1, 5, { at: [0, 0, 0.5], rx: Math.PI / 2, c: 0xd8c49a })), m: G.m4trs(MX['rp' + i] || (MX['rp' + i] = G.m4()), e[0], e[1], e[2], Math.atan2(dx, dz), -Math.asin(dy / l), 0, 1, 1, l), outline: false }); } });
      const old = mk('gqOld', g => { g.cyl(0.04, 0.025, 0.4, 6, { at: [0, 0.045, 0], rz: Math.PI / 2, c: 0xcdb98a }); g.cyl(0.03, 0.045, 0.07, 6, { at: [0.2, 0.045, 0], rz: Math.PI / 2, c: 0xb49a68 }); });
      if (FX.roll) { const r = FX.roll; list.push({ mesh: old, m: G.m4trs(MX.roll || (MX.roll = G.m4()), r.q[0], hAt(r.q[0], r.q[1]) + 0.09 + 0.07 * Math.abs(Math.sin(r.r)), r.q[1], r.a + 1.3 + 0.3 * Math.sin(r.r * 0.4), 0, r.r, 1.5, 1.5, 1.5), outline: true }); } else if (ts < 3 && dn.g_tent === undefined) [[3.9, 4.0], [1.2, 4.9], [-2.2, 4.6], [-3.2, 3.2]].forEach((o, i) => { const q = tl(o[0], o[1]); list.push({ mesh: old, m: mat('old' + i, q[0], hAt(q[0], q[1]), q[1], i * 1.7), outline: true }); }); } }
  for (const f of FX.figs || []) list.push({ mesh: mk('gqFig1', g => { g.sph(0.075, 8, 6, { s: [1, 1.1, 1], c: 0x6a3a5a }); g.cyl(0.008, 0.014, 0.05, 5, { at: [0, 0.09, 0], c: 0x6a8a3a }); }), m: mat('gqFig1', f.q[0], hAt(f.q[0], f.q[1]) + f.y, f.q[1]), outline: true });
  if (G.Cine && G.Cine.on && P0.cpose && /^gqB/.test(P0.cpose.k) && P0.rig && G.HBI) { const a = P0.rig.world[G.HBI.handL], b = P0.rig.world[G.HBI.handR]; list.push({ mesh: figBasket(), m: mat('gqBask', (a[12] + b[12]) / 2, (a[13] + b[13]) / 2 - 0.14, (a[14] + b[14]) / 2, P0.face), outline: true }); }
  if (act0.d_figs && (F('figs').s | 0) >= 2 || dn.d_figs !== undefined) list.push({ mesh: figBasket(1), m: mat('gqBask2', MAT[0] + 1.25, hAt(MAT[0] + 1.25, MAT[1] + 0.3), MAT[1] + 0.3), outline: true });
  const loaf = FX.loaf || (act0.g_bread && (F('bread').s | 0) >= 5 ? 4 : dn.g_bread !== undefined ? 2 : 0); if (loaf) { const O = ovenAt(), y = hAt(O[0], O[1]) + 0.415; list.push({ mesh: mk('gqCloth', g => g.box(0.62, 0.012, 0.5, { c: 0xe8dcc0, j: 0 })), m: mat('gqCloth', O[0], y, O[1], 0.5), outline: true });
    list.push({ mesh: mk('gqLoaf' + loaf, g => { const n = [0, 12, 8, 5, 2][loaf]; for (let i = 0; i < n; i++) { const a = i / 12 * 6.283 + 0.5; g.sph(0.1, 7, 5, { at: [Math.cos(a) * 0.15, 0.05, Math.sin(a) * 0.15], s: [1, 0.62, 1], c: 0xc98a48 }); g.sph(0.09, 7, 5, { at: [Math.cos(a) * 0.07, 0.07, Math.sin(a) * 0.07], s: [1, 0.66, 1], c: 0xdda35c }); } }), m: mat('gqLoaf', O[0], y, O[1], 0, 0.78, 0.9, 0.78), outline: true }); }
  try { extras(list, s, act0, dn, P0); } catch (e) { console.error('goshen extras', e); }
  const bs = F('bread').s | 0; if ((act0.g_bread && bs >= 2) || s.flags.gqOven) { const t = TENT.judah(), x = t[0] + 3.8, z = t[1] + 3.6; list.push({ mesh: mk('gqOvenM', g => { for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; g.sph(0.2, 5, 4, { at: [Math.cos(a) * 0.42, 0.18, Math.sin(a) * 0.42], s: [1.2, 0.8, 1], c: 0x8a8070, flat: true }); } g.cyl(0.4, 0.44, 0.06, 10, { at: [0, 0.38, 0], c: 0x6a625a }); }), m: mat('gqOvenM', x, hAt(x, z), z), outline: true }); }
};

/* the lamb trotting after him: talking to it does nothing (it isn't a person) */
{ const t0 = G.Life.talk; G.Life.talk = function (id) { if (id === 'gqLamb' || /^gqKid/.test(id)) { if (/^gqKid/.test(id)) GG_bub(id, ['삼촌, 빵 언제 구워요?', '헤헤, 밀가루 묻었다!'][Math.random() * 2 | 0]); return true; } return t0.apply(this, arguments); }; }

// ------------------------------------------------------------------ no more repeat errands: one that is done stays done (an old save keeps its record)
for (const k in QS) if (QS[k].repeat) delete QS[k].repeat;
if (G.Depth && G.Depth.tale) { const Dp = G.Depth;
  Dp.tale('g_lamb', () => '르우벤과 발자국을 따라가 다리 다친 어린양을 찾았어요. 부목을 대고 하룻밤을 지새운 뒤 우리로 데려왔지요. 어린양은 절뚝이며 걸어가 어미 앞에 섰고, 어미는 고개를 숙여 오래 냄새를 맡았어요.');
  Dp.tale('g_tent', () => '무른 말뚝이 뽑힌 자리에 아카시아 말뚝을 깎아 박았어요. 이튿날 모래바람이 다시 불었지만, 굴러간 것은 헌 말뚝뿐이었지요.');
  Dp.tale('g_bread', () => '유다네 손주들과 화덕을 쌓고 빵을 구웠어요. 할아버지 몫으로 남긴 한 덩이는 볼 때마다 조금씩 작아졌어요.');
  Dp.tale('g_story', () => '세 밤을 불가에서 보냈어요. 마지막 밤, 아버지는 제 어깨에 머리를 대고 잠이 드셨어요. 깨우지 않고 날이 샐 때까지 앉아 있었지요.');
  Dp.tale('g_benj', () => '베냐민에게 겉옷을 덮어 주고 별을 세었어요. 깜빡 졸다 눈을 떠 보니 겉옷이 제 어깨에 와 있었지요.');
  Dp.tale('d_pack', () => '아셀 편에 길양식을 싸 보냈어요. 염소 한 마리가 보자기를 물고 따라갔지요. 사흘 뒤에 돌아온 보자기는 한쪽 귀가 없었어요.');
  Dp.tale('d_figs', () => '시므온과 무화과를 땄어요. 다 땄다 싶을 때 하나가 머리 위로 톡 떨어졌어요. 비켜섰더니 또 하나가 톡.'); }
G.GoshenQ = { F, films: { loafFilm, lambFilm, pegFilm, figFilm, storyFilm, starFilm, packFilm } };
})(window.G);
