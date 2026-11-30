// =================================================================== v18.69 2장 다시 짜기 · 「보디발의 집」 (e_ch2.js · 설계표_2장_v18_69.md)
/* 아메니가 곁에서 함께 일하고, 여러 해가 흘러요(창 39:1–20).
   ① 낯선 집: 아메니 → 집 둘러보기(따라 걷기) → 종들의 저녁 · 첫 밤
   ② 종의 첫날: 아메니와 물 긷기(세 번 · 아메니의 물동이를 들어 드릴 수도) · 헤누의 맷돌 · 외양간 → 네브의 시험 → 저녁에 아메니의 이야기 → 둘째 밤
   ③ 날들이 쌓이다: 사흘의 일(마당 쓸기 · 자루 나르기 · 물 긷기) · 애굽 말 · 우물물이 맑아진다(39:2–3)
   ④ 아마밭(지금 그대로) → 아마 담그기 · 이틀 · 건져 널기 · 두드리기
   ⑤ 곳간과 장부(지금) + 애굽 숫자   ⑥ 잔치 준비(빵 · 포도주 · 연꽃) → 잔치(지금)   ⑦ 가정 총무(지금) + 아메니의 허리 · 약초
   ⑧ 세 철(범람 · 씨뿌림 · 거둠) · 요셉이 청년으로 자라요 → 복의 장면(지금 cinBless · 39:5–6)
   ⑨ 유혹(지금) · 사흘 동안 날마다 사람들 곁에서 일할 곳 고르기 · 밤 기도 → 그날(39:11 · 까닭은 넣지 않아요) → 도망(지금)
   ⑩ 누명(지금) → 아메니의 끄덕임 → 병사들을 따라 옥까지 걷기 → 「3장 · 왕의 옥」 */
Object.assign(WORDS, { iin: ['이 인 · 이리 와', '「이리 와!」 네브가 종을 부를 때 하는 말이에요.', 'star'], shema: ['셰마 · 가라', '「가라」. 일을 시킬 때 많이 들어요.', 'star'],
  seheb: ['세헤브 · 서둘러', '「서둘러!」 네브가 입에 달고 사는 말이에요.', 'star'], irp: ['이르프 · 포도주', '포도주. 잔치 때 손님들이 제일 많이 찾아요.', 'drop'], dab: ['데브 · 무화과', '무화과. 보디발 나리가 제일 좋아하는 과일이에요.', 'heart'] });
const C2 = S => S.q.c2 || (S.q.c2 = { tour: 0, pour: 0, dd: 0, sw: {}, sk: 0, fl: 0, se: 0, td: 0 });
/* the yard's east wall (x −6) has one side door at z ≈ 52: a walk from the yard to the fields and the cattle goes through it */
const route = (x0, z0, x, z) => (x0 < -6) === (x < -6) ? null : x0 < -6 ? [[-8.5, 52], [-3, 52]] : [[-3, 52], [-8.5, 52]];
const amWalk = (x, z, line) => { const G = Gm(), a = G.npc('ameni'); if (!a) return; a.sit = false; G.npcWalk('ameni', x, z, () => { const p = G.P; face('ameni', p.x, p.z); if (line) GG.Life.bubble('ameni', line, 3.6); }, 1.6, route(a.x, a.z, x, z)); };
/* sleep where he lies: the sky, then the real new day (so the bed by the straw works the same) */
const sleepHere = text => { const G = Gm(); if (GG.Sleep && GG.Sleep.sky) GG.Sleep.sky(text, () => G.sleep()); else G.sleep(); };
const BED = [-46.8, 50];
const C2SPOT = { sweep: [[-36, 50], [-33, 55.5], [-30, 51.5]], /* v18.80 three corners, not four */ sackA: [-27, 67.5], sackB: [-12, 62.5], brick: [1.5, 72.5], seed: [6, 50], plough: [9, 73], herb: [-25.5, 58.2], prayer: [-46.2, 51.2], rack: [3, 66] };
const TOUR = [[-45, 53, '여기가 종들의 숙소다. 짚자리 하나가 네 자리야.'], [-38, 61, '우물이다. 새벽마다 여기서 하루가 시작되지.'], [-10.4, 51.4, '부엌. 헤누가 화덕을 지킨다. 배고프면 헤누 눈치를 잘 봐라, 하하.', [[-24, 53]]], [8.2, 68.6, '외양간. 나리는 소를 몹시 아끼신다.'], [-18, 53.4, '연못과 정원. 정원지기가 연꽃을 키우지.', [[-3, 52], [-8.5, 52]]], [-10, 57.4, '저기가 곳간이다. 서기관 이피 영감이 장부를 쓰지.', [[-10, 54]]], [-28, 49, '저기 안채는… 우리 같은 종이 함부로 들어가는 곳이 아니다. 기억해라.', [[-10, 54], [-18, 52.6]]]]; /* round the pool (8 × 5 m) and the palms */

