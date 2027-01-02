// =================================================================== v18.79 7장 나머지 · 8장 「고센 땅」 (e_ch8.js · 설계표_7장8장_v18_78.md)
/* 창 43:15 – 47:26. 메인은 성경만: 요셉 · 야곱 · 형들 · 바로 · 청지기 · 애굽 백성의 말은 성경 말씀 그대로예요(서기 · 마구간지기 같은 배경 사람만 짧게 일 이야기를 해요).
   같은 일을 되풀이하지 않게, 장면마다 손으로 하는 일이 달라요.
   7장: 베냐민과 온 형들 → 청지기 · 시므온이 풀려남 → 세 상 따로 차리기 → 정오(예물 · 절 · 안부 · 베냐민) → 안방에서 울고 얼굴 씻기 → 「음식을 차리라」
        → 나이 차례(어머니별 다섯 무리) → 다섯 배의 몫 → 은잔(말씀 한 번) → 자루 뒤지기 · 44:15–17 → 유다의 간청 → 「나는 요셉이라」(45:9–13 더함)
   8장: 바로의 명령(궁) → 수레 끌어내기 · 멍에 → 옷 · 베냐민의 은 삼백 → 나귀 스무 필 살피기 → 「노중에서 다투지 말라」 → 가나안 · 브엘세바 · 수레에 탄 집안 · 일흔 사람
        → 유다가 먼저 옴 → 수레에 말 매기 → 고센 만남 · 46:31–34 → 형 다섯과 궁으로 · 47:1–6 → 아버지와 천천히 걸어 · 47:7–10 → 라암세스 문서에 인 · 식구를 따라 양식
        → 흉년의 다섯 가지 일(47:13–26: 은 · 가축 · 땅 · 씨앗 · 법) → 47:27 에필로그 */
const C8 = S => S.q.c8 || (S.q.c8 = {});
const MG8 = (kind, o, then) => GG.UI.minigame(kind, o, ok => { if (!ok) { Gm().sfx('fail', { vol: 0.4 }); GG.UI.toast('한 번 더 해 봐요'); return; } then(); });
const HX8 = G7HOUSE[0], HZ8 = G7HOUSE[1];
const ROOM8 = [24, -136], STACK8 = [19, -138.4];
const TAB8 = { j: { x: HX8, z: HZ8 + 4.3, n: '요셉의 상', d: '요셉은 따로 먹어요' }, h: { x: HX8, z: HZ8 + 6, n: '형제들의 상', d: '히브리 사람인 형제들은 따로 먹어요' }, e: { x: HX8 + 7.2, z: HZ8 + 4.6, n: '애굽 사람의 상', d: '애굽 사람은 히브리 사람과 같이 먹지 않아요' } };
const SEAT8 = i => [HX8 - 6 + i * 1.2, HZ8 + 7];
const WAIT8 = [3, 7, 0, 9, 5, 1, 10, 4, 8, 2, 6]; /* (the brothers stand about in no order until they are seated) */
const WAG8 = [[34, -118], [38.5, -118]], OXT8 = [36, -123.5];
const LINE8 = { x0: 4, x1: 26, z: -113 };
const PALG8 = [-30, -134], COURT8 = SPOTS.court, OFFICE8 = [-14, -205], TREAS8 = [-30, -151], STABLE8 = [38, -127], FIELD8 = [-62, -141], LAW8 = [-23, -133];
const FIVE8 = ['reuben', 'judah', 'levi', 'asher', 'benjamin2'];
const PHAR8 = () => [-30, hAt(-30, -177) + 2, -177.2];
const bros10 = () => BRO.filter(id => id !== 'simeon').concat(['benjamin2']);
const spawn8 = (id, o) => { const G = Gm(); if (!G.npc(id)) G.spawnNPC(Object.assign({ id, noTalk: true, noTag: true, noBond: true }, o)); return G.npc(id); };
const kill8 = re => { const G = Gm(); for (const id of Object.keys(G.ENT.npcs)) if (re.test(id)) { G.npcFollow(id, false); G.removeNPC(id); } };
const near8 = (x, z, r) => Gm().dist(x, z) < r;

// ------------------------------------------------------------------ 7장 · 첫째 마디 · 다시 내려옴 (43:15–25)
const S8 = {};
S8.g3_return = { need: [...BRO11,'steward2'], ch: 8, obj: S => C8(S).met ? '앞마당에서 형들을 맞기' : '성읍 곳간 앞 · 다시 온 형들',
  enter(S, G, re) {
    ageBrothers(); stage8(S, true);
    const c = C8(S);
    if (c.met) readyTables8(S);
    else if (!re) narr([{ kick: '창세기 43:15', title: '다시 애굽으로', t: '형들은 베냐민을 데리고 다시 애굽으로 내려왔습니다.', ref: '창세기 43:15' }]);
  },
  target: S => C8(S).met ? { x: HX8, z: HZ8 + 2.4 } : { x: G7GRAN[0], z: G7GRAN[1] - 1.6 },
  check: S => !!C8(S).noonGo, next: 'g3_feast' };
function readyTables8(S) {
  C8(S).tb = { j: 1, h: 1, e: 1 };
  S.q.c8carry = null; Gm().P.carry = null;
}
function cine8Return(S, G) { const [gx, gz] = G7GRAN, gh = hAt(gx, gz), dx = HX8, dz = HZ8 - 5.2, dh = hAt(dx, dz); C8(S).met = 1;
  cine([
    { hour: 9, fn: () => { G.teleport(gx, gz - 1.6, 0); showAt('steward2', gx + 1.8, gz - 1.4, -0.8); }, cam: [gx + 6, gh + 2.4, gz + 10], look: [gx, gh + 1.2, gz + 3.6], dur: 6, music: 'j_finale', t: '요셉이 베냐민이 그들과 함께 있음을 보고', ref: '창세기 43:16' },
    { cam: [gx + 1.2, gh + 1.7, gz - 0.2], look: [gx, gh + 1.6, gz - 1.6], dur: 8, fov: 0.55, n: '요셉', t: '이 사람들을 집으로 인도해 들이고 짐승을 잡고 준비하라. 이 사람들이 오정에 나와 함께 먹을 것이니라.', ref: '창세기 43:16' },
    { fn: () => { G.teleport(HX8, HZ8 + 0.8, 0); bros10().forEach((id, i) => showAt(id, dx - 6 + (i % 6) * 2.2, dz + 3 + Math.floor(i / 6) * 1.6, Math.PI)); showAt('steward2', dx, dz + 0.6, 0); },
      cam: [dx + 7, dh + 2.6, dz + 9], look: [dx, dh + 1.2, dz + 2], dur: 7, fadeIn: 0.8, t: '그 사람이 요셉의 명대로 하여 그 사람들을 요셉의 집으로 인도하니, 그 사람들이 요셉의 집으로 인도되매 두려워하여 이르되', ref: '창세기 43:17–18' },
    { cam: [dx - 2.4, dh + 1.5, dz + 6.4], look: [dx - 1, dh + 1.3, dz + 3.4], dur: 8, n: '형들', t: '전일 우리 자루에 넣여 있던 돈의 일로 우리가 끌려드도다. 이는 우리를 억류하고 달려들어 우리를 잡아 노예를 삼고 우리의 나귀를 빼앗으려 함이로다.', ref: '창세기 43:18', e: 'fear' },
    { cam: [dx + 1.6, dh + 1.5, dz + 5.6], look: [dx, dh + 1.4, dz + 3], dur: 9, n: '형들', t: '내 주여, 우리가 전일에 내려와서 양식을 사가지고 객점에 이르러 자루를 풀어본즉 각인의 돈이 본수대로 자루 아구에 있기로 우리가 도로 가져왔고, 양식 살 다른 돈도 우리가 가지고 내려왔나이다. 우리의 돈을 우리 자루에 넣은 자는 누구인지 우리가 알지 못하나이다.', ref: '창세기 43:20–22', e: 'fear' },
    { cam: [dx + 1.2, dh + 1.6, dz + 2.4], look: [dx, dh + 1.5, dz + 0.6], dur: 9, n: '요셉의 청지기', t: '너희는 안심하라, 두려워 말라. 너희 하나님, 너희 아버지의 하나님이 재물을 너희 자루에 넣어 너희에게 주신 것이니라. 너희 돈은 내가 이미 받았느니라.', ref: '창세기 43:23', e: 'calm' },
    { fn: () => { showAt('simeon', dx + 12, dz + 1.6, -1.57); walkTo('simeon', dx + 7.6, dz + 3.4, 1.1); }, cam: [dx + 1, dh + 1.9, dz + 9.4], look: [dx + 6.4, dh + 1.1, dz + 2.8], dur: 8, t: '하고 시므온을 그들에게로 이끌어내고', ref: '창세기 43:23' },
    { fn: () => { bros10().concat(['simeon']).forEach(id => { const n = G.npc(id); if (n) { n.walk = null; n.sit = true; } }); }, keepFrame:true,cam:[dx+1.577,dh+2.417,dz+8.351],
      cam2:[dx+.816,dh+1.496,dz+7.487],look:[dx,dh+.683,dz+3.347],fov:.842,dur:8, t: '그들을 요셉의 집으로 인도하고 물을 주어 발을 씻게 하며 그 나귀에게 먹이를 주더라.', ref: '창세기 43:24' },
    { cam: [dx - 4, dh + 2.4, dz + 8], look: [dx, dh + 1, dz + 1], dur: 7, fadeOut: 1.2, t: '그들이 여기서 먹겠다 함을 들으므로 예물을 정돈하고 요셉이 오정에 오기를 기다리더니', ref: '창세기 43:25' },
  ], () => { hide(BRO11); showAt('steward2', 15, -138.6, -0.6); readyTables8(S); GG.UI.quest(); });
}

// ------------------------------------------------------------------ 7장 · 둘째 마디 · 정오의 잔치 (43:26–34)
S8.g3_feast = { need: BRO11, ch: 8, obj: S => !C8(S).wept ? '울 곳을 찾아 · 안방으로' : '형들을 나이 차례로 앉히기',
  enter(S, G) {
    const c = C8(S); readyTables8(S); S.q.broShow = 1; S.q.famShow = 1; ageBrothers();
    if (!c.noon) cine8Noon(S, G);
    else { stage8(S, true); if (c.wept) c.washed = c.serve = 1; if (c.seated) c.portion = 1; }
  },
  target: S => !C8(S).wept ? { x: ROOM8[0] - 0.6, z: ROOM8[1] + 0.3 } : { x: HX8, z: HZ8 + 5 },
  check: S => !!C8(S).seated && !!C8(S).portion,
  done(S, G, next) { cinMarvel(S, G, next); }, next: 'g4_cup' };
function bros8Wait() { const G = Gm(); BRO11.forEach((id, i) => { const k = WAIT8[i], n = showAt(id, HX8 - 6 + k * 1.2 + (k % 2) * 0.3, HZ8 + 9.4 + (k % 3) * 0.5, Math.PI); if (n) { n.sit = false; n.act = null; } }); }
function seatAll8() { BRO11.forEach((id, i) => { const [x, z] = SEAT8(i); showAt(id, x, z, Math.PI, { sit: true }); }); }
function cine8Noon(S, G) { const c = C8(S), hh = hAt(HX8, HZ8 + 4); c.noon = 1;
  cine([
    { hour: 12, fn: () => { G.teleport(HX8, HZ8 + 1.4, 0); bros8Wait(); BRO11.forEach((id, i) => { const n = G.npc(id); if (n) n.emote = { k: 'prostrate', t: -i * 0.1, dur: 8, amb: true }; }); }, keepFrame: true, cam: [HX8 + 2.9, hh + 3.1, HZ8 + 14.8], cam2: [HX8 + 2.3, hh + 2.7, HZ8 + 13.6], look: [HX8 + .1, hh + .9, HZ8 + 4.4], fov: .9, dur: 8, music: 'j_finale', t: '요셉이 집으로 오매 그들이 그 집으로 들어가서 그 예물을 그에게 드리고 땅에 엎드리어 절하니', ref: '창세기 43:26' },
    /* v29 with Benjamin there are eleven now: a wordless moment on the hill of the second dream (37:9) */
    { fn: () => recall('hill'), cam: [DF.x + HTOP[0], DF.y + 12.6, DF.z + HTOP[1] + 5], cam2: [DF.x + HTOP[0], DF.y + 12.7, DF.z + HTOP[1] + 3.6], look: [DF.x + HTOP[0], DF.y + 21, DF.z + HTOP[1] - 30], look2: [DF.x + HTOP[0], DF.y + 18, DF.z + HTOP[1] - 30], fov: 1.1, dur: 6, fadeIn: 0.8, fadeOut: 0.6, each: t => { DR.celBow = clamp((t - 1.4) / 3, 0, 1); } },
    { fn: () => { recallEnd(); BRO11.forEach(id => { const n = G.npc(id); if (n) n.emote = null; }); }, cam: [HX8 + 1.6, hh + 1.6, HZ8 + 3.4], look: [HX8, hh + 1.5, HZ8 + 1.4], dur: 7, fov: 0.55, n: '요셉', t: '너희 아버지 너희가 말하던 그 노인이 안녕하시냐? 지금까지 생존하셨느냐?', ref: '창세기 43:27' },
    { cam: [HX8 - 3, hh + 1.6, HZ8 + 6], look: [HX8 - 1, hh + 1.2, HZ8 + 9.6], dur: 7, n: '형들', t: '주의 종 우리 아비가 평안하고 지금까지 생존하였나이다.', ref: '창세기 43:28' },
    { fn: () => BRO11.forEach((id, i) => { const n = G.npc(id); if (n) n.emote = { k: 'bow', t: -i * 0.08, dur: 3 }; }), cam: [HX8 + 4, hh + 2, HZ8 + 6], look: [HX8, hh + 0.9, HZ8 + 9.6], dur: 5, t: '하고 머리 숙여 절하더라.', ref: '창세기 43:28' },
    /* 눈을 들어 동생을 보는 한 호흡: 베냐민의 얼굴 (예전에는 말을 듣는 아우가 한 번도 안 보였다) */
    { fn: () => { const b = G.npc('benjamin2'); if (b) { b.emote = null; b.face = b.homeFace = Math.atan2(G.P.x - b.x, G.P.z - b.z); } }, at: () => { const b = G.npc('benjamin2'); if (!b) return null; const y = hAt(b.x, b.z), s = Math.sin(b.face), c2 = Math.cos(b.face); return { look: [b.x, y + 1.42, b.z], cam: [b.x + s * 1.75 + c2 * .5, y + 1.56, b.z + c2 * 1.75 - s * .5] }; }, keepFrame: true, fov: .62, dur: 2.8 },
    { at: () => { const b = G.npc('benjamin2'); return b ? { look: [b.x, hAt(b.x, b.z) + 1.5, b.z], cam: [b.x - Math.sin(b.face) * -2.2 + 0.6, hAt(b.x, b.z) + 1.6, b.z + Math.cos(b.face) * 2.2] } : null; }, cam: [HX8 + 2, hh + 1.6, HZ8 + 7.4], look: [HX8 + 2, hh + 1.5, HZ8 + 9.6], dur: 9,
      n: '요셉', t: '너희가 내게 말하던 너희 작은 동생이 이냐? …소자여, 하나님이 네게 은혜 베푸시기를 원하노라.', ref: '창세기 43:29', e: 'tender' },
    { fn: () => cpose('weep', 5), keepFrame: true, cam: [HX8 + 1.25, hh + 1.5, HZ8 + 4.1], cam2: [HX8 + 1.05, hh + 1.46, HZ8 + 3.6], look: [HX8, hh + 1.3, HZ8 + 1.4], dur: 6, fov: 0.62, t: '요셉이 아우를 인하여 마음이 타는 듯하므로 급히 울 곳을 찾아', ref: '창세기 43:30' },
  ], () => { recallEnd(); cpose(null); GG.UI.quest(); });
}
const FLIP8 = GG.m4trs(GG.m4(), 0, -0.06, 0.12, 0, Math.PI, 0, 1, 1, 1);
function weep8(S, G) { const [rx, rz] = ROOM8, h = hAt(rx, rz); G.teleport(rx - 0.4, rz + 0.2, 0.25);
  cine([
    { fn: () => cpose('weep', 6), cam: [rx - 3.1, h + 1.5, rz + 0.95], cam2: [rx - 2.75, h + 1.42, rz + 0.9], look: [rx - 0.35, h + 1.12, rz + 0.25], fov: 0.66,
      dur: 6, music: 'j_mourn', t: '안방으로 들어가서 울고', ref: '창세기 43:30' },
    { fn: () => { cpose(null); G.teleport(HX8, HZ8 + 2.6, 0); G.sfx('splash', { vol: 0.45 }); },
      cam: [HX8 + 1.5, hAt(HX8, HZ8 + 4) + 1.7, HZ8 + 4.2], look: [HX8, hAt(HX8, HZ8 + 4) + 1.6, HZ8 + 2.6],
      dur: 6, t: '얼굴을 씻고 나와서 그 정을 억제하고 「음식을 차리라」 하매', ref: '창세기 43:31' }
  ], () => { const c = C8(S); c.wept = c.washed = c.serve = 1; GG.UI.quest(); }); }
