// ==================================================================== v50 프롤로그의 물매와 사냥
/* 길가의 목동 아이가 자기 물매를 빌려줘요. 바위 위 질그릇 셋으로 손을 풀고(돌리기 · 고리 · 놓기), 그 물매로 멀리서 자칼을 쫓고,
   새끼양을 데려다준 뒤에는 발자국을 따라 메추라기를 잡아 아이와 함께 구워 먹어요. 둘 다 건너뛸 수 있고, 지거나 틀리는 일은 없어요. */
const ROCKS_S = [149.2, 125.6], BIRD_AT = [[184, 99], [178.5, 94.5], [189, 104]], BIRD_SIGN = [[167, 111.5], [175.5, 104.5]], FIRE_S = [160.8, 114.6];
stations.push({ id: 'fSling', type: 'fire', x: FIRE_S[0], z: FIRE_S[1], r: 2.6, on: S => S.step === 'p_road' && !!(S.q && S.q.pr && /^(track|birds|back|eat|end)$/.test(S.q.pr.hunt || '')) });
const SHERD = [{ dx: -0.75, k: 0 }, { dx: 0, k: 1 }, { dx: 0.72, k: 2 }];
function slingBuild(W, P) { P('rock', ROCKS_S[0], ROCKS_S[1], { s: 1.25, keep: 1, col: { r: 1, h: 0.8 } }); P((g, M) => { g.box(2.3, 0.14, 0.62, { m: M, at: [0, 0.98, 0], c: 0xb2a48c, j: 0.06 }); for (const x of [-0.85, 0.85]) g.box(0.4, 0.95, 0.5, { m: M, at: [x, 0.46, 0], c: 0x9c8e78, j: 0.08 }); }, ROCKS_S[0], ROCKS_S[1], {}); P('campfire', FIRE_S[0], FIRE_S[1], { col: { r: 0.7, h: 0.4 } }); P('logSeat', FIRE_S[0] - 1.5, FIRE_S[1] + 0.7, { ry: 0.9 }); }
const sherds = () => { if (!RT.sherds) { const h = hAt(ROCKS_S[0], ROCKS_S[1]); RT.sherds = SHERD.map(o => ({ mark: 1, id: 'sherd' + o.k, k: o.k, sp: 'sherd', name: '질그릇', x: ROCKS_S[0] + o.dx, z: ROCKS_S[1], y: h + 0.76, fy: 0, face: 0, speed: 0, st: 'idle', hp: 1, hpMax: 1, alert: 0, kb: [0, 0], d: { n: '질그릇', hp: 1, beh: 'still' } })); } return RT.sherds; };
const sherdsLeft = () => sherds().filter(s => s.st === 'idle');
function slingGive(S, G, quiet=false) { const C = GG.Combat; if (!C) return; S.flags.slingOK = 1; if (!C.owns('sling')) { C.giveGear('sling', true); S.flags.lentSling = 1; } S.hero.ranged = 'sling'; S.hero.mode = 'ranged'; const n = 12 - (GG.Stones ? GG.Stones.total() : G.inv('stone')); if (n > 0) G.give('stone', n, true); G.hold('weapon',quiet); GG.UI.hud(); }
/* 겨누기(js/lockon.js · js/sling.js)가 질그릇도 고르게 */
if (GG.Lock) { const n0 = GG.Lock.nearest; GG.Lock.nearest = () => { const S = Gm().S(); if (S && S.step === 'p_road' && S.q.pr && S.q.pr.rescue === 'learn') { const P = Gm().P, L = sherdsLeft().sort((a, b) => Math.hypot(a.x - P.x, a.z - P.z) - Math.hypot(b.x - P.x, b.z - P.z)); if (L[0] && Math.hypot(L[0].x - P.x, L[0].z - P.z) < 17) return L[0]; } return n0(); }; }
if (GG.Phys) { const h0 = GG.Phys.hitAt; GG.Phys.hitAt = function (x, y, z) { const S = Gm().S(); if (S && S.step === 'p_road' && RT.sherds && S.q.pr && S.q.pr.rescue === 'learn') for (const s of RT.sherds) if (s.st === 'idle' && Math.hypot(s.x - x, s.z - z, (s.y + 0.5 - y) * 0.8) < 0.42) { s.st = 'gone'; Gm().sfx('thud', { pitch: 1.9, vol: 0.9, x: s.x, z: s.z }); Gm().sfx('hit', { pitch: 1.6, vol: 0.5, x: s.x, z: s.z }); GG.FX.burst(s.x, s.y + 0.5, s.z, 26, { c: [0.74, 0.42, 0.26], sp: 3.2, up: 2.6, size: 0.1, g: 9 }); if (GG.Lock) GG.Lock.target = null; return true; } return h0.apply(this, arguments); }; }
const kidS = (t, e) => N('shepBoy', t, '', e || 'happy');
function slingTeach(S, G) { const q = PR(S);
  say([kidS('형, 잠깐만요! 이거 가져가요. 제 물매예요.'), kidS('자칼은 가까이 가면 물어요. 멀리서 돌을 날려서 쫓는 거예요. 아빠도 늘 그렇게 해요.', 'calm'),
    Object.assign(kidS('저기 바위에 깨진 질그릇 세워 놨어요. 저 맨날 저걸로 연습하거든요. 한번 던져 볼래요?'), { choices: [
      { t: '물매를 받아 던져 본다', then: () => { slingGive(S, G); q.rescue = 'learn'; RT.sherds = null; q.lh = 0; G.UI.quest(); G.save(true); const b = G.npc('shepBoy'); if (b) G.npcWalk('shepBoy', 156.6, 121.6, () => { b.face = Math.atan2(ROCKS_S[0] - b.x, ROCKS_S[1] - b.z); }, 1.6); } },
      { t: '물매만 받고 바로 찾으러 간다', then: () => { slingGive(S, G); q.rescue = 'search'; q.sign = 0; roadsideLamb(S, G); G.UI.quest(); G.save(true); } }] })]); }
