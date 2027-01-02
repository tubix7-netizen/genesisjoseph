/* 약속의 길 — v31 거점 (basecamp.js)
   이야기의 장이 바뀌면 요셉이 머무는 곳도 바뀌어요: 야곱의 장막 → 보디발의 집 → 왕의 옥 → 총리의 집 → 고센의 장막.
   · 처음 자리를 잡으면 그곳을 둘러보는 장면이 나와요(한 번만, 건너뛸 수 있어요).
   · 거점마다 물독 · 빵 선반 · 장작더미 · 곡식 자루(commons.js)와 불, 솥, 둘러앉는 통나무가 있고, 그곳 사람들이 함께 써요.
   · 요셉의 일거리: 장작 패기(통나무가 쪼개져요) · 곡식 자루 나르기 · 물 붓기 · 나누기. 거들 때마다 「보탬」이 쌓여요.
   · 보탬으로 거점을 살려요: 불가의 깔개 → 등불 → 약초 시렁 → 그늘막 → 거위 우리. 만든 것은 눈에 보이고 쓸 수 있어요.
   · 솥에서 끼니마다 한 그릇. 살림이 넉넉할수록 든든해요.
   · 저녁이면 사람들이 불가에 둘러앉아 이야기해요. 성경 인물은 말없이 함께 앉아 있어요(「메인 이야기는 성경만」).
   메뉴 → 「거점」. 저장: S.base[거점] = { day, seen, w(보탬), all, up, eat, chop, sack, talk }. 끄기: ?base=0
   API: G.Base.cur() · G.Base.intro(id) */
'use strict';
(function (G) {
const Game = G.Game, EP = G.EP && G.EP.joseph, UI = G.UI, Co = G.Commons; if (!Game || !EP || !UI || !Co || /[?&]base=0\b/.test(location.search)) return;
const S = () => Game.S(), P = () => Game.P, hyp = Math.hypot, rnd = a => a[Math.floor(Math.random() * a.length)], sfx = (n, o) => G.Audio && G.Audio.sfx(n, o), PI = Math.PI;
const esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])), ORD = Object.keys(EP.steps), ix = k => ORD.indexOf(k), Ba = G.Base = {};
const jong = s => { const c = s.charCodeAt(s.length - 1) - 0xac00; return c >= 0 && c % 28 > 0; }, ga = s => s + (jong(s) ? '이' : '가'), nm = n => n.name.replace(/\s*\(.*\)$/, '');
const lk = (id, o) => { const d = (EP.npcs || []).find(n => n.id === id); return Object.assign({}, (d && d.look) || {}, o || {}); };

// =================================================================== 여섯 거점
/* at: [x, z, facing] for the row of stores; the rest are spots measured on the ground of each place */
const B = Ba.list = [
  { id: 'hebron', n: '야곱의 장막', place: '헤브론 골짜기', ref: '창세기 37:1–14', v: ['내가 그리하겠나이다', '창세기 37:13'], from: 'p_wake', to: 'p_provision', x: 176, z: 153, fire: [176, 153], at: [171.6, 161.4, PI], chop: [181.2, 146.4], pile: [186.6, 150.6], rugR: 2.05,
    lamp: [[171.4, 156.6], [180.8, 157.6], [181, 149.6], [172, 147.4]], herb: [168.6, 157.4, 1.1], shade: [185.2, 147, -1.9], geese: [177.6, 165], view: [0.5, 30, 15, 17, 6.4], cast: ['hServ', 'bcNaara', 'bcHelmon', 'bcYoa'], fam: ['jacob', 'benjamin', 'leah', 'dinah'],
    show: [['bcNaara', '물 긷는 여종. 새벽마다 가장 먼저 우물에 다녀옵니다.'], ['bcHelmon', '늙은 목자. 양 떼와 함께 걸어온 길이 하란까지 닿습니다.'], ['jacob', '아버지 야곱.']], home: '형들이 양을 치러 간 동안, 이 장막이 요셉의 집입니다.' },
  { id: 'house', n: '종들의 마당', place: '보디발의 집', ref: '창세기 39:1–6', v: ['여호와께서 요셉과 함께하시므로 그가 형통한 자가 되어', '창세기 39:2'], from: 'c2_work', to: 'c2_tempt2', x: -35.6, z: 55, fire: [-35.6, 54.4], own: 1, at: [-37.7, 48.7, 0], chop: [-32.9, 61.6], pile: [-31.9, 66.4], rugR: 1.98,
    lamp: [[-31.8, 51], [-39.6, 57.4], [-31.8, 57.6], [-41, 52]], herb: [-32.2, 48.5, 0], shade: [-40.9, 66.4, PI], geese: [-47.4, 65.2], view: [0.25, 27, 15, 14, 6], cast: ['ameni', 'cook', 'weaver', 'gardener', 'neb', 'scribe'], fam: [],
    show: [['ameni', '늙은 종 아메니. 이 집에서 가장 먼저 일어나 불을 지핍니다.'], ['weaver', '베 짜는 여인 타뮈. 팔려 온 지 열두 해가 되었습니다.'], ['cook', '요리사 헤누. 솥 앞에서는 청지기도 그의 말을 듣습니다.']], home: '팔려 온 땅에서도 해가 뜨고, 할 일이 있고, 함께 밥을 먹는 사람들이 있습니다.' },
  { id: 'jail', n: '옥 마당', place: '왕의 옥', ref: '창세기 39:20–23', v: ['여호와께서 그의 범사에 형통케 하셨더라', '창세기 39:23'], from: 'c3_keeper', to: 'f_years', x: -30.5, z: 0.6, fire: [-30.5, 1.6] /* (the fire and its four logs lay right before the cell doors and the straw: people at the bars stood in the logs. Now the lane along the cells is free) */, own: 1, at: [-44.3, 2.4, PI / 2], chop: [-24.6, 1.8], pile: [-26.4, 9.4], rugR: 1.92, fac: { water: 0.8, bread: 0.55, wood: 0.6, grain: 22 },
    lamp: [[-34.8, -4.2], [-26.2, -4.2], [-34.6, 2.2], [-27.4, 3.6]], herb: [-16.6, 4.4, -PI / 2], shade: [-36.6, 9.8, PI], view: [0.4, 24, 14, 13, 6.2], cast: ['bcHanu', 'bcSenu'], fam: [], bars: ['oldP', 'prisD', 'prisB', 'prisA'], after: 'c3_officers',
    show: [['oldP', '늙은 죄수. 창살 너머로 해가 몇 번 졌는지 벽에 그어 두었습니다.'], ['keeper', '간수장. 옥의 열쇠가 그의 허리에 있습니다.'], ['pg1', '문은 밖에서만 열립니다.']], home: '갇힌 곳에서도 요셉에게는 돌볼 사람들이 있습니다.' },
  { id: 'vizier', n: '총리의 마당', place: '총리의 집', ref: '창세기 41:41–57', v: ['내가 너로 애굽 온 땅을 총리하게 하노라', '창세기 41:41'], from: 'c5_patrol', to: 'f_wagons', x: 11.4, z: -128, fire: [11.4, -127.2], own: 1, at: [2.6, -128.6, PI], chop: [20.6, -139.2], pile: [4.4, -123.2], rugR: 1.98,
    lamp: [[7.6, -130.6], [15, -130.4], [7.8, -123.8], [14.8, -123.6]], herb: [1.6, -138.8, 0], shade: [23.4, -129.6, -1.7], geese: [18.6, -124.2], view: [0.12, 36, 17, 17, 6.6], cast: ['stKeeper', 'bcInet', 'bcHapu', 'bcMeri'], fam: ['asenath', 'steward2', 'manasseh', 'ephraim'],
    show: [['bcInet', '부엌어멈 타메트. 총리의 상보다 문밖에 나눌 상을 먼저 차립니다.'], ['stKeeper', '마구간지기 케티. 말의 숨소리만 들어도 어디가 아픈지 압니다.'], ['bcHapu', '심부름 소년 하푸. 온 도성에 모르는 골목이 없습니다.'], ['asenath', '아스낫.']], home: '옥에서 나온 지 얼마 되지 않아, 요셉은 이 집의 주인이 되었습니다.' },
  { id: 'goshen', n: '고센의 장막', place: '고센 땅', ref: '창세기 46:28–47:27', v: ['이스라엘 족속이 애굽 고센 땅에 거하며 거기서 산업을 얻고 생육하며 번성하였더라.', '창세기 47:27'], from: 'f_goshen', to: null, x: 78, z: 57, fire: [78, 57], at: [71.6, 69.6, PI], chop: [74.8, 61.4], pile: [89.4, 51.4], rugR: 1.98,
    lamp: [[75.4, 57.8], [82, 53.4], [76.8, 51.4], [81, 60.2]], herb: [72, 58.2, 1.2], shade: [89, 64.6, -2.3], geese: [64.4, 69.4], view: [-2.86, 34, 15, 14.5, 5.6], cast: ['bcYoa2', 'bcNaara2', 'bcTirza'], fam: ['jacob', 'benjamin2', 'reuben', 'judah', 'levi', 'simeon'],
    show: [['bcYoa2', '젊은 목자. 헤브론에서 늑대를 보고 뛰던 그 아이입니다.'], ['bcNaara2', '물 긷는 여인. 야곱의 우물에서 물을 긷던 손으로 이제 고센의 물을 긷습니다.'], ['jacob', '아버지 야곱.']], home: '스물두 해 만에, 아버지의 장막이 다시 요셉의 거점이 되었습니다.' }];
