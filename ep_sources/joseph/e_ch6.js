// =================================================================== v18.78 6장 다시 짜기 · 「일곱 해 흉년」 (e_ch6.js · 설계표_6장_v18_77.md)
/* 창 41:54 – 42:9(앞부분). 메인 이야기에는 성경에 없는 일 · 만남 · 대사를 넣지 않아요. 요셉의 말은 성경 말씀만(42:7).
   ① 기근(41:54–55): 나일 자로 물 높이 보기 → 궁 앞에 몰려든 백성 · 바로 「요셉에게 가라」
   ② 성읍 곳간(41:56): 진흙 봉인 떼기 → 곡식 한 줌 살피기 → 파는 법(됫박 · 저울 · 장부) · 백성 셋
   ③ 서쪽 곳간: 문 열기 → 둘째 파는 자리 세우기(됫박 · 저울 나르기) → 팔기
   ④ 남쪽 곳간: 언덕 위 곳간 → 나귀에 자루 싣기 → 강가 마을로 끌고 가 팔기
   ⑤ 각국 백성(41:57): 시돈 · 에돔 · 미디안 사람의 은(고리 · 덩이 · 조각) 달기
   ⑥ 형들(42:1–9 앞부분): 가나안 → 대상 속에 섞여 → 엎드려 절함 → 「너희가 어디서 왔느냐」 → 꿈을 생각하고 → 7장
   빠진 것: 요셉의 지어낸 말 · 에돔 목자의 야곱 집안 소식 · 아메니와 만남(→ 메인 뒤 곁이야기) · 마음 고르기 · 속마음 해설 */
const C6 = S => S.q.c6 || (S.q.c6 = {});
const GRA6 = k => sites.find(s => s.id === 'gran' + k);
const NILO6 = [-93.5, -63.5], RIVER6 = [-90, 132];
const MG6 = (kind, o, then) => GG.UI.minigame(kind, o, ok => { if (!ok) { Gm().sfx('fail', { vol: 0.4 }); GG.UI.toast('한 번 더 해 봐요'); return; } then(); });
const CROWD6 = [[-6, 0, 'raiseHands'], [-4.4, 1.6, 'weep'], [-2.6, 0.4, 'raiseHands'], [-1, 2.2, 'kneelRest'], [1.2, 1.8, 'raiseHands'], [2.8, 0.2, 'weep'], [4.4, 1.4, 'raiseHands'], [6, 0.6, 'kneelRest'], [-3.4, 3.8, 'raiseHands'], [3.2, 3.6, 'weep']];
function crowd6(on) { const G = Gm(), [gx, gz] = SPOTS.palaceGate; CROWD6.forEach(([dx, dz, a], i) => { const id = 'cr6_' + i; if (on) { if (!G.npc(id)) G.spawnNPC({ id, name: '굶주린 백성', look: i % 3 === 1 ? LOOK.woman : LOOK.farmerThin, x: gx + dx, z: gz + 8 + dz, face: Math.PI, noTalk: true, noTag: true, noBond: true, act: a }); } else if (G.npc(id)) G.removeNPC(id); }); }
/* the buyers keep to the granary front from the first sale on (they used to come only at the end) */
for (const id of ['byFarmer', 'byWoman', 'buyElder']) { const d = npcs.find(n => n.id === id); if (d) d.show = S => between(S, 'c6_open', 'c6_open') && !(C6(S).sold || {})[id]; }
{ const d = npcs.find(n => n.id === 'overseerW'); if (d) { const s0 = d.show; d.show = S => S.step === 'c6_west' || s0(S); } }
{ const d = npcs.find(n => n.id === 'byAmeni'); if (d) d.show = S => S.step === 'j_end'; } /* (the old servant is met after the story now · see the side story at the end of this file) */

// ------------------------------------------------------------------ ① 기근 (41:54–55)
const CH6 = {};
CH6.c6_dry = { ch: 7, obj: '바로의 궁으로',
  enter(S, G, re) { if (LAND !== 'famine') { LAND = 'famine'; G.W().recolor(color); } crowd6(true); /* (41:53–54는 앞의 장면이 이미 들려줘요: e_plenty.js plentyMontage) */ },
  target: () => ({ x: SPOTS.palaceGate[0], z: SPOTS.palaceGate[1] + 14 }), check: S => !!C6(S).cry,
  done(S, G, next) { crowd6(false); next(); }, next: 'c6_open' };
function nile6(S, G) { const [x, z] = NILO6, h = hAt(x, z); act('gather', 1); cine([{ cam: [x + 3, h + 1.6, z + 3.4], look: [x - 3, h - 0.6, z - 1], dur: 6, t: '나일 강둑의 자에는 해마다 물이 오른 높이를 새겨 두었어요. 올해 물은 가장 아랫금에도 닿지 않았어요.' }],
  () => { C6(S).nile = 1; GG.UI.quest(); }); }