// ------------------------------------------------------------------ hands-on things (one menu entry per spot)
GG.Game.CTX.push(function (S) { const G = Gm(), p = G.P; if (!S || G.cineOn || GG.UI.busy() || p.ride) return null; const st = S.step; if (!/^c2_/.test(st)) return null; const c = C2(S), out = [];
  const at = (x, z, r, o) => { const d = Math.hypot(x - p.x, z - p.z); if (d < (r || 2.4)) out.push(Object.assign({ d: d - 0.8, x, z, y: 1, noMagnet: true, story: true }, o)); };
  if (st === 'c2_supper') { if (!c.ate) at(-44, 52, 3.4, { label: '보리빵과 양파 받아 먹기', key: 'c2Eat', use: () => { c.ate = 1; p.emote = { k: 'eat', t: 0, dur: 2 }; G.sfx('eat'); GG.UI.quest(); say([T('종들이 둘러앉아 보리빵과 양파를 나눠 먹었습니다. 요셉에게도 한 조각이 돌아왔어요.'), T('숙소 짚자리에서 자요.')]); } });
    if (c.ate) at(BED[0], BED[1], 2.6, { label: '숙소 짚자리에서 자기', key: 'c2Sleep1', use: () => sleepHere('요셉은 짚자리에 누워 낯선 하늘의 별을 바라보았습니다. 고향의 별과 같은 별이었습니다.') }); }
  if (st === 'c2_days') daysCtx(S, c, at);
  if (st === 'c2_flax2') { const cx = SPOTS.canal[0], cz = SPOTS.canal[1];
    if (c.fl === 0) at(cx, cz, 3.2, { label: '아마 다발 운하 물에 담그기', key: 'c2Soak', use: () => { c.fl = 1; p.emote = { k: 'gather', t: 0, dur: 1.6 }; G.sfx('splash'); GG.UI.quest(); say([N('gardener', '이렇게 돌로 눌러 두면 이틀 뒤에 껍질이 물러지지.'), N('ameni', '세마포 한 필이 되려면 이 고생을 다 해야 한단다.')], () => { fade(() => { S.day += 2; S.time = 9; }, () => { c.fl = 2; GG.UI.quest(); GG.UI.toast('이틀이 지났어요'); }); }); } });
    if (c.fl === 2) at(cx, cz, 3.2, { label: '아마 건져 볕에 널기', key: 'c2Dry', use: () => { c.fl = 3; p.emote = { k: 'pick', t: 0, dur: 1.2 }; GG.UI.quest(); say([T('물러진 아마 다발을 건져 밭둑에 길게 널었습니다. 뜨거운 해가 금세 말려 주었어요.'), N('ameni', '다 마르면 저기 두드리는 판에서 두드리자.')]); } });
    if (c.fl === 3) at(C2SPOT.rack[0], C2SPOT.rack[1], 3.4, { label: '방망이로 아마 두드리기', key: 'c2Beat', use: () => GG.UI.minigame('rhythm', { title: '아마 두드리기', hint: '동그라미가 금에 닿을 때 내리쳐요. 껍질이 떨어지고 고운 섬유만 남아요.', need: 7 }, ok => { if (!ok) { GG.UI.toast('섬유가 엉켰어요 · 다시 두드려요'); return; } c.fl = 4; G.sfx('thud'); GG.UI.quest(); say([T('하얗고 고운 섬유가 나왔습니다. 길쌈하는 여인들이 와서 실을 자았어요.'), N('ameni', '이게 나리가 입으실 세마포가 될 거다. 네 손을 거쳐서 말이야.', '', 'tender')], () => G.checkStep()); }) }); }
  if (st === 'c2_banquet' && !S.q.prepDone) { const pr = c.prep || (c.prep = {});
    if (!pr.bread) at(-10.6, 43.6, 2.6, { label: '헤누와 잔치 빵 굽기', key: 'c2Bread', use: () => GG.UI.minigame('rhythm', { title: '빵 굽기', hint: '동그라미가 금에 닿을 때 반죽을 화덕 벽에서 떼어 내요.', need: 5 }, ok => { if (!ok) { GG.UI.toast('빵이 조금 탔어요 · 다시 구워요'); return; } pr.bread = 1; G.sfx('eat'); GG.UI.quest(); prepDone(S); }) });
    if (!pr.wine) at(SPOTS.store[0], SPOTS.store[1], 3, { label: '포도주 단지 대청으로 나르기', key: 'c2Wine', use: () => GG.UI.minigame('balance', { title: '포도주 단지 나르기', hint: '넘치지 않게 가운데를 맞춰요.', dur: 7 }, ok => { if (!ok) { GG.UI.toast('조금 흘렸어요 · 다시 들어요'); return; } pr.wine = 1; GG.UI.quest(); prepDone(S); }) });
    if (!pr.lotus) at(SPOTS.pool[0], SPOTS.pool[1], 3.4, { label: '연못에서 연꽃 꺾어 상에 꽂기', key: 'c2Lotus', use: () => { pr.lotus = 1; p.emote = { k: 'pick', t: 0, dur: 1.2 }; GG.UI.quest(); prepDone(S); } }); }
  if (st === 'c2_seasons') seasonCtx(S, c, at);
  return out.length ? out : null; });