const BY = {}; B.forEach(b => { b.a = ix(b.from); b.b = b.to ? ix(b.to) : 1e9; BY[b.id] = b; });
const mine = () => { const s = S(); return !!s && s.ep === 'joseph' && !(s.flags && s.flags.dream) && !(G.DW && G.DW.on && G.DW.on()); };
const at = (b, s) => { const i = ix(s.step); return i >= b.a && i <= b.b; };
Ba.cur = () => { if (!mine()) return null; const s = S(); return B.find(b => at(b, s)) || null; };
Ba.last = () => { if (!mine()) return null; const i = ix(S().step); let r = null; for (const b of B) if (b.a <= i) r = b; return r; };
const rec = Ba.rec = b => { const s = S(), A = s.base || (s.base = {}); return A[b.id] || (A[b.id] = { day: s.day, w: 0, all: 0, up: {} }); };
const has = (b, k) => !!rec(b).up[k];
/* the brothers' three tables stand where the yard's fire is (창 43): while they are guests the fire, its pot and its logs are cleared away */
const guests = s => /^g(3_feast|4_cup|5_reveal)$/.test(s.step) || s.step === 'g3_return' && !!(s.q && s.q.c8 && s.q.c8.met);
for (const b of B) { b.isFolk = (n, id) => b.cast.includes(id); b.when = s => at(b, s) && !(b.after && ix(s.step) < ix(b.after)) && !(b.id === 'vizier' && guests(s)); Co.sites.push(b); }

// =================================================================== 거점 사람들 (성경에 없는 사람들)
const inB = (id, aft) => s => mine() && at(BY[id], s) && !(aft && ix(s.step) < ix(aft)), wantL = o => Object.assign({ wrap: null }, o);
const KIDL = lk('yng') , add = (id, name, look, x, z, face, base, chat, o) => EP.npcs.push(Object.assign({ id, name, look, x, z, face, show: inB(base, BY[base].after), chat }, o || {}));
const L0 = G.EP.joseph.LOOK || {}, LK = k => Object.assign({}, L0[k] || {});
const heb = (k, o) => Object.assign(lk(k), o || {});
add('bcNaara', '물 긷는 여종', heb('dinah', { top: 0xa88a5e, wrap: 0x8a5a3e, trim: 0x5a4030, yoke: 0xc0a070 }), 164.2, 151.4, 0.6, 'hebron', ['우물 줄이 또 닳았어요. 내일은 새로 꼬아야겠어요.', '도련님 옷은 냇물에서 봐도 금방 알아보겠어요. 색이 어찌나 고운지.', '새벽 우물물이 제일 달아요. 별이 아직 떠 있을 때요.'], { act: 'gather' });
add('bcHelmon', '늙은 목자', heb('hServ', { hair: 0xd8d0c4, beardCol: 0xe6e0d6, beard: 'long', age: 'old', top: 0x8a7658, trim: 0x5a4630 }), 180.6, 160.6, -2.2, 'hebron', ['양은 목소리를 압니다. 낯선 이가 부르면 백 번을 불러도 안 와요.', '하란에서 이 골짜기까지, 새끼 밴 양들 걸음에 맞춰 천천히 왔지요.', '구름이 헤르몬 쪽에서 오면 사흘 안에 비가 옵니다.'], { prop: 'staff' });
add('bcYoa', '목동 소년', heb('shepBoy', Object.keys(lk('shepBoy')).length ? {} : { kid: true, skin: 0xe2ab7c, top: 0xc8a878, trim: 0x6a4a30, hair: 0x2a1810, hairStyle: 'curly' }), 172.6, 165.4, 0, 'hebron', ['나도 크면 형들처럼 양 떼 몰고 세겜까지 갈 거예요!', '늑대 울음소리 흉내 내 볼까요? 아우우~!', '돌멩이로 저 그루터기 맞혔어요. 열 번에 한 번이지만요.'], { wander: 3.5 });
add('bcHanu', '죄수 하누', heb('prisB'), -41.6, 0.6, 1.2, 'jail', ['마당에 나와 햇볕을 쬐다니. 자네가 맡은 뒤로 달라진 게 그걸세.', '세 해째 재판을 기다리네. 이젠 뭘 기다리는지도 잊었어.'], { act: 'gather' });
add('bcSenu', '죄수 세누', heb('prisD', { hair: 0x5a3a24 }), -22.4, -1.8, -1.2, 'jail', ['빵 세 덩이 훔친 값으로 두 해일세. 비싼 빵이었지.', '짚을 엮고 있으면 하루가 조금 짧아져.'], { act: 'pick' });
add('bcInet', '부엌어멈 타메트', heb('cook', { hairStyle: 'long', build: 1.12, fem: true, hair: 0x1c1412, top: 0xe6dac0 }), 7.6, -131.2, 0.4, 'vizier', ['총리님은 남기신 밥이 없어요. 남은 건 꼭 문 앞 사람들과 나누라 하세요.', '빵은 새벽에 반죽해야 해요. 해가 뜨면 반죽이 게을러지거든요.'], { act: 'pick' });
add('bcHapu', '심부름 소년 하푸', heb('cowboy'), 7.4, -121, 0, 'vizier', ['편지 돌리고, 물 나르고, 거위 쫓고. 저 진짜 바빠요!', '도성에서 제일 빠른 길은 장터 뒤 골목이에요. 비밀이에요.'], { wander: 4 });
add('bcMeri', '정원지기 하부', heb('gardener', { hair: 0xb8b0a8, age: 'old' }), 0.2, -137.4, 1.2, 'vizier', ['이 연못에 물 대는 게 제 일입니다. 물이 줄면 제일 먼저 압니다.', '나무는 서두르지 않아요. 그래서 나무 곁이 편합니다.'], { act: 'water' });
add('bcYoa2', '젊은 목자', heb('hServ', { top: 0xa07a50, trim: 0x5a3e2a, beard: 'short' }), 67.8, 57.4, 1.6, 'goshen', ['저를 기억하십니까? 헤브론에서 늑대 보고 뛰던 꼬마입니다.', '이 풀 좀 보세요. 양들이 고개를 안 들어요.', '이 지팡이는 그 목자 할아버지 것이에요. 제게 주고 가셨습니다.'], { prop: 'staff', wander: 3 });
add('bcNaara2', '물 긷는 여인', heb('dinah', { top: 0x9a7e58, wrap: 0x7a5240, trim: 0x4a3428, yoke: 0xb89a6c, hair: 0x7a6a5e, age: 'old' }), 88.2, 53.8, -2.25, 'goshen', ['그때 그 옷 빛깔을 아직도 기억해요. 냇물에서도 알아봤지요.', '수레에서 며칠을 흔들리다 여기 앉으니 땅이 다 고맙네요.'], { act: 'gather' });
add('bcTirza', '실 잣는 아이', Object.assign(heb('cowboy'), { bare: false, kilt: false, top: 0xb8906a, fem: true, hairStyle: 'long' }), 76.8, 62.4, 2.6, 'goshen', ['저 수레 타고 왔어요! 물 있는 강 처음 봤어요!', '여기 개구리 되게 커요. 진짜예요.'], { wander: 3 });

