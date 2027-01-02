// =================================================================== v18.77 5장 다시 짜기 · 「일곱 해 풍년」 (e_ch5.js · 설계표_5장_v18_74.md)
/* 창 41:46–54. 메인 이야기에는 성경에 없는 일 · 만남 · 대사를 넣지 않아요. 요셉의 말은 성경 말씀만(41:34–36 · 41:51–52).
   ① 순찰(41:46): 버금 수레 배우기 · 세 마을 돌며 설득하기(요셉의 말은 바로 앞에서 아뢴 41:34–36) · 곳간 터 재기
   ② 풍년 첫해(41:47): 왕실 밭 두 이랑 · 쟁기질 → 씨 뿌리기 → 나흘 기다림 → 거두기 → 단 묶기 → 타작 → 키질(오후 바람) → 자루 → 오분의 일(41:34)
   ③ 성읍 곳간(41:48 「각 성에 저장하되」): 터 다지기 → 기초 돌 → 벽돌(사흘 말리기) → 벽 다섯 켜(하루 한 켜) → 문 → 둥근 지붕 → 회칠 → 첫 곡식
      · 기다리는 동안 곁이야기를 할 수 있어요(game.js CALM) · 서쪽 · 남쪽 곳간은 장면으로
   ④ 므낫세(41:50–51) ⑤ 해마다 쌓기: 둘째 해 거둔 곡식을 수레로 서쪽 · 남쪽 곳간에 ⑥ 에브라임(41:52) ⑦ 세기를 그침(41:49) ⑧ 풍년이 그침(41:53–54) */
const C5 = S => S.q.c5 || (S.q.c5 = {});
const FIELD5 = 'royal', ROWS5 = [0, 1];
const THRESH5 = [-61.5, -151], STONE5 = [24.5, -58.5], BRICK5 = [-41.5, -113.5];
const GR5 = id => sites.find(s => s.id === id);
const field5 = () => fields.find(f => f.id === FIELD5);
const rowPos5 = j => { const F = field5(); return [F.x, F.z + (j - (F.rows - 1) / 2) * F.ts]; };
const rowIds5 = j => { const F = field5(), out = []; for (let i = 0; i < F.cols; i++) out.push(FIELD5 + ':' + i + ',' + j); return out; };
const plots5 = () => ROWS5.flatMap(rowIds5);
const ripe5 = S => plots5().filter(k => { const p = S.plots[k]; return p && p.s === 2 && p.c === 'wheat' && p.st >= 3; }).length;
const growing5 = S => plots5().filter(k => { const p = S.plots[k]; return p && p.s === 2 && p.c === 'wheat'; }).length;
const MG5 = (kind, o, then) => GG.UI.minigame(kind, o, ok => { if (!ok) { Gm().sfx('fail', { vol: 0.4 }); GG.UI.toast('한 번 더 해 봐요'); return; } then(); });
const hr5 = S => S.time % 24;
const sinceDay = (S, d) => S.day > (d === undefined ? -1 : d);

