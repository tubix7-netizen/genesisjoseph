/* 약속의 길 — v18.62 깊은 부탁 넷 (deepq.js)
   여러 곳을 오가고, 사람마다 다른 이야기를 듣고, 고른 대답에 따라 끝이 달라지는 부탁들이에요.
   부탁은 이야기가 쉬는 때(풍년 1·2년, 본편을 마친 뒤)에만 열려요(life.js L.avail · game.js CALM).
   ① 르우벤의 빈 구덩이 (본편 뒤 · 고센의 르우벤 → 도단의 구덩이 → 고센)   창 37:21–30
   ② 장터의 히브리 소년 (총리 때 · 노예 장터 → 값 치르기 → 남쪽 마을의 어머니)
   ③ 온 신전의 물음 (총리 때 · 아스낫 → 온의 제사장 보디베라 → 아스낫)   창 41:16, 45
   ④ 모자란 곡식 자루 (총리 때 · 곳간 서기 → 자루 세기 → 일꾼 둘 → 흘린 낟알 → 과부 → 결정)
   저장: S.flags.dq = { pit, pitWay, boy, boyWay, on, onWay, sack, w1, w2, sackWay } */
'use strict';
(function (G) {
const Game = G.Game, EP = G.EP && G.EP.joseph, Ls = G.Lands; if (!Game || !EP || !EP.quests || !G.Life) return;
const S = () => Game.S(), P = () => Game.P, QS = EP.quests;
const F = () => { const s = S(); return s.flags.dq || (s.flags.dq = {}); };
const ord = () => Game.stepOrder(), idx = k => ord().indexOf(k), after = k => { const s = S(); return !!s && idx(s.step) >= idx(k); };
const say = (l, cb) => G.UI.say(l, cb), narr = (c, cb) => G.UI.narr(c, cb), pop = (a, b, c) => (G.UI.pop || G.UI.toast)(a, b, c);
const sfx = (n, o) => G.Audio && G.Audio.sfx(n, o);
const nm = id => { const n = Game.npc(id) || (EP.npcs || []).find(d => d.id === id); return n ? n.name : id; }; /* (also before anybody stands in the world) */
const L = (id, t, e, ref) => ({ n: nm(id), t, e, ref }), J = (t, e, ref) => ({ n: '요셉', t, e, ref }), T = (t, ref) => ({ n: '', t, ref });
const look = (k, o) => Object.assign({}, (Ls && Ls.lookOf(k)) || {}, o || {});
const near = (x, z, r) => Math.hypot(P().x - x, P().z - z) < r;
const fin = id => { const n = Game.npc(id); if (n) n.talking = false; };
const vizier = s => idx(s.step) >= idx('c5_patrol') && !(s.q && s.q.finale);

// ------------------------------------------------------------------ 사람들
const MARKET = [-8, 118], SOUTH = [-145, 128], ON = [12, -96], GRAN = [16, -64], PIT = { x: 168, z: -140 };
const WIDOW = [-2, -48];
/* 두 사람이 남쪽 마을에 남았는지 (고향이나 고센으로 떠났으면 그 자리에 없어요. 예전 저장에서 고센을 고른 사람도요) */
/* 법대로 하라고 했으면 세티는 옥에 있어요 (뒷이야기에서 내보내 달라고 하면 돌아와요) */
const jailed = s => { const f = s.flags.dq || {}; return f.sackWay === 'law' && (f.sack | 0) >= 5 && ((s.flags.dep || {}).dq_sack || {}).out !== 'free'; };
const stayed = s => { const w = (s.flags.dq || {}).boyWay; return w === 'south' || w === 'later'; }, dry = () => after('c6_dry') && !after('g7_goshen');
EP.npcs.push(
  { id: 'dqBoy', name: '묶인 히브리 소년', look: look('benjamin', { top: 0x9a8a6a, trim: 0x5a4a3a, sash: 0x5a4a3a, skin: 0xd09a6a }), scale: 0.66, x: MARKET[0] + 4, z: MARKET[1] + 3, face: Math.PI, talkR: 2.6, noBond: true,
    show: s => vizier(s) && (!((s.flags.dq || {}).boy >= 4) || stayed(s)), chat: ['두레박줄이 길어져서 이제 저도 물을 길어요. 발꿈치만 조금 들면 돼요.', '어머니가 베 짤 때는 제가 실을 감아요. 자꾸 엉켜서 혼나지만요.', '남쪽 마을 애들이 저한테 헤엄을 가르쳐 줘요. 아직 물만 먹어요.'] },
  { id: 'dqTrader', name: '노예 상인 하르웨', look: look('ishmael', { clothCol: 0x5a3a2a }), x: MARKET[0] + 6.2, z: MARKET[1] + 4.6, face: -2.4, talkR: 2.6, noBond: true,
    show: s => vizier(s) && !((s.flags.dq || {}).boy >= 2), chat: ['좋은 물건 있습니다. 튼튼한 아이들이에요.', '값만 맞으면 누구든 데려가세요.'] },
  { id: 'dqMother', name: '베 짜는 여종 아다', look: look('leah', { age: undefined, top: 0x8a7a6a, clothCol: 0xd8c8a8, hair: 0x2a1a10 }), x: SOUTH[0] - 3, z: SOUTH[1] + 3, face: 0.6, talkR: 2.6, noBond: true, act: 'cr_grind',
    show: s => vizier(s) && ((s.flags.dq || {}).boy >= 2) && (!((s.flags.dq || {}).boy >= 4) || stayed(s)) },
  { id: 'dqPoti', name: '온의 제사장 보디베라', look: look('priest', { collar: 0xe0b040, collar2: 0x2a5aa0 }), x: ON[0] + 3, z: ON[1] + 8, face: Math.PI, talkR: 2.8, noBond: true,
    show: s => vizier(s) && ((s.flags.dq || {}).on >= 1) },
  { id: 'dqClerk', name: '곳간 서기 네페르', look: look('scribe'), x: GRAN[0] + 4, z: GRAN[1] + 5, face: -2.4, talkR: 2.6, noBond: true,
    show: s => vizier(s) && !!(s.built && s.built.granA), chat: ['오늘 들어온 자루가 몇인지 적고 있습니다.', '장부가 맞아야 마음이 놓이지요.'] },
  { id: 'dqW1', name: '짐꾼 바키', look: look('farmer', { skin: 0x8a5a34 }), x: GRAN[0] - 3, z: GRAN[1] + 6, face: 0.8, talkR: 2.4, noBond: true, act: 'carry',
    show: s => vizier(s) && ((s.flags.dq || {}).sack >= 1) },
  { id: 'dqW2', name: '짐꾼 세티', look: look('farmer', { skin: 0xa06a40, hairStyle: 'bald' }), x: GRAN[0] + 7, z: GRAN[1] - 2, face: -1.2, talkR: 2.4, noBond: true,
    show: s => vizier(s) && ((s.flags.dq || {}).sack >= 1) && !jailed(s), chat: ['자루가 가벼우면 어깨가 먼저 압니다.', '메레트네 막내가 저를 보면 자루 아저씨라고 부릅니다.'] },
  { id: 'dqWidow', name: '과부 메레트', look: look('woman', { top: 0x9a8a72, collar: 0x6a5a48 }), x: WIDOW[0], z: WIDOW[1], face: 2.6, talkR: 2.6, noBond: true, act: 'sitg',
    show: s => vizier(s) && ((s.flags.dq || {}).sack >= 3) },
  { id: 'dqWidowKid', name: '메레트의 아이', look: look('cowboy'), scale: 0.6, x: WIDOW[0] + 1.2, z: WIDOW[1] + 0.6, face: 2.2, noTalk: true, noBond: true,
    show: s => vizier(s) && ((s.flags.dq || {}).sack >= 3) },
  { id: 'dqReuben', name: '르우벤', look: look('reuben'), x: PIT.x + 2.6, z: PIT.z + 1.4, face: -2, talkR: 2.8, noBond: true,
    show: s => s.step === 'j_end' && (s.flags.dq || {}).pit === 1 }
);

// ------------------------------------------------------------------ ① 르우벤의 빈 구덩이
QS.dq_pit = { giver: 'reuben', title: '르우벤의 빈 구덩이', when: s => s.step === 'j_end' && !!s.q.goshen && s.side && s.side.done && s.side.done.g_lamb !== undefined,
  offer: ['요셉아… 요즘도 그 꿈을 꾼다. 도단의 그 구덩이, 내가 밤에 돌아가 보니 비어 있던 그 구덩이.',
    '가나안 길이 다시 열렸다지. 한 번만… 나와 함께 그 자리에 가 주겠느냐? 내가 먼저 가 있으마. 도단 들판, 북쪽 길 끝이다.'],
  start(s) { F().pit = 1; },
  obj: [{ t: '도단의 그 구덩이에서 르우벤 만나기', ok: s => (F().pit | 0) >= 2 }],
  loc: s => (F().pit | 0) < 2 ? { x: PIT.x + 2, z: PIT.z + 1 } : null,
  prog: s => (F().pit | 0) < 2 ? '도단 들판 북쪽, 그 구덩이다. 거기서 기다리마.' : '돌아왔구나. 이리 와 앉거라.',
  done: s => { const w = F().pitWay; const end = w === 'fill' ? [L('reuben', '그 구덩이에 돌을 채우고 오니, 이상하게 밤이 짧아졌다. 꿈에서도 이젠 비어 있지 않구나.', 'tender')]
      : w === 'down' ? [L('reuben', '네가 그 바닥에 서서 나를 올려다볼 때… 스무 해 전 그 눈을 다시 봤다. 그런데 이번엔 웃고 있더구나.', 'cry')]
      : [L('reuben', '그 자리에서 네가 드린 기도를 오래 생각했다. 나를 위해 기도하는 아우라니.', 'tender')];
    return end.concat([L('reuben', '아버지께도 말씀드렸다. 그 옷을 들고 가던 날 내가 무엇을 했는지 다. …아버지가 내 머리에 손을 얹으시더라.', 'cry'), J('형님, 이제 그 구덩이는 비어 있어도 괜찮아요. 제가 여기 있잖아요.', 'tender'),
      T('「르우벤이 돌아와서 구덩이에 이르러 본즉 거기 요셉이 없는지라 옷을 찢고」(창 37:29). 스무 해 넘게 찢겨 있던 마음이 오늘 조금 꿰매졌습니다.')]); },
  finish(s) { F().pit = 3; }, reward: { silver: 12, insight: 2, heart: 1 } };
function pitScene() { const f = F(); f.pit = 1.5; const r = Game.npc('dqReuben'); if (r) { r.face = Math.atan2(P().x - r.x, P().z - r.z); r.talking = true; }
  narr([{ kick: '창세기 37:21–24', title: '도단의 구덩이', t: '그가 요셉을 그들의 손에서 구원하여 그 아비에게로 돌리려 함이었더라… 그를 잡아 구덩이에 던지니 그 구덩이는 빈 것이라 그 속에 물이 없었더라.', ref: '창세기 37:22–24' }],
    () => say([L('reuben', '여기다. 이 돌, 이 마른 흙… 하나도 안 변했구나.', 'sad'), L('reuben', '나는 너를 살리려고 이 구덩이를 말했다. 밤에 와서 꺼내 아버지께 데려가려고. 그런데 내가 양 떼를 보러 간 사이에…', 'cry'),
      L('reuben', '돌아와 보니 비어 있었다. 내가 옷을 찢으며 소리쳤지. 「아이가 없도다. 나는, 나는 어디로 갈까」(창 37:30). 그 뒤로 스무 해, 나는 이 구덩이 옆에서 산 것 같다.', 'cry'),
      { n: '요셉', t: '(르우벤 형님에게 무엇을 해 줄까?)', choices: [
        { t: '"형님, 우리 이 구덩이를 함께 메워요."', then: () => { f.pitWay = 'fill'; }, lines: [T('두 형제는 들에서 돌을 날라 구덩이에 하나씩 넣었습니다. 해가 기울 무렵, 구덩이는 반쯤 메워졌습니다.'), L('reuben', '…돌 하나 넣을 때마다 숨이 하나씩 쉬어지는구나.', 'tender')] },
        { t: '(구덩이 안으로 내려가 형님을 올려다본다)', then: () => { f.pitWay = 'down'; }, lines: [T('요셉은 구덩이 바닥에 내려가 섰습니다. 스무 해 전처럼 위를 올려다보니, 구덩이 가장자리에 르우벤의 얼굴이 보였습니다.'), J('형님, 저 여기 있어요. 이번엔 형님이 와 주셨네요.', 'tender'), L('reuben', '(손을 뻗으며) 잡아라, 요셉아. 이번엔 내가 꺼낸다.', 'cry')] },
        { t: '"형님을 위해 여기서 기도할게요."', then: () => { f.pitWay = 'pray'; P().emote = { k: 'pray', t: 0, dur: 4 }; }, lines: [J('하나님, 이 구덩이를 기억하시는 분이시여. 형님의 밤을 거두어 주세요. 그날 저를 살리려던 형님의 마음을 기억해 주세요.', 'tender'), L('reuben', '…아멘. (오래 고개를 숙이고 있다)', 'cry')] }] },
      L('reuben', '이제 돌아가자, 아우야. 고센까지 같이 걷자. 이야기는 집에 가서 마저 하자.', 'tender')], () => { fin('dqReuben'); f.pit = 2; G.UI.quest(); pop('구덩이 앞에서', '고센으로 돌아가 르우벤과 이야기해요', 'star'); })); }

// ------------------------------------------------------------------ ② 장터의 히브리 소년
QS.dq_boy = { giver: 'dqBoy', title: '장터의 히브리 소년', when: s => vizier(s),
  offer: S => [{ n: '묶인 히브리 소년', t: '(줄에 묶인 채 고개를 들고, 히브리 말로) …물… 물 좀 주세요…', e: 'weary' }, T('요셉이 걸음을 멈췄어요. 고향 말이었어요.'),
    J('(히브리 말로) 얘야, 이름이 뭐니? 어디서 왔니?', 'tender'), { n: '묶인 히브리 소년', t: '…엘리압이에요. 브엘세바 근처에 비가 안 와서, 어머니랑 같이 팔려 왔어요. 어머니는 어제 다른 사람이 데려갔어요…', e: 'cry' }],
  start(s) { F().boy = 1; },
  obj: [{ t: '노예 상인 하르웨와 이야기하기', ok: s => (F().boy | 0) >= 2 }, { t: '남쪽 마을에서 엘리압의 어머니 찾기', ok: s => (F().boy | 0) >= 3 }],
  loc: s => { const b = F().boy | 0; return b < 2 ? { x: MARKET[0] + 6, z: MARKET[1] + 3.6 } : b < 3 ? { x: SOUTH[0] - 3, z: SOUTH[1] + 2 } : null; },
  prog: s => (F().boy | 0) < 2 ? { n: '묶인 히브리 소년', t: '(상인 쪽을 겁먹은 눈으로 본다)', e: 'fear' } : (F().boy | 0) < 3 ? { n: '엘리압', t: '어머니는 남쪽 마을에 계신대요… 꼭 찾아 주세요.', e: 'sad' } : { n: '엘리압', t: '총리님!', e: 'happy' },
  done: s => [{ n: '엘리압', t: '(어머니 치마폭에 매달려) 총리님… 어머니를 찾아 주셔서 고맙습니다.', e: 'cry' }, L('dqMother', '나리, 우리 같은 사람을 위해 이 먼 길을… 나리도 히브리 사람이라 들었습니다.', 'cry'),
    T('요셉은 아이의 손목에 남은 줄 자국을 한참 보았어요. 요셉도 열일곱 살에 이 땅으로 끌려와 팔렸어요.'),
    { n: '요셉', t: '(두 사람의 앞날을 어떻게 할까?)', choices: [dry() ? { t: '"이 마을에서 흉년을 넘겨요. 비가 오면 제일 먼저 고향으로 보내 드릴게요."', then: () => { F().boyWay = 'later'; }, lines: [L('dqMother', '비가 오면요… 네, 나리. 그때까지 놀지 않고 베를 짜겠습니다.', 'tender'), { n: '엘리압', t: '그럼 이 줄은 그때까지 여기서 쓸래요. 이 마을 두레박줄도 짧거든요!', e: 'happy' }] }
        : !after('g7_goshen') ? { t: '"고향 쪽으로 가는 상단에 자리를 얻어 줄게요. 길양식도 함께 실어요."', then: () => { F().boyWay = 'home'; }, lines: [L('dqMother', '지난달에 그쪽에 비가 왔다는 말은 들었습니다. …우물에 물이 돌아왔을까요?', 'sad'), { n: '엘리압', t: '줄이 짧으면 이으면 돼요. 제가 줄을 챙겨 뒀잖아요!', e: 'happy' }, T('이튿날 새벽, 두 사람은 상단을 따라 길을 떠났어요. 엘리압은 낙타 위에서 보이지 않을 때까지 손을 흔들었어요.')] }
        : { t: '"고센에 우리 히브리 사람들이 살고 있어요. 거기로 가세요."', then: () => { F().boyWay = 'goshen'; }, lines: [L('dqMother', '고센… 우리 말을 하는 사람들 곁에서 살 수 있다니요.', 'happy'), T('엘리압과 어머니는 고센으로 떠났어요. 훗날 고센의 아이들 가운데 엘리압이라는 목동이 있었다고 해요.')] },
      { t: '"이 마을 베 짜는 집에서 품삯을 받으며 자유롭게 일하세요."', then: () => { F().boyWay = 'south'; }, lines: [L('dqMother', '종이 아니라 품꾼으로요? …네, 나리. 제 손으로 엘리압을 먹이겠습니다.', 'tender'), { n: '엘리압', t: '그럼 이 줄도 여기서 쓸래요. 이 마을 두레박줄이 짧아서 다들 엎드려서 물을 길어요!', e: 'happy' }] }] }],
  finish(s) { F().boy = 4; F().boyDay = s.day; }, reward: { insight: 2, items: { flower: 1 } } };
function haggle() { const s = S(), f = F(); say([L('dqTrader', '아, 총리님! 이 히브리 아이 말씀이십니까? 튼튼하고 말도 잘 듣습니다. 은 서른이면 드리지요.', 'happy'),
  { n: '요셉', t: `(가진 은 ${s.silver})`, choices: [
    { t: s.silver >= 30 ? '"은 서른을 치르겠어요. 이 아이는 오늘부터 자유예요."' : '"은 서른을 치르겠어요." (은이 모자라요)', then: () => { if (s.silver < 30) { setTimeout(() => say([T('은이 모자라요. 곡식 자루로도 치를 수 있어요.')], () => fin('dqTrader')), 30); return; } Game.silver(-30); free('silver'); } },
    { t: Game.have('grain', 2) ? '"곡식 자루 둘로 치르겠어요. 은보다 쓸모 있을 거예요."' : '"곡식 자루로 치르겠어요." (곡식 자루 2개가 필요해요)', then: () => { if (!Game.have('grain', 2)) { setTimeout(() => say([T('곡식 자루가 모자라요. 곳간이나 장터에서 구할 수 있어요.')], () => fin('dqTrader')), 30); return; } Game.take('grain', 2); free('grain'); } },
    { t: '"이 아이를 판 값은 누가 받았어요?" (따져 묻는다)', then: () => setTimeout(() => say([L('dqTrader', '…굶다 못해 제 발로 온 어미와 아이입니다, 총리님. 저도 값을 치르고 샀습니다. 데려가시려면 값을 치르시지요.', 'cold'), T('애굽 법으로는 상인의 말이 맞아요. 값을 치르면 소년은 자유예요.')], () => haggle()), 30) }] }], null);
  function free(how) { f.boy = 2; sfx('coins'); setTimeout(() => say([L('dqTrader', how === 'grain' ? '곡식 두 자루라… 아주 후하십니다. 가거라, 꼬마야.' : '거래 끝! 가거라, 꼬마야.', 'happy'), T('요셉이 소년의 줄을 손수 풀었어요. 엘리압은 떨어진 줄을 주워 둘둘 감더니 허리춤에 찼어요.'), { n: '엘리압', t: '튼튼한 줄이잖아요. 우물에 쓸 수 있어요.' },
    { n: '엘리압', t: '…저 이제 어디로 가요?', e: 'fear' }, J('남쪽 마을로 가자. 네 어머니를 데려간 사람이 그 마을 사람이래.', 'tender')],
    () => { fin('dqTrader'); fin('dqBoy'); const b = Game.npc('dqBoy'); if (b) { b.d.x = SOUTH[0] - 1.8; b.d.z = SOUTH[1] + 3.4; b.x = b.d.x; b.z = b.d.z; b.face = b.homeFace = 0.4; } G.UI.quest(); pop('엘리압이 자유가 되었어요', '남쪽 마을에서 어머니를 찾아요', 'star'); }), 40); } }
function mother() { const f = F(); if ((f.boy | 0) !== 2) { say([L('dqMother', (f.boy | 0) > 2 ? '엘리압이 옆에서 실을 감아 주니 베가 두 배로 빨리 짜입니다. …엉킨 걸 푸는 데 그만큼 더 걸리지만요.' : '(베를 짜며) …', 'tender')], () => fin('dqMother')); return; }
  say([L('dqMother', '(고개를 들지 않고) 나리, 이 베는 저녁까지 끝내겠습니다. 손이 느린 게 아니라… 실이 자꾸 안 보여서요.', 'sad'), J('브엘세바에서 온 아다예요?')], () => meetFilm(() => { fin('dqMother'); f.boy = 3; G.UI.quest(); pop('어머니를 찾았어요', '엘리압에게 말을 걸어요', 'star'); })); }
/* 분위기 · 감동(말 없는 짧은 장면): 베틀 앞의 어머니는 발소리에도 고개를 들지 않아요. 아이가 달려와 안기고, 요셉은 돌아서서 둘만의 시간을 비켜 줘요 */
function meetFilm(done) { const m = Game.npc('dqMother'), b = Game.npc('dqBoy'), p = P(), W = Game.W(); if (!m || !b || !m.vis || !b.vis || !(G.Cine && G.Cine.play)) { done(); return; }
  const a = 0.6, M = [SOUTH[0] - 3, SOUTH[1] + 3], at = (fw, o) => [M[0] + Math.sin(a) * fw + Math.cos(a) * o, M[1] + Math.cos(a) * fw - Math.sin(a) * o], up = (q, h) => [q[0], W.heightAt(q[0], q[1]) + h, q[1]];
  const put1 = (n, q, face, act) => { n.walk = null; n.wander = null; n.emote = null; n.talking = false; Game.npcTo(n.id, q[0], q[1], face); n.face = n.homeFace = face; n.act = act || null; if (n.rig) n.rig.cut = 1; };
  const J0 = at(3.1, 2.3), B0 = at(7.2, 0.3), B1 = at(0.72, 0.02); const MH = at(0.22, 0), BH = at(0.48, 0.04); let ran = 0, held = 0; Game.npcFollow('dqBoy', false);
  const hug = () => { if (held) return; held = 1; put1(m, MH, a, 'dqHold'); put1(b, BH, a + Math.PI, 'hug'); }, hold = () => { m.face = a; b.face = a + Math.PI; m.x = MH[0]; m.z = MH[1]; b.x = BH[0]; b.z = BH[1]; };
  const run = (G.EgyptQ && G.EgyptQ.sideFilm) || ((s, e) => G.Cine.play(s, e));
  run([
    { fn: () => { Game.teleport(J0[0], J0[1], Math.atan2(M[0] - J0[0], M[1] - J0[1])); p.emote = null; put1(m, M, a + Math.PI, 'cr_grind'); put1(b, B0, a + Math.PI); }, cam: up(at(9.6, -0.5), 1.25), cam2: up(at(9.0, -0.4), 1.2), look: up(at(2.5, 0.35), 0.75), fov: 0.72, dur: 3.6, min: 1.4, cut: true, keepFrame: true, music: 'j_hope',
      each: t => { if (t > 1.5 && !ran) { ran = 1; Game.npcWalk('dqBoy', B1[0], B1[1], null, 3.3); } } },
    { fn: () => { put1(b, at(4.6, 0.25), a + Math.PI); Game.npcWalk('dqBoy', B1[0], B1[1], null, 2.6); }, cam: up(at(-2.5, -0.75), 0.95), cam2: up(at(-2.3, -0.7), 0.95), look: up(at(0.2, 0.05), 0.82), fov: 0.72, dur: 2.0, min: 0.9, cut: true, keepFrame: true, each: t => { if (t > 1.0) { m.act = 'kneelRest'; const d = G.angDiff(m.face, a); m.face = m.homeFace = m.face + d * 0.12; } } },
    { fn: hug, cam: up(at(0.6, 3.1), 1.0), cam2: up(at(0.5, 2.6), 0.95), look: up(at(0.5, 0), 0.7), fov: 0.66, dur: 5.0, min: 2, cut: true, keepFrame: true, each: hold },
    { fn: () => { hug(); Game.teleport(J0[0], J0[1], a + 0.2); }, cam: up(at(6.4, 3.5), 1.5), cam2: up(at(6.1, 3.4), 1.45), look: up(at(2.2, 1.6), 1.05), fov: 0.72, dur: 3.6, min: 1.4, cut: true, keepFrame: true, each: hold },
    { fn: () => { hug(); Game.teleport(J0[0], J0[1], Math.atan2(M[0] - J0[0], M[1] - J0[1])); }, cam: up(at(7.4, 1.6), 1.9), look: up(at(1.6, 1.75), 0.9), fov: 0.95, dur: 1.4, min: 0.6, cut: true, home: true, each: hold }
  ], () => { hug(); m.act = null; b.act = null; put1(m, M, a, null); put1(b, at(0.45, -0.8), a + 0.3, null); done(); }); }
/* 꿇어앉아 품에 안기: 두 손이 아이의 등을 감싸요 */
{ const M0 = G.Motion, H = G.Human; if (M0 && M0._ && H && H.reach) { const { B, P: POSE, add } = M0._; POSE.dqHold = (rig, p, t) => { POSE.kneelRest(rig, p, t, {}); add(rig, B.chest, 0.12 + 0.012 * Math.sin(t * 1.9), 0, 0, 1); add(rig, B.head, 0.16, 0.1, 0.16, 1); H.reach(rig, 'L', 'w', [0.08, 0.68, 0.34], 1); H.reach(rig, 'R', 'w', [-0.07, 0.86 + 0.02 * Math.sin(t * 1.9), 0.34], 1); }; if (M0.HOLD_IK_OFF) M0.HOLD_IK_OFF.add('dqHold'); } }
/* 남는 것: 아다의 땅 베틀 · 우물 곁에 놓인 엘리압의 줄과 두레박 · 떠난 뒤에 오는 편지 */
if (G.Depth) { const Dp = G.Depth;
  Dp.after('dq_boy', { who: 'dqBoy', days: 3, hail: '총리님! 이 줄 기억나세요?', when: s => stayed(s),
    lines: ['저 묶었던 줄이요! 두레박줄에 이었어요. 한 뼘이 모자라서 다들 엎드려서 길었거든요.', '이제 할머니도 서서 길어요. 아침마다 저한테 고맙대요. 줄한테 고마워해야 하는데!', { n: '요셉', t: '(뭐라고 할까?)' }],
    ask: { k: 'rope', opts: [{ t: '매듭이 아주 단단하구나. 누가 가르쳐 줬니?', v: 'knot', r: ['어머니요! 베 짤 때 실 잇는 매듭이래요. 당기면 당길수록 안 풀려요.'] }, { t: '나도 한번 길어 봐도 되니?', v: 'draw', r: ['네! 천천히 당기세요. …와, 총리님도 물 긷는 거 잘하시네요?'] }] },
    tale: '엘리압을 묶었던 줄은 남쪽 마을 우물의 두레박줄이 되었어요.' });
  Dp.word('dq_boy', ['south'], r => ({ adult: stayed(S()) ? ['아다가 짠 베는 가장자리가 반듯해요. 저녁마다 아들이 옆에서 실을 감아요. 반은 엉키지만요.', '우물 줄이 길어졌어요. 이제 무릎에 흙 안 묻히고 물을 길어요.'] : ['아다네가 떠나면서 짜던 베를 마저 끝내 놓고 갔어요. 밤을 새웠더라고요.', '그 꼬마가 떠나던 날 낙타 위에서 어찌나 손을 흔들던지, 저도 팔이 아프도록 흔들었어요.'], kid: stayed(S()) ? '엘리압은 물에 들어가면 코부터 잡아요!' : '엘리압이 저한테 매듭 묶는 법을 가르쳐 주고 갔어요. 이거 봐요!' }));
  Dp.tale('dq_boy', r => '장터에 묶여 있던 히브리 소년 엘리압에게 물을 떠다 주고, 값을 치러 줄을 풀어 주었어요. 어머니 아다는 남쪽 마을에서 실이 안 보일 만큼 울면서 베를 짜고 있었어요. ' + (stayed(S()) ? '두 사람은 남쪽 마을에 남았고, 아이를 묶었던 줄은 우물의 두레박줄이 되었어요.' : '두 사람은 다시 길을 떠났어요. 아이를 묶었던 줄도 허리춤에 차고요.')); }
function boyPost(s) { const f = s.flags.dq; if (!f || f.boyPost || f.boyWay !== 'home' || (f.boy | 0) < 4 || s.day - (f.boyDay || 0) < 6 || !G.Letters || !G.Letters.send) return; f.boyPost = 1;
  G.Letters.send('엘리압', '총리님께!\n우물에 물이 돌아왔어요! 그런데 전보다 깊어서 두레박이 안 닿았어요. 그래서 제 줄을 이었더니 딱 닿았어요. 진짜로 딱이요!\n어머니는 첫 물을 길어서 마시지도 않고 한참 들여다보기만 했어요.\n글씨는 상인 아저씨가 써 줬어요. 줄은 제가 그렸어요. — 엘리압', { dates: 2 }); }
let LOOM = null, ROPE = null; const LMT = G.m4(), RMT = G.m4();
function boyProps(list, s) { const f = s.flags.dq, k = f.boy | 0; if (k < 2 || Math.hypot(P().x - SOUTH[0], P().z - SOUTH[1]) > 55) return; const W = Game.W();
  if (!LOOM) { const g = new G.GB(911); for (const x of [-0.42, 0.42]) for (const z of [-0.62, 0.62]) g.cyl(0.022, 0.03, 0.26, 7, { at: [x, 0.11, z], c: 0x6a4a30 }); for (const z of [-0.6, 0.6]) g.cyl(0.03, 0.03, 0.96, 8, { at: [0, 0.16, z], rz: Math.PI / 2, c: 0x8a6440 }); for (let i = 0; i < 15; i++) g.box(0.008, 0.006, 1.2, { at: [-0.35 + i * 0.05, 0.175, 0], c: 0xf0e6cc, ol: 0 }); g.box(0.74, 0.012, 0.52, { at: [0, 0.182, 0.33], c: 0xe4d4b0, j: 0.03 }); for (const z of [0.16, 0.3, 0.44]) g.box(0.74, 0.014, 0.035, { at: [0, 0.184, z], c: 0x9a4a3a, ol: 0 }); g.cyl(0.018, 0.018, 0.9, 7, { at: [0, 0.215, -0.02], rz: Math.PI / 2, c: 0x7a5636 }); LOOM = G.R.mesh(g); }
  const x = SOUTH[0] - 3 - Math.sin(0.6) * 0.98, z = SOUTH[1] + 3 - Math.cos(0.6) * 0.98; G.m4trs(LMT, x, W.heightAt(x, z), z, 0.6, 0, 0, 1, 1, 1); list.push({ mesh: LOOM, m: LMT, outline: true });
  if (k >= 4 && stayed(s)) { if (!ROPE) { const g = new G.GB(913); for (let r = 0; r < 4; r++) for (let i = 0; i < 14; i++) { const t = i / 14 * Math.PI * 2, R0 = 0.17 - r * 0.012; g.cyl(0.016, 0.016, R0 * 0.47, 5, { at: [Math.cos(t) * R0 - 0.34, 0.02 + r * 0.028, Math.sin(t) * R0], ry: -t, rx: Math.PI / 2, c: r % 2 ? 0xb89a68 : 0xa88a5a, ol: 0 }); } g.lathe([[0.001, 0], [0.13, 0.01], [0.17, 0.12], [0.16, 0.26], [0.145, 0.26], [0.13, 0.05]], 14, { at: [0.08, 0, 0], c: 0x8a5a38, ds: true }); g.cyl(0.012, 0.012, 0.32, 6, { at: [0.08, 0.27, 0], rz: Math.PI / 2, c: 0xb89a68 }); ROPE = G.R.mesh(g); }
    const rx = -145 - 0.95, rz = 128 + 1.25; G.m4trs(RMT, rx, W.heightAt(rx, rz), rz, 0.4, 0, 0, 1, 1, 1); list.push({ mesh: ROPE, m: RMT, outline: true }); } }

// ------------------------------------------------------------------ ③ 온 신전의 물음
QS.dq_on = { giver: 'asenath', title: '온 신전의 물음', when: s => vizier(s),
  offer: ['여보, 아버지께서 당신을 한번 뵙고 싶어 하세요. 온의 신전에서요.', '아버지는 평생 하늘의 해를 섬긴 제사장이에요. 그런데 당신이 바로의 꿈을 푼 뒤로 밤마다 같은 걸 물으세요. 「왜 우리 신들은 그 꿈을 몰랐을까」 하고요.', '…아버지와 이야기해 주시겠어요?'],
  start(s) { F().on = 1; },
  obj: [{ t: '온의 신전에서 제사장 보디베라 만나기', ok: s => (F().on | 0) >= 2 }],
  loc: s => (F().on | 0) < 2 ? { x: ON[0] + 3, z: ON[1] + 6.6 } : null,
  prog: s => (F().on | 0) < 2 ? '아버지는 온의 신전 앞뜰에 계실 거예요.' : '아버지와 무슨 이야기를 나누셨어요?',
  done: s => { const w = F().onWay; return [L('asenath', '아버지가 오늘 편지를 보내셨어요. 「네 남편은 자기를 높이지 않더구나」라고요.', 'tender'),
    w === 'humble' ? L('asenath', '아버지는 평생 「내가 안다」고 말하는 사람들만 보셨대요. 「내가 아니라」고 말하는 사람은 처음이라고.', 'awe') : L('asenath', '아버지가 그러셨어요. 당신은 많은 걸 알지만, 그 앎이 어디서 오는지 아는 사람이라고.', 'tender'),
    L('asenath', '그리고 이걸 므낫세와 에브라임에게 주라고 하셨어요. 아버지가 젊을 때 지니던 청금석이래요.', 'happy'),
    J('고맙게 받겠어요. 아이들에게 외할아버지 이야기를 해 주어야겠네요.', 'tender')]; },
  finish(s) { F().on = 3; }, reward: { insight: 2, items: { lapis: 1 } } };
function poti() { const f = F(); if ((f.on | 0) !== 1) { say([L('dqPoti', (f.on | 0) >= 2 ? '해는 날마다 뜨지. 그런데 그 해를 뜨게 하는 이가 따로 있다는 말을, 요즘 자주 생각해요.' : '…총리시군요.', 'tender')], () => fin('dqPoti')); return; }
  say([L('dqPoti', '오셨어요, 사위. (앞뜰의 오벨리스크를 바라보며) 나는 사십 년을 이 신전에서 해를 섬겼어요. 해 뜨는 시각, 별이 도는 길, 나일이 부는 날까지 다 적었지.', ''),
    L('dqPoti', '그런데 바로의 꿈 앞에서 우리는 아무 말도 못 했어요. 애굽의 모든 술객과 현인이. 그런데 옥에서 나온 히브리 청년이 풀었지.', 'awe'),
    L('dqPoti', '묻고 싶어요. 그대는 어떻게 그 꿈을 알았어요? 그대의 지혜요, 그대 신의 뜻이에요?', ''),
    { n: '요셉', t: '(무엇이라 답할까?)', choices: [
      { t: '「이는 내게 있는 것이 아니라 하나님이 바로에게 평안한 대답을 하시리이다.」 (창 41:16)', then: () => { f.onWay = 'humble'; }, lines: [L('dqPoti', '…내게 있는 것이 아니라. (한참 말이 없다가) 이 신전의 사람들은 모두 「내가 안다」고 해요. 그대는 「내게 있는 것이 아니라」고 하는군요.', 'awe')] },
      { t: '"나도 꿈이 무엇인지 처음엔 몰랐어요. 구덩이에서도, 옥에서도 기다렸을 뿐이에요."', then: () => { f.onWay = 'wait'; }, lines: [L('dqPoti', '기다렸다… 우리는 별을 재고 물을 재며 신들을 재촉했어요. 기다린 적은 없었네요.', 'tender')] },
      { t: '"내 지혜로 풀었어요."', then: () => { f.onWay = 'proud'; }, lines: [T('요셉은 말을 꺼내려다 멈췄습니다. 그것은 사실이 아니었습니다.'), J('…아니오. 다시 말하겠소. 해석은 하나님께 있소(창 40:8). 나는 들은 것을 전했을 뿐이오.', 'tender'), L('dqPoti', '말을 고치는 총리라니. 허허, 그것도 처음 봐요.', 'happy')] }] },
    L('dqPoti', '나는 이 신전의 제사장이고, 내일도 해에게 향을 올릴 것이에요. 그러나 그대가 섬기는 분의 이름은 잊지 않겠어요. 내 딸의 남편이 섬기는 분이니.', ''),
    L('dqPoti', '돌아가세요. 아스낫에게 편지를 보내겠어요.', 'tender')], () => { fin('dqPoti'); f.on = 2; G.UI.quest(); pop('제사장과 이야기했어요', '아스낫에게 돌아가요', 'star'); }); }

// ------------------------------------------------------------------ ④ 모자란 곡식 자루
QS.dq_sack = { giver: 'dqClerk', title: '모자란 곡식 자루', when: s => vizier(s) && !!(s.built && s.built.granA),
  offer: ['총리님, 송구합니다. 사흘째 장부와 곳간의 자루 수가 맞지 않습니다. 하루에 한 자루씩 모자랍니다.', '짐꾼들을 다 옥에 넣으라는 말도 나오는데… 저는 누가 그랬는지도 모른 채 사람을 벌하고 싶지 않습니다. 총리님께서 살펴봐 주시겠습니까?'],
  start(s) { F().sack = 0; F().w1 = 0; F().w2 = 0; },
  obj: [{ t: '곳간 안에서 자루 세어 보기', ok: s => (F().sack | 0) >= 1 }, { t: '짐꾼 바키와 세티에게 묻기', ok: s => !!(F().w1 && F().w2) }, { t: '흘린 낟알 따라가기', ok: s => (F().sack | 0) >= 3 }, { t: '낟알 끝의 집 사람과 이야기하기', ok: s => (F().sack | 0) >= 4 }],
  loc: s => { const f = F(), k = f.sack | 0; return k < 1 ? { x: GRAN[0], z: GRAN[1] + 3 } : !(f.w1 && f.w2) ? (f.w1 ? { x: GRAN[0] + 7, z: GRAN[1] - 2 } : { x: GRAN[0] - 3, z: GRAN[1] + 6 }) : k < 3 ? { x: GRAN[0] + 9, z: GRAN[1] + 9 } : k < 4 ? { x: WIDOW[0], z: WIDOW[1] } : null; },
  prog: s => (F().sack | 0) < 4 ? '무엇이든 알아내시면 말씀해 주십시오.' : '…누구였습니까, 총리님?',
  done: s => [L('dqClerk', '세티였군요… 이 곳간에서 제일 성실한 짐꾼인데. 법대로라면 곡식 도둑은 옥으로 갑니다. 어떻게 할까요?', 'sad'),
    { n: '요셉', t: '(어떻게 처리할까?)', choices: [
      { t: '"법대로 하세요. 그리고 메레트의 아이들은 내 집에서 먹일게요."', then: () => { F().sackWay = 'law'; }, lines: [L('dqClerk', '…분부대로 하겠습니다.', ''), T('세티는 옥으로 갔어요. 요셉은 간수장에게 세티를 잘 대해 달라고 일렀어요.')] },
      { t: '"모자란 자루 값은 내가 치를게요. 세티는 곳간 일을 더 해서 갚게 하세요."', then: () => { F().sackWay = 'pay'; Game.silver(-Math.min(S().silver, 15)); }, lines: [L('dqClerk', '총리님께서 손수…! 세티가 들으면 평생 이 곳간을 지킬 겁니다.', 'awe'), L('dqW2', '(뒤에서 듣고 무릎을 꿇으며) 총리님… 이 은혜를 갚을 때까지 한 톨도 흘리지 않겠습니다.', 'cry')] },
      { t: '"곳간 문 앞에서 과부와 고아에게 곡식을 나누는 날을 정합시다."', then: () => { F().sackWay = 'gate'; }, lines: [L('dqClerk', '나누는 날을…? 훔칠 까닭이 없게 만드시는군요.', 'awe'), T('그달부터 성읍 곳간 앞에는 이레마다 과부와 고아에게 곡식을 나누는 날이 생겼어요. 세티는 그 줄을 세우는 일을 맡았어요.'), L('dqClerk', '장부에 새 줄을 하나 만들겠습니다. 「나눔」이라고요.', 'happy')] }] }],
  finish(s) { F().sack = 5; if (F().sackWay === 'gate') setTimeout(() => shareFilm(), 900); }, reward: { insight: 2, silver: 6 } };
/* 곳간 앞 나눔날: 세티가 되를 들고, 메레트와 아이가 줄 맨 앞에 서요. 되와 자루는 그 자리에 남아요 */
const SHARE = [GRAN[0] + 1.2, GRAN[1] + 8.4];
function shareFilm(done) { const w2 = Game.npc('dqW2'), W = Game.W(), go = () => done && done(); if (!w2 || !w2.vis || !(G.Cine && G.Cine.play) || G.Cine.on || G.UI.busy()) { go(); return; }
  const kd = EP.npcs.find(d => d.id === 'dqWidowKid'), wd = EP.npcs.find(d => d.id === 'dqWidow'), ow = EP.npcs.find(d => d.id === 'dqW1'), IDS = [], add = (id, d, q, f, sc) => { if (Game.npc(id)) Game.removeNPC(id); Game.spawnNPC({ id, name: d.name, look: d.look, scale: sc || d.scale || 1, x: q[0], z: q[1], face: f, noTalk: true, noTag: true, noBond: true }); IDS.push(id); }, X = SHARE[0], Z = SHARE[1], y0 = W.heightAt(X + 0.6, Z + 4.6) /* (an awning hangs over part of it: heightAt there is its roof) */, up = (x, z, h) => [x, y0 + h, z];
  const put1 = (n, q, f, act) => { n.walk = n.wander = null; n.emote = null; Game.npcTo(n.id, q[0], q[1], f); n.face = n.homeFace = f; n.act = act || null; if (n.rig) n.rig.cut = 1; };
  const run = (G.EgyptQ && G.EgyptQ.sideFilm) || ((s, e) => G.Cine.play(s, e)); let gave = 0;
  const set = () => { put1(w2, [X - 0.6, Z], Math.PI / 2); w2.d.x = X - 0.6; w2.d.z = Z; add('shW', wd, [X + 0.66, Z], -Math.PI / 2); add('shK', kd, [X + 0.8, Z + 0.62], -Math.PI / 2 - 0.2); add('shA', Object.assign({}, ow, { look: look('woman', { top: 0x7a6a8a }) }), [X + 2.0, Z + 0.1], -Math.PI / 2); add('shB', Object.assign({}, ow, { look: look('elder') }), [X + 3.0, Z - 0.1], -Math.PI / 2); Game.teleport(X - 2.4, Z + 3.2, Math.PI * 0.8); P().emote = null; };
  run([
    { fn: set, cam: up(X + 2.4, Z + 6.2, 1.8), cam2: up(X + 1.9, Z + 5.7, 1.65), look: up(X + 0.75, Z, 0.85), fov: 0.98, dur: 3.6, min: 1.4, cut: true, keepFrame: true, music: 'j_hope' },
    { cam: up(X + 0.6, Z + 4.5, 1.35), cam2: up(X + 0.45, Z + 4.15, 1.28), look: up(X + 0.08, Z, 0.85), fov: 0.92, dur: 3.8, min: 1.5, cut: true, keepFrame: true, each: t => { if (t > 0.4 && !gave) { gave = 1; w2.emote = { k: 'handOver', t: 0, dur: 2.4 }; const q = Game.npc('shW'); if (q) q.emote = { k: 'takeTray', t: 0, dur: 2.6 }; G.Audio && G.Audio.sfx('pour', { vol: 0.4 }); } } },
    { fn: () => { const k = Game.npc('shK'); if (k) k.emote = { k: 'wave', t: 0, dur: 2.6 }; }, cam: up(X - 1.5, Z + 1.3, 1.15), cam2: up(X - 1.35, Z + 1.25, 1.1), look: up(X + 0.9, Z + 0.45, 0.72), fov: 0.72, dur: 2.8, min: 1.1, cut: true, keepFrame: true },
    { cam: up(X - 3.6, Z + 6.8, 1.95), look: up(X - 0.8, Z + 1.0, 1.0), fov: 0.95, dur: 1.5, min: 0.6, cut: true, home: true }
  ], () => { setTimeout(() => { for (const id of IDS) { const n = Game.npc(id); if (!n) continue; Game.npcWalk(id, n.x + 9, n.z + 7, () => { if (Game.npc(id) === n) Game.removeNPC(id); }, 1.2); setTimeout(() => { if (Game.npc(id) === n) Game.removeNPC(id); }, 20000); } }, 2500); go(); }); }
if (G.Depth) { const Dp = G.Depth, way = () => (F().sackWay);
  Dp.after('dq_sack', { k: '1', who: 'dqClerk', days: 3, hail: '총리님, 나눔날 장부가 또 안 맞습니다!', when: () => way() === 'gate',
    lines: ['이번엔 자루가 남습니다. 서른 자루를 내놓았는데, 끝나고 세어 보니 한 자루가 더 있었어요.', '이상해서 숨어 지켜봤더니 메레트였습니다. 남의 집 실을 자아 주고 받은 곡식을 한 자루 모아 두고 갔더군요. 더 급한 집이 있을 거라면서요.', { n: '요셉', t: '(뭐라고 할까?)' }],
    ask: { k: 'extra', opts: [{ t: '그래서 장부에는 뭐라고 적었어요?', v: 'book', r: ['…못 적었습니다. 넣을 칸이 없어서요. 그냥 비워 두었습니다. 장부에 빈칸을 두고 웃은 건 처음입니다.'] }, { t: '그 자루는 어느 집에 갔어요?', v: 'home', r: ['세티네요. 요즘 어머니가 편찮으시거든요. 본인은 아직 모릅니다.'] }] },
    tale: '얼마 뒤 나눔날에는 자루가 하나 남았어요. 메레트가 몰래 두고 간 것이었어요.' });
  Dp.after('dq_sack', { k: '2', who: 'dqW2', days: 3, hail: '총리님, 여기 벽 좀 보세요!', when: () => way() === 'pay',
    lines: ['갚을 날을 벽에 금으로 그어 두었습니다. 쉰 개 가운데 일곱 개를 지웠지요.', '그런데 어제 보니 누가 세 개를 더 지워 놨습니다. 바키 손가락에 숯이 묻어 있더라고요.', { n: '요셉', t: '(뭐라고 할까?)' }],
    ask: { k: 'mark', opts: [{ t: '바키한테는 뭐라고 했어요?', v: 'baki', r: ['아무 말도 안 했습니다. 대신 오늘 바키 자루를 하나 더 날랐습니다.'] }, { t: '그럼 이제 마흔 날 남았네요', v: 'forty', r: ['예. …실은 다 갚아도 계속 나오려고요. 메레트네 막내가 저더러 자루 아저씨라고 부르거든요.'] }] },
    tale: '세티가 벽에 그어 둔 갚을 날 가운데 셋은 바키가 몰래 지워 주었어요.' });
  Dp.after('dq_sack', { k: '3', who: 'dqClerk', days: 3, hail: '총리님, 세티 일로 드릴 말씀이 있습니다.', when: () => way() === 'law',
    lines: ['짐꾼들이 돌아가면서 메레트네 오두막을 고치고 있습니다. 시킨 사람은 없어요. 바키가 제일 먼저 올라갔습니다.', '옥에 다녀온 바키가 그러는데, 세티가 첫마디로 묻더랍니다. 아이들은 먹었느냐고요.', { n: '요셉', t: '(어떻게 할까?)' }],
    ask: { k: 'out', opts: [{ t: '세티를 내보내 주세요. 곳간으로 돌아오게 해요', v: 'free', r: ['예, 지금 바로 사람을 보내겠습니다! …실은 세티 자리를 비워 두었습니다. 혹시 몰라서요.'] }, { t: '정한 날은 채우게 하세요. 제가 찾아가 볼게요', v: 'stay', r: ['알겠습니다. 그럼 자리는 비워 두겠습니다. 누가 물으면 주인이 있는 자리라고 하지요.'] }] },
    tale: r => r.out === 'free' ? '세티는 옥에서 나와 비워 둔 제자리로 돌아왔어요.' : '세티의 자리는 날을 채우고 돌아올 때까지 비어 있었어요.' });
  Dp.tale('dq_sack', () => '하루에 한 자루씩 곡식이 모자랐어요. 밤에 뒤를 밟아 보니 짐꾼 세티가 과부 메레트네 오두막 앞에 자루를 놓고 갔어요. 남편을 큰물에 잃고 아이 셋을 키우는 집이었어요. ' + (way() === 'law' ? '세티는 옥으로 갔고, 아이들은 요셉의 집에서 먹였어요.' : way() === 'pay' ? '모자란 값은 요셉이 치르고, 세티는 곳간에서 일해 갚기로 했어요.' : '그 뒤로 곳간 앞에는 이레마다 어려운 집에 곡식을 나누는 날이 생겼어요.')); }
let HUT = null, TUB = null; const HMT = G.m4(), TMT = G.m4();
if (G.Depth && G.Depth.solid) G.Depth.solid(WIDOW[0] - 0.9, WIDOW[1] + 2.0, { r: 1.0 }, { h: 1.8, when: s => ((s.flags.dq || {}).sack | 0) >= 2 });
function sackProps(list, s) { const f = s.flags.dq, k = f.sack | 0, W = Game.W(); if (Math.hypot(P().x - GRAN[0], P().z - GRAN[1]) > 70) return;
  if (k >= 2 && G.env && G.env.booth) { if (!HUT) { const g = new G.GB(919); G.env.booth(g, G.m4(), G.rng(7)); HUT = G.R.mesh(g); } const x = WIDOW[0] - 0.9, z = WIDOW[1] + 2.0; G.m4trs(HMT, x, W.heightAt(x, z), z, 2.75, 0, 0, 0.72, 0.72, 0.72); list.push({ mesh: HUT, m: HMT, outline: true }); }
  if (k >= 5 && f.sackWay === 'gate') { if (!TUB) { const g = new G.GB(921); const sk = (x, z, h) => { g.lathe([[0.001, 0], [0.22, 0.01], [0.27, 0.14], [0.26, h * 0.7], [0.2, h], [0.22, h + 0.03], [0.17, h - 0.02], [0.001, h - 0.03]], 14, { at: [x, 0, z], c: 0xc8ac78, j: 0.05 }); g.sph(0.17, 12, 6, { at: [x, h - 0.02, z], s: [1, 0.35, 1], c: 0xe0bc68, j: 0.1 }); }; sk(0, 0, 0.55); sk(-0.1, -0.62, 0.6); sk(-0.55, -0.75, 0.5); g.lathe([[0.001, 0], [0.09, 0.01], [0.11, 0.1], [0.1, 0.1], [0.08, 0.02]], 12, { at: [0.02, 0.56, 0.02], c: 0x8a5a38, ds: true }); TUB = G.R.mesh(g); }
    G.m4trs(TMT, SHARE[0], W.heightAt(SHARE[0] + 0.6, SHARE[1] + 4.6), SHARE[1] - 0.15, 0, 0, 0, 1, 1, 1); list.push({ mesh: TUB, m: TMT, outline: true }); } }
G.DeepQ = { shareFilm };
function workerTalk(id) { const f = F(); if ((f.sack | 0) < 1) { say([L(id, '(자루를 메고 지나간다) 바쁩니다, 나리.', '')], () => fin(id)); return; }
  if (id === 'dqW1') { say([L('dqW1', '자루요? 저는 아니에요! 맹세해요. 저는 새벽에 와서 해 지면 바로 집에 가요.', 'fear'), L('dqW1', '…그런데 세티는 요즘 해가 지고도 곳간에 남더라고요. 꼼꼼해서 그런가 했는데.', ''),
      { n: '요셉', t: '(무엇을 더 물을까?)', choices: [{ t: '"세티는 어떤 사람이에요?"', lines: [L('dqW1', '좋은 사람이죠. 남쪽 길가에 혼자 아이 셋 키우는 과부 집이 있는데, 거기 지붕도 세티가 고쳐 줬어요.', '')] }, { t: '"고마워요. 그만 가 보세요."' }] }], () => { fin('dqW1'); f.w1 = 1; G.UI.quest(); }); return; }
  say([L('dqW2', '(자루를 내려놓고 허리를 편다) 자루가 모자란다고요? …저도 들었습니다.', ''), L('dqW2', '저는 맡은 자루를 다 날랐습니다. 장부에 하나도 빠짐없이…', 'fear'),
    { n: '요셉', t: '(세티의 눈을 본다)', choices: [{ t: '"그대 손에 낟알이 묻어 있어요."', lines: [L('dqW2', '…곳간 일을 하면 다 묻지요.', 'cold'), T('세티가 눈을 피했어요. 곳간 뒤를 살펴봐요.')] }, { t: '"알겠어요. 수고하세요."', lines: [T('세티가 눈을 피했어요. 곳간 뒤를 살펴봐요.')] }] }], () => { fin('dqW2'); f.w2 = 1; if ((f.sack | 0) < 2) f.sack = 2; G.UI.quest(); }); }
function widow() { const f = F(); if ((f.sack | 0) !== 3) { say([L('dqWidow', (f.sack | 0) > 3 ? '총리님, 아이들이 오늘은 배불리 먹고 잠들었어요.' : '…', 'tender')], () => fin('dqWidow')); return; }
  say([L('dqWidow', '(아이를 끌어안으며) 나리…! 우리는 아무것도 안 했어요.', 'fear'), J('겁내지 마세요. 이 낟알이 곳간에서 여기까지 떨어져 있었어요.', 'tender'),
    L('dqWidow', '(한참 울다가) …세티가 밤마다 자루를 하나씩 놓고 갔어요. 남편이 큰물에 죽은 뒤로 아이들이 사흘을 굶었거든요. 저는 그게 어디서 오는지 묻지 않았어요. 묻고 싶지 않았어요…', 'cry'),
    { n: '요셉', t: '(무엇이라 말할까?)', choices: [{ t: '"아이들 이름이 뭐예요?"', lines: [L('dqWidow', '…메리, 테티, 그리고 막내 아누예요.', 'cry')] }, { t: '"오늘 밤은 굶지 않게 할게요."', then: () => { Game.take('bread', Math.min(2, Game.inv('bread') || 0)); }, lines: [T('요셉은 가진 떡을 꺼내 아이들 손에 쥐여 주었어요.')] }] }],
  () => { fin('dqWidow'); f.sack = 4; G.UI.quest(); pop('까닭을 알았어요', '곳간 서기 네페르에게 돌아가 결정해요', 'star'); }); }

// ------------------------------------------------------------------ 말 걸기 · 손으로 하는 일 · 자리
{ const lt0 = G.Life.talk; G.Life.talk = function (id) { const s = S(), f = F();
    if (id === 'dqTrader' && s.side && s.side.act && s.side.act.dq_boy && (f.boy | 0) === 1) { haggle(); return true; }
    if (id === 'dqMother') { mother(); return true; }
    if (id === 'dqPoti') { poti(); return true; }
    if (id === 'dqW1' || id === 'dqW2') { workerTalk(id); return true; }
    if (id === 'dqWidow') { widow(); return true; }
    if (id === 'dqReuben') { if ((f.pit | 0) === 1) pitScene(); else fin(id); return true; }
    return lt0.apply(this, arguments); }; }
Game.CTX.push(function (s) { const p = P(); if (p.ride || p.act || Game.cineOn || G.UI.busy() || (s.q && s.q.riding)) return null; const f = F(), a = s.side && s.side.act;
  if (a && a.dq_sack) { if ((f.sack | 0) < 1 && near(GRAN[0], GRAN[1] + 3, 4)) return [{ d: -0.5, label: '곳간 자루 세어 보기', x: GRAN[0], z: GRAN[1] + 3, y: 1, key: 'dqCount', noMagnet: true, use: () => {
      p.emote = { k: 'think', t: 0, dur: 2 }; say([T('요셉은 서기의 장부를 들고 곳간 안의 자루를 하나하나 세었어요. 장부에는 삼백열 자루, 곳간에는 삼백일곱 자루예요.'), T('하루에 한 자루씩, 세 자루가 없어졌어요. 곳간 문은 하나뿐이고 짐꾼은 둘이에요.')], () => { f.sack = 1; G.UI.quest(); }); } }];
    if ((f.sack | 0) === 2 && f.w1 && f.w2 && near(GRAN[0] + 9, GRAN[1] + 9, 3.6)) return [{ d: -0.5, label: '곳간 뒤 흘린 낟알 살피기', x: GRAN[0] + 9, z: GRAN[1] + 9, y: 0.6, key: 'dqTrail', noMagnet: true, use: () => {
      p.emote = { k: 'squat', t: 0, dur: 2 }; say([T('곳간 뒤 흙바닥에 밀 낟알이 한 줄로 떨어져 있었어요. 자루 구멍에서 흘렀는지, 낟알은 남쪽 길을 따라 이어졌어요.')], () => { f.sack = 3; G.UI.quest(); pop('낟알이 남쪽 길로 이어져요', '낟알을 따라가요', 'star'); }); } }]; }
  return null; });
{ const up0 = EP.update; EP.update = function (dt, s) { const r = up0 ? up0.apply(this, arguments) : undefined; try { if (!s || Game.mode !== 'play') return r; const f = s.flags.dq; if (!f) return r; if (f.boyWay === 'home' && !f.boyPost) boyPost(s); if ((f.boy | 0) >= 2) { const b = Game.npc('dqBoy'); if (b && b.name !== '엘리압') b.name = '엘리압'; }
    /* Reuben goes ahead to Dothan: he is not in Goshen while he waits at the pit */ const ru = Game.npc('reuben'); if (ru) { const away = s.step === 'j_end' && f.pit === 1; if (away && ru.forceVis !== false) ru.forceVis = false; else if (!away && ru.forceVis === false) ru.forceVis = undefined; }
    if (f.pit === 1 && !G.UI.busy() && !Game.cineOn && near(PIT.x, PIT.z, 7)) pitScene(); } catch (e) { console.error('deepq', e); } return r; }; }
/* the grain trail you can see: a line of kernels from the back of the granary to the widow's door */
let grainMesh = null; const GM = [];
{ const dyn0 = EP.dyn; EP.dyn = function (list, s) { if (dyn0) dyn0.apply(this, arguments); try { if (!s || Game.mode !== 'play') return; const f = s.flags.dq; if (f) { boyProps(list, s); sackProps(list, s); } if (!f || (f.sack | 0) < 2 || (f.sack | 0) > 4 || !(s.side && s.side.act && s.side.act.dq_sack)) return; if (Math.hypot(P().x - GRAN[0], P().z - GRAN[1]) > 60) return;
    if (!grainMesh) { const g = new G.GB(907); for (let i = 0; i < 7; i++) g.sph(0.035, 4, 3, { at: [(i % 3 - 1) * 0.12, 0.02, (i % 2) * 0.1 - 0.05], c: 0xe0c070, s: [1, 0.6, 1.4] }); grainMesh = G.R.mesh(g); }
    const W = Game.W(), a = [GRAN[0] + 9, GRAN[1] + 9], b = WIDOW, n = 28; for (let i = 0; i < n; i++) { const k = i / (n - 1), x = a[0] + (b[0] - a[0]) * k + Math.sin(i * 1.7) * 0.4, z = a[1] + (b[1] - a[1]) * k; const m = GM[i] || (GM[i] = G.m4()); G.m4trs(m, x, W.heightAt(x, z), z, i, 0, 0, 1, 1, 1); list.push({ mesh: grainMesh, m }); } } catch (e) { } }; }
})(window.G);
