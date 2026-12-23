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

function cinCaravanNight(S, G, next) {
  const [x, z] = SPOTS.caravanNight, h = hAt(x, z);
  cine([
    { hour: 20.6, fn: () => { RT.car = null; place('ishBoy', x + 0.8, z - 2.8, -1.5, { act: 'present' });
        place('camel1', x + 5, z - 3, -1.2); G.teleport(x - 0.4, z - 2.6, 0.2); cpose('sitg', 0, true); },
      cam: [x + 3, h + 1.4, z - 6], look: [x, h + 0.9, z - 2], dur: 5, music: 'j_night',
      t: '대상이 광야에서 밤을 보낼 때, 아이 하나가 요셉에게 물을 건넸습니다.' },
    { cam: [x - 0.2, h + 0.5, z - 3.2], look: [x - 6, h + 30, z + 14], dur: 6,
      t: '요셉은 별을 올려다보며 야곱이 들었던 말씀을 떠올렸습니다. 「내가 너와 함께 있어 네가 어디로 가든지 너를 지키며…」', ref: '창세기 28:15' }
  ], () => { cpose(null); S.q.night = 1; S.day += 4; S.time = G.clockTo(S, 8.4, 1); if (next) next(); });
}