function seat8(S, G) {
  const c = C8(S);
  say([{ n: '', t: '형제들을 어떻게 앉힐까요?', choices: [
    { t: '맏이부터 막내까지 나이순으로', ok: true },
    { t: '요셉과 가까운 순서로', ok: false, fb: '형들은 요셉이 자기들의 나이 순서를 알고 있다는 데 놀랐어요.' }
  ] }], () => {
    /* each goes to his own place on his own feet (the whole row used to jump from standing to sitting), then they look at one another */
    const hx = HX8, hz = HZ8, hh = hAt(hx, hz + 4), N = id => G.npc(id), at = (id, who, t) => { const n = N(id); if (n && GG.Gaze && GG.Gaze.at) GG.Gaze.at(n, who, t); };
    cine([
      { fn: () => { G.teleport(hx, hz + 3.4, 0); cpose('stoolWarm', 0, true); bros8Wait(); BRO11.forEach((id, i) => { const [x, z] = SEAT8(i), n = N(id); if (!n) return; if (n.col) n.col.on = false; walkTo(id, x, z, 1.15 + 0.16 * Math.abs(x - n.x), m => { m.face = m.homeFace = Math.PI; m.sit = true; }); }); },
        cut: true, keepFrame: true, cam: [hx - 8.4, hh + 2.5, hz + 3.0], cam2: [hx - 7.6, hh + 2.2, hz + 3.2], look: [hx - 0.6, hh + 0.9, hz + 7.9], fov: 0.84, dur: 5.6 },
      { fn: () => { seatAll8(); BRO11.forEach((id, i) => at(id, N(BRO11[i % 2 ? i - 1 : Math.min(10, i + 1)]), 7)); }, cut: true, keepFrame: true, cam: [hx + 7.4, hh + 1.75, hz + 4.5], cam2: [hx + 6.6, hh + 1.6, hz + 4.3], look: [hx + 2.4, hh + 0.95, hz + 6.9], fov: 0.74, dur: 7, t: '그들이 요셉의 앞에 앉되 그 장유의 차서대로 앉히운바 되니 그들이 서로 이상히 여겼더라.', ref: '창세기 43:33' },
    ], () => { cpose(null); BRO11.forEach(id => { const n = N(id); if (n && n.col) n.col.on = true; }); seatAll8(); c.seated = c.portion = 1; G.checkStep(); }, { cut: true });
  });
}

function cinMarvel(S, G, next) { /* v18.79 (redeclared): 43:33 was just read at the seating, so the scene shows the three tables (43:32) and the portions (43:34) */ const [hx, hz] = G7HOUSE, hh = hAt(hx, hz + 4), bx = hx + 6, N = id => G.npc(id);
  const em = (id, k, dur, d) => { const n = N(id); if (n) n.emote = { k, t: -(d || 0), dur, amb: true }; };
  cine([
    { fn: () => { RT.give8 = 0; BRO11.forEach((id, i) => showAt(id, hx - 6 + i * 1.2, hz + 7, Math.PI, { sit: true, act: i % 3 === 1 ? 'drink' : 'eat' })); G.teleport(hx, hz + 3.4, 0); cpose('stoolEat', 0, true); showAt('steward2', hx + 8, hz + 4.6, -Math.PI / 2, { sit: true, act: 'eat' }); },
      cam: [hx - 8.6, hh + 3.5, hz + 1.6], cam2: [hx - 7.4, hh + 3.1, hz + 1.2], look: [hx + 0.6, hh + 0.7, hz + 5.6], dur: 9, music: 'j_finale',
      t: '그들이 요셉에게 따로 하고 그 형제들에게 따로 하고 배식하는 애굽 사람에게도 따로 하니 애굽 사람은 히브리 사람과 같이 먹으면 부정을 입음이었더라.', ref: '창세기 43:32' },
    /* 43:34 from his own table: he lifts his dish towards them */
    { fn: () => { RT.give8 = 1; cpose('stoolTake', 2.4, true); }, cam: [hx + 1.6, hh + 1.5, hz + 5.75], cam2: [hx + 1.45, hh + 1.46, hz + 5.55], look: [hx - 0.1, hh + 0.84, hz + 3.6], fov: 0.68, dur: 4.6, t: '요셉이 자기 식물로 그들에게 주되', ref: '창세기 43:34' },
    { fn: () => { RT.give8 = 0; cpose('stoolEat', 0, true); const b = N('benjamin2'); if (b) b.act = null; em('zebulun', 'nod', 1.6, 1.2); }, cam: [bx + 0.5, hh + 1.66, hz + 4.3], cam2: [bx + 0.35, hh + 1.54, hz + 4.55], look: [bx + 0.42, hh + 0.84, hz + 6.9], fov: 0.66, dur: 5.5, t: '베냐민에게는 다른 사람보다 오배나 주매', ref: '창세기 43:34' },
    { fn: () => { BRO11.forEach((id, i) => { const n = N(id); if (!n) return; n.act = i % 2 ? 'drink' : 'eat'; if (i % 4 === 2) em(id, 'laugh', 3, 0.5 + i * 0.25); }); em('benjamin2', 'laugh', 2.6, 1.6); }, cam: [hx + 8.4, hh + 1.9, hz + 4.9], cam2: [hx + 7.6, hh + 1.8, hz + 4.3], look: [hx + 2.6, hh + 0.9, hz + 6.7], fov: 0.72, dur: 6, t: '그들이 마시며 요셉과 함께 즐거워하였더라.', ref: '창세기 43:34', e: 'happy' },
  ], () => { RT.give8 = 0; cpose(null); BRO11.forEach(id => { const n = G.npc(id); if (n) { n.sit = false; n.act = null; n.emote = null; } }); { const st = G.npc('steward2'); if (st) { st.sit = false; st.act = null; } } next && next(); });
}

// ------------------------------------------------------------------ 7장 · 셋째 마디 · 은잔 (44:1–17)
S8.g4_cup = { ch: 8, obj: S => !C8(S).cupCmd ? '청지기에게 이르기 (창세기 44:1–2)' : '밤이 지나고 · 새벽', target: 'npc:steward2',
  enter(S, G, re) { stage8(S, true); },
  talk: { steward2(S, G) { const c = C8(S); if (c.cupCmd) return false; say([J('양식을 각인의 자루에 실을 수 있을 만큼 채우고 각인의 돈을 그 자루에 넣고, 또 내 잔 곧 은잔을 그 소년의 자루 아구에 넣고 그 양식 값 돈도 함께 넣으라.', '창세기 44:1–2')], () => { c.cupCmd = 1; GG.UI.quest(); cine8Night(S, G); }); } },
  check: S => !!C8(S).dawn, done(S, G, next) { cinCup8(S, G, () => cinPlea(S, G, next)); }, next: 'g5_reveal' };
function cine8Night(S, G) { const sx = HX8, sz = HZ8 - 3.6, h = hAt(sx, sz);
  /* 한 자루씩 지나며 채운 것을 살피고, 맨 끝(막내의) 자루 아구에 은잔을 넣어요 (예전에는 자루 앞에서 줍는 시늉만 하며 미끄러졌다) */
  const bx = sx - 1, kx = bx + .476, kz = sz - .207, step8 = (x, next) => walkTo('steward2', x, sz + .62, 1.15, n => { if (!next) return; n.face = n.homeFace = Math.PI; emote('steward2', 'pick', 1.1); next(); });
  cine([
    { hour: 20.4, fn: () => { place('steward2', sx - 7, sz + .62, Math.PI / 2, { vis: true }); G.teleport(HX8 + 8, HZ8 + 6, -2.4); let t1 = 0; RT.sack8n = () => { if (GG.Cine.t > 3.1 && !t1) { t1 = 1; step8(bx - .5); } }; step8(sx - 5, () => { }); alone8(true, AWAY8); },
      each: () => RT.sack8n && RT.sack8n(), cut: true, cam: [sx + 1.1, h + 1.95, sz + 2.5], cam2: [sx + .7, h + 1.7, sz + 2.3], look: [sx - 4.2, h + .7, sz + .2], look2: [sx - 3.2, h + .7, sz + .2], fov: .82, fadeIn: .7, dur: 6, music: 'j_mourn' },
    { put: true, cut: true, fn: () => { RT.sack8n = null; place('steward2', kx, kz, -1.304, { act: 'seekSilver', vis: true }); G.sfx && setTimeout(() => G.sfx('gather', { vol: .4 }), 2600); },
      keepFrame: true, cam: [bx - .2, h + 1.24, sz + 2.5], cam2: [bx - .1, h + 1.08, sz + 2.15], look: [bx + .2, h + .66, sz + .05], fov: .74, dur: 7, t: '그가 요셉의 명령대로 하고', ref: '창세기 44:2' }],
    () => { RT.sack8n = null; alone8(false, AWAY8); const n = G.npc('steward2'); if (n) n.act = null; C8(S).dawn = 1; G.checkStep(); }, { cut: true }); }
// 창 44:11–12. The steward reaches into the open mouth of the sack.
// The cup changes anchors only when the left wrist is inside the folds.
function silverBeat(){
  const o=GG.Cine.shots[GG.Cine.i],t=o?.found ? 8 : o?.put ? Math.max(0,4.9-Math.max(0,GG.Cine.t-.9)*.95) : GG.Cine.t; /* put: the same movement backwards, the cup goes in */
  return {touch:sst(.55,1.84,t),raise:sst(2.314,4.135,t),look:sst(3.2,4.395,t),
    present:sst(4.895,5.984,t),take:sst(1.912,2.239,t)};
}
addPose('seekSilver',false,(r,p,t)=>{
  MP.kneelRest(r,p,t);
  const q=silverBeat(),u=q.touch-q.raise;
  bset(r,B.chest,.088+.451*u,-.122+.073*q.look,.048*u);
  bset(r,B.head,.245+.161*u-.178*q.look,.146*q.present,-.071*u);
  handIK(r,'R',-.153,.383,.462,.88*q.touch-.765*q.raise);
  handIK(r,'L',.068-.096*q.present,.321+.366*q.raise+.08*q.present,
    .511-.090*q.raise+.114*q.present,q.touch);
  turnPalm(r,'L',1,q.touch);
},true);
addPose('seeSilver',false,(r,p,t)=>{
  MP.kneelRest(r,p,t);
  const q=silverBeat(),refuse=beatWindow(GG.Cine.t,3.65,4.31,5.925,7.6);
  bset(r,B.chest,.179+.057*q.touch-.28*q.look,-.183*q.look,.027);
  bset(r,B.head,.318-.24*q.raise+.135*q.present,.318*q.present,-.103*refuse);
  handIK(r,'R',-.083,.592,.23,.95*refuse);
  handIK(r,'L',.14,.262,.282,.91);
},true);
function silverFind8(list,G){
  const n=G.npc('steward2');
  if(!n||n.act!=='seekSilver')return;
  const q=silverBeat(),w=handW(n,'L'),x=n.x-.476,z=n.z+.207,y=hAt(x,z);
  const weave=mk('mouth8',(g,M,r)=>{
    g.lathe([[.07,0],[.184,.016],[.214,.076],[.204,.215],[.164,.303],[.174,.395],
       [.18,.42],[.164,.431],[.152,.42],[.147,.339],[.116,.214],[.002,.202]],
       30,{c:0xc7a075,j:.032});
    for(const a of [.071,.09,.27,.294,.382,.409]){
      const u=a>.34 ? .177 : a>.22 ? .179 : .216;
      g.cyl(u,u,.009,30,{at:[0,a,0],cap:false,c:a===.409?0xf4dbad:0x8e5936});
    }
    for(let i=0;i<36;i++){
      const a=i*.6669*Math.PI,d=.119*Math.sqrt(i/36);
      g.sph(.023,7,5,{at:[d*Math.cos(a),.265+r()*.036,d*Math.sin(a)],s:[1,.62,1.56],ry:a,c:0xdbb865});
    }
    for(let i=0;i<16;i++){
      const a=.392699*i;
      g.sph(.023,6,5,{at:[.162*Math.cos(a),.384,.162*Math.sin(a)],s:[.68,1.6,.63],c:0xd6ae80});
    }
  });
  const cup=mk('finding8',g=>{
    g.lathe([[.003,-.079],[.065,-.077],[.066,-.065],[.039,-.058],[.042,-.037],
      [.08,-.027],[.112,.008],[.124,.058],[.123,.089],[.112,.089],[.109,.059],
      [.095,.019],[.059,-.012],[.007,-.019]],36,{c:0xb0bdcf,j:.012});
    for(const a of [.056,.069,.087])g.cyl(.125,.125,.005,36,{at:[0,a,0],cap:false,c:a===.069?0x94a8bf:0xf5f3df});
    for(let i=0;i<18;i++){
      const a=i*Math.PI/9;
      g.sph(.011,6,6,{at:[.111*Math.sin(a),.023,.111*Math.cos(a)],s:[.73,2.33,.71],ry:a,rx:.34,c:0xede7d3});
    }
  });
  list.push({mesh:weave,m:mat('mouth8',x,y,z,.47)});
  const grab=w?q.take:0,tip=.056-.138*q.present;
  const cx=lerp(x,(w?.[0]??x)-.084,grab),cy=lerp(y+.277,(w?.[1]??y)+.094,grab),
    cz=lerp(z,(w?.[2]??z)+.021,grab);
  list.push({mesh:cup,m:mat('finding8',cx,cy,cz,.205,-.184+q.raise*.462,tip),
    emis:[.033+.045*q.raise,.041+.055*q.raise,.055+.064*q.raise]});
}