function prepDone(S) { const pr = C2(S).prep; if (pr.bread && pr.wine && pr.lotus && !S.q.prepDone) { S.q.prepDone = 1; say([N('cook', '다 됐다! 손님들이 오신다!', '', 'happy')], () => banquetStart(S, Gm(), false)); } }

/* ③ three days of work */
const DAYS = [['마당 쓸기', '숙소 앞마당 네 곳을 쓸어요', ['iin', 'shema']], ['자루 나르기', '대문 앞 곡식 자루를 곳간으로 두 번 날라요', ['seheb', 'irp']], ['빵 굽기', '부엌 화덕에서 요리사 헤누를 도와 종들이 먹을 빵을 구워요 (물 긷기는 첫날에 했어요)', ['ta', 'dab']]]; /* v18.80 not the first day's water again */
const DAYN = ['셋째', '넷째', '다섯째'];
function daysCtx(S, c, at) { const G = Gm(), p = G.P, d = c.dd;
  if (c.dayDone) { at(BED[0], BED[1], 2.6, { label: '숙소 짚자리에서 자기', key: 'c2DSleep', use: () => sleepHere('하루가 저물었습니다. 숙소 지붕 틈으로 별이 보였어요.') }); return; }
  if (d === 0) C2SPOT.sweep.forEach(([x, z], i) => { if (!c.sw[i]) at(x, z, 2, { label: `빗자루로 마당 쓸기 (${Object.keys(c.sw).length}/3)`, key: 'c2Sw' + i, use: () => { c.sw[i] = 1; p.emote = { k: 'gather', t: 0, dur: 1.4 }; G.sfx('rustle'); GG.UI.quest(); if (Object.keys(c.sw).length >= 3) dayEnd(S); } }); });
  if (d === 1) { if (!c.carry && c.sk < 2) at(C2SPOT.sackA[0], C2SPOT.sackA[1], 2.6, { label: `곡식 자루 지기 (${c.sk}/2)`, key: 'c2SackA', use: () => { c.carry = 1; p.emote = { k: 'pick', t: 0, dur: 0.9 }; GG.UI.quest(); GG.UI.toast('자루를 졌어요 · 곳간으로'); } });
    if (c.carry) at(C2SPOT.sackB[0], C2SPOT.sackB[1], 2.6, { label: '곳간에 자루 내려놓기', key: 'c2SackB', use: () => { c.carry = 0; c.sk++; G.sfx('thud', { vol: 0.5 }); GG.UI.quest(); if (c.sk >= 2) dayEnd(S); } }); }
  if (d === 2 && !c.baked) at(-10.6, 43.6, 2.6, { label: '헤누와 화덕에서 빵 굽기', key: 'c2DBake', use: () => GG.UI.minigame('rhythm', { title: '빵 굽기', hint: '동그라미가 금에 닿을 때 반죽을 화덕 벽에 철썩 붙였다가 떼어 내요.', need: 5 }, ok => { if (!ok) { GG.UI.toast('빵이 조금 탔어요 · 다시 구워요'); return; } c.baked = 1; G.sfx('eat'); GG.Life.bubble('cook', '오, 제법인데! 종들 저녁이 푸짐하겠다.', 3); GG.UI.quest(); dayEnd(S); }) }); } /* v18.80 bread, not water again */
function dayStart(S) { const c = C2(S), D = DAYS[c.dd]; if (!D) return; c.sw = {}; c.sk = 0; c.carry = 0; c.pour = 0; c.baked = 0;
  narr([{ kick: '보디발의 집 · 날들이 쌓이다', title: `${DAYN[c.dd]} 날 · ${D[0]}`, t: D[1] + '. 아메니가 곁에서 함께해요.', ref: '' }], () => {
    if (c.dd === 0) amWalk(-34.5, 53, '쓸 때는 바람 부는 쪽에서부터 쓸어라.'); if (c.dd === 1) amWalk(-25.5, 66, '무릎으로 들어라. 허리로 들면 나처럼 된다, 하하.'); if (c.dd === 2) amWalk(-12.2, 45.4, '빵은 화덕 벽에 붙여 굽는단다. 손 데지 마라.'); }); }
function dayEnd(S) { const c = C2(S), D = DAYS[c.dd]; D[2].forEach(k => learn(k)); c.dayDone = 1; c.dayAt = S.day; S.time = Math.max(S.time, 18.6); GG.UI.quest();
  const L = [[N('ameni', '말도 두 개 배워 두자. 「이 인」은 이리 오라, 「셰마」는 가라는 말이다. 네브가 부르면 빨리 대답해야 한다.')], [N('ameni', '「세헤브」는 서둘러라. 네브가 입에 달고 사는 말이지. 「이르프」는 포도주란다. 잔치 때 꼭 듣게 될 게다.')],
    [N('ameni', '「타」는 빵, 「데브」는 무화과. 헤누가 빵 사이에 무화과를 넣어 주었구나.'), N('ameni', '…그나저나 이상하구나. 네가 구운 빵은 한 번도 타지 않는구나. 헤누가 눈이 휘둥그레졌다.', '', 'awe'), T('여호와께서 요셉과 함께하시므로 그가 형통한 자가 되어 그 주인 애굽 사람의 집에 있으니', '창세기 39:2'), N('ameni', '이제 나보다 빠르구나. 늙은이는 구경이나 해야겠다.', '', 'laugh')]][c.dd];
  say(L.concat([T('해가 졌어요. 숙소 짚자리에서 자요.')])); }
