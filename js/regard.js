/* 약속의 길 — v31 초점 (regard.js)
   「A」를 길게 누르면(컴퓨터: E를 길게) 앞에 있는 사람 · 짐승 · 물건에 초점을 맞춰요. 세상이 느려지고 카메라가 다가가요.
   · 그대로 엄지를 위로 밀어 고르고 떼면 바로 하고, 그냥 떼면 차림이 남아 눌러서 골라요. 짧게 누르면 늘 하던 행동 그대로예요.
   · 사람: 말하기 · 인사하기 · 일손 돕기 · 선물하기 · 길 묻기 · 부르기 · 사과하기 · 살펴보기(지금 하는 일, 나에 대한 기억, 관계도)
   · 짐승: 살펴보기(「관찰」 수첩에 적혀요) · 쫓기 · 부르기   · 물건: 살펴보기(그 시절 이야기)
   성경 인물은 말하지 않고 몸짓으로만 답해요. 끄기: ?regard=0   API: G.Regard.open(대상) · close() · note(열쇠) */
'use strict';
(function (G) {
const Game = G.Game, UI = G.UI; if (!Game || !UI) return;
const Rg = G.Regard = { on: false, k: 0 }, OFF = /[?&]regard=0\b/.test(location.search), $ = id => document.getElementById(id), S = () => Game.S(), P = () => Game.P, hyp = Math.hypot, PI = Math.PI, rnd = a => a[Math.floor(Math.random() * a.length)], esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])), sfx = (n, o) => G.Audio && G.Audio.sfx(n, o), angDiff = G.angDiff;
const store = () => { const s = S(); return s ? (s.watch || (s.watch = {})) : {}; }, quiet = n => !!(G.Quiet && G.Quiet.is(n)), kidOf = n => !!(n.d.kid || (n.d.look && n.d.look.kid) || (n.d.folk && n.d.folk.age === 'kid'));
const jong = s => { const c = (s || '').charCodeAt((s || '').length - 1); return c >= 0xac00 && c <= 0xd7a3 && (c - 0xac00) % 28 > 0; }, ga = s => s + (jong(s) ? '이' : '가');

// =================================================================== 관찰 수첩
const NOTE = {
  hare: ['들토끼', '귀를 세우고 멈춰 있다가 지그재그로 달아나요. 새벽과 해 질 녘에 풀을 뜯어요.'], partridge: ['자고새', '땅에 낮게 앉아 있다가 발밑에서 푸드덕 날아올라요. 광야의 바위 그늘을 좋아해요.'], gazelle: ['가젤', '눈이 크고 다리가 가늘어요. 놀라면 높이 뛰어 무리에게 알려요. 신명기 14장이 먹어도 좋은 짐승으로 꼽아요.'],
  deer: ['노루', '가나안 산지의 숲 가장자리에 살아요. 물가에 내려올 때 가장 조심스러워요. 시편 42편의 목마른 사슴을 떠올리게 해요.'], fallow: ['다마사슴', '여름이면 등에 흰 점이 돋아요. 가나안 숲에서 무리 지어 풀을 뜯어요.'], ibex: ['아이벡스', '깎아지른 바위도 거침없이 올라요. 욥기 39장의 산 염소가 이 짐승이에요.'],
  boar: ['멧돼지', '갈대밭과 숲을 헤집고 다녀요. 새끼가 곁에 있으면 물러서지 않아요.'], wolf: ['늑대', '해가 지면 양 떼 둘레를 돌아요. 불을 무서워해요. 창세기 49장은 베냐민을 이리에 빗대요.'], bear: ['곰', '가나안 산지에 살던 갈색 곰이에요. 새끼 잃은 곰만큼 무서운 것이 없다고들 해요.'],
  lion: ['사자', '한낮에는 그늘에서 자고 해가 기울면 움직여요. 창세기 49장은 유다를 사자 새끼에 빗대요.'], jackal: ['자칼', '밤이면 폐허와 무덤 곁에서 길게 울어요. 사냥꾼이 남긴 것을 먹고 살아요.'], fox: ['여우', '포도원 담 밑에 굴을 파요. 무너진 성터에서도 자주 보여요.'],
  croc: ['나일 악어', '물 위로 눈과 콧구멍만 내놓고 기다려요. 욥기 41장의 악어 이야기가 떠올라요. 물가에서는 늘 살펴야 해요.'], hippo: ['하마', '낮에는 물속에서 쉬고 밤에 뭍으로 올라와 풀을 뜯어요. 순해 보여도 나일에서 가장 사나워요.'], ibis: ['따오기', '굽은 부리로 진흙을 더듬어요. 애굽 사람들은 이 새를 귀하게 여겨요.'],
  hyena: ['줄무늬 하이에나', '밤에 혼자 다니며 뼈까지 깨물어 먹어요.'], leopard: ['표범', '바위 위에 엎드려 소리 없이 기다려요. 예레미야 13장은 그 반점을 이야기해요.'], cheetah: ['치타', '땅에서 가장 빨라요. 하지만 금세 지쳐서 숨을 고르며 쉬어요.'], wildcat: ['들고양이', '집고양이의 먼 조상이에요. 애굽의 곳간에 쥐를 쫓으러 드나들다 사람 곁에 살게 되었어요.'],
  mongoose: ['몽구스', '뱀을 겁내지 않아요. 악어 알을 훔쳐 먹기도 해요.'], hyrax: ['바위너구리', '바위 틈에 모여 살며 한 마리가 망을 봐요. 잠언 30장의 사반이 바로 이 짐승이에요.'], porcupine: ['호저', '화나면 가시를 세우고 뒤로 돌진해요. 떨어진 가시는 바늘로 써요.'], baboon: ['개코원숭이', '애굽 사람들은 이 짐승을 길들여 무화과를 따게 했어요.'],
  wildass: ['들나귀', '성읍의 소리를 비웃는 자유로운 짐승이라고 욥기 39장이 노래해요. 이스마엘도 들나귀에 빗대었어요(창 16장).'], addax: ['아닥스 영양', '뿔이 나사처럼 꼬였어요. 물을 거의 마시지 않고 사막을 건너요.'], heron: ['왜가리', '한 발로 꼼짝 않고 서 있다가 순식간에 물고기를 잡아요.'], stork: ['황새', '철 따라 가나안 하늘을 지나가요. 예레미야 8장은 황새도 제철을 안다고 해요.'],
  flamingo: ['홍학', '얕은 물에서 부리를 거꾸로 넣고 먹이를 걸러요.'], pelican: ['펠리컨', '부리 밑 주머니로 물고기를 떠 올려요.'], vulture: ['독수리', '높은 하늘에서 맴돌다 쓰러진 짐승을 보고 내려와요. 욥기 39장이 그 높은 보금자리를 이야기해요.'], monitor: ['왕도마뱀', '강둑의 굴에 살며 혀로 냄새를 맡아요.'], tortoise: ['거북', '볕이 뜨거우면 덤불 밑에 들어가 꼼짝하지 않아요.'],
  dog: ['마을 개', '애굽 사람들은 개에게 이름을 지어 주고 목줄을 채워 길렀어요. 낯선 이에게 짖고, 친해지면 따라와요.'], cat: ['고양이', '곳간의 쥐를 잡아 곡식을 지켜요. 애굽 집집마다 사랑받아요.'], sheep: ['양', '목자의 소리를 알아듣고 따라요. 요셉의 형들이 치던 짐승이에요(창 37장).'], goat: ['염소', '험한 비탈의 잎도 먹어요. 털로 장막을 짜요. 창세기 37장의 숫염소를 잊을 수 없어요.'], cow: ['소', '애굽에서는 밭을 갈고 곡식을 밟아 떨어요. 바로의 꿈에 일곱 마리씩 나왔어요(창 41장).'],
  donkey: ['나귀', '짐을 지고 먼 길을 가요. 형들은 곡식 자루를 나귀에 싣고 돌아갔어요(창 42장).'], camel: ['낙타', '이스마엘 상인들이 향품과 유향과 몰약을 낙타에 싣고 애굽으로 내려갔어요(창 37장).'], horse: ['말', '애굽의 병거를 끄는 귀한 짐승이에요. 요셉은 버금 수레를 탔어요(창 41장).'], goose: ['거위', '애굽 사람들이 가장 즐겨 기른 새예요. 낯선 발소리를 먼저 알아채요.'] };
