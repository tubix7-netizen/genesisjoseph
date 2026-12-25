// =================================================================== v50 왕의 옥 · 손으로 사는 나날 (e_prison.js)
/* 「2장에서 하는 게 너무 적다」: the prison had shrunk to one prayer, one talk and films. Now every verse has something to do with his own hands:
   39:20 첫날 밤     감방 살피기 · 창가 기도 · 짚자리
   39:21 이튿날      대야에서 물을 길어 감방마다 · 앓는 노인 돌보기
   39:22 옥중의 제반 사무  떡 바구니 이고 감방마다 · 다툼 말리기 · 짚 갈기
   39:23 불이 난 밤   물을 끼얹고, 감방 문을 열고, 함께 끄기 (달아난 사람은 없다)
   40:4  여러 날      흙 묻은 잔 씻어 드리기 · 떡 · 등잔 · 밤 순찰
   40:23 잊힌 두 해   스며든 강물 퍼내기 · 채소밭 · 노인 배웅 · 벽의 금 · 기도
   No scores, nothing can be failed. The jailer and the two officers say only what Scripture gives them; the nameless prisoners talk. */
const PB = S => { const c = C3(S), p = c.pb || (c.pb = {}); return p[S.step] || (p[S.step] = { i: 0, d: {} }); };
const YARD3 = [[-33.4, -0.6], [-31.6, 1.6], [-28.2, 0.4], [-27.6, 2.6]];
const HOME3 = () => { ['prisA', 'prisB', 'oldP', 'prisD'].forEach((id, i) => { const n = Gm().npc(id); if (n) { place(id, CELL[i][0], CELL[i][1], 0); n.col && (n.col.x = n.x, n.col.z = n.z); } }); };
const near3 = (S, pts, d) => { const p = Gm().P; let b = null, m = 1e9; pts.forEach((q, i) => { if (d && d[i]) return; const r = Math.hypot(q[0] - p.x, q[1] - p.z); if (r < m) { m = r; b = q; } }); return b; };
const barsAll = [0, 1, 2, 3].map(bars3);
const BEAT3 = {
  c3_cell: [
    { o: '창으로 드는 달빛 아래에서 기도하기', at: WIN3, by: S => !!C3(S).prayed },
    { o: '짚자리에 눕기', at: BED3, r: 1.7, l: '짚자리에 눕기', use: (S, G, ok) => prisonSleep('쇠사슬이 차가웠습니다. 요셉은 젖은 짚을 끌어모으고 눈을 감았습니다.', true, ok) }],
  c3_keeper: [
    { o: S => (S.water > 0 ? '감방마다 물 나눠 주기' : '대야에서 물 긷기') + ` (${gave3(S)}/4)`, tgt: S => S.water > 0 ? near3(S, barsAll, S.q.gave) : SPOTS.basin, by: S => gave3(S) >= 4 },
    { o: '앓는 노인 돌보기', at: barsAll[2], l: '노인 돌보기', use: nurse3 }],
  c3_charge: [
    { o: '탁자의 떡 바구니 들기', at: [-33.7, 7], by: S => Gm().P.carry === 'basket' || fed3(S) },
    { o: S => `감방마다 떡 나눠 주기 (${Object.keys(S.q.fed || {}).length}/4)`, tgt: S => Gm().P.carry === 'basket' ? near3(S, barsAll, S.q.fed) : [-33.7, 7], by: fed3 },
    { o: '두 죄수의 다툼 말리기', at: FIGHT3.mid, by: S => qd(S, 'fight') },
    { o: '젖은 짚 갈아 주기', at: STRAW3, by: S => !!C3(S).straw }],
  c3_days: [
    { o: '흙 묻은 잔 씻기', at: SPOTS.basin, l: '잔 씻기', use: (S, G, ok) => { act('water', 1.1, 'jar'); G.sfx('splash', { vol: 0.5 }); setTimeout(() => { G.sfx('pour', { vol: 0.5 }); G.UI.toast('잔에 묻은 흙을 씻고 맑은 물을 채웠어요'); ok(); }, 1100); } },
    { o: '술 맡은 관원장에게 물 드리기', at: barsAll[3], l: '물 드리기', use: (S, G, ok) => { act('pick', 0.8); emote('cupbearer', 'eat', 3); say([T('바로의 잔을 받들던 손이, 옥에서 물 한 잔을 두 손으로 받았습니다.')], () => hour3(S, 12.5, '한낮이 되었어요', ok)); } },
    { o: '탁자의 떡 들기', at: [-33.7, 7], l: '떡 들기', use: (S, G, ok) => { act('pick', 0.7); setTimeout(() => { G.P.carry = 'basket'; G.P.carryArms = false; G.sfx('gather'); ok(); }, 450); } },
    { o: '떡 굽는 관원장에게 떡 드리기', at: barsAll[3], l: '떡 드리기', use: (S, G, ok) => { act('pick', 0.8); G.P.carry = null; emote('baker', 'eat', 3); say([T('왕의 떡을 굽던 이가 거친 보리떡을 오래 들여다보다가, 천천히 떼어 먹었습니다.')], () => hour3(S, 19.4, '저녁이 되었어요', ok)); } },
    { o: '간수장의 상에서 등잔 들기', at: LAMP3, l: '등잔 들기', use: (S, G, ok) => { act('pick', 0.7); setTimeout(() => { RT.lamp3 = 1; G.sfx('fire', { vol: 0.4 }); ok(); }, 450); } },
    { o: (S, b) => `등잔을 들고 감방 둘러보기 (${Object.keys(b.d).length}/4)`, pts: barsAll, l: '감방 살피기', use: watch3 }],
  c3_wait: [
    { o: '감방에 스며든 강물 퍼내기', at: barsAll[1], l: '물 퍼내기', use: (S, G, ok) => mg('count', { title: '물 퍼내기', hint: '나일 강이 불어 감방 바닥까지 물이 스며들었어요.', need: 6, btn: '퍼내기', onPress: () => G.sfx('splash', { vol: 0.4 }) }, () => { N3('prisA', '발목까지 차올랐었는데… 살았다!'); season3(S, G, 1, ok); }) },
    { o: '마당 한쪽에 채소밭 일구기', at: PATCH3, r: 2.8, l: '흙 일구기', use: (S, G, ok) => mg('count', { title: '흙 일구기', hint: '돌을 골라내고 흙을 부드럽게 일궈요.', need: 6, btn: '일구기', onPress: () => G.sfx('dig') }, () => { C3(S).dug = 1; ok(); }) },
    { o: S => S.water > 0 ? '채소밭에 물 주기' : '대야에서 물 긷기', tgt: S => S.water > 0 ? PATCH3 : SPOTS.basin, at: PATCH3, r: 2.8, l: '물 주기', on: S => S.water > 0, use: (S, G, ok) => { S.water--; act('water', 1, 'jar'); G.sfx('pour', { vol: 0.5 }); G.UI.hud(); setTimeout(() => farewell3(S, G, () => season3(S, G, 2, ok)), 1100); } },
    { o: '감방 벽에 지난 날들 새기기', at: [-20.4, -6.4], r: 1.7, l: '벽에 새기기', use: (S, G, ok) => { scratchWall(S, G); ok(); } },
    { o: '창가에서 기도하기', at: PRAY, by: () => false }]
};
const N3 = (id, t) => bubble(id, t, 3.2);
function gave3(S) { return Object.keys(S.q.gave || {}).length; }
function hour3(S, h, t, then) { fade(() => { S.time = Math.max(S.time, h); }, () => { GG.UI.toast(t); GG.UI.quest(); then && then(); }); }
const now3 = S => { const L = BEAT3[S.step]; if (!L) return null; const b = PB(S); return L[b.i] ? { b, B: L[b.i] } : null; };
function pass3(S, G) { const b = PB(S); b.i++; b.d = {}; G.UI.quest(); G.save(true); if (b.i >= BEAT3[S.step].length) G.checkStep(); }
const obj3 = S => { const n = now3(S); return !n ? '' : typeof n.B.o === 'function' ? n.B.o(S, n.b) : n.B.o; };
const tgt3 = S => { const n = now3(S); if (!n) return null; const q = n.B.tgt ? n.B.tgt(S) : n.B.pts ? n.B.pts[Object.keys(n.b.d).length] : n.B.at; return q ? { x: q[0], z: q[1] } : null; };
GG.Game.CTX.push(function (S) { const G = Gm(), p = G.P; if (!S || !BEAT3[S.step] || G.cineOn || p.act || RT.busy3 || GG.UI.busy()) return null; const n = now3(S), out = [];
  if (n && n.B.use && !(n.B.on && !n.B.on(S))) (n.B.pts || [n.B.at]).forEach((q, i) => { if (n.b.d[i] || (n.B.pts && i > Object.keys(n.b.d).length)) return; const d = Math.hypot(q[0] - p.x, q[1] - p.z); if (d < (n.B.r || 2.4)) out.push({ d: d - 1.2, x: q[0], z: q[1], y: 1, story: true, noMagnet: true, key: 'pr' + S.step + n.b.i + '_' + i, label: n.B.l, use: () => { RT.busy3 = RT.t + 30; n.B.use(S, G, () => { RT.busy3 = 0; if (G.S() !== S || now3(S)?.B !== n.B) return; if (n.B.pts) { n.b.d[i] = 1; GG.UI.quest(); if (Object.keys(n.b.d).length < n.B.pts.length) return; } pass3(S, G); }, i); } }); });
  if (S.step === 'c3_cell') LOOKS3.forEach(([k, x, z, t, L]) => { const c = C3(S), d = Math.hypot(x - p.x, z - p.z); if (k !== 'win' && !c.look[k] && d < 1.5) out.push({ d: d + 0.4, x, z, y: 0.6, noMagnet: true, key: 'c3L' + k, label: t.replace('벽에 남은 ', '벽의 ') + ' 살피기', use: () => { c.look[k] = 1; act('pick', 0.7); say(L); } }); });
  return out.length ? out : null; });
