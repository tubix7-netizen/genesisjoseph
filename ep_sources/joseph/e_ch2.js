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

/* the servants' supper: they sit on the ground round one basket before the quarters, Ameni breaks the bread and it goes from his hand into Joseph's (it was a button, a gulp and two lines of text) */
const SUP2 = [-39.4, 54.4], sup2 = { t: 0, a: 1.05 };
const mouth2 = r => GG.Human.pointOn(r, 'c', [-.03, 1.42, .2]), bite2 = (r, t, k) => { const u = (t % 3.4) / 3.4, up = beatWindow(u, .12, .3, .46, .64) * k, m = mouth2(r), q = GG.Human.pointOn(r, 'c', [-.13, 1.06, .27]); bset(r, B.head, .1 + .1 * up + .02 * Math.sin(t * 9) * sst(.5, .6, u) * (1 - sst(.9, 1, u))); handIK(r, 'R', lerp(q[0], m[0], up), lerp(q[1], m[1], up), lerp(q[2], m[2], up), 1); };
addPose('supEat', false, (r, p, t, st) => { MP.sitg(r, p, t, st); bite2(r, t + (st.supK || 0), 1); });
addPose('supGive', false, (r, p, t, st) => { MP.sitg(r, p, t, st); const k = beatWindow(sup2.t, 1.2, 2.3, 3.5, 4.4), q = GG.Human.pointOn(r, 'c', [lerp(.12, .36, k), 1.1, lerp(.28, .46, k)]); bset(r, B.chest, .1 * k, .3 * k); bset(r, B.head, .1, .45 * beatWindow(sup2.t, .8, 1.5, 4, 5)); handIK(r, 'L', q[0], q[1], q[2], 1 - sst(4.2, 5, sup2.t)); });
addPose('supTake', false, (r, p, t, st) => { MP.sitg(r, p, t, st); const k = beatWindow(sup2.t, 1.7, 2.7, 3.2, 4.2); if (sup2.t > 4.3) { bite2(r, sup2.t - 4.3, 1); return; } const q = GG.Human.pointOn(r, 'c', [lerp(-.13, -.36, k), lerp(1.06, 1.1, k), lerp(.27, .46, k)]); bset(r, B.chest, .08 * k, -.26 * k); bset(r, B.head, .08, -.5 * beatWindow(sup2.t, .9, 1.7, 3.5, 4.3)); handIK(r, 'R', q[0], q[1], q[2], sst(1.4, 2, sup2.t)); });
function cinSupper2(S, G, next) { const [cx, cz] = SUP2, h = hAt(cx, cz), P = G.P, R = .98, keep = [], seat = i => { const a = sup2.a + [0, 1.57, -1.3, 2.88][i]; return [cx + Math.sin(a) * R, cz + Math.cos(a) * R, a + Math.PI]; }, was = [P.x, P.z, P.face];
  const down = () => { sup2.t = 0; sup2.on = 1; const J = seat(0); G.teleport(J[0], J[1], J[2]); cpose('supTake', 0, true); ['ameni', 'gardener', 'cook'].forEach((id, i) => { const n = G.npc(id); if (!n) return; keep.push([id, n.x, n.z, n.face, n.act, n.sit]); const q = seat(i + 1); place(id, q[0], q[1], q[2], { act: i ? 'supEat' : 'supGive', vis: true }); n.atWork = true; if (n.st) n.st.supK = i * 1.3; }); };
  const up = () => { sup2.on = 0; cpose(null); for (const [id, x, z, f, act, sit] of keep) { const n = G.npc(id); if (!n) continue; n.atWork = false; n.act = act; if (id === 'ameni') place(id, -41.6, 52.4, -1.9); else place(id, x, z, f, { act, sit }); } G.teleport(was[0], was[1], was[2]); };
  const J = seat(0), a = sup2.a, side = a - .75, clock = t0 => t => { sup2.t = t0 + t; };
  cine([{ cut: true, fn: down, each: clock(0), keepFrame: true, cam: [cx + Math.sin(a + 3.92) * 5.3, h + 1.95, cz + Math.cos(a + 3.92) * 5.3], cam2: [cx + Math.sin(a + 3.92) * 4.8, h + 1.7, cz + Math.cos(a + 3.92) * 4.8], look: [cx + Math.sin(a + .78) * .3, h + .66, cz + Math.cos(a + .78) * .3], fov: .88, dur: 5, t: '종들이 둘러앉아 보리빵과 양파를 나눠 먹었습니다.' },
    { fn: () => G.sfx('eat'), each: clock(5), keepFrame: true, cam: [J[0] - Math.sin(a) * 1.7 + Math.cos(a) * .5, h + 1.0, J[1] - Math.cos(a) * 1.7 - Math.sin(a) * .5], cam2: [J[0] - Math.sin(a) * 1.5 + Math.cos(a) * .42, h + .95, J[1] - Math.cos(a) * 1.5 - Math.sin(a) * .42], look: [J[0], h + .74, J[1]], fov: .7, dur: 4.6, t: '요셉에게도 한 조각이 돌아왔습니다.', fadeOut: .6 }], () => { up(); next(); }); }
function sup2Dyn(list) { if (!sup2.on || !GG.Cine.on) return; const G = Gm(), P = G.P, h = hAt(SUP2[0], SUP2[1]), W = n => n && n.rig && n.rig.world, A = W(G.npc('ameni')), J = W(P), loaf = (k, w, b) => { const M = RT['sup' + k] || (RT['sup' + k] = GG.m4()); M.set(w[b]); list.push({ mesh: G.propMesh('bread'), m: M, outline: true }); };
  for (const id of ['gardener', 'cook']) { const w = W(G.npc(id)); if (w) loaf(id, w, B.handR); } if (A && sup2.t < 2.9) loaf('a', A, B.handL); else if (J) loaf('a', J, B.handR);
  list.push({ mesh: mk('supBask', g => { g.lathe([[.001, .015], [.2, .015], [.27, .1], [.285, .13], [.265, .13], [.19, .04], [.001, .035]], 18, { c: (x, y) => Math.floor((y + 1) * 46) % 2 ? 0xb89458 : 0x94703c }); for (let i = 0; i < 5; i++) g.sph(.075, 9, 6, { at: [Math.cos(i * 1.9) * .1, .085 + i * .008, Math.sin(i * 1.9) * .1], s: [1, .5, 1], c: i % 2 ? 0xc8884a : 0xd49a58 }); for (let i = 0; i < 4; i++) { const a = i * 1.5 + .4, x = Math.cos(a) * .37, z = Math.sin(a) * .37; g.sph(.036, 8, 6, { at: [x, .034, z], c: 0xe6d3a2 }); g.cyl(.006, .013, .15, 5, { at: [x + .07 * Math.cos(a + 1), .03, z + .07 * Math.sin(a + 1)], rz: Math.PI / 2, ry: -a - 1, c: 0x7f9a4a }); } }), m: mat('supBask', SUP2[0], h + .01, SUP2[1], .3), outline: true }); }