// =================================================================== 저녁 불가 이야기
const TALK = {
  hebron: [[['bcYoa', '늑대 봤어요! 눈이 등불 같았어요!'], ['bcHelmon', '그럴 땐 뛰지 말고 불을 들어라. 늑대는 불을 제일 싫어한단다.'], ['bcYoa', '…뛰었는데요.'], ['hServ', '하하, 그래서 그렇게 빨리 왔구나.']],
    [['bcHelmon', '하란의 그 우물은 덮개 돌이 어찌나 큰지, 목자들이 다 모여야 굴렸지.'], ['bcYoa', '혼자 굴린 사람은 없어요?'], ['bcHelmon', '딱 한 번 봤다. 저기 앉아 계신 어른이시지.'], ['bcNaara', '정말이에요? 저 손으로요?']],
    [['bcNaara', '별이 쏟아질 것 같네요.'], ['hServ', '아브라함 어른 때도 저 별들이었겠지.'], ['bcYoa', '하나, 둘, 셋… 에이, 못 세겠다.']]],
  house: [[['cook', '오늘 보리죽은 간이 맞았나?'], ['ameni', '짰네. 자네 땀이 들어갔나 보지.'], ['cook', '허허, 그럼 내일은 자네 몫부터 줄여야겠구먼.']],
    [['weaver', '이 집에 온 지 열두 해예요. 처음엔 나도 밤마다 울었어요.'], ['gardener', '나는 나무에 대고 울었지. 나무는 소문을 안 내거든.'], ['ameni', '여기 앉은 사람 중에 제 발로 온 사람은 없네. 그래도 불은 따뜻하지 않나.']],
    [['ameni', '내 고향은 폭포 너머야. 이젠 강 이름도 가물가물하네.'], ['gardener', '돌아갈 수 있으면 가시겠어요?'], ['ameni', '거기 나를 기억하는 사람이 있을까. 여기엔 자네들이 있잖나.']],
    [['weaver', '히브리 사람들은 손님이 오면 발부터 씻겨 준대요.'], ['cook', '우리 집은 밥부터 주지. 그게 낫지 않나?'], ['gardener', '둘 다 하면 되겠구먼.']]],
  jail: [[['bcSenu', '난 빵 세 덩이 때문에 왔어.'], ['bcHanu', '난 세 해째 재판을 기다려.'], ['oldP', '불 하나에 셋이 둘러앉으면, 여기도 집일세.']],
    [['bcHanu', '저 히브리 사람은 왜 여기 있대?'], ['bcSenu', '옷 한 벌 때문이라더군.'], ['oldP', '억울한 사람이 제일 먼저 일어나 남의 물을 긷다니. 이상한 일이지.']],
    [['bcSenu', '나가면 뭘 제일 먼저 할 건가?'], ['bcHanu', '강에 들어갈 거야. 그냥 물에 둥둥 떠 있을 거야.'], ['bcSenu', '나는 빵을 살 거야. 이번엔 값을 치르고.']],
    [['oldP', '창으로 별이 하나 보이네.'], ['bcHanu', '하나밖에 안 보이는구먼.'], ['oldP', '하나면 됐지. 내일도 저 자리에 있을 테니.']]],
  vizier: [[['bcInet', '남은 빵은 문 앞 사람들에게 다 나눠 줬어요.'], ['stKeeper', '그래서 말들도 살이 쪘구먼.'], ['bcHapu', '말이 빵도 먹어요?'], ['bcMeri', '네가 흘린 걸 먹는 게지.']],
    [['bcHapu', '도성 끝에서 끝까지 뛰어 봤는데요, 숨을 세 번밖에 안 쉬었어요!'], ['stKeeper', '그럼 내일은 말 대신 너를 수레에 매자꾸나.'], ['bcInet', '하하, 밥부터 두 그릇 먹여야겠네.']],
    [['bcMeri', '강물 소리가 작년과 달라요.'], ['bcInet', '밤마다 듣는 사람은 그걸 아는군요.'], ['bcMeri', '사십 년을 들었으니까요.']]],
  dry: [[['stKeeper', '오늘도 성문 밖에 줄이 끝이 안 보였어요.'], ['bcInet', '화덕을 한 번 더 돌려야겠어요.'], ['bcHapu', '제 빵 반쪽 줄래요. 저만 한 아이가 있었어요.']],
    [['bcMeri', '연못은 이만큼 줄었는데, 곳간은 아직 차 있으니.'], ['bcInet', '일곱 해 동안 쌓은 걸 두고 웃던 사람들이 생각나네요.'], ['stKeeper', '그 사람들도 오늘 줄에 서 있더군요.']]],
  goshen: [[['bcYoa2', '저 어릴 적에 이런 불가에서 늑대 이야기를 했지요.'], ['bcNaara2', '늑대가 아니라 네가 뛴 이야기였지.'], ['bcTirza', '아저씨가 뛰었어요?'], ['bcYoa2', '…지금도 빠르단다.']],
    [['bcNaara2', '물이 이렇게 가까이 있으니 꿈만 같아요.'], ['bcYoa2', '헤브론 우물은 줄이 서른 길이었는데.'], ['bcNaara2', '그 줄, 내가 다 꼬았단다.']],
    [['bcYoa2', '그 목자 할아버지가 이 풀밭을 보셨으면 좋아하셨을 텐데요.'], ['bcNaara2', '그 어른 지팡이를 네가 들고 있잖니. 같이 온 거지.']]] };
const GEST = ['point', 'laugh', 'think', 'clap', 'wave'];

// =================================================================== 모습
const MS = {}, mk = (k, f) => MS[k] || (MS[k] = (() => { const g = new G.GB(k.length * 31 + 7); f(g); return G.R.mesh(g); })()), MT = {}, mat = (k, x, z, a, dy, s) => { const m = MT[k] || (MT[k] = G.m4()), sc = s || 1; return G.m4trs(m, x, Game.W().heightAt(x, z) + (dy || 0), z, a || 0, 0, 0, sc, sc, sc); };
const env = (k, g, a) => { if (G.env[k]) G.env[k](g, G.m4(), G.rng(9), ...(a || [])); };
const M_ = {
  fire:()=>mk('fire',g=>env('campfire',g)),pot:()=>mk('pot',g=>G.CampProps.tripod(g)),
  bench:()=>mk('bench',g=>G.CampProps.bench(g)),
  cushion: () => mk('cushion', g => { const C = [0x8a3a2c, 0xc9ac80, 0xc8963c, 0xc9ac80, 0x3f5a78, 0xc9ac80, 0x8a3a2c]; for (const s of [-0.42, 0.42]) for (let i = 0; i < 7; i++) { const u = (i - 3) / 3.5, w = 0.2 * Math.sqrt(1 - u * u * 0.32), h = 0.05 * (1 - u * u * 0.45); g.tube(() => [h, w, 0, 0, 2.8], -0.041, 0.041, 14, 1, { at: [s + (i - 3) * 0.08, 0.455 + h * 0.6, 0], rz: PI / 2, c: C[i], j: 0.02, cap0: i === 0 ? 0.02 : 0, cap1: i === 6 ? 0.02 : 0, ol: 0.5 }); } }),
  rug: () => mk('rug', g => { const col = [0x8a3a2c, 0xc8a878, 0x3f5a78, 0xc8a878, 0xa8662e, 0xd8c098]; for (let r = 0; r < 3; r++) { const a = r * 2.1 + 0.6; for (let i = 0; i < 6; i++) g.box(0.24, 0.022, 1.25, { at: [Math.sin(a) * 1.62 + Math.cos(a) * (i - 2.5) * 0.24, 0.02, Math.cos(a) * 1.62 - Math.sin(a) * (i - 2.5) * 0.24], ry: a, c: col[(i + r) % 6], j: 0.03, ol: 0.2 }); } }),
  lamp: () => mk('lamp', g => { g.cyl(0.04, 0.055, 1.75, 8, { at: [0, 0.87, 0], c: 0x6a4a30 }); for (let i = 0; i < 3; i++) g.cyl(0.02, 0.03, 0.42, 5, { at: [Math.cos(i * 2.09) * 0.13, 0.15, Math.sin(i * 2.09) * 0.13], ry: -i * 2.09, rz: 0.6, c: 0x5a3e28 }); g.lathe([[0.03, 0], [0.11, 0.05], [0.15, 0.11], [0.13, 0.13]], 14, { at: [0, 1.74, 0], c: 0xb5673a }); g.cyl(0.115, 0.115, 0.01, 12, { at: [0, 1.845, 0], c: 0x3a2a18, j: 0 }); }),
  flame: () => mk('flame', g => { g.lathe([[0.02, 0], [0.055, 0.05], [0.045, 0.11], [0.02, 0.18], [0.001, 0.25]], 9, { c: (x, y) => y < 0.08 ? 0xffe9a0 : 0xffb040, j: 0, ol: 0 }); }),
  shade: () => mk('shade', g => { for (const x of [-1.35, 1.35]) for (const z of [-0.95, 0.95]) g.cyl(0.045, 0.06, z > 0 ? 2.05 : 2.3, 7, { at: [x, z > 0 ? 1.02 : 1.15, z], c: 0x7a5636 }); const N = 14; for (let i = 0; i < N; i++) { const u = i / (N - 1); g.box(3.1, 0.05, 0.2, { at: [0, 2.32 - u * 0.28 + Math.sin(u * PI) * -0.05, -1.15 + u * 2.3], rx: 0.12, c: i % 2 ? 0xc8a868 : 0xb8965a, j: 0.09 }); } g.box(2.2, 0.08, 0.5, { at: [0, 0.42, -0.55], c: 0x9a7246, j: 0.05 }); for (const x of [-0.95, 0.95]) g.box(0.09, 0.4, 0.42, { at: [x, 0.2, -0.55], c: 0x6e4c2e }); for (let i = 0; i < 6; i++) g.box(0.26, 0.02, 1.0, { at: [-0.65 + i * 0.26, 0.018, 0.45], c: i % 2 ? 0xc8b078 : 0xa8905c, ol: 0.2 }); g.lathe([[0.05, 0], [0.14, 0.08], [0.17, 0.2], [0.13, 0.31], [0.06, 0.36], [0.08, 0.41]], 12, { at: [0.95, 0, 0.3], c: 0xb5673a }); }),
  herb: () => mk('herb', g => { for (const x of [-0.85, 0.85]) { g.cyl(0.035, 0.05, 1.75, 7, { at: [x, 0.87, 0], c: 0x7a5636 }); g.cyl(0.03, 0.03, 0.9, 5, { at: [x, 0.35, 0], rx: 0.75, c: 0x6a4a30 }); } for (const y of [1.66, 1.12]) g.cyl(0.022, 0.022, 1.9, 6, { at: [0, y, 0], rz: PI / 2, c: 0x8a6440 }); const C = [0x6f8f4a, 0x8a9a52, 0xb09a4a, 0x7a6aa0, 0x5f8450]; for (let i = 0; i < 9; i++) { const y = i < 5 ? 1.66 : 1.12, x = i < 5 ? -0.66 + i * 0.33 : -0.5 + (i - 5) * 0.33, h = 0.3 + (i * 37 % 5) * 0.02; for (let k = 0; k < 6; k++) { const a = k * 1.05; g.cyl(0.004, 0.02, h, 4, { at: [x + Math.cos(a) * 0.045, y - 0.05 - h / 2, Math.sin(a) * 0.045], rx: Math.sin(a) * -0.16, rz: Math.cos(a) * 0.16, c: C[(i + (k > 3 ? 1 : 0)) % 5], j: 0.12, ol: 0.3 }); } g.cyl(0.018, 0.018, 0.03, 6, { at: [x, y - 0.06, 0], c: 0xc8a868 }); } g.lathe([[0.16, 0], [0.24, 0.1], [0.26, 0.17]], 12, { at: [0.3, 0, 0.35], c: 0xb98a4e }); }),
  pen: () => mk('pen', g => { const R = 1.7; for (let i = 0; i < 20; i++) { if (i === 5) continue; const a = i / 20 * PI * 2, x = Math.cos(a) * R, z = Math.sin(a) * R; g.cyl(0.025, 0.035, 0.62, 5, { at: [x, 0.3, z], c: 0x7a5636, j: 0.1 }); if (i !== 4) { const b = (i + 0.5) / 20 * PI * 2; for (const y of [0.2, 0.42]) g.cyl(0.018, 0.018, 0.56, 4, { at: [Math.cos(b) * R, y, Math.sin(b) * R], ry: -b, rx: PI / 2, c: 0xa88452, j: 0.1 }); } } g.box(0.95, 0.5, 0.7, { at: [-0.85, 0.27, -0.6], ry: 0.6, c: 0xb8955a, j: 0.06, taper: 0.86 }); g.box(0.3, 0.3, 0.02, { at: [-0.6, 0.2, -0.3], ry: 0.6, c: 0x3a2a1a }); g.lathe([[0.2, 0], [0.32, 0.06], [0.34, 0.14]], 14, { at: [0.55, 0, 0.35], c: 0xa8683e }); g.cyl(0.31, 0.31, 0.01, 14, { at: [0.55, 0.11, 0.35], c: 0x5a9ab0, j: 0 }); }),
  block:()=>mk('block',g=>G.CampProps.block(g)),
  log:()=>mk('log',g=>G.CampProps.log(g,null,[0,.2,0],.121,.4,{light:0xdcb884})),
  half:()=>mk('half',g=>G.CampProps.log(g,null,[0,0,0],.121,.4,{light:0xdcb884,half:true})),
  heap:()=>mk('heap',g=>G.CampProps.woodpile(g,null,G.rng(7354),false)),
  sack: () => Game.propMesh('sack') };