function slingLearned(S, G) { const q = PR(S); GG.UI.hint(null); q.rescue = 'search'; q.sign = 0; roadsideLamb(S, G); G.UI.quest(); G.save(true); setTimeout(() => { if (S.step === 'p_road' && !GG.UI.busy()) say([kidS('우와… 셋 다! 형 진짜 목동이네요!'), kidS('까망이 발굽 자국은 저 서쪽 비탈로 나 있어요. 자칼이 보이면 멀리서 던지세요!', 'calm')]); }, 900); }
function huntAsk(S, G) { const q = PR(S); say([kidS('까망아! 다친 데는 없지? …형, 고마워요. 이거 받아요. 아침에 딴 무화과예요.'), kidS('아, 형! 조금 아까 저 아래 풀밭에 메추라기 떼가 내려앉았어요. 물매로 잡을 수 있을 것 같은데…', 'calm'),
    Object.assign(kidS('형이 한 마리만 잡아 오면 제가 불 피워 놓을게요. 같이 구워 먹어요!'), { choices: [
      { t: '메추라기를 잡으러 간다', then: () => { slingGive(S, G); q.hunt = 'track'; q.hs = 0; G.UI.quest(); G.save(true); G.sfx('fire', { vol: 0.4 }); const b = G.npc('shepBoy'); if (b) G.npcWalk('shepBoy', FIRE_S[0] + 1.4, FIRE_S[1] + 0.6, () => { b.face = Math.atan2(FIRE_S[0] - b.x, FIRE_S[1] - b.z); b.act = 'squat'; }, 1.6); } },
      { t: '세겜까지 갈 길이 멀다', then: () => { q.hunt = 'no'; say([kidS('그럼 물매는 형이 가져가요. 저는 또 꼬면 돼요. 길에 짐승이 많거든요!')]); G.save(true); } }] })]); }