const THING = {
  well: ['우물', '돌을 둘러쌓은 우물이에요. 마른 땅에서는 우물이 곧 재산이라, 이삭은 우물 때문에 여러 번 자리를 옮겼어요(창 26장).'], fire: ['모닥불', '저녁이면 다들 이 둘레로 모여요. 불씨는 재에 묻어 두었다가 아침에 다시 살려요.'], oven: ['화덕', '진흙으로 빚은 화덕이에요. 안쪽 벽에 반죽을 붙여 빵을 구워요.'], loom: ['베틀', '땅에 말뚝을 박아 눕혀 쓰는 베틀이에요. 가는 베 한 필에 여러 달이 걸려요.'], press: ['기름틀', '감람을 으깨어 무거운 돌로 눌러 기름을 내요.'], bed: ['잠자리', '나무틀에 끈을 엮고 자리를 깔았어요. 더운 밤에는 지붕 위에서 자기도 해요.'],
  shop: ['좌판', '애굽에는 아직 돈이 없어요. 은의 무게를 달거나 물건끼리 바꿔요.'], smith: ['대장간 화덕', '풀무로 바람을 넣어 구리를 녹여요. 쇠는 아직 하늘에서 떨어진 돌만큼 귀해요.'], tan: ['무두질 터', '날가죽을 소금과 나무껍질 물에 담가 부드럽게 만들어요.'], chop: ['장작 받침', '도끼 자국이 가득해요. 나무가 귀한 애굽에서는 마른 갈대와 소똥도 땔감이 돼요.'], sack: ['곡식 자루', '한 자루면 한 집이 보름을 먹어요. 흉년에는 이 자루가 목숨이에요.'], stew: ['솥', '렌틸콩과 파, 마늘을 넣고 오래 끓여요. 에서가 맏아들의 권리와 바꾼 것도 붉은 죽이었어요(창 25장).'],
  water: ['물독', '물이 배어 나오며 식어서 한낮에도 시원해요.'], bread: ['빵 선반', '보리와 에머밀로 구운 납작한 빵이에요. 모래가 섞여 이가 닳는 사람도 많았어요.'], wood: ['장작더미', '비 맞지 않게 엇갈려 쌓았어요.'], grain: ['곡식 자루', '쥐가 들지 않게 바닥에서 띄워 두었어요.'] };
const spOf = a => a.sp || (a.dog ? 'dog' : null) || (a.d && (a.d.sp || a.d.kind || a.d.animal)) || a.kind || a.type || '';
Rg.note = function (k) { const N = NOTE[k] || THING[k]; if (!N) return null; const w = store(), first = !w[k], s = S(); w[k] = w[k] || { d: s.day, n: 0 }; w[k].n++; if (first) { sfx('page'); if (NOTE[k]) { Game.addXP && Game.addXP(4); setTimeout(() => UI.toast && UI.toast(`관찰 수첩에 「${N[0]}」${jong(N[0]) ? '을' : '를'} 적었어요`), 500); } } return N; };

// =================================================================== 대상 찾기
const LIFT = { npc: n => n.y + (n.sit || n.d.sit ? 1.15 : 1.55) * (n.scale || 1) };
function pick() { const p = P(), c = Game.ctx && Game.ctx(), N = Game.ENT.npcs; if (c && c.npc && N[c.npc]) return who(N[c.npc], c.npc);
  if (c && c.key) { const t = thing(c); return t; }
  const C = Game.CAM, a = C.yaw + PI, L = []; const add = (o, x, z, f, r) => { const d = hyp(x - p.x, z - p.z); if (d > r || d < 0.2) return; const an = Math.abs(angDiff(a, Math.atan2(x - p.x, z - p.z))); if (an > 0.75 && d > 2) return; L.push([d * (1 + an * 1.4) + f, o, x, z]); };
  for (const id in N) { const n = N[id]; if (n.vis && !n.schedHidden) add(() => who(n, id), n.x, n.z, n.d.animal ? 2 : 0, 11); }
  if (G.Combat) for (const w of G.Combat.wild()) if (w.st !== 'dead' && w.st !== 'gone') add(() => beast(w, spOf(w)), w.x, w.z, 1.5, 24);
  if (G.Dogs) for (const q of G.Dogs.list) if (q.near) add(() => beast(q, 'dog'), q.x, q.z, 1, 10);
  for (const g of Game.ENT.animals || Game.ENT.herd || []) add(() => beast(g, spOf(g)), g.x, g.z, 2, 9);
  L.sort((u, v) => u[0] - v[0]); for (const l of L.slice(0, 4)) { const W = Game.W(); const o = l[1](); if (!o) continue; if (W && W.ray && W.ray(p.x, p.y + 1.5, p.z, o.x, o.k === 'beast' ? o.y - 0.1 : W.heightAt(l[2], l[3]) + 1.2, o.z) < 0.93) continue; return o; } return null; }