const AWAY8 = ['asenath', 'manasseh', 'ephraim', 'bcInet'];
const ASS8 = [[-5.6, 3.9], [-1.6, 4.3], [2.4, 4.1], [5.6, 3.7]];
function cinCup8(S, G, next) { const cx = 34, cz = -30, ch = hAt(cx, cz), hh = hAt(HX8, HZ8 + 4), gp = (x, dy, z) => [x, hAt(x, z) + dy, z], asses = k => ASS8.forEach(([dx, dz], i) => G.npc('don8_g' + i) && G.npcTo('don8_g' + i, cx + dx, cz + (k ? -3.4 - dz : dz), .9 + i * .3, false)); /* k: on the far side of the row, out of the lens */ /* (the road is on a slope: every lens stands on its own ground) */
  cine([
    /* 개동시에 나귀를 몰고 길을 떠나요 (예전에는 길 위에 가만히 서 있었다) */
    { hour: 6, fn: () => { const go = (id, x, z) => walkTo(id, x + 5.2, z + 4.6, .95); BRO11.forEach((id, i) => { const x = cx + (i % 6) * 1.6 - 6.5, z = cz + Math.floor(i / 6) * 1.8 - 2; showAt(id, x, z, 0.85); setTimeout(() => GG.Cine.on && GG.Cine.i === 0 && go(id, x, z), i * 60); });
        ASS8.forEach(([dx, dz], i) => { const n = spawn8('don8_g' + i, { name: '나귀', animal: 'donkey', x: cx + dx - 2.5, z: cz + dz - 2, face: .85 }); if (n) { n.wander = null; go('don8_g' + i, cx + dx - 2.5, cz + dz - 2); } }); hide(['steward2']); }, cam: gp(cx + 8, 3, cz - 8), look: gp(cx, 1.2, cz), dur: 6, music: 'j_mourn', t: '개동시에 사람들과 그 나귀를 보내니라.', ref: '창세기 44:3' },
    { fn: () => { G.teleport(HX8,HZ8-1,.614);showAt('steward2',HX8+1.2,HZ8+.6,-2.5); },
      keepFrame:true, cam:[HX8-2.123,hh+1.867,HZ8+3.863],cam2:[HX8-1.944,hh+1.745,HZ8+3.559],
      look:[HX8+.629,hh+1.18,HZ8-.161],fov:.966,dur:6, fadeIn: 0.6, t: '그들이 성에서 나가 멀리 가기 전에 요셉이 청지기에게 이르되', ref: '창세기 44:4' },
    { address:'steward2',listeners:['steward2'],cam:[HX8-.606,hh+1.64,HZ8+.874],look:[HX8+.063,hh+1.397,HZ8-1],dur:10, fov: 0.55, n: '요셉', t: '일어나 그 사람들의 뒤를 따라 미칠 때에 그들에게 이르기를, 너희가 어찌하여 악으로 선을 갚느냐? 이것은 내 주인이 가지고 마시며 늘 점치는 데 쓰는 것이 아니냐? 너희가 이같이 하니 악하도다 하라.', ref: '창세기 44:4–5' },
    { fn:()=>{
      BRO11.forEach((id, i) => showAt(id, cx + (i % 6) * 1.6 - 4, cz + Math.floor(i / 6) * 1.8, 0.6)); asses(0);
      showAt('steward2',cx-3,cz-4,.436);
      // The interruption travels down the line, starting at the near end.
      BRO11.forEach((id,i)=>{const n=G.npc(id);if(n)n.homeFace=Math.atan2(cx-3-n.x,cz-4-n.z);});
    }, cam: gp(cx - 7, 2.4, cz - 8), look: gp(cx - 1, 1.2, cz), dur: 6, fadeIn: 0.6, t: '청지기가 그들에게 따라 미쳐 그대로 말하니', ref: '창세기 44:6' },
    { actorId:'levi',address:'steward2',listeners:['simeon','judah','steward2'],
      cam:gp(cx-2.31,1.68,cz-3.1),look:gp(cx-.911,1.249,cz),fov:.738,dur:10, n: '형들', t: '우리 주여, 어찌 이렇게 말씀하시나이까? 이런 일은 종들이 결단코 아니하나이다. … 종들 중 뉘게서 발견되든지 그는 죽을 것이요, 우리는 우리 주의 종이 되리이다.', ref: '창세기 44:7–9', e: 'fear' },
    { address:'levi',listeners:['levi','judah'],actorId:'steward2',
      cam:gp(cx-1.12,1.721,cz-1.64),look:gp(cx-2.952,1.262,cz-4),fov:.709,dur:7, n: '요셉의 청지기', t: '그러면 너희 말과 같이 하리라. 그것이 뉘게서든지 발견되면 그는 우리 종이 될 것이요, 너희에게는 책망이 없으리라.', ref: '창세기 44:10' },
    { fn:()=>{
        const b=G.npc('benjamin2'); if(!b)return;
        asses(1); b.act='seeSilver';b.face=b.homeFace=1.045;
        showAt('steward2',b.x+1.184,b.z-.031,-1.304,{act:'seekSilver'});
        BRO11.forEach((id,i)=>{const n=G.npc(id);
          if(n&&n!==b){n.homeFace=Math.atan2(b.x+.52-n.x,b.z-n.z);GG.Gaze?.at(n,b,8);}
        });
      },at:()=>{
        const b=G.npc('benjamin2');if(!b)return null;
        const tall=innerHeight>innerWidth,x=b.x+.582,z=b.z,h=hAt(x,z);
        return {cam:[x-.161,h+1.36,z+(tall ? 3.572:2.096)],
          cam2:[x-.189,h+1.053,z+(tall ? 3.367:1.691)],
          // Start at standing eye level. Descend with Benjamin and
          // the steward until the grain and the cup share the frame.
          look:t=>[x,h+.525+(tall?.262:.516)*(1-smooth(.138,1.393,t)),z+.08],
          look2:[x,h+.692,z+.1]};
      },keepFrame:true,fov:.826,dur:8,t: '그들이 각각 급히 자루를 땅에 내려놓고 각기 푸니, 그가 나이 많은 자에게서부터 시작하여 나이 적은 자에게까지 수탐하매 잔이 베냐민의 자루에서 발견된지라.', ref: '창세기 44:11–12' },
    { fn:()=>BRO11.forEach((id,i)=>{
        if(!i)asses(0);const n=G.npc(id);if(!n||id==='benjamin2')return;
        n.act=null;n.emote={k:'weep',t:-.164*i,dur:8.2,amb:true};
      }),found:true,keepFrame:true,cam:gp(cx+3.379,1.589,cz-1.94),cam2:gp(cx+2.564,1.612,cz-1.436),
      look:gp(cx+.785,1.219,cz+.022),look2:gp(cx+.805,1.318,cz+.068),fov:.754,dur:6, t: '그들이 옷을 찢고 각기 짐을 나귀에 싣고 성으로 돌아오니라.', ref: '창세기 44:13' },
    { fn: () => { G.teleport(HX8, HZ8 + 1.2, .126);
        const servant=G.npc('steward2');if(servant)servant.act=null;
        hide(['steward2']); alone8(true, AWAY8); BRO11.forEach((id, i) => { const n = showAt(id, HX8 - 5 + (i % 6) * 2, HZ8 + 5 + Math.floor(i / 6) * 1.6, Math.PI); if (n) n.emote = { k: 'prostrate', t: -i * 0.08, dur: 14, amb: true }; }); },
      keepFrame:true,cam:[HX8+.013,hh+3.165,HZ8+11.853],
      cam2:[HX8+.126,hh+2.292,HZ8+10.931],look:[HX8,hh+.945,HZ8+4.721],
      look2:[HX8,hh+.626,HZ8+4.361],fov:1.032,dur:7, fadeIn: 0.8, t: '유다와 그 형제들이 요셉의 집에 이르니 요셉이 오히려 그곳에 있는지라. 그 앞 땅에 엎드리니', ref: '창세기 44:14' },
    { fn:()=>BRO11.forEach(id=>{const n=G.npc(id);if(n)n.act='kneelRest';}),
      address:'judah',cam:[HX8+1.2,hh+1.671,HZ8+2.655],look:[HX8+.027,hh+1.416,HZ8+1.2],dur:7, fov: 0.55, n: '요셉', t: '너희가 어찌하여 이런 일을 행하였느냐? 나 같은 사람이 점 잘 칠 줄을 너희가 알지 못하느냐?', ref: '창세기 44:15', e: 'cold' },
    { fn:()=>{const n=G.npc('judah');if(n)n.emote=null;},actorId:'judah',address:'hero',
      keepFrame:true,cam:[HX8+1.776,hh+1.219,HZ8+3.47],look:[HX8+.95,hh+.816,HZ8+5],fov:.701,dur:10, n: '유다', t: '우리가 내 주께 무슨 말을 하오리이까 무슨 설명을 하오리이까 어떻게 우리의 정직을 나타내리이까? 하나님이 종들의 죄악을 적발하셨으니 우리와 이 잔이 발견된 자가 다 내 주의 종이 되겠나이다.', ref: '창세기 44:16', e: 'cry' },
    { address:'judah',cam:[HX8+.899,hh+1.511,HZ8+2.62],
      look:[HX8+.033,hh+1.445,HZ8+1.2],dur:9, fov: 0.55, n: '요셉', t: '내가 결코 그리하지 아니하리라. 잔이 그 손에서 발견된 자만 나의 종이 되고, 너희는 평안히 너희 아버지께로 도로 올라갈 것이니라.', ref: '창세기 44:17', e: 'cold' },
  ], () => {
    BRO11.forEach(id=>{const n=G.npc(id);if(n){n.emote=null;n.act=null;}}); alone8(false, AWAY8); kill8(/^don8_g/);
    next?.();
  });
}

// ------------------------------------------------------------------ 7장 · 넷째 마디 · 「나는 요셉이라」 (45:1–15) · redeclared: 45:9–13 added
const OUT8 = [HX8 - 3.4, HZ8 + 3.4, -2.05]; /* 집 앞마당에서 궁을 바라보고 선 자리 */
/* 45:1 「그와 함께한 자가 없었더라」: 마당의 일꾼과 아이들도 물러가 있다가, 장면이 궁으로 넘어갈 때 돌아와요 */
function alone8(on, ids) { for (const id of ids || ['bcInet', 'bcMeri', 'bcHapu', 'stKeeper', 'manasseh', 'ephraim']) { const n = Gm().npc(id); if (!n) continue; if (on) { if (n._al8 === undefined) { n._al8 = n.forceVis === undefined ? null : n.forceVis; n.forceVis = false; } } else if (n._al8 !== undefined) { n.forceVis = n._al8 === null ? undefined : n._al8; n._al8 = undefined; } } }
function cinIAmJoseph(S, G, next) { const [hx, hz] = G7HOUSE, hh = hAt(hx, hz + 4);
  const jHead = () => { const P = GG.Game.P, w = P.rig && P.rig.world && GG.HBI && P.rig.world[GG.HBI.head]; return w && isFinite(w[13]) && Math.hypot(w[12] - P.x, w[14] - P.z) < 1.5 ? [w[12], w[13] + 0.08, w[14]] : [P.x, P.y + 1.5, P.z]; };
  let jA, jT = 0; const onJ = (dx, dy, dz, low) => () => { const eye = () => { const h = jHead(), P = GG.Game.P, w = P.rig && P.rig.world && GG.HBI && P.rig.world[GG.HBI.head], a = w && isFinite(w[8]) ? Math.atan2(w[8], w[10]) : P.face; /* v32 the lens looks into his face, wherever he turns it */ const tn = performance.now(), dj = Math.min(0.5, (tn - jT) / 1000); jA = jA === undefined || tn - jT > 900 ? a : jA + Math.atan2(Math.sin(a - jA), Math.cos(a - jA)) * (1 - Math.exp(-dj * 2.6)); jT = tn; const D = Math.hypot(dx, dz) * 1.05, b = jA + (dx < 0 ? -0.3 : 0.3) /* the side asked for: all five takes of his long speech used to be one and the same frame */; return { look: [h[0], h[1] - (low || 0.06), h[2]], cam: [h[0] + Math.sin(b) * D, h[1] + dy, h[2] + Math.cos(b) * D] }; }; return { cam: () => eye().cam, look: () => eye().look }; };
  const meet=brotherSteps(G,hx,hz);
  cine([
    { fn: () => { G.teleport(hx, hz, 0); cpose('weep', 10); hide(['asenath', 'steward2']); alone8(true); BRO11.forEach((id, i) => showAt(id, hx - 4 + (i % 6) * 1.6, hz + 4 + Math.floor(i / 6) * 1.5, Math.PI)); }, cam: [hx + 2, hh + 1.6, hz - 1.8], look: [hx, hh + 1.5, hz + 0.6], dur: 8, music: 'j_finale',
      t: '요셉이 시종하는 자들 앞에서 그 정을 억제하지 못하여 소리질러 「모든 사람을 자기에게서 물러가라」 하고, 그 형제에게 자기를 알리니 때에 그와 함께한 자가 없었더라. 요셉이 방성대곡하니 애굽 사람에게 들리며 바로의 궁중에 들리더라.', ref: '창세기 45:1–2' },
    { at: onJ(1.22, 0.05, 1.46), cam: [hx + 1, hh + 1.7, hz + 1.2], look: [hx, hh + 1.6, hz], dur: 7, fov: 0.48, n: '요셉', t: '나는 요셉이라. 내 아버지께서 아직 살아 계시니이까?', ref: '창세기 45:3', e: 'cry' },
    { fn: () => BRO11.forEach(id => { const n = G.npc(id); if (n) n.act = 'kneelRest'; }), keepFrame: true, fov: 0.95, cam: [hx + 1.0, hh + 2.35, hz - 2.6], cam2: [hx + 0.8, hh + 2.2, hz - 2.0], look: [hx - 0.5, hh + 0.75, hz + 4.6], /* v35 over his shoulder: his brothers sink down before him */ dur: 6, t: '형들이 그 앞에서 놀라서 능히 대답하지 못하는지라.', ref: '창세기 45:3' },
    /* v62 one line, three pictures: he says who he is · what he says to them is seen on them (Judah, who had spoken for the boy) · and back to him (it was seventeen seconds of him alone before a plain wall) */
    { at: onJ(1.40, 0.05, 1.60, 0.26), cam: [hx + 1.4, hh + 1.6, hz + 1.6], look: [hx, hh + 1.6, hz], dur: 5.5, n: '요셉', t: '나는 당신들의 아우 요셉이니 당신들이 애굽에 판 자라.', ref: '창세기 45:4', e: 'cry' },
    { fn: () => { for (const id of ['judah', 'zebulun', 'issachar', 'levi']) { const n = G.npc(id); if (n) GG.Gaze?.at(n, 'hero', 9); } }, keepFrame: true, voiceOver: true, cam: [hx + 0.05, hh + 1.12, hz + 1.75], cam2: [hx + 0.15, hh + 1.06, hz + 2.05], look: [hx + 0.72, hh + 0.84, hz + 4], fov: 0.66, dur: 6.5, n: '요셉', t: '당신들이 나를 이곳에 팔았으므로 근심하지 마소서. 한탄하지 마소서.', ref: '창세기 45:5', e: 'tender' },
    { at: onJ(-1.25, 0.05, 1.45, 0.2), cam: [hx - 1.25, hh + 1.6, hz + 1.45], look: [hx, hh + 1.6, hz], dur: 6, n: '요셉', t: '하나님이 생명을 구원하시려고 나를 당신들 앞서 보내셨나이다.', ref: '창세기 45:5', e: 'tender' },
    { keepFrame: true, voiceOver: true /* (the framing is meant: no re-framing onto his face) */, cam: [hx - 0.7, hh + 1.3, hz + 7.5], cam2: [hx - 0.5, hh + 1.32, hz + 6.7], look: [hx, hh + 1.4, hz], fov: 0.62, /* from behind the kneeling brothers: the one they sold stands before them */ dur: 9, n: '요셉', t: '그런즉 나를 이리로 보낸 자는 당신들이 아니요 하나님이시라. 하나님이 나로 바로의 아비를 삼으시며 그 온 집의 주를 삼으시며 애굽 온 땅의 치리자를 삼으셨나이다.', ref: '창세기 45:8', e: 'tender' },
    { at: onJ(-1.0, 0.1, 1.7), cam: [hx - 1, hh + 1.6, hz + 1.7], look: [hx, hh + 1.6, hz], fov: 0.5, dur: 11, n: '요셉', t: '당신들은 속히 아버지께로 올라가서 고하기를, 아버지의 아들 요셉의 말에 하나님이 나를 애굽 전국의 주로 세우셨으니 내게로 지체 말고 내려오사 아버지의 아들들과 아버지의 손자들과 아버지의 양과 소와 모든 소유가 고센 땅에 있어서 나와 가깝게 하소서.', ref: '창세기 45:9–10', e: 'tender' },
    { keepFrame: true, voiceOver: true /* (the framing is meant: no re-framing onto his face) */, cam: [hx - 1.15, hh + 1.95, hz - 1.9], cam2: [hx - 1.0, hh + 1.85, hz - 1.5], look: [hx + 0.5, hh + 0.8, hz + 4.6], fov: 0.8, /* over his shoulder: the brothers listen */ dur: 9, n: '요셉', t: '흉년이 아직 다섯 해가 있으니 내가 거기서 아버지를 봉양하리이다. 아버지와 아버지의 가속과 아버지의 모든 소속이 결핍할까 하나이다 하더라 하소서.', ref: '창세기 45:11', e: 'tender' },
    /* (「내 아우 베냐민의 눈」: his eyes, between the two before him) */
    { fn: () => { const b = G.npc('benjamin2'); if (b) GG.Gaze?.at(b, 'hero', 9); }, keepFrame: true, voiceOver: true, cam: [hx + 1.62, hh + 1.3, hz + 3.3], cam2: [hx + 1.7, hh + 1.24, hz + 3.6], look: [hx + 2.36, hh + 0.86, hz + 5.5], fov: 0.6, dur: 6.5, n: '요셉', t: '당신들의 눈과 내 아우 베냐민의 눈이 보는 바 당신들에게 이 말을 하는 것은 내 입이라.', ref: '창세기 45:12', e: 'tender' },
    { at: onJ(1.3, 0.1, 1.3, 0.2), cam: [hx + 1.3, hh + 1.6, hz + 1.3], look: [hx, hh + 1.6, hz], dur: 7.5, n: '요셉', t: '당신들은 나의 애굽에서의 영화와 당신들의 본 모든 것을 다 내 아버지께 고하고 속히 모시고 내려오소서.', ref: '창세기 45:13', e: 'happy' },
    { fn:meet.rise, each:meet.meet, keepFrame:true, min:5.215, dur:5.343,
      cam:[hx-2.475,hh+2.088,hz-2.27],cam2:[hx-2.134,hh+1.42,hz-.555],fov:.805,
      look:()=>[hx+.067,hh+1.24,hz+Math.max(.367,Math.min(3,3.49-GG.Cine.t*.636))] },
    { keepFrame:true, fov:.641, e:'cry',cam:[hx-2.36,hh+1.538,hz+1.55],
      cam2:[hx-1.93,hh+1.661,hz+2.02],look:[hx,hh+1.358,hz+.36],dur:8, fadeOut: 1.6,
      t: '자기 아우 베냐민의 목을 안고 우니 베냐민도 요셉의 목을 안고 우니라. 요셉이 또 형들과 입맞추며 안고 우니 형들이 그제야 요셉과 말하니라.', ref: '창세기 45:14–15' },
    /* 소문은 궁으로 가고, 요셉도 궁으로 길을 나서요. 형들은 집 안에 남아요 (예전에는 껴안고 있던 형들이 눈앞에서 사라졌다) */
    { fn: () => { meet.done(); cpose(null); BRO11.forEach(id => { const n = G.npc(id); if (n) { n.act = null; n.emote = null; } }); hide(BRO11); alone8(false); place('pharaoh', -30, -177.2, 0, { sit: true, vis: true }); }, hour: 16.4, fadeIn: 1.2, keepFrame: true, music: 'j_court',
      cam: [COURT8[0] - 5.4, hAt(COURT8[0], COURT8[1]) + 2.5, COURT8[1] + 5.2], cam2: [COURT8[0] - 4.2, hAt(COURT8[0], COURT8[1]) + 2.3, COURT8[1] + 2.6], look: [COURT8[0] + 0.6, hAt(COURT8[0], COURT8[1]) + 1.7, COURT8[1] - 8], fov: 0.86, dur: 7.5,
      t: '요셉의 형들이 왔다는 소문이 바로의 궁에 들리매 바로와 그 신복이 기뻐하고', ref: '창세기 45:16' },
    { fn: () => { const p = G.npc('pharaoh'); if (p) p.forceVis = undefined; }, home: OUT8, dur: 2.8 },
  ], () => { alone8(false); meet.done(); cpose(null); BRO11.forEach(id => { const n = G.npc(id); if (n) { n.act = null; n.emote = null; } }); { const p = G.npc('pharaoh'); if (p) p.forceVis = undefined; } G.teleport(OUT8[0], OUT8[1], OUT8[2]); next && next(); });
}

