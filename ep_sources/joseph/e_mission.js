// ------------------------------------------------------------------ v30 임무와 자유 시간 (js/mission.js 가 보여 줘요)
/* The story used to run on without a stop: one step handed over to the next, and the 56 side stories stayed locked nearly all the way (they only open while the
   story rests). Now the steps are gathered into 24 missions with a name, and between them stands free time: Joseph goes where he likes, the people of that place
   have errands of their own and talk about what has happened, and the next mission begins when the player walks up to its mark and says so.
   Nothing is added to what the people of the Bible say: a mission has a name, a passage and one verse out of it. */
const MISSIONS = [
  { id: 'dream', a: 'p_dream', t: '요셉이 꿈을 꾸고', ref: '창세기 37:5–11', v: '그 형들은 시기하되 그 아비는 그 말을 마음에 두었더라', vr: '창세기 37:11' },
  { id: 'send', a: 'p_provision', t: '형들에게로', ref: '창세기 37:12–14', v: '내가 그리하겠나이다', vr: '창세기 37:13' },
  { id: 'field', a: 'p_shechem', t: '들에서 방황하는 자', ref: '창세기 37:15–17', v: '내가 나의 형들을 찾으오니', vr: '창세기 37:16' },
  { id: 'dothan', a: 'p_dothan', t: '도단', ref: '창세기 37:17–20', v: '꿈 꾸는 자가 오는도다', vr: '창세기 37:19' },
  { id: 'pit', a: 'c1_pit', t: '빈 구덩이', ref: '창세기 37:23–28', v: '그 구덩이는 빈 것이라. 그 속에 물이 없었더라', vr: '창세기 37:24' },
  { id: 'road', a: 'c1_caravan', t: '은 이십', ref: '창세기 37:28–36', v: '그 상고들이 요셉을 데리고 애굽으로 갔더라', vr: '창세기 37:28' },
  { id: 'slave', a: 'c2_arrive', t: '애굽 사람의 집', ref: '창세기 39:1', v: '요셉이 이끌려 애굽에 내려가매', vr: '창세기 39:1' },
  { id: 'days', a: 'c2_days', t: '새벽부터 저녁까지', ref: '창세기 39:2', v: '여호와께서 요셉과 함께하시므로 그가 형통한 자가 되어', vr: '창세기 39:2' },
  { id: 'steward', a: 'c2_store', t: '맞지 않는 장부', ref: '창세기 39:3–4', v: '그 주인이 여호와께서 그와 함께하심을 보며', vr: '창세기 39:3' },
  { id: 'trust', a: 'c2_manage', t: '그 손에 맡긴 것', ref: '창세기 39:4–6', v: '주인이 그 소유를 다 요셉의 손에 위임하고', vr: '창세기 39:6' },
  { id: 'cloak', a: 'c2_tempt1', t: '버려 둔 옷', ref: '창세기 39:7–20', v: '내가 어찌 이 큰 악을 행하여 하나님께 득죄하리이까', vr: '창세기 39:9' },
  { id: 'jail', a: 'c3_cell', t: '왕의 죄수를 가두는 곳', ref: '창세기 39:20–23', v: '여호와께서 그의 범사에 형통케 하셨더라', vr: '창세기 39:23' },
  { id: 'two', a: 'c3_officers', t: '두 관원장의 꿈', ref: '창세기 40장', v: '해석은 하나님께 있지 아니하니이까', vr: '창세기 40:8' },
  { id: 'pharaoh', a: 'c4_shave', t: '바로의 꿈', ref: '창세기 41:1–36', v: '이는 내게 있는 것이 아니라', vr: '창세기 41:16' },
  { id: 'ring', a: 'c4_robe', t: '인장 반지', ref: '창세기 41:37–45', v: '내가 너로 애굽 온 땅을 총리하게 하노라', vr: '창세기 41:41' },
  { id: 'land', a: 'c5_patrol', t: '애굽 온 땅을 순찰하다', ref: '창세기 41:46–48', v: '요셉이 애굽 땅에 있는 그 칠 년 곡물을 거두어 각 성에 저축하되', vr: '창세기 41:48' },
  { id: 'first', a: 'c5_manasseh', t: '므낫세', ref: '창세기 41:50–51', v: '하나님이 나로 나의 모든 고난과 나의 아비의 온 집 일을 잊어버리게 하셨다', vr: '창세기 41:51' },
  { id: 'second', a: 'c5_ephraim', t: '에브라임', ref: '창세기 41:52', v: '하나님이 나로 나의 수고한 땅에서 창성하게 하셨다', vr: '창세기 41:52' },
  { id: 'sand', a: 'c5_years', t: '바다 모래같이', ref: '창세기 41:49', v: '세기를 그쳤으니 그 수가 한이 없음이었더라', vr: '창세기 41:49' },
  { id: 'famine', a: 'c6_dry', t: '요셉에게 가서', ref: '창세기 41:53–56', v: '요셉에게 가서 그가 너희에게 이르는대로 하라', vr: '창세기 41:55' },
  { id: 'spies', a: 'c6_sell', t: '요셉은 그 형들을 아나', ref: '창세기 41:57–42장', v: '요셉은 그 형들을 아나, 그들은 요셉을 알지 못하더라', vr: '창세기 42:8' },
  { id: 'benj', a: 'g3_return', t: '너희 작은 동생', ref: '창세기 43장', v: '요셉이 아우를 인하여 마음이 타는 듯하므로 급히 울 곳을 찾아', vr: '창세기 43:30' },
  { id: 'cup', a: 'g4_cup', t: '은잔', ref: '창세기 44장', v: '주의 종으로 아이를 대신하여 있어서 주의 종이 되게 하시고', vr: '창세기 44:33' },
  { id: 'reveal', a: 'g5_reveal', t: '나는 요셉이라', ref: '창세기 45장', v: '하나님이 생명을 구원하시려고 나를 당신들 앞서 보내셨나이다', vr: '창세기 45:5' },
  { id: 'father', a: 'g7_goshen', t: '고센', ref: '창세기 46장', v: '네가 지금까지 살아 있고 내가 네 얼굴을 보았으니', vr: '창세기 46:30' },
  { id: 'bless', a: 'g8_pharaoh', t: '바로 앞에 선 야곱', ref: '창세기 47:1–27', v: '내 나그네 길의 세월이 일백삼십 년이니이다', vr: '창세기 47:9' },
];
/* v49 nobody walks to a bare spot to start a story: somebody has something to say to him (servants and clerks without a name, never anyone of the Bible) */
const Q9 = (n, t, e) => ({ n, t, e }), LEAD = {
  f_servant: { npc: 'scribe', who: '서기관 이피', call: S => [{ n: NM.boy, t: '형! 이피 영감님이 형을 찾아요. 곳간 장부가 자꾸 안 맞는대요!' }], hail: '요셉, 여기 좀 보게.',
    ask: [Q9(NM.scribe, '마침 왔구먼. 이 장부 말일세, 세 번을 세었는데 세 번 다 다르네.'), Q9(NM.scribe, '자네가 셈이 밝다고 다들 그러더군. 곳간으로 같이 가서 봐 주겠나?', 'tender')], yes: '예, 가서 보겠습니다' },
  f_steward: { look: 'maid', who: '여종', call: null, hail: '총무님, 잠시만요.', ask: [Q9('여종', '총무님… 안주인께서 연못가에서 찾으십니다.'), Q9('여종', '무슨 일이신지는 말씀을 안 하셨어요. 요즘 심기가 편치 않으세요.', 'sad')], yes: '알겠어요. 가 볼게요' },
  f_year1: { look: 'maid', who: '관저의 여종', hail: '총리님! 총리님!', ask: [Q9('관저의 여종', '총리님, 어서 집으로 가 보십시오! 마님께서 찾으십니다!', 'urgent')], yes: '바로 갈게요' },
  f_year2: { look: 'maid', who: '관저의 여종', hail: '총리님, 집에 기쁜 일이에요!', ask: [Q9('관저의 여종', '총리님, 마님께서 집으로 어서 오시랍니다. 이번에도 기쁜 소식이에요!', 'happy')], yes: '바로 갈게요' },
  f_full: { look: 'official', who: '곳간 서기', hail: '총리님, 장부를 좀 보십시오.', ask: [Q9('곳간 서기', '총리님, 이제 더는 못 세겠습니다. 적을 자리가 없습니다.'), Q9('곳간 서기', '바다의 모래를 세는 것 같습니다.', 'awe')], yes: '함께 가서 봅시다' },
  f_nations: { look: 'official', who: '곳간 서기', hail: '총리님, 곳간 앞이 사람으로 가득합니다!', ask: [Q9('곳간 서기', '총리님, 먼 나라에서도 양식을 사러 왔습니다. 줄이 성문 밖까지 이어졌습니다.', 'urgent')], yes: '곳간 문을 여세요' },
  f_simeon: { look: 'official', who: '곳간 서기', hail: '총리님, 그 가나안 사람들입니다.', ask: [Q9('곳간 서기', '총리님, 가나안 사람들이 다시 왔습니다. 이번에는 막내도 함께입니다.')], yes: '함께 가 봅시다' },
  f_wagons: { look: 'servantH', who: '먼저 온 종', hail: '총리님! 고센에서 왔습니다!', ask: [Q9('먼저 온 종', '어르신께서 유다 님을 앞서 보내셨습니다. 수레가 고센에 다 와 갑니다!', 'happy')], yes: '수레를 갖춰 주세요. 내가 갈게요' },
  f_goshen: { look: 'servantH', who: '형들의 종', hail: '총리님, 형님들께서 채비를 마치셨습니다.', ask: [Q9('형들의 종', '총리님, 형님들께서 바로를 뵈러 갈 채비를 모두 마치셨습니다. 기다리고 계십니다.')], yes: '함께 갑시다' },
};
/* free time: [id, the step the next mission starts with, where its mark stands, what the time is called, what has to stand in the world] */
/* who brings a word from somebody stands well away from that somebody (the maid used to say "by the pond" at the pond) */
/* v59b free time opens with a view to go into: he looks toward the one who waits for him (the last film left him facing a tent's dark side, or with an open door between him and the lens) */
function turnTo9(G, id, x, z) { try { if (id === 'f_simeon' && Math.hypot(G.P.x - 14.1, G.P.z + 139.5) < 1.8) G.teleport(12, -134.6, 0); /* out of the swing of his own front door */ const P = G.P, n = LEAD[id] && G.npc && G.npc(LEAD[id].npc || 'lead_' + id), tx = n && n.x !== undefined ? n.x : x, tz = n && n.z !== undefined ? n.z : z; if (!P || P.ride || P.indoor && id !== 'f_simeon' || !/^f_(simeon|goshen|wagons)$/.test(id) || Math.hypot(tx - P.x, tz - P.z) < 1.5) return; P.face = Math.atan2(tx - P.x, tz - P.z); G.CAM.yaw = P.face + Math.PI; G.snapCam && G.snapCam(); } catch (e) { } }
const FREE = [
  ['f_servant', 'c2_store', [-24.6, 47.4], '보디발의 집에서 지내는 날들'],
  ['f_steward', 'c2_tempt1', [-38.5, 54.5], '가정 총무의 날들'],
  ['f_years', 'c4_shave', [LEAN3[0] - 1.3, LEAN3[1]], '잊힌 두 해', S => { S.q.youngIn = 1; }, (S, G) => yearsEnd(S, G)], /* 40:23 → 41:1 「만 이 년 후에」: the two years are his own to live through now */
  ['f_year1', 'c5_manasseh', [21.6, -54.6], '풍년의 날들'],
  ['f_year2', 'c5_ephraim', [21.6, -54.6], '풍년의 날들'],
  ['f_full', 'c5_years', [16, -56.4], '풍년의 날들'],
  ['f_nations', 'c6_sell', [16, -51], '흉년의 날들'],
  ['f_simeon', 'g3_return', [16, -53], '시므온이 옥에 있는 동안'],
  ['f_wagons', 'g7_goshen', [20, -129.4], '아버지를 기다리는 동안'],
  ['f_goshen', 'g8_pharaoh', [72, 44], '고센의 날들', S => { S.q.goshen = 1; ageBrothers(); goshenCamp(S); placeGoshen(S); }],
];
steps.c3_wait.done = (S, G) => say([T('술 맡은 관원장이 요셉을 기억지 않고 잊었더라.', '창세기 40:23')], () => yearsBegin(S, G));
{ const all = Object.entries(steps), at = {}; for (const f of FREE) at[f[1]] = f; for (const k of Object.keys(steps)) delete steps[k];
  for (const [k, v] of all) { const f = at[k]; if (f) { const [id, to, [x, z], n, en, run] = f, m = MISSIONS.find(o => o.a === to);
      steps[id] = { ch: id === 'f_years' ? 4 : v.ch, /* v54 the two forgotten years are still 2장 (39:20–41:14): 3장 opens when he is called out */ free: to, name: n, who: LEAD[id] && LEAD[id].who, hail: LEAD[id] && LEAD[id].hail, lead: LEAD[id] ? LEAD[id].npc || 'lead_' + id : null, obj: () => LEAD[id] ? `${LEAD[id].who}에게 가 보기 · 「${m.t}」` : `해 질 녘 담에 기대어 쉬기 · 「${m.t}」`, list: S => GG.Mission ? GG.Mission.around(S) : [], target: LEAD[id] ? 'npc:' + (LEAD[id].npc || 'lead_' + id) : { x, z }, enter(S, G, re) { if (en) en(S, G, re); turnTo9(G, id, x, z); const c = LEAD[id] && LEAD[id].call; if (c && !re) setTimeout(() => { if (G.S().step === id && !GG.UI.busy() && !(GG.Cine && GG.Cine.on)) say(c(S)); }, 900); } };
      if (LEAD[id]) { const L9 = LEAD[id], who = L9.npc || 'lead_' + id; if (!L9.npc) npcs.push({ id: who, name: L9.who, look: LOOK[L9.look], x, z, face: 0.4, noBond: true, show: S => S.step === id });
        steps[id].talk = { [who](S, G) { say(L9.ask.concat([{ n: '', t: '어떻게 할까요?', choices: [{ t: L9.yes, then: () => { if (S.step !== id) return; if (GG.Life) GG.Life.goal(null); S.wp = null; run ? run(S, G) : G.go(to); } }, { t: '조금 뒤에 갈게요', then: () => { } }] }])); } }; steps[k] = v; continue; }
      specials.push({ id: 'mis_' + id, x, z, r: 3.4, y: 1.5, reach: 0.3, label: '담에 기대어 해 지는 것 보기', on: S => S.step === id, use: (S, G) => { if (S.step === id) run ? run(S, G) : G.go(to); } }); }
    steps[k] = v; }
  ORDER = Object.keys(steps); }