const quails = () => GG.Combat.wild().filter(a => a.special === 'roadBird' && a.st !== 'gone');
function quailSpawn(i) { const [x, z] = BIRD_AT[i % BIRD_AT.length]; for (let k = 0; k < 4; k++) { const a = GG.Combat.spawn('partridge', x + (k % 2) * 1.7 - 0.8, z + (k >> 1) * 1.6 - 0.8, { special: 'roadBird', scale: 0.85, name: '메추라기' }); a.d = Object.assign({}, a.d, { n: '메추라기', loot: { fowl: 1, feather: 1 }, hp: 4, sight: 10 }); a.hp = a.hpMax = 4; } }
function slTick(dt, S) { const G = Gm(); if (S.flags.lentSling && !before(S, 'c1_pit')) { S.flags.lentSling = 0; const h = S.hero; if (h) { delete h.gear.sling; if (h.ranged === 'sling') h.ranged = h.gear.bow ? 'bow' : null; if (!h.ranged) h.mode = 'melee'; } } /* 구덩이에서 모든 것을 빼앗겨요 */
  if (S.step !== 'p_road' || !S.q.pr) return; const q = S.q.pr, P = G.P, quiet = !GG.UI.busy() && !GG.Cine.on && !G.cineOn;
  if (q.rescue === 'learn' && quiet) { const n = sherdsLeft().length, d = G.dist(...ROCKS_S); if (!n) { slingLearned(S, G); return; } if (GG.Stones && !GG.Stones.has()) G.give('stone', 6, true); if (S.hero.mode !== 'ranged' || G.hand() !== 'weapon') { if (!(P.emote || P.act)) slingGive(S, G); }
    if (!RT.slH && d <= 14 && !GG.Sling?.on && !GG.UI.seenLesson('slingRelease')) {
      RT.slH = 'hold'; GG.UI.hint('「쏘기」를 꾹 눌러요', 'slgHold', 'sword');
    }
    return; }
  if (RT.slH && q.rescue !== 'learn' && !q.hunt) { RT.slH = null; GG.UI.hint(null); }
  if (q.hunt === 'birds') { const L = quails(), dead = L.find(a => a.st === 'dead'), alive = L.filter(a => a.st !== 'dead'); if ((G.inv('fowl') || 0) > (q.f0 || 0)) { q.hunt = 'back'; GG.UI.hint(null); RT.slH = null; G.UI.quest(); G.save(true); setTimeout(() => GG.Life.bubble('shepBoy', '형! 여기예요! 불 피워 놨어요!', 3), 1200); return; }
    if (!alive.length && !dead) { if ((RT.qlT = (RT.qlT || 0) + dt) > 5) { RT.qlT = 0; q.bi = (q.bi || 0) + 1; quailSpawn(q.bi); G.UI.quest(); G.UI.toast('메추라기들이 조금 떨어진 풀밭에 다시 내려앉았어요'); } return; } RT.qlT = 0;
    if (quiet && !GG.Sling?.on) {
      if (dead && RT.slH !== 'dress') {
        RT.slH = 'dress'; GG.UI.hint('메추라기 곁에서 「손질하기」', 'slgBdress');
      } else if (!dead && !P.crouch && RT.slH !== 'crouch') {
        RT.slH = 'crouch'; GG.UI.hint('몸을 낮추면 새들이 눈치채지 못해요', 'slgBcrouch');
      }
    }
  }
  else if (q.hunt === 'track' && RT.slH !== 'tr') { RT.slH = 'tr'; GG.UI.hint('풀밭 쪽에 새 발자국이 나 있을 거예요', 'slgT'); } }