const who = (n, id) => n.d.animal ? beast(n, spOf(n)) : { k: 'npc', n, id: n.id || id, name: n.name, get x() { return n.x; }, get z() { return n.z; }, get y() { return LIFT.npc(n); } };
function beast(a, sp) { const k = sp === 'ox' || sp === 'bull' || sp === 'calf' ? 'cow' : sp === 'lamb' || sp === 'ram' ? 'sheep' : sp === 'hound' ? 'dog' : sp; if (!NOTE[k]) return null; return { k: 'beast', a, sp: k, name: a.name || (a.d && a.d.n) || NOTE[k][0], get x() { return a.x; }, get z() { return a.z; }, get y() { return (a.y === undefined ? Game.W().heightAt(a.x, a.z) : a.y) + 0.6; } }; }
function thing(c) { let t = null; const m = /^st:(.+)$/.exec(c.key); if (m) { const st = (Game.EP().stations || []).find(q => String(q.id) === m[1]); if (st) t = st.oven ? 'oven' : st.type; } else if (/^base:/.test(c.key)) t = { 'base:chop': 'chop', 'base:hit': null, 'base:sack': 'sack', 'base:stew': 'stew' }[c.key]; else if (/^com:/.test(c.key)) t = /water|drink/.test(c.key) ? 'water' : /bread|ate|eat/.test(c.key) ? 'bread' : /wood/.test(c.key) ? 'wood' : 'grain'; if (!t || !THING[t]) return null; const y = Game.W().heightAt(c.x, c.z) + 0.8; return { k: 'thing', t, name: THING[t][0], x: c.x, z: c.z, y, use: c }; }