function daysTick(S, c) { if (!c.dayDone || S.day <= (c.dayAt || 0) || GG.UI.busy() || GG.Cine.on) return; c.dd++; c.dayDone = 0; GG.UI.quest(); if (c.dd >= 3) Gm().checkStep(); else setTimeout(() => dayStart(S), 900); }

/* ⑧ the three seasons (years go by) */
const SEAS = [['아케트 · 범람의 철', '한 해가 지나', '나일 강물이 넘쳐 밭이 물에 잠겼습니다. 무너진 담을 흙벽돌로 고치고, 곡식을 높은 선반으로 옮겨요.'], ['페레트 · 씨뿌림의 철', '또 해가 바뀌어', '물이 빠진 검은 땅에 씨를 뿌리는 철입니다. 일꾼들에게 씨앗을 나누고, 소에 쟁기를 매요.'], ['셰무 · 거둠의 철', '여러 해가 흘러', '곡식이 누렇게 익었습니다. 거둔 곡식을 세어 장부에 적어요.']];
function seasonCtx(S, c, at) { const G = Gm(), p = G.P, se = c.se, t = c.st || (c.st = {});
  if (se === 0) { if (!t.brick) at(C2SPOT.brick[0], C2SPOT.brick[1], 3, { label: '일꾼들과 흙벽돌 찍기', key: 'c2Brick', use: () => GG.UI.minigame('count', { title: '흙벽돌 찍기', hint: '진흙을 틀에 꾹꾹 눌러 담아요.', need: 6, btn: '꾹!', onPress: () => G.sfx('thud', { pitch: 1.3, vol: 0.4 }) }, ok => { if (!ok) return; t.brick = 1; GG.UI.quest(); seasonCheck(S); }) });
    if (!t.lift) at(SPOTS.store[0], SPOTS.store[1], 3, { label: '곡식 자루 높은 선반으로 옮기기', key: 'c2Lift', use: () => { t.lift = 1; p.emote = { k: 'pick', t: 0, dur: 1.4 }; GG.UI.quest(); seasonCheck(S); } }); }
  if (se === 1) { if (!t.seed) at(C2SPOT.seed[0], C2SPOT.seed[1], 3.4, { label: '일꾼들에게 씨앗 자루 나눠 주기', key: 'c2Seed', use: () => { t.seed = 1; p.emote = { k: 'present', t: 0, dur: 1.4 }; GG.UI.quest(); say([N('gardener', '총무님이 나눠 주시는 씨앗은 싹이 잘 나요. 다들 그렇게 말해요.', '', 'happy')], () => seasonCheck(S)); } });
    if (!t.plough) at(C2SPOT.plough[0], C2SPOT.plough[1], 3, { label: '소에 쟁기 매기', key: 'c2Plough', use: () => GG.UI.minigame('push', { title: '멍에 매기', hint: '꾹 눌러 끈을 당겨요. 소가 놀라지 않게 천천히.', btn: '당기기' }, ok => { if (!ok) return; t.plough = 1; G.sfx('moo'); GG.UI.quest(); seasonCheck(S); }) }); }
  if (se === 2 && !t.count) at(SPOTS.store[0], SPOTS.store[1], 3, { label: '거둔 곡식 세어 장부에 적기', key: 'c2Count', use: () => { t.count = 1; p.emote = { k: 'gather', t: 0, dur: 1.6 }; GG.UI.quest(); say([N('scribe', '…한 번에 딱 맞는구먼! 자네가 쓴 장부는 고칠 데가 없어.', '', 'happy')], () => seasonCheck(S)); } }); }
function seasonStart(S) { const c = C2(S), Q = SEAS[c.se]; c.st = {}; GG.UI.quest(); narr([{ kick: `보디발의 집 · ${Q[1]}`, title: Q[0], t: Q[2], ref: '' }]); }
function seasonCheck(S) { const c = C2(S), t = c.st, done = c.se === 0 ? t.brick && t.lift : c.se === 1 ? t.seed && t.plough : !!t.count; if (!done) return;
  const B = [[N('neb', '이웃 집들은 물에 담이 무너졌다는데, 우리 집은 멀쩡하구려. …총무 덕이오.', '', 'tender'), T('그 주인이 여호와께서 그와 함께하심을 보며, 또 여호와께서 그의 범사에 형통하게 하심을 보았더라.', '창세기 39:3')],
    [N('ameni', '요셉아, 너 키가 나보다 커졌구나. 처음 왔을 땐 비쩍 마른 아이였는데.', '', 'tender')],
    [T('곳간마다 곡식이 가득 찼습니다.')]][c.se];
  say(B, () => { c.se++; GG.UI.quest(); if (c.se === 2) grow(S); if (c.se >= 3) Gm().checkStep(); else fade(() => { S.day += 120; S.time = 8; }, () => seasonStart(S)); }); }