function slDyn(list, S) { if (S.step !== 'p_road' || !S.q.pr) return; const q = S.q.pr; if (Gm().dist(...ROCKS_S) < 60 && (q.rescue === 'learn' || !q.rescue || q.rescue === 'search')) for (const s of sherds()) if (s.st === 'idle') list.push({ mesh: mk('sherd' + s.k, g => { const c = [0xb5673a, 0xc98a5a, 0x9a5a3a][s.k]; g.lathe([[0.09, 0], [0.17, 0.08], [0.2, 0.22], [0.14, 0.36], [0.1, 0.42], [0.13, 0.47], [0.1, 0.46], [0.08, 0.4]], 18, { c, j: 0.02, ds: true }); g.lathe([[0.203, 0.2], [0.2, 0.25]], 18, { c: 0xe8d8b8, j: 0 }); }), m: mat('sherd' + s.k, s.x, s.y + 0.29, s.z, s.k * 1.3), outline: true });
  if (q.hunt === 'track') { const [x, z] = BIRD_SIGN[q.hs || 0] || BIRD_SIGN[1]; list.push({ mesh: mk('birdfeet', g => { for (let i = 0; i < 9; i++) { const a = i * 0.34, bx = Math.sin(a * 0.5) * 0.4 + (i % 2) * 0.12, bz = -i * 0.3; for (const r of [-0.6, 0, 0.6, Math.PI]) g.box(0.018, 0.008, r === Math.PI ? 0.05 : 0.09, { at: [bx + Math.sin(r) * 0.045, 0.02, bz - Math.cos(r) * 0.045], ry: -r, c: 0x5a4430, j: 0 }); } g.surf((u, v) => [(u - 0.5) * 0.07 * Math.sin(v * Math.PI), 0.03 + 0.03 * v, 0.3 + v * 0.22], 4, 6, { ds: true, c: 0xc8a888, j: 0.05 }); }), m: mat('birdfeet', x, hAt(x, z), z, 2.3) }); } }
function quailMeal(S, G) { const q = PR(S), st = stations.find(s => s.id === 'fSling'), H = GG.Hearth, b = G.npc('shepBoy'); q.hunt = 'eat'; const SH = GG.Share, seat = [FIRE_S[0] + 1.3, FIRE_S[1] + 0.9], sh0 = S.flags.shared | 0;
  /* v58t 미가도 불가에 앉아서 같이 먹어요: 서서 구경만 하던 아이가 걸어와 앉고, 다 구워지면 「함께 나눠 먹기」가 돼요 (js/share.js) */
  const toKid = () => { if (!b) return; const p = G.P; p.face = Math.atan2(b.x - p.x, b.z - p.z); G.dlgNpc = b; b.talking = true; }; /* (the talk's camera keeps the boy in the picture: he sits across the fire) */
  const sitDown = () => { if (!b) return; b.walk = null; b.x = seat[0]; b.z = seat[1]; b.face = b.homeFace = -2.2; b.emote = null; b.act = 'sitg'; };
  if (b) { b.act = null; if (G.npcWalk && Math.hypot(b.x - seat[0], b.z - seat[1]) > 0.5) G.npcWalk('shepBoy', seat[0], seat[1], sitDown, 2.4); else sitDown(); if (SH) SH.fire = { x: FIRE_S[0], z: FIRE_S[1] }; }
  const fin = () => { q.hunt = 'end'; if (SH) SH.fire = null; const ate = (S.flags.shared | 0) > sh0; if (ate) q.ate = 1; G.UI.quest(); G.save(true); if (!ate && S.hour === undefined && b) b.act = null; /* (he goes on eating by the fire) */ toKid(); say([kidS(ate ? '(손가락을 쪽 빨며) 제가 먹어 본 메추라기 중에 제일 맛있어요!' : '맛있다…! 제가 먹어 본 메추라기 중에 제일 맛있어요.'), kidS('물매는 형이 가져요. 저는 또 꼬면 돼요. 세겜까지 가는 길에도 짐승이 많거든요. 발자국이 보이면 몸부터 낮추는 거, 알죠?', 'calm'), T('「물매」는 왼쪽 손 단추로 언제든 꺼낼 수 있어요. 돌은 돌무더기에서 주워요.')], () => { if (b) b.talking = false; }); };
  const go = () => { let r = null; try { r = H && H.result({ fowl: 1 }); } catch (e) { } if (!r || !G.inv('fowl')) { fin(); return; } if (b && b.act !== 'sitg') sitDown(); /* (the cooking picture covers the last steps of his walk) */ H.cook({ fowl: 1 }, r, st); let seen = 0, t = 0; const w = setInterval(() => { t++; const busy = GG.UI.busy() || GG.Cine.on || (GG.Savor && GG.Savor.on); if (busy) seen = t; if (S.step !== 'p_road') { clearInterval(w); return; } if (!busy && t - seen > 4) { clearInterval(w); fin(); } }, 250); };
  say([kidS('와, 진짜 잡았다! 불은 벌써 활활 타요. 얼른 구워요!')], () => setTimeout(go, 60)); }
