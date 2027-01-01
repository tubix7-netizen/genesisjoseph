/* 약속의 길 — v18.85 곁이야기 「라. 옥」 깊게 (prisonq.js · egyptq.js 다음 · 바탕은 prison.js)
   부탁 하나 = 서로 다른 일 3~5가지 · 함께 하는 사람 · 기다림(진짜 시간) · 흔적. 한 부탁 안에서 같은 놀이를 두 번 쓰지 않아요.
   예전에는 「옥에 가둘 자」 셋이 모두 「쫓아가 붙잡기 → 가두기」였어요. 이제 셋이 서로 달라요.
   ① 빵 도둑 메르(x_jail1): 화덕 주인 이야기 → 빵 부스러기 따라가기 → 숨은 메르에게 빵을 건네며 말 걸기(고르기, 쫓지 않음) → 함께 옥으로 → 화덕 주인에게 메르의 말 전하기
      흔적: 서쪽 마을 화덕 곁 「배고픈 이는 하나 가져가오」 빵 바구니
   ② 자루 도둑 세베크(x_jail2): 곳간 앞 수레 자국 읽기(고르기) → 쫓아가 붙잡기(달리기 · 하나만 남은 쫓기) → 갈대밭에 숨긴 자루 되싣기(세기) → 옥에 가두기
      흔적: 남쪽 마을 곳간 문 앞의 자루 다섯
   ③ 가짜 저울 상인 카(x_jail3): 나루 사람들 말 듣기 → 카의 추와 궁의 바른 추 달아 보기(균형) → 깎인 추를 보이기(카가 순순히 따라옴) → 옥에 가두기 → 속인 만큼 곡식 되돌려 주기(세기)
      흔적: 나루의 「바른 추」 상
   ④ 잃어버린 열쇠꾸러미(x_keys): 데디의 말 → 데디처럼 항아리에 물 길어 붓기(리듬) → 짚더미 뒤지기 → 해 질 녘까지 옥 문 곁에서 기다리기 → 셋이 함께 감방 문 잠그기(세기)
      흔적: 옥 문 곁 열쇠 걸이
   ⑤ 억울한 죄수(x_wrong): 창살 사이로 네브카에게 물 한 그릇 → 하피의 이야기 → 바람 부는 한낮까지 노점 곁에서 기다리기 → 바구니에서 은잔 → 간수장 → 감방 문을 열고 네브카와 함께 하피에게
      흔적: 네브카가 하피의 노점 곁에서 일해요
   저장: S.flags.pq = { mer, seb, ka, keys, wrong } (각각 { s, … }) · 옛 진행(S.flags.px)은 그대로 써요. */