function cry6(S, G) { const [gx, gz] = SPOTS.palaceGate, h = hAt(gx, gz + 6); C6(S).cry = 1;
  cine([{ fn: () => { pharSeat(false); place('pharaoh', gx, gz - 1.2, 0, { sit: false }); G.teleport(gx + 2.2, gz + 15.2, -2.95); }, cam: [gx + 7, h + 3.4, gz + 18], cam2: [gx + 6, h + 3.1, gz + 16.6], look: [gx, h + 1.4, gz + 6], dur: 7, music: 'j_famine', t: '애굽 온 땅이 주리매 백성이 바로에게 부르짖어 양식을 구하는지라.', ref: '창세기 41:55' },
    { fn: () => emote('pharaoh', 'present', 3), cam: [gx + 1.6, h + 1.7, gz + 2.8], cam2: [gx + 1.3, h + 1.7, gz + 2.2], look: [gx, h + 1.5, gz - 1.2], dur: 7, fov: 0.66, n: '바로', t: '요셉에게 가서 그가 너희에게 이르는 대로 하라.', ref: '창세기 41:55' },
    { fn: () => { CROWD6.forEach((_, i) => { const n = G.npc('cr6_' + i); if (n) { n.act = null; n.face = n.homeFace = Math.atan2(G.P.x - n.x, G.P.z - n.z); } }); }, cut: true, keepFrame: true, cam: [gx - .5, h + 2.05, gz + 5.6], cam2: [gx - .1, h + 1.95, gz + 7], look: [gx + 2.1, h + 1.3, gz + 15.2], fov: .74, dur: 6, t: '백성이 일제히 요셉을 바라보았습니다.' }],
  () => { const n = G.npc('pharaoh'); pharSeat(true); if (n) { place('pharaoh', -30, -177.2, 0, { sit: true }); } G.checkStep(); }); }

// ------------------------------------------------------------------ ② 성읍 곳간 · 파는 법 배우기 (41:56)
CH6.c6_open = {
  ch: 7, obj: S => !C6(S).seal ? '성읍 곳간 문 열기' : '기다리던 농부에게 곡식 나누기',
  enter(S, G) { if (LAND !== 'famine') { LAND = 'famine'; G.W().recolor(color); } },
  target: S => { const g = GRA6('A'); return C6(S).seal ? 'npc:byFarmer' : { x: g.x, z: g.z + 3.4 }; },
  check: S => !!(C6(S).sold || {}).byFarmer,
  done(S, G, next) {
    for (const id of ['A', 'B', 'C']) (S.q.opened = S.q.opened || {})[id] = 1;
    const g = GRA6('A'), h = hAt(g.x, g.z); /* 받은 자루를 지고 돌아가는 사람들 (예전에는 아무도 없는 저녁 장터가 지나갔다) */
    cine([{ fn: () => { queue6(true); G.teleport(g.x - 1.5, g.z + 3.7, .9); porters5([g.x - 4.2, g.z + 7.6], [g.x - 9.6, g.z + 14.2], 1.5, 1.05); }, each: () => { sacks5(); for (const id of POR5) { const n = Gm().npc(id); if (n && n._ld) n._ld.k = 'basket'; } } /* a basket of grain in both arms */, hour: 10, fadeIn: .6, keepFrame: true, cam: [g.x - 7.8, h + 2.4, g.z + 13.6], cam2: [g.x - 7.1, h + 2.1, g.z + 12.6], look: [g.x - 1.4, h + 1.5, g.z + 4.4], fov: .9, dur: 8,
      title: '모든 창고를 열고', sub: '', part: 1, t: '온 지면에 기근이 있으매 요셉이 모든 창고를 열고 애굽 백성에게 팔새, 애굽 땅에 기근이 심하며.', ref: '창세기 41:56', fadeOut: .7 }], () => { noPorters5(); queue6(false); next(); });
  },
  next: 'c6_sell',
  talk: { byFarmer(S, G) {
    const c = C6(S);
    if (!c.seal || (c.sold || {}).byFarmer) return false;
    let allocation;
    say([N('byFarmer', '밭이 말랐습니다. 이 은으론 집에서 먹을 곡식만 겨우 사겠습니다.'),
      { n: '왕궁 서기관', t: '총리님, 오늘 풀 수 있는 여분은 한 자루입니다. 어떻게 나눌까요?', choices: [
        { t: '끼니를 못 챙긴 집들에 나눠 준다', then: () => { allocation = 'meals'; },
          lines: [N('buyElder', '오늘은 집에 돌아가서 죽이라도 끓일 수 있겠군요. 고맙습니다.')] },
        { t: '다음 파종을 위해 씨곡식을 남겨 둔다', then: () => { allocation = 'seed'; },
          lines: [N('byFarmer', '강물이 다시 차오르는 날, 밭에 뿌릴 것이 남겠군요.')] }
      ] }
    ], () => {
      if (!allocation) return;
      c.allocation = allocation;
      (c.sold = c.sold || {}).byFarmer = 1;
      G.sfx('coins');
      emote('byFarmer', 'bow', 1.6);
      G.save(true);
      G.UI.quest();
      G.checkStep();
    });
  } }
};
/* 곳간 문이 정말로 열려요: 가운데 곳간의 문짝이 바깥으로 돌아가고, 안에 쌓인 곡식이 문턱까지 보여요. 한 번 연 문은 그 뒤로도 열려 있어요. */
const QUE6 = [[.5, 4.5], [.1, 5.7], [.6, 6.9], [.15, 8.1], [.55, 9.3], [.2, 10.5]];
function queue6(on, from) { const G = Gm(), g = GRA6('A'); QUE6.forEach(([dx, dz], i) => { const id = 'qu6_' + i; if (!on) { if (G.npc(id)) G.removeNPC(id); return; }
    if (!G.npc(id)) G.spawnNPC({ id, name: '굶주린 백성', look: i % 3 === 1 ? LOOK.woman : LOOK.farmerThin, x: g.x + dx, z: g.z + dz, face: Math.PI, noTalk: true, noTag: true, noBond: true });
    place(id, g.x + dx + (from ? 2.6 + i * .5 : 0), g.z + dz + (from ? 2.2 + i * .7 : 0), Math.PI); if (from) walkTo(id, g.x + dx, g.z + dz, 1.05, n => { n.face = n.homeFace = Math.PI; }); }); }
