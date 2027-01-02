/* 약속의 길 — gameplay core: data, player, camera, time, farming, herds, gathering, crafting, market, quests */
'use strict';
(function (G) {
const { R, World, envAt, FX, Rig, HB, HBK, HBI, AB, humanoid, animHuman, animal, animAnimal, prop, GB, m4, m4trs, m4mul, clamp, lerp, smooth, angDiff, rng, hexRGB } = G;
const PI = Math.PI;
const Game = G.Game = {};
const PM = Game.pm = { b() { }, e() { }, n() { } }; // v17.1 P11 frame timing marks: empty unless the game is opened with ?perf=1 (js/perf.js swaps them in)
G.EP = G.EP || {};

// =================================================================== DATA
const ITEMS = {
  branch: { n: '나뭇가지', cat: 'mat', p: 1, ic: 'stick', c: '#8a6440' }, wood: { n: '통나무', cat: 'mat', p: 4, ic: 'log', c: '#7a5232' },
  stone: { n: '돌', cat: 'mat', p: 1, ic: 'stone', c: '#a8a090' }, reed: { n: '갈대', cat: 'mat', p: 1, ic: 'reed', c: '#7a9a4a' },
  clay: { n: '진흙', cat: 'mat', p: 1, ic: 'clay', c: '#9a6a4a' }, straw: { n: '짚', cat: 'mat', p: 1, ic: 'straw', c: '#d8c070' },
  wool: { n: '양털', cat: 'mat', p: 5, ic: 'wool', c: '#efe8da' }, thread: { n: '실', cat: 'mat', p: 12, ic: 'thread', c: '#e0d0b0' },
  cloth: { n: '모직 천', cat: 'good', p: 40, ic: 'cloth', c: '#b8946a' }, flax: { n: '아마', cat: 'crop', p: 5, ic: 'flax', c: '#7a9ab8' },
  linen: { n: '세마포', cat: 'good', p: 30, ic: 'cloth', c: '#f4efe2' }, brick: { n: '흙벽돌', cat: 'mat', p: 3, ic: 'brick', c: '#b07a4a' },
  olive: { n: '올리브', cat: 'crop', p: 2, ic: 'berry', c: '#6a7a3a' }, oil: { n: '올리브기름', cat: 'good', p: 16, ic: 'oil', c: '#c8a040' },
  fig: { n: '무화과', cat: 'food', p: 3, ic: 'berry', c: '#7a4a6a', stam: 25 }, milk: { n: '염소젖', cat: 'food', p: 4, ic: 'milk', c: '#f6f2ea', stam: 20 },
  cheese: { n: '치즈', cat: 'good', p: 16, ic: 'cheese', c: '#f0d890', stam: 50 },
  barley: { n: '보리', cat: 'crop', p: 4, ic: 'grain', c: '#d8b850' }, wheat: { n: '밀', cat: 'crop', p: 6, ic: 'grain', c: '#e0a83a' },
  lentil: { n: '렌틸콩', cat: 'crop', p: 5, ic: 'bean', c: '#c0603a' }, cucumber: { n: '오이', cat: 'crop', p: 7, ic: 'veg', c: '#5a8a3a' },
  onion: { n: '양파', cat: 'crop', p: 6, ic: 'veg', c: '#c89a6a' },
  bread: { n: '빵', cat: 'food', p: 12, ic: 'bread', c: '#d8a060', stam: 60 }, stew: { n: '붉은 팥죽', cat: 'food', p: 18, ic: 'bowl', c: '#b5402a', stam: 80 },
  rod: { n: '껍질 벗긴 가지', cat: 'mat', p: 2, ic: 'rod', c: '#f2ead8' }, hay: { n: '꼴', cat: 'mat', p: 2, ic: 'straw', c: '#c8b060' },
  grain: { n: '곡식 자루', cat: 'good', p: 20, ic: 'sack', c: '#d8c49a' }, oilFlask: { n: '기름병', cat: 'key', p: 0, ic: 'oil', c: '#c8a040' },
  meal: { n: '별미', cat: 'key', p: 0, ic: 'bowl', c: '#a86a3a' },
  s_barley: { n: '보리 씨앗', cat: 'seed', crop: 'barley', p: 2, ic: 'seed', c: '#d8b850' }, s_wheat: { n: '밀 씨앗', cat: 'seed', crop: 'wheat', p: 3, ic: 'seed', c: '#e0a83a' },
  s_lentil: { n: '렌틸콩 씨앗', cat: 'seed', crop: 'lentil', p: 2, ic: 'seed', c: '#c0603a' }, s_flax: { n: '아마 씨앗', cat: 'seed', crop: 'flax', p: 2, ic: 'seed', c: '#7a9ab8' },
  s_cucumber: { n: '오이 씨앗', cat: 'seed', crop: 'cucumber', p: 3, ic: 'seed', c: '#5a8a3a' }, s_onion: { n: '양파 씨앗', cat: 'seed', crop: 'onion', p: 3, ic: 'seed', c: '#c89a6a' },
};
const CROPS = {
  barley: { n: '보리', days: [1, 1, 1], y: [2, 3], sickle: true, seed: 's_barley', straw: 1 },
  wheat: { n: '밀', days: [1, 2, 1], y: [2, 4], sickle: true, seed: 's_wheat', straw: 1 },
  lentil: { n: '렌틸콩', days: [1, 1], y: [2, 3], seed: 's_lentil' },
  flax: { n: '아마', days: [1, 1, 1], y: [2, 3], seed: 's_flax' },
  cucumber: { n: '오이', days: [1, 1, 1], y: [2, 4], seed: 's_cucumber' },
  onion: { n: '양파', days: [1, 2], y: [2, 3], seed: 's_onion' },
};
const RECIPES = [
  { id: 'hoe', n: '괭이', tool: 'hoe', in: { branch: 2, stone: 1 }, d: '밭을 갈 수 있어요' },
  { id: 'staff', n: '목자의 지팡이', tool: 'staff', in: { branch: 2 }, d: '양 떼를 이끌 때 써요' },
  { id: 'umbrella', n: '잎사귀 우산', tool: 'umbrella', in: { branch: 1, reed: 2 }, d: '비 오는 날 펴면 젖지 않고, 뙤약볕도 가려 줘요' },
  { id: 'umbrellaG', n: '풀잎 우산', tool: 'umbrella', in: { herb: 4 }, d: '들풀을 엮어 만든 우산 · 비와 뙤약볕을 가려 줘요' }, // v16.9 also from grass
  { id: 'umbrellaS', n: '짚 우산', tool: 'umbrella', in: { straw: 3 }, d: '짚을 엮어 만든 우산 · 비와 뙤약볕을 가려 줘요' },
  { id: 'sickle', n: '낫', tool: 'sickle', in: { branch: 1, stone: 2 }, st: 'fire', d: '보리와 밀을 벨 수 있어요' },
  { id: 'axe', n: '손도끼', tool: 'axe', in: { branch: 2, stone: 3 }, st: 'fire', d: '나무를 베어 통나무를 얻어요' },
  { id: 'hammer', n: '돌망치', tool: 'hammer', in: { wood: 1, stone: 3 }, st: 'fire', d: '큰 바위를 깨뜨려 돌을 얻어요' },
  { id: 'shears', n: '양털 가위', tool: 'shears', in: { wood: 1, stone: 3 }, st: 'fire', d: '양털을 깎을 수 있어요' },
  { id: 'jar', n: '큰 항아리', tool: 'bigjar', in: { clay: 6 }, st: 'fire', d: '물을 20번 담을 수 있어요' },
  { id: 'rod', n: '껍질 벗긴 가지', out: { rod: 2 }, in: { branch: 3 }, d: '흰 무늬가 드러나게 껍질을 벗긴 가지 (창 30:37)' },
  { id: 'stew', n: '붉은 팥죽', out: { stew: 1 }, in: { lentil: 3, branch: 1 }, water: 1, st: 'fire', d: '렌틸콩으로 끓인 죽 (창 25:29)' },
  { id: 'bread', n: '밀빵', out: { bread: 2 }, in: { wheat: 2, branch: 1 }, water: 1, st: 'fire' },
  { id: 'bbread', n: '보리빵', out: { bread: 1 }, in: { barley: 3, branch: 1 }, water: 1, st: 'fire' },
  { id: 'cheese', n: '치즈', out: { cheese: 1 }, in: { milk: 3 } },
  { id: 'thread', n: '실', out: { thread: 1 }, in: { wool: 2 } },
  { id: 'cloth', n: '모직 천', out: { cloth: 1 }, in: { thread: 3 }, st: 'loom' },
  { id: 'linen', n: '세마포', out: { linen: 1 }, in: { flax: 3 }, st: 'loom' },
  { id: 'oil', n: '올리브기름', out: { oil: 1 }, in: { olive: 4 }, st: 'press' },
  { id: 'brick', n: '흙벽돌', out: { brick: 2 }, in: { clay: 2, straw: 1 }, d: '진흙과 짚을 섞어 볕에 말려요' },
  { id: 'hay', n: '꼴', out: { hay: 2 }, in: { straw: 2 }, d: '가축 먹이' },
  { id: 'grain', n: '곡식 자루', out: { grain: 1 }, in: { barley: 3 }, d: '곳간에 쌓을 곡식' },
  { id: 'grainW', n: '곡식 자루 (밀)', out: { grain: 1 }, in: { wheat: 2 } },
];
const TOOLS = { umbrella: '잎사귀 우산', hoe: '괭이', jar: '항아리', bigjar: '큰 항아리', sickle: '낫', axe: '손도끼', hammer: '돌망치', shears: '양털 가위', staff: '지팡이' };
const PATN = { plain: '흰', black: '검은', brown: '갈색', speckled: '점 있는', spotted: '아롱진', streaked: '얼룩무늬' };
const SPN = { sheep: '양', goat: '염소', cow: '소', camel: '낙타', donkey: '나귀' };
Object.assign(Game, { ITEMS, CROPS, RECIPES, TOOLS, PATN, SPN });

// =================================================================== STATE
let S = null, W = null, EP = null; Game.mode = 'title';
const P = { x: 0, z: 0, y: 0, vx: 0, vz: 0, vy: 0, face: 0, spd: 0, phase: 0, grounded: true, coyote: 0, jumpBuf: 0, sprint: false, stam: 100, exhausted: false, act: null, actT: 0, actDur: 0, actFire: null, fired: false, rig: new Rig(HB), mesh: null, look: null, carry: null, follow: [], limp: false, swim: false, lastStepPh: null };
const CAM = { yaw: 0, pitch: 0.28, dist: 6.2, tx: 0, ty: 0, tz: 0, x: 0, y: 0, z: 0, last: 0, fov: 1.0 };
const INPUT = { mx: 0, my: 0, cx: 0, cy: 0, act: false, actEdge: false, keys: {} };
const COARSE = (typeof matchMedia === 'function' && matchMedia('(pointer:coarse)').matches) || /[?&]coarse=1\b/.test(location.search); // ?coarse=1 makes a desktop behave like a phone (for testing)
const SET = { sens: 1, invert: false, autoCam: true, quality: COARSE ? 'mid' : 'high', dist: 1, view: 'shoulder', side: 'right', music: 0.6, sfx: 0.8, fps: '60' };
try { const sv = JSON.parse(localStorage.getItem('genesisSettings') || '{}'); Object.assign(SET, sv); if (!sv.fpsMig) { SET.fps = '60'; SET.fpsMig = 1; } } catch (e) { } // v18.12: the frame target is 60 by default (settings → 프레임 can still pick 자동 / 30)
{ const qm = /[?&]q=(low|mid|high)\b/.exec(location.search); if (qm) SET.quality = qm[1]; } // ?q=low|mid|high: force the quality for this visit (a crashed phone tab cannot reach the settings menu)
Game.P = P; Game.CAM = CAM; Game.INPUT = INPUT; Game.SET = SET;
Object.defineProperty(Game, 'UI', { get: () => G.UI }); Game.FX = FX; Game.angDiff = angDiff;
Game.saveSettings = () => { try { localStorage.setItem('genesisSettings', JSON.stringify(SET)); } catch (e) { } };
Game.S = () => S; Game.W = () => W; Game.EP = () => EP;

const inv = (k) => (S.inv[k] || 0);
const have = (k, n) => inv(k) >= (n || 1);
function give(k, n, quiet) { n = n || 1; S.inv[k] = inv(k) + n; S.stats.got[k] = (S.stats.got[k] || 0) + n; if (!quiet) G.UI.gain(k, n); }
function take(k, n) { n = n || 1; if (!have(k, n)) return false; S.inv[k] -= n; if (S.inv[k] <= 0) delete S.inv[k]; return true; }
function tool(k) { return !!S.tools[k]; }
function giveTool(k) { S.tools[k] = true; G.UI.toast(`도구를 얻었어요 · ${TOOLS[k]}` + (TOOL_PROP[k] && G.UI.firstLesson('holdTool') ? ' · 손 버튼으로 들고 내려놓아요' : '')); if (k === 'bigjar') S.jarMax = 20; }
const sfx = (n, o) => G.Audio && G.Audio.sfx(n, o); Game.sfx = sfx;
// 진동 (Android 등 navigator.vibrate 지원 기기; iOS 사파리는 지원하지 않아 조용히 무시). 설정 → 진동으로 끔.
const HAPTIC = { tap: 8, hit: 14, land: 18, thud: 32, hurt: [40, 30, 25], quest: [18, 50, 26] };
let hapT = 0;
const haptic = k => { if (SET.haptic === 'off' || !navigator.vibrate) return; const now = performance.now(); if (now - hapT < 60) return; hapT = now; try { navigator.vibrate(HAPTIC[k] || k); } catch (e) { } };
Game.haptic = haptic; G.haptic = haptic;
function silver(n) { S.silver = Math.max(0, S.silver + n); if (n > 0) { S.stats.earned += n; sfx('coin'); } G.UI.hud(); }
function stat(k, n) { S.stats[k] = (S.stats[k] || 0) + (n || 1); }
// one hand, one tool: S.hand is what the hero visibly carries (or null = empty-handed). What he is doing decides what may
// stay in it: see HANDS below.
const TOOL_PROP = { hoe: 'hoe', jar: 'jar', bigjar: 'jar', sickle: 'sickle', axe: 'axe', hammer: 'hammer', staff: 'staff', fishrod: 'fishrod' }; /* v18.21 the rod is held in the hand to fish */
/* v18.14 'weapon' = the weapon from the gear menu (sword, spear, sling…) held in the hand; some story moments keep the hands empty */
function handLock() { return !!(S && EP && EP.handLock && EP.handLock(S)); }
function hand() { if (!S || !S.hand || handLock()) return null; { const only = EP.handOnly && EP.handOnly(S); if (only && !only.includes(S.hand)) return null; } if (S.hand === 'weapon') return G.Combat && G.Combat.hasWeapon() ? 'weapon' : null; return tool(S.hand) ? S.hand : null; }
const handName = k => k === 'weapon' ? (G.Combat ? G.Combat.weaponName() : '무기') : TOOLS[k];
function hold(k, quiet = false) {
  if (k && (G.Phys && G.Phys.held || P.carry)) { G.UI.toast('들고 있는 것을 먼저 내려놓아요'); return false; } /* v18.35 two hands, one thing */
  if (k && EP.handOnly) { const only = EP.handOnly(S); if (only && !only.includes(k)) { G.UI.toast('지금은 항아리와 낫만 들 수 있어요'); return false; } }
  if (k && (k === 'weapon' ? !(G.Combat && G.Combat.hasWeapon()) : !tool(k))) return false; if (k && handLock()) { G.UI.toast('지금은 손에 아무것도 들 수 없어요'); return false; } const was = hand(); S.hand = k || null;
  if (!quiet && S.hand !== was) { G.UI.toast(S.hand ? `손에 들었어요 · ${handName(S.hand)}` : `내려놓았어요 · ${handName(was) || '도구'}`); sfx('pickup', { pitch: S.hand ? 1.1 : 0.8 }); }
  G.UI.hud(); return true;
}
Object.assign(Game, { inv, have, give, take, tool, giveTool, silver, stat, hand, hold, handName, handLock, TOOL_PROP });
/* v59 할 일이 손을 고른다. 하는 일(동작 · 몸짓 · 손일의 이름) → 그동안 손에 남아도 되는 도구. 도구로 하는 일만 적는다.
   Work that brings its own tool (an action's `prop`) keeps that tool and nothing else. Whatever is not listed needs free hands (a lamp,
   dishes, dough, a letter, a door, an animal, a load, the reins, a meal, a scene …): the tool is put away by itself, without a word, before the
   first picture of it, and the hands stay empty afterwards. A tool taken up for the work itself (괭이 · 도끼 · 낫 · 항아리 …) stays while the next
   thing in front of him needs it too, then goes back. All of it happens in one place, handsTick(), just before he is drawn. */
const HANDS = Game.HANDS = {
  hoe: ['hoe'], chop: ['axe'], mine: ['hammer', 'axe'], harvest: ['sickle'], fish: ['fishrod'], cast: ['fishrod'],
  water: ['jar', 'bigjar'], drawWater: [], sipBucket: [], drink: ['jar', 'bigjar'],
  look: '*', lookAround: '*', nod: '*' };
let heldLast = null, stowing = null, frameN = 0; // what was in his fist on the last drawn frame; a tool on its way to his back
const LABOR_KEEP = { hoe: ['hoe'], axe: ['axe'], mallet: ['hammer'], fend: ['staff'] }; // hand tasks of js/labor.js that are done WITH the tool he holds
const NO_TOOL = [], GEAR_TOOL = { staff: 1, weapon: 1, torch: 1 }; // (gear a traveller has in his hand while he walks, climbs or crosses water; the rest are work tools)
let workT = null; // the tool he took up for the work: { k, t }
const toolsOf = prop => Object.keys(TOOL_PROP).filter(k => TOOL_PROP[k] === prop);
/* the tools that may stay in the hand for this ('*' = whatever he holds) */
Game.handsFor = (act, prop) => { const own = prop ? toolsOf(prop) : NO_TOOL; return own.length ? own : HANDS[act] || NO_TOOL; };
/* put the tool away by himself, without a word */
function freeHands() { workT = null; if (!S || !S.hand) return false; if (heldLast && heldLast.f === frameN && !(G.Cine && G.Cine.on)) stowing = { mesh: heldLast.mesh, m: heldLast.m.slice(), t: 0 }; /* (put away in a short motion, not a pop) */ S.hand = null; sfx('pickup', { pitch: 0.75, vol: 0.22 }); G.UI.hud(); return true; }
/* take up the tool the work needs (an axe at a tree, the jar at a well): it goes back by itself when the work is done */
function takeUp(prop) { const ks = toolsOf(prop); if (ks.includes(S.hand)) { if (workT) workT.t = 0; return true; } const k = ks.find(q => q === 'jar' ? !tool('bigjar') && tool(q) : tool(q)); if (!k || handLock()) return false;
  const only = EP.handOnly && EP.handOnly(S); if (only && !only.includes(k)) return false; S.hand = k; workT = { k, t: 0 }; G.UI.hud(); return true; }
Object.assign(Game, { freeHands, takeUp });
function handsTick(dt) {
  if (!S || Game.mode !== 'play') return; const film = !!(G.Cine && G.Cine.on);
  if (P.atk || P.atkPose || P.dodgeT > 0 || P.staffGuard || P.knock || P.stag || P.roll || P.downed || P.magnet || (G.Sling && G.Sling.on)) return; // a fight has its own hands
  const prop = P.act ? P.actProp : P.holdProp; if (prop && !film && toolsOf(prop).length && !P.ride) { if (!takeUp(prop) && S.hand) freeHands(); return; }
  if (prop && !film && !P.ride && S.hand) { freeHands(); return; } // a thing that is no tool is in his hands (a lamp, a bowl, a letter): they are full
  if (G.Labor && G.Labor.on && S.hand) { const q = G.Labor.q, keep = q && LABOR_KEEP[q.kd]; if (!keep || !keep.includes(S.hand)) freeHands(); return; } // a hand task: both hands on the work, and empty afterwards
  const k = S.hand; if (!k) { workT = null; return; }
  if (!hand()) { S.hand = workT = null; G.UI.hud(); return; } // (taken from him, or not allowed here)
  let ok = true; const gear = GEAR_TOOL[k];
  if (film) ok = gear; // between two scenes the work tools are put down
  else if (P.carry || P.board || (G.Phys && G.Phys.held) || (G.Trap && G.Trap.held) || P.sleeping) ok = false;
  else if (P.ride || (S.q && S.q.riding)) ok = k === 'weapon';
  else if (P.climb || P.swim) ok = gear;
  else if (k === 'torch' && inCave()) ok = true; // in the dark the light comes along
  else { const act = P.act || (P.emote && P.emote.k) || (P.sit || P.kneel ? 'rest' : null); if (act) { const may = Game.handsFor(act); ok = may === '*' || may.includes(k); if (ok && workT) workT.t = 0; } }
  if (!ok) { freeHands(); return; }
  if (workT) { if (workT.k !== k) workT = null; else if (!P.act && !P.emote && !G.UI.busy()) { // the work is over when nothing near needs the tool any more; a jar with water in it is carried to where it is wanted
    const c = ctx, need = c && !c.disabled && c.prop && toolsOf(c.prop).includes(k), full = TOOL_PROP[k] === 'jar' && S.water > 0; workT.t = need ? 0 : workT.t + dt; if (workT.t > (full ? 40 : 2.6)) freeHands(); } }
}

// =================================================================== FEATURES (opened one by one as the story goes on)
/* Systems such as hunger, cold, building, riding or buying animals start hidden and are unlocked by the episode
   (EP.featAt = { feature: stepId }, or Game.unlockFeat from a story hook). A small card introduces each one. */
const FEATS = Game.FEATS = {
  surv: { n: '배고픔', ic: 'bread', d: '일하고 걸으면 배가 고파져요. 가방이나 왼쪽 위 빵 표시를 눌러 먹을 것을 드세요.' },
  warm: { n: '체온', ic: 'fire', d: '밤과 비바람에는 몸이 식어요. 모닥불 곁이나 장막 안에서 몸을 녹이세요. 털겉옷을 지으면 덜 추워요.' },
  build: { n: '짓기', ic: 'hammer', d: '메뉴 → 만들기 → 짓기에서 모닥불과 움막을 원하는 곳에 지을 수 있어요.' },
  build2: { n: '집과 농장 짓기', ic: 'house', d: '이제 장막과 흙벽돌 집, 가축 우리, 밭, 우물, 마구간까지 지을 수 있어요.' },
  herd2: { n: '내 가축', ic: 'wool', d: '내 우리를 지으면 가축 상인에게 양과 염소, 소를 사서 직접 키울 수 있어요.' },
  ride: { n: '탈것', ic: 'donkey', d: '나귀나 낙타 곁에서 A를 누르면 올라타요. 달리기 버튼으로 빨리 달리고, 왼쪽 아래 버튼으로 내려요.' },
  ride2: { n: '함께 타기', ic: 'donkey', d: '탈것에 탄 채 가족에게 가까이 가면 뒤에 태울 수 있어요.' },
};
Game.feat = k => !!(S && ((S.feat && S.feat[k]) || (EP && EP.featAll)));
Game.unlockFeat = function (k, quiet) {
  if (!S) return false; S.feat = S.feat || {}; if (S.feat[k]) return false; S.feat[k] = S.day; if ((k === 'hunt' || k === 'build') && S.step && S.step[0] === 'p') quiet = true; /* v18.38 no cards about hunting and building in the first minutes */
  const f = (EP && EP.featText && EP.featText[k]) || FEATS[k]; if (!quiet && f && G.UI.featCard) G.UI.featCard(k, f);
  if (EP && EP.onFeat) EP.onFeat(k, S, Game, quiet); G.UI.hud && G.UI.hud(); return true;
};
let ordOf = null, ordL = null; Game.stepOrder = () => { if (Game.mode !== 'play') return Object.keys(EP.steps); if (ordOf !== EP.steps) { ordOf = EP.steps; ordL = Object.keys(ordOf); } return ordL; }; /* v48 one list, made once: some forty places asked for it in every frame */
function featCheck(quiet) { const at = EP.featAt; if (!at || !S) return; const order = Game.stepOrder(), i = order.indexOf(S.step); for (const k in at) { const j = order.indexOf(at[k]); if (j >= 0 && i >= j) Game.unlockFeat(k, quiet); } }
Game.featCheck = featCheck;
// other modules add interaction candidates here: fn(S, Game) -> [{ d, label, x, z, y, use, key }]
Game.CTX = []; Game.CTX.far = f => { f.far = 1; Game.CTX.push(f); }; /* (far: also offered in a land overseas) */

function newState(ep) {
  return {
    v: 2, ep: ep.id, step: ep.start.step, flags: {}, q: {}, day: 1, time: ep.start.time || 7, weather: 'clear',
    player: { x: ep.start.x, z: ep.start.z, face: ep.start.face || 0 }, silver: ep.start.silver || 0,
    inv: Object.assign({}, ep.start.inv || {}), tools: Object.assign({}, ep.start.tools || {}), water: 0, jarMax: 12, seedSel: null,
    plots: {}, nodes: {}, herds: {}, built: {}, unlocked: {}, npcPos: {}, outfit: ep.start.outfit || 'default', feat: {}, surv: { food: 90, warm: 100 }, bld: [], mounts: [],
    stats: { got: {}, harvest: {}, crafted: {}, sold: 0, earned: 0, tilled: 0, planted: 0, watered: 0, sheared: 0, milked: 0, born: 0 }
  };
}

Game.newState = ep => newState(ep); /* v18.24 (the title builds the cart test slot from it) */
// =================================================================== LOAD / SAVE
/* v18.23 three save slots: slot 1 keeps the old key (old saves stay in slot 1), slots 2 and 3 add '#2' / '#3'. Game.slot is the slot being played (remembered in genesisSlot) and every save goes there. */
Game.slot = (() => { try { return +localStorage.getItem('genesisSlot') || 1; } catch (e) { return 1; } })();
const KEY = (id, slot) => 'genesisSave_' + id + ((slot || Game.slot) > 1 ? '#' + (slot || Game.slot) : '');
Game.saveKey = KEY;
Game.setSlot = n => { Game.slot = n; try { localStorage.setItem('genesisSlot', String(n)); } catch (e) { } };
Game.readSlot = (id, n) => { try { return JSON.parse(localStorage.getItem(KEY(id, n)) || 'null'); } catch (e) { return null; } };
Game.hasSave = (id, n) => { try { return !!localStorage.getItem(KEY(id, n)); } catch (e) { return false; } };
Game.save = function (quiet) { if (!S || Game.mode !== 'play') return; S.player = { x: P.x, z: P.z, face: P.face }; if (inCave()) G.Caves?.savePosition(S.player); S.savedAt = Date.now(); if (G.Ride) G.Ride.save(); const put = () => localStorage.setItem(KEY(S.ep), JSON.stringify(S)); /* v59 no room: pictures and old chapter copies make way (js/steady.js), and he is told when even that does not help */
  let ok = true; try { put(); } catch (e) { ok = !!(G.Steady && G.Steady.room && G.Steady.room(put)); if (!ok) { console.warn(e); if (quiet && G.Steady && G.Steady.full) G.Steady.full(); } } if (!quiet) G.UI.toast(ok ? '저장했어요' : '저장하지 못했어요 · 저장 공간이 부족해요'); };
Game.deleteSave = (id, n) => { try { localStorage.removeItem(KEY(id, n)); } catch (e) { } };

// =================================================================== WORLD SETUP
const ENT = { npcs: {}, animals: [], nodes: [], nodeSets: {}, plotsDirty: true, soilMesh: null, cropSets: {}, sites: [], specials: [], dyn: [], props: {} };
Game.ENT = ENT;
const meshCache = Game.meshCache = {}; /* v50 js/steady.js lets go of the people's detailed meshes that have not been drawn for a while */
function lookMesh(look, lod) { const k = JSON.stringify(look) + '|L' + (lod || 0); if (!meshCache[k]) meshCache[k] = (R.meshIdx || R.mesh)(humanoid(look, lod || 0)); return meshCache[k]; }
/* NPC meshes are built lazily by distance (detailed < 11 m, medium < 32 m, far beyond) and at most one detailed build per
   frame, so a crowded camp never stalls the first frames; until a finer mesh exists the coarser one is drawn */
let meshBudget = 0;
/* v17.2 P12: detailed people (LOD 0 ≈ 37 ms, LOD 1 ≈ 11 ms on a fast laptop, several times that on a phone) are built in a Web Worker
   (js/meshworker.js) instead of on the main thread, and are asked for early (LOD 0 from 24 m, LOD 1 from 50 m) so they are ready by the
   time someone walks up. Until a finer mesh is ready the coarser one is drawn, as before. Without a worker (file://, ?mw=0, an error)
   the old one-build-per-frame path is used. Game.mw holds the counters (also in the ?perf=1 report). */
const MW = Game.mw = { ok: false, w: null, up: false, q: [], pend: new Map(), busy: 0, frame: 0, done: 0, ms: 0, fail: 0 };
function mwPump() {
  if (MW.ok && MW.q.length && !MW.w) mwWake();
  while (MW.ok && MW.up && MW.busy < 2 && MW.q.length) {
    let bi = -1, bs = 1e9; for (let i = 0; i < MW.q.length; i++) { const r = MW.q[i], s = (MW.frame - r.hot < 12 ? 0 : 1000) + r.d; if (s < bs) { bs = s; bi = i; } }
    const r = MW.q.splice(bi, 1)[0]; r.t0 = performance.now(); r.sent = true; MW.busy++; MW.w.postMessage({ key: r.key, look: r.look, lod: r.lod });
  }
}
function mwAsk(key, look, lod, d, hot) {
  let r = MW.pend.get(key); if (!r) { r = { key, look, lod, d, hot: -99, sent: false }; MW.pend.set(key, r); MW.q.push(r); }
  if (d < r.d || !r.sent) r.d = d; if (hot) r.hot = MW.frame; mwPump();
}
/* v59 a worker that has nothing to do still holds 20–35 MB (the scripts it read, the pieces it sorted). Both are started by the first thing asked of them and closed after a while without work. */
const WK = typeof Worker === 'undefined' || location.protocol === 'file:' || /[?&]mw=0\b/.test(location.search) ? null : n => { const s = document.querySelector('script[src*="js/' + n + '.js"]'); return s && s.src; };
const workerURL = core => new URL('meshworker.js', core).href + (core.match(/\?.*$/) || [''])[0];
MW.ok = !!(WK && WK('core') && WK('models'));
function mwRest() { if (MW.pend.size || !MW.w) return; MW.w.terminate(); MW.w = null; MW.up = false; MW.busy = 0; }
function mwWake() {
  try {
    const core = WK('core'), models = WK('models'), w = MW.w = new Worker(workerURL(core)); MW.up = false;
    w.onmessage = e => { const m = e.data; if (w !== MW.w) return;
      clearTimeout(MW.nap); MW.nap = setTimeout(mwRest, 30000);
      if (m.ready) { MW.up = true; mwPump(); return; }
      const r = MW.pend.get(m.key); MW.pend.delete(m.key); MW.busy = Math.max(0, MW.busy - 1);
      if (m.err || !r) { if (m.err && ++MW.fail > 3) { MW.ok = false; console.warn('mesh worker off:', m.err); } }
      else { const pm = meshCache[m.key] = R.meshWelded(m, m.bs); pm.person = true; pm.use = MW.frame; pm.bytes = m.verts.byteLength + m.ind.byteLength; MW.done++; MW.ms += performance.now() - r.t0; }
      mwPump(); };
    w.onerror = e => { MW.ok = false; console.warn('mesh worker failed', e && e.message); };
    w.postMessage({ init: 1, core, models });
  } catch (e) { MW.ok = false; }
}
/* v17.3 P13: static chunks are sorted into cells (see R.applyCells) by a second worker, so the one that builds people is never kept waiting. */
const CW = Game.cw = { w: null, id: 0, pend: new Map(), done: 0 };
Game.cellAsk = function (m, g) {
  if (g.length < 6000 * 33 || !cwWake()) return; const data = g, id = ++CW.id; CW.pend.set(id, m); CW.w.postMessage({ cell: id, data, C: 12, gs: R.lodDist ? R.lodGs : 0, q16: R.q16 && !m.leaf }, [data.buffer]);
};
Game.cellAskBlocks = function (m, q) { // v18.12 same as cellAsk, but the chunk is sent as the blocks it was built in
  if (q.n < 6000 * 33 || !cwWake()) return false; const id = ++CW.id; CW.pend.set(id, m); CW.w.postMessage({ cell: id, blocks: q.blocks, C: 12, gs: R.lodDist && !m.leaf ? R.lodGs : 0, q16: R.q16 && !m.leaf }, q.blocks.map(b => b.buffer)); return true;
};
function cwWake() {
  if (CW.w) return true; if (CW.off || !WK || !WK('core')) return false;
  try { const w = CW.w = new Worker(workerURL(WK('core')));
    w.onmessage = e => { const r = e.data, m = CW.pend.get(r.cell); CW.pend.delete(r.cell); if (m && r.out) { R.applyCells(m, r.out, r.cells, r.lod, r.q); CW.done++; }
      clearTimeout(CW.nap); CW.nap = setTimeout(() => { if (CW.pend.size || !CW.w) return; CW.w.terminate(); CW.w = null; }, 4000); }; /* (the whole land is sorted: the worker and all it still held go) */
    w.onerror = () => { CW.off = true; CW.w = null; }; return true; } catch (e) { CW.off = true; CW.w = null; return false; }
}
function npcLook(n) {
  if (n.meshLook && n.meshLookOf === n.d.look) return n.meshLook;
  const look = n.meshLook = { ...n.d.look, faceSeed: n.d.faceId || n.id };
  n.meshLookOf = n.d.look;
  n.meshLookKey = JSON.stringify(look);
  n.meshes = [];
  return look;
}
function npcMesh(n, d) {
  if (n.d.animal) return n.mesh;
  const look = npcLook(n), key = n.meshLookKey, M = n.meshes || (n.meshes = []), want = d < 11 ? 0 : d < 32 ? 1 : 2;
  if (MW.ok) { // ask early: the mesh for the level this person is about to need
    const pre = d < 24 ? 0 : d < 50 ? 1 : 2;
    if (pre < want && !(n.pfLook === look && n.pfLv <= pre)) { n.pfLook = look; n.pfLv = pre; const kp = key + '|L' + pre; if (!meshCache[kp]) mwAsk(kp, look, pre, d, false); }
  }
  for (let l = 0; l < 2; l++) if (M[l] && M[l].freed) { M[l] = null; n.pfLook = null; }
  if (!M[want]) { const k = key + '|L' + want;
    if (meshCache[k]) M[want] = meshCache[k];
    else if (want === 2 || (!MW.ok && meshBudget > 0)) { if (want < 2) meshBudget--; M[want] = lookMesh(look, want); }
    else if (MW.ok) mwAsk(k, look, want, d, true); }
  for (let l = want; l <= 2; l++) if (M[l]) { M[l].use = MW.frame; return M[l]; } for (let l = want - 1; l >= 0; l--) if (M[l]) { M[l].use = MW.frame; return M[l]; }
  return (M[2] = lookMesh(look, 2));
}
Game.npcMesh = npcMesh;
function animalMesh(sp, pat, extra) { const k = sp + ':' + pat + ':' + (extra ? JSON.stringify(extra) : ''); if (!meshCache[k] && G.Beast) meshCache[k] = G.Beast.mesh(sp, Object.assign({ pattern: pat }, PATCOL(sp, pat), extra || {})); /* v31 sculpted animals (beasts.js) */ if (!meshCache[k]) meshCache[k] = (R.meshIdx || R.mesh)(animal(sp, Object.assign({ pattern: pat, seed: (k.length * 131) % 997 + 3 }, PATCOL(sp, pat), extra || {})).gb); meshCache[k].species = sp; return meshCache[k]; }
function PATCOL(sp, pat) {
  if (sp === 'sheep') return pat === 'black' ? { wool: 0x5a4c44, face: 0x4a3e38 } : pat === 'brown' ? { wool: 0x8a5a3a, face: 0x6a4a32 } : {};
  if (sp === 'goat') return pat === 'brown' ? { hide: 0x7a5232 } : pat === 'plain' ? (G.Beast ? { hide: 0x6a5a4e } : { hide: 0x2e2622 }) : {};
  return {};
}
function propMesh(k) { if (!meshCache['p:' + k]) meshCache['p:' + k] = R.mesh(prop(k)); return meshCache['p:' + k]; }
Game.lookMesh = lookMesh; Game.animalMesh = animalMesh; Game.propMesh = propMesh;

Game.start = function (epId, fresh, preview) {
  /* v18.12: pressing 시작하기 / 이어하기 used to build the whole world a second time (the title already has it), which doubled the memory peak
     and the wait. When the title's world is for the same story and was built from the same state (a saved game is read again; a new game
     only when the title had none either), it is kept and only the people, pens and state are set up again. ?reuse=0 turns this off. */
  const sameEp = W && Game.worldEp === epId && Game.worldPreview && !preview && Game.worldSlot === Game.slot && !/[?&]reuse=0\b/.test(location.search); /* (a world built for another slot's save is not reused) */
  EP = G.EP[epId]; Game.mode = 'loading'; Game.preview = !!preview;
  let saved = null; if (!fresh) { try { saved = JSON.parse(localStorage.getItem(KEY(epId)) || 'null'); } catch (e) { } }
  const reuse = sameEp && (saved && saved.v === 2 ? Game.worldSaved : !Game.worldSaved);
  if (W && !reuse) Game.dispose();
  else if (W) { for (const n of ENT.nodes) if (n.col) n.col.on = false; for (const k in ENT.npcs) { const n = ENT.npcs[k]; if (n && n.col) n.col.on = false; } for (const s of ENT.sites || []) { if (s._col) s._col.on = false; for (const q of s._parts || []) { q.on = false; if (q.col) q.col.on = false; } } for (const k in ENT.cropSets) R.free(ENT.cropSets[k]); ENT.cropSets = {}; if (ENT.soilMesh) R.free(ENT.soilMesh); ENT.soilMesh = null; ENT.dyn.forEach(d => d.own && R.free(d.mesh)); ENT.dyn = []; ENT.animals = []; ENT.nodes = []; }
  S = saved && saved.v === 2 ? saved : newState(EP);
  // world
  { const lm = /[?&]lod=(\d+)\b/.exec(location.search); R.lodDist = lm ? +lm[1] : (COARSE ? 48 : 110); /* v24 desktops too, from 110 m (deep in the haze) */ R.lodGs = 0.8; } // v18.9 far LOD (phones): cells beyond 75 m are drawn simplified; ?lod=0 off, ?lod=70 on desktop
  { const tm = /[?&]trees=(hi|lo)\b/.exec(location.search); G.treeLod = tm ? (tm[1] === 'lo' ? 1 : 0) : (COARSE && SET.quality !== 'high' ? 1 : 0); } // v18.6 tree detail (phones: lighter)
  if (!reuse) {
    if (window.__bc) __bc('terrain'); W = new World(EP.spec); W.buildTerrain();
    if (window.__bc) __bc('build'); G.POOLS = []; EP.build(W, Game); W.poolBase = G.POOLS; W.pools = poolMesh(G.POOLS); G.POOLS = [];
    if (window.__bc) __bc('statics'); W.finishStatics();
    Game.worldEp = epId; Game.worldPreview = !!preview; Game.worldSaved = !!(saved && saved.v === 2); Game.worldSlot = Game.slot;
  } else { Game.worldPreview = false; if (window.__bc) __bc('reuse'); }
  // nodes
  buildNodeSets();
  // npcs
  if (window.__bc) __bc('npcs'); ENT.npcs = {}; for (const d of EP.npcs) addNPC(d);
  // pens, sites (player-built pens, fields and stations join the episode's lists first)
  if (G.Build) G.Build.attach(S, W);
  for (const pen of EP.pens || []) { if (!S.herds[pen.id]) S.herds[pen.id] = { list: (pen.init || []).map(a => a.slice()), trough: pen.trough0 || 0, hay: 0, rods: 0, joy: 0, woolDays: 0, milk: false, wool: false }; }
  for(const p of EP.pens||[])stockRack(p,S.herds[p.id]);
  refreshAnimals();
  ENT.sites = EP.sites || []; ENT.specials = EP.specials || []; ENT.dyn = []; for (const s of ENT.sites) s._col = s._parts = null;
  for (const s of ENT.sites) if (S.built[s.id]) applySiteFx(s);
  buildSiteMeshes();
  ENT.plotsDirty = true;
  G.JumpMotion.cancel(P);
  G.Continuity?.reset(P);
  P.x = S.player.x; P.z = S.player.z; P.face = S.player.face; P.y = W.heightAt(P.x, P.z); P.vx = P.vz = P.vy = 0; P.stam = 100; P.follow = []; P.carry = P.holdProp = P.actProp = null; if (G.Chore) G.Chore.on = null; P.act = null; P.actFn = null; P.emote = P.petTarget = P.farewell = null; if (G.Chem) G.Chem.torchT = S.hand === 'torch' ? 90 : 0; if (S.flags) S.flags.handBack = undefined; if (S.hand && !GEAR_TOOL[S.hand]) S.hand = null; workT = null; /* v18.34 nothing carried over from the game before; a saved torch is lit. v59 a work tool is not (the vizier went about the land for years with a clay jar in his hand) */
  { /* w1 a saved place that lies inside a thing (the houses grew, a jar was turned) is left at once: beside it, never in it */
    const q = { x: P.x, z: P.z }, free = (x, z) => { const k = { x, z }; W.collide(k, 0.34, W.heightAt(x, z)); return Math.hypot(k.x - x, k.z - z) < 0.02; };
    if (!(S.flags && S.flags.inHouse) && !free(q.x, q.z)) { const k = { x: q.x, z: q.z }; for (let i = 0; i < 4; i++) W.collide(k, 0.36, P.y); let got = free(k.x, k.z) && Math.hypot(k.x - q.x, k.z - q.z) < 1.6 ? k : null;
      for (let R = 0.4; !got && R < 3.2; R += 0.35) for (let i = 0; i < 12 && !got; i++) { const x = q.x + Math.sin(i * PI / 6) * R, z = q.z + Math.cos(i * PI / 6) * R; if (free(x, z) && (!W.ray || W.ray(q.x, P.y + 1.9, q.z, x, P.y + 1.9, z) >= 1)) got = { x, z }; }
      if (got) { P.x = got.x; P.z = got.z; P.y = W.heightAt(P.x, P.z); } } }
  setOutfit(S.outfit);
  if (G.Combat) G.Combat.reset(S); if (G.Vitals) G.Vitals.reset(); if (G.Phys) G.Phys.reset(); if (G.Loot) G.Loot.reset(); if (G.Lock) G.Lock.reset(); if (G.Life) G.Life.reset(); if (G.Ride) G.Ride.reset(S); if (G.NpcAI) G.NpcAI.reset(S); Q.firstFrame = true; Game.refreshLook();
  CAM.yaw = P.face + PI; CAM.pitch = camCfg().pRest; snapCam();
  if (!R.grass) R.grassInit(COARSE ? 8000 : 15000, 44); /* v29 one buffer big enough for every quality */
  if (window.__bc) __bc('quality'); Game.applyQuality();
  if (preview) { Game.mode = 'title'; S.time = EP.titleTime || 17.2; { const ts = document.getElementById('tSub'); if (ts) ts.hidden = true; } Game.titleHero = false; if (EP.onLoad) EP.onLoad(S, Game); return; }
  Game.mode = 'play';
  G.UI.enterGame();
  if (EP.onLoad) EP.onLoad(S, Game);
  Game.go(S.step, true); featCheck(true);
  if (fresh && EP.opening && G.Opening && !S.flags.opened) { G.Opening.play(EP.opening, S, Game); setTimeout(() => { if (Game.S() === S) S.flags.opened = 1; }, 4000); } /* v18.34 (a tab closed in the first seconds shows the opening again) */
};
/* v18.24 garden pools: every pool the episode built leaves its four water corners in G.POOLS; they become one water mesh (a 1 m grid, for the ripples) */
function poolMesh(list) { if (!list || !list.length) return null; const d = []; const v = p => d.push(p[0], p[1], p[2], 0, 1, 0, 1, 1, 1, 0, 0);
  for (const [a, b, c, e] of list) { const nu = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[2] - a[2]))), nv = Math.max(1, Math.round(Math.hypot(e[0] - a[0], e[2] - a[2])));
    const at = (u, w) => [0, 1, 2].map(k => a[k] + (b[k] - a[k]) * u + (e[k] - a[k]) * w);
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const u0 = i / nu, u1 = (i + 1) / nu, w0 = j / nv, w1 = (j + 1) / nv; v(at(u0, w0)); v(at(u1, w0)); v(at(u1, w1)); v(at(u0, w0)); v(at(u1, w1)); v(at(u0, w1)); } }
  const m = R.mesh(new Float32Array(d)); m.pl = list.filter(q => Math.max(q[0][1], q[1][1], q[2][1], q[3][1]) - Math.min(q[0][1], q[1][1], q[2][1], q[3][1]) < 0.1).map(q => [Math.min(q[0][0], q[1][0], q[2][0], q[3][0]), Math.min(q[0][2], q[1][2], q[2][2], q[3][2]), Math.max(q[0][0], q[1][0], q[2][0], q[3][0]), Math.max(q[0][2], q[1][2], q[2][2], q[3][2]), q[0][1]]); /* v70 where each lies (js/core.js mirrorFind) */ return m; }
/* v59 water that comes and goes with the story (a channel that was cleared): more quads in the same water mesh. Game.poolExtra(key, [[a, b, c, e], …] | null) */
Game.poolExtra = function (key, quads) { if (!W) return; const X = W.poolX || (W.poolX = {}); if (quads && quads.length) X[key] = quads; else if (X[key]) delete X[key]; else return; let L = (W.poolBase || []).slice(); for (const k in X) L = L.concat(X[k]); const old = W.pools; W.pools = poolMesh(L); if (old) R.free(old); };
Game.dispose = function () {
  painted=null;
  if (!W) return; W.terrain.forEach(R.free); if (W.gIdx) for (const e of W.gIdx.values()) R.gl.deleteBuffer(e.b); if (W.pools) R.free(W.pools); W.statics.forEach(R.free); if (W.flora) W.flora.forEach(R.free); if (W.water) R.free(W.water.mesh);
  for (const k in ENT.nodeSets) R.free(ENT.nodeSets[k]); ENT.nodeSets = {}; for (const k in ENT.cropSets) R.free(ENT.cropSets[k]); ENT.cropSets = {};
  if (ENT.soilMesh) R.free(ENT.soilMesh); ENT.soilMesh = null; ENT.dyn.forEach(d => d.own && R.free(d.mesh)); ENT.dyn = [];
  R.gl.deleteTexture(W.heightTex); R.gl.deleteTexture(W.colTex); W = null; ENT.animals = []; ENT.nodes = [];
};
Game.applyQuality = function () {
  const q = SET.quality, lowSh = G.GFX && G.GFX.on && G.GFX.lowSh ? 768 : 0; R.shadowOne = q === 'low'; R.setShadow(q === 'high' ? 2048 : q === 'mid' ? 1024 : lowSh); // v64 the lowest tier keeps a small shadow map read with one tap (G.GFX.lowSh = 0: none, as before)
  R.setFarK(PERF.farMax = (/[?&]far=(\d(?:\.\d+)?)\b/.exec(location.search) || [])[1] ? +RegExp.$1 : (COARSE ? (q === 'high' ? 0.85 : q === 'mid' ? 0.7 : 0.6) : 1)); // v18.6 phone draw distance (?far=1 for the old one)
  R.cloudLo = COARSE; R.waterLite = COARSE && q !== 'high' && !/[?&]wlite=0\b/.test(location.search); R.cloudSh = R.skyOn && q !== 'low' ? 1 : 0; // v18.3 P10: cloud shadows (a little noise per pixel) are off on the lowest quality, as are shadows; ?sky=0 turns the whole new sky/fog look off
  if (R.grass) { R.grass.n0 = Math.min(R.grass.max, q === 'high' ? (COARSE ? 8000 : 15000) : q === 'mid' ? (COARSE ? 4600 : 9000) : 0); R.grass.n = PERF.lod < 1 ? Math.round(R.grass.n0 * (0.45 + 0.55 * (PERF.lod - 0.55) / 0.45)) : R.grass.n0; } // v26 n0: the quality's count (never past the buffer: a phone switched 중간 → 높음 asked for 5500 of 5000 and drew no grass at all); n: thinned by the distance detail
  Game.dpr = Math.min(window.devicePixelRatio || 1, q === 'high' ? (COARSE ? 1.65 : 2) : q === 'mid' ? (COARSE ? 1.5 : 1.5) : COARSE ? 1.15 : 1); /* v37 (phones: was 1.25 / 1) */
  if (R.post) { R.post.level = q === 'low' ? 0 : q === 'mid' && COARSE ? 1 : 2; R.post.msaa = q === 'high' ? (COARSE ? 2 : 4) : COARSE ? 0 : 4; if (q === 'low') R.post.drop(); } // v29 js/post.js
  if (R.mirSet) { const m = /[?&]mirror=([\d.]+)/.exec(location.search), t = q === 'low' ? [0, 1, 0, 0] : COARSE ? (q === 'high' ? [0.42, 1, 85, 20] : [0.36, 2, 70, 15]) : q === 'high' ? [0.5, 1, 120, 30] : [0.42, 1, 100, 24]; R.mirSet(m ? +m[1] : t[0], t[1], t[2], t[3]); } // v70 what lies mirrored on the water (?mirror=0 turns it off)
  G.UI.resize && G.UI.resize();
};
Game.snapCam = () => snapCam(); // A dissolve must contain the last delivered picture. Running render(0)
  // here used to animate the newly staged actors from the walking camera.
let painted=null;
Game.replayFrame=()=>{
  if (!painted || painted.state!==S || painted.world!==W || painted.mode!=='play') return false;
  if(!R.post?.replay?.())R.render(scene,G.UI.cw,G.UI.ch);
  return true;
};
function snapCam() { CAM.tx = P.x; CAM.ty = P.y + camCfg().piv; CAM.tz = P.z; updateCamera(0, true); }
/* the picture the walking camera would show if he stood at (x, z) looking that way: a film can end exactly where play goes on (js/life.js shot.home) */
Game.playView = function (x, z, face) { if (!W || !S || (S.q && S.q.riding) || P.ride) return null; const c0 = Object.assign({}, CAM), p0 = [P.x, P.y, P.z, P.face, P.indoor], g0 = [Game.cineCam, Game.camBlend, Game.cineOn]; let r = null;
  try { P.x = x; P.z = z; P.y = W.heightAt(x, z); if (face !== undefined) P.face = face; Game.cineCam = null; Game.camBlend = null; Game.cineOn = false; CAM.yaw = P.face + PI; CAM.pitch = camCfg().pRest; CAM.cDist = CAM.cOff = CAM.gy = CAM.leafK = undefined; CAM.shake = 0; snapCam(); r = { cam: [CAM.x, CAM.y, CAM.z], look: [CAM.lx, CAM.ly, CAM.lz], fov: CAM.fov }; } catch (e) { console.error('playView', e); }
  for (const k in CAM) if (!(k in c0)) delete CAM[k]; Object.assign(CAM, c0); [P.x, P.y, P.z, P.face, P.indoor] = p0; [Game.cineCam, Game.camBlend, Game.cineOn] = g0; return r && r.cam.every(Number.isFinite) && r.look.every(Number.isFinite) ? r : null; };
/* camera presets. Portrait phones get a farther, nearly centred over-the-shoulder view with the hero in the middle of the
   screen (above the thumb controls); landscape keeps the classic left-of-centre shoulder framing, a bit farther than before. */
const CAM_P = { dist: 3.9, run: 0.55, off: 0.30, piv: 1.36, pMin: -0.38, pMax: 0.95, pRest: 0.10, fov: 1.06 }; /* v34 lower and closer: he fills the picture, the land stands behind him */
const CAM_L = { dist: 3.3, run: 0.5, off: 0.60, piv: 1.46, pMin: -0.45, pMax: 0.95, pRest: 0.09, fov: 0.92 };
const CAM_C = { dist: 6.2, run: 0, off: 0, piv: 1.45, pMin: -0.25, pMax: 1.2, pRest: 0.26, fov: 0.98 };
function isPortrait() { return G.UI.H > G.UI.W * 1.05; }
/* v16.8 aiming always goes over the shoulder (even in 일반 3인칭): a short boom behind the right shoulder at eye height, a
   longer lens (≈ 50–60 mm instead of ≈ 30 mm) so the target reads large, Joseph framed on the left third with lead room
   toward the target. CAM.aimK (0..1, a little more in slow motion) blends every parameter. */
const CAM_AP = { dist: 2.55, off: 0.4, piv: 1.62, fov: 0.82 }, CAM_AL = { dist: 2.0, off: 0.6, piv: 1.62, fov: 0.66 }; /* v49 aiming really draws near (portrait went 1.06 → 1.0, which nobody could see) */
function camCfg() { const c = SET.view === 'classic' ? CAM_C : isPortrait() ? CAM_P : CAM_L; return c; }
Game.camCfg = camCfg;
// direct swipe-look (drag on empty screen area)
Game.camDrag = function (dx, dy) { if (G.UI.modal()) return; CAM.lookT = 0; const c = camCfg(), s = SET.sens*(G.Scout?.fine??1); CAM.yaw -= dx * 0.0062 * s; CAM.pitch = clamp(CAM.pitch + (SET.invert ? -dy : dy) * 0.0045 * s, c.pMin, c.pMax); CAM.last = 0; };

// =================================================================== OUTFIT / PLAYER LOOK
function setOutfit(key) { S.outfit = key; Game.refreshLook(); }
Game.refreshLook = function () { if (!S) return; const base = (EP.outfits && EP.outfits[S.outfit]) || EP.outfits.default; let look = base; if (P.rig && G.clothMat) P.rig.mat = G.clothMat(base); /* v18.66 cloth by material */
  const ar = S.hero && S.hero.armor && G.Combat && G.Combat.GEAR[S.hero.armor]; if (ar && ar.mantle && !base.noArmor) look = Object.assign({}, base, { mantle: ar.mantle, strap: 0x5a3a22 });
  if (EP.hero === '요셉') {
    const { skin, hair, hairStyle, eye, build, jaw, browAng, vary } = EP.outfits.default;
    look = { ...look, skin, hair, hairStyle, eye, build, jaw, browAng, vary, beard: undefined, smallHands: true };
  }
  P.look = look; // v17.2 P12: a new outfit's mesh (≈40 ms+) is built in the worker; the old one stays on screen until it is ready (render() swaps it in)
  P.assetClothes = EP.hero === '요셉' && ((base !== EP.outfits.default && S.outfit !== 'wCoat') || !!(ar && ar.mantle && !base.noArmor)) ? look : null;
  P.assetTex = null;
  P.rig.body = G.Motion.bodyOf(look); P.limp = base.limp || S.flags.limp || false;
  if (EP.hero === '요셉' && G.HeroAsset && !G.HeroAsset.off) {
    G.HeroAsset.load('joseph');
    if (G.HeroAsset.get('joseph')) { P.pend = null; return; }
  }
  const lk = JSON.stringify(look) + '|L0';
  if (MW.ok && P.mesh && !meshCache[lk]) { P.pend = lk; P.pendT = performance.now(); mwAsk(lk, look, 0, 0, true); } else { P.pend = null; P.mesh = lookMesh(look); }
};
Game.setOutfit = setOutfit;
const HO = {}, HOLDER = (rig, face, y, scale, kind, st) => { HO.rig = rig; HO.face = face; HO.y = y; HO.scale = scale; HO.kind = kind; HO.act = st.act; HO.p = st.actT; HO.phase = st.phase; HO.speed = st.speed; return HO; };
const HFW = { head: [-0.012, -0.01, 0, 0], features: [0, 0, 0, 0], eyes: [0, 0, 0, 1] };
const staffEase = x => { const t = clamp(x, 0, 1); return t * t * (3 - 2 * t); };
function placeStaff(m, wrist, attack) {
  const textured = !!P.ha?.playerMesh;
  const gripX = textured ? -0.012 : 0.006;
  const gripY = textured ? -0.085 : -0.054;
  const gripZ = textured ? -0.016 : 0.012;
  const x = wrist[12] + wrist[0] * gripX + wrist[4] * gripY + wrist[8] * gripZ;
  const y = wrist[13] + wrist[1] * gripX + wrist[5] * gripY + wrist[9] * gripZ;
  const z = wrist[14] + wrist[2] * gripX + wrist[6] * gripY + wrist[10] * gripZ;
  let yaw = P.face, pitch = 0.05 + 0.18 * Math.sin(P.phase * 0.5) * Math.min(1, (P.spd || 0) / 2.2), roll = 0.06; { const k = P.stfRun || 0; if (k > 0.01 && !attack) { pitch = lerp(pitch, 1.42 + 0.07 * Math.sin(P.phase), k); yaw += 0.1 * k; roll *= 1 - k; } }
  const brace=G.Struggle?.current?.staff&&P.knock?.brace?G.Struggle.current:null;
  if (P.staffGuard||brace) {
    const left = P.rig.world[HBI.handL];
    const dx = left[12] - left[0] * gripX + left[4] * gripY + left[8] * gripZ - x;
    const dy = left[13] - left[1] * gripX + left[5] * gripY + left[9] * gripZ - y;
    const dz = left[14] - left[2] * gripX + left[6] * gripY + left[10] * gripZ - z;
    const align=brace?staffEase((brace.t-.024)/.224)*(1-staffEase((brace.r-.305)/.365)):1;
    const th=Math.atan2(dx,dz)-yaw;
    yaw += Math.atan2(Math.sin(th),Math.cos(th))*align;
    pitch = lerp(pitch,Math.atan2(Math.hypot(dx, dz),dy),align);
    roll *= 1-align;
  } else if (attack) {
    const p = G.Swift ? G.Swift.p(attack) : attack.t / attack.dur, hit = attack.hit / attack.dur;
    const wind = staffEase(p / (attack.fin ? 0.29 : 0.19));
    const recover = 1 - staffEase((p - 0.67) / 0.33);
    if (attack.fin) {
      const turn = staffEase((p - 0.29) / (hit - 0.29));
      const drop = staffEase((p - 0.38) / 0.17);
      yaw += 1.5 * wind * (1 - turn) * recover;
      pitch = lerp(pitch, lerp(-1.02, 2.19, drop), wind * recover);
      roll -= 0.58 * wind * (1 - turn) * recover;
    } else {
      const backhand = attack.combo === 1, direction = backhand ? -1 : 1;
      const angle = p < hit ? lerp(2.27 * wind, 0, staffEase((p - 0.19) / (hit - 0.19))) : -1.76 * staffEase((p - hit) / 0.17);
      yaw += direction * angle * recover;
      pitch = lerp(pitch, backhand ? 1.55 : 1.29 + 0.47 * staffEase((p - 0.19) / 0.32), wind * recover);
      roll -= direction * 0.12 * wind * recover;
    }
  }
  m4trs(m, x, y, z, yaw, pitch, roll);
  // The shaft in the prop mesh sits 3 cm forward of its local origin.
  for (let i = 0; i < 3; i++) m[12 + i] -= m[8 + i] * 0.03;
  if (G.Swift && !G.Swift.off) G.Swift.blade(m, attack); else if (G.Impact) G.Impact.tip(m, attack); /* v52 the smear of the swing */
}

// Story leads use the same textured faces, eyelids, clothing and gear as
// their scene partners. Keep this render record separate from Joseph's.
let lead = null;
function heroAsset() {
  const HA = G.HeroAsset, map = EP && EP.heroAssets;
  const name = HA && !HA.off && S ? (map ? map[S.outfit] : EP.hero === '요셉' ? 'joseph' : null) : null;
  if (name && !HA.assets[name]) HA.load(name);
  // (hero3d in the story's definition: true, or the id of the person whose face he wears)
  const role = EP?.dlcKey, h3 = role && G.DLC?.defs[role]?.hero3d, folk = !!h3 &&
    Game.mode === 'play' && G.Folk?.on && G.Folk.ready && !HA.off;
  const look = folk && (EP.outfits[S.outfit] || EP.outfits.default);
  const a = folk ? G.Folk.hi : name ? HA.get(name) : null;
  if (!folk) lead = null;
  else if (!lead || lead.id !== role || lead.rig !== P.rig)
    lead = {id:role, d:{look,faceId:h3 === true ? role : h3},scale:1};
  else lead.d.look = look;
  if (a !== (P.ha || null)) {
    P.rig = HA.swapRig(P.rig, a ? a.def : HB); P.ha = a; P.sk = null; }
}

// =================================================================== NPCs
/* v18.34 villagers who share a costume look like brothers: each one gets their own hair, beard, skin tone and hair colour (story characters keep theirs) */
function folkLook(d) { if (!d.folk || !d.look || d._fv || d.look.vary === false) return; d._fv = 1; const L = d.look; let h = 2166136261; for (const ch of String(d.id)) h = Math.imul(h ^ ch.charCodeAt(0), 16777619); const r = k => { let x = Math.imul(h ^ (k * 2654435761), 1597334677); x ^= x >>> 15; return (x >>> 0) / 4294967296; };
  const fem = L.fem !== undefined ? !!L.fem : L.headwear === 'veil', o = Object.assign({}, L);
  if (!L.kid) { if (!L.hairStyle && !L.headwear) o.hairStyle = (fem ? ['long', 'braid', 'bun', 'tied', 'wig'] : ['short', 'curly', 'wig', 'short', 'wild'])[Math.floor(r(1) * 5)];
    if (!fem && L.beard === undefined && L.age !== 'old' && r(2) < 0.38) o.beard = 'short'; }
  if (L.skin !== undefined) o.skin = G.mixHex(L.skin, r(3) < 0.5 ? 0x000000 : 0xffffff, r(4) * 0.12);
  if (L.hair !== undefined && L.age !== 'old') o.hair = [L.hair, 0x1a120c, 0x2e1e14, 0x3a2618][Math.floor(r(5) * 4)];
  // A small set of naturally dyed woven trims, shared by villagers of all ages.
  const dyes = [0x627b78, 0xab694c, 0x776386, 0x947943];
  const dye = dyes[Math.floor(r(7) * dyes.length)];
  if (!L.bare && !L.noArmor && !L.collar) {
    if (L.trim === undefined) o.trim = dye;
    if (!L.mantle && r(10) < 0.48) o.yoke = G.mixHex(dye, L.top || 0xd9c9a6, 0.25);
    if (!L.sash && !L.belt && r(8) < 0.55) o.sash = dye;
    if (L.trim2 === undefined) o.trim2 = G.mixHex(dye, 0xeee1ba, 0.5);
  }
  if (L.kid && !L.headwear && !L.hairStyle) o.hairStyle = (fem ? ['braid', 'tied'] : ['short', 'curly'])[Math.floor(r(9) * 2)];
  o.seed = (L.seed || 0) + Math.floor(r(6) * 1000); d.look = o; }
function addNPC(d) { folkLook(d);
  const n = { d, id: d.id, name: d.name, rig: new Rig(d.animal ? AB[d.animal] : d.look && d.look.kid ? HBK : HB), mesh: d.animal ? animalMesh(d.animal, d.pattern || 'plain', d.extra) : null, meshLo: null,
    x: d.x, z: d.z, y: 0, face: d.face || 0, homeFace: d.face || 0, vis: true, st: { phase: 0 }, walk: null, wander: d.wander ? { r: d.wander, cx: d.x, cz: d.z, tx: null, wait: Math.random() * 3 } : null, talking: false, act: d.act || null, scale: d.scale || 1 };
  const sp = S.npcPos[d.id]; if (sp) { n.x = sp[0]; n.z = sp[1]; if (sp[2] !== undefined) n.face = n.homeFace = sp[2]; }
  n.y = W.heightAt(n.x, n.z); n.col = W.addCol({ x: n.x, z: n.z, r: d.animal ? 0.6 : 0.42, h: 1.8 });
  if (!d.animal && G.clothMat) n.rig.mat = G.clothMat(d.look); /* v18.66 cloth by material */
  ENT.npcs[d.id] = n; return n;
}
Game.npc = id => ENT.npcs[id];
Game.spawnNPC = function (d) { const n = addNPC(d); n.dyn = true; return n; };
Game.removeNPC = function (id) { const n = ENT.npcs[id]; if (!n) return; n.col.on = false; P.follow = P.follow.filter(f => f !== n); delete ENT.npcs[id]; delete S.npcPos[id]; G.UI.dropTag && G.UI.dropTag(id); };
Game.npcShow = function (id, v) { const n = ENT.npcs[id]; if (!n) return; n.forceVis = v; };
Game.npcTo = function (id, x, z, face, persist) { const n = ENT.npcs[id]; if (!n) return; if (n.rig && (Game.cineOn || Math.hypot(n.x - x, n.z - z) > 1.2)) { n.rig.cut = 1; n._f1 = undefined; n._fv = 0; } /* v37 placed anew: nothing to blend from */ if (W.avoids.length) { const q = W.avoid({ x, z }); x = q.x; z = q.z; } n.x = x; n.z = z; n.y = W.heightAt(x, z); if (face !== undefined) { n.face = n.homeFace = face; } n.col.x = x; n.col.z = z; n.walk = null; if (n.wander) { n.wander.cx = x; n.wander.cz = z; } if (persist !== false) S.npcPos[id] = [x, z, n.face]; };
Game.npcWalk = function (id, x, z, cb, speed, path) { const n = ENT.npcs[id]; if (!n) return; n.walk = { x, z, cb, sp: speed || 2.2, path: path && path.length ? path.slice() : null, stuck: 0 }; S.npcPos[id] = [x, z]; };
Game.npcFollow = function (id, on) { const n = ENT.npcs[id]; if (!n) return; n.follow = on; if (on && !P.follow.includes(n)) P.follow.push(n); if (!on) P.follow = P.follow.filter(f => f !== n); };
/* v50 the caves are stages high above the map: nobody and nothing of the ground below may reach up into them */
const inCave = Game.inCave = () => !!((G.Caves && G.Caves.inside && G.Caves.inside()) || (G.Cave && G.Cave.inside && G.Cave.inside()));
let abroad = false; /* v61 on the stage of a far land (asked once a frame): only those who live there */
function npcVisible(n) { if (abroad && !n.d.far) return false; if (!n.d.cave && inCave()) return false; if (n.schedHidden) return false; if (n.forceVis !== undefined) return n.forceVis; return n.d.show ? n.d.show(S, Game) : true; }

// =================================================================== NODES (gathering)
const NODE = {
  olive: { n: '올리브나무', env: 'olive', r: 1.0, tree: true, fruit: 'olive' }, oak: { n: '상수리나무', env: 'oak', r: 1.1, tree: true },
  fig: { n: '무화과나무', env: 'fig', r: 1.0, tree: true, fruit: 'fig' }, palm: { n: '종려나무', env: 'palm', r: 0.8, tree: true, fruit: null },
  acacia: { n: '조각목', env: 'acacia', r: 0.8, tree: true }, poplar: { n: '버드나무', env: 'oak', r: 0.9, tree: true },
  deadwood: { n: '마른 가지', r: 0.0, give: { branch: 2 }, re: 2 }, rock: { n: '돌무더기', r: 0.0, give: { stone: 2 }, re: 3 },
  boulder: { n: '바위', r: 1.1, give: { stone: 5 }, re: 5, need: 'hammer' }, reeds: { n: '갈대', r: 0, give: { reed: 2 }, re: 2 },
  clay: { n: '진흙 구덩이', r: 0, give: { clay: 2 }, re: 2 }, straw: { n: '짚더미', r: 0, give: { straw: 2 }, re: 3 },
  // v18.12 stronger sling stones (see js/stones.js)
  creek: { n: '시냇돌 더미', r: 0, give: { smooth: 2 }, re: 2 }, flintrock: { n: '부싯돌 바위', r: 0.8, give: { flint: 2 }, re: 4, need: 'hammer' }, blackrock: { n: '검은 바위', r: 1.0, give: { basalt: 1 }, re: 6, need: 'hammer' },
};
function nodeModel(type, alt, far=false) {
  const g = new GB(type.length * 7 + (alt ? 3 : 0)); const M = m4(); const r = rng(type.length * 31 + (alt ? 5 : 0));
  const t = NODE[type];
  if (t.tree) {
    if (alt) G.CampProps.block(g,M,.25,.5,true);
    else if (type === 'poplar') G.CampProps.poplar(g,M,r,far);
    else G.env[t.env](g, M, r);
  } else if (type === 'deadwood') G.CampProps.deadwood(g,M,r);
  else if (type === 'rock') { for (let i = 0; i < 4; i++) g.sph(0.2 + r() * 0.1, 5, 4, { m: M, at: [(r() - 0.5) * 0.7, 0.1, (r() - 0.5) * 0.7], s: [1.2, 0.8, 1], c: 0xb0a690, flat: true, j: 0.08 }); }
  else if (type === 'boulder') G.env.rock(g, M, r, 0xa89c88);
  else if (type === 'creek') { for (let i = 0; i < 5; i++) g.sph(0.14 + r() * 0.08, 5, 4, { m: M, at: [(r() - 0.5) * 0.8, 0.07, (r() - 0.5) * 0.8], s: [1.2, 0.7, 1], c: [0x9db4be, 0xb8c4c8, 0x8aa0aa][i % 3], flat: true, j: 0.06 }); }
  else if (type === 'flintrock') { G.env.rock(g, M, r, 0x6a6a78); for (let i = 0; i < 3; i++) g.sph(0.1, 4, 3, { m: M, at: [(r() - 0.5) * 1.3, 0.08, (r() - 0.5) * 1.3], s: [1.2, 0.6, 1], c: 0x8a8a98, flat: true }); }
  else if (type === 'blackrock') G.env.rock(g, M, r, 0x34343e);
  else if (type === 'reeds') G.FieldPlants.group('reeds',g,M,r,0,far);
  else if (type === 'clay') { g.cyl(0.8, 0.9, 0.08, 10, { m: M, at: [0, 0.02, 0], c: 0x7a5038 }); g.sph(0.25, 6, 4, { m: M, at: [0.2, 0.08, 0.1], s: [1, 0.5, 1], c: 0x8a5a40 }); }
  else if (type === 'straw') G.CampProps.haystack(g,M,r,far);
  else if (t.env && G.env[t.env]) G.env[t.env](g, M, r, t.envArg);
  else if (t.envX && EP && EP.envx && EP.envx[t.envX]) EP.envx[t.envX](g, M, r);
  if (alt && !t.tree) { g.cyl(0.3, 0.3, 0.02, 6, { m: M, at: [0, 0.01, 0], c: 0x8a7a60 }); }
  return g;
}
// Static gathering nodes are indexed in every cell within interaction reach.
const nodeCells = new Map();
const nodeCellSize = 8;
const emptyNodes = [];
function nodeCellKey(x, z) { return x * 10007 + z; }
function buildNodeSets() {
  ENT.nodes = W.nodes || [];
  nodeCells.clear();
  for (const node of ENT.nodes) {
    const reach = NODE[node.type].r + 1.6;
    const maxX = Math.floor((node.x + reach) / nodeCellSize);
    const maxZ = Math.floor((node.z + reach) / nodeCellSize);
    for (let x = Math.floor((node.x - reach) / nodeCellSize); x <= maxX; x++) {
      for (let z = Math.floor((node.z - reach) / nodeCellSize); z <= maxZ; z++) {
        const key = nodeCellKey(x, z);
        if (!nodeCells.has(key)) nodeCells.set(key, []);
        nodeCells.get(key).push(node);
      }
    }
  }
  for (const n of ENT.nodes) if (NODE[n.type].tree && !n.col) n.col = W.addCol({ x: n.x, z: n.z, r: 0.42, h: 3 });
  for (const k in ENT.nodeSets) R.free(ENT.nodeSets[k]);
  ENT.nodeSets = {};
  refreshNodes();
}
function refreshNodes() {
  const groups = {};
  for (const n of ENT.nodes) {
    const dep = S.nodes[n.id] && S.nodes[n.id] > S.day; const key = n.type + (dep ? ':d' : '');
    if (dep && !NODE[n.type].tree) continue;
    (groups[key] = groups[key] || []).push([n.x, n.y, n.z, n.ry || 0, n.s || 1, 1, 1, 1]);
  }
  for (const k in ENT.nodeSets) ENT.nodeSets[k].n = 0;
  for (const k in groups) {
    if (!ENT.nodeSets[k]) {
      const [type,d]=k.split(':'),gbm=nodeModel(type,!!d),mesh=R.mesh(gbm);
      const batch=ENT.nodeSets[k]=R.inst(mesh,Math.max(64,groups[k].length+16));
      batch.own=mesh;
      if(type==='reeds'){
        batch.lodMesh=R.mesh(nodeModel(type,!!d,true));
        batch.lodDist=G.treeLod?15:23;batch.cullDist=88;
      }else if(R.lodDist&&!gbm.hasLeaf&&gbm.d&&gbm.d.length>1500*33){
        batch.lodMesh=R.mesh(G.clusterLOD(new Float32Array(gbm.d),R.lodGs));
      }
    }
    ENT.nodeSets[k].set(groups[k]);
  }
}
for (const k in NODE) NODE[k].key = k;
Game.NODE = NODE; Game.refreshNodes = refreshNodes;
function nodeAction(n) {
  const t = NODE[n.type]; const dep = S.nodes[n.id] && S.nodes[n.id] > S.day;
  if (t.act) return dep ? null : t.act(n, S, Game); // custom finds (honey, nests…) define their own action
  if (t.tree) {
    if (dep) return null;
    if (tool('axe')) return { label: `${t.n} 베기`, anim: 'chop', dur: 0.86, hits: 3, prop: 'axe', fn: () => { const fr = t.fruit && S.flags.shook !== S.day + ':' + n.id; give('wood', 2); give('branch', 1); if (fr) give(t.fruit, 2); S.nodes[n.id] = S.day + 4; refreshNodes(); FX.burst(n.x, n.y + 1.5, n.z, 18, { c: [0.45, 0.6, 0.3], sp: 2, up: 2 }); } };
    if (S.flags['shook:' + n.id] === S.day) return null;
    return { label: '가지 흔들기', anim: 'pick', dur: 0.7, fn: () => { S.flags['shook:' + n.id] = S.day; give('branch', 1); if (t.fruit) give(t.fruit, 2); FX.burst(n.x, n.y + 2.2, n.z, 14, { c: [0.5, 0.65, 0.3], sp: 1.4, up: 0.5, g: 2 }); } };
  }
  if (dep) return null;
  if (t.need && !tool(t.need)) return { label: `${TOOLS[t.need]}가 필요해요`, disabled: true };
  const lab = t.label || { deadwood: '가지 줍기', rock: '돌 줍기', creek: '시냇돌 줍기', flintrock: '부싯돌 깨기', blackrock: '검은 돌 깨기', boulder: '바위 깨기', reeds: '갈대 베기', clay: '진흙 뜨기', straw: '짚 모으기' }[n.type] || `${t.n} 줍기`;
  return { label: lab, anim: t.need === 'hammer' ? 'mine' : 'gather', dur: t.need === 'hammer' ? 0.8 : 0.65, hits: t.need === 'hammer' ? 3 : 1, prop: t.need === 'hammer' ? 'hammer' : null, fn: () => { for (const k in t.give) give(k, t.give[k]); if (G.Stones) G.Stones.bonus(n.type); S.nodes[n.id] = S.day + t.re; refreshNodes(); FX.burst(n.x, n.y + 0.3, n.z, 10, { c: [0.75, 0.68, 0.55], sp: 1.2, up: 1.5 }); } };
}

// =================================================================== FARMING
function fields() { return (EP.fields || []).filter(f => !f.lock || S.unlocked[f.id]); }
function tileAt(x, z) {
  for (const f of fields()) {
    const ca = Math.cos(f.ry || 0), sa = Math.sin(f.ry || 0), dx = x - f.x, dz = z - f.z;
    const lx = dx * ca - dz * sa, lz = dx * sa + dz * ca;
    const ts = f.ts || 1.6, w = f.cols * ts, d = f.rows * ts;
    if (Math.abs(lx) < w / 2 && Math.abs(lz) < d / 2) {
      const i = Math.floor((lx + w / 2) / ts), j = Math.floor((lz + d / 2) / ts);
      const cx = -w / 2 + (i + 0.5) * ts, cz = -d / 2 + (j + 0.5) * ts;
      return { f, i, j, id: f.id + ':' + i + ',' + j, x: f.x + cx * ca + cz * sa, z: f.z - cx * sa + cz * ca, ts };
    }
  }
  return null;
}
Game.tileAt = tileAt;
function plot(id) { return S.plots[id] || { s: 0 }; }
function setPlot(id, v) { S.plots[id] = v; ENT.plotsDirty = true; }
function cropStages(c) { return CROPS[c].days.length + 1; }
const HOE_REACH = 1.0;
function plotAction(t) {
  let p = plot(t.id); if (p.s === 3) { if (!tool('hoe')) return null; p = { s: 0 }; } /* v59 3 = reaped or pulled and left fallow: it stays worked earth, and only a hoe turns it again */
  if (p.s === 0) { if (!tool('hoe')) return { label: '괭이가 필요해요', disabled: true }; return { label: '밭 갈기', anim: 'hoe', dur: 0.9, prop: 'hoe', repeat: true, hit: 0.64, approach: HOE_REACH /* v61 괭이 날이 떨어지는 자리가 그 칸 한가운데가 되도록 알맞은 거리에 서요 (발은 이랑 밖) */, fn: () => { setPlot(t.id, { s: 1 }); stat('tilled'); FX.burst(t.x, W.heightAt(t.x, t.z) + 0.1, t.z, 12, { c: [0.45, 0.33, 0.22], sp: 1.4, up: 1.6 }); } }; }
  if (p.s === 1) { if (S.step === 'c2_field') return null; /* v46 today is for pulling flax: no sowing in the row just cleared */
    const seed = curSeed(); if (!seed) return { label: '씨앗이 없어요', disabled: true, seedless: true };
    return { label: `${ITEMS[seed].n.replace(' 씨앗', '')} 심기`, anim: 'plant', dur: 0.5, repeat: true, fn: () => { if (!take(seed)) return; setPlot(t.id, { s: 2, c: ITEMS[seed].crop, st: 0, g: 0, w: S.weather === 'rain' ? 1 : 0 }); stat('planted'); FX.burst(t.x, W.heightAt(t.x, t.z) + 0.1, t.z, 6, { c: [0.6, 0.5, 0.3], sp: 0.6, up: 1 }); } };
  }
  if (p.s === 2) {
    const mature = p.st >= cropStages(p.c) - 1;
    if (mature) {
      const cr = CROPS[p.c], sk = hand() === 'sickle'; /* v18.35 by hand it takes about two seconds; with the sickle in the hand one stroke does it */
      return { label: `${cr.n} 거두기${sk ? '' : ' · 손으로'}`, anim: 'harvest', dur: sk ? 0.6 : 0.66, hits: sk ? 1 : 3, prop: sk ? 'sickle' : null, repeat: true, fn: () => {
        const n = cr.y[0] + Math.floor(Math.random() * (cr.y[1] - cr.y[0] + 1)) + (S.flags.blessed ? 1 : 0); give(p.c, n); if (cr.straw) give('straw', cr.straw, true);
        if (Math.random() < 0.7) give(cr.seed, 1, true); S.stats.harvest[p.c] = (S.stats.harvest[p.c] || 0) + n; setPlot(t.id, { s: 1 });
        FX.burst(t.x, W.heightAt(t.x, t.z) + 0.6, t.z, 14, { c: [0.95, 0.8, 0.35], sp: 1.6, up: 2 }); } };
    }
    if (!p.w) { const wm = water(); if (wm <= 0) return { label: '항아리에 물이 없어요', disabled: true, needWater: true }; return { label: '물 주기', anim: 'water', dur: 0.6, prop: 'jar', repeat: true, fn: () => { S.water--; p.w = 1; ENT.plotsDirty = true; stat('watered'); FX.burst(t.x, W.heightAt(t.x, t.z) + 0.8, t.z, 16, { c: [0.6, 0.8, 1.0], sp: 0.8, up: 0.2, g: 6, size: 0.1 }); } }; }
    return null;
  }
  return null;
}
function water() { return (tool('jar') || tool('bigjar')) ? S.water : 0; }
Game.water = water;
function curSeed() {
  const seeds = Object.keys(S.inv).filter(k => ITEMS[k] && ITEMS[k].cat === 'seed' && S.inv[k] > 0);
  if (!seeds.length) return null; if (!seeds.includes(S.seedSel)) S.seedSel = seeds[0]; return S.seedSel;
}
Game.curSeed = curSeed;
Game.cycleSeed = function () { const seeds = Object.keys(S.inv).filter(k => ITEMS[k] && ITEMS[k].cat === 'seed' && S.inv[k] > 0); if (!seeds.length) { G.UI.toast('씨앗이 없어요'); return; } const i = seeds.indexOf(S.seedSel); S.seedSel = seeds[(i + 1) % seeds.length]; G.UI.hud(); };
function growCrops() {
  for (const id in S.plots) {
    const p = S.plots[id]; if (p.s !== 2) continue;
    const cr = CROPS[p.c]; const last = cropStages(p.c) - 1;
    if ((p.w || S.irrigated && S.irrigated[id.split(':')[0]]) && p.st < last) { p.g++; if (p.g >= cr.days[p.st]) { p.st++; p.g = 0; } }
    p.w = S.weather === 'rain' ? 1 : 0;
  }
  ENT.plotsDirty = true;
}
function cropModel(c, st, last) {
  const g = new GB(c.length * 13 + st); const r = rng(c.length * 7 + st); const k = st / last;
  const grain = c === 'barley' || c === 'wheat';
  if (st === 0) { for (let i = 0; i < 4; i++) g.cyl(0.0, 0.015, 0.14, 3, { at: [(r() - 0.5) * 0.9, 0.07, (r() - 0.5) * 0.9], c: 0x7aa84a, sw: 0.3 }); return g; }
  if (grain) {
    const n = 14, h = 0.35 + k * 0.75, mature = st === last, col = mature ? (c === 'wheat' ? 0xe0b040 : 0xd8c060) : 0x78a848;
    for(let i=0;i<n;i++){
      const x=(r()-.5)*1.3,z=(r()-.5)*1.3,a=r()*6.283,dx=.129*Math.sin(a),dz=.132*Math.cos(a);
      const ear=st>=last-1?(mature?(c==='wheat'?0xd8a030:0xe8d070):0x8ab858):null;
      G.Botany.stalk(g,x,0,z,a,h,dx,dz,col,col,ear,.79,c==='barley'?.286:.233);
      if(i%3===1)G.Botany.spray(g,null,[x,0,z],[x+dx,h*.75,z+dz],.26,a,col,.56,5);
    }
  } else if (c === 'lentil') { for (let i = 0; i < 6; i++) g.sph(0.14 + k * 0.12, 6, 4, { at: [(r() - 0.5) * 1.0, 0.12 + k * 0.1, (r() - 0.5) * 1.0], s: [1, 0.7, 1], c: [0x6a9a3a, 0x7aa848][i % 2], flat: true, sw: 0.4 }); if (st === last) for (let i = 0; i < 10; i++) g.sph(0.035, 4, 3, { at: [(r() - 0.5) * 1.0, 0.22 + r() * 0.12, (r() - 0.5) * 1.0], c: 0xc0603a, sw: 0.4 }); }
  else if (c === 'flax') { const h = 0.3 + k * 0.7; for (let i = 0; i < 12; i++) { const x = (r() - 0.5) * 1.2, z = (r() - 0.5) * 1.2; g.cyl(0.005, 0.01, h, 3, { at: [x, h / 2, z], c: 0x6a9a48, sw: (a, y) => (y + h / 2) / h }); if (st === last) g.sph(0.045, 5, 3, { at: [x, h, z], s: [1, 0.5, 1], c: 0x6a8ad8, sw: 1 }); } }
  else if (c === 'cucumber') { for (let i = 0; i < 5; i++) g.sph(0.16 + k * 0.1, 6, 4, { at: [(r() - 0.5) * 1.0, 0.1, (r() - 0.5) * 1.0], s: [1.3, 0.5, 1.3], c: 0x5a8a38, flat: true, sw: 0.3 }); if (st >= last - 1) for (let i = 0; i < 4; i++) g.sph(0.05, 5, 4, { at: [(r() - 0.5) * 0.9, 0.16, (r() - 0.5) * 0.9], c: 0xe8c840 }); if (st === last) for (let i = 0; i < 4; i++) g.cyl(0.05, 0.05, 0.28, 6, { at: [(r() - 0.5) * 0.9, 0.08, (r() - 0.5) * 0.9], rz: PI / 2, ry: r() * 3, c: 0x3a7a30 }); }
  else if (c === 'onion') { for (let i = 0; i < 8; i++) { const x = (r() - 0.5) * 1.1, z = (r() - 0.5) * 1.1, h = 0.18 + k * 0.35; g.cyl(0.006, 0.02, h, 4, { at: [x, h / 2, z], rz: (r() - 0.5) * 0.4, c: 0x6aa048, sw: 0.5 }); if (st === last) g.sph(0.07, 6, 5, { at: [x, 0.04, z], c: 0xd8a870 }); } }
  return g;
}
/* v59 what a harvest leaves on its tile: cut straw ends for grain, loose earth and a few dropped stalks where flax was pulled up by the root */
function stubModel(c) {
  const g = new GB(c.length * 17 + 5), r = rng(c.length * 11 + 3);
  if (c === 'barley' || c === 'wheat') { for (let i = 0; i < 20; i++) { const h = 0.07 + r() * 0.08, x = (r() - 0.5) * 1.3, z = (r() - 0.5) * 1.3; g.cyl(0.011, 0.014, h, 3, { at: [x, h / 2, z], rz: (r() - 0.5) * 0.35, c: i % 3 ? 0xd8bc68 : 0xc2a450 }); } }
  else for (let i = 0; i < 7; i++) g.sph(0.06 + r() * 0.04, 5, 3, { at: [(r() - 0.5) * 1.2, 0.012, (r() - 0.5) * 1.2], s: [1, 0.4, 1], c: i % 2 ? 0x5a4130 : 0x6a4c36, flat: true });
  for (let i = 0; i < 4; i++) g.cyl(0.006, 0.009, 0.42, 3, { at: [(r() - 0.5) * 1.0, 0.05, (r() - 0.5) * 1.0], rx: PI / 2, ry: r() * 6.283, c: c === 'flax' ? 0x9aa058 : 0xe0c878 });
  return g;
}
function rebuildFarm() {
  ENT.plotsDirty = false;
  const soil = []; const groups = {};
  /* v61 갈아 놓은 밭은 갈아 놓은 모양 그대로 남아요: 납작한 띠 대신 땅을 따라 솟은 두둑 셋과 그 사이 검은 고랑.
     (납작한 띠는 땅이 조금만 울퉁불퉁해도 흙 밑에 묻혀서, 갈아 놓고도 안 간 것처럼 보였어요.) 두둑은 이랑 방향(밭의 가로)으로 옆 칸과 이어져요. */
  const quad = (t, wet, dry, e0, e1, g0, g1) => {
    const f = t.f, ts = t.ts, ca = Math.cos(f.ry || 0), sa = Math.sin(f.ry || 0); const c = wet ? [0.27, 0.185, 0.13] : dry ? [0.55, 0.43, 0.29] : [0.40, 0.28, 0.185]; /* 갓 뒤집은 흙은 검고, 물을 주면 더 검고, 거둔 뒤에는 말라서 밝아요 */
    const N = 6, hw = ts / 2, hv = ts * 0.47, hd = ts / 7.5, rh = dry ? 0.05 : 0.075;
    const at = (u, v, y) => { const x = t.x + u * ca + v * sa, z = t.z - u * sa + v * ca; return [x, W.heightAt(x, z) + y, z]; };
    const nrm = (nv, ny) => { const l = Math.hypot(nv, ny) || 1; return [nv / l * sa, ny / l, nv / l * ca]; };
    const face = (p0, p1, p2, p3, n, k) => { const add = a => soil.push(a[0], a[1], a[2], n[0], n[1], n[2], c[0] * k, c[1] * k, c[2] * k, -8, -122); /* v68 (-15 with a 2: turned soil, js/core.js) */ add(p0); add(p2); add(p1); add(p0); add(p3); add(p2); };
    const up = nrm(0, 1), rn = (a, k, m) => { const q = Math.sin((t.i * N + a) * 12.9898 + (t.j * 3 + k) * 78.233 + m * 37.719) * 43758.5453; return q - Math.floor(q); }; /* 같은 이랑의 옆 칸과 이어지도록 칸 번호로 흩뜨려요 */
    const crest = (a, k) => { const end = a === 0 && e0 || a === N && e1; return [end ? 0.012 : rh * (0.62 + 0.55 * rn(a, k, 1)), (rn(a, k, 2) - 0.5) * 0.07]; };
    for (let a = 0; a < N; a++) { const u0 = -hw + ts * a / N, u1 = -hw + ts * (a + 1) / N;
      face(at(u0, -g0, 0.03), at(u1, -g0, 0.03), at(u1, g1, 0.03), at(u0, g1, 0.03), up, 0.7 + 0.08 * rn(a, 7, 3)); // 고랑 바닥
      for (let k = 0; k < 3; k++) { const off = (k - 1) * ts / 3, w = hd * 0.22, [h0, j0] = crest(a, k), [h1, j1] = crest(a + 1, k), sh = 0.92 + 0.16 * rn(a, k, 4);
        const A0 = at(u0, off - hd, 0.03), A1 = at(u1, off - hd, 0.03), B0 = at(u0, off + j0 - w, 0.03 + h0), B1 = at(u1, off + j1 - w, 0.03 + h1), C0 = at(u0, off + j0 + w, 0.03 + h0), C1 = at(u1, off + j1 + w, 0.03 + h1), D0 = at(u0, off + hd, 0.03), D1 = at(u1, off + hd, 0.03);
        face(A0, A1, B1, B0, nrm(-rh, hd - w), 0.9 * sh); face(B0, B1, C1, C0, up, 1.1 * sh); face(C0, C1, D1, D0, nrm(rh, hd - w), sh); }
    }
  };
  for (const f of fields()) {
    const ts = f.ts || 1.6;
    for (let i = 0; i < f.cols; i++) for (let j = 0; j < f.rows; j++) {
      const id = f.id + ':' + i + ',' + j; const p = S.plots[id]; if (!p || !p.s) continue;
      const ca = Math.cos(f.ry || 0), sa = Math.sin(f.ry || 0), cx = -f.cols * ts / 2 + (i + 0.5) * ts, cz = -f.rows * ts / 2 + (j + 0.5) * ts;
      const t = { f, ts, i, j, x: f.x + cx * ca + cz * sa, z: f.z - cx * sa + cz * ca }, nb = (d, e) => { const q = S.plots[f.id + ':' + (i + d) + ',' + (j + (e || 0))]; return !(q && q.s); };
      quad(t, p.s === 2 && p.w, p.s === 3, nb(-1), nb(1), ts * (nb(0, -1) ? 0.47 : 0.503), ts * (nb(0, 1) ? 0.47 : 0.503)); /* v68 two tilled rows side by side: no bright strip of lawn between them */
      if (p.s === 2 || p.s === 3 && CROPS[p.c]) { const key = p.c + ':' + (p.s === 3 ? 'stub' : p.st); (groups[key] = groups[key] || []).push([t.x, W.heightAt(t.x, t.z) + 0.04, t.z, (f.ry || 0) + ((i * 7 + j * 3) % 2) * PI + 0.16 * Math.sin(i * 5.1 + j * 3.7) /* v61 곡식 줄이 고랑과 나란히 */, ts / 1.6 * (1 + 0.07 * Math.sin(i * 12.3 + j * 7.9)), 1, 1, 1]); }
    }
  }
  if (!ENT.soilMesh) ENT.soilMesh = R.mesh(new Float32Array(soil.length ? soil : new Array(11).fill(0)));
  else R.updateMesh(ENT.soilMesh, new Float32Array(soil.length ? soil : new Array(11).fill(0)));
  ENT.soilMesh.bs = [0, 0, 0, 1e6];
  for (const k in ENT.cropSets) ENT.cropSets[k].n = 0;
  for (const k in groups) {
    if (!ENT.cropSets[k]) { const [c, st] = k.split(':'); const mesh = R.mesh(st === 'stub' ? stubModel(c) : cropModel(c, +st, cropStages(c) - 1)); ENT.cropSets[k] = R.inst(mesh, 256); ENT.cropSets[k].own = mesh; ENT.cropSets[k].shadow = false; }
    ENT.cropSets[k].set(groups[k]);
  }
}
Game.plotStats = function (fieldId) { let tilled = 0, planted = 0, watered = 0, mature = 0; for (const id in S.plots) { if (fieldId && !id.startsWith(fieldId + ':')) continue; const p = S.plots[id]; if (p.s >= 1) tilled++; if (p.s === 2) { planted++; if (p.w) watered++; if (p.st >= cropStages(p.c) - 1) mature++; } } return { tilled, planted, watered, mature }; };

// =================================================================== HERDS
function pen(id) { return (EP.pens || []).find(p => p.id === id); }
function herd(id) { return S.herds[id]; }
Game.pen = pen; Game.herd = herd;
function herdCount(id, f) { const h = S.herds[id]; if (!h) return 0; return h.list.filter(a => !f || f(a)).length; }
Game.herdCount = herdCount;
Game.countAll = function (owner, sp, pats) { let n = 0; for (const p of EP.pens || []) { if (owner && p.owner !== owner) continue; n += herdCount(p.id, a => (!sp || a[0] === sp) && (!pats || pats.includes(a[1]))); } return n; };
Game.addAnimal = function (penId, sp, pat, sex, age) { const h = S.herds[penId]; h.list.push([sp, pat, sex === undefined ? (Math.random() < 0.5 ? 0 : 1) : sex, age === undefined ? 10 : age]); refreshAnimals(penId); };
Game.removeAnimals = function (penId, n, f) { const h = S.herds[penId]; let k = 0; for (let i = h.list.length - 1; i >= 0 && k < n; i--) if (!f || f(h.list[i])) { h.list.splice(i, 1); k++; } refreshAnimals(penId); return k; };
const usesRack=Game.usesRack=p=>p?.rack||p?.pasture===false;
const portions=Game.portions=n=>({water:Math.ceil(n/12),hay:Math.ceil(n/8)});
function stockRack(p,h){
  if(!usesRack(p)||h.rackDay!=null)return;
  h.rackDay=0;
  // A migrated family flock has three mornings of feed. Empty pens stay empty.
  if(h.list.length&&!h.hay&&p.rack)h.hay=Math.min(20,portions(h.list.length).hay*3);
}
function herdDay(away=false) {
  for (const p of EP.pens || []) {
    const h = S.herds[p.id]; if (!h || !h.list.length) { if (h) h.joy = 0; continue; }
    stockRack(p,h);
    const need=portions(h.list.length),rack=usesRack(p);
    // The family tends the animals during scripted jumps of several years.
    // Consume once per dawn, including if only one of the two supplies is full.
    if(away&&rack)h.hay=Math.max(h.hay,Math.min(20,4*need.hay));
    const drank=h.trough>=need.water,fed=!rack||h.hay>=need.hay;
    h.trough=Math.max(0,h.trough-need.water);
    if(rack)h.hay=Math.max(0,h.hay-need.hay);
    const happy = drank && fed; h.joy = happy ? Math.min(100, h.joy + 25) : Math.max(0, h.joy - 30); h.happyToday = happy;
    if (happy) h.happyDays = (h.happyDays || 0) + 1;
    h.list.forEach(a => a[3]++);
    if (happy) {
      h.woolDays++; if (h.woolDays >= 2) h.wool = true; h.milk = true;
      // The optional fifth slot belongs to this animal and survives a move.
      for(const a of h.list)if(a[0]==='sheep'&&a[4]>0){a[4]--;if(!a[4])a.length=4;}
      // breeding
      const cap = (p.cap || 30) + (S.capBonus && S.capBonus[p.id] || 0);
      for (const sp of ['sheep', 'goat', 'cow', 'camel', 'donkey']) {
        const fem = h.list.filter(a => a[0] === sp && a[2] === 0 && a[3] >= 4), mal = h.list.filter(a => a[0] === sp && a[2] === 1 && a[3] >= 4);
        if (!fem.length || !mal.length) continue;
        const rate = sp === 'sheep' || sp === 'goat' ? 0.22 : 0.08;
        let births = 0; for (const f of fem) if (Math.random() < rate * (h.joy / 100 + 0.3)) births++;
        for (let b = 0; b < births; b++) {
          if (h.list.length >= cap && !EP.birthDest) break;
          const mom = fem[Math.floor(Math.random() * fem.length)];
          let pat = Math.random() < 0.85 ? mom[1] : h.list[Math.floor(Math.random() * h.list.length)][1];
          if (h.rods > 0 && (sp === 'sheep' || sp === 'goat') && mom[3] > 6 && EP.rodPattern) pat = EP.rodPattern(sp, S) || pat;
          const baby = [sp, pat, Math.random() < 0.5 ? 0 : 1, 0];
          const dest = EP.birthDest ? EP.birthDest(p, baby, S) : p.id;
          const dh = S.herds[dest] || h, dp = pen(dest) || p; if (dh.list.length >= (dp.cap || 30) + (S.capBonus && S.capBonus[dp.id] || 0)) continue;
          dh.list.push(baby); stat('born');
          S.stats.bornPat = S.stats.bornPat || {}; S.stats.bornPat[pat] = (S.stats.bornPat[pat] || 0) + 1;
        }
      }
    }
    if (h.rods > 0) h.rods--;
  }
  refreshAnimals();
}
Game.penAction = function (id, what) {
  const h = herd(id), p = pen(id); if (!h) return;
  if (what === 'water') {
    const need = 12 - h.trough;
    if (need<=0) return;
    if (S.water<=0) { G.UI.toast('항아리에 물을 먼저 길어 오세요'); return; }
    const u=Math.min(need,S.water);
    h.trough+=u; S.water-=u; G.Flock.invite?.(id,'water');
    G.UI.toast(`구유에 물을 채웠어요 (${h.trough}/12)`); stat('troughFill');
  }
  if(what==='hay'){
    const u=Math.min(inv('hay'),20-h.hay);
    if(u<=0){G.UI.toast(h.hay>=20?'꼴통이 가득 찼어요':'마른 풀을 베어 오세요');return;}
    if(!take('hay',u))return;
    h.hay+=u;stat('rackFill');G.Flock.invite?.(id,'hay');
    G.UI.toast(`꼴을 채웠어요 (${h.hay}/20)`);
  }
  if (what === 'shear') {
    if (!tool('shears')) { G.UI.toast('양털 가위가 필요해요'); return; }
    const group=h.list.filter(a=>a[0]==='sheep'&&a[3]>=4&&!a[4]).slice(0,16);
    if (!h.wool || !group.length) { G.UI.toast('아직 깎을 털이 없어요'); return; }
    const n=group.length*2;
    give('wool',n); h.wool=false; h.woolDays=0; stat('sheared',n);
    for(const a of group)a[4]=2;
    for(const a of ENT.animals)if(a.pen===id&&group.includes(a.record)){
      a.nextCoat=animalMesh(a.sp,a.pat,{clip:2});
    }
    Game.useAction({anim:'shear',dur:.84},true);
  }
  if (what === 'milk') {
    const females=h.list.filter(a=>(a[0]==='goat'||a[0]==='cow')&&a[2]===0&&a[3]>=4).length;
    if (!h.milk || !females) { G.UI.toast('지금은 젖을 짤 수 없어요'); return; }
    const n=Math.min(females,10);
    give('milk',n); h.milk=false; stat('milked',n);
    Game.useAction({anim:'milk',dur:.8},true);
  }
  if (what === 'rods') { if (!take('rod', 2)) { G.UI.toast('껍질 벗긴 가지 2개가 필요해요'); return; } h.rods = 3; G.UI.toast('물구유 앞에 가지를 세웠어요 (3일)'); S.flags.rodsUsed = (S.flags.rodsUsed || 0) + 1; }
  G.UI.hud(); if (EP.onPen) EP.onPen(id, what, S, Game); checkStep();
};
// representative animals rendered in pens
function refreshAnimals(only) {
  ENT.animals = ENT.animals.filter(a => only && a.pen !== only && !a.follow);
  for (const p of EP.pens || []) {
    if (only && p.id !== only) continue; const h = S.herds[p.id]; if (!h || p.hidden && p.hidden(S)) continue;
    const list = h.list; const maxR = p.show || 12; const step = Math.max(1, list.length / maxR);
    for (let i = 0; i < Math.min(list.length, maxR); i++) {
      const a = list[Math.floor(i * step)]; const ang = Math.random() * PI * 2, rr = Math.random();
      const ax = p.x + (Math.random() - 0.5) * (p.w - 2), az = p.z + (Math.random() - 0.5) * (p.d - 2);
      ENT.animals.push(G.Flock.place({ pen: p.id, record:a, sp: a[0], pat: a[1], lamb: a[3] < 4,
        mesh:animalMesh(a[0],a[1],a[0]==='sheep'&&a[4]?{clip:a[4]}:undefined), rig: new Rig(AB[a[0]]), x: ax, z: az, y: W.heightAt(ax, az), face: ang, tx: null, tz: null, wait: Math.random() * 4, phase: 0, graze: false, seed: Math.random() * 10 },p,ENT.animals,W));
    }
  }
}
Game.refreshAnimals = refreshAnimals;

// =================================================================== SITES (construction)
function siteBuilt(id) { return !!S.built[id]; }
Game.siteBuilt = siteBuilt;
Game.build = function (site) {
  if (site.silver && S.silver < site.silver) { G.UI.toast('은이 부족해요'); return false; }
  for (const k in site.cost || {}) if (!have(k, site.cost[k])) { G.UI.toast(`${ITEMS[k].n}이(가) 부족해요`); return false; }
  for (const k in site.cost || {}) take(k, site.cost[k]); if (site.silver) silver(-site.silver);
  S.built[site.id] = S.day; applySite(site); G.UI.toast(`완성 · ${site.n}`); FX.burst(site.x, W.heightAt(site.x, site.z) + 1, site.z, 40, { c: [1, 0.9, 0.6], sp: 3, up: 3 });
  if (site.onBuilt) site.onBuilt(S, Game); checkStep(); Game.save(true); return true;
};
/* customised, staged construction (v11): sites with `work` stages are paid for up front, then raised by hand —
   each press of A is a round of hammering (and breath); the model grows stage by stage, then it is finished */
Game.siteStart = function (site, opt) {
  if (site.silver && S.silver < site.silver) { G.UI.toast('은이 부족해요'); return false; }
  const cost = Game.siteCost(site, opt); for (const k in cost) if (!have(k, cost[k])) { G.UI.toast(`${ITEMS[k].n}이(가) 부족해요`); return false; }
  for (const k in cost) take(k, cost[k]); if (site.silver) silver(-site.silver);
  S.siteWork = S.siteWork || {}; S.siteWork[site.id] = { opt, n: 0 }; buildSiteMeshes(); sfx('hammer'); G.UI.status('raiseSite','터를 닦았어요',`${site.n} 곁에서 A를 눌러 지어 올려요`); Game.save(true); return true;
};
Game.siteCost = function (site, opt) { const c = Object.assign({}, site.cost || {}); if (opt && site.opts) for (const k in opt) { const o = (site.opts[k] || []).find(e => e[0] === opt[k]); if (o && o[3]) for (const i in o[3]) c[i] = (c[i] || 0) + o[3][i]; } return c; };
Game.siteWork = function (site) {
  const pr = S.siteWork && S.siteWork[site.id]; if (!pr) return; if (G.Vitals) G.Vitals.spend(6);
  pr.n++; FX.burst(site.x, W.heightAt(site.x, site.z) + 1.2, site.z, 16, { c: [0.85, 0.75, 0.55], sp: 1.6, up: 1.6, spread: 2 });
  if (pr.n >= site.work) { S.siteOpt = S.siteOpt || {}; S.siteOpt[site.id] = pr.opt; delete S.siteWork[site.id];
    S.built[site.id] = S.day; applySite(site); if (!site.puzzle) G.UI.toast(`완성 · ${site.n}`); sfx('craft'); haptic('quest'); FX.burst(site.x, W.heightAt(site.x, site.z) + 1, site.z, 40, { c: [1, 0.9, 0.6], sp: 3, up: 3 });
    if (site.onBuilt) site.onBuilt(S, Game); checkStep(); Game.save(true); }
  else { buildSiteMeshes(); if (!site.puzzle) G.UI.toast(`${site.n} · ${(site.stages || [])[pr.n - 1] || '일'} 끝 (${pr.n}/${site.work})`); } /* (granaries announce their stages with a popup) */
};
function applySite(site) { applySiteFx(site); ENT.plotsDirty = true; buildSiteMeshes(); }
function applySiteFx(site) {
  const fx = site.effect || {};
  if (fx.field) S.unlocked[fx.field] = true;
  if (fx.cap) { S.capBonus = S.capBonus || {}; S.capBonus[fx.cap[0]] = (fx.cap[1]); }
  if (fx.irrigate) { S.irrigated = S.irrigated || {}; S.irrigated[fx.irrigate] = true; }
}
function buildSiteMeshes() {
  ENT.dyn = ENT.dyn.filter(d => !d.site);
  for (const s of ENT.sites) {
    const built = siteBuilt(s.id); if (!built && !(s.avail ? s.avail(S) : true)) continue;
    const pr = S.siteWork && S.siteWork[s.id], opt = (built ? S.siteOpt && S.siteOpt[s.id] : pr && pr.opt) || null;
    const key = 'site:' + s.id + ':' + (built ? 1 : 0) + (opt && s.modelOpt ? ':' + JSON.stringify(opt) : '') + (pr && !built ? ':w' + pr.n : '');
    if (!meshCache[key]) { const g = new GB(5); const M = m4(); if (opt && s.modelOpt) s.modelOpt(g, M, rng(7), opt, built ? 1 : pr.n / s.work); else if (built) s.model(g, M, rng(7)); else { // scaffold
        const w = s.w || 4, d = s.d2 || s.w || 4; for (const [x, z] of [[-w / 2, -d / 2], [w / 2, -d / 2], [-w / 2, d / 2], [w / 2, d / 2]]) g.cyl(0.06, 0.07, 1.2, 5, { m: M, at: [x, 0.6, z], c: 0x8a6a48 });
        g.box(w, 0.04, 0.04, { m: M, at: [0, 1.0, -d / 2], c: 0xe8d8b0 }); g.box(w, 0.04, 0.04, { m: M, at: [0, 1.0, d / 2], c: 0xe8d8b0 }); g.box(0.04, 0.04, d, { m: M, at: [-w / 2, 1.0, 0], c: 0xe8d8b0 }); g.box(0.04, 0.04, d, { m: M, at: [w / 2, 1.0, 0], c: 0xe8d8b0 });
        g.box(0.6, 0.5, 0.06, { m: M, at: [w / 2 + 0.4, 0.9, d / 2], ry: -0.3, c: 0xd8c8a0 }); }
      meshCache[key] = R.mesh(g); const op = 'site:' + s.id + ':'; for (const k in meshCache) if (k !== key && k.startsWith(op)) { R.free(meshCache[k]); delete meshCache[k]; } /* v50 the earlier stages of the same building are not kept */ }
    ENT.dyn.push({ site: s.id, mesh: meshCache[key], m: m4trs(m4(), s.x, W.heightAt(s.x, s.z) + (s.dy || 0), s.z, s.ry || 0) });
    if (built && s.col && !s._col) s._col = W.addCol(Object.assign({ x: s.x, z: s.z, a: s.ry || 0, cam: s.col.h > 2.5 }, s.col));
    /* a finished building's own stairs, walks and rails (parts: metres of the model, heights above its base) */
    if (built && s.parts && !s._parts) { const a = s.ry || 0, ca = Math.cos(a), sa = Math.sin(a), y = W.heightAt(s.x, s.z); s._parts = s.parts.map(q => q.stair ? W.addStair(Object.assign({}, q, { x: s.x, z: s.z, a, y })) : W.addCol(Object.assign({}, q, { x: s.x + q.u * ca + q.v * sa, z: s.z - q.u * sa + q.v * ca, a, y0: y + q.y0, y1: y + q.y1 }))); }
  }
}
Game.buildSiteMeshes = buildSiteMeshes;

// =================================================================== TIME
const SEC_PER_HOUR = 28; /* v18.66 22 → 28: a day passes a little more slowly (about 11 minutes), time to take in the morning and the evening */
function newDay(msg) {
  PM.n('newDay');
  if (G.Vitals) setTimeout(() => G.Vitals.mark('sleep'), 900);
  S.day++; S.time = 6;
  if (G.Weather) G.Weather.onDay(S); else S.weather = EP.rain && Math.random() < EP.rain ? 'rain' : 'clear';
  growCrops(); herdDay(); refreshNodes();
  if (G.Combat) G.Combat.onDay(); if (G.Loot) G.Loot.onDay(); if (G.Stones) G.Stones.onDay(S); if (S.hero) { S.hero.hp = S.hero.hpMax; }
  if (EP.onDay) EP.onDay(S, Game);
  if (G.Surv) G.Surv.onDay(S); if (G.Ride) G.Ride.onDay(S); if (G.NpcAI) G.NpcAI.onDay(S);
  if (G.Rest && G.Rest.onDay) { try { G.Rest.onDay(S); } catch (e) { console.error('rest', e); } } /* v18.58 how well he slept (a house or tent clears the sleepless nights) */
  P.stam = ((S.hero && S.hero.stamMax) || 100) * (G.Rest && G.Rest.k ? 1 - G.Rest.k() : 1); if (S.hero && G.Rest && G.Rest.k) S.hero.hp = S.hero.hpMax * (1 - G.Rest.k()); Game.save(true);
  G.UI.dayCard(S.day, S.weather, msg);
  checkStep();
}
Game.sleep = function (msg) { G.UI.fade(() => { newDay(msg); }, () => { try { checkStep(); } catch (e) { console.error('sleep', e); } /* the step that waited for this night moves on before the dark lifts: for half a second the bed button stood there again and the sleep film could be seen twice */ }); };
Game.newDay = newDay;
/* v18.42 the clock runs 6 → 30 (after midnight is 24–30). Story scenes used floor(time/24)*24 + h, which after midnight gave 43 h (the day ended at once and the sleep step vanished) and late at night wound the clock back. Now: the hour in this game day; evenings never wind back. */
Game.clockTo = (S, h, back) => { const t = h < 6 ? h + 24 : h; return back || S.time < t ? t : S.time; };
Game.setTime = h => { S.time = h; };
Game.skipDays = function (n) { for (let i = 0; i < n; i++) { S.day++; S.weather = 'clear'; for (const id in S.plots) if (S.plots[id].s === 2) S.plots[id].w = 1; growCrops(); for (const p of EP.pens || []) if (S.herds[p.id]) S.herds[p.id].trough = 12; herdDay(true); } S.time = 7; refreshNodes(); G.UI.hud(); };

// =================================================================== QUEST ENGINE
const Q = Game.Q = {};
const OPENS = /\bcin(?=[A-Z0-9])|\bcine\d|Cine\.play|\bdayStart\(|\bsay\(|\bnarr\(|G\.go\(/;
Game.go = function (id, resume) {
  const st = EP.steps[id]; if (!st) { console.warn('no step', id); return; }
  S.step = id; Q.cur = st; Q.doneFor = null; if (G.UI && G.UI.hint) G.UI.hint(null);
  /* v47 a step that opens with a scene used to start it 0.03–1.2 s later, and the bare map stood there until then: scenes set off by enter() now start at once (under the black, after a load) */
  if (!resume && G.Veil && G.Veil.guard) G.Veil.guard(); /* whoever takes a new place in sight does so under the last picture */
  if (st.enter) { const T0 = window.setTimeout; window.setTimeout = function (f, ms) { if (typeof f === 'function' && ms > 0 && ms <= 1500 && OPENS.test(String(f))) arguments[1] = 0; return T0.apply(window, arguments); }; try { st.enter(S, Game, !!resume); } finally { window.setTimeout = T0; } }
  if (!resume) featCheck(false);
  if (!resume) Game.sendHome(); G.UI.quest(); Game.save(true);
  if (!resume && st.ch && Game.mode === 'play') { sfx('quest'); haptic('quest'); }
};
function checkStep() {
  if (Game.mode !== 'play' || !S) return; const st = EP.steps[S.step]; if (!st || !st.check) return; if (G.UI.busy() || (G.Cine && G.Cine.on)) return;
  // a step's done() often plays a cutscene and only calls next() at its end: run it once, never again while it is still playing
  if (Q.doneFor === S.step) return;
  if (st.check(S, Game)) { const nx = st.next, me = S.step; Q.doneFor = me; if (G.Veil && G.Veil.guard) G.Veil.guard(); if (st.done) st.done(S, Game, () => { if (S.step === me) { Q.doneFor = null; nx && Game.go(nx); } }); else if (nx) Game.go(nx); else Q.doneFor = null; }
}
Game.checkStep = checkStep; Game.stepEnding = () => !!S && Q.doneFor === S.step;
Game.step = () => EP.steps[S.step];
/* v18.35 who the story needs right now: they stay up and stay out (no going home to bed in the middle of a quest) */
let needT = -1, needSet = new Set();
Game.questNeeds = function () { if (!S) return needSet; if (needT === tAll) return needSet; needT = tAll; needSet = new Set(); const st = EP.steps[S.step];
  if (st) { if (st.talk) for (const k in st.talk) needSet.add(k); if (st.need) for (const k of (typeof st.need === 'function' ? st.need(S, Game) : st.need)) needSet.add(k); let t = null; try { t = typeof st.target === 'function' ? st.target(S, Game) : st.target; } catch (e) { } if (typeof t === 'string' && t.startsWith('npc:')) needSet.add(t.slice(4)); }
  if (G.Life) for (const id of G.Life.active(S)) { const q = (EP.quests || {})[id]; if (q && q.giver) needSet.add(q.giver); if (q && q.needs) for (const k of q.needs) needSet.add(k); }
  if (G.Life && G.Life.avail) for (const id in (EP.quests || {})) { const q = EP.quests[id]; if (q && q.main && q.giver && !needSet.has(q.giver)) { try { if (G.Life.avail(S, id)) needSet.add(q.giver); } catch (e) { } } } /* v18.57 someone with an important request waiting (the 「!」 over the head) stays out where you can find them (이네트 at her oven) */
  if (Game.curTarget && Game.curTarget.npc) needSet.add(Game.curTarget.npc); return needSet; };
Game.questNeed = id => Game.questNeeds().has(id);
/* v18.35 free time: the years of plenty and the free journey. Anything else counts as the story being on: no side errands, no strolling with company */
const CALM = { c5_year1: 1, c5_year2: 1, c5_farm: 1, c5_build: 1, c5_haul: 1, g1_spy: 1, j_end: 1 }; /* v18.77 the new chapter 5: side stories while the wheat grows, the bricks dry, the walls set */
Game.CALM = CALM; /* v30 js/mission.js adds the free time between missions */
Game.mainBusy = () => !!S && !CALM[S.step];
Game.questBusy = () => { if (!S) return false; if (!CALM[S.step]) return true; return !!(G.Life && G.Life.active(S).length); };
Game.sendHome = function (quiet) { let n0 = 0; for (const id in ENT.npcs) { const n = ENT.npcs[id]; if (!n.follow || !(EP.family && EP.family[id])) continue; n.follow = false; n0++; Game.npcWalk(id, n.d.x, n.d.z, () => { n.face = n.homeFace = n.d.face || 0; }, 2.2); } if (n0 && !quiet) G.UI.toast('함께 걷던 가족이 집으로 돌아갔어요'); return n0; };
/* v18.13b where a side quest points: done → its giver; its own place (loc) if it has one; otherwise what it asks for — the nearest
   animal of the kind to hunt (or the field where they roam), the nearest gathering spot for a missing item — and failing that the giver */
const near = (list, f) => { let b = null, bd = 1e9; for (const o of list) { if (!f(o)) continue; const d = Math.hypot(o.x - P.x, o.z - P.z); if (d < bd) { bd = d; b = o; } } return b; };
function seekFor(q) {
  const kill = q.kill || (q.hunt && q.hunt[0]);
  if (kill) { const a = G.Combat && near(G.Combat.wild(), o => o.sp === kill && o.st !== 'dead' && !o.dead); if (a) return { x: a.x, z: a.z };
    const z = near(EP.wildZones || [], o => (!o.on || o.on(S, Game)) && o.sp.some(e => e[0] === kill)); if (z) return { x: z.x, z: z.z }; }
  for (const k in q.take || {}) { if (Game.have(k, q.take[k])) continue;
    const n = near(ENT.nodes || [], o => { const t = NODE[o.type]; return !!t && !(S.nodes[o.id] > S.day) && ((t.give && t.give[k]) || t.fruit === k); }); if (n) return { x: n.x, z: n.z }; }
  return null; }
const sideT = () => { const tr = G.Life && G.Life.tracked(S); if (!tr || !tr.q) return null; const q = tr.q;
  if (G.Life.qOk(S, tr.id)) {
    if(q.giver==='kiin' && G.Cave && !G.Cave.inside()){
      const {x,z}=G.Cave.mouth;return {x,z};
    }
    return 'npc:' + q.giver;
  } return (typeof q.loc === 'function' ? q.loc(S) : q.loc) || seekFor(q) || 'npc:' + q.giver; };
Game.goalSide = () => !!(S.side && S.side.goal === 'side' && G.Life && G.Life.tracked(S)); // v18.13 the player chose a side quest as the goal (blue)
Game.target = function () {
  const st = EP.steps[S.step];
  let t = st && st.target ? (typeof st.target === 'function' ? st.target(S, Game) : st.target) : null;
  if (S.wp && S.wp.npc) { const n = ENT.npcs[S.wp.npc]; if (n) { S.wp.x = n.x; S.wp.z = n.z; } if (S.wp.q && S.side && (S.side.act[S.wp.q])) S.wp = null; }
  if (S.wp && Math.hypot(S.wp.x - P.x, S.wp.z - P.z) < (S.wp.r || 6) && !(G.FieldMap && G.FieldMap.active)) {
    if (S.wp.stops && S.wp.stops.length && G.FieldMap) G.FieldMap.next(S);
    else { if (!S.wp.npc) G.UI.toast(`${S.wp.n || '표시한 곳'}에 도착했어요`); S.wp = null; }
  }
  if (S.wp) return { x: S.wp.x, z: S.wp.z, wp: true, side: !!S.wp.q, npc: S.wp.npc };
  if (Game.goalSide()) { const r = resolveT(sideT()); if (r) return Object.assign({}, r, { side: true }); } // the chosen side quest first (blue); the story if it has nowhere to point
  const r = resolveT(t); if (r) return r;
  const r2 = resolveT(sideT()); return r2 ? Object.assign({}, r2, { side: true }) : null;
};
Game.resolveT = t => resolveT(t); Game.sideTarget = () => resolveT(sideT());
function resolveT(t) {
  if (!t) return null;
  if (typeof t === 'string') {
    const [k, id] = t.split(':');
    if (k === 'npc') { const n = ENT.npcs[id]; return n ? { x: n.x, z: n.z, npc: id } : null; }
    if (k === 'site') { const s = ENT.sites.find(x => x.id === id); return s ? { x: s.x, z: s.z } : null; }
    if (k === 'pen') { const p = pen(id); return p ? { x: p.gx === undefined ? p.x : p.gx, z: p.gz === undefined ? p.z : p.gz } : null; }
    if (k === 'field') { const f = (EP.fields || []).find(x => x.id === id); if (!f) return null; /* v18.56 point at the nearest ripe plot (the middle of the field was a plot waiting for water) */
      const ts = f.ts || 1.6, ca = Math.cos(f.ry || 0), sa = Math.sin(f.ry || 0); let best = null, bd = 1e9;
      for (let i = 0; i < f.cols; i++) for (let j = 0; j < f.rows; j++) { const p = S.plots[f.id + ':' + i + ',' + j]; if (!p || p.s !== 2 || !CROPS[p.c] || p.st < cropStages(p.c) - 1) continue; const cx = -f.cols * ts / 2 + (i + 0.5) * ts, cz = -f.rows * ts / 2 + (j + 0.5) * ts, x = f.x + cx * ca + cz * sa, z = f.z - cx * sa + cz * ca, d = Math.hypot(x - P.x, z - P.z); if (d < bd) { bd = d; best = { x, z }; } }
      return best || { x: f.x, z: f.z }; }
    if (k === 'spot') { const s = EP.spots[id]; return s ? { x: s[0], z: s[1] } : null; }
    if (k === 'node') { let b = null, bd = 1e9; for (const n of ENT.nodes) { if (!id.split(',').includes(n.type)) continue; if (S.nodes[n.id] > S.day) continue; const d = Math.hypot(n.x - P.x, n.z - P.z); if (d < bd) { bd = d; b = n; } } return b; }
  }
  return t;
}

// =================================================================== INTERACTION RESOLUTION
let ctx = null; Game.ctx = () => ctx;
let ctxN = 0;
function resolveContext() {
  const cands = [];
  const fx = Math.sin(P.face), fz = Math.cos(P.face);
  const over = P.x < 1000 && !!G.Lands && G.Lands.overseas(), none = []; /* v61 in a land overseas the wells, fields, stores and cats of Egypt lie 60 m below: only what belongs to that land is offered (Game.CTX.far) */
  // specials
  for (const sp of over ? none : ENT.specials) {
    const d = Math.hypot(sp.x - P.x, sp.z - P.z); if (d > (sp.r || 2.4)) { if ((++ctxN & 15) === 0 && sp.on) sp.on(S, Game); continue; } if (sp.on && !sp.on(S, Game)) continue; /* v48 how far first, then whether (the few that note something down when asked are still asked now and then) */
    cands.push({ d: d - 1.5, label: typeof sp.label === 'function' ? sp.label(S, Game) : sp.label, x: sp.x, z: sp.z, y: sp.y || 1.6, use: () => sp.use(S, Game), key: 'sp:' + sp.id, reach: sp.reach || 0.8, post: typeof sp.post === 'function' ? sp.post() : sp.post, approach: sp.approach, soft: sp.soft, far: sp.far }); /* (post: 서야 할 자리와 볼 쪽이 정해진 곳: 문, 책상) */ // v16.6: step right up to the thing you pick up
  }
  // npcs
  for (const id in ENT.npcs) { const n = ENT.npcs[id]; if (!n.vis || n.noTalkNow || (typeof n.d.noTalk === 'function' ? n.d.noTalk(S, Game) : n.d.noTalk)) continue; const d = Math.hypot(n.x - P.x, n.z - P.z); if (d > (n.d.talkR || 2.6)) continue;
    if (Math.abs(P.y - (n.y || 0)) > 1.4) continue; /* v18.14 on a roof (or below one): too far up to talk */
    cands.push({ d: d - 0.6, label: G.Persona && G.Persona.asleep(n) ? '깨우기' : n.d.label || '말하기', x: n.x, z: n.z, yAbs: n.y + (n.d.animal ? 1.4 : 2.1) * (n.scale || 1), use: () => talkTo(id), key: 'npc:' + id, npc: id }); }
  // stations
  for (const st of (!over && EP.stations) || none) { if (st.on && !st.on(S, Game)) continue; const d = Math.hypot(st.x - P.x, st.z - P.z); if (d > (st.r || 2.4)) continue;
    const a = stationAction(st); if (a) cands.push(Object.assign({ d: (st.type === 'well' || st.type === 'shop') && !a.disabled ? d - 1.2 : d, x: st.x, z: st.z, y: 1.4, key: 'st:' + st.id }, a)); } /* v18.21 drawing water comes before chatting with whoever stands at the well */
  // pens
  for (const p of (!over && EP.pens) || none) { if (p.hidden && p.hidden(S)) continue; const gx = p.gx === undefined ? p.x : p.gx, gz = p.gz === undefined ? p.z : p.gz; const d = Math.hypot(gx - P.x, gz - P.z); if (d > 3) continue;
    cands.push({ d: d + 0.2, label: `${p.n} 돌보기`, noMagnet:true, x: gx, z: gz, y: 1.4, use: () => G.UI.pen(p.id), key: 'pen:' + p.id }); }
  // sites
  for (const s of over ? none : ENT.sites) { if (siteBuilt(s.id) || (s.avail && !s.avail(S))) continue; const d = Math.hypot(s.x - P.x, s.z - P.z); if (d > (s.r || 4)) continue;
    const pr = S.siteWork && S.siteWork[s.id];
    if (pr && s.puzzle && G.Puzzle) { cands.push({ d: d + 0.3, label: `${s.n} · ${(s.stages || [])[pr.n] || '짓기'}`, x: s.x, z: s.z, y: 1.6, use: () => G.Puzzle.work(s), key: 'site:' + s.id }); continue; } // v18.14 granaries: each stage is a brick puzzle
    if (pr) { cands.push({ d: d + 0.3, label: `${s.n} 짓기 · ${(s.stages || [])[pr.n] || '일하기'} (${pr.n + 1}/${s.work})`, x: s.x, z: s.z, y: 1.6, anim: 'hoe', dur: 0.72, hits: 3, prop: 'hammer', fn: () => Game.siteWork(s), key: 'site:' + s.id, repeat: true }); continue; }
    cands.push({ d: d + 0.3, label: `${s.n} 짓기`, x: s.x, z: s.z, y: 1.6, use: () => G.UI.site(s), key: 'site:' + s.id }); }
  // plot ahead
  const t = over ? null : tileAt(P.x + fx * 1.05, P.z + fz * 1.05) || tileAt(P.x, P.z);
  if (t) { const a = plotAction(t); if (a) cands.push(Object.assign({ d: 0.6, x: t.x, z: t.z, y: 0.8, tile: t, key: 'plot:' + t.id }, a)); }
  // nodes
  const nearbyNodes = nodeCells.get(nodeCellKey(Math.floor(P.x / nodeCellSize), Math.floor(P.z / nodeCellSize)));
  for (const n of !over && nearbyNodes || emptyNodes) { const d = Math.hypot(n.x - P.x, n.z - P.z) - NODE[n.type].r; if (d > 1.6) continue; const a = nodeAction(n); if (a) cands.push(Object.assign({ d: d + 0.1, x: n.x, z: n.z, yAbs: n.y + (NODE[n.type].tree ? 2.4 : 0.9), node: n, key: 'node:' + n.id, repeat: true }, a)); }
  if (G.Combat) for (const c of G.Combat.context()) cands.push(c);
  for (const pv of Game.CTX) { if (EP.dlc && !pv.dlcOk) continue; /* v18.64 a story's own map: Joseph's fires, doors and beds are not offered there */ if (over && !pv.far) continue; const cs = pv(S, Game); if (cs) for (const c of cs) if (c && !(over && c.yAbs !== undefined && Math.abs(c.yAbs - P.y) > 8)) cands.push(c); }
  if (EP.context && !over) for (const c of EP.context(S, Game) || []) cands.push(c);
  if (S.step==='p_dream' && G.DW?.stage) {
    for (let i=cands.length-1;i>=0;i--) if(!cands[i].story) cands.splice(i,1);
  }
  if (inCave()) for (let i = cands.length - 1; i >= 0; i--) { const c = cands[i]; if (ENT.npcs[c.npc]?.d?.cave || /^(chem:light|st:f(B_|Cv))/.test(c.key || '')) continue; if (c.yAbs === undefined || Math.abs(c.yAbs - P.y) > 8) cands.splice(i, 1); } /* v50 no trees, wells or fields of the land below */
  if (S.q && S.q.riding) for (let i = cands.length - 1; i >= 0; i--) if (!cands[i].npc && !cands[i].rideOk) cands.splice(i, 1); /* v18.21 from the chariot you can talk, but not pick things up */
  // between two things at about the same distance, take the one in front of the hero (up to 0.5 m of preference)
  for (const c of cands) if (c.x !== undefined && !c.tile) { const dd = Math.hypot(c.x - P.x, c.z - P.z); if (dd > 0.3) c.d += (1 - ((c.x - P.x) * fx + (c.z - P.z) * fz) / dd) * 0.25; }
  /* v18.28 what A does first: a person > the thing the moment needs > lifting a loose thing > sleeping */
  for (const c of cands) { if (c.npc) c.d -= 0.45; else if (c.story) c.d -= 1.8; /* v18.67 a step of the story's own scene comes before a chat */ else if (c.key === 'lift') c.d += 0.5; else if (c.label === '잠자기') c.d += 1.2; if (c.disabled) c.d += 1.5; /* v18.34 a greyed-out 「오늘은 했어요」 no longer hides a live action */ }
  // A passer-by behind the shoulder should not take over a greeting.
  const animal=cands.find(c=>c.penFriend);
  if(animal){
    const gaze=c=>((c.x-P.x)*fx+(c.z-P.z)*fz)/Math.max(.01,Math.hypot(c.x-P.x,c.z-P.z));
    if(gaze(animal)>.856)for(const c of cands)
      if(c.npc&&!c.story&&gaze(c)<.55)c.d=Math.max(c.d,animal.d+.25);
  }
  cands.sort((a, b) => a.d - b.d);
  /* v18.34 a little stickiness: the prompt already shown keeps the A button unless the other is clearly nearer (they flickered while turning) */
  const pv = ctx && cands.find(c => c.key && c.key === ctx.key); if (pv && pv !== cands[0] && !pv.disabled && pv.d - cands[0].d < 0.2) return pv;
  return cands[0] || null;
}
function stationAction(st) {
  if (st.type === 'well') { if (G.DrawWater) return G.DrawWater.action(st); /* v59 js/drawwater.js: at the rim, over the opening, with the rope */ const mx = S.jarMax; if (!(tool('jar') || tool('bigjar'))) return { label: '물항아리가 없어요', disabled: true }; if (S.water >= mx) return { label: '항아리가 가득 찼어요', disabled: true }; return { label: '물 긷기', anim: 'pick', dur: 1.1, hits: 2, prop: 'jar', well: G.WELL.stand, fn: () => { S.water = mx; G.UI.toast(`물을 길었어요 (${mx}/${mx})`); G.UI.hud(); checkStep(); } }; }
  if (st.type === 'bed') return { label: '잠자기', use: () => G.UI.sleepAsk() };
  if (st.torchOnly) return { label: '횃불기둥 · 횃불을 들면 불을 옮겨요', disabled: true }; /* v18.35 cave torch pillars: fire for a torch, nothing else */
  if (st.type === 'fire' && S.step === 'p_wake') return null; if (st.type === 'fire' && !st.oven && G.Fireside && G.Fireside.sit && G.EP && EP === G.EP.joseph) return { label: '모닥불가에 앉기', use: () => G.Fireside.sit(st) }; /* v18.23 sit first; cooking is in the fireside menu */
  if (st.type === 'fire' && G.Hearth) return { label: st.oven ? '화덕에서 요리하기' : '모닥불에서 요리하기', use: () => G.Hearth.open(st) };
  if (st.type === 'fire' || st.type === 'loom' || st.type === 'press') return { label: st.type === 'fire' ? '모닥불에서 요리하기' : st.type === 'loom' ? '베틀에서 짜기' : '기름틀 쓰기', use: () => G.UI.menu('craft') };
  if (st.type === 'shop') { if (st.open && !st.open(S)) return { label: st.closed || '장사가 끝났어요', disabled: true }; return { label: st.label || '장터', use: () => G.UI.shop(st.shop) }; }
  if (st.type === 'smith') return { label: '화덕에서 장비 손보기', use: () => G.UI.menu('gear') };
  if (st.type === 'tan') return { label: '가죽 무두질하기', use: () => G.UI.menu('craft') };
  if (st.type === 'custom') return st.action(S, Game);
  return null;
}
Game.nearStation = function (type) { for (const st of EP.stations || []) { if (st.type !== type) continue; if (st.on && !st.on(S, Game)) continue; if (Math.hypot(st.x - P.x, st.z - P.z) < 6) return true; } return false; };
function talkTo(id) {
  const n = ENT.npcs[id]; if(!n)return;
  n.talking = true; n.lookAt = true;
  if (P.cpose && !P.cpose.hold) P.cpose = null; if (P.emote && G.Acts) G.Acts.stop(); // stop a passing gesture (stretch, wave…) before speaking
  if (!n.d.animal) { P.face = Math.atan2(n.x - P.x, n.z - P.z); Game.dlgNpc = n; G.Gaze?.at(P,n,.38); }
  if (G.Persona && G.Persona.asleep(n) && G.Persona.wake(n)) return; /* v18.14 asleep at night: the first word wakes them */
  const st = EP.steps[S.step]; let h = st && st.talk && st.talk[id];
  const done = () => { n.talking = false; };
  if (h) { const r = h(S, Game); if (r === false) { } else return; }
  if (G.Life && G.Life.talk(id)) return;
  if (G.NpcAI && G.NpcAI.talk(n)) return;
  const def = EP.talk && EP.talk[id]; if (def) { if (def(S, Game) !== false) return; }
  let chat = null; if (n.d.chat) { const ls = typeof n.d.chat === 'function' ? n.d.chat(S, Game) : n.d.chat; if (ls && ls.length) { const l = ls[Math.floor(Math.random() * ls.length)]; chat = (Array.isArray(l) ? l : [l]).map(x => typeof x === 'string' ? { n: n.name, t: x } : x); } }
  if (G.Bond && !n.d.animal && !n.d.noBond) { n.id = id; G.Bond.talk(n, chat, done); return; } // v16.2: 친밀도 · family time
  if (chat) { G.UI.say(chat, done); return; }
  G.UI.say([{ n: n.name, t: '평안하세요.' }], done);
}
Game.talkTo = talkTo;
// 상호작용 자석: A를 누르면 대상 쪽으로 몸을 돌리고, 조금 멀면 알맞은 거리까지 스르륵 다가간 뒤에 행동합니다
// (밭 타일·전투·탈것·비활성 행동은 제외). 0.3초 안에 못 닿으면 그 자리에서 그냥 합니다.
function moveIntent() {
  const k = INPUT.keys;
  return Math.hypot(INPUT.mx + (+!!k.KeyD - +!!k.KeyA), INPUT.my + (+!!k.KeyS - +!!k.KeyW));
}
/* 손맛 숫자 (한 곳): stop = 다 걷던 빠르기에서 설 때의 제동 배율(작을수록 길게 섬, 예전 .57), stopFrom..stopFull = 그 배율로 넘어가는 빠르기(m/s). ?feel=0 이면 예전 그대로 */
const FEELK = /[?&]feel=0\b/.test(location.search) ? { stop: .57, stopFrom: 1.5, stopFull: 3.2 } : { stop: .34, stopFrom: 1.5, stopFull: 3.2 };
Game.FEELK = FEELK;
const MAG_STOP = a => a.approach || (a.npc ? 1.25 : a.well ? a.well : a.node ? (NODE[a.node.type].r || 0.4) + 0.75 : a.reach || 1.0);
function magnetFor(a) {
  if (!a || a.disabled || (a.tile && !a.approach) || a.x === undefined || (a.noMagnet && !a.approach) || P.ride || P.swim || P.act || P.magnet || (G.Cine && G.Cine.on)) return false;
  if (a.post) {
    a.prepare?.();
    const {x,z,face}=a.post;
    if(Math.hypot(x-P.x,z-P.z)<.067 && Math.abs(angDiff(P.face,face))<.13)return false;
    P.magnet={a,x,z,t:0,held:moveIntent()>.5};
    if(a.post.via && Math.hypot(a.post.via[0]-x,a.post.via[1]-z)<Math.hypot(P.x-x,P.z-z)+.3){P.magnet.x=a.post.via[0];P.magnet.z=a.post.via[1];P.magnet.via=1;} /* (계단처럼 먼저 지나야 할 곳) */
    return true;
  }
  if (!a.approach && P.y > W.heightAt(P.x, P.z) + 0.9) return false; /* v18.12j standing up high (a roof): never glide toward the target, that walked Joseph off the edge */
  const d = Math.hypot(a.x - P.x, a.z - P.z), stop = MAG_STOP(a), want = Math.atan2(a.x - P.x, a.z - P.z);
  if ((a.approach ? Math.abs(d-stop)<.09 : d <= stop + 0.15) && Math.abs(angDiff(P.face, want)) < (a.approach ? .12 : .5)) return false; // already there and facing it
  P.magnet = { a, x: a.x, z: a.z, stop, t: 0, held: moveIntent() > 0.5 }; return true; /* v18.34 held: the stick was already down when A was pressed */
}
// Carry the walking velocity through a tap. Starting a fresh step at the
// target speed changes the length of a stride underneath the planted foot.
// Limit acceleration along the approach and brake into the last handspan.
function approachSpeed(x,z,delta,limit,dt){
  const length=Math.abs(delta),sign=Math.sign(delta);
  const speed=Math.max(0,sign*(x*P.vx+z*P.vz));
  return sign*Math.min(limit,speed+dt*11.8,Math.sqrt(22.6*length),length*(-Math.expm1(-dt*12))/dt);
}
function magnetUpdate(dt) {
  const m = P.magnet; if (!m) return false; if(!(dt>0))return true; m.t += dt;
  if (m.a.post) {
    const dx=m.x-P.x, dz=m.z-P.z, d=Math.hypot(dx,dz);
    if(m.via && (d<.3 || m.stall>.3 || m.t>2.6)){m.via=0;m.x=m.a.post.x;m.z=m.a.post.z;m.t=m.stall=0;return true;}
    const travel=Math.atan2(dx,dz), target=m.via?travel:m.a.post.face;
    // A step to the side is preferable to turning a full circle at a door.
    const wt=clamp((d-.19)/.87,0,1);
    const aim=target+clamp(angDiff(target,travel),-1.2,1.2)*wt;
    const angle=angDiff(P.face,aim);
    P.face+=clamp(angle*(-Math.expm1(-dt*14)),-7*dt,7*dt);
    const ds=d>.017?dt*approachSpeed(dx/d,dz/d,d,2.58*clamp(2.1-Math.abs(angle),0,1),dt):0;
    const ox=P.x,oz=P.z;
    if(d>.017 && ds>0) W.move(P,dx/d*ds,dz/d*ds,.38,P.y);
    P.vx=(P.x-ox)/Math.max(.001,dt); P.vz=(P.z-oz)/Math.max(.001,dt);
    P.spd=Math.hypot(P.vx,P.vz);
    if(m.a.soft) m.stall=P.spd<.2&&d>.1?(m.stall||0)+dt:0; /* (soft: 막혀서 못 가면 거기서 그대로 해요, 이야기가 멈추지 않게) */
    if ((!m.via && d<.068 && Math.abs(angle)<.105) || !m.via && (m.t>(m.a.post.via?3.2:1.91) || m.stall>.3) || P.climb || P.ride || Game.cineOn) {
      P.magnet=null; P.vx=P.vz=P.spd=0;
      if(P.climb || P.ride || Game.cineOn)return true;
      if(d>(m.a.penFriend?.116:.24) && !m.a.soft)G.UI.toast(m.a.penFriend?'곁에 설 자리가 좁아요':m.a.far||'입구 앞으로 조금 더 다가가세요');
      else Game.useAction(m.a,true);
    }
    return true;
  }
  if (m.a.approach) {
    // A short, cancellable walk to a precise working distance. Rotate first,
    // step back if the player is on top of the object, then settle both feet.
    const dx=m.x-P.x, dz=m.z-P.z, d=Math.hypot(dx,dz);
    const want=d>.025?Math.atan2(dx,dz):P.face, angle=angDiff(P.face,want);
    P.face+=clamp(angle*(-Math.expm1(-dt*13)),-7*dt,7*dt);
    const delta=d-m.stop, room=clamp((1.55-Math.abs(angle))*1.1,0,1);
    const vel=approachSpeed(Math.sin(want),Math.cos(want),delta,(delta<0?1.35:2.2)*room,dt);
    const ox=P.x, oz=P.z;
    if(dt>0 && Math.abs(delta)>.019) {
      W.move(P,Math.sin(want)*vel*dt,Math.cos(want)*vel*dt,.38,P.y);
      if(EP.bounds)EP.bounds(P,S);
    }
    P.vx=(P.x-ox)/Math.max(.001,dt); P.vz=(P.z-oz)/Math.max(.001,dt);
    P.spd=Math.hypot(P.vx,P.vz);
    if(m.a.soft) m.stall=P.spd<.2&&Math.abs(angle)<.5&&Math.abs(delta)>.06?(m.stall||0)+dt:0;
    if ((Math.abs(delta)<.05 && Math.abs(angle)<.09) || m.t>(m.a.soft?2.1:1.55) || m.stall>.25) {
      P.magnet=null; P.vx=P.vz=P.spd=0;
      if(Math.abs(delta)>.37 && !m.a.soft) G.UI.toast('조금 더 가까이 다가가세요');
      else Game.useAction(m.a,true);
    }
    return true;
  }
  const dx = m.x - P.x, dz = m.z - P.z, d = Math.hypot(dx, dz) || 1e-3, want = Math.atan2(dx, dz);
  P.face += clamp(angDiff(P.face,want)*-Math.expm1(-dt*18),-9.65*dt,9.65*dt);
  const go=d-m.stop,ox=P.x,oz=P.z;
  if(go>.02){
    const room=clamp(2.08-Math.abs(angDiff(P.face,want)),0,1);
    const ds=approachSpeed(dx/d,dz/d,go,3.42*room,dt)*dt;
    W.move(P,dx/d*ds,dz/d*ds,.38,P.y);
    if(EP.bounds)EP.bounds(P,S);
  }
  P.vx=(P.x-ox)/dt;P.vz=(P.z-oz)/dt;
  P.spd=Math.hypot(P.vx,P.vz);
  if((go<=.036&&Math.abs(angDiff(P.face,want))<.25)||m.t>.578){
    P.magnet=null;P.vx=P.vz=P.spd=0;
    Game.useAction(m.a,true);
  }
  return true;
}
Game.useAction = function (a, mag) {
  if (!mag && (P.magnet || magnetFor(a))) return; // (a second press while gliding is ignored)
  if (a && !a.disabled && P.ride && !a.rideOk && G.Ride) G.Ride.dismount(true);
  if (!a || a.disabled) { if (a && a.seedless) G.UI.toast('씨앗이 없어요. 상인에게 사거나 수확해서 얻을 수 있어요'); if (a && a.needWater) G.UI.toast('우물이나 물가에서 물을 길어 오세요'); return; }
  if (a.use) { a.use(); return; }
  if (P.act) return;
  P.act = a.anim || 'gather'; P.actT = 0; P.actDur = a.dur || 0.6; P.actHits = a.hits || 1; P.actFn = a.fn; P.actProp = a.prop || null; P.fired = false; P.actRepeat = !!a.repeat; P.actHit = a.hit || 0.55; /* v59 the moment of the deed within the movement */
  P.caveContainer=a.caveOpen?G.Caves?.current():null;
  P.actionTurn=null;
  if(!a.tile&&a.x!==undefined){
    const face=Math.atan2(a.x-P.x,a.z-P.z);
    G.Continuity?.prepare(P,face);
    P.face=face;
  }
};
Game.pressAction = function () { if (G.Cine && G.Cine.on) { G.Cine.skip(); return; } if (G.Combat && G.Combat.fish && G.Combat.fishPress()) return; if (G.UI.busy()) { G.UI.advance(); return; } if (ctx) Game.useAction(ctx); };

// =================================================================== PLAYER UPDATE
/* v18.24 where Joseph walks rather than runs: the villages (Egypt's towns, the workers' village, Byblos), Hebron's camp, Potiphar's estate,
   the palace, the vizier's house and inside any house. Checked a few times a second, not every frame. */
const TOWN_EXTRA = [[176, 152, 20], [-30, -162, 18], [10, -141, 20]];
let townT = 0;
function townTick(dt) { if (inCave()) { P.town = false; townT = 0; return; } if ((townT -= dt) > 0) return; townT = 0.35; P.town = townAt(P.x, P.z); }
function townAt(x, z) { if (!S) return false; const f = S.flags || {}; if (f.inHouse) return true; if (G.Lands && G.Lands.overseas()) return G.Lands.town(x, z);
  for (const v of EP.villages || []) { if (v.when && !v.when(S)) continue; if (Math.hypot(v.x - x, v.z - z) < v.r + 2) return true; }
  if (EP.id === 'joseph') { for (const [tx, tz, r] of TOWN_EXTRA) if (Math.hypot(tx - x, tz - z) < r) return true; if (x > -51 && x < 16 && z > 26 && z < 84) return true; }
  return false; }
Game.townAt = townAt;
// Called after the skeleton is posed, so the sound and dust coincide with the
// heel that actually lands, including the first stride after an idle or a turn.
function footfall(st) {
  const lm = P.rig.lm;
  if (st.flight?.touch) {
    const surf=inCave()?'stone':W.surfAt?.(P.x,P.z)||'sand';
    sfx('step',{surf,vol:st.flight.force*.58+.3,pitch:.97-st.flight.force*.21,gap:.082});
    P.lastStepPh=null;
    return;
  }
  if (!lm || lm.mode !== 'move' || st.speed < 0.55 || !P.grounded || Game.cineOn ||
      P.ride || P.swim || P.board || P.climb || P.sit || P.kneel || P.sleeping ||
      P.act || P.dodgeT > 0 || P.knock || P.downed || P.atk?.step) {
    P.lastStepPh = null;
    return;
  }
  const beat = Math.floor((st.phase + lm.ext) / Math.PI - 0.5);
  const prev = P.lastStepPh;
  P.lastStepPh = beat;
  if (prev == null || beat !== prev + 1) return;
  const foot = P.rig.world[beat & 1 ? HBI.footR : HBI.footL];
  const x = foot[12], z = foot[14], water = EP.waterAt && EP.waterAt(x, z, S);
  const wet = P.y < (water ? water.level : W.water ? W.water.level : -99) + 0.05;
  const surf = inCave() ? 'stone' : wet ? 'water' : W.surfAt ? W.surfAt(x, z) : 'sand';
  if (surf === 'sand' && G.SandPrint) G.SandPrint.press(x + Math.sin(P.face) * 0.055, z + Math.cos(P.face) * 0.055, P.face, beat & 1 ? 0 : 1, 1, Math.min(1, 0.8 + st.speed * 0.05)); // v72
  sfx('step', { surf, vol: Math.min(1, 0.35 + st.speed / 8), pitch: 0.9 + Math.random() * 0.2, gap: 0.12 });
  if (st.speed > 4.5 && !wet) {
    const grass = surf === 'grass';
    FX.burst(x, foot[13], z, grass ? 1 : 2, grass
      ? { c: [0.62, 0.74, 0.32], sp: 0.7, up: 1.3, size: 0.07, a: 0.9, g: 3.4 }
      : { c: [0.9, 0.82, 0.66], sp: 0.5, up: 0.55, size: 0.26, a: 0.55, g: 0.35 });
  }
}
function freeLag() { CAM.lag = 0; CAM.lagA = undefined; CAM.lagX = false; } /* the stick means the picture again */
function updatePlayer(dt) {
  if (CAM.lag && (P.ride || P.board || P.climb || P.magnet || SET.fixView || !SET.autoCam || G.UI.busy())) freeLag();
  P.travelSpeed = undefined;
  if((P.climb||P.board||P.magnet)&&(P.jumpLoad||P.jumpAir))G.JumpMotion.cancel(P);
  if (P.board && G.Board) { G.Board.update(dt); return; } /* v50 js/getup.js getting on or off a wagon or a mount */
  if (G.Climb) { G.Climb.frame(dt); if (P.climb) { G.Climb.update(dt); if (G.Acts) G.Acts.update(dt); return; } }
  const busy = G.UI.busy(); if (P.magnet && (busy || (G.Cine && G.Cine.on))) P.magnet = null;
  if (P.magnet) { const sm = moveIntent(); if (P.magnet.held) { if (sm < 0.3) P.magnet.held = false; } else if (sm > 0.5) P.magnet = null; } /* the player steers away: cancel (v18.34 only a new push: A pressed while walking no longer does nothing) */
  if (P.magnet && magnetUpdate(dt)) { const g1 = W.heightAt(P.x, P.z); if (P.grounded) P.y = Math.max(g1, EP.floor ? (EP.floor(P.x, P.z, S) ?? g1) : g1); return; }
  let mx = INPUT.mx + ((INPUT.keys.KeyD ? 1 : 0) - (INPUT.keys.KeyA ? 1 : 0)), my = INPUT.my + ((INPUT.keys.KeyS ? 1 : 0) - (INPUT.keys.KeyW ? 1 : 0));
  let mag = Math.min(1, Math.hypot(mx, my)); if (busy || P.act || P.lock || P.downed || P.knock || P.landT > 0.25 || (P.stag && P.stag.t < 0.3)) mag = 0;
  if (G.Lock && G.Lock.aim && !busy && G.Lock.steer(mx, my, dt)) mag = 0; // aiming a throw: the stick moves the landing mark
  if (P.emote && mag > 0.15 && !(G.Acts && G.Acts.walkable(P.emote.k)) && !(G.Sling && G.Sling.on) /* the whirl and the drawn bow go on while he walks: the legs carry him, the arms keep the aim */) G.Acts.stop(); if (P.emote && G.Acts && G.Acts.locks(P.emote.k)) mag = 0;
  seatTrack(P, !!(P.emote && SITS.test(P.emote.k)));
  mag = mag < 0.1 ? 0 : Math.pow((mag - 0.1) / 0.9, 1.15);
  const underground = inCave();
  const wO = !underground && EP.waterAt ? EP.waterAt(P.x, P.z, S) : null; /* v18.34 a sea of its own (Byblos) */
  const g0 = underground ? P.y : wO ? wO.bed : W.heightAt(P.x, P.z), wl = wO ? wO.level : W.water ? W.water.level : -99; const flo = !underground && EP.floor ? EP.floor(P.x, P.z, S) : null, top = Math.max(typeof flo === 'number' ? flo : -99, P.supportY === undefined ? -99 : P.supportY);
  P.swim = g0 < wl - 0.75 && !(top > wl + 0.05 && P.y > top - 0.6); /* v50 a floor high above the river bed is dry (in two caves he was "swimming": slow, and his torch went out); v61 and so is anything else he stands on over deep water: on the planks of the Nile quay he "swam", sank out of sight under them and came away soaked */ if (P.swim && W.stairAt) { const st = W.stairAt(P.x, P.z); if (st !== null && st > wl - 0.75 && P.y > st - 0.4) P.swim = false; } /* steps that go down into the river: he walks on them until the water is deep over the step itself, whatever the river bed below is */
  P.sIdle = mag > 0 ? 0 : (P.sIdle || 0) + dt; if (P.exhausted || P.sIdle > 0.7) P.sprint = false; /* v18.34 달리기 pressed before moving still runs (it switched off on the next frame) */ /* v18.34 달리기 in deep water = a fast crawl stroke */
  townTick(dt); if (P.chaseT > 0) P.chaseT -= dt; const XS = G.Extras, town = P.town && !P.ride && !(S.q && S.q.riding) && !(P.chaseT > 0) && S.step !== 'c2_flee' && !(S.q && S.q.flee) && !(XS && ((XS.hide && XS.hide.on) || (XS.herd && XS.herd.on))); /* v18.24 inside a village: 달리기 is only a brisk walk, and it costs no breath */
  let target = 0; const wades = g0 < wl && P.y < wl + 0.05; /* v61 his feet are in it: a quay, a bridge or a far land over the river does not hold him back */
  const RD = P.ride && G.Ride ? G.Ride.spec(P.ride) : null; if (RD && P.swim) G.Ride.dismount(false, '물이 깊어 내렸어요');
  if (mag > 0 && RD) { target = mag < 0.6 ? lerp(1.2, RD.walk * 0.62, mag / 0.6) : lerp(RD.walk * 0.62, RD.walk, (mag - 0.6) / 0.4); if (P.sprint && mag > 0.45 && !P.ride.tired) target = RD.run; if (wades) target *= 0.6; }
  else if (mag > 0) { target = town ? (mag < 0.6 ? lerp(0.9, 2.1, mag / 0.6) : lerp(2.1, 3.0, (mag - 0.6) / 0.4)) : mag < 0.6 ? lerp(0.9, 2.3, mag / 0.6) : lerp(2.3, 4.3, (mag - 0.6) / 0.4); if (P.sprint && mag > 0.45) target = town ? 3.8 : 7.2; /* v18.66 a walk is a walk (4.8 → 4.3 m/s), the run a little less hurried */ /* (in a village the legs keep a walking stride: the run blend starts at 3 m/s) */ if (P.limp) target *= 0.72; if (P.atk) target *= P.atk.k === 'staff' ? 0 : 0.3; if (P.swim) target = P.sprint && mag > 0.3 && !P.exhausted ? 5.4 : Math.min(target, 2.3); /* v18.40 a hard crawl: clearly faster, paid for in breath */ else if (wades) target *= 0.7; if (P.exhausted) target = Math.min(target, 2.0); if (P.crouch) target = Math.min(target, P.swim ? target : 1.75); }
  if (G.Surv && target > 0) target *= G.Surv.mul;
  if (G.Scout?.on) target = Math.min(target, (.38+.557*mag)*(P.crouch?.68:1));
  if (P.staffGuard) target = Math.min(target, 1.55);
  if (EP.speedMul && target > 0) target *= EP.speedMul(S, P, mag);
  /* v66 where the game itself swings the eye round him (js/doors.js: on his way out of a house), the stick he is holding keeps its meaning: he walks on straight
     until he lets go or steers anew. CAM.lag = how far the eye was turned under his thumb */
  if (CAM.lag) { const sa = Math.atan2(mx, my); if (!mag) freeLag(); else { if (CAM.lagA === undefined) CAM.lagA = sa; if (Math.abs(angDiff(CAM.lagA, sa)) > 1) CAM.lagX = true; if (CAM.lagX) { CAM.lag *= Math.exp(-dt * 6); if (Math.abs(CAM.lag) < .02) freeLag(); } } }
  const yaw = CAM.yaw - (CAM.lag || 0); const fx = -Math.sin(yaw), fz = -Math.cos(yaw), rx = Math.cos(yaw), rz = -Math.sin(yaw);
  let dx = fx * (-my) + rx * mx, dz = fz * (-my) + rz * mx; const dl = Math.hypot(dx, dz) || 1; dx /= dl; dz /= dl;
  if(mag>.105 && !underground)G.Homes?.pushDoor?.(dx,dz);
  /* v18.24 the chariot cannot pivot on the spot: the horses swing round slowly (slower the faster they run), the wagon rolls where they face, and a sharp turn costs speed */
  /* v18.25 on the wagon the stick only turns the horses; the pace comes from the reins (A taps, 「정지」, 「후진」) in cart.js */
  const horseOn = !!(G.Ride && G.Ride.isHorse && G.Ride.isHorse()), cartOn = !!(S.q && S.q.riding && S.q.chariotOk) || horseOn, cartV = horseOn ? G.Ride.steer(dt) : cartOn && G.Cart && G.Cart.steer ? G.Cart.steer(dt, mag, dx, dz) : null; if (cartV) target = 0;
  const tvx = dx * target, tvz = dz * target;
  if (EP.walkLimit) target=Math.min(target,EP.walkLimit(S));
  const FL = G.Motion.feel(), acc = target > P.spd ? (P.grounded ? FL.acc : FL.air) : FL.dec;
  const freeFoot = P.grounded && !P.ride && !cartOn && !P.swim && !P.atk && !P.dodgeT && !P.lungeT;
  const braking = freeFoot && !mag && !target;
  // Let the last step end at a doorway instead of coasting through it.
  /* 손맛: 걷거나 달리다 막대를 놓으면 그 자리에 얼어붙지 않고 한두 걸음으로 몸을 세워요 (놓은 순간의 빠르기만큼 길게; 천천히 걷다 서면 예전 그대로) */
  if (braking) { if (!P.brk0) P.brk0 = Math.max(.01, Math.hypot(P.vx, P.vz)); } else P.brk0 = 0;
  const k = -Math.expm1(-acc * dt * (braking ? (P.act || busy ? 1 : lerp(.57, FEELK.stop, smooth(FEELK.stopFrom, FEELK.stopFull, P.brk0))) : 1/3));
  /* v24 조작감: on the ground the speed and the heading are eased separately — a change of direction swings the run round at full
     pace instead of blending the old and new velocity through zero (that felt like sliding on ice). A near-reversal at speed still
     brakes through, as a body would. */
  const sp0 = Math.hypot(P.vx, P.vz), want = Math.atan2(dx, dz), hd = sp0 > 0.05 ? Math.atan2(P.vx, P.vz) : want, dA = angDiff(hd, want);
  if (mag > 0 && target > 0 && P.grounded && !P.swim && !cartV && !(Math.abs(dA) > 2.5 && sp0 > 2.2)) {
    const h1 = hd + dA * (1 - Math.exp(-dt * FL.turn * (1.6 + 1.4 * (1 - Math.min(1, sp0 / 4)))));
    const pivot = freeFoot ? smooth(.85,2.72,Math.abs(angDiff(P.face,want))) : 0;
    const sp1 = lerp(sp0, target*(1-.62*pivot), Math.max(k,pivot*(-Math.expm1(-dt*9))));
    P.vx = Math.sin(h1) * sp1; P.vz = Math.cos(h1) * sp1; }
  else { P.vx = lerp(P.vx, tvx, k); P.vz = lerp(P.vz, tvz, k); }
  if (braking && Math.hypot(P.vx,P.vz)<.048) P.vx=P.vz=0;
  if (cartV) { P.vx = cartV[0]; P.vz = cartV[1]; }
  if (P.dodgeT > 0) { // dodge roll: quick dash in the stick direction (or backwards from the target), brief invulnerability
    if (!P.dodgeDir) { let ddx = mag > 0 ? dx : -Math.sin(P.face), ddz = mag > 0 ? dz : -Math.cos(P.face); P.dodgeDir = [ddx, ddz]; P.face = mag > 0 ? Math.atan2(ddx, ddz) : P.face; }
    P.dodgeT -= dt; const sp = 9.5 * (P.limp ? 0.75 : 1) * Math.min(1, P.dodgeT * 4 + 0.3); P.vx = P.dodgeDir[0] * sp; P.vz = P.dodgeDir[1] * sp; }
  if (P.lungeT > 0) { P.lungeT -= dt; P.vx = P.lungeDir[0] * P.lungeV; P.vz = P.lungeDir[1] * P.lungeV; }
  { const s = P.atk && P.atk.step; if (s && !P.atk.charging) { /* v32 a blow is a step: the body goes in with the wind-up and is there when it lands */ const u = (P.atk.t - s.a) / (s.b - s.a), v = G.Swift && !G.Swift.off ? G.Swift.step(P.atk, s) : u > 0 && u < 1 ? 6 * u * (1 - u) * s.d / (s.b - s.a) : 0; P.vx = Math.sin(s.f) * v; P.vz = Math.cos(s.f) * v; } }
  if (P.tintT > 0) { P.tintT -= dt; if (P.tintT <= 0) P.tint = null; }
  if(underground && (P.leap||P.balance>0)) G.Caves.steerLeap(P,dt,mag,dx,dz);
  P.spd = Math.hypot(P.vx, P.vz);
  const guardTarget = P.staffGuard && G.Combat.target();
  const aim = P.ride ? null : P.atk?.tg || (guardTarget && Math.hypot(guardTarget.x - P.x, guardTarget.z - P.z) < 6 ? guardTarget : null);
  if (aim && aim.st !== 'dead' && aim.st !== 'gone') P.face += angDiff(P.face, Math.atan2(aim.x - P.x, aim.z - P.z)) * Math.min(1, dt * 14);
  else if (!P.leap && mag > 0 && P.atk?.k !== 'staff' && !cartOn && !(P.dodgeT > 0) && (P.spd > 0.25 || P.grounded)) { // face the stick (not the lagging velocity); pivot faster from a standstill
    const want = Math.atan2(dx, dz), piv = 1 + 1.2 * (1 - Math.min(1, P.spd / 3)), da = angDiff(P.face, want) * (1 - Math.exp(-dt * (P.grounded ? FL.turn * piv : 5))), mx1 = (P.spd > 2 ? 9.5 : 12.5) * dt; P.face += clamp(da, -mx1, mx1); /* v32 a body takes a third of a second to come about */ } /* v18.42 the same turn at 30 and 60 fps (it snapped round in one frame at 30) */
  if(P.jumpAir?.rail)G.JumpMotion.steerRail(P,dt);
  // move with slope check
  // swept in short steps so a sprint, a dodge or a slow frame never tunnels through a wall
  const stepStartX = P.x, stepStartZ = P.z;
  P.hit = null; const mvL = Math.hypot(P.vx, P.vz) * dt, nSub = Math.min(10, Math.max(1, Math.ceil(mvL / 0.16)));
  for (let si = 0; si < nSub; si++) {
    const ox = P.x, oz = P.z, oh = W.heightAt(ox, oz);
    P.x += P.vx * dt / nSub; P.z += P.vz * dt / nSub;
    const fl = (x, z) => EP.floor ? EP.floor(x, z, S) : null;
    // v16.9 a floor more than a step above your feet is a wall (you can't walk up out of the pit onto its collar)
    const steep = (x, z) => { const f = fl(x, z); if (f !== null && f !== undefined ? f > P.y + 0.6 : W.heightAt(x, z) > oh + 0.01 && W.slopeAt(x, z) > 0.6) return true;
      /* a stair's flank and back are walls: the flight is entered at its foot or from its landing, and the body stops a hand's breadth before its side (js/world.js stairWall) */
      if (W.stairWall && W.stairWall(ox, oz, x, z, P.y)) return true;
      return false; };
    if (steep(P.x, P.z)) { // too steep: keep whichever axis still goes somewhere, so the hero slides along the hillside instead of sticking
      const ax = !steep(P.x, oz), az = !steep(ox, P.z);
      if (ax && (!az || Math.abs(P.vx) >= Math.abs(P.vz))) { P.z = oz; P.vz *= 0.5; } else if (az) { P.x = ox; P.vx *= 0.5; } else { P.x = ox; P.z = oz; P.vx *= 0.3; P.vz *= 0.3; } }
    if(!underground&&!Game.cineOn&&!P.ride&&!cartOn&&!P.swim&&P.grounded&&ENT.animals.length)
      G.Flock.pass(P,ENT.animals,ox,oz);
    if (W.stairPush && !underground && !P.ride) W.stairPush(P, P.y);
    W.settle(P, 0.38, P.y);
  }
  if (P.onSeat && seatRise(P, dt, 0.38)) W.settle(P, 0.38, P.y);
  /* nobody is pushed into the side of a flight of stairs (by a passer-by's shoulder, a wall's corner): being inside it would put him on its top in one frame */
  if (W.stairAt && !underground) { const sy = W.stairAt(P.x, P.z); if (sy !== null && sy > P.y + 0.75) { const s0 = W.stairAt(stepStartX, stepStartZ); if (s0 === null || s0 <= P.y + 0.75) { P.x = stepStartX; P.z = stepStartZ; } } }
  for (const n of P.follow) { } // followers don't block
  if (!underground && G.Climb && P.hit) G.Climb.tryGrab(P, dt, mag, dx, dz); else P.grabT = 0;
  const h = W.half - 6; if (!(EP.waterAt && EP.waterAt(P.x, P.z, S)) && !((Math.abs(P.x) > h || Math.abs(P.z) > h) && EP.floor && typeof EP.floor(P.x, P.z, S) === 'number')) { /* v50 nor on a pier or floor of its own: he stopped dead half way along the quay of Byblos */ P.x = clamp(P.x, -h, h); P.z = clamp(P.z, -h, h); } /* v18.34 a sea of its own (Byblos) reaches past the map's edge */
  if (EP.bounds) EP.bounds(P, S);
  if (dt > 0 && P.grounded && !P.ride && !cartOn && !P.swim) {
    P.travelSpeed = Math.min(P.spd, Math.hypot(P.x - stepStartX, P.z - stepStartZ) / dt);
  }
  // vertical
  const terrainY = W.heightAt(P.x, P.z);
  let gnd = terrainY; if (EP.floor) { const f2 = EP.floor(P.x, P.z, S); if (f2 !== null && f2 > gnd - 0.3) gnd = Math.max(gnd, f2); }
  if (!underground && G.climbTopAt) { const tp = G.climbTopAt(W, P.x, P.z, P.y, P._rest || !!P.onSeat); if (tp > gnd) gnd = tp; } /* flat roofs and wall tops you climbed onto */ const floor = P.swim ? Math.max(gnd, wl - 1.25) : gnd;
  // Give the pose solver the resolved surface too. A roof may be several
  // metres above the ground sampled from the terrain height field.
  P.supportY=floor;
  P.onTerrain=floor===terrainY && !underground;
  // On a continuous downhill path a runner can lose more height in one
  // step than gravity covers that frame. Stay planted on walkable terrain.
  // Roofs, ledges, bridges and real falls still use the airborne controller.
  if (P.grounded && P.vy<=0 && P.y>floor && !P.swim && !P.ride && !cartOn && P.onTerrain &&
      Math.abs(P.y-W.heightAt(stepStartX,stepStartZ))<.025 &&
      P.y-floor<=Math.min(.237,.006+.77*Math.hypot(P.x-stepStartX,P.z-stepStartZ))) P.y=floor;
  if (P.swim && P.vy < -2.5 && P.y < wl + 0.3) P.vy += (-2.5 - P.vy) * Math.min(1, dt * 10); /* v18.42 water slows a plunge instead of a dead stop at the bottom of the fall */
  G.JumpMotion.integrate(P,dt);
  P.impactSpeed=!P.grounded&&P.y<=floor?Math.max(0,-P.vy):0;
  if (P.y <= floor) { if (!P.grounded && P.vy < -4) haptic(P.vy < -10 ? 'thud' : 'land'); if (!P.grounded && P.vy < -3.2 && !P.swim) { puffRing(P.x, floor + 0.06, P.z, clamp(-P.vy / 9, 0.4, 1.4)); P.sqV = -clamp(-P.vy * 0.16, 0.4, 2.1); } P.y = floor; P.vy = 0; P.grounded = true; P.coyote = 0.12; }
  else { if (P.y > floor + 0.08) P.grounded = false; P.coyote -= dt; }
  if(underground && P.leap && P.grounded) G.Caves.land(P);
  const canJump=!busy&&!P.act&&!P.swim&&!P.ride&&!P.downed&&!P.knock&&!P.climb&&
    !P.atk&&!P.roll&&!P.stag&&!(P.dodgeT>0)&&P.stam>4;
  if(G.JumpMotion.push(P,dt,canJump,INPUT.jumpHeld)){
    if(P.grounded)puffRing(P.x,P.y+.045,P.z,.29);
    P.grounded=false;
    if(underground)G.Caves.launch(P,mag,dx,dz);
    else G.JumpMotion.rail(P,W,mag,dx,dz);
  }
  // stamina
  if (P.ride) { P.stamT = (P.stamT || 0) + dt; const sm = (S.hero && S.hero.stamMax) || 100; P.stam = Math.min(sm, P.stam + 30 * dt); if (P.exhausted && P.stam > 45) P.exhausted = false; }
  else if (P.swim && P.sprint && P.spd > 2.6) { P.stam -= 11 * dt; P.stamT = 0; if (!P._swimTip) { P._swimTip = 1; G.UI.toast('힘껏 헤엄쳐요 · 더 빠르지만 기력이 빨리 줄어요'); } if (P.stam <= 0) { P.stam = 0; P.exhausted = true; P.sprint = false; G.UI.toast('숨이 차요… 멈춰서 물에 떠 숨을 골라요'); } } /* v18.40 sprinting in water costs breath even near a town */
  else if (P.sprint && P.spd > 3 && !town && !P.leap) { P.stam -= (G.Phys && G.Phys.held && G.Phys.held.K.m >= 15 ? 21 : 14) * dt; P.stamT = 0; /* v18.42 20 → 14: about 8 s of running; more with a heavy load */ if (P.stam <= 0) { P.stam = 0; P.exhausted = true; P.sprint = false; G.UI.toast('숨이 차요… 잠시 쉬어요'); } }
  else { P.stamT = (P.stamT || 0) + dt; const sm = (S.hero && S.hero.stamMax) || 100; if (P.stamT > 1.2 && !(G.Climate && G.Climate.cold) && P.stam < ((G.Vitals && G.Vitals.cap) || sm)) P.stam = Math.min((G.Vitals && G.Vitals.cap) || sm, P.stam + (P.exhausted ? 7 : 10) * dt * (G.Surv ? G.Surv.regen : 1) * (P.resting ? 2.5 : 1)); if (P.exhausted && P.stam > 45) P.exhausted = false; }
  { const go = P.spd - (P.spd0 || 0); P.spd0 = lerp(P.spd0 || 0, P.spd, 1 - Math.exp(-dt * 7)); if (P.grounded && P.sprint && go > 3.2 && !P.ride && !P.swim && (P.kickT || 0) <= 0) { P.kickT = 0.9; puffRing(P.x - Math.sin(P.face) * 0.25, P.y + 0.05, P.z - Math.cos(P.face) * 0.25, 0.55); } P.kickT = (P.kickT || 0) - dt; } // v29 a kick of dust when he breaks into a run
  if (P.grounded && !P.ride && (P.rig.brk || 0) > 0.45 && P.spd > 2.2) { P.skidT = (P.skidT || 0) - dt; if (P.skidT < 0) { P.skidT = 0.07; FX.burst(P.x + Math.sin(P.face) * 0.35, P.y + 0.04, P.z + Math.cos(P.face) * 0.35, 2, { c: [0.8, 0.72, 0.58], sp: 0.7, up: 0.35, size: 0.22, a: 0.55, g: 0.4 }); } }
  // action
  if (P.act) {
    P.actT += G.Continuity?G.Continuity.actionTime(P,dt):dt; const cycle = P.actDur; const hitT = cycle * (P.actHit || 0.55);
    const k2 = P.actT % cycle; const hitIdx = Math.floor(P.actT / cycle);
    if (!P.fired && P.actT >= hitT + (P.actHits - 1) * cycle) { P.fired = true; haptic('hit'); if (P.actFn) P.actFn(); G.UI.hud(); checkStep(); }
    if (P.act && Math.floor((P.actT - dt - hitT) / cycle) < Math.floor((P.actT - hitT) / cycle) && P.actT >= hitT) { const snd = { hoe: 'hoe', chop: 'chop', mine: 'mine', water: 'pour', plant: 'gather', harvest: 'gather', gather: 'gather', pick: 'gather', shear: 'bleat', milk: 'goat' }[P.act]; if (snd) sfx(snd, { pitch: 0.9 + Math.random() * 0.2 }); if (Game.addXP) Game.addXP(P.act === 'chop' || P.act === 'mine' || P.act === 'hoe' ? 2 : 1); }
    if (P.actT >= cycle * P.actHits) { P.caveContainer=null; P.act = null; P.actProp = null; if (P.actRepeat && INPUT.actHeld && !G.UI.busy()) { holdRepeat = 0.05; } }
  }
  if (G.Acts) { G.Acts.update(dt); G.Acts.ambient(dt); } if (G.Deed) G.Deed.update(dt);
}
let holdRepeat = 0;
/* v59 동작은 컷신 안에서도 끝난다. 줍거나 물을 붓던 직후에 장면이 열리면 요셉이 그 자세 그대로 장면이 끝날 때까지 굳어 있었다
   (updatePlayer가 장면 중에는 돌지 않으므로): 장면 안에서 시작한 동작은 제 길이만큼 하고 손을 내린다. */
function filmAct(dt) {
  if (!P.act || P.board || G.Labor?.on || C_fishing()) return;
  if (!P.fired) { P.act = null; P.actProp = null; return; }
  P.actT += dt; if (P.actT >= (P.actDur || .8) * (P.actHits || 1)) { P.act = null; P.actProp = null; }
}
const C_fishing = () => !!(G.Combat && G.Combat.fish);

// =================================================================== NPC / ANIMAL UPDATE
/* v18.24 walkers look ahead: if a wall, house or stall stands in the next 1.6 m they turn aside (keeping to one side) instead of walking into it */
function inCol(c, x, z, pad) { const dx = x - c.x, dz = z - c.z; return c.t === 'b' ? Math.abs(dx * c.ca - dz * c.sa) < c.hw + pad && Math.abs(dx * c.sa + dz * c.ca) < c.hd + pad : dx * dx + dz * dz < (c.r + pad) * (c.r + pad); }
/* v60 goal: [x, z] a walker is heading for. Then the low things count too (a log, a stool, a fire ring): people and children walk round them,
   except the very thing they are walking to. Without a goal it is the old question (is there a wall here?). */
const ANYWHERE = [1e6, 1e6];
function solidAt(x, z, pad, self, goal) { const L = W.near(x, z); for (let i = 0; i < L.length; i++) { const c = L[i]; if (!c.on || c === self) continue; const low = c.y1 !== undefined && c.y1 - (c.y0 || 0) < 0.7;
    if (low && (!goal || c.y1 - c.y0 < 0.25 || inCol(c, goal[0], goal[1], 0.24))) continue;
    if (c.t === 'b') { const dx = x - c.x, dz = z - c.z, lx = dx * c.ca - dz * c.sa, lz = dx * c.sa + dz * c.ca; if (Math.abs(lx) < c.hw + pad && Math.abs(lz) < c.hd + pad) return true; }
    else if (c.r && c.r > (low ? 0.15 : 0.45) && Math.hypot(x - c.x, z - c.z) < c.r + pad) return true; } return false; }
const GO = [0, 0];
function aheadFree(n, a, L) { const s = Math.sin(a), c = Math.cos(a); return !solidAt(n.x + s * 0.55, n.z + c * 0.55, 0.3, n.col, GO) && !solidAt(n.x + s, n.z + c, 0.3, n.col, GO) && !solidAt(n.x + s * L, n.z + c * L, 0.3, n.col, GO); }
function steer(n, w, dx, dz, d, dt) { const a0 = Math.atan2(dx, dz), L = Math.min(1.6, d); GO[0] = n.x + dx; GO[1] = n.z + dz;
  if (w.yieldT > 0 && !Game.cineOn) {
    w.yieldT -= dt;
    const pass = a0 + w.yieldAngle;
    if (aheadFree(n, pass, Math.min(1.3, L))) return pass;
  }
  if (w.det && (w.det.t -= dt) > 0 && aheadFree(n, w.det.a, 1.0)) return w.det.a;
  if ((w.okT = (w.okT || 0) - dt) > 0 && Math.abs(angDiff(w.okA, a0)) < 0.08) return a0; /* v48 the way was clear a moment ago (they look 1.6 m ahead and walk 0.1 m in this time) */
  if (aheadFree(n, a0, L)) { w.det = null; w.okT = L > 1.2 ? 0.08 : 0; w.okA = a0; return a0; }
  w.okT = 0;
  const sd = w.side || (w.side = Math.random() < 0.5 ? 1 : -1);
  for (const o of [0.5, 0.95, 1.4, 1.9, 2.5]) for (const s2 of [sd, -sd]) { const a = a0 + o * s2; if (aheadFree(n, a, 1.3)) { w.det = { a, t: 0.5 }; if (s2 !== sd) w.side = s2; return a; } }
  return a0; }
Game.solidAt = (x, z, pad, low) => solidAt(x, z, pad || 0.3, null, low ? ANYWHERE : undefined); /* (low: logs, stools and fire rings count too) */
/* v60 앉는 자리(통나무 의자 · 걸상 · 불가의 통나무)는 이제 몸을 막는다. 앉은 사람만 그 안에 있고, 일어나면 보던 쪽으로 한 걸음 나와 선다:
   뒤로 통나무를 뚫고 걸어 나가지 않는다. */
const SITS = /^(stool|sit|savor|shareTake)/;
const npcRests = n => !n.walk && !n.follow && !!(n.sit || n.d.sit || n._eve || n._seat || (n.act && SITS.test(n.act)));
function seatTrack(p, rest) { if (p._rest && !rest) { p.onSeat = null; p._up = null; for (const c of W.near(p.x, p.z)) if (c.on && c.seat && inCol(c, p.x, p.z, 0.3)) { p.onSeat = c; break; } } p._rest = rest; }
/* how high the seat under them is, in their own size: hips rest on the wood, neither in it nor above it (children's feet hang) */
function seatPose(p, st, sc) { if (!p._rest) { if (st.seatH !== undefined) st.seatH = undefined; return; }
  if (p._shx !== p.x || p._shz !== p.z || p._sh === undefined) { p._shx = p.x; p._shz = p.z; let b = null, bd = 0.5; for (const c of W.near(p.x, p.z)) { if (!c.on || !c.seat) continue; const dx = p.x - c.x, dz = p.z - c.z, d = c.t === 'b' ? Math.max(Math.abs(dx * c.ca - dz * c.sa) - c.hw, Math.abs(dx * c.sa + dz * c.ca) - c.hd) : Math.hypot(dx, dz) - c.r; if (d < bd) { bd = d; b = c; } } p._sh = b; }
  st.seatH = p._sh ? clamp((p._sh.y1 - (p.y === undefined ? p._sh.y0 : p.y)) / (sc || 1), 0.2, 1.1) : undefined; }
function seatRise(p, dt, r) { const c = p.onSeat; if (!c) return false; if (!c.on || !inCol(c, p.x, p.z, r)) { p.onSeat = p._up = null; return false; }
  const u = p._up || (p._up = { x: Math.sin(p.face), z: Math.cos(p.face), d: -9, t: 0 }); if (c.t === 'b' && !u.set) { u.set = 1; const k = u.x * c.sa + u.z * c.ca < 0 ? -1 : 1; u.x = c.sa * k; u.z = c.ca * k; }
  const d = (p.x - c.x) * u.x + (p.z - c.z) * u.z, need = (c.t === 'b' ? c.hd : c.r) + r + 0.01; u.t += dt; u.d = Math.min(need, Math.max(u.d, d) + 1.35 * dt); p.x += u.x * (u.d - d); p.z += u.z * (u.d - d);
  if (u.d >= need || u.t > 1.4) p.onSeat = p._up = null; return true; }
// A conversation borrows the actor. Keep their live walk (including
// intermediate path, callback, wait and destination) and their work clock.
function converse(n,dist,dt){
  let q=n.exchange;
  n.st.replyBeat=0;
  const ui=G.UI,dlg=ui.inDialog();
  if(Game.cineOn||Game.mode!=='play'||n.d.animal||n._inCart||n.pass||n.sleep||n.toFire||dist>7.2){
    n.exchange=null;return false;
  }
  const speaking=(n.talking&&(dlg||ui.busy()||G.NpcAI?.speaking===n))||
    (q&&dlg&&Game.dlgNpc===n);
  if(speaking&&(!q||q.returning)){
    const work=n._cr?.k&&n.st.act==='cr_'+n._cr.k?n._cr:null;
    const at=n.atWork||n.d.fixedFace||n.sit||n.d.sit||n.d.kneel||n.seatY||work||rooted(n);
    const stride=at?0:Math.min(n.aspd||0,2);
    // Start by using the direction in which the feet were already travelling.
    q=n.exchange={t:0,back:0,base:n.face,anchor:!!at,work,
      step:Math.min(stride*.093,.148),gone:0,pace:0};
    if(n.wander&&n.wander.tx!=null&&stride>.08)n.finishStroll=true;
  }
  if(!q)return false;
  if(!speaking){
    q.returning=true;q.back+=dt;
    // Let the last word land, then look back towards the unfinished task.
    if(q.t>1.12&&q.back<.34&&!n.st.sleep)
      n.st.replyBeat=.075*Math.sin(Math.PI*q.back/.34)**2;
    const w=n.walk,wp=w?.path?.[0],roam=n.finishStroll&&n.wander;
    const tx=wp?.[0]??w?.x??roam?.tx,tz=wp?.[1]??w?.z??roam?.tz;
    const home=tx!=null?Math.atan2(tx-n.x,tz-n.z):q.base;
    const blend=clamp((q.back-.145)/.422,0,1);
    if(q.back>.145){
      n.face+=angDiff(n.face,home)*-Math.expm1(-dt*6.9*blend);
      if(q.back>.222&&tx!=null)G.Gaze?.at(n,[tx,n.y+1.2,tz],.14);
    }
    q.pace=clamp((q.back-.267)/.411,0,1);
    q.pace*=q.pace*(3-2*q.pace);
    if(q.back>.75){n.exchange=null;return false;}
    return q.back<.275||(!w&&!n.follow&&!roam);
  }
  q.t+=dt;
  if(q.t>.29&&q.t<.78&&Math.abs(angDiff(n.face,Math.atan2(P.x-n.x,P.z-n.z)))<1.35)
    n.st.replyBeat=.071*Math.sin(Math.PI*(q.t-.29)/.49)**2;
  if(q.step){
    const u=clamp(q.t/.19,0,1),r=q.step*(2*u-u*u),ds=r-q.gone;
    if(ds>0&&dist>.91){
      const x=n.x,z=n.z;
      n.col.on=false;
      W.move(n,Math.sin(q.base)*ds,Math.cos(q.base)*ds,.32);W.avoid(n,x,z);
      n.col.on=n.vis&&!n.follow&&!n.pass;
    }
    q.gone=r;
  }
  const turn=angDiff(q.base,Math.atan2(P.x-n.x,P.z-n.z));
  // A seated person turns the neck and shoulders without spinning the
  // stool or the loom around. Let their eyes arrive before their feet.
  const limit=rooted(n) ? 0 : q.work ? .05 : q.anchor ? .32 : Math.PI; /* v59f 앉은 사람의 엉덩이는 조금도 돌지 않는다: 고개와 어깨는 아래 Gaze가 돌린다 */
  const toward=q.base+clamp(turn*(q.anchor ? .42 : .963),-limit,limit);
  const lead=clamp((q.t-.071)/.255,0,1);
  n.face+=angDiff(n.face,toward)*-Math.expm1(-dt*lead*6.1);
  G.Gaze?.at(n,'hero',.18);
  return true;
}

/* someone on a chair, a mat, a mount or their knees */
/* v61 or whatever they do with their hips down by the ground: a villager on a mat, a woman at the kneading trough, a man asleep. (Only the chair and the knees of the story counted, so those
   who sat by an act of their own spun round on the ground like a plate when Joseph came near or spoke to them.) */
const lowHips = n => { const m = !n.d.animal && n.rig && n.rig.world && n.rig.world[0]; if (!m || Math.abs(m[12] - n.x) + Math.abs(m[14] - n.z) > 2) return false; /* (not drawn here yet) */ const h = m[13] - n.y - (n.d.dy || 0); return h < 0.74 * (n.scale || 1) && h > -0.6; };
const rooted = n => !n.walk && !n.follow && (!!(n.sit || n.d.sit || n.d.kneel || n.seatY || n.d.fixedFace) || lowHips(n));
/* v61 앉은 사람의 몸은 앉은 그대로 있다: once he is down his hips keep the way they face, whoever asks him to turn (a neighbour's word, a bump, a greeting); his head and shoulders do the looking.
   Only a new seat, a new task or a scene of the story places him anew. */
Game.rooted = n => rooted(n);
function seatFace(n, dt) { const k = n.act || '', h = n._seatF; if (!h || h.k !== k || h.h !== n.homeFace || Math.abs(h.x - n.x) + Math.abs(h.z - n.z) > 0.4) { n._seatF = { k, h: n.homeFace, x: n.x, z: n.z, t: 0, f: n.face }; return; }
  if ((h.t += dt) < 0.8 && n.homeFace !== undefined) h.f += angDiff(h.f, n.homeFace) * Math.min(1, dt * 7); /* (while he lets himself down) */ n.face = h.f; }
/* v62 who walks behind him goes round a corner the way he went: when a wall stands between the follower and the place at his side, the
   follower heads for the newest of his footsteps that can be reached in a straight line (a cat behind the storeroom used to push at the wall) */
const CRUMB = [];
function crumbs() { if (!P.follow.length) { CRUMB.length = 0; return; } const l = CRUMB[CRUMB.length - 1], d = l ? Math.hypot(P.x - l[0], P.z - l[1]) : 9; if (l && d > 4) CRUMB.length = 0; if (d > 0.5) { CRUMB.push([P.x, P.z]); if (CRUMB.length > 70) CRUMB.shift(); } }
function wayClear(ax, az, bx, bz) { const L = Math.hypot(bx - ax, bz - az), k = Math.ceil(L / 0.35); for (let i = 1; i < k; i++) if (solidAt(ax + (bx - ax) * i / k, az + (bz - az) * i / k, 0.26)) return false; return true; }
function crumbFor(n, tx, tz, dt) {
  const c = n.crumb; n.crumbT = (n.crumbT || 0) - dt; if (c && Math.hypot(c[0] - n.x, c[1] - n.z) < 0.35) n.crumbT = 0; if (n.crumbT > 0) return c; n.crumbT = 0.3;
  const L = Math.hypot(tx - n.x, tz - n.z); if (L < 0.8 || L > 30 || wayClear(n.x, n.z, tx, tz)) return n.crumb = null;
  if (Math.hypot(P.x - n.x, P.z - n.z) < 2 && wayClear(n.x, n.z, P.x, P.z)) return n.crumb = [n.x, n.z]; /* (beside him already: wait there) */
  for (let i = CRUMB.length - 1; i >= 0; i--) { const q = CRUMB[i], d = Math.hypot(q[0] - n.x, q[1] - n.z); if (d < 9 && d > 0.3 && wayClear(n.x, n.z, q[0], q[1])) return n.crumb = q; }
  return n.crumb = null;
}
let npcFrame = 0;
function updateNPCs(dt, t) { npcFrame++; if (G.Folk && G.Folk.ahead && (G.Details?.enabled ?
    npcFrame % 5 === 0 && G.Details.pending < 2 :
    npcFrame % 12 === 0 && dt < 0.036 && P.spd < 0.2 && !Game.cineOn)) G.Folk.ahead();
  crumbs(); abroad = P.x < 1000 && !!(G.Lands && G.Lands.overseas()); /* (x > 1500 is the world of dreams) */
  for (const id in ENT.npcs) {
    const n = ENT.npcs[id]; n.vis = npcVisible(n); n.col.on = n.vis && !n.follow && !n.pass; if (!n.vis) continue;
    const dist = Math.hypot(n.x - P.x, n.z - P.z); const cc = Game.cineCam; n.near = dist < 90 || (!!cc && Math.hypot(n.x - cc.x, n.z - cc.z) < 90); if (!n.near) continue;
    const startX = n.x, startZ = n.z;
    let speed = 0; seatTrack(n, npcRests(n));
    const pause=(n.exchange||n.talking)&&converse(n,dist,dt);
    const pace=n.exchange?.returning?n.exchange.pace:1;
    if(pause){speed=dt?Math.hypot(n.x-startX,n.z-startZ)/dt:0;}
    else if (n._inCart) { /* v18.23 seated in the chariot: cart.js places them */ }
    else if (n.onSeat && !n.pass && seatRise(n, dt, 0.32)) speed = 0.9; /* v60 up from the log, forwards, before they walk off */
    else if (n.follow) {
      const idx = P.follow.indexOf(n); const back = 2.4 + Math.floor(idx / 2) * 1.6; const lat = (idx % 2 ? 1 : -1) * (SET.view === 'classic' ? 0.9 : 1.6); const sl = G.Companion && !n.d.animal ? G.Companion.slot(n, idx, dt) : null; // v17.8 P7: the best of eight spots (js/companion.js)
      const tx = sl ? sl[0] : P.x - Math.sin(P.face) * back + Math.cos(P.face) * lat, tz = sl ? sl[1] : P.z - Math.cos(P.face) * back - Math.sin(P.face) * lat;
      const way = Game.cineOn ? null : crumbFor(n, tx, tz, dt), dx = (way ? way[0] : tx) - n.x, dz = (way ? way[1] : tz) - n.z, d = Math.hypot(dx, dz), far = way ? Math.hypot(tx - n.x, tz - n.z) : d;
      if (d > (way ? 0.15 : 0.4)) { speed = pace*Math.min((way ? Math.max(far, 1.2) : d) * 2.2, P.spd > 5 ? 7.5 : 5); const ox = n.x, oz = n.z; W.move(n, dx / d * speed * dt, dz / d * speed * dt, 0.32); W.avoid(n, ox, oz);
        const mv = Math.hypot(n.x - ox, n.z - oz); n.fstuck = mv < speed * dt * 0.25 ? (n.fstuck || 0) + dt : 0; n.face += angDiff(n.face, Math.atan2(dx, dz)) * Math.min(1, dt * 8); }
      // lost behind a wall, or far behind: catch up by appearing on the hero's side of the wall (never through it)
      if ((far > 30 || (n.fstuck > 2.2 && far > 3)) && (!G.Companion || G.Companion.canWarp(n))) { const q = { x: P.x - Math.sin(P.face) * 1.2, z: P.z - Math.cos(P.face) * 1.2 }; W.collide(q, 0.32); n.x = q.x; n.z = q.z; n.fstuck = 0; }
    } else if (n.pass) { // riding behind the hero
      if (G.Ride) G.Ride.passSeat(n); speed = P.spd;
    } else if (n.walk) {
      const w = n.walk, wp = w.path && w.path.length ? w.path[0] : null; let gx = wp ? wp[0] : w.x, gz = wp ? wp[1] : w.z;
      const det = W.avoids.length ? W.avoidSteer(n.x, n.z, gx, gz) : null; if (det) { gx = det[0]; gz = det[1]; } // round a pit, not over it
      const dx = gx - n.x, dz = gz - n.z, d = Math.hypot(dx, dz);
      /* v18.35 no ground gained for five seconds: find a way round; still nothing: settle there (nobody grinds along a wall all night) */
      if (!Game.cineOn && dist < 70) { if (w.bd === undefined || d < w.bd - 0.35) { w.bd = d; w.pt = 0; } else if ((w.pt = (w.pt || 0) + dt) > 5) { w.pt = 0; w.bd = undefined; w.tries = (w.tries || 0) + 1; const way = w.tries === 1 && G.NpcAI && G.NpcAI.pathTo ? G.NpcAI.pathTo(n.x, n.z, w.x, w.z, !!n.d.folk) : null; if (way) { w.path = way; w.det = null; w.stuck = 0; } else if (!w.chase) { const cb = w.cb; n.walk = null; n.homeFace = n.face; cb && cb(); continue; } } }
      if (wp && d < (n.d.folk && !Game.cineOn ? 0.45 : 0.8)) {
        w.path.shift();
        // The next leg can be much longer. Do not count that difference as five seconds stuck.
        if (n.d.folk && !Game.cineOn) { w.bd = undefined; w.pt = w.stuck = w.okT = w.yieldT = 0; w.det = null; }
      }
      else if (d < (w.job ? .052 : .3) && !det) { const cb = w.cb; n.walk = null; n.homeFace = n.face; cb && cb(); }
      else { speed = w.sp*pace; const st = Math.min(speed * dt, d), q = { x: n.x, z: n.z };
        let mdx = dx, mdz = dz; if ((!Game.cineOn || w.dodge || (w.dodge = w.stuck > 0.12)) && d > 0.6 && (dist < 70)) { const a = steer(n, w, dx, dz, d, dt); mdx = Math.sin(a) * d; mdz = Math.cos(a) * d; }
        /* walkers always respect walls now (cutscene walkers used to glide through them). If one is truly wedged for a moment,
           it slips sideways along the wall first and only as a last resort steps through, so a story beat can never stall */
        if (dist < 70 || (Game.cineCam && Math.hypot(n.x - Game.cineCam.x, n.z - Game.cineCam.z) < 70)) { n.col.on = false; W.move(q, mdx / d * st, mdz / d * st, 0.32); n.col.on = true; const mv = Math.hypot(q.x - n.x, q.z - n.z);
          if (mv < st * 0.3) { w.stuck += dt; if (w.stuck > 0.5) { const sx = -dz / d * (w.side || (w.side = Math.random() < 0.5 ? 1 : -1)); q.x += sx * st; q.z += dx / d * w.side * st; n.col.on = false; W.collide(q, 0.32); n.col.on = true; }
            if (n.d.folk && !Game.cineOn && w.stuck > 3) { /* a villager who truly cannot get there gives up and lets the day plan choose again (no head against the wall) */ const cb = w.cb; n.walk = null; n.homeFace = n.face; cb && cb(); } /* v18.34 settle where they stand (re-planning walked them into the same wall again and again) */
            else if ((!n.d.folk || Game.cineOn) && w.stuck > (w.solid === false ? 1.6 : 2.5)) { q.x = n.x + dx / d * st; q.z = n.z + dz / d * st; } } else w.stuck = Math.max(0, w.stuck - dt); }
        else { q.x += dx / d * st; q.z += dz / d * st; }
        if (W.avoids.length) W.avoid(q, n.x, n.z);
        if(n._chair&&dist<6)G.Seats?.approach(n,q,st*.87);
        else if(dist<1.25&&!n.d.animal&&(G.Savor?.on||P.emote&&/^(sit|stool|savor)/.test(P.emote.k))){
          // A seated player is stationary. Walk round their knees instead of
          // crossing the stool on the way to another seat at the same fire.
          const dx=q.x-P.x,dz=q.z-P.z,l=Math.hypot(dx,dz);
          if(l<.785&&l>.0001){
            const side=w.seatSide||(w.seatSide=dx*mdz-dz*mdx<0?-1:1);
            const r=Math.min(.785,dist+st*.52),t=side*st*.75;
            q.x=P.x+(dx*r-dz*t)/l;q.z=P.z+(dz*r+dx*t)/l;
          }
        }
        { const mx2 = q.x - n.x, mz2 = q.z - n.z; n.x = q.x; n.z = q.z; const fa = Math.hypot(mx2, mz2) > st * 0.2 ? Math.atan2(mx2, mz2) : Math.atan2(mdx, mdz); n.face += angDiff(n.face, fa) * Math.min(1, dt * 8); } } /* (they face where they actually go) */
    } else if (n.wander && !n.talking && (dist > 3 || n.finishStroll)) {
      const w = n.wander; if (w.tx === null || w.stuck > 1.2) { for (let k = 0; k < 5; k++) { const a = Math.random() * PI * 2, r = Math.random() * w.r; w.tx = w.cx + Math.cos(a) * r; w.tz = w.cz + Math.sin(a) * r; if (!solidAt(w.tx, w.tz, 0.45, n.col, ANYWHERE) && !(G.NpcAI && G.NpcAI.blocked && G.NpcAI.blocked(n.x, n.z, w.tx, w.tz, !!n.d.folk))) break; if (k === 4) { w.tx = n.x; w.tz = n.z; } } w.wait = 1 + Math.random() * 4; w.stuck = 0; } /* v18.24 never a spot inside or behind a wall */
      if (w.wait > 0) w.wait -= dt; else { const dx = w.tx - n.x, dz = w.tz - n.z, d = Math.hypot(dx, dz); if (d < 0.4) {w.tx = null;n.finishStroll=false;} else { speed = (n.d.animal ? 0.9 : 1.3)*pace; const q = { x: n.x, z: n.z }; const sa = steer(n, w, dx, dz, d, dt); n.col.on = false; W.move(q, Math.sin(sa) * speed * dt, Math.cos(sa) * speed * dt, 0.35); n.col.on = true; if (W.avoids.length) W.avoid(q, n.x, n.z); if (Math.hypot(q.x - n.x, q.z - n.z) < speed * dt * 0.4) w.stuck += dt; n.x = q.x; n.z = q.z; n.face += angDiff(n.face, sa) * Math.min(1, dt * 6); } }
    } else {
      // Workers keep facing the loom, field or pot. Gaze turns their head toward a passer-by.
      const atPost = n.atWork || (n._chore && !n.talking && !n.exchange && n._chore.phase!=='finished') || (n.d.folk && n.act && !n.talking && !Game.cineOn);
      const seated = rooted(n), look = n._chatFace !== undefined ? n._chatFace : n.talking /* v61 저마다 제 할 일을 한다: 말을 걸기 전에는 지나가는 요셉 쪽으로 몸을 돌리지 않는다 */ && !n.d.fixedFace && !n.sleep ? Math.atan2(P.x - n.x, P.z - n.z) : n.homeFace; /* v18.21 a sleeper (and the mat) no longer turns to watch you */
      /* v59 의자는 가만히 있는데 앉은 몸만 빙글 돌았다: 앉거나 무릎 꿇은 사람은 자리를 지키고 고개와 눈으로만 본다 (어깨가 조금 따라간다) */
      const want = atPost || seated ? n.homeFace : look; /* the hips and the seat do not turn at all; head and shoulders follow through Gaze (the chest takes about a quarter of the turn) */
      if (seated && !atPost && look !== n.homeFace && n._chatFace === undefined && !Game.cineOn && !(n.rig.gz?.ft > 0)) G.Gaze?.at(n, 'hero', .3);
      if (seated && !Game.cineOn && !n.d.animal) seatFace(n, dt); else { n._seatF = null; n.face += angDiff(n.face, want) * Math.min(1, dt * 4); }
    }
    if (!n.pass) { let gy = W.heightAt(n.x, n.z); if (EP.floor && (!n.d.animal || abroad)) { const f2 = EP.floor(n.x, n.z, S); if (f2 !== null && f2 !== undefined && f2 > gy - 0.3) gy = Math.max(gy, f2); }
      gy += n.seatY || 0; n.y = n.y === undefined || Math.abs(gy - n.y) > 1.2 ? gy : n.y + (gy - n.y) * Math.min(1, dt * 14); } // ease over steps; snap only on a real jump
    if (G.Motion.Muscle && !n.d.animal && !n.pass && !n._inCart) { if (n._f1 !== undefined && dt > 0 && Math.hypot(n.x - (n._x1 || 0), n.z - (n._z1 || 0)) < 1.2) G.Motion.Muscle.face(n, n._f1, dt, n.walk || n.follow ? 5.5 : 3.6, n.walk || n.follow ? 26 : 11); n._f1 = n.face; n._x1 = n.x; n._z1 = n.z; } /* v37 */
    n.col.x = n.x; n.col.z = n.z;
    // Drive the walking pose by the distance left after wall and slope constraints.
    if (speed && dt > 0 && !n.pass && !n._inCart) {
      speed = Math.min(speed, Math.hypot(n.x - startX, n.z - startZ) / dt);
    }
    if (Game.cineOn && n.cineSpeed) speed = n.cineSpeed;
    n.aspd = (n.aspd || 0) + (speed - (n.aspd || 0)) * Math.min(1, dt * 7); n.st.face = n.face; const nsc = n.d.animal ? 1 : (n.scale || 1); n.st.speed = n.aspd / nsc; n.st.phase = (n.st.phase || 0) + (n.d.animal ? n.aspd * dt * 3.2 : G.stepRate(n.aspd / nsc) * dt); /* v18.34 small people take small steps (children's feet slid) */ n.st.idle = 1;
    const shot = Game.cineOn && G.Cine?.on && G.Cine.shots?.[G.Cine.i];
    const line = shot && !shot.voiceOver && shot.t && (shot.actorId ? shot.actorId === n.id : shot.n && shot.n === n.name);
    n.st.talk = !!line || n.talking && ((G.UI.speaker && G.UI.speaker() === n.name) || (G.NpcAI && G.NpcAI.speaking === n));
    if (n.rig.bodyLook !== n.d.look) { n.rig.body = G.Motion.bodyOf(n.d.look); n.rig.bodyLook = n.d.look; } n.gndOff = -(n.d.dy || 0); n.st.gnd = (cc ? Math.min(dist, Math.hypot(n.x - cc.x, n.z - cc.z)) : dist) < 30 && !n.d.animal && !(n.d.sit || n.sit) ? G.Motion.groundFn(n) : null; /* v18.35 seated legs don't reach for the ground (on a dais they trembled) */ n.st.npcLoop = true;
    n.st.listen = !n.st.talk && ((n.talking||n.exchange&&!n.exchange.returning) || !!(shot && shot.listeners?.includes(n.id) && !n.walk));
     if (G.Actor && G.Actor.pose && !n.d.animal) { if (n.st.talk || (Game.cineOn && dist < 40)) G.Actor.pose(line && shot.actorId ? shot.n : n.name, n.st, dt); else if (n.st.hd) G.Actor.off(n.st); } n.st.cold = G.Surv && G.Surv.cold > 8;
    if (n.emote) { n.emote.t += dt; if (n.emote.t >= n.emote.dur || n.walk || n.talking) n.emote = null; else if (!n.emote.amb && !rooted(n)) n.face += angDiff(n.face, Math.atan2(P.x - n.x, P.z - n.z)) * Math.min(1, dt * 5); }
    const emo = n.emote && n.emote.t >= 0 && !(n._ldK && !Game.cineOn) ? n.emote : null; /* v31 (with a jar on the head nobody claps) */ n.st.act = emo ? emo.k : G.Craft && !n.d.animal ? G.Craft.act(n, dt) : n.act; n.st.actT = emo ? Math.min(1, emo.t / emo.dur) : G.Craft && !n.d.animal ? G.Craft.clock(n, t) : (t * 0.8) % 1; /* v31 each at their own trade and their own beat */ n.st.tool = n.d.prop === 'jar' ? 'jarHang' : n._ldK || (n.st.act && n.st.act.slice(0, 3) === 'cr_') ? null : n.d.prop || null; n.st.pole = n.d.prop === 'staff' && !n.st.act && !n.d.sit && !n.sit && !n.sleep && !n.d.kneel && !n.seatY && !n.pass; n.st.kneel = n.d.kneel; n.st.sit = (n.d.sit || n.sit) && !n.noSit; n.st.sleep = n.sleep; n.st.limp = n.d.limp ?? n.d.look?.limp; n.st.long = n.d.look && n.d.look.long; n.st.ride = !!((n.pass && !n._inCart) || n.seatY); /* v18.23 in the chariot they sit on its floor, not astride */ { const em = G.Cine && G.Cine.emoOf ? G.Cine.emoOf(n.name) : null; n.st.emo = em && !n.d.animal ? em[0] : null; n.st.emoK = em ? em[1] : 1; /* v16.8 acting */ n.hopY = 0; if (!n.d.animal && G.Voice && (n._va || (!Game.cineOn && n.talking))) G.Voice.act(n, t, Game.cineOn); /* v18.49 a laugh, a start, a little hop */ } n.st.passenger = !!n.pass && !n._inCart; n.st.rideSp = n.pass ? P.spd : n.aspd; n.st.ridePh = n.pass ? (P.ride ? P.ride.ph || 0 : 0) : (n.mph || 0); n.st.shiver = n.shiver;
    n.st.graze = n.d.animal && !speed && Math.sin(t * 0.3 + n.x) > 0.2;
    /* v18.24 phones: people far away or behind the camera re-pose every 2nd-4th frame (their place still moves every frame; the pose clock is absolute, so nothing drifts) */
    if (COARSE && !Game.cineOn && !n.talking && n.rig.bones && n.M) { if (n._ah === undefined) { let h = 0; for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) | 0; n._ah = Math.abs(h); }
      const vx = -Math.sin(CAM.yaw), vz = -Math.cos(CAM.yaw), bx = n.x - CAM.x, bz = n.z - CAM.z, ahead = (vx * bx + vz * bz) / (Math.hypot(bx, bz) || 1), behind = dist > 7 && ahead < -0.25, aside = dist > 5 && ahead < 0.3; /* (aside: more than seventy degrees off the middle of the picture) */
      const lk = PERF.lod, k = behind ? 4 : dist > 55 * lk || aside ? 3 : dist > 28 * lk || dist > 13 && dt < 0.024 ? 2 : 1; /* (at 60 pictures a second those past thirteen metres move at thirty) */ /* v26 (lk: the distance detail, 1 = as before) */ if (k > 1 && (npcFrame + n._ah) % k) { const M = n.M; if (M[12] === Math.fround(n.x) && M[13] === Math.fround(n.y + (n.d.dy || 0) + (n.hopY || 0)) && M[14] === Math.fround(n.z) && n._uf === n.face) continue; /* v48 (standing still: the bones are already there) */ n._uf = n.face; n.rig.update(m4trs(n.M, n.x, n.y + (n.d.dy || 0) + (n.hopY || 0), n.z, n.face, 0, 0, n.scale, n.scale, n.scale)); continue; } } /* (only the pose maths is skipped; the bones follow the body every frame) */
    if(n._chore){n.st.pole=false;n.st.tool=null;}
    if (n._rest || n.st.seatH !== undefined) seatPose(n, n.st, n.scale);
    if (G.Gaze) G.Gaze.npc(n, dist, dt, t);
    if (n.d.grainClerk && n.st.sit && !n.walk && !n.pass && !n.st.sleep && !n.st.ride)
      G.Labor?.clerk?.(n,dt);
    if (n.atWork) {
      n.st.sleep=n.st.kneel=n.st.sit=n.st.talk=n.st.listen=false;
      n.st.act=n.act; n.st.pole=false; n.st.emo=null; n.st.shiver=0;
      if (n.rig.gz) n.rig.gz.on=false;
    } /* v31 */ if (n.d.animal) animAnimal(n.rig, n.st, t); else animHuman(n.rig, n.st, t + (n._to === undefined ? (n._to = Math.random() * 50) : n._to)); /* v18.34 a steady clock per person (it ran with the x position) */
    if (n._chore) G.Chores.pose(n);
    if (n.fk && G.Folk) G.Folk.shape(n);
    n.rig.update(m4trs(n.M || (n.M = m4()), n.x, n.y + (n.d.dy || 0) + (n.hopY || 0), n.z, n.face, 0, 0, n.scale, n.scale, n.scale));
  }
}
/* people don't stand inside each other: a soft push apart for nearby walkers, wanderers and followers (seated or posed
   people are left where the story put them), and followers keep a step away from the hero */
const SEP = [];
function separateNPCs(dt) {
  SEP.length = 0; for (const id in ENT.npcs) { const n = ENT.npcs[id]; if (!n.vis || !n.near || n.pass || n.seatY || n.d.fixed || n.d.dy > 0.3) continue; if (!n.walk && (n.sit || n.d.sit || n.sleep)) continue; /* v18.39 someone seated or asleep stays put: the chair's own collider used to shove them off it */ if (Math.hypot(n.x - P.x, n.z - P.z) > 40) continue; SEP.push(n); } /* v18.14 someone seated up on a dais (Pharaoh on his throne) is not pushed off it by the dais collider */
  for (let i = 0; i < SEP.length; i++) { const a = SEP[i], ra = a.d.animal ? 0.55 : 0.34, ma = !a.exchange&&(a.walk || a.wander || a.follow);
    if (a.follow&&!a.exchange) { const dx = a.x - P.x, dz = a.z - P.z, d = Math.hypot(dx, dz), m = 0.85; if (d < m && d > 1e-3) { const k = (m - d) * Math.min(1, dt * 10); a.x += dx / d * k; a.z += dz / d * k; } }
    for (let j = i + 1; j < SEP.length; j++) { const b = SEP[j], mb = !b.exchange&&(b.walk || b.wander || b.follow); if (!ma && !mb) continue; const rb = b.d.animal ? 0.55 : 0.34;
      const dx = b.x - a.x, dz = b.z - a.z, d = Math.hypot(dx, dz), m = ra + rb; if (d >= m || d < 1e-4) continue;
      const k = (m - d) * Math.min(1, dt * 8), wa = ma && mb ? 0.5 : ma ? 1 : 0, wb = 1 - wa;
      a.x -= dx / d * k * wa; a.z -= dz / d * k * wa; b.x += dx / d * k * wb; b.z += dz / d * k * wb; } }
  for (const n of SEP) { if(n.exchange)continue; n.col.on = false; W.collide(n, 0.3); n.col.on = n.vis && !n.follow && !n.pass; n.col.x = n.x; n.col.z = n.z; }
}
function updateAnimals(dt, t, night) {
  for (const a of ENT.animals) {
    const p = pen(a.pen); if (!p) continue; const dist = Math.hypot(a.x - P.x, a.z - P.z); const cc = Game.cineCam; a.near = dist < 70 || (!!cc && Math.hypot(a.x - cc.x, a.z - cc.z) < 70); if (!a.near) continue;
    if(a.nextCoat&&!a.nextCoat.wait&&(P.act!=='shear'||P.actT>.45)){
      a.mesh=a.nextCoat;a.nextCoat=null;
      if(a.sk)a.sk.mesh=a.mesh;
    }
    G.Flock.update(a,p,ENT.animals,W,P,dist,night,S.time%24,dt);
    const sc=a.lamb?.6:1;
    animAnimal(a.rig,{speed:a.speed,phase:a.phase,graze:a.graze,lie:a.lie,sleep:a.sleep,
      rack:a.sip,headYaw:a.look,attend:a.look,earTurn:a.look,relax:a.relax,clip:a.mesh?.coat?.clip,legH:AB[a.sp][2][3],seed:a.seed},t);
    a.rig.update(m4trs(a.M || (a.M = m4()), a.x, a.y, a.z, a.face, 0, 0, sc, sc, sc));
  }
}

// =================================================================== CAMERA
/* v31 a slender thing (a pillar, a trunk) between the lens and his back: the camera leans to the nearer free side and comes back when it is past. Measured on the
   unleaned line, so it never chases itself; short passes on the run are ignored. */
const NONE = []; let pkT = 0, pkS = 0; const PKS = new Set();
function peekAt(dt, dist, cp) { const W = Game.W(), of = CAM.cOff || 0, bx = Math.sin(CAM.yaw) * dist * cp + Math.cos(CAM.yaw) * of, bz = Math.cos(CAM.yaw) * dist * cp - Math.sin(CAM.yaw) * of, L = Math.hypot(bx, bz) || 1, sx = bx / L, sz = bz / L, /* (from his body to where the lens stands, over the shoulder) */ y0 = CAM.ty, y1 = CAM.ty + Math.sin(CAM.pitch) * dist; if (L < 1.2) { pkT = 0; return 0; } let need = [0, 0], any = false; PKS.clear();
  for (let i = 0; i <= 5; i++) for (const c of i ? W.near(CAM.tx + sx * L * i / 5, CAM.tz + sz * L * i / 5) : W.veils || NONE) { if (!c.on || c.t !== 'c' || c.r < 0.12 || c.r > 1.3 || (i ? c.y1 - c.y0 < 2.1 : Math.abs(c.x - CAM.tx) > 6 || Math.abs(c.z - CAM.tz) > 6) || PKS.has(c)) continue; PKS.add(c); const ax = c.x - CAM.tx, az = c.z - CAM.tz, al = ax * sx + az * sz, d = ax * sz - az * sx; /* turning the line left (yaw −) makes d grow, right makes it shrink */ if (al < 0.35 || al > L + c.r + 0.3) continue; const u = Math.min(al, L), y = lerp(y0, y1, u / L); if (y > c.y1 || y < c.y0) continue; const R = c.r + 0.34; if (Math.abs(d) < R) any = true; if (Math.abs(d) < R + 1.2) { const a = (d + R + 0.1) / al, b = (R + 0.1 - d) / al; if (R - d > 0) need[0] = Math.max(need[0], b); if (d + R > 0) need[1] = Math.max(need[1], a); } }
  if (!any) { pkT = Math.max(0, pkT - dt * 2); if (pkT <= 0) pkS = 0; return 0; } pkT = Math.min(0.6, pkT + dt); if (pkT < (P.spd > 3 ? 0.4 : 0.12)) return CAM.peek || 0;
  const good = k => { const a = Math.atan(need[k]); if (a > 0.85) return 0; const w = CAM.yaw + (k ? -a : a) * -1, q = W.ray(CAM.tx, CAM.ty, CAM.tz, CAM.tx + Math.sin(w) * L, y1, CAM.tz + Math.cos(w) * L); return q > 0.9 ? a : 0; };
  const A = good(0), Bq = good(1); if (!pkS || !(pkS > 0 ? Bq : A)) pkS = A && (!Bq || A <= Bq) ? -1 : Bq ? 1 : 0; return pkS < 0 ? -A : pkS > 0 ? Bq : 0; }
/* v59b his back (almost) to a wall and no room for the lens: it used to end 75 cm behind him, off to one side, so that he was cut by the edge of the picture and the rest was bare wall.
   Standing still, the view swings round to the nearest side with room (at once after a film or a jump of place); walking, the lens goes over the middle of his head (CAM.sq). */
let roomT = 0, roomA = 0, tightT = 0;
function roomAt(dist, cp, roof) { const W = Game.W(), h = Math.sin(CAM.pitch) * dist, free = a => { const w = CAM.yaw + a, x = Math.sin(w) * cp, z = Math.cos(w) * cp, px = CAM.tx + Math.cos(w) * (CAM.cOff || 0) * (1 - 0.9 * (CAM.sqO || 0)), pz = CAM.tz - Math.sin(w) * (CAM.cOff || 0) * (1 - 0.9 * (CAM.sqO || 0)); let d = dist * W.ray(px, CAM.ty, pz, px + x * dist, CAM.ty + h, pz + z * dist); if (W.roofs.length) for (let i = 0; i < 5 && d > 0.8 && W.inRoof(px + x * d, pz + z * d, CAM.ty + h * d / dist, roof, P.x, P.z); i++) d *= 0.8; return d; };
  const now = free(0), ok = Math.min(2.5, dist * 0.8); if (now > 1.7) return 0; let b = 0, bd = now + 0.5; for (let i = 1; i <= 7; i++) for (const q of roomA < 0 ? [-1, 1] : [1, -1]) { const a = q * i * 0.38, d = free(a); if (d >= ok) return a; if (d > bd + 0.25) { bd = d; b = a; } } return b; }
function updateCamera(dt, snap) {
  if (!Game.cineCam && EP && EP.camera && Game.mode === 'play') { const c = EP.camera(S, Game, dt); if (c) { CAM.x = c.x; CAM.y = c.y; CAM.z = c.z; CAM.lx = c.lx; CAM.ly = c.ly; CAM.lz = c.lz; CAM.fov = c.fov || 1; CAM.tx = P.x; CAM.tz = P.z; CAM.ty = P.y + 1.4; CAM.cDist = undefined; if (c.yaw !== undefined) CAM.yaw = c.yaw; return; } }
  if (Game.cineCam) { const c = Game.cineCam; CAM.x = c.x; CAM.y = c.y; CAM.z = c.z; CAM.lx = c.lx; CAM.ly = c.ly; CAM.lz = c.lz; CAM.fov = c.fov; CAM.tx = P.x; CAM.tz = P.z; CAM.ty = P.y + 1.4; CAM.cDist = undefined; return; }
  const s = SET.sens, sh = SET.view !== 'classic', side = SET.side === 'left' ? -1 : 1;
  const aw = clamp(CAM.aimK || 0, 0, 1), aw2 = aw * aw * (3 - 2 * aw), AC = isPortrait() ? CAM_AP : CAM_AL, shW = sh ? 1 : aw2; // v16.8 over-the-shoulder aim
  let cx = INPUT.cx + ((INPUT.keys.ArrowRight ? 1 : 0) - (INPUT.keys.ArrowLeft ? 1 : 0)), cy = INPUT.cy + ((INPUT.keys.ArrowDown ? 1 : 0) - (INPUT.keys.ArrowUp ? 1 : 0));
  if (SET.invert) cy = -cy;
  const ex = Math.sign(cx) * Math.pow(Math.abs(cx), 1.6), ey = Math.sign(cy) * Math.pow(Math.abs(cy), 1.6);
  const C = camCfg(), pMin = C.pMin, pMax = C.pMax, pRest = C.pRest;
  const live = Math.abs(cx) + Math.abs(cy) > 0.05 && !G.UI.modal();
  const kr = snap ? 1 : 1 - Math.exp(-dt * 14); // eased angular velocity: no jolt on start/stop
  const fine = (1 - 0.45 * aw)*(G.Scout?.fine??1); // finer turning while aiming
  CAM.yv = lerp(CAM.yv || 0, live ? -ex * (sh ? 2.8 : 3.2) * s * fine : 0, kr); CAM.pv = lerp(CAM.pv || 0, live ? ey * 1.7 * s * fine : 0, kr);
  if (live || Math.abs(CAM.yv) + Math.abs(CAM.pv) > 0.01) { CAM.yaw += CAM.yv * dt; CAM.pitch = clamp(CAM.pitch + CAM.pv * dt, pMin, pMax); }
  if (EP.eyeCamera && Game.mode === 'play' && !Game.cineOn) {
    EP.eyeCamera(CAM,P,dt,snap); return;
  }
  if (live) CAM.last = 0; else CAM.last += dt;
  if (live) CAM.lookT = 0; else CAM.lookT = (CAM.lookT === undefined ? 9 : CAM.lookT) + dt;
  /* v18.7 고정 시야 (SET.fixView): while the hero can be controlled the camera swings round to look the way he faces; the right stick (or a screen drag) looks around freely and, half a second after
     it is released, the camera comes back behind him. Off = the camera is exactly as before. Not while aiming, in a talk / menu / cutscene, or when he is down. */
  const fix = SET.fixView && Game.mode === 'play' && !G.UI.busy() && !Game.cineOn && aw < 0.02 && !P.downed;
  if (CAM.hold && (live || P.spd > 0.6 || Game.cineOn)) CAM.hold = 0; /* v18.40 a framed view (the first shot of the game) stays until he moves or the player looks around */
  if (G.Scout?.on) { CAM.hold=0; CAM.last=0; CAM.lookT=0; }
  else if (fix && !CAM.hold) { if (!live && CAM.lookT > 0.5) { const wantF = P.face + PI; CAM.yaw += angDiff(CAM.yaw, wantF) * Math.min(1, dt * 2.6); } }
  else if (!P.leap && !(P.balance>0) && !CAM.hold && SET.autoCam && CAM.last > 1.2 && P.spd > 1.5 && !G.UI.busy() && aw < 0.05) {
    const want = Math.atan2(P.vx, P.vz) + PI; const lat = Math.abs(Math.sin(angDiff(CAM.yaw, want)));
    CAM.yaw += angDiff(CAM.yaw, want) * Math.min(1, dt * (sh ? 0.4 : 0.55) * (0.3 + lat)) * Math.min(1, P.spd / 4);
    CAM.pitch += (pRest - CAM.pitch) * Math.min(1, dt * 0.4);
  }
  if (!snap&&!fix&&SET.autoCam&&!live&&CAM.lookT>.85&&aw<.02&&!G.UI.busy()&&!Game.cineOn&&inCave())
    G.Caves.frameLanding(CAM,dt);
  // aiming: tilt so the line of sight through the shoulder pivot meets what is aimed at (unless the right stick is moving)
  if (aw > 0.02 && !live && CAM.aimAt) { const a = CAM.aimAt, hd = Math.max(2, Math.hypot(a.x - P.x, a.z - P.z)), want = clamp(Math.atan2(P.y + AC.piv - a.y, hd) + 0.05, -0.3, 0.55);
    CAM.pitch += (want - CAM.pitch) * Math.min(1, dt * 3.5 * aw); }
  const k = snap ? 1 : 1 - Math.exp(-dt * (G.Still ? 10 : sh ? 16 : 12)), kv = snap ? 1 : 1 - Math.exp(-dt * 8);
  const rideUp = P.board?.animal!=null ? Math.min(P.board.camUp,Math.max(0,P.board.lift*.89)) : P.ride && G.Ride ? G.Ride.spec(P.ride).camUp : S.q && S.q.riding && S.q.chariotOk ? (G.Cart && G.Cart.camUp ? G.Cart.camUp() : 1.0) : 0; /* v18.43 no canopy on the chariot: the camera comes down to see Joseph standing at the reins */ /* v18.41 0.7 → 1.7: high enough to look over the canopy roof */ /* v18.30 over the canopy on the wagon, so you see Joseph and the horses */ CAM.rideK = lerp(CAM.rideK || 0, rideUp, snap ? 1 : 1 - Math.exp(-dt * 3));
  const greet=inCave()?null:G.Struggle?.camera(live||!SET.autoCam||SET.fixView,dt)||G.Flock.frame(P,CAM,dt,snap,SET.autoCam&&!SET.fixView&&!Game.cineOn&&aw<.02&&!G.Scout?.on,live||CAM.lookT<.077);
  const hands=P.caveContainer?G.Rockwork.frame(P,CAM,dt,!snap&&!live&&CAM.lookT>.22&&SET.autoCam&&!SET.fixView&&aw<.02):null;
  if(!hands)CAM.grip=null;
  const close=greet?.k||0;let orbit=CAM.yaw+(greet?.turn||0)*close+(hands?hands.angle*hands.k:0);
  const centre=greet?.a||P;
  const LW = !snap && sh && G.Lens && G.Lens.walk ? G.Lens.walk(P, CAM, W, dt, live, aw2, inCave()) : null; /* v60 js/lens.js: how near, how low, how wide, by what he does and what lies before him */
  let targetHeight=lerp(lerp(C.piv,AC.piv,aw2)+CAM.rideK+(LW?LW.h*(1-aw2):0),greet?.h??(centre.lamb?.648:.833),close);
  if(hands)targetHeight=lerp(targetHeight,hands.pivot,hands.k);
  CAM.tx=lerp(CAM.tx,lerp(P.x,centre.x,.437*close),k);
  CAM.tz=lerp(CAM.tz,lerp(P.z,centre.z,.437*close),k);
  CAM.ty=lerp(CAM.ty,P.y+targetHeight,kv);
  const sprintFraming = P.sprint ? clamp((P.spd - 4.8) / 2, 0, 1) : 0;
  const caveRoom = G.Caves?.current();
  if (caveRoom) {
    // Keep the pivot on this side of the wall even while braking or turning.
    const limit=G.Caves.boom(caveRoom,P.x,CAM.ty,P.z,CAM.tx-P.x,0,CAM.tz-P.z,1);
    CAM.tx=lerp(P.x,CAM.tx,limit);
    CAM.tz=lerp(P.z,CAM.tz,limit);
  }
  const run = CAM.runFrame = snap ? sprintFraming : lerp(CAM.runFrame || 0, sprintFraming, 1 - Math.exp(-dt * 5));
  /* indoors: under a roof the boom stays below the ceiling, the view levels out and comes in a little, so the people in
     the room are in shot instead of the roof (RDR2-style interior camera). Eases in and out at the doorway. */
  const over = W.roofAt(P.x, P.z, P.y), roof = over || G.Homes?.doors?.lens?.() || null; P.indoor = !!over; if (roof) CAM.ceil = roof.y; /* v59f just out of a door the lens is still in the room behind him and comes through the doorway after him (js/doors.js) */
  CAM.inK = snap ? (roof ? 1 : 0) : lerp(CAM.inK || 0, roof ? 1 : 0, 1 - Math.exp(-dt * 3));
  if (CAM.inK > 0.01 && !live && aw < 0.05) CAM.pitch += (lerp(pRest, 0.06, CAM.inK) - CAM.pitch) * Math.min(1, dt * 2.5 * CAM.inK);
  const arrivalTime = CAM.arrival = snap ? 0 : Math.max(0, (CAM.arrival || 0) - dt);
  const vista = smooth(0, 1.1, arrivalTime) * (1 - smooth(3.2, 4.2, arrivalTime)) * (1 - aw) * (1 - CAM.inK) * (1 - 0.8 * clamp((CAM.gy || 0) / 0.8, 0, 1));
  let dist = ((sh ? C.dist + run * C.run : CAM.dist) + CAM.rideK * 1.3) * SET.dist * (CAM.zoom || 1) * (1 - 0.18 * CAM.inK) * (1 + 0.34 * (CAM.afK || 0) * (1 - CAM.inK)) * (LW ? LW.d : 1) + (LW ? 1.9 : 0.9) * vista; /* v37 afK: js/after.js, the slow step back after a great scene */
  dist = lerp(dist, (AC.dist + CAM.rideK * 1.9) * (1 - 0.1 * Math.max(0, (CAM.aimK || 0) - 1)) + CAM.rideK * 0.8, aw2);
  // shoulder offset along camera right
  if(close)dist=lerp(dist,greet?.dist?(isPortrait()?greet.dist*1.225:greet.dist):clamp(dist*.71,2.28,3.92),close);
  if(hands)dist=lerp(dist,Math.min(dist,isPortrait()?2.43:2.04),hands.k*.83);
  if (!caveRoom && !greet && !hands && aw < 0.05 && !Game.cineOn && !CAM.regK && !CAM.tripK && !(G.Deed && G.Deed.k) && !P.ride && W.roofs && !(G.CamFree && G.CamFree.zone(P))) { /* (where a place turns the eye itself, only one of the two does it) */ const still = (P.spd || 0) < 0.25 && Math.abs(INPUT.mx) + Math.abs(INPUT.my) < 0.05 && !live && CAM.last > 0.7 && SET.autoCam && !SET.fixView;
    /* v59f walking into a wall with the lens in front of him: after a moment the view swings round to the free side here too (his way stays straight: CAM.lag) */
    const tight = !still && !snap && !live && CAM.lookT > 0.7 && SET.autoCam && !SET.fixView && !CAM.lagX && !(roof && !over); tightT = tight && (CAM.cDist || 9) < (roomA ? 2.2 : 1.35) ? Math.min(0.5, tightT + dt) : 0; const turn = still || tightT > 0.3;
    if (snap || (roomT -= dt) <= 0) { roomT = 0.2; roomA = snap || turn ? roomAt(dist, Math.cos(CAM.pitch), roof) : 0; }
    if (!turn && !snap) roomA = 0; if (roomA) { const q = snap ? roomA : Math.sign(roomA) * Math.min(Math.abs(roomA), dt * Math.min(1.9, 0.35 + Math.abs(roomA) * 2.2)); CAM.yaw += q; orbit += q; roomA -= q; if (!still && !snap) CAM.lag = (CAM.lag || 0) + q; } } else roomA = 0;
  const rx=Math.cos(orbit),rz=-Math.sin(orbit);
  let off=lerp(sh ? C.off * side : 0, AC.off * side, aw2)*(1-.94*close);
  if(hands)off=lerp(off,-.16,hands.k);
  if (G.CamFree && Game.mode === 'play' && !Game.cineOn && !live && aw < .05 && CAM.lookT > 1) { /* a place may turn the eye to its free side: bars, a wall at his back, a straw heap in between */ const w = G.CamFree(CAM, P, dist, dt, snap); if (w) CAM.yaw += w; }
  const cp = Math.cos(CAM.pitch); { const pk = snap || caveRoom || aw > 0.05 || Game.cineOn || CAM.regK || CAM.tripK ? 0 : peekAt(dt, dist, cp); CAM.peek = snap ? 0 : lerp(CAM.peek || 0, pk, 1 - Math.exp(-dt * (pk ? 4 : 2.2))); if (Math.abs(CAM.peek) < 0.002) CAM.peek = 0; } const yw = orbit + CAM.peek;
  const dx = Math.sin(yw) * cp, dy = Math.sin(CAM.pitch), dz = Math.cos(yw) * cp;
  // obstruction: from character to shoulder, then shoulder to camera
  if (off) { const fo = W.ray(CAM.tx, CAM.ty, CAM.tz, CAM.tx + rx * off * 1.3, CAM.ty, CAM.tz + rz * off * 1.3,!!caveRoom?.ceiling); if (fo < 1) off *= Math.max(0, fo - 0.15); }
  // smooth only the shoulder offset and the boom length; the orbit itself follows yaw/pitch exactly, so turning never "swims"
  CAM.cOff = snap || CAM.cOff === undefined ? off : lerp(CAM.cOff, off, 1 - Math.exp(-dt * 10)); off = CAM.cOff;
  if(caveRoom&&off){
    const sign = Math.sign(off);
    off = sign*G.Caves.boom(caveRoom,CAM.tx,CAM.ty,CAM.tz,rx*sign,0,rz*sign,Math.abs(off));
    CAM.cOff=off;
  }
  const sq = CAM.sq = caveRoom || aw > 0.05 ? 0 : CAM.sq || 0, off0 = off; if (!sq && (caveRoom || aw > 0.05)) CAM.sqO = 0; off *= 1 - 0.9 * (CAM.sqO || 0);
  const px = CAM.tx + rx * off, pz = CAM.tz + rz * off, py = CAM.ty + Math.min(0.66, Math.max(0.2, CAM.inK > 0.5 && CAM.ceil ? CAM.ceil - CAM.ty - 0.4 : 1)) * sq;
  if (CAM.inK > 0.01 && dy > 0.01) { const top = (CAM.ceil || py + 9) - 0.4; const lim = (top - py) / dy; if (lim < dist) dist = lerp(dist, Math.max(0.8, lim), CAM.inK); }
  if (roof && !over) dist = Math.min(dist, G.Homes.doors.boom());
  W.roomRay = !!roof && !caveRoom; /* under a roof every tall wall and shelf stops the lens, also one not marked as a view blocker (the granary: his back to the wall, and the whole picture was the back of a shelf) */
  const want0 = dist, f = W.ray(px, py, pz, px + dx * dist, py + dy * dist, pz + dz * dist,!!caveRoom?.ceiling); if (f < 1) dist = Math.max(caveRoom ? .32 : sh || aw > 0.5 ? 0.75 : 1.2, dist * f - (caveRoom ? .16 : .3));
  if (!caveRoom && aw <= 0.05) { /* the shoulder line decides about the shoulder (not the line after he was moved to the middle: that one is free again, and the lens would go in and out) */
    let d0 = dist; if ((CAM.sqO || 0) > 0.01) { const ax = CAM.tx + rx * off0, az = CAM.tz + rz * off0; d0 = want0 * W.ray(ax, CAM.ty, az, ax + dx * want0, CAM.ty + dy * want0, az + dz * want0) - 0.3; } const k = clamp((1.8 - d0) / 0.7, 0, 1), q = CAM.sqO || 0; CAM.sqO = snap ? k : lerp(q, k, 1 - Math.exp(-dt * (k > q ? 9 : 2))); }
  W.roomRay = false;
  if(caveRoom){
    // Lead the first bend. The tunnel turns 90 degrees when the first
    // ledge fills the frame. Glide in starting at takeoff while it is clear.
    const jump=P.leap;
    if(jump?.next===0 && jump.boom>2.42){
      const u=clamp(jump.t/.32,0,1);
      dist=Math.min(dist,lerp(jump.boom,2.42,u*(1.55-.55*u)));
    }
    dist=Math.min(dist,G.Caves.boom(caveRoom,px,py,pz,dx,dy,dz,dist));
  }
  if (W.roofs.length) { // never park the camera inside a room the hero isn't in (looking out through cell bars or a wall)
    for (let it = 0; it < 6 && dist > 0.8 && W.inRoof(px + dx * dist, pz + dz * dist, py + dy * dist, roof, P.x, P.z); it++) dist = Math.max(0.8, dist * 0.72); }
  if (!caveRoom && W.canopies && W.canopies.length && !P.indoor) { /* v32 the lens never sits inside a tree's crown or looks through one: the boom draws in softly before the leaves */
    let lim = dist; for (const c of W.canopies) { const cx = c.x - px, cz = c.z - pz; if (Math.abs(cx) > c.r + dist || Math.abs(cz) > c.r + dist) continue; const rr = c.r * 0.94 + 0.25; if (py > c.y0 - 0.3 && py < c.y1 && cx * cx + cz * cz < rr * rr) continue; /* he is in the leaves himself */
      for (let i = 1; i <= 10; i++) { const u = lim * i / 10, y = py + dy * u; if (y > c.y0 - 0.45 && y < c.y1 + 0.2 && Math.hypot(px + dx * u - c.x, pz + dz * u - c.z) < rr) { lim = Math.max(Math.min(lim, 2.7), lim * (i - 1) / 10); break; /* (nearer than that only his shoulder is left in the picture; what still hangs before the lens thins out: core.js uSight) */ } } }
    CAM.leafK = snap || CAM.leafK === undefined ? lim / dist : lerp(CAM.leafK, lim / dist, 1 - Math.exp(-dt * (lim / dist < CAM.leafK ? 7 : 1.6))); dist *= CAM.leafK; }
  { const k = clamp((1.7 - dist) / 0.7, 0, 1); CAM.sq = snap ? k : lerp(sq, k, 1 - Math.exp(-dt * (k > sq ? 9 : 3))); }
  if (snap || CAM.cDist === undefined || dist < CAM.cDist) CAM.cDist = dist; else CAM.cDist = lerp(CAM.cDist, dist, 1 - Math.exp(-dt * 3.5)); /* v18.42 the boom shortens at once when a wall comes between (it slid behind walls for a few frames), and eases back out */
  let ex2 = px + dx * CAM.cDist, ey2 = py + dy * CAM.cDist, ez2 = pz + dz * CAM.cDist;
  if (!caveRoom) for (const c of W.near(ex2, ez2)) { /* v59f never inside a pillar or a trunk: the lens slides round its skin */
    if (!c.on || c.t !== 'c' || c.npcOnly || c.r < 0.2 || c.r > 1.3 || c.y1 - c.y0 < 2.1 || ey2 < c.y0 || ey2 > c.y1) continue;
    const x = ex2 - c.x, z = ez2 - c.z, d = Math.hypot(x, z), R = c.r + 0.16; if (d >= R) continue; const k = d > 1e-3 ? R / d : 0; ex2 = k ? c.x + x * k : c.x - dx / cp * R; ez2 = k ? c.z + z * k : c.z - dz / cp * R; }
  const gAt = (x, z) => { if(caveRoom)return caveRoom.st.y; const h = W.heightAt(x, z); if (!EP.floor) return h; const f = EP.floor(x, z, S); return f != null && f > h ? f : h; }; /* v18.34 floors (caves, rooms, the stage) count as ground for the camera too: it sank under the cave floor */
  for (let i = 1; i <= 3; i++) { const tt = i / 3; const gx = lerp(px, ex2, tt), gz = lerp(pz, ez2, tt), gy = lerp(py, ey2, tt); const gh = gAt(gx, gz) + (i === 3 ? 0.4 : 0.35); if (gy < gh) { ey2 += (gh - gy) * (1 / tt); } }
  const groundLift = ey2 - (py + dy * CAM.cDist);
  CAM.gy = snap || CAM.gy === undefined || groundLift > CAM.gy ? groundLift : lerp(CAM.gy, groundLift, 1 - Math.exp(-dt * 12));
  if(caveRoom?.ceiling)CAM.gy = Math.max(0,Math.min(CAM.gy,caveRoom.ceiling(ex2,ez2)-.18-py-dy*CAM.cDist));
  CAM.x = ex2; CAM.y = py + dy * CAM.cDist + CAM.gy; CAM.z = ez2;
  if (CAM.shake > 0) { CAM.shake = Math.max(0, CAM.shake - dt * 2.2); const a = CAM.shake * CAM.shake * 0.22; CAM.x += (Math.random() - 0.5) * a; CAM.y += (Math.random() - 0.5) * a; CAM.z += (Math.random() - 0.5) * a; }
  // look point: parallel to view direction so the hero sits off-centre (일반 3인칭 looks at the hero, blending to parallel while aiming)
  const plx = CAM.x - dx * 10, ply = CAM.y - dy * 10 - 3.2 * sq - (caveRoom ? 0 : 0.8 * Math.max(0, CAM.gy - 0.25) * 10 / Math.max(2, CAM.cDist)) /* v60 the slope behind him lifts the lens: it looks down after him by as much (walking downhill he dropped out of the picture at the bottom) */, plz = CAM.z - dz * 10;
  CAM.lx = lerp(CAM.tx, plx, shW); CAM.ly = lerp(CAM.ty, ply, shW); CAM.lz = lerp(CAM.tz, plz, shW);
  if (G.Still && !snap && aw < 0.05) { /* v34 somebody holds this camera: it breathes, and it feels his steps */ const T = CAM.hT = (CAM.hT || 0) + dt, sp = clamp((P.spd || 0) / 5, 0, 1), st = Math.sin((P.phase || 0) * 2) * sp;
    CAM.lx += (Math.sin(T * 0.61) + 0.5 * Math.sin(T * 1.37 + 1)) * 0.045 * rx; CAM.lz += (Math.sin(T * 0.61) + 0.5 * Math.sin(T * 1.37 + 1)) * 0.045 * rz; CAM.ly += (Math.sin(T * 0.83 + 2) + 0.5 * Math.sin(T * 1.71)) * 0.04 + st * 0.05; CAM.y += st * 0.012;
    if (LW) { CAM.x += rx * LW.s * 0.5; CAM.z += rz * LW.s * 0.5; CAM.lx += rx * LW.s * 2; CAM.lz += rz * LW.s * 2; CAM.ly += LW.b * 2.2; CAM.y += LW.b * 0.6; } }
  const baseFov = (sh ? C.fov : isPortrait() ? 1.15 : C.fov) - (isPortrait()?.055:.12)*close + run * 0.08 + vista * 0.07 + (LW ? LW.f : 0), wantFov = lerp(baseFov, AC.fov * (CAM.aimZ || 1) * (1 - 0.12 * Math.max(0, (CAM.aimK || 0) - 1)), aw2); // v16.8 longer lens over the shoulder
  CAM.punch = (CAM.punch || 0) * Math.exp(-dt * 4.5); CAM.fov = lerp(CAM.fov, wantFov * (1 - (CAM.punch || 0)), snap ? 1 : 1 - Math.exp(-dt * 6));
  if (G.Impact) G.Impact.cam(dt); /* v52 js/impact.js */
  if (G.Deed && G.Deed.k) G.Deed.cam(dt); /* v35 js/deed.js */ if (CAM.regK && G.Regard) G.Regard.cam(dt); /* v31 초점: its own two-shot */ if (CAM.tripK && G.Journey) G.Journey.cam(dt); /* v31 여행길 */
  if(G.Scout)G.Scout.camera(dt,CAM);
  // v16.8 cutscene → gameplay: blend position, look and lens from the last cutscene frame instead of cutting (≈0.8 s)
  const bl = Game.camBlend; if (bl) { bl.t += dt; const u = clamp(bl.t / bl.dur, 0, 1), e = u * u * (3 - 2 * u), a = 1 - e;
    CAM.x = lerp(CAM.x, bl.x, a); CAM.y = lerp(CAM.y, bl.y, a); CAM.z = lerp(CAM.z, bl.z, a); CAM.lx = lerp(CAM.lx, bl.lx, a); CAM.ly = lerp(CAM.ly, bl.ly, a); CAM.lz = lerp(CAM.lz, bl.lz, a); CAM.fov = lerp(CAM.fov, bl.fov, a);
    if (u >= 1) Game.camBlend = null; }
}

// =================================================================== DIALOGUE CAMERA
/* over-the-shoulder two-shot while people talk: when an NPC speaks the camera sits behind Jacob's shoulder looking at
   the NPC's face, when Jacob speaks it reverses. Blends in and out from the gameplay camera. */
Game.dlgW = 0; const DC = { ax: 0, ay: 0, az: 0, lx: 0, ly: 0, lz: 0, ok: false };
function dialogCam(dt) {
  const inDlg = G.UI.inDialog && G.UI.inDialog(), spk = inDlg ? G.UI.speaker() : null;
  let n = Game.dlgNpc && Game.dlgNpc.talking ? Game.dlgNpc : null;
  if (inDlg && !n) { let bd = 6; for (const id in ENT.npcs) { const m = ENT.npcs[id]; if (!m.talking || !m.vis || m.d.animal) continue; const d = Math.hypot(m.x - P.x, m.z - P.z); if (d < bd) { bd = d; n = m; } } }
  if (spk && n && spk !== n.name && spk !== EP.hero && spk !== '이스라엘') { for (const id in ENT.npcs) { const m = ENT.npcs[id]; if (m.vis && !m.d.animal && m.name === spk && Math.hypot(m.x - P.x, m.z - P.z) < 8) { n = m; break; } } }
  const on = inDlg && n && n.vis && !Game.cineOn && !Game.noDlgCam && Math.hypot(n.x - P.x, n.z - P.z) < 6.5;
  if (on && G.UI.film && Game.dlgW < 0.05 && !DC.ok) Game.dlgW = 0.985; /* v32 a film cuts to the face, it doesn't fly there */
  Game.dlgW += ((on ? 1 : 0) - Game.dlgW) * Math.min(1, dt * (on ? 3.2 : 4.5)); if (!inDlg && Game.dlgW < 0.01) { Game.dlgNpc = null; DC.ok = false; DC.side = DC.subject = DC.i0 = null; }
  if (on && spk !== '' && spk !== undefined) {
    const heroTalks = spk === EP.hero || spk === '이스라엘', A = heroTalks ? n : P, Bn = heroTalks ? P : n;
    const sa = heroTalks ? (n.scale || 1) : 1, sb = heroTalks ? 1 : (n.scale || 1);
    let dx = Bn.x - A.x, dz = Bn.z - A.z; const dl = Math.hypot(dx, dz) || 1; dx /= dl; dz /= dl; const sx = dz, sz = -dx;
    // Define one line through the pair. Reversing the speaker reverses
    // the local right vector, so the shoulder offset must reverse too.
    const reverse=heroTalks?-1:1;
    if(!DC.ok||DC.subject!==n){
      DC.subject=n;
      DC.bank=((CAM.x-P.x)*sx+(CAM.z-P.z)*sz)*reverse<-.08?-1:1;
      DC.intro=n.aspd>.32||Math.abs(angDiff(n.face,Math.atan2(P.x-n.x,P.z-n.z)))>1.32?spk:null;
      DC.introOK=undefined;
      DC.push=0;DC.i0=null;
    }
    if(DC.intro!==spk)DC.intro=null;
    /* v18.48 someone bent over their work or seated has the head lower than a standing one: aim at where the head really is (the head bone), not at standing height */
    const headOf = (m, sc, std) => { const r = m.rig, w = r && r.world && G.HBI && r.world[G.HBI.head]; if (!w || !isFinite(w[13])) return null; const y = w[13] + 0.13 * sc; return y > m.y + 0.5 && y < m.y + std * sc - 0.18 ? [w[12], y, w[14]] : null; }; // only when clearly lower than standing: a standing pair is framed exactly as before
    const hB = headOf(Bn, sb, 1.6), hA = headOf(A, sa, 1.63);
    const ay = hA ? hA[1] + 0.03 : A.y + 1.63 * sa, by = hB ? hB[1] : Bn.y + 1.6 * sb;
    /* v12: the shoulder must never hide the face. Swing wider and further back, and when the one we look at is shorter
       (a child, someone seated) drop the camera toward their eye line so it looks past the shoulder, not through it */
    const low = clamp((ay - by) / 0.5, 0, 1), film = !!G.UI.film, push = film ? (DC.push = (DC.i0 === spk ? (DC.push || 0) + dt : 0), DC.i0 = spk, 0.22 * (1 - Math.exp(-DC.push / 5))) : 0, sideO = reverse*DC.bank*(film ? .615 + .164 * low : .72 + .25 * low), back = film ? clamp(1.77 - dl, -.63, .98) - push : .95 + .25 * low; /* v32 a film's single: past the listener's shoulder and hands, on the speaker's face, drawing in very slowly */
    let cx = A.x - dx * back + sx * sideO, cz = A.z - dz * back + sz * sideO, cy = lerp(ay + 0.05, by + 0.12, 0.55 * low + 0.15);
    const f = W.ray(A.x, ay, A.z, cx, cy, cz); if (f < 1) { cx = A.x + (cx - A.x) * Math.max(0.3, f - 0.1); cz = A.z + (cz - A.z) * Math.max(0.3, f - 0.1); }
    const lead=film ? clamp(.195*dl,.12,isPortrait() ? .253 : .374) : .08;
    let tx=(hB?hB[0]:Bn.x)-dx*lead,tz=(hB?hB[2]:Bn.z)-dz*lead;
    let ty=by-(hB ? .141 : .214);
    /* v18.12j a tree or wall between the lens and the listener's face: try the other shoulder, a wider swing, a closer lens, until the face is clear */
    /* v18.24 tree crowns count too (W.ray only knows trunks and walls, so a crown between the lens and Joseph's face used to pass as clear) */
    const cans = []; if (W.canopies) for (const c of W.canopies) if (Math.abs(c.x - A.x) < c.r + 9 && Math.abs(c.z - A.z) < c.r + 9) cans.push(c);
    const leafy = (x, y, z) => { for (let i = 0; i < 9; i++) { const u = i / 9, px = x + (tx - x) * u, py = y + (ty - y) * u, pz = z + (tz - z) * u; for (const c of cans) if (py > c.y0 - 0.3 && py < c.y1 && Math.hypot(c.x - px, c.z - pz) < c.r * 0.95) return true; } return false; };
    { const clear = (x, z, y) => { const dd = Math.hypot(tx - x, tz - z) || 1, g = W.ray(x, y, z, tx, ty, tz); return g >= 1 - 1.0 / dd && !leafy(x, y, z); };
      if (!clear(cx, cz, cy)) { const tries = [[sideO*1.42,back],[sideO,back*.55],[sideO*2.22,back*.8],[sideO*2.62,0],[sideO*1.35,-back*.6],[-sideO,back],[-sideO*1.57,back],[-sideO,back*.55],[-sideO*2.6,0]];
        let got = false; for (const [so, bk] of tries) { const x = A.x - dx * bk + sx * so, z = A.z - dz * bk + sz * so; if (W.ray(A.x, ay, A.z, x, cy, z) >= 1 && clear(x, z, cy)) { cx=x;cz=z;got=true;if(so*sideO<0)DC.bank*=-1; break; } }
        if (!got) { /* nothing clear: come in close beside the face (a crown that hangs low still leaves the last metre open) */ const x = tx - dx * 1.15 + sx * 0.45, z = tz - dz * 1.15 + sz * 0.45; if (!leafy(x, ty + 0.05, z)) { cx = x; cz = z; cy = ty + 0.05; } } } }
    // A moving listener needs a beat to turn. Establish both bodies
    // for the opening line, provided the room fits that angle.
    if(DC.intro&&film&&dl<2.7&&DC.introOK!==false){
      const aspect=innerWidth/Math.max(1,innerHeight);
      const radius=Math.max(2.47,(dl*.55+.258)/(.334*aspect));
      const midX=(A.x+Bn.x)*.5,midZ=(A.z+Bn.z)*.5;
      const x=midX+sx*radius*DC.bank*reverse-dx*.235;
      const z=midZ+sz*radius*DC.bank*reverse-dz*.235;
      const y=Math.max(W.heightAt(x,z)+.43,(ay+by)*.5+radius*.077);
      if(DC.introOK===undefined)DC.introOK=!leafy(x,y,z)&&W.ray(x,y,z,tx,ty,tz)>.93&&W.ray(x,y,z,A.x,ay,A.z)>.93;
      if(DC.introOK){
        cx=x;cy=y;cz=z;tx=midX;ty=(ay+by)*.5-clamp(radius*.112,.24,.46);tz=midZ;
      }
    }
    const own = G.TalkShot && G.TalkShot(n, heroTalks, P); if (own) { [cx, cy, cz] = own.cam; [tx, ty, tz] = own.look; } /* a place where neither shoulder is free (people behind bars) has its own two pictures */
    const side = (heroTalks ? 'h' : 'n') + (n.id || ''); // shot / reverse-shot: cut when the speaker changes sides instead of swinging the camera through the pair
    if (!DC.ok || (DC.side && DC.side !== side && Game.dlgW > 0.9)) { DC.ax = cx; DC.ay = cy; DC.az = cz; DC.lx = tx; DC.ly = ty; DC.lz = tz; DC.ok = true; }
    DC.side = side;
    const k = 1 - Math.exp(-dt * 6); DC.ax = lerp(DC.ax, cx, k); DC.ay = lerp(DC.ay, cy, k); DC.az = lerp(DC.az, cz, k); DC.lx = lerp(DC.lx, tx, k); DC.ly = lerp(DC.ly, ty, k); DC.lz = lerp(DC.lz, tz, k);
  }
  const w = Game.dlgW; if (w < 0.002 || !DC.ok) return; const e = w * w * (3 - 2 * w);
  CAM.x = lerp(CAM.x, DC.ax, e); CAM.y = lerp(CAM.y, DC.ay, e); CAM.z = lerp(CAM.z, DC.az, e);
  CAM.lx = lerp(CAM.lx, DC.lx, e); CAM.ly = lerp(CAM.ly, DC.ly, e); CAM.lz = lerp(CAM.lz, DC.lz, e); CAM.fov = lerp(CAM.fov, 0.72, e);
}

// =================================================================== MAIN UPDATE
let tAll = 0, lastNow = performance.now(), dayTickT = 0;
const PERF = Game.perf = { avg: 16.7, scale: 1, t: 0 }; Game.COARSE = COARSE;
if (COARSE) R.shadowRate = 2;
{ const m = /[?&]shadowrate=([12])\b/.exec(location.search); if (m) R.shadowRate = R.shadowLock = +m[1]; } // ?shadowrate=1 / 2 pins the shadow update rate (for comparing); without it the rate follows the frame time
/* v18.4 P15 — keeping the frame rate steady instead of chasing the highest one.
   · SET.fps: 'auto' (default) / '30' / '60'. A lock skips display frames (main.js) so every frame is the same length: an even 30 looks smoother, and runs
     cooler, than a 45–55 that wobbles. 'auto' starts unlocked; only if the picture is still slow after the resolution has been lowered it locks to 30
     (once, with a note), tries unlocked again after two minutes, and if that is slow again it stays locked.
   · Resolution (PERF.scale, 0.6–1): judged by p90 of the last 120 frame times (the slow end), not the average, in steps of 0.75 s: p90 over 1.3× the target
     frame time → 0.1 smaller at once; p90 within 1.1× of it, no drop for 30 s and 8 s since the last rise → 0.05 bigger.
   · Shadow map every 2nd frame (R.shadowRate) when p90 stays over 1.25× the target for 3 s (back after 3 s of good frames). ?shadowrate=1|2 pins it.
   Game.fpsTarget() → 0 (display rate) / 30 / 60 · Game.perfTick(rawMs, dt) · PERF.hist (ring of the last 120 frame times). */
PERF.hist = new Float32Array(120); PERF.hn = 0; PERF.slow = PERF.fast = 0; PERF.autoLock = false; PERF.lockAt = 0; PERF.trial = 0; PERF.sticky = false; PERF.dropAt = -99; PERF.raiseAt = -99; PERF.lockN = 0; PERF.ceil = 1; PERF.ceilAt = -999;
/* v26 60프레임 우선 (phones, SET.fps '60' = the default, or 'auto'): it starts at 60 and stays there. When the slow end of the frame times (p90) runs over,
   the picture gets cheaper one step at a time instead — first the distance detail (PERF.lod 1 → 0.55: people, ink lines, shadows of people, animals and
   grass are drawn less far, far people re-pose less often; nobody near changes), then the resolution (down to 60%), then the draw distance — and only when
   all of that is used up and frames are still slow for ~5 s does it fall back to an even 30. It tries 60 again after 20 s (then 40, 80 … 240 s after each
   failed try), keeping the cheaper settings. While at 60 and fast again, resolution comes back first, then the distance detail.
   The old 8-minute 「heat rest」 at 30 is gone (asked for: 60 on the iPhone). 'f60' = locked 60 with no fallback; '30' = locked 30. */
const smart = () => COARSE && SET.fps !== '30' && SET.fps !== 'f60';
const LODMIN = 0.55; PERF.lod = 1; PERF.lodAt = -99; PERF.good = 0;
PERF.sm = { ph: 'run', at: 0, cool: 20, bad: 0 };
Game.fpsTarget = () => { const m = SET.fps; if (m === '30') return 30; if (m === 'f60') return 60; if (smart()) return PERF.sm.ph === 'lock' ? 30 : 60; if (m === '60') return 60; return PERF.autoLock ? 30 : 0; };
function p90() { const n = Math.min(PERF.hn, 120); if (n < 30) return PERF.avg; const a = Array.prototype.slice.call(PERF.hist, 0, n).sort((x, y) => x - y); return a[Math.floor(n * 0.9)]; }
PERF.p90 = p90;
const SCMIN = () => !COARSE ? 0.6 : clamp((PERF.hard ? 0.78 : 1.02) / (Game.dpr || 1), 0.5, 1); /* v37 never fewer than one drawn point for each point of the page: below that faces and cloth broke up into blocks (unless even 30 frames cannot be held: PERF.hard) */
function perfTick(rawMs, dt) {
  if (!(rawMs > 0 && rawMs < 250) || document.hidden) return;
  if (G.UI.overlayOn && G.UI.overlayOn()) { PERF.ovl = true; return; } if (PERF.ovl) { PERF.ovl = false; PERF.hn = 0; } // a menu is open (drawn at 15 fps on phones): those frame times are not a measurement
  PERF.avg += (rawMs - PERF.avg) * 0.05; PERF.hist[PERF.hn++ % 120] = rawMs; PERF.t += dt; if (PERF.t < 0.75) return; PERF.t = 0;
  const tg = Game.fpsTarget(), tgt = tg ? 1000 / tg : 16.7, p = p90(), old = PERF.scale, oldLod = PERF.lod;
  const sm = PERF.sm, run60 = !smart() || sm.ph !== 'probe';
  /* the slowest display frame interval of the last ~second: when not one frame came at 60 Hz the screen itself is giving 30 (iPhone 저전력 모드), not the game being slow */
  const capped = () => { if (PERF.hn < 45) return false; let mn = 1e9; for (let k = 1; k <= 45; k++) { const v = PERF.hist[(PERF.hn - k) % 120]; if (v < mn) mn = v; } return mn >= 28; }; // (the last 45 frames, ~1.5 s at 30)
  const setQ = q => { if (!q) return; PERF.scale = q.scale; PERF.lod = q.lod; };
  if (smart() && Game.mode === 'play') {
    if (sm.ph === 'lock') { if (tAll - sm.at > sm.cool) { sm.ph = 'probe'; sm.at = tAll; PERF.hn = 0; sm.q30 = { scale: PERF.scale, lod: PERF.lod }; if (sm.q60) setQ(sm.q60); } } // the try at 60 starts from the settings 60 last needed
    else if (sm.ph === 'probe') { if (tAll - sm.at > 3 && PERF.hn >= 60) { if (p <= 20) { sm.ph = 'run'; sm.at = tAll; sm.bad = 0; sm.cool = Math.max(20, sm.cool * 0.75); sm.q = { scale: PERF.scale, lod: PERF.lod }; } else { sm.ph = 'lock'; sm.at = tAll; sm.cool = Math.min(240, sm.cool * 2); setQ(sm.q30); } PERF.hn = 0; } }
    else if (sm.capT) { /* every frame came at 30 Hz: is it the screen (iPhone 저전력 모드) or a phone too busy for 60? The picture was made much cheaper for two seconds to see */
      if (tAll - sm.capT.at > 2 && PERF.hn >= 45) { if (capped()) { sm.ph = 'lock'; sm.at = tAll; sm.cool = 60; sm.bad = 0; PERF.hn = 0; sm.q60 = null; setQ(sm.capT.q); PERF.lowPow = (PERF.lowPow || 0) + 1; } // still 30: the screen — back to the full picture at 30 (try 60 again in a minute: 저전력 모드 may be off by then)
        else { PERF.dropAt = tAll; PERF.lodAt = tAll; } /* faster: the phone was busy — stay at 60 with the cheaper picture, which comes back step by step if there is room */ sm.capT = null; } }
    else { const spent = PERF.lod <= LODMIN + 1e-3 && PERF.scale <= SCMIN() + 1e-3; sm.bad = p > 24 && spent ? sm.bad + 1 : 0; if (!sm.q) sm.q = { scale: PERF.scale, lod: PERF.lod };
      if (capped()) { sm.capT = { at: tAll, q: { scale: Math.max(PERF.scale, sm.q.scale), lod: Math.max(PERF.lod, sm.q.lod) } }; PERF.scale = SCMIN(); PERF.lod = LODMIN; PERF.hn = 0; }
      else if (sm.bad >= 6) { sm.ph = 'lock'; sm.at = tAll; sm.bad = 0; PERF.hn = 0; sm.q60 = { scale: PERF.scale, lod: PERF.lod }; } }
  }
  // shadow update rate
  PERF.slow = p > tgt * 1.25 ? PERF.slow + 1 : 0; PERF.fast = p <= tgt * 1.1 ? PERF.fast + 1 : 0; PERF.good = p <= tgt * 1.1 ? PERF.good + 1 : 0;
  if (R.shadowLock) R.shadowRate = R.shadowLock; else if (PERF.slow >= 4) R.shadowRate = 2; else if (PERF.fast >= 4) R.shadowRate = COARSE ? 2 : 1; // v18.8: phones keep the shadow map at every 2nd frame (a fresh map is still forced when the hero moves > 2.5 m)
  if (R.mirEase) { if (PERF.slow === 4 || PERF.slow === 8) R.mirEase(1); else if (PERF.fast === 20) { R.mirEase(-1); PERF.fast = 5; } }
  // v18.6 draw distance: still slow after the shadows are halved and the picture is at 70% size or less → draw a little less far (never raised again until the quality is set)
  if (Game.mode === 'play' && PERF.slow >= 6 && R.shadowRate === 2 && PERF.scale <= Math.max(0.7, SCMIN() + 0.02) && (!COARSE || PERF.lod <= LODMIN + 1e-3) && R.farK > 0.5) { R.setFarK(R.farK - 0.1); PERF.slow = 0; }
  PERF.hardN = COARSE && Game.mode === 'play' && tg === 30 && p > tgt * 1.3 && PERF.lod <= LODMIN + 1e-3 && PERF.scale <= SCMIN() + 1e-3 ? (PERF.hardN || 0) + 1 : 0; if (PERF.hardN >= 5) PERF.hard = 1;
  // resolution (and on phones the distance detail first)
  if (tAll - PERF.ceilAt > 180) PERF.ceil = 1; // (a ceiling set by a failed rise is forgotten after three minutes)
  const fresh = PERF.hn >= 30 && !(sm && sm.capT); // v26 (right after a switch between 30 and 60 there are no fresh frame times yet: the old average would have cut the detail for nothing)
  if (!fresh) { }
  else if (p > tgt * 1.3) {
    if (COARSE && Game.mode === 'play' && PERF.lod > LODMIN + 1e-3 && PERF.scale > 0.75) { PERF.lod = Math.max(LODMIN, PERF.lod - 0.15); PERF.lodAt = tAll; } // v26 the cheap step first: nobody near is touched
    else if (PERF.scale > SCMIN() + 1e-3) { PERF.scale = Math.max(SCMIN(), PERF.scale - 0.1); if (tAll - PERF.raiseAt < 25) { PERF.ceil = PERF.scale; PERF.ceilAt = tAll; } PERF.dropAt = tAll; } // a drop soon after a rise: that size was too much, do not try it again for a while
    else if (COARSE && Game.mode === 'play' && PERF.lod > LODMIN + 1e-3) { PERF.lod = Math.max(LODMIN, PERF.lod - 0.15); PERF.lodAt = tAll; }
  }
  else if (run60 && p <= tgt * 1.1 && PERF.scale < PERF.ceil && tAll - PERF.dropAt > 30 && tAll - PERF.raiseAt > 12) { PERF.scale = Math.min(PERF.ceil, PERF.scale + 0.05); PERF.raiseAt = tAll; }
  else if (run60 && COARSE && PERF.lod < 1 && PERF.good >= 27 && PERF.scale >= PERF.ceil - 1e-3 && tAll - PERF.lodAt > 20 && tAll - PERF.dropAt > 20) { PERF.lod = Math.min(1, PERF.lod + 0.15); PERF.lodAt = tAll; PERF.good = 0; } // v26 ~20 s of good frames at full size: the distance detail comes back a step
  if (old !== PERF.scale) G.UI.resize();
  if (oldLod !== PERF.lod && R.grass && R.grass.n0) R.grass.n = Math.round(R.grass.n0 * (0.45 + 0.55 * (PERF.lod - LODMIN) / (1 - LODMIN))); // fewer blades (they are scattered at random, so the first n are an even thinning)
  // auto frame lock
  if (SET.fps !== '30' && SET.fps !== '60' && SET.fps !== 'f60' && !smart()) {
    if (!PERF.autoLock) { PERF.lockN = p > 22 && PERF.scale <= 0.8 ? PERF.lockN + 1 : 0;
      if (PERF.lockN >= 4 && Game.mode === 'play') { PERF.autoLock = true; PERF.lockAt = tAll; PERF.lockN = 0; PERF.hn = 0; if (PERF.trial) PERF.sticky = true; if (!PERF.told) { PERF.told = 1; G.UI.tipOnce('autoFrameRate','30프레임으로 맞췄어요 · 설정에서 바꿀 수 있어요'); } } }
    else if (!PERF.sticky && tAll - PERF.lockAt > 120) { PERF.autoLock = false; PERF.trial = 1; PERF.hn = 0; PERF.lockN = 0; } // try unlocked again
  }
}
Game.perfTick = perfTick;
/* v26 even steps: with a frame target (60 or 30) the display's own frame times wobble by a millisecond or so; feeding that wobble into every move made walking,
   the camera and the animals shimmer a little. A frame that lands within 2.2 ms of a whole number of target frames now advances the world by exactly that many,
   and the small difference is paid back a little at a time (never more than 0.3 ms a frame), so the game clock still keeps real time. */
const FP = { debt: 0 };
Game.frame = function (now) {
  if(Game.mode!=='play'&&G.Struggle?.current)G.Struggle.reset();
  const rawMs = now - lastNow; lastNow = now; let ms = rawMs; const per = (G.Main && G.Main.per) || 0;
  if (per > 0 && rawMs > 0 && rawMs < 250) { const n = Math.round(rawMs / per); if (n >= 1 && n <= 4 && Math.abs(rawMs - n * per) < 2.2) { FP.debt += rawMs - n * per; const c = clamp(FP.debt * 0.1, -0.3, 0.3); ms = n * per + c; FP.debt -= c; } else FP.debt = 0; }
  let dt = Math.max(0, Math.min(0.05, ms / 1000)); tAll += dt; // never backwards (clock jumps)
  if (Game.mode !== 'play' && Game.worldScale !== 1) { Game.worldScale = 1; if (G.Focus) G.Focus.slow = 1; } // never leave slow motion switched on outside play
  perfTick(rawMs, dt); // adaptive resolution / frame lock / shadow rate (below)
  if (Game.mode === 'play' && W) {
    const modal = G.UI.modal();
    // A story meal can wait for the player. Leave scripted time (the night sky
    // during sleep) and the simulation running, but don't roll over at dawn.
    if (!modal && !EP.steps?.[S.step]?.holdClock) { const hh = S.time % 24, slowK = (hh > 4.2 && hh < 7) || (hh > 17.6 && hh < 21) ? 0.6 : 1; /* v18.35 dawn and dusk pass more slowly */ S.time += dt / SEC_PER_HOUR * (EP.timeScale || 1) * slowK; if (S.time >= 30) { const held = Game.cineOn || (G.Cine && G.Cine.on) || (S.q && S.q.inPit) || S.step === 'c1_caravan' || (EP.calmSurv && EP.calmSurv(S)); /* v18.48 not while the story holds him (the pit, the caravan, a scene): he could not have gone to bed */ if (G.Rest) G.Rest.pending = held ? { q: 'story' } : { q: 'vigil' }; /* v18.58 a sleepless night: rest.js shrinks his maximum health, stamina and mind until he sleeps under a roof */ newDay(); if (!held && !G.Rest) { P.stam = Math.min(P.stam, 40); setTimeout(() => { if (!(Game.cineOn || (G.Cine && G.Cine.on))) G.UI.toast('밤을 꼬박 새웠어요… 기력이 떨어졌어요 · 침대나 캠프에서 자요'); }, 2400); } } } /* v18.35 you sleep in a bed or a tent, never where you stand */ /* v18.34 after the day card, not on top of it */
    const HF = G.HitFeel; if (HF) HF.frame(dt); /* js/hitfeel.js: the clock of a hit */
    if (G.Combat && G.Combat.hitStop > 0) { G.Combat.hitStop -= dt; if (!(HF && HF.pair())) dt *= 0.2; /* a blow on an animal holds only the two bodies (below and in js/combat.js); the world goes on */ }
    G.Struggle?.tick(dt);
    PM.b('player'); if (Game.cineOn && CAM.lag) freeLag(); if (!Game.cineOn) updatePlayer(dt * (Game.worldScale || 1) * (HF && HF.heroHeld() ? 0.02 : 1)); else { filmAct(dt); if(P.jumpLoad||P.jumpAir||P.jumpBuf)G.JumpMotion.cancel(P); P.vx = P.vz = 0; P.spd = 0; if (P.landT > 0) P.landT -= dt; if (!P.grounded && !P.swim && !P.climb) { P.grounded = true; P.vy = 0; } } /* v48 a scene that began as he landed kept his knees bent to its end */
    if (G.Vitals) G.Vitals.update(dt, S); PM.e('player');
    PM.b('sys'); if (G.Focus) G.Focus.update(dt);
    if (Game.critSlow > 0) { Game.critSlow -= dt; Game.worldScale = Math.min(Game.worldScale || 1, 0.35); } // v18.12 a short slow beat after a great hit (the 집중 clock stays real-time)
    if (HF) Game.worldScale = Math.min(Game.worldScale || 1, HF.ws()); /* the slow breath of the blow that ends a hunt: eased in and out */
    const wdt = dt * (Game.worldScale || 1); if (HF) HF.lag += dt - wdt; // v16.7 집중: the world slows down; v18.12: Joseph slows too (not the camera or the 정신력 clock), and wdt is read after Focus.update so it follows the same frame
    if (G.Phys) G.Phys.update(wdt); if (G.Loot) G.Loot.update(dt); if (G.Lock) G.Lock.update(dt); if (G.Bond) G.Bond.update(dt); if (G.Companion) G.Companion.update(wdt); if (G.Chem) G.Chem.update(wdt); if (G.Deeds) G.Deeds.update(dt); if (G.QCam) G.QCam.update(dt); if (G.Climate) G.Climate.update(wdt); if (G.Sling) G.Sling.update(wdt); if (G.Fireside) G.Fireside.update(dt); if (G.Sites) G.Sites.update(dt);
    if (G.Cine) G.Cine.update(dt); /* v47 before the camera and the people of this frame: at every cut they used to stand in the new shot for one frame while the camera was still in the old one */
    updateCamera(dt); dialogCam(dt); if (G.Seam) G.Seam.cam(dt, CAM); /* v33 js/seam.js */ PM.e('sys');
    const hour = S.time % 24, night = hour < 5.5 || hour > 20.2;
    PM.b('npc'); updateNPCs(wdt, tAll); separateNPCs(wdt); updateAnimals(wdt, tAll, night && !EP.noSleepAnim); PM.e('npc');
    PM.b('farm'); if (ENT.plotsDirty) rebuildFarm(); PM.e('farm');
    PM.b('logic'); ctx = G.UI.busy() || P.act ? null : resolveContext();
    if (holdRepeat > 0) { holdRepeat -= dt; if (holdRepeat <= 0 && INPUT.actHeld && ctx && ctx.repeat && !ctx.disabled) Game.useAction(ctx); }
    if (G.Combat) G.Combat.update(wdt, tAll); if (G.Life) { G.Life.update(dt, tAll); Q.firstFrame = false; if (G.Seam) G.Seam.after(CAM); }
    G.Scout?.tick(dt); if (G.Regard) G.Regard.tick(dt); /* v31 초점 */ if (G.Journey) G.Journey.tick(dt); /* v31 여행길 */ if (EP.update) EP.update(dt, S, Game, tAll);
    if (G.Audio && G.Audio.on) { Game.sndT = (Game.sndT || 0) - dt; if (Game.sndT <= 0) { Game.sndT = 0.25; const hr = S.time % 24;
      const mood = (Game.musicOverride) || (EP.music && EP.music(S, Game, hr)) || (hr < 5.2 || hr > 20.6 ? 'night' : 'haran'); G.Audio.setMood(mood);
      let fire = 99; for (const st of EP.stations || []) if (st.type === 'fire' && (!st.on || st.on(S, Game))) fire = Math.min(fire, Math.hypot(st.x - P.x, st.z - P.z));
      let pens = 99; for (const p of EP.pens || []) if (!(p.hidden && p.hidden(S)) && S.herds[p.id] && S.herds[p.id].list.length) pens = Math.min(pens, Math.hypot(p.x - P.x, p.z - P.z));
      G.Audio.ambient({ hour: hr, arid: EP.aridAt ? EP.aridAt(P.x, P.z) : 0.3, water: EP.waterDist ? EP.waterDist(P.x, P.z) : 99, fire, pens, high: clamp((P.y - 8) / 20, 0, 1), rain: G.Weather ? G.Weather.cur.rain : 0, wind: G.Weather ? G.Weather.cur.wind : 1, indoor: !!P.indoor, cave: inCave() }, 0.25); } }
    dayTickT += dt; if (dayTickT > 0.5) { dayTickT = 0; PM.b('checkStep'); checkStep(); PM.e('checkStep'); }
    if (G.Weather) G.Weather.update(dt, S);
    if (G.Surv) G.Surv.update(dt, S);
    if (G.Ride) G.Ride.update(dt, tAll); if (G.Build) G.Build.update(dt); if (G.NpcAI) G.NpcAI.update(dt, tAll);
    // A quest, dream trigger or end-of-day callback can start a shot
    // after the ordinary camera step. Resolve its first image before
    // presenting this frame, without ticking the simulation again.
    if(G.Cine?.prime?.()){updateCamera(0);G.Seam?.cam(0,CAM);}
    if (G.Veil) G.Veil.tick(dt); PM.e('logic'); PM.b('prep'); render(dt); PM.e('prep');
    PM.b('ui'); G.UI.frame(dt); if (G.Wilds) { G.Wilds.frame(); G.Wilds.thoughts && G.Wilds.thoughts(dt); } PM.e('ui');
  } else if (Game.mode === 'title' && W) {
    if (G.Audio && G.Audio.on) G.Audio.setMood(EP.titleMusic || 'title');
    const tc = EP.titleCam || { x: P.x, z: P.z, r: 30, h: 12 }; const a = tc.a0 !== undefined ? tc.a0 + Math.sin(tAll * 0.07) * (tc.arc || 0.5) : tAll * 0.05; /* v18.73 a0/arc: sway in front of someone instead of circling */
    CAM.tx = tc.x; CAM.tz = tc.z; CAM.ty = W.heightAt(tc.x, tc.z) + (tc.ty || 2); CAM.x = tc.x + Math.sin(a) * tc.r; CAM.z = tc.z + Math.cos(a) * tc.r; CAM.y = Math.max(W.heightAt(CAM.x, CAM.z) + (tc.minH !== undefined ? tc.minH : 3), CAM.ty + tc.h); CAM.fov = 0.95; CAM.lx = CAM.tx; CAM.ly = CAM.ty; CAM.lz = CAM.tz; if (tc.ly !== undefined) { CAM.lx = CAM.tx + (CAM.x - CAM.tx) * (tc.lk || 0); CAM.lz = CAM.tz + (CAM.z - CAM.tz) * tc.lk; CAM.ly = W.heightAt(CAM.lx, CAM.lz) + (tc.ly || 0); } if (tc.fn) Object.assign(CAM, tc.fn(tAll, W, P)); /* v29 a composed picture (js/ep_joseph.js titleVista) */ /* v18.73 lk/ly: look at the ground in front of someone, so they stand in the top of the picture above the title */
    updateNPCs(dt, tAll); updateAnimals(dt, tAll, false); if (ENT.plotsDirty) rebuildFarm(); render(dt);
  }
};

// =================================================================== RENDER ASSEMBLY
const IDM = m4(), TMPM = m4();
const scene = { cam: [0, 0, 0], sight: [0, 0, 0, 0], target: [0, 0, 0], fov: 1, env: null, time: 0, focus: [0, 0, 0], shadowOn: true, terrain: [], statics: [], insts: [], dyn: [], skinned: [], grass: { on: true, center: [0, 0], map: null }, water: null, flats: [], pts: { n: 0 } };
Game.scene = scene; /* v18.23 byblos.js swaps the ground, buildings and sea while you are overseas */
let markerMesh = null, ringMesh = null, tileMesh = null;
function flatMeshes() {
  if (markerMesh) return; const g = new GB(1); const segs = 16, h = 60, r = 0.55;
  for (let i = 0; i < segs; i++) { const a = i / segs * PI * 2, b = (i + 1) / segs * PI * 2; const p = (ang, y) => [Math.cos(ang) * r, y, Math.sin(ang) * r]; const A = p(a, 0), B = p(b, 0), C = p(b, h), D = p(a, h); const push = (q, al) => g.d.push(q[0], q[1], q[2], 0, 1, 0, 1, 0.85, 0.45, al, 0); push(A, 0.5); push(B, 0.5); push(C, 0); push(A, 0.5); push(C, 0); push(D, 0); }
  markerMesh = R.mesh(g);
  const r2 = new GB(2); for (let i = 0; i < 32; i++) { const a = i / 32 * PI * 2, b = (i + 1) / 32 * PI * 2; const P1 = [Math.cos(a) * 1.0, 0, Math.sin(a) * 1.0], P2 = [Math.cos(b) * 1.0, 0, Math.sin(b) * 1.0], P3 = [Math.cos(b) * 1.25, 0, Math.sin(b) * 1.25], P4 = [Math.cos(a) * 1.25, 0, Math.sin(a) * 1.25]; for (const q of [P1, P2, P3, P1, P3, P4]) r2.d.push(q[0], q[1], q[2], 0, 1, 0, 1, 0.9, 0.55, 0.8, 0); }
  ringMesh = R.mesh(r2);
  const t2 = new GB(3); const hw = 0.78, w = 0.07; for (const [x0, z0, x1, z1] of [[-hw, -hw, hw, -hw + w], [-hw, hw - w, hw, hw], [-hw, -hw, -hw + w, hw], [hw - w, -hw, hw, hw]]) for (const q of [[x0, 0, z0], [x1, 0, z0], [x1, 0, z1], [x0, 0, z0], [x1, 0, z1], [x0, 0, z1]]) t2.d.push(q[0], q[1], q[2], 0, 1, 0, 1, 1, 1, 0.85, 0);
  tileMesh = R.mesh(t2);
}
const markerM = m4(), ringM = m4(), tileM = m4();
// Keep the view down the shoulder clear when another person or mount
// crosses *between* the camera and the player. This changes visibility only.
// Shadows, collisions, navigation, story cameras and dialogue stay untouched.
function clearSight(lines,dt) {
  const vx=P.x-CAM.x,vz=P.z-CAM.z,L=Math.hypot(vx,vz);
  const on=Game.mode==='play' && !Game.cineOn && !Game.cineCam && (Game.dlgW||0)<.02 && L>.65 && L<9;
  // Things without bones (plants, boards, hanging jars) open in the shader: core.js uSight.
  const q=scene.sight, open=on && !inCave() && !P.ride && !P.board && !(S.q && S.q.riding) && !P.hidden && !Game.camBlend;
  q[3]=open?lerp(q[3],1,1-Math.exp(-dt*9)):0; q[0]=P.x; q[1]=P.y; q[2]=P.z;
  const dx=vx/(L||1),dz=vz/(L||1);
  for(const k of lines) {
    const b=k.bs;
    if(!on || !b || b[3]<1.01 || k.bones===P.rig.bones || k.gone || k.wild /* a hunted or charging beast must never vanish: js/combat.js */){k.sight=0;continue;}
    const x=b[0]-CAM.x,z=b[2]-CAM.z,along=x*dx+z*dz;
    const side=Math.abs(x*dz-z*dx), ahead=L-along;
    const y=CAM.y+(P.y+1.09-CAM.y)*(along/L);
    let f=0;
    if(along>-.3 && ahead>.34 && side<.938 && Math.abs(b[1]-y)<1.61){
      f=(1-smooth(.36,.938,side))*smooth(.34,.814,ahead);
    }
    const old=k.sight||0;
    k.sight=lerp(old,f,1-Math.exp(-dt*(f>old?30:16)));
    if(k.sight<.014)k.sight=0;
  }
}
function render(dt) {
  flatMeshes(); meshBudget = 1; MW.frame++;
  if (P.pend) { if (meshCache[P.pend]) { P.mesh = meshCache[P.pend]; P.pend = null; } else if (!MW.ok || performance.now() - P.pendT > 3000) { P.pend = null; P.mesh = lookMesh(P.look); } } // the worker never answered: build it here
  const hour = S.time % 24, mood = EP.mood && EP.mood(S, Game); const env = envAt(hour, mood);
  if (G.Weather && !mood) G.Weather.apply(env, S);
  if (!mood && EP.grade) EP.grade(env, S, Game);
  scene.rain = G.Weather && !mood && !EP.noRain && !(G.Rain2 && G.Rain2.under()) ? G.Weather.cur.rain : 0; scene.rainWind = [G.Weather ? G.Weather.cur.wind * 0.9 : 1, 0.35];
  scene.env = env; scene.time = tAll; scene.fov = CAM.fov;
  scene.cam[0] = CAM.x; scene.cam[1] = CAM.y; scene.cam[2] = CAM.z; scene.target[0] = CAM.lx === undefined ? CAM.tx : CAM.lx; scene.target[1] = CAM.ly === undefined ? CAM.ty : CAM.ly; scene.target[2] = CAM.lz === undefined ? CAM.tz : CAM.lz;
  scene.focus[0] = P.x + Math.sin(CAM.yaw + PI) * 8; scene.focus[1] = P.y; scene.focus[2] = P.z + Math.cos(CAM.yaw + PI) * 8;
  scene.air=R.skyOn&&EP.id==='joseph'&&!inCave()&&!G.DW?.on()&&
    Math.max(Math.abs(CAM.x),Math.abs(CAM.z))<267 ?
    1-smooth(.0045,.0108,env.fogDen) : 0;
  scene.shadowOn = (SET.quality !== 'low' || !!R.shadowSize) && (env.night < 0.9 || !!(G.GFX && G.GFX.on && G.GFX.moonSh && SET.quality !== 'low')); // v64 the moon casts faint soft shadows all night (they used to switch off once it was fully dark) scene.shadowExt = R.shadowOne ? 22 : COARSE ? 28 : 34; // v18.9 phones: a smaller shadow square (fewer casters, sharper texels)
  scene.terrain = W.terrain; scene.statics = W.statics; scene.water = W.water; scene.pools = W.pools; if (G.Pool) scene.still = G.Pool.begin(W, scene.cam, dt); if (G.Rain2) G.Rain2.frame(scene, dt); if (G.Fire) G.Fire.frame(scene, dt);
  scene.insts.length = 0; if (W.flora) for (const batch of W.flora) scene.insts.push(batch);
  for (const k in ENT.nodeSets) scene.insts.push(ENT.nodeSets[k]); for (const k in ENT.cropSets) scene.insts.push(ENT.cropSets[k]);
  scene.dyn.length = 0; for (const d of ENT.dyn) scene.dyn.push(d); if (ENT.soilMesh) { const sd = ENT.soilDyn || (ENT.soilDyn = { m: IDM, shadow: false }); sd.mesh = ENT.soilMesh; scene.dyn.push(sd); }
  if (EP.dyn) EP.dyn(scene.dyn, S, Game, tAll);
  if (G.Build) G.Build.dyn(scene.dyn, S, tAll);
  if (G.Chem && G.Chem.dyn) G.Chem.dyn(scene.dyn);
  scene.skinned.length = 0;
  // player
  const pst = P.pst || (P.pst = {});
  const voiceOver = G.Cine?.on && G.Cine.shots?.[G.Cine.i]?.voiceOver;
  const spk = !voiceOver && G.UI.speaker && G.UI.speaker();
  { /* v18.58 Joseph looks down at a child he is talking with */ let want = 0; const dn = Game.dlgNpc; if (dn && dn.talking && dn.vis && !dn.d.animal && G.UI.inDialog && G.UI.inDialog() && !P.sit && !P.kneel) { const sc = dn.scale || (dn.d && dn.d.scale) || 1, low = dn.sit || (dn.d && dn.d.sit) ? 0.55 : 0, hh = 1.55 * sc - low, d = Math.max(0.8, Math.hypot(dn.x - P.x, dn.z - P.z)); if (hh < 1.3) want = clamp(Math.atan2(1.55 - hh, d) * 0.85, 0, 0.6); } pst.lookDn = (pst.lookDn || 0) + (want - (pst.lookDn || 0)) * Math.min(1, dt * 5); if (pst.lookDn < 0.005) pst.lookDn = 0; }
  const poseSpeed = Game.cineOn ? P.spd : P.atk && P.atk.step ? 0 : (P.travelSpeed ?? P.spd); /* (the step of a blow is the pose's own) */
  const strideDt=dt*(Game.cineOn?1:(Game.worldScale||1));
  pst.strideLength=G.strideLength(poseSpeed,P.rig.cut?0:pst.strideLength,strideDt);
  P.phase+=G.stepRate(poseSpeed,pst.strideLength)*strideDt;
  handsTick(dt); /* v59 */
  Object.assign(pst, { talk: !!spk && (spk === EP.hero || spk === '이스라엘'), face: P.face, speed: poseSpeed, phase: P.phase, air: !P.grounded && !P.swim, act: P.act, actT: P.act ? (P.actT % P.actDur) / P.actDur : 0, idle: 1, limp: P.limp, carry: P.carry ? (P.carry === 'sack' ? 'shoulder' : P.carryArms ? 'arms' : 'head') : G.Phys && G.Phys.held ? (G.Phys.heavy(G.Phys.held) ? 'arms' : 'one') : null, staff: (hand() === 'staff' || hand() === 'hoe' || (P.atk && P.atk.k === 'staff')) && !P.act && !P.ride && !P.carry && !P.sit && !P.kneel && !P.sleeping && (!Game.cineOn || !!(G.Cine && G.Cine.on && G.Cine.home)), long: P.look.long, kneel: P.kneel, sleep: P.sleeping, sit: P.sit, ride: !!P.ride, rideSp: P.spd, ridePh: P.ride ? P.ride.ph || 0 : 0, shiver: G.Surv ? G.Surv.shiver : 0 });
  { pst.vy = P.vy; pst.hero = true; pst.sprint = P.sprint && P.spd > 5.8; // v16.7 야숨: the hero glances at what he could use / who he could talk to
    let lk = 0; const c = ctx; P.gazeC = c && c.x !== undefined && !G.UI.busy() ? c : null; if (c && c.x !== undefined && !P.act && !P.ride && !Game.cineOn && !G.UI.busy()) { const d = Math.hypot(c.x - P.x, c.z - P.z); if (d > 0.4 && d < 7) lk = clamp(angDiff(P.face, Math.atan2(c.x - P.x, c.z - P.z)), -1.05, 1.05); }
    P.lookS = lerp(P.lookS || 0, lk, 1 - Math.exp(-dt * 6.3)); /* v26 the same ease at any frame rate (was 0.1 per frame) */ if (Math.abs(P.lookS) > 0.02) pst.look = P.lookS; else delete pst.look; }
  pst.gnd = P.grounded && !P.swim && !(EP.floor && EP.floor(P.x, P.z, S) !== null) ? G.Motion.groundFn(P) : null; pst.listen = !pst.talk && !!spk; pst.swim = P.swim; { const wO = EP.waterAt ? EP.waterAt(P.x, P.z, S) : null, wl0 = wO ? wO.level : W.water ? W.water.level : -99; pst.swimLift = P.swim ? Math.max(0, P.y - (wl0 - 1.25)) : 0; } /* v18.34 the same float height in shallower deep water */
  if (!pst.act && P.emote) { pst.act = P.emote.k; pst.actT = P.emote.dur ? Math.min(1, P.emote.t / P.emote.dur) : (P.emote.t % 2) / 2; }
  if (P.atkPose) { pst.act = P.atkPose; pst.actT = 0.5; } else if (P.atk) { pst.act = P.atk.anim; pst.actT = G.Swift ? G.Swift.p(P.atk) : P.atk.t / P.atk.dur; /* v54 js/swift.js */ } else if (P.dodgeT > 0) { pst.act = 'dodge'; pst.actT = 1 - P.dodgeT / (P.dodgeDur || 0.45); } else if (P.staffGuard) { pst.act = 'swingStaffGuard'; pst.actT = P.staffGuard.recoil; }
  if (P.ride && G.Saddle && G.Sling && G.Sling.on) { const o = G.Sling.on; pst.act = o.bow ? 'shoot' : 'sling'; pst.actT = o.bow ? Math.min(0.49, o.t * 0.7) : 0; } /* v55 js/saddle.js */
  pst.hurt = P.tintT > 0; pst.ready = !!(G.Combat && G.Combat.ready && G.Combat.ready());
  { const run = !P.atk && !P.staffGuard && P.grounded ? clamp((P.spd - 4.4) / 1.4, 0, 1) : 0; P.stfRun = lerp(P.stfRun || 0, run, 1 - Math.exp(-dt * 7)); pst.trail = P.stfRun; } /* v32 at a run the staff is carried level at his side */
  if (pst.staff && pst.act && !pst.act.startsWith('swingStaff') && !(G.Acts && G.Acts.walkable(pst.act))) pst.staff = false; // kneeling, praying, bowing… the staff is set aside
  pst.crouch = !!P.crouch && !P.ride && !P.swim; if (G.Phys && G.Phys.held && !pst.carry) pst.carry = 'head'; /* a lifted jar is held up on the head with both hands */ pst.landT = P.landT > 0 ? P.landT : 0;
  { const em = G.Cine && G.Cine.emoOf ? G.Cine.emoOf(EP.hero) : null; // v16.8 acting: the line's feeling, or out of breath / cold in play
    const mo = !em && G.Mood ? G.Mood.hero(dt) : null; // v17.7 P4: fear / weary from the game itself (js/mood.js)
    pst.emo = em ? em[0] : mo ? mo[0] : !Game.cineOn && (P.exhausted || (P.stam !== undefined && P.stam < 12)) && P.spd < 0.5 && !P.act && !P.swim && !P.climb && !P.ride ? 'tired' : !Game.cineOn && pst.shiver > 0.35 && P.spd < 0.5 && !P.act ? 'cold' : null; pst.emoK = em ? em[1] : mo ? mo[1] : 1; if (!em && P.fright > 0) { pst.emo = 'startle'; pst.emoK = Math.min(1, P.fright * 1.6); } }
  if (G.Actor && G.Actor.pose) { G.Actor.tick(); if (pst.talk || Game.cineOn) G.Actor.pose(EP.hero, pst, dt); else if (pst.hd) G.Actor.off(pst); }
  pst.torch = hand() === 'torch' && !!G.Chem && G.Chem.torchT > 0 && !P.carry && !(G.Phys && G.Phys.held) && !P.ride && !P.swim && !P.climb && !P.sleeping; /* v18.34 held up while it burns */
  if (EP.pose) EP.pose(pst, S, Game); if (G.Actor && G.Actor.face && Game.cineOn) G.Actor.face(EP.hero, pst);
  if (pst.act==='tapDoor' || pst.act==='latch' || pst.act==='pet' || pst.act==='rackHay') {pst.staff=pst.ready=pst.torch=false;}
  if (P.downed) { pst.act = 'fallen'; pst.actT = 1; pst.speed = 0; } else if (P.knock && G.Maul) G.Maul.pose(pst); else if ((P.stag || P.roll) && G.Impact) G.Impact.pose(pst); /* v52 */
  if (Game.cineOn && pst.staff && G.UI.film && (pst.talk || G.Cine.speaker === EP.hero || (P.cpose && P.cpose.k !== 'reach') || /^(cry|sad|weary|pray|tender)$/.test(pst.emo || ''))) pst.staff = false; /* v32 nothing in front of a speaking face */
  pst.ladder=P.climb?.ladder&&!P.climb.rope ? P.climb : null;
  if (P.climb) { pst.act = 'climb'; pst.actT = ((P.climbPh || 0) / (PI * 2)) % 1; pst.speed = 0; pst.air = false; pst.gnd = null; pst.staff = false; }
  const hold = !!(G.Seam && G.Seam.holding); if (!Game.cineOn && !hold) P.filmBare = false; else if (!Game.cineOn && P.filmBare) pst.staff = P.filmStaff; /* v47 his staff or tool used to jump back into his hand on the last picture of a scene */
  // held prop
  // only one thing in the hand: the action's own tool > a drawn weapon > the tool the player chose to hold
  const homing = Game.cineOn && !!(G.Cine && G.Cine.on && G.Cine.home); /* the shot that ends in the picture of play already shows what he carries (js/life.js shot.home) */
  const freeHand = !P.board && !P.carry && !(G.Trap && G.Trap.held) && !P.ride && !P.sleeping && (!Game.cineOn || homing) && !(hold && P.filmBare) && !(P.emote && (P.emote.k === 'handOver' || P.emote.k === 'eat' || P.emote.k === 'drink' || P.emote.k === 'sit_eat' || P.emote.k === 'sit_drink' || P.emote.k === 'sitg')) && !(pst.act && pst.act !== P.act && !(G.Acts && G.Acts.walkable(pst.act)));
  const busyP = (P.act&&!P.actionTurn&&P.actProp) || P.holdProp || (G.Combat && !((P.ride && G.Reins && !(G.Saddle && G.Saddle.on())) || (G.Trap && G.Trap.held)) /* v45 both hands are on the reins */ && !(hold && P.filmBare) && !(Game.cineOn && !homing && G.UI.film && !pst.staff) /* v32 no weapon in the hand of a man in a scene */ && G.Combat.heldProp()), hk = !busyP && freeHand ? hand() : null;
  const hp = P.knock?.brace&&G.Struggle?.current?.staff ? 'staff' : Game.mode !== 'play' || P.knock?.brace || pst.act==='tapDoor' || pst.act==='latch' || pst.act==='pet' || pst.act==='rackHay' ? null : busyP || (hk && !(hk === 'staff' && !pst.staff) && !(hk === 'hoe' && pst.act && !(G.Acts && G.Acts.walkable(pst.act))) ? (hk === 'weapon' ? G.Combat.wProp() : TOOL_PROP[hk]) || null : null);
  if (Game.cineOn) { P.filmBare = !hp; P.filmStaff = pst.staff; }
  const gk = !G.Grasp || Game.mode !== 'play' ? null : hp === 'jar' ? 'jarHang' : hp && G.Grasp.K[hp] ? hp : P.carry && !P.carryArms ? G.Grasp.CARRY[P.carry] || null : null; /* v46 js/grasp.js: how the hand takes hold of it */
  pst.tool = P.knock?.brace?null:gk; if (gk && G.Grasp.CARRY[gk]) pst.carry = null; if (gk === 'hoe') pst.staff = false;
  heroAsset();
  if (G.Gaze) { G.Gaze.tick(dt); G.Gaze.hero(pst, dt, tAll); }
  pst.frameDt=dt; if (P._rest || pst.seatH !== undefined) seatPose(P, pst, P.scale);
  const drawnFace=G.Continuity?G.Continuity.begin(P,pst,dt):P.face;
  pst.petting=pst.act==='pet'&&P.petTarget?.pen?P.petTarget:null;
  pst.flight=G.JumpMotion?.frame(P,pst,strideDt);
  animHuman(P.rig, pst, tAll);
  if(Game.mode==='title'&&Game.titleHero)G.Title.vizier(P.rig,tAll);
  if(pst.petting)G.Flock.touch(P,drawnFace,dt);
  if(P.caveContainer && P.act)G.Rockwork.hands(P,drawnFace,gk);
  G.Continuity?.end(P,pst,dt);
  if (P.swim) { P.rig.off[1] -= 0.0; }
  if (P.ride && G.Ride) G.Ride.riderMatrix(TMPM); else { /* v29 squash and stretch: a spring on the hero's height (−7 % as he lands, +5 % as he leaves the ground), the width answers it */
    const h = Math.min(dt, 0.04) / 2; for (let i = 0; i < 2; i++) { P.sqV = (P.sqV || 0) + (-420 * (P.sq || 0) - 24 * (P.sqV || 0)) * h; P.sq = clamp((P.sq || 0) + P.sqV * h, -0.1, 0.08); }
    // A bent leg takes the weight during a jump. Keep the head and body in proportion.
    const strain = P.sq * (pst.flight ? 1 - .92*pst.flight.weight : 1);
    const sy = 1 + strain, sx = 1 - strain * 0.55; m4trs(TMPM, P.x, P.y + (EP.rootY ? EP.rootY(S, Game) : 0), P.z, drawnFace, 0, 0, sx, sy, sx); } P.rig.update(TMPM);
  if (Game.mode==='play') G.Continuity?.clearance(P.rig,pst,dt);
  if (pst.flight) G.JumpMotion.contact(P,pst);
  if (Game.mode === 'play') footfall(pst);
  scene.footL = scene.footR = null;
  if ((Game.mode === 'play' || Game.titleHero) && !P.swim && !P.ride) {
    scene.footL = P.rig.world[HBI.footL];
    scene.footR = P.rig.world[HBI.footR];
  }
  if (lead) {
    Object.assign(lead,{rig:P.rig,st:pst,x:P.x,y:P.y,z:P.z,face:drawnFace,emote:P.emote,
      act:pst.act,talking:!!pst.talk,tint:P.tint});
    G.Folk.dress(lead,lead.sk,1,scene.skinned);
  } else if ((Game.mode === 'play' && (!EP.eyeCamera || Game.cineOn)) || (Game.mode === 'title' && Game.titleHero)) {
    const a = P.ha;
    const sk = P.sk || (P.sk = { bones: P.rig.bones, outline: true, bs: [0, 0, 0, 1.8] });
    sk.mesh = a ? a.playerMesh || a.mesh : P.mesh;
    sk.tex = a?.name === 'joseph' && P.assetClothes ? (P.assetTex || (P.assetTex = G.HeroAsset.josephClothes(a, P.assetClothes))) : a?.tex || null;
    sk.fx = a && G.Folk && G.Folk.heroFace ? G.Folk.heroFace(P.rig) : null; sk.faceWarp = sk.fx ? HFW : null; /* v54 */
    sk.meshS = a && G.Folk && G.Folk.ready && a === G.Folk.hi ? G.Folk.lo2.mesh : null;
    if (a && a === G.HeroAsset.get('joseph')) { sk.curl = P.curl = G.HeroAsset.curl(P.curl, P.emote ? P.emote.k : P.act, P.spd, (!!hp && !(gk && /^(jar|sheaf|basket)$/.test(gk))) || !!P.carry && !(gk && /^(jar|sheaf|basket)$/.test(gk)) || !!pst.staff, pst.talk, dt); sk.handK = a.playerMesh ? 0.82 : 1; } else sk.curl = 0;
    sk.sway = P.sway = a && G.HeroAsset ? G.HeroAsset.sway(P.sway, P.x, P.y, P.z, drawnFace, dt) : null;
    sk.bs[0] = P.x; sk.bs[1] = P.y + 1; sk.bs[2] = P.z; sk.tint = P.tint || null;
    scene.skinned.push(sk);
    if(Game.mode==='title'&&Game.titleHero)G.Title.regalia(scene.dyn,P);
  }
  if(pst.petting&&P.emote.groom)G.Flock.comb(scene.dyn,P);
  let hq = null; if (hp) scene.dyn.push(P.propD || (P.propD = { outline: true, m: P.propM = m4() })), P.propD.mesh = propMesh(hp), P.propD.m.set(P.rig.world[hp === 'bow' ? HBI.handL : HBI.handR]);
  if (hp === 'staff') {
    const attack = P.atk?.k === 'staff' ? P.atk : null;
    placeStaff(P.propD.m, P.rig.world[HBI.handR], attack);
    if (G.Slash) G.Slash.staff(attack, P.propD.m);
  }
  else if (hp && G.Grasp && gk && (hq = G.Grasp.place(P.propD.m, HOLDER(P.rig, P.ride && G.Saddle ? G.Saddle.face() : drawnFace, P.y, 1, gk, pst)))) { P.propD.mesh = G.Grasp.mesh(hq); if (G.Clear && !P.atk && !(pst.act && /^(shoot|sling|fish|cast)/.test(pst.act))) G.Clear.push(P.rig, 1, hq, P.propD.m, 'R'); }
  else if (hp && !busyP) { // carried, not in use: each tool sits in the fist the way it is really carried
    const hm = P.rig.world[HBI.handR], gy = W.heightAt(hm[12], hm[14]), A = Math.min(1, (P.spd || 0) / 2.2), sw = Math.sin(P.phase * 0.5) * A;
    const bx = -Math.sin(P.face) * 0.02, bz = -Math.cos(P.face) * 0.02; // into the fist, not in front of it
    if (hk === 'hoe') m4trs(P.propD.m, hm[12] + bx, gy + 0.56, hm[14] + bz, P.face, 0.04 + sw * 0.14, 0.05); // leaned on like a staff, blade up
    else if (hk === 'jar' || hk === 'bigjar') m4trs(P.propD.m, hm[12], hm[13] - 0.4, hm[14], P.face, sw * 0.08); // hanging from the fist by its neck
    else if (hk === 'fishrod') m4trs(P.propD.m, hm[12] + bx, hm[13] + 0.02, hm[14] + bz, P.face, PI + 0.28 + sw * 0.06); /* v18.34 carried up and leaning forward, the tip bowing ahead */
    else if (hk === 'torch') m4trs(P.propD.m, hm[12] + bx, hm[13] - 0.04, hm[14] + bz, P.face, -(pst.torch ? 0.14 : 0.2) + sw * 0.05); /* v18.34 upright in the fist, the head up (it hung upside down) */
    else if (hk === 'sickle') m4trs(P.propD.m, hm[12] + bx, hm[13] - 0.01, hm[14] + bz, P.face, 1.25 + sw * 0.1); /* v18.39 grip in the fist, the curved blade forward, the way it is carried */
    else m4trs(P.propD.m, hm[12], hm[13] + 0.02, hm[14], P.face, PI - 0.12 + sw * 0.1); // sickle, axe, hammer: held by the handle, head down
  }
  if (hp === 'staff' && G.Grasp) P.propD.mesh = G.Grasp.mesh('staff');
  /* v61 the tool he puts away by himself goes over his shoulder to his back in a third of a second (it used to vanish in his fist) */
  frameN++; if (hp && S.hand && !(P.act && P.actProp) && !P.holdProp && P.propD && Game.mode === 'play' && !Game.cineOn) { const h = heldLast || (heldLast = { m: m4() }); h.mesh = P.propD.mesh; h.m.set(P.propD.m); h.f = frameN; }
  if (stowing) { try { const st = stowing, k = (st.t += dt) / 0.34, b = P.rig.world[HBI.chest !== undefined ? HBI.chest : HBI.spine];
      if (hp || k >= 1 || !b || Game.mode !== 'play') stowing = null;
      else { const e = k * k * (3 - 2 * k), sc = 1 - 0.8 * e * e, m = st.d || (st.d = m4()), bx = b[12] - Math.sin(drawnFace) * 0.16, by = b[13] - 0.25, bz = b[14] - Math.cos(drawnFace) * 0.16; m.set(st.m);
        for (let i = 0; i < 12; i++) if ((i & 3) !== 3) m[i] *= sc; m[12] = st.m[12] + (bx - st.m[12]) * e; m[13] = st.m[13] + (by - st.m[13]) * e + Math.sin(e * PI) * 0.12; m[14] = st.m[14] + (bz - st.m[14]) * e; scene.dyn.push({ mesh: st.mesh, m, outline: true }); } } catch (e) { stowing = null; } }
  { const m = hp === 'torch' && P.propD ? P.propD.m : null; P.torchTip = m && gk ? [m[4] * 0.52 + m[12], m[5] * 0.52 + m[13], m[6] * 0.52 + m[14]] : m ? [m[4] * 0.62 + m[8] * 0.03 + m[12], m[5] * 0.62 + m[9] * 0.03 + m[13], m[6] * 0.62 + m[10] * 0.03 + m[14]] : null; } /* v18.34 where the flame sits */
  if (G.Hearth && Game.mode === 'play') G.Hearth.dyn(scene.dyn);
  if (G.Phys) G.Phys.dyn(scene.dyn); if (G.Loot) G.Loot.dyn(scene.dyn); if (G.Deed) G.Deed.dyn(scene.dyn); if (G.Climate) G.Climate.dyn(scene.dyn);
  if (gk && !hp) { const m = P.carryM || (P.carryM = m4()); G.Grasp.place(m, HOLDER(P.rig, P.face, P.y, 1, gk, pst)); scene.dyn.push({ mesh: G.Grasp.mesh(gk), m, outline: true }); }
  else if (P.carry && Game.mode === 'play') scene.dyn.push({ mesh: propMesh(P.carry), m: P.carry === 'sack' ? G.Sack && G.Sack.place ? G.Sack.place(P.carryM || (P.carryM = m4()), P) /* v59 js/sackload.js: across both shoulders, or on its way there in his two hands */ : m4mul(P.carryM || (P.carryM = m4()), P.rig.world[HBI.chest], m4trs(TMP2, -0.2, 0.4, 0.03, PI / 2, 0, -0.16, 0.92, 0.92, 0.92)) /* v46 on the shoulder: the face and both hands are seen */ : P.carryArms ? P.carry === 'fish' ? P.rig.world[HBI.handR] : (() => { const a = P.rig.world[HBI.handL], b = P.rig.world[HBI.handR], sf = Math.sin(P.face), cf = Math.cos(P.face); return m4trs(P.carryM || (P.carryM = m4()), (a[12] + b[12]) / 2 + sf * 0.03, (a[13] + b[13]) / 2 - 0.24, (a[14] + b[14]) / 2 + cf * 0.03, P.face, P.act === 'pourOut' && P.carryTilt || 0); })() /* v49 held against the belly between both arms (it hung beside him from one wrist) */ : m4mul(P.carryM || (P.carryM = m4()), P.rig.world[HBI.head], m4trs(TMP2, 0, 0.36, 0)), outline: true });
  /* v18.33 phones: people are drawn out to 62 m (not 85), the ink outline only within 24 m, and in a big crowd the ones past 40 m are left out */
  let crowd = 0; if (COARSE) for (const id in ENT.npcs) { const n = ENT.npcs[id]; if (n.vis && n.near && Math.hypot(n.x - CAM.x, n.z - CAM.z) < 62) crowd++; }
  const LK = COARSE && Game.mode === 'play' && !Game.cineOn ? PERF.lod : 1; /* v26 distance detail (perfTick): < 1 when the phone falls behind 60 */
  const ND = COARSE ? (crowd > 55 ? 40 : 62) * Math.max(0.7, LK) : 85, OD = COARSE ? 24 * LK : 40, SHD = COARSE ? 22 * LK : 34;
  /* v33 a shepherd's staff stands on the ground beside him, whatever the wrist does (it used to stick out of the fist at any angle) */
  const toolOf = n => { const k = n.d.prop; if (!G.Grasp || !k || k === 'staff') return n.d.prop; const g = k === 'jar' ? 'jarHang' : k; if (!G.Grasp.K[g]) return k; const o = HOLDER(n.rig, n.face, n.y, n.scale || 1, g, n.st), m = n._toolM || (n._toolM = m4()); return G.Grasp.place(m, o) || g; };
  const pushTool = (n, ol) => { if (n._cr && n._cr.k && n.st.act === 'cr_' + n._cr.k) return; /* v62 both hands are at the trade: the fishing rod or staff is not in them (it lay across the well) */ const g = toolOf(n), mine = g !== n.d.prop || (G.Grasp && G.Grasp.K[g] && g !== 'staff'); let m = mine ? n._toolM : poleM(n); if (G.Clear && (mine || g === 'staff')) m = G.Clear.tool(n, g, m); /* v54 js/clear.js */ scene.dyn.push({ mesh: mine ? G.Grasp.mesh(g) : g === 'staff' && G.Grasp ? G.Grasp.mesh('staff') : propMesh(g), m, outline: ol }); };
  const poleM = n => { const h = n.rig.world[HBI.handR]; if (n.d.prop !== 'staff' || !n.st.pole) return h; const s = n.scale || 1, sw = Math.sin(n.st.phase || 0) * Math.min(1, (n.st.speed || 0) / 1.6) * 0.16, f = n.face, m = n._poleM || (n._poleM = m4()); return m4trs(m, h[12] + Math.sin(f) * 0.05, n.y + 0.96 * s, h[14] + Math.cos(f) * 0.05, f, sw, 0, s, s, s); };
  let bs = null; if (Game.cineOn && G.UI.film && G.Cine.speaker) { const sn = G.Cine.speaker; let t = sn === EP.hero ? P : null; if (!t) for (const id in ENT.npcs) if (ENT.npcs[id].vis && ENT.npcs[id].name === sn) { t = ENT.npcs[id]; break; } if (t) { const x = t.x - CAM.x, z = t.z - CAM.z, l = Math.hypot(x, z); if (l > 0.5 && l < 3.6) bs = { t, x: x / l, z: z / l, l }; } } /* v32 close-up: whoever stands between the lens and the speaking face is left out of that shot */
  for (const id in ENT.npcs) { const n = ENT.npcs[id]; if (!n.vis || !n.near) continue; const d = Math.hypot(n.x - CAM.x, n.z - CAM.z); if (bs && n !== bs.t) { const ex = n.x - CAM.x, ez = n.z - CAM.z, u = ex * bs.x + ez * bs.z; if (u > -0.4 && u < bs.l - 0.3 && Math.abs(ex * bs.z - ez * bs.x) < 0.85) continue; } if ((d > ND && !n.follow && !(Game.curTarget && Game.curTarget.npc === id)) || (d < 1.0 && Game.mode === 'play' && !(Game.cineOn && n.rig.world[G.HBI.head] && CAM.y > n.rig.world[G.HBI.head][13] + 0.45 /* in a film the lens may look down on a lying man */))) continue; if (G.Folk && G.Folk.dress(n, n.sk, d / (Game.cineOn || Game.dlgW > 0.5 ? 2.5 : LK), scene.skinned)) { /* dedicated character asset (js/folk.js) */ if (n.d.prop && !n._chore && n.st.act !== 'handTake') pushTool(n, d < 30); continue; } const sk = n.sk || (n.sk = { bones: n.rig.bones, bs: [0, 0, 0, 1.8] }); sk.mesh = npcMesh(n, d / (Game.cineOn || Game.dlgW > 0.5 ? 2.5 : LK)); sk.outline = d < OD && !n.d.emis; sk.shadow = !!(d < SHD || n.follow || Game.cineOn); sk.meshS = sk.shadow && !Game.cineOn ? npcMesh(n, d < 11 ? 12 : 33) : null; /* (and one level coarser in the shadow map: nobody sees a shadow's fingers) */ /* v18.94 a far person's shadow is a smudge in the shadow map: only the near ones cast it (people were half of the shadow pass) */ sk.emis = n.d.emis; sk.tint = n.tint || n.d.tint; sk.bs[0] = n.x; sk.bs[1] = n.y + 1; sk.bs[2] = n.z; sk.bs[3] = 1.8 * (n.scale || 1); scene.skinned.push(sk); if (n.d.prop && !n._chore && n.st.act !== 'handTake') pushTool(n, d < 30); }
  for (const a of ENT.animals) { if (!a.near) continue; const d = Math.hypot(a.x - CAM.x, a.z - CAM.z); if (d > (COARSE ? 50 * Math.max(0.7, LK) : 65) || d < 0.9) continue; const sk = a.sk || (a.sk = { mesh: a.mesh, bones: a.rig.bones, bs: [0, 0, 0, 1.6] }); sk.outline = d < (COARSE ? 20 * LK : 30); sk.shadow = d < (COARSE ? 18 * LK : 28); sk.bs[0] = a.x; sk.bs[1] = a.y + 0.7; sk.bs[2] = a.z; sk.brush=a.pressure; scene.skinned.push(sk); }
  if (EP.skinned) EP.skinned(scene.skinned, S, Game, tAll);
  if (G.Ride) G.Ride.skinned(scene.skinned, tAll); if (G.NpcAI) G.NpcAI.skinned(scene.skinned, tAll);
  clearSight(scene.skinned,dt);
  // grass
  scene.grass.on = SET.quality !== 'low' && !EP.noGrass && S.flags?.inHouse?.t!=='ruin'; scene.grass.center[0] = (CAM.x + P.x * 2) / 3; scene.grass.center[1] = (CAM.z + P.z * 2) / 3;
  scene.grass.map = W.map; scene.grass.heightTex = W.heightTex; scene.grass.colTex = W.colTex; scene.grass.h = (EP.grassH || 0.72) * (SET.view === 'classic' ? 1 : 0.78);
  // flats
  scene.flats.length = 0;
  const tg = Game.target(); Game.curTarget = tg;
  if (tg && !tg.noRing && Game.mode === 'play' && !Game.cineOn && !EP.noRing) { const d = Math.hypot(tg.x - P.x, tg.z - P.z); /* v12: no light pillar — the goal is shown on the minimap and the compass; a soft ring marks it on arrival */
    m4trs(ringM, tg.x, (G.ground ? G.ground(tg.x, tg.z) : W.heightAt(tg.x, tg.z)) + 0.08, tg.z, tAll * 0.8); scene.flats.push({ mesh: ringMesh, m: ringM, color: tg.side ? [0.55, 0.85, 1, 0.65] : [1, 1, 1, 0.6] }); }
  if (G.Contact) G.Contact.flats(scene.flats);
  if (G.Build) G.Build.flats(scene.flats);
  if (EP.flats) EP.flats(scene.flats, S, Game, tAll);
  if (ctx && ctx.tile) { const t = ctx.tile; m4trs(tileM, t.x, W.heightAt(t.x, t.z) + 0.12, t.z, t.f.ry || 0, 0, 0, t.ts / 1.6, 1, t.ts / 1.6); scene.flats.push({ mesh: tileMesh, m: tileM, color: ctx.disabled ? [1, 0.5, 0.4, 0.6] : [1, 1, 1, 0.75] }); }
  if (G.Combat && Game.mode === 'play') G.Combat.render(scene);
  if(G.Scout)G.Scout.frame(scene,dt);
  G.Vista?.frame(scene,Game,W,dt);
  G.RiverLife?.frame(scene,Game,W);
  // particles
  scene.pts.n = FX.update(dt * (Game.mode === 'play' ? Game.worldScale || 1 : 1)); // v18.12 sparks and dust slow down with the world
  const Wd = G.UI.cw, Hd = G.UI.ch;
  if (R.post) { // v29 the far background softens while someone is talking or a scene plays (js/post.js)
    const cine = Game.cineOn, want = SET.quality === 'low' ? 0 : cine ? (G.Lens && G.Lens.on ? 0.92 : 0.72) : (Game.dlgW || 0) * 0.6, fd = Math.hypot(scene.target[0] - CAM.x, scene.target[1] - CAM.y, scene.target[2] - CAM.z), pk = R.post, e = 1 - Math.exp(-dt * 5);
    pk.dof += (want - pk.dof) * e; if (pk.dof < 0.02 && !want) pk.dof = 0; if (!(G.Lens && G.Lens.pull(pk, scene, fd, dt))) pk.dofDist += (clamp(fd, 1.5, 24) - pk.dofDist) * e; scene.indoor = !!P.indoor; }
  if (G.Impact) { G.Impact.fade(dt); scene.roll = Game.cineOn || Game.cineCam ? 0 : G.Impact.roll + (G.Lens && Game.mode === 'play' ? G.Lens.roll || 0 : 0); }
  R.render(scene, Wd, Hd);
  if(G.Sling?.on)G.Sling.draw();
  if(!painted||painted.state!==S||painted.world!==W||painted.mode!==Game.mode)
    painted={state:S,world:W,mode:Game.mode};
  Game.env = env;
}
const TMP2 = m4();

// =================================================================== HELPERS FOR EPISODES
Game.dist = (x, z) => Math.hypot(x - P.x, z - P.z);
/* v29 the ground answers: a low ring of dust (or a few blades of grass) where he lands, jumps off or breaks into a run */
function onGrass() { const g = W.surfAt ? W.surfAt(P.x, P.z) : ''; return g === 'grass'; }
function puffRing(x, y, z, k) { const gr = onGrass(), n = Math.round(4 + k * 6); for (let i = 0; i < n; i++) { const a = i / n * PI * 2 + Math.random() * 0.5, r = 0.16 + 0.1 * k; FX.burst(x + Math.sin(a) * r, y, z + Math.cos(a) * r, 1, { c: gr ? [0.7, 0.78, 0.48] : [0.92, 0.84, 0.68], sp: 0.5 + k * 0.7, up: 0.25 + 0.2 * k, size: 0.2 + 0.1 * k, a: gr ? 0.35 : 0.55, g: 0.3 }); }
  if (gr) FX.burst(x, y + 0.05, z, Math.round(2 + k * 4), { c: [0.55, 0.7, 0.26], sp: 1.1, up: 1.6, size: 0.06, a: 1, g: 4 }); }
Game.teleport = function (x, z, face, own) { freeLag(); /* own = the caller shows the move itself (he climbs down, he is carried): no dissolve over it */ if (!own && G.Veil && G.Veil.guard && Math.hypot(P.x - x, P.z - z) > 0.8) G.Veil.guard(); G.JumpMotion.cancel(P); if(G.Struggle?.current)G.Struggle.reset(); if (P.rig && (Game.cineOn || Math.hypot(P.x - x, P.z - z) > 1.2)) { P.rig.cut = 1; P._f1 = undefined; P._fv = 0; } P.magnet=null; P.spd=P.travelSpeed=0; P.x = x; P.z = z; P.y = G.DW?.inStage(x) && G.DW.on() ? G.DW.h(x,z) : W.heightAt(x,z); P.vx = P.vz = 0; P.vy = 0; P.grounded = true; P.airTop = P.y; /* a warp is never a fall */ if (face !== undefined) P.face = face; CAM.yaw = P.face + PI; snapCam(); for (const n of P.follow) { n.x = x - Math.sin(P.face) * 2; n.z = z - Math.cos(P.face) * 2; } };
Game.flag = (k, v) => { if (v === undefined) return S.flags[k]; S.flags[k] = v; };
Game.unlock = id => { S.unlocked[id] = true; ENT.plotsDirty = true; };
Game.sayNpc = (id, t, ref) => ({ n: ENT.npcs[id] ? ENT.npcs[id].name : id, t, ref });
Game.addDyn = function (key, buildFn, x, z, ry, extra) { if (!meshCache[key]) { const g = new GB(9); buildFn(g, m4(), rng(5)); meshCache[key] = R.mesh(g); } const d = Object.assign({ key, mesh: meshCache[key], m: m4trs(m4(), x, W.heightAt(x, z) + (extra && extra.dy || 0), z, ry || 0, 0, 0, extra && extra.s || 1) }, extra || {}); ENT.dyn.push(d); return d; };
Game.removeDyn = key => { ENT.dyn = ENT.dyn.filter(d => d.key !== key); };
Game.hour = () => S.time % 24;
Game.items = ITEMS;
Game.craft = function (r, times) {
  times = times || 1; let made = 0;
  for (let t = 0; t < times; t++) {
    if (r.st && !Game.nearStation(r.st)) { G.UI.toast(({ fire: '모닥불', loom: '베틀', press: '기름틀', tan: '가죽 장인의 작업대', smith: '대장장이 화덕' }[r.st] || '작업대') + ' 근처에서 만들 수 있어요'); break; }
    if (r.water && S.water < r.water) { G.UI.toast('항아리에 물이 필요해요'); break; }
    let ok = true; for (const k in r.in) if (!have(k, r.in[k])) ok = false; if (!ok) break;
    if (r.tool && tool(r.tool)) { G.UI.toast('이미 가지고 있어요'); break; }
    for (const k in r.in) take(k, r.in[k]); if (r.water) S.water -= r.water;
    if (r.tool) giveTool(r.tool); else for (const k in r.out) give(k, r.out[k]);
    S.stats.crafted[r.id] = (S.stats.crafted[r.id] || 0) + 1; made++; if (t === 0) sfx('craft');
  }
  G.UI.hud(); checkStep(); return made;
};
Game.recipes = () => RECIPES.filter(r => !EP.recipes || EP.recipes.includes(r.id));
/* v18.34 a thing never sells for more than 70% of the cheapest price any shop asks for it (buying in one shop and selling in another made endless silver) */
let buyMin = null; const cheapest = k => { if (!buyMin) { buyMin = {}; for (const id in (EP.shops || {})) for (const x of (EP.shops[id].buy || [])) { if (!x.item) continue; const u = (x.price || x.p || 0) / (x.qty || x.n || 1); if (u > 0 && (!(x.item in buyMin) || u < buyMin[x.item])) buyMin[x.item] = u; } } return buyMin[k]; };
Game.price = (k, mul) => { let p = Math.max(1, Math.round(ITEMS[k].p * (EP.sellMul || 1) * ((mul && mul[ITEMS[k].cat]) || 1))); const c = cheapest(k); if (c) p = Math.max(1, Math.min(p, Math.floor(c * 0.7))); return p; };
Game.sell = function (k, n, mul) { n = Math.min(n, inv(k)); if (n <= 0) return; if (ITEMS[k] && (ITEMS[k].cat === 'quest' || ITEMS[k].cat === 'key')) { G.UI.toast('퀘스트 물건은 팔 수 없어요'); return; } /* v18.40 */ const price = Game.price(k, mul); take(k, n); silver(price * n); S.stats.sold += n; G.UI.toast(`${ITEMS[k].n} ${n}개를 팔았어요 · 은 ${price * n}`); checkStep(); };
Game.buy = function (entry) {
  if (S.silver < entry.price) { G.UI.toast('은이 부족해요'); return false; } silver(-entry.price);
  if (entry.mount) { if (!G.Ride || !G.Ride.buy(entry)) { silver(entry.price); return false; } }
  if (entry.item) give(entry.item, entry.qty || 1); if (entry.tool) giveTool(entry.tool); if (entry.gear && G.Combat) G.Combat.giveGear(entry.gear); if (entry.animal) { const pid = entry.pen(S, Game); if (!pid) { silver(entry.price); G.UI.toast(entry.noPen || '가축을 둘 우리가 없어요'); return false; } Game.addAnimal(pid, entry.animal, entry.pattern || 'plain', entry.sex, 10); G.UI.toast(`우리로 보냈어요 · ${entry.n}`); }
  checkStep(); return true;
};
Game.eat = function (k) { const it = ITEMS[k]; const fv = G.Surv ? G.Surv.food(k) : 0; if (!(it.stam || it.hp || fv) || !take(k)) return; if (G.Acts && !P.act && !P.ride && !P.atk) { G.Acts.play(it.cat === 'drink' || k === 'milk' ? 'drink' : 'eat', { quiet: true }); if (G.Hearth) G.Hearth.eatStart(k); } if (G.Surv) G.Surv.fed(k, fv); if (it.stam) { P.stam = (S.hero && S.hero.stamMax) || 100; P.exhausted = false; } if (it.hp && S.hero) S.hero.hp = Math.min(S.hero.hpMax, S.hero.hp + it.hp); sfx('eat'); G.UI.toast(`먹었어요 · ${it.n} · ${[fv && Game.feat('surv') ? `배부름 +${fv}` : '', it.hp ? `체력 +${it.hp}` : '', it.stam ? '기운이 났어요' : ''].filter(Boolean).join(' · ')}`); G.UI.hud(); };
Game.jump = () => { P.jumpBuf = 0.15; INPUT.jumpHeld = true; P.jumpTap = true; };
Game.jumpRelease = () => { INPUT.jumpHeld = false; P.jumpTap = false; if (P.vy > 0 && !P.grounded && !P.leap && !P.jumpAir?.rail) P.jumpCut = true; };
Game.toggleSprint = () => { if (P.exhausted) return; P.sprint = !P.sprint; if (P.sprint && P.crouch && G.Vitals) G.Vitals.crouch(false); };
})(window.G);