// ------------------------------------------------------------------ ① 순찰 · 세 마을 설득 · 곳간 터 재기 (41:46)
const SITE5 = [['A', 'granA', '성읍'], ['B', 'granB', '서쪽 마을'], ['C', 'granC', '남쪽 마을']];
Object.assign(steps.c5_patrol, {
  obj: '성읍의 감독관과 곳간 터 정하기', list: () => [], target: 'npc:overseerC',
  enter(S, G, re) {
    stage(S, G); S.q.chariotOk = 1; S.q.needCart = 0; /* (「그가 바로 앞을 떠나 애굽 온 땅을 순찰하니」는 걷기 시작하면 떠올라요: js/after.js) */
  },
  check: S => qd(S, 'metC'),
  done(S, G, next) { next(); }, next: 'c5_build'
});
Object.assign(steps.c5_patrol.talk, {
  /* the wagon master teaches (no 「shall I learn?」 answer of Joseph's) */
  cartMan(S, G) { if (!S.q.needCart) return false; say([N('cartMan', '총리님! 바로께서 내리신 버금 수레입니다.', '창세기 41:43'), N('cartMan', '말은 제가 길들여 놓았습니다. 곡식 표본 자루도 짐칸에 실어 두었으니 서쪽 촌장에게 전해 주십시오.'),
    N('cartMan', '천천히 몰면 온종일도 가지만, 줄곧 달리면 금세 지칩니다.'),
    N('cartMan', '서기 카이가 성읍 감독관에게 갈 일이 있습니다. 옆자리에 태워 주십시오.'), T('수레 뒤에서 A로 올라요. 왼쪽 스틱으로 방향을 잡고, 「전진」을 한 번 누르면 걷고 두 번이면 보통 걸음, 세 번부터는 달려요. 「정지」로 세우고, 사람 곁에서 「태우기」를 누르면 옆자리에 태워요.')], () => { S.q.cartTut = 1; S.q.needCart = 0; S.cartStore = S.cartStore || {}; S.cartStore.qSample = 1; G.UI.quest(); }); },
  overseerC(S, G) { if (S.q.metC) return false; const pax = qd(S, 'tPax');
    say([N('overseerC', '총리님! 바로께서 명하신 대로 성읍 동쪽에 곳간 터를 닦아 두었습니다. 말뚝과 줄도 쳐 두었지요.'), N('overseerC', '우니의 마당에 흙벽돌을 줄지어 말리고 있습니다. 터를 한번 재어 보시지요.')]
      .concat(pax ? [N('kaiClerk', '감독관님, 곳간에 들어오는 곡식은 제가 날마다 장부에 적겠습니다.'), N('overseerC', '서기 카이까지 오셨군요! 장부가 있으면 한 톨도 새지 않겠습니다.', '', 'happy'), N('kaiClerk', '총리님, 여기까지 태워 주셔서 감사합니다. 걸어왔으면 해가 졌을 겁니다.', '', 'happy')] : []),
      () => { tick(S, 'metC'); if (pax && GG.Cart && GG.Cart.kaiOff) GG.Cart.kaiOff(); }); },
  /* v18.77 the villages are persuaded with Joseph's own words before Pharaoh (41:34–36) — the only words of his here */
  overseerW(S, G) { if (S.q.metW) return false;
    const inBag = G.inv('qSample') > 0, inCart = !!(S.cartStore && S.cartStore.qSample), inBox = !inBag && !inCart && Object.keys(S).some(k => (k === 'store' || /^horseBox_/.test(k)) && S[k] && S[k].qSample > 0);
    if (inBox || (!inBag && inCart)) { say([N('overseerW', '총리님, 바로께서 곡식 표본을 보내신다 들었습니다. 우리 마을 곡식과 견주어 보고 싶습니다.'), T(inBox ? '곡식 표본 자루를 다른 곳에 맡겨 두었어요. 가져와서 다시 와요.' : '곡식 표본 자루는 수레 짐칸에 있어요. 꺼내서 다시 말을 걸어요.')], () => { S.q.sampleAsk = inBox ? 2 : 1; G.UI.quest(); if (!inBox && GG.UI.help) setTimeout(() => GG.UI.help('cartBox', '짐칸에서 꺼내기', '수레 뒤에 서면 뜨는 「짐칸」 단추를 누르거나, 수레 위에서 「짐칸」 단추를 눌러요 · 곡식 표본 자루를 눌러 가방에 넣고 촌장에게 다시 말을 걸어요'), 300); }); return; }
    say([N('overseerW', '오분의 일이라니요, 총리님! 풍년에 곡식을 왜 쌓아 둡니까? 지금 팔면 다 금이 될 텐데!', '', 'angry'),
      { n: '', t: '요셉은 바로 앞에서 아뢴 말을 촌장에게 들려주었어요. 무엇이라 했을까요?', choices: [
        { t: '「애굽 땅에 임할 일곱 해 흉년을 예비하시면 땅이 이 흉년을 인하여 멸망치 아니하리이다」', ok: true },
        { t: '「바로의 명이니 따르지 않으면 벌을 받으리라」', ok: false, fb: '요셉이 바로 앞에서 한 말은 겁을 주는 말이 아니었어요. 흉년을 예비하자는 말이었어요(창 41:36).' },
        { t: '「곡식을 쌓아 두면 값이 오르리라」', ok: false, fb: '요셉의 계획은 돈벌이가 아니었어요. 흉년에 땅이 망하지 않게 하는 것이었어요(창 41:36).' }] },
      J('이와 같이 그 곡물을 이 땅에 저장하여 애굽 땅에 임할 일곱 해 흉년을 예비하시면 땅이 이 흉년을 인하여 멸망치 아니하리이다.', '창세기 41:36'),
      N('overseerW', '…칠 년 흉년이라. 제 손녀가 이제 막 걸음마를 뗐습니다. 알겠습니다, 총리님. 서쪽 마을은 오분의 일을 바치겠습니다.', '', 'tender'), T('요셉은 곡식 표본 자루를 촌장에게 건넸어요.')],
      () => { if (G.inv('qSample') > 0) G.take('qSample', 1); else if (S.cartStore && S.cartStore.qSample) delete S.cartStore.qSample; S.q.sampleAsk = 0; GG.UI.pop && GG.UI.pop('곡식 표본을 전했어요', '퀘스트 물건', 'sack'); tick(S, 'metW'); }); },
  overseerS(S, G) { if (S.q.metS) return false;
    say([N('overseerS', '총리님, 저희 마을도 따르겠습니다. 다만… 해마다 거둔 것을 바치면 우리 아이들은 무엇을 먹습니까?', '', 'sad'),
      { n: '', t: '요셉은 바로 앞에서 아뢴 말을 들려주었어요. 무엇이라 했을까요?', choices: [
        { t: '「그 일곱 해 풍년에 애굽 땅의 오분의 일을 거두되」', ok: true },
        { t: '「거둔 것을 모두 바치라」', ok: false, fb: '요셉이 바로 앞에서 말한 것은 오분의 일이었어요(창 41:34).' },
        { t: '「바치지 않아도 되리라」', ok: false, fb: '오분의 일은 거두어 각 성에 쌓아 두어야 했어요(창 41:34–35).' }] },
      J('바로께서는 또 이같이 행하사 국중에 여러 관리를 두어 그 일곱 해 풍년에 애굽 땅의 오분의 일을 거두되', '창세기 41:34'),
      N('overseerS', '다섯에 하나라면… 넷은 우리 몫이군요! 곳간 터는 마을 서쪽 언덕 위라 들었습니다. 거기라면 강물이 넘쳐도 물 한 방울 들지 않겠지요.', '', 'happy')], () => tick(S, 'metS')); } });