function seal6(S, G) {
  const g = GRA6('A'), h = hAt(g.x, g.z);
  doorPush(G, () => cine([
    { fn: () => { G.teleport(g.x + .95, g.z + 2.05, -2.75); G.P.emote = { k: 'pushDoor', t: -.5, dur: 2.2 }; setTimeout(() => { (S.q.opened = S.q.opened || {}).A = 1; G.sfx('door', { vol: .7 }); G.FX.burst(g.x, h + 1.5, g.z + 1.7, 18, { c: [0.95, 0.82, 0.45], sp: .9, up: 1 }); }, 1100); },
      cut: true, keepFrame: true, cam: [g.x + .9, h + 2.5, g.z + 6], cam2: [g.x + .8, h + 2.35, g.z + 5.3], look: [g.x + .42, h + 1.5, g.z + 1.4], fov: .84, dur: 4.6 },
    { fn: () => { G.sfx('rustle', { vol: .5, pitch: .8 }); G.P.emote = null; }, keepFrame: true, cam: [g.x - .75, h + 2.1, g.z + 4.1], cam2: [g.x - .6, h + 1.98, g.z + 3.6], look: [g.x + .16, h + 1.3, g.z + 1.6], fov: .74, dur: 3.2 }, /* the grain of the seven years, up to the sill */
    { fn: () => { G.teleport(g.x - 1.5, g.z + 3.7, .9); queue6(true, true); }, cut: true, keepFrame: true, cam: [g.x + 5.6, h + 2.5, g.z + 10.6], cam2: [g.x + 5.1, h + 2.3, g.z + 10], look: [g.x - .1, h + 1.25, g.z + 4.6], fov: .84, dur: 6.5,
      t: '곳간 문이 열리자, 기다리던 사람들이 줄을 섰습니다.' }],
  () => { C6(S).seal = 1; (S.q.opened = S.q.opened || {}).A = 1; GG.UI.quest(); }));
}
function ch6Dyn(list, S, G) { const op = S.q.opened, P = G.P; if (RT.ten5) { const [x, z] = RT.ten5, m = mk('sack6', g => { g.sph(.3, 12, 8, { at: [0, .33, 0], s: [1, 1.2, .9], c: 0xc8b088, j: .03 }); g.cyl(.1, .15, .13, 8, { at: [0, .72, 0], c: 0xa8906a }); g.cyl(.108, .108, .03, 8, { at: [0, .67, 0], c: 0x7a5a38 }); });
    for (let i = 0; i < 10; i++) { const sx = i < 2 ? x - 1.35 + i * .62 : x + .75 + ((i - 2) % 4) * .62, sz = z - 1.25 - (i < 2 ? 0 : Math.floor((i - 2) / 4) * .6); list.push({ mesh: m, m: mat('sack6_' + i, sx, hAt(sx, sz), sz, i * 1.3), outline: true }); } }
  if (!op || !between(S, 'c6_open')) return; const dt = clamp(GG.Game.dt || .033, 0, .05);
  for (const k of ['A', 'B', 'C']) { if (!op[k]) continue; const g = GRA6(k); if (!g || Math.hypot(P.x - g.x, P.z - g.z) > 80) continue; const key = 'gd6' + k, far = RT[key] === undefined && !GG.Cine.on; const v = RT[key] = far ? 1.7 : Math.min(1.7, (RT[key] || 0) + dt / 1.5), o = Math.min(1, v), w = sst(.55, 1.7, v) /* the grain comes after the leaf has swung clear, out of the dark */, e = o * o * (3 - 2 * o), y = hAt(g.x, g.z);
    const inn = mk('gdin6', q => { q.box(.8, 1.16, .05, { at: [0, .58, 0], c: 0x1c120a, j: 0 }); for (const s of [1, -1]) q.box(.1, 1.2, .3, { at: [s * .44, .6, -.06], c: 0x6a4428, j: .03 }); q.box(1.02, .12, .32, { at: [0, 1.2, -.06], c: 0x6a4428, j: .03 }); }), corn = mk('gdcorn6', q => { /* loose grain: it has run down against the door and out over the sill at the slope grain lies at */ const GC = [0xffc648, 0xffd878, 0xf0ac38, 0xffce5c]; const PF = [[.82, 0], [.72, .05], [.58, .17], [.42, .33], [.26, .46], [.12, .53], [.001, .55]], hF = d => { for (let k = 1; k < PF.length; k++) if (d >= PF[k][0]) return lerp(PF[k][1], PF[k - 1][1], (d - PF[k][0]) / (PF[k - 1][0] - PF[k][0])); return .55; }; q.lathe(PF, 26, { at: [0, 0, 0], s: [.62, 1, .92], c: 0xffc038, n: .03, j: .03, corn: 1 }); const R6 = rng(61); for (let i = 0; i < 190; i++) { const a = (R6() - .5) * 2.9, d = Math.sqrt(R6()) * .98, x = Math.sin(a) * d * .62, z = Math.cos(a) * d * .92; q.sph(.014, 5, 3, { at: [x, d > .82 ? .009 : hF(d) + .006, z], s: [.8, .7, 1.5], ry: R6() * 6, c: GC[i % 4], j: .05 }); } });
    const leaf = mk('gdlf6', q => { for (let i = 0; i < 3; i++) q.box(.245, 1.1, .06, { at: [.13 + i * .25, .57, 0], c: i % 2 ? 0x80583a : 0x70492c, j: .03 }); for (const v of [.2, .95]) q.box(.74, .08, .1, { at: [.38, v, 0], c: 0x5a3c24 }); q.cyl(.03, .03, .16, 7, { at: [.66, .6, .06], rx: Math.PI / 2, c: 0xb08040 }); });
    if (o > .02) list.push({ mesh: inn, m: mat(key + 'i', g.x, y + .87, g.z + 1.42, 0), outline: true });
    if (w > .01) list.push({ mesh: corn, m: mat(key + 'c', g.x, y + .87, g.z + 1.42 - .8 * (1 - w), 0, 0, 0, .6 + .4 * w, .45 + .55 * w, .75 + .25 * w), outline: true });
    list.push({ mesh: leaf, m: mat(key + 'l', g.x - .4, y + .87, g.z + 1.5, -e * 1.95), outline: true }); } }