function prTick(dt, S) { if (!S || !/^c3_/.test(S.step || '')) { RT.lamp3 = 0; return; } const G = Gm(); if (RT.busy3 && RT.t > RT.busy3) RT.busy3 = 0;
  if (S.step === 'c3_fire') { fireTick(dt, S, G); return; }
  const n = now3(S); if (n && n.B.by && !GG.UI.busy() && !GG.Cine.on && !RT.busy3 && n.B.by(S)) pass3(S, G);
  if (RT.lamp3 && G.P.rig && GG.Fire) { const w = G.P.rig.world[HBI.handR]; if (w && !GG.UI.busy()) GG.Fire.emit(w[12], w[13] + 0.1, w[14], 0.1, 0.012, dt); } }
function prDyn(list, S, G) { if (!/^c3_/.test(S.step || '')) return;
  if (RT.lamp3 && G.P.rig) { const w = G.P.rig.world[HBI.handR]; if (w) list.push({ mesh: mk('lamp3', g => { g.lathe([[0.001, -0.02], [0.05, -0.02], [0.085, 0.02], [0.08, 0.05], [0.05, 0.045]], 14, { c: 0xb0603a, ds: true, j: 0.02 }); g.box(0.07, 0.025, 0.04, { at: [0.1, 0.03, 0], c: 0xb0603a, j: 0 }); }), m: mat('lamp3', w[12], w[13] + 0.03, w[14], G.P.face - 1.5), outline: true }); }
  if (S.step === 'c3_fire' && S.q.fire3) FIRE3.forEach(([x, z, r], i) => list.push({ mesh: mk('bale3' + (S.q.fire3.st > 2 ? 'b' : ''), g => { ENVX.bales(g, GG.m4(), GG.rng(7), S.q.fire3.st > 2); }), m: mat('bale3' + i, x, hAt(x, z), z, r, 0, 0, 0.84, 0.84, 0.84), outline: true }));
  if (C3(S).dug && S.step === 'c3_wait') { const [x, z] = PATCH3, k = PB(S).i > 2 ? 1 : 0.35; list.push({ mesh: mk('sprout3', g => { for (let i = 0; i < 18; i++) { const u = (i % 6 - 2.5) * 0.42, v = (Math.floor(i / 6) - 1) * 0.55; for (let l = 0; l < 4; l++) g.sph(0.1, 6, 4, { at: [u + Math.cos(l * 1.6 + i) * 0.07, 0.12 + l * 0.03, v + Math.sin(l * 1.6 + i) * 0.07], s: [0.7, 1.5, 0.5], c: [0x5a9a3a, 0x6cae48][l % 2], j: 0.06 }); } }), m: mat('sprout3', x, hAt(x, z) + 0.02, z, 0, 0, 0, 1, k, 1), outline: true }); } }