'use strict';
(function (G) {
const Game = G.Game, EP = G.EP && G.EP.joseph; if (!Game || !EP || !EP.quests || !G.Life) return;
const QS = EP.quests, S = () => Game.S(), P = () => Game.P;
if (!QS.x_jail1 || !QS.x_keys || !QS.x_wrong) return;
const E = k => { const s = S(), f = s.flags.pq || (s.flags.pq = {}); return f[k] || (f[k] = { s: 0 }); };
const F = () => { const s = S(); return s.flags.px || (s.flags.px = { caught: {}, jailed: {}, keys: 0, wrong: 0, freed: 0 }); };
const on = id => { const s = S(); return !!(s && s.side && s.side.act && s.side.act[id]); };
const say = (l, cb) => G.UI.say(l, cb), narr = (c, cb) => G.UI.narr(c, cb), toast = m => G.UI.toast(m), pop = (a, b, c) => (G.UI.pop || G.UI.toast)(a, b, c);
const sfx = (n, o) => G.Audio && G.Audio.sfx(n, o);
const nm = id => { const n = Game.npc(id) || (EP.npcs || []).find(d => d.id === id); return n ? n.name : id; };
const L = (id, t, e) => ({ n: nm(id), t, e }), N = (n, t, e) => ({ n, t, e }), J = (t, e) => ({ n: '요셉', t, e }), T = t => ({ n: '', t });
const hAt = (x, z) => Game.W().heightAt(x, z), hour = () => S().time % 24;
const mg = (kind, o, then) => G.UI.minigame(kind, o, ok => { if (!ok) { toast('한 번 더 해 봐요'); return; } then(); });
const ask = (q, right, wrong, then, again) => say([{ n: '', t: q, choices: [right].concat(wrong).sort(() => Math.random() - 0.5).map(c => ({ t: c[0], then: () => setTimeout(() => { if (c === right) then(); else say([T(c[1])], () => again && again()); }, 30) })) }], null);
const bub = (id, t) => { if (G.Life.bubble && Game.npc(id)) G.Life.bubble(id, t, 2.8); };
const sitP = on0 => { P().cpose = on0 ? { k: 'sitg', t: 0, dur: 90, hold: true } : null; };
const stageObj = (key, list) => list.map(([t, k]) => ({ t, ok: typeof k === 'function' ? k : () => (E(key).s | 0) >= k }));
const near = (q, r) => !!q && Math.hypot(P().x - q[0], P().z - q[1]) < r;
const npcNear = (id, r) => { const n = Game.npc(id); return !!n && Math.hypot(n.x - P().x, n.z - P().z) < r; };
function walkWith(id, on0) { const n = Game.npc(id); if (!n) return; if (on0) { n.walk = null; n.sit = false; n._wd = n._wd || n.wander; n.wander = null; Game.npcFollow(id, true); } else Game.npcFollow(id, false); }
function standAt(id, q, face) { const n = Game.npc(id); if (!n) return; Game.npcFollow(id, false); n.walk = null; Game.npcTo(id, q[0], q[1], face || 0, false); n.wander = null; }
const fin = id => { const n = Game.npc(id); if (n) n.talking = false; };
/* a real wait (time runs only while he stays near) */
let WT = null;
function waitAt(key, at, r, secs, endH, done) { if (G.Overnight && G.Overnight.need(endH)) { const A = arguments; G.Overnight.ask(() => waitAt.apply(null, A)); return; } /* v18.93 a daytime hour already gone: sleep here, go on tomorrow */ const h = hour(); if (!(h >= 6 && h < endH)) { done(); return; } const hours = endH - h; WT = { key, at, r, left: secs, rate: hours / secs, done, endH, note: 0 }; sitP(true); G.UI.quest(); }
const waiting = k => !!(WT && WT.key === k);

// ------------------------------------------------------------------ places (all on open ground · checked against the walls)
const OVENW = [-137, -33], CRUMB = [-131, -27], MER = [-128, -30];           /* ① the west village oven, the crumbs, where Mer hides */
const TRK = [-146, 134], STASH = [-93, 141];                                 /* ② the south granary door, the sacks hidden in the reeds */
const KAST = [-88, -63], RET = [-93, -66];                                   /* ③ Ka's scales at the north landing, the people he cheated */
const JAR = [-42.6, 11.2], GATEIN = [-30, 8.6], HOOK = [-37.5, 13.52];         /* ④ the yard's water jar, inside the prison gate (the gate posts stand at z 14), the key hook on the wall's inner face */
const CELL1 = [-35.5, -8], BARS1 = [-35.5, -4.1], STALLH = [-13.5, -74], NEBST = [-16.6, -72.2]; /* ⑤ Nebka's cell, its bars, beside Hapi's stall */
const CELLS = { culMer: [-30, -4.1], culSebek: [-24.5, -4.1], culKa: [-41, -4.1] };

// ------------------------------------------------------------------ ① 빵 도둑 메르
Object.assign(QS.x_jail1, { title: '옥에 가둘 자 · 빵 도둑 메르',
  offer: [N('간수장', '총리님, 서쪽 마을 화덕에서 빵 열두 덩이를 훔쳐 간 자가 있습니다. 메르라는 젊은이랍니다.'), N('간수장', '우리 간수들이 가면 숨어 버립니다. 화덕 주인 말부터 들어 보시지요. 붙잡아 이 옥으로 데려와 주십시오.')],
  obj: stageObj('mer', [['서쪽 마을 화덕 주인의 이야기 듣기', 1], ['흘린 빵 부스러기 따라가기', 2], ['숨은 메르에게 빵을 건네며 말 걸기', 3], ['옥의 빈 감방 앞에서 「옥에 가두기」', () => !!F().jailed.culMer], ['화덕 주인에게 메르의 말 전하기', 4]]),
  loc: () => { const k = E('mer').s | 0; if (k === 0) return { x: OVENW[0], z: OVENW[1] }; if (k === 1) return { x: CRUMB[0], z: CRUMB[1] }; if (k === 2) return 'npc:culMer'; if (!F().jailed.culMer) return { x: CELLS.culMer[0], z: CELLS.culMer[1] }; if (k === 3) return { x: OVENW[0], z: OVENW[1] }; return 'npc:keeper'; },
  prog: () => ['화덕 주인을 먼저 만나 보시지요. 서쪽 마을입니다.', '부스러기라… 굶주린 자는 멀리 못 갑니다.', '그자가 달아나지 않았다니 다행입니다.', '감방 하나를 비워 두었습니다.', '화덕 주인에게도 알려 주셨습니까?'][Math.min(4, E('mer').s | 0)],
  done: [N('간수장', '메르는 며칠 이 옥의 화덕에서 죄수들 빵을 굽게 하겠습니다. 굶어 본 자가 빵을 제일 아끼지요.'), N('간수장', '총리님, 쫓지 않고 빵을 먼저 건네셨다고요. …예전에 이 옥에서 죄수들에게 먼저 물을 떠 주던 젊은이가 생각납니다.'), T('서쪽 마을 화덕 곁에는 「배고픈 이는 하나 가져가세요」 바구니가 놓였어요.')] });
function merOven() { say([N('화덕 주인 아낙', '총리님! 그 빵 말씀이시군요. 새벽에 굽던 걸 통째로 들고 뛰었지요.'), N('화덕 주인 아낙', '…그런데 이상해요. 그 젊은이, 뛰면서도 한 덩이씩 떨어뜨리고 갔어요. 손이 떨렸던 것처럼요.'), T('화덕 앞 흙바닥에 빵 부스러기가 북쪽 골목으로 이어져 있어요.')],
  () => { E('mer').s = 1; G.UI.quest(); }); }
function merCrumbs() { sfx('rustle', { vol: 0.5 }); say([T('부스러기가 담 모퉁이에서 끊겨요. 담 그늘에 누군가 웅크리고 앉아 빵을 뜯어 먹고 있어요. 열두 덩이 가운데 남은 것은 서너 덩이뿐이에요.'), J('(달아날 힘도 없어 보이는구나.)')],
  () => { E('mer').s = 2; G.UI.quest(); const n = Game.npc('culMer'); if (n) { n.sit = true; n.face = Math.atan2(P().x - n.x, P().z - n.z); } }); }
function merBread() { const n = Game.npc('culMer'); if (n) { n.talking = true; n.face = Math.atan2(P().x - n.x, P().z - n.z); }
  say([N('빵 도둑 메르', '…오, 오지 마세요! 다 먹어 버렸어요. 돌려줄 것도 없단 말이에요!', 'fear')], () => {
    const go = () => ask('메르에게 어떻게 할까?', ['곁에 앉아 내 빵 한 덩이를 먼저 건넨다', ''], [['소리쳐 꾸짖고 팔을 붙든다', '메르가 몸을 웅크리며 떨어요. …겁먹은 사람에게는 말이 들리지 않아요.'], ['못 본 척 지나간다', '화덕 주인 아낙의 빵은 누가 갚을까요? 그냥 지나칠 수는 없어요.']],
      () => say([N('빵 도둑 메르', '(빵을 받아 들고 한참 말이 없다가) …사흘을 굶었어요. 동생들이 둘 있는데… 잘못했어요. 갚을 길도 없고.', 'sad'), J('빵 값은 일해서 갚으면 돼요. 옥에 가서 며칠 죗값을 치러요. 내가 함께 갈게요.', 'tender'), N('빵 도둑 메르', '…달아나지 않을게요.')],
        () => { fin('culMer'); if (n) n.sit = false; E('mer').s = 3; F().caught.culMer = 1; walkWith('culMer', true); sfx('pickup', { vol: 0.5 }); toast('메르가 뒤따라와요 · 옥의 빈 감방 앞으로'); G.UI.quest(); }), () => go()); go(); }); }
function merBack() { say([J('메르가 옥에서 빵 굽는 일을 맡았어요. 갚을 때까지 일하겠다고, 동생들에게 미안하다고 전해 달라더군요.'), N('화덕 주인 아낙', '…그 녀석, 동생들이 있었군요. (앞치마를 털며) 알겠어요. 이 바구니에 날마다 한 덩이씩 남겨 두지요. 배고픈 아이가 훔치지 않아도 되게요.', 'tender')],
  () => { E('mer').s = 4; sfx('pickup', { vol: 0.4 }); G.UI.quest(); pop('간수장에게 알려요', '옥으로 돌아가 간수장에게', 'star'); }); }

// ------------------------------------------------------------------ ② 자루 도둑 세베크
Object.assign(QS.x_jail2, { title: '옥에 가둘 자 · 자루 도둑 세베크',
  offer: [N('간수장', '총리님, 남쪽 마을 곳간 앞에서 곡식 자루 다섯을 실어 간 자가 있습니다. 세베크라는 장정이지요.'), N('간수장', '이번 놈은 발이 빠릅니다. 수레 자국부터 읽어 보시고, 달아나거든 쫓아가 붙잡아 주십시오.')],
  obj: stageObj('seb', [['남쪽 마을 곳간 앞에서 수레 자국 읽기', 1], ['세베크 붙잡기 (달아나면 달리기로 쫓아가요)', () => !!(F().caught.culSebek || F().jailed.culSebek)], ['갈대밭에 숨긴 자루 다섯 되싣기', 2], ['옥의 빈 감방 앞에서 「옥에 가두기」', () => !!F().jailed.culSebek]]),
  loc: () => { const k = E('seb').s | 0, f = F(); if (k === 0) return { x: TRK[0], z: TRK[1] }; if (!f.caught.culSebek && !f.jailed.culSebek) return 'npc:culSebek'; if (k === 1) return { x: STASH[0], z: STASH[1] }; if (!f.jailed.culSebek) return { x: CELLS.culSebek[0], z: CELLS.culSebek[1] }; return 'npc:keeper'; },
  prog: () => ['곳간 앞 땅부터 보시지요.', '그놈 발이 빠릅니다. 숨이 찰 때까지 쫓으십시오.', '자루는 어디 숨겼답니까?', '감방 하나를 비워 두었습니다.'][Math.min(3, (E('seb').s | 0) + ((E('seb').s | 0) >= 1 && F().caught.culSebek ? 1 : 0))],
  done: [N('간수장', '자루 다섯이 곳간으로 돌아갔다지요. 남쪽 마을 사람들이 총리님 이름을 부르며 기뻐한답니다.'), N('간수장', '세베크는 흉년이 온다는 말에 겁이 나서 그랬다더군요. 겁은 사람을 도둑으로도 만듭니다.'), T('남쪽 마을 곳간 문 앞에 되찾은 자루 다섯이 쌓였어요.')] });
function sebTracks() { say([T('곳간 문 앞 흙에 바퀴 자국이 깊게 패어 있어요. 짐을 무겁게 실은 자국이에요.')], () => {
  const go = () => ask('수레는 어디로 갔을까?', ['자국이 강 쪽으로 · 바퀴 사이에 나귀 발굽', ''], [['마을 안쪽으로 · 사람 발자국뿐', '그건 아침에 곳간을 드나든 마을 사람들 발자국이에요. 무거운 바퀴 자국을 다시 봐요.'], ['도성 쪽 큰길로 · 소 발굽', '큰길의 소 발굽 자국은 마르고 얕아요. 오늘 생긴 자국이 아니에요.']],
    () => say([J('(나귀 수레가 강가 갈대밭 쪽으로 갔구나.)'), T('담 그늘에서 누군가 이쪽을 엿보다 몸을 돌려요. 세베크예요!')], () => { E('seb').s = 1; G.UI.quest(); }), () => go()); go(); }); }
/* 웃김 · 안 가는 거위: 자루를 지키려 사흘 밤을 새운 사람 앞에서, 거위들이 먼저 자루를 열었어요. 다 달아나도 한 마리는 꿈쩍 안 해요 */
const GEESE = [[-0.5, 1.15, 2.7], [0.75, 1.0, -2.6], [1.3, 0.1, -1.5], [-1.35, 0.35, 1.5]];
const gooseAt = (id, q, f) => { let n = Game.npc(id); if (!n) n = Game.spawnNPC({ id, name: '거위', animal: 'goose', x: q[0], z: q[1], face: f || 0, noTalk: true, noTag: true, noBond: true, show: () => true }); if (n) { n.walk = n.wander = null; Game.npcTo(id, q[0], q[1], f || 0, false); n.face = n.homeFace = f || 0; } return n; };
function gooseFilm(done) { const p = P(), X = STASH[0], Z = STASH[1]; let n = null, k = 0; { const q = Game.npc('culSebek'); if (q) q._cartBack = 1; } /* (he would go on following Joseph through the film) */ const off = () => { for (let i = 1; i < 4; i++) if (Game.npc('sbGoose' + i)) Game.removeNPC('sbGoose' + i); };
  film([
    { fn: () => { Game.teleport(X - 3.4, Z + 3.6, Math.atan2(3.4, -3.6)); p.emote = null; p.cpose = null; n = put1('culSebek', [X - 2.5, Z + 4.3], Math.atan2(2.5, -4.3)); GEESE.forEach((g, i) => gooseAt(i ? 'sbGoose' + i : 'sbGoose', [X + g[0], Z + g[1]], g[2])); k = 0; }, cam: up(X + 1.7, Z + 3.6, 0.95), cam2: up(X + 1.4, Z + 3.3, 0.88), look: up(X - 0.1, Z + 0.5, 0.42), fov: 0.95, dur: 3.0, min: 1.2, each: t => { if (t > 0.5 && !k) { k = 1; sfx('rustle', { vol: 0.35, pitch: 1.4 }); } } },
    { fn: () => { k = 0; Game.npcWalk('culSebek', X - 0.9, Z + 2.5, null, 3.2); }, cam: up(X + 4.3, Z + 4.9, 1.6), cam2: up(X + 4.0, Z + 4.6, 1.5), look: up(X - 0.75, Z + 1.75, 0.75), fov: 1.08, dur: 3.2, min: 1.6, each: t => { if (t > 0.45 && !k) { k = 1; em(n, 'shooBirds', 2.6); sfx('flap', { vol: 0.5 }); [[0], [5.5, -3], [7, 0.5], [-6, -3.2]].forEach((d, i) => { if (i) Game.npcWalk('sbGoose' + i, X + d[0], Z + d[1], null, 2.6 + i * 0.3); }); } } },
    { fn: () => { k = 0; const g = gooseAt('sbGoose', [X - 0.3, Z + 1.2], 0); n = put1('culSebek', [X - 0.3, Z + 2.55], Math.PI, null); em(n, 'shooBirds', 1.8); void g; }, cam: up(X - 3.7, Z + 1.85, 1.05), cam2: up(X - 3.4, Z + 1.86, 1.0), look: up(X - 0.3, Z + 1.95, 0.8), fov: 1.02, dur: 4.4, min: 2, each: t => { if (t > 2.3 && !k) { k = 1; n.emote = null; n.act = 'squat'; } } },
    { cam: up(X - 1.15, Z - 0.75, 1.2), cam2: up(X - 1.08, Z - 0.6, 1.15), look: up(X - 0.3, Z + 2.1, 0.62), fov: 0.98, dur: 3.0, min: 1.3, n: '자루 도둑 세베크', t: '…얘는 안 가네요.' },
    { cam: up(X - 6.2, Z + 6.3, 2.0), look: up(X - 1.2, Z + 1.7, 0.9), fov: 0.95, dur: 1.3, min: 0.5, home: true }
  ], () => { off(); E('seb').goose = 1; if (n) { n.act = null; n.emote = null; n._cartBack = null; } done(); }); }
function sebSacks() { gooseFilm(sebLoad); }
function sebLoad() { mg('count', { title: '자루 되싣기', hint: '갈대 속에 숨긴 곡식 자루를 하나씩 끌어내 나귀 등에 실어요. 세베크가 함께 들어요. 거위는 안 도와줘요.', need: 5, btn: '한 자루 싣기', onPress: () => sfx('thud', { vol: 0.4, pitch: 0.9 }) },
  () => { E('seb').s = 2; G.UI.quest(); const tail = () => say([T('되찾은 자루는 남쪽 마을 곳간으로 보냈어요 · 이제 세베크를 옥으로')], () => walkWith('culSebek', true)), D = G.Depth;
    const ls = [N('자루 도둑 세베크', '사흘 밤을 안 자고 지켰어요. 물 한 모금 마시고 온 사이에 저것들이 먼저 열었네요.'), N('자루 도둑 세베크', '…어릴 때 우리 집 곡식 항아리가 빈 적이 있어요. 뚜껑을 덮으면 소리가 났어요. 텅, 하고요. 흉년이 온다니까 그 소리가 또 들리더라고요.', 'sad')];
    if (!D) { say(ls, tail); return; }
    D.ask('x_jail2', 'keep', ls.concat([{ n: '요셉', t: '(뭐라고 할까?)' }]), [
      { t: '곳간은 여럿이 지켜요. 혼자 사흘 밤을 새울 일은 없어요', v: 'many', r: [N('자루 도둑 세베크', '…그럼 잠은 잘 수 있겠네요.', 'tender')] },
      { t: '그 항아리, 지금은 뭐가 들었어요?', v: 'jar', r: [N('자루 도둑 세베크', '어머니가 무화과를 넣어 두세요. 반은 늘 남겨 두시고요. 소리 안 나게요.', 'tender')] }], tail); }); }

// ------------------------------------------------------------------ ③ 가짜 저울 상인 카
Object.assign(QS.x_jail3, { title: '옥에 가둘 자 · 가짜 저울 상인 카',
  offer: [N('간수장', '총리님, 북쪽 나루에서 저울을 속여 곡식을 판 상인이 있다는 고발이 들어왔습니다. 카라는 자입니다.'), N('간수장', '그런데 증거가 없습니다. 그자는 「저울은 멀쩡하다」고 버티지요. 총리님 눈이라면 가려내실 겁니다.')],
  obj: stageObj('ka', [['나루 사람들의 말 듣기', 1], ['카의 추와 궁의 바른 추 달아 보기', 2], ['깎인 추를 카에게 보이기', 3], ['옥의 빈 감방 앞에서 「옥에 가두기」', () => !!F().jailed.culKa], ['속은 사람들에게 곡식 되돌려 주기 (나루)', 4]]),
  loc: () => { const k = E('ka').s | 0; if (k <= 1) return { x: KAST[0], z: KAST[1] }; if (k === 2) return 'npc:culKa'; if (!F().jailed.culKa) return { x: CELLS.culKa[0], z: CELLS.culKa[1] }; if (k === 3) return { x: RET[0], z: RET[1] }; return 'npc:keeper'; },
  prog: () => ['나루 사람들 말부터 들어 보시지요.', '저울을 달아 보면 알 겁니다.', '증거를 보이면 그자도 할 말이 없겠지요.', '감방 하나를 비워 두었습니다.', '속은 사람들에게도 돌려주셨습니까?'][Math.min(4, E('ka').s | 0)],
  done: [N('간수장', '바른 추가 나루에 놓였다지요. 이제 누구든 제 곡식을 달아 볼 수 있겠습니다.'), N('간수장', '세 사람 다 들어왔으니 애굽 길이 한결 편안하겠습니다. 이건 옥에서 드리는 작은 사례입니다.'), J('「속이는 저울은 여호와의 미워하시는 것」이라 들었어요. 바른 추가 백성을 살려요.')] });
function kaListen() { say([N('나루의 아낙', '한 됫박 값을 냈는데 집에 와서 달아 보니 늘 모자라요. 우리 집만 그런 줄 알았지요.'), N('늙은 사공', '카의 저울은 이상하게 늘 그 사람 쪽으로만 기운답니다. 그런데 그 사람은 「추는 돌이라 닳을 리 없다」 하지.'), J('(추를 달아 보면 알 수 있겠다. 궁의 바른 추와 나란히.)')], () => { E('ka').s = 1; G.UI.quest(); }); }
function kaWeigh() { say([T('궁에서 가져온 바른 추를 저울 한쪽에, 카의 「한 됫박 추」를 다른 쪽에 얹어요.')], () => mg('balance', { title: '추 달아 보기', hint: '저울대를 수평으로 맞춰 두 추를 견주어요. 흔들림이 멎을 때까지 기다려요.', dur: 9 },
  () => { E('ka').s = 2; sfx('coin', { pitch: 0.8 }); G.UI.quest(); say([T('저울대가 바른 추 쪽으로 툭 내려가요. 카의 추 밑바닥이 반들반들하게 깎여 있어요.'), J('(손으로 깎아 낸 자국이다. 닳은 것이 아니야.)')]); })); }
function kaShow() { const n = Game.npc('culKa'); if (n) { n.talking = true; n.face = Math.atan2(P().x - n.x, P().z - n.z); }
  say([N('가짜 저울 상인 카', '총, 총리님! 저울은 멀쩡하다니까요. 장사꾼끼리 다 그러는…'), J('이 추 밑바닥을 봐요. 닳은 돌은 둥글게 닳지, 이렇게 반듯하게 깎이지 않아요.'), N('가짜 저울 상인 카', '…(한참 추를 들여다보다 고개를 떨군다) 맞아요. 내가 깎았어요. 흉년 소문에 곡식 값이 오르니 조금씩, 조금씩…', 'sad'), N('가짜 저울 상인 카', '…잠깐만요. 하나만 더 달아 볼게요.')],
    () => stoneFilm(() => { const D = G.Depth, go = () => { fin('culKa'); E('ka').s = 3; F().caught.culKa = 1; walkWith('culKa', true); toast('카가 뒤따라와요 · 옥의 빈 감방 앞으로'); G.UI.quest(); }, ls = [N('가짜 저울 상인 카', '아버지 추예요. 삼십 년을 이 나루에서 쓰셨어요. 저는 늘 품에 넣고만 다녔고요.', 'sad'), N('가짜 저울 상인 카', '상에 올리면 들통나니까요.')];
      if (!D) { say(ls, go); return; }
      D.ask('x_jail3', 'stone', ls.concat([{ n: '요셉', t: '(뭐라고 할까?)' }]), [
        { t: '버리지는 않았네요', v: 'kept', r: [N('가짜 저울 상인 카', '버리면 정말 도둑이 될 것 같아서요. …벌써 도둑이었는데.', 'sad')] },
        { t: '그 추는 여기 두고 가요', v: 'leave', r: [N('가짜 저울 상인 카', '예. 이 나루에서 저보다 오래 장사한 추예요.', 'tender')] }], go); })); }
/* 교훈 · 품속의 추: 깎은 추를 올리면 저울이 기울고, 품에서 꺼낸 아버지의 추를 올리면 저울대가 반듯해져요 */
let BEAM = null, DADH = null; const TBL = [KAST[0] + 0.8, KAST[1] + 0.4];
function stoneFilm(done) { const p = P(), [X, Z] = TBL; let n = null, k = 0; const q = Game.npc('culKa'); if (q) q._cartBack = 1;
  const beam = (tilt, ka, dad) => { BEAM = { tilt, ka, dad }; };
  film([
    { fn: () => { Game.teleport(X + 1.5, Z + 1.35, Math.atan2(-1.5, -1.35)); p.emote = null; p.cpose = null; n = put1('culKa', [X, Z - 0.72], 0); beam(0.2, 1, 0); k = 0; }, cam: up(X - 1.5, Z + 2.2, 1.5), cam2: up(X - 1.3, Z + 1.95, 1.42), look: up(X, Z - 0.3, 1.08), fov: 0.85, dur: 3.0, min: 1.2, each: t => beam(0.2 + 0.015 * Math.sin(t * 3), 1, 0) },
    { fn: () => { em(n, 'fromChest', 3.4); }, cam: up(X + 0.45, Z + 1.0, 1.5), cam2: up(X + 0.4, Z + 0.9, 1.46), look: up(X, Z - 0.72, 1.3), fov: 0.72, dur: 3.2, min: 1.4, each: t => { beam(0.2, 1, 0); DADH = t > 0.8 ? n : null; if (t > 0.5 && !k) { k = 1; sfx('cloth', { vol: 0.35 }); } } },
    { fn: () => { k = 0; em(n, 'handOver', 1.6); }, cam: up(X - 0.3, Z + 2.5, 1.35), cam2: up(X - 0.25, Z + 2.25, 1.3), look: up(X, Z - 0.1, 1.06), fov: 0.86, dur: 4.2, min: 2.2, each: t => { const on0 = t > 0.9, u = Math.max(0, t - 0.9); DADH = on0 ? null : n; beam(on0 ? 0.2 * Math.exp(-u * 1.5) * Math.cos(u * 4.2) : 0.2, on0 ? 0 : 1, on0 ? 1 : 0); if (on0 && !k) { k = 1; sfx('click', { vol: 0.5, pitch: 0.6 }); } } },
    { fn: () => { DADH = null; beam(0, 0, 1); }, cam: up(X + 1.0, Z + 1.3, 1.5), cam2: up(X + 0.9, Z + 1.15, 1.48), look: up(X, Z - 0.72, 1.35), fov: 0.72, dur: 2.6, min: 1.1 },
    { cam: up(X + 3.2, Z + 3.9, 2.0), look: up(X + 0.3, Z, 1.0), fov: 0.95, dur: 1.3, min: 0.5, home: true }
  ], () => { DADH = null; BEAM = { tilt: 0, ka: 0, dad: 1 }; if (n) { n.emote = null; n._cartBack = null; } done(); }); }
function kaReturn() { mg('count', { title: '곡식 되돌려 주기', hint: '카의 곳간에서 속인 만큼 됫박으로 달아, 줄 선 사람들에게 한 몫씩 돌려줘요.', need: 6, btn: '한 됫박', onPress: () => sfx('pickup', { vol: 0.4 }) },
  () => { E('ka').s = 4; G.UI.quest(); say([N('나루의 아낙', '모자랐던 만큼 꼭 맞게 돌아왔어요! …어머, 이 추는 카네 아버지가 쓰시던 거네요. 어릴 때 여기서 콩을 달았어요.'), J('누구든 이 추로 달아 보세요.'), T('간수장에게 알려요')]); }); }

// ------------------------------------------------------------------ 짧은 장면 (말은 거의 없어요)
const C3X = [-41, -35.5, -30, -24.5], STAND = [-16.0, -71.5], SPR = [-33.7, -6.2]; /* the cells' middles, the little stand by Hapi's stall, the blade of grass in Nebka's cell */
const swing = G.CELLSWING || (G.CELLSWING = {}); /* (how far a cell door stands open: read by the prison's own doors) */
let BOWL = null, PUP = null;
const film = (shots, end) => { const f = G.EgyptQ && G.EgyptQ.sideFilm; if (!(G.Cine && G.Cine.play)) { end && end(); return; } (f || ((a, e) => G.Cine.play(a, e)))(shots.map(o => Object.assign({ cut: true, keepFrame: true }, o)), end); };
const put1 = (id, q, face, act) => { const n = Game.npc(id); if (!n) return null; Game.npcFollow(id, false); n.walk = n.wander = null; n.emote = null; n.talking = n.sit = false; Game.npcTo(id, q[0], q[1], face, false); n.face = n.homeFace = face; n.act = act || null; if (n.rig) n.rig.cut = 1; return n; };
const em = (n, k, dur) => { if (n) n.emote = { k, t: 0, dur: dur || 2 }; }, sm = (t, a, b) => { const k = Math.max(0, Math.min(1, (t - a) / (b - a))); return k * k * (3 - 2 * k); };
const up = (x, z, h) => [x, hAt(x, z) + h, z];
const sm01 = (t, a, b) => { const k = Math.max(0, Math.min(1, (t - a) / (b - a))); return k * k * (3 - 2 * k); };
/* 몸짓 둘: 눈부신 볕에 손차양 · 두 손을 모아 흙째 받쳐 들기 */
{ const M0 = G.Motion, H = G.Human; if (M0 && M0._ && H && H.reach) { const { B, P: POSE, add } = M0._;
  POSE.lookSun = (rig, p, t) => { const k = Math.min(1, p * 5) * Math.min(1, (1 - p) * 6 + 0.2), h = 0.03 * Math.sin(t * 2.1); add(rig, B.head, 0.1, 0.12, 0.05, k); add(rig, B.chest, -0.05, 0, 0, k); H.reach(rig, 'R', 'w', [-0.03, 1.56 + h * 0.3, 0.2], k); };
  POSE.pourLow = (rig, p, t) => { POSE.squat(rig, p, t); const k = Math.min(1, t * 1.6); add(rig, B.head, 0.22, 0, 0, 1); H.reach(rig, 'L', 'w', [0.08, 0.5, 0.46], k); H.reach(rig, 'R', 'w', [-0.08, 0.52, 0.46], k); };
  POSE.pourHigh = (rig, p, t) => { const k = Math.min(1, t * 2); add(rig, B.head, 0.26, 0, 0, k); add(rig, B.chest, 0.08, 0, 0, k); H.reach(rig, 'R', 'w', [0.0, 1.12, 0.42], k); H.reach(rig, 'L', 'w', [0.08, 1.06, 0.38], k); };
  POSE.fromChest = (rig, p, t) => { const a = sm01(t, 0.2, 0.8), b = sm01(t, 1.2, 2.0); H.reach(rig, 'R', 'w', [0.02 - 0.06 * b, 1.3 - 0.12 * b, 0.13 + 0.25 * b], a); H.reach(rig, 'L', 'w', [0.06, 1.16, 0.37], b); add(rig, B.head, 0.3 * Math.max(a * 0.5, b), 0, 0, 1); };
  POSE.shooBirds = (rig, p, t) => { const w = Math.sin(t * 9) * 0.16; add(rig, B.chest, 0.16, 0, 0.05 * Math.sin(t * 4.5), 1); add(rig, B.head, 0.1, 0, 0, 1); H.reach(rig, 'L', 'w', [0.52, 1.28 + w, 0.26], 1); H.reach(rig, 'R', 'w', [-0.52, 1.28 - w, 0.26], 1); };
  POSE.cupHands = (rig, p, t) => { add(rig, B.head, 0.3, 0, 0, 1); add(rig, B.chest, 0.07, 0, 0, 1); H.reach(rig, 'L', 'w', [0.06, 1.08, 0.3], 1); H.reach(rig, 'R', 'w', [-0.06, 1.08, 0.3], 1); };
  if (M0.HOLD_IK_OFF) { M0.HOLD_IK_OFF.add('lookSun'); M0.HOLD_IK_OFF.add('shooBirds'); M0.HOLD_IK_OFF.add('fromChest'); M0.HOLD_IK_OFF.add('cupHands'); M0.HOLD_IK_OFF.add('pourLow'); M0.HOLD_IK_OFF.add('pourHigh'); } } }
/* 감동 · 물 반 그릇: 네브카는 반만 마시고, 남은 물을 벽 틈에 난 풀에 부어요 */
function waterFilm(done) { const x = C3X[1], p = P(), w = E('wrong'); let n = null, wet = 0;
  film([
    { fn: () => { Game.teleport(x + 0.2, -4.35, Math.PI); p.emote = null; n = put1('nebka', [x + 0.2, -6.35], 0); w.grass = 1; HAND = p; HANDM = 'bowl'; em(p, 'handOver', 2.2); }, cam: up(x - 1.35, -2.3, 1.7), cam2: up(x - 1.1, -2.6, 1.6), look: up(x + 0.3, -5.5, 1.12), fov: 0.85, dur: 3.4, min: 1.2, music: 'j_hope', each: t => { if (t > 0.7 && n && !n.emote) em(n, 'handTake', 1.3); if (t > 1.5) HAND = n; if (t > 2.0 && n.emote && n.emote.k !== 'drink') em(n, 'drink', 3); } },
    { fn: () => { n = put1('nebka', [SPR[0] - 0.42, SPR[1] - 0.42], 0.785, 'pourLow'); HAND = n; TILTB = 0; }, cam: up(SPR[0] + 0.75, -4.55, 1.0), cam2: up(SPR[0] + 0.7, -4.75, 0.88), look: up(SPR[0] - 0.2, SPR[1] - 0.15, 0.45), fov: 0.85, dur: 3.8, min: 1.5, each: t => { TILTB = sm(t, 0.7, 1.5) * 0.85 + sm(t, 2.9, 3.3) * 0.15; if (t > 1.1 && !wet) { wet = 1; sfx('pour', { vol: 0.35, pitch: 1.3 }); } } },
    { cam: up(SPR[0] + 0.62, SPR[1] + 0.95, 0.5), cam2: up(SPR[0] + 0.52, SPR[1] + 0.85, 0.42), look: up(SPR[0] - 0.03, SPR[1], 0.14), fov: 0.5, dur: 2.6, min: 1.1, home: true, each: () => { TILTB = 1; } }
  ], () => { HAND = null; HANDM = 'cup'; TILTB = 0; put1('nebka', [x + 0.2, -6.35], 0); done(); }); }
/* 바람: 상 끝의 그릇이 덜컥거리다 미끄러져 뒤쪽 바구니로 떨어져요. 아무도 손대지 않았어요 */
function windFilm(done) { const p = P(), A = STAND, B = [-16.62, -71.95], y0 = hAt(A[0], A[1]), yT = 0.645; let hit = 0, rat = 0;
  const pos = t => { const k = sm(t, 1.5, 2.1), f = Math.max(0, Math.min(1, (t - 2.1) / 0.36)), q = k * 0.4 + f * 0.6, sh = t < 1.5 ? Math.max(0, Math.sin(t * 5)) * Math.sin(t * 38) * 0.07 : 0; BOWL = { x: A[0] + (B[0] - A[0]) * q, z: A[1] + (B[1] - A[1]) * q, y: y0 + yT + Math.sin(f * Math.PI) * 0.04 - f * f * 0.5, rx: sh, rz: sh * 0.8 + k * 0.22 + f * 1.3 }; };
  film([
    { fn: () => { Game.teleport(STALLH[0], STALLH[1], Math.atan2(A[0] - STALLH[0], A[1] - STALLH[1])); p.emote = null; p.cpose = null; put1('hapi', [-14.6, -70.6], -1.6); sfx('wind', { vol: 0.5 }); pos(0); }, cam: up(-16.9, -75.6, 1.5), cam2: up(-16.9, -75.2, 1.4), look: up(-15.5, -71.4, 0.95), fov: 0.85, dur: 2.6, min: 1, each: t => { CHAFF = t; pos(Math.min(1.45, t)); } },
    { cam: up(-16.9, -73.5, 1.2), cam2: up(-16.85, -73.3, 1.12), look: up(-16.32, -71.7, 0.42), fov: 0.88, dur: 3.5, min: 2.6, each: t => { CHAFF = t + 2.6; pos(t); if (t < 1.5 && t - rat > 0.24) { rat = t; sfx('click', { vol: 0.2, pitch: 1.7 }); } if (t > 2.42 && !hit) { hit = 1; sfx('thud', { vol: 0.5, pitch: 1.5 }); } } },
    { fn: () => { pos(9); }, cam: up(-17.2, -71.3, 1.25), cam2: up(-17.0, -71.4, 1.25), look: up(-13.7, -73.8, 1.15), fov: 0.7, dur: 1.9, min: 1, each: t => { CHAFF = t + 6; } }
  ], () => { BOWL = null; CHAFF = -1; done(); }); }
let CHAFF = -1;
/* 감동 · 열린 문: 빛 앞에서 멈춰 선 사람이 도로 들어가, 벽 틈의 풀을 흙째 두 손에 담아 나와요 */
function freeFilm(done) { const x = C3X[1], p = P(), w = E('wrong'); let n = null, k = 0;
  film([
    { fn: () => { Game.teleport(x + 2.0, -2.7, Math.PI + 0.75); p.emote = null; n = put1('nebka', [x - 0.3, -7.3], 0); w.grass = 1; sfx('chain', { vol: 0.5 }); swing[1] = 1.7; setTimeout(() => sfx('door', { pitch: 0.7 }), 300); }, cam: up(x - 2.2, -0.9, 1.6), cam2: up(x - 1.9, -1.3, 1.5), look: up(x + 0.1, -5.6, 1.15), fov: 0.92, dur: 3.4, min: 1.2, music: 'j_hope', each: t => { if (t > 1.3 && !k) { k = 1; Game.npcWalk('nebka', x - 0.3, -5.5, null, 0.85); } } },
    { fn: () => { n = put1('nebka', [x - 0.3, -5.3], 0); em(n, 'lookSun', 3); }, cam: up(x - 0.1, -2.9, 1.55), cam2: up(x - 0.15, -3.2, 1.52), look: up(x - 0.3, -5.3, 1.42), fov: 0.6, dur: 3.0, min: 1.2, each: t => { if (t > 2.3) n.face = n.homeFace = Math.min(2.4, (t - 2.3) * 3.4); } },
    { fn: () => { n = put1('nebka', [SPR[0] - 0.5, SPR[1] - 0.5], 0.75, 'squat'); em(n, 'gather', 2.6); sfx('rustle', { vol: 0.4 }); }, cam: up(SPR[0] + 0.75, -4.5, 1.05), cam2: up(SPR[0] + 0.7, -4.7, 0.95), look: up(SPR[0] - 0.2, SPR[1] - 0.15, 0.45), fov: 0.85, dur: 3.0, min: 1.2, each: t => { if (t > 2.1) { w.grass = 2; PUP = n; } } },
    { fn: () => { w.grass = 2; n = put1('nebka', [x - 0.3, -5.4], 0, 'cupHands'); PUP = n; Game.npcWalk('nebka', x + 0.1, -2.9, null, 0.95); }, cam: up(x - 1.5, 0.3, 1.45), cam2: up(x - 1.2, 0.0, 1.35), look: up(x + 0.5, -3.4, 1.1), fov: 0.85, dur: 4.2, min: 1.6, home: true, each: t => { p.face = Math.atan2(n.x - p.x, n.z - p.z); } }
  ], () => { PUP = null; const q = put1('nebka', [x + 0.1, -2.9], 0); if (q) q.act = null; done(); }); }
/* 은잔: 하피가 그 잔을 네브카에게 건네거나(물) 풀을 옮겨 심어요(그릇) */
function cupFilm(way, done) { const S0 = STAND, H0 = [S0[0] + 0.75, S0[1] + 0.15], N0 = [S0[0] - 0.75, S0[1] + 0.1], p = P(), w = E('wrong'); let h = null, n = null;
  const set = () => { h = put1('hapi', H0, -Math.PI / 2); n = put1('nebka', N0, Math.PI / 2); Game.teleport(S0[0] - 1.9, S0[1] - 1.5, 0.9); p.emote = null; };
  film(way === 'plant' ? [
    { fn: () => { set(); w.stand = 0; em(h, 'gather', 3.4); em(n, 'gather', 3.4); sfx('rustle', { vol: 0.4 }); }, cam: up(S0[0] + 0.2, S0[1] - 3.3, 1.5), cam2: up(S0[0] + 0.15, S0[1] - 2.9, 1.4), look: up(S0[0], S0[1], 0.85), fov: 0.9, dur: 3.4, min: 1.4, music: 'j_hope', each: t => { if (t > 1.7) w.stand = 1; } },
    { fn: () => { w.stand = 1; }, cam: up(S0[0] + 0.45, S0[1] - 1.25, 0.98), cam2: up(S0[0] + 0.38, S0[1] - 1.05, 0.93), look: up(S0[0], S0[1], 0.74), fov: 0.55, dur: 3.0, min: 1.2 },
    { cam: up(S0[0] + 1.3, S0[1] - 3.9, 1.6), cam2: up(S0[0] + 1.1, S0[1] - 3.6, 1.55), look: up(S0[0] - 0.4, S0[1] - 0.2, 1.05), fov: 0.85, dur: 2.2, min: 0.8 }
  ] : [
    { fn: () => { set(); w.stand = 1; HANDM = 'cup'; TILTB = 0; HAND = h; const z = S0[1] - 0.45; h = put1('hapi', [S0[0] + 0.5, z], -Math.PI / 2, 'pourHigh'); n = put1('nebka', [S0[0] - 0.5, z], Math.PI / 2); HAND = h; }, cam: up(S0[0] + 0.1, S0[1] - 4.1, 1.5), cam2: up(S0[0] + 0.05, S0[1] - 3.8, 1.45), look: up(S0[0], S0[1], 1.0), fov: 0.95, dur: 2.8, min: 1.2, music: 'j_hope', each: t => { if (t > 0.9) n.act = 'pourHigh'; if (t > 1.6) HAND = n; if (t > 2.0) h.act = null; } },
    { fn: () => { n = put1('nebka', N0, Math.PI / 2); HAND = n; em(n, 'drink', 3.2); }, cam: up(N0[0] + 1.35, N0[1] - 1.35, 1.5), cam2: up(N0[0] + 1.2, N0[1] - 1.2, 1.48), look: up(N0[0] + 0.05, N0[1], 1.33), fov: 0.64, dur: 2.8, min: 1.2 },
    { fn: () => { n = put1('nebka', [S0[0] - 0.56, S0[1] - 0.02], Math.PI / 2, 'pourHigh'); HAND = n; TILTB = 0; sfx('pour', { vol: 0.35, pitch: 1.3 }); }, cam: up(S0[0] + 0.75, S0[1] - 2.3, 1.35), cam2: up(S0[0] + 0.65, S0[1] - 2.0, 1.28), look: up(S0[0] - 0.22, S0[1], 1.0), fov: 0.85, dur: 3.2, min: 1.2, each: t => { TILTB = sm(t, 0.4, 1.0) * 0.85 + sm(t, 2.3, 2.7) * 0.15; } }
  ], () => { HAND = null; TILTB = 0; w.stand = 1; put1('hapi', [S0[0] + 1.4, S0[1] + 0.9], -1.6); put1('nebka', NEBST, 2.6); done && done(); }); }
let HAND = null, HANDM = 'cup', TILTB = 0;
/* 웃김 · 데디 하나: 세느라 안쪽까지 들어간 데디를 두고, 앙쿠가 흡족하게 문을 잠가요 */
const dediCell = () => { const f = F(); return !f.jailed.culSebek ? 3 : !f.jailed.culKa ? 0 : !f.jailed.culMer ? 2 : 3; };
function dediFilm(done) { const ci = dediCell(), x = C3X[ci], p = P(), IN = [x - 0.03, -6.05]; let a = null, d = null, k = 0;
  film([
    { fn: () => { swing[ci] = 1.5; a = put1('grdSeti', [x + 1.35, -4.35], -2.2); d = put1('grdPaneb', [x - 0.2, -3.4], Math.PI); Game.teleport(x - 2.2, -2.2, Math.PI - 1.0); p.emote = null; Game.npcWalk('grdPaneb', x + 0.05, -7.6, null, 1.25); }, cam: up(x + 0.25, 3.2, 1.75), cam2: up(x + 0.25, 2.8, 1.65), look: up(x + 0.2, -4.8, 1.05), fov: 0.95, dur: 4.2, min: 1.6, each: t => { if (t > 2.8) { swing[ci] = 0; if (!k) { k = 1; em(a, 'latch', 1.8); setTimeout(() => { sfx('door', { pitch: 0.8 }); sfx('chain', { vol: 0.4 }); }, 450); } } } },
    { fn: () => { swing[ci] = 0; a = put1('grdSeti', [x + 1.2, -3.7], -0.35); put1('grdPaneb', [x - 1.3, -8.4], Math.PI, 'squat'); em(a, 'countOff', 3); }, cam: up(x + 0.5, -1.3, 1.6), cam2: up(x + 0.55, -1.5, 1.58), look: up(x + 1.15, -3.7, 1.36), fov: 0.68, dur: 3.2, min: 1.2, n: '간수 앙쿠', t: '하나, 둘, 셋, 넷! 다 잠갔습니다.' },
    { fn: () => { em(a, 'lookAround', 3.0); }, cam: up(x + 0.55, -1.5, 1.58), look: up(x + 1.15, -3.7, 1.36), fov: 0.68, dur: 2.6, min: 1, n: '간수 앙쿠', t: '…데디? 어디 갔지?' },
    { fn: () => { d = put1('grdPaneb', IN, 0); }, cam: up(x - 0.03, -2.9, 1.5), cam2: up(x - 0.03, -3.3, 1.5), look: up(x - 0.1, -6.1, 1.36), fov: 0.8, dur: 3.2, min: 1.3, n: '간수 데디', t: '…여기요.', each: t => { if (t > 1.0 && !d.emote) em(d, 'wave', 2.2); } },
    { fn: () => { d = put1('grdPaneb', IN, 0); a = put1('grdSeti', [x + 1.0, -4.0], -0.5); em(a, 'laugh', 4); }, cam: up(x + 0.3, 0.9, 1.65), cam2: up(x + 0.3, 0.6, 1.6), look: up(x + 0.35, -5, 1.1), fov: 0.88, dur: 3.0, min: 1, each: () => { a.face = -0.5; } }
  ], () => { done(ci); }); }
function dediOut(ci) { swing[ci] = 1.5; sfx('door', { pitch: 0.8 }); const x = C3X[ci]; Game.npcWalk('grdPaneb', x, -3.4, () => { swing[ci] = 0; sfx('door', { pitch: 0.9, vol: 0.4 }); }, 1.2); setTimeout(() => { delete swing[ci]; }, 12000); }

// ------------------------------------------------------------------ ④ 잃어버린 열쇠꾸러미
{ const q0 = QS.x_keys, fk = q0.finish; Object.assign(q0, { finish() { if (fk) fk.apply(this, arguments); const n = Game.npc('grdPaneb'); if (n) { Game.npcFollow('grdPaneb', false); Game.npcWalk('grdPaneb', -38.6, 2.4, null, 1.2); } },
  obj: [{ t: '간수 데디의 말 듣기', ok: () => F().keys >= 1 }, { t: '데디처럼 항아리에 물 길어 부어 보기 (마당 서쪽)', ok: () => (E('keys').s | 0) >= 1 }, { t: '옥 마당에서 열쇠꾸러미 찾기', ok: () => F().keys >= 2 }, { t: '해 질 녘까지 옥 문 곁에서 기다리기', ok: () => (E('keys').s | 0) >= 2 }, { t: '앙쿠 · 데디와 함께 감방 문 잠그기', ok: () => (E('keys').s | 0) >= 3 }],
  loc: () => { const k = E('keys').s | 0; if (F().keys < 1) return 'npc:grdPaneb'; if (k < 1) return { x: JAR[0], z: JAR[1] }; if (F().keys < 2) return { x: -42.4, z: 10.6 }; if (k < 3) return { x: GATEIN[0], z: GATEIN[1] }; return 'npc:grdSeti'; },
  prog: () => F().keys < 1 ? '데디 녀석이 뭐라고 하던가요?' : F().keys < 2 ? '…마당 어딘가에 떨어뜨렸을지도 모르겠습니다.' : (E('keys').s | 0) < 2 ? '해가 지면 문을 닫습니다. 그때 같이 잠가 보시지요.' : '셋이 같이 세어 보면 다시는 다툴 일이 없겠지요.',
  done: [N('간수 앙쿠', '넷 다 맞았습니다! 이제 열쇠는 이 걸이에 걸고, 넘길 때마다 둘이 함께 세기로 했습니다.'), N('간수 데디', '…앙쿠, 미안하게 됐어요. 항아리 물을 붓다가 허리띠 고리가 짚에 걸려 빠졌던 거예요.'), N('간수 앙쿠', '아니에요, 나도 다짜고짜 의심부터 했어요.'), N('간수 앙쿠', '그래서 못을 하나 더 박았습니다. 열쇠 넷, 데디 하나. 다섯을 세야 문 닫는 일이 끝나는 겁니다.'), T('옥 문 곁 담에 열쇠 걸이가 걸렸어요. 다섯째 못에는 나무로 깎은 작은 데디가 매달려 있어요.')] }); }
function keysJar() { mg('rhythm', { title: '물 길어 붓기', hint: '데디가 어젯밤 하던 대로 두레박을 끌어 올려 항아리에 부어요. 박자에 맞춰요.', need: 6, beats: 10, btn: '붓기' },
  () => { E('keys').s = 1; sfx('splash', { vol: 0.5 }); G.UI.quest(); say([T('항아리에 물을 붓느라 몸을 숙일 때마다 허리띠 끝이 곁의 짚더미를 스쳐요.'), J('(데디도 이렇게 숙였겠지. 허리띠에 찬 열쇠꾸러미가 짚에 걸렸다면…)')]); }); }
function keysWait() { const h = hour(); if (!(h >= 6 && h < 18)) { /* (evening or night already: they lock up now) */ E('keys').s = 2; G.UI.quest(); keysLock(); return; }
  standAt('grdSeti', [GATEIN[0] + 2.2, GATEIN[1] + 0.6], -1.6); say([N('간수 앙쿠', '열쇠를 찾으셨군요! …해가 지면 문을 닫고 감방을 다 잠급니다. 그때 데디랑 같이 하나하나 맞춰 보지요.'), T('옥 문 곁에 앉아 해 질 녘을 기다려요 · 자리를 뜨면 기다림이 멈춰요')],
    () => waitAt('keys', GATEIN, 4.2, 10, 18.3, () => { E('keys').s = 2; G.UI.quest(); bub('grdSeti', '해가 졌습니다. 데디!'); setTimeout(keysLock, 400); })); }
function keysLock() { standAt('grdPaneb', [GATEIN[0] - 2.2, GATEIN[1] + 0.4], 1.6);
  say([N('간수 데디', '왔어요. 이번엔 셋이 같이 세어 봅시다.'), T('열쇠 넷을 감방 넷의 문에 하나씩 맞춰 돌려요. 앙쿠가 등불을 들고, 데디가 세어요.')],
    () => mg('count', { title: '감방 문 잠그기', hint: '열쇠를 하나씩 맞는 문에 꽂아 돌려요. 「하나… 둘…」 데디가 따라 세어요.', need: 4, btn: '철컥', onPress: () => sfx('click', { pitch: 0.6 }) },
      () => dediFilm(ci => { E('keys').s = 3; G.UI.quest(); const out = () => { dediOut(ci); toast('앙쿠에게 말해요'); };
        if (!G.Depth) { out(); return; }
        G.Depth.ask('x_keys', 'dedi', [N('간수 앙쿠', '열쇠 넷은 다 맞는데… 사람이 하나 남네요.'), N('간수 데디', '안에서도 세어 보려고 들어왔지요. 그런데 문이 닫히더라고요.'), { n: '요셉', t: '(어떻게 할까?)' }],
          [{ t: '문을 열어 데디를 꺼내 준다', v: 'open', r: [N('간수 데디', '휴. 안에서 흔들어 봤는데 꿈쩍도 안 합니다. 우리 옥, 참 튼튼합니다!'), N('간수 앙쿠', '그걸 꼭 들어가 봐야 알아요?')] },
           { t: '앙쿠에게 맡기고 기다린다', v: 'anku', r: [N('간수 앙쿠', '데디, 아까 제가 열쇠를 넘기는 척만 했다고 했지요?'), N('간수 데디', '…그 이야기는 나가서 하면 안 될까요?'), T('앙쿠는 열쇠를 들고 한참 뜸을 들이다가, 웃음을 못 참고 문을 열었어요.')] }], out); }))); }

// ------------------------------------------------------------------ ⑤ 억울한 죄수
{ const q0 = QS.x_wrong; Object.assign(q0, {
  obj: [{ t: '창살 사이로 네브카에게 물 한 그릇 건네기', ok: () => !!E('wrong').water }, { t: '은잔 주인 하피의 이야기 듣기 (장터)', ok: () => F().wrong >= 1 }, { t: '바람 부는 한낮까지 노점 곁에서 지켜보기', ok: () => !!E('wrong').wind }, { t: '상 뒤 바구니에서 은잔 찾기', ok: () => F().wrong >= 2 }, { t: '간수장에게 은잔 보여 주기', ok: () => F().wrong >= 3 }, { t: '감방 문을 열고 네브카와 함께 하피에게 가기', ok: () => !!E('wrong').met }],
  loc: () => { const w = E('wrong'), f = F(); if (!w.water) return w.cup ? { x: BARS1[0], z: BARS1[1] } : { x: JAR[0], z: JAR[1] }; if (f.wrong < 1) return 'npc:hapi'; if (!w.wind) return { x: STALLH[0], z: STALLH[1] }; if (f.wrong < 2) return { x: -16.62, z: -71.95 }; if (f.wrong < 3) return 'npc:keeper'; if (!w.out) return { x: BARS1[0], z: BARS1[1] }; if (!w.met) return 'npc:hapi'; return 'npc:nebka'; },
  prog: () => { const w = E('wrong'), f = F(); return !w.water ? '…목이 마릅니다, 총리님.' : f.wrong < 1 ? '…하피 어른은 장터에 계실 겁니다.' : f.wrong < 3 ? '…그날은 바람이 몹시 불었습니다.' : '…정말 나가는 겁니까?'; },
  done: [N('은잔 주인 하피', '(은잔을 받아 들고) 네브카, 내가 자네를 의심했네. 바람을 탓할 걸 사람을 탓했어. 미안하네.', 'sad'), N('죄수 네브카', '…저는 그날 일거리를 찾고 있었습니다, 어르신. 물어보려고 차례를 기다리고 있었어요.'),
    N('은잔 주인 하피', '그럼 지금 대답하지. 내일부터 나오게. 차양 줄부터 단단히 매 주고.'), N('은잔 주인 하피', '총리님, 이 잔은 이제 꼴도 보기 싫습니다. 이것 때문에 사람 하나를 가뒀으니까요. 어찌하면 좋겠습니까?', 'sad'),
    { n: '요셉', t: '(은잔을 본다)', choices: [
      { t: '그 잔으로 네브카에게 물을 한 잔 주세요', then: () => { E('wrong').way = 'drink'; if (G.Depth) G.Depth.set('x_wrong', 'cup', 'drink'); }, lines: [N('은잔 주인 하피', '…그러지요. 첫 잔은 이 사람이 마셔야지요.', 'tender')] },
      { t: '마침 풀을 심을 그릇이 없네요', then: () => { E('wrong').way = 'plant'; if (G.Depth) G.Depth.set('x_wrong', 'cup', 'plant'); }, lines: [N('은잔 주인 하피', '이 잔에… 풀을요? 허허. 흙을 담으면 무거워서 바람에 굴러가지도 않겠습니다.', 'happy')] }] }],
  finish: () => { F().freed = 1; standAt('nebka', NEBST, 2.6); const n = Game.npc('nebka'); if (n) { n.d.x = NEBST[0]; n.d.z = NEBST[1]; } const w = E('wrong'); setTimeout(() => cupFilm(w.way || 'drink'), 700); } }); }
function wrongCup() { E('wrong').cup = 1; sfx('splash', { vol: 0.4, pitch: 1.3 }); toast('물 한 그릇을 떴어요 · 네브카의 감방 창살로'); G.UI.quest(); }
function wrongWater() { const n = Game.npc('nebka'); if (n) n.talking = true;
  waterFilm(() => say([N('죄수 네브카', '…얘도 목이 말랐을 겁니다. 저보다 먼저 여기 들어와 있었거든요.', 'tender'), N('죄수 네브카', '볕이 하루에 손바닥만큼 들어옵니다. 얘는 그쪽으로만 기울어서 커요. 그걸 보고 있으면 하루가 갑니다.'), N('죄수 네브카', '은잔 이야기는 하피 어른께 들어 보십시오. 저는 그날 그 노점 곁에 서 있었습니다. 그게 다입니다.')],
    () => { fin('nebka'); const w = E('wrong'); w.water = 1; w.cup = 0; G.UI.quest(); })); }
function wrongWind() { const h = hour(); const go = () => { E('wrong').wind = 1; G.UI.quest(); windFilm(() => toast('상 뒤 바구니를 살펴봐요')); };
  if (h >= 13 && h < 17) { go(); return; } say([T('하피의 말로는 잔이 없어진 날 한낮에 바람이 몹시 불었대요. 노점 곁에 앉아 그 시각을 기다려요 · 자리를 뜨면 기다림이 멈춰요')], () => waitAt('wrong', STALLH, 4.2, 10, 13.5, go)); }
function wrongOpen() { const n = Game.npc('nebka'); if (!n) return; n.talking = true;
  freeFilm(() => { const w = E('wrong'); w.out = 1; fin('nebka'); G.UI.quest(); say([N('죄수 네브카', '…얘만 두고 나올 수가 없었습니다.', 'tender'), N('죄수 네브카', '하피 어른께 같이 가 주시겠습니까? 혼자 가면 어른이 놀라실 것 같아서요.'), J('그래요. 함께 가요.')], () => walkWith('nebka', true)); }); }

// ------------------------------------------------------------------ the old prison buttons: in the new order (chase only for Sebek · no grabbing Mer or Ka · the straw and the basket after their steps)
{ const i = Game.CTX.findIndex(f => /catch:/.test(String(f)) && /옥에 가두기/.test(String(f))); if (i >= 0) { const f0 = Game.CTX[i];
  Game.CTX[i] = function (s) { const r = f0.apply(this, arguments); if (!r) return r; const o = r.filter(x => { const k = x.key || '';
    if (k === 'catch:culMer' || k === 'catch:culKa') return false;
    if (k === 'catch:culSebek' && (E('seb').s | 0) < 1) return false;
    if (k === 'jail:culSebek' && (E('seb').s | 0) < 2) return false;
    if (k === 'px:짚더미 뒤지기' && (E('keys').s | 0) < 1) return false;
    if (k === 'px:상 뒤 바구니 살피기' && !E('wrong').wind) return false;
    return true; }); return o.length ? o : null; }; } }
/* Mer and Ka do not run (they are found and talked to); Sebek runs only once his tracks are read */
const calm = id => { if (!S() || !S().flags) return false; const f = F(); if (f.caught[id] || f.jailed[id]) return false; if (id === 'culMer') return on('x_jail1'); if (id === 'culKa') return on('x_jail3'); if (id === 'culSebek') return on('x_jail2') && (E('seb').s | 0) < 1; return false; };
{ const w0 = Game.npcWalk; Game.npcWalk = function (id) { if (calm(id)) return; return w0.apply(this, arguments); }; }
{ const b0 = G.Life.bubble; if (b0) G.Life.bubble = function (id) { if (calm(id)) return; return b0.apply(this, arguments); }; }
/* Hapi's talk waits for the wind step only if the water came first is not needed — but after the walk she answers Nebka's scene */
{ const lt0 = G.Life.talk; G.Life.talk = function (id) {
    if (id === 'nebka' && on('x_wrong') && E('wrong').out && !E('wrong').met) { toast('네브카와 함께 장터의 하피에게 가요'); return true; }
    return lt0.apply(this, arguments); }; }

// ------------------------------------------------------------------ 행동 단추
Game.CTX.push(function (s) { const p = P(); if (!s || p.ride || p.act || Game.cineOn || G.UI.busy() || (s.q && s.q.riding)) return null; const out = [];
  const at = (pt, r, label, key, use) => { if (!pt) return; const d = Math.hypot(pt[0] - p.x, pt[1] - p.z); if (d < r) out.push({ d: Math.min(d - 1, 0.4), x: pt[0], z: pt[1], y: 1, label, key, story: true, noMagnet: true, use, ...(G.Fit && G.Fit.near && G.Fit.near(d)) }); };
  const f = F();
  if (on('x_jail1')) { const k = E('mer').s | 0, n = Game.npc('culMer'); if (k === 0) at(OVENW, 4, '화덕 주인에게 묻기', 'pqM0', merOven); if (k === 1) at(CRUMB, 3.6, '빵 부스러기 따라가기', 'pqM1', merCrumbs); if (k === 2 && n && n.vis) at([n.x, n.z], 2.6, '곁에 앉아 빵 건네기', 'pqM2', merBread); if (k === 3 && f.jailed.culMer) at(OVENW, 4, '화덕 주인에게 메르의 말 전하기', 'pqM3', merBack); }
  if (on('x_jail2')) { const k = E('seb').s | 0; if (k === 0) at(TRK, 4, '곳간 앞 수레 자국 읽기', 'pqS0', sebTracks); if (k === 1 && f.caught.culSebek && npcNear('culSebek', 8)) at(STASH, 4.5, '갈대 속 자루 되싣기', 'pqS1', sebSacks); }
  if (on('x_jail3')) { const k = E('ka').s | 0, n = Game.npc('culKa'); if (k === 0) at(KAST, 4, '나루 사람들 말 듣기', 'pqK0', kaListen); if (k === 1) at(KAST, 4, '추 달아 보기', 'pqK1', kaWeigh); if (k === 2 && n && n.vis) at([n.x, n.z], 2.6, '깎인 추를 보이기', 'pqK2', kaShow); if (k === 3 && f.jailed.culKa) at(RET, 5, '곡식 되돌려 주기', 'pqK3', kaReturn); }
  if (on('x_keys')) { const k = E('keys').s | 0; if (f.keys >= 1 && k === 0) at(JAR, 2.6, '항아리에 물 길어 붓기', 'pqY0', keysJar); if (f.keys >= 2 && k === 1 && !waiting('keys')) at(GATEIN, 4, '옥 문 곁에서 해 질 녘 기다리기', 'pqY1', keysWait); if (k === 2) at(GATEIN, 4.5, '셋이 함께 감방 문 잠그기', 'pqY2', keysLock); }
  if (on('x_wrong')) { const w = E('wrong'); if (!w.water && !w.cup) at(JAR, 2.6, '물 한 그릇 뜨기', 'pqW0', wrongCup); if (!w.water && w.cup) at(BARS1, 2.4, '창살 사이로 물 건네기', 'pqW1', wrongWater); if (f.wrong >= 1 && !w.wind && !waiting('wrong')) at(STALLH, 4, '노점 곁에 앉아 한낮 기다리기', 'pqW2', wrongWind); if (f.wrong >= 3 && !w.out) at(BARS1, 2.6, '감방 문 열어 주기', 'pqW3', wrongOpen); }
  return out.length ? out : null; });

// ------------------------------------------------------------------ 기다림 · 함께 걷기 · 자리 지키기
let tk = 0;
const up0 = EP.update; EP.update = function (dt, s) { const r = up0 ? up0.apply(this, arguments) : undefined; if (Game.mode !== 'play' || !s || !s.q || !s.flags) return r; const d = typeof dt === 'number' && dt < 1 ? dt : 1 / 60, p = P();
  try {
    if (WT && !G.UI.busy() && !(G.Cine && G.Cine.on)) { const dd = Math.hypot(p.x - WT.at[0], p.z - WT.at[1]);
      if (dd < WT.r) { WT.left -= d; s.time = Math.min(29.6, s.time + d * WT.rate); if (WT.note && dd < WT.r * 0.6 && !p.cpose) { WT.note = 0; sitP(true); } if (WT.left <= 0) { const w = WT; WT = null; sitP(false); s.time = Game.clockTo(s, w.endH); w.done(); } }
      else if (!WT.note) { WT.note = 1; sitP(false); toast('자리를 뜨면 기다림이 멈춰요 · 돌아와 앉으면 이어져요'); } }
    if ((tk -= d) > 0) return r; tk = 0.3; const f = F();
    /* ① Mer sits in the wall's shade until he is found */
    if (on('x_jail1') && (E('mer').s | 0) >= 2 && !f.caught.culMer && !f.jailed.culMer) { const n = Game.npc('culMer'); if (n && !n.talking) n.sit = true; }
    /* ② the goose that would not go: it walks after them, then sits before his bars for good */
    { const sb = E('seb'); if (sb.goose && !(G.Cine && G.Cine.on)) { let g = Game.npc('sbGoose'); const at = [CELLS.culSebek[0] + 0.55, CELLS.culSebek[1] + 0.95], jl = !!f.jailed.culSebek, sk = Game.npc('culSebek');
      if (!jl) { if (sk && sk.vis && Math.hypot(sk.x - p.x, sk.z - p.z) < 30) { if (!g) g = gooseAt('sbGoose', [sk.x - Math.sin(sk.face) * 1.4, sk.z - Math.cos(sk.face) * 1.4], sk.face); if (g && !g.follow && !s.q.riding) Game.npcFollow('sbGoose', true); } }
      else if (sk && Math.hypot(at[0] - p.x, at[1] - p.z) < 45) { if (!g) g = gooseAt('sbGoose', at, Math.PI); else if (g.follow || (!g.walk && Math.hypot(g.x - at[0], g.z - at[1]) > 0.8)) { Game.npcFollow('sbGoose', false); g.wander = null; if (Math.hypot(g.x - at[0], g.z - at[1]) < 12) Game.npcWalk('sbGoose', at[0], at[1], () => { g.face = g.homeFace = Math.PI; }, 0.9); else gooseAt('sbGoose', at, Math.PI); } } } }
    /* ⑤ Nebka walks with Joseph to Hapi; there they meet */
    if (on('x_wrong')) { const w = E('wrong'), n = Game.npc('nebka');
      if (n && w.out && !w.met) { if (!n.follow && !n.talking && Math.hypot(n.x - p.x, n.z - p.z) > 1.5) walkWith('nebka', true);
        if (npcNear('hapi', 4.5) && Math.hypot(n.x - p.x, n.z - p.z) < 6) { w.met = 1; standAt('nebka', NEBST, 2.6); const h = Game.npc('hapi'); if (h) h.face = Math.atan2(NEBST[0] - h.x, NEBST[1] - h.z);
          say([N('은잔 주인 하피', '…네브카? 자네가 어찌…'), J('어르신의 잔은 바람에 떨어져 바구니 속에 있었어요. 이 사람은 아무 죄가 없어요.'), T('네브카에게 말을 걸어 마무리해요')], () => G.UI.quest()); } } }
    /* after: Nebka works beside Hapi's stall (also after a reload) */
    if (f.freed && !on('x_wrong')) { const n = Game.npc('nebka'); if (n) n.name = '네브카'; if (n && !n.follow && !n.walk && !n.talking && Math.hypot(n.x - NEBST[0], n.z - NEBST[1]) > 2.5) standAt('nebka', NEBST, 2.6); }
  } catch (e) { console.error('prisonq', e); }
  return r; };
/* (the old finish walked Nebka out through the gate and away: he stays at the market now) */
{ const n0 = EP.npcs.find(n => n.id === 'nebka'); if (n0) { const sh = n0.show; n0.show = s => (F().freed ? true : sh(s)); } }

// ------------------------------------------------------------------ 흔적
const MS = {}, MP = []; let mk = 0;
const mkM = (seed, fn) => { const g = new G.GB(seed); fn(g); return G.R.mesh(g); };
function meshes() {
  MS.basket = mkM(901, g => { g.lathe([[0.3, 0], [0.38, 0.1], [0.42, 0.28]], 12, { c: 0xb8925a }); for (let i = 0; i < 4; i++) g.sph(0.13, 7, 5, { at: [Math.cos(i * 1.6) * 0.16, 0.3, Math.sin(i * 1.6) * 0.16], s: [1.2, 0.7, 1], c: 0xc8904a }); g.box(0.04, 0.6, 0.04, { at: [0.5, 0.3, 0], c: 0x6a4a30 }); g.box(0.32, 0.2, 0.02, { at: [0.5, 0.62, 0], c: 0xe0d0a8 }); });
  const sack = (g, x, y, z, k, lie, ry) => { const P0 = [[0.001, 0], [0.2, 0.01], [0.255, 0.1], [0.265, 0.24], [0.24, 0.4], [0.17, 0.52], [0.065, 0.58], [0.06, 0.61], [0.1, 0.68], [0.085, 0.69], [0.001, 0.62]].map(q => [q[0] * k, q[1] * k]), o = lie ? { at: [x, y + 0.24 * k, z], rz: Math.PI / 2, ry: ry || 0 } : { at: [x, y, z], ry: ry || 0 }; g.lathe(P0, 14, Object.assign({ c: 0xbfa274, j: 0.05 }, o)); if (!lie) g.cyl(0.07 * k, 0.07 * k, 0.03, 10, { at: [x, y + 0.595 * k, z], c: 0x7a5a34 }); };
  const five = g => { sack(g, -0.52, 0, 0.02, 1, 0, 0.3); sack(g, 0.02, 0, -0.08, 1.06, 0, 1.2); sack(g, 0.55, 0, 0.05, 0.96, 0, 2.1); sack(g, 0.1, 0, -0.56, 1, 0, 0.7); };
  MS.sacks = mkM(902, g => { five(g); sack(g, 0.62, 0, 0.5, 0.95, 1, 0.5); });
  MS.sacksO = mkM(917, g => { five(g); sack(g, 0.25, 0, 0.55, 0.95, 1, 0.15); g.sph(0.2, 12, 5, { at: [-0.5, 0, 0.62], s: [1.3, 0.3, 1], c: 0xd8b25a, j: 0.1 }); for (let i = 0; i < 46; i++) { const a = i * 2.4, q = 0.12 + (i % 11) * 0.035; g.sph(0.012, 5, 3, { at: [-0.52 + Math.cos(a) * q * 1.3, 0.008, 0.66 + Math.sin(a) * q], s: [1.5, 0.6, 1], ry: a, c: 0xe0bc68, ol: 0 }); } });
  MS.weights = mkM(903, g => { g.box(1.1, 0.06, 0.6, { at: [0, 0.72, 0], c: 0x8a6a48 }); for (const [x, z] of [[-0.48, -0.24], [0.48, -0.24], [-0.48, 0.24], [0.48, 0.24]]) g.box(0.06, 0.7, 0.06, { at: [x, 0.35, z], c: 0x6a4a30 });
    for (let i = 0; i < 5; i++) g.sph(0.05 + i * 0.022, 8, 6, { at: [-0.38 + i * 0.17, 0.77 + (0.05 + i * 0.022) * 0.8, 0.05], s: [1, 0.8, 1], c: 0x5a5a62 }); g.box(0.02, 0.5, 0.02, { at: [0.3, 1.0, -0.15], c: 0x6a4a30 }); g.box(0.6, 0.02, 0.02, { at: [0.3, 1.25, -0.15], c: 0x6a4a30 }); });
  MS.scaleT = mkM(918, g => { g.box(1.15, 0.05, 0.62, { at: [0, 0.74, 0], c: 0x9a7650 }); for (const [x, z] of [[-0.5, -0.25], [0.5, -0.25], [-0.5, 0.25], [0.5, 0.25]]) g.cyl(0.026, 0.032, 0.74, 7, { at: [x, 0.37, z], c: 0x6a4a30 }); g.cyl(0.09, 0.11, 0.03, 12, { at: [0, 0.78, 0], c: 0x6a4a30 }); g.cyl(0.014, 0.02, 0.56, 8, { at: [0, 1.05, 0], c: 0x7a5636 }); g.sph(0.024, 8, 6, { at: [0, 1.335, 0], c: 0xc09a4a }); });
  MS.beam = mkM(919, g => { g.cyl(0.011, 0.011, 0.74, 7, { at: [0, 0, 0], rz: Math.PI / 2, c: 0x8a6440 }); for (const x of [-0.36, 0.36]) g.sph(0.017, 7, 5, { at: [x, 0, 0], c: 0xc09a4a }); });
  MS.pan = mkM(920, g => { for (let i = 0; i < 3; i++) { const a = i * 2.094 + 0.5; g.cyl(0.0028, 0.0028, 0.435, 4, { at: [Math.cos(a) * 0.058, -0.205, Math.sin(a) * 0.058], rz: Math.cos(a) * 0.28, rx: -Math.sin(a) * 0.28, c: 0xd8c8a0, ol: 0 }); } g.lathe([[0.001, 0], [0.07, 0.004], [0.122, 0.03], [0.116, 0.032], [0.001, 0.01]], 16, { at: [0, -0.425, 0], c: 0xb8843c, ds: true }); });
  MS.stone = mkM(921, g => g.sph(0.055, 12, 8, { at: [0, 0.042, 0], s: [1, 0.85, 1], c: 0x6a6a74 })); MS.stoneK = mkM(922, g => { g.sph(0.05, 12, 8, { at: [0, 0.03, 0], s: [1, 0.66, 1], c: 0x8a6a58 }); }); MS.stoneD = mkM(923, g => { g.sph(0.056, 12, 8, { at: [0, 0.043, 0], s: [1, 0.86, 1], c: 0x3c3a3e }); g.cyl(0.05, 0.05, 0.007, 14, { at: [0, 0.052, 0], c: 0xc8a050 }); });
  MS.hook = mkM(904, g => { g.box(0.9, 0.3, 0.05, { at: [0, 1.5, 0], c: 0x7a5a3a }); for (let i = 0; i < 4; i++) { g.cyl(0.02, 0.02, 0.1, 5, { at: [-0.3 + i * 0.2, 1.48, 0.06], rx: Math.PI / 2, c: 0x4a3a2a }); g.cyl(0.04, 0.04, 0.012, 8, { at: [-0.3 + i * 0.2, 1.36, 0.08], rx: Math.PI / 2, c: 0xb09050 }); g.box(0.02, 0.1, 0.01, { at: [-0.3 + i * 0.2, 1.27, 0.08], c: 0x9a8a6a }); } });
  /* the fifth peg: a little wooden Dedi · the blade of grass · the stand by Hapi's stall, with the silver cup */
  MS.dedi = mkM(905, g => { g.cyl(0.02, 0.02, 0.1, 5, { at: [0.55, 1.48, 0.06], rx: Math.PI / 2, c: 0x4a3a2a }); g.cyl(0.006, 0.006, 0.12, 4, { at: [0.55, 1.41, 0.09], c: 0xb89a68 }); g.sph(0.045, 9, 7, { at: [0.55, 1.32, 0.09], c: 0xb07a4a }); g.cyl(0.03, 0.05, 0.14, 8, { at: [0.55, 1.21, 0.09], c: 0xd8b070 }); for (const s of [-1, 1]) { g.cyl(0.012, 0.012, 0.12, 5, { at: [0.55 + s * 0.055, 1.23, 0.09], rz: s * 0.4, c: 0xb07a4a }); g.cyl(0.013, 0.013, 0.09, 5, { at: [0.55 + s * 0.02, 1.1, 0.09], c: 0xb07a4a }); } });
  const grass = (g, y, k) => { for (let i = 0; i < 11; i++) { const a = i * 2.4, h = (0.075 + (i % 4) * 0.022) * k, r = 0.012 + (i % 3) * 0.006, lean = 0.1 + (i % 4) * 0.13; let px = Math.cos(a) * r * k, pz = Math.sin(a) * r * k, py = y; for (let j = 0; j < 3; j++) { const t = -(0.12 + lean * (j + 0.4)) , l = h * 0.42, nx = px + Math.sin(-t) * l, ny = py + Math.cos(t) * l; g.cyl((0.0042 - j * 0.0013) * k, (0.0052 - j * 0.0013) * k, l * 1.08, 4, { at: [(px + nx) / 2, (py + ny) / 2, pz], rz: t, c: [0x6a9a42, 0x86b455, 0x587f36][(i + j) % 3], ol: 0 }); px = nx; py = ny; } } };
  MS.grass = mkM(906, g => { g.sph(0.07, 8, 4, { at: [0, 0, 0], s: [1.3, 0.25, 1], c: 0x7a6248, j: 0.08 }); grass(g, 0.01, 1.15); });
  MS.pup = mkM(907, g => { g.sph(0.055, 8, 6, { at: [0, 0, 0], s: [1.15, 0.7, 1.1], c: 0x6a5038, j: 0.1 }); grass(g, 0.03, 1); });
  const silver = (g, x, y) => g.lathe([[0.001, 0], [0.048, 0.004], [0.05, 0.014], [0.016, 0.03], [0.015, 0.055], [0.05, 0.085], [0.064, 0.14], [0.058, 0.14], [0.044, 0.092], [0.001, 0.08]], 16, { at: [x, y, 0], c: 0xeeeae0, ds: true });
  MS.cup = mkM(908, g => silver(g, 0, -0.06));
  MS.bowl = mkM(909, g => g.lathe([[0.001, 0], [0.05, 0.005], [0.11, 0.05], [0.13, 0.09], [0.12, 0.09], [0.095, 0.05], [0.001, 0.02]], 16, { c: 0xb0603a, ds: true }));
  const stand = g => { g.cyl(0.24, 0.24, 0.045, 14, { at: [0, 0.62, 0], c: 0x9a7048 }); for (let i = 0; i < 3; i++) { const a = i * 2.094 + 0.3; g.cyl(0.02, 0.026, 0.64, 6, { at: [Math.cos(a) * 0.17, 0.3, Math.sin(a) * 0.17], rz: Math.cos(a) * 0.14, rx: -Math.sin(a) * 0.14, c: 0x6a4a30 }); } };
  MS.standE = mkM(915, stand);
  MS.water = mkM(916, g => { g.cyl(0.008, 0.016, 1, 6, { at: [0, -0.5, 0], c: 0xcfe6ee, ol: 0 }); });
  MS.stand0 = mkM(910, g => { stand(g); silver(g, 0, 0.642); });
  MS.standP = mkM(911, g => { stand(g); silver(g, 0, 0.642); g.sph(0.056, 9, 5, { at: [0, 0.772, 0], s: [1, 0.35, 1], c: 0x5a4430 }); grass(g, 0.775, 1.15); });
  MS.standD = mkM(912, g => { stand(g); g.lathe([[0.001, 0], [0.06, 0.004], [0.085, 0.09], [0.08, 0.09], [0.001, 0.08]], 14, { at: [-0.08, 0.642, 0], c: 0xa86040, ds: true }); g.sph(0.07, 9, 5, { at: [-0.08, 0.72, 0], s: [1, 0.3, 1], c: 0x5a4430 }); });
  MS.pot = mkM(913, g => grass(g, 0, 1.15));
  MS.chaff = mkM(914, g => { for (let i = 0; i < 9; i++) g.box(0.05, 0.006, 0.008, { at: [(i * 0.37) % 1.6 - 0.8, (i * 0.23) % 1.1, (i * 0.53) % 1.4 - 0.7], ry: i * 1.3, rz: i * 0.7, c: 0xe0c88a, ol: 0 }); });
  MS.ok = 1; }
const putAt = (list, mesh, x, y, z, ry, rx, rz) => { const m = MP[mk] || (MP[mk] = G.m4()); mk++; G.m4trs(m, x, y, z, ry || 0, rx || 0, rz || 0, 1, 1, 1); list.push({ mesh, m, outline: true }); };
const handsMid = (n, one) => { const R = n && n.rig && n.rig.world, a = R && R[G.HBI.handL], b = R && R[G.HBI.handR]; if (one && b) { const v = [0, -0.1, 0.03]; return [0, 1, 2].map(i => b[12 + i] + b[i] * v[0] + b[4 + i] * v[1] + b[8 + i] * v[2]); } return a && b ? [(a[12] + b[12]) / 2, (a[13] + b[13]) / 2, (a[14] + b[14]) / 2] : null; };
const put = (list, mesh, q, ry) => { const m = MP[mk] || (MP[mk] = G.m4()); mk++; G.m4trs(m, q[0], hAt(q[0], q[1]), q[1], ry || 0, 0, 0, 1, 1, 1); list.push({ mesh, m, outline: true }); };
const dy0 = EP.dyn; EP.dyn = function (list, s) { if (dy0) dy0.apply(this, arguments); if (!s || Game.mode !== 'play' || !s.flags || !s.flags.pq) return; try { if (!MS.ok) meshes(); mk = 0; const pq = s.flags.pq, p = P(), within = (q, r) => Math.hypot(q[0] - p.x, q[1] - p.z) < (r || 70), g = k => (pq[k] && pq[k].s) | 0;
    if (g('mer') >= 4 && within(OVENW)) put(list, MS.basket, [OVENW[0] + 1.1, OVENW[1] + 0.6], 0.4);
    if (on('x_jail2') && g('seb') < 2 && within(STASH)) put(list, MS.sacksO, STASH, 0.3);
    if (g('seb') >= 2 && within(TRK)) put(list, MS.sacks, [TRK[0] - 1.6, TRK[1] - 0.8], 0.2);
    if (DADH) { const q = handsMid(DADH); if (q) putAt(list, MS.stoneD, q[0] + Math.sin(DADH.face) * 0.05, q[1] + 0.005, q[2] + Math.cos(DADH.face) * 0.05, DADH.face + 0.3); }
    if ((on('x_jail3') || g('ka') >= 3) && within(KAST)) { const q = TBL, y = hAt(q[0], q[1]), a = BEAM || (g('ka') >= 3 ? { tilt: 0, ka: 0, dad: 1 } : { tilt: 0.2, ka: 1, dad: 0 }), t = a.tilt, L0 = 0.36, c = Math.cos(t) * L0, h = Math.sin(t) * L0, Y = y + 1.3; put(list, MS.scaleT, q, 0); putAt(list, MS.beam, q[0], Y, q[1], 0, 0, t);
      for (const sd of [-1, 1]) putAt(list, MS.pan, q[0] + sd * c, Y + sd * h, q[1], 0); /* (+ side: the palace's true stone is at −, so + t lifts the other) */ putAt(list, MS.stone, q[0] - c, Y - h - 0.405, q[1], 0.3); if (a.ka) putAt(list, MS.stoneK, q[0] + c, Y + h - 0.405, q[1], 0); if (a.dad) putAt(list, MS.stoneD, q[0] + c, Y + h - 0.405, q[1], 0.2); }
    if (g('keys') >= 3 && within(HOOK)) { put(list, MS.hook, HOOK, Math.PI); /* (the hooks toward the yard) */ put(list, MS.dedi, HOOK, Math.PI); }
    { const w = pq.wrong; if (w) { const gone = F().freed || w.out;
      if ((on('x_wrong') || w.water) && !gone && w.grass !== 2 && within(SPR)) put(list, MS.grass, SPR, 0);
      if (PUP) { const q = handsMid(PUP); if (q) putAt(list, MS.pup, q[0] + Math.sin(PUP.face) * 0.03, q[1] + 0.03, q[2] + Math.cos(PUP.face) * 0.03, PUP.face); }
      if (HAND) { const q = handsMid(HAND, HAND.emote && HAND.emote.k === 'drink'), T = TILTB; if (q) putAt(list, MS[HANDM], q[0] + Math.sin(HAND.face) * TILTB * 0.07, q[1] - (HANDM === 'bowl' ? 0.03 : 0), q[2] + Math.cos(HAND.face) * TILTB * 0.07, HAND.face, T); if (q && TILTB > 0.45 && TILTB < 0.86) { const m = MP[mk] || (MP[mk] = G.m4()); mk++; const fx = Math.sin(HAND.face) * (HANDM === 'bowl' ? 0.17 : 0.13), fz = Math.cos(HAND.face) * (HANDM === 'bowl' ? 0.17 : 0.13); G.m4trs(m, q[0] + fx, q[1] - 0.06, q[2] + fz, HAND.face, 0, 0, 1, Math.max(0.1, q[1] - 0.1 - hAt(q[0], q[2]) - (HANDM === 'bowl' ? 0 : 0.72)), 1); list.push({ mesh: MS.water, m }); } }
      if (within(STAND)) { if (w.stand) { put(list, w.way === 'plant' ? MS.standP : MS.standD, STAND, 0.2); if (w.way !== 'plant') { const y = hAt(STAND[0], STAND[1]); putAt(list, MS.pot, STAND[0] - 0.078, y + 0.74, STAND[1] + 0.016, 0.2); if (!HAND) putAt(list, MS.cup, STAND[0] + 0.1, y + 0.702, STAND[1] - 0.02, 0); } } else if (w.met) put(list, MS.stand0, STAND, 0.2); else if (on('x_wrong')) put(list, MS.standE, STAND, 0.2); } } }
    if (BOWL) putAt(list, MS.bowl, BOWL.x, BOWL.y, BOWL.z, 0.4, BOWL.rx, BOWL.rz);
    if (CHAFF >= 0) for (let i = 0; i < 5; i++) { const u = (CHAFF * (2.6 + i * 0.5) + i * 2.3) % 11, x = -10.5 - u, z = -73.6 + i * 0.8; putAt(list, MS.chaff, x, hAt(x, z) + 0.15 + i * 0.3 + Math.sin(CHAFF * 2 + i) * 0.15, z, u * 0.6, u * 0.3, 0); }
  } catch (e) { console.error('prisonq dyn', e); } };
/* ③ 뒷이야기 */
if (G.Depth) { const Dp = G.Depth, J0 = t => ({ n: '요셉', t });
  Dp.solid(STAND[0], STAND[1], { r: 0.28 }, { h: 0.8, when: s => !!(s.flags.pq && s.flags.pq.wrong && (s.flags.pq.wrong.met || on('x_wrong'))) });
  Dp.after('x_jail3', { who: 'culKa', days: 3, hail: '총리님, 나루에서 누가 다녀갔어요.', when: () => !!((S().flags.dep || {}).x_jail3 || {}).stone,
    lines: ['나루의 아낙이 왔어요. 욕을 하러 온 줄 알고 벽 쪽으로 앉아 있었지요.', '무화과 한 줌을 놓고 가더라고요. 우리 아버지 추로 달아 왔대요. 세어 보니 한 알이 더 들었어요.', J0('(뭐라고 할까?)')],
    ask: { k: 'fig', opts: [{ t: '잘못 단 걸까요?', v: 'wrong', r: ['그 추는 안 틀려요. …일부러 넣은 거지요. 아버지도 꼭 한 알씩 더 넣으셨거든요.'] }, { t: '맛은 어땠어요?', v: 'taste', r: ['아직 못 먹었어요. 나가면 갚으려고 씨를 세고 있어요.'] }] },
    tale: '나루의 아낙은 카에게 무화과 한 줌을 달아다 주었어요. 한 알이 더 들어 있었어요.' });
  Dp.tale('x_jail3', () => '나루의 상인 카가 추를 깎아 곡식을 속였어요. 들킨 카는 품에서 아버지의 추를 꺼내 저울에 올렸고, 저울대는 그제야 반듯해졌어요. 그 추는 지금 나루에 놓여 있어요.');
  Dp.after('x_jail2', { who: 'culSebek', days: 3, hail: '총리님, 이 녀석 좀 보세요!', when: () => !!E('seb').goose,
    lines: ['밥을 반 나눠 줬더니 이제 제 밥인 줄 알아요. 늦게 주면 창살을 쪼아요.', '밤에 누가 오면 꽥꽥 울고요. 간수들이 그래요. 사흘 밤 새운 저보다 낫다고요.', J0('(뭐라고 할까?)')],
    ask: { k: 'name', opts: [{ t: '이름은 지었어요?', v: 'six', r: ['여섯째요. 자루가 다섯이었으니까요.'] }, { t: '나가면 뭘 하고 싶어요?', v: 'guard', r: ['남쪽 마을 곳간을 지키고 싶어요. 이 녀석이랑요. 둘이면 하나는 자도 되잖아요.'] }] },
    tale: r => r.name === 'guard' ? '세베크는 나가면 거위와 둘이 번갈아 곳간을 지키고 싶대요.' : '거위의 이름은 여섯째예요. 훔친 자루가 다섯이었으니까요.' });
  Dp.word('x_jail2', ['south'], () => ({ adult: ['세베크네 어머니가 곡식 한 되를 곳간에 내고 가셨어요. 항아리 반은 남겨 두셨대요.', '되찾은 자루 하나에 거위 부리 자국이 나 있어요. 기우려다가 그냥 뒀어요. 보면 웃음이 나서요.'], kid: '우리 강에 거위가 넷이었는데 셋밖에 없어요! 하나는 옥에 갔대요!' }));
  Dp.tale('x_jail2', () => '흉년이 온다는 말에 겁이 난 세베크가 곡식 자루 다섯을 갈대밭에 숨겼어요. 사흘 밤을 새워 지켰지만 거위들이 먼저 자루를 열었지요. 다 쫓아도 한 마리는 가지 않았고, 그 거위는 옥까지 따라왔어요.');
  Dp.after('x_keys', { who: 'grdPaneb', days: 3, hail: '총리님, 저 이제 숫자가 됐습니다!',
    lines: ['앙쿠가 밤마다 셉니다. 열쇠 넷, 데디 하나. 제가 대답을 해야 자러 갑니다.', '어제는 일부러 대답을 안 해 봤지요. 그랬더니 등불을 들고 감방을 다 뒤지더라고요. 어찌나 크게 부르던지 죄수들까지 같이 찾았습니다.', J0('(뭐라고 할까?)')],
    ask: { k: 'where', opts: [{ t: '그래서 어디 있었어요?', v: 'behind', r: ['바로 뒤에요. 따라다니면서 같이 찾았습니다.'] }, { t: '앙쿠가 걱정했겠네요', v: 'worry', r: ['예. 저를 보더니 한참 말을 안 하더라고요. …오늘부터는 부르면 바로 대답하려고요.'] }] },
    tale: '그 뒤로 앙쿠는 밤마다 열쇠 넷과 데디 하나를 세었어요.' });
  Dp.tale('x_keys', () => '간수 앙쿠와 데디가 열쇠꾸러미 때문에 다퉜어요. 열쇠는 물항아리 곁 짚더미에 있었어요. 셋이 함께 문을 잠그고 나니 열쇠 넷은 다 맞는데 데디가 없었어요. 감방 안에서 손을 흔들고 있었지요.');
  Dp.after('x_wrong', { who: 'nebka', days: 4, hail: '총리님! 잠깐만 이리 와 보십시오!',
    lines: r => r.cup === 'plant' ? ['새 잎이 났습니다. 이제 위로 곧게 자랍니다. 여기는 볕이 사방에서 드니까요.', '하피 어른은 손님만 오면 잔을 자랑하십니다. 그런데 잔 이야기는 안 하시고 풀 이야기만 하세요. 은값을 물으면 못 들은 척하십니다.', J0('(뭐라고 할까?)')]
      : ['새 잎이 났습니다. 이제 위로 곧게 자랍니다. 여기는 볕이 사방에서 드니까요.', '하피 어른이 아침마다 그 은잔에 물을 따라 주십니다. 반은 제가 마시고 반은 얘를 줍니다. 어른은 못 본 척하시고요.', J0('(뭐라고 할까?)')],
    ask: { k: 'grass', opts: [{ t: '이 풀은 이름이 뭐예요?', v: 'name', r: ['모릅니다. 흔한 풀이에요. 길에 나가면 발에 밟힙니다. …저한테는 하나뿐이지만요.'] }, { t: '차양 줄은 단단히 맸어요?', v: 'rope', r: ['예. 바람 부는 날이면 어른이 저보다 먼저 나와서 당겨 보십니다. 그러고는 저를 보고 머쓱하게 웃으세요.'] }] },
    tale: r => r.cup === 'plant' ? '은잔에 옮겨 심은 풀은 새 잎을 냈고, 하피는 은 이야기 대신 풀 이야기만 했어요.' : '하피는 아침마다 은잔에 물을 따라 주었고, 네브카는 반만 마시고 반은 풀에 주었어요.' });
  Dp.tale('x_wrong', () => '은잔을 훔쳤다는 누명을 쓰고 갇힌 네브카는 물 한 그릇을 받아 반만 마시고, 나머지는 벽 틈에 난 풀에 부었어요. 잔은 바람에 떨어져 바구니 속에 있었어요. 문이 열리던 날 네브카는 도로 들어가 그 풀을 흙째 담아 나왔어요.'); }
G.PrisonQ = { E, films: { stoneFilm, gooseFilm, waterFilm, windFilm, freeFilm, cupFilm, dediFilm }, WT: () => WT, at: { OVENW, CRUMB, MER, TRK, STASH, KAST, RET, JAR, GATEIN, HOOK, BARS1, STALLH, NEBST } };
})(window.G);