/* one sale: the buyer's words (background people), then the work itself — Joseph says nothing */
function sell6(S, G, id, lines, how, after) { const c = C6(S);
  const measure = then => MG6('count', { title: '됫박으로 되기', hint: '됫박에 곡식을 수북이 담고 손바닥으로 위를 깎아 고르게 되어요.', need: 3, dur: 10, btn: '되기', unit: '됫박' }, then);
  const weigh = (then, hard) => MG6('balance', { title: hard ? '먼 나라의 은 달기' : '저울에 은 달기', hint: hard ? '은의 모양이 달라 무게를 가늠하기 어려워요. 저울대가 수평이 되게 추를 옮겨요.' : '저울 한쪽에 은을, 다른 쪽에 추를 올려 저울대가 수평이 되게 맞춰요.', dur: hard ? 11 : 8 }, then);
  const ledger = then => say([N('scribeR', '총리님, 장부에 적겠습니다. 이 손님은 몇 자루입니까?'), { n: '', t: '애굽 숫자로 「한 자루」는?', choices: [{ t: '│', ok: true }, { t: '∩', ok: false, fb: '∩는 열이에요. 한 자루는 막대 하나 │예요.' }] }, N('scribeR', '한 자루. 적었습니다.', '', 'happy')], then);
  const fin = () => { (c.sold = c.sold || {})[id] = 1; G.sfx('coins'); emote(id, 'bow', 2); G.FX.burst(G.P.x, hAt(G.P.x, G.P.z) + 1, G.P.z, 14, { c: [0.95, 0.85, 0.55], sp: 1.2, up: 1.4 }); GG.UI.quest(); after ? after() : G.checkStep(); };
  const queue = then => say([{ n: NM.overseerW || '서쪽 촌장', t: '총리님, 새 자리로 누구를 보낼까요?', choices: [{ t: '줄의 뒤쪽 절반', then: () => setTimeout(() => say([T('뒤쪽 사람들이 새 자리로 옮겨 섰어요. 두 줄이 나란히 줄어들어요.')], then), 30) }, { t: '줄의 맨 앞 사람들', ok: false, fb: '맨 앞 사람들은 가장 오래 기다렸어요. 뒤쪽 사람들을 새 자리로 보내면 모두가 더 빨리 받아요.' }] }]);
  const unload = then => MG6('push', { title: '나귀 짐 내리기', hint: '나귀 등의 무거운 자루를 꾹 붙잡고 천천히 내려요. 숨이 차면 잠깐 쉬어요.', btn: '내리기' }, then);
  const shape = (then, ans) => say([T('은을 손바닥에 올려 살펴보았어요.'), { n: '왕궁 서기관', t: '총리님, 장부에 은 모양을 무엇이라 적을까요?', choices: ['고리', '덩이', '조각'].map(k => k === ans ? { t: k, then: () => setTimeout(then, 30) } : { t: k, ok: false, fb: `다시 보세요. 이 사람의 은은 ${ans}예요.` }) }]);
  say(lines, () => { if (how === 'full') measure(() => weigh(() => ledger(fin))); else if (how === 'measure') measure(fin); else if (how === 'ledger') ledger(fin); else if (how === 'weigh') weigh(fin); else if (how === 'far') weigh(fin, true); else if (how === 'queue') queue(fin); else if (how === 'unload') unload(fin); else if (how && how.shape) shape(fin, how.shape); else fin(); }); } /* v18.80 queue · unload · shape: new ways, not the scoop and the scale again */

// ------------------------------------------------------------------ ③ 서쪽 마을 곳간 · 둘째 파는 자리
CH6.c6_west = { ch: 7, obj: S => { const c = C6(S); return !c.wOpen ? '버금 수레로 서쪽 마을 곳간 (북쪽 나루 건너)' : !c.wMet ? '서쪽 마을 촌장과 이야기하기' : (c.post || 0) < 2 ? `둘째 파는 자리 세우기 · 됫박과 저울 나르기 (${c.post || 0}/2)` : '새 자리로 줄 나누기'; },
  list: S => { const c = C6(S); return [{ t: '서쪽 마을 곳간 문 열기', ok: !!c.wOpen }, { t: '촌장과 이야기하기', ok: !!c.wMet }, { t: '됫박과 저울 나르기 (' + Math.min(2, c.post || 0) + '/2)', ok: (c.post || 0) >= 2 }, { t: '새 자리로 줄 나누기', ok: !!c.wSold }]; },
  target: S => { const c = C6(S), g = GRA6('B'); if (!c.wOpen) return { x: g.x, z: g.z + 3.4 }; if (!c.wMet) return 'npc:overseerW'; if ((c.post || 0) < 2) return S.q.c6carry ? { x: g.x + 6, z: g.z + 4 } : { x: g.x - 6, z: g.z + 5 }; return { x: g.x + 6, z: g.z + 4 }; },
  check: S => !!C6(S).wSold, done(S, G, next) { narr([{ kick: '서쪽 마을', title: '두 자리', t: '이제 서쪽 마을 곳간에는 파는 자리가 둘이에요. 줄이 반으로 줄었어요. 남쪽 마을 곳간으로 가요.', ref: '' }], next); }, next: 'c6_south',
  talk: { overseerW(S, G) { const c = C6(S); if (c.wMet || !c.wOpen) return false; say([N('overseerW', '총리님! 「그 양식으로 칠 년 흉년을 예비하자」 하시던 그 말씀이 오늘을 두고 하신 말씀이었군요.', '', 'tender'), N('overseerW', '그런데 줄이 너무 깁니다. 자리 하나로는 해가 져도 다 못 팝니다. 저 짐수레에 됫박과 저울이 하나씩 더 있습니다.')], () => { c.wMet = 1; GG.UI.quest(); }); } } };