// ------------------------------------------------------------------ ② 풍년 첫해 · 왕실 밭 한 바퀴 (41:47–48 · 41:34)
const CH5 = {};
CH5.c5_farm = { ch: 6, obj: S => farmObj5(S), list: S => { const c = C5(S), r = ripe5(S), g = growing5(S); return [
    { t: '소와 쟁기로 이랑 갈기 (' + Math.min(2, c.plow || 0) + '/2)', ok: (c.plow || 0) >= 2 }, { t: '밀 씨 뿌리기 (' + Math.min(2, c.sow || 0) + '/2)', ok: (c.sow || 0) >= 2 },
    { t: '밀이 자라기를 기다리기 · 나흘', ok: !!c.harvest || (g > 0 && r === g) }, { t: '낫으로 밀 거두기 · 네 칸 (나머지는 일꾼들과)' + ((c.sow || 0) >= 2 && !c.harvest && g ? ` (${Math.min(4, plots5().length - g)}/4)` : ''), ok: !!c.harvest },
    { t: '거둔 밀 단 묶기', ok: !!c.bind }, { t: '타작마당 · 소가 밟아 이삭 떨기', ok: !!c.thresh }, { t: '키질하기 (바람 부는 오후)', ok: !!c.winnow }, { t: '자루에 담기', ok: !!c.bag }, { t: '서기 카이와 오분의 일 나누기', ok: !!c.fifth }]; },
  enter(S, G, re) { G.unlock(FIELD5); (S.irrigated = S.irrigated || {})[FIELD5] = 1; if (!G.tool('sickle')) G.giveTool('sickle');
    if (!re) narr([{ kick: '풍년 첫해 · 왕실 밭', title: '한 해 농사', t: '나일 물이 물러간 왕실 밭에 검은 흙이 드러났어요. 일꾼들과 함께 이랑을 갈고, 씨를 뿌리고, 거두어 곳간 몫을 떼어 놓아요. 밀이 자라는 동안에는 곁이야기를 하러 다녀와도 돼요.', ref: '' }]); },
  target: S => { const c = C5(S); if ((c.plow || 0) < 2) { const [x, z] = rowPos5(ROWS5[c.plow || 0]); return { x, z }; } if ((c.sow || 0) < 2) { const [x, z] = rowPos5(ROWS5[c.sow || 0]); return { x, z }; }
    if (!c.harvest) { const [x, z] = rowPos5(0.5); return { x, z }; } if (!c.bind) { const [x, z] = rowPos5(0.5); return { x, z }; } if (!c.fifth && c.bag) return 'npc:kaiClerk'; return { x: THRESH5[0], z: THRESH5[1] }; },
  check: S => !!C5(S).fifth,
  done(S, G, next) { narr([{ kick: '창세기 41:48', title: '각 성에 저장하되', t: '요셉이 애굽 땅에 있는 그 칠 년 곡물을 거두어 각 성에 저축하되, 각 성 주위의 밭의 곡물을 그 성 중에 저장하매. 이제 성읍 곳간을 지어요.', ref: '창세기 41:48' }], next); }, next: 'c5_build',
  talk: { kaiClerk(S, G) { const c = C5(S); if (!c.bag || c.fifth) return false;
    say([N('kaiClerk', '총리님, 열 자루가 나왔습니다. 바로께 드릴 오분의 일은 몇 자루입니까?'),
      { n: '', t: '열 자루의 오분의 일은? (서기관 이피에게 배운 애굽 숫자: │ 하나 · ∩ 열)', choices: [{ t: '││ (두 자루)', ok: true }, { t: '│││││ (다섯 자루)', ok: false, fb: '다섯 자루는 절반이에요. 다섯 자루마다 한 자루씩이니, 열 자루라면 두 자루예요.' }, { t: '∩ (열 자루)', ok: false, fb: '그러면 밭 임자 몫이 하나도 없어요. 다섯에 하나씩이에요.' }] },
      N('kaiClerk', '두 자루는 곳간 몫, 여덟 자루는 밭 임자 몫. 장부에 적었습니다.', '', 'happy'), T('곳간이 서기 전까지, 곳간 몫 두 자루는 성읍 창고에 맡겨 두었어요.')], () => { c.fifth = 1; GG.UI.quest(); G.checkStep(); }); } } };
function farmObj5(S) { const c = C5(S), r = ripe5(S), g = growing5(S);
  if ((c.plow || 0) < 2) return '왕실 밭 · 소와 쟁기로 이랑 갈기'; if ((c.sow || 0) < 2) return '왕실 밭 · 밀 씨 뿌리기';
  if (!c.harvest && g && r < g) { const left = Math.max(1, 4 - (S.day - (c.sowDay || S.day))); return `밀이 자라기를 기다리기 · ${left}일쯤 (곁이야기를 해도 돼요)`; }
  if (!c.harvest) return '낫으로 밀 거두기 (낫을 손에 들고 밭에서 A)'; if (!c.bind) return '거둔 밀 단 묶기'; if (!c.thresh) return '타작마당 · 소가 밟아 이삭 떨기';
  if (!c.winnow) return hr5(S) >= 13 && hr5(S) < 18.5 ? '키질하기 · 바람이 불어요' : '키질하기 · 바람이 부는 오후(1시~6시)까지 기다리기'; if (!c.bag) return '자루에 담기'; return '서기 카이와 오분의 일 나누기'; }
let OX5 = 0;
function ox5(on, x, z) { const G = Gm(); if (on) { if (!G.npc('ox5')) G.spawnNPC({ id: 'ox5', name: '황소', animal: 'cow', x, z, face: Math.PI / 2, noTalk: true, noTag: true, noBond: true }); else G.npcTo('ox5', x, z, Math.PI / 2, false); OX5 = 1; }
  else if (G.npc('ox5')) { G.removeNPC('ox5'); OX5 = 0; } }
function plow5(S, G, j) { const c = C5(S), F = field5(), [x, z] = rowPos5(j), x0 = F.x - F.cols * F.ts / 2 - 1.2, x1 = F.x + F.cols * F.ts / 2 + 1.2;
  ox5(true, x0, z); G.teleport(x0 - 1.6, z, Math.PI / 2); const ox = G.npc('ox5'); if (ox) G.npcWalk('ox5', x1, z, null, 0.7);
  MG5('push', { title: '쟁기질', hint: '황소가 쟁기를 끌어요. 쟁기 자루를 꾹 눌러 이랑이 곧고 깊게 나도록 해요.', need: 8, dur: 14, btn: '누르기', unit: '고랑' }, () => {
    for (const k of rowIds5(j)) { S.plots[k] = { s: 1 }; } G.ENT.plotsDirty = true; G.FX.burst(x, hAt(x, z) + 0.2, z, 24, { c: [0.35, 0.25, 0.18], sp: 2, up: 1.2, spread: 5 });
    c.plow = (c.plow || 0) + 1; ox5(false); GG.UI.toast(c.plow >= 2 ? '두 이랑을 다 갈았어요 · 이제 씨를 뿌려요' : '한 이랑을 갈았어요'); GG.UI.quest(); }); }
