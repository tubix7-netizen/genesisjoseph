/* 약속의 길 — v31 알아보는 눈 (heed.js)
   v61 사람들은 저마다 제 할 일을 해요. 지나간다고 쳐다보거나 몸을 돌리거나 먼저 인사하지 않아요. 부딪히거나, 말을 걸거나, 무기를 겨누거나, 짐승으로 덮칠 듯 달려올 때만 반응해요.
   (설정 「주민이 먼저 말 걸기」를 「자주」로 두면 예전처럼 요셉의 차림과 행동을 알아보고 말해요.)
   · 짐승을 타고 달려오면 비켜서고, 무기를 겨누면 뒷걸음치며 손을 들어요. 바로 곁에서 휘두르면 움찔해요.
   · 흠뻑 젖었거나 다쳤으면 걱정하고(하루 한 번은 약초를 나눠 줘요), 무거운 것을 들면 비켜 주고, 높은 데 올라가면 내려오라고 해요.
   · 웅크리고 숨어 있으면 수상해하고(아이들은 숨바꼭질인 줄 알아요), 빤히 쳐다보고 서 있으면 머쓱해해요. 개를 데리고 다니면 신기해해요.
   · 겪은 일은 그 사람이 기억해요(S.mem[사람] = [[날, 글]…]). 메뉴 「인물」에서 그 사람과 있었던 일을 볼 수 있어요.
   성경 인물은 말하지 않고 몸짓만 해요(「메인 이야기는 성경만」). 끄기: ?heed=0. API: G.Eco.remember(id, 글) · G.Eco.memories(id) */