Ba.meshes = M_;

// =================================================================== 자리 잡기: 부딪힘 · 불 · 통나무 자리
let WW = null; const SEATS = {};
function setup() { const W = Game.W(); if (!W || WW === W) return; WW = W; for (const b of B) { b.cols = []; b.scol = null; const c = (x, z, o) => { const k = W.addCol(Object.assign({ x, z }, o)); b.cols.push(k); return k; }; SEATS[b.id] = null; b.cut = [];
    c(b.chop[0], b.chop[1], { r: 0.36, h: 0.6 }); if (b.own) c(b.fire[0], b.fire[1], { r: 0.75, h: 0.5 });
    b.ucol = { lamp: b.lamp.map(q => c(q[0], q[1], { r: 0.12, h: 1.8 })), herb: [c(b.herb[0], b.herb[1], { w: 1.9, d: 0.3, a: b.herb[2], h: 1.7 })], shade: [], geese: b.geese ? [c(b.geese[0], b.geese[1], { r: 1.75, h: 0.7 })] : [] };
    { const [x, z, a] = b.shade, C = Math.cos(a), s = Math.sin(a); for (const u of [-1.35, 1.35]) for (const v of [-0.95, 0.95]) b.ucol.shade.push(c(x + C * u + s * v, z - s * u + C * v, { r: 0.1, h: 2.2 })); b.ucol.shade.push(c(x - s * 0.55, z - C * 0.55, { w: 2.2, d: 0.45, a, h: 0.5 })); } } }
for (const b of B) if (b.own) (EP.stations = EP.stations || []).push({ type: 'fire', id: 'bf_' + b.id, x: b.fire[0], z: b.fire[1], r: 2.6, on: s => b.when(s) });
/* four logs round the fire, where the ground is free */
function seats(b) { if (SEATS[b.id]) return SEATS[b.id]; const [fx, fz] = b.fire, L = []; for (let k = 0; k < 12 && L.length < 4; k++) { const a = (b.id==='hebron'?.936:.55) + [0, 3, 6, 9, 1, 4, 7, 10, 2, 5, 8, 11][k] * PI / 6, x = fx + Math.sin(a) * b.rugR, z = fz + Math.cos(a) * b.rugR; if (L.some(q => Math.abs(G.angDiff(q.a, a)) < 1.4)) continue; if ([-0.75, 0, 0.75].some(u => Game.solidAt(x + Math.cos(a) * u, z - Math.sin(a) * u, 0.3))) continue; L.push({ a, x, z }); }
  return SEATS[b.id] = L; }
Ba.seats = seats;
/* v60 the four logs are solid: people and children go round them, Joseph is stopped by them, vaults over or stands on top (js/world.js seat · js/jump.js rail) */
function logCols(b, r) { const W = Game.W(); if (!b.scol) { b.scol = seats(b).map(q => W.addCol({ x: q.x, z: q.z, w: 1.72, d: 0.46, h: 0.44, a: q.a, seat: true, rail: 'log' })); b.cols.push(...b.scol); } const h = r && r.up.rug ? 0.5 : 0.44; for (const c of b.scol) c.y1 = c.y0 + h; }

// ------------------------------------------------------------------ 그리기
const chop = { b: null, n: 0, st: null, t: 0, bits: [] }, LT = { x: 0, z: 0 }; let sackB = null;
const dyn0 = EP.dyn; EP.dyn = function (list) { if (dyn0) dyn0.apply(this, arguments); if (Game.mode !== 'play' || !mine() || P().x > 1000) { return; } setup(); const s = S(), C = Game.CAM, tt = performance.now() / 1000, h = s.time % 24, dark = h > 18 || h < 6;
  for (const b of B) { const on = b.when(s), r = on && rec(b); if (b._on !== on || b._up !== (r ? Object.keys(r.up).length : -1)) { b._on = on; b._up = r ? Object.keys(r.up).length : -1; for (const c of b.cols || []) c.on = on; for (const k in b.ucol || {}) for (const c of b.ucol[k]) c.on = on && !!r.up[k]; if (b.scol) logCols(b, r); } if (!on) continue; const d = hyp(b.x - C.x, b.z - C.z); if (d > 75) continue; if (!b.scol) logCols(b, r);
    const near = d < 40, put = (mesh, m, o) => list.push(Object.assign({ mesh, m, outline: near, shadow: near }, o || {})), K = b.id;
    if (b.own) put(M_.fire(), mat(K + 'f', b.fire[0], b.fire[1])); if (near) put(M_.pot(), mat(K + 'p', b.fire[0], b.fire[1], 0.4));
    seats(b).forEach((q, i) => { put(M_.bench(), mat(K + 'b' + i, q.x, q.z, q.a)); if (r.up.rug) put(M_.cushion(), mat(K + 'c' + i, q.x, q.z, q.a)); });
    if (r.up.rug) put(M_.rug(), mat(K + 'r', b.fire[0], b.fire[1], 0, 0.02), { shadow: false });
    if (r.up.lamp) b.lamp.forEach((q, i) => { put(M_.lamp(), mat(K + 'l' + i, q[0], q[1], i)); if (dark) { const f = 1 + Math.sin(tt * 9 + i * 2) * 0.1 + Math.sin(tt * 23 + i) * 0.05, m = mat(K + 'm' + i, q[0], q[1], 0, 1.84, f); list.push({ mesh: M_.flame(), m, tint: [1.9, 1.3, 0.7], glow: 1 }); if (near && Math.random() < 0.06 && G.FX) G.FX.burst(q[0], m[13] + 0.1, q[1], 1, { c: [1, 0.72, 0.3], sp: 0.05, up: 0.25, g: -0.3, life: 0.5, size: 0.34, a: 0.35, spread: 0.02, drag: 1 }); } });
    if (r.up.herb) put(M_.herb(), mat(K + 'h', b.herb[0], b.herb[1], b.herb[2])); if (r.up.shade) put(M_.shade(), mat(K + 's', b.shade[0], b.shade[1], b.shade[2])); if (r.up.geese && b.geese) put(M_.pen(), mat(K + 'g', b.geese[0], b.geese[1], 1.2));
    put(M_.block(), mat(K + 'k', b.chop[0], b.chop[1])); if (near) { if (r.chop !== s.day) put(M_.heap(), mat(K + 'e', b.chop[0] + 1.05, b.chop[1] + 0.35, 0.5)); if (r.sack !== s.day) { const left = 4 - (r.sn || 0); for (let i = 0; i < left; i++) { const x = b.pile[0] + (i % 2) * 0.72 - 0.36, z = b.pile[1] + (i > 1 ? 0.04 : 0); put(M_.sack(), mat(K + 'q' + i, x, z, 0.15 * i, 0.2 + (i > 1 ? 0.3 : 0))); } } }
    if (chop.b === b) { if (chop.st === 'set') put(M_.log(), mat('lg', b.chop[0], b.chop[1], chop.n, 0.5)); for (const q of chop.bits) { const M = q.M || (q.M = G.m4()); G.m4trs(M, q.x, q.y, q.z, q.ry, q.rx, q.rz, 1, 1, 1); put(M_.half(), M); } } } };

