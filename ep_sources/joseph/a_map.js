/* 약속의 길 — 요셉 편 · 꿈꾸는 자 (창세기 37–42장)
   구성: 그림책 오프닝(라헬의 아들, 채색옷, 두 꿈) → 프롤로그 튜토리얼(헤브론 → 세겜 → 도단: 형들을 찾아서) → 1장 구덩이(구덩이에
        던져짐 · 은 이십에 팔림 · 야곱의 애통 · 이스마엘 대상과 광야 길) → 2장 보디발의 집(애굽 말 배우기 · 종에서 가정 총무로 ·
        유혹을 피함 · 누명) → 3장 왕의 옥(차꼬 · 간수장의 신뢰 · 두 관원장의 꿈 · 잊힌 이 년) → 4장 바로의 꿈(꿈속 나일 강가 ·
        해석 · 총리 임명 · 버금 수레 행차) → 5장 일곱 해 풍년(곳간 · 므낫세와 에브라임) → 6장 일곱 해 흉년(곳간을 엶 · 형들의 절)
   지도: 동쪽은 가나안 산지(헤브론 골짜기 · 세겜 들판 · 도단 평원), 가운데는 광야, 서쪽은 나일 강이 흐르는 애굽. */
'use strict';
(function (G) {
const { fbm, vnoise, smooth, lerp, clamp, rng, m4, m4trs, m4mul, Rig, AB, HB, HBK, HBI, animAnimal, animHuman, R } = G;
const say = (l, cb) => G.UI.say(l, cb), narr = (c, cb) => G.UI.narr(c, cb);
const NM = {
  scribeR: '왕궁 서기관', maid: '여종', /* v18.21 these two spoke under their code names */
  jacob: '야곱', benjamin: '베냐민', reuben: '르우벤', simeon: '시므온', levi: '레위', judah: '유다', dan: '단', naphtali: '납달리', gad: '갓', asher: '아셀',
  issachar: '잇사갈', zebulun: '스불론', man: '들의 사람', ishmael: '이스마엘 상인', ishBoy: '대상의 아이', midian: '미디안 상인', dinah: '디나', leah: '레아', hServ: '야곱의 종',
  auctioneer: '노예 상인', potiphar: '보디발', wife: '보디발의 아내', ameni: '늙은 종 아메니', neb: '청지기 네브', cook: '요리사 헤누', gardener: '정원지기 앙쿠', boy: '소 치는 아이 파이',
  weaver: '베 짜는 여인 타뮈', scribe: '서기관 이피', guest1: '왕궁 관리', guest2: '신전 제사장', guest3: '군대 장교', keeper: '간수장', cupbearer: '술 맡은 관원장', baker: '떡 굽는 관원장',
  oldP: '늙은 죄수', youngP: '어린 죄수', prisA: '키 큰 죄수', prisB: '수염 긴 죄수', messenger: '바로의 사자', pharaoh: '바로', magician: '애굽의 점술가', sage: '애굽의 현인',
  asenath: '아스낫', manasseh: '므낫세', ephraim: '에브라임', overseerW: '서쪽 마을 촌장', overseerS: '남쪽 마을 촌장', overseerC: '성읍 감독관', brick: '벽돌공 우니',
  farmer: '애굽 농부', woman: '애굽 여인', elder: '애굽 노인', sidon: '시돈의 상인', edom: '에돔의 목자', canaan: '가나안의 나그네', steward2: '요셉의 청지기',
  cartMan: '왕궁 수레지기 호리', kaiClerk: '서기 카이' /* v18.58 these two spoke under their code names */ };
const J = (t, ref, e) => ({ n: '요셉', t, ref, e });
const N = (id, t, ref, e) => ({ n: NM[id] || id, t, ref, e });
const T = (t, ref, e) => ({ n: '', t, ref, e });
const EG = (id, eg, ko, e) => ({ n: NM[id] || id, t: eg + (ko ? '\n(' + ko + ')' : ''), say: ko || eg, e }); // Egyptian line, Korean gloss

// ------------------------------------------------------------------ MAP
/* v18.35 the dream land stands far off the map (js/dreamworld.js) */
const DWX = 2000, DWZ = 0, DWY = 240; G.DWORLD = { X: DWX, Z: DWZ, Y: DWY };
const SIZE = 480;
const nileX = z => -92 + 13 * Math.sin(z / 74) + 5 * Math.sin(z / 23 + 1);
const brookZ = x => 84 + 4 * Math.sin(x / 9);                        // 헤브론 북쪽 마른 시내(와디)
const FORDS = [-60, 100];
const tentLots=[
  [168,146,.25,1.3,'jacob'], [163,162,.9,1,'loom'], [189,141,-1.1,1,'bread'],
  [184,158,-2.24,1,'bed'], [151,-156,.6,1,'brothers']
];
const PIT = { x: 168, z: -140, r: 3.0, wall: 2.35, depth: 4.4 };       // 도단의 빈 구덩이 (창 37:24)
const ROADS = [
  /* v18.67 the road winds through the hill country (Hebron → Shechem ≈ 320 m, Shechem → Dothan ≈ 190 m): Joseph walks it day by day */
  [[176, 146], [178, 130], [160, 120], [134, 112], [128, 96], [146, 86], [176, 82], [192, 74], [194, 58], [176, 50], [150, 46], [134, 36], [140, 22], [162, 16], [186, 10], [186, 4], [184, -30], [178, -48], [156, -56], [136, -66], [138, -82], [160, -90], [169, -104], [165, -132]],   // 헤브론 → 세겜 → 도단
  [[156, 119], [148, 108], [143, 92], [140, 74], [142, 57], [134, 36]],
  [[234, -158], [200, -154], [166, -150]],                                                                          // 길르앗 → 도단 (대상의 길)
  [[160, -150], [130, -124], [96, -84], [64, -34], [44, 24], [30, 76], [10, 108], [-6, 118]],                        // 도단 → 광야 → 애굽
  [[-6, 118], [-20, 92], [-28, 72], [-28, 26], [-29, 14]], [[-28, 26], [-24, -30], [-22, -60], [-24, -100], [-28, -124], [-30, -140]], // 애굽 동쪽 길: 장터 → 보디발 → 옥 → 성읍 → 궁
  [[-24, -112], [6, -130]], [[-20, -66], [14, -64]], [[-22, -84], [10, -94]],                                        // 총리의 집, 곳간, 온의 신전
  [[-30, -60], [-80, -60], [-112, -58], [-136, -44]], [[-12, 100], [-74, 100], [-118, 104], [-142, 124]],            // 서쪽 나루 → 마을들
  [[2, 52], [-6, 52]], [[-136, -44], [-150, -24]], [[-142, 124], [-158, 146]]];
window.G.WAYS = ROADS; /* v69 the ground shader draws edges and ruts from them (js/core.js) */
function segD(x, z, a, b) { const vx = b[0] - a[0], vz = b[1] - a[1], wx = x - a[0], wz = z - a[1]; const t = clamp((wx * vx + wz * vz) / (vx * vx + vz * vz), 0, 1); return Math.hypot(wx - vx * t, wz - vz * t); }
function roadD(x, z) { let b = 1e9; for (const r of ROADS) for (let i = 0; i < r.length - 1; i++) { const d = segD(x, z, r[i], r[i + 1]); if (d < b) b = d; } return b; }
const PADS = [
  { x: 176, z: 152, r: 20, set: 1 }, { x: 186, z: 32, r: 7 }, { x: 188, z: -12, r: 16 }, { x: 160, z: -148, r: 20, set: 1 },          // 가나안
  { x: -8, z: 118, r: 17, set: 1 }, { x: -28, z: 53, r: 31, set: 1 }, { x: -30, z: 2, r: 21, set: 1 }, { x: -22, z: -74, r: 30, set: 1 },  // 장터 · 보디발 · 옥 · 성읍
  { x: -30, z: -162, r: 34, set: 1, dh: 0.4 }, { x: 10, z: -140, r: 13, set: 1 }, { x: 16, z: -64, r: 9, set: 1 }, { x: 12, z: -96, r: 12, set: 1 },  // 궁 · 총리의 집 · 곳간 · 신전
  { x: -140, z: -40, r: 22, set: 1 }, { x: -145, z: 128, r: 22, set: 1 }, { x: -152, z: -20, r: 8, set: 1 }, { x: -160, z: 150, r: 8, set: 1 },
  { x: -78, z: -200, r: 22, keep: 1 }, { x: 6, z: 56, r: 16 }];
/* v72 what stands near the western and southern rim of the land: x, z, radius (see rimK) */
const RIM = [-226,226,7.4,-205.9,0,8,-9.6,190,6.8,-191,80,6.8,-210.4,128,6.8,-204.4,-90,6.8,-185,86,5.9,-206,128,5.3,-200,-90,5.3,-201.5,0,7.6,-14,190,5.3,-197,83.8,3.7,86.6,197.1,3.5,80.3,193,4.7,41.4,201.1,4,60.1,188,4.5,114.2,189.7,3,-187.1,92,4,-194.9,92,4,37.8,184.7,4.1,74.2,201.3,2.8,-188.8,50.9,4,75.6,186.9,2.6,47.9,182.7,2.6,-165.2,199.6,2.5,-201.1,-46.9,3.8,58.6,189.8,2.4,76.8,189.7,2.3,83.3,189.8,2.2,-179.3,-119.4,2.1,-199.6,-5.2,2.1,95.3,188.2,3.3,67,191.6,2.1,85,188.1,2.1,70.6,187.9,2.1,103.1,194.8,2.1,51.4,179.1,2,74.4,193.5,2,72.7,197.8,2,34.4,179,1.9,51.5,183.1,1.9,-125.5,180.5,1.9,38.2,189.8,1.9,46.9,195.5,1.9,-21.9,178.8,1.9,39.4,179.7,1.9,74.4,197.2,1.8,95.3,190.3,1.8,-3,195,3.6,-1,197.8,1.7,-197,88.5,1.7,-11.2,179.4,1.6,-14.2,178.8,1.6,-9,200,1.6,25.8,191.4,1.6,-35.3,194.9,1.5,-5.6,196,1.4,-1.2,193.2,1.4,-181.6,113.7,1.4,24.8,182.9,1.4,-193.6,-66.6,1.4,-193.8,25.3,1.4,107.6,204.4,1.4,51.2,188.7,1.4,-201.5,-106.3,1.4,2.2,182.8,1.4,-190.4,173.2,1.4,-201.7,144.5,1.4,23.6,184.5,1.4,-183.2,137.3,1.4,116.7,196.2,1.3,-178.1,-104.6,1.2,-71.7,187,0.9,-182.2,13.6,0.9,-69.5,180,0.9,-62,197.4,0.9,-95.5,194,0.9,-77.1,201,0.9,-204.6,77.4,0.8,48.5,198.1,0.8,-198.9,135.7,0.8,14.6,203.3,0.8,-132.2,203,0.8,-195.3,19.5,0.8,-72.3,196.8,0.8,-55.7,179.4,0.8,-52.6,195.5,0.8,-201.7,120.6,0.8,-106.3,197.8,0.8,-105.6,185.3,0.8,-162.7,179.8,0.7,15.2,178.2,0.6,1.8,189.1,0.6,105,198.8,0.6];
const fert = (x, z) => 1 - smooth(34, 70, Math.abs(x - nileX(z)));     // 검은 땅 (범람원)
const goshK = (x, z) => 0.8 * (1 - smooth(16, 34, Math.hypot(x - 78, z - 56))); // v18.42 고센: 「애굽의 좋은 땅」(창 47:6) — 풀 많은 목초지 (색·풀만, 땅 높이는 그대로)
const canaanK = x => smooth(92, 126, x);
/* 피라미드 벌: 서쪽 사막의 벼랑이 일꾼 마을 한가운데를 지나, 집과 천막과 우물이 비탈에 걸려 아래쪽이 허공에 떠 있었다.
   이 벌에서는 벼랑을 나직한 모래 둔덕으로 낮추고, 남쪽 동굴 언덕(z -98)부터는 본디 높이로 돌아간다.
   북서쪽 모퉁이는 예전 저장의 방(homes.js CAND)이 얹힌 자리라 그대로 둔다. */
const gizaK = (x, z) => {
  const e = smooth(-195, -181, x); // 동굴 어귀(-200, -90)의 언덕은 그대로, 그 동쪽 비탈은 길고 완만하게
  return (1 - smooth(lerp(-125, -114, e), lerp(-98, -64, e), z)) * (1 - smooth(-206, -221, x) * smooth(-204, -219, z));
};
function baseH(x, z) {
  const C = canaanK(x);
  let h = 1.2 + fbm(x * 0.006 + 3, z * 0.006 - 2, 4) * 6;
  // Canaan hill country
  h += C * (2 + fbm(x * 0.011 + 11, z * 0.011 - 5, 4) * 22 + Math.max(0, fbm(x * 0.03, z * 0.03, 2) - 0.5) * 10);
  // the open desert between: dunes
  const D = smooth(18, 46, x) * (1 - C);
  if (D > 0) { const n1 = vnoise(x * 0.028 + 7, z * 0.04 - 3), ridge = 1 - Math.abs(2 * n1 - 1); h += D * (Math.pow(ridge, 1.7) * 4.2 + fbm(x * 0.014 - 9, z * 0.014 + 4, 3) * 4); }
  // Egypt: flat flood plain along the Nile, desert plateau beyond it on both sides
  const F = fert(x, z), west = smooth(-150, -185, x);
  h = lerp(h, 1.1 + fbm(x * 0.03, z * 0.03, 2) * 0.6, F * (1 - C));
  h += west * (1 - 0.66 * gizaK(x, z)) * (6 + fbm(x * 0.02, z * 0.02, 3) * 8);
  return h;
}
for (const p of PADS) p.h = (p.keep ? baseH(p.x, p.z) - 0.2 : baseH(p.x, p.z)) + (p.dh || 0);
const padAt = (x, z) => { for (const p of PADS) if (Math.hypot(x - p.x, z - p.z) < p.r) return p; return null; };
/* v18.36 great houses stand on level ground (floors were 1.3 m out of true inside one house) */
const LEVEL = [[-51, -5, 26, 70, 4, 7], [-45.5, -14.5, -10.5, 14.5, 4.8, 6], [-55, -5, -213.5, -142, 4.19, 10]];
const inLevel = (x, z, m) => LEVEL.some(q => x > q[0] - m && x < q[1] + m && z > q[2] - m && z < q[3] + m);
/* v50 the mouth of every cave stands on level ground (sand had drifted right through the opening) : [x, z, side it opens to] */
for (const [x, z, o] of [[-201.5, 0, 1], [96, -60, -1], [-206, 128, 1], [-118, 168, -1], [-200, -90, 1], [-14, 190, -1]]) LEVEL.push([o > 0 ? x - 4.4 : x - 3, o > 0 ? x + 3 : x + 4.4, z - 2.4, z + 2.4, height1(x + o * 1.5, z), 6]);
// The rail and its two posts must share a foundation. Taper the shelf
// back to the hillside outside each gate, clear of nearby tents and wells.
for(const [x,z,w,d,h,fall] of [
  [192,171,12,9,height1(190,169),8],
  [148,-175,14,10,height1(148,-175),7],
  [9,76,10,11,height1(9,76),5]
])LEVEL.push([x-w/2-.82,x+w/2+.82,z-d/2-.82,z+d/2+.82,h,fall]);
// Keep the two stone folds level. These local terraces do not alter the
// global town pads used to assign addresses in older saves.
const goshenYards=[[61,49,.2],[94,44,-.4]].map(([x,z,a])=>[x,z,Math.cos(a),Math.sin(a),height1(x,z)]);
function yardGround(x,z,h){
  if(x<44||x>111||z<27||z>66)return h;
  for(const [cx,cz,ca,sa,y] of goshenYards){
    const dx=x-cx,dz=z-cz,U=Math.abs(dx*ca-dz*sa),V=Math.abs(dx*sa+dz*ca);
    const d=Math.hypot(Math.max(0,U-7.021),Math.max(0,V-6.718));
    if(d<7.55)h=lerp(y,h,smooth(0,7.55,d));
  }
  return h;
}
/* 일꾼 마을의 터: 집과 우물, 천막과 돌터가 한 바닥에 선다. PADS·LEVEL에 넣으면 예전 저장의 집 주소와
   들풀 자리가 바뀌므로 고센 마당처럼 이 자리만 고른다. */
const workTown = { x0: -190, x1: -149, z0: -159, z1: -112, y: 3.4, fall: 13 };
function townGround(x, z, h) {
  const q = workTown, d = Math.hypot(Math.max(q.x0 - x, 0, x - q.x1), Math.max(q.z0 - z, 0, z - q.z1));
  return d < q.fall ? lerp(q.y, h, smooth(0, q.fall, d)) : h;
}
function height(x, z) { let h = height1(x, z); for (const q of LEVEL) { const dx = Math.max(q[0] - x, 0, x - q[1]), dz = Math.max(q[2] - z, 0, z - q[3]), d = Math.hypot(dx, dz); if (d < q[5]) h = lerp(h, q[4], 1 - smooth(0, q[5], d)); } return townGround(x, z, yardGround(x,z,h)); }
/* v72 the western and southern rim of the land: where a broken rock wall stood behind the sand there are long dunes now, a low one in front (gentle to windward, its slip face to leeward, never steeper than one can walk) and a higher one behind it.
   Nothing that stands anywhere moves: the ground is exactly as it was within 11 m of everything in RIM (trees, rocks, caves, camps, people, the sites of homes: x, z, radius) and goes over into the dunes softly beyond that. */
function rimK(x, z) {
  const e = Math.max(Math.abs(x), Math.abs(z)); if (e <= 196 || x > 112 || z < -84 || x > -190 && z < 190) return 0;
  let k = (1 - smooth(52, 92, x)) * smooth(-80, -52, z) * smooth(34, 60, Math.abs(x - nileX(z))) * smooth(196, 201, e);
  for (let i = 0; i < RIM.length && k > 0; i += 3) { const dx = x - RIM[i], dz = z - RIM[i + 1], r = RIM[i + 2] + 11, q = dx * dx + dz * dz; if (q < r * r) return 0; if (q < (r + 17) * (r + 17)) k *= smooth(0, 17, Math.sqrt(q) - r); }
  return k;
}
function rimDune(x, z) {
  const e = Math.max(Math.abs(x), Math.abs(z)), s = Math.atan2(z, x) * 215, c = 217.5 + 5 * Math.sin(s * 0.031 + 1.3) + 2.5 * Math.sin(s * 0.083 + 0.4);
  const wi = c - 198, h1 = Math.min(6.6 + 1.9 * Math.sin(s * 0.022 + 2) + 1 * Math.sin(s * 0.061), 0.35 * wi), d = e - c;
  return d < 0 ? h1 * smooth(0, 1, 1 + d / wi) : h1 * (1 - 0.36 * smooth(0, 10, d)) + (3.8 + 0.36 * h1) * smooth(6, 27, d);
}
function height1(x, z) {
  let h = baseH(x, z);
  for (const p of PADS) { const d = Math.hypot(x - p.x, z - p.z); if (d < p.r + 12) h = lerp(h, p.h, 1 - smooth(p.r, p.r + 12, d)); }
  const rd = roadD(x, z); if (rd < 7) { // roads cut a gentle shelf through the hills
    const C = canaanK(x); if (C > 0.1) { let lo = 1e9; for (const r of ROADS) for (let i = 0; i < r.length - 1; i++) if (segD(x, z, r[i], r[i + 1]) < 7) { const a = r[i], b = r[i + 1]; const vx = b[0] - a[0], vz = b[1] - a[1], t = clamp(((x - a[0]) * vx + (z - a[1]) * vz) / (vx * vx + vz * vz), 0, 1); lo = Math.min(lo, lerp(baseH(a[0], a[1]), baseH(b[0], b[1]), t)); }
      if (lo < 1e8) h = lerp(h, Math.min(h, lo + 0.5), (1 - smooth(3, 7, rd)) * C * 0.85); }
    h -= (1 - smooth(1.5, 5, rd)) * 0.15; }
  // Nile channel and its two fords
  const dn = Math.abs(x - nileX(z)); let ford = 0; for (const f of FORDS) ford = Math.max(ford, 1 - smooth(5, 12, Math.abs(z - f)));
  h = lerp(h, Math.min(h, 0.75), 1 - smooth(10, 24, dn)); h = lerp(h, lerp(-2.8, -0.72, ford), 1 - smooth(6, 12.5, dn));
  // a dry wadi north of Hebron (summer stream bed)
  if (x > 120) { const db = Math.abs(z - brookZ(x)); h -= (1 - smooth(1.2, 4.5, db)) * 0.55; }
  // the empty pit at Dothan
  // v12: a cistern cut straight down into level ground (it used to be a sloped bowl, so the stone shaft showed above the slope)
  const dp = Math.hypot(x - PIT.x, z - PIT.z); if (dp < 15) { const rim = padH(PIT.x, PIT.z); h = lerp(rim, h, smooth(7, 15, dp)); if (dp < PIT.wall + 2.4) h = lerp(rim - PIT.depth, h, smooth(PIT.wall + 0.95, PIT.wall + 2.4, dp)); } // the terrain grid is coarse: the cut is wide, and a ground collar (pitWell) covers its slope
  const e = Math.max(Math.abs(x), Math.abs(z));
  if(e>196){
    // Break up the continuous rim of the plateau with gullies and
    // alternating shoulders. Leave the pyramid precinct and roads intact.
    const old=22+10*fbm(x*.02,z*.02,2);
    const protect=1-(1-smooth(-153,-128,x))*(1-smooth(-94,-80,z));
    const arid=1-smooth(-39,72,x),rough=fbm(x*.059-3,z*.059+7,4);
    const cuts=fbm(x*.028+12,z*.028+14,4)*.787+rough*.213;
    const rock=lerp(cuts,smooth(.341,.634,cuts),arid*.627);
    const ridge=9.3+17.71*rock+2.8*(rough-.5)+6*(1-arid);
    // The desert wall stood on the far half of every pyramid. Behind the
    // precinct it is a lower dune, set back to the edge of the land.
    const giza=(1-protect)*gizaK(x,z);
    const opening=lerp(smooth(196,236,e),smooth(212,240,e)*0.6,giza);
    const depth=smooth(196,240,e+Math.min(1,opening*3)*(rough-.53)*13);
    const clear=protect*smooth(9,19,rd);
    const dune=rimK(x,z); // v72
    h+=dune>0?lerp(lerp(opening*old,depth*ridge,clear),rimDune(x,z),dune):lerp(opening*old,depth*ridge,clear);
  }
  return h;
}
function padH(x, z) { const p = padAt(x, z); return p ? p.h : baseH(x, z); }
PIT.floor = padH(PIT.x, PIT.z) - PIT.depth; PIT.rim = padH(PIT.x, PIT.z);
/* v16.9 the trodden-earth collar round the pit lies flush with the field, but the coarse terrain under it slopes down into the
   cut — people standing or walking on the collar sank into it (and the camera/drag shots dipped). The collar is a floor now. */
function pitFloor(x, z) { const d = Math.hypot(x - PIT.x, z - PIT.z); return d > PIT.wall + 0.3 && d < PIT.wall + 4.6 ? PIT.rim + 0.03 : null; }
function aridAt(x, z) { const C = canaanK(x); return clamp((1 - Math.max(fert(x, z), goshK(x, z))) * (1 - C) * 0.9 + C * 0.25, 0, 1); }
/* v72 for the light of the ground only (js/world.js groundForm), never for heights. How trodden a place is: roads, towns, yards, the workers' camp */
function trodAt(x, z) {
  let k = 1 - smooth(1.5, 3.3, roadD(x, z));
  for (const p of PADS) { const d = Math.hypot(x - p.x, z - p.z); if (d < p.r + 5) k = Math.max(k, (p.set ? 1 : 0.7) * (1 - smooth(p.r * 0.72, p.r + 4, d))); }
  const box = (x0, x1, z0, z1, f) => { const d = Math.hypot(Math.max(x0 - x, 0, x - x1), Math.max(z0 - z, 0, z - z1)); if (d < f) k = Math.max(k, 1 - smooth(0, f, d)); };
  box(workTown.x0 + 3, workTown.x1 - 3, workTown.z0 + 3, workTown.z1 - 3, 9); for (const q of LEVEL) box(q[0], q[1], q[2], q[3], 4); for (const q of goshenYards) box(q[0] - 7, q[0] + 7, q[1] - 7, q[1] + 7, 4);
  return k;
}
/* the painted dunes of the open desert: long waves across the wind, 27 m from crest to crest, gentle to windward and short to leeward, whose crests bend, join and end like the ripples'
   (the free room between rocks, trees and camps is nowhere wide enough to move the earth itself). out = slope in x, in z, and how much of the land's own small lumps give way to them. */
const WNDX = 0.9052, WNDZ = 0.4250;
function duneH(x, z) { const a = x * WNDX + z * WNDZ, w1 = vnoise(x * 0.019 + 41, z * 0.019 - 7) - 0.47, w2 = vnoise(x * 0.022 - 13, z * 0.022 + 29) - 0.5, ph = a * 0.2327 + 2.6 * (vnoise(x * 0.04 + 3, z * 0.04 + 17) - 0.5) + Math.atan2(w2, w1), q = ph - 0.55 * Math.sin(ph);
  return Math.sin(q) * smooth(0.02, 0.16, Math.hypot(w1, w2)) * (0.55 + 0.9 * vnoise(x * 0.013 + 71, z * 0.013 + 5)); }
function formAt(x, z, out) {
  const C = canaanK(x), e = Math.max(Math.abs(x), Math.abs(z)); let m = smooth(0.45, 0.9, (1 - Math.max(fert(x, z), goshK(x, z))) * (1 - C)) * (1 - smooth(192, 206, e)); if (m < 0.01) return;
  m *= 1 - trodAt(x, z); const rd = roadD(x, z); m *= smooth(2, 9, rd); for (const p of PADS) m *= smooth(p.r - 2, p.r + 9, Math.hypot(x - p.x, z - p.z)); if (m < 0.01) return;
  const h = duneH(x, z); out[0] = (duneH(x + 0.7, z) - h) / 0.7 * 0.95 * m; out[1] = (duneH(x, z + 0.7) - h) / 0.7 * 0.95 * m; out[2] = 0.45 * m;
}
function waterDist(x, z) { return Math.max(0, Math.abs(x - nileX(z)) - 8); }
// season of the land: 'normal' | 'plenty' | 'famine' (ch5/6 recolour the terrain)
let LAND = 'normal';
/* v18.35b indoors: tiled floors, so no grass grows through them */
const INDOOR = [[-41.5, -14.5, 26.5, 47], [-14, -7, 40, 50], [-18, -7, 59, 70], [-45, -15, -10, 14], [-54.5, -5.5, -213, -163]];
function color(x, z, h, ny) { const c = color1(x, z, h, ny); for (const q of INDOOR) if (x > q[0] && x < q[1] && z > q[2] && z < q[3]) { c[3] = 0; break; } return c; }
function color1(x, z, h, ny) {
  const n = fbm(x * 0.045, z * 0.045, 3), n2 = vnoise(x * 0.18, z * 0.18), C = canaanK(x), F = Math.max(fert(x, z), goshK(x, z)) * (1 - C);
  const sand = [0.76 + n * 0.12, 0.575 + n * 0.14, 0.345 + n * 0.12 + n2 * 0.025]; /* v29 golden, not cream */
  let c = sand, dens = 0.08 + n * 0.08;
  // Canaan: green-gold hill pasture with grey limestone
  if (C > 0) { const dry = smooth(0.35, 0.7, n + 0.15 * (1 - ny));
    const g = [0.285 + dry * 0.25 + n2 * 0.05, 0.455 + dry * 0.075 + n2 * 0.035, 0.195 + dry * 0.055]; /* v29 fresh yellow-green meadow, straw-green where it is dry (it was mint next to lemon) */
    c = c.map((v, i) => lerp(v, g[i], C));
    dens = lerp(dens, 0.93 - 0.38 * dry, C);
    const rock = smooth(0.3, 0.5, 1 - ny) * 0.9 + Math.max(0, n2 - 0.72) * 2; if (rock > 0) { c = c.map((v, i) => lerp(v, [0.72, 0.69, 0.62][i] * (0.92 + n2 * 0.1), clamp(rock, 0, 1) * C)); dens *= 1 - clamp(rock, 0, 0.9); } }
  // Egypt: black fertile soil and green fields near the river
  if (F > 0) { const lush = LAND === 'famine' ? [0.62, 0.52, 0.34] : LAND === 'plenty' ? [0.3, 0.6, 0.2] : [0.34, 0.50, 0.20];
    const soil = LAND === 'famine' ? [0.55, 0.46, 0.33] : [0.32, 0.28, 0.2];
    const growth = smooth(-0.42, 0.26, Math.sin(x*0.21+n) * Math.sin(z*0.17+n2));
    const field = soil.map((v,i) => lerp(v,lush[i],growth));
    c = c.map((v, i) => lerp(v, lerp(field[i], lush[i], 0.5) * (0.92 + n * 0.12), F)); dens = lerp(dens, LAND === 'famine' ? 0.12 : LAND === 'plenty' ? 1 : 0.85, F); }
  // rocky desert plateaus
  const west = smooth(-150, -185, x); if (west > 0) { c = c.map((v, i) => lerp(v, [0.82, 0.63, 0.41][i] * (0.94 + n2 * 0.08), west)); dens *= 1 - west; }
  if (x > 120) { const db = Math.abs(z - brookZ(x)); if (db < 3.5) { const k = 1 - smooth(1.2, 3.5, db); c = c.map((v, i) => lerp(v, [0.7, 0.66, 0.58][i] * (0.9 + n2 * 0.2), k)); dens *= 1 - k * 0.8; } }
  const dw = waterDist(x, z); if (dw < 6) { const k = 1 - smooth(1.5, 6, dw); c = c.map((v, i) => lerp(v, [0.42, 0.4, 0.3][i], k * 0.8)); dens *= 1 - k * 0.7; }
  for (const p of PADS) if (p.set) { const d = Math.hypot(x - p.x, z - p.z); if (d < p.r) { const k = (1 - smooth(p.r * (0.38 + 0.3 * n2), p.r * (0.8 + 0.2 * n), d)) * (C > 0.5 ? 0.45 + 0.55 * smooth(0.22, 0.55, vnoise(x * 0.33 + 5, z * 0.33)) : 1); /* v29 trodden earth with grass creeping back in, not one flat beige disc */ const pc = C > 0.5 ? [0.72, 0.61, 0.44] : [0.80, 0.67, 0.47]; c = c.map((v, i) => lerp(v, pc[i] * (0.95 + n2 * 0.08), k * 0.85)); dens *= 1 - k; } }
  const rd = roadD(x, z); if (rd < 3) {
    const k = 1 - smooth(0.8, 2.35 + n2 * 0.6, rd);
    c = c.map((v, i) => lerp(v, [0.77, 0.62, 0.44][i] * (0.87 + 0.18 * n2), k * 0.96));
    dens *= 1 - k;
  }
  const dp = Math.hypot(x - PIT.x, z - PIT.z); if (dp < PIT.r + 2) { c = dp < PIT.wall + 0.6 ? [0.42, 0.355, 0.285] : [0.55, 0.47, 0.38]; dens = 0; }
  { const db = Math.hypot(x - SPOTS.restBed[0], z - SPOTS.restBed[1]); if (db < 2.8) dens *= smooth(1.7, 2.8, db); } /* v18.42 trampled ground round the first night's straw bed: no grass through Joseph's body */
  const e = Math.max(Math.abs(x), Math.abs(z)); if (e > 196) { const k = smooth(196, 225, e); c = c.map((v, i) => lerp(v, C > 0.5 ? [0.58, 0.56, 0.48][i] : [0.78, 0.64, 0.46][i], k)); const kd = rimK(x, z); if (kd > 0) c = c.map((v, i) => lerp(v, [0.84, 0.64, 0.405][i], kd)), dens *= 1 - kd; }
  // Feet have worn the grass away under the tents and the small mats.
  if (x>144 && x<196 && (z>135 && z<169 || z>-163 && z<-149)) {
    for(const [tx,tz,ry,scale] of tentLots) {
      const dx=x-tx, dz=z-tz;
      if(Math.abs(dx)>6 || Math.abs(dz)>6)continue;
      const u=Math.abs(dx*Math.cos(ry)-dz*Math.sin(ry))/scale;
      const v=Math.abs(dz*Math.cos(ry)+dx*Math.sin(ry)-.183)/scale;
      dens*=smooth(.06,1.31,Math.max(u-3.12,v-2.78));
    }
    dens*=smooth(1.92,2.87,Math.hypot(x-164.381,z-158.542));
    dens*=smooth(1.96,2.94,Math.hypot(x-179.673,z-153.278));
  }
  // Foot traffic and the sweep of the oxen keep the threshing circle bare.
  if (Math.abs(x - THRESH5[0]) < 6 && Math.abs(z - THRESH5[1]) < 6) {
    const k = 1 - smooth(3.68, 4.86, Math.hypot(x - THRESH5[0], z - THRESH5[1]));
    dens *= 1 - k;
    c = c.map((v, i) => lerp(v, [0.78, 0.655, 0.468][i], k * 0.81));
  }
  if (LAND === 'famine') dens *= 0.35;
  return [c[0], c[1], c[2], dens];
}
// named places
const TANNUR = { x: -10.6, z: 42.7, f: 0 }; window.G.TANNURS = [TANNUR]; /* v48 the kitchen's bread oven; f = the way the baker looks (js/labor.js stands him there) */
const SPOTS = {
  hebron: [176, 152], jacobTent: [170, 147], josephTent: [183, 157], bedHeb: [184.21, 158.61], log: [181.1, 84], restOak: [186, 32], restBed: [189.2, 32.4], /* v18.41 off the road, in front of the oak beside the fire */
  waystone: [181, 131], shadeOak: [139, 108], micah: [160, 97], micahTent: [165, 101], micahLamb: [116, 90], hamlet: [118, 32], hamletWell: [124, 29], shechemView: [146, 19], clue4: [200, -6], gorge: [137, -74], dothanWell: [158, -98], /* v18.67 the prologue's new places (e_prologue.js) */
  shechem: [188, -12], clue1: [178, -6], clue2: [197, -21], clue3: [186, -31], manSpot: [196, -36], dothanView: [169, -100], dothanCamp: [160, -148],
  caravanStart: [200, -154], caravanNight: [60, -28], egyptGate: [26, 86], market: [-8, 118], block: [-10, 114],
  pGate: [-28, 71], pHouse: [-28, 42], quarters: [-45, 53], kitchen: [-12, 45], well: [-38, 61], pool: [-18, 58], store: [-12, 64], loom: [-44, 64], quern: [-12.3, 45.2],
  flax: [6, 44], barley: [6, 61], cattle: [9, 76], canal: [-16, 78.4], prisonGate: [-30, 14], cell: [-18, -5.5], window: [-18, -8], yard: [-32, 3], keeperHouse: [-19, 7], basin: [-40, 9],
  city: [-22, -72], granaryA: [16, -64], temple: [12, -96], palaceGate: [-30, -140], throne: [-30, -175], court: [-30, -166], josephHouse: [10, -140], dream: [-78, -200],
  westVillage: [-140, -40], granaryB: [-152, -20], southVillage: [-145, 128], granaryC: [-160, 150], fordN: [-92, -60], fordS: [-80, 100] };
const PLACES = [{ n: '헤브론 골짜기', x: 176, z: 152, k: 'town' }, { n: '상수리나무 쉼터', x: 186, z: 32 }, { n: '세겜 들판', x: 188, z: -12, k: 'town' }, { n: '도단', x: 160, z: -148, k: 'town' },
  { n: '광야 길', x: 70, z: -30 }, { n: '노예 장터', x: -8, z: 118, k: 'town' }, { n: '보디발의 집', x: -28, z: 53, k: 'town' }, { n: '왕의 옥', x: -30, z: 2 }, { n: '왕의 도성', x: -22, z: -72, k: 'town' },
  { n: '바로의 궁', x: -30, z: -162, k: 'town' }, { n: '총리의 집', x: 10, z: -140 }, { n: '성읍 곳간', x: 16, z: -64 }, { n: '온의 신전', x: 12, z: -96 }, { n: '나일 강', x: -96, z: 20 },
  { n: '서쪽 마을', x: -140, z: -40, k: 'town' }, { n: '남쪽 마을', x: -145, z: 128, k: 'town' }, { n: '피라미드', x: -200, z: -170 }, { n: '고센 땅 (애굽 동쪽 목초지)', x: 78, z: 60 }, { n: '북쪽 나루', x: -92, z: -60 }, { n: '남쪽 나루', x: -80, z: 100 }];