function sow5(S, G, j) { const c = C5(S), [x, z] = rowPos5(j); act('plant', 1.2);
  MG5('rhythm', { title: '씨 뿌리기', hint: '박자에 맞춰 한 줌씩 흩뿌려요. 고르게 뿌려야 고르게 나요.', beats: 14, need: 9 }, () => {
    for (const k of rowIds5(j)) { S.plots[k] = { s: 2, c: 'wheat', st: 0, g: 0, w: 1 }; } G.ENT.plotsDirty = true; c.sow = (c.sow || 0) + 1; if (c.sow >= 2) c.sowDay = S.day;
    GG.UI.toast(c.sow >= 2 ? '씨를 다 뿌렸어요 · 나흘쯤 지나면 거둘 수 있어요 (곁이야기를 해도 돼요)' : '한 이랑에 씨를 뿌렸어요'); GG.UI.quest(); }); }
function bind5(S, G) { act('gather', 1.4); MG5('wrestle', { title: '단 묶기', hint: '밀 한 아름을 모아 짚 끈으로 꽉 조여 묶어요.', need: 6, dur: 14, btn: '조이기', unit: '단' }, () => { C5(S).bind = 1; GG.UI.toast('밀단을 묶어 타작마당으로 날랐어요'); GG.UI.quest(); }); }
function thresh5(S, G) { const [x, z] = THRESH5; ox5(true, x + 2.6, z); const path = []; for (let k = 1; k <= 8; k++) { const a = k / 8 * Math.PI * 2; path.push([x + Math.cos(a) * 2.6, z + Math.sin(a) * 2.6]); } G.npcWalk('ox5', path[7][0], path[7][1], null, 0.9, path.slice(0, 7)); G.teleport(x + 3.6, z + 2.4, -2.2);
  MG5('balance', { title: '타작', hint: '황소가 마당을 돌며 이삭을 밟아요. 고삐를 잡고 소가 원 밖으로 나가지 않게 가운데를 지켜요.', dur: 10 }, () => { C5(S).thresh = 1; ox5(false); GG.UI.toast('이삭이 다 떨어졌어요 · 오후 바람에 키질해요'); GG.UI.quest(); }); }
function winnow5(S, G) { const h = hr5(S); if (h < 13 || h >= 18.5) { GG.UI.toast('아직 바람이 없어요 · 바람은 오후 1시부터 6시 사이에 불어요'); return; } act('gather', 1.2);
  MG5('rhythm', { title: '키질', hint: '바람이 불 때 낟알을 높이 던져 올려요. 가벼운 겨는 날아가고 낟알만 떨어져요.', beats: 16, need: 10 }, () => { C5(S).winnow = 1; G.FX.burst(THRESH5[0], hAt(THRESH5[0], THRESH5[1]) + 1.4, THRESH5[1], 30, { c: [0.95, 0.85, 0.55], sp: 2.4, up: 2.2 }); GG.UI.toast('겨가 바람에 날아가고 낟알만 남았어요'); GG.UI.quest(); }); }
function bag5(S, G) { act('pick', 1); MG5('count', { title: '자루에 담기', hint: '낟알을 자루에 퍼 담아요. 자루 열 개.', need: 10, dur: 14, btn: '담기', unit: '자루' }, () => { C5(S).bag = 1; GG.UI.toast('곡식 열 자루 · 서기 카이에게 가요'); GG.UI.quest(); G.checkStep(); }); }

// ------------------------------------------------------------------ ③ 성읍 곳간 · 직접 공들여 (41:48)
const W5 = ['일꾼 메리', '일꾼 세티', '일꾼 아메'];
const WK5 = [[-3.6, 4.2, 'swing'], [3.8, 4.4, 'gather'], [5.8, -1.2, 'pick']];
/* (the crews of the two other towns: close enough together for a phone held upright) */
const WKX5 = [[1.0, 4.9, 'swing'], [3.3, 4.7, 'gather'], [5.0, 5.2, 'pick']];
function workers5(on, site, pre) {
  const G = Gm(), s = site || GR5('granA');
  (site ? WKX5 : WK5).forEach(([dx, dz, act], i) => {
    const id = (pre || 'gw5_') + i; if (site && site.id === 'granC') dx = -dx; /* (there the lens stands on the other side) */
    if (on && !G.npc(id)) G.spawnNPC({ id, name: W5[i], look: i === 1 ? LOOK.farmerThin : LOOK.farmer,
      x: s.x + dx, z: s.z + dz, face: Math.atan2(-dx, -dz), noTalk: true, noTag: true, noBond: true, act });
    if (!on && G.npc(id)) G.removeNPC(id);
  });
}