// ------------------------------------------------------------------ 거위
const GEESE = [];
const sk0 = EP.skinned; EP.skinned = function (list, s, g, t) { if (sk0) sk0.apply(this, arguments); if (Game.mode !== 'play' || !mine()) return; const b = Ba.cur(); if (!b || !b.geese || !has(b, 'geese')) return; const C = Game.CAM; if (hyp(b.geese[0] - C.x, b.geese[1] - C.z) > 45) return; const W = Game.W(), dt = Math.min(0.05, Ba._dt || 0.016), tt = performance.now() / 1000, p = P();
  if (!GEESE.length) for (let i = 0; i < 4; i++) GEESE.push({ rig: new G.Rig(G.AB.goose), mesh: Game.animalMesh('goose', 'plain', {}), M: G.m4(), a: i * 1.6, r: 0.8, x: 0, z: 0, face: i, t: i, phase: 0, st: { seed: i * 3.3 }, sk: null });
  for (const o of GEESE) { if (hyp(o.x - b.geese[0], o.z - b.geese[1]) > 3) { o.x = b.geese[0] + Math.sin(o.a) * 0.9; o.z = b.geese[1] + Math.cos(o.a) * 0.9; o.tx = o.x; o.tz = o.z; } if ((o.t -= dt) < 0) { o.t = 2 + Math.random() * 5; const a = Math.random() * 6.28, r = Math.random() * 1.25; o.tx = b.geese[0] + Math.sin(a) * r; o.tz = b.geese[1] + Math.cos(a) * r; if (Math.random() < 0.12 && hyp(p.x - o.x, p.z - o.z) < 14) sfx('goose', { x: o.x, z: o.z, vol: 0.5 }); }
    const dx = o.tx - o.x, dz = o.tz - o.z, d = hyp(dx, dz), sp = d > 0.08 ? 0.45 : 0; if (sp) { o.face += G.angDiff(o.face, Math.atan2(dx, dz)) * Math.min(1, dt * 5); o.x += Math.sin(o.face) * sp * dt; o.z += Math.cos(o.face) * sp * dt; } o.phase += sp * dt * 9; const A = o.st; A.speed = sp; A.phase = o.phase; A.graze = !sp && o.t > 2.4; G.animAnimal(o.rig, A, tt); const y = W.heightAt(o.x, o.z); o.rig.update(G.m4trs(o.M, o.x, y, o.z, o.face, 0, 0, 0.7, 0.7, 0.7)); const k = o.sk || (o.sk = { mesh: o.mesh, bones: o.rig.bones, outline: true, bs: [0, 0, 0, 0.6] }); k.shadow = true; k.bs[0] = o.x; k.bs[1] = y + 0.3; k.bs[2] = o.z; list.push(k); } };

// =================================================================== 보탬
const work = (b, n, why) => { const r = rec(b); r.w += n; r.all += n; UI.toast && UI.toast(`${why} · 보탬 +${n} (${r.w})`); UI.hud(); };
Co.onGive = (v, k, first) => { const b = BY[v.id]; if (b) work(b, first ? 2 : 1, v.n); };
const UPS = Ba.ups = [
  ['rug', '불가의 깔개와 방석', 4, '불가에서 쉬면 마음이 더 빨리 가라앉아요'], ['lamp', '등불 기둥 넷', 7, '밤에도 거점이 환해요 · 사람들이 더 늦게까지 이야기해요'], ['herb', '약초 시렁', 9, '날마다 말린 약초 두 줌을 얻어요'],
  ['shade', '그늘막과 긴 의자', 11, '한낮에 쉬어 갈 그늘이 생겨요 · 기력이 다 차요'], ['geese', '거위 우리', 14, '거위 네 마리 · 날마다 알 두 개를 얻어요']];
const praise = (b, L, k) => { const p = P(), c = b.cast.concat(b.bars || []).map(id => [id, Game.ENT.npcs[id]]).filter(([, n]) => n && n.vis && !n.talking && !n.sleep && hyp(n.x - p.x, n.z - p.z) < 16); if (!c.length) return; const [id, n] = rnd(c); if (!n.walk && !n.sit) { n.face = Math.atan2(p.x - n.x, p.z - n.z); n.emote = { k: k || 'clap', t: 0, dur: 1.8, amb: true }; } later(0.5, () => G.Life && G.Life.bubble && G.Life.bubble(id, rnd(L), 2.6)); };

// ------------------------------------------------------------------ 장작 패기
const CH = 6;
function chopStart(b) { const p = P(), [x, z] = b.chop, a = Math.atan2(p.x - x, p.z - z); p.x = x + Math.sin(a) * 0.98; p.z = z + Math.cos(a) * 0.98; p.y = Game.W().heightAt(p.x, p.z); p.face = a + PI; p.vx = p.vz = 0; chop.b = b; chop.n = 0; chop.st = 'set'; chop.bits.length = 0; chop.good = 0; chop.wait = 0.4; p.holdProp = 'axe'; chopSay(); sfx('wood', { vol: 0.5 }); }
function chopSay() { if (G.Chore) G.Chore.set({ key: 'chop', item: '도끼', t: `장작 패기 (${chop.n}/${CH})`, sub: '「내리치기」를 눌러 쪼개요 · 걸어 나가면 그만둬요' }); }
function chopEnd() { P().holdProp = null; if (G.Chore) G.Chore.end('chop'); }
function chopHit() { const b = chop.b, p = P(); if (!b || chop.st !== 'set' || p.act || chop.wait > 0) return; p.face = Math.atan2(b.chop[0] - p.x, b.chop[1] - p.z); Object.assign(p, { act: 'chop', actT: 0, actDur: 0.92, actHits: 1, actProp: 'axe', fired: false, actRepeat: false, actFn: () => { const [x, z] = b.chop, y = Game.W().heightAt(x, z) + 0.72, f = p.face; chop.st = 'cut'; chop.wait = 0.75; chop.n++; chopSay(); for (const s of [-1, 1]) { const cx = Math.cos(f) * s, cz = -Math.sin(f) * s, v = 1.3 + Math.random() * 0.9; chop.bits.push({ x: x + cx * 0.05, y, z: z + cz * 0.05, vx: cx * v + (Math.random() - 0.5) * 0.4, vz: cz * v + (Math.random() - 0.5) * 0.4, vy: 1.7 + Math.random() * 0.8, ry: f + (s > 0 ? PI / 2 : -PI / 2), rx: 0, rz: 0, wx: s * (3 + Math.random() * 3), wz: (Math.random() - 0.5) * 5, on: 1 }); }
    if (G.FX) G.FX.burst(x, y, z, 9, { c: [0.86, 0.7, 0.46], sp: 1.6, up: 1.4, size: 0.05, a: 1, g: 5, life: 0.6 }); if (G.Shake) G.Shake(0.05); if (chop.n >= CH) later(0.8, () => { if (chop.b === b) chopDone(b); }); } }); }
function chopDone(b) { const r = rec(b), s = S(); r.chop = s.day; Co.rec(b).wood += 20; Game.give('wood', 1); Game.addXP && Game.addXP(3); chop.st = 'done'; chopEnd(); work(b, 3, '장작을 다 팼어요'); sfx('quest', { vol: 0.5 }); praise(b, ['오늘 밤은 따뜻하겠어요!', '도끼질이 아주 시원시원하구먼.', '땔감 걱정은 덜었네요. 고마워요.']); if (G.Eco && G.Eco.remember) for (const id of b.cast) { const n = Game.ENT.npcs[id]; if (n && n.vis && hyp(n.x - P().x, n.z - P().z) < 16) G.Eco.remember(id, '함께 쓸 장작을 패 주었어요'); } P().emote = { k: 'stretch', t: 0, dur: 1.8 }; later(9, () => { if (chop.st === 'done') { chop.b = null; chop.st = null; } }); Game.save && Game.save(true); }
function chopTick(dt) { if (!chop.b) return; const p = P(), W = Game.W(); if (chop.wait > 0) chop.wait -= dt; for (const q of chop.bits) { if (!q.on) continue; q.vy -= 9.8 * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt; q.rx += q.wx * dt; q.rz += q.wz * dt; const g = W.heightAt(q.x, q.z) + 0.07; if (q.y < g) { q.y = g; if (q.vy < -1.2) { q.vy *= -0.28; q.vx *= 0.5; q.vz *= 0.5; q.wx *= 0.4; q.wz *= 0.3; sfx('wood', { vol: 0.25, x: q.x, z: q.z, pitch: 1.2 }); } else { q.on = 0; q.rx = PI / 2; q.rz = 0; } } }
  if (chop.st === 'cut' && chop.wait <= 0 && chop.n < CH) { chop.st = 'set'; sfx('wood', { vol: 0.35 }); } if (chop.st !== 'done' && hyp(p.x - chop.b.chop[0], p.z - chop.b.chop[1]) > 1.75) { chop.b = null; chop.st = null; chopEnd(); } }

// ------------------------------------------------------------------ 자루 나르기
function sackTake(b) { const p = P(), r = rec(b); if (r.sd !== S().day) { r.sd = S().day; r.sn = 0; } p.emote = { k: 'pick', t: 0, dur: 0.7 }; sackB = b; r.sn = (r.sn || 0) + 1; later(0.38, () => { if (sackB === b) { p.carry = 'sack'; p.carryArms = false; } }); sfx('gather', { vol: 0.8, pitch: 0.8 });
  if (G.Chore) G.Chore.set({ key: 'sack', item: '곡식 자루', t: `자루를 살림터 곡식 자리로 (${r.sn}/4)`, sub: '흰 고리가 있는 곳에서 「자루 내려놓기」 · 그만두려면 「그만하고 내려놓기」', quit: '그만하고 내려놓기', goal: () => { const q = grainSpot(b); return q && { x: q.x, z: q.z }; }, stop: () => sackQuit(b) }); }
