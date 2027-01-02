/* 약속의 길 — v18.86 곁이야기 「나. 헤브론 · 다. 보디발의 집」 깊게 (houseq.js · prisonq.js 다음 · 바탕은 delights.js)
   부탁 하나 = 서로 다른 일 3~5가지 · 함께 하는 사람 · 기다림(진짜 시간) · 흔적. 한 부탁 안에서 같은 놀이를 두 번 쓰지 않아요.
   예전에는 다섯 부탁이 모두 「놀이 한 번」 또는 「요리 한 그릇」이었어요.
   나 ① 레아의 물들인 실(d_winnow 자리 · 예전 키질은 메인 이야기와 겹쳤어요): 우리 곁에서 깨끗한 털 고르기(세기) → 언덕에서 꼭두서니 뿌리 캐기(밀기)
        → 레아와 솥 곁에 앉아 실이 물들기를 기다리기 → 붉은 실 볕에 널기(리듬)                                흔적: 레아 장막 곁 붉은 실 타래
   나 ② 아버지의 고수 렌틸 수프(d_lentil): 아버지와 함께 걸어 고수 뜯기 → 수프 끓이기(요리) → 해 질 녘 아버지 곁에서 함께 먹기(기다림)
        → 장막 곁에 고수 씨 심기(리듬)                                                                          흔적: 야곱 장막 곁 고수 밭
   다 ③ 정원사의 물동이(d_garden): 막힌 물길 치우기(밀기) → 물동이 이고 대추야자에 물 주기(균형) → 해가 기울 때까지 정원사와 그늘에서 기다리기
        → 어린 대추야자 심기(리듬)                                                                               흔적: 연못 서쪽 어린 대추야자
   다 ④ 이피의 쥐와 고양이(d_store 자리 · 예전 창고 목록 외우기는 메인의 장부 일과 겹쳤어요): 갉힌 자루 살피기(고르기) → 쥐구멍 진흙으로 막기(세기)
        → 밤까지 창고에서 지켜보기 → 부엌 뒤 고양이에게 생선 대가리를 주고 창고로 데려오기(함께 걷기)          흔적: 창고 자루 위에서 자는 고양이
   다 ⑤ 요리사의 시험(d_cook): 마늘 찧기(리듬) → 생선 손질 · 소금(세기) → 소금이 배기를 기다리기 → 마늘 소금 생선구이(요리) → 잔치 상까지 이고 가기(균형)
   저장: S.flags.hq = { leah, lent, gard, ipi, cook } (각각 { s }) */