function open6(S, G, k, then) { const g = GRA6(k), h = hAt(g.x, g.z);
  doorPush(G, () => cine([{ fn: () => { G.teleport(g.x + .95, g.z + 2.05, -2.75); G.P.emote = { k: 'pushDoor', t: -.5, dur: 2.2 }; setTimeout(() => { (S.q.opened = S.q.opened || {})[k] = 1; G.sfx('door', { vol: .7 }); G.FX.burst(g.x, h + 1.5, g.z + 1.7, 18, { c: [0.95, 0.82, 0.45], sp: .9, up: 1 }); }, 1100); }, cut: true, keepFrame: true, cam: [g.x + .9, h + 2.5, g.z + 6], cam2: [g.x + .8, h + 2.35, g.z + 5.3], look: [g.x + .42, h + 1.5, g.z + 1.4], fov: .84, dur: 5.4, t: k === 'B' ? '진흙 봉인을 떼고 서쪽 마을 곳간 문을 열었어요. 줄 선 사람들이 술렁였어요.' : '언덕 위 곳간 문을 열었어요.' },
    { fn: () => { G.sfx('rustle', { vol: .5, pitch: .8 }); G.P.emote = null; }, keepFrame: true, cam: [g.x - .75, h + 2.1, g.z + 4.1], cam2: [g.x - .6, h + 1.98, g.z + 3.6], look: [g.x + .16, h + 1.3, g.z + 1.6], fov: .74, dur: 4, t: k === 'B' ? null : '강물이 닿지 않은 곡식은 한 톨도 상하지 않았어요.' }], () => { (S.q.opened = S.q.opened || {})[k] = 1; then && then(); })); }

// ------------------------------------------------------------------ ④ 남쪽 마을 곳간 · 나귀로 강가 마을에
CH6.c6_south = { ch: 7, obj: S => { const c = C6(S); return !c.sOpen ? '남쪽 마을 곳간 (남쪽 나루 건너 · 언덕 위)' : !c.load ? '나귀에 곡식 자루 싣기' : !c.down ? '나귀를 끌고 강가 마을까지 내려가기' : '나귀 짐에서 자루 내려 팔기'; },
  list: S => { const c = C6(S); return [{ t: '언덕 위 곳간 문 열기', ok: !!c.sOpen }, { t: '나귀에 자루 싣기', ok: !!c.load }, { t: '강가 마을까지 끌고 가기', ok: !!c.down }, { t: '나귀 짐 내려 팔기', ok: !!c.sSold }]; },
  enter(S, G, re) { if (C6(S).load && !C6(S).sSold) donkey6(true); },
  target: S => { const c = C6(S), g = GRA6('C'); if (!c.sOpen || !c.load) return { x: g.x, z: g.z + 3.4 }; return { x: RIVER6[0], z: RIVER6[1] }; },
  check: S => !!C6(S).sSold, done(S, G, next) { donkey6(false); narr([{ kick: '창세기 41:56', title: '곳간 셋', t: '성읍과 서쪽 마을과 남쪽 마을, 곳간 셋의 문이 다 열렸어요. 애굽 땅에 기근이 심하였으나 곳간마다 곡식이 있었어요.', ref: '창세기 41:56' }], next); }, next: 'c6_sell' };
function donkey6(on) { const G = Gm(), g = GRA6('C'); if (on) { if (!G.npc('don6')) G.spawnNPC({ id: 'don6', name: '나귀', animal: 'donkey', x: g.x + 3, z: g.z + 5, face: 0, noTalk: true, noTag: true, noBond: true }); G.npcFollow('don6', true); } else if (G.npc('don6')) { G.npcFollow('don6', false); G.removeNPC('don6'); } }