CH5.c5_build = {
  ch: 6, obj: '성읍 곳간 짓고 첫 곡식 들이기',
  enter(S, G) { G.unlock('royal'); S.q.c5carry = 0; workers5(true); },
  target: () => { const s = GR5('granA'); return { x: s.x, z: s.z + 3.6 }; },
  check: S => !!C5(S).firstGrain,
  done(S, G, next) { twoGranaries5(S, G, next); }, next: 'c5_manasseh'
};
function finishGranary5(S, G, site, opt) {
  if (S.built[site.id]) return;
  S.siteWork = S.siteWork || {};
  S.siteWork[site.id] = { opt, n: (site.work || 9) - 1 };
  G.siteWork(site);
}
function startGranary5(S, G) {
  const site = GR5('granA'), { x, z } = site, h = hAt(x, z);
  act('pick', 1);
  cine([{ cam: [x + 7, h + 4, z + 9], look: [x, h + 2, z], dur: 6, music: 'j_plenty',
    fn: () => finishGranary5(S, G, site, { shape: 'dome', finish: 'white', band: 'blue' }),
    t: '일꾼들이 함께 흙벽돌을 쌓아 성읍의 곳간을 세웠습니다.' }],
  () => firstGrain5(S, G));
}
function firstGrain5(S, G) { const s = GR5('granA'), h = hAt(s.x, s.z), sc = G.npc('scribeR');
  cine([{ fn: () => { G.teleport(s.x + 1.4, s.z + 3.2, Math.PI); if (sc) G.npcTo('scribeR', s.x - 2.2, s.z + 4.2, 2.6, false); }, cam: [s.x + 6, h + 3.4, s.z + 9], look: [s.x, h + 3, s.z], dur: 6, t: '곳간 몫 두 자루가 꼭대기 구멍으로 쏟아져 들어갔습니다. 왕궁 서기관이 곳간 장부에 첫 줄을 적었습니다.' }], () => { C5(S).firstGrain = 1; G.checkStep(); }); }
function twoGranaries5(S, G, next) {
  const b = GR5('granB'), c = GR5('granC'), hb = hAt(b.x, b.z), hc = hAt(c.x, c.z);
  const fin = id => finishGranary5(S, G, GR5(id), { shape: 'dome', finish: id === 'granB' ? 'ochre' : 'white', band: id === 'granB' ? 'red' : 'green' });
  workers5(false);
  /* v62 the words told of men building, and the picture was an empty field: half a wall stands, three men are at it, and it rises by a course while we look */
  const raise = (id, n) => { if (S.built[id]) return; S.siteWork = S.siteWork || {}; S.siteWork[id] = { opt: { shape: 'dome', finish: id === 'granB' ? 'ochre' : 'white', band: id === 'granB' ? 'red' : 'green' }, n }; G.buildSiteMeshes(); }, crew = (s, on) => workers5(on, s, 'gwx_'); let up5 = 0;
  const grow = (id, t, a, z) => { const n = a + Math.min(z - a, Math.floor(Math.max(0, t - 1.2) / 1.9)); if (n > up5) { up5 = n; raise(id, n); const s = GR5(id); G.FX.burst(s.x, hAt(s.x, s.z) + 1.6, s.z, 18, { c: [0.82, 0.68, 0.48], sp: 2, up: 1.2, spread: 5, size: 0.11, life: 1.2 }); G.sfx('thud', { vol: 0.4, pitch: 0.9 }); } };
  cine([{ fn: () => { up5 = 4; raise('granB', 4); crew(b, true); }, each: t => grow('granB', t, 4, 6), cam: [b.x + 9.5, hb + 3.1, b.z + 11.5], cam2: [b.x + 7.4, hb + 2.7, b.z + 10], look: [b.x + 0.6, hb + 1.5, b.z + 0.8], fov: 0.92, keepFrame: true, dur: 6, music: 'j_plenty', t: '서쪽 마을에서도 일꾼들이 같은 차례로 곳간을 지었습니다. 터를 다지고, 벽돌을 말리고, 하루에 한 켜씩.' },
    { fn: () => { crew(b, false); fin('granB'); }, cam: [b.x + 8, hb + 4, b.z + 10], look: [b.x, hb + 2.4, b.z], dur: 5, t: '서쪽 마을 곳간이 섰습니다.' },
    { fn: () => { up5 = 5; raise('granC', 5); crew(c, true); }, each: t => grow('granC', t, 5, 7), cam: [c.x - 9.5, hc + 3.1, c.z + 11.5], cam2: [c.x - 7.4, hc + 2.7, c.z + 10], look: [c.x - 0.6, hc + 1.7, c.z + 0.8], fov: 0.92, keepFrame: true, dur: 6, t: '남쪽 마을의 곳간은 강물이 닿지 않는 언덕 위에 섰습니다.' },
    { fn: () => { crew(c, false); fin('granC'); }, keepFrame: true, cam: [c.x - 9, hc + 3.4, c.z + 12], cam2: [c.x - 10, hc + 4.2, c.z + 14.5], look: [c.x, hc + 2.4, c.z], fov: 0.9, /* v62 from the front, where the doors are (from behind, a dark post stood right before the lens) */ dur: 5, t: '이렇게 곳간 셋이 섰습니다.', ref: '창세기 41:48' }], () => { crew(c, false); GG.Game.musicOverride = null; next(); }); }