/* Joseph grows into a young man (39:6): the steward's and the fleeing outfits fill out and the jaw firms */
const YOUNG = { build: 0.85, jaw: -0.25 }, GROWN = { build: 0.95, jaw: 0.02 };
function grow(S) { S.flags.grown = 1; lookAge(S); GG.UI.toast('요셉이 청년이 되었어요'); }
function lookAge(S) { const w = S.flags && S.flags.grown ? GROWN : YOUNG; let ch = false; for (const k of ['josephSteward', 'josephFled']) { const L = LOOK[k]; if (L && (L.build !== w.build || L.jaw !== w.jaw)) { L.build = w.build; L.jaw = w.jaw; ch = true; } } if (ch && /^joseph(Steward|Fled)$/.test(S.outfit || '')) Gm().refreshLook(); }

/* v18.72 the things the chores need, where the chores are done */
function ch2Build(W, P) { try {
  P('sacks', C2SPOT.sackA[0] + 0.6, C2SPOT.sackA[1] + 0.5, { ry: 0.4 }); P('sacks', C2SPOT.sackA[0] - 0.7, C2SPOT.sackA[1] + 0.8, { ry: 1.6 }); /* the grain sacks at the gate */
  P('sacks', C2SPOT.seed[0] + 0.8, C2SPOT.seed[1] + 0.4, { ry: 0.8 }); P('baskets', C2SPOT.seed[0] - 0.8, C2SPOT.seed[1] - 0.4, { args: [2] }); /* the seed sacks */
  P('hangRack', C2SPOT.rack[0] + 1.4, C2SPOT.rack[1] + 0.6, { ry: 0.3 }); P('stool', C2SPOT.rack[0], C2SPOT.rack[1] - 0.4); P('baskets', C2SPOT.rack[0] + 0.6, C2SPOT.rack[1] - 1.2, { args: [1] }); P('woodStack', C2SPOT.rack[0] - 1.4, C2SPOT.rack[1] + 0.4, { ry: 0.9 }); /* flax drying and the beating board */
  P('bales', C2SPOT.brick[0] + 1.6, C2SPOT.brick[1] - 0.6, { ry: 0.5 }); P('woodStack', C2SPOT.brick[0] - 0.4, C2SPOT.brick[1] + 0.9, { ry: 0.2 }); P('pots', C2SPOT.brick[0] - 1.6, C2SPOT.brick[1] - 0.4, { ry: 0.3 }); /* mud, straw and the brick moulds */
  for (const [dx, dz] of [[0, 0], [1.2, 0.6], [-1.1, 0.7], [0.4, -1]]) P('herbBush', C2SPOT.herb[0] + dx, C2SPOT.herb[1] + dz, { s: 0.8, keep: 1 }); /* the herb bed in the garden */
} catch (e) { console.error('ch2Build', e); } }
// ------------------------------------------------------------------ the new steps
const CH2 = {
  c2_tour: { ch: 3, obj: S => C2(S).tour < TOUR.length ? '아메니를 따라 집 둘러보기' : '집을 다 둘러보았어요', target: 'npc:ameni', need: ['ameni'],
    list: S => [{ t: `집 둘러보기 (${Math.min(TOUR.length, C2(S).tour)}/${TOUR.length})`, ok: C2(S).tour >= TOUR.length }],
    enter(S, G, re) { const c = C2(S); if (!re) c.tour = 0; c.arrived = -1; c.twait = 0; },
    check: S => C2(S).tour >= TOUR.length, done(S, G, next) { say([N('ameni', '자, 이제 저녁 먹으러 가자. 종들의 저녁은 늦고 짧단다.')], next); }, next: 'c2_supper' },
  c2_supper: { ch: 3, obj: S => C2(S).ate ? '숙소 짚자리에서 자기' : '숙소 앞에서 종들과 저녁 먹기', target: S => C2(S).ate ? { x: BED[0], z: BED[1] } : { x: -44, z: 52 }, need: ['ameni'],
    enter(S, G, re) { const c = C2(S); if (!c.sd0) c.sd0 = S.day; if (G.hour() < 19) S.time = GG.Game.clockTo(S, 19.2, 0); amWalk(-43, 53.4); },
    check: S => S.day > (C2(S).sd0 || 1e9), done(S, G, next) { G.teleport(-45.6, 52.4, 0.4); next(); }, next: 'c2_work' },
  c2_story: { ch: 3, obj: '저녁 · 아메니와 이야기하기', target: 'npc:ameni', need: ['ameni'],
    enter(S, G, re) { if (G.hour() < 19) S.time = GG.Game.clockTo(S, 19.4, 0); amWalk(-43.4, 52.6); },
    talk: { ameni(S, G) { say([N('ameni', '젊을 적에 나는 대상을 따라 가나안을 여러 번 오갔단다. 헤브론 근처 상수리나무 숲도 지나 봤지. 그래서 네 말을 조금 알아.', '', 'tender'),
      J('헤브론이요? …제 아버지 장막이 거기 있어요. 아버지 이름은 야곱이에요. 막내 동생 베냐민도 있고요.', '', 'sad'), N('ameni', '…그렇구나. 아버지가 지금쯤 너를 찾고 계시겠구나.', '', 'sad'),
      J('형들이… 들짐승이 저를 먹었다고 했을지도 몰라요.', '', 'cry'), N('ameni', '울어도 된다. 여기서는 아무도 안 본다. …내일도 새벽에 깨우마. 이제 자거라.', '', 'tender'), T('숙소 짚자리에서 자요.')], () => G.go('c2_night1')); } } },
  c2_days: { ch: 3, obj: S => { const c = C2(S), D = DAYS[c.dd]; return !D ? '날들이 쌓였어요' : c.dayDone ? `${DAYN[c.dd]} 날 저녁 · 숙소 짚자리에서 자기` : `${DAYN[c.dd]} 날 · ${D[0]}`; },
    list: S => { const c = C2(S); return [{ t: '마당 쓸기' + (c.dd === 0 && !c.dayDone ? ` (${Object.keys(c.sw || {}).length}/4)` : ''), ok: c.dd > 0 || (c.dd === 0 && !!c.dayDone) }, { t: '곡식 자루 나르기' + (c.dd === 1 && !c.dayDone ? ` (${c.sk || 0}/2)` : ''), ok: c.dd > 1 || (c.dd === 1 && !!c.dayDone) }, { t: '헤누와 빵 굽기', ok: c.dd > 2 || (c.dd === 2 && !!c.dayDone) }]; }, need: ['ameni'],
    target: S => { const c = C2(S); if (c.dayDone) return { x: BED[0], z: BED[1] }; if (c.dd === 0) { const i = C2SPOT.sweep.findIndex((q, k) => !c.sw[k]); return i >= 0 ? { x: C2SPOT.sweep[i][0], z: C2SPOT.sweep[i][1] } : null; } if (c.dd === 1) return c.carry ? { x: C2SPOT.sackB[0], z: C2SPOT.sackB[1] } : { x: C2SPOT.sackA[0], z: C2SPOT.sackA[1] }; return { x: -10.6, z: 45 }; },
    enter(S, G, re) { const c = C2(S); if (!re) { c.dd = 0; c.dayDone = 0; } if (c.dd < 3 && !c.dayDone) setTimeout(() => dayStart(S), re ? 400 : 1200); },
    check: S => C2(S).dd >= 3,
    done(S, G, next) { narr([{ kick: '보디발의 집', title: '밭으로', t: '아메니가 요셉을 깨웠습니다. "오늘은 밭에 나가자. 아마를 거두는 날이다. 세마포를 짜는 그 아마 말이다."', ref: '' }], next); }, next: 'c2_field' },
  c2_flax2: { ch: 3, obj: S => ['아마 다발 운하 물에 담그기', '이틀을 기다려요', '아마 건져 볕에 널기', '방망이로 아마 두드리기', '세마포가 될 실'][C2(S).fl] || '',
    list: S => { const f = C2(S).fl; return [{ t: '물에 담그기', ok: f >= 1 }, { t: '건져 널기', ok: f >= 3 }, { t: '두드려 섬유 고르기', ok: f >= 4 }]; },
    target: S => { const f = C2(S).fl; return f === 3 ? { x: C2SPOT.rack[0], z: C2SPOT.rack[1] } : { x: SPOTS.canal[0], z: SPOTS.canal[1] }; },
    enter(S, G, re) { if (!re) say([N('ameni', '거둔 아마는 바로 쓰는 게 아니란다. 물에 담갔다가, 말렸다가, 두드려야 실이 나와. 같이 하자.')]); amWalk(SPOTS.canal[0] - 2, SPOTS.canal[1] + 1.5); },
    check: S => C2(S).fl >= 4, next: 'c2_store' },
  c2_seasons: { ch: 3, obj: S => { const c = C2(S); return c.se >= 3 ? '여러 해가 흘렀어요' : SEAS[c.se][0]; },
    list: S => { const c = C2(S), t = c.st || {}; return c.se === 0 ? [{ t: '흙벽돌 찍기', ok: !!t.brick }, { t: '곡식 자루 높은 곳으로', ok: !!t.lift }] : c.se === 1 ? [{ t: '씨앗 나눠 주기', ok: !!t.seed }, { t: '소에 쟁기 매기', ok: !!t.plough }] : [{ t: '곡식 세어 장부에 적기', ok: !!t.count }]; },
    target: S => { const c = C2(S), t = c.st || {}; return c.se === 0 ? (!t.brick ? { x: C2SPOT.brick[0], z: C2SPOT.brick[1] } : { x: SPOTS.store[0], z: SPOTS.store[1] }) : c.se === 1 ? (!t.seed ? { x: C2SPOT.seed[0], z: C2SPOT.seed[1] } : { x: C2SPOT.plough[0], z: C2SPOT.plough[1] }) : { x: SPOTS.store[0], z: SPOTS.store[1] }; },
    enter(S, G, re) { const c = C2(S); if (!re) { c.se = 0; c.st = {}; fade(() => { S.day += 90; S.time = 8; }, () => seasonStart(S)); } },
    check: S => C2(S).se >= 3, done(S, G, next) { cinBless(S, G, next); }, next: 'c2_tempt1' }
};
/* ① Ameni's welcome now ends with 「따라오너라」 and the tour (the jar comes in the morning) */
steps.c2_arrive.talk.ameni = (S, G) => {
  say([EG('ameni', '엠 헤테프… 이-크 레크?', '평안하냐… 어디서 왔느냐?'),
    T('요셉은 한 마디도 알아들을 수 없었습니다.', '시편 81:5 참고'),
    N('ameni', '가나안 말을 하는구나. 여기는 시위대장 보디발 나리의 집이다. 자, 물항아리를 받으렴. 첫 일은 내가 알려 주마.', '', 'tender')],
  () => { learn('hotep'); G.go('c2_work'); });
};
Object.assign(steps.c2_work, {
  obj: '부엌에 물 한 번 가져다주기', list: () => [],
  enter(S, G) { stage(S, G); if (!G.tool('jar')) G.giveTool('jar'); G.hold('jar'); },
  check: S => qd(S, 'w1'),
  done(S, G, next) { next(); }, next: 'c2_store'
});
for (const sp of specials) if (['quern', 'feedOx'].includes(sp.id)) sp.on = () => false;
/* the night line of the old c2_quiz moves to the first night (it now leads to Ameni's evening story) */
{ const say0 = GG.UI.say; GG.UI.say = function (lines, cb) { const S = GG.Game.S && GG.Game.S(); if (S && S.step === 'c2_quiz' && Array.isArray(lines)) lines = lines.filter(l => !(l && /그날 밤, 요셉은 종들의 숙소에 누워/.test(l.t || ''))); return say0.call(this, lines, cb); }; }
/* (v18.72 Ameni's evening story — his past and Joseph's words about his father — was not in Scripture: c2_quiz goes straight on to the night) */
steps.c2_night1.done = (S, G, next) => next();
Object.assign(steps.c2_store, {
  obj: '서기관 이피와 곳간 장부 맞추기', list: () => [], target: 'npc:scribe',
  enter(S, G) { stage(S, G); },
  check: S => qd(S, 'ledger'),
  talk: { scribe(S, G) {
    if (S.q.ledger) return false;
    S.q.shelf = { wine: 14, oil: 9, grain: 22, figs: 6 };
    ledgerPuzzle(S, G);
  } }
});
for (const sp of specials) if (sp.id.startsWith('sh_')) sp.on = () => false;
/* ⑥ the feast is prepared first: bread with Henu, wine jars, lotus */
Object.assign(steps.c2_banquet, { enter(S, G, re) { setTimeout(() => { if (G.S().step === 'c2_banquet') G.go('c2_manage'); }, 0); /* v18.72 (Potiphar's feast was not in Scripture: an old save here goes on to 39:4) */ },
  obj: S => S.q.prepDone ? `잔치에서 보디발과 손님들 섬기기 (${Math.min(4, S.q.served || 0)}/4)` : '잔치 준비 · 헤누를 돕기',
  target: S => { if (!S.q.prepDone) { const pr = C2(S).prep || {}; return !pr.bread ? { x: -10.6, z: 43.6 } : !pr.wine ? { x: SPOTS.store[0], z: SPOTS.store[1] } : { x: SPOTS.pool[0], z: SPOTS.pool[1] }; } return S.q.carry ? 'npc:' + (S.q.want || 'guest1') : { x: -39.2, z: 43.1 }; } });
{ const l0 = steps.c2_banquet.list; steps.c2_banquet.list = (S, G) => S.q.prepDone ? l0(S, G) : (pr => [{ t: '헤누와 빵 굽기', ok: !!pr.bread }, { t: '포도주 단지 나르기', ok: !!pr.wine }, { t: '연꽃 꽂기', ok: !!pr.lotus }])(C2(S).prep || {}); }
Object.assign(steps.c2_manage, {
  obj: '가정 총무가 되어 청지기 네브 만나기', list: () => [], target: 'npc:neb',
  check: S => qd(S, 'nebOk'), next: 'c2_tempt1',
  done(S, G, next) { cinBless(S, G, next); }
});
const nebHandover = steps.c2_manage.talk.neb;
steps.c2_manage.talk = { neb: nebHandover };
for (const sp of specials) if (sp.id === 'assign') sp.on = () => false;

