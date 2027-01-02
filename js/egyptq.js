/* 약속의 길 — v18.84 곁이야기 「마. 총리 시절 애굽」 깊게 (egyptq.js · goshenq.js 다음)   설계표_곁이야기_v18_80.md
   부탁 하나 = 서로 다른 일 3~5가지 · 함께 하는 사람 · 기다림(진짜 시간) · 흔적. 한 부탁 안에서 같은 놀이를 두 번 쓰지 않아요.
   ① 왕의 사냥꾼과 첫 사냥(e_hunt): 흔적 읽기(고르기) → 올무 매듭(리듬) → 갈대 뒤에서 밤까지 기다리기 → 젖먹이 딸린 어미 가젤을 풀어 줄지 잡을지(선택) → 농부와 울타리(밀기)
   ② 우니의 가마(d_brick 자리): 땔감 쌓기(균형) → 불 지피기(밀기) → 밤새 불 지키며 아들 이야기(기다림) → 그릇 꺼내기(세기)와 삐뚤어진 첫 그릇(선택) → 머리에 이고 장터 좌판에 펼치기
   v58m 사람의 사연 · 선택 · 뒷이야기는 js/depth.js 의 틀(G.Depth)을 써요.
   ③ 티티의 그림 공책(x_photo): 그림 다섯 → 둘(피라미드 · 거위) → 티티를 수레에 태워(또는 함께 걸어) 강가로 → 바람에 종이 잡아 주기(균형) → 곁에서 기다림 → 그림판 세우기
   ④ 곡식 수레(dl_grain · 옛 dl_west · dl_south · dl_pyr 셋을 하나로): 서쪽 나루 판자 고치기(밀기) → 서쪽 마을 → 피라미드 마을 빵 나누기(세기) → 남쪽 마을 줄 세우기(고르기)
   ⑤ 헤티의 낚시(l_fish): 미끼 캐기(세기) → 새벽까지 강가에서 기다리기 → 낚기(낚시) → 손질(리듬)
   ⑥ 이네트의 땔감(l_axe): 손도끼 → 벨 나무 고르기(고르기) → 한 그루 베기 → 장작 쪼개기(리듬) → 볕에 말리기(반나절)
   ⑦ 사부의 돌 깨기(l_hammer): 돌망치 → 돌결 읽기(고르기) → 정과 망치(겨루기) → 머리에 이어 나르기
   ⑧ 장터의 히브리 소년(dq_boy) + 물 떠다 주기 · 엘리압과 함께 걷다 나루 그늘에서 고향 이야기
   ⑨ 온 신전의 물음(dq_on) + 해 질 때까지 앞뜰에서 기다리기 · 등잔에 불 붙여 밤길로
   ⑩ 모자란 곡식 자루(dq_sack) + 밤에 곳간 뒤에 숨어 지켜보기 · 들키지 않게 뒤따라가기
   ⑪ 케티의 작은 바퀴(ketiQ) + 세넵카와 바퀴통 나무 고르기 · 작은 바퀴 함께 깎기
   ⑫ 총리의 유람 마차(coachQ) + 구리 테 두르기 · 케티를 태우고 남쪽 마을 아버지께 시험 주행
   저장: S.flags.eq = { hunt, kiln, titi, grain, fish, axe, ham, boy, on, sack, keti, coach } (각각 { s, … }) */