'use strict';
(function (G) {
const Game = G.Game, EP = G.EP && G.EP.joseph; if (!Game || !EP) return; const Eco = G.Eco = G.Eco || {}, H = G.Heed = {}, OFF = /[?&]heed=0/.test(location.search);
const S = () => Game.S(), P = () => Game.P, rnd = a => a[Math.floor(Math.random() * a.length)], hyp = Math.hypot, sfx = (n, o) => G.Audio && G.Audio.sfx(n, o), quiet = n => !!(G.Quiet && G.Quiet.is && G.Quiet.is(n));
const kidOf = n => !!(n.d.look && n.d.look.kid) || !!(n.d.folk && n.d.folk.age === 'kid'), idOf = n => n.id || Object.keys(Game.ENT.npcs).find(k => Game.ENT.npcs[k] === n);

// =================================================================== 기억
Eco.remember = function (id, text) { const s = S(); if (!s || !id || !text) return; const M = s.mem || (s.mem = {}), L = M[id] || (M[id] = []), t = String(text); if (L.length && L[L.length - 1][1] === t) { L[L.length - 1][0] = s.day; return; } L.push([s.day, t]); if (L.length > 6) L.splice(1, 1);
  const k = Object.keys(M); if (k.length > 90) delete M[k[0]]; };
Eco.memories = id => { const s = S(), L = s && s.mem && s.mem[id]; return L ? L.map(([d, t]) => `${t} · ${s.day - d <= 0 ? '오늘' : s.day - d === 1 ? '어제' : `${s.day - d}일 전`}`) : []; };
{ const D = G.Deeds, B = G.Bond, L = G.Life; const T = { help: '부탁을 들어주었어요', share: '먹을 것을 나누어 주었어요', honest: '잃은 것을 찾아 주었어요', harm: '살림을 깨뜨려 놀라게 했어요' };
  if (D && D.rec) { const r0 = D.rec; D.rec = function (kind, target) { const r = r0.apply(this, arguments); try { const id = target && (typeof target === 'string' ? target : idOf(target)); if (id && T[kind]) Eco.remember(id, T[kind]); } catch (e) { } return r; }; }
  if (B && B.talk) { const t0 = B.talk; B.talk = function (n) { try { const id = idOf(n), s = S(); if (id && !n.d.animal && !quiet(n) && !(s.mem && s.mem[id])) Eco.remember(id, '처음 이야기를 나누었어요'); } catch (e) { } return t0.apply(this, arguments); }; }
  if (B && B.meal) { const m0 = B.meal; B.meal = function (n) { try { Eco.remember(idOf(n), '한 끼를 함께 먹었어요'); } catch (e) { } return m0.apply(this, arguments); }; }
  if (B && B.play) { const p0 = B.play; B.play = function (n) { try { Eco.remember(idOf(n), '함께 놀았어요'); } catch (e) { } return p0.apply(this, arguments); }; } }
/* what someone is doing right now, for the relationship page and the focus menu */
const ACTS = { hoe: '밭을 갈고 있어요', plant: '씨를 뿌리고 있어요', harvest: '곡식을 거두고 있어요', water: '물을 주고 있어요', gather: '일감을 고르고 있어요', pick: '손일을 하고 있어요', mine: '돌을 다듬고 있어요', reach: '선반을 정리하고 있어요', think: '생각에 잠겨 있어요', point: '일을 가리키고 있어요', crossArms: '지켜보고 있어요', kneelPray: '기도하고 있어요', pray: '기도하고 있어요', flute: '피리를 불고 있어요', eat: '먹고 있어요', drink: '물을 마시고 있어요', sitg: '앉아 쉬고 있어요', sitHug: '앉아 쉬고 있어요', stretch: '몸을 풀고 있어요', clap: '손뼉을 치고 있어요', laugh: '웃고 있어요', wave: '손을 흔들고 있어요', pet: '짐승을 돌보고 있어요' };
Eco.doing = n => { if (!n || !n.vis) return ''; if (n.sleep || n.sleeping) return '자고 있어요'; if (n.talking) return '이야기하고 있어요'; const l = G.Live && G.Live.why ? G.Live.why(n) : ''; const k = (n.emote && n.emote.k) || n.act || n.d.act; if (ACTS[k]) return ACTS[k]; if (n.walk) return '걸어가고 있어요'; if (n.sit || n.d.sit) return '앉아 있어요'; return typeof l === 'string' && l.length < 22 ? l : ''; };
if (OFF) return;

// =================================================================== 반응
const SAY = { /* a: grown-ups · o: an old man to a young Joseph · k: children */
  ride: { a: ['어이쿠!', '조심하세요!', '앞을 보고 달리세요!', '어휴, 큰일 날 뻔했네!'], o: ['어이쿠!', '앞을 보고 달리게!'], k: ['으악!', '우와아, 빠르다!'] }, aim: { a: ['왜, 왜 이러세요!', '그것 좀 내려놓으세요…', '말로 해요, 말로!'], o: ['왜, 왜 이러는가!', '그것 좀 내려놓게…'], k: ['으앙, 무서워요!', '엄마!'] }, swing: { a: ['깜짝이야!', '사람 있는 데서 휘두르면 위험해요!'], o: ['어이쿠, 깜짝이야!'], k: ['우와, 멋지다!', '깜짝이야!'] },
  wet: { a: ['흠뻑 젖으셨네요. 불 곁에서 말리세요.', '물에 빠지셨어요? 감기 들겠어요.'], o: ['흠뻑 젖었구먼. 불 곁에서 말리게.', '물에 빠졌는가? 감기 들겠네.'], k: ['물이 뚝뚝 떨어져요!', '헤엄쳤어요?'] }, hurt: { a: ['저런, 다치셨네요! 이 약초를 붙이세요.', '피가 나잖아요. 이거 바르고 좀 쉬세요.'], o: ['저런, 다쳤구먼! 이 약초를 붙이게.', '피가 나지 않나. 이걸 바르고 좀 쉬게.'], k: ['아파요? 호 해 줄까요?'] }, hurt2: { a: ['아직 낯빛이 안 좋으세요. 쉬었다 가세요.', '상처는 좀 어떠세요?'], o: ['아직 낯빛이 안 좋구먼. 쉬었다 가게.', '상처는 좀 어떤가?'], k: ['아파 보여요…'] },
  carry: { a: ['무거워 보이는데 조심히 가세요.', '비켜 드릴게요. 지나가세요.'], o: ['무거워 보이는데 조심히 가게.', '비켜 줄 테니 지나가게.'], k: ['우와, 힘세다!', '나도 들 수 있어요!'] }, sneak: { a: ['거기 웅크리고 뭐 하세요?', '…뭘 숨기시는 거예요?'], o: ['거기 웅크리고 뭘 하는가?'], k: ['숨바꼭질이에요?', '찾았다!'] }, high: { a: ['거기 높아요! 내려오세요!', '떨어지면 어쩌려고 그러세요!'], o: ['거기 높네! 어서 내려오게!'], k: ['우와, 저기까지 올라갔어!', '나도 올라가고 싶다!'] },
  night: { a: ['이 밤중에 어딜 그렇게 급히 가세요?', '밤길 조심하세요.'], o: ['이 밤중에 어딜 그리 급히 가는가?', '밤길 조심하게.'], k: ['졸린데… 누구예요?'] }, stare: { a: ['…제 얼굴에 뭐 묻었어요?', '왜 그렇게 빤히 보세요?', '하실 말씀이라도 있으세요?'], o: ['…내 얼굴에 뭐가 묻었는가?', '할 말이라도 있는가?'], k: ['왜요? 왜 자꾸 봐요?', '눈싸움이에요? 안 져요!'] }, dog: { a: ['그 녀석이 아무나 안 따르는데, 신통하네요.', '개가 주인을 잘 만났네요.'], o: ['그 녀석이 아무나 안 따르는데, 신통하구먼.'], k: ['강아지다! 만져 봐도 돼요?', '와, 멍멍이!'] }, torch: { a: ['대낮에 횃불을 들고 다니세요?'], o: ['대낮에 웬 횃불인가?'], k: ['불이다! 뜨거워요?'] }, swim: { a: ['물살 조심하세요! 악어도 있어요!'], o: ['물살 조심하게! 악어도 있다네!'], k: ['나도 수영할래요!'] } };
const CD = { ride: 3.5, aim: 6, swing: 7, wet: 60, hurt: 40, hurt2: 60, carry: 45, sneak: 26, high: 30, night: 50, stare: 30, dog: 55, torch: 70, swim: 45 }, last = {}, who = {}, hops = []; let clk = 0, T = 0, mute = 0, sneakT = 0, stareT = 0, stareId = null;
const ready = (k, id) => clk - (last[k] || -99) > CD[k] && clk - (who[id] || -99) > 9;
function voice(n, id, k, wait) { last[k] = clk; who[id] = clk; if (quiet(n) || mute > clk || !G.Life || !G.Life.bubble) return; const p = SAY[k][kidOf(n) ? 'k' : SAY[k].o && G.NpcAI && G.NpcAI.tone && G.NpcAI.tone(n) === 'old' ? 'o' : 'a'], l = rnd(p); mute = clk + 2.4; const go = () => { if (n.vis && !n.talking) { G.Life.bubble(id, l, 2.4); sfx('blip', { pitch: kidOf(n) ? 1.7 : (n.d.look && n.d.look.fem) ? 1.35 : 0.9, vol: 0.4, x: n.x, z: n.z }); } }; if (wait) setTimeout(go, wait); else go(); }
const faceP = n => { if (G.Gaze) G.Gaze.at(n, 'hero', 1.6); if (!n.walk && !n.sit && !n.d.sit && !(Game.rooted && Game.rooted(n))) n.face = Math.atan2(P().x - n.x, P().z - n.z); }, look1 = (n, t) => { if (G.Gaze) G.Gaze.at(n, 'hero', t || 1.4); }, open = () => Game.SET.chatty === 'often'; // open: they speak first
const act = (n, k, dur) => { if (!n.sit && !n.d.sit && !n.walk) n.emote = { k, t: 0, dur: dur || 1.6, amb: true, idle: true }; };
/* a quick step out of the way: the body gives, the feet follow */
function hop(n, dx, dz, m) { if (n.sit || n.d.sit || n.d.fixed || n.d.kneel) return; const l = hyp(dx, dz) || 1; hops.push({ n, x: dx / l, z: dz / l, m: m || 1, t: 0.34 }); if (G.Motion && G.Motion.react && n.rig) G.Motion.react(n.rig, dx / l, dz / l, n.face, 0.5); }
const people = R => { const L = [], p = P(); for (const id in Game.ENT.npcs) { const n = Game.ENT.npcs[id]; if (!n.vis || !n.near || n.d.animal || n.talking || n.follow || n.pass || n.schedHidden || n.d.hostile || Math.abs(n.y - p.y) > 9) continue; const d = hyp(n.x - p.x, n.z - p.z); if (d < R) L.push([d, id, n]); } return L.sort((a, b) => a[0] - b[0]); };
const sees = n => { const p = P(), a = Math.abs(G.angDiff(n.face, Math.atan2(p.x - n.x, p.z - n.z))); return a < 1.5; };
/* v60 in layers, without a word: from afar they only look (gaze.js); as he comes near one of them nods, children wave, and before the vizier people bow; and whoever stands in his way gives him half a step and turns a shoulder */
let nodT = 0; const near0 = new WeakMap();
function passBy(L, p, fx, fz, h) { if (p.ride || p.act || p.carry || p.swim || p.indoor || p.spd < 0.5) return; const run = p.spd > 4.6, viz = /Vizier|^w[A-Z]/.test(S().outfit || '');
  for (const [d, id, n] of L) { if (d > 5) break; const q = near0.get(n) || {}, dx = n.x - p.x, dz = n.z - p.z, a = dx * fx + dz * fz, side = dx * fz - dz * fx, free = !n.walk && !n.sit && !n.d.sit && !n.act && !n.d.act && !(n.emote && !n.emote.idle) && !n._chat && !n.exchange; if (!free || n.d.fixed) continue;
    if (a > 0.2 && a < (run ? 2.6 : 1.7) && Math.abs(side) < 0.72 && clk - (q.hop || -99) > 3.5) { q.hop = clk; near0.set(n, q); const w = side >= 0 ? 1 : -1; const c = hops.length; hop(n, fz * w, -fx * w, run ? 0.62 : 0.4); if (hops[c]) { hops[c].t = hops[c].T = run ? 0.4 : 0.55; if (open()) hops[c].rot = G.angDiff(n.face, Math.atan2(-dx, -dz)) * 0.45; } if (run) look1(n, 1.1); /* v61 he makes room with half a step and goes on with what he was doing */ continue; }
    if (open() && !run && !quiet(n) && a > 0.8 && d > 1.9 && d < 4.4 && clk - nodT > 5 && clk - (q.nod || -99) > 75 && sees(n) && h > 4.5 && h < 22) { q.nod = nodT = clk; near0.set(n, q); if (G.Gaze) G.Gaze.at(n, 'hero', 2.6); act(n, kidOf(n) ? 'wave' : viz ? 'bow' : 'nod', viz ? 1.7 : 1.3); } } }
function look(dt) { const s = S(), p = P(), h = s.time % 24, hero = s.hero || {}, C = G.Combat, fx = Math.sin(p.face), fz = Math.cos(p.face); const L = people(14); if (!L.length) { sneakT = stareT = 0; return; } const awake = L.filter(x => !x[2].sleep && !x[2].sleeping), near = awake[0]; if (!near) return;
  passBy(awake, p, fx, fz, h);
  // riding hard at somebody
  if (p.ride && p.spd > 5.5) { for (const [d, id, n] of awake) { if (d > 6.5) break; const dx = n.x - p.x, dz = n.z - p.z, a = dx * fx + dz * fz, side = dx * fz - dz * fx; if (a > 0.6 && Math.abs(side) < 1.7 && clk - (n.hopT || -9) > 2.2) { n.hopT = clk; const q = side >= 0 ? 1 : -1; hop(n, fz * q, -fx * q, 1.5 - Math.abs(side) * 0.5); look1(n, 1.6); if (ready('ride', id)) voice(n, id, 'ride'); } } return; }
  // a weapon pointed at them, or swung beside them
  const aim = (Game.CAM.aimK || 0) > 0.6 && hero.mode === 'ranged'; if (aim) for (const [d, id, n] of awake) { if (d > 13) break; const a = Math.abs(G.angDiff(p.face, Math.atan2(n.x - p.x, n.z - p.z))); if (a < 0.24 && sees(n) && ready('aim', id)) { voice(n, id, 'aim'); faceP(n); hop(n, n.x - p.x, n.z - p.z, 0.9); act(n, 'raiseHands', 2.4); if (!quiet(n)) Eco.remember(id, '무기를 겨누어 겁을 주었어요'); break; } }
  if (p.act && /^swing/.test(p.act)) for (const [d, id, n] of awake) { if (d > 3.2) break; if (ready('swing', id)) { voice(n, id, 'swing'); if (!kidOf(n)) hop(n, n.x - p.x, n.z - p.z, 0.8); else act(n, 'clap', 1.6); break; } }
  if (p.act || p.emote || Game.dlgW > 0.2) return;
  const [d, id, n] = near, W = Game.W(), seen = awake.find(x => x[0] < 7.5 && sees(x[2]));
  // hurt, wet, burdened
  if (seen) { const [, i2, m] = seen, hp = hero.hpMax ? hero.hp / hero.hpMax : 1, wet = G.Climate ? G.Climate.wet : 0;
    if (hp < 0.4 && !quiet(m)) { if (hero.careDay !== s.day && !kidOf(m) && seen[0] < 3.2 && ready('hurt', i2)) { hero.careDay = s.day; voice(m, i2, 'hurt'); faceP(m); act(m, 'point', 1.4); setTimeout(() => { hero.hp = Math.min(hero.hpMax, hero.hp + hero.hpMax * 0.35); sfx('pickup', { pitch: 1.2 }); G.UI.toast && G.UI.toast(`${m.name}이(가) 약초를 나눠 주었어요 · 체력 회복`.replace(/(.)이\(가\)/, (q, c) => { const k = c.charCodeAt(0) - 0xac00; return c + (k >= 0 && k % 28 ? '이' : '가'); })); G.UI.hud(); Eco.remember(i2, '다친 요셉에게 약초를 나누어 주었어요'); }, 1200); return; } if (open() && ready('hurt2', i2)) { voice(m, i2, 'hurt2'); faceP(m); return; } }
    if (!open()) return;
    if (wet > 0.6 && !p.swim && ready('wet', i2)) { voice(m, i2, 'wet'); faceP(m); act(m, 'point'); return; }
    if (p.carry && p.spd > 0.4 && ready('carry', i2)) { voice(m, i2, 'carry'); faceP(m); if (seen[0] < 1.8) hop(m, m.x - p.x, m.z - p.z, 0.5); return; }
    if (p.swim && ready('swim', i2)) { voice(m, i2, 'swim'); faceP(m); act(m, 'wave'); return; } if (p.y > W.heightAt(p.x, p.z) + 2.4 && !p.ride && ready('high', i2)) { voice(m, i2, 'high'); faceP(m); act(m, 'point', 2); return; }
    if ((h > 21.5 || h < 4.5) && p.spd > 5 && ready('night', i2)) { voice(m, i2, 'night'); faceP(m); return; }
    if (G.Dogs && seen[0] < 5 && p.spd < 3 && ready('dog', i2) && G.Dogs.list.some(q => q.near && q.st === 'follow' && hyp(q.x - p.x, q.z - p.z) < 4)) { voice(m, i2, 'dog'); faceP(m); act(m, kidOf(m) ? 'cheer' : 'laugh'); return; } }
  if (!open()) return;
  // lurking and staring
  if (p.crouch && d < 6 && sees(n)) { sneakT += dt; if (sneakT > 2.6 && ready('sneak', id)) { sneakT = 0; voice(n, id, 'sneak'); faceP(n); act(n, kidOf(n) ? 'point' : 'crossArms', 2); } } else sneakT = 0;
  if (!p.crouch && p.spd < 0.15 && d < 2.6 && Math.abs(G.angDiff(p.face, Math.atan2(n.x - p.x, n.z - p.z))) < 0.4 && !Game.lookingAt) { if (stareId !== id) { stareId = id; stareT = 0; } stareT += dt; if (stareT > 9 && ready('stare', id)) { stareT = 0; voice(n, id, 'stare'); faceP(n); act(n, 'think', 2); } } else stareT = 0; }
function tick(dt) { clk += dt; for (let i = hops.length - 1; i >= 0; i--) { const q = hops[i], k = Math.min(dt, q.t); q.t -= dt; const W = Game.W(), v = q.m / (q.T || 0.34) * k; if (q.rot) q.n.face += q.rot / q.T * k; if (W.move) { q.n.col && (q.n.col.on = false); W.move(q.n, q.x * v, q.z * v, 0.3); q.n.col && (q.n.col.on = true); } if (q.t <= 0) hops.splice(i, 1); }
  if ((T -= dt) > 0) return; const e = 0.3 - T; T = 0.3; const s = S(); if (!s || Game.cineOn || (Game.inCave && Game.inCave()) || (G.Cine && G.Cine.on) || (G.UI && G.UI.busy()) || P().x > 1000 || (s.flags && s.flags.dream) || (G.DW && G.DW.on && G.DW.on())) return; look(Math.min(0.6, e)); }
const u0 = EP.update; EP.update = function (dt) { const r = u0 ? u0.apply(this, arguments) : undefined; if (Game.mode === 'play') try { tick(typeof dt === 'number' && dt < 0.2 ? dt : 1 / 60); } catch (e) { console.error('heed', e); } return r; };
H.SAY = SAY;
})(window.G);