Object.assign(steps.c2_tempt2, {
  obj: '여인의 청을 거절하다', list: () => [], target: null, talk: {},
  enter(S, G) { stage(S, G); },
  check: () => true,
  done(S, G, next) {
    say([T('여인이 날마다 요셉에게 청하였으나, 요셉이 듣지 아니하여 함께 있지도 아니하니라.', '창세기 39:10')], next);
  },
  next: 'c2_tempt3'
});
// ------------------------------------------------------------------ tick + order
function ch2Tick(dt, S) { if (!S) return; try { lookAge(S); const c = S.q.c2; if (!c && !S.q.jail) return; if (S.step === 'c2_tour') tourTick(dt, S, c); if (S.step === 'c2_days') daysTick(S, c); } catch (e) { console.error('ch2', e); } }
function tourTick(dt, S, c) { if (!c || GG.UI.busy() || GG.Cine.on || c.tour >= TOUR.length) return; const G = Gm(), a = G.npc('ameni'); if (!a) return;
  if (c.arrived !== c.tour) { const [x, z] = TOUR[c.tour]; c.wk = (c.wk || 0) + dt; /* a well or a wall in the way: after 30 s (or within 3 m) he is there */
    if (Math.hypot(a.x - x, a.z - z) > 3 && c.wk < 30) { if (!a.walk) G.npcWalk('ameni', x, z, null, 1.5, TOUR[c.tour][3] || route(a.x, a.z, x, z)); return; } a.walk = null; c.arrived = c.tour; c.wk = 0; }
  if (a.walk) return;
  if (G.dist(a.x, a.z) > 6) { c.twait = (c.twait || 0) + dt; if (c.twait > 5) { c.twait = 0; GG.Life.bubble('ameni', '이쪽이다, 얘야!', 2.4); } return; }
  c.twait = 0; face('ameni', G.P.x, G.P.z); const line = TOUR[c.tour][2]; c.tour++; GG.UI.quest(); say([N('ameni', line)], () => G.checkStep()); }
{ const keys = Object.keys(steps), cut = keys.indexOf('c2_arrive'), tail = keys.slice(cut + 1).map(k => [k, steps[k]]); for (const [k] of tail) delete steps[k];
  steps.c2_tour = CH2.c2_tour; steps.c2_supper = CH2.c2_supper;
  for (const [k, v] of tail) { steps[k] = v; if (k === 'c2_quiz') steps.c2_story = CH2.c2_story; if (k === 'c2_night1') steps.c2_days = CH2.c2_days; if (k === 'c2_field') steps.c2_flax2 = CH2.c2_flax2; if (k === 'c2_manage') steps.c2_seasons = CH2.c2_seasons; }
  steps.c2_night1.next = 'c2_days'; steps.c2_field.next = 'c2_flax2';
  ORDER = Object.keys(steps); }

