/* 약속의 길 — 친밀도와 가정 (v16.2)
   · Everyone you can talk to (men and women, young and old) has a 친밀도 with Joseph. It grows when you talk to them (once a day),
     bring them something they like (once a day), and help them. Levels: 처음 보는 사이 → 아는 사이 → 친구 → 가까운 친구 →
     형제·자매 같은 사이. Each level brings a warmer greeting, a small thank-you gift and a personal story.
   · Family (an episode can name it in EP.family): for Joseph, his wife 아스낫 and their sons 므낫세 and 에브라임. With them there is no
     「friendship」 but family time: eating together, a walk together, playing with the boys — and their own bond ladder.
   Talking: after what someone says, a few choices appear — 안부 묻기 · 선물 주기 · (family) 함께 식사 / 함께 걷기 / 놀아 주기 · 작별.
   API: G.Bond.get(id) · G.Bond.add(id, n, why) · G.Bond.talk(npc, lines, done) · G.Bond.panel() */
'use strict';
(function (G) {
const Game = G.Game, $ = id => document.getElementById(id), rnd = a => a[Math.floor(Math.random() * a.length)];
const B = G.Bond = {};
const sfx = (n, o) => G.Audio && G.Audio.sfx(n, o);
const LV = [[0, '처음 보는 사이'], [5, '아는 사이'], [15, '친구'], [30, '가까운 친구'], [50, '형제처럼 가까운 사이']];
const LVF = [[0, '가족'], [20, '다정한 가족'], [45, '서로의 기쁨'], [80, '온전한 한 집']];
const fam = id => { const EP = Game.EP(); return EP && EP.family && EP.family[id]; };
const st = () => { const S = Game.S(); return (S.bond = S.bond || {}); };
B.get = id => { const s = st(); return s[id] || (s[id] = { p: fam(id) ? fam(id).start || 20 : 0, day: -1, gift: -1, meal: -1, play: -1, lv: 0 }); };
B.level = id => { const L = fam(id) ? LVF : LV, p = B.get(id).p; let i = 0; for (let k = 0; k < L.length; k++) if (p >= L[k][0]) i = k; return { i, name: L[i][1], next: L[i + 1] ? L[i + 1][0] : null, max: L.length - 1 }; };
B.hearts = id => { const l = B.level(id); return '♥'.repeat(l.i + 1) + '♡'.repeat(l.max - l.i); };
B.add = function (id, n, why) { const b = B.get(id), n0 = B.level(id).i; b.p = Math.max(0, b.p + n); const lv = B.level(id), N = Game.ENT.npcs[id], nm = N ? N.name : id;
  /* v18.12j the number is only recorded now (no toast, no card, no menu page); the gifts at each level still arrive */
  if (lv.i > n0) { b.lv = lv.i; sfx('quest', { pitch: 1.15 }); void 0;
    setTimeout(() => reward(id, lv.i), 1600); } };
// what people like, by who they are (name / role words) — and what everybody likes a little
const LIKE = [[/아이|목동|소년|소녀|므낫세|에브라임/, ['dates', 'honey', 'sweetCake', 'figCake', 'fig', 'milkHoney']], [/농부|일꾼|밭/, ['bread', 'onion', 'lentilStew', 'flatbread', 'barley']],
  [/여인|물 긷|베 짜|아내|아스낫/, ['flower', 'linen', 'honey', 'fig', 'thread', 'milkHoney']], [/노인|장로|할아버지|할머니|아메니/, ['cheese', 'porridge', 'bread', 'dates', 'herb']],
  [/상인|장사/, ['linen', 'honey', 'hide', 'wool']], [/목자|사냥꾼/, ['meat', 'skewer', 'cheese', 'bread', 'sinew']], [/간수|관원|감독|신하|제사장/, ['linen', 'fishStew', 'honeyMeat', 'cheese']]];
function likes(n) { const nm = n.name + ' ' + (n.d.role || ''); for (const [rx, l] of LIKE) if (rx.test(nm)) return l; return ['bread', 'fig', 'dates', 'honey']; }
// v16.3 rewards that fit the person and grow with the bond (level 1 → 4); family has its own
const ROLEREW = [[/농부|일꾼|밭/, { k: 'barley', n: 6, d: '보리 한 자루' }], [/상인|장사/, { silver: 25, d: '은 25' }], [/토기|그릇/, { k: 'clay', n: 6, d: '고운 진흙' }], [/베 짜|길쌈|직조/, { k: 'cloth', n: 2, d: '모직 천' }],
  [/사냥꾼/, { k: 'arrow', n: 12, d: '화살 한 묶음' }], [/목자/, { k: 'cheese', n: 2, d: '치즈' }], [/아이|소년|소녀|목동/, { k: 'flower', n: 3, d: '들꽃 한 줌' }], [/노인|장로|할아버지|할머니|아메니/, { insight: 1, d: '깨달음 1' }],
  [/관원|감독|신하|간수|제사장/, { silver: 30, d: '은 30' }], [/여인|물 긷/, { k: 'honey', n: 2, d: '꿀' }]];
const FAMREW = { asenath: [null, { ward: 'wFeast', d: '아스낫이 손수 지은 잔치 예복' }, { insight: 2, mind: 10, d: '깨달음 2 · 정신력 최대치 +10' }, { stam: 10, hp: 10, d: '가정의 축복 · 체력·기력 최대치 +10' }],
  manasseh: [null, { k: 'flower', n: 3, d: '므낫세가 꺾어 온 들꽃' }, { insight: 1, d: '아이의 기도 · 깨달음 1' }, { mind: 10, d: '「아빠 사랑해요」 · 정신력 최대치 +10' }],
  ephraim: [null, { k: 'stone', n: 1, d: '에브라임의 반짝이는 돌멩이' }, { insight: 1, d: '아이의 웃음 · 깨달음 1' }, { mind: 10, d: '「아빠 품이 제일 좋아요」 · 정신력 최대치 +10' }] };
function roleRew(n) { const nm = n.name + ' ' + (n.d.role || ''); for (const [rx, r] of ROLEREW) if (rx.test(nm)) return r; return { silver: 15, d: '은 15' }; }
B.rewardOf = function (id, lv) { const N = Game.ENT.npcs[id]; if (fam(id)) return (FAMREW[id] || [])[lv] || null; if (!N) return null;
  return lv <= 0 ? null : lv === 1 ? { food: 2, d: '그 땅의 먹을거리' } : lv === 2 ? roleRew(N) : lv === 3 ? { k: 'linen', n: 1, silver: 25, insight: 1, d: '세마포 · 은 25 · 깨달음 1' } : { silver: 40, insight: 2, mind: 5, d: '평생의 우정 · 은 40 · 깨달음 2 · 정신력 최대치 +5' }; };
function reward(id, lv) { const N = Game.ENT.npcs[id], r = B.rewardOf(id, lv), S = Game.S(), H = S.hero; if (!r) return; const nm = N ? N.name : id;
  if (r.food) { const T = Game.EP().lootTables, tab = (T && (N && N.x > 110 ? T.canaan : T.egypt)) || [['bread', 1, 1]]; const t = rnd(tab); Game.give(t[0], r.food, true); G.UI.gain && G.UI.gain(t[0], r.food); }
  if (r.k && Game.ITEMS[r.k]) { Game.give(r.k, r.n || 1, true); G.UI.gain && G.UI.gain(r.k, r.n || 1); }
  if (r.silver) Game.silver(r.silver); if (r.insight && Game.insight) Game.insight(r.insight, `${nm}${(c => c >= 0xac00 && c <= 0xd7a3 && (c - 0xac00) % 28 ? '과' : '와')(nm.charCodeAt(nm.length - 1))}의 정`);
  if (r.mind && H) { H.mindMax = (H.mindMax || 100) + r.mind; H.mind = H.mindMax; } if (r.stam && H) H.stamMax = (H.stamMax || 100) + r.stam; if (r.hp && H) { H.hpMax += r.hp; H.hp = H.hpMax; }
  if (r.ward) { const w = S.flags.ward = S.flags.ward || { own: { josephVizier: 1, josephShaved: 1 }, sel: null }; w.own[r.ward] = 1; }
  G.UI.toast(`${nm}의 선물 · ${r.d}`); G.UI.hud && G.UI.hud(); }
// personal stories that open up with the level
const STORY = [
  { adult: ['그럭저럭 지내요. 요즘 어떠세요?', '하루하루 먹고사는 게 일이지요.'], old: ['그럭저럭 지낸다네. 자네는 어떤가?'], kid: ['잘 지내요! 밥도 다 먹었어요!'] },
  { adult: ['고향에 두고 온 동생이 있어요. 잘 지내는지 모르겠어요.', '어릴 적엔 강에서 하루 종일 헤엄쳤어요. 어머니가 부르러 오실 때까지요.'], old: ['어릴 적엔 강에서 하루 종일 헤엄쳤다네. 어머니가 부르러 오실 때까지.'], kid: ['저 요즘 휘파람 연습해요. 후— 후— 아직 바람만 나와요.'] },
  { adult: ['말을 나누고 나면 하루가 덜 고된 것 같아요. 정말이에요.', '요즘은 이 시간이 기다려져요.'], old: ['말을 나누고 나면 하루가 덜 고된 것 같구먼.'], kid: ['{you|이랑/랑} 얘기하면 시간이 빨리 가요!'] },
  { adult: ['이런 이야기까지 하게 될 줄은 몰랐어요. 들어 줘서 고마워요.', '우리 집 문은 늘 열려 있어요. 언제든 오세요.'], old: ['이런 이야기까지 하게 될 줄은 몰랐네. 들어 줘서 고맙네.'], kid: ['{you}한테만 제 비밀 장소 알려 줄게요!'] },
  { adult: ['이젠 식구나 다름없어요. 무슨 일 있으면 꼭 말해 주세요.', '아이들한테도 자주 이야기해요. 이런 좋은 분이 있다고요.'], old: ['이젠 식구나 다름없네. 무슨 일 있으면 꼭 말하게.'], kid: ['{you|은/는} 제가 제일 좋아하는 사람이에요!'] }];
const byOne = (n, T) => G.NpcAI && G.NpcAI.by ? G.NpcAI.by(n, T) : rnd(T.adult);
B.talk = function (n, lines, done) { const id = n.id || Object.keys(Game.ENT.npcs).find(k => Game.ENT.npcs[k] === n); n.id = id; const S = Game.S(), b = B.get(id), F = fam(id), first = b.day !== S.day;
  if (first) { b.day = S.day; setTimeout(() => B.add(id, F ? 3 : 2, '오늘 이야기'), 50); }
  const ls = (lines && lines.length ? lines : G.Greet ? G.Greet.lines(n) : [{ n: n.name, t: '안녕하세요.' }]).map(l => typeof l === 'string' ? { n: n.name, t: l } : l);
  if (ls[0] && ls[0].keep) { B.chat(n, done, true); return; } /* (an older 「또 무슨 이야기를…」 call: straight back into the talk) */
  /* v18.60 at most three ways to go: a family member who walks with you can be asked to wait; 「이야기 나누기」; 작별 */
  const ch = []; if (F && F.walk && n.follow) ch.push({ t: '여기서 기다려 줘요', then: () => { n.follow = false; G.UI.toast(`${n.name}이(가) 여기서 기다려요`); done && done(); } });
  ch.push({ t: '이야기 나누기', then: () => B.chat(n, done) }, { t: '떠나기', then: () => done && done() });
  const last = ls[ls.length - 1]; ls[ls.length - 1] = Object.assign({}, last, { choices: ch });
  G.UI.say(ls, null); };
/* v18.60 the talk itself: how they are first, then the next thing opens up (a gift, a meal, a walk, a game) — two at a time */
const GIFTCAT = ['food', 'good', 'crop', 'fish', 'mat'];
const hasGift = () => { const S = Game.S(), I = Game.ITEMS; return Object.keys(S.inv).some(k => S.inv[k] > 0 && I[k] && GIFTCAT.includes(I[k].cat) && !I[k].tool); };
B.chat = function (n, done, again) { const id = n.id, S = Game.S(), b = B.get(id), F = fam(id), kidN = !!(n.d && ((n.d.look && n.d.look.kid) || (n.d.folk && n.d.folk.age === 'kid'))) || /므낫세|에브라임|아이/.test(n.name);
  const story = () => F ? famAsk(id, F.talk(S, B.level(id).i)) : (G.Persona && G.Persona.story(n, B.level(id).i)) || byOne(n, STORY[B.level(id).i]);
  const said = { k: 0 };
  const topics = [
    { k: 'more', t: kidN ? '또 이야기해 줘' : '조금 더 이야기해 주세요', when: () => said.k === 1 && B.level(id).i >= 1, run: next => { said.k++; G.UI.say([{ n: n.name, t: story() }], next); } },
    { k: 'meal', t: '같이 식사해요', when: () => !!(F && F.meal && b.meal !== S.day), run: () => B.meal(n, done) },
    { k: 'play', t: '놀아 줄까?', when: () => !!(F && F.play && b.play !== S.day), run: () => B.play(n, done) },
    { k: 'gift', t: kidN ? '이거 줄까?' : '드리고 싶은 게 있어요', when: () => b.gift !== S.day && hasGift(), run: next => B.giftPick(n, next) },
    { k: 'walk', t: '같이 걸어요', when: () => !!(F && F.walk && !n.follow && !(Game.questBusy && Game.questBusy())), run: () => { n.follow = true; G.UI.toast(`${n.name}이(가) 함께 걸어요`); done && done(); } }];
  const flow = () => G.Talk ? G.Talk.flow({ topics, exit: { t: kidN ? '다음에 또 이야기하자' : '그만 이야기하기', then: () => done && done() }, prompt: left => (left ? (G.Talk.more(n, id) || null) : null) })
    : G.UI.say([{ n: n.name, t: '또 이야기해요.' }], done);
  if (again) { flow(); return; }
  said.k = 1; G.UI.say([{ n: n.name, t: story() }], flow); };
B.giftPick = function (n, done) { const S = Game.S(), id = n.id, b = B.get(id), I = Game.ITEMS;
  if (b.gift === S.day) { G.UI.say([{ n: n.name, t: '오늘은 벌써 받았어요. 마음만으로도 고마워요.' }], done); return; }
  const ks = Object.keys(S.inv).filter(k => S.inv[k] > 0 && I[k] && ['food', 'good', 'crop', 'fish', 'mat'].includes(I[k].cat) && !Game.ITEMS[k].tool).sort((a, c) => (likes(n).includes(c) ? 1 : 0) - (likes(n).includes(a) ? 1 : 0)).slice(0, 6);
  if (!ks.length) { G.UI.say([{ n: '요셉', t: '(줄 만한 것이 없다…)' }], done); return; }
  G.UI.say([{ n: '요셉', t: '무엇을 줄까?', choices: ks.map(k => ({ t: `${I[k].n} (${S.inv[k]})`, then: () => { Game.take(k, 1); b.gift = S.day; G.Deeds && G.Deeds.rec('share', n); const like = likes(n).includes(k), sto = ['stone', 'branch', 'clay', 'straw', 'reed'].includes(k);
      setTimeout(() => G.UI.say([{ n: n.name, t: (() => { const R = giftVoice(n); return rnd(like ? R[0] : sto ? R[2] : R[1]); })() }], () => { B.add(id, like ? 6 : sto ? 0 : 2, '선물'); done && done(); }), G.Deed && G.Deed.hand(n) ? 1700 : 30); /* v35 it goes from hand to hand first */ } })).concat([{ t: '좀 더 생각해 보기', then: () => done && done() }]) }], null); };
/* v18.56 a thank-you in the giver's own voice: a child, a woman, a man, an old man or woman (no 「어떻게 알았소?」 from a little boy) */
const GV = { kid: [['와아! 이거 제일 좋아하는 거예요!', '헤헤, 진짜 저 주는 거예요? 고마워요!'], ['고마워요!', '우와, 고마워요!'], ['…이걸로 뭐 해요? 헤헤.']], kidF: [['와아, 이거 제일 좋아해요!', '진짜 저 주는 거예요? 고마워요!'], ['고마워요!', '우와, 고마워요!'], ['…이건 뭐예요?']],
  man: [['제가 이거 좋아하는 걸 어떻게 아셨어요?', '이런 귀한 걸 주시네요. 고맙습니다!'], ['고맙습니다. 잘 쓸게요.', '마음 써 주셔서 고마워요.'], ['이걸… 저한테요? 하하, 고맙습니다.']], woman: [['어머, 이거 정말 좋아하는 거예요! 고마워요!', '이런 귀한 걸 주시네요. 고마워요!'], ['고마워요. 잘 쓸게요.', '마음 써 주셔서 고마워요.'], ['어머, 이건… 어디에 쓰는 거예요?']],
  oldM: [['허허, 늙은이 입맛을 어찌 알았는가!'], ['고맙구먼. 잘 쓰겠네.'], ['허허, 이건 어디에 쓰는 건가?']], oldM2: [['허허, 늙은이 입맛을 어떻게 아셨어요!'], ['고맙습니다. 잘 쓸게요.'], ['허허, 이건 어디에 쓰는 건가요?']], oldF: [['아이고, 이걸 어떻게 아셨어요! 고마워요.'], ['고마워요. 잘 쓸게요.'], ['아이고, 이건 어디 쓰는 거예요?']] };
function giftVoice(n) { const p = G.Persona && G.Persona.of && G.Persona.of(n.id), k = (p && p.reg) || 'man'; return GV[k === 'oldM' && G.NpcAI && G.NpcAI.vz && G.NpcAI.vz() ? 'oldM2' : k] || GV.man; }
B.thanks = (n, liked) => rnd(giftVoice(n)[liked ? 0 : 1]); /* (villagers thank him in the same voices) */
// family time
/* v18.34 no talk of the children before they are born (c5_manasseh / c5_ephraim) */
const famAsk = (id, a) => { const f = (a || []).filter(kidOK), L = f.length ? f : a; return G.Cast && G.Cast.next ? G.Cast.next(id, 'famAsk', L) : pk(L); }; /* v18.56 go through the lines in turn (no same line three times) */
const kidOK = t => { const q = (Game.S() && Game.S().q) || {}; return q.born2 ? true : q.born1 ? !/에브라임/.test(t) : !/아이|므낫세|에브라임/.test(t); }, pk = a => { const f = (a || []).filter(kidOK); return rnd(f.length ? f : a); };
B.meal = function (n, done) { const S = Game.S(), P = Game.P, b = B.get(n.id); b.meal = S.day; const F = fam(n.id);
  G.UI.fade(() => { P.emote = { k: 'sitg', t: 0, dur: 1e4 }; /* v18.34 on the floor mat, not on an invisible chair */ const H = S.hero; if (H) H.hp = H.hpMax; P.stam = (H && H.stamMax) || 100; if (G.Vitals && G.Vitals.mindGain) G.Vitals.mindGain(25); if (S.surv) S.surv.food = 100; }, () => {
    const quiet = G.Quiet && G.Quiet.is(n.id); /* v18.73 people of the Bible: the meal in narration only (no words of theirs, none of Joseph's) */
    G.UI.say(quiet ? [{ n: '', t: pk(['식탁에 따뜻한 빵과 렌틸 죽, 대추야자가 차려졌습니다.', '나일 강에서 잡은 생선이 구수하게 익었습니다.']) }, { n: '', t: '온 가족이 둘러앉아 함께 먹었습니다.' }]
      : [{ n: '', t: pk(['식탁에 따뜻한 빵과 렌틸 죽, 대추야자가 차려졌습니다.', '아이들이 앞다투어 오늘 있었던 일을 이야기했습니다.', '나일 강에서 잡은 생선이 구수하게 익었습니다.']) },
      { n: n.name, t: pk(F.mealTalk) }, { n: '요셉', t: pk(['하나님, 이 식탁을 주셔서 감사합니다.', '고마워요. 오늘도 덕분에 힘이 나요.', '(아이들의 웃음소리를 들으며 미소 짓는다)']) }],
      () => { P.emote = null; B.add(n.id, 5, '함께한 식사'); for (const k in Game.EP().family) if (k !== n.id && Game.ENT.npcs[k] && Game.ENT.npcs[k].vis) B.add(k, 2); G.UI.toast('체력·기력·정신력이 가득 찼어요'); done && done(); }); }); };
B.play = function (n, done) { const S = Game.S(), P = Game.P, b = B.get(n.id); b.play = S.day; const F = fam(n.id), game = rnd(F.games);
  n.emote = { k: game.k, t: 0, dur: 5 }; P.emote = { k: game.me, t: 0, dur: 5 }; sfx('cheer');
  G.UI.say(G.Quiet && G.Quiet.is(n.id) ? [{ n: '', t: game.t }] : [{ n: '', t: game.t }, { n: n.name, t: rnd(game.kid) }], () => { /* v18.73 the boys play without words of their own */ B.add(n.id, 5, '함께 논 시간'); if (G.Vitals && G.Vitals.mindGain) G.Vitals.mindGain(15); done && done(); }); };
// family members who walk with you
B.update = function (dt) { const P = Game.P; if (!Game.S()) return; for (const id in Game.ENT.npcs) { const n = Game.ENT.npcs[id]; if (!n.follow || !n.vis) continue; const d = Math.hypot(n.x - P.x, n.z - P.z);
    if (d > 60) { n.follow = false; continue; } if (d > 2.6 && (!n.walk || (B.fT = (B.fT || 0) - dt) < 0)) { B.fT = 0.5; const a = P.face + Math.PI + (id.length % 3 - 1) * 0.6; /* v18.35 standing still: they stop in front of you (the spot behind your back made them run past you) */ const k = 1.5 / Math.max(1, d), tx = P.spd > 0.6 ? P.x + Math.sin(a) * 1.6 : P.x + (n.x - P.x) * k, tz = P.spd > 0.6 ? P.z + Math.cos(a) * 1.6 : P.z + (n.z - P.z) * k; Game.npcWalk(id, tx, tz, () => { n.face = n.homeFace = Math.atan2(P.x - n.x, P.z - n.z); }, d > 6 ? 4.2 : 2.4); } } };
// who you know: a small panel
B.panel = function () { const S = Game.S(), ids = Object.keys(st()).filter(id => Game.ENT.npcs[id] || fam(id)); let el = $('bondUI');
  if (!el) { el = document.createElement('div'); el.className = 'overlay sheet'; el.id = 'bondUI'; document.body.appendChild(el); el.addEventListener('click', e => { if (e.target.closest('#bondX') || e.target === el) { el.hidden = true; G.UI.setBusy('bond', false); } }); }
  const row = id => { const N = Game.ENT.npcs[id], nm = N ? N.name : id, l = B.level(id), p = B.get(id).p; const nr = l.next ? B.rewardOf(id, l.i + 1) : null; return `<div class="brow${fam(id) ? ' fam' : ''}"><b>${nm}</b><span>${l.name}${nr ? ` · 다음 보상: ${nr.d}` : ''}</span><i>${B.hearts(id)}</i><em>${l.next ? `${p} / ${l.next}` : p}</em></div>`; };
  const famIds = ids.filter(fam), others = ids.filter(id => !fam(id)).sort((a, c) => B.get(c).p - B.get(a).p);
  el.innerHTML = `<div class="panel"><div class="p-head"><h3>사람들</h3><button class="p-x" id="bondX">닫기</button></div><div class="p-body">${famIds.length ? `<div class="sec">가족</div>${famIds.map(row).join('')}` : ''}<div class="sec">아는 사람들</div>${others.length ? others.map(row).join('') : '<p class="muted">아직 친해진 사람이 없어요. 사람들에게 말을 걸어 보세요.</p>'}<p class="muted" style="margin-top:8px">하루에 한 번 이야기 나누기, 좋아하는 선물, 부탁 들어주기로 가까워져요.</p></div></div>`;
  el.hidden = false; G.UI.setBusy('bond', true); };
})(window.G);