'use strict';
(function (G) {
const Game = G.Game, EP = G.EP && G.EP.joseph; if (!Game || !EP || !EP.quests || !G.Life) return;
const QS = EP.quests, S = () => Game.S(), P = () => Game.P, C = G.Combat;
const E = k => { const s = S(), f = s.flags.eq || (s.flags.eq = {}); return f[k] || (f[k] = { s: 0 }); };
const on = id => { const s = S(); return !!(s && s.side && s.side.act && s.side.act[id]); };
const say = (l, cb) => G.UI.say(l, cb), narr = (c, cb) => G.UI.narr(c, cb), pop = (a, b, c) => (G.UI.pop || G.UI.toast)(a, b, c), toast = m => G.UI.toast(m);
const sfx = (n, o) => G.Audio && G.Audio.sfx(n, o);
const nm = id => { const n = Game.npc(id) || (EP.npcs || []).find(d => d.id === id); return n ? n.name : id; }; /* (also before anybody stands in the world) */
const L = (id, t, e) => ({ get n() { return nm(id); }, t, e }) /* the name is looked up when the line is shown: lists written at load time are older than the people in them */, J = (t, e) => ({ n: '요셉', t, e }), T = t => ({ n: '', t });
const hAt = (x, z) => Game.W().heightAt(x, z), hour = () => S().time % 24, absT = () => (S().day | 0) * 24 + S().time; /* (time runs 6 → 30 within a day: count across days) */
const mg = (kind, o, then) => G.UI.minigame(kind, o, ok => { if (!ok) { toast('한 번 더 해 봐요'); return; } then(); });
const ask = (q, right, wrong, then, again) => say([{ n: '', t: q, choices: [right].concat(wrong).sort(() => Math.random() - 0.5).map(c => ({ t: c[0], then: () => setTimeout(() => { if (c === right) then(); else say([T(c[1])], () => again && again()); }, 30) })) }], null);
const near = (p, r) => !!p && Math.hypot(P().x - p[0], P().z - p[1]) < r;
const spawn = (id, o) => { if (!Game.npc(id)) Game.spawnNPC(Object.assign({ id, noTalk: true, noTag: true, noBond: true }, o)); return Game.npc(id); };
const kill = id => { if (Game.npc(id)) { Game.npcFollow(id, false); Game.removeNPC(id); } };
function walkWith(id, on0) { const n = Game.npc(id); if (!n) return; if (on0) { n.walk = null; n.sit = false; n.act = null; n._wd = n._wd || n.wander; n.wander = null; Game.npcFollow(id, true); } else Game.npcFollow(id, false); }
function standAt(id, q, face) { const n = Game.npc(id); if (!n) return; Game.npcFollow(id, false); n.walk = null; Game.npcTo(id, q[0], q[1], face || 0, false); n.wander = null; }
function sendHome(id) { const n = Game.npc(id); if (!n) return; Game.npcFollow(id, false); const hx = n.d.x, hz = n.d.z; Game.npcWalk(id, hx, hz, () => { if (n._wd) n.wander = n._wd; if (n.d.act) n.act = n.d.act; }, 1.6); }
const stageObj = (key, list) => list.map(([t, k]) => ({ t, ok: () => (E(key).s | 0) >= k }));
const sitP = on0 => { P().cpose = on0 ? { k: 'sitg', t: 0, dur: 90, hold: true } : null; };
let LOAD = null; const setLoad = k => { LOAD = k; const p = P(); if (k) p.carry = 'head'; else if (p.carry === 'head') p.carry = null; };
/* 인 짐을 그 자리에 내려놓기 · 땅의 것을 머리에 이기 (js/fit.js 가 두 손과 짐을 함께 움직여요) */
const LOADM = { pots: () => MS.pots, nest: () => MS.nest, slab: () => MS.slab, slabL: () => MS.slabL }, LOADS = { pots: 0.7, nest: 0.95 };
const haul = (kind, up, o, done) => { const F = G.Fit, p = P(), a = o.ahead || 0.56; if (!F || !F.haul || F.off || !kind || !MS.ok) { done(); return; } const q = o.at || [p.x + Math.sin(p.face) * a, p.z + Math.cos(p.face) * a]; F.haul(Object.assign({ mesh: LOADM[kind], scale: LOADS[kind] || 0.8, up, x: q[0], z: q[1], done }, o)); };
const Dp = G.Depth, chose = (q, k) => Dp ? Dp.got(q, k) : undefined; /* v58m js/depth.js: what he decided along the way */
/* a real wait (time runs only while he stays near) */
let WT = null;
function waitAt(at, r, secs, hours, done, endH, o) { o = o || {}; WT = { at, r, left: secs, all: secs, rate: hours / secs, done, endH, note: 0, mid: o.mid, who: o.who }; if (Dp && Dp.settle) Dp.settle(o.who, o.see || at, { act: o.act }); sitP(true); G.UI.quest(); }
/* o: { mid(): what is said when half of the wait is over, who: the one who sits down beside him, see: what both look at } */
const waiting = k => !!(WT && WT.key === k);
const bub = (id, t) => { if (G.Life.bubble && Game.npc(id)) G.Life.bubble(id, t, 2.8); };
const fin = id => { const n = Game.npc(id); if (n) n.talking = false; };
const past = (o, k) => (o.indexOf(S().step) >= o.indexOf(k));

// ------------------------------------------------------------------ ① 왕의 사냥꾼과 첫 사냥
/* 분위기 · 교훈: 무엇을 고르든 그 뒤가 들에 남아 눈에 보여요(해 질 녘의 어미와 새끼 · 사냥꾼을 따라다니는 어린 가젤). 설교는 없고, 결론은 세넵과 페피가 제 말로 내려요. */
/* v58m 밭을 헤집던 것은 젖먹이가 딸린 어미였어요. 잡아도, 풀어 주어도 저마다 까닭이 있고, 끝과 뒷이야기가 달라져요. */
const FIELD = [48, -40], SNARE = [53, -35], BLIND = [44, -33], FENCE = [45, -45];
const freed = () => chose('e_hunt', 'doe') === 'free';
{ const q0 = QS.e_hunt || {};
  QS.e_hunt = Object.assign({}, q0, { title: '왕의 사냥꾼과 첫 사냥', desc: '밤마다 밀밭을 헤집는 것이 무엇인지, 사냥꾼 세넵과 함께 밤을 지새워 알아봐요.',
    offer: ['총리님, 동쪽 들의 밀밭을 밤마다 무언가 헤집어 놓습니다. 농부 페피가 울상이에요.', '저와 같이 가 보시겠습니까? 흔적을 읽고, 올무를 놓고, 밤을 기다리는 겁니다. 이 물매도 드리지요. 목자 출신이시라니 금방 손에 익으실 겁니다.'],
    start(s) { if (q0.start) q0.start(s); const f = E('hunt'); f.s = 0; if (Dp) { const r = Dp.rec('e_hunt'); delete r.doe; } walkWith('hunterE', true); },
    obj: stageObj('hunt', [['동쪽 밭에서 짐승 흔적 읽기 (세넵과 함께)', 1], ['울타리 틈에 올무 놓기', 2], ['갈대 뒤에 숨어 밤까지 기다리기', 3], [() => freed() ? '어미 가젤의 올무 풀어 주기' : '올무에 걸린 짐승 앞에 서기', 4], ['농부 페피와 무너진 울타리 고치기', 5]]),
    loc: () => { const k = E('hunt').s | 0; return [{ x: FIELD[0], z: FIELD[1] }, { x: SNARE[0], z: SNARE[1] }, { x: BLIND[0], z: BLIND[1] }, { x: SNARE[0], z: SNARE[1] }, { x: FENCE[0], z: FENCE[1] }][k] || 'npc:hunterE'; },
    prog: () => ['동쪽 밭으로 가시지요. 발자국부터 봐야 합니다.', '들어온 길목이 저 울타리 틈입니다. 거기 올무를 놓지요.', '해가 지면 옵니다. 갈대 뒤에 몸을 낮추고 기다리시지요.', freed() ? '제가 눈을 가리고 있겠습니다. 발목의 매듭을 풀어 주십시오.' : '지금입니다. 물매로, 한 번에. 오래 아프지 않게요.', '페피네 울타리도 손봐 주시지요. 다른 짐승이 또 들지 않게요.', '다 되었습니다, 총리님.'][Math.min(5, E('hunt').s | 0)],
    done: () => freed()
      ? [L('hunterE', '사냥꾼 노릇 서른 해에, 다 잡은 걸 놓아준 밤은 처음입니다.'), L('hunterE', '빈손인데 이상하게 발걸음이 가볍네요. 총리님도 그러십니까?', 'happy'), L('hunterE', '물매와 활 만드는 법은 약속대로 알려 드리겠습니다.'), T('물매와 활은 메뉴의 「만들기」에서 만들어요.')]
      : [L('hunterE', '한 번에 맞히셨습니다. 사냥꾼이 짐승한테 할 수 있는 마지막 예의가 그겁니다.'), T('세넵의 품에서 어린 가젤이 요셉의 옷자락을 킁킁거렸어요.'), L('hunterE', '이 녀석은 제가 키우겠습니다. 물매와 활 만드는 법도 약속대로 알려 드리지요.'), T('물매와 활은 메뉴의 「만들기」에서 만들어요.')],
    rewardOf: () => ({ silver: 12, items: freed() ? { barley: 4, sinew: 2, smooth: 3 } : { meat: 2, sinew: 2, smooth: 3 }, xp: 24 }),
    finish() { sendHome('hunterE'); kill('ehFarmer'); kill('ehFawn'); } }); }
function huntTracks() { say([L('hunterE', '보세요. 이삭이 이렇게 뜯겨 나갔습니다. 그리고 여기, 발자국이요.'), T('부드러운 흙에 작고 뾰족하게 둘로 갈라진 굽 자국이 찍혀 있어요. 뛴 자국은 길고 가벼워요.')],
  () => { const go = () => ask('무슨 짐승의 발자국일까?', ['가젤 · 작고 뾰족하게 갈라진 굽', ''], [['나귀 · 둥글고 통으로 된 굽', '세넵: 나귀라면 굽이 둥글고 통으로 찍힙니다. 다시 보시지요.'], ['하이에나 · 발톱이 박힌 넓은 발', '세넵: 하이에나라면 발톱 자국이 보이지요. 이건 굽입니다.']],
      () => say([L('hunterE', '그렇습니다, 가젤입니다. 밤에 저 울타리 틈으로 들어오지요.', 'happy'), T('그 곁에 손톱만 한 자국 하나가 바짝 붙어 찍혀 있었어요. 세넵은 그것을 한참 들여다보다가 말없이 일어섰어요.')], () => { E('hunt').s = 1; G.UI.quest(); }), () => go()); go(); }); }
function huntSnare() { mg('rhythm', { title: '올무 매듭 짓기', hint: '박자에 맞춰 힘줄 끈을 감고 매듭을 지어요. 세넵이 고리를 잡아 줘요.', need: 6, beats: 10, btn: '감기' }, () => { E('hunt').s = 2; sfx('rustle'); G.UI.quest(); say([L('hunterE', '좋습니다. 살을 파고들지 않게 매듭을 한 번 더 지어 두었습니다. 버릇이에요.'), L('hunterE', '이제 해가 지기를 기다려야지요. 저 갈대 뒤로 가시지요.')]); }); }
/* the two in the snare: the doe, and the little one that will not leave her (both are wild animals of the world: after a reload they come back here) */
function huntPair() { const f = E('hunt'), wild = C && C.wild ? C.wild() : []; if (!(C && C.spawn)) return null;
  let a = wild.find(w => w.id === f.wid); if (!a) { a = C.spawn('gazelle', SNARE[0] + 0.4, SNARE[1] + 0.3); a.home = [SNARE[0], SNARE[1]]; f.wid = a.id; f.k0 = (S().hero.kills.gazelle | 0); }
  if (!wild.find(w => w.id === f.kid)) { const b = C.spawn('gazelle', SNARE[0] + 2.9, SNARE[1] + 1.7, { scale: 0.55, name: '새끼 가젤' }); b.home = [SNARE[0] + 2.9, SNARE[1] + 1.7]; b.face = Math.atan2(a.x - b.x, a.z - b.z); f.kid = b.id; C.stun && C.stun(b, 90); }
  C.stun && C.stun(a, 90); return a; }
function huntWait() { const f = E('hunt'); WT = null; waitAt(BLIND, 4.5, 14, 6, () => { huntPair(); sfx('rustle', { vol: 0.8 }); G.UI.quest(); huntDoe(); }, 21.5,
    { who: 'hunterE', see: SNARE, act: 'squat', mid: () => say([L('hunterE', '(속삭이며) 총리님은 양을 치셨다면서요. 양 치는 사람하고 짐승 잡는 사람은 밤을 새우는 까닭이 다르겠지요?'), { n: '요셉', t: '(뭐라고 할까?)', choices: [
      { t: '저는 하나도 잃지 않으려고 새웠어요', then: () => setTimeout(() => say([L('hunterE', '하나도요. …저는 하나를 얻으려고 새웁니다. 밤은 똑같이 긴데 말이지요.')]), 40) },
      { t: '기다리는 건 똑같던데요', then: () => setTimeout(() => say([L('hunterE', '(소리 없이 웃으며) 하기야, 모기한테 뜯기는 것도 똑같겠습니다.')]), 40) }] }]) });
  WT.key = 'hunt'; toast('갈대 뒤에 몸을 낮추고 기다려요 · 세넵이 곁에 있어요'); }
/* v58p 교훈 · 올무에 걸린 것을 먼저 눈으로 봐요: 갈대 뒤의 두 사람, 올무의 어미, 풀 속의 새끼. 말 없는 짧은 영화 뒤에 고르게 돼요. */
function doeFilm(done) { const f = E('hunt'), p = P(), wild = () => (C && C.wild ? C.wild() : []), A = () => wild().find(w => w.id === f.wid), B = () => wild().find(w => w.id === f.kid);
  if (!(G.Cine && G.Cine.play) || !A()) { done && done(); return; }
  const a = A(), k = B() || a, y = (x, z, up) => [x, hAt(x, z) + up, z], dx = p.x - a.x, dz = p.z - a.z, L = Math.hypot(dx, dz) || 1, ux = dx / L, uz = dz / L, kl = Math.hypot(a.x - k.x, a.z - k.z) || 1, wx = k === a ? ux : (a.x - k.x) / kl, wz = k === a ? uz : (a.z - k.z) / kl; /* (u: from the doe toward the two men · w: from the young one toward its mother) */
  if (k !== a && k.st === 'stun') k.face = Math.atan2(wx, wz);
  sideFilm([
    { cam: y(p.x + ux * 2.6 - uz * 0.5, p.z + uz * 2.6 + ux * 0.5, 1.45), cam2: y(p.x + ux * 2.3 - uz * 0.5, p.z + uz * 2.3 + ux * 0.5, 1.4), look: y(a.x, a.z, 0.5), fov: 0.62, dur: 3.0, min: 1.2, keepFrame: true },
    { cam: y(a.x + ux * 3.4 - uz * 0.6, a.z + uz * 3.4 + ux * 0.6, 0.85), cam2: y(a.x + ux * 3.0 - uz * 0.5, a.z + uz * 3.0 + ux * 0.5, 0.85), look: () => { const q = A() || a; return y(q.x, q.z, 0.62); }, fov: 0.62, dur: 3.0, min: 1.2, cut: true, keepFrame: true, sfx: ['rustle', { vol: 0.4 }] },
    /* the small one, seen from a man's height so that it is small, looking toward its mother (the camera stands beside her, off the line between them) */
    { cam: y(k.x + wx * 2.5 + wz * 1.2, k.z + wz * 2.5 - wx * 1.2, 1.25), cam2: y(k.x + wx * 2.2 + wz * 1.05, k.z + wz * 2.2 - wx * 1.05, 1.2), look: () => { const q = B() || k; return y(q.x, q.z, 0.3); }, fov: 0.6, dur: 3.4, min: 1.2, cut: true, keepFrame: true },
    { cam: y(p.x + ux * 2.3 - uz * 0.5, p.z + uz * 2.3 + ux * 0.5, 1.4), look: y(a.x, a.z, 0.5), fov: 0.62, dur: 2.2, min: 0.8, cut: true, home: true }
  ], done); }
function huntDoe() { const f = E('hunt'), go = () => { f.s = 3; G.UI.quest(); Game.save && Game.save(true); };
  if (!Dp) { go(); return; }
  doeFilm(() => Dp.ask('e_hunt', 'doe', [L('hunterE', '(속삭이며) …걸렸습니다.', 'awe'), T('어미는 젖이 불어 있었어요. 다리도 다 여물지 않은 새끼는 달아나지도 못하고 이쪽만 보고 있었어요.'),
    L('hunterE', '낮에 본 작은 발자국이 저 녀석이었군요. 잡으라고 하시면 잡겠습니다. 페피네 밀도 사람이 먹을 거니까요. 다만 저 어린 것은 어미 없이 오늘 밤을 못 넘깁니다.'), { n: '요셉', t: '(어떻게 할까?)' }],
    [{ t: '풀어 줘요. 울타리를 더 높이 세우면 되지요', v: 'free', r: [L('hunterE', '(한참 요셉을 보다가) …예. 제가 눈을 가리고 있을 테니, 발목의 매듭을 풀어 주십시오.')] },
     { t: '밀이 없으면 겨울에 아이들이 굶어요. 잡아요', v: 'take', r: [L('hunterE', '알겠습니다. 어린 것은 제가 맡지요. 염소젖으로 키워 본 적이 있습니다.'), L('hunterE', '지금입니다. 물매로, 한 번에. 오래 아프지 않게요.')] }], go)); }
function huntFree() { mg('balance', { title: '올무 풀기', hint: '세넵이 어미의 눈을 가리고 있어요. 발버둥 치지 않게 살살, 가운데를 지키며 매듭을 풀어요.', dur: 7 }, () => { const f = E('hunt'), wild = C && C.wild ? C.wild() : [];
    for (const id of [f.kid, f.wid]) { const a = wild.find(w => w.id === id); if (a) { a.st = 'flee'; a.t = 7; a.alert = 1.4; } } sfx('hoof', { vol: 0.6, pitch: 1.3 }); f.s = 4; spawnFarmer(); G.UI.quest();
    say([T('매듭이 풀리자 어미는 한 번에 울타리를 넘었어요. 그러고는 저만치 서서, 새끼가 비틀비틀 따라올 때까지 기다렸어요.'), L('ehFarmer', '(횃불을 들고 달려와) 잡으셨습니까?'), L('hunterE', '놓아주셨네. 대신 울타리를 같이 세워 주신다네.'), L('ehFarmer', '…총리님께서 제 울타리를요?')]); }); }
function huntFence() { mg('push', { title: '울타리 기둥 세우기', hint: '페피가 기둥을 잡는 동안 꾹 눌러 흙을 다져요. 힘이 빠지면 잠깐 쉬어요.', btn: '흙 다지기' }, () => { E('hunt').s = 5; sfx('thud'); G.UI.quest(); walkWith('hunterE', false); standAt('hunterE', [FENCE[0] + 2, FENCE[1] + 1.5], -1.2);
  say(freed() ? [L('ehFarmer', '이만하면 사슴도 못 넘겠습니다.', 'happy'), L('ehFarmer', '…바깥쪽 한 이랑은 베지 말고 그냥 둘까 봐요. 저것들도 먹을 게 있어야 이쪽을 안 넘보지요.'), T('세넵이 울타리에 기대어 웃고 있어요. 말을 걸어 마쳐요.')]
    : [L('ehFarmer', '이제 발 뻗고 자겠습니다. 이 고기는 저희까지 세 집이 나눠 먹을게요. 뼈까지 고아서요.', 'happy'), T('세넵이 새끼 가젤을 품에 안고 서 있어요. 말을 걸어 마쳐요.')]); }); }
if (Dp) {
  Dp.way('e_hunt', { who: 'hunterE', name: '세넵', stage: () => E('hunt').s | 0, lines: {
    0: ['사냥은 발보다 귀로 하는 겁니다. 저쪽 새들이 조용하지요? 뭔가 다녀간 거예요.', '제 아버지도 왕의 사냥꾼이셨습니다. 그런데 잡은 이야기보다 놓친 이야기를 더 자주 하셨어요.', '어릴 땐 그게 자랑거리가 아니라고 생각했지요.'],
    1: ['올무는 목이 아니라 발목 높이에 놓습니다. 뭐가 걸릴지 모르니까요.'] } });
  Dp.after('e_hunt', { who: 'hunterE', days: 2, hail: '총리님! 그 녀석들 이야기 좀 들으시겠습니까?',
    lines: r => r.doe === 'free'
      ? ['어젯밤에 페피네 밭에 가 봤습니다. 걱정이 돼서요. 아니, 궁금해서요.', '어미하고 새끼가 바깥 이랑만 딱 먹고 갔습니다. 글자도 모르는 녀석들이 금은 지키더라고요.', '새끼는 이제 안 비틀거립니다. 제 아버지 이야기가 무슨 뜻이었는지, 이 나이에야 알겠어요.']
      : [T('어린 가젤이 세넵의 다리 사이에서 고개를 쏙 내밀었어요.'), '이 녀석이 제 샌들을 두 짝이나 씹어 먹었습니다.', '사냥꾼이 가젤을 데리고 다닌다고 온 동네가 놀려요. 어제는 활을 들고 나가는데 앞장을 서더라니까요. 짐승이 다 도망갔지요.', '…뭐, 요즘은 빈손으로 와도 심심하지가 않습니다.'],
    gift: { sinew: 2 }, tale: r => r.doe === 'free' ? '며칠 뒤 세넵이 와서 말했어요. 어미와 새끼가 바깥 이랑만 먹고 간다고요.' : '세넵은 요즘 샌들을 씹는 어린 가젤 때문에 사냥을 자주 허탕 쳐요. 그래도 웃고 다닌대요.' });
  Dp.word('e_hunt', ['city'], r => r.doe === 'free'
    ? { adult: ['페피네 밭 바깥 이랑은 가젤 몫이래요. 사냥꾼 세넵이 가끔 그 앞을 지켜요. 가젤이 아니라 사람이 베어 갈까 봐서요.', '올해는 저도 밭 한 귀퉁이를 안 베고 뒀어요. 페피네 보고요. 새들이 제일 먼저 알더라고요.'], old: '페피네 밭 바깥 이랑은 가젤 몫이라네. 살다 살다 그런 울타리는 처음 봐.', kid: '페피 아저씨네 밭에 가젤이 와요! 새끼도요! 조용히 보면 안 도망가요.' }
    : { adult: ['사냥꾼 세넵이 새끼 가젤을 안고 장터에 왔더라고요. 무서운 사람인 줄 알았는데, 아기 어르듯 하던데요.', '페피네가 고기를 세 집에 돌렸대요. 뼈는 푹 고아서 할머니 계신 집부터 드렸고요.'], old: '사냥꾼 세넵이 새끼 가젤을 안고 다니더군. 그 사람 웃는 건 처음 봤네.', kid: '사냥꾼 아저씨네 가젤이 제 빵을 먹었어요! 반쪽 남은 거 다요!' });
  Dp.tale('e_hunt', r => '밤마다 밀밭을 헤집던 것은 젖먹이가 딸린 어미 가젤이었어요. ' + (r.doe === 'free' ? '세넵과 함께 올무를 풀어 주고, 농부 페피와 울타리를 더 높이 세웠어요. 바깥쪽 한 이랑은 베지 않고 남겨 두기로 했어요.' : '겨울 양식을 지키려고 어미를 잡았고, 고기는 세 집이 나눴어요. 홀로 남은 새끼는 세넵이 안고 갔어요.'));
  /* what is left in the world: at dusk and dawn the two outside the fence · or the little one at the hunter's side */
  const dusk = s => { const h = s.time % 24; return (h > 16.8 && h < 20.5) || (h > 4.6 && h < 7); };
  const beast = (id, name, x, z, sc, show) => EP.npcs.push({ id, name, animal: 'gazelle', scale: sc, x, z, face: 0.6, noTalk: true, noTag: true, noBond: true, show });
  beast('ehDoe', '어미 가젤', 56.4, -40.5, 1, s => Dp.done('e_hunt') && freed() && dusk(s)); beast('ehKid', '새끼 가젤', 57.5, -39.2, 0.55, s => Dp.done('e_hunt') && freed() && dusk(s));
  beast('ehPet', '세넵의 어린 가젤', 31.2, -52.9, 0.55, s => Dp.done('e_hunt') && chose('e_hunt', 'doe') === 'take');
}

// ------------------------------------------------------------------ ② 우니의 가마 (예전 「벽돌 나르기」 · 5장 메인의 벽돌과 겹쳐 바꿨어요)
/* 분위기 · 감동: 작고 조용하게. 돌아선 아버지의 등, 엄지 자국, 설명하지 않는 한마디. */
/* v58m 가마 맨 안쪽에는 일곱 살 아들이 처음 빚은 그릇이 들어 있어요. 깨질지도 모른다는 말을 우니는 차마 못 했어요. */
const KILN = [-44, -112], STALL = [-20.2, -70.2];
{ const q0 = QS.d_brick || {};
  QS.d_brick = { giver: 'brick', title: '우니의 가마', when: q0.when || (s => past(Game.stepOrder(), 'c5_patrol')), desc: '장날을 앞둔 벽돌공 우니와 함께 하룻밤 가마의 불을 지켜요.',
    offer: ['총리님! 벽돌 말고도 저는 흙그릇을 굽습니다. 내일이 장날인데 가마를 혼자 지키기가 벅차서요.', '땔감을 쌓고, 해 질 녘에 불을 지펴서, 밤새 불을 지켜야 합니다. 새벽에 꺼내 장터에 펼치면 끝이지요.', '그리고 이번 가마에는… 아닙니다. 직접 보시면 알아요. 함께해 주시겠습니까?'],
    start() { E('kiln').s = 0; if (Dp) { const r = Dp.rec('d_brick'); delete r.tell; delete r.bowl; } },
    obj: stageObj('kiln', [['가마 아궁이에 땔감 쌓기', 1], ['해 질 녘에 불 지피기', 2], ['우니와 밤새 불 지키기', 3], ['식은 가마에서 그릇 꺼내기', 4], ['그릇을 이고 장터 좌판에 펼치기', 5]]),
    loc: () => { const k = E('kiln').s | 0; return k < 4 ? { x: KILN[0] + 2, z: KILN[1] - 1 } : k === 4 ? { x: STALL[0], z: STALL[1] } : 'npc:brick'; },
    prog: () => ['마른 대추야자 잎과 장작을 고르게 쌓아야 불이 고루 돕니다.', '해가 기울면 불을 지핍시다.', '밤새 불이 약해지지 않게 지켜야지요. 저도 곁에 있겠습니다.', '가마가 식었습니다. 하나씩 조심히 꺼내 주십시오. …저는 차마 못 보겠어요.', '장터로 가시지요. 제가 따라가겠습니다.', '보세요, 벌써 사람들이 모여요!'][Math.min(5, E('kiln').s | 0)],
    done: () => chose('d_brick', 'bowl') === 'keep'
      ? [L('brick', '총리님 상에 제 아들 그릇이 올라간다고요. …이 말을 어떻게 전하지요? 믿지를 않을 텐데.'), L('brick', '오늘 밤 그 녀석 잠은 다 잤습니다. 저도요.', 'happy'), T('우니의 좌판에는 이제 날마다 구운 그릇이 놓여요.')]
      : [L('brick', '삼십 년 그릇을 구웠는데, 제 것보다 아들 것이 먼저 팔린 날은 오늘이 처음입니다.'), L('brick', '이상하지요. 하나도 안 서운해요.', 'happy'), T('우니의 좌판에는 이제 날마다 구운 그릇이 놓여요. 맨 앞자리는 늘 비워 두고요.')],
    finish() { sendHome('brick'); }, reward: q0.reward || { silver: 14, items: { clay: 2, straw: 2 }, xp: 20 } }; }
function kilnStack() { mg('balance', { title: '땔감 쌓기', hint: '마른 대추야자 잎과 장작을 아궁이에 고르게 쌓아요. 한쪽으로 쏠리면 불이 고루 안 돌아요.', dur: 9 }, () => { E('kiln').s = 1; sfx('rustle'); G.UI.quest();
  say([L('brick', '좋습니다. 이제 그릇을 넣고요. 큰 건 아래, 작은 건 위. 그리고 이건 맨 안쪽에…'), T('우니가 소매로 가리듯 작은 그릇 하나를 밀어 넣었어요. 한쪽 귀가 축 처진, 손자국투성이 그릇이었어요.'), L('brick', '…보셨군요. 이따 말씀드리지요. 해가 기울면 불을 지핍시다.')]); }); }
function kilnLight() { mg('push', { title: '불 지피기', hint: '아궁이 불씨에 꾹 눌러 바람을 불어요. 숨이 차면 잠깐 쉬어요.', btn: '후 불기' }, () => { const f = E('kiln'); f.s = 2; sfx('fire'); S().time = Game.clockTo(S(), 18.5); G.UI.quest(); say([L('brick', '붙었습니다! 이제 새벽까지 불이 사그라지지 않게 지켜야 합니다. 우리 둘이 번갈아 지켜봅시다.', 'happy')]); }); }
function kilnTalk() { if (!Dp) return; Dp.ask('d_brick', 'tell', [T('불길이 자리를 잡자 우니가 무릎을 끌어안았어요.'), L('brick', '아까 그 그릇이요. 아들 녀석이 처음 빚은 겁니다. 올해 일곱 살이에요.'), L('brick', '흙을 너무 얇게 폈어요. 십중팔구 깨집니다. 그런데 그 말을 못 했어요. 하도 좋아해서요. 내일 제일 먼저 꺼내 달라고 손가락까지 걸었거든요.'), { n: '요셉', t: '(뭐라고 할까?)' }],
  [{ t: '깨질지도 모른다고 지금 말해 주는 게 어때요', v: 'now', r: [L('brick', '…그래야겠지요. 저도 제 아버지한테 그 말을 듣고 사흘을 울었는데, 나중엔 고맙더라고요.'), T('우니는 잠깐 집에 다녀왔어요. 돌아온 우니의 소매가 젖어 있었어요.'), L('brick', '깨지면 조각이라도 갖겠대요. 조각으로 뭘 할 거냐니까, 그건 자기가 정한답니다.')] },
   { t: '새벽까지 기다려 봐요. 아직 아무도 모르잖아요', v: 'wait', r: [L('brick', '허허, 맞습니다. 삼십 년을 구웠어도 가마 문 열 때는 아직도 손에 땀이 나요.'), L('brick', '그럼 오늘 밤은 저도 모르는 걸로 하겠습니다.')] }]); }
function kilnNight() { const f = E('kiln'); waitAt(KILN, 6, 15, 10.5, () => { f.s = 3; G.UI.quest(); say([T('밤새 가마 불빛이 우니의 얼굴을 붉게 비췄어요. 새벽이 되자 불을 막고 가마가 식기를 기다렸어요.'), L('brick', '이제 꺼내 봅시다. …총리님이 꺼내 주세요. 저는 돌아서 있을게요.')]); }, 29.4, { who: 'brick', see: KILN, mid: kilnTalk }); WT.key = 'kiln'; toast('우니와 가마 곁에 앉아 밤새 불을 지켜요'); }
/* v61 뭉클 · 마지막 그릇: 우니는 약속대로 돌아서 있고, 짚 위에 반듯한 그릇 다섯 곁에 귀가 처진 작은 그릇이 놓여요. 말도 소리도 없이 우니가 천천히 돌아봐요.
   그릇들은 머리에 일 때까지 가마 앞 짚 위에 그대로 있어요. */
let BOWLS = null;
function bowlFilm(done) { const p = P(), n = Game.npc('brick'); if (!(G.Cine && G.Cine.play) || !n || !n.vis) { done && done(); return; }
  const ux = Math.sin(0.6), uz = Math.cos(0.6), vx = uz, vz = -ux, at = (f, sd) => [KILN[0] + ux * f + vx * sd, KILN[1] + uz * f + vz * sd], y = (q, up) => [q[0], hAt(q[0], q[1]) + up, q[1]];
  const H = at(2.15, -0.1), U = at(3.1, 3.3), B = at(2.0, 0.95), K = at(2.0, 1.72), gy = hAt(K[0], K[1]); let turned = 0; const fk = Math.atan2(-ux, -uz), fK = Math.atan2(K[0] - H[0], K[1] - H[1]); let dF = fK - fk; while (dF > Math.PI) dF -= 2 * Math.PI; while (dF < -Math.PI) dF += 2 * Math.PI; const FS = dF / 1.1;
  const B0 = BOWLS = { x: B[0], z: B[1], ry: 0.6, kid: null };
  sideFilm([
    { fn: () => { Game.teleport(H[0], H[1], Math.atan2(-ux, -uz)); try { G.Life.clearBubbles(); } catch (er) { } n.walk = null; Game.npcFollow && Game.npcFollow('brick', false); n.sit = false; n.act = null; n.emote = null; n.talking = true; n.x = U[0]; n.z = U[1]; n.y = hAt(U[0], U[1]); n.face = n.homeFace = Math.atan2(ux, uz); if (n.rig) n.rig.cut = 1; sfx('step', { surf: 'stone', vol: 0.35, pitch: 1.4 }); },
      cam: y(at(2.75, 7.0), 1.65), cam2: y(at(2.72, 6.6), 1.6), look: y(at(2.45, 1.2), 0.7), fov: 0.9, dur: 3.4, min: 1.2, cut: true, keepFrame: true,
      each: t => { if (t > 0.2 && !turned) { turned = 1; p.cpose = { k: 'gather', t: 0, dur: 2.3, hold: false }; } if (t > 2.6) p.cpose = null; if (t > 1.5) p.face = Math.atan2(-ux, -uz) + Math.min(1, (t - 1.5) / 0.5) * 1.1 * FS; if (t > 2.0 && !B0.kid) { B0.kid = { x: K[0], z: K[1] }; sfx('step', { surf: 'stone', vol: 0.3, pitch: 1.7 }); } } },
    { fn: () => { B0.kid = { x: K[0], z: K[1] }; p.cpose = null; }, cam: y(at(3.45, 2.1), 0.7), cam2: y(at(3.2, 2.02), 0.6), look: [K[0] - vx * 0.12, gy + 0.08, K[1] - vz * 0.12], fov: 1.1, dur: 3.4, min: 1.4, cut: true, keepFrame: true },
    { fn: () => { turned = 0; }, cam: y(at(1.5, 0.85), 0.42), cam2: y(at(1.46, 0.8), 0.48), look: () => [n.x, n.y + 1.15, n.z], fov: 0.8, dur: 4.2, min: 1.6, cut: true, keepFrame: true,
      each: (t, dt) => { if (t < 1.0) return; const want = Math.atan2(K[0] - n.x, K[1] - n.z); let d = want - n.face; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; n.face = n.homeFace = n.face + d * Math.min(1, 0.045); if (!turned && Math.abs(d) < 0.5) { turned = 1; n.emote = { k: 'surprise', t: 0, dur: 1.2 }; } } },
    { cam: y(at(2.72, 6.6), 1.6), look: y(at(2.45, 1.2), 0.7), fov: 0.9, dur: 1.6, min: 0.6, cut: true, keepFrame: true, /* (no `home`: the way back to the play camera led through the kiln) */ fn: () => { n.face = n.homeFace = Math.atan2(K[0] - n.x, K[1] - n.z); } }
  ], () => { p.cpose = null; n.talking = false; n.emote = null; B0.kid = { x: K[0], z: K[1] }; n.face = n.homeFace = Math.atan2(K[0] - n.x, K[1] - n.z); done && done(); }); }
function kilnOut() { mg('count', { title: '그릇 꺼내기', hint: '식은 가마에서 그릇을 하나씩 꺼내 짚 위에 놓아요.', need: 6, btn: '하나 꺼내기', onPress: () => sfx('step', { surf: 'stone', vol: 0.4, pitch: 1.4 }) }, () => { const f = E('kiln'), go = () => { BOWLS = null; f.s = 4; const u = Game.npc('brick'); if (u) u.act = null; setLoad('pots'); walkWith('brick', true); G.UI.quest(); pop('그릇을 머리에 였어요', '도성 장터 좌판으로 · 우니가 따라와요', 'star'); };
  if (!Dp) { go(); return; }
  bowlFilm(() => Dp.ask('d_brick', 'bowl', [T('다섯 개는 반듯했어요. 마지막으로, 맨 안쪽에서 작은 그릇이 나왔어요. 귀는 더 처졌지만 깨지지 않았어요. 옆구리에 조그만 엄지 자국이 그대로 구워져 있었어요.'), L('brick', '…안 깨졌어요? 정말요? 어디, 어디 좀 봐요.', 'cry'), L('brick', '좌판 맨 앞에 놓아 달라고 신신당부를 했는데… 팔 물건은 아니지요. 총리님 같으면 어떻게 하시겠습니까?'), { n: '요셉', t: '(어떻게 할까?)' }],
    [{ t: '약속대로 맨 앞에 놓아요', v: 'front', r: [L('brick', '웃음거리가 되면 어쩌지요. …에이, 웃으라지요. 약속은 약속이니까요.', 'happy')] },
     { t: '제가 쓰고 싶어요. 우리 집 상에 놓을게요', v: 'keep', r: [L('brick', '총리님 댁 상에요? 이걸요? 물이 샐지도 모르는데요?'), T('요셉은 엄지 자국에 제 엄지를 대어 보았어요. 그릇이 손에 꼭 붙었어요.')] }], go)); }); }
function kilnStall() { haul('pots', false, { h: 0.6, ry: 0.2, at: near(STALL, 1.6) ? [(STALL[0] + P().x * 1.2) / 2.2, (STALL[1] + P().z * 1.2) / 2.2] : null }, () => { setLoad(null); sfx('craft'); E('kiln').s = 5; walkWith('brick', false); standAt('brick', [STALL[0] - 1.4, STALL[1] + 1.2], 0.8); G.UI.quest();
    if (chose('d_brick', 'bowl') === 'front') say([T('물 긷는 여인 하나가 좌판 앞에 섰어요. 반듯한 그릇들을 지나, 맨 앞의 삐뚤어진 그릇을 집어 들었어요.'), { n: '물 긷는 여인', t: '이건 엄지가 딱 들어가네요. 물 마실 때 안 미끄러지겠어요. 이걸로 주세요.' }, L('brick', '그건 제 아드님이, 아니 제 아들이…', 'happy')]);
    else bub('brick', '자, 우니의 그릇 사세요!'); }); }
if (Dp) {
  Dp.way('d_brick', { who: 'brick', name: '우니', stage: () => E('kiln').s | 0, lines: {
    4: ['천천히 가세요. 저는 그릇을 이고 넘어진 게 세 번입니다. 세 번 다 장날이었어요.', '아들 녀석은 흙만 보면 손부터 나가요. 밥상에서도요. 빵으로 악어를 빚습니다.'] } });
  Dp.after('d_brick', { who: 'brick', days: 3, hail: '총리님, 이 녀석이 꼭 뵙고 싶대요!',
    lines: r => r.bowl === 'keep'
      ? [{ n: '우니의 아들', t: '총리님, 총리님! 제 그릇에 뭐 담아 드세요?' }, { n: '요셉', t: '(뭐라고 할까?)' }]
      : [{ n: '우니의 아들', t: '그 그릇 산 아줌마가 또 왔어요! 하나 더 만들어 달래요!' }, { n: '우니의 아들', t: '근데 이제 저 똑바로 만들 줄 알거든요. 일부러 삐뚤게 만들어야 해요?' }, { n: '요셉', t: '(뭐라고 할까?)' }],
    ask: { k: 'kid', opts: r => [r.bowl === 'keep'
      ? { t: '아침마다 무화과를 담아 먹는단다', v: 'fig', r: [{ n: '우니의 아들', t: '진짜요? 그럼 뚜껑도 만들어 드릴게요! 무화과에 파리 앉으면 안 되잖아요.' }, L('brick', '뚜껑은 벌써 만들었습니다. 안 맞아요. 그릇이 먼저 삐뚤어서 그런 거랍니다.', 'happy')] }
      : { t: '네 손이 만든 거면 똑바로도 좋단다', v: 'fig', r: [{ n: '우니의 아들', t: '그럼 똑바른 거 하나, 삐뚤어진 거 하나! 아줌마보고 고르라고 할래요. 아빠, 흙!' }, L('brick', '보셨지요? 밥상에서도 저럽니다.', 'happy')] },
      { t: '네 엄지 자국만 꼭 남겨 주렴', v: 'thumb', r: [{ n: '우니의 아들', t: '(자기 엄지를 한참 들여다보더니) …이거 자라면 자국도 커져요?' }, L('brick', '저 말을 들은 뒤로 제 그릇에도 엄지를 하나씩 찍고 있습니다. 부끄럽게도 잘 팔려요.', 'happy')] }] },
    gift: { clay: 2 }, tale: '며칠 뒤 우니의 아들이 달려와 다음 그릇을 의논했어요. 요즘 우니네 그릇에는 엄지 자국이 하나씩 찍혀 있어요.' });
  Dp.word('d_brick', ['city'], r => r.bowl === 'keep'
    ? { adult: ['총리님 댁 상에 귀가 처진 그릇이 있다던데, 정말이에요? 우니 아들이 온 동네에 자랑하고 다녀요.', '우니네 꼬마가 이제 저를 보면 인사도 안 해요. 총리님 그릇 만드느라 바쁘대요.'], old: '총리 댁 상에 일곱 살배기가 빚은 그릇이 있다더군. 우니 아들이 하도 떠들어서 귀가 다 아파.', kid: '우니 아저씨네 애가 만든 그릇을 총리님이 쓴대요! 저도 하나 만들까 봐요.' }
    : { adult: ['우니네 좌판에서 제일 삐뚤어진 그릇이 제일 먼저 팔렸대요. 손에 꼭 맞아서요.', '저도 우니네 그릇 하나 샀어요. 엄지 자국에 제 엄지를 대면 꼭 맞아요. 이상하게 물맛도 좋고요.'], old: '우니네 좌판에서 제일 삐뚤어진 그릇이 제일 먼저 팔렸다네. 그릇도 사람도 임자가 따로 있는 게야.', kid: '저도 그릇 만들었는데 뒤집으니까 모자예요! 우니 아저씨가 그건 안 구워 준대요.' });
  Dp.tale('d_brick', r => '우니와 하룻밤 가마의 불을 지켰어요. 맨 안쪽에는 일곱 살 아들이 처음 빚은 그릇이 들어 있었어요. ' + (r.tell === 'now' ? '깨질지도 모른다는 말을 우니는 그 밤에 아들에게 했어요. ' : '깨질지도 모른다는 말은 새벽까지 아껴 두었어요. ') + (r.bowl === 'keep' ? '귀가 처진 그 그릇은 깨지지 않았고, 지금 요셉의 상에 놓여 있어요.' : '귀가 처진 그 그릇은 깨지지 않았고, 좌판 맨 앞에 놓였다가 제일 먼저 팔렸어요.'));
  EP.npcs.push({ id: 'ebBoy', name: '우니의 아들', look: Object.assign({}, G.Lands && G.Lands.lookOf ? G.Lands.lookOf('bcYoa') || {} : {}, { kid: true, skin: 0x9a6038, bottom: 0xc89058 }), scale: 0.62, x: KILN[0] + 2.6, z: KILN[1] - 3.2, face: 0.8, act: 'squat', talkR: 2.4, noBond: true, show: s => Dp.done('d_brick'),
    chat: ['이건 하마예요. 다들 돌멩이라는데, 하마 맞거든요!', '아빠 엄지보다 제 엄지가 그릇에 더 잘 맞아요.', '흙은 만지면 말랑말랑한데 불에 들어갔다 나오면 딱딱해져요. 신기하지요?'] });
}

// ------------------------------------------------------------------ ③ 티티의 그림 공책 (다섯 → 둘 · 함께 그리러)
/* 분위기 · 웃김: 글은 담담하게, 웃음은 그림으로(눈높이가 같은 거위 · 자꾸 기우는 그림판 · 고개를 기울이고 보는 어른들). 약한 다리를 웃음거리로 삼지 않아요. */
/* v58m 티티는 다리가 약해서 늘 담 밑에 앉아 있어요. 앉아서 보는 세상에서는 사람보다 발이 먼저 와요. 그림을 어느 높이에 세울지 함께 정해요. */
const RIVER3 = [-86.5, -121.5], BOARD = [-37.6, -64.2];
const lowBoard = () => chose('x_photo', 'board') === 'low';
{ const d = (EP.npcs || []).find(n => n.id === 'painter'); if (d) { delete d.wander; d.act = 'sitg'; } } /* (weak legs: she sits by her wall, she does not stroll about) */
{ const X = G.Extras || {}, PH = X.PHOTO; if (Array.isArray(PH)) for (let i = PH.length - 1; i >= 0; i--) if (!['pyramid', 'goose'].includes(PH[i].id)) PH.splice(i, 1); /* the two she asks for now */
  const ph = () => ((S().flags.ex || {}).photo) || {}, q0 = QS.x_photo || {};
  if (PH) QS.x_photo = Object.assign({}, q0, { title: '티티의 그림 공책', desc: '담 밑에 앉아 사람들의 발을 그리는 아이 티티에게, 멀리 있는 것을 보여 줘요.',
    offer: ['총리님! 저는 그림 그리는 걸 좋아해요. 그런데 다리가 약해서 멀리는 못 가요.', '하루 종일 여기 앉아 있으면요, 사람이 발부터 와요. 그래서 발은 잘 그리는데 다른 건 잘 못 그려요.', '피라미드랑 나일 거위를 보고 와 주실래요? 보신 걸 담아 오시면 제가 그대로 그려 볼게요.', '…그리고 언젠가는, 제 눈으로 보고 그리고 싶어요.'],
    start() { E('titi').s = 0; if (Dp) { const r = Dp.rec('x_photo'); delete r.board; } },
    obj: PH.map(p => ({ t: `${p.n} 찍기`, ok: () => !!ph()[p.id] })).concat(stageObj('titi', [['티티와 함께 강가 갈대밭으로 (수레에 태우거나 함께 걷기)', 2], ['바람에 종이 잡아 주며 티티 곁에서 기다리기', 3], ['티티의 집 담에 그림판 세우기', 4]])),
    loc: () => { const p = PH.find(q => !ph()[q.id]); if (p) return p.at(); const k = E('titi').s | 0; return k <= 1 ? (k === 0 ? 'npc:painter' : { x: RIVER3[0], z: RIVER3[1] }) : k === 2 ? { x: RIVER3[0], z: RIVER3[1] } : k === 3 ? { x: BOARD[0], z: BOARD[1] } : 'npc:painter'; },
    prog: () => { if (PH.some(q => !ph()[q.id])) return T('동작 → 돌보기 → 사진 모드에서 「찍기」를 누르면 담을 수 있어요.'); const k = E('titi').s | 0; return ['우와… 거위 목이 이렇게 길어요? 저는 발만 봐서 몰랐어요. 총리님, 저… 직접 가서 그려 보고 싶어요. 데려가 주실래요?', '수레에 태워 주시면 좋겠어요. 성 밖에서 불러 주세요! 걸어가도 괜찮아요. 조금 느리지만요.', '바람이 종이를 자꾸 들어 올려요. 끝을 좀 잡아 주세요!', '이 그림, 우리 집 담에 세울래요. 제가 맨날 앉아 있는 데요!', '보세요, 벌써 누가 멈췄어요!'][Math.min(4, k)]; },
    done: () => [L('painter', '총리님, 오늘은 제가 태어나서 제일 멀리 간 날이에요. 거위가 물을 차고 날아오르는 소리도 들었어요!', 'happy'), T(lowBoard()
      ? '무릎 높이의 그림 앞에서 짐꾼 하나가 멈춰 섰어요. 고개를 갸웃하더니, 짐을 내려놓고 쪼그려 앉았어요. 티티와 눈이 마주치는 높이였어요.'
      : '담 위로 높이 선 그림 앞에서 짐꾼 하나가 멈춰 섰어요. 짐을 진 채로 한참을 올려다보다가, 그제야 그 밑에 앉은 티티를 보았어요.')],
    finish() { const n = Game.npc('painter'); if (n) { Game.npcFollow('painter', false); S().q.cartPax === 'painter' && (S().q.cartPax = null); titiHome(n); } kill('etGoose'); } }); }
function titiHome(n) { if (Math.hypot(n.x - n.d.x, n.z - n.d.z) > 1.2) Game.npcWalk('painter', n.d.x, n.d.z, () => { n.face = n.d.face || 0; n.act = 'sitg'; }, 1.1); else { n.walk = null; n.face = n.d.face || 0; n.act = 'sitg'; } }
function titiGo() { const f = E('titi'); f.s = 1; walkWith('painter', true); G.UI.quest(); toast('티티가 지팡이를 짚고 따라와요 · 성 밖에서 수레를 부르면 태울 수 있어요'); }
/* a goose comes out of the water to look at the one who is just as tall as itself */
function titiGoose() { const ti = Game.npc('painter'); if (!ti) return; const a = ti.face || -1.4, x = ti.x + Math.sin(a) * 6.5, z = ti.z + Math.cos(a) * 6.5; spawn('etGoose', { name: '나일 거위', animal: 'goose', x, z, face: a + Math.PI }); Game.npcWalk('etGoose', ti.x + Math.sin(a) * 1.15, ti.z + Math.cos(a) * 1.15, () => { const g = Game.npc('etGoose'); if (g) g.face = Math.atan2(ti.x - g.x, ti.z - g.z); }, 1.5); }
function titiMid() { say([T('거위 한 마리가 물에서 나와 티티 앞까지 걸어왔어요. 앉은 티티와 선 거위의 눈높이가 똑같았어요.'), L('painter', '(숨도 안 쉬고) …총리님. 거위가 저를 똑바로 봐요. 내려다보지도 않고요.', 'awe'), { n: '요셉', t: '(뭐라고 할까?)', choices: [
    { t: '움직이지 말고, 눈부터 그려 보렴', then: () => setTimeout(() => say([L('painter', '눈이 까매요. 근데 안에 하늘이 들어 있어요. 총리님, 하늘은 무슨 색으로 그려요?')]), 40) },
    { t: '인사하러 온 모양이구나', then: () => setTimeout(() => say([L('painter', '안녕… 나는 티티야. (거위가 종이 끝을 덥석 물었다) 앗, 안 돼! 그건 먹는 거 아니야!', 'happy')]), 40) }] }]); }
function titiDraw() { mg('balance', { title: '바람에 종이 잡아 주기', hint: '강바람이 파피루스를 들어 올려요. 티티가 그리는 동안 종이 끝을 가운데로 잡아 줘요.', dur: 9 }, () => { const f = E('titi'); WT = null; waitAt(RIVER3, 6, 11, 2.5, () => { f.s = 3; G.UI.quest(); { const g = Game.npc('etGoose'); if (g) Game.npcWalk('etGoose', RIVER3[0] - 9, RIVER3[1] + 1, () => kill('etGoose'), 2.6); }
    say([L('painter', '다 그렸어요! 이번엔 발부터 안 그렸어요. 눈부터 그렸어요.', 'happy'), T('그림 속 거위는 종이 밖을 똑바로 내다보고 있었어요. 티티를 데리고 도성 집으로 돌아가요.')], () => walkWith('painter', true)); }, undefined, { who: 'painter', see: [RIVER3[0] - 8, RIVER3[1]], mid: titiMid }); WT.key = 'titi'; setTimeout(titiGoose, 1500); toast('티티가 붓을 놀려요 · 곁에 앉아 강바람을 맞으며 기다려요'); }); }
/* v58p 곁이야기의 짧은 영화: 도는 동안에는 지나가던 개나 회랑 노인의 말풍선이 화면을 덮지 않아요. */
let QUIET = false; { const b0 = G.Life.bubble; if (b0) G.Life.bubble = function () { if (QUIET && G.Cine && G.Cine.on) return; return b0.apply(this, arguments); }; }
const sideFilm = (shots, end, opt) => { QUIET = true; G.Cine.play(shots, () => { QUIET = false; end && end(); }, opt); };
/* v58p 웃김 · 자꾸 기우는 그림판: 세워 놓고 한 박자 가만히 있다가 스르르 기울고, 바로잡고 돌아서면 이번엔 반대쪽으로 쿵. 그 뒤로 죽 기운 채 서 있어요. */
let TILT = null; const LEAN = () => (lowBoard() ? 0.1 : 0.15), leanNow = () => TILT !== null ? TILT : E('titi').lean ? -LEAN() : 0;
const BRY = Math.PI + 0.2, bLoc = (lx, lz) => [BOARD[0] + lx * Math.cos(BRY) + lz * Math.sin(BRY), BOARD[1] - lx * Math.sin(BRY) + lz * Math.cos(BRY)]; /* (lx: along the board, viewer's left · lz: out toward the street) */
function boardFilm(done) { const f = E('titi'), low = lowBoard(), A = LEAN(), y0 = hAt(BOARD[0], BOARD[1]), p = P(), Jq = bLoc(0.92, 0.5), Tq = bLoc(-0.62, 1.35), post = bLoc(0.7, 0.05);
  const c = (lx, lz, up) => { const q = bLoc(lx, lz); return [q[0], y0 + up, q[1]]; }, sm = (t, a, b) => { const k = Math.max(0, Math.min(1, (t - a) / (b - a))); return k * k * (3 - 2 * k); };
  const ti = () => Game.npc('painter'), cu = up => (up ? { k: up, t: 0, dur: up === 'gather' ? 2.3 : 6, hold: false } : null), ch = low ? 0.95 : 1.25, wide = { look: c(0.2, 0, low ? 0.6 : 1.0), fov: 1.08, keepFrame: true }; /* (keepFrame: js/dop.js leaves a hand-made picture alone; without it the wide shots were swapped for a portrait of Joseph) */
  const hy0 = 1.565 + (low ? -0.78 : 0), hx = -0.02 + hy0 * Math.sin(A), hy = hy0 * Math.cos(A) - 0.7 * Math.sin(A); /* (where the painted goose's head is once the board has leaned) */
  const face = { look: () => { const n = ti(); return n ? [n.x, y0 + 0.62, n.z] : c(-0.62, 1.35, 0.62); }, fov: 0.74, cut: true, keepFrame: true, get n() { return nm('painter'); }, e: 'happy' };
  const stage = () => { f.s = 4; TILT = 0; p.emote = null; p.cpose = null; Game.teleport(Jq[0], Jq[1], Math.atan2(post[0] - Jq[0], post[1] - Jq[1])); const n = ti(); if (n) { Game.npcFollow('painter', false); n.walk = null; n.wander = null; Game.npcTo('painter', Tq[0], Tq[1], Math.atan2(BOARD[0] - Tq[0], BOARD[1] - Tq[1]), false); n.act = 'sitg'; } G.UI.quest(); };
  const end = () => { TILT = null; f.lean = 1; p.emote = null; p.cpose = null; Game.save && Game.save(true); done && done(); };
  if (!(G.Cine && G.Cine.play)) { stage(); end(); return; }
  sideFilm([
    /* set-up: it stands · a beat · it leans */
    Object.assign({}, wide, { cam: c(-0.95, 5.3, ch), cam2: c(-0.9, 5.0, ch), dur: 3.3, min: 1.2, fn: stage, each: t => { const k = sm(t, 1.4, 2.7); if (k > 0 && !wide.cr) { wide.cr = 1; sfx('door', { vol: 0.35, pitch: 1.5 }); } TILT = A * k; } }),
    /* he packs the sand round the foot of the post: straight again */
    Object.assign({}, wide, { cam: c(-0.9, 5.0, ch), cam2: c(-0.8, 4.5, ch), dur: 3.1, min: 1.2, fn: () => { TILT = A; p.cpose = cu('gather'); sfx('rustle', { vol: 0.5 }); }, each: t => { TILT = A * (1 - sm(t, 0.9, 1.9)); } }),
    Object.assign({}, face, { cam: c(0.55, 0.75, 0.72), cam2: c(0.5, 0.85, 0.72), dur: 2.3, fn: () => { TILT = 0; p.cpose = null; }, t: '우와, 진짜 그림이다!' }),
    /* a longer beat · and over it goes, the other way */
    Object.assign({}, wide, { cam: c(-0.8, 4.5, ch), cam2: c(-0.8, 4.4, ch), dur: 3.3, min: 1.7, cut: true, keepFrame: true, fn: () => { TILT = 0; wide.th = 0; }, each: t => { const k = sm(t, 1.4, 1.7), w = t > 1.7 ? Math.exp(-(t - 1.7) * 5) * Math.cos((t - 1.7) * 16) * 0.035 : 0; if (k > 0.5 && !wide.th) { wide.th = 1; sfx('thud', { vol: 0.55, pitch: 1.2 }); } if (t > 2.3 && !p.cpose) p.cpose = cu('think'); TILT = -A * k + w; } }),
    { cam: c(hx - 0.02, 1.75, hy - 0.1), cam2: c(hx - 0.05, 1.5, hy - 0.1), look: c(hx - 0.1, 0, hy - 0.1), fov: 0.8, dur: 1.9, min: 1.0, cut: true, keepFrame: true, fn: () => { TILT = -A; if (!p.cpose) p.cpose = cu('think'); } },
    Object.assign({}, face, { cam: c(0.55, 0.75, 0.72), cam2: c(0.6, 0.7, 0.72), dur: 3.1, fn: () => { TILT = -A; }, t: '…그냥 두세요. 거위도 저를 딱 그렇게 봤어요.' }),
    /* he lets it be: the picture play goes on with */
    Object.assign({}, wide, { cam: c(-0.8, 4.4, ch), dur: 2.3, min: 0.8, cut: true, home: true, fn: () => { TILT = -A; p.cpose = null; } })
  ], end); }
function titiBoard() { const place = () => { P().emote = { k: 'gather', t: 0, dur: 1.6 }; sfx('thud', { vol: 0.5 }); setTimeout(() => { P().emote = null; walkWith('painter', false); boardFilm(); }, 1500); };
  if (!Dp) { place(); return; }
  Dp.ask('x_photo', 'board', [T('티티가 늘 앉아 있는 담 앞이에요. 이제 그림판을 세울 차례예요.'), L('painter', '총리님, 얼마나 높이 세울까요? 어른들이 지나가면서 보려면 높아야 하는데요. 저랑 애들은 낮은 게 좋고요.'), { n: '요셉', t: '(어디에 맞출까?)' }],
    [{ t: '어른들이 걸음을 멈추게 높이 세우자', v: 'high', r: [L('painter', '그럼 저도 목을 이렇게 빼고 봐야겠네요. 괜찮아요. 제 그림이 저보다 키가 커지는 거잖아요!', 'happy')] },
     { t: '네가 앉아서 보는 높이에 세우자', v: 'low', r: [L('painter', '그럼 어른들이 다 쪼그려 앉아야 하는데요?'), L('painter', '…아. 그거 좋다.', 'happy')] }], place); }
if (Dp) {
  Dp.way('x_photo', { who: 'painter', name: '티티', stage: () => E('titi').s | 0, lines: {
    1: ['저는 샌들만 보고도 누군지 다 알아요. 이네트 아주머니는 발등에 밀가루가 묻어 있고요, 물 긷는 언니는 오른발이 먼저 와요. 물동이 때문에요.', '총리님은요, 걷다가 가끔 멈춰요. 그냥 서 있어요. 그래서 발소리가 딱 끊기면 총리님이에요.', '…총리님, 여기는 길이 끝이 없네요. 우리 담 밑에서는 길이 이만큼만 보이거든요.'],
    3: ['거위가 그렇게 시끄러운 줄 몰랐어요. 장터에서 본 거위는 늘 조용했거든요. …구운 거라서 그랬나 봐요.', '집에 가면 엄마한테 제일 먼저 보여 줄 거예요. 엄마는 눈이 나빠서 그림을 이렇게 멀리 들고 봐요. 그러다가 꼭 뭘 엎어요.'] } });
  Dp.after('x_photo', { who: 'painter', days: 3, hail: '총리님, 이리 와 보세요! 새 그림이에요!',
    lines: r => r.board === 'low'
      ? [E('titi').lean ? '어른들이 다 여기 쪼그려 앉아서 봐요. 고개도 이렇게 기울이고요. 그림이 기울었으니까요.' : '어른들이 다 여기 쪼그려 앉아서 봐요. 무릎에서 뚝 소리가 나는 아저씨도 있어요.', '그런데요, 앉으면 저랑 얼굴이 이만큼 가까워요. 사흘 동안 세 사람이 제 이름을 물어봤어요. 맨날 지나다니던 사람들인데요.', '그래서 이제 얼굴도 그릴 줄 알아요. 이건 총리님이에요!', T('종이 위의 요셉은 조금 웃고 있었어요.'), { n: '요셉', t: '(뭐라고 할까?)' }]
      : [E('titi').lean ? '짐꾼 아저씨가 고개를 이렇게 기울이고 그림을 보다가요, 저를 번쩍 안아 올려 줬어요. 높은 데서는 이렇게 보인다고요!' : '짐꾼 아저씨가 그림을 보다가요, 저를 번쩍 안아 올려 줬어요. 높은 데서는 이렇게 보인다고요!', '그래서 새로 그린 게 이거예요. 위에서 본 장터요. 사람들 정수리가 다 달라요!', T('동그라미가 잔뜩 그려진 그림 한가운데, 노란 고리를 두른 동그라미가 하나 있었어요. 총리님 금 사슬이래요.'), { n: '요셉', t: '(뭐라고 할까?)' }],
    ask: { k: 'draw', opts: [{ t: '이 그림, 나한테 팔지 않겠니?', v: 'buy', r: [L('painter', '안 팔아요. …바꿀래요. 다음에 강에 또 데려가 주시는 걸로요!', 'happy')] },
      { t: '다음에는 무얼 그리고 싶니?', v: 'next', r: [L('painter', '엄마요. 엄마는 늘 제 뒤에 서 있어서, 한 번도 제대로 못 그렸어요.', 'tender')] }] },
    tale: r => r.board === 'low' ? '며칠 사이 세 사람이 티티의 이름을 물어봤대요. 늘 지나다니던 사람들이었어요.' : '짐꾼이 티티를 안아 올려 주었고, 티티는 위에서 본 장터를 새로 그렸어요. 사람들 정수리가 다 달랐대요.' });
  Dp.word('x_photo', ['city'], r => r.board === 'low'
    ? { adult: ['티티네 그림을 보려면 쪼그려 앉아야 해요. 무릎은 아픈데, 앉아서 보니까 장터가 다르게 보이더라고요.', '저는 티티를 날마다 지나쳤거든요. 이름은 그저께 처음 알았어요. 좀 부끄럽더라고요.'], kid: E('titi').lean ? '티티네 그림은 제 키에 딱 맞아요! 어른들은 앉아서 고개도 이렇게 해야 돼요. 헤헤.' : '티티네 그림은 제 키에 딱 맞아요! 어른들은 앉아야 돼요. 헤헤.' }
    : { adult: ['티티가 그린 장터 그림에 제 정수리가 있더라고요. 머리 빠진 데까지 그렸어요. 그렇게 자세할 필요는 없는데.', '다리가 아파서 강에 못 간 지 오래됐는데, 요새는 티티네 담까지만 걸어가면 돼요. 강이 거기 와 있거든요.'], kid: E('titi').lean ? '티티네 그림판은 아침에 바로 세워도 저녁이면 또 기울어 있어요. 제가 안 그랬어요!' : '티티 그림에 저도 있어요! 까만 동그라미예요!' });
  Dp.tale('x_photo', r => '티티는 다리가 약해서 늘 담 밑에 앉아 사람들의 발을 그렸어요. 피라미드와 거위를 대신 보고 와 준 뒤, 강가에 함께 나가 직접 그리게 했어요. 앉은 티티와 거위는 눈높이가 똑같았어요. ' + (r.board === 'low' ? '그림은 티티가 앉아서 보는 높이에 세웠어요. 어른들은 쪼그려 앉아야 보여요.' : r.board === 'high' ? '그림은 지나가는 어른들이 걸음을 멈추도록 높이 세웠어요.' : '그 그림은 지금 티티네 담에 서 있어요.') + (E('titi').lean ? ' 그림판은 한쪽으로 기운 채 서 있어요. 바로 세워도 자꾸 그래요.' : ''));
}

// ------------------------------------------------------------------ ④ 곡식 수레 (셋을 하나로 · 마을마다 다른 일)
/* 분위기 · 교훈: 내어 준 자리마다 무언가가 돌아와 실려요. 가르치는 말 없이, 나루 곁에 저절로 선 장이 그 뒤를 보여 줘요. */
/* v58m 곡식을 내린 자리마다 빈 수레에 무언가가 실려요. 서쪽 마을의 대추야자, 일꾼 마을의 맷돌, 남쪽 마을의 소금. 장부에는 그런 칸이 없어요. */
const FORD = [-97, -64.5], FAIR = [-89, -58.6];
const GORDER = ['west', 'pyr', 'south'], GNAME = { west: '서쪽 마을', pyr: '피라미드 일꾼 마을', south: '남쪽 마을' };
const dropOf = k => G.Errands && G.Errands.drop ? G.Errands.drop(k) : null;
for (const k of ['dl_west', 'dl_south', 'dl_pyr']) if (QS[k]) { const w0 = QS[k].when; QS[k].when = s => !!(s && s.side && s.side.act && s.side.act[k]) && (w0 ? w0(s) : true); } /* (the three old ones stay only for a save that has one running) */
const dryTime = s => Game.stepOrder().indexOf(s.step) >= Game.stepOrder().indexOf('c6_dry');
const westHeard = () => { const f = E('grain'); return !!f.west || (f.s | 0) >= 3 || !f.v2; }; /* (a save from before this part goes straight on) */
QS.dl_grain = { giver: 'dlClerk', title: '곡식 수레 · 세 마을', when: s => !!(s.q && s.q.chariotOk) && !s.q.dlJob, desc: '곡식 자루 셋을 싣고 서쪽 마을, 피라미드 일꾼 마을, 남쪽 마을을 차례로 돌아요.',
  offer: s => [`총리님! 서쪽 마을, 피라미드 일꾼 마을, 남쪽 마을에 ${dryTime(s) ? '양식' : '씨앗 곡식'}을 보내야 합니다. 수레에 자루 셋을 실어 두었습니다.`, '서쪽으로 가는 나루의 판자가 지난 물에 무너졌다고 합니다. 가시는 길에 먼저 살펴 주세요.', '자루는 꼭 셋입니다. 나가는 것이 셋이면 장부에도 셋. 저는 그게 딱 맞을 때가 제일 좋습니다.'],
  start() { const f = E('grain'); f.s = 0; f.v2 = 1; f.west = 0; if (Dp) { const r = Dp.rec('dl_grain'); delete r.west; delete r.eleven; } toast('성 밖에서 수레를 불러 타요 · 서쪽 나루부터'); },
  obj: [].concat(stageObj('grain', [['서쪽 나루의 무너진 판자 고치기', 1], ['수레로 서쪽 마을 어귀 깃발까지', 2]]), [{ t: '서쪽 마을 사람들의 부탁 듣기', ok: () => (E('grain').s | 0) >= 2 && westHeard() }], stageObj('grain', [['수레로 피라미드 일꾼 마을까지', 3], ['일꾼들과 빵 나누기', 4], ['수레로 남쪽 마을까지', 5], ['남쪽 마을 사람들과 곡식 나누기', 6]])),
  loc: () => { const k = E('grain').s | 0; if (k === 0) return { x: FORD[0], z: FORD[1] }; const d = dropOf(k <= 1 || (k === 2 && !westHeard()) ? 'west' : k <= 3 ? 'pyr' : 'south'); return k >= 6 ? 'npc:dlClerk' : d ? { x: d[0], z: d[1] } : null; },
  prog: () => ['나루가 무너졌다니 걱정입니다. 판자를 먼저 손봐 주세요.', '서쪽 마을 어귀 깃발 앞에 수레를 세우시면 됩니다.', '다음은 피라미드 일꾼 마을입니다. 일꾼들 빵이 떨어져 간답니다.', '일꾼들에게 빵을 나눠 주세요.', '마지막으로 남쪽 마을입니다.', '남쪽 마을 사람들이 기다릴 겁니다.', '다 다녀오셨군요!'][Math.min(6, E('grain').s | 0)],
  done: () => [L('dlClerk', '셋 다 도셨군요! 자, 장부에 적겠습니다. 나간 것, 곡식 세 자루. 들어온 것…'), L('dlClerk', '…소금? 맷돌? 대추야자 냄새도 나는데요? 총리님, 곳간에서 나간 곡식이 어떻게 소금이 되어 돌아옵니까?', 'surprise'), L('dlClerk', '이런 건 어느 칸에 적는지 배운 적이 없습니다. 소금은 제가 서쪽 마을로 보내겠습니다. …아, 그것도 적어야 하나.')],
  finish() { for (const k in CROWD) disperse(k); }, reward: { silver: 30, xp: 30 } };
/* the people of each place: there while the errand needs them, in the looks of that village */
const folkLook = (vid, fem, kid, i) => { const v = (EP.villages || []).find(q => q.id === vid), F = (v ? v.folk : []).filter(f => f.look && !!f.look.fem === !!fem && (f.age === 'kid') === !!kid); return F.length ? F[(i | 0) % F.length].look : { skin: 0x9a6038, top: 0xe8dcc0, bottom: 0xd8c8a0, belt: 0x6a4428, hair: 0x1a1410, fem: !!fem, kid: !!kid }; };
const CROWD = {
  ford: { at: () => [FORD[0] + 4.4, FORD[1] + 2.6], see: () => FORD, who: [['나루지기', 'west', 0, 0], ['서쪽 마을 사람', 'west', 0, 0]] },
  west: { drop: 'west', who: [['서쪽 마을 아낙', 'west', 1, 0], ['서쪽 마을 사람', 'west', 0, 0], ['서쪽 마을 할머니', 'west', 1, 0], ['서쪽 마을 아이', 'west', 1, 1]] },
  pyr: { drop: 'pyr', who: [['젊은 일꾼 이푸', 'pyr', 0, 0], ['석수 반장', 'pyr', 0, 0], ['나이 든 일꾼', 'pyr', 0, 0], ['피라미드 일꾼', 'pyr', 0, 0]] },
  south: { drop: 'south', who: [['남쪽 마을 할머니', 'south', 1, 0], ['남쪽 마을 사람', 'south', 0, 0], ['남쪽 마을 아낙', 'south', 1, 0], ['어제 온 아버지', 'south', 0, 0], ['어제 온 아이', 'south', 0, 1]] } };
function crowdSpot(key) { const c = CROWD[key]; if (c.spots) return c.spots; let a0, see; if (c.drop) { const d = dropOf(c.drop), v = (EP.villages || []).find(q => q.id === c.drop); if (!d || !v) return null; const l = Math.hypot(v.x - d[0], v.z - d[1]) || 1; a0 = [d[0] + (v.x - d[0]) / l * 4.6, d[1] + (v.z - d[1]) / l * 4.6]; see = d; } else { a0 = c.at(); see = c.see(); }
  const a = Math.atan2(see[0] - a0[0], see[1] - a0[1]), px = Math.cos(a), pz = -Math.sin(a), n = c.who.length; return (c.spots = c.who.map((w, i) => { const o = (i - (n - 1) / 2) * 1.35, b = (i % 2) * 0.7; let x = a0[0] + px * o - Math.sin(a) * b, z = a0[1] + pz * o - Math.cos(a) * b; for (let k = 1; k < 5 && Game.solidAt(x, z, 0.45); k++) { x += Math.sin(a) * 0.6; z += Math.cos(a) * 0.6; } return [x, z, a]; })); }
function gather(key) { const c = CROWD[key], q = crowdSpot(key); if (!q) return; c.who.forEach((w, i) => { const id = 'eg_' + key + i; if (Game.npc(id)) return; spawn(id, { name: w[0], look: folkLook(w[1], w[2], w[3], i), scale: w[3] ? 0.62 : undefined, x: q[i][0], z: q[i][1], face: q[i][2] }); }); c.up = 1; }
function disperse(key) { const c = CROWD[key]; if (!c.up) return; c.who.forEach((w, i) => kill('eg_' + key + i)); c.up = 0; }
const LC = (key, i, t, e) => ({ n: CROWD[key].who[i][0], t, e });
let QRN = null; function quernSpot() { if (QRN) return; const q = crowdSpot('south'); if (!q) return; const [x0, z0, a] = q[4]; for (const [f, o] of [[-0.4, 2.2], [0.8, 2.2], [-1.6, 2.2], [-0.4, 3.2]]) { const x = x0 + Math.cos(a) * o - Math.sin(a) * -f, z = z0 - Math.sin(a) * o + Math.cos(a) * f; if (!Game.solidAt(x, z, 0.7)) { QRN = [x, z, a]; break; } } if (!QRN) QRN = [x0, z0, a]; if (Dp && Dp.solid) Dp.solid(QRN[0], QRN[1], { w: 0.62, d: 1.0, a: QRN[2] }, { h: 0.4, when: s => (((s.flags.eq || {}).grain || {}).s | 0) >= 6 }); }
function grainFord() { mg('push', { title: '나루 판자 깔기', hint: '마을 사람들과 함께 무너진 판자를 들어 올려 말뚝에 걸어요. 꾹 눌러 밀다가 힘이 빠지면 잠깐 쉬어요.', btn: '들어 올리기' }, () => { E('grain').s = 1; sfx('thud'); G.UI.quest(); say([LC('ford', 0, '살았습니다! 물이 빠지고 나서 열흘째 아무도 못 건넜어요. 서쪽 마을은 소금 구경도 못 했을 겁니다.', 'happy')], () => pop('나루를 고쳤어요', '수레로 서쪽 마을 어귀 깃발까지', 'star')); }); }
function grainWest() { const go = () => { E('grain').west = 1; G.UI.quest(); pop('대추야자를 실었어요', '수레로 피라미드 일꾼 마을까지', 'star'); };
  if (!Dp) { go(); return; }
  Dp.ask('dl_grain', 'west', [T('자루를 내리자 사람들이 모여들었어요. 맨 앞의 아낙이 품에서 작은 꾸러미를 꺼냈어요.'), LC('west', 0, '총리님, 다음은 피라미드 마을로 가신다지요? 거기서 우리 막내가 돌을 날라요. 두 해째 얼굴을 못 봤어요. 이 대추야자 좀 전해 주시겠어요?'),
    T('그 말이 떨어지기 무섭게 여기저기서 꾸러미가 나왔어요. 세어 보니 열하나였어요.'), { n: '요셉', t: '(어떻게 전할까?)' }],
    [{ t: '다 실을게요. 한 사람씩 이름을 알려 주세요', v: 'each', r: [LC('west', 0, '막내 이름은 이푸예요. 왼쪽 귀가 조금 접혔어요. 갓난아기 때 자꾸 한쪽으로만 자서 그래요.'), T('열한 사람이 저마다 이름과 귀와 걸음걸이를 일러 주었어요. 요셉은 하나씩 소리 내어 따라 외웠어요.')] },
     { t: '큰 자루 하나에 같이 담아 주세요. 모두의 몫으로요', v: 'one', r: [LC('west', 0, '모두요? …하기야, 거기는 집에서 아무것도 안 오는 사람도 있겠네요.'), T('꾸러미 열하나가 풀려 큰 자루 하나가 되었어요. 아낙은 제일 좋은 대추야자를 골라 자루 맨 위에 얹었어요.')] }], go); }
function grainBread() { mg('count', { title: '빵 나누기', hint: '줄지어 선 일꾼들에게 빵과 맥주를 한 몫씩 건네요.', need: 6, btn: '한 몫 건네기', onPress: () => sfx('pickup', { vol: 0.5 }) }, () => { E('grain').s = 4; G.UI.quest(); const w = chose('dl_grain', 'west');
  say((w === 'each' ? [T('빵이 다 돌아가자 요셉은 외워 온 이름을 하나씩 불렀어요. 세 번째 이름에 왼쪽 귀가 조금 접힌 젊은이가 튀어나왔어요.'), LC('pyr', 0, '(꾸러미에 코를 박고) …우리 집 냄새가 나요.', 'cry')]
    : w === 'one' ? [T('빵이 다 돌아가자 요셉이 큰 자루를 풀었어요. 대추야자가 손에서 손으로 넘어갔어요.'), LC('pyr', 2, '저는 집에서 뭐가 온 적이 없는데요. 저까지 받아도 됩니까?'), LC('pyr', 0, '이건 우리 모두한테 온 거래요. 아저씨도 한 줌 하세요.'), T('나이 든 일꾼은 대추야자 하나를 아주 오래 씹었어요.')]
    : [LC('pyr', 3, '총리님 손에서 빵을 받다니! 오늘은 돌이 덜 무겁겠습니다.', 'happy')])
    .concat([LC('pyr', 1, '빈 수레로 보내 드리면 안 되지요. 남쪽 마을은 아직도 돌멩이 두 개로 밀을 찧는다면서요. 남는 돌로 맷돌을 하나 깎아 두었습니다.')]), () => pop('맷돌을 실었어요', '수레로 남쪽 마을 어귀 깃발까지', 'star')); }); }
/* v61 교훈 · 열한 번째 집(말 없는 장면 둘). 고르기 전: 집마다 발 앞에 자루가 서 있고, 줄 끝의 아버지와 아이 앞에는 흙바닥뿐이에요. 고른 뒤: 그 아버지가 새 맷돌 앞에 꿇어앉아 첫 밀을 갈아요.
   자루와 맷돌은 그 자리에 그대로 남아요. */
let SACKS = null;
const southXY = () => { const q = crowdSpot('south'); if (!q) return null; const [x0, z0, a] = q[2]; return { a, at: (f, o) => [x0 + Math.sin(a) * f + Math.cos(a) * o, z0 + Math.cos(a) * f - Math.sin(a) * o] }; }, up = (q, h) => [q[0], hAt(q[0], q[1]) + h, q[1]];
function southStage() { const F = southXY(), p = P(), dad = Game.npc('eg_south3'), kid = Game.npc('eg_south4'); if (!F || !dad || !kid || !dad.vis || !(G.Cine && G.Cine.play)) return null; const put1 = (n, q, face) => { n.walk = n.wander = null; n.x = q[0]; n.z = q[1]; n.y = hAt(q[0], q[1]); n.face = n.homeFace = face; if (n.rig) n.rig.cut = 1; };
  return { F, p, dad, kid, put1, hero: () => { const H = F.at(3.5, 0.5); Game.teleport(H[0], H[1], F.a + Math.PI); p.emote = null; } }; }
const turnTo = (n, want, k) => { let d = want - n.face; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; n.face = n.homeFace = n.face + d * k; };
function lineFilm(done) { const Z = southStage(); SACKS = 1; if (!Z) { done && done(); return; } const { F, dad, kid, put1, hero } = Z, at = F.at, K = at(0.05, 2.15), D = at(-0.15, 1.35);
  const home = { cam: up(at(6.6, 1.5), 1.95), look: up(at(0.2, 0.5), 0.85), fov: 1.0 };
  sideFilm([
    { fn: () => { hero(); for (let i = 0; i < 5; i++) { const n = Game.npc('eg_south' + i); if (n) { n.talking = false; n.emote = null; n.act = null; } } put1(dad, D, F.a); put1(kid, K, F.a); }, cam: up(at(2.0, -5.0), 1.45), cam2: up(at(1.9, -4.3), 1.35), look: up(at(0.25, -0.2), 0.6), fov: 0.95, dur: 3.6, min: 1.2, cut: true, keepFrame: true },
    { cam: up(at(3.0, 1.75), 0.95), cam2: up(at(2.75, 1.75), 0.88), look: up(at(0, 1.75), 0.72), fov: 0.95, dur: 4.2, min: 1.5, cut: true, keepFrame: true, each: t => { if (t > 0.7 && t < 2.3) turnTo(kid, F.a - 1.15, 0.08); if (t > 2.5) turnTo(kid, F.a, 0.07); if (t > 1.6) turnTo(dad, F.a + 0.5, 0.05); } },
    { cam: up(at(0.35, 4.0), 1.12), cam2: up(at(0.38, 3.8), 1.1), look: up(at(0.85, -0.6), 0.35), fov: 0.85, dur: 2.8, min: 1.1, cut: true, keepFrame: true, fn: () => { kid.face = kid.homeFace = F.a - 0.9; } },
    Object.assign({ dur: 1.5, min: 0.6, cut: true, home: true, fn: () => { kid.face = kid.homeFace = F.a; dad.face = dad.homeFace = F.a; } }, home)
  ], () => done && done()); }
function quernFilm(done) { const Z = southStage(); if (!QRN) quernSpot(); SACKS = 2; if (!Z || !QRN) { done && done(); return; } const { F, dad, kid, put1, hero } = Z, a = QRN[2], qa = (f, o) => [QRN[0] + Math.sin(a) * f + Math.cos(a) * o, QRN[1] + Math.cos(a) * f - Math.sin(a) * o];
  const set = () => { hero(); for (const n of [dad, kid]) { n.talking = false; n.emote = null; } put1(dad, qa(-0.58, 0), a); dad.act = 'cr_grind'; const k = qa(-0.05, 0.74); put1(kid, k, Math.atan2(QRN[0] - k[0], QRN[1] - k[1])); };
  sideFilm([
    { fn: set, cam: up(qa(2.9, -0.1), 1.05), cam2: up(qa(2.6, -0.05), 0.95), look: up(qa(-0.2, 0.3), 0.55), fov: 0.95, dur: 3.8, min: 1.4, cut: true, keepFrame: true },
    { cam: up(qa(1.0, -0.62), 0.74), cam2: up(qa(0.95, -0.58), 0.7), look: up(qa(0.05, 0.03), 0.26), fov: 0.75, dur: 2.8, min: 1.1, cut: true, keepFrame: true },
    { cam: up(F.at(6.6, 1.5), 1.95), look: up(F.at(0.2, 0.8), 0.8), fov: 1.0, dur: 1.5, min: 0.6, cut: true, home: true }
  ], () => done && done()); }
function grainLine() { const end = () => quernFilm(() => say([LC('south', 0, '빈 수레로 가시면 안 되지요. 서쪽 마을은 나루가 끊겨서 소금이 떨어졌을 거예요. 이것 좀 그리로 보내 주세요.')], () => { E('grain').s = 6; G.UI.quest(); pop('세 마을을 다 돌았어요', '도성 곳간 서기 크눔호텝에게 돌아가요', 'star'); }));
  if (!Dp) { end(); return; }
  lineFilm(() => Dp.ask('dl_grain', 'eleven', [T('남쪽 마을 자루에는 열 집 몫이 들어 있었어요. 그런데 줄 끝에 열한 번째 집이 서 있었어요. 어제 막 이 마을에 온 사람들이에요.'), LC('south', 3, '저희는 괜찮습니다. 저희 몫이 없는 줄은 압니다. 아이가 줄을 보더니 자꾸 서 보자고 해서요.'), { n: '요셉', t: '(어떻게 할까?)' }],
    [{ t: '다 같이 조금씩 덜어서 열한 몫으로 나눠요', v: 'split' }, { t: '제 길양식을 보탤게요', v: 'own' }],
    v => { if (v === 'split') mg('rhythm', { title: '한 줌씩 덜기', hint: '집집마다 자루를 열어요. 박자에 맞춰 한 줌씩 덜어 새 자루에 담아요.', need: 6, beats: 10, btn: '한 줌' }, () => say([T('첫 집이 한 줌을 덜자 둘째 집은 두 줌을 덜었어요. 할머니는 아예 바가지로 퍼 담았어요.'), T('다 나누고 보니 열한 번째 자루가 제일 무거웠어요.'), LC('south', 4, '아빠, 우리 줄 서기를 잘했지?', 'happy')], end));
      else { if (!(G.Fit && G.Fit.give)) P().emote = { k: 'gather', t: 0, dur: 1.4 }; else G.Fit.give(1.4); sfx('pickup'); setTimeout(() => { P().emote = null; say([T('요셉은 수레에서 제 빵과 곡식 주머니를 내려 맨 끝 집에 건넸어요.'), LC('south', 0, '그럼 총리님은 뭘 드시고요?'), T('할머니는 혀를 차며 집으로 들어가더니 냄비째 들고 나왔어요. 조금 뒤에는 냄비가 네 개가 되어 있었어요.'), LC('south', 2, '제 것부터 드세요. 콩죽은 식으면 맛이 없어요!', 'happy')], end); }, 1300); } })); }
if (Dp) {
  Dp.after('dl_grain', { who: 'dlClerk', days: 4, hail: '총리님! 장부에 적을 수가 없는 일이 생겼습니다!',
    lines: r => ['세 마을이 저를 빼고 자기들끼리 장을 열었습니다. 나루 곁에서, 열흘에 한 번씩이요. 은도 안 받고 저울도 안 씁니다. 그냥 바꿉니다!', '이걸 어떻게 적어야 하나 보러 갔는데요…', r.west === 'each' ? '이푸라는 젊은이가 어머니를 만나고 있었습니다. 어머니가 반갑다는 말도 안 하고 귀부터 잡아 보시더군요. 접혔나, 안 접혔나.' : r.west === 'one' ? '대추야자 자루 하나를 한가운데 두고 아무나 집어 먹더군요. 누구 거냐고 물었더니 다들 저를 이상하게 봤습니다.' : '소금 옆에 맷돌, 맷돌 옆에 대추야자. 줄도 칸도 없는데 싸우는 사람이 없더군요.', '…저도 양파를 한 단 샀습니다. 장부에는 안 적었어요. 붓을 잡은 뒤로 처음입니다. 하나 드시겠습니까?'],
    gift: { onion: 2 }, tale: '얼마 뒤 세 마을은 나루 곁에서 열흘에 한 번 장을 열기 시작했어요. 곳간 서기 크눔호텝도 양파를 한 단 샀는데, 장부에는 적지 않았대요.' });
  Dp.word('dl_grain', ['west'], r => ({ adult: [r.west === 'one' ? '그 큰 자루요, 텅 비어서 돌아왔어요. 바닥에 고맙다고 대추야자 씨로 동그라미를 그려 놨더라고요.' : '피라미드 마을에 간 우리 막내가 답을 보냈어요. 글자는 모르니까 대추야자 씨로요. 열한 개면 잘 있다는 뜻이래요.', '나루가 이어지니까 소금이 제일 먼저 건너왔어요. 그날 저녁엔 온 동네 국이 짰지요.'], kid: '나루 판자를 밟으면 쿵쾅쿵쾅 소리가 나요! 벌써 열두 번 건넜어요!' }));
  Dp.word('dl_grain', ['pyr'], r => ({ adult: ['석수 반장님이 요새 틈만 나면 맷돌을 깎아요. 남쪽 마을에서 하나 더 부탁했거든요.', r.west === 'one' ? '집에서 아무것도 안 오는 사람이 저 하나인 줄 알았는데요, 그날 보니까 넷이나 됐어요. 이제 넷이 같이 앉아요.' : '그날 총리님이 이름을 부르셨잖아요. 여기서는 다들 번호로 불려요. 이름을 들으니까 좀 이상하더라고요. 좋아서요.'], kid: '수레에서 대추야자 냄새가 났어요! 저는 씨를 하나 얻어서 심었어요. 언제 나와요?' }));
  Dp.word('dl_grain', ['south'], r => ({ adult: [r.eleven === 'own' ? '총리님, 그날 그 냄비들 다 드셨어요? 제 건 콩죽이었어요. 제일 큰 냄비요.' : '그날 저도 한 줌 덜었는데요, 집에 와서 보니까 자루가 하나도 안 줄어 있더라고요. 이상하지요?', '마을 어귀 맷돌이 누구 거냐고요? 먼저 온 사람 거예요. 요즘은 새벽부터 줄을 서요.'], kid: '맷돌을 돌리면 고소한 냄새가 나요! 저 열 바퀴나 돌렸어요!' }));
  Dp.tale('dl_grain', r => '무너진 나루를 잇고, 곡식 세 자루를 싣고 세 마을을 돌았어요. ' + (r.west === 'each' ? '서쪽 마을 사람들이 맡긴 꾸러미 열하나는 이름을 하나씩 불러 전했어요. ' : r.west === 'one' ? '서쪽 마을 사람들이 맡긴 대추야자는 큰 자루 하나에 모아, 집에서 아무것도 안 오는 일꾼까지 다 같이 나눴어요. ' : '') + (r.eleven === 'split' ? '남쪽 마을에서는 열 집이 한 줌씩 덜어 어제 온 열한 번째 집 몫을 만들었어요. ' : r.eleven === 'own' ? '남쪽 마을에서는 어제 온 열한 번째 집에 요셉이 길양식을 내어 주었고, 대신 냄비 네 개를 받았어요. ' : '') + '가는 곳마다 빈 수레에 무언가가 실렸어요. 대추야자, 맷돌, 소금이요.');
  const fair = s => { const h = ((s.flags.dep || {}).dl_grain || {}).heard; return !!(h && h['1'] !== undefined); }, open = s => fair(s) && s.time % 24 > 7 && s.time % 24 < 17.5;
  EP.npcs.push({ id: 'egFairA', name: '서쪽 마을 아낙', look: folkLook('west', 1, 0, 0), x: FAIR[0] - 1.7, z: FAIR[1] - 1.5, face: 0.3, talkR: 2.4, noBond: true, show: open, chat: ['소금이랑 대추야자랑 바꿔요. 맛부터 보세요, 총리님.', '살 게 없어도 와요. 얼굴 보러요.', '나루가 끊겼던 열흘이 제일 길었어요. 강 건너가 그렇게 먼 줄 몰랐지 뭐예요.'] },
    { id: 'egFairB', name: '남쪽 마을 할머니', look: folkLook('south', 1, 0, 0), x: FAIR[0] + 1.9, z: FAIR[1] - 1.5, face: -0.3, talkR: 2.4, noBond: true, show: open, chat: ['맷돌이 생기고부터는 하루가 길어졌어요. 밀 찧느라 해 넘기던 걸 반나절이면 끝내거든요.', '은은 안 받아요. 은은 못 먹잖아요.', '저 곳간 서기 양반이 또 왔네요. 살 것도 없다면서 양파 앞에 한참 서 있어요.'] });
  G.FairOn = fair;
}

// ------------------------------------------------------------------ ⑤ 헤티의 낚시 · ⑥ 이네트의 땔감 · ⑦ 사부의 돌 깨기
const BANK = [-88.6, -40.6], MUD = [-84.5, -43], DEADT = [7, -27], INETO = G.BakeYard ? [G.BakeYard.x - 1.32, G.BakeYard.z - 2.624] : [-10.5, -54.6], BOULDER = [-1.7, -70.4], SABUK = [-9.7, -72.6];
/* 분위기 · 웃김(⑤): 물멀미하는 어부 아들, 손목을 치고 가는 고기, 미끼만 빼 먹는 그놈. 헤티는 끝까지 진지해요. */
/* v58m ⑤ 한 번도 물에 들어간 적 없는 낚싯대: 물멀미를 하는 아들 몫이었어요. 첫 고기를 놓아주던 아버지의 버릇을 헤티는 아직 다 알지 못해요. */
const firstFree = () => chose('l_fish', 'first') === 'free';
if (QS.l_fish) { const q0 = QS.l_fish; QS.l_fish = Object.assign({}, q0, { desc: '어부 헤티에게 나일 강에서 고기 낚는 법을 배워요.',
    offer: ['총리님, 나일 강 고기 맛을 아십니까? 직접 낚은 고기는 더 답니다.', '낚시는 손보다 엉덩이로 하는 겁니다. 미끼를 캐고, 새벽까지 앉아 있고, 물때를 기다리는 거지요. 제가 다 보여 드리겠습니다.', '낚싯대는 이걸 쓰세요. 새 겁니다. 한 번도 물에 들어간 적이 없어요. …왜 새것이냐고요? 가면서 말씀드리지요.'],
    start(s) { if (q0.start) q0.start(s); E('fish').s = 0; if (Dp) { const r = Dp.rec('l_fish'); delete r.first; } walkWith('ct_fish', true); },
    obj: stageObj('fish', [['강가 진흙에서 미끼 캐기 (헤티와 함께)', 1], ['새벽까지 강가에서 기다리기', 2], ['물때를 기다려 한 마리 낚기', 3], [() => { const v = chose('l_fish', 'first'); return v === 'free' ? '첫 고기를 강에 놓아주기' : v === 'eat' ? '헤티와 고기 손질하기' : '첫 고기를 어떻게 할지 정하기'; }, 4]]),
    loc: () => { const k = E('fish').s | 0; return k === 0 ? { x: MUD[0], z: MUD[1] } : k < 4 ? { x: BANK[0], z: BANK[1] } : 'npc:ct_fish'; },
    prog: () => ['서쪽 강가로 가시지요. 진흙 속에 미끼가 있습니다.', '고기는 새벽에 입을 엽니다. 강가에 앉아 기다립시다.', '찌가 톡톡거릴 땐 참으세요. 쑥 들어가면 그때입니다.', '총리님 첫 고기입니다. 어떻게 할지는 총리님이 정하세요.', '허허, 다 배우셨습니다!'][Math.min(4, E('fish').s | 0)],
    obj0: q0.obj, done: () => [L('ct_fish', '그 낚싯대는 이제 총리님 겁니다. 아들 녀석도 좋아할 거예요. “드디어 물에 들어갔네” 하겠지요.'), L('ct_fish', '나일 강이 늘 넉넉하기를 빕니다.', 'happy')], finish() { sendHome('ct_fish'); } }); }
function fishBait() { mg('count', { title: '미끼 캐기', hint: '물가 진흙을 손가락으로 헤집어 지렁이를 찾아요.', need: 4, btn: '진흙 파기', onPress: () => sfx('rustle', { vol: 0.4 }) }, () => { E('fish').s = 1; G.UI.quest(); say([L('ct_fish', '좋은 미끼입니다. 고기는 새벽에 입을 열어요. 이제 앉아서 기다립시다.')]); }); }
function fishDawn() { const f = E('fish'); WT = null; waitAt(BANK, 6, 12, Math.max(1, ((29 - (S().time % 30)) + 30) % 30), () => { f.s = 2; f.f0 = S().stats.fish || 0; f.had = Object.assign({}, S().hero.fish); G.UI.quest(); say([T('강 위로 물안개가 피어올라요. 새벽이에요.'), L('ct_fish', '자, 던지세요. 찌가 톡톡거릴 땐 참고, 쑥 들어가면 그때입니다.')]); }, 29.2, { who: 'ct_fish', see: [-98, -40.6],
    mid: () => say([L('ct_fish', '저희 아버지는 그날 첫 고기를 꼭 놓아주셨습니다. 강에 인사하는 거라고요.'), L('ct_fish', '저는 그게 늘 아까웠어요. 배는 고픈데 제일 먼저 문 놈을 보내니까요. 지금도 잘 모르겠습니다. 그게 인사였는지, 고집이었는지.')]) }); WT.key = 'fish'; toast('헤티와 강가에 앉아 새벽을 기다려요'); }
/* v58t 웃김 · 첫 고기는 가만있지 않아요: 갈대 위에서 퍼덕이다 잠잠해지고, 헤티가 들여다보는 순간 뛰어올라 뺨을 치고 떨어져요. 헤티는 끝까지 진지해요.
   (손목을 치고 가는 놓아주기의 마지막 글이 이 장난을 한 번 더 받아요.) 고기는 고를 때까지 갈대 위에 그대로 있어요. */
let FLOP = null;
function fishFilm(done) { const p = P(), n = Game.npc('ct_fish'); if (!(G.Cine && G.Cine.play) || !n || !n.vis) { done && done(); return; }
  let dx = n.x - p.x, dz = n.z - p.z, L = Math.hypot(dx, dz) || 1; if (L < 0.2) { dx = Math.sin(p.face); dz = Math.cos(p.face); L = 1; } const ux = dx / L, uz = dz / L, vx = uz, vz = -ux, far = L > 2.3 || L < 1.1;
  const hx = far ? p.x + ux * 1.6 : n.x, hz = far ? p.z + uz * 1.6 : n.z, mx = p.x + (hx - p.x) * 0.5, mz = p.z + (hz - p.z) * 0.5, y = (x, z, up) => [x, hAt(x, z) + up, z];
  /* the camera stands on the side where the ground is higher (the land side), never in the river */
  const sd = hAt(mx + vx * 2.6, mz + vz * 2.6) >= hAt(mx - vx * 2.6, mz - vz * 2.6) ? 1 : -1, cx = vx * sd, cz = vz * sd, fx = mx + cx * 0.32, fz = mz + cz * 0.32, gy = hAt(fx, fz); /* (the fish lies a little to the camera's side of the line between the two men, so that neither hides it) */
  const F = FLOP = { x: fx, y: gy + 0.05, z: fz, ry: 0.6, rz: Math.PI / 2, rx: 0 }, flop = (t, k) => { const h = Math.abs(Math.sin(t * 8.5)) * 0.11 * k; F.x = fx; F.z = fz; F.y = gy + 0.05 + h; F.rz = Math.PI / 2 + Math.sin(t * 8.5) * 0.5 * k; F.ry = 0.6 + Math.sin(t * 2.1) * 0.5 * k; };
  const head = () => { const w = n.rig && n.rig.world && G.HBI ? n.rig.world[G.HBI.head] : null; return w ? [w[12], w[13] + 0.02, w[14]] : [hx, hAt(hx, hz) + 1.0, hz]; }; let hit = 0, tick = 0;
  sideFilm([
    { fn: () => { if (far) { n.walk = null; Game.npcFollow && Game.npcFollow('ct_fish', false); n.x = hx; n.z = hz; if (n.rig) n.rig.cut = 1; } n.talking = false; n.emote = null; n.act = null; n.face = n.homeFace = Math.atan2(fx - n.x, fz - n.z); p.face = Math.atan2(fx - p.x, fz - p.z); p.emote = null; sfx('splash', { vol: 0.35, pitch: 1.5 }); },
      cam: y(fx + cx * 1.15 - ux * 0.1, fz + cz * 1.15 - uz * 0.1, 0.34), cam2: y(fx + cx * 1.0 - ux * 0.1, fz + cz * 1.0 - uz * 0.1, 0.3), look: [fx, gy + 0.1, fz], fov: 0.62, dur: 2.6, min: 1, cut: true, keepFrame: true,
      each: t => { flop(t, 1); if (t > tick) { tick = t + 0.37; sfx('pickup', { vol: 0.22, pitch: 1.7 }); } } },
    { fn: () => { n.talking = true; /* (so that his trade, knotting a net, does not take over his hands: js/craft.js) */ n.act = 'gather'; tick = 0; }, cam: y(p.x - ux * 1.35 + cx * 0.8, p.z - uz * 1.35 + cz * 0.8, 1.6), cam2: y(p.x - ux * 1.15 + cx * 0.75, p.z - uz * 1.15 + cz * 0.75, 1.55), look: [fx + ux * 0.35, gy + 0.5, fz + uz * 0.35], fov: 0.7, dur: 3.2, /* (a phone is upright: two people side by side do not fit, so past his shoulder, along the line) */ min: 1.2, cut: true, keepFrame: true,
      each: t => flop(t, Math.max(0, 1 - t / 1.1)) /* (it goes still: the beat) */ },
    { fn: () => { hit = 0; }, cam: y(hx + cx * 2.3 - ux * 0.5, hz + cz * 2.3 - uz * 0.5, 1.15), look: () => { const h = head(); return [h[0] - ux * 0.1, h[1] - 0.1, h[2] - uz * 0.1]; }, fov: 0.6, dur: 2.8, min: 1.2, cut: true, keepFrame: true,
      each: t => { const h = head(), t0 = 0.55, fl = 0.3; if (t < t0) { flop(t, 0); return; }
        if (t < t0 + fl) { const k = (t - t0) / fl; F.x = fx + (h[0] - ux * 0.16 - fx) * k; F.z = fz + (h[2] - uz * 0.16 - fz) * k; F.y = gy + 0.05 + (h[1] - gy - 0.05) * (1 - (1 - k) * (1 - k)); F.rz = Math.PI / 2 + k * 5; F.ry = 0.6 + k * 2; return; }
        if (!hit) { hit = 1; sfx('pickup', { vol: 0.8, pitch: 0.7 }); sfx('splash', { vol: 0.3, pitch: 1.8 }); n.talking = false; n.act = null; n.emote = { k: 'surprise', t: 0, dur: 1.5 }; F.hx = F.x; F.hy = F.y; F.hz = F.z; }
        const k = Math.min(1, (t - t0 - fl) / 0.5); F.x = F.hx + (fx - ux * 0.25 - F.hx) * k; F.z = F.hz + (fz - uz * 0.25 - F.hz) * k; F.y = F.hy + (gy + 0.05 - F.hy) * k * k; F.rz = Math.PI / 2 + 5 + k * 4; if (k >= 1) { F.rz = Math.PI / 2; F.fx2 = 1; } } },
    { fn: () => { n.talking = false; n.emote = null; n.act = null; tick = 0; }, /* v61 low, behind the fish: it lies large in front and he stands solemn above it (from a man's height the grass hid it) */ cam: y(fx - ux * 1.5 + cx * 0.62, fz - uz * 1.5 + cz * 0.62, 0.66), cam2: y(fx - ux * 1.42 + cx * 0.6, fz - uz * 1.42 + cz * 0.6, 0.62), look: () => { const h = head(); return [fx * 0.3 + h[0] * 0.7, gy + 0.43, fz * 0.3 + h[2] * 0.7]; }, fov: 1.27, dur: 2.8, min: 1, cut: true, keepFrame: true,
      each: t => { const k = t > 1.5 && t < 1.9 ? 1 : 0, bx = fx - ux * 0.25, bz = fz - uz * 0.25; F.x = bx; F.z = bz; F.y = gy + 0.05 + Math.abs(Math.sin((t - 1.5) * 8)) * 0.09 * k; F.rz = Math.PI / 2 + Math.sin((t - 1.5) * 8) * 0.4 * k; if (k && !tick) { tick = 1; sfx('pickup', { vol: 0.22, pitch: 1.7 }); } } },
    { cam: y(p.x - ux * 2.3 + cx * 1.25, p.z - uz * 2.3 + cz * 1.25, 1.75), look: [fx + ux * 0.5, gy + 0.85, fz + uz * 0.5], fov: 0.8, dur: 1.4, min: 0.6, home: true }
  ], () => { n.talking = false; if (n.act === 'gather') n.act = null; F.y = gy + 0.05; F.rz = Math.PI / 2; done && done(); }); }
function fishFirst() { const act = v => { FLOP = null; if (v === 'free') fishFree(); else fishClean(); }; const v0 = chose('l_fish', 'first'); if (v0 || !Dp) { act(v0); return; }
  fishFilm(() => Dp.ask('l_fish', 'first', [L('ct_fish', '…힘이 좋습니다.'), L('ct_fish', '총리님 첫 고기입니다. 제 아버지라면 놓아주셨을 거고, 저라면 구웠을 겁니다. 총리님 고기니까 총리님이 정하세요.'), { n: '요셉', t: '(어떻게 할까?)' }],
    [{ t: '첫 고기는 강에 돌려보내요', v: 'free', r: [L('ct_fish', '…예. 두 손으로요. 물살 쪽으로 머리를 두고, 제 힘으로 갈 때까지 받치고 있어야 합니다.')] },
     { t: '손질해서 같이 구워 먹어요', v: 'eat', r: [L('ct_fish', '허허, 그렇지요! 밤새 앉아 있었더니 배가 고파 죽겠습니다. 칼은 이렇게 쥐세요.', 'happy')] }], act)); }
function fishEnd() { E('fish').s = 4; walkWith('ct_fish', false); standAt('ct_fish', [BANK[0] + 2, BANK[1] - 1.4], -1.2); G.UI.quest(); }
function fishFree() { mg('balance', { title: '강에 놓아주기', hint: '두 손으로 받쳐 물살 쪽으로 머리를 두고, 숨이 돌아올 때까지 가운데를 지켜요.', dur: 7 }, () => { const had = E('fish').had || {}, now = S().hero.fish || {}, k = Object.keys(now).find(q => (now[q] | 0) > (had[q] | 0) && Game.inv(q) > 0); if (k) Game.take(k, 1); sfx('splash', { vol: 0.6 }); fishEnd();
    say([T('손바닥 안에서 아가미가 세 번 열렸다 닫혔어요. 그러고는 꼬리로 손목을 탁 치고 사라졌어요.'), L('ct_fish', '…인사 맞네요. 이제야 알겠습니다.', 'tender'), T('두 번째 고기는 헤티가 낚았어요. 둘이서 반씩 구워 먹었어요.')]); }); }
function fishClean() { mg('rhythm', { title: '고기 손질하기', hint: '박자에 맞춰 비늘을 긁고, 배를 갈라 손질해요. 헤티가 칼 쥐는 법을 알려 줘요.', need: 6, beats: 10, btn: '긁기' }, () => { sfx('craft'); fishEnd();
    say([T('갓 구운 고기를 둘이서 반씩 나눴어요. 껍질은 바삭하고 속에서는 김이 올랐어요.'), L('ct_fish', '아버지가 보셨으면 혀를 차셨겠지요. 그러고는 가시 많은 쪽을 달라고 하셨을 겁니다. 늘 그쪽을 드셨거든요.', 'tender')]); }); }
if (Dp) {
  Dp.way('l_fish', { who: 'ct_fish', name: '헤티', stage: () => E('fish').s | 0, lines: {
    0: ['이 낚싯대는 아들 녀석 주려고 깎은 겁니다. 열두 살 되던 해에요.', '그런데 이 녀석이 물멀미를 합니다. 어부 아들이요. 강가에 서기만 해도 얼굴이 파래져요.', '지금은 성읍에서 문짝을 짭니다. 솜씨가 좋대요. 문짝은 안 흔들리니까요.'] } });
  Dp.after('l_fish', { who: 'ct_fish', days: 3, hail: '총리님, 제 아들이 왔습니다!',
    lines: r => ['총리님이 그 낚싯대를 쓰신다고 했더니 아들이 찾아왔습니다. 손볼 데가 없나 보겠다고요.', '물가에서 열 걸음 떨어진 데 앉아서 찌를 깎습니다. 열한 걸음이면 심심하고, 아홉 걸음이면 멀미가 난대요.', r.first === 'free' ? '그날 놓아주신 놈 말입니다. 꼬리에 흰 점이 있었지요? 어제 또 왔습니다. 미끼만 쏙 빼 먹고 갔어요. 인사는 무슨.' : '같이 고기를 구워 먹었는데, 제가 가시 많은 쪽을 집었더니 이 녀석이 그러더군요. “아버지도 할아버지처럼 하시네요.”', '아들이 깎은 찌는 얼마나 반듯한지 물 위에서 꼼짝도 안 합니다. 찌가 움직여야 하는데 말이지요. 그래도 저는 그것만 씁니다.'],
    gift: { roastfish: 2 }, tale: '며칠 뒤 헤티의 아들이 찾아왔어요. 물가에서 꼭 열 걸음 떨어진 데 앉아 아버지의 찌를 깎아요.' });
  Dp.word('l_fish', ['city'], r => ({ adult: [r.first === 'free' ? '어부 헤티가 요즘 첫 고기를 놓아줘요. 아깝지 않냐고 했더니 인사하는 거래요. 고기한테 인사하는 사람은 처음 봤어요.' : '어부 헤티가 총리님 고기 굽는 솜씨 이야기를 온 장터에 하고 다녀요. 껍질이 바삭했다고요.', '헤티네 아들이 강가에 앉아 있더라고요. 물은 절대 안 봐요. 등을 딱 돌리고요.', '어부 헤티가 고기한테 뺨을 맞았대요. 서른 해 만에 처음이라나요. 본인은 인사를 받은 거라고 우겨요.'], kid: '헤티 아저씨네 형은 강을 보면 얼굴이 파래져요. 물고기보다 더 파래요!' }));
  Dp.tale('l_fish', r => '어부 헤티와 강가에서 하룻밤을 새우고 새벽에 첫 고기를 낚았어요. 헤티가 내준 낚싯대는 물멀미를 하는 아들 몫으로 깎아 둔, 한 번도 물에 들어간 적 없는 낚싯대였어요. ' + (r.first === 'free' ? '첫 고기는 헤티의 아버지가 하던 대로 강에 놓아주었어요. 고기는 꼬리로 손목을 탁 치고 갔어요.' : '첫 고기는 둘이서 반씩 구워 먹었어요. 가시 많은 쪽은 헤티가 가져갔어요.'));
  EP.npcs.push({ id: 'efSon', name: '헤티의 아들', look: Object.assign({}, folkLook('city', 0, 0, 0), { bottom: 0xc8b890, top: 0xd8c8a0 }), x: -83.6, z: -38.2, face: 1.5, act: 'sitg', talkR: 2.4, noBond: true, show: s => { const h = ((s.flags.dep || {}).l_fish || {}).heard, t = s.time % 24; return !!(h && h['1'] !== undefined) && t > 5.5 && t < 18.5; },
    chat: ['강은 등지고 앉으면 괜찮아요. 소리만 들으면 좋거든요.', '찌는요, 문짝보다 어려워요. 문은 가만히 있으라고 만드는데 이건 움직이라고 만드는 거잖아요.', '아버지는 고기를 기다리고, 저는 아버지를 기다리고. 그러다 보면 해가 져요.'] });
}
/* 분위기 · 감동(⑥): 도끼를 든 손이 멈추는 한순간. 구멍 속의 눈 넷, 소리 없는 밤의 날개. */
/* v58m ⑥ 벨 나무에는 새끼 올빼미 둘이 살고 있었어요. 이네트가 마른 나무만 때는 데에는 까닭이 있고요(뒷집 할머니의 기침). */
const nestStay = () => chose('l_axe', 'nest') === 'stay', nestMove = () => chose('l_axe', 'nest') === 'move';
const NESTH = 1.25, NESTW = G.BakeYard ? [G.BakeYard.x + 0.55, G.BakeYard.z + G.BakeYard.depth / 2 - 0.31] : [-10, -56]; /* the gap in the bread yard's back wall, between the oven and the table (v58p: it hung in the air on the open side of the yard; the wall is on the other side) */
if (QS.l_axe) { const q0 = QS.l_axe; QS.l_axe = Object.assign({}, q0, { desc: '빵 굽는 여인 이네트의 화덕에 땔 마른 나무를 구해요.',
    offer: ['총리님, 화덕 땔감이 다 떨어졌어요. 빵은 구워야 하는데요.', '아무 나무나 때면 연기가 나요. 바로 뒷집 할머니가 기침을 하셔서, 저는 꼭 바싹 마른 나무만 써요.', '손도끼부터 만들어 주세요. 가지 둘, 돌 셋이면 모닥불 곁에서 금방 만들어요. 그다음엔 벨 나무를 잘 골라야 하고요.'],
    start(s) { if (q0.start) q0.start(s); const f = E('axe'); f.s = 0; f.put = 0; if (Dp) { const r = Dp.rec('l_axe'); delete r.nest; } },
    obj: [{ t: '손도끼 만들기 (가지 2 · 돌 3 · 모닥불 곁)', ok: s => !!s.tools.axe }].concat(stageObj('axe', [['벨 나무 고르기 (도성 밖 마른 아카시아)', 1], [() => nestStay() ? '마른 나무 밑에서 떨어진 가지 모으기' : '그 나무를 손도끼로 베기', 2], [() => nestMove() ? '담 구멍에 둥지를 넣어 주고 장작 쪼개기' : '이네트 화덕 곁에서 장작 쪼개기', 3], ['볕에 널어 반나절 말리기', 5]])),
    loc: s => { const k = E('axe').s | 0; if (!S().tools.axe) return null; return k <= 1 ? { x: DEADT[0], z: DEADT[1] } : k <= 4 ? { x: INETO[0], z: INETO[1] } : 'npc:ct_bak'; },
    take: undefined, prog: () => ['손도끼가 있으면 도성 밖 마른 아카시아로 가 보세요. 빵마당을 나서서 동쪽이에요.', nestStay() ? '떨어진 가지면 돼요. 굵은 걸로요!' : '그 나무예요. 마른 나무가 잘 타요.', nestMove() && !E('axe').put ? '올빼미요? 어머, 거기 담 구멍이 비었어요. 얼른 넣어 주세요!' : '나무를 화덕 곁으로 가져와 쪼개 주세요.', '장작을 볕에 널어 반나절 말려야 연기가 안 나요.', '거의 말랐어요. 조금만 더요.', '바싹 말랐어요!'][Math.min(5, E('axe').s | 0)],
    done: () => [L('ct_bak', '바싹 말랐네요! 보세요, 연기가 실처럼 가늘어요.', 'happy'), nestStay() ? L('ct_bak', '그 나무에 올빼미가 살았다고요? …안 베길 잘하셨어요. 저희 어머니가 그러셨거든요. 올빼미 사는 동네는 쥐가 빵을 못 먹는다고.') : nestMove() ? L('ct_bak', '담 구멍 애들은 하루 종일 자요. 제가 반죽을 치면 한쪽 눈만 뜨고 봐요. 시끄럽다는 거지요, 뭐.') : L('ct_bak', '덕분에 뒷집 할머니도 오늘은 창을 열어 두셨어요.'), L('ct_bak', '갓 구운 거 드세요. 뜨거우니까 반으로 갈라서요.')], reward: q0.reward }); }
/* v58p 감동 · 도끼를 든 손이 멈춰요: 말 없는 짧은 영화. 나무 구멍 속의 눈 넷. */
function hollowFilm(done) { const p = P(), a = 0.4, dx = Math.sin(a), dz = Math.cos(a), px = Math.cos(a), pz = -Math.sin(a), y0 = hAt(DEADT[0], DEADT[1]);
  const q = (d, s, up) => [DEADT[0] + dx * d + px * s, y0 + up, DEADT[1] + dz * d + pz * s], hole = q(0.22, 0, 1.38), Jq = q(1.6, 0, 0); /* (d: out from the hollow's side of the trunk · s: sideways) */
  const stage = () => { p.emote = null; Game.teleport(Jq[0], Jq[2], Math.atan2(-dx, -dz)); try { Game.hold && Game.hold('axe', true); } catch (e) { } p.cpose = { k: 'swing', t: 0, dur: 9, hold: false }; };
  const end = () => { p.cpose = null; done && done(); };
  if (!(G.Cine && G.Cine.play)) { end(); return; }
  sideFilm([
    { cam: q(4.1, -1.15, 0.85), cam2: q(3.8, -1.05, 0.85), look: q(0, 0, 1.75), fov: 0.95, dur: 3.0, min: 1.2, keepFrame: true, fn: stage },
    { cam: q(0.98, 0.36, 1.5), cam2: q(0.9, 0.3, 1.48), look: hole, fov: 0.85, dur: 2.8, min: 1.2, cut: true, keepFrame: true, sfx: ['coo', { vol: 0.3 }] },
    { cam: q(0.55, -0.55, 1.72), cam2: q(0.6, -0.5, 1.7), look: () => [p.x, y0 + 1.6, p.z], fov: 0.7, dur: 2.6, min: 1.0, cut: true, keepFrame: true, fn: () => { p.cpose = null; } },
    { cam: q(0.9, 0.3, 1.48), cam2: q(0.74, 0.22, 1.45), look: hole, fov: 0.8, dur: 3.0, min: 1.2, cut: true, keepFrame: true },
    { cam: q(3.8, -1.05, 0.85), look: q(0, 0, 1.75), fov: 0.95, dur: 2.2, min: 0.8, cut: true, home: true, fn: () => { p.cpose = null; } }
  ], end); }
function axePick() { const go = () => ask('어느 나무를 벨까?', ['죽어서 마른 아카시아', ''], [['열매가 달린 무화과나무', '이웃이 열매를 따 먹는 나무예요. 베면 안 돼요.'], ['물가의 푸른 버드나무', '물을 머금은 나무는 연기만 나고 잘 안 타요.']],
    () => { const next = () => { E('axe').s = 1; G.UI.quest(); toast(nestStay() ? '마른 나무 밑을 돌며 떨어진 가지를 모아요' : '마른 아카시아예요 · 손도끼로 베어요'); }; if (!Dp) { next(); return; }
      hollowFilm(() => Dp.ask('l_axe', 'nest', [T('빵은 구워야 하고, 뒷집 할머니는 기침을 해요.'), { n: '요셉', t: '(어떻게 할까?)' }],
        [{ t: '나무는 그대로 두고, 떨어진 가지만 모아요', v: 'stay', r: [T('마른 나무 밑에는 바람에 꺾인 굵은 가지가 꽤 있었어요. 허리를 여러 번 굽혀야 하지만, 화덕 하나 데우기에는 모자라지 않아요.')] },
         { t: '둥지를 빵마당 담 구멍으로 옮기고 나무를 베요', v: 'move', r: [T('요셉은 새끼들을 마른풀째 바구니에 옮겨 나무 그늘에 내려놓았어요. 부리를 딱딱거렸지만 깨물지는 않았어요.'), T('빵마당 뒷담에는 벽돌 하나가 빠진 따뜻한 구멍이 있어요. 나무를 벤 다음 거기로 데려가요.')] }], next)); }, () => go()); go(); }
function axeTwigs() { mg('count', { title: '떨어진 가지 모으기', hint: '마른 나무 밑을 돌며 바람에 꺾인 굵은 가지를 주워요. 올빼미 둘이 고개를 돌려 가며 구경해요.', need: 7, btn: '줍기', onPress: () => sfx('rustle', { vol: 0.4 }) }, () => { Game.give('wood', 1, true); E('axe').s = 2; G.UI.quest(); pop('굵은 가지를 한 아름 모았어요', '이네트 화덕 곁으로 가져가 쪼개요', 'star'); }); }
function axeNest() { mg('balance', { title: '둥지 옮기기', hint: '바구니를 기울이지 않게 가운데를 지키며, 담 구멍에 마른풀째 밀어 넣어요.', dur: 7 }, () => { E('axe').put = 1; setLoad(null); sfx('rustle', { vol: 0.5 }); G.UI.quest(); say([T('새끼들은 구멍 속에서 한 바퀴 돌더니 서로 어깨를 기댔어요. 화덕에서 데워진 벽돌이 따뜻했어요.'), T('저녁이 되면 어미가 울음소리를 듣고 찾아올 거예요.')]); }); }
/* 장작 패는 자리와 네 그림(넓게 · 모탕 · 얼굴 · 반대쪽): 몸과 모탕이 함께 들어와요 */
function SPLITAT() { const x = INETO[0], z = INETO[1] - 1.1, f = Math.PI, y = hAt(x, z), pt = (a, d, h, s) => [x + Math.sin(f + a) * d, y + h, z - (s || 0) + Math.cos(f + a) * d];
  const shot = (a, d, h, lh, s, fov) => [pt(a, d, h, s), pt(0, 0, lh, s), pt(a * 0.9, d * 0.93, h, s), pt(0, 0, lh, s), fov];
  return { x, z, f, stay: 1, cams: [shot(0.8, 3.7, 1.35, 0.82, 0.62, 0.76), shot(0.7, 2.3, 1.25, 0.66, 0.9, 0.66), shot(0.4, 2.1, 1.35, 1.3, 0.1, 0.55), shot(-0.75, 3.4, 1.15, 0.8, 0.65, 0.76)] }; }
function axeSplit() { mg('rhythm', { title: '장작 쪼개기', hint: '도끼날이 줄에 닿을 때 내리쳐 통나무를 장작으로 쪼개요.', need: 6, beats: 10, btn: '내리치기', at: G.BakeYard ? SPLITAT() : undefined /* (화덕을 등지고 서요: 마주 서면 화덕 벽이 모탕과 렌즈 사이에 들었어요) */ }, () => { const f = E('axe'); f.s = 3; Game.take && Game.take('wood', 1); sfx('thud'); G.UI.quest(); bub('ct_bak', '이제 볕에 널어요!'); }); }
function axeDry() { P().emote = { k: 'gather', t: 0, dur: 1.9 }; sfx('rustle'); setTimeout(axeDry1, 950); }
function axeDry1() { const f = E('axe'); f.s = 4; f.t0 = absT(); G.UI.quest(); toast('장작을 볕에 널었어요 · 반나절 지나면 말라요 · 그동안 다른 일을 해도 돼요'); }
if (Dp) {
  Dp.after('l_axe', { who: 'ct_bak', days: 2, hail: '총리님, 우리 집 쥐 이야기 들으셨어요?',
    lines: r => (r.nest === 'move' ? ['밀가루 자루를 쏠던 쥐가 싹 없어졌어요. 담 구멍에서 밤마다 쉭 하고 나가더라고요.', '새끼들이 벌써 제 어깨에 앉으려고 해요. 발톱이 얼마나 따가운지! 어깨에 헝겊을 두르고 일한다니까요.'] : ['밀가루 자루를 쏠던 쥐가 싹 없어졌어요. 밤마다 그 마른 나무에서 뭐가 날아온대요.', '어젯밤에 저도 봤어요. 소리가 하나도 안 나요. 눈만 둥그렇게 지나가더라고요. 얼마나 놀랐는지 반죽을 떨어뜨렸어요.'])
      .concat(['뒷집 할머니는 요즘 기침이 덜하세요. 새벽에 올빼미가 울면 “빵 굽는 애가 일어났구나” 하신대요.', '참, 새끼들 이름을 아직 못 지었어요. 총리님이 지어 주세요!', { n: '요셉', t: '(뭐라고 할까?)' }]),
    ask: { k: 'name', opts: [{ t: '하나는 보리, 하나는 밀이 어때요', v: 'grain', r: ['보리랑 밀이요? 제가 “보리야!” 하고 부르면 손님들이 다 빵 달라고 돌아보겠네요.', { n: '빵 굽는 여인 이네트', t: '…좋아요. 장사가 되겠어요.', e: 'happy' }] },
      { t: '이름은 이네트가 지어 주세요', v: 'inet', r: ['그럼 하나는 반죽, 하나는… 또 반죽이요. 똑같이 생겨서 구별이 안 돼요.', { n: '빵 굽는 여인 이네트', t: '부르면 둘 다 오니까 괜찮아요.', e: 'happy' }] }] },
    gift: { bread: 2 }, tale: r => (r.name === 'grain' ? '새끼 올빼미 둘은 보리와 밀이라는 이름을 얻었어요.' : '새끼 올빼미 둘은 둘 다 이름이 반죽이에요.') + ' 이네트네 밀가루 자루를 쏠던 쥐는 싹 없어졌고요.' });
  Dp.word('l_axe', ['city'], r => ({ adult: [r.nest === 'stay' ? '도성 밖 마른 나무에 올빼미가 살아요. 이네트가 아무도 못 베게 해요. 아침마다 그 밑을 쓸어 주고 온대요.' : '이네트네 담 구멍에 올빼미가 살아요. 빵 사러 갔다가 눈이 마주쳐서 저도 모르게 인사를 했지 뭐예요.', '이네트네 화덕은 요즘 연기가 안 나요. 뒷집 할머니 때문이래요. 말은 안 하는데, 다들 알아요.'], kid: '올빼미는 머리가 뒤로 돌아가요! 저도 해 봤는데 목이 아파요.' }));
  Dp.tale('l_axe', r => '이네트의 화덕에 땔 마른 나무를 구하러 갔는데, 나무 구멍 속에 새끼 올빼미 둘이 살고 있었어요. ' + (r.nest === 'stay' ? '나무는 그대로 두고 떨어진 가지만 모아 장작을 만들었어요. ' : r.nest === 'move' ? '둥지는 빵마당 담의 따뜻한 구멍으로 옮겨 주고 나무를 베었어요. ' : '') + '장작은 볕에 바싹 말렸어요. 기침하는 뒷집 할머니를 생각해서, 이네트는 연기 안 나는 나무만 때거든요.');
}
/* 분위기 · 감동에 작은 교훈(⑦): 돌이 빵처럼 갈라지는 순간과 아이의 눈. 쓸모와 기쁨 가운데 무엇을 고르든 그 돌이 마을에 남아요. */
/* v58m ⑦ 갈라진 돌 속에서 렌틸콩 무늬가 나와요. 옛 일꾼들이 흘린 콩이 돌이 되었다고, 피라미드 곁 사람들은 정말 그렇게 이야기했대요. */
const WELL7 = [-18.9, -88.4], lentW = () => chose('l_hammer', 'slab') === 'well';
const LENT = { n: '아이 넵' };
if (QS.l_hammer) { const q0 = QS.l_hammer; QS.l_hammer = Object.assign({}, q0, { desc: '벽돌공 사부의 가마 바닥에 깔 넓적한 돌을 바위에서 떼어 내요.',
    offer: ['총리님, 가마 바닥에 깔 넓적한 돌이 하나 모자랍니다.', '돌망치를 만들어 보시겠습니까? 통나무 하나, 돌 셋이면 모닥불 곁에서 만들 수 있습니다.', '그다음엔 돌결을 읽어야 합니다. 아무 데나 치면 부서지기만 하거든요. 제 할아버지는 돌에도 나이테가 있다고 하셨습니다.'],
    start(s) { if (q0.start) q0.start(s); const f = E('ham'); f.s = 0; f.well = 0; f.cut2 = 0; if (Dp) { const r = Dp.rec('l_hammer'); delete r.slab; } },
    obj: [{ t: '돌망치 만들기 (통나무 1 · 돌 3 · 모닥불 곁)', ok: s => !!s.tools.hammer }].concat(stageObj('ham', [['사부 곁 큰 바위의 돌결 읽기', 1], ['정과 망치로 넓적한 돌 떼어 내기', 2], [() => { const f = E('ham'); return !lentW() ? '머리에 이어 가마 바닥으로 나르기' : !f.well ? '콩 무늬 돌을 우물가로 나르기' : !f.cut2 ? '큰 바위에서 한 장 더 떼어 내기' : '새 돌을 가마 바닥으로 나르기'; }, 3]])),
    loc: s => { const f = E('ham'), k = f.s | 0; if (!S().tools.hammer) return null; const q = k <= 1 ? BOULDER : lentW() && !f.well ? WELL7 : lentW() && !f.cut2 ? BOULDER : SABUK; return k >= 3 ? 'npc:ct_brk' : { x: q[0], z: q[1] }; },
    take: undefined, prog: () => { const f = E('ham'), k = f.s | 0; return k === 0 ? '큰 바위를 잘 보세요. 결이 보이실 겁니다.' : k === 1 ? '정을 결에 대고 망치로 치세요.' : k >= 3 ? '이 돌이면 가마가 단단해지겠습니다.' : !lentW() ? '가마 바닥까지 날라 주시겠습니까? 무늬가 위로 오게요.' : !f.well ? '우물가까지 조심조심요. 넵이 벌써 뛰어갔습니다.' : !f.cut2 ? '한 장만 더 떼면 됩니다. 이번엔 콩 없는 쪽으로요.' : '그건 가마 바닥으로 부탁드립니다.'; },
    done: () => lentW() ? [L('ct_brk', '두 장이나 떼게 해 드렸네요. 팔은 괜찮으십니까?'), L('ct_brk', '넵이 벌써 애들을 다 불러 모았습니다. 하나, 둘 세다가 열에서 꼭 싸워요. 열 다음을 아는 애가 하나뿐이라서요.', 'happy')]
      : [L('ct_brk', '결을 따라 떼어 낸 돌은 이렇게 판판합니다. 총리님 손이 돌을 아시는군요.'), L('ct_brk', '첫 벽돌이 나오면 하나 보여 드리겠습니다. 콩이 몇 알 박혔는지 세어 보셔야지요.', 'happy')], finish() { sendHome('ct_kid2'); }, reward: q0.reward }); }
function hamRead() { const go = () => ask('정을 어디에 댈까?', ['결을 따라 난 가느다란 금', ''], [['가장 두꺼운 가운데', '가운데를 치면 돌이 부서지기만 해요. 결을 찾아요.'], ['모서리 끝', '모서리는 조각만 떨어져요. 결을 찾아요.']],
    () => { E('ham').s = 1; G.UI.quest(); bub('ct_brk', '그렇지요! 거기에 정을 대세요.'); kidComes(); }, () => go()); go(); }
function kidComes() { const n = Game.npc('ct_kid2'); if (!n || !n.vis || n.sleep) return; n._wd = n._wd || n.wander; n.wander = null; n.act = null; Game.npcWalk('ct_kid2', BOULDER[0] - 1.9, BOULDER[1] + 1.9, () => { n.face = Math.atan2(BOULDER[0] - n.x, BOULDER[1] - n.z); }, 2.8); }
/* v58p 감동 · 돌이 빵처럼 갈라져요: 마지막 망치질, 발치에 열린 돌, 아이의 눈. 말 없는 짧은 영화예요. */
let SPLIT = 0; const SLABAT = [BOULDER[0] - 0.25, BOULDER[1] + 1.45];
function splitFilm(done) { const p = P(), y0 = hAt(BOULDER[0], BOULDER[1]), b = (x, z, up) => [BOULDER[0] + x, y0 + up, BOULDER[1] + z], kid = () => { const n = Game.npc('ct_kid2'); return n && n.vis && !n.sleep ? n : null; };
  const Jq = [BOULDER[0] + 0.72, BOULDER[1] + 1.75], Kq = [BOULDER[0] - 0.78, BOULDER[1] + 2.1], toSlab = q => Math.atan2(SLABAT[0] - q[0], SLABAT[1] - q[1]);
  const stage = () => { p.emote = null; Game.teleport(Jq[0], Jq[1], toSlab(Jq)); const n = kid(); if (n) { n.walk = null; n.wander = null; n.act = null; Game.npcTo('ct_kid2', Kq[0], Kq[1], toSlab(Kq), false); } p.cpose = { k: 'swing', t: 0, dur: 0.9, hold: false }; };
  const open = () => { if (SPLIT) return; SPLIT = 1; sfx('hammer', { vol: 0.7 }); sfx('thud', { vol: 0.6, pitch: 0.7 }); try { G.FX && G.FX.burst && G.FX.burst(SLABAT[0], y0 + 0.4, SLABAT[1] - 0.4, 26, { c: [0.74, 0.7, 0.6], sp: 1.3, up: 1.0, size: 0.1 }); } catch (e) { } };
  const end = () => { SPLIT = 1; p.cpose = null; done && done(); };
  if (!(G.Cine && G.Cine.play)) { end(); return; }
  sideFilm([
    { cam: b(-0.1, 5.6, 1.45), cam2: b(-0.1, 5.4, 1.4), look: b(-0.1, 1.2, 0.6), fov: 1.15, dur: 2.8, min: 1.0, keepFrame: true, fn: stage, each: t => { if (t > 0.55) open(); } },
    { cam: b(-0.3, 2.85, 1.25), cam2: b(-0.28, 2.5, 1.05), look: [SLABAT[0], y0 + 0.1, SLABAT[1]], fov: 0.8, dur: 3.0, min: 1.2, cut: true, keepFrame: true, fn: () => { open(); p.cpose = null; } },
    { cam: b(-0.05, 1.35, 0.62), cam2: b(-0.1, 1.4, 0.66), look: () => { const n = kid(); return n ? [n.x, y0 + 0.86, n.z] : [SLABAT[0], y0 + 0.1, SLABAT[1]]; }, fov: 0.7, dur: 2.6, min: 1.0, cut: true, keepFrame: true, fn: () => { open(); const n = kid(); if (n) n.emote = { k: 'point', t: 0, dur: 2.4, amb: true }; } },
    { cam: b(-0.1, 5.4, 1.4), look: b(-0.1, 1.2, 0.6), fov: 1.15, dur: 2.2, min: 0.8, cut: true, home: true, fn: open }
  ], end); }
function hamSplit() { mg('wrestle', { title: '정과 망치', hint: '정을 결에 대고, 표시가 초록 칸에 들 때 망치로 내리쳐요.', need: 5, dur: 24, unit: '번', btn: '탕!' }, () => { sfx('thud', { pitch: 0.8 }); const lift = () => { SPLIT = 0; E('ham').s = 2; setLoad(Dp ? 'slabL' : 'slab'); G.UI.quest(); pop('넓적한 돌을 머리에 였어요', lentW() ? '도성 우물가로' : '사부의 가마 바닥으로', 'star'); if (lentW()) { const n = Game.npc('ct_kid2'); if (n && n.vis) Game.npcWalk('ct_kid2', WELL7[0] + 1.6, WELL7[1] + 1.4, null, 3); } }, go = () => { if (!SPLIT) { lift(); return; } sfx('rustle', { vol: 0.4 }); SPLIT = 0; haul(Dp ? 'slabL' : 'slab', true, { h: 0.02, at: SLABAT, ry: 0.3 }, lift); }; /* (he bends to the stone at his feet and takes it up) */
  if (!Dp) { go(); return; }
  splitFilm(() => Dp.ask('l_hammer', 'slab', [Object.assign({ t: '렌틸콩이다! 돌 속에 렌틸콩이 있어요!', e: 'awe' }, LENT), L('ct_brk', '허허, 이게 나왔군요. 할아버지 말씀이, 옛날에 피라미드를 쌓던 사람들이 먹다 흘린 콩이 돌이 된 거랍니다.'), L('ct_brk', '가마 바닥에 깔기에 더없이 판판한데… 저 녀석 눈 좀 보세요. 어떻게 할까요?'), { n: '요셉', t: '(어떻게 할까?)' }],
    [{ t: '콩 무늬가 위로 오게 가마 바닥에 깔아요', v: 'floor', r: [L('ct_brk', '위로요? 그럼 굽는 벽돌마다 이 자국이 찍힐 텐데요. …그거 괜찮겠습니다.', 'happy'), Object.assign({ t: '콩 벽돌이다!', e: 'happy' }, LENT)] },
     { t: '아이들이 볼 수 있게 우물가에 세워요', v: 'well', r: [Object.assign({ t: '진짜요? 제가 지킬게요! 아무도 못 먹게!', e: 'happy' }, LENT), L('ct_brk', '그럼 가마에 깔 돌은 한 장 더 떼어야겠습니다. 이번엔 콩 없는 쪽으로요.')] }], go)); }); }
function hamWell() { haul('slabL', false, { h: 0.36, at: WELL7, ry: 0.9, rx: 1.25 }, () => { setLoad(null); sfx('thud', { vol: 0.6 }); E('ham').well = 1; G.UI.quest(); say([Object.assign({ t: '하나, 둘, 셋, 넷… 총리님! 저리 가지 마세요, 다 세면 알려 드릴게요!', e: 'happy' }, LENT)], () => pop('콩 무늬 돌을 세웠어요', '큰 바위로 돌아가 가마에 깔 돌을 한 장 더', 'star')); }); }
function hamAgain() { mg('push', { title: '한 장 더', hint: '벌어진 틈에 나무 쐐기를 박고, 꾹 눌러 벌려요. 힘이 빠지면 잠깐 쉬어요.', btn: '벌리기', rate: 18 }, () => haul('slab', true, { h: 0.02 }, () => { E('ham').cut2 = 1; setLoad('slab'); sfx('thud', { pitch: 0.8 }); G.UI.quest(); pop('이번 돌은 매끈해요', '머리에 이고 사부의 가마 바닥으로', 'star'); })); }
function hamDrop() { haul(LOAD || 'slab', false, { h: 0.02 }, () => { setLoad(null); sfx('thud', { vol: 0.6 }); E('ham').s = 3; G.UI.quest(); bub('ct_brk', '딱 맞는 돌입니다!'); }); }
if (Dp) {
  Dp.after('l_hammer', { who: 'ct_brk', days: 3, hail: '총리님, 이 벽돌 좀 보세요!', when: () => !lentW(),
    lines: ['콩 무늬 벽돌이 나왔습니다. 처음엔 흠집인 줄 알고 물리겠다는 집이 있었어요.', '그런데 그 집 할머니가 손끝으로 짚어 보시더니, 이게 제일 마음에 든다고 하셨답니다. 눈이 잘 안 보이시는데, 벽을 짚으면 우리 집인 줄 아신다고요.', { n: '요셉', t: '(뭐라고 할까?)' }],
    ask: { k: 'mark', opts: [{ t: '무늬 벽돌은 그 집 문 옆에 놓아 주세요', v: 'door', r: ['벌써 그렇게 했습니다. 문 오른쪽, 딱 할머니 손 높이에요.'] },
      { t: '벽돌마다 무늬가 조금씩 다르네요', v: 'each', r: ['그렇지요? 같은 바닥에서 구웠는데도 그렇습니다. 할아버지가 보셨으면 “거봐라” 하셨을 거예요. 무슨 말끝에나 그러셨거든요.'] }] },
    gift: { clay: 2 }, tale: '콩 무늬 벽돌은 눈이 어두운 할머니네 문 옆에 들어갔어요. 할머니는 손끝으로 짚어 보고 우리 집인 줄 아신대요.' });
  Dp.after('l_hammer', { k: 'neb', who: 'ct_kid2', days: 2, hail: '총리님! 몇 개게요?', when: () => lentW(),
    lines: ['우물가 돌에 콩이 몇 개게요? 저는 마흔두 개요. 물 긷는 누나는 쉰 개래요. 아무도 똑같이 안 나와요!', { n: '요셉', t: '(세어 보니…)' }],
    ask: { k: 'count', opts: [{ t: '나는 마흔일곱 개까지 셌단다', v: '47', r: ['거봐요, 또 달라요! 콩이 밤에 움직이나 봐요!', '사부 아저씨가 그러는데요, 답을 아는 사람은 하나도 없대요. 그래서 재밌는 거래요.'] },
      { t: '세다가 그만 잊어버렸구나', v: 'lost', r: ['저도 맨날 그래요! 서른쯤에서 꼭 누가 말을 걸어요. …지금처럼요.'] }] },
    tale: '우물가 돌에 박힌 콩은 아직 아무도 똑같이 세지 못했어요. 넵은 마흔두 개래요.' });
  Dp.word('l_hammer', ['city'], r => r.slab === 'well'
    ? { adult: ['우물가에 콩 박힌 돌이 섰잖아요. 물 길으러 갔다가 저도 세고 있더라고요. 물동이는 넘치고요.', '우리 애는 콩을 안 먹는데, 그 돌은 좋아해요. 돌이 된 콩은 괜찮대요.'], kid: '쉰하나예요! 아니, 쉰둘! 아저씨가 말 걸어서 까먹었잖아요!' }
    : { adult: ['사부네 벽돌에는 콩이 박혀 있어요. 진짜 콩은 아니고 자국이요. 우리 집 담에도 두 장 들어갔지요.', '벽돌 고르는데 반나절이 걸렸어요. 콩이 제일 많은 걸로 달랬더니 사부가 웃더라고요.'], kid: '콩 벽돌로 집을 지으면 배고플 때 먹어도 돼요?' });
  Dp.tale('l_hammer', r => '사부의 가마 바닥에 깔 돌을 떼어 내는데, 갈라진 돌 속에서 렌틸콩 무늬가 나왔어요. 옛날에 피라미드를 쌓던 사람들이 흘린 콩이 돌이 되었다고 사부의 할아버지가 그러셨대요. ' + (r.slab === 'well' ? '콩 무늬 돌은 아이들이 볼 수 있게 우물가에 세우고, 가마에는 매끈한 돌을 한 장 더 떼어 깔았어요.' : r.slab === 'floor' ? '콩 무늬가 위로 오게 가마 바닥에 깔았더니, 사부네 벽돌에는 콩 자국이 찍혀 나와요.' : ''));
}

// ------------------------------------------------------------------ ⑧ 소년 · ⑨ 온 신전 · ⑩ 자루 (깊은 부탁에 마디 둘씩)
const MARKET = [-8, 118], JAR = [-5, 115.5], REST = [-70, 104], ON = [12, -96], COURT = [15, -91], GRAN = [16, -64], BEHIND = [25, -55], WIDOW = [-2, -48];
const dq = () => S().flags.dq || (S().flags.dq = {});
if (QS.dq_boy) { const q0 = QS.dq_boy; QS.dq_boy = Object.assign({}, q0, {
    obj: [{ t: '엘리압에게 물 떠다 주기 (장터 물항아리)', ok: () => !!E('boy').water }].concat(q0.obj.slice(0, 1), [{ t: '엘리압과 함께 걸어 나루 그늘에서 쉬기', ok: () => !!E('boy').rest }], q0.obj.slice(1)),
    loc: s => { const b = dq().boy | 0, f = E('boy'); if (!f.water) return f.cup ? 'npc:dqBoy' : { x: JAR[0], z: JAR[1] }; if (b === 2 && !f.rest) return { x: REST[0], z: REST[1] }; return q0.loc(s); } }); }
function boyScoop() { P().emote = { k: G.Fit ? 'takeOne' : 'gather', y: 0.66, t: 0, dur: 1.5 }; sfx('pour'); setTimeout(() => { E('boy').cup = 1; G.UI.quest(); }, 800); }
function boyWater() { const b = Game.npc('dqBoy'); P().holdProp = null; if (b && G.Deed && G.Deed.hand) G.Deed.hand(b, 'bowl'); setTimeout(() => { E('boy').cup = 0; E('boy').water = 1; G.UI.quest(); say([{ n: '묶인 히브리 소년', t: '(물그릇을 두 손으로 받아 단숨에 마신다) …고맙습니다, 나리.', e: 'cry' }, J('천천히 마시렴. 이제 저 상인하고 이야기해 볼게.', 'tender')]); }, 2100); }
function boyRest() { const f = E('boy'); waitAt(REST, 6, 7, 2, () => { f.rest = 1; G.UI.quest();
    say([{ n: '엘리압', t: '우리 마을엔 아브라함 할아버지가 팠다는 우물이 있었어요. 비가 두 해나 안 와서 그 우물도 바닥이 보였어요. 두레박줄을 아무리 이어도 물에 안 닿았어요.', e: 'sad' }, { n: '엘리압', t: '어머니가 그랬어요. 우물이 마르면 하나님이 다른 우물을 보여 주신다고요. …그게 애굽이었나 봐요.', e: 'tender' },
      J('…이제 일어나자. 남쪽 마을까지 금방이야.', 'tender')]); }); WT.key = 'boy'; toast('나루 곁 그늘에 앉아 쉬어요 · 엘리압이 이야기를 꺼내요'); }
if (QS.dq_on) { const q0 = QS.dq_on; QS.dq_on = Object.assign({}, q0, {
    offer: q0.offer.concat([{ n: '아스낫', t: '아버지는 저녁 제사를 마치시고야 손님을 만나세요. 이 등잔을 가져가세요. 돌아오는 길이 어두울 거예요.', e: 'tender' }]),
    obj: [{ t: '신전 앞뜰에서 해 질 때까지 기다리기', ok: () => !!E('on').dusk }].concat(q0.obj, [{ t: '등잔에 불을 붙여 밤길로 아스낫에게', ok: () => !!E('on').lamp }]),
    loc: s => { const f = E('on'); if (!f.dusk) return { x: COURT[0], z: COURT[1] }; if ((dq().on | 0) >= 2 && !f.lamp) return { x: COURT[0], z: COURT[1] }; return q0.loc(s); } }); }
function onDusk() { const f = E('on'); waitAt(COURT, 6, 8, Math.max(0.5, 19 - hour()), () => { f.dusk = 1; G.UI.quest(); bub('dqPoti', '…기다리셨네요.'); toast('저녁 제사가 끝났어요 · 제사장 보디베라에게 말을 걸어요'); }, 19); WT.key = 'on'; toast('앞뜰 돌계단에 앉아 저녁 제사가 끝나기를 기다려요'); }
let KINDLE = false; function onLamp() { if (KINDLE) return; KINDLE = true; P().holdProp = CARRY = 'claylamp'; P().emote = { k: G.Fit ? 'wickLight' : 'gather', t: 0, dur: 1.9 }; sfx('fire', { vol: 0.5 }); setTimeout(() => { P().emote = null; KINDLE = false; E('on').lamp = 1; S().time = Game.clockTo(S(), 20.5); G.UI.quest(); pop('등잔에 불이 붙었어요', '밤길로 아스낫에게 돌아가요', 'moon'); }, 1850); }
if (QS.dq_sack) { const q0 = QS.dq_sack; QS.dq_sack = Object.assign({}, q0, {
    obj: q0.obj.slice(0, 2).concat([{ t: '밤에 곳간 뒤에 숨어 지켜보기', ok: () => !!E('sack').watch || (dq().sack | 0) >= 3 /* (the spilt grain leads there too: the quest could not be finished that way) */ }, { t: '들키지 않게 뒤따라가기', ok: () => (dq().sack | 0) >= 3 }], q0.obj.slice(3)),
    loc: s => { const f = E('sack'), d = dq(); if ((d.sack | 0) === 2 && d.w1 && d.w2 && !f.watch) return { x: BEHIND[0], z: BEHIND[1] }; if (f.watch && (d.sack | 0) < 3) { const n = Game.npc('eqSeti'); return n ? { x: n.x, z: n.z } : { x: WIDOW[0], z: WIDOW[1] }; } return q0.loc(s); } }); }
let TRAIL = null;
function sackWatch() { const f = E('sack'); waitAt(BEHIND, 4.5, 9, Math.max(1, 23 - hour()), () => { f.watch = 1; G.UI.quest(); const w2 = Game.npc('dqW2'); kill('eqSeti'); spawn('eqSeti', { name: '짐꾼 세티', look: Object.assign({}, (w2 && w2.d && w2.d.look) || {}, { top: 0x6a5a48 }), x: GRAN[0] - 2.4, z: GRAN[1] + 2.5, face: 0, act: 'carry' }); /* (the far corner of the wall: he used to step out two paces from the hiding place, walk straight into Joseph and stand there) */ /* (a figure of his own: at night the real Seti is kept at home by the villagers' sleep) */
    TRAIL = { t: 0, i: 0, seen: 0 }; say([T('달빛 아래 곳간 뒷문이 살짝 열렸어요. 작은 자루를 멘 그림자가 남쪽 길로 나가요.'), T('세티예요. 들키지 않게 따라가 봐요.')], () => sackNext()); }, 23, { see: [GRAN[0] - 2.4, GRAN[1] + 4] }); WT.key = 'sack'; toast('곳간 뒤 그늘에 숨어 지켜봐요'); }
const SPATH = [[GRAN[0] - 2.4, GRAN[1] + 7.5], [9, -54], [3, -51], [WIDOW[0] + 1.2, WIDOW[1] - 1.4]];
function sackNext() { const n = Game.npc('eqSeti'); if (!n || !TRAIL) return; const q = SPATH[TRAIL.i]; if (!q) return; Game.npcWalk('eqSeti', q[0], q[1], () => { if (!TRAIL) return; TRAIL.i++; if (TRAIL.i >= SPATH.length) sackHome(); else if (!TRAIL.hold) sackNext(); }, 1.25); }
/* 분위기 · 교훈(말 없는 밤 장면): 훔친 자루가 놓이는 자리에서, 벌할 사람이 아니라 굶는 아이가 보여요 */
function nightFilm(done) { const n = Game.npc('eqSeti'), p = P(), F0 = [WIDOW[0] + 1.0, WIDOW[1] - 1.5]; if (!n || !(G.Cine && G.Cine.play)) { done(); return; }
  const up1 = (x, z, h) => [x, hAt(x, z) + h, z], HK = [WIDOW[0] + 0.5, WIDOW[1] + 0.5], J0 = [WIDOW[0] + 5.2, WIDOW[1] - 4.6], put1 = (m, q, f, act) => { if (!m) return; m.walk = m.wander = null; m.emote = null; Game.npcTo(m.id, q[0], q[1], f); m.face = m.homeFace = f; m.act = act || null; if (m.rig) m.rig.cut = 1; };
  const wk = (EP.npcs.find(d => d.id === 'dqWidowKid') || {}); let gone = 0, out = 0; DROP = 0; const kid = () => Game.npc('dqWidowKid') || Game.npc('eqSackKid'), away = [WIDOW[0] + 34, WIDOW[1] + 30], hush = () => { const m = Game.npc('dqWidow'); if (m && Math.hypot(m.x - WIDOW[0], m.z - WIDOW[1]) < 12) put1(m, away, 0); }; hush(); /* (she and the children sleep: nobody is up when he comes) */
  const inside = () => { const k = kid(); if (k) put1(k, HK, 2.8); };
  sideFilm([
    { fn: () => { Game.teleport(J0[0], J0[1], Math.atan2(F0[0] - J0[0], F0[1] - J0[1])); p.emote = null; kill('eqSackKid'); put1(n, [F0[0] + 0.15, F0[1] - 0.62], 0.05, null); n.emote = { k: 'pick', t: 0, dur: 2.2 }; sfx('cloth', { vol: 0.3 }); const k = kid(); if (k) put1(k, away, 0); }, cam: up1(F0[0] + 3.0, F0[1] - 3.6, 1.35), cam2: up1(F0[0] + 2.7, F0[1] - 3.3, 1.3), look: up1(F0[0] - 0.4, F0[1] + 0.5, 0.75), fov: 0.8, dur: 3.4, min: 1.4, cut: true, keepFrame: true, each: t => { hush(); { const k = kid(); if (k && Math.hypot(k.x - WIDOW[0], k.z - WIDOW[1]) < 12) put1(k, away, 0); } if (t > 0.9 && !DROP) { DROP = 1; n.act = null; sfx('thud', { vol: 0.3 }); } if (t > 2.3 && !gone) { gone = 1; n.emote = null; Game.npcWalk('eqSeti', F0[0] + 6.5, F0[1] - 8, null, 1.5); } } },
    { fn: () => { DROP = 1; if (!kid()) spawn('eqSackKid', { name: '메레트의 아이', look: wk.look, scale: 0.6, x: HK[0], z: HK[1], face: 2.8 }); inside(); }, cam: up1(F0[0] + 2.3, F0[1] - 2.3, 0.95), cam2: up1(F0[0] + 2.1, F0[1] - 2.0, 0.9), look: up1(F0[0] - 0.3, F0[1] + 0.6, 0.5), fov: 0.8, dur: 3.6, min: 1.4, cut: true, keepFrame: true, each: t => { hush(); if (t > 0.6 && !out) { out = 1; Game.npcWalk(kid().id, F0[0] - 0.1, F0[1] + 0.5, () => { const k = kid(); if (k) { k.face = k.homeFace = Math.PI; k.emote = { k: 'squat', t: 0, dur: 9 }; } }, 1.0); } } },
    { fn: () => { const k = kid(); if (k) { put1(k, [F0[0] - 0.08, F0[1] + 0.44], Math.PI, 'kneelRest'); } Game.teleport(J0[0], J0[1], Math.atan2(F0[0] - J0[0], F0[1] - J0[1])); }, cam: up1(F0[0] - 2.3, F0[1] - 0.9, 0.8), cam2: up1(F0[0] - 2.1, F0[1] - 0.8, 0.76), look: up1(F0[0] - 0.05, F0[1] + 0.25, 0.42), fov: 0.72, dur: 3.0, min: 1.2, cut: true, keepFrame: true, each: t => { hush(); const k = kid(); if (k && t > 1.2) k.face = k.homeFace = Math.PI - 0.6 * Math.min(1, (t - 1.2) / 0.7); } },
    { cam: up1(J0[0] - 2.0, J0[1] + 1.5, 1.5), cam2: up1(J0[0] - 1.85, J0[1] + 1.4, 1.5), look: up1(J0[0], J0[1], 1.38), fov: 0.68, dur: 2.8, min: 1.1, cut: true, keepFrame: true },
    { cam: up1(J0[0] + 2.6, J0[1] - 2.2, 2.0), look: up1(F0[0], F0[1] + 0.5, 0.9), fov: 0.95, dur: 1.2, min: 0.5, cut: true, home: true }
  ], () => { kill('eqSackKid'); const mum = Game.npc('dqWidow'); if (mum) put1(mum, WIDOW, 2.6, 'sitg'); const k = kid(); if (k) { k.emote = null; put1(k, [WIDOW[0] + 1.2, WIDOW[1] + 0.6], 2.2); } done(); }); }
let DROP = 0;
function sackHome() { TRAIL = null; const d = dq(); d.sack = 3; G.UI.quest(); nightFilm(() => say([T('과부 메레트네 오두막이에요. 세티는 부르지도, 두드리지도 않고 돌아갔어요.'), T('밤이 깊었어요. 날이 밝으면 그 집을 찾아가요.')], () => { kill('eqSeti'); Game.sleep && Game.sleep(); setTimeout(() => pop('아침이 되었어요', '어젯밤 그 오두막(과부 메레트의 집)을 찾아가요', 'star'), 1600); })); } /* (at night she sleeps: the visit is in the morning) */

// ------------------------------------------------------------------ ⑪ 케티의 작은 바퀴 · ⑫ 총리의 유람 마차
const DADAT = [-141.5, 131.5];
{ const lt0 = G.Life.talk; G.Life.talk = function (id) { const s = S();
    if (id === 'ketiDad' && on('ketiQ') && !s.flags.ketiMet && !E('keti').wheel) { ketiWheel(); return true; }
    if (id === 'dqPoti' && on('dq_on') && (dq().on | 0) === 1 && !E('on').dusk) { say([L('dqPoti', '저녁 제사를 마치고 이야기합시다. 앞뜰에서 기다려 주세요.')], () => fin('dqPoti')); return true; }
    return lt0.apply(this, arguments); }; }
function ketiWheel() { const n = Game.npc('ketiDad'); if (n) n.talking = true;
  say([{ n: '늙은 수레장이 세넵카', t: '…케티가 보냈다고요? (떨리는 손을 감추며) 그 녀석이 어릴 때 갖고 놀던 작은 바퀴, 하나 더 깎아 주고 싶었는데 이 손으로는…', e: 'sad' }, J('어르신, 제 손을 빌려 드릴게요. 가르쳐 주세요.', 'tender')],
    () => { const go = () => ask('바퀴통으로 어떤 나무를 쓸까?', ['단단하고 결이 고운 아카시아', ''], [['가볍고 무른 무화과나무', '세넵카: 무화과는 무르답니다. 바퀴통은 돌아가며 닳으니 단단해야지요.'], ['물가의 갈대 묶음', '세넵카: 허허, 갈대로는 바구니를 엮지요.']],
      () => mg('rhythm', { title: '작은 바퀴 깎기', hint: '세넵카가 손을 얹어 박자를 알려 줘요. 박자에 맞춰 자귀로 둥글게 깎아요.', need: 6, beats: 10, btn: '깎기' }, () => { E('keti').wheel = 1; sfx('craft'); if (n) n.talking = false;
        say([{ n: '늙은 수레장이 세넵카', t: '(작은 바퀴를 굴려 보며) …돈다, 잘 돈다. 이걸 케티에게 주세요. 그리고 내 자귀와 이 그림도.', e: 'tender' }], () => setTimeout(() => G.Life.talk('ketiDad'), 40)); }), () => go()); go(); }); }
if (QS.coachQ) { const q0 = QS.coachQ; QS.coachQ = Object.assign({}, q0, {
    obj: q0.obj.concat([{ t: '케티와 바퀴에 구리 테 두르기 (마구간)', ok: () => !!E('coach').rim }, { t: '케티를 태우고 남쪽 마을 아버지께 시험 주행', ok: () => !!E('coach').drive }]),
    loc: s => { const f = E('coach'), ready = Game.inv('cedar') >= 4 && Game.inv('linen') >= 3 && Game.inv('lapis') >= 1 && s.silver >= 120; if (ready && !f.rim) return 'npc:stKeeper'; if (f.rim && !f.drive) return { x: DADAT[0] + 3, z: DADAT[1] - 2 }; return q0.loc(s); } }); }
function coachRim() { mg('push', { title: '구리 테 두르기', hint: '불에 달군 구리 테를 바퀴에 씌우고, 식기 전에 꾹 눌러 망치로 맞춰요. 케티가 물을 끼얹어 줘요.', btn: '두드리기' }, () => { const f = E('coach'); f.rim = 1; sfx('thud', { pitch: 1.3 }); const s = S(); (s.flags.vehOwn = s.flags.vehOwn || {}).coach = 1; G.Cart && G.Cart.setVeh && G.Cart.setVeh('coach'); G.UI.quest();
  say([{ n: '마구간지기 케티', t: '테가 꼭 맞았어요! 총리님, 이 마차로 남쪽 마을까지 가 봐요. 아버지께 보여 드리고 싶어요. 저도 태워 주세요!', e: 'happy' }], () => pop('시험 주행', '성 밖에서 마차를 불러 케티를 태우고 남쪽 마을로', 'donkey')); }); }

// ------------------------------------------------------------------ 행동 단추 (이 부탁들의 일이 가까이 선 사람과의 「말하기」보다 먼저)
Game.CTX.push(function (s) { const p = P(); if (!s || p.ride || p.act || Game.cineOn || G.UI.busy() || (s.q && s.q.riding)) return null; const out = [];
  const at = (pt, r, label, key, use) => { if (!pt) return; const d = Math.hypot(pt[0] - p.x, pt[1] - p.z); if (d < r) out.push({ d: Math.min(d - 1, 0.4), x: pt[0], z: pt[1], y: 1, label, key, story: true, noMagnet: true, use, ...(G.Fit && G.Fit.near && G.Fit.near(d)) }); };
  if (on('e_hunt')) { const k = E('hunt').s | 0; if (k === 0) at(FIELD, 5, '헤집힌 밭 살피기', 'eqTr', huntTracks); if (k === 1) at(SNARE, 3, '울타리 틈에 올무 놓기', 'eqSn', huntSnare); if (k === 2 && !waiting('hunt')) at(BLIND, 3.4, '갈대 뒤에 숨어 기다리기', 'eqBl', huntWait); if (k === 3 && freed()) at(SNARE, 3.6, '올무 풀어 주기', 'eqFr', huntFree); if (k === 4) at(FENCE, 3.6, '페피와 울타리 고치기', 'eqFe', huntFence); }
  if (on('d_brick')) { const k = E('kiln').s | 0; if (k === 0) at(KILN, 3.6, '가마 아궁이에 땔감 쌓기', 'eqK0', kilnStack); if (k === 1) at(KILN, 3.6, '아궁이에 불 지피기', 'eqK1', kilnLight); if (k === 2 && !waiting('kiln')) at(KILN, 4, '우니와 밤새 불 지키기', 'eqK2', kilnNight); if (k === 3) at(KILN, 3.6, '식은 가마에서 그릇 꺼내기', 'eqK3', kilnOut); if (k === 4) at(STALL, 3, '좌판에 그릇 펼치기', 'eqK4', kilnStall); }
  if (on('x_photo') && (G.Extras && G.Extras.PHOTO || []).every(q => ((s.flags.ex || {}).photo || {})[q.id])) { const k = E('titi').s | 0, ti = Game.npc('painter');
    if (k === 0 && ti && Math.hypot(ti.x - p.x, ti.z - p.z) < 3) at([ti.x, ti.z], 3, '티티를 데리고 강가로', 'eqT0', titiGo); if (k === 2 && !waiting('titi')) at(RIVER3, 4, '티티 곁에서 종이 잡아 주기', 'eqT2', titiDraw); if (k === 3) at(BOARD, 3, '티티의 집 담에 그림판 세우기', 'eqT3', titiBoard); }
  if (on('dl_grain')) { const k = E('grain').s | 0; if (k === 0) at(FORD, 5, '무너진 나루 판자 고치기', 'eqG0', grainFord); if (k === 2 && !westHeard()) at(dropOf('west'), 7, '서쪽 마을 사람들 이야기 듣기', 'eqG2', grainWest); const d = dropOf(k === 3 ? 'pyr' : 'south'); if (k === 3) at(d, 7, '일꾼들에게 빵 나누기', 'eqG3', grainBread); if (k === 5) at(d, 7, '열 집과 곡식 나누기', 'eqG5', grainLine); }
  if (on('l_fish')) { const k = E('fish').s | 0; if (k === 0) at(MUD, 3.4, '진흙에서 미끼 캐기', 'eqF0', fishBait); if (k === 1 && !waiting('fish')) at(BANK, 4, '강가에 앉아 새벽까지 기다리기', 'eqF1', fishDawn); if (k === 3 && !(p.emote && p.emote.k === 'holdFish')) { const v = chose('l_fish', 'first'); at(BANK, 4.5, v === 'free' ? '첫 고기 놓아주기' : v === 'eat' ? '헤티와 고기 손질하기' : '낚은 고기 살펴보기', 'eqF3', fishFirst); } }
  if (on('l_axe') && s.tools.axe) { const k = E('axe').s | 0; if (k === 0) at(DEADT, 5, '벨 나무 고르기', 'eqA0', axePick); if (k === 1 && nestStay()) at(DEADT, 5, '떨어진 가지 모으기', 'eqA1b', axeTwigs); if (k === 1 && !nestStay() && Math.hypot(DEADT[0] - p.x, DEADT[1] - p.z) < 3.4) out.push({ d: -0.6, x: DEADT[0], z: DEADT[1], y: 1.4, label: '마른 아카시아 베기', key: 'eqA1', story: true, noMagnet: true, anim: 'chop', dur: 0.86, hits: 3, prop: 'axe', fn: () => { Game.give('wood', 1, true); E('axe').s = 2; G.UI.quest(); if (nestMove()) setLoad('nest'); pop('통나무를 얻었어요', nestMove() ? '올빼미 바구니도 머리에 이고 이네트 빵마당으로' : '이네트 화덕 곁으로 가져가 쪼개요', 'star'); } }); /* (the game's own chop: three strokes with the hand axe) */ if (k === 2) { if (nestMove() && !E('axe').put) at(NESTW, 3, '담 구멍에 올빼미 둥지 넣어 주기', 'eqA2n', axeNest); else at(INETO, 3, '장작 쪼개기', 'eqA2', axeSplit); } if (k === 3) at(INETO, 3, '장작을 볕에 널기', 'eqA3', axeDry); }
  if (on('l_hammer') && s.tools.hammer) { const k = E('ham').s | 0; if (k === 0) at(BOULDER, 3, '큰 바위의 돌결 읽기', 'eqH0', hamRead); if (k === 1) at(BOULDER, 3, '정과 망치로 떼어 내기', 'eqH1', hamSplit); if (k === 2) { const f = E('ham'); if (lentW() && !f.well) at(WELL7, 3.2, '우물가에 콩 무늬 돌 세우기', 'eqH2w', hamWell); else if (lentW() && !f.cut2) at(BOULDER, 3, '한 장 더 떼어 내기', 'eqH2c', hamAgain); else at(SABUK, 3, '가마 바닥에 돌 내려놓기', 'eqH2', hamDrop); } }
  if (on('dq_boy')) { const f = E('boy'), b = dq().boy | 0; if (!f.water && b === 1 && !f.cup) at(JAR, 3, '물 한 그릇 뜨기', 'eqB0', boyScoop); { const q = f.cup && !f.water && Game.npc('dqBoy'); if (q && q.vis) at([q.x, q.z], 2.8, '소년에게 물그릇 건네기', 'eqB0b', boyWater); } const bo = Game.npc('dqBoy'); if (b === 2 && !f.rest && !waiting('boy') && bo && Math.hypot(bo.x - p.x, bo.z - p.z) < 7) at(REST, 4, '나루 곁 그늘에서 쉬기', 'eqB1', boyRest); }
  if (on('dq_on')) { const f = E('on'), o = dq().on | 0; if (!f.dusk && o === 1 && !waiting('on')) at(COURT, 4.5, '앞뜰에서 해 질 때까지 기다리기', 'eqO0', onDusk); if (o >= 2 && !f.lamp && !KINDLE) at(COURT, 5, '등잔에 불 붙이기', 'eqO1', onLamp); }
  if (on('dq_sack')) { const f = E('sack'), d = dq(); if ((d.sack | 0) === 2 && d.w1 && d.w2 && !f.watch && !waiting('sack')) at(BEHIND, 3.6, '곳간 뒤에 숨어 밤까지 지켜보기', 'eqS0', sackWatch); }
  if (on('coachQ')) { const f = E('coach'), kp = Game.npc('stKeeper'), ready = Game.inv('cedar') >= 4 && Game.inv('linen') >= 3 && Game.inv('lapis') >= 1 && s.silver >= 120; if (ready && !f.rim && kp) at([kp.x, kp.z], 3, '케티와 구리 테 두르기', 'eqC0', coachRim); }
  return out.length ? out : null; });

// ------------------------------------------------------------------ 저절로 넘어가는 것 · 기다림 · 따라가기
let tk = 0, CARRY = null;
const up0 = EP.update; EP.update = function (dt, s) { const r = up0 ? up0.apply(this, arguments) : undefined; if (Game.mode !== 'play' || !s || !s.q) return r; const d = typeof dt === 'number' && dt < 1 ? dt : 1 / 60, p = P();
  try {
    if (WT && !G.UI.busy() && !(G.Cine && G.Cine.on)) { const dd = Math.hypot(p.x - WT.at[0], p.z - WT.at[1]);
      if (dd < WT.r) { WT.left -= d; s.time = Math.min(29.6, s.time + d * WT.rate); if (WT.mid && WT.left < WT.all * 0.55) { const m = WT.mid; WT.mid = null; m(); return r; } if (WT.note && dd < WT.r * 0.6 && !p.cpose) { WT.note = 0; sitP(true); } if (WT.left <= 0) { const w = WT; WT = null; sitP(false); if (w.who && Dp && Dp.rise) Dp.rise(w.who); if (w.endH !== undefined) s.time = Game.clockTo(s, w.endH); w.done(); } }
      else if (!WT.note) { WT.note = 1; sitP(false); toast('자리를 뜨면 기다림이 멈춰요 · 돌아와 앉으면 이어져요'); } }
    { const fh = E('ham'), want = (on('d_brick') && (E('kiln').s | 0) === 4) ? 'pots' : (on('l_hammer') && (fh.s | 0) === 2) ? (lentW() ? (!fh.well ? 'slabL' : fh.cut2 ? 'slab' : null) : chose('l_hammer', 'slab') === 'floor' ? 'slabL' : 'slab') : (on('l_axe') && (E('axe').s | 0) === 2 && nestMove() && !E('axe').put) ? 'nest' : null; if (G.Fit && G.Fit.hl) ; else if (want && p.carry !== 'head') setLoad(want); else if (!want && LOAD) setLoad(null); else if (want) LOAD = want; }
    /* (저장했다가 이어 하면 앞서가던 세티가 없어요: 그 집 앞까지 오면 이어져요) */
    if (!TRAIL && on('dq_sack') && (dq().sack | 0) === 2 && E('sack').watch && !Game.npc('eqSeti') && !G.UI.busy() && !(G.Cine && G.Cine.on) && Math.hypot(WIDOW[0] - p.x, WIDOW[1] - p.z) < 9) sackHome();
    if (TRAIL && on('dq_sack')) { const n = Game.npc('eqSeti'); if (n) { const dd = Math.hypot(n.x - p.x, n.z - p.z); TRAIL.t -= d;
        if (TRAIL.cool > 0) TRAIL.cool -= d;
        if (dd < 3.6 && !TRAIL.hold && !(TRAIL.cool > 0)) { TRAIL.hold = 1; TRAIL.ht = 0; n.walk = null; n.face = Math.atan2(p.x - n.x, p.z - n.z); bub('eqSeti', '…누구요?'); toast('너무 가까워요! 세티가 돌아봐요 · 멀찍이 물러나요'); }
        else if (TRAIL.hold && (dd > 7 || (TRAIL.ht += d) > 5)) { TRAIL.hold = 0; TRAIL.cool = 6; sackNext(); } /* (after a while he takes it for a cat and goes on, so the night never stops there) */
        else if (dd > 26 && TRAIL.t <= 0) { TRAIL.t = 6; toast('놓치겠어요 · 흘린 낟알을 따라 서둘러요'); } } }
    if ((tk -= d) > 0) return r; tk = 0.25; if (!QRN && (((s.flags.eq || {}).grain || {}).s | 0) >= 5) quernSpot();
    /* ① the gazelle in the snare: down when it is dead */
    if (on('e_hunt') && (E('hunt').s | 0) === 3) { const f = E('hunt'), near3 = Math.hypot(p.x - SNARE[0], p.z - SNARE[1]) < 60; let a = C && C.wild ? C.wild().find(w => w.id === f.wid) : null;
      if (!freed() && ((s.hero.kills.gazelle | 0) > (f.k0 | 0) || (a && a.st === 'dead'))) { f.s = 4; G.UI.quest(); spawnFarmer(); { const b = C.wild().find(w => w.id === f.kid); if (b) b.st = 'gone'; } say([T('들은 금세 조용해졌어요. 세넵이 어린 것을 옷자락으로 감싸 안았어요.'), T('밭 주인 농부 페피가 횃불을 들고 달려왔어요. 울타리 기둥이 무너져 있어요.')]); }
      else if (near3) { if (!a) a = huntPair(); for (const id of [f.wid, f.kid]) { const w = C.wild().find(q => q.id === id); if (w && w.st !== 'stun' && w.st !== 'dead' && Math.hypot(w.x - SNARE[0], w.z - SNARE[1]) < 8) C.stun && C.stun(w, 30); } } }
    if (on('e_hunt') && (E('hunt').s | 0) >= 4 && !Game.npc('ehFarmer')) spawnFarmer();
    /* ③ Titi and the cart: in the cart she rides; at the river she gets down and sits */
    if (on('x_photo') && (E('titi').s | 0) === 1) { const ti = Game.npc('painter'); if (ti) { if (s.q.riding && !s.q.cartPax && Math.hypot(ti.x - p.x, ti.z - p.z) < 7) { Game.npcFollow('painter', false); s.q.cartPax = 'painter'; toast('티티를 수레에 태웠어요 · 강가 갈대밭으로'); }
        if (Math.hypot(p.x - RIVER3[0], p.z - RIVER3[1]) < 9 && !s.q.riding && (Math.hypot(ti.x - p.x, ti.z - p.z) < 9 || s.q.cartPax === 'painter')) { if (s.q.cartPax === 'painter') { s.q.cartPax = null; } Game.npcFollow('painter', false); Game.npcWalk('painter', RIVER3[0] - 1.4, RIVER3[1] + 0.6, () => { ti.face = -1.5; ti.act = 'sitg'; }, 1.3); E('titi').s = 2; G.UI.quest(); bub('painter', '강이다…! 저기 봐요, 거위요!'); } } }
    /* ④ the people of each place, while the errand needs them (they stay until he is well away) */
    if (on('dl_grain')) { const k = E('grain').s | 0, want = k <= 0 ? 'ford' : k === 1 || (k === 2 && !westHeard()) ? 'west' : k <= 3 ? 'pyr' : k <= 5 ? 'south' : null;
      for (const c in CROWD) { const q = crowdSpot(c); if (!q) continue; const dd = Math.hypot(q[0][0] - p.x, q[0][1] - p.z); if (c === want) { if (dd < 80) gather(c); } else if (dd > 45) disperse(c); } }
    /* ④ the cart at each flag */
    if (on('dl_grain') && s.q.riding) { const f = E('grain'), k = f.s | 0, sp = Math.abs(G.Cart && G.Cart.speed ? G.Cart.speed() : 0); const tgt = k === 1 ? 'west' : k === 2 && westHeard() ? 'pyr' : k === 4 ? 'south' : null, dpt = tgt && dropOf(tgt);
      if (dpt && sp < 0.9 && Math.hypot(p.x - dpt[0], p.z - dpt[1]) < 9) { f.s = k + 1; sfx('coin'); G.UI.quest(); pop(`${GNAME[tgt]}에 닿았어요`, tgt === 'west' ? '수레에서 내려 사람들 이야기를 들어요' : tgt === 'pyr' ? '수레에서 내려 일꾼들에게 빵을 나눠요' : '수레에서 내려 사람들과 곡식을 나눠요', 'donkey'); } }
    /* ⑤ the fish (a real catch) */
    if (on('l_fish') && (E('fish').s | 0) === 2 && (s.stats.fish || 0) > (E('fish').f0 | 0)) { E('fish').s = 3; G.UI.quest(); bub('ct_fish', '잡으셨다! 첫 고기예요!'); }
    /* ⑥ the tree (a real chop) · the drying */
    if (on('l_axe')) { const f = E('axe');
      if ((f.s | 0) === 4 && absT() - (f.t0 || 0) >= 4) { f.s = 5; G.UI.quest(); pop('장작이 바싹 말랐어요', '이네트에게 가져다줘요', 'star'); } }
    /* ⑧ walking with Eliab */
    if (on('dq_boy') && (dq().boy | 0) === 2 && !E('boy').walk && !G.UI.busy()) { /* (after the trader's words close: they send him ahead, he comes with Joseph instead) */ const b = Game.npc('dqBoy'); if (b) { const fw = p.face || 0; b.x = b.d.x = p.x - Math.sin(fw) * 1.6; b.z = b.d.z = p.z - Math.cos(fw) * 1.6; walkWith('dqBoy', true); E('boy').walk = 1; toast('엘리압이 따라와요 · 함께 남쪽 마을로 걸어가요'); } }
    if (on('dq_boy') && (dq().boy | 0) >= 3 && E('boy').walk === 1) { E('boy').walk = 2; walkWith('dqBoy', false); }
    /* what he carries in his hands: the bowl for the boy, the lit lamp on the way home */
    { const free = !p.ride && !p.swim && !p.act && !p.carry && !s.q.riding && !(G.Cine && G.Cine.on) && !(G.Combat && G.Combat.inCombat), want = !free ? null : on('dq_boy') && E('boy').cup && !E('boy').water && !(G.Deed && G.Deed.give) ? 'bowl' : on('dq_on') && (E('on').lamp || KINDLE) && !s.hand ? 'claylamp' : null;
      if (CARRY && want && want !== CARRY) { if (p.holdProp === CARRY) p.holdProp = null; CARRY = null; }
      if (want && (!p.holdProp || p.holdProp === want)) { p.holdProp = want; CARRY = want; } else if (!want && CARRY) { if (p.holdProp === CARRY) p.holdProp = null; CARRY = null; }
      if (CARRY === 'claylamp' && !KINDLE && p.holdProp === CARRY && p.rig && p.rig.world && G.Fire && G.Fire.emit) { const w = p.rig.world[G.HBI.handR]; if (w && isFinite(w[13])) G.Fire.emit(w[12] + Math.sin(p.face) * 0.13, w[13] + 0.06, w[14] + Math.cos(p.face) * 0.13, 0.09, 0.008, d); } }
    /* ⑫ the test drive: Keti in the coach, to his father */
    if (on('coachQ') && E('coach').rim && !E('coach').drive) { const kp = Game.npc('stKeeper'); if (kp && s.q.riding && !s.q.cartPax && Math.hypot(kp.x - p.x, kp.z - p.z) < 8) { s.q.cartPax = 'stKeeper'; toast('케티를 태웠어요 · 남쪽 마을 아버지께'); }
      if (s.q.riding && s.q.cartPax === 'stKeeper' && Math.hypot(p.x - DADAT[0], p.z - DADAT[1]) < 14 && Math.abs(G.Cart && G.Cart.speed ? G.Cart.speed() : 0) < 0.9) { E('coach').drive = 1; s.q.cartPax = null; if (kp) { kp.x = DADAT[0] + 2; kp.z = DADAT[1] - 1.4; kp.walk = null; } G.UI.quest();
        say([{ n: '늙은 수레장이 세넵카', t: '(마차 바퀴를 한참 쓰다듬으며) …내 그림이 굴러가는구나. 내 아들이 만든 마차가.', e: 'cry' }, { n: '마구간지기 케티', t: '아버지… 아버지 자귀로 깎았어요.', e: 'cry' }, T('아버지와 아들은 마차 곁에 오래 서 있었어요. 케티에게 말을 걸어 마쳐요.')]); } }
  } catch (e) { console.error('egyptq', e); } return r; };
function spawnFarmer() { spawn('ehFarmer', { name: '밭 주인 농부 페피', look: { skin: 0x9a6038, top: 0xd8c8a0, bottom: 0xd8c8a0, belt: 0x6a4428, hair: 0x1a1410 }, x: FENCE[0] - 1.6, z: FENCE[1] + 0.8, face: 1.2 }); }
/* coachQ's end: Keti, back at the stable afterwards */
{ const f0 = QS.coachQ && QS.coachQ.finish; if (QS.coachQ) QS.coachQ.finish = function (s) { if (f0) f0.apply(this, arguments); const kp = Game.npc('stKeeper'); if (kp) { kp.x = kp.d.x; kp.z = kp.d.z; kp.walk = null; } }; }

// ------------------------------------------------------------------ 단단한 것 (가마 · 좌판 · 그림판 · 울타리 · 바위 · 마른 나무 · 장작더미는 뚫고 지나가지 못해요)
if (Dp && Dp.solid) { const got = (k, n) => s => (((s.flags.eq || {})[k] || {}).s | 0) >= n;
  Dp.solid(KILN[0], KILN[1], { r: 1.15 }, { h: 1.5 }); Dp.solid(STALL[0], STALL[1], { w: 2.2, d: 1, a: 0.2 }, { h: 0.9, when: got('kiln', 5) });
  Dp.solid(BOARD[0], BOARD[1], { w: 1.5, d: 0.2, a: Math.PI + 0.2 }, { h: 1.2, when: got('titi', 4) }); Dp.solid(BOULDER[0], BOULDER[1], { r: 1.0 }, { h: 1.3 });
  Dp.solid(DEADT[0], DEADT[1], { r: 0.24 }, { h: 2.6, when: s => !got('axe', 2)(s) || nestStay() }); Dp.solid(WELL7[0], WELL7[1], { w: 0.95, d: 0.4, a: 0.9 }, { h: 0.9, when: s => !!((s.flags.eq || {}).ham || {}).well }); Dp.solid(INETO[0] - .375, INETO[1] + .123, { w: 0.8, d: 0.75, a: 0.3 }, { h: 0.75, when: got('axe', 4) });
  Dp.solid(FENCE[0] - 0.5, FENCE[1] + 2.4, { w: 0.14, d: 6.6 }, { h: 1.1, when: s => { const d = (s.side || {}).done || {}, a = (s.side || {}).act || {}; return d.e_hunt !== undefined || !a.e_hunt || got('hunt', 5)(s); } }); }

// ------------------------------------------------------------------ 보이는 것 (올무 · 가마와 불 · 좌판 · 그림판 · 나루 판자 · 바위 · 장작 · 머리에 인 것 · 작은 바퀴)
const MS = {}, MP = []; let mk = 0;
function meshes() { const mkM = (seed, f) => { const g = new G.GB(seed); f(g); return G.R.mesh(g); };
  MS.snare = mkM(801, g => { g.cyl(0.03, 0.035, 0.7, 5, { at: [0, 0.35, 0], c: 0x6a4a30 }); g.cyl(0.18, 0.18, 0.02, 10, { at: [0, 0.12, 0.14], rx: 1.4, c: 0xc8b07a }); });
  MS.kiln = mkM(802, g => { g.sph(1.25, 12, 8, { at: [0, 0.2, 0], s: [1, 0.95, 1], c: 0xa87a52, j: 0.06 }); g.box(0.7, 0.6, 0.3, { at: [0, 0.35, 1.15], c: 0x2a1a10 }); g.cyl(0.25, 0.3, 0.5, 8, { at: [0, 1.4, 0], c: 0x9a6a46 }); });
  MS.pots = mkM(803, g => { for (let i = 0; i < 5; i++) g.lathe([[0, 0], [0.16, 0.02], [0.2, 0.14], [0.16, 0.28], [0.1, 0.32], [0.11, 0.36]], 9, { at: [(i % 3 - 1) * 0.42, (i > 2 ? 0.36 : 0), (i > 2 ? 0 : (i % 2) * 0.1)], c: [0xc0784a, 0xb06a3e, 0xc8885a][i % 3] }); });
  MS.bowl5 = mkM(828, g => { g.box(2.3, 0.03, 0.62, { at: [0.2, 0.015, 0], c: 0xc9b06a, j: 0.04 }); for (let i = 0; i < 5; i++) g.lathe([[0, 0], [0.09, 0.01], [0.15, 0.08], [0.17, 0.15], [0.165, 0.16], [0.14, 0.08], [0, 0.03]], 12, { at: [(i - 2) * 0.38 - 0.18, 0.03, (i % 2) * 0.04 - 0.02], c: [0xc0784a, 0xb06a3e, 0xc8885a][i % 3] }); }); /* (five straight bowls on a straw mat, room for one more at its end) */
  MS.bowlKid = mkM(829, g => { g.lathe([[0, 0], [0.06, 0.01], [0.1, 0.055], [0.115, 0.1], [0.11, 0.108], [0.09, 0.055], [0, 0.022]], 11, { at: [0, 0, 0], s: [1.12, 0.9, 0.9], c: 0xb8744a, j: 0.012 }); g.sph(0.034, 7, 5, { at: [0.118, 0.055, 0.02], s: [1.5, 0.55, 0.8], rz: -0.75, c: 0xb06a40 }); g.sph(0.016, 6, 5, { at: [-0.01, 0.06, 0.098], s: [1, 1.25, 0.35], c: 0x7a4a2c }); }); /* (smaller, lopsided, one ear drooping, a thumb print in its side) */
  MS.flame = mkM(834, g => { g.sph(1, 8, 7, { at: [0, 0.03, 0], s: [0.015, 0.04, 0.015], c: 0xffd890, j: 0 }); g.sph(1, 6, 5, { at: [0, 0.016, 0], s: [0.01, 0.016, 0.01], c: 0xff9a40, j: 0 }); });
  MS.wjar = mkM(833, g => { g.lathe([[0.001, 0], [0.16, 0.01], [0.27, 0.2], [0.29, 0.42], [0.2, 0.6], [0.185, 0.68], [0.21, 0.7], [0.18, 0.7], [0.165, 0.62]], 16, { c: 0xb4744a, ds: true, j: 0.03 }); g.cyl(0.165, 0.165, 0.01, 14, { at: [0, 0.6, 0], c: 0x6f9aa8 }); }); /* (the market's water jar) */
  MS.stallE = mkM(831, g => { g.box(2.2, 0.08, 1, { at: [0, 0.55, 0], c: 0x8a6a48 }); for (const [x, z] of [[-1, -0.4], [1, -0.4], [-1, 0.4], [1, 0.4]]) g.cyl(0.05, 0.05, 0.55, 5, { at: [x, 0.27, z], c: 0x6a4a30 }); }); /* (the bare stall waits for his bowls) */
  MS.stall = mkM(804, g => { g.box(2.2, 0.08, 1, { at: [0, 0.55, 0], c: 0x8a6a48 }); for (const [x, z] of [[-1, -0.4], [1, -0.4], [-1, 0.4], [1, 0.4]]) g.cyl(0.05, 0.05, 0.55, 5, { at: [x, 0.27, z], c: 0x6a4a30 }); for (let i = 0; i < 6; i++) g.lathe([[0, 0], [0.13, 0.02], [0.16, 0.12], [0.12, 0.24], [0.09, 0.27]], 8, { at: [-0.8 + i * 0.32, 0.6, (i % 2) * 0.2 - 0.1], c: [0xc0784a, 0xb06a3e, 0xc8885a][i % 3] }); });
  /* the river she saw: water, reeds, the sun, and a goose that looks straight out of the picture · high for the grown-ups or as low as she sits */
  const picture = (g, dy) => { for (const x of [-0.7, 0.7]) g.cyl(0.05, 0.06, 1.85 + dy, 5, { at: [x, (1.85 + dy) / 2, 0], c: 0x6a4a30 }); g.box(1.5, 1.0, 0.05, { at: [0, 1.35 + dy, 0.03], c: 0xe8dcc0 }); g.box(1.38, 0.24, 0.02, { at: [0, 1.0 + dy, 0.062], c: 0x3a7aa0 }); g.box(1.38, 0.03, 0.02, { at: [0, 1.06 + dy, 0.074], c: 0x8ab8cc }); g.sph(0.1, 10, 6, { at: [0.5, 1.7 + dy, 0.06], s: [1, 1, 0.25], c: 0xe8a838 });
    for (let i = 0; i < 9; i++) { const x = -0.64 + i * 0.052 + (i % 3) * 0.012, h = 0.3 + (i % 4) * 0.07; g.box(0.014, h, 0.012, { at: [x, 1.12 + dy + h / 2, 0.064], rz: 0.05 * ((i % 3) - 1), c: [0x5a8a44, 0x6f9a50][i % 2] }); if (i % 2) g.sph(0.022, 5, 4, { at: [x, 1.14 + dy + h, 0.068], s: [0.8, 2, 0.6], c: 0x7a5230 }); }
    g.sph(0.17, 10, 7, { at: [0.14, 1.22 + dy, 0.062], s: [1.35, 0.8, 0.22], c: 0x9a7c58 }); g.sph(0.12, 8, 6, { at: [0.08, 1.2 + dy, 0.072], s: [1.1, 0.8, 0.22], c: 0xe4dac2 }); g.box(0.06, 0.24, 0.02, { at: [0.0, 1.4 + dy, 0.07], rz: 0.14, c: 0xcdb48e }); g.sph(0.075, 9, 7, { at: [-0.02, 1.55 + dy, 0.072], s: [1, 1, 0.3], c: 0xd8c4a0 });
    for (const q of [-1, 1]) { g.sph(0.019, 7, 5, { at: [-0.02 + q * 0.032, 1.565 + dy, 0.094], s: [1, 1, 0.5], c: 0x14100c }); g.sph(0.006, 5, 4, { at: [-0.014 + q * 0.032, 1.572 + dy, 0.104], c: 0xf4f0e6 }); } g.sph(0.026, 6, 4, { at: [-0.02, 1.525 + dy, 0.096], s: [1.1, 0.7, 0.8], c: 0xd87a48 }); };
  MS.board = mkM(805, g => picture(g, 0)); MS.boardLow = mkM(816, g => picture(g, -0.78));
  /* her next one: a face seen from close by · or the market seen from above */
  const sheet = (g, dy, face) => { g.box(0.62, 0.72, 0.03, { at: [0, 0.42 + dy, 0.02], c: 0xe6d8b8 }); for (const x of [-0.24, 0.24]) g.cyl(0.02, 0.025, 0.86 + dy, 5, { at: [x, (0.86 + dy) / 2, -0.01], c: 0x6a4a30 });
    if (face) { g.sph(0.17, 12, 9, { at: [0, 0.45 + dy, 0.03], s: [0.86, 1.1, 0.16], c: 0xb47a4c }); g.box(0.36, 0.1, 0.02, { at: [0, 0.61 + dy, 0.052], c: 0x1c1410 }); for (const q of [-1, 1]) { g.sph(0.026, 7, 5, { at: [q * 0.06, 0.48 + dy, 0.056], s: [1.5, 0.8, 0.4], c: 0x14100c }); g.box(0.06, 0.012, 0.01, { at: [q * 0.06, 0.525 + dy, 0.058], rz: q * -0.12, c: 0x1c1410 }); } for (let i = 0; i < 5; i++) g.sph(0.012, 5, 4, { at: [(i - 2) * 0.026, 0.365 + dy + Math.abs(i - 2) * 0.008, 0.056], s: [1.3, 0.8, 0.5], c: 0x8a3a2a }); g.box(0.26, 0.05, 0.02, { at: [0, 0.23 + dy, 0.05], c: 0xe0b040 }); }
    else { const C6 = [0x1c1410, 0x2a1e16, 0x6a5a48, 0x1c1410, 0xc89868, 0x2a1e16]; for (let i = 0; i < 17; i++) { const a = i * 2.4, r = 0.05 + 0.055 * Math.sqrt(i) ; g.sph(0.03, 8, 5, { at: [Math.cos(a) * r, 0.42 + dy + Math.sin(a) * r * 1.15, 0.04], s: [1, 1, 0.3], c: C6[i % 6] }); } g.sph(0.042, 10, 6, { at: [0, 0.42 + dy, 0.042], s: [1, 1, 0.3], c: 0xe8b838 }); g.sph(0.03, 8, 5, { at: [0, 0.42 + dy, 0.052], s: [1, 1, 0.3], c: 0x1c1410 }); } };
  MS.sheetLow = mkM(817, g => sheet(g, 0.02, 1)); MS.sheetHigh = mkM(818, g => sheet(g, 0.75, 0));
  MS.plank = mkM(806, g => { for (let i = 0; i < 6; i++) g.box(0.5, 0.08, 3.2, { at: [(i - 2.5) * 0.55, 0.05, 0], c: [0x8a6a48, 0x7a5a3a][i % 2], j: 0.06 }); for (const s of [-1, 1]) g.cyl(0.08, 0.1, 1.0, 6, { at: [s * 1.6, 0.2, 1.5], c: 0x5a4028 }); });
  MS.rock = mkM(807, g => { g.sph(1.0, 9, 7, { at: [0, 0.6, 0], s: [1.3, 0.8, 1], c: 0xb0a48a, j: 0.06 }); g.box(0.02, 0.6, 1.2, { at: [0.3, 0.75, 0], ry: 0.3, c: 0x6a6050 }); });
  MS.slab = mkM(808, g => g.box(0.9, 0.14, 0.7, { at: [0, 0.07, 0], c: 0xb8ac94, j: 0.06 }));
  /* the stone full of lentils (flat round fossils), lying · standing by the well · and what comes out of the kiln that was floored with it */
  const lentils = (g, n, w, d, y, seed) => { for (let i = 0; i < n; i++) { const a = i * 2.39996 + seed, r = Math.sqrt((i + 0.5) / n), x = Math.cos(a) * r * w * 0.46, z = Math.sin(a) * r * d * 0.46, k = 0.022 + 0.012 * ((i * 7) % 5) / 5; g.sph(k, 7, 4, { at: [x, y, z], s: [1, 0.34, 1], c: [0xd8ccb0, 0xcabd9e, 0x9a8c72][i % 3] }); } };
  MS.slabL = mkM(819, g => { g.box(0.9, 0.14, 0.7, { at: [0, 0.07, 0], c: 0xb8ac94, j: 0.06 }); lentils(g, 47, 0.9, 0.7, 0.142, 0.4); });
  MS.bricksL = mkM(820, g => { for (let i = 0; i < 5; i++) { const x = (i % 3 - 1) * 0.42 + (i > 2 ? 0.2 : 0), y = i > 2 ? 0.17 : 0; g.box(0.36, 0.15, 0.22, { at: [x, y + 0.085, 0], ry: 0.06 * (i % 2 ? 1 : -1), c: [0xb87a50, 0xa86c44][i % 2], j: 0.03 }); for (let k = 0; k < 7; k++) g.sph(0.016, 6, 4, { at: [x - 0.12 + (k * 0.083) % 0.25, y + 0.162, -0.07 + (k * 0.057) % 0.14], s: [1, 0.35, 1], c: 0x8a5434 }); } });
  /* the owls: the grown one at night, the two chicks in their hollow, in the basket, in the wall */
  const owl = (g, x, y, z, k, kid) => { g.sph(0.13 * k, 9, 7, { at: [x, y + 0.16 * k, z], s: [0.95, 1.3, 0.9], c: kid ? 0xd6cab2 : 0x9c7c54 }); if (!kid) for (const q of [-1, 1]) g.sph(0.1 * k, 7, 6, { at: [x + q * 0.09 * k, y + 0.15 * k, z - 0.03 * k], s: [0.5, 1.35, 0.95], c: 0x7e6040 }); g.sph(0.12 * k, 9, 7, { at: [x, y + 0.36 * k, z], s: [1.1, 0.95, 0.95], c: kid ? 0xe2d8c2 : 0xa8865c }); g.sph(0.1 * k, 9, 6, { at: [x, y + 0.355 * k, z + 0.055 * k], s: [1.05, 0.95, 0.6], c: 0xf2e9d6 });
    for (const q of [-1, 1]) { g.sph(0.027 * k, 7, 5, { at: [x + q * 0.043 * k, y + 0.375 * k, z + 0.108 * k], s: [1, 1, 0.5], c: 0x120d0a }); g.sph(0.008 * k, 5, 4, { at: [x + q * 0.043 * k + 0.008 * k, y + 0.384 * k, z + 0.122 * k], c: 0xf6f2ea }); } g.sph(0.017 * k, 5, 4, { at: [x, y + 0.342 * k, z + 0.12 * k], s: [0.7, 1.4, 0.8], c: 0xd8a868 }); };
  MS.owl = mkM(821, g => owl(g, 0, 0, 0, 1.05, false));
  MS.hollow = mkM(822, g => { g.sph(0.16, 10, 8, { at: [0, 0, 0], s: [0.86, 1.15, 0.42], c: 0x2a1e14 }); }); MS.chicks = mkM(827, g => { owl(g, -0.052, -0.15, 0.03, 0.4, true); owl(g, 0.056, -0.16, 0.035, 0.38, true); }); /* (the hole · and the two in it, who bob and turn their heads) */
  MS.wallNest = mkM(823, g => { g.box(0.44, 0.34, 0.06, { at: [0, 0, 0], c: 0x3a281a }); for (let i = 0; i < 9; i++) g.box(0.2, 0.012, 0.012, { at: [-0.14 + (i * 0.037) % 0.3, -0.15 + (i % 3) * 0.012, 0.05], ry: 0.5 * ((i % 3) - 1), rz: 0.2 * ((i % 4) - 1.5), c: [0xc8ae6a, 0xb09552][i % 2] }); owl(g, -0.085, -0.15, 0.03, 0.5, true); owl(g, 0.09, -0.155, 0.035, 0.47, true); });
  MS.nest = mkM(824, g => { g.lathe([[0, 0.02], [0.2, 0.02], [0.27, 0.12], [0.3, 0.24], [0.31, 0.25], [0.27, 0.23], [0.2, 0.12], [0, 0.11]], 16, { c: 0xb89458, j: 0.05 }); for (let i = 0; i < 12; i++) g.box(0.24, 0.012, 0.012, { at: [Math.cos(i * 1.9) * 0.12, 0.17 + (i % 3) * 0.014, Math.sin(i * 1.9) * 0.12], ry: i * 0.8, rz: 0.15 * ((i % 3) - 1), c: [0xc8ae6a, 0xd8c080][i % 2] }); owl(g, -0.09, 0.12, 0.02, 0.62, true); owl(g, 0.1, 0.12, 0.0, 0.58, true); });
  /* the hand mill the stone cutters sent · the little fair by the ford */
  MS.quern = mkM(825, g => { g.box(0.62, 0.11, 1.0, { at: [0, 0.055, 0], c: 0xb0a48a, j: 0.05 }); g.box(0.56, 0.08, 0.98, { at: [0, 0.17, 0], rx: 0.1, c: 0xc2b69c, j: 0.03 }); g.sph(0.17, 9, 5, { at: [0, 0.17, 0.36], s: [1.3, 0.22, 0.8], c: 0xf0e8d4 }); g.lathe([[0, 0], [0.13, 0.01], [0.17, 0.09], [0.18, 0.1], [0.14, 0.05], [0, 0.03]], 12, { at: [0.52, 0, 0.3], c: 0xb0764a }); }); /* (low enough for the hands of someone kneeling at it) */
  MS.rubber = mkM(830, g => { g.cyl(0.055, 0.055, 0.44, 9, { rz: Math.PI / 2, c: 0x9c917c }); });
  const sk = (g, x, z, k) => { const c = [0xb0905c, 0xa4844f, 0xba9a66][Math.abs(Math.round(x * 7 + z * 5)) % 3]; g.lathe([[0, 0], [0.17 * k, 0.01], [0.215 * k, 0.1 * k], [0.205 * k, 0.28 * k], [0.13 * k, 0.43 * k], [0.05 * k, 0.48 * k], [0.085 * k, 0.56 * k], [0, 0.53 * k]], 11, { at: [x, 0, z], c, j: 0.025 }); g.cyl(0.056 * k, 0.056 * k, 0.03, 8, { at: [x, 0.48 * k, z], c: 0x6e4c2c }); };
  for (const [nm, n] of [['sack4', 4], ['sack3', 3]]) MS[nm] = mkM(830 + n, g => { for (let i = 0; i < n; i++) sk(g, (i % 2) * 0.47 - 0.24 + [0.03, -0.05, 0.07, 0.02][i], (i >> 1) * 0.43 + [0, 0.13, 0.03, 0.12][i], [1, 0.9, 1.06, 0.86][i]); });
  MS.sackN = mkM(917, g => { g.lathe([[0.001, 0], [0.15, 0.01], [0.19, 0.09], [0.18, 0.22], [0.12, 0.33], [0.05, 0.38], [0.075, 0.44], [0.001, 0.43]], 14, { at: [0, 0, 0], c: 0xc8ac78, j: 0.05 }); g.cyl(0.056, 0.056, 0.025, 10, { at: [0, 0.38, 0], c: 0x7a5a34 }); });
  MS.sack11 = mkM(835, g => sk(g, 0, 0, 1.35)); MS.sack1 = mkM(836, g => sk(g, 0, 0, 1));
  MS.pots4 = mkM(837, g => { for (let i = 0; i < 4; i++) { const k = 1 + (i % 3) * 0.14, x = (i - 1.5) * 0.42, z = (i % 2) * 0.16, c = [0xb0764a, 0x9c6238, 0xc08858, 0xa86c40][i]; g.lathe([[0, 0], [0.1 * k, 0.01], [0.17 * k, 0.1], [0.16 * k, 0.19], [0.12 * k, 0.24], [0.14 * k, 0.26], [0, 0.25]], 12, { at: [x, 0, z], c }); g.sph(0.03, 6, 5, { at: [x, 0.285, z], c: 0x8a5a34 }); } });
  MS.fair = mkM(826, g => { const mat = (x, z, c) => { g.box(1.5, 0.025, 1.05, { at: [x, 0.02, z], c }); for (const q of [-0.66, 0.66]) g.box(0.06, 0.03, 1.05, { at: [x + q, 0.022, z], c: 0x8a5a38 }); }; mat(-1.75, 0, 0xc8ac72); mat(0, 0.15, 0xbfa066); mat(1.75, 0, 0xc8ac72);
    for (const [x, z] of [[-2.05, -0.1], [-1.5, 0.12]]) { g.lathe([[0, 0.01], [0.2, 0.01], [0.25, 0.16], [0.21, 0.16], [0, 0.14]], 14, { at: [x, 0.03, z], c: 0xa8834c }); for (let i = 0; i < 11; i++) g.sph(0.036, 6, 4, { at: [x + Math.cos(i * 2.4) * 0.045 * Math.sqrt(i), 0.2 + 0.02 * (i % 2), z + Math.sin(i * 2.4) * 0.045 * Math.sqrt(i)], s: [1.4, 0.9, 0.9], c: 0x5a2e18 }); } /* dates */
    for (let i = 0; i < 5; i++) g.cyl(0.015, 0.1, 0.22, 8, { at: [-0.5 + i * 0.24, 0.14, 0.1 + (i % 2) * 0.24], c: 0xf0ece4 }); /* cones of salt */
    for (let i = 0; i < 14; i++) g.sph(0.055, 7, 5, { at: [1.4 + (i % 5) * 0.12, 0.08 + (i > 9 ? 0.08 : 0), -0.2 + Math.floor(i / 5) * 0.15], s: [1, 0.92, 1], c: [0xc89048, 0xb87838, 0xe0cfa8][i % 3] }); /* onions */ g.box(0.3, 0.12, 0.46, { at: [2.22, 0.09, 0.1], c: 0xb0a48a, j: 0.05 }); g.cyl(0.04, 0.04, 0.24, 8, { at: [2.22, 0.18, 0.05], rz: Math.PI / 2, c: 0x9c917c }); });
  MS.logsDry = mkM(832, g => { for (let i = 0; i < 7; i++) g.cyl(0.07, 0.08, 0.7, 6, { at: [(i - 3) * 0.19, 0.08, (i % 2) * 0.05], rx: Math.PI / 2, ry: (i % 3 - 1) * 0.06, c: [0xa88a5e, 0x9a7a50][i % 2] }); }); /* (laid out side by side in the sun) */
  MS.logs = mkM(809, g => { for (let i = 0; i < 7; i++) g.cyl(0.07, 0.08, 0.7, 6, { at: [(i % 4 - 1.5) * 0.18, 0.08 + Math.floor(i / 4) * 0.14, 0], rx: Math.PI / 2, c: [0xa88a5e, 0x9a7a50][i % 2] }); });
  MS.wheel = mkM(810, g => { g.cyl(0.32, 0.32, 0.06, 14, { at: [0, 0.33, 0], rx: Math.PI / 2, c: 0x9a7448 }); g.cyl(0.08, 0.08, 0.1, 8, { at: [0, 0.33, 0], rx: Math.PI / 2, c: 0x6a4a30 }); });
  MS.wheat = mkM(812, g => { g.box(8.2, 0.03, 6.2, { at: [0, 0.015, 0], c: 0x8a7448 }); for (let r = 0; r < 6; r++) for (let i = 0; i < 12; i++) for (let k = 0; k < 3; k++) { const x = (i - 5.5) * 0.66 + (k - 1) * 0.16 + (r % 2) * 0.2, z = (r - 2.5) * 1.0 + (k % 2) * 0.14, tr = r >= 2 && r <= 3 && i >= 4 && i <= 7;
      g.cyl(0.025, 0.035, tr ? 0.3 : 0.85, 4, { at: [x, tr ? 0.1 : 0.42, z], rz: tr ? 1.25 : 0.06 * (k - 1), c: tr ? 0x9a8a50 : 0xd0b058 }); if (!tr) g.sph(0.07, 4, 3, { at: [x + 0.06 * (k - 1), 0.88, z], s: [0.7, 1.7, 0.7], c: 0xe4c46a }); } }); /* Pepi's wheat on its tilled earth, trampled in the middle */ /* Pepi's wheat, trampled in the middle */
  MS.fence = mkM(813, g => { for (let i = 0; i < 5; i++) g.cyl(0.06, 0.07, 1.1, 5, { at: [0, 0.55, (i - 2) * 1.6], c: 0x6a4a30 }); for (const y of [0.45, 0.85]) g.box(0.06, 0.06, 6.6, { at: [0, y, 0], c: 0x7a5a3a }); });
  MS.fenceB = mkM(814, g => { for (const i of [0, 1, 3, 4]) g.cyl(0.06, 0.07, 1.1, 5, { at: [0, 0.55, (i - 2) * 1.6], c: 0x6a4a30 }); g.cyl(0.06, 0.07, 1.1, 5, { at: [0.35, 0.18, 0], rz: 1.3, c: 0x6a4a30 }); for (const [z0, z1] of [[-3.3, -1.0], [1.0, 3.3]]) for (const y of [0.45, 0.85]) g.box(0.06, 0.06, z1 - z0, { at: [0, y, (z0 + z1) / 2], c: 0x7a5a3a }); });
  MS.plankB = mkM(815, g => { for (let i = 0; i < 4; i++) g.box(0.5, 0.08, 2.6, { at: [(i - 1.5) * 0.9, 0.04, (i % 2) * 0.6], ry: (i - 1.5) * 0.4, rz: (i % 2 ? 0.25 : -0.2), c: [0x6a5038, 0x5a4430][i % 2] }); }); /* broken planks in the shallows */
  MS.dead = mkM(811, g => { g.cyl(0.14, 0.22, 2.6, 6, { at: [0, 1.3, 0], c: 0x7a6a58 }); g.sph(0.25, 9, 7, { at: [0, 1.47, 0.03], s: [1, 1.35, 0.85], c: 0x7a6a58, j: 0.04 }); /* (the swelling round the old knot hole) */ for (let i = 0; i < 4; i++) g.cyl(0.04, 0.07, 1.4, 5, { at: [Math.cos(i * 1.6) * 0.4, 2.4, Math.sin(i * 1.6) * 0.4], rz: Math.cos(i * 1.6) * 0.7, rx: Math.sin(i * 1.6) * 0.7, c: 0x8a7a66 }); }); MS.ok = 1; }
const fishMesh = () => MS.fishM || (MS.fishM = (() => { const g = new G.GB(823); g.sph(0.1, 10, 8, { s: [0.32, 0.72, 1.7], c: 0x6a7f78, j: 0.02 }); g.sph(0.09, 9, 7, { at: [0, -0.03, 0.01], s: [0.24, 0.5, 1.5], c: 0xd6dcd0, j: 0 }); for (const q of [-1, 1]) g.box(0.012, 0.055, 0.11, { at: [0, q * 0.035, -0.2], rx: q * 0.55, c: 0x5e6e68 }); g.box(0.01, 0.05, 0.1, { at: [0, 0.085, 0.0], c: 0x6a7a74 }); g.sph(0.011, 5, 4, { at: [0.019, 0.016, 0.1], c: 0x1a1a1a, j: 0 }); g.sph(0.011, 5, 4, { at: [-0.019, 0.016, 0.1], c: 0x1a1a1a, j: 0 }); return G.R.mesh(g); })());
const put = (list, mesh, x, z, ry, dy) => { const m = MP[mk] || (MP[mk] = G.m4()); mk++; G.m4trs(m, x, hAt(x, z) + (dy || 0), z, ry || 0, 0, 0, 1, 1, 1); list.push({ mesh, m, outline: true }); };
const dy0 = EP.dyn; EP.dyn = function (list, s) { if (dy0) dy0.apply(this, arguments); if (!s || Game.mode !== 'play' || !s.flags) return; try { if (!MS.ok) meshes(); mk = 0; const eq = s.flags.eq || {}, p = P(), within = (q, r) => Math.hypot(q[0] - p.x, q[1] - p.z) < (r || 70);
    const g = k => (eq[k] && eq[k].s) | 0;
    if (on('e_hunt') && g('hunt') >= 2 && within(SNARE)) put(list, MS.snare, SNARE[0], SNARE[1], 0.4);
    if (FLOP && on('l_fish') && g('fish') === 3) { const m = MP[mk] || (MP[mk] = G.m4()); mk++; G.m4trs(m, FLOP.x, FLOP.y, FLOP.z, FLOP.ry, 0, FLOP.rz, 1, 1, 1); list.push({ mesh: fishMesh(), m, outline: true }); } else if (FLOP && g('fish') !== 3) FLOP = null;
    if (within(KILN, 60)) { put(list, MS.kiln, KILN[0], KILN[1], 0.6); if (on('d_brick') && g('kiln') === 2 && G.Fire && G.Fire.emit) G.Fire.emit(KILN[0] + Math.sin(0.6) * 1.2, hAt(KILN[0], KILN[1]) + 0.3, KILN[1] + Math.cos(0.6) * 1.2, 0.6, 0.25, 1 / 60); }
    if (BOWLS && on('d_brick') && g('kiln') === 3) { put(list, MS.bowl5, BOWLS.x, BOWLS.z, BOWLS.ry, 0.01); if (BOWLS.kid) put(list, MS.bowlKid, BOWLS.kid.x, BOWLS.kid.z, 2.2, 0.04); } else if (BOWLS && g('kiln') !== 3) BOWLS = null;
    if (CARRY === 'claylamp' && !KINDLE && p.holdProp === CARRY && p.rig && p.rig.world) { const w = p.rig.world[G.HBI.handR], m = MP[mk] || (MP[mk] = G.m4()), q = 1 + 0.14 * Math.sin((Game.now ? Game.now() : performance.now() / 1000) * 11); mk++; if (isFinite(w[13])) { G.m4trs(m, w[12] + Math.sin(p.face) * 0.15, w[13] + 0.055, w[14] + Math.cos(p.face) * 0.15, 0, 0, 0, 1, q, 1); list.push({ mesh: MS.flame, m, shadow: false }); } }
    if (DROP && within(WIDOW)) { if (on('dq_sack') && (dq().sack | 0) <= 3) put(list, MS.sackN, WIDOW[0] + 1.0, WIDOW[1] - 1.5, 0.4); else DROP = 0; }
    if (on('dq_boy') && within(JAR)) { put(list, MS.wjar, JAR[0], JAR[1], 0); G.Pool.put(JAR[0], G.Game.W().heightAt(JAR[0], JAR[1]) + 0.61, JAR[1], 0.164, { deep: 0.6, mir: false }); }
    if (on('d_brick') && g('kiln') >= 3 && g('kiln') < 5 && within(STALL)) put(list, MS.stallE, STALL[0], STALL[1], 0.2);
    if (g('kiln') >= 5 && within(STALL)) put(list, MS.stall, STALL[0], STALL[1], 0.2);
    if (g('titi') >= 4 && within(BOARD)) { { const rz = leanNow(), m = MP[mk] || (MP[mk] = G.m4()); mk++; G.m4trs(m, BOARD[0], hAt(BOARD[0], BOARD[1]) - 0.7 * Math.abs(Math.sin(rz)), BOARD[1], BRY, 0, rz, 1, 1, 1); list.push({ mesh: lowBoard() ? MS.boardLow : MS.board, m, outline: true }); } /* (it leans: one foot has sunk into the sand) */ const h = Dp && Dp.got('x_photo', 'heard'); if (h && h['1'] !== undefined) put(list, lowBoard() ? MS.sheetLow : MS.sheetHigh, BOARD[0] - 1.25, BOARD[1] + 0.25, Math.PI + 0.2); } /* (the painting toward the street · and her next one) */
    if (within(FORD, 80)) { const wl = (Game.W().water || { level: 0 }).level; if (g('grain') >= 1) { const m = MP[mk] || (MP[mk] = G.m4()); mk++; G.m4trs(m, FORD[0] - 1.6, Math.max(hAt(FORD[0] - 1.6, FORD[1]), wl + 0.12), FORD[1], Math.PI / 2, 0, 0, 1, 1, 1); list.push({ mesh: MS.plank, m, outline: true }); } else if (on('dl_grain')) { const m = MP[mk] || (MP[mk] = G.m4()); mk++; G.m4trs(m, FORD[0] - 2.4, wl - 0.05, FORD[1] + 0.6, 0.3, 0, 0, 1, 1, 1); list.push({ mesh: MS.plankB, m, outline: true }); } } /* (broken in the water before · laid level to the bank after) */
    if (within(FIELD, 70)) { put(list, MS.wheat, FIELD[0] + 2.5, FIELD[1] - 3, 0.1); put(list, (g('hunt') >= 5 || !(on('e_hunt') || (S().side.done || {}).e_hunt !== undefined)) ? MS.fence : (g('hunt') >= 1 || on('e_hunt') ? MS.fenceB : MS.fence), FENCE[0] - 0.5, FENCE[1] + 2.4, 0); }
    if (QRN && within(QRN) && (g('grain') >= 6 || SACKS === 2)) { put(list, MS.quern, QRN[0], QRN[1], QRN[2]); let z = -0.08; const n = Game.npc('eg_south3'), w = n && n.act === 'cr_grind' && n.rig && n.rig.world; if (w && G.HBI) { const q = w[G.HBI.handL], r = w[G.HBI.handR]; if (q && r) z = Math.max(-0.3, Math.min(0.3, ((q[12] + r[12]) / 2 - QRN[0]) * Math.sin(QRN[2]) + ((q[14] + r[14]) / 2 - QRN[1]) * Math.cos(QRN[2]))); } put(list, MS.rubber, QRN[0] + Math.sin(QRN[2]) * z, QRN[1] + Math.cos(QRN[2]) * z, QRN[2], 0.265 - z * 0.1); } /* (the stone goes with his hands) */
    if (on('dl_grain') && (SACKS || g('grain') >= 6)) { const F = southXY(); if (F && within(F.at(0, 0))) { const sp = [['sack4', -2.75], ['sack3', -1.3], ['sack3', 0.05]], v = chose('dl_grain', 'eleven'); for (const [m, o] of sp) { const q = F.at(0.62, o); put(list, MS[m], q[0], q[1], F.a); } if (v) { const q = F.at(0.75, 2.5); put(list, v === 'split' ? MS.sack11 : MS.sack1, q[0], q[1], F.a + 0.3); if (v === 'own') { const r = F.at(1.5, 0.6); put(list, MS.pots4, r[0], r[1], F.a); } } } } else if (SACKS) SACKS = null; if (G.FairOn && G.FairOn(s) && within(FAIR)) put(list, MS.fair, FAIR[0], FAIR[1], 0.1);
    if (within(BOULDER)) put(list, MS.rock, BOULDER[0], BOULDER[1], 0.3); if (SPLIT && within(BOULDER)) { const m = MP[mk] || (MP[mk] = G.m4()); mk++; G.m4trs(m, SLABAT[0], hAt(SLABAT[0], SLABAT[1]) + 0.01, SLABAT[1], 0.5, 0, 0, 1, 1, 1); list.push({ mesh: MS.slabL, m, outline: true }); } /* (the stone that has just come off, its inside upward) */ if (g('ham') >= 3 && within(SABUK)) { const fl = chose('l_hammer', 'slab') === 'floor'; put(list, fl ? MS.slabL : MS.slab, SABUK[0], SABUK[1], 0.2); if (fl && !on('l_hammer')) put(list, MS.bricksL, SABUK[0] + 1.5, SABUK[1] + 0.3, -0.3); }
    if (eq.ham && eq.ham.well && within(WELL7)) { const m = MP[mk] || (MP[mk] = G.m4()); mk++; G.m4trs(m, WELL7[0], hAt(WELL7[0], WELL7[1]) + 0.36, WELL7[1], 0.9, 1.25, 0, 1, 1, 1); list.push({ mesh: MS.slabL, m, outline: true }); { const bx = WELL7[0] - Math.sin(0.9) * 0.34, bz = WELL7[1] - Math.cos(0.9) * 0.34, m2 = MP[mk] || (MP[mk] = G.m4()); mk++; G.m4trs(m2, bx, hAt(bx, bz) - 0.12, bz, 2.1, 0, 0, 0.3, 0.42, 0.3); list.push({ mesh: MS.rock, m: m2, outline: true }); } /* (v58p a stone behind it: it leaned on nothing) */ } /* (leaning by the well, the pattern outward) */
    { const cut = g('axe') >= 2 && !nestStay(), day = s.time % 24, dark = day < 5.3 || day > 18.9; if (within(DEADT, 80) && !cut) { put(list, MS.dead, DEADT[0], DEADT[1], 0.4); if (!(nestMove() && g('axe') >= 1)) { { const hx = DEADT[0] + Math.sin(0.4) * 0.2, hz = DEADT[1] + Math.cos(0.4) * 0.2, tt = performance.now() / 1000, m = MP[mk] || (MP[mk] = G.m4()); put(list, MS.hollow, hx, hz, 0.4, 1.5); mk++; G.m4trs(m, hx, hAt(hx, hz) + 1.5 + Math.sin(tt * 2.1) * 0.007, hz, 0.4 + Math.sin(tt * 0.7) * 0.16, 0, 0, 1, 1, 1); list.push({ mesh: MS.chicks, m, outline: true }); } if (dark) put(list, MS.owl, DEADT[0] + 0.05, DEADT[1], 0.4, 2.6); } }
      if (on('l_axe') && nestMove() && g('axe') === 1 && within(DEADT)) put(list, MS.nest, DEADT[0] + 1.5, DEADT[1] + 1.3, 0.5); if (eq.axe && eq.axe.put && within(NESTW)) { put(list, MS.wallNest, NESTW[0], NESTW[1], Math.PI, NESTH); if (dark) put(list, MS.owl, NESTW[0] + 0.5, NESTW[1] + 0.15, Math.PI, G.BakeYard ? G.BakeYard.height + 0.05 : 2); } }
    if (g('axe') >= 3 && within(INETO)) put(list, g('axe') > 3 ? MS.logsDry : MS.logs, INETO[0] - .375, INETO[1] + .123, 0.3);
    if (eq.keti && eq.keti.wheel && within(DADAT)) put(list, MS.wheel, DADAT[0] + 1.2, DADAT[1] - 0.8, 0.6);
    if (LOAD && p.carry === 'head') { const w = p.rig && p.rig.world && G.HBI && p.rig.world[G.HBI.head], hp = w && isFinite(w[13]) && Math.hypot(w[12] - p.x, w[14] - p.z) < 1.5 ? [w[12], w[13] + 0.44, w[14]] : [p.x, p.y + 2.2, p.z], m = MP[mk] || (MP[mk] = G.m4()); mk++;
      { const k = LOAD === 'pots' ? 0.7 : LOAD === 'nest' ? 0.95 : 0.8; G.m4trs(m, hp[0], hp[1], hp[2], p.face || 0, 0, 0, k, k, k); } list.push({ mesh: LOAD === 'pots' ? MS.pots : LOAD === 'nest' ? MS.nest : LOAD === 'slabL' ? MS.slabL : MS.slab, m, outline: true }); }
  } catch (e) { console.error('egyptq dyn', e); } };
/* the dead acacia can be cut for real: a tree node there while the lesson needs it */
G.EgyptQ = { sideFilm, sackHome, QS, E, haul, onLamp, WT: () => WT, films: { board: boardFilm, hollow: hollowFilm, split: splitFilm, doe: doeFilm, pair: huntPair, fish: fishFilm, bowl: bowlFilm, line: lineFilm, quern: quernFilm }, line: () => grainLine() };
})(window.G);