function grainSpot(b) { const L = Co.places().find(l => l.v === b); return L && L.it.find(i => i.k === 'grain'); }
function sackQuit(b) { const p = P(), r = rec(b); p.carry = null; sackB = null; r.sn = Math.max(0, (r.sn || 1) - 1); p.emote = { k: 'pick', t: 0, dur: 0.6 }; sfx('gather', { vol: 0.9, pitch: 0.7 }); if (G.Chore) G.Chore.end('sack'); UI.toast && UI.toast('자루를 내려놓았어요 · 하던 일은 언제든 다시 할 수 있어요'); }
function sackDrop(b) { const p = P(), r = rec(b), s = S(); p.carry = null; sackB = null; if (G.Chore) G.Chore.end('sack'); p.emote = { k: 'pick', t: 0, dur: 0.6 }; sfx('gather', { vol: 0.9, pitch: 0.7 }); Co.rec(b).grain += 5; if (G.FX) G.FX.burst(p.x + Math.sin(p.face) * 0.5, p.y + 0.3, p.z + Math.cos(p.face) * 0.5, 5, { c: [0.9, 0.8, 0.55], sp: 0.7, up: 0.6, size: 0.2, a: 0.5, g: 0.5 }); if (r.sn >= 4) { r.sack = s.day; r.sn = 0; Game.addXP && Game.addXP(3); work(b, 4, '자루를 다 날랐어요'); sfx('quest', { vol: 0.5 }); praise(b, ['그 무거운 걸 혼자 다! 고마워요.', '이제 며칠은 든든하겠네요.', '허리 조심하세요, 젊은이.']); Game.save && Game.save(true); } else UI.toast && UI.toast(`곡식 자루 ${r.sn} / 4 · 더 나르려면 자루 더미로, 그만해도 괜찮아요`); }

// ------------------------------------------------------------------ 솥 · 약초 · 알 · 그늘
const meal = h => h < 5 ? null : h < 11 ? '아침' : h < 16.5 ? '점심' : '저녁', wealth = b => ['water', 'bread', 'wood', 'grain'].reduce((a, k) => a + Co.level(b, k), 0) / 4;
Ba.wealth = wealth; const WW3 = w => w < 26 ? ['많이 모자라요', '묽은 죽'] : w < 45 ? ['아껴 써야 해요', '보리죽'] : w < 66 ? ['넉넉한 편이에요', '콩 찌개'] : ['아주 넉넉해요', '고기 넣은 찌개'];
function eat(b) { const s = S(), r = rec(b), p = P(), m = meal(s.time % 24), w = wealth(b), [, dish] = WW3(w), q = 0.45 + w / 180; r.eat = s.day + m; p.face = Math.atan2(b.fire[0] - p.x, b.fire[1] - p.z); p.emote = { k: 'eat', t: 0, dur: 4.2 }; if (G.Savor) G.Savor.sip(w < 45 ? 'porridge' : 'meatStew', true); sfx('pour', { vol: 0.4 }); later(1.5, () => { const H = s.hero; if (H) H.hp = Math.min(H.hpMax, H.hp + H.hpMax * q * 0.6); if (G.Surv && G.Surv.fed) G.Surv.fed('stew', 60 * q); p.stam = (H && H.stamMax) || 100; if (G.Vitals && G.Vitals.mindGain) G.Vitals.mindGain(r.up.rug ? 25 : 12); if (G.Climate) G.Climate.warmT = Math.max(G.Climate.warmT || 0, 240); sfx('eat'); UI.hud(); UI.toast && UI.toast(`${m}으로 ${dish} 한 그릇`); }); praise(b, w < 26 ? ['오늘은 묽어서 미안하네요.', '내일은 건더기가 좀 있을 거예요.'] : ['많이 드세요, 솥은 크니까.', '한 그릇 더 하세요.', '같이 먹으니 더 맛있네요.'], 'wave'); }
/* 그 앞까지 걸어가서 해요 (눌렀던 자리에서 허공에 손짓하지 않게) */
const NEAR = /[?&]feel=0\b/.test(location.search) ? {} : { herb: { approach: 0.58, soft: 1 }, egg: { approach: 0.95, soft: 1 }, rest: { approach: 0.5, soft: 1 }, stew: { approach: 1.05, soft: 1 } };
Game.CTX.push(function (s) { if (!mine()) return null; const b = Ba.cur(), p = P(); if (!b || !b.when(s) || p.ride || p.swim || p.x > 1000 || Game.cineOn || (s.q && s.q.riding)) return null; if (Math.abs(p.x - b.x) > 30 || Math.abs(p.z - b.z) > 30) return null;
  const out = [], r = rec(b), h = s.time % 24, O = (q, R, label, key, use, y, d0) => { const d = hyp(q[0] - p.x, q[1] - p.z); if (d < R) out.push({ d: d + (d0 || 0), label, x: q[0], z: q[1], y: y || 1, key: 'base:' + key, noMagnet: true, use, ...NEAR[key] }); };
  if (chop.b === b && chop.st && chop.st !== 'done') { if (!p.act) return [{ d: 0.05, label: `내리치기 (${chop.n}/${CH})`, x: b.chop[0], z: b.chop[1], y: 1.1, key: 'base:hit', noMagnet: true, use: chopHit }]; return null; }
  if (p.act) return null; if (p.carry === 'sack' && sackB) { const L = Co.places().find(l => l.v === b), q = L && L.it.find(i => i.k === 'grain'); if (q) O([q.x, q.z], 2.1, '자루 내려놓기', 'drop', () => sackDrop(b), 1, -1); return out; } if (p.carry) return null;
  if (r.chop !== s.day && !chop.b) O(b.chop, 1.9, '장작 패기', 'chop', () => chopStart(b)); if (r.sack !== s.day) O(b.pile, 1.8, `곡식 자루 메기 (${r.sd === s.day ? r.sn || 0 : 0}/4)`, 'sack', () => sackTake(b));
  const m = meal(h); if (m && r.eat !== s.day + m && s.step !== 'p_wake') O(b.fire, 2.3, `솥에서 ${m} 한 그릇`, 'stew', () => eat(b), 1.1, -1.3); /* (a meal that waits comes before sitting down at the same fire: the seat hid it for good) */
  if (r.up.herb && r.hd !== s.day) O(b.herb, 1.7, '말린 약초 걷기', 'herb', () => { r.hd = s.day; p.emote = { k: G.Fit && !G.Fit.off ? 'touch' : 'inspect', t: 0, dur: 1.5, y: 1.2, z: 0.54 }; Game.give('herb', 2); sfx('gather'); UI.hud(); }, 1.4);
  if (r.up.geese && b.geese && r.gd !== s.day) O(b.geese, 2.7, '거위 알 줍기', 'egg', () => { r.gd = s.day; p.emote = { k: G.Fit && !G.Fit.off ? 'touch' : 'pick', t: 0, dur: 1.6, y: 0.14, z: 0.5 }; Game.give('egg', 2); sfx('goose', { vol: 0.6 }); UI.hud(); }, 0.6);
  if (r.up.shade && h > 9 && h < 18 && r.rd !== s.day) O(b.shade, 1.9, '그늘에서 쉬기', 'rest', () => { r.rd = s.day; p.emote = { k: 'sitg', t: 0, dur: 6 }; const H = s.hero; later(2.5, () => { p.stam = (H && H.stamMax) || 100; if (G.Climate) G.Climate.heat = 0; if (G.Vitals && G.Vitals.mindGain) G.Vitals.mindGain(20); UI.hud(); }); }, 1);
  return out; });