// ------------------------------------------------------------------ 8장 · 첫째 마디 · 바로의 명령과 수레 (45:16–24)
S8.g6_palace = { ch: 9, obj: '바로의 궁으로 · 바로 앞에 서기', target: { x: COURT8[0], z: COURT8[1] + 2 },
  enter(S, G, re) { S.q.broShow = 0; S.q.famShow = 0; BRO11.forEach(id => { const n = G.npc(id); if (n) n.forceVis = undefined; }); { const a = G.npc('asenath'); if (a) a.forceVis = undefined; } showAt('steward2', 15, -138.6, -0.6); /* (he was sent out for 45:1) */ /* (45:16은 앞 장면의 끝에서 들려줘요) */ },
  check: S => !!C8(S).order, next: 'g6_wagons' };
function cine8Command(S, G) { const [cx, cz] = COURT8, ch = hAt(cx, cz); C8(S).orderGo = 1;
  cine([
    { fn: () => { G.teleport(cx + 1.6, cz - 2, Math.PI); }, cam: [cx + 5, ch + 3, cz + 4], look: [cx, ch + 1.6, cz - 8], dur: 6, music: 'j_finale', t: '바로는 요셉에게 이르되', ref: '창세기 45:17' },
    { cam: [cx - 2, ch + 2.4, cz - 2.4], look: PHAR8(), dur: 10, n: '바로', t: '네 형들에게 명하기를, 너희는 이렇게 하여 너희 양식을 싣고 가서 가나안 땅에 이르거든 너희 아비와 너희 가속을 이끌고 내게로 오라. 내가 너희에게 애굽 땅 아름다운 것을 주리니 너희가 나라의 기름진 것을 먹으리라.', ref: '창세기 45:17–18' },
    { cam: [cx + 2, ch + 2.2, cz - 3], look: PHAR8(), dur: 10, n: '바로', t: '이제 명을 받았으니 이렇게 하라. 너희는 애굽 땅에서 수레를 가져다가 너희 자녀와 아내를 태우고 너희 아비를 데려오라. 또 너희의 기구를 아끼지 말라. 온 애굽 땅의 좋은 것이 너희 것임이니라.', ref: '창세기 45:19–20' },
  ], () => { C8(S).order = 1; G.checkStep(); });
}
S8.g6_wagons = { need: BRO11, ch: 9, obj: S => !C8(S).robe ? '앞마당에서 형들에게 옷 주기' : !C8(S).benj ? '베냐민에게 은과 옷 주기' : '형들을 떠나보내기',
  enter(S, G) { const c = C8(S); c.pull = c.yoke = c.line = 1; ageBrothers(); stage8(S, true); },
  target: S => !C8(S).robe ? { x: HX8, z: HZ8 + 5 } : !C8(S).benj ? 'npc:benjamin2' : { x: LINE8.x0 - 2.5, z: LINE8.z - 1 },
  check: S => !!C8(S).sent, done(S, G, next) { kill8(/^(ox8|don8_|scribe8)/); next(); }, next: 'g7_goshen' };
const NEWROBE8 = { top: 0xeee6d2, trim: 0x2f6f8f, under: 0xf4efe2 };
function robes8(S, G) { const ids = bros10().concat(['simeon']).filter((id, i, a) => a.indexOf(id) === i && id !== 'benjamin2'), hh = hAt(HX8, HZ8 + 6);
  /* 요셉이 옷을 건네고, 컷이 바뀌면 새 옷을 입은 형들 (예전에는 모닥불 너머로 옷 빛깔만 한 사람씩 바뀌었다) */
  const dress = () => ids.forEach((id, i) => { const n = G.npc(id); if (!n || n._robe8) return; n._robe8 = 1; npcSet(id, { look: Object.assign({}, n.d.look, NEWROBE8) }); n.emote = { k: 'bow', t: -1 - i * .12, dur: 2, amb: true }; });
  const near = ids.map(id => G.npc(id)).filter(Boolean).sort((p, q) => Math.hypot(p.x - HX8, p.z - HZ8 - 5) - Math.hypot(q.x - HX8, q.z - HZ8 - 5))[0], rx = near ? near.x : HX8, rz = (near ? near.z : HZ8 + 7) - .95;
  cine([{ fn: () => { G.teleport(rx, rz, 0); if (near) { near.face = near.homeFace = Math.PI; near.emote = null; near.act = 'takeCoat'; RT.gift8 = [near.id, 1]; } cpose('giveCoat', 6.6, true); G.sfx('cloth', { vol: .4 }); }, cut: true, keepFrame: true, cam: [rx - 2.7, hh + 1.75, rz - .5], cam2: [rx - 2.4, hh + 1.65, rz - .3], look: [rx + .1, hh + 1.1, rz + .45], fov: 1, dur: 5.6, music: 'j_finale', t: '그들에게 다 각기 옷 한 벌씩 주되', ref: '창세기 45:22' },
    { fn: () => { RT.gift8 = null; cpose(null); if (near) near.act = null; dress(); G.sfx('cloth', { vol: .4 }); G.teleport(HX8 - .2, HZ8 + 3, 0); }, cut: true, keepFrame: true, cam: [HX8 - 1.5, hh + 2.5, HZ8 + .2], cam2: [HX8 - 1.2, hh + 2.3, HZ8 + .8], look: [HX8 + .4, hh + .95, HZ8 + 7.4], fov: .86, dur: 5 }],
    () => { RT.gift8 = null; cpose(null); if (near) near.act = null; ids.forEach(id => { const n = G.npc(id); if (n && !n._robe8) { n._robe8 = 1; npcSet(id, { look: Object.assign({}, n.d.look, NEWROBE8) }); } }); C8(S).robe = 1; GG.UI.quest(); }); }
function benj8(S, G) { const b = G.npc('benjamin2'); if (!b) { C8(S).benj = 1; return; } const h = hAt(b.x, b.z);
  const jx = b.x + Math.sin(b.face) * .95, jz = b.z + Math.cos(b.face) * .95, sx = Math.cos(b.face), sz = -Math.sin(b.face);
  cine([{ fn: () => { G.teleport(jx, jz, b.face + Math.PI); cpose('giveCoat', 6.6, true); b.emote = null; b.act = 'takeCoat'; RT.gift8 = ['benjamin2', 5]; setTimeout(() => G.sfx('coins'), 1200); }, cut: true, keepFrame: true, cam: [(b.x + jx) / 2 + sx * 2.7, h + 1.65, (b.z + jz) / 2 + sz * 2.7], cam2: [(b.x + jx) / 2 + sx * 2.35, h + 1.6, (b.z + jz) / 2 + sz * 2.35], look: [(b.x + jx) / 2, h + 1.15, (b.z + jz) / 2], fov: 1, dur: 5.6, t: '베냐민에게는 은 삼백과 옷 다섯 벌을 주고', ref: '창세기 45:22' },
    { fn: () => { RT.gift8 = null; cpose(null); b.act = null; if (!b._robe8) { b._robe8 = 1; npcSet('benjamin2', { look: Object.assign({}, b.d.look, NEWROBE8, { trim: 0x8a2a5a }) }); } G.sfx('cloth', { vol: .4 }); }, cut: true, keepFrame: true, cam: [b.x + Math.sin(b.face) * 1.9 + sx * 1.1, h + 1.6, b.z + Math.cos(b.face) * 1.9 + sz * 1.1], look: [b.x, h + 1.25, b.z], fov: .7, dur: 3.6 }],
    () => { RT.gift8 = null; cpose(null); b.act = null; C8(S).benj = 1; GG.UI.quest(); }); }
function sendOff8(S, G) { const x0 = LINE8.x0 - 3, z0 = LINE8.z, h0 = hAt(x0, z0), hh = hAt(G7HEB[0], G7HEB[1]);
  const JX = G7HEB[0], JZ = G7HEB[1] + 2.6, ids = bros10().concat(['simeon', 'benjamin2']).filter((id, i, q) => q.indexOf(id) === i), ring = i => { const a = (i % 6 - 2.5) * .36, r = i < 6 ? 2.15 : 3.2; return [JX + Math.sin(a) * r + (i > 5 ? .3 : 0), JZ + Math.cos(a) * r]; };
  let u8 = 0; const TX = G7HEB[0] - 20, TZ = G7HEB[1] - 46, WF = -2.2, WV = .8, road = (u, v) => [TX + Math.sin(WF) * u + Math.cos(WF) * v, TZ + Math.cos(WF) * u - Math.sin(WF) * v], up8 = (u, v, y) => { const [x, z] = road(u, v); return [x, hAt(x, z) + y, z]; },
    from8 = () => { const q = RT.wag8T || [TX, TZ]; u8 = Math.sin(WF) * (q[0] - TX) + Math.cos(WF) * (q[1] - TZ); }, /* (the lens starts from where the wagon is, also when he taps the words on) */
    draw8 = () => { const a = G.npc('oxw8_0'), b = G.npc('oxw8_1'), n = G.npc('jacob'); if (!a || !b) return; RT.wag8T = [(a.x + b.x) / 2 - Math.sin(WF) * 3.1, (a.z + b.z) / 2 - Math.cos(WF) * 3.1]; if (n) { n.x = RT.wag8T[0]; n.z = RT.wag8T[1]; n.face = n.homeFace = WF; } };
  cine([
    { hour: 7, fn: () => { G.teleport(x0 - 1.6, z0 - 2.4, 0.6); bros10().concat(['simeon']).forEach((id, i) => showAt(id, x0 + (i % 6) * 1.4, z0 - 1.2 + Math.floor(i / 6) * 1.4, -2.6)); }, cam: [x0 + 5, h0 + 2.4, z0 - 6], look: [x0, h0 + 1.2, z0], dur: 6, music: 'j_finale', t: '이에 형들을 돌려보내며 그들에게 이르되', ref: '창세기 45:24' },
    { cam: [x0 - 0.6, h0 + 1.7, z0 - 1.2], look: [x0 - 1.6, h0 + 1.6, z0 - 2.4], dur: 6, n: '요셉', t: '당신들은 노중에서 다투지 말라.', ref: '창세기 45:24', e: 'happy' },
    /* 45:25-27 the sons come up to him and tell him (he stood alone and heard it from nobody), he sinks, he sees the wagon and straightens */
    { cut: true, fn: () => { S.q.heb2 = 1; S.q.broShow = 1; RT.wag8T = [JX + 4.7, JZ + 1.9]; place('jacob', JX, JZ, 0, { act: null }); npcSet('jacob', { look: LOOK.jacob }); ids.forEach((id, i) => { const [x, z] = ring(i); showAt(id, x + .6, z + 2.1, Math.PI); walkTo(id, x, z, 1.15, () => face(id, JX, JZ)); }); }, keepFrame: true, cam: [JX + 3.3, hh + 2.5, JZ + 7.1], cam2: [JX + 2.8, hh + 2.1, JZ + 6.2], look: [JX - .2, hh + 1.15, JZ + 1], fov: .9, dur: 6, fadeIn: .8,
      t: '그들이 애굽에서 올라와 가나안 땅으로 들어가서 아비 야곱에게 이르러', ref: '창세기 45:25' },
    { fn: () => { emote('judah', 'present', 4); emote('reuben', 'nod', 2); }, keepFrame: true, cam: [JX - 2.75, hh + 1.72, JZ + 3.06], cam2: [JX - 2.45, hh + 1.68, JZ + 2.74], look: [JX, hh + 1.28, JZ], fov: .8, dur: 6,
      t: '고하여 가로되 「요셉이 지금까지 살아 있어 애굽 땅 총리가 되었더이다」', ref: '창세기 45:26' },
    { fn: () => { emote('jacob', 'weep', 3.4); }, keepFrame: true, cam: [JX + 1.9, hh + 1.6, JZ + 2], cam2: [JX + 1.65, hh + 1.55, JZ + 1.75], look: [JX - .05, hh + 1.2, JZ], fov: .74, dur: 4.6, t: '야곱이 그들을 믿지 아니하므로 기색하더니,', ref: '창세기 45:26' },
    { fn: () => { const n = G.npc('jacob'); if (n) { n.emote = null; n.act = null; } walkTo('jacob', JX + .9, JZ - .2, .7, () => face('jacob', JX + 4.7, JZ + 1.9)); ids.forEach((id, i) => i % 2 && face(id, JX + 4.7, JZ + 1.9)); emote('judah', 'present', 4); }, keepFrame: true, cam: [JX - 1.7, hh + 2.25, JZ - 1.0], cam2: [JX - 1.45, hh + 2.15, JZ - 0.92], look: [JX + 3.2, hh + 1.0, JZ + 1.2] /* over his shoulder, past the basin and the jar: the whole wagon */, fov: .84, dur: 5.6, t: '요셉의 자기를 태우려고 보낸 수레를 보고야 기운이 소생한지라.', ref: '창세기 45:27' },
    { keepFrame: true, cam: [JX + 2.7, hh + 1.62, JZ + 1.5], cam2: [JX + 2.45, hh + 1.6, JZ + 1.25], look: [JX + .5, hh + 1.42, JZ], dur: 7, fov: 0.6, n: '야곱', t: '족하도다. 내 아들 요셉이 지금까지 살았으니 내가 죽기 전에 가서 그를 보리라.', ref: '창세기 45:28', e: 'cry' },
    { hour: 21, fn: () => { RT.wag8T = null; ids.forEach(id => { const n = G.npc(id); if (n) n.forceVis = false; }); place('jacob', G7HEB[0] + 6, G7HEB[1] - 20, 0.3, { act: 'kneelRest' }); }, cam: [G7HEB[0] + 9, hAt(G7HEB[0] + 6, G7HEB[1] - 20) + 1.4, G7HEB[1] - 16], look: [G7HEB[0] + 6, hAt(G7HEB[0] + 6, G7HEB[1] - 20) + 1.2, G7HEB[1] - 20], dur: 9, fadeIn: 1,
      t: '이스라엘이 모든 소유를 이끌고 발행하여 브엘세바에 이르러 그 아비 이삭의 하나님께 희생을 드리니, 밤에 하나님이 이상 중에 이스라엘에게 나타나시고', ref: '창세기 46:1–2' },
    { cam: [G7HEB[0] + 6.6, hAt(G7HEB[0] + 6, G7HEB[1] - 20) + 3, G7HEB[1] - 17], look: [G7HEB[0] + 6, hAt(G7HEB[0] + 6, G7HEB[1] - 20) + 12, G7HEB[1] - 24], dur: 9, fov: 1.1,
      t: '「나는 하나님이라 네 아비의 하나님이니 애굽으로 내려가기를 두려워 말라. 내가 거기서 너로 큰 민족을 이루게 하리라. 내가 너와 함께 애굽으로 내려가겠고 정녕 너를 인도하여 다시 올라올 것이며」', ref: '창세기 46:3–4' },
    { hour: 9, fn: () => { const n = G.npc('jacob'); if (n) n.act = null; RT.wag8T = [TX, TZ]; place('jacob', TX, TZ, WF, { act: 'sitg' }); if (n) { n.sit = false; n._dy8 = n.d.dy || 0; n.d.dy = .84; } /* on the floor of the wagon, not through it */
        for (const i of [0, 1]) { const [x, z] = road(3.1, i ? .48 : -.48); const o = spawn8('oxw8_' + i, { name: '소', animal: 'cow', x, z, face: WF }); if (o) { o.wander = null; o.x = x; o.z = z; o.face = o.homeFace = WF; const [a, b] = road(3.1 + 24, i ? .48 : -.48); walkTo('oxw8_' + i, a, b, WV); } }
        ids.forEach((id, i) => { const u = [2.2, .4, -1.4, -3.2, -4.6, -6][i % 6] + (i > 5 ? .9 : 0), v = i % 2 ? 1.5 : -1.75 - (i > 5 ? .8 : 0), [x, z] = road(u, v), [a, b] = road(u + 24, v); showAt(id, x, z, WF); walkTo(id, a, b, WV); }); },
      each: draw8, /* the oxen draw it at a walk, the sons on foot on both sides */
      keepFrame: true, fov: .86, cam: [...road(14, -3.3), hh].map((v, i, q) => i === 0 ? q[0] : i === 1 ? hAt(q[0], q[1]) + 2.1 : q[1]), cam2: [...road(15, -3.5), hh].map((v, i, q) => i === 0 ? q[0] : i === 1 ? hAt(q[0], q[1]) + 2.3 : q[1]), look: [road(2.5, 0)[0], hAt(TX, TZ) + 1.05, road(2.5, 0)[1]], look2: [road(8, .2)[0], hAt(...road(8, 0)) + 1, road(8, .2)[1]], dur: 9, fadeIn: 1,
      t: '이스라엘의 아들들이 바로의 태우려고 보낸 수레에 자기들의 아비 야곱과 자기들의 처자들을 태웠고, 그 생축과 가나안 땅에서 얻은 재물을 이끌었으며, 야곱과 그 자손들이 다 함께 애굽으로 갔더라.', ref: '창세기 46:5–7' },
    /* 46:8-27 told over the same procession as it draws away (it used to be told over an empty desert) */
    { fn: from8, keepFrame: true, each: draw8, fov: .84, cam: t => up8(u8 + 3.2 + t * .78, -11.6, 3), look: t => up8(u8 + 2.2 + t * .78, 0, 1), dur: 3.4, title: '일흔 사람', sub: '창세기 46:8–27' },
    { fn: from8, keepFrame: true, each: draw8, fov: .84, cam: t => up8(u8 + 3.1 + t * .78, -11.8, 3), look: t => up8(u8 + 2.1 + t * .78, 0, 1), dur: 7.6, t: '레아의 자손 서른세 명 · 실바의 자손 열여섯 명 · 라헬의 자손 열네 명 · 빌하의 자손 일곱 명.', ref: '창세기 46:15–25' },
    { fn: from8, keepFrame: true, each: draw8, fov: .8, cam: t => up8(u8 + 16 + t * .15, -3.8, 3 + t * .18), look: () => up8(u8 + 3.6, 0, 1), dur: 6.4, t: '야곱의 집 사람으로 애굽에 이른 자가 도합 칠십 명이었더라.', ref: '창세기 46:27', fadeOut: 1 },
  ], () => { RT.wag8T = null; for (const i of [0, 1]) if (G.npc('oxw8_' + i)) G.removeNPC('oxw8_' + i); S.q.heb2 = 0; S.q.broShow = 0; S.q.famShow = 0; const n = G.npc('jacob'); if (n) { n.act = null; n.sit = false; if (n._dy8 !== undefined) { n.d.dy = n._dy8; n._dy8 = undefined; } } BRO11.forEach(id => { const n2 = G.npc(id); if (n2) n2.forceVis = undefined; });
    C8(S).sent = 1; G.checkStep(); });
}