GG.Game.CTX.push(function (S) { const G = Gm(), p = G.P; if (!S || S.step !== 'p_road' || !S.q.pr || p.ride || p.act || G.cineOn || GG.UI.busy()) return null; const q = S.q.pr, out = [], at = (x, z, r, o) => { const d = Math.hypot(x - p.x, z - p.z); if (d < r) out.push(Object.assign({ d: d - 0.8, x, z, y: 0.6, noMagnet: true, story: true }, o)); };
  if (q.hunt === 'track') { const k = q.hs || 0, [x, z] = BIRD_SIGN[k]; at(x, z, 2.8, { label: k ? '깃털 살피기' : '새 발자국 살피기', key: 'qlSign' + k, use: () => { p.emote = { k: 'gather', t: 0, dur: 1.5 }; G.sfx('rustle', { vol: 0.5 }); if (!k) { q.hs = 1; G.UI.toast('작은 발가락 셋, 뒤에 하나. 메추라기예요. 풀이 우거진 아래쪽으로 갔어요.'); } else { q.hunt = 'birds'; q.f0 = G.inv('fowl') || 0; q.bi = 0; quailSpawn(0); G.UI.toast('방금 떨어진 깃털이에요. 바로 저 앞 풀밭에서 소리가 나요.'); } RT.slH = null; GG.UI.hint(null); G.UI.quest(); G.save(true); } }); }
  if (q.hunt === 'back') at(FIRE_S[0], FIRE_S[1], 3.4, { label: '메추라기 구워 먹기', key: 'qlEat', use: () => quailMeal(S, G) });
  return out.length ? out : null; });
/* 이야기 단계에 이어 붙이기 */
{ const st = steps.p_road, o0 = st.obj, t0 = st.target, e0 = st.enter, d0 = st.done, H = { track: S => (PR(S).hs ? '풀밭 아래쪽 깃털 살피기' : '메추라기 발자국 살피기'), birds: '몸을 낮추고 메추라기에게 다가가기', back: '메추라기를 불가로 가져가기', eat: '메추라기 구워 먹기' };
  st.obj = S => { const q = PR(S), h = H[q.hunt]; return q.rescue === 'learn' ? '물매로 바위 위 질그릇 맞히기' : h ? (typeof h === 'function' ? h(S) : h) : typeof o0 === 'function' ? o0(S) : o0; };
  st.target = S => { const q = PR(S), g = q.rescue === 'learn' ? ROCKS_S : q.hunt === 'track' ? BIRD_SIGN[q.hs || 0] : q.hunt === 'birds' ? BIRD_AT[(q.bi || 0) % 3] : q.hunt === 'back' || q.hunt === 'eat' ? FIRE_S : null; return g ? { x: g[0], z: g[1] } : t0(S); };
  st.enter = function (S, G, re) { const r = e0.apply(this, arguments), q = PR(S); RT.sherds = null; RT.slH = null; if (q.hunt === 'eat') q.hunt = G.inv('fowl') ? 'back' : 'end'; if (q.hunt === 'birds' && !quails().length) quailSpawn(q.bi || 0); return r; };
  st.done = function (S, G, next) { GG.UI.hint(null); for (const a of quails()) a.st = 'gone'; const q = PR(S); if (q.hunt && q.hunt !== 'end') q.hunt = 'no'; return d0.apply(this, arguments); }; }