// ------------------------------------------------------------------ 39:21 the sick old man
function nurse3(S, G, ok) { const [cx, cz] = CELL[2], h = hAt(cx, cz + 1.2);
  cine([
    { fn: () => { place('oldP', cx, cz + 1.1, -Math.PI / 2); emote('oldP', 'lie', 60); G.teleport(cx - 0.35, cz + 1.75, Math.PI); cpose('kneelPray', 0, true); }, keepFrame: true, cam: [cx + 2.0, h + 1.5, cz + 2.3], cam2: [cx + 1.7, h + 1.35, cz + 2.1], look: [cx - 0.3, h + 0.5, cz + 1.3], fov: 0.86, dur: 5.5, music: 'j_hope', t: '요셉은 자기 몫의 물을 들고 노인의 감방으로 들어갔습니다.', fadeIn: 0.5 },
    { fn: () => cpose('gather', 0, true), keepFrame: true, cam: [cx + 0.9, h + 1.5, cz + 2.6], look: [cx - 0.4, h + 0.55, cz + 1.3], fov: 0.72, dur: 4, ask: [{ t: '이마 닦아 주기', fn: () => G.sfx('splash', { vol: 0.35, pitch: 1.4 }) }] },
    { keepFrame: true, cam: [cx - 1.6, h + 1.2, cz + 2.5], cam2: [cx - 1.5, h + 1.1, cz + 2.4], look: [cx - 0.2, h + 0.5, cz + 1.2], fov: 0.74, dur: 6, n: '늙은 죄수', t: '…여기서 제 물을 나눠 주는 사람은… 처음 보는구나.', e: 'weary' },
    { keepFrame: true, cam: [cx + 4.4, h + 1.7, -1.4], cam2: [cx + 3.8, h + 1.6, -1.8], look: [cx, h + 0.8, cz + 1.4], fov: 0.8, dur: 7, t: '여호와께서 요셉과 함께하시고 그에게 인자를 더하사 전옥에게 은혜를 받게 하시매', ref: '창세기 39:21', fadeOut: 0.8 },
  ], () => { cpose(null); G.teleport(cx, -3.4, 0); place('oldP', cx, cz, 0); emote('oldP', 'breathe', 0.1); S.time = Math.max(S.time, 16); ok(); }); }