// ------------------------------------------------------------------ 8장 · 셋째 마디 · 고센에서 만남 (46:28–34)
const CART8 = { x: 23, z: -127.6, f: 1.3 };
S8.g7_goshen = { need: ['judah','jacob'], ch: 9, obj: S => { const c = C8(S); return S.q.chariotOk && !c.harness ? '버금 수레에 말 매기 (앞마당 동쪽)' : '수레를 몰고 고센으로 · 아버지 맞이하기'; },
  list: S => { const c = C8(S); return [{ t: '유다가 먼저 옴', ok: !!c.judah }, { t: '버금 수레에 말 매기', ok: !!c.harness || !S.q.chariotOk }, { t: '고센으로 가서 아버지 맞이하기', ok: false }]; },
  enter(S, G, re) { if (Gm().FEATS && Gm().FEATS.ride) Gm().unlockFeat('ride', true); const c = C8(S); if (S.q.chariotOk && !c.harness && !S.q.riding) S.q.cartAt = { x: CART8.x, z: CART8.z, f: CART8.f }; if (!c.judah) setTimeout(() => cine8Judah(S, Gm()), re ? 900 : 300); },
  target: S => { const c = C8(S); if (S.q.chariotOk && !c.harness) return { x: CART8.x + 1.6, z: CART8.z - 1.2 }; return { x: GOSHEN[0], z: GOSHEN[1] - 6 }; },
  check: S => (!!C8(S).harness || !S.q.chariotOk) && Math.hypot(Gm().P.x - GOSHEN[0], Gm().P.z - (GOSHEN[1] - 6)) < 12,
  done(S, G, next) { cinReunion(S, G, next); }, next: 'g8_pharaoh' };
function cine8Judah(S, G) { if (GG.Cine.on || C8(S).judah) return; const jx = HX8 + 4, jz = HZ8 + 4, h = hAt(jx, jz); C8(S).judah = 1;
  /* Joseph stands in the picture (the lens used to sit exactly where he stood, so Judah walked up to nobody), Judah comes up to him, stops a step away and bows; afterwards he walks back the way he came instead of vanishing */
  const px = HX8 + 2.22, pz = HZ8 + 2.38, sx = HX8 + 3.43, sz = HZ8 + 4.05;
  cine([{ hour: 10, fn: () => { ageBrothers(); showAt('judah', sx + 9.6, sz + 7, -2.2); walkTo('judah', sx, sz, 1.8, () => { face('judah', px, pz); emote('judah', 'bow', 2.4); }); G.teleport(px, pz, 0.63); }, cam: [jx - 4, h + 2.2, jz - 3], look: [jx + 6, h + 1.2, jz + 5], dur: 8, music: 'j_finale', t: '야곱이 유다를 요셉에게 미리 보내어 자기를 고센으로 인도하게 하고 다 고센 땅에 이르니', ref: '창세기 46:28' }],
    () => { try { walkTo('judah', sx + 11, sz + 8, 1.7, () => { if (!GG.Cine.on) hide(['judah']); }); } catch (e) { hide(['judah']); } GG.UI.quest(); if (S.q.chariotOk) GG.UI.toast('요셉이 그의 수레를 갖추고 · 앞마당 동쪽 버금 수레로 가요 (창세기 46:29)', true); }); }
function cinReunion(S, G, next) { /* v18.79 (redeclared): the Bible's words only (the seven made-up lines after 46:30 are gone) + 46:31–34 */ const [X0, Z0] = GOSHEN, x0 = X0 - 21, z0 = Z0 + 2, gh = hAt(x0, z0 + 5); /* v35 out on the open grass before the tents: nothing stands between us and them */
  const steps=reunionSteps(G,x0,z0);
  cine([
    { hour: 16, fn: () => { S.q.goshen = 1; S.q.broShow = 1; goshenCamp(S); BRO11.forEach((id, i) => showAt(id, x0 - 4.4 + (i % 6) * 1.7, z0 + 10.5 + Math.floor(i / 6) * 1.6, Math.PI)); place('jacob', x0, z0 + 6, Math.PI); npcSet('jacob', { look: LOOK.jacob }); G.teleport(x0, z0 - 6, 0); },
      cam: [x0 - 5, gh + 2.6, z0 - 13], cam2: [x0 - 2.6, gh + 1.9, z0 - 10], look: [x0, gh + 1.2, z0 + 4], keepFrame: true, dur: 8, music: 'j_finale', t: '요셉이 수레를 갖추고 고센으로 올라가서 아비 이스라엘을 맞으며', ref: '창세기 46:29' },
    /* 46:29 is played, not told: he sees him, runs, and holds his father's neck for a good while */
    { who: 'jacob', cam: [x0 + 0.8, gh + 1.6, z0 + 3.4], look: [x0, gh + 1.5, z0 + 6], dur: 3.4, fov: 0.6 },
    { fn:steps.start, each:steps.run, min:3.26, cam: () => [x0 + 1.16, G.P.y + 1.55, G.P.z - 2.62], look: () => [x0 + 0.05, gh + 1.35, z0 + 6], keepFrame: true, fov: 0.8, dur: 3.34 },
    { fn:steps.hold, keepFrame:true, cam: [x0 - 2.67, gh + 1.57, z0 + 6.77], cam2:[x0 - 1.91, gh + 1.63, z0 + 7.74], look: [x0, gh + 1.375, z0 + 5.7], dur: 10, fov: 0.6, e: 'cry',
      t: '그에게 보이고 그 목을 어긋맞겨 안고 얼마 동안 울매', ref: '창세기 46:29' },
    { each:steps.apart, min:1.48, cam: [x0 - 1.4, gh + 1.6, z0 + 7.4], look: [x0, gh + 1.6, z0 + 6], dur: 9, n: '야곱', t: '네가 지금까지 살아 있고 내가 네 얼굴을 보았으니 지금 죽어도 가하도다.', ref: '창세기 46:30', e: 'cry' },
    { fn:steps.turn, each:steps.walk, min:2.1, keepFrame:true, cam: [x0 + 4.6, gh + 1.8, z0 + 2.4], look: [x0 + .23, gh + 1.19, z0 + 5.82], dur: 6, t: '요셉이 그 형들과 아비의 권속에게 이르되', ref: '창세기 46:31' },
    { cam: [x0 + 2.2, gh + 1.7, z0 + 5.8], look: [x0 + 1.2, gh + 1.6, z0 + 4.4], dur: 11, n: '요셉', t: '내가 올라가서 바로에게 고하여 이르기를, 가나안 땅에 있던 내 형들과 내 아비의 권속이 내게로 왔는데 그들은 목자라 목축으로 업을 삼으므로 그 양과 소와 모든 소유를 이끌고 왔나이다 하리니,', ref: '창세기 46:31–32' },
    { cam: [x0 - 0.2, gh + 1.7, z0 + 6.2], look: [x0 + 1.2, gh + 1.6, z0 + 4.4], dur: 11, n: '요셉', t: '바로가 당신들을 불러서 「너희의 업이 무엇이냐」 묻거든, 당신들은 고하기를 「주의 종들은 어렸을 때부터 지금까지 목축하는 자이온데 우리와 우리 선조가 다 그러하니이다」 하소서.', ref: '창세기 46:33–34' },
    { cam: [x0 + 2.6, gh + 1.7, z0 + 3.2], look: [x0 + 1.2, gh + 1.6, z0 + 4.4], dur: 8, n: '요셉', t: '애굽 사람은 다 목축을 가증히 여기나니 당신들이 고센 땅에 거하게 되리이다.', ref: '창세기 46:34' },
    { cam: [x0 + 18, gh + 9, z0 + 18], cam2: [x0 + 22, gh + 14, z0 + 22], look: [x0, gh + 1, z0 + 3], dur: 9, fadeOut: 1.2, t: '야곱의 집 사람으로 애굽에 이른 자의 도합이 칠십 명이었더라.', ref: '창세기 46:27' },
  ], () => { steps.release(); placeGoshen(S); G.teleport(X0 + 2, Z0 - 4, 0); next && next(); });
}

// ------------------------------------------------------------------ 8장 · 넷째 마디 · 바로 앞에서 (47:1–10)
S8.g8_pharaoh = { need: ['jacob',...FIVE8], ch: 9, obj: S => { const c = C8(S); return !c.five ? '요셉의 집 앞마당 · 형 다섯과 함께 바로의 궁으로' : !c.phar1 ? '형 다섯과 함께 바로 앞에 서기' : !c.walk ? '궁 문 밖 · 아버지를 모시기' : '아버지와 천천히 걸어 바로 앞으로'; },
  list: S => { const c = C8(S); return [{ t: '형 다섯과 함께 궁으로', ok: !!c.phar1 }, { t: '아버지를 모시고 바로 앞으로 (천천히)', ok: !!c.phar2 }]; },
  enter(S, G, re) { S.q.goshen = 1; ageBrothers(); goshenCamp(S); placeGoshen(S); stage8(S, true); if (!re && !C8(S).five) narr([{ kick: '창세기 47:1–2', title: '바로 앞으로', t: '형들 가운데 다섯이 요셉의 집 앞마당에서 기다려요. 함께 바로의 궁으로 가요. 아버지는 궁 문 밖에서 기다리고 계세요.', ref: '' }]); },
  target: S => { const c = C8(S); if (!c.five) return { x: HX8, z: HZ8 + 4 }; if (!c.phar1) return { x: COURT8[0], z: COURT8[1] + 2 }; if (!c.walk) {
      const j=Gm().npc('jacob');
      return j?.vis?{x:j.x,z:j.z}:{x:PALG8[0],z:PALG8[1]};
    } return { x: COURT8[0], z: COURT8[1] + 2 }; },
  check: S => !!C8(S).phar2, next: 'g9_land' };
function cine8Phar1(S, G) { const [cx, cz] = COURT8, ch = hAt(cx, cz); FIVE8.forEach(id => G.npcFollow(id, false));
  cine([
    { fn: () => { G.teleport(cx + 1.6, cz - 1, Math.PI); FIVE8.forEach((id, i) => showAt(id, cx - 2.4 + i * 1.2, cz + 1.4, Math.PI)); }, cam: [cx + 5, ch + 2.6, cz + 5], look: [cx, ch + 1.4, cz - 6], dur: 6, music: 'j_finale', t: '요셉이 바로에게 가서 고하여 가로되', ref: '창세기 47:1' },
    { cam: [cx + 2.6, ch + 1.7, cz - 0.2], look: [cx + 1.6, ch + 1.6, cz - 1], dur: 9, fov: 0.55, n: '요셉', t: '나의 아비와 형들과 그들의 양과 소와 모든 소유가 가나안 땅에서 와서 고센 땅에 있나이다.', ref: '창세기 47:1' },
    { keepFrame: true, cam: [cx - 5.2, ch + 2.1, cz - 2.4], cam2: [cx - 4.9, ch + 2.05, cz - 2.0], look: [cx + 0.2, ch + 1.1, cz + 1.2], fov: 0.8, dur: 6, t: '형들 중 오인을 택하여 바로에게 보이니', ref: '창세기 47:2' },
    { cam: [cx - 0.9, ch + 2.3, cz - 4.2], look: PHAR8(), fov: 0.6, dur: 5, n: '바로', t: '너희 생업이 무엇이냐?', ref: '창세기 47:3' },
    { cam: [cx - 1.1, ch + 1.62, cz - 2.0], cam2: [cx - 1.2, ch + 1.6, cz - 1.7], look: [cx - 1.2, ch + 1.32, cz + 1.4], actorId: FIVE8[1], dur: 11, n: '형들', t: '종들은 목자이온데 우리와 선조가 다 그러하니이다. … 가나안 땅에 기근이 심하여 종들의 떼를 칠 곳이 없기로 종들이 이곳에 우거하러 왔사오니, 청컨대 종들로 고센 땅에 거하게 하소서.', ref: '창세기 47:3–4' },
    { cam: [cx + 1.1, ch + 2.3, cz - 4.6], cam2: [cx + 0.9, ch + 2.3, cz - 5.1], look: PHAR8(), fov: 0.5, dur: 11, n: '바로', t: '네 아비와 형들이 네게 왔은즉 애굽 땅이 네 앞에 있으니 땅의 좋은 곳에 네 아비와 형들로 거하게 하되 고센 땅에 그들로 거하게 하고, 그들 중에 능한 자가 있는 줄 알거든 그들로 나의 짐승을 주관하게 하라.', ref: '창세기 47:5–6' },
  ], () => { const c = C8(S); c.phar1 = 1; FIVE8.forEach((id, i) => showAt(id, cx + 4 + (i % 3) * 1.2, cz + 3 + Math.floor(i / 3) * 1.2, Math.PI)); showAt('jacob', PALG8[0], PALG8[1], Math.PI); GG.UI.quest(); GG.UI.toast('아버지가 궁 문 밖에서 기다리고 계세요', true); });
}
function cine8Phar2(S, G) { const [cx, cz] = COURT8, ch = hAt(cx, cz); C8(S).walkEnd = 1;
  cine([
    { fn: () => { G.teleport(cx + 1.4, cz - 1.6, Math.PI); place('jacob', cx, cz - 2.4, Math.PI, { vis: true }); }, cam: [cx + 4, ch + 2.4, cz + 3], look: [cx, ch + 1.5, cz - 4], dur: 8, music: 'j_finale', t: '요셉이 자기 아비 야곱을 인도하여 바로 앞에 서게 하니 야곱이 바로에게 축복하매', ref: '창세기 47:7' },
    { actorId:'pharaoh',address:'jacob',listeners:['jacob'],cam:[cx+1.69,ch+2.163,-174.695],look:PHAR8(),
      fov:.678,dur:6,n:'바로', t: '네 연세가 얼마뇨?', ref: '창세기 47:8' },
    { actorId:'jacob',address:'pharaoh',listeners:['pharaoh'],
      cam:[cx+1.164,ch+1.532,cz-4.46],cam2:[cx+.99,ch+1.504,cz-4.268],
      look:[cx+.039,ch+1.34,cz-2.493],fov:.731,dur:10,n:'야곱', t: '내 나그네 길의 세월이 일백 삼십 년이니이다. 나의 연세가 얼마 못 되니 우리 조상의 나그네 길의 세월에 미치지 못하나 험악한 세월을 보내었나이다.', ref: '창세기 47:9', e: 'weary' },
    { fn: () => { const j = G.npc('jacob'); if (j) j.act = 'raiseHands'; }, cam: [cx + 3, ch + 2, cz - 0.6], look: [cx, ch + 1.6, cz - 3.4], dur: 7, t: '야곱이 바로에게 축복하고 그 앞에서 나오니라.', ref: '창세기 47:10', fadeOut: 1 },
  ], () => { const j = G.npc('jacob'); if (j) j.act = null; FIVE8.concat(['jacob']).forEach(id => { const n = G.npc(id); if (n) n.forceVis = undefined; }); placeGoshen(S); C8(S).phar2 = 1; G.checkStep(); });
}