// =================================================================== 할 수 있는 일
const WORK = /^(hoe|plant|harvest|water|gather|pick|mine|reach|chop|carry|knead|grind|weave|sweep|hammer|dig|pet)$/;
const REG = n => { const p = G.Persona && G.Persona.of && G.Persona.of(n.id); return (p && p.reg) || (kidOf(n) ? 'kid' : n.d.look && n.d.look.fem ? 'woman' : 'man'); };
const HI = { man: ['안녕하세요!', '반가워요!', '고생이 많으시네요.'], woman: ['안녕하세요!', '어서 오세요.', '날이 좋지요?'], kid: ['안녕하세요!', '헤헤, 안녕하세요!'], kidF: ['안녕하세요!', '여기예요, 여기!'], oldM: ['어서 오게.', '허허, 반갑네.'], oldF: ['어서 와요.', '아이고, 반가워라.'] };
const HI2 = { man: ['왔어요? 반가워요!', '또 보니 좋네요!'], woman: ['어머, 오셨어요!', '기다렸어요!'], kid: ['{you}다!', '또 왔다! 신난다!'], kidF: ['{you} 왔다!', '또 왔네요, 헤헤!'], oldM: ['허허, 우리 벗이 왔구먼!'], oldF: ['아이고, 이게 누구야. 어서 와요!'] };
const TH = { man: ['고마워요! 덕분에 일찍 끝나겠어요.', '손이 빠르시네요. 고마워요!'], woman: ['고마워요! 혼자였으면 해 넘어갔을 거예요.', '덕분에 한시름 놓았어요.'], kid: ['우와, 다 했다! 고마워요!'], kidF: ['우와, 다 했다! 고마워요!'], oldM: ['허허, 젊은 손이 좋긴 좋구먼. 고맙네.'], oldF: ['아이고, 고마워요. 허리가 다 펴지네요.'] };
/* to the vizier even an old man speaks up */
const VZ = { hi: ['총리님, 안녕하십니까!', '총리님, 오셨습니까!'], th: ['총리님께서 손수 도와주시다니요. 고맙습니다!'], thK: ['우와, 총리님이 도와줬다! 고마워요!'], who: ['누구세요…?', '…네, 안녕하세요.'] };
const fillYou = (n, t) => G.NpcAI && G.NpcAI.put ? G.NpcAI.put(t, n) : t.replace(/\{you\}/g, '아저씨'), polite = n => vizier() && !kidOf(n), oldM = n => REG(n) === 'oldM' && !vizier(), tn = (n, a, o, k) => kidOf(n) ? k || a : oldM(n) ? o : a;
const say = (n, t, s) => { if (!quiet(n) && G.Life && G.Life.bubble) { G.Life.bubble(n.id, t, s || 2.6); sfx('blip', { pitch: kidOf(n) ? 1.7 : n.d.look && n.d.look.fem ? 1.35 : 0.9, vol: 0.4, x: n.x, z: n.z }); } };
const face = n => { if (!n.walk && !n.sit && !n.d.sit && !n.d.fixedFace) n.homeFace0 = n.homeFace; }, emo = (n, k, dur, amb) => { if (!n.sit && !n.d.sit && !n.walk && !n.sleep) n.emote = { k, t: 0, dur, amb: !!amb }; else if (G.Gaze) G.Gaze.at(n, 'hero', dur + 1); };
const mine = (k, dur) => { const p = P(); if (!p.ride && !p.act && !p.swim) p.emote = { k, t: 0, dur }; }, turn = o => { const p = P(); if (!p.ride) p.face = Math.atan2(o.x - p.x, o.z - p.z); };
const day = (n, k) => { const s = S(), R = s.rgd || (s.rgd = {}), q = R[n.id] || (R[n.id] = {}); if (q.day !== s.day) { R[n.id] = { day: s.day }; return R[n.id][k]; } return q[k]; }, mark = (n, k) => { day(n, k); S().rgd[n.id][k] = 1; };
const outfit = () => S().outfit || '', vizier = () => /Vizier|^w[A-Z]/.test(outfit());
const LATER = [], wait = (t, f) => { LATER.push([t, f]); };
const OPS = {
  talk: { t: '말하기', on: o => o.d < 3.4 && !(typeof o.n.d.noTalk === 'function' ? o.n.d.noTalk(S(), Game) : o.n.d.noTalk), go: o => Game.talkTo(o.id) },
  greet: { t: '인사하기', on: o => !o.n.sleep, go(o) { const n = o.n, far = o.d > 4.5, v = vizier(), lv = G.Bond && !n.d.noBond ? G.Bond.level(o.id).i : 0; turn(o); mine(far || kidOf(n) ? 'wave' : 'bow', 1.6); const bowed = v && !kidOf(n) && !(G.Bond && Game.EP().family && Game.EP().family[o.id]);
    wait(0.62, () => { if (!n.vis || n.sleep) return; if (G.Gaze) G.Gaze.at(n, 'hero', 3); emo(n, bowed ? 'bow' : far || kidOf(n) ? 'wave' : 'bow', 1.7); say(n, fillYou(n, bowed ? rnd(VZ.hi) : /Prisoner|Fettered/.test(outfit()) && lv < 1 && !kidOf(n) ? rnd(VZ.who) : rnd((lv >= 2 ? HI2 : HI)[REG(n)] || HI.man))); if (quiet(n)) UI.toast && UI.toast(`${ga(n.name)} 고개를 끄덕여요`); });
    if (!day(n, 'hi') && G.Bond && !n.d.noBond) { mark(n, 'hi'); G.Bond.add(o.id, 1, '인사'); } } },
  help: { t: '일손 돕기', on: o => !o.n.sleep && !o.n.walk && WORK.test(o.n.act || '') && o.d < 5 && !P().ride && !P().carry && !day(o.n, 'help'), go(o) { const n = o.n, p = P(), ck = G.Craft && G.Craft.of(n), k = n.act === 'carry' ? 'gather' : ck ? 'cr_' + ck : n.act, slow = /weave|spin|pot|sort|write|brick/.test(ck || ''); mark(n, 'help'); if (G.Gaze) G.Gaze.at(n, 'hero', 2); const W = Game.W(), a = n.face + 0.9, q = { x: n.x + Math.sin(a) * 1.25, z: n.z + Math.cos(a) * 1.25 }; const dir = Math.atan2(n.x + Math.sin(n.face) * 0.7 - q.x, n.z + Math.cos(n.face) * 0.7 - q.z);
      const near = hyp(q.x - p.x, q.z - p.z) < 3 && !W.blockedAt; UI.toast && UI.toast(`${n.name}의 일을 거들어요`); p.face = near ? Math.atan2(n.x - p.x, n.z - p.z) : dir; Game.useAction({ anim: k, dur: slow ? 2.1 : 1.05, hits: slow ? 2 : 4, fn: () => { if (G.Gaze) G.Gaze.at(n, 'hero', 3.5); emo(n, 'clap', 1.6); say(n, rnd(vizier() ? (kidOf(n) ? VZ.thK : VZ.th) : TH[REG(n)] || TH.man), 3); if (quiet(n)) UI.toast && UI.toast(`${ga(n.name)} 환하게 웃어 보여요`); if (G.Bond && !n.d.noBond) G.Bond.add(o.id, 3, '일손 돕기'); if (G.Deeds && n.d.village) { const r = G.Deeds.rep(n.d.village.id); r.kind += 0.5; } G.Eco && G.Eco.remember && G.Eco.remember(o.id, '일손을 거들어 주었어요'); Game.addXP && Game.addXP(3);
        const L = G.Commons && G.Commons.places ? G.Commons.places().filter(l => hyp(l.x - n.x, l.z - n.z) < 45)[0] : null; if (L && G.Commons.rec) { const r = G.Commons.rec(L.v), kk = k === 'water' ? 'water' : k === 'chop' ? 'wood' : k === 'harvest' || k === 'hoe' || k === 'plant' ? 'grain' : 'bread'; if (r && typeof r[kk] === 'number') r[kk] = Math.min(100, r[kk] + 5); } } }, true); } },
  gift: { t: '선물하기', on: o => { const s = S(), I = Game.ITEMS; return o.d < 3.4 && G.Bond && !o.n.d.noBond && !o.n.sleep && G.Bond.get(o.id).gift !== s.day && Object.keys(s.inv).some(k => s.inv[k] > 0 && I[k] && ['food', 'good', 'crop', 'fish', 'mat'].includes(I[k].cat) && !I[k].tool); }, go(o) { o.n.talking = true; Game.dlgNpc = o.n; o.n.id = o.id; G.Bond.giftPick(o.n, () => { o.n.talking = false; }); } },
  way: { t: '길 묻기', on: o => !o.n.sleep && o.d < 6 && !kidOf(o.n) && !!goal(), go(o) { const n = o.n, g = goal(), dx = g.x - n.x, dz = g.z - n.z, d = hyp(dx, dz), D = ['남', '남동', '동', '북동', '북', '북서', '서', '남서'][((Math.round(Math.atan2(dx, dz) / (PI / 4)) % 8) + 8) % 8]; turn(o); mine('wave', 1);
      wait(0.5, () => { if (!n.sit && !n.d.sit && !n.walk) { n.face = Math.atan2(dx, dz); n.emote = { k: 'point', t: 0, dur: 2.8, amb: true }; } if (G.Gaze) G.Gaze.at(n, [n.x + dx, n.y + 1.4, n.z + dz], 2.4); say(n, d < 45 ? tn(n, '바로 저기예요. 보이시지요?', '바로 저길세. 보이는가?') : d < 140 ? tn(n, `저쪽이에요. ${D}쪽으로 조금만 가시면 돼요.`, `저쪽일세. ${D}쪽으로 조금만 가게.`) : tn(n, `${D}쪽으로 한참 가셔야 해요. 물을 챙겨 가세요.`, `${D}쪽으로 한참 가야 하네. 물을 챙겨 가게.`), 3.4); if (quiet(n)) UI.toast && UI.toast(`${ga(n.name)} 말없이 ${D}쪽을 가리켜요`); if (G.Focus && G.Focus.glow) G.Focus.glow(g); /* the road there glows for a while, at no cost */ }); } },
  call: { t: '부르기', on: o => o.d > 3.2 && !o.n.sleep && !o.n.walk && !o.n._vil && !o.n.d.fixed && !quiet(o.n) && !(Game.EP().steps[S().step] || {}).talk?.[o.id], go(o) { const n = o.n, p = P(); turn(o); mine('wave', 1.4); sfx('whistle', { vol: 0.35 }); const back = [n.x, n.z, n.homeFace === undefined ? n.face : n.homeFace, n.act, n.sit, n.wander]; wait(0.7, () => { if (!n.vis || n._vil) return; n._vil = 'call'; n.act = null; n.wander = null; n.sit = false; say(n, tn(n, '잠깐만요, 갈게요!', '잠깐만 기다리게.', '네, 가요!')); const a = Math.atan2(n.x - p.x, n.z - p.z); Game.npcWalk(o.id, p.x + Math.sin(a) * 1.5, p.z + Math.cos(a) * 1.5, () => { n.face = Math.atan2(P().x - n.x, P().z - n.z); say(n, tn(n, polite(n) ? '부르셨어요, 총리님?' : '무슨 일이에요?', '무슨 일인가?', '왜 불렀어요?')); LATER.push([12, () => { if (n._vil !== 'call') return; const go = () => { n._vil = null; n.face = n.homeFace = back[2]; n.act = back[3]; n.sit = back[4]; n.wander = back[5]; }; if (n.talking) { LATER.push([6, () => { n._vil = 'call'; Game.npcWalk(o.id, back[0], back[1], go, 1.3); }]); return; } Game.npcWalk(o.id, back[0], back[1], go, 1.3); }]); }, kidOf(n) ? 2.6 : 1.7); const np = S().npcPos; if (np) delete np[o.id]; }); } },
  sorry: { t: '사과하기', on: o => { const v = o.n.d.village; if (!v || !G.Deeds || day(o.n, 'sorry')) return false; return (G.Deeds.rep(v.id).bad || 0) > 0.9; }, go(o) { const n = o.n, r = G.Deeds.rep(n.d.village.id); mark(n, 'sorry'); turn(o); mine('bow', 2.2); r.bad = Math.max(0, r.bad - 0.6); wait(1.3, () => { emo(n, 'crossArms', 1.6); say(n, tn(n, rnd(['…알았어요. 다음엔 조심해 주세요.', '…사과해 주시니 됐어요.']), '…알았네. 다음엔 조심하게.', '…이제 안 그럴 거죠?')); G.Eco && G.Eco.remember && G.Eco.remember(o.id, '고개 숙여 사과했어요'); }); } },
  look: { t: '살펴보기', stay: 1, on: () => true, go(o) { detail(o); } },
  shoo: { t: '쫓기', on: o => o.k === 'beast' && o.d < 16 && o.a.st !== undefined && !/croc|hippo/.test(o.sp) && o.sp !== 'dog' && !!o.a.d, go(o) { turn(o); mine('raiseHands', 1.1); sfx('cheer', { vol: 0.4 }); const w = o.a, hunter = w.d.beh === 'hunt' || w.d.beh === 'charge'; wait(0.45, () => { if (hunter && Math.random() < 0.55) { w.angry = true; w.alert = 2; UI.toast && UI.toast(`${ga(o.name)} 물러서지 않아요!`); return; } if (w.e) { w.e.m = 'scare'; w.e.t = 4; w.e.fx = P().x; w.e.fz = P().z; w.st = 'eco'; } else { w.st = 'flee'; w.t = 4; } }); } },
  come: { t: '부르기', on: o => o.k === 'beast' && o.sp === 'dog' && o.d > 1.6, go(o) { turn(o); mine('wave', 1); sfx('whistle', { vol: 0.5 }); const q = o.a; if (q.st !== undefined && (q.love || 0) > 0) q.st = 'follow'; else if (G.Life) UI.toast && UI.toast('귀를 쫑긋 세우고 바라봐요. 먼저 친해져야 따라와요'); } },
  lure: { t: '소리 내어 부르기', on: o => !!(G.Trap && G.Trap.canLure(o.a)), go(o) { turn(o); G.Trap.lure(o.a); } }, /* v45 */
  use: { t: '하던 일 하기', on: o => o.k === 'thing' && o.use, go: o => Game.useAction(o.use) } };
