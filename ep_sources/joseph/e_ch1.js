// =================================================================== 1장 · 구덩이와 노예 장터
const C1 = S => S.q.c1 || (S.q.c1 = { call: {}, pray: 0 });

GG.Game.CTX.push(function (S) {
  const G = Gm();
  if (!S || S.step !== 'c1_pit' || !S.q.inPit || C1(S).resolved || G.cineOn || GG.UI.busy()) return null;
  if (G.dist(PIT.x, PIT.z) >= 3.4) return null;
  return [{ x: PIT.x, z: PIT.z, y: 1, d: -1, story: true, noMagnet: true, key: 'c1Call', label: '형들을 부르기',
    use: () => {
      G.P.emote = { k: 'pray', t: 0, dur: 4 };
      say([T('요셉은 형들을 불렀습니다. 아무도 대답하지 않자, 무릎을 꿇고 하나님께 부르짖었습니다.'),
        T('훗날 형들은 「그가 우리에게 애걸할 때에 그 마음의 괴로움을 보고도 듣지 아니하였으므로」라고 말했습니다.', '창세기 42:21')],
      () => { C1(S).resolved = 1; G.checkStep(); });
    } }];
});

Object.assign(steps.c1_pit, {
  obj: '빈 구덩이에서 형들을 부르기', list: () => [], target: () => null,
  enter(S, G) { stage(S, G); S.q.inPit = 1; },
  check: S => !!C1(S).resolved || !!(C1(S).call && Object.keys(C1(S).call).length && C1(S).pray) || !!(S.q.shout && S.q.pitPray),
  done(S, G, next) { S.time = G.clockTo(S, 18, 1); G.P.emote = null; cinSold(S, G, next); }
});

Object.assign(steps.c1_caravan, {
  obj: '이스마엘 대상과 함께 애굽으로', list: () => [], target: () => null,
  enter(S, G) { stage(S, G); S.q.inPit = 0; S.q.cNight = 0; GG.Cine.hold = true; setTimeout(() => { if (G.S() === S && S.step === 'c1_caravan') cinJourney(S, G); }, 30); }
});
Object.assign(steps.c1_market, {
  obj: '애굽의 노예 장터',
  enter(S, G) { stage(S, G); S.q.follow = null; cinMarket(S, G); }
});

/* the bowl goes from the child's hand into his, he drinks, and the same look goes on up into the stars */
function cinCaravanNight(S, G, next) {
  const [x, z] = SPOTS.caravanNight, h = hAt(x, z), A = [x - 0.4, z - 2.6], W = [x + 0.03, h + 0.8, z - 2.63], rig = () => G.P.rig || {};
  let on = 0;
  cine([
    { hour: 21.8, cut: true, keepFrame: true, fn: () => { RT.car = null; place('camel1', x + 5, z - 3, -1.2); place('ishBoy', x + 0.4, z - 2.66, -1.5, { act: 'hand3' }); for (const id of CAR_IDS) { const n = G.npc(id); if (n) { n.cineSpeed = 0; n.atWork = false; } } /* (the march is over: nobody treads on the spot) */
        G.teleport(A[0], A[1], 1.64); cpose('sitHand3', 0, true); rig().up3 = 0; RT.nightCup = 1; RT.t3 = 0; RT.it3 = [{ k: 'bowl', who: 'ishBoy', to: 'hero', at: 2.3, dy: -0.01 }]; hands3('ishBoy', { p: W }, null, 0.55, 0); hands3('hero', { p: W }, null, 0, 0); },
      cam: [x + 1.5, h + 1.3, z - 5.3], cam2: [x + 1.1, h + 1.15, z - 4.9], look: [x + 0.02, h + 0.78, z - 2.6], fov: 0.72, dur: 5.6, music: 'j_night',
      each: t => { RT.t3 = t; hands3('ishBoy', { p: W }, null, 0.55 + 0.45 * sst(0.3, 1.4, t) - sst(2.6, 3.6, t), 0); hands3('hero', { p: W }, null, sst(0.9, 2.1, t) * (1 - 0.6 * sst(2.8, 3.8, t)), 0); if (t > 2.3 && !on) { on = 1; G.sfx('gather', { vol: 0.35 }); } },
      t: '대상이 광야에서 밤을 보낼 때, 아이 하나가 요셉에게 물을 건넸습니다.' },
    { fn: () => { RT.it3 = [{ k: 'bowl', who: 'hero', dy: -0.01 }]; walkTo('ishBoy', x + 2.2, z - 0.9, 1); }, keepFrame: true, cam: [x + 0.95, h + 0.72, z - 3.5], cam2: [x + 0.8, h + 0.5, z - 3.4],
      look: t => { const k = sst(3.2, 8.5, t); return [x - 0.4 - 0.5 * k, h + 0.84 + 1.15 * k, z - 2.6 + 0.4 * k]; }, fov: 0.74, fov2: 0.9, dur: 10.5,
      each: t => { RT.t3 = t; const d = sst(0.2, 1.1, t) * (1 - sst(2.1, 3.1, t)), m = mouth3('hero'); rig().up3 = 0.35 * d + sst(2.7, 4.2, t); hands3('hero', { p: d > 0.02 && m ? mix3(W, [m[0] + 0.05, m[1] - 0.06, m[2]], d) : W }, null, 0.4 + 0.6 * d, 0); },
      t: '요셉은 별을 올려다보며 야곱이 들었던 말씀을 떠올렸습니다. 「내가 너와 함께 있어 네가 어디로 가든지 너를 지키며…」', ref: '창세기 28:15' }
  ], () => { RT.nightCup = 0; RT.it3 = null; rig().up3 = 0; free3('hero', 'ishBoy'); S.q.night = 1; S.day += 4; S.time = G.clockTo(S, 8.4, 1); if (next) next(); });
}