// ------------------------------------------------------------------ ④ ⑥ two sons (41:50–52) · only the Bible's words
function birthScene(S, G, which) { /* v18.77 (redeclared: no made-up words of Asenath's, no look east, no toddling Manasseh) */
  const ax = 7.6, az = -137.4, h = hAt(ax, az);
  if (which === 'manasseh') cine([
    { fn: () => { G.teleport(ax + 1.4, az + 1.8, -2.4); place('asenath', ax, az, 0.6, { sit: true }); S.time = GG.Game.clockTo(S, 19.6, 0); }, cam: [ax + 3.4, h + 1.6, az + 3.4], look: [ax + 0.6, h + 1, az + 0.8], dur: 7, music: 'j_night',
      t: '흉년이 들기 전에 요셉에게 두 아들을 낳되, 곧 온 제사장 보디베라의 딸 아스낫이 그에게 낳은지라.', ref: '창세기 41:50' },
    { cam: [ax + 1.45, h + 1.45, az + 0.5], look: [ax + 1.4, h + 1.55, az + 1.8], dur: 9, fov: 0.6, n: '요셉', t: '요셉이 그 장자의 이름을 므낫세라 하였으니, 하나님이 나로 나의 모든 고난과 나의 아비의 온 집 일을 잊어버리게 하셨다 함이요.', ref: '창세기 41:51', e: 'tender', fadeOut: 1.4 },
  ], () => { S.q.born1 = 1; GG.Game.musicOverride = null; const a = G.npc('asenath'); if (a) a.sit = false; S.day += 1; S.time = 7; G.go('c5_ephraim'); });
  else cine([
    { fn: () => { G.teleport(ax + 1.4, az + 1.8, -2.4); place('asenath', ax, az, 0.6, { sit: true }); S.time = GG.Game.clockTo(S, 18.4, 0); }, cam: [ax + 3.4, h + 1.6, az + 3.4], look: [ax + 0.6, h + 1, az + 0.8], dur: 6, music: 'j_hope', t: '아스낫이 둘째 아들을 낳았습니다.', ref: '창세기 41:50' },
    { cam: [ax + 1.45, h + 1.45, az + 0.5], look: [ax + 1.4, h + 1.55, az + 1.8], dur: 9, fov: 0.6, n: '요셉', t: '차자의 이름을 에브라임이라 하였으니, 하나님이 나로 나의 수고한 땅에서 창성하게 하셨다 함이었더라.', ref: '창세기 41:52', e: 'happy', fadeOut: 1.4 },
  ], () => { S.q.born2 = 1; GG.Game.musicOverride = null; const a = G.npc('asenath'); if (a) a.sit = false; G.go('c5_years'); });
}

// ------------------------------------------------------------------ ⑤ year by year (41:48): the second harvest to the west and south granaries
CH5.c5_haul = { ch: 6, obj: S => { const c = C5(S); return !c.load ? '성읍 곳간 앞 · 곡식 자루를 수레에 싣기' : !c.hB ? '수레를 몰고 서쪽 마을 곳간으로 (북쪽 나루 건너)' : !c.hC ? '수레를 몰고 남쪽 마을 곳간으로 (남쪽 나루 건너)' : '곳간 셋에 다 부었어요'; },
  list: S => { const c = C5(S); return [{ t: '성읍 곳간 앞에서 곡식 자루 싣기', ok: !!c.load }, { t: '서쪽 마을 곳간에 붓기', ok: !!c.hB }, { t: '남쪽 마을 곳간에 붓기', ok: !!c.hC }]; },
  enter(S, G, re) { if (!re) narr([{ kick: '풍년 둘째 해', title: '해마다 쌓기', t: '해마다 각 성 주위 밭의 곡물을 그 성의 곳간에 쌓았어요. 올해는 요셉이 몸소 버금 수레에 자루를 싣고 서쪽과 남쪽 곳간까지 가요.', ref: '창세기 41:48' }]); },
  target: S => { const c = C5(S), g = id => { const s = GR5(id); return { x: s.x, z: s.z + 4 }; }; return !c.load ? g('granA') : !c.hB ? g('granB') : !c.hC ? g('granC') : null; },
  check: S => { const c = C5(S); return !!(c.load && c.hB && c.hC); },
  done(S, G, next) { narr([{ kick: '풍년 둘째 해', title: '곳간마다', t: '세 곳간에 곡식 자루가 쌓여 갔습니다.', ref: '' }], next); }, next: 'c5_ephraim' };
const cartNear5 = (x, z, r) => { const G = Gm(), S = G.S(), cp = S.q.riding ? { x: G.P.x, z: G.P.z } : GG.Cart && GG.Cart.rearPos && GG.Cart.rearPos(); return !!cp && Math.hypot(cp.x - x, cp.z - z) < (r || 16); }; /* (riding: the wagon is where Joseph is) */
function haul5(S, G, k) { const c = C5(S), s = GR5(k === 'load' ? 'granA' : k === 'hB' ? 'granB' : 'granC');
  if (k !== 'load' && !cartNear5(s.x, s.z)) { GG.UI.toast('곡식 자루를 실은 버금 수레를 곳간 앞까지 몰고 와요'); return; }
  if (k === 'load' && !cartNear5(s.x, s.z, 20)) { GG.UI.status('loadCart','곳간 앞에 수레가 필요해요','왼쪽의 「수레 부르기」'); return; }
  act('pick', 1); MG5(k === 'load' ? 'balance' : 'count', k === 'load' ? { title: '자루 싣기', hint: '자루를 수레 짐칸에 고르게. 기울지 않게.', dur: 8 } : { title: '곡식 붓기', hint: '자루를 하나씩 풀어 곳간 구멍에 부어요.', need: 6, dur: 12, btn: '붓기', unit: '자루' }, () => {
    c[k] = 1; G.FX.burst(s.x, hAt(s.x, s.z) + 2, s.z, 24, { c: [0.95, 0.85, 0.55], sp: 1.6, up: 2 }); GG.UI.toast(k === 'load' ? '곡식 자루를 실었어요 · 서쪽 마을 곳간으로' : k === 'hB' ? '서쪽 곳간에 부었어요 · 이제 남쪽 마을로' : '남쪽 곳간에도 부었어요'); GG.UI.quest(); G.checkStep(); }); }

// ------------------------------------------------------------------ ⑦ 「세기를 그쳤더라」 (41:49)
CH5.c5_count = { ch: 6, obj: S => '성읍 곳간에서 서기관과 곡식 세기', list: S => [{ t: '곳간의 곡식 세기', ok: !!C5(S).counted }],
  enter(S, G, re) { if (!re) narr([{ kick: '풍년 여섯째 해', title: '곳간마다 가득', t: '해마다 곡식이 들어왔어요. 성읍 곳간 앞에서 왕궁 서기관이 장부를 펴고 기다려요.', ref: '' }]); },
  target: S => { const s = GR5('granA'); return { x: s.x, z: s.z + 4 }; }, check: S => !!C5(S).counted,
  done(S, G, next) { next(); }, next: 'c5_years' };