// ------------------------------------------------------------------ ⑤ 각국 백성 (41:57) · c6_sell keeps its old name (old saves)
CH6.c6_sell = {
  ch: 7, obj: '성읍 곳간으로 오는 사람들 만나기',
  enter(S, G, re) {
    const g = GRA6('A');
    if (!re && G.dist(g.x, g.z) > 115) fade(() => { G.teleport(g.x, g.z + 12, Math.PI); G.save(true); });
    if (!re && C6(S).allocation) G.UI.toast(C6(S).allocation === 'meals'
      ? '서기관이 끼니가 필요한 집에 곡식을 나누고 있어요.'
      : '서기관이 다음 파종에 쓸 씨곡식을 따로 옮겼어요.');
  },
  target: () => { const g = GRA6('A'); return { x: g.x, z: g.z + 7 }; },
  check: (S, G) => { const g = GRA6('A'); return G.dist(g.x, g.z + 7) < 8; },
  done(S, G, next) {
    /* 먼 나라 사람들이 나귀와 낙타를 끌고 곳간으로 와요 (예전에는 빈 벌판만 보였다) */
    const g = GRA6('A'), h = hAt(g.x, g.z + 16), W6 = [['sidon'], ['edom'], [0, 'camel'], ['canaan'], ['sidon'], [0, 'donkey'], ['edom']], a = [g.x + 3.5, g.z + 27], b = [g.x + .8, g.z + 9];
    cine([{ fn: () => { G.teleport(g.x - 1.5, g.z + 3.7, .2); W6.forEach(([l, an], i) => { const id = 'na6_' + i, sx = (i % 2 ? .9 : -.9), x = a[0] + sx, z = a[1] + i * 1.7; if (!G.npc(id)) G.spawnNPC(Object.assign({ id, x, z, face: Math.PI, noTalk: true, noTag: true, noBond: true }, an ? { name: '짐승', animal: an, extra: an === 'camel' ? { saddle: 0xb3472e } : undefined } : { name: '먼 나라 사람', look: LOOK[l] || LOOK.canaanite })); const n = G.npc(id); if (n) n.wander = null; walkTo(id, b[0] + sx, b[1] + i * 1.7, 1.15); }); }, hour: 15.4, fadeIn: .6, keepFrame: true,
      cam: [g.x + 5.4, h + 1.9, g.z + 11], cam2: [g.x + 4.9, h + 2.2, g.z + 9.6], look: [a[0] - .2, h + 1.1, g.z + 27], look2: [g.x + 1.9, h + 1.1, g.z + 18], fov: .9, dur: 9, title: '각국 백성', sub: '', part: 1,
      t: '각국 백성도 양식을 사려고 애굽으로 들어와 요셉에게 이르렀으니, 기근이 온 세상에 심함이었더라.', ref: '창세기 41:57', fadeOut: .7 }],
    () => { W6.forEach((_, i) => G.npc('na6_' + i) && G.removeNPC('na6_' + i)); cinBrothers(S, G, next); });
  },
  next: 'g1_spy'
};
// ------------------------------------------------------------------ ⑥ the brothers (42:1–9) · only the Bible's words, ending where he remembers the dreams
function cinBrothers(S, G, next) { /* v18.78 (redeclared) */
  const heb = SPOTS.jacobTent, hh = hAt(heb[0], heb[1] + 4), gx = 16, gz = -58, gh = hAt(gx, gz), jx = gx, jz = gz - 1.6, road = [104, 46], rh = hAt(road[0], road[1]);
  cine([
    { hour: 9, fn: () => { S.q.heb2 = 1; S.q.broShow = 1; BRO.forEach((id, i) => place(id, heb[0] - 3 + (i % 5) * 1.5, heb[1] + 5 + Math.floor(i / 5) * 1.6, Math.PI)); place('jacob', heb[0], heb[1] + 2.6, 0); npcSet('jacob', { look: LOOK.jacobMourn }); place('benjamin2', heb[0] + 2.2, heb[1] + 2.4, -0.4); },
      cam: [heb[0] + 4.4, hh + 1.8, heb[1] + 9.6], look: [heb[0], hh + 1.2, heb[1] + 3.4], dur: 7, music: 'j_mourn', t: '때에 야곱이 애굽에 곡식이 있음을 보고 아들들에게 이르되,', ref: '창세기 42:1' },
    { cam: [heb[0] - 1.4, hh + 1.6, heb[1] + 5], look: [heb[0], hh + 1.4, heb[1] + 2.6], dur: 8, n: '야곱', t: '너희는 어찌하여 서로 관망만 하느냐. 내가 들은즉 저 애굽에 곡식이 있다 하니, 너희는 그리로 가서 거기서 우리를 위하여 사오라. 그리하면 우리가 살고 죽지 아니하리라.', ref: '창세기 42:1–2', e: 'weary' },
    { cam: [heb[0] + 3.6, hh + 1.4, heb[1] + 1.4], look: [heb[0] + 2.2, hh + 1.5, heb[1] + 2.4], dur: 8, t: '요셉의 형 십 인이 애굽에서 곡식을 사려고 내려갔으나, 야곱이 요셉의 아우 베냐민을 그 형들과 함께 보내지 아니하였으니, 이는 그의 말이 재난이 그에게 미칠까 두렵다 함이었더라.', ref: '창세기 42:3–4' },
    { fn: () => { S.q.heb2 = 0; BRO.forEach((id, i) => place(id, road[0] - i * 2.2, road[1] + (i % 2) * 1.2, -1.57)); }, cam: [road[0] + 6, rh + 3, road[1] + 9], cam2: [road[0] - 4, rh + 3.4, road[1] + 10], look: [road[0] - 8, rh + 1.2, road[1]], dur: 8, music: 'j_egypt', t: '이스라엘의 아들들이 양식 사러 간 자 중에 있으니, 가나안 땅에 기근이 있음이라.', ref: '창세기 42:5' },
    { fn: () => { G.teleport(jx, jz, 0); BRO.forEach((id, i) => place(id, gx - 4.5 + (i % 5) * 2.2, gz + 4 + Math.floor(i / 5) * 1.8, Math.PI)); ['byFarmer', 'byWoman', 'buyElder', 'bySidon', 'byEdom'].forEach(id => G.npcShow(id, false)); },
      cam: [gx + 8, gh + 2.6, gz + 12], cam2: [gx + 5, gh + 2, gz + 9], look: [gx, gh + 1.2, gz + 2], dur: 7, music: 'j_finale', t: '때에 요셉이 나라의 총리로서 그 땅 모든 백성에게 팔더니, 요셉의 형들이 와서', ref: '창세기 42:6' },
    { fn: () => BRO.forEach((id, i) => { const n = G.npc(id); if (n) { n.act = null; n.emote = { k: 'prostrate', t: -i * 0.15, dur: 14, amb: true }; } }), cam: [jx + 0.8, gh + 2.8, jz - 2.8], look: [gx, gh + 0.3, gz + 5], dur: 9, t: '그 앞에서 땅에 엎드려 절하매', ref: '창세기 42:6' },
    { cam: [jx - 1.2, gh + 1.7, jz + 1.4], look: [jx, gh + 1.6, jz], dur: 7, fov: 0.55, t: '요셉이 보고 형들인 줄 아나, 모르는 체하고 엄한 소리로 그들에게 말하여', ref: '창세기 42:7' },
    { cam: [jx + 1.6, gh + 1.7, jz + 1.2], look: [jx, gh + 1.6, jz], dur: 5, n: '요셉', t: '너희가 어디서 왔느냐?', ref: '창세기 42:7', e: 'cold' },
    { fn: () => { const n = G.npc('judah'); if (n) { n.emote = null; n.act = 'kneelRest'; } }, cam: [gx - 2, gh + 1.2, gz + 1.6], look: [gx - 0.1, gh + 0.9, gz + 4], dur: 6, n: '형들', t: '곡물을 사려고 가나안에서 왔나이다.', ref: '창세기 42:7', e: 'fear' },
    { cam: [jx + 0.8, gh + 1.6, jz + 0.9], look: [jx, gh + 1.6, jz], dur: 7, fov: 0.5, t: '요셉은 그 형들을 아나, 그들은 요셉을 알지 못하더라.', ref: '창세기 42:8' },
    /* v29 the field the player himself bound his sheaf in: seen from behind his own sheaf, then the same angle on the brothers */
    { fn: () => { recall('field'); GG.Audio && GG.Audio.sfx('insight', { pitch: 0.7, vol: 0.6 }); }, cam: [DF.x + 0.7, DF.y + 4.7, DF.z - 7.2], cam2: [DF.x + 0.5, DF.y + 4.3, DF.z - 6.4], look: [DF.x, DF.y + 0.7, DF.z + 0.8], fov: innerHeight > innerWidth ? 1.12 : 0.8, dur: 9, fadeIn: 1.2,
      each: t => { DR.bow = clamp((t - 1.6) / 4, 0, 1); }, t: '요셉이 그들에게 대하여 꾼 꿈을 생각하고', ref: '창세기 42:9' },
    { fn: () => { recallEnd(); BRO.forEach((id, i) => { const n = G.npc(id); if (n) { n.act = null; n.emote = { k: 'prostrate', t: 1.6 + i * 0.05, dur: 14, amb: true }; } }); }, cam: [jx + 0.7, gh + 4.7, jz - 3.4], cam2: [jx + 0.5, gh + 4.3, jz - 2.8], look: [gx, gh + 0.4, gz + 3.6], fov: innerHeight > innerWidth ? 1.2 : 0.8, dur: 5, fadeIn: 0.5 },
    { fn: () => { recallEnd(); GG.Audio && GG.Audio.sfx('insight', { pitch: 1.0, vol: 0.7 }); BRO.forEach((id, i) => { const n = G.npc(id); if (n) { n.act = null; n.emote = { k: 'prostrate', t: 1.6 + i * 0.05, dur: 9, amb: true }; } }); }, cam: [gx + 1.4, gh + 0.55, gz + 8.5], cam2: [gx + 1.1, gh + 0.6, gz + 7.6], look: [jx, gh + 1.5, jz], dur: 6, fov: 0.6, fadeIn: 0.6, fadeOut: 1.6,
      t: '곡식 단들이 둘러서서 절하던 그 꿈이었어요.', ref: '창세기 37:7' },
  ], () => { recallEnd(); GG.Game.musicOverride = null; npcSet('jacob', { look: LOOK.jacob }); const H = S.hero || { lvl: 1 };
    narr([{ kick: '나의 여정', title: `${S.day}일의 기록`, t: [['배운 애굽 말', Object.keys(S.q.words || {}).length, '개'], ['지은 곳간', ['granA', 'granB', 'granC'].filter(k => (S.built || {})[k]).length, '채'], ['곡식을 판 사람', Object.keys({ ...(S.q.sold || {}), ...(C6(S).sold || {}) }).length, '명'], ['살펴서 알아낸 것', Object.keys(S.flags.lore || {}).length, '개'], ['만들어 본 요리', Object.keys(S.flags.dishes || {}).length, '가지']].filter(r => r[1] > 0).map(r => `${r[0]} ${r[1]}${r[2]}`).join(' · ') || '여기까지 걸어온 날들을 돌아봐요.' /* r6: a count of 0 is not shown; no level number */, ref: '' }], () => next()); });
}