const goal = () => { let t = null; try { t = Game.target(); } catch (e) { } return t && t.x !== undefined && hyp(t.x - P().x, t.z - P().z) > 8 ? t : null; };

// =================================================================== 화면
const HOLD = 460;
const css = `#regard{position:fixed;inset:0;z-index:12;pointer-events:none;opacity:0;transition:opacity .18s}#regard.show{opacity:1}#regard[hidden]{display:none}
#regard::before,#regard::after{content:"";position:absolute;left:0;right:0;height:26vh;pointer-events:none}#regard::before{top:0;background:linear-gradient(rgba(5,8,18,.72),transparent)}#regard::after{bottom:0;background:linear-gradient(transparent,rgba(5,8,18,.66))}
.rg-card{position:absolute;z-index:1;left:calc(var(--gl) + 4px);top:calc(var(--gt) + 14px);max-width:min(74vw,380px);color:var(--sand)}.rg-card b{display:block;font-family:var(--serif);font-size:23px;line-height:1.25;color:var(--gold-hi);text-shadow:0 2px 10px #000}.rg-card small{display:block;margin-top:3px;font-size:13.5px;line-height:1.5;text-shadow:0 1px 6px #000}.rg-card p{margin:9px 0 0;padding:10px 13px;border-radius:12px;background:rgba(9,16,34,.8);font-size:14px;line-height:1.6;pointer-events:auto}.rg-card p i{display:block;font-style:normal;color:var(--muted);font-size:13px}.rg-card button{margin-top:9px;min-height:44px;padding:8px 16px;border-radius:999px;border:1px solid var(--gold);background:rgba(9,16,34,.8);color:var(--gold-hi);font-weight:700;font-size:14px;pointer-events:auto}
.rg-ops{position:absolute;z-index:1;right:calc(var(--gr) + 8px);bottom:calc(env(safe-area-inset-bottom,0px) + 226px);display:flex;flex-direction:column-reverse;align-items:flex-end;gap:7px}.rg-ops button{pointer-events:auto;min-width:128px;min-height:48px;padding:0 18px;border-radius:12px 12px 3px 12px;border:1px solid rgba(229,181,82,.45);background:rgba(9,16,34,.84);color:var(--sand);font-size:16px;font-weight:700;text-align:right;transform:translateX(14px);opacity:0;animation:rgIn .2s ease forwards}.rg-ops button.sel{background:var(--gold);color:var(--ink);border-color:var(--gold-hi)}
@keyframes rgIn{to{transform:none;opacity:1}}body.regard #hud,body.regard #prompt,body.regard #hint,body.regard #hot,body.regard #tags,body.regard .hot,body.regard #compass,body.regard #qSide,body.regard #autoBtn,body.regard #focusBtn,body.regard #btnJump,body.regard #btnRun,body.regard #btnCrouch,body.regard #btnAtk,body.regard #starBtn,body.regard #btnFocus,body.regard #btnLock,body.regard #btnQuick,body.regard #misCard,body.regard #stickR,body.regard #featCard{opacity:0!important;pointer-events:none!important}
#btnA.foc::before{content:"";position:absolute;inset:-7px;border-radius:50%;border:2px dashed rgba(247,221,152,.5);background:none;opacity:1;animation:none;transform:none;z-index:-1}#btnA.hold{box-shadow:0 0 0 5px rgba(247,221,152,.55),0 3px 10px rgba(0,0,0,.4)}
#regard:not(.show) button{pointer-events:none}
.rg-close{pointer-events:auto;position:absolute;right:calc(var(--gr) + 6px);top:calc(var(--gt) + 8px);border:1px solid #e5b55280;background:#12141cde;color:var(--sand);border-radius:22px;padding:0 14px;min-height:44px;font:600 14px var(--sans);z-index:2}
#rgHold{pointer-events:none;position:fixed;left:50%;bottom:28%;transform:translateX(-50%);z-index:13;max-width:85vw;overflow:hidden;border-radius:8px;padding:9px 14px 11px;background:#16151ce0;color:var(--sand);font:600 14px var(--sans);white-space:nowrap;text-overflow:ellipsis}
#rgHold:not([hidden]){animation:rgHint .07s .11s backwards}
#rgHold::after{content:"";position:absolute;inset:auto 0 0;height:3px;transform-origin:left;background:var(--gold-hi);animation:rgWait ${HOLD}ms linear}
@keyframes rgHint{from{opacity:0}}@keyframes rgWait{from{transform:scaleX(0)}to{transform:scaleX(1)}}
@media (min-aspect-ratio:1/1){.rg-ops{bottom:calc(env(safe-area-inset-bottom,0px) + 190px)}body.desk .rg-ops{bottom:16vh;right:8vw}}
@media (max-height:630px){#regard .rg-ops{right:calc(var(--gr) + 4px);top:calc(var(--gt) + 58px);bottom:auto;max-height:calc(100vh - var(--gt) - var(--gb) - 72px);overflow-y:auto;touch-action:pan-y;gap:4px}#regard .rg-ops button{min-height:40px;min-width:110px;font-size:14px}#regard .rg-card{max-width:calc(100% - var(--gl) - var(--gr) - 128px);max-height:80vh;overflow-y:auto;touch-action:pan-y;pointer-events:auto}}`;
{ const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st); }
const el = document.createElement('div'); el.id = 'regard'; el.hidden = true; el.innerHTML = '<div class="rg-card"><b></b><small></small><div class="rg-more"></div></div><div class="rg-ops" role="menu"></div>'; document.body.appendChild(el); const $b = el.querySelector('b'), $s = el.querySelector('small'), $m = el.querySelector('.rg-more'), $o = el.querySelector('.rg-ops');
const closeBtn = document.createElement('button'), progress = document.createElement('div');
closeBtn.className = 'rg-close'; closeBtn.textContent = '닫기'; closeBtn.onclick = close; el.appendChild(closeBtn);
progress.id = 'rgHold'; progress.hidden = true; document.body.appendChild(progress);
let cur = null, ops = [], sel = -1, idle = 0, held = false;
const dist = o => hyp(o.x - P().x, o.z - P().z);
function lineOf(o) { if (o.k === 'npc') { const n = o.n, K = G.Kin && G.Kin.of && G.Kin.known(o.id) ? G.Kin.of(o.id) : null, a = [], r = K && (K.r || K.role) || (n.d.folk && n.d.folk.role) || n.d.role || ''; if (typeof r === 'string' && r && !n.name.includes(r)) a.push(r); const g = G.Eco && G.Eco.doing ? G.Eco.doing(n) : ''; if (g) a.push(g); return a.join(' · ') || '이곳에 사는 사람'; } if (o.k === 'beast') { const g = G.Eco && G.Eco.beast ? G.Eco.beast(o.a) : ''; return g || (store()[o.sp] ? '관찰 수첩에 적힌 짐승' : '처음 자세히 보는 짐승'); } return '물건'; }
function detail(o) { idle = 0; let h = ''; if (o.k === 'npc') { const n = o.n, M = G.Eco && G.Eco.memories ? G.Eco.memories(o.id).slice(-3) : [], lv = G.Bond && !n.d.noBond ? G.Bond.level(o.id).name : ''; const ab = G.Script && G.Script.about(o.id); h = ab ? `<p><b style="font-size:16px">${esc(ab.rel)}</b>${ab.t ? `<i>${esc(ab.t)}${ab.ref ? ' (' + esc(ab.ref) + ')' : ''}</i>` : ''}</p>` : `<p>${lv ? `<b style="font-size:16px">${esc(lv)}</b>` : esc(n.name)}${M.length ? '<i>' + M.map(esc).join('<br>') + '</i>' : '<i>아직 요셉과 함께한 기억이 없어요</i>'}</p>`; if (G.Kin && G.Kin.of && G.Kin.of(o.id)) h += '<button data-kin="1">인물 관계도에서 보기</button>'; if (G.Gaze) G.Gaze.at(n, 'hero', 3); }
  else { const N = Rg.note(o.k === 'beast' ? o.sp : o.t); if(o.k==='beast')G.TrailBook?.observe(o.sp,o.a,false); h = N ? `<p>${esc(N[1])}</p>` : ''; } $m.innerHTML = h; const kb = $m.querySelector('[data-kin]'); if (kb) kb.onclick = () => { const id = o.id; close(); G.Kin.show(id); }; }