function count5(S, G) { const s = GR5('granA'), h = hAt(s.x, s.z);
  MG5('count', { title: '곡식 세기', hint: '서기관이 부르는 대로 자루를 세어요.', need: 12, dur: 14, btn: '하나', unit: '자루' }, () => {
    const sc = G.npc('scribeR'), q = sc ? [sc.x, sc.z] : [s.x - 4, s.z + 5.4], jx = q[0] + 1.5, jz = q[1] - 0.1; /* (the clerk and his roll are in the picture, Joseph stands by him and counts on) */
    cine([{ cut: true, fn: () => { G.teleport(jx, jz, -0.25); cpose('countOff', 3.2); if (sc) sc.emote = { k: 'tally', t: 0, dur: 6, amb: true }; }, cam: [q[0] + 1.6, h + 1.75, q[1] + 3.9], cam2: [q[0] + 1.4, h + 1.7, q[1] + 3.5], look: [q[0] + 0.9, h + 0.95, q[1]], fov: 0.95, dur: 4.4, t: '열둘, 스물넷, 백… 서기관의 장부가 금세 가득 찼어요.' },
      { fn: () => cpose(null), cam: [q[0] + 1.4, h + 1.7, q[1] + 3.5], look: [q[0] + 0.9, h + 0.95, q[1]], fov: 0.95, dur: 3.4, t: '그날 들어온 곡식이 또 곳간 앞에 쌓였어요.' }], () => {
      MG5('count', { title: '곡식 세기 · 또', hint: '수레가 끝없이 들어와요. 계속 세어요.', need: 16, dur: 14, btn: '하나', unit: '자루' }, () => {
        cine([{ cam: [s.x + 10, h + 5, s.z + 12], cam2: [s.x + 16, h + 9, s.z + 18], look: [s.x, h + 2, s.z], dur: 8, t: '저장한 곡식이 바다 모래 같이 심히 많아 세기를 그쳤으니 그 수가 한이 없음이었더라.', ref: '창세기 41:49' }], () => { C5(S).counted = 1; GG.UI.quest(); G.checkStep(); }); }); }); }); }

// ------------------------------------------------------------------ ⑧ the end of the plenty (41:53–54) · the old montage without its made-up line
function plentyMontage(S, G) { /* v18.77 (redeclared) */ const gs = sites.map(s => [s.x, s.z, hAt(s.x, s.z)]);
  cine([
    { fn: () => { LAND = 'plenty'; G.W().recolor(color); RT.sacks = 3; }, cam: [gs[0][0] + 12, gs[0][2] + 7, gs[0][1] + 10], cam2: [gs[0][0] + 8, gs[0][2] + 4, gs[0][1] + 7], look: [gs[0][0], gs[0][2] + 1.5, gs[0][1]], dur: 7, music: 'j_plenty', title: '풍년 일곱째 해', sub: '', t: '저장한 곡식이 바다 모래 같이 심히 많아 세기를 그쳤으니 그 수가 한이 없음이었더라.', ref: '창세기 41:49' },
    { fn: () => { LAND = 'famine'; G.W().recolor(color); }, hour: 13, cam: [-50, 16, 40], cam2: [-70, 20, 10], look: [-100, 1, 40], look2: [-110, 1, 0], dur: 9, music: 'j_famine', sfx: 'wind',
      t: '애굽 땅에 일곱 해 풍년이 그치고, 요셉의 말과 같이 일곱 해 흉년이 들기 시작하매, 각국에는 기근이 있으나 애굽 온 땅에는 식물이 있더니', ref: '창세기 41:53–54', fadeOut: 1.6 },
    { black: true, title: '일곱 해 흉년', sub: '창세기 41:53–42:9', cam: [-22, 6, -60], look: [-22, 1, -66], dur: 4 },
  ], () => { GG.Game.musicOverride = null; S.day += 7 * 360; G.go('c6_dry'); });
}

// ------------------------------------------------------------------ the actions (A)
GG.Game.CTX.push(function (S) { const G = Gm(), p = G.P; if (!S || G.cineOn || GG.UI.busy() || !/^c5_/.test(S.step || '')) return null; const st = S.step, c = C5(S), out = [];
  const at = (x, z, r, o) => { const d = Math.hypot(x - p.x, z - p.z); if (d < (r || 2.6)) out.push(Object.assign({ d: d - 0.8, x, z, y: 1, noMagnet: true, story: true }, o)); };
  if (st === 'c5_count' && !c.counted) { const s = GR5('granA'); at(s.x, s.z + 4, 5, { label: '서기관과 곳간 곡식 세기', key: 'c5Cnt', use: () => count5(S, G) }); }
  return out.length ? out : null; });

// ------------------------------------------------------------------ every frame
function ch5Tick(dt, S) { if (!S || !/^c5_/.test(S.step || '')) return; try { const G = Gm(), c = C5(S);
    if (S.step === 'c5_farm') { const k = G.npc('kaiClerk'); if (k && Math.hypot(k.x - (THRESH5[0] - 1.6), k.z - (THRESH5[1] + 4.4)) > 1.5 && !k.walk && !k.talking) G.npcTo('kaiClerk', THRESH5[0] - 1.6, THRESH5[1] + 4.4, 2.6, false); }
    if (S.step === 'c5_build' && !G.npc('gw5_0')) workers5(true);
  } catch (e) { console.error('ch5', e); } }