// ------------------------------------------------------------------ the actions (A)
GG.Game.CTX.push(function (S) { const G = Gm(), p = G.P; if (!S || G.cineOn || GG.UI.busy() || !/^c6_/.test(S.step || '')) return null; const st = S.step, c = C6(S), out = [];
  const at = (x, z, r, o) => { const d = Math.hypot(x - p.x, z - p.z); if (d < (r || 2.6)) out.push(Object.assign({ d: d - 0.8, x, z, y: 1, noMagnet: true, story: true }, o)); };
  if (st === 'c6_dry' && !c.nile) at(NILO6[0], NILO6[1], 3.4, { label: '나일 자로 물 높이 보기', key: 'c6Nile', use: () => nile6(S, G) });
  if (st === 'c6_open') { const g = GRA6('A'); if (!c.seal) at(g.x, g.z + 3.4, 3.6, { label: '진흙 봉인 떼고 곳간 문 열기', key: 'c6Seal', use: () => seal6(S, G) }); }
  if (st === 'c6_west') { const g = GRA6('B'); if (!c.wOpen) at(g.x, g.z + 3.4, 4, { label: '진흙 봉인 떼고 곳간 문 열기', soft: 1, post: { x: g.x, z: g.z + 1.94, face: Math.PI, via: [g.x, g.z + 4.5] }, approach: 1, far: '곳간 문 앞으로 조금 더 다가가요', key: 'c6WOpen', use: () => open6(S, G, 'B', () => { c.wOpen = 1; GG.UI.quest(); }) });
    else if (c.wMet && (c.post || 0) < 2) { if (!S.q.c6carry) at(g.x - 6, g.z + 5, 3, { label: (c.post || 0) === 0 ? '짐수레에서 됫박 들기' : '짐수레에서 저울 들기', key: 'c6Take', use: () => { S.q.c6carry = 1; p.carry = 'basket'; act('pick', 0.8); } });
      else at(g.x + 6, g.z + 4, 3, { label: (c.post || 0) === 0 ? '둘째 자리에 됫박 놓기' : '둘째 자리에 저울 세우기', key: 'c6Put', use: () => { S.q.c6carry = 0; p.carry = null; act('pick', 0.8); G.sfx('thud', { vol: 0.5 }); c.post = (c.post || 0) + 1; GG.UI.quest(); if (c.post >= 2) GG.UI.toast('둘째 파는 자리가 섰어요 · 줄의 반이 이쪽으로 왔어요'); } }); }
    else if ((c.post || 0) >= 2 && !c.wSold) at(g.x + 6, g.z + 4, 3.2, { label: '새 자리로 줄 나누기', key: 'c6WSell', use: () => sell6(S, G, 'west2', [T('곳간 앞 줄이 마을 끝까지 늘어서 있어요.')], 'queue', () => { c.wSold = 1; GG.UI.quest(); G.checkStep(); }) }); }
  if (st === 'c6_south') { const g = GRA6('C'); if (!c.sOpen) at(g.x, g.z + 3.4, 4, { label: '진흙 봉인 떼고 곳간 문 열기', soft: 1, post: { x: g.x, z: g.z + 1.94, face: Math.PI, via: [g.x, g.z + 4.5] }, approach: 1, far: '곳간 문 앞으로 조금 더 다가가요', key: 'c6SOpen', use: () => open6(S, G, 'C', () => { c.sOpen = 1; GG.UI.quest(); }) });
    else if (!c.load) at(g.x, g.z + 3.4, 5, { label: '나귀에 곡식 자루 싣기', key: 'c6Load', use: () => { donkey6(true); MG6('balance', { title: '나귀 짐 싣기', hint: '자루를 나귀 양쪽에 고르게 실어요. 한쪽으로 기울면 나귀가 비틀거려요.', dur: 9 }, () => { c.load = 1; GG.UI.toast('나귀가 따라와요 · 언덕 아래 강가 마을까지 끌고 가요'); GG.UI.quest(); }); } });
    else if (!c.down) { const d = Math.hypot(RIVER6[0] - p.x, RIVER6[1] - p.z); if (d < 9) { c.down = 1; GG.UI.toast('강가 마을에 닿았어요'); GG.UI.quest(); } }
    else if (!c.sSold) at(RIVER6[0], RIVER6[1], 5, { label: '나귀 짐에서 자루 내려 팔기', key: 'c6SSell', use: () => sell6(S, G, 'south2', [T('언덕을 오를 힘이 없던 강가 마을 사람들이 나귀 곁으로 모여들었어요.')], 'unload', () => { c.sSold = 1; GG.UI.quest(); G.checkStep(); }) }); }
  return out.length ? out : null; });