// ------------------------------------------------------------------ 8장 · 다섯째 마디 · 라암세스 땅 (47:11–12)
S8.g9_land = { need: ['scribe8'], ch: 9, obj: S => !C8(S).deed ? '총리의 집무실 · 라암세스 땅 문서에 인 치기' : '집무실 · 서기와 양식 나눌 법 정하기', target: S => {
    const clerk=C8(S).deed&&Gm().npc('scribe8');
    return clerk?.vis?{x:clerk.x,z:clerk.z}:{x:OFFICE8[0],z:OFFICE8[1]-.6};
  },
  list: S => { const c = C8(S); return [{ t: '기업 문서에 반지로 인 치기', ok: !!c.deed }, { t: '식구를 따라 양식 정하기', ok: !!c.feed }]; },
  enter(S, G, re) { stage8(S, true); if (!re) narr([{ kick: '창세기 47:11', title: '라암세스 땅', t: '바로의 명대로 아버지와 형들에게 땅을 기업으로 주어요. 궁 뒤 총리의 집무실로 가요.', ref: '' }]); },
  check: S => !!C8(S).feed, done(S, G, next) { kill8(/^scribe8/); cine8Ration(S, G, next); }, next: 'g10_famine' };
function deed8(S, G) { const low = GG.Fit && !GG.Fit.off; G.P.fitY = low ? 0.54 : 0.6; act(low ? 'stampLow' : 'stamp', low ? 3.4 : 1.4); setTimeout(() => { G.sfx('thud', { vol: 0.6 }); G.FX.burst(OFFICE8[0], hAt(OFFICE8[0], OFFICE8[1]) + 0.56, OFFICE8[1] - 1.2, 10, { c: [0.6, 0.42, 0.3], sp: 0.5, up: 0.6, size: 0.05 }); }, low ? 1850 : 600);
  setTimeout(() => say([T('요셉이 손가락의 반지를 진흙에 꾹 눌러 인을 쳤어요.'), T('요셉이 바로의 명대로 그 아비와 형들에게 거할 곳을 주되 애굽의 좋은 땅 라암세스를 그들에게 주어 기업을 삼게 하고', '창세기 47:11')], () => { C8(S).deed = 1; GG.UI.quest(); }), low ? 3000 : 1300); }
function feed8(S, G) { say([{ n: '서기', t: '고센의 집마다 어린아이 수가 다릅니다. 양식을 어떻게 나눌까요?', choices: [{ t: '집마다 똑같이', ok: false, fb: '성경은 「그 식구를 따라」 주었다고 해요. 어린아이가 많은 집에는 더 많이요.' }, { t: '식구를 따라 · 어린아이 수대로', then: () => setTimeout(() => say([{ n: '서기', t: '식구 수대로 적겠습니다, 총리님.' }], () => { C8(S).feed = 1; GG.UI.quest(); G.checkStep(); }), 30) }] }], null); }
/* the take used to look down on the backs of the tents while two brothers strolled into each other: nothing of the verse was in it. Now the household sits at its meal round the fire, seen from the side of the camp that is open */
function cine8Ration(S, G, next) { const C = GG.Cine, f = (S.bld || []).find(b => b.name === '고센 모닥불'), fx = f ? f.x : GOSHEN[0] - 3.1, fz = f ? f.z : GOSHEN[1] + 1.3, fh = hAt(fx, fz);
  const arc = (a, R, y) => [fx + Math.sin(a) * R, hAt(fx + Math.sin(a) * R, fz + Math.cos(a) * R) + y, fz + Math.cos(a) * R];
  let a1 = 0.8; try { for (const a of [0.8, 0.5, 1.1, 0, -0.35, 4.8, 3.9, 2.2]) { const c = arc(a, 8.4, 2.7), l = [fx, fh + 0.8, fz]; if (C.clearAt(c, l) && !(C.blocked && C.blocked(c, l))) { a1 = a; break; } } } catch (e) { }
  const meal = () => { placeGoshen(S); const R = 2.75, aJ = a1 + Math.PI + 0.08; place('jacob', fx + Math.sin(aJ) * 3.1, fz + Math.cos(aJ) * 3.1, aJ + Math.PI, { act: 'stoolWarm', vis: true });
    BRO11.forEach((id, i) => { const a = aJ + (i + 1) / 12 * Math.PI * 2, n = G.npc(id); if (!n) return; n.wander = null; place(id, fx + Math.sin(a) * R, fz + Math.cos(a) * R, a + Math.PI, { sit: true, act: i % 3 === 1 ? 'sitg' : 'eat', vis: true }); }); };
  cine([{ fn: meal, cam: arc(a1, 8.4, 2.7), cam2: arc(a1 + 0.14, 6.6, 2.15), look: [fx, fh + 0.85, fz], fov: 0.88, dur: 10, fadeIn: 1, music: 'j_finale',
  t: '또 그 아비와 형들과 아비의 온 집에 그 식구를 따라 식물을 주어 공궤하였더라.', ref: '창세기 47:12', fadeOut: 0.8 }, { fn: () => placeGoshen(S), black: true, dur: 0.3 }], () => { placeGoshen(S); next && next(); }); }

// ------------------------------------------------------------------ 8장 · 여섯째 마디 · 흉년의 다섯 가지 일 (47:13–26)
S8.g10_famine = {
  ch: 9, obj: '기근 속의 애굽',
  enter(S, G) { stage8(S, true); S.q.c8carry = null; G.P.carry = null; },
  check: () => true,
  done(S, G, next) { cineFamine8(S, G, next); },
  next: 'j_end'
};
/* 곳간 앞에 소를 끌고 온 사람들 → 씨앗을 이고 밭으로 나가는 사람들 → 마른 바람이 불던 바로 그 밭(e_plenty.js)에 다시 돋은 싹. 기근이 물러가요 */
function cineFamine8(S, G, next) { const A = GR5('granA'), ah = hAt(A.x, A.z), F = field5(), fh = hAt(F.x, F.z);
  const field = { cam: [F.x + 10, fh + 2, F.z + 8], cam2: [F.x + 6, fh + 3.4, F.z + 9], look: [F.x - 2, fh + 0.7, F.z], fov: 0.95, keepFrame: true };
  const soil = st => { for (const k in S.plots) if (k.startsWith(FIELD5 + ':')) delete S.plots[k]; if (st !== undefined) { ripe(S, FIELD5, 'wheat'); for (const k in S.plots) if (k.startsWith(FIELD5 + ':')) S.plots[k] = st < 0 ? { s: 1 } : { s: 2, c: 'wheat', st, g: 0, w: 1 }; } G.ENT.plotsDirty = true; };
  const clean = () => { kill8(/^(ppl8|cow8|far8)/); noPorters5(); };
  cine([
    { fn: () => { G.teleport(A.x - 2.1, A.z + 6.7, 0.86);
        [[-0.4, 8.1, -2.27, 'farmerThin'], [2.9, 9.6, -2.3, 'farmer'], [5.2, 8.6, -2.1, 'farmerThin']].forEach(([x, z, f, l], i) => { const n = spawn8('ppl8_' + i, { name: '백성', look: LOOK[l] || LOOK.farmer, x: A.x + x, z: A.z + z, face: f }); if (n) { n.wander = null; if (!i) n.emote = { k: 'bow', t: 0, dur: 2.4 }; } });
        [[0.9, 6.9, -1.9], [3.9, 7.6, -2.1]].forEach(([x, z, f], i) => { const n = spawn8('cow8_' + i, { name: '소', animal: 'cow', x: A.x + x, z: A.z + z, face: f }); if (n) n.wander = null; }); },
      hour: 14, fadeIn: 1, keepFrame: true, cam: [A.x - 2.5, ah + 2.4, A.z + 15.6], cam2: [A.x - 2.1, ah + 2.1, A.z + 14.2], look: [A.x - 0.9, ah + 1.7, A.z + 6.6], fov: 0.9, dur: 7, music: 'j_famine', title: '기근이 더욱 심하여', sub: '', part: 1,
      t: '곡식을 사고 은이 동나자, 백성은 가축을 내어 양식과 바꾸었습니다.', ref: '창세기 47:13–17' },
    { fn: () => { kill8(/^(ppl8|cow8)/); soil(-1); porters5([F.x + 11, F.z + 5.6], [F.x + 1.5, F.z + 4.6], 1.8, 1.15);
        [[-3.6, -0.8], [0.6, 0.9]].forEach(([x, z], i) => { const n = spawn8('far8_' + i, { name: '농부', look: i ? LOOK.farmerThin : LOOK.farmer, x: F.x + x, z: F.z + z, face: -1.4 + i * 0.5 }); if (n) { n.wander = null; n.act = 'gather'; } }); },
      each: sacks5, hour: 8.2, ...field, cam: [F.x + 9, fh + 2.2, F.z + 10], cam2: [F.x + 7, fh + 2.6, F.z + 10], look: [F.x - 0.5, fh + 0.8, F.z + 1], dur: 9,
      t: '요셉은 백성에게 씨앗을 주었습니다. 수확의 오분의 일을 바로에게 바치고, 나머지는 다음 씨앗과 가족의 양식으로 남겨 두었습니다.', ref: '창세기 47:23–26' },
    { fn: () => { clean(); LAND = 'normal'; G.W().recolor(color); soil(1); }, hour: 6.9, ...field, dur: 5.6, music: 'j_hope', fadeOut: 1.4 }
  ], () => { clean(); if (LAND !== 'normal') { LAND = 'normal'; G.W().recolor(color); } soil(1); GG.Game.musicOverride = null; next && next(); });
}

// ------------------------------------------------------------------ 에필로그 · 고센의 이스라엘 (47:27) 그리고 맺음
/* 카드(장 끝의 물음)가 접히면 고센의 아침 → 할아버지에게 달려가는 두 아이 → 열두 형제의 모닥불 → 별이 뜬 하늘에 「꿈꾸는 자 · 요셉 편 끝」 → 다시 아침, 장막 앞에서 자유 여행이 시작돼요.
   말은 성경의 구절뿐이에요 (47:27 · 50:20). */