// ------------------------------------------------------------------ 40:5 the night watch
const WATCH3 = ['키 큰 죄수는 등을 돌리고 코를 골아요.', '수염 긴 죄수는 떡 한 쪽을 쥔 채 잠들었어요.', '노인의 숨소리가 고르고 편안해요.'];
function watch3(S, G, ok, i) { if (i !== 3) { GG.UI.toast(WATCH3[i]); P_().emote = { k: 'look', t: 0, dur: 1 }; setTimeout(ok, 500); return; }
  const [cx, cz] = CELL[3], h = hAt(cx, cz + 1);
  cine([
    { fn: () => { place('cupbearer', cx - 1.0, cz + 0.9, Math.PI / 2); place('baker', cx + 1.0, cz + 0.4, -Math.PI / 2); emote('cupbearer', 'lie', 60); emote('baker', 'lie', 60); G.teleport(cx, -4.5, Math.PI); }, keepFrame: true, cam: [cx + 1.5, h + 1.7, -2.6], cam2: [cx + 1.1, h + 1.6, -3.0], look: [cx, h + 0.9, cz + 1], fov: 0.84, dur: 5.5, music: 'j_night', t: '두 사람이 잠결에 뒤척이며 앓는 소리를 냈습니다.' },
    { keepFrame: true, cam: [cx + 0.2, h + 2.3, cz + 2.4], cam2: [cx + 0.1, h + 2.0, cz + 2.0], look: [cx, h + 0.2, cz + 0.7], fov: 0.8, dur: 7, t: '두 사람이 하룻밤에 꿈을 꾸니 각기 몽조가 다르더라.', ref: '창세기 40:5', fadeOut: 1 },
  ], () => { RT.lamp3 = 0; G.P.rig && (G.P.rig.cut = 1); ok(); }); }