// ------------------------------------------------------------------ hands-on things (one menu entry per spot)
GG.Game.CTX.push(function (S) { const G = Gm(), p = G.P; if (!S || G.cineOn || GG.UI.busy() || p.ride) return null; const st = S.step; if (!/^c2_/.test(st)) return null; const c = C2(S), out = [];
  const at = (x, z, r, o) => { const d = Math.hypot(x - p.x, z - p.z); if (d < (r || 2.4)) out.push(Object.assign({ d: d - 0.8, x, z, y: 1, noMagnet: true, story: true }, o)); };
  if (st === 'c2_supper') {
    if (!c.ate) at(-44, 52, 3.4, { label: '보리빵과 양파 받아 먹기', key: 'c2Eat', use: () => {
      if (c.ate || S.step !== 'c2_supper') return;
      c.ate = 1; c.sd0 = S.day;
      GG.UI.quest(); G.save(true); cinSupper2(S, G, () => say([T('숙소 짚자리에서 자요.')]));
    } });
    else if (!(S.day > c.sd0)) at(BED[0], BED[1], 2.6, { label: '숙소 짚자리에서 자기', key: 'c2Sleep1', use: () => sleepHere('요셉은 짚자리에 누워 낯선 하늘의 별을 바라보았습니다. 고향의 별과 같은 별이었습니다.') });
  }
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

/* ③ one full day of work, from daybreak to evening (v48: it was three days with a walk to the bed after each; he sleeps once in this house, on the first night) */
const DAYS = [['마당 쓸기', '숙소 앞마당 세 곳을 쓸어요', ['iin', 'shema']], ['자루 나르기', '대문 앞 곡식 자루를 곳간으로 두 번 날라요', ['seheb', 'irp']], ['빵 굽기', '부엌 화덕에서 요리사 헤누를 도와 종들이 먹을 빵을 구워요 (물 긷기는 첫날에 했어요)', ['ta', 'dab']]]; /* v18.80 not the first day's water again */
const DAYH = [7, 11, 15.5];
function daysCtx(S, c, at) { const G = Gm(), p = G.P, d = c.dd;
  if (c.dayDone) return;
  if (d === 0) C2SPOT.sweep.forEach(([x, z], i) => { if (!c.sw[i]) at(x, z, 2, { label: `빗자루로 마당 쓸기 (${Object.keys(c.sw).length}/3)`, key: 'c2Sw' + i, use: () => { Object.assign(p, { act: 'cr_sweep', actT: 0, actDur: 1.1, actHits: 3, actProp: null, fired: false, actRepeat: false, actFn: () => { G.sfx('rustle'); c.sw[i] = 1; GG.UI.quest(); if (Object.keys(c.sw).length >= 3) setTimeout(() => dayEnd(S), 500); } }); } }); });
  if (d === 1 && GG.Sack) { const K = GG.Sack; /* v59 the sack is taken from where it lies and laid where it belongs (js/sackload.js) */
    if (!c.carry && c.sk < 2) { const s = c.sx ? sx2(c) : sk2('gate', c.sk); at(s.x, s.z, 2.6, Object.assign({ label: `곡식 자루 지기 (${c.sk}/2)`, key: 'c2SackA' }, K.lift(s, { take: () => { c.carry = 1; c.sx = null; GG.UI.quest(); }, done: () => sackOn(S) }))); }
    if (c.carry && p.carry === 'sack') { const s = sk2('store', c.sk); at(s.x, s.z, 2.6, Object.assign({ label: '곳간에 자루 내려놓기', key: 'c2SackB' }, K.drop(s, { done: () => { sackOff(); c.carry = 0; c.sk++; GG.UI.quest(); if (c.sk >= 2) setTimeout(() => dayEnd(S), 900); } }))); } }
  else if (d === 1) { if (!c.carry && c.sk < 2) at(C2SPOT.sackA[0], C2SPOT.sackA[1], 2.6, { label: `곡식 자루 지기 (${c.sk}/2)`, key: 'c2SackA', use: () => { c.carry = 1; p.emote = { k: 'pick', t: 0, dur: 0.9 }; setTimeout(() => sackOn(S), 500); GG.UI.quest(); } });
    if (c.carry) at(C2SPOT.sackB[0], C2SPOT.sackB[1], 2.6, { label: '곳간에 자루 내려놓기', key: 'c2SackB', use: () => { sackOff(); c.carry = 0; c.sk++; p.emote = { k: 'pick', t: 0, dur: 0.7 }; G.sfx('thud', { vol: 0.5 }); GG.UI.quest(); if (c.sk >= 2) dayEnd(S); } }); }
  if (d === 2 && !c.baked) at(-10.6, 43.6, 2.6, { label: '헤누와 화덕에서 빵 굽기', key: 'c2DBake', use: () => GG.UI.minigame('rhythm', { title: '빵 굽기', hint: '동그라미가 금에 닿을 때 반죽을 화덕 벽에 철썩 붙였다가 떼어 내요.', need: 5 }, ok => { if (!ok) { GG.UI.toast('빵이 조금 탔어요 · 다시 구워요'); return; } c.baked = 1; G.sfx('eat'); GG.Life.bubble('cook', '오, 제법인데! 종들 저녁이 푸짐하겠다.', 3); GG.UI.quest(); dayEnd(S); }) }); } /* v18.80 bread, not water again */
/* v46 the sack is really on his shoulder, the box says where it goes, and he may put it down again */
/* v59 the two sacks of the second day are things in the world: at the gate, on his shoulders, where he laid one down, in the store */
const SACK2 = { gate: [[-0.2, -1.0, 0.3], [0.95, -0.75, -0.3]], store: [[0.2, 0.2, 1.45], [0.25, 0.68, 1.62]] };
const sk2 = (k, i) => { const o = SACK2[k][Math.min(1, i)], A = k === 'gate' ? C2SPOT.sackA : C2SPOT.sackB; return RT['sk2' + k + i] || (RT['sk2' + k + i] = GG.Sack.at(A[0] + o[0], A[1] + o[1], o[2])); };
const sx2 = c => { const k = c.sx.join(); if (!RT.sx2 || RT.sx2.k !== k) RT.sx2 = { k, s: { x: c.sx[0], z: c.sx[1], yaw: c.sx[2], y: c.sx[3] } }; return RT.sx2.s; };
(GG.SACKS = GG.SACKS || []).push(S => { const c = S.q && S.q.c2; if (!c || !GG.Sack || !/^c2_|^f_s(ervant|teward)$/.test(S.step || '')) return null; const L = [], inStore = S.step === 'c2_days' ? (c.dd === 1 ? Math.min(2, c.sk || 0) : c.dd > 1 ? 2 : 0) : between(S, 'c2_days') ? 2 : 0; /* v59 the two sacks he carried in stay in the store on the following days and steps (the count used to be wiped every morning) */ for (let i = 0; i < inStore; i++) L.push(sk2('store', i));
  if (S.step === 'c2_days' && c.dd === 1) { for (let i = (c.sk || 0) + (c.carry ? 1 : 0) + (c.sx ? 1 : 0); i < 2; i++) L.push(sk2('gate', i)); if (c.sx) L.push(sx2(c)); } return L; });
function sackOn(S) { const c = C2(S), G = Gm(), K = GG.Sack; if (S.step !== 'c2_days' || !c.carry || (G.P.carry && G.P.carry !== 'sack')) return; if (GG.Chore && GG.Chore.on && GG.Chore.on.key === 'c2sack' && G.P.carry) return; G.P.carry = 'sack'; G.P.carryArms = false;
  const here = s => { c.carry = 0; c.sx = [+s.x.toFixed(2), +s.z.toFixed(2), +s.yaw.toFixed(2), +s.y.toFixed(2)]; GG.UI.quest(); GG.UI.toast('자루를 내려놓았어요 · 그 자리에서 다시 질 수 있어요'); };
  if (GG.Chore) GG.Chore.set({ key: 'c2sack', item: '곡식 자루', t: `자루를 곳간 안으로 (${c.sk}/2)`, sub: '흰 고리가 있는 곳에서 「곳간에 자루 내려놓기」', quit: '잠시 내려놓기', goal: () => K ? sk2('store', c.sk) : ({ x: C2SPOT.sackB[0], z: C2SPOT.sackB[1] }),
    stop: () => { if (K && G.P.carry === 'sack') { G.useAction(K.dropHere({ done: here })); if (G.P.act === 'sackDown') return; G.P.carry = null; here(K.here()); return; } c.carry = 0; G.P.carry = null; GG.UI.quest(); GG.UI.toast('자루를 내려놓았어요 · 대문 앞 자루 더미에서 다시 질 수 있어요'); } }); }
function sackOff() { Gm().P.carry = null; if (GG.Chore) GG.Chore.end('c2sack'); }
function dayStart(S, re) { const c = C2(S), D = DAYS[c.dd]; if (!D) return; if (re && c.sw) c.carry = 0; /* v59 continuing a saved day: what he already swept, carried, poured and baked stays done (it all used to start over, and the sack he had laid in the store was back at the gate) */ else { c.sw = {}; c.sk = 0; c.carry = 0; c.pour = 0; c.baked = 0; } GG.UI.quest(); S.time = Math.max(S.time, DAYH[c.dd]);
  const am = () => { if (c.dd === 0) amWalk(-34.5, 53, '쓸 때는 바람 부는 쪽에서부터 쓸어라.'); if (c.dd === 1) amWalk(-25.5, 66, '무릎으로 들어라. 허리로 들면 나처럼 된다, 하하.'); if (c.dd === 2) amWalk(-12.2, 45.4, '빵은 화덕 벽에 붙여 굽는단다. 손 데지 마라.'); };
  if (c.dd === 0) { const G = Gm(), h = hAt(-38, 54), A = [-43.6, 53.4], E = [-38.3, 54.4], go = (t0, sp) => t => { const L = Math.hypot(E[0] - A[0], E[1] - A[1]); runHero(G.P, A, E, Math.min(1, (t0 + t) * sp / L), sp); }; /* out of the quarters into the morning yard, Ameni a step ahead */
    cine([{ cut: true, fn: () => { G.teleport(A[0], A[1], 1.37); place('ameni', A[0] - .15, A[1] + .85, 1.37); walkTo('ameni', E[0] + .1, E[1] + .9, 1.08); }, each: go(0, 1.05), fadeIn: 1, keepFrame: true, title: '새벽부터 저녁까지', sub: '보디발의 집', part: 1, cam: [-33.4, h + 1.5, 56.6], cam2: [-34, h + 1.5, 56.4], look: [-42.4, h + 1.3, 53.2], look2: [-39.6, h + 1.25, 53.9], fov: .84, dur: 4.6, t: '이른 아침, 종들의 하루가 시작됩니다.' },
      { each: go(4.6, 1.05), keepFrame: true, cam: [-41.9, h + 1.75, 52.5], cam2: [-41.5, h + 1.85, 52.7], look: [-33.5, h + .95, 57.8], look2: [-32.5, h + 1, 58.3], fov: .9, dur: 6, t: '마당을 쓸고, 자루를 나르고, 빵을 구워요. 아메니가 곁에서 함께해요.' }], am); } else am(); }
function dayEnd(S) { const c = C2(S), D = DAYS[c.dd], d = c.dd; if (c.dayDone) return; D[2].forEach(k => learn(k)); c.dayDone = 1; if (d === 2) S.time = Math.max(S.time, 18.6); GG.UI.quest();
  const L = [[N('ameni', '말도 두 개 배워 두자. 「이 인」은 이리 오라, 「셰마」는 가라는 말이다. 네브가 부르면 빨리 대답해야 한다.'), N('ameni', '자, 해가 떴구나. 대문 앞에 곡식 자루가 왔다. 곳간으로 두 번이면 된다.')], [N('ameni', '「세헤브」는 서둘러라. 네브가 입에 달고 사는 말이지. 「이르프」는 포도주란다.'), N('ameni', '이제 부엌으로 가자. 헤누가 화덕에 불을 넣었을 게다.')],
    [N('ameni', '「타」는 빵, 「데브」는 무화과. 헤누가 빵 사이에 무화과를 넣어 주었구나.'), N('ameni', '…그나저나 이상하구나. 네가 구운 빵은 한 번도 타지 않는구나. 헤누가 눈이 휘둥그레졌다.', '', 'awe'), T('여호와께서 요셉과 함께하시므로 그가 형통한 자가 되어 그 주인 애굽 사람의 집에 있으니', '창세기 39:2'), N('ameni', '이제 나보다 빠르구나. 늙은이는 구경이나 해야겠다.', '', 'laugh')]][d];
  say(L, () => dayNext(S, c)); }
function dayNext(S, c) { if (!c.dayDone || S.step !== 'c2_days') return; c.dd++; c.dayDone = 0; GG.UI.quest(); if (c.dd >= 3) Gm().checkStep(); else dayStart(S); }
/* (a save made while the words were being said, or in the old way before going to bed, goes on from here) */
let dayWait = 0; function daysTick(S, c) { if (c.dd === 1 && c.carry && !Gm().P.carry && !Gm().P.emote && !GG.UI.busy()) sackOn(S); if (!c.dayDone || GG.UI.busy() || GG.Cine.on) { dayWait = 0; return; } const n = performance.now(); if (!dayWait) dayWait = n; else if (n - dayWait > 1500) { dayWait = 0; dayNext(S, c); } }

/* ⑧ the three seasons (years go by) */
const SEAS = [['아케트 · 범람의 철', '한 해가 지나', '나일 강물이 넘쳐 밭이 물에 잠겼습니다. 무너진 담을 흙벽돌로 고치고, 곡식을 높은 선반으로 옮겨요.'], ['페레트 · 씨뿌림의 철', '또 해가 바뀌어', '물이 빠진 검은 땅에 씨를 뿌리는 철입니다. 일꾼들에게 씨앗을 나누고, 소에 쟁기를 매요.'], ['셰무 · 거둠의 철', '여러 해가 흘러', '곡식이 누렇게 익었습니다. 거둔 곡식을 세어 장부에 적어요.']];
function seasonCtx(S, c, at) { const G = Gm(), p = G.P, se = c.se, t = c.st || (c.st = {});
  if (se === 0) { if (!t.brick) at(C2SPOT.brick[0], C2SPOT.brick[1], 3, { label: '일꾼들과 흙벽돌 찍기', key: 'c2Brick', use: () => GG.UI.minigame('count', { title: '흙벽돌 찍기', hint: '진흙을 틀에 꾹꾹 눌러 담아요.', need: 6, btn: '꾹!', onPress: () => G.sfx('thud', { pitch: 1.3, vol: 0.4 }) }, ok => { if (!ok) return; t.brick = 1; GG.UI.quest(); seasonCheck(S); }) });
    if (!t.lift) at(SPOTS.store[0], SPOTS.store[1], 3, { label: '곡식 자루 높은 선반으로 옮기기', key: 'c2Lift', use: () => { t.lift = 1; p.emote = { k: 'pick', t: 0, dur: 1.4 }; GG.UI.quest(); seasonCheck(S); } }); }
  if (se === 1) { if (!t.seed) at(C2SPOT.seed[0], C2SPOT.seed[1], 3.4, { label: '일꾼들에게 씨앗 자루 나눠 주기', key: 'c2Seed', use: () => { t.seed = 1; p.emote = { k: 'present', t: 0, dur: 1.4 }; GG.UI.quest(); say([N('gardener', '총무님이 나눠 주시는 씨앗은 싹이 잘 나요. 다들 그렇게 말해요.', '', 'happy')], () => seasonCheck(S)); } });
    if (!t.plough) at(C2SPOT.plough[0], C2SPOT.plough[1], 3, { label: '소에 쟁기 매기', key: 'c2Plough', use: () => GG.UI.minigame('push', { title: '멍에 매기', hint: '꾹 눌러 끈을 당겨요. 소가 놀라지 않게 천천히.', btn: '당기기' }, ok => { if (!ok) return; t.plough = 1; G.sfx('moo'); GG.UI.quest(); seasonCheck(S); }) }); }
  if (se === 2 && !t.count) at(SPOTS.store[0], SPOTS.store[1], 3, { label: '거둔 곡식 세어 장부에 적기', key: 'c2Count', use: () => { t.count = 1; p.emote = { k: 'tally', t: 0, dur: 1.8 }; GG.UI.quest(); say([N('scribe', '…한 번에 딱 맞는구먼! 자네가 쓴 장부는 고칠 데가 없어.', '', 'happy')], () => seasonCheck(S)); } }); }
function seasonStart(S) { const c = C2(S), Q = SEAS[c.se]; c.st = {}; GG.UI.quest(); narr([{ kick: `보디발의 집 · ${Q[1]}`, title: Q[0], t: Q[2], ref: '' }]); }
function seasonCheck(S) { const c = C2(S), t = c.st, done = c.se === 0 ? t.brick && t.lift : c.se === 1 ? t.seed && t.plough : !!t.count; if (!done) return;
  const B = [[N('neb', '이웃 집들은 물에 담이 무너졌다는데, 우리 집은 멀쩡하구먼. …총무 덕일세.', '', 'tender'), T('그 주인이 여호와께서 그와 함께하심을 보며, 또 여호와께서 그의 범사에 형통케 하심을 보았더라.', '창세기 39:3')],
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
  P('ditch', SPOTS.canal[0], SPOTS.canal[1] + 3.35, { args: [11, 1.5] });
  // A clear kneeling space between the water jars and the pen.
  const [bx,bz]=C2SPOT.brick;
  P('bales', bx+1.34, bz-2.27, { ry: 0.34 });
  P('woodStack', bx-2.76, bz+1.13, { ry: 0.32 });
  P('pots', bx-2.65, bz-1.34, { ry: 0.49, col:{w:1.58,d:.77,h:.82,a:.49} });
  P((g,M)=>brickRows5(g,M,3,3),bx-1.91,bz-.28,{col:null});
  for (const [dx, dz] of [[0, 0], [1.2, 0.6], [-1.1, 0.7], [0.4, -1]]) P('herbBush', C2SPOT.herb[0] + dx, C2SPOT.herb[1] + dz, { s: 0.8, keep: 1 }); /* the herb bed in the garden */
} catch (e) { console.error('ch2Build', e); } }
// ------------------------------------------------------------------ v46 at his master's side
const SUP = { table: [-29.25, 39.9], lamp: [-26.7, 39.7], topY: 0.63, wickY: 1.47 }; /* v58u 주인 곁의 작은 상과 등잔대: 상은 상 위에 놓고, 불은 진짜 등잔에 붙여요 (시중 드는 동안에만 있어요) */
const SERVE = [[-38, 58.8, '손 씻을 물 긷기'], [-28, 41.2, '주인의 손에 물 부어 드리기'], [-10.6, 44, '헤누에게서 저녁상 받기'], [SUP.table[0], SUP.table[1] + 0.8, '저녁상 내려 드리기'], [SUP.lamp[0], SUP.lamp[1] + 0.66, '등불 켜기']];
/* 설 자리: 눌렀을 때 그 자리에서 허공에 손짓하지 않고, 마지막 한두 걸음을 걸어 그 앞에 마주 서요 (?feel=0 이면 예전처럼 그 자리에서) */
function servePost(i) { if (/[?&]feel=0\b/.test(location.search)) return null; const G = Gm(); if (i === 1) { const m = G.npc('potiphar'); return m && m.vis ? { x: m.x + Math.sin(m.face) * 1.02, z: m.z + Math.cos(m.face) * 1.02, face: m.face + Math.PI } : null; }
  if (i === 2) { const m = G.npc('cook'); return m && m.vis ? { at: [m.x, m.z], approach: 0.95 } : null; } /* (헤누는 조리대 뒤에 서 있어요: 지금 오는 쪽에서 한 팔 거리로 마주 서요) */
  if (i === 3) return { x: SUP.table[0], z: SUP.table[1] + 0.62, face: Math.PI }; if (i === 4) return { x: SUP.lamp[0], z: SUP.lamp[1] + 0.66, face: Math.PI }; return null; }
function serveTick(S) { try { if (!S) return; const G = Gm(), p = G.P, E = G.ENT, on = S.step === 'c2_serve', st = serveTick; if (!on && !st.on) return;
  if (on && !(st.on && E.dyn.indexOf(st.tb) >= 0)) { G.removeDyn('c2supT'); G.removeDyn('c2supL'); st.tb = G.addDyn('c2supT', (g, M) => ENVX.tableEg(g, M), SUP.table[0], SUP.table[1], 0, { s: 0.75 }); G.addDyn('c2supL', (g, M) => ENVX.lampStand(g, M), SUP.lamp[0], SUP.lamp[1], 0); st.on = 1; st.tray = null; if ((C2(S).sv || 0) >= 4) serveTray(S, 2); }
  if (!on && (Math.hypot(p.x - SUP.table[0], p.z - SUP.table[1]) > 30 || /^c2_(tempt|flee)|^c[3-9]|^g|^f_years/.test(S.step))) { G.removeDyn('c2supT'); G.removeDyn('c2supL'); G.removeDyn('c2supB'); st.on = 0; st.tray = null; const W = G.W(); if (W._lamps) W._lamps = W._lamps.filter(l => !(l[0] === SUP.lamp[0] && l[2] === SUP.lamp[1])); /* (등잔대와 함께 그 불빛도) */ return; }
  const t = st.tray, e = p.emote; if (t && t.hand) { /* 손에 든 동안은 두 손 사이에, 놓은 뒤에는 상 위에 그대로 */ const k = e && e.k === t.hand ? e.t / (e.dur || 1) : 2, w = p.rig && p.rig.world;
    if (t.hand === 'setDown' && k > 0.7) serveTray(S, 2); else if (t.hand === 'takeTray' && (k > 0.72 || p.carry)) { G.removeDyn('c2supB'); st.tray = null; }
    else if (w) { const a = w[HBI.handL], b = w[HBI.handR]; m4trs(t.d.m, (a[12] + b[12]) / 2, (a[13] + b[13]) / 2 - 0.1, (a[14] + b[14]) / 2, p.face); } } } catch (er) { } }
function serveTray(S, mode, hand) { const G = Gm(), st = serveTick; try { G.removeDyn('c2supB'); const mesh = GG.Grasp && GG.Grasp.mesh && GG.Grasp.mesh('basket'); if (!mesh) return; const y = hAt(SUP.table[0], SUP.table[1]) + SUP.topY, d = { key: 'c2supB', mesh, outline: true, m: m4trs(m4(), SUP.table[0], mode === 2 ? y : -99, SUP.table[1], 0.4) }; G.ENT.dyn.push(d); st.tray = mode === 2 ? { d } : { d, hand }; } catch (er) { } }
function serveCarry(S) { const G = Gm(), i = C2(S).sv; if (i !== 1 && i !== 3) return; /* (called a moment later: the errand may be over by then) */ G.P.carry = i === 1 ? 'jar' : 'basket'; G.P.carryArms = i === 1; if (GG.Chore) GG.Chore.set({ key: 'c2serve', item: i === 1 ? '물 항아리' : '저녁상', t: i === 1 ? '물을 안채의 주인께' : '저녁상을 안채의 주인께', sub: '화살표가 가리키는 안채로 가요', goal: () => ({ x: SERVE[i][0], z: SERVE[i][1] }) }); }
GG.Game.CTX.push(function (S) { const G = Gm(), p = G.P; if (!S || S.step !== 'c2_serve' || G.cineOn || GG.UI.busy() || p.act) return null; const c = C2(S), i = c.sv || 0, q = SERVE[i]; if (!q || serveTick.lit) return null; const d = Math.hypot(q[0] - p.x, q[1] - p.z); if (d > 3) return null; const post = servePost(i);
  return [Object.assign({ d: d - 2, label: q[2], x: q[0], z: q[1], y: 1, key: 'c2Sv' + i, noMagnet: true, story: true }, post ? post.at ? { x: post.at[0], z: post.at[1], approach: post.approach } : { post, approach: 1, far: '조금 더 가까이 다가가요' } : null, { use: () => { if (i === 1 && post && GG.Fit && !GG.Fit.off) { /* 항아리를 든 채 기울여 부어요: 물줄기는 주인의 손 위로 */ if (GG.Chore) GG.Chore.end('c2serve'); c.sv = 2; p.carryTilt = 0; act('pourOut', 2.6); /* (든 채로는 몸짓(emote)이 멎어요: 일(act)로 해요) */ G.sfx('pour'); const m = G.npc('potiphar'); for (const ms of [650, 950, 1250, 1550]) setTimeout(() => { try { if (p.act === 'pourOut') G.FX.burst(p.x + Math.sin(p.face) * 0.62, p.y + 0.86, p.z + Math.cos(p.face) * 0.62, 5, { c: [0.62, 0.8, 0.95], sp: 0.25, up: -0.4, size: 0.035 }); } catch (er) { } }, ms); if (m) m.emote = { k: 'offer', t: 0, dur: 2.6 }; say([T('주인이 두 손을 내밀었습니다. 요셉은 물줄기가 끊기지 않게 천천히 부었습니다.')]); GG.UI.quest(); setTimeout(() => G.checkStep(), 1500); return; } if (i === 4 && post) { /* 불이 붙는 것을 본 다음에 하루가 저물어요 */ serveTick.lit = 1; p.emote = { k: 'lightLamp', t: 0, dur: 1.8, y: SUP.wickY }; G.sfx('fire', { vol: 0.5 }); setTimeout(() => { try { const W = G.W(); (W._lamps = W._lamps || []).push([SUP.lamp[0], hAt(SUP.lamp[0], SUP.lamp[1]) + 1.72, SUP.lamp[1], 6.5, 1]); } catch (er) { } }, 1000); setTimeout(() => { serveTick.lit = 0; if (S.step !== 'c2_serve' || (c.sv || 0) !== 4) return; c.sv = 5; GG.UI.quest(); G.checkStep(); }, 1900); return; } p.carry = null; if (GG.Chore) GG.Chore.end('c2serve'); c.sv = i + 1;
    if (i === 0) { p.emote = { k: 'gather', t: 0, dur: 1.4 }; G.sfx('pour'); setTimeout(() => serveCarry(S), 900); } if (i === 1) { p.emote = { k: 'handOver', t: 0, dur: 2 }; G.sfx('pour'); say([T('주인이 두 손을 내밀었습니다. 요셉은 물줄기가 끊기지 않게 천천히 부었습니다.')]); }
    if (i === 2) { p.emote = { k: 'takeTray', t: 0, dur: 1 }; if (post) serveTray(S, 1, 'takeTray'); setTimeout(() => serveCarry(S), 700); GG.Life.bubble('cook', '뜨거우니 조심해라. 무화과는 제일 위에 두었다.', 3); } if (i === 3) { p.emote = { k: 'setDown', t: 0, dur: 1.3, y: post ? SUP.topY + 0.1 : 0 }; if (post) serveTray(S, 1, 'setDown'); G.sfx('gather'); S.time = Math.max(S.time, Math.floor(S.time / 24) * 24 + 19); say([T('해가 기울어 안채가 어둑해졌습니다. 등불을 켤 때예요.')]); }
    if (i === 4) { p.emote = { k: 'lightLamp', t: 0, dur: 1.8 }; G.sfx('fire', { vol: 0.5 }); } GG.UI.quest(); setTimeout(() => G.checkStep(), 1500); } })]; });
function cinTrust(S, G, next) { const hx = -28, hz = 41.6, hh = hAt(hx, hz); fade(() => { place('potiphar', -28, 39.4, 0, { sit: true }); G.teleport(-28, 42.6, Math.PI); S.time = GG.Game.clockTo(S, 9, 0); }, () => cine([
    { inside:true,keepFrame:true,fadeIn:.55,
      cam:[hx+1.428,hh+1.818,hz+3.475],cam2:[hx+1.276,hh+1.597,hz+3.219],
      look:[hx,hh+.957,hz-.169],fov:.887,dur:6.5, music: 'j_house', t: '아침마다 물을 긷고, 저녁마다 등불을 켰습니다. 그렇게 여러 날이 지났습니다.' },
    { shot: { type: 'MS', a: 'potiphar', b: 'hero' }, dur: 5, t: '요셉이 그 주인에게 은혜를 입어 섬기매', ref: '창세기 39:4' },
    { fn: () => cpose('bow', 4), shot: { type: 'MS', a: 'hero', b: 'potiphar', move: 'pushIn' }, dur: 6.5, t: '그가 요셉으로 가정 총무를 삼고 자기 소유를 다 그 손에 위임하니', ref: '창세기 39:4' },
    { fn: () => { cpose(null); G.setOutfit('josephSteward'); G.sfx('fanfare', { vol: 0.5 }); }, cam: [hx - 2.2, hh + 1.5, hz - 1.2], cam2: [hx - 1.5, hh + 1.5, hz - 0.6], look: [hx, hh + 1.3, hz + 1], dur: 4.5, fov: 0.62 } ], next)); }
// ------------------------------------------------------------------ the new steps
const CH2 = {
  c2_tour: { ch: 3, obj: S => C2(S).tour < TOUR.length ? '아메니를 따라 집 둘러보기' : '집을 다 둘러보았어요', target: 'npc:ameni', need: ['ameni'],
    list: S => [{ t: `집 둘러보기 (${Math.min(TOUR.length, C2(S).tour)}/${TOUR.length})`, ok: C2(S).tour >= TOUR.length }],
    enter(S, G, re) { const c = C2(S); if (!re) c.tour = 0; c.arrived = -1; c.twait = 0; },
    check: S => C2(S).tour >= TOUR.length, done(S, G, next) { say([N('ameni', '자, 이제 저녁 먹으러 가자. 종들의 저녁은 늦고 짧단다.')], next); }, next: 'c2_supper' },
  c2_supper: { ch: 3, obj: S => C2(S).ate ? '숙소 짚자리에서 자기' : '숙소 앞에서 종들과 저녁 먹기', target: S => C2(S).ate ? { x: BED[0], z: BED[1] } : { x: -44, z: 52 }, need: ['ameni'],
    holdClock: true,
    enter(S) {
      const c = C2(S);
      // newDay saves the morning before advancing the step. Preserve that
      // checkpoint, but return older unfinished saves to the supper table.
      if (c.ate && S.day > c.sd0) return;
      c.sd0 = S.day;
      S.time = 19.2;
      amWalk(-43, 53.4);
    },
    check(S) { const c = C2(S); return !!c.ate && S.day > c.sd0; },
    done(S, G, next) { G.teleport(-45.6, 52.4, 0.4); next(); }, next: 'c2_days' },
  c2_story: { ch: 3, obj: '저녁 · 아메니와 이야기하기', target: 'npc:ameni', need: ['ameni'],
    enter(S, G, re) { if (G.hour() < 19) S.time = GG.Game.clockTo(S, 19.4, 0); amWalk(-43.4, 52.6); },
    talk: { ameni(S, G) { say([N('ameni', '젊을 적에 나는 대상을 따라 가나안을 여러 번 오갔단다. 헤브론 근처 상수리나무 숲도 지나 봤지. 그래서 네 말을 조금 알아.', '', 'tender'),
      T('헤브론이라는 말에 요셉이 고개를 들었습니다.'), N('ameni', '…거기가 네 고향이구나.', '', 'sad'),
      T('요셉은 아무 말도 하지 못하고 불빛만 바라보았습니다.'), N('ameni', '울어도 된다. 여기서는 아무도 안 본다. …내일도 새벽에 깨우마. 이제 자거라.', '', 'tender'), T('숙소 짚자리에서 자요.')], () => G.go('c2_night1')); } } },
  c2_days: { ch: 3, obj: S => { const c = C2(S), D = DAYS[c.dd]; return D ? D[0] : '하루가 저물었어요'; },
    list: S => { const c = C2(S); return [{ t: '마당 쓸기' + (c.dd === 0 && !c.dayDone ? ` (${Object.keys(c.sw || {}).length}/3)` : ''), ok: c.dd > 0 || !!c.dayDone }, { t: '곡식 자루 나르기' + (c.dd === 1 && !c.dayDone ? ` (${c.sk || 0}/2)` : ''), ok: c.dd > 1 || (c.dd === 1 && !!c.dayDone) }, { t: '헤누와 빵 굽기', ok: c.dd > 2 || (c.dd === 2 && !!c.dayDone) }]; }, need: ['ameni'],
    target: S => { const c = C2(S); if (c.dayDone) return null; if (c.dd === 0) { const i = C2SPOT.sweep.findIndex((q, k) => !c.sw[k]); return i >= 0 ? { x: C2SPOT.sweep[i][0], z: C2SPOT.sweep[i][1] } : null; } if (c.dd === 1) return c.carry ? { x: C2SPOT.sackB[0], z: C2SPOT.sackB[1] } : { x: C2SPOT.sackA[0], z: C2SPOT.sackA[1] }; return { x: -10.6, z: 45 }; },
    enter(S, G, re) { const c = C2(S); if (!re) { c.dd = 0; c.dayDone = 0; } if (c.dd < 3 && !c.dayDone) setTimeout(() => dayStart(S, re), re ? 400 : 1200); },
    check: S => C2(S).dd >= 3,
    done(S, G, next) { fade(() => { S.day++; S.time = 7; }, () => narr([{ kick: '보디발의 집', title: '밭으로', t: '여러 날이 그렇게 지났습니다. 어느 새벽, 아메니가 요셉을 깨웠습니다. "오늘은 밭에 나가자. 아마를 거두는 날이다. 세마포를 짜는 그 아마 말이다."', ref: '' }], next)); }, next: 'c2_field' },
  c2_flax2: { ch: 3, obj: S => ['아마 다발 운하 물에 담그기', '이틀을 기다려요', '아마 건져 볕에 널기', '방망이로 아마 두드리기', '세마포가 될 실'][C2(S).fl] || '',
    list: S => { const f = C2(S).fl; return [{ t: '물에 담그기', ok: f >= 1 }, { t: '건져 널기', ok: f >= 3 }, { t: '두드려 섬유 고르기', ok: f >= 4 }]; },
    target: S => { const f = C2(S).fl; return f === 3 ? { x: C2SPOT.rack[0], z: C2SPOT.rack[1] } : { x: SPOTS.canal[0], z: SPOTS.canal[1] }; },
    enter(S, G, re) { if (!re) say([N('ameni', '거둔 아마는 바로 쓰는 게 아니란다. 물에 담갔다가, 말렸다가, 두드려야 실이 나와. 같이 하자.')]); amWalk(SPOTS.canal[0] - 2, SPOTS.canal[1] + 1.5); },
    check: S => C2(S).fl >= 4, next: 'c2_store' },
  /* v46 「요셉이 그 주인에게 은혜를 입어 섬기매」(39:4): he waits on his master before anything is given into his hand */
  c2_serve: { ch: 3, obj: S => ['주인의 손 씻을 물 길어 가기', '주인께 물 부어 드리기', '부엌에서 저녁상 받기', '저녁상 차려 드리기', '안채에 등불 켜기'][C2(S).sv || 0] || '하루가 저물었어요', list: () => [],
    target: S => { const q = SERVE[C2(S).sv || 0]; return q ? { x: q[0], z: q[1] } : null; },
    enter(S, G, re) { stage(S, G); const c = C2(S); if (!re) c.sv = 0; if (c.sv === 1 || c.sv === 3) serveCarry(S); const call = () => say([N('neb', '히브리 종, 이 인. 오늘부터 안채 일을 거들어라. 주인어른 곁의 일이다. 말은 적게, 발은 조용히.')]); if (re) return; if (S.time > 17) fade(() => { S.day += 1; S.time = 16.6; }, call); /* (after the feast it is late at night: the water for his hands is carried on the next afternoon) */ else { S.time = GG.Game.clockTo(S, 16.6, 0); call(); } },
    check: S => (C2(S).sv || 0) >= 5, done(S, G, next) { cinTrust(S, G, next); }, next: 'c2_manage' },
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
  done(S, G, next) { say([N('cook', '물을 한 방울도 안 흘렸네. 저녁때 숙소 앞으로 오너라. 네 몫을 남겨 두마.')], next); }, next: 'c2_supper'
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
  obj: '청지기 네브에게 가기', list: () => [], enter(S, G) { stage(S, G); }, target: 'npc:neb',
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
steps.c2_field.done = (S, G, next) => { G.UI.hint(null); G.P.carry = null; say([N('gardener', '요셉, 이상하지 않아? 네가 거둔 아마는 다른 사람 것보다 두 배나 묵직해.')], () => fade(() => { S.day += 40; S.time = 8; G.teleport(-30, 52, 2.6); }, () => narr([{ kick: '보디발의 집', title: '여러 달이 지나', t: '마당도 부엌도 밭도 이제 눈을 감고 다닐 만큼 익숙해졌습니다. 사람들은 일이 꼬이면 요셉을 먼저 찾았어요.', ref: '' }], next))); };
{ const keys = Object.keys(steps), cut = keys.indexOf('c2_arrive'), tail = keys.slice(cut + 1).map(k => [k, steps[k]]); for (const [k] of tail) delete steps[k];
  steps.c2_tour = CH2.c2_tour;
  for (const [k, v] of tail) { steps[k] = v; if (k === 'c2_work') steps.c2_supper = CH2.c2_supper; if (k === 'c2_banquet') steps.c2_serve = CH2.c2_serve; if (k === 'c2_quiz') steps.c2_story = CH2.c2_story; if (k === 'c2_night1') steps.c2_days = CH2.c2_days; if (k === 'c2_field') steps.c2_flax2 = CH2.c2_flax2; if (k === 'c2_manage') steps.c2_seasons = CH2.c2_seasons; }
  steps.c2_night1.next = 'c2_days'; steps.c2_field.next = 'c2_store'; steps.c2_store.next = 'c2_serve';
  ORDER = Object.keys(steps); }

/* v18.80 the flax field without the same move eight times: pull a few by the roots, bind the bundle, carry it to the canal (the workers pull the rest) */
const FBIND2 = [4, 51], FDROP2 = [1.2, 66.4];
Object.assign(steps.c2_field, { obj: S => { const c = C2(S), n = Math.min(3, S.q.flax || 0); return n < 3 ? `익은 아마를 뿌리째 뽑기 (${n}/3)` : !c.fBind ? '일꾼들과 아마 다발 묶기' : !c.fDrop ? '다발을 지고 운하 곁으로' : !qd(S, 'calf') ? '운하 진흙에 빠진 송아지 구하기' : '보디발의 밭 일'; }, list: S => { const c = C2(S), n = Math.min(3, S.q.flax || 0); return [{ t: `아마를 뿌리째 뽑기 (${n}/3)`, ok: n >= 3 }, { t: '일꾼들과 아마 다발 묶기', ok: !!c.fBind }, { t: '다발을 지고 운하 곁으로', ok: !!c.fDrop }, { t: '진흙에 빠진 송아지 구하기', ok: qd(S, 'calf') }]; },
  target: S => { const c = C2(S); if ((S.q.flax || 0) < 3) return 'field:pflax'; if (!c.fBind) return { x: FBIND2[0], z: FBIND2[1] }; if (!c.fDrop) return { x: FDROP2[0], z: FDROP2[1] }; return !qd(S, 'calf') ? 'spot:canal' : null; },
  check: S => { const c = C2(S); return (S.q.flax || 0) >= 3 && !!c.fBind && !!c.fDrop && qd(S, 'calf'); } });
GG.Game.CTX.push(function (S) { const G = Gm(), p = G.P; if (!S || S.step !== 'c2_field' || G.cineOn || GG.UI.busy()) return null; const c = C2(S), out = []; if (c.fBind && !c.fDrop && !p.carry && !p.act) { p.carry = 'sheaf'; p.carryArms = false; } /* (a save made on the way) */
  const at = (x, z, r, o) => { const d = Math.hypot(x - p.x, z - p.z); if (d < (r || 2.6)) out.push(Object.assign({ d: d - 0.8, x, z, y: 1, noMagnet: true, story: true }, o)); };
  if ((S.q.flax || 0) >= 3 && !c.fBind) at(FBIND2[0], FBIND2[1], 3, { label: '일꾼들과 아마 다발 묶기', key: 'c2FBind', use: () => GG.UI.minigame('count', { title: '다발 묶기', hint: '뽑은 아마를 한 아름 모아 끈으로 세 번 감아 매요.', need: 3, btn: '감기', unit: '번' }, ok => { if (!ok) return; c.fBind = 1; const SW = GG.StayWork; setTimeout(() => { if (S.step === 'c2_field' && !c.fDrop) { p.carry = 'sheaf'; p.carryArms = false; if (SW) SW.take(p.x, p.z, 2.2, 'tie'); } }, 430); /* v62 the very sheaf he bound goes up on his shoulder; the workers' sheaves stand in the pulled field */ if (SW) for (const [dx, dz, f] of [[2.6, 2.4, 0.3], [5.4, 1.2, 1.4], [-3.4, 1.8, 2.2], [7.8, 3.0, 0.8]]) SW.put('tie', 'sheaf', FBIND2[0] + dx, FBIND2[1] + dz, f, 'flax'); if (GG.Chore) GG.Chore.set({ key: 'c2flax', item: '아마 다발', t: '아마 다발을 운하 곁으로', sub: '흰 고리가 있는 곳에서 「아마 다발 내려놓기」', goal: () => ({ x: FDROP2[0], z: FDROP2[1] }) }); p.emote = { k: 'pick', t: 0, dur: 0.9 } /* (not act: that one shows a found thing in the hand) */;
    for (const k in S.plots) if (k.startsWith('pflax:')) S.plots[k] = { s: 3, c: 'flax' }; GG.Game.ENT.plotsDirty = true; /* (the workers pulled the rest: v59 the whole field stays a pulled field, it used to turn back into untouched ground but for his three tiles) */
    GG.UI.quest(); GG.UI.toast('일꾼들이 나머지 아마를 다 뽑았어요 · 다발을 지고 운하 곁으로'); }) });
  if (c.fBind && !c.fDrop) at(FDROP2[0], FDROP2[1], 2.8, { label: '운하 곁에 아마 다발 내려놓기', key: 'c2FDrop', use: () => { c.fDrop = 1; const fx = p.x, fz = p.z, ff = p.face; setTimeout(() => { p.carry = null; if (GG.StayWork) GG.StayWork.put('tie', 'sheaf', fx, fz, ff, 'flax'); }, 480); if (GG.Chore) GG.Chore.end('c2flax'); p.emote = { k: 'setDown', t: 0, dur: 1.1 }; G.sfx('thud', { vol: 0.4 }); GG.UI.quest(); setTimeout(() => GG.Life.bubble('cowboy', '형! 송아지가 진흙에 빠졌어요!', 3.2), 900); } });
  return out.length ? out : null; });