/* what people say to one another about it all, while the story rests: servants, prisoners, villagers and their children (never anyone of the Bible) */
const NEWS = {
  f_servant: { house: ['새로 온 히브리 소년 말이야, 물을 엎지르는 걸 한 번도 못 봤어.', '이상하지? 저 아이가 거들면 무슨 일이든 금방 끝나.', '팔려 온 첫날엔 다들 울기만 하는데, 저 아이는 별을 보며 기도하더라.', '밤마다 북쪽 하늘을 보던데. 고향이 그쪽인가 봐.'] },
  f_steward: { house: ['우리 집 일이 다 요셉 손에 있어. 주인께서는 상에 오르는 것 말고는 묻지도 않으셔.', '밭도 가축도 이렇게 잘된 해가 없었어. 저 사람이 온 뒤로 그래.', '히브리 사람이 총무라니, 처음엔 웃었지. 이젠 아무도 안 웃어.', '총무님은 남들 다 쉴 때 곳간을 한 번 더 돌아보시더라.'] },
  f_years: { jail: ['술 맡은 관원장은 소식도 없네. 나간 지가 벌써 언제야.', '까맣게 잊은 게지. 궁에 돌아가면 다 그래.', '그래도 요셉은 아침마다 떡을 나눠. 하루도 안 거르고.', '나 같으면 벌써 원망하고 드러누웠을 텐데.', '간수장이 열쇠를 저 히브리 사람한테 맡겼다니까. 죄수한테 말이야!', '옥에서도 저렇게 사는 사람이 있구나 싶어.'] },
  f_year1: { folk: ['올해 이삭 좀 봐. 한 줄기에 이렇게 많이 달린 건 처음이야.', '다섯 중 하나를 바치라니 많다 싶었는데, 남는 게 더 많네.', '총리님은 왜 저렇게 곳간을 크게 지으실까? 이렇게 풍년인데.', '관저에 아기 울음소리가 난대. 좋은 소식이겠지?'], kid: ['곳간이 산 같아! 꼭대기까지 올라가 보고 싶다.', '빵 또 먹어도 된대! 올해는 많대!'] },
  f_year2: { folk: ['또 풍년이래. 이제 놀랍지도 않다니까.', '우리 할아버지도 이런 물은 못 보셨대. 밭이 온통 까매.', '흉년이 온다던 말, 다들 잊어 가는 것 같아. 총리님만 안 잊으셨지.', '첫아이 이름이 므낫세래. 무슨 뜻일까?'], kid: ['아기 이름이 므낫세래! 므·낫·세!', '낟알로 집도 지을 수 있겠다!'] },
  f_full: { folk: ['서기들이 곡식 세는 걸 그만뒀대. 셀 수가 없어서!', '항아리가 모자라 새 항아리를 굽느라 가마가 쉴 틈이 없어.', '일곱 해가 거의 다 찼네. 정말 그 뒤에 흉년이 올까?', '난 우리 집 독도 채워 뒀어. 총리님 말이 틀린 적이 있어야지.'], kid: ['나 곡식 산에서 미끄럼 탔다! 쉿, 비밀이야.', '우리 형은 백까지 세다가 졸았대!'] },
  f_nations: { folk: ['강물이 무릎까지도 안 와. 내 평생 처음이야.', '그때 다섯 중 하나를 거둔 게 우릴 살렸어.', '시돈 사람, 에돔 사람… 처음 듣는 말이 장터에 가득해.', '가나안에도 양식이 없대. 거기 사람들도 곧 오겠지.'], kid: ['나일 강 바닥이 보여! 물고기는 다 어디 갔지?', '낙타가 엄청 많이 왔어! 백 마리도 넘어!'] },
  f_simeon: { folk: ['가나안에서 온 열 사람 봤어? 정탐이라고 잡혔었대.', '하나는 옥에 두고 아홉만 돌아갔다던데.', '총리님이 그날 자리를 뜨셨다가 한참 만에 돌아오셨대. 무슨 일일까?', '막내를 데려와야만 다시 곡식을 살 수 있대.'], kid: ['그 아저씨들 수염이 엄청 길었어!', '감옥에 있는 아저씨는 왜 집에 못 가?'] },
  f_wagons: { folk: ['그 가나안 사람들이 총리님의 형들이었다니!', '총리님 우는 소리가 바로의 궁까지 들렸대.', '바로께서 수레를 내주셨다던데. 온 집안이 온다는 거야.', '형들이 팔았다는 소문이 있던데… 그런데도 좋은 옷을 주셨대.'], kid: ['수레가 줄줄이 갔어! 소가 끄는 수레!', '총리님도 아빠가 있대! 보고 싶었겠다.'] },
  f_goshen: { folk: ['고센에 양 떼가 가득해졌어. 목자 집안이래.', '노인 한 분이 수레에서 내리는데, 총리님이 달려가 목을 안고 우시더라고.', '일흔 사람이 왔대. 한 집안이 일흔 사람이라니!', '우리 땅에서 제일 좋은 풀밭이지, 고센은.'], kid: ['거기 가면 새끼 양을 안아 볼 수 있대!', '저 애들 말이 신기해. 그래도 술래잡기는 똑같이 하더라!'] },
};