// ------------------------------------------------------------------ 40:23 two years
const SEAS3 = [['강물이 불어난 철', '나일 강이 불어나 옥의 바닥까지 물이 스며들었습니다.'], ['씨 뿌리는 철', '물이 빠지고, 담 너머에서 농부들의 노랫소리가 들려왔습니다.'], ['다시, 거두는 철', '한 해가 가고 또 한 해가 갔습니다. 요셉을 부르는 사람은 없었습니다.']];
function season3(S, G, k, ok) { fade(() => { S.day += 90; S.time = k === 2 ? 20.6 : 8.5; S.q.wait = k; }, () => { narr([{ kick: k ? '세월이 흘러' : '창세기 40:23', title: SEAS3[k][0], t: SEAS3[k][1] }], () => ok && ok()); }); }
function farewell3(S, G, ok) { const gx = GATE3[0], gz = GATE3[1], h = hAt(gx, gz);
  cine([
    { fn: () => { S.q.oldGone = 0; place('oldP', gx - 0.7, gz - 4.6, 0); G.teleport(gx + 0.7, gz - 4.7, -0.6); walkTo('oldP', gx - 0.3, gz + 5, 0.9); G.sfx('door'); }, keepFrame: true, cam: [gx + 3.2, h + 1.7, gz - 7.6], cam2: [gx + 2.4, h + 1.6, gz - 7.2], look: [gx, h + 1.1, gz - 1.5], fov: 0.86, dur: 7, music: 'j_hope', t: '그해, 노인이 풀려났습니다. 열린 문으로 나가는 사람을 요셉은 말없이 배웅했습니다.' },
    { keepFrame: true, cam: [gx + 1.6, h + 1.5, gz - 2.6], cam2: [gx + 1.4, h + 1.52, gz - 3.0], look: [gx + 0.7, h + 1.45, gz - 4.7], fov: 0.62, dur: 5, e: 'sad', sfx: 'door', t: '문이 다시 닫혔습니다.', fadeOut: 0.8 },
  ], () => { S.q.oldGone = 1; G.npcShow('oldP', false); ok(); }); }

// ------------------------------------------------------------------ 39:23 the night of the fire
const FIRE3 = [[-38.3, -3.3, 0.1], [-33.0, -2.9, -0.15], [-27.2, -3.2, 0.2]];
const fs3 = S => S.q.fire3 || (S.q.fire3 = { st: 0, p: [0.7, 0.45, 0.3], n: 0 });
function fireTick(dt, S, G) { const f = S.q.fire3; if (!f || f.st > 2) return; const go = !GG.UI.busy() && !GG.Cine.on;
  FIRE3.forEach(([x, z], i) => { if (f.p[i] <= 0) return; if (go && f.st < 2) f.p[i] = Math.min(1, f.p[i] + dt * 0.012); if (!GG.Fire) return; const y = hAt(x, z) - 0.08, pw = f.p[i], hot = Math.min(1, 0.4 + pw * 0.6); GG.Fire.emit(x + 0.05, y + 1.05, z + 0.12, hot, 0.26 + pw * 0.2, dt); GG.Fire.emit(x - 0.6, y + 0.55, z + 0.4, hot * 0.8, 0.2, dt * pw * 1.2); GG.Fire.emit(x + 0.6, y + 0.6, z + 0.4, hot * 0.8, 0.2, dt * pw * 1.2); });
  if (go) { f.c = (f.c || 0) - dt; if (f.c <= 0) { f.c = 2.6; const L = f.st < 2 ? [['prisA', '불이야! 불!'], ['prisB', '연기가 들어온다!'], ['prisD', '여기요! 문 좀 열어 주시오!'], ['oldP', '콜록… 콜록…']] : [['prisA', '여기 물 간다!'], ['prisB', '이쪽부터 꺼!'], ['prisD', '더! 조금만 더!']]; const l = L[(f.k = (f.k || 0) + 1) % L.length]; N3(l[0], l[1]); }
    if (f.st === 2) { ['prisA', 'prisB', 'prisD'].forEach((id, i) => { const n = G.npc(id); if (n && !n.walk) { n.act = 'water'; n.face = n.homeFace = Math.atan2(FIRE3[i][0] - n.x, FIRE3[i][1] - n.z); if (f.p[i] > 0.3) f.p[i] -= dt * 0.02; } }); }
    if (f.p.every(v => v <= 0)) { f.st = 3; G.UI.quest(); fireOut(S, G); } } }