// Sun-drying rows in the two yards. The open frame at the end of the
// last row keeps its real dimensions even when there are fewer bricks.
function brickRows5(g,M,rows,n){
  const grain=[0xcbae71,0xe2bb71,0x855635],wd=0x976637;
  for(let i=0;i<rows;i++)for(let j=0;j<n;j++){
    const k=i*n+j,x=(j-(n-1)*.5)*.364,z=(i-(rows-1)*.5)*.239;
    if(i===rows-1 && j===n-1){
      for(const side of [-1,1]){
        g.box(.39,.095,.016,{m:M,at:[x,.052,z+side*.093],c:wd});
        g.box(.016,.095,.17,{m:M,at:[x+.161*side,.052,z],c:wd});
        g.box(.042,.024,.071,{m:M,at:[x+.18*side,.059,z],c:0x79502b});
      }
    }else{
      const h=.093+.004*Math.sin(k),a=.028*Math.cos(3.72*k);
      g.box(.309,h+.02,.173,{m:M,at:[x,h*.5-.01,z],ry:a,c:[0xc08a56,0xae7145,0xa1623e,0x885537,0x844d34][i],j:.048});
      for(let t=0;t<8;t++){
        const b=18.412*k+t*1.77;
        g.box(.036,.0018,.0032,{m:M,at:[x+.118*Math.sin(b),h+.002,z+.056*Math.cos(2.4*b)],ry:b,c:grain[(k+t)%3]});
      }
    }
  }
}
function ch5Build(W, P) { try { const [tx, tz] = THRESH5, [sx, sz] = STONE5, [bx, bz] = BRICK5;
    P((g, M) => { g.cyl(3.4, 3.5, 0.18, 32, { m: M, at: [0, -0.067, 0], c: 0xc8a878, j: 0.014 });
      for(let n=0;n<137;n++){
        const a=2.39996*n,r=3.01+.253*Math.sin(n*3.7);
        g.box(.121,.006,.009,{m:M,at:[Math.sin(a)*r,.026,Math.cos(a)*r],ry:-a+.52*Math.cos(4.5*a),c:[0xca9b55,0xdeb469,0xf3d190][n%3]});
      } for (let k = 0; k < 14; k++) { const a = k / 14 * Math.PI * 2; g.box(0.5, 0.18, 0.32, { m: M, at: [Math.cos(a) * 3.55, 0.09, Math.sin(a) * 3.55], ry: -a, c: 0x9a8a72, j: 0.06 }); } }, tx, tz, { col: null }); /* the threshing floor: beaten earth ringed with stones */
    P('bales', tx + 4.6, tz - 2.4, { ry: 0.4, col: { r: 0.9, h: 1 } }); P('jars', tx - 4.4, tz + 1.8, { args: [3], col: { w: 2, d: 0.6, h: 1 } });
    P((g, M) => { for (let k = 0; k < 9; k++) g.sph(0.32 + (k % 3) * 0.06, 6, 4, { m: M, at: [(k % 3 - 1) * 0.7, 0.22 + Math.floor(k / 3) * 0.32, (Math.floor(k / 3) - 1) * 0.5], s: [1.3, 0.7, 1], c: 0xa89a84, flat: true, j: 0.08 }); }, sx, sz, { col: { r: 1, h: 1 } }); /* foundation stones */
    P((g,M)=>brickRows5(g,M,5,6),bx-1.86,bz-.11,{col:null});
    P('bales',bx+2.31,bz-1.2,{ry:.32});
    P('pots',bx+2.02,bz+.72,{ry:.75});
  } catch (e) { console.error('ch5Build', e); } }

// ------------------------------------------------------------------ put the steps in order (the old c5_year1 / c5_year2 stay only for old saves)
CH5.c5_manasseh = Object.assign({}, steps.c5_manasseh, { next: 'c5_ephraim' });
CH5.c5_ephraim = Object.assign({}, steps.c5_ephraim, { next: 'c5_years' });
steps.c5_year1 = Object.assign({}, steps.c5_year1, { obj: '풍년 첫해', enter(S, G, re) { setTimeout(() => G.go('c5_farm'), 60); } }); /* (an old save: on to the new chapter) */
steps.c5_year2 = Object.assign({}, steps.c5_year2, { obj: '풍년 둘째 해', enter(S, G, re) { setTimeout(() => G.go('c5_haul'), 60); } });
{ const keys = Object.keys(steps), cut = keys.indexOf('c5_patrol'), tail = keys.slice(cut + 1).map(k => [k, steps[k]]); for (const [k] of tail) delete steps[k];
  steps.c5_year1 = tail.find(t => t[0] === 'c5_year1')[1]; steps.c5_farm = CH5.c5_farm; steps.c5_build = CH5.c5_build; steps.c5_manasseh = CH5.c5_manasseh;
  steps.c5_year2 = tail.find(t => t[0] === 'c5_year2')[1]; steps.c5_haul = CH5.c5_haul; steps.c5_ephraim = CH5.c5_ephraim; steps.c5_count = CH5.c5_count;
  for (const [k, v] of tail) { if (/^c5_(year1|year2|manasseh|ephraim)$/.test(k)) continue; steps[k] = v; }
  ORDER = Object.keys(steps); }
{ const d = npcs.find(n => n.id === 'kaiClerk'); if (d) { const sh0 = d.show; d.show = S => S.step === 'c5_farm' || sh0(S); } } /* Kai keeps the ledger at the threshing floor in the first harvest */
/* the granaries are raised by the story now (no brick puzzles in chapter 5) */
for (const id of ['granA', 'granB', 'granC']) { const s = sites.find(q => q.id === id); if (!s) continue; const r0 = s.r; Object.defineProperty(s, 'r', { configurable: true, get: () => { const S = Gm().S(); return S && between(S, 'c5_patrol', 'c5_years') ? 0.001 : (r0 || 4); } }); if (id === 'granA') s.work = 9; } /* (the site is still drawn as it rises: only its old 「짓기」 button is out of reach) */