// =================================================================== 저녁이면 불가로
const EVE = { on: false, ids: [], t: 0, sc: null, i: 0, w: 0 };
const ok = (n, id) => n && n.vis && !n.d.animal && !n.follow && !n.talking && !n.pass && !n._vil && !n.walk && !n.schedHidden && !n.d.hostile && !n.d.fixed && !(Game.curTarget && Game.curTarget.npc === id) && !(Game.questNeed && Game.questNeed(id));
function gather(b) {
  const st=seats(b);if(!st.length||EVE.on)return;
  EVE.on=true;EVE.b=b;EVE.ids=[];
  const slots=[];
  for(const u of [-.42,.42])for(const q of st)
    slots.push({x:q.x+Math.cos(q.a)*u,z:q.z-Math.sin(q.a)*u,a:q.a});
  for(const id of b.cast.concat(b.fam)){
    if(EVE.ids.length>=st.length*2-1)break;
    const n=Game.ENT.npcs[id];
    if(!ok(n,id)||n._chair||n._seat||hyp(n.x-b.x,n.z-b.z)>30)continue;
    const take=()=>{
      const k=slots.findIndex(q=>!G.Seats?.busy(q.x,q.z,n));
      if(k<0)return null;
      const q=slots.splice(k,1)[0];n._chair=q;return q;
    };
    const q=take();if(!q)break;
    const o={id,back:[n.x,n.z,n.homeFace===undefined?n.face:n.homeFace,n.act,n.sit,n.wander]};
    EVE.ids.push(o);n._vil='eve';n.act=null;n.wander=null;n.sit=false;n._ract=null;
    const walk=spot=>{
      if(n._vil!=='eve'||!EVE.on||n._chair!==spot)return;
      if(G.Seats?.busy(spot.x,spot.z,n)){
        const next=take();
        if(next)return walk(next);
        n._chair=null;n._vil=null;n.schedSlot=-1;n.wander=o.back[5];return;
      }
      Game.npcWalk(id,spot.x-Math.sin(spot.a)*.62,spot.z-Math.cos(spot.a)*.62,()=>{ /* v60 round the log to its front, then back onto it (they walked in through the wood) */
        if(n._vil!=='eve'||n._chair!==spot)return;
        if(G.Seats?.busy(spot.x,spot.z,n))return walk(spot);
        n._chair=null;
        if(hyp(n.x-spot.x,n.z-spot.z)>1.1){n._vil=null;n.schedSlot=-1;n.wander=o.back[5];return;}
        n.homeFace=spot.a+PI;n.sit=true;n._eve=1;
        n._benchSlide={x:n.x,z:n.z,f:n.face,t:0,spot};n._chair=spot;
      },1.2+(EVE.ids.indexOf(o)%3)*.2);
      if(S().npcPos)delete S().npcPos[id];
    };
    later(EVE.ids.length*1.7,()=>walk(q));
  }
}
function settleGuests(dt){
  for(const o of EVE.ids){
    const n=Game.ENT.npcs[o.id],m=n?._benchSlide;
    if(!m||!n._eve)continue;
    m.t=Math.min(1,m.t+dt/.78);
    const k=m.t*m.t*(3-2*m.t);
    n.face=m.f+G.angDiff(m.f,n.homeFace)*Math.min(1,k*1.7);
    const q={x:m.x+(m.spot.x-m.x)*k,z:m.z+(m.spot.z-m.z)*k};
    G.Seats?.approach(n,q,dt*.72);
    n.x=q.x;n.z=q.z;
    if(m.t>=1){n._benchSlide=null;n._chair=null;}
  }
}
function scatter(now) { if (!EVE.on) return; EVE.on = false; for (const o of EVE.ids) { const n = Game.ENT.npcs[o.id]; if (!n || n._vil !== 'eve') continue; n._vil = null; n._chair=null;n._benchSlide=null;n._eve = 0; n.sit = false; n.emote = null; const [x, z, f, act, sit, wd] = o.back, end = () => { n.face = n.homeFace = f; n.act = n.d.act || null; n.sit = !!sit; n.wander = wd; }; if (n.d.sched) { n.schedSlot = -1; continue; } if (now) { Game.npcTo(o.id, x, z, f, false); end(); } else { Game.npcWalk(o.id, x, z, end, 1.3); const np = S().npcPos; if (np) delete np[o.id]; } } EVE.ids = []; EVE.sc = null; }
Ba.scatter = scatter; Ba.gather = () => { const b = Ba.cur(); if (b) gather(b); };
function talk(b, dt) { const p = P(), near = hyp(p.x - b.fire[0], p.z - b.fire[1]) < 11; if (!near) return; if ((EVE.w -= dt) > 0) return; const N = Game.ENT.npcs, here = id => { const n = N[id]; return n && n.vis && !n.sleep && (n._eve || (b.bars || []).includes(id)); };
  if (!EVE.sc) { const era = b.id === 'vizier' && ix(S().step) >= ix('c6_dry') ? 'dry' : b.id, r = rec(b), L = (TALK[era] || []).filter(c => c.every(l => here(l[0]))); if (!L.length) { EVE.w = 4; return; } const i = (r.talk || 0) % L.length; r.talk = (r.talk || 0) + 1; EVE.sc = L[i]; EVE.i = 0; EVE.w = 1; return; }
  const l = EVE.sc[EVE.i], n = N[l[0]]; if (n.talking) { EVE.w = 2; return; } G.Life && G.Life.bubble && G.Life.bubble(l[0], l[1], 3.4); sfx('blip', { pitch: n.d.look && n.d.look.kid ? 1.7 : n.d.look && n.d.look.fem ? 1.3 : 0.9, vol: 0.4, x: n.x, z: n.z }); if (EVE.i === EVE.sc.length - 1 && Math.random() < 0.6) for (const o of EVE.ids) { const m = N[o.id]; if (m && m._eve && m !== n) m.st && (m.st.smile = 1); }
  EVE.i++; EVE.w = 3.6 + l[1].length * 0.045; if (EVE.i >= EVE.sc.length) { EVE.sc = null; EVE.w = 14 + Math.random() * 12; } }

// =================================================================== 처음 자리 잡는 장면
const LAT = [], later = (t, f) => { LAT.push([t, f]); }; let calm = 0; const came = { b: null, st: '', out: false }; const dir = (a, r, y) => [Math.sin(a) * r, y, Math.cos(a) * r];
const low = n => n.sit || n.d.sit || n.d.kneel ? 0.72 : 1.28 * (n.scale || 1);
/* brief: the first walk into a place in free time — the place, its fire, and back to him. The whole round (people, shares) is in 메뉴 → 거점 */
Ba.intro = function (id, then, brief) { const b = BY[id] || Ba.cur(); if (!b || !G.Cine) return; const W = Game.W(), r = rec(b), y0 = W.heightAt(b.x, b.z), [va, R1, H1, R2, H2] = b.view, N = Game.ENT.npcs; r.seen = 1; const c1 = dir(va - 0.35, R1, H1), c2 = dir(va + 0.25, R2, H2), sh = [], k = b.a <= ix('p_wake') ? 0 : 1;
  sh.push({ cam: [b.x + c1[0], y0 + c1[1], b.z + c1[2]], cam2: [b.x + c2[0], y0 + c2[1], b.z + c2[2]], look: [b.x, y0 + 1.2, b.z], look2: [b.x, y0 + 0.9, b.z], fov: 0.8, dur: 7, ease: 'out', title: b.n, sub: `${b.place} · ${b.ref}`, fadeIn: 0.8, keepFrame: true });
  sh.push({ cam: [b.fire[0] + Math.sin(va + 1.2) * 4.6, y0 + 1.5, b.fire[1] + Math.cos(va + 1.2) * 4.6], cam2: [b.fire[0] + Math.sin(va + 0.7) * 3.9, y0 + 1.15, b.fire[1] + Math.cos(va + 0.7) * 3.9], look: [b.fire[0], y0 + 0.75, b.fire[1]], fov: 0.72, dur: 5.5, t: b.v[0], ref: b.v[1], keepFrame: true });
  if (brief) sh[0].dur = 5.4;
  let m = 0; for (const [who, line] of brief ? [] : b.show) { const n = N[who]; if (!n || !n.vis || m >= 3) continue; m++; let a = n.face; const sg = m % 2 ? 0.55 : -0.6; sh.push({ fn: () => { a = G.Cine.side ? G.Cine.side(n, 3, low(n), 1, sg) : n.face + sg; later(1.5, () => G.Gaze && G.Gaze.at(n, 'hero', 2.6)); if (m % 2 && !n.d.sit && !n.sit && !n.act && !G.Quiet.is(n)) n.emote = { k: 'think', t: 0, dur: 3.4, amb: true }; /* v48 (they used to bend down to the bare ground while being introduced) */ }, cam: () => [n.x + Math.sin(a) * 3, n.y + low(n), n.z + Math.cos(a) * 3], cam2: () => [n.x + Math.sin(a + 0.22) * 2.4, n.y + low(n) - 0.05, n.z + Math.cos(a + 0.22) * 2.4], look: () => [n.x, n.y + (n.sit || n.d.sit ? 0.85 : 1.12) * (n.scale || 1), n.z], fov: 0.66, dur: 4.4, t: line, keepFrame: true }); }
  if (!brief && b.when(S())) { const L = Co.places().find(l => l.v === b); if (L) { const s = Math.sin(L.a), c = Math.cos(L.a), y = W.heightAt(L.x, L.z), at2 = (u, v, h) => [L.x + c * u + s * v, y + h, L.z - s * u + c * v]; sh.push({ cam: at2(-3.4, 3.2, 1.7), cam2: at2(2.6, 3.4, 1.55), look: at2(-1.5, 0, 0.45), look2: at2(1.6, 0, 0.45), fov: 0.72, dur: 5, ease: 'lin', t: '물독과 빵, 장작과 곡식. 이곳의 살림은 함께 채우고 함께 씁니다.', keepFrame: true }); } }
  sh.push(brief ? { home: true, dur: 2.6 } : { shot: { type: 'MS', a: 'hero', side: 'auto', lens: 'normal', move: 'pullOut' }, who: 'hero', dur: 4.8, t: b.home, fadeOut: 0.5 });
  G.Cine.play(sh, () => { Game.save && Game.save(true); UI.toast && !document.body.classList.contains('first') && UI.firstLesson('findBase') && UI.toast('메뉴 → 만들기 → 「거점」에서 이곳의 살림과 사람들을 볼 수 있어요'); then && then(); }); };