GG.Game.CTX.push(function (S) { const G = Gm(), p = G.P; if (!S || S.step !== 'c3_fire' || G.cineOn || p.act || GG.UI.busy()) return null; const f = fs3(S), out = []; if (f.st > 2) return null;
  const at = (x, z, r, o) => { const d = Math.hypot(x - p.x, z - p.z); if (d < r) out.push(Object.assign({ d: d - 1, x, z, y: 0.8, story: true, noMagnet: true }, o)); };
  if (f.st !== 1) FIRE3.forEach(([x, z], i) => { if (f.p[i] > 0) at(x, z, 3.2, S.water > 0 ? { label: '물 끼얹기', key: 'douse' + i, use: () => { S.water--; p.face = Math.atan2(x - p.x, z - p.z); act('water', 0.8, 'jar'); G.UI.hud(); setTimeout(() => { G.sfx('splash', { vol: 0.8 }); G.sfx('fire', { vol: 0.6, pitch: 1.6 }); f.p[i] = Math.max(0, f.p[i] - 0.5); if (f.p[i] < 0.12) f.p[i] = 0; f.n++; GG.FX.burst(x, hAt(x, z) + 1, z, 14, { c: [0.9, 0.93, 0.97], sp: 1, up: 1.6, size: 0.4, a: 0.5, g: -0.3 }); if (f.st === 0 && f.n >= 2) { f.st = 1; GG.UI.toast('불길이 감방 쪽으로 번져요! 문을 열어야 해요'); } GG.UI.quest(); }, 420); } } : { label: '물이 없어요', disabled: true, key: 'douseN' }); });
  if (f.st === 1) barsAll.forEach(([x, z], i) => { if (i < 3) at(x, z, 2.6, { label: '감방 문 열기', key: 'open3', use: () => openCells(S, G, x) }); });
  return out.length ? out : null; });
function fireStart(S, G) { const [bx, bz] = FIRE3[1], h = hAt(bx, bz), f = fs3(S), hx = -19.2, hh = hAt(hx, -4); f.st = 0; f.p = [0.7, 0.45, 0.3]; f.n = 0; S.water = 0; HOME3();
  cine([
    { black: true, dur: 1.2, cam: [bx + 4, h + 1.4, 2], look: [bx, h + 0.8, bz], fn: () => { S.time = 23.6; G.teleport(-19.2, -7.4, 0); } },
    { keepFrame: true, cam: [bx + 2.6, h + 0.8, bz + 3.4], cam2: [bx + 2.0, h + 0.9, bz + 2.9], look: [bx, h + 0.8, bz], fov: 0.8, dur: 5.5, fadeIn: 0.8, music: 'j_dread', sfx: 'wind', t: '그날 밤, 바람에 떨어진 등잔 하나가 쌓아 둔 짚으로 굴렀습니다.' },
    { fn: () => { place('prisB', CELL[1][0] - 0.35, -6.35, 0, { act: 'grabCloth' }); G.sfx('crowd', { vol: 0.5 }); }, keepFrame: true, cam: [CELL[1][0] - 1.5, h + 1.65, -8.9], cam2: [CELL[1][0] - 1.35, h + 1.6, -8.6], look: [CELL[1][0] + 0.5, h + 1.15, -5], fov: 0.9, dur: 4.5, n: '수염 긴 죄수', t: '불이야! 불! 문 좀 열어 줘!', e: 'shout' },
    { keepFrame: true, cam: [hx - 2.6, hh + 1.5, -1.2], look: () => [G.P.x, hh + 1.1, G.P.z], fov: 0.84, dur: 2.6, each: t => runHero(G.P, [-19.2, -7.2], [-20.6, -2.6], Math.min(1, t / 1.6), 4.6), e: 'fear' },
  ], () => { G.P.spd = 0; if (!G.tool('jar')) G.giveTool('jar'); GG.UI.quest(); }); }