const HOME9 = [GOSHEN[0] - 7.5, GOSHEN[1] + 11, 2.6], CART9 = { x: GOSHEN[0] - 14.5, z: GOSHEN[1] + 12.6, f: 2.2 }; /* 장막들과 모닥불, 그 너머 종려나무가 한눈에 들어오는 어귀 */
function epilogue8(S, G, done) { goshenCamp(S); const [x0, z0] = GOSHEN, C = GG.Cine, at = (dx, dz, y) => [x0 + dx, hAt(x0 + dx, z0 + dz) + y, z0 + dz], kin = ['asenath', 'manasseh', 'ephraim'], ids = BRO11.concat('jacob');
  const f = (S.bld || []).find(b => b.name === '고센 모닥불'), fx = f ? f.x : x0 - 3.1, fz = f ? f.z : z0 + 1.3, fh = hAt(fx, fz);
  /* the tents stand where the ground let them: the side of the fire that is open is looked for, not assumed */
  const open = (R, y, ly) => { for (const a of [0.8, 0.5, 1.1, 0, -0.35, 4.8, 3.9, 2.2]) { const c = [fx + Math.sin(a) * R, hAt(fx + Math.sin(a) * R, fz + Math.cos(a) * R) + y, fz + Math.cos(a) * R], l = [fx, fh + ly, fz]; if (C.clearAt(c, l) && !(C.blocked && C.blocked(c, l))) return a; } return 0.8; };
  const a1 = open(7.4, 2.4, 0.8), a2 = open(9, 1.5, 1.4), aF = open(9.4, 1.5, 1), on = (r, d) => [fx + Math.sin(aF) * r + Math.cos(aF) * d, fz + Math.cos(aF) * r - Math.sin(aF) * d] /* on the open grass before the fire: so far out, so far to the side */, eye = (r, d, y) => { const [x, z] = on(r, d); return [x, hAt(x, z) + y, z]; }, J = on(4.3, 0), arc = (a, R, y) => [fx + Math.sin(a) * R, hAt(fx + Math.sin(a) * R, fz + Math.cos(a) * R) + y, fz + Math.cos(a) * R], sky = y => [fx, fh + y, fz];
  const kept = kin.map(id => { const n = G.npc(id); return n && [id, n.x, n.z, n.face, n.wander]; }).filter(Boolean);
  const crowd = []; /* the village goes on walking about: whoever is not of this scene stays out of the lens while it runs (one of the children crossed before Jacob's face) */
  const back = () => { crowd.splice(0).forEach(n => { n.forceVis = undefined; }); kept.forEach(([id, x, z, f, w]) => { const n = G.npc(id); if (!n) return; place(id, x, z, f); n.forceVis = undefined; n.wander = w; }); ids.forEach(id => { const n = G.npc(id); if (n) n.act = n.emote = null; }); cpose(null); placeGoshen(S); };
  const aJ = a1 + Math.PI + 0.08; /* Joseph sits across the fire from the lens: the face that says 50:20 is lit by the fire and seen, his brothers' backs before it */
  const ring = () => { const R = 2.75, a0 = aJ; place('jacob', x0 - 6, z0 - 3, 2.9, { vis: false }); kin.forEach(id => { const n = G.npc(id); if (n) n.forceVis = false; });
    BRO11.forEach((id, i) => { const a = a0 + (i + 1) / 12 * Math.PI * 2; place(id, fx + Math.sin(a) * R, fz + Math.cos(a) * R, a + Math.PI, { act: 'sitg', vis: true }); }); G.teleport(fx + Math.sin(a0) * R, fz + Math.cos(a0) * R, a0 + Math.PI); cpose('sitg', 60); };
  cine([
    { fn: () => { placeGoshen(S); if (S.q.chariotOk && !S.q.riding) S.q.cartAt = Object.assign({}, CART9); G.teleport(HOME9[0], HOME9[1], HOME9[2]); }, hour: 7.4, fadeIn: 1.2, keepFrame: true, cam: at(-27, -19, 5.4), cam2: at(-20, -21, 4.4), look: at(0, 0, 1.4), fov: 0.9, dur: 8.5, music: 'j_finale',
      t: '이스라엘 족속이 애굽 고센 땅에 거하며 거기서 산업을 얻고 생육하며 번성하였더라.', ref: '창세기 47:27' },
    { fn: () => { BRO11.forEach(id => { const n = G.npc(id); if (!n) return; n.wander = null; if (Math.hypot(n.x - J[0], n.z - J[1]) < 5.5) n.forceVis = false; }); place('jacob', J[0], J[1], aF, { act: 'stoolWarm', vis: true }); kin.forEach(id => { const n = G.npc(id); if (n) n.wander = null; });
        try { const N = GG.Game.ENT.npcs; for (const id in N) { const n = N[id]; if (ids.indexOf(id) < 0 && kin.indexOf(id) < 0 && n.forceVis == null && Math.hypot(n.x - fx, n.z - fz) < 16) { n.forceVis = false; crowd.push(n); } } } catch (e) { }
        const go = (id, a, b, sp) => { const [x, z] = on(...a), [u, w] = on(...b); place(id, x, z, aF + Math.PI, { vis: true }); walkTo(id, u, w, sp, () => face(id, J[0], J[1])); }; go('manasseh', [8.4, -0.5], [5, -0.5], 1.9); go('ephraim', [8.8, 0.45], [4.95, 0.52], 1.7); go('asenath', [10.2, 0.5], [8.7, 0.15], 0.9);
        const [x, z] = on(9.3, -1); G.teleport(x, z, aF + Math.PI); },
      hour: 8.6, keepFrame: true, cam: eye(1.7, 1.0, 1.9), cam2: eye(2.0, 0.95, 1.78), look: eye(8, 0.1, 0.85), fov: 0.82, dur: 3.8 } /* the old man's shoulder at the edge of the picture, the children running in the middle of it */,
    { fn: () => { const j = G.npc('jacob'), m = G.npc('manasseh'), Z = GG.Gaze; if (Z && Z.at && j && m) Z.at(j, m, 3); }, each: (() => { let k = 0; return t => { if (!k && t > 3.2) { k = 1; const j = G.npc('jacob'), e = G.npc('ephraim'), Z = GG.Gaze; if (Z && Z.at && j && e) Z.at(j, e, 4); emote('ephraim', 'cheer', 1.4); } }; })(),
      keepFrame: true, cam: eye(9.1, 0.9, 1.45), cam2: eye(8.5, 0.75, 1.38), look: eye(4.3, 0, 0.92), fov: 0.72, dur: 6.6, voiceOver: true, t: '내가 네 얼굴을 보리라고는 뜻하지 못하였더니 하나님이 내게 네 소생까지 보이셨도다.', ref: '창세기 48:11' },
    { fn: ring, hour: 19.1, keepFrame: true, cam: arc(a1, 7.6, 2.5), cam2: arc(a1 + 0.12, 5.7, 1.95), look: [fx, fh + 0.85, fz], look2: [fx + Math.sin(aJ) * 1.5, fh + 0.85, fz + Math.cos(aJ) * 1.5], fov: 0.88, fov2: 0.7, dur: 7.4, t: '당신들은 나를 해하려 하였으나 하나님은 그것을 선으로 바꾸사', ref: '창세기 50:20' },
    { hour: 20.6, keepFrame: true, cam: arc(a2, 9, 1.5), look: sky(1.7), look2: sky(4.6), fov: 0.95, dur: 7, t: '오늘과 같이 만민의 생명을 구원하게 하시려 하셨나니', ref: '창세기 50:20' },
    { keepFrame: true, cam: arc(a2, 9, 1.5), look: sky(4.6), look2: sky(5), fov: 0.95, dur: 5.6, music: 'j_theme', title: '꿈꾸는 자', sub: '요셉 편 · 끝' },
    { keepFrame: true, cam: arc(a2, 9, 1.5), look: sky(5), look2: sky(5.3), fov: 0.95, dur: 6.4, title: '여기까지 함께 걸어 주셔서 고마워요', sub: '본문 · 개역한글 성경\n음악 · 0 A.D. (Wildfire Games, CC BY-SA 3.0)', part: 1, fadeOut: 1.4 },
    { fn: () => { back(); S.day++; }, hour: 7.6, fadeIn: 1.4, home: HOME9, dur: 3 }
  ], () => { back(); S.time = 7.6; GG.Game.musicOverride = null; G.teleport(HOME9[0], HOME9[1], HOME9[2]); done && done(); }, { cart: true });
}
/* 이 길에서 고른 마음들을 한 장에 모아요 (예전에는 하나마다 카드가 한 장씩, 여섯 장이 이어졌다) */
const HEART9 = { coat: { care: '세겜 들판에서는 낯선 이의 말을 귀담아듣고 몸을 조심했어요.', pride: '아버지의 사랑을 자랑스럽게 입고 걸었어요.' }, arrive: { honest: '낯선 애굽에서는 아프다고 숨김없이 말했어요.', hope: '가장 낯선 곳에서도 하나님이 함께하신다고 말했어요.' },
  jail: { trust: '옥에서는 억울함 속에서도 하나님께 맡겼어요.', protest: '옥에서는 억울한 마음을 솔직하게 토해 냈어요.' }, credit: { god: '바로 앞에서는 모든 것을 하나님께 돌렸어요.', duty: '바로 앞에서는 맡은 일을 힘을 다해 해내겠다고 답했어요.' },
  harvest: { prepare: '풍년에도 다가올 흉년을 잊지 않았어요.', share: '곡식이 남는 해에도 가난한 이웃부터 살폈어요.' }, brothers: { mercy: '누가 오든 굶는 사람이면 먼저 먹이자고 했어요.', test: '형들이 달라졌는지 먼저 지켜보고 나서 마음을 열었어요.' } };
function heart9(S) { const c = Object.assign({ jail: S.flags.char }, S.flags.chars), L = Object.keys(HEART9).map(k => HEART9[k][c[k]]).filter(Boolean);
  return { kick: '요셉의 마음', title: '모든 길 위에', t: (L.length ? '이 길에서 요셉은 이런 마음을 골랐어요. ' + L.join(' ') + ' ' : '') + '「그런즉 나를 이리로 보낸 자는 당신들이 아니요 하나님이시라.」 그 모든 길 위에 하나님이 계셨습니다.', ref: '창세기 45:8' }; }
function close9(S) { narr([
  { reunion: true, kick: '창세기 37–47장', title: '여기까지가 성경의 이야기', t: '요셉은 형들과 화해했고, 아버지 야곱과 온 집안이 고센 땅에 자리 잡았습니다. 성경의 이야기는 창세기 50장까지 이어지지만, 이 편은 여기서 막을 내립니다.', ref: '' }, heart9(S),
  { kick: '자유 여행', title: '이제부터는 마음껏', t: '이제 어디든 마음껏 다녀도 좋아요. 고센 마을에서 아버지와 형제들의 부탁을 들어주고, 총리의 집에서 아스낫과 므낫세, 에브라임을 만나요. 집을 짓고, 밭을 갈고, 가축을 기르고, 외딴 곳의 보물상자와 새로운 곳도 찾아보세요. 옷장에서 옷도 갈아입을 수 있어요.', ref: '' },
  { kick: 'IF 이야기', title: '성경 밖의 이야기', t: '지금부터 펼쳐지는 이야기는 성경에 기록되지 않은 「만약에(IF)」 이야기예요. 성경과 옛 애굽의 역사 자료를 바탕으로 상상해 꾸민 것이라, 실제와 다를 수 있어요.', ref: '' }]); }

// ------------------------------------------------------------------ who stands where (called on entering a step and when a save loads)
function stage8(S, force) { const G = Gm(), st = S.step, c = C8(S); if (!force && RT.st8 === st) return; RT.st8 = st;
  { const k = S.q.c8carry, mine = (st === 'g3_return' && TAB8[k]) || (st === 'g10_famine' && k === 'chest' && !c.treas); if (k && !mine) { S.q.c8carry = null; if (G.P.carry === 'head') G.P.carry = null; } else if (k) G.P.carry = 'head'; } /* (a table or the chest is only carried in its own step; after a load the pose comes back) */
  if (st !== 'g6_wagons') kill8(/^(ox8|don8_)/); if (!/^g(9|10)_/.test(st)) kill8(/^(scribe8|ppl8|far8|cow8|don8h)/);
  if (st === 'g3_return') { S.q.broShow = 1; if (!c.met) { const [gx, gz] = G7GRAN; bros10().forEach((id, i) => showAt(id, gx - 4.5 + (i % 6) * 1.8, gz + 4.4 + Math.floor(i / 6) * 1.8, Math.PI)); hide(['simeon']); } else hide(BRO11); }
  if (st === 'g3_feast') { if (c.seated) seatAll8(); else bros8Wait(); }
  if (st === 'g4_cup') hide(BRO11);
  if (st === 'g6_wagons') { S.q.broShow = 1; ageBrothers(); if (!c.robe) bros10().concat(['simeon']).forEach((id, i) => showAt(id, HX8 - 5 + (i % 6) * 2, HZ8 + 7 + Math.floor(i / 6) * 1.6, Math.PI));
    else bros10().concat(['simeon']).forEach((id, i) => showAt(id, LINE8.x0 - 4 + (i % 4) * 1.4, LINE8.z - 4 - Math.floor(i / 4) * 1.4, 0.4));
    const oxAt = (i, x, z, f) => { const n = spawn8('ox8' + i, { name: '소', animal: 'cow', x, z, face: f }); if (n) { Gm().npcTo('ox8' + i, x, z, f, false); n.walk = null; n.wander = null; } };
    if (c.yoke) WAG8.forEach(([x, z], i) => oxAt(i, x, z + 2.8, 0)); else { oxAt(0, OXT8[0] - 1, OXT8[1], 0.4); oxAt(1, OXT8[0] + 1, OXT8[1] + 0.4, -0.3); }
    if (!c.sent) for (let i = 0; i < 12; i++) { const x = LINE8.x0 + (i % 6) * 4.2, z = LINE8.z + (i < 6 ? 0 : 2.2); const n = spawn8('don8_' + i, { name: i < 6 ? '수나귀' : '암나귀', animal: 'donkey', x, z, face: Math.PI / 2 }); if (n) n.wander = null; } }
  if (st === 'g8_pharaoh') { S.q.broShow = 1; if (!c.phar1) { FIVE8.forEach((id, i) => showAt(id, HX8 - 3 + i * 1.5, HZ8 + 5, Math.PI)); if (c.five) FIVE8.forEach(id => G.npcFollow(id, true)); showAt('jacob', PALG8[0], PALG8[1], Math.PI); } else if (!c.phar2) showAt('jacob', PALG8[0], PALG8[1], Math.PI); }
  if (st === 'g9_land') { const n = spawn8('scribe8', { name: '서기', look: LOOK.scribe, x: OFFICE8[0] + 1.6, z: OFFICE8[1] - 0.4, face: -1.3 }); if (n) n.wander = null; }

}

// ------------------------------------------------------------------ the actions (A)
GG.Game.CTX.push(function (S) { const G = Gm(), p = G.P; if (!S || G.cineOn || GG.UI.busy() || !/^g(3|4|6|7|8|9|10)_/.test(S.step || '')) return null; const st = S.step, c = C8(S), out = [];
  const at = (x, z, r, o) => { const d = Math.hypot(x - p.x, z - p.z); if (d < (r || 2.6)) out.push(Object.assign({ d: d - 0.8, x, z, y: 1, noMagnet: true, story: true }, o)); };
  if (st === 'g3_return' && c.met && !c.noonGo) at(HX8, HZ8 + 2.4, 3.2, {
    label: '정오 · 형들을 맞기', key: 'c8Noon', use: () => { c.noonGo = 1; G.checkStep(); } });
  if (st === 'g3_feast' && c.noon) {
    if (!c.wept) at(ROOM8[0] - 0.4, ROOM8[1] + 0.2, 2.2, { label: '안방에서 울기', key: 'c8Weep', use: () => weep8(S, G) });
    else if (!c.seated) at(HX8, HZ8 + 5, 3.6, { label: '형들을 나이 차례로 앉히기', key: 'c8Seat', use: () => seat8(S, G) });
  }
  if (st === 'g6_wagons') {
    if (!c.robe) at(HX8, HZ8 + 5, 3.6, { label: '형들에게 옷 한 벌씩 주기', key: 'c8Robe', use: () => robes8(S, G) });
    else if (!c.benj) { const b = G.npc('benjamin2'); if (b) at(b.x, b.z, 2.8, { label: '베냐민에게 은 삼백과 옷 다섯 벌', key: 'c8Benj', use: () => benj8(S, G) }); }
    else if (!c.sent) at(LINE8.x0 - 2.5, LINE8.z - 1, 3.4, { label: '형들을 떠나보내기', key: 'c8Send', use: () => sendOff8(S, G) });
  }
  if (st === 'g7_goshen' && S.q.chariotOk && !c.harness && !S.q.riding && c.judah) at(CART8.x + 1.6, CART8.z - 1.2, 4, { label: '버금 수레에 말 매기', key: 'c8Harn', use: () => MG8('rhythm', { title: '말 매기', hint: '말이 가만히 설 때 끈을 조여요.', need: 4 }, () => { c.harness = 1; GG.UI.quest(); GG.UI.toast('수레에 올라 고센으로 몰고 가요 (동쪽 광야 가장자리)', true); }) });
  if (st === 'g8_pharaoh') { if (!c.five) at(HX8, HZ8 + 4, 3.6, { label: '형 다섯과 함께 바로의 궁으로', key: 'c8Five', use: () => { c.five = 1; FIVE8.forEach(id => G.npcFollow(id, true)); GG.UI.quest(); } });
    else if (c.phar1 && !c.walk) { const j = G.npc('jacob'); if (j?.vis) at(j.x, j.z, 2.8, { label: '아버지를 모시고 바로 앞으로', key: 'c8Dad', use: () => { c.walk = 1; GG.UI.quest(); GG.UI.toast('아버지는 백삼십 살이에요 · 걸음을 맞춰 천천히 걸어요', true); } }); } }
  if (st === 'g9_land') { if (!c.deed) at(OFFICE8[0], OFFICE8[1] - 0.6, 2.8, Object.assign({ label: '라암세스 땅 문서에 인 치기', key: 'c8Deed', use: () => deed8(S, G) }, /[?&]feel=0\b/.test(location.search) ? null : { post: { x: OFFICE8[0], z: OFFICE8[1] - 0.66, face: Math.PI }, approach: 1, far: '책상 앞으로 조금 더 다가가요' })) /* v58u 책상 앞으로 걸어가 문서 위에 찍어요 (책상은 -206.4, 상판 높이 0.51) */; else if (!c.feed) { const n = G.npc('scribe8'); if (n) at(n.x, n.z, 2.8, { label: '서기와 양식 나눌 법 정하기', key: 'c8Feed', use: () => feed8(S, G) }); } }
  return out.length ? out : null; });

// ------------------------------------------------------------------ every frame
let t8 = 0;
/* v59b the feast tables are really there: he walks round them (he used to walk straight through the boards). Off in a film and where a table has just come to stand on his own place */
let tcol8 = null;
function tables8(S) { const G = Gm(), W = G.W(), st = S && S.step || '', up = /^g3_(return|feast)$/.test(st) || (st === 'g4_cup' && !C8(S).dawn); if (!W || (!up && !tcol8)) return; if (!tcol8 || tcol8.W !== W) { if (!up) { tcol8 = null; return; } tcol8 = { W }; for (const k of ['j', 'h', 'e']) { const T0 = TAB8[k]; tcol8[k] = W.addCol({ x: T0.x, z: T0.z - (k === 'j' ? 0.38 : 0) /* (his stool with it) */, w: k === 'h' ? 13 : k === 'e' ? 0.8 : 1.5, d: k === 'h' ? 0.8 : k === 'e' ? 2.6 : 1.52, h: 0.62, cam: false }); tcol8[k].on = false; }
    for (const [k, x, z, w, d] of [['hb', TAB8.h.x, TAB8.h.z + 1.06, 12.6, 0.4], ['eb', TAB8.e.x + 0.86, TAB8.e.z, 0.4, 2.4]]) { tcol8[k] = W.addCol({ x, z, w, d, h: 0.44, cam: false }); tcol8[k].on = false; } } /* the long benches with their tables */
  const play = up && !GG.Cine.on && !G.cineOn, tb = up ? C8(S).tb : null; for (const k of ['j', 'h', 'e', 'hb', 'eb']) { const q = tcol8[k], want = !!(play && tb && tb[k[0]]); if (want === q.on) continue; if (want && Math.abs(G.P.x - q.x) < q.hw + 0.34 && Math.abs(G.P.z - q.z) < q.hd + 0.34) continue; q.on = want; } }