// ------------------------------------------------------------------ 시간
function tick(dt) { Ba._dt = dt; if(EVE.on)settleGuests(dt); for (let i = LAT.length - 1; i >= 0; i--) if ((LAT[i][0] -= dt) <= 0) { const f = LAT[i][1]; LAT.splice(i, 1); f(); } chopTick(dt); const s = S(), b = Ba.cur(), p = P(); if (p.carry === 'sack' && sackB /* a sack of the camp's own: the story's sacks are not touched */ && (!b || b !== sackB || p.swim || p.ride)) { p.carry = null; if (sackB) { const r = rec(sackB); r.sn = Math.max(0, (r.sn || 1) - 1); } if (sackB && G.Chore) G.Chore.end('sack'); sackB = null; }
  const busy = Game.cineOn || (G.Cine && G.Cine.on) || UI.busy() || (UI.modal && UI.modal()) || (G.Opening && G.Opening.on) || !b; if (busy) { calm = 0; if (EVE.on && (G.Cine && G.Cine.on&&!G.Savor?.on&&!G.Share?.on || !b || EVE.b !== b)) scatter(true); return; }
  // The morning already opens on all of Hebron. A second fly-over
  // used to steal control on the first walk to Jacob. Keep the complete
  // introduction in the Base menu, also for saves made before this change.
  const d=hyp(p.x-b.x,p.z-b.z),h=s.time%24,r=rec(b);
  if(b.id==='hebron'&&s.step==='p_wake'||b.id==='goshen'&&s.step==='j_end')r.seen=1; /* (the first morning · the epilogue have shown it) */
  /* v54 a look round never cuts into the story any more (it came up in the middle of the prison and of Potiphar's house, right after loading): only in free time, when he has
     walked in from outside and stands still */
  if(came.b!==b||came.st!==s.step){came.b=b;came.st=s.step;came.out=false;}
  if(d>38)came.out=true;
  const still=p.grounded&&p.spd<.09&&!p.emote&&!p.act&&!p.cpose&&!p.magnet&&!p.board&&!p.swim&&!p.climb;
  calm=still?calm+dt:0;
  if (calm > 1.6 && came.out && !r.seen && d < 26 && G.Mission && G.Mission.free() && !p.ride && !p.carry && !p.act && !p.talkTo && !(G.Combat && G.Combat.inCombat) && !(G.Mission.show && G.Mission.show())) { Ba.intro(b.id, null, true); return; }
  if ((EVE.t -= dt) <= 0) { EVE.t = 1; const late = r.up.lamp ? 22 : 21.2, eve = h >= 18.4 && h < late; if (eve && !EVE.on && d < 40 && b.when(s) && !(G.Weather && G.Weather.rainy && G.Weather.rainy())) gather(b); else if (EVE.on && (!eve || d > 60)) scatter(d > 60); } if (EVE.on && EVE.b === b || (b.bars && h > 18.4 && h < 21.5)) talk(b, dt); }
const u0 = EP.update; EP.update = function (dt) { const r = u0 ? u0.apply(this, arguments) : undefined; if (Game.mode === 'play' && mine()) try { tick(typeof dt === 'number' && dt < 0.2 ? dt : 1 / 60); } catch (e) { console.error('base', e); } return r; };
const st0 = Game.start; Game.start = function () { EVE.on = false; EVE.ids = []; EVE.sc = null; LAT.length = 0; chop.b = null; chop.st = null; sackB = null; calm = 0; const r = st0.apply(this, arguments); try { const s = S(); if (s && s.bld) s.bld = s.bld.filter(b => !(b.pre && /^(총리의 집 마당|일꾼 마당) 모닥불$/.test(b.name || ''))); } catch (e) { } return r; };

// =================================================================== 메뉴 「거점」
const css = document.createElement('style'); css.textContent = `
.bcTop h4{margin:0;font-family:var(--serif);font-size:25px;color:#fff3d6}.bcTop p{margin:3px 0 12px;font-size:13.5px;opacity:.82}.bcV{margin:0 0 14px;padding:12px 14px;border-radius:12px;background:rgba(229,181,82,.1);font-family:var(--serif);font-size:16px;line-height:1.6;word-break:keep-all}.bcV em{display:block;font-style:normal;font-family:var(--sans);font-size:12px;color:#e5b552;margin-top:4px}
.bcH{display:flex;justify-content:space-between;align-items:baseline;font-size:13px;font-weight:800;color:#f7dd98;margin:16px 0 8px}.bcH em{font-style:normal;color:#fff;opacity:.85;font-size:13px}.bcG{display:grid;grid-template-columns:1fr 1fr;gap:8px 14px}.bcG div{font-size:13.5px;font-weight:700}.bcG i{display:block;height:8px;border-radius:5px;background:rgba(255,255,255,.12);overflow:hidden;margin-top:5px}.bcG i b{display:block;height:100%;border-radius:5px;background:var(--c)}
.bcU{display:grid;gap:8px}.bcU>div{display:flex;align-items:center;gap:12px;border:1px solid rgba(255,255,255,.1);background:rgba(0,0,0,.18);border-radius:12px;padding:10px 12px}.bcU b{display:block;font-size:15px}.bcU span{display:block;font-size:12.5px;opacity:.78;line-height:1.45;margin-top:2px;word-break:keep-all}.bcU .t{flex:1;min-width:0}.bcU button{flex:none;min-height:44px;padding:0 15px;border-radius:999px;border:0;background:#e5b552;color:#2a1c08;font:inherit;font-weight:800;font-size:14px;cursor:pointer}.bcU button:disabled{background:rgba(255,255,255,.1);color:inherit;opacity:.6}.bcU .ok{flex:none;color:#9fd8a0;font-weight:800;font-size:13.5px}
.bcP{display:grid;gap:6px}.bcP button{display:flex;align-items:center;gap:11px;text-align:left;border:0;background:rgba(255,255,255,.045);border-radius:12px;padding:8px 11px;color:inherit;font:inherit;min-height:48px;cursor:pointer}.bcP b{font-size:14.5px}.bcP span{font-size:12.5px;opacity:.75;margin-left:auto;text-align:right}.bcL{position:relative;padding:0 0 11px 20px;font-size:14px;line-height:1.5}.bcL::before{content:'';position:absolute;left:3px;top:6px;width:9px;height:9px;border-radius:50%;background:#e5b552}.bcL em{display:block;font-style:normal;font-size:12px;opacity:.7}`;
document.head.appendChild(css);
const COL = { water: '#6ab4d8', bread: '#e0a860', wood: '#b88a5a', grain: '#e8cc6a' }, NM = { water: '물', bread: '빵', wood: '장작', grain: '곡식' };
function render(body, redo) { const s = S(), b = Ba.cur(), i = ix(s.step); let h = ''; if (!b) h = `<div class="bcTop"><h4>길 위</h4><p>지금은 머무는 거점이 없어요. 이야기가 요셉을 다음 자리로 데려가요.</p></div>`;
  else { const r = rec(b), w = wealth(b); h = `<div class="bcTop"><h4>${esc(b.n)}</h4><p>${esc(b.place)} · ${esc(b.ref)} · 머문 지 ${Math.max(1, s.day - r.day + 1)}일째</p></div><div class="bcV">「${esc(b.v[0])}」<em>${esc(b.v[1])}</em></div>`;
    if(hyp(P().x-b.x,P().z-b.z)<32&&!P().ride&&!P().carry){
      h+=`<div class="bcP"><button type="button" data-intro><b>거점 둘러보기</b><span>${esc(b.n)} · 사람과 살림</span></button></div>`;
    }
    if (b.when(s)) { h += `<div class="bcH">살림 <em>${WW3(w)[0]}</em></div><div class="bcG">${['water', 'bread', 'wood', 'grain'].map(k => `<div>${NM[k]}<i style="--c:${COL[k]}"><b style="width:${Math.round(Co.level(b, k))}%"></b></i></div>`).join('')}</div>`;
      h += `<div class="bcH">거점 살리기 <em>보탬 ${r.w}</em></div><div class="bcU">${UPS.filter(u => u[0] !== 'geese' || b.geese).map(([k, n, c, t]) => `<div><div class="t"><b>${n}</b><span>${t}</span></div>${r.up[k] ? '<span class="ok" style="opacity:1">있어요</span>' : `<button data-k="${k}"${r.w < c ? ' disabled' : ''}>보탬 ${c}</button>`}</div>`).join('')}</div>`;
      h += `<div class="bcH">오늘의 일거리</div>${[['장작 패기', r.chop === s.day], ['곡식 자루 네 개 나르기', r.sack === s.day], ['물독에 물 붓기 · 나무와 곡식 보태기', false]].map(q => `<div class="bcL"${q[1] ? ' style="opacity:.55"' : ''}>${q[0]}${q[1] ? '<em>오늘은 다 했어요</em>' : ''}</div>`).join('')}`; }
    const N = Game.ENT.npcs, L = b.cast.concat(b.fam, b.bars || []).filter(id => N[id] && N[id].vis); if (L.length) h += `<div class="bcH">여기 있는 사람들 <em>${L.length}명</em></div><div class="bcP">${L.map(id => `<button data-id="${id}"><b>${esc(nm(N[id]))}</b><span>${esc((G.Eco && G.Eco.doing && G.Eco.doing(N[id])) || '')}</span></button>`).join('')}</div>`; }
  const past = B.filter(q => q !== b && q.a <= i && (s.base || {})[q.id]); if (past.length) h += `<div class="bcH">지나온 거점</div>${past.map(q => `<div class="bcL">${esc(q.n)}<em>${esc(q.place)} · 보탬 ${s.base[q.id].all}</em></div>`).join('')}`;
  body.innerHTML = h; body.querySelectorAll('.bcU button').forEach(e => { e.onclick = () => { const k = e.dataset.k, u = UPS.find(q => q[0] === k), r = rec(b); if (r.w < u[2] || r.up[k]) return; r.w -= u[2]; r.up[k] = s.day; sfx('build'); UI.pop && UI.pop('거점이 살아나요', u[1], 'house'); praise(b, ['어, 이게 언제 생겼지?', '이야, 제법 사는 데 같구먼!', '여기가 점점 좋아지는군요.'], 'clap'); Game.save && Game.save(true); const y = body.scrollTop; render(body, redo); body.scrollTop = y; }; });
  const show=body.querySelector('[data-intro]');
  if(show)show.onclick=()=>{
    if(!b||P().act||P().board||G.Cine?.on||G.Combat?.inCombat){UI.toast('잠시 멈춘 뒤 둘러봐요');return;}
    UI.closePanel();Ba.intro(b.id);
  };
  body.querySelectorAll('.bcP [data-id]').forEach(e => { e.onclick = () => { if (G.Kin && G.Kin.show) G.Kin.show(e.dataset.id); }; }); }
Ba.render = render; (UI.extraTabs = UI.extraTabs || []).splice(1, 0, { k: 'base', n: '거점', render, on: mine });
})(window.G);