'use strict';
(function (G) {
const Game = G.Game, EP = G.EP && G.EP.joseph; if (!Game || !EP || !EP.quests || !G.Life) return;
const QS = EP.quests, S = () => Game.S(), P = () => Game.P;
if (!QS.d_winnow || !QS.d_lentil || !QS.d_garden || !QS.d_store || !QS.d_cook) return;
const E = k => { const s = S(), f = s.flags.hq || (s.flags.hq = {}); return f[k] || (f[k] = { s: 0 }); };
const on = id => { const s = S(); return !!(s && s.side && s.side.act && s.side.act[id]); };
const say = (l, cb) => G.UI.say(l, cb), narr = (c, cb) => G.UI.narr(c, cb), toast = m => G.UI.toast(m), pop = (a, b, c) => (G.UI.pop || G.UI.toast)(a, b, c);
const sfx = (n, o) => G.Audio && G.Audio.sfx(n, o);
const nm = id => { const n = Game.npc(id) || (EP.npcs || []).find(d => d.id === id); return n ? n.name : id; }; /* (the closing words are written down while the game loads, before anybody stands in the world: the plate read 「cook」) */
const L = (id, t, e) => ({ n: nm(id), t, e }), J = (t, e) => ({ n: '요셉', t, e }), T = t => ({ n: '', t });
const hAt = (x, z) => Game.W().heightAt(x, z), hour = () => S().time % 24;
const mg = (kind, o, then) => G.UI.minigame(kind, o, ok => { if (!ok) { toast('한 번 더 해 봐요'); return; } then(); });
const ask = (q, right, wrong, then, again) => say([{ n: '', t: q, choices: [right].concat(wrong).sort(() => Math.random() - 0.5).map(c => ({ t: c[0], then: () => setTimeout(() => { if (c === right) then(); else say([T(c[1])], () => again && again()); }, 30) })) }], null);
const sitP = on0 => { P().cpose = on0 ? { k: 'sitg', t: 0, dur: 90, hold: true } : null; };
const stageObj = (key, list) => list.map(([t, k]) => ({ t, ok: () => (E(key).s | 0) >= k }));
const npcNear = (id, r) => { const n = Game.npc(id); return !!n && Math.hypot(n.x - P().x, n.z - P().z) < r; };
function walkWith(id, on0) { const n = Game.npc(id); if (!n) return; if (on0) { n.walk = null; n.sit = false; n._wd = n._wd || n.wander; n.wander = null; Game.npcFollow(id, true); } else Game.npcFollow(id, false); }
function standAt(id, q, face) { const n = Game.npc(id); if (!n) return; Game.npcFollow(id, false); n.walk = null; Game.npcTo(id, q[0], q[1], face || 0, false); n.wander = null; }
function sendHome(id) { const n = Game.npc(id); if (!n) return; Game.npcFollow(id, false); Game.npcWalk(id, n.d.x, n.d.z, () => { if (n._wd) n.wander = n._wd; }, 1.2); }
const fin = id => { const n = Game.npc(id); if (n) n.talking = false; };
const tidy = (id, extra) => { const q = QS[id]; delete q.repeat; q.start = function () { }; q.prog = extra.prog; Object.assign(q, extra); delete q.take; }; /* (the old one-game version started its game on taking the request) */
/* a real wait (time runs only while he stays near) — only forward within the day */
let WT = null;
function waitAt(key, at, r, secs, endH, done) { if (G.Overnight && G.Overnight.need(endH)) { const A = arguments; G.Overnight.ask(() => waitAt.apply(null, A)); return; } /* v18.93 a daytime hour already gone: sleep here, go on tomorrow */ const h = hour(); if (!(h >= 6 && h < endH)) { done(); return; } WT = { key, at, r, left: secs, rate: (endH - h) / secs, done, endH, note: 0 }; sitP(true); G.UI.quest(); }
const waiting = k => !!(WT && WT.key === k);

// ------------------------------------------------------------------ places
const WOOL = [184.6, 170], MADDER = [150, 180], DYE = [167, 155], LINE = [155, 148];   /* Hebron: by the fold, the hillside, by Leah's tent, the drying line */
const CORI = [160, 135], JSEAT = [172.5, 153], HERBP = [174, 144];                      /* the coriander, Jacob's seat, the new herb bed by his tent */
const CHAN = [-13.2, 58.5], PALMW = [-23, 53.4], POOLW = [-18, 62.2], SAPL = [-31, 58]; /* Potiphar's garden: the pool's inlet, the date palms, the shade, the new palm */
const SACKS = [-11.5, 64.6], HOLE = [-15.6, 67.6], WATCH = [-15.5, 63], CATK = [-15, 48.5]; /* the storeroom, its mouse hole, the kitchen's back */
const QUERN = [-12.3, 46.3], SALT = [-10.6, 47.2], HALLT = [-23, 43.4];                 /* the kitchen quern, the fish table, the feast table in the hall */

// ------------------------------------------------------------------ 나 ① 레아의 물들인 실
QS.d_winnow.title = '레아의 물들인 실';
tidy('d_winnow', {
  offer: [L('leah', '요셉아, 올봄 깎은 양털로 실을 자았는데, 꼭두서니로 붉게 물들이고 싶구나. 손이 모자라서…'), L('leah', '털부터 고르고, 언덕에서 뿌리를 캐고, 솥에서 하루 반나절은 지켜봐야 한단다. 도와주겠니?')],
  obj: stageObj('leah', [['양 우리 곁에서 깨끗한 털 고르기', 1], ['언덕에서 꼭두서니 뿌리 캐기', 2], ['레아와 솥 곁에 앉아 실이 물들기를 기다리기', 3], ['붉은 실을 볕에 널기', 4]]),
  loc: () => [{ x: WOOL[0], z: WOOL[1] }, { x: MADDER[0], z: MADDER[1] }, { x: DYE[0], z: DYE[1] }, { x: LINE[0], z: LINE[1] }][E('leah').s | 0] || 'npc:leah',
  prog: () => ['양 우리 곁에 깎아 둔 털이 있단다. 가시랑 검불은 골라내고.', '꼭두서니는 언덕 비탈에 붙어 자란단다. 뿌리가 붉지.', '솥 곁에 앉으렴. 서두르면 얼룩이 진단다.', '볕 좋은 데 널어야 색이 곱게 앉지.', '다 됐구나!'][Math.min(4, E('leah').s | 0)],
  done: [L('leah', '(붉은 실 한 가닥을 꼬아 요셉의 손목에 매어 주며) 곱구나. …라헬이 살아 있었으면 이 색을 좋아했을 게다.', 'tender'), J('어머니도 이렇게 실을 물들이셨나요?'), L('leah', '그 아이 손이 나보다 훨씬 고왔지. 너도 그 손을 닮았구나.', 'tender'), T('레아의 장막 곁 줄에 붉은 실 타래가 걸렸어요.')],
  reward: { silver: 6, items: { cloth: 1, bread: 2 }, xp: 22, heart: 1 } });
function leahWool() { mg('count', { title: '깨끗한 털 고르기', hint: '깎아 둔 털에서 가시와 검불을 떼어 내고 깨끗한 뭉치만 바구니에 담아요.', need: 6, btn: '한 뭉치', onPress: () => sfx('rustle', { vol: 0.4 }) },
  () => { E('leah').s = 1; G.UI.quest(); toast('털 한 바구니 · 이제 언덕에서 꼭두서니 뿌리를'); }); }
function leahMadder() { mg('push', { title: '꼭두서니 뿌리 캐기', hint: '돌밭 흙을 꾹 눌러 파헤쳐 붉은 뿌리를 끊기지 않게 뽑아요. 힘이 빠지면 잠깐 쉬어요.', btn: '파기' },
  () => { E('leah').s = 2; sfx('thud', { vol: 0.5, pitch: 0.8 }); G.UI.quest(); say([T('흙을 털어 내니 뿌리 속이 핏빛처럼 붉어요. 레아의 솥으로 가져가요.')]); }); }
function leahDye() { standAt('leah', [DYE[0] + 1.3, DYE[1] + 0.5], -1.6); const n = Game.npc('leah'); if (n) n.sit = true;
  say([L('leah', '뿌리를 찧어 솥에 넣고, 실을 담그고… 이제 불을 약하게 두고 기다리는 게다. 끓어 넘치면 색이 탁해지거든.'), T('레아 곁에 앉아 솥을 지켜요 · 자리를 뜨면 기다림이 멈춰요')],
    () => waitAt('leah', DYE, 4, 10, Math.min(19, hour() + 3), () => { E('leah').s = 3; G.UI.quest(); const n2 = Game.npc('leah'); if (n2) n2.sit = false; say([L('leah', '(막대로 실을 건져 올리며) 보렴, 붉게 들었다. 이제 볕에 널자.', 'happy')]); })); }
function leahLine() { mg('rhythm', { title: '붉은 실 널기', hint: '젖은 실 타래를 털어 박자에 맞춰 줄에 하나씩 걸어요.', need: 6, beats: 10, btn: '걸기' },
  () => { E('leah').s = 4; G.UI.quest(); lineFilm(() => { sendHome('leah'); toast('어린 양이 붉은 실을 목에 두르고 안 내놓아요 · 레아에게 말해요'); }); }); }

// ------------------------------------------------------------------ 나 ② 아버지의 고수 렌틸 수프
tidy('d_lentil', {
  offer: [L('jacob', '요셉아, 네 어미 라헬이 끓여 주던 렌틸 수프가 생각나는구나. 고수를 넣어 향긋했지…'), L('jacob', '고수는 우물 남쪽 들에 저절로 난단다. 이 늙은 다리로도 거기까지는 가 보고 싶구나. 같이 가자꾸나.')],
  obj: stageObj('lent', [['아버지와 함께 우물 남쪽 들에서 고수 뜯기', 2], ['고수 렌틸 수프 끓이기 (렌틸 + 고수 + 물)', 3], ['해 질 녘 아버지 곁에 앉아 함께 먹기', 4], ['아버지 장막 곁에 고수 씨 심기', 5]]),
  loc: () => { const k = E('lent').s | 0; if (k === 0) return 'npc:jacob'; if (k === 1) return { x: CORI[0], z: CORI[1] }; if (k === 2) return 'npc:jacob'; if (k === 3) return { x: JSEAT[0], z: JSEAT[1] }; if (k === 4) return { x: HERBP[0], z: HERBP[1] }; return 'npc:jacob'; },
  prog: () => ['가자꾸나, 요셉아. 천천히 걸어 다오.', '저기, 잎이 가늘게 갈라진 것이 고수다.', '렌틸은 내 장막에서 가져가거라. 물을 넉넉히 붓고.', '해가 지면 같이 먹자꾸나.', '씨를 심어 두면 내년에도 날 게다.', '고맙다, 내 아들아.'][Math.min(5, E('lent').s | 0)],
  done: [L('jacob', '(고수 밭을 내려다보며) 내년 이맘때 이 잎이 다시 나면, 오늘 저녁을 생각하마.', 'tender'), T('야곱의 장막 곁에 작은 고수 밭이 생겼어요.')],
  reward: { silver: 8, items: { cheese: 1, lentil: 2 }, xp: 26, heart: 1 } });
function lentGo() { const n = Game.npc('jacob'); if (n) { n.talking = false; n.sit = false; } E('lent').s = 1; walkWith('jacob', true); G.UI.quest(); toast('아버지가 지팡이를 짚고 뒤따라와요 · 천천히 걸어요'); }
function lentPick() { E('lent').s = 2; Game.give('coriander', 3, true); Game.give('lentil', 2, true); standAt('jacob', [CORI[0] + 1.4, CORI[1] - 0.6], -1.2); G.UI.quest();
  say([L('jacob', '(고수 잎을 비벼 냄새를 맡으며) …이 냄새다. 라헬은 늘 앞치마에 이 잎을 한 줌씩 넣고 다녔지.', 'tender'), L('jacob', '렌틸 두 줌 여기 있다. 수프는 네가 끓여 다오. 나는 먼저 장막으로 돌아가마.'), T('고수 셋 · 렌틸 둘을 받았어요 · 불가에서 「렌틸 + 고수 + 물」로 끓여요')], () => sendHome('jacob')); }
function lentSup() { if (!Game.have('corianderLentil', 1)) { toast('고수 렌틸 수프가 없어요 · 불가에서 끓여 와요'); return; } standAt('jacob', [JSEAT[0] - 1.4, JSEAT[1] - 0.4], 1.4); const n = Game.npc('jacob'); if (n) n.sit = true;
  say([L('jacob', '해가 지려면 아직이구나. 여기 앉아 함께 기다리자.'), T('아버지 곁에 앉아 해 질 녘을 기다려요 · 자리를 뜨면 기다림이 멈춰요')],
    () => waitAt('lent', JSEAT, 4, 10, 18.4, () => { Game.take('corianderLentil', 1); sfx('pickup', { vol: 0.4 }); E('lent').s = 4; G.UI.quest();
      supFilm(() => say([T('노을 아래 둘이 수프를 나눠 먹어요.'), L('jacob', '…그래, 바로 이 맛이다. 베냐민을 낳고 길에서 떠난 네 어미를 나는 에브랏 길가에 묻었지. 그날 이후로 이 수프를 먹어 본 적이 없구나.', 'sad'), J('아버지, 고수 씨를 심어 두겠어요. 해마다 끓여 드릴게요.', 'tender')])); })); }
function lentSeed() { mg('rhythm', { title: '고수 씨 심기', hint: '흙을 고르게 펴고 박자에 맞춰 씨를 한 줌씩 뿌린 뒤 가볍게 덮어요.', need: 6, beats: 10, btn: '뿌리기' },
  () => { E('lent').s = 5; G.UI.quest(); toast('고수 씨를 심었어요 · 아버지께 말해요'); }); }

// ------------------------------------------------------------------ 다 ③ 정원사의 물동이
tidy('d_garden', {
  offer: [L('gardener', '젊은이, 연못으로 들어오는 물길이 진흙에 막혀서 대추야자가 목말라하네. 허리가 말을 안 들어서…'), L('gardener', '물길을 트고, 물을 날라 주고, 해가 기울면 내가 아끼는 걸 하나 보여 주지.')],
  obj: stageObj('gard', [['연못 동쪽 막힌 물길 치우기', 1], ['물동이 이고 대추야자에 물 주기', 2], ['해가 기울 때까지 정원사와 그늘에서 기다리기', 3], ['어린 대추야자 심기', 4]]),
  loc: () => [{ x: CHAN[0], z: CHAN[1] }, { x: PALMW[0], z: PALMW[1] }, { x: POOLW[0], z: POOLW[1] }, { x: SAPL[0], z: SAPL[1] }][E('gard').s | 0] || 'npc:gardener',
  prog: () => ['물길 어귀가 진흙으로 막혔다네.', '흘리지 말고, 뿌리 둘레에 천천히 붓게.', '한낮에 물을 주면 볕이 다 마셔 버린다네. 해가 기울 때를 기다리지.', '이 어린 나무가 열매를 맺을 때쯤 자네는 어디 있을까.', '다 됐네!'][Math.min(4, E('gard').s | 0)],
  done: [L('gardener', '대추야자는 심은 사람이 열매를 못 볼 때도 있다네. 그래도 심지. 누군가는 먹을 테니까.', 'tender'), J('(이 집에서 내가 심은 것도 언젠가 열매를 맺을까.)'), T('연못 서쪽에 어린 대추야자 한 그루가 섰어요.')],
  reward: { silver: 8, items: { dates: 3 }, xp: 22 } });
function gardChan() { mg('push', { title: '물길 치우기', hint: '어귀에 쌓인 진흙을 꾹 눌러 퍼내요. 물이 다시 졸졸 흘러들 때까지.', btn: '퍼내기' }, () => { E('gard').s = 1; sfx('splash', { vol: 0.5 }); G.UI.quest(); toast('물길이 트였어요 · 물동이를 이고 대추야자로'); }); }
function gardWater() { mg('balance', { title: '물동이 이고 가기', hint: '찰랑이는 물동이를 머리에 이고 대추야자까지. 기울면 ◀ ▶ 로 바로잡아요.', dur: 12 },
  () => { E('gard').s = 2; sfx('splash', { vol: 0.4, pitch: 1.2 }); G.UI.quest(); standAt('gardener', [POOLW[0] + 1.3, POOLW[1] + 0.3], -1.8); say([L('gardener', '잘했네. 이제 저 그늘에 앉게. 해가 기울면 할 일이 있네.')]); }); }
function gardWait() { const n = Game.npc('gardener'); if (n) n.sit = true; say([T('연못가 그늘에 정원사와 나란히 앉아요 · 자리를 뜨면 기다림이 멈춰요')],
  () => waitAt('gard', POOLW, 4, 10, 16.5, () => { E('gard').s = 3; G.UI.quest(); const n2 = Game.npc('gardener'); if (n2) n2.sit = false; const plant = () => { standAt('gardener', [SAPL[0] + 1.2, SAPL[1] + 0.8], -2); say([L('gardener', '대추야자 밑동에서 떼어 낸 어린 싹이 있네. 자네가 심어 보게.')]); };
    say([L('gardener', '이제 볕이 누그러졌군. 이리 오게. 내가 아끼는 걸 보여 주지.')], () => markFilm(() => { const D = G.Depth, ls = [L('gardener', '맨 아래 금이 나일세. 이 집에 팔려 온 날 그었지. 여덟 살이었네.', 'tender'), L('gardener', '그 위로는 내 뒤에 온 아이들이고. 다 어디로 갔는지는 몰라. 그래도 온 날은 내가 아네.')];
      if (!D) { say(ls, plant); return; }
      D.ask('d_garden', 'mark', ls.concat([{ n: '요셉', t: '(제 금을 손으로 만져 본다)' }]), [
        { t: '어르신도 여기서 키가 크셨네요', v: 'grew', r: [L('gardener', '컸지. 나무가 더 빨리 커서 한 번도 못 이겼네만.', 'happy')] },
        { t: '제가 떠나도 이 금은 남겠네요', v: 'stay', r: [L('gardener', '남지. 누가 물으면 말해 주겠네. 물동이를 한 방울도 안 흘리던 아이였다고.', 'tender')] }], plant); })); })); }
/* 감동 · 나무에 새긴 키: 정원사가 아무 말 없이 요셉을 나무에 세우고, 정수리에 손을 얹어 금을 그어요. 그 아래로 먼저 온 아이들의 금이 있어요 */
const TRUNK = [-23.6, 54.5]; let CUT = 0;
{ const M0 = G.Motion, H = G.Human; if (M0 && M0._ && H && H.reach) { const { B, P: POSE, add } = M0._;
  POSE.palmTop = (rig, p, t) => { const k = Math.min(1, t * 1.4), q = k * k * (3 - 2 * k); H.reach(rig, 'R', 'w', [0.02, 1.0 + 0.9 * q, 0.34 + 0.12 * q], q); add(rig, B.head, -0.06 * q, 0, 0, 1); };
  POSE.cutMark = (rig, p, t) => { const q = 0.06 * Math.sin(t * 7); H.reach(rig, 'R', 'w', [0.02 + q, 1.6, 0.46], 1); H.reach(rig, 'L', 'w', [0.2, 1.42, 0.46], 1); add(rig, B.head, -0.04, 0, 0, 1); add(rig, B.chest, 0.05, 0, 0, 1); };
  POSE.standTall = (rig, p, t) => { add(rig, B.chest, -0.06, 0, 0, 1); add(rig, B.head, -0.05, 0, 0, 1); };
  if (M0.HOLD_IK_OFF) { M0.HOLD_IK_OFF.add('palmTop'); M0.HOLD_IK_OFF.add('cutMark'); } } }
function markFilm(done) { const p = P(), [X, Z] = TRUNK, JZ = Z + 0.5; let n = null, k = 0; const gd = (q, act) => { n = Game.npc('gardener'); if (!n) return; n.walk = n.wander = null; n.sit = false; n.talking = false; n.emote = null; Game.npcTo('gardener', q[0], q[1], Math.atan2(X - q[0], q[2] - q[1]), false); n.face = n.homeFace = Math.atan2(X - q[0], q[2] - q[1]); n.act = act || null; if (n.rig) n.rig.cut = 1; };
  film([
    { fn: () => { CUT = 0; gd([X + 0.47, Z + 0.58, JZ], null); Game.teleport(X, JZ, 0); p.emote = null; p.cpose = { k: 'standTall', t: 0, dur: 60, hold: true }; k = 0; }, cam: up(X + 0.6, Z + 4.6, 1.5), cam2: up(X + 0.5, Z + 4.1, 1.5), look: up(X + 0.25, Z + 0.4, 1.15), fov: 0.9, dur: 3.8, min: 1.5, music: 'j_hope', each: t => { if (t > 0.9 && !k && n) { k = 1; n.act = 'palmTop'; sfx('cloth', { vol: 0.2 }); } } },
    { cam: up(X - 0.95, Z + 1.9, 1.75), cam2: up(X - 0.85, Z + 1.75, 1.72), look: up(X + 0.15, JZ, 1.55), fov: 0.72, dur: 2.4, min: 1 },
    { fn: () => { k = 0; Game.teleport(X - 0.8, Z + 1.3, Math.atan2(0.8, -1.1)); p.cpose = null; gd([X + 0.34, Z + 0.72, Z], 'cutMark'); }, cam: up(X - 1.0, Z + 4.5, 1.55), cam2: up(X - 0.95, Z + 4.2, 1.5), look: up(X - 0.15, Z + 0.7, 1.15), fov: 0.92, dur: 3.0, min: 1.3, each: t => { if (t > 0.5 && k < 4 && t > 0.5 + k * 0.5) { k++; sfx('scrape', { vol: 0.25 }); } if (t > 1.6) CUT = 1; } },
    { fn: () => { CUT = 1; gd([X + 1.3, Z + 1.1, Z], null); Game.teleport(X - 1.6, Z + 1.5, 2.4); }, cam: up(X + 0.25, Z + 1.75, 1.0), cam2: up(X + 0.2, Z + 1.7, 1.42), look: up(X, Z, 0.95), look2: up(X, Z, 1.5), fov: 0.7, dur: 4.2, min: 1.8 },
    { fn: () => { Game.teleport(X - 1.1, Z + 1.35, Math.atan2(1.1, -0.9)); }, cam: up(X - 3.4, Z + 4.4, 2.0), look: up(X - 0.2, Z + 0.6, 1.2), fov: 0.95, dur: 1.4, min: 0.6, home: true }
  ], () => { CUT = 1; p.cpose = null; p.emote = null; if (n) n.act = null; done(); }); }
function gardPlant() { mg('rhythm', { title: '어린 대추야자 심기', hint: '구덩이에 싹을 세우고 박자에 맞춰 흙을 덮어 꾹꾹 밟아요.', need: 6, beats: 10, btn: '덮기' },
  () => { E('gard').s = 4; G.UI.quest(); sendHome('gardener'); toast('어린 대추야자를 심었어요 · 정원사에게 말해요'); }); }

// ------------------------------------------------------------------ 다 ④ 이피의 쥐와 고양이
QS.d_store.title = '이피의 쥐와 고양이';
tidy('d_store', {
  offer: [L('scribe', '자루가 가벼워졌네. 어제는 두 줌, 그제는 한 줌 반. 누가 밤마다 훔쳐 가는 게 틀림없어.'), L('scribe', '범인을 찾아 주게. 장부에 적어야 하니까. 나는 안 적힌 게 있으면 잠을 못 자네.')],
  obj: stageObj('ipi', [['창고에서 갉힌 자루 살피기', 1], ['벽 밑 구멍을 진흙으로 막기', 2], ['밤까지 창고에서 지켜보기', 3], ['부엌 뒤 고양이를 창고로 데려오기', 4]]),
  loc: () => { const k = E('ipi').s | 0; if (k === 0) return { x: SACKS[0], z: SACKS[1] }; if (k === 1) return { x: HOLE[0], z: HOLE[1] }; if (k === 2) return { x: WATCH[0], z: WATCH[1] }; if (k === 3) return Game.npc('hqCat') ? { x: SACKS[0], z: SACKS[1] } : { x: CATK[0], z: CATK[1] }; return 'npc:scribe'; },
  prog: () => ['자루를 보게. 구멍이 어떻게 났는지.', '…쥐라고? 그럼 구멍부터 막게.', '그래도 줄어든다면, 밤에 지켜보게.', '고양이? …숫자로 안 되는 일이면 그렇게라도 해 보게.', '어찌 되었나?'][Math.min(4, E('ipi').s | 0)],
  done: [L('scribe', '범인은 쥐, 잡은 이는 고양이. …이걸 장부에 적어야 하는데.'), L('scribe', '자네 수고도 한 줄 넣어 주겠네. 뭐라고 적을까?'),
    { n: '요셉', t: '(뭐라고 적어 달라고 할까?)', choices: [
      { t: '「쥐 잡는 고양이 하나」요', then: () => { E('ipi').line = 'cat'; if (G.Depth) G.Depth.set('d_store', 'line', 'cat'); }, lines: [L('scribe', '고양이 하나. 좋네. 셀 수 있는 건 다 적어야지.')] },
      { t: '「밤에 망본 사람 하나」요', then: () => { E('ipi').line = 'me'; if (G.Depth) G.Depth.set('d_store', 'line', 'me'); }, lines: [L('scribe', '이름은 안 넣고? …그래. 사람 하나. 셈은 맞으니까.')] }] },
    L('scribe', '그런데 어디다 적나. 장부가 저 밑에 있는데.'), T('고양이가 눈을 가늘게 떴다가, 장부 위에서 도로 잠들었어요.')],
  finish: () => { const n = Game.npc('scribe'); if (n) { n.forceVis = undefined; n.act = null; } setTimeout(() => sendHome('scribe'), 1500); },
  reward: { silver: 12, xp: 24 } });
function ipiLook() { say([T('자루 밑동에 작은 구멍이 숭숭 나 있고, 곁에 곡식 껍질과 까만 똥이 흩어져 있어요.')], () => {
  const go = () => ask('누가 자루를 뚫었을까?', ['쥐 · 이빨로 갉은 들쭉날쭉한 구멍', ''], [['사람 · 칼로 벤 자국', '칼로 베었다면 자른 자리가 반듯해요. 이 구멍은 들쭉날쭉해요.'], ['자루가 낡아서 저절로 터짐', '낡아서 터졌다면 솔기를 따라 길게 갈라져요. 이건 둥근 구멍이에요.']],
    () => say([J('(쥐다. 사람을 의심할 일이 아니었어.)'), T('벽 밑에 주먹만 한 구멍이 보여요.')], () => { E('ipi').s = 1; G.UI.quest(); }), () => go()); go(); }); }
function ipiHole() { mg('count', { title: '쥐구멍 막기', hint: '진흙에 짚을 섞어 한 덩이씩 구멍에 채워 넣고 손바닥으로 눌러요.', need: 5, btn: '한 덩이', onPress: () => sfx('thud', { vol: 0.3, pitch: 1.4 }) },
  () => { E('ipi').s = 2; G.UI.quest(); toast('구멍을 막았어요 · 밤까지 창고에서 지켜봐요'); }); }
function ipiWatch() { say([T('자루 그늘에 몸을 낮추고 앉아 밤을 기다려요 · 자리를 뜨면 기다림이 멈춰요')],
  () => waitAt('ipi', WATCH, 3.6, 10, 21, () => { E('ipi').s = 3; G.UI.quest(); sfx('rustle', { vol: 0.6 });
    miceFilm(() => say([T('막은 구멍은 그대로였어요. 쥐들은 항아리 선반 뒤에서 줄을 지어 나왔어요.'), J('(손뼉 한 번에 도망갔다가, 숨 한 번 쉬니까 다시 왔다.)'), T('부엌 뒤에 고양이가 한 마리 살아요. 데려와 볼까요?')])); })); }
/* 웃김 · 줄지어 오는 쥐: 손뼉을 치면 사라지고, 한 박자 뒤에 똑같은 줄로 다시 와요 */
let MICE = null, CAT = null; const DESKC = [-14.4, 62.16], RACK = [-11.5, 67.0], NIB = [[-11.3, 65.05], [-11.05, 64.7], [-11.45, 64.45]];
const film = (shots, end) => { const f = G.EgyptQ && G.EgyptQ.sideFilm; if (!(G.Cine && G.Cine.play)) { end && end(); return; } (f || ((a, e) => G.Cine.play(a, e)))(shots.map(o => Object.assign({ cut: true, keepFrame: true }, o)), end); };
const up = (x, z, h) => [x, hAt(x, z) + h, z], ln = (a, b, k) => a + (b - a) * k, c01 = k => Math.max(0, Math.min(1, k));
function mice(t, t0, out) { MICE = NIB.map((q, i) => { const a = c01((t - t0 - i * 0.42) / 1.5), b = out ? c01((t - out - i * 0.05) / 0.38) : 0, k = a * (1 - b), mid = [-10.95, 66.0], u = k < 0.5 ? k * 2 : k * 2 - 1, A = k < 0.5 ? RACK : mid, B = k < 0.5 ? mid : q; const go = (a > 0 && a < 1) || (b > 0 && b < 1), f = Math.atan2(B[0] - A[0], B[1] - A[1]) + (b > 0 ? Math.PI : 0);
  return { x: ln(A[0], B[0], u), z: ln(A[1], B[1], u), f: k >= 1 ? 1.4 + i * 0.9 : f, go, up: 0, hide: k <= 0, t: t + i * 0.7 }; }); return MICE; }
function miceFilm(done) { const p = P(), JQ = [-13.6, 64.7]; let c = 0, sq = 0;
  film([
    { fn: () => { Game.teleport(JQ[0], JQ[1], Math.atan2(NIB[0][0] - JQ[0], NIB[0][1] - JQ[1])); p.emote = null; p.cpose = { k: 'sitg', t: 0, dur: 60, hold: true }; mice(0, 0.7); }, cam: up(-16.5, 65.75, 1.45), cam2: up(-16.3, 65.72, 1.38), look: up(-11.6, 65.2, 0.4), fov: 0.84, dur: 3.9, min: 1.6, each: t => { mice(t, 0.7); if (t > 0.9 && t - sq > 0.35) { sq = t; sfx('rustle', { vol: 0.16, pitch: 2 }); } } },
    { cam: up(-12.1, 65.1, 0.24), cam2: up(-12.0, 65.09, 0.22), look: up(-11.3, 65.02, 0.085), fov: 0.5, dur: 3.2, min: 1.3, each: t => { const M = mice(9, 0); M[0].up = 1; M[0].f = t > 0.9 && t < 2.3 ? Math.atan2(JQ[0] - M[0].x, JQ[1] - M[0].z) : 1.3; M[0].t = t; } },
    { fn: () => { c = 0; sq = 0; }, cam: up(-16.5, 65.75, 1.45), look: up(-11.6, 65.2, 0.55), fov: 0.84, dur: 5.0, min: 2.6, each: t => { if (t > 0.3 && !c) { c = 1; p.cpose = null; p.emote = { k: 'clap', t: 0, dur: 1.1 }; } if (t > 0.62 && c === 1) { c = 2; sfx('clap', { vol: 0.5 }); } if (t < 2.1) mice(9 + t, 0, 9.7); else { mice(t, 2.2); if (t - sq > 0.35) { sq = t; sfx('rustle', { vol: 0.16, pitch: 2 }); } } } }
  ], () => { MICE = null; p.cpose = null; p.emote = null; done(); }); }
/* 웃김 · 장부 위의 고양이: 쥐는 한 번에 사라지고, 고양이는 하필 펼쳐 둔 장부 위에 자리를 잡아요 */
/* v61 웃김 · 붉은 실과 어린 양: 다 널었다 싶을 때 어린 양이 실 끝을 물고 가요. 당기고, 버티고, 놓아 버려요. 그 양은 붉은 실을 목에 두르고 줄 곁에 남아요 */
let LAMB = null, YARN = null, HEAP = 0;
{ const M0 = G.Motion, H = G.Human; if (M0 && M0._ && H && H.reach) { const { B, P: POSE, add } = M0._;
  POSE.hangUp = (rig, p, t) => { const q = 0.05 * Math.sin(t * 2.1); H.reach(rig, 'L', 'w', [0.16 + q, 1.66, 0.34], 1); H.reach(rig, 'R', 'w', [-0.1 + q, 1.66, 0.34], 1); add(rig, B.head, -0.28, 0, 0, 1); };
  POSE.tugBack = (rig, p, t) => { const q = 0.5 + 0.5 * Math.sin(t * 5.2), k = Math.min(1, t * 3), y = rig.def[B.footL][3]; rig.off[1] -= 0.13 * k; rig.off[2] -= (0.14 + 0.05 * q) * k; add(rig, B.pelvis, -0.16 * k, 0, 0, 1); add(rig, B.chest, (-0.14 - 0.1 * q) * k, 0, 0, 1); add(rig, B.head, 0.16 * k, 0, 0, 1); H.plant(rig, 'L', [0.13, y, 0.34], k); H.plant(rig, 'R', [-0.13, y, -0.12], k); H.reach(rig, 'L', 'w', [0.05, 0.98, 0.4 - 0.05 * q], 1); H.reach(rig, 'R', 'w', [-0.04, 0.95, 0.26 - 0.05 * q], 1); };
  POSE.plop = (rig, p, t) => { const k = c01(t / 0.34), e = k * k; POSE.sitg(rig, p, t); rig.off[1] *= e; for (const b of [B.thighL, B.thighR, B.shinL, B.shinR]) for (let i = 0; i < 3; i++) rig.rot[b * 3 + i] *= e; const w = Math.exp(-Math.max(0, t - 0.34) * 2.6) * Math.cos(Math.max(0, t - 0.34) * 9); add(rig, B.chest, t < 0.34 ? -0.3 * k : -0.3 * w, 0, 0, 1); add(rig, B.head, t > 1.5 ? 0.12 : 0.3 * w, t > 1.5 ? 0.35 : 0, 0, 1); const u = t < 1.3 ? 0 : c01((t - 1.3) / 0.5); H.reach(rig, 'L', 'w', [0.3 - 0.2 * u, 0.3 + 0.62 * u, 0.02 + 0.16 * u], 1); H.reach(rig, 'R', 'w', [-0.3, 0.3, 0.02], 1); };
  const bowl = (rig, x, y, z) => { H.reach(rig, 'L', 'w', [0.11 + x, y, z], 1); H.reach(rig, 'R', 'w', [-0.11 + x, y, z], 1); };
  POSE.sit_rest = (rig, p, t) => { POSE.sitg(rig, p, t); };
  POSE.sit_hold = (rig, p, t) => { POSE.sitg(rig, p, t); bowl(rig, 0, 0.5, 0.36); };
  POSE.sit_smell = (rig, p, t) => { POSE.sitg(rig, p, t); const k = c01((t - 0.5) / 1.4), e = k * k * (3 - 2 * k); bowl(rig, 0, 0.5 + 0.1 * e, 0.36 - 0.03 * e); add(rig, B.chest, 0.1 * e, 0, 0, 1); rig.rot[B.head * 3 + 1] = 0; add(rig, B.head, 0.3 * e, 0, 0, 1); };
  POSE.sit_give = (rig, p, t) => { POSE.sitg(rig, p, t); const k = c01((t - 0.4) / 1.1), e = k * k * (3 - 2 * k); add(rig, B.chest, 0.08 * e, -0.5 * e, 0, 1); rig.rot[B.head * 3 + 1] = -0.45 * e; bowl(rig, -0.3 * e, 0.5 - 0.02 * e, 0.36 - 0.04 * e); };
  POSE.sit_get = (rig, p, t) => { POSE.sitg(rig, p, t); const k = c01((t - 0.2) / 0.9), e = k * k * (3 - 2 * k); add(rig, B.chest, 0.08 * e, 0.5 * e, 0, 1); rig.rot[B.head * 3 + 1] = 0.45 * e; bowl(rig, 0.3 * e, 0.5 - 0.1 * (1 - e), 0.32); };
  if (M0.HOLD_IK_OFF) for (const k of ['sit_rest', 'hangUp', 'tugBack', 'plop', 'sit_hold', 'sit_smell', 'sit_give', 'sit_get']) M0.HOLD_IK_OFF.add(k); } }
const UX = Math.cos(0.3), UZ = -Math.sin(0.3), lineAt = (u, n) => [LINE[0] + UX * u - UZ * n, LINE[1] + UZ * u + UX * n];
const lamb = (q, f, sp, graze) => { const d = LAMB && LAMB.on ? Math.hypot(q[0] - LAMB.x, q[1] - LAMB.z) : 0; LAMB = Object.assign(LAMB || { phase: 0 }, { x: q[0], z: q[1], f, speed: sp || 0, graze: !!graze, on: 1 }); LAMB.phase += d * 7; return LAMB; };
/* (줄의 천막 쪽: 반대쪽은 항아리 시렁이 가려요) */
const at2 = (u, n) => lineAt(u, -n);
function lineFilm(done) { const p = P(), J0 = at2(0.1, 0.62), fJ = Math.atan2(-UZ, UX), K0 = at2(3.6, 1.1), K1 = at2(1.28, 0.42), Jt = at2(0.15, 0.95), Kt = at2(1.8, 1.0), fK = Math.atan2(Jt[0] - Kt[0], Jt[1] - Kt[1]); let k = 0; const go = (c, q, f) => { Game.teleport(q[0], q[1], f); p.emote = null; p.cpose = { k: c, t: 0, dur: 60, hold: true }; }, C = (u, n, h) => { const q = at2(u, n); return up(q[0], q[1], h); };
  film([
    { fn: () => { k = 0; HEAP = 0; YARN = null; if (Game.hand && Game.hand()) Game.hold(null); go('hangUp', J0, fJ); lamb(K0, 0, 0); }, cam: C(-1.5, 4.5, 1.5), cam2: C(-1.2, 4.3, 1.42), look: C(0.9, 0.5, 0.95), fov: 0.92, dur: 3.6, min: 1.6, each: t => { const a = c01((t - 0.3) / 2.2), q = [ln(K0[0], K1[0], a), ln(K0[1], K1[1], a)]; lamb(q, Math.atan2(K1[0] - K0[0], K1[1] - K0[1]), a > 0 && a < 1 ? 1.1 : 0); if (a >= 1 && !k) { k = 1; sfx('rustle', { vol: 0.2, pitch: 1.5 }); } } },
    { fn: () => { k = 0; }, cam: C(0.1, 2.7, 0.8), cam2: C(0.15, 2.55, 0.78), look: C(1.1, 0.35, 0.72), fov: 0.7, dur: 2.8, min: 1.3, each: t => { const a = c01((t - 1.1) / 1.2), e = a * a, q = at2(1.28 + 0.5 * e, 0.42 + 0.2 * e); lamb(q, Math.atan2(-UX, -UZ) - 0.25, a > 0 && a < 1 ? 0.5 : 0); YARN = t > 0.5 ? { a: 'line' } : null; if (t > 0.5 && !k) { k = 1; sfx('cloth', { vol: 0.35, pitch: 1.3 }); } } },
    { fn: () => { k = 0; go('tugBack', Jt, fK + Math.PI); YARN = { a: 'hand' }; }, cam: C(0.8, 6.3, 1.1), cam2: C(0.8, 5.9, 1.05), look: C(0.85, 0.9, 0.7), fov: 0.86, dur: 3.8, min: 1.8, each: t => { const q = Math.sin(t * 5.2) * 0.07; lamb(at2(1.8 + q, 1.0), fK, 0); if (t > k * 1.2) { k++; sfx('cloth', { vol: 0.3, pitch: 0.9 }); } } },
    { fn: () => { k = 0; go('plop', Jt, fK + Math.PI); }, cam: C(0.8, 5.9, 1.05), cam2: C(0.55, 4.4, 0.9), look: C(0.85, 0.9, 0.6), look2: C(0.5, 0.9, 0.55), fov: 0.86, dur: 4.2, min: 2.2, each: t => { lamb(at2(1.8, 1.0), fK, 0); YARN = null; HEAP = t > 0.2 ? 1 : 0; if (t > 0.34 && !k) { k = 1; sfx('thud', { vol: 0.4, pitch: 1.1 }); G.FX && G.FX.burst(p.x, p.y + 0.06, p.z, 8, { c: [0.76, 0.66, 0.48], sp: 1, up: 0.6, size: 0.14, g: 1.4, life: 0.7, a: 0.4 }); } } },
    { fn: () => { lamb(at2(1.5, 0.75), 2.6, 0); LAMB.tie = 1; }, cam: C(1.2, 3.1, 0.62), cam2: C(1.2, 2.9, 0.6), look: C(1.5, 1.0, 0.42), fov: 0.62, dur: 2.8, min: 1.2, each: () => { lamb(at2(1.5, 0.75), 2.6, 0); } },
    { fn: () => { HEAP = 0; Game.teleport(at2(0.1, 1.5)[0], at2(0.1, 1.5)[1], Math.atan2(UX * 1.4, UZ * 1.4) - 0.5); p.cpose = { k: 'standTall', t: 0, dur: 9, hold: true }; if (p.rig) p.rig.cut = 1; }, cam: C(-1.9, 4.4, 1.7), look: C(0.8, 0.8, 0.8), fov: 0.95, dur: 1.5, min: 0.6, home: true }
  ], () => { YARN = null; HEAP = 0; p.cpose = null; p.emote = null; done(); }); }
/* v61 감동 · 노을의 수프: 아버지는 그릇을 받고 한참 냄새만 맡아요. 아무도 말하지 않아요. 빈 그릇 둘이 그 자리에 남아요 */
let BOWLS = null;
function supFilm(done) { const p = P(), W = -Math.PI / 2, JA = [JSEAT[0] - 0.9, JSEAT[1] - 0.55], JO = [JSEAT[0] - 0.9, JSEAT[1] + 0.3]; let n = null, k = 0;
  const pos = (ja, jo) => { n = Game.npc('jacob'); if (n) { Game.npcFollow('jacob', false); n.walk = n.wander = null; n.sit = false; n.talking = false; n.emote = null; Game.npcTo('jacob', JA[0], JA[1], W, false); n.face = n.homeFace = W; n.act = ja; if (n.rig) n.rig.cut = 1; } if (jo) { Game.teleport(JO[0], JO[1], W); p.emote = null; p.cpose = { k: jo, t: 0, dur: 90, hold: true }; } }, C = (dx, dz, h) => up(JSEAT[0] - 0.9 + dx, JSEAT[1] - 0.12 + dz, h);
  film([
    { fn: () => { BOWLS = ['hero']; pos('sit_rest', 'sit_hold'); if (G.Game.hand && G.Game.hand()) G.Game.hold(null); }, cam: C(3.7, 0.35, 1.2), cam2: C(3.3, 0.3, 1.12), look: C(-1.5, 0, 0.72), fov: 0.85, dur: 3.6, min: 1.6, music: 'j_hope' },
    { fn: () => { k = 0; pos('sit_get', 'sit_give'); }, cam: C(-2.3, 0.35, 0.95), cam2: C(-2.15, 0.3, 0.92), look: C(0, 0, 0.62), fov: 0.74, dur: 3.0, min: 1.5, each: t => { if (t > 1.5 && !k) { k = 1; BOWLS = ['jacob']; sfx('pickup', { vol: 0.25 }); } } },
    { fn: () => { pos('sit_smell', 'sit_rest'); BOWLS = ['jacob']; }, cam: C(-1.75, -1.0, 0.8), cam2: C(-1.6, -0.95, 0.8), look: up(JA[0] - 0.1, JA[1], 0.7), fov: 0.58, dur: 4.6, min: 2.4 },
    { fn: () => { pos('sit_smell', null); if (n && n.rig) n.rig.cut = 0; p.cpose = { k: 'sit_hold', t: 0, dur: 90, hold: true }; BOWLS = ['jacob', 'hero']; }, cam: C(-2.3, 1.1, 0.9), cam2: C(-2.2, 1.0, 0.9), look: C(0, 0.05, 0.66), fov: 0.72, dur: 2.6, min: 1.2 },
    { fn: () => { BOWLS = null; pos('sit_eat', 'sit_eat'); }, cam: C(2.8, -0.9, 1.2), cam2: C(3.5, -1.0, 1.35), look: C(-1.2, 0.05, 0.6), fov: 0.88, dur: 4.4, min: 1.8, home: true }
  ], () => { BOWLS = null; p.cpose = null; p.emote = null; if (n) { n.act = null; n.sit = false; } done(); }); }
function catFilm(done) { const p = P(), y1 = hAt(DESKC[0], DESKC[1]) + 0.53, C = (x, z, y, f, sp, pose) => { const d = CAT && CAT.on ? Math.hypot(x - CAT.x, z - CAT.z) : 0; CAT = Object.assign(CAT || { phase: 0 }, { x, z, y, f, speed: sp || 0, pose: pose || null, on: 1 }); CAT.phase += d * 5.5; }; let n = null, thud = 0;
  const A = [-13.4, 61.9], B = [-12.2, 64.1], ipi = v => { const q = Game.npc('scribe'); if (q) { q.forceVis = true; q.schedHidden = false; if (v) { q.walk = q.wander = null; q.sit = false; q.emote = null; Game.npcTo('scribe', DESKC[0] - 0.72, DESKC[1] + 0.05, Math.PI / 2, false); q.face = q.homeFace = Math.PI / 2; q.act = v; if (q.rig) q.rig.cut = 1; } } return q; };
  film([
    { fn: () => { if (Game.npc('hqCat')) Game.removeNPC('hqCat'); Game.teleport(-14.9, 65.1, 2.2); p.emote = null; p.cpose = null; C(A[0], A[1], hAt(A[0], A[1]), 0.5, 1); }, cam: up(-10.15, 66.35, 0.72), cam2: up(-10.2, 66.25, 0.68), look: up(-11.75, 64.4, 0.2), fov: 0.85, dur: 3.9, min: 1.8, each: t => { const k = c01(t / 2.5), x = ln(A[0], B[0], k), z = ln(A[1], B[1], k); C(x, z, hAt(x, z), Math.atan2(B[0] - A[0], B[1] - A[1]), k < 1 ? 1 : 0, k < 1 ? null : 'upright'); const M = mice(t < 1.7 ? 9 : 9 + t, 0, t < 1.7 ? 0 : 9 + 2.6); if (t > 1.3) for (const m of M) { if (!m.go) { m.up = 1; m.f = Math.atan2(x - m.x, z - m.z); } } if (t > 2.6 && !thud) { thud = 1; sfx('rustle', { vol: 0.5, pitch: 1.5 }); } } },
    { fn: () => { MICE = null; thud = 0; }, cam: up(-12.5, 63.7, 1.25), cam2: up(-12.7, 63.5, 1.2), look: up(DESKC[0], DESKC[1], 0.58), fov: 0.72, dur: 4.0, min: 2, each: t => { const S0 = [-13.35, 62.3], k = c01((t - 0.5) / 0.42), x = ln(S0[0], DESKC[0], k), z = ln(S0[1], DESKC[1], k), y0 = hAt(S0[0], S0[1]); if (k < 1) C(x, z, ln(y0, y1, c01(k * 1.25)) + Math.sin(k * Math.PI) * 0.16, -Math.PI / 2, t < 0.5 ? 0 : 1); else { const r = c01((t - 1.1) / 1.4); C(DESKC[0], DESKC[1] + 0.1, y1, -Math.PI / 2 + r * 5.2, r < 1 ? 0.6 : 0, r < 1 ? null : 'loaf'); CAT.phase += r < 1 ? 0.06 : 0; } if (k >= 1 && !thud) { thud = 1; sfx('thud', { vol: 0.25, pitch: 1.8 }); } } },
    { fn: () => { n = ipi('pullRoll'); }, cam: up(-12.75, 62.75, 1.15), cam2: up(-12.85, 62.7, 1.1), look: up(-14.7, 62.2, 0.78), fov: 0.82, dur: 4.6, min: 1.8, n: '서기관 이피', t: '…그 밑에 장부가 있는데.', each: t => { ipi(); C(DESKC[0], DESKC[1] + 0.1, y1, 3.64, 0, t > 2.2 ? 'belly' : 'loaf'); } },
    { fn: () => { if (n) { n.act = null; } Game.teleport(-14.3, 63.5, Math.PI + 0.1); }, cam: up(-11.6, 65.3, 1.6), cam2: up(-11.7, 65.2, 1.55), look: up(-14.45, 62.9, 0.9), fov: 0.84, dur: 2.4, min: 0.9, each: () => { ipi(); C(DESKC[0], DESKC[1] + 0.1, y1, 3.64, 0, 'curl'); } }
  ], () => { MICE = null; ipi(); done(); }); }
function ipiCat() { const s = S(); const fish = Game.have('fish', 1); if (fish) Game.take('fish', 1);
  let c = Game.npc('hqCat'); if (!c) c = Game.spawnNPC({ id: 'hqCat', name: '부엌 고양이', animal: 'cat', x: CATK[0] + 0.8, z: CATK[1] + 0.6, face: 0, noTalk: true, noTag: true, noBond: true, show: () => true });
  if (c) { Game.npcFollow('hqCat', true); }
  say([T(fish ? '생선을 내밀자 고양이가 냄새를 맡더니 냉큼 받아먹어요. 꼬리를 세우고 뒤를 따라와요.' : '요리사가 던져 준 생선 대가리를 내밀자 고양이가 냉큼 받아먹어요. 꼬리를 세우고 뒤를 따라와요.')], () => { E('ipi').cat = 1; G.UI.quest(); toast('고양이가 따라와요 · 창고로'); }); void s; }

// ------------------------------------------------------------------ 다 ⑤ 요리사의 시험
tidy('d_cook', {
  offer: [L('cook', '타! 히브리 젊은이, 오늘 저녁 주인님 상에 생선을 올리는데, 자네 손맛 좀 보자고.'), L('cook', '마늘 찧고, 생선 손질하고, 소금이 밸 때까지 기다렸다가 굽는 거야. 그리고 잔치 상까지 한 방울도 안 흘리고 들고 가야지!')],
  obj: stageObj('cook', [['맷돌 곁에서 마늘 찧기', 1], ['생선 손질하고 소금 뿌리기', 2], ['소금이 배기를 기다리기', 3], ['마늘 소금 생선구이 굽기 (생선 + 마늘 + 소금)', 4], ['잔치 상까지 이고 가 올리기 (회랑)', 5]]),
  loc: () => { const k = E('cook').s | 0; if (k === 0) return { x: QUERN[0], z: QUERN[1] }; if (k <= 2) return { x: SALT[0], z: SALT[1] }; if (k === 3) return 'npc:cook'; if (k === 4) return { x: HALLT[0], z: HALLT[1] }; return 'npc:cook'; },
  prog: () => ['마늘은 곱게! 덩어리 지면 쓴맛이 나.', '비늘은 꼬리에서 머리 쪽으로 긁어.', '소금이 살에 스며들 때까지 손대지 마!', '불은 세게, 짧게. 겉은 바삭 속은 촉촉!', '흘리면 다시 구워야 해!', '어때?'][Math.min(5, E('cook').s | 0)],
  done: [L('cook', '접시가 싹 비어서 돌아왔어! 뼈만 남았더라고.', 'happy'), L('cook', '난 아직 아무 맛도 몰라. 그래도 빈 접시 소리는 들리거든. 달그락, 하고. …그거면 됐어.', 'tender'), L('cook', '자, 커민이랑 고수 가져가게. 냄새는 자네가 대신 맡고.')],
  reward: { silver: 12, items: { cumin: 2, coriander: 2 }, xp: 26 } });
function cookGarlic() { mg('rhythm', { title: '마늘 찧기', hint: '맷돌 공이로 박자에 맞춰 마늘을 곱게 찧어요.', need: 6, beats: 10, btn: '찧기' }, () => { E('cook').s = 1; Game.give('garlic', 1, true); G.UI.quest(); toast('알싸한 냄새! · 이제 생선 손질'); }); }
function cookFish() { mg('count', { title: '생선 손질', hint: '비늘을 긁고 배를 갈라 씻은 뒤 소금을 고루 뿌려요.', need: 6, btn: '한 손질', onPress: () => sfx('step', { surf: 'stone', vol: 0.3, pitch: 1.6 }) },
  () => { E('cook').s = 2; G.UI.quest(); tasteFilm(() => { const end = () => say([L('cook', '자, 이제 소금이 밸 때까지 기다려. 그동안 화덕 곁에 앉아 있어도 돼.')]), D = G.Depth, ls = [L('cook', '음. 오늘 마늘은 아주 순하구먼.'), J('(세 줌을 그냥 드셨다. 눈도 한 번 안 깜빡이시고.)'), L('cook', '…왜 그렇게 보나. 쉿. 문 닫고.', 'fear'), L('cook', '코감기를 앓고 나서 열흘째 아무 맛이 안 나. 어제는 꿀 과자에 소금을 넣었더라고. 손님들이 웃으면서 다 드시더군. 그게 더 무서웠네.', 'sad'), L('cook', '자네 손맛을 보자고 한 건… 실은 자네 혀를 좀 빌리려던 거야.')];
      if (!D) { say(ls, end); return; }
      D.ask('d_cook', 'nose', ls.concat([{ n: '요셉', t: '(뭐라고 할까?)' }]), [
        { t: '제가 대신 맛을 볼게요. 아무한테도 말 안 하고요', v: 'tongue', r: [L('cook', '고맙네! 그런데 맛없어도 얼굴은 가만히 있어. 자넨 얼굴에 다 쓰여 있거든.', 'happy'), T('요리사가 작은 맛보기 접시 하나를 요셉 자리에 놓아 주었어요.')] },
        { t: '단지에 끈을 묶어 두면 안 헷갈리시겠어요', v: 'knot', r: [L('cook', '끈? 오, 그거 좋네! 소금은 매듭 하나, 꿀은 둘, 밀가루는 셋.', 'happy'), L('cook', '…꿀이 왜 소금보다 많으냐고? 내가 꿀을 더 좋아하니까.')] }], end); }); }); }
/* 웃김 · 마늘 세 줌: 온 집안이 무서워하는 요리사가 찧은 마늘을 태연히 퍼먹어요. 냄새만 맡은 요셉이 코를 막아요 */
let DISH = null;
{ const M0 = G.Motion, H = G.Human; if (M0 && M0._ && H && H.reach) { const { B, P: POSE, add } = M0._, sm = (x, a, b) => { const k = Math.max(0, Math.min(1, (x - a) / (b - a))); return k * k * (3 - 2 * k); };
  POSE.garlicEat = (rig, p, t) => { const u = (t % 1.7) / 1.7, m = sm(u, 0.16, 0.42) * (1 - sm(u, 0.62, 0.86)); H.reach(rig, 'L', 'w', [0.1, 1.08, 0.3], 1); H.reach(rig, 'R', 'w', [-0.02 - 0.03 * m, 1.14 + 0.28 * m, 0.3 - 0.1 * m], 1); add(rig, B.head, 0.18 - 0.16 * m + 0.02 * Math.sin(t * 11) * (1 - m), 0, 0, 1); };
  POSE.garlicHold = (rig, p, t) => { const k = sm(t, 0, 0.5); H.reach(rig, 'L', 'w', [0.06, 1.1, 0.3 + 0.2 * k], 1); H.reach(rig, 'R', 'w', [-0.06, 1.1, 0.3 + 0.2 * k], k); add(rig, B.head, 0.08, 0, 0, 1); };
  POSE.noseShut = (rig, p, t) => { const d = sm(t, 0.2, 0.8) * (1 - sm(t, 1.15, 1.4)), b = sm(t, 1.15, 1.45); add(rig, B.chest, 0.3 * d - 0.16 * b, 0.25 * b, 0, 1); add(rig, B.head, 0.3 * d - 0.05 * b + 0.05 * b * Math.sin(t * 17), 0.5 * b, 0, 1); H.reach(rig, 'R', 'w', [-0.02, 1.5, 0.15], b); };
  if (M0.HOLD_IK_OFF) for (const k of ['garlicEat', 'garlicHold', 'noseShut']) M0.HOLD_IK_OFF.add(k); } }
function tasteFilm(done) { const p = P(), C0 = [-11.1, 46.75], Q0 = [-11.1, 48.3]; let n = null, sn = 0; const poseC = k => { if (n) { n.emote = null; n.act = k; } }, face = (q, f) => { q.face = f; if (q.homeFace !== undefined) q.homeFace = f; };
  film([
    { fn: () => { n = Game.npc('cook'); if (n) { n.walk = n.wander = null; n.talking = false; Game.npcTo('cook', C0[0], C0[1], 0, false); face(n, 0); n.act = 'garlicEat'; if (n.rig) n.rig.cut = 1; } Game.teleport(Q0[0], Q0[1], Math.PI); p.emote = null; p.cpose = null; DISH = n; }, cam: up(C0[0] - 1.3, C0[1] + 3.0, 1.62), cam2: up(C0[0] - 1.25, C0[1] + 2.8, 1.58), look: up(C0[0] + 0.02, C0[1] + 0.3, 1.12), fov: 0.98, dur: 3.5, min: 1.5, each: t => { if (n) face(n, 0); if (t > 0.9 && !sn) { sn = 1; sfx('rustle', { vol: 0.2, pitch: 1.4 }); } } },
    { cam: up(C0[0] + 0.75, C0[1] + 1.35, 1.5), cam2: up(C0[0] + 0.66, C0[1] + 1.2, 1.5), look: up(C0[0], C0[1], 1.42), fov: 0.6, dur: 2.6, min: 1.1 },
    { fn: () => { poseC('garlicHold'); sn = 0; p.cpose = { k: 'noseShut', t: 0, dur: 9, hold: true }; }, cam: up(C0[0] - 1.25, C0[1] - 0.75, 1.6), cam2: up(C0[0] - 1.22, C0[1] - 0.6, 1.58), look: up(Q0[0] - 0.02, Q0[1] - 0.35, 1.2), fov: 0.95, dur: 3.2, min: 1.5, each: t => { if (t > 1.2 && !sn) { sn = 1; sfx('cloth', { vol: 0.3, pitch: 1.3 }); } } },
    { fn: () => { poseC('garlicEat'); }, cam: up(C0[0] - 1.3, C0[1] + 3.0, 1.62), look: up(C0[0] + 0.02, C0[1] + 0.3, 1.12), fov: 0.98, dur: 2.3, min: 1, home: true }
  ], () => { DISH = null; p.cpose = null; p.emote = null; if (n) { n.act = null; } done(); }); }
function cookWait() { say([T('소금 친 생선 곁에 앉아 기다려요 · 자리를 뜨면 기다림이 멈춰요')], () => waitAt('cook', SALT, 3.6, 8, Math.min(18, hour() + 2), () => {
  E('cook').s = 3; Game.give('fish', 1, true); if (!Game.have('salt', 1)) Game.give('salt', 1, true); G.UI.quest(); say([L('cook', '됐어! 소금이 꼭 알맞게 뱄네. 이제 구워 봐. 생선 · 마늘 · 소금!')]); })); }
function cookServe() { if (!Game.have('garlicFish', 1)) { toast('마늘 소금 생선구이가 없어요 · 불가에서 구워 와요'); return; }
  mg('balance', { title: '잔치 상까지 이고 가기', hint: '뜨거운 생선 쟁반을 머리에 이고 회랑까지. 기울면 ◀ ▶ 로 바로잡아요.', dur: 11 }, () => { Game.take('garlicFish', 1); E('cook').s = 5; sfx('pickup', { vol: 0.5 }); G.UI.quest(); toast('잔치 상에 올렸어요 · 요리사에게 말해요'); }); }

// ------------------------------------------------------------------ 행동 단추
Game.CTX.push(function (s) { const p = P(); if (!s || p.ride || p.act || Game.cineOn || G.UI.busy() || (s.q && s.q.riding)) return null; const out = [];
  const at = (pt, r, label, key, use) => { if (!pt) return; const d = Math.hypot(pt[0] - p.x, pt[1] - p.z); if (d < r) out.push({ d: Math.min(d - 1, 0.4), x: pt[0], z: pt[1], y: 1, label, key, story: true, noMagnet: true, use, ...(G.Fit && G.Fit.near && G.Fit.near(d)) }); };
  if (on('d_winnow')) { const k = E('leah').s | 0; if (k === 0) at(WOOL, 3.6, '깨끗한 털 고르기', 'hqL0', leahWool); if (k === 1) at(MADDER, 4, '꼭두서니 뿌리 캐기', 'hqL1', leahMadder); if (k === 2 && !waiting('leah')) at(DYE, 3.6, '레아와 솥 곁에 앉기', 'hqL2', leahDye); if (k === 3) at(LINE, 3.4, '붉은 실 널기', 'hqL3', leahLine); }
  if (on('d_lentil')) { const k = E('lent').s | 0, j = Game.npc('jacob'); if (k === 0 && j && j.vis && Math.hypot(j.x - p.x, j.z - p.z) < 3) at([j.x, j.z], 3, '아버지와 고수 뜯으러 가기', 'hqJ0', lentGo); if (k === 1 && npcNear('jacob', 8)) out.push({ d: -0.6, x: CORI[0], z: CORI[1], y: 0.6, label: '고수 뜯기', key: 'hqJ1', story: true, noMagnet: true, anim: 'gather', dur: 0.7, hits: 3, fn: lentPick, _at: CORI }); if (k === 3 && !waiting('lent')) at(JSEAT, 3.6, '아버지 곁에 앉아 저녁 기다리기', 'hqJ3', lentSup); if (k === 4) at(HERBP, 3, '고수 씨 심기', 'hqJ4', lentSeed); }
  if (on('d_garden')) { const k = E('gard').s | 0; if (k === 0) at(CHAN, 3, '막힌 물길 치우기', 'hqG0', gardChan); if (k === 1) at(PALMW, 3.4, '물동이 이고 대추야자에 물 주기', 'hqG1', gardWater); if (k === 2 && !waiting('gard')) at(POOLW, 3.4, '정원사와 그늘에 앉기', 'hqG2', gardWait); if (k === 3) at(SAPL, 3.4, '어린 대추야자 심기', 'hqG3', gardPlant); }
  if (on('d_store')) { const k = E('ipi').s | 0; if (k === 0) at(SACKS, 2.6, '갉힌 자루 살피기', 'hqI0', ipiLook); if (k === 1) at(HOLE, 2.4, '쥐구멍 막기', 'hqI1', ipiHole); if (k === 2 && !waiting('ipi')) at(WATCH, 3, '밤까지 지켜보기', 'hqI2', ipiWatch); if (k === 3 && !E('ipi').cat) at(CATK, 3.4, '고양이에게 생선 주기', 'hqI3', ipiCat); }
  if (on('d_cook')) { const k = E('cook').s | 0; if (k === 0) at(QUERN, 2.6, '마늘 찧기', 'hqC0', cookGarlic); if (k === 1) at(SALT, 2.6, '생선 손질하기', 'hqC1', cookFish); if (k === 2 && !waiting('cook')) at(SALT, 3, '소금 배기를 기다리기', 'hqC2', cookWait); if (k === 4) at(HALLT, 3.4, '잔치 상에 올리기', 'hqC4', cookServe); }
  /* the gather-anim button stands where the coriander grows, not where Joseph is */
  for (const o of out) if (o._at) { const d = Math.hypot(o._at[0] - p.x, o._at[1] - p.z); if (d > 3.4) o.hide = true; }
  const vis = out.filter(o => !o.hide); return vis.length ? vis : null; });

// ------------------------------------------------------------------ 기다림 · 저절로 넘어가는 것
let tk = 0, catMesh = null, catT = 0, catW = 0;
const up0 = EP.update; EP.update = function (dt, s) { const r = up0 ? up0.apply(this, arguments) : undefined; if (Game.mode !== 'play' || !s || !s.q || !s.flags) return r; const d = typeof dt === 'number' && dt < 1 ? dt : 1 / 60, p = P();
  try {
    if (WT && !G.UI.busy() && !(G.Cine && G.Cine.on)) { const dd = Math.hypot(p.x - WT.at[0], p.z - WT.at[1]);
      if (dd < WT.r) { WT.left -= d; s.time = Math.min(29.6, s.time + d * WT.rate); if (WT.note && dd < WT.r * 0.6 && !p.cpose) { WT.note = 0; sitP(true); } if (WT.left <= 0) { const w = WT; WT = null; sitP(false); s.time = Game.clockTo(s, w.endH); w.done(); } }
      else if (!WT.note) { WT.note = 1; sitP(false); toast('자리를 뜨면 기다림이 멈춰요 · 돌아와 앉으면 이어져요'); } }
    if ((tk -= d) > 0) return r; tk = 0.3; const hq = s.flags.hq || {};
    /* ② soup made → the supper waits · Jacob keeps walking with him to the coriander after a reload */
    if (on('d_lentil')) { const f = E('lent'); if (f.s === 2 && Game.have('corianderLentil', 1)) { f.s = 3; G.UI.quest(); toast('수프가 다 됐어요 · 해 질 녘 아버지 곁으로'); }
      if (f.s === 1) { const j = Game.npc('jacob'); if (j && !j.follow && !j.talking) walkWith('jacob', true); } }
    /* ⑤ fish grilled → to the feast table */
    if (on('d_cook')) { const f = E('cook'); if (f.s === 3 && Game.have('garlicFish', 1)) { f.s = 4; G.UI.quest(); toast('잘 구웠어요 · 회랑의 잔치 상으로 이고 가요'); } }
    /* ④ the cat follows to the storeroom, then curls up on the sacks · after: it sleeps there */
    { const f = hq.ipi || {}; let c = Game.npc('hqCat'); if (on('d_store') && !catMesh) catMesh = Game.animalMesh('cat', 'plain'); /* (the fur is modelled in the background: ask for it in good time) */
      if (on('d_store') && f.cat && (f.s | 0) === 3) { if (!c) { c = Game.spawnNPC({ id: 'hqCat', name: '부엌 고양이', animal: 'cat', x: p.x + 1, z: p.z + 1, face: 0, noTalk: true, noTag: true, noBond: true, show: () => true }); Game.npcFollow('hqCat', true); }
        if (c && !(catMesh && catMesh.wait && (catT += 0.3) < 12) && (near => near && ((catW += 0.3) > 2.4 || Math.hypot(c.x - SACKS[0], c.z - SACKS[1]) < 4.6 || (near = 0)))(Math.hypot(p.x - SACKS[0], p.z - SACKS[1]) < 4.2 || (catW = 0, false)) && /* v61 고양이가 문턱에서 머뭇거려도, 요셉이 자루 곁에 잠깐 서 있으면 들어와요 */ !G.UI.busy() && !(G.Cine && G.Cine.on)) { Game.npcFollow('hqCat', false); E('ipi').s = 4; catFilm(() => { G.UI.quest(); toast('이피에게 말해요'); }); } }
      else if ((f.s | 0) >= 4) { /* (from now on it sleeps on the ledger) */ if (c) Game.removeNPC('hqCat'); const q = Game.npc('scribe'), here = Math.hypot(p.x - DESKC[0], p.z - DESKC[1]);
        if (on('d_store') && q && here < 40) { q.forceVis = true; q.schedHidden = false; if (!q.talking && Math.hypot(q.x - DESKC[0], q.z - DESKC[1]) > 2) Game.npcTo('scribe', DESKC[0] - 0.72, DESKC[1] + 0.05, Math.PI / 2, false); }
        if (here < 30 && !(G.Cine && G.Cine.on)) CAT = Object.assign(CAT || { phase: 0 }, { x: DESKC[0], z: DESKC[1] + 0.1, y: hAt(DESKC[0], DESKC[1]) + 0.53, f: 3.64, speed: 0, pose: here < 2.4 ? 'loaf' : 'curl', on: 1 }); else if (CAT && here > 30) CAT.on = 0; } }
  } catch (e) { console.error('houseq', e); }
  return r; };

// ------------------------------------------------------------------ 흔적
const MS = {}, MP = []; let mk = 0;
const mkM = (seed, fn) => { const g = new G.GB(seed); fn(g); return G.R.mesh(g); };
function meshes() {
  MS.yarn = mkM(951, g => { for (const s of [-1, 1]) g.cyl(0.04, 0.05, 1.7, 5, { at: [s * 1.1, 0.85, 0], c: 0x6a4a30 }); g.cyl(0.012, 0.012, 2.3, 4, { at: [0, 1.6, 0], rz: Math.PI / 2, c: 0x8a7a5a }); for (let i = 0; i < 5; i++) g.box(0.12, 0.55, 0.05, { at: [-0.8 + i * 0.4, 1.32, 0], c: [0xb02a28, 0xc0402c, 0x9a2420][i % 3], j: 0.05 }); });
  MS.herbs = mkM(952, g => { g.box(1.6, 0.06, 1.0, { at: [0, 0.03, 0], c: 0x6a5032 }); for (let i = 0; i < 14; i++) g.sph(0.09, 5, 4, { at: [-0.65 + (i % 7) * 0.22, 0.12, -0.25 + Math.floor(i / 7) * 0.5], s: [1, 1.4, 1], c: [0x5a9a3a, 0x6aaa48][i % 2], j: 0.1 }); });
  MS.palm = mkM(953, g => { g.cyl(0.07, 0.1, 0.9, 6, { at: [0, 0.45, 0], c: 0x8a6a48 }); for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; g.box(0.08, 0.02, 0.8, { at: [Math.cos(a) * 0.32, 0.95, Math.sin(a) * 0.32], ry: -a + Math.PI / 2, rx: 0.5, c: 0x5a8a3a }); } g.cyl(0.4, 0.45, 0.08, 10, { at: [0, 0.04, 0], c: 0x5a4028 }); });
  MS.mouse = mkM(954, g => { g.sph(0.032, 10, 7, { at: [0, 0.03, 0], s: [0.9, 0.9, 1.65], c: 0x7d6c5c, j: 0.05 }); g.sph(0.02, 8, 6, { at: [0, 0.036, 0.058], s: [0.9, 0.9, 1.4], c: 0x85735f }); for (const k of [-1, 1]) { g.sph(0.012, 7, 5, { at: [k * 0.014, 0.058, 0.046], s: [1, 1, 0.4], c: 0xc99a88, ol: 0 }); g.sph(0.0035, 5, 4, { at: [k * 0.012, 0.043, 0.072], c: 0x140f0c, ol: 0 }); } g.sph(0.004, 5, 4, { at: [0, 0.035, 0.087], c: 0xc07a72, ol: 0 }); for (let i = 0; i < 5; i++) g.cyl(0.003 - i * 0.0004, 0.0034 - i * 0.0004, 0.03, 4, { at: [Math.sin(i * 0.7) * 0.008, 0.012, -0.06 - i * 0.027], rx: Math.PI / 2, c: 0xb98d7c, ol: 0 }); });
  const cup = (g, c) => { g.lathe([[0.001, 0], [0.045, 0.004], [0.095, 0.045], [0.11, 0.075], [0.1, 0.075], [0.08, 0.045], [0.001, 0.02]], 16, { c: 0xa85c38, ds: true }); if (c) { g.cyl(0.092, 0.092, 0.006, 14, { at: [0, 0.058, 0], c }); for (let i = 0; i < 5; i++) g.sph(0.011, 5, 4, { at: [Math.sin(i * 2.3) * 0.05, 0.063, Math.cos(i * 2.3) * 0.05], s: [1, 0.4, 1], c: 0x5c9a3c, ol: 0 }); } };
  MS.soup = mkM(961, g => cup(g, 0xa8622c)); MS.empty = mkM(962, g => cup(g, 0));
  MS.thread = mkM(963, g => { for (const o of [[0.006, 0], [-0.006, 0.006]]) g.cyl(0.009, 0.009, 1, 5, { at: [o[0], o[1], 0.5], rx: Math.PI / 2, c: 0xb8302c, ol: 0 }); });
  MS.heap = mkM(964, g => { for (let i = 0; i < 26; i++) { const a = i * 2.4, q = i / 26; g.cyl(0.011, 0.011, 0.16, 5, { at: [Math.cos(a) * 0.13 * (0.5 + q * 0.6), 0.4 - q * 0.07, 0.01 + Math.sin(a) * 0.13 * (0.5 + q * 0.6)], rz: Math.PI / 2, ry: a + 1.3, c: i % 3 ? 0xb8302c : 0xcc4434, ol: 0 }); } for (const o of [[0.155, 0.24, 0.05], [-0.16, 0.2, 0.02], [0.07, 0.27, 0.165]]) g.cyl(0.011, 0.013, 0.26, 5, { at: o, c: 0xb8302c, ol: 0 }); });
  MS.tie = mkM(965, g => { const N = G.AB.sheep[11], b = G.AB.sheep[1], y = (N[3] - b[3]) * 0.5, z = (N[4] - b[4]) * 0.5; for (let i = 0; i < 26; i++) { const a = i / 26 * Math.PI * 2; g.sph(0.027, 6, 4, { at: [Math.cos(a) * 0.17, y + Math.sin(a) * 0.14, z - Math.sin(a) * 0.1], c: i % 3 ? 0xb8302c : 0xcc4434, ol: 0 }); } g.cyl(0.012, 0.012, 0.16, 5, { at: [0.03, y - 0.2, z + 0.16], rz: 0.3, c: 0xb8302c, ol: 0 }); });
  MS.dish = mkM(955, g => { g.lathe([[0.001, 0], [0.045, 0.004], [0.095, 0.045], [0.11, 0.075], [0.1, 0.075], [0.08, 0.045], [0.001, 0.02]], 16, { c: 0xa85c38, ds: true }); g.sph(0.07, 9, 5, { at: [0, 0.045, 0], s: [1, 0.3, 1], c: 0xe8e0c0, j: 0.06 }); });
  const shelf = g => { g.box(0.95, 0.05, 0.34, { at: [0, 0.5, 0], c: 0x8a6848 }); for (const x of [-0.4, 0.4]) g.box(0.06, 0.5, 0.28, { at: [x, 0.25, 0], c: 0x6e5036 }); }, jar = (g, x, c, n) => { g.lathe([[0.001, 0], [0.06, 0.004], [0.1, 0.09], [0.095, 0.17], [0.06, 0.21], [0.068, 0.235], [0.001, 0.23]], 16, { at: [x, 0.525, 0], c }); if (n) { g.cyl(0.064, 0.064, 0.016, 12, { at: [x, 0.738, 0], c: 0xb0382c }); for (let i = 0; i < n; i++) g.sph(0.017, 7, 5, { at: [x + 0.012, 0.715 - i * 0.042, 0.082 + i * 0.008], c: 0xb0382c }); g.cyl(0.005, 0.005, 0.05 + n * 0.04, 4, { at: [x + 0.012, 0.7 - n * 0.02, 0.085], c: 0xb0382c }); } };
  MS.jarsK = mkM(956, g => { shelf(g); jar(g, -0.3, 0xc8a070, 1); jar(g, 0, 0xb07048, 2); jar(g, 0.3, 0xd0b48a, 3); });
  MS.jarsT = mkM(957, g => { shelf(g); jar(g, -0.3, 0xc8a070, 0); jar(g, -0.04, 0xb07048, 0); g.lathe([[0.001, 0], [0.05, 0.004], [0.09, 0.03], [0.082, 0.03], [0.001, 0.012]], 14, { at: [0.27, 0.525, 0.02], c: 0xe8dcc0, ds: true }); g.cyl(0.008, 0.008, 0.18, 5, { at: [0.3, 0.56, 0.02], rz: 1.2, c: 0x8a6440 }); });
  MS.ok = 1; }
const TR = y => y < 1.4 ? 0.192 - 0.03 * y : 0.187; /* (the palm's own girth at that height) */
function markMesh() { const cut = (g, y, w, c, k) => { const R0 = TR(y); for (let i = 0; i < 9; i++) { const a = (i / 8 - 0.5) * w; g.box(R0 * w / 8 + 0.004, (0.007 + 0.006 * Math.sin(i / 8 * Math.PI)) * (k || 1), 0.05, { at: [0.012 + Math.sin(a) * (R0 - 0.016), y + 0.009 * Math.sin(y * 40) * (i / 8 - 0.5), Math.cos(a) * (R0 - 0.016)], ry: a, c, ol: 0 }); } };
  MS.marks = mkM(958, g => { [0.98, 1.06, 1.12, 1.16, 1.25, 1.31].forEach((y, i) => cut(g, y, 1.3 - (i % 3) * 0.22, i ? 0x4a3424 : 0x33241a)); });
  MS.markJ = mkM(959, g => cut(g, 1.6, 1.25, 0xe8cf9c, 1.4)); }
const JARS = [-12.72, 48.3], JARF = Math.PI / 2;
const mouseDraw = list => { if (!MICE) return; for (const q of MICE) { if (q.hide) continue; const m = MP[mk] || (MP[mk] = G.m4()); mk++; const b = q.go ? Math.abs(Math.sin(q.t * 22)) * 0.012 : 0, u = q.up ? -0.95 - (Math.sin(q.t * 16) > 0.2 ? 0.05 : 0) : 0.12 * Math.max(0, Math.sin(q.t * 9)); G.m4trs(m, q.x, hAt(q.x, q.z) + b + (q.up ? 0.045 : 0), q.z, q.f, q.go ? 0 : u, 0, 1.5, 1.5, 1.5); list.push({ mesh: MS.mouse, m, outline: true }); } };
/* 창고 고양이 (장부 위) */
{ const sk0 = EP.skinned; EP.skinned = function (list, s, g, t) { if (sk0) sk0.apply(this, arguments); const c = CAT; if (!c || !c.on || Game.mode !== 'play' || !s || Math.hypot(Game.CAM.x - c.x, Game.CAM.z - c.z) > 30) return; try { const tt = typeof t === 'number' ? t : performance.now() / 1000;
    if (!c.rig) { c.rig = new G.Rig(G.AB.cat); c.mesh = Game.animalMesh('cat', 'plain'); c.M = G.m4(); c.seed = 3.1; c.ast = { graze: false, legH: 0.18, seed: 3.1, headYaw: 0 }; }
    c.ast.speed = c.speed; c.ast.phase = c.phase; if (c.pose && G.Beast && G.Beast.catPose) G.Beast.catPose(c, c.pose, tt); else G.animAnimal(c.rig, c.ast, tt); /* (one or the other: both eased toward their own shape and the cat never lay down) */
    c.rig.update(G.m4trs(c.M, c.x, c.y, c.z, c.f, 0, 0, 1, 1, 1)); const k = c.sk || (c.sk = { mesh: c.mesh, bones: c.rig.bones, outline: true, bs: [0, 0, 0, 0.6] }); k.bs[0] = c.x; k.bs[1] = c.y + 0.2; k.bs[2] = c.z; list.push(k); } catch (e) { console.error('houseq cat', e); } }; }
/* 붉은 실을 두른 어린 양: 영화 뒤에는 줄 곁에서 풀을 뜯어요 */
{ const sk0 = EP.skinned; EP.skinned = function (list, s, g0, t) { if (sk0) sk0.apply(this, arguments); if (Game.mode !== 'play' || !s || !s.flags || !s.flags.hq) return; try { const film = G.Cine && G.Cine.on; if (!film) { const f = s.flags.hq.leah; if (!f || (f.s | 0) < 4 || Math.hypot(P().x - LINE[0], P().z - LINE[1]) > 45) { if (LAMB) LAMB.on = 0; return; } const q = lineAt(1.5, -0.75); LAMB = Object.assign(LAMB || { phase: 0 }, { x: q[0], z: q[1], f: 2.6, speed: 0, graze: true, on: 1 }); } const c = LAMB; if (!c || !c.on) return;
    if (!c.rig) { c.rig = new G.Rig(G.AB.sheep); c.mesh = Game.animalMesh('sheep', 'plain'); c.M = G.m4(); c.ast = { graze: false, legH: 0.3, seed: 2.3, headYaw: 0 }; } const tt = typeof t === 'number' ? t : performance.now() / 1000; c.ast.speed = c.speed; c.ast.phase = c.phase; c.ast.graze = c.graze; G.animAnimal(c.rig, c.ast, tt); c.rig.update(G.m4trs(c.M, c.x, hAt(c.x, c.z), c.z, c.f, 0, 0, 0.62, 0.62, 0.62));
    const k = c.sk || (c.sk = { mesh: c.mesh, bones: c.rig.bones, outline: true, bs: [0, 0, 0, 0.8] }); k.bs[0] = c.x; k.bs[1] = hAt(c.x, c.z) + 0.3; k.bs[2] = c.z; list.push(k); } catch (e) { console.error('houseq lamb', e); } }; }
/* 이피가 장부 끝을 잡고 살살 당겨 봐요 */
{ const M0 = G.Motion, H = G.Human; if (M0 && M0._ && H && H.reach) { const { B, P: POSE, add } = M0._; POSE.pullRoll = (rig, p, t) => { POSE.squat(rig, p, t); const q = Math.max(0, Math.sin(t * 2.6)) * 0.07; add(rig, B.chest, -q * 1.6, 0, 0, 1); add(rig, B.head, 0.12, 0, 0.1 * Math.sin(t * 1.3), 1); H.reach(rig, 'L', 'w', [0.1, 0.56, 0.44 - q], 1); H.reach(rig, 'R', 'w', [-0.1, 0.56, 0.44 - q], 1); }; if (M0.HOLD_IK_OFF) M0.HOLD_IK_OFF.add('pullRoll'); } }
const put = (list, mesh, q, ry) => { const m = MP[mk] || (MP[mk] = G.m4()); mk++; G.m4trs(m, q[0], hAt(q[0], q[1]), q[1], ry || 0, 0, 0, 1, 1, 1); list.push({ mesh, m, outline: true }); };
const dy0 = EP.dyn; EP.dyn = function (list, s) { if (dy0) dy0.apply(this, arguments); if (!s || Game.mode !== 'play' || !s.flags || !s.flags.hq) return; try { if (!MS.ok) meshes(); mk = 0; const hq = s.flags.hq, p = P(), within = (q, r) => Math.hypot(q[0] - p.x, q[1] - p.z) < (r || 70), g = k => (hq[k] && hq[k].s) | 0;
    mouseDraw(list);
    if (g('leah') >= 4 && within(LINE)) put(list, MS.yarn, LINE, 0.3);
    if (g('lent') >= 5 && within(HERBP)) put(list, MS.herbs, HERBP, 0.25);
    if (YARN && LAMB && LAMB.rig) { const w = LAMB.rig.world[16] || LAMB.rig.world[11], f = LAMB.f, e = [w[12] + Math.sin(f) * 0.07, w[13] - 0.02, w[14] + Math.cos(f) * 0.07]; let a; if (YARN.a === 'hand') { const h = p.rig.world[G.HBI.handL]; a = [h[12], h[13] - 0.05, h[14]]; } else { const q = lineAt(0.8, 0); a = [q[0], hAt(q[0], q[1]) + 1.2, q[1]]; }
      const sag = YARN.a === 'hand' ? 0.02 : 0.1, N = 4; let b0 = a; for (let i = 1; i <= N; i++) { const t = i / N, b = [ln(a[0], e[0], t), ln(a[1], e[1], t) - Math.sin(t * Math.PI) * sag, ln(a[2], e[2], t)], dx = b[0] - b0[0], dy = b[1] - b0[1], dz = b[2] - b0[2], l = Math.hypot(dx, dy, dz) || 1, m = MP[mk] || (MP[mk] = G.m4()); mk++; G.m4trs(m, b0[0], b0[1], b0[2], Math.atan2(dx, dz), -Math.asin(dy / l), 0, 1, 1, l); list.push({ mesh: MS.thread, m, outline: false }); b0 = b; } }
    if (HEAP) { const h = p.rig.world[G.HBI.head]; if (h) { const m = MP[mk] || (MP[mk] = G.m4()); mk++; m.set(h); list.push({ mesh: MS.heap, m, outline: true }); } }
    if (LAMB && LAMB.rig && (LAMB.tie || g('leah') >= 4 && !(G.Cine && G.Cine.on))) { const h = LAMB.rig.world[1]; if (h) { const m = MP[mk] || (MP[mk] = G.m4()); mk++; m.set(h); list.push({ mesh: MS.tie, m, outline: true }); } }
    for (const b of BOWLS || []) { const q = b === 'hero' ? p : Game.npc(b), w = q && q.rig && q.rig.world; if (!w) continue; const a = w[G.HBI.handL], c = w[G.HBI.handR], m = MP[mk] || (MP[mk] = G.m4()); mk++; G.m4trs(m, (a[12] + c[12]) / 2 + Math.sin(q.face) * 0.04, (a[13] + c[13]) / 2 - 0.05, (a[14] + c[14]) / 2 + Math.cos(q.face) * 0.04, q.face, 0, 0, 1.15, 1.15, 1.15); list.push({ mesh: MS.soup, m, outline: true }); }
    if (g('lent') >= 4 && within(JSEAT, 40) && !(G.Cine && G.Cine.on)) { put(list, MS.empty, [JSEAT[0] - 1.45, JSEAT[1] - 0.35], 0); put(list, MS.empty, [JSEAT[0] - 1.4, JSEAT[1] + 0.05], 1); }
    if (DISH && DISH.rig && DISH.rig.world && G.HBI) { const q = DISH.rig.world[G.HBI.handL]; if (q) { const m = MP[mk] || (MP[mk] = G.m4()); mk++; G.m4trs(m, q[12] + Math.sin(DISH.face) * 0.07, q[13] - 0.02, q[14] + Math.cos(DISH.face) * 0.07, 0, 0, 0, 1, 1, 1); list.push({ mesh: MS.dish, m, outline: true }); } }
    { const c = ((s.flags.dep || {}).d_cook || {}).nose; if (c && within(JARS, 30)) put(list, c === 'knot' ? MS.jarsK : MS.jarsT, JARS, JARF); }
    if ((on('d_garden') || g('gard') >= 3) && within(TRUNK, 40)) { if (!MS.marks) markMesh(); put(list, MS.marks, TRUNK, 0); if (CUT || ((s.flags.dep || {}).d_garden || {}).mark) put(list, MS.markJ, TRUNK, 0); }
    if (g('gard') >= 4 && within(SAPL)) put(list, MS.palm, SAPL, 0.6);
  } catch (e) { console.error('houseq dyn', e); } };
if (G.Depth) { const Dp = G.Depth;
  Dp.tale('d_winnow', () => '털을 고르고 꼭두서니 뿌리를 캐어 실을 붉게 물들였어요. 다 널었다 싶을 때 어린 양이 실 끝을 물고 갔지요. 줄 곁에는 지금도 붉은 실을 목에 두른 양이 풀을 뜯어요.');
  Dp.tale('d_lentil', () => '아버지와 천천히 걸어 고수를 뜯고, 해 질 녘에 나란히 앉아 수프를 먹었어요. 아버지는 그릇을 받고 한참 냄새만 맡으셨어요. 장막 곁에 고수 씨를 심어 두었지요.');
  Dp.after('d_store', { who: 'scribe', days: 1, until: 'c2_flee', hail: '요셉! 셈이 또 안 맞네!', when: s => s.step !== 'c2_flee',
    lines: ['고양이가 밤새 잡은 쥐를 아침마다 내 자리에 늘어놓네. 나란히. 내가 세기 좋게.', '그제는 셋, 어제는 넷이라고 적었지. 그런데 오늘 보니 하나가 눈을 뜨고 달아나더군.', { n: '요셉', t: '(뭐라고 할까?)' }],
    ask: { k: 'count', opts: [{ t: '그럼 셋이라고 고쳐 적으시지요', v: 'three', r: ['이미 적은 걸 고치라고? …「넷. 하나는 나갔음.」 이러면 되겠구먼.'] }, { t: '장부는 이제 꺼내셨어요?', v: 'book', r: ['아직 그 밑에 있네. 새 장부를 샀지. 첫 줄에 「헌 장부 하나, 고양이가 쓰는 중」이라고 적었네.'] }] },
    tale: '이피는 새 장부를 샀고, 헌 장부는 고양이가 쓰고 있어요.' });
  Dp.tale('d_store', () => '창고의 곡식이 밤마다 조금씩 줄었어요. 지켜보니 쥐가 줄을 지어 다녔어요. 부엌 뒤 고양이를 데려오자 쥐는 사라졌는데, 고양이가 이피의 장부 위에 누워 버렸어요.');   Dp.after('d_garden', { who: 'gardener', days: 2, until: 'c2_flee', hail: '젊은이, 이리 와 보게!', when: s => s.step !== 'c2_flee' && !!((s.flags.dep || {}).d_garden || {}).mark,
    lines: ['오늘 아침에 어린 대추야자 키를 재 봤네. 손톱만큼 컸더군.', '그래서 큰 나무에 그 아이 금도 하나 그어 줬지. 맨 밑에. 내 금보다 한참 밑에.', { n: '요셉', t: '(뭐라고 할까?)' }],
    ask: { k: 'low', opts: [{ t: '이제 제일 작은 아이는 어르신이 아니네요', v: 'young', r: ['허허! 마흔 해 만에 형이 됐구먼.'] }, { t: '금방 따라잡겠는데요', v: 'fast', r: ['그러라고 물을 주는 걸세.'] }] },
    tale: '정원사는 어린 대추야자의 키도 큰 나무에 금으로 그어 주었어요.' });
  Dp.tale('d_garden', () => '막힌 물길을 트고 대추야자에 물을 준 날, 정원사가 요셉을 큰 나무에 세워 키를 쟀어요. 나무에는 이 집에 팔려 온 아이들의 금이 있었고, 맨 아래 금은 정원사 것이었어요. 그 위에 요셉의 금이 생겼지요.');
  Dp.after('d_cook', { who: 'cook', days: 1, until: 'c2_flee', hail: '요셉! 돌아왔어! 코가 돌아왔다고!', when: s => s.step !== 'c2_flee' && !!((s.flags.dep || {}).d_cook || {}).nose,
    lines: ['아침에 화덕 앞을 지나는데 마늘 냄새가 확 나는 거야. 그 자리에서 울었네. …마늘이 매워서 그런 거야.', '그래서 그동안 내가 만든 걸 하나씩 다 먹어 봤지. 자네, 그걸 먹고도 아무 말 안 했어?', { n: '요셉', t: '(뭐라고 할까?)' }],
    ask: { k: 'salt', opts: [{ t: '…조금 짰어요', v: 'bit', r: ['조금? 낙타도 뱉겠던데!'] }, { t: '다들 남기지 않고 드셨잖아요', v: 'all', r: ['그러게. 이 집에는 착한 사람이 왜 이리 많아. 오늘은 제대로 먹여야지.'] }] },
    gift: { bread: 2 }, tale: '얼마 뒤 요리사의 코가 돌아왔어요. 그는 그동안 만든 것을 다 먹어 보고 한참 말이 없었대요.' });
  Dp.tale('d_cook', r => '무섭기로 소문난 요리사가 요셉의 손맛을 시험했어요. 알고 보니 감기로 맛을 잃어 요셉의 혀를 빌리려던 것이었지요. ' + (r.nose === 'knot' ? '부엌 단지에는 매듭 묶은 끈이 달렸어요. 소금은 하나, 꿀은 둘, 밀가루는 셋.' : r.nose ? '그 뒤로 부엌에는 요셉의 맛보기 접시가 놓였어요.' : ''));
}
G.HouseQ = { E, films: { miceFilm, catFilm, tasteFilm, markFilm, lineFilm, supFilm }, WT: () => WT };
})(window.G);