function openCells(S, G, x) { const f = fs3(S), h = hAt(x, -4);
  cine([
    { fn: () => { G.teleport(x, -4.9, Math.PI); act('pick', 1.6); G.sfx('chain'); }, cut: true, keepFrame: true, cam: [x + 1.3, h + 1.55, -3.5], cam2: [x + 1.05, h + 1.5, -3.8], look: [x - 0.1, h + 1.15, -5.3], fov: 0.72, dur: 3, e: 'fear', ask: [{ t: '빗장 당기기', fn: () => { G.sfx('door'); G.sfx('thud', { vol: 0.6 }); } }] },
    { fn: () => { f.st = 2; G.teleport(-31, 0.4, Math.PI); ['prisA', 'prisB', 'prisD'].forEach((id, i) => { const q = FIRE3[i]; place(id, q[0] + 1.4 - i, 3.8 + i * 0.6, Math.PI); walkTo(id, q[0] + 0.9, q[1] + 2.2, 3.2); }); place('oldP', -26.8, 6.6, -2.4); emote('oldP', 'sitg', 90); }, keepFrame: true, cam: [-24.6, h + 2.6, 5.6], cam2: [-25.4, h + 2.3, 4.6], look: [-32.4, h + 0.8, -2.2], fov: 0.9, dur: 4.6, music: 'j_hope', t: '문이 열렸습니다. 죄수들이 저마다 항아리를 들었습니다.' },
  ], () => { S.water = Math.max(S.water, 2); G.UI.hud(); GG.UI.quest(); }); }
function fireOut(S, G) { const h = hAt(-30, 2);
  cine([
    { black: true, dur: 0.8, cam: [-24, h + 2, 8], look: [-30, h + 0.8, 0], fn: () => { S.time = 5.9; G.P.hold && G.hold && G.hold(null); [['prisA', -32.4, 5.9, 0.9], ['prisB', -31.6, 7.4, 1.6], ['prisD', -28.6, 7.2, -1.4], ['oldP', -28.2, 5.6, -0.9]].forEach(q => { place(q[0], q[1], q[2], q[3]); emote(q[0], 'sitg', 90); }); place('keeper', GATE3[0], GATE3[1] + 2, Math.PI); G.teleport(-30.3, 4.4, 0); } },
    { keepFrame: true, cam: [-25.0, h + 2.7, 0.4], cam2: [-25.7, h + 2.4, 1.1], look: [-30.4, h + 0.7, 6.2], fov: 0.95, dur: 6, fadeIn: 1, music: 'j_hope', t: '동이 텄습니다. 불은 꺼졌고, 감방 문은 모두 열려 있었습니다.' },
    { fn: () => walkTo('keeper', -30, 8.9, 1.2, () => face('keeper', -30.3, 4.4)), keepFrame: true, cam: [-30.9, h + 1.75, 2.2], cam2: [-30.8, h + 1.7, 2.7], look: [-30, h + 1.05, 9], fov: 0.86, dur: 5.5, t: '그런데 달아난 사람은 하나도 없었습니다.' },
    { fn: () => { const n = G.npc('keeper'); if (n) { n.walk = null; place('keeper', -30.2, 6.0, Math.PI); } emote('keeper', 'present', 7); G.P.face = 0; act('pick', 1); G.sfx('chain', { vol: 0.35, pitch: 1.5 }); }, keepFrame: true, cam: [-33.0, h + 1.55, 4.7], cam2: [-32.7, h + 1.5, 4.8], look: [-30.2, h + 1.2, 5.2], fov: 0.78, dur: 9, t: '전옥은 그의 손에 맡긴 것을 무엇이든지 돌아보지 아니하였으니, 이는 여호와께서 요셉과 함께하심이라. 여호와께서 그의 범사에 형통케 하셨더라.', ref: '창세기 39:23', fadeOut: 1.2 },
  ], () => { S.q.fire3.st = 4; HOME3(); place('keeper', -24, 6.4, Math.PI); G.checkStep(); }); }