Rg.open = function (o) { if (OFF || !o || Rg.on) return false; o.d = dist(o); const keys = o.k === 'npc' ? ['talk', 'greet', 'help', 'gift', 'way', 'call', 'sorry', 'look'] : o.k === 'beast' ? ['come', 'lure', 'shoo', 'look'] : ['use', 'look']; ops = o.ops || keys.map(k => OPS[k]).filter(q => { try { return q.on(o); } catch (e) { return false; } }); if (ops.length > 6) { const i = ops.indexOf(OPS.look); ops.splice(5, ops.length); if (i >= 5) ops.push(OPS.look); }
  cur = o; Rg.cur = o; Rg.on = true; V.ok = false; sel = -1; idle = 0; $b.textContent = o.name; $s.textContent = lineOf(o); $m.innerHTML = ''; $o.innerHTML = ops.map((q, i) => `<button role="menuitem" data-i="${i}" style="animation-delay:${i * 35}ms">${q.t}</button>`).join(''); el.hidden = false; void el.offsetWidth; el.classList.add('show'); document.body.classList.add('regard'); sfx('page', { vol: 0.5 }); if (G.Gaze) G.Gaze.at(P(), o.k === 'npc' ? o.n : [o.x, o.y, o.z], 0.5); const s = S(); s.flags.regUsed = 1; if (navigator.vibrate) try { navigator.vibrate(12); } catch (e) { } return true; };
function close() { release(); if (!Rg.on) return; Rg.on = false; cur = Rg.cur = null; held = false; el.classList.remove('show'); document.body.classList.remove('regard'); setTimeout(() => { if (!Rg.on) el.hidden = true; }, 200); } Rg.close = close;
function choose(i) { const q = ops[i], o = cur; if (!q || !o) return; sfx('click'); if (q.stay) { mark1(i); q.go(o); return; } close(); o.d = dist(o); try { q.go(o); } catch (e) { console.error('regard', e); } } Rg.choose = t => { const i = ops.findIndex(q => q.t === t); if (i >= 0) choose(i); return i >= 0; };
function mark1(i) { sel = i; [...$o.children].forEach((b, k) => b.classList.toggle('sel', k === i)); }
$o.addEventListener('click', e => { const b = e.target.closest('button'); if (b) { e.stopPropagation(); choose(+b.dataset.i); } });

