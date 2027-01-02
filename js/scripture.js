/* 약속의 길 — v36 「말씀대로」 (scripture.js)
   성경에 나오는 사람의 입에서는 성경에 적힌 말만 나와요. 다른 파일이 무엇을 넘기든 마지막 문은 여기 하나예요.
   · 대화창 · 컷신 자막 · 말풍선: 성경 인물의 말에 장절(ref)이 없으면 말 대신 몸짓 글로 바뀌거나 조용히 지나가요.
   · 요셉: 성경 인물과의 대화에서는 말씀만. 다른 사람과의 대화에서는 심부름에 필요한 말만 하고, 하나님과 가족에 대한 지어낸 말 · 기도 · 회상은 하지 않아요.
   · 부탁(곁이야기): 성경 인물의 부탁은 그 사람 말이 아니라 해설로 전해요. 지어낸 고백 · 꿈풀이 · 천사와 어머니의 말이 줄거리인 것은 나오지 않아요.
   · 관계: 형을 「처음 보는 사이」라고 하지 않아요. 성경 인물은 친한 정도가 아니라 요셉과의 관계로 보여요.
   API: G.Script.bib(name|id) · G.Script.rel(id) · G.Script.clean(lines) · G.Script.log (빠진 말, ?gatelog=1) */
'use strict';
(function (G) {
const Game = G.Game, UI = G.UI, Q = G.Quiet, EP = G.EP && G.EP.joseph, L = G.Life; if (!EP || !Q || !UI) return;
const X = G.Script = { log: [] }, LOG = /[?&]gatelog=1/.test(location.search), IDS = Q.ids, rnd = a => a[Math.floor(Math.random() * a.length)];
const mine = () => Game.EP && Game.EP() === EP && !(Game.P && Game.P.x > 1000 && !(G.DW && G.DW.on && G.DW.on())) && !(G.DLC && G.DLC.on && typeof G.DLC.on === 'function' && G.DLC.on());
IDS.add('dRachel'); for (let i = 1; i < 9; i++) IDS.add('dAngel' + i);

// ------------------------------------------------------------------ 누가 성경 인물인가 (이름표로도 알아봐요)
const strip = n => String(n || '').replace(/\s*\(.*\)\s*$/, '').trim();
const NAMES = new Set(['야곱', '이스라엘', '라헬', '베냐민', '레아', '디나', '르우벤', '시므온', '레위', '유다', '단', '납달리', '갓', '아셀', '잇사갈', '스불론', '형들', '형제들', '보디발', '보디발의 아내', '전옥', '간수장', '술 맡은 관원장', '떡 굽는 관원장', '바로', '아스낫', '므낫세', '에브라임', '보디베라', '세라', '기억 속 어머니', '꿈속의 어머니', '어머니']);
for (const n of EP.npcs || []) if (IDS.has(n.id) && n.name) NAMES.add(strip(n.name));
const bib = X.bib = n => !!n && (IDS.has(n) || NAMES.has(strip(n))), hero = n => n === '요셉' || n === EP.hero;
const FAITH = /하나님|여호와|기도|아버지|어머니|형들|형님|아우|베냐민|야곱|라헬/;
const note = (w, l) => { if (LOG) X.log.push([(Game.S() || {}).step, w, l.n, l.t]); };
const HN = ['요셉이 조용히 고개를 끄덕여요.', '요셉이 말없이 귀 기울여요.'];

/* the lines of a talk, cleaned */
X.clean = function (ls) { if (!Array.isArray(ls) || !mine()) return ls; const who = ls.find(l => l && bib(l.n)), out = []; let cut = 0;
  for (const l of ls) { if (!l || typeof l !== 'object') { out.push(l); continue; }
    const b = bib(l.n), h = hero(l.n); let q = l;
    if (!l.ref && l.t && (b || (h && !l.choices && (who || FAITH.test(l.t))))) { note('say', l); cut = 1;
      const nod = b ? Q.nod(npcOf(l.n)) : rnd(HN);
      if (l.choices || l.fn) q = Object.assign({}, l, { n: '', t: l.choices || b ? nod : '' });
      else if (!who && h) q = { n: '', t: nod }; else continue; }
    if (q.choices) q = Object.assign({}, q, { choices: q.choices.map(c => { if (!c) return c; const o = Object.assign({}, c); if (o.reply && !o.ref && (who || FAITH.test(o.reply)) && (o.rn === undefined || hero(o.rn) || bib(o.rn))) { note('reply', { n: '요셉', t: o.reply }); delete o.reply; } if (o.lines) o.lines = X.clean(o.lines); return o; }) });
    if (q.n === '' && out.length && out[out.length - 1].n === '' && out[out.length - 1].t === q.t && !q.choices) continue;
    out.push(q); }
  if (!out.length && cut) out.push({ n: '', t: Q.nod(npcOf(who ? who.n : '요셉')) });
  return out; };
function npcOf(n) { const N = Game.ENT.npcs, s = strip(n); if (N[n]) return N[n]; for (const id in N) if (IDS.has(id) && N[id].name && strip(N[id].name) === s) return N[id]; return { id: '', name: s }; }
{ const s0 = UI.say; UI.say = function (ls, done) { let r = ls; try { r = X.clean(ls); } catch (e) { console.error('scripture', e); } return s0.call(this, r, done); }; }

/* films: the picture stays, the made-up words go */
const C = G.Cine;
if (C && C.play) { const p0 = C.play; C.play = function (shots, done, opt) { if (mine() && Array.isArray(shots)) shots = shots.map(s => { if (!s || !s.t || s.ref) return s; const b = bib(s.n); if (!b && !(hero(s.n) && FAITH.test(s.t))) return s; note('cine', s); const o = Object.assign({}, s); o.t = ''; o.n = ''; return o; }); return p0.call(this, shots, done, opt); }; }
if (G.Film && G.Film.sub) { const f0 = G.Film.sub; G.Film.sub = function (n, t) { if (mine() && bib(n)) { note('sub', { n, t }); return 0; } return f0.apply(this, arguments); }; }

/* words over the head: only the ones the Bible gives her (39:14–15) */
if (L && L.bubble) { const b0 = L.bubble; L.bubble = function (w, t) { const n = typeof w === 'string' ? Game.npc && Game.npc(w) : w, id = typeof w === 'string' ? w : w && (w.id || w.d && w.d.id);
  if (id && IDS.has(id) && mine() && !/^Z+/i.test(t) && !(id === 'wife' && (Game.S() || {}).step === 'c2_flee')) { note('bubble', { n: id, t }); return; } return b0.apply(this, arguments); }; }
const Ca = G.Cast; if (Ca && Ca.pair) { const p0 = Ca.pair; Ca.pair = function (a, b) { if (IDS.has(a) || IDS.has(b)) return null; return p0.apply(this, arguments); }; }

// ------------------------------------------------------------------ 부탁
const QS = EP.quests || {};
/* told in made-up confessions, dreams or words from heaven: gone */
X.gone = ['kfLamp1', 'kfLamp2', 'hrHeap1', 'hrHeap2', 'kuArrow1', 'kuArrow2', 'mdWell1', 'mdWell2', 'fvBoat1', 'fvBoat2', 'sgFive', 'd_stars', 'd_angels', 'd_rachel', 'dq_pit', 'dq_on'].filter(k => QS[k]);
for (const k of X.gone) QS[k].when = () => false;
/* the errands of Jacob's house: what is to be done is told, nobody's words are made up */
const TELL = {
  g_lamb: ['양 우리에서 새끼 한 마리가 보이지 않아요. 르우벤이 우리 쪽을 가리켜요. 함께 찾아볼까요?', '르우벤은 담 너머로 어미와 새끼를 한참 보고 있었어요.'],
  g_tent: ['간밤 모래바람에 레위의 장막 말뚝이 다 뽑혔어요. 단단한 나무로 말뚝을 새로 깎아야 해요.', '레위가 줄을 당겨 보고 고개를 끄덕였어요.'],
  g_bread: ['유다의 장막 앞에서 아이들이 빈 화덕 자리를 들여다보고 있어요. 함께 빵을 구워 줄까요?', '보자기를 풀자 손바닥만 한 빵 조각이 나왔어요. 유다가 두 아이를 돌아보았어요. 아이들은 별만 세고 있었어요.'],
  g_story: ['해가 지면 야곱은 불가에 앉아요. 며칠 밤을 아버지 곁에서 보낼까요?', null],
  g_benj: ['베냐민이 등불을 들고 모래 언덕 쪽을 가리켜요. 밤에 함께 별을 보러 갈까요?', '베냐민이 하늘을 한 번 더 올려다보았어요.'],
  d_figs: ['무화과가 탐스럽게 익었어요. 시므온이 나무를 붙잡고 바구니를 건네요.', '시므온이 무화과 떡을 쪼개어 건넸어요.'],
  d_pack: ['아셀이 내일 새벽 가나안 쪽으로 양을 몰고 가요. 빵과 치즈와 올리브로 길양식을 싸 줄까요?', '아셀이 돌아와 빈 보자기를 돌려주었어요. 한쪽 귀가 동그랗게 뜯겨 나가고 없었어요.'],
  d_winnow: ['레아의 장막에 새로 깎은 양털이 쌓여 있어요. 고르고, 꼭두서니 뿌리를 캐고, 붉게 물들이는 일을 도울까요?', '레아가 붉은 실 한 가닥을 꼬아 요셉의 손목에 매어 주었어요.'],
  d_lentil: ['우물 남쪽 들에 고수가 났어요. 아버지와 함께 뜯어다가 렌틸 수프를 끓일까요?', '야곱이 고수 밭을 내려다보았어요.'],
  x_jail1: ['서쪽 마을 화덕에서 빵 열두 덩이가 없어졌대요. 메르라는 젊은이를 찾아 옥으로 데려오는 일이에요. 화덕 주인의 말부터 들어요.', '간수장이 감방 문을 확인하고 고개를 숙였어요.'],
  x_jail2: ['곡식 자루를 훔쳐 달아난 세베크를 찾아 옥으로 데려오는 일이에요.', '간수장이 감방 문을 확인하다 말고 아래를 보았어요. 거위 한 마리가 세베크의 창살 앞에 앉아 있었어요. 몰아내도 어느새 도로 와 있어요.'],
  x_jail3: ['장터에서 속이는 저울을 쓴 상인 카를 찾아 옥으로 데려오는 일이에요.', '간수장이 감방 문을 확인하고 고개를 숙였어요. 북쪽 나루의 저울 곁에는 카의 아버지가 쓰던 추가 놓였어요.'],
  tq_tent: ['세라가 검은 염소털로 비가 새지 않는 장막을 짜고 있어요. 염소털을 빗고, 나뭇가지 여덟과 가죽 둘을 구해다 주면 돼요.', null] };
for (const k in QS) { const q = QS[k]; if (!IDS.has(q.giver) || X.gone.includes(k)) continue; const t = TELL[k], nm = () => npcOf(q.giver);
  q.offer = [{ n: '', t: t ? t[0] : `${q.title}. 손을 보태 줄까요?` }]; q.prog = () => ({ n: '', t: Q.nod(nm()) });
  const d0 = q.done; q.done = function () { const ls = (typeof d0 === 'function' ? d0.apply(this, arguments) : d0 || []).map(l => typeof l === 'string' ? { n: nm().name, t: l } : l), keep = ls.filter(l => l.ref || (l.n === '' && !/「/.test(l.t))); return (t && t[1] ? [{ n: '', t: t[1] }] : []).concat(keep.length || (t && t[1]) ? keep : [{ n: '', t: Q.nod(nm()) }]); }; }
/* an old save in the middle of one of them: it is put away */
{ const a0 = L.active; L.active = function (s) { const act = s && s.side && s.side.act; if (act) for (const k of X.gone) if (act[k]) { delete act[k]; if (s.side.track === k) s.side.track = null; } return a0.apply(this, arguments); }; }

// ------------------------------------------------------------------ 관계
const REL = { jacob: '아버지', leah: '아버지의 아내', dinah: '누이', benjamin: '한 어머니에게서 난 아우', benjamin2: '한 어머니에게서 난 아우', man: '들에서 만난 사람', ishmael: '요셉을 애굽으로 데려간 상고', midian: '요셉을 애굽으로 데려간 상고', potiphar: '주인', wife: '주인의 아내', keeper: '옥을 맡은 전옥',
  cupbearer: '옥에서 섬긴 관원장', cupbearerC: '옥에서 섬긴 관원장', baker: '옥에서 섬긴 관원장', messenger: '바로의 신하', pharaoh: '애굽 왕', magician: '바로의 술객', sage: '바로의 박사', asenath: '아내', manasseh: '맏아들', ephraim: '둘째 아들', steward2: '요셉의 집 청지기', potipherah: '장인', dqPoti: '장인', tqSerah: '형 아셀의 딸' };
for (const id of ['reuben', 'simeon', 'levi', 'judah', 'dan', 'naphtali', 'gad', 'asher', 'issachar', 'zebulun', 'dqReuben']) REL[id] = '형';
X.rel = id => REL[id] || null;
const KIN = new Set(['jacob', 'leah', 'dinah', 'benjamin', 'benjamin2', 'reuben', 'simeon', 'levi', 'judah', 'dan', 'naphtali', 'gad', 'asher', 'issachar', 'zebulun', 'dqReuben', 'tqSerah']);
const B = G.Bond; if (B && B.level) { const l0 = B.level; B.level = function (id) { const l = l0.apply(this, arguments); return REL[id] && Game.EP() === EP ? Object.assign({}, l, { name: REL[id] }) : l; };
  const g0 = B.get; B.get = function (id) { const s = Game.S(), had = s && s.bond && s.bond[id], b = g0.apply(this, arguments); if (!had && KIN.has(id) && b.p < 20) { b.p = 20; b.lv = 2; } return b; }; }
/* what the Bible says of them, for 「살펴보기」 */
X.about = id => { if (!REL[id] || Game.EP() !== EP) return null; const K = G.Kin, k = id === 'dqReuben' ? 'reuben' : id === 'benjamin2' ? 'benjamin' : id, t = K && K.of && K.of(k) && K.tie ? K.tie(k) : null; return { rel: REL[id], t: t ? t.t : '', ref: t ? t.ref : '' }; };
})(window.G);