// ------------------------------------------------------------------ the steps
const beats3 = id => ({ obj: obj3, list: () => [], target: tgt3, check: S => PB(S).i >= BEAT3[id].length });
Object.assign(steps.c3_cell, beats3('c3_cell'), { done(S, G, next) { S.q.cellLock = 0; S.q.chain = 0; S.day++; S.time = 6.6; G.setOutfit('josephPrisoner'); next(); } });
Object.assign(steps.c3_keeper, beats3('c3_keeper'), {
  enter(S, G, re) { stage(S, G); S.q.cellLock = 0; S.q.chain = 0; if (!G.tool('jar')) G.giveTool('jar'); if (re) return; S.q.gave = {}; S.water = 0; const h = hAt(-19, -5), x = -19.2;
    cine([
      { fn: () => { G.teleport(x, -7.4, 0); cpose('beg', 0, true); place('keeper', x - 0.75, -3.7, Math.PI - 0.2); G.sfx('door'); G.sfx('chain', { vol: 0.5 }); }, keepFrame: true, cam: [x + 0.75, h + 1.7, -1.3], cam2: [x + 0.65, h + 1.6, -1.8], look: [x - 0.1, h + 0.95, -7], fov: 0.84, dur: 6, fadeIn: 1, music: 'j_prison', t: '아침이 되자 간수장이 문을 열고 차꼬를 풀었습니다.' },
      { fn: () => { cpose(null); G.teleport(x + 0.1, -3.7, 0); place('keeper', x + 0.1, -2.35, Math.PI, { act: 'present' }); }, keepFrame: true, cam: [x + 3.3, h + 1.5, -2.6], cam2: [x + 3.0, h + 1.5, -2.7], look: [x, h + 1.2, -3.05], fov: 0.78, dur: 5, t: '간수장이 빈 물 항아리를 내밀고, 감방들을 가리켰습니다.' },
    ], () => { G.teleport(x, -3.2, 0); place('keeper', -24, 6.4, Math.PI); GG.UI.quest(); }); },
  talk: {}, done(S, G, next) { say([T('전옥이 옥중 죄수를 다 요셉의 손에 맡기므로, 그 제반 사무를 요셉이 처리하고', '창세기 39:22')], () => fade(() => { S.day++; S.time = 9; }, next)); }, next: 'c3_charge' });
Object.assign(steps.c3_charge, beats3('c3_charge'), { talk: {}, enter(S, G) { stage(S, G); C3(S).keys = 1; S.q.gave = null; }, done(S, G, next) { G.P.carry = null; next(); }, next: 'c3_fire' });
steps.c3_fire = { ch: 4, obj: S => { const f = fs3(S); return f.st === 1 ? '감방 문 열기' : f.st > 2 ? '' : S.water > 0 ? '불길에 물 끼얹기' : '대야에서 물 긷기'; }, list: () => [],
  target: S => { const f = fs3(S), q = f.st === 1 ? near3(S, barsAll.slice(0, 3)) : S.water > 0 ? near3(S, FIRE3, f.p.map(v => v <= 0)) : SPOTS.basin; return q ? { x: q[0], z: q[1] } : null; },
  enter(S, G) { stage(S, G); fireStart(S, G); }, check: S => !!S.q.fire3 && S.q.fire3.st >= 4, talk: {}, next: 'c3_officers' };
Object.assign(steps.c3_officers, { done(S, G, next) { fade(() => { S.day++; S.time = 7.5; }, next); }, next: 'c3_days' });
Object.assign(steps.c3_days, beats3('c3_days'), { enter(S, G) { stage(S, G); C3(S).d3 = 99; RT.lamp3 = PB(S).i > 4 ? 1 : 0; if (PB(S).i === 3) G.P.carry = 'basket'; }, done(S, G, next) { RT.lamp3 = 0; fade(() => { S.day++; S.time = 7; HOME3(); place('cupbearer', CELL[3][0] - 1.1, CELL[3][1] - 0.2, 0); place('baker', CELL[3][0] + 1.1, CELL[3][1] - 0.4, 0); G.teleport(CELL[3][0], -2, Math.PI); }, () => say([T('아침에 요셉이 들어가 보니 그들에게 근심 빛이 있는지라.', '창세기 40:6')], next)); }, next: 'c3_dreams' });
Object.assign(steps.c3_wait, beats3('c3_wait'), { done: null, enter(S, G, re) { stage(S, G); S.q.wReady = 0; S.q.youngIn = 0; if (!re) { S.q.wait = 0; S.water = 0; say([T('술 맡은 관원장이 요셉을 기억지 않고 잊었더라.', '창세기 40:23')], () => season3(S, G, 0)); } else if (PB(S).i === 4) S.q.wReady = 1; } });
/* the last prayer of the two years leads straight into Pharaoh's dream */
{ const w0 = windowPray; windowPray = function (S, G) { if (S.step === 'c3_wait') S.q.wait = 3; return w0(S, G); }; }
{ const keys = Object.keys(steps), at = keys.indexOf('c3_charge'), tail = keys.slice(at + 1).filter(k => k !== 'c3_fire').map(k => [k, steps[k]]), f = steps.c3_fire; delete steps.c3_fire; for (const [k] of tail) delete steps[k]; steps.c3_fire = f; for (const [k, v] of tail) steps[k] = v; ORDER = Object.keys(steps); }