// =================================================================== 길게 누르기
const can = () => !OFF && Game.mode === 'play' && !UI.busy() && !Game.cineOn && !(G.Cine && G.Cine.on) && !P().act && !P().carry && !(G.Phys && G.Phys.held) && !P().climb && !(G.Combat && (G.Combat.inCombat || G.Combat.fish)) && !(P().ride && G.Cart && G.Cart.on && G.Cart.on());
let dn = null;
function release() {
  const q = dn; dn = null; held = false;
  if (q) { clearTimeout(q.tm); progress.hidden = true; $('btnA').classList.remove('hold'); }
  return q;
}
function down(src, e) {
  if (dn) return true;
  if (Rg.on) { if (src === 'key' && sel >= 0) choose(sel); else close(); return true; }
  if (!can()) return false;
  const t = pick(); if (!t) return false;
  const q = dn = { src, t, id: e.pointerId, code: e.code };
  // The live hold bar and the target are enough feedback. There is
  // already one first-use explanation when approaching a person.
  progress.textContent = t.name; progress.hidden = false;
  $('btnA').classList.add('hold');
  q.tm = setTimeout(() => {
    if (dn !== q) return;
    progress.hidden = true; $('btnA').classList.remove('hold');
    if (!can() || document.hidden || (t.n && (!t.n.vis || t.n.schedHidden)) ||
        (t.a && (t.a.st === 'dead' || t.a.st === 'gone')) || dist(t) > 26 ||
        (t.use && Game.ctx()?.key !== t.use.key)) { release(); return; }
    q.open = Rg.open(t); held = q.open;
    if (!q.open) release();
  }, HOLD);
  return true;
}
function up() {
  const q = release(); if (!q) return;
  if (!q.open) { Game.INPUT.actHeld = false; if (can()) Game.pressAction(); return; }
  if (sel >= 0 && Rg.on) choose(sel); idle = 0;
}
addEventListener('blur', close);
document.addEventListener('visibilitychange', () => { if (document.hidden) close(); });
addEventListener('pointerdown', e => { if (e.defaultPrevented || !e.target.closest || !e.target.closest('#btnA')) return; if (down('ptr', e)) { e.stopPropagation(); e.preventDefault(); try { $('btnA').setPointerCapture(e.pointerId); } catch (_) { } } }, true);
addEventListener('pointermove', e => { if (!dn || dn.id !== e.pointerId || !Rg.on) return; const t = document.elementFromPoint(e.clientX, e.clientY), b = t && t.closest && t.closest('.rg-ops button'), i = b ? +b.dataset.i : -1; if (i !== sel) { mark1(i); if (i >= 0) sfx('click', { vol: 0.3 }); } }, true);
for (const k of ['pointerup', 'pointercancel']) addEventListener(k, e => { if (dn && dn.src === 'ptr' && dn.id === e.pointerId) { e.stopPropagation(); if (k === 'pointercancel') close(); else up(); } }, true);
addEventListener('keydown', e => { if (e.target && /INPUT|TEXTAREA/.test(e.target.tagName)) return; if (G.Scout?.on) return; if (dn && e.code === 'Escape') { close(); e.stopImmediatePropagation(); e.preventDefault(); return; } if (Rg.on) { const c = e.code, m = /^Digit([1-9])$/.exec(c); if (m) { choose(+m[1] - 1); e.stopImmediatePropagation(); e.preventDefault(); return; } if (c === 'ArrowUp' || c === 'KeyW') { mark1(Math.min(ops.length - 1, sel + 1)); idle = 0; e.stopImmediatePropagation(); e.preventDefault(); return; } if (c === 'ArrowDown' || c === 'KeyS') { mark1(Math.max(0, sel - 1)); idle = 0; e.stopImmediatePropagation(); e.preventDefault(); return; } if (c === 'Escape') { close(); e.stopImmediatePropagation(); e.preventDefault(); return; } }
  if (e.code !== 'KeyE' && e.code !== 'Enter') return; if (e.repeat) { if (dn || Rg.on) { e.stopImmediatePropagation(); e.preventDefault(); } return; } if (e.defaultPrevented || !down('key', e)) return; e.stopImmediatePropagation(); e.preventDefault(); }, true);
addEventListener('keyup', e => { if (dn && dn.src === 'key' && e.code === dn.code) { e.stopPropagation(); up(); } }, true);

// =================================================================== 시간
let fT = 0; Rg.tick = function (dt) { for (let i = LATER.length - 1; i >= 0; i--) if ((LATER[i][0] -= dt) <= 0) { const f = LATER[i][1]; LATER.splice(i, 1); f(); }
  const C = Game.CAM, p = P(); Rg.k += ((Rg.on ? 1 : 0) - Rg.k) * (1 - Math.exp(-dt * 6)); C.regK = Rg.k < 0.004 ? 0 : Rg.k;
  if ((fT -= dt) <= 0) { fT = 0.4; const c = Game.ctx && Game.ctx(), A = $('btnA'), f = !!(c && c.npc) && can(); if (A) A.classList.toggle('foc', f); if (f && !S().flags.regUsed && !S().flags.regHint && S().step !== 'p_dream') { S().flags.regHint = 1; UI.hint ? setTimeout(() => UI.hint(document.body.classList.contains('desk') ? 'E를 길게 누르면 인사와 살펴보기 · 짧게 누르면 말하기' : 'A를 길게 누르면 인사와 살펴보기 · 짧게 누르면 말하기', 'regard'), 200) : 0; } }
  if (!Rg.on) return; const o = cur, d = dist(o); o.d = d; idle += dt; Game.critSlow = Math.max(Game.critSlow || 0, 0.08);
  if ((o.n && !o.n.vis) || (o.a && !o.ops && (o.a.st === 'dead' || o.a.st === 'gone')) || d > 26 || UI.busy() || Game.cineOn || (G.Combat && G.Combat.inCombat) || (!held && (idle > 9 || hyp(Game.INPUT.mx, Game.INPUT.my) > 0.6))) { close(); return; }
  if (!p.ride && p.spd < 0.4) p.face += angDiff(p.face, Math.atan2(o.x - p.x, o.z - p.z)) * Math.min(1, dt * 7); if (G.Gaze) G.Gaze.at(p, o.k === 'npc' ? o.n : [o.x, o.y, o.z], 0.3); };

/* its own camera: both of them in shot from the side, their heads above the menu; far things over the shoulder. The clearest of a few places is chosen when it opens. */
const V = { ok: false }, clear = (ax, ay, az, bx, by, bz) => { const W = Game.W(); return !W || !W.ray ? 1 : W.ray(ax, ay, az, bx, by, bz); };
function place(o) { const p = P(), up = innerHeight > innerWidth, py = p.y + (p.ride ? 2.4 : 1.55), a = Math.atan2(o.x - p.x, o.z - p.z), d = Math.max(0.6, hyp(o.x - p.x, o.z - p.z)), far = d > 5.2 || (o.k === 'beast' && d > 3.6), W = Game.W(); let best = null;
  for (const [off, pen] of far ? [[-0.2, 0], [0.2, 0.3]] : [[-0.95, 0], [-0.6, 0.12], [-1.35, 0.15], [0.95, 0.5], [0.6, 0.55]]) { const R = far ? 3.1 : (up ? 2.8 : 2.3) + Math.min(d, 5) * 0.45, mx = far ? p.x : (p.x + o.x) / 2, mz = far ? p.z : (p.z + o.z) / 2, b = a + PI + off, cx = mx + Math.sin(b) * R, cz = mz + Math.cos(b) * R, cy = Math.max((py + o.y) / 2 + 0.35, W.heightAt(cx, cz) + 0.7), my = (py + o.y) / 2; const f = Math.min(1, clear(mx, my, mz, cx, cy, cz)), k = 1 - f + (clear(cx, cy, cz, p.x, py, p.z) < 0.93 ? 0.6 : 0) + (clear(cx, cy, cz, o.x, o.y, o.z) < (far ? 0.6 : 0.88) ? 0.8 : 0) + pen; if (!best || k < best.k) best = { k, off, R: Math.max(1.4, R * f - 0.25), far }; } return best; }