function ch8Tick(dt, S) { try { tables8(S); } catch (e) { } if (!S || !/^g(3|6|8|10)_/.test(S.step || '')) return; try { const G = Gm(), c = C8(S), st = S.step, free = !GG.UI.busy() && !GG.Cine.on && !G.cineOn;
  if ((t8 -= dt) > 0) return; t8 = 0.3; if (RT.st8 !== st) stage8(S);
  if (st === 'g3_return' && !c.met && free && near8(G7GRAN[0], G7GRAN[1], 8)) cine8Return(S, G);
  if (st === 'g6_palace' && !c.orderGo && free && near8(COURT8[0], COURT8[1], 9)) cine8Command(S, G);
  if (st === 'g8_pharaoh') { const p = G.P;
    if (c.five && !c.phar1 && free && near8(COURT8[0], COURT8[1], 10.5)) cine8Phar1(S, G);
    if (c.walk && !c.walkEnd && free) { const j = G.npc('jacob'); if (j) { const d = Math.hypot(j.x - p.x, j.z - p.z);
      if (d > 2.2 && d < 12) { const bx = p.x - Math.sin(p.face) * 1.3 + Math.cos(p.face) * 0.8, bz = p.z - Math.cos(p.face) * 1.3 - Math.sin(p.face) * 0.8; if (!j.walk || Math.hypot(j.walk.x - bx, j.walk.z - bz) > 1.2) { j.sit = false; j.act = null; G.npcWalk('jacob', bx, bz, null, 0.8); } }
      if (d > 6) { RT.lag8 = (RT.lag8 || 0) - 0.3; if (RT.lag8 <= 0) { RT.lag8 = 7; GG.UI.toast('아버지가 뒤처졌어요 · 걸음을 맞춰 천천히 걸어요'); } }
      if (d >= 12) { G.npcTo('jacob', p.x - Math.sin(p.face) * 2, p.z - Math.cos(p.face) * 2, p.face, false); }
      if (near8(COURT8[0], COURT8[1], 7) && d < 4) cine8Phar2(S, G); } } }
} catch (e) { console.error('ch8', e); } }

// ------------------------------------------------------------------ things to see (dyn meshes · f_runtime draws them)
function ch8Dyn(list, S, G, t) { const st = S.step; if (!/^g(3|4|6|9|10)_/.test(st || '')) return; const c = C8(S), P = G.P, WD = 0x8a6440, LIN = 0xeee4cc;
  const TH = 0.6, tbl = k => mk('tab8' + k, g => { const w = k === 'h' ? 13 : k === 'e' ? 0.8 : 1.5, d = k === 'h' ? 0.8 : k === 'e' ? 2.6 : 0.75; g.box(w, 0.06, d, { at: [0, TH - 0.04, 0], c: WD }); g.box(w + 0.04, 0.012, d + 0.04, { at: [0, TH - 0.005, 0], c: LIN, j: 0 });
    const lx = w / 2 - 0.12, lz = d / 2 - 0.12, xs = k === 'h' ? [-lx, -lx / 2, 0, lx / 2, lx] : [-lx, lx]; for (const x of xs) for (const z of [-lz, lz]) g.box(0.07, TH - 0.02, 0.07, { at: [x, TH / 2 - 0.01, z], c: 0x6a4a30 }); });
  const sts = k => mk('seat8' + k, g => { const w = k === 'h' ? 13 : 0.62; g.box(w, 0.06, 0.4, { at: [0, 0.43, 0], c: WD }); for (const x of k === 'h' ? [-6.2, -3.1, 0, 3.1, 6.2] : [-0.24, 0.24]) g.box(0.07, 0.41, 0.34, { at: [x, 0.205, 0], c: 0x6a4a30 }); });
  if ((st === 'g3_return' || st === 'g3_feast' || (st === 'g4_cup' && !c.dawn)) && c.tb) for (const k of ['j', 'h', 'e']) if (c.tb[k]) { const T0 = TAB8[k]; list.push({ mesh: tbl(k), m: mat('tab8' + k, T0.x, hAt(T0.x, T0.z), T0.z, 0), outline: true }); const q = k === 'h' ? [T0.x, T0.z + 1.06] : k === 'e' ? [T0.x + 0.86, T0.z] : [T0.x, T0.z - 0.94]; list.push({ mesh: sts(k), m: mat('seat8' + k, q[0], hAt(q[0], q[1]), q[1], k === 'e' ? Math.PI / 2 : 0), outline: true }); }
  if (S.q.c8carry && TAB8[S.q.c8carry] && st === 'g3_return') { const k = S.q.c8carry; list.push({ mesh: tbl(k), m: mat('tab8c', P.x, P.y + 2.02, P.z, P.face + (k === 'e' ? Math.PI / 2 : 0), Math.PI, 0, k === 'h' ? 0.16 : 0.8, 0.5, 0.8), outline: true }); } /* (upside down on his head; the long one is shown folded short) */
  if (st === 'g3_return' && c.met) { const left = ['j', 'h', 'e'].filter(k => !(c.tb || {})[k] && S.q.c8carry !== k); left.forEach((k, i) => list.push({ mesh: tbl(k), m: mat('tab8s' + i, STACK8[0] + i * 0.15, hAt(STACK8[0], STACK8[1]) + i * 0.08, STACK8[1] + i * 0.1, 0.3, 0, 0, k === 'h' ? 0.16 : 0.8, 0.9, 0.8), outline: true })); } /* (the tables waiting by the house wall) */
  if ((st === 'g3_feast' && c.serve) || (st === 'g4_cup' && !c.dawn)) { const dish = mk('dish8', g => { g.cyl(0.13, 0.1, 0.05, 10, { at: [0, 0.025, 0], c: 0xc8a070 }); g.sph(0.07, 6, 4, { at: [0, 0.07, 0], s: [1, 0.5, 1], c: 0xb86a3a }); g.lathe([[0.022, 0], [0.036, 0.02], [0.04, 0.085]], 9, { at: [-0.2, 0, -0.1], c: 0x8fb0a8 }); });
    if (GG.Cine.on) for (const id of [...BRO11, 'steward2', 'hero']) { const n = id === 'hero' ? P : G.npc(id), q = n && (n === P ? P.cpose && P.cpose.k === 'stoolEat' && 'eat' : n.sit && !n.emote && n.act), w = q && n.vis !== false && n.rig && n.rig.world; if (!w || q !== 'eat' && q !== 'drink') continue; const M = RT['in8' + id] || (RT['in8' + id] = GG.m4()); if (q === 'eat') M.set(w[B.handR]); else GG.m4mul(M, w[B.handR], FLIP8); list.push({ mesh: G.propMesh(q === 'eat' ? 'bread' : 'bowl'), m: M, outline: false }); } /* (bread in the hand that eats, a bowl in the hand that drinks) */
    const put = (key, x, z) => list.push({ mesh: dish, m: mat(key, x, hAt(x, z) + TH, z, 0), outline: false }), hr = P.rig && P.rig.world;
    if (RT.give8 && hr && GG.Cine.on) { const L = hr[B.handL], R = hr[B.handR]; list.push({ mesh: dish, m: mat('dish8j', (L[12] + R[12]) / 2, (L[13] + R[13]) / 2, (L[14] + R[14]) / 2, 0), outline: true }); } else put('dish8j', TAB8.j.x, TAB8.j.z); put('dish8e0', TAB8.e.x, TAB8.e.z - 0.6); put('dish8e1', TAB8.e.x, TAB8.e.z + 0.6);
    for (let i = 0; i < 11; i++) { const [x] = SEAT8(i), n = i === 10 && c.portion ? 5 : 1; for (let k = 0; k < n; k++) put('dish8b' + i + '_' + k, x + (k ? ((k % 2) ? -1 : 1) * Math.ceil(k / 2) * 0.24 : 0), TAB8.h.z + (k ? 0.18 : 0)); } }
  if(st==='g4_cup'&&GG.Cine.on)silverFind8(list,G);
  if (RT.gift8 && GG.Cine.on) { /* the folded clothes lie on his two hands, then on his brother's */ const [id, k] = RT.gift8, n = G.npc(id), u = clamp(((P.cpose && P.cpose.t) || 0) / 6.6, 0, 1), e = sst(.47, .6, u), A = P.rig && P.rig.world, D = n && n.rig && n.rig.world;
    if (A && D) { const c = (w, i) => (w[B.handL][i] + w[B.handR][i]) / 2, m = mk('gift8' + k, g => { for (let i = 0; i < k; i++) { const c0 = [0xf1ead8, 0xdfe6ea, 0xefe2c4, 0xe6dbe8, 0xf4efe2][i]; g.box(.36 - i * .006, .042, .25, { at: [0, .03 + i * .046, 0], c: c0, j: .02 }); g.box(.05, .045, .256, { at: [.09, .03 + i * .046, 0], c: 0x2f6f8f }); } if (k > 1) { g.sph(.075, 12, 8, { at: [-.05, .05 + k * .046 + .03, .02], s: [1, .8, 1], c: 0x8a6440 }); g.cyl(.02, .034, .05, 8, { at: [-.05, .05 + k * .046 + .1, .02], c: 0x6e4e30 }); } });
      list.push({ mesh: m, m: mat('gift8', lerp(c(A, 12), c(D, 12), e), lerp(c(A, 13), c(D, 13), e) + .03, lerp(c(A, 14), c(D, 14), e), P.face), outline: true }); } }
  if (st === 'g4_cup' && !c.dawn) { const sack = mk('sack8', g => { g.sph(0.3, 7, 5, { at: [0, 0.32, 0], s: [1, 1.25, 0.9], c: 0xc8b088 }); g.cyl(0.1, 0.14, 0.12, 6, { at: [0, 0.7, 0], c: 0xa8906a }); });
    for (let i = 0; i < 11; i++) { if (i === 10 && GG.Cine.on && GG.Cine.shots[GG.Cine.i]?.put) continue; const x = HX8 - 8 + i * 0.7, z = HZ8 - 3.6; list.push({ mesh: sack, m: mat('sack8_' + i, x, hAt(x, z), z, i * 0.7), outline: true }); } }
  if (st === 'g6_wagons' || RT.wag8T) { const wag = mk('wag8', g => { g.box(1.6, 0.12, 2.6, { at: [0, 0.78, 0], c: 0x8a6a44 }); for (const sx of [-1, 1]) g.box(0.06, 0.36, 2.6, { at: [sx * 0.8, 1.0, 0], c: 0x7a5a38 }); g.box(1.6, 0.36, 0.06, { at: [0, 1.0, -1.3], c: 0x7a5a38 });
      for (const sx of [-1, 1]) { g.cyl(0.42, 0.42, 0.08, 12, { at: [sx * 0.88, 0.42, -0.6], rz: Math.PI / 2, c: 0x5a4028 }); g.cyl(0.08, 0.08, 0.12, 6, { at: [sx * 0.9, 0.42, -0.6], rz: Math.PI / 2, c: 0x3a2818 }); } g.cyl(0.04, 0.05, 2.2, 5, { at: [0, 0.6, 2.1], rx: Math.PI / 2 - 0.15, c: 0x6a4a30 }); });
    if (st === 'g6_wagons') WAG8.forEach(([x, z], i) => list.push({ mesh: wag, m: mat('wag8_' + i, x, hAt(x, z), z, 0), outline: true }));
    if (RT.wag8T) { const [x, z] = RT.wag8T; list.push({ mesh: wag, m: mat('wag8_t', x, hAt(x, z), z, -2.2), outline: true });
      const sn = Math.sin(-2.2), cs = Math.cos(-2.2), y = hAt(x, z), at = (u, v) => [x + sn * u + cs * v, z + cs * u - sn * v], q = RT.wag8Q || (RT.wag8Q = { x, z, a: 0 }), go = Math.hypot(x - q.x, z - q.z); if (go < 1) q.a += go / 0.42; q.x = x; q.z = z;
      const rib = mk('wag8rib', g => { g.box(0.03, 0.8, 0.1, { c: 0x8a6a44 }); g.box(0.032, 0.1, 0.8, { c: 0x8a6a44 }); g.box(0.05, 0.16, 0.16, { c: 0x3a2818 }); }); for (const d of [-1, 1]) { const [a, b] = at(-0.6, d * 0.935); list.push({ mesh: rib, m: mat('wag8r' + d, a, y + 0.42, b, -2.2, q.a), outline: false }); } /* the boards across the wheel show that it turns */
      if (Gm().npc('oxw8_0')) { const [a, b] = at(3.72, 0); list.push({ mesh: mk('wag8yoke', g => { const W = 0x7a5836; g.box(1.5, 0.1, 0.11, { at: [0, 1.24, 0], c: W }); for (const d of [-0.48, 0.48]) for (const e of [-0.2, 0.2]) g.cyl(0.022, 0.022, 0.5, 5, { at: [d + e, 1.01, 0], c: 0x5a4028 }); g.cyl(0.035, 0.04, 0.86, 5, { at: [0, 0.99, -0.34], rx: 0.95, c: 0x6a4a30 }); g.box(0.16, 0.07, 0.15, { at: [0, 1.21, -0.02], c: 0xa89468 }); }), m: mat('wag8y', a, hAt(a, b), b, -2.2), outline: true }); } } }

}
function ch8Build(W, P) { try { /* the inner room (창 43:30): a curtained chamber east of the vizier's house, open toward the courtyard, with a basin to wash in */ const [rx, rz] = ROOM8;
  P((g, M) => { const POST = 0x8a6a48, LIN = 0xe8dcc0, TR = 0x2f6f8f; for (const [x, z] of [[-1.5, -1.5], [1.5, -1.5], [-1.5, 1.5], [1.5, 1.5]]) g.box(0.14, 2.5, 0.14, { m: M, at: [x, 1.25, z], c: POST }); g.box(3.3, 0.12, 3.3, { m: M, at: [0, 2.56, 0], c: LIN });
    g.box(3.1, 2.3, 0.04, { m: M, at: [0, 1.2, -1.5], c: LIN, j: 0.02 }); g.box(3.1, 2.3, 0.04, { m: M, at: [0, 1.2, 1.5], c: LIN, j: 0.02 }); g.box(0.04, 2.3, 3.1, { m: M, at: [1.5, 1.2, 0], c: LIN, j: 0.02 }); g.box(3.3, 0.14, 0.06, { m: M, at: [0, 2.42, -1.52], c: TR }); g.box(3.3, 0.14, 0.06, { m: M, at: [0, 2.42, 1.52], c: TR });
    g.box(2.6, 0.02, 2.4, { m: M, at: [0, 0.01, 0], c: 0x8a3a3a, j: 0 }); g.cyl(0.2, 0.24, 0.62, 10, { m: M, at: [0.85, 0.31, 0], c: 0x9a8e7e }); g.lathe([[0.2, 0.62], [0.32, 0.74], [0.36, 0.8]], 14, { m: M, at: [0.85, 0, 0], c: 0xb5673a }); g.lathe([[0.3, 0.8], [0.2, 0.66]], 14, { m: M, at: [0.85, 0, 0], c: 0x7a4a2a }); g.cyl(0.26, 0.26, 0.01, 12, { m: M, at: [0.85, 0.72, 0], c: 0x5f9cc4, j: 0 }); }, rx, rz, { keep: 1, col: null }); for (const [x, z, w, d] of [[0, -1.5, 3.2, 0.14], [0, 1.5, 3.2, 0.14], [1.5, 0, 0.14, 3.2]]) W.addCol({ x: rx + x, z: rz + z, w, d, h: 2.4, cam: false }); W.addCol({ x: rx + 0.85, z: rz, r: 0.32, h: 0.8, cam: false }); /* the hangings and the basin */ } catch (e) { console.warn('ch8Build', e); } }

// ------------------------------------------------------------------ put the steps in order (the old keys stay: old saves land in them)
for (const sp of specials) if (/^g_(dish|seat|portion|grain|goods)$/.test(sp.id)) sp.on = () => false; /* (the old feast and wagon buttons) */
{ const keys = Object.keys(steps), cut = keys.indexOf('g3_feast'), tail = keys.slice(cut).map(k => [k, steps[k]]); for (const [k] of tail) delete steps[k];
  steps.g3_return = S8.g3_return; steps.g3_feast = S8.g3_feast; steps.g4_cup = S8.g4_cup;
  steps.g5_reveal = Object.assign(tail.find(q => q[0] === 'g5_reveal')[1], { done(S, G, next) { cinIAmJoseph(S, G, next); } });
  steps.g6_palace = S8.g6_palace; steps.g6_wagons = S8.g6_wagons; steps.g7_goshen = S8.g7_goshen; steps.g8_pharaoh = S8.g8_pharaoh; steps.g9_land = S8.g9_land; steps.g10_famine = S8.g10_famine;
  for (const [k, v] of tail) if (!steps[k]) steps[k] = v;
  ORDER = Object.keys(steps); }
steps.g5_reveal.next = 'g6_palace'; steps.g1_spy.next = 'g3_return';
Object.assign(steps.g2_simeon, { enter(S, G) { hide(['simeon']); setTimeout(() => cinJudahPledge(S, G, () => G.go('g3_return')), 80); } });