/* v18.80 the flax field without the same move eight times: pull a few by the roots, bind the bundle, carry it to the canal (the workers pull the rest) */
const FBIND2 = [4, 51], FDROP2 = [1.2, 66.4];
Object.assign(steps.c2_field, { list: S => { const c = C2(S), n = Math.min(3, S.q.flax || 0); return [{ t: `아마를 뿌리째 뽑기 (${n}/3)`, ok: n >= 3 }, { t: '일꾼들과 아마 다발 묶기', ok: !!c.fBind }, { t: '다발을 지고 운하 곁으로', ok: !!c.fDrop }, { t: '진흙에 빠진 송아지 구하기', ok: qd(S, 'calf') }]; },
  target: S => { const c = C2(S); if ((S.q.flax || 0) < 3) return 'field:pflax'; if (!c.fBind) return { x: FBIND2[0], z: FBIND2[1] }; if (!c.fDrop) return { x: FDROP2[0], z: FDROP2[1] }; return !qd(S, 'calf') ? 'spot:canal' : null; },
  check: S => { const c = C2(S); return (S.q.flax || 0) >= 3 && !!c.fBind && !!c.fDrop && qd(S, 'calf'); } });
GG.Game.CTX.push(function (S) { const G = Gm(), p = G.P; if (!S || S.step !== 'c2_field' || G.cineOn || GG.UI.busy()) return null; const c = C2(S), out = [];
  const at = (x, z, r, o) => { const d = Math.hypot(x - p.x, z - p.z); if (d < (r || 2.6)) out.push(Object.assign({ d: d - 0.8, x, z, y: 1, noMagnet: true, story: true }, o)); };
  if ((S.q.flax || 0) >= 3 && !c.fBind) at(FBIND2[0], FBIND2[1], 3, { label: '일꾼들과 아마 다발 묶기', key: 'c2FBind', use: () => GG.UI.minigame('count', { title: '다발 묶기', hint: '뽑은 아마를 한 아름 모아 끈으로 세 번 감아 매요.', need: 3, btn: '감기', unit: '번' }, ok => { if (!ok) return; c.fBind = 1; p.carry = 'basket'; act('pick', 0.8);
    for (const k in S.plots) if (k.startsWith('pflax:') && S.plots[k].s === 2) delete S.plots[k]; GG.Game.ENT.plotsDirty = true; /* (the workers pulled the rest) */
    GG.UI.quest(); GG.UI.toast('일꾼들이 나머지 아마를 다 뽑았어요 · 다발을 지고 운하 곁으로'); }) });
  if (c.fBind && !c.fDrop) at(FDROP2[0], FDROP2[1], 2.8, { label: '운하 곁에 아마 다발 내려놓기', key: 'c2FDrop', use: () => { c.fDrop = 1; p.carry = null; act('pick', 0.8); G.sfx('thud', { vol: 0.4 }); GG.UI.quest(); setTimeout(() => GG.Life.bubble('cowboy', '형! 송아지가 진흙에 빠졌어요!', 3.2), 900); } });
  return out.length ? out : null; });