const SIZE = { hare: 0.55, partridge: 0.5, hyrax: 0.55, mongoose: 0.5, tortoise: 0.6, wildcat: 0.7, cat: 0.6, porcupine: 0.7, fox: 0.8, jackal: 0.9, ibis: 0.9, goose: 0.8, monitor: 0.8, dog: 1, sheep: 1.2, goat: 1.2, hippo: 2.4, camel: 2.6, lion: 1.7, bear: 1.8 };
/* far things: a long lens from Joseph's own eyes */
/* how far forward the lens may go: not through a wall, and lifted when a rise of the ground hides the feet of what is watched */
function seat(o, d, ux, uz, ey, sz) { const p = P(), W = Game.W(); let n = Math.min(d * 0.45, Math.max(0.6, d - sz * 5)); const f = clear(p.x, ey, p.z, p.x + ux * n, ey, p.z + uz * n); if (f < 1) n = Math.max(0.35, n * f - 0.4); let up = 0; const y0 = ey, y1 = W.heightAt(o.x, o.z) + sz * 0.4; for (let i = 1; i < 9; i++) { const k = i / 9, m = n + (d - n) * k, h = W.heightAt(p.x + ux * m, p.z + uz * m) + 0.12, l = y0 + (y1 - y0) * (m / d); if (h > l) up = Math.max(up, (h - l) / Math.max(0.12, 1 - k)); } V.lift = Math.min(2.6, up); return n; }
function longLens(o, dt, up) { const p = P(), d = Math.max(1, hyp(o.x - p.x, o.z - p.z)), sz = o.k === 'npc' ? 1.9 : SIZE[o.sp] || 1.6, ey = p.y + (p.ride ? 2.5 : 1.62), ux = (o.x - p.x) / d, uz = (o.z - p.z) / d, near = seat(o, d, ux, uz, ey, sz), f = Math.max(0.2, Math.min(0.9, 2 * Math.atan(sz * (up ? 2.1 : 1.35) / (d - near)))), gy = o.k === 'npc' ? o.y - 0.7 : (o.a.y === undefined ? Game.W().heightAt(o.x, o.z) : o.a.y) + sz * 0.45, cx = p.x + ux * near, cz = p.z + uz * near, q = { x: cx, y: Math.max(ey + (gy + 0.5 - ey) * (near / d) + (V.lift || 0), Game.W().heightAt(cx, cz) + 0.7), z: cz, lx: o.x, ly: gy - (up ? Math.tan(f / 2) * (d - near) * 0.2 : 0), lz: o.z, fov: f }, e = V.first ? 1 : 1 - Math.exp(-dt * 6); V.first = false; for (const k in q) V[k] = V[k] === undefined || e === 1 ? q[k] : V[k] + (q[k] - V[k]) * e; }
Rg.cam = function (dt) { const C = Game.CAM, o = cur, p = P(), up = innerHeight > innerWidth; if (o && !V.ok) { V.b = place(o); V.first = true; V.ok = true; } if (o && V.b.far) longLens(o, dt, up); else if (o) { const b = V.b, py = p.y + (p.ride ? 2.4 : 1.55), a = Math.atan2(o.x - p.x, o.z - p.z), mx = b.far ? p.x : (p.x + o.x) / 2, mz = b.far ? p.z : (p.z + o.z) / 2, g = a + PI + b.off, s = b.off > 0 ? 1 : -1; const cx = mx + Math.sin(g) * b.R, cz = mz + Math.cos(g) * b.R, cy = Math.max((py + o.y) / 2 + 0.35, Game.W().heightAt(cx, cz) + 0.6);
    const t = b.far ? 0.35 : b.off < 0 ? 0.56 : 0.5, lx = p.x + (o.x - p.x) * t, lz = p.z + (o.z - p.z) * t, ly = (b.far ? py + (o.y - py) * 0.3 : (py + o.y) / 2) - (up ? 0.62 : 0.3), q = { x: cx, y: cy, z: cz, lx, ly, lz }, e = V.first ? 1 : 1 - Math.exp(-dt * 5); V.first = false; for (const k in q) V[k] = V[k] === undefined || e === 1 ? q[k] : V[k] + (q[k] - V[k]) * e; V.fov = up ? 1.02 : 0.8; }
  if (!V.ok) return; const k = Rg.k * Rg.k * (3 - 2 * Rg.k), L = (u, v) => u + (v - u) * k; C.x = L(C.x, V.x); C.y = L(C.y, V.y); C.z = L(C.z, V.z); C.lx = L(C.lx, V.lx); C.ly = L(C.ly, V.ly); C.lz = L(C.lz, V.lz); C.fov = L(C.fov, V.fov); if (!Rg.on && Rg.k < 0.02) V.ok = false; };

// =================================================================== 「관찰」 수첩
function render(body) { if(G.TrailBook?.render)return G.TrailBook.render(body); const w = store(), ks = Object.keys(NOTE), got = ks.filter(k => w[k]), th = Object.keys(THING).filter(k => w[k]); body.innerHTML = `<div class="emo-note" style="margin-bottom:10px">들과 마을에서 A를 길게 눌러 「살펴보기」를 고르면 이곳에 적혀요. 짐승 ${got.length}/${ks.length}</div><div class="rgn">${ks.map(k => w[k] ? `<div class="rgc"><b>${esc(NOTE[k][0])}</b><span>${esc(NOTE[k][1])}</span></div>` : '<div class="rgc no"><b>?</b><span>아직 자세히 보지 못했어요</span></div>').join('')}</div>${th.length ? `<h4 style="margin:18px 0 8px;font-family:var(--serif);color:var(--gold-hi)">물건</h4><div class="rgn">${th.map(k => `<div class="rgc"><b>${esc(THING[k][0])}</b><span>${esc(THING[k][1])}</span></div>`).join('')}</div>` : ''}`; }
{ const st = document.createElement('style'); st.textContent = '.rgn{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:9px}.rgc{padding:12px 14px;border-radius:12px;background:var(--panel2);border:1px solid rgba(229,181,82,.2)}.rgc b{display:block;font-family:var(--serif);font-size:16.5px;color:var(--gold-hi)}.rgc span{display:block;margin-top:4px;font-size:13.5px;line-height:1.6;color:var(--sand)}.rgc.no{opacity:.45}'; document.head.appendChild(st); }
if (!OFF) (UI.extraTabs = UI.extraTabs || []).push({ k: 'watch', n: '관찰', render, on: () => !!S() }); Rg.pick = pick; Rg.NOTE = NOTE; Rg.THING = THING; Rg.render = render;
const st0 = Game.start; Game.start = function () { close(); LATER.length = 0; Rg.k = 0; return st0.apply(this, arguments); };
})(window.G);