function ch6Tick(dt, S) { if (!S || S.step !== 'c6_dry') return; try { const c = C6(S); if (!c.cry && !GG.UI.busy() && !GG.Cine.on && Gm().dist(SPOTS.palaceGate[0], SPOTS.palaceGate[1] + 10) < 14) cry6(S, Gm()); if (!Gm().npc('cr6_0')) crowd6(true); } catch (e) { console.error('ch6', e); } }

// ------------------------------------------------------------------ the side story after the main one: the old servant Ameni (moved out of chapter 6 · it is not in the Bible)
EP_TALK6: { const t0 = talk.byAmeni; talk.byAmeni = function (S, G) { if (S.step !== 'j_end' || S.flags.ameniMet) return t0 ? t0(S, G) : false;
    say([T('곁이야기 · 늙은 종 아메니'), N('ameni', '총리님께 곡식을 사러 왔습니다. 보디발 나리 댁에서… 얘야? 너… 요셉이냐?', '', 'awe'), J('아메니! 아메니 할아버지!', '', 'happy'), T('요셉은 총리의 자리에서 내려와, 늙은 종을 끌어안았습니다.'),
      N('ameni', '네 하나님이… 정말로 너와 함께 하셨구나. 그 구덩이에서도, 그 옥에서도.', '', 'cry'), J('할아버지가 가르쳐 주신 애굽 말로 바로 앞에서 말했어요. 엠 헤테프, 아메니. 평안히.', '', 'tender'), T('(이 만남은 성경에 기록되지 않은, 지어낸 이야기예요.)')],
      () => { S.flags.ameniMet = 1; G.heart && G.heart(1); GG.UI.pop && GG.UI.pop('곁이야기', '늙은 종 아메니를 다시 만났어요', 'heart'); }); }; }

// ------------------------------------------------------------------ put the steps in order (c6_dry first · the rest keep their names for old saves)
{ const keys = Object.keys(steps), cut = keys.indexOf('c6_open'), tail = keys.slice(cut).map(k => [k, steps[k]]); for (const [k] of tail) delete steps[k];
  steps.c6_dry = CH6.c6_dry; steps.c6_open = Object.assign({}, CH6.c6_open); steps.c6_west = CH6.c6_west; steps.c6_south = CH6.c6_south; steps.c6_sell = CH6.c6_sell;
  for (const [k, v] of tail) { if (k === 'c6_open' || k === 'c6_sell') continue; steps[k] = v; }
  ORDER = Object.keys(steps); }
