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
function segD(x, z, a, b) { const vx = b[0] - a[0], vz = b[1] - a[1], wx = x - a[0], wz = z - a[1]; const t = clamp((wx * vx + wz * vz) / (vx * vx + vz * vz), 0, 1); return Math.hypot(wx - vx * t, wz - vz * t); }
function roadD(x, z) { let b = 1e9; for (const r of ROADS) for (let i = 0; i < r.length - 1; i++) { const d = segD(x, z, r[i], r[i + 1]); if (d < b) b = d; } return b; }
const PADS = [
  { x: 176, z: 152, r: 20, set: 1 }, { x: 186, z: 32, r: 7 }, { x: 188, z: -12, r: 16 }, { x: 160, z: -148, r: 20, set: 1 },          // 가나안
  { x: -8, z: 118, r: 17, set: 1 }, { x: -28, z: 53, r: 31, set: 1 }, { x: -30, z: 2, r: 21, set: 1 }, { x: -22, z: -74, r: 30, set: 1 },  // 장터 · 보디발 · 옥 · 성읍
  { x: -30, z: -162, r: 34, set: 1, dh: 0.4 }, { x: 10, z: -140, r: 13, set: 1 }, { x: 16, z: -64, r: 9, set: 1 }, { x: 12, z: -96, r: 12, set: 1 },  // 궁 · 총리의 집 · 곳간 · 신전
  { x: -140, z: -40, r: 22, set: 1 }, { x: -145, z: 128, r: 22, set: 1 }, { x: -152, z: -20, r: 8, set: 1 }, { x: -160, z: 150, r: 8, set: 1 },
  { x: -78, z: -200, r: 22, keep: 1 }, { x: 6, z: 56, r: 16 }];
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
    h+=lerp(opening*old,depth*ridge,clear);
  }
  return h;
}
function padH(x, z) { const p = padAt(x, z); return p ? p.h : baseH(x, z); }
PIT.floor = padH(PIT.x, PIT.z) - PIT.depth; PIT.rim = padH(PIT.x, PIT.z);
/* v16.9 the trodden-earth collar round the pit lies flush with the field, but the coarse terrain under it slopes down into the
   cut — people standing or walking on the collar sank into it (and the camera/drag shots dipped). The collar is a floor now. */
function pitFloor(x, z) { const d = Math.hypot(x - PIT.x, z - PIT.z); return d > PIT.wall + 0.3 && d < PIT.wall + 4.6 ? PIT.rim + 0.03 : null; }
function aridAt(x, z) { const C = canaanK(x); return clamp((1 - Math.max(fert(x, z), goshK(x, z))) * (1 - C) * 0.9 + C * 0.25, 0, 1); }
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
  const e = Math.max(Math.abs(x), Math.abs(z)); if (e > 196) { const k = smooth(196, 225, e); c = c.map((v, i) => lerp(v, C > 0.5 ? [0.58, 0.56, 0.48][i] : [0.78, 0.64, 0.46][i], k)); }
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

// ------------------------------------------------------------------ props for this episode
const PI = Math.PI;
const WHITE = 0xeee6d2, SAND = 0xe4d2a9, LAPIS = 0x2c5aa0, OCHRE = 0xb3472e, TURQ = 0x2f8a77, GOLD = 0xd9a73a, MUD = 0xc49a6c, WOOD = 0x7a5a3a, LINEN = 0xf4efe2;
const band = (g, M, w, y, d, z) => { g.box(w, 0.22, 0.04, { m: M, at: [0, y, z], c: (x) => [LAPIS, OCHRE, TURQ, GOLD][Math.floor((x + w) * 1.4) % 4], j: 0 }); };
/* v18.35 pools you can stand in: the rim is a little step (EP.floor), the bed is the ground, the water comes up to the ankles; only people on a schedule are kept out by a collider */
G.WADE = []; G.wade = (W, x, z, w, d) => { G.WADE.push({ x, z, w, d, y: W.heightAt(x, z) }); for (const s of [1, -1]) { W.addCol({ x, z: z + s * (d / 2 + 0.2), w: w + 0.8, d: 0.4, h: 0.42, npcOnly: true }); W.addCol({ x: x + s * (w / 2 + 0.2), z, w: 0.4, d, h: 0.42, npcOnly: true }); } };
const ENVX = {
  egWall(g, M, r, len, h, col) { h = h || 3; const c = col || WHITE; g.box(len, h, 0.7, { m: M, at: [0, h / 2, 0], c, j: 0.02 }); g.box(len + 0.1, 0.18, 0.86, { m: M, at: [0, h + 0.06, 0], c: 0xd8c8a8, j: 0.02 }); },
  mudWall(g, M, r, len, h) { h = h || 2.4; const n = Math.max(1, Math.round(len / 2)); for (let i = 0; i < n; i++) g.box(len / n + 0.02, h, 0.6, { m: M, at: [-len / 2 + (i + 0.5) * len / n, h / 2, 0], c: [0xc49a6c, 0xbc9264, 0xcaa274][i % 3], j: 0.03 }); },
  tileFloor(g, M, r, w, d, a, b, t) { t = t || 1.5; const nx = Math.max(1, Math.round(w / t)), nz = Math.max(1, Math.round(d / t)), tw = w / nx, td = d / nz; for (let i = 0; i < nx; i++) for (let k = 0; k < nz; k++) g.box(tw - 0.026, 0.039, td - 0.026, { m: M, at: [-w / 2 + (i + 0.5) * tw, -0.0065, -d / 2 + (k + 0.5) * td], c: (i + k) % 2 ? (a || 0xe8dcc4) : (b || 0xcdbb98), j: 0.015 }); g.box(w, 0.03, d, { m: M, at: [0, -0.009, 0], c: 0x9a8a6a, j: 0 }); },
  pillarEg(g, M, r, h) { h = h || 4; g.cyl(0.42, 0.46, 0.22, 12, { m: M, at: [0, 0.11, 0], c: 0xcdbb98, j: 0 }); g.cyl(0.3, 0.34, h - 0.3, 12, { m: M, at: [0, (h - 0.3) / 2, 0], c: SAND, j: 0.02 }); g.cyl(0.46, 0.3, 0.5, 12, { m: M, at: [0, h - 0.45, 0], c: TURQ }); for (const y of [0.3, 0.5, 0.7]) g.cyl(0.33, 0.33, 0.14, 12, { m: M, at: [0, h * y, 0], c: y === 0.5 ? LAPIS : OCHRE, j: 0 }); },
  brickTower(g, M, r, w, d, h) { g.box(w, h, d, { m: M, at: [0, h / 2, 0], c: 0xd8c8a8, j: 0.03 }); g.box(w + 0.3, 0.4, d + 0.3, { m: M, at: [0, h + 0.2, 0], c: 0xc4b08a }); for (const s of [1, -1]) g.box(w + 0.02, 0.35, 0.02, { m: M, at: [0, h * 0.72, s * (d / 2 + 0.01)], c: 0x2c5aa0, j: 0 }); for (let i = 0; i < Math.floor(w / 0.7); i++) g.box(0.36, 0.3, d + 0.36, { m: M, at: [-w / 2 + 0.35 + i * 0.7, h + 0.55, 0], c: 0xc4b08a, j: 0 }); }, /* v18.55 */
  slab(g, M, r, w, d, y) { g.box(w, 0.32, d, { m: M, at: [0, y + 0.16, 0], c: 0xe6dcc4, j: 0.02 }); g.box(w, 0.03, d, { m: M, at: [0, y - 0.015, 0], c: 0x27477e, j: 0 }); for (let i = 0; i < 260; i++) g.box(0.13, 0.02, 0.13, { m: M, at: [(r() - 0.5) * w, y - 0.04, (r() - 0.5) * d], ry: 0.78, c: 0xf0d070, j: 0 }); g.box(w + 0.3, 0.14, d + 0.3, { m: M, at: [0, y + 0.36, 0], c: 0xc8a050, j: 0 }); },
  frieze(g, M, r, len, y) { y = y || 3; g.box(len, 0.5, 0.03, { m: M, at: [0, y, 0], c: 0xf0e6cc, j: 0 }); g.box(len, 0.07, 0.04, { m: M, at: [0, y + 0.25, 0], c: LAPIS, j: 0 }); g.box(len, 0.07, 0.04, { m: M, at: [0, y - 0.25, 0], c: OCHRE, j: 0 }); const n = Math.floor(len / 0.62); for (let i = 0; i < n; i++) { const x = -len / 2 + (i + 0.5) * len / n; g.cyl(0.015, 0.1, 0.22, 6, { m: M, at: [x, y + 0.02, 0.02], s: [1, 1, 0.2], c: [TURQ, GOLD, OCHRE][i % 3], j: 0 }); g.sph(0.045, 6, 4, { m: M, at: [x + len / n / 2, y, 0.02], s: [1, 1, 0.3], c: LAPIS, j: 0 }); } },
  plainRoof(g, M, r, w, d, y, c) { g.box(w, 0.2, d, { m: M, at: [0, y + 0.1, 0], c: c || 0xd8c8a4, j: 0.02 }); for (let i = 0; i < 7; i++) g.box(w - 0.3, 0.1, 0.14, { m: M, at: [0, y - 0.05, -d / 2 + (i + 0.5) * d / 7], c: 0x7a5a3a, j: 0.03 }); },
  lintel(g, M, r, w, y0, y1) { g.box(w + 0.1, y1 - y0, 0.72, { m: M, at: [0, (y0 + y1) / 2, 0], c: WHITE, j: 0.02 }); g.box(w + 0.1, 0.16, 0.76, { m: M, at: [0, y0 + 0.1, 0], c: OCHRE, j: 0 }); },
  prisonWall(g, M, r, len, h) { h = h || 3.4; g.box(len, 0.9, 0.72, { m: M, at: [0, 0.45, 0], c: 0xa89a84, j: 0.05 }); g.box(len, h - 0.9, 0.6, { m: M, at: [0, 0.9 + (h - 0.9) / 2, 0], c: 0xe0d2b4, j: 0.02 }); g.box(len + 0.04, 0.22, 0.64, { m: M, at: [0, h - 0.55, 0], c: 0x2c5a8a, j: 0 }); g.box(len + 0.04, 0.08, 0.65, { m: M, at: [0, h - 0.7, 0], c: OCHRE, j: 0 }); g.box(len + 0.1, 0.2, 0.84, { m: M, at: [0, h + 0.04, 0], c: 0xcdbb98, j: 0.02 }); const n = Math.floor(len / 1.4); for (let i = 0; i < n; i++) g.box(0.5, 0.26, 0.5, { m: M, at: [-len / 2 + (i + 0.5) * len / n, h + 0.26, 0], c: 0xd8c8a8, j: 0.03 }); },
  portico(g, M, r, w, d, h, n, gap, colR) { // flat roof on painted papyrus columns + back wall: the open front hall of a great house
    h = h || 4; n = n || 6; if (gap) { /* v18.35 the hall of Potiphar's house goes on through the back wall */ const lw = gap[0] + w / 2, rw = w / 2 - gap[1]; g.box(lw, h, 0.6, { m: M, at: [-w / 2 + lw / 2, h / 2, -d / 2], c: WHITE, j: 0.02 }); g.box(rw, h, 0.6, { m: M, at: [w / 2 - rw / 2, h / 2, -d / 2], c: WHITE, j: 0.02 }); } else { g.box(w, h, 0.6, { m: M, at: [0, h / 2, -d / 2], c: WHITE, j: 0.02 }); band(g, M, w, h - 0.6, 0, -d / 2 + 0.31); }
    for (const s of [1, -1]) g.box(0.6, h, d, { m: M, at: [s * (w / 2 - 0.3), h / 2, 0], c: WHITE, j: 0.02 });
    for (let i = 0; i < n; i++) { const x = colR ? colR[0] + i * (colR[1] - colR[0]) / (n - 1) : -w / 2 + 1.2 + i * (w - 2.4) / (n - 1); g.cyl(0.3, 0.34, h - 0.3, 10, { m: M, at: [x, (h - 0.3) / 2, d / 2 - 0.5], c: SAND, j: 0.02 }); g.cyl(0.46, 0.3, 0.5, 10, { m: M, at: [x, h - 0.45, d / 2 - 0.5], c: TURQ }); g.cyl(0.32, 0.32, 0.16, 10, { m: M, at: [x, h * 0.7, d / 2 - 0.5], c: OCHRE }); }
    g.box(w + 0.6, 0.35, d + 0.4, { m: M, at: [0, h + 0.1, 0], c: 0xe6dcc4, j: 0.02 }); band(g, M, w + 0.6, h + 0.1, 0, d / 2 + 0.21);
    g.box(w - 1.4, 0.06, d - 1.4, { m: M, at: [0, colR ? -.034 : -.02, -0.2], c: (x, y, z) => (Math.floor(x * 0.8) + Math.floor(z * 0.8)) % 2 ? 0xd8c8a4 : 0xcab890, j: 0 }); },
  pavilion(g, M, r, w, d, h, col) { h = h || 2.6; for (const [x, z] of [[-w / 2, -d / 2], [w / 2, -d / 2], [-w / 2, d / 2], [w / 2, d / 2], [0, d / 2], [0, -d / 2]]) g.cyl(0.12, 0.14, h, 6, { m: M, at: [x, h / 2, z], c: WOOD });
    g.box(w + 0.6, 0.18, d + 0.6, { m: M, at: [0, h + 0.05, 0], c: col || 0xc8b48a, j: 0.04 }); for (let i = 0; i < 7; i++) g.cyl(0.05, 0.05, d + 0.8, 4, { m: M, at: [-w / 2 + i * w / 6, h + 0.18, 0], rx: PI / 2, c: 0x9a7a4a }); },
  /* v48 the oven with an open mouth: bread is slapped on its inner wall (the same shape as in js/labor.js, which lights and fills it) */
  tannur(g, M) { g.lathe([[0.37, 0], [0.395, 0.05], [0.395, 0.32], [0.37, 0.56], [0.34, 0.67], [0.335, 0.705], [0.31, 0.715], [0.286, 0.70]], 28, { m: M, c: 0xb07a52, j: 0.03 }); g.lathe([[0.286, 0.70], [0.284, 0.66], [0.296, 0.54], [0.31, 0.34], [0.305, 0.12], [0, 0.08]], 28, { m: M, c: 0x5a3626, j: 0.05 }); for (let i = 0; i < 9; i++) g.sph(0.05, 6, 4, { m: M, at: [Math.cos(i * 2.4) * 0.06 * Math.sqrt(i), 0.11, Math.sin(i * 2.4) * 0.06 * Math.sqrt(i)], c: i % 3 ? 0xd8602a : 0xff9a4a, j: 0.2 }); },
  oven(g, M) { g.lathe([[0.75, 0], [0.8, 0.4], [0.62, 0.9], [0.28, 1.15], [0.2, 1.2]], 12, { m: M, c: 0xb07448, j: 0.04 }); g.box(0.45, 0.4, 0.1, { m: M, at: [0, 0.35, 0.74], c: 0x2a1810, j: 0 }); g.sph(0.12, 6, 4, { m: M, at: [0, 0.3, 0.8], c: 0xff8a3a, j: 0.1 }); },
  quern(g, M) { g.box(1.0, 0.25, 0.55, { m: M, at: [0, 0.13, 0], c: 0x8a8278, j: 0.06, flat: true }); g.box(0.5, 0.14, 0.32, { m: M, at: [0.05, 0.32, 0], c: 0x9a9288, j: 0.06 }); g.sph(0.18, 6, 4, { m: M, at: [0.62, 0.12, 0.1], s: [1, 0.4, 1], c: 0xe8d8a0 }); },
  jars(g, M, r, n) { n = n || 4; for (let i = 0; i < n; i++) g.lathe([[0.06, 0], [0.24, 0.18], [0.27, 0.5], [0.16, 0.85], [0.1, 0.95], [0.13, 1.02]], 10, { m: M, at: [(i - (n - 1) / 2) * 0.62, 0, (i % 2) * 0.2], c: [0xc8865a, 0xb5673a, 0xd09868][i % 3] }); },
  shelves(g, M, r, kind) { g.box(2.4, 1.9, 0.5, { m: M, at: [0, 0.95, -0.15], c: 0x8a6a48, j: 0.03 }); for (const y of [0.55, 1.2]) g.box(2.5, 0.06, 0.62, { m: M, at: [0, y, 0.05], c: 0x6a4a30 });
    const col = { wine: 0x8a3a3a, oil: 0xd8b860, grain: 0xe2cfa0, figs: 0x6a4a6a }[kind] || 0xb5673a;
    for (let k = 0; k < 2; k++) for (let i = 0; i < 4; i++) { const y = 0.6 + k * 0.65; if (kind === 'grain') g.lathe([[0.12, 0], [0.2, 0.12], [0.19, 0.35], [0.09, 0.48], [0.12, 0.52]], 8, { m: M, at: [-0.9 + i * 0.6, y, 0.08], c: col }); else if (kind === 'figs') { g.cyl(0.22, 0.17, 0.2, 8, { m: M, at: [-0.9 + i * 0.6, y + 0.1, 0.08], c: 0xa57a3c }); g.sph(0.15, 6, 4, { m: M, at: [-0.9 + i * 0.6, y + 0.22, 0.08], s: [1, 0.5, 1], c: col }); }
      else g.lathe([[0.04, 0], [0.13, 0.1], [0.15, 0.3], [0.08, 0.48], [0.07, 0.56]], 8, { m: M, at: [-0.9 + i * 0.6, y, 0.08], c: kind === 'oil' ? 0xc8a050 : 0xb5673a }); } },
  room(g, M, r, w, d, h, doorW) { // walled storeroom open at the front door, flat roof
    h = h || 3; doorW = doorW || 1.6; g.box(w, h, 0.5, { m: M, at: [0, h / 2, -d / 2], c: WHITE, j: 0.02 }); for (const s of [1, -1]) g.box(0.5, h, d, { m: M, at: [s * w / 2, h / 2, 0], c: WHITE, j: 0.02 });
    const side = (w - doorW) / 2; for (const s of [1, -1]) g.box(side, h, 0.5, { m: M, at: [s * (doorW / 2 + side / 2), h / 2, d / 2], c: WHITE, j: 0.02 }); g.box(doorW, 0.6, 0.5, { m: M, at: [0, h - 0.3, d / 2], c: WHITE });
    g.box(w + 0.4, 0.22, d + 0.4, { m: M, at: [0, h + 0.05, 0], c: 0xe0d4b8, j: 0.02 }); band(g, M, w, h - 0.45, 0, d / 2 + 0.26); },
  /* v18.35 the rear wing of Potiphar's house: the hall runs on to a wall with one door; behind it the master's bedroom */
  potRear(g, M, r) { const h = 4.2; g.box(0.6, h, 10.6, { m: M, at: [-6.35, h / 2, 0], c: WHITE, j: 0.02 }); g.box(0.6, h, 10.6, { m: M, at: [6.35, h / 2, 0], c: WHITE, j: 0.02 }); g.box(13.3, h, 0.6, { m: M, at: [0, h / 2, -5.15], c: WHITE, j: 0.02 });
    g.box(5.15, h, 0.5, { m: M, at: [-3.45, h / 2, 0.5], c: WHITE, j: 0.02 }); g.box(5.1, h, 0.5, { m: M, at: [3.5, h / 2, 0.5], c: WHITE, j: 0.02 }); g.box(1.95, h - 2.5, 0.5, { m: M, at: [0.05, 2.5 + (h - 2.5) / 2, 0.5], c: WHITE, j: 0.02 });
    for (const s of [-1, 1]) g.box(0.2, 2.5, 0.62, { m: M, at: [0.05 + s * 1.02, 1.25, 0.5], c: OCHRE }); g.box(2.3, 0.22, 0.64, { m: M, at: [0.05, 2.6, 0.5], c: TURQ }); band(g, M, 12, h - 0.6, 0, 0.77);
    g.box(13.9, 0.35, 11, { m: M, at: [0, h + 0.1, 0], c: 0xe6dcc4, j: 0.02 });
    g.box(12.1, 0.06, 4.3, { m: M, at: [0, -.034, 2.8], c: (x, y, z) => (Math.floor(x * 0.8) + Math.floor(z * 0.8)) % 2 ? 0xd8c8a4 : 0xcab890, j: 0 }); g.box(12.1, 0.06, 5.2, { m: M, at: [0, -.034, -2.3], c: 0xb8a282, j: 0.01 }); },
  bedBig(g, M) { g.box(2.5, 0.34, 2.1, { m: M, at: [0, 0.3, 0], c: 0x7a5232 }); g.box(2.4, 0.16, 2.0, { m: M, at: [0, 0.54, 0], c: LINEN, j: 0.01 }); for (const s of [-1, 1]) g.box(1.0, 0.14, 0.5, { m: M, at: [s * 0.58, 0.68, -0.68], c: 0xf0e8d8 }); g.box(2.42, 0.06, 1.1, { m: M, at: [0, 0.64, 0.42], c: LAPIS });
    g.box(2.7, 1.3, 0.1, { m: M, at: [0, 0.75, -1.08], c: 0x6a4428 }); g.box(2.3, 0.3, 0.04, { m: M, at: [0, 1.2, -1.02], c: GOLD }); for (const [x, z] of [[-1.2, -1], [1.2, -1], [-1.2, 1], [1.2, 1]]) { g.cyl(0.05, 0.07, 2.3, 8, { m: M, at: [x, 1.15, z], c: GOLD }); g.box(0.16, 0.2, 0.16, { m: M, at: [x, 0.08, z], c: 0x4a3020 }); }
    g.box(2.6, 0.06, 2.2, { m: M, at: [0, 2.3, 0], c: 0xe8dfca }); for (const s of [-1, 1]) g.box(0.03, 1.5, 2.1, { m: M, at: [s * 1.24, 1.55, 0], c: 0xefe7d6 }); },
  dutyBoard(g, M) { for (const s of [-1, 1]) g.cyl(0.05, 0.06, 1.7, 6, { m: M, at: [s * 0.62, 0.85, 0], c: 0x6a4a30 }); g.box(1.4, 0.95, 0.06, { m: M, at: [0, 1.15, 0.02], c: 0x8a6440 }); g.box(1.5, 0.08, 0.1, { m: M, at: [0, 1.66, 0.02], c: 0x5a3e28 }); g.box(1.5, 0.06, 0.16, { m: M, at: [0, 0.66, 0.06], c: 0x5a3e28 });
    for (let i = 0; i < 5; i++) { g.box(0.2, 0.26, 0.03, { m: M, at: [-0.48 + i * 0.24, 1.32, 0.06], c: 0xd8c49a }); g.box(0.12, 0.02, 0.01, { m: M, at: [-0.48 + i * 0.24, 1.36, 0.08], c: 0x4a3a2a }); g.box(0.1, 0.02, 0.01, { m: M, at: [-0.48 + i * 0.24, 1.29, 0.08], c: 0x4a3a2a }); g.box(0.16, 0.1, 0.03, { m: M, at: [-0.48 + i * 0.24, 0.96, 0.06], c: [LAPIS, OCHRE, TURQ, GOLD, 0x7a3a6a][i] }); }
    g.box(0.5, 0.06, 0.24, { m: M, at: [0.3, 0.72, 0.1], c: 0xc8b890 }); g.cyl(0.05, 0.06, 0.1, 8, { m: M, at: [-0.4, 0.74, 0.1], c: 0x2a2018 }); },
  pool(g, M, r, w, d) { /* v18.24 a sunken basin of real water: a stone rim, a tiled bed below, and the water surface (drawn by the water shader, GG.POOLS) between */
    const RIM = 0.42, LV = 0.36; for (const s of [1, -1]) { g.box(w + 0.8, RIM, 0.4, { m: M, at: [0, RIM / 2, s * (d / 2 + 0.2)], c: 0xd8c8a4, j: 0.02 }); g.box(0.4, RIM, d, { m: M, at: [s * (w / 2 + 0.2), RIM / 2, 0], c: 0xd8c8a4, j: 0.02 }); }
    g.box(w, 0.05, d, { m: M, at: [0, 0.025, 0], c: 0x3f8a8e, j: 0 }); for (let i = 1; i < Math.floor(w); i++) g.box(0.03, 0.006, d, { m: M, at: [-w / 2 + i, 0.052, 0], c: 0x7ab8b4 });
    for (let i = 0; i < 9; i++) { const x = (r() - 0.5) * (w - 0.8), z = (r() - 0.5) * (d - 0.8); g.cyl(0.28, 0.28, 0.015, 8, { m: M, at: [x, LV + 0.012, z], c: 0x4a8a4a, j: 0.1 }); if (i % 3 === 0) g.sph(0.09, 6, 4, { m: M, at: [x + 0.1, LV + 0.08, z], c: [0xf0e0f0, 0x8aa0e0, 0xf0f0f8][i % 3] }); }
    const P4 = (x, z) => [M[0] * x + M[8] * z + M[4] * LV + M[12], M[1] * x + M[9] * z + M[5] * LV + M[13], M[2] * x + M[10] * z + M[6] * LV + M[14]];
    (GG.POOLS = GG.POOLS || []).push([P4(-w / 2, -d / 2), P4(w / 2, -d / 2), P4(w / 2, d / 2), P4(-w / 2, d / 2)]); },
  /* v49 an irrigation ditch: water between two trodden banks, reeds, and the soft mud beside it (the 'canal' had been bare ground) */
  ditch(g, M, r, w, d) { const LV = 0.13; g.box(w + 1, 0.04, d + 0.5, { m: M, at: [0, 0.02, 0], c: 0x4a3a28, j: 0.03 });
    for (const s of [1, -1]) for (let i = 0; i <= w * 1.1; i++) g.sph(0.62, 10, 7, { m: M, at: [-w / 2 + i / 1.1, 0.02, s * (d / 2 + 0.42 + r() * 0.08)], s: [1.5, 0.42 + r() * 0.08, 0.95], ry: r() * 0.4, c: [0x8a6a44, 0x7c5e3c, 0x94744c][i % 3], j: 0.04 });
    for (const s of [1, -1]) g.sph(0.7, 10, 7, { m: M, at: [s * (w / 2 + 0.4), 0.02, 0], s: [0.9, 0.42, d * 0.95], c: 0x7c5e3c, j: 0.04 });
    for (let i = 0; i < 26; i++) { const s = r() < 0.8 ? 1 : -1, x = (r() - 0.5) * w; if (s < 0 && Math.abs(x) < 2.6) continue; const h = 0.8 + r() * 0.8, z = s * (d / 2 - 0.05 + r() * 0.2), a = (r() - 0.5) * 0.3; g.cyl(0.012, 0.022, h, 5, { m: M, at: [x, h / 2 + 0.1, z], rz: a, c: [0x6a8a3e, 0x7f9a4a, 0x587a36][i % 3] }); if (i % 3 === 0) g.sph(0.05, 6, 5, { m: M, at: [x - Math.sin(a) * h / 2, h + 0.12, z], s: [0.7, 2.4, 0.7], c: 0x9a7a4a }); }
    for (const [x, z, a, b2, c] of [[0, -d / 2 - 1.75, 2.0, 1.25, 0x4e3824], [0.2, -d / 2 - 1.8, 1.45, 0.86, 0x402d1c], [-2.1, -d / 2 - 1.5, 0.8, 0.5, 0x4e3824]]) g.sph(1, 18, 6, { m: M, at: [x, 0.0, z], s: [a, c === 0x402d1c ? 0.062 : 0.05, b2], c, j: 0.05 });
    const P4 = (x, z) => [M[0] * x + M[8] * z + M[4] * LV + M[12], M[1] * x + M[9] * z + M[5] * LV + M[13], M[2] * x + M[10] * z + M[6] * LV + M[14]];
    (GG.POOLS = GG.POOLS || []).push([P4(-w / 2 - 0.3, -d / 2 - 0.2), P4(w / 2 + 0.3, -d / 2 - 0.2), P4(w / 2 + 0.3, d / 2 + 0.2), P4(-w / 2 - 0.3, d / 2 + 0.2)]); },
  cellRow(g, M, r, n, w, d, h, doorCell) { // prison cells: back wall, side walls, roof, iron/wood bars in front (v18.35 doorCell: that cell has a barred door, drawn apart)
    h = h || 2.8; const W2 = n * w; g.box(W2, h, 0.5, { m: M, at: [0, h / 2, -d / 2], c: 0xb8a888, j: 0.03 }); g.box(W2 + 0.5, 0.25, d + 0.3, { m: M, at: [0, h + 0.05, 0], c: 0xa89878, j: 0.03 });
    for (let i = 0; i <= n; i++) g.box(0.4, h, d, { m: M, at: [-W2 / 2 + i * w, h / 2, 0], c: 0xb0a080, j: 0.03 });
    for (let i = 0; i < n; i++) for (let k = 0; k < 9; k++) { if ((doorCell === 'all' || i === doorCell) && k >= 2 && k <= 5) continue; g.cyl(0.035, 0.035, h - 0.2, 4, { m: M, at: [-W2 / 2 + i * w + 0.5 + k * (w - 1) / 8, (h - 0.2) / 2, d / 2 - 0.1], c: 0x4a3a2a, j: 0 }); }
    if (doorCell === 'all') for (let i = 0; i < n; i++) { const x0 = -W2 / 2 + (i + 0.5) * w; for (const [x, l] of [[-2.02, 1.06], [1.76, 1.58]]) g.box(l, 0.12, 0.12, { m: M, at: [x0 + x, 1.9, d / 2 - 0.1], c: 0x4a3a2a, j: 0 }); for (const x of [-1.5, 0.94]) g.box(0.11, h - 0.15, 0.13, { m: M, at: [x0 + x, (h - 0.15) / 2, d / 2 - 0.1], c: 0x54402c, j: 0 }); } /* v59 every cell has a door of its own, hung on two posts */
    else for (let i = 0; i < n; i++) if (i !== doorCell) g.box(w - 0.4, 0.12, 0.12, { m: M, at: [-W2 / 2 + (i + 0.5) * w, 1.9, d / 2 - 0.1], c: 0x4a3a2a }); },
  straw(g,M,r){ GG.CampProps.straw(g,M,r); },
  dais(g, M, r, w, d, h) { g.box(w, h, d, { m: M, at: [0, h / 2, 0], c: SAND, j: 0.02 }); for (let i = 0; i < 3; i++) g.box(w * 0.5, h / 3, 0.4, { m: M, at: [0, h / 6 + i * h / 3 - 0.02, d / 2 + 0.6 - i * 0.4], c: 0xd8c49a }); band(g, M, w, h - 0.2, 0, d / 2 + 0.02); },
  throne(g, M) { g.box(1.2, 0.42, 0.74, { m: M, at: [0, 0.21, -0.13], c: GOLD }); g.box(1.2, 1.5, 0.15, { m: M, at: [0, 1.0, -0.45], c: GOLD }); for (const s of [1, -1]) g.box(0.12, 0.45, 0.9, { m: M, at: [s * 0.55, 0.7, 0], c: LAPIS });
    for (const [x, z] of [[-1.5, -1.2], [1.5, -1.2], [-1.5, 1.4], [1.5, 1.4]]) g.cyl(0.08, 0.08, 3.6, 6, { m: M, at: [x, 1.8, z], c: GOLD }); g.box(3.4, 0.12, 2.9, { m: M, at: [0, 3.6, 0.1], c: (x) => Math.floor((x + 2) * 3) % 2 ? LAPIS : WHITE }); },
  brazier(g, M) { g.cyl(0.05, 0.08, 1.1, 6, { m: M, at: [0, 0.55, 0], c: 0x6a5a3a }); g.lathe([[0.1, 1.05], [0.42, 1.25], [0.46, 1.4]], 10, { m: M, c: 0xb08a4a }); g.sph(0.28, 6, 4, { m: M, at: [0, 1.38, 0], s: [1, 0.5, 1], c: 0xff9a3a, j: 0.15 }); },
  logX(g, M) { g.cyl(0.34, 0.4, 7.5, 9, { m: M, at: [0, 0.38, 0], rz: PI / 2, c: 0x6a4a30, j: 0.06 }); for (let i = 0; i < 4; i++) g.cyl(0.07, 0.1, 1.1, 5, { m: M, at: [-2.6 + i * 1.8, 0.75, 0.15], rz: 0.6 - i * 0.3, rx: 0.4, c: 0x5a3a24 }); g.sph(0.45, 7, 5, { m: M, at: [3.8, 0.4, 0], s: [0.6, 1, 1], c: 0x8a6a48, flat: true }); },
  pitWell(g, M, r) { // the cistern: stone-lined walls (seen from inside) and a ring of rim stones
    const R0 = PIT.wall, H = PIT.depth + 0.06, n = 22;
    for (let k = 0; k < Math.ceil(H / 0.42); k++) for (let i = 0; i < n; i++) { const a = (i + (k % 2) * 0.5) / n * PI * 2, y = 0.2 + k * 0.42; g.box(0.72, 0.44, 0.4, { m: M, at: [Math.cos(a) * (R0 + 0.2), y, Math.sin(a) * (R0 + 0.2)], ry: -a + PI / 2, c: [0x9a8a72, 0x8a7a64, 0xa89880, 0x7a6c58][(i + k) % 4], j: 0.08, flat: true }); }
    g.cyl(R0 + 0.1, R0 + 0.1, 0.05, 16, { m: M, at: [0, 0.02, 0], c: 0x6a5a48, j: 0.1 });
    g.lathe([[R0 + 4.6, PIT.depth - 0.12], [R0 + 3.6, PIT.depth - 0.03], [R0 + 2.4, PIT.depth - 0.0], [R0 + 1.3, PIT.depth + 0.01], [R0 + 0.3, PIT.depth + 0.03]], 48, { m: M, c: 0x9a8668, j: 0.05 });
    g.lathe([[R0 + 0.48, -0.1], [R0 + 0.5, PIT.depth * 0.5], [R0 + 0.48, PIT.depth + 0.02]], 32, { m: M, c: 0x7e6a50, j: 0.06 }); // v13: packed earth behind the stones — nothing of the shaft shows from outside // v12: one smooth collar of trodden earth, flush with the field, over the coarse terrain slope
    for (let i = 0; i < 13; i++) { const a = (i + r() * 0.5) / 13 * PI * 2, rr = R0 + 0.55 + r() * 0.35; g.sph(0.28 + r() * 0.2, 6, 4, { m: M, at: [Math.cos(a) * rr, PIT.depth + 0.04, Math.sin(a) * rr], ry: r() * 6, s: [1.2 + r() * 0.5, 0.35 + r() * 0.2, 0.9 + r() * 0.3], c: [0xa89880, 0x9a8a72, 0xb8a890][i % 3], flat: true, j: 0.08 }); }
    for (let i = 0; i < 5; i++) { const q = 0.13 + r() * 0.12, a = 1.1 + i * 0.42 + r() * 0.2, d = 1.85 + r() * 0.2; g.sph(q, 6, 5, { m: M, at: [Math.cos(a) * d, 0.06, Math.sin(a) * d], s: [1.2, 0.7, 1], c: 0x8a7a64, flat: true }); } }, /* v51 the fallen stones lie by the wall: they stood between the camera and the boy */
  cistern(g, M, r) { g.cyl(1.5, 1.7, 0.4, 12, { m: M, at: [0, 0.18, 0], c: 0xa89880, flat: true, j: 0.08 }); g.cyl(1.1, 1.1, 0.05, 12, { m: M, at: [0, 0.38, 0], c: 0x1a1612, j: 0 }); },
  fort(g, M) { g.box(5, 7, 5, { m: M, at: [0, 3.5, 0], c: MUD, j: 0.03, taper: 0.92 }); for (let i = 0; i < 4; i++) for (const s of [1, -1]) { g.box(0.8, 0.7, 0.8, { m: M, at: [-1.8 + i * 1.2, 7.2, s * 2.1], c: 0xb48a5c }); g.box(0.8, 0.7, 0.8, { m: M, at: [s * 2.1, 7.2, -1.8 + i * 1.2], c: 0xb48a5c }); } g.box(1.2, 2, 0.1, { m: M, at: [0, 1, 2.52], c: 0x3a2618 }); },
  felucca(g, M, r, afloat) { if(!afloat)GG.ReedBoats.fixed(g,M); },
  bales(g,M,r,burnt){ GG.CampProps.bales(g,M,r,burnt); },
  sheafField(g,M,r,n){
    for(let i=0;i<(n||10);i++){
      const x=(r()-.5)*9,z=(r()-.5)*6;
      GG.CampProps.smallSheaf(g,GG.m4mul(GG.m4(),M,GG.m4trs(GG.m4(),x,0,z,i*.336,0,0,1,1,1)),GG.rng(711+i));
    }
  },
  ledgerDesk(g,M){ ENVX.tableEg(g,M); tableScroll(g,M); },
  tableEg(g, M) { g.box(1.8, 0.08, 0.8, { m: M, at: [0, 0.8, 0], c: 0x8a6440 }); for (const [x, z] of [[-0.8, -0.3], [0.8, -0.3], [-0.8, 0.3], [0.8, 0.3]]) g.cyl(0.04, 0.04, 0.8, 5, { m: M, at: [x, 0.4, z], c: 0x6a4a30 }); },
  couch(g, M) { g.box(2.0, 0.45, 0.8, { m: M, at: [0, 0.32, 0], c: 0x8a6440 }); g.box(2.0, 0.12, 0.8, { m: M, at: [0, 0.6, 0], c: LINEN }); g.box(0.2, 0.5, 0.8, { m: M, at: [-0.95, 0.75, 0], c: 0x8a6440 }); },
  seatEg(g, M) { g.box(0.6, 0.45, 0.55, { m: M, at: [0, 0.22, 0], c: 0x8a6440 }); g.box(0.6, 0.5, 0.08, { m: M, at: [0, 0.65, -0.24], c: 0x8a6440 }); },
  palmRow(g, M, r, n) { for (let i = 0; i < n; i++) G.env.datePalm(g, m4mul(m4(), M, m4trs(m4(), i * 4, 0, (r() - 0.5) * 0.6, r() * 6)), r); },
  hieroWall(g, M, r, len, h) { ENVX.egWall(g, M, r, len, h, SAND); for (let i = 0; i < Math.floor(len / 0.9); i++) for (let k = 0; k < 3; k++) if (r() < 0.75) g.box(0.32, 0.36, 0.04, { m: M, at: [-len / 2 + 0.6 + i * 0.9, h * 0.35 + k * 0.55, 0.37], c: [LAPIS, OCHRE, 0x2a2018, TURQ][Math.floor(r() * 4)], j: 0 }); },
  gatePosts(g, M, r, w) { for (const s of [1, -1]) g.box(1.2, 4, 1.4, { m: M, at: [s * (w / 2 + 0.6), 2, 0], c: WHITE, j: 0.02, taper: 0.9 }); g.box(w + 2.6, 0.7, 1.6, { m: M, at: [0, 4.1, 0], c: 0xe6dcc4 }); band(g, M, w + 2.6, 4.0, 0, 0.82); },
  crops(g, M, r, w, d, ripe) { for (let i = 0; i < Math.round(w / 1.1); i++) { const x = -w / 2 + (i + 0.5) * w / Math.round(w / 1.1); g.box(0.7, 0.08, d, { m: M, at: [x, 0.03, 0], c: 0x4a3a2a, j: 0.03 });
      for (let k = 0; k < Math.round(d / 0.5); k++) { const z = -d / 2 + (k + 0.5) * 0.5, h = 0.5 + r() * 0.3; g.cyl(0.02, 0.05, h, 3, { m: M, at: [x + (r() - 0.5) * 0.3, h / 2, z], c: ripe ? [0xd8b850, 0xe0c060][k % 2] : [0x6aa048, 0x7ab050][k % 2], sw: 0.6 }); } } },
  loomX(g, M) { g.cyl(0.07, 0.08, 2.2, 6, { m: M, at: [-0.9, 1.1, 0], c: WOOD }); g.cyl(0.07, 0.08, 2.2, 6, { m: M, at: [0.9, 1.1, 0], c: WOOD }); g.cyl(0.06, 0.06, 2, 6, { m: M, at: [0, 2.1, 0], rz: PI / 2, c: WOOD });
    g.box(1.6, 1.6, 0.03, { m: M, at: [0, 1.2, 0], c: (x, y) => (Math.floor((y + 2) * 8) % 2 ? LINEN : 0xe0d8c4) }); },
  dovecote(g, M) { g.lathe([[1.1, 0], [1.0, 2.2], [0.6, 3.4], [0.2, 3.9]], 10, { m: M, c: MUD, j: 0.04 }); for (let i = 0; i < 8; i++) { const a = i / 8 * PI * 2; g.box(0.12, 0.12, 0.05, { m: M, at: [Math.cos(a) * 0.9, 2.6, Math.sin(a) * 0.9], ry: -a, c: 0x2a1810, j: 0 }); } },
};
function tentHeb(g, M, r, col) { G.env.tent(g, M, r, col); }

// ------------------------------------------------------------------ BUILD
const campAnimals=[
  [SPOTS.caravanNight[0]-4,SPOTS.caravanNight[1]+2,.8,OCHRE],
  [SPOTS.caravanNight[0]+5,SPOTS.caravanNight[1]+3,-1.2,LAPIS],
  [10,118,2.4,TURQ],[13,114,2,OCHRE]
].map(([x,z,face,saddle],i)=>({x,z,face,extra:{saddle},sp:'camel',seed:1.27+i*2.63}));
/* v59 the south village's field channel (e_plenty.js, Genesis 41:46): from a head basin under a shaduf on the river bank to the village field. [x of the head, x of the far end, z] */
const CHAN5 = [-99.5, -117.5, 112.6];
ENVX.runnel = function (g, M, r, w, d) { g.box(w + 0.1, 0.05, d + 0.5, { m: M, at: [0, 0.025, 0], c: 0x5a4632, j: 0.03 });
  for (const s of [1, -1]) for (let i = 0; i < 2; i++) g.sph(0.5, 8, 5, { m: M, at: [-w / 2 + (i + 0.5) * w / 2 + (r() - 0.5) * 0.2, 0.02, s * (d / 2 + 0.34 + r() * 0.06)], s: [1.25, 0.5 + r() * 0.1, 0.8], ry: r() * 0.4, c: [0x8a6a44, 0x7c5e3c, 0x94744c][(i + (s > 0 ? 1 : 0)) % 3], j: 0.04 }); };
function build(W, Game) {
  const r = rng(91); W.nodes = []; let nid = 0;
  const node = (type, x, z, s) => { if (waterDist(x, z) < 4 && type !== 'reeds') return; const id = 'n' + (nid++), ry = r() * 6, sc = s || (0.85 + r() * 0.3); if (type === 'reeds' && roadD(x, z) < 4.5) return; /* v18.42 no reeds on the ferry roads (the same random numbers and ids are used up, so nothing else moves) */ W.nodes.push({ id, type, x, y: W.heightAt(x, z), z, ry, s: sc }); };
  // roofed buildings you can walk into register their roof, so the camera knows to stay under the ceiling inside them
  const CANOPY = { oak: [3.6, 11.5, 6], olive: [1.8, 6, 3.5], fig: [1.6, 5.2, 3.6], acacia: [3, 6.2, 4.5], tamarisk: [2, 7, 3.2], datePalm: [8, 12.5, 3.5], palm: [8, 13, 3.5] };
  W.canopies = [];
  const ROOFED = { portico: a => [a[0], a[1], a[2] || 4], room: a => [a[0], a[1], a[2] || 3], cellRow: a => [a[0] * a[1], a[2], a[3] || 2.8], pavilion: a => [a[0], a[1], a[2] || 2.6] };
  const CLEAR = [[-91, -69, 10], [78, 57, 5.5], [11.4, -127.2, 5]]; /* v18.52 the north Nile landing (the Byblos · Caphtor · Kush boats): open ground, no scattered trees or rocks */
  /* v18.66 nothing grows or lies on a road: a tree, bush or boulder that would stand on one is moved to the nearest spot beside it (trunks 3.2 m from the middle, the rest 2.4 m) */
  const offRoad = (fn, x, z) => { const clear = CANOPY[fn] ? 3.2 : 2.4; if (roadD(x, z) >= clear) return [x, z]; for (let r = 0.6; r <= 7; r += 0.6) for (let k = 0; k < 16; k++) { const a = k / 16 * Math.PI * 2, nx = x + Math.cos(a) * r, nz = z + Math.sin(a) * r; if (roadD(nx, nz) >= clear) return [nx, nz]; } return null; };
  GG.PROPLOG = []; W._defer = []; /* v18.85 nature that could land in a house is put down last (world.js finishStatics), once every building has its walls */ /* v18.72 every prop the story map puts down: [name, x, z] (for checking that a quest's 「대야」 really has a basin) */
  const P = (fn, x, z, o) => { if (fn === 'lampStand' || fn === 'oilLamp' || fn === 'brazier') try { (W._lamps = W._lamps || []).push([x, (o && o.y !== undefined ? o.y : W.heightAt(x, z) + ((o && o.dy) || 0)) + (fn === 'lampStand' ? 1.72 : fn === 'brazier' ? 1.3 : 0.16), z, fn === 'brazier' ? 8 : fn === 'lampStand' ? 6.5 : 4.2, fn === 'brazier' ? 0 : 1]); } catch (e) { } /* v64 every lamp stand, oil lamp and brazier really gives light (firelight.js reads W._lamps) */ if (W._defer && typeof fn === 'string' && ((o && o._tile && !o.late) || !(o && (o.keep || o.y !== undefined || o.late)) && ((o && o.scatter) || CANOPY[fn] || /^(bush|rock|outcrop|retama|caperBush|herbBush)$/.test(fn)))) { W._defer.push(() => P(fn, x, z, Object.assign({}, o, { late: 1 }))); return { x, y: W.heightAt(x, z), z }; } /* v18.85 no tree, bush or rock inside a house, tent, pyramid or cave mouth */ if (typeof fn === 'string' && (CANOPY[fn] || /^(bush|rock|outcrop|retama|rockField|desertShrub|honeyRock|caperBush|herbBush)$/.test(fn)) && !(o && (o.keep || o.y !== undefined))) { const q = offRoad(fn, x, z); if (!q) return { x, y: W.heightAt(x, z), z }; x = q[0]; z = q[1]; }
    if (o && o.late && W.inBuilding && (W.inBuilding(x, z, CANOPY[fn] ? 0.7 : 0.35) || (CANOPY[fn] && W.inBuilding(x, z, CANOPY[fn][2] * (o.s || 1) * 0.85, W.heightAt(x, z) + CANOPY[fn][0] * (o.s || 1))))) return { x, y: W.heightAt(x, z), z }; /* (a crown that would reach into a roof counts too) */
    if (o && o.late && GG.Homes?.doors?.inWay?.(x, z, CANOPY[fn] ? 0.6 : 0.2)) return { x, y: W.heightAt(x, z), z }; /* 문 앞 디딤돌과 바깥 계단 발치는 비워 둔다 */
    if (typeof fn === 'string') GG.PROPLOG.push([fn, x, z]);
    if (typeof fn === 'string' && (CANOPY[fn] || /^(bush|rock|outcrop|retama)$/.test(fn)) && !(o && o.keep) && CLEAR.some(c => Math.hypot(x - c[0], z - c[1]) < c[2])) return { x, y: W.heightAt(x, z), z }; if (fn === 'rugEg') o = Object.assign({}, o, { dy: 0.06 }); if (fn === 'palmRow') for (let i = 0; i < ((o && o.args && o.args[0]) || 0); i++) W.addCol({ x: x + i * 4, z, r: 0.4, h: 3 }); /* v18.35b palms in a row are solid too */ if (fn === 'gatePosts' && o && o.args) for (const s of [1, -1]) W.addCol({ x: x + s * (o.args[0] / 2 + 0.6), z, w: 1.2, d: 1.4, h: 4, cam: true });
    if (fn === 'egHouse' && o) { // v12: houses were one low storey; raise them to a proper two-storey height (model and collider together)
      o = Object.assign({}, o); if (o.args && o.args[0]) o.args = [Object.assign({}, o.args[0], { h: (o.args[0].h || 3) * 1.45 })]; if (o.col) o.col = Object.assign({}, o.col, { h: (o.col.h || 3) * 1.45 }); }
    // v18.8: on phones (GG.treeLod) the trees standing beside the roads are left out, and the forest is thinned by a third (trees were most of the world's triangles); trees near a story place (SPOTS / PADS) are kept.
    if (GG.treeLod && typeof fn === 'string' && CANOPY[fn] && !(o && o.keep)) {
      const road = roadD(x, z) < 11, thin = Math.abs(Math.sin(x * 12.9898 + z * 78.233) * 43758.5453) % 1 < 0.34;
      if ((road || thin) && !PADS.some(p => Math.hypot(x - p.x, z - p.z) < p.r + 12) && !Object.keys(SPOTS).some(k => { const q = SPOTS[k]; return Array.isArray(q) && Math.hypot(x - q[0], z - q[1]) < 12; })) { W.skippedTrees = (W.skippedTrees || 0) + 1; return { x, y: W.heightAt(x, z), z }; }
    }
    if (fn === 'crops' && !(o && o._tile)) { // v18.14 a field of crops is laid in small patches, each on its own ground (one flat slab floated over the river banks); too steep a patch is left out
      const [w, d, rp] = (o && o.args) || [8, 6, false], a = (o && o.ry) || 0, ca = Math.cos(a), sa = Math.sin(a), nx = Math.max(1, Math.round(w / 2.2)), nz = Math.max(1, Math.round(d / 2)), tw = w / nx, td = d / nz, wl = W.water ? W.water.level : -99;
      for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) { const lx = -w / 2 + (i + 0.5) * tw, lz = -d / 2 + (j + 0.5) * td, px = x + lx * ca + lz * sa, pz = z - lx * sa + lz * ca; let lo = 1e9, hi = -1e9;
        for (const [u, v] of [[-1, -1], [1, -1], [1, 1], [-1, 1], [0, 0], [0, 1], [0, -1], [1, 0], [-1, 0]]) { const qx = px + u * tw / 2 * ca + v * td / 2 * sa, qz = pz - u * tw / 2 * sa + v * td / 2 * ca, h = W.heightAt(qx, qz); lo = Math.min(lo, h); hi = Math.max(hi, h); }
        if (hi - lo > 0.4 || lo < wl + 0.15) continue; P(fn, px, pz, Object.assign({}, o, { _tile: 1, args: [tw, td, rp], y: lo - 0.03 })); }
      return { x, y: W.heightAt(x, z), z }; }
    if (fn === 'palmRow' && o && o.args) for (let i = 0; i < o.args[0]; i++) W.addCol({ x: x + i * 4, z, r: 0.32, h: 5 }); /* v18.35 solid trunks */
    if (typeof fn === 'string') o = Object.assign({ kind: fn }, o || {}); // v16.1: lets W.place give it a default collider by name
    if (fn === 'palmRow' && (!o || o.col === undefined)) { const n = (o && o.args && o.args[0]) || 3, a = (o && o.ry) || 0; for (let i = 0; i < n; i++) W.addCol({ x: x + Math.cos(a) * i * 4, z: z - Math.sin(a) * i * 4, r: 0.32, h: 5 }); }
    const res = W.place(typeof fn === 'string' && ENVX[fn] ? ENVX[fn] : fn, x, z, o);
    if (typeof fn === 'string' && CANOPY[fn]) { const c = CANOPY[fn], k = (o && o.s) || 1; (W.canopies = W.canopies || []).push({ x, z, y0: res.y + c[0] * k, y1: res.y + c[1] * k, r: c[2] * k }); } // v15: tree crowns, so cutscene cameras keep out of them
    /* v18.85 rain shelter (not a ceiling for the camera): a market stall's awning and a house's door awning keep the rain off whoever stands beneath */
    if (fn === 'stallM') W.addCover(x, z, 3.4, 2.8, (o && o.ry) || 0, res.y + 2.1);
    if (fn === 'egHouse' && o && o.args && o.args[0] && o.args[0].awning) { const a = (o.ry || 0), q = o.args[0], lx = q.doorX || 0, lz = (q.d || 5) / 2 + 0.75; W.addCover(x + lx * Math.cos(a) + lz * Math.sin(a), z - lx * Math.sin(a) + lz * Math.cos(a), 2.4, 1.7, a, res.y + 2.1); }
    if (typeof fn === 'string' && ROOFED[fn] && W.addRoof) { const [w, d, h] = ROOFED[fn]((o && o.args) || []); W.addRoof({ x, z, w, d, a: (o && o.ry) || 0, y: res.y + h, k: fn }); }
    return res; };
  /* v18.35 pens: a real fence (you can jump over it, not walk through it) with a gate that swings open */
  G.GATES=[]; // A fresh world owns its gate colliders, including the stable.
  W.markers.basins=[];W.markers.racks=[];
  function fodder(id,x,z,ry=0){
    const box=P(GG.CampProps.hayrack,x,z,{ry,args:[true],col:{w:2.25,d:.788,h:.933}});
    W.markers.racks.push({id,x,z,y:box?.y??W.heightAt(x,z),ry});
  }
  function basin(id,x,z,ry=0){
    const box=P('trough',x,z,{ry,args:[true],col:{w:2.4,d:.8,h:.54}});
    W.markers.basins.push({id,x,z,y:box?.y??W.heightAt(x,z),ry});
  }
  const penF = (cx, cz, w, d, side) => { const hw = w / 2, hd = d / 2, G2 = 1.1, seg = (x0, z0, x1, z1) => { const L = Math.hypot(x1 - x0, z1 - z0); if (L < 0.2) return; P(GG.CampProps.rails, (x0 + x1) / 2, (z0 + z1) / 2, { ry: x0 === x1 ? PI / 2 : 0, args: [L], kind:'fence', col:{rail:true,w:L,d:.3,h:1.35,a:x0===x1?PI/2:0} }); };
    if (side === 'n') { seg(cx - hw, cz - hd, cx - G2, cz - hd); seg(cx + G2, cz - hd, cx + hw, cz - hd); } else seg(cx - hw, cz - hd, cx + hw, cz - hd);
    if (side === 's') { seg(cx - hw, cz + hd, cx - G2, cz + hd); seg(cx + G2, cz + hd, cx + hw, cz + hd); } else seg(cx - hw, cz + hd, cx + hw, cz + hd);
    if (side === 'w') { seg(cx - hw, cz - hd, cx - hw, cz - G2); seg(cx - hw, cz + G2, cx - hw, cz + hd); } else seg(cx - hw, cz - hd, cx - hw, cz + hd);
    if (side === 'e') { seg(cx + hw, cz - hd, cx + hw, cz - G2); seg(cx + hw, cz + G2, cx + hw, cz + hd); } else seg(cx + hw, cz - hd, cx + hw, cz + hd);
    const gx = side === 'w' ? cx - hw : side === 'e' ? cx + hw : cx, gz = side === 'n' ? cz - hd : side === 's' ? cz + hd : cz, along = side === 'n' || side === 's'; G.GATES = (G.GATES || []).filter(q => Math.hypot(q.x - gx, q.z - gz) > 1); G.GATES.push({ x: gx, z: gz, a: along ? 0 : PI / 2, col: W.addCol({ x: gx, z: gz, w: along ? 2.2 : 0.3, d: along ? 0.3 : 2.2, h: 0.95 }), open: 0, want: 0 }); };
  const wallL = (ax, az, bx, bz, h, kind) => { const L = Math.hypot(bx - ax, bz - az), a = -Math.atan2(bz - az, bx - ax); P(kind || 'egWall', (ax + bx) / 2, (az + bz) / 2, { ry: a, args: [L, h || 3], col: { w: L, d: 0.8, h: (h || 3) + 0.2, a, cam: true } }); };
  const ok = (x, z, m) => !inLevel(x, z, 2) && roadD(x, z) > (m || 4) && PADS.every(p => Math.hypot(x - p.x, z - p.z) > p.r + 2) && waterDist(x, z) > 5 && Math.max(Math.abs(x), Math.abs(z)) < 205 && Math.hypot(x - PIT.x, z - PIT.z) > 8;
  const tree = { r: 0.5, h: 3 };
  // ================= CANAAN
  // Hebron valley: the tents of Jacob
  P('tent', 168, 146, { ry: 0.25, s: 1.3, args: [0x3a302c], col: { w: 7.4, d: 4.8, h: 2.5, cam: true, a: 0.25 } });     // 야곱의 장막
  /* 요셉과 베냐민의 장막 (v16.9): you can walk in under the roof — the back and the sides are walls, the front is open — and
     Joseph's sleeping mat lies inside, so the story starts with him asleep under goat hair, not out on the bare ground */
  /* v18.28 the open front now faces Jacob's tent (the way the story sends you first) */
  P('tent', 184, 158, { ry: -2.24, args: [0x4a3e38], col: null });
  { const ca = Math.cos(-2.24), sa = Math.sin(-2.24), at = (lx, lz) => [184 + ca * lx + sa * lz, 158 - sa * lx + ca * lz];
    for (const [lx, lz, w, d] of [[0, -1.72, 5.7, 0.3], [2.78, 0, 0.3, 3.5], [-2.78, 0, 0.3, 3.5]]) { const [x, z] = at(lx, lz); W.addCol({ x, z, w, d, a: -2.24, h: 2.6, cam: true }); }
    if (W.addRoof) W.addRoof({ x: 184, z: 158, w: 5.6, d: 3.6, a: -2.24, y: W.heightAt(184, 158) + 2.35 });
    const [mx, mz] = at(0.35, -0.55); P((g, M) => { g.box(1.95, 0.05, 0.95, { m: M, at: [0, 0.03, 0], c: (x, y, z) => Math.abs(z) > 0.36 || Math.abs(x) > 0.86 ? 0x8a3a2a : Math.floor((x + 1) * 5) % 2 ? 0xc8b08a : 0xb89a70 });
      g.box(1.7, 0.06, 0.6, { m: M, at: [0.05, 0.07, -0.05], c: 0x6a5a4a, j: 0.04 }); g.sph(0.2, 8, 6, { m: M, at: [0.78, 0.12, 0], s: [1, 0.45, 1.2], c: 0xd8c8a8 }); }, mx, mz, { ry: -2.24, col: null }); }
  P('tent', 163, 162, { ry: 0.9, args: [0x5a4636], col: { w: 5.8, d: 3.8, h: 2.2, cam: true, a: 0.9 } });
  P('tent', 189, 141, { ry: -1.1, args: [0x3e342e], col: { w: 5.8, d: 3.8, h: 2.2, cam: true, a: -1.1 } });
  P('campfire', 176, 153, { col: { r: 0.8, h: 0.5 } }); /* v23 */ P('logSeat', 177.11, 153.76, { ry: 0.6 }); P('logSeat', 175.75, 151.57, { ry: -0.9 }); P('fireWood', 178.33, 151.57, { ry: 0.3, col: { r: 0.4, h: 0.4 } }); P('sheepskinRug', 175.0, 151.8, { ry: 0.5 }); P('waterSkin', 180.2, 155.4, { ry: 0.4, s: 1.25 }); P('quern', 166.2, 150.6, { ry: 0.3 }); P('loomUp', 158.4, 156.2, { ry: 0.5, col: { w: 1.4, d: 0.4, h: 2, a: 0.9 } }); P('herbRack', 186.6, 154.6, { ry: -0.6, col: { w: 1.8, d: 0.3, h: 1.6, a: -0.6 } }); P('sacks', 179, 147); P('pots', 188.3, 157.3, { ry: -0.5 }); // v18.13 the camp's pots stand together beside Joseph's tent, not in the middle
  P('well', 160, 150, { col: { r: 1.7, h: 1 } }); penF(192, 171, 12, 9, 'n');
  fodder('hebFlock',188.15,174.62);
  basin('hebFlock',195.83,174.62);
  for (const [x, z] of [[156, 140], [196, 150], [165, 172], [190, 130]]) P('olive', x, z, { s: 1.1, col: tree });
  P('oak', 148, 156, { s: 1.5, col: tree }); // 마므레의 상수리나무 (창 35:27)
  P('crops', 160, 128, { args: [10, 6, true] }); P('crops', 196, 124, { args: [8, 6, true] });
  // road north: the fallen trunk across the dry wadi (jump!) between two rock shoulders
  P('logX', SPOTS.log[0], SPOTS.log[1], { ry: 0.05, col: { w: 7.4, d: 0.8, h: 0.76, rail: 'log', noTop: true } });
  for (const s of [1, -1]) for (let i = 0; i < 3; i++) P('outcrop', SPOTS.log[0] + s * (5.8 + i * 2.2 + (s<0 && !i ? .98 : 0)), SPOTS.log[1] + (r() - 0.5) * 2, { s: 0.9 + r() * 0.3, ry: r() * 6, col: { r: 1.9, h: 3 } });
  // rest stop under the oak
  P('oak', 190, 29, { s: 1.7, col: { r: 0.7, h: 3 } }); P('campfire', SPOTS.restOak[0], SPOTS.restOak[1], { col: { r: 0.8, h: 0.5 } }); P('straw', SPOTS.restBed[0], SPOTS.restBed[1], { ry: 0.4 }); P('rock', 182, 30, { col: { r: 0.9, h: 1 } });
  // Shechem fields: grazing land, the brothers' old camp
  P('campfire', SPOTS.clue1[0], SPOTS.clue1[1]); P('cookTripod', SPOTS.clue1[0], SPOTS.clue1[1]); P('logSeat', SPOTS.clue1[0] - 1.3, SPOTS.clue1[1] + 0.4, { ry: 1.2 }); P('sacks', SPOTS.clue1[0] + 2, SPOTS.clue1[1] - 1.5); P('altar', SPOTS.clue3[0], SPOTS.clue3[1]);
  for (let i = 0; i < 8; i++) P('olive', 170 + (i % 4) * 9 + r() * 3, -40 - Math.floor(i / 4) * 9, { col: tree });
  // Dothan: the brothers' camp, cisterns
  P('campfire', 158, -150, { col: { r: 0.8, h: 0.5 } }); P('sacks', 154, -146); P('pots', 161, -154); P('tent', 151, -156, { ry: 0.6, args: [0x4a3e38], col: { w: 5.8, d: 3.8, h: 2.2, cam: true, a: 0.6 } });
  P('pitWell', PIT.x, PIT.z, { y: PIT.floor }); W.markers.pit = PIT; if (W.addAvoid) W.addAvoid({ x: PIT.x, z: PIT.z, r: PIT.wall + 0.7, k: 'pit' }); // nobody strolls across the pit
  P('cistern', 146, -128); P('cistern', 178, -162); P('cistern', 140, -160);
  penF(148, -175, 14, 10, 's');
  fodder('dotFlock',152.473,-179.09,PI);
  basin('dotFlock',143.681,-179.12,PI);
  // Gilead / caravan road: acacias
  for (let i = 0; i < 6; i++) P('acacia', 205 + i * 5, -146 + (r() - 0.5) * 12, { col: tree });
  // ================= DESERT
  for(const a of campAnimals){
    a.rig=null;
    a.y=W.heightAt(a.x,a.z);
    W.addCol({x:a.x,z:a.z,w:.846,d:2.02,a:a.face,h:1.08});
  }
  P('campfire', SPOTS.caravanNight[0], SPOTS.caravanNight[1]); P('bales', SPOTS.caravanNight[0] + 3, SPOTS.caravanNight[1] - 2);
  P('fort', 34, 78, { ry: 0.3, col: { w: 5, d: 5, h: 7, cam: true, a: 0.3 } });  // 애굽 국경의 망루
  // ================= EGYPT · market
  P('dais', SPOTS.block[0], SPOTS.block[1] - 2, { args: [4, 3, 0.9], col: { w: 4, d: 3, h: 0.9 } });
  [[2, 124, 0xb3472e], [-18, 124, 0x2c5aa0], [4, 110, 0x3e8a66], [-20, 110, 0xd9a73a]].forEach(([x, z, c], i) => P('stallM', x, z, { ry: i * 0.5 + 0.3, args: [c], col: { w: 2.6, d: 2.2, h: 2.2, a: i * 0.5 + 0.3 } }));
  P('palmRow', -24, 132, { args: [4] }); P('palmRow', 8, 132, { args: [3] }); P('jars', -2, 126, { args: [5] }); P('bales', -15, 106);
  // ================= POTIPHAR'S HOUSE (captain of the guard)
  { const x0 = -50, x1 = -6, z0 = 26, z1 = 70, gx = -28;
    wallL(x0, z0, x1, z0); wallL(x0, z0, x0, z1); wallL(x1, z0, x1, 50.5); wallL(x1, 53.5, x1, z1); wallL(x0, z1, gx - 2, z1); wallL(gx + 2, z1, x1, z1);
    P('gatePosts', gx, z1, { args: [4] }); W.addCol({ x: gx - 2.6, z: z1, w: 1.2, d: 1.4, h: 4, cam: true }); W.addCol({ x: gx + 2.6, z: z1, w: 1.2, d: 1.4, h: 4, cam: true });
    P('portico', -28, 41.5, { args: [26, 9, 4.2, 4, [-8.6, 3.4], [-7.6, 2.4]], col: null }); W.addCol({ x: -38.8, z: 37.2, w: 4.4, d: 0.7, h: 4.2, cam: true }); W.addCol({ x: -19.8, z: 37.2, w: 9.6, d: 0.7, h: 4.2, cam: true }); W.addCol({ x: -41, z: 41.5, w: 0.7, d: 9, h: 4.2, cam: true }); W.addCol({ x: -15, z: 41.5, w: 0.7, d: 9, h: 4.2, cam: true });
    /* v18.35 a wider hall (the feast sits round one table) and the master's bedroom behind it: the door opens only when the mistress calls (창 39:11) */
    { const yH = W.heightAt(-30.6, 32); P('potRear', -30.6, 32, { col: null }); W.addCol({ x: -36.95, z: 32, w: 0.7, d: 10.6, h: 4.2, cam: true }); W.addCol({ x: -24.25, z: 32, w: 0.7, d: 10.6, h: 4.2, cam: true }); W.addCol({ x: -30.6, z: 26.85, w: 13.4, d: 0.7, h: 4.2, cam: true });
      W.addCol({ x: -34.05, z: 32.5, w: 5.15, d: 0.5, h: 4.2, cam: true }); W.addCol({ x: -27.1, z: 32.5, w: 5.1, d: 0.5, h: 4.2, cam: true }); GG.POTDOOR = W.addCol({ x: -30.55, z: 32.5, w: 2.0, d: 0.5, h: 4.2, cam: true });
      if (W.addRoof) { W.addRoof({ x: -30.6, z: 34.9, w: 12.7, d: 4.8, y: yH + 4.2, k: 'potHall' }); W.addRoof({ x: -30.6, z: 29.7, w: 12.7, d: 5.4, y: yH + 4.2, k: 'potBed' }); }
      P('bedBig', -30.6, 28.6, { col: { w: 2.7, d: 2.3, h: 1.1 } }); P('chestEg', -26.2, 28.2, { ry: -PI / 2, col: { w: 0.7, d: 1, h: 0.75 } }); P('chestEg', -35.2, 28.2, { ry: PI / 2, col: { w: 0.7, d: 1, h: 0.75 } }); P('rugEg', -30.6, 30.9, { args: [5, 1.6, LAPIS, GOLD] });
      P('lampStand', -33.4, 28, { col: { r: 0.22, h: 1.6 } }); P('lampStand', -27.8, 28, { col: { r: 0.22, h: 1.6 } }); P('banner', -35.2, 27.25, { ry: PI / 2, args: [2.3, OCHRE] }); P('banner', -26, 27.25, { ry: PI / 2, args: [2.3, TURQ] }); P('potPlant', -35.8, 31.6, { args: ['papyrus'], col: { r: 0.3, h: 1 } }); P('stool', -25.6, 31); P('tableEg', -25.6, 30, { ry: PI / 2, col: { w: 0.85, d: 1.8, h: 0.9 } }); P('oilLamp', -25.6, 29.7, { dy: 0.84 });
      P('lampStand', -36, 36, { col: { r: 0.22, h: 1.6 } }); P('lampStand', -25.2, 36, { col: { r: 0.22, h: 1.6 } }); P('banner', -33.8, 32.9, { ry: PI / 2, args: [2.3, LAPIS] }); P('banner', -27.2, 32.9, { ry: PI / 2, args: [2.3, TURQ] }); P('potPlant', -35.9, 33.5, { args: ['palm'], col: { r: 0.3, h: 1 } }); P('potPlant', -25.2, 33.5, { args: ['palm'], col: { r: 0.3, h: 1 } }); }
    /* the feast: one round table in the hall, serving table in the pantry (solid only while the feast is on) */
    GG.BQ = { table: W.addCol({ x: -30.4, z: 38.9, r: 1.3, h: 0.9 }), serve: W.addCol({ x: -40.1, z: 43.1, w: 0.9, d: 1.9, h: 0.95 }) }; GG.BQ.table.on = false; GG.BQ.serve.on = false;
    P('dutyBoard', -30, 44.1, { col: { w: 1.5, d: 0.3, h: 1.7 } }); /* 일꾼 명부: the board Joseph assigns the work on */
    for (let i = 0; i < 4; i++) W.addCol({ x: -35.6 + i * 10 / 3, z: 45.5, r: 0.38, h: 4 }); /* v18.35b columns only across the hall: the wings are real rooms with walls */
    /* tiled floors, the lobby's painted pillars and the way to the door */
    P('tileFloor', -28, 41.9, { args: [26, 9.4], col: null }); P('tileFloor', -30.6, 29.8, { args: [12.6, 5.6, 0xdccdb0, 0xb9a988], col: null }); P('tileFloor', -30.6, 35, { args: [12.6, 4.6], col: null }); P('tileFloor', -10.5, 45, { args: [6, 9, 0xc8a878, 0xb08f62, 1.2], col: null }); P('tileFloor', -12.5, 64.5, { args: [9, 8, 0xc8b898, 0xb8a888, 1.6], col: null }); P('tileFloor', -29, 58.5, { args: [3, 23, 0xd8ccb0, 0xc8bb9c, 1.5], col: null });
    for (const [x, z] of [[-35.4, 39], [-25.8, 39]]) P('pillarEg', x, z, { args: [4.1], col: { r: 0.42, h: 4.2, cam: false } });
    for (const s of [-1, 1]) { P('potPlant', -30.6 + s * 3.6, 47.4, { args: ['palm'], col: { r: 0.32, h: 1 } }); }
    { const room = (x0, x1, z0, z1, y) => { const lx = x1 - x0, lz = z1 - z0, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2; P('frieze', cx, z0, { args: [lx, y], col: null }); P('frieze', cx, z1, { ry: PI, args: [lx, y], col: null }); P('frieze', x0, cz, { ry: PI / 2, args: [lz, y], col: null }); P('frieze', x1, cz, { ry: -PI / 2, args: [lz, y], col: null }); }; GG.friezeRoom = room;
      room(-36.65, -24.55, 27.2, 32.2, 3.3); room(-24.2, -15.65, 37.35, 46.2, 3.3); P('frieze', -30.6, 32.85, { args: [12, 3.3], col: null }); }
    P('banner', -19.2, 47.05, { ry: PI / 2, args: [2.6, LAPIS] }); P('banner', -39.4, 47.05, { ry: PI / 2, args: [2.6, LAPIS] }); P('flowers', -33, 49.5, { args: [0xd86a8a] }); P('flowers', -24, 49.5, { args: [0xe8c850] });
    /* v18.14 the house is not one open porch any more: the east wing is a closed room for the accounts (장부방, door to the yard) and
       the west wing a serving pantry (door to the hall); the hall in the middle stays open to the yard */
    wallL(-24.6, 37.6, -24.6, 41.2, 4); wallL(-24.6, 43.4, -24.6, 46.6, 4); P('lintel', -24.6, 42.3, { ry: PI / 2, args: [2.2, 2.7, 4], col: null }); P('lintel', -36.6, 42.5, { ry: PI / 2, args: [2.4, 2.7, 4], col: null }); wallL(-24.6, 46.6, -15, 46.6, 4); // 비서실 (door from the lobby)
    wallL(-36.6, 37.6, -36.6, 41.3, 4); wallL(-36.6, 43.7, -36.6, 46.6, 4); wallL(-41, 46.6, -36.6, 46.6, 4); // 시중 방
    P('seatEg', -28, 39.4, { args: [], ry: 0, col: { r: 0.45, h: 1 } }); /* (it stood turned to a table that is gone, and the master sat across it: its back is behind him now) */ P('ledgerDesk', -22, 40.4, { col: { w: 1.8, d: 0.8, h: 0.9 } }); P('shelves', -16, 41, { ry: -PI / 2, args: ['figs'] }); W.addCol({ x: -16, z: 41, w: 0.6, d: 2.2, h: 2 }); P('couch', -35, 35.4, { ry: PI / 2, col: { w: 2, d: 0.8, h: 0.8, a: PI / 2 } }); P('jars', -38.5, 39, { args: [3], col: { w: 1.9, d: 0.5, h: 1 } });
    P('pavilion', -45.5, 52, { args: [7, 15, 2.6] }); for (let i = 0; i < 4; i++) { P('straw', -47.6, 46 + i * 3.4, { ry: PI / 2 }); P('straw', -45.4, 46 + i * 3.4, { ry: PI / 2 }); }   // 종들의 숙소
    P('plainRoof', -10.5, 45, { args: [6.8, 9.8, 2.6, 0xd8c8a4], col: null }); if (W.addRoof) W.addRoof({ x: -10.5, z: 45, w: 6, d: 9, y: W.heightAt(-10.5, 45) + 2.6, k: 'kitchen' }); wallL(-13.5, 40.5, -7.5, 40.5, 2.6); wallL(-7.5, 40.5, -7.5, 49.5, 2.6); wallL(-13.5, 40.5, -13.5, 49.5, 2.6); wallL(-13.5, 49.5, -11.9, 49.5, 2.6); wallL(-8.9, 49.5, -7.5, 49.5, 2.6); wallL(-15, 46.6, -13.5, 46.6, 4); /* v18.39 a wide door on the yard; the old west door opened into a slit between two walls */ P('tannur', TANNUR.x, TANNUR.z, { col: { r: 0.42, h: 0.75 } }); P('quern', SPOTS.quern[0], SPOTS.quern[1], { ry: PI / 2, col: { w: 0.6, d: 1.1, h: 0.45 } }); P('jars', -8.6, 47.8, { ry: PI / 2, args: [3], col: { w: 0.6, d: 1.9, h: 1 } }); P('tableEg', -9.2, 45.4, { ry: PI / 2, col: { w: 0.85, d: 1.8, h: 0.9 } });  // 부엌
    P('well', SPOTS.well[0], SPOTS.well[1], { col: { r: 1.7, h: 1 } });
    P('pool', SPOTS.pool[0], SPOTS.pool[1], { args: [8, 5] }); GG.wade(W, SPOTS.pool[0], SPOTS.pool[1], 8, 5); P('palmRow', -25, 63.5, { args: [2] }); P('datePalm', -13, 55); P('datePalm', -23.6, 54.5); P('flowers', -21, 61.5, { args: [0x8a6ad8] });
    P('room', SPOTS.store[0] - 0.5, SPOTS.store[1] + 0.5, { ry: -PI / 2, args: [8, 9, 3, 1.8] }); // 곳간 (문은 서쪽)
    { const sx = SPOTS.store[0] - 0.5, sz = SPOTS.store[1] + 0.5; W.addCol({ x: sx + 4.5, z: sz, w: 0.5, d: 8, h: 3, cam: true }); W.addCol({ x: sx, z: sz - 4, w: 9, d: 0.5, h: 3, cam: true }); W.addCol({ x: sx, z: sz + 4, w: 9, d: 0.5, h: 3, cam: true }); W.addCol({ x: sx - 4.5, z: sz - 2.45, w: 0.5, d: 3.1, h: 3 }); W.addCol({ x: sx - 4.5, z: sz + 2.45, w: 0.5, d: 3.1, h: 3 });
      const SH = [['wine', 3.4, -2.6, 0], ['oil', 3.4, 2.6, 0], ['grain', 0.6, -3.3, PI / 2], ['figs', 0.6, 3.3, -PI / 2]]; for (const [k, dx, dz, ry] of SH) P('shelves', sx + dx, sz + dz, { ry: ry + -PI / 2, args: [k] }); }
    P('loomX', SPOTS.loom[0], SPOTS.loom[1], { ry: PI / 2, col: { w: 2, d: 0.5, h: 2.2, a: PI / 2 } }); P('jars', -38, 67.5, { args: [3] }); P('dovecote', -47, 38.5);
    // fields and the cattle yard outside the east door
    penF(9, 76, 10, 11, 'w');
    P('shaduf', 16, 52, { ry: -PI / 2 }); basin('pcattle',9,72,PI); fodder('pcattle',12.42,76.3,PI/2); }
  // ================= THE KING'S PRISON (in the house of the captain of the guard, 창 40:3)
  { const x0 = -45, x1 = -15, z0 = -10, z1 = 14, gx = -30;
    wallL(x0, z0, x1, z0, 3.4, 'prisonWall'); wallL(x0, z0, x0, z1, 3.4, 'prisonWall'); wallL(x1, z0, x1, z1, 3.4, 'prisonWall'); wallL(x0, z1, gx - 1.6, z1, 3.4, 'prisonWall'); wallL(gx + 1.6, z1, x1, z1, 3.4, 'prisonWall');
    P('gatePosts', gx, z1, { args: [3.2] }); for (const s of [1, -1]) { P('brickTower', gx + s * 4.4, z1 + 0.2, { args: [3.4, 1.3, 3.6], col: { w: 3.6, d: 1.3, h: 3.8, cam: true } }); P('banner', gx + s * 8, z1 - 0.42, { ry: -PI / 2, args: [2.2, s > 0 ? LAPIS : OCHRE] }); P('banner', gx + s * 8, z1 + 0.42, { ry: PI / 2, args: [2.2, s > 0 ? LAPIS : OCHRE] }); P('lampStand', gx + s * 2.4, z1 - 1.6, { col: { r: 0.22, h: 1.6 } }); P('potPlant', x0 + 2 + (s > 0 ? 26 : 0), 12.2, { args: ['palm'], col: { r: 0.32, h: 1 } }); }
    P('tileFloor', gx, 2.5, { args: [29, 15, 0xd8ccb0, 0xc4b696, 1.8], col: null }); P('tileFloor', gx, 11.5, { args: [3, 4.6, 0xd8ccb0, 0xc4b696, 1.5], col: null }); P('flowers', -41, 3, { args: [0xd86a8a] }); P('flowers', -19, 3, { args: [0xe8c850] }); P('datePalm', -42.4, -2.4); P('datePalm', -17.6, 0.4);
    P('cellRow', -30, -7.6, { args: [5, 5.5, 4.4, 2.8, 'all'] }); for (const [x, w] of [[-43.175, 1.55], [-38.525, 3.25], [-33.025, 3.25], [-27.525, 3.25], [-22.025, 3.25]]) W.addCol({ x, z: -5.55, w, d: 0.4, h: 2.8, cam: false }); GG.CELLDOORS = [-41, -35.5, -30, -24.5].map(x => W.addCol({ x: x - 0.275, z: -5.55, w: 2.25, d: 0.4, h: 2.8, cam: false })); /* v59 an open door can be walked through */ W.addCol({ x: -17.1, z: -5.55, w: 2.1, d: 0.4, h: 2.8, cam: false }); GG.CELLDOOR = W.addCol({ x: -19.275, z: -5.55, w: 2.25, d: 0.4, h: 2.8, cam: false }); /* v18.35 Joseph is one prisoner among the others: the same row, the same bars, a door of his own */
    for (const x of [-41, -35.5, -24.5]) P('straw', x, -8.8); /* (the old man's bed of straw: e_prison.js) */
    W.addCol({ x: -19, z: -9.85, w: 5.9, d: 0.5, h: 2.9, cam: true }); W.addCol({ x: -21.75, z: -7.6, w: 0.5, d: 4.4, h: 2.9, cam: true }); W.addCol({ x: -16.25, z: -7.6, w: 0.5, d: 4.4, h: 2.9, cam: true });
    if (W.addRoof) W.addRoof({ x: -19, z: -7.6, w: 5.3, d: 4.2, y: W.heightAt(-19, -7.6) + 2.8, k: 'jcell' }); P('straw', -20.2, -8.6); P('egHouse', -20, 8.6, { ry: PI, args: [{ w: 6, d: 4.4, h: 2.8 }], col: { w: 6, d: 4.4, h: 3, a: PI, cam: true } });
    P('tableEg', SPOTS.yard[0] - 2, SPOTS.yard[1] + 4, { col: { w: 1.8, d: 0.8, h: 0.9 } }); P('well', SPOTS.basin[0], SPOTS.basin[1], { args: [{ r: 0.8, posts: false, basin: true }], col: { r: 1.2, h: 1 } }); P('jars', -43, 12.5, { args: [3] }); P('brazier', -26, 9); P('brazier', -34, 9); }
  // ================= THE ROYAL CITY
  const city = [[-40, -60], [-30, -58], [-12, -58], [-2, -62], [-42, -72], [-6, -74], [-40, -86], [-30, -88], [-12, -88], [-2, -84], [-46, -98], [-34, -104]];
  city.forEach(([x, z], i) => { const ry = (i % 4) * PI / 2 + (r() - 0.5) * 0.1; P('egHouse', x, z, { ry, args: [{ w: 6 + (i % 3), d: 5, h: 2.8 + (i % 2) * 1.2, awning: i % 3 === 0 ? OCHRE : null }], col: { w: 6 + (i % 3), d: 5, h: 3.4 + (i % 2) * 1.2, a: ry, cam: true } }); });
  [[-26, -76, 0x8a3a5a], [-18, -76, 0x2c5aa0], [-26, -66, 0x3e8a66], [-18, -66, 0xd9a73a]].forEach(([x, z, c]) => { const a = x < -22 ? PI / 2 : -PI / 2; P('stallM', x, z, { ry: a, args: [c, true], col: { w: 2.6, d: 2.2, h: 2.2, a } }); }); // v18.14 the four stalls face the middle aisle (they stood at odd angles)
  P('well', -21, -90, { col: { r: 1.7, h: 1 } }); // v18.14 the city well, at the south edge of the square (the well action used to sit in the middle of the market with no well)
  P('palmRow', -48, -114, { args: [5] }); /* v18.55 the square's obelisk is gone: obelisks and pylons belong to the temple of On */
  // temple of On (Heliopolis): Asenath's father Potiphera is its priest (창 41:45)
  P('obelisk', 5, -95, { col: { r: 0.8, h: 8 } }); P('obelisk', 19, -95, { col: { r: 0.8, h: 8 } }); for (const s of [1, -1]) P('pylon', 12 + s * 5.6, -98.2, { s: 0.42, col: { w: 5, d: 1.8, h: 4.8, cam: true } }); /* v18.55 the temple's own gate */ P('portico', 12, -102, { args: [12, 6, 3.6, 4], col: { w: 12, d: 5, h: 4, cam: true } });
  // ================= PHARAOH'S PALACE
  { const x0 = -54, x1 = -6, z0 = -182, z1 = -142, gx = -30;
    wallL(x0, z0, -47.2, z0, 5); wallL(-44.8, z0, -15.2, z0, 5); wallL(-12.8, z0, x1, z0, 5); wallL(x0, -212, x0, z1, 5); wallL(x1, -212, x1, z1, 5); wallL(x0, -212, x1, -212, 5); wallL(x0, z1, gx - 9.9, z1, 5);
    /* v18.36 the king's own house behind the throne court: a long hall, then the dining hall, his bedchamber and the vizier's office */
    { const y5 = W.heightAt(-30, -195) + 5; wallL(x0, -190, -47.2, -190, 5); wallL(-44.8, -190, -31.2, -190, 5); wallL(-28.8, -190, -15.2, -190, 5); wallL(-12.8, -190, x1, -190, 5); wallL(-38, -212, -38, -190, 5); wallL(-22, -212, -22, -190, 5);
      for (const [x, z] of [[-46, z0], [-14, z0], [-46, -190], [-30, -190], [-14, -190]]) P('lintel', x, z, { args: [2.4, 3, 5], col: null });
      P('slab', -30, -197, { args: [48, 30, 5], col: null }); if (W.addRoof) { W.addRoof({ x: -30, z: -186, w: 47.4, d: 7.4, y: y5, k: 'phHall' }); for (const [x, k] of [[-46, 'phDine'], [-30, 'phBed'], [-14, 'phOffice']]) W.addRoof({ x, z: -201, w: 15.4, d: 21.4, y: y5, k }); }
      P('tileFloor', -30, -186, { args: [47.4, 7.6, 0xece2cc, 0x3e6a8a, 1.9], col: null }); P('tileFloor', -46, -201, { args: [15.4, 21.6, 0xdccdb0, 0xbba980, 1.8], col: null }); P('tileFloor', -30, -201, { args: [15.4, 21.6, 0xe6dcc4, 0xd0b888, 1.8], col: null }); P('tileFloor', -14, -201, { args: [15.4, 21.6, 0xdcd6c4, 0xb8c0b0, 1.8], col: null });
      for (const x of [-52, -38, -22, -8]) P('pillarEg', x, -186, { args: [4.9], col: { r: 0.42, h: 5, cam: false } });
      for (const x of [-50.6, -41, -35, -25, -19, -9.4]) P('banner', x, -189.5, { ry: PI / 2, args: [2.8, [LAPIS, TURQ, OCHRE][Math.abs(Math.round(x)) % 3]] }); for (const x of [-42, -18]) { P('lampStand', x, -183.4, { col: { r: 0.22, h: 1.6 } }); P('potPlant', x + 8, -183.4, { args: ['papyrus'], col: { r: 0.32, h: 1 } }); }
      /* dining hall */ P('rugEg', -46, -202, { args: [11, 5, LAPIS, GOLD] }); for (const x of [-49.6, -46, -42.4]) { P('tableEg', x, -202, { col: { w: 1.9, d: 0.9, h: 0.9 } }); P('fruitBowl', x, -202, { dy: 0.84 }); for (const s of [1, -1]) P('stool', x, -202 + s * 1.1); } P('loaves', -46, -201.6, { dy: 0.84 }); P('oilLamp', -44.2, -202.2, { dy: 0.84 }); P('seatEg', -52.4, -202, { ry: PI / 2, col: { r: 0.45, h: 1 } }); P('jars', -46, -210.6, { args: [4], col: { w: 2.6, d: 0.6, h: 1 } }); for (const [x, z] of [[-52, -193], [-40, -193], [-52, -209.6], [-40, -209.6]]) P('lampStand', x, z, { col: { r: 0.22, h: 1.6 } }); P('banner', -50, -211.5, { ry: PI / 2, args: [2.8, TURQ] }); P('banner', -42, -211.5, { ry: PI / 2, args: [2.8, OCHRE] });
      /* the king's bedchamber */ P('bedBig', -30, -208.6, { col: null }); P('rugEg', -30, -203, { args: [7, 5, OCHRE, LAPIS] }); for (const s of [1, -1]) { P('lampStand', -30 + s * 2.6, -210.4, { col: { r: 0.22, h: 1.6 } }); P('chestEg', -30 + s * 6, -208, { ry: -s * PI / 2, col: { w: 0.7, d: 1, h: 0.75 } }); P('potPlant', -30 + s * 6.2, -193, { args: ['palm'], col: { r: 0.32, h: 1 } }); P('banner', -30 + s * 4.6, -211.5, { ry: PI / 2, args: [2.8, s > 0 ? LAPIS : TURQ] }); P('fan', -30 + s * 2.4, -206.8); }
      /* the vizier's office */ P('scribeDesk', -14, -206.4, { col: { w: 1.3, d: 0.7, h: 0.6 } }); P('seatEg', -14, -207.8, { col: { r: 0.45, h: 1 } }); P('tableEg', -9.6, -200, { ry: PI / 2, col: { w: 0.9, d: 1.9, h: 0.9 } }); P('oilLamp', -9.6, -200.4, { dy: 0.84 }); P('rugEg', -14, -200, { args: [6, 7, TURQ, LINEN] }); for (const [k, z] of [['wine', -196], ['grain', -200], ['figs', -204]]) { P('shelves', -20.8, z, { ry: PI / 2, args: [k] }); W.addCol({ x: -20.8, z, w: 0.6, d: 2.2, h: 2 }); } P('chestEg', -8, -209, { ry: -PI / 2, col: { w: 0.7, d: 1, h: 0.75 } }); P('banner', -14, -211.5, { ry: PI / 2, args: [2.8, LAPIS] }); for (const x of [-18.6, -9.4]) P('lampStand', x, -210, { col: { r: 0.22, h: 1.6 } });
      if (GG.friezeRoom) { GG.friezeRoom(-53.55, -38.45, -211.5, -190.45, 3.9); GG.friezeRoom(-37.55, -22.45, -211.5, -190.45, 3.9); GG.friezeRoom(-21.55, -6.45, -211.5, -190.45, 3.9); }
      for (const x of [-46, -30, -14]) { P('hieroWall', x, -211.3, { args: [15, 5], col: null }); for (const [dx, z] of [[-5.6, -197], [5.6, -197], [-5.6, -205], [5.6, -205]]) P('pillarEg', x + dx, z, { args: [4.9], col: { r: 0.42, h: 5, cam: false } }); }
      P('dais', -30, -208.6, { args: [6, 4.4, 0.14], col: null }); for (const [x, z] of [[-24.2, -192.6], [-39.8, -192.6]]) P('brazier', x, z);
      GG.PALACE = { bedCol: W.addCol({ x: -30, z: -208.6, w: 2.7, d: 2.3, h: 1.1 }), bed: W.addCol({ x: -30, z: -190, w: 2.4, d: 0.4, h: 3 }), office: W.addCol({ x: -14, z: -190, w: 2.4, d: 0.4, h: 3 }) }; } wallL(gx + 9.9, z1, x1, z1, 5);
    for (const s of [1, -1]) P('brickTower', gx + s * 6.6, z1, { args: [6.2, 2.4, 6], col: { w: 6.6, d: 2.4, h: 6.4, cam: true } }); P('gatePosts', gx, z1, { args: [5] }); /* v18.55 a palace gate of plastered brick (no pylons, no obelisks) */
    /* v18.74 the palace front: long banners on both gate towers, a blue carpet out of the gate, braziers either side of it */
    for (const s of [1, -1]) for (const k of [0, 1]) { const fc = [[OCHRE, LAPIS], [TURQ, OCHRE]][k][s > 0 ? 0 : 1];
      P((g, M) => { g.box(1.5, 0.18, 0.12, { m: M, at: [0, 5.55, 0], c: GOLD, j: 0 }); g.box(1.3, 3.7, 0.05, { m: M, at: [0, 3.65, 0], c: fc, j: 0.02 }); g.box(1.3, 0.22, 0.06, { m: M, at: [0, 4.9, 0.01], c: GOLD, j: 0 }); g.box(1.3, 0.16, 0.06, { m: M, at: [0, 2.2, 0.01], c: LINEN, j: 0 }); g.box(0.5, 0.5, 0.06, { m: M, at: [0, 3.7, 0.015], c: GOLD, j: 0 }); }, gx + s * (4.9 + k * 3.4), z1 + 1.24, { col: null }); }
    P('rugEg', gx, z1 + 6, { args: [2.6, 12, LAPIS, GOLD], col: null }); for (const s of [1, -1]) P('brazier', gx + s * 3.4, z1 + 9.5);
    for (let row = 0; row < 3; row++) for (const s of [1, -1]) { const x = gx + s * 7.5, z = -150 - row * 7; P('column', x, z, { args: [6.5], col: { r: 0.85, h: 7, cam: true } }); }
    for (const s of [1, -1]) { P('pool', gx + s * 14, -152, { args: [6, 9] }); GG.wade(W, gx + s * 14, -152, 6, 9); }
    P('dais', gx, -176, { args: [10, 6, 1.1], col: { w: 10, d: 6, h: 1.1 } }); P('throne', gx, -177.4, { y: padH(gx, -176) + 1.1 });
    { const yb = W.heightAt(gx, -170); for (const [x, z] of [[gx - 6.4, -170.2], [gx + 6.4, -170.2], [gx - 6.4, -180.2], [gx + 6.4, -180.2]]) P('pillarEg', x, z, { args: [6.4], col: { r: 0.42, h: 6.4, cam: false } }); P('slab', gx, -175.2, { args: [14.6, 11.6, 6.4], col: null, y: yb }); for (const z of [-170.2, -180.2]) P((g, M) => { g.box(14.4, 0.5, 0.6, { m: M, at: [0, 6.15, 0], c: GOLD }); g.box(14.4, 0.12, 0.62, { m: M, at: [0, 5.86, 0], c: LAPIS, j: 0 }); }, gx, z, { y: yb }); if (W.addRoof) W.addRoof({ x: gx, z: -175.2, w: 14.2, d: 11.2, y: yb + 6.4, k: 'phThrone' }); } /* v18.55 the throne under a roof on four pillars and two beams (it stood under the open sky) */ P('brazier', gx - 6, -172); P('brazier', gx + 6, -172);
    P('hieroWall', gx, -181.3, { args: [29.6, 5] }); P('hieroWall', -50.1, -181.3, { args: [5.8, 5] }); P('hieroWall', -9.9, -181.3, { args: [5.8, 5] }); P('palmRow', -52, -158, { args: [3] }); }
  // the vizier's house
  P('egHouse', 10, -144, { args: [{ w: 12, d: 8, h: 4.2, awning: LAPIS }], col: { w: 12, d: 8, h: 4.4, cam: true } }); P('pool', 4, -134, { args: [5, 3] }); GG.wade(W, 4, -134, 5, 3); P('palmRow', 14, -132, { args: [2] }); P('datePalm', -2, -139);
  // ================= WEST BANK & SOUTH: villages, fields, pyramids
  for (const [cx, cz] of [SPOTS.westVillage, SPOTS.southVillage]) { for (let i = 0; i < 6; i++) { const a = i / 6 * PI * 2 + 0.3, d = 11 + (i % 2) * 4; P('egHouse', cx + Math.cos(a) * d, cz + Math.sin(a) * d, { ry: -a - PI / 2, args: [{ w: 5, d: 4, h: 2.6 }], col: { w: 5, d: 4, h: 3, a: -a - PI / 2, cam: true } }); } /* 문은 우물 마당 쪽으로 (등을 돌리고 둘러서 있었다) */
    P('well', cx, cz, { col: { r: 1.7, h: 1 } }); P('shaduf', cx + 18, cz + 4); P('dovecote', cx - 6, cz + 17); P('crops', cx + 22, cz - 10, { args: [12, 8, true] }); P('crops', cx - 24, cz + 6, { args: [10, 8, false] }); }
  { /* v59 the channel: trodden banks all the way, water only in the head basin (the rest is silted up until the vizier clears it, e_plenty.js); no grass in it, nor in the rows beside it, nor in the two worked fields */
    const [x0, x1, z] = CHAN5; for (let x = x0 - 1; x > x1; x -= 2) P('runnel', x, z, { args: [2, 0.72], col: null }); P('shaduf', x0 + 2.1, z, { ry: PI / 2 });
    for (const s of [1, -1]) P((g, M) => g.sph(0.5, 8, 5, { m: M, at: [0, 0.02, 0], s: [0.8, 0.55, 1.5], c: 0x7c5e3c, j: 0.04 }), s > 0 ? x0 + 0.35 : x1 - 0.35, z, { col: null });
    { const a = x0 - 4, ya = W.heightAt(a, z) + 0.14, yb = W.heightAt(x0, z) + 0.14; (GG.POOLS = GG.POOLS || []).push([[a, ya, z - 0.36], [x0, yb, z - 0.36], [x0, yb, z + 0.36], [a, ya, z + 0.36]]); }
    if (W.bare && W.colTexData) { for (let x = x0 + 1; x >= x1 - 1; x -= 1) W.bare(x, z, 1.5); for (let x = -115; x <= -105.5; x += 1.2) for (let zz = 114.4; zz <= 118.2; zz += 1.2) W.bare(x, zz, 1.3);
      for (const f of fields) { const ts = f.ts || 1.6; for (let i = 0; i < f.cols; i++) for (let j = 0; j < f.rows; j++) W.bare(f.x - f.cols * ts / 2 + (i + 0.5) * ts, f.z - f.rows * ts / 2 + (j + 0.5) * ts, ts * 0.8); } } }
  P('pyramid', -205, -175, { args: [30] }); P('pyramid', -178, -214, { args: [22] }); P('pyramid', -216, -122, { args: [18] });
  // the Nile: papyrus, palms, boats; fields along the banks
  for (let z = -205; z < 205; z += 7) { const s = r() < 0.5 ? -1 : 1; node('reeds', nileX(z) + s * (9.5 + r() * 2.5), z); if (r() < 0.22) P('datePalm', nileX(z) + s * (18 + r() * 8), z + r() * 3, { col: tree }); }
  GG.ReedBoats.place(W,P,nileX);
  for (let i = 0; i < 26; i++) { const z = -190 + i * 15 + r() * 6, s = r() < 0.5 ? -1 : 1, x = nileX(z) + s * (26 + r() * 22); if (!ok(x, z, 6)) continue; P('crops', x, z, { ry: r() * 0.4, args: [8 + r() * 6, 6 + r() * 4, r() < 0.5] }); }
  // decorative trees, rocks and shrubs across the land
  // v17.0 포아송 디스크: evenly scattered with a minimum gap (closer in green Canaan and by the Nile, wide apart in the desert)
  const bigPts = G.poisson ? G.poisson(r, -205, -205, 205, 205, (x, z) => { const C = canaanK(x), F = fert(x, z); return 19 - 7 * Math.max(C, F); }, 11, 19) : [];
  for (const bp of bigPts) {
    const x = bp[0], z = bp[1]; if (!ok(x, z, 6)) continue; const C = canaanK(x), F = fert(x, z) * (1 - C), k = r(); let t;
    if (C > 0.5) t = k < 0.3 ? 'olive' : k < 0.5 ? 'oak' : k < 0.62 ? 'fig' : k < 0.8 ? 'bush' : k < 0.9 ? 'rock' : 'outcrop';
    else if (F > 0.5) t = k < 0.42 ? 'datePalm' : k < 0.6 ? 'palm' : k < 0.75 ? 'acacia' : k < 0.88 ? 'bush' : 'tamarisk';
    else t = k < 0.18 ? 'acacia' : k < 0.3 ? 'tamarisk' : k < 0.46 ? 'retama' : k < 0.66 ? 'outcrop' : 'rock';
    const big = ['oak', 'olive', 'acacia', 'tamarisk', 'fig', 'datePalm', 'palm'].includes(t);
    P(t, x, z, { scatter: 1, ry: r() * 6, s: 0.8 + r() * 0.5, col: big ? tree : t === 'rock' ? { r: 1.1, h: 1.2 } : t === 'outcrop' ? { r: 1.8, h: 2 } : null });
  }
  const smallPts = G.poisson ? G.poisson(r, -200, -200, 200, 200, (x, z) => 13.5 - 4.5 * Math.max(canaanK(x), fert(x, z)), 9, 13.5) : []; // v17.0 포아송 디스크 (grass, flowers, shrubs)
  for (let i = 0; i < smallPts.length; i++) { const x = smallPts[i][0], z = smallPts[i][1]; if (!ok(x, z, 4)) continue; /* v18.40 keep shrubs off the road edge */ const C = canaanK(x), F = fert(x, z);
    if (C > 0.5) P(r() < 0.55 ? 'flowers' : r() < 0.7 ? 'dryGrass' : 'bush', x, z, { scatter: 1, ry: r() * 6, s: 0.6 + r() * 0.5, detail: 1, args: [[0xd8343a, 0xf0e0f0, 0xe8c040, 0x8a6ad8][i % 4]] });
    else if (F > 0.4) P(r() < 0.6 ? 'dryGrass' : 'flowers', x, z, { scatter: 1, ry: r() * 6, s: 0.6 + r() * 0.5, detail: 1, args: [[0xf0e0f0, 0xe8c040][i % 2]] });
    else P(r() < 0.8 ? 'dryGrass' : 'retama', x, z, { scatter: 1, ry: r() * 6, s: 0.7 + r() * 0.6, detail: 1 }); }
  // gathering: a few sticks and stones in Canaan, figs and olives
  const around = (cx, cz, rr, n, types) => { for (let i = 0; i < n; i++) { const a = r() * 6.28, d = rr * (0.4 + r() * 0.6), x = cx + Math.cos(a) * d, z = cz + Math.sin(a) * d; if (roadD(x, z) < 4.5 || PADS.some(p => Math.hypot(x - p.x, z - p.z) < p.r * 0.75)) continue; node(types[i % types.length], x, z); } };
  around(176, 152, 38, 14, ['fig', 'olive', 'deadwood', 'rock']); around(188, -12, 30, 8, ['olive', 'fig', 'deadwood']);
  { const r2 = GG.rng(9001); let nsid = 0; const near = (cx, cz, rr, n, types) => { for (let i = 0; i < n; i++) { const a = r2() * 6.28, d = rr * (0.4 + r2() * 0.6), x = cx + Math.cos(a) * d, z = cz + Math.sin(a) * d; if (roadD(x, z) < 4.5 || PADS.some(p => Math.hypot(x - p.x, z - p.z) < p.r * 0.75)) continue; if (waterDist(x, z) >= 4) W.nodes.push({ id: 'ns' + (nsid++), type: types[i % types.length], x, y: W.heightAt(x, z), z, ry: r2() * 6, s: 0.85 + r2() * 0.3 }); } }; // v18.12 stones: creek pebbles near the well, flint and black rock out on the hills
    near(160, 150, 26, 5, ['creek']); near(176, 152, 40, 4, ['flintrock', 'rock']); near(188, -12, 32, 6, ['creek', 'flintrock', 'blackrock']); near(150, 40, 40, 5, ['rock', 'creek', 'blackrock']); }
  if (typeof proBuild === 'function') proBuild(W, P); if (typeof ch2Build === 'function') ch2Build(W, P); if (typeof ch3Build === 'function') ch3Build(W, P); if (typeof ch5Build === 'function') ch5Build(W, P); if (typeof ch8Build === 'function') ch8Build(W, P); /* v18.67 the prologue's road places (e_prologue.js) */
  furnish(P, W);
}

// ------------------------------------------------------------------ LOOKS
const KID = o => Object.assign({ wrap: 0x548178, kid: true, skin: 0xe2ab7c, top: 0xd8c8a0, trim: 0x8a5a3a, hair: 0x2a1810, hairStyle: 'curly', belt: 0x6a4428, noPouch: true }, o);
const HEB = (o) => Object.assign({ wovenWrap: true, skin: 0xd09868, hair: 0x2a1810, beard: 'short', beardCol: 0x2a1810, belt: 0x4a3022, legWrap: 0x8a7a5a }, o);
const EGM = (o) => Object.assign({ linenPanel: true, skin: 0xb07448, bare: true, kilt: true, kiltLong: true, bottom: LINEN, hair: 0x15100c, hairStyle: 'wig', barefoot: false, sandal: 0x8a6a40 }, o);
const EGF = (o) => Object.assign({ linenPanel: true, skin: 0xd8a070, fem: true, long: true, top: LINEN, under: LINEN, trim: 0xe8dcc0, hair: 0x15100c, hairStyle: 'wig', collar: TURQ, collar2: GOLD }, o);
const COAT = [0xb3472e, 0xe8dcc0, 0x2e4a78, 0xe0b040, 0x3e8a66, 0xe8dcc0, 0x8a3a8a, 0xd86a2a];   // 채색옷 (창 37:3)
const JO = { skin: 0xe2ab7c, hair: 0x2a1810, hairStyle: 'curly', eye: 0x5a3a20, build: 0.62, jaw: -0.25, browAng: 0.1, vary: false }; // v17.0: Joseph's face is hand-set (no per-NPC variation)
const JACOB_FACE = { width: 0.95, jaw: 1.02, length: 1.08, nose: 1.34, noseWidth: 0.98, eyeWidth: 1.08, brow: 0.83, moustache: 0.76 };
const LOOK = {
  // Joseph through the years
  // 채색옷 v12: a plain cream tunic, with the long striped coat worn open over it — three colours in vertical bands
  josephCoat: Object.assign({}, JO, { long: true, longSleeve: true, top: 0xeee4cc, bottom: 0xeee4cc, trim: 0xd8c49a, belt: 0x6a4428, mantle: 0x9a3226, mantleStripes: [0x9a3226, 0xd4a238, 0x2e4a78, 0x3e7a5a, 0x7a3a7a, 0xc8622a, 0x2a6a8a, 0xb84a2e], mantleWeave: true, mantleTrim: 0x5a2420 }), /* v18.40 woven, many colours */
  josephPlain: Object.assign({}, JO, { top: 0xd8ccb0, trim: 0x8a7a5a, under: 0xd0c4a8, belt: 0x6a4428 }),
  josephSlave: Object.assign({}, JO, { top: 0xcfc0a0, sleeveless: true, skin: 0xd9a070, kilt: true, kiltLong: true, bottom: 0xcfc0a0, barefoot: true, build: 0.72 }),
  josephServant: Object.assign({}, JO, { top: LINEN, sleeveless: true, skin: 0xd09868, kilt: true, kiltLong: true, bottom: LINEN, collar: 0xb8a070, build: 0.82, hairStyle: 'short' }),
  josephSteward: Object.assign({}, JO, { skin: 0xd09868, top: LINEN, sleeveless: true, kilt: true, bottom: LINEN, collar: TURQ, collar2: GOLD, sash: GOLD, build: 0.85, hairStyle: 'short', bands: GOLD }),
  josephPrisoner: Object.assign({}, JO, { top: 0x857965, sleeveless: true, skin: 0xc89060, kilt: true, kiltLong: true, bottom: 0x8c806d, beard: 'short', beardCol: 0x2a1810, hairStyle: 'wild', build: 0.8, barefoot: true }),
  josephFettered: Object.assign({}, JO, { top: 0x857965, sleeveless: true, skin: 0xc89060, kilt: true, kiltLong: true, bottom: 0x8c806d, beard: 'short', beardCol: 0x2a1810, hairStyle: 'wild', build: 0.8, barefoot: true, gloves: 0x4a4440, legWrap: 0x4a4440, limp: true }),
  josephShaved: Object.assign({}, JO, { skin: 0xd09868, bare: true, kilt: true, bottom: LINEN, hairStyle: 'short', build: 0.9, jaw: 0 }),
  josephVizier: Object.assign({}, JO, { skin: 0xd09868, long: true, top: LINEN, under: LINEN, trim: GOLD, trim2: LAPIS, collar: GOLD, collar2: LAPIS, sash: GOLD, bands: GOLD, hairStyle: 'wig', hair: 0x15100c, build: 0.95, jaw: 0.05, sandal: GOLD }),
  // family in Canaan
  jacob: { faceShape: JACOB_FACE, patriarch: true, wrap: 0x275765, yoke: 0x9e734a, skin: 0xd8a070, top: 0xc49c70, trim: 0x315b65, trim2: 0xd8c49a, under: 0xd8c49a, hair: 0xd8d0c4, hairStyle: 'short', beard: 'long', beardCol: 0xf1e5cf, mantle: 0x334e5a, mantleShort: true, mantleTrim: 0xc39651,
    headwear: 'turban', clothCol: 0xcbae78, clothStripe: 0x3a6aa0, bandCol: 0x5a3a24, belt: 0x5a3a24, legWrap: 0x8a7458, limp: true, age: 'old', eye: 0x6a3e22, browAng: -0.1, long: true },
  jacobMourn: { faceShape: JACOB_FACE, patriarch: true, wrap: 0x635548, skin: 0xd8a070, top: 0x5a4e40, trim: 0x3a3228, hair: 0xd8d0c4, hairStyle: 'wild', beard: 'long', beardCol: 0xece6dc, belt: 0x3a3228, age: 'old', long: true, eye: 0x6a3e22, browAng: -0.45 },   // 굵은 베 (창 37:34)
  benjamin: KID({ yoke: 0x509473, top: 0xe0c8a0, trim: 0x3e8a66, sash: 0x3e8a66, hairStyle: 'curly', skin: 0xe8b48a }),
  // v30 the brothers are drawn from Joseph's face; what sets each apart follows his father's sayings about them (창 49장): Issachar broad-shouldered, Asher well fed, Naphtali light-footed…
  reuben: HEB({ own: true, faceShape: { width: 1.08, jaw: 1.03, length: 1.13, nose: 1.22, eyeSpacing: 1.07, eyeOpen: 0.96, eyeTilt: -0.0015, moustache: 0.93 }, skin: 0xc88e60, top: 0x9a5a3a, trim: 0x5a3a22, under: 0xd8c8a8, mantle: 0x6a5a40, mantleShort: true, hair: 0x4a3222, hairStyle: 'long', beard: 'long', beardCol: 0x4a3222, browAng: -0.1, build: 1.15, tall: 1.05, coatLen: 0.14 }),
  simeon: HEB({ own: true, faceShape: { width: 1.04, jaw: 1.24, length: 0.94, nose: 1.29, noseWidth: 1.23, eyeOpen: 0.76, brow: 1.45, eyeTilt: 0.0052, moustache: 0.5, beardLength: 1.1 }, skin: 0xb87a4c, hair: 0x1a100c, beardCol: 0x1a100c, top: 0x6a5a48, trim: 0x2a2018, sleeveless: true, hairStyle: 'wild', browAng: 0.65, build: 1.4, shoulders: 0.19, belly: 0.1, tall: 1.0, coatLen: -0.34, wraps: 0x4a3426 }),
  levi: HEB({ own: true, faceShape: { width: 0.90, jaw: 0.83, length: 1.13, nose: 1.39, noseWidth: 0.86, eyeSpacing: 0.95, eyeWidth: 0.91, eyeOpen: 0.87, eyeTilt: 0.0007, moustache: 0.66 }, hair: 0x241812, top: 0x5a6a7a, trim: 0x2a3a4a, hairStyle: 'tied', beard: 'chin', browAng: 0.5, build: 0.9, belly: 0, tall: 1.03, coatLen: 0.24 }),
  judah: HEB({ own: true, faceShape: { width: 1.12, jaw: 1.17, length: 1.03, nose: 1.05, noseWidth: 1.2, eyeSpacing: 1.09, eyeWidth: 1.1, eyeTilt: 0.0012, eyeOpen: 1.1, mouth: 1.15, moustache: 1.04, beardLength: 1.0 }, hair: 0x4c2a1a, beardCol: 0x4c2a1a, top: 0xa8402e, trim: 0xe0b040, sash: 0xe0b040, hairStyle: 'swept', beard: 'full', browAng: 0.25, build: 1.3, belly: 0.08, tall: 1.05, coatLen: 0.02, bag: 0x6a4428 }),
  dan: HEB({ own: true, faceShape: { width: 0.93, jaw: 0.95, length: 1.06, nose: 1.15, eyeOpen: 0.8, eyeTilt: 0.004, moustache: 0.9 }, top: 0x8aa0b8, trim: 0x4a5a7a, headwear: 'band', bandCol: 0x4a5a7a, hair: 0x1c1410, hairStyle: 'long', beard: 'stache', browAng: 0.3, build: 0.85, belly: 0, tall: 0.99, coatLen: 0.05 }),
  naphtali: HEB({ own: true, faceShape: { width: 0.92, jaw: 0.86, length: 0.97, nose: 0.85, eyeOpen: 1.16, eyeWidth: 1.08 }, top: 0xa0b888, trim: 0x5a6a3a, hairStyle: 'curls', hair: 0x3d2416, beard: 'none', browAng: 0.05, build: 0.75, belly: 0, tall: 0.95, coatLen: -0.36 }),
  gad: HEB({ own: true, faceShape: { width: 1.08, jaw: 1.12, length: 0.92, nose: 1.1, eyeOpen: 0.86, brow: 1.25, moustache: 0.8 }, skin: 0xb87e52, top: 0xb89a6a, trim: 0x5a3a22, headwear: 'cloth', clothCol: 0xd8ccb0, bandCol: 0x5a3a22, browAng: 0.4, build: 1.2, belly: 0.1, tall: 0.94, coatLen: -0.15 }),
  asher: HEB({ own: true, faceShape: { width: 1.17, jaw: 1.22, length: 0.93, nose: 0.95, noseWidth: 1.3, eyeOpen: 1.02, mouth: 1.12, moustache: 0.7 }, skin: 0xdaa274, top: 0xe0c070, trim: 0x8a6a2a, hairStyle: 'ring', hair: 0x4a2e1c, beardCol: 0x4a2e1c, beard: 'full', browAng: -0.1, smile: 0.4, build: 1.2, belly: 0.62, tall: 0.96, coatLen: 0.1 }),
  issachar: HEB({ own: true, faceShape: { width: 1.1, jaw: 1.2, length: 1.0, nose: 1.2, noseWidth: 1.2, eyeOpen: 0.88, moustache: 0.5 }, skin: 0xc08458, top: 0x8a7a5a, trim: 0x4a3a2a, hairStyle: 'crop', hair: 0x2a1810, build: 1.5, shoulders: 0.21, belly: 0.22, tall: 1.06, coatLen: -0.25, browAng: 0.15 }),
  zebulun: HEB({ own: true, faceShape: { width: 0.97, jaw: 0.95, length: 1.08, nose: 1.3, eyeOpen: 0.94, moustache: 0.85 }, skin: 0xb27a50, top: 0x7a9ab8, trim: 0x3a5a7a, headwear: 'turban', clothCol: 0xe0d8c8, bandCol: 0x3a5a7a, beard: 'chin', browAng: 0.1, build: 1.0, tall: 1.0, coatLen: 0.18 }),
  servantH: HEB({ top: 0xb8a888, trim: 0x6a4a30, headwear: 'cloth', clothCol: 0xd8ccb0, bandCol: 0x6a4a30, beard: 'short' }),
  leah: { faceShape: { width: 1.03, jaw: 0.92, length: 0.94, nose: 1.15, eyeWidth: 1.06, eyeOpen: 1.02, brow: 0.95 }, wrap: 0x844d68, yoke: 0xb28c98, skin: 0xe0b088, top: 0x98708e, long: true, trim: 0x5a3a5a, trim2: 0xe0c070, under: 0x98708e, hair: 0x6a5a50, hairStyle: 'bun', headwear: 'veil', clothCol: 0xd8c8a0, clothStripe: 0xa86a8a, age: 'old', browAng: -0.3 },
  dinah: { wrap: 0xb86354, skin: 0xe2ab7c, top: 0xd88a9a, long: true, trim: 0xa84a5a, hair: 0x2a1810, hairStyle: 'long', headwear: 'veil', clothCol: 0xe8dcc0, clothStripe: 0xa84a5a, fem: true, sash: 0xe0b040 },
  man: { skin: 0xc8a080, top: 0xd8d0c0, long: true, trim: 0x8a7a60, under: 0xd8d0c0, hair: 0x3a3028, headwear: 'cloth', clothCol: 0xe8e4dc, bandCol: 0x8a7a60, mantle: 0xb8b0a0, beard: 'short', beardCol: 0x5a5048, browAng: 0.2, age: 'old' },
  ishmael: { skin: 0xa86e44, long: true, stripes: [0x8a7458, 0x8a7458, 0x3a2a1a, 0x8a7458, 0xc8a050, 0x8a7458], stripesB: [0x8a7458, 0x3a2a1a, 0x8a7458, 0x8a7458, 0xc8a050, 0x8a7458], beard: 'long', beardCol: 0x1a1410, hair: 0x1a1410, headwear: 'turban', clothCol: 0xf0e8d8, bandCol: 0x3a2a1a, sash: 0xb3472e, boots: 0x4a3426, browAng: 0.3 },
  midian: { skin: 0xb07848, long: true, stripes: [0xe8dcc0, 0x7a3b2a, 0xe8dcc0, 0xc8963a], stripesB: [0xe8dcc0, 0x7a3b2a, 0xe8dcc0, 0xe8dcc0, 0xc8963a], beard: 'short', hair: 0x2a1810, headwear: 'turban', clothCol: 0xd9a73a, bandCol: 0x7a3b2a, sash: 0x2c5aa0, smile: 0.6 },
  ishBoy: KID({ skin: 0xb07848, top: 0xc8b890, trim: 0x7a3b2a, headwear: 'cloth', clothCol: 0xf0e8d8, bandCol: 0x7a3b2a, hairStyle: 'short' }),
  // Egypt
  auctioneer: EGM({ skin: 0xa86a40, hairStyle: 'bald', /* v18.42 Egyptians shaved */ collar: 0xb3472e, browAng: 0.4, build: 1.2 }),
  potiphar: EGM({ faceShape: { width: 1.13, jaw: 1.16, length: 1.12, nose: 1.30, eyeOpen: 0.92, brow: 1.19 }, skin: 0xa86a40, top: 0xd8b878, sleeveless: true, bare: false, collar: GOLD, collar2: LAPIS, bands: GOLD, sash: OCHRE, build: 1.35, jaw: 0.6, browAng: 0.35, bottom: LINEN }),
  wife: EGF({ skin: 0xe0aa78, top: 0xf8f2e6, collar: GOLD, collar2: LAPIS, sash: 0xb3472e, headband: GOLD, smile: 0.2, browAng: 0.1, bust: 1.0 }),
  ameni: EGM({ faceShape: { width: 0.95, jaw: 0.86, length: 1.02, nose: 0.98, noseWidth: 1.16, eyeOpen: 1.12, mouth: 1.11 }, skin: 0x9a6038, hairStyle: 'bald', age: 'old', bottom: 0xe0d4b8, hair: 0x9a9088, browAng: -0.2, smile: 0.5, build: 0.6 }),
  neb: EGM({ top: LINEN, sleeveless: true, bare: false, collar: TURQ, browAng: 0.45, narrow: true }),
  cook: EGM({ hairStyle: 'bald', build: 1.3, top: 0xe8dcc0, sleeveless: true, bare: false, sash: OCHRE, smile: 0.7 }),
  gardener: EGM({ hairStyle: 'short', skin: 0x9a6038, bottom: 0xd8c8a0, browAng: 0.1 }),
  cowboy: KID({ skin: 0xb07448, bare: true, kilt: true, bottom: LINEN, hairStyle: 'short', top: LINEN }),
  weaver: EGF({ skin: 0xc89060, top: 0xe8dcc0, collar: 0x8a6a48, collar2: 0, smile: 0.5 }),
  scribe: EGM({ hairStyle: 'bald', top: LINEN, bare: false, sleeveless: true, collar: 0xe0d0b0, build: 0.6, age: 'old', hair: 0xb8b0a8 }),
  official: EGM({ collar: GOLD, collar2: TURQ, bands: GOLD, top: LINEN, bare: false, sleeveless: true, long: true }),
  priest: EGM({ hairStyle: 'bald', top: LINEN, long: true, bare: false, collar: 0xe0d0b0, build: 0.8 }),
  soldierEg: EGM({ hairStyle: 'short', collar: 0x8a6a48, bottom: 0xd8c8a0, build: 1.2, browAng: 0.5, wraps: 0x6a4a30 }),
  maid: EGF({ skin: 0xb88050, top: 0xe0d4b8, collar: 0x8a6a48, collar2: 0, hairStyle: 'long' }),
  keeper: EGM({ skin: 0x9a6038, top: 0x6a4a30, bare: false, sleeveless: true, long: false, bottom: 0x8a6a48, hairStyle: 'short', build: 1.35, /* v18.42 shaved */ browAng: 0.55, jaw: 0.7 }),
  cupbearer: EGM({ top: LINEN, bare: false, long: true, collar: GOLD, collar2: TURQ, bands: GOLD, smile: 0.4 }),
  baker: EGM({ top: LINEN, bare: false, long: true, collar: 0xd8b878, build: 1.25, hairStyle: 'bald', browAng: -0.15 }),
  prisoner: EGM({ bottom: 0x9a8a6a, hairStyle: 'wild', beard: 'short', beardCol: 0x2a1810, skin: 0x9a6038 }),
  oldPrisoner: EGM({ bottom: 0x8a7a5a, hairStyle: 'wild', hair: 0xc8c0b8, beard: 'long', beardCol: 0xd8d0c8, age: 'old', skin: 0x9a6038 }),
  youngPrisoner: KID({ skin: 0xb07448, bare: true, kilt: true, bottom: 0x9a8a6a, hairStyle: 'wild', top: 0x9a8a6a }),
  pharaoh: EGM({ faceShape: { width: 0.95, jaw: 0.99, length: 1.15, nose: 1.38, noseWidth: 0.87, eyeWidth: 1.1, eyeOpen: 0.85 }, headwear: 'nemes', collar: GOLD, collar2: LAPIS, bands: GOLD, top: LINEN, bare: false, sleeveless: true, sash: GOLD, beard: 'false', beardCol: 0x15100c, /* v18.42 a false plaited beard, not a real one */ build: 1.1, jaw: 0.3, browAng: 0.2, sandal: GOLD }),
  magician: EGM({ hairStyle: 'bald', top: LINEN, long: true, bare: false, collar: 0x2a1810, sash: 0x2a1810, browAng: 0.35, age: 'old', hair: 0xb8b0a8 }),
  messenger: EGM({ collar: TURQ, bands: GOLD, top: LINEN, bare: false, sleeveless: true, build: 1.0 }),
  asenath: EGF({ skin: 0xe0aa78, top: 0xf8f2e6, collar: GOLD, collar2: TURQ, sash: TURQ, headband: GOLD, smile: 0.55, browAng: 0.05 }),
  manasseh: KID({ skin: 0xd8a070, bare: true, kilt: true, bottom: LINEN, top: LINEN, hairStyle: 'short' }),
  ephraim: KID({ skin: 0xd8a070, bare: true, kilt: true, bottom: LINEN, top: LINEN, hairStyle: 'curly' }),
  farmer: EGM({ hairStyle: 'short', bottom: 0xd8c8a0, skin: 0x9a6038 }),
  farmerThin: EGM({ hairStyle: 'short', bottom: 0x9a8a6a, skin: 0x9a6038, build: 0.4 }),
  woman: EGF({ skin: 0xb88050, top: 0xe0d4b8, collar: 0x8a6a48, collar2: 0, hairStyle: 'long' }),
  elder: EGM({ hairStyle: 'short', hair: 0xd8d0c8, age: 'old', top: 0xe8dcc0, bare: false, long: true }), /* v18.42 shaved */
  sidon: { skin: 0xd0a070, long: true, top: 0x6a2a5a, trim: 0xe0b040, under: 0xe8dcc0, beard: 'long', beardCol: 0x2a1810, hair: 0x2a1810, headwear: 'cap', capCol: 0x6a2a5a, sash: 0xe0b040, browAng: 0.2 },
  edom: { skin: 0xc0805a, top: 0x8a3a2a, trim: 0x4a2a1a, hair: 0x8a3a1e, hairStyle: 'wild', beard: 'long', beardCol: 0x8a3a1e, goatskin: true, belt: 0x3a2618, boots: 0x5a3a24, browAng: 0.3 },
  canaanite: { skin: 0xc0885a, top: 0x8a7a60, bottom: 0x6a5a48, trim: 0x4a3a2a, beard: 'long', beardCol: 0x6a5a4a, hair: 0x4a3a2a, headwear: 'cloth', clothCol: 0xb8a888, bandCol: 0x3a2a1a, mantle: 0x5a4a38, legWrap: 0x7a6a50, bag: 0x5a3a24, age: 'old' },
};

// ------------------------------------------------------------------ v15 INTERIORS: the rooms you walk into are lived in
Object.assign(ENVX, {
  rugEg(g, M, r, w, d, c1, c2) { const A = c1 || OCHRE, B = c2 || LINEN; g.box(w, 0.025, d, { m: M, at: [0, 0.015, 0], c: (x, y, z) => { const bx = Math.abs(x) > w / 2 - 0.25 || Math.abs(z) > d / 2 - 0.25; return bx ? LAPIS : (Math.floor((x + w) * 1.6) % 3 === 0 ? A : B); }, j: 0 });
    for (const s of [1, -1]) for (let i = 0; i < Math.floor(d / 0.12); i++) g.box(0.12, 0.01, 0.03, { m: M, at: [s * (w / 2 + 0.05), 0.012, -d / 2 + 0.06 + i * 0.12], c: 0xe8dcc0, j: 0 }); },
  lampStand(g, M) { g.cyl(0.16, 0.2, 0.06, 8, { m: M, at: [0, 0.03, 0], c: 0x6a5030 }); g.cyl(0.03, 0.04, 1.35, 6, { m: M, at: [0, 0.7, 0], c: GOLD }); g.lathe([[0.04, 1.36], [0.16, 1.42], [0.19, 1.48]], 10, { m: M, c: 0xc0844a });
    g.sph(0.06, 6, 4, { m: M, at: [0.12, 1.53, 0], s: [0.8, 1.6, 0.8], c: 0xffc860, j: 0 }); g.sph(0.035, 5, 3, { m: M, at: [0.12, 1.58, 0], s: [0.8, 1.5, 0.8], c: 0xfff4c8, j: 0 }); },
  oilLamp(g, M) { g.lathe([[0.02, 0], [0.09, 0.03], [0.08, 0.06], [0.03, 0.07]], 8, { m: M, c: 0xb5673a }); g.box(0.08, 0.03, 0.05, { m: M, at: [0.1, 0.05, 0], c: 0xb5673a }); g.sph(0.03, 5, 3, { m: M, at: [0.14, 0.1, 0], s: [0.8, 1.6, 0.8], c: 0xffd070, j: 0 }); },
  potPlant(g, M, r, kind) { g.lathe([[0.16, 0], [0.26, 0.1], [0.3, 0.42], [0.33, 0.48]], 10, { m: M, c: 0xb5673a, j: 0.03 }); g.cyl(0.29, 0.29, 0.03, 10, { m: M, at: [0, 0.45, 0], c: 0x4a3420 });
    if (kind === 'papyrus') { for (let i = 0; i < 9; i++) { const a = i * 2.4, l = 1.1 + r() * 0.5, tx = Math.cos(a) * 0.18, tz = Math.sin(a) * 0.18; g.cyl(0.012, 0.018, l, 3, { m: M, at: [tx * 0.5, 0.45 + l / 2, tz * 0.5], rz: tx * 0.6, rx: -tz * 0.6, c: 0x5f8a3a, sw: 0.4 }); g.sph(0.13, 6, 3, { m: M, at: [tx * 1.4, 0.45 + l, tz * 1.4], s: [1, 0.45, 1], c: 0x7aa04a, sw: 0.7 }); } }
    else { g.cyl(0.04, 0.06, 1.1, 5, { m: M, at: [0, 1.0, 0], c: 0x7a5a3a }); for (let i = 0; i < 7; i++) { const a = i * PI * 2 / 7; g.box(0.16, 0.02, 0.85, { m: M, at: [Math.cos(a) * 0.36, 1.48, Math.sin(a) * 0.36], ry: -a + PI / 2, rx: 0.5, c: [0x4f7a32, 0x5f8a3a][i % 2], sw: 0.8 }); } } },
  chestEg(g, M) { g.box(0.9, 0.5, 0.55, { m: M, at: [0, 0.32, 0], c: 0x7a5232, j: 0.02 }); g.box(0.95, 0.1, 0.6, { m: M, at: [0, 0.6, 0], c: 0x6a4428 }); for (const s of [1, -1]) g.box(0.06, 0.08, 0.06, { m: M, at: [s * 0.4, 0.04, 0], c: 0x4a3020 });
    g.box(0.9, 0.08, 0.02, { m: M, at: [0, 0.45, 0.28], c: (x) => [LAPIS, GOLD, OCHRE][Math.floor((x + 1) * 6) % 3], j: 0 }); g.box(0.1, 0.1, 0.03, { m: M, at: [0, 0.5, 0.29], c: GOLD }); },
  senet(g, M) { g.box(1.1, 0.4, 0.5, { m: M, at: [0, 0.2, 0], c: 0x8a6440, j: 0.02 }); g.box(1.04, 0.03, 0.36, { m: M, at: [0, 0.415, 0], c: (x, y, z) => ((Math.floor((x + 0.52) / 0.104) + Math.floor((z + 0.18) / 0.12)) % 2 ? 0xe8d8b0 : 0xb89060), j: 0 });
    for (let i = 0; i < 5; i++) { g.cyl(0.03, 0.035, 0.07, 6, { m: M, at: [-0.46 + i * 0.21, 0.46, -0.12], c: 0x2a1a10 }); g.cyl(0.03, 0.035, 0.05, 6, { m: M, at: [-0.36 + i * 0.21, 0.45, 0.12], c: 0xf0e8d0 }); }
    for (let i = 0; i < 4; i++) g.box(0.12, 0.01, 0.02, { m: M, at: [0.42, 0.44, -0.15 + i * 0.05], c: i % 2 ? 0x3a2a1a : 0xf0e0c0 }); },
  /* v23 camp furniture by the morning fire (the opening: Joseph sits on the log instead of crouching on the bare ground) */
  logSeat(g,M){ GG.CampProps.seat(g,M); },
  fireWood(g,M,r){ GG.CampProps.woodpile(g,M,r); },
  cookTripod(g,M){ GG.CampProps.tripod(g,M,.767); },
  sheepskinRug(g, M, r) { // v29 a woven sleeping mat: bands of madder, ochre and blue with a fringe at each end
    g.surf((u, v) => [(u - 0.5) * 1.5, 0.028 + 0.014 * Math.sin(u * 9) * Math.sin(v * 5), (v - 0.5) * 0.86], 30, 6, { m: M, flip: true, c: (x, y, z) => { const t = Math.abs(x) / 0.75, b = Math.floor(t * 9.99); return [0xb98f5a, 0xb98f5a, 0x9a4030, 0xd8b070, 0x3f5a78, 0xd8b070, 0x9a4030, 0xb98f5a, 0x6a3428, 0xd8b070][b]; }, j: 0.03 });
    for (let i = 0; i < 26; i++) { const s = i % 2 ? 1 : -1, z = (Math.floor(i / 2) - 6) * 0.066; g.box(0.09, 0.012, 0.022, { m: M, at: [s * 0.785, 0.02, z], c: 0xe0c896, j: 0.05 }); } },
  waterSkin(g, M, r) { // a goatskin of water slung from a little three-pole stand, sweating in the shade
    for (let i = 0; i < 3; i++) { const a = i * PI * 2 / 3; g.cyl(0.016, 0.02, 1.25, 4, { m: M, at: [Math.cos(a) * 0.2, 0.6, Math.sin(a) * 0.2], ry: -a, rz: 0.17, c: 0x7a5a3a }); }
    g.cyl(0.006, 0.006, 0.18, 3, { m: M, at: [0, 1.06, 0], c: 0x8a7a5a });
    g.surf((u, v) => { const a = u * PI * 2, y = 0.55 + v * 0.42, bulge = Math.sin(v * PI) * (0.16 - v * 0.05) + 0.02; return [Math.cos(a) * bulge * 1.15, y - Math.max(0, Math.cos(a)) * 0.04 * Math.sin(v * PI), Math.sin(a) * bulge * 0.8]; }, 14, 6, { m: M, c: (x, y) => (y > 0.92 ? 0x3a2a1a : 0x6e4a2e), j: 0.06 });
    for (const s of [1, -1]) g.cyl(0.03, 0.02, 0.12, 5, { m: M, at: [s * 0.14, 0.62, 0.05], rz: s * 0.9, c: 0x5e3e26 }); },
  quern(g, M, r) { // a saddle quern: the long lower stone, the rubbing stone, a spill of grain and a basket
    g.box(0.62, 0.14, 0.34, { m: M, at: [0, 0.07, 0], rx: 0.08, taper: 0.9, c: 0x8a8278, j: 0.06 }); g.box(0.5, 0.02, 0.24, { m: M, at: [0, 0.155, 0], rx: 0.08, c: 0xa09888, j: 0.04 });
    g.sph(0.09, 7, 5, { m: M, at: [0.06, 0.2, 0], s: [1.4, 0.55, 0.9], c: 0x6e6a62, flat: true });
    for (let i = 0; i < 16; i++) g.sph(0.012, 3, 2, { m: M, at: [0.3 + r() * 0.12, 0.03, (r() - 0.5) * 0.2], c: 0xd8b878, j: 0.1 });
    g.lathe([[0.1, 0], [0.16, 0.04], [0.18, 0.14], [0.17, 0.15]], 10, { m: M, at: [-0.48, 0, 0.08], c: (x, y) => (Math.floor(y * 40) % 2 ? 0xb8925a : 0x9a7444) }); g.cyl(0.15, 0.15, 0.03, 10, { m: M, at: [-0.48, 0.12, 0.08], c: 0xe0c890 }); },
  loomUp(g, M, r) { // an upright loom: two posts and a beam, warp threads weighted with clay rings, a band of striped cloth begun at the top
    for (const s of [1, -1]) g.cyl(0.035, 0.04, 1.9, 6, { m: M, at: [s * 0.62, 0.95, 0], rx: -0.12, c: 0x6a4a30 });
    g.cyl(0.03, 0.03, 1.36, 6, { m: M, at: [0, 1.84, -0.11], rz: PI / 2, c: 0x7a5636 });
    const cols = [0xb3472e, 0xe8dcc0, 0x2e4a78, 0xe8dcc0, 0xd4a238];
    for (let i = 0; i < 12; i++) { const y = 1.79 - i * 0.05; g.box(1.16, 0.05, 0.02, { m: M, at: [0, y, -0.11 + (1.84 - y) * 0.12], rx: -0.12, c: cols[i % cols.length], j: 0.03 }); }
    for (let i = 0; i < 22; i++) { const x = -0.55 + i * 0.052; g.cyl(0.003, 0.003, 0.72, 3, { m: M, at: [x, 0.84, 0.03], rx: -0.12, c: 0xe8dcc0, j: 0 }); g.cyl(0.03, 0.03, 0.035, 6, { m: M, at: [x, 0.44, 0.08], rx: PI / 2, c: 0x9a6a46, j: 0.08 }); } },
  herbRack(g, M, r) { // a rail between two forked sticks, bundles of herbs and a fleece hung to dry
    for (const s of [1, -1]) { g.cyl(0.025, 0.03, 1.45, 5, { m: M, at: [s * 0.8, 0.72, 0], c: 0x6a4c30 }); g.cyl(0.015, 0.02, 0.2, 4, { m: M, at: [s * 0.8 + 0.05, 1.47, 0], rz: -0.5, c: 0x6a4c30 }); }
    g.cyl(0.02, 0.02, 1.7, 5, { m: M, at: [0, 1.42, 0], rz: PI / 2, c: 0x7a5a3a });
    for (let i = 0; i < 5; i++) { const x = -0.6 + i * 0.22; g.cyl(0.004, 0.004, 0.1, 3, { m: M, at: [x, 1.36, 0], c: 0x8a7a5a }); g.lathe([[0.005, 0.95], [0.05, 1.08], [0.035, 1.24], [0.012, 1.31]], 6, { m: M, at: [x, 0, 0], c: [0x6e8a3a, 0x8a9a4a, 0x5a7a32, 0xa08a3a, 0x7a8a42][i], j: 0.08 }); }
    g.surf((u, v) => [0.15 + u * 0.55, 1.4 - v * 0.75, 0.03 + 0.04 * Math.sin(u * 9 + v * 4)], 8, 6, { m: M, c: 0xece2c8, ds: true, j: 0.05 }); },
  stool(g, M) { g.box(0.42, 0.06, 0.36, { m: M, at: [0, 0.42, 0], c: 0x8a6440 }); for (const [x, z] of [[-0.16, -0.13], [0.16, -0.13], [-0.16, 0.13], [0.16, 0.13]]) g.cyl(0.025, 0.03, 0.4, 4, { m: M, at: [x, 0.2, z], rz: x * 0.6, c: 0x6a4a30 }); },
  banner(g, M, r, h, col) { h = h || 2.2; g.box(0.04, 0.04, 1.0, { m: M, at: [0, h + 0.4, 0], c: 0x6a4a30 }); g.box(0.015, h, 0.9, { m: M, at: [0.02, h / 2 + 0.4, 0], c: (x, y) => { const k = Math.floor((y + h) * 3.2) % 6; return k === 0 ? (col || LAPIS) : k === 3 ? OCHRE : LINEN; }, j: 0 }); },
  scribeDesk(g, M) { g.box(1.2, 0.06, 0.6, { m: M, at: [0, 0.48, 0], c: 0x8a6440 }); for (const [x, z] of [[-0.5, -0.22], [0.5, -0.22], [-0.5, 0.22], [0.5, 0.22]]) g.cyl(0.03, 0.03, 0.46, 4, { m: M, at: [x, 0.24, z], c: 0x6a4a30 });
    g.box(0.55, 0.005, 0.32, { m: M, at: [-0.15, 0.515, 0], c: 0xf0e4c0, j: 0 }); g.cyl(0.04, 0.04, 0.34, 8, { m: M, at: [-0.45, 0.55, 0], rx: PI / 2, c: 0xe8d8b0 }); g.cyl(0.04, 0.04, 0.34, 8, { m: M, at: [0.14, 0.55, 0], rx: PI / 2, c: 0xe8d8b0 });
    g.box(0.24, 0.02, 0.06, { m: M, at: [0.38, 0.52, 0.12], c: 0x9a7a4a }); g.cyl(0.018, 0.018, 0.01, 6, { m: M, at: [0.33, 0.535, 0.12], c: 0x101010 }); g.cyl(0.018, 0.018, 0.01, 6, { m: M, at: [0.42, 0.535, 0.12], c: 0xb02a1a });
    for (let i = 0; i < 3; i++) g.cyl(0.004, 0.004, 0.26, 3, { m: M, at: [0.38, 0.53, -0.08 + i * 0.03], rz: PI / 2, c: 0xc8b070 });
    for (let i = 0; i < 4; i++) g.cyl(0.035, 0.035, 0.36, 7, { m: M, at: [-0.7 - (i % 2) * 0.08, 0.05 + Math.floor(i / 2) * 0.07, -0.1 + i * 0.07], rz: PI / 2, c: 0xe0d0a8 }); },
  bedEg(g, M) { g.box(1.9, 0.08, 0.8, { m: M, at: [0, 0.38, 0], c: 0x7a5232 }); g.box(1.85, 0.1, 0.75, { m: M, at: [0, 0.46, 0], c: LINEN, j: 0.02 }); for (const [x, z] of [[-0.85, -0.32], [0.85, -0.32], [-0.85, 0.32], [0.85, 0.32]]) g.cyl(0.04, 0.05, 0.36, 5, { m: M, at: [x, 0.18, z], c: 0x5a3a24 });
    g.box(0.2, 0.06, 0.3, { m: M, at: [-0.75, 0.53, 0], c: 0x8a6440 }); g.cyl(0.11, 0.11, 0.3, 8, { m: M, at: [-0.75, 0.66, 0], rx: PI / 2, s: [1, 1, 0.6], c: 0x9a7448 }); g.box(1.0, 0.04, 0.78, { m: M, at: [0.4, 0.53, 0], c: (x) => Math.floor((x + 2) * 5) % 2 ? 0xb3472e : 0xd8c49a }); },
  blanket(g, M, r, c) { g.box(1.5, 0.05, 0.7, { m: M, at: [0.1, 0.13, 0], c: (x) => Math.floor((x + 2) * 4) % 3 === 0 ? (c || 0x8a3a2a) : 0xc8b490, j: 0.06 }); g.cyl(0.1, 0.1, 0.55, 6, { m: M, at: [-0.75, 0.16, 0], rx: PI / 2, c: 0xa89070 }); },
  loaves(g, M, r, n) { n = n || 5; for (let i = 0; i < n; i++) g.sph(0.1, 7, 4, { m: M, at: [(i - (n - 1) / 2) * 0.22, 0.04, (i % 2) * 0.12], s: [1.1, 0.5, 1.1], c: [0xc8904a, 0xb87a3a][i % 2], j: 0.03 });
    g.cyl(0.16, 0.12, 0.08, 10, { m: M, at: [0.5, 0.04, -0.12], c: 0xb5673a }); for (let i = 0; i < 6; i++) g.sph(0.04, 5, 3, { m: M, at: [0.45 + (i % 3) * 0.05, 0.1, -0.15 + Math.floor(i / 3) * 0.06], c: [0x6a3a5a, 0x5a2a4a][i % 2] }); },
  fruitBowl(g, M) { g.lathe([[0.02, 0], [0.18, 0.04], [0.24, 0.12]], 10, { m: M, c: 0x2f8a77 }); for (let i = 0; i < 7; i++) { const a = i * 0.9; g.sph(0.06, 6, 4, { m: M, at: [Math.cos(a) * 0.1, 0.12 + (i % 2) * 0.04, Math.sin(a) * 0.1], c: [0x6a3a5a, 0xd8a040, 0x8a2a2a, 0x7aa04a][i % 4] }); } },
  hangRack(g, M) { for (const s of [1, -1]) g.cyl(0.04, 0.05, 2.0, 5, { m: M, at: [s * 0.9, 1.0, 0], c: 0x6a4a30 }); g.cyl(0.03, 0.03, 2.0, 5, { m: M, at: [0, 1.95, 0], rz: PI / 2, c: 0x7a5a3a });
    for (let i = 0; i < 7; i++) { const x = -0.75 + i * 0.25; g.cyl(0.004, 0.004, 0.3, 3, { m: M, at: [x, 1.8, 0], c: 0xc8b070 }); if (i % 3 === 1) g.box(0.06, 0.35, 0.02, { m: M, at: [x, 1.5, 0], c: 0x9a9a8a });
      else for (let k = 0; k < 3; k++) g.sph(0.055, 5, 4, { m: M, at: [x + (k - 1) * 0.04, 1.62 - k * 0.07, 0.02], s: [1, 1.15, 1], c: i % 3 === 0 ? 0xd8b070 : 0xf0e8e0 }); } },
  baskets(g, M, r, n) { n = n || 3; for (let i = 0; i < n; i++) { const x = (i - (n - 1) / 2) * 0.62; g.lathe([[0.2, 0], [0.28, 0.12], [0.29, 0.34]], 10, { m: M, at: [x, 0, (i % 2) * 0.2], c: (xx, y) => (Math.floor((y + 1) * 30) % 2 ? 0xc8a868 : 0xa8884a), j: 0.04 });
    g.sph(0.25, 8, 4, { m: M, at: [x, 0.3, (i % 2) * 0.2], s: [1, 0.3, 1], c: [0xe2cfa0, 0xd8b060, 0x6a4a6a][i % 3] }); } },
  woodStack(g, M, r) { for (let i = 0; i < 9; i++) g.cyl(0.06, 0.07, 0.9, 5, { m: M, at: [(i % 4) * 0.13 - 0.2 + Math.floor(i / 4) * 0.06, 0.06 + Math.floor(i / 4) * 0.11, 0], rx: PI / 2, ry: (r() - 0.5) * 0.2, c: [0x6a4a30, 0x7a5a3a][i % 2], j: 0.05 }); },
  jugBowl(g, M) { g.lathe([[0.05, 0], [0.13, 0.08], [0.14, 0.25], [0.07, 0.38], [0.06, 0.44], [0.08, 0.46]], 9, { m: M, c: 0xa86a42, j: 0.04 }); g.lathe([[0.02, 0], [0.12, 0.03], [0.14, 0.08]], 9, { m: M, at: [0.32, 0, 0.1], c: 0x8a5a3a }); g.sph(0.06, 5, 3, { m: M, at: [0.32, 0.05, 0.1], s: [1.4, 0.4, 1.4], c: 0xc89a5a }); },
  fan(g, M) { /* v50 an ostrich-feather fan: thin separate sticks read as an open white hand */ g.cyl(0.025, 0.03, 2.2, 6, { m: M, at: [0, 1.1, 0], c: GOLD });
    for (let i = 0; i < 13; i++) { const a = (i - 6) * 0.225, s = Math.sin(a), c = Math.cos(a); g.sph(1, 8, 6, { m: M, at: [s * 0.4, 2.2 + c * 0.4, i % 2 ? 0.012 : -0.012], rz: -a, s: [0.075, 0.27, 0.014], c: 0xf6f0e2, j: 0.01 }); g.sph(1, 8, 6, { m: M, at: [s * 0.63, 2.2 + c * 0.63, i % 2 ? 0.014 : -0.014], rz: -a, s: [0.066, 0.075, 0.018], c: i % 2 ? 0x2c5aa0 : 0xb3472e, j: 0.01 }); }
    g.cyl(0.21, 0.21, 0.05, 20, { m: M, at: [0, 2.2, 0], rx: Math.PI / 2, c: GOLD }); g.cyl(0.16, 0.16, 0.065, 20, { m: M, at: [0, 2.2, 0], rx: Math.PI / 2, c: LAPIS }); g.sph(0.06, 8, 6, { m: M, at: [0, 2.2, 0.03], c: GOLD }); },
  offering(g, M) { ENVX.tableEg(g, M); for (let i = 0; i < 3; i++) g.sph(0.1, 7, 4, { m: M, at: [-0.55 + i * 0.22, 0.88, -0.1], s: [1.1, 0.5, 1.1], c: 0xc8904a }); g.lathe([[0.02, 0.84], [0.18, 0.88], [0.22, 0.96]], 10, { m: M, at: [0.2, 0, 0], c: 0x2f8a77 });
    for (let i = 0; i < 5; i++) g.sph(0.06, 6, 4, { m: M, at: [0.16 + (i % 3) * 0.06, 0.98, -0.05 + Math.floor(i / 3) * 0.08], c: [0xd8a040, 0x8a2a2a, 0x7aa04a][i % 3] });
    for (let i = 0; i < 3; i++) { g.cyl(0.008, 0.008, 0.4, 3, { m: M, at: [0.65, 1.0, -0.2 + i * 0.12], c: 0x5f8a3a }); g.sph(0.06, 6, 3, { m: M, at: [0.65, 1.22, -0.2 + i * 0.12], s: [1, 0.7, 1], c: [0xf0f0f8, 0x8aa0e0, 0xf0e0f0][i] }); }
    g.lathe([[0.03, 0.84], [0.09, 0.9], [0.1, 0.98]], 8, { m: M, at: [-0.7, 0, 0.2], c: 0x6a5a3a }); },
  ampRack(g, M) { g.box(1.8, 0.08, 0.5, { m: M, at: [0, 0.3, 0], c: 0x7a5a3a }); for (let i = 0; i < 4; i++) { g.lathe([[0.02, -0.3], [0.12, -0.15], [0.16, 0.2], [0.07, 0.42], [0.08, 0.5]], 9, { m: M, at: [-0.66 + i * 0.44, 0.62, 0], c: [0xc8865a, 0xb5673a][i % 2] }); } },
});
function furnish(P, W) {
  // Potiphar's great hall (the portico): rug, lamps, wall hangings, plants, a scribe's desk, a game of senet, a chest
  P('rugEg', -30.4, 38.9, { args: [7.4, 6.4] }); P('rugEg', -35.8, 42.4, { ry: PI / 2, args: [2.4, 3.2, TURQ, LINEN] });
  for (const x of [-39.4, -17.2]) P('lampStand', x, 38.6, { col: { r: 0.22, h: 1.6 } });
  for (const x of [-38.9, -19.2]) P('banner', x, 37.65, /* v18.40 moved off the wall's end so the side wall no longer cuts it */ { ry: PI / 2, args: [2.3, x < -28 ? LAPIS : TURQ] });
  P('potPlant', -40.1, 44.6, { args: ['palm'], col: { r: 0.32, h: 1 } }); P('potPlant', -16, 44.6, { args: ['palm'], col: { r: 0.32, h: 1 } }); P('potPlant', -39.9, 38.4, { args: ['papyrus'] });
  P('scribeDesk', -17.8, 44.9, { ry: PI, col: { w: 1.2, d: 0.6, h: 0.6 } }); P('stool', -17.8, 44.1);
  P('senet', -33, 44.4, { col: { w: 1.1, d: 0.5, h: 0.5 } }); P('stool', -33, 45.2); P('stool', -33, 43.6);
  P('chestEg', -40.2, 41, { ry: PI / 2, col: { w: 0.6, d: 0.9, h: 0.7 } }); P('fruitBowl', -22.4, 40.3, { dy: 0.84 }); P('oilLamp', -21.4, 40.5, { dy: 0.84 });
  // servants' quarters: bedding, a lamp, water and baskets
  [0x8a3a2a, 0x2c5aa0, 0x3e8a66, 0x7a3a6a].forEach((c, i) => P('blanket', -47.6, 46 + i * 3.4, { ry: PI / 2, args: [c] }));
  P('jugBowl', -43.4, 47.4); P('jugBowl', -43.4, 54.2, { ry: 1 }); P('lampStand', -43.2, 50.8, { col: { r: 0.22, h: 1.6 } }); P('baskets', -43.4, 58, { ry: PI / 2, args: [2] }); P('chestEg', -43.6, 44.6, { ry: -PI / 2 });
  // the kitchen: bread on the table, a drying rack, grain baskets, firewood by the oven
  P('loaves', -9.2, 45.4, { ry: PI / 2, dy: 0.84 }); P('hangRack', -8.3, 42.9, { ry: PI / 2, col: { w: 0.2, d: 2, h: 2, a: PI / 2 } });
  P('baskets', -12.6, 41.6, { args: [3] }); P('woodStack', -8.5, 41.5, { ry: 0.3 }); P('stool', -10.4, 44.1);
  // the storeroom (곳간): stacked sacks, an amphora rack and the steward's tally desk
  P('ampRack', -12.5, 66.6, { col: { w: 1.8, d: 0.5, h: 1.2 } }); P('sacks', -10.4, 64.2); P('scribeDesk', -14.4, 62.2, { ry: PI / 2 }); P('oilLamp', -14.4, 62.6, { dy: 0.52 });
  // Joseph's cell: a jug and bowl, a lamp on a ledge, a blanket on the straw
  P('jugBowl', -16.4, -8.9, { ry: 2 }); P('oilLamp', -20.7, -9.2, { dy: 0.02 }); P('blanket', -19.6, -8.2, { args: [0x6a5a4a] });
  // the other cells: straw and a water jug in each
  for (let i = 0; i < 4; i++) { const cx = -32.75 - 11 + (i + 0.5) * 5.5; P('straw', cx - 1.5, -8.7, { ry: PI / 2 + 0.2 }); P('jugBowl', cx + 1.7, -9.1, { ry: i }); }
  // Pharaoh's hall: a long runner to the throne, lamps, papyrus in pots, feather fans by the throne
  P('rugEg', -30, -160, { ry: PI / 2, args: [24, 2.4, OCHRE, LINEN] });
  for (let i = 0; i < 4; i++) for (const s of [1, -1]) P('lampStand', -30 + s * 3.2, -150 - i * 6, { col: { r: 0.22, h: 1.6 } });
  for (const s of [1, -1]) { P('potPlant', -30 + s * 5.6, -171.6, { args: ['papyrus'], col: { r: 0.32, h: 1 } }); P('fan', -30 + s * 1.6, -178.2, { y: padH(-30, -176) + 1.1 }); P('offering', -30 + s * 3.6, -175.2, { ry: PI / 2, y: padH(-30, -176) + 1.1 }); }
  // the temple of On: an offering table, lamps and papyrus
  P('offering', 12, -103.6, { col: { w: 1.8, d: 0.8, h: 0.9 } }); P('lampStand', 9.4, -104, { col: { r: 0.22, h: 1.6 } }); P('lampStand', 14.6, -104, { col: { r: 0.22, h: 1.6 } }); P('potPlant', 7.2, -100.4, { args: ['papyrus'] }); P('potPlant', 16.8, -100.4, { args: ['papyrus'] });
}

// ------------------------------------------------------------------ STEP HELPERS
let ORDER = [];
const idx = S => ORDER.indexOf(S.step);
const between = (S, a, b) => { const i = idx(S); return i >= ORDER.indexOf(a) && (b ? i <= ORDER.indexOf(b) : true); };
const before = (S, a) => idx(S) < ORDER.indexOf(a);
const GG = G; const Gm = () => GG.Game;
const qd = (S, k) => !!S.q[k];
const word = (k, n, d, ic) => { const S = Gm().S(); S.q.words = S.q.words || {}; if (S.q.words[k]) return; S.q.words[k] = 1; GG.UI.featCard(k, { kick: '애굽 말', n, ic: ic || 'star', d }); Gm().sfx('insight', { pitch: 1.4 }); };
const WORDS = { mu: ['무 · 물', '우물가에서 "무!" 하면 물을 달라는 말이에요.', 'drop'], ta: ['타 · 빵', '빵. 부엌의 헤누가 제일 좋아하는 말이에요.', 'bread'], ka: ['카 · 황소', '황소. 애굽 사람들은 소를 아주 귀하게 여겨요.', 'wool'],
  nefer: ['네페르 · 좋다', '좋다, 아름답다. 칭찬할 때 쓰는 말이에요.', 'heart'], neb: ['네브 · 주인', '주인, 주님. 청지기 네브의 이름도 같은 말이에요.', 'star'], hotep: ['엠 헤테프 · 평안히', '평안히. 애굽 사람들의 인사말이에요.', 'sun'] };
const learn = k => word(k, WORDS[k][0], WORDS[k][1], WORDS[k][2]);
const tick = (S, k) => { S.q[k] = 1; GG.UI.quest(); Gm().checkStep(); };
const prayLine = t => J(t, '', 'pray');
const CH = n => `${n}장`;

// ------------------------------------------------------------------ STEPS
const steps = {
  // =============================================================== 프롤로그 · 채색옷 입은 아이 (튜토리얼)
  p_wake: { ch: 1, obj: '아버지 야곱께 가기', target: 'npc:jacob', enter(S, G, re) { S.q.tut = S.q.tut || 'move'; },
    talk: { jacob(S, G) { say([N('jacob', '네 형들이 세겜에서 양을 치지 아니하느냐? 너를 그들에게로 보내리라.', '창세기 37:13'),
      J('내가 그리하겠나이다.', '창세기 37:13', 'calm'),
      N('jacob', '가서 네 형들과 양떼가 다 잘 있는 여부를 보고 돌아와 내게 고하라.', '창세기 37:14'),
      N('jacob', '세겜은 북쪽으로 며칠 길이다. 큰길 하나만 따라가면 된다. 들짐승을 조심하고, 밤에는 불을 피우고 자거라.'),
      N('jacob', '…요셉아. 네 어미 라헬이 이렇게 자란 너를 보았다면 얼마나 기뻐했을까.', '', 'tender'),
      J('걱정 마세요, 아버지. 형들 소식을 가지고 금방 돌아올게요.', '', 'happy'),
      T('먼 길을 떠날 채비를 하세요. 장막 곁의 물건 가까이 가서 A를 누르면 챙길 수 있어요.')], () => { S.q.tut = 'items'; G.go('p_provision'); }); } } },
  p_provision: { ch: 1, obj: '길 떠날 채비', list: S => [{ t: '물가죽 부대 챙기기', ok: qd(S, 'skin') }, { t: '빵과 무화과 챙기기', ok: qd(S, 'bread') }, { t: '동생 베냐민에게 인사하기', ok: qd(S, 'benj') }],
    target: S => !qd(S, 'skin') ? { x: 182.2, z: 155.2 } : !qd(S, 'bread') ? { x: 178.9, z: 152.2 } : 'npc:benjamin', check: S => qd(S, 'skin') && qd(S, 'bread') && qd(S, 'benj'),
    talk: { benjamin(S, G) { if (S.q.benj) return false; say([N('benjamin', '형! 어디 가? 나도 갈래!', '', 'happy'), J('세겜에 형들 보러 가. 너는 아버지 곁에 있어야지.'),
      N('benjamin', '치이… 그럼 형, 꼭 빨리 와야 해. 약속!'), J('그래, 약속할게. 돌아오면 별 이야기 또 해 줄게.', '', 'tender'),
      N('benjamin', '아, 잠깐! 이거 가져가, 형. 내 보물 돌멩이 중에 제일 반짝이는 거야. 길에서 무서우면 꼭 쥐어.', '', 'tender'), J('…고마워, 베냐민. 형이 잘 간직할게.', '', 'tender'), /* v18.56 Benjamin's stone (it comes back on the caravan night) */
      T('요셉은 동생의 곱슬머리를 쓰다듬어 주었습니다. 이 약속이 지켜지기까지 얼마나 오랜 세월이 걸릴지, 그때는 아무도 알지 못했습니다.', '', 'sad')], () => tick(S, 'benj')); } },
    done(S, G, next) { S.q.tut = 'run'; next(); }, next: 'p_road' },
  p_road: { ch: 1, obj: '북쪽 세겜으로 · 큰길 따라가기', target: S => Gm().P.z > SPOTS.log[1] + 1 ? { x: SPOTS.log[0], z: SPOTS.log[1] - 3 } : 'spot:restOak',
    enter(S, G, re) { if (!re) G.UI.toast('길은 북쪽으로 이어져요 · 나침반을 따라가세요'); },
    check: (S, G) => G.dist(SPOTS.restOak[0], SPOTS.restOak[1]) < 9,
    done(S, G, next) { if (G.hour() < 18.6) S.time = GG.Game.clockTo(S, 18.7, 0); S.q.tut = null; G.UI.hint(null);
      narr([{ kick: '창세기 37장', title: '첫날 밤', t: '해가 서쪽 산 너머로 넘어갔습니다. 요셉은 길가의 큰 상수리나무 아래에서 밤을 지내기로 했습니다.', ref: '' }], next); }, next: 'p_night' },
  p_night: { ch: 1, obj: '상수리나무 아래 짚자리에 눕기', target: 'spot:restBed' },
  p_shechem: { ch: 1, obj: '세겜 들판에서 형들 찾기', list: S => [{ t: `형들의 흔적 살피기 (${Math.min(3, S.q.clues || 0)}/3)`, ok: (S.q.clues || 0) >= 3 }],
    enter(S, G, re) { if (!re) { const Gm = GG.Game, P0 = Gm.P; if (P0 && Math.hypot(P0.x - 188, P0.z + 12) > 30) { Gm.teleport(185.5, 8, Math.PI); Gm.snapCam && Gm.snapCam(); } } /* v18.42 「이튿날 세겜에 이르렀습니다」: Joseph is now at the edge of the Shechem fields, not still at the night camp */ if (!re) narr([{ kick: '창세기 37:14', title: '세겜 들판', t: '며칠을 걸어, 요셉은 세겜에 이르렀습니다. 그런데 들판 어디에도 형들과 양 떼가 보이지 않았습니다.', ref: '창세기 37:14' }], () => G.UI.hint('형들이 머물던 흔적을 찾아보세요 · 반짝이는 곳에서 A 버튼', 'clue', 'eye')); },
    target: S => { const c = ['clue1', 'clue2', 'clue3'].find(k => !(S.q.cl || {})[k]); return c ? 'spot:' + c : null; },
    check: S => (S.q.clues || 0) >= 3, done(S, G, next) { G.UI.hint(null); GG.Game.npcShow('man', true); next(); }, next: 'p_man' },
  p_man: { ch: 1, obj: '들판의 어떤 사람과 이야기하기', target: 'npc:man',
    talk: { man(S, G) { say([T('어떤 사람이 그를 만난즉, 그가 들에서 방황하는지라.', '창세기 37:15'), N('man', '네가 무엇을 찾느냐?', '창세기 37:15'),
      J('내가 나의 형들을 찾으오니, 청컨대 그들의 양 치는 곳을 내게 가르치소서…', '창세기 37:16'),
      N('man', '그들이 여기서 떠났느니라. 내가 그들의 말을 들으니 「도단으로 가자」 하더라.', '창세기 37:17'),
      N('man', '도단은 북쪽 골짜기 너머, 우물이 많은 평원이다. …젊은이, 그 고운 옷이 눈에 잘 띄는구먼. 몸조심하게.', '', 'tender'),
      { n: '', t: '요셉은 무엇이라 대답했을까요? (어느 쪽도 정답은 아니에요. 요셉의 마음을 골라 보세요)', choices: [
        { t: '"네, 조심하겠습니다. 아버지가 주신 소중한 옷이라, 더 곱게 입을게요."', then: () => { GG.Deeds && GG.Deeds.char('care', 'coat'); } },
        { t: '"아버지께서 사랑으로 주신 옷이니, 자랑스럽게 입고 가겠습니다."', then: () => { GG.Deeds && GG.Deeds.char('pride', 'coat'); } }] },
      J('고맙습니다! 하나님이 당신에게 복 주시기를!', '', 'happy')], () => { G.npcWalk('man', 214, -30, () => G.npcShow('man', false), 1.5); G.go('p_dothan'); }); } } },
  p_dothan: { ch: 1, obj: '형들을 따라 북쪽 도단으로', target: 'spot:dothanView', check: (S, G) => G.P.z < -98,
    done(S, G, next) { cinPlot(S, G, next); }, next: 'p_approach' },
  p_approach: { ch: 1, obj: '도단 들판의 형들에게 가기', target: 'spot:dothanCamp', check: (S, G) => G.dist(SPOTS.dothanCamp[0], SPOTS.dothanCamp[1] + 6) < 7,
    enter(S) { S.flags.metBro = 1; }, done(S, G, next) { cinPit(S, G, next); }, next: 'c1_pit' },
  // =============================================================== 1장 · 구덩이
  c1_pit: { ch: 2, obj: '빈 구덩이 속에서', list: S => [{ t: `벽을 기어오르려 해 보기 · 점프 (${Math.min(2, S.q.climb || 0)}/2)`, ok: (S.q.climb || 0) >= 2 }, { t: '형들을 불러 보기', ok: qd(S, 'shout') }, { t: '하나님께 부르짖기', ok: qd(S, 'pitPray') }],
    enter(S, G, re) { S.q.inPit = 1; if (!re) setTimeout(() => G.UI.hint('구덩이 벽이 높아요 · 점프 버튼으로 기어올라 보세요', 'pitJump', 'jump'), 900); },
    target: S => (S.q.climb || 0) < 2 ? null : !qd(S, 'shout') ? { x: PIT.x, z: PIT.z } : { x: PIT.x + 0.8, z: PIT.z - 0.8 },
    check: S => (S.q.climb || 0) >= 2 && qd(S, 'shout') && qd(S, 'pitPray'), done(S, G, next) { G.UI.hint(null); cinSold(S, G, next); }, next: 'c1_caravan' },
  c1_caravan: { ch: 2, obj: S => S.q.night ? '대상을 따라 애굽으로' : '줄에 묶여 이스마엘 대상을 따라 걷기', list: S => [{ t: '광야의 밤', ok: !!S.q.night }, { t: '애굽 국경', ok: !!S.q.reveal }],
    enter(S, G, re) { S.q.inPit = 0; if (!re) GG.Cine.hold = true; setTimeout(() => cinJourney(S, G), re ? 600 : 30); }, // v16.1: the journey is a cutscene
    target: S => caravanTarget(S), check: (S, G) => !!S.q.reveal && (!!S.q.atMkt || G.dist(SPOTS.market[0], SPOTS.market[1]) < 24 || G.dist(SPOTS.market[0] + 14, SPOTS.market[1] - 12) < 12), done(S, G, next) { G.UI.hint(null); next(); }, next: 'c1_market' },
  c1_market: { ch: 2, obj: '애굽의 노예 장터', enter(S, G, re) { cinMarket(S, G); } },
  // =============================================================== 2장 · 보디발의 집
  c2_arrive: { ch: 3, obj: '종들의 숙소에서 아메니와 말하기', target: 'npc:ameni',
    talk: { ameni(S, G) { say([EG('ameni', '엠 헤테프… 이-크 레크?', '평안하냐… 어디서 왔느냐?'), T('요셉은 고개를 저었습니다. 한 마디도 알아들을 수 없었습니다.', '시편 81:5 참고'),
      N('ameni', '…가나안 말을 하는구나? 나도 조금 할 줄 안다. 젊을 적에 대상을 따라 다녔거든.', '', 'tender'),
      J('말을… 알아들을 수 있는 분이 계시다니. 여기는 어디인가요?', '', 'weary'),
      N('ameni', '바로의 신하, 시위대장 보디발 나리의 집이다. 나리는 바로를 지키는 호위대의 우두머리시지. 이제 너는 이 집의 종이다.'),
      N('ameni', '울지 마라, 얘야. 종의 하루는 길단다. 살아남으려면 먼저 애굽 말부터 익혀야 해. 내가 가르쳐 주마.', '', 'tender'),
      { n: '', t: '요셉은 무엇이라 대답했을까요? (어느 쪽도 정답은 아니에요. 요셉의 마음을 골라 보세요)', choices: [
        { t: '"…고맙습니다. 아직 마음이 많이 아픕니다. 그래도 하루씩 살아 보겠습니다."', then: () => { GG.Deeds && GG.Deeds.char('honest', 'arrive'); } },
        { t: '"고맙습니다. 하나님이 이곳에서도 저와 함께하실 거예요. 열심히 배우겠습니다."', then: () => { GG.Deeds && GG.Deeds.char('hope', 'arrive'); } }] },
      N('ameni', '자, 이 물항아리를 받아라. 우물에서 물을 길어 부엌 항아리를 채우고, 맷돌에 보리를 갈고, 외양간 소들에게 꼴을 주어라. 일하면서 말을 하나씩 가르쳐 주마.'),
      T('「애굽 말 배우기」 · 일을 하면 애굽 말을 하나씩 익혀요. 익힌 말은 사람들의 말을 알아듣는 데 도움이 돼요.')], () => { G.giveTool('jar'); G.hold('jar'); G.UI.toast('받은 물항아리를 손에 들었어요'); learn('hotep'); G.go('c2_work'); }); } } },
  c2_work: { ch: 3, obj: '종의 첫날', list: S => [{ t: '우물에서 물을 길어 부엌 항아리 채우기', ok: qd(S, 'w1') }, { t: '부엌 맷돌로 보리 갈기', ok: qd(S, 'w2') }, { t: '외양간 소들에게 꼴 주기', ok: qd(S, 'w3') }],
    target: S => !qd(S, 'w1') ? (S.water >= 4 ? { x: -8.6, z: 47.4 } : { x: -38, z: 58.8 }) : !qd(S, 'w2') ? 'spot:quern' : !qd(S, 'w3') ? { x: 9, z: 70 } : null,
    check: S => qd(S, 'w1') && qd(S, 'w2') && qd(S, 'w3'), done(S, G, next) { GG.Life.bubble('neb', '이 인! (이리 와!)', 3); next(); }, next: 'c2_quiz' },
  c2_quiz: { ch: 3, obj: '청지기 네브에게 일 보고하기', target: 'npc:neb',
    talk: { neb(S, G) { say([EG('neb', '히브리 종. 이 인 무!', ''),
      { n: '', t: '네브가 한 말은 무슨 뜻일까요?', choices: [{ t: '물을 가져오라는 말이에요.', ok: true }, { t: '빵을 달라는 말이에요.', ok: false, fb: '아메니가 속삭였다: "타는 빵이고… 무는?"' }, { t: '주인님이 부르신다는 말이에요.', ok: false, fb: '아메니가 속삭였다: "네브는 주인이란 뜻이지. 하지만 네브가 \'무\'라고 했잖니."' }] },
      T('요셉이 물을 따라 건네자, 네브는 한 모금 마시고 다시 물었습니다.'), EG('neb', '타 네페르?', ''),
      { n: '', t: '이번에는 무슨 뜻일까요?', choices: [{ t: '빵이 좋으냐고 묻는 거예요.', ok: true }, { t: '물이 차가우냐고요.', ok: false, fb: '"타"는 부엌에서 들었던 말이에요. 맷돌을 돌리며 헤누가 뭐라고 했지요?' }, { t: '소가 아프냐고요.', ok: false, fb: '소는 "카"예요. "타"는…?' }] },
      J('타… 네페르! (빵이 좋습니다!)', '', 'happy'),
      EG('neb', '…네페르.', '…좋다.'), N('ameni', '하하! 네브가 누구에게 「좋다」고 하는 건 처음 듣는구나. 「네페르」는 「좋다」, 「네브」는 「주인」이란 말이다.', '', 'laugh'),
      T('그날 밤, 요셉은 종들의 숙소에 누워 낯선 하늘의 별을 바라보았습니다. 고향의 별과 같은 별이었습니다.')], () => { learn('nefer'); learn('neb'); if (G.hour() < 19) S.time = GG.Game.clockTo(S, 19.4, 0); G.go('c2_night1'); }); } } },
  c2_night1: { ch: 3, obj: '종들의 숙소 짚자리에서 자기', target: { x: -46.8, z: 50 }, check: S => S.day > (S.q.d0 || 1), enter(S) { S.q.d0 = S.q.d0 || S.day; },
    done(S, G, next) { narr([{ kick: '보디발의 집 · 둘째 날', title: '밭으로', t: '아메니가 요셉을 깨웠습니다. "오늘은 밭에 나가자. 아마를 거두는 날이다. 세마포를 짜는 그 아마 말이다."', ref: '' }], next); }, next: 'c2_field' },
  c2_field: { ch: 3, obj: '보디발의 밭 일', list: (S, G) => [{ t: `밭의 아마 거두기 (${Math.min(8, S.q.flax || 0)}/8)`, ok: (S.q.flax || 0) >= 8 }, { t: '진흙에 빠진 송아지 구하기', ok: qd(S, 'calf') }],
    target: S => (S.q.flax || 0) < 8 ? 'field:pflax' : !qd(S, 'calf') ? 'spot:canal' : null, check: S => (S.q.flax || 0) >= 8 && qd(S, 'calf'),
    enter(S, G, re) { if (!re) { setTimeout(() => G.UI.hint('익은 아마를 바라보고 A를 누르세요 · 누르고 있으면 계속 거둬요', 'flax', 'tap'), 600); } },
    done(S, G, next) { G.UI.hint(null); say([N('gardener', '요셉, 이상하지 않아? 네가 거둔 아마는 다른 사람 것보다 두 배나 묵직해.'), N('ameni', '…그러고 보니 네가 손대는 일마다 잘되는구나. 우물물도 맑아지고, 소들도 살이 오르고.'),
      T('여호와께서 요셉과 함께하시므로 그가 형통한 자가 되어', '창세기 39:2')], next); }, next: 'c2_store' },
  c2_store: { ch: 3, obj: '서기관 이피를 도와 곳간 장부 맞추기', list: S => [{ t: `곳간 선반 살피기 (${Object.keys(S.q.shelf || {}).length}/4)`, ok: Object.keys(S.q.shelf || {}).length >= 4 }, { t: '서기관에게 틀린 곳 알려 주기', ok: qd(S, 'ledger') }],
    enter(S, G, re) { if (!re) say([N('scribe', '곳간 장부가 자꾸 어긋나는구먼… 눈이 침침해서 원…', '', 'fear'), T('곳간 선반을 하나하나 세어 서기관 이피를 도와 드려요.')]); },
    target: S => Object.keys(S.q.shelf || {}).length < 4 ? 'spot:store' : 'npc:scribe', check: S => qd(S, 'ledger'),
    talk: { scribe(S, G) { if (S.q.ledger) return false; if (Object.keys(S.q.shelf || {}).length < 4) { say([N('scribe', '곳간의 선반 네 개를 먼저 세어 보게. 포도주, 기름, 곡식, 무화과.')]); return; } ledgerPuzzle(S, G); } },
    done(S, G, next) { cinPotiphar(S, G, next); }, next: 'c2_manage' }, /* v18.72 (Potiphar's feast was not in Scripture: 39:3 → 39:4) */
  c2_banquet: { ch: 3, obj: S => `잔치에서 보디발과 손님들 섬기기 (${Math.min(4, S.q.served || 0)}/4)`, list: S => [{ t: S.q.want ? `주문: 「${({ guest1: '이르프!', guest2: '무… 무 네페르.', guest3: '타! 타 네페르!', potiphar: '데브.' })[S.q.want]}」 (${S.q.want === 'potiphar' ? '보디발' : '손님'})` : '…', ok: false }, { t: S.q.carry ? `들고 있는 것 · ${S.q.carry}` : '시중 상에서 알맞은 음식을 들고 가기', ok: false }],
    enter(S, G, re) { banquetStart(S, G, re); }, target: S => S.q.carry ? 'npc:' + (S.q.want || 'guest1') : { x: -39.2, z: 43.1 }, need: ['potiphar', 'wife', 'guest1', 'guest2', 'guest3', 'ameni'], check: S => (S.q.served || 0) >= 4,
    done(S, G, next) { banquetEnd(S, G, next); }, next: 'c2_manage' },
  c2_manage: { ch: 3, obj: '가정 총무의 일', list: S => [{ t: '일꾼들에게 맞는 일 맡기기', ok: qd(S, 'assign') }, { t: '요리사와 정원지기의 다툼 풀기', ok: qd(S, 'quarrel') }, { t: '청지기 네브와 이야기하기', ok: qd(S, 'nebOk') }],
    enter(S, G, re) { if (!re) narr([{ kick: '창세기 39:4', title: '가정 총무', t: '보디발이 요셉을 가정 총무로 삼고 자기의 소유를 다 그의 손에 위탁했습니다. 이제 집안의 모든 일꾼과 곳간과 밭이 요셉의 손에 있습니다.', ref: '창세기 39:4' }]); },
    target: S => !qd(S, 'assign') ? { x: -30, z: 44.9 } : !qd(S, 'quarrel') ? 'npc:cook' : !qd(S, 'nebOk') ? 'npc:neb' : null, check: S => qd(S, 'assign') && qd(S, 'quarrel') && qd(S, 'nebOk'),
    talk: { cook(S, G) { if (S.q.quarrel) return false; quarrel(S, G); }, gardener(S, G) { if (S.q.quarrel) return false; quarrel(S, G); },
      neb(S, G) { if (S.q.nebOk) return false; say([N('neb', '…히브리 종이 총무라니. 이 집에서 서른 해를 일한 나는 무엇이란 말인가.', '', 'cold'),
        { n: '', t: '네브에게 무엇이라 말할까요?', choices: [
          { t: '"네브, 대문과 손님 맞는 일은 이 집에서 당신이 제일 잘해요. 그 일을 맡아 주세요. 저는 당신에게 배울 게 많아요."', ok: true },
          { t: '"이제 내가 총무예요. 내 말을 따르세요."', ok: false, fb: '높아진 자리일수록 낮은 마음이 필요해요. 다시 골라 보세요.' },
          { t: '"주인님께 말씀드려 당신을 내보내게 하겠어요."', ok: false, fb: '사람을 내보내는 것은 다툼을 푸는 길이 아니에요. 다시 골라 보세요.' }] },
        N('neb', '……', ''), N('neb', (S.q.headUp === undefined ? '…' : S.q.headUp ? '이 집에 처음 끌려온 날에도 고개를 들고 제 이름을 말하더니… ' : '이 집에 처음 온 날에는 고개도 못 들던 아이가… ') + '자네는 참 알 수 없는 사람이군, 총무. 좋네. 대문은 내게 맡기게.', '', 'tender') /* v18.48 the choice before Potiphar at the market comes back */], () => tick(S, 'nebOk')); } },
    done(S, G, next) { cinBless(S, G, next); }, next: 'c2_tempt1' },
  c2_tempt1: { ch: 3, obj: '안주인이 연못가로 부른다', target: 'npc:wife',
    talk: { wife(S, G) { say([T('그 후에 그 주인의 처가 요셉에게 눈짓하다가 동침하기를 청하니…', '창세기 39:7'),
      { n: '', t: '요셉은 어떻게 대답했을까요?', choices: [
        { t: '"나의 주인이 가중 제반 소유를 다 내 손에 위임하였으니… 금한 것은 당신뿐이니, 당신은 자기 아내임이라. 그런즉 내가 어찌 이 큰 악을 행하여 하나님께 득죄하리이까."', ok: true, ref: '창세기 39:8–9' },
        { t: '"…(잠시 망설인다)"', ok: false, fb: '성경은 요셉이 거절하였다고 전해요(창 39:8).' },
        { t: '"주인님께만 들키지 않으면 되겠지요."', ok: false, fb: '사람은 속일 수 있어도, 모든 것을 보시는 하나님은 속일 수 없어요. 성경은 요셉이 거절하였다고 전해요(창 39:8).' }] },
      J('주인이 가중 제반 소유를 간섭지 아니하고 다 내 손에 위임하였으니, 이 집에는 나보다 큰이가 없으며, 주인이 아무 것도 내게 금하지 아니하였어도 금한 것은 당신뿐이니 당신은 자기 아내임이라.', '창세기 39:8–9'),
      J('그런즉 내가 어찌 이 큰 악을 행하여 하나님께 득죄하리이까.', '창세기 39:9', 'solemn'),
], () => { G.go('c2_tempt2'); }); } } }, /* (the days that follow are a film: cinDays in e_tempt.js) */
  c2_tempt2: { ch: 3, obj: '날마다 · 사람들 곁에서 일하기', list: S => [{ t: `일꾼들과 함께 밭에서 아마 거두기 (${Math.min(4, S.q.flax2 || 0)}/4)`, ok: (S.q.flax2 || 0) >= 4 }, { t: '아메니와 이야기하기', ok: qd(S, 'ameniWarn') }],
    enter(S, G, re) { if (!re) narr([{ kick: '창세기 39:10', title: '날마다', t: '여인이 날마다 요셉에게 청하였으나, 요셉이 듣지 아니하여 동침하지 아니할 뿐더러 함께 있지도 아니하니라.', ref: '창세기 39:10' }], () => { G.newDay('날마다 같은 유혹이 찾아왔어요'); }); },
    target: S => (S.q.flax2 || 0) < 4 ? 'field:pflax' : 'npc:ameni', check: S => (S.q.flax2 || 0) >= 4 && qd(S, 'ameniWarn'),
    talk: { ameni(S, G) { if (S.q.ameniWarn) return false; say([N('ameni', '얘야… 안주인의 눈빛이 심상치 않다. 사람들은 다 눈치채고 있어.', '', 'whisper'), J('알아요, 아메니. 그래서 늘 사람들이 있는 곳에서 일해요. 혼자 안채에 들어가지 않아요.'),
      N('ameni', '지혜롭구나. 하지만 사나운 바람은 문을 꼭 닫아도 틈으로 들어오는 법이란다. 네 하나님께서 너를 지켜 주시기를.', '', 'tender')], () => tick(S, 'ameniWarn')); } },
    done(S, G, next) { next(); }, next: 'c2_tempt3' },
  c2_tempt3: { ch: 3, obj: '집 안에서 맡은 일 하기 (장부방)', target: { x: -22.5, z: 41.6 }, need: ['wife'],
    enter(S, G, re) { if (!re) narr([{ kick: '창세기 39:11', title: '그날', t: '그러할 때에 요셉이 시무하러 그 집에 들어갔더니, 그 집 사람은 하나도 거기 없었더라.', ref: '창세기 39:11', e: 'solemn' }], () => { S.q.empty = 1; S.time = GG.Game.clockTo(S, 15, 0); }); else S.q.empty = 1; } },
  c2_flee: { ch: 3, obj: '', target: null, need: ['wife'], check: () => true, /* v50 the film has already taken him out of the house: her false charge follows at once */
    done(S, G, next) { G.UI.hint(null); S.q.flee = 0; cinAccuse(S, G, next); }, next: 'c3_cell' },
  // =============================================================== 3장 · 왕의 옥
  c3_cell: { ch: 4, obj: '창으로 드는 달빛 아래에서 기도하기', target: { x: -18.4, z: -8.2 }, enter(S, G, re) { S.q.cellLock = 1; if (!re) setTimeout(() => G.UI.hint('창으로 드는 달빛 아래로 가서 A 버튼으로 기도해요', 'chain', 'move'), 1200); } },
  c3_keeper: { ch: 4, obj: '간수장이 맡긴 일', list: S => [{ t: `감방의 죄수들에게 물 나눠 주기 (${Object.keys(S.q.gave || {}).length}/4)`, ok: Object.keys(S.q.gave || {}).length >= 4 }, { t: '앓는 늙은 죄수 돌보기', ok: qd(S, 'oldCare') }],
    enter(S, G, re) { S.q.cellLock = 0; if (!re) say([N('keeper', '일어나라, 히브리 종. 여기서는 일하지 않으면 먹지도 못한다.', '', 'cold'), N('keeper', '저 대야에서 물을 길어 감방마다 나눠 줘라. 그리고 구석의 늙은이가 사흘째 앓고 있으니 좀 살펴보고.', '', 'cold')], () => { if (!G.tool('jar')) G.giveTool('jar'); }); },
    target: S => Object.keys(S.q.gave || {}).length < 4 ? (S.water > 0 ? { x: -33, z: -4.6 } : 'spot:basin') : 'npc:oldP', check: S => Object.keys(S.q.gave || {}).length >= 4 && qd(S, 'oldCare'),
    talk: { oldP(S, G) { if (S.q.oldCare) return false; if (Object.keys(S.q.gave || {}).length < 4) { say([N('oldP', '…물… 물을…', '', 'weary')]); return; }
      say([N('oldP', '…누구냐… 간수냐…?', '', 'weary'), J('물을 가져왔어요, 할아버지. 그리고 제 몫의 떡도요. 조금이라도 드세요.', '', 'tender'), N('oldP', '네 몫을…? 여기서 남에게 떡을 주는 사람은 처음 보는구나…', '', 'weary'),
        T('요셉은 늙은 죄수의 이마를 젖은 천으로 닦아 주고, 밤새 곁을 지켰습니다.')], () => tick(S, 'oldCare')); } },
    done(S, G, next) { say([T('간수장이 다가와 요셉의 차꼬를 풀었습니다.'),
      T('여호와께서 요셉과 함께하시고 그에게 인자를 더하사, 전옥에게 은혜를 받게 하시매…', '창세기 39:21')], () => { G.sfx('chain'); G.setOutfit('prisoner'); G.give('bread', 1, true); next(); }); }, next: 'c3_charge' },
  c3_charge: { ch: 4, obj: '옥중의 일을 맡다', list: S => [{ t: `감방마다 떡 나눠 주기 (${Object.keys(S.q.fed || {}).length}/4)`, ok: Object.keys(S.q.fed || {}).length >= 4 }, { t: '두 죄수의 싸움 말리기', ok: qd(S, 'fight') }],
    enter(S, G, re) { if (!re) narr([{ kick: '창세기 39:22', title: '옥중의 총무', t: '전옥이 옥중 죄수를 다 요셉의 손에 맡기므로, 그 제반 사무를 요셉이 처리하고…', ref: '창세기 39:22' }], () => G.UI.toast('옥 마당 탁자에 오늘 나눠 줄 떡 바구니가 놓여 있어요')); },
    target: S => Object.keys(S.q.fed || {}).length < 4 ? (Gm().P.carry === 'basket' ? { x: -33, z: -4.6 } : { x: -33.7, z: 7 }) : 'npc:prisA', check: S => Object.keys(S.q.fed || {}).length >= 4 && qd(S, 'fight'),
    talk: { prisA(S, G) { if (S.q.fight || Object.keys(S.q.fed || {}).length < 4) return false; fight(S, G); }, prisB(S, G) { if (S.q.fight || Object.keys(S.q.fed || {}).length < 4) return false; fight(S, G); } },
    done(S, G, next) { narr([{ kick: '창세기 39:23', title: '형통하게 하셨더라', t: '전옥은 그의 손에 맡긴 것을 무엇이든지 돌아보지 아니하였으니, 이는 여호와께서 요셉과 함께하심이라. 여호와께서 그의 범사에 형통케 하셨더라.', ref: '창세기 39:23' }], next); }, next: 'c3_officers' },
  c3_officers: { ch: 4, obj: '새로 갇힌 두 관원장 섬기기', list: S => [{ t: '술 맡은 관원장에게 물 드리기', ok: qd(S, 'cupW') }, { t: '떡 굽는 관원장에게 떡 드리기', ok: qd(S, 'bakeW') }],
    enter(S, G, re) { if (!re) cinOfficers(S, G); }, target: S => !qd(S, 'cupW') ? 'npc:cupbearer' : 'npc:baker', check: S => qd(S, 'cupW') && qd(S, 'bakeW'),
    talk: { cupbearer(S, G) { if (S.q.cupW) return false; say([J('나리, 물을 드십시오.'), N('cupbearer', '…바로의 잔을 받들던 내가 옥에서 흙 묻은 잔으로 물을 마시는구나. 그래도 고맙다, 히브리 청년.', '', 'sad'), N('cupbearer', '그런데 젊은이, 자네는 어찌하여 이 옥에 들어왔는가?', '', 'tender'),
        { n: '', t: '요셉은 무엇이라 대답했을까요? (어느 쪽도 정답은 아니에요. 요셉의 마음을 골라 보세요)', choices: [
          { t: '"저는 히브리 땅에서 끌려온 자요, 여기서도 옥에 갇힐 일은 하지 않았습니다."', then: () => { GG.Deeds && GG.Deeds.char('protest'); setTimeout(() => say([N('cupbearer', '그렇군… 억울한 사람이 어디 자네 하나뿐이겠는가. 자네 마음은 알겠네.', '', 'sad')], () => tick(S, 'cupW')), 30); } },
          { t: '"저는 죄가 없으나, 하나님께서 보고 계심을 믿습니다."', then: () => { GG.Deeds && GG.Deeds.char('trust'); setTimeout(() => say([N('cupbearer', '…원망이 없구먼, 이상한 청년이야. 그런데 그 말이 이 어두운 옥에서는 이상하게 위로가 되는군.', '', 'tender')], () => tick(S, 'cupW')), 30); } }] }]); },
      baker(S, G) { if (S.q.bakeW) return false; say([J('나리, 떡을 드십시오.'), N('baker', '흥, 이걸 떡이라고… 왕궁에서는 이런 건 상에 올리지도 않는다.', '', 'cold'), N('baker', '…그래도 배는 고프구나. 고맙네.', '', 'weary')], () => tick(S, 'bakeW')); } },
    done(S, G, next) { narr([{ kick: '창세기 40:4', title: '여러 날', t: '그들이 갇힌 지 수 일이라. 그리고 어느 날 밤, 두 사람이 한꺼번에 꿈을 꾸었습니다.', ref: '창세기 40:4–5' }], () => { G.newDay(''); next(); }); }, next: 'c3_dreams' },
  c3_dreams: { ch: 4, obj: S => S.q.dreamGo ? (GG.DW && GG.DW.on() ? '꿈속의 빛나는 곳으로 걸어가기' : '눈을 감고 꿈 이야기에 귀 기울이기 · 「꿈의 세계」') : !qd(S, 'cupDone') ? '근심하는 술 맡은 관원장에게 말 걸기' : '떡 굽는 관원장의 꿈 듣기', target: S => S.q.dreamGo ? (GG.DW && GG.DW.on() ? { x: DREAM.x, z: DREAM.z } : null) : !qd(S, 'cupDone') ? 'npc:cupbearer' : 'npc:baker', need: ['cupbearer', 'baker'], check: S => qd(S, 'bakeDone'),
    talk: { cupbearer(S, G) { if (S.q.cupDone || S.q.dreamGo) return false; if (S.q.cupSeen) { cupTell(S, G); return; } cupDream(S, G); }, baker(S, G) { if (!S.q.cupDone || S.q.bakeDone || S.q.dreamGo) return false; if (S.q.bakeSeen) { bakerTell(S, G); return; } bakerDream(S, G); } }, /* v18.57 a dream already seen is not dreamt again (if the game stopped on the way out of the dream) */
    done(S, G, next) { cinBirthday(S, G, next); }, next: 'c3_wait' },
  c3_wait: { ch: 4, obj: S => WAIT[S.q.wait || 0] ? WAIT[S.q.wait || 0].obj : '', list: S => [{ t: `잊힌 시간 (${Math.min(4, S.q.wait || 0)}/4)`, ok: false }].concat(WAIT[S.q.wait || 0] && WAIT[S.q.wait || 0].list ? WAIT[S.q.wait || 0].list(S) : []),
    enter(S, G, re) { waitSetup(S, G, re); }, target: S => WAIT[S.q.wait || 0] ? WAIT[S.q.wait || 0].target(S) : null },
  // =============================================================== 4장 · 바로의 꿈
  c4_shave: { ch: 5, obj: '대야에서 수염을 깎고 옷 갈아입기', target: 'spot:basin',
    enter(S, G, re) { if (!re) say([N('messenger', '히브리 사람 요셉이 누구냐! 바로께서 너를 부르신다! 서둘러라!', '', 'urgent'), N('keeper', '…요셉. 어서 가거라. 네가 그토록 기다리던 날이 왔구나.', '', 'tender'),
      T('바로 앞에 나아가려면 깨끗이 씻고 단장해야 해요. 옥 마당의 대야로 가세요.')]); } },
  c4_court: { ch: 5, obj: '궁 안으로 들어가 바로 앞에 서기', target: 'spot:court', check: (S, G) => G.dist(SPOTS.court[0], SPOTS.court[1]) < 3.4,
    done(S, G, next) { courtIntro(S, G, next); }, next: 'c4_vision' },
  c4_vision: { ch: 5, obj: S => visSeen(S, 'cows') ? '빛나는 이삭 곁으로 가기' : '하숫가로 걸어가기', enter(S, G, re) { visionEnter(S, G, re); },
    target: S => { const k = VISION.find(v => !visSeen(S, v.id)); return k ? { x: k.x, z: k.z } : null; } },
  c4_answer: { ch: 5, obj: '바로께 꿈을 해석해 드리기', target: 'npc:pharaoh', enter(S, G, re) { answerScene(S, G); } },
  // =============================================================== 5장 · 일곱 해 풍년
  c5_patrol: { ch: 6, obj: '애굽 온 땅을 순찰하기', list: S => [{ t: '수레지기 호리에게 버금 수레 받기', ok: !S.q.needCart }, { t: '버금 수레 타기', ok: qd(S, 'rode') }].concat(S.q.cartTut ? [{ t: '전진을 두 번 눌러 보통 걸음으로 가기', ok: qd(S, 'tG2') }, { t: '가다가 「정지」로 수레 세우기', ok: qd(S, 'tStop') }, { t: '서기 카이를 옆자리에 태우기', ok: qd(S, 'tPax') }] : []).concat([{ t: '성읍 감독관 만나기', ok: qd(S, 'metC') }, { t: '서쪽 마을 촌장 만나기 · 곡식 표본 전하기 (북쪽 나루 건너)', ok: qd(S, 'metW') }].concat(S.q.sampleAsk && !qd(S, 'metW') ? [{ t: S.q.sampleAsk === 2 ? '맡겨 둔 곡식 표본 가방에 넣기' : '짐칸에서 곡식 표본 꺼내기', ok: GG.Game.inv('qSample') > 0 }] : []).concat([{ t: '남쪽 마을 촌장 만나기 (남쪽 나루 건너)', ok: qd(S, 'metS') }])),
    enter(S, G, re) { if (!re) { narr([{ kick: '창세기 41:46', title: '순찰', t: '요셉이 바로 앞을 떠나 애굽 온 땅을 순찰하였습니다. 성문 밖에서 수레지기가 바로의 버금 수레를 대 놓고 기다려요.', ref: '창세기 41:46' }], () => { GG.UI.featCard('chariot', { kick: '새로 열린 기능', n: '버금 수레', ic: 'donkey', d: '성문 밖 수레지기 호리에게 가면 수레를 내어 줘요. 탄 뒤에는 전진 한 번 걷기 · 두 번 보통 · 세 번부터 달리기. 왼쪽 「수레 부르기」로 언제든 불러요.' }); }); } },
    target: S => S.q.needCart ? 'npc:cartMan' : !qd(S, 'rode') && GG.Cart && GG.Cart.rearPos && GG.Cart.rearPos() ? GG.Cart.rearPos() /* v18.41 next: climb on the wagon — the arrow shows where it stands */ : S.q.cartTut && qd(S, 'tStop') && !qd(S, 'tPax') ? 'npc:kaiClerk' : !qd(S, 'metC') ? 'npc:overseerC' : !qd(S, 'metW') ? (S.q.sampleAsk === 1 && GG.Game.inv('qSample') < 1 && GG.Cart && GG.Cart.rearPos && GG.Cart.rearPos() ? GG.Cart.rearPos() : 'npc:overseerW') : !qd(S, 'metS') ? 'npc:overseerS' : null, check: S => qd(S, 'rode') && qd(S, 'metC') && qd(S, 'metW') && qd(S, 'metS'),
    talk: { cartMan(S, G) { if (!S.q.needCart) return false; say([N('cartMan', '총리님! 바로께서 내리신 버금 수레입니다. 애굽에서 바로의 수레 다음으로 높은 수레지요.', '창세기 41:43'), N('cartMan', '말은 제가 길들여 놓았습니다. 곡식 표본 자루도 짐칸에 실어 두었으니 서쪽 촌장에게 전해 주십시오.'), { n: '', t: '수레 모는 법을 배울까요?', choices: [
        { t: '"네, 가르쳐 주세요."', then: () => { S.q.cartTut = 1; setTimeout(() => say([N('cartMan', '천천히 몰면 온종일도 가지만, 줄곧 달리면 금세 지칩니다.'), N('cartMan', '서기 카이가 성읍 감독관에게 갈 일이 있습니다. 옆자리에 태워 주십시오.'), T('수레 뒤에서 A로 올라요. 왼쪽 스틱으로 방향을 잡고, 「전진」을 한 번 누르면 걷고 두 번이면 보통 걸음, 세 번부터는 달려요. 「정지」로 세우고, 사람 곁에서 「태우기」를 누르면 옆자리에 태워요.')]), 30); } },
        { t: '"배우지 않아도 돼요. 알아서 갈게요."', then: () => { S.q.cartTut = 0; setTimeout(() => say([N('cartMan', '그러시지요. 말이 길을 압니다. 고삐만 잡고 계셔도 곳간까지 갑니다.'), T('수레에 오른 뒤 미니맵 아래 「자동 이동」을 누르면 말이 길을 따라 목적지까지 가요. 빠르기는 「전진」과 「정지」로 맞춰요.')]), 30); } }] }], () => { S.q.needCart = 0; S.cartStore = S.cartStore || {}; S.cartStore.qSample = 1; /* v18.40 a quest item: 곡식 표본 자루 rides in the cargo box */ G.UI.quest(); }); },
      overseerC(S, G) { if (S.q.metC) return false; say([N('overseerC', '총리님! 바로께서 명하신 대로 성읍 동쪽에 곳간 터를 닦아 두었습니다.'), J('수고했어요. 풍년 일곱 해 동안 거둔 곡식을 각 성에 쌓을 거예요. 이 성읍 곳간이 그 첫 곳간이 될 거예요.'), N('overseerC', '볕에 말린 벽돌은 우니의 마당에 있습니다.')].concat(qd(S, 'tPax') ? [N('kaiClerk', '감독관님, 곳간에 들어오는 곡식은 제가 날마다 장부에 적겠습니다.'), N('overseerC', '서기 카이까지 오셨군요! 장부가 있으면 한 톨도 새지 않겠습니다.', '', 'happy'), N('kaiClerk', '총리님, 여기까지 태워 주셔서 감사합니다. 걸어왔으면 해가 졌을 겁니다. 장부는 이제 제게 맡겨 주십시오.', '', 'happy'), J('잘 부탁해요, 카이. 한 톨도 헛되이 하지 맙시다.')] : []), () => { const pax = qd(S, 'tPax'); tick(S, 'metC'); if (pax && GG.Cart && GG.Cart.kaiOff) GG.Cart.kaiOff(); }); }, /* v18.58 he thanks Joseph, steps down and stays to keep the ledger (he no longer just vanishes) */ /* v18.42 Kai rode along: the overseer greets him */
      overseerW(S, G) { if (S.q.metW) return false;
        /* v18.40 the sample is in the cart's cargo box: the overseer asks for it, Joseph fetches it (짐칸 → 가방) and hands it over himself */
        const inBag = G.inv('qSample') > 0, inCart = !!(S.cartStore && S.cartStore.qSample);
        const inBox = !inBag && !inCart && Object.keys(S).some(k => (k === 'store' || /^horseBox_/.test(k)) && S[k] && S[k].qSample > 0); /* v18.42 left in a chest or a horse's box: Joseph must bring it */
        if (inBox) { say([N('overseerW', '총리님, 바로께서 곡식 표본을 보내신다 들었습니다. 우리 마을 곡식과 견주어 보고 싶습니다.'), J('아, 표본 자루를 다른 곳에 맡겨 두었어요. 가져와서 다시 올게요.')], () => { S.q.sampleAsk = 2; G.UI.quest(); }); return; }
        if (!inBag && inCart) { say([N('overseerW', '총리님, 바로께서 곡식 표본을 보내신다 들었습니다. 우리 마을 곡식과 견주어 보고 싶습니다.'), J('아, 수레 짐칸에 실어 두었어요. 곧 꺼내 올게요.')], () => { S.q.sampleAsk = 1; G.UI.quest(); setTimeout(() => { if (GG.UI.help) GG.UI.help('cartBox', '짐칸에서 꺼내기', '수레 뒤에 서면 뜨는 「짐칸」 단추를 누르거나, 수레 위에서 「짐칸」 단추를 눌러요 · 곡식 표본 자루를 눌러 가방에 넣고 촌장에게 다시 말을 걸어요'); }, 300); }); return; }
        say([N('overseerW', '오분의 일이라니요, 총리님! 풍년에 곡식을 왜 쌓아 둡니까? 지금 팔면 다 금이 될 텐데!', '', 'angry'),
        { n: '', t: '촌장을 어떻게 설득할까요?', choices: [{ t: '"일곱 해 뒤 흉년이 오면 금은 먹을 수 없어요. 지금 쌓은 곡식이 당신의 아이들을 살릴 거예요."', ok: true },
          { t: '"바로의 명령이에요! 따르지 않으면 벌을 받을 거예요."', ok: false, fb: '두려움으로 움직인 마음은 오래가지 않아요. 요셉은 다시 차분히 설명했습니다.' }] },
        N('overseerW', '…아이들을. 제 손녀가 이제 막 걸음마를 뗐습니다. 알겠습니다, 총리님. 서쪽 마을은 오분의 일을 바치겠습니다.', '', 'tender'), T('요셉은 가방에서 곡식 표본 자루를 꺼내 촌장에게 건넸습니다.')], () => { if (G.inv('qSample') > 0) G.take('qSample', 1); else if (S.cartStore && S.cartStore.qSample) delete S.cartStore.qSample; else if (S.cartStore && S.cartStore.grain) { S.cartStore.grain--; if (!S.cartStore.grain) delete S.cartStore.grain; } S.q.sampleAsk = 0; GG.UI.pop && GG.UI.pop('곡식 표본을 전했어요', '퀘스트 물건', 'sack'); tick(S, 'metW'); }); },
      overseerS(S, G) { if (S.q.metS) return false; say([N('overseerS', '총리님! 저희 마을은 기꺼이 따르겠습니다. 다만 곡식 창고가 늘 강물에 잠겨서…', '', 'happy'), N('overseerS', '나일 강이 넘치는 철이면 마을 창고까지 물이 들어와 곡식이 썩곤 합니다.'),
        { n: '', t: '남쪽 마을 곳간은 어디에 지을까요?', choices: [{ t: '물이 닿지 않는 마을 서쪽 언덕 위 단단한 땅', ok: true }, { t: '물을 길어 오기 쉬운 강가 낮은 땅', ok: false, fb: '강가 낮은 땅은 범람하면 잠겨요. 곳간은 높고 마른 곳이어야 해요.' }, { t: '사람이 많은 마을 한가운데 장터', ok: false, fb: '장터 땅은 낮고 좁아요. 일곱 해 동안 쌓을 곡식에는 넓고 높은 땅이 필요해요.' }] },
        N('overseerS', '언덕 위라! 그곳이라면 물이 닿지 않겠군요. 바로께서 「하나님의 신이 감동한 사람」이라 하시더니, 과연 그렇습니다!', '', 'happy')], () => tick(S, 'metS')); } },
    done(S, G, next) { narr([{ kick: '창세기 41:47–48', title: '풍년 첫해', t: '일곱 해 풍년에 토지 소출이 심히 많았습니다. 요셉은 각 성 주위의 밭의 곡물을 그 성 중에 쌓아 두기로 했습니다. 먼저 곳간 셋을 지어야 해요.', ref: '창세기 41:47–48' }], next); }, next: 'c5_year1' },
  c5_year1: { ch: 6, obj: '풍년 1년 · 곳간 짓기', list: S => [{ t: '벽돌공 우니에게 벽돌 받기', ok: qd(S, 'bricks') }, { t: '성읍 곳간 짓기', ok: !!S.built.granA }, { t: '서쪽 마을 곳간 짓기', ok: !!S.built.granB }, { t: '남쪽 마을 곳간 짓기', ok: !!S.built.granC }],
    target: S => !qd(S, 'bricks') ? 'npc:brick' : !S.built.granA ? 'site:granA' : !S.built.granB ? 'site:granB' : !S.built.granC ? 'site:granC' : null, check: S => S.built.granA && S.built.granB && S.built.granC,
    talk: { brick(S, G) { if (S.q.bricks) return false; say([N('brick', '총리님! 마당마다 흙벽돌이 가득합니다. 진흙에 짚을 섞어 볕에 말린 튼튼한 벽돌이지요.'), N('brick', '곳간 셋에 쓸 만큼 수레에 실어 두었습니다. 터에 가서 「짓기」만 하시면 일꾼들이 쌓을 겁니다.')], () => { G.give('brick', 72); G.give('wood', 24); tick(S, 'bricks'); }); } },
    done(S, G, next) { narr([{ kick: '풍년 1년', title: '곳간 셋', t: '성읍과 서쪽 마을과 남쪽 마을에 곳간이 섰습니다. 그해 거둘 때에, 수레마다 곡식이 넘치도록 실려 들어왔습니다.', ref: '창세기 41:48' }], next); }, next: 'c5_manasseh' },
  c5_manasseh: { ch: 6, obj: '총리의 집으로 · 아스낫이 기다린다', target: 'npc:asenath', talk: { asenath(S, G) { birthScene(S, G, 'manasseh'); } } },
  c5_year2: { ch: 6, obj: '풍년 2년 · 왕실 밭과 곳간', list: S => [{ t: `왕실 밭의 밀 거두기 (${Math.min(12, S.q.wheat || 0)}/12)`, ok: (S.q.wheat || 0) >= 12 }, { t: '서기관에게 곳간 기록 듣기', ok: qd(S, 'record') }],
    enter(S, G, re) { if (!re) { if (!G.tool('sickle')) G.giveTool('sickle'); narr([{ kick: '풍년 2년', title: '왕실 밭', t: '바로의 궁 북쪽 왕실 밭에 밀이 누렇게 익었습니다. 총리가 몸소 낫을 들자 일꾼들이 놀라워했습니다.', ref: '' }]); } },
    target: S => (S.q.wheat || 0) < 12 ? 'field:royal' : 'npc:scribeR', check: S => (S.q.wheat || 0) >= 12 && qd(S, 'record'),
    talk: { scribeR(S, G) { if (S.q.record || (S.q.wheat || 0) < 12) return false; say([N('scribeR', '총리님, 곳간 기록을 아룁니다. 성읍 곳간 만 이천 섬, 서쪽 곳간 구천 섬, 남쪽 곳간 칠천 섬…'), N('scribeR', '이대로라면 곳간을 더 지어야 할 것 같습니다. 백성들이 오분의 일을 바치고도 곡식이 남아돈답니다.', '', 'happy'),
      { n: '', t: '요셉은 무엇이라 답했을까요? (어느 쪽도 정답은 아니에요. 요셉의 마음을 골라 보세요)', choices: [
        { t: '"남는 곡식은 한 톨도 헛되이 쓰지 말고, 앞날을 위해 곳간마다 가득 채우세요."', then: () => { GG.Deeds && GG.Deeds.char('prepare', 'harvest'); } },
        { t: '"곡식이 넘치는 해에도 가난한 이웃이 굶지 않는지 먼저 살피세요."', then: () => { GG.Deeds && GG.Deeds.char('share', 'harvest'); } }] }], () => tick(S, 'record')); } },
    done(S, G, next) { next(); }, next: 'c5_ephraim' },
  c5_ephraim: { ch: 6, obj: '총리의 집 · 둘째 아이', target: 'npc:asenath', talk: { asenath(S, G) { birthScene(S, G, 'ephraim'); } } },
  c5_years: { ch: 6, obj: '일곱 해 풍년', enter(S, G, re) { plentyMontage(S, G); } },
  // =============================================================== 6장 · 일곱 해 흉년
  c6_open: { ch: 7, obj: S => `곳간 문 열기 (${Object.keys(S.q.opened || {}).length}/3)`, list: S => [{ t: '성읍 곳간', ok: !!(S.q.opened || {}).A }, { t: '서쪽 마을 곳간', ok: !!(S.q.opened || {}).B }, { t: '남쪽 마을 곳간', ok: !!(S.q.opened || {}).C }],
    enter(S, G, re) { famineEnter(S, G, re); }, target: S => { const o = S.q.opened || {}; return !o.A ? 'spot:granaryA' : !o.B ? 'spot:granaryB' : !o.C ? 'spot:granaryC' : null; }, check: S => Object.keys(S.q.opened || {}).length >= 3,
    done(S, G, next) { narr([{ kick: '창세기 41:56', title: '곳간을 열다', t: '온 지면에 기근이 있으매, 요셉이 모든 창고를 열고 애굽 백성에게 팔새…', ref: '창세기 41:56' }], next); }, next: 'c6_sell' },
  c6_sell: { ch: 7, obj: S => `성읍 곳간 앞의 사람들에게 곡식 팔기 (${Object.keys(S.q.sold || {}).length}/6)`, target: S => { const v = BUYERS.find(b => !(S.q.sold || {})[b.id] && (!b.last || Object.keys(S.q.sold || {}).length >= 5)); return v ? 'npc:' + v.id : null; },
    check: S => Object.keys(S.q.sold || {}).length >= 6, done(S, G, next) { say([{ n: '', t: '곳간 앞 줄이 길어집니다. 성경은 「각국 백성도 양식을 사려고 애굽으로 들어와 요셉에게 이르렀으니」라고 전합니다(창 41:57). 찾아오는 사람들을 어떻게 맞을까요? 어느 쪽도 정답은 아니에요. 마음을 골라 보세요', choices: [
        { t: '"누가 오든 먼저 살펴 보자. 그 사람이 지금 어떤 사람인지 알고 나서 대하자."', then: () => { GG.Deeds && GG.Deeds.char('test', 'brothers'); } },
        { t: '"누가 오든 굶는 사람이면 먹이자. 나머지는 하나님께 맡기자."', then: () => { GG.Deeds && GG.Deeds.char('mercy', 'brothers'); } }] }], () => cinBrothers(S, G, next)); }, next: 'j_end' },
  j_end: { ch: 10, obj: S => { let t = '자유 여행 · 애굽과 고센 땅을 마음껏 다니기'; try { if (GG.Trail) { const m = GG.Trail.summary(); if (m.total) t += ` · 발자취 ${m.done}/${m.total}`; } } catch (e) { } return t; }, /* v18.48 something to aim at after the story */
    // v16.1: when the Bible story of this episode is done, the free journey begins — and it is said plainly that what follows is an
    // imagined 「IF」 story, not Scripture.
    enter(S, G, re) { for (const k of ['build', 'build2', 'herd2', 'ride', 'ride2', 'fish', 'hunt']) if (Gm().FEATS[k]) Gm().unlockFeat(k, true); S.flags.free = 1; S.q.born1 = S.q.born2 = 1;
      if (LAND !== 'normal') { LAND = 'normal'; G.W().recolor(color); }
      /* 에필로그 카드(js/chapters.js) → 고센의 아침과 맺음말(e_ch8.js epilogue8) → 자유 여행 안내. 중간에 껐다 켜도 이 장면부터 다시 이어져요 */
      if (!S.flags.freeIntro) epilogue8(S, G, () => { S.flags.freeIntro = 1; G.save && G.save(true); setTimeout(() => close9(S), 900); }); } },
};
ORDER = Object.keys(steps);

// ------------------------------------------------------------------ NPCs
const BRO = ['reuben', 'simeon', 'levi', 'judah', 'dan', 'naphtali', 'gad', 'asher', 'issachar', 'zebulun'];
const show = (a, b) => S => between(S, a, b);
const inEgyptHouse = S => between(S, 'c2_arrive', 'c2_flee');
const CELL = [[-41, -8], [-35.5, -8], [-30, -8.4], [-24.5, -8]];
LOOK.benjaminAdult = { own: true, /* v35 he was drawn balding by the crowd's random hair */ skin: 0xe2ab7c, top: 0xe0c8a0, trim: 0x3e8a66, sash: 0x3e8a66, hair: 0x2a1810, hairStyle: 'curly', beard: 'short', beardCol: 0x2a1810, belt: 0x6a4428, build: 0.9, eye: 0x5a3a20 };
LOOK.ameniOld = Object.assign({}, LOOK.ameni, { build: 0.4, bottom: 0x9a8a6a });
LOOK.josephFled = Object.assign({}, LOOK.josephSteward); /* 창 39:12 the same man in the same tunic: only the cloak is gone (e_garment.js) */
const npcs = [
  // ---- Hebron valley
  { id: 'jacob', name: '야곱', look: LOOK.jacob, x: 170.6, z: 150.8, face: 0.9, show: S => before(S, 'p_night') || S.q.heb, talkR: 3.2 },
  { id: 'benjamin', name: '베냐민', look: LOOK.benjamin, scale: 0.62, x: 173.4, z: 156.6, face: 2.2, show: S => before(S, 'p_night') || S.q.heb, chat: ['형, 별 이야기 해 줘!', '나도 크면 형처럼 채색옷 입을 거야!'] },
  { id: 'leah', name: '레아', look: LOOK.leah, x: 165.2, z: 158.2, face: 0.8, sit: true, show: S => before(S, 'p_night') || S.q.heb, chat: S => S.step === 'p_wake' ? ['일어났구나, 요셉아. 아버지가 아까부터 너를 찾으시더라.', '아침 이슬이 차다. 불 곁에서 손 좀 녹이렴.'] : ['요셉아, 형들을 만나거든 어서 돌아오라고 전하렴.', '네 아버지가 너를 얼마나 아끼시는지…'] } /* v18.56 not before Jacob sends him */,
  { id: 'dinah', name: '디나', look: LOOK.dinah, x: 161.8, z: 151.6, face: 0.6, act: 'gather', show: S => before(S, 'p_night') || S.q.heb, chat: ['요셉아, 그 옷 정말 곱다! 누나도 한 번만 입어 보자.', '아버지가 또 너만 찾으셔.'] /* v18.56 Dinah is Joseph's older sister (창 30:21–24) */ },
  { id: 'hServ', name: '야곱의 종', look: LOOK.servantH, x: 188, z: 168, prop: 'staff', wander: 3, show: S => before(S, 'p_night'), chat: ['형님들은 세겜 쪽으로 양을 몰고 가신 지 꽤 되었지요.', '도련님, 길에서 들짐승 조심하십시오.'] },
  { id: 'shepBoy', name: '길가의 목동', look: KID({ top: 0xc8b890, hairStyle: 'short' }), scale: 0.72, x: 186, z: 104, prop: 'staff', wander: 3, show: S => before(S, 'p_night'), chat: ['세겜? 저 북쪽으로 쭉 가면 돼, 형.', '형, 그 옷 진짜 예쁘다! 무지개 같아!'] /* v18.56 a village boy to an older boy: 반말 */ },
  // ---- Shechem: the man in the field (창 37:15)
  { id: 'man', name: '들의 사람', look: LOOK.man, x: SPOTS.manSpot[0], z: SPOTS.manSpot[1], face: -2.6, talkR: 3.4, show: S => S.step === 'p_man' },
  // ---- the ten brothers (Dothan; Hebron in the mourning scene; Egypt at the end)
  ...BRO.map((id, i) => { const a = i / BRO.length * Math.PI * 2; return { id, name: NM[id], look: LOOK[id], x: 158 + Math.cos(a) * 3.4, z: -150 + Math.sin(a) * 3.4, face: Math.atan2(-Math.cos(a), -Math.sin(a)), sit: i % 3 !== 0, noTalk: S => !(steps[S.step] && steps[S.step].talk && steps[S.step].talk[id]) && !(S.step === 'j_end' && S.q.goshen), /* v18.21 a brother can be spoken to when the story wants it (시므온 in the prison) · v18.81 and in Goshen after the story (their requests; js/quiet.js keeps the small talk off) */
    show: S => between(S, 'p_wake', 'c1_pit') || !!S.q.broShow }; }),
  // ---- the caravan (창 37:25, 28)
  { id: 'ishmael', name: '이스마엘 상인', look: LOOK.ishmael, x: 236, z: -158, face: -1.6, prop: 'staff', noTalk: true, show: S => !!S.q.caravanOn },
  { id: 'midian', name: '미디안 상인', look: LOOK.midian, x: 238, z: -160, face: -1.6, noTalk: true, show: S => !!S.q.caravanOn },
  { id: 'ishBoy', name: '대상의 아이', look: LOOK.ishBoy, scale: 0.72, x: 240, z: -156, face: -1.6, noTalk: true, show: S => !!S.q.caravanOn },
  ...[1, 2, 3].map(i => ({ id: 'camel' + i, name: '낙타', animal: 'camel', extra: { saddle: [0xb3472e, 0x2c5aa0, 0xd9a73a][i - 1] }, x: 240 + i * 3, z: -158, face: -1.6, noTalk: true, noTag: true, show: S => !!S.q.caravanOn })),
  // ---- Egypt · the slave market
  { id: 'auctioneer', name: NM.auctioneer, look: LOOK.auctioneer, x: -12, z: 112.4, face: 0.2, dy: 0.9, noTalk: true, show: S => S.step === 'c1_market' },
  { id: 'mk1', name: '애굽 상인', look: LOOK.official, x: -6, z: 118, face: 3.0, show: S => between(S, 'c1_market'), chat: ['향품이 들어왔어요! 길르앗의 유향이에요!', '은을 달아 드릴게요.'] },
  { id: 'mk2', name: '물 긷는 여인', look: LOOK.woman, x: -16, z: 120, face: 2.2, act: 'gather', show: S => between(S, 'c1_market'), chat: ['나일 물은 언제나 달아요.'] },
  { id: 'mk3', name: '구경꾼', look: LOOK.farmer, x: -2, z: 112, face: -2.4, show: S => S.step === 'c1_market', noTalk: true },
  // ---- Potiphar's household
  { id: 'potiphar', name: '보디발', look: LOOK.potiphar, x: -28, z: 39.4, face: 0, sit: true, talkR: 3.2, show: S => between(S, 'c1_market', 'c2_flee') && !S.q.empty, sched: S => S.step === 'c2_store' ? [[0, -12.6, 59.2, -1.6, 'wander:0.5']] : null },
  { id: 'wife', name: '보디발의 아내', look: LOOK.wife, x: -20.6, z: 61.6, face: Math.PI, talkR: 3, noTalk: S => S.step === 'c2_tempt3' || S.step === 'c2_flee', show: S => between(S, 'c2_arrive', 'c2_flee') && S.step !== 'c2_tempt2', sched: S => S.step === 'c2_tempt3' ? [[0, -25, 39.2, 0.6, 'wander:0.2']] : null },
  { id: 'ameni', name: NM.ameni, look: LOOK.ameni, x: -44, z: 55.4, face: 1.6, show: S => inEgyptHouse(S) && (!S.q.empty || !!RT.alarm), chat: S => before(S, 'c2_field') ? ['엠 헤테프, 요셉. 평안히. …따라 해 보거라.', '이 집에선 해 뜨기 전에 일어나야 한단다.'] : ['네 하나님 이야기를 또 들려다오.', '애굽 말이 많이 늘었구나.', '엠 헤테프, 요셉. 평안히.'] } /* v18.56 not 「많이 늘었구나」 on his first day */,
  { id: 'neb', name: NM.neb, look: LOOK.neb, x: -25.4, z: 66.6, face: Math.PI, show: S => inEgyptHouse(S) && !S.q.empty, chat: S => S.q.nebOk ? ['대문은 내가 지키겠네, 총무.', '손님이 오시면 바로 알리겠네.'] : ['…일이나 하라, 히브리 종.'] },
  { id: 'cook', name: NM.cook, look: LOOK.cook, x: -10.8, z: 43.8, face: Math.PI, act: 'gather', show: S => inEgyptHouse(S) && (!S.q.empty || !!RT.alarm), chat: ['타! 갓 구운 타가 최고지!', '오늘은 손님상에 낼 거위를 굽는다네.'] },
  { id: 'gardener', name: NM.gardener, look: LOOK.gardener, x: -18.4, z: 61.2, face: -1.6, act: 'water', show: S => inEgyptHouse(S) && (!S.q.empty || !!RT.alarm), chat: ['연꽃이 올해는 유난히 많이 피었어.', '종려나무는 발은 물에, 머리는 불에 두어야 열매를 맺지.'] },
  { id: 'cowboy', name: NM.boy, look: LOOK.cowboy, scale: 0.68, x: 8, z: 74, face: 0, wander: 3, show: S => inEgyptHouse(S) && !S.q.empty, chat: S => S.q.calf ? ['형! 송아지가 형만 졸졸 따라다녀요!', '카! 카! (소야! 소야!)'] : ['송아지 한 마리가 수로 진흙에 빠졌어요! 도와주세요!'] },
  { id: 'weaver', name: NM.weaver, look: LOOK.weaver, x: -44.2, z: 62.4, face: -1.6, act: 'gather', show: S => inEgyptHouse(S) && (!S.q.empty || !!RT.alarm), chat: ['아마 세 단이면 세마포 한 필이에요.', '마님은 세마포를 아주 곱게만 입으시죠.'] },
  { id: 'scribe', name: NM.scribe, look: LOOK.scribe, x: -22, z: 39, face: 0, sit: true, talkR: 3, show: S => inEgyptHouse(S) && !S.q.empty, sched: S => S.step === 'c2_store' ? [[0, -14, 63.2, -1.6, 'wander:0.4']] : null, chat: ['숫자는 거짓말을 하지 않지. 사람이 할 뿐.', '자네 덕분에 눈이 덜 아프구먼.'] },
  { id: 'maid', name: '여종', look: LOOK.maid, x: -30, z: 47, face: 0, show: S => between(S, 'c2_tempt2', 'c2_tempt3') && !S.q.empty, chat: ['마님 심기가 요즘 편치 않으세요.'] },
  { id: 'guest1', name: NM.guest1, look: LOOK.official, x: -31.94, z: 37.2, face: 0.736, sit: true, talkR: 2.4, show: S => S.step === 'c2_banquet' },
  { id: 'guest2', name: NM.guest2, look: LOOK.priest, x: -32.5, z: 39.85, face: 1.993, sit: true, talkR: 2.4, show: S => S.step === 'c2_banquet' },
  { id: 'guest3', name: NM.guest3, look: LOOK.soldierEg, x: -30.15, z: 41.2, face: 3.25, sit: true, talkR: 2.4, show: S => S.step === 'c2_banquet' },
  { id: 'calf', name: '진흙에 빠진 송아지', animal: 'cow', scale: 0.55, x: SPOTS.canal[0], z: SPOTS.canal[1] + 0.6, face: 0.3, noTalk: true, noTag: true, dy: -0.35, show: S => S.step === 'c2_field' && !S.q.calf },
  // ---- the king's prison
  { id: 'keeper', name: NM.keeper, look: LOOK.keeper, x: -24, z: 6.4, face: Math.PI, show: show('c3_cell', 'c4_shave'), chat: S => S.q.cupDone ? ['요셉, 너 없이는 이 옥이 돌아가지 않는다.', '바로의 관원장들이 다 네 말대로 되었다지…'] : ['일해라. 일하지 않으면 먹지도 못한다.'] },
  { id: 'prisA', name: NM.prisA, look: LOOK.prisoner, x: CELL[0][0], z: CELL[0][1], face: 0, talkR: 4.2, show: show('c3_cell', 'c4_shave'), chat: ['요셉, 오늘 떡은 좀 더 크더라.', '너는 왜 그렇게 평안해 보이지?'] },
  { id: 'prisB', name: NM.prisB, look: Object.assign({}, LOOK.prisoner, { skin: 0xa86a40, hairStyle: 'short', beard: 'long' }), x: CELL[1][0], z: CELL[1][1], face: 0, talkR: 4.2, show: show('c3_cell', 'c4_shave'), chat: ['밖은 지금 나일 강이 불어났겠지…', '네 하나님은 이 옥에도 계시냐?'] },
  { id: 'oldP', name: NM.oldP, look: LOOK.oldPrisoner, x: CELL[2][0], z: CELL[2][1], face: 0, talkR: 4.2, show: S => between(S, 'c3_cell', 'c4_shave') && !S.q.oldGone, chat: ['…고맙다, 히브리 청년.', '네 하나님 이야기를 해 다오.'] },
  { id: 'youngP', name: NM.youngP, look: LOOK.youngPrisoner, scale: 0.7, x: CELL[3][0], z: CELL[3][1], face: 0, talkR: 4.2, show: S => between(S, 'c3_wait', 'c4_shave') && !!S.q.youngIn, chat: ['형, 오늘도 기도해요?', '엄마 꿈을 꿨어요.'] },
  { id: 'cupbearer', name: NM.cupbearer, look: LOOK.cupbearer, x: CELL[3][0] - 1.1, z: CELL[3][1] - 0.2, face: 0, talkR: 4.2, show: show('c3_officers', 'c3_dreams') },
  { id: 'baker', name: NM.baker, look: LOOK.baker, x: CELL[3][0] + 1.1, z: CELL[3][1] - 0.4, face: 0, talkR: 4.2, show: show('c3_officers', 'c3_dreams') },
  { id: 'messenger', name: NM.messenger, look: LOOK.messenger, x: -29, z: 11, face: Math.PI, show: S => S.step === 'c4_shave' },
  { id: 'pg1', name: '옥 문지기', look: LOOK.soldierEg, x: -32.6, z: 16, face: 0, prop: 'spear', noTalk: true, show: show('c3_cell', 'c4_shave') }, { id: 'pg2', name: '옥 문지기', look: LOOK.soldierEg, x: -27.4, z: 16, face: 0, prop: 'spear', noTalk: true, show: show('c3_cell', 'c4_shave') },
  // ---- Pharaoh's court
  { id: 'pharaoh', name: '바로', look: LOOK.pharaoh, x: -30, z: -177.2, face: 0, dy: 1.1 + padH(-30, -176) - padH(-30, -177.2), sit: true, fixedFace: true, talkR: 7.5, show: S => between(S, 'c4_court') || !!S.q.pharShow },
  { id: 'magician', court: true, name: NM.magician, look: LOOK.magician, x: -36.5, z: -171, face: 0.7, show: S => between(S, 'c4_court', 'c4_answer') || !!S.q.pharShow, chat: ['…나일의 신께서도 침묵하시는데, 히브리 노예가 무엇을 안다고.'] },
  { id: 'sage', court: true, name: NM.sage, look: Object.assign({}, LOOK.magician, { skin: 0xa86a40, sash: GOLD }), x: -23.5, z: -171, face: -0.7, show: S => between(S, 'c4_court', 'c4_answer') || !!S.q.pharShow, chat: ['일곱이라… 하늘의 수로다.'] },
  { id: 'cupbearerC', court: true, faceId: 'cupbearer', name: NM.cupbearer, look: LOOK.cupbearer, x: -26, z: -169, face: -0.4, show: S => between(S, 'c4_court') || !!S.q.pharShow, chat: S => between(S, 'c5_patrol') ? ['요셉… 아니, 총리님. 이 년이나 잊고 있었던 저를 용서해 주십시오.', '바로의 잔을 들 때마다 그날 옥에서의 일을 생각합니다.'] : ['…자네가 그 히브리 청년이군. 이 년이나 잊고 있었네. 미안하네.', '바로 앞에서는 떨지 말게. 자네 하나님이 함께하실 걸세.'] }, /* v18.34 not 총리 before he is made one */
  ...[[-35, -139.6], [-25, -139.6], [-37.5, -160.6], [-22.5, -160.6]].map(([x, z], i) => ({ id: 'royalG' + i, name: '궁의 호위병', look: LOOK.soldierEg, x, z, face: i < 2 ? 0 : (i === 2 ? 1.57 : -1.57), prop: 'spear', noTalk: true, show: S => between(S, 'c4_court') || !!S.q.pharShow })),
  // ---- the vizier's household (ch5–6)
  { id: 'asenath', name: '아스낫', look: LOOK.asenath, x: 7.6, z: -137.4, face: 0.4, show: S => between(S, 'c5_patrol') && !S.q.finale, chat: S => [S.q.born2 ? '므낫세가 에브라임에게 걸음마를 가르쳐요. 둘 다 넘어지지만요, 후후.' : S.q.born1 ? '므낫세가 오늘 당신을 보고 웃었어요.' : '여보, 오늘도 먼 길 다녀오셨군요.', '아버지께서 온의 신전에서 당신의 지혜를 칭찬하셨어요.'] },
  { id: 'manasseh', name: '므낫세', look: LOOK.manasseh, scale: 0.5, x: 10, z: -136, face: 0, wander: 2, show: S => !!S.q.born1 && !S.q.finale, chat: ['아빠!', '아빠, 수레 태워 주세요!'] },
  { id: 'ephraim', name: '에브라임', look: LOOK.ephraim, scale: 0.42, x: 11.5, z: -136.6, face: 0, wander: 1.5, show: S => !!S.q.born2 && !S.q.finale, chat: ['(방긋 웃는다)', '아빠!'] },
  { id: 'steward2', name: NM.steward2, look: Object.assign({}, LOOK.neb, { collar: GOLD }), x: 15, z: -138.6, face: -0.6, show: S => between(S, 'c5_patrol'), chat: ['총리님, 집안일은 염려 마십시오.', '은잔은 늘 깨끗이 닦아 두었습니다.'] },
  { id: 'cartMan', name: '왕궁 수레지기 호리', look: LOOK.official, x: -23, z: -24.4, face: 1.8, talkR: 3, show: S => S.step === 'c5_patrol', chat: ['보통 걸음으로 몰면 말이 지치지 않습니다.', '말에게 곡식을 주시면 금세 기운을 차립니다.'] },
  { id: 'kaiClerk', name: '서기 카이', look: LOOK.scribe, x: -13, z: -33, face: -1.6, talkR: 2.6, show: S => S.step === 'c5_patrol' && (!S.q.metC || !!S.q.tPax), chat: S => S.q.metC ? ['총리님 덕분에 편히 왔습니다. 오늘 들어온 곡식부터 적고 있습니다.', '곳간에 들어오는 곡식은 한 톨도 빠짐없이 적겠습니다.'] : ['성읍 감독관께 장부를 전해야 합니다. 수레에 태워 주시면 좋겠습니다.'] },
  { id: 'overseerC', name: NM.overseerC, look: LOOK.official, x: 12, z: -70, face: 1.2, show: show('c5_patrol'), chat: ['곳간 기록은 서기관이 맡고 있습니다.'] },
  { id: 'overseerW', name: NM.overseerW, look: LOOK.elder, x: -136, z: -35, face: 2.8, show: show('c5_patrol'), chat: ['손녀가 총리님 이야기를 하면 눈이 반짝인답니다.'] },
  { id: 'overseerS', name: NM.overseerS, look: Object.assign({}, LOOK.farmer, { collar: TURQ, top: LINEN, bare: false, sleeveless: true }), x: -141, z: 123, face: 0.3, show: show('c5_patrol'), chat: ['언덕 위 곳간은 물 한 방울 들지 않습니다!'] },
  { id: 'brick', name: NM.brick, look: Object.assign({}, LOOK.farmer, { bottom: 0xb07848, skin: 0x9a6038 }), x: -44, z: -116, face: 0.8, act: 'gather', show: show('c5_patrol'), chat: ['진흙 둘에 짚 하나. 그게 좋은 벽돌의 비결이지요.'] },
  { id: 'hunterE', name: '왕의 사냥꾼 세넵', look: Object.assign({}, LOOK.farmer, { skin: 0x9a6038, bottom: 0xd8c8a0, collar: TURQ }), x: 30, z: -54, face: 2.2, prop: 'bow', wander: 2, show: show('c5_patrol'), chat: ['바람을 안고 다가가야 짐승이 눈치를 못 챕니다.', '물매는 손목이 아니라 허리로 돌리는 겁니다, 나으리.'] }, /* v18.13 gives the vizier his sling (e_hunt) */
  { id: 'patrolKeeper', name: '순찰 기록관 메네스', look: LOOK.scribe, x: 45.8, z: -6.8, face: 2.4, show: show('c5_patrol'), chat: ['총리님, 수레 순찰을 다녀오시면 걸린 시간을 이 판에 적어 드립니다.', '서쪽 곳간, 남쪽 곳간, 성읍 곳간을 돌아 이 길가로 오시면 됩니다.', '지난번 기록보다 빠르시면 금빛 표를 달아 드리지요.'] }, /* v18.14 the patrol challenge has a keeper (and a signpost) */
  { id: 'painter', name: '그림 그리는 아이 티티', look: KID({ skin: 0xa8683a, top: LINEN, long: true, fem: true, hairStyle: 'long' }), scale: 0.62, x: -35, z: -65.5, face: 2.6, wander: 1.5, show: show('c5_patrol'), chat: ['총리님, 오늘은 무엇을 보셨어요?', '나일 강은 정말 끝이 없어요?'] }, /* v18.13e photo requests (js/extras.js) */
  { id: 'scribeR', name: '왕궁 서기관', look: LOOK.scribe, x: 12, z: -58.6, face: .32, sit: true, fixedFace: true, grainClerk: true, show: show('c5_year1'), chat: ['곳간 기록은 오늘도 늘었습니다.'] },
  // ---- the famine: buyers at the city granary (창 41:56–57)
  { id: 'byFarmer', name: NM.farmer, look: LOOK.farmerThin, x: 10.5, z: -56, face: 2.4, show: show('c6_sell') },
  { id: 'byWoman', name: NM.woman, look: LOOK.woman, x: 13.2, z: -55, face: 2.9, show: show('c6_sell') },
  { id: 'buyElder', name: NM.elder, look: LOOK.elder, x: 16.4, z: -55.2, face: -2.9, show: show('c6_sell') },
  { id: 'bySidon', name: NM.sidon, look: LOOK.sidon, x: 19.2, z: -56.2, face: -2.5, show: show('c6_sell') },
  { id: 'byEdom', name: NM.edom, look: LOOK.edom, x: 8.4, z: -54.2, face: 2.2, show: show('c6_sell') },
  { id: 'byAmeni', faceId: 'ameni', name: NM.ameni, look: LOOK.ameniOld, x: 19.4, z: -53.6, /* v18.34 not inside the clerk Ipi */ face: -2.2, show: show('c6_sell') },
  { id: 'benjamin2', faceId: 'benjamin', name: '베냐민', look: LOOK.benjaminAdult, x: 172, z: 150, face: 0, noTalk: S => !(S.step === 'j_end' && S.q.goshen), show: S => !!S.q.heb2 }, /* v18.81 in Goshen after the story he can be spoken to (his request) */
];
for (const n of npcs) if (n.id === 'jacob') n.show = S => before(S, 'p_night') || !!S.q.heb || !!S.q.heb2; /* v18.56 the family stays at home while Joseph sets out (they no longer vanish the moment he is ready) */
const BUYERS = [{ id: 'byFarmer' }, { id: 'byWoman' }, { id: 'buyElder' }, { id: 'bySidon' }, { id: 'byEdom' }, { id: 'byAmeni', last: true }];

// ------------------------------------------------------------------ villages (people going about their days)
const EGV = { farmerA: EGM({ hairStyle: 'short', bottom: 0xd8c8a0, skin: 0x9a6038 }), farmerB: EGM({ hairStyle: 'short', skin: 0xa86a40, bottom: 0xe0d4b8, beard: 'short' }), waterA: LOOK.woman, waterB: EGF({ skin: 0xc89060, top: 0xe8dcc0, collar: 0xb3472e, collar2: 0, hairStyle: 'long' }),
  potter: EGM({ hairStyle: 'bald', skin: 0x9a6038, bottom: 0xb89a78, build: 1.1 }), weaver: LOOK.weaver, merchant: LOOK.official, elder: LOOK.elder, kidA: KID({ skin: 0xb07448, bare: true, kilt: true, bottom: LINEN, top: LINEN, hairStyle: 'short' }),
  kidB: KID({ skin: 0xc08458, top: LINEN, long: true, fem: true, hairStyle: 'long' }), shep: EGM({ hairStyle: 'short', bottom: 0xd8c8a0, skin: 0x9a6038, prop: 'staff' }), oldW: EGF({ skin: 0xb88050, top: 0xd8ccb0, age: 'old', hair: 0xc8c0b8, hairStyle: 'bun', collar: 0x8a6a48, collar2: 0 }) };
const FK = (id, name, role, look, home, o) => Object.assign({ id, name, role, look: EGV[look] || look, home }, o || {});
const egy = S => between(S, 'c1_market');
const villages = [
  { id: 'city', n: '왕의 도성', x: -22, z: -74, r: 26, when: egy,
    spots: { hub: [-22, -74, 3], well: [-21, -87.6, 2], market: [-22, -71, 3], fire: [-30, -80, 2], play: [-14, -80, 3.5], gate: [-24, -50, 2], work: [-40, -66, 3], shade: [-48, -110, 3] },
    homes: [[-40, -60, 0], [-12, -58, 0], [-42, -72, 0], [-6, -74, 0], [-30, -88, 0], [-12, -88, 0]], about: ['바로의 도성은 나일 강 동쪽에 있답니다.', '궁 앞 오벨리스크는 해가 뜨면 금빛으로 빛나지요.'],
    folk: [FK('ct_mer', '도성 상인 세네브', 'merchant', 'merchant', 2, { work: [-27.4, -76, Math.PI / 2, 0.2], persona: '도성 장터의 상인. 흥정을 좋아하고 소식에 밝다.' }), FK('ct_wat', '물 긷는 여인 네페르', 'water', 'waterA', 1, { persona: '나일 강에서 물을 긷는 상냥한 여인.' }),
      FK('ct_pot', '토기장이 아문', 'potter', 'potter', 3, { work: [-40, -66, 0, 1], persona: '물동이와 곡식 항아리를 빚는 토기장이.' }), FK('ct_kid', '아이 케티', 'child', 'kidA', 1, { age: 'kid', persona: '네페르의 아들. 수레 구경을 좋아한다.' }),
      FK('ct_eld', '노인 이푸', 'elder', 'elder', 4, { age: 'old', persona: '도성 성문에 앉아 옛이야기를 하는 노인.' }), FK('ct_wea', '베 짜는 여인 메리트', 'weaver', 'waterB', 5, { work: [-10, -86, 0, 0.6], persona: '세마포를 짜는 솜씨 좋은 여인.' })] },
  { id: 'west', n: '서쪽 마을', x: -140, z: -40, r: 22, when: S => between(S, 'c2_arrive'),
    spots: { hub: [-140, -40, 2.5], well: [-140, -40, 3.2], market: [-136, -46, 2], fire: [-146, -44, 2], play: [-134, -36, 3], fold: [-122, -36, 2], pasture: [-118, -30, 8], field: [-118, -50, 4], work: [-118, -50, 3] },
    homes: [[-129, -36, 0], [-131, -52, 0], [-144, -55, 0], [-154, -42, 0], [-148, -27, 0], [-136, -24, 0]], about: ['서쪽 마을 사람들은 대대로 나일 강가 밭을 일구었답니다.', '강을 건너려면 북쪽 나루로 가세요.'],
    folk: [FK('w_far', '농부 네헤시', 'farmer', 'farmerA', 0, { work: [-118, -50, 0, 4], persona: '서쪽 마을 농부. 말수가 적고 성실하다.' }), FK('w_wat', '여인 타-네트', 'water', 'waterB', 1, { persona: '서쪽 마을 여인. 웃음이 많다.' }), FK('w_kid', '아이 이피', 'child', 'kidB', 1, { age: 'kid', persona: '타-네트의 딸.' }), FK('w_shep', '목자 바크', 'shepherd', 'shep', 2, { persona: '마을 양을 치는 젊은이.' })] },
  { id: 'south', n: '남쪽 마을', x: -145, z: 128, r: 22, when: S => between(S, 'c2_arrive'),
    spots: { hub: [-145, 128, 2.5], well: [-145, 128, 3.2], market: [-140, 122, 2], fire: [-150, 124, 2], play: [-139, 133, 3], field: [-123, 118, 4], work: [-123, 118, 3] },
    homes: [[-134, 132, 0], [-136, 116, 0], [-149, 113, 0], [-159, 126, 0], [-153, 141, 0], [-141, 144, 0]], about: ['남쪽 마을은 강물이 넘치는 철이면 섬처럼 된답니다.', '마을 서쪽 언덕은 물이 닿지 않는 높은 땅이에요.'],
    folk: [FK('s_far', '농부 앙쿠', 'farmer', 'farmerB', 0, { work: [-123, 118, 0, 4], persona: '남쪽 마을 농부. 쾌활하다.' }), FK('s_old', '할머니 우세트', 'oldwoman', 'oldW', 2, { age: 'old', persona: '옛이야기를 잘하는 할머니.' }), FK('s_kid', '아이 케케', 'child', 'kidA', 3, { age: 'kid', persona: '앙쿠의 아들.' }), FK('s_pot', '토기장이 데두', 'potter', 'potter', 4, { work: [-150, 120, 0, 1], persona: '항아리를 빚는 토기장이.' })] },
];
const strangers = { max: 0, when: () => false, looks: { default: LOOK.farmer } };

// ------------------------------------------------------------------ SITES (granaries, ch5)
const GRAN = (g, M, r) => G.env.granary(g, M, r, true), GRANO = (g, M, r, opt, p) => G.env.granary(g, M, r, true, p, opt); /* v50 it rises stage by stage */
/* the finished granary's stairs are real (js/world.js addStair; metres of the model, heights above its base): the side flight from the ground to the walk
   behind the domes, the walk itself between its hand rail and the domes, and the three steps before the platform */
const GRAN_PARTS = [{ stair: 1, u0: -5.75, u1: -4.95, va: -2.8, vb: 3.34, v0: 3.1, y0: 0, v1: -2.0, y1: 4.58, n: 15 },
  { stair: 1, npc: true, u0: -4.95, u1: 4.75, va: -2.5, vb: -1.55, v0: 0, v1: 0, y0: 4.58, y1: 4.58 },
  { u: 0, v: -1.5, w: 9.6, d: 0.2, y0: 4.3, y1: 5.8, cam: false, noTop: true, noClimb: true }, { u: -0.1, v: -2.55, w: 9.7, d: 0.2, y0: 4.3, y1: 5.8, cam: false, noTop: true, noClimb: true },
  { stair: 1, npc: true, u0: -0.95, u1: 0.95, va: 3.0, vb: 4.43, v0: 4.17, y0: 0, v1: 3.03, y1: 0.8, n: 3 }];
const sites = [
  { id: 'granA', n: '성읍 곳간', x: 16, z: -64, cost: { brick: 20, wood: 6 }, model: GRAN, modelOpt: GRANO, work: 9, puzzle: true, d: '각 성 주위 밭의 곡물을 그 성 중에 쌓아 두었더라 (창 41:48)', w: 10, d2: 6, avail: show('c5_year1'), col: { w: 10, d: 6.4, h: 4.5, cam: true, noTop: true }, parts: GRAN_PARTS },
  { id: 'granB', n: '서쪽 마을 곳간', x: -152, z: -20, cost: { brick: 20, wood: 6 }, model: GRAN, modelOpt: GRANO, work: 9, puzzle: true, d: '서쪽 마을의 오분의 일을 쌓을 곳간', w: 10, d2: 6, avail: show('c5_year1'), col: { w: 10, d: 6.4, h: 4.5, cam: true, noTop: true }, parts: GRAN_PARTS },
  { id: 'granC', n: '남쪽 마을 곳간', x: -160, z: 150, cost: { brick: 20, wood: 6 }, model: GRAN, modelOpt: GRANO, work: 9, puzzle: true, d: '물이 닿지 않는 언덕 위 곳간', w: 10, d2: 6, avail: show('c5_year1'), col: { w: 10, d: 6.4, h: 4.5, cam: true, noTop: true }, parts: GRAN_PARTS },
];

// ------------------------------------------------------------------ SPECIALS (things to use)
const SP = (id, x, z, label, on, use, o) => Object.assign({ id, x, z, r: 2.3, label, on, use }, o || {});
const cellIds = ['prisA', 'prisB', 'oldP', 'cell4'];
const specials = [
  SP('bread', 178.9, 152.2, '양식과 물, 지팡이 챙기기', S => S.step === 'p_provision' && !PR(S).packed, (S, G) => {
    const q = PR(S);
    if (!S.q.bread) { G.give('bread', 2); G.give('fig', 2); G.give('barley', 2); G.give('lentil', 3); }
    if (!S.q.skin) G.give('skin', 1);
    if (!G.tool('staff')) G.giveTool('staff');
    S.q.bread = S.q.skin = q.skinGot = q.skinFull = q.staff = q.packed = 1;
    S.water = S.jarMax || 12;
    G.hold('staff'); G.UI.hud(); G.UI.hint(null); G.checkStep();
  }),
  SP('restBed', SPOTS.restBed[0], SPOTS.restBed[1], '누워서 별 보기', S => S.step === 'p_night', (S, G) => cinNight(S, G), { r: 2.8 }),
  ...['clue1', 'clue2', 'clue3'].map((k, i) => SP(k, SPOTS[k][0], SPOTS[k][1], ['식은 모닥불 자리 살피기', '양 떼 발자국 살피기', '돌무더기 표시 살피기'][i], S => S.step === 'p_shechem' && !(S.q.cl || {})[k], (S, G) => clue(S, G, k, i), { r: 2.6 })),
  SP('kJars', -8.6, 47.4, S => S.water >= 4 ? '부엌 항아리에 물 붓기' : '물이 부족해요 (우물에서 길어 와요)', S => S.step === 'c2_work' && !S.q.w1, (S, G) => { if (S.water < 4) { G.UI.toast('우물에서 물을 길어 오세요'); return; } S.water -= 4; act('water', 0.8, 'jar'); G.sfx('pour'); G.UI.hud();
    say([EG('cook', '무! 무 네페르!', '물! 좋은 물이다!', 'happy'), T('「무」는 물이라는 뜻이에요. 애굽 말 하나를 배웠어요.') /* v18.73 (was Joseph's inner words) */], () => { learn('mu'); tick(S, 'w1'); }); }),
  SP('quern', SPOTS.quern[0], SPOTS.quern[1], '맷돌로 보리 갈기', S => S.step === 'c2_work' && !S.q.w2, (S, G) => { G.P.face = 0.3;
    G.UI.minigame('wrestle', { title: '맷돌 돌리기', need: 6, dur: 30, btn: '갈기', unit: '갈기', act: 'gather', /* v18.42 not 「붙잡음」, not a wrestling pose */ hint: '하얀 표시가 초록 구간에 들어올 때 「갈기」를 눌러요. 6번 맞추면 보리가 고운 가루가 돼요. 구간 한가운데에 딱 맞추면 두 번 몫이에요.' }, () => { G.sfx('grind'); { const r = GG.UI.mgLast; if (r && r.miss === 0 && GG.UI.pop) GG.UI.pop('한 번도 놓치지 않았어요', '요리사 헤누가 고개를 끄덕였어요', 'star'); } /* v18.48 */ say([EG('cook', '타! 타 네페르!', '빵! 좋은 빵이 되겠군!', 'happy'), T('「타」는 빵이라는 뜻이에요. 이 고운 가루로 내일 아침 빵을 구워요.')], () => { learn('ta'); tick(S, 'w2'); }); }); }, { r: 2.2 }),
  SP('feedOx', 9, 70, '외양간 소들에게 꼴 주기', S => S.step === 'c2_work' && !S.q.w3, (S, G) => { act('gather', 0.9); G.sfx('moo'); say([N('boy', '카! 카! 형, 「카」는 황소예요. 우리 소들은 꼴을 주면 이렇게 고개를 끄덕여요!', '', 'happy')], () => { learn('ka'); tick(S, 'w3'); }); }, { r: 3 }),
  SP('calf', SPOTS.canal[0], SPOTS.canal[1] - 0.6, '진흙에서 송아지 끌어내기', S => S.step === 'c2_field' && !S.q.calf, (S, G) => { G.P.face = 0;
    G.UI.minigame('push', { title: '진흙에 빠진 송아지', hint: 'A를 누르고 있으면 끌어당겨요. 기운이 빠지면 잠깐 놓았다가 다시!', rate: 18, btn: '꾹 눌러 당기기' }, () => { G.sfx('moo', { pitch: 1.4 }); G.FX.burst(SPOTS.canal[0], G.W().heightAt(SPOTS.canal[0], SPOTS.canal[1]) + 0.4, SPOTS.canal[1], 22, { c: [0.35, 0.28, 0.2], sp: 2, up: 2 });
      say([N('boy', '살았다! 고마워요, 히브리 형! 이 송아지는 제가 제일 아끼는 애예요!', '', 'happy')], () => tick(S, 'calf')); }); }, { r: 2.6 }),
  ...[['wine', '포도주 항아리', 14, 3.4 - 0.6, -2.6], ['oil', '기름병', 9, 3.4 - 0.6, 2.6], ['grain', '곡식 자루', 22, 0.6, -3.3 + 0.6], ['figs', '무화과 바구니', 6, 0.6, 3.3 - 0.6]].map(([k, n, c, dx, dz]) =>
    SP('sh_' + k, SPOTS.store[0] - 0.5 + dx, SPOTS.store[1] + 0.5 + dz, n + ' 세기', S => S.step === 'c2_store' && !(S.q.shelf || {})[k], (S, G) => { act('countOff', 1.5); (S.q.shelf = S.q.shelf || {})[k] = c; G.UI.quest();
      say([J(`${n}… 하나, 둘, 셋… 모두 ${KNUM[c]}.`, '', 'calm')]); }, { r: 1.7, y: 1.2 })),
  SP('assign', -30, 44.9, '일꾼 명부에 일 적기', S => S.step === 'c2_manage' && !S.q.assign, (S, G) => { G.P.face = Math.PI; act('tally', 0.9); assignPuzzle(S, G); }, { r: 2.2, y: 1.4 }),
  SP('serveT', -40.1, 43.1, S => S.q.carry ? `들고 있는 것 · ${S.q.carry}` : '시중 상에서 음식 들기', S => S.step === 'c2_banquet', (S, G) => serveTable(S, G), { r: 1.9, reach: 1.2 }),
  SP('ledgerT', -22.5, 41.6, '장부 정리하기', S => S.step === 'c2_tempt3' && S.q.empty && !S.q.called, (S, G) => { S.q.called = 1; S.q.grab = 1; GG.UI.quest(); cinGrab(S, G); /* (its first picture says it: the line is not read twice) */ }, { r: 2.2 }), /* v18.72 (the note and the chest in the inner room were not in Scripture: 39:11–12) */
  SP('potDoor', -30.5, 33.6, '안방 문', S => between(S, 'c2_arrive', 'c2_tempt3') && !(S.step === 'c2_tempt3' && S.q.called), (S, G) => { G.sfx('thud', { vol: 0.4, pitch: 1.4 }); GG.UI.toast('주인 내외의 안방이에요 · 부르시기 전엔 들어갈 수 없어요'); }, { r: 1.5, y: 1.3 }),
  SP('prayWin', -18.4, -8.2, '달빛 아래 무릎 꿇고 기도하기', S => S.step === 'c3_cell' || (S.step === 'c3_wait' && S.q.wReady), (S, G) => windowPray(S, G), { r: 1.8, y: 1.0 }),
  ...CELL.map(([x, z], i) => SP('cw' + i, x, -4.9, S => S.step === 'c3_keeper' ? (S.water > 0 ? '창살 너머로 물 건네기' : '물이 없어요 (대야에서 길어 와요)') : '창살 너머로 떡 건네기',
    S => (S.step === 'c3_keeper' && i !== 2 && !(S.q.gave || {})[i] && gave3(S) < 3) || (S.step === 'c3_charge' && Gm().P.carry === 'basket' && !(S.q.fed || {})[i]), (S, G) => cellGive(S, G, i), { r: 1.9, y: 1.2 })),
  SP('breadT', -33.7, 7, '탁자의 떡 바구니 들기', S => S.step === 'c3_charge' && Gm().P.carry !== 'basket' && Object.keys(S.q.fed || {}).length < 4, (S, G) => { act('pick', 0.7); setTimeout(() => { G.P.carry = 'basket'; G.P.carryArms = false; G.sfx('gather'); G.UI.toast('떡 바구니를 머리에 이었다 · 감방마다 나눠 주세요'); G.UI.quest(); }, 450); }, { r: 2, y: 1.2 }),
  SP('shave', SPOTS.basin[0], SPOTS.basin[1], '물로 씻고 수염 깎기', S => S.step === 'c4_shave', (S, G) => shaveScene(S, G), { r: 2.4 }),
  SP('rodeChk', 0, 0, '', S => false, () => { }),
  ...['A', 'B', 'C'].map(k => { const g = sites.find(s => s.id === 'gran' + k); return SP('open' + k, g.x, g.z + 4, '곳간 문 열기', S => S.step === 'c6_open' && !(S.q.opened || {})[k], (S, G) => openGranary(S, G, k), { r: 3.2, post: { x: g.x, z: g.z + 3.72, face: Math.PI }, far: '곳간 문 앞으로 조금 더 다가가요' }); }), /* v58u 문 앞까지 걸어가 두 손으로 밀어요 (문은 g.z+3.2) */
];
// v15 살펴보기: little things worth a closer look. Each one tells a true story of the place (often a verse), fills the eye (정신력)
// a little, and counts toward 「알아낸 것」.
const LORE = [
  ['senet', -19.2, 41.6, '세넷 놀이판', '서른 칸짜리 판 위에서 말을 움직이는 애굽의 놀이 「세넷」이에요. 납작한 막대 네 개를 던져 나온 수만큼 나아가요. 귀족도 종들도 모두 즐겼대요.', ''],
  ['scribe', -17.8, 43.4, '서기관의 책상', '갈대 펜, 검은 잉크와 붉은 잉크, 파피루스 두루마리. 이 집의 곡식과 가축이 여기 하나하나 적혔어요. 훗날 이 모든 것을 요셉이 맡게 되지요.', '창세기 39:4'],
  ['linen', -30.8, 38.6, '고운 세마포', '애굽은 아마로 짠 고운 세마포로 이름난 땅이었어요. 훗날 바로는 요셉에게 세마포 옷을 입히고 금 사슬을 목에 걸어 주었어요.', '창세기 41:42'],
  ['rack', -8.9, 44.4, '말린 생선과 양파', '나일 강의 생선, 양파와 마늘… 훗날 광야의 이스라엘 백성은 애굽에서 먹던 이 맛을 그리워했어요.', '민수기 11:5'],
  ['bread', -11.5, 43.4, '화덕 빵', '애굽 사람들은 보리와 밀로 날마다 빵을 구웠어요. 둥근 빵, 길쭉한 빵, 대추야자를 넣은 달콤한 빵까지 있었대요.', ''],
  ['amph', -12.5, 65.4, '포도주와 기름 항아리', '곳간의 큰 항아리마다 무엇이 들었는지 꼬리표가 붙어 있었어요. 요셉이 이 집을 맡은 뒤로 여호와의 복이 집과 밭에 넘쳤어요.', '창세기 39:5'],
  ['lotus', -18, 61.6, '연꽃 연못', '푸른 연꽃은 아침에 피고 저녁에 오므라들어요. 애굽 사람들이 무척 아끼던 꽃이라 벽화와 그릇마다 그려 넣었어요.', ''],
  ['dove', -45.6, 39.6, '비둘기장', '집 뒤에서 새를 기르는 우리예요. 이 무렵 애굽 사람들은 주로 거위를 길러 알과 고기를 얻었어요.', ''],
  ['shaduf', 16, 53.6, '샤두프', '긴 장대 한쪽엔 두레박, 반대쪽엔 흙덩이를 단 물 푸는 틀이에요. 요셉 때에는 드물었고, 대개 멍에에 항아리 둘을 매달아 물을 날랐어요.', ''],
  ['jug', -16.4, -8.0, '물 한 대접', '옥에서는 물 한 대접도 귀했어요. 그래도 여호와께서 요셉과 함께 계셔서, 간수장의 마음을 얻게 하셨어요.', '창세기 39:21'],
  ['throne', -30, -171.2, '바로의 보좌', '금과 청금석으로 꾸민 보좌. 바로는 요셉에게 「내가 너보다 높은 것은 내 왕좌뿐이니라」 하고 말했어요.', '창세기 41:40'],
  ['onAltar', 12, -102.2, '온의 제단', '온(헬리오폴리스)은 해를 섬기던 성읍이에요. 요셉의 아내 아스낫은 이 온의 제사장 보디베라의 딸이었어요.', '창세기 41:45'],
  ['obelisk', 6.6, -95, '오벨리스크', '돌 하나를 통째로 깎아 세운 뾰족한 기둥이에요. 꼭대기를 금으로 씌워 햇빛에 번쩍였대요.', ''],
  ['pyramid', -188, -175, '피라미드', '돌을 쌓아 만든 피라미드도 있고, 다슈르의 세누스레트 3세 피라미드처럼 흙벽돌을 쌓고 겉을 석회석으로 두른 무덤도 있어요.', ''],
  ['tent', 168.4, 146.6, '염소털 장막', /* v18.34 moved behind the tent: it took the A button from Jacob in the very first step */ '야곱의 장막은 검은 염소털로 짰어요. 비가 오면 털실이 부풀어 물이 새지 않고, 해가 나면 바람이 잘 통했대요.', ''],
];
const loreBusy = (S, me) => specials.some(o => o !== me && !o.lore && o.id !== 'rodeChk' && Math.hypot(o.x - Gm().P.x, o.z - Gm().P.z) < (o.r || 2.4) && o.on && o.on(S, Gm()));
for (const [id, x, z, n, t, ref] of LORE) { const sp = SP('lore_' + id, x, z, S => S.flags.lore && S.flags.lore[id] ? `다시 읽기 · ${n}` : `살펴보기 · ${n} (첫 발견)`, S => !loreBusy(S, sp), (S, G) => {
    const L = S.flags.lore = S.flags.lore || {}, first = !L[id]; L[id] = 1; GG.Audio && GG.Audio.sfx('page', { vol: 0.6 });
    say([{ n: n, t, ref }], () => { const got = Object.keys(L).length; if (first) { GG.Vitals && GG.Vitals.mindGain && GG.Vitals.mindGain(12); GG.UI.toast(`알아낸 것 ${got} / ${LORE.length} · 정신력 +12`); if (!S.flags.tipLore) { S.flags.tipLore = 1; setTimeout(() => GG.UI.toast('곳곳의 물건을 살펴보면 이야기를 알게 되고, 눈(정신력)이 조금 차요'), 2600); } } }); },
    { r: 1.5, y: 1.1, lore: true }); specials.push(sp); }

const KNUM = { 6: '여섯', 9: '아홉', 14: '열넷', 22: '스물둘' };
function pick() { const P = Gm().P; P.act = 'pick'; P.actT = 0; P.actDur = 0.8; P.actHits = 1; P.fired = true; Gm().sfx('pickup'); }
function act(k, dur, prop) { const P = Gm().P; P.act = k; P.actT = 0; P.actDur = dur || 0.8; P.actHits = 1; P.fired = true; P.actProp = prop || null; }

// ------------------------------------------------------------------ SHOPS & STATIONS
const shops = {
  market: { n: '도성 장터', buy: [{ n: '빵 ×3', item: 'bread', qty: 3, price: 12 }, { n: '무화과 ×4', item: 'fig', qty: 4, price: 8 }, { n: '밀 씨앗 ×10', item: 's_wheat', qty: 10, price: 14 }, { n: '양파 씨앗 ×6', item: 's_onion', qty: 6, price: 10 }], mul: { good: 1.1 } },
};
const stations = [
  // v16.9 each well's action sits on the well itself (it used to be a couple of metres in front of it)
  { id: 'wHeb', type: 'well', x: 160, z: 150, r: 3.2 }, { id: 'fHeb', type: 'fire', x: 176, z: 153, r: 3 }, { id: 'bHeb', type: 'bed', x: SPOTS.bedHeb[0], z: SPOTS.bedHeb[1], r: 2, on: S => before(S, 'p_road'), chest: [182.29, 159.2], chestA: -2.24 },
  { id: 'fOak', type: 'fire', x: SPOTS.restOak[0], z: SPOTS.restOak[1], r: 3, on: S => !!(S.q && S.q.oakLit) || !before(S, 'p_shechem') }, { id: 'fDot', type: 'fire', x: 158, z: -150, r: 3 }, { id: 'fCar', type: 'fire', x: SPOTS.caravanNight[0], z: SPOTS.caravanNight[1], r: 3 },
  { id: 'wPot', type: 'well', x: SPOTS.well[0], z: SPOTS.well[1], r: 3.2, on: inEgyptHouse }, { id: 'bPot', type: 'bed', x: -46.8, z: 50, on: inEgyptHouse, noChest: true },
  { id: 'wPri', type: 'well', x: SPOTS.basin[0], z: SPOTS.basin[1], r: 2.8, rim: 1.3, on: show('c3_keeper', 'c4_shave') }, { id: 'bPri', type: 'bed', x: -20.2, z: -8.6, on: show('c3_keeper', 'c3_wait'), noChest: true },
  { id: 'bJos', type: 'bed', x: 10, z: -141.2, on: show('c5_patrol') }, { id: 'wCity', type: 'well', x: -21, z: -90, r: 3.2 }, { id: 'wW', type: 'well', x: -140, z: -40, r: 3.2 }, { id: 'wS', type: 'well', x: -145, z: 128, r: 3.2 },
  { id: 'shopM', type: 'shop', shop: 'market', label: '도성 장터에서 사고팔기', x: -24.4, z: -76, r: 2.2, on: show('c5_patrol') },
];
const fields = [
  { id: 'pflax', x: 6, z: 44, cols: 8, rows: 4, ts: 1.6 },
  { id: 'royal', x: -72, z: -150, cols: 8, rows: 5, ts: 1.6, lock: true },
];
const pens = [
  { id: 'hebFlock', n: '야곱의 양 떼', x: 192, z: 171, w: 12, d: 9, owner: 'jacob', cap: 40, init: [...Array(10)].map((_, i) => [i % 3 ? 'sheep' : 'goat', i === 4 ? 'speckled' : i === 7 ? 'spotted' : 'plain', i % 4 ? 0 : 1, 12]), trough0: 12, rack:true, hidden: S => !before(S, 'p_road') },
  { id: 'dotFlock', n: '형들의 양 떼', x: 148, z: -175, w: 14, d: 10, owner: 'bro', cap: 40, init: [...Array(14)].map((_, i) => [i % 4 ? 'sheep' : 'goat', i % 5 === 0 ? 'speckled' : i % 7 === 0 ? 'spotted' : 'plain', i % 5 ? 0 : 1, 12]), trough0: 12, rack:true, hidden: S => !between(S, 'p_wake', 'c1_pit') },
  { id: 'pcattle', n: '보디발의 외양간', x: 9, z: 76, w: 10, d: 11, owner: 'potiphar', cap: 30, init: [['cow', 'plain', 0, 20], ['cow', 'plain', 0, 20], ['cow', 'plain', 1, 20], ['cow', 'plain', 0, 3], ['goat', 'plain', 0, 12], ['goat', 'brown', 0, 12]], trough0: 12, rack:true, hidden: S => before(S, 'c1_market') },
];

// ------------------------------------------------------------------ POSES for this episode (player & NPCs)
const MP = GG.Motion.POSES, B = GG.HBI;
const sst = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const bset = (rig, b, x, y, z) => rig.set(b, x, y || 0, z || 0);
function addPose(name, up, fn, holdIK) { MP[name] = fn; fn.up = !!up; if (holdIK && GG.Motion.HOLD_IK_OFF) GG.Motion.HOLD_IK_OFF.add(name); }
addPose('bound', true, (rig, p, t) => { // wrists tied in front, head low (the rope / the fetters)
  bset(rig, B.uArmL, -0.45, 0, -0.36); bset(rig, B.uArmR, -0.45, 0, 0.36); bset(rig, B.fArmL, -1.0, 0.35); bset(rig, B.fArmR, -1.0, -0.35);
  bset(rig, B.chest, 0.14); bset(rig, B.head, 0.3 + Math.sin(t * 0.7) * 0.03); rig.faceE = 0.55; });
addPose('fallen', false, (rig, p, t) => { // thrown down: on the back, knees drawn up, an arm over the face
  rig.off[1] = -0.74; bset(rig, B.pelvis, -Math.PI / 2 + 0.05); bset(rig, B.chest, 0.28 + Math.sin(t * 1.6) * 0.02); bset(rig, B.head, 0.3, 0.25, 0);
  bset(rig, B.uArmR, -2.2, 0, 0.5); bset(rig, B.fArmR, -2.2); bset(rig, B.uArmL, -0.3, 0, -0.2); bset(rig, B.fArmL, -0.5);
  bset(rig, B.thighL, -0.4, 0, -0.32); bset(rig, B.shinL, 0.7); bset(rig, B.thighR, -0.3, 0, -0.38); bset(rig, B.shinR, 0.55); rig.faceE = 0.2; }, true); // v13: knees together and fallen to one side, not drawn up
addPose('reach', true, (rig, p, t) => { const s = Math.sin(t * 3) * 0.08; // reaching up the wall
  bset(rig, B.uArmL, -2.95 + s, 0, -0.12); bset(rig, B.uArmR, -2.9 - s, 0, 0.12); bset(rig, B.fArmL, -0.15); bset(rig, B.fArmR, -0.15); bset(rig, B.chest, -0.18); bset(rig, B.head, -0.5); });
addPose('mourn', false, (rig, p, t) => { const sob = Math.sin(t * 5.2) * 0.045 * (0.6 + 0.4 * Math.sin(t * 1.1)); // on the knees, hands on the head
  rig.off[1] = -0.66; bset(rig, B.thighL, -1.42, 0, 0.1); bset(rig, B.thighR, -1.42, 0, -0.1); bset(rig, B.shinL, 2.85); bset(rig, B.shinR, 2.85);
  bset(rig, B.pelvis, 0.18); bset(rig, B.chest, 0.42 + sob); bset(rig, B.head, 0.38); bset(rig, B.uArmL, -0.95, 0, -0.42 + sob); bset(rig, B.uArmR, -0.95, 0, 0.42 - sob); bset(rig, B.fArmL, -2.3, 0.25); bset(rig, B.fArmR, -2.3, -0.25); rig.faceE = 0.1; }, true); // v12: hands over the face, elbows in (it used to throw the arms over the head)
addPose('tearClothes', false, (rig, p, t) => { const rip = sst(0.25, 0.42, p) * (1 - sst(0.8, 1, p)); // rend the garment at the neck
  rig.off[1] = -0.36; bset(rig, B.thighL, -1.1, 0, 0.12); bset(rig, B.shinL, 1.6); bset(rig, B.thighR, 0.05, 0, -0.08); bset(rig, B.shinR, 1.2);
  bset(rig, B.chest, 0.2 + 0.15 * rip); bset(rig, B.head, -0.25 + 0.4 * rip); bset(rig, B.uArmL, -1.35, 0, -0.35 + 0.75 * rip); bset(rig, B.uArmR, -1.35, 0, 0.35 - 0.75 * rip);
  bset(rig, B.fArmL, -1.5 + 0.6 * rip); bset(rig, B.fArmR, -1.5 + 0.6 * rip); rig.faceE = 0.2; }, true);
addPose('beg', false, (rig, p, t) => { const s = Math.sin(t * 2.2) * 0.07; // kneeling, hands held out
  rig.off[1] = -0.62; bset(rig, B.thighL, -1.3, 0, 0.12); bset(rig, B.thighR, -1.3, 0, -0.12); bset(rig, B.shinL, 2.6); bset(rig, B.shinR, 2.6);
  bset(rig, B.chest, 0.12 + s * 0.5); bset(rig, B.head, -0.22); bset(rig, B.uArmL, -1.45 + s, 0, -0.12); bset(rig, B.uArmR, -1.45 - s, 0, 0.12); bset(rig, B.fArmL, -0.45); bset(rig, B.fArmR, -0.45); rig.faceE = 0.4; }, true);
addPose('grabCloth', true, (rig, p, t) => { bset(rig, B.uArmR, -1.55, 0, 0.12); bset(rig, B.fArmR, -0.35); bset(rig, B.uArmL, -1.2, 0, -0.1); bset(rig, B.fArmL, -0.7); bset(rig, B.chest, 0.2); bset(rig, B.head, -0.05); });
addPose('present', true, (rig, p, t) => { bset(rig, B.uArmL, -1.2, 0, -0.28); bset(rig, B.uArmR, -1.2, 0, 0.28); bset(rig, B.fArmL, -0.65, 0.2); bset(rig, B.fArmR, -0.65, -0.2); bset(rig, B.chest, 0.18); bset(rig, B.head, 0.22); });
addPose('charioteer', false, (rig, p, t) => { const b = Math.sin(t * 9) * 0.015; // standing in the chariot, reins in the hands
  rig.off[1] = -0.07 + b; bset(rig, B.thighL, -0.28, 0, 0.1); bset(rig, B.shinL, 0.45); bset(rig, B.thighR, -0.12, 0, -0.1); bset(rig, B.shinR, 0.3);
  bset(rig, B.chest, 0.16); bset(rig, B.head, -0.05); bset(rig, B.uArmL, -0.85, 0, -0.18); bset(rig, B.uArmR, -0.85, 0, 0.18); bset(rig, B.fArmL, -0.95); bset(rig, B.fArmR, -0.95); }, true);
addPose('shave', true, (rig, p, t) => { const s = Math.sin(t * 6) * 0.15; bset(rig, B.uArmR, -0.6, 0, 0.42); bset(rig, B.fArmR, -2.3 + s, -0.3); bset(rig, B.uArmL, -0.4, 0, -0.3); bset(rig, B.fArmL, -1.2); bset(rig, B.head, -0.15, 0.2, 0); });
addPose('scratchWall', true, (rig, p, t) => { const s = Math.sin(t * 7) * 0.18; bset(rig, B.uArmR, -1.75, 0, 0.1); bset(rig, B.fArmR, -0.35 + s); bset(rig, B.uArmL, -0.3, 0, -0.1); bset(rig, B.fArmL, -0.5); bset(rig, B.head, 0.12); });
addPose('kneelPray', false, (rig, p, t) => { const br = Math.sin(t * 1.3) * 0.02; // on the knees, hands folded, face lifted
  rig.off[1] = -0.66; bset(rig, B.thighL, -1.42, 0, 0.1); bset(rig, B.thighR, -1.42, 0, -0.1); bset(rig, B.shinL, 2.85); bset(rig, B.shinR, 2.85);
  bset(rig, B.chest, 0.06 + br); bset(rig, B.head, -0.32); bset(rig, B.uArmL, -0.75, 0, -0.42); bset(rig, B.uArmR, -0.75, 0, 0.42); bset(rig, B.fArmL, -1.75, 0.3); bset(rig, B.fArmR, -1.75, -0.3); rig.faceE = 0.25; }, true);

// ------------------------------------------------------------------ HELPERS
const hAt = (x, z) => { if (x > 1500 && GG.DW) return GG.DW.h(x, z); const h = Gm().W().heightAt(x, z), f = pitFloor(x, z); return f !== null ? Math.max(h, f) : h; };
const at = (x, z, dy) => [x, hAt(x, z) + (dy || 0), z];
const P_ = () => Gm().P;
const cpose = (k, dur, hold) => { const p = P_(); p.cpose = k ? { k, t: 0, dur: dur || 0, hold: !!hold } : null; if (p.rig && GG.Cine && GG.Cine.on && GG.Cine.t < 0.06 && (hold ? k !== 'fallen' : !k)) p.rig.cut = 1; }; /* v48 a posture that belongs to a new shot is there from its first picture (he was still getting up or kneeling down in it) */
/* v48 level, empty ground near (x, z), r metres free all round: nobody falls onto a stump or stands in a fire */
function openSpot(x, z, r) { const W = Gm().W(); for (let d = 0; d < 9; d += 0.8) for (let i = 0, n = d ? 10 : 1; i < n; i++) { const a = i / n * 6.283, X = x + Math.sin(a) * d, Z = z + Math.cos(a) * d; let ok = Math.abs(hAt(X + r, Z) - hAt(X - r, Z)) < 0.7; for (let j = 0; ok && j < 13; j++) { const q = j ? r * (j % 2 ? 0.55 : 1) : 0, b = j * 0.524, px = X + Math.sin(b) * q, pz = Z + Math.cos(b) * q; for (const c of W.near(px, pz)) { if (!c.on || c.npcOnly || Object.values(Gm().ENT.npcs).some(n => n.col === c)) continue; if (c.t === 'c' ? Math.hypot(px - c.x, pz - c.z) < c.r + 0.25 : Math.abs((px - c.x) * c.ca - (pz - c.z) * c.sa) < c.hw + 0.25 && Math.abs((px - c.x) * c.sa + (pz - c.z) * c.ca) < c.hd + 0.25) { ok = false; break; } } } if (ok && !(typeof PIT !== 'undefined' && Math.hypot(X - PIT.x, Z - PIT.z) < PIT.r + 2.5)) return [X, Z]; } return [x, z]; }
/* v48 someone lying down: the camera hangs over their face from the side, chest and head in the picture */
const overLying = (k, up, s) => () => { const D = GG.Dop, P = P_(), h = (D && D.head('hero')) || [P.x, P.y + 0.4, P.z], dx = P.x - h[0], dz = P.z - h[2], l = Math.hypot(dx, dz) || 1, ux = dx / l, uz = dz / l; return [h[0] + ux * 0.42 * k + uz * s * k, h[1] + up, h[2] + uz * 0.42 * k - ux * s * k]; };
const lyingFace = d => () => { const D = GG.Dop, P = P_(), h = (D && D.head('hero')) || [P.x, P.y + 0.4, P.z], dx = P.x - h[0], dz = P.z - h[2], l = Math.hypot(dx, dz) || 1; return [h[0] + dx / l * d, h[1] + 0.02, h[2] + dz / l * d]; };
function npcSet(id, props) { const n = Gm().npc(id); if (!n) return null; n.d = Object.assign({}, n.d, props); if (props.look) n.meshes = null; return n; }
function place(id, x, z, face, o) { const Gx = Gm(), n = Gx.npc(id); if (!n) return null;
  // Relinquish the bed *before* placing a character. The first frame of a
  // cut can be morning, and the night routine must not send them back.
  if (n._nh && GG.Night) GG.Night.release(n,id,false);
  if (n._psleep) { n.sleep=false; n._psleep=false; }
  Gx.npcTo(id, x, z, face, false); n.walk = null; n.sit = !!(o && o.sit); n.act = (o && o.act) || null; n.emote = null; if (o && o.vis !== undefined) n.forceVis = o.vis; if (o && o.dy) { if (n._dy0 === undefined) n._dy0 = n.d.dy || 0; n.d.dy = o.dy; } else if (n._dy0 !== undefined) { n.d.dy = n._dy0; n._dy0 = undefined; } /* v48 (dy: up on a platform, until he is placed again) */ return n; }
function walkTo(id, x, z, sp, cb) { const n = Gm().npc(id); if (!n) return; n.sit = false; n.act = null; Gm().npcWalk(id, x, z, () => { cb && cb(n); }, sp || 2); if (n.walk) n.walk.solid = false; }
function emote(id, k, dur) { const n = Gm().npc(id); if (n) n.emote = { k, t: 0, dur: dur || 2.5 }; }
function face(id, x, z) { const n = Gm().npc(id); if (n) { n.face = n.homeFace = Math.atan2(x - n.x, z - n.z); } }
const bubble = (id, t, d) => GG.Life && GG.Life.bubble(id, t, d || 3);
const cine = (shots, done, o) => { if (o && o.cut && GG.Life && GG.Life.hush) GG.Life.hush(); /* v59 what somebody was just saying in the yard stays in the yard */ return GG.Cine.play(shots, done, o); };
const fade = (mid, after) => GG.UI.fade(mid, after);
const RT = { crumbs: [], car: null, cows: [], tw: [], t: 0, grace: 0 };
const OUTFIT_AT = [['p_wake', 'josephCoat'], ['c1_pit', 'josephPlain'], ['c2_arrive', 'josephSlave'], ['c2_store', 'josephServant'], ['c2_manage', 'josephSteward'], ['c2_flee', 'josephFled'], ['c3_cell', 'josephPrisoner'],
  ['c3_charge', 'josephPrisoner'], ['c4_court', 'josephShaved'], ['c5_patrol', 'josephVizier']];
function outfitFor(S) { let o = 'josephCoat'; for (const [k, v] of OUTFIT_AT) if (!before(S, k)) o = v; const wd = S.flags && S.flags.ward; if (o === 'josephVizier' && wd && wd.sel && WARD[wd.sel]) o = wd.sel; return o; }
// ------------------------------------------------------------------ v16 옷장: once Joseph is vizier he can have clothes made and change into them
const WARD = {
  josephVizier: { n: '총리 예복', d: '바로가 입혀 준 세마포 옷과 금 사슬', need: null },
  wLinen: { n: '세마포 평상복', d: '가벼운 아마 치마와 청록 목걸이. 더운 날 들판 순찰에 좋아요.', need: { linen: 1 } },
  wLapis: { n: '청금석 예복', d: '푸른 물을 들인 긴 옷에 금띠. 궁에 들어갈 때 입어요.', need: { cloth: 2 }, silver: 40 },
  wFeast: { n: '잔치 예복', d: '흰 겉옷에 금 테두리. 손님을 맞을 때 입어요.', need: { linen: 2 }, silver: 60 },
  wRed: { n: '붉은 겉옷', d: '붉게 물들인 양털 겉옷. 밤바람이 찬 날에 좋아요.', need: { wool: 2, cloth: 1 } },
  wField: { n: '들판 차림', d: '수수한 겉옷과 가죽 띠. 사냥하고 낚시할 때 편해요.', need: { wool: 2, thread: 1 } },
  wCoat: { n: '채색옷 (그리움)', d: '아버지가 지어 주신 채색옷을 떠올리며 새로 지었어요.', need: { cloth: 3, thread: 2 } },
  wNight: { n: '밤하늘 겉옷', d: '쪽빛으로 물들인 긴 겉옷에 금실 별무늬.', need: null, silver: 160 }, /* v18.55 clothes bought with silver */
  wDesert: { n: '광야 나그네 차림', d: '흙빛 겉옷과 머리 두건. 먼 길을 갈 때 편해요.', need: null, silver: 90 },
  wGold: { n: '금빛 예복', d: '금박을 두른 흰 세마포 예복. 바로의 잔치에나 입을 만한 귀한 옷이에요.', need: null, silver: 320 },
  josephShaved: { n: '겉옷 벗기', d: '겉옷을 벗고 아마 치마만 입어요.', need: null } };
const WARD_LOOKS = {
  wLinen: Object.assign({}, JO, { skin: 0xd09868, bare: true, kilt: true, kiltLong: true, bottom: LINEN, collar: TURQ, collar2: GOLD, hairStyle: 'wig', hair: 0x15100c, build: 0.95, jaw: 0.05, sandal: 0x8a6a40 }),
  wLapis: Object.assign({}, LOOK.josephVizier, { top: LAPIS, under: LINEN, trim: GOLD, trim2: LINEN, sash: GOLD }),
  wFeast: Object.assign({}, LOOK.josephVizier, { mantle: LINEN, mantleTrim: GOLD, collar: GOLD, collar2: TURQ }),
  wRed: Object.assign({}, LOOK.josephVizier, { mantle: 0x9a2a22, mantleTrim: GOLD }),
  wField: Object.assign({}, JO, { skin: 0xd09868, top: 0xc8a878, trim: 0x6a4a30, belt: 0x5a3a22, mantle: 0x6a5a48, hairStyle: 'short', build: 0.95, jaw: 0.05 }),
  wCoat: Object.assign({}, LOOK.josephCoat, { skin: 0xd09868, build: 0.95, jaw: 0.05 }),
  wNight: Object.assign({}, LOOK.josephVizier, { mantle: 0x1e2a5a, mantleTrim: GOLD, collar: GOLD, collar2: LAPIS }),
  wDesert: Object.assign({}, JO, { skin: 0xd09868, top: 0xb89868, trim: 0x7a5a38, belt: 0x5a3a22, mantle: 0x8a7050, hairStyle: 'short', build: 0.95, jaw: 0.05 }),
  wGold: Object.assign({}, LOOK.josephVizier, { mantle: LINEN, mantleTrim: GOLD, collar: GOLD, collar2: GOLD, sash: GOLD, trim: GOLD, trim2: GOLD }) };
function wardState(S) { const w = S.flags.ward = S.flags.ward || { own: { josephVizier: 1, josephShaved: 1 }, sel: null }; return w; }
function openWardrobe(S, G2) { const UI = GG.UI, w = wardState(S); let el = document.getElementById('wardUI');
  if (!el) { el = document.createElement('div'); el.className = 'overlay sheet'; el.id = 'wardUI'; el.hidden = true; document.body.appendChild(el);
    el.addEventListener('click', e => { const b = e.target.closest('[data-w]'); if (e.target.closest('#wardX') || e.target === el) { el.hidden = true; UI.setBusy('ward', false); return; } if (!b) return; const k = b.dataset.w, it = WARD[k], st = wardState(Gm().S());
      if (!st.own[k]) { const S2 = Gm().S(); for (const i in it.need || {}) if (!Gm().have(i, it.need[i])) { UI.toast(`${Gm().ITEMS[i].n}이(가) 모자라요`); return; } if (it.silver && S2.silver < it.silver) { UI.toast('은이 부족해요'); return; }
        for (const i in it.need || {}) Gm().take(i, it.need[i]); if (it.silver) Gm().silver(-it.silver); st.own[k] = 1; GG.Audio && GG.Audio.sfx('craft'); UI.toast(`${it.n}을(를) 지었어요`); }
      st.sel = k === 'josephVizier' ? null : k; Gm().setOutfit(outfitFor(Gm().S())); const P = Gm().P; GG.FX.burst(P.x, P.y + 1.1, P.z, 18, { c: [1, 0.9, 0.6], sp: 1.2, up: 1.2 }); GG.Audio && GG.Audio.sfx('whoosh'); draw(); }); }
  const draw = () => { const st = wardState(Gm().S()), cur = st.sel || 'josephVizier', I = Gm().ITEMS;
    el.innerHTML = `<div class="panel"><div class="p-head"><h3>옷장 · 총리의 옷</h3><button class="p-x" id="wardX">닫기</button></div><div class="p-body"><p class="muted" style="margin:0 0 8px">옷을 지어 두면 언제든 갈아입을 수 있어요.</p><div class="ward">${Object.keys(WARD).map(k => { const it = WARD[k], own = st.own[k], need = Object.keys(it.need || {}).map(i => `${I[i].n} ${it.need[i]}`).concat(it.silver ? [`은 ${it.silver}`] : []).join(' · ');
      return `<button class="wcard${cur === k ? ' on' : ''}" data-w="${k}"><b>${it.n}</b><span>${it.d}</span><em>${cur === k ? '입는 중' : own ? '입기' : '짓기 · ' + need}</em></button>`; }).join('')}</div></div></div>`; };
  draw(); el.hidden = false; UI.setBusy('ward', true); }


// where everyone stands, step by step (also restores the scene after loading a save)
const DOTHAN = { x: 158, z: -150 };
const broRing = (i, r) => { const a = i / BRO.length * Math.PI * 2 + 0.3; return [DOTHAN.x + Math.cos(a) * (r || 3.4), DOTHAN.z + Math.sin(a) * (r || 3.4), Math.atan2(-Math.cos(a), -Math.sin(a))]; };
function stage(S, G) {
  if (!G || !G.npc) return; GG.UI.hint(null); G.P.sleeping = false; G.P.sit = false; G.P.kneel = false;
  const want = outfitFor(S); if (S.outfit !== want) G.setOutfit(want);
  if (between(S, 'p_dothan', 'c1_pit') && !S.q.broShow) BRO.forEach((id, i) => { const [x, z, f] = broRing(i); place(id, x, z, f, { sit: i % 4 !== 0, act: S.step === 'c1_pit' && i % 3 === 1 ? 'eat' : null }); });
  if (S.step === 'c1_market') { place('potiphar', -3.6, 121, -2.6); }
  else if (between(S, 'c2_arrive', 'c2_flee')) {
    if (S.step === 'c2_store') { place('potiphar', -12.6, 59.2, -1.4); place('scribe', -14.2, 62.4, -1.6); }
    else { place('potiphar', -28, 39.4, 0, { sit: true }); place('scribe', -22, 39, 0, { sit: true }); }
    if (S.step === 'c2_tempt3') place('wife', -33.6, 30.4, 1.5); else if (S.step === 'c2_banquet') { place('potiphar', -28, 39.4, -1.776, { sit: true, act: 'eat' }); place('wife', -29.25, 36.9, -0.52, { sit: true, act: 'eat' }); ['guest1', 'guest2', 'guest3'].forEach(id => { const n = G.npc(id); if (n) n.act = 'eat'; }); } else if (S.step !== 'c2_flee') place('wife', -20.6, 61.6, Math.PI);
  }
  if (between(S, 'c3_officers', 'c3_dreams')) { place('cupbearer', CELL[3][0] - 1.1, CELL[3][1] - 0.2, 0); place('baker', CELL[3][0] + 1.1, CELL[3][1] - 0.4, 0); }
  if (between(S, 'c5_patrol')) { place('pharaoh', -30, -177.2, 0, { sit: true }); }
  if (S.step === 'c6_sell' || S.step === 'j_end') { const n = G.npc('overseerW'); if (n) n.forceVis = false; }
  ['pg1', 'pg2'].forEach(id => G.npcShow(id, undefined)); if (between(S, 'c3_cell', 'c4_shave')) { place('pg1', -32.6, 16, 0); place('pg2', -27.4, 16, 0); }
}
// every step's enter re-stages the world
for (const k in steps) { const st = steps[k], en = st.enter; st.enter = function (S, G, re) { stage(S, G); if (en) en.call(this, S, G, re); }; }
const talk = {};

// ------------------------------------------------------------------ PROLOGUE · the errand (tutorial)
const nightSide = (ux, uz) => { const P = P_(), f = P.face; return Math.cos(f) * ux - Math.sin(f) * uz > 0 ? -1 : 1; }; /* the side away from the oak */
function cinNight(S, G) {
  const bx = SPOTS.restBed[0], bz = SPOTS.restBed[1], h = hAt(bx, bz);
  // v15: the big oak stands north-east of the straw bed (190, 29), so every shot stays on the open south-west side and the upward
  // looks point away from its crown. The scene ends on Joseph asleep, then cuts (no flying camera) to the stars above him.
  const ox = 190 - bx, oz = 29 - bz, ol = Math.hypot(ox, oz), ux = -ox / ol, uz = -oz / ol; // unit vector pointing away from the oak
  const sky = (k, up) => [bx + ux * k, h + up, bz + uz * k];
  const pf = innerHeight > innerWidth * 1.15 ? 1 : 0, m = 1 + pf * 0.45; /* v18.42 on a phone held upright the frame is narrow: the shots step back and widen so Joseph's head stays in */
  fade(() => { G.teleport(bx, bz, 1.9708); G.P.sleeping = true; /* v18.12j lie along the straw mat (its long side runs at ry 0.4) */ if (G.hour() < 22) S.time = GG.Game.clockTo(S, 22.2, 0); GG.UI.hint(null); }, () => cine([
    { cam: [bx + (ux * 3.2 + uz * 1.4) * m, h + 1.35 + pf * 0.7, bz + (uz * 3.2 - ux * 1.4) * m], cam2: [bx + (ux * 2.6 + uz * 1.1) * m, h + 1.1 + pf * 0.7, bz + (uz * 2.6 - ux * 1.1) * m], look: [bx, h + 0.3, bz], dur: 5, fov: 0.85 + pf * 0.2, t: '모닥불이 사위어 갈 무렵, 요셉은 짚자리에 누워 하늘을 올려다보았습니다.', music: 'j_night' },
    { cam: overLying(1.15, 0.95, 0.62 * nightSide(ux, uz)), look: lyingFace(0.0), keepFrame: true, dur: 7, fov: 0.85, n: '요셉', t: '내가 또 꿈을 꾼즉 해와 달과 열 한 별이 내게 절하더이다', ref: '창세기 37:9', e: 'tender' },
    { cam: overLying(1.5, 0.62, 1.05 * nightSide(ux, uz)), look: lyingFace(0.12), keepFrame: true, dur: 6, fov: 0.8, n: '', t: '그 형들은 시기하되 그 아비는 그 말을 마음에 두었더라.', ref: '창세기 37:11', e: 'sad' },
    { cam: [bx + (ux * 3.4 + uz * 0.6) * m, h + 2.3 + pf * 0.6, bz + (uz * 3.4 - ux * 0.6) * m], cam2: [bx + (ux * 3.1 + uz * 0.5) * m, h + 2.15 + pf * 0.6, bz + (uz * 3.1 - ux * 0.5) * m], look: [bx, h + 0.25, bz], dur: 4.5, fov: 0.8 + pf * 0.2, t: '모닥불이 꺼지고, 소년은 스르르 잠이 들었습니다.' },
    { cam: [bx + ux * 11, hAt(bx + ux * 11, bz + uz * 11) + 0.9, bz + uz * 11], look: sky(40, 24), look2: sky(40, 26), dur: 6, fov: 1.15, fadeIn: 0.6, t: '그날 밤, 별들은 말없이 소년을 내려다보았습니다.', fadeOut: 1.8 },
  ], () => { G.P.sleeping = false; GG.Game.musicOverride = null; G.newDay('세겜 들판으로'); G.teleport(bx - 1.5, bz - 1.5, Math.PI); G.go('p_shechem'); }));
}
const CLUE_T = [
  [T('식은 모닥불 자리예요. 재가 차가워요. 목자들이 떠난 지 며칠은 된 것 같아요.')],
  [T('수많은 양 떼 발자국이 북쪽으로 이어져 있어요.')],
  [T('목자들이 쌓은 돌 표시예요. 길이 여기서 여러 갈래로 갈라져요.')]];
function clue(S, G, k, i) {
  (S.q.cl = S.q.cl || {})[k] = 1; S.q.clues = Object.keys(S.q.cl).length; pick(); G.FX.burst(SPOTS[k][0], hAt(SPOTS[k][0], SPOTS[k][1]) + 0.5, SPOTS[k][1], 12, { c: [1, 0.9, 0.55], sp: 1, up: 1.5 });
  say(CLUE_T[i], () => { G.UI.quest(); G.checkStep(); });
}
// p_dothan: from the brothers' side of the valley (창 37:18–22)
function cinPlot(S, G, next) {
  const P = G.P, px = P.x, pz = P.z, ph = hAt(px, pz), fx = DOTHAN.x, fz = DOTHAN.z, fh = hAt(fx, fz);
  const L0 = Math.hypot(fx - px, fz - pz) || 1, dx = (fx - px) / L0, dz = (fz - pz) / L0, behind = (b, s, y) => [px - dx * b - dz * s, ph + y, pz - dz * b + dx * s]; /* behind his shoulder, wherever he came over the rise */
  const [ax, az] = broRing(1), [lx, lz] = broRing(2);
  stage(S, G); GG.UI.hint(null);
  cine([
    { fn: () => { P.face = Math.atan2(dx, dz); place('simeon', ax, az, Math.atan2(px - ax, pz - az)); /* (far off: he is already on his feet when we come to him) */ }, keepFrame: true, cam: behind(6.4, 0.85, 1.9), cam2: behind(5.2, 0.7, 1.75), look: [fx, ph - 2.6, fz], dur: 3.8, fov: 0.7, t: '도단 들판. 형들은 요셉을 먼저 보았습니다.', music: 'j_dread' },
    { keepFrame: true, cam: [ax + 1.35, fh + 1.5, az + 2.5], cam2: [ax + 1.2, fh + 1.5, az + 2.2], look: [ax - 0.1, fh + 1.3, az], fov: 0.72, dur: 3.2, n: '시므온', t: '꿈 꾸는 자가 오는도다.', ref: '창세기 37:19', e: 'cold', fn: () => { emote('simeon', 'point', 3.4); } },
    { keepFrame: true, cam: [lx + 1.3, fh + 1.2, lz - 1.95], cam2: [lx + 1.1, fh + 1.12, lz - 1.7], look: [lx + 0.05, fh + 0.92, lz], fov: 0.72, dur: 5.5, n: '레위', t: '자, 그를 죽여 한 구덩이에 던지고, 우리가 말하기를 악한 짐승이 그를 잡아먹었다 하자. 그 꿈이 어떻게 되는 것을 우리가 볼 것이니라.', ref: '창세기 37:20', e: 'cold' },
    { cam: [fx + 3.2, fh + 1.4, fz + 2.4], cam2: [fx + 2.6, fh + 1.3, fz + 1.8], look: [fx + 1.6, fh + 1.2, fz + 2.6], dur: 5.5, n: '르우벤', t: '우리가 그 생명은 상하지 말자. 르우벤이 또 그들에게 이르되 피를 흘리지 말라. 그를 광야 그 구덩이에 던지고 손을 그에게 대지 말라.', ref: '창세기 37:21–22', e: 'urgent', fn: () => emote('reuben', 'think', 6) },
    { pit: true, cam: [PIT.x + 5.39, PIT.rim + 3.82, PIT.z + 5.39], cam2: [PIT.x + 3.16, PIT.rim + 5.03, PIT.z + 3.16], look: [PIT.x, PIT.rim -.47, PIT.z], look2: [PIT.x, PIT.rim -1.035, PIT.z], dur: 3.8, t: '이는 그가 요셉을 그들의 손에서 구원하여 그 아비에게로 돌리려 함이었더라.', ref: '창세기 37:22' },
  ], () => { stage(S, G); next && next(); });
}
/* v18.13 the garment motif: three clothes carry the story — the coat torn off (37:23), the cloak left behind (39:12), the linen
   Pharaoh puts on him (41:42). Each gets the same shot: low, close, a slow push toward the cloth, the same chime (lower on the
   way down, higher on the way up) and one quiet line, so the three moments rhyme. */
function garmentBeat(i, look, from, t) { const k = 0.28, cam2 = [from[0] + (look[0] - from[0]) * k, from[1] + (look[1] - from[1]) * k, from[2] + (look[2] - from[2]) * k];
  return { fn: () => { GG.Audio && GG.Audio.sfx('insight', { pitch: [0.72, 0.84, 1.12, 1.25][i], vol: 0.7 }); }, cam: from, cam2, look, keepFrame: true /* v35 the cloth is the subject */, dur: 3.6, fov: 0.48, ease: 'out', t, e: undefined }; }
// p_approach → the pit (창 37:23–24)
function cinPit(S, G, next) {
  const P = G.P, fx = DOTHAN.x, fz = DOTHAN.z, [px, pz] = openSpot(P.x, P.z, 1.9), ph = hAt(px, pz); /* v48 on open ground: he used to fall across the stump by their fire */
  const fr = Math.atan2(fx - px, fz - pz); const at = (a, r, y) => [px + Math.sin(fr + a) * r, ph + y, pz + Math.cos(fr + a) * r];
  const walk=dothanSteps(G,px,pz,fr);
  const rim = (a, r) => [PIT.x + Math.cos(a) * (r || PIT.wall + 0.85), PIT.z + Math.sin(a) * (r || PIT.wall + 0.85)]; // v16.9 at the very edge, looking down (they stood back out of sight)
  cine([
    { fn:()=>cpose(null),each:walk.approach, shot: { type: 'MS', a: 'hero', b: 'simeon' }, dur: 4.5, e: 'happy' },
    { fn: () => { const RA = [0.75, -0.75, 1.75, -1.75, 2.5]; ['simeon', 'levi', 'judah', 'dan', 'gad'].forEach((id, i) => { const a = RA[i], q = at(a, 4.4 + (i % 2) * 0.5, 0), w = at(a, i < 2 ? 1.15 : 1.75, 0); place(id, q[0], q[2], fr + a + Math.PI); walkTo(id, w[0], w[2], 1.35, n => face(id, px, pz)); }); },
      cam: at(0.12, 5.6, 2.3), cam2: at(0.06, 4.7, 1.9), look: at(0, 0, 1.0), keepFrame: true, fov: 0.78, dur: 5, e: 'cold' }, /* v48 they close in round him, seen from the front (the camera kept looking at the place Simeon had left) */
    { shot: { type: 'CU', a: 'hero', b: 'simeon', lens: 'tele', move: 'pushIn' }, dur: 4.5, e: 'fear', fn: () => cpose('think', 4) },
    { each:walk.closeIn, fn: () => { walk.seize(); G.sfx('rip'); G.setOutfit('josephPlain'); cpose('seized',1.297,true); }, cam: at(-2.22, 2.22, 2.045), look: at(0, 0, .945), keepFrame: true, fov: 0.8, dur: 5, shake: 0.6, shakeDecay: 1.4,
      t: '요셉이 형들에게 이르매, 그 형들이 요셉의 옷 곧 그 입은 채색옷을 벗기고', ref: '창세기 37:23' },
    Object.assign(garmentBeat(0, at(-2.6, 1.95, 0.05), at(-2.85, 4.3, 1.75), /* v51 behind him, where nobody stands: a brother's robe hid the coat */ '첫 번째 옷 · 아버지가 지어 주신 채색옷이 흙바닥에 떨어졌습니다.'), { fn: () => { walk.freeArms(); ['judah', 'dan', 'gad'].forEach((id, i) => { const a = [1.3, -1.3, 1.9][i], w = at(a, 1.9, 0); place(id, w[0], w[2], fr + a + Math.PI); }); { const q = at(-2.6, 1.95, 0); RT.coatG = { x: q[0], z: q[2], y: hAt(q[0], q[2]) }; } GG.Audio && GG.Audio.sfx('insight', { pitch: 0.72, vol: 0.7 }); } }),
    { fn:walk.rise, cam: at(.056, 1.965, 1.28), look:at(0,0,1.171), keepFrame:true, fov:.936, dur:3.765, min:2.76, each:t=>walk.face(t) },
    { fn:walk.start, cam:walk.cam, look:()=>[P.x,P.y+1.071,P.z], fov:.657, keepFrame:true, dur:walk.duration+.424,
      t: '형들은 요셉의 두 팔을 잡아 끌고 들판의 빈 구덩이로 갔습니다.', ref:'창세기 37:24', each:walk.lead, fadeOut:.247 },
    { black: true, cam: [px, ph + 2, pz + 3], look: [px, ph, pz], dur: 1.1, sfx: 'thud', /* (the dark is the fall itself; the words come with the pit) */
      fn: () => { walk.clear(); S.q.inPit = 1; G.teleport(PIT.x + 0.4, PIT.z + 0.3, 0.6); P.y = PIT.floor; cpose('fallen', 0, true);
        [['simeon', 0.6], ['levi', 1.4], ['judah', 2.4], ['reuben', 3.6], ['dan', 4.6]].forEach(([id, a]) => { const [x, z] = rim(a); place(id, x, z, Math.atan2(PIT.x - x, PIT.z - z)); }); } },
    { cam: [PIT.x - 0.5, PIT.rim + 3.6, PIT.z - 0.8], cam2: [PIT.x - 0.3, PIT.rim + 0.9, PIT.z - 0.5], look: [PIT.x + 0.4, PIT.floor + 0.2, PIT.z + 0.3], fov: 1.0, dur: 6.4, fadeIn: 0.35, shake: 0.4, shakeDecay: 1, t: '그를 잡아 구덩이에 던지니 그 구덩이는 빈 것이라. 그 속에 물이 없었더라.', ref: '창세기 37:24', music: 'j_pit' }, /* v51 the whole pit, from the rim */
    { cam: [PIT.x - 0.9, PIT.floor + 0.45, PIT.z - 1.2], cam2: [PIT.x - 0.75, PIT.floor + 0.6, PIT.z - 1.0], look: [PIT.x + 0.6, PIT.rim - 0.1, PIT.z + 1.5], dur: 5, fov: 1.15 },
    { shot: { type: 'LOW', a: 'simeon', b: 'hero', lens: 'wide' }, dur: 5, e: 'cold', fn: () => emote('levi', 'laugh', 4) },
    { cam: [rim(3.6, 6)[0], PIT.rim + 1.7, rim(3.6, 6)[1]], look: [rim(3.6)[0], PIT.rim + 1.4, rim(3.6)[1]], dur: 4 },
    { fn: () => { cpose('pitStand',6.66,true); BRO.forEach((id, i) => { const [x, z, f] = broRing(i); walkTo(id, x, z, 1.8, n => { n.face = n.homeFace = f; n.sit = i % 4 !== 0; if (i % 3 === 1) n.act = 'eat'; }); }); },
      cam: [PIT.x, PIT.rim + 1.5, PIT.z + 1], cam2: [PIT.x, PIT.rim + 6, PIT.z + 1.5], look: [PIT.x + 0.4, PIT.floor + 0.6, PIT.z + 0.3], dur: 7, title: '구덩이', sub: '창세기 37:23–36' },
  ], () => { walk.clear(); cpose(null); stage(S, G); next(); }, { noSkip: false });
}
// c1_pit: jumping, calling, praying
function pitShout(S, G) {
  cpose('reach', 2.4);
  say([J('르우벤 형! 유다 형! 여기서 꺼내 주세요! 형들!', '', 'cry'), T('위에서 형들이 음식을 먹으며 웃는 소리가 들렸습니다. 아무도 대답하지 않았습니다.', '창세기 37:25'),
    J('…제발요. 잘못했어요. 꿈 이야기 다시는 안 할게요…', '', 'cry'),
    T('훗날 형들은 이 날을 이렇게 기억했습니다. "그가 우리에게 애걸할 때에 그 마음의 괴로움을 보고도 듣지 아니하였으므로…"', '창세기 42:21')], () => tick(S, 'shout'));
}
function pitPray(S, G) {
  cpose('kneelPray', 0, true);
  cine([{ cam: [PIT.x + 1.6, PIT.floor + 1.0, PIT.z + 1.2], look: [PIT.x + 0.6, PIT.floor + 0.8, PIT.z - 0.6], dur: 6, n: '요셉', t: '하나님… 아브라함과 이삭과, 우리 아버지 야곱의 하나님.', e: 'pray' },
    { cam: [PIT.x - 0.5, PIT.floor + 0.6, PIT.z - 1.4], look: [PIT.x + 0.6, PIT.floor + 1.1, PIT.z - 0.6], dur: 7, n: '요셉', t: '아버지에게 돌아가겠다고… 베냐민에게 금방 간다고 약속했어요. 저를 여기서 꺼내 주세요.', e: 'cry' },
    { cam: [PIT.x + 0.6, PIT.floor + 0.5, PIT.z - 0.4], look: [PIT.x + 0.6, PIT.rim + 30, PIT.z - 0.6], dur: 7, t: '동그랗게 뚫린 하늘로 구름이 천천히 흘러갔습니다.' }],
  () => { cpose(null); tick(S, 'pitPray'); });
}
// c1_pit done → sold for twenty pieces of silver (창 37:25–28), Reuben, Jacob's grief (37:29–35)
function cinSold(S, G, next) {
  const fx = DOTHAN.x, fz = DOTHAN.z, fh = hAt(fx, fz), heb = SPOTS.jacobTent, hh = hAt(heb[0], heb[1] + 4);
  const top = [PIT.x + 4.6, PIT.z + 1.2];
  const CAR = ['ishmael', 'camel1', 'camel2', 'camel3', 'midian', 'ishBoy'];
  const path=soldSteps(S,G,top,CAR);
  const road = carFilm(LEG1, 26, 1.3);
  cine([
    { fn: () => { place('reuben', PIT.x + 26, PIT.z + 14, 2.2, { vis: false }); /* 37:29 he is not with them at the meal: he comes back when it is done */ S.q.caravanOn = 1; CAR.forEach((id, i) => { place(id, 214 + i * 3.4, -155.5 + (i % 2) * 0.6, -1.55); walkTo(id, 184 + i * 3.4, -152 + (i % 2) * 0.6, id.startsWith('camel') ? 2.2 : 2.3); }); },
      cam: [fx - 2, fh + 1.8, fz - 2.6], cam2: [fx - 1, fh + 2.2, fz - 2], look: [fx, fh + 1, fz], look2: [200, hAt(200, -154) + 2, -154], dur: 8, music: 'j_dread',
      t: '그들이 앉아 음식을 먹다가 눈을 들어 본즉, 한 떼 이스마엘 족속이 길르앗에서 오는데, 그 약대들에 향품과 유향과 몰약을 싣고 애굽으로 내려가는지라.', ref: '창세기 37:25' },
    /* he gets up among them: first his face, then the ring of brothers who listen (both used to be the same picture) */
    { fn: () => { const n = G.npc('judah'); if (n) { n.sit = false; n.act = null; } }, cam: [fx + 0.14, fh + 1.52, fz + 1.43], cam2: [fx - 0.12, fh + 1.52, fz + 1.6], look: [fx - 1.96, fh + 1.36, fz + 2.78], keepFrame: true, fov: 0.62, dur: 6, n: '유다', t: '우리가 우리 동생을 죽이고 그의 피를 은익한들 무엇이 유익할까.', ref: '창세기 37:26', e: 'solemn' },
    { cam: [fx + 3.5, fh + 1.95, fz + 2.2], cam2: [fx + 3.1, fh + 1.85, fz + 2.3], look: [fx - 1.2, fh + 0.95, fz + 2.85], keepFrame: true, fov: 0.8, dur: 7, n: '유다', t: '자, 그를 이스마엘 사람에게 팔고 우리 손을 그에게 대지 말자. 그는 우리의 동생이요 우리의 골육이니라.', ref: '창세기 37:27' },
    { each:path.under, min:2.552, fn: () => { path.prepare(); ['judah', 'simeon', 'levi'].forEach((id, i) => walkTo(id, top[0] - 1 + i * 1.3, top[1] + 1.8 - i * 0.6, 2.4)); CAR.forEach((id, i) => walkTo(id, PIT.x + 9 + i * 3, PIT.z - 4.5 - (i % 2), 2.2)); },
      cam: [fx - 2.6, fh + 2.0, fz - 4.2], cam2: [fx - 2.0, fh + 1.9, fz - 3.6], look: [fx + 1.4, fh + 0.9, fz + 0.6], keepFrame: true, dur: 5, t: '형제들이 청종하였더라.', ref: '창세기 37:27', sfx: 'rope' },
    { fn:path.draw, each:path.raise, min:7.162, keepFrame:true, fov:.894, cam:path.cam, look:path.look,dur:7.54,
      t: '때에 미디안 사람 상고들이 지나는지라 그들이 요셉을 구덩이에서 끌어올리고…', ref: '창세기 37:28', sfx: 'rope' },
    { fn: () => { path.ready(); place('midian', top[0] + 2.7, top[1] - 1.6, -0.75); place('judah', top[0] + 1.75, top[1] - 0.55, 2.4); place('levi', top[0] - 1.5, top[1] + 1.7, 2.4); place('simeon', top[0] - 1.9, top[1] - 0.6, 1.6); }, who: ['judah', 'midian'],
      cam: [top[0] + 4.4, hAt(top[0], top[1]) + 1.5, top[1] + 0.6], look: [top[0] + 1.8, hAt(top[0], top[1]) + 1.3, top[1] - 0.6], dur: 4 },
    { cam: [top[0] + 0.2, hAt(top[0], top[1]) + 1.5, top[1] + 2.4], look: [top[0] + 1.4, hAt(top[0], top[1]) + 1.4, top[1]], who: 'judah', dur: 3 }, /* v18.42 no haggling over the boy */
    { cam: [top[0] + 3.4, hAt(top[0], top[1]) + 1.3, top[1] - 0.2], look: [top[0] + 1.8, hAt(top[0], top[1]) + 1.0, top[1] - 0.8], who: ['judah', 'midian'], dur: 5.5, sfx: 'coins', t: '은 이십 개에 그를 이스마엘 사람들에게 팔매', ref: '창세기 37:28', fn: () => { emote('midian', 'present', 4); setTimeout(() => emote('judah', 'present', 3), 700); } },
    { cam: [top[0] - 1.8, hAt(top[0], top[1]) + 1.4, top[1] - 1.2], look: [top[0], hAt(top[0], top[1]) + 1.4, top[1]], who: 'hero', size: 1.45, dur: 7, fov: 0.62, t: '요셉이 애걸하였으나, 형들은 듣지 아니하였습니다.', ref: '창세기 42:21', e: 'cry', each: () => { G.P.y = hAt(G.P.x, G.P.z); }, fn: () => cpose('plea', 1.314, true) },
    { fn:path.leave,each:path.march,min:3.66,cam:[top[0]+1.2,hAt(...top)+1.6,top[1]+3.2],
      look:()=>[G.P.x,G.P.y+1.02,G.P.z], keepFrame:true, dur:4 },
    { each:path.march, keepFrame:true, cam:[PIT.x+12,PIT.rim+6,PIT.z+7],cam2:[PIT.x+1,PIT.rim+8,PIT.z+10],
      look:[PIT.x-2.2,PIT.rim+1,PIT.z-5.488],look2:[PIT.x-14,PIT.rim+.71,PIT.z-4.2],fov:.823,
      dur:8.641,fadeOut:.76,t:'요셉을 데리고 애굽으로 갔더라.',ref:'창세기 37:28',music:'j_mourn' },
    { hour: 18.4, fadeIn:.62, fn: () => { path.done(); S.q.caravanOn = 0; const [x, z] = [PIT.x + 6.4, PIT.z - 1.4]; place('reuben', x, z, Math.atan2(PIT.x - x, PIT.z - z), { act: 'tearClothes', vis: true }); },
      /* v18.40 across the empty pit from its far side (the camera used to sit inside the pit wall) */ cam: [PIT.x - 4.6, Math.max(PIT.rim, hAt(PIT.x - 4.6, PIT.z + 0.8)) + 2.3, PIT.z + 0.8], look: [PIT.x + 6.4, PIT.rim + 1.0, PIT.z - 1.4], dur: 6, t: '르우벤이 돌아와서 구덩이에 이르러 본즉 거기 요셉이 없는지라. 옷을 찢고', ref: '창세기 37:29' },
    { cam: [PIT.x + 9.4, PIT.rim + 1.7, PIT.z - 3.2], look: [PIT.x + 6.4, PIT.rim + 1.3, PIT.z - 1.4], dur: 6, n: '르우벤', t: '아이가 없도다! 나는 나는 어디로 갈까!', ref: '창세기 37:30', e: 'cry' },
    { hour: 21, fn: () => { const n = G.npc('reuben'); if (n) n.act = null; stage(S, G); }, cam: [fx + 6, fh + 3, fz + 6], cam2: [fx + 4, fh + 2.2, fz + 4], look: [fx, fh + 0.8, fz], dur: 6, t: '그들이 요셉의 옷을 취하고 수염소를 죽여 그 옷을 피에 적시고, 그 채색옷을 보내어 그 아비에게로 가져다가', ref: '창세기 37:31–32' },
    { hour: 10, fn: () => { S.q.heb = 1; S.q.broShow = 1; ['judah', 'reuben', 'simeon', 'levi', 'dan', 'naphtali', 'gad', 'asher', 'issachar', 'zebulun'].forEach((id, i) => place(id, heb[0] - 3 + (i % 5) * 1.5, heb[1] + 5 + Math.floor(i / 5) * 1.6, Math.PI));
        place('jacob', heb[0], heb[1] + 2.6, 0); place('benjamin', heb[0] - 2.6, heb[1] + 3.0, 1.75); }, /* v18.76 Benjamin stands left of his father (he stood on the basin's stool and blocked the shot) */
      cam: [heb[0] + 4, hh + 1.7, heb[1] + 9], cam2: [heb[0] + 2.4, hh + 1.6, heb[1] + 7.2], look: [heb[0], hh + 1.2, heb[1] + 3], dur: 7, n: '형들', t: '우리가 이것을 얻었으니, 아버지의 아들의 옷인가 아닌가 보소서…', ref: '창세기 37:32', e: 'solemn' },
    { cam: [heb[0] - 1.2, hh + 1.6, heb[1] + 4.8], look: [heb[0], hh + 1.5, heb[1] + 2.6], dur: 7, fov: 0.62, n: '야곱', t: '내 아들의 옷이라. 악한 짐승이 그를 먹었도다. 요셉이 정녕 찢겼도다!', ref: '창세기 37:33', e: 'cry', fadeOut: 0.6, fn: () => { const n = G.npc('jacob'); if (n) n.act = 'tearClothes'; } },
    /* …and the day goes down: he sits on the ground in sackcloth, his sons stand about him (37:34–35, in the order of the verses; his words used to be told twice) */
    { hour: 18.1, fadeIn: 0.9, fn: () => { const n = npcSet('jacob', { look: LOOK.jacobMourn }); if (n) n.act = 'mourn';
        [['reuben', -2.9, 1.7], ['judah', 2.7, 1.9], ['simeon', -4.1, 2.9], ['levi', 3.9, 3.2], ['dan', -4.9, 4.2], ['naphtali', 4.6, 4.5]].forEach(([id, x, z]) => place(id, heb[0] + x, heb[1] + z, Math.atan2(-x, 2.6 - z)));
        ['gad', 'asher', 'issachar', 'zebulun'].forEach((id, i) => place(id, heb[0] + 9 + i, heb[1] + 13, Math.PI)); },
      cam: [heb[0] + 3.4, hh + 1.5, heb[1] + 7.6], cam2: [heb[0] + 2.7, hh + 1.35, heb[1] + 6.7], look: [heb[0] - 0.3, hh + 0.85, heb[1] + 2.6], keepFrame: true, dur: 7,
      t: '자기 옷을 찢고 굵은 베로 허리를 묶고 오래도록 그 아들을 위하여 애통하니', ref: '창세기 37:34' },
    { cam: [heb[0] - 4.2, hh + 0.9, heb[1] + 4.8], look: [heb[0] - 2.6, hh + 0.8, heb[1] + 3.0], dur: 3.4, fn: () => { const n = G.npc('benjamin'); if (n) n.act = 'weep'; } },
    { fn: () => { walkTo('reuben', heb[0] - 1.15, heb[1] + 1.95, 0.9, n => { n.face = n.homeFace = Math.atan2(1.15, 0.65); n.act = 'kneelRest'; }); walkTo('judah', heb[0] + 1.2, heb[1] + 2.0, 0.9, n => { n.face = n.homeFace = Math.atan2(-1.2, 0.6); n.act = 'kneelRest'; }); },
      cam: [heb[0] - 3.1, hh + 1.75, heb[1] + 6.2], cam2: [heb[0] - 2.5, hh + 1.6, heb[1] + 5.6], look: [heb[0] + 0.1, hh + 0.85, heb[1] + 2.4], keepFrame: true, dur: 5.6, t: '모든 자녀가 위로하되 그가 그 위로를 받지 아니하여 가로되', ref: '창세기 37:35' },
    { cam: [heb[0] + 0.9, hh + 1.15, heb[1] + 4.7], look: [heb[0], hh + 0.95, heb[1] + 2.6], dur: 8, n: '야곱', t: '내가 슬퍼하며 음부에 내려 아들에게로 가리라.', ref: '창세기 37:35', e: 'cry' },
    { cam: [heb[0] + 6, hh + 4, heb[1] + 11], cam2: [heb[0] + 11, hh + 9.5, heb[1] + 18], look: [heb[0], hh + 1, heb[1] + 2], dur: 6.5, t: '그 아비가 그를 위하여 울었더라.', ref: '창세기 37:35', fadeOut: 1.5 },
    { hour: 17.6, fn: () => { GG.Cine.hold = true; /* v18.24 from the prayer in the pit to Egypt: one unbroken chain of scenes, no control in between */ S.q.heb = 0; S.q.broShow = 0; const n = npcSet('jacob', { look: LOOK.jacob }); if (n) n.act = null; const b = G.npc('benjamin'); if (b) b.act = null; G.npcShow('reuben', undefined); road.start(); },
      each: road.each, fadeIn: 1.2, cam: road.cam(2.7, 3.3, 1.95), look: road.look(4, 1.15), keepFrame: true, fov: 0.78, dur: 6, music: 'j_caravan', t: '그 시각, 요셉은 줄에 묶인 채 약대 뒤를 따라 걷고 있었습니다.', ref: '창세기 37:28' },
  ], () => { road.stop(); next(); });
}

// ------------------------------------------------------------------ c1_caravan · bound behind the camels
const CAR_IDS = ['ishmael', 'midian', 'camel1', 'camel2', 'camel3', 'ishBoy']; const CAR_GAP = { ishmael: 0, midian: 5, camel1: 10, camel2: 15, camel3: 20, ishBoy: 35 }; const CAR_ME = 27;
const LEG1 = [[150, -138], [130, -124], [112, -104], [96, -84], [80, -60], [64, -34], [60, -28]];
const LEG2 = [[34, 62], [30, 76], [20, 92], [10, 108], [-2, 115], [-6, 118]];
function caravanStart(S, G, resume) {
  S.q.caravanOn = 1; S.q.bound = 1; const leg = RT.legOver || (S.q.night ? LEG2 : LEG1);
  let i0 = 0; if (resume && RT.car && RT.car.leg === leg) i0 = RT.car.i; else if (resume) { let bd = 1e9; leg.forEach((p, i) => { const d = Math.hypot(p[0] - G.P.x, p[1] - G.P.z); if (d < bd) { bd = d; i0 = i; } }); }
  const p0 = leg[i0], p1 = leg[Math.min(leg.length - 1, i0 + 1)], a = Math.atan2(p1[0] - p0[0], p1[1] - p0[1]);
  RT.car = { leg, i: i0 + 1, done: false, wait: 0 }; RT.crumbs = [];
  for (let k = 0; k < 40; k++) RT.crumbs.push({ x: p0[0] - Math.sin(a) * k * 0.6, z: p0[1] - Math.cos(a) * k * 0.6 });
  CAR_IDS.forEach(id => { const c = RT.crumbs[Math.min(RT.crumbs.length - 1, CAR_GAP[id])]; place(id, c.x, c.z, a); });
  const tail = RT.crumbs[CAR_ME];
  if (!resume || Math.hypot(G.P.x - tail.x, G.P.z - tail.z) > 9) G.teleport(tail.x, tail.z, a);
  cpose('bound', 0, true);
}
// the guide points at Joseph's own place on the rope (behind the last camel), not at the leader: walking up to the leader
// used to leave the boy ahead of the camels, the leader waiting for him behind and the rope holding him in front — a dead end
function carSlot() { const c = RT.crumbs[Math.min(RT.crumbs.length - 1, CAR_ME)]; return c ? { x: c.x, z: c.z } : null; }
function caravanTarget(S) { return carSlot() || (n => n ? { x: n.x, z: n.z } : null)(Gm().npc('ishmael')); }
function caravanUpdate(dt, S, G) {
  const C = RT.car; if (!C || S.step !== 'c1_caravan') return;
  const lead = G.npc('ishmael'); if (!lead) return; const P = G.P;
  const tailN = G.npc('camel3'), dTail = tailN ? Math.hypot(P.x - tailN.x, P.z - tailN.z) : 0;
  const busy = GG.UI.busy() || GG.Cine.on;
  // the leader walks the road and waits for the boy on the rope
  if (!C.done) {
    // wait only for a boy who lags behind his place on the rope (one who has walked ahead is no reason to stop)
    const wp = C.leg[C.i], slot = carSlot(), dSlot = slot ? Math.hypot(P.x - slot.x, P.z - slot.z) : dTail;
    const behind = !slot || Math.hypot(P.x - lead.x, P.z - lead.z) > Math.hypot(slot.x - lead.x, slot.z - lead.z);
    const wait = busy || (dTail > 6.2 && dSlot > 4 && behind);
    if (wait) { lead.walk = null; }
    else if (!lead.walk) { G.npcWalk('ishmael', wp[0], wp[1], () => { C.i++; if (C.i >= C.leg.length) C.done = true; }, 2.45); if (lead.walk) lead.walk.solid = false; }
  }
  // breadcrumb train
  const last = RT.crumbs[0]; if (!last || Math.hypot(lead.x - last.x, lead.z - last.z) > 0.6) { RT.crumbs.unshift({ x: lead.x, z: lead.z }); if (RT.crumbs.length > 60) RT.crumbs.pop(); }
  CAR_IDS.forEach((id, k) => { if (!k) return; const n = G.npc(id); if (!n) return; const c = RT.crumbs[Math.min(RT.crumbs.length - 1, CAR_GAP[id])]; const d = Math.hypot(c.x - n.x, c.z - n.z);
    if (d > 0.35) { G.npcWalk(id, c.x, c.z, null, clamp(d * 1.6, 0.6, 4.2)); if (n.walk) n.walk.solid = false; } });
  /* v18.73 the traders' made-up talk on the road and Joseph's look back at Hebron are gone (37:25–28 only: the caravan, silent) */
  /* v18.38 the walk on the rope: Joseph walks this stretch himself; if he stands still the rope drags him on after a while */
  if (RT.ropeDone) { RT.ropeT = (RT.ropeT || 0) + dt; if (RT.ropeT > 50 && !busy) C.done = true; if (C.done && !busy) { const f = RT.ropeDone; RT.ropeDone = null; RT.legOver = null; RT.car = null; RT.ropeT = 0; GG.UI.hint(null); f(); return; } return; }
  // arrivals
  if (C.done && !S.q.night && Math.hypot(P.x - SPOTS.caravanNight[0], P.z - SPOTS.caravanNight[1]) < 26 && !busy) { C.done = false; cinCaravanNight(S, G); }
  if (S.q.night && !S.q.reveal && Math.hypot(P.x - SPOTS.egyptGate[0], P.z - SPOTS.egyptGate[1]) < 13 && !busy) cinReveal(S, G);
}
// v16.1: the road to Egypt is a cutscene now (walking two long legs behind the camels was the slowest part of the game):
// leaving Dothan on the rope → the long road south, looking back toward Hebron → the night by the fire (as before) → crossing
// the desert → Egypt revealed → the slave market.
function stageCar(x, z, a, bound) { CAR_IDS.forEach(id => { const g = CAR_GAP[id] * 0.6; place(id, x - Math.sin(a) * g, z - Math.cos(a) * g, a); });
  const g = CAR_ME * 0.6; Gm().teleport(x - Math.sin(a) * g, z - Math.cos(a) * g, a); if (bound) cpose('bound', 0, true); }
/* the caravan on the move, for the camera: everybody follows one track, one behind the other, Joseph on the rope behind the last camel
   (in these films they used to stand still in a row). s0 = how far the leader has come along the leg, v = metres a second. */
function carTrack(leg) {
  const p = [], s = [0]; for (let i = 0; i < leg.length - 1; i++) { const a = leg[Math.max(0, i - 1)], b = leg[i], c = leg[i + 1], d = leg[Math.min(leg.length - 1, i + 2)];
    for (let k = 0; k < 14; k++) { const t = k / 14, u = t * t, w = u * t; p.push([0, 1].map(q => 0.5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * u + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * w))); } }
  p.push(leg[leg.length - 1]); for (let i = 1; i < p.length; i++) s.push(s[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]));
  const pt = m => { let i = 1; while (i < p.length - 1 && s[i] < m) i++; const k = (m - s[i - 1]) / Math.max(0.01, s[i] - s[i - 1]); return [p[i - 1][0] + (p[i][0] - p[i - 1][0]) * k, p[i - 1][1] + (p[i][1] - p[i - 1][1]) * k]; };
  return m => { const q = pt(m), a = pt(m - 0.9), b = pt(m + 0.9); return [q[0], q[1], Math.atan2(b[0] - a[0], b[1] - a[1])]; };
}
function carFilm(leg, s0, v) {
  const at = carTrack(leg), me = CAR_ME * 0.6; let clock = 0;
  const now = () => s0 + v * Math.max(0, GG.Cine.T - clock), my = d => { const q = at(now() - me + (d || 0)); return [q[0], hAt(q[0], q[1]), q[1], q[2]]; };
  const each = () => { const G = Gm(), P = G.P, d = now(); CAR_IDS.forEach(id => { const n = G.npc(id); if (!n) return; const q = at(d - CAR_GAP[id] * 0.6); n.x = q[0]; n.z = q[1]; n.y = hAt(n.x, n.z); n.face = n.homeFace = q[2]; n.cineSpeed = v; if (n.col) { n.col.x = n.x; n.col.z = n.z; } });
    const q = my(); P.x = q[0]; P.z = q[2]; P.y = P.airTop = q[1]; P.face = q[3]; P.spd = P.travelSpeed = v; };
  return { at, my, each,
    start() { const G = Gm(), S = G.S(); clock = GG.Cine.T; RT.car = null; RT.onRope = 1; S.q.caravanOn = 1; S.q.bound = 1; CAR_IDS.forEach(id => { const q = at(s0 - CAR_GAP[id] * 0.6), n = place(id, q[0], q[1], q[2], { vis: true }); if (n) n.atWork = true; }); const q = at(s0 - me); G.teleport(q[0], q[1], q[2]); cpose('bound', 0, true); each(); },
    stop() { const G = Gm(); CAR_IDS.forEach(id => { const n = G.npc(id); if (n) { n.cineSpeed = 0; n.atWork = false; n.forceVis = undefined; } }); G.P.spd = G.P.travelSpeed = 0; RT.onRope = 0; },
    /* a camera that walks along with him: a = the angle off his nose, r = how far, y = how high, l = where he looks at (m ahead of him) */
    cam: (a, r, y) => () => { const q = my(), f = q[3] + a, x = q[0] + Math.sin(f) * r, z = q[2] + Math.cos(f) * r; return [x, Math.max(q[1], hAt(x, z)) + y, z]; }, look: (l, y) => () => { const q = my(l), p = my(); return [q[0], (q[1] + p[1]) / 2 + y, q[2]]; } };
}
function cinJourney(S, G) {
  if (GG.Cine.on) return; if (S.q.reveal) { if (S.step === 'c1_caravan') Gm().go('c1_market'); return; } /* v18.24 (a save from after the border goes on to the market) */ RT.car = null; S.q.caravanOn = 1; S.q.bound = 1; GG.UI.hint(null); GG.Cine.hold = true; // one long cutscene to the market
  if (S.q.night) { afterNight(S, G); return; }
  const w = carFilm(LEG1, 44, 1.3), m = w.at(41), h = hAt(m[0], m[1]), sx = Math.cos(m[2]), sz = -Math.sin(m[2]);
  cine([
    { fn: w.start, each: w.each, cam: w.cam(-0.62, 2.5, 1.5), look: w.look(0, 1.25), keepFrame: true, fov: 0.62, dur: 4.2, music: 'j_caravan' },
    { each: w.each, cam: [m[0] + sx * 15, h + 5.4, m[1] + sz * 15], cam2: [m[0] + sx * 17, h + 7.4, m[1] + sz * 17], look: [m[0] - 1, h + 1.2, m[1]], keepFrame: true, fov: 0.95, dur: 6.6,
      t: '이스마엘 대상은 광야를 지나 애굽으로 내려갔습니다.', ref: '창세기 37:25, 28' }],
  () => { w.stop(); cinCaravanNight(S, G, () => afterNight(S, G)); });
}
function afterNight(S, G) {
  const w = carFilm(LEG2, 34, 1.3), m = w.at(32), h = hAt(m[0], m[1]), sx = Math.cos(m[2]), sz = -Math.sin(m[2]);
  cine([
    { fn: w.start, each: w.each, cam: w.cam(2.62, 3.6, 2.15), look: w.look(5, 1.1), keepFrame: true, fov: 0.8, dur: 6.2, fadeIn: 0.8, music: 'j_caravan', t: '여러 날을 걸어 광야를 건넜습니다. 모래 너머로 초록빛이 비치기 시작했습니다.' }],
    () => { w.stop(); const g = SPOTS.egyptGate, a = LEG2[0], b = LEG2[1], ang = Math.atan2(b[0] - a[0], b[1] - a[1]); stageCar(g[0] + 1, g[1] - 4, ang, true); cinReveal(S, G, () => { stageCar(SPOTS.market[0] + 6, SPOTS.market[1] - 9, -0.4, true); S.q.reveal = 1; S.q.atMkt = 1; GG.Cine.hold = true; if (S.step === 'c1_caravan') Gm().go('c1_market'); }); });
}
function cinReveal(S, G, then) {
  S.q.reveal = 1; const P = G.P, p0 = [P.x, P.z, P.face, P.cpose], w = carFilm(LEG2, 42, 1.25), back = w.cam(2.98, 4.9, 2.2), ahead = w.look(6, 0.9); let b0 = null;
  /* the caravan walks on down into the green land: the lens leaves Joseph's shoulder and climbs over the line of men and camels (it used to start beside him and fly over an empty fence) */
  cine([
    { fn: () => { w.start(); b0 = back(); }, each: w.each, keepFrame: true, cam: t => { const k = sst(1.6, 8.6, t), q = back(); return [lerp(q[0], b0[0] - 20, k), lerp(q[1], b0[1] + 25, k * k), lerp(q[2], b0[2] + 9, k)]; },
      look: t => { const k = sst(1.4, 7.6, t), q = ahead(); return [lerp(q[0], -80, k), lerp(q[1], 0, k), lerp(q[2], 84, k)]; }, fov: 0.92, dur: 8.8, music: 'j_egypt', title: '애굽', sub: '나일 강의 땅',
      t: '광야가 끝나는 곳에, 끝없이 푸른 땅이 펼쳐졌습니다.' },
    { each: w.each, cam: [-58, 15, 92], cam2: [-72, 13, 70], look: [-108, 3, 34], look2: [-116, 3, 14], dur: 6, t: '강을 따라 늘어선 종려나무와 푸른 밭, 흰 벽의 집들.' },
    { each: w.each, cam: [-70, 5, -146], cam2: [-84, 7, -150], look: [-205, 20, -172], fov: 0.85, dur: 6.4, ease: 'lin', t: '그리고 저 멀리, 하늘을 찌르는 거대한 돌산이 서 있었습니다.' }, // v34 (it was said but never seen: 250 m away in the haze)
    { each: w.each, keepFrame: true, cam: w.cam(-0.55, 2.3, 1.45), look: w.look(0, 1.36), dur: 4.4, fov: 0.62 },
  ], () => { w.stop(); G.UI.quest(); if (then) then(); else { G.teleport(p0[0], p0[1], p0[2]); P.cpose = p0[3]; } });
}
// c1_market · sold again (창 37:36; 39:1)
function cinMarket(S, G) {
  GG.Cine.hold = false; // The market owns the final fade, including an immediate skip.
  const bx = SPOTS.block[0], bz = SPOTS.block[1] - 2, bh = hAt(bx, bz) + 0.9;
  // A passage through the spectators. Follow Potiphar through the gap,
  // then hold on him as he looks up at Joseph. No one has to walk through
  // the other onlookers or the baskets in the market.
  const crowd = [], entrance=bx+.82, walkZ=bz+3.04;
  const buyer=()=>{
    const n=G.npc('potiphar');
    return [n.x,n.y+1.27,n.z];
  };
  cine([
    { fn: () => { S.q.caravanOn = 0; S.q.bound = 1; RT.car = null; G.teleport(bx + 0.6, bz + 0.5, 0); G.P.y = bh; cpose('bound', 0, true); place('auctioneer', bx - 1.3, bz + 0.2, 0.4);
        place('ishmael', bx + 3.2, bz + 2.2, -0.6); for (let i = 0; i < 7; i++) { const id = 'mkC' + i; if (!G.npc(id)) G.spawnNPC({ id, name: '구경꾼', look: [LOOK.farmer, LOOK.woman, LOOK.official, LOOK.elder, LOOK.farmerThin, LOOK.maid, LOOK.priest][i], x: bx+[-4.36,-2.97,-1.91,-.68,2.31,3.48,4.54][i], z: bz+[4.25,4.9,4.16,5.04,5.56,4.07,5.21][i], face: Math.PI + (i - 3) * 0.19, noTalk: true, noTag: true, show: s => s.step === 'c1_market' }); crowd.push(id); } },
      cam: [bx + 2, bh + 2, bz + 11], cam2: [bx + 1, bh + 1.4, bz + 8], look: [bx, bh + 1.2, bz], dur: 7, sfx: 'crowd', music: 'j_egypt',
      t: '애굽의 장터. 이스마엘 상인들은 요셉을 장터에 세웠습니다.' },
    { cam: [bx + 0.9, bh + 0.5, bz + 3.4], cam2: [bx + 0.7, bh + 0.55, bz + 3.1], look: [bx - 1.3, bh + 1.5, bz + 0.2], fov: 0.8, dur: 6, fn: () => emote('auctioneer', 'wave', 4), /* from among the buyers: he turns to the boy while he cries his price, and from the other side only the back of his head was seen */ ...EG('auctioneer', '헴! 헴 네페르! 가나안의 젊은 종입니다!', '종입니다! 좋은 종! 가나안에서 온 젊은 종입니다!', 'shout') },
    { cam: [bx + 2.6, bh + 0.6, bz + 2.2], look: [bx + 0.6, bh + 1.3, bz + 0.5], dur: 6, fov: 0.62, t: '사람들이 요셉의 팔을 만져 보고, 이를 들여다보고, 값을 불렀습니다. 요셉은 땅만 내려다보았습니다.' },
    { fn: () => {
        place('potiphar', entrance, bz+9.52, Math.PI, {vis:true});
        walkTo('potiphar',entrance,walkZ,1.52,n=>{
          face('potiphar',G.P.x,G.P.z);
          GG.Gaze?.at(n,'hero',5.5);
        });
        G.sfx('crowd');
      }, who:'potiphar',cam:[bx-.91,bh+1.77,bz+1.06],cam2:[bx-.43,bh+.94,bz+.99],
      look:buyer,fov:.75,dur:5 },
    { cam:[bx+2.57,bh+.76,bz+1.6],cam2:[bx+2.27,bh+.72,bz+1.73],look:buyer,
      who:'potiphar',dur:5,fov:.675,fn:()=>{
        const n=G.npc('potiphar');
        if(n.walk&&n.z>walkZ+.42)place('potiphar',entrance,walkZ,Math.PI);
        face('potiphar',G.P.x,G.P.z);
        GG.Gaze?.at(n,'hero',5);
        G.sfx('coins');
      } }, /* v18.72 (Potiphar's questions and Joseph's chosen answer were not in Scripture) */
    { cam: [bx + 8, bh + 5, bz + 12], cam2: [bx + 6, bh + 9, bz + 16], look: [bx, bh, bz], dur: 8, t: '요셉이 이끌려 애굽에 내려가매, 바로의 신하 시위대장 애굽 사람 보디발이 그를 그리로 데려간 이스마엘 사람의 손에서 그를 사니라.', ref: '창세기 39:1', fadeOut: 1.6 },
  ], () => {
    // Do not reveal the market again to start another fade. The new view
    // and the question are installed together before the next render.
    crowd.forEach(id => G.removeNPC(id)); G.npc('potiphar').forceVis=undefined;
    S.q.bound=0;cpose(null);G.musicOverride=null;G.camBlend=null;
    S.time=G.clockTo(S,16.4,0);
    G.teleport(SPOTS.pGate[0],SPOTS.pGate[1]-5,Math.PI+.59);
    G.go('c2_arrive');G.snapCam();
  });
}

// ------------------------------------------------------------------ 2장 · Potiphar's house
WORDS.irp = ['이르프 · 포도주', '포도주. 잔칫상에 빠지지 않는 말이에요.', 'stew']; WORDS.dab = ['데브 · 무화과', '무화과. 보디발 나리가 제일 좋아하는 과일이에요.', 'berry'];
function ledgerPuzzle(S, G) {
  const sh = S.q.shelf || {};
  say([N('scribe', '내 장부에는 이렇게 적혀 있네. 포도주 열넷, 기름 열둘, 곡식 스물둘, 무화과 아홉.', '', 'weary'),
    { n: '요셉', t: `내가 센 것과 다른 것은? (포도주 ${sh.wine} · 기름 ${sh.oil} · 곡식 ${sh.grain} · 무화과 ${sh.figs})`, choices: [
      { t: '포도주', ok: false, fb: '포도주는 열넷. 장부와 같아요.' }, { t: '기름과 무화과', ok: true }, { t: '곡식', ok: false, fb: '곡식 자루는 스물둘. 장부와 같아요.' }, { t: '모두 맞아요', ok: false, fb: '다시 한 번 장부와 선반의 수를 견주어 보세요.' }] },
    N('scribe', '기름이 셋, 무화과가 셋 모자란다고…? 그럼 누가 훔쳐 갔단 말인가!', '', 'fear'),
    { n: '', t: '모자란 기름 셋과 무화과 셋은 어디로 갔을까요?', choices: [
      { t: '"지난 잔치 때 부엌으로 내간 것을 장부에 적지 않으셨어요. 부엌에서 기름병 셋과 무화과 바구니 셋을 보았어요."', ok: true },
      { t: '"누군가 훔쳐 간 게 틀림없어요."', ok: false, fb: '증거 없이 사람을 의심하면 안 돼요. 요셉은 오늘 부엌에서 일하며 본 것을 떠올렸어요.' }] },
    N('scribe', '아이고! 맞다, 지난번 잔치 때…! 내 정신 좀 봐. 히브리 청년, 자네는 눈이 밝기도 하구먼.', '', 'laugh'),
    N('potiphar', '…장부가 맞았다고? 저 종이 셈을 했단 말이냐.', '', 'awe')], () => tick(S, 'ledger'));
}
function cinPotiphar(S, G, next) {
  const hx = -28, hz = 41.6, hh = hAt(hx, hz);
  fade(() => { S.time = GG.Game.clockTo(S, 17.6, 0); place('potiphar', -28, 39.4, 0, { sit: true }); G.teleport(-28, 43.4, Math.PI); }, () => cine([
    /* both takes are set inside the hall by hand: the automatic framing pulled them in past Joseph (he stands at hz + 1.8), so the film about him showed only his master */
    { inside: true, keepFrame: true, cam: [hx - 1.15, hh + 1.5, hz - 0.7], cam2: [hx - 0.95, hh + 1.48, hz - 0.3], look: [hx, hh + 1.38, hz + 1.8], fov: 0.72, dur: 6, music: 'j_house', t: '여호와께서 요셉과 함께하시므로 그가 형통한 자가 되어 그 주인 애굽 사람의 집에 있으니', ref: '창세기 39:2' },
    { inside: true, keepFrame: true, cam: [hx + 0.55, hh + 1.62, hz + 3.1], cam2: [hx + 0.5, hh + 1.55, hz + 2.85], look: [hx - 0.15, hh + 1.05, hz - 2.2], fov: 0.8, dur: 6, t: '그 주인이 여호와께서 그와 함께하심을 보며, 또 여호와께서 그의 범사에 형통케 하심을 보았더라.', ref: '창세기 39:3' },
  ], next));
}
const WANT = { guest1: { eg: '이르프!', ko: '포도주!', item: '포도주 항아리', prop: 'jar', arms: true }, guest2: { eg: '무… 무 네페르.', ko: '물… 좋은 물.', item: '물동이', prop: 'jarHead' },
  guest3: { eg: '타! 타 네페르!', ko: '빵! 좋은 빵!', item: '빵 바구니', prop: 'basket' }, potiphar: { eg: '데브.', ko: '무화과.', item: '무화과 쟁반', prop: 'basket' } };
const WANT_ORDER = ['guest1', 'guest2', 'guest3', 'potiphar'];
function banquetStart(S, G, re) {
  const go = () => { S.q.served = S.q.served || 0; S.q.want = WANT_ORDER[S.q.served]; S.q.carry = null; G.P.carry = null; askNext(S); };
  if (re) { go(); return; }
  fade(() => { S.time = GG.Game.clockTo(S, 19.3, 0); G.teleport(-38.3, 42.8, -Math.PI / 2); }, () => say([N('ameni', '요셉, 잘 들어라. 손님들은 애굽 말로만 주문할 게다. 마당 쓸고 자루 나르며 배운 말, 기억하지? 「이르프」는 포도주, 「데브」는 무화과다.', '', 'whisper'),
    N('ameni', '무와 타는 알지? 시중 상에서 알맞은 것을 들고 가서 손님께 드려라.', '', 'tender')], () => { learn('irp'); learn('dab'); go(); }));
}
// v16.6: the order stays above the guest's head until it is served; v18.14 the table names the dishes without their Egyptian
// word, so the player has to remember what 「이르프」, 「무」, 「타」, 「데브」 mean
function askNext(S) { const w = WANT[S.q.want]; if (!w) return; const id = S.q.want; const keep = () => { if (Gm().S().step === 'c2_banquet' && Gm().S().q.want === id && !GG.UI.busy()) bubble(id, w.eg, 6); }; setTimeout(keep, 600); clearInterval(RT.ordT); RT.ordT = setInterval(() => { if (Gm().S().step !== 'c2_banquet' || Gm().S().q.want !== id) { clearInterval(RT.ordT); return; } keep(); }, 5500); GG.UI.quest(); }
function serveTable(S, G) {
  const keys = WANT_ORDER.map(k => WANT[k].item); keys.sort();
  const w0 = WANT[S.q.want]; /* v18.14 the dishes are listed without their Egyptian words: the player has to remember them */
  GG.UI.choose(`무엇을 들고 갈까? · 지금 주문: 「${w0 ? w0.eg : '…'}」`, keys, i => { const it = keys[i]; const w = Object.values(WANT).find(x => x.item === it);
    S.q.carry = it; G.P.carry = w.prop; G.P.carryArms = !!w.arms; G.sfx('pickup'); G.UI.quest(); });
}
for (const id of WANT_ORDER) steps.c2_banquet.talk = Object.assign(steps.c2_banquet.talk || {}, { [id]: (S, G) => serveGuest(S, G, id) });
function serveGuest(S, G, id) {
  const w = WANT[id];
  if (id !== S.q.want) { say([N(id === 'potiphar' ? 'potiphar' : id, id === 'potiphar' ? '손님들부터 모셔라.' : '…나는 아직 괜찮다.')]); return; }
  if (!S.q.carry) { say([EG(id, w.eg, '', 'calm'), T('무엇을 원하는 걸까? 시중 상으로 가서 알맞은 것을 들고 오세요.')]); return; }
  if (S.q.carry !== w.item) { const had = S.q.carry; S.q.carry = null; G.P.carry = null; G.UI.quest(); say([EG(id, '이아! ' + w.eg, '아니! ' + w.ko, 'angry'), T(`가져온 것은 ${had}. 손님은 다른 것을 원해요. 시중 상으로 돌아가 다시 골라 보세요.`)]); return; }
  G.P.carry = null; S.q.carry = null; G.sfx(w.prop === 'jar' || w.prop === 'jarHead' ? 'pour' : 'pickup'); act('pick', 0.8); S.q.served++;
  const praise = { guest1: [EG('guest1', '네페르! 이르프 네페르!', '좋다! 좋은 포도주로군!', 'happy')], guest2: [N('guest2', '…히브리 사람이 따른 물이라. 그래도 정성스럽군.', '', 'cold')],
    guest3: [EG('guest3', '타 네페르! 하하!', '좋은 빵이다! 하하!', 'laugh')], potiphar: [N('potiphar', '…데브. 내가 무화과를 좋아하는 걸 어찌 알았느냐.', '', 'tender')] }[id];
  say(praise, () => { if (S.q.served < 4) { S.q.want = WANT_ORDER[S.q.served]; askNext(S); } else { S.q.want = null; G.UI.quest(); G.checkStep(); } });
}
function banquetEnd(S, G, next) {
  say([N('guest1', '보디발, 이 종은 어디서 구했나? 애굽 말도 서툰 이방인이 손님 마음을 이리 잘 읽다니. 바로의 궁에도 이런 자는 드물 걸세.', '', 'happy'),
    N('potiphar', '…요셉. 앞으로 나오너라.'),
    N('potiphar', '오늘부터 너는 내 집의 총무다. 내 집과 내 모든 소유를 네 손에 맡긴다.', '창세기 39:4'),
    T('요셉이 그 주인에게 은혜를 입어 섬기매, 그가 요셉으로 가정 총무를 삼고 자기 소유를 다 그 손에 위임하니', '창세기 39:4'),
    N('ameni', '(눈시울을 붉히며) …네 하나님이 정말 너와 함께 계시는구나.', '', 'tender')], () => { G.setOutfit('josephSteward'); G.sfx('fanfare'); S.q.carry = null; next(); });
}
// c2_manage
function assignPuzzle(S, G) {
  GG.UI.puzzle({ title: '일꾼들에게 일 맡기기', hint1: '이 사람에게 어떤 일이 맞을까요?', okText: '이대로 일 맡기기', doneMsg: '모두에게 알맞은 일을 찾았어요!', hint: '왼쪽의 일꾼을 고르고, 그 사람에게 가장 잘 맞는 일(오른쪽)을 고르세요',
    syms: [{ id: 'cook', t: '요리사 헤누 · 혀가 예민해 맛을 잘 본다', m: 'feast', h: '헤누는 맛을 잘 봐요. 음식과 관계된 일이 좋겠지요?' },
      { id: 'gard', t: '정원지기 앙쿠 · 물길을 손금 보듯 안다', m: 'water', h: '앙쿠는 물길을 잘 알아요.' },
      { id: 'boy', t: '소 치는 아이 파이 · 소들이 졸졸 따른다', m: 'cattle', h: '소들이 따르는 아이에게는…' },
      { id: 'weave', t: '베 짜는 여인 타뮈 · 손끝이 섬세하다', m: 'linen', h: '섬세한 손끝은 무엇을 짜는 데 쓰일까요?' },
      { id: 'scr', t: '서기관 이피 · 글과 셈을 안다 (눈은 침침하다)', m: 'ledger', h: '글과 셈을 아는 사람에게는 기록을 맡겨요. 대신 곳간은 함께 세어 주면 되지요.' }],
    means: [{ id: 'water', t: '밭과 정원 물대기' }, { id: 'feast', t: '잔치 음식 준비' }, { id: 'ledger', t: '곳간 기록 (요셉이 함께 셈)' }, { id: 'cattle', t: '외양간 돌보기' }, { id: 'linen', t: '세마포 짜기' }] },
  () => { say([T('일꾼들은 저마다 잘하는 일을 맡자 신이 나서 일했습니다. 보디발의 집이 하루가 다르게 달라졌습니다.')], () => tick(S, 'assign')); });
}
function quarrel(S, G) {
  const ck = G.npc('cook'), gd = G.npc('gardener'); if (ck) { ck.act = 'point'; ck.face = ck.homeFace = gd ? Math.atan2(gd.x - ck.x, gd.z - ck.z) : ck.face; } if (gd) { gd.act = 'point'; gd.face = gd.homeFace = ck ? Math.atan2(ck.x - gd.x, ck.z - gd.z) : gd.face; } /* v18.35 they stay where the player found them (the cook used to vanish to the pool) */
  say([N('cook', '연못 물을 부엌에 써야겠어요! 잔치가 코앞인데 우물만으로는 모자라요!', '', 'angry'), N('gardener', '안 돼요! 연못 물을 퍼 가면 연꽃이 다 말라 죽어요! 마님이 아끼시는 연꽃이란 말이에요!', '', 'angry'),
    { n: '', t: '어떻게 해결할까요?', choices: [
      { t: '"아침에는 부엌이 우물물을 먼저 쓰고, 연못은 앙쿠가 돌보세요. 그리고 샤두프로 수로 물을 길어 올려 연못을 채워요."', ok: true },
      { t: '"헤누, 요리가 더 중요하니 연못 물을 쓰세요."', ok: false, fb: '앙쿠의 얼굴이 굳었습니다. 한쪽 편만 들면 다툼은 끝나지 않아요.' },
      { t: '"둘 다 그만! 오늘은 아무도 물을 쓰지 마세요."', ok: false, fb: '그러면 잔치도 정원도 망가져요. 둘 다 살리는 길은 없을까요?' }] },
    N('gardener', '샤두프로…? 아, 동쪽 담 곁의 그 두레박 장대 말이에요? 그거면 수로 물을 금방 퍼 올리겠네요!', '', 'happy'), N('cook', '흠… 아침에 우물을 먼저 쓴다면야. 좋아요, 총무님.', '', 'calm')],
  () => { const c = G.npc('cook'), g = G.npc('gardener'); if (c) { G.npcTo('cook', -10.8, 43.8, Math.PI, false); c.act = 'gather'; } if (g) { G.npcTo('gardener', -18.4, 61.2, -1.6, false); g.act = 'water'; } tick(S, 'quarrel'); });
}
steps.c2_manage.talk.gardener = steps.c2_manage.talk.gardener || ((S, G) => { if (S.q.quarrel) return false; quarrel(S, G); });
function cinBless(S, G, next) {
  const hx = -28, hz = 41.6, hh = hAt(hx, hz); /* the hall: while the field and the cattle are shown he is brought before his master, so that 39:6 has both of them in the picture and play goes on from there */
  cine([
    { cam: [16, hAt(6, 44) + 6, 52], cam2: [12, hAt(6, 44) + 4, 50], look: [6, hAt(6, 44) + 0.6, 44], dur: 7, music: 'j_house', hour: 9.5, t: '그가 요셉에게 자기 집과 그 모든 소유물을 주관하게 한 때부터, 여호와께서 요셉을 위하여 그 애굽 사람의 집에 복을 내리시므로', ref: '창세기 39:5',
      fn: () => { const pl = S.plots; for (let i = 0; i < 8; i++) for (let j = 0; j < 4; j++) pl['pflax:' + i + ',' + j] = { s: 2, c: 'flax', st: 3, g: 0, w: 1 }; G.ENT.plotsDirty = true; place('potiphar', -28, 39.4, 0, { sit: true }); G.teleport(-28, 43.4, Math.PI); } },
    { cam: [16, hAt(9, 76) + 3, 84], look: [9, hAt(9, 76) + 0.8, 76], dur: 6, t: '여호와의 복이 그의 집과 밭에 있는 모든 소유에 미친지라.', ref: '창세기 39:5' },
    { inside: true, keepFrame: true, cam: [hx + 1.9, hh + 1.75, hz + 3.5], cam2: [hx + 1.75, hh + 1.68, hz + 3.3], look: [hx - 0.5, hh + 1.05, hz - 0.2], fov: 1.32, dur: 7, t: '주인이 그 소유를 다 요셉의 손에 위임하고, 자기 식료 외에는 간섭하지 아니하였더라.', ref: '창세기 39:6' },
    { fn: () => place('wife', -20.6, 61.6, Math.PI), inside: true, keepFrame: true, cam: [hx - 1.0, hh + 1.5, hz - 0.1], cam2: [hx - 0.85, hh + 1.48, hz + 0.2], look: [hx, hh + 1.4, hz + 1.8], dur: 6, fov: 0.6, /* his face for the verse about his face (the take showed the back of the woman by the pool) */ t: '요셉은 용모가 준수하고 아담하였더라.', ref: '창세기 39:6' },
    { cam: [-19.6, hAt(-20, 60) + 1.6, 63.4], look: [-28, hAt(-28, 44) + 1.2, 44], dur: 6, fov: 0.55, t: '그리고 그 모습을, 연못가에서 한 여인이 오래도록 바라보고 있었습니다.' },
  ], next);
}
// c2_tempt1 … c2_flee (창 39:7–20) are one film in e_tempt.js
addPose('atDesk',true,writeLedger,true);
const runHero = (P, a, b, k, v) => { P.x = lerp(a[0], b[0], k); P.z = lerp(a[1], b[1], k); P.y = P.airTop = hAt(P.x, P.z); P.face = Math.atan2(b[0] - a[0], b[1] - a[1]); P.spd = k < 1 ? v : 0; };

// ------------------------------------------------------------------ 3장 · the king's prison
NM.prisD = '죄수 네헤시';
npcs.push({ id: 'prisD', name: NM.prisD, look: Object.assign({}, LOOK.prisoner, { skin: 0x7a4a2a, hairStyle: 'bald', beard: null }), x: CELL[3][0], z: CELL[3][1], face: 0, talkR: 4.2,
  show: S => between(S, 'c3_cell', 'c3_fire'), chat: ['나는 곧 풀려난다. 남쪽 마을에 가족이 있지.', '히브리 사람, 너는 왜 그리 평안하냐?'] });
{ const pot = npcs.find(n => n.id === 'potiphar'); const s0 = pot.show; pot.show = S => s0(S) || !!S.q.potPrison; delete pot.sched; delete pot.sit;
  const wf = npcs.find(n => n.id === 'wife'); delete wf.sched; const sc = npcs.find(n => n.id === 'scribe'); delete sc.sched; delete sc.sit;
  BRO.forEach(id => { const b = npcs.find(n => n.id === id); delete b.sit; }); }
const CELL_IDS = ['prisA', 'prisB', 'oldP', 'prisD'];
const PRAY = [-18.4, -8.2];
function windowPray(S, G) {
  const h = hAt(PRAY[0], PRAY[1]);
  if (S.step === 'c3_cell') {
    cine([
      { fn: () => { G.teleport(PRAY[0], PRAY[1] + 0.2, Math.PI); cpose('kneelPray', 0, true); RT.grace = 0; }, keepFrame: true, cam: [-16.9, h + 1.25, -6.2], look: [-18.4, h + 0.75, -8.6], dur: 6, n: '요셉', t: '하나님… 저는 아무 잘못도 하지 않았어요.', e: 'pray', music: 'j_prison' },
      { cam: [-19.8, h + 0.9, -6.6], look: [-18.4, h + 1.1, -8.3], dur: 6.5, n: '요셉', t: '구덩이에서도, 종의 숙소에서도… 그리고 이제는 왕의 옥이에요.', e: 'weary' },
      { cam: [-17.4, h + 0.7, -7.0], look: [-18.4, h + 1.15, -8.3], dur: 8, n: '요셉', t: '아버지가 말씀하셨어요. 하나님은 벧엘에서도, 하란에서도, 얍복 강가에서도 함께 계셨다고.', e: 'pray' },
      { cam: [-18.0, h + 1.1, -7.1], look: [-18.4, h + 1.2, -8.3], dur: 6, fov: 0.58, n: '요셉', t: '여기서도… 함께 계신 거죠?', e: 'cry' },
      { cam: [-18.6, h + 0.5, -6.4], cam2: [-18.5, h + 0.7, -6.8], look: [-18.4, h + 2.6, -9.6], look2: [-18.4, h + 1.4, -8.4], dur: 9, music: 'j_hope', each: t => { RT.grace = Math.min(1, t / 6); },
        t: '여호와께서 요셉과 함께하시고 그에게 인자를 더하사, 전옥에게 은혜를 받게 하시매', ref: '창세기 39:21' },
    ], () => { cpose(null); RT.grace = 0; G.newDay('옥에서의 아침'); G.go('c3_keeper'); });
  } else {
    cine([
      { fn: () => { G.teleport(PRAY[0], PRAY[1] + 0.2, Math.PI); cpose('kneelPray', 0, true); RT.grace = 0; }, keepFrame: true, cam: [-16.9, h + 1.25, -6.2], look: [-18.4, h + 0.75, -8.6], dur: 6.5, n: '요셉', t: '하나님, 술 맡은 관원장이 떠난 지 벌써 두 해가 다 되어 가요.', e: 'weary' },
      { cam: [-19.8, h + 0.9, -6.6], look: [-18.4, h + 1.1, -8.3], dur: 7, n: '요셉', t: '날마다 문소리가 나면 혹시나 했어요. …이제는 그 문소리가 무서워요.', e: 'sad' },
      { cam: [-18.0, h + 1.1, -7.1], look: [-18.4, h + 1.2, -8.3], dur: 6.5, fov: 0.58, n: '요셉', t: '그래도… 하나님은 저를 잊지 않으셨죠? 사람은 잊어도요.', e: 'cry' },
      { cam: [-18.6, h + 0.5, -6.4], look: [-18.4, h + 2.6, -9.6], dur: 10, each: t => { RT.grace = Math.min(0.7, t / 8); },
        t: '만 이 년이 그렇게 흘러가고 있었습니다.' },
    ], () => { cpose(null); RT.grace = 0; S.q.wReady = 0; waitNext(S, G); });
  }
}
function cinOfficers(S, G) {
  const gx = -30, gz = 14, gh = hAt(gx, gz);
  cine([
    { fn: () => { S.q.potPrison = 1; place('potiphar', gx, gz + 3.4, Math.PI); place('cupbearer', gx - 1.3, gz + 2.2, Math.PI, { act: 'bound' }); place('baker', gx + 1.3, gz + 2.2, Math.PI, { act: 'bound' }); place('pg1', gx - 2.4, gz + 3.2, Math.PI); place('pg2', gx + 2.4, gz + 3.2, Math.PI);
        G.teleport(gx, gz - 4.4, 0); G.sfx('door'); },
      cam: [gx + 5, gh + 2.2, gz - 7], cam2: [gx + 3.6, gh + 1.8, gz - 5.6], look: [gx, gh + 1.3, gz + 2], dur: 7, music: 'j_dread', t: '그 후에 애굽왕의 술 맡은 자와 떡 굽는 자가 그 주 애굽왕에게 범죄한지라. 바로가 그 두 관원장 곧 술 맡은 관원장과 떡 굽는 관원장에게 노하여', ref: '창세기 40:1–2' },
    { cam: [gx - 2.6, gh + 1.5, gz - 1.6], look: [gx, gh + 1.4, gz + 2.4], who: ['cupbearer', 'baker'], dur: 6, t: '그들을 시위대장의 집 안에 있는 옥에 가두니, 곧 요셉의 갇힌 곳이라.', ref: '창세기 40:3' },
    { fn: () => walkTo('potiphar', gx, gz - 1.6, 1.4, () => face('potiphar', gx, gz - 4.4)), cam: [gx + 2.4, gh + 1.6, gz - 6], look: [gx, gh + 1.5, gz - 1], dur: 6, },
    { cam: [gx - 1.4, gh + 1.6, gz - 0.6], look: [gx, gh + 1.5, gz - 4.4], dur: 4.5, fov: 0.6, },
    /* (v18.72 the long look between Potiphar and Joseph was not in Scripture) */
    { cam: [gx + 1.2, gh + 1.6, gz - 6.2], look: [gx, gh + 1.6, gz - 1.6], dur: 7, t: '시위대장이 요셉으로 그들에게 수종하게 하매', ref: '창세기 40:4' },
    { fn: () => { walkTo('potiphar', gx, gz + 6, 1.6); place('cupbearer', CELL[3][0] - 1.1, CELL[3][1] - 0.2, 0); place('baker', CELL[3][0] + 1.1, CELL[3][1] - 0.4, 0); },
      keepFrame: true, cam: [CELL[3][0] - 0.45, hAt(CELL[3][0], -3) + 1.5, -1.2], look: [CELL[3][0], hAt(CELL[3][0], -8) + 1.15, -7.9], fov: 1.0, dur: 6, t: '요셉이 그들을 섬겼더라.', ref: '창세기 40:4' }, // (keepFrame: left to itself the camera went into the next cell and showed a bare wall)
  ], () => { S.q.potPrison = 0; GG.Game.musicOverride = null; stage(S, G); });
}
// the officers' dreams (창 40:5–19)
function cupDream(S, G) {
  say([J('오늘 어찌하여 근심 빛이 있나이까?', '창세기 40:7', 'tender'), N('cupbearer', '우리가 꿈을 꾸었으나 이를 해석할 자가 없도다.', '창세기 40:8', 'sad'),
    { n: '', t: '요셉은 무엇이라 대답했을까요?', choices: [{ t: '해석은 하나님께 있지 아니하니이까? 청컨대 내게 고하소서…', ok: true, ref: '창세기 40:8' },
      { t: '"제가 꿈을 잘 풉니다. 말씀해 보세요."', ok: false, fb: '요셉은 「해석은 하나님께 있지 아니하니이까」 하고 말했어요(창 40:8). 다시 골라 보세요.' }] },
    J('해석은 하나님께 있지 아니하니이까? 청컨대 내게 고하소서…', '창세기 40:8'),
    T('관원장이 꿈을 이야기하는 동안, 요셉은 가만히 귀를 기울였습니다.')], () => intoDream(S, G, 'vine')); }
function cupTell(S, G) { say([T('요셉은 눈을 떴습니다.')], () => { say([
    { n: '', t: '세 가지는 무엇을 뜻할까요?', choices: [{ t: '사흘', ok: true }, { t: '세 해', ok: false, fb: '기도할 때 마음에 또렷해진 뜻을 떠올려 보세요. 해석은 하나님께 있습니다 (창세기 40:8).' }, { t: '세 사람', ok: false, fb: '가지가 자라 열매 맺기까지의 「때」를 생각해 보세요.' }] },
    J('그 해석이 이러하니, 세 가지는 사흘이라. 지금부터 사흘 안에 바로가 당신의 머리를 들고 당신의 전직을 회복하리니, 당신이 이왕에 술 맡은 자가 되었을 때에 하던것 같이 바로의 잔을 그 손에 받들게 되리이다.', '창세기 40:12–13'),
    J('당신이 득의하거든 나를 생각하고 내게 은혜를 베풀어서, 내 사정을 바로에게 고하여 이 집에서 나를 건져내소서…', '창세기 40:14', 'urgent'),
    J('나는 히브리 땅에서 끌려온 자요, 여기서도 옥에 갇힐 일은 행치 아니하였나이다.', '창세기 40:15', 'sad')], () => tick(S, 'cupDone')); });
}
function bakerDream(S, G) {
  say([N('baker', '(해석이 좋은 것을 보고) 나도 꿈에 보았네! 나도 좀 풀어 주게.', '창세기 40:16'), T('이번에는 떡 굽는 관원장의 꿈이었습니다. 요셉은 다시 눈을 감고 귀를 기울였습니다.')], () => intoDream(S, G, 'baskets')); }
function bakerTell(S, G) { say([T('요셉은 한참을 말없이 앉아 있었습니다.')], () => { say([
    T('요셉의 얼굴이 굳어졌습니다. 좋은 소식이 아니었습니다.'),
    { n: '', t: '어떻게 할까요?', choices: [{ t: '꿈의 해석을 그대로 말한다', ok: true }, { t: '좋은 꿈이라고 둘러댄다', ok: false, fb: '듣기 좋은 거짓말은 그 사람을 준비하지 못하게 해요. 하나님이 보이신 것을 요셉은 그대로 전했어요.' }] },
    J('그 해석은 이러하니, 세 광주리는 사흘이라. 지금부터 사흘 안에 바로가 당신의 머리를 끊고 당신을 나무에 달리니, 새들이 당신의 고기를 뜯어 먹으리이다.', '창세기 40:18–19', 'solemn'),
    N('baker', '……', '', 'fear')], () => tick(S, 'bakeDone')); });
}
function cinBirthday(S, G, next) {
  const px = -30, pz = -176.8, ph = hAt(px, -176) + 1.1, ch = hAt(-30, 10);
  cine([
    { hour: 9, fn: () => { place('messenger', -30, 12.6, Math.PI); place('cupbearer', -30, 8, 0); place('baker', -27.6, 8.6, 0, { act: 'bound' }); G.teleport(-30, 4.6, 0); }, cam: [-34, ch + 2, 2], look: [-30, ch + 1.3, 9], keepFrame: true, dur: 7,
      t: '제 삼일은 바로의 탄일이라. 바로가 모든 신하를 위하여 잔치할 때에', ref: '창세기 40:20' },
    { fn: () => walkTo('cupbearer', -30, 15.5, 1.6, () => face('cupbearer', -30, 4.6)), cam: [-31.6, ch + 1.6, 3.4], look: [-30, ch + 1.5, 4.6], dur: 4.5, },
    { fn: () => emote('cupbearer', 'wave', 3), cam: [-28.6, ch + 1.6, 11.6], look: [-30, ch + 1.5, 15.5], dur: 5, },
    { fn: () => { S.q.pharShow = 1; place('pharaoh', px, pz, 0, { sit: true }); place('cupbearerC', px - 1.0, -175.45, 2.6, { act: 'present', dy: 1.1 + padH(px, -176) - hAt(px - 1.0, -175.45) }); }, cam: [px + 5, ph + 1.4, -168], look: [px, ph + 0.8, pz + 1], keepFrame: true, dur: 7, music: 'j_court',
      t: '술 맡은 관원장은 전직을 회복하매, 그가 잔을 바로의 손에 받들어 드렸고', ref: '창세기 40:21' },
    { fn: () => { const n = G.npc('baker'); if (n) n.forceVis = false; }, cam: [CELL[3][0] + 0.8, hAt(CELL[3][0], -4) + 1.5, -3], look: [CELL[3][0], hAt(CELL[3][0], -8) + 0.8, -8.2], dur: 6,
      t: '떡 굽는 관원장은 매여 달리니, 요셉이 그들에게 해석함과 같이 되었으나', ref: '창세기 40:22' },
    { fn: () => { const n = G.npc('cupbearerC'); if (n) { n.act = 'laugh'; } ['magician', 'sage'].forEach(id => emote(id, 'laugh', 6)); }, cam: [px + 4.5, ph + 2.4, -163.5], cam2: [px + 3.5, ph + 1.7, -167], look: [px + 1.6, ph + 0.4, -173.6], dur: 9, fadeOut: 2, music: '',
      t: '술 맡은 관원장이 요셉을 기억지 않고 잊었더라.', ref: '창세기 40:23', e: 'solemn' },
    { fn: () => { S.q.pharShow = 0; const c = G.npc('cupbearerC'); if (c) place('cupbearerC', c.d.x, c.d.z, c.d.face || 0); const b = G.npc('baker'); if (b) b.forceVis = undefined; G.teleport(PRAY[0], PRAY[1] + 0.6, Math.PI); }, fadeIn: 1.6, hour: 16.5, music: 'j_prison',
      cam: [-18.4, hAt(-18.4, -6) + 1.5, -4.4], look: [-18.4, hAt(-18.4, -8) + 1.6, -9.4], dur: 7, t: '하루, 또 하루. 요셉은 옥 문이 열리기를 기다렸습니다.' },
  ], () => { GG.Game.musicOverride = null; next(); });
}
// c3_wait · the forgotten two years (창 41:1)
const SEASON = [
  { kick: '잊힌 시간 · 첫째 철', title: '물이 불어나는 철', t: '술 맡은 관원장이 떠난 뒤로 나일 강이 불어났다가 줄어들었습니다. 옥 문은 열리지 않았습니다. 그 사이, 옥에 어린 죄수 하나가 새로 들어왔습니다.', ref: '' },
  { kick: '잊힌 시간 · 둘째 철', title: '씨 뿌리는 철', t: '들판에 씨를 뿌리는 철이 왔습니다. 옥 밖에서는 농부들의 노랫소리가 들렸습니다. 오늘은 늙은 죄수가 풀려나는 날입니다.', ref: '' },
  { kick: '잊힌 시간 · 셋째 철', title: '거두는 철', t: '한 해가 지나고, 또 한 해가 흘러갔습니다. 요셉은 벽에 날들을 새기기 시작했습니다.', ref: '' },
  { kick: '만 이 년', title: '다시 물이 불어나는 철', t: '술 맡은 관원장이 떠난 지 만 이 년. 그날 밤, 간수장이 요셉을 찾아왔습니다.', ref: '창세기 41:1' }];
const WAIT = [
  { obj: '새로 들어온 어린 죄수 달래기', target: S => 'npc:youngP' },
  { obj: '풀려나는 늙은 죄수 배웅하기', target: S => 'npc:oldP' },
  { obj: S => S.q.wReady ? '창가에서 기도하기' : '벽에 지난 날들을 새기기', target: S => S.q.wReady ? { x: PRAY[0], z: PRAY[1] } : { x: -20.4, z: -6.4 } },
  { obj: '간수장과 이야기하기', target: S => 'npc:keeper' }];
steps.c3_wait.obj = S => { const w = WAIT[S.q.wait || 0]; return w ? (typeof w.obj === 'function' ? w.obj(S) : w.obj) : ''; };
function waitSetup(S, G, re) { S.q.wait = S.q.wait || 0; if (S.q.wait === 0) S.q.youngIn = 1; if (!re) narr([SEASON[S.q.wait]]); }
function waitNext(S, G) {
  S.q.wait = (S.q.wait || 0) + 1; G.UI.quest();
  if (S.q.wait >= 4) { cinPharaohDream(S, G); return; }
  fade(() => { S.day += 60; S.time = GG.Game.clockTo(S, (S.q.wait === 3 ? 20.4 : 8.5), S.q.wait !== 3); if (S.q.wait === 2) S.q.oldGone = 1; }, () => narr([SEASON[S.q.wait]], () => G.UI.quest()));
}
steps.c3_wait.talk = {
  youngP(S, G) { if ((S.q.wait || 0) !== 0) return false;
    say([N('youngP', '…엄마… 엄마…', '', 'cry'), N('youngP', '…타후예요. 빵 하나 훔쳤다고… 여기 갇혔어요.', '', 'cry'), T('요셉은 어린 죄수 곁에 앉아 그를 달랬습니다. 자기 몫의 물도 건넸습니다.')], () => waitNext(S, G)); },
  _oldYoungP(S, G) { say([
      J('타후. 내 동생 베냐민도 지금쯤 너만 하겠구나. …나도 처음 여기 왔을 때 많이 무서웠어.', '', 'tender'),
      /* v18.48 the choice on the caravan night comes back here (a save from before that choice has no such line) */ ...(S.q.tookWater === undefined ? [] : [J(S.q.tookWater ? '이 땅으로 끌려오던 밤에, 꼭 너만 한 아이가 내게 물을 건넸단다. 그 한 모금을 잊은 적이 없어. …자, 내 물이야. 마시렴.' : '이 땅으로 끌려오던 밤에, 꼭 너만 한 아이가 내게 물을 건넸는데… 나는 고개를 돌렸어. 그런데도 그 아이는 물을 내 곁에 두고 갔지. …자, 내 물이야. 마시렴.', '', 'tender')]),
      N('youngP', '형도요? 형은 어른이잖아요.', ''),
      J('무서울 땐 이렇게 해 봐. 하늘을 보고 「여호와여」 하고 불러. 우리 아버지가 그랬어. 어디에 있든지 함께 계시는 분이라고.', '', 'tender'),
      N('youngP', '…여호와. 여기에도요?', ''), J('응. 구덩이 속에도 계셨어. 내가 알아.', '', 'calm')], () => waitNext(S, G)); },
  oldP(S, G) { if ((S.q.wait || 0) !== 1) return false;
    say([N('oldP', '요셉… 오늘 내가 나간다. 앓아누웠던 이 늙은이를 살린 건 너였어.', '', 'tender'),
      N('oldP', '그래, 네 하나님. …얘야, 그 관원장 녀석이 너를 잊었다고 낙심하지 마라.', '', 'tender'),
      N('oldP', '네가 늘 말하던 그 하나님 말이다. 네 말대로라면, 그분은 너를 잊지 않으셨겠지.', '', 'tender'),
      T('파네브는 요셉의 손을 오래도록 붙잡았습니다.')], () => waitNext(S, G)); },
  keeper(S, G) { if ((S.q.wait || 0) !== 3) return false;
    say([N('keeper', '요셉, 잠이 안 오는구나. 나도 그렇다.', '', 'calm'), N('keeper', '너는 왜 원망하지 않느냐? 그 관원장 녀석은 너를 까맣게 잊었을 텐데.', '', 'calm'),
      { n: '', t: '요셉은 무엇이라 대답할까요?', choices: [{ t: '"원망한 날도 있었어요. 그래도… 하나님은 구덩이에서도, 보디발의 집에서도, 여기서도 저를 떠나지 않으셨어요."', ok: true },
        { t: '"원망 같은 건 해 본 적 없어요."', ok: false, fb: '그건 정직한 대답이 아니었어요. 요셉도 사람이었고, 울며 기도한 밤들이 있었습니다.' }] },
      N('keeper', '…네 하나님이 부럽구나. 애굽의 신들은 옥에 갇힌 자를 찾아오지 않는다.', '', 'tender'), T('그 밤, 나일 강 건너 바로의 궁에서는 한 왕이 잠 못 이루고 있었습니다.', '창세기 41:1')], () => waitNext(S, G)); },
};
// Pharaoh's dreams and the cupbearer remembers (창 41:1–14)
function cinPharaohDream(S, G) {
  const px = -30, pz = -177.2, ph = hAt(px, -176) + 1.1;
  const [bx,bz]=SPOTS.basin,by=hAt(bx,bz);
  let water=false,heard=false;
  /* v59 seen exactly once: a save made in the two years by an older version has had it already (it came before them then) */
  const seen = !!S.flags.dream41 || (S.step === 'f_years' && !S.flags.yearsFirst);
  const L = [
    { hour: 5.6, fn: () => { S.q.pharShow = 1; place('pharaoh', px, pz, 0, { sit: true }); place('magician', -36.5, -171, 0.7); place('sage', -23.5, -171, -0.7); place('cupbearerC', -26, -169, -0.4); },
      cam: [px + 3.4, ph + 1.3, pz + 3.4], cam2: [px + 2.4, ph + 1.1, pz + 2.4], look: [px, ph + 1.2, pz], dur: 7, music: 'j_dream', t: '만 이년 후에 바로가 꿈을 꾼즉, 자기가 하숫가에 섰는데', ref: '창세기 41:1' },
    { cam: [px + 4, ph + 3, -162], look: [px, ph + 0.8, pz + 2], dur: 8, music: 'j_court', t: '아침에 그 마음이 번민하여, 보내어 애굽의 술객과 박사를 모두 불러 그들에게 그 꿈을 고하였으나, 그것을 바로에게 해석하는 자가 없었더라.', ref: '창세기 41:8' },
    { cam: [-35, hAt(-36, -171) + 1.6, -168.6], look: [-36.5, hAt(-36, -171) + 1.5, -171], dur: 5, n: '애굽의 점술가', t: '…바로여, 그 꿈은 저희 지혜로는…', e: 'fear', fn: () => emote('magician', 'bow', 3) },
    { fn: () => { place('cupbearerC',px+1.9,-169.7,-2.51);
        walkTo('cupbearerC',px+1,-170.9,1.31,n=>{
          n.homeFace=Math.atan2(px-n.x,pz-n.z);
          n.emote={k:'bow',t:0,dur:1.84,amb:true};
        }); },
      actorId:'cupbearerC',address:'pharaoh',listeners:['pharaoh','magician','sage'],
      cam:[px-.83,ph+.66,-173.467],cam2:[px-.318,ph+.51,-173.086],
      look:[px+1.32,ph-.045,-170.46],look2:[px+1.04,ph+.116,-170.637],fov:.758,dur:6, n: '술 맡은 관원장', t: '내가 오늘날 나의 허물을 추억하나이다.', ref: '창세기 41:9', e: 'solemn' },
    { actorId:'cupbearerC',address:'pharaoh',listeners:['pharaoh','magician','sage'],
      cam:[px-.376,ph+.69,-171.99],cam2:[px-.252,ph+.624,-171.834],
      look:[px+.996,ph+.296,-170.601],fov:.661,dur:10, n: '술 맡은 관원장', t: '그곳에 시위대장의 종된 히브리 소년이 우리와 함께 있기로, 우리가 그에게 고하매 그가 우리의 꿈을 풀되 그 꿈대로 각인에게 해석하더니, 그 해석한대로 되어 나는 복직하고 그는 매여 달렸나이다.', ref: '창세기 41:12–13' },
    { address:'cupbearerC',listeners:['cupbearerC'],cam:[px-1.28,ph+.99,pz+2.134],look:[px,ph+.958,pz],dur:5, fov: 0.6, fadeOut:.53, n: '바로', t: '그를 부르라.', ref: '창세기 41:14', e: 'solemn' },
    { hour: 6.6, fn:()=>{
        S.q.pharShow=0;G.teleport(bx+1.631,bz,-Math.PI/2);cpose('drawBasin',6.5,true);
        if(S.q.youngIn)place('youngP',bx+2.4,bz+2.75,-2.2);
      }, music:'j_prison',fadeIn:.535,keepFrame:true,
      each:t=>{
        if(t>2.54&&!water){water=true;G.sfx('water',{vol:.51,pitch:1.25});}
        if(t>5.312&&!heard){heard=true;G.sfx('door',{vol:.417});}
      },
      cam:[bx+1.491,by+1.886,bz-3.58],cam2:[bx+.722,by+1.96,bz-3.061],
      look:[bx+1.245,by+.978,bz],look2:[bx+1.228,by+1.013,bz],dur:6.5,fov:.893, t: '그 시각, 옥에서는 요셉이 여느 아침처럼 대야에서 물을 긷고 있었습니다. 아무것도 모른 채.' },
    { cam:[-33.481,by+1.83,8.082],cam2:[-35.28,by+1.514,10.245],
      look:[-30.297,by+1.267,12.74],look2:[-30.38,by+1.261,10.581],dur:6,hour:7.2,
      keepFrame:true,fov:1.095,fov2:1.155,
      fn:()=>{
        cpose(null);
        place('messenger',-29.966,13.572,Math.PI,{vis:true});
        walkTo('messenger',-30.08,11.529,1.42);
      },
      each:t=>{
        // Curve around the brazier. Walk into the next shot from the
        // actual basin, while the messenger enters through the gate.
        const p=G.P,k=clamp((t-.432)/4.125,0,1),u=sst(0,1,k);
        p.x=bx+1.631+7.962*u;
        p.z=bz+.74*u+1.428*Math.sin(u*Math.PI);
        const dz=.74+1.428*Math.PI*Math.cos(u*Math.PI);
        const a=Math.atan2(7.962,dz);
        p.face=lerp(lerp(-Math.PI/2,a,sst(.01,.831,t)),.162,sst(.735,1,k));
        p.y=p.airTop=hAt(p.x,p.z);
        p.spd=p.travelSpeed=6*k*(1-k)*Math.hypot(7.962,dz)/4.125;
      },
      t: '바로가 보내어 요셉을 부르매, 그들이 급히 그를 옥에서 낸지라.', ref: '창세기 41:14' },
    { black: true, title: '3장 · 바로의 꿈, 풍년과 흉년', sub: '창세기 41:14–42:9', cam: [-30, 4, 10], look: [-30, 1, 0], dur: 4 },
  ]; if (seen) { L[6].t = '이튿날 아침, 요셉은 여느 날처럼 대야에서 물을 긷고 있었습니다.'; L[6].fadeIn = 1; }
  cine(seen ? L.slice(6) : L, () => { S.flags.dream41 = 1; cpose(null);G.npcShow('messenger',undefined);G.P.travelSpeed=G.P.spd=0;
    S.q.pharShow = 0; GG.Game.musicOverride = null; G.go('c4_shave'); });
}

// ------------------------------------------------------------------ 4장 · Pharaoh's court
function shaveScene(S, G) {
  const [bx, bz] = SPOTS.basin, h = hAt(bx, bz);
  cine([
    { fn: () => { G.teleport(bx + 1.72, bz, -1.57); cpose('gather', 3); }, cam: [bx + 3.2, h + 1.4, bz + 2], look: [bx, h + 0.8, bz], dur: 5, sfx: 'water', t: '요셉이 곧 수염을 깎고', ref: '창세기 41:14' },
    { fn: () => cpose('shave', 0, true), cam: [bx + 2.7, h + 1.6, bz - 0.6], look: [bx + 1.72, h + 1.5, bz], dur: 5, fov: 0.6 },
    { fn: () => { cpose(null); G.setOutfit('josephShaved'); G.sfx('whoosh'); G.FX.burst(bx + 1.72, h + 1, bz, 20, { c: [1, 0.95, 0.8], sp: 1.4, up: 1.4 }); }, cam: [bx + 3.4, h + 1.5, bz + 1.4], look: [bx + 1.72, h + 1.1, bz], dur: 5, t: '옷을 갈아 입고 바로에게 들어오니', ref: '창세기 41:14' },
    { fn: () => { place('youngP', bx + 4, bz + 2.4, -2, { vis: true }); place('keeper', bx + 3.4, bz - 1.6, -1.2); }, cam: [bx + 4.6, h + 1.5, bz + 4.4], look: [bx + 2.4, h + 1.2, bz + 1], dur: 5, n: '어린 죄수', t: '형… 가는 거야? 진짜 가는 거야?', e: 'cry' },
    { cam: [bx + 0.6, h + 1.5, bz + 2.2], look: [bx + 2.4, h + 1.2, bz + 1.6], dur: 6, n: '요셉', t: '응. 하나님이 문을 여셨어. 타후, 너도 꼭 기도해. 그분은 너도 잊지 않으셔.', e: 'tender' },
    { cam: [bx + 5.6, h + 1.6, bz - 2], look: [bx + 3.4, h + 1.5, bz - 1.6], dur: 5, n: '간수장', t: '…가거라, 요셉. 너는 원래부터 여기 있을 사람이 아니었다.', e: 'tender' },
  ], () => { const y = G.npc('youngP'); if (y) y.forceVis = undefined; fade(() => { G.teleport(SPOTS.palaceGate[0], SPOTS.palaceGate[1] + 2, Math.PI); S.time = GG.Game.clockTo(S, 9, 1); GG.Game.musicOverride = 'j_court'; }, () => G.go('c4_court')); });
}
function courtIntro(S, G, next) {
  const px = -30, pz = -177.2, ph = hAt(px, -176) + 1.1, cx = SPOTS.court[0], cz = SPOTS.court[1], chh = hAt(cx, cz);
  G.P.face = Math.PI;
  cine([
    { fn: () => { place('pharaoh', px, pz, 0, { sit: true }); }, cam: [cx + 6, chh + 3.4, cz + 10], cam2: [cx + 3, chh + 2.4, cz + 5], look: [px, ph + 1, pz], dur: 7, music: 'j_court',
      t: '요셉이 … 바로에게 들어오니', ref: '창세기 41:14' },
    { cam: [px + 1.8, ph + 1.0, pz + 3.4], look: [px, ph + 1.3, pz], dur: 9, fov: 0.62, n: '바로', t: '내가 한 꿈을 꾸었으나 그것을 해석하는 자가 없더니, 들은즉 너는 꿈을 들으면 능히 푼다더라.', ref: '창세기 41:15', e: 'solemn' },
  ], () => say([{ n: '', t: '요셉은 무엇이라 대답했을까요?', choices: [{ t: '이는 내게 있는 것이 아니라 하나님이 바로에게 평안한 대답을 하시리이다.', ok: true, ref: '창세기 41:16' },
    { t: '"그렇습니다. 저는 어떤 꿈이든 풀 수 있습니다."', ok: false, fb: '이 년 전 옥에서처럼, 요셉은 공을 자기에게 돌리지 않았습니다.' }] },
    J('이는 내게 있는 것이 아니라 하나님이 바로에게 평안한 대답을 하시리이다.', '창세기 41:16', 'solemn'),
    N('pharaoh', '내가 꿈에 하숫가에 서서…', '창세기 41:17', 'awe')], next));
}
function answerScene(S, G) {
  stage(S, G); G.P.face = Math.PI;
  say([N('pharaoh', '내가 그 꿈을 술객에게 말하였으나 그것을 내게 보이는 자가 없느니라.', '창세기 41:24'), J('바로의 꿈은 하나이라. 하나님이 그 하실 일을 바로에게 보이심이니이다.', '창세기 41:25', 'solemn')], () =>
  GG.UI.puzzle({ title: '바로의 꿈 해석', hint: '꿈속 장면(왼쪽)을 고르고, 하나님이 보이신 뜻(오른쪽)을 찾아 짝지으세요',
    syms: [{ id: 'fat', t: '일곱 살진 암소', m: 'y7', h: '살지고 좋은 것은 좋은 해를 뜻해요. 일곱은…?' }, { id: 'good', t: '충실한 일곱 이삭', m: 'y7', h: '무성한 이삭은 풍성한 해예요.' },
      { id: 'thin', t: '파리하고 흉한 일곱 암소', m: 'f7', h: '살진 소를 먹고도 여전히 흉한 소… 무엇이 풍년을 삼킬까요?' }, { id: 'blight', t: '동풍에 마른 일곱 이삭', m: 'f7', h: '마른 이삭은 굶주림의 해예요.' },
      { id: 'twice', t: '꿈을 두 번 겹쳐 꾸심', m: 'sure', h: '같은 뜻을 두 번 보이신 것은…' }],
    means: [{ id: 'y7', t: '온 애굽 땅에 일곱 해 큰 풍년' }, { id: 'f7', t: '뒤이어 일곱 해 흉년' }, { id: 'sure', t: '하나님이 이 일을 정하셨고 속히 행하시리라' }] }, () => say([
    J('일곱 좋은 암소는 일곱해요, 일곱 좋은 이삭도 일곱해니, 그 꿈은 하나이라.', '창세기 41:26'),
    J('온 애굽 땅에 일곱해 큰 풍년이 있겠고, 후에 일곱해 흉년이 들므로 애굽 땅에 있던 풍년을 다 잊어버리게 되고, 이 땅이 기근으로 멸망되리니', '창세기 41:29–30', 'solemn'),
    J('바로께서 꿈을 두번 겹쳐 꾸신 것은, 하나님이 이 일을 정하셨음이라. 속히 행하시리니', '창세기 41:32', 'solemn'),
    { n: '', t: '그렇다면 바로께 무엇을 아뢸까요?', choices: [
      { t: '"명철하고 지혜 있는 사람을 택하여 애굽 땅을 치리하게 하시고, … 국중에 여러 관리를 두어 그 일곱 해 풍년에 애굽 땅의 오분의 일을 거두되…"', ok: true, ref: '창세기 41:33–36' },
      { t: '"지금 실컷 먹고 즐기소서. 흉년은 그때 가서 걱정하면 됩니다."', ok: false, fb: '하나님이 미리 보이신 것은 준비하라는 뜻이었어요.' },
      { t: '"신들께 제물을 더 바치소서."', ok: false, fb: '요셉은 하나님이 보이신 길을 그대로 전했습니다. 거두고, 쌓고, 나누는 길을.' }] },
    J('양식을 위하여 각 성에 적치하게 하소서. 이와 같이 그 곡물을 이 땅에 저장하여 애굽 땅에 임할 일곱해 흉년을 예비하시면, 땅이 이 흉년을 인하여 멸망치 아니하리이다.', '창세기 41:35–36'),
    N('pharaoh', '이와 같이 하나님의 신에 감동한 사람을 우리가 어찌 얻을 수 있으리요.', '창세기 41:38', 'awe'),
    N('pharaoh', '하나님이 이 모든 것을 네게 보이셨으니 너와 같이 명철하고 지혜 있는 자가 없도다. 너는 내 집을 치리하라. 내 백성이 다 네 명을 복종하리니, 나는 너보다 높음이 보좌 뿐이니라.', '창세기 41:39–40', 'solemn'),
    { n: '', t: '바로의 말에 요셉은 어떻게 대답했을까요? (어느 쪽도 정답은 아니에요)', choices: [
      { t: '"이는 저의 지혜가 아니라, 하나님께서 보여 주신 것입니다."', then: () => { GG.Deeds && GG.Deeds.char('god', 'credit'); } },
      { t: '"맡겨 주신 일을 힘을 다해 맡아 하겠습니다."', then: () => { GG.Deeds && GG.Deeds.char('duty', 'credit'); } }] }],
  () => cinInvest(S, G))));
}
// v16.8 if the interpretation was interrupted, speaking to 바로 again takes it up from the start of the scene
steps.c4_answer.talk = { pharaoh(S, G) { answerScene(S, G); } };
function cinInvest(S, G) {
  const jx = G.P.x, jz = G.P.z, jh = hAt(jx, jz), jf = G.P.face; // v18.13c the linen shot looks at Joseph where he really stands (he is not moved to the court spot)
  const px = -30, pz = -177.2, ph = hAt(px, -176) + 1.1, cx = SPOTS.court[0], cz = SPOTS.court[1], chh = hAt(cx, cz);
  const road = [[-29, -138], [-28, -124], [-24, -100], [-22, -80], [-22, -66]];
  const along = k => { const n = road.length - 1, f = clamp(k, 0, 0.999) * n, i = Math.floor(f), u = f - i; return [lerp(road[i][0], road[i + 1][0], u), lerp(road[i][1], road[i + 1][1], u), Math.atan2(road[i + 1][0] - road[i][0], road[i + 1][1] - road[i][1])]; };
  cine([
    { fn: () => { G.setOutfit('josephVizier'); G.sfx('fanfare'); G.FX.burst(cx, chh + 1.2, cz, 30, { c: [1, 0.85, 0.4], sp: 2, up: 2 }); }, cam: [cx + 1.6, chh + 1.6, cz - 1.8], look: [cx, chh + 1.4, cz], dur: 9, music: 'j_triumph',
      t: '자기의 인장 반지를 빼어 요셉의 손에 끼우고, 그에게 세마포 옷을 입히고 금사슬을 목에 걸고', ref: '창세기 41:42' },
    garmentBeat(2, [jx, jh + 1.25, jz], [jx + Math.sin(jf) * 1.15 + Math.cos(jf) * 0.45, jh + 0.65, jz + Math.cos(jf) * 1.15 - Math.sin(jf) * 0.45], '세 번째 옷 · 빼앗기고 내려놓았던 자리에, 하나님이 새 옷을 입혀 주셨습니다.'),
    { cam: [px + 2, ph + 0.8, pz + 4.2], look: [px, ph + 1.3, pz], dur: 6, n: '바로', t: '내가 너로 애굽 온 땅을 총리하게 하노라.', ref: '창세기 41:41', e: 'solemn' },
    { cam: [cx - 3, chh + 2.2, cz + 3], look: [cx, chh + 1.3, cz - 2], fadeOut:.811,dur: 9, n: '바로', t: '그가 요셉의 이름을 사브낫바네아라 하고, 또 온 제사장 보디베라의 딸 아스낫을 그에게 주어 아내를 삼게 하니라.', ref: '창세기 41:45' },
    { fadeIn:.863,fn: () => { S.q.parade = 1; S.q.riding = 1; S.q.chariotOk = 1; const [x, z, f] = along(0); G.teleport(x, z, f); crowdLine(G, road, true); },
      cam: t => { const [x, z] = along(t / 16); return [x + 6, hAt(x, z) + 3, z + 4]; }, look: t => { const [x, z] = along(t / 16); return [x, hAt(x, z) + 1.4, z]; }, dur: 9, sfx: 'cheerC',
      each: t => { const [x, z, f] = along(t / 16); const P = G.P; P.x = x; P.z = z; P.y = hAt(x, z); P.face = f; P.spd = 6; },
      t: '자기에게 있는 버금 수레에 그를 태우매, 무리가 그 앞에서 소리 지르기를 「엎드리라」 하더라.', ref: '창세기 41:43' },
    { cam: t => { const [x, z] = along((t + 9) / 16); return [x - 5, hAt(x, z) + 1.8, z + 7]; }, look: t => { const [x, z] = along((t + 9) / 16); return [x, hAt(x, z) + 1.6, z]; }, dur: 7, sfx: 'cheerC',
      each: t => { const [x, z, f] = along((t + 9) / 16); const P = G.P; P.x = x; P.z = z; P.y = hAt(x, z); P.face = f; P.spd = 6; }, t: '아브렉! 아브렉!', n: '애굽 백성', e: 'shout' },
    { cam: [-14, hAt(-22, -66) + 6, -56], cam2: [-8, hAt(-22, -66) + 14, -48], look: [-22, hAt(-22, -66) + 1.4, -66], dur: 8, t: '바로가 그로 애굽 전국을 총리하게 하였더라. 요셉이 애굽 왕 바로 앞에 설 때에 삼십 세라.', ref: '창세기 41:43, 46', fadeOut: 1.6 },
    { black: true, title: '일곱 해 풍년', sub: '창세기 41:46–52', cam: [-22, 6, -60], look: [-22, 1, -66], dur: 4, fn: () => { S.q.parade = 0; crowdLine(G, road, false); } },
  ], () => { S.q.chariotOk = 1; S.q.riding = 0; S.q.needCart = 1; S.q.cartAt = { x: -20.6, z: -25.6, f: Math.PI }; G.teleport(-25, -29.5, 1.2); /* v18.47 further out from the town (the market setting up beside it was too much at once) */ GG.Game.musicOverride = null; G.go('c5_patrol'); }); /* v18.35 the wagon is handed over outside the town by its keeper: the patrol is where you learn to drive it */
}
function crowdLine(G, road, on) {
  const LK = [LOOK.farmer, LOOK.woman, LOOK.elder, LOOK.maid, LOOK.official, LOOK.farmerThin, LOOK.priest, EGV.kidA, EGV.kidB, EGV.waterB];
  for (let i = 0; i < 18; i++) { const id = 'abrek' + i; if (!on) { if (G.npc(id)) G.removeNPC(id); continue; }
    const k = (i % 9) / 9 * 0.68 + 0.1, n = road.length - 1, f = k * n, j = Math.floor(f), u = f - j; const x = lerp(road[j][0], road[j + 1][0], u), z = lerp(road[j][1], road[j + 1][1], u), s = i < 9 ? 1 : -1;
    if (!G.npc(id)) G.spawnNPC({ id, name: '애굽 백성', look: LK[i % LK.length], scale: LK[i % LK.length].kid ? 0.7 : 1, x: x + s * 3.1, z: z + (i % 3) * 0.7, face: s > 0 ? -1.57 : 1.57, noTalk: true, noTag: true, act: i % 3 === 0 ? 'cheer' : i % 3 === 1 ? 'prostrate' : 'wave' }); }
}

// ------------------------------------------------------------------ 5장 · the seven years of plenty
function birthScene(S, G, which) {
  const ax = 7.6, az = -137.4, h = hAt(ax, az);
  if (which === 'manasseh') cine([
    { fn: () => { G.teleport(ax + 1.4, az + 1.8, -2.4); place('asenath', ax, az, 0.6, { sit: true }); S.time = GG.Game.clockTo(S, 19.6, 0); }, cam: [ax + 3.4, h + 1.6, az + 3.4], look: [ax + 0.6, h + 1, az + 0.8], dur: 7, music: 'j_night',
      t: '흉년이 들기 전에 요셉에게 두 아들을 낳되, 곧 온 제사장 보디베라의 딸 아스낫이 그에게 낳은지라.', ref: '창세기 41:50' },
    { cam: [ax + 2.75, h + 1.4, az - 0.7], look: [ax + 0.4, h + 1.0, az + 0.4], dur: 6, n: '아스낫', t: '당신을 닮았어요. 이 아이의 이름을 무엇이라 할까요?', e: 'tender' },
    { cam: [ax + 1.45, h + 1.45, az + 0.5], look: [ax + 1.4, h + 1.55, az + 1.8], dur: 9, fov: 0.6, n: '요셉', t: '요셉이 그 장자의 이름을 므낫세라 하였으니, 하나님이 나로 나의 모든 고난과 나의 아비의 온 집 일을 잊어버리게 하셨다 함이요.', ref: '창세기 41:51', e: 'tender' },
    { fn: () => { const a = G.npc('asenath'); if (a) a.sit = false; G.P.face = 1.2; }, hour: 22.5, cam: [ax - 2, h + 1.2, az + 4], look: [ax + 30, h + 14, az - 6], dur: 9,
      t: '그러나 그날 밤, 요셉은 오래도록 동쪽 하늘을 바라보았습니다. 가나안이 있는 쪽이었습니다.', fadeOut: 1.6 },
  ], () => { S.q.born1 = 1; GG.Game.musicOverride = null; G.newDay('풍년 둘째 해'); G.go('c5_year2'); });
  else cine([
    { fn: () => { G.teleport(ax + 1.4, az + 1.8, -2.4); place('asenath', ax, az, 0.6, { sit: true }); S.time = GG.Game.clockTo(S, 18.4, 0); }, cam: [ax + 3.4, h + 1.6, az + 3.4], look: [ax + 0.6, h + 1, az + 0.8], dur: 6, music: 'j_hope',
      t: '이듬해, 아스낫이 둘째 아들을 낳았습니다. 므낫세가 아장아장 걸어와 동생을 들여다보았습니다.' },
    { cam: [ax + 1.45, h + 1.45, az + 0.5], look: [ax + 1.4, h + 1.55, az + 1.8], dur: 9, fov: 0.6, n: '요셉', t: '차자의 이름을 에브라임이라 하였으니, 하나님이 나로 나의 수고한 땅에서 창성하게 하셨다 함이었더라.', ref: '창세기 41:52', e: 'happy' },
    { cam: [ax + 5, h + 2.6, az + 6], look: [ax, h + 0.8, az], dur: 7, t: '구덩이에서 울던 소년은, 이제 두 아이의 아버지가 되었습니다.', fadeOut: 1.4 },
  ], () => { S.q.born2 = 1; GG.Game.musicOverride = null; const a = G.npc('asenath'); if (a) a.sit = false; G.go('c5_years'); });
}
function plentyMontage(S, G) {
  const gs = sites.map(s => [s.x, s.z, hAt(s.x, s.z)]);
  cine([
    { fn: () => { LAND = 'plenty'; G.W().recolor(color); RT.sacks = 1; }, cam: [gs[0][0] + 12, gs[0][2] + 7, gs[0][1] + 10], cam2: [gs[0][0] + 8, gs[0][2] + 4, gs[0][1] + 7], look: [gs[0][0], gs[0][2] + 1.5, gs[0][1]], dur: 7, music: 'j_plenty', title: '풍년 셋째 해', sub: '',
      t: '일곱해 풍년에 토지 소출이 심히 많은지라.', ref: '창세기 41:47' },
    { fn: () => { RT.sacks = 2; }, cam: [-60, 18, -120], cam2: [-90, 22, -60], look: [-100, 1, -100], look2: [-120, 1, -20], dur: 8, title: '풍년 다섯째 해', sub: '', t: '요셉이 애굽 땅에 있는 그 칠년 곡물을 거두어 각성에 저축하되, 각성 주위의 밭의 곡물을 그 성중에 저장하매', ref: '창세기 41:48' },
    { fn: () => { RT.sacks = 3; }, cam: [gs[1][0] + 10, gs[1][2] + 5, gs[1][1] - 8], look: [gs[1][0], gs[1][2] + 1.5, gs[1][1]], dur: 7, title: '풍년 일곱째 해', sub: '', t: '곡식이 바다 모래 같이 심히 많아, 세기를 그쳤으니 그 수가 한이 없음이었더라.', ref: '창세기 41:49' },
    { fn: () => { RT.sacks = 3; }, cam: [gs[2][0] + 8, gs[2][2] + 4, gs[2][1] + 9], look: [gs[2][0], gs[2][2] + 2, gs[2][1]], dur: 6, t: '언덕 위 곳간은 물 한 방울 들지 않았고, 곳간마다 곡식이 천장까지 쌓였습니다.' },
    { fn: () => { LAND = 'famine'; G.W().recolor(color); }, hour: 13, cam: [-50, 16, 40], cam2: [-70, 20, 10], look: [-100, 1, 40], look2: [-110, 1, 0], dur: 9, music: 'j_famine', sfx: 'wind',
      t: '애굽 땅에 일곱해 풍년이 그치고, 요셉의 말과 같이 일곱해 흉년이 들기 시작하매, 각국에는 기근이 있으나 애굽 온 땅에는 식물이 있더니', ref: '창세기 41:53–54', fadeOut: 1.6 },
    { black: true, title: '일곱 해 흉년', sub: '창세기 41:53–42:9', cam: [-22, 6, -60], look: [-22, 1, -66], dur: 4 },
  ], () => { GG.Game.musicOverride = null; S.day += 7 * 360; G.go('c6_open'); });
}

// ------------------------------------------------------------------ 6장 · the seven years of famine
function famineEnter(S, G, re) {
  if (LAND !== 'famine') { LAND = 'famine'; G.W().recolor(color); }
  if (!re) narr([{ kick: '창세기 41:55', title: '요셉에게 가라', t: '애굽 온 땅이 주리매 백성이 바로에게 부르짖어 양식을 구하는지라. 바로가 애굽 모든 백성에게 이르되 「요셉에게 가서 그가 너희에게 이르는대로 하라」 하니라.', ref: '창세기 41:55' }]);
}
function openGranary(S, G, k) {
  const g = sites.find(s => s.id === 'gran' + k), h = hAt(g.x, g.z);
  doorPush(G, () => cine([{ cam: [g.x + 5, h + 2.2, g.z + 9], look: [g.x, h + 2, g.z], dur: 5, sfx: 'door', t: k === 'A' ? '요셉이 모든 창고를 열고 애굽 백성에게 팔았습니다.' : k === 'B' ? '서쪽 마을 사람들이 곳간 앞으로 몰려들었습니다.' : '물이 닿지 않는 언덕 위 곳간의 곡식은 한 톨도 상하지 않았습니다.', ref: k === 'A' ? '창세기 41:56' : '',
    fn: () => { (S.q.opened = S.q.opened || {})[k] = 1; G.sfx('cheerC'); G.FX.burst(g.x, h + 1.5, g.z + 3, 26, { c: [0.95, 0.82, 0.45], sp: 2, up: 2 }); } }],
  () => { G.UI.quest(); G.checkStep(); }));
}
/* 문을 미는 몸짓이 보인 다음에 장면이 시작돼요 (예전에는 누르자마자 장면이 잘라 들어와 미는 것이 보이지 않았어요) */
function doorPush(G, go) { if (/[?&]feel=0\b/.test(location.search) || !(GG.Fit && !GG.Fit.off)) { go(); return; } act('pushDoor', 1.1); G.sfx('door', { vol: 0.5 }); setTimeout(() => { try { go(); } catch (e) { console.error(e); } }, 820); }
steps.c6_sell.talk = {
  byFarmer(S, G) { return sellTo(S, G, 'byFarmer', [N('farmer', '총리님… 풍년에 오분의 일을 바치라 하실 때는 원망도 했습니다. 그 곡식이 이렇게 돌아올 줄이야.', '', 'weary'),
    { n: '', t: '어떻게 할까요?', choices: [{ t: '"정한 값으로 파세요. 그리고 씨앗도 조금 덤으로 드리세요. 흉년이 끝나면 다시 뿌려야 하니까."', ok: true }, { t: '"값을 두 배로 받으세요. 모자라니까요."', ok: false, fb: '곳간은 백성을 살리려고 지은 것이었어요.' }] },
    N('farmer', '씨앗까지…! 총리님, 이 은혜를 잊지 않겠습니다.', '', 'happy')]); },
  byWoman(S, G) { return sellTo(S, G, 'byWoman', [N('woman', '아이들이 사흘을 굶었어요. 은이 이것밖에 없는데… 반 자루라도 될까요?', '', 'cry'),
    J('한 자루를 가져가세요. 모자라는 값은 아이들이 자라서 갚으면 돼요.', '', 'tender'), N('woman', '…한 자루를요? 총리님, 이 은혜를 어찌 갚을까요.', '', 'cry')]); },
  buyElder(S, G) { return sellTo(S, G, 'buyElder', [N('overseerW', '총리님! 저를 기억하십니까? 오분의 일이 웬 말이냐고 대들던 서쪽 마을 촌장입니다.', '', 'happy'),
    N('overseerW', '그때 총리님이 「지금 쌓은 곡식이 당신의 아이들을 살릴 거예요」 하셨지요. 제 손녀가… 살았습니다. 이제 다섯 살이에요.', '', 'cry'), J('하나님이 하신 일이에요, 촌장.', '', 'tender')]); },
  bySidon(S, G) { return sellTo(S, G, 'bySidon', [N('sidon', '바다 건너 시돈에서 왔습니다. 온 세상에 기근이 심하여, 각국 백성이 다 애굽으로 곡식을 사러 옵니다.', '창세기 41:57'),
    J('먼 길 오셨어요. 정한 값에 파세요. 이방인이라고 값을 더 받지 마세요.', '', 'calm')]); },
  byEdom(S, G) { return sellTo(S, G, 'byEdom', [N('edom', '에돔 땅에서 왔습니다. 가나안도 기근이 아주 심하지요.', '', 'weary'),
    N('edom', '헤브론 골짜기의 늙은 족장 집안도 곧 애굽으로 곡식을 사러 올 거라더군요. 아들이 열하나라던가…', '', 'calm'),
    J('……헤브론? 그 족장의 이름이… 혹시…', '', 'awe'), N('edom', '야곱이라던가. 이스라엘이라고도 하고. 옛날에 아들 하나를 들짐승에게 잃었다지요.', '', 'calm'),
    T('요셉의 손이 떨렸습니다. 이십 년 동안 한 번도 잊은 적 없는 이름이었습니다.')]); },
  byAmeni(S, G) { return sellTo(S, G, 'byAmeni', [N('ameni', '총리님께 곡식을 사러 왔습니다. 보디발 나리 댁에서… 얘야? 너… 요셉이냐?', '', 'awe'),
    J('아메니! 아메니 할아버지!', '', 'happy'), T('요셉은 총리의 자리에서 내려와, 늙은 종을 끌어안았습니다.'),
    N('ameni', '네 하나님이… 정말로 너와 함께 하셨구나. 그 구덩이에서도, 그 옥에서도.', '', 'cry'),
    J('할아버지가 가르쳐 주신 애굽 말로 바로 앞에서 말했어요. 엠 헤테프, 아메니. 평안히.', '', 'tender')]); },
};
function sellTo(S, G, id, lines) {
  const b = BUYERS.find(x => x.id === id); if ((S.q.sold || {})[id]) return false;
  if (b.last && Object.keys(S.q.sold || {}).length < 5) { say([N(id === 'byAmeni' ? 'ameni' : id, '…먼저 온 사람들부터 사게 해 주세요.')]); return; }
  say(lines, () => { (S.q.sold = S.q.sold || {})[id] = 1; G.sfx('coins'); emote(id, 'bow', 2); const k = Object.keys(S.q.sold).length; GG.UI.pop && GG.UI.pop('곡식을 내주었어요', k >= 6 ? '줄이 다 끝났어요' : `기다리는 사람이 ${6 - k}명 남았어요 · 곳간 곡식은 아직 넉넉해요`, 'coin'); G.UI.quest(); G.checkStep(); });
}
// the brothers come (창 42:1–9)
function cinBrothers(S, G, next) {
  const heb = SPOTS.jacobTent, hh = hAt(heb[0], heb[1] + 4), gx = 16, gz = -58, gh = hAt(gx, gz);
  const jx = gx, jz = gz - 1.6;
  cine([
    { hour: 9, fn: () => { S.q.heb2 = 1; S.q.broShow = 1; BRO.forEach((id, i) => place(id, heb[0] - 3 + (i % 5) * 1.5, heb[1] + 5 + Math.floor(i / 5) * 1.6, Math.PI)); place('jacob', heb[0], heb[1] + 2.6, 0); npcSet('jacob', { look: LOOK.jacobMourn }); place('benjamin2', heb[0] + 2.2, heb[1] + 2.4, -0.4); },
      cam: [heb[0] + 4.4, hh + 1.8, heb[1] + 9.6], look: [heb[0], hh + 1.2, heb[1] + 3.4], dur: 7, music: 'j_mourn', t: '때에 야곱이 애굽에 곡식이 있음을 보고 아들들에게 이르되, 「너희는 어찌하여 서로 관망만 하느냐」', ref: '창세기 42:1' },
    { cam: [heb[0] - 1.4, hh + 1.6, heb[1] + 5], look: [heb[0], hh + 1.4, heb[1] + 2.6], dur: 8, n: '야곱', t: '내가 들은즉 저 애굽에 곡식이 있다 하니, 너희는 그리로 가서 거기서 우리를 위하여 사오라. 그리하면 우리가 살고 죽지 아니하리라.', ref: '창세기 42:2', e: 'weary' },
    { cam: [heb[0] + 3.6, hh + 1.4, heb[1] + 1.4], look: [heb[0] + 2.2, hh + 1.5, heb[1] + 2.4], fadeOut:.94,dur: 8, t: '요셉의 형 십인이 애굽에서 곡식을 사려고 내려갔으나, 야곱이 요셉의 아우 베냐민을 그 형들과 함께 보내지 아니하였으니, 이는 그의 말이 재난이 그에게 미칠까 두렵다 함이었더라.', ref: '창세기 42:3–4' },
    { fadeIn:.86,fn: () => { S.q.heb2 = 0; G.teleport(jx, jz, 0); BRO.forEach((id, i) => place(id, gx - 4.5 + (i % 5) * 2.2, gz + 4 + Math.floor(i / 5) * 1.8, Math.PI)); ['byFarmer', 'byWoman', 'buyElder', 'bySidon', 'byEdom', 'byAmeni'].forEach(id => G.npcShow(id, false)); },
      cam: [gx + 8, gh + 2.6, gz + 12], cam2: [gx + 5, gh + 2, gz + 9], look: [gx, gh + 1.2, gz + 2], dur: 7, music: 'j_finale', t: '요셉이 나라의 총리로서 그 땅 모든 백성에게 팔더니, 요셉의 형들이 와서', ref: '창세기 42:6' },
    { fn: () => BRO.forEach((id, i) => { const n = G.npc(id); if (n) { n.act = null; n.emote = { k: 'prostrate', t: -i * 0.15, dur: 12, amb: true }; } }), cam: [jx + 0.8, gh + 2.8, jz - 2.8], look: [gx, gh + 0.3, gz + 5], dur: 9, t: '그 앞에서 땅에 엎드려 절하매', ref: '창세기 42:6' },
    { fn: () => { RT.dreamFx = 'sheaves'; RT.dreamK = 0; }, cam: [DREAM.x + 3.6, hAt(DREAM.x, DREAM.z) + 1.2, DREAM.z + 3.6], cam2: [DREAM.x + 2.8, hAt(DREAM.x, DREAM.z) + 1.6, DREAM.z + 2.8], look: [DREAM.x, hAt(DREAM.x, DREAM.z) + 0.8, DREAM.z], dur: 9, fadeIn: 1,
      each: t => { RT.dreamK = Math.min(1, t / 6); }, t: '요셉이 그들에게 대하여 꾼 꿈을 생각하고', ref: '창세기 42:9' },
    { fn: () => { RT.dreamFx = null; GG.Audio && GG.Audio.sfx('insight', { pitch: 1.0, vol: 0.7 }); cpose(null); BRO.forEach((id, i) => { const n = G.npc(id); if (n) { n.act = null; n.emote = { k: 'prostrate', t: 1.6 + i * 0.05, dur: 9, amb: true }; } }); }, cam: [gx + 1.4, gh + 0.55, gz + 8.5], cam2: [gx + 1.1, gh + 0.6, gz + 7.6], look: [jx, gh + 1.5, jz], dur: 5, fov: 0.6, fadeIn: 0.6,
      t: '곡식 단들이 둘러서서 절하던 그 꿈, 그대로였습니다. 스무 해 남짓이 지나 있었습니다.', ref: '창세기 37:7' }, /* v18.13d match cut: the real brothers bow just as the sheaves did */
    { fn: () => { RT.dreamFx = null; }, cam: [jx - 1.2, gh + 1.7, jz + 1.4], look: [jx, gh + 1.6, jz], dur: 7, fov: 0.55, fadeIn: 0.8, t: '요셉이 보고 형들인줄 아나, 모르는체 하고 엄한 소리로 그들에게 말하여…', ref: '창세기 42:7' },
    { cam: [jx + 1.6, gh + 1.7, jz + 1.2], look: [jx, gh + 1.6, jz], dur: 5, n: '요셉', t: '너희가 어디서 왔느냐?', ref: '창세기 42:7', e: 'cold' },
    { fn: () => { const n = G.npc('judah'); if (n) n.act = 'kneelRest'; }, cam: [gx - 2, gh + 1.2, gz + 1.6], look: [gx - 0.1, gh + 0.9, gz + 4], dur: 6, n: '유다', t: '곡물을 사려고 가나안에서 왔나이다.', ref: '창세기 42:7', e: 'fear' },
    { cam: [jx + 0.8, gh + 1.6, jz + 0.9], look: [jx, gh + 1.6, jz], dur: 7, fov: 0.5, t: '요셉은 그 형들을 아나, 그들은 요셉을 알지 못하더라.', ref: '창세기 42:8' },
    { cam: [gx + 14, gh + 8, gz + 14], cam2: [gx + 20, gh + 16, gz + 20], look: [gx, gh + 1, gz + 2], dur: 10, fadeOut: 2.4,
      t: '스무 해 전 도단의 구덩이에서 울던 소년이, 이제 애굽의 총리가 되어 형들 앞에 서 있었습니다. 그리고 이야기는 이제, 용서와 화해를 향해 나아갑니다.', ref: '창세기 42–45장' },
  ], () => { GG.Game.musicOverride = 'j_finale'; const H = S.hero || { lvl: 1 };
    narr([{ kick: '창세기 42:9', title: '모르는 체하고', t: '요셉은 곧바로 자기를 밝히지 않았습니다. 성경은 「요셉이 보고 형들인 줄 아나, 모르는 체하고 엄한 소리로 그들에게 말하여」라고 전합니다.', ref: '창세기 42:7–9' },
      { kick: '나의 여정', title: `${S.day}일의 기록`, t: `배운 애굽 말 ${Object.keys(S.q.words || {}).length}개 · 지은 곳간 ${['granA', 'granB', 'granC'].filter(k => S.built[k]).length}채 · 곡식을 판 사람 ${Object.keys(S.q.sold || {}).length}명 · 살펴서 알아낸 것 ${Object.keys(S.flags.lore || {}).length}개 · 만들어 본 요리 ${Object.keys(S.flags.dishes || {}).length}가지 · 체력 Lv ${H.lvl}`, ref: '' }], () => {
      S.q.broShow = 0; GG.Game.musicOverride = null; npcSet('jacob', { look: LOOK.jacob }); BRO.forEach(id => { const n = G.npc(id); if (n) { n.act = null; n.emote = null; } }); next(); }); });
}
// ------------------------------------------------------------------ precise targets (the guide light points at the next thing to use)
steps.p_approach.target = { x: 160, z: -141 };
steps.c2_store.target = S => { const sh = S.q.shelf || {}; const sp = specials.find(s => s.id.startsWith('sh_') && !sh[s.id.slice(3)]); return sp ? { x: sp.x, z: sp.z } : 'npc:scribe'; };
steps.c3_keeper.target = S => { const g = S.q.gave || {}; const i = [0, 1, 2, 3].find(k => !g[k]); if (i === undefined) return 'npc:oldP'; return S.water > 0 ? { x: CELL[i][0], z: -4.9 } : 'spot:basin'; };
steps.c3_charge.target = S => { const f = S.q.fed || {}; const i = [0, 1, 2, 3].find(k => !f[k]); if (i === undefined) return 'npc:prisA'; return Gm().P.carry === 'basket' ? { x: CELL[i][0], z: -4.9 } : { x: -33.7, z: 7 }; };
steps.c6_open.target = S => { const o = S.q.opened || {}; const k = ['A', 'B', 'C'].find(q => !o[q]); if (!k) return null; const g = sites.find(s => s.id === 'gran' + k); return { x: g.x, z: g.z + 4 }; };
/* v18.41 (c5_patrol's own target in c_steps.js is used: 호리 → the wagon → 카이 → the overseers; this line used to overwrite it and left no arrow before boarding) */

// =================================================================== v16.7 7장 형제들 · 8장 고센 땅 (창세기 42:9 – 47:12)
/* The story no longer stops when the brothers bow. 7장: 정탐꾼 누명 → 시므온을 묶어 둠 → 자루에 은을 도로 넣음 → 옥의 시므온 →
   야곱이 베냐민을 보냄(유다의 담보) → 요셉의 집 잔치(나이 순서 자리 · 베냐민의 다섯 배 몫) → 은잔 → 유다의 간청 → 「나는 요셉이라」.
   8장: 아버지께 보낼 수레와 선물 → 브엘세바의 밤 → 고센에서 아버지를 맞음 → 바로 앞에서(목자라 하라) → 고센에 정착.
   After that the free journey (j_end) adds 고센 마을: Jacob's tents, the brothers, sheep — and their side requests (IF). */
const GOSHEN = [78, 56];
const BRO11 = ['reuben', 'simeon', 'levi', 'judah', 'dan', 'naphtali', 'gad', 'asher', 'issachar', 'zebulun', 'benjamin2'];
const AGE = { reuben: '레아의 맏아들', simeon: '레아의 둘째', levi: '레아의 셋째', judah: '레아의 넷째', dan: '빌하의 첫째', naphtali: '빌하의 둘째', gad: '실바의 첫째', asher: '실바의 둘째', issachar: '레아의 다섯째', zebulun: '레아의 여섯째', benjamin2: '라헬의 둘째, 막내' };
const grown = id => { const L0 = LOOK[id] || LOOK.man; return Object.assign({}, L0, { beard: L0.beard === 'none' ? 'short' : 'long', beardCol: L0.beardCol || L0.hair, build: (L0.build || 1) * 1.04 }); };
const ageBrothers = () => { for (const id of BRO) { const n = Gm().npc(id); if (n && !n.d.grown) npcSet(id, { look: grown(id), grown: 1 }); } };
for (const n of npcs) { if (n.id === 'jacob' || n.id === 'benjamin2') { const s0 = n.show; n.show = S => s0(S) || !!S.q.goshen || !!S.q.famShow; } }
const GH = () => hAt(GOSHEN[0], GOSHEN[1]);
const hide = ids => ids.forEach(id => { const n = Gm().npc(id); if (n) n.forceVis = false; });
const showAt = (id, x, z, f, o) => place(id, x, z, f, Object.assign({ vis: true }, o || {}));
const brosRow = (x, z, f, ids, gap) => (ids || BRO).forEach((id, i) => showAt(id, x + (i % 6) * (gap || 1.5) - 3.6, z + Math.floor(i / 6) * 1.6, f));
const G7GRAN = [16, -58], G7HOUSE = [SPOTS.josephHouse[0], SPOTS.josephHouse[1] + 6], /* the courtyard in front of the house */ G7YARD = SPOTS.yard, G7HEB = SPOTS.jacobTent;
const atHouse = S => { S.q.broShow = 1; S.q.famShow = 1; ageBrothers(); const [hx, hz] = G7HOUSE; BRO11.forEach((id, i) => showAt(id, hx - 4 + (i % 6) * 1.6, hz + 4 + Math.floor(i / 6) * 1.5, Math.PI)); };

function cinSpies(S, G, next) { const [gx, gz] = G7GRAN, gh = hAt(gx, gz), jx = gx, jz = gz - 1.6;
  cine([
    { hour: 10, fn: () => { ageBrothers(); S.q.broShow = 1; G.teleport(jx, jz, 0); brosRow(gx, gz + 4, Math.PI); },
      cam: [gx + 6, gh + 2.2, gz + 9], look: [gx, gh + 1.2, gz + 3], dur: 6, music: 'j_mourn', t: '요셉이 그들에게 대하여 꾼 꿈을 생각하고 그들에게 이르되,', ref: '창세기 42:9' },
    { cam: [jx + 1.4, gh + 1.7, jz + 1.2], look: [jx, gh + 1.6, jz], dur: 6, n: '요셉', t: '너희는 정탐들이라. 이 나라의 틈을 엿보려고 왔느니라.', ref: '창세기 42:9', e: 'cold' },
    { cam: [gx - 2, gh + 1.3, gz + 1.8], look: [gx - 0.6, gh + 1.1, gz + 4], dur: 8, n: '유다', t: '내 주여 아니니이다. 우리는 다 한 사람의 아들로서 독실한 자니, 종들은 정탐이 아니니이다. 주의 종 우리들은 십이 형제로서 가나안 땅 한 사람의 아들들이라. 말째 아들은 오늘 아버지와 함께 있고 또 하나는 없어졌나이다.', ref: '창세기 42:10–13', e: 'fear' },
    { cam: [jx + 0.9, gh + 1.7, jz + 1.1], look: [jx, gh + 1.6, jz], dur: 8, fov: 0.55, n: '요셉', t: '나는 하나님을 경외하노니 너희는 이같이 하여 생명을 보전하라 너희가 독실한 자이면 너희 형제중 한 사람만 그 옥에 갇히게 하고 너희는 곡식을 가지고 가서 너희 집들의 주림을 구하고, 너희 말째 아우를 내게로 데리고 오라.', ref: '창세기 42:18–20', e: 'cold' },
    { cam: [gx + 2.2, gh + 1.4, gz + 6.2], look: [gx, gh + 1.2, gz + 4.2], dur: 10, n: '형들', t: '우리가 아우의 일로 인하여 범죄하였도다. 그가 우리에게 애걸할 때에 그 마음의 괴로움을 보고도 듣지 아니하였으므로 이 괴로움이 우리에게 임하도다.', ref: '창세기 42:21', e: 'sad' }, /* v18.42 the brothers' confession (the pit scene's foreshadowing comes home) */
    { cam: [gx + 2.6, gh + 1.4, gz + 6.8], look: [gx, gh + 1.2, gz + 4.2], dur: 9, n: '르우벤', t: '내가 너희더러 그 아이에게 득죄하지 말라고 하지 아니하였느냐? 그래도 너희가 듣지 아니하였느니라. 그러므로 그의 피 값을 내게 되었도다.', ref: '창세기 42:22', e: 'sad' },
    { fn: () => cpose('weep', 6), cam: [jx - 3, gh + 1.5, jz - 2.4], look: [jx, gh + 1.4, jz], dur: 7, t: '피차간에 통변을 세웠으므로 그들은 요셉이 그 말을 알아 들은줄을 알지 못하였더라. 요셉이 그들을 떠나 가서 울고,', ref: '창세기 42:23–24' },
    { fn: () => { cpose(null); const n = G.npc('simeon'); if (n) { n.act = 'bound'; } }, cam: [gx - 0.6, gh + 1.6, gz + 1.4], look: [gx - 1.5, gh + 0.9, gz + 4], dur: 7, t: '다시 돌아와서 그들과 말하다가 그들 중에서 시므온을 취하여 그들의 목전에서 결박하고', ref: '창세기 42:24' },
  ], () => { const n = G.npc('simeon'); if (n) n.act = null; GG.UI.quest(); next && next(); });
}
function cinDepart(S, G, next) { const [gx, gz] = G7GRAN, gh = hAt(gx, gz);
  cine([
    { fn: () => { hide(['simeon']); BRO.filter(id => id !== 'simeon').forEach((id, i) => walkTo(id, gx + 30 + i, gz + 40, 1.6)); }, cam: [gx + 6, gh + 3, gz + 6], look: [gx + 14, gh + 1, gz + 18], dur: 7, music: 'j_mourn',
      t: '그들이 곡식을 나귀에 싣고 그곳을 떠났더니 한 사람이 객점에서 나귀에게 먹이를 주려고 자루를 풀고 본즉 그 돈이 자루 아구에 있는지라.', ref: '창세기 42:26–27' },
    { fn: () => { S.q.heb2 = 1; place('jacob', G7HEB[0], G7HEB[1] + 2.6, 0); npcSet('jacob', { look: LOOK.jacobMourn }); place('reuben', G7HEB[0] - 1.2, G7HEB[1] + 4.6, Math.PI, { vis: true }); /* v18.34 Reuben is there to speak */ }, cam: [G7HEB[0] + 3.4, hAt(G7HEB[0], G7HEB[1]) + 1.6, G7HEB[1] + 6.4], look: [G7HEB[0], hAt(G7HEB[0], G7HEB[1]) + 1.3, G7HEB[1] + 2.6], dur: 8,
      n: '야곱', t: '너희가 나로 나의 자식들을 잃게 하도다. 요셉도 없어졌고 시므온도 없어졌거늘 베냐민을 또 빼앗아 가고자 하니, 이는 다 나를 해롭게 함이로다.', ref: '창세기 42:36', e: 'weary' },
    /* v18.34 Reuben's pledge (42:37), so Judah's later pledge (43:9) reads against it: words offered vs. himself offered */
    { cam: [G7HEB[0] + 0.6, hAt(G7HEB[0], G7HEB[1]) + 1.55, G7HEB[1] + 3.2], look: [G7HEB[0] - 1.2, hAt(G7HEB[0], G7HEB[1]) + 1.5, G7HEB[1] + 4.6], dur: 7, n: '르우벤', t: '내가 그를 아버지께로 데리고 오지 아니하거든 나의 두 아들을 죽이소서. 그를 내 손에 맡기소서…', ref: '창세기 42:37' },
    { cam: [G7HEB[0] + 1.6, hAt(G7HEB[0], G7HEB[1]) + 1.6, G7HEB[1] + 4.6], look: [G7HEB[0], hAt(G7HEB[0], G7HEB[1]) + 1.4, G7HEB[1] + 2.6], dur: 6, n: '야곱', t: '내 아들은 너희와 함께 내려가지 못하리니, 그의 형은 죽고 그만 남았음이라.', ref: '창세기 42:38', e: 'sad' },
  ], () => { S.q.heb2 = 0; S.q.broShow = 0; npcSet('jacob', { look: LOOK.jacob }); BRO.forEach(id => { const n = G.npc(id); if (n) n.forceVis = undefined; }); next && next(); });
}
function cinJudahPledge(S, G, next) { const hh = hAt(G7HEB[0], G7HEB[1]);
  cine([
    { hour: 8, fn: () => { S.q.heb2 = 1; brosRow(G7HEB[0], G7HEB[1] + 5, Math.PI, BRO.filter(id => id !== 'simeon')); place('jacob', G7HEB[0], G7HEB[1] + 2.6, 0); npcSet('jacob', { look: LOOK.jacobMourn }); },
      cam: [G7HEB[0] + 5, hh + 2.6, G7HEB[1] + 10], look: [G7HEB[0], hh + 1.2, G7HEB[1] + 3], dur: 7, music: 'j_mourn', t: '그 땅에 기근이 심하고, 그들이 애굽에서 가져온 곡식을 다 먹으매', ref: '창세기 43:1–2' },
    { cam: [G7HEB[0] - 1.6, hh + 1.5, G7HEB[1] + 5.4], look: [G7HEB[0] - 0.6, hh + 1.5, G7HEB[1] + 4.8], dur: 9, n: '유다', t: '저 아이를 나와 함께 보내시면 우리가 곧 가리니, 그러면 우리와 아버지와 우리 어린 것들이 다 살고 죽지 아니하리이다. 내가 그의 몸을 담보하오리니 아버지께서 내 손에 그를 물으소서…', ref: '창세기 43:8–9', e: 'solemn' },
    { cam: [G7HEB[0] + 1.4, hh + 1.6, G7HEB[1] + 4.6], look: [G7HEB[0], hh + 1.5, G7HEB[1] + 2.6], dur: 9, n: '야곱', t: '그러할진대 이렇게 하라. 너희는 이 땅의 아름다운 소산을 그릇에 담아가지고 내려가서 그 사람에게 예물을 삼을지니 곧 유향 조금과 꿀 조금과 향품과 몰약과 비자와 파단행이니라.', ref: '창세기 43:11', e: 'weary' },
    { cam: [G7HEB[0] + 2.8, hh + 1.4, G7HEB[1] + 3.4], look: [G7HEB[0], hh + 1.5, G7HEB[1] + 2.6], dur: 7, n: '야곱', t: '전능하신 하나님께서 그 사람 앞에서 너희에게 은혜를 베푸사, 그 사람으로 너희 다른 형제와 베냐민을 돌려보내게 하시기를 원하노라. 내가 자식을 잃게 되면 잃으리로다.', ref: '창세기 43:14', e: 'weary' },
  ], () => { S.q.heb2 = 0; npcSet('jacob', { look: LOOK.jacob }); next && next(); });
}
function cinFeast(S, G, next) { const [hx, hz] = G7HOUSE, hh = hAt(hx, hz + 4);
  cine([
    { hour: 12, fn: () => { G.teleport(hx, hz + 1.2, 0); S.q.broShow = 1; BRO11.forEach((id, i) => showAt(id, hx - 6 + (i % 6) * 2.2, hz + 6 + Math.floor(i / 6) * 2, Math.PI)); },
      cam: [hx + 7, hh + 2.6, hz + 12], look: [hx, hh + 1.2, hz + 6], dur: 7, music: 'j_finale', t: '요셉이 베냐민이 그들과 함께 있음을 보고 청지기에게 이르되, 「이 사람들을 집으로 인도해 들이고 짐승을 잡고 준비하라. 이 사람들이 오정에 나와 함께 먹을 것이니라」', ref: '창세기 43:16' },
    { cam: [hx + 1.8, hh + 1.6, hz + 3.2], look: [hx + 0.4, hh + 1.4, hz + 6.2], dur: 7, fov: 0.55, n: '요셉', t: '너희 아버지 너희가 말하던 그 노인이 안녕하시냐? 지금까지 생존하셨느냐?', ref: '창세기 43:27' },
    { fn: () => { BRO11.forEach((id, i) => { const n = G.npc(id); if (n) n.emote = { k: 'prostrate', t: -i * 0.1, dur: 7, amb: true }; }); }, cam: [hx - 4, hh + 2.4, hz + 2], look: [hx - 1, hh + 0.5, hz + 6.5], dur: 7, n: '유다', t: '주의 종 우리 아비가 평안하고 지금까지 생존하였나이다.', ref: '창세기 43:28' },
    { fn: () => BRO11.forEach(id => { const n = G.npc(id); if (n) n.emote = null; }), cam: [hx + 4.2, hh + 1.5, hz + 8.8], look: [hx + 4.4, hh + 1.3, hz + 8], dur: 7, n: '요셉', t: '너희가 내게 말하던 너희 작은 동생이 이냐? …소자여, 하나님이 네게 은혜 베푸시기를 원하노라.', ref: '창세기 43:29' },
    { fn: () => { G.teleport(hx + 13, hz - 1, -Math.PI / 2); cpose('weep', 8); }, cam: [hx + 10.8, hAt(hx + 13, hz - 1) + 1.5, hz + 0.6], look: [hx + 13, hAt(hx + 13, hz - 1) + 1.4, hz - 1], dur: 8, fadeIn: 0.6,
      t: '요셉이 아우를 인하여 마음이 타는듯 하므로 급히 울곳을 찾아 안방으로 들어가서 울고, 얼굴을 씻고 나와서 그 정을 억제하고 음식을 차리라 하매', ref: '창세기 43:30–31' },
  ], () => { cpose(null); G.teleport(hx, hz + 1.2, 0); next && next(); });
}
function cinMarvel(S, G, next) { const [hx, hz] = G7HOUSE, hh = hAt(hx, hz + 4);
  cine([
    /* v18.55 three tables (창 43:32): Joseph alone, the brothers together, the Egyptians who ate with him apart */
    { fn: () => { BRO11.forEach((id, i) => showAt(id, hx - 6 + i * 1.2, hz + 7, Math.PI, { sit: true, act: 'eat' })); G.teleport(hx, hz + 3.4, 0); cpose('sitg', 40, true); showAt('steward2', hx + 8, hz + 4.6, -Math.PI / 2, { sit: true, act: 'eat' }); },
      cam: [hx - 9, hh + 3.2, hz + 2.6], look: [hx + 1, hh + 0.8, hz + 5.4], dur: 9, music: 'j_finale',
      t: '그들이 요셉에게 따로 하고 그 형제들에게 따로 하고 배식하는 애굽 사람에게도 따로 하니 애굽 사람은 히브리 사람과 같이 먹으면 부정을 입음이었더라.', ref: '창세기 43:32' },
    { fn: () => BRO11.forEach((id, i) => showAt(id, hx - 6 + i * 1.2, hz + 7, Math.PI, { sit: true, act: 'eat' })), cam: [hx + 8, hh + 2.6, hz + 11], look: [hx, hh + 0.9, hz + 7], dur: 8, music: 'j_finale',
      t: '그들이 요셉의 앞에 앉되 그 장유의 차서대로 앉히운바 되니 그들이 서로 이상히 여겼더라.', ref: '창세기 43:33' },
    { cam: [hx + 6.6, hh + 1.3, hz + 5], look: [hx + 6, hh + 0.9, hz + 7], dur: 8, t: '요셉이 자기 식물로 그들에게 주되 베냐민에게는 다른 사람보다 오배나 주매, 그들이 마시며 요셉과 함께 즐거워하였더라.', ref: '창세기 43:34' },
  ], () => { cpose(null); BRO11.forEach(id => { const n = G.npc(id); if (n) { n.sit = false; n.act = null; } }); { const st = G.npc('steward2'); if (st) { st.sit = false; st.act = null; } } next && next(); });
}
function cinCup(S, G, next) { const cx = 34, cz = -30, ch = hAt(cx, cz), [hx, hz] = G7HOUSE, hh = hAt(hx, hz + 4);
  cine([
    { hour: 6, fn: () => { BRO11.forEach((id, i) => showAt(id, cx + (i % 6) * 1.6 - 4, cz + Math.floor(i / 6) * 1.8, 0.6)); showAt('steward2', cx - 3, cz - 6, 0.4); },
      cam: [cx + 8, ch + 3, cz - 8], look: [cx, ch + 1.2, cz], dur: 7, music: 'j_mourn', t: '개동시에 사람들과 그 나귀를 보내니라. 그들이 성에서 나가 멀리 가기 전에, 청지기가 그들의 뒤를 따라 미쳐', ref: '창세기 44:3–6' },
    { fn: () => { const n = G.npc('benjamin2'); if (n) n.act = 'kneelRest'; }, cam: [cx + 4.4, ch + 1.4, cz + 3.2], look: [cx + 4, ch + 0.8, cz + 1.8], dur: 8, t: '그들이 각각 급히 자루를 땅에 내려놓고 각기 푸니, 그가 나이 많은 자에게서부터 시작하여 나이 적은 자에게까지 수탐하매 잔이 베냐민의 자루에서 발견된지라.', ref: '창세기 44:11–12' },
    { fn: () => BRO11.forEach((id, i) => { const n = G.npc(id); if (n) n.emote = { k: 'weep', t: -i * 0.1, dur: 9, amb: true }; }), cam: [cx - 3, ch + 2.2, cz + 5], look: [cx, ch + 1, cz + 0.6], dur: 6, t: '그들이 옷을 찢고 각기 짐을 나귀에 싣고 성으로 돌아오니라.', ref: '창세기 44:13' },
    { fn: () => { G.teleport(hx, hz + 1.2, 0); BRO11.forEach((id, i) => { const n = showAt(id, hx - 5 + (i % 6) * 2, hz + 5 + Math.floor(i / 6) * 1.6, Math.PI); if (n) n.emote = { k: 'prostrate', t: -i * 0.08, dur: 10, amb: true }; }); hide(['steward2']); },
      cam: [hx + 5, hh + 2.4, hz + 9], look: [hx, hh + 0.6, hz + 5], dur: 7, fadeIn: 0.8, t: '유다와 그 형제들이 요셉의 집에 이르니 요셉이 오히려 그곳에 있는지라. 그 앞 땅에 엎드리니', ref: '창세기 44:14' },
    { cam: [hx + 1.6, hh + 1.2, hz + 4], look: [hx + 0.4, hh + 0.8, hz + 3.2], dur: 9, n: '유다', t: '하나님이 종들의 죄악을 적발하셨으니 우리와 이 잔이 발견된 자가 다 내 주의 종이 되겠나이다.', ref: '창세기 44:16', e: 'cry' }, /* v18.42 Judah's confession */
  ], () => { BRO11.forEach(id => { const n = G.npc(id); if (n) n.emote = null; }); next && next(); });
}
// When Judah offers to stay, his hand comes to his chest. The other
// stays on his thigh. Between phrases the shot is allowed to rest.
addPose('pleadFamily',false,(r,p,t)=>{
  MP.kneelRest(r,p,t);
  const u=GG.Cine.t,v=beatWindow(u,.521,1.667,4.69,6.363),b=sst(5.181,7.34,u),rise=sst(7.764,8.694,u);
  bset(r,B.chest,.077+.16*b-.107*rise,-.121*v,.056*v);
  bset(r,B.head,-.22+.487*b-.377*rise,-.04-.129*v,-.055*v);
  handIK(r,'R',-.073,.639,.229,.94*v);
  handIK(r,'L',.179,.222,.264,.82);
},true);
function cinPlea(S, G, next) { const [hx, hz] = G7HOUSE, hh = hAt(hx, hz + 4), jd = () => G.npc('judah'), as = G.npc('asenath'), av = as && as.forceVis; /* (she stood half cut off at the edge of his close take) */
  cine([
    { fn:()=>{
        BRO11.forEach(id=>{const n=G.npc(id);if(n)n.act='kneelRest';});
        if(jd())showAt('judah',hx+.441,hz+3.2,Math.PI+.173,{act:'kneelRest'});
      },actorId:'judah',address:'hero',keepFrame:true,
      cam:[hx+1.995,hh+1.331,hz+1.96],cam2:[hx+1.877,hh+1.267,hz+2.049],
      look:[hx+.407,hh+.759,hz+3.163],fov:.717,dur:9, music: 'j_mourn',
      n: '유다', t: '내 주여, 청컨대 종으로 내 주의 귀에 한 말씀을 고하게 하소서. … 아비의 생명과 아이의 생명이 서로 결탁되었거늘,', ref: '창세기 44:18, 30', e: 'cry' },
    { actorId:'judah',address:'hero',reaction:'hero',keepFrame:true,
      cam:[hx+1.38,hh+1.462,hz+3.51],cam2:[hx+1.189,hh+1.493,hz+3.296],
      look:[hx+.032,hh+1.394,hz+1.203],fov:.598,dur:9,n:'유다', t: '아이의 없음을 보고 죽으리니, 이같이 되면 종들이 주의 종 우리 아비의 흰 머리로 슬피 음부로 내려가게 함이니이다.', ref: '창세기 44:31', e: 'cry' },
    { actorId:'judah',address:'hero',keepFrame:true,
      fn:()=>{if(jd())jd().act='pleadFamily';},
      cam:[hx+1.352,hh+1.118,hz+1.629],cam2:[hx+1.241,hh+1.023,hz+1.792],
      look:[hx+.416,hh+.788,hz+3.192],fov:.689,dur:9,n:'유다', t: '주의 종으로 아이를 대신하여 있어서 주의 종이 되게 하시고 아이는 형제와 함께 도로 올려 보내소서. 내가 어찌 아이와 함께 하지 아니하고 내 아비에게로 올라 갈 수 있으리이까.', ref: '창세기 44:33–34', e: 'cry' },
    { fn:()=>{GG.Gaze?.at(G.P,jd(),6.4);if(as)as.forceVis=false;},keepFrame:true,
      cam:[hx+1.02,hh+1.56,hz+2.49],look:[hx+.03,hh+1.46,hz+1.21],dur:7,fov:.56,t:'스무 해 남짓 전, 아우 요셉을 팔자고 했던 유다가 이제 아우 베냐민을 위해 자기를 내어 주고 있었습니다.', ref: '창세기 37:26–27; 44:33' },
  ],()=>{if(as)as.forceVis=av;BRO11.forEach(id=>{const n=G.npc(id);if(n)n.act=null;}); next?.();});
}
function cinIAmJoseph(S, G, next) { const [hx, hz] = G7HOUSE, hh = hAt(hx, hz + 4);
  /* v18.58 when Joseph speaks the lens finds his real head (he weeps bent over, so a fixed height looked over the top of it or cut him off at the edge) */
  const jHead = () => { const P = GG.Game.P, w = P.rig && P.rig.world && GG.HBI && P.rig.world[GG.HBI.head]; return w && isFinite(w[13]) && Math.hypot(w[12] - P.x, w[14] - P.z) < 1.5 ? [w[12], w[13] + 0.08, w[14]] : [P.x, P.y + 1.5, P.z]; };
  let jA, jT = 0; const onJ = (dx, dy, dz) => () => { const eye = () => { const h = jHead(), P = GG.Game.P, w = P.rig && P.rig.world && GG.HBI && P.rig.world[GG.HBI.head], a = w && isFinite(w[8]) ? Math.atan2(w[8], w[10]) : P.face; /* v32 the lens looks into his face, wherever he turns it */ const tn = performance.now(), dj = Math.min(0.5, (tn - jT) / 1000); jA = jA === undefined || tn - jT > 900 ? a : jA + Math.atan2(Math.sin(a - jA), Math.cos(a - jA)) * (1 - Math.exp(-dj * 2.6)); jT = tn; const D = Math.hypot(dx, dz) * 1.05, b = jA + 0.3; return { look: [h[0], h[1] - 0.06, h[2]], cam: [h[0] + Math.sin(b) * D, h[1] + dy, h[2] + Math.cos(b) * D] }; }; return { cam: () => eye().cam, look: () => eye().look }; };
  cine([
    { fn: () => { G.teleport(hx, hz, 0); /* v18.58 Joseph on his mark: every camera here is aimed at this spot */ cpose('weep', 10); hide(['asenath', 'steward2']); /* v18.42 45:1 「그와 함께 한 다른 사람이 없었더라」 */ BRO11.forEach((id, i) => showAt(id, hx - 4 + (i % 6) * 1.6, hz + 4 + Math.floor(i / 6) * 1.5, Math.PI)); }, cam: [hx + 2, hh + 1.6, hz - 1.8], look: [hx, hh + 1.5, hz + 0.6], dur: 8, music: 'j_finale',
      t: '요셉이 시종하는 자들 앞에서 그 정을 억제하지 못하여 소리질러 「모든 사람을 자기에게서 물러가라」 하고, 그 형제에게 자기를 알리니 때에 그와 함께한 자가 없었더라. 요셉이 방성대곡하니 애굽 사람에게 들리며 바로의 궁중에 들리더라.', ref: '창세기 45:1–2' },
    { at: onJ(1.22, 0.05, 1.46), cam: [hx + 1, hh + 1.7, hz + 1.2], look: [hx, hh + 1.6, hz], dur: 7, fov: 0.48, n: '요셉', t: '나는 요셉이라. 내 아버지께서 아직 살아 계시니이까?', ref: '창세기 45:3', e: 'cry' },
    { fn: () => BRO11.forEach(id => { const n = G.npc(id); if (n) n.act = 'kneelRest'; }), cam: [hx - 3, hh + 1.8, hz + 1], look: [hx - 1, hh + 1, hz + 4.5], dur: 6, t: '형들이 그 앞에서 놀라서 능히 대답하지 못하는지라.', ref: '창세기 45:3' },
    { at: onJ(1.40, 0.05, 1.60), cam: [hx + 1.4, hh + 1.6, hz + 1.6], look: [hx, hh + 1.6, hz], dur: 9, n: '요셉', t: '나는 당신들의 아우 요셉이니 당신들이 애굽에 판 자라. 당신들이 나를 이곳에 팔았으므로 근심하지 마소서. 한탄하지 마소서. 하나님이 생명을 구원하시려고 나를 당신들 앞서 보내셨나이다.', ref: '창세기 45:4–5', e: 'cry' },
    { at: onJ(-1.20, 0.05, 1.80), cam: [hx - 1.2, hh + 1.6, hz + 1.8], look: [hx, hh + 1.6, hz], dur: 9, n: '요셉', t: '그런즉 나를 이리로 보낸 자는 당신들이 아니요 하나님이시라. 하나님이 나로 바로의 아비를 삼으시며 그 온 집의 주를 삼으시며 애굽 온 땅의 치리자를 삼으셨나이다.', ref: '창세기 45:8', e: 'tender' },
    { fn: () => { const b = G.npc('benjamin2'); if (b) { b.act = null; G.npcTo('benjamin2', hx + 0.5, hz + 0.9, Math.PI, false); b.emote = { k: 'weep', t: 0, dur: 22, amb: true }; } }, cam: [hx + 2.6, hh + 1.5, hz + 0.4], look: [hx + 0.2, hh + 1.4, hz + 0.5], dur: 8,
      t: '자기 아우 베냐민의 목을 안고 우니 베냐민도 요셉의 목을 안고 우니라. 요셉이 또 형들과 입맞추며 안고 우니 형들이 그제야 요셉과 말하니라.', ref: '창세기 45:14–15' },
    /* v18.73 the made-up lines after 45:15 (Benjamin's promise and stone, Judah's and Reuben's words, Joseph's answers) are gone: the main story is the Bible only */
  ], () => { cpose(null); BRO11.forEach(id => { const n = G.npc(id); if (n) { n.act = null; n.emote = null; } }); next && next(); });
}
function cinSendOff(S, G, next) { const cx = 34, cz = -30, ch = hAt(cx, cz), hh = hAt(G7HEB[0], G7HEB[1]);
  cine([
    { hour: 7, fn: () => { G.teleport(cx - 2, cz - 3, 0.5); BRO11.forEach((id, i) => showAt(id, cx + (i % 6) * 1.6 - 3, cz + 2 + Math.floor(i / 6) * 1.8, 0.4)); },
      cam: [cx + 6, ch + 2.6, cz - 5], look: [cx, ch + 1.2, cz + 2], dur: 8, music: 'j_finale', t: '그들에게 다 각기 옷 한벌씩 주되 베냐민에게는 은 삼백과 옷 다섯벌을 주고, 그가 또 이와 같이 그 아비에게 보내되 수나귀 열 필에 애굽의 아름다운 물품을 실리고 암나귀 열 필에는 아비에게 길에서 공궤할 곡식과 떡과 양식을 실리고…', ref: '창세기 45:22–23' },
    (() => { const sh = garmentBeat(3, [cx, ch + 1.25, cz + 2], [cx, ch + 0.75, cz + 5], '네 번째 옷 · 옷을 빼앗겼던 요셉이, 이제 형들에게 옷을 입혀 줍니다.'), f0 = sh.fn;
      sh.fn = () => { f0(); const n = G.npc('benjamin2') || G.npc(BRO11[0]); if (!n) return; const h = hAt(n.x, n.z), f = n.face, sx = Math.cos(f) * 0.7, sz = -Math.sin(f) * 0.7; // in front of Benjamin, a little to the side, looking up at his new clothes
        sh.look = [n.x, h + 1.3, n.z]; sh.cam = [n.x + Math.sin(f) * 3.4 + sx, h + 0.8, n.z + Math.cos(f) * 3.4 + sz]; sh.cam2 = [n.x + Math.sin(f) * 2.8 + sx, h + 0.9, n.z + Math.cos(f) * 2.8 + sz];
        /* v18.58 the lens sat inside a wall or a pack animal (a plain brown screen, nobody in it): try the spots around him until the way to his face is clear and no one stands on the lens */
        { const W = GG.Game.W(), ok = c => { if (W && W.ray && W.ray(c[0], c[1], c[2], sh.look[0], sh.look[1], sh.look[2]) < 1) return false; if (GG.Game.solidAt && GG.Game.solidAt(c[0], c[2], 0.5)) return false; const E = GG.Game.ENT.npcs; for (const id in E) { const m = E[id]; if (m !== n && m.vis && Math.hypot(m.x - c[0], m.z - c[2]) < (m.d.animal ? 1.6 : 0.9)) return false; } return true; };
          if (!ok(sh.cam) || !ok(sh.cam2)) for (const [da, r, up] of [[0.5, 3.2, 1.2], [-0.5, 3.2, 1.2], [1.0, 3, 1.3], [-1.0, 3, 1.3], [0, 2.2, 1.4], [1.6, 2.8, 1.4], [-1.6, 2.8, 1.4], [0.3, 4.5, 2.2], [-0.3, 4.5, 2.2], [3.14, 3, 1.5]]) { const a = f + da, c = [n.x + Math.sin(a) * r, h + up, n.z + Math.cos(a) * r], c2 = [n.x + Math.sin(a) * (r - 0.5), h + up + 0.05, n.z + Math.cos(a) * (r - 0.5)]; if (ok(c) && ok(c2)) { sh.cam = c; sh.cam2 = c2; break; } }
          /* and never under the ground: on a slope the low lens (0.8 m above Benjamin's feet, 3 m away) could sit below the hillside */ for (const c of [sh.cam, sh.cam2]) c[1] = Math.max(c[1], hAt(c[0], c[2]) + 0.75); } };
      return sh; })(),
    { cam: [cx - 0.4, ch + 1.7, cz - 1.6], look: [cx - 2, ch + 1.6, cz - 3], dur: 6, n: '요셉', t: '당신들은 노중에서 다투지 말라.', ref: '창세기 45:24', e: 'happy' },
    { fn: () => { S.q.heb2 = 1; place('jacob', G7HEB[0], G7HEB[1] + 2.6, 0); npcSet('jacob', { look: LOOK.jacob }); }, cam: [G7HEB[0] + 3, hh + 1.5, G7HEB[1] + 5.6], look: [G7HEB[0], hh + 1.4, G7HEB[1] + 2.6], dur: 8, fadeIn: 0.8,
      t: '가나안 땅으로 들어가서 아비 야곱에게 이르러 고하여 가로되 「요셉이 지금까지 살아 있어 애굽 땅 총리가 되었더이다」 야곱이 그들을 믿지 아니하므로 기색하더니, 요셉의 자기를 태우려고 보낸 수레를 보고야 기운이 소생한지라.', ref: '창세기 45:26–27' },
    { cam: [G7HEB[0] + 1.2, hh + 1.6, G7HEB[1] + 4], look: [G7HEB[0], hh + 1.5, G7HEB[1] + 2.6], dur: 7, fov: 0.55, n: '야곱', t: '족하도다. 내 아들 요셉이 지금까지 살았으니 내가 죽기 전에 가서 그를 보리라.', ref: '창세기 45:28', e: 'cry' },
    { hour: 21, fn: () => { place('jacob', G7HEB[0] + 6, G7HEB[1] - 20, 0.3, { act: 'kneelRest' }); }, cam: [G7HEB[0] + 9, hAt(G7HEB[0] + 6, G7HEB[1] - 20) + 1.4, G7HEB[1] - 16], look: [G7HEB[0] + 6, hAt(G7HEB[0] + 6, G7HEB[1] - 20) + 1.2, G7HEB[1] - 20], dur: 9, fadeIn: 1,
      t: '이스라엘이 모든 소유를 이끌고 발행하여 브엘세바에 이르러 그 아비 이삭의 하나님께 희생을 드리니, 밤에 하나님이 이상 중에 이스라엘에게 나타나시고', ref: '창세기 46:1–2' },
    { cam: [G7HEB[0] + 6.6, hAt(G7HEB[0] + 6, G7HEB[1] - 20) + 3, G7HEB[1] - 17], look: [G7HEB[0] + 6, hAt(G7HEB[0] + 6, G7HEB[1] - 20) + 12, G7HEB[1] - 24], dur: 9, fov: 1.1,
      t: '「나는 하나님이라 네 아비의 하나님이니 애굽으로 내려가기를 두려워 말라. 내가 거기서 너로 큰 민족을 이루게 하리라. 내가 너와 함께 애굽으로 내려가겠고 정녕 너를 인도하여 다시 올라올 것이며」', ref: '창세기 46:3–4' },
  ], () => { S.q.heb2 = 0; S.q.broShow = 0; S.q.famShow = 0; const n = G.npc('jacob'); if (n) n.act = null; BRO11.forEach(id => { const n2 = G.npc(id); if (n2) n2.forceVis = undefined; }); next && next(); });
}
function goshenCamp(S) {
  const Bd=GG.Build;
  if(!Bd?.prebuild || S.flags.gvil && S.flags.folds)return;
  const [x0,z0]=GOSHEN;
  function put(k,dx,dz,ry,name){
    const existing=(S.bld||[]).find(b=>b.pre&&b.name===name);
    if(existing)return existing;
    const fold=k==='pen',count=fold?61:12;
    for(let t=0;t<count;t++){
      const a=t*2.4,r=t?(fold?.927*Math.sqrt(t):1.5+t*.8):0;
      const x=x0+dx+Math.sin(a)*r,z=z0+dz+Math.cos(a)*r;
      // Neither a player building nor the shepherd can be boxed in.
      if(fold && Math.hypot(GG.Game.P.x-x,GG.Game.P.z-z)<7.9)continue;
      const angle=fold&&t>28 ? (t%2 ? 0:-Math.PI/2):ry;
      if(Bd.check(k,x,z,angle,1,true))continue;
      const q=Bd.prebuild(S,k,x,z,angle,name);
      if(fold)GG.Game.refreshAnimals('bp_'+q.id);
      return q;
    }
  }
  const settled=S.flags.gvil;
  S.flags.gvil=1;
  if(!settled){
    put('tent',-6,-3,.4,'야곱의 장막'); put('tent',4,-6,-.3,'르우벤의 장막');
    put('tent',9,2,-1.2,'유다의 장막'); put('tent',-9,6,1.1,'레위의 장막');
    put('tent',2,9,2.6,'베냐민의 장막'); put('campfire',0,1,0,'고센 모닥불');
  }
  // Also repair an older camp where a steep field had rejected a fold.
  const sheep=put('pen',-17,-7,.2,'고센 양 우리');
  const goats=put('pen',16,-12,-.4,'고센 염소 우리');
  S.flags.folds=sheep&&goats?1:0;
  if(!settled){
    put('well',6,-1,0,'고센 우물'); put('altar',-2,14,0,'고센 돌 제단'); put('oven',-3,-6,0,'고센 화덕');
  }
}
const GPOS = { jacob: [-5, -1, 0.6], reuben: [4.5, -3.6, -0.6], simeon: [6, -4.4, -1], levi: [-7.6, 4.4, 1.6], judah: [7.6, 1.4, -1.5], dan: [-2.4, -8, 0.2], naphtali: [-0.6, -8.6, 0.1], gad: [-12, -7, 0.8], asher: [-11, -4.6, 1.2],
  issachar: [11, -9, -0.5], zebulun: [12.4, -7.4, -0.9], benjamin2: [2.2, 7, 2.8] };
function placeGoshen(S) { const [x0, z0] = GOSHEN; for (const id in GPOS) { const [dx, dz, f] = GPOS[id]; const n = Gm().npc(id); if (!n) continue; Gm().npcTo(id, x0 + dx, z0 + dz, f, false); n.walk = null; n.sit = id === 'jacob'; n.act = null; n.emote = null; n.forceVis = undefined;
  if (id !== 'jacob' && id !== 'benjamin2') n.wander = { r: 3, cx: x0 + dx, cz: z0 + dz, tx: null, wait: 2 }; }
  if (!RT.gSheep) { RT.gSheep = 1; for (let i = 0; i < (S.flags.folds?4:9); i++) { const a = i * 0.7, r = 6 + (i % 3) * 3; GG.Game.spawnNPC({ id: 'gsheep' + i, name: '고센의 양', animal: i % 4 === 3 ? 'goat' : 'sheep', pattern: i % 5 === 2 ? 'black' : 'plain', x: x0 - 14 + Math.cos(a) * r * 0.5, z: z0 - 18 + Math.sin(a) * r * 0.5, wander: 5, noTalk: true, noTag: true }); } } }
function cinReunion(S, G, next) { const [x0, z0] = GOSHEN, gh = GH();
  cine([
    { hour: 16, fn: () => { S.q.goshen = 1; S.q.broShow = 1; goshenCamp(S); BRO11.forEach((id, i) => showAt(id, x0 - 8 + (i % 6) * 2.4, z0 + 10 + Math.floor(i / 6) * 2, Math.PI)); place('jacob', x0, z0 + 6, Math.PI); npcSet('jacob', { look: LOOK.jacob }); G.teleport(x0, z0 - 6, 0); },
      cam: [x0 + 14, gh + 4, z0 - 6], cam2: [x0 + 10, gh + 3, z0 - 2], look: [x0, gh + 1.2, z0 + 4], dur: 8, music: 'j_finale', t: '야곱이 유다를 요셉에게 미리 보내어 자기를 고센으로 인도하게 하고 다 고센 땅에 이르니, 요셉이 수레를 갖추고 고센으로 올라가서 아비 이스라엘을 맞으며', ref: '창세기 46:28–29' },
    { fn: () => { G.teleport(x0, z0 + 4.8, 0); cpose('weep', 12); const j = G.npc('jacob'); if (j) j.emote = { k: 'weep', t: 0, dur: 12, amb: true }; }, cam: [x0 + 2.4, gh + 1.6, z0 + 5.6], look: [x0, gh + 1.5, z0 + 5.4], dur: 9, fov: 0.6,
      t: '그에게 보이고 그 목을 어긋맞겨 안고 얼마 동안 울매', ref: '창세기 46:29' },
    { cam: [x0 - 1.4, gh + 1.6, z0 + 7.4], look: [x0, gh + 1.6, z0 + 6], dur: 9, n: '야곱', t: '네가 지금까지 살아 있고 내가 네 얼굴을 보았으니 지금 죽어도 가하도다.', ref: '창세기 46:30', e: 'cry' },
    { cam: [x0 + 0.9, gh + 1.55, z0 + 5.9], look: [x0, gh + 1.6, z0 + 5.0], dur: 8, fov: 0.5, t: '피 묻은 채색옷을 스무 해 넘게 품고 살던 늙은 손이, 살아 있는 아들의 얼굴을 천천히 더듬었습니다.' }, /* v18.56 the reunion, given time */
    { cam: [x0 - 1.0, gh + 1.6, z0 + 7.0], look: [x0, gh + 1.6, z0 + 5.2], dur: 7, n: '야곱', t: '어디 보자… 이 눈, 이 이마… 네 어미를 꼭 닮았구나. 내 아들 요셉이구나.', e: 'cry' },
    { cam: [x0 + 1.4, gh + 1.6, z0 + 4], look: [x0, gh + 1.6, z0 + 4.8], dur: 7, n: '요셉', t: '아버지… 스무 해 남짓, 하나님은 하루도 저를 떠나지 않으셨어요.', e: 'cry' },
    { cam: [x0 + 6, gh + 1.7, z0 + 6], look: [x0 - 2, gh + 1.2, z0 + 10.5], dur: 7, t: '형들은 멀찍이 선 채 고개를 들지 못했습니다. 그날 헤브론에서 아버지께 피 묻은 옷을 내밀던 손들이었습니다.' },
    { cam: [x0 + 3.0, gh + 1.6, z0 + 8.0], look: [x0 + 1, gh + 1.5, z0 + 10.5], dur: 6, n: '베냐민', t: '아버지가 웃으셔… 형, 스무 해 만에 처음이야.', e: 'cry' },
    { cam: [x0 - 1.4, gh + 1.6, z0 + 7.4], look: [x0, gh + 1.6, z0 + 6], dur: 7, n: '야곱', t: '요셉아, 네 아이들은 어디 있느냐. 이 늙은 아비가 손주들 얼굴을 보고 싶구나.', e: 'tender' },
    { cam: [x0 + 1.4, gh + 1.6, z0 + 4], look: [x0, gh + 1.6, z0 + 4.8], dur: 6, n: '요셉', t: '므낫세와 에브라임이에요, 아버지. 곧 데려올게요. 아버지 무릎에 앉혀 드릴게요.', e: 'tender' },
    { fn: () => { cpose(null); const j = G.npc('jacob'); if (j) j.emote = null; }, cam: [x0 + 18, gh + 9, z0 + 18], cam2: [x0 + 22, gh + 14, z0 + 22], look: [x0, gh + 1, z0 + 3], dur: 9, fadeOut: 1.2,
      t: '야곱의 집 사람으로 애굽에 이른 자의 도합이 칠십명이었더라.', ref: '창세기 46:27' },
  ], () => { placeGoshen(S); G.teleport(x0 + 2, z0 - 4, 0); next && next(); });
}
function cinPharaoh(S, G, next) { const [cx, cz] = SPOTS.court, ch = hAt(cx, cz), FIVE = ['reuben', 'judah', 'levi', 'asher', 'benjamin2'];
  cine([
    { hour: 10, fn: () => { S.q.pharShow = 1; G.teleport(cx + 1.6, cz - 1, Math.PI); FIVE.forEach((id, i) => showAt(id, cx - 2.4 + i * 1.2, cz + 1.4, Math.PI)); showAt('jacob', cx, cz - 2.4, Math.PI); },
      cam: [cx + 6, ch + 3, cz + 6], look: [cx, ch + 1.4, cz - 6], dur: 7, music: 'j_finale', t: '형들 중 오인을 택하여 바로에게 보이니', ref: '창세기 47:2' },
    { cam: [cx - 2, ch + 2.4, cz - 2], look: [-30, hAt(-30, -177) + 2, -177.2], dur: 6, n: '바로', t: '너희 생업이 무엇이냐?', ref: '창세기 47:3' },
    { cam: [cx + 2.4, ch + 1.5, cz - 1], look: [cx - 1, ch + 1.4, cz + 1.4], dur: 8, n: '유다', t: '종들은 목자이온데 우리와 선조가 다 그러하니이다. 하고 그들이 또 바로에게 고하되 가나안 땅에 기근이 심하여 종들의 떼를 칠 곳이 없기로 종들이 이곳에 우거하러 왔사오니 청컨대 종들로 고센 땅에 거하게 하소서…', ref: '창세기 47:3–4' },
    { cam: [cx - 1.6, ch + 2.2, cz - 3], look: [-30, hAt(-30, -177) + 2, -177.2], dur: 8, n: '바로', t: '애굽 땅이 네 앞에 있으니 땅의 좋은 곳에 네 아비와 형들로 거하게 하되 고센 땅에 그들로 거하게 하고, 그들 중에 능한 자가 있는 줄 알거든 그들로 나의 짐승을 주관하게 하라.', ref: '창세기 47:6' },
    { cam: [cx + 1.6, ch + 1.6, cz - 4.2], look: [cx, ch + 1.5, cz - 2.4], dur: 7, n: '바로', t: '네 연세가 얼마뇨?', ref: '창세기 47:8' },
    { cam: [cx - 1.2, ch + 1.6, cz - 1.2], look: [cx, ch + 1.5, cz - 2.4], dur: 9, n: '야곱', t: '내 나그네 길의 세월이 일백 삼십년이니이다. 나의 연세가 얼마 못되니 우리 조상의 나그네 길의 세월에 미치지 못하나 험악한 세월을 보내었나이다.', ref: '창세기 47:9', e: 'weary' },
    { fn: () => { const j = G.npc('jacob'); if (j) j.act = 'raiseHands'; }, cam: [cx + 3, ch + 2, cz - 0.6], look: [cx, ch + 1.6, cz - 3.4], dur: 7, t: '야곱이 바로에게 축복하고 그 앞에서 나오니라.', ref: '창세기 47:10' },
    { fn: () => { const j = G.npc('jacob'); if (j) j.act = null; placeGoshen(S); }, cam: [GOSHEN[0] + 20, GH() + 10, GOSHEN[1] - 16], cam2: [GOSHEN[0] + 14, GH() + 6, GOSHEN[1] - 10], look: [GOSHEN[0], GH() + 1, GOSHEN[1]], dur: 10, fadeIn: 1,
      t: '요셉이 바로의 명대로 그 아비와 형들에게 거할 곳을 주되 애굽의 좋은 땅 라암세스를 그들에게 주어 기업을 삼게 하고, 또 그 아비와 형들과 아비의 온 집에 그 식구를 따라 식물을 주어 공궤하였더라.', ref: '창세기 47:11–12' },
  ], () => { S.q.pharShow = 0; next && next(); });
}
// --- 나이 순서 자리 (창 43:33): the brothers were seated "the firstborn according to his birthright"
function seatPuzzle(S, G, done) { let k = 0, miss = 0; const ORD = BRO11;
  const ask = () => { if (k >= ORD.length) { done(miss); return; } const rest = ORD.slice(k), right = ORD[k], pool = rest.slice(1).sort(() => Math.random() - 0.5).slice(0, 3), opts = [right].concat(pool).sort(() => Math.random() - 0.5);
    say([{ n: '요셉', t: `${k + 1}번째 자리에는…`, choices: opts.map(id => ({ t: `${NM[id] || '베냐민'} (${AGE[id]})`, then: () => { if (id === right) { k++; Gm().sfx('coin', { pitch: 1 + k * 0.03 }); setTimeout(ask, 30); } else { miss++; setTimeout(() => say([T(`음… ${NM[right] || '베냐민'}이(가) 더 먼저 태어났어요. 레아의 네 아들, 빌하의 두 아들, 실바의 두 아들, 다시 레아의 두 아들, 그리고 라헬의 베냐민 순서예요.`)], ask), 30); } } })) }], null); };
  ask(); }

const STEPS7 = {
  g1_spy: { ch: 8, obj: '청지기에게 형들의 자루를 채우라 이르기', target: 'npc:steward2',
    enter(S, G, re) { if (!re) cinSpies(S, G, () => G.teleport(SPOTS.josephHouse[0] + 3, SPOTS.josephHouse[1] + 6, 0)); else ageBrothers(); },
    talk: { steward2(S, G) { if (S.q.sacks) return false; const order = [];
      const pick = () => say([{ n: '요셉', t: `청지기에게 무엇을 이를까? (${order.length}/3)`, choices: [
        { t: '그들의 그릇에 곡식을 채우라', then: () => { if (!order.includes('g')) order.push('g'); setTimeout(next2, 30); } },
        { t: '각 사람의 돈은 그의 자루에 도로 넣으라', then: () => { if (!order.includes('s')) order.push('s'); setTimeout(next2, 30); } },
        { t: '길 양식을 그들에게 주라', then: () => { if (!order.includes('p')) order.push('p'); setTimeout(next2, 30); } },
        { t: '돈을 받고 곡식은 조금만 주라', then: () => setTimeout(() => say([T('성경에서 요셉은 곡물을 그 그릇에 채우게 하고, 길 양식도 주게 했어요(창 42:25). 다시 골라 보세요.')], pick), 30) }] }], null);
      const next2 = () => { if (order.length < 3) return pick(); say([N('steward2', '분부대로 하겠습니다, 총리님. 은은 자루 아귀에 몰래 넣어 두겠습니다.'), T('요셉이 명하여 곡물을 그 그릇에 채우게 하고 각 사람의 돈은 그의 자루에 도로 넣게 하고 또 길 양식을 그들에게 주게 하니 그대로 행하였더라. (창세기 42:25)')], () => tick(S, 'sacks')); };
      say([N('steward2', '총리님, 가나안에서 온 사람들의 나귀가 문 앞에 있습니다. 어떻게 할까요?')], pick); } },
    check: S => qd(S, 'sacks'), done(S, G, next) { cinDepart(S, G, next); }, next: 'g2_simeon' },
  g2_simeon: { ch: 8, obj: '옥에 갇힌 시므온 찾아가기', target: 'npc:simeon',
    enter(S, G) { S.q.broShow = 0; ageBrothers(); showAt('simeon', G7YARD[0] + 1.4, G7YARD[1] + 1.4, 0.4, { sit: true }); },
    talk: { simeon(S, G) { if (S.q.visitS) return false; say([N('simeon', '…총리께서 이 옥까지 무슨 일이십니까. 형제들은 반드시 돌아올 것입니다. 막내를 데리고요.', '', 'fear'),
      N('simeon', '밤마다 꿈에 한 소년이 보입니다. 구덩이 속에서 우리를 올려다보던 눈… 이 옥은 그 값인지도 모르지요.', '', 'sad'),
      { n: '', t: '무엇이라 답할까요?', choices: [{ t: '"이곳 간수장은 내가 아는 이다. 너를 잘 대하라 일러 두겠다."' }, { t: '"…네 하나님이 너를 잊지 않으셨을 것이다."' }] },
      T('요셉은 시므온에게 빵과 물을 넣어 주게 하고 옥을 나섰습니다. 문을 나서자마자 눈시울이 붉어졌습니다.'), T('(이 만남은 성경에 기록되지 않은 「IF」 장면이에요.)')], () => tick(S, 'visitS')); } },
    check: S => qd(S, 'visitS'), done(S, G, next) { hide(['simeon']); cinJudahPledge(S, G, next); }, next: 'g3_feast' },
  g3_feast: { ch: 8, obj: '형들을 집으로 맞아 나이 순서대로 자리 정하기', target: { x: SPOTS.josephHouse[0], z: SPOTS.josephHouse[1] + 10 },
    enter(S, G, re) { atHouse(S); if (!re) cinFeast(S, G, () => { atHouse(S); GG.UI.toast('식탁 옆에서 「잔치 음식 차리기」 · 형들 앞에서 「자리 정하기」', true); }); },
    list: S => [{ t: '잔치 음식 차리기 (직접 만든 요리나 청지기에게)', ok: qd(S, 'feastDish') }, { t: '나이 순서대로 자리 정하기', ok: qd(S, 'seated') }, { t: '베냐민에게 줄 몫 정하기', ok: qd(S, 'portion') }],
    check: S => qd(S, 'feastDish') && qd(S, 'seated') && qd(S, 'portion'), done(S, G, next) { cinMarvel(S, G, next); }, next: 'g4_cup' },
  g4_cup: { ch: 8, obj: '청지기에게 은잔을 베냐민의 자루에 넣게 하기', target: 'npc:steward2', enter(S) { atHouse(S); },
    talk: { steward2(S, G) { if (S.q.cup) return false; say([N('steward2', '날이 밝으면 형제분들이 떠납니다. 무엇을 분부하시겠습니까?'),
      { n: '', t: '(창세기 44:2)', choices: [{ t: '"나의 은잔을 막내의 자루 아귀에 넣으라."', then: () => setTimeout(() => say([N('steward2', '…은잔을요? 알겠습니다. 분부대로 하겠습니다.', '', 'fear'), T('청지기가 요셉의 명대로 하였어요(창 44:2).')], () => tick(S, 'cup')), 30) },
        { t: '"아무것도 넣지 말라. 평안히 보내라."', then: () => setTimeout(() => say([T('성경에서 요셉은 은잔을 막내의 자루 아귀에 넣게 했어요(창 44:2). 청지기에게 다시 일러요.')], () => setTimeout(() => G.talkTo('steward2'), 60)), 30) }] }], null); } },
    check: S => qd(S, 'cup'), done(S, G, next) { cinCup(S, G, () => cinPlea(S, G, next)); }, next: 'g5_reveal' },
  g5_reveal: { ch: 8, obj: '형들 앞에서 결단하기', target: { x: SPOTS.josephHouse[0], z: SPOTS.josephHouse[1] + 8 },
    enter(S, G, re) { atHouse(S); G.teleport(G7HOUSE[0], G7HOUSE[1], 0);
      setTimeout(() => { if (Gm().S().step !== 'g5_reveal') return; say([T('유다의 간청이 끝났습니다. 요셉은 더 이상 참을 수 없었습니다.'), { n: '', t: '어떻게 할까요?', choices: [
        { t: '"모든 사람은 내게서 물러가라."', then: () => tick(Gm().S(), 'revealJ') },
        { t: '조금 더 엄하게 대한다', then: () => setTimeout(() => say([T('성경은 「요셉이 시종하는 자들 앞에서 그 정을 억제하지 못하여 소리 질러」라고 전해요(창 45:1).'), { n: '', t: '어떻게 할까요?', choices: [{ t: '"모든 사람은 내게서 물러가라."', then: () => tick(Gm().S(), 'revealJ') }] }], null), 30) }] }], null); }, re ? 900 : 300); },
    check: S => qd(S, 'revealJ') /* v18.58 q.reveal was already set back in chapter 1 (the slave market), so this step finished the instant it began: the scene played over the question and the choice came after it */, done(S, G, next) { cinIAmJoseph(S, G, () => narr([{ kick: '창세기 45:5', title: '나는 요셉이라', t: '"하나님이 생명을 구원하시려고 나를 당신들 앞서 보내셨나이다." 스무 해의 눈물이 화해로 바뀌었습니다. 이제 아버지를 모셔 올 차례예요.', ref: '창세기 45:5' }], next)); }, next: 'g6_wagons' },
  // =============================================================== 8장 · 고센 땅
  g6_wagons: { ch: 9, obj: '아버지께 보낼 수레 채비', list: S => [{ t: '성읍 곳간에서 곡식 자루 싣기', ok: qd(S, 'wGrain') }, { t: '장터에서 애굽의 좋은 물품 고르기', ok: qd(S, 'wGoods') }, { t: '형들에게 옷 나눠 주기 (청지기)', ok: qd(S, 'wClothes') }],
    target: S => !qd(S, 'wGrain') ? { x: G7GRAN[0], z: G7GRAN[1] - 2 } : !qd(S, 'wGoods') ? { x: -22, z: -71 } : 'npc:steward2',
    enter(S, G, re) { S.q.broShow = 0; S.q.famShow = 0; BRO11.forEach(id => { const n = G.npc(id); if (n) n.forceVis = undefined; }); { const a = G.npc('asenath'); if (a) a.forceVis = undefined; } /* v18.56 Asenath comes back after the reveal (she was sent out for 45:1) */ showAt('steward2', 15, -138.6, -0.6); /* v18.22 the steward is back at the house (the cup scene left him out on the road, so 「옷 나눠 주기」 pointed at an empty spot) */ if (!re) narr([{ kick: '창세기 45:17–20', title: '바로의 명령', t: '바로는 요셉에게 이르되 「너희는 애굽 땅에서 수레를 가져다가 너희 자녀와 아내를 태우고 너희 아비를 데려오라. 온 애굽 땅의 좋은 것이 너희 것임이니라」', ref: '창세기 45:17–20' }]); },
    talk: { steward2(S, G) { if (S.q.wClothes || !S.q.wGrain || !S.q.wGoods) return false; say([N('steward2', '형제분들께 드릴 옷을 마련해 두었습니다. 어떻게 나누어 드릴까요?'),
      { n: '', t: '(창세기 45:22)', choices: [{ t: '모두에게 한 벌씩, 베냐민에게는 은 삼백과 옷 다섯 벌', then: () => setTimeout(() => say([N('steward2', '알겠습니다. 막내분께는 각별히요.', '', 'happy')], () => tick(S, 'wClothes')), 30) },
        { t: '모두 똑같이 한 벌씩', then: () => setTimeout(() => say([N('steward2', '알겠습니다. 모두 같게 준비하겠습니다.'), T('성경은 베냐민에게 은 삼백과 옷 다섯 벌을 주었다고 기록해요. 그리고 요셉은 형들에게 「당신들은 노중에서 다투지 말라」고 당부했어요.', '창세기 45:22, 24')], () => tick(S, 'wClothes')), 30) } /* v18.42 both answers are accepted: equal gifts are not 'wrong' after a story about favouritism */] }], null); } },
    check: S => qd(S, 'wGrain') && qd(S, 'wGoods') && qd(S, 'wClothes'), done(S, G, next) { cinSendOff(S, G, next); }, next: 'g7_goshen' },
  g7_goshen: { ch: 9, obj: '수레를 타고 고센으로 가서 아버지 맞이하기', target: { x: GOSHEN[0], z: GOSHEN[1] - 6 },
    enter(S, G, re) { if (Gm().FEATS && Gm().FEATS.ride) Gm().unlockFeat('ride', true); if (!re) narr([{ kick: '창세기 46:28', title: '고센으로', t: '아버지와 온 집안이 애굽 땅 고센에 이르렀다는 소식이 왔어요. 동쪽 광야 가장자리, 가나안으로 가는 길목의 고센 땅으로 가세요.', ref: '창세기 46:28' }]); },
    check: S => Math.hypot(Gm().P.x - GOSHEN[0], Gm().P.z - (GOSHEN[1] - 6)) < 12, done(S, G, next) { cinReunion(S, G, next); }, next: 'g8_pharaoh' },
  g8_pharaoh: { ch: 9, obj: '형들에게 바로 앞에서 할 말 일러 주기', target: 'npc:judah',
    enter(S, G) { S.q.goshen = 1; S.q.broShow = 1; ageBrothers(); goshenCamp(S); placeGoshen(S); },
    talk: { judah(S, G) { if (S.q.coach) return false; say([N('judah', '아우야, 내일 바로 앞에 선다지? 무엇이라 말해야 하느냐?'),
      { n: '', t: '바로가 「너희의 업이 무엇이냐」 물으면… (창세기 46:33–34)', choices: [
        { t: '"우리 조상 때부터 가축을 치는 자들입니다" 하라', then: () => setTimeout(() => say([J('그리하면 형님들이 고센 땅에 살게 될 거예요. 애굽 사람은 목축을 다 가증히 여기니, 따로 떨어져 우리 식대로 살 수 있어요.'), N('judah', '허허, 우리 아우가 다 생각이 있었구나.', '', 'happy')], () => tick(S, 'coach')), 30) },
        { t: '"우리는 장사꾼입니다" 하라', then: () => setTimeout(() => say([T('형들은 목자예요. 정직하게 말하는 것이 좋고, 그래야 양 떼를 칠 고센 땅에서 살 수 있어요.')], () => setTimeout(() => G.talkTo('judah'), 60)), 30) },
        { t: '"총리의 형제이니 궁에서 살게 해 달라" 하라', then: () => setTimeout(() => say([T('요셉은 가족이 애굽 궁의 화려함보다, 하나님을 섬기며 목자로 살아가길 바랐어요.')], () => setTimeout(() => G.talkTo('judah'), 60)), 30) }] }], null); } },
    check: S => qd(S, 'coach'), done(S, G, next) { cinPharaoh(S, G, () => narr([{ kick: '창세기 47:27', title: '고센 땅', t: '이스라엘 족속이 애굽 고센 땅에 거하며 거기서 산업을 얻고 생육하며 번성하였더라.', ref: '창세기 47:27' }], next)); }, next: 'j_end' },
};
{ const end = steps.j_end; delete steps.j_end; Object.assign(steps, STEPS7); steps.j_end = end; ORDER = Object.keys(steps); }
steps.c6_sell.next = 'g1_spy';
// v18.13d the feast table (창 43:16 「짐승을 잡고 준비하라」): Joseph sets out a dish he cooked himself, or leaves it to the steward
function feastDish(S, G) { const H = GG.Hearth, CU = GG.Cuisine; if (!H) { tick(S, 'feastDish'); return; }
  const tierOf = k => (CU && CU.CLS && CU.CLS[k] ? CU.CLS[k][1] : 1), clsOf = k => (CU && CU.CLS && CU.CLS[k] ? CU.CLS[k][0] : 'mixed');
  const mine = H.ALL.filter(k => G.inv(k) > 0).sort((a, b) => tierOf(b) - tierOf(a)).slice(0, 3);
  const hunted = k => (GG.Hunt && GG.Hunt.NEW && GG.Hunt.NEW[k]) || clsOf(k) === 'meat';
  const serve = k => { G.take(k, 1); S.q.feastDish = k; const t = tierOf(k), n = G.ITEMS[k].n;
    const lines = t >= 4 ? [N('judah', `「${n}」… 이런 잔칫상은 처음 봅니다. 애굽의 총리께서 손수 차리신 것 같군요.`, '', 'awe'), N('benjamin', '형들, 이것 좀 봐요! 아버지 장막의 잔치 같아요!', '', 'happy')]
      : hunted(k) ? [N('judah', `「${n}」… 들에서 잡은 짐승 맛이 납니다. 고향 들판이 생각나는군요.`, '', 'tender'), N('reuben', '우리 아우가 있었다면 이런 사냥 솜씨였을 텐데…', '', 'sad')]
      : clsOf(k) === 'sweet' ? [N('benjamin', `「${n}」! 달아요. 어머니가 살아 계실 때 이런 걸 해 주셨대요.`, '', 'happy')]
      : [N('judah', `「${n}」… 정성이 담긴 음식이군요. 감사히 먹겠습니다.`, '', 'calm')];
    say(lines.concat([T(t >= 3 ? '요셉은 돌아서서 눈가를 훔쳤습니다. 형들은 이 음식을 누가 만들었는지 모릅니다.' : '형들이 음식을 나누며 조금씩 긴장을 풀었어요.')]), () => tick(S, 'feastDish')); };
  const ch = mine.map(k => ({ t: `${G.ITEMS[k].n} 올리기${tierOf(k) >= 3 ? ' ★' : ''}`, then: () => setTimeout(() => serve(k), 30) }));
  ch.push({ t: '청지기에게 맡기기', then: () => setTimeout(() => say([N('steward2', '알겠습니다. 짐승을 잡아 정오 잔치를 준비하겠습니다.', '창세기 43:16')], () => { S.q.feastDish = 'steward'; tick(S, 'feastDish'); }), 30) });
  say([{ n: '요셉', t: mine.length ? '형들 앞에 무엇을 차릴까? (직접 사냥하고 요리한 음식이면 더 좋아요)' : '가방에 요리가 없어요. 모닥불에서 만들어 오거나 청지기에게 맡길 수 있어요.', choices: ch }], null); }
specials.push({ id: 'g_dish', x: SPOTS.josephHouse[0] - 2.4, z: SPOTS.josephHouse[1] + 10, r: 3.2, label: '잔치 음식 차리기', on: S => S.step === 'g3_feast' && !S.q.feastDish, use: (S, G) => feastDish(S, G) });
// the seating and the portion: actions in the courtyard while the feast is on
specials.push({ id: 'g_seat', x: SPOTS.josephHouse[0], z: SPOTS.josephHouse[1] + 10, r: 3.4, label: '자리 정하기', on: S => S.step === 'g3_feast' && !S.q.seated,
  use: (S, G) => { say([T('나이 많은 형부터 막내 베냐민까지, 형들이 태어난 순서대로 자리를 정해 주세요. (창세기 43:33)')], () => seatPuzzle(S, G, miss => say([T(miss ? `틀린 곳이 ${miss}번 있었지만, 마침내 모두 제자리에 앉았어요.` : '단번에 맞혔어요! 형들이 서로 놀란 얼굴로 바라봅니다.')], () => tick(S, 'seated')))); } },
  { id: 'g_portion', x: SPOTS.josephHouse[0] + 2, z: SPOTS.josephHouse[1] + 10, r: 3.4, label: '베냐민의 몫 정하기', on: S => S.step === 'g3_feast' && S.q.seated && !S.q.portion,
    use: (S, G) => say([{ n: '', t: '베냐민에게는 얼마나 줄까요?', choices: [{ t: '다른 형들과 똑같이' }, { t: '두 배' }, { t: '다섯 배', then: () => tick(S, 'portion') }] }], () => { if (!S.q.portion) GG.UI.toast('성경에는 베냐민의 몫이 다른 사람보다 「다섯 배」였다고 해요 (창 43:34)'); }) },
  { id: 'g_grain', x: G7GRAN[0], z: G7GRAN[1] - 2, r: 3.2, label: '곡식 자루 싣기', on: S => S.step === 'g6_wagons' && !S.q.wGrain, use: (S, G) => { GG.UI.toast('수레에 곡식 자루를 실었어요 · 암나귀 열 필 분량'); tick(S, 'wGrain'); } },
  { id: 'g_goods', x: -22, z: -71, r: 4, /* v18.34 the city market (SPOTS.market is the slave market far south) */ label: '애굽의 좋은 물품 고르기', on: S => S.step === 'g6_wagons' && !S.q.wGoods,
    use: (S, G) => say([{ n: '', t: '아버지께 무엇을 보낼까요? (창세기 45:23)', choices: [{ t: '고운 세마포와 꿀, 대추야자, 향품', then: () => tick(S, 'wGoods') }, { t: '금 장신구와 우상 조각', then: () => setTimeout(() => GG.UI.toast('아버지는 하나님만 섬기셨어요 · 다른 걸 골라 봐요'), 30) }] }], null) });

// ------------------------------------------------------------------ 고센 마을 (free journey, IF)
const goshenOn = S => !!S.q.goshen && idx(S) >= ORDER.indexOf('j_end');
const QUESTS = {
  /* v18.13 Joseph starts with a staff; Pharaoh's huntsman gives the vizier a sling and a first hunt */
  e_hunt: { giver: 'hunterE', title: '왕의 사냥꾼과 첫 사냥', when: S => idx(S) >= ORDER.indexOf('c5_patrol'),
    offer: ['총리 나으리, 동쪽 들의 들짐승이 곡식 밭을 자꾸 헤집어 놓습니다. 저와 함께 사냥해 주시겠습니까?', '이건 제가 쓰던 물매입니다. 목자 출신이시라니 금방 손에 익으실 겁니다. 돌도 몇 개 챙겨 드리지요.'],
    obj: [{ t: (S, G2, st) => `동쪽 들에서 토끼나 가젤 사냥 (${Math.min(2, GG.Life.killsSince(st, ['hare', 'gazelle']))}/2)`, ok: (S, G2, st) => GG.Life.killsSince(st, ['hare', 'gazelle']) >= 2 }], loc: () => ({ x: 48, z: -40 }),
    start(S) { S.flags.slingOK = 1; const C = GG.Combat; if (C) { C.giveGear('sling'); S.hero.mode = 'ranged'; if (!Gm().hand()) Gm().hold('weapon'); } if ((S.inv.stone || 0) < 8) Gm().give('stone', 8 - (S.inv.stone || 0), true); GG.UI.featCard && GG.UI.featCard('sling', { kick: '새 무기', n: '물매', ic: 'star', d: '왼쪽 무기 단추로 근접 ↔ 물매를 바꿔요 · 「쏘기」를 누르고 있다가 놓아요' }); GG.UI.hud(); },
    prog: '동쪽 들입니다. 몸을 낮추고 바람을 안고 다가가십시오.', done: ['목자 출신이라 하시더니 솜씨가 과연 대단하십니다!', '이제 물매와 활 만드는 법도 알려 드리지요.', { n: '', t: '물매와 활은 메뉴의 「만들기」에서 만들어요.' }],
    reward: { silver: 12, items: { meat: 2, sinew: 2, smooth: 3 }, xp: 24 } },
  g_lamb: { giver: 'reuben', title: '르우벤의 길 잃은 어린양', when: goshenOn, repeat: 5,
    offer: ['아우야, 어린양 한 마리가 무리에서 떨어져 나갔다. 저 광야 쪽으로… 가 줄 수 있겠느냐?', '…예전 같으면 내가 너를 찾으러 갔어야 했는데. 이젠 네게 부탁하는구나.'],
    obj: [{ t: '광야의 샘 근처에서 어린양 데려오기', ok: S => !!S.q.gLamb }], loc: () => ({ x: 90, z: 25 }),
    start(S) { S.q.gLamb = 0; const G = Gm(); if (!G.npc('glamb')) G.spawnNPC({ id: 'glamb', name: '길 잃은 어린양', animal: 'sheep', x: 88, z: 30, wander: 2, label: '어린양 안아 들기', talkR: 2.4, noBond: true }); },
    prog: '광야의 샘 쪽이다. 해 지기 전에 찾아 다오.', done: ['찾았구나! 허허… 잃은 하나를 찾아 돌아오는 게 이렇게 기쁜 일이었구나.', '요셉아, 그때… 정말 미안했다.'],
    reward: { silver: 8, items: { wool: 2, milk: 1 }, heart: 1 } },
  g_tent: { giver: 'levi', title: '레위의 장막 말뚝', when: goshenOn, repeat: 4, offer: ['바람이 세서 장막 말뚝이 자꾸 빠지는구나. 단단한 나뭇가지 다섯 개만 구해 주겠느냐?'],
    obj: [{ t: '나뭇가지 5개', ok: S => Gm().have('branch', 5) }], take: { branch: 5 }, prog: '나뭇가지 다섯 개면 된다. 들판 덤불에 마른 가지가 많더라.',
    done: S => (S.side && S.side.done && S.side.done.g_tent !== undefined) ? ['이제 바람이 불어도 끄떡없겠다. 고맙다, 아우야.'] : [N('levi', '(말뚝을 박다가 손을 멈추고) …요셉아, 이 손이 예전엔 세겜에서 칼을 들었었다. 아버지가 우리 이름을 들으면 지금도 한숨을 쉬시지.', '', 'sad'),
      { n: '', t: '무엇이라 말할까요?', choices: [{ t: '"형님 손은 이제 집을 세우는 손이에요."', lines: [N('levi', '…집을 세우는 손이라. (말뚝을 다시 쥐며) 그래, 그런 손으로 살아 보마.', '', 'tender')] },
        { t: '(말없이 망치를 받아 함께 말뚝을 박는다)', lines: [T('두 형제는 해가 질 때까지 말없이 말뚝을 박았습니다. 레위의 장막은 고센에서 가장 단단한 장막이 되었습니다.')] }] },
      N('levi', '이제 바람이 불어도 끄떡없겠다. 고맙다, 아우야.', '', 'happy')], reward: { silver: 6, items: { cheese: 1 } } }, /* v18.60 the first time it is more than five sticks (창 34 · 49:5–7: Levi's hands) */
  g_bread: { giver: 'judah', title: '유다네 아이들의 빵', when: goshenOn, repeat: 3, offer: ['우리 집 꼬맹이들이 애굽 빵이 그렇게 맛있다는구나. 빵 세 덩이만 구해 줄 수 있겠느냐?'],
    obj: [{ t: '빵 3개 (도성 장터 곡식·잡화 장수)', ok: S => Gm().have('bread', 3) }], take: { bread: 3 }, loc: () => Gm().have('bread', 3) ? null : { x: -18, z: -76 }, /* v18.60 the way to the bread, not to Judah */ prog: '빵 세 덩이면 아이들이 춤을 출 거다. 장터 빵 장수나 화덕에서 구하면 되겠지.',
    done: S => (S.side && S.side.done && S.side.done.g_bread !== undefined) ? ['얘들아, 요셉 삼촌이 빵을 가져왔다! …이 녀석들 웃는 소리 좀 들어 봐라.'] : [N('judah', '얘들아, 요셉 삼촌이 빵을 가져왔다! …이 녀석들 웃는 소리 좀 들어 봐라.', '', 'happy'),
      N('judah', '(아이들을 바라보다가) 흉년에 내 아이들이 굶을까 밤마다 잠을 못 잤다. 그때 알았지. 베냐민을 내놓으라던 그 총리 앞에서, 아버지 마음이 어땠을지.', '', 'tender'),
      { n: '', t: '무엇이라 말할까요?', choices: [{ t: '"형님은 그 마음으로 베냐민 대신 종이 되겠다고 하셨잖아요."', lines: [N('judah', '(웃으며 고개를 젓는다) 그 말을 한 게 내 평생에 제일 잘한 일이다. 그 덕에 네 얼굴을 다시 봤으니.', '', 'happy')] },
        { t: '"형님 아이들은 이 고센에서 배곯을 일 없을 거예요."', lines: [N('judah', '네 곳간 덕분이지. …아니, 너를 거기 먼저 보내신 분 덕분이지.', '', 'tender')] }] }], reward: { silver: 10, heart: 1 } }, /* v18.60 창 43:8–9 · 44:33 */
  g_story: { giver: 'jacob', title: '아버지와 저녁 이야기', when: goshenOn, repeat: 2, offer: ['요셉아, 오늘 저녁 모닥불가에서 이 늙은 아비와 이야기 좀 하자꾸나.'],
    obj: [{ t: '고센 모닥불가에 앉기 (저녁)', ok: S => S.flags.fsNight === (S.time % 24 < 5 ? S.day - 1 : S.day) && Math.hypot(Gm().P.x - GOSHEN[0], Gm().P.z - GOSHEN[1]) < 30 }], loc: () => ({ x: GOSHEN[0], z: GOSHEN[1] + 1 }),
    prog: '해가 지면 모닥불가로 오너라.', done: ['네 할아버지 이삭도, 증조할아버지 아브라함도 이렇게 불가에서 하나님 이야기를 하셨단다.', '내가 벧엘에서 본 사다리… 하나님은 그때 한 약속을 다 지키셨구나. 너를 내게 돌려주셨으니.'],
    reward: { insight: 1, items: { jacobGift: 1 } } },
  g_benj: { giver: 'benjamin2', title: '베냐민과 별 세기', when: goshenOn, repeat: 3, offer: ['형! 어릴 때 형이 별 이야기 해 줬던 거 기억나? 오늘 밤 모래 언덕에서 같이 별 보자.'],
    obj: [{ t: '남쪽 모래 언덕에서 별 바라보기 (밤)', ok: S => { const r = (S.flags.sev || {}).stars; return !!(r && r.n && r.n > (S.q.gbStars || 0)); } }], loc: () => ({ x: -6, z: 198 }),
    start(S) { const r = (S.flags.sev || {}).stars; S.q.gbStars = r ? r.n : 0; const b = Gm().ENT.npcs.benjamin2; if (b) b.follow = true; GG.UI.toast('베냐민이 함께 걸어요 · 남쪽 모래 언덕으로'); }, finish(S) { const b = Gm().ENT.npcs.benjamin2; if (b) b.follow = false; }, /* v18.56 he comes along: 「같이 별 보자」 */ prog: '형, 같이 가자! 남쪽 모래 언덕이야. 밤에!', done: ['형, 별이 정말 셀 수 없이 많더라. 아브라함 할아버지 약속 이야기, 이제 나도 내 아이들한테 해 줄 거야.'],
    reward: { heart: 1, items: { raisins: 2 } } },
};
// the lamb is picked up by talking to it
const lambTalk = GG.Life && GG.Life.talk;
if (GG.Life) GG.Life.talk = function (id) { if (id === 'glamb') { const S = Gm().S(); S.q.gLamb = 1; Gm().removeNPC('glamb'); GG.UI.toast('어린양을 품에 안았어요 · 르우벤에게 데려가요'); return true; } return lambTalk.apply(this, arguments); };
// keep the Goshen camp (fixed records) and the family in place after loading
const RT_G = { t: 0 };
function goshenTick(dt, S) { if (!S || !S.q || !S.q.goshen || idx(S) < ORDER.indexOf('g8_pharaoh')) return; if ((RT_G.t -= dt) > 0) return; RT_G.t = 2;
  if ((!S.flags.gvil || !S.flags.folds) && !(RT.retryFolds>0)) {
    goshenCamp(S);
    RT.retryFolds=10;
  }else if(RT.retryFolds>0)RT.retryFolds--;
  // The palace audience stages Jacob at the gate and the five brothers
  // in the courtyard. A delayed first camp tick must never recall them.
  if(S.step==='g8_pharaoh')return;
  if(RT.gPlaced!==S&&!(GG.Cine&&GG.Cine.on)){RT.gPlaced=S;placeGoshen(S);}
}
// =================================================================== v18.67 프롤로그 다시 짜기 · 「형들을 찾아서」 (e_prologue.js · 설계표_프롤로그_v18_67.md)
/* 지금의 여덟 단계를 요셉이 직접 겪는 장면으로 늘려요. 걷는 길은 건너뛰지 않아요(a_map.js의 구불구불한 큰길).
   ① 헤브론의 새벽: 이부자리 개기 → 엘닷의 부탁 · 우물에서 세숫물 긷기 → 아버지 대야에 붓기 → 아버지의 부탁(창 37:13–14) · 걱정 · 채색옷(37:3)
   ② 채비: 레아의 보따리 · 물가죽 부대(우물에서 채우기) · 엘닷의 지팡이와 땅바닥 지도 · 베냐민의 약속 → 배웅
   ③ 큰길: 길 표시 돌무더기(집중) · 상수리나무 그늘에서 쉬기 · 지친 나그네에게 물 나누기(소식)
   ④ 목동 아이 미가: 우는 아이 → 가시덤불의 새끼양(안고 오기) → 나뭇가지 여섯 · 텐트 세우기 → 해 질 녘 자칼 둘 쫓기
      → 미가의 아버지(보리 · 소금 · 렌틸) → 미가네 장막에서 첫 밤
   ⑤ 둘째 날 길: 마른 시내 · 올리브 밭 · 가나안 마을 우물(물 긷기를 돕고 물과 빵) → 해 질 녘 세겜 골짜기를 내려다보는 언덕
   ⑥ 세겜 들판 어귀의 밤: 마른 나뭇가지 셋 → 부싯돌 · 불씨 → 요리(보리떡 · 렌틸 죽) → 먹기 → 열한 별(창 37:9) → 불가에서 자기
   ⑦ 세겜 들판: 흔적 넷(식은 재 · 발굽 자국 · 돌 표시 · 깨진 물동이) → 헤매기(창 37:15) → 들판의 사람(37:15–17) · 언덕까지 함께 걷기
   ⑧ 도단 길: 바위 골짜기 → 도단 우물가 여인들 → 언덕에서 형들이 먼저 본다(37:18) → 도단 들판(37:19–24) */
Object.assign(NM, { shepBoy: '목동 아이 미가', prDad: '미가의 아버지', prTrav: '지친 나그네', prWellW: '우물가의 가나안 여인', prDotW1: '도단 우물가의 여인', prDotW2: '물동이 진 소녀', hServ: '종 엘닷' });
{ const sb = npcs.find(n => n.id === 'shepBoy'); if (sb) Object.assign(sb, { name: '목동 아이 미가', x: SPOTS.micah[0], z: SPOTS.micah[1], wander: 0, show: S => between(S, 'p_road', 'p_road2') && !(S.q.pr && S.q.pr.mGone), chat: ['형, 그 알록달록한 옷 정말 멋져요!', '우리 양들 중에 제일 말썽쟁이는 꼬리 까만 녀석이에요.'] }); }
{ const hs = npcs.find(n => n.id === 'hServ'); if (hs) hs.name = '종 엘닷'; }
npcs.push(
  { id: 'prTrav', name: '지친 나그네', look: { skin: 0xb88456, top: 0x8a7a60, trim: 0x4a3a2a, hair: 0xb8b0a6, beard: 'long', beardCol: 0xd0c8be, age: 'old', headwear: 'cloth', clothCol: 0xc8b896, bandCol: 0x4a3a2a, legWrap: 0x6a5a48 }, x: SPOTS.shadeOak[0] + 1.6, z: SPOTS.shadeOak[1] - 1.2, face: 0.9, sit: true, talkR: 2.8, noBond: true, show: S => S.step === 'p_road' },
  { id: 'prDad', name: '미가의 아버지', look: { skin: 0xc08a5a, top: 0x8a8462, under: 0xd0c4a4, trim: 0x5a4a32, belt: 0x4a3420, hair: 0x2a1c14, beard: 'short', beardCol: 0x2a1c14, headwear: 'band', bandCol: 0x9a3a2a, goatskin: true, legWrap: 0x6a5a48 }, x: SPOTS.micahTent[0] + 4, z: SPOTS.micahTent[1] + 2, face: -1.2, prop: 'staff', talkR: 2.8, noBond: true, show: S => !!(S.q.pr && S.q.pr.mi >= 6) && before(S, 'p_night') },
  { id: 'prWellW', name: '우물가의 가나안 여인', look: { skin: 0xc8946a, fem: true, long: true, top: 0x9a5a3a, under: 0x9a5a3a, trim: 0x3a3a5a, headwear: 'veil', clothCol: 0xd8c8a8, clothStripe: 0x9a5a3a, hair: 0x2a1a12 }, x: SPOTS.hamletWell[0] + 0.51, z: SPOTS.hamletWell[1] + 0.74, face: -2.54, talkR: 2.8, noBond: true, act: 'gather', show: S => between(S, 'p_road2', 'p_night') },
  { id: 'prDotW1', name: '도단 우물가의 여인', look: { skin: 0xc08a5a, fem: true, long: true, top: 0x6a7a5a, under: 0x6a7a5a, trim: 0x8a3a2a, headwear: 'veil', clothCol: 0xe0d4bc, clothStripe: 0x6a7a5a, hair: 0x1a1410 }, x: SPOTS.dothanWell[0] + 1.6, z: SPOTS.dothanWell[1], face: -1.5, talkR: 2.8, noBond: true, show: S => S.step === 'p_dothan' },
  { id: 'prDotW2', name: '물동이 진 소녀', look: KID({ fem: true, top: 0xb8a47e, hairStyle: 'braid' }), scale: 0.78, x: SPOTS.dothanWell[0] - 1.4, z: SPOTS.dothanWell[1] + 1.2, face: 1.2, talkR: 2.4, noBond: true, show: S => S.step === 'p_dothan', chat: ['언니, 물동이가 너무 무거워요.', '그 옷 진짜 예뻐요!'] });
for (let i = 0; i < 5; i++) npcs.push({ id: 'prFlock' + i, name: '미가네 양', animal: i === 3 ? 'goat' : 'sheep', pattern: i === 1 ? 'black' : 'plain', x: SPOTS.micah[0] - 6 + (i % 3) * 2.2, z: SPOTS.micah[1] - 4 + Math.floor(i / 3) * 2, wander: 4, noTalk: true, noTag: true, show: S => between(S, 'p_road', 'p_road2') });
/* the old pick-ups are now part of the scenes: the bread comes from Leah, the straw bed is not where he sleeps (he sleeps by his fire) */
{ const bed = specials.find(sp => sp.id === 'restBed'); if (bed) bed.on = () => false; }

const PR = S => S.q.pr || (S.q.pr = { mi: 0, br: {}, fb: {}, clue4: 0 });
const nearG = (x, z, r) => Math.hypot(Gm().P.x - x, Gm().P.z - z) < r;
const prPop = (t, s, ic) => (GG.UI.pop || GG.UI.toast)(t, s, ic || 'star');
const mg = (k, o, cb) => GG.UI.minigame(k, o, cb);
const MICAH_ROADSIDE = [157.5, 118.3];
const LOST_LAMB = [121.5, 117.5]; /* v50 up the slope to the west, some 36 m off (it used to stand right behind the boy) */
const LAMB_SIGN = [[146.4, 118.6], [134, 117]]; /* small hoofprints, then a tuft of black wool on a thorn */
const lambGoal = q => (q.sign || 0) < 2 ? LAMB_SIGN[q.sign || 0] : LOST_LAMB;
const SHECHEM_TRACK = [[149.5, 18.5], [154, 16.5], [160, 14], [165.2, 11.2], [169.4, 6.1], [172.5, 1.3], [175.3, -2.5], [178, -6]];

function roadsideLamb(S, G) {
  let lamb = G.npc('roadLamb');
  if (!lamb) {
    const [x, z] = LOST_LAMB;
    lamb = G.spawnNPC({ id: 'roadLamb', name: '새끼양', animal: 'sheep', pattern: 'black',
      scale: 0.62, x, z, face: 1.1, noTalk: true, noTag: true, fixedFace:true });
    // The full-size livestock radius otherwise stops the hand outside the fleece.
    if(lamb.col)lamb.col.r=.132;
  }
  if (PR(S).rescue === 'escort') G.npcFollow(lamb.id, true);
  return lamb;
}


function roadsideJackal(G, staged=false) {
  const C=GG.Combat, [x,z]=LOST_LAMB;
  const a=C.wild().find(w=>w.special==='roadJackal' && w.st!=='gone' && w.st!=='dead') ||
    C.spawn('jackal',x-(staged?9.3:5),z+(staged?2.23:1),{special:'roadJackal',scale:.9});
  a.d={...a.d,hp:16,dmg:3,speed:4.6,beh:'hunt',aggro:15};
  a.hp=a.hpMax=a.d.hp;
  a.face=Math.atan2(G.P.x-a.x,G.P.z-a.z);
  a.angry=!staged;
  a.st='alert';a.t=.76;
  if(staged)a.scenePace=0;else delete a.scenePace;
  return a;
}
function greetKamang(S,G,lamb,friend){
  const p=G.P,q=PR(S), [x,z]=LOST_LAMB;
  if(!lamb||G.cineOn||q.rescue!=='search')return;
  if(p.crouch)GG.Vitals?.crouch(false);
  const W=G.W(), y=W.heightAt(x,z), d=(p.z-z)>0?1:-1;
  const point=(dx,dz,h)=>[x+dx,W.heightAt(x+dx,z+dz)+h,z+dz];
  const a=roadsideJackal(G,true);
  const growl=()=>{a.snarl=.98;G.sfx('growl',{x:a.x,z:a.z,pitch:.93,vol:.78});};
  // Keep the same jackal for the shot, the last slow step and the encounter.
  // Side effects stay in the last callback so skipping and resuming are safe.
  let heard=false;
  const move=t=>{
    const f=clamp(t/4.65,0,1);
    a.x=x-9.3+4.34*f;a.z=z+2.23-1.09*f+.2*Math.sin(f*Math.PI);
    a.face=Math.atan2(p.x-a.x,p.z-a.z);
    a.scenePace=f<1?.96:0;
  };
  const defend=()=>{
    document.body.classList.remove('pettingKamang');
    if(p.emote?.k==='pet')p.emote=null;
    p.petTarget=null;lamb.st.alert=false;
    move(4.65);
    const staff=G.tool('staff') && (G.hand()==='staff' || !GG.Combat.owns('sling'));
    if(staff)G.hold('staff',true);else slingGive(S,G,true);
    q.rescue='fight';q.jackalGear=staff?'staff':'sling';
    roadsideJackal(G);
    p.face=Math.atan2(a.x-p.x,a.z-p.z);
    G.CAM.yaw=p.face+Math.PI;
    G.CAM.pitch=clamp(Math.atan2(p.y-W.heightAt(a.x,a.z)+.82,Math.hypot(a.x-p.x,a.z-p.z)),.16,.644);
    // Keep control live during its last cautious step, including a skipped shot.
    a.scenePace=.33;a.caution=.86;
    if(GG.Lock){GG.Lock.aim=null;GG.Lock.target=a;}
    if(GG.Still){GG.Still.act=5;GG.Still.hud=6;}
    G.UI.quest();G.save(true);
  };
  const pet={k:'pet',t:0,dur:2.94};
  GG.Life?.hush();
  p.petTarget=friend;p.emote=pet;
  document.body.classList.add('pettingKamang');
  const eye=[x+.05,y+.64,z+.17*d];
  GG.Cine.play([
    {cam:point(2.26,.89*d,1.39),cam2:point(1.67,.35*d,.74),look:eye,look2:[x+.09,y+.488,z+.06*d],
      fov:1.04,fov2:.976,dur:2.72,
      fn:()=>G.sfx('bleat',{x,z,vol:.45,pitch:1.16}),
      each:t=>{
        pet.t=t;move(Math.max(0,t-1.4));
        if(t>1.68&&!heard){heard=true;growl();lamb.st.alert=true;}
      }},
    {cam:point(-6.53,.71,.61),cam2:point(-4.32,.91,.68),
      look:t=>{const f=(1.32+t)/4.65;return point(-9.3+4.34*f,2.23-1.09*f+.21*Math.sin(f*Math.PI),.41);},fov:.842,fov2:.901,dur:2.48,keepFrame:true,
      fn:()=>{p.emote=null;p.petTarget=null;lamb.st.alert=true;if(!heard)growl();a.snarl=1.17;},
      each:t=>{move(1.32+t);p.face+=GG.angDiff(p.face,Math.atan2(a.x-p.x,a.z-p.z))*.16;}},
    {cam:[x+1.91,y+2.92,z-.64*d],cam2:[x+3.14,y+3.29,z-.75],
      look:point(-1.83,.49,.69),look2:point(-1.76,.47,.77),fov:1.09,dur:.94,keepFrame:true,
      fn:growl,each:t=>move(3.8+t)}
  ],defend);
}
function kamangAction(S,G,p){
  const n=G.npc('roadLamb');if(!n||G.dist(...LOST_LAMB)>3.56)return;
  const friend={x:n.x,y:n.y,z:n.z,face:n.face,rig:n.rig,mesh:n.mesh,pen:'road',sp:'sheep',lamb:true};
  const posture=GG.Flock.greet(p,friend);
  return {key:'roadLamb',label:'까망이 쓰다듬기',post:posture.post,approach:posture.approach,
    use:()=>greetKamang(S,G,n,friend)};
}

function leadRoadsideLamb(S, G) {
  if(GG.Lock?.target?.special==='roadJackal')GG.Lock.target=null;
  PR(S).rescue = 'escort';
  roadsideLamb(S, G);
  G.sfx('bleat', { x: LOST_LAMB[0], z: LOST_LAMB[1], vol: 0.55 });
  G.UI.toast('까망이가 바짝 붙어 따라와요. 길가의 미가에게 데려가요.');
  G.UI.quest();
  G.save(true);
}

function roadsideTick(S, G) {
  if (S.step !== 'p_road' || !S.q.pr) return;
  const q = S.q.pr;
  if (!q.rescue && !q.micahCalled && G.dist(...MICAH_ROADSIDE) < 20 && !G.UI.busy()) {
    q.micahCalled = 1;
    GG.Life.bubble('shepBoy', '까망아! 까망아, 어디 있니!', 4);
  }
  if (q.rescue === 'search' && !G.UI.busy() && !G.cineOn) { /* the bleating leads him: faint at first, plainer the nearer he comes */
    const d = G.dist(...LOST_LAMB), now = performance.now(); if (!(now < q._bl)) { q._bl = now + 3600 + d * 60; G.sfx('bleat', { x: LOST_LAMB[0], z: LOST_LAMB[1], vol: clamp(0.75 - d * 0.013, 0.16, 0.7), pitch: 1.18 }); }
  }
  if (q.rescue === 'escort' && !q.met && G.dist(...MICAH_ROADSIDE) < 17 && !G.UI.busy()) { q.met = 1; const b = G.npc('shepBoy'); if (b) { GG.Life.bubble('shepBoy', '까망아!', 3); const k = 5 / Math.max(6, G.dist(b.x, b.z)); G.npcWalk('shepBoy', lerp(b.x, G.P.x, k), lerp(b.z, G.P.z, k), null, 2.6); } }
  if (q.rescue !== 'fight') return;
  const a = GG.Combat.wild().find(w => w.special === 'roadJackal');
  if (G.dist(...LOST_LAMB) > 24) {
    if (a) a.st = 'gone';
    q.rescue = 'search';
    G.UI.quest();
    return;
  }
  if (!a) { roadsideJackal(G); return; }
  if (a.st !== 'stun' && a.st !== 'dead' && a.hp > a.hpMax * 0.5) return;
  if (a.st !== 'dead') {
    a.d = { ...a.d, beh: 'flee' };
    a.angry = false;
    a.alert = 0;
    a.st = 'flee';
    a.t = 6;
  }
  leadRoadsideLamb(S, G);
}

function roadsideTalk(S, G) {
  const q = PR(S);
  const micah = G.npc('shepBoy');
  if (q.rescue === 'learn') { if (micah) micah.talking = false; GG.Life.bubble('shepBoy', '저 바위 위예요! 꾹 눌러서 빙빙 돌려요!', 3); return; }
  if (q.rescue === 'done' && q.hunt === 'back') { quailMeal(S, G); return; }
  if (q.rescue === 'done' && /^(track|birds)$/.test(q.hunt || '')) { if (micah) micah.talking = false; GG.Life.bubble('shepBoy', '저 아래 풀밭이에요. 살금살금!', 3); return; }
  if (q.rescue === 'done') { say([N('shepBoy', q.ate ? ['아빠 오시면 자랑할 거예요. 무지개 옷 입은 형이랑 메추라기 구워 먹었다고요!', '뼈는 까망이 못 먹게 묻어 놨어요. 형, 세겜 갔다 오는 길에 또 같이 먹어요!'][(q.ateN = (q.ateN | 0) + 1) % 2] : '이 녀석, 이제 눈 떼면 안 되겠어요.', '', q.ate ? 'happy' : '')]); return; }
  if (q.rescue === 'escort') {
    const lamb = roadsideLamb(S, G);
    if (Math.hypot(lamb.x - (micah ? micah.x : MICAH_ROADSIDE[0]), lamb.z - (micah ? micah.z : MICAH_ROADSIDE[1])) > 8) {
      if (micah) micah.talking = false;
      G.UI.toast('새끼양이 따라올 때까지 잠시 기다려 주세요.');
      return;
    }
    q.rescue = 'done';
    G.npcFollow(lamb.id, false);
    G.npcWalk(lamb.id, (micah ? micah.x : MICAH_ROADSIDE[0]) + 1.2, (micah ? micah.z : MICAH_ROADSIDE[1]) - 0.8, null, 1.5);
    G.give('fig', 2);
    GG.Deeds?.char?.('care', 'micah');
    G.UI.quest();
    G.save(true);
    huntAsk(S, G);
    return;
  }
  if (q.rescue) {
    if (micah) micah.talking = false;
    GG.Life.bubble('shepBoy', (q.sign || 0) < 1 ? '저쪽 비탈에 발굽 자국이 있을 거예요!' : '저 언덕 위예요! 우는 소리가 나요!', 3);
    return;
  }
  say([N('shepBoy', '형, 오는 길에 까만 새끼양 못 보셨어요? 우리 까망이요. 떼에서 제일 어린 녀석이에요.', '', 'sad'), J('못 보았는데. 언제부터 안 보였니?', '', 'tender'), N('shepBoy', '물 먹이고 세어 보니 한 마리가 비어요. 발굽 자국이 저 서쪽 비탈로 나 있는데… 아까 거기서 자칼이 울었어요.', '', 'fear'), Object.assign(N('shepBoy', '남은 양들을 두고 갈 수가 없어요. 형, 까망이 좀 찾아봐 주실 수 있어요?', '', 'sad'), { choices: [
    { t: '너는 양 떼를 지켜. 내가 찾아볼게', then: () => {
      slingTeach(S, G); /* v50 e_sling.js: 물매를 빌려 손을 풀고 떠나요 */
    } },
    { t: '지금은 길을 가야 해' }
  ] })]);
}

const BRANCH_M = [[168, 104], [161, 108], [170, 95]]; /* round Micah's camp · v18.80 three different things (not six of the same): a long pole, pegs, a stone */
const FIND_M = [['쓰러진 나무에서 긴 장대 끌어오기', 'gather', 1.4, 'branch', 2, '기둥 할 장대예요.'], ['마른 덤불에서 말뚝감 꺾기', 'pick', 1, 'branch', 2, '짧고 단단한 가지 넷, 말뚝감이에요.'], ['말뚝 박을 납작한 돌 줍기', 'pick', 0.9, 'stone', 1, '손에 꼭 맞는 납작한 돌이에요.']];
const BRANCH_O = [[SPOTS.restOak[0] - 4, SPOTS.restOak[1] + 3], [SPOTS.restOak[0] + 3.5, SPOTS.restOak[1] + 4.5], [SPOTS.restOak[0] - 2.5, SPOTS.restOak[1] - 4.5]];
const TENT_RY = 2.6;
const BRANCH_C = [[137.5, 99.5], [145.5, 99], [139, 92.5]]; /* round the first night's camp (CAMP1) */

/* the places on the road: a shade oak, the waystone, Micah's flock pen and things, the hamlet and its well, the Dothan well, boulders in the gorge */
const CAMP1 = [141, 96.5]; /* v18.72 the first night: his own fire beside the road */
stations.push({ id: 'fCamp1', type: 'fire', x: CAMP1[0], z: CAMP1[1], r: 3, on: S => !!(S.q && S.q.camp1Lit) || !before(S, 'p_road2') });
function proBuild(W, P) { slingBuild(W, P);
  P((g, M) => { g.cyl(0.42, 0.48, 0.42, 14, { m: M, at: [0, 0.21, 0], c: 0x9a8e7e, j: 0.06 }); g.lathe([[0.42, 0.42], [0.56, 0.6], [0.62, 0.68]], 20, { m: M, c: 0xb5673a, j: 0.03 }); g.lathe([[0.62, 0.68], [0.52, 0.68]], 20, { m: M, c: 0xc47a48, j: 0.02 }); g.lathe([[0.52, 0.68], [0.4, 0.47]], 20, { m: M, c: 0x8a4a2a, j: 0.02 }); g.lathe([[0.4, 0.47], [0.001, 0.47]], 20, { m: M, c: 0x5a3a24, j: 0 }); /* (an open bowl: the outer wall, the rim, the inner wall going down, the bottom — the lid-like top is gone) */ }, 172.4, 149.9, { col: { r: 0.62, h: 0.75 } }); P('jars', 173.5, 151.1, { args: [1], col: null }); P('stool', 170.8, 150.6); /* v18.78 the basin before Jacob's tent: a wide clay basin on a stone stand (it was a small jug and bowl) — empty until water is poured (f_runtime dyn) */
  P('baskets', 179.3, 152.7, { args: [2] }); P('loaves', 178.6, 152.5, { dy: 0.02 }); P('pots', 182.7, 155.8, { ry: 0.6 }); /* the food and the waterskins he packs */
  for (const [dx, dz, s, dy] of [[0, 0, 0.9, 0], [0.15, 0.1, 0.6, 0.55], [-0.05, 0, 0.38, 0.95]]) P('rock', SPOTS.waystone[0] + dx, SPOTS.waystone[1] + dz, { s, dy, keep: 1 }); /* a cairn, not a field of stones */
  P('pots', SPOTS.clue4[0] + 0.4, SPOTS.clue4[1] + 0.2, { ry: 2.2, s: 0.7 }); /* the broken jar */
  P('campfire', CAMP1[0], CAMP1[1], { col: { r: 0.8, h: 0.5 } }); P('woodStack', CAMP1[0] + 1.9, CAMP1[1] + 1.1, { ry: 0.5 });
  P('oak', SPOTS.shadeOak[0], SPOTS.shadeOak[1], { s: 1.4, col: { r: 0.6, h: 3 } });
  P('rockField', SPOTS.waystone[0], SPOTS.waystone[1], { s: 0.45 }); W.addCol({ x: SPOTS.waystone[0], z: SPOTS.waystone[1], r: 0.7, h: 1 });
  P('fence', SPOTS.micah[0] - 6, SPOTS.micah[1] - 7.5, { args: [7] }); P('trough', SPOTS.micah[0] - 3, SPOTS.micah[1] - 6.2, { ry: 0.3 }); P('sacks', SPOTS.micahTent[0] - 2.4, SPOTS.micahTent[1] + 2.2); P('woodStack', SPOTS.micahTent[0] + 3.4, SPOTS.micahTent[1] - 1.6, { ry: 0.4 });
  for (const [x, z] of [[SPOTS.micahLamb[0] - 1.2, SPOTS.micahLamb[1] + 0.8], [SPOTS.micahLamb[0] + 1.1, SPOTS.micahLamb[1] - 0.6], [SPOTS.micahLamb[0], SPOTS.micahLamb[1] + 1.6]]) P('caperBush', x, z, { s: 1.2 });
  for (const [dx, dz, s] of [[-1.5, 0.8, 1.08], [1.1, -1, 0.9], [-0.9, -1.7, 0.72]]) {
    P('caperBush', LOST_LAMB[0] + dx, LOST_LAMB[1] + dz, { s, detail: 1 });
  }
  P('caperBush', LAMB_SIGN[1][0] - 0.5, LAMB_SIGN[1][1] + 0.4, { s: 1, detail: 1 });
  const wildflowers = rng(9081);
  for (const [x, z] of [[151, 123], [143.5, 118], [140.8, 93], [143.8, 78], [142.2, 58], [143.2, 22], [152, 20], [162, 18], [167, 9]]) {
    for (let i = 0; i < 5; i++) P('flowers', x + (wildflowers() - 0.5) * 3.3, z + (wildflowers() - 0.5) * 2.1,
      { s: 0.85 + wildflowers() * 0.5, detail: 1, args: [i < 3 ? 0xe8b448 : 0xa66fc3] });
  }
  for (let i = 0; i < 12; i++) { const x = 150 + (i % 4) * 6.5, z = 54 + Math.floor(i / 4) * 6; P('olive', x, z, { s: 0.9 }); } /* an olive grove beside the second day's road */
  const [hx, hz] = SPOTS.hamlet; P('house', hx - 4, hz + 3, { ry: 0.3, args: [{ retreat: 'oliveRuin', w: 5, d: 4.5, h: 2.6, c: 0xc4b08c }], col: { w: 5, d: 4.5, h: 2.9, cam: true } }); P('house', hx + 3, hz + 6, { ry: -0.2, args: [{ retreat: 'woolRuin', w: 4.5, d: 4, h: 2.5, c: 0xb8a684 }], col: { w: 4.5, d: 4, h: 2.8, cam: true } });
  P('well', SPOTS.hamletWell[0], SPOTS.hamletWell[1]); P('jars', SPOTS.hamletWell[0] + 2.2, SPOTS.hamletWell[1] - 1.4, { args: [3] });
  P('well', SPOTS.dothanWell[0], SPOTS.dothanWell[1]); P('trough', SPOTS.dothanWell[0] - 3.2, SPOTS.dothanWell[1] + 1.6, { ry: 0.6 });
  P('well', SPOTS.dothanWell[0] + 9, SPOTS.dothanWell[1] - 6); /* 「도단」: two wells */
  for (const [dx, dz, s] of [[-2.6, -1, 0.9], [2.8, 1.2, 0.8], [-4.4, 3, 1.1], [4.4, -3.4, 1]]) P('rock', SPOTS.gorge[0] + dx, SPOTS.gorge[1] + dz, { s, keep: 1, col: { r: 0.8 * s, h: 0.7 } });
}

// ------------------------------------------------------------------ hands-on things (CTX)
GG.Game.CTX.push(function (S) { const G = Gm(), p = G.P; if (!S || p.ride || p.act || G.cineOn || GG.UI.busy()) return null; const st = S.step, q = PR(S), out = [];
  const at = (x, z, r, o) => { const d = Math.hypot(x - p.x, z - p.z); if (d < (r || 2.4)) out.push(Object.assign({ d: d - 0.8, x, z, y: 1, noMagnet: true, story: true }, o)); }; /* (the scene's own thing wins over chatting with whoever stands by the well) */
  if (st === 'p_road' || st === 'p_micah') {
    if (st === 'p_road' && q.rescue === 'search') {
      const k = q.sign || 0; if (k < 2) at(LAMB_SIGN[k][0], LAMB_SIGN[k][1], 2.8, { label: k ? '까만 양털 살피기' : '발굽 자국 살피기', key: 'lambSign' + k, use: () => { p.emote = k ? { k: 'inspect', t: 0, dur: 1.5, y: 0.9 } : { k: 'pick', t: 0, dur: 1.5 }; /* 발자국은 무릎을 굽혀, 가시에 걸린 털은 허리를 숙여 살펴요 */ G.sfx('rustle', { vol: 0.5 }); q.sign = k + 1; G.UI.quest(); G.save(true); G.UI.toast(k ? '가시에 걸린 까만 양털이에요. 아직 따뜻해요. 언덕 위에서 울음소리가 나요.' : '아주 작은 발굽 자국이에요. 비틀비틀 서쪽 비탈로 올라갔어요.'); } });
      const greet=kamangAction(S,G,p);
      if(greet)at(...LOST_LAMB,3.56,greet);
    }
    if (st === 'p_micah' && q.mi === 3) BRANCH_M.forEach(([x, z], i) => { const f = FIND_M[i]; if (!q.br[i] && f) at(x, z, 2, { label: f[0], key: 'prBr' + i, use: () => { q.br[i] = 1; p.emote = { k: f[1], t: 0, dur: f[2] }; G.give(f[3], f[4]); G.sfx(i === 1 ? 'rustle' : 'pickup'); GG.UI.toast(f[5]); GG.UI.quest(); const n = [0, 1, 2].filter(k => q.br[k]).length; if (n === 1) GG.Life.bubble('shepBoy', '맞아요, 그거예요!', 2.6); if (n >= 3) { q.mi = 4; GG.UI.quest(); prPop('장대 · 말뚝감 · 돌을 모았어요', '텐트 자리(평평한 풀밭)에서 「텐트 세우기」', 'house'); } } }); });
    if (st === 'p_micah' && q.mi === 4) at(SPOTS.micahTent[0], SPOTS.micahTent[1], 3.2, { label: '텐트 세우기', key: 'prTent', use: buildTent });
    if (st === 'p_micah' && q.mi === 1 && !q.lamb) at(SPOTS.micahLamb[0], SPOTS.micahLamb[1], 2.8, { label: '가시덤불에서 새끼양 떼어 내기', key: 'prLamb', use: () => mg('push', { title: '가시에 걸린 털 떼어 내기', hint: '살살 당겨요. 너무 세게 당기면 새끼양이 놀라요.', btn: '살살 당기기' }, ok => { if (!ok) { GG.UI.toast('새끼양이 버둥거려요 · 다시 살살'); return; } q.lamb = 1; q.mi = 2; lambFollow(); GG.UI.quest(); say([J('쉿, 괜찮아. 이제 미가에게 가자.', '', 'tender'), T('새끼양이 요셉을 따라와요. 미가에게 데려가요.')]); }) });
  }
  if (st === 'p_micah') { q.cb = q.cb || {};
    BRANCH_C.forEach(([x, z], i) => { if (!q.cb[i]) at(x, z, 1.9, { label: `마른 나뭇가지 줍기 (${Object.keys(q.cb).length}/3)`, key: 'prCb' + i, use: () => { q.cb[i] = 1; p.emote = { k: 'pick', t: 0, dur: 0.9 }; G.sfx('pickup'); GG.UI.quest(); } }); });
    if (Object.keys(q.cb).length >= 3 && !S.q.camp1Lit) at(CAMP1[0], CAMP1[1], 3, { label: '불 피우기', key: 'prFire1', use: () => lightFire(S, 'camp1') }); }
  if (st === 'p_night' && !S.q.oakLit) at(SPOTS.restOak[0], SPOTS.restOak[1], 3, { label: '어젯밤처럼 불 피우기', key: 'prFire', use: () => { p.emote = { k: 'gather', t: 0, dur: 1.6 }; S.q.oakLit = 1; G.sfx('fire', { vol: 0.6 }); GG.UI.quest(); say([T('어젯밤 배운 대로 마른 나뭇가지를 모아 불을 피웠어요.'), T('밤하늘에 별이 하나둘 돋아요. 오른쪽 아래 ✦ 「별자리」 단추를 눌러 별을 이어 보세요.')]); } });
  if (st === 'p_shechem' && !q.clue4) at(SPOTS.clue4[0], SPOTS.clue4[1], 2.4, { label: '깨진 물동이 살피기', key: 'prClue4', use: () => { q.clue4 = 1; S.q.clues = (S.q.clues || 0) + 1; GG.UI.quest(); say([T('깨진 물동이가 버려져 있어요. 목자들이 머물다 간 자리예요.')], () => G.checkStep()); } });
  return out.length ? out : null; });

// ------------------------------------------------------------------ pieces of the scenes
function lambFollow() { const G = Gm(); let n = G.npc('prLamb'); if (!n) n = G.spawnNPC({ id: 'prLamb', name: '새끼양', animal: 'sheep', scale: 0.6, x: SPOTS.micahLamb[0], z: SPOTS.micahLamb[1], noTalk: true, noTag: true }); n.follow = true; if (!G.P.follow.includes(n)) G.P.follow.push(n); }
function buildTent() { const S = Gm().S(), q = PR(S), G = Gm();
  say([N('shepBoy', '여기가 좋아요! 평평하고, 바위가 바람을 막아 줘요.', '', 'happy'), T('장대를 세우고 미가의 염소털 천을 덮은 뒤, 말뚝을 돌로 박아 줄을 매요.')], () =>
    mg('count', { title: '말뚝 박기', hint: '주운 돌로 말뚝 머리를 쳐서 땅에 박아요.', need: 6, btn: '탕!', onPress: () => G.sfx('thud', { pitch: 1.2, vol: 0.5 }) }, ok => { if (!ok) { GG.UI.toast('기둥이 기울었어요 · 다시 박아요'); return; }
      mg('push', { title: '천 덮고 줄 당기기', hint: '꾹 눌러 줄을 팽팽하게 당겨요.', btn: '당기기' }, ok2 => { if (!ok2) { GG.UI.toast('천이 흘러내렸어요 · 다시 당겨요'); return; }
        const Bd = GG.Build; if (Bd && Bd.prebuild && !S.flags.prTent) { S.flags.prTent = 1; Bd.prebuild(S, 'tent', SPOTS.micahTent[0], SPOTS.micahTent[1], TENT_RY, '미가네 장막'); if (Bd.attach) try { Bd.attach(S, G.W()); } catch (e) { } }
        G.take && G.take('branch', Math.min(4, G.inv ? G.inv('branch') : 4)); q.mi = 5; G.sfx('craft'); GG.UI.quest(); if (G.hour() < 18) S.time = GG.Game.clockTo(S, 18.1, 0);
        say([N('shepBoy', '와, 진짜 장막이다! 형, 고마워요!', '', 'happy'), T('「짓기」로 세운 텐트예요. 궂은 날에는 이런 텐트 안에서만 잘 수 있어요. 요셉도 나중에 짓기 메뉴로 자기 텐트를 칠 수 있어요.'), T('해가 기울었습니다. 저 멀리 덤불 쪽에서 무언가 움직여요…', '', 'fear')], jackals); }); }));
}
function jackals() { const S = Gm().S(), q = PR(S), C = GG.Combat; if (!C || !C.spawn) { q.mi = 6; return; }
  if (!C.WILD.jackalP) C.WILD.jackalP = Object.assign({}, C.WILD.jackal, { n: '굶주린 자칼', hp: 16, beh: 'hunt', aggro: 32, sight: 32, dmg: 3, speed: 5, flee: 0 });
  for (let k = 0; k < 2; k++) { const a = C.spawn('jackalP', SPOTS.micah[0] + 16 + k * 2, SPOTS.micah[1] - 10 + k * 3, { special: 'prJackal', scale: 0.9 }); a.st = 'chase'; }
  const b = Gm().npc('shepBoy'); if (b) { Gm().npcWalk('shepBoy', SPOTS.micahTent[0], SPOTS.micahTent[1] + 0.6, () => { b.act = 'sitHug'; }, 2.6); GG.Life.bubble('shepBoy', '형! 자칼이에요!', 3); }
  q.mi = 5.5; GG.UI.quest(); if (GG.Game.P && !S.hand && S.tools.staff) { S.hand = 'staff'; GG.UI.hud && GG.UI.hud(); }
  GG.UI.hint && GG.UI.hint('지팡이를 들고 「공격」 단추로 자칼을 쫓아요', 'sword', 'atk'); }
function jackalsLeft() { const C = GG.Combat; if (!C || !C.wild) return 0; const P = Gm().P; return C.wild().filter(a => a.special === 'prJackal' && a.hp > 0 && Math.hypot(a.x - P.x, a.z - P.z) < 45).length; }
function sleepTent(S) { const G = Gm(), q = PR(S); fade(() => { G.P.emote = null; G.teleport(SPOTS.micahTent[0], SPOTS.micahTent[1], TENT_RY + Math.PI); }, () => {
    GG.Sleep && GG.Sleep.sky ? GG.Sleep.sky('미가네 장막에서 첫 밤을 보냅니다. 염소털 천 너머로 양들이 뒤척이는 소리가 들려요.', () => { q.mi = 8; S.time = 6.2; S.day += 1; G.teleport(SPOTS.micahTent[0] - Math.sin(TENT_RY) * 2.8, SPOTS.micahTent[1] - Math.cos(TENT_RY) * 2.8, TENT_RY); G.go('p_shechem'); }) : (q.mi = 8, G.go('p_shechem')); }); }
function lightFire(S, which) { const G = Gm();
  say([T('둥글게 놓은 돌 가운데 마른 풀과 잔가지를 모았어요. 부싯돌로 불씨를 만들어요.')], () =>
    mg('rhythm', { title: '부싯돌 치기', hint: '불똥이 마른 풀에 떨어지게, 줄에 닿을 때 쳐요.', need: 5, onHit: () => { G.sfx('flint', { pitch: 0.9 + Math.random() * 0.25 }); const p = Gm().P; G.FX.burst(p.x + Math.sin(p.face) * 0.5, hAt(p.x, p.z) + 0.25, p.z + Math.cos(p.face) * 0.5, 8, { c: [1, 0.75, 0.3], sp: 1, up: 1.2, size: 0.04, g: 4, life: 0.4 }); } }, ok => { /* v18.78 팅! — the flint (it used to be silent: rhythm calls onHit) */ if (!ok) { GG.UI.toast('불똥이 튀지 않았어요 · 다시 쳐요'); return; }
      let blowT = 0; mg('push', { title: '불씨 불어 넣기', hint: '꾹 눌러 숨을 길게 불어 넣다가, 숨이 차면 잠깐 쉬어요.', btn: '후—', onTick: (dt, on) => { blowT -= dt; if (on && blowT <= 0) { blowT = 1.0; G.sfx('blow', { dur: 0.95 }); } } }, ok2 => { /* v18.78 후~ */ if (!ok2) { GG.UI.toast('불씨가 꺼졌어요 · 다시 불어요'); return; }
        if (which === 'camp1') S.q.camp1Lit = 1; else S.q.oakLit = 1; G.sfx('fire', { vol: 0.6 }); GG.UI.quest(); say([T('불이 붙었어요. 모닥불이 생겼어요.'), T('맑은 밤에는 불가에서 「불가에서 자기」로 잘 수 있어요. 비 · 모래바람 · 추위가 심한 궂은 밤에는 텐트나 집에서만 자요.')]); }); }));
}

// ------------------------------------------------------------------ the steps
/* Micah's story (a side story: not in Scripture) — he can be met on the road (p_road) and by the first night (p_micah) */
function micahEnter(S, G, re) { const b = G.npc('shepBoy'); if (b && PR(S).mi === 0) { b.act = 'sitHug'; GG.Life.bubble('shepBoy', '흑흑… 어떡해…', 3); } if (re && PR(S).mi >= 1 && PR(S).mi < 3 && PR(S).lamb) lambFollow(); if (re && PR(S).mi === 5.5) PR(S).mi = 5; if (re && PR(S).mi === 5) setTimeout(jackals, 1500); }
const MICAH_TALK = {
      shepBoy(S, G) { const q = PR(S), b = G.npc('shepBoy');
        if (q.mi === 0) { say([N('shepBoy', '흑… 새끼양이 없어졌어요. 아빠가 오기 전에 찾아야 하는데…', '', 'cry'), J('울지 마. 어느 쪽으로 갔는지 봤니?'), N('shepBoy', '저쪽, 덤불 골짜기 쪽으로요. 작은 발자국이 있을 거예요.'),
          T('「집중」을 켜면 작은 발굽 자국이 보여요. 따라가 보세요.')], () => { q.mi = 1; if (b) b.act = null; GG.UI.quest(); }); return; }
        if (q.mi === 2) { if (G.dist(b.x, b.z) > 4) return; const l = G.npc('prLamb'); if (l) { l.follow = false; G.P.follow = G.P.follow.filter(f => f !== l); G.npcWalk('prLamb', SPOTS.micah[0] - 4, SPOTS.micah[1] - 3, () => { l.wander = { r: 3, cx: l.x, cz: l.z, tx: null, wait: 2 }; }, 1.2); }
          say([N('shepBoy', '찾았다! 아이고, 너 어디 갔었어!', '', 'happy'), N('shepBoy', '고마워요, 형! …형, 하나만 더 도와줄래요? 아빠가 해 지기 전에 장막을 쳐 두라고 했는데, 저 혼자서는 기둥을 못 세워요.'),
            J('그래, 같이 하자. 뭐가 필요하니?'), N('shepBoy', '천이랑 줄은 있어요. 기둥 할 긴 장대랑, 말뚝 할 짧은 가지, 그리고 말뚝 박을 돌이 하나 필요해요!'), T('주변을 돌며 장대 · 말뚝감 · 돌을 하나씩 찾아요(A). 찾은 것은 「가방」에 들어가요.')], () => { q.mi = 3; GG.UI.quest(); }); return; }
        if (q.mi >= 7) { say([N('shepBoy', '형, 또 와요! 우리 양들이 형 기억할 거예요.', '', 'happy')]); return; }
        say([N('shepBoy', ['형, 나뭇가지 저기도 있어요!', '형 최고!', '자칼 무서워요…'][Math.min(2, Math.floor(q.mi / 2.5))])]); },
      prDad(S, G) { const q = PR(S); if (q.mi !== 6) { if (q.mi >= 7) say([N('prDad', '길 조심하세요, 젊은이.')]); return; }
        say([N('prDad', '미가야! 무사하냐? …아니, 이분은 누구시냐?', '', 'fear'), N('shepBoy', '아빠! 이 형이 새끼양도 찾아 주고, 장막도 같이 쳐 주고, 자칼도 쫓아 줬어요!', '', 'happy'),
          N('prDad', '허허… 이 고마움을 어찌 갚을까요. 그 고운 옷을 보니 헤브론 야곱 어른 댁 아드님이시군요.', '', 'tender'), J('형들을 찾아 세겜에 가는 길이에요.'),
          N('prDad', '세겜까지는 아직 하루 길이에요. 이건 우리 저녁거리지만 가져가세요. 보리랑 소금, 렌틸이에요. 불에 익혀 먹으면 든든할 거예요.'),
          N('prDad', '해 지기 전에 길을 서두르세요. 불을 꼭 피우고 주무세요. 자칼은 불을 무서워해요.')], () => { G.give('barley', 2); if (G.ITEMS && G.ITEMS.salt) G.give('salt', 1); G.give('lentil', 3); q.mi = 8; GG.UI.quest(); prPop('곁이야기 · 목동 아이 미가', '보리 2 · 렌틸 3 (소금)을 받았어요', 'bag'); }); }
};
const MICAH_OBJ = { 0: '길가에서 우는 아이', 1: '덤불 골짜기에서 새끼양 찾기 (집중)', 2: '새끼양을 미가에게 데려가기', 3: '장대 · 말뚝감 · 돌 찾기', 4: '텐트 자리에서 텐트 세우기', 5: '자칼이 다가와요!', 5.5: '지팡이로 자칼 쫓기 (공격 단추)', 6: '미가의 아버지와 이야기하기' };
function micahJackals(S) { const q = PR(S); if (q.mi !== 5.5 || jackalsLeft() > 0) return; q.mi = 6; GG.UI.hint && GG.UI.hint(null); GG.UI.quest(); prPop('자칼을 쫓아냈어요', '미가의 아버지가 돌아와요', 'star'); const G = Gm(); if (G.npc('prDad')) { const d = G.npc('prDad'); d.x = SPOTS.micah[0] + 18; d.z = SPOTS.micah[1] - 12; G.npcWalk('prDad', SPOTS.micahTent[0] + 3, SPOTS.micahTent[1] + 1.5, null, 1.8); } const b = G.npc('shepBoy'); if (b) b.act = null; }
const PRO_STEPS = {
  p_wake: { ch: 1, obj: '아버지 야곱께 가기', list: () => [], target: 'npc:jacob',
    enter(S) { S.q.tut = 'move'; },
    talk: { jacob(S, G) {
      say([N('jacob', '네 형들이 세겜에서 양을 치지 아니하느냐? 너를 그들에게로 보내리라.', '창세기 37:13'),
        J('내가 그리하겠나이다.', '창세기 37:13', 'calm'),
        N('jacob', '가서 네 형들과 양떼가 다 잘 있는 여부를 보고 돌아와 내게 고하라.', '창세기 37:14')],
        () => { S.q.tut = 'items'; G.go('p_provision'); });
    } } },
  p_provision: { ch: 1, obj: '길 떠날 채비 챙기기', list: () => [], target: { x: 178.9, z: 152.2 },
    enter(S) { S.q.tut = 'items'; },
    check: S => !!PR(S).packed,
    done(S, G, next) { S.q.tut = 'run'; next(); }, next: 'p_road' },
  p_road: { ch: 1, obj: S => ({ search: ['서쪽 비탈에서 발굽 자국 살피기','가시덤불에 걸린 까만 양털 살피기','언덕 위 까망이에게 다가가 쓰다듬기'][PR(S).sign||0], fight: PR(S).jackalGear==='staff'?'자칼이 달려들 때 지팡이로 막기':'자칼을 겨냥해 물매 놓기', escort: '까망이와 길가로 돌아가 미가에게 말 걸기' })[PR(S).rescue] || '고갯길을 따라 세겜으로 가기',
    target: S => { const q = PR(S), jackal = q.rescue === 'fight' && GG.Combat.wild().find(a=>a.special==='roadJackal' && a.st!=='gone');if(jackal)return {x:jackal.x,z:jackal.z,noRing:true}; const g = q.rescue === 'search' ? lambGoal(q) : q.rescue === 'fight' ? LOST_LAMB : q.rescue === 'escort' ? MICAH_ROADSIDE : SPOTS.shechemView; return { x: g[0], z: g[1] }; },
    enter(S, G) {
      const q = PR(S);
      const n = G.npc('shepBoy');
      if (n) {
        G.npcTo(n.id, ...MICAH_ROADSIDE, 0.8, false);
        n.act = null;
      }
      if (q.rescue) roadsideLamb(S, G);
      if (q.rescue === 'fight') roadsideJackal(G);
    },
    check: (S, G) => G.dist(...SPOTS.shechemView) < 13 || (G.P.x > 115 && G.P.z < 18),
    talk: { shepBoy: roadsideTalk, prTrav(S, G) { const q = PR(S); if (q.trav === 2) { say([N('prTrav', '세겜에 닿으면 발굽 자국을 살펴보세요. 마른 개울 북쪽에 있어요.')]); return; }
      say([N('prTrav', '…물… 물 한 모금만 얻을 수 있을까요? 해가 이리 뜨거울 줄 몰랐네요.', '', 'sad'), { n: '', t: '물가죽 부대의 물을 나눌까요?', choices: [
        ...((S.water || 0) >= 2 ? [{ t: '물 두 모금을 나눈다', then: () => {
          S.water -= 2;
          q.trav = 2;
          GG.Deeds?.char?.('care', 'water');
          G.save(true);
        }, lines: [N('prTrav', '고마워요. 세겜 고개를 넘어 맨 처음 만나는 양 떼 발자국을 따라가 보세요. 히브리 목자들이 그 끝에 불을 피웠더군요.', '', 'tender')] }] : []),
        { t: '이대로 길을 간다' }] }]); } },
    done(S, G, next) {
      S.q.tut = null;
      G.removeNPC('roadLamb');
      G.removeNPC('prLamb');
      for (const a of GG.Combat.wild()) if (a.special === 'roadJackal' || a.special === 'prJackal') a.st = 'gone';
      next();
    }, next: 'p_shechem' },
  p_micah: { ch: 1, obj: S => { const q = PR(S), n = Object.keys(q.cb || {}).length; return n < 3 ? '첫날 밤 · 마른 나뭇가지 셋 줍기' : !S.q.camp1Lit ? '돌 둘레 한가운데에 불 피우기' : !q.cooked1 ? '불가에 앉아 「활동하기」 → 「요리하기」' : !q.ate1 ? '만든 음식 먹기 (가방)' : '불가에 앉아 「활동하기」 → 「불가에서 자기」'; },
    list: S => { const q = PR(S), n = Object.keys(q.cb || {}).length; return [{ t: `마른 나뭇가지 (${Math.min(3, n)}/3)`, ok: n >= 3 }, { t: '불 피우기', ok: !!S.q.camp1Lit }, { t: '같은 불에 요리하기', ok: !!q.cooked1 }, { t: '먹기', ok: !!q.ate1 }, { t: '불가에서 자기 (맑은 밤)', ok: false }]; },
    target: S => { const q = PR(S); const i = BRANCH_C.findIndex((b, k) => !(q.cb || {})[k]); return i >= 0 ? { x: BRANCH_C[i][0], z: BRANCH_C[i][1] } : { x: CAMP1[0], z: CAMP1[1] }; },
    enter(S, G, re) { const q = PR(S); q.cb = q.cb || {}; if (!q.n1) q.n1 = S.day; micahEnter(S, G, re); if (!re) { if (G.hour() < 18.2) S.time = GG.Game.clockTo(S, 18.3, 0); narr([{ kick: '창세기 37:14', title: '길에서 맞는 첫 밤', t: '해가 기울었습니다. 세겜까지는 아직 멀어요. 길가에서 마른 나뭇가지를 모아 불을 피우고 밤을 지내요.', ref: '' }]); } },
    talk: MICAH_TALK,
    check: S => S.day > (PR(S).n1 || 1e9), next: 'p_road2' },
  p_road2: { ch: 1, obj: S => { const q = PR(S); return !q.olive ? '둘째 날 · 큰길 따라 북쪽으로' : '해 질 녘 · 세겜 골짜기가 보이는 언덕으로'; },
    list: S => { const q = PR(S); return [{ t: '올리브 밭 지나기', ok: !!q.olive }, { t: '가나안 마을 우물 (도와도 되고 지나가도 돼요)', ok: !!q.well }, { t: '세겜 골짜기 내려다보기', ok: !!q.view }]; },
    target: S => { const q = PR(S); return !q.olive ? { x: 160, z: 52 } : { x: SPOTS.shechemView[0], z: SPOTS.shechemView[1] }; },
    enter(S, G, re) { if (!re) { PR(S).mGone = 1; narr([{ kick: '창세기 37:14', title: '둘째 날', t: '불에 흙을 덮고 다시 큰길에 올랐어요. 마른 시내를 건너고 올리브 밭을 지나면 작은 마을이 있어요.', ref: '' }]); } },
    check: (S, G) => { const q = PR(S); if (!q.olive && G.dist(160, 54) < 14) { q.olive = 1; GG.UI.quest(); GG.UI.toast('올리브 밭 · 가나안 사람들의 밭이에요'); }
      if (!q.view && G.dist(SPOTS.shechemView[0], SPOTS.shechemView[1]) < 5) { q.view = 1; viewShechem(S, G); } return !!q.view2; }, /* (the hamlet well is on the way; helping there is up to you) */
    talk: { prWellW(S, G) { const q = PR(S); if (q.well) { say([N('prWellW', '평안히 가세요. 해 지기 전에 골짜기에 닿을 거예요.')]); return; }
      say([N('prWellW', '아이고, 이 두레박 줄이 왜 이리 무거운지… 젊은이, 좀 거들어 주겠어요?')], () =>
        mg('push', { title: '두레박 끌어올리기', hint: '꾹 눌러 줄을 당기다가, 팔이 아프면 잠깐 놓아요.', btn: '당기기' }, ok => { if (!ok) { GG.UI.toast('두레박이 다시 내려갔어요 · 다시 당겨요'); return; }
          G.sfx('splash', { vol: 0.5 }); S.water = S.jarMax || 12; G.give('bread', 1); q.well = 1; GG.UI.quest();
          say([N('prWellW', '고마워요! 자, 물가죽도 채우고, 이 빵도 가져가요.', '', 'happy'), S.flags.metBro ? N('prWellW', '먼 길에 몸조심하세요.') : N('prWellW', '그러고 보니 며칠 전에도 히브리 목자들이 여기서 물을 먹이고 세겜 들판 쪽으로 가더군요. 조심해서 가세요.')]); })); } },
    next: 'p_night' },
  p_night: { ch: 1, obj: S => { const f = (S.flags.ex && S.flags.ex.stars) || {}; return !S.q.oakLit ? '세겜 들판 어귀 · 어젯밤처럼 불 피우기' : !f.eleven ? '하늘을 보며 별자리 찾기 (✦ 단추)' : '불가에 앉아 「활동하기」 → 「불가에서 자기」'; }, /* v18.78 the cooking and eating are the first night's (one fire, all of it) — no second round here */
    list: S => { const f = (S.flags.ex && S.flags.ex.stars) || {}; return [{ t: '불 피우기', ok: !!S.q.oakLit }, { t: '열한 별 찾기', ok: !!f.eleven }, { t: '불가에서 자기', ok: false }]; },
    target: () => ({ x: SPOTS.restOak[0], z: SPOTS.restOak[1] }),
    enter(S, G, re) { if (!re) { if (G.hour() < 18.6) S.time = GG.Game.clockTo(S, 18.7, 0); S.q.tut = null; G.UI.hint(null); narr([{ kick: '창세기 37:14', title: '세겜 들판 어귀', t: '해가 서쪽 산 너머로 넘어갔습니다. 들판 어귀의 큰 상수리나무 아래, 형들은 보이지 않았습니다. 요셉은 여기서 밤을 지내고 내일 찾아보기로 했습니다.', ref: '' }]); } } },
  p_shechem: { ch: 1, obj: '발굽 자국을 따라 형들의 흔적 찾기', list: () => [],
    enter(S, G, re) {
      S.q.tut = null;
      if (G.npc('prLamb')?.follow) G.removeNPC('prLamb');
      if (!re) {
        G.CAM.arrival = 4.2;
        G.UI.arrive('세겜', '형들이 떠난 들판 · 창세기 37:14');
      }
    },
    target(S, G) {
      if (PR(S).trav === 2 || G.dist(...SPOTS.clue1) < 10) return 'spot:clue1';
      let near = 0; SHECHEM_TRACK.forEach((point, i) => { if (G.dist(...point) < G.dist(...SHECHEM_TRACK[near])) near = i; }); /* v46 the arrow leads along the hoof prints, one stretch at a time */
      if (G.dist(...SHECHEM_TRACK[near]) < 9) near++;
      if (near >= SHECHEM_TRACK.length) return 'spot:clue1';
      const [x, z] = SHECHEM_TRACK[near];
      return { x, z };
    },
    focusTarget: () => ({ x: SPOTS.clue1[0], z: SPOTS.clue1[1] }),
    check: S => (S.q.clues || 0) >= 1,
    done(S, G, next) { G.npcShow('man', true); next(); }, next: 'p_man' },
  p_man: { ch: 1, obj: '들판의 어떤 사람과 이야기하기', target: 'npc:man',
    talk: { man(S, G) { if (S.q.prWalkDone) return false;
      say([T('어떤 사람이 그를 만난즉, 그가 들에서 방황하는지라.', '창세기 37:15'), N('man', '네가 무엇을 찾느냐?', '창세기 37:15'),
        J('내가 나의 형들을 찾으오니, 청컨대 그들의 양 치는 곳을 내게 가르치소서…', '창세기 37:16'),
        N('man', '그들이 여기서 떠났느니라. 내가 그들의 말을 들으니 「도단으로 가자」 하더라.', '창세기 37:17'),
        T('요셉이 그 형들의 뒤를 따라가서 도단에서 그들을 만나니라. 도단은 북쪽 골짜기 너머예요.', '창세기 37:17')], () => { S.q.prWalkDone = 1; GG.UI.quest(); G.npcWalk('man', 214, -30, () => G.npcShow('man', false), 1.5); G.checkStep(); }); } },
    check: S => !!S.q.prWalkDone, next: 'p_dothan' },
  p_dothan: { ch: 1, obj: S => { const q = PR(S); return !q.gorge ? '도단으로 · 바위 골짜기 지나기' : '언덕 너머 도단 평원으로'; },
    target: S => !PR(S).gorge ? { x: SPOTS.gorge[0] + 1, z: SPOTS.gorge[1] - 8 } : 'spot:dothanView',
    talk: { prDotW1(S, G) { const q = PR(S); if (q.dwell) { say([N('prDotW1', S.flags.metBro ? '물은 넉넉해요. 언제든 들러요.' : '저 아래 들판이에요. 조심해서 가요.')]); return; }
      if (S.flags.metBro) { say([N('prDotW1', '물 좀 드시겠어요? 먼 데서 오신 것 같은데.'), N('prDotW2', '그 옷 진짜 예뻐요!', '', 'happy')], () => { S.water = S.jarMax || 12; q.dwell = 1; GG.UI.quest(); }); return; }
      say([N('prDotW1', '물 좀 드시겠어요? 먼 데서 오신 것 같은데.'), J('내가 나의 형들을 찾으오니…', '창세기 37:16'),
        N('prDotW1', '아, 열 명쯤 되는 형제들 말이지요? 어제 이 우물에서 양을 먹이고 저 아래 들판에 장막을 쳤어요.'),
        N('prDotW2', '그 옷 진짜 예뻐요!', '', 'happy')], () => { S.water = S.jarMax || 12; q.dwell = 1; GG.UI.quest(); }); } },
    check: (S, G) => { const q = PR(S); if (!q.gorge && G.P.z < SPOTS.gorge[1] - 6) { q.gorge = 1; GG.UI.quest(); } return !!q.gorge && G.P.z < -98; }, /* (the well women are on the way; speaking to them is up to you) */
    done(S, G, next) { cinPlot(S, G, next); }, next: 'p_approach' }
};
/* the walk with the man: he leads to the northern rise and waits when Joseph falls behind */
const MAN_PATH = [[186, -20], [184, -32], [181, -42], [178, -48]];
function manWalk(S, dt) { const G = Gm(), n = G.npc('man'); if (!n || !S.q.prWalk || S.q.prWalkDone || GG.UI.busy()) return; const i = S.q.prWalkI | 0, d = G.dist(n.x, n.z);
  if (d > 7) { if (n.walk) n.walk = null; n.face = Math.atan2(G.P.x - n.x, G.P.z - n.z); S.q.prWaitT = (S.q.prWaitT || 0) + dt; if (S.q.prWaitT > 5) { S.q.prWaitT = 0; GG.Life.bubble('man', '이쪽일세, 젊은이!', 2.6); } return; }
  if (!n.walk) { if (i >= MAN_PATH.length) { S.q.prWalkDone = 1; say([N('man', '여기서부터는 길이 하나일세. 저 골짜기를 지나면 도단이네.'), N('man', '하나님이 자네 걸음을 지키시기를… 아니, 자네 아버지의 하나님이라고 했던가. 잘 가게.', '', 'tender'), J('고맙습니다! 평안히 가세요!', '', 'happy')], () => { G.npcWalk('man', 214, -30, () => G.npcShow('man', false), 1.5); G.checkStep(); }); return; }
    const [x, z] = MAN_PATH[i]; G.npcWalk('man', x, z, () => { S.q.prWalkI = i + 1; }, 1.4); if (i === 1) GG.Life.bubble('man', '도단 우물은 물맛이 좋다네.', 3); } }
/* the second day's view of the Shechem valley at dusk */
function viewShechem(S, G) { const p = G.P, x = SPOTS.shechemView[0], z = SPOTS.shechemView[1], h = hAt(x, z); if (G.hour() < 18.2) S.time = GG.Game.clockTo(S, 18.3, 0);
  cine([{ cam: [x - 1.5, h + 2.4, z + 2], cam2: [x - 1, h + 2.6, z + 1.2], look: [188, hAt(188, -12) + 4, -12], dur: 6, t: '해 질 녘, 언덕 위에서 두 산 사이로 펼쳐진 세겜 골짜기가 보였습니다. 들판 어귀에 큰 상수리나무 한 그루가 서 있었습니다.', music: 'j_night' }],
    () => { PR(S).view2 = 1; G.checkStep(); }); }
/* hooks: cooking, eating and sleeping by the fire on the Shechem night; the lost wander; the walk */
setTimeout(() => { if (GG.Hearth && GG.Hearth.done) GG.Hearth.done.push(() => { try { const S = Gm().S(); if (S && S.step === 'p_micah' && S.q.camp1Lit && !PR(S).cooked1) { PR(S).cooked1 = 1; GG.UI.quest(); setTimeout(() => GG.UI.toast('다 익었어요 · 「가방」에서 먹어요'), 600); } } catch (e) { } }); }, 0);
{ const e0 = GG.Game.eat; if (e0) GG.Game.eat = function () { const r = e0.apply(this, arguments); try { const S = Gm().S(); if (S && S.step === 'p_micah' && PR(S).cooked1 && !PR(S).ate1) { PR(S).ate1 = 1; GG.UI.quest(); setTimeout(() => say([T('배가 든든해졌어요. 이제 같은 불가에서 자요.')]), 800); } } catch (e) { } return r; }; }
/* sleeping by the fire on the Shechem night is the story's own night (the stars, the dream remembered) */
GG.storyNight = S => !!S && (S.step === 'p_micah' || S.step === 'p_night') && S.time % 24 >= 17.5; /* v18.78 the first two nights on the road: 「불가에서 자기」 even at dusk (not a nap that never ends the night) */
GG.prFireSleep = function (S) { if (!S) return false; const q = PR(S), f = (S.flags.ex && S.flags.ex.stars) || {};
  if (S.step === 'p_micah') { if (!q.cooked1 || !q.ate1) { GG.UI.toast(!q.cooked1 ? '자기 전에 이 불에 먹을 것을 지어요 · 「활동하기」 → 「요리하기」' : '먼저 만든 음식을 먹어요 (가방)'); return true; } return false; } /* v18.78 the first night: one fire, all of it */
  if (S.step !== 'p_night') return false;
  if (!S.q.oakLit) { GG.UI.toast('먼저 불을 피워요'); return true; }
  if (!f.eleven) { GG.UI.status('firstStars','잠들기 전에 하늘을 봐요','✦ 별자리 단추'); return true; }
  cinNight(S, Gm()); return true; };
PRO_STEPS.p_night.check = S => false;
PRO_STEPS.p_road.talk = Object.assign({}, MICAH_TALK, PRO_STEPS.p_road.talk); /* Micah can be met on the road */
/* v46 whichever way he comes to the plain of Dothan, his brothers are there: the man in the field need not have been met */
let dotT = 0;
function dothanAnyWay(S, G) { if (!between(S, 'p_wake', 'p_man') || GG.Cine.on || GG.UI.busy() || G.cineOn || (dotT = (dotT + 1) % 20)) return; const p = G.P; if (p.x > 1000 || Math.hypot(p.x - SPOTS.dothanCamp[0], p.z - SPOTS.dothanCamp[1]) > 50 || p.z > -99) return;
  if (S.step === 'p_wake') { S.flags.metBro = 1; if (!S.q.dotEarly) { S.q.dotEarly = 1; GG.UI.toast('형들이 보여요 · 먼저 아버지 야곱의 말씀을 들어야 해요'); } return; }
  S.flags.metBro = 1; const q = PR(S); q.rescue = q.rescue === 'search' || q.rescue === 'fight' ? null : q.rescue; q.gorge = 1; S.q.prWalkDone = 1; G.npcShow('man', false);
  G.go('p_dothan'); } /* he has found them himself: nobody needs to tell him where they are */
function proTick(dt, S) { if (!S) return; try { if (S.step === 'p_shechem' && S.q.prLost) { const p = Gm().P; if (p.spd > 0.6) PR(S).lostT = (PR(S).lostT || 0) + dt; } if ((S.step === 'p_road' || S.step === 'p_micah') && PR(S).mi === 5.5) { PR(S).jT = (PR(S).jT || 0) - dt; if (PR(S).jT <= 0) { PR(S).jT = 0.5; micahJackals(S); } } } catch (e) { console.error('prologue', e); } }
/* put the new steps in order: the old p_wake … p_approach keys are kept (old saves land in them), p_micah and p_road2 slot in after p_road */
{ const keys = Object.keys(steps), at = keys.indexOf('p_road'); const rest = keys.slice(at + 1).map(k => [k, steps[k]]); for (const [k] of rest) delete steps[k];
  for (const k of ['p_wake', 'p_provision', 'p_road']) steps[k] = Object.assign({}, steps[k], PRO_STEPS[k]);
  steps.p_provision.talk = Object.assign({}, steps.p_provision.talk, { benjamin: () => false }); /* v18.73 Benjamin's made-up farewell (「약속!」 · the stone) is gone: he is quiet like everyone of the Bible (js/quiet.js) */
  steps.p_micah = PRO_STEPS.p_micah; steps.p_road2 = PRO_STEPS.p_road2;
  for (const [k, v] of rest) steps[k] = PRO_STEPS[k] ? Object.assign({}, v, PRO_STEPS[k]) : v;
  ORDER = Object.keys(steps); }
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

// ------------------------------------------------------------------ hands-on things (one menu entry per spot)
GG.Game.CTX.push(function (S) { const G = Gm(), p = G.P; if (!S || G.cineOn || GG.UI.busy() || p.ride) return null; const st = S.step; if (!/^c2_/.test(st)) return null; const c = C2(S), out = [];
  const at = (x, z, r, o) => { const d = Math.hypot(x - p.x, z - p.z); if (d < (r || 2.4)) out.push(Object.assign({ d: d - 0.8, x, z, y: 1, noMagnet: true, story: true }, o)); };
  if (st === 'c2_supper') {
    if (!c.ate) at(-44, 52, 3.4, { label: '보리빵과 양파 받아 먹기', key: 'c2Eat', use: () => {
      if (c.ate || S.step !== 'c2_supper') return;
      c.ate = 1; c.sd0 = S.day;
      p.emote = { k: 'eat', t: 0, dur: 2 };
      G.sfx('eat'); GG.UI.quest(); G.save(true);
      say([T('종들이 둘러앉아 보리빵과 양파를 나눠 먹었습니다. 요셉에게도 한 조각이 돌아왔어요.'), T('숙소 짚자리에서 자요.')]);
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
  if (c.dd === 0) narr([{ kick: '보디발의 집', title: '새벽부터 저녁까지', t: '아직 어두운 새벽, 종들의 하루가 시작됩니다. 마당을 쓸고, 자루를 나르고, 빵을 구워요. 아메니가 곁에서 함께해요.', ref: '' }], am); else am(); }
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
// =================================================================== v18.70 3장 다시 짜기 · 「왕의 옥」 (e_ch3.js · 설계표_3장_v18_70.md)
/* 창 39:20 – 41:13. 늙은 죄수 파네브가 옥의 아메니가 되고, 간수장 호르는 차갑다가 요셉을 믿게 돼요.
   ① 첫날 밤: 차꼬 · 감방 살피기 · 벽 너머 네헤시 · 달빛 기도 · 짚자리 잠(시 105:18–19)
   ② 옥의 하루: 점호 · 물 넷(지금) · 보리죽(먹기/남기기) · 늙은 죄수(지금) → 밤샘 세 번 → 쪽잠 → 차꼬를 풀다(39:21 · 「나는 호르다」)
   ③ 옥의 총무: 파네브의 가르침 · 열쇠와 명부(애굽 숫자) · 떡 넷(지금) · 싸움(지금) · 케티와 메루의 짚 갈기 · 네헤시 배웅 → 39:23
   ④ 두 관원장: 문지기 수군거림 · 네헤시 감방 준비(짚 · 물 항아리 · 등잔) → 보디발(지금) → 잔 닦기 · 섬기기(지금)
   ⑤ 여러 날(40:4): 아침 물 · 낮 떡 · 저녁 등잔 → 밤 순찰(40:5)   ⑥ 두 꿈(지금 · 「음성」 대신 기도와 깨달음)
   ⑦ 사흘: 「기억해 주세요」 · 떡 굽는 관원장 곁에 앉기 · 기도 → 바로의 생일(지금)
   ⑧ 잊힌 두 해: 철마다 문소리 하나와 겹치지 않는 일 둘셋 → 바로의 꿈(지금) */
const C3 = S => S.q.c3 || (S.q.c3 = { look: {}, w: {} });
const BED3 = [-20.2, -8.6], WIN3 = [-18.4, -8.2], GATE3 = [-30, 11.4], STRAW3 = [-43.2, 6.4], PATCH3 = [-38.5, 3.2], JARS3 = [-42.6, 11.2], LAMP3 = [-21.6, 5.6];
const bars3 = i => [CELL[i][0], -4.3]; /* where he stands at a cell's bars */
const LOOKS3 = [['straw', -20.2, -8.3, '짚 한 줌', [T('젖은 짚 한 줌. 이것이 잠자리였습니다.')]], ['bowl', -17.2, -6.6, '깨진 물그릇', [T('이가 빠진 물그릇에 물이 조금 남아 있었습니다.')]],
  ['win', -18, -9, '벽의 작은 창', [T('손바닥만 한 창으로 달빛이 들어왔습니다. 헤브론에서 보던 그 달이었습니다.')]], ['marks', -21, -6.8, '벽에 남은 금', [T('벽에 누군가 새긴 금이 있었습니다. 먼저 이곳을 지나간 사람의 날들이었습니다.')]]];
/* the prison's own sleep: from the straw, the eye goes to the little window; the hours run on (a nap: three hours, no new day) */
function prisonSleep(text, nap, after) { const G = Gm(), S = G.S(), p = G.P, h = hAt(BED3[0], BED3[1]), t0 = S.time, t1 = nap ? t0 + 3 : Math.max(t0, 29.3);
  G.teleport(BED3[0], BED3[1] + 0.5, Math.PI); p.emote = { k: 'lie', t: 0, dur: 0 };
  cine([{ cam: [-19.2, h + 0.7, -6.9], cam2: [-19.0, h + 0.8, -7.1], look: [-18, h + 2, -9.8], look2: [-18, h + 2.1, -9.8], dur: 7, t: text, each: tt => { S.time = t0 + (t1 - t0) * Math.min(1, tt / 6.5); }, fadeOut: 1.2 }],
    () => { S.time = Math.max(S.time, t1); if (p.emote && p.emote.k === 'lie') p.emote = null; if (nap) { GG.UI.quest(); after && after(); G.checkStep(); return; } G.sleep(); setTimeout(() => { after && after(); G.checkStep(); }, 1300); }, { cut: true }); }
const toTime = (S, h, then) => fade(() => { if (S.time >= h) S.day += 1; S.time = h; }, () => { GG.UI.quest(); then && then(); }); /* S.time is the hour of S.day (it runs past 24 until the next sleep) */
/* an NPC walks ahead along a path and waits for him (Nehesi to the gate, Paneb to the gate) */
let ESC3 = null; const ESCW = { oldP: ['요셉, 이리 오너라.', '천천히 오렴.', '여기서 기다리마.'], prisD: ['요셉, 이쪽이에요!', '천천히 와도 돼요.', '여기서 기다릴게요.'] }; /* v58v the one call came every 5 s in the same words: now other words between, and longer and longer pauses */
function escort(id, path, after, sp, call) { ESC3 = { id, path: path.slice(), after, wt: 0, nc: 0, sp: sp || 1.3, call: call || '요셉, 이쪽이에요!' }; }
function escTick(dt) { const e = ESC3; if (!e || GG.UI.busy() || GG.Cine.on) return; const G = Gm(), n = G.npc(e.id); if (!n) { ESC3 = null; return; }
  if (e.pause > 0) { e.pause -= dt; return; } if (n.walk) return; const d = G.dist(n.x, n.z);
  if (d > 7) { e.wt += dt; if (e.wt > (e.nc ? 9 + Math.min(4, e.nc) * 4 : 5)) { e.wt = 0; GG.Life.bubble(e.id, ESCW[e.id] ? ESCW[e.id][e.nc % 3] : e.call, 2.4); e.nc++; } return; } e.wt = 0;
  const q = e.path.shift(); if (!q) { const a = e.after; ESC3 = null; a && a(); return; } G.npcWalk(e.id, q[0], q[1], () => { if (q[2]) e.pause = q[2]; if (q[3]) GG.Life.bubble(e.id, q[3], 3); }, e.sp); }

// ------------------------------------------------------------------ hands-on things
GG.Game.CTX.push(function (S) { const G = Gm(), p = G.P; if (!S || G.cineOn || GG.UI.busy() || !/^c3_/.test(S.step)) return null; const st = S.step, c = C3(S), out = [];
  const at = (x, z, r, o) => { const d = Math.hypot(x - p.x, z - p.z); if (d < (r || 2.4)) out.push(Object.assign({ d: d - 0.8, x, z, y: 1, noMagnet: true, story: true }, o)); };
  const bed = (label, text, nap, after) => at(BED3[0], BED3[1], 1.6, { label, key: 'c3Bed', use: () => prisonSleep(text, nap, after) });
  if (st === 'c3_charge') { if (fed3(S) && !qd(S, 'fight')) at(FIGHT3.mid[0], FIGHT3.mid[1], 2.6, { label: '다툼 말리기', key: 'c3Fight', use: () => fight(S, G) }); }
  if (st === 'c3_days') { const D = DAYS3[c.d3 || 0], [bx, bz] = bars3(3);
    if (D && !c.d3done) at(bx, bz, 2.4, { label: D.t, key: 'c3Day', use: () => { act('pick', 0.7); say(D.lines, () => { c.d3done = 1; GG.UI.quest(); if ((c.d3 || 0) === 2) toTime(S, 23.5, () => say([T('한밤중이 되었어요. 등잔을 들고 감방을 둘러봐요.')])); }); } });
    if (c.d3done && (c.d3 || 0) === 2 && !c.patrol) at(bx, bz, 2.4, { label: '등잔 들고 밤 순찰 · 관원장들의 감방 살피기', key: 'c3Pat', use: () => say([T('한밤중, 요셉은 등잔을 들고 감방을 돌았습니다.'), T('두 관원장이 끙끙 앓는 소리를 내며 뒤척이고 있었습니다.'), T('옥에 갇힌 애굽 왕의 술 맡은 자와 떡 굽는 자 두 사람이 하룻밤에 꿈을 꾸니, 각기 몽조가 다르더라.', '창세기 40:5')], () => { c.patrol = 1; GG.UI.quest(); }) });
    if (c.d3done && ((c.d3 || 0) < 2 || c.patrol)) bed('짚자리에서 자기', ['하루가 저물었습니다. 창으로 별 하나가 지나갔습니다.', '옥 안이 조용해졌습니다. 요셉도 짚자리에 누웠습니다.', '그 밤, 두 사람의 꿈 이야기는 아직 아무도 몰랐습니다.'][c.d3 || 0], false); }
  if (st === 'c3_three') { const [bx, bz] = bars3(3);
    if (c.rem && !c.sit) at(bx + 1.1, bz, 2, { label: '떡 굽는 관원장 곁에 앉아 있기', key: 'c3Sit', use: () => { p.emote = { k: 'sitg', t: 0, dur: 5 }; say([T('관원장은 죽도 먹지 않고 벽만 바라보았습니다. 요셉은 아무 말 없이 창살 곁에 앉아 있었습니다.'), N('baker', '…자네는 끝까지 듣기 좋은 말을 하지 않는군.', '', 'weary'), J('…곁에 있을게요, 나리.', '', 'tender'), T('요셉은 거짓 위로를 하지 않았습니다. 다만 해가 지도록 곁을 떠나지 않았습니다.')], () => { c.sit = 1; toTime(S, 20.5); }); } });
    if (c.sit && !c.pray3) at(WIN3[0], WIN3[1], 1.8, { label: '창가에서 두 관원장을 위해 기도하기', key: 'c3Pr3', use: () => { cpose('kneelPray', 4); say([J('하나님, 술 맡은 관원장이 저를 잊지 않게 해 주세요.', '', 'pray'), J('그리고 떡 굽는 관원장의 남은 밤을… 불쌍히 여겨 주세요.', '', 'pray')], () => { cpose(null); c.pray3 = 1; c.t3At = S.day; GG.UI.quest(); }); } });
    if (c.pray3) bed('짚자리에서 자기', '사흘째 아침이 밝아 오고 있었습니다.', false); }
  if (st === 'c3_wait') waitCtx(S, c, at, bed);
  return out.length ? out : null; });
const prepDone3 = c => !!(c.prep && c.prep.straw && c.prep.jar && c.prep.lamp);
function carry3(c, k) { const G = Gm(); c.carry = k; act('pick', 0.7); if (k === 'straw') { G.P.carry = 'basket'; G.P.carryArms = false; } G.sfx('gather'); GG.UI.quest(); GG.UI.toast('네헤시가 있던 빈 감방으로 가져가요'); }
function cinOfficers3(S, G) { C3(S).offIn = 1; GG.UI.quest(); cinOfficers(S, G); }
function vigil(S, c) { const v = c.vig || 0, G = Gm(); act('gather', 1.2);
  const L = [[T('이마가 불덩이 같았습니다. 요셉은 젖은 천으로 이마를 닦고 또 닦았습니다.'), N('oldP', '…어머니…', '', 'weary')], [T('새벽 전, 늙은 죄수가 목이 마르다고 신음했습니다. 요셉은 물을 조금씩 떠 넣어 주었습니다.'), N('oldP', '…고맙다…', '', 'weary')],
    [T('동틀 녘, 바람이 차가워졌습니다. 요셉은 자기 짚 거적을 가져와 늙은 죄수에게 덮어 주었습니다.'), T('…열이 내렸습니다. 늙은 죄수가 고르게 숨을 쉬기 시작했습니다.'), T('요셉도 몹시 지쳤어요. 짚자리에서 잠깐 눈을 붙여요.')]][v];
  say(L, () => { c.vig = v + 1; GG.UI.quest(); if (v === 0) fade(() => { S.time = Math.max(S.time, 25.6); }, () => GG.UI.toast('밤이 깊었어요')); if (v === 1) fade(() => { S.time = Math.max(S.time, 28.9); }, () => GG.UI.toast('동이 터 와요')); if (v === 2) { S.day += 1; S.time = 5.4; } }); }
const DAYS3 = [
  { t: '아침 · 술 맡은 관원장에게 물 드리기', h: 8, lines: [T('아침마다 요셉은 두 관원장에게 물을 날랐습니다.')] },
  { t: '낮 · 떡 굽는 관원장에게 떡 드리기', h: 12.5, lines: [T('낮에는 떡을 날랐습니다.')] },
  { t: '저녁 · 두 관원장에게 등잔 밝혀 드리기', h: 19, lines: [T('저녁에는 감방에 등잔을 밝혔습니다.', '창세기 40:4')] }];

// ------------------------------------------------------------------ ⑧ the forgotten two years: each season one door and two or three things that are not the same
function waitCtx(S, c, at, bed) { const G = Gm(), p = G.P, w = S.q.wait || 0, W = c.w;
  if (w <= 2 && W['rang' + w] && !W['door' + w]) at(GATE3[0], GATE3[1], 3, { label: '옥 문 · 누가 왔는지 보기', key: 'c3Door', use: () => door3(S, c, w) });
  if (w === 0) { const [x, z] = bars3(3); if (W.door0 && W.tahu && !W.bail) at(x, z, 2.4, { label: '감방 바닥 물 퍼내고 타후의 젖은 짚 갈아 주기', key: 'c3Bail', use: () => GG.UI.minigame('count', { title: '물 퍼내기', hint: '나일 강이 불어 감방 바닥까지 물이 스며들었어요. 바가지로 퍼내요.', need: 6, btn: '퍼내기', onPress: () => G.sfx('splash', { vol: 0.4 }) }, ok => { if (!ok) return;
      say([N('youngP', '형, 물이 발목까지 왔었어요!', '', 'fear'), T('물을 퍼내고, 타후의 젖은 짚을 마른 짚으로 갈아 주었어요.')], () => { W.bail = 1; toTime(S, 19.5, () => GG.UI.toast('저녁이 되었어요 · 타후에게 이야기를 들려줘요')); }); }) });
    if (W.bail) bed('짚자리에서 자기', '나일 강물이 불어나는 소리가 밤새 들려왔습니다.', false, () => waitNext(S, G)); }
  if (w === 1) { if (W.door1 && !W.patch) at(PATCH3[0], PATCH3[1], 2.6, { label: '파네브와 마당 한쪽에 채소밭 일구기', key: 'c3Patch', use: () => GG.UI.minigame('count', { title: '흙 일구기', hint: '돌을 골라내고 흙을 부드럽게 일궈요. 파네브가 씨앗을 넣어요.', need: 6, btn: '일구기', onPress: () => G.sfx('dig') }, ok => { if (!ok) return;
      say([N('oldP', '앓는 사람에게는 푸성귀 국이 약이지. 내가 나가도 이 밭은 남겠구나.', '', 'tender'), N('oldP', '오늘 내가 나간다, 얘야. 해가 기울면 간수장이 문을 열어 준다더구나.', '', 'tender')], () => { W.patch = 1; toTime(S, 16); }); }) });
    if (W.patch && !W.going) bed('짚자리에서 자기', W.gone ? '파네브가 누웠던 자리가 비어 있었습니다.' : '해가 졌습니다. 옥 안이 조용해졌습니다.', false, () => { if (!W.gone) { W.gone = 1; S.q.oldGone = 1; } waitNext(S, G); }); } }
function door3(S, c, w) { const G = Gm(); c.w['door' + w] = 1; GG.UI.quest();
  if (w === 0) say([T('요셉은 옥 문 쪽으로 달려갔습니다.'), N('pg1', '떡 수레다. 비켜라.', '', 'cold'), T('그 뒤로 어린 죄수의 울음소리가 들려왔어요.')]);
  if (w === 1) say([T('문소리가 났습니다. 요셉은 이번에는 달려가지 않고 걸어갔습니다.'), N('pg2', '물장수다. 물 항아리 받아라.'), T('마당 한쪽에서 파네브가 손짓했어요.')]);
  if (w === 2) say([T('문소리가 났습니다. 이번에는 사람이 많았습니다.'), N('pg1', '세금을 못 낸 농부들이다. 명부에 적어라.', '', 'cold'),
    { n: '', t: '「농부 열둘」. 명부에 어떻게 쓸까요?', choices: [{ t: '뒤꿈치뼈 하나, 막대 둘', ok: true }, { t: '막대 열둘', ok: false, fb: '열은 뒤꿈치뼈 하나로 써요. 서기관 이피가 가르쳐 준 대로요.' }, { t: '감긴 밧줄 하나, 막대 둘', ok: false, fb: '감긴 밧줄은 백이에요.' }] },
    T('농부들은 거둔 곡식을 다 바치고도 세금을 채우지 못했다고 했습니다. 요셉은 감방을 나누고 마른 짚을 깔아 주었습니다.')], () => toTime(S, 19, () => GG.UI.toast('밤이 되었어요 · 감방 벽에 지난 날들을 새겨요'))); }
/* the seasons' objectives and lists (the old WAIT · four parts) */
WAIT[0] = { obj: S => { const W = C3(S).w; return !W.door0 ? '문소리 · 누가 왔을까' : !W.tahu ? '새로 들어온 어린 죄수 달래기' : !W.bail ? '감방 물 퍼내기' : '짚자리에서 자기'; },
  list: S => { const W = C3(S).w; return [{ t: '문소리', ok: !!W.door0 }, { t: '어린 죄수 타후', ok: !!W.tahu }, { t: '물 퍼내기 · 짚 갈기', ok: !!W.bail }]; },
  target: S => { const W = C3(S).w; return !W.door0 ? { x: GATE3[0], z: GATE3[1] } : !W.tahu ? 'npc:youngP' : !W.bail ? { x: bars3(3)[0], z: bars3(3)[1] } : { x: BED3[0], z: BED3[1] }; } };
WAIT[1] = { obj: S => { const W = C3(S).w; return !W.door1 ? '문소리 · 누가 왔을까' : !W.patch ? '파네브와 채소밭 일구기' : '짚자리에서 자기 (파네브 배웅은 곁이야기)'; },
  list: S => { const W = C3(S).w; return [{ t: '문소리', ok: !!W.door1 }, { t: '채소밭', ok: !!W.patch }, { t: '곁이야기 · 파네브 배웅', ok: !!W.gone }]; },
  target: S => { const W = C3(S).w; return !W.door1 ? { x: GATE3[0], z: GATE3[1] } : !W.patch ? { x: PATCH3[0], z: PATCH3[1] } : { x: BED3[0], z: BED3[1] }; } };
WAIT[2] = { obj: S => { const W = C3(S).w; return !W.door2 ? '문소리 · 누가 왔을까' : S.q.wReady ? '창가에서 기도하기' : '벽에 지난 날들을 새기기'; },
  list: S => { const W = C3(S).w; return [{ t: '새 죄수를 명부에', ok: !!W.door2 }, { t: '벽의 금', ok: !!S.q.wReady }]; },
  target: S => { const W = C3(S).w; return !W.door2 ? { x: GATE3[0], z: GATE3[1] } : S.q.wReady ? { x: PRAY[0], z: PRAY[1] } : { x: -20.4, z: -6.4 }; } };
SEASON[3].t = '술 맡은 관원장이 떠난 지 만 이 년이 지났습니다. 그 밤도 요셉은 옥에 있었습니다.';
steps.c3_wait.talk.keeper = () => false;
SEASON[1].t = '들판에 씨를 뿌리는 철이 왔습니다. 옥 밖에서는 농부들의 노랫소리가 들렸습니다. 오늘은 파네브가 풀려나는 날입니다.';
SEASON[2].t = '거두는 철. 한 해가 지나고 또 한 해가 흘렀습니다. 세금을 채우지 못한 농부들이 옥으로 끌려오는 철이기도 했습니다.';
function waitSetup(S, G, re) { S.q.wait = S.q.wait || 0; if (S.q.wait === 0) S.q.youngIn = 1; if (!re) { if (S.q.wait === 0) { S.day += 20; S.time = 8.5; } narr([SEASON[S.q.wait]]); } }
{ const sc = specials.find(q => q.id === 'scratch'); if (sc) { const on0 = sc.on; sc.on = S => on0(S) && !!C3(S).w.door2; } }
{ const sp = specials.find(q => q.id === 'prayWin'); if (sp) sp.on = S => (S.step === 'c3_cell' && !C3(S).prayed) || (S.step === 'c3_wait' && !!S.q.wReady); }
{ const T0 = steps.c3_wait.talk, y0 = T0.youngP, o0 = T0.oldP;
  T0.youngP = function (S, G) { const W = C3(S).w; if ((S.q.wait || 0) !== 0) return false;
    if (!W.door0) { say([N('youngP', '…엄마…', '', 'cry')]); return; }
    if (!W.tahu) { W._tahu = 1; /* the old talk ends with waitNext(): here it only marks Tahu */ return y0.call(this, S, G); }
    if (false) { say([J('타후, 이야기 하나 해 줄까? 우리 아버지 야곱이 젊을 때, 집을 떠나 혼자 광야에서 돌을 베고 잤대.', '', 'tender'),
      J('그 밤에 꿈을 꾸셨어. 땅에서 하늘까지 닿는 사닥다리가 있고, 그 위로 하나님의 사자들이 오르락내리락했대.', '창세기 28:12'), J('그리고 하나님이 말씀하셨대. 「내가 너와 함께 있어 네가 어디로 가든지 너를 지키며…」', '창세기 28:15', 'calm'),
      N('youngP', '…그 사닥다리가 이 옥에도 닿아요?', ''), J('응. 나는 그렇게 믿어.', '', 'calm'), T('타후는 창살에 기대어 잠이 들었습니다.')], () => { W.story = 1; GG.UI.quest(); }); return; }
    return false; };
  T0.oldP = function (S, G) { const W = C3(S).w; if ((S.q.wait || 0) !== 1 || !W.patch || W.gone || W.going) return false; W._pan = 1; return o0.call(this, S, G); }; }
/* the old talks of Tahu and Paneb end with waitNext(): in these seasons the talk only marks its part, the season ends at the straw bed */
function waitNextGate(S, G) { const W = C3(S).w; if (W._tahu) { W._tahu = 0; W.tahu = 1; GG.UI.quest(); return true; }
  if (W._pan) { W._pan = 0; W.going = 1; GG.UI.quest(); escort('oldP', [[-34, 6.4], [GATE3[0], GATE3[1] + 0.8, 1.4, '…잘 있거라, 요셉.'], [-30, 17.5]], () => { G.npcShow('oldP', false); S.q.oldGone = 1; W.gone = 1; W.going = 0; GG.UI.quest(); say([T('파네브는 웃으며 옥 문을 나섰습니다. 문이 닫히고, 마당이 조용해졌습니다.')], () => toTime(S, 19.5)); }); return true; }
  return false; }
/* v59 창 40:23 → the two forgotten years are lived first (free time f_years: the night ends, a morning like any other) → its last evening → Pharaoh's night (41:1), seen once.
   (It used to play here AND again from the free time's own end.) Without free time the story goes straight on. */
function yearsBegin(S, G) { if (!(GG.Mission && !GG.Mission.bypass && steps.f_years)) { cinPharaohDream(S, G); return; }
  fade(() => { S.day++; S.time = 6.8; cpose(null); G.teleport(-19.2, -3.4, 0); }, () => { S.flags.yearsFirst = 1; G.go('f_years'); }); }
/* the old waitNext (e_cine2.js), with the gate in front: a later declaration of the same name wins in the whole episode */
function waitNext(S, G) { if (waitNextGate(S, G)) return;
  S.q.wait = (S.q.wait || 0) + 1; G.UI.quest();
  if (S.q.wait >= 4) { yearsBegin(S, G); return; }
  if (S.q.wait === 3) { fade(() => { S.day += 60; S.time = 20.4; }, () => narr([SEASON[3]], () => { S.q.wait = 4; yearsBegin(S, G); })); return; } /* (v18.72 the jailer's night talk was not in Scripture: two full years, then Pharaoh's dream) */
  fade(() => { S.day += 60; S.time = GG.Game.clockTo(S, (S.q.wait === 3 ? 20.4 : 8.5), S.q.wait !== 3); if (S.q.wait === 2) S.q.oldGone = 1; }, () => narr([SEASON[S.q.wait]], () => G.UI.quest()));
}

// ------------------------------------------------------------------ the steps
/* ① the first night */
Object.assign(steps.c3_cell, {
  obj: '창가에서 기도하기', list: () => [], target: { x: WIN3[0], z: WIN3[1] },
  enter(S, G) { stage(S, G); S.q.cellLock = 1; S.q.chain = 1; G.setOutfit('josephFettered'); },
  check: S => !!C3(S).prayed,
  done(S, G, next) { S.q.cellLock = 0; S.q.chain = 0; S.day++; S.time = 7; next(); },
  next: 'c3_keeper'
});
/* the moonlight prayer: the first night now ends at the straw bed (the old one went on to the morning) */
function windowPray(S, G) {
  const h = hAt(PRAY[0], PRAY[1]);
  if (S.step === 'c3_cell') {
    cine([
      { fn: () => { G.teleport(PRAY[0], PRAY[1] + 0.2, Math.PI); cpose('kneelPray', 0, true); RT.grace = 0; }, cam: [-16.9, h + 1.25, -6.2], look: [-18.4, h + 1.0, -8.6], dur: 6, t: '요셉은 창으로 드는 달빛 아래 무릎을 꿇고 하나님을 불렀습니다.', music: 'j_prison' },
      { cam: [-18.6, h + 0.5, -6.4], cam2: [-18.5, h + 0.7, -6.8], look: [-18.4, h + 2.6, -9.6], look2: [-18.4, h + 1.4, -8.4], dur: 8, music: 'j_hope', each: t => { RT.grace = Math.min(1, t / 6); }, t: '창으로 든 달빛이 요셉의 얼굴을 비추었습니다. 그 밤, 요셉은 혼자가 아니었습니다.' },
    ], () => { cpose(null); RT.grace = 0; C3(S).prayed = 1; GG.UI.quest(); G.checkStep(); });
  } else {
    cine([
      { fn: () => { G.teleport(PRAY[0], PRAY[1] + 0.2, Math.PI); cpose('kneelPray', 0, true); RT.grace = 0; }, cam: [-16.9, h + 1.25, -6.2], look: [-18.4, h + 1.0, -8.6], dur: 6.5, t: '술 맡은 관원장이 떠난 지 두 해가 다 되어 갔습니다. 요셉은 그날 밤도 창가에 무릎을 꿇었습니다.' },
      { cam: [-18.6, h + 0.5, -6.4], look: [-18.4, h + 2.6, -9.6], dur: 8, each: t => { RT.grace = Math.min(0.7, t / 8); }, t: '술 맡은 관원장이 요셉을 기억지 않고 잊었더라.', ref: '창세기 40:23' },
    ], () => { cpose(null); RT.grace = 0; S.q.wReady = 0; waitNext(S, G); });
  }
}
Object.assign(steps.c3_keeper, {
  obj: '간수장에게 가기', list: () => [], target: 'npc:keeper',
  enter(S, G) { stage(S, G); S.q.cellLock = 0; S.q.chain = 0; },
  talk: { keeper(S, G) {
    say([T('여호와께서 요셉과 함께하시고 그에게 인자를 더하사 전옥에게 은혜를 받게 하시매', '창세기 39:21'),
      T('전옥이 옥중 죄수를 다 요셉의 손에 맡기므로 그 제반 사무를 요셉이 처리하고', '창세기 39:22')],
    () => G.go('c3_officers'));
  } }, check: null
});
Object.assign(steps.c3_charge, { obj: S => { const c = C3(S), f = Object.keys(S.q.fed || {}).length; return !c.keys ? '간수장에게 가기' : f < 4 ? '감방마다 떡 나눠 주기' : !qd(S, 'fight') ? '두 죄수의 싸움 말리기' : !c.straw ? '두 죄수와 짚 갈기' : (c.neh || 0) < 3 ? '풀려나는 네헤시 배웅하기' : '옥중의 일을 맡다'; },
  list: S => { const c = C3(S), f = Object.keys(S.q.fed || {}).length; return [{ t: '간수장에게 열쇠와 명부 받기', ok: !!c.keys }, { t: `감방마다 떡 나눠 주기 (${Math.min(4, f)}/4)`, ok: f >= 4 }, { t: '두 죄수의 싸움 말리기', ok: qd(S, 'fight') }, { t: '두 죄수와 짚 갈기', ok: !!c.straw }].concat(c.tips ? [] : [{ t: '곁이야기 · 늙은 죄수 파네브', ok: false }]).concat(c.straw && (c.neh || 0) < 3 ? [{ t: '곁이야기 · 풀려나는 네헤시', ok: false }] : []); },
  target: S => { const c = C3(S), f = Object.keys(S.q.fed || {}).length; if (!c.keys) return 'npc:keeper'; if (f < 4) return Gm().P.carry === 'basket' ? { x: -33, z: -4.6 } : { x: -33.7, z: 7 }; if (!qd(S, 'fight')) return { x: FIGHT3.mid[0], z: FIGHT3.mid[1] }; if (!c.straw) return { x: STRAW3[0], z: STRAW3[1] }; return 'npc:prisD'; },
  check: S => { const c = C3(S); return !!c.keys && Object.keys(S.q.fed || {}).length >= 4 && qd(S, 'fight') && !!c.straw; } }); /* (Paneb's tips and Nehesi's farewell are side things) */
{ const e0 = steps.c3_charge.enter; steps.c3_charge.enter = function (S, G, re) { const c = C3(S); if (re && c.neh === 2) { c.neh = 3; S.q.nehGone = 1; } return e0.apply(this, arguments); }; }
/* (v18.72 the jailer's speech after 39:23 was not in Scripture) */
Object.assign(steps.c3_charge.talk, {
  oldP(S, G) { const c = C3(S); if (c.tips) return false; say([N('oldP', '요셉이라 했지? 나는 파네브다. 이 옥에서 여섯 해를 살았지. 네 덕에 다시 일어났구나.', '', 'tender'), N('oldP', '이 늙은이가 옥살이를 알려 주마. 첫째, 물은 아껴라. 대야는 하루에 한 번만 찬다.'),
    N('oldP', '둘째, 호르는 화를 내도 뒤끝이 없다. 거짓말만 안 하면 된다.'), N('oldP', '셋째, 키 큰 녀석과 수염 긴 녀석은 하루걸러 싸운다. 오늘이 그날이다, 허허.', '', 'laugh')], () => { c.tips = 1; GG.UI.quest(); G.checkStep(); }); },
  keeper(S, G) { const c = C3(S); if (c.keys) return false; say([T('간수장이 옥 열쇠와 죄수 명부를 요셉에게 맡겼어요. 들어온 날을 애굽 숫자로 적어요.'),
    { n: '', t: '「키 큰 죄수 · 들어온 지 열넷째 달」. 명부에 어떻게 쓸까요?', choices: [{ t: '뒤꿈치뼈 하나, 막대 넷', ok: true }, { t: '막대 열넷', ok: false, fb: '보디발의 집에서 서기관 이피가 가르쳐 준 것을 떠올려요. 열은 뒤꿈치뼈 하나예요.' }, { t: '감긴 밧줄 하나, 막대 넷', ok: false, fb: '감긴 밧줄은 백이에요.' }] },
], () => { c.keys = 1; G.sfx('chain', { vol: 0.3, pitch: 1.6 }); GG.UI.quest(); G.checkStep(); }); },
  prisD(S, G) { const c = C3(S); if (!c.straw || c.neh) return false; say([N('prisD', '요셉! 오늘이에요. 오늘 내가 나가요!', '', 'happy'), J('잘됐어요, 네헤시. 나가기 전에 얼굴이라도 씻으세요. 대문까지 같이 가요.', '', 'happy')],
    () => { c.neh = 2; GG.UI.quest(); fade(() => { place('prisD', bars3(3)[0], -3.4, 0); }, () => escort('prisD', [[-34, 2], [SPOTS.basin[0] + 1.4, SPOTS.basin[1] - 0.6, 2, '시원하다! 이 물맛도 오늘이 마지막이네요.'], [GATE3[0], GATE3[1] + 0.8, 1.6, '고마워요, 요셉. 남쪽 마을에 가면 당신 이야기를 할게요.'], [-30, 17.5]],
      () => { G.npcShow('prisD', false); S.q.nehGone = 1; c.neh = 3; GG.UI.quest(); say([T('네헤시가 옥 문을 나섰습니다. 그 문이 사람을 내보내려고 열리는 것을, 요셉은 처음 보았습니다.')], () => G.checkStep()); })); }); } });
{ const d = npcs.find(n => n.id === 'prisD'); if (d) { const s0 = d.show; d.show = S => s0(S) && !S.q.nehGone; } }
/* ④ the two chief officials: the cell is made ready first; the cup is cleaned before the water */
Object.assign(steps.c3_officers, {
  obj: '왕의 옥에 갇힌 두 관원장', list: () => [], target: null, talk: {},
  enter(S, G, re) {
    stage(S, G); G.P.carry = null;
    if (!re || !C3(S).offIn) cinOfficers3(S, G);
  },
  check: S => !!C3(S).offIn,
  done(S, G, next) {
    say([T('그들이 옥에 갇힌 지 수 일이라. 두 관원장이 하룻밤에 꿈을 꾸니 각기 몽조가 다르더라.', '창세기 40:4–5')], next);
  },
  next: 'c3_dreams'
});
['cupbearer', 'baker'].forEach(id => { const d = npcs.find(n => n.id === id); if (d) d.show = S => between(S, 'c3_officers', 'c3_three') && (S.step !== 'c3_officers' || !!(S.q.c3 && S.q.c3.offIn)); });
/* ⑤ many days (40:4) · one thing a day, then the night watch (40:5) */
const CH3 = {
  c3_days: { ch: 4, obj: S => { const c = C3(S), D = DAYS3[c.d3 || 0]; if (!D) return '여러 날이 지났어요'; return !c.d3done ? D.t : (c.d3 || 0) === 2 && !c.patrol ? '한밤 · 등잔 들고 순찰하기' : '짚자리에서 자기'; },
    list: S => { const c = C3(S), k = c.d3 || 0; return DAYS3.map((D, i) => ({ t: D.t.split(' · ')[0] + ' · ' + ['물', '떡', '등잔'][i], ok: i < k || (i === k && !!c.d3done) })).concat([{ t: '밤 순찰', ok: !!c.patrol }]); },
    target: S => { const c = C3(S); if (!c.d3done || ((c.d3 || 0) === 2 && !c.patrol)) return { x: bars3(3)[0], z: bars3(3)[1] }; return { x: BED3[0], z: BED3[1] }; }, need: ['cupbearer', 'baker'],
    enter(S, G, re) { const c = C3(S); if (!re) { c.d3 = 0; c.d3done = 0; c.patrol = 0; fade(() => { S.day += 1; S.time = 8; }, () => { c.d3At = S.day; narr([{ kick: '창세기 40:4', title: '여러 날', t: '그들이 갇힌 지 수 일이라. 요셉은 날마다 두 관원장을 섬겼습니다.', ref: '창세기 40:4' }]); }); } },
    check: S => { const c = C3(S); return (c.d3 || 0) >= 3; }, next: 'c3_dreams' },
  c3_three: { ch: 4, obj: S => { const c = C3(S); return !c.rem ? '술 맡은 관원장과 이야기하기' : !c.sit ? '떡 굽는 관원장 곁에 있어 주기' : !c.pray3 ? '창가에서 두 사람을 위해 기도하기' : '짚자리에서 자기'; },
    list: S => { const c = C3(S); return [{ t: '「저를 기억해 주세요」', ok: !!c.rem }, { t: '떡 굽는 관원장 곁에', ok: !!c.sit }, { t: '두 사람을 위한 기도', ok: !!c.pray3 }]; },
    target: S => { const c = C3(S); return !c.rem ? 'npc:cupbearer' : !c.sit ? { x: bars3(3)[0] + 1.1, z: bars3(3)[1] } : !c.pray3 ? { x: WIN3[0], z: WIN3[1] } : { x: BED3[0], z: BED3[1] }; }, need: ['cupbearer', 'baker'],
    enter(S, G, re) { setTimeout(() => { if (G.S().step === 'c3_three') cinBirthday(S, G, () => G.go('c3_wait')); }, 0); },
    talk: { cupbearer(S, G) { const c = C3(S); if (c.rem) return false; say([N('cupbearer', '사흘이라! 나가면 제일 먼저 나일 강물에 몸을 씻고, 집에 가서 아내가 구운 떡을 먹겠네!', '', 'happy'), J('나리… 저를 꼭 기억해 주세요. 바로께 제 사정을 말씀해 주세요.', '', 'urgent'), N('cupbearer', '물론이지, 물론이지! 어찌 잊겠는가!', '', 'happy')], () => { c.rem = 1; GG.UI.quest(); }); },
      baker(S, G) { const c = C3(S); if (c.sit) return false; say([N('baker', '……', '', 'weary'), T('떡 굽는 관원장은 아무 말도 하지 않았어요. 곁에 앉아 있어 줄 수 있어요.')]); } },
    check: S => { const c = C3(S); return !!c.pray3 && S.day > (c.t3At || 1e9); }, done(S, G, next) { cinBirthday(S, G, next); }, next: 'c3_wait' }
};
steps.c3_dreams.done = (S, G, next) => cinBirthday(S, G, next); steps.c3_dreams.next = 'c3_wait'; /* (v18.72 the invented three days are gone) */
/* each night of c3_days: the new day brings the next errand */
function daysTick3(S, c) { if (!c.d3done || S.day <= (c.d3At || 0) || GG.UI.busy() || GG.Cine.on) return; if ((c.d3 || 0) === 2 && !c.patrol) return;
  c.d3 = (c.d3 || 0) + 1; c.d3done = 0; c.d3At = S.day; GG.UI.quest(); if (c.d3 >= 3) { Gm().checkStep(); return; } const D = DAYS3[c.d3]; if (D.h > 7) toTime(S, D.h, () => GG.UI.toast(D.t.split(' · ')[0] + '이 되었어요')); }

// ------------------------------------------------------------------ hooks: chains, the neighbour's voice, escorts
{ const j0 = GG.Game.jump; GG.Game.jump = function () { const S = GG.Game.S && GG.Game.S(); if (S && S.q && S.q.chain) return; return j0.apply(this, arguments); }; }
/* v59 the quarrel after the bread: the tall one and the bearded one stand at the bars on both sides of the pier and pull at the same dry bundle (tug3 in e_prison.js),
   until Joseph comes to them in the corridor (「다툼 말리기」) */
const FIGHT3 = { a: [-39.25, -5.73, 0.12], b: [-37.25, -5.73, -0.12], mid: [-38.25, -4.3] }; let FQ3 = 0, FQ3t = 0, FQ3i = 0;
const FQ3L = [['prisA', '이 마른 짚은 내가 먼저 봤어!'], ['prisB', '내 자리엔 물이 고였다니까!'], ['prisA', '놔! 끈 끊어져!'], ['prisB', '자네나 놓게!'], ['prisA', '어젯밤에도 내가 떨었어!'], ['prisB', '떤 건 나도 마찬가지야!']];
const fed3 = S => Object.keys(S.q.fed || {}).length >= 4;
function fightTick3(dt, S) { const G = Gm(); if (qd(S, 'fight') || !fed3(S)) return; const men = [['prisA', FIGHT3.a], ['prisB', FIGHT3.b]];
  if (!FQ3) { FQ3 = 1; FQ3t = 2; for (const [id, p] of men) { const n = G.npc(id); if (!n) continue; n.sit = false; n.act = null; n.emote = null;
      G.npcWalk(id, p[0], p[1], () => { n.face = n.homeFace = p[2]; n.act = 'hand3'; }, 1.6); if (S.npcPos) delete S.npcPos[id]; }
    GG.UI.toast('두 죄수가 마른 짚 한 단을 붙들고 다투고 있어요'); GG.UI.quest(); return; }
  if (GG.UI.busy() || GG.Cine.on) return; if (men.every(([id]) => { const n = G.npc(id); return n && !n.walk && n.act === 'hand3'; })) tug3(RT.t);
  if ((FQ3t -= dt) > 0) return; FQ3t = FQ3i < FQ3L.length ? 3.4 : 11; /* v58v one full round, then only now and then */ if (G.dist(FIGHT3.mid[0], FIGHT3.mid[1]) > 26) return;
  const [id, t] = FQ3L[FQ3i++ % FQ3L.length]; GG.Life.bubble(id, t, 2.8); }
function ch3Tick(dt, S) { if (!S) return; try { const G = Gm();
    if (S.q.chain && !GG.Cine.on && S.outfit !== 'josephFettered') G.setOutfit('josephFettered');
    if (!/^c3_/.test(S.step || '')) return; const c = C3(S);
    if (S.step === 'c3_days') daysTick3(S, c);
    if (S.step === 'c3_charge') fightTick3(dt, S);
    escTick(dt); } catch (e) { console.error('ch3', e); } }
function ch3Build(W, P) { try { /* v18.76 the 「손바닥만 한 창」 of Joseph's cell: a small barred window high in the back wall, where the sleep and prayer scenes look (there was only plain wall) */
    { const wy = W.heightAt(-18.2, -9.5) + 1.85; P((g, M) => { g.box(0.78, 0.66, 0.1, { m: M, at: [0, 0.33, 0], c: 0x8a6a48, j: 0 }); g.box(0.56, 0.44, 0.04, { m: M, at: [0, 0.33, 0.04], c: 0xa9c8e8, j: 0 });
      for (const bx of [-0.17, 0, 0.17]) g.box(0.045, 0.46, 0.05, { m: M, at: [bx, 0.33, 0.07], c: 0x3a2a1a, j: 0 }); g.box(0.6, 0.06, 0.08, { m: M, at: [0, 0.05, 0.06], c: 0x6a5038, j: 0 }); }, -18.2, -9.6, { y: wy, col: null }); }
    P('bales', STRAW3[0], STRAW3[1], { ry: 0.3, col: { r: 0.9, h: 1 } }); P('tableEg', LAMP3[0] - 0.6, LAMP3[1] - 0.8, { ry: 0.2, col: { w: 1.8, d: 0.8, h: 0.9, a: 0.2 } }); P('jugBowl', LAMP3[0] - 1, LAMP3[1] - 0.8, { dy: 0.86 }); P('oilLamp', LAMP3[0] - 0.1, LAMP3[1] - 0.7, { dy: 0.86 }); /* the jailer's table: porridge and lamps */ } catch (e) { console.error('ch3Build', e); } }
/* put the new steps in order */
{ const keys = Object.keys(steps), cut = keys.indexOf('c3_officers'), tail = keys.slice(cut + 1).map(k => [k, steps[k]]); for (const [k] of tail) delete steps[k];
  steps.c3_days = CH3.c3_days; for (const [k, v] of tail) { steps[k] = v; if (k === 'c3_dreams') steps.c3_three = CH3.c3_three; } /* (c3_three is kept only for old saves) */
  ORDER = Object.keys(steps); }
/* v18.80 the bread round in one roll-call: the keeper's list in hand, Joseph calls each name down the corridor and they come to the bars (the water round already went cell by cell) */
const ROLL3 = [-32.75, -2.6];
{ const l0 = steps.c3_charge.list; steps.c3_charge.list = S => l0(S).map(r => /떡 나눠 주기/.test(r.t) ? Object.assign({}, r, { t: '명부를 펴고 이름 불러 떡 나눠 주기' }) : r); }
{ const o0 = steps.c3_charge.obj; steps.c3_charge.obj = S => { const r = typeof o0 === 'function' ? o0(S) : o0; return /감방마다 떡/.test(r || '') ? (Gm().P.carry === 'basket' ? '복도에서 명부를 펴고 이름 부르기' : '탁자의 떡 바구니 들기') : r; }; }
{ const t0 = steps.c3_charge.target; steps.c3_charge.target = S => { const f = Object.keys(S.q.fed || {}).length; if (C3(S).keys && f < 4 && Gm().P.carry === 'basket') return { x: ROLL3[0], z: ROLL3[1] }; return t0(S); }; }
function roll3(S, G) { const h = hAt(ROLL3[0], ROLL3[1]); G.teleport(CELL[0][0] + 0.6, -3.4, Math.PI / 2);
  cine([{ fn: () => CELL_IDS.forEach((id, i) => { const n = G.npc(id); if (n && id !== 'oldP') { n.sit = false; n.act = null; G.npcWalk(id, CELL[i][0], -5.2, () => { n.face = n.homeFace = 0; }, 1.2); } }), cam: [ROLL3[0] + 7.5, h + 2.1, -1.2], cam2: [ROLL3[0] + 6.5, h + 2, -1.4], look: [ROLL3[0] - 3, h + 1.1, -4.6], dur: 9,
    each: t => { const k = Math.floor(t / 1.8); for (let i = 0; i <= Math.min(3, k); i++) if (!(S.q.fed = S.q.fed || {})[i]) { S.q.fed[i] = 1; const P = G.P; G.teleport(CELL[i][0] + 0.4, -3.4, Math.PI); P.emote = { k: 'pick', t: 0, dur: 0.8 }; const id = CELL_IDS[i]; GG.Life.bubble(id, GIVE_T[id][1], 2.4); } },
    t: '요셉이 간수장에게 받은 명부를 펴고 이름을 하나씩 부르니, 죄수들이 창살 앞으로 나와 떡을 받았어요.' }],
    () => { S.q.fed = { 0: 1, 1: 1, 2: 1, 3: 1 }; G.P.carry = null; GG.UI.quest(); G.checkStep(); }); }
Object.assign(steps.c3_wait, {
  obj: '술 맡은 관원장이 요셉을 잊다', list: () => [], target: null, talk: {},
  enter(S, G) { stage(S, G); S.q.wReady = 0; },
  check: () => true,
  done(S, G) {
    say([T('술 맡은 관원장이 요셉을 기억지 않고 잊었더라.', '창세기 40:23')], () => cinPharaohDream(S, G));
  }
});
// =================================================================== v59 왕의 옥 · 한곳에서 이어지는 나날 (e_prison.js)
/* 「너무 다 동작이 어색하고 매끄럽지 않아요 · 연계성도 부족하고요 · 왜 갑자기 거기에 짚이 있는 거예요」 (v50 → v59)
   One place, one chain of causes, everything seen with the eyes:
   39:20 첫날 밤     감방 살피기 · 창가 기도 · 젖은 짚자리
   39:21 이튿날      대야에서 물을 길어 감방마다 · 앓는 노인 돌보기 (「짚이 젖어서 등이 시리구나」)
   39:22 옥중의 제반 사무  떡 나누기 · 마른 짚 한 단을 두고 다투는 두 죄수 · 셋이서 짚단을 감방 앞으로 나르기 · 노인의 젖은 짚 갈기 · 기둥의 등잔 켜기
   39:23 불이 난 밤   그 등잔이 그 짚으로 떨어진다. 물을 끼얹고, 감방 문을 열고, 함께 끈다 (달아난 사람은 없다)
   40:4  여러 날      그을린 기둥, 젖은 재, 팔에 감은 베. 이제 등잔은 손에 들고 다닌다
   40:23 잊힌 두 해   스며든 강물 · 재를 섞은 채소밭 · 노인 배웅 · 벽에 늘어 가는 금 · 기도
   No scores, nothing can be failed. The jailer and the two officers say only what Scripture gives them; the nameless prisoners talk. */
const PB = S => { const c = C3(S), p = c.pb || (c.pb = {}); return p[S.step] || (p[S.step] = { i: 0, d: {} }); };
const C3X = [-41, -35.5, -30, -24.5, -19]; // the middles of the five cells (z -9.5 … -5.5)
const near3 = (S, pts, d) => { const p = Gm().P; let b = null, m = 1e9; pts.forEach((q, i) => { if (d && d[i]) return; const r = Math.hypot(q[0] - p.x, q[1] - p.z); if (r < m) { m = r; b = q; } }); return b; };
const barsAll = [0, 1, 2, 3].map(bars3);
const N3 = (id, t, d) => bubble(id, t, d || 3.2);
/* where each of them lives. (npcWalk writes a place into the save: after the fire two of them kept standing on the camp-fire logs) */
const REST3 = { prisA: [-42.6, -8.1, 0.9, 'sitg'], prisB: [-36.9, -8.2, 0.7, 'sitg'], oldP: [-30.1, -7.7, -Math.PI / 2, 'sick3'], prisD: [-23.2, -8.2, -0.6, 'sitg'] };
function forget3(S) { if (S.npcPos) for (const id of ['prisA', 'prisB', 'oldP', 'prisD', 'keeper']) delete S.npcPos[id]; }
function HOME3() { const G = Gm(), S = G.S(); forget3(S); for (const id in REST3) { const n = G.npc(id), q = REST3[id]; if (!n) continue; if (id === 'oldP' && S.q.oldGone) continue; place(id, q[0], q[1], q[2], { act: id === 'oldP' && !between(S, 'c3_keeper', 'c3_charge') ? 'sitg' : q[3] }); n.emote = null; n.homeFace = q[2]; if (n.d.prop) npcSet(id, { prop: null }); if (n.col) { n.col.x = n.x; n.col.z = n.z; } } }

// ------------------------------------------------------------------ hands that go exactly where they should
const body3 = w => w === 'hero' ? P_() : Gm().npc(w);
/* a world point in the body space of a person */
const inBody = (o, w) => { const s = o.scale || 1, dx = (w[0] - o.x) / s, dy = (w[1] - o.y) / s, dz = (w[2] - o.z) / s, c = Math.cos(o.face), q = Math.sin(o.face); return [dx * c - dz * q, dy, dx * q + dz * c]; };
/* hands3(who, [x, y, z] of the right wrist | null, the left one | null, how far 0..1, how far 0..1) */
/* { p: [x, y, z] }: that is where the palm goes (the wrist gives way) */
const toWrist3 = (who, side, q) => { if (!q || !q.p) return q; const o = body3(who), w = o.rig.world && o.rig.world[side === 'L' ? HBI.handL : HBI.handR], a = palm3(who, side); return a ? q.p.map((v, i) => v - (a[i] - w[12 + i])) : q.p; };
const on3 = (who, bone, p) => { const o = body3(who), w = o && o.rig && o.rig.world && o.rig.world[HBI[bone]]; return w && isFinite(w[13]) ? [0, 1, 2].map(i => w[12 + i] + w[i] * p[0] + w[4 + i] * p[1] + w[8 + i] * p[2]) : null; }, mouth3 = who => on3(who, 'head', [0, 0.085, 0.13]);
function hands3(who, Rw, Lw, kR, kL) { const o = body3(who); if (!o || !o.rig) return; const h = o.rig.ht3 || (o.rig.ht3 = {}); h.o = o; h.R = toWrist3(who, 'R', Rw); h.L = toWrist3(who, 'L', Lw); h.kR = kR === undefined ? 1 : kR; h.kL = kL === undefined ? 1 : kL; }
const jarOn3 = k => { const p = P_(); if (k) p.holdProp = 'jar'; else if (p.holdProp === 'jar') p.holdProp = null; }; // (in a film, and in a pose of the story, the hand is empty unless the scene says so)
function free3(...who) { for (const w of who) { const o = body3(w); if (o && o.rig) o.rig.ht3 = null; if (w === 'hero') { cpose(null); jarOn3(0); } else if (o) { o.act = null; } } RT.it3 = null; }
const reach3 = r => { const h = r.ht3; if (!h || !h.o) return 0; if (h.R && h.kR > 0.004) handIK(r, 'R', ...inBody(h.o, h.R), h.kR, [0.75, -1, -0.25]); if (h.L && h.kL > 0.004) handIK(r, 'L', ...inBody(h.o, h.L), h.kL, [0.75, -1, -0.25]); return Math.max(h.R ? h.kR : 0, h.L ? h.kL : 0); };
const palm3 = (who, side) => { const o = body3(who), w = o && o.rig && o.rig.world && o.rig.world[side === 'L' ? HBI.handL : HBI.handR]; if (!w || !isFinite(w[13])) return null; const p = [0, -0.115, 0.03]; return [0, 1, 2].map(i => w[12 + i] + w[i] * p[0] + w[4 + i] * p[1] + w[8 + i] * p[2]); };
const kneel3 = (r, lean) => { r.off[1] = -0.66; bset(r, B.thighL, -1.42, 0, 0.12); bset(r, B.thighR, -1.42, 0, -0.12); bset(r, B.shinL, 2.85); bset(r, B.shinR, 2.85); bset(r, B.pelvis, 0.06); bset(r, B.chest, lean); };
addPose('hand3', true, (r, p, t) => { const h = r.ht3, k = h ? Math.max(h.R ? h.kR : 0, h.L ? h.kL : 0) : 0; r.rot[B.chest * 3] += 0.12 * k; bset(r, B.head, 0.14 * k, 0, 0); reach3(r); }, true);
addPose('tend3', false, (r, p, t) => { kneel3(r, 0.34 + 0.015 * Math.sin(t * 1.5)); bset(r, B.head, 0.36, 0, 0); reach3(r); }, true);
/* cross-legged on the ground, the right hand where the story wants it; r.up3 0..1: the face lifted to the sky */
addPose('sitHand3', false, (r, p, t) => { MP.sitg(r, 0, t, {}); const u = r.up3 || 0; bset(r, B.head, 0.05 - 0.42 * u, 0.06 * Math.sin(t * 0.23), 0); reach3(r); }, true);
/* the sick man: on his back, one hand on the belly, breathing hard; sip3: his head and shoulders lifted by another's hand */
const lying3 = (r, t, up) => { MP.lie(r, 0, t, {}); const br = Math.sin(t * 2.1); bset(r, B.chest, 0.05 + 0.03 * br + 0.3 * up); bset(r, B.head, 0.2 + 0.3 * up, 0.12 * (1 - up), 0); bset(r, B.thighR, -0.28, -0.06, -0.03); bset(r, B.shinR, 0.5); bset(r, B.uArmL, 0.12, 0, 0.2); bset(r, B.fArmL, -0.3); r.faceE = 0.75 - 0.4 * up; };
addPose('sick3', false, (r, p, t) => lying3(r, t, 0), true);
addPose('sip3', false, (r, p, t) => lying3(r, t, r.sip3 === undefined ? 1 : r.sip3), true);
/* the jar in both hands: the right at its neck, the left under its foot (js/grasp.js turns the jar along the line of the two hands) */
const jarHands = (r, R, L, k, pole) => { handIK(r, 'R', ...R, k, pole || [0.9, -0.9, -0.2]); handIK(r, 'L', ...L, k, [0.8, -1, -0.1]); };
const mix3 = (a, b, k) => a.map((v, i) => lerp(v, b[i], k)), path3 = (t, K) => { if (t <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) if (t <= K[i][0]) return mix3(K[i - 1][1], K[i][1], sst(K[i - 1][0], K[i][0], t)); return K[K.length - 1][1]; };
addPose('pour3', true, (r, p) => { const k = sst(0, 0.18, p) * (1 - sst(0.86, 1, p)), tip = sst(0.26, 0.44, p) * (1 - sst(0.72, 0.84, p));
  r.rot[B.chest * 3] += 0.1 * k + 0.08 * tip; bset(r, B.head, 0.2 * k, 0, 0); jarHands(r, mix3([-0.14, 1.14, 0.3], [-0.07, 1.1, 0.46], tip), mix3([0.03, 0.83, 0.28], [0.08, 1.22, 0.18], tip), k); });
/* a whole jar of water thrown on the fire: wound up at the right hip, a step into it, the arms follow the water */
addPose('douse3', false, (r, p, t) => { const wind = sst(0.02, 0.26, p) * (1 - sst(0.3, 0.44, p)), go = sst(0.3, 0.46, p) * (1 - sst(0.74, 1, p)), k = sst(0, 0.14, p) * (1 - sst(0.9, 1, p));
  r.off[1] = -0.03 - 0.1 * wind - 0.07 * go; r.off[2] = -0.05 * wind + 0.13 * go; bset(r, B.pelvis, 0.05 * wind + 0.12 * go, -0.22 * wind + 0.12 * go, 0); bset(r, B.chest, 0.16 * wind + 0.14 * go, -0.42 * wind + 0.2 * go, 0); bset(r, B.head, 0.04, 0.4 * wind - 0.2 * go, 0);
  GG.Human.plant(r, 'L', [0.12, 0.085, 0.05 + 0.3 * sst(0.28, 0.42, p) * (1 - sst(0.8, 1, p))], 1); GG.Human.plant(r, 'R', [-0.14, 0.085, -0.02 - 0.16 * sst(0.05, 0.25, p) * (1 - sst(0.8, 1, p))], 1);
  jarHands(r, path3(p, [[0, [-0.25, 0.8, 0.1]], [0.26, [-0.33, 1.0, 0.0]], [0.32, [-0.3, 0.98, 0.08]], [0.46, [-0.03, 1.27, 0.62]], [0.68, [-0.03, 1.2, 0.64]], [1, [-0.25, 0.8, 0.1]]]), path3(p, [[0, [-0.02, 0.62, 0.2]], [0.26, [-0.2, 0.72, 0.13]], [0.32, [-0.18, 0.74, 0.18]], [0.46, [0.06, 1.05, 0.36]], [0.68, [0.07, 1.04, 0.36]], [1, [0.02, 0.62, 0.2]]]), k); }, true);
/* a bundle of straw: from the ground to the shoulder (lift) and back (the same film backwards) */
const bundlePose = (r, u, t) => { const dn = sst(0, 0.3, u) * (1 - sst(0.42, 0.72, u)); r.off[1] = -0.36 * dn; r.off[2] = -0.1 * dn; bset(r, B.pelvis, 0.55 * dn); bset(r, B.chest, 0.42 * dn + 0.05); bset(r, B.head, 0.1 * dn);
  GG.Human.plant(r, 'L', [0.13, 0.085, 0.1], 1); GG.Human.plant(r, 'R', [-0.13, 0.085, -0.06], 1);
  const k = sst(0, 0.22, u); handIK(r, 'R', ...path3(u, [[0.1, [-0.24, 0.3, 0.5]], [0.4, [-0.24, 0.3, 0.5]], [0.68, [-0.26, 1.12, 0.36]], [1, [-0.25, 1.45, 0.29]]]), k, [0.9, -0.8, 0]); handIK(r, 'L', ...path3(u, [[0.1, [0.24, 0.3, 0.5]], [0.4, [0.24, 0.3, 0.5]], [0.68, [0.2, 1.1, 0.38]], [0.84, [0.06, 1.36, 0.36]], [1, [0.2, 0.92, 0.18]]]), k * (1 - 0.6 * sst(0.86, 1, u)), [0.8, -1, 0]); };
addPose('lift3', false, (r, p, t) => bundlePose(r, p, t), true); addPose('put3', false, (r, p, t) => bundlePose(r, 1 - p, t), true);
/* the back against a wall, one knee drawn up, the forearm on it, the face lifted to the light */
addPose('leanSit3', false, (r, p, t) => { const br = Math.sin(t * 1.25); r.off[1] = -0.765; bset(r, B.pelvis, -0.16); bset(r, B.chest, -0.02 + 0.02 * br); bset(r, B.head, -0.02 + 0.03 * Math.sin(t * 0.31), 0.1 * Math.sin(t * 0.23), 0.02);
  GG.Human.plant(r, 'L', [0.14, 0.075, 0.44], 1, [0.1, 1, 0.35]); bset(r, B.thighR, -1.36, 0.02, -0.12); bset(r, B.shinR, 0.12); handIK(r, 'L', 0.16, 0.58, 0.36, 1, [1, -0.6, -0.2]); handIK(r, 'R', -0.2, 0.2, 0.24, 1, [1, -0.5, -0.4]); if (RT.ey3 > 0.02) r.faceE = 1 - RT.ey3; }, true); // (eyes open and blinking; RT.ey3 0..1 closes them)

// ------------------------------------------------------------------ small things that go from hand to hand
const ITEM3 = {
  bowl: g => { g.lathe([[0.001, 0.008], [0.04, 0.006], [0.082, 0.045], [0.09, 0.062], [0.08, 0.06], [0.04, 0.026], [0.001, 0.024]], 18, { c: 0xa8643c, ds: true, j: 0.04 }); },
  cup: g => { g.lathe([[0.001, 0], [0.038, 0], [0.03, 0.02], [0.045, 0.075], [0.062, 0.13], [0.056, 0.13], [0.038, 0.07], [0.001, 0.05]], 18, { c: 0xb98a4a, ds: true, j: 0.03 }); },
  loaf: g => { g.sph(1, 14, 9, { at: [0, 0.03, 0], s: [0.098, 0.042, 0.08], c: (x, y) => y > 0.3 ? 0xb87a40 : 0xd8a868, j: 0.05 }); for (const x of [-0.035, 0, 0.035]) g.box(0.006, 0.006, 0.07, { at: [x, 0.07, 0], ry: 0.5, c: 0x8a5a30, j: 0 }); },
  keys: g => { g.torus ? g.torus(0.055, 0.006, 16, 6, { c: 0x8a7040 }) : g.cyl(0.055, 0.055, 0.012, 14, { c: 0x8a7040 }); for (let i = 0; i < 3; i++) { const a = -0.5 + i * 0.5; g.cyl(0.008, 0.01, 0.16, 6, { at: [Math.sin(a) * 0.1, -0.12, 0.012 * i], rz: a, c: 0x9a7a44 }); g.box(0.035, 0.014, 0.012, { at: [Math.sin(a) * 0.17 + 0.018, -0.19, 0.012 * i], c: 0x9a7a44 }); } },
  cloth: g => { g.sph(1, 12, 8, { at: [0, 0, 0], s: [0.075, 0.03, 0.06], c: 0xe6dcc4, j: 0.08 }); g.box(0.09, 0.012, 0.1, { at: [0.02, -0.035, 0.02], rx: 0.5, c: 0xdcd0b4, j: 0.05 }); },
  bandage: g => { for (let i = 0; i < 5; i++) g.cyl(0.05, 0.052, 0.036, 12, { at: [0, -0.07 - i * 0.031, 0], rz: 0.12 * (i % 2 ? 1 : -1), c: i % 2 ? 0xe9e0ca : 0xddd2b8, j: 0.03 }); } };
const item3 = k => k === 'jar3' ? GG.Grasp.mesh('jarHang') : mk('it3' + k, ITEM3[k]); // (the empty water jar goes from hand to hand too)
/* RT.it3: [{ k, who, side, to, at (s), dy }]: in the palm of `who`; from `at` seconds of RT.t3 on in the palm of `to` */
function items3(list) { if (!RT.it3) return; RT.it3.forEach((q, i) => { if (q.off && RT.t3 > q.off) return; const a = palm3(q.who, q.side || 'R'), b = q.to && RT.t3 > q.at - 0.12 ? palm3(q.to, q.toSide || 'R') : null; if (!a && !b) return; const u = b ? sst(q.at - 0.12, q.at + 0.12, RT.t3) : 0, p = b ? a ? mix3(a, b, u) : b : a, o = body3(u > 0.5 ? q.to : q.who); list.push({ mesh: item3(q.k), m: mat('it3' + i, p[0], p[1] + (q.dy === undefined ? -0.02 : q.dy), p[2], (o ? o.face : 0) + (q.ry || 0), q.rx || 0, 0, q.s || 1, q.s || 1, q.s || 1), outline: true }); }); }
const win3 = (t, a, b, c, d) => sst(a, b, t) * (1 - sst(c, d, t));

/* water through the bars: he holds the bowl out, Joseph tips the jar */
const view3 = i => { const c = C3X[i], h = hAt(c, -5), R = [[c + 1.4, h + 1.7, -3.0], [c + 1.15, h + 1.62, -3.25], [c - 0.12, h + 1.12, -5.32], 0.86], I = [[c - 0.8, h + 1.04, -7.15], [c - 0.68, h + 1.02, -6.95], [c - 0.12, h + 1.1, -5.0], 0.88], L = [[c - 1.75, h + 1.66, -3.1], [c - 1.5, h + 1.6, -3.3], [c - 0.05, h + 1.12, -5.36], 0.86]; return [R, I, R, L][i]; };
const after3 = i => { const c = C3X[i], h = hAt(c, -5); return { keepFrame: true, cam: [c - (i === 1 ? 0.6 : 0.95), h + 1.6, -3.9], look: [c + 0.05, h + 1.24, -5.85], fov: 0.8, dur: 1.6 }; };
function pourAt(S, G, i, id, line, ok) { const c = C3X[i], h = hAt(c, -5), W = [c - 0.14, h + 0.94, -5.33]; let n = null; // (upright pictures: over his shoulder, from inside the cell, over the other shoulder)
  const V = view3(i);
  cine([
    { fn: () => { jarOn3(1); G.teleport(c - 0.22, -4.72, Math.PI); n = place(id, c + 0.12, -5.88, 0, { act: 'hand3' }); cpose('pour3', 3.1, true); RT.t3 = 0; RT.it3 = [{ k: 'bowl', who: id, dy: -0.01 }]; RT.pour3 = null; hands3(id, W, null, 0, 0); }, cut: true, keepFrame: true,
      cam: V[0], cam2: V[1], look: V[2], fov: V[3], dur: 3.1, flow: true, n: line ? NM[id] : undefined, t: line || undefined,
      each: t => { RT.t3 = t; if (G.P.cpose) G.P.cpose.t = Math.min(t, 3.09); hands3(id, { p: [W[0], W[1], W[2]] }, null, win3(t, 0.1, 0.75, 2.35, 3.0)); RT.pour3 = t > 1.25 && t < 2.3 ? { to: W, k: win3(t, 1.25, 1.4, 2.1, 2.3) } : null; if (t > 1.25 && !RT.ps3) { RT.ps3 = 1; G.sfx('pour', { vol: 0.5 }); } } },
    { fn: () => { RT.pour3 = null; RT.ps3 = 0; RT.it3 = null; const o = body3(id); if (o) { o.act = null; o.emote = { k: 'drink', t: 0, dur: 1.7 }; } } , ...after3(i) },
  ], () => { RT.pour3 = null; RT.ps3 = 0; free3('hero', id); const o = body3(id); if (o) { o.emote = { k: 'drink', t: 0.7, dur: 1.6 }; } G.teleport(c - 0.22, -4.55, Math.PI); G.P.rig && (G.P.rig.cut = 1); home3(id, 1.4); ok(); }, { cut: true }); }
/* bread, a cup, keys: from one right hand into the other. o: { a, b: people, A, B: [x, z, face], W: the meeting point, k, cam, look, line, who, ref, eat } */
function meet3(S, G, o, ok) { const h = o.W[1]; let on = 0; const set = () => { for (const [w, q] of [[o.a, o.A], [o.b, o.B]]) { if (w === 'hero') { G.teleport(q[0], q[1], q[2]); cpose('hand3', 0, true); } else place(w, q[0], q[1], q[2], { act: 'hand3' }); hands3(w, o.W, null, 0, 0); } RT.t3 = 0; RT.it3 = [{ k: o.k, who: o.a, to: o.b, at: 1.32, dy: o.dy }]; };
  const back = (w, q, k) => { const l = Math.hypot(o.W[0] - q[0], o.W[2] - q[1]) || 1; return { p: [o.W[0] - (o.W[0] - q[0]) / l * 0.035 * k, o.W[1], o.W[2] - (o.W[2] - q[1]) / l * 0.035 * k] }; };
  cine([
    { fn: () => { o.fn && o.fn(); set(); }, cut: true, keepFrame: true, fadeIn: o.fade, cam: o.cam, cam2: o.cam2 || o.cam, look: o.look, fov: o.fov || 0.72, dur: o.dur || 2.7, flow: !o.ref, n: o.who, t: o.line, ref: o.ref, e: o.e, music: o.music,
      each: t => { RT.t3 = t; hands3(o.a, back(o.a, o.A, 1), null, win3(t, 0.1, 0.85, 1.5, 2.1)); hands3(o.b, back(o.b, o.B, 1), null, win3(t, 0.5, 1.15, 1.6, 2.4)); if (t > 1.25 && !on) { on = 1; G.sfx(o.snd || 'gather', { vol: 0.5 }); } } },
    ...(o.more || []),
  ], () => { free3(o.a, o.b); o.end && o.end(); G.P.rig && (G.P.rig.cut = 1); ok(); }, { cut: true }); }
/* between cell and yard: always through his own door */
function go3(id, x, z, sp, cb) { const n = body3(id), S = Gm().S(), i = CELL_IDS.indexOf(id); if (!n) return; const c = C3X[i < 0 ? 4 : i] - 0.27, was = n.z < -5.3, path = was === z < -5.3 ? null : was ? [[c, -6.4], [c, -4.1]] : [[c, -4.1], [c, -6.4]]; walkTo(id, x, z, sp, cb); if (n.walk && path) n.walk.path = path; if (S.npcPos) delete S.npcPos[id]; }
/* back to his place, on his own feet */
function home3(id, wait) { const q = REST3[id]; if (!q) return; setTimeout(() => { const G = Gm(), S = G.S(), n = G.npc(id); if (!n || !/^c3_/.test(S.step) || GG.Cine.on && !RT.fire3) return; go3(id, q[0], q[1], 1.1, () => { n.face = n.homeFace = q[2]; n.act = q[3]; }); }, (wait || 0) * 1000); }

// ------------------------------------------------------------------ the straw, the lamp, the doors: always the same things in the same place
/* seven loose bundles lie by the straw heap from the first morning on. They are carried to the cells with his own hands (39:22), and that is what burns (39:23).
   h: at the heap · s: before the cells · who carries it. The last one, under the lamp, is put there by the bearded prisoner. */
const HAY3 = [-43.3, 4.2], BUN3 = [ // [x, y, z, turn] (a bundle lies along z; before the cells across the pier)
  { h: [-44.02, 0.575, 4.72, 0.04], s: [-32.75, 0.215, -5.06, 1.6], who: 'hero' }, { h: [-43.8, 0.215, 4.74, -0.05], s: [-32.75, 0.215, -4.63, 1.52], who: 'hero' },
  { h: [-44.02, 0.575, 3.84, -0.05], s: [-38.25, 0.215, -5.05, 1.6], who: 'prisA' }, { h: [-43.8, 0.215, 3.86, 0.05], s: [-38.25, 0.215, -4.62, 1.51], who: 'prisA' },
  { h: [-43.95, 0.215, 2.96, 0.07], s: [-27.25, 0.215, -5.06, 1.54], who: 'prisB' }, { h: [-44.24, 0.215, 4.72, 0.02], s: [-27.25, 0.215, -4.63, 1.62], who: 'prisB' },
  { h: [-44.24, 0.215, 3.85, -0.03], s: [-32.72, 0.575, -4.86, 1.66], who: 'prisB' }];
const STK3 = [[-32.75, -4.86], [-38.25, -4.86], [-27.25, -4.86]], stk3 = i => i < 2 || i === 6 ? 0 : i < 4 ? 1 : 2; // the three stacks before the piers between the cells
const bun3 = S => C3(S).b3 || (C3(S).b3 = [0, 0, 0, 0, 0, 0, 0]);
const at3 = (S, i) => before(S, 'c3_charge') ? 0 : S.step === 'c3_charge' ? bun3(S)[i] || 0 : 1;
/* the lamp by the cell doors: a peg in the pier, three thin cords, a clay dish with the lamp in it */
const HOOK3 = [-32.42, 2.12, -4.88], CORD3 = 0.38, LAMPP3 = [HOOK3[0], HOOK3[1] - CORD3, HOOK3[2]];
const L3 = { a: 0, v: 0, st: 'hang', x: 0, y: 0, z: 0, spin: 0, t: 0 }; // (st: hang · fall · floor)
const lit3 = S => S.step === 'c3_charge' ? !!C3(S).lamp : S.step === 'c3_fire' ? fs3(S).st < 1 && !fs3(S).off : false;
const fire3 = S => S.step === 'c3_fire' && S.q.fire3 && S.q.fire3.st < 3 ? S.q.fire3 : null;
const burnt3 = S => S.step === 'c3_fire' ? !!S.q.fire3 && S.q.fire3.st >= 3 : between(S, 'c3_officers', 'c4_shave');
/* the doors. Joseph's own stands open once the fetters are off; the others when there is a reason */
const DOOR3 = [0, 0, 0, 0, 0];
function doors3(S) { const o = [0, 0, 0, 0, S.q.cellLock || S.step === 'c3_cell' ? 0 : 1.9]; if (S.step === 'c3_charge') { const i = PB(S).i; if (i === 3 || i === 4) o[0] = o[1] = 1.55; if (i === 4) o[2] = 1.55; } if (S.step === 'c3_fire' && S.q.fire3 && S.q.fire3.st >= 2) o[0] = o[1] = o[2] = o[3] = 1.55; if (RT.dr3) for (const k in RT.dr3) o[k] = RT.dr3[k]; return o; }
const leaf3 = (i, u, y) => { const a = DOOR3[i], x = C3X[i] - 1.4; return [x + Math.cos(a) * u, hAt(x, -5) + y, -5.6 + Math.sin(a) * u]; }; // a point on the leaf, u metres from the hinge
function doorsDyn3(list, S, G) { const w = doors3(S), dt = Math.min(0.05, RT.t - (RT.drT || RT.t)); RT.drT = RT.t; if (GG.CELLDOOR) GG.CELLDOOR.on = w[4] < 0.5; (GG.CELLDOORS || []).forEach((d, i) => { d.on = w[i] < 0.5; }); const near = Math.abs(G.P.x + 30) < 75 && Math.abs(G.P.z + 5) < 75;
  for (let i = 0; i < 5; i++) { DOOR3[i] += near ? (w[i] - DOOR3[i]) * (1 - Math.exp(-dt * (RT.drK || 3.2))) : w[i] - DOOR3[i]; if (!near) continue; const x = C3X[i] - 1.4;
    list.push({ mesh: mk('cdoor', g => { for (let k = 0; k < 5; k++) g.cyl(0.035, 0.035, 2.5, 5, { at: [0.12 + k * 0.5, 1.28, 0], c: 0x4a3a2a }); for (const y of [0.25, 1.15, 2.5]) g.box(2.25, 0.12, 0.12, { at: [1.12, y, 0], c: 0x4a3a2a }); g.box(0.5, 0.09, 0.09, { at: [2.0, 1.15, 0.1], c: 0x6a5236 }); }), m: mat('cdoor' + i, x, hAt(x, -5.5), -5.6, -DOOR3[i]), outline: true }); } }

/* a bundle on its way: { i, who, k: 'lift' | 'put', t } — it lies, follows the two hands, rests on the shoulder */
const mv3 = () => RT.mv3 || (RT.mv3 = []);
const bunMesh = b => mk(b ? 'bun3b' : 'bun3', g => GG.CampProps.bale(g, m4(), rng(b ? 9 : 5), b, false));
const Q3m = () => RT.q3m || (RT.q3m = { m: m4(), o: {} });
function carried3(o, i, u, q, list) { const a = palm3(o === P_() ? 'hero' : o.d.id, 'R'), b = palm3(o === P_() ? 'hero' : o.d.id, 'L'), y0 = hAt(q[0], q[2]); let p = [q[0], y0 + q[1], q[2]], ry = q[3];
  if (a && b) { const f = o.face, mid = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - 0.02, (a[2] + b[2]) / 2], g = sst(0.3, 0.46, u); let fy = f + Math.PI / 2; while (fy - ry > 1.6) fy -= Math.PI; while (fy - ry < -1.6) fy += Math.PI; p = mix3(p, mid, g); ry = lerp(ry, fy, g);
    const s = sst(0.6, 0.92, u); if (s > 0 && o.rig.world[HBI.chest]) { const M = GG.Grasp.place(Q3m().m, Object.assign(Q3m().o, { rig: o.rig, face: f, y: o.y, scale: o.scale || 1, kind: 'straw' })) && Q3m().m; p = mix3(p, [M[12], M[13], M[14]], s); ry += s * Math.PI / 2; } }
  list.push({ mesh: bunMesh(0), m: mat('bun3' + i, p[0], p[1], p[2], ry, 0, 0, 0.8, 0.8, 0.8), outline: true }); }
function bundlesDyn3(list, S) { if (!between(S, 'c3_cell', 'c4_shave')) return; const mv = mv3(), f = fire3(S), after = burnt3(S) && S.step !== 'c3_fire', clean = !before(S, 'c3_wait');
  BUN3.forEach((B, i) => { const m = mv.find(q => q.i === i); if (m) { const o = body3(m.who); if (o && o.rig) { carried3(o, i, m.k === 'lift' ? m.t / m.D : 1 - m.t / m.D, m.k === 'lift' ? B.h : B.s, list); return; } } if (RT.car3 && RT.car3[i]) return; // (on somebody's shoulder: js/grasp.js draws it)
    if (after && (clean || stk3(i) && !(i & 1))) return; const s = at3(S, i), q = s ? B.s : B.h, k = stk3(i), bu = burnt3(S) ? 1 : f && s ? f.b ? f.b[k] || 0 : 0 : 0, b = bu > 0.45, low = b ? 1 - 0.45 * bu : 1;
    if (after && i === 6) return; list.push({ mesh: bunMesh(b), m: mat('bun3' + i, q[0], hAt(q[0], q[2]) + q[1] * low * (b && i === 6 ? 0.8 : 1), q[2], q[3], 0, 0, 0.8, 0.8 * low, 0.8), outline: true }); });
  /* the one dry bundle the two men quarrel over lies between their cells until then */
  if (before(S, 'c3_charge') || S.step === 'c3_charge' && !qd(S, 'fight')) { const q = RT.q3 || [-38.25, 0.215, -5.02, 1.62]; list.push({ mesh: bunMesh(0), m: mat('bun3q', q[0], hAt(-38, -5) + q[1], q[2], q[3], q[4] || 0, 0, 0.8, 0.8, 0.8), outline: true }); } }
const HOOKM = g => { g.box(0.2, 0.3, 0.07, { at: [0, -0.02, -0.5], c: 0x6b4c30, j: 0.03 }); g.cyl(0.026, 0.036, 0.56, 8, { at: [0, 0.01, -0.24], rx: PI / 2 - 0.08, c: 0x5a4028, j: 0 }); g.sph(0.042, 8, 6, { at: [0, 0.035, 0.045], c: 0x6b4c30 }); };
const rod3 = (list, key, a, b, r, col) => { const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], L = Math.hypot(dx, dy, dz) || 1e-3; list.push({ mesh: mk('rod3' + col, g => g.cyl(1, 1, 1, 5, { base: true, c: col, j: 0 })), m: mat(key, a[0], a[1], a[2], Math.atan2(dx, dz), Math.acos(clamp(dy / L, -1, 1)), 0, r, L, r), shadow: false }); };
const DISHM = g => { g.lathe([[0.001, 0], [0.07, 0.002], [0.125, 0.03], [0.142, 0.058], [0.13, 0.058], [0.066, 0.018], [0.001, 0.014]], 20, { c: 0xc07a48, ds: true, j: 0.03 }); g.cyl(0.143, 0.143, 0.01, 20, { at: [0, 0.054, 0], cap: false, c: 0x7a4426, j: 0 }); };
function lampDyn3(list, S, t) { if (!between(S, 'c3_cell', 'c4_shave')) return; const h = hAt(-32.4, -4.9), H = [HOOK3[0], h + HOOK3[1], HOOK3[2]]; list.push({ mesh: mk('hook3', HOOKM), m: mat('hook3', H[0], H[1], H[2]), outline: true });
  if (burnt3(S) || S.step === 'c3_fire' && L3.st === 'floor') { rod3(list, 'cord30', H, [H[0], H[1] - 0.11, H[2] + 0.015], 0.006, 0x3a2a1a); if (S.step === 'c3_fire' || between(S, 'c3_officers', 'c3_dreams')) list.push({ mesh: mk('shard3', g => { for (let i = 0; i < 5; i++) g.sph(1, 8, 5, { at: [Math.cos(i * 1.9) * 0.13, 0.014, Math.sin(i * 1.9) * 0.1], s: [0.06, 0.016, 0.04], ry: i, c: 0x9a5434, j: 0.08 }); }), m: mat('shard3', -31.98, h + 0.01, -4.5) }); return; }
  const hang = L3.st === 'hang', A = hang ? L3.a : 0, p = hang ? [H[0] + Math.sin(A) * CORD3, H[1] - Math.cos(A) * CORD3, H[2] + Math.sin(A * 0.6) * 0.1] : [L3.x, L3.y, L3.z], rx = hang ? 0 : L3.spin, rz = hang ? A : L3.spin * 0.7;
  if (hang) for (let i = 0; i < 3; i++) { const a = 0.5 + i * 2.094, x = Math.cos(a) * 0.13, y = 0.056; rod3(list, 'cord3' + i, H, [p[0] + x * Math.cos(A) - y * Math.sin(A), p[1] + x * Math.sin(A) + y * Math.cos(A), p[2] + Math.sin(a) * 0.13], 0.0055, 0xb08c50); } else rod3(list, 'cord30', H, [H[0], H[1] - 0.11, H[2] + 0.015], 0.006, 0xb08c50);
  RT.lp3 = p; list.push({ mesh: mk('dish3', DISHM), m: mat('dish3', p[0], p[1], p[2], 0.5, rx, rz), outline: true }, { mesh: GG.Grasp.mesh('claylamp'), m: mat('lampH3', p[0], p[1] + 0.016, p[2], 0.5, rx, rz, 1.35, 1.35, 1.35), outline: true });
  if (lit3(S)) list.push({ mesh: mk('flame3', g => { g.sph(1, 8, 7, { at: [0, 0.03, 0], s: [0.013, 0.034, 0.013], c: 0xffd890, j: 0 }); g.sph(1, 6, 5, { at: [0, 0.016, 0], s: [0.009, 0.014, 0.009], c: 0xff9a40, j: 0 }); }), m: mat('flame3', p[0] + 0.066, p[1] + 0.09, p[2] + 0.12, t * 3, 0, 0.1 * Math.sin(t * 11), 1.3, 1.35 + 0.22 * Math.sin(t * 17), 1.3), emis: [1, 0.66, 0.26], shadow: false }); if (lit3(S) && GG.Fire) GG.Fire.emit(p[0] + 0.066, p[1] + 0.1, p[2] + 0.12, 0.09, 0.008, 0.033); }
/* what the fire left: soot on the pier and the floor, wet ash, less straw. The soot stays for as long as he is there */
const blob3 = (key, n, rag) => mk(key, g => { const P = []; for (let i = 0; i < n; i++) { const a = i / n * PI * 2, r = 1 + rag * Math.sin(i * 2.7) + rag * 0.7 * Math.sin(i * 5.1); P.push([Math.cos(a) * r, 0, Math.sin(a) * r]); } for (let i = 0; i < n; i++) g.tri([0, 0, 0], P[(i + 1) % n], P[i], { c: 0xffffff, sw: 1, j: 0 }); }); // (sw = the fourth colour value: in the flats pass it is the opacity)
const FL3 = []; // (see-through things of this frame: soot, puddle, flood. They go to the flats pass; in the solid list they were drawn as white shapes)
function prFlats(list) { for (const e of FL3) list.push(e); }
function stain3(list, k, x, y, z, sx, sz, col, up) { const M = mat('stn' + k, x, y, z, 0, up ? PI / 2 : 0, 0, sx, 1, sz), e = (RT.stn3 || (RT.stn3 = {}))[k] || (RT.stn3[k] = { alpha: true, shadow: false }); e.mesh = blob3('blob3' + (up ? 'u' : 'f'), 18, up ? 0.12 : 0.1); e.m = M; e.color = col; e.pull = 1; FL3.push(e); }
function traces3(list, S) { const f = fire3(S), all = burnt3(S); if (!f && !all) return; const h = hAt(-32, -4.8), ash = all && (S.step === 'c3_fire' || between(S, 'c3_officers', 'c3_dreams')), old = !before(S, 'c3_wait') ? 0.55 : 1;
  STK3.forEach(([x, z], k) => { const b = all ? k ? 0.55 : 1 : f.b ? Math.min(1, f.b[k] * 1.2) : 0; if (b < 0.05) return; const a = b * old;
    for (let i = 0; i < 3; i++) stain3(list, 'f' + k + i, x + 0.05 * i, h + 0.012 + i * 0.004, z + 0.1, (1.15 - i * 0.28) * (0.6 + 0.4 * b), (0.72 - i * 0.16) * (0.6 + 0.4 * b), [0.05, 0.04, 0.035, 0.26 * a]);
    for (let i = 0; i < 3; i++) stain3(list, 'w' + k + i, x + 0.02 * i, h + 0.75 + 0.28 * b - i * 0.1, -5.385 + i * 0.003, 0.19 - i * 0.03, (1.0 - i * 0.22) * b, [0.05, 0.04, 0.035, 0.3 * a], true); });
  if (ash) { list.push({ mesh: mk('ash3', g => { g.sph(1, 16, 8, { at: [0, 0, 0], s: [0.62, 0.09, 0.4], c: (x, y) => y > 0.6 ? 0x57514a : 0x38332d, j: 0.12 }); for (let i = 0; i < 26; i++) { const a = i * 2.4, r = 0.1 * Math.sqrt(i) * 1.1; g.cyl(0.006, 0.008, 0.2, 4, { at: [Math.cos(a) * r, 0.06, Math.sin(a) * r * 0.62], rz: PI / 2 + 0.2 * Math.sin(i), ry: i * 1.7, c: i % 4 ? 0x231c17 : 0x7a5a34 }); } }), m: mat('ash3', -32.75, h + 0.01, -4.85), outline: true });
    if (between(S, 'c3_fire', 'c3_days')) stain3(list, 'pud', -32.2, h + 0.026, -4.1, 1.3, 0.55, [0.1, 0.12, 0.13, 0.42]); } }
/* a strip of linen round the burnt arm, for as long as such a thing takes */
function bandage3(list, S) { if (!(S.step === 'c3_fire' && S.q.fire3 && S.q.fire3.band || between(S, 'c3_officers', 'c3_dreams'))) return; const n = Gm().npc('prisB'), w = n && n.near && n.vis && n.rig.world[HBI.fArmL]; if (!w || !isFinite(w[13])) return; list.push({ mesh: item3('bandage'), m: w, outline: true }); }

// ------------------------------------------------------------------ 39:23 fire: how strong each stack burns (f.p 0..1), how much is gone (f.b 0..1)
const fs3 = S => { const f = S.q.fire3 || (S.q.fire3 = { st: 0, p: [0.35, 0, 0], n: 0 }); f.b = f.b || [0, 0, 0]; return f; };
function flames3(S, dt) { const f = fire3(S); if (!f || !GG.Fire || L3.st !== 'floor') return; STK3.forEach(([x, z], k) => { const p = f.p[k]; if (p <= 0.01) return; const y = hAt(x, z), sink = 1 - 0.4 * (f.b[k] || 0), top = (k ? 0.45 : 0.78) * sink, w = 0.14 + 0.34 * Math.min(1, p * 1.3), hot = Math.min(1, 0.34 + p * 0.72), R = () => (Math.random() * 2 - 1) * w;
    GG.Fire.emit(x + R(), y + top, z + 0.02 + 0.3 * R(), hot, 0.1 + p * 0.12, dt * (0.7 + p)); if (p > 0.22) GG.Fire.emit(x + R(), y + (k ? 0.3 : 0.44) * sink, z + 0.36, hot * 0.9, 0.09, dt * (0.4 + p)); if (p > 0.45) GG.Fire.emit(x + R(), y + top * 0.92, z + 0.16, hot, 0.12, dt * p); if (p > 0.6) GG.Fire.emit(x + 0.4 * R(), y + top + 0.45, z - 0.3, 0.75, 0.1, dt * (p - 0.2)); // (along the pile, down its face, up the pier)
    if (GG.FX && Math.random() < dt * 5 * p) GG.FX.list.push({ x: x + (Math.random() - 0.5) * 0.5, y: y + top + 0.9, z: z + (Math.random() - 0.5) * 0.3, vx: 0.25 * (Math.random() - 0.3), vy: 0.9 + 0.5 * Math.random(), vz: 0.35 * Math.random() - 0.35, life: 2.6, t: 0, size: 0.34 + 0.3 * p, c: [0.2, 0.18, 0.17], g: -0.05, a: 0.34, drag: 0.4 }); }); }
addEventListener('load', () => GG.Light && GG.Light.add && GG.Light.add(push => { const S = Gm().S(); if (!S || !/^c3_/.test(S.step || '')) return; const f = fire3(S), h = 4.8; if (f && L3.st === 'floor') STK3.forEach(([x, z], k) => { if (f.p[k] > 0.02) push(x, h + 0.9 + 0.5 * f.p[k], z + 0.35, 5 + 6 * f.p[k]); });
  if (RT.lamp3 && RT.hl3) push(RT.hl3[0], RT.hl3[1] + 0.15, RT.hl3[2], 5.2); else if (lit3(S) && RT.lp3) push(RT.lp3[0] + 0.1, RT.lp3[1] + 0.1, RT.lp3[2] + 0.3, 6.5); if (RT.glow3) push(...RT.glow3); }));
/* water leaves the mouth of the jar and flies to the fire */
function splash3(o, x, z, n) { const G = Gm(), y = hAt(x, z) + 0.5, a = GG.Grasp.place(Q3m().m, Object.assign(Q3m().o, { rig: o.rig, face: o.face, y: o.y, scale: o.scale || 1, kind: 'jarHang', act: 'douse3' })) ? Q3m().m : null; const p = a ? [a[12] + a[4] * 0.06, a[13] + a[5] * 0.06, a[14] + a[6] * 0.06] : [o.x, o.y + 1.2, o.z]; const T = 0.36;
  for (let i = 0; i < (n || 26); i++) { const tx = x + (Math.random() - 0.5) * 0.7, tz = z + (Math.random() - 0.5) * 0.4, k = T * (0.9 + 0.35 * Math.random()); GG.FX.list.push({ x: p[0], y: p[1] + (Math.random() - 0.5) * 0.08, z: p[2], vx: (tx - p[0]) / k, vy: (y - p[1]) / k + 4.6 * k, vz: (tz - p[2]) / k, life: k * 1.05, t: 0, size: 0.045 + 0.05 * Math.random(), c: [0.66, 0.84, 0.95], g: 9.2, a: 0.85, drag: 0 }); }
  setTimeout(() => { if (!G.S() || G.S().step !== 'c3_fire') return; G.sfx('splash', { vol: 0.7 }); G.sfx('fire', { vol: 0.5, pitch: 1.7 }); GG.FX.burst(x, y + 0.2, z, 12, { c: [0.86, 0.88, 0.9], sp: 0.7, up: 1.5, size: 0.42, a: 0.4, g: -0.35, life: 1.7 }); }, 340); }

// ------------------------------------------------------------------ what there is to do, day by day
const flow3 = (S, h) => { C3(S).flow = S.time - S.time % 24 + h + (h < S.time % 24 ? 24 : 0); }; // the sun goes on by itself while he works (no black pictures between)
const BEAT3 = {
  c3_cell: [
    { o: '창으로 드는 달빛 아래에서 기도하기', at: WIN3, by: S => !!C3(S).prayed },
    { o: '짚자리에 눕기', at: BED3, r: 1.7, l: '짚자리에 눕기', use: (S, G, ok) => prisonSleep('쇠사슬이 차가웠습니다. 요셉은 젖은 짚을 끌어모으고 눈을 감았습니다.', true, ok) }],
  c3_keeper: [
    { o: S => (S.water > 0 ? '감방마다 물 나눠 주기' : '대야에서 물 긷기') + ` (${gave3(S)}/3)`, tgt: S => S.water > 0 ? near3(S, barsAll, Object.assign({ 2: 1 }, S.q.gave)) : SPOTS.basin, by: S => gave3(S) >= 3 },
    { o: '앓는 노인 돌보기', at: barsAll[2], l: '노인 돌보기', use: nurse3 }],
  c3_charge: [
    { o: '탁자의 떡 바구니 들기', at: [-33.7, 7], by: S => Gm().P.carry === 'basket' || fed3(S) },
    { o: S => `감방마다 떡 나눠 주기 (${Object.keys(S.q.fed || {}).length}/4)`, tgt: S => Gm().P.carry === 'basket' ? near3(S, barsAll, S.q.fed) : [-33.7, 7], by: fed3 },
    { o: '두 죄수의 다툼 말리기', at: FIGHT3.mid, by: S => qd(S, 'fight') },
    { o: S => Gm().P.carry === 'straw' ? '짚단을 감방 앞에 내려놓기' : `두 죄수와 마른 짚단 나르기 (${bun3(S).slice(0, 6).filter(Boolean).length}/6)`, tgt: S => Gm().P.carry === 'straw' ? [BUN3[RT.hc3 || 0].s[0], -4.1] : next3(S) === undefined ? null : HAY3, by: S => bun3(S).slice(0, 6).every(Boolean) || !!C3(S).straw },
    { o: '노인의 젖은 짚 갈아 주기', at: barsAll[2], l: '젖은 짚 갈기', use: oldStraw3 },
    { o: '기둥의 등잔에 불 켜기', at: [-32.1, -4.0], r: 2.6, l: '등잔 켜기', use: lampFilm3 }],
  c3_days: [
    { o: '흙 묻은 잔 씻기', at: SPOTS.basin, l: '잔 씻기', use: washCup3 },
    { o: '술 맡은 관원장에게 물 드리기', at: barsAll[3], l: '물 드리기', use: cupFilm3 },
    { o: '탁자의 떡 들기', at: [-33.7, 7], l: '떡 들기', use: (S, G, ok) => { act('pick', 0.7); setTimeout(() => { G.P.carry = 'basket'; G.P.carryArms = false; G.sfx('gather'); ok(); }, 450); } },
    { o: '떡 굽는 관원장에게 떡 드리기', at: barsAll[3], l: '떡 드리기', use: breadFilm3 },
    { o: '간수장의 상에서 등잔 들기', at: LAMP3, l: '등잔 들기', use: (S, G, ok) => { act('pick', 0.7); setTimeout(() => { RT.lamp3 = 1; G.sfx('fire', { vol: 0.4 }); ok(); }, 450); } },
    { o: (S, b) => `등잔을 들고 감방 둘러보기 (${Object.keys(b.d).length}/4)`, pts: barsAll, l: '감방 살피기', use: watch3 }],
  c3_wait: [
    { o: '감방에 스며든 강물 퍼내기', at: barsAll[1], l: '물 퍼내기', use: bail3 },
    { o: '묵은 채소밭에 재를 섞어 일구기', at: PATCH3, r: 2.8, l: '흙 일구기', use: dig3 },
    { o: S => S.water > 0 ? '채소밭에 물 주기' : '대야에서 물 긷기', tgt: S => S.water > 0 ? PATCH3 : SPOTS.basin, at: PATCH3, r: 2.8, l: '물 주기', on: S => S.water > 0, use: waterPatch3 },
    { o: '감방 벽에 지난 날들 새기기', at: [-20.7, -6.9], r: 1.8, l: '벽에 새기기', on: () => P_().z < -5.95 && P_().x > -21.5, use: scratchWall }, // (inside his cell, through the open doorway: never through the bars)
    { o: '창가에서 기도하기', at: PRAY, by: () => false }]
};
function gave3(S) { const g = S.q.gave || {}; return [0, 1, 3].filter(i => g[i]).length; }
const now3 = S => { const L = BEAT3[S.step]; if (!L) return null; const b = PB(S); return L[b.i] ? { b, B: L[b.i] } : null; };
function pass3(S, G) { const b = PB(S); b.i++; b.d = {}; G.UI.quest(); G.save(true); if (b.i >= BEAT3[S.step].length) G.checkStep(); }
const obj3 = S => { const n = now3(S); return !n ? '' : typeof n.B.o === 'function' ? n.B.o(S, n.b) : n.B.o; };
const tgt3 = S => { const n = now3(S); if (!n) return null; const q = n.B.tgt ? n.B.tgt(S) : n.B.pts ? n.B.pts[Object.keys(n.b.d).length] : n.B.at; return q ? { x: q[0], z: q[1] } : null; };
GG.Game.CTX.push(function (S) { const G = Gm(), p = G.P; if (!S || !BEAT3[S.step] || G.cineOn || p.act || RT.busy3 || GG.UI.busy()) return null; const n = now3(S), out = [];
  if (n && n.B.use && !(n.B.on && !n.B.on(S))) (n.B.pts || [n.B.at]).forEach((q, i) => { if (n.b.d[i] || (n.B.pts && i > Object.keys(n.b.d).length)) return; const d = Math.hypot(q[0] - p.x, q[1] - p.z); if (d < (n.B.r || 2.4)) out.push({ d: d - 1.2, x: q[0], z: q[1], y: 1, story: true, noMagnet: true, key: 'pr' + S.step + n.b.i + '_' + i, label: n.B.l, use: () => { RT.busy3 = RT.t + 30; n.B.use(S, G, () => { RT.busy3 = 0; if (G.S() !== S || now3(S)?.B !== n.B) return; if (n.B.pts) { n.b.d[i] = 1; GG.UI.quest(); if (Object.keys(n.b.d).length < n.B.pts.length) return; } pass3(S, G); }, i); } }); });
  if (S.step === 'c3_charge' && PB(S).i === 3) carryCtx3(S, G, p, out);
  if (S.step === 'c3_cell') LOOKS3.forEach(([k, x, z, t, L]) => { const c = C3(S), d = Math.hypot(x - p.x, z - p.z); if (k !== 'win' && !c.look[k] && d < 1.5) out.push({ d: d + 0.4, x, z, y: 0.6, noMagnet: true, key: 'c3L' + k, label: t.replace('벽에 남은 ', '벽의 ') + ' 살피기', use: () => { c.look[k] = 1; act('pick', 0.7); say(L); } }); });
  return out.length ? out : null; });

/* the bundles: he lifts one on his shoulder and lays it down before the cells; the two men who quarrelled do the same beside him */
const free4 = (S, i) => !bun3(S)[i] && !(RT.car3 && RT.car3[i]) && !mv3().some(m => m.i === i), next3 = S => [0, 1, 2, 4, 3, 5].find(i => free4(S, i));
function carryCtx3(S, G, p, out) { const b = bun3(S);
  if (p.carry !== 'straw') { const i = next3(S); if (i === undefined) return; const B = BUN3[i], d = Math.hypot(HAY3[0] - p.x, HAY3[1] - p.z); if (d < 2.4) out.push({ d: d - 1.2, x: B.h[0], z: B.h[2], y: 0.6, story: true, noMagnet: true, key: 'bunUp' + i, label: '짚단 메기', use: () => { if (G.hand()) G.hold(null); RT.hc3 = i; stand3([B.h[0] + 0.62, B.h[2]], -Math.PI / 2, () => moveBun3('hero', i, 'lift', 1.35, () => { p.carry = 'straw'; p.carryArms = false; RT.car3 = Object.assign({}, RT.car3, { [i]: 1 }); GG.UI.quest(); })); } }); return; }
  const i = RT.hc3 === undefined || b[RT.hc3] ? [0, 1, 2, 3, 4, 5].find(k => !b[k]) : RT.hc3; if (i === undefined) { p.carry = null; return; } const B = BUN3[i], d = Math.hypot(B.s[0] - p.x, -4.1 - p.z); if (d < 2.4) out.push({ d: d - 1.2, x: B.s[0], z: -4.6, y: 0.5, story: true, noMagnet: true, key: 'bunDn' + i, label: '짚단 내려놓기', use: () => stand3([B.s[0], B.s[2] + 0.62], Math.PI, () => { p.carry = null; RT.car3 = Object.assign({}, RT.car3, { [i]: 0 }); moveBun3('hero', i, 'put', 1.25, () => { b[i] = 1; RT.hc3 = undefined; GG.UI.quest(); G.save(true); }); }) }); }
/* a few steps to the exact place first (nobody jumps), then the work */
function stand3(to, f, then) { const P = P_(), a = [P.x, P.z], d = Math.hypot(to[0] - a[0], to[1] - a[1]); RT.go3 = { a, to, f, t: 0, D: Math.max(0.12, d / 2.2), then }; GG.UI.setBusy('pr3', true); }
function moveBun3(who, i, k, D, then) { mv3().push({ i, who, k, D, t: 0, then }); if (who === 'hero') { GG.UI.setBusy('pr3', true); cpose(k + '3', D, true); } else { const n = body3(who); if (n) { n.act = null; n.emote = { k: k + '3', t: 0, dur: D }; } } setTimeout(() => Gm().sfx('rustle', { vol: who === 'hero' ? 0.6 : 0.3 }), 420); }
const HELP3 = { prisA: { L: [2, 3] }, prisB: { L: [4, 5] } }, HTALK3 = { prisA: ['겉은 젖었어도 속은 바짝 말랐네.', '자네 손이 크군. 두 단씩 들겠어.'], prisB: ['허리야… 그래도 오늘 밤엔 마른 데서 자겠군.', '걸어 나와 보는 게 얼마 만인가.'] };
function helpTick3(dt, S, G) { for (const id in HELP3) { const n = G.npc(id), H = HELP3[id], b = bun3(S); if (!n || !n.near) continue; const mine = H.i !== undefined && !b[H.i] && RT.hc3 !== H.i ? H.i : undefined, i = mine !== undefined ? mine : (H.i = H.L.concat(id === 'prisA' ? [4, 5] : [2, 3]).find(q => free4(S, q) && RT.hc3 !== q && !Object.values(HELP3).some(o => o !== H && o.i === q))); if (mv3().some(m => m.who === id)) continue; if (n.walk) { H.w = 0; continue; }
    if (i === undefined) { if (!H.done) { H.done = 1; npcSet(id, { prop: null }); go3(id, C3X[id === 'prisA' ? 0 : 1] + 1.1, -3.6, 1.5, m => { m.face = m.homeFace = 0.2; if (id === 'prisB') emote(id, 'wipeBrow', 2.4); }); } continue; } H.done = 0;
    const has = RT.car3 && RT.car3[i], B = BUN3[i], q = has ? [B.s[0], B.s[2] + 0.62] : [B.h[0] + 0.62, B.h[2]], d = Math.hypot(q[0] - n.x, q[1] - n.z);
    if (d > 0.35) { if ((H.w = (H.w || 0) + dt) > 0.15) { go3(id, q[0], q[1], has ? 1.7 : 2.1, m => { m.face = m.homeFace = has ? Math.PI : -Math.PI / 2; }); H.w = 0; } continue; }
    n.face = n.homeFace = has ? Math.PI : -Math.PI / 2; if (!has) moveBun3(id, i, 'lift', 1.4, () => { RT.car3 = Object.assign({}, RT.car3, { [i]: 1 }); npcSet(id, { prop: 'straw' }); if (Math.random() < 0.75) N3(id, HTALK3[id][i & 1]); });
    else { npcSet(id, { prop: null }); RT.car3 = Object.assign({}, RT.car3, { [i]: 0 }); moveBun3(id, i, 'put', 1.3, () => { b[i] = 1; GG.UI.quest(); }); } } }

// ------------------------------------------------------------------ 39:22 water and bread for every cell
const GIVE3 = { prisA: ['물이다! 아침부터 물을 돌리는 날도 다 있네.', '떡이다! 아직 따뜻해.'], prisB: ['크으… 살겠다. 고맙다, 히브리 사람.', '고맙다. …그런데 여긴 바닥이 다 젖었어.'], oldP: ['', '떡이구나. 오늘은 내 발로 받으러 왔다.'], prisD: ['고마워요. 물맛이 이렇게 달 줄은 몰랐어요.', '남의 몫까지 하나하나 챙기는군요. 고마워요.'] };
function cellGive(S, G, i) { const id = CELL_IDS[i], c = C3X[i], h = hAt(c, -5), V = view3(i), end = () => { GG.UI.quest(); G.save(true); G.checkStep(); };
  if (S.step === 'c3_keeper') { if (i === 2) { N3('prisA', '그 노인은 며칠째 못 일어나. 물 다 돌리고 좀 들여다봐 줘.', 4); return; } if (S.water < 1) { GG.UI.toast('물이 없어요 · 마당의 대야에서 물을 길어 오세요'); return; }
    pourAt(S, G, i, id, GIVE3[id][0], () => { S.water = Math.max(0, S.water - 1); (S.q.gave = S.q.gave || {})[i] = 1; G.UI.hud(); end(); }); return; }
  G.P.carry = null; RT.bsk3 = [c + 0.42, -4.5];
  meet3(S, G, { a: 'hero', b: id, A: [c - 0.22, -4.72, Math.PI], B: [c + 0.12, -5.86, 0], W: [c - 0.1, h + 1.1, -5.31], k: 'loaf', who: NM[id], line: GIVE3[id][1], cam: V[0], cam2: V[1], look: V[2], fov: V[3],
    more: [{ fn: () => { const n = body3(id); if (n) { n.act = null; n.emote = { k: 'eat', t: 0, dur: 2.3 }; } }, ...after3(i) }],
    end: () => { const n = body3(id); if (n) n.emote = { k: 'eat', t: 0.9, dur: 2.3 }; RT.bsk3 = null; G.teleport(c - 0.22, -4.55, Math.PI); home3(id, 1.6); } }, () => { (S.q.fed = S.q.fed || {})[i] = 1; if (!fed3(S)) { G.P.carry = 'basket'; G.P.carryArms = false; } end(); }); }

// ------------------------------------------------------------------ 39:21 the sick old man, on wet straw
function nurse3(S, G, ok) { const c = C3X[2], h = hAt(c, -7), B0 = [c - 0.1, -7.7, -Math.PI / 2], K = [c + 0.36, -6.98], hd = [c + 0.34, h + 0.2, -7.7]; let n;
  const bed = up => { n = place('oldP', B0[0], B0[1], B0[2], { act: up ? 'sip3' : 'sick3' }); if (n && n.rig) n.rig.sip3 = 0; }, kneel = () => { G.teleport(K[0], K[1], Math.PI); cpose('tend3', 0, true); }, nape = u => [hd[0] - 0.13, hd[1] + 0.02 + 0.16 * u, hd[2] + 0.12];
  const lip = u => { const m = mouth3('oldP') || hd; return { p: [m[0] + lerp(0.12, -0.075, u), m[1] + lerp(0.24, 0.055, u), m[2] + lerp(0.2, 0.03, u)] }; }, brow = (x, z) => { const m = on3('oldP', 'head', [0, 0.17, 0.115]) || hd; return { p: [m[0] + x, m[1] + 0.025, m[2] + z] }; }, arm = [hd[0] - 0.3, hd[1] + 0.02, hd[2] + 0.12];
  cine([
    { fn: () => { RT.dr3 = { 2: 1.55 }; RT.drK = 2.6; bed(0); jarOn3(1); G.teleport(c - 0.12, -4.35, Math.PI); G.sfx('door'); }, cut: true, keepFrame: true, cam: [c - 1.15, h + 1.7, -9.35], cam2: [c - 1.0, h + 1.5, -9.25], look: [c + 0.14, h + 0.56, -6.6], fov: 1, dur: 4.4, music: 'j_hope', t: '요셉은 자기 몫의 물을 들고 노인의 감방으로 들어갔습니다.', each: t => { if (t > 1.1) runHero(G.P, [c - 0.12, -4.35], [c + 0.3, -6.55], sst(1.1, 3.2, t), t < 3.1 ? 1.2 : 0); } },
    { fn: () => { jarOn3(0); bed(1); kneel(); RT.t3 = 0; RT.it3 = [{ k: 'bowl', who: 'hero' }]; }, cut: true, keepFrame: true, cam: [c - 1.0, h + 1.2, -9.25], cam2: [c - 0.92, h + 1.12, -9.18], look: [c + 0.2, h + 0.28, -7.4], fov: 0.82, dur: 2.2, ask: [{ t: '물 먹여 주기' }], each: t => { RT.t3 = t; hands3('hero', lip(0), nape(0), sst(0, 0.6, t), sst(0.1, 0.8, t)); } },
    { keepFrame: true, cam: [c - 0.85, h + 1.0, -9.1], cam2: [c - 0.72, h + 0.94, -9.0], look: [c + 0.24, h + 0.48, -7.42], fov: 0.72, dur: 3.4, sfx: ['pour', { vol: 0.25, pitch: 1.5 }], each: t => { RT.t3 = t; const u = win3(t, 0.1, 0.9, 2.5, 3.3); if (n && n.rig) n.rig.sip3 = u; hands3('hero', lip(u), nape(u), 1, 1); if (RT.it3 && RT.it3[0]) { RT.it3[0].ry = Math.PI / 2; RT.it3[0].rx = -0.5 * win3(t, 0.9, 1.3, 2.2, 2.6); } } },
    { fn: () => { RT.it3 = [{ k: 'cloth', who: 'hero' }]; if (n && n.rig) n.rig.sip3 = 0; }, keepFrame: true, cam: [c - 1.12, h + 1.04, -9.1], cam2: [c - 1.04, h + 1.0, -9.05], look: [c + 0.16, h + 0.3, -7.42], fov: 0.86, dur: 2.2, ask: [{ t: '이마 닦아 주기', fn: () => G.sfx('splash', { vol: 0.3, pitch: 1.4 }) }], each: t => { RT.t3 = t; hands3('hero', { p: [hd[0] + 0.12, hd[1] + 0.34, hd[2] + 0.16] }, arm, 1, 1); } },
    { keepFrame: true, cam: [c - 0.95, h + 0.92, -8.95], cam2: [c - 0.85, h + 0.86, -8.88], look: [c + 0.22, h + 0.36, -7.45], fov: 0.76, dur: 4.6, n: '늙은 죄수', t: '…여기서 제 물을 나눠 주는 사람은 처음 보는구나.', e: 'weary', each: t => hands3('hero', brow(0.035 * Math.sin(t * 2.4), 0.05 * Math.sin(t * 2.4 + 0.9)), arm, 1, 1) },
    { fn: () => { RT.it3 = null; }, keepFrame: true, cam: [c - 0.85, h + 0.86, -8.88], cam2: [c - 0.7, h + 0.8, -8.72], look: [c + 0.22, h + 0.36, -7.45], look2: [c + 0.22, h + 0.31, -7.52], fov: 0.76, fov2: 0.7, dur: 4.4, n: '늙은 죄수', t: '등이 시려서 그래. 짚이 며칠째 젖어 있거든.', e: 'weary', each: t => hands3('hero', { p: [hd[0] + 0.05, hd[1] + 0.16, hd[2] + 0.2] }, arm, 1 - sst(0, 1, t), 1) },
    { fn: () => { place('keeper', c + 1.75, -3.35, Math.PI - 0.5); clk3(S, 16.4); }, cut: true, keepFrame: true, cam: [c + 3.1, h + 1.82, -1.0], cam2: [c + 2.8, h + 1.76, -1.3], look: [c + 0.82, h + 0.95, -5.8], fov: 0.88, dur: 7, t: '여호와께서 요셉과 함께하시고 그에게 인자를 더하사 전옥에게 은혜를 받게 하시매', ref: '창세기 39:21', fadeOut: 0.9 },
  ], () => { free3('hero'); RT.it3 = null; RT.dr3 = null; RT.drK = 0; clk3(S, 16.4); G.teleport(c - 0.2, -4.3, 0); HOME3(); place('keeper', KEEP3[0], KEEP3[1], KEEP3[2]); ok(); }, { cut: true }); }
const clk3 = (S, h) => { S.time = Math.max(S.time, S.time - S.time % 24 + h); };
const KEEP3 = [-24, 6.4, Math.PI];
/* 39:22 the keys: the jailer puts everything into his hand */
function keys3(S, G, then) { const x = -25.7, z = -2.5, h = hAt(x, z); place('keeper', x + 0.55, z, -Math.PI / 2);
  meet3(S, G, { a: 'keeper', b: 'hero', A: [x + 0.55, z, -Math.PI / 2], B: [x - 0.55, z, Math.PI / 2], W: [x, h + 1.14, z - 0.04], k: 'keys', dy: 0.05, snd: 'coins', dur: 7, music: 'j_hope', cam: [x - 1.75, h + 1.62, z + 1.7], cam2: [x - 1.5, h + 1.56, z + 1.5], look: [x, h + 1.14, z - 0.04], fov: 0.94, line: '전옥이 옥중 죄수를 다 요셉의 손에 맡기므로, 그 제반 사무를 요셉이 처리하고', ref: '창세기 39:22', fn: () => clk3(S, 18.2),
    more: [{ keepFrame: true, cam: [x + 1.35, h + 1.58, z + 1.45], cam2: [x + 1.1, h + 1.55, z + 1.25], look: [x - 0.42, h + 1.24, z], fov: 0.84, dur: 2.2, fadeOut: 0.8 }], end: () => place('keeper', KEEP3[0], KEEP3[1], KEEP3[2]) }, then); }

// ------------------------------------------------------------------ one dry bundle, two men (they pull at it through the bars, on both sides of the pier)
function tug3(t) { const x = -38.25, h = hAt(x, -5), s = 0.075 * Math.sin(t * 4.6), y = h + 1.08 + 0.02 * Math.sin(t * 9); RT.q3 = [x + s, y - h, -5.12, Math.PI / 2 + 0.06 * Math.sin(t * 4.6)]; hands3('prisA', null, [x + s - 0.47, y, -5.2], 0, 1); hands3('prisB', [x + s + 0.47, y, -5.2], null, 1, 0); }
function fight(S, G) { const x = -38.25, h = hAt(x, -5), A = FIGHT3.a, B = FIGHT3.b, tug = tug3; FQ3 = 1;
  const pair = () => { place('prisA', ...A, { act: 'hand3' }); place('prisB', ...B, { act: 'hand3' }); };
  cine([
    { fn: () => { pair(); G.teleport(x + 2.9, -2.9, -2.1); }, cut: true, keepFrame: true, cam: [x + 0.12, h + 1.85, -1.45], cam2: [x + 0.06, h + 1.78, -1.75], look: [x, h + 1.08, -5.5], fov: 1, dur: 3, n: NM.prisA, t: '이 마른 짚은 내가 먼저 봤다니까!', e: 'angry', each: tug },
    { keepFrame: true, cam: [x - 1.65, h + 1.7, -3.4], cam2: [x - 1.45, h + 1.66, -3.55], look: [x + 0.75, h + 1.16, -5.6], fov: 0.86, dur: 3, n: NM.prisB, t: '내 자리는 바닥에 물이 고였어! 이리 내!', e: 'angry', each: tug },
    { fn: () => { G.teleport(x + 1.6, -3.3, -2.3); cpose(null); }, keepFrame: true, cam: [x - 1.95, h + 1.8, -2.85], cam2: [x - 1.75, h + 1.74, -2.95], look: [x + 0.05, h + 1.05, -5.0], fov: 0.94, dur: 5.2, t: '요셉은 짚단을 받아 끈을 풀고, 반씩 나누어 건넸습니다.', each: t => {
        if (t < 1.3) { runHero(G.P, [x + 1.6, -3.3], [x, -4.42], sst(0, 1.3, t), 1.5); tug(t); return; }
        G.P.spd = 0; G.P.face = Math.PI; if (!G.P.cpose) { cpose('hand3', 0, true); G.sfx('rustle', { vol: 0.6 }); }
        const tk = sst(1.4, 1.9, t), low = sst(1.9, 2.5, t), sp = sst(2.7, 3.2, t), gv = sst(3.2, 4.0, t), y = lerp(1.08, 0.92, low), z = lerp(-5.12, -4.95, low) - 0.16 * gv; RT.q3 = sp > 0 ? [0, -9, 0, 0] : [x, y, z, Math.PI / 2]; RT.half3 = sp > 0 ? [[x - 0.16 - 0.36 * gv, h + y + 0.12 * gv, z], [x + 0.16 + 0.36 * gv, h + y + 0.12 * gv, z]] : null;
        hands3('hero', [x + lerp(0.3, 0.2, sp) + 0.3 * gv, h + y + 0.1 * gv, z + 0.13], [x - lerp(0.3, 0.2, sp) - 0.3 * gv, h + y + 0.1 * gv, z + 0.13], tk, tk); const lt = 1 - sst(1.5, 2.1, t) + sst(3.2, 3.9, t); hands3('prisA', null, [x - 0.62, h + 1.05, -5.26], 0, lt); hands3('prisB', [x + 0.62, h + 1.05, -5.26], null, lt, 0); if (sp > 0 && !RT.hf3) { RT.hf3 = 1; G.sfx('rope', { vol: 0.5 }); } } },
    { fn: () => { RT.half3 = null; RT.q3 = [0, -9, 0, 0]; RT.hf3 = 0; free3('hero'); pair(); free3('prisA', 'prisB'); G.teleport(x - 0.3, -4.2, Math.PI + 0.4); }, keepFrame: true, cam: [x - 0.45, h + 1.68, -2.7], cam2: [x - 0.5, h + 1.64, -2.85], look: [x - 0.98, h + 1.2, -5.7], fov: 0.84, dur: 3.6, n: NM.prisA, t: '…저쪽 더미에 마른 짚이 더 있어. 문만 열어 주면 우리도 나를게.', e: 'think' },
    { fn: () => { const c = C3X[1]; RT.dr3 = { 0: 1.55, 1: 0 }; RT.drK = 9; G.sfx('chain', { vol: 0.5 }); stand4(1); place('prisB', c - 0.55, -6.35, 0.3); place('prisA', C3X[0] - 0.2, -3.6, 0.9); }, cut: true, ...inside3(1), dur: 2.4, each: t => { pull3(1, t, 0.4, sst(0, 0.3, t) * (1 - sst(1.4, 1.9, t))); if (t > 0.4 && !RT.out4) { RT.out4 = 1; G.sfx('door'); } if (t > 1.5 && !RT.out3) { RT.out3 = 1; walkTo('prisB', C3X[1] - 0.25, -4.4, 1.3); } } },
    { fn: () => { const c = C3X[1]; free3('hero'); RT.dr3 = { 0: 1.55, 1: 1.55 }; place('prisB', c - 0.25, -4.7, 0); walkTo('prisB', c - 0.2, -3.3, 1.2, n => { n.face = n.homeFace = 0.15; }); G.teleport(c + 1.05, -3.85, -1.0); }, cut: true, keepFrame: true, cam: [C3X[1] + 1.95, h + 1.64, -4.8], cam2: [C3X[1] + 1.8, h + 1.6, -4.72], look: [C3X[1] - 0.08, h + 1.18, -3.4], fov: 0.96, dur: 3.6, flow: true, n: NM.prisB, t: '노인네 자리도 갈아 주자고. 밤마다 기침을 하던데.', e: 'tender' },
  ], () => { RT.out3 = RT.out4 = 0; RT.q3 = null; RT.half3 = null; RT.dr3 = null; RT.drK = 0; free3('hero', 'prisA', 'prisB'); place('prisA', C3X[0] - 0.2, -3.6, 0.9); place('prisB', C3X[1] - 0.2, -3.3, 0.15); forget3(S); FQ3 = 0; G.teleport(C3X[1] + 1.2, -3.8, -1.2); tick(S, 'fight'); flow3(S, 15); G.checkStep(); }, { cut: true }); }

// ------------------------------------------------------------------ the old man's wet straw: out with the dark, in with the gold
const STRAWK = () => { const L = GG.Labor.kit, wisp = w => L.mk('wisp3' + w, b => { const C = w ? [0x5e4f36, 0x4c3f2b, 0x6b5a3e] : [0xe0bc5c, 0xd2a644, 0xecd080]; b.sph(1, { s: [1.7, 0.45, 1.05], at: [0, 0.35, 0], n: 0.16, nf: 1.4, c: C[1], q: 12 }); for (let j = 0; j < 96; j++) { const a = L.hs(j) * 6.3, r = 2.2 * Math.sqrt(L.hs(j + 50)), q = L.hs(j + 90) * 3.2, x = Math.cos(a) * r, z = Math.sin(a) * r * 0.62, y = 0.35 + 0.5 * L.hs(j + 9); b.tube([[x - Math.cos(q) * 1.4, y - 0.15, z - Math.sin(q) * 1.0], [x, y + 0.12, z], [x + Math.cos(q) * 1.4, y - 0.2 * L.hs(j + 3), z + Math.sin(q) * 1.0]], 0.022, { c: C[j % 3], q: 3, qv: 2 }); } });
  const arms = (rig, x, y, z, w, k) => { L.palmTo(rig, 'L', [x + w, y, z], [0, -0.12, 0.03], k, [0.8, -1, -0.1]); L.palmTo(rig, 'R', [x - w, y, z], [0, -0.12, 0.03], k, [0.8, -1, -0.1]); };
  return { kd: 'strw', act: 'K', g: 'tap', T: [0.7, 1.15], hit: 0.42, n: 4, look: [0, 0.4, 0.5], w: 1.2, close: [0, 0.2, 0.6], wc: 0.8, snd: ['rustle', { vol: 0.7 }], bt: '걷어 내기', steps: ['걷어 내기', '걷어 내기', '깔아 주기', '깔아 주기'], say: ['', ''], endv: 2, keep: 1,
    pose(q, rig, c, t) { const a = c - 1, dry = q.i >= 2, s = q.i % 2 ? -1 : 1, F = [0.1 * s, 0.15, 0.68], S0 = dry ? [-0.42, 0.24, 0.42] : F, S1 = dry ? F : [0.46 * s, 0.24, 0.42], up = [0, 0.36, 0.46], O = c <= 1 ? L.kf(c, [[0, up], [1, S0]]) : L.kf(a, [[0, S0], [0.22, L.add(L.l3(S0, S1, 0.12), [0, dry ? 0.2 : 0.06, 0])], [0.62, L.add(S1, [0, 0.05, 0])], [0.8, S1], [1, up]]), low = L.clamp((0.5 - O[1]) / 0.4, 0, 1), w = 0.15 + 0.05 * Math.sin(L.clamp(a, 0, 1) * 9) * (dry ? 1 : 0.3);
      L.knees(rig, 1.0 - 0.2 * low, 0.34 + 0.2 * low); L.tors(rig, 0.32 + 0.16 * low + L.br(t), O[0] * 0.8, 0, 0.34, O[0] * 0.45); arms(rig, O[0], O[1], O[2], w, 1); q.hv = c > 1 && a > 0.1 && a < 0.7 || c <= 1 && c > 0.9 && dry; q.hp = O; },
    draw(q) { const a = L.clamp((q.c - 1.1) / 0.5, 0, 1), o = RT.old3 = RT.old3 && RT.old3.w !== undefined ? RT.old3 : { w: 1, d: 0 }; o.w = q.fin || q.i >= 2 ? 0 : 1 - 0.5 * (q.i + (q.c > 1 ? a : 0)); o.d = q.fin ? 1 : q.i < 2 ? 0 : 0.5 * (q.i - 2 + (q.c > 1 ? a : 0));
      const out = q.fin ? 2 : Math.min(2, q.i + (q.i < 2 && q.c > 1.66 ? 1 : 0)), left = 2 - (q.fin ? 2 : Math.max(0, q.i - 2 + (q.i >= 2 && (q.hv || q.c > 1.62) ? 1 : 0))); for (let j = 0; j < out; j++) L.put(wisp(1), [0.86, 0.02 + 0.07 * j, 0.36], [0, j * 1.7, 0], [0.8, 1.2, 0.9]); for (let j = 0; j < left; j++) L.put(wisp(0), [-0.76, 0.02 + 0.09 * j, 0.34], [0, j * 1.4, 0], [0.85, 1.4, 0.95]);
      if (q.hv) L.putW(wisp(q.i < 2 ? 1 : 0), L.add(L.mid(), [0, -0.1, 0]), [0, q.i, 0], [0.75, 1.15, 0.8]); },
    fx(q) { L.fx([q.i % 2 ? -0.2 : 0.2, 0.2, 0.6], 9, { c: q.i < 2 ? [0.4, 0.32, 0.2] : [0.93, 0.78, 0.42], sp: 0.5, up: 0.7, size: 0.022, g: 2.2, life: 0.9 }); } }; };
function oldStraw3(S, G, ok) { const c = C3X[2], h = hAt(c, -7), after = () => cine([
    { fn: () => { C3(S).straw = 1; RT.old3 = null; place('oldP', c - 0.36, -7.78, 0.2, { act: 'sitg' }); G.teleport(c + 0.56, -7.45, -1.0); cpose('tend3', 0, true); hands3('hero', [c + 0.18, h + 0.24, -7.36], [c + 0.3, h + 0.22, -7.2], 1, 1); }, cut: true, keepFrame: true, cam: [c + 0.16, h + 1.2, -4.75], cam2: [c + 0.13, h + 1.12, -5.0], look: [c + 0.08, h + 0.56, -7.7], fov: 0.82, dur: 4, each: t => { const s = 0.05 * Math.sin(t * 3) * (1 - sst(1.6, 2.4, t)); hands3('hero', [c + 0.14 + s, h + 0.23, -7.4], [c + 0.3 - s, h + 0.22, -7.24], 1, 1); }, n: '늙은 죄수', t: '마른 짚 냄새가 이렇게 좋은 줄 몰랐구나.', e: 'tender' },
    { keepFrame: true, cam: [c + 0.13, h + 1.12, -5.0], cam2: [c + 0.1, h + 1.0, -5.4], look: [c + 0.08, h + 0.56, -7.7], fov: 0.82, dur: 1.5, fadeOut: 0.5 },
  ], () => { free3('hero'); G.teleport(c - 0.3, -3.7, -1.9); HOME3(); RT.old3 = null; flow3(S, 18.1); ok(); }, { cut: true });
  RT.old3 = { w: 1, d: 0 }; place('oldP', c + 1.85, -6.15, -2.2, { act: 'sitg' }); const own = GG.Labor && GG.Labor.kit ? { K: STRAWK(), at: { x: c - 0.1, z: -7.05, f: Math.PI, cams: [[[c - 1.75, h + 1.35, -9.0], [c - 0.1, h + 0.5, -7.5], [c - 1.55, h + 1.25, -8.95], [c - 0.1, h + 0.42, -7.55], 0.78], [[c + 0.85, h + 1.0, -9.05], [c - 0.12, h + 0.24, -7.65], [c + 0.7, h + 0.92, -9.0], [c - 0.12, h + 0.2, -7.7], 0.62], [[c - 1.2, h + 1.15, -9.1], [c + 0.05, h + 0.62, -7.2], null, null, 0.66]] } } : {};
  mg('count', Object.assign({ title: '젖은 짚 갈기', hint: '썩은 짚을 걷어 내고 마른 짚을 깔아요.', need: 4, btn: '걷어 내기', onPress: () => G.sfx('rustle') }, own), after); }

// ------------------------------------------------------------------ 해 질 녘: the lamp is lit, the last bundle is laid right under it, the doors are shut
function lampFilm3(S, G, ok) { const h = hAt(-32.4, -4.9), P0 = [-31.8, -4.3], W = () => { const p = RT.lp3 || [LAMPP3[0], h + LAMPP3[1], LAMPP3[2]]; return [p[0] + 0.09, p[1] + 0.02, p[2] + 0.16]; }, f0 = Math.atan2(LAMPP3[0] - P0[0], LAMPP3[2] - P0[1]);
  cine([
    { fn: () => { C3(S).flow = 0; clk3(S, 18.3); G.teleport(P0[0], P0[1], f0); cpose('hand3', 0, true); hands3('hero', W(), null, 0, 0); RT.t3 = 0; RT.wick3 = 1; }, cut: true, keepFrame: true, cam: [-34.35, h + 1.62, -4.05], cam2: [-34.2, h + 1.6, -4.1], look: [-32.1, h + 1.4, -4.62], fov: 0.82, dur: 1.8, music: 'j_night', ask: [{ t: '불 붙이기', fn: () => { G.sfx('fire', { vol: 0.35, pitch: 1.4 }); } }], each: t => { const w = W(); hands3('hero', [w[0] + 0.12, w[1] - 0.06, w[2] + 0.12], null, sst(0.1, 0.8, t), 0); } },
    { fn: () => { C3(S).lamp = 1; }, keepFrame: true, cam: [-34.2, h + 1.6, -4.1], cam2: [-34.6, h + 1.55, -3.8], look: [-32.1, h + 1.4, -4.62], look2: [-32.2, h + 1.2, -4.65], fov: 0.82, dur: 2.2, each: t => { const w = W(); hands3('hero', w, null, 1 - sst(0.8, 1.5, t), 0); if (t > 0.9) RT.wick3 = 0; } },
    { fn: () => { free3('hero'); RT.wick3 = 0; G.teleport(-30.9, -3.5, -2.2); place('prisB', -34.6, -2.7, 1.9); npcSet('prisB', { prop: 'straw' }); RT.car3 = { 6: 1 }; walkTo('prisB', BUN3[6].s[0], BUN3[6].s[2] + 0.72, 1.7, n => { n.face = n.homeFace = Math.PI; npcSet('prisB', { prop: null }); RT.car3 = null; moveBun3('prisB', 6, 'put', 1.3, () => { bun3(S)[6] = 1; }); }); }, cut: true, keepFrame: true, cam: [-35.3, h + 1.6, -2.3], cam2: [-35.0, h + 1.55, -2.5], look: [-32.75, h + 0.96, -4.6], fov: 0.94, dur: 4.8, n: NM.prisB, t: '남은 한 단은 여기 얹어 둘게. 내일 아침에 깔면 되지.', e: 'calm' },
    { fn: () => { bun3(S)[6] = 1; RT.car3 = null; mv3().length = 0; npcSet('prisB', { prop: null }); HOME3(); RT.dr3 = { 0: 0, 1: 0, 2: 0 }; DOOR3[0] = DOOR3[1] = 1.3; RT.drK = 1.5; G.teleport(-27.4, -2.6, 2.2); G.sfx('door'); clk3(S, 19.6); }, cut: true, keepFrame: true, cam: [-27.2, h + 2.35, 1.6], cam2: [-28.6, h + 2.1, 0.4], look: [-33.0, h + 1.15, -5.0], look2: [-32.8, h + 1.2, -5.0], fov: 0.8, dur: 6, t: '해가 지고, 감방 문이 하나씩 닫혔습니다. 기둥에는 등잔이 걸려 있고, 그 밑에 마른 짚이 쌓여 있었습니다.', each: t => { if (t > 0.6 && t < 3.4) runHero(G.P, [-27.4, -2.6], [-20.9, -3.4], sst(0.6, 3.4, t), 1.9); }, fadeOut: 1 },
  ], () => { free3('hero'); RT.dr3 = null; RT.drK = 0; RT.wick3 = 0; C3(S).lamp = 1; bun3(S)[6] = 1; clk3(S, 19.6); ok(); }, { cut: true }); }

// ------------------------------------------------------------------ 39:23 the night of the fire
const cellOf3 = id => CELL_IDS.indexOf(id);
function fireStart(S, G) { const h = hAt(-32.6, -4.8), f = fs3(S), c1 = C3X[1]; f.st = 0; f.off = 0; f.p = [0.04, 0, 0]; f.b = [0, 0, 0]; f.n = 0; S.water = 0; HOME3(); Object.assign(L3, { st: 'hang', a: 0, v: 0 }); RT.fire3 = 1; RT.flash3 = 0;
  cine([
    { fn: () => { S.time = 23.6; G.teleport(-19.9, -8.0, Math.PI / 2); cpose('lie', 0, true); if (G.hand()) G.hold(null); G.sfx('wind', { vol: 0.5 }); }, cut: true, keepFrame: true, cam: [-30.2, h + 1.5, -2.5], cam2: [-30.9, h + 1.5, -3.1], look: [-32.55, h + 1.18, -4.95], look2: [-32.5, h + 1.3, -4.95], fov: 0.78, dur: 4.8, fadeIn: 0.9, music: 'j_dread', t: '깊은 밤, 마른 바람이 옥 마당을 훑고 지나갔습니다.', each: t => { L3.a = 0.62 * sst(0.6, 4.4, t) * Math.sin(t * 3.7); dust3(t); } },
    { keepFrame: true, cam: [-31.45, h + 2.08, -3.75], cam2: [-31.5, h + 2.0, -3.8], look: [-32.42, h + 1.98, -4.88], look2: [-32.44, h + 1.72, -4.86], fov: 0.5, dur: 1.7, each: t => { if (t < 0.95) L3.a = 0.66 * Math.sin((t + 4.8) * 3.9); else if (L3.st === 'hang') { Object.assign(L3, { st: 'fall', x: HOOK3[0] + Math.sin(L3.a) * CORD3, y: h + LAMPP3[1] + 0.02, z: LAMPP3[2], vx: 0.25, vy: 0, vz: 0.35, spin: 0 }); G.sfx('rope', { vol: 0.9 }); } } },
    { fn: () => { if (L3.st !== 'floor') Object.assign(L3, { st: 'fall', x: -32.4, y: h + 1.5, z: -4.78, vx: 0.1, vy: -1.2, vz: 0.45, spin: 0.6 }); }, keepFrame: true, cam: [-31.35, h + 0.92, -3.1], cam2: [-31.55, h + 0.95, -3.35], look: [-32.55, h + 0.52, -4.75], fov: 0.66, dur: 4.2, t: '등잔 줄이 툭 끊어졌습니다. 불이 마른 짚 위로 굴렀습니다.', each: t => { f.p[0] = Math.max(f.p[0], 0.04 + 0.46 * sst(1.0, 4, t)); } },
    { fn: () => { L3.st = 'floor'; f.off = 1; f.p[0] = Math.max(f.p[0], 0.5); place('prisB', c1 + 0.42, -5.75, 0.3, { act: 'hand3' }); hands3('prisB', [c1 + 0.02, h + 1.28, -5.56], [c1 + 0.76, h + 1.3, -5.56], 1, 1); G.sfx('crowd', { vol: 0.5 }); }, cut: true, keepFrame: true, cam: [c1 - 0.75, h + 1.5, -3.55], cam2: [c1 - 0.6, h + 1.5, -3.75], look: [c1 + 0.62, h + 1.32, -5.6], fov: 0.72, dur: 3.2, n: NM.prisB, t: '불이야! 짚에 불이 붙었어! 문 좀 열어 줘!', e: 'shout', each: t => { const k = 0.05 * Math.sin(t * 13); hands3('prisB', [c1 + 0.02, h + 1.28 + k, -5.56], [c1 + 0.76, h + 1.3 + k, -5.56], 1, 1); f.p[0] = Math.max(f.p[0], 0.5 + 0.06 * t); } },
    { fn: () => { G.teleport(-19.9, -8.0, Math.PI / 2); cpose('lie', 0, true); RT.glow3 = [-19.6, h + 1.7, -4.9, 6]; }, cut: true, keepFrame: true, cam: [-17.3, h + 1.15, -7.0], cam2: [-17.45, h + 1.2, -6.9], look: [-19.9, h + 0.5, -8.1], look2: [-19.7, h + 0.72, -7.8], fov: 0.76, dur: 2.5, each: t => { if (t > 0.45 && G.P.cpose && G.P.cpose.k === 'lie') cpose('sitg', 0, true); } },
    { fn: () => cpose(null), cut: true, keepFrame: true, cam: [-22.6, h + 1.7, -1.3], look: () => [G.P.x, h + 1.15, G.P.z], fov: 0.78, dur: 2.5, each: t => { const k = Math.min(1, t / 2.1), a = [[-19.2, -7.2], [-19.2, -4.6], [-21.6, -2.4]]; if (k < 0.45) runHero(G.P, a[0], a[1], k / 0.45, 4.4); else runHero(G.P, a[1], a[2], (k - 0.45) / 0.55, 4.4); }, e: 'fear' },
  ], () => { G.P.spd = 0; cpose(null); free3('prisB'); RT.glow3 = null; RT.fire3 = 0; L3.st = 'floor'; f.off = 1; f.p[0] = Math.max(0.5, Math.min(0.72, f.p[0])); if (!G.tool('jar')) G.giveTool('jar'); G.teleport(-21.6, -2.4, -0.7); GG.UI.quest(); G.save(true); }, { cut: true }); }
const dust3 = t => { if (Math.random() < 0.16 && GG.FX) GG.FX.list.push({ x: -26 + Math.random() * 3, y: 5 + Math.random() * 1.6, z: -4.6 + Math.random() * 3, vx: -3.4 - Math.random() * 2, vy: 0.1, vz: 0.2, life: 2.2, t: 0, size: 0.06 + 0.3 * Math.random(), c: [0.62, 0.55, 0.45], g: 0, a: 0.16, drag: 0 }); };
function lampFall3(dt, S) { if (L3.st !== 'fall') return; const h = hAt(-32.6, -4.8); L3.vy -= 9.4 * dt; L3.x += L3.vx * dt; L3.y += L3.vy * dt; L3.z += L3.vz * dt; L3.spin += dt * (L3.hit ? 5 : 3.4);
  const top = Math.abs(L3.x + 32.72) < 0.5 && L3.z < -4.6 ? h + 0.79 : L3.z < -4.36 && Math.abs(L3.x + 32.72) < 0.5 ? h + 0.45 : h + 0.03; if (L3.y < top) { L3.y = top; if (!L3.hit) { L3.hit = 1; Gm().sfx('thud', { vol: 0.7, pitch: 1.4 }); Gm().sfx('fire', { vol: 0.8 }); GG.FX.burst(L3.x, L3.y + 0.05, L3.z, 14, { c: [1, 0.72, 0.3], sp: 0.8, up: 1.1, size: 0.03, g: 3, life: 0.7 }); L3.vy = 0.9; L3.vz = 0.62; L3.vx = 0.16; } else if (top < h + 0.1) { L3.st = 'floor'; L3.hit = 0; Gm().sfx('bowl', { vol: 0.5 }); } else L3.vy = 0; }
  if (GG.Fire) GG.Fire.emit(L3.x, L3.y + 0.06, L3.z, 0.3, 0.05, dt); }
function fireTick(dt, S, G) { lampFall3(dt, S); const f = S.q.fire3; if (!f || f.st > 2) return; fs3(S); if (!GG.Cine.on && !RT.fire3 && L3.st !== 'floor') { L3.st = 'floor'; f.off = 1; } const go = !GG.UI.busy() && !GG.Cine.on;
  if (go && f.st === 0 && L3.st === 'floor' && !RT.fire3 && f.p[0] < 0.2) f.p[0] = 0.22; /* (embers in dry straw: it is never out before the wind has come; also heals a save that was left there) */
  if (L3.st === 'floor') flames3(S, dt); if (S.water > 3) { S.water = 3; G.UI.hud(); } // (a jar holds three good throws)
  STK3.forEach((q, k) => { if (f.p[k] > 0.02) { f.b[k] = Math.min(1, f.b[k] + dt * f.p[k] * 0.02); if (go && f.st < 2) f.p[k] = Math.min(1, f.p[k] + dt * 0.012); } });
  if (!go) return; f.c = (f.c || 0) - dt; if (f.c <= 0) { f.cn = f.cs === f.st ? (f.cn || 0) + 1 : 0; f.cs = f.st; f.c = f.cn < 3 ? 3 : 8; /* v58v the three cries once in quick turn, then now and then */ const L = f.st === 0 ? [['prisA', '불이야! 불!'], ['prisB', '여기야, 이 기둥 옆!'], ['prisD', '누구 없어요! 불이에요!']] : f.st === 1 ? [['oldP', '콜록… 콜록…'], ['prisA', '연기가 들어온다! 문!'], ['prisD', '여기요! 문 좀 열어 주세요!']] : [['prisA', '여기 물 간다!'], ['prisB', '이쪽부터 꺼!'], ['prisD', '더! 조금만 더!']]; const l = L[(f.k = (f.k || 0) + 1) % L.length]; N3(l[0], l[1]); }
  if (f.st === 2) crew3(dt, S, G, f); if (f.st >= 1 && f.p.every(v => v <= 0)) { f.st = 3; G.UI.quest(); fireOut(S, G); } }
/* the three men with jars: basin, fire, basin */
function crew3(dt, S, G, f) { [['prisA', 1], ['prisB', 0], ['prisD', 2]].forEach(([id, k0], i) => { const n = G.npc(id); if (!n) return; const H = (RT.crew3 || (RT.crew3 = {}))[id] || (RT.crew3[id] = { full: 1, w: 0 }); if (n.walk) return; if (H.w > 0) { H.w -= dt; if (H.w <= 0) { H.full = H.full ? 0 : 1; n.emote = null; } return; }
    const k = f.p[k0] > 0 ? k0 : f.p.findIndex(v => v > 0); if (k < 0) return; const q = H.full ? [STK3[k][0] + [0.5, 0.75, -0.3][i], STK3[k][1] + 1.75] : [SPOTS.basin[0] + 1.75 + 0.2 * i, SPOTS.basin[1] - 1.1 + 0.9 * i], d = Math.hypot(q[0] - n.x, q[1] - n.z);
    if (d > 0.5) { walkTo(id, q[0], q[1], H.full ? 2.7 : 3.3); if (S.npcPos) delete S.npcPos[id]; return; }
    if (H.full) { n.face = n.homeFace = Math.atan2(STK3[k][0] - n.x, STK3[k][1] - n.z); n.emote = { k: 'douse3', t: 0, dur: 1.2 }; H.w = 1.2; setTimeout(() => { if (!fire3(S)) return; splash3(n, STK3[k][0], STK3[k][1], 16); f.p[k] = Math.max(0, f.p[k] - 0.16); if (f.p[k] < 0.1) f.p[k] = 0; GG.UI.quest(); }, 520); } else { n.face = n.homeFace = Math.atan2(SPOTS.basin[0] - n.x, SPOTS.basin[1] - n.z); n.emote = { k: 'pick', t: 0, dur: 1.1 }; H.w = 1.1; if (Math.random() < 0.6) G.sfx('splash', { vol: 0.25 }); } }); }
/* he throws the jar: a stride and a half from the straw, facing it */
function douse3(S, G, k) { const p = G.P, [x, z] = STK3[k], f = fs3(S), a = Math.atan2(p.x - x, Math.max(0.6, p.z - z)), R0 = 1.75; stand3([x + Math.sin(a) * R0, Math.max(-4.55, z + Math.cos(a) * R0)], null, () => { p.face = Math.atan2(x - p.x, z - p.z); GG.UI.setBusy('pr3', true); jarOn3(1); cpose('douse3', 1.2, true); G.sfx('whoosh', { vol: 0.4 });
    setTimeout(() => { if (S.step !== 'c3_fire') return; S.water = Math.max(0, S.water - 1); G.UI.hud(); splash3(p, x, z, 34); setTimeout(() => { f.p[k] = Math.max(f.st === 0 ? 0.22 : 0, f.p[k] - 0.45); if (f.p[k] < 0.12) f.p[k] = 0; f.n++; GG.UI.quest(); }, 340); }, 500);
    setTimeout(() => { cpose(null); jarOn3(0); GG.UI.setBusy('pr3', false); if (f.st === 0 && f.n >= 2 && S.step === 'c3_fire') spread3(S, G); }, 1220); }); }
GG.Game.CTX.push(function (S) { const G = Gm(), p = G.P; if (!S || S.step !== 'c3_fire' || G.cineOn || p.act || RT.go3 || GG.UI.busy()) return null; const f = fs3(S), out = []; if (f.st > 2) return null;
  const at = (x, z, r, o) => { const d = Math.hypot(x - p.x, z - p.z); if (d < r) out.push(Object.assign({ d: d - 1, x, z, y: 0.8, story: true, noMagnet: true }, o)); };
  if (f.st !== 1) STK3.forEach(([x, z], k) => { if (f.p[k] > 0) at(x, z, 3.6, S.water > 0 ? { label: '물 끼얹기', key: 'douse' + k, use: () => douse3(S, G, k) } : { label: '물이 없어요', disabled: true, key: 'douseN' }); });
  if (f.st === 1) barsAll.forEach(([x, z], i) => at(x, z, 2.6, { label: '감방 문 열기', key: 'open3', use: () => openCells(S, G, i) }));
  return out.length ? out : null; });
/* the wind carries burning straw to the other two stacks: the smoke goes into the cells */
function spread3(S, G) { const f = fs3(S), h = hAt(-32.6, -4.8); cine([
    { fn: () => G.sfx('wind', { vol: 0.6 }), keepFrame: true, cam: [-30.6, h + 2.3, 1.4], cam2: [-30.9, h + 2.2, 1.0], look: [-32.7, h + 0.9, -5], look2: [-33.0, h + 0.95, -5], fov: 0.95, dur: 4.4, t: '바람이 다시 불어 불티가 옆 짚단으로 옮겨붙었습니다. 연기가 감방 안으로 밀려들었습니다.', each: t => { f.p[0] = Math.max(f.p[0], 0.55); if (t < 2.4 && GG.FX) for (const k of [1, 2]) if (Math.random() < 0.4) { const T = 0.9 + Math.random() * 0.3, x1 = STK3[k][0] + (Math.random() - 0.5) * 0.6; GG.FX.list.push({ x: -32.75, y: h + 0.9, z: -4.8, vx: (x1 + 32.75) / T, vy: 2.4 + 2.6 * T * 0.5, vz: 0.2 * (Math.random() - 0.5), life: T * 1.1, t: 0, size: 0.035 + 0.03 * Math.random(), c: [1, 0.62, 0.22], g: 5.6, a: 1, drag: 0 }); } for (const k of [1, 2]) f.p[k] = Math.max(f.p[k], 0.45 * sst(1.4, 4, t)); } },
  ], () => { f.st = 1; f.p = f.p.map((v, k) => Math.max(v, k ? 0.45 : 0.55)); GG.UI.quest(); G.save(true); N3('oldP', '콜록… 콜록… 문을…', 3); }); }
/* the bolt, the first door by his own hands; then the camera goes along the cells while the doors swing open and the men come out for the jars */
function pull3(i, t, a, k) { const c = C3X[i], E = [c + 0.8, -4.62], w = leaf3(i, 1.92, 1.16); RT.dr3[i] = 1.62 * sst(a, a + 1.6, t); hands3('hero', { p: [w[0] + 0.04, w[1], w[2] + 0.05] }, { p: [w[0] - 0.12, w[1] + 0.05, w[2] + 0.05] }, k, k); G_().P.x = E[0] + 0.4 * sst(a, a + 0.75, t); G_().P.z = E[1] + 0.52 * sst(a, a + 0.75, t); }
/* seen from inside the cell, over the prisoner's shoulder: his face, his two hands at the door, the daylight (or the fire) behind him */
const inside3 = i => { const c = C3X[i], h = hAt(c, -6); return { keepFrame: true, cam: [c - 0.95, h + 1.52, -8.35], cam2: [c - 0.9, h + 1.48, -8.1], look: [c + 0.6, h + 1.14, -5.0], fov: 0.9 }; };
const G_ = () => Gm(), stand4 = i => { const c = C3X[i]; G_().teleport(c + 0.8, -4.62, Math.atan2(-0.22, -0.98)); cpose('hand3', 0, true); };
function openCells(S, G, i) { const f = fs3(S), c = C3X[i], h = hAt(c, -4);
  cine([
    { fn: () => { RT.dr3 = { 0: 0, 1: 0, 2: 0, 3: 0 }; RT.drK = 9; G.hold && G.hold(null); stand4(i); place(CELL_IDS[i], c - 0.55, -6.35, 0.3); }, cut: true, ...inside3(i), dur: 1.4, e: 'fear', ask: [{ t: '빗장 당기기', fn: () => { G.sfx('chain'); } }], each: t => pull3(i, 0, 1, sst(0, 0.5, t)) },
    { fn: () => { G.sfx('door'); G.sfx('thud', { vol: 0.5 }); RT.drK = 9; }, keepFrame: true, cam: [c - 0.9, h + 1.48, -8.1], cam2: [c - 0.84, h + 1.46, -7.8], look: [c + 0.6, h + 1.14, -5.0], look2: [c + 0.36, h + 1.1, -4.6], fov: 0.9, dur: 2.1, e: 'fear', each: t => { pull3(i, t, 0.1, 1 - sst(0.75, 1.2, t)); if (t > 1.1 && !RT.o3) { RT.o3 = 1; if (CELL_IDS[i] !== 'oldP') walkTo(CELL_IDS[i], c + 0.1, -2.6, 3.4); } } },
    { fn: () => { free3('hero'); f.st = 2; RT.o3 = 0; G.teleport(-26.6, -3.0, -2.0); ['prisA', 'prisB', 'prisD'].forEach((id, j) => { const x = C3X[cellOf3(id)]; if (id !== CELL_IDS[i]) place(id, x + 0.1, -6.6, 0); npcSet(id, { prop: null }); }); place('oldP', C3X[2] - 0.2, -6.3, 0); }, cut: true, keepFrame: true, cam: [-23.4, h + 1.95, -0.6], cam2: [-34.6, h + 2.0, 0.2], look: [-26.4, h + 1.05, -5.0], look2: [-38.2, h + 1.05, -4.6], fov: 0.86, ease: 'inout', dur: 5, music: 'j_hope', t: '감방 문이 차례로 열렸습니다. 달아나는 사람은 없었습니다. 저마다 항아리를 들고 대야로 뛰었습니다.',
      each: t => { [[3, 0.2], [2, 1.0], [1, 1.8], [0, 2.6]].forEach(([k, a]) => { if (k !== i) RT.dr3[k] = 1.6 * sst(a, a + 1.1, t); if (t > a && !(RT.o4 || (RT.o4 = {}))[k]) { RT.o4[k] = 1; G.sfx('door', { vol: 0.6 }); } const id = CELL_IDS[k]; if (t > a + 0.7 && !(RT.o5 || (RT.o5 = {}))[k]) { RT.o5[k] = 1; if (id === 'oldP') walkTo(id, -28.4, 5.4, 1.2, n => { n.face = n.homeFace = 2.8; n.act = 'sitg'; }); else walkTo(id, SPOTS.basin[0] + 1.75 + cellOf3(id) * 0.15, SPOTS.basin[1] - 1 + cellOf3(id) * 0.6, 3.5); } }); if (t > 0.6) runHero(G.P, [-26.6, -3.0], [-30.6, 0.6], Math.min(1, (t - 0.6) / 1.4), 3.8); if (t > 2.1) G.P.spd = 0; } },
  ], () => { free3('hero'); RT.dr3 = null; RT.drK = 0; RT.o4 = RT.o5 = null; RT.o3 = 0; f.st = 2; RT.crew3 = { prisA: { full: 0, w: 0 }, prisB: { full: 0, w: 0 }, prisD: { full: 0, w: 0 } }; for (const id of ['prisA', 'prisB', 'prisD']) { npcSet(id, { prop: 'jar' }); const n = G.npc(id); if (n && n.z < -5.2) place(id, C3X[cellOf3(id)] + 0.1, -3.2, 0); } { const n = G.npc('oldP'); if (n && n.z < 3) { place('oldP', -28.4, 5.4, 2.8, { act: 'sitg' }); } } forget3(S); G.hold && G.hold('jar'); G.teleport(-31.4, 1.2, Math.PI); G.UI.hud(); GG.UI.quest(); G.save(true); }, { cut: true }); }
/* 동틀 녘: wet ash, open doors, everybody still there; the burnt arm; the jailer */
function fireOut(S, G) { const h = hAt(-30, 2), f = fs3(S), M = [-31.35, 1.15], W = [-31.35, 0.3], arm = [M[0] + 0.12, h + 0.62, M[1] - 0.5];
  const sitAll = () => { [['prisA', -33.0, 0.55, 0.9], ['prisD', -29.0, 0.6, -1.0], ['oldP', -28.4, 1.9, -1.4]].forEach(q => place(q[0], q[1], q[2], q[3], { act: 'sitg' })); place('prisB', W[0], W[1], 0, { act: 'sitg' }); for (const id of ['prisA', 'prisB', 'prisD']) npcSet(id, { prop: null }); };
  cine([
    { black: true, dur: 0.7, cam: [-26, h + 2, 5], look: [-31, h + 0.8, -1], fn: () => { RT.crew3 = null; S.day++; S.time = 5.8; G.hold && G.hold(null); RT.dr3 = { 0: 1.55, 1: 1.55, 2: 1.55, 3: 1.55 }; sitAll(); G.teleport(M[0], M[1] + 0.05, Math.PI); cpose('tend3', 0, true); hands3('hero', [arm[0] - 0.1, arm[1], arm[2] + 0.12], [arm[0] + 0.1, arm[1] - 0.02, arm[2] + 0.14], 1, 1); place('keeper', GATE3[0], GATE3[1] + 2.4, Math.PI); } },
    { keepFrame: true, cam: [-29.2, h + 1.6, 4.0], cam2: [-29.9, h + 1.5, 3.2], look: [-33.0, h + 0.95, -4.4], fov: 0.86, dur: 6, fadeIn: 1.1, music: 'j_hope', t: '동이 텄습니다. 불은 꺼졌고, 감방 문은 모두 열려 있었습니다.', each: t => { if (Math.random() < 0.12 && GG.FX) GG.FX.list.push({ x: -32.75 + (Math.random() - 0.5) * 0.5, y: h + 0.15, z: -4.85, vx: 0.05, vy: 0.4, vz: 0.05, life: 3, t: 0, size: 0.3, c: [0.62, 0.61, 0.6], g: -0.03, a: 0.2, drag: 0.2 }); } },
    { fn: () => { RT.t3 = 0; RT.it3 = [{ k: 'cloth', who: 'hero' }]; const n = body3('prisB'); if (n) n.act = 'arm3'; hands3('prisB', null, [arm[0] + 0.02, arm[1] - 0.04, arm[2] + 0.02], 0, 1); }, cut: true, keepFrame: true, cam: [M[0] + 1.45, h + 1.05, M[1] + 0.35], cam2: [M[0] + 1.3, h + 1.0, M[1] + 0.2], look: [M[0] - 0.02, h + 0.62, M[1] - 0.45], fov: 0.68, dur: 2.2, ask: [{ t: '덴 팔 감싸 주기', fn: () => G.sfx('rustle', { vol: 0.3 }) }], each: t => { hands3('hero', [arm[0] - 0.12, arm[1] + 0.03, arm[2] + 0.12], [arm[0] + 0.12, arm[1] - 0.05, arm[2] + 0.14], 1, 1); } },
    { fn: () => { f.band = 1; }, keepFrame: true, cam: [M[0] + 1.3, h + 1.0, M[1] + 0.2], cam2: [M[0] + 1.2, h + 1.0, M[1] + 0.1], look: [M[0] - 0.02, h + 0.68, M[1] - 0.55], fov: 0.64, dur: 5, n: NM.prisB, t: '등잔 밑에 짚을 쌓은 건 나야. …내 탓이다.', e: 'sad', each: t => { const a = t * 4.4, k = 1 - sst(2.6, 3.4, t); hands3('hero', [arm[0] - 0.1 + 0.05 * Math.sin(a) * k, arm[1] + 0.04 + 0.07 * Math.cos(a) * k, arm[2] + 0.12], [arm[0] + 0.12, arm[1] - 0.05, arm[2] + 0.14], 1, 1); if (t > 3.2) RT.it3 = null; } },
    { fn: () => { RT.it3 = null; }, cut: true, keepFrame: true, cam: [-31.0, h + 1.25, 2.0], cam2: [-31.1, h + 1.2, 1.8], look: [-33.0, h + 0.72, 0.5], fov: 0.66, dur: 4.6, n: NM.prisA, t: '문이 활짝 열렸는데 왜 안 나갔냐고? 물 나르느라 그럴 틈이 있었나.', e: 'happy' },
    { fn: () => { free3('hero'); G.teleport(M[0] + 0.2, M[1] + 0.35, 0.1); walkTo('keeper', -31.0, 4.0, 1.35, () => face('keeper', M[0], M[1])); G.sfx('door', { vol: 0.5 }); }, cut: true, keepFrame: true, cam: [-32.6, h + 1.75, -0.9], cam2: [-32.4, h + 1.7, -0.4], look: [-30.8, h + 1.1, 4.6], fov: 0.86, dur: 5.6, t: '날이 밝아 옥에 들어온 간수장은 그을린 기둥과 열린 문을 보았습니다.' },
    { fn: () => { place('keeper', -31.0, 2.75, Math.PI + 0.1); G.teleport(-31.12, 1.62, 0.1); }, cut: true, keepFrame: true, cam: [-31.62, h + 1.6, 0.55], cam2: [-31.54, h + 1.59, 0.72], look: [-30.98, h + 1.38, 2.75], fov: 0.62, dur: 9, t: '전옥은 그의 손에 맡긴 것을 무엇이든지 돌아보지 아니하였으니, 이는 여호와께서 요셉과 함께하심이라. 여호와께서 그의 범사에 형통케 하셨더라.', ref: '창세기 39:23', fadeOut: 1.2 }, // (over Joseph's shoulder: from the side the upright picture cut both men off and showed the old man between them)
  ], () => { S.q.fire3.st = 4; f.band = 1; free3('hero', 'prisB'); RT.dr3 = null; HOME3(); place('keeper', ...KEEP3); G.checkStep(); }); }
addPose('arm3', false, (r, p, t) => { MP.sitg(r, 0, t, {}); reach3(r); }, true); // (sitting, the burnt arm held out)

// ------------------------------------------------------------------ 40:4 he served them: the cup, the bread, the lamp
function washCup3(S, G, ok) { const [bx, bz] = SPOTS.basin, h = hAt(bx, bz), x = bx + 1.62, rim = [bx + 0.98, h + 0.98, bz];
  cine([{ fn: () => { G.hold && G.hold(null); G.teleport(x, bz, -Math.PI / 2); cpose('hand3', 0, true); RT.t3 = 0; RT.it3 = [{ k: 'cup', who: 'hero', dy: -0.05 }]; G.sfx('splash', { vol: 0.45 }); }, cut: true, keepFrame: true, cam: [bx + 0.7, h + 1.75, bz + 1.95], cam2: [bx + 0.85, h + 1.68, bz + 1.7], look: [bx + 1.25, h + 1.1, bz], fov: 0.66, dur: 3.4,
      each: t => { const a = t * 6, up = sst(2.3, 3.1, t), s = 1 - sst(2.0, 2.4, t), y = lerp(rim[1] - 0.02, rim[1] + 0.32, up); hands3('hero', [rim[0] + 0.14 + 0.04 * Math.cos(a) * s, y + 0.03 * Math.sin(a) * s, bz - 0.06], [rim[0] + 0.12 - 0.05 * Math.cos(a) * s, y - 0.02 + 0.04 * Math.sin(a) * s, bz + 0.1], sst(0, 0.5, t), sst(0, 0.5, t) * (1 - 0.7 * up)); if (Math.random() < 0.3 * s && GG.FX) GG.FX.burst(rim[0], y - 0.05, bz, 1, { c: [0.7, 0.86, 0.95], sp: 0.3, up: 0.2, g: 6, size: 0.03, life: 0.5 }); if (t > 1.5 && !RT.ps3) { RT.ps3 = 1; G.sfx('pour', { vol: 0.35 }); } } }],
    () => { RT.ps3 = 0; free3('hero'); RT.cup3 = 1; G.teleport(x + 0.1, bz, 0.8); GG.UI.toast('흙 묻은 잔을 씻고 맑은 물을 채웠어요'); ok(); }, { cut: true }); }
const OFF3 = () => { const c = C3X[3]; place('cupbearer', c - 1.35, -7.6, 0.5, { act: 'sitg' }); place('baker', c + 1.5, -7.9, -0.6, { act: 'sitg' }); };
function cupFilm3(S, G, ok) { const c = C3X[3], h = hAt(c, -5); RT.cup3 = 0;
  meet3(S, G, { a: 'hero', b: 'cupbearer', A: [c - 0.22, -4.72, Math.PI], B: [c + 0.12, -5.86, 0], W: [c - 0.1, h + 1.12, -5.31], k: 'cup', dy: -0.05, dur: 4.2, cam: [c - 1.15, h + 1.6, -3.75], cam2: [c - 1.05, h + 1.58, -3.9], look: [c + 0.1, h + 1.36, -5.86], fov: 0.9, /* (over his shoulder: the upright picture is only some 25 degrees wide, and both men stood outside it) */ line: '바로의 잔을 받들던 손이, 옥에서 물 한 잔을 받았습니다.',
    more: [{ fn: () => { const n = body3('cupbearer'); if (n) { n.act = null; n.emote = { k: 'drink', t: 0, dur: 1.6 }; } }, keepFrame: true, cam: [c + 1.0, h + 1.55, -4.2], look: [c + 0.12, h + 1.45, -5.86], fov: 0.8, dur: 1.8 }], // (the door post stood before his face)
    end: () => { G.teleport(c - 0.22, -4.55, Math.PI); OFF3(); flow3(S, 12.5); } }, ok); }
function breadFilm3(S, G, ok) { const c = C3X[3], h = hAt(c, -5); G.P.carry = null; RT.bsk3 = [c + 0.42, -4.5];
  meet3(S, G, { a: 'hero', b: 'baker', A: [c - 0.22, -4.72, Math.PI], B: [c + 0.12, -5.86, 0], W: [c - 0.1, h + 1.1, -5.31], k: 'loaf', dur: 4.4, cam: [c - 0.05, h + 1.6, -3.6], cam2: [c - 0.05, h + 1.58, -3.72], look: [c + 0.12, h + 1.36, -5.86], fov: 0.9, line: '왕의 떡을 굽던 손이, 옥에서 거친 보리떡을 받았습니다.',
    more: [{ fn: () => { const n = body3('baker'); if (n) { n.act = null; n.emote = { k: 'eat', t: 0, dur: 2.3 }; } }, keepFrame: true, cam: [c - 0.6, h + 1.52, -4.2], look: [c + 0.1, h + 1.32, -5.88], fov: 0.58, dur: 1.8 }],
    end: () => { RT.bsk3 = null; G.teleport(c - 0.22, -4.55, Math.PI); OFF3(); flow3(S, 19.4); } }, ok); }
/* 40:5 the night watch: the lamp comes to every cell, and somebody is seen asleep in its light */
const WATCH3 = ['키 큰 죄수는 등을 돌리고 코를 골았습니다.', '수염 긴 죄수는 베를 감은 팔을 가슴에 얹고 잠들었습니다.', '마른 짚 위에서, 노인의 숨소리가 고르고 편안했습니다.'];
function watch3(S, G, ok, i) { const c = C3X[i], h = hAt(c, -5), raise = t => hands3('hero', [c + 0.16, h + 1.42 + 0.02 * Math.sin(t * 2), -5.02], null, sst(0.1, 0.9, t), 0);
  if (i !== 3) { const id = CELL_IDS[i], b = [c + 0.5, -7.6]; cine([{ fn: () => { place(id, b[0], b[1], Math.PI / 2, { act: i === 2 ? 'sick3' : 'lie' }); G.teleport(c, -4.66, Math.PI); cpose('hand3', 0, true); }, cut: true, keepFrame: true, cam: [c + (i === 1 ? 1.9 : -1.9), h + 1.35, -9.0], cam2: [c + (i === 1 ? 1.75 : -1.75), h + 1.28, -8.95], look: [c + 0.05, h + 0.78, -6.2], fov: 0.84, dur: 3.2, t: WATCH3[i], each: raise, fadeOut: 0.35 }], () => { free3('hero'); HOME3(); G.teleport(c + 0.1, -4.55, Math.PI); ok(); }, { cut: true }); return; }
  cine([
    { fn: () => { place('cupbearer', c - 0.55, -7.05, Math.PI / 2, { act: 'lie' }); place('baker', c + 0.65, -8.1, Math.PI / 2, { act: 'lie' }); G.teleport(c, -4.66, Math.PI); cpose('hand3', 0, true); }, cut: true, keepFrame: true, cam: [c + 2.05, h + 1.45, -9.05], cam2: [c + 1.8, h + 1.35, -8.95], look: [c + 0.25, h + 0.78, -6.1], fov: 0.84, dur: 3.8, music: 'j_night', each: raise },
    { fn: () => G.teleport(c + 0.1, -4.66, Math.PI), keepFrame: true, cam: [c + 1.8, h + 1.35, -8.95], cam2: [c + 1.2, h + 1.8, -9.0], look: [c + 0.25, h + 0.78, -6.1], look2: [c - 0.1, h + 0.15, -7.4], fov: 0.84, fov2: 0.95, ease: 'out', dur: 7.5, /* (from the lamp at the bars the picture sinks to the two sleepers: the old one looked straight down at a bare patch of floor between them) */ t: '옥에 갇힌 애굽왕의 술 맡은 자와 떡 굽는 자 두 사람이 하룻밤에 꿈을 꾸니 각기 몽조가 다르더라.', ref: '창세기 40:5', each: raise, fadeOut: 1 },
  ], () => { RT.lamp3 = 0; free3('hero'); G.P.rig && (G.P.rig.cut = 1); ok(); }, { cut: true }); }

// ------------------------------------------------------------------ 40:23 two years, seen on one wall
/* the wall beside his bed: x -21.55, from the door side (right hand of the picture: the window) */
const WALL3 = { x: -21.545, z0: -6.62, y: 1.66 }, MARKN = 24;
const marks3 = S => { if (S.step === 'c3_wait') { const c = C3(S), i = PB(S).i; return Math.max(c.mk || 0, i > 3 ? MARKN : i > 2 ? 20 : i > 0 ? 8 : 0); } return between(S, 'c3_wait', 'c4_shave') ? MARKN : 0; };
const mark3 = i => [WALL3.z0 - (i % 8) * 0.085 - Math.floor((i % 8) / 4) * 0.05, WALL3.y - Math.floor(i / 8) * 0.26, (((i * 37) % 11) - 5) * 0.018]; // z, y of the middle, slant
function marksDyn3(list, S) { const k = marks3(S) + (RT.mk3 || 0); if (!between(S, 'c3_cell', 'c4_shave') || Math.abs(Gm().P.x + 20) > 40) return; const h = hAt(-20.6, -6.8);
  list.push({ mesh: mk('oldmarks', g => { for (let i = 0; i < 9; i++) g.box(0.006, 0.17 + 0.03 * Math.sin(i * 3), 0.011, { at: [0, 0.04 * Math.sin(i * 5), -i * 0.075], rx: 0.1 * Math.sin(i * 7), c: 0x8d7d62, j: 0 }); }), m: mat('oldmarks', WALL3.x + 0.002, h + 0.72, -6.9), shadow: false }); // (somebody else's, before him)
  if (k > 0) { const n = Math.floor(k + 0.001); for (let r = 0; r < 3; r++) { const c = Math.min(8, n - r * 8); if (c > 0) list.push({ mesh: mk('mkrow' + r + '_' + c, g => { for (let j = 0; j < c; j++) { const q = mark3(r * 8 + j); g.box(0.007, 0.2, 0.014, { at: [0, q[1], q[0]], rx: q[2], c: 0xefe3c4, j: 0 }); g.box(0.005, 0.19, 0.006, { at: [0, q[1], q[0] - 0.009], rx: q[2], c: 0x5e4c36, j: 0 }); } }), m: mat('mkrow' + r, WALL3.x + 0.003, h, 0), shadow: false }); }
    const part = k - n; if (part > 0.02 && n < MARKN) { const q = mark3(n); list.push({ mesh: mk('mk1', g => { g.box(0.007, 1, 0.014, { at: [0, -0.5, 0], c: 0xefe3c4, j: 0 }); }), m: mat('mk1', WALL3.x + 0.003, h + q[1] + 0.1, q[0], 0, q[2], 0, 1, 0.2 * part, 1), shadow: false }); } } }
/* the hand task: he stands close to the wall, the stone in his fist draws the line it leaves */
const WALLK = () => { const L = GG.Labor.kit, D = 0.46, base = q => MARKN - q.n; // (body space: +z = toward the wall, +x = toward the door)
  return { kd: 'mark', g: 'down', T: [0.75, 1.05], hit: 0.2, n: 4, keep: 1, snd: ['scratch', { vol: 0.8 }], bt: '새기기', say: ['', ''], endv: 2, look: [0, 1.3, 0.4], w: 1, close: [0, 1.35, 0.5], wc: 0.6,
    spot(q, i) { const m = mark3(Math.min(MARKN - 1, base(q) + i)), k = q.c > 1 && !q.fin ? L.clamp((q.c - 1.12) / 0.62, 0, 1) : 0; return [m[0] + 6.95, m[1] + 0.1 - 0.2 * k, D]; }, // where the point of the stone is
    pose(q, rig, c, t) { const a = c - 1, s = this.spot(q, q.i), off = c <= 1 ? 0.1 * (1 - L.clamp((c - 0.55) / 0.4, 0, 1)) : 0.1 * L.clamp((a - 0.78) / 0.2, 0, 1), y = c <= 1 ? L.lerp(s[1] - 0.16, s[1], L.ease(Math.min(1, c / 0.8))) : s[1];
      L.legs(rig, 0.05, 0.1, 0.08, 0.02); if (q.fin) { const u = L.ease(L.clamp(q.fin / 1.2, 0, 1)); L.tors(rig, 0.02 + L.br(t), -0.1 * (1 - u), 0, 0.04, 0.12 * u); L.palmTo(rig, 'R', L.l3([s[0], s[1], s[2] - 0.12], [-0.12, 1.42, D - 0.04], u), [0, -0.1, 0.03], 1, L.PO); L.palmTo(rig, 'L', [0.24, 0.86, 0.08], L.PALM, 1, [1, 0, -0.5]); return; }
      L.tors(rig, 0.05 + 0.05 * (1.4 - y) + L.br(t), 0.1 + 0.5 * s[0], 0, 0.05 + 0.5 * (1.4 - y), -0.3 * s[0]); L.palmTo(rig, 'R', [s[0] - 0.01, y + 0.012, s[2] - 0.075 - off], [0, -0.135, 0.03], 1, [0.9, -0.9, -0.1]); L.palmTo(rig, 'L', [0.27, 1.3, D - 0.03], [0, -0.1, 0.05], 1, [1, -0.7, 0]); },
    draw(q, c) { const w = L.mW(P_().rig.world[HBI.handR], [0, -0.145, 0.035]); if (!q.fin) L.putW(L.mk('flint3', b => { b.sph(0.34, { s: [0.8, 0.55, 1.15], e: 0.5, n: 0.2, nf: 1.7, c: 0x6d6a66, k: L.K.stone, q: 14 }); }), w, [0.5, 0, 0], 1); const k = q.fin ? 0 : c > 1 ? L.clamp((c - 1.12) / 0.62, 0, 1) : 0; RT.mk3 = q.fin ? MARKN - marks3(Gm().S()) : base(q) + q.i + k - marks3(Gm().S());
      if (k > 0 && k < 1 && Math.random() < 0.5) { const s = this.spot(q, q.i); L.fx([s[0], s[1], s[2] - 0.02], 1, { c: [0.93, 0.88, 0.76], sp: 0.12, up: 0.05, g: 2.4, size: 0.02, life: 0.7, a: 0.8 }); } },
    fx() { } }; };
function scratchWall(S, G, ok) { const h = hAt(-20.6, -6.8), z = -6.95, x = WALL3.x + 0.5, own = GG.Labor && GG.Labor.kit ? { K: WALLK(), at: { x, z, f: -Math.PI / 2, stay: 0, cams: [
      [[-19.55, h + 1.62, -9.0], [-21.35, h + 1.32, -7.0], [-19.75, h + 1.58, -8.85], [-21.4, h + 1.32, -7.0], 0.68], // three quarters from the window side: his face, the hand, the wall
      [[-20.35, h + 1.62, -8.15], [-21.5, h + 1.34, -6.95], [-20.45, h + 1.58, -8.0], [-21.5, h + 1.32, -6.96], 0.6], // the hand and the row of marks
      [[-19.7, h + 1.5, -7.6], [-21.5, h + 1.28, -6.9], [-19.2, h + 1.5, -7.9], [-21.45, h + 1.26, -6.95], 0.62], // all of them, his hand on the last
      [[-21.2, h + 1.52, -9.3], [-21.27, h + 1.36, -7.0], [-21.17, h + 1.5, -9.1], [-21.27, h + 1.35, -7.0], 0.6]] } } : {}; // along the wall: his face in profile, the hand on the wall before it
  C3(S).mk = 20; C3(S).flow = 0; S.time = Math.max(S.time, 9.5);
  mg('count', Object.assign({ title: '벽에 날들을 새기기', hint: '돌 조각으로 벽에 금을 그어 지난 달들을 세어요.', need: 4, btn: '새기기', onPress: () => G.sfx('scratch') }, own), () => { RT.mk3 = 0; C3(S).mk = MARKN; S.q.wReady = 1;
    cine([{ fn: () => { G.teleport(x + 0.35, z + 0.1, -Math.PI / 2); cpose('hand3', 0, true); hands3('hero', [WALL3.x + 0.1, h + 1.12, mark3(23)[0] - 0.02], null, 1, 0); }, cut: true, keepFrame: true, cam: [-18.35, h + 1.62, -8.95], cam2: [-18.7, h + 1.56, -8.72], look: [-21.35, h + 1.24, -6.72], fov: 0.78, dur: 5.4, t: '스물네 달. 벽의 금이 어느새 석 줄이 되었습니다.', each: t => hands3('hero', [WALL3.x + 0.1, h + 1.12, mark3(23)[0] - 0.02], null, 1 - sst(3.6, 4.6, t), 0), fadeOut: 0.5 }],
      () => { free3('hero'); clk3(S, 19.8); G.teleport(-20.1, -7.2, 2.2); GG.UI.quest(); ok && ok(); }, { cut: true }); }); }
/* the seasons: the same wall, light and dark going over it, one line after another (no picture of the town any more) */
const SEAS3 = ['나일 강이 불어나, 옥의 바닥까지 물이 스며들었습니다.', '물이 빠지고 씨 뿌리는 철이 왔습니다. 담 너머에서 농부들의 노랫소리가 들려왔습니다.', '거두는 철이 가고, 또 한 해가 갔습니다. 요셉을 부르는 사람은 없었습니다.'];
function season3(S, G, k, ok) { const h = hAt(-20.6, -6.8), from = k === 0 ? 0 : k === 1 ? 8 : 16, to = k === 0 ? 4 : k === 1 ? 16 : 20, D = 6.4, ps = [['sitHug', -20.55, -7.05, 0.5], ['lie', -19.9, -8.0, Math.PI / 2], ['sitHug', -20.4, -7.6, 0.9]];
  const show = j => { const q = ps[j]; G.teleport(q[1], q[2], q[3]); cpose(q[0], 0, true); }; let j = -1; C3(S).mk = from; C3(S).flow = 0;
  cine([{ fn: () => { show(0); S.q.wait = k; RT.mk3 = 0; RT.dr3 = { 4: 0 }; }, cut: true, keepFrame: true, cam: [-18.5, h + 1.62, -8.75], cam2: [-18.95, h + 1.55, -8.4], look: [-21.2, h + 1.0, -7.05], fov: 0.82, dur: D, fadeIn: 0.7, fadeOut: 0.7, music: 'j_court', t: SEAS3[k], each: t => { const u = Math.min(1, t / D), ph = u * 3; S.time = 7 + (ph % 1) * 20; const n = Math.min(2, Math.floor(ph)); if (n !== j) { if (j >= 0) show(n); j = n; } const m = lerp(from, to, sst(0.08, 0.92, u)), m0 = Math.floor(from + (RT.mk3 || 0)); RT.mk3 = m - from; if (Math.floor(m) > m0) G.sfx('scratch', { vol: 0.3 }); } }],
    () => { cpose(null); C3(S).mk = to; RT.mk3 = 0; RT.dr3 = null; S.day += 90; S.time = k === 2 ? 9.5 : 8.5; S.q.wait = k; G.teleport(-19.2, k === 2 ? -6.6 : -3.4, k === 2 ? -1.4 : 0); HOME3(); GG.UI.quest(); ok && ok(); }, { cut: true }); }
/* the river in the cells: a skin of brown water that goes down as it is carried out */
const flood3 = S => S.step === 'c3_wait' && PB(S).i === 0 ? 1 - (RT.fl3 || 0) : 0;
function floodDyn3(list, S, t) { const k = flood3(S); if (k <= 0.02) return; const e = RT.fle3 || (RT.fle3 = { alpha: true, shadow: false }); e.mesh = mk('flood3', g => { const n = 14; for (let i = 0; i < n; i++) for (let j = 0; j < 3; j++) { const X = u => -13.9 + u / n * 27.8, Z = v => -2.05 + v * 1.55, w = v => v === 3 ? 0.35 : 0; g.quadN([X(i), 0, Z(j) + w(j) * Math.sin(i * 1.7)], [X(i), 0, Z(j + 1) + w(j + 1) * Math.sin(i * 1.7)], [X(i + 1), 0, Z(j + 1) + w(j + 1) * Math.sin((i + 1) * 1.7)], [X(i + 1), 0, Z(j) + w(j) * Math.sin((i + 1) * 1.7)], { c: 0xffffff, sw: 1, j: 0 }); } });
  e.m = mat('flood3', -30, hAt(-30, -6) + 0.015 + 0.05 * k + 0.004 * Math.sin(t * 1.3), -7.4); e.color = [0.3, 0.33, 0.28, 0.5 * Math.min(1, k * 1.6)]; FL3.push(e); }
function bail3(S, G, ok) { const h = hAt(-35.5, -4), own = { at: { x: -36.3, z: -4.35, f: Math.PI / 2, cams: [[[-34.1, h + 1.35, -2.5], [-35.9, h + 0.55, -4.4], [-34.25, h + 1.3, -2.65], [-35.85, h + 0.5, -4.4], 0.74], [[-34.7, h + 0.95, -3.35], [-35.85, h + 0.35, -4.4], [-34.8, h + 0.9, -3.45], [-35.85, h + 0.32, -4.4], 0.66], [[-34.4, h + 1.15, -3.1], [-36.1, h + 0.75, -4.35], null, null, 0.62], [[-35.6, h + 1.4, -2.2], [-36.0, h + 0.5, -4.4], [-35.5, h + 1.35, -2.4], [-36.0, h + 0.5, -4.4], 0.74]] } };
  RT.fl3 = 0; const h3 = (id, x, z, f) => { place(id, x, z, f, { act: 'water' }); npcSet(id, { prop: 'jar' }); }; h3('prisA', -39.6, -3.6, 0.4); h3('prisB', -33.0, -3.4, 0.2); let n = 0;
  mg('count', Object.assign({ title: '물 퍼내기', hint: '나일 강이 불어 감방 바닥까지 물이 스며들었어요.', need: 6, btn: '퍼내기', onPress: () => { RT.fl3 = Math.min(0.94, ++n / 6); G.sfx('splash', { vol: 0.4 }); } }, own), () => { RT.fl3 = 1; cine([
      { fn: () => { npcSet('prisA', { prop: null }); npcSet('prisB', { prop: null }); place('prisA', -34.6, -3.3, -2.4); emote('prisA', 'wipeBrow', 2.6); place('prisB', -37.2, -3.5, 2.2); G.teleport(-35.9, -4.1, 0.6); }, cut: true, keepFrame: true, cam: [-36.9, h + 1.65, -1.3], cam2: [-36.7, h + 1.6, -1.6], look: [-35.3, h + 1.1, -4.0], fov: 0.76, dur: 4, n: NM.prisA, t: '발목까지 차올랐었는데… 이제 바닥이 보이네. 살았다!', e: 'happy' }],
    () => { season3(S, G, 1, () => { RT.fl3 = 0; ok(); }); }, { cut: true }); }); }
/* the old kitchen patch: grey and full of weeds → dug, with the ash of that night in it → watered → green for the two years */
const patch3 = S => between(S, 'f_years', 'c4_shave') && S.step !== 'c3_wait' ? 3 : S.step === 'c3_wait' ? (PB(S).i >= 3 ? 2 : C3(S).dug ? 1 : 0) : between(S, 'c3_cell', 'c3_three') ? 0 : -1;
/* v62 the bed is earth inside a ring of stones, and what he digs is what stays: the first ridge is the very one he raised under his hoe (same place, same clods), the others run beside it */
const BED3P = { x: -0.26, z: -0.1, r0: -1.43, dr: 0.78 }, SPR3 = k => mk('sprout3' + k, g => { const q = k > 2 ? 1.15 : 0.62, up = k > 2 ? 1.5 : 0.55; for (let i = 0; i < 20; i++) { const u = BED3P.r0 + (i % 4) * BED3P.dr, v = BED3P.z - 0.86 + Math.floor(i / 4) * 0.43; for (let l = 0; l < 5; l++) g.sph(0.1 * q, 6, 4, { at: [u + Math.cos(l * 1.26 + i) * 0.085 * q, 0.08 + (0.07 + (l % 2) * 0.05) * up, v + Math.sin(l * 1.26 + i) * 0.085 * q], s: [0.75, 1.4 * up / q, 0.5], ry: l * 1.26, c: [0x5a9a3a, 0x6cae48, 0x4d8a34][l % 3], j: 0.06 }); } });
function patchDyn3(list, S) { const k = patch3(S); if (k < 0) return; const [x, z] = PATCH3, y = hAt(x, z), LR = GG.Labor && GG.Labor.ridge;
  list.push({ mesh: mk('patch3b' + Math.min(k, 2), g => { const soil = [0x9a8466, 0x6c5038, 0x543c28][Math.min(k, 2)]; g.sph(1, 28, 8, { at: [BED3P.x, -0.012, BED3P.z], s: [1.72, 0.055, 1.36], c: soil, j: 0.05 });
    for (let i = 0; i < 26; i++) { const a = i / 26 * 6.2832, r = 0.095 + 0.03 * Math.sin(i * 2.3); g.sph(r, 6, 4, { at: [BED3P.x + Math.cos(a) * 1.72, 0.03, BED3P.z + Math.sin(a) * 1.36], s: [1.15, 0.75, 1], ry: i, c: [0xb3a68c, 0xa29478, 0xc0b296][i % 3], j: 0.08 }); }
    if (!k) { for (let i = 0; i < 12; i++) g.sph(0.1 + 0.03 * (i % 3), 6, 4, { at: [BED3P.x - 1.2 + (i * 0.97) % 2.4, 0.035, BED3P.z - 0.8 + (i * i * 0.37) % 1.6], s: [1.3, 0.35, 1], ry: i, c: [0x9c8a6a, 0x8f7e60, 0xa5946f][i % 3], j: 0.1 }); for (let i = 0; i < 9; i++) for (let l = 0; l < 4; l++) g.cyl(0.004, 0.012, 0.22 + 0.06 * (l % 2), 3, { at: [BED3P.x - 1.05 + (i * 0.71) % 2.3, 0.1, BED3P.z - 0.8 + (i * 0.47) % 1.6], rz: 0.3 * Math.sin(l * 1.7 + i), rx: 0.3 * Math.cos(l * 1.7 + i), c: [0xa89a58, 0x8c8a4c][l % 2] }); } }), m: mat('patch3', x, y, z), outline: true });
  if (LR) { if (k > 0) { const L = [7, 11, 11, 8]; for (let i = 0; i < 4; i++) list.push({ mesh: LR(L[i]), m: mat('ridge3' + i, x + BED3P.r0 + i * BED3P.dr, y, z + BED3P.z, Math.PI / 2), outline: true, shadow: true }); } else if (RT.dig3) list.push({ mesh: LR(5), m: mat('ridge30', x + BED3P.r0, y, z + BED3P.z, Math.PI / 2), outline: true, shadow: true }); }
  if (k >= 2) list.push({ mesh: SPR3(k), m: mat('sprout3', x, y, z), outline: true }); }
function dig3(S, G, ok) { const h = hAt(...PATCH3), [x, z] = PATCH3; mg('count', { title: '흙 일구기', hint: '돌을 골라내고, 불탄 자리의 재를 섞어 일궈요.', need: 5, btn: '일구기', onPress: () => G.sfx('dig'), at: { x: x - 2.15, z: z - 0.1, f: Math.PI / 2, cams: [[[x + 0.7, h + 1.75, z + 2.7], [x - 1.5, h + 0.8, z - 0.1], [x + 0.5, h + 1.7, z + 2.5], [x - 1.5, h + 0.78, z - 0.1], 0.8], [[x + 0.1, h + 1.15, z + 1.7], [x - 1.25, h + 0.35, z - 0.1], [x, h + 1.1, z + 1.6], [x - 1.25, h + 0.32, z - 0.1], 0.72], [[x + 0.75, h + 1.75, z + 1.7], [x - 1.65, h + 0.62, z - 0.1], [x + 0.55, h + 1.6, z + 1.5], [x - 1.65, h + 0.66, z - 0.1], 0.78], [[x - 0.2, h + 1.8, z - 2.9], [x - 1.6, h + 0.8, z], [x - 0.35, h + 1.7, z - 2.7], [x - 1.6, h + 0.78, z], 0.8]] } }, () => { RT.dig3 = 1; fade(() => { RT.dig3 = 0; C3(S).dug = 1; G.S().time = Math.min(20, S.time + 1.5); G.teleport(x - 2.25, z - 0.1, Math.PI / 2); }, () => { GG.UI.toast('검은 재가 흙에 섞였어요 · 이제 물을 주면 돼요'); ok(); }); }); }
function waterPatch3(S, G, ok) { const [x, z] = PATCH3, h = hAt(x, z); cine([{ fn: () => { G.teleport(x - 0.2, z + 2.0, Math.PI); jarOn3(1); cpose('pour3', 3.2, true); RT.t3 = 0; }, cut: true, keepFrame: true, cam: [x + 2.5, h + 1.5, z + 1.5], cam2: [x + 2.2, h + 1.42, z + 1.4], look: [x - 0.1, h + 0.85, z + 1.45], fov: 0.72, dur: 3.2, each: t => { if (G.P.cpose) G.P.cpose.t = Math.min(3.19, t); RT.pour3 = t > 1.3 && t < 2.4 ? { to: [x - 0.14 + 0.1 * Math.sin(t * 5), h + 0.12, z + 1.12], k: win3(t, 1.3, 1.45, 2.2, 2.4) } : null; if (t > 1.25 && !RT.ps3) { RT.ps3 = 1; G.sfx('pour', { vol: 0.6 }); } }, fadeOut: 0.4 }], () => { RT.pour3 = null; RT.ps3 = 0; cpose(null); jarOn3(0); S.water = Math.max(0, S.water - 1); G.UI.hud(); G.hold && G.hold(null); farewell3(S, G, () => season3(S, G, 2, ok)); }, { cut: true }); }
/* the old man goes free: he says good-bye at the gate and walks out on his own feet */
function farewell3(S, G, ok) { const gx = GATE3[0], gz = GATE3[1], h = hAt(gx, gz);
  cine([
    { fn: () => { S.q.oldGone = 0; place('oldP', gx - 0.35, gz - 1.6, Math.PI - 0.3); G.teleport(gx + 0.3, gz - 2.75, -0.35); clk3(S, 17.2); }, cut: true, keepFrame: true, cam: [gx + 1.9, h + 1.65, gz - 3.6], cam2: [gx + 1.6, h + 1.6, gz - 3.4], look: [gx - 0.2, h + 1.25, gz - 1.7], fov: 0.72, dur: 5, music: 'j_hope', n: '늙은 죄수', t: '이 다리로 걸어 나갈 줄은 몰랐네. 자네가 갈아 준 마른 짚 덕분이야.', e: 'tender' },
    { fn: () => { emote('oldP', 'bow', 1.6); setTimeout(() => { if (GG.Cine.on) walkTo('oldP', gx - 0.2, gz + 6.5, 0.95); }, 1500); G.sfx('door'); }, keepFrame: true, cam: [gx + 1.55, h + 1.7, gz - 6.1], cam2: [gx + 1.2, h + 1.65, gz - 5.6], look: [gx, h + 1.1, gz - 0.8], look2: [gx - 0.1, h + 1.15, gz + 0.6], fov: 0.78, dur: 6.4, t: '그해, 노인이 풀려났습니다. 요셉은 열린 문으로 멀어지는 뒷모습을 오래 배웅했습니다.', fadeOut: 0.9 },
  ], () => { S.q.oldGone = 1; G.npcShow('oldP', false); ok(); }, { cut: true }); }

// ------------------------------------------------------------------ 41:1 the evening that ends the two years
/* he walks the last steps to the yard wall, turns, sits down against it; the sun goes behind the west wall, night falls on the yard. Then Pharaoh's night. */
const LEAN3 = [-15.66, 3.4];
function yearsEnd(S, G) { const [x, z] = LEAN3, h = hAt(x, z), p = G.P, a = [p.x, p.z], to = [x - 0.55, z], d = Math.hypot(to[0] - a[0], to[1] - a[1]), W = Math.max(0.6, d / 1.45), day = S.time % 24, late = day >= 16.6 && day < 18.6, T0 = S.time - day + (late ? day : 17.5), D = W + 9.5; let st = 0; RT.ey3 = 0;
  if (G.hand && G.hand()) G.hold(null);
  cine([
    { fn: () => { S.time = T0; if (GG.Life) GG.Life.goal(null); S.wp = null; }, keepFrame: true, fadeIn: late ? 0 : 0.9, cam: [-21.5, h + 1.62, 0.55], cam2: [-19.5, h + 1.18, 1.75], look: [-16.3, h + 1.0, 3.3], look2: [-15.9, h + 0.78, 3.38], fov: 0.8, dur: D, music: 'j_prison', t: '해가 옥 담 너머로 기울었습니다.',
      each: t => { S.time = T0 + 1.1 * Math.min(1, t / D);
        if (t < W) { if (d > 0.08) runHero(p, a, to, sst(0, 1, t / W), 1.45); }
        else if (t < W + 1.0) { const u = sst(0, 1, (t - W) / 1.0); p.spd = 0; p.x = lerp(to[0], x, u); p.z = z; let df = -Math.PI / 2 - p.face; df = Math.atan2(Math.sin(df), Math.cos(df)); p.face += df * Math.min(1, u * 1.2); }
        else if (!st) { st = 1; p.x = x; p.z = z; p.face = -Math.PI / 2; p.spd = 0; cpose('leanSit3', 0, true); } } },
    { fn: () => { p.x = x; p.z = z; p.face = -Math.PI / 2; cpose('leanSit3', 0, true); }, keepFrame: true, cam: [-17.75, h + 0.62, 2.55], cam2: [-17.55, h + 0.66, 2.7], look: [x - 0.1, h + 0.98, z], fov: 0.62, dur: 7, t: '날이 저물고, 옥 마당에 밤이 내렸습니다.', each: t => { S.time = T0 + 1.1 + 1.5 * Math.min(1, t / 6.4); RT.ey3 = 0.95 * sst(3.4, 5.6, t); }, fadeOut: 1.3 },
  ], () => { cpose(null); RT.ey3 = 0; p.spd = 0; cinPharaohDream(S, G); }); }

// ------------------------------------------------------------------ every frame
const busy3 = S => S.step === 'c3_charge' ? (PB(S).i === 3 ? ['prisA', 'prisB'] : []) : S.step === 'c3_fire' ? ['prisA', 'prisB', 'prisD', 'oldP'] : [];
function prTick(dt, S) { { const L = S ? busy3(S) : []; for (const id of ['prisA', 'prisB', 'prisD', 'oldP']) { const m = Gm().npc(id); if (!m) continue; const on = L.includes(id); if (on) m.noTalkNow = m.wk3 = true; else if (m.wk3) m.noTalkNow = m.wk3 = false; } } /* (no chat with a bundle on the shoulder, or in the middle of a fire) */
  if (!S || !/^c3_/.test(S.step || '')) { if (RT.lamp3) { RT.lamp3 = 0; Gm().P.holdProp = null; } RT.go3 = null; return; } const G = Gm(), p = G.P; if (RT.busy3 && RT.t > RT.busy3) RT.busy3 = 0;
  if (RT.go3) { const q = RT.go3; q.t += dt; const k = Math.min(1, q.t / q.D); p.act = null; if (Math.hypot(q.to[0] - q.a[0], q.to[1] - q.a[1]) > 0.06) runHero(p, q.a, q.to, k, 2.2); if (k >= 1) { p.spd = 0; p.vx = p.vz = 0; if (q.f !== null && q.f !== undefined) p.face = q.f; RT.go3 = null; GG.UI.setBusy('pr3', false); q.then && q.then(); } }
  { const L = mv3(); for (let i = L.length - 1; i >= 0; i--) { const m = L[i]; m.t += dt; if (m.t >= m.D) { L.splice(i, 1); if (m.who === 'hero') { cpose(null); GG.UI.setBusy('pr3', false); } else { const n = body3(m.who); if (n) n.emote = null; } m.then && m.then(); } } }
  const c = C3(S); if (c.flow && !GG.Cine.on && !GG.UI.busy()) { if (S.time < c.flow) S.time = Math.min(c.flow, S.time + dt * 0.62); else c.flow = 0; }
  if (RT.lamp3) { if (!GG.Cine.on || S.step === 'c3_days') p.holdProp = 'claylamp'; if (p.rig && GG.Fire) { const w = p.rig.world[HBI.handR]; if (w && isFinite(w[13])) { RT.hl3 = [w[12] + Math.sin(p.face) * 0.13, w[13] + 0.06, w[14] + Math.cos(p.face) * 0.13]; GG.Fire.emit(RT.hl3[0], RT.hl3[1], RT.hl3[2], 0.09, 0.008, dt); } } } else if (p.holdProp === 'claylamp') p.holdProp = null;
  if (S.step === 'c3_fire') { fireTick(dt, S, G); return; } RT.crew3 = null;
  if (S.step === 'c3_charge' && !GG.Cine.on && (PB(S).i === 3)) helpTick3(dt, S, G);
  const n = now3(S); if (n && n.B.by && !GG.UI.busy() && !GG.Cine.on && !RT.busy3 && !RT.go3 && !mv3().length && n.B.by(S)) pass3(S, G); }
const BASKM = g => { g.lathe([[0.001, 0], [0.15, 0], [0.19, 0.05], [0.215, 0.12], [0.225, 0.165], [0.205, 0.168], [0.19, 0.12], [0.001, 0.1]], 18, { c: 0xb08a4a, ds: true, j: 0.05 }); for (let i = 0; i < 6; i++) { const a = i * 1.05 + 0.3, r = i ? 0.115 : 0; g.sph(1, 12, 8, { at: [Math.cos(a) * r, 0.175 + (i ? 0 : 0.03), Math.sin(a) * r], s: [0.062, 0.036, 0.062], c: 0xd0a060, j: 0.05 }); } };
const bedM = wet => mk(wet ? 'bedW3' : 'bedD3', g => { const C = wet ? [0x5e4f36, 0x4c3f2b, 0x6b5a3e, 0x574a34] : [0xe0bc5c, 0xd2a644, 0xecd080, 0xc89a3c]; g.sph(1, 18, 6, { at: [0, 0, 0], s: [1.02, wet ? 0.05 : 0.1, 0.5], c: C[1], j: 0.12 }); for (let i = 0; i < 170; i++) { const a = i * 2.4, r = Math.sqrt(i / 170), x = Math.cos(a) * r * 1.02, z = Math.sin(a) * r * 0.5; g.cyl(0.005, 0.007, 0.26 + 0.1 * (i % 3), 3, { at: [x, (wet ? 0.045 : 0.095) * Math.sqrt(Math.max(0, 1 - r * r)) + 0.012 + 0.008 * (i % 3), z], rz: PI / 2 + 0.1 * Math.sin(i * 3), ry: i * 1.31, c: C[i % 4] }); } });
function prDyn(list, S, G, t) { FL3.length = 0; doorsDyn3(list, S, G); if (Math.hypot(G.P.x + 30, G.P.z + 8) < 60) { const bed = (wet, k) => { if (k > 0.02) list.push({ mesh: bedM(wet), m: mat('bed3' + wet, C3X[2] - 0.05, hAt(C3X[2], -7.7) + 0.01, -7.72, 0.04, 0, 0, 0.35 + 0.65 * k, 0.3 + 0.7 * k, 0.35 + 0.65 * k), outline: true }); }, wet = between(S, 'c3_cell', 'c3_charge') && !(S.step === 'c3_charge' && C3(S).straw), o = RT.old3; if (o) { bed(true, o.w || 0); bed(false, o.d || 0); } else bed(wet, 1); } if (RT.nightCup) { items3(list); return; } if (!between(S, 'c3_cell', 'c4_shave') || Math.hypot(G.P.x + 30, G.P.z - 2) > 90) return; marksDyn3(list, S); patchDyn3(list, S); bundlesDyn3(list, S); lampDyn3(list, S, t || RT.t); traces3(list, S); bandage3(list, S); items3(list); floodDyn3(list, S, t || RT.t);
  if (RT.cup3 && G.P.rig && !GG.Cine.on) { const p = palm3('hero', 'R'); if (p) list.push({ mesh: item3('cup'), m: mat('cup3', p[0], p[1] - 0.05, p[2], G.P.face), outline: true }); }
  if (!RT.bsk3 && (S.step === 'c3_charge' ? !fed3(S) && G.P.carry !== 'basket' : S.step === 'c3_days' && PB(S).i < 3)) list.push({ mesh: mk('bsk3', BASKM), m: mat('bskT3', -33.7, hAt(-33.7, 7) + 0.86, 7, 0.4), outline: true });
  if (RT.bsk3) list.push({ mesh: mk('bsk3', BASKM), m: mat('bsk3', RT.bsk3[0], hAt(...RT.bsk3), RT.bsk3[1]), outline: true });
  if (RT.half3) RT.half3.forEach((p, i) => list.push({ mesh: bunMesh(0), m: mat('half3' + i, p[0], p[1], p[2], 1.57 + (i ? -0.12 : 0.12), 0, 0, 0.5, 0.42, 0.66), outline: true }));
  if (RT.wick3) { const p = palm3('hero', 'R'); if (p) { const f = G.P.face, q = [p[0] + Math.sin(f) * 0.13, p[1] + 0.05, p[2] + Math.cos(f) * 0.13]; ropeSeg(list, 'wick3', p, q, 0xd2a644); if (GG.Fire) GG.Fire.emit(q[0], q[1], q[2], 0.12, 0.01, 0.033); } }
  if (RT.pour3 && RT.pour3.k > 0.05 && G.P.rig) { const M = GG.Grasp.place(Q3m().m, Object.assign(Q3m().o, { rig: G.P.rig, face: G.P.face, y: G.P.y, scale: 1, kind: 'jarHang', act: 'pour3' })) ? Q3m().m : null; if (M) { const a = [M[12] + M[4] * 0.05, M[13] + M[5] * 0.05 - 0.02, M[14] + M[6] * 0.05], b = RT.pour3.to, m = [lerp(a[0], b[0], 0.45), lerp(a[1], b[1], 0.3), lerp(a[2], b[2], 0.7)]; for (const [i, u, v] of [[0, a, m], [1, m, b]]) { const dx = v[0] - u[0], dy = v[1] - u[1], dz = v[2] - u[2], L = Math.hypot(dx, dy, dz) || 1e-3, w = 0.55 * RT.pour3.k * (1 + 0.12 * Math.sin(t * 40 + i)); list.push({ mesh: mk('water3', g => g.cyl(0.022, 0.026, 1, 7, { base: true, c: 0xa9d4e6, j: 0 })), m: mat('water3' + i, u[0], u[1], u[2], Math.atan2(dx, dz), Math.acos(clamp(dy / L, -1, 1)), 0, w, L, w), shadow: false }); } if (Math.random() < 0.4 && GG.FX) GG.FX.burst(b[0], b[1] + 0.02, b[2], 1, { c: [0.72, 0.88, 0.96], sp: 0.35, up: 0.5, g: 6, size: 0.022, life: 0.35 }); } } }

// ------------------------------------------------------------------ the steps
const beats3 = id => ({ obj: obj3, list: () => [], target: tgt3, check: S => PB(S).i >= BEAT3[id].length });
const enter3 = (S, G) => { stage(S, G); HOME3(); jarOn3(0); RT.dr3 = RT.q3 = RT.half3 = RT.it3 = RT.pour3 = RT.bsk3 = RT.go3 = RT.car3 = RT.crew3 = null; RT.old3 = RT.glow3 = null; RT.hc3 = undefined; for (const k in HELP3) delete HELP3[k].i; RT.cup3 = RT.wick3 = RT.fire3 = RT.mk3 = 0; mv3().length = 0; GG.UI.setBusy('pr3', false); Object.assign(L3, { st: 'hang', a: 0 }); };
Object.assign(steps.c3_cell, beats3('c3_cell'), { done(S, G, next) { S.q.cellLock = 0; S.q.chain = 0; S.day++; S.time = 6.6; G.setOutfit('josephPrisoner'); next(); } });
Object.assign(steps.c3_keeper, beats3('c3_keeper'), {
  enter(S, G, re) { enter3(S, G); S.q.cellLock = 0; S.q.chain = 0; if (!G.tool('jar')) G.giveTool('jar'); if (re) return; S.q.gave = {}; S.water = 0; const h = hAt(-19, -5), x = C3X[4], z = -2.9;
    cine([
      { fn: () => { RT.dr3 = { 4: 0 }; RT.drK = 2.6; if (G.hand()) G.hold(null); G.setOutfit('josephFettered'); G.teleport(x - 0.5, -8.1, 0.12); cpose('sitg', 0, true); place('keeper', x + 0.1, -4.1, Math.PI); }, cut: true, keepFrame: true, cam: [x - 1.45, h + 1.85, -9.35], cam2: [x - 1.35, h + 1.72, -9.2], look: [x + 0.05, h + 0.85, -6.6], fov: 1, dur: 5, fadeIn: 1, music: 'j_prison', t: '아침이 되자 간수장이 감방 문을 열었습니다.', each: t => { if (t > 0.9 && !RT.o3) { RT.o3 = 1; RT.dr3[4] = 1.9; G.sfx('chain', { vol: 0.5 }); G.sfx('door'); } if (t > 2.1 && RT.o3 === 1) { RT.o3 = 2; walkTo('keeper', x - 0.42, -7.05, 1.2, n => { n.face = n.homeFace = Math.PI; }); } } },
      { fn: () => { RT.o3 = 0; place('keeper', x - 0.42, -7.05, Math.PI, { act: 'tend3' }); hands3('keeper', [x - 0.34, h + 0.2, -7.62], [x - 0.6, h + 0.2, -7.62], 1, 1); }, cut: true, keepFrame: true, cam: [x + 1.45, h + 0.92, -8.95], cam2: [x + 1.3, h + 0.88, -8.8], look: [x - 0.45, h + 0.6, -7.5], fov: 0.85, dur: 2, each: t => { const s = 0.03 * Math.sin(t * 7) * (1 - sst(1.4, 1.8, t)); hands3('keeper', [x - 0.34 + s, h + 0.2, -7.62], [x - 0.6 - s, h + 0.2, -7.62], 1, 1); if (t > 1.5 && !RT.o3) { RT.o3 = 1; G.sfx('chain', { vol: 0.8 }); } } },
      { fn: () => { RT.o3 = 0; G.setOutfit('josephPrisoner'); }, keepFrame: true, cam: [x + 0.4, h + 1.45, -6.0], cam2: [x + 0.32, h + 1.38, -6.12], look: [x - 0.5, h + 0.72, -7.95], fov: 0.82, dur: 4, t: '발목의 차꼬도 풀어 주었습니다.', each: t => { const u = sst(0.2, 1.1, t); hands3('keeper', [x - 0.34, h + 0.2 + 0.2 * u, -7.62 + 0.25 * u], [x - 0.6, h + 0.2 + 0.2 * u, -7.62 + 0.25 * u], 1, 1); }, fadeOut: 0.4 },
    ], () => { RT.o3 = 0; RT.dr3 = null; RT.drK = 0; free3('keeper'); cpose(null); G.setOutfit('josephPrisoner'); G.hold && G.hold(null);
      meet3(S, G, { a: 'keeper', b: 'hero', A: [x + 0.55, z, -Math.PI / 2], B: [x - 0.55, z, Math.PI / 2], W: [x, h + 1.0, z], k: 'jar3', dy: 0.02, dur: 2.9, fade: 0.4, cam: [x + 1.5, h + 1.62, z + 1.75], cam2: [x + 1.3, h + 1.58, z + 1.6], look: [x - 0.02, h + 1.06, z], fov: 0.94,
        more: [{ fn: () => { free3('hero', 'keeper'); G.hold && G.hold('jar'); jarOn3(1); place('keeper', x + 0.55, z, -1.95); emote('keeper', 'point', 2.8); G.P.face = -2.0; }, keepFrame: true, cam: [x - 2.45, h + 1.5, -5.0], cam2: [x - 2.3, h + 1.48, -4.85], look: [x - 0.02, h + 1.2, z], fov: 0.86, dur: 3.6, t: '간수장이 빈 물 항아리를 건네고, 늘어선 감방들을 가리켰습니다.', fadeOut: 0.4 }],
        end: () => { jarOn3(0); place('keeper', ...KEEP3); G.teleport(x - 0.6, z, -1.2); } }, () => { GG.UI.quest(); G.save(true); }); }, { cut: true }); },
  talk: {}, done(S, G, next) { keys3(S, G, () => { S.day++; S.time = 8.4; next(); }); }, next: 'c3_charge' });
Object.assign(steps.c3_charge, beats3('c3_charge'), { talk: {}, enter(S, G, re) { enter3(S, G); C3(S).keys = 1; S.q.gave = null; if (C3(S).straw && PB(S).i <= 3) C3(S).b3 = [1, 1, 1, 1, 1, 1, 0]; if (PB(S).i > 3) C3(S).b3 = [1, 1, 1, 1, 1, 1, bun3(S)[6] || 0]; if (PB(S).i === 1) G.P.carry = 'basket';
    if (!re) { fade3(S, G); } }, done(S, G, next) { G.P.carry = null; next(); }, next: 'c3_fire' });
/* a new morning in the yard: one look over the place, then he has it in his hand */
function fade3(S, G) { const h = hAt(-32, 4); G.teleport(-31.6, 3.4, 0.4); cine([{ keepFrame: true, cam: [-27.6, h + 2.2, 10.4], cam2: [-28.4, h + 1.9, 9.4], look: [-33.2, h + 0.9, 4.4], fov: 0.86, dur: 3.4, fadeIn: 0.8, music: 'j_prison', each: t => runHero(G.P, [-31.6, 1.6], [-32.9, 5.6], Math.min(1, t / 3), 1.4) }], () => { G.P.spd = 0; GG.UI.quest(); }, { cut: true }); }
steps.c3_fire = { ch: 4, obj: S => { const f = fs3(S); return f.st === 1 ? '감방 문 열기' : f.st > 2 ? '' : S.water > 0 ? '불길에 물 끼얹기' : '대야에서 물 긷기'; }, list: () => [],
  target: S => { const f = fs3(S), q = f.st === 1 ? near3(S, barsAll) : S.water > 0 ? near3(S, STK3, f.p.map(v => v <= 0)) : SPOTS.basin; return q ? { x: q[0], z: q[1] } : null; },
  enter(S, G) { enter3(S, G); fireStart(S, G); }, check: S => !!S.q.fire3 && S.q.fire3.st >= 4, talk: {}, next: 'c3_officers' };
Object.assign(steps.c3_officers, { done(S, G, next) { fade(() => { S.day++; S.time = 7.5; }, next); }, next: 'c3_days' });
{ const en = steps.c3_officers.enter; steps.c3_officers.enter = function (S, G, re) { HOME3(); en.call(this, S, G, re); }; }
Object.assign(steps.c3_days, beats3('c3_days'), { enter(S, G) { enter3(S, G); OFF3(); C3(S).d3 = 99; RT.lamp3 = PB(S).i > 4 ? 1 : 0; RT.cup3 = PB(S).i === 1 ? 1 : 0; if (PB(S).i === 3) G.P.carry = 'basket'; },
  done(S, G, next) { RT.lamp3 = 0; const c = C3X[3], h = hAt(c, -6); /* 40:6 he goes in to them in the morning */
    cine([{ fn: () => { S.day++; S.time = 6.9; HOME3(); trouble3(); RT.dr3 = { 3: 1.6 }; RT.drK = 3; G.hold && G.hold(null); G.teleport(c - 0.2, -4.0, Math.PI); G.sfx('door', { vol: 0.6 }); }, cut: true, keepFrame: true, cam: [c + 2.05, h + 1.4, -9.0], cam2: [c + 1.85, h + 1.32, -8.9], look: [c - 0.2, h + 0.85, -6.3], fov: 0.86, dur: 6.4, fadeIn: 1, music: 'j_prison', t: '아침에 요셉이 들어가 보니 그들에게 근심 빛이 있는지라.', ref: '창세기 40:6', each: t => { if (t > 1.2) runHero(G.P, [c - 0.2, -4.0], [c + 0.05, -5.9], sst(1.2, 3, t), t < 2.9 ? 1.1 : 0); }, fadeOut: 0.6 }],
      () => { RT.dr3 = null; RT.drK = 0; G.teleport(c, -4.5, Math.PI); next(); }, { cut: true }); }, next: 'c3_dreams' });
/* they sit near the bars with bent heads: whoever stands before the cell can speak to the one or to the other */
function trouble3() { const c = C3X[3]; place('cupbearer', c - 1.05, -6.5, 0.45, { act: 'sitg' }); place('baker', c + 1.05, -6.7, -0.45, { act: 'sitg' }); }
{ const en = steps.c3_dreams.enter; steps.c3_dreams.enter = function (S, G, re) { enter3(S, G); en && en.call(this, S, G, re); trouble3(); }; }
Object.assign(steps.c3_wait, beats3('c3_wait'), { done: null, enter(S, G, re) { enter3(S, G); S.q.wReady = 0; S.q.youngIn = 0; if (!re) { S.q.wait = 0; S.water = 0; say([T('술 맡은 관원장이 요셉을 기억지 않고 잊었더라.', '창세기 40:23')], () => season3(S, G, 0)); } else if (PB(S).i === 4) S.q.wReady = 1; } });
/* the last prayer of the two years */
{ const w0 = windowPray; windowPray = function (S, G) { if (S.step === 'c3_wait') S.q.wait = 3; return w0(S, G); }; }
{ const keys = Object.keys(steps), at = keys.indexOf('c3_charge'), tail = keys.slice(at + 1).filter(k => k !== 'c3_fire').map(k => [k, steps[k]]), f = steps.c3_fire; delete steps.c3_fire; for (const [k] of tail) delete steps[k]; steps.c3_fire = f; for (const [k, v] of tail) steps[k] = v; ORDER = Object.keys(steps); }
// =================================================================== v18.71 4장 다시 짜기 · 「바로의 꿈」 (e_ch4.js · 설계표_4장_v18_71.md)
/* 창 41:14–46. 메인 이야기에는 성경에 없는 일 · 만남 · 대사를 넣지 않아요. 성경에 적힌 일을 손으로 해 보는 것만 더해요.
   ① 급히(41:14): 부름 · 씻고 수염 깎기(조심조심) · 옷 갈아입기 · 사자를 따라 바로에게(말 없음)
   ② 바로 앞에서(41:15–16 · 지금) ③ 꿈(41:17–24 · 지금, 요셉의 속말 기도는 뺌) ④ 해석(41:25–32 · 지금)
   ⑤ 계획(41:33–36): 오분의 일 셈 · 지도에 표시된 세 성읍 짚기(자리는 정해져 있어요 · 5장 곳간)
   ⑥ 결정(41:37–41) · 반지와 세마포 옷과 금사슬을 하나씩 받기(41:42) · 버금 수레(41:43 · 장면) · 41:44 · 새 이름과 아스낫(41:45)
   ⑦ 혼인 잔치 · 잔치 튜토리얼(잔치 자리 · 음식 먹기 · 함께 춤추기 · 잔치 알림과 초대 편지) → 삼십 세(41:46) → 5장 */
const C4 = S => S.q.c4 || (S.q.c4 = {});
const MSG_PATH = [[-30, 16.6], [-12, 16.4], [-11, -14], [-23, -20], [-22, -60], [-24, -100], [-28, -124], [-30, -137]];
const WED = { x: -30, z: -151 };
const CITIES4 = [{ id: 'A', n: '성읍', x: SPOTS.granaryA[0], z: SPOTS.granaryA[1] }, { id: 'B', n: '서쪽 마을', x: SPOTS.granaryB[0], z: SPOTS.granaryB[1] }, { id: 'C', n: '남쪽 마을', x: SPOTS.granaryC[0], z: SPOTS.granaryC[1] }];
const WED_GUESTS = [['wg0', '궁의 신하', LOOK.official, 'sit'], ['wg1', '궁의 신하', LOOK.official, 'clap'], ['wg2', '온의 제사장', LOOK.priest, 'sit'], ['wg3', '궁의 여인', LOOK.woman, 'clap'], ['wg4', '궁의 여종', LOOK.maid, 'dance'], ['wg5', '궁의 어른', LOOK.elder, 'sit'], ['wg6', '궁의 여인', LOOK.woman, 'cheer'], ['wg7', '궁의 신하', LOOK.official, 'clap']];

// ------------------------------------------------------------------ ① in haste (41:14)
{ const sp = specials.find(q => q.id === 'shave'); if (sp) {
  sp.label = '바로 앞에 나아갈 채비하기';
  sp.on = S => S.step === 'c4_shave' && !C4(S).dressed;
  sp.use = (S, G) => {
    const [x, z] = SPOTS.basin, h = hAt(x, z);
    G.teleport(x + 1.72, z, -1.57); /* v50 he stood inside the well's stone ring */
    cine([
      { fn: () => cpose('shave', 0, true), cam: [x + 0.55, h + 1.5, z - 1.15], cam2: [x + 0.7, h + 1.5, z - 0.95], look: [x + 1.72, h + 1.47, z], dur: 4.5, fov: 0.6,
        t: '요셉이 곧 수염을 깎고', ref: '창세기 41:14' },
      { fn: () => { cpose(null); G.setOutfit('josephShaved'); G.sfx('whoosh'); }, cam: [x - 0.7, h + 1.5, z + 2.0], look: [x + 1.72, h + 1.1, z],
        dur: 4, t: '그 옷을 갈아입고', ref: '창세기 41:14' }
    ], () => { C4(S).dressed = 1; G.checkStep(); });
  };
} }
Object.assign(steps.c4_shave, {
  obj: '옥 마당 대야에서 바로 앞에 갈 채비하기', list: () => [],
  enter(S, G) { stage(S, G); },
  check: S => !!C4(S).dressed, next: 'c4_go'
});
{ const m = npcs.find(n => n.id === 'messenger'); if (m) m.show = S => S.step === 'c4_shave' || S.step === 'c4_go' || S.step === 'c4_court'; }

// ------------------------------------------------------------------ ⑤ the plan: one fifth, and the cities (41:34–35)
function oneFifth(S, G, then) { say([J('바로께서는 또 이같이 행하사 국중에 여러 관리를 두어, 그 일곱 해 풍년에 애굽 땅의 오분의 일을 거두되,', '창세기 41:34'),
    { n: '오분의 일', t: '밭에서 곡식 쉰 자루를 거두면, 다섯에 하나는 몇 자루일까요? (애굽 숫자로)', choices: [{ t: '뒤꿈치뼈 하나 · 열 자루', ok: true }, { t: '막대 다섯 · 다섯 자루', ok: false, fb: '쉰을 다섯 몫으로 나누면 한 몫은…?' }, { t: '뒤꿈치뼈 다섯 · 쉰 자루', ok: false, fb: '그건 전부예요. 다섯에 하나만 거둬요.' }] },
    { n: '오분의 일', t: '곡식 백 자루라면?', choices: [{ t: '뒤꿈치뼈 둘 · 스무 자루', ok: true }, { t: '감긴 밧줄 하나 · 백 자루', ok: false, fb: '감긴 밧줄은 백, 전부예요.' }, { t: '뒤꿈치뼈 하나 · 열 자루', ok: false, fb: '백의 다섯에 하나는 열이 아니라…' }] }], then); }
/* v50 the land as a scribe would draw it on papyrus: the black soil along the river, the red desert on both sides, the towns and their fields. Touching a town raises its granary and the grain of its fields goes in (41:35, 41:48) */
{ const css = document.createElement('style'); css.textContent = `#c4map{position:fixed;inset:0;z-index:235;display:flex;align-items:center;justify-content:center;background:radial-gradient(rgba(20,12,4,.35),rgba(8,5,2,.82));touch-action:none;opacity:0;transition:opacity .7s}#c4map.in{opacity:1}
#c4map .box{position:relative;width:min(400px,94vw,58vh);transform:translateY(14px) scale(.97);transition:transform .9s cubic-bezier(.2,.8,.3,1);filter:drop-shadow(0 14px 26px rgba(0,0,0,.6));color:#3a2412;text-align:center}#c4map.in .box{transform:none}
#c4map svg{width:100%;height:auto;display:block}#c4map .mk{cursor:pointer}#c4map .gr{transform-box:fill-box;transform-origin:50% 100%;transform:scaleY(0);transition:transform .9s cubic-bezier(.25,1.3,.5,1)}#c4map .on .gr{transform:none}
#c4map .ring{filter:drop-shadow(0 0 1.2px #5a2e0c) drop-shadow(0 0 5px #ffd257)}#c4map .on .ring{display:none}
#c4map .gn{opacity:0}#c4map .on .gn{animation:c4g 1.1s ease-in forwards}@keyframes c4g{0%{opacity:1;transform:translate(var(--dx),var(--dy))}85%{opacity:1}100%{opacity:0;transform:none}}
#c4map .fl{opacity:.35;transition:opacity 1.2s}#c4map .on .fl{opacity:1}#c4map .cap{font:700 14.5px/1.45 var(--serif,serif);fill:#3a2412}`; document.head.appendChild(css); }
function cityMap(then) { const X = x => 52 + (x + 178) / 216 * 214, Y = z => 76 + (z + 212) / 378 * 290; GG.UI.setBusy('c4map', true);
  let sd = 7; const rn = () => (sd = (sd * 16807) % 2147483647) / 2147483647, ink = '#4a2c16', line = (o, w) => { let d = '', e = ''; for (let z = -232; z <= 232; z += 12) { const y = Y(z).toFixed(1), x = X(nileX(z)); d += (d ? 'L' : 'M') + (x - w - (o ? 5 * Math.sin(z * 0.05) + rn() * 3 : 0)).toFixed(1) + ' ' + y; e = 'L' + (x + w + (o ? 5 * Math.cos(z * 0.043) + rn() * 3 : 0)).toFixed(1) + ' ' + y + e; } return d + e + 'Z'; };
  const river = line(0, 8), soil = line(1, 30); let waves = '', dots = '', palms = ''; for (let z = -222; z < 224; z += 13) waves += `<path d="M${(X(nileX(z)) - 5).toFixed(1)} ${Y(z).toFixed(1)}q2.5-3 5 0t5 0"/>`;
  for (let i = 0; i < 150; i++) { const x = 30 + rn() * 260, y = 66 + rn() * 340, z = (y - 76) / 290 * 378 - 212; if (Math.abs(x - X(nileX(z))) < 42) continue; dots += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(0.5 + rn() * 0.8).toFixed(1)}"/>`; }
  const palm = (x, y, k) => `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${k})" stroke="${ink}" stroke-width="1.1" fill="none"><path d="M0 0Q1.5-7 .4-13" stroke-width="2" stroke="#7d5530"/><path d="M.4-13q-8-3-10 4M.4-13q8-3 10 4M.4-13q-5-7-10-4M.4-13q5-7 10-4M.4-13q0-7 0-8" stroke="#4d7a3a" stroke-width="1.8"/></g>`;
  for (let i = 0; i < 19; i++) { const z = -206 + i * 23 + rn() * 8, sg = i % 2 ? 1 : -1; palms += palm(X(nileX(z)) + sg * (15 + rn() * 9), Y(z), 0.62 + rn() * 0.2); }
  const hills = (x, y, k) => `<path transform="translate(${x} ${y}) scale(${k})" d="M0 0q8-17 17-9 6-14 17-5 9-9 18 14" fill="#cf9a62" stroke="${ink}" stroke-width="1.1"/>`;
  const pyr = (x, y, k) => `<g transform="translate(${x} ${y}) scale(${k})" stroke="${ink}" stroke-width="1.1" stroke-linejoin="round"><path d="M0 0L15-24 30 0z" fill="#efd295"/><path d="M15-24L20 0H30z" fill="#c99a58"/></g>`;
  const house = (x, y, w, h, c) => `<path d="M${x} ${y}v${-h}h${w}v${h}z" fill="${c || '#e8cc9a'}" stroke="${ink}" stroke-width="1.1"/><path d="M${x + w * 0.38} ${y}v${-h * 0.55}h${w * 0.24}v${h * 0.55}z" fill="${ink}"/>`;
  const pal = (() => { const x = X(-30), y = Y(-170); return `<g stroke="${ink}" stroke-width="1.2"><path d="M${x - 24} ${y + 12}v-23h48v23z" fill="#f0dcae"/><path d="M${x - 29} ${y + 12}l4-31h10l3 31zM${x + 17} ${y + 12}l3-31h10l4 31z" fill="#e2be7e"/><path d="M${x - 5} ${y + 12}v-15h10v15z" fill="#2c4f86"/><path d="M${x - 22} ${y - 19}v-13l7 3-7 3M${x + 24} ${y - 19}v-13l7 3-7 3" fill="#a8402c"/><path d="M${x - 12} ${y - 6}h24" stroke="#a8402c" stroke-width="2.4"/></g><text x="${x}" y="${y + 27}" class="cap" text-anchor="middle" font-size="12.5">바로의 궁</text>`; })();
  const city = (c, i) => { const x = X(c.x), y = Y(c.z), L = x < 160 ? 1 : 1, fx = [[-30, 15], [-27, 26], [20, 26], [31, 15]]; return `<g class="mk" data-id="${c.id}"><circle cx="${x}" cy="${y}" r="36" fill="transparent"/><circle class="ring" cx="${x}" cy="${y - 2}" r="27" fill="rgba(255,210,87,.22)" stroke="#ffc933" stroke-width="3.6"/>
    <g class="fl">${fx.map(([a, b2]) => `<g transform="translate(${x + a - 7} ${y + b2 - 6})"><rect width="16" height="9" rx="1" fill="#e0b544" stroke="${ink}" stroke-width=".9"/><path d="M3 8V2M6 8V2M9 8V2M12 8V2" stroke="#8a6420" stroke-width="1"/></g>`).join('')}</g>
    ${house(x - 27, y + 8, 14, 11)}${house(x - 15, y + 10, 11, 15, '#dcb981')}${house(x + 14, y + 9, 13, 12)}
    <g class="gr"><path d="M${x - 11} ${y + 12}v-15q0-15 11-19q11 4 11 19v15z" fill="#fbf0d2" stroke="${ink}" stroke-width="1.4"/><path d="M${x - 11} ${y + 2}h22" stroke="#2c5aa0" stroke-width="3"/><path d="M${x - 3} ${y - 9}h6v5h-6z" fill="${ink}"/><path d="M${x + 13} ${y + 12}l-1-14" stroke="#7d5530" stroke-width="2"/></g>
    ${fx.map(([a, b2], k) => `<g class="gn" style="--dx:${a}px;--dy:${b2 + 16}px;animation-delay:${0.75 + k * 0.22}s"><ellipse cx="${x}" cy="${y - 12}" rx="4.6" ry="5.4" fill="#e6bd55" stroke="${ink}" stroke-width="1"/></g>`).join('')}
    <text x="${x}" y="${y + 47}" class="cap" text-anchor="middle" font-size="13">${c.n}</text></g>`; };
  const lotus = Array.from({ length: 11 }, (_, i) => `<g transform="translate(${34 + i * 25.2} 0)"><path d="M0 0q-7-5-7-12 5 1 7 5 2-4 7-5 0 7-7 12zM0 0q-2-8 0-13 2 5 0 13" fill="${i % 2 ? '#2c5aa0' : '#a8402c'}" stroke="${ink}" stroke-width=".8"/></g>`).join('');
  const edge = 'M10 14L40 9 90 13 150 8 210 12 270 8 311 13 314 60 309 120 315 190 310 260 314 330 309 400 313 462 280 467 220 462 160 468 100 463 50 468 8 463 11 400 6 330 11 260 6 180 10 110 6 60Z';
  const el = document.createElement('div'); el.id = 'c4map';
  el.innerHTML = `<div class="box"><svg viewBox="0 0 320 476"><defs><linearGradient id="c4p" x1="0" x2="1" y1="0" y2="1"><stop offset="0" stop-color="#f1dcae"/><stop offset=".5" stop-color="#e6ca92"/><stop offset="1" stop-color="#cfa968"/></linearGradient><pattern id="c4f" width="7" height="6" patternUnits="userSpaceOnUse"><path d="M0 1h7M0 4h7" stroke="#a57c42" stroke-width=".5" opacity=".35"/><path d="M2 0v6" stroke="#a57c42" stroke-width=".5" opacity=".2"/></pattern><radialGradient id="c4v" r=".75"><stop offset=".6" stop-color="#6b3f14" stop-opacity="0"/><stop offset="1" stop-color="#5a3210" stop-opacity=".5"/></radialGradient><clipPath id="c4c"><path d="M22 62H298V412H22Z"/></clipPath></defs>
    <path d="${edge}" fill="url(#c4p)"/><path d="${edge}" fill="url(#c4f)"/>
    <text x="160" y="35" text-anchor="middle" class="cap" style="font-size:18px">각 성에 적치하게 하소서</text><text x="160" y="52" text-anchor="middle" font-size="11.5" fill="#6b4a28">창세기 41:35</text>
    <g clip-path="url(#c4c)"><rect x="22" y="62" width="276" height="350" fill="#e3b577" opacity=".55"/><g fill="#9a6434" opacity=".6">${dots}</g><path d="${soil}" fill="#7f8f48" opacity=".85"/><path d="${soil}" fill="none" stroke="#4d5a26" stroke-width="1" stroke-dasharray="5 3"/><path d="${river}" fill="#4f8fae" stroke="#2f5f7d" stroke-width="1.4"/><g fill="none" stroke="#dcefe8" stroke-width="1.2" opacity=".85">${waves}</g>
    ${hills(240, 120, 1)}${hills(28, 128, 0.9)}${hills(250, 330, 0.95)}${hills(236, 398, 1.1)}${hills(30, 398, 0.8)}${pyr(30, 100, 0.95)}${pyr(52, 106, 0.7)}${palms}
    <g transform="translate(${X(nileX(60))} ${Y(60)}) rotate(-8)" stroke="${ink}" stroke-width="1"><path d="M-9 0q9 6 18 0l-2 4h-14z" fill="#b97b3e"/><path d="M0 0v-13l7 9z" fill="#fbf0d2"/></g></g>
    <rect x="22" y="62" width="276" height="350" fill="none" stroke="${ink}" stroke-width="1.6"/><rect x="25" y="65" width="270" height="344" fill="none" stroke="#2c5aa0" stroke-width="1.2"/>${pal}${CITIES4.map(city).join('')}
    <g transform="translate(0 434)">${lotus}</g><text x="160" y="455" text-anchor="middle" class="cap st">성읍을 짚어 곳간을 세워요</text><path d="${edge}" fill="url(#c4v)" pointer-events="none"/></svg></div>`;
  document.body.appendChild(el); void el.offsetWidth; el.classList.add('in'); GG.Audio && GG.Audio.sfx('page', { vol: 0.6 }); const got = {};
  el.querySelectorAll('.mk').forEach(g => { const hit = e => { e && e.preventDefault && e.preventDefault(); const id = g.dataset.id; if (got[id]) return; got[id] = 1; g.classList.add('on'); const sf = (k, o, ms) => setTimeout(() => GG.Audio && GG.Audio.sfx(k, o), ms); sf('hammer', { vol: 0.5 }, 60); sf('hammer', { vol: 0.4, pitch: 1.1 }, 420); sf('pour', { vol: 0.5 }, 900);
      const n = Object.keys(got).length; el.querySelector('.st').textContent = n >= 3 ? '그 곡물을 각 성에 적치하게 하소서' : ['', '한 성읍에 곳간이 섰어요', '두 성읍에 곳간이 섰어요'][n]; if (n >= 3) setTimeout(() => { el.classList.remove('in'); setTimeout(() => { el.remove(); GG.UI.setBusy('c4map', false); then && then(); }, 650); }, 2100); };
    g.addEventListener('pointerdown', hit); g._hit = hit; }); }

// ------------------------------------------------------------------ ②–⑥ the court: the old answer scene, kept to the words of Scripture
/* v50 the dream as a wall painter would draw it */
const PZART = (() => { const wrap = b => `<svg viewBox="0 0 320 130">${b}</svg>`, ink = '#4a2c16', water = '<path d="M0 112q10-6 20 0t20 0 20 0 20 0 20 0 20 0 20 0 20 0 20 0 20 0 20 0 20 0 20 0 20 0 20 0 20 0V130H0z" fill="#4f93a8"/><path d="M0 120q10-5 20 0t20 0 20 0 20 0 20 0 20 0 20 0 20 0 20 0 20 0 20 0 20 0 20 0 20 0 20 0 20 0" fill="none" stroke="#dcefe8" stroke-width="1.6"/>';
  const fat = (x, y, s, c) => `<g transform="translate(${x} ${y}) scale(${s})" stroke="${ink}" stroke-width="1.6" stroke-linejoin="round"><path d="M10 40v17h5V44M18 44v13h5V43M44 43v14h5V44M52 40v17h5V38" fill="${c}"/><path d="M6 22Q8 12 24 14T50 13Q61 14 62 27T54 42Q32 51 14 43 5 36 6 22z" fill="${c}"/><path d="M54 18q6-10 15-9 9 2 10 9-1 7-10 8-9 4-13-2z" fill="${c}"/><path d="M66 9q-3-10 5-12M73 10q6-7 4-13" fill="none" stroke-width="2.4"/><path d="M7 20Q0 27 3 42" fill="none" stroke-width="2"/><circle cx="71" cy="14" r="1.6" fill="${ink}"/><path d="M22 18q8 9 3 17M38 17q-6 8 3 14" fill="none" stroke="#fff6de" stroke-width="3" opacity=".6"/></g>`;
  const thin = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})" stroke="${ink}" stroke-width="1.5" stroke-linejoin="round"><path d="M10 30l-1 28h3l2-26M18 31v27h3V30M46 30l1 28h3l-1-29M54 27l3 31h3l-2-33" fill="#8d8072"/><path d="M6 20l8-5 8 3 12-2 16-3 10 7-3 9-18 3-19 1-12-4z" fill="#9b8d7d"/><path d="M57 18l8-10 10 2 5 8-8 4-9-1-5 4z" fill="#9b8d7d"/><path d="M66 8q-4-9 2-13M73 9q6-6 3-12" fill="none" stroke-width="2"/><path d="M6 20Q1 27 4 46" fill="none"/><path d="M20 19q3 5 1 10M26 18q3 6 1 11M32 18q3 6 1 11M38 17q3 6 1 10" fill="none" stroke="#5d5148"/><circle cx="72" cy="13" r="1.4" fill="${ink}"/></g>`;
  const row = f => wrap(water + [[2, 6, 0.86], [80, 2, 0.86], [158, 6, 0.86], [236, 2, 0.86], [38, 54, 0.92], [122, 58, 0.92], [206, 54, 0.92]].map(a => f(...a)).join(''));
  const ear = (x, good, i) => { const top = good ? 30 : 44, L = good ? 0 : 10; let o = `<path d="M160 128Q${160 + (x - 160) * 0.35} 88 ${x} ${top + 34}" fill="none" stroke="${good ? '#7c8f35' : '#8f7d54'}" stroke-width="3"/>`; for (let k = 0; k < 6; k++) for (const s of [-1, 1]) o += `<ellipse cx="${x + s * (good ? 5 : 3) + L * (1 - k / 6)}" cy="${top + 32 - k * (good ? 6.5 : 5)}" rx="${good ? 4.6 : 2.1}" ry="${good ? 6.6 : 5}" transform="rotate(${s * 24} ${x + s * 4} ${top + 32 - k * 6})" fill="${good ? (k % 2 ? '#f0c04a' : '#dfa52f') : '#8d7750'}" stroke="${ink}" stroke-width=".9"/>`; return o + `<path d="M${x} ${top - 2}l${L - 3} -14M${x} ${top - 2}l${L + 3} -13M${x} ${top - 2}l${L} -16" stroke="${good ? '#c99328' : '#7d6a45'}" stroke-width="1"/>`; };
  const ears = good => wrap([40, 80, 120, 160, 200, 240, 280].map((x, i) => ear(x, good, i)).join('') + (good ? '' : '<path d="M4 24q40-14 80 0t70-4M20 62q30-10 60 0M210 20q40-12 90 2" fill="none" stroke="#b98a4a" stroke-width="2" opacity=".7"/>'));
  const moon = x => `<circle cx="${x}" cy="46" r="24" fill="#f2d68a"/><circle cx="${x + 11}" cy="40" r="21" fill="#2d3b66"/>`;
  return { fat: row((x, y, s) => fat(x, y, s, (x + y) % 3 ? '#c98a4e' : '#e6cfa4')), thin: row(thin), good: ears(true), blight: ears(false), twice: wrap(`<rect x="8" y="6" width="146" height="116" rx="8" fill="#2d3b66"/><rect x="166" y="6" width="146" height="116" rx="8" fill="#2d3b66"/>${moon(58)}${moon(216)}<g fill="#fff2c4"><circle cx="110" cy="26" r="2"/><circle cx="128" cy="52" r="1.6"/><circle cx="268" cy="26" r="2"/><circle cx="286" cy="52" r="1.6"/><circle cx="24" cy="90" r="1.6"/><circle cx="182" cy="90" r="1.6"/></g>${fat(70, 72, 0.7, '#c98a4e')}<g transform="translate(214 62) scale(.5)">${ear(60, true, 0).replace('M160 128', 'M60 128')}</g>`) }; })();
function answerScene(S, G) {
  stage(S, G); G.P.face = Math.PI;
  say([N('pharaoh', '내가 그 꿈을 술객에게 말하였으나 그것을 내게 보이는 자가 없느니라.', '창세기 41:24'), J('바로의 꿈은 하나이라. 하나님이 그 하실 일을 바로에게 보이심이니이다.', '창세기 41:25', 'solemn')], () =>
  GG.UI.puzzle({ title: '바로의 꿈 해석', hint1: '이 그림은 무엇을 보이신 것일까요?', hint: '꿈속 장면(왼쪽)을 고르고, 하나님이 보이신 뜻(오른쪽)을 찾아 짝지으세요',
    syms: [{ id: 'fat', art: PZART.fat, t: '일곱 살진 암소', m: 'y7', h: '살지고 좋은 것은 좋은 해를 뜻해요. 일곱은…?' }, { id: 'good', art: PZART.good, t: '충실한 일곱 이삭', m: 'y7', h: '무성한 이삭은 풍성한 해예요.' },
      { id: 'thin', art: PZART.thin, t: '파리하고 흉한 일곱 암소', m: 'f7', h: '살진 소를 먹고도 여전히 흉한 소… 무엇이 풍년을 삼킬까요?' }, { id: 'blight', art: PZART.blight, t: '동풍에 마른 일곱 이삭', m: 'f7', h: '마른 이삭은 굶주림의 해예요.' },
      { id: 'twice', art: PZART.twice, t: '꿈을 두 번 겹쳐 꾸심', m: 'sure', h: '같은 뜻을 두 번 보이신 것은…' }],
    means: [{ id: 'y7', t: '온 애굽 땅에 일곱 해 큰 풍년' }, { id: 'f7', t: '뒤이어 일곱 해 흉년' }, { id: 'sure', t: '하나님이 이 일을 정하셨고 속히 행하시리라' }] }, () => say([
    J('일곱 좋은 암소는 일곱해요, 일곱 좋은 이삭도 일곱해니, 그 꿈은 하나이라.', '창세기 41:26'),
    J('온 애굽 땅에 일곱해 큰 풍년이 있겠고, 후에 일곱해 흉년이 들므로 애굽 땅에 있던 풍년을 다 잊어버리게 되고, 이 땅이 기근으로 멸망되리니', '창세기 41:29–30', 'solemn'),
    J('바로께서 꿈을 두번 겹쳐 꾸신 것은, 하나님이 이 일을 정하셨음이라. 속히 행하시리니', '창세기 41:32', 'solemn'),
    { n: '', t: '그렇다면 바로께 무엇을 아뢸까요?', choices: [
      { t: '"명철하고 지혜 있는 사람을 택하여 애굽 땅을 치리하게 하시고, … 국중에 여러 관리를 두어 그 일곱 해 풍년에 애굽 땅의 오분의 일을 거두되…"', ok: true, ref: '창세기 41:33–36' },
      { t: '"지금 실컷 먹고 즐기소서. 흉년은 그때 가서 걱정하면 됩니다."', ok: false, fb: '하나님이 미리 보이신 것은 준비하라는 뜻이었어요.' },
      { t: '"신들께 제물을 더 바치소서."', ok: false, fb: '요셉은 하나님이 보이신 길을 그대로 전했습니다. 거두고, 쌓고, 나누는 길을.' }] },
    J('이제 바로께서는 명철하고 지혜 있는 사람을 택하여 애굽 땅을 치리하게 하시고,', '창세기 41:33')],
  () => oneFifth(S, G, () => say([J('그 관리로 장차 올 풍년의 모든 곡물을 거두고 그 곡물을 바로의 손에 돌려 양식을 위하여 각 성에 적치하게 하소서.', '창세기 41:35')], () => cityMap(() => say([
    J('이와 같이 그 곡물을 이 땅에 저장하여 애굽 땅에 임할 일곱해 흉년을 예비하시면, 땅이 이 흉년을 인하여 멸망치 아니하리이다.', '창세기 41:36'),
    T('바로와 그 모든 신하가 이 일을 좋게 여긴지라.', '창세기 41:37'),
    N('pharaoh', '이와 같이 하나님의 신에 감동한 사람을 우리가 어찌 얻을 수 있으리요.', '창세기 41:38', 'awe'),
    N('pharaoh', '하나님이 이 모든 것을 네게 보이셨으니 너와 같이 명철하고 지혜 있는 자가 없도다. 너는 내 집을 치리하라. 내 백성이 다 네 명을 복종하리니, 나는 너보다 높음이 보좌 뿐이니라.', '창세기 41:39–40', 'solemn')],
    () => G.go('c4_robe'))))))));
}

// ------------------------------------------------------------------ ⑥ the ring, the linen, the gold chain (41:42) · the second chariot (41:43)
const ROBE4 = [['ring', '손을 내밀어 인장 반지 받기', '바로가 자기의 인장 반지를 빼어 요셉의 손에 끼우고'], ['linen', '세마포 옷 받아 입기', '그에게 세마포 옷을 입히고'], ['chain', '고개 숙여 금사슬 받기', '금 사슬을 목에 걸고']];
/* 41:42 says Pharaoh put the ring on Joseph's hand: he used to stay on his throne eleven metres away while Joseph received everything alone in a close-up.
   Now he comes down from the throne, stands before Joseph and stays there for the linen and the chain (pharSeat() puts him back for the procession). */
function pharSeat(on) { const n = Gm().npc('pharaoh'); if (!n || !n.d) return; if (n.d._dyT === undefined) { n.d._dyT = n.d._dy0 !== undefined ? n.d._dy0 : n.d.dy || 0; n.d._sit0 = n.d.sit; } n._court = !on; /* js/palace.js leaves his height alone while this is set */ n.d.dy = on ? n.d._dyT : 0; n.d.sit = on ? n.d._sit0 : false; if (!on) { n.sit = false; n.seatY = 0; } }
function robe4(S, G, k) { const c = C4(S), P = G.P, h = hAt(P.x, P.z), f = P.face, [, , text] = ROBE4.find(r => r[0] === k), n = G.npc('pharaoh'), C = GG.Cine;
  const at = (fw, rt, y) => [P.x + Math.sin(f) * fw + Math.cos(f) * rt, h + y, P.z + Math.cos(f) * fw - Math.sin(f) * rt], F = at(1.05, 0, 0), near = n && Math.hypot(n.x - F[0], n.z - F[2]) < 0.7;
  let sd = 1; try { if (!C.clearAt(at(0.5, 3.4, 1.35), at(0.5, 0, 1.2)) || (C.blocked && C.blocked(at(0.5, 3.4, 1.35), at(0.5, 0, 1.2)))) sd = -1; } catch (e) { }
  const come = n && !near ? [{ cut: true, fn: () => { pharSeat(false); const a = at(5.4, 0, 0); place('pharaoh', a[0], a[2], f + Math.PI, { sit: false, vis: true }); walkTo('pharaoh', F[0], F[2], 1.5, () => face('pharaoh', P.x, P.z)); },
    cam: at(2.2, 5.6 * sd, 1.6), cam2: at(1.6, 4.9 * sd, 1.5), look: at(3.4, 0, 1.15), look2: at(1.2, 0, 1.15), fov: 0.78, dur: 3.3 }] : [];
  cine(come.concat([{ fn: () => { if (n) { pharSeat(false); if (Math.hypot(n.x - F[0], n.z - F[2]) > 0.25) place('pharaoh', F[0], F[2], f + Math.PI, { sit: false, vis: true }); else face('pharaoh', P.x, P.z); emote('pharaoh', 'present', 3); }
      if (k === 'ring') P.emote = { k: 'present', t: 0, dur: 2 }; if (k === 'linen') G.setOutfit('josephVizier'); if (k === 'chain') { P.emote = { k: 'bow', t: 0, dur: 2 }; G.FX.burst(P.x, h + 1.4, P.z, 24, { c: [1, 0.85, 0.4], sp: 1.6, up: 1.4 }); } GG.Audio && GG.Audio.sfx('insight', { pitch: k === 'ring' ? 0.84 : k === 'linen' ? 1.0 : 1.25, vol: 0.7 }); },
    cam: at(0.52, 3.5 * sd, 1.4), cam2: at(0.52, 3.1 * sd, 1.35), look: at(0.52, 0, k === 'ring' ? 1.08 : 1.22), dur: 4.8, fov: 0.7, t: text, ref: '창세기 41:42' }]), () => { c[k] = 1; GG.UI.quest(); G.checkStep(); }); }
function cinParade4(S, G, next) {
  const px = -30, pz = -177.2, ph = hAt(px, -176) + 1.1, cx = SPOTS.court[0], cz = SPOTS.court[1], chh = hAt(cx, cz);
  // Leave room for the outer wheel and the pair to clear the city well.
  const road = [[-30, -138], [-29.62, -124], [-25.616, -100], [-23.61, -80], [-22, -66]];
  // The lens, the axle and both horses follow the same continuous
  // road tangent. A change of street used to kick the camera sideways.
  const along=k=>{
    const n=road.length-1,f=clamp(k,0,.99999)*n,i=Math.floor(f),u=f-i;
    const axis=j=>{
      const a=road[i][j],b=road[i+1][j];
      const m=i?(b-road[i-1][j])*.5:b-a;
      const l=i<n-1?(road[i+2][j]-a)*.5:b-a;
      const c=3*(b-a)-2*m-l,d=2*(a-b)+m+l;
      return [a+u*(m+u*(c+u*d)),m+u*(2*c+3*u*d)];
    };
    const [x,dx]=axis(0),[z,dz]=axis(1);
    return [x,z,Math.atan2(dx,dz),Math.hypot(dx,dz)*n];
  };
  /* v50 the wagon itself was missing (scenes put it out of sight) and he glided through the air. Now it stands before the palace, he climbs on, takes the reins, and it goes at a walk between the people */
  const CT = GG.Cart, K0 = 0.06, ksp = 0.0276, [wx, wz, wf] = along(K0), wh = hAt(wx, wz), fx = Math.sin(wf), fz = Math.cos(wf), rx = -fz, rz = fx; let way = null;
  const at = (f, r, y) => [wx + fx * f + rx * r, wh + y, wz + fz * f + rz * r], show = () => { if (CT) CT.cineHide = false; };
  const drive = (t0, t) => { const [x,z,f,speed]=along(K0+(t0+t)*ksp),P=G.P; show(); if(CT)CT.film=speed*ksp; P.x = x; P.z = z; P.y = hAt(x, z); P.face=f; P.spd = 0; };
  const cAt = (t0, f, r, y) => t => { const [x, z, a] = along(K0 + (t0 + t) * ksp), s = Math.sin(a), c = Math.cos(a); return [x + s * f - c * r, hAt(x, z) + y, z + c * f + s * r]; };
  cine([
    { fn: () => { S.q.parade = 1; S.q.riding = 0; S.q.chariotOk = 1; if (S.flags.veh) S.flags.veh = 'chariot'; S.q.cartAt = { x: wx, z: wz, f: wf }; show(); G.teleport(wx - fx * 3.4, wz - fz * 3.4, wf); crowdLine(G, road, true); way = CT && CT.boardWay && CT.boardWay(S.q.cartAt); if (way) way.key = 'parade'; }, music: 'j_triumph', fadeIn: 1,
      cam: at(0.9, 5.2, 1.9), cam2: at(0.5, innerWidth>innerHeight*1.91 ? 5.234 : 4.7, 1.7), look: t => at(lerp(-1.5, innerWidth>innerHeight*1.91 ? .772 : .1, clamp((t - 1.2) / 3, 0, 1)), 0, 1.25), dur: 5.4, fov: 0.72,
      each: t => { show(); const P = G.P; if (!way) return; if (t < 2.1) { const u = t / 2.1, e = u * u * (3 - 2 * u); P.x = lerp(wx - fx * 3.4, way.a[0], e); P.z = lerp(wz - fz * 3.4, way.a[1], e); P.y = hAt(P.x, P.z); P.face = wf; P.spd = 1.6 * Math.sin(Math.PI * u); P.phase = u * 9; } else { P.spd = 0; GG.Board.film(way, (t - 2.1) / 2.3); } },
      t: '자기에게 있는 버금 수레에 그를 태우매', ref: '창세기 41:43' },
    { fn: () => { GG.Board && GG.Board.filmEnd(); G.teleport(wx, wz, wf); S.q.riding = 1; show(); }, keepFrame:true,cam:cAt(0,6.74,1.91,2.64),cam2:cAt(0,6.35,1.633,2.361),look:cAt(0,1.42,0,1.225),dur:7.5,fov:.812, sfx: 'cheerC', each: t => drive(0, t),
      t: '무리가 그 앞에서 소리 지르기를 「엎드리라」 하더라.', ref: '창세기 41:43' },
    { keepFrame:true,cam:cAt(7.5,-5.423,-.91,3.298),look:cAt(7.5,3.379,.26,1.012), dur: 6, fov: 0.86, sfx: 'cheerC', each: t => drive(7.5, t), t: '「엎드리라! 엎드리라!」', ref: '창세기 41:43' },
    { keepFrame:true,cam:cAt(13.5,1.186,2.421,1.651),cam2:cAt(13.5,1.341,2.254,1.695),look:cAt(13.5,.264,0,1.593),dur:5,fov:.707, each: t => drive(13.5, t) },
    { keepFrame:true, cam:cAt(18.5,9.15,-1.94,5.92),cam2:cAt(18.5,5.08,-2.375,18.95),look:cAt(18.5,1.062,0,.728),fov:.86,dur: 7, each: t => drive(18.5, t), t: '바로가 그로 애굽 전국을 총리하게 하였더라.', ref: '창세기 41:43', fadeOut: 1.4 },
    { fn: () => { S.q.parade = 0; S.q.riding = 0; if (CT) { CT.film = null; CT.cineHide = true; } crowdLine(G, road, false); G.teleport(cx, cz, Math.PI); pharSeat(true); place('pharaoh', px, pz, 0, { sit: true }); }, fadeIn: 1.2, music: 'j_court',
      cam: [px + 2, ph + 0.8, pz + 4.2], look: [px, ph + 1.3, pz], dur: 7, n: '바로', t: '나는 바로라. 애굽 온 땅에서 네 허락 없이는 수족을 놀릴 자가 없으리라.', ref: '창세기 41:44', e: 'solemn' },
    { cam: [cx - 3, chh + 2.2, cz + 3], look: [cx, chh + 1.3, cz - 2], dur: 6, t: '그가 요셉의 이름을 사브낫바네아라 하고,', ref: '창세기 41:45', fadeOut: 1.2 },
  ], () => { GG.Game.musicOverride = null; next(); });
}

// ------------------------------------------------------------------ ⑦ the wedding feast: the feast tutorial (the village feast's own table, food and dance)
function wedStart(S, G, re) { const c = C4(S);
  const setUp = () => { if (S.time < 17.6) S.time = 17.6; G.teleport(WED.x, WED.z + 7, Math.PI); G.setOutfit('josephVizier');
    GG.Feast && GG.Feast.stage({ x: WED.x, z: WED.z, v: { id: 'royalWed', n: '잔치 자리', folk: WED_GUESTS.map(([id]) => ({ id })) } });
    WED_GUESTS.forEach(([id, name, look, mode], i) => { const a = (i / WED_GUESTS.length) * Math.PI * 2 + 0.3, r = i % 2 ? 4.6 : 3.4, x = WED.x + Math.cos(a) * r, z = WED.z + Math.sin(a) * r;
      if (!G.npc(id)) G.spawnNPC({ id, name, look, x, z, face: Math.atan2(WED.x - x, WED.z - z), noTalk: true, noTag: true, act: mode === 'sit' ? null : mode }); if (mode === 'sit') place(id, x, z, Math.atan2(WED.x - x, WED.z - z), { sit: true }); });
    if (!G.npc('potipherah')) G.spawnNPC({ id: 'potipherah', name: '온의 제사장 보디베라', look: LOOK.priest, x: WED.x + 2.2, z: WED.z - 2.4, face: 0, noTalk: true });
    place('potipherah', WED.x + 2.2, WED.z - 2.4, 0, { sit: true }); place('asenath', WED.x - 2.2, WED.z - 2.4, 0, { sit: true }); };
  setUp();
  if (c.wedIn) return;
  GG.Game.musicOverride = 'j_plenty';
  /* the two of them at the head of the table, everybody round them (it was twelve seconds of an empty house wall) */
  const h = hAt(WED.x, WED.z), jx = WED.x + 0.37, ax = WED.x - 0.37, z0 = WED.z - 2, couple = k => { G.teleport(jx, z0, -0.7 * k); place('asenath', ax, z0, 0.7 * k, { sit: false }); if (G.npc('wg6')) place('wg6', WED.x + 2.6, WED.z - 3.4, -0.65); /* (his raised hands stood out behind Joseph's head) */ };
  cine([
    { fn: () => couple(0.35), fadeIn: 1.2, keepFrame: true, title: '혼인 잔치', sub: '', cam: [WED.x + 2.6, h + 3.1, WED.z + 9.4], cam2: [WED.x + 1.7, h + 2.5, WED.z + 7.2], look: [WED.x, h + 1.25, z0], fov: 0.86, dur: 5.6 },
    { cut: true, fn: () => couple(1), keepFrame: true, cam: [WED.x - 1.7, h + 1.75, z0 + 4.4], cam2: [WED.x - 1.35, h + 1.7, z0 + 3.9], look: [WED.x, h + 1.2, z0], fov: 0.66, dur: 7, t: '또 온 제사장 보디베라의 딸 아스낫을 그에게 주어 아내를 삼게 하니라.', ref: '창세기 41:45' }],
  () => { c.wedIn = 1; G.checkStep(); });
}
/* 잔치 밤 → 강 위의 새벽 「일곱 해 풍년」 → 아침, 성문 밖의 버금 수레. 마지막 그림이 곧 걷기 시작하는 자리예요. (순찰의 말씀 41:46은 걸을 때 풍경 위에 떠요: js/after.js) */
function wedEnd(S, G, next) { const c = C4(S), H = [-25, -29.5, 1.2], hs = Math.sin(H[2]), hc = Math.cos(H[2]), A = [H[0] - hs * 6.4, H[1] - hc * 6.4], h = hAt(H[0], H[1]);
  const morning = () => { GG.Feast && GG.Feast.stage(null); WED_GUESTS.forEach(([id]) => { if (G.npc(id)) G.removeNPC(id); }); if (G.npc('potipherah')) G.removeNPC('potipherah'); S.q.chariotOk = 1; S.q.riding = 0; S.q.needCart = 1; S.q.cartAt = { x: -20.6, z: -25.6, f: Math.PI }; G.teleport(A[0], A[1], H[2]); };
  const walk = (t0, sp) => t => { const L = Math.hypot(H[0] - A[0], H[1] - A[1]); runHero(G.P, A, [H[0], H[1]], Math.min(1, (t0 + t) * sp / L), sp); G.P.face = H[2]; if (GG.Cart) GG.Cart.cineHide = false; };
  cine([{ cam: [WED.x + 8, hAt(WED.x, WED.z) + 4, WED.z + 10], cam2: [WED.x + 6, hAt(WED.x, WED.z) + 6, WED.z + 8], look: [WED.x, hAt(WED.x, WED.z) + 1, WED.z], dur: 7, t: '요셉이 애굽 왕 바로 앞에 설 때에 삼십 세라.', ref: '창세기 41:46', fadeOut: 1.6 },
    { fn: morning, hour: 5.9, fadeIn: 1.6, keepFrame: true, music: 'j_plenty', title: '일곱 해 풍년', sub: '창세기 41:46–52', cam: [-84, hAt(-84, -120) + 7, -120], cam2: [-85.5, hAt(-84, -120) + 8.2, -113], look: [-98, 0.4, -60], look2: [-97, 0.8, -60], fov: 0.95, dur: 6.2 },
    { hour: 7.2, keepFrame: true, cam: [-17.4, h + 1.5, -22.8], cam2: [-17.9, h + 1.62, -23.3], look: [-27.4, h + 1.5, -30.6], look2: [-26.6, h + 1.45, -30.2], fov: 0.86, dur: 3.4, each: walk(0, 1.25) },
    { home: H, dur: 3, each: walk(3.4, 1.25) }],
  () => { G.teleport(H[0], H[1], H[2]); GG.Game.musicOverride = null; c.wedDone = 1; next(); }, { cart: true }); }
{ const a = npcs.find(n => n.id === 'asenath'); if (a) { const s0 = a.show; a.show = S => S.step === 'c4_wedding' || s0(S); } }

// ------------------------------------------------------------------ the new steps
const CH4 = {
  c4_go: { ch: 5, obj: '바로의 사자를 따라 궁으로', target: 'npc:messenger', need: ['messenger'],
    enter(S, G) {
      C4(S).atGate = 0;
      fade(() => { G.teleport(SPOTS.palaceGate[0], SPOTS.palaceGate[1] + 2, Math.PI); }, () => {
        C4(S).atGate = 1; G.checkStep();
      });
    },
    check: S => !!C4(S).atGate, done(S, G, next) { GG.Game.musicOverride = 'j_court'; next(); }, next: 'c4_court' },
  c4_robe: { ch: 5, obj: S => { const c = C4(S), r = ROBE4.find(q => !c[q[0]]); return r ? r[1] : '바로 앞에서'; },
    list: S => { const c = C4(S); return [{ t: '인장 반지', ok: !!c.ring }, { t: '세마포 옷', ok: !!c.linen }, { t: '금사슬', ok: !!c.chain }]; },
    target: () => ({ x: SPOTS.court[0], z: SPOTS.court[1] }), need: ['pharaoh'],
    enter(S, G, re) {
      stage(S, G);
      // Warm the decorated pair before the long court scene. The wagon
      // must be drawn with both horses on the first frame of the parade.
      G.animalMesh('horse','plain',{royal:1});
      if (!re) say([N('pharaoh', '내가 너로 애굽 온 땅을 총리하게 하노라.', '창세기 41:41', 'solemn')]); },
    check: S => { const c = C4(S); return !!(c.ring && c.linen && c.chain); }, done(S, G, next) { cinParade4(S, G, (...a) => { try { pharSeat(true); const n = G.npc('pharaoh'); if (n && Math.hypot(n.x + 30, n.z + 177.2) > 0.5) place('pharaoh', -30, -177.2, 0, { sit: true }); } catch (e) { } next && next(...a); }); }, next: 'c4_wedding' },
  c4_wedding: { ch: 5, obj: '아스낫과의 혼인', target: () => ({ x: WED.x, z: WED.z }), need: ['asenath'],
    enter(S, G) { wedStart(S, G); },
    check: S => !!C4(S).wedIn, done(S, G, next) { wedEnd(S, G, next); }, next: 'c5_patrol' }
};
GG.Game.CTX.push(function (S) { const G = Gm(), p = G.P; if (!S || G.cineOn || GG.UI.busy() || S.step !== 'c4_robe') return null; const c = C4(S), r = ROBE4.find(q => !c[q[0]]); if (!r) return null;
  const [x, z] = SPOTS.court, d = Math.hypot(p.x - x, p.z - z); if (d > 4.5) return null; return [{ d: d - 0.8, x: p.x, z: p.z, y: 1.2, story: true, noMagnet: true, key: 'c4Robe', label: r[1], use: () => robe4(S, G, r[0]) }]; });
function ch4Tick(dt, S) { if (!S || !/^c4_/.test(S.step || '')) return; try { const G = Gm(), c = C4(S);
    if (S.step === 'c4_go') escTick(dt);
    if ((S.step === 'c4_robe' && c.linen) || S.step === 'c4_wedding') { if (!GG.Cine.on && S.outfit !== 'josephVizier') G.setOutfit('josephVizier'); }
  } catch (e) { console.error('ch4', e); } }
/* put the new steps in order (c4_answer now ends in c4_robe; the old cinInvest is no longer used) */
{ const keys = Object.keys(steps), cut = keys.indexOf('c4_shave'), tail = keys.slice(cut + 1).map(k => [k, steps[k]]); for (const [k] of tail) delete steps[k];
  steps.c4_go = CH4.c4_go; for (const [k, v] of tail) { steps[k] = v; if (k === 'c4_answer') { steps.c4_robe = CH4.c4_robe; steps.c4_wedding = CH4.c4_wedding; } }
  ORDER = Object.keys(steps); }
// =================================================================== v18.77 5장 다시 짜기 · 「일곱 해 풍년」 (e_ch5.js · 설계표_5장_v18_74.md)
/* 창 41:46–54. 메인 이야기에는 성경에 없는 일 · 만남 · 대사를 넣지 않아요. 요셉의 말은 성경 말씀만(41:34–36 · 41:51–52).
   ① 순찰(41:46): 버금 수레 배우기 · 세 마을 돌며 설득하기(요셉의 말은 바로 앞에서 아뢴 41:34–36) · 곳간 터 재기
   ② 풍년 첫해(41:47): 왕실 밭 두 이랑 · 쟁기질 → 씨 뿌리기 → 나흘 기다림 → 거두기 → 단 묶기 → 타작 → 키질(오후 바람) → 자루 → 오분의 일(41:34)
   ③ 성읍 곳간(41:48 「각 성에 저장하되」): 터 다지기 → 기초 돌 → 벽돌(사흘 말리기) → 벽 다섯 켜(하루 한 켜) → 문 → 둥근 지붕 → 회칠 → 첫 곡식
      · 기다리는 동안 곁이야기를 할 수 있어요(game.js CALM) · 서쪽 · 남쪽 곳간은 장면으로
   ④ 므낫세(41:50–51) ⑤ 해마다 쌓기: 둘째 해 거둔 곡식을 수레로 서쪽 · 남쪽 곳간에 ⑥ 에브라임(41:52) ⑦ 세기를 그침(41:49) ⑧ 풍년이 그침(41:53–54) */
const C5 = S => S.q.c5 || (S.q.c5 = {});
const FIELD5 = 'royal', ROWS5 = [0, 1];
const THRESH5 = [-61.5, -151], STONE5 = [24.5, -58.5], BRICK5 = [-41.5, -113.5];
const GR5 = id => sites.find(s => s.id === id);
const field5 = () => fields.find(f => f.id === FIELD5);
const rowPos5 = j => { const F = field5(); return [F.x, F.z + (j - (F.rows - 1) / 2) * F.ts]; };
const rowIds5 = j => { const F = field5(), out = []; for (let i = 0; i < F.cols; i++) out.push(FIELD5 + ':' + i + ',' + j); return out; };
const plots5 = () => ROWS5.flatMap(rowIds5);
const ripe5 = S => plots5().filter(k => { const p = S.plots[k]; return p && p.s === 2 && p.c === 'wheat' && p.st >= 3; }).length;
const growing5 = S => plots5().filter(k => { const p = S.plots[k]; return p && p.s === 2 && p.c === 'wheat'; }).length;
const MG5 = (kind, o, then) => GG.UI.minigame(kind, o, ok => { if (!ok) { Gm().sfx('fail', { vol: 0.4 }); GG.UI.toast('한 번 더 해 봐요'); return; } then(); });
const hr5 = S => S.time % 24;
const sinceDay = (S, d) => S.day > (d === undefined ? -1 : d);

// ------------------------------------------------------------------ ① 순찰 · 세 마을 설득 · 곳간 터 재기 (41:46)
const SITE5 = [['A', 'granA', '성읍'], ['B', 'granB', '서쪽 마을'], ['C', 'granC', '남쪽 마을']];
Object.assign(steps.c5_patrol, {
  obj: '성읍의 감독관과 곳간 터 정하기', list: () => [], target: 'npc:overseerC',
  enter(S, G, re) {
    stage(S, G); S.q.chariotOk = 1; S.q.needCart = 0; /* (「그가 바로 앞을 떠나 애굽 온 땅을 순찰하니」는 걷기 시작하면 떠올라요: js/after.js) */
  },
  check: S => qd(S, 'metC'),
  done(S, G, next) { next(); }, next: 'c5_build'
});
Object.assign(steps.c5_patrol.talk, {
  /* the wagon master teaches (no 「shall I learn?」 answer of Joseph's) */
  cartMan(S, G) { if (!S.q.needCart) return false; say([N('cartMan', '총리님! 바로께서 내리신 버금 수레입니다.', '창세기 41:43'), N('cartMan', '말은 제가 길들여 놓았습니다. 곡식 표본 자루도 짐칸에 실어 두었으니 서쪽 촌장에게 전해 주십시오.'),
    N('cartMan', '천천히 몰면 온종일도 가지만, 줄곧 달리면 금세 지칩니다.'),
    N('cartMan', '서기 카이가 성읍 감독관에게 갈 일이 있습니다. 옆자리에 태워 주십시오.'), T('수레 뒤에서 A로 올라요. 왼쪽 스틱으로 방향을 잡고, 「전진」을 한 번 누르면 걷고 두 번이면 보통 걸음, 세 번부터는 달려요. 「정지」로 세우고, 사람 곁에서 「태우기」를 누르면 옆자리에 태워요.')], () => { S.q.cartTut = 1; S.q.needCart = 0; S.cartStore = S.cartStore || {}; S.cartStore.qSample = 1; G.UI.quest(); }); },
  overseerC(S, G) { if (S.q.metC) return false; const pax = qd(S, 'tPax');
    say([N('overseerC', '총리님! 바로께서 명하신 대로 성읍 동쪽에 곳간 터를 닦아 두었습니다. 말뚝과 줄도 쳐 두었지요.'), N('overseerC', '우니의 마당에 흙벽돌을 줄지어 말리고 있습니다. 터를 한번 재어 보시지요.')]
      .concat(pax ? [N('kaiClerk', '감독관님, 곳간에 들어오는 곡식은 제가 날마다 장부에 적겠습니다.'), N('overseerC', '서기 카이까지 오셨군요! 장부가 있으면 한 톨도 새지 않겠습니다.', '', 'happy'), N('kaiClerk', '총리님, 여기까지 태워 주셔서 감사합니다. 걸어왔으면 해가 졌을 겁니다.', '', 'happy')] : []),
      () => { tick(S, 'metC'); if (pax && GG.Cart && GG.Cart.kaiOff) GG.Cart.kaiOff(); }); },
  /* v18.77 the villages are persuaded with Joseph's own words before Pharaoh (41:34–36) — the only words of his here */
  overseerW(S, G) { if (S.q.metW) return false;
    const inBag = G.inv('qSample') > 0, inCart = !!(S.cartStore && S.cartStore.qSample), inBox = !inBag && !inCart && Object.keys(S).some(k => (k === 'store' || /^horseBox_/.test(k)) && S[k] && S[k].qSample > 0);
    if (inBox || (!inBag && inCart)) { say([N('overseerW', '총리님, 바로께서 곡식 표본을 보내신다 들었습니다. 우리 마을 곡식과 견주어 보고 싶습니다.'), T(inBox ? '곡식 표본 자루를 다른 곳에 맡겨 두었어요. 가져와서 다시 와요.' : '곡식 표본 자루는 수레 짐칸에 있어요. 꺼내서 다시 말을 걸어요.')], () => { S.q.sampleAsk = inBox ? 2 : 1; G.UI.quest(); if (!inBox && GG.UI.help) setTimeout(() => GG.UI.help('cartBox', '짐칸에서 꺼내기', '수레 뒤에 서면 뜨는 「짐칸」 단추를 누르거나, 수레 위에서 「짐칸」 단추를 눌러요 · 곡식 표본 자루를 눌러 가방에 넣고 촌장에게 다시 말을 걸어요'), 300); }); return; }
    say([N('overseerW', '오분의 일이라니요, 총리님! 풍년에 곡식을 왜 쌓아 둡니까? 지금 팔면 다 금이 될 텐데!', '', 'angry'),
      { n: '', t: '요셉은 바로 앞에서 아뢴 말을 촌장에게 들려주었어요. 무엇이라 했을까요?', choices: [
        { t: '「애굽 땅에 임할 일곱 해 흉년을 예비하시면 땅이 이 흉년을 인하여 멸망치 아니하리이다」', ok: true },
        { t: '「바로의 명이니 따르지 않으면 벌을 받으리라」', ok: false, fb: '요셉이 바로 앞에서 한 말은 겁을 주는 말이 아니었어요. 흉년을 예비하자는 말이었어요(창 41:36).' },
        { t: '「곡식을 쌓아 두면 값이 오르리라」', ok: false, fb: '요셉의 계획은 돈벌이가 아니었어요. 흉년에 땅이 망하지 않게 하는 것이었어요(창 41:36).' }] },
      J('이와 같이 그 곡물을 이 땅에 저장하여 애굽 땅에 임할 일곱 해 흉년을 예비하시면 땅이 이 흉년을 인하여 멸망치 아니하리이다.', '창세기 41:36'),
      N('overseerW', '…칠 년 흉년이라. 제 손녀가 이제 막 걸음마를 뗐습니다. 알겠습니다, 총리님. 서쪽 마을은 오분의 일을 바치겠습니다.', '', 'tender'), T('요셉은 곡식 표본 자루를 촌장에게 건넸어요.')],
      () => { if (G.inv('qSample') > 0) G.take('qSample', 1); else if (S.cartStore && S.cartStore.qSample) delete S.cartStore.qSample; S.q.sampleAsk = 0; GG.UI.pop && GG.UI.pop('곡식 표본을 전했어요', '퀘스트 물건', 'sack'); tick(S, 'metW'); }); },
  overseerS(S, G) { if (S.q.metS) return false;
    say([N('overseerS', '총리님, 저희 마을도 따르겠습니다. 다만… 해마다 거둔 것을 바치면 우리 아이들은 무엇을 먹습니까?', '', 'sad'),
      { n: '', t: '요셉은 바로 앞에서 아뢴 말을 들려주었어요. 무엇이라 했을까요?', choices: [
        { t: '「그 일곱 해 풍년에 애굽 땅의 오분의 일을 거두되」', ok: true },
        { t: '「거둔 것을 모두 바치라」', ok: false, fb: '요셉이 바로 앞에서 말한 것은 오분의 일이었어요(창 41:34).' },
        { t: '「바치지 않아도 되리라」', ok: false, fb: '오분의 일은 거두어 각 성에 쌓아 두어야 했어요(창 41:34–35).' }] },
      J('바로께서는 또 이같이 행하사 국중에 여러 관리를 두어 그 일곱 해 풍년에 애굽 땅의 오분의 일을 거두되', '창세기 41:34'),
      N('overseerS', '다섯에 하나라면… 넷은 우리 몫이군요! 곳간 터는 마을 서쪽 언덕 위라 들었습니다. 거기라면 강물이 넘쳐도 물 한 방울 들지 않겠지요.', '', 'happy')], () => tick(S, 'metS')); } });

// ------------------------------------------------------------------ ② 풍년 첫해 · 왕실 밭 한 바퀴 (41:47–48 · 41:34)
const CH5 = {};
CH5.c5_farm = { ch: 6, obj: S => farmObj5(S), list: S => { const c = C5(S), r = ripe5(S), g = growing5(S); return [
    { t: '소와 쟁기로 이랑 갈기 (' + Math.min(2, c.plow || 0) + '/2)', ok: (c.plow || 0) >= 2 }, { t: '밀 씨 뿌리기 (' + Math.min(2, c.sow || 0) + '/2)', ok: (c.sow || 0) >= 2 },
    { t: '밀이 자라기를 기다리기 · 나흘', ok: !!c.harvest || (g > 0 && r === g) }, { t: '낫으로 밀 거두기 · 네 칸 (나머지는 일꾼들과)' + ((c.sow || 0) >= 2 && !c.harvest && g ? ` (${Math.min(4, plots5().length - g)}/4)` : ''), ok: !!c.harvest },
    { t: '거둔 밀 단 묶기', ok: !!c.bind }, { t: '타작마당 · 소가 밟아 이삭 떨기', ok: !!c.thresh }, { t: '키질하기 (바람 부는 오후)', ok: !!c.winnow }, { t: '자루에 담기', ok: !!c.bag }, { t: '서기 카이와 오분의 일 나누기', ok: !!c.fifth }]; },
  enter(S, G, re) { G.unlock(FIELD5); (S.irrigated = S.irrigated || {})[FIELD5] = 1; if (!G.tool('sickle')) G.giveTool('sickle');
    if (!re) narr([{ kick: '풍년 첫해 · 왕실 밭', title: '한 해 농사', t: '나일 물이 물러간 왕실 밭에 검은 흙이 드러났어요. 일꾼들과 함께 이랑을 갈고, 씨를 뿌리고, 거두어 곳간 몫을 떼어 놓아요. 밀이 자라는 동안에는 곁이야기를 하러 다녀와도 돼요.', ref: '' }]); },
  target: S => { const c = C5(S); if ((c.plow || 0) < 2) { const [x, z] = rowPos5(ROWS5[c.plow || 0]); return { x, z }; } if ((c.sow || 0) < 2) { const [x, z] = rowPos5(ROWS5[c.sow || 0]); return { x, z }; }
    if (!c.harvest) { const [x, z] = rowPos5(0.5); return { x, z }; } if (!c.bind) { const [x, z] = rowPos5(0.5); return { x, z }; } if (!c.fifth && c.bag) return 'npc:kaiClerk'; return { x: THRESH5[0], z: THRESH5[1] }; },
  check: S => !!C5(S).fifth,
  done(S, G, next) { narr([{ kick: '창세기 41:48', title: '각 성에 저장하되', t: '요셉이 애굽 땅에 있는 그 칠 년 곡물을 거두어 각 성에 저축하되, 각 성 주위의 밭의 곡물을 그 성 중에 저장하매. 이제 성읍 곳간을 지어요.', ref: '창세기 41:48' }], next); }, next: 'c5_build',
  talk: { kaiClerk(S, G) { const c = C5(S); if (!c.bag || c.fifth) return false;
    say([N('kaiClerk', '총리님, 열 자루가 나왔습니다. 바로께 드릴 오분의 일은 몇 자루입니까?'),
      { n: '', t: '열 자루의 오분의 일은? (서기관 이피에게 배운 애굽 숫자: │ 하나 · ∩ 열)', choices: [{ t: '││ (두 자루)', ok: true }, { t: '│││││ (다섯 자루)', ok: false, fb: '다섯 자루는 절반이에요. 다섯 자루마다 한 자루씩이니, 열 자루라면 두 자루예요.' }, { t: '∩ (열 자루)', ok: false, fb: '그러면 밭 임자 몫이 하나도 없어요. 다섯에 하나씩이에요.' }] },
      N('kaiClerk', '두 자루는 곳간 몫, 여덟 자루는 밭 임자 몫. 장부에 적었습니다.', '', 'happy'), T('곳간이 서기 전까지, 곳간 몫 두 자루는 성읍 창고에 맡겨 두었어요.')], () => { c.fifth = 1; GG.UI.quest(); G.checkStep(); }); } } };
function farmObj5(S) { const c = C5(S), r = ripe5(S), g = growing5(S);
  if ((c.plow || 0) < 2) return '왕실 밭 · 소와 쟁기로 이랑 갈기'; if ((c.sow || 0) < 2) return '왕실 밭 · 밀 씨 뿌리기';
  if (!c.harvest && g && r < g) { const left = Math.max(1, 4 - (S.day - (c.sowDay || S.day))); return `밀이 자라기를 기다리기 · ${left}일쯤 (곁이야기를 해도 돼요)`; }
  if (!c.harvest) return '낫으로 밀 거두기 (낫을 손에 들고 밭에서 A)'; if (!c.bind) return '거둔 밀 단 묶기'; if (!c.thresh) return '타작마당 · 소가 밟아 이삭 떨기';
  if (!c.winnow) return hr5(S) >= 13 && hr5(S) < 18.5 ? '키질하기 · 바람이 불어요' : '키질하기 · 바람이 부는 오후(1시~6시)까지 기다리기'; if (!c.bag) return '자루에 담기'; return '서기 카이와 오분의 일 나누기'; }
let OX5 = 0;
function ox5(on, x, z) { const G = Gm(); if (on) { if (!G.npc('ox5')) G.spawnNPC({ id: 'ox5', name: '황소', animal: 'cow', x, z, face: Math.PI / 2, noTalk: true, noTag: true, noBond: true }); else G.npcTo('ox5', x, z, Math.PI / 2, false); OX5 = 1; }
  else if (G.npc('ox5')) { G.removeNPC('ox5'); OX5 = 0; } }
function plow5(S, G, j) { const c = C5(S), F = field5(), [x, z] = rowPos5(j), x0 = F.x - F.cols * F.ts / 2 - 1.2, x1 = F.x + F.cols * F.ts / 2 + 1.2;
  ox5(true, x0, z); G.teleport(x0 - 1.6, z, Math.PI / 2); const ox = G.npc('ox5'); if (ox) G.npcWalk('ox5', x1, z, null, 0.7);
  MG5('push', { title: '쟁기질', hint: '황소가 쟁기를 끌어요. 쟁기 자루를 꾹 눌러 이랑이 곧고 깊게 나도록 해요.', need: 8, dur: 14, btn: '누르기', unit: '고랑' }, () => {
    for (const k of rowIds5(j)) { S.plots[k] = { s: 1 }; } G.ENT.plotsDirty = true; G.FX.burst(x, hAt(x, z) + 0.2, z, 24, { c: [0.35, 0.25, 0.18], sp: 2, up: 1.2, spread: 5 });
    c.plow = (c.plow || 0) + 1; ox5(false); GG.UI.toast(c.plow >= 2 ? '두 이랑을 다 갈았어요 · 이제 씨를 뿌려요' : '한 이랑을 갈았어요'); GG.UI.quest(); }); }
function sow5(S, G, j) { const c = C5(S), [x, z] = rowPos5(j); act('plant', 1.2);
  MG5('rhythm', { title: '씨 뿌리기', hint: '박자에 맞춰 한 줌씩 흩뿌려요. 고르게 뿌려야 고르게 나요.', beats: 14, need: 9 }, () => {
    for (const k of rowIds5(j)) { S.plots[k] = { s: 2, c: 'wheat', st: 0, g: 0, w: 1 }; } G.ENT.plotsDirty = true; c.sow = (c.sow || 0) + 1; if (c.sow >= 2) c.sowDay = S.day;
    GG.UI.toast(c.sow >= 2 ? '씨를 다 뿌렸어요 · 나흘쯤 지나면 거둘 수 있어요 (곁이야기를 해도 돼요)' : '한 이랑에 씨를 뿌렸어요'); GG.UI.quest(); }); }
function bind5(S, G) { act('gather', 1.4); MG5('wrestle', { title: '단 묶기', hint: '밀 한 아름을 모아 짚 끈으로 꽉 조여 묶어요.', need: 6, dur: 14, btn: '조이기', unit: '단' }, () => { C5(S).bind = 1; GG.UI.toast('밀단을 묶어 타작마당으로 날랐어요'); GG.UI.quest(); }); }
function thresh5(S, G) { const [x, z] = THRESH5; ox5(true, x + 2.6, z); const path = []; for (let k = 1; k <= 8; k++) { const a = k / 8 * Math.PI * 2; path.push([x + Math.cos(a) * 2.6, z + Math.sin(a) * 2.6]); } G.npcWalk('ox5', path[7][0], path[7][1], null, 0.9, path.slice(0, 7)); G.teleport(x + 3.6, z + 2.4, -2.2);
  MG5('balance', { title: '타작', hint: '황소가 마당을 돌며 이삭을 밟아요. 고삐를 잡고 소가 원 밖으로 나가지 않게 가운데를 지켜요.', dur: 10 }, () => { C5(S).thresh = 1; ox5(false); GG.UI.toast('이삭이 다 떨어졌어요 · 오후 바람에 키질해요'); GG.UI.quest(); }); }
function winnow5(S, G) { const h = hr5(S); if (h < 13 || h >= 18.5) { GG.UI.toast('아직 바람이 없어요 · 바람은 오후 1시부터 6시 사이에 불어요'); return; } act('gather', 1.2);
  MG5('rhythm', { title: '키질', hint: '바람이 불 때 낟알을 높이 던져 올려요. 가벼운 겨는 날아가고 낟알만 떨어져요.', beats: 16, need: 10 }, () => { C5(S).winnow = 1; G.FX.burst(THRESH5[0], hAt(THRESH5[0], THRESH5[1]) + 1.4, THRESH5[1], 30, { c: [0.95, 0.85, 0.55], sp: 2.4, up: 2.2 }); GG.UI.toast('겨가 바람에 날아가고 낟알만 남았어요'); GG.UI.quest(); }); }
function bag5(S, G) { act('pick', 1); MG5('count', { title: '자루에 담기', hint: '낟알을 자루에 퍼 담아요. 자루 열 개.', need: 10, dur: 14, btn: '담기', unit: '자루' }, () => { C5(S).bag = 1; GG.UI.toast('곡식 열 자루 · 서기 카이에게 가요'); GG.UI.quest(); G.checkStep(); }); }

// ------------------------------------------------------------------ ③ 성읍 곳간 · 직접 공들여 (41:48)
const W5 = ['일꾼 메리', '일꾼 세티', '일꾼 아메'];
const WK5 = [[-3.6, 4.2, 'swing'], [3.8, 4.4, 'gather'], [5.8, -1.2, 'pick']];
function workers5(on) {
  const G = Gm(), s = GR5('granA');
  WK5.forEach(([dx, dz, act], i) => {
    const id = 'gw5_' + i;
    if (on && !G.npc(id)) G.spawnNPC({ id, name: W5[i], look: i === 1 ? LOOK.farmerThin : LOOK.farmer,
      x: s.x + dx, z: s.z + dz, face: Math.atan2(-dx, -dz), noTalk: true, noTag: true, noBond: true, act });
    if (!on && G.npc(id)) G.removeNPC(id);
  });
}

CH5.c5_build = {
  ch: 6, obj: '성읍 곳간 짓고 첫 곡식 들이기',
  enter(S, G) { G.unlock('royal'); S.q.c5carry = 0; workers5(true); },
  target: () => { const s = GR5('granA'); return { x: s.x, z: s.z + 3.6 }; },
  check: S => !!C5(S).firstGrain,
  done(S, G, next) { twoGranaries5(S, G, next); }, next: 'c5_manasseh'
};
function finishGranary5(S, G, site, opt) {
  if (S.built[site.id]) return;
  S.siteWork = S.siteWork || {};
  S.siteWork[site.id] = { opt, n: (site.work || 9) - 1 };
  G.siteWork(site);
}
function startGranary5(S, G) {
  const site = GR5('granA'), { x, z } = site, h = hAt(x, z);
  act('pick', 1);
  cine([{ cam: [x + 7, h + 4, z + 9], look: [x, h + 2, z], dur: 6, music: 'j_plenty',
    fn: () => finishGranary5(S, G, site, { shape: 'dome', finish: 'white', band: 'blue' }),
    t: '일꾼들이 함께 흙벽돌을 쌓아 성읍의 곳간을 세웠습니다.' }],
  () => firstGrain5(S, G));
}
function firstGrain5(S, G) { const s = GR5('granA'), h = hAt(s.x, s.z), sc = G.npc('scribeR');
  cine([{ fn: () => { G.teleport(s.x + 1.4, s.z + 3.2, Math.PI); if (sc) G.npcTo('scribeR', s.x - 2.2, s.z + 4.2, 2.6, false); }, cam: [s.x + 6, h + 3.4, s.z + 9], look: [s.x, h + 3, s.z], dur: 6, t: '곳간 몫 두 자루가 꼭대기 구멍으로 쏟아져 들어갔습니다. 왕궁 서기관이 곳간 장부에 첫 줄을 적었습니다.' }], () => { C5(S).firstGrain = 1; G.checkStep(); }); }
function twoGranaries5(S, G, next) {
  const b = GR5('granB'), c = GR5('granC'), hb = hAt(b.x, b.z), hc = hAt(c.x, c.z);
  const fin = id => finishGranary5(S, G, GR5(id), { shape: 'dome', finish: id === 'granB' ? 'ochre' : 'white', band: id === 'granB' ? 'red' : 'green' });
  workers5(false);
  cine([{ cam: [b.x + 12, hb + 6, b.z + 12], cam2: [b.x + 9, hb + 5, b.z + 9], look: [b.x, hb + 1.5, b.z], dur: 6, music: 'j_plenty', t: '서쪽 마을에서도 일꾼들이 같은 차례로 곳간을 지었습니다. 터를 다지고, 벽돌을 말리고, 하루에 한 켜씩.' },
    { fn: () => fin('granB'), cam: [b.x + 8, hb + 4, b.z + 10], look: [b.x, hb + 2.4, b.z], dur: 5, t: '서쪽 마을 곳간이 섰습니다.' },
    { cam: [c.x + 12, hc + 6, c.z - 12], cam2: [c.x + 9, hc + 5, c.z - 9], look: [c.x, hc + 1.5, c.z], dur: 6, t: '남쪽 마을의 곳간은 강물이 닿지 않는 언덕 위에 섰습니다.' },
    { fn: () => fin('granC'), cam: [c.x + 8, hc + 4, c.z - 10], look: [c.x, hc + 2.4, c.z], dur: 5, t: '이렇게 곳간 셋이 섰습니다.', ref: '창세기 41:48' }], () => { GG.Game.musicOverride = null; next(); }); }

// ------------------------------------------------------------------ ④ ⑥ two sons (41:50–52) · only the Bible's words
function birthScene(S, G, which) { /* v18.77 (redeclared: no made-up words of Asenath's, no look east, no toddling Manasseh) */
  const ax = 7.6, az = -137.4, h = hAt(ax, az);
  if (which === 'manasseh') cine([
    { fn: () => { G.teleport(ax + 1.4, az + 1.8, -2.4); place('asenath', ax, az, 0.6, { sit: true }); S.time = GG.Game.clockTo(S, 19.6, 0); }, cam: [ax + 3.4, h + 1.6, az + 3.4], look: [ax + 0.6, h + 1, az + 0.8], dur: 7, music: 'j_night',
      t: '흉년이 들기 전에 요셉에게 두 아들을 낳되, 곧 온 제사장 보디베라의 딸 아스낫이 그에게 낳은지라.', ref: '창세기 41:50' },
    { cam: [ax + 1.45, h + 1.45, az + 0.5], look: [ax + 1.4, h + 1.55, az + 1.8], dur: 9, fov: 0.6, n: '요셉', t: '요셉이 그 장자의 이름을 므낫세라 하였으니, 하나님이 나로 나의 모든 고난과 나의 아비의 온 집 일을 잊어버리게 하셨다 함이요.', ref: '창세기 41:51', e: 'tender', fadeOut: 1.4 },
  ], () => { S.q.born1 = 1; GG.Game.musicOverride = null; const a = G.npc('asenath'); if (a) a.sit = false; S.day += 1; S.time = 7; G.go('c5_ephraim'); });
  else cine([
    { fn: () => { G.teleport(ax + 1.4, az + 1.8, -2.4); place('asenath', ax, az, 0.6, { sit: true }); S.time = GG.Game.clockTo(S, 18.4, 0); }, cam: [ax + 3.4, h + 1.6, az + 3.4], look: [ax + 0.6, h + 1, az + 0.8], dur: 6, music: 'j_hope', t: '아스낫이 둘째 아들을 낳았습니다.', ref: '창세기 41:50' },
    { cam: [ax + 1.45, h + 1.45, az + 0.5], look: [ax + 1.4, h + 1.55, az + 1.8], dur: 9, fov: 0.6, n: '요셉', t: '차자의 이름을 에브라임이라 하였으니, 하나님이 나로 나의 수고한 땅에서 창성하게 하셨다 함이었더라.', ref: '창세기 41:52', e: 'happy', fadeOut: 1.4 },
  ], () => { S.q.born2 = 1; GG.Game.musicOverride = null; const a = G.npc('asenath'); if (a) a.sit = false; G.go('c5_years'); });
}

// ------------------------------------------------------------------ ⑤ year by year (41:48): the second harvest to the west and south granaries
CH5.c5_haul = { ch: 6, obj: S => { const c = C5(S); return !c.load ? '성읍 곳간 앞 · 곡식 자루를 수레에 싣기' : !c.hB ? '수레를 몰고 서쪽 마을 곳간으로 (북쪽 나루 건너)' : !c.hC ? '수레를 몰고 남쪽 마을 곳간으로 (남쪽 나루 건너)' : '곳간 셋에 다 부었어요'; },
  list: S => { const c = C5(S); return [{ t: '성읍 곳간 앞에서 곡식 자루 싣기', ok: !!c.load }, { t: '서쪽 마을 곳간에 붓기', ok: !!c.hB }, { t: '남쪽 마을 곳간에 붓기', ok: !!c.hC }]; },
  enter(S, G, re) { if (!re) narr([{ kick: '풍년 둘째 해', title: '해마다 쌓기', t: '해마다 각 성 주위 밭의 곡물을 그 성의 곳간에 쌓았어요. 올해는 요셉이 몸소 버금 수레에 자루를 싣고 서쪽과 남쪽 곳간까지 가요.', ref: '창세기 41:48' }]); },
  target: S => { const c = C5(S), g = id => { const s = GR5(id); return { x: s.x, z: s.z + 4 }; }; return !c.load ? g('granA') : !c.hB ? g('granB') : !c.hC ? g('granC') : null; },
  check: S => { const c = C5(S); return !!(c.load && c.hB && c.hC); },
  done(S, G, next) { narr([{ kick: '풍년 둘째 해', title: '곳간마다', t: '세 곳간에 곡식 자루가 쌓여 갔습니다.', ref: '' }], next); }, next: 'c5_ephraim' };
const cartNear5 = (x, z, r) => { const G = Gm(), S = G.S(), cp = S.q.riding ? { x: G.P.x, z: G.P.z } : GG.Cart && GG.Cart.rearPos && GG.Cart.rearPos(); return !!cp && Math.hypot(cp.x - x, cp.z - z) < (r || 16); }; /* (riding: the wagon is where Joseph is) */
function haul5(S, G, k) { const c = C5(S), s = GR5(k === 'load' ? 'granA' : k === 'hB' ? 'granB' : 'granC');
  if (k !== 'load' && !cartNear5(s.x, s.z)) { GG.UI.toast('곡식 자루를 실은 버금 수레를 곳간 앞까지 몰고 와요'); return; }
  if (k === 'load' && !cartNear5(s.x, s.z, 20)) { GG.UI.status('loadCart','곳간 앞에 수레가 필요해요','왼쪽의 「수레 부르기」'); return; }
  act('pick', 1); MG5(k === 'load' ? 'balance' : 'count', k === 'load' ? { title: '자루 싣기', hint: '자루를 수레 짐칸에 고르게. 기울지 않게.', dur: 8 } : { title: '곡식 붓기', hint: '자루를 하나씩 풀어 곳간 구멍에 부어요.', need: 6, dur: 12, btn: '붓기', unit: '자루' }, () => {
    c[k] = 1; G.FX.burst(s.x, hAt(s.x, s.z) + 2, s.z, 24, { c: [0.95, 0.85, 0.55], sp: 1.6, up: 2 }); GG.UI.toast(k === 'load' ? '곡식 자루를 실었어요 · 서쪽 마을 곳간으로' : k === 'hB' ? '서쪽 곳간에 부었어요 · 이제 남쪽 마을로' : '남쪽 곳간에도 부었어요'); GG.UI.quest(); G.checkStep(); }); }

// ------------------------------------------------------------------ ⑦ 「세기를 그쳤더라」 (41:49)
CH5.c5_count = { ch: 6, obj: S => '성읍 곳간에서 서기관과 곡식 세기', list: S => [{ t: '곳간의 곡식 세기', ok: !!C5(S).counted }],
  enter(S, G, re) { if (!re) narr([{ kick: '풍년 여섯째 해', title: '곳간마다 가득', t: '해마다 곡식이 들어왔어요. 성읍 곳간 앞에서 왕궁 서기관이 장부를 펴고 기다려요.', ref: '' }]); },
  target: S => { const s = GR5('granA'); return { x: s.x, z: s.z + 4 }; }, check: S => !!C5(S).counted,
  done(S, G, next) { next(); }, next: 'c5_years' };
function count5(S, G) { const s = GR5('granA'), h = hAt(s.x, s.z); act('tally', 1.2);
  MG5('count', { title: '곡식 세기', hint: '서기관이 부르는 대로 자루를 세어요.', need: 12, dur: 14, btn: '하나', unit: '자루' }, () => {
    say([T('열둘, 스물넷, 백… 서기관의 장부가 금세 가득 찼어요.'), T('그날 들어온 수레가 또 줄지어 섰어요.')], () => {
      MG5('count', { title: '곡식 세기 · 또', hint: '수레가 끝없이 들어와요. 계속 세어요.', need: 16, dur: 14, btn: '하나', unit: '자루' }, () => {
        cine([{ cam: [s.x + 10, h + 5, s.z + 12], cam2: [s.x + 16, h + 9, s.z + 18], look: [s.x, h + 2, s.z], dur: 8, t: '저장한 곡식이 바다 모래 같이 심히 많아 세기를 그쳤으니 그 수가 한이 없음이었더라.', ref: '창세기 41:49' }], () => { C5(S).counted = 1; GG.UI.quest(); G.checkStep(); }); }); }); }); }

// ------------------------------------------------------------------ ⑧ the end of the plenty (41:53–54) · the old montage without its made-up line
function plentyMontage(S, G) { /* v18.77 (redeclared) */ const gs = sites.map(s => [s.x, s.z, hAt(s.x, s.z)]);
  cine([
    { fn: () => { LAND = 'plenty'; G.W().recolor(color); RT.sacks = 3; }, cam: [gs[0][0] + 12, gs[0][2] + 7, gs[0][1] + 10], cam2: [gs[0][0] + 8, gs[0][2] + 4, gs[0][1] + 7], look: [gs[0][0], gs[0][2] + 1.5, gs[0][1]], dur: 7, music: 'j_plenty', title: '풍년 일곱째 해', sub: '', t: '저장한 곡식이 바다 모래 같이 심히 많아 세기를 그쳤으니 그 수가 한이 없음이었더라.', ref: '창세기 41:49' },
    { fn: () => { LAND = 'famine'; G.W().recolor(color); }, hour: 13, cam: [-50, 16, 40], cam2: [-70, 20, 10], look: [-100, 1, 40], look2: [-110, 1, 0], dur: 9, music: 'j_famine', sfx: 'wind',
      t: '애굽 땅에 일곱 해 풍년이 그치고, 요셉의 말과 같이 일곱 해 흉년이 들기 시작하매, 각국에는 기근이 있으나 애굽 온 땅에는 식물이 있더니', ref: '창세기 41:53–54', fadeOut: 1.6 },
    { black: true, title: '일곱 해 흉년', sub: '창세기 41:53–42:9', cam: [-22, 6, -60], look: [-22, 1, -66], dur: 4 },
  ], () => { GG.Game.musicOverride = null; S.day += 7 * 360; G.go('c6_dry'); });
}

// ------------------------------------------------------------------ the actions (A)
GG.Game.CTX.push(function (S) { const G = Gm(), p = G.P; if (!S || G.cineOn || GG.UI.busy() || !/^c5_/.test(S.step || '')) return null; const st = S.step, c = C5(S), out = [];
  const at = (x, z, r, o) => { const d = Math.hypot(x - p.x, z - p.z); if (d < (r || 2.6)) out.push(Object.assign({ d: d - 0.8, x, z, y: 1, noMagnet: true, story: true }, o)); };
  if (st === 'c5_count' && !c.counted) { const s = GR5('granA'); at(s.x, s.z + 4, 5, { label: '서기관과 곳간 곡식 세기', key: 'c5Cnt', use: () => count5(S, G) }); }
  return out.length ? out : null; });

// ------------------------------------------------------------------ every frame
function ch5Tick(dt, S) { if (!S || !/^c5_/.test(S.step || '')) return; try { const G = Gm(), c = C5(S);
    if (S.step === 'c5_farm') { const k = G.npc('kaiClerk'); if (k && Math.hypot(k.x - (THRESH5[0] - 1.6), k.z - (THRESH5[1] + 4.4)) > 1.5 && !k.walk && !k.talking) G.npcTo('kaiClerk', THRESH5[0] - 1.6, THRESH5[1] + 4.4, 2.6, false); }
    if (S.step === 'c5_build' && !G.npc('gw5_0')) workers5(true);
  } catch (e) { console.error('ch5', e); } }
// Sun-drying rows in the two yards. The open frame at the end of the
// last row keeps its real dimensions even when there are fewer bricks.
function brickRows5(g,M,rows,n){
  const grain=[0xcbae71,0xe2bb71,0x855635],wd=0x976637;
  for(let i=0;i<rows;i++)for(let j=0;j<n;j++){
    const k=i*n+j,x=(j-(n-1)*.5)*.364,z=(i-(rows-1)*.5)*.239;
    if(i===rows-1 && j===n-1){
      for(const side of [-1,1]){
        g.box(.39,.095,.016,{m:M,at:[x,.052,z+side*.093],c:wd});
        g.box(.016,.095,.17,{m:M,at:[x+.161*side,.052,z],c:wd});
        g.box(.042,.024,.071,{m:M,at:[x+.18*side,.059,z],c:0x79502b});
      }
    }else{
      const h=.093+.004*Math.sin(k),a=.028*Math.cos(3.72*k);
      g.box(.309,h+.02,.173,{m:M,at:[x,h*.5-.01,z],ry:a,c:[0xc08a56,0xae7145,0xa1623e,0x885537,0x844d34][i],j:.048});
      for(let t=0;t<8;t++){
        const b=18.412*k+t*1.77;
        g.box(.036,.0018,.0032,{m:M,at:[x+.118*Math.sin(b),h+.002,z+.056*Math.cos(2.4*b)],ry:b,c:grain[(k+t)%3]});
      }
    }
  }
}
function ch5Build(W, P) { try { const [tx, tz] = THRESH5, [sx, sz] = STONE5, [bx, bz] = BRICK5;
    P((g, M) => { g.cyl(3.4, 3.5, 0.18, 32, { m: M, at: [0, -0.067, 0], c: 0xc8a878, j: 0.014 });
      for(let n=0;n<137;n++){
        const a=2.39996*n,r=3.01+.253*Math.sin(n*3.7);
        g.box(.121,.006,.009,{m:M,at:[Math.sin(a)*r,.026,Math.cos(a)*r],ry:-a+.52*Math.cos(4.5*a),c:[0xca9b55,0xdeb469,0xf3d190][n%3]});
      } for (let k = 0; k < 14; k++) { const a = k / 14 * Math.PI * 2; g.box(0.5, 0.18, 0.32, { m: M, at: [Math.cos(a) * 3.55, 0.09, Math.sin(a) * 3.55], ry: -a, c: 0x9a8a72, j: 0.06 }); } }, tx, tz, { col: null }); /* the threshing floor: beaten earth ringed with stones */
    P('bales', tx + 4.6, tz - 2.4, { ry: 0.4, col: { r: 0.9, h: 1 } }); P('jars', tx - 4.4, tz + 1.8, { args: [3], col: { w: 2, d: 0.6, h: 1 } });
    P((g, M) => { for (let k = 0; k < 9; k++) g.sph(0.32 + (k % 3) * 0.06, 6, 4, { m: M, at: [(k % 3 - 1) * 0.7, 0.22 + Math.floor(k / 3) * 0.32, (Math.floor(k / 3) - 1) * 0.5], s: [1.3, 0.7, 1], c: 0xa89a84, flat: true, j: 0.08 }); }, sx, sz, { col: { r: 1, h: 1 } }); /* foundation stones */
    P((g,M)=>brickRows5(g,M,5,6),bx-1.86,bz-.11,{col:null});
    P('bales',bx+2.31,bz-1.2,{ry:.32});
    P('pots',bx+2.02,bz+.72,{ry:.75});
  } catch (e) { console.error('ch5Build', e); } }

// ------------------------------------------------------------------ put the steps in order (the old c5_year1 / c5_year2 stay only for old saves)
CH5.c5_manasseh = Object.assign({}, steps.c5_manasseh, { next: 'c5_ephraim' });
CH5.c5_ephraim = Object.assign({}, steps.c5_ephraim, { next: 'c5_years' });
steps.c5_year1 = Object.assign({}, steps.c5_year1, { obj: '풍년 첫해', enter(S, G, re) { setTimeout(() => G.go('c5_farm'), 60); } }); /* (an old save: on to the new chapter) */
steps.c5_year2 = Object.assign({}, steps.c5_year2, { obj: '풍년 둘째 해', enter(S, G, re) { setTimeout(() => G.go('c5_haul'), 60); } });
{ const keys = Object.keys(steps), cut = keys.indexOf('c5_patrol'), tail = keys.slice(cut + 1).map(k => [k, steps[k]]); for (const [k] of tail) delete steps[k];
  steps.c5_year1 = tail.find(t => t[0] === 'c5_year1')[1]; steps.c5_farm = CH5.c5_farm; steps.c5_build = CH5.c5_build; steps.c5_manasseh = CH5.c5_manasseh;
  steps.c5_year2 = tail.find(t => t[0] === 'c5_year2')[1]; steps.c5_haul = CH5.c5_haul; steps.c5_ephraim = CH5.c5_ephraim; steps.c5_count = CH5.c5_count;
  for (const [k, v] of tail) { if (/^c5_(year1|year2|manasseh|ephraim)$/.test(k)) continue; steps[k] = v; }
  ORDER = Object.keys(steps); }
{ const d = npcs.find(n => n.id === 'kaiClerk'); if (d) { const sh0 = d.show; d.show = S => S.step === 'c5_farm' || sh0(S); } } /* Kai keeps the ledger at the threshing floor in the first harvest */
/* the granaries are raised by the story now (no brick puzzles in chapter 5) */
for (const id of ['granA', 'granB', 'granC']) { const s = sites.find(q => q.id === id); if (!s) continue; const r0 = s.r; Object.defineProperty(s, 'r', { configurable: true, get: () => { const S = Gm().S(); return S && between(S, 'c5_patrol', 'c5_years') ? 0.001 : (r0 || 4); } }); if (id === 'granA') s.work = 9; } /* (the site is still drawn as it rises: only its old 「짓기」 button is out of reach) */
// =================================================================== v50 일곱 해 풍년 · 거두고, 짓고, 돌아보고 (e_plenty.js)
/* 「곳간이 순식간에 지어져서 아쉽다 · 일곱 해 풍년이 너무 짧다 · 수레 타고 순찰하고 싶다」
   41:47 첫해        왕실 밭에서 낫질 · 타작 · 키질 · 자루 · 다섯에 하나
   41:48 성읍 곳간    터 다지기 · 벽돌 찍기 · 나르기 · 쌓기 · 일꾼들에게 물 · 회칠 · 첫 곡식 (날이 흐르며 눈앞에서 올라가요)
   41:46 수레 순찰    자루 싣기 · 길가의 빠진 바퀴 · 서쪽 곳간 · 막힌 물길 · 남쪽 곳간
   41:49 세기를 그침
   Only nameless workers, a farmer and the village elders talk; Joseph says nothing here that Scripture does not give him. */
const GA5 = () => GR5('granA'), BR5 = [24.5, -56.4], WALL5 = () => { const s = GA5(); return [s.x + 1.2, s.z + 4.5]; }, OPT5 = { finish: 'white', band: 'blue' };
const REAP5 = () => { const F = field5(); return [0, 1, 2, 3].map(i => [F.x + (i - 1.5) * F.cols * F.ts / 4, F.z + (i % 2 ? 1.2 : -1.2)]); };
const say5 = (id, t) => bubble(id, t, 3.4);
function cut5(S, G, q) { const F = field5(), x0 = F.x - F.cols * F.ts / 2, w = F.cols / 4; for (let i = Math.round(q * w); i < Math.round((q + 1) * w); i++) for (let j = 0; j < F.rows; j++) { S.plots[FIELD5 + ':' + i + ',' + j] = { s: 3, c: 'wheat' }; /* v59 stubble stays where he cut */ const x = x0 + (i + 0.5) * F.ts, z = F.z + (j - (F.rows - 1) / 2) * F.ts; G.FX.burst(x, hAt(x, z) + 0.5, z, 5, { c: [0.92, 0.78, 0.4], sp: 1.2, up: 1.6, size: 0.05 }); } G.ENT.plotsDirty = true; }
/* the granary at a stage (n of 9) and days that go by over it: the sun wheels round while the wall climbs */
function stage5(S, G, n) { const s = GA5(); if (S.built.granA) return; S.siteWork = S.siteWork || {}; S.siteWork.granA = { opt: OPT5, n }; G.buildSiteMeshes(); G.FX.burst(s.x, hAt(s.x, s.z) + 1.6, s.z + 1, 26, { c: [0.82, 0.68, 0.48], sp: 2.4, up: 1.4, spread: 6, size: 0.12, life: 1.3 }); G.sfx('thud', { vol: 0.5, pitch: 0.8 }); }
function days5(S, G, o, ok) { const s = GA5(), h = hAt(s.x, s.z), t0 = 7, marks = o.n.slice(); let k = 0;
  cine([{ fn: () => { G.teleport(s.x + 6.6, s.z + 6.4, -2.5); S.time = t0; }, keepFrame: true, cam: o.cam || [s.x + 9.5, h + 3.4, s.z + 12], cam2: o.cam2 || [s.x + 6.5, h + 4.6, s.z + 13.5], look: [s.x, h + 2.2, s.z], fov: 0.95, dur: o.dur || 8, music: 'j_plenty', fadeIn: 0.6, fadeOut: 0.6, t: o.t, ref: o.ref,
    each: t => { const u = Math.min(1, t / ((o.dur || 8) - 0.8)); S.time = (t0 + u * 24 * (o.turns || 2)) % 24; while (k < marks.length && u >= (k + 0.6) / marks.length) { if (marks[k] >= 9) { stage5(S, G, 8); G.siteWork(GA5()); } else stage5(S, G, marks[k]); k++; } } }],
  () => { while (k < marks.length) { if (marks[k] >= 9) { if (!S.built.granA) { stage5(S, G, 8); G.siteWork(GA5()); } } else stage5(S, G, marks[k]); k++; } S.day += o.days || 3; S.time = o.end || 8; GG.Game.musicOverride = null; ok(); }); }
const WTALK5 = ['허리가 펴지네요. 총리님이 물을 다 떠 주시고!', '이 벽 좀 보십시오. 제 키보다 높아졌습니다.', '흉년이 와도 여기만은 비지 않겠지요.'];
/* v60 빠진 바퀴: 서쪽 마을 집 한 채가 바로 이 자리(-129, -50.2)에 서 있어서 농부와 수레가 집 안에 묻혀 있었어요.
   마을 동쪽 어귀, 강둑과 두레박틀 사이의 빈 풀밭으로 옮겼어요 (집 · 밭 · 두레박틀 · 서 있는 사람 어느 것과도 6 m 넘게 떨어진 자리는 마을 둘레에 여기뿐이에요).
   수레는 마을 쪽(서쪽)을 보고 서요. 농부는 두 채 사이에 서서 끌고, 요셉은 뒤에서 밀어요. */
const FCART5 = [-116.5, -30.5], FDIR5 = -Math.PI / 2, FARM5 = [FCART5[0] + Math.sin(FDIR5) * 1.9, FCART5[1] + Math.cos(FDIR5) * 1.9], DITCH5 = [CHAN5[0] - 5, CHAN5[2] + 0.9] /* v59 where he stands to clear it: at the silt, on the bank of the real channel (it was a bare spot between the houses) */, FROLL5 = 0.45; /* (FROLL5 = how far the cart rolls = how far he walks behind it, js/labor.js VAR.heave.cart.move) */

BEAT3.c5_farm = [
  { o: (S, b) => `왕실 밭에서 밀 베기 (${Object.keys(b.d).length}/4)`, get pts() { return REAP5(); }, r: 3.6, l: '밀 베기', use: (S, G, ok, i) => { act('harvest', 1.5, 'sickle'); [0.35, 0.85, 1.3].forEach((t, k) => setTimeout(() => { G.sfx('rustle', { vol: 0.8, pitch: 1.1 + k * 0.1 }); if (k === 1) cut5(S, G, i); }, t * 1000)); setTimeout(ok, 1500); } },
  { o: '거둔 밀 단 묶기', at: [-66, -145.4], r: 3, l: '단 묶기', use: (S, G, ok) => mg('count', { title: '단 묶기', hint: '한 아름 모아 짚 끈으로 꽉 조여요.', need: 5, btn: '조이기', at: { x: -66, z: -145.4, f: 0.5, stay: 1, keep: 1 } }, () => { const SW = GG.StayWork; if (SW) for (const [dx, dz, f] of [[2.3, 0.5, 0.9], [4.4, 0.2, 2.1], [-2.2, 0.6, 1.5]]) SW.put('tie', 'sheaf', -66 + dx, -145.4 + dz, f, 'wheat'); ok(); }) } /* v62 on the grass at the edge (it was in the stubble, which hid the sheaf); the sheaves stand in a row there until they go to the threshing floor */,
  { o: '타작마당에서 이삭 떨기', at: THRESH5, r: 4, l: '타작하기', use: (S, G, ok) => { const [x, z] = THRESH5; ox5(true, x + 2.6, z); if (GG.StayWork) GG.StayWork.take(-65, -145, 6, 'tie'); G.teleport(x + 3.6, z + 2.4, -2.2); mg('balance', { title: '타작', hint: '황소가 마당을 돌며 이삭을 밟아요.', dur: 10 }, () => { ox5(false); ok(); }); } },
  { o: '오후 바람에 키질하기', at: THRESH5, r: 4, l: '키질하기', use: (S, G, ok) => { const go = () => mg('rhythm', { title: '키질', hint: '낟알을 높이 던져 올리면 겨만 날아가요.', beats: 12, need: 6 }, ok); if (hr5(S) >= 13 && hr5(S) < 18) go(); else fade(() => { S.time = GG.Game.clockTo(S, 15.2, 1); }, () => { GG.UI.toast('오후가 되자 강 쪽에서 바람이 불어와요'); go(); }); } },
  { o: '낟알을 자루에 담기', at: THRESH5, r: 4, l: '자루에 담기', use: (S, G, ok) => mg('count', { title: '자루에 담기', hint: '낟알을 자루에 퍼 담아요.', need: 5, btn: '담기' }, ok) },
  { o: '서기와 오분의 일 나누기', at: [THRESH5[0] - 1.6, THRESH5[1] + 4.4], r: 3, l: '서기에게 자루 보이기', use: (S, G, ok) => { const [x, z] = [THRESH5[0] - 1.6, THRESH5[1] + 4.4], h = hAt(x, z);
    cine([{ fn: () => { G.teleport(x + 1.5, z + 0.3, -1.4); place('kaiClerk', x, z, 1.5); act('present', 3); }, keepFrame: true, cam: [x + 0.9, h + 1.7, z + 4], cam2: [x + 0.8, h + 1.6, z + 3.5], look: [x + 0.8, h + 1.0, z], fov: 0.8, dur: 6, n: '서기 카이', t: '열 자루를 거두셨으니 두 자루는 곳간으로, 여덟 자루는 밭 임자에게 돌립니다.', fadeIn: 0.5 },
      { keepFrame: true, cam: [x - 6, h + 5.4, z + 9], cam2: [x - 4, h + 6.4, z + 11], look: [field5().x, h + 0.6, field5().z], fov: 0.95, dur: 7, t: '일곱 해 풍년에 토지 소출이 심히 많은지라.', ref: '창세기 41:47', fadeOut: 0.8 }], () => { C5(S).fifth = 1; ok(); }); } }];
BEAT3.c5_build = [
  { o: '말뚝 친 곳간 터 다지기', get at() { return WALL5(); }, r: 4, l: '터 다지기', use: (S, G, ok) => mg('count', { title: '터 다지기', hint: '물이 넘쳐도 꺼지지 않게 흙을 다져요.', need: 5, btn: '다지기' }, () => days5(S, G, { n: [2], days: 2, dur: 5.5, turns: 1, t: '강물이 넘쳐도 젖지 않도록, 흙을 돋우고 또 돋우었습니다.' }, ok)) },
  { o: '진흙에 짚을 섞어 벽돌 찍기', at: BR5, r: 3, l: '벽돌 찍기', use: (S, G, ok) => mg('count', { title: '벽돌 찍기', hint: '나무 틀에 진흙을 꾹 눌러 담아요.', need: 5, btn: '누르기' }, () => days5(S, G, { n: [3], days: 4, dur: 5.5, turns: 2, t: '벽돌은 햇볕 아래에서 사흘을 말랐습니다.' }, ok)) },
  { o: '마른 벽돌을 바구니에 담아 나르기', at: BR5, r: 3, l: '벽돌 들기', use: (S, G, ok) => { act('pick', 0.8); setTimeout(() => { G.P.carry = 'basket'; G.P.carryArms = false; G.sfx('thud', { vol: 0.4 }); ok(); }, 500); } },
  { o: '곳간 벽 앞에 벽돌 내려놓기', get at() { return WALL5(); }, r: 3.4, l: '벽돌 내려놓기', use: (S, G, ok) => { act('pick', 0.8); setTimeout(() => { G.P.carry = null; G.sfx('thud', { vol: 0.6 }); say5('gw5_0', '이쪽입니다, 총리님! 한 켜는 곧게, 한 켜는 엇갈리게 놓습니다.'); ok(); }, 500); } },
  { o: '일꾼들과 벽돌 쌓기', get at() { return WALL5(); }, r: 3.4, l: '벽돌 쌓기', use: (S, G, ok) => mg('count', { title: '벽돌 쌓기', hint: '한 켜는 곧게, 한 켜는 엇갈리게.', need: 6, btn: '쌓기' }, () => days5(S, G, { n: [4, 5], days: 6, dur: 7.5, turns: 3, t: '하루에 한 켜씩. 벽은 천천히, 그러나 날마다 높아졌습니다.' }, ok)) },
  { o: (S, b) => `땀 흘리는 일꾼들에게 물 나눠 주기 (${Object.keys(b.d).length}/3)`, get pts() { const s = GA5(); return WK5.map(([dx, dz]) => [s.x + dx, s.z + dz]); }, r: 2.6, l: '물 건네기', use: (S, G, ok, i) => { if (GG.Fit) GG.Fit.give(1.3); else act('pick', 0.9); G.sfx('pour', { vol: 0.4 }); emote('gw5_' + i, 'drink', 2.4); setTimeout(() => { say5('gw5_' + i, WTALK5[i]); ok(); if (i === 2) RT.lapse5 = RT.t + 3.2; }, 1000); } },
  { o: '벽이 다 오르기를 지켜보기', get at() { return WALL5(); }, by: S => { if (GG.UI.busy() || GG.Cine.on || RT.t < (RT.lapse5 || 0)) return false; if (RT.done5) { RT.done5 = 0; return true; } RT.lapse5 = RT.t + 99; const G = Gm(), s = GA5(), h = hAt(s.x, s.z); days5(S, G, { n: [6, 7, 8], days: 18, dur: 10, turns: 5, cam: [s.x - 9, h + 2.2, s.z + 12.5], cam2: [s.x + 5, h + 5.4, s.z + 13.5], t: '벽이 사람 키를 넘고, 발판이 오르고, 둥근 지붕이 차례로 닫혔습니다.' }, () => { RT.done5 = 1; RT.lapse5 = 0; }); return false; } },
  { o: '거친 벽에 회반죽 바르기', get at() { return WALL5(); }, r: 3.4, l: '흙 바르기', use: (S, G, ok) => mg('count', { title: '흙 바르기', hint: '손바닥으로 고르게 펴 발라요.', need: 5, btn: '바르기' }, () => days5(S, G, { n: [9], days: 3, dur: 7, turns: 1, end: 9, t: '하얀 벽이 햇빛을 받아 강 건너에서도 보였습니다.' }, ok)) },
  { o: '첫 곡식 붓기', get at() { return WALL5(); }, r: 4, l: '곡식 붓기', use: (S, G, ok) => mg('count', { title: '곡식 붓기', hint: '곳간 몫 두 자루를 풀어 부어요.', need: 5, btn: '붓기' }, () => { const s = GA5(), h = hAt(s.x, s.z);
    cine([{ fn: () => { G.teleport(s.x + 1.4, s.z + 4.6, Math.PI); place('scribeR', s.x - 2.2, s.z + 5.2, 2.6); WK5.forEach((q, i) => emote('gw5_' + i, 'cheer', 4)); G.FX.burst(s.x, h + 1.4, s.z + 2, 30, { c: [0.95, 0.85, 0.55], sp: 1.4, up: 2 }); }, keepFrame: true, cam: [s.x + 6, h + 2.6, s.z + 10.5], cam2: [s.x + 7.5, h + 4.4, s.z + 13], look: [s.x, h + 2.6, s.z + 0.5], fov: 0.9, dur: 8, music: 'j_plenty', t: '각 성읍 주위의 밭의 곡물을 그 성읍 중에 쌓아 두매', ref: '창세기 41:48', fadeOut: 0.8 }], () => { C5(S).firstGrain = 1; ok(); }); }) }];
/* v62 the two sacks are things in the world: they lie before the granary, go over on his own shoulders, lie across the floor of the cart, ride with it, and one stays at each of the two granaries */
const pile5 = i => { const s = GA5(), k = 'hp5' + i; return RT[k] || (RT[k] = GG.Sack.at(s.x - 3.5 + [0.1, 0][i], s.z + 6.5 + [0, 0.62][i], [0.25, -0.12][i])); };
const bed5 = i => { const c = GG.Cart && GG.Cart.pose && GG.Cart.pose(); if (!c) return null; const k = [c.x, c.z, c.f].map(v => v.toFixed(3)).join(), o = RT['hb5' + i] || (RT['hb5' + i] = {}); if (o.k !== k) { o.k = k; o.x = c.x - Math.sin(c.f) * 0.34; o.z = c.z - Math.cos(c.f) * 0.34; o.yaw = c.f; } o.y = hAt(c.x, c.z) + c.bed + i * 0.31 + 0.34 * Math.sin(c.pitch); return o; };
(GG.SACKS = GG.SACKS || []).push(S => { if (S.step !== 'c5_haul' || !GG.Sack || !between(S, 'c5_haul')) return null; const i = PB(S).i, hs = Math.min(2, C5(S).hs || 0), L = [], n = i === 0 ? hs : i <= 2 ? 2 : i <= 4 ? 1 : 0; for (let j = 0; j < n; j++) { const b = bed5(j); if (b) L.push(b); } if (i === 0) for (let j = hs + (P_().carry === 'sack' ? 1 : 0); j < 2; j++) L.push(pile5(1 - j)); return L; });
GG.Game.CTX.push(function (S) { const p = P_(), K = GG.Sack; if (!S || S.step !== 'c5_haul' || !K || PB(S).i !== 0 || p.act || Gm().cineOn || GG.UI.busy()) return null; const c = C5(S), hs = c.hs || 0; if (S.q.riding) { if (p.carry === 'sack') p.carry = null; return null; } if (hs >= 2) return null;
  const at = (s, r, d0, o) => { const d = Math.hypot(s.x - p.x, s.z - p.z); return d < r ? [Object.assign({ d: d - d0, y: 0.7, noMagnet: true, story: true }, o)] : null; };
  if (p.carry !== 'sack') { if (p.carry) return null; const s = pile5(1 - hs); return at(s, 2.8, 0.8, Object.assign({ label: `곡식 자루 지기 (${hs}/2)`, key: 'c5SackA' }, K.lift(s, { take: () => GG.UI.quest(), done: () => { p.carry = 'sack'; p.carryArms = false; GG.UI.quest(); } }))); }
  const s = bed5(hs); return s && at(s, 2.8, 2, Object.assign({ label: '수레에 자루 싣기', key: 'c5SackB' }, K.drop(s, { done: () => { c.hs = hs + 1; G_sfx5(); GG.UI.quest(); } }))); });
const G_sfx5 = () => Gm().sfx('thud', { vol: 0.3, pitch: 1.1 });
BEAT3.c5_haul = [
  { o: S => GG.Sack ? `곡식 자루를 버금 수레에 싣기 (${Math.min(2, C5(S).hs || 0)}/2)` : '곡식 자루를 버금 수레에 싣기', get at() { const s = GA5(), c = GG.Sack && P_().carry === 'sack' && GG.Cart && GG.Cart.pose && GG.Cart.pose(); return c ? [c.x - Math.sin(c.f) * 0.9, c.z - Math.cos(c.f) * 0.9] : GG.Sack ? [s.x - 3.4, s.z + 6.8] : [s.x - 4.4, s.z + 6.6]; }, r: 4.5, l: '자루 싣기', on: () => !GG.Sack, use: (S, G, ok) => mg('balance', { title: '자루 싣기', hint: '짐칸에 고르게 실어요.', dur: 8 }, ok), by: S => !!GG.Sack && (C5(S).hs || 0) >= 2 && P_().act !== 'sackDown' },
  { o: '수레를 몰고 서쪽 마을로 · 길가의 농부 돕기', at: FCART5, r: 5, l: '빠진 바퀴 밀어 주기', need: 1, use: (S, G, ok) => { say([{ n: '농부', t: '아이고, 바퀴가 진흙에 푹 빠졌습니다! …초, 총리님? 총리님이 어찌 직접…' }], () => { const f = FDIR5, sx = Math.sin(f), cz = Math.cos(f); place('road5', FARM5[0], FARM5[1], f); /* he takes the shafts and pulls; Joseph's hands go on the tail of the bed */
      mg('push', { title: '빠진 바퀴', hint: '어깨로 받치고 꾹 밀어요.', need: 4, btn: '밀기', at: { x: FCART5[0] - sx * 1.62, z: FCART5[1] - cz * 1.62, f, stay: 1 } }, () => { /* (at: he stands behind the real cart, and stays where the push left him, js/labor.js) */ S.q.cart5 = 1; place('road5', FARM5[0], FARM5[1], f + Math.PI); emote('road5', 'cheer', 3); say5('road5', '빠졌다! 고맙습니다, 총리님! 곳간까지 제가 앞장서겠습니다!'); ok(); }); }); } },
  { o: '서쪽 마을 곳간에 곡식 붓기', get at() { const s = GR5('granB'); return [s.x, s.z + 4.8]; }, r: 5, l: '곡식 붓기', need: 1, use: (S, G, ok) => mg('count', { title: '곡식 붓기', hint: '자루를 풀어 곳간에 부어요.', need: 5, btn: '붓기' }, () => { const s = GR5('granB'), h = hAt(s.x, s.z);
    cine([{ fn: () => { G.teleport(s.x + 1.2, s.z + 5, -1.3); place('overseerW', s.x - 0.6, s.z + 5.2, 1.5); }, keepFrame: true, cam: [s.x + 0.6, h + 1.7, s.z + 9.2], cam2: [s.x + 0.5, h + 1.6, s.z + 8.6], look: [s.x + 0.3, h + 1.15, s.z + 5], fov: 0.8, dur: 7, n: '서쪽 마을 촌장', t: '풍년에 곡식을 쌓으라기에 웃었던 사람들이, 이제는 제가 말하기 전에 자루를 지고 옵니다.', fadeOut: 0.5 }], ok); }) },
  { o: '수레를 몰고 남쪽 마을로 · 막힌 물길 치우기', at: DITCH5, r: 4, l: '물길 치우기', need: 1, use: (S, G, ok) => mg('count', { title: '물길 치우기', hint: '진흙을 퍼내면 밭으로 물이 흘러요.', need: 5, btn: '퍼내기', at: { x: DITCH5[0], z: DITCH5[1] - 0.04, f: Math.PI, stay: 1 } }, () => { S.q.chan5 = Math.max(1, S.day); if (!RT.ch5t) RT.ch5t = RT.t; emote('ch5w', 'cheer', 3); say5(G.npc('ch5w') ? 'ch5w' : 'overseerS', '물이 갑니다! 밭까지 물이 가요!'); ok(); }) },
  { o: '남쪽 마을 언덕 곳간에 곡식 붓기', get at() { const s = GR5('granC'); return [s.x, s.z + 4.8]; }, r: 5, l: '곡식 붓기', need: 1, use: (S, G, ok) => mg('count', { title: '곡식 붓기', hint: '자루를 풀어 곳간에 부어요.', need: 5, btn: '붓기' }, () => { const s = GR5('granC'), h = hAt(s.x, s.z);
    cine([{ fn: () => { S.time = 18.2; G.teleport(s.x + 2.4, s.z + 6.4, 0.3); }, keepFrame: true, cam: [s.x + 5.4, h + 2.2, s.z + 1.6], cam2: [s.x + 4.6, h + 2.6, s.z + 0.6], look: [s.x + 1.5, h + 1.3, s.z + 9], fov: 0.95, dur: 8, music: 'j_plenty', t: '요셉이 애굽 온 땅을 순찰하니라.', ref: '창세기 41:46' },
      { keepFrame: true, cam: [s.x + 12, h + 6.5, s.z + 13], cam2: [s.x + 16, h + 9, s.z + 17], look: [s.x, h + 2.4, s.z], fov: 0.95, dur: 6, t: '해마다 같은 길을 돌았고, 해마다 곳간은 조금씩 더 무거워졌습니다.', fadeOut: 1 }], ok); }) }];
/* a beat that needs him on his feet: from the wagon the button first lets him step down (and the hint says so) */
for (const B of BEAT3.c5_haul) { const u = B.use, l = B.l; B.use = (S, G, ok, i) => { if (!S.q.riding) return u(S, G, ok, i); GG.Cart.dismount(true); setTimeout(() => u(S, G, ok, i), 250); }; B.l = l; }

const beats5 = id => Object.assign(beats3(id), { talk: {} });
Object.assign(steps.c5_farm, beats5('c5_farm'), { enter(S, G, re) { G.unlock(FIELD5); (S.irrigated = S.irrigated || {})[FIELD5] = 1; if (!G.tool('sickle')) G.giveTool('sickle'); if (PB(S).i === 0) { ripe(S, FIELD5, 'wheat'); Object.keys(PB(S).d).forEach(i => cut5(S, G, +i)); }
    if (!re) { const F = field5(), h = hAt(F.x, F.z); cine([{ fn: () => { S.day += 120; S.time = 9; G.teleport(F.x + 7.4, F.z + 5.6, -2.3); }, keepFrame: true, cam: [F.x + 11, h + 2.4, F.z + 9], cam2: [F.x + 9.6, h + 3.6, F.z + 9.6], look: [F.x, h + 0.7, F.z], fov: 0.95, dur: 7, music: 'j_plenty', fadeIn: 1, t: '풍년 첫해. 나일 강이 두고 간 검은 흙 위로, 한 줄기에 이삭이 여럿씩 달렸습니다.', fadeOut: 0.5 }], () => { GG.Game.musicOverride = null; GG.UI.quest(); }); } },
  done(S, G, next) { next(); }, next: 'c5_build' });
Object.assign(steps.c5_build, beats5('c5_build'), { enter(S, G, re) { G.unlock('royal'); workers5(true); if (!S.built.granA) { const n = [0, 2, 3, 3, 3, 5, 5, 8, 9][PB(S).i] || 0; if (n) stage5(S, G, Math.min(8, n)); } if (PB(S).i === 3) G.P.carry = 'basket'; RT.lapse5 = RT.done5 = 0;
    if (!re) fade(() => { const s = GA5(); G.teleport(s.x + 4.5, s.z + 8.5, -2.6); S.day++; S.time = 7.4; }, () => say5('gw5_1', '총리님, 터에 말뚝을 다 박아 두었습니다!')); },
  done(S, G, next) { twoGranaries5(S, G, next); } });
Object.assign(steps.c5_haul, beats5('c5_haul'), { enter(S, G, re) { const s = GA5(); S.q.chariotOk = 1; S.q.needCart = 0; if (re) return; S.q.cart5 = 0; S.q.riding = 0; C5(S).hs = 0; S.q.cartAt = { x: s.x - 7.4, z: s.z + 8.2, f: -Math.PI / 2 }; fade(() => { G.teleport(s.x - 2.6, s.z + 8, -1.8); S.day += 300; S.time = 7.6; }, () => narr([{ kick: '풍년 둘째 해', title: '애굽 온 땅을 돌아보다', t: '버금 수레에 자루를 싣고 서쪽 마을과 남쪽 마을 곳간까지 돌아봐요. 길에서 만나는 사람들도 살펴요.', ref: '창세기 41:46' }])); },
  done(S, G, next) { fade(() => { const s = GA5(); S.q.riding = 0; S.q.cartAt = { x: s.x - 7.4, z: s.z + 8.2, f: -Math.PI / 2 }; G.teleport(s.x - 2, s.z + 9, 2.6); S.day++; S.time = 9; }, next); } });
npcs.push({ id: 'road5', name: '농부', look: LOOK.farmerThin || LOOK.farmer, x: FARM5[0], z: FARM5[1], face: FDIR5 + Math.PI - 0.35, noBond: true, show: S => S.step === 'c5_haul', chat: ['총리님이 밀어 주신 수레라고, 손주들에게 두고두고 자랑할 겁니다.'] });
{ const d = npcs.find(n => n.id === 'kaiClerk'); if (d) d.name = '서기 카이'; }
function plTick(dt, S) { if (!S || !/^c5_(farm|build|haul)$/.test(S.step || '')) return; const G = Gm(); if (RT.busy3 && RT.t > RT.busy3 && !GG.Cine.on && !GG.UI.busy()) RT.busy3 = 0; const n = now3(S); if (n && n.B.by && !RT.busy3 && n.B.by(S)) pass3(S, G);
  if (S.step === 'c5_build') { const n = [0, 2, 3, 3, 3, 5, 5, 8][PB(S).i]; if (n && !S.built.granA && !(S.siteWork && S.siteWork.granA) && !GG.Cine.on) stage5(S, G, n); } }
const CARTM5 = g => { const WD = 0x8a6440, W2 = 0x6e4c2e; g.box(1.3, 0.08, 2.0, { at: [0, 0.72, 0], c: WD, j: 0.05 }); for (const s of [1, -1]) { g.box(0.07, 0.42, 2.0, { at: [s * 0.62, 0.95, 0], c: W2, j: 0.05 }); for (let r = 0; r < 14; r++) { const a = r / 14 * Math.PI * 2; g.box(0.09, 0.1, 0.26, { at: [s * 0.8, 0.52 + Math.cos(a) * 0.5, Math.sin(a) * 0.5], rx: a, c: W2 }); } for (let r = 0; r < 3; r++) g.box(0.06, 0.96, 0.07, { at: [s * 0.8, 0.52, 0], rx: r * Math.PI / 3, c: WD }); g.cyl(0.09, 0.09, 0.14, 10, { at: [s * 0.82, 0.52, 0], rz: Math.PI / 2, c: 0x5a3c24 }); g.box(0.07, 0.07, 1.5, { at: [s * 0.34, 0.66, 1.7], c: WD }); }
  for (let i = 0; i < 5; i++) g.lathe([[0.001, 0], [0.2, 0.02], [0.25, 0.2], [0.21, 0.42], [0.07, 0.52], [0.11, 0.6]], 14, { at: [-0.32 + (i % 2) * 0.62, 0.76, -0.66 + Math.floor(i / 2) * 0.62], c: [0xd8c49a, 0xccb488][i % 2], j: 0.04 }); };
const BABY5 = 0.72, BABYTILT5 = -0.95, EMIS5 = new Float32Array([0.11, 0.09, 0.07]); /* the cloth lies in her own shade: a little warmth so it is as light as her dress beside it */
/* v59 남쪽 마을의 물길 (41:46). 전에는 마을 한가운데 맨땅에서 「물길 치우기」를 했고, 끝나도 아무것도 달라지지 않았다.
   강둑 위 두레박틀 아래 물받이에서 마을 밭까지 도랑이 본디 나 있다(b_build.js CHAN5). 물받이 바로 뒤가 진흙으로 막혀 그 너머는 말라 있고, 곁의 이랑은 허옇게 말라 있다.
   그가 진흙을 퍼내면 막힌 자리가 트이고, 물이 도랑을 따라 밭 끝까지 달려가고, 물이 닿는 이랑부터 검게 젖고, 날이 가며 싹이 나고 푸르러진다. 농부가 그 밭에서 일한다.
   S.q.chan5 = 물이 든 날 (그 일을 지난 옛 저장은 오래전에 든 것으로 친다). 흉년에는 다시 마른다. */
const CHP5 = [CHAN5[0] - 5, CHAN5[2]], CHROW5 = [-110.25, 116.3, 9.5, 4.6];
const chan5 = S => S.q.chan5 || (between(S, 'c5_haul') && (S.step !== 'c5_haul' || PB(S).i > 3) ? -99 : 0);
const CHROWM5 = st => mk('chrow5' + st, (g, M, r) => { const d = CHROW5[3]; g.box(0.72, 0.1, d, { at: [0, 0.03, 0], c: [0xa88c66, 0x3e2c1e, 0x46321f, 0x4a3a2a][st], j: 0.03 });
  if (!st) for (let k = 0; k < 3; k++) g.cyl(0.004, 0.01, 0.18, 3, { at: [(r() - 0.5) * 0.4, 0.15, (r() - 0.5) * d], rz: (r() - 0.5) * 0.9, c: 0xb8a468 });
  else if (st > 1) for (let k = 0; k < Math.round(d / 0.5); k++) { const z = -d / 2 + (k + 0.5) * 0.5, h = st === 2 ? 0.1 + r() * 0.06 : 0.5 + r() * 0.3; g.cyl(st === 2 ? 0.003 : 0.02, st === 2 ? 0.014 : 0.05, h, 3, { at: [(r() - 0.5) * 0.3, h / 2 + 0.07, z], c: [0x6aa048, 0x7ab050][k % 2], sw: st === 2 ? 0.3 : 0.6 }); } });
function chanDyn5(list, S) { const G = Gm(), P = G.P, [x0, x1, zc] = CHAN5; if (Math.abs(P.x - (x0 + x1) / 2) > 80 || Math.abs(P.z - zc) > 80) { if (G.npc('ch5w')) G.removeNPC('ch5w'); return; }
  const L = GG.Labor, q = L && L.on && L.q && L.q.kd === 'hoe' && Math.hypot(P.x - DITCH5[0], P.z - DITCH5[1]) < 3 ? L.q : null, dry = LAND === 'famine', W = G.W();
  if (q && q.fin && !RT.ch5t) { RT.ch5t = RT.t; G.sfx('pour', { vol: 0.7 }); } /* the last stroke: the water goes */
  const day = chan5(S), on = day || RT.ch5t ? 1 : 0, pp = on ? 1 : q ? Math.min(1, q.pp || 0) : 0, e = pp * pp * (3 - 2 * pp), age = !day ? 0 : day < 0 ? 99 : S.day - day;
  /* water: past the head basin (which is always full, b_build.js) as far as the front has come */
  const front = !on || dry ? 0 : RT.ch5t ? Math.max(x1, CHP5[0] + 1 - (RT.t - RT.ch5t) * 3) : x1, key = front ? Math.round(front * 2) : 0;
  if (W.ch5k !== key) { W.ch5k = key; const Q = []; if (key) for (let a = x0 - 4; a > front + 0.01; a -= 2) { const b = Math.max(front, a - 2), ya = hAt(a, zc) + 0.14, yb = hAt(b, zc) + 0.14; Q.push([[b, yb, zc - 0.36], [a, ya, zc - 0.36], [a, ya, zc + 0.36], [b, yb, zc + 0.36]]); } if (GG.Game.poolExtra) GG.Game.poolExtra('chan5', Q); }
  /* the silt across the bed goes as he digs, and lies on the far bank afterwards */
  if (e < 0.99) list.push({ mesh: mk('chplug5', g => { g.sph(0.44, 9, 6, { at: [0, 0.04, 0], s: [1.15, 0.66, 0.95], c: 0x6a4e34, j: 0.07 }); g.sph(0.3, 8, 5, { at: [0.5, 0.03, 0.08], s: [1.1, 0.6, 1], c: 0x5e442c, j: 0.07 }); g.sph(0.28, 8, 5, { at: [-0.52, 0.03, -0.06], s: [1.1, 0.55, 1], c: 0x745638, j: 0.07 }); }), m: mat('chplug5', CHP5[0], hAt(CHP5[0], zc) - 0.18 * e, zc, 0, 0, 0, 1, 1 - 0.85 * e, 1), outline: true });
  if (e > 0.02) list.push({ mesh: mk('chspoil5', g => { g.sph(0.4, 9, 6, { at: [0.25, 0.02, 0], s: [1.2, 0.5, 0.9], c: 0x4e3a28, j: 0.08 }); g.sph(0.3, 8, 5, { at: [-0.45, 0.02, 0.1], s: [1.1, 0.45, 0.9], c: 0x5a432e, j: 0.08 }); }), m: mat('chspoil5', CHP5[0], hAt(CHP5[0], zc - 1.4), zc - 1.4, 0.2, 0, 0, 1, e, 1), outline: true });
  /* the rows beside it: dry and pale, dark where the water has come, sprouting after a day, green after three */
  for (let i = 0; i < 9; i++) { const x = CHROW5[0] - CHROW5[2] / 2 + (i + 0.5) * CHROW5[2] / 9, wet = front && x > front - 0.5, st = !wet ? 0 : age < 1 ? 1 : age < 3 ? 2 : 3; list.push({ mesh: CHROWM5(st), m: mat('chr5' + i, x, hAt(x, CHROW5[1]), CHROW5[1], i % 2 ? Math.PI : 0) }); }
  /* the farmer of that field: he waits by the dry rows, and works them once the water runs */
  const want = !dry && (on || S.step === 'c5_haul') ? (age >= 1 ? 'gather' : 'idle') : null; let n = G.npc('ch5w');
  if ((n ? RT.ch5a : null) !== want) { if (n) G.removeNPC('ch5w'); if (want) G.spawnNPC(Object.assign({ id: 'ch5w', name: '남쪽 마을 농부', look: LOOK.farmer, noTalk: true, noTag: true, noBond: true }, want === 'idle' ? { x: -106.9, z: 114.7, face: 2.29 } : { x: -108.6, z: 115.6, face: Math.PI / 2, act: 'gather' })); RT.ch5a = want; n = G.npc('ch5w'); }
  if (want === 'gather' && !RT.ch5say && n && Math.hypot(P.x - n.x, P.z - n.z) < 5 && !GG.UI.busy() && !GG.Cine.on) { RT.ch5say = 1; say5('ch5w', '물길이 트인 뒤로는 밭이 마를 날이 없습니다, 총리님.'); } }
function plDyn(list, S) { try { chanDyn5(list, S); } catch (e) { if (!RT.ch5err) { RT.ch5err = 1; console.error('chan5', e); } }
  if (S.step === 'c5_haul') { /* v60 the cart comes up out of the mud and rolls forward as he pushes (js/labor.js q.pp), and stays where it rolled to; the mud stays where it was */
    const L = GG.Labor, q = L && L.on && L.q && L.q.m && L.q.m.o === 'cart' ? L.q : null, k = S.q.cart5 ? 1 : q ? Math.min(1, q.pp || 0) : 0, e = k * k * (3 - 2 * k), sh = q && !S.q.cart5 ? Math.sin(RT.t * 23) * 0.006 : 0, x0 = FCART5[0], z0 = FCART5[1], x = x0 + Math.sin(FDIR5) * FROLL5 * e, z = z0 + Math.cos(FDIR5) * FROLL5 * e, h = hAt(x, z);
    list.push({ mesh: mk('fcart5', CARTM5), m: mat('fcart5', x, h - 0.24 * (1 - e), z, FDIR5, -0.12 * (1 - e) + sh, 0.17 * (1 - e)), outline: true }); list.push({ mesh: mk('mud5', g => g.lathe([[1.9, 0], [1.5, 0.05], [0.9, 0.04], [0, 0.05]], 26, { c: 0x5a412c, j: 0.05 })), m: mat('mud5', x0, hAt(x0, z0), z0) }); }
  if (RT.baby5) { const n = Gm().npc('asenath'), a = n && n.rig && n.rig.world[HBI.handL], b = a && n.rig.world[HBI.handR]; if (b) { const f = n.face, s5 = Math.sin(f), c5 = Math.cos(f), x = (a[12] + b[12]) / 2 + s5 * 0.02, y = (a[13] + b[13]) / 2 + 0.085 * BABY5, z = (a[14] + b[14]) / 2 + c5 * 0.02; const cr = RT.baby5 === 2, sh = cr ? Math.sin(RT.t * 9) * 0.012 : 0; list.push({ mesh: mk('swaddle5', g => GG.env.baby(g, null)), m: mat('baby5', x, y + sh * 0.3, z, f + 0.12, BABYTILT5 + Math.sin(RT.t * 1.3) * 0.03 + sh, 0.3, BABY5, BABY5 * (1 + Math.sin(RT.t * 2.1) * 0.02), BABY5), outline: true, emis: EMIS5 }); } } } /* v61 the child is not shown (the user's wish): only the swaddling cloth in his mother's arms, turned to her breast, small (BABY5) and breathing; while he cries the bundle stirs */

// ------------------------------------------------------------------ 41:50–52 the sons: wrapped in linen, in her arms
addPose('cradle', false, (rig, p, t) => { const u = Math.sin(t * 1.3) * 0.02; bset(rig, B.chest, 0.1 + u, 0.04 * Math.sin(t * 0.65)); bset(rig, B.head, 0.42 + u, 0.18, 0.05); GG.Human.reach(rig, 'L', 'c', [0.16, 1.22 + u, 0.22], 1); GG.Human.reach(rig, 'R', 'c', [-0.12, 1.13 + u, 0.24], 1); }, true);
birthScene = function (S, G, which) { const first = which === 'manasseh', ax = 7.6, az = -137.4, h = hAt(ax, az), jx = ax + 0.62, jz = az + 0.72, hold = () => { const n = G.npc('asenath'); if (n) n.act = 'cradle'; }, down = () => { hold(); const n = G.npc('asenath'); if (n && GG.Gaze) GG.Gaze.at(n, [ax + 0.3, h + 0.85, az + 0.27], 0.6); }; /* v61 down: her eyes on the cloth in her arms, not on the lens */
  cine([
    { black: true, dur: 2.4, cam: [ax + 5, h + 2, az + 5], look: [ax, h + 1, az], sfx: 'baby', music: first ? 'j_night' : 'j_hope', t: first ? '그 밤, 총리의 집에서 갓난아이의 울음소리가 들렸습니다.' : '그 집에 또 한 번, 갓난아이의 울음소리가 들렸습니다.', fn: () => { S.time = first ? 19.4 : 6.6; place('asenath', ax, az, 0.6, { act: 'cradle' }); G.teleport(ax + 4.4, az + 4.6, -2.45); RT.baby5 = 2; ['manasseh', 'ephraim'].forEach(id => { const n = G.npc(id); if (n) place(id, ax - 0.75, az + 0.5, 1.1); }); } },
    { fadeIn: 1.2, sfx: 'baby', each: t => { hold(); runHero(G.P, [ax + 4.4, az + 4.6], [jx + 0.35, jz + 0.4], Math.min(1, t / 4.6), 1.1); }, keepFrame: true, cam: [ax - 1.5, h + 1.75, az - 2.5], cam2: [ax - 1.2, h + 1.7, az - 2.1], look: [ax + 0.8, h + 1.1, az + 1.1], fov: 0.88, dur: 7, t: '흉년이 들기 전에 요셉에게 두 아들을 낳되, 곧 온 제사장 보디베라의 딸 아스낫이 그에게 낳은지라.', ref: '창세기 41:50' },
    { cut: true, fn: () => G.teleport(ax + 2, az + 3, Math.PI + 0.6), each: t => { down(); const n = G.npc('asenath'); if (n) n.face = 0.6; if (t > 2.4 && RT.baby5 === 2) { RT.baby5 = 1; G.sfx('babyCoo', { vol: 0.8 }); } }, mood: { '아스낫': ['tender', 0.85] }, keepFrame: true, cam: [ax + 1.2, h + 1.56, az + 1.62], cam2: [ax + 1.06, h + 1.54, az + 1.44], look: [ax + 0.08, h + 1.36, az + 0.06], fov: 0.74, dur: 5.5, t: '울던 아이가 어머니의 품에서 스르르 잠이 들었습니다.' }, /* v61 her face and her arms round the swaddling cloth, not a close view of the child */
    { cut: true, fn: () => G.teleport(jx, jz, Math.PI + 0.7), each: hold, keepFrame: true, cam: [ax - 0.5, h + 1.6, az - 0.35], cam2: [ax - 0.42, h + 1.62, az - 0.25], look: [jx, h + 1.5, jz], fov: 0.66, dur: 10, n: '요셉', e: first ? 'tender' : 'happy', t: first ? '요셉이 그 장자의 이름을 므낫세라 하였으니, 하나님이 나로 나의 모든 고난과 나의 아비의 온 집 일을 잊어버리게 하셨다 함이요.' : '차자의 이름을 에브라임이라 하였으니, 하나님이 나로 나의 수고한 땅에서 창성하게 하셨다 함이었더라.', ref: first ? '창세기 41:51' : '창세기 41:52' },
    { cut: true, each: down, mood: { '아스낫': ['tender', 0.8], '요셉': ['tender', 0.7] }, keepFrame: true, cam: [ax + 3.1, h + 1.7, az - 1.9], cam2: [ax + 4, h + 2.3, az - 2.7], look: [ax + 0.3, h + 1.15, az + 0.4], fov: 0.8, dur: 5, fadeOut: 1.4 },
  ], () => { RT.baby5 = 0; S.q[first ? 'born1' : 'born2'] = 1; GG.Game.musicOverride = null; const a = G.npc('asenath'); if (a) { a.act = null; a.sit = false; } S.day += 1; S.time = 7; G.go(first ? 'c5_haul' : 'c5_count'); });
};

// ------------------------------------------------------------------ 41:47–49 the years between, then the drought
/* men with sacks on their shoulders, one behind the other */
const POR5 = [0, 1, 2, 3].map(i => 'pl5_' + i);
function porters5(a, b, gap, sp) { const G = Gm(), L = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / L, uz = (b[1] - a[1]) / L, f = Math.atan2(ux, uz);
  POR5.forEach((id, i) => { const x = a[0] - ux * i * gap, z = a[1] - uz * i * gap; if (!G.npc(id)) G.spawnNPC({ id, name: '일꾼', look: i % 2 ? LOOK.farmerThin : LOOK.farmer, x, z, face: f, noTalk: true, noTag: true, noBond: true, folk: { role: 'porter' } }); place(id, x, z, f); walkTo(id, x + ux * L, z + uz * L, sp); }); }
const sacks5 = () => { const S = Gm().S(); for (const id of POR5) { const n = Gm().npc(id); if (n) n._ld = { s: S.day * 24 + Math.floor((S.time % 24) / 1.5), k: 'sack' }; } };
const noPorters5 = () => POR5.forEach(id => { if (Gm().npc(id)) Gm().removeNPC(id); });
/* 해마다 다른 자리(밭 → 나루 → 언덕 곳간 → 성읍 곳간의 서기) → 첫해와 똑같은 밭 앞에 부는 마른 바람 「일곱 해 흉년」 → 곳간 앞의 요셉. 마지막 그림이 곧 걷기 시작하는 자리예요. */
plentyMontage = function (S, G) { const [A, , C] = sites.map(s => [s.x, s.z, hAt(s.x, s.z)]), F = field5(), fh = hAt(F.x, F.z), hb = hAt(-82, -46), H = [A[0] - 4.6, A[1] + 9.4, -2.5];
  const field = { cam: [F.x + 10, fh + 2, F.z + 8], cam2: [F.x + 6, fh + 3.4, F.z + 9], look: [F.x - 2, fh + 0.7, F.z] };
  cine([
    { fn: () => { LAND = 'plenty'; G.W().recolor(color); RT.sacks = 1; ripe(S, FIELD5, 'wheat'); }, hour: 8.6, keepFrame: true, ...field, fov: 0.95, dur: 6, music: 'j_plenty', title: '풍년 셋째 해', sub: '', part: 1, t: '일곱 해 풍년에 토지 소출이 심히 많은지라.', ref: '창세기 41:47' },
    { fn: () => { RT.sacks = 2; porters5([-89.6, -57.2], [-79.5, -53], 1.7, 1.25); }, each: sacks5, hour: 10.4, keepFrame: true, cam: [-81.4, hb + 2.6, -45.4], cam2: [-80.6, hb + 2.9, -46.6], look: [-92, 1.5, -61], look2: [-91, 1.5, -60.5], fov: 0.9, dur: 6.4, title: '풍년 다섯째 해', sub: '', part: 1, t: '요셉이 애굽 땅에 있는 그 칠 년 곡물을 거두어 각 성에 저축하되', ref: '창세기 41:48' },
    { fn: () => porters5([C[0] + 9.2, C[1] + 7.6], [C[0] + 1.6, C[1] + 6.4], 1.7, 1.2), each: sacks5, hour: 17.4, keepFrame: true, cam: [C[0] + 14.5, C[2] + 4.6, C[1] + 15.5], cam2: [C[0] + 12.4, C[2] + 3.8, C[1] + 15], look: [C[0] + 1, C[2] + 4.6, C[1] + 1], fov: 0.95, dur: 5.8, title: '풍년 여섯째 해', sub: '', part: 1, t: '각 성 주위의 밭의 곡물을 그 성 중에 저장하매', ref: '창세기 41:48' },
    { fn: () => { RT.sacks = 3; noPorters5(); G.teleport(A[0] - 3.3, A[1] + 5.9, -0.9); }, hour: 16.2, keepFrame: true, cam: [A[0] - 8.8, A[2] + 1.7, A[1] + 10.8], cam2: [A[0] - 7.9, A[2] + 1.65, A[1] + 10.2], look: [A[0] + 0.4, A[2] + 2.9, A[1] + 2], look2: [A[0] - 0.2, A[2] + 2.5, A[1] + 2.6], fov: 0.9, dur: 7.5, title: '풍년 일곱째 해', sub: '', part: 1, t: '저장한 곡식이 바다 모래 같이 심히 많아 세기를 그쳤으니 그 수가 한이 없음이었더라.', ref: '창세기 41:49' },
    { fn: () => { LAND = 'famine'; G.W().recolor(color); for (const k in S.plots) if (k.startsWith(FIELD5 + ':')) S.plots[k] = { s: 3 }; /* v59 the field is still a field: dry furrows, nothing on them */ G.ENT.plotsDirty = true; }, hour: 13, keepFrame: true, ...field, fadeIn: 1, fov: 0.95, dur: 6.4, music: 'j_famine', sfx: 'wind', title: '일곱 해 흉년', sub: '창세기 41:53–42:9' },
    { keepFrame: true, cam: [-81.4, hb + 2.6, -45.4], cam2: [-84, hb + 2.2, -49], look: [-92, 1.2, -61], look2: [-93, 0.8, -62], fov: 0.9, dur: 6.5, t: '애굽 땅에 일곱 해 풍년이 그치고, 요셉의 말과 같이 일곱 해 흉년이 들기 시작하매,', ref: '창세기 41:53–54' },
    { fn: () => G.teleport(H[0], H[1], -1.25), keepFrame: true, cam: [H[0] - 2.1, A[2] + 1.62, H[1] + 3.9], cam2: [H[0] - 1.8, A[2] + 1.6, H[1] + 3.4], look: [H[0] + 0.55, A[2] + 1.62, H[1] - 1.4], fov: 0.84, dur: 6, t: '각국에는 기근이 있으나 애굽 온 땅에는 식물이 있더니', ref: '창세기 41:54' },
    { home: H, dur: 2.2 }
  ], () => { GG.Game.musicOverride = null; noPorters5(); G.teleport(H[0], H[1], H[2]); S.day += 5 * 360; G.go('c6_dry'); }, { cart: true });
};
steps.c5_patrol.next = 'c5_farm'; steps.c5_manasseh.next = 'c5_haul'; steps.c5_haul.next = 'c5_ephraim'; steps.c5_ephraim.next = 'c5_count'; steps.c5_count.next = 'c5_years';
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
  cine([{ fn: () => { place('pharaoh', gx, gz - 1.2, 0); G.teleport(gx + 5.5, gz + 13, -2.6); }, cam: [gx + 7, h + 3.4, gz + 18], look: [gx, h + 1.4, gz + 6], dur: 7, music: 'j_famine', t: '애굽 온 땅이 주리매 백성이 바로에게 부르짖어 양식을 구하는지라.', ref: '창세기 41:55' },
    { cam: [gx + 1.6, h + 1.7, gz + 2.8], look: [gx, h + 1.8, gz - 1.2], dur: 7, fov: 0.6, n: '바로', t: '요셉에게 가서 그가 너희에게 이르는 대로 하라.', ref: '창세기 41:55' },
    { fn: () => { CROWD6.forEach((_, i) => { const n = G.npc('cr6_' + i); if (n) { n.act = null; n.face = Math.atan2(G.P.x - n.x, G.P.z - n.z); } }); }, cam: [gx - 4, h + 2.2, gz + 6], look: [gx + 5.5, h + 1.4, gz + 13], dur: 6, t: '백성이 일제히 요셉을 바라보았어요.' }],
  () => { const n = G.npc('pharaoh'); if (n) G.npcTo('pharaoh', -30, -177.2, 0, false); G.checkStep(); }); }

// ------------------------------------------------------------------ ② 성읍 곳간 · 파는 법 배우기 (41:56)
CH6.c6_open = {
  ch: 7, obj: S => !C6(S).seal ? '성읍 곳간 문 열기' : '기다리던 농부에게 곡식 나누기',
  enter(S, G) { if (LAND !== 'famine') { LAND = 'famine'; G.W().recolor(color); } },
  target: S => { const g = GRA6('A'); return C6(S).seal ? 'npc:byFarmer' : { x: g.x, z: g.z + 3.4 }; },
  check: S => !!(C6(S).sold || {}).byFarmer,
  done(S, G, next) {
    for (const id of ['A', 'B', 'C']) (S.q.opened = S.q.opened || {})[id] = 1;
    narr([{ kick: '창세기 41:56', title: '모든 창고를 열고', t: '온 지면에 기근이 있으매 요셉이 모든 창고를 열고 애굽 백성에게 팔새, 애굽 땅에 기근이 심하며.', ref: '창세기 41:56' }], next);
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
function seal6(S, G) {
  const g = GRA6('A'), h = hAt(g.x, g.z);
  cine([{ cam: [g.x + 4.5, h + 2, g.z + 8.5], look: [g.x, h + 1.8, g.z + 1], dur: 5, sfx: 'door',
    t: '곳간 문이 열리자, 기다리던 사람들이 줄을 섰습니다.' }],
  () => { C6(S).seal = 1; (S.q.opened = S.q.opened || {}).A = 1; GG.UI.quest(); });
}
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
  doorPush(G, () => cine([{ cam: [g.x + 4.5, h + 2, g.z + 8.5], look: [g.x, h + 1.8, g.z + 1], dur: 5, sfx: 'door', t: k === 'B' ? '진흙 봉인을 떼고 서쪽 마을 곳간 문을 열었어요. 줄 선 사람들이 술렁였어요.' : '언덕 위 곳간 문을 열었어요. 강물이 닿지 않은 곡식은 한 톨도 상하지 않았어요.', fn: () => { G.FX.burst(g.x, h + 1.5, g.z + 2.5, 22, { c: [0.95, 0.82, 0.45], sp: 2, up: 2 }); (S.q.opened = S.q.opened || {})[k] = 1; } }], then)); }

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
    narr([{ kick: '창세기 41:57', title: '각국 백성', t: '각국 백성도 양식을 사려고 애굽으로 들어와 요셉에게 이르렀으니, 기근이 온 세상에 심함이었더라.', ref: '창세기 41:57' }],
    () => cinBrothers(S, G, next));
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
  if (st === 'c6_west') { const g = GRA6('B'); if (!c.wOpen) at(g.x, g.z + 3.4, 4, { label: '진흙 봉인 떼고 곳간 문 열기', post: { x: g.x, z: g.z + 3.72, face: Math.PI }, approach: 1, far: '곳간 문 앞으로 조금 더 다가가요', key: 'c6WOpen', use: () => open6(S, G, 'B', () => { c.wOpen = 1; GG.UI.quest(); }) });
    else if (c.wMet && (c.post || 0) < 2) { if (!S.q.c6carry) at(g.x - 6, g.z + 5, 3, { label: (c.post || 0) === 0 ? '짐수레에서 됫박 들기' : '짐수레에서 저울 들기', key: 'c6Take', use: () => { S.q.c6carry = 1; p.carry = 'basket'; act('pick', 0.8); } });
      else at(g.x + 6, g.z + 4, 3, { label: (c.post || 0) === 0 ? '둘째 자리에 됫박 놓기' : '둘째 자리에 저울 세우기', key: 'c6Put', use: () => { S.q.c6carry = 0; p.carry = null; act('pick', 0.8); G.sfx('thud', { vol: 0.5 }); c.post = (c.post || 0) + 1; GG.UI.quest(); if (c.post >= 2) GG.UI.toast('둘째 파는 자리가 섰어요 · 줄의 반이 이쪽으로 왔어요'); } }); }
    else if ((c.post || 0) >= 2 && !c.wSold) at(g.x + 6, g.z + 4, 3.2, { label: '새 자리로 줄 나누기', key: 'c6WSell', use: () => sell6(S, G, 'west2', [T('곳간 앞 줄이 마을 끝까지 늘어서 있어요.')], 'queue', () => { c.wSold = 1; GG.UI.quest(); G.checkStep(); }) }); }
  if (st === 'c6_south') { const g = GRA6('C'); if (!c.sOpen) at(g.x, g.z + 3.4, 4, { label: '진흙 봉인 떼고 곳간 문 열기', post: { x: g.x, z: g.z + 3.72, face: Math.PI }, approach: 1, far: '곳간 문 앞으로 조금 더 다가가요', key: 'c6SOpen', use: () => open6(S, G, 'C', () => { c.sOpen = 1; GG.UI.quest(); }) });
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
// =================================================================== v18.78 7장 손보기 · 「형제들」 (e_ch7.js)
/* ① 42:14–17을 넣었어요: 요셉의 시험(「바로의 생명으로 맹세하노니」) → 사흘 동안 옥에 가둠 → 실제로 사흘을 기다려요 → 사흘째 옥으로 가서 42:18–24
   ② 「옥에 갇힌 시므온 찾아가기」(성경에 없음)는 뺐어요. 유다의 약속 장면(43:1–14)은 형들이 떠난 장면 뒤로 옮겼어요.
   ③ 「조금 더 엄하게 대한다」 고르기(성경에 없음)를 뺐어요. 45:1 말씀대로 「모든 사람은 내게서 물러가라」만.
   ④ 청지기에게 이르기의 틀린 답 설명에서 요셉의 속마음(성경에 없음)을 뺐어요. */
const SPY7 = S => S.q.spy7 || (S.q.spy7 = {});
const prisonRow7 = () => { const [yx, yz] = SPOTS.yard; brosRow(yx + 1, yz + 1.5, 0); BRO.forEach(id => { const n = Gm().npc(id); if (n) { n.act = 'kneelRest'; n.emote = null; } }); };
function cinSpies(S, G, next) { /* v18.78 (redeclared): 42:9–17 · the test and the three days */ const [gx, gz] = G7GRAN, gh = hAt(gx, gz), jx = gx, jz = gz - 1.6, [yx, yz] = SPOTS.yard, yh = hAt(yx, yz);
  cine([
    { hour: 10, fn: () => { ageBrothers(); S.q.broShow = 1; G.teleport(jx, jz, 0); brosRow(gx, gz + 4, Math.PI); },
      cam: [gx + 6, gh + 2.2, gz + 9], look: [gx, gh + 1.2, gz + 3], dur: 6, music: 'j_mourn', t: '요셉이 그들에게 대하여 꾼 꿈을 생각하고 그들에게 이르되,', ref: '창세기 42:9' },
    { cam: [jx + 1.4, gh + 1.7, jz + 1.2], look: [jx, gh + 1.6, jz], dur: 6, n: '요셉', t: '너희는 정탐들이라. 이 나라의 틈을 엿보려고 왔느니라.', ref: '창세기 42:9', e: 'cold' },
    { cam: [gx - 2, gh + 1.3, gz + 1.8], look: [gx - 0.6, gh + 1.1, gz + 4], dur: 9, n: '형들', t: '내 주여 아니니이다. 종들은 곡물을 사러 왔나이다. 우리는 다 한 사람의 아들로서 독실한 자니, 종들은 정탐이 아니니이다.', ref: '창세기 42:10–11', e: 'fear' },
    { cam: [jx + 1.2, gh + 1.7, jz + 1.3], look: [jx, gh + 1.6, jz], dur: 5, n: '요셉', t: '아니라, 너희가 이 나라의 틈을 엿보러 왔느니라.', ref: '창세기 42:12', e: 'cold' },
    { cam: [gx + 2, gh + 1.3, gz + 1.9], look: [gx + 0.4, gh + 1.1, gz + 4], dur: 9, n: '형들', t: '주의 종 우리들은 십이 형제로서 가나안 땅 한 사람의 아들들이라. 말째 아들은 오늘 아버지와 함께 있고 또 하나는 없어졌나이다.', ref: '창세기 42:13', e: 'fear' },
    { cam: [jx + 0.9, gh + 1.7, jz + 1.1], look: [jx, gh + 1.6, jz], dur: 9, fov: 0.55, n: '요셉', t: '내가 너희에게 이르기를 너희는 정탐들이라 한 말이 이것이니라. 너희는 이같이 하여 너희 진실함을 증명할 것이라, 바로의 생명으로 맹세하노니 너희 말째 아우가 여기 오지 아니하면 너희가 여기서 나가지 못하리라.', ref: '창세기 42:14–15', e: 'cold' },
    { cam: [jx + 2.0, gh + 1.5, jz + 2.3], cam2: [jx + 1.8, gh + 1.52, jz + 2.0], look: [jx, gh + 1.35, jz], dur: 9, fov: 0.68, /* he has turned to the brothers on that side: from the other side the lens saw only the back of his head for the whole verse. Wider than the take before, so the cut reads */ n: '요셉', t: '너희 중 하나를 보내어 너희 아우를 데려오게 하고 너희는 갇히어 있으라. 내가 너희의 말을 시험하여 너희 중에 진실이 있는지 보리라. 바로의 생명으로 맹세하노니 그리하지 아니하면 너희는 과연 정탐이니라.', ref: '창세기 42:16', e: 'cold' },
    { fn: () => prisonRow7(), cam: [yx + 7, yh + 2.4, yz + 8], cam2: [yx + 5, yh + 2, yz + 6], look: [yx + 1, yh + 0.8, yz + 1.5], dur: 7, music: 'j_court', t: '그들을 다 함께 삼 일을 가두었더라.', ref: '창세기 42:17', fadeOut: 1.4 },
  ], () => { SPY7(S).day = S.day; GG.UI.quest(); next && next(); });
}
function cinSpiesB(S, G, next) { /* 42:18–24 · on the third day, at the prison where Joseph himself was once kept */ const [yx, yz] = SPOTS.yard, yh = hAt(yx, yz), jx = yx + 1, jz = yz - 2.4;
  cine([
    { hour: 9, fn: () => { prisonRow7(); G.teleport(jx, jz, 0); BRO.forEach(id => { const n = G.npc(id); if (n) n.act = null; }); }, cam: [yx + 6, yh + 2.6, yz + 7], look: [yx + 1, yh + 1, yz], dur: 6, t: '삼 일만에 요셉이 그들에게 이르되,', ref: '창세기 42:18' },
    { cam: [jx + 0.9, yh + 1.7, jz + 1.1], look: [jx, yh + 1.6, jz], dur: 9, fov: 0.55, n: '요셉', t: '나는 하나님을 경외하노니 너희는 이같이 하여 생명을 보전하라. 너희가 독실한 자이면 너희 형제 중 한 사람만 그 옥에 갇히게 하고, 너희는 곡식을 가지고 가서 너희 집들의 주림을 구하고, 너희 말째 아우를 내게로 데리고 오라. 그리하면 너희 말이 진실함이 되고 너희가 죽지 아니하리라.', ref: '창세기 42:18–20', e: 'calm' },
    { cam: [yx + 2.6, yh + 1.4, yz + 4], look: [yx + 1, yh + 1.1, yz + 1.6], dur: 10, n: '형들', t: '우리가 아우의 일로 인하여 범죄하였도다. 그가 우리에게 애걸할 때에 그 마음의 괴로움을 보고도 듣지 아니하였으므로 이 괴로움이 우리에게 임하도다.', ref: '창세기 42:21', e: 'sad' },
    { cam: [yx + 3, yh + 1.4, yz + 4.4], look: [yx + 1, yh + 1.2, yz + 1.6], dur: 9, n: '르우벤', t: '내가 너희더러 그 아이에게 득죄하지 말라고 하지 아니하였느냐. 그래도 너희가 듣지 아니하였느니라. 그러므로 그의 피 값을 내게 되었도다.', ref: '창세기 42:22', e: 'sad' },
    { fn: () => cpose('weep', 6), cam: [jx - 3, yh + 1.5, jz - 2.4], look: [jx, yh + 1.4, jz], dur: 7, t: '피차간에 통변을 세웠으므로 그들은 요셉이 그 말을 알아들은 줄을 알지 못하였더라. 요셉이 그들을 떠나가서 울고,', ref: '창세기 42:23–24' },
    { fn: () => { cpose(null); const n = G.npc('simeon'); if (n) { n.emote = null; n.act = 'bound'; } }, cam: [yx - 0.6, yh + 1.6, yz + 0.4], look: [yx - 1.5, yh + 0.9, yz + 1.6], dur: 7, t: '다시 돌아와서 그들과 말하다가 그들 중에서 시므온을 취하여 그들의 목전에서 결박하고', ref: '창세기 42:24', fadeOut: 1.2 },
  ], () => { const n = G.npc('simeon'); if (n) n.act = null; hide(['simeon']); BRO.forEach(id => { const m = G.npc(id); if (m && id !== 'simeon') m.act = null; }); G.teleport(SPOTS.josephHouse[0] + 3, SPOTS.josephHouse[1] + 6, 0); SPY7(S).b = 1; GG.UI.quest(); next && next(); });
}
const spyLeft7 = S => { const d = SPY7(S).day; return d === undefined ? 0 : Math.max(0, d + 2 - S.day); };
Object.assign(steps.g1_spy, {
  obj: S => { const c = SPY7(S); if (c.day === undefined) return '정탐이라 하기'; if (!c.b) return spyLeft7(S) ? '집 침상에서 사흘째 되는 날 기다리기' : '사흘째 · 옥으로 가서 형들 앞에 서기'; return '청지기에게 형들의 자루를 채우라 이르기'; },
  list: S => { const c = SPY7(S); return [{ t: '사흘 동안 기다리기', ok: c.day !== undefined && !spyLeft7(S) }, { t: '사흘째 옥으로 가기', ok: !!c.b }, { t: '청지기에게 이르기', ok: qd(S, 'sacks') }]; },
  enter(S, G, re) { ageBrothers(); const c = SPY7(S); if (!re && c.day === undefined) cinSpies(S, G, () => G.teleport(SPOTS.josephHouse[0] + 3, SPOTS.josephHouse[1] + 6, 0)); else if (!c.b) { S.q.broShow = 1; prisonRow7(); } },
  target: S => { const c = SPY7(S); if (!c.b) return spyLeft7(S) ? { x: 10, z: -141.2 } : { x: GATE3[0], z: GATE3[1] - 2 }; return 'npc:steward2'; },
  next: 'g3_feast', done(S, G, next) { cinDepart(S, G, () => { hide(['simeon']); cinJudahPledge(S, G, next); }); } });
/* v46 the three days pass at a word, by day or night: no wondering what to do meanwhile */
GG.Game.CTX.push(S => { const G = Gm(), p = G.P; if (!S || S.step !== 'g1_spy' || SPY7(S).b || !spyLeft7(S) || G.cineOn || GG.UI.busy()) return null; const d = Math.hypot(10 - p.x, -141.2 - p.z); if (d > 3) return null;
  return [{ d: d - 2, label: '사흘째 되는 날까지 기다리기', x: 10, z: -141.2, y: 1, key: 'g1Wait', noMagnet: true, story: true, use: () => GG.UI.fade(() => { S.day += spyLeft7(S); S.time = 8; GG.UI.quest(); }, () => narr([{ kick: '창세기 42:17–18', title: '사흘', t: '그들을 다 함께 삼일을 가두었더라. 삼일 만에…', ref: '창세기 42:17' }], () => { GG.UI.quest(); G.save(true); })) }]; });
{ const t0 = steps.g1_spy.talk.steward2; steps.g1_spy.talk.steward2 = function (S, G) { if (!SPY7(S).b) return false; const say0 = GG.UI.say; GG.UI.say = function (lines, done) { lines = lines.map(l => l && l.t && /형들의 마음이 변했는지/.test(l.t) ? Object.assign({}, l, { t: '요셉이 명한 것은 곡물을 그 그릇에 채우게 하는 것이었어요.', ref: '창세기 42:25' }) : l); return say0.call(this, lines, done); }; try { return t0.call(this, S, G); } finally { GG.UI.say = say0; } }; }
/* the old Simeon visit (not in the Bible) is gone: an old save there goes on to Judah's pledge and the feast */
Object.assign(steps.g2_simeon, { obj: '형들이 가나안으로 돌아갔어요', talk: {}, check: () => false, target: null, enter(S, G) { hide(['simeon']); setTimeout(() => cinJudahPledge(S, G, () => G.go('g3_feast')), 80); } });
/* 45:1 only: 「모든 사람은 내게서 물러가라」 (no 「a little harsher」) */
Object.assign(steps.g5_reveal, { enter(S, G, re) { atHouse(S); G.teleport(G7HOUSE[0], G7HOUSE[1], 0);
  setTimeout(() => { if (Gm().S().step !== 'g5_reveal') return; say([T('요셉이 시종하는 자들 앞에서 그 정을 억제하지 못하여 소리 질러', '창세기 45:1'), { n: '', t: '요셉이 외쳤어요.', choices: [{ t: '「모든 사람은 내게서 물러가라」', then: () => tick(Gm().S(), 'revealJ') }] }], null); }, re ? 900 : 300); } });
GG.Game.CTX.push(function (S) { const G = Gm(), p = G.P; if (!S || S.step !== 'g1_spy' || G.cineOn || GG.UI.busy()) return null; const c = SPY7(S); if (c.day === undefined || c.b || spyLeft7(S)) return null;
  const d = Math.hypot(GATE3[0] - p.x, GATE3[1] - 2 - p.z); if (d > 4) return null; return [{ d: d - 0.8, x: GATE3[0], z: GATE3[1] - 2, y: 1, story: true, noMagnet: true, key: 'g1Prison', label: '옥에 들어가 형들 앞에 서기 (사흘째)', use: () => cinSpiesB(S, G, () => G.checkStep()) }]; });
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
    { hour: 12, fn: () => { G.teleport(HX8, HZ8 + 1.4, 0); bros8Wait(); BRO11.forEach((id, i) => { const n = G.npc(id); if (n) n.emote = { k: 'prostrate', t: -i * 0.1, dur: 8, amb: true }; }); }, cam: [HX8 + 7, hh + 2.8, HZ8 + 15], look: [HX8, hh + 1, HZ8 + 7], dur: 8, music: 'j_finale', t: '요셉이 집으로 오매 그들이 그 집으로 들어가서 그 예물을 그에게 드리고 땅에 엎드리어 절하니', ref: '창세기 43:26' },
    /* v29 with Benjamin there are eleven now: a wordless moment on the hill of the second dream (37:9) */
    { fn: () => recall('hill'), cam: [DF.x + HTOP[0], DF.y + 12.6, DF.z + HTOP[1] + 5], cam2: [DF.x + HTOP[0], DF.y + 12.7, DF.z + HTOP[1] + 3.6], look: [DF.x + HTOP[0], DF.y + 21, DF.z + HTOP[1] - 30], look2: [DF.x + HTOP[0], DF.y + 18, DF.z + HTOP[1] - 30], fov: 1.1, dur: 6, fadeIn: 0.8, fadeOut: 0.6, each: t => { DR.celBow = clamp((t - 1.4) / 3, 0, 1); } },
    { fn: () => { recallEnd(); BRO11.forEach(id => { const n = G.npc(id); if (n) n.emote = null; }); }, cam: [HX8 + 1.6, hh + 1.6, HZ8 + 3.4], look: [HX8, hh + 1.5, HZ8 + 1.4], dur: 7, fov: 0.55, n: '요셉', t: '너희 아버지 너희가 말하던 그 노인이 안녕하시냐? 지금까지 생존하셨느냐?', ref: '창세기 43:27' },
    { cam: [HX8 - 3, hh + 1.6, HZ8 + 6], look: [HX8 - 1, hh + 1.2, HZ8 + 9.6], dur: 7, n: '형들', t: '주의 종 우리 아비가 평안하고 지금까지 생존하였나이다.', ref: '창세기 43:28' },
    { fn: () => BRO11.forEach((id, i) => { const n = G.npc(id); if (n) n.emote = { k: 'bow', t: -i * 0.08, dur: 3 }; }), cam: [HX8 + 4, hh + 2, HZ8 + 6], look: [HX8, hh + 0.9, HZ8 + 9.6], dur: 5, t: '하고 머리 숙여 절하더라.', ref: '창세기 43:28' },
    { fn: () => { const b = G.npc('benjamin2'); if (b) b.face = Math.atan2(G.P.x - b.x, G.P.z - b.z); }, at: () => { const b = G.npc('benjamin2'); return b ? { look: [b.x, hAt(b.x, b.z) + 1.5, b.z], cam: [b.x - Math.sin(b.face) * -2.2 + 0.6, hAt(b.x, b.z) + 1.6, b.z + Math.cos(b.face) * 2.2] } : null; }, cam: [HX8 + 2, hh + 1.6, HZ8 + 7.4], look: [HX8 + 2, hh + 1.5, HZ8 + 9.6], dur: 9,
      n: '요셉', t: '너희가 내게 말하던 너희 작은 동생이 이냐? …소자여, 하나님이 네게 은혜 베푸시기를 원하노라.', ref: '창세기 43:29', e: 'tender' },
    { fn: () => cpose('weep', 5), cam: [HX8 + 1, hh + 1.6, HZ8 + 2.6], look: [HX8, hh + 1.5, HZ8 + 1.4], dur: 6, fov: 0.5, t: '요셉이 아우를 인하여 마음이 타는 듯하므로 급히 울 곳을 찾아', ref: '창세기 43:30' },
  ], () => { recallEnd(); cpose(null); GG.UI.quest(); });
}
function weep8(S, G) { const [rx, rz] = ROOM8, h = hAt(rx, rz); G.teleport(rx - 0.4, rz + 0.2, Math.PI / 2);
  cine([
    { fn: () => cpose('weep', 6), cam: [rx - 3.6, h + 1.5, rz + 0.8], look: [rx - 0.2, h + 1.2, rz + 0.1],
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
    seatAll8(); c.seated = c.portion = 1;
    say([T('그들이 요셉의 앞에 앉되 그 장유의 차서대로 앉히운바 되니 그들이 서로 이상히 여겼더라.', '창세기 43:33')], () => G.checkStep());
  });
}

function cinMarvel(S, G, next) { /* v18.79 (redeclared): 43:33 was just read at the seating, so the scene shows the three tables (43:32) and the portions (43:34) */ const [hx, hz] = G7HOUSE, hh = hAt(hx, hz + 4);
  cine([
    { fn: () => { BRO11.forEach((id, i) => showAt(id, hx - 6 + i * 1.2, hz + 7, Math.PI, { sit: true, act: 'eat' })); G.teleport(hx, hz + 3.4, 0); cpose('sitg', 40, true); showAt('steward2', hx + 8, hz + 4.6, -Math.PI / 2, { sit: true, act: 'eat' }); },
      cam: [hx - 9, hh + 3.2, hz + 2.6], look: [hx + 1, hh + 0.8, hz + 5.4], dur: 9, music: 'j_finale',
      t: '그들이 요셉에게 따로 하고 그 형제들에게 따로 하고 배식하는 애굽 사람에게도 따로 하니 애굽 사람은 히브리 사람과 같이 먹으면 부정을 입음이었더라.', ref: '창세기 43:32' },
    { cam: [hx + 6.6, hh + 1.3, hz + 5], look: [hx + 6, hh + 0.9, hz + 7], dur: 8, t: '요셉이 자기 식물로 그들에게 주되 베냐민에게는 다른 사람보다 오배나 주매, 그들이 마시며 요셉과 함께 즐거워하였더라.', ref: '창세기 43:34' },
  ], () => { cpose(null); BRO11.forEach(id => { const n = G.npc(id); if (n) { n.sit = false; n.act = null; } }); { const st = G.npc('steward2'); if (st) { st.sit = false; st.act = null; } } next && next(); });
}

// ------------------------------------------------------------------ 7장 · 셋째 마디 · 은잔 (44:1–17)
S8.g4_cup = { ch: 8, obj: S => !C8(S).cupCmd ? '청지기에게 이르기 (창세기 44:1–2)' : '밤이 지나고 · 새벽', target: 'npc:steward2',
  enter(S, G, re) { stage8(S, true); },
  talk: { steward2(S, G) { const c = C8(S); if (c.cupCmd) return false; say([J('양식을 각인의 자루에 실을 수 있을 만큼 채우고 각인의 돈을 그 자루에 넣고, 또 내 잔 곧 은잔을 그 소년의 자루 아구에 넣고 그 양식 값 돈도 함께 넣으라.', '창세기 44:1–2')], () => { c.cupCmd = 1; GG.UI.quest(); cine8Night(S, G); }); } },
  check: S => !!C8(S).dawn, done(S, G, next) { cinCup8(S, G, () => cinPlea(S, G, next)); }, next: 'g5_reveal' };
function cine8Night(S, G) { const sx = HX8, sz = HZ8 - 3.6, h = hAt(sx, sz);
  cine([{ hour: 22, fn: () => { place('steward2', sx - 0.4, sz + 0.6, -1.57, { act: 'gather', vis: true }); G.teleport(HX8 + 8, HZ8 + 6, -2.4); }, cam: [sx - 8.4, h + 2.3, sz + 5.4], look: [sx - 3, h + 0.5, sz + 0.2], dur: 8, music: 'j_mourn', t: '그가 요셉의 명령대로 하고', ref: '창세기 44:2' }],
    () => { const n = G.npc('steward2'); if (n) n.act = null; C8(S).dawn = 1; G.checkStep(); }); }
// 창 44:11–12. The steward reaches into the open mouth of the sack.
// The cup changes anchors only when the left wrist is inside the folds.
function silverBeat(){
  const t=GG.Cine.shots[GG.Cine.i]?.found ? 8 : GG.Cine.t;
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


function cinCup8(S, G, next) { const cx = 34, cz = -30, ch = hAt(cx, cz), hh = hAt(HX8, HZ8 + 4), gp = (x, dy, z) => [x, hAt(x, z) + dy, z]; /* (the road is on a slope: every lens stands on its own ground) */
  cine([
    { hour: 6, fn: () => { BRO11.forEach((id, i) => showAt(id, cx + (i % 6) * 1.6 - 4, cz + Math.floor(i / 6) * 1.8, 0.6)); hide(['steward2']); }, cam: gp(cx + 8, 3, cz - 8), look: gp(cx, 1.2, cz), dur: 6, music: 'j_mourn', t: '개동시에 사람들과 그 나귀를 보내니라.', ref: '창세기 44:3' },
    { fn: () => { G.teleport(HX8,HZ8-1,.614);showAt('steward2',HX8+1.2,HZ8+.6,-2.5); },
      keepFrame:true, cam:[HX8-2.123,hh+1.867,HZ8+3.863],cam2:[HX8-1.944,hh+1.745,HZ8+3.559],
      look:[HX8+.629,hh+1.18,HZ8-.161],fov:.966,dur:6, fadeIn: 0.6, t: '그들이 성에서 나가 멀리 가기 전에 요셉이 청지기에게 이르되', ref: '창세기 44:4' },
    { address:'steward2',listeners:['steward2'],cam:[HX8-.606,hh+1.64,HZ8+.874],look:[HX8+.063,hh+1.397,HZ8-1],dur:10, fov: 0.55, n: '요셉', t: '일어나 그 사람들의 뒤를 따라 미칠 때에 그들에게 이르기를, 너희가 어찌하여 악으로 선을 갚느냐? 이것은 내 주인이 가지고 마시며 늘 점치는 데 쓰는 것이 아니냐? 너희가 이같이 하니 악하도다 하라.', ref: '창세기 44:4–5' },
    { fn:()=>{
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
        b.act='seeSilver';b.face=b.homeFace=1.045;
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
        const n=G.npc(id);if(!n||id==='benjamin2')return;
        n.act=null;n.emote={k:'weep',t:-.164*i,dur:8.2,amb:true};
      }),found:true,keepFrame:true,cam:gp(cx+3.379,1.589,cz-1.94),cam2:gp(cx+2.564,1.612,cz-1.436),
      look:gp(cx+.785,1.219,cz+.022),look2:gp(cx+.805,1.318,cz+.068),fov:.754,dur:6, t: '그들이 옷을 찢고 각기 짐을 나귀에 싣고 성으로 돌아오니라.', ref: '창세기 44:13' },
    { fn: () => { G.teleport(HX8, HZ8 + 1.2, .126);
        const servant=G.npc('steward2');if(servant)servant.act=null;
        hide(['steward2']); BRO11.forEach((id, i) => { const n = showAt(id, HX8 - 5 + (i % 6) * 2, HZ8 + 5 + Math.floor(i / 6) * 1.6, Math.PI); if (n) n.emote = { k: 'prostrate', t: -i * 0.08, dur: 14, amb: true }; }); },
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
    BRO11.forEach(id=>{const n=G.npc(id);if(n){n.emote=null;n.act=null;}});
    next?.();
  });
}

// ------------------------------------------------------------------ 7장 · 넷째 마디 · 「나는 요셉이라」 (45:1–15) · redeclared: 45:9–13 added
const OUT8 = [HX8 - 3.4, HZ8 + 3.4, -2.05]; /* 집 앞마당에서 궁을 바라보고 선 자리 */
function cinIAmJoseph(S, G, next) { const [hx, hz] = G7HOUSE, hh = hAt(hx, hz + 4);
  const jHead = () => { const P = GG.Game.P, w = P.rig && P.rig.world && GG.HBI && P.rig.world[GG.HBI.head]; return w && isFinite(w[13]) && Math.hypot(w[12] - P.x, w[14] - P.z) < 1.5 ? [w[12], w[13] + 0.08, w[14]] : [P.x, P.y + 1.5, P.z]; };
  let jA, jT = 0; const onJ = (dx, dy, dz) => () => { const eye = () => { const h = jHead(), P = GG.Game.P, w = P.rig && P.rig.world && GG.HBI && P.rig.world[GG.HBI.head], a = w && isFinite(w[8]) ? Math.atan2(w[8], w[10]) : P.face; /* v32 the lens looks into his face, wherever he turns it */ const tn = performance.now(), dj = Math.min(0.5, (tn - jT) / 1000); jA = jA === undefined || tn - jT > 900 ? a : jA + Math.atan2(Math.sin(a - jA), Math.cos(a - jA)) * (1 - Math.exp(-dj * 2.6)); jT = tn; const D = Math.hypot(dx, dz) * 1.05, b = jA + (dx < 0 ? -0.3 : 0.3) /* the side asked for: all five takes of his long speech used to be one and the same frame */; return { look: [h[0], h[1] - 0.06, h[2]], cam: [h[0] + Math.sin(b) * D, h[1] + dy, h[2] + Math.cos(b) * D] }; }; return { cam: () => eye().cam, look: () => eye().look }; };
  const meet=brotherSteps(G,hx,hz);
  cine([
    { fn: () => { G.teleport(hx, hz, 0); cpose('weep', 10); hide(['asenath', 'steward2']); BRO11.forEach((id, i) => showAt(id, hx - 4 + (i % 6) * 1.6, hz + 4 + Math.floor(i / 6) * 1.5, Math.PI)); }, cam: [hx + 2, hh + 1.6, hz - 1.8], look: [hx, hh + 1.5, hz + 0.6], dur: 8, music: 'j_finale',
      t: '요셉이 시종하는 자들 앞에서 그 정을 억제하지 못하여 소리질러 「모든 사람을 자기에게서 물러가라」 하고, 그 형제에게 자기를 알리니 때에 그와 함께한 자가 없었더라. 요셉이 방성대곡하니 애굽 사람에게 들리며 바로의 궁중에 들리더라.', ref: '창세기 45:1–2' },
    { at: onJ(1.22, 0.05, 1.46), cam: [hx + 1, hh + 1.7, hz + 1.2], look: [hx, hh + 1.6, hz], dur: 7, fov: 0.48, n: '요셉', t: '나는 요셉이라. 내 아버지께서 아직 살아 계시니이까?', ref: '창세기 45:3', e: 'cry' },
    { fn: () => BRO11.forEach(id => { const n = G.npc(id); if (n) n.act = 'kneelRest'; }), keepFrame: true, fov: 0.95, cam: [hx + 1.0, hh + 2.35, hz - 2.6], cam2: [hx + 0.8, hh + 2.2, hz - 2.0], look: [hx - 0.5, hh + 0.75, hz + 4.6], /* v35 over his shoulder: his brothers sink down before him */ dur: 6, t: '형들이 그 앞에서 놀라서 능히 대답하지 못하는지라.', ref: '창세기 45:3' },
    { at: onJ(1.40, 0.05, 1.60), cam: [hx + 1.4, hh + 1.6, hz + 1.6], look: [hx, hh + 1.6, hz], dur: 9, n: '요셉', t: '나는 당신들의 아우 요셉이니 당신들이 애굽에 판 자라. 당신들이 나를 이곳에 팔았으므로 근심하지 마소서. 한탄하지 마소서. 하나님이 생명을 구원하시려고 나를 당신들 앞서 보내셨나이다.', ref: '창세기 45:4–5', e: 'cry' },
    { keepFrame: true, voiceOver: true /* (the framing is meant: no re-framing onto his face) */, cam: [hx - 0.7, hh + 1.3, hz + 7.5], cam2: [hx - 0.5, hh + 1.32, hz + 6.7], look: [hx, hh + 1.4, hz], fov: 0.62, /* from behind the kneeling brothers: the one they sold stands before them */ dur: 9, n: '요셉', t: '그런즉 나를 이리로 보낸 자는 당신들이 아니요 하나님이시라. 하나님이 나로 바로의 아비를 삼으시며 그 온 집의 주를 삼으시며 애굽 온 땅의 치리자를 삼으셨나이다.', ref: '창세기 45:8', e: 'tender' },
    { at: onJ(-1.0, 0.1, 1.7), cam: [hx - 1, hh + 1.6, hz + 1.7], look: [hx, hh + 1.6, hz], fov: 0.5, dur: 11, n: '요셉', t: '당신들은 속히 아버지께로 올라가서 고하기를, 아버지의 아들 요셉의 말에 하나님이 나를 애굽 전국의 주로 세우셨으니 내게로 지체 말고 내려오사 아버지의 아들들과 아버지의 손자들과 아버지의 양과 소와 모든 소유가 고센 땅에 있어서 나와 가깝게 하소서.', ref: '창세기 45:9–10', e: 'tender' },
    { keepFrame: true, voiceOver: true /* (the framing is meant: no re-framing onto his face) */, cam: [hx - 1.15, hh + 1.95, hz - 1.9], cam2: [hx - 1.0, hh + 1.85, hz - 1.5], look: [hx + 0.5, hh + 0.8, hz + 4.6], fov: 0.8, /* over his shoulder: the brothers listen */ dur: 9, n: '요셉', t: '흉년이 아직 다섯 해가 있으니 내가 거기서 아버지를 봉양하리이다. 아버지와 아버지의 가속과 아버지의 모든 소속이 결핍할까 하나이다 하더라 하소서.', ref: '창세기 45:11', e: 'tender' },
    { at: onJ(1.3, 0.1, 1.3), cam: [hx + 1.3, hh + 1.6, hz + 1.3], look: [hx, hh + 1.6, hz], dur: 10, n: '요셉', t: '당신들의 눈과 내 아우 베냐민의 눈이 보는 바 당신들에게 이 말을 하는 것은 내 입이라. 당신들은 나의 애굽에서의 영화와 당신들의 본 모든 것을 다 내 아버지께 고하고 속히 모시고 내려오소서.', ref: '창세기 45:12–13', e: 'happy' },
    { fn:meet.rise, each:meet.meet, keepFrame:true, min:5.215, dur:5.343,
      cam:[hx-2.475,hh+2.088,hz-2.27],cam2:[hx-2.134,hh+1.42,hz-.555],fov:.805,
      look:()=>[hx+.067,hh+1.24,hz+Math.max(.367,Math.min(3,3.49-GG.Cine.t*.636))] },
    { keepFrame:true, fov:.641, e:'cry',cam:[hx-2.36,hh+1.538,hz+1.55],
      cam2:[hx-1.93,hh+1.661,hz+2.02],look:[hx,hh+1.358,hz+.36],dur:8, fadeOut: 1.6,
      t: '자기 아우 베냐민의 목을 안고 우니 베냐민도 요셉의 목을 안고 우니라. 요셉이 또 형들과 입맞추며 안고 우니 형들이 그제야 요셉과 말하니라.', ref: '창세기 45:14–15' },
    /* 소문은 궁으로 가고, 요셉도 궁으로 길을 나서요. 형들은 집 안에 남아요 (예전에는 껴안고 있던 형들이 눈앞에서 사라졌다) */
    { fn: () => { meet.done(); cpose(null); BRO11.forEach(id => { const n = G.npc(id); if (n) { n.act = null; n.emote = null; } }); hide(BRO11); place('pharaoh', -30, -177.2, 0, { sit: true, vis: true }); }, hour: 16.4, fadeIn: 1.2, keepFrame: true, music: 'j_court',
      cam: [COURT8[0] - 5.4, hAt(COURT8[0], COURT8[1]) + 2.5, COURT8[1] + 5.2], cam2: [COURT8[0] - 4.2, hAt(COURT8[0], COURT8[1]) + 2.3, COURT8[1] + 2.6], look: [COURT8[0] + 0.6, hAt(COURT8[0], COURT8[1]) + 1.7, COURT8[1] - 8], fov: 0.86, dur: 7.5,
      t: '요셉의 형들이 왔다는 소문이 바로의 궁에 들리매 바로와 그 신복이 기뻐하고', ref: '창세기 45:16' },
    { fn: () => { const p = G.npc('pharaoh'); if (p) p.forceVis = undefined; }, home: OUT8, dur: 2.8 },
  ], () => { meet.done(); cpose(null); BRO11.forEach(id => { const n = G.npc(id); if (n) { n.act = null; n.emote = null; } }); { const p = G.npc('pharaoh'); if (p) p.forceVis = undefined; } G.teleport(OUT8[0], OUT8[1], OUT8[2]); next && next(); });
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
  cine([{ fn: () => { G.teleport(HX8, HZ8 + 3.4, 0); }, cam: [HX8 + 6, hh + 2.2, HZ8 + 1.4], look: [HX8, hh + 1.1, HZ8 + 7.6], dur: 9, music: 'j_finale', t: '그들에게 다 각기 옷 한 벌씩 주되', ref: '창세기 45:22',
    each: t => { const k = Math.floor(t / 0.75); ids.forEach((id, i) => { const n = G.npc(id); if (!n || i > k || n._robe8) return; n._robe8 = 1; npcSet(id, { look: Object.assign({}, n.d.look, NEWROBE8) }); n.emote = { k: 'bow', t: 0, dur: 1.6 }; G.sfx('cloth', { vol: 0.4 }); }); } }],
    () => { ids.forEach(id => { const n = G.npc(id); if (n && !n._robe8) { n._robe8 = 1; npcSet(id, { look: Object.assign({}, n.d.look, NEWROBE8) }); } }); C8(S).robe = 1; GG.UI.quest(); }); }
function benj8(S, G) { const b = G.npc('benjamin2'); if (!b) { C8(S).benj = 1; return; } const h = hAt(b.x, b.z);
  cine([{ fn: () => { act('pick', 1.2); }, cam: [b.x + 1.8, h + 1.6, b.z - 1.6], look: [b.x, h + 1.3, b.z], dur: 8, t: '베냐민에게는 은 삼백과 옷 다섯 벌을 주고', ref: '창세기 45:22',
    each: t => { if (t > 1.5 && !b._robe8) { b._robe8 = 1; npcSet('benjamin2', { look: Object.assign({}, b.d.look, NEWROBE8, { trim: 0x8a2a5a }) }); G.sfx('coins'); G.FX.burst(b.x, h + 1.1, b.z, 22, { c: [0.92, 0.92, 0.95], sp: 1, up: 1.2 }); } } }],
    () => { C8(S).benj = 1; GG.UI.quest(); }); }
function sendOff8(S, G) { const x0 = LINE8.x0 - 3, z0 = LINE8.z, h0 = hAt(x0, z0), hh = hAt(G7HEB[0], G7HEB[1]);
  cine([
    { hour: 7, fn: () => { G.teleport(x0 - 1.6, z0 - 2.4, 0.6); bros10().concat(['simeon']).forEach((id, i) => showAt(id, x0 + (i % 6) * 1.4, z0 - 1.2 + Math.floor(i / 6) * 1.4, -2.6)); }, cam: [x0 + 5, h0 + 2.4, z0 - 6], look: [x0, h0 + 1.2, z0], dur: 6, music: 'j_finale', t: '이에 형들을 돌려보내며 그들에게 이르되', ref: '창세기 45:24' },
    { cam: [x0 - 0.6, h0 + 1.7, z0 - 1.2], look: [x0 - 1.6, h0 + 1.6, z0 - 2.4], dur: 6, n: '요셉', t: '당신들은 노중에서 다투지 말라.', ref: '창세기 45:24', e: 'happy' },
    { fn: () => { S.q.heb2 = 1; place('jacob', G7HEB[0], G7HEB[1] + 2.6, 0); npcSet('jacob', { look: LOOK.jacob }); }, cam: [G7HEB[0] + 3, hh + 1.5, G7HEB[1] + 5.6], look: [G7HEB[0], hh + 1.4, G7HEB[1] + 2.6], dur: 8, fadeIn: 0.8,
      t: '그들이 애굽에서 올라와 가나안 땅으로 들어가서 아비 야곱에게 이르러 고하여 가로되 「요셉이 지금까지 살아 있어 애굽 땅 총리가 되었더이다」 야곱이 그들을 믿지 아니하므로 기색하더니, 요셉의 자기를 태우려고 보낸 수레를 보고야 기운이 소생한지라.', ref: '창세기 45:25–27' },
    { cam: [G7HEB[0] + 1.2, hh + 1.6, G7HEB[1] + 4], look: [G7HEB[0], hh + 1.5, G7HEB[1] + 2.6], dur: 7, fov: 0.55, n: '야곱', t: '족하도다. 내 아들 요셉이 지금까지 살았으니 내가 죽기 전에 가서 그를 보리라.', ref: '창세기 45:28', e: 'cry' },
    { hour: 21, fn: () => { place('jacob', G7HEB[0] + 6, G7HEB[1] - 20, 0.3, { act: 'kneelRest' }); }, cam: [G7HEB[0] + 9, hAt(G7HEB[0] + 6, G7HEB[1] - 20) + 1.4, G7HEB[1] - 16], look: [G7HEB[0] + 6, hAt(G7HEB[0] + 6, G7HEB[1] - 20) + 1.2, G7HEB[1] - 20], dur: 9, fadeIn: 1,
      t: '이스라엘이 모든 소유를 이끌고 발행하여 브엘세바에 이르러 그 아비 이삭의 하나님께 희생을 드리니, 밤에 하나님이 이상 중에 이스라엘에게 나타나시고', ref: '창세기 46:1–2' },
    { cam: [G7HEB[0] + 6.6, hAt(G7HEB[0] + 6, G7HEB[1] - 20) + 3, G7HEB[1] - 17], look: [G7HEB[0] + 6, hAt(G7HEB[0] + 6, G7HEB[1] - 20) + 12, G7HEB[1] - 24], dur: 9, fov: 1.1,
      t: '「나는 하나님이라 네 아비의 하나님이니 애굽으로 내려가기를 두려워 말라. 내가 거기서 너로 큰 민족을 이루게 하리라. 내가 너와 함께 애굽으로 내려가겠고 정녕 너를 인도하여 다시 올라올 것이며」', ref: '창세기 46:3–4' },
    { hour: 9, fn: () => { const n = G.npc('jacob'); if (n) n.act = null; const [tx, tz] = [G7HEB[0] - 20, G7HEB[1] - 46]; RT.wag8T = [tx, tz]; place('jacob', tx + 0.3, tz + 0.1, -2.2, { sit: true }); bros10().concat(['simeon']).forEach((id, i) => showAt(id, tx - 2 - (i % 4) * 1.6, tz - 1 - Math.floor(i / 4) * 1.8, -2.2)); },
      at: () => { const w = RT.wag8T; return w ? { look: [w[0] - 2, hAt(w[0], w[1]) + 1, w[1] - 1.5], cam: [w[0] + 7, hAt(w[0], w[1]) + 3, w[1] + 6] } : null; }, cam: [G7HEB[0] - 13, hh + 3, G7HEB[1] - 40], look: [G7HEB[0] - 22, hh + 1, G7HEB[1] - 47], dur: 9, fadeIn: 1,
      t: '이스라엘의 아들들이 바로의 태우려고 보낸 수레에 자기들의 아비 야곱과 자기들의 처자들을 태웠고, 그 생축과 가나안 땅에서 얻은 재물을 이끌었으며, 야곱과 그 자손들이 다 함께 애굽으로 갔더라.', ref: '창세기 46:5–7', fadeOut: 1 },
  ], () => { RT.wag8T = null; S.q.heb2 = 0; S.q.broShow = 0; S.q.famShow = 0; const n = G.npc('jacob'); if (n) { n.act = null; n.sit = false; } BRO11.forEach(id => { const n2 = G.npc(id); if (n2) n2.forceVis = undefined; });
    narr([{ kick: '창세기 46:8–27', title: '일흔 사람', t: '레아의 자손 서른세 명 · 실바의 자손 열여섯 명 · 라헬의 자손 열네 명 · 빌하의 자손 일곱 명. 야곱의 집 사람으로 애굽에 이른 자가 도합 칠십 명이었더라.', ref: '창세기 46:15–27' }], () => { C8(S).sent = 1; G.checkStep(); }); });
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
    { cam: [cx + 2.4, ch + 1.5, cz - 1], look: [cx - 1, ch + 1.4, cz + 1.4], dur: 11, n: '형들', t: '종들은 목자이온데 우리와 선조가 다 그러하니이다. … 가나안 땅에 기근이 심하여 종들의 떼를 칠 곳이 없기로 종들이 이곳에 우거하러 왔사오니, 청컨대 종들로 고센 땅에 거하게 하소서.', ref: '창세기 47:3–4' },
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
function deed8(S, G) { G.P.fitY = 0.6; act('stamp', 1.4); setTimeout(() => { G.sfx('thud', { vol: 0.6 }); G.FX.burst(OFFICE8[0], hAt(OFFICE8[0], OFFICE8[1]) + 0.56, OFFICE8[1] - 1.2, 10, { c: [0.6, 0.42, 0.3], sp: 0.5, up: 0.6, size: 0.05 }); }, 600);
  setTimeout(() => say([T('요셉이 손가락의 반지를 진흙에 꾹 눌러 인을 쳤어요.'), T('요셉이 바로의 명대로 그 아비와 형들에게 거할 곳을 주되 애굽의 좋은 땅 라암세스를 그들에게 주어 기업을 삼게 하고', '창세기 47:11')], () => { C8(S).deed = 1; GG.UI.quest(); }), 1300); }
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
function ch8Tick(dt, S) { if (!S || !/^g(3|6|8|10)_/.test(S.step || '')) return; try { const G = Gm(), c = C8(S), st = S.step, free = !GG.UI.busy() && !GG.Cine.on && !G.cineOn;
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
  const tbl = k => mk('tab8' + k, g => { const w = k === 'h' ? 13 : k === 'e' ? 0.8 : 1.5, d = k === 'h' ? 0.8 : k === 'e' ? 2.6 : 0.75; g.box(w, 0.06, d, { at: [0, 0.42, 0], c: WD }); g.box(w + 0.04, 0.012, d + 0.04, { at: [0, 0.455, 0], c: LIN, j: 0 });
    const lx = w / 2 - 0.12, lz = d / 2 - 0.12, xs = k === 'h' ? [-lx, -lx / 2, 0, lx / 2, lx] : [-lx, lx]; for (const x of xs) for (const z of [-lz, lz]) g.box(0.07, 0.4, 0.07, { at: [x, 0.2, z], c: 0x6a4a30 }); });
  if ((st === 'g3_return' || st === 'g3_feast' || st === 'g4_cup') && c.tb) for (const k of ['j', 'h', 'e']) if (c.tb[k]) { const T0 = TAB8[k]; list.push({ mesh: tbl(k), m: mat('tab8' + k, T0.x, hAt(T0.x, T0.z), T0.z, 0), outline: true }); }
  if (S.q.c8carry && TAB8[S.q.c8carry] && st === 'g3_return') { const k = S.q.c8carry; list.push({ mesh: tbl(k), m: mat('tab8c', P.x, P.y + 2.02, P.z, P.face + (k === 'e' ? Math.PI / 2 : 0), Math.PI, 0, k === 'h' ? 0.16 : 0.8, 0.5, 0.8), outline: true }); } /* (upside down on his head; the long one is shown folded short) */
  if (st === 'g3_return' && c.met) { const left = ['j', 'h', 'e'].filter(k => !(c.tb || {})[k] && S.q.c8carry !== k); left.forEach((k, i) => list.push({ mesh: tbl(k), m: mat('tab8s' + i, STACK8[0] + i * 0.15, hAt(STACK8[0], STACK8[1]) + i * 0.08, STACK8[1] + i * 0.1, 0.3, 0, 0, k === 'h' ? 0.16 : 0.8, 0.9, 0.8), outline: true })); } /* (the tables waiting by the house wall) */
  if ((st === 'g3_feast' && c.serve) || (st === 'g4_cup' && !c.dawn)) { const dish = mk('dish8', g => { g.cyl(0.13, 0.1, 0.05, 10, { at: [0, 0.025, 0], c: 0xc8a070 }); g.sph(0.07, 6, 4, { at: [0, 0.07, 0], s: [1, 0.5, 1], c: 0xb86a3a }); });
    const put = (key, x, z) => list.push({ mesh: dish, m: mat(key, x, hAt(x, z) + 0.46, z, 0), outline: false });
    put('dish8j', TAB8.j.x, TAB8.j.z); put('dish8e0', TAB8.e.x, TAB8.e.z - 0.6); put('dish8e1', TAB8.e.x, TAB8.e.z + 0.6);
    for (let i = 0; i < 11; i++) { const [x] = SEAT8(i), n = i === 10 && c.portion ? 5 : 1; for (let k = 0; k < n; k++) put('dish8b' + i + '_' + k, x + (k ? ((k % 2) ? -1 : 1) * Math.ceil(k / 2) * 0.24 : 0), TAB8.h.z + (k ? 0.18 : 0)); } }
  if(st==='g4_cup'&&GG.Cine.on)silverFind8(list,G);
  if (st === 'g4_cup' && !c.dawn) { const sack = mk('sack8', g => { g.sph(0.3, 7, 5, { at: [0, 0.32, 0], s: [1, 1.25, 0.9], c: 0xc8b088 }); g.cyl(0.1, 0.14, 0.12, 6, { at: [0, 0.7, 0], c: 0xa8906a }); });
    for (let i = 0; i < 11; i++) { const x = HX8 - 8 + i * 0.7, z = HZ8 - 3.6; list.push({ mesh: sack, m: mat('sack8_' + i, x, hAt(x, z), z, i * 0.7), outline: true }); } }
  if (st === 'g6_wagons' || RT.wag8T) { const wag = mk('wag8', g => { g.box(1.6, 0.12, 2.6, { at: [0, 0.78, 0], c: 0x8a6a44 }); for (const sx of [-1, 1]) g.box(0.06, 0.36, 2.6, { at: [sx * 0.8, 1.0, 0], c: 0x7a5a38 }); g.box(1.6, 0.36, 0.06, { at: [0, 1.0, -1.3], c: 0x7a5a38 });
      for (const sx of [-1, 1]) { g.cyl(0.42, 0.42, 0.08, 12, { at: [sx * 0.88, 0.42, -0.6], rz: Math.PI / 2, c: 0x5a4028 }); g.cyl(0.08, 0.08, 0.12, 6, { at: [sx * 0.9, 0.42, -0.6], rz: Math.PI / 2, c: 0x3a2818 }); } g.cyl(0.04, 0.05, 2.2, 5, { at: [0, 0.6, 2.1], rx: Math.PI / 2 - 0.15, c: 0x6a4a30 }); });
    if (st === 'g6_wagons') WAG8.forEach(([x, z], i) => list.push({ mesh: wag, m: mat('wag8_' + i, x, hAt(x, z), z, 0), outline: true }));
    if (RT.wag8T) { const [x, z] = RT.wag8T; list.push({ mesh: wag, m: mat('wag8_t', x, hAt(x, z), z, -2.2), outline: true }); } }

}
function ch8Build(W, P) { try { /* the inner room (창 43:30): a curtained chamber east of the vizier's house, open toward the courtyard, with a basin to wash in */ const [rx, rz] = ROOM8;
  P((g, M) => { const POST = 0x8a6a48, LIN = 0xe8dcc0, TR = 0x2f6f8f; for (const [x, z] of [[-1.5, -1.5], [1.5, -1.5], [-1.5, 1.5], [1.5, 1.5]]) g.box(0.14, 2.5, 0.14, { m: M, at: [x, 1.25, z], c: POST }); g.box(3.3, 0.12, 3.3, { m: M, at: [0, 2.56, 0], c: LIN });
    g.box(3.1, 2.3, 0.04, { m: M, at: [0, 1.2, -1.5], c: LIN, j: 0.02 }); g.box(3.1, 2.3, 0.04, { m: M, at: [0, 1.2, 1.5], c: LIN, j: 0.02 }); g.box(0.04, 2.3, 3.1, { m: M, at: [1.5, 1.2, 0], c: LIN, j: 0.02 }); g.box(3.3, 0.14, 0.06, { m: M, at: [0, 2.42, -1.52], c: TR }); g.box(3.3, 0.14, 0.06, { m: M, at: [0, 2.42, 1.52], c: TR });
    g.box(2.6, 0.02, 2.4, { m: M, at: [0, 0.01, 0], c: 0x8a3a3a, j: 0 }); g.cyl(0.2, 0.24, 0.62, 10, { m: M, at: [0.85, 0.31, 0], c: 0x9a8e7e }); g.lathe([[0.2, 0.62], [0.32, 0.74], [0.36, 0.8]], 14, { m: M, at: [0.85, 0, 0], c: 0xb5673a }); g.lathe([[0.3, 0.8], [0.2, 0.66]], 14, { m: M, at: [0.85, 0, 0], c: 0x7a4a2a }); g.cyl(0.26, 0.26, 0.01, 12, { m: M, at: [0.85, 0.72, 0], c: 0x5f9cc4, j: 0 }); }, rx, rz, { keep: 1, col: null }); } catch (e) { console.warn('ch8Build', e); } }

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
// 창 37 · 배우, 소품, 시선이 한 박자를 공유한다. All distances are skeleton metres.
const handIK = (rig,side,x,y,z,w=1,pole) => GG.Human.reach(rig,side,'w',[x,y,z],w,pole);
const beatWindow = (t,a,b,c,d) => sst(a,b,t)*(1-sst(c,d,t));
// The whole pit sequence takes place on the same patch of ground. He
// shields his eyes, props his weight on the left arm and draws the knees in.
function pitSeat(r,p,t,up){
  const k=sst(.089,.759,p), pullL=sst(.28,.82,p), pullR=sst(.145,.635,p);
  const brace=beatWindow(p,.063,.266,.527,.819);
  const rock=Math.sin(t*.91)*.019;
  const breath=Math.sin(t*1.6)*.018;
  r.off[1]=.12+.107*k+.016*brace-r.def[B.pelvis][3];
  bset(r,B.pelvis,lerp(-Math.PI/2+.05,-.2+rock,k),-.086*brace,.08*brace);
  bset(r,B.chest,.28+breath+.215*k+.111*brace-.351*up,-.12*brace,-.097*brace);
  bset(r,B.head,.3-.14*k+.123*beatWindow(p,.04,.245,.35,.67)-.812*up,.25*(1-k)+k*Math.sin(t*.44)*.069,.05*k);
  for(const side of ['L','R']){
    const l=side==='L',sig=l?1:-1,pull=l?pullL:pullR;
    const thigh=l?B.thighL:B.thighR,shin=l?B.shinL:B.shinR;
    bset(r,thigh,l?-.4:-.3,0,l?-.32:-.38);
    bset(r,shin,l?.7:.55);
    const sole=[lerp(l?-.161:-.386,.133*sig,pull),.091+.01*Math.sin(Math.PI*pull),lerp(.874,l?.476:.535,pull)];
    GG.Human.plant(r,side,sole,sst(.006,.14,p),[lerp(-.3,.108*sig,pull),0,1]);
  }
  const H=GG.Human;
  // Hold the shielded wrist exactly where the previous pose left it, then
  // trace down the side of the cheek and over the approaching thigh.
  const drop=sst(.027,.415,p),finish=sst(.323,.749,p);
  const at=H.pointOn(r,'h',[0,1.62,.2]),on=H.pointOn(r,'c',[-.182,1.218,.214]);
  const y=lerp(at[1],on[1],drop);
  // The legs draw in at different times. Rest each wrist just above
  // the moving kneecap, letting the fingers curl down past its far edge.
  const knee=side=>H.pointOn(r,'s'+side,r.def[side==='L'?B.shinL:B.shinR].slice(2,5));
  const R=knee('R'),L=knee('L');
  handIK(r,'R',lerp(lerp(at[0],on[0],drop),R[0]-.016,finish),
    lerp(y,R[1]+.119,finish),lerp(lerp(at[2],on[2],drop),R[2]+.048,finish),1,
    [1,-.3-.461*drop+.449*finish,.2-.755*drop]);
  H.reach(r,'L','c',[.03,1.1,.2],1,[1,-.6,-.2]);
  handIK(r,'L',.301,.102,-.151,sst(.004,.242,p),[1,.126,-.84]);
  handIK(r,'L',L[0]+.024,L[1]+.116,L[2]+.042,sst(.57,.952,p),[.9,-.357,-.586]);
  r.faceE=.2+.64*sst(.025,.223,p);
}
addPose('pitRise',false,(r,p,t)=>pitSeat(r,p,t,0),true);
addPose('pitLook',false,(r,p,t)=>{
  const look=sst(0,.215,p);
  pitSeat(r,1,t,look);
  r.rot[3*B.head+1]+=.19*Math.sin(p*4.64)*look;
},true);
addPose('byFire',false,(r,p,t,st)=>{
  MP.stoolWarm(r,0,t,st);
  // Keep the ankles above the soil on the longer-legged model.
  for(const side of ['L','R'])GG.Human.plant(r,side,[(side==='L'?1:-1)*.134,.085,.444],1);
  r.rot[3*B.head+1]-=.437;
  r.rot[3*B.chest+1]-=.262;
},true);
// Both feet under him before taking his weight off the log.
addPose('riseFromFire',false,(r,p,t,st)=>{
  MP.byFire(r,0,t,st);
  const b=beatWindow(p,.026,.298,.381,.863), lift=sst(.238,.889,p);
  const slide=sst(.14,.881,p);
  r.off[1]=lerp(r.off[1],-.007,lift);
  r.off[2]=.02*(1-slide)+.071*b;
  r.rot[B.chest*3]=lerp(r.rot[B.chest*3],.02,lift)+.182*b;
  r.rot[B.pelvis*3]=.08*(1-lift)+.124*b;
  r.rot[B.head*3]=-.06-.215*b+.066*lift;
  r.rot[B.chest*3+1]*=1-sst(.046,.535,p);
  r.rot[B.head*3+1]*=1-sst(.024,.26,p);
  for(const side of ['L','R']){
    const l=side==='L', sig=l?1:-1;
    const press=beatWindow(p,.006,.271,.472,.92);
    const U=(l?B.uArmL:B.uArmR)*3,F=(l?B.fArmL:B.fArmR)*3;
    for(let j=0;j<3;j++){
      r.rot[U+j]=lerp(r.rot[U+j],j===2?-.118*sig:.01,lift);
      r.rot[F+j]=lerp(r.rot[F+j],j?0:-.192,lift);
    }
    GG.Human.plant(r,side,[.134*sig,.085,.444*(1-slide)],sst(.008,.23,p));
    GG.Human.reach(r,side,'t'+side,[.156*sig,.636,.037],press,[1,-.1,-.82]);
    const hip=r.rot[3*B.pelvis]+r.rot[3*(l?B.thighL:B.thighR)];
    r.rot[3*(l?B.footL:B.footR)]=clamp(-(hip+r.rot[3*(l?B.shinL:B.shinR)]),-.524,.494);
  }
},true);

// Keep a closed eye in the last shot by the fire even with an expression still fading.
addPose('nightRest',false,(r,p,t,st)=>{
  GG.Motion.sleepPose(r,st,t);
  r.faceE=.08;
},true);
const grainPhases=[.71,.03,.32,.87,.48,.23,.61,.14,.95,.4,.78];
function fieldHands(i,t) {
  const q=(t/(6.8+(i*5%7)*.63)+grainPhases[i])%1;
  const tuck=beatWindow(q,.08,.25,.41,.57), turn=beatWindow(q,.52,.68,.77,.98);
  const pull=beatWindow(q,.24,.33,.38,.46);
  return {tuck,turn,pull};
}
addPose('wheatTie',false,(r,p,t,st)=>{
  const i=st.rowIndex||0, k=fieldHands(i,DR.work), side=i%2?1:-1;
  const start=DR.ph===2?sst(.2+i*.052,1.6+i*.052,DR.watch):0;
  const work=1-start, lean=k.tuck*work, glimpse=k.turn*work, bind=k.pull*work;
  const breath=Math.sin(t*1.41+i)*.008, sink=.018+lean*(i%3===1?.105:.064);
  r.off[1]=-sink; r.off[2]=-.05*lean; r.off[0]=.018*side*(1-lean);
  bset(r,B.pelvis,.04+.12*lean,-.025*side*lean,.016*side);
  bset(r,B.chest,.08+lean*.23+breath,.065*side*(1-lean)+.05*bind,-side*.025);
  bset(r,B.head,.21-.09*lean-.18*glimpse-.21*start+.014*Math.sin(t),side*(.14*glimpse-.03),side*.045);
  for(const sd of ['L','R']) {
    const sign=sd==='L'?1:-1;
    GG.Human.plant(r,sd,[.134*sign,.075,.057*sign*side],1);
    const x=sign*(.108-.034*lean+.058*bind+.105*start);
    const y=.999+sign*.04-.23*lean+.025*glimpse-.079*start+breath;
    handIK(r,sd,x,y,.297+.106*lean-.214*start+sign*.03*bind,1,[.8,-.84,-.52]);
  }
},true);
// Joseph follows the stalk with his eyes first, shifts back over his heels,
// gathers with both hands and stands up again before the following shot.
addPose('liftWheat',false,(r,p,t)=>{
  const low=beatWindow(p,.075,.445,.555,.896), reach=beatWindow(p,.16,.436,.754,.985);
  const chest=beatWindow(p,.035,.407,.525,.818), close=sst(.424,.576,p), lift=sst(.54,.825,p);
  r.off[1]=-.017-.481*low; r.off[2]=-.123*low; r.off[0]=-.018*low;
  bset(r,B.pelvis,.475*low,.025*low);
  bset(r,B.chest,.055+.747*chest,-.04*chest,-.03*chest);
  bset(r,B.head,.1+.32*beatWindow(p,0,.23,.65,1)-.48*chest,.05*low);
  for(const sd of ['L','R']){
    const sign=sd==='L'?1:-1;
    GG.Human.plant(r,sd,[sign*(.108+.039*low),.076,sign*.04*low],1,[sign*.19,0,1]);
    handIK(r,sd,sign*(.195-.098*close+.016*lift),.91-.677*low+.14*lift+sign*.017,
      .102+.324*reach-.071*lift,reach,[1,-.62,-.53]);
  }
},true);
addPose('cordTie',false,(r,p,t,st)=>{
  MP.liftWheat(r,p,t,st);
  const hold=beatWindow(p,.25,.44,.58,.765), pull=sst(.466,.565,p);
  for(const sd of ['L','R']){
    const s=sd==='L'?1:-1;
    handIK(r,sd,s*(.043+pull*.144),.34+.048*pull,.516+.052*s,hold,[1,-.64,-.2]);
  }
},true);
function fieldBundle(){
  return mk('handWheat',g=>GG.Botany.bundle(g,null,false,'both',true));
}
function wheatInHands(list,n,i,s,angle,fade) {
  const a=handW(n,'L'), b=handW(n,'R');
  if (!a || !b || fade<.01 || Math.hypot(a[0]-n.x,a[2]-n.z)>2) return;
  const h=(a[1]+b[1])*.5, k=(n.scale||1)*s*fade;
  list.push({mesh:fieldBundle(),m:mat('grain'+i,(a[0]+b[0])*.5+.057*Math.sin(n.face),h-.006,
    (a[2]+b[2])*.5+.057*Math.cos(n.face),n.face,.17,angle,k,k,k)});
}
function fieldProps(list) {
  const g=Gm();
  DREAM_BRO.forEach((id,i)=>{
    const n=g.npc(id);
    if(!n || n.act!=='wheatTie' || !n.vis || !n.near)return;
    const k=DR.ph===2?1-sst(.36+i*.052,1.32+i*.052,DR.watch):1;
    wheatInHands(list,n,i,1,i%2?.24:-.27,k);
  });
  const p=P_();
  if(p.act==='liftWheat')wheatInHands(list,p,11,1.45,1.28,beatWindow(p.actT/p.actDur,.425,.56,.8,.98));
}
function wheatWatch(dt) {
  DR.work+=dt;
  if(DR.ph!==2)return;
  DR.watch+=dt;
  DREAM_BRO.forEach((id,i)=>{
    const n=Gm().npc(id);
    if(!n || n.act!=='wheatTie')return;
    if(DR.watch>=1.97+i*.052)n.act='watchSheaf';
  });
}
addPose('watchSheaf',true,(r,p,t,st)=>{
  const i=st.rowIndex||0,br=Math.sin(t*1.47+i);
  bset(r,B.chest,.04+.01*br,.024*(i%3-1));
  bset(r,B.head,.02+.015*br+.08*DR.bow,.075*Math.sin(.68*t+i),.025*(i%3-1));
  const k=beatWindow(DR.watch,1.98+i*.19,3.18+i*.19,5.36+i*.4,6.85+i*.4);
  if(i%3!==1)handIK(r,'R',-.136,1.03,.174,k*.86);
});
// Departures belong to the shot clock. Skipping cannot queue walks into the next dream.
function partWays(father) {
  let sent=0;
  return t=>{
    while(sent<BRO.length && t>.12+sent*(father ? .146 : .18)){
      const i=sent++,id=BRO[i],n=Gm().npc(id);
      if(!n)continue;
      const dir=(n.x<TELL.x?-1:1);
      walkTo(id,n.x+dir*(father?2.1:4.6)+(i%3-1)*.63,TELL.z+(father?16:14)+i%4,1.28+(i%4)*.13);
    }
  };
}

// A palm in bind space faces the torso (-s X) and the fingers hang along -Y.
// Transform an upturned palm to the elbow's local frame after solving the reach.
function turnPalm(r,side,s,k) {
  if(k<.002)return;
  const H=GG.Human, f=H.frameOf(r,B['fArm'+side]).R, h=B['hand'+side];
  const local=[-s*f[3],-f[6],s*f[0], -s*f[4],-f[7],s*f[1], -s*f[5],-f[8],s*f[2]];
  const a=H.angles(local,0,0,0);
  bset(r,h,a[0]*k,a[1]*k,a[2]*k);
}
// At the hand-off both sets of wrists arrive below the hem. The father's
// fingers clear the fabric before the son draws it against his chest.
function exchange(r,giving,t) {
  const p=clamp((P_().cpose?.t||0)/6.6,0,1);
  const offer=sst(.08,.43,p), receive=sst(.215,.455,p), release=sst(.573,.805,p);
  const hold=giving?1-release:receive;
  const reach=giving?offer*(1-release):receive*(1-sst(.615,.9,p));
  const nod=beatWindow(p,giving?.08:.17,.39,.67,.9);
  const br=.005*Math.sin(t*1.77)*(1-reach);
  bset(r,B.chest,.048+br+reach*.165,0,0);
  bset(r,B.head,.012+nod*.184+(giving?0:.22*release)+br);
  const k=giving ? 1-sst(.6,.79,p) : sst(.259,.45,p);
  for(const side of ['L','R']) {
    const sign=side==='L'?1:-1;
    const z=giving ? .252+.171*reach : .245+.18*reach;
    const y=giving ? .99+.126*reach : 1.01+.046*reach+.063*sst(.65,.93,p);
    handIK(r,side,sign*(giving?.169:.103),y+br,z,hold,[.59,-.95,-.57]);
    turnPalm(r,side,sign,k);
  }
}
addPose('giveCoat',true,(r,p,t)=>exchange(r,true,t));
addPose('takeCoat',true,(r,p,t)=>exchange(r,false,t));
// Start at the last frame of the hand-off. Feel the borders by the chest,
// look down at the new garment and let the hands fall one after the other.
addPose('wearCoat',true,(r,p,t)=>{
  const br=.005*Math.sin(t*1.77);
  bset(r,B.chest,.048+br-.039*sst(.16,.874,p),-.075*beatWindow(p,.22,.42,.63,.925));
  bset(r,B.head,.012+.22*(1-sst(.52,.927,p))+br,.115*beatWindow(p,.18,.367,.61,.832));
  for(const side of ['L','R']){
    const sign=side==='L'?1:-1;
    const a=sign>0?.051:0,brush=sst(a,.404+a,p),release=sst(.433+a,.884+a,p);
    handIK(r,side,sign*(.103+.074*brush),1.073+br+.116*brush-.171*release,
       .245-.106*brush,1-release,[.59,-.95,-.57]);
    turnPalm(r,side,sign,1-sst(.04+a,.365+a,p));
  }
});
const clothCenter=n=>{
  const a=handW(n,'L'),b=handW(n,'R');
  return a && b && [(a[0]+b[0])*.5,(a[1]+b[1])*.5,(a[2]+b[2])*.5];
};
function foldedTunic(g){
  const colors=[0x982f3b,0xbd4050,0x424d88,0x507eb4,0xd6a45c,0x745986,0xb53744,0x4e7398,0x923641];
  const curve=(v,e)=>Math.sign(v)*Math.pow(Math.abs(v),e);
  // Three continuous folds. The outer edges yield beyond the points of support.
  function fold(u,v,layer,lift=0) {
    const q=2*u-1,a=v*2*Math.PI,edge=sst(.86,1,Math.abs(q)),b=curve(Math.sin(a),.27);
    const z=(.216-.014*edge+layer*.004)*b+.006*Math.sin(4*q+layer)+.008*(1-layer);
    const x=.127*q+.004*Math.sin(18*z+layer)+.006*(layer-1)-.003*b;
    const y=.022+.037*layer-.013*Math.pow(q,4)-.035*Math.pow(b,4)
        +(.0215-.016*edge)*curve(Math.cos(a),.64)+.0028*Math.sin(17*q+7*z+layer)+lift;
    return [x,y,z];
  }
  for(let layer=0;layer<3;layer++){
    for(let j=0;j<colors.length;j++){
      g.surf((u,v)=>fold((j+u)/9,v,layer),5,24,{c:colors[j],j:.009,soft:.72});
    }
    for(const side of [0,1])g.surf((u,v)=>{
      const p=fold(side,u,layer), q=fold(side,.5-u,layer);
      return [p[0]+(side-.5)*.006*Math.sin(v*Math.PI),lerp(p[1],q[1],v),p[2]];
    },24,3,{c:colors[side*8],ds:true,soft:1});
  }
  for(const side of [1,-1]){
    for(const v0 of [.048,.063])g.surf((u,v)=>fold(u,side*(v0+.007*v),2,.0016),44,1,{c:0xe6b674,soft:1,ds:true});
    // Short, individually curved tassels leave a broken silhouette.
    for(let j=0;j<19;j++){
      const p=fold((j+.5)/19,.25*side,2);
      const length=.028+.012*Math.sin(j*1.7)**2;
      g.surf((u,v)=>[p[0]+.004*v*Math.sin(j*4)+(.0033-.001*v)*Math.cos(2*Math.PI*u),
        p[1]-length*v,p[2]+side*(.002+.009*Math.sin(v*2))+.003*Math.sin(2*Math.PI*u)],
      5,4,{c:j%3?0xc7924f:0xe8c989,soft:1,flip:true});
    }
  }
}
function coatProp(list,P) {
  const a=clothCenter(Gm().npc('jacob')), b=clothCenter(P);
  if(!a || !b)return;
  const p=P.cpose.t/6.6, k=sst(.46,.57,p);
  const off=lerp(-.105,.119,k);
  list.push({mesh:mk('foldedTunic',foldedTunic),
    m:mat('foldedTunic',lerp(a[0],b[0],k)+Math.sin(P.face)*off,lerp(a[1],b[1],k)+.022,
    lerp(a[2],b[2],k)+Math.cos(P.face)*off,P.face+Math.PI*.5, .037*(1-2*k),.01*Math.sin(p*6.28))});
}
function restProp(list,P) {
  const matRoll=mk('fireRest',g=>{
    g.box(1.18,.028,2.06,{at:[0,.012,.046],c:0x8c473d});
    for(let i=-22;i<=22;i++){
      const z=i*.045+.046, d=Math.abs(i);
      const c=d===20||d===15||d===17 ? 0xe5ba70 : d>16 ? 0x4b4760 : i%3 ? 0xb56643 : 0xa5553a;
      g.box(1.19,.017,.043,{at:[0,.026,z],c});
    }
    for(const sign of [-1,1]){
      for(let i=-15;i<=15;i++)g.cyl(.008,.009,.103,4,{at:[i*.038,.023,sign*1.065+.046],rx:Math.PI/2, c:0xe6c797});
      for(let i=-6;i<=6;i++)g.box(.064,.009,.064,{at:[sign*.496,.036,i*.105+.047],ry:.785,c:i%2?0x653433:0xffcf85});
    }
    g.sph(.27,16,8,{at:[-.026,.067,-.501],s:[1.35,.27,.725],c:0xd6ad74});
    for(const sign of [-1,1])g.cyl(.103,.101,.027,12,{at:[sign*.246,.069,-.501],s:[1,1,.53],rz:Math.PI/2,c:0x966546});
  });
  list.push({mesh:matRoll,m:mat('fireRest',P.x,P.y+.002,P.z,P.face)});
}
// Negative space down the middle keeps the father and son visible in the reverse.
const byCoat=[[-3.3,8.56],[-1.7,7.65],[-.71,8.24],[1.64,8.29],[2.56,7.82],
  [-3.94,7.68],[-2.32,9.06],[2.36,9.33],[3.68,8.18],[3.2,9.04]];
const byStory=[[-2.11,1.96],[-1.49,2.81],[-.45,3.1],[.5,2.91],[1.73,2.66],
  [-3.04,2.43],[-1.12,4.53],[2.27,3.98],[2.66,1.49],[-2.27,3.71]];
function watchFamily(x,z,spots) {
  BRO.forEach((id,i)=>{
    const [a,b]=spots[i], turn=Math.atan2(-a,-b)+.21*Math.sin(i*1.68);
    const n=place(id,x+a,z+b,turn,{vis:true});
    if(n)n.noTagNow=true;
  });
}
function exchangeLooks(a,b,delay,dur) {
  let got=0;
  return t=>{
    if(t>delay && got===0){got++;GG.Gaze?.at(Gm().npc(a),Gm().npc(b),dur);}
    if(t>delay+.53 && got===1){got++;GG.Gaze?.at(Gm().npc(b),Gm().npc(a),dur*.68);}
  };
}
// Preserve the player's approach direction. The sheaf comes up between
// Joseph and the camera, whichever side of it he chose to bind from.
function standBack(P,x,z) {
  const dx=P.x-x,dz=P.z-z,d=Math.hypot(dx,dz);
  const a=d>.035?Math.atan2(dx,dz):P.face+Math.PI;
  const ux=Math.sin(a),uz=Math.cos(a),step=clamp(1.946-d,0,1.438);
  const compose=(side,up,depth)=>[x+uz*side+ux*depth,hAt(x,z)+up,z-ux*side+uz*depth];
  return {compose,stop:d+step,begin(){
    P.act=null;P.magnet=null;P.face=a+Math.PI;
    DR.pace=step;
    if(step>.049)cpose('sheafBack',2.3,false);
  },tick(t){
    if(step<=.049)return;
    const k=sst(.14,.895,t/2.3);
    P.x=x+dx+step*k*ux;P.z=z+dz+step*k*uz;
    P.y=P.airTop=hAt(P.x,P.z);
  }};
}
addPose('sheafBack',false,(r,p,t)=>{
  const d=DR.pace||0, travel=sst(.14,.895,p);
  const k=beatWindow(p,.07,.33,.738,.998);
  const shift=Math.sin((p-.05)*Math.PI*3.32)*k;
  r.off[0]=.046*shift;
  r.off[1]=-.019-.047*k-.011*shift;
  bset(r,B.pelvis,-.073*k,.056*shift,.027*shift);
  bset(r,B.chest,.052+.023*k,-.093*shift,-.026*shift);
  bset(r,B.head,.12-.439*sst(.277,.89,p),.083*shift);
  for(const side of ['L','R']){
    const sign=side==='L'?1:-1;
    // Three backward steps and a small closing step. The supporting foot
    // stays on one point on the ground during the opposite leg's swing.
    const a=side==='L'?sst(.123,.326,p):sst(.318,.535,p);
    const b=side==='L'?sst(.528,.738,p):sst(.728,.94,p);
    const pos=side==='L'?.293*a+.707*b:.68*a+.32*b;
    const lift=(a*(1-a)+b*(1-b))*4;
    const z=clamp((travel-pos)*d,-.323,.323);
    GG.Human.plant(r,side,[sign*(.112+.02*k),.079+.105*lift,z],1,[sign*.123,0,1]);
    bset(r,side==='L'?B.uArmL:B.uArmR,-.102-.21*k+z*.6,0,-sign*(.162+.168*k));
    bset(r,side==='L'?B.fArmL:B.fArmR,-.168-.238*k);
  }
},true);
// A shot can inherit the player's speed, or start after a moment's
// hesitation. The last stride shortens as the actor reaches the mark.
function followThrough(P,x,z,start,duration,endFace,moving=false) {
  const ox=P.x,oz=P.z,dx=x-ox,dz=z-oz,d=Math.hypot(dx,dz);
  const heading=d>.091?Math.atan2(dx,dz):endFace;
  const first=P.face, startSpeed=moving?Math.min(1.67,(P.spd||0)*duration/Math.max(.01,d)):0;
  const turn=(a,b,t)=>a+Math.atan2(Math.sin(b-a),Math.cos(b-a))*t;
  return t=>{
    if(t<start)return;
    const k=clamp((t-start)/duration,0,1);
    const u=k*k*(3-2*k)+startSpeed*k*(1-k)*(1-k);
    P.x=ox+dx*u;P.z=oz+dz*u;P.y=P.airTop=hAt(P.x,P.z);
    P.spd=P.travelSpeed=Math.max(0,(6*k*(1-k)+startSpeed*(1-4*k+3*k*k))*d/duration);
    P.face=turn(turn(first,heading,sst(Math.min(.02,start),start+.311,t)),endFace,sst(.753,1,k));
  };
}

// 창 41. The left palm finds the edge first. Grip the carved handle with
// the right hand, dip, let the excess run off, and return it to the lip.
function waterBeat(t) {
  return {
    brace:beatWindow(t,.02,1.04,4.91,5.99),
    grip:beatWindow(t,.48,1.257,5.121,5.897),
    lift:beatWindow(t,1.31,1.868,4.382,5.082),
    out:beatWindow(t,1.599,2.551,3.49,4.761),
    dip:beatWindow(t,2.019,2.767,3.102,3.918),
    full:beatWindow(t,2.886,3.194,5.019,5.152),
    glance:sst(5.24,6.34,t)
  };
}
addPose('drawBasin',false,(r,p,t)=>{
  const q=waterBeat(p*6.5),k=q.brace,d=q.dip,u=q.grip,w=q.lift,b=q.out;
  const lean=.141*k+.335*d+.117*b;
  r.off[1]=-.021-.109*k-.029*d;
  r.off[2]=.015*k+.029*d;
  bset(r,B.pelvis,lean*.49,.068*k);
  bset(r,B.chest,.047+lean*.62+.012*Math.sin(t*2.61),.024*k+.159*q.glance,.055*b);
  bset(r,B.head,.067+.268*k-.129*d,-.076*u+.375*q.glance,.035*b);
  for(const side of ['L','R']){
    const sign=side==='L'?1:-1;
    GG.Human.plant(r,side,[sign*.142,.079,sign*.102*(k+.17)],1,[sign*.19,0,1]);
  }
  handIK(r,'L',.181,.978,.41,k,[1,-.6,-.46]);
  handIK(r,'R',-.12+.062*b,.993+.17*w-.163*d,.338+.268*b+.046*w,u,[.8,-.61,-.375]);
  r.rot[3*B.handR]=-.168*u+.302*d;
  r.rot[3*B.handL]=-.754*k;
  r.rot[3*B.handL+2]=-.333*k;
},true);
function basinTools(list,P) {
  const t=P.cpose.t,q=waterBeat(t),h=handW(P,'R');
  if(!h)return;
  const [x,z]=SPOTS.basin,y=hAt(x,z);
  const k=sst(1.17,1.36,t)*(1-sst(4.972,5.195,t));
  const hx=lerp(x+1.227,h[0]-.066,k),hy=lerp(y+.962,h[1]-.022,k),hz=lerp(z-.124,h[2],k);
  const pitch=q.dip*.684;
  const cupX=hx-.337*Math.cos(pitch),cupY=hy-.337*Math.sin(pitch);
  const scoop=mk('basinScoop',g=>{
    g.cyl(.016,.011,.379,10,{at:[0,.002,.113],rx:Math.PI*.5,c:0x98633c,b:-1});
    g.lathe([[.008,-.082],[.047,-.078],[.096,-.047],[.117,-.003],[.116,.03],
      [.107,.031],[.099,.002],[.079,-.033],[.029,-.055],[.002,-.056]],30,{at:[0,0,.337],c:0xaa7847,j:.013});
    for(const a of [-.019,0,.019])g.cyl(.018,.018,.01,12,{at:[0,.003,.169+a],rx:Math.PI*.5,c:0x5e3d2a});
  });
  list.push({mesh:scoop,m:mat('basinScoop',hx,hy,hz,-Math.PI/2,pitch)});
  if(q.full>.026&&q.dip<.515)list.push({mesh:mk('basinSip',g=>g.sph(.1,18,5,{s:[1,.054,1],c:0x7ab0b3})),
    m:mat('basinSip',cupX,cupY+.009*q.full,hz,0,0,0,q.full,1,q.full),shadow:false});
  if(t>3.47&&t<4.475){
    const drop=mk('basinDrop',g=>g.sph(.011,7,4,{s:[1,1.66,1],c:0xc6e0da}));
    for(let i=0;i<5;i++){
      const a=(t-3.47-i*.149)*3.71;
      if(a>0&&a<1)list.push({mesh:drop,m:mat('basinDrop'+i,cupX-.065,
          lerp(cupY-.052,y+.794,a*a),hz-.026+.014*i),shadow:false});
    }
  }
  for(let i=0;i<3;i++){
    const u=(t-2.529-i*.473)/1.46;
    if(u<=0||u>=1)continue;
    const r=.08+.539*u;
    // Ripples spread into the basin. Short arcs stay inside the curved lip.
    list.push({mesh:mk('basinRipple',g=>{
      g.surf((a,b)=>[-Math.cos((a-.5)*2.28)*(1-.027*b),0,Math.sin((a-.5)*2.28)*(1-.027*b)],18,1,{c:0x8fbcbc,two:true});
    }),m:mat('basinR'+i,x+.587,y+.788,z-.054,0,0,0,r,1,r),shadow:false});
  }
}

// 창 46. Two offset shoulders, four distinct wrist targets. The hands
// arrive after the feet slow. An extended reading just lengthens the hold.
function embrace(r,t,elder) {
  const beat=RT.meeting;
  if(!beat)return;
  const {open,close}=beat, tilt=close*.105, breath=Math.sin(t*1.56)*.014*close;
  const settle=close*(elder?1.25:1), head=elder?.054:.116;
  bset(r,B.chest,.044*open+.201*settle+breath,-tilt*.30,tilt*.53);
  bset(r,B.head,(head+.033*Math.sin(2*t))*close+breath,-.139*close,.12*settle);
  r.faceE=1-.965*close;
  // On each side the outside palm folds behind the shoulder, the
  // inside one stays lower. Keep elbows clear of both rib cages.
  handIK(r,'L',.55-.39*close,1.322+.093*close+breath,.185+.249*close,open,[1,.544,-.08]);
  handIK(r,'R',-.467+.433*close,1.153+breath,.209+.217*close,open,[1,-.723,.106]);
  bset(r,B.handL,.33*close,.218*close,-.84*close);
  bset(r,B.handR,.514*close,-.321*close,.709*close);
}
addPose('receiveFather',true,(r,p,t)=>embrace(r,t,false));
addPose('receiveSon',true,(r,p,t)=>embrace(r,t,true));
function reunionSteps(G,x,z) {
  const P=G.P, father=()=>G.npc('jacob');
  let step, held=false;
  const release=()=>{
    const j=father();
    if(j&&j.act==='receiveSon'){j.act=null;j.atWork=false;}
    if(P.cpose?.k==='receiveFather')cpose(null);
    RT.meeting=null;held=false;
  };
  const ready=()=>{
    if(held)return;
    const j=father();
    if(j){j.emote=null;j.atWork=true;j.act='receiveSon';}
    cpose('receiveFather',0,true);
    RT.meeting={open:0,close:0};held=true;
  };
  return {
    start(){step=followThrough(P,x-.086,z+5.53,.013,3.18,0);},
    run(t){
      step(t);
      if(t<2.245)return;
      ready();
      const j=father(),k=sst(2.345,3.168,t);
      if(j){
        j.x=x+.086*k;j.z=z+6-.165*k;j.y=hAt(j.x,j.z);
        if(j.col){j.col.x=j.x;j.col.z=j.z;}
      }
      RT.meeting.open=sst(2.26,3.103,t);
      RT.meeting.close=sst(2.857,3.27,t);
    },
    hold(){ready();RT.meeting.open=RT.meeting.close=1;},
    apart(t){
      if(!held)return;
      const a=clamp((t-.214)/1.266,0,1);
      RT.meeting.close=1-sst(0,.721,t);
      RT.meeting.open=1-sst(.304,1.245,t);
      P.z=z+5.53-.552*sst(0,1,a);
      P.y=P.airTop=hAt(P.x,P.z); P.face=.18*sst(.362,1.45,t);
      P.spd=P.travelSpeed=.552/1.266*6*a*(1-a);
      if(t>1.5)release();
    },
    turn(){release();step=followThrough(P,x+1.2,z+4.4,.258,1.864,-.3);},
    walk:t=>step(t), release
  };
}

// A line of movement can cross several camera cuts. Keep the derivatives
// on both sides of each mark equal, including a turn through a doorway.
// Rows hold time, x, z, and the two components of velocity in m/s.
function actorPath(n,marks,face){
  if(!n)return ()=>{};
  const hero=n===P_();
  return elapsed=>{
    let i=1;
    while(i<marks.length-1&&marks[i][0]<elapsed)i++;
    const a=marks[i-1],b=marks[i],d=b[0]-a[0],k=clamp((elapsed-a[0])/d,0,1);
    const u=k*k*(3-2*k),v=k*(1-k)*(1-k)*d,w=k*k*(k-1)*d;
    const speed=6*k*(1-k)/d,s=(1-k)*(1-3*k),t=k*(3*k-2);
    const dx=b[1]-a[1],dz=b[2]-a[2];
    n.x=a[1]+u*dx+v*a[3]+w*b[3];n.z=a[2]+u*dz+v*a[4]+w*b[4];
    const vx=dx*speed+s*a[3]+t*b[3],vz=dz*speed+s*a[4]+t*b[4];
    const m=Math.hypot(vx,vz);
    n.y=hAt(n.x,n.z);
    if(face)n.face=face(elapsed);
    else if(m>.016)n.face=Math.atan2(vx,vz);
    if(hero){n.airTop=n.y;n.spd=n.travelSpeed=m;}
    else {
      n.cineSpeed=m;n.homeFace=n.face;
      if(n.col){n.col.x=n.x;n.col.z=n.z;}
    }
  };
}

// 창 39. Papyrus, a red tally line, a little bowl of ink, a reed pen.
function tableScroll(g,M){
  const paper=0xe5cf9b, reed=0x95603a;
  g.box(.552,.008,.29,{m:M,at:[0,.852,.194],c:paper});
  for(const side of [-1,1]){
    const x=side*.275;
    g.cyl(.01,.01,.352,12,{m:M,at:[x,.88,.194],rx:Math.PI*.5,c:reed});
    g.cyl(.03,.03,.298,20,{m:M,at:[x,.88,.194],rx:Math.PI*.5,c:paper});
    for(const s of [-1,1])g.cyl(.02,.019,.008,12,{m:M,at:[x,.88,.194+s*.15],rx:Math.PI*.5,c:0xbc955e});
  }
  for(let col=0;col<7;col++){
    const x=-.224+col*.067;
    g.box(.002,.001,.224,{m:M,at:[x,.857,.19],c:0xac5933});
    for(let row=0;row<7;row++){
      const z=.095+row*.03;
      if(col>4&&row>2)break;
      g.box(.012+((col+3)*row%4)*.004,.001,.006,{m:M,at:[x+.029,.857,z],c:0x493124});
      if((row+col)%3)g.box(.006,.001,.008,{m:M,at:[x+.05,.857,z+.003],c:0x493124});
    }
  }
  g.lathe([[.021,0],[.043,.016],[.031,.049],[.03,.062],[.021,.062],[.02,.046],[.003,.046]],20,
    {m:M,at:[.395,.842,.24],c:0x47342b});
}
function writeLedger(r,p,t){
  const x=.114-.029*Math.sin(t*1.211),stroke=Math.sin(t*6.37);
  bset(r,B.pelvis,.133);bset(r,B.chest,.337+.009*Math.sin(2*t));bset(r,B.head,.38,.028*stroke);
  handIK(r,'L',.179,.894,.288,1,[1,-.34,-.7]);
  handIK(r,'R',-x,.953+.012*Math.abs(stroke),.357+stroke*.029,1,[1,-.51,-.7]);
  bset(r,B.handL,-.615,0,-.33);
  bset(r,B.handR,.15,-.151,.203);
}
function reedPen(list,P){
  const h=handW(P,'R');if(!h)return;
  const y=hAt(-22,40.4)+.86;
  const l=Math.max(.087,h[1]-y-.01);
  list.push({mesh:mk('reedPen',g=>{
    g.cyl(.005,.008,.209,9,{at:[0,.112,0],c:0xb68843});
    g.cyl(.008,.001,.022,9,{at:[0,.011,0],c:0x3d2b27});
    g.cyl(.009,.008,.023,9,{at:[0,.177,0],c:0x713322});
  }),m:mat('reedPen',h[0]-.018,y,h[2]-.064,.84,.526,0,1,l/.089,1)});
}

// 창 37. His heel slips, the right knee goes down and the left hand takes
// weight. Play back up from the same footholds when the two brothers move in.
function struggle(r,low,t) {
  const k=sst(0,.93,low);
  const shift=sst(.03,.76,low), breathe=.011*Math.sin(2.77*t);
  r.off[1]=-.471*k-.022;
  r.off[0]=.068*shift;
  r.off[2]=-.079*shift;
  bset(r,B.pelvis,.18*k,.08*k,-.086*k);
  bset(r,B.chest,.229*k+breathe,.235*shift,.121*shift);
  bset(r,B.head,.117*k-.046*(1-k),-.37*k,-.095*k);
  for(const side of ['L','R']){
    const l=side==='L',sg=l?1:-1;
    const ease=sst(.032,l?.61:.901,low);
    const x=sg*(.147+.062*ease), y=l?.083+.026*Math.sin(Math.PI*ease):.097+.068*ease;
    const z=l?.264*ease:-.559*ease;
    GG.Human.plant(r,side,[x,y,z],1,[sg*.166,-.074,1]);
    const hip=r.rot[B.pelvis*3]+r.rot[(l?B.thighL:B.thighR)*3];
    const ankle=-(hip+r.rot[(l?B.shinL:B.shinR)*3]);
    bset(r,l?B.footL:B.footR,clamp(ankle+(l?0:1.048*ease),-1.316,.614));
  }
  // The nearer hand supports the bent knee, not the empty air above it.
  handIK(r,'L',.215+.061*(1-k),.978-.398*shift,.114+.224*shift,1,[1,-.36,-.78]);
  handIK(r,'R',-.156-.041*k,1.084-.234*k,.268+.018*shift,1,[1,-.62,-.39]);
  r.faceE=.61+.19*Math.sin(2.77*t);
}
addPose('seized',false,(r,p,t,st)=>struggle(r,p,t,st),true);
addPose('onHisFeet',false,(r,p,t,st)=>struggle(r,1-p,t,st),true);
function beside(r,side,t) {
  const l=side==='L',s=l?1:-1;
  bset(r,B.head,.212,s*.586,-s*.064);
  bset(r,B.chest,.058,s*.164,0);
  handIK(r,side,s*.353,1.18+Math.sin(t*4.1)*.009,.056,1,[1,-.819,-.377]);
}
addPose('leadLeft',true,(r,p,t)=>beside(r,'L',t));
addPose('leadRight',true,(r,p,t)=>beside(r,'R',t));
const turnBy=(a,b,k)=>a+Math.atan2(Math.sin(b-a),Math.cos(b-a))*k;
function dothanSteps(G,px,pz,face) {
  const P=G.P,ax=px-PIT.x,az=pz-PIT.z,d=Math.hypot(ax,az)||1;
  const ux=ax/d,uz=az/d,sx=-uz,sz=ux,angle=Math.atan2(-ux,-uz);
  const length=Math.max(.25,d-PIT.r-1),duration=Math.max(3.78,length/1.721);
  const x1=px-ux*length,z1=pz-uz*length,crew=['simeon','levi'];
  const sign=i=>i?-1:1;
  const grab=[];
  const toMark=followThrough(P,px,pz,0,Math.min(4,Math.max(.56,Math.hypot(P.x-px,P.z-pz)/1.88)),face,true);
  let step,from=face;
  function atSide(i) {
    const s=sign(i);
    return [px+s*sx*.555+ux*.054,pz+s*sz*.555+uz*.054];
  }
  return {
    duration,approach:toMark,
    seize(){
      crew.forEach((id,i)=>{
        const n=G.npc(id);
        if(!n)return;
        n.act=i?'catchL':'catchR';
        n.walk=null;n.atWork=true;
        const q=face+sign(i)*1.219;
        const x=px+Math.sin(q)*.635,z=pz+Math.cos(q)*.635;
        const a=n.face,delta=Math.atan2(Math.sin(q+Math.PI-a),Math.cos(q+Math.PI-a));
        grab.push(actorPath(n,[[0,n.x,n.z,0,0],[.691,x,z,0,0]],t=>a+delta*sst(.018,.662,t)));
      });
    },
    closeIn(t){grab.forEach(f=>f(t));},
    freeArms(){
      crew.forEach(id=>{const n=G.npc(id);if(n){n.act=null;n.atWork=false;n.cineSpeed=0;}});
    },
    /* they pull him up and round toward the pit: his whole body comes round with them (he used to face the other way from one picture to the next) */
    face(t){P.face=turnBy(from,angle,sst(.62,2.34,t));},
    rise(){
      from=P.face;cpose('onHisFeet',2.023,true);
      crew.forEach((id,i)=>{
        const q=atSide(i);
        walkTo(id,q[0],q[1],1.2,n=>{n.face=n.homeFace=angle;});
      });
    },
    start(){
      step=followThrough(P,x1,z1,0,duration,angle);
      cpose('bound',0,true);
      crew.forEach((id,i)=>{
        const q=atSide(i);
        const n=place(id,q[0],q[1],angle,{act:i?'leadLeft':'leadRight'});
        if(n)n.atWork=true;
      });
      ['judah','dan','gad'].forEach((id,i)=>{
        const a = Math.atan2(uz,ux)+1.04+i*.5;
        place(id,PIT.x+Math.cos(a)*(PIT.r+2.4),PIT.z+Math.sin(a)*(PIT.r+2.4),Math.atan2(-Math.cos(a),-Math.sin(a)));
      });
    },
    lead(t){
      step(t);
      crew.forEach((id,i)=>{
        const n=G.npc(id),k=sign(i)*.555;
        if(!n)return;
        n.x=P.x+k*sx+ux*.054;n.z=P.z+k*sz+uz*.054;n.y=hAt(n.x,n.z);
        n.face=n.homeFace=angle;n.cineSpeed=P.spd;
        if(n.col){n.col.x=n.x;n.col.z=n.z;}
      });
    },
    cam(){
      const a=sst(.04,.934,GG.Cine.t/duration);
      const w=3.83-1.176*a,z=2.551-.423*a;
      return [P.x+sx*w-ux*z,P.y+1.63-.361*a,P.z+sz*w-uz*z];
    },
    clear(){
      crew.forEach(id=>{const n=G.npc(id);if(n){n.atWork=false;n.cineSpeed=0;n.act=null;}});
      P.spd=P.travelSpeed=0;
    }
  };
}

// The same first effort as the opening. After sitting up, tuck a foot
// underneath, press down on the forward knee and find a standing balance.
addPose('pitStand',false,(r,p,t)=>{
  pitSeat(r,Math.min(1,p/.449),t,0);
  if(p<=.449)return;
  const sit=sst(.449,.507,p),lift=sst(.598,.924,p),push=beatWindow(p,.465,.681,.708,.912);
  const h=r.def[B.pelvis][3];
  r.off[1]=lerp(r.off[1],-.012,lift)+.132*push;
  r.off[2]=.168*push;
  bset(r,B.pelvis,lerp(r.rot[3*B.pelvis],.03,lift)+.321*push);
  bset(r,B.chest,.497*(1-lift)+.076*push);
  bset(r,B.head,.164-.14*lift-.292*push);
  for(const side of ['L','R']){
    const l=side==='L',s=l?1:-1;
    const tuck=sst(l?.513:.578,l?.731:.91,p);
    const height=r.off[1]+h;
    GG.Human.plant(r,side,[.133*s,.091+.051*Math.sin(Math.PI*tuck),lerp(l?.476:.535,l?-.12:.14,tuck)],sit,[.114*s,0,1]);
    const th=3*(l?B.thighL:B.thighR),sh=3*(l?B.shinL:B.shinR);
    bset(r,l?B.footL:B.footR,sit*clamp(-(r.rot[3*B.pelvis]+r.rot[th]+r.rot[sh]),-.64,.52));
    handIK(r,side,s*(.154+.05*push),height+.144-.087*lift,.412-.327*lift-.073*push,sit,[1,-.35,-.706]);
  }
},true);

// 창 45. Benjamin is in the second row, behind the gap between his brothers.
// The standing beat and the approach are part of the scene.
function brotherSteps(G,x,z){
  const P=G.P;
  let b,step,approach;
  const rise=()=>{
    b=G.npc('benjamin2');
    if(!b)return;
    b.atWork=true;b.walk=b.act=b.emote=null;
    approach=actorPath(b,[[0,b.x,b.z,0,0],[1.215,b.x,b.z,0,0],
      [2.605,x+1.654,z+3.923,-.528,-1.695],[4.1,x+.489,z+1.167,-.741,-1.318],
      [5.022,x+.086,z+.51,0,0]],
      t=>Math.PI+.395*sst(.68,1.742,t)*(1-sst(4.035,4.937,t)));
    step=actorPath(P,[[0,x,z,0,0],[3.902,x,z,0,0],[5.022,x-.086,z+.205,0,0]],
       t=>.311*sst(.25,1.103,t)*(1-sst(3.661,4.943,t)));
    RT.meeting={open:0,close:0};
  };
  const meet=t=>{
    if(!b)return;
    step(t);approach(t);
    if(t>3.775&&!b.act){
      b.act='receiveSon';cpose('receiveFather',0,true);
    }
    RT.meeting.open=sst(3.823,4.717,t);
    RT.meeting.close=sst(4.455,5.24,t);
  };
  return {rise,meet,done(){
    if(b){b.atWork=false;b.cineSpeed=0;b.act=null;}
    P.spd=P.travelSpeed=0;RT.meeting=null;
  }};
}

// At the cistern, a rope passes over the lip. Lift the body clear of the
// collar before taking the last step out. The fixed end and the hand end
// use the same points as the actor animation.
addPose('ropeRise',false,(r,p,t)=>{
  const q=RT.haul;if(!q)return;
  const climb=q.strain, grip=q.grip, push=q.step;
  bset(r,B.pelvis,-.164*climb,0,.022*climb*Math.sin(t*4.42));
  bset(r,B.chest,.173*climb+.3*push,.116*climb,.064*push);
  bset(r,B.head,-.317*climb+.071*Math.sin(t*2.94),-.099*grip);
  const s=.011*Math.sin(t*4.414)*climb;
  for(const side of ['L','R']){
    const l=side==='L',sig=l?1:-1;
    const lift=climb*(.172+.117*Math.sin(t*4.42)*sig);
    const foot=l?.533*push:0;
    const u=l?B.thighL:B.thighR,d=l?B.shinL:B.shinR;
    bset(r,u,-lift*2.724-.15*climb-foot*.824,0,.106*sig*climb);
    bset(r,d,lift*2.96+foot*1.152);
    bset(r,l?B.footL:B.footR,.314*climb-.155*push);
    handIK(r,side,sig*.036,(l?1.422:1.261)+s+.121*climb-.251*push,.417-.033*climb,grip,[1,-.72,-.11]);
  }
},true);
addPose('hauler',true,(r,p,t)=>{
  const k=RT.haul?.strain||0,w=Math.sin(t*4.42)*.027*k;
  bset(r,B.pelvis,.136,.02,-.105);
  bset(r,B.chest,.19-.213*k+w,.133,0);
  bset(r,B.head,.258+.145*k,.054,0);
  handIK(r,'L',.076,1.136-w,.377-.117*k+w,1);
  handIK(r,'R',-.077,1.051+w,.292-.103*k+w,1);
});
function hoistLine(list,P){
  const q=RT.haul,n=Gm().npc('midian');
  const h=handW(P,'L'),l=handW(P,'R'),a=handW(n,'L');
  if(!q||!h||!l||!a||q.loose>=1)return;
  const x=PIT.x+2.441,z=PIT.z+.307,y=PIT.rim+.191;
  const end=[lerp(x,h[0],q.grip),lerp(P.y+1.183,h[1],q.grip),lerp(z,h[2],q.grip)];
  const taut=sst(y-.382,y+.121,end[1]);
  const bend=[lerp(x,(end[0]+a[0])*.5,taut),lerp(y,(end[1]+a[1])*.5,taut)-.064*taut,lerp(z,(end[2]+a[2])*.5,taut)];
  const b=q.loose;for(let i=0;i<3;i++){end[i]=lerp(end[i],a[i],b);bend[i]=lerp(bend[i],a[i],b);}
  ropeSeg(list,'liftA',a,bend);ropeSeg(list,'liftB',bend,end);
  if(!b&&q.grip>.997)ropeSeg(list,'liftC',end,l);
}
function soldSteps(S,G,top,car){
  const P=G.P,x=PIT.x,z=PIT.z,y=PIT.rim;
  let walk,away,procession,clock;
  const release=()=>{
    const n=G.npc('midian');
    if(n&&n.act==='hauler'){n.atWork=false;n.act=null;}
    RT.haul=null;
  };
  const setPace=t=>{
    const d=GG.Cine.T-clock;
    if(d>=1.277&&P.cpose?.k==='riseBound')cpose('bound',0,true);
    away(d);procession.forEach(f=>f(d));
  };
  return {
    prepare(){
      walk=followThrough(P,x+1.773,z+.298,.149,2.37,Math.PI*.503);
    },
    under(t){
      walk(t);
      P.y=P.airTop=PIT.floor+.043;
    },
    draw(){
      S.q.inPit=0;
      const n=place('midian',x+3.722,z-.414,-1.13,{vis:true,act:'hauler'});
      if(n)n.atWork=true;
      RT.haul={strain:0,grip:0,step:0,loose:0};
      cpose('ropeRise',0,true);
    },
    raise(t){
      const pull=sst(.67,4.975,t), roll=sst(4.414,5.842,t);
      const step=sst(5.061,6.832,t), q=RT.haul;
      q.grip=sst(.035,.639,t);q.strain=beatWindow(t,.63,1.382,4.56,5.616);
      q.step=beatWindow(t,4.256,4.891,5.322,5.862);
      q.loose=sst(5.023,5.866,t);
      const side=.16*roll;
      P.x=lerp(x+1.773,x+2.689,roll)+1.911*step;
      P.z=z+.298+side+.742*step;
      P.y=P.airTop=lerp(PIT.floor+.043,y+.345,pull)-.315*sst(5.384,6.058,t);
      P.face=Math.PI*.503-.366*roll-2.427*sst(6.29,7.148,t);
      P.spd=P.travelSpeed=step>0&&step<1?1.74*Math.sin(Math.PI*clamp((t-5.061)/1.771,0,1)):0;
      if(t>5.786&&P.cpose?.k==='ropeRise'){S.q.bound=1;cpose('bound',0,true);}
    },
    cam(){return [x-.795,Math.max(P.y+1.794,y+1.039),z+1.543];},
    look(){return [P.x,P.y+.986,P.z];},
    ready(){
      release();S.q.bound=1;cpose('bound',0,true);
    },
    leave(){
      clock=GG.Cine.T;cpose('riseBound',1.277,true);
      /* he gets up from his knees and is turned by the rope as he takes the first step */
      const f0=P.face,aim=Math.atan2(x+5.415-top[0],z-2.065-top[1]);
      const steps=actorPath(P,[[0,...top,0,0],[1.337,...top,0,0],[3.4,x+5.415,z-2.065,-.355,-1.936],
        [5.891,x+2.178,z-6.461,-1.94,-.913],[9.26,x-5.326,z-6.187,-2.24,.656],[12.842,x-12.662,z-3.428,-1.836,.828]]);
      away=d=>{steps(d);if(d<2.24)P.face=turnBy(f0,d<1.52?aim:P.face,sst(.46,2.2,d));};
      // A single file advances along the south edge of the well, keeping
      // the camels in front and Joseph with the men at the rear.
      procession=car.map((id,i)=>{
        const lead=13.024-i*2.721, start=x+6.07-lead;
        const n=place(id,start,z-7.894,-Math.PI/2);
        if(n)n.atWork=true;
        return actorPath(n,[[0,start,z-7.894,0,0],[2.2,start-1.536,z-7.848,-1.066,.034],
          [6.013,x+.842-lead,z-7.182,-1.931,.389],
          [12.842,x-12.937-lead,z-3.291+lead*.365,-1.856,.783]]);
      });
    },
    march:setPace,
    done(){
      release();P.spd=P.travelSpeed=0;
      car.forEach(id=>{const n=G.npc(id);if(n){n.cineSpeed=0;n.atWork=false;}});
      G.npcShow('midian',undefined);
    }
  };
}

// A hand at each side of the coat as Joseph sinks to one knee.
function catchSleeve(r,side,t) {
  const a=GG.Cine.t,slip=sst(.13,1.245,a),g=beatWindow(a,0,.424,1.271,2.08);
  bset(r,B.pelvis,.084+.139*slip*g);
  bset(r,B.head,.188+.171*slip*g);
  bset(r,B.chest,.063+.352*slip*g);
  const s=side==='L'?1:-1;
  handIK(r,side,s*.053,1.272-.382*slip,.426+.087*slip,g,[1,-.647,-.114]);
  handIK(r,s>0?'R':'L',-s*.116,1.157-.302*slip,.387+.059*slip,g,[1,-.7,-.311]);
}
addPose('catchL',true,(r,p,t)=>catchSleeve(r,'L',t));
addPose('catchR',true,(r,p,t)=>catchSleeve(r,'R',t));

// Keep the feet tucked under him when the caravan moves off. Bringing
// the front foot forward precedes the lift of the pelvis by half a beat.
function kneelingPlea(r,k,t) {
  const l=sst(.227,.985,k), shift=beatWindow(k,.001,.351,.586,1);
  const breath=.014*Math.sin(t*2.12)*l;
  r.off[1]=-.013-.592*l;r.off[2]=-.051*l+.09*shift;
  bset(r,B.pelvis,.177*shift);
  bset(r,B.chest,.14+.181*shift+breath);
  bset(r,B.head,.275-.514*l-.214*shift);
  for (const side of ['L','R']){
    const left=side==='L',s=left?1:-1;
    const fold=sst(left?.417:.131,left?.918:.777,k);
    const z=(left?.111:-.084)*(1-fold)-.212*fold;
    GG.Human.plant(r,side,[s*.114,.089+.108*Math.sin(Math.PI*fold),z],1,[s*.107,0,1]);
    const a=r.rot[B.pelvis*3]+r.rot[(left?B.thighL:B.thighR)*3]+r.rot[(left?B.shinL:B.shinR)*3];
    bset(r,left?B.footL:B.footR,clamp(2.876*fold-a,-1.086,1.51));
    GG.Human.reach(r,side,'c',[s*(.042+.032*l),1.024+.15*l+breath*s,.217+.124*l],1,[1,-1,-.521]);
  }
  r.faceE=.655-.266*l;
}
addPose('plea',false,(r,p,t)=>kneelingPlea(r,p,t),true);
addPose('riseBound',false,(r,p,t)=>kneelingPlea(r,1-p,t),true);

// Genesis 40. A breath, a turning palm near the heart, then the other.
// The baker and cupbearer can finish speaking before Joseph looks up.
addPose('dreamPetition',false,(r,p,t)=>{
  const lift=sst(.062,.873,p),breath=.009*Math.sin(t*1.435);
  bset(r,B.chest,.098-.086*lift+breath,-.043*(1-lift),.017*lift);
  bset(r,B.head,.246-.497*sst(.23,1,p)+breath,-.094*(1-lift),-.023);
  for(const side of ['R','L']){
    const s=side==='L'?1:-1,a=side==='R'?0:.172;
    const k=sst(a,a+.738,p),open=sst(a+.19,a+.797,p);
    const x=.057+.063*open+.029*(1-k),y=.957+.241*k+.034*open;
    GG.Human.reach(r,side,'c',[s*x,y+breath*s,.176+.085*open],k,[.761,-1,-.287]);
    turnPalm(r,side,s,.94*open);
  }
  r.faceE=.618+.301*sst(.407,.886,p);
});
// 창 39:12 「그 옷」. The steward's cloak is one piece of linen for the whole story: worn (skinned to his bones), caught by a
// hand, drawn off his shoulders, hanging in a fist, laid over a chair. Only the film moves it as cloth: a net of points with
// fixed lengths, hung on his neck or in a hand, kept outside the bodies. In play it is an ordinary skinned garment.
const CLK=(()=>{
  const NU=25,NV=17,N=NU*NV,TAU=Math.PI*2,ZC=-.012,VS=.15,HEM=.56,H=1/120,ITER=6;
  const C0=0xc8ab78,C1=0x8a3d2a,C2=0x33517c;
  const M4=(B,o,x,y,z,r,k)=>{ // one bone's matrix on a point
    r[k]=B[o]*x+B[o+4]*y+B[o+8]*z+B[o+12];r[k+1]=B[o+1]*x+B[o+5]*y+B[o+9]*z+B[o+13];r[k+2]=B[o+2]*x+B[o+6]*y+B[o+10]*z+B[o+14];};

  // ---------------------------------------------------------------- how it lies on him (bind pose, metres)
  /* u runs from the left front edge round the back to the right one, v from the neck to the hem. Open in front: the edges
     leave the breastbone, pass the elbows and hang behind the arms, so his hands stay free. */
  const edge=v=>.16+.46*sst(0,.15,v)+1.25*sst(.1,.72,v)+.1*sst(.6,1,v);
  function bodyR(y,a){
    const T=GG.Folk&&GG.Folk.BP;if(!T)return 0;
    const q=clamp((y-.6)/.02,0,47.99),j=q|0,f=q-j,k=((a/TAU*48)%48+48)%48,i=k|0,g=k-i,n=(i+1)%48,o=j*48,p=o+48;
    return (T[o+i]*(1-g)+T[o+n]*g)*(1-f)+(T[p+i]*(1-g)+T[p+n]*g)*f;
  }
  function worn(u,v,o,k){
    const e=edge(v),a=e+(TAU-2*e)*u,sn=Math.sin(a),cs=Math.cos(a),sh=Math.abs(sn),fr=Math.max(0,cs);
    let y,rx,rz;
    if(v<VS){
      const q=v/VS;
      y=lerp(1.51-.02*fr,1.432+.022*sh,Math.pow(q,1.6));rx=lerp(.078,.226,Math.pow(q,.72));rz=lerp(.082,.146,Math.pow(q,.8));
    }else{
      const d=(v-VS)/(1-VS),f=(.002+.021*d)*Math.cos(u*TAU*6);
      y=lerp(1.432+.022*sh,HEM+.045*sh,d);
      rx=.226+.066*sst(0,.2,d)+f;rz=.146+.071*d+f;
    }
    let x=sn*rx,z=cs*rz;
    const r=Math.hypot(x,z),w=bodyR(y,Math.atan2(x,z))+.016;
    if(y>.6&&r<w){x*=w/r;z*=w/r;}
    o[k]=x;o[k+1]=y;o[k+2]=z+ZC;
  }
  const REST=new Float32Array(N*3); let ready=false;
  const pack=(a,b,w)=>w<=.004?a:w>=.996?b:a+b*32+Math.round(w*255)*1024;
  function bones(x,y,v){
    const l=x>=0,ax=Math.abs(x),s=sst(.13,.23,ax)*sst(1.46,1.35,y)*sst(1,1.16,y);
    const c=y>1.02?(s>.02?pack(B.chest,l?B.uArmL:B.uArmR,s*.5):pack(B.chest,B.pelvis,sst(1.22,1.02,y)))
      :pack(B.pelvis,l?B.thighL:B.thighR,.74*sst(.98,.62,y)*sst(-.02,.12,ax));
    return c+Math.round(27*sst(.3,1,v))*262144; // the hem trails a little when he walks (js/heroasset.js sway)
  }

  // ---------------------------------------------------------------- the surface that is drawn: a finer net, bands along its edges
  function bands(def){const t=[],c=[],join=[];for(const [a,b,n,k] of def)for(let i=0;i<=n;i++){t.push(a+(b-a)*i/n);c.push(k);join.push(i<n);}return {t,c,join,n:t.length};}
  const BU=bands([[0,.03,1,1],[.03,.046,1,0],[.046,.058,1,2],[.058,.942,36,0],[.942,.954,1,2],[.954,.97,1,0],[.97,1,1,1]]);
  const BV=bands([[0,.035,1,1],[.035,.895,27,0],[.895,.909,1,2],[.909,.93,1,0],[.93,1,2,1]]);
  function weights(t,n){ // Catmull-Rom through n points: four weights for the place, four for the slope
    const s=new Uint8Array(t.length),w=new Float32Array(t.length*8);
    t.forEach((q,m)=>{
      const x=q*(n-1),i=Math.min(n-2,x|0),f=x-i,f2=f*f,f3=f2*f,o=m*8,b=clamp(i-1,0,n-4);s[m]=b;
      const W=[-.5*f3+f2-.5*f,1.5*f3-2.5*f2+1,-1.5*f3+2*f2+.5*f,.5*f3-.5*f2],D=[-1.5*f2+2*f-.5,4.5*f2-5*f,-4.5*f2+4*f+.5,1.5*f2-f];
      for(let k=0;k<4;k++){
        const g=i-1+k;
        const put=(j,z)=>{w[o+j-b]+=z*W[k];w[o+4+j-b]+=z*D[k];};
        if(g<0){put(0,2);put(1,-1);}else if(g>n-1){put(n-1,2);put(n-2,-1);}else put(g,1);
      }
    });
    return {s,w};
  }
  const WU=weights(BU.t,NU),WV=weights(BV.t,NV),NG=BU.n*BV.n,SHADE=new Float32Array(NG);
  {let s=7;for(let i=0;i<NG;i++){s=s*16807%2147483647;SHADE[i]=1+(s/2147483647-.5)*.05;}}
  const COL=new Float32Array(NG*3);
  for(let j=0;j<BV.n;j++)for(let i=0;i<BU.n;i++){
    const a=BU.c[i],b=BV.c[j],k=a===1||b===1?1:a===2||b===2?2:0,c=GG.hexRGB([C0,C1,C2][k]),o=(j*BU.n+i)*3;
    for(let q=0;q<3;q++)COL[o+q]=c[q]*SHADE[j*BU.n+i];
  }
  const IDX=(()=>{const I=[];for(let j=0;j<BV.n-1;j++)if(BV.join[j])for(let i=0;i<BU.n-1;i++)if(BU.join[i]){
    const a=j*BU.n+i,b=a+1,c=a+BU.n,d=c+1;I.push(a,c,b,b,c,d,NG+a,NG+b,NG+c,NG+b,NG+d,NG+c);}return new Uint16Array(I);})();
  const ROW=new Float32Array(BV.n*NU*6);
  function surface(X,D,code){
    const V=BV.n,U=BU.n;
    for(let j=0;j<V;j++){ // first along v …
      const s=WV.s[j],o=j*8;
      for(let i=0;i<NU;i++){
        const r=(j*NU+i)*6;
        for(let q=0;q<3;q++){let p=0,d=0;for(let k=0;k<4;k++){const x=X[((s+k)*NU+i)*3+q];p+=WV.w[o+k]*x;d+=WV.w[o+4+k]*x;}ROW[r+q]=p;ROW[r+3+q]=d;}
      }
    }
    for(let j=0;j<V;j++)for(let i=0;i<U;i++){ // … then along u
      const s=WU.s[i],o=i*8,g=j*U+i;let px=0,py=0,pz=0,ax=0,ay=0,az=0,bx=0,by=0,bz=0;
      for(let k=0;k<4;k++){
        const r=(j*NU+s+k)*6,w=WU.w[o+k],d=WU.w[o+4+k];
        px+=w*ROW[r];py+=w*ROW[r+1];pz+=w*ROW[r+2];ax+=d*ROW[r];ay+=d*ROW[r+1];az+=d*ROW[r+2];
        bx+=w*ROW[r+3];by+=w*ROW[r+4];bz+=w*ROW[r+5];
      }
      let nx=by*az-bz*ay,ny=bz*ax-bx*az,nz=bx*ay-by*ax;const l=Math.hypot(nx,ny,nz)||1;nx/=l;ny/=l;nz/=l;
      const c=code?code[g]:0;
      for(let side=0;side<2;side++){
        const e=(g+side*NG)*11,z=side?-1:1,m=side?.7:1;
        // the two faces lie a hair apart, so neither shows through the other
        D[e]=px+nx*z*.0025;D[e+1]=py+ny*z*.0025;D[e+2]=pz+nz*z*.0025;D[e+3]=nx*z;D[e+4]=ny*z;D[e+5]=nz*z;
        D[e+6]=COL[g*3]*m;D[e+7]=COL[g*3+1]*m;D[e+8]=COL[g*3+2]*m;D[e+9]=.36;D[e+10]=c;
      }
    }
  }
  const DATA=new Float32Array(NG*2*11);
  const upload=()=>R.meshWelded({verts:DATA,ind:IDX,big:false,uniq:NG,count:IDX.length},[0,1,0,1.4]);
  function measure(){
    if(ready)return;
    for(let j=0;j<NV;j++)for(let i=0;i<NU;i++)worn(i/(NU-1),j/(NV-1),REST,(j*NU+i)*3);
    ready=true;
  }
  let wornMesh=null,pin=null;
  function buildWorn(){
    measure();surface(REST,DATA,null);
    const code=new Float32Array(NG);
    for(let j=0;j<BV.n;j++)for(let i=0;i<BU.n;i++){const g=j*BU.n+i,o=g*11;code[g]=bones(DATA[o],DATA[o+1],BV.t[j]);}
    surface(REST,DATA,code);wornMesh=upload();
    const g=new GG.GB(39); // a bronze pin holds the two corners together under the throat
    const y=1.466,z=bodyR(y,0)+ZC+.03;
    g.sph(1,12,8,{at:[0,y,z],s:[.017,.017,.008],c:0xb9873e,b:B.chest});g.sph(1,8,6,{at:[0,y,z+.008],s:[.007,.007,.005],c:0x2f8a77,b:B.chest});
    pin=R.mesh(softGB(g)||g);
  }

  // ---------------------------------------------------------------- the net
  const X=new Float32Array(N*3),Q=new Float32Array(N*3),W=new Float32Array(N),A0=new Float32Array(N*3),A1=new Float32Array(N*3);
  let CI,CJ,CL,CK,NC=0;
  function lace(){
    if(CI)return;measure();
    const L=[],len=(a,b)=>Math.hypot(REST[a*3]-REST[b*3],REST[a*3+1]-REST[b*3+1],REST[a*3+2]-REST[b*3+2]);
    const add=(a,b,k)=>L.push([a,b,len(a,b),k]);
    for(let j=0;j<NV;j++)for(let i=0;i<NU;i++){
      const a=j*NU+i;
      if(j+1<NV)add(a,a+NU,0);if(i+1<NU)add(a,a+1,0);
      if(i+1<NU&&j+1<NV){add(a,a+NU+1,1);add(a+1,a+NU,1);}
    }
    // heavy linen does not crease sharply: points two and four apart never come closer than a round fold allows
    const flat=(a,step,n)=>{let s=0;for(let k=0;k<n;k++)s+=len(a+k*step,a+(k+1)*step);return s;};
    for(let j=0;j<NV;j++)for(let i=0;i<NU;i++){
      const a=j*NU+i;
      for(const [n,k] of [[2,2],[4,3]]){if(i+n<NU)L.push([a,a+n,flat(a,1,n),k]);if(j+n<NV)L.push([a,a+n*NU,flat(a,NU,n),k]);}
    }
    NC=L.length;CI=new Uint16Array(NC);CJ=new Uint16Array(NC);CL=new Float32Array(NC);CK=new Uint8Array(NC);
    L.forEach((c,i)=>{CI[i]=c[0]*3;CJ[i]=c[1]*3;CL[i]=c[2];CK[i]=c[3];});
  }
  const STIFF=[1,.32,.3,.16],NEAR=[0,0,.8,.62];
  /* how far each point is from a held one, along the linen */
  function reachOf(i,j){
    const d=new Float32Array(N).fill(9);d[j*NU+i]=0;
    for(let r=0;r<NU;r++){let ch=false;for(let c=0;c<NC;c++){if(CK[c]>1)break;const a=CI[c]/3,b=CJ[c]/3,l=CL[c];if(d[a]+l<d[b]-1e-5){d[b]=d[a]+l;ch=true;}if(d[b]+l<d[a]-1e-5){d[a]=d[b]+l;ch=true;}}if(!ch)break;}
    return d;
  }
  const S={on:false,still:false,neck:false,grips:[],bodies:[],boxes:[],acc:0,tick:null,floor:null,t:0,wind:0};
  const rigOf=id=>id==='hero'?P_().rig:Gm().npc(id)?.rig;

  // bodies: capsules in the bind pose, carried by the bones. [bone, x,y,z, bone, x,y,z, r0, r1]
  const LIMB=[[0,.07,.9,-.004,1,.076,1.36,-.012,.138,.128],[0,-.07,.9,-.004,1,-.076,1.36,-.012,.138,.128],[1,-.15,1.4,-.012,1,.15,1.4,-.012,.066,.066],[1,0,1.42,-.008,2,0,1.58,0,.07,.07],
    [3,.17,1.4,-.018,3,.187,1.18,-.018,.062,.086],[5,-.17,1.4,-.018,5,-.187,1.18,-.018,.062,.086],[4,.187,1.18,-.018,4,.208,.95,-.018,.088,.09],[6,-.187,1.18,-.018,6,-.208,.95,-.018,.088,.09],
    [7,.09,.9,0,8,.095,.5,0,.125,.1],[9,-.09,.9,0,10,-.095,.5,0,.125,.1],[8,.095,.5,0,17,.09,.1,0,.085,.06],[10,-.095,.5,0,18,-.09,.1,0,.085,.06]];
  const GOWN=[[0,0,.95,0,0,0,.08,0,.17,.27]]; // a long dress hangs straight from the hips
  function capsules(b){
    const r=rigOf(b.id);if(!r)return;
    const L=b.gown?LIMB.slice(0,8).concat(GOWN):LIMB,n=L.length;
    if(!b.now){b.now=new Float32Array(n*8);b.was=new Float32Array(n*8);b.n=n;b.fresh=true;}
    b.was.set(b.now);
    L.forEach((c,i)=>{const o=i*8;M4(r.bones,c[0]*16,c[1],c[2],c[3],b.now,o);M4(r.bones,c[4]*16,c[5],c[6],c[7],b.now,o+3);b.now[o+6]=c[8]*(b.k||1);b.now[o+7]=c[9]*(b.k||1);});
    if(b.fresh){b.was.set(b.now);b.fresh=false;}
  }
  const F3=[0,0,0];
  function aims(first){
    if(S.neck){const r=rigOf('hero');if(r)for(let j=0;j<2;j++)for(let i=0;i<NU;i++){const a=j*NU+i;M4(r.bones,16,REST[a*3],REST[a*3+1],REST[a*3+2],A1,a*3);}}
    for(const g of S.grips){
      const r=rigOf(g.id);if(!r)continue;
      const w=r.world[g.left?B.handL:B.handR],c=GG.Grasp&&GG.Grasp.fist?GG.Grasp.fist(w,g.left):[w[12],w[13],w[14]];
      g.p=c;const k=g.quick?1:sst(0,g.close,S.t-g.t0);
      for(const [a,di,dj] of g.pts){
        // gathered in the fist: the linen comes out above the thumb and below the little finger
        for(let q=0;q<3;q++)F3[q]=c[q]+w[q]*di*.007-w[8+q]*dj*.021-w[4+q]*Math.abs(di)*.004;
        for(let q=0;q<3;q++)A1[a*3+q]=g.from[a]?lerp(g.from[a][q],F3[q],k):F3[q];
      }
    }
    if(first)A0.set(A1);
  }
  const held=a=>W[a]===0;
  function pins(){W.fill(1);if(S.neck)for(let a=0;a<2*NU;a++)W[a]=0;for(const g of S.grips)for(const [a] of g.pts)W[a]=0;}
  function sub(k){
    // the hands and the shoulders move on
    for(let a=0;a<N;a++)if(held(a)){const o=a*3;for(let q=0;q<3;q++){const x=A0[o+q]+(A1[o+q]-A0[o+q])*k;Q[o+q]=X[o+q];X[o+q]=x;}}
    const damp=.986,g=9.81*H*H,top=8*H,wx=S.wind*Math.sin(S.t*1.9)*H*H,wz=S.wind*Math.cos(S.t*1.3)*H*H;
    for(let a=0;a<N;a++){
      if(held(a))continue;const o=a*3;
      let x=(X[o]-Q[o])*damp,y=(X[o+1]-Q[o+1])*damp,z=(X[o+2]-Q[o+2])*damp;const l=Math.hypot(x,y,z);if(l>top){const s=top/l;x*=s;y*=s;z*=s;}
      Q[o]=X[o];Q[o+1]=X[o+1];Q[o+2]=X[o+2];X[o]+=x+wx;X[o+1]+=y-g;X[o+2]+=z+wz;
    }
    for(let it=0;it<ITER;it++){
      for(let m=0;m<NC;m++){
        const c=it&1?NC-1-m:m,i=CI[c],j=CJ[c],kd=CK[c],wi=W[i/3],wj=W[j/3],s=wi+wj;if(!s)continue;
        const x=X[j]-X[i],y=X[j+1]-X[i+1],z=X[j+2]-X[i+2],d=Math.sqrt(x*x+y*y+z*z)||1e-6;let L=CL[c];
        if(kd>1){L*=NEAR[kd];if(d>=L)continue;}
        const f=(d-L)/d*STIFF[kd]/s,fi=f*wi,fj=f*wj;
        X[i]+=x*fi;X[i+1]+=y*fi;X[i+2]+=z*fi;X[j]-=x*fj;X[j+1]-=y*fj;X[j+2]-=z*fj;
      }
      if(it===2||it===ITER-1)solid(k);
    }
    // linen does not stretch: nothing is farther from the holding hand than the cloth between them
    for(const g of S.grips){const p=g.p,D=g.far;if(!p||S.t-g.t0<g.close)continue;for(let a=0;a<N;a++){if(held(a))continue;const o=a*3,x=X[o]-p[0],y=X[o+1]-p[1],z=X[o+2]-p[2],d=Math.sqrt(x*x+y*y+z*z),L=D[a]*1.015+.02;if(d>L){const s=L/d;X[o]=p[0]+x*s;X[o+1]=p[1]+y*s;X[o+2]=p[2]+z*s;}}}
  }
  function solid(k){
    for(let a=0;a<N;a++){
      if(held(a))continue;const o=a*3;let x=X[o],y=X[o+1],z=X[o+2],rub=0;
      for(const b of S.bodies){
        const P0=b.was,P1=b.now;if(!P1)continue;
        const bx=(P1[0]+P1[3])*.5-x,bz=(P1[2]+P1[5])*.5-z;if(bx*bx+bz*bz>1.7)continue;
        for(let c=0;c<b.n;c++){
          const e=c*8,ax=P0[e]+(P1[e]-P0[e])*k,ay=P0[e+1]+(P1[e+1]-P0[e+1])*k,az=P0[e+2]+(P1[e+2]-P0[e+2])*k;
          const dx=P0[e+3]+(P1[e+3]-P0[e+3])*k-ax,dy=P0[e+4]+(P1[e+4]-P0[e+4])*k-ay,dz=P0[e+5]+(P1[e+5]-P0[e+5])*k-az;
          const px=x-ax,py=y-ay,pz=z-az,t=clamp((px*dx+py*dy+pz*dz)/(dx*dx+dy*dy+dz*dz||1),0,1);
          const r=(P1[e+6]+(P1[e+7]-P1[e+6])*t)+.012,qx=px-dx*t,qy=py-dy*t,qz=pz-dz*t,d2=qx*qx+qy*qy+qz*qz;
          if(d2<r*r&&d2>1e-8){const d=Math.sqrt(d2),s=(r-d)/d;x+=qx*s;y+=qy*s;z+=qz*s;rub=.22;}
        }
      }
      for(const b of S.boxes){ // furniture: [x,y,z, half w,h,d, cos,sin]
        const dx=x-b[0],dy=y-b[1],dz=z-b[2],lx=dx*b[6]-dz*b[7],lz=dx*b[7]+dz*b[6],m=.014;
        const ox=b[3]+m-Math.abs(lx),oy=b[4]+m-Math.abs(dy),oz=b[5]+m-Math.abs(lz);if(ox<=0||oy<=0||oz<=0)continue;
        let nx=lx,nz=lz;if(oy<=ox&&oy<=oz)y=b[1]+Math.sign(dy||1)*(b[4]+m);else if(ox<oz)nx=Math.sign(lx||1)*(b[3]+m);else nz=Math.sign(lz||1)*(b[5]+m);
        x=b[0]+nx*b[6]+nz*b[7];z=b[2]-nx*b[7]+nz*b[6];rub=.6;
      }
      const f=S.floor;if(f!=null&&y<f+.012){y=f+.012;rub=.7;}
      X[o]=x;X[o+1]=y;X[o+2]=z;
      if(rub){Q[o]+=(x-Q[o])*rub;Q[o+1]+=(y-Q[o+1])*rub;Q[o+2]+=(z-Q[o+2])*rub;}
    }
  }
  function run(n){for(const b of S.bodies)capsules(b);aims(false);for(let i=1;i<=n;i++){S.t+=H;sub(i/n);}A0.set(A1);}
  function advance(t){
    const dt=S.tick==null?0:clamp(t-S.tick,0,.05);S.tick=t;
    if(!S.on||S.still)return;
    S.acc+=dt;const n=Math.floor(S.acc/H+1e-6);if(n<1)return;S.acc-=n*H;run(n);
  }
  /* put it on his shoulders as he stands now */
  function start(){
    lace();const r=rigOf('hero');if(!r)return false;
    for(let j=0;j<NV;j++)for(let i=0;i<NU;i++){
      const a=j*NU+i,o=a*3,x=REST[o],y=REST[o+1],z=REST[o+2],c=bones(x,y,0),b0=c%32,b1=Math.floor(c/32)%32,w=Math.floor(c/1024)%256/255;
      M4(r.bones,b0*16,x,y,z,X,o);if(w>0){const p=[0,0,0];M4(r.bones,b1*16,x,y,z,p,0);for(let q=0;q<3;q++)X[o+q]+=(p[q]-X[o+q])*w;}
    }
    Q.set(X);Object.assign(S,{on:true,still:false,neck:true,grips:[],bodies:[{id:'hero'}],boxes:[],acc:0,tick:null,t:0,wind:0,floor:hAt(P_().x,P_().z)});
    pins();aims(true);return true;
  }
  /* a hand closes on the linen at net point (i, j). quick = already holding when the picture begins */
  function grip(id,left,i,j,o){
    lace();const g=Object.assign({id,left:!!left,i,j,t0:S.t,close:.16,pts:[],from:{},far:reachOf(i,j)},o||{});
    for(let dj=-2;dj<=2;dj++)for(let di=-2;di<=2;di++){const x=i+di,y=j+dj;if(x<0||y<0||x>=NU||y>=NV||di*di+dj*dj>5)continue;const a=y*NU+x;g.pts.push([a,di,dj]);if(!g.quick)g.from[a]=[X[a*3],X[a*3+1],X[a*3+2]];}
    S.grips.push(g);pins();aims(true);if(g.quick)for(const [a] of g.pts)for(let q=0;q<3;q++)X[a*3+q]=Q[a*3+q]=A1[a*3+q];
    S.on=true;S.still=false;return g;
  }
  /* the pin gives: nothing holds it to him any more */
  function slip(){S.neck=false;pins();for(const b of S.bodies)if(b.id==='hero')b.k=.9;}
  /* hang it in a hand from nothing (a new picture): gathered below the fist, then it falls into its folds */
  function hang(id,left,i,j,gown){
    lace();const r=rigOf(id);if(!r)return;
    const w=r.world[left?B.handL:B.handR],c=GG.Grasp?.fist?GG.Grasp.fist(w,left):[w[12],w[13],w[14]],D=reachOf(i,j),far=Math.max(...D),q=r.world[0],fx=q[8],fz=q[10],l=Math.hypot(fx,fz)||1,ux=fz/l,uz=-fx/l;
    for(let a=0;a<N;a++){const x=(a%NU)-i,s=x/(NU-1),d=D[a],o=a*3;X[o]=c[0]+ux*s*.42+fx/l*(.05+.05*Math.cos(x*1.25))*d;X[o+1]=c[1]-d*.93;X[o+2]=c[2]+uz*s*.42+fz/l*(.05+.05*Math.cos(x*1.25))*d;}
    Q.set(X);Object.assign(S,{on:true,still:false,neck:false,grips:[],bodies:[{id,gown}],boxes:[],acc:0,tick:null,t:0,wind:0,floor:hAt(c[0],c[2])});
    grip(id,left,i,j,{quick:true,close:0});for(let k=0;k<100;k++)run(1);
  }
  /* laid over the back of a chair (furniture boxes) and left there */
  function lay(boxes,x,y,z,ry,floor){
    lace();const c=Math.cos(ry),s=Math.sin(ry);
    for(let j=0;j<NV;j++)for(let i=0;i<NU;i++){const o=(j*NU+i)*3,lx=(i/(NU-1)-.5)*.78+.05*Math.sin(j*.9),lz=(j/(NV-1)-.46)*1.02,ly=.02*Math.sin(i*1.1+j*.4)-.1*Math.abs(lz);X[o]=x+lx*c+lz*s;X[o+1]=y+ly;X[o+2]=z-lx*s+lz*c;}
    Q.set(X);Object.assign(S,{on:true,still:false,neck:false,grips:[],bodies:[],boxes,acc:0,tick:null,t:0,wind:0,floor});pins();for(let k=0;k<200;k++)run(1);S.still=true;drawn=false;
  }
  function stop(){S.on=false;S.grips=[];S.bodies=[];soon.length=0;}
  /* where a point of the worn cloak is right now, a little off the body */
  function spot(i,j,out){
    measure();const r=rigOf('hero'),a=(j*NU+i)*3,p=[0,0,0];if(!r||!r.bones)return p;
    if(S.on&&S.neck){p[0]=X[a];p[1]=X[a+1];p[2]=X[a+2];return p;}
    const c=bones(REST[a],REST[a+1],0),q=[0,0,0],w=Math.floor(c/1024)%256/255,k=1+(out||0);
    M4(r.bones,(c%32)*16,REST[a]*k,REST[a+1],REST[a+2]*k,p,0);
    if(w>0){M4(r.bones,(Math.floor(c/32)%32)*16,REST[a]*k,REST[a+1],REST[a+2]*k,q,0);for(let n=0;n<3;n++)p[n]+=(q[n]-p[n])*w;}
    return p;
  }
  /* a cut puts people somewhere else: the linen follows in the same picture, once their bones are there */
  const soon=[];const next=f=>soon.push(f);

  // ---------------------------------------------------------------- drawing
  const ID=new Float32Array(25*16);for(let i=0;i<25;i++)for(let k=0;k<4;k++)ID[i*16+k*5]=1;
  let mesh=null,drawn=false;const free={bones:ID,outline:true,shadow:true,bs:[0,0,0,1.5]},onHim={outline:true,shadow:true,bs:[0,0,0,1.8]},pinE={outline:false,shadow:false,bs:[0,0,0,1.8]};
  function draw(list,St,G,t){
    const P=G.P;
    while(soon.length)soon.shift()();
    if(S.on){
      advance(t);
      if(!mesh){surface(X,DATA,null);mesh=upload();}
      else if(!S.still||!drawn){surface(X,DATA,null);R.updateMesh(mesh,DATA);mesh.count=IDX.length;}
      drawn=true;const m=(8*NU+12)*3;free.mesh=mesh;free.bs[0]=X[m];free.bs[1]=X[m+1];free.bs[2]=X[m+2];list.push(free);
      if(!S.neck)return;
    }
    if(St.outfit!=='josephSteward'||!P.rig||!P.ha||P.ha.name!=='joseph'||P.sleeping||P.swim||(!S.neck&&S.on)||(P.act&&/^(lie|sleep)$/.test(P.act)))return;
    if(!GG.Folk||!GG.Folk.BP)return;
    if(!wornMesh)buildWorn();
    const M=P.rig.bones;
    if(!S.on){onHim.mesh=wornMesh;onHim.bones=M;onHim.sway=P.sway;onHim.tint=P.tint||null;onHim.bs[0]=P.x;onHim.bs[1]=P.y+1;onHim.bs[2]=P.z;list.push(onHim);}
    pinE.mesh=pin;pinE.bones=M;pinE.tint=P.tint||null;pinE.bs[0]=P.x;pinE.bs[1]=P.y+1;pinE.bs[2]=P.z;list.push(pinE);
  }
  return {start,grip,slip,hang,lay,stop,draw,next,spot,S,X,NU,NV,run};
})();
// 창 39:7–20, one line of action: she asks and he answers, day after day he goes his way, the empty house, her hand on the
// cloak, the run, her charge, the master, the king's prison. (the linen itself: e_garment.js)
const WIFE='보디발의 아내', her=()=>Gm().npc('wife');
/* where her hand goes (world), how far it has come, how hard he pulls, how far the arm has come down again */
const GRAB={w:[0,0,0],k:0,u:0,rest:0,show:0,point:0};
const toBody=(n,w)=>{const s=n.scale||1,c=Math.cos(n.face),d=Math.sin(n.face),x=w[0]-n.x,z=w[2]-n.z;return [(x*c-z*d)/s,(w[1]-n.y)/s,(x*d+z*c)/s];};
const fromBody=(n,b)=>{const s=n.scale||1,c=Math.cos(n.face),d=Math.sin(n.face);return [n.x+(b[0]*c+b[2]*d)*s,n.y+b[1]*s,n.z+(b[2]*c-b[0]*d)*s];};
/* the hole of the closed fist comes to T (body space); the wrist follows from it */
function fistTo(r,left,T,k,pole){
  if(k<=.004)return;
  const u=(left?B.uArmL:B.uArmR)*3,f=(left?B.fArmL:B.fArmR)*3,h=left?B.handL:B.handR,s=left?-1:1,F=GG.Grasp?.F0||[0,-.1,0],R=r.rot;
  const keep=[R[u],R[u+1],R[u+2],R[f],R[f+1],R[f+2]],w=T.slice();
  for(let i=0;i<3;i++){
    if(i)for(let q=0;q<3;q++){R[u+q]=keep[q];R[f+q]=keep[3+q];}
    GG.Human.reach(r,left?'L':'R','w',w,k,pole);
    const m=GG.Human.frameOf(r,h).R;
    for(let a=0;a<3;a++)w[a]=T[a]-(m[a*3]*F[0]*s+m[a*3+1]*F[1]+m[a*3+2]*F[2]);
  }
}
/* standing braced: the feet stay where they are while the body gives and pulls */
function braced(r,l,rr){GG.Human.plant(r,'L',[l[0],l[1],l[2]],1);GG.Human.plant(r,'R',[rr[0],rr[1],rr[2]],1);}

// he is on his way out; the cloak holds him back at the neck
addPose('cloakTug',true,(r,p,t)=>{
  const u=GRAB.u,b=.007*Math.sin(t*5.3);
  r.off[1]=-.07-.025*u;r.off[2]=.03+.05*u;
  bset(r,B.pelvis,.15+.08*u,.06);bset(r,B.chest,.10+.09*u+b,.16+.12*u,-.05);bset(r,B.head,-.02-.10*u,-.22-.10*u,.05);
  braced(r,[.10,.085,-.31],[-.10,.08,.29]);
  handIK(r,'R',-.25-.03*u,1.10+.05*u,.36+.06*u,1,[1,-.62,-.3]);
  GG.Human.reach(r,'L','c',[.105,1.36+b,.215],1,[1,-.75,.25]);
},true);
// out of it: both arms trail behind, the shoulders go first
addPose('cloakSlip',true,(r,p,t)=>{
  const k=Math.sin(Math.min(1,p)*Math.PI);
  bset(r,B.chest,.24+.30*k,.10*k);bset(r,B.head,-.12-.18*k,-.05);
  bset(r,B.uArmL,.55*k-.1,0,-.16*k);bset(r,B.uArmR,.62*k-.1,0,.16*k);bset(r,B.fArmL,-.45);bset(r,B.fArmR,-.4);
});
const herBody=(r,n,k)=>{const v=toBody(n,GRAB.w),yaw=clamp(Math.atan2(v[0]-.1,Math.max(.2,v[2])),-.5,.5);bset(r,B.chest,.05+.12*k,(yaw-.22)*k);return v;};
addPose('cloakReach',true,(r,p,t)=>{
  const n=her(),k=GRAB.k;if(!n)return;
  const v=herBody(r,n,k);bset(r,B.head,-.02,.12*k);
  handIK(r,'R',-.20,.98,.16,.6*k,[1,-.7,-.4]);fistTo(r,true,v,k,[1,-.8,-.25]);
});
addPose('cloakHold',true,(r,p,t)=>{
  const n=her(),u=GRAB.u;if(!n)return;
  r.off[1]=-.045-.02*u;r.off[2]=-.02-.05*u;bset(r,B.pelvis,-.02-.07*u);
  const v=herBody(r,n,1-.5*u);bset(r,B.head,.02+.06*u,.14);
  braced(r,[.09,.08,.13],[-.09,.08,-.13]);
  handIK(r,'R',-.17,1.10+.02*u,.21,1,[1,-.8,-.4]);fistTo(r,true,v,1,[1,-.8,-.25]);
},true);
/* the garment in her hand: hanging at her side (0) … held up before everyone (1) */
const CARRY=[.27,.94,.20],SHOW=[.30,1.33,.36];
const inHand=()=>{const k=GRAB.show;return [lerp(CARRY[0],SHOW[0],k),lerp(CARRY[1],SHOW[1],k),lerp(CARRY[2],SHOW[2],k)];};
addPose('cloakCarry',true,(r,p,t)=>{
  const n=her();if(!n)return;
  const k=GRAB.rest,c=inHand(),v=k<1?toBody(n,GRAB.w):c,b=.006*Math.sin(t*1.7);
  bset(r,B.chest,.03+b,-.06*(1-k));
  fistTo(r,true,[lerp(v[0],c[0],k),lerp(v[1],c[1]+b,k),lerp(v[2],c[2],k)],1,[1,-.9,-.35]);
});
addPose('cloakShow',true,(r,p,t)=>{ // she speaks with the other hand; once it points to the gate he ran through
  const n=her();if(!n)return;
  const c=inHand(),beat=Math.sin(t*2.3)*.5+Math.sin(t*3.7+1)*.5,q=GRAB.point;
  bset(r,B.chest,.05+.02*beat,.07*Math.sin(t*1.1)-.02+.16*q);
  fistTo(r,true,[c[0],c[1]+.018*Math.sin(t*2.9),c[2]],1,[1,-.8,-.3]);
  handIK(r,'R',lerp(-.27-.03*beat,-.30,q),lerp(1.10+.05*beat,1.40,q),lerp(.33+.05*beat,.53,q),1,[1,-.85,-.35]);
});

const PUT=(G,x,z,f)=>{G.teleport(x,z,f);const P=G.P;P.airTop=P.y;P.emote=null;P.spd=P.travelSpeed=0;};

// ------------------------------------------------------------------ 창 39:10–11: day after day; then the day the house was empty
const V3910=['여인이 날마다 요셉에게 청하였으나,','요셉이 듣지 아니하여 함께 있지도 아니하니라.'], V3911='그러할 때에 요셉이 시무하러 그 집에 들어갔더니, 그 집 사람은 하나도 거기 없었더라.';
/* the afternoon of that day: the clock of the whole sequence starts here and only goes forward (15 → 17.5 → 19.2 → 21.4) */
const thatDay=S=>{S.day=(S.day||1)+1;S.time=15;};
function cinDays(S,G,done){
  const P=G.P,hh=hAt(-28,43),yh=hAt(-28,54),FOLK=['ameni','gardener','neb','cook','weaver','maid'];
  let go=null,am=null,hers=null,back=null;
  const eyes=(n,at,s)=>{if(n)GG.Gaze?.at(n,at,s||9);};
  const who=(id,x,z,f)=>{const n=place(id,x,z,f,{vis:true});if(n){n.homeFace=f;n.cineSpeed=0;n.talking=false;n.noSit=true;}return n;};
  const off=id=>{const n=G.npc(id);if(n){n.forceVis=false;n.walk=null;n.cineSpeed=0;}};
  const cast=()=>{for(const id of [...FOLK,'wife','potiphar']){const n=G.npc(id);if(n){n.forceVis=undefined;n.cineSpeed=0;n.noSit=false;n.talking=false;}}};
  cine([
    // 1 · a morning in the yard: he stands with the old servant. She comes out between the pillars toward him; he goes on with the people
    { cut:true, fadeIn:.7, hour:9.3, fn:()=>{S.day=(S.day||1)+1;S.q.empty=0;cpose(null);PUT(G,-28.10,55.40,1.34);FOLK.forEach(off);
        const a=who('ameni',-26.92,55.68,-1.80),w=who('wife',-29.10,46.12,.15);
        hers=actorPath(w,[[0,-29.10,46.12,.15,1.0],[3.1,-28.5,50.1,.1,1.1],[3.9,-28.39,50.77,0,0]]);eyes(w,'hero');eyes(P,a,4);eyes(a,'hero',4);
        go=actorPath(P,[[0,-28.10,55.40,0,0],[1.0,-27.45,55.62,.95,.25],[4.4,-23.3,57.3,1.3,.45]],q=>lerp(1.34,1.25,sst(0,1.2,q))); /* (he goes the way he stands: no turn on the spot) */
        am=actorPath(a,[[0,-26.92,55.68,0,0],[.9,-26.4,56.1,.9,.45],[4.4,-22.0,57.6,1.3,.35]],q=>-1.80+3.08*sst(0,.85,q));}, /* (the old man turns round as he sets off) */
      each:t=>{hers(t);if(t>1.3&&t<1.4)eyes(P,her(),5);if(t>2.5){if(t<2.6){eyes(P,[-20,yh+1.3,58],6);eyes(G.npc('ameni'),[-20,yh+1.3,58.4],6);}go(t-2.5);am(Math.max(0,t-2.75));}},
      keepFrame:true, cam:[-26.6,yh+1.55,60.2], cam2:[-26.75,yh+1.5,59.7], look:[-28.6,yh+1.05,50], fov:.86, dur:7.2, min:3, fadeOut:.5, music:'j_dread',
      t:V3910[0], ref:'창세기 39:10' },
    // 2 · another day, toward evening: she waits in the hall. He comes up to the pillars, sees her, and turns back to where the people are
    { cut:true, fadeIn:.6, hour:16.7, fn:()=>{S.day=(S.day||1)+1;FOLK.forEach(off);off('potiphar');cpose(null);PUT(G,-28,54.2,Math.PI);
        const w=who('wife',-28.86,43.7,.04);eyes(w,'hero');who('ameni',-26.95,57.2,-2.6);who('cook',-26.25,56.4,2.3);eyes(G.npc('ameni'),G.npc('cook'),4);eyes(G.npc('cook'),G.npc('ameni'),4);
        go=actorPath(P,[[0,-28,54.2,0,-1.25],[3.0,-28,50.4,0,-1.0],[3.7,-28,49.95,0,0]],()=>Math.PI);eyes(P,w,3);
        back=actorPath(P,[[0,-28,49.95,0,0],[1.0,-27.9,50.3,.1,.6],[4.6,-27.35,54.9,.1,1.3],[5.4,-27.3,55.6,0,0]],q=>lerp(Math.PI,.12,sst(0,1.0,q)));},
      each:t=>{if(t<4.5)go(t);else{if(t<4.6){eyes(P,G.npc('ameni'),5);eyes(G.npc('ameni'),'hero',4);}back(t-4.5);}},
      keepFrame:true, cam:[-28.62,hh+1.62,38.4], look:[-28.3,hh+1.15,60], fov:.68, dur:9.6, min:4, fadeOut:.6, t:V3910[1], ref:'창세기 39:10' },
    // 3 · that day: nobody in the yard, nobody between the pillars. He goes in to his work; the picture settles behind him and play goes on
    { cut:true, fadeIn:.8, fn:()=>{thatDay(S);S.q.empty=1;cast();place('wife',-33.6,30.4,1.5);cpose(null);PUT(G,-28,58.6,Math.PI);
        go=actorPath(P,[[0,-28,58.6,0,-1.3],[6.9,-28,49.7,0,-1.3],[8.0,-28,48.7,0,0]],()=>Math.PI);eyes(P,[-28,hh+1.3,40],3);},
      each:t=>go(t), cam:[-26.7,yh+1.75,62.6], look:[-28.15,hh+1.3,45], home:[-28,48.7,Math.PI], fov:.8, dur:8.2, min:4, title:'그날', sub:'창세기 39:11', part:true, t:V3911, ref:'창세기 39:11' },
  ],()=>{ cast();cpose(null);if(!S.q.empty){thatDay(S);S.q.empty=1;place('wife',-33.6,30.4,1.5);} /* (skipped: the day is still that day) */ RT.thatDay=1;done(); });
}
Object.assign(steps.c2_tempt2,{ done(S,G,next){ cinDays(S,G,next); } });
steps.c2_tempt3.holdClock=steps.c2_flee.holdClock=true; /* that afternoon stands still until the film moves it on */
steps.c2_tempt3.enter=function(S,G,re){
  S.q.empty=1;
  if(RT.thatDay){RT.thatDay=0;return;}
  if(re){if(S.time>=17||S.time<13)thatDay(S);return;} /* (a save from before: it was evening there, and the charge is laid in the afternoon) */
  thatDay(S);narr([{ kick:'창세기 39:11', title:'그날', t:V3911, ref:'창세기 39:11', e:'solemn' }],()=>{});
};
const LED={x:-22,z:41.041}; // where he stands at the ledgers
/* how hard he pulls: long, uneven pulls against her hand */
const pull=t=>clamp(.52-.48*Math.cos(t*3.05)+.1*Math.sin(t*1.7),0,1);
const GRIP_AT=[5,8];
/* her hand: as far behind his collar as the linen between them reaches */
function taut(u){
  const n=her();if(!n)return;
  const c=CLK.spot(6,1),s=fromBody(n,[.17,1.15,.05]),x=s[0]-c[0],y=s[1]-c[1],z=s[2]-c[2],L=Math.hypot(x,y,z)||1,d=Math.min(L-.22,.40+.06*u);
  GRAB.w=[c[0]+x/L*d,c[1]+y/L*d,c[2]+z/L*d];GRAB.u=u;
}
function cinGrab(S,G){
  const P=G.P,h=hAt(LED.x,LED.z),hh=hAt(-28,43),yh=hAt(-28,54),gx=SPOTS.pGate[0],J=[-24.12,42.33],W=[-23.26,42.30];
  let go=null,start=0;S.q.robe=0;S.q.grab=1;GRAB.k=GRAB.u=GRAB.rest=GRAB.show=0;
  if(S.time>=16.4||S.time<13)thatDay(S); /* (he lingered until dark: the charge, the master's return and the prison follow in one afternoon and evening) */
  // the run: out of the door, between the columns, down the tiled way and through the gate
  const run=actorPath(P,[[0,J[0]-.05,J[1],-1.1,0],[.42,-24.95,42.33,-3.1,.02],[.95,-26.62,42.72,-3.0,1.3],[1.55,-27.86,44.35,-1.1,3.6],[2.35,-28.1,47.5,-.05,4.25],[5.3,-28,60.1,0,4.3],[7.95,gx,71.5,0,4.3],[10,gx,79.8,0,3.6],[11,gx,81.6,0,0]]);
  const wife=(x,z,f,act)=>{const n=place('wife',x,z,f,{act,vis:true});if(n){n.cineSpeed=0;n.talking=false;n.homeFace=f;}return n;};
  const eyes=(n,at,s)=>GG.Gaze?.at(n,at,s||9);
  const hold=(settle)=>{ // the two of them, the linen tight between them
    PUT(G,J[0],J[1],-Math.PI/2);cpose('cloakTug',0,true);wife(W[0],W[1],-Math.PI/2,'cloakHold');eyes(her(),'hero');eyes(P,[-27,h+1.2,43.2]);taut(pull(0));
    CLK.next(()=>{if(CLK.start()){CLK.S.bodies.push({id:'wife',gown:true});for(let i=0;i<20;i++)CLK.run(1);CLK.grip('wife',true,...GRIP_AT,{quick:true});for(let i=0;i<(settle||40);i++)CLK.run(1);}});
  };
  const strain=t=>{const u=pull(t);taut(u);P.x=J[0]-.035*u;P.z=J[1];};
  cine([
    // 1 · he is at work, the house is still. Someone comes into the doorway behind him
    { cut:true, fn:()=>{PUT(G,LED.x,LED.z,Math.PI);cpose('atDesk',0,true);const n=wife(-28.7,42.6,Math.PI/2);go=actorPath(n,[[0,-28.7,42.6,.85,-.03],[3.9,-25.35,42.36,.8,-.05],[4.7,-24.95,42.33,0,0]]);eyes(n,'hero');},
      each:t=>go(t), keepFrame:true, cam:[-20.5,h+1.7,38.3], cam2:[-20.7,h+1.66,38.6], look:[-23.1,h+1.1,41.75], fov:.92, dur:5.2, min:1.6, music:'j_dread', t:'요셉은 장부를 펼쳤습니다. 집 안은 고요했습니다.' },
    // 2 · she comes to the end of his table. He lays the reed down, straightens and goes round her to the door
    { fn:()=>{const n=wife(-24.0,41.97,2.0);PUT(G,LED.x,LED.z,Math.PI);cpose('atDesk',0,true);G.sfx('step',{vol:.35});start=0;
        go=actorPath(n,[[0,-24.0,41.97,.8,-.5],[1.05,-23.32,41.36,0,0],[2.4,-23.32,41.36,0,0],[3.9,-23.3,41.5,0,.2]],t=>lerp(lerp(2.0,2.05,sst(0,.5,t)),lerp(1.72,-.35,sst(2.15,3.75,t)),sst(.5,1.1,t)));eyes(n,'hero');},
      each:t=>{go(t);if(t>.7&&!start){start=1;eyes(P,her(),1.6);}
        if(t>1.35&&start===1){start=2;cpose(null);G.sfx('page',{vol:.3});P._go=actorPath(P,[[0,LED.x,LED.z,0,0],[.55,LED.x,LED.z+.02,0,.1],[1.55,-22.32,41.98,-.75,.75],[2.45,-23.2,42.32,-1.0,.06]],q=>-Math.PI+1.85*sst(0,1.15,q)-.28*sst(1.35,2.3,q));}
        if(start===2)P._go(t-1.35);},
      keepFrame:true, cut:true, cam:[-20.85,h+1.62,45.3], cam2:[-21.15,h+1.6,45.0], look:[-22.6,h+1.06,41.4], fov:.92, dur:3.45, min:3.1 },
    // 3 · his face, coming to the door; behind him she turns after him and puts out her hand
    { cut:true, fn:()=>{const n=wife(-23.3,41.5,-.35,'cloakReach');PUT(G,-23.2,42.32,-1.57);GRAB.k=0;
        go=actorPath(n,[[0,-23.3,41.5,0,.45],[.85,W[0],W[1]-.12,0,.5],[1.25,W[0],W[1],0,0]],t=>lerp(-.35,-Math.PI/2,sst(0,.95,t)));
        P._go=actorPath(P,[[0,-23.2,42.32,-1.0,.0],[.95,J[0],J[1],-.55,0],[1.5,J[0]-.05,J[1],0,0]],()=>-Math.PI/2);eyes(n,'hero');eyes(P,[-27,h+1.35,43.2]);},
      each:t=>{go(t);P._go(t);const s=CLK.spot(...GRIP_AT,.12);GRAB.w=s;GRAB.k=sst(.35,1.25,t);},
      keepFrame:true, cam:[-26.35,h+1.55,43.95], look:[-23.75,h+1.24,42.3], fov:.86, dur:1.45, min:1.3, mood:{'요셉':['solemn',.6]} },
    // 4 · the hand closes on the linen
    { cut:true, fn:()=>{PUT(G,J[0]-.05,J[1],-Math.PI/2);wife(W[0],W[1],-Math.PI/2,'cloakReach');GRAB.k=1;GRAB.w=CLK.spot(...GRIP_AT,.12);start=0;eyes(her(),'hero');
        CLK.next(()=>{if(CLK.start()){CLK.S.bodies.push({id:'wife',gown:true});for(let i=0;i<30;i++)CLK.run(1);}});},
      each:t=>{if(!start){GRAB.w=CLK.spot(...GRIP_AT,.05);if(t>.22){start=1;CLK.next(()=>CLK.grip('wife',true,...GRIP_AT));her().act='cloakHold';G.sfx('rustle',{vol:.8});GG.haptic&&GG.haptic('thud');}}
        else{const q=t-.22;if(q>.3&&start===1){start=2;cpose('cloakTug',0,true);P.rig.cut=0;}const u=sst(.12,.55,q);const c=GRAB.w;taut(u*.8);GRAB.w=c.map((v,i)=>lerp(v,GRAB.w[i],sst(0,.4,q)));}},
      keepFrame:true, cam:[-23.55,h+1.44,44.2], cam2:[-23.65,h+1.38,43.95], look:[-23.86,h+1.1,42.35], fov:.74, dur:1.5, min:1.2 },
    // 5 · in the doorway
    { cut:true, fn:()=>hold(), each:strain, keepFrame:true, cam:[-26.45,h+1.5,43.98], cam2:[-26.1,h+1.48,43.78], look:[-23.78,h+1.2,42.3], fov:.84, dur:5.6, shake:.16, shakeDecay:.6,
      mood:{'요셉':['fear',.85],[WIFE]:['urgent',.5]}, t:'그 여인이 그 옷을 잡고 가로되, 나와 동침하자', ref:'창세기 39:12' },
    // 6 · the linen between them: the player's one word
    { cut:true, fn:()=>hold(), each:strain, keepFrame:true, cam:[-23.45,h+1.46,46.0], look:[-23.86,h+1.1,42.3], fov:.94, dur:4, sfx:'heart', mood:{'요셉':['fear',.8],[WIFE]:['urgent',.5]},
      ask:[{t:'뿌리치기',fn:()=>{G.sfx('rip');G.sfx('whoosh',{vol:.8});GG.haptic&&GG.haptic('thud');}}] },
    // 7 · he leaves it in her hand
    { fn:()=>{S.q.robe=1;CLK.slip();G.setOutfit('josephFled');cpose('cloakSlip',.62);start=GG.Cine.T;GRAB.rest=0;const n=her();if(n){n.act='cloakCarry';n.cineSpeed=0;eyes(n,[-27,h+1.3,43],3);}},
      each:t=>{run(GG.Cine.T-start);const n=her();if(!n)return;n.x=W[0]+.07*sst(.02,.4,t);GRAB.u=0;GRAB.rest=sst(.55,2.1,t)*.86;},
      keepFrame:true, ease:'out', cam:[-23.45,h+1.46,46.0], cam2:[-23.25,h+1.4,45.5], look:[-23.86,h+1.1,42.3], look2:[-23.42,h+1.0,42.3], fov:.94, fov2:.84, dur:3.2, min:1.4, t:'요셉이 자기 옷을 그 손에 버리고', ref:'창세기 39:12', mood:{[WIFE]:['startle',.7]} },
    // 8 · out between the columns and past us
    { cut:true, fn:()=>{cpose(null);start=GG.Cine.T-1.2;run(1.2);if(P.rig)P.rig.cut=1;CLK.next(()=>CLK.stop());},
      each:()=>{run(GG.Cine.T-start);if(P.spd>1.5&&Math.random()<.3)GG.FX.burst(P.x,P.y+.08,P.z,2,{c:[.85,.76,.6],sp:.6,up:.5,size:.14,a:.34,life:.5});},
      keepFrame:true, cam:[-29.15,yh+1.15,54.2], look:()=>[lerp(P.x,-28.3,.3),yh+1.2,Math.min(P.z,51.4)], fov:.84, dur:2.15, min:1.2, /* (the cut comes while he is still in the picture) */ mood:{'요셉':['urgent',.8]} },
    // 9 · from the house: the garment in her hand, and he is gone through the gate
    { cut:true, fn:()=>{GRAB.rest=1;GRAB.show=.2;const n=wife(-28.86,43.3,.03,'cloakCarry');go=actorPath(n,[[0,-28.86,43.3,0,.75],[1.0,-28.84,43.9,0,.3],[1.35,-28.84,43.95,0,0]],()=>.08);eyes(n,'hero');start=GG.Cine.T-4.3;run(4.3);CLK.next(()=>CLK.hang('wife',true,...GRIP_AT,true));},
      each:t=>{go(t);run(GG.Cine.T-start);}, keepFrame:true, cam:[-28.3,hh+1.62,38.4], look:[-28.12,hh+1.15,60], fov:.68, dur:3.6, min:2, fadeOut:.6, t:'도망하여 나가매', ref:'창세기 39:12' },
  ],()=>{ cpose(null);P._go=null;const n=her();if(n){n.cineSpeed=0;n.act=null;n.forceVis=undefined;}CLK.stop();S.q.robe=1;if(S.outfit!=='josephFled')G.setOutfit('josephFled');G.go('c2_flee'); });
}

// ------------------------------------------------------------------ the charge, the master, the prison (창 39:13–20)
/* Potiphar with the garment in his fist: he looks at it, then up; later it hangs from his hand (1) */
addPose('cloakFist',true,(r,p,t)=>{
  const k=Math.pow(Math.max(0,Math.sin(t*1.9)),6)*.02,d=GRAB.rest,u=GRAB.show;
  bset(r,B.chest,.08+k,.05*(1-d));bset(r,B.head,lerp(.24,-.02,Math.max(u,d)),lerp(.16,0,Math.max(u,d)));
  handIK(r,'R',-.30,.93,.03,1,[1,-.4,-.9]);fistTo(r,true,[lerp(.24,.29,d),lerp(1.20,.92,d)+k,lerp(.34,.12,d)],1,[1,-.75,-.4]);
});
// she waits by the chair, her hands together
addPose('cloakBeside',true,(r,p,t)=>{
  const b=.006*Math.sin(t*1.6);
  bset(r,B.chest,.04+b);handIK(r,'L',.055,1.00+b,.215,1,[1,-.8,-.4]);handIK(r,'R',-.045,.985+b,.235,1,[1,-.8,-.4]);
});
/* two guards at his elbows, wrists tied, along a line */
function escort(G,from,to,speed,o){
  o=o||{};const P=G.P,dx=to[0]-from[0],dz=to[1]-from[1],L=Math.hypot(dx,dz)||1,ux=dx/L,uz=dz/L,f=Math.atan2(ux,uz),T=L/speed,ids=['pg1','pg2'];
  PUT(G,from[0],from[1],f);cpose('bound',0,true);
  const at=i=>{const s=i?-1:1;return [P.x+s*uz*.555+ux*.054,P.z-s*ux*.555+uz*.054];};
  const go=actorPath(P,[[0,from[0],from[1],ux*speed,uz*speed],[T*.72,from[0]+dx*.76,from[1]+dz*.76,ux*speed,uz*speed],[T,to[0],to[1],o.on?ux*speed:0,o.on?uz*speed:0],...(o.on?[[T+4,to[0]+ux*speed*4,to[1]+uz*speed*4,ux*speed,uz*speed]]:[])],()=>f);
  ids.forEach((id,i)=>{const q=at(i),n=place(id,q[0],q[1],f,{act:i?'leadLeft':'leadRight',vis:true});if(n)n.atWork=true;});
  return t=>{go(t);ids.forEach((id,i)=>{const n=G.npc(id),q=at(i);if(!n)return;n.x=q[0];n.z=q[1];n.y=hAt(q[0],q[1]);n.face=n.homeFace=f;n.cineSpeed=P.spd;if(n.col){n.col.x=n.x;n.col.z=n.z;}});};
}
/* the master's chair as two boxes (seat, back): the linen lies over them */
const CHAIR=()=>{const r=0 /* (as it stands: seatEg in b_build.js) */,c=Math.cos(r),s=Math.sin(r),h=hAt(-28,39.4);return [[-28,h+.22,39.4,.3,.225,.275,c,s],[-28-.24*s,h+.65,39.4-.24*c,.3,.25,.04,c,s]];};
/* the people of the house: where they come from, where they stop (a half circle before the pillars) */
const HOUSE=[['ameni',-37.5,50.6,-31.5,47.65],['weaver',-34.6,53.2,-31.05,48.65],['neb',-26.9,53.8,-29.85,48.75],['gardener',-23.6,52.6,-29.15,47.85],['cook',-22.6,48.2,-28.6,46.75],['maid',-37.6,46.9,-32.05,46.55]];
const SHOWN=[11,1]; // held up by the neck: the whole garment falls from her hand
function cinAccuse(S,G,next){
  const P=G.P,hh=hAt(-28,43),yh=hAt(-28,54),gx=SPOTS.pGate[0],gz=SPOTS.pGate[1],AT=[-30.5,45.7],jh=hAt(-30,20),ch=hAt(-18.4,-7),SIDE=[-28.85,41.0],HIM=[-28.5,43.1];
  let go=null,go2=()=>{},walked=0;GRAB.rest=1;GRAB.show=GRAB.point=GRAB.k=GRAB.u=0;
  if(S.time>=16.6||S.time<13)thatDay(S); /* (a save from before stood here in the evening) */
  const set=(id,x,z,f,o)=>{const n=place(id,x,z,f,o);if(n){n.homeFace=f;n.cineSpeed=0;n.atWork=false;n.noSit=true;n.walk=null;}return n;};
  const eyes=(id,at,s)=>{const n=id==='hero'?P:G.npc(id);if(n)GG.Gaze?.at(n,at,s||30);};
  const toHer=(x,z)=>Math.atan2(AT[0]-x,AT[1]-z);
  const crowd=()=>HOUSE.forEach(([id,,,x,z])=>{if(id==='maid'){x=-30.33;z=49.4;}set(id,x,z,toHer(x,z),{vis:true});eyes(id,her());});
  const herAt=(x,z,f,act)=>set('wife',x,z,f,{act,vis:true});
  const held=()=>CLK.next(()=>CLK.hang('wife',true,...SHOWN,true));
  const onChair=()=>CLK.next(()=>CLK.lay(CHAIR(),-28,hh+1.0,39.195,0,hh));
  const cast=()=>{for(const id of ['wife','potiphar','scribe',...HOUSE.map(h=>h[0]),'pg1','pg2']){const n=G.npc(id);if(n){n.forceVis=undefined;n.noSit=false;n.cineSpeed=0;n.atWork=false;n.act=null;}}};
  const evening=()=>{herAt(...SIDE,.23,'cloakBeside');onChair();};
  cine([
    // 1 · before the pillars, the garment in her hand, she calls: they come running from the yard, the kitchen, the quarters
    { cut:true, fn:()=>{S.q.empty=0;S.q.robe=1;PUT(G,gx+5.4,gz+11.7,0);cpose(null);for(const id of ['potiphar','scribe']){const n=G.npc(id);if(n)n.forceVis=false;} /* (the master is not home yet: 39:16) */
        herAt(...AT,0,'cloakShow');GRAB.show=.15;GRAB.point=0;
        HOUSE.forEach(([id,x0,z0,x,z],i)=>{const n=set(id,x0,z0,Math.atan2(x-x0,z-z0),{vis:true});if(!n)return;G.npcWalk(id,x,z,()=>{n.face=n.homeFace=toHer(x,z);eyes(id,her());},3.1+.17*(i%3));if(n.walk)n.walk.solid=false;});held();},
      each:t=>{GRAB.show=lerp(.15,.8,sst(.5,1.7,t));}, keepFrame:true, cam:[-30.3,hh+1.78,54.4], cam2:[-30.38,hh+1.7,53.0], look:[-30.45,hh+1.06,45.7], fov:.88, dur:6, min:2.4, sfx:'crowd', mood:{[WIFE]:['shout',.8]},
      t:'요셉이 그 옷을 자기 손에 버려두고 도망하여 나감을 보고, 집 사람들을 불러서', ref:'창세기 39:13–14' },
    // 2 · her charge, in three breaths: she, their faces, the garment
    { cut:true, fn:()=>{crowd();herAt(...AT,-.08,'cloakShow');GRAB.show=1;GRAB.point=0;held();}, keepFrame:true, cam:[-31.0,hh+1.42,48.2], look:[-30.42,hh+1.16,45.7], fov:.84, dur:5, n:WIFE, address:'ameni', e:'shout',
      t:'보라! 주인이 히브리 사람을 우리에게 데려다가 우리를 희롱하게 하도다.', ref:'창세기 39:14' },
    { cut:true, fn:()=>{crowd();}, keepFrame:true, cam:[-31.9,hh+1.72,42.3], look:[-30.2,hh+1.12,48.4], fov:.95, dur:5, n:WIFE, address:'neb', e:'cry',
      t:'그가 나를 겁간코자 내게로 들어오기로 내가 크게 소리질렀더니,', ref:'창세기 39:14' },
    { cut:true, fn:()=>{crowd();}, each:t=>{GRAB.show=1+.12*sst(.6,1.4,t)*(1-sst(3.2,4.4,t));}, keepFrame:true, cam:[-30.05,hh+1.38,47.95], look:[-30.45,hh+1.2,45.7], fov:.8, dur:5, n:WIFE, address:'weaver', e:'shout',
      t:'그가 나의 소리질러 부름을 듣고 그 옷을 내게 버려두고 도망하여 나갔느니라!', ref:'창세기 39:15' },
    { cut:true, fn:()=>{crowd();set('ameni',-31.95,48.75,.35,{vis:true});eyes('ameni',[-28,yh+1.1,66],8);}, keepFrame:true, cam:[-32.45,hh+1.5,52.0], look:[-31.72,hh+1.32,48.8], fov:.74, dur:4.4, n:'늙은 종 아메니', t:'(…요셉이 그럴 리가 없어. 그 아이는…)', e:'whisper' },
    // 3 · evening light: the garment beside her, she waits; far off the master comes in at the gate
    { cut:true, hour:17.5, fn:()=>{HOUSE.forEach(([id])=>{const n=G.npc(id);if(n){n.forceVis=false;n.walk=null;}});evening();
        const p=set('potiphar',-28,63.5,Math.PI,{vis:true});go=actorPath(p,[[0,-28,63.5,0,-1.3],[8,-28,53.1,0,-1.3],[14,-28.1,46,0,-1.2],[17,HIM[0],HIM[1],0,0]],()=>Math.PI);eyes('wife',p);eyes('potiphar',her());},
      each:t=>go(t), keepFrame:true, cam:[-27.85,hh+1.2,37.42], look:[-28.75,hh+.78,44], fov:.98, dur:7, music:'j_dread', t:'옷을 곁에 두고 자기 주인이 집으로 돌아 오기를 기다려', ref:'창세기 39:16' },
    { cut:true, fn:()=>{evening();set('potiphar',...HIM,-2.976,{vis:true});eyes('potiphar',her());eyes('wife',G.npc('potiphar'));}, keepFrame:true, cam:[-29.13,hh+1.5,43.6], look:[-28.63,hh+1.04,41.05], fov:.86, dur:6, n:WIFE, address:'potiphar', e:'cry',
      t:'당신이 우리에게 데려온 히브리 종이 나를 희롱코자 내게로 들어 왔기로,', ref:'창세기 39:17' },
    { cut:true, fn:()=>{evening();set('potiphar',...HIM,-2.976,{vis:true});eyes('potiphar',her(),2.2);}, each:t=>{if(t>2.2&&t<2.3)eyes('potiphar',[-28,hh+.85,39.3],9);}, keepFrame:true, cam:[-30.1,hh+1.52,41.2], look:[-28.58,hh+1.34,43.05], fov:.78, dur:6, n:WIFE, address:'potiphar', e:'cry', mood:{'보디발':['angry',.45]},
      t:'내가 소리질러 불렀더니 그가 그 옷을 내게 버려두고 도망하여 나갔나이다.', ref:'창세기 39:18' },
    // 4 · the garment in his fist
    { cut:true, fn:()=>{const p=set('potiphar',-28.35,40.75,-.12,{act:'cloakFist',vis:true});GRAB.show=GRAB.rest=0;herAt(-29.0,39.6,.6,null);eyes('wife',p);if(p&&p.rig&&p.rig.gz)p.rig.gz.on=false;CLK.next(()=>CLK.hang('potiphar',true,...SHOWN,false));},
      each:t=>{GRAB.show=sst(1.6,3,t);}, keepFrame:true, cam:[-28.95,hh+1.42,44.2], cam2:[-28.9,hh+1.4,43.85], look:[-28.42,hh+1.02,40.7], fov:.84, dur:7.5, e:'angry', who:'potiphar', mood:{'보디발':['angry',1],[WIFE]:['cry',.6]},
      t:'주인이 그 아내가 자기에게 고하기를 「당신의 종이 내게 이같이 행하였다」 하는 말을 듣고 심히 노한지라.', ref:'창세기 39:19' },
    // 5 · they bring Joseph in, and lead him away again
    { cut:true, hour:18.3, fn:()=>{CLK.next(()=>CLK.stop());go=escort(G,[-28,58.4],[-28,52.2],1.25);const p=set('potiphar',-28.4,45.2,0,{vis:true});eyes('potiphar','hero');}, each:t=>go(t), keepFrame:true, cam:[-28.35,yh+1.5,48.3], look:()=>[lerp(P.x,-28,.4),yh+1.16,P.z], fov:.86, dur:6.2, who:'hero', mood:{'요셉':['sad',.8]}, t:'요셉은 아무 말도 하지 않았습니다.' },
    { cut:true, fn:()=>{GRAB.show=GRAB.rest=1;const p=set('potiphar',-28.86,43.95,.06,{act:'cloakFist',vis:true});eyes('potiphar','hero');CLK.next(()=>CLK.hang('potiphar',true,...SHOWN,false));go=escort(G,[-28,49.4],[-28,62],1.35,{on:true});}, each:t=>go(t), keepFrame:true, cam:[-28.3,hh+1.62,38.4], look:[-28.12,hh+1.15,60], fov:.68, dur:5, t:'요셉의 주인이 그를 잡아 옥에 넣으니,', ref:'창세기 39:20', mood:{'보디발':['angry',.8]} },
    // 6 · the king's prison
    { cut:true, hour:19.2, fn:()=>{CLK.next(()=>CLK.stop());const p=G.npc('potiphar');if(p){p.forceVis=false;p.act=null;}go=escort(G,[-30,21.6],[-30,16.6],1.05,{on:true});}, each:t=>go(t), keepFrame:true, cam:[-29.6,jh+1.72,25.4], look:[-30,jh+1.45,17], fov:.95, dur:6, fadeOut:1.4,
      t:'그 옥은 왕의 죄수를 가두는 곳이었더라. 요셉이 옥에 갇혔으나', ref:'창세기 39:20' },
    { black:true, title:'2장 · 왕의 옥', sub:'창세기 39:20–41:14', cam:[-30,4,10], look:[-30,1,0], dur:4, fn:()=>{cast();cpose(null);CLK.stop();G.setOutfit('josephFettered');stage(S,G);if(S.outfit!=='josephFettered')G.setOutfit('josephFettered');} },
    { hour:21.4, fn:()=>{G.sfx('door');G.sfx('chain',{vol:.5});go=actorPath(P,[[0,-18.45,-5.98,0,0],[.7,-18.44,-6.1,0,-.36],[2.7,-18.4,-6.82,0,-.3],[3.3,-18.4,-6.9,0,0]],()=>Math.PI);PUT(G,-18.45,-5.98,Math.PI);cpose(null);}, each:t=>{walked=t;go(t);}, fadeIn:1.2, music:'j_prison', keepFrame:true,
      cam:[-17.5,ch+.4,-8.35], look:[-18.42,ch+.2,-6.5], fov:.66, dur:3.3, min:1.4 },
    /* one take with the last: the picture rises from the irons to his face (he ends his steps if the take before was cut short) */
    { fn:()=>{const w=walked;walked=-1;eyes('hero',[-18.3,ch+2.5,-9.7],20);go2=t=>go(Math.min(3.3,w+t));}, each:t=>go2(t), keepFrame:true, cam:[-17.62,ch+1.4,-9.05], cam2:[-17.75,ch+1.38,-8.75], look:[-18.42,ch+1.16,-6.9], fov:.84, dur:8, mood:{'요셉':['sad',.6]}, t:'「그의 발은 차꼬를 차고, 그의 몸은 쇠사슬에 매였으니」', ref:'시편 105:18' },
  ],()=>{ cast();CLK.stop();GG.Game.musicOverride=null;next(); });
}

/* 시편 105:18 the fetters: an iron ring on each ankle and a chain between them. Its links belong to both feet, so it follows his steps */
let IRON=null;
function fetters(list,S,G){
  const P=G.P;if(S.outfit!=='josephFettered'||!P.rig||P.sleeping)return;
  if(!IRON){
    const g=new GG.GB(105),C=[0x57504a,0x47413c];
    for(const l of [1,-1]){
      const b=l>0?B.shinL:B.shinR;
      g.lathe([[.052,-.019],[.066,-.019],[.071,-.008],[.071,.008],[.066,.019],[.052,.019]],16,{at:[l*.0835,.142,-.008],c:C[0],b,ds:true});
      g.sph(1,8,6,{at:[l*.078,.138,.064],s:[.012,.017,.012],c:C[1],b});
    }
    const N=11;for(let i=0;i<=N;i++){
      const u=i/N,e=Math.min(u,1-u),y=lerp(.122,.014,sst(0,.24,e)),w=Math.round(255*u);
      g.sph(1,8,6,{at:[lerp(.078,-.078,u),y,.07+.055*sst(0,.3,e)+.012*Math.sin(u*9)],s:i&1?[.021,.0085,.011]:[.018,.012,.0085],ry:.5*Math.sin(i*2.1),c:C[i&1],bf:()=>B.footL+B.footR*32+w*1024});
    }
    IRON=R.mesh(softGB(g)||g);
  }
  list.push({mesh:IRON,bones:P.rig.bones,tint:P.tint||null,outline:true,shadow:true,bs:[P.x,P.y+.3,P.z,.8]});
}
// ------------------------------------------------------------------ v29 THE TWO DREAMS (창 37:5–11), played: 곡식 단의 꿈 · 해와 달과 열한 별의 꿈
/* The story used to begin with six still pages. Now the player binds the sheaf himself, climbs the hill under the stars himself, and hears what his
   brothers and his father said. Every word spoken is Scripture (창 37:5–12); nothing is added to it. The step p_dream comes first and ends in p_wake. */
const DF = { x: DWX, z: DWZ, y: DWY }, DREAM_BRO = BRO.concat('benjamin');
const DSWATH = [[-3.6, 2.2], [3.8, 1.2], [-0.8, -3.9]];
const DR = { ph: 0, work:0, watch:0, got: [0, 0, 0], rise: 0, pull: 0, bow: 0, lit: 0, cel: 0, celBow: 0, t: 0, idle: 0, at: [] };
const backOut = k => { const s = 1.9, q = clamp(k, 0, 1) - 1; return q * q * ((s + 1) * q + s) + 1; };
const softK = k => { k = clamp(k, 0, 1); return k * k * (3 - 2 * k); };

// ---- ground: a wide field that rises softly to the horizon; and the hill under the stars
const fieldH = (x, z) => { const u = x - DF.x, v = z - DF.z, r = Math.hypot(u, v); return DF.y + smooth(12, 40, r) * (0.7 * Math.sin(u * 0.07 + 1) * Math.cos(v * 0.06)) + smooth(34, 100, r) * (6 + 3 * Math.sin(Math.atan2(v, u) * 3 + 0.6)); };
const HTOP = [0, -40]; // (local) the top of the hill
const hillH = (x, z) => { const u = x - DF.x, v = z - DF.z, d = Math.hypot((u - HTOP[0]) * 0.72, v - HTOP[1]); return DF.y + 11 * (1 - softK((d - 3) / 46)) + 0.35 * Math.sin(u * 0.16) * Math.sin(v * 0.13) * smooth(4, 12, d) + smooth(60, 120, Math.hypot(u, v)) * 5; };
function dreamGround(key, h, col, tuft) { return mk(key, (g, M, r) => {
  const N = 84, H = 120; g.surf((u, v) => { const x = (u - 0.5) * 2 * H, z = (v - 0.5) * 2 * H, xx = Math.sign(x) * Math.pow(Math.abs(x) / H, 1.5) * H, zz = Math.sign(z) * Math.pow(Math.abs(z) / H, 1.5) * H; return [xx, h(DF.x + xx, DF.z + zz) - DF.y, zz]; }, N, N, { flip: true, j: 0, c: col });
  tuft(g, r); }); }
/* a blade / stalk with an upward normal, so a whole field shades as one soft surface */
function blade(g, x, y, z, a, w, h, lx, lz, c, tipC) { const sx = Math.cos(a) * w, sz = Math.sin(a) * w, tx = x + lx, tz = z + lz; for (const s of [1, -1]) { const P = [x - sx * s, y, z - sz * s, x + sx * s, y, z + sz * s, tx, y + h, tz]; g._emit(P, [0, 1, 0, 0, 1, 0, 0, 1, 0], { c: (px, py) => mixHex(c, tipC, clamp((py - y) / h, 0, 1)), j: 0.05, sw: (px, py) => clamp((py - y) / h, 0, 1) * 0.55 }); } }
const mixHex = GG.mixHex || ((a, b, t) => { const f = s => Math.round(((a >> s) & 255) + (((b >> s) & 255) - ((a >> s) & 255)) * t); return (f(16) << 16) | (f(8) << 8) | f(0); });
const wheat = (...a) => GG.Botany.wheat(...a);
const LOWP = () => GG.Game.SET && GG.Game.SET.quality === 'low' || (window.matchMedia && matchMedia('(pointer:coarse)').matches);
const fieldMesh = () => dreamGround('dreamField', fieldH, (x, y, z) => { const r = Math.hypot(x, z), row = Math.sin(x * 2.2 + z * 0.6) > 0.35; return r < 11 ? mixHex(row ? 0xb07c34 : 0xc6954a, 0xd6a85a, smooth(0, 11, r) * 0.4) : mixHex(mixHex(0xb67c24, 0xdca23c, 0.5 + 0.5 * Math.sin(x * 0.11 + 2) * Math.cos(z * 0.09)), 0xe8b866, smooth(50, 110, r)); },
  (g, r) => { const n = LOWP() ? 1700 : 3600; for (let i = 0; i < n; i++) { const a = r() * 6.283, d = 11.4 + Math.pow(r(), 1.7) * 50, x = Math.cos(a) * d, z = Math.sin(a) * d;
      wheat(g, x, fieldH(DF.x + x, DF.z + z) - DF.y - 0.03, z, r, (.95 + d * .012)); }
    for(let i=0;i<910;i++){
      const a=r()*6.283,d=Math.sqrt(r())*42,x=Math.cos(a)*d,z=Math.sin(a)*d;
      const y=fieldH(DF.x+x,DF.z+z)-DF.y-.015,h=.075+.286*r();
      GG.Botany.spray(g,null,[x,y,z],[x+.046,y+h,z+.057],h*.82,a,i%2?0xe1aa42:0xbd872d,.17,5,true);
    }
    for (let i = 0; i < 420; i++) { const a = r() * 6.283, d = Math.sqrt(r()) * 11, x = Math.cos(a) * d, z = Math.sin(a) * d, y = fieldH(DF.x + x, DF.z + z) - DF.y; const L=.068+.116*r(),angle=r()*6.28;
      GG.Botany.spray(g,null,[x,y-.012,z],[x+.06,y+L,z],.066+L*.24,angle,0xd59e42,.13,5,false); } });
const hillMesh = () => dreamGround('dreamHill', hillH, (x, y, z) => mixHex(mixHex(0x2a3a66, 0x3d5480, 0.5 + 0.5 * Math.sin(x * 0.13) * Math.cos(z * 0.1)), 0x6f7fc4, smooth(2, 11, y) * 0.55),
  (g,r)=>{
    const n=LOWP()?3150:6300;
    for(let i=0;i<n;i++){
      const x=(r()+r()-1)*47,z=-24+(r()-.5)*94,y=hillH(DF.x+x,DF.z+z)-DF.y;
      const h=(.15+r()*.376)*(.44+.56*smooth(.68,2.86,Math.abs(x+Math.sin(z*.31))));
      const c=mixHex(0x4555a0,0x92acdf,.5+.27*Math.sin(x*.627+z*.187)+.156*Math.sin(z*2));
      GG.Botany.spray(g,null,[x,y-.03,z],[x+.11,y+h,z+.061],h*.81,i*2.399,c,.51,5,true,[.02,.85,.12]);
    }
    // A meandering line of silver seed heads and small six-petal
    // blooms accompanies the stars without adding another objective marker.
    for(let i=0;i<328;i++){
      const z=9-r()*69, side=i%2?1:-1;
      const x=i<160?(r()-.5)*56:side*(1.16+1.68*r())-Math.sin(z*.31);
      const y=hillH(DF.x+x,DF.z+z)-DF.y,h=.21+.218*r(),dx=.12*side;
      const col=[0xe4eaff,0xffedc1,0x9fb8fc,0x8498db][i%4];
      if(i%3===1){
        GG.Botany.stalk(g,x,y-.03,z,i*.79,h,dx,0,0x455999,0x6686c0,col,.35,.137);
      }else{
        blade(g,x,y-.02,z,0,.009,h,dx,.0,0x40609a,0x6a86c8);
        for(let j=0;j<6;j++){
          const a=j*1.0472+i*.57;
          g.sph(1,5,3,{at:[x+dx+.044*Math.sin(a),y+h-.015,z+.044*Math.cos(a)],s:[.023,.015,.05],ry:a,rx:-.38,c:col,j:0,sw:.55});
        }
        g.sph(.023,5,4,{at:[x+dx,y+h-.02,z],c:0xffd473,j:0,sw:.55});
      }
    }
  });

// ---- a sheaf in two pieces, so that it can bow from the waist like a man
const sheafLow = own => mk('dSheafLow'+(own?1:0), g=>GG.Botany.bundle(g,null,own,'foot'));
const sheafUp = own => mk('dSheafUp'+(own?1:0), g=>GG.Botany.bundle(g,null,own,'top'));
function drawSheaf(list, id, x, z, y, ry, lean, bend, s, own, glow) { /* lean: the whole sheaf tips (lying = 1.5) · bend: the head bows from the waist */
  const l = lean + bend * 0.32, up = lean + bend, e = glow ? [0.5 * glow, 0.3 * glow, 0.05 * glow] : null; list.push({ mesh: sheafLow(own), m: mat('dsl' + id, x, y, z, ry, l, 0, s, s, s), emis: e });
  const w = 0.62 * s; list.push({ mesh: sheafUp(own), m: mat('dsu' + id, x + Math.sin(ry) * Math.sin(l) * w, y + Math.cos(l) * w, z + Math.cos(ry) * Math.sin(l) * w, ry, up, 0, s, s, s), emis: e }); }
const swathMesh = () => mk('dSwath', (g,M,r)=>GG.Botany.swath(g,r));

// ---- what is seen in each dream
const ringAt = (i, rr) => { const a = i / 11 * Math.PI * 2 + 0.28; return [DF.x + Math.sin(a) * rr, DF.z + Math.cos(a) * rr]; };
const fieldStage = { name: 'field', h: fieldH, r: 41, wake: '꿈에서 깨기',
  mood(e) { e.skyTop = [0.34, 0.42, 0.86]; e.skyHor = [1.0, 0.8, 0.56]; e.fogCol = [0.98, 0.8, 0.58]; e.sunCol = [0.98, 0.74, 0.44]; e.skyAmb = [0.4, 0.38, 0.5]; e.gndAmb = [0.34, 0.25, 0.16]; e.fogDen = 1 / 150; e.cloudCol = [1, 0.86, 0.78]; e.night = 0; e.sunDir = [-0.62, 0.42, -0.66]; },
  goal() { const n = DR.got.reduce((a, b) => a + b, 0); if (n < 3) { const P = P_(); let b = null, bd = 1e9; DSWATH.forEach(([x, z], i) => { const d = Math.hypot(DF.x + x - P.x, DF.z + z - P.z); if (!DR.got[i] && d < bd) { bd = d; b = [x, z]; } }); return { x: DF.x + b[0], z: DF.z + b[1], t: `밭에서 곡식을 거두어 안기 (${n}/3)`, ch: '첫 번째 꿈 · 밭에서' }; }
    return { x: DF.x, z: DF.z, t: '한가운데서 내 단을 묶기', ch: '첫 번째 꿈 · 밭에서' }; },
  dyn(list, S, sc, t) { list.push({ mesh: fieldMesh(), m: mat('dField', DF.x, DF.y, DF.z), shadow: false }); const y0 = hAt(DF.x, DF.z), n = DR.got.reduce((a, b) => a + b, 0);
    DSWATH.forEach(([x, z], i) => { if (DR.got[i]) return; const k = 0.22 + 0.2 * Math.sin(t * 3 + i); list.push({ mesh: swathMesh(), m: mat('dsw' + i, DF.x + x, hAt(DF.x + x, DF.z + z) + 0.01, DF.z + z, i * 1.3, 0, 0, 1.15, 1.15, 1.15), emis: [k, k * 0.8, k * 0.3] }); });
    /* his own sheaf: it lies in the middle until it is bound, then it stands up by itself */
    fieldProps(list); const rise = softK(DR.rise); if (n > 0 || DR.rise) drawSheaf(list, 'me', DF.x, DF.z, y0 + 0.16 * (1 - Math.min(1, rise)), Math.PI, 1.42 * (1 - rise), 0, (DR.rise ? 1 : 0.5 + n * 0.17) * (1 + 0.42 * softK(DR.rise)), 1, DR.rise ? 0.2 + 0.25 * softK(DR.rise) : n === 3 ? 0.2 + 0.15 * Math.sin(t * 3) : 0);
    for (let i = 0; i < 11; i++) { const pk = softK(clamp(DR.pull * 1.5 - i * 0.045, 0, 1)), bk = softK(clamp(DR.bow * 2 - i * 0.09, 0, 1)), [x, z] = ringAt(i, lerp(6.1, 3.0, pk)), up = clamp(DR.pull * 5 - i * 0.12, 0, 1), hop = Math.sin(pk * Math.PI) * 0.053; drawSheaf(list, i, x, z, hAt(x, z) + hop + 0.14 * (1 - up), Math.atan2(DF.x - x, DF.z - z), 1.42 * (1 - softK(up)), bk * 1.25, 0.98 + (i % 3) * 0.05, 0, 0.05); } } };
const starMesh = () => mk('dStar', g => { for (let i = 0; i < 5; i++) { const a = i / 5 * 6.283, p = q => [Math.sin(q), Math.cos(q)]; const [ax, ay] = p(a), [bx, by] = p(a + 0.628), [cx, cy] = p(a - 0.628); for (const s of [1, -1]) { const tip = [ax, ay, 0], l = [cx * 0.46, cy * 0.46, 0], r2 = [bx * 0.46, by * 0.46, 0], m = [0, 0, 0.3 * s]; if (s > 0) { g.tri(m, tip, l, { c: 0xfff0b0, j: 0 }); g.tri(m, r2, tip, { c: 0xffe48a, j: 0 }); } else { g.tri(m, l, tip, { c: 0xffe48a, j: 0 }); g.tri(m, tip, r2, { c: 0xfff0b0, j: 0 }); } } } });
/* the eleven stand in an arch over the hill, the sun and the moon within it; on a tall phone the arch is narrow and high. b: how far they have bowed */
const skyW = () => Math.min(1,innerWidth/innerHeight*.92);
const starPos = (i, bow, t) => { const a = (i - 5) * 0.295, k = skyW(), b = softK(clamp(bow * 1.9 - Math.abs(i - 5) * 0.07, 0, 1)), up = 13.5 + 10.5 * Math.cos(a * 0.98); return [DF.x + HTOP[0] + (i - 5) * 3.72 * k, DF.y + 11 + lerp(up, 3.2 + up * 0.27, b) + Math.sin(t * 1.1 + i) * 0.22 * (1 - b), DF.z + HTOP[1] - 28, a * 0.35, b]; };
const hillStage = { name: 'hill', h: hillH, r: 0, wake: '꿈에서 깨기',
  bounds(p) { p.x = clamp(p.x, DF.x - 45, DF.x + 45); p.z = clamp(p.z, DF.z - 64, DF.z + 17); },
  mood(e) { const k = softK(DR.cel) * 0.5; e.skyTop = [0.03 + k * 0.16, 0.05 + k * 0.12, 0.22 + k * 0.2]; e.skyHor = [0.24 + k * 0.7, 0.24 + k * 0.42, 0.56 + k * 0.06]; e.fogCol = [0.2 + k * 0.4, 0.23 + k * 0.24, 0.5 + k * 0.08]; e.sunCol = [0.34 + k * 0.6, 0.4 + k * 0.36, 0.66]; e.skyAmb = [0.24 + k * 0.1, 0.27 + k * 0.06, 0.46]; e.gndAmb = [0.14, 0.15, 0.3]; e.fogDen = 1 / 190; e.cloudCol = [0.5, 0.5, 0.86]; e.night = 1 - k * 0.5; e.sunDir = [0.3, 0.66, -0.55]; },
  goal() { return { x: DF.x + HTOP[0], z: DF.z + HTOP[1], t: '별빛을 따라 언덕 위로 걷기', ch: '두 번째 꿈 · 하늘 아래' }; },
  dyn(list, S, sc, t) { list.push({ mesh: hillMesh(), m: mat('dHill', DF.x, DF.y, DF.z), shadow: false });
    for (let i = 0; i < 11; i++) { const on = DR.at[i] === undefined ? 0 : backOut((DR.t - DR.at[i]) / 0.9); if (on <= 0.01) continue; const [x, y, z, a, b] = starPos(i, DR.celBow, t), s = (1.3 + 0.12 * Math.sin(t * 2.4 + i * 1.7)) * on * (skyW() < 1 ? 0.72 : 1), f = 1.5 + 0.5 * Math.sin(t * 2 + i);
      GG.NightGarden?.shine?.(x,y,z,s*3.22,[1,.85,.54],.39+.063*Math.sin(t*2+i));
      list.push({ mesh: starMesh(), m: mat('dst' + i, x, y, z, -a, b * 0.95, Math.sin(t * 0.8 + i) * 0.12, s, s, s), emis: [f, f * 0.86, f * 0.4], shadow: false }); }
    if (DR.cel > 0) { const k = backOut(DR.cel), b = softK(clamp(DR.celBow * 1.6, 0, 1)), w = skyW(), q = w < 1 ? 0.6 : 0.92, sx = w < 1 ? 4.65 : 7.4, y = v => DF.y + 11 + lerp(lerp(-14, 14.5, k), v, b);
      const shine=GG.NightGarden?.shine;
      if(shine){
        shine(DF.x-sx,y(3.6),DF.z+HTOP[1]-31,q*13.3,[1,.76,.42],.517);
        shine(DF.x+sx,y(3.5),DF.z+HTOP[1]-31,q*9.4,[.69,.83,1],.42);
      }
      list.push({ mesh: mk('dSun', g => { g.sph(3.4, 34, 20, { c: 0xffd45a, j: 0 });
        for(let k=0;k<2;k++)g.surf((u,v)=>{
          const a=u*6.2831853,w=v*6.2831853,d=3.716+.244*k+.041*Math.sin(w);
          return [Math.sin(a)*d,Math.cos(a)*d,.046*Math.cos(w)];
        },64,6,{ds:true,j:0,c:0xffbb51});
        for (let i = 0; i < 14; i++) { const a = i / 14 * 6.283, L = i % 2 ? 1.5 : 2.3; g.cyl(0.001, 0.299, L, 9, { at: [Math.sin(a) * (4.2 + L / 2), Math.cos(a) * (4.2 + L / 2), 0], rz: -a, c: 0xffb83a, j: 0 }); } }), m: mat('dSun', DF.x - sx, y(3.6), DF.z + HTOP[1] - 31, 0.2, b * 0.75, t * 0.12, q, q, q), emis: [1.5, 1.05, 0.35], shadow: false });
      list.push({ mesh: mk('dMoon', g => { g.surf((u, v) => { const a = lerp(-2.15, 2.15, u), w = 1.45 * Math.sin(u * Math.PI), q = v * 6.283; return [Math.sin(a) * (2.6 + Math.cos(q) * w * 0.62) - 0.4, -Math.cos(a) * (2.6 + Math.cos(q) * w * 0.62), Math.sin(q) * w * 0.55]; }, 30, 10, { c: 0xeaf0ff, j: 0, ds: true }); }), m: mat('dMoon', DF.x + sx, y(3.5), DF.z + HTOP[1] - 31, -0.2, b * 0.75, 0.5, q, q, q), emis: [0.95, 1.02, 1.3], shadow: false }); } } };

// ---- playing it
const dreamCalm = () => !(GG.Opening && GG.Opening.on) && !GG.Cine.on && !GG.Game.cineOn && !GG.UI.busy();
const broFree = () => DREAM_BRO.forEach(id => { const n = Gm().npc(id); if (!n) return; n.forceVis = undefined; n.noTagNow = n.noTalkNow = n.atWork = false; delete n.st.rowIndex; n.act = null; n.emote = null; n.walk = null; n.sit = !!n.d.sit; Gm().npcTo(id, n.d.x, n.d.z, n.d.face, false); delete Gm().S().npcPos[id]; });
/* v29 창 37:2–4, seen instead of read: the lad among the flock, the coat, the brothers who watch, and the night on which he dreams */
/* v34 the film opens where the story is darkest: the bottom of the empty pit, and the brothers' own words about his dreams (창 37:20, 24).
   Black, the name — and only then the boy of seventeen with the sheep. Scripture's words only. */
function coldOpen(S, G) { const P = G.P, tall = innerHeight > innerWidth, rim = (a, r) => [PIT.x + Math.cos(a) * r, PIT.z + Math.sin(a) * r], jx = PIT.x - .69, jz = PIT.z - .48, out = () => { S.q.inPit = 0; cpose(null); broFree(); };
  cine([{ black: true, hour: 18.2, dur: 3.6, t: '그를 잡아 구덩이에 던지니', ref: '창세기 37:24', music: 'j_pit', sfx: 'thud', cam: [jx, PIT.floor + 2, jz], look: [jx, PIT.floor, jz],
      fn: () => { G.setOutfit('josephPlain'); S.q.inPit = 1; G.teleport(jx, jz, .924); P.y = PIT.floor; cpose('fallen', 0, true); [['simeon', 0.7], ['levi', 1.25], ['judah', 1.9], ['dan', 2.6], ['gad', 0.1]].forEach(([id, a]) => { const [x, z] = rim(a, PIT.wall + 0.85), n = place(id, x, z, Math.atan2(PIT.x - x, PIT.z - z), { vis: true }); if (n) { n.noTagNow = true; n.act = null; } }); } },
    /* v51 the pit is shown whole before anything else: from the rim down to the boy; then beside him; then up, as he sees it. (The camera used to stand inside the stones of the wall) */
    { cam: [PIT.x + 0.5, PIT.rim + 4.6, PIT.z + 0.9], cam2: [PIT.x + 0.35, PIT.rim + 1.5, PIT.z + 0.6], look: [PIT.x - 0.1, PIT.floor, PIT.z - 0.1], look2: [jx, PIT.floor + 0.2, jz], fov: tall ? 1.05 : 0.95, dur: 6, fadeIn: 1.6, ease: 'lin', t: '그 구덩이는 빈 것이라.', ref: '창세기 37:24' },
    { fn: () => { cpose('pitRise',4.55,true); },
      cam:[PIT.x+1.56,PIT.floor+1.36,PIT.z+.45], cam2:[PIT.x+1.13,PIT.floor+.82,PIT.z+.23],
      look:[jx-.181,PIT.floor+.383,jz-.177], look2:[jx+.08,PIT.floor+.659,jz+.044], fov: tall ? 0.92 : 0.72, dur: 6.4, ease: 'lin', t: '그 속에 물이 없었더라.', ref: '창세기 37:24' },
    { fn: () => { cpose('pitLook',13.9,true); },
      cam:[jx+.195,PIT.floor+.794,jz+.143],cam2:[jx+.279,PIT.floor+.863,jz+.226], look: [PIT.x + 0.45, PIT.rim - 0.2, PIT.z + 1.4], look2: [PIT.x + 0.4, PIT.rim + 0.1, PIT.z + 1.4], fov: tall ? 1.2 : 1.0, dur: 6.6, ease: 'lin', pit: true, keepFrame: true, voiceOver: true, n: '형들', t: '그 꿈이 어떻게 되는 것을 우리가 볼 것이니라.', ref: '창세기 37:20', e: 'cold' },
    { fn: () => { ['simeon', 'levi', 'judah', 'dan', 'gad'].forEach((id, i) => { const [x, z] = rim(0.7 + i * 0.5, 13); walkTo(id, x, z, 1.5); }); }, cam: [PIT.x + 0.2, PIT.rim + 0.6, PIT.z - 0.3], cam2: [PIT.x + 0.2, PIT.rim + 8.5, PIT.z - 1.2], look: [jx, PIT.floor + .548, jz], fov: tall ? 0.95 : 0.8, dur: 7.5, ease: 'in', fadeOut: 1.4 },
    { fn: out, black: true, music: 'j_canaan', dur: 5.2, title: '요 셉', sub: '창세기 37장 — 50장', cam: [jx, PIT.rim + 9, jz], look: [jx, PIT.rim, jz] }],
  () => { out(); coatScene(S, G); }, { cut: true }); }
function coatScene(S, G) { const { x, z } = TELL, h = hAt(x, z), jx = x + 0.986, jz = z + 0.276, tall = innerHeight > innerWidth, fx = 190.4, fz = 169.6, fh = hAt(fx, fz), nx = NIGHT0.x, nz = NIGHT0.z, nh = hAt(nx, nz); S.time = 15.6; cpose(null);
  cine([{ hour: 15.6, fn: () => { G.setOutfit('josephPlain'); G.teleport(fx, fz, 0.7); [['dan', 5.6, 7.4], ['naphtali', 7.4, 6.6], ['gad', 0.4, 7.6], ['asher', 2.0, 8.4]].forEach(([id, a, b], i) => { const n = place(id, fx + a, fz + b, Math.PI + (i - 1.5) * 0.4, { vis: true }); if (n) n.noTagNow = true; }); },
      cam: [fx - 6.6, fh + 6.4, fz - 8.2], cam2: [fx - 3.2, fh + 3.5, fz - 4.6], look: [fx + 1.6, fh + 0.4, fz + 2.6], look2: [fx + 0.9, fh + 0.6, fz + 1.4], fov: tall ? 1.05 : 0.86, dur: 8, fadeIn: 1.4, fadeOut:.728, music: 'j_canaan', t: '요셉이 십칠 세의 소년으로서 그 형제와 함께 양을 칠 때에', ref: '창세기 37:2' },
    { hour: 17, fn: () => { G.teleport(x, z, Math.PI / 2); G.P.face = Math.atan2(jx - x, jz - z); place('jacob', jx, jz, Math.atan2(x - jx, z - jz), { vis: true }); place('benjamin', x - 1.7, z - 0.7, 1.2, { vis: true });
        watchFamily(x,z,byCoat); cpose('takeCoat',6.6,true);
        const jac=G.npc('jacob'); if(jac){jac.atWork=true;jac.act='giveCoat';} }, each:exchangeLooks('judah','dan',2.16,1.65),
      cam: [x + 0.4, h + 1.78, z - (tall ? 4.4 : 3.1)], cam2: [x + 0.36, h + 1.57, z - (tall ? 3.67 : 2.6)], look: [x + 0.55, h + 1.12, z + 0.2], fov: 0.84, dur: 6.6, fadeIn: 0.7, t: '요셉은 노년에 얻은 아들이므로 이스라엘이 여러 아들보다 그를 깊이 사랑하여', ref: '창세기 37:3', e: 'happy', fadeOut: 0.5 },
    { fn: () => { cpose('wearCoat',3.73,false); const jac=G.npc('jacob'); if(jac){jac.act=null;jac.atWork=false;} G.setOutfit('josephCoat'); G.sfx('insight', { vol: 0.4, pitch: 0.9 }); }, cam: [x + 1.7, h + 0.6, z - 1.7], cam2: [x + 1.35, h + 1.5, z - 1.2], look: [x, h + 0.55, z], look2: [x, h + 1.42, z], fov: tall ? 0.8 : 0.72, dur: 5.8, fadeIn: 0.7, t: '위하여 채색옷을 지었더니', ref: '창세기 37:3', e: 'happy' },
    { cam: [x + 0.4, h + 2.15, z + 11.6], cam2: [x + 0.51, h + 1.93, z + 10.6], look: [x + 0.5, h + 1.1, z], fov: 0.7, dur: 6, t: '그 형들이 아비가 형제들보다 그를 사랑함을 보고', ref: '창세기 37:4' },
    { each:exchangeLooks('levi','simeon',.69,1.97), keepFrame:true,
      cam:[x-1.66,h+1.464,z+(tall?4.75:5.394)],cam2:[x-1.17,h+1.52,z+(tall?5.04:5.689)],
      look:[x-1.276,h+1.259,z+7.902],look2:[x-1.251,h+1.314,z+7.94],fov:tall ? .877:.67, dur: 6.4, music: 'j_mourn', t: '그를 미워하여 그에게 언사가 불평하였더라.', ref: '창세기 37:4', fadeOut: 1 },
    { hour: 23.2, fn: () => { broFree(); G.npcShow('jacob', undefined); place('benjamin', nx - 6, nz + 7, 2.2, { vis: true }); G.teleport(nx, nz, NIGHT0.f); cpose('nightRest', 0, true); }, keepFrame: true, cam: [nx - 2.0, nh + 1.9, nz + 2.7], cam2: [nx - 1.5, nh + 1.15, nz + 1.5], look: [nx + 0.16, nh + 0.64, nz - 0.18], look2: [nx + 0.16, nh + 0.34, nz + 0.24], fov: tall ? 1.0 : 0.8, dur: 5.4, music: 'j_dream', fadeIn: 1.2, fadeOut: 1.6 }],
  () => { cpose(null); if (S.outfit !== 'josephCoat') G.setOutfit('josephCoat'); if (S.step === 'p_dream') dreamField(S, G); }, { cut: true }); }
const NIGHT0 = { x: 174.2, z: 155.6, f: Math.PI + 0.71 }; // beside the camp fire
function dreamField(S, G) {
  Object.assign(DR, { ph: 1, work:0, watch:0, bs:0, pendingBind:false, got: [0, 0, 0], rise: 0, pull: 0, bow: 0, lit: 0, cel: 0, celBow: 0, at: [], idle: 0 }); cpose(null); GG.DW.play(fieldStage, DF.x + 0.6, DF.z + 6.6, Math.PI);
  DREAM_BRO.forEach((id, i) => { const [x, z] = ringAt(i, 7.5); const n = place(id, x, z, Math.atan2(DF.x - x, DF.z - z), { vis: true, act: 'wheatTie' }); if (n) { n.y = hAt(x, z); n.noTagNow = n.noTalkNow = n.atWork = true;
      n.st.rowIndex=i; n.aspd=0; n.sleep=false; n.seatY=0; n.schedHidden=false; n._va=null; } });
  const c = [DF.x, hAt(DF.x, DF.z), DF.z];
  cine([{ black: true, dur: 3.4, music: 'j_dream', cam: [c[0], c[1] + 6, c[2] + 16], look: c, t: '요셉이 꿈을 꾸고', ref: '창세기 37:5' },
    { cam: [c[0]-6.7,c[1]+4.36,c[2]+13.9], cam2:[c[0]-2.6,c[1]+2.4,c[2]+11.65], look:[c[0]+.9,c[1]+1.17,c[2]+3.9], look2:[c[0]+.56,c[1]+1.03,c[2]+5.15], dur: 7.5, fadeIn: 1.8, keepFrame: true, voiceOver: true, n: '요셉', t: '우리가 밭에서 곡식을 묶더니', ref: '창세기 37:7' }],
  () => { G.CAM.yaw = 0; G.CAM.pitch = 0.3; G.snapCam && G.snapCam(); GG.Game.musicOverride = 'j_dream'; GG.UI.quest(); if (!matchMedia('(pointer: coarse)').matches) GG.UI.hint('W A S D 걷기 · 곡식 곁에서 E', 'dreamF', 'move'); }, { cut: true });
}
GG.Game.CTX.push(function (S) { if (S.step !== 'p_dream' || DR.ph !== 1 || !dreamCalm()) return null; const P = P_(), n = DR.got.reduce((a, b) => a + b, 0), out = [];
  if (n < 3) DSWATH.forEach(([x, z], i) => { if (DR.got[i]) return; const X0 = DF.x + x, Z0 = DF.z + z, d = Math.hypot(P.x - X0, P.z - Z0); if (d < 2.2) out.push({ d: d - 0.6, story: true, noMagnet: true, label: '곡식 거두어 안기', approach: .536, x: X0, z: Z0, yAbs: hAt(X0, Z0) + 0.9, key: 'dSw' + i, anim: 'liftWheat', dur: 1.85, fn: () => { DR.got[i] = 1; Gm().sfx('page', { vol: 0.5, pitch: 0.8 }); Gm().sfx('insight', { vol: 0.35, pitch: 0.9 + DR.got.reduce((a, b) => a + b, 0) * 0.16 }); GG.FX && GG.FX.burst(X0, hAt(X0, Z0) + 0.4, Z0, 18, { c: [1, 0.84, 0.4], sp: 1.3, up: 1.8, g: 2, life: 1.2, size: 0.07 }); GG.UI.quest(); if (DR.got.every(Boolean)) GG.UI.hint('한가운데로 가서 내 단을 묶어요', 'dreamB', 'star'); } }); });
  else { const d = Math.hypot(P.x - DF.x, P.z - DF.z); if (d < 2.5) out.push({ d: d - 0.8, story: true, noMagnet: true, label: '내 단 묶기', x: DF.x, z: DF.z, yAbs: hAt(DF.x, DF.z) + 1.2, key: 'dBind', anim: 'cordTie', approach:.7, dur: 2.1, fn: () => { DR.pendingBind = true; } }); }
  return out.length ? out : null; });
function sheavesBow(S, G) { if (S.step !== 'p_dream' || DR.ph !== 2) return; GG.UI.hint(null); const [x, y, z] = [DF.x, hAt(DF.x, DF.z), DF.z];
  const step=standBack(G.P,x,z),frame=step.compose;
  cine([{ fn: () => { step.begin(); DR.watch=0; G.sfx('insight', { pitch: 0.8 }); }, cam:frame(-3.655,.893,-3.13), cam2:frame(-3.381,.711,-2.83), look:frame(0,.784,.658), look2:frame(0,1.174,.606), fov: 0.96, dur: 5.4, each: t => { step.tick(t); DR.rise = clamp((t - 1.44) / 1.704, 0, 1); if (t > 1.5 && t < 3.21 && Math.random() < 0.5) GG.FX && GG.FX.burst(x, y + 0.4, z, 3, { c: [1, 0.88, 0.5], sp: 1.2, up: 2.4, g: 1, life: 1.6, size: 0.08 }); }, keepFrame: true, voiceOver: true, n: '요셉', t: '내 단은 일어서고', ref: '창세기 37:7' },
    { fn: () => { DR.rise = 1; }, cam: t => { const a = 0.75 - t * 0.07, r = (10.9 - softK(t / 7) * 2.6) * Math.max(1,Math.min(2.5,innerHeight/innerWidth*.93)); return [x + Math.sin(a) * r, y + r * .79, z + Math.cos(a) * r]; }, look: [x, y + 0.7, z], fov: 0.84, dur: 9, each: t => { DR.pull = clamp(t / 3.4, 0, 1); DR.bow = clamp((t - 3.8) / 2.6, 0, 1); if (t > 3.8 && !DR.bs) { DR.bs = 1; G.sfx('thud', { vol: 0.35, pitch: 0.7 }); G.sfx('page', { vol: 0.8, pitch: 0.6 }); } }, keepFrame: true, voiceOver: true, n: '요셉', t: '당신들의 단은 내 단을 둘러서서 절하더이다.', ref: '창세기 37:7' },
    { fn: () => { DR.pull = DR.bow = 1; DR.bs = 0; }, cam:frame(-1.735,1.25,-.084), cam2:frame(-1.569,1.35,.292), look:frame(0,1.428,step.stop), fov: 0.62, dur: 4.4, e: 'awe', fadeOut: 1.3 },
    { black: true, dur: 0.7 }], () => dreamTold(S, G)); }
const TELL = { x: 171.4, z: 158.6 }; // the open ground of the camp, south of the fire
function dreamTold(S, G) { DR.ph = 3; GG.DW.wake(); S.time = 7.6; const { x, z } = TELL, h = hAt(x, z); G.teleport(x, z, 0);
  DREAM_BRO.forEach(id => { const n = G.npc(id); if (n) { n.noTagNow = true; n.noTalkNow=n.atWork=false; delete n.st.rowIndex; } }); G.npcShow('jacob', false);
  watchFamily(x,z,byStory);
  place('benjamin', x - 3.4, z + 0.6, 1.5, { vis: true });
  cine([{ each:exchangeLooks('simeon','levi',2.3,1.76), cam: [x + 1.3, h + 1.75, z - 2.3], cam2: [x + 0.9, h + 1.65, z - 1.7], look: [x - 0.3, h + 1.2, z + 3], fov: 0.86, dur: 5.5, fadeIn: 1.4, music: 'j_canaan', t: '자기 형들에게 고하매 그들이 그를 더욱 미워하였더라.', ref: '창세기 37:5', e: 'solemn' },
    { cam: [x - 0.9, h + 1.2, z + 0.1], cam2: [x - 0.7, h + 1.25, z + 0.45], look: [x + 0.55, h + 1.42, z + 3.2], fov: 0.86, dur: 6.5, keepFrame:true, actorId:'judah', listeners:['levi','reuben','simeon'], n: '형들', t: '네가 참으로 우리의 왕이 되겠느냐? 참으로 우리를 다스리게 되겠느냐?', ref: '창세기 37:8', e: 'angry' },
    { each:partWays(false), cam: [x - 0.9, h + 1.35, z + 1.9], cam2: [x - 0.6, h + 1.4, z + 1.5], look: [x, h + 1.32, z], look2: [x, h + 1.44, z], fov: 0.6, dur: 6, t: '그 꿈과 그 말을 인하여 그를 더욱 미워하더니', ref: '창세기 37:8', e: 'sad', fadeOut: 1.2 }],
  () => dreamHill(S, G), { cut: true }); }
function dreamHill(S, G) { Object.assign(DR, { ph: 4, lit: 0, cel: 0, celBow: 0, at: [] }); broFree(); G.npcShow('jacob', undefined); GG.DW.play(hillStage, DF.x, DF.z + 9, Math.PI);
  const x = DF.x, z = DF.z + 9, h = hAt(x, z);
  cine([{ black: true, dur: 3.2, music: 'j_dream', cam: [x, h + 3, z + 8], look: [x, h + 3, z - 10], t: '요셉이 다시 꿈을 꾸고', ref: '창세기 37:9' },
    { cam: [x + 3, h + 0.7, z + 4.6], cam2: [x + 1.2, h + 1.9, z + 5.6], look: [x, h + 6, z - 30], look2: [x, h + 5, z - 30], fov: 0.95, dur: 5, fadeIn: 1.8, each: t => { if (t > 2.6 && DR.at[5] === undefined) starOn(5); } }],
  () => { G.CAM.yaw = 0; G.CAM.pitch = 0.05; G.snapCam && G.snapCam(); GG.Game.musicOverride = 'j_dream'; if (DR.at[5] === undefined) starOn(5); GG.UI.quest(); GG.UI.hint('별빛을 따라 언덕 위로', 'dreamH', 'star'); }, { cut: true }); }
const STAR_SEQ = [5, 4, 6, 3, 7, 2, 8, 1, 9, 0, 10], PENTA = [1, 1.125, 1.25, 1.5, 1.667, 2, 2.25, 2.5, 3, 3.333, 4];
function starOn(i) { if (DR.at[i] !== undefined) return; DR.at[i] = DR.t; Gm().sfx('insight', { vol: 0.42, pitch: 0.6 * PENTA[STAR_SEQ.indexOf(i)] }); GG.haptic && GG.haptic('tap'); }
function starsBow(S, G) { if (DR.ph !== 4) return; DR.ph = 5; GG.UI.hint(null); STAR_SEQ.forEach(starOn); const x = DF.x + HTOP[0], z = DF.z + HTOP[1] + 1.5, h = hAt(x, z);
  const P=G.P,len=Math.hypot(P.x-x,P.z-z),dur=clamp(.55+len*.294,.59,3.39);
  const finish=followThrough(P,x,z,0,dur,Math.PI,true);
  const ox=P.x,oy=P.y,oz=P.z;
  cine([{ cam: t => {
        const k=sst(0,Math.max(2.91,dur+.824),t);
        return [lerp(ox+.89,x+.085,k),lerp(oy+1.45,h+1.55,k),lerp(oz+6.4,z+7.4,k)];
      }, look: [x, h + 9, z - 30], look2: [x, h + 11, z - 30], fov: 1.24, dur: 6.4, each: t => { finish(t); DR.cel = clamp((t - 0.3) / 3.6, 0, 1); }, sfx: ['insight', { pitch: 0.6 }], keepFrame: true, voiceOver: true, n: '요셉', t: '내가 또 꿈을 꾼즉', ref: '창세기 37:9' },
    { fn: () => { DR.cel = 1; }, cam: [x + .085, h + 1.55, z + 7.4], cam2: [x, h + 2.1, z + 9.6], look: [x, h + 11, z - 30], look2: [x, h + 6, z - 30], fov: 1.24, fov2: 1.18, dur: 8.5, each: t => { DR.celBow = clamp((t - 0.8) / 3.8, 0, 1); }, keepFrame: true, voiceOver: true, n: '요셉', t: '해와 달과 열 한 별이 내게 절하더이다.', ref: '창세기 37:9' },
    { fn: () => { DR.celBow = 1; }, cam: [x - 0.7, h + 1.15, z - 2.6], cam2: [x - 0.5, h + 1.3, z - 2.1], look: [x, h + 1.4, z], fov: 0.6, dur: 4.2, e: 'awe', fadeOut: 1.3 }, { black: true, dur: 0.7 }], () => fatherHears(S, G)); }
function fatherHears(S, G) { DR.ph = 6; GG.DW.wake(); S.time = 16.2; const { x, z } = TELL, h = hAt(x, z); G.teleport(x, z, 0.35); const jx = x + 1.0, jz = z + 2.3; G.P.face = Math.atan2(jx - x, jz - z);
  place('jacob', jx, jz, Math.atan2(x - jx, z - jz), { vis: true }); watchFamily(x-.53,z+2.94,byStory); place('benjamin', x - 2.2, z + 1.4, 1.9, { vis: true });
  const leave=followThrough(G.P,x-.3,z-3.4,.423,3.60,Math.PI);
  const separate=partWays(true);
  cine([{ cam: [x - 1.5, h + 1.7, z - 1.7], cam2: [x - 1.1, h + 1.65, z - 1.2], look: [jx, h + 1.35, jz], fov: 0.8, dur: 4.6, fadeIn: 1.4, music: 'j_canaan', t: '그가 그 꿈으로 부형에게 고하매 아비가 그를 꾸짖고', ref: '창세기 37:10', e: 'solemn' },
    { cam: [x - 0.5, h + 1.45, z - 0.2], cam2: [x - 0.3, h + 1.5, z + 0.15], look: [jx, h + 1.42, jz], fov: 0.72, dur: 8, n: '야곱', t: '너의 꾼 꿈이 무엇이냐? 나와 네 모와 네 형제들이 참으로 가서 땅에 엎드려 네게 절하겠느냐?', ref: '창세기 37:10', e: 'solemn' },
    { each:t=>{separate(t);leave(t);},keepFrame:true,
      cam:[x-2.21,h+1.801,z+1.04],cam2:[x-3.47,h+2.57,z+3.12],
      look:[x-.632,h+1.11,z+5.91],look2:[x-1.52,h+1.08,z+11.13],fov:.84, dur: 5, t: '그 형들은 시기하되', ref: '창세기 37:11' },
    { fn: () => { emote('jacob', 'think', 6); }, cam: [jx - 1.5, h + 1.4, jz - 2.5], cam2: [jx - 1.2, h + 1.45, jz - 2.0], look: [jx, h + 1.38, jz], fov: 0.72, dur: 5.5, t: '그 아비는 그 말을 마음에 두었더라.', ref: '창세기 37:11', e: 'tender', fadeOut: 1.4 },
    { black: true, dur: 3.4, title: '꿈꾸는 자', sub: '창세기 37–47장' }],
  () => dreamDone(S, G), { cut: true }); }
/* the end of both dreams (or 「꿈에서 깨기」): the morning by the fire, and the errand to Shechem begins */
function dreamDone(S, G) { if (S.step !== 'p_dream') return; DR.ph = 0; if (GG.DW.stage) GG.DW.wake(); broFree(); G.npcShow('jacob', undefined); { const n = G.npc('jacob'); if (n) { G.npcTo('jacob', n.d.x, n.d.z, n.d.face, false); delete S.npcPos.jacob; } } GG.Game.musicOverride = null; G.go('p_wake'); morningFire(S, G); }
fieldStage.exit = hillStage.exit = () => { const G = Gm(), S = G.S(); GG.UI.hint(null); GG.UI.fade(() => dreamDone(S, G)); };
function dreamTick(dt, S) { if (S.step !== 'p_dream') return; const G = Gm(); DR.t += dt;
  if (DR.ph===1 || DR.ph===2) wheatWatch(dt);
  if (DR.ph===1 && DR.pendingBind && !G.P.act && dreamCalm()) { DR.pendingBind=false; DR.ph=2; sheavesBow(S,G); return; }
  if (!dreamCalm()) { DR.idle = 0; return; }
  if (DR.ph === 1 && GG.DW.stage) { DSWATH.forEach(([x, z], i) => { if (!DR.got[i] && Math.random() < dt * 5) GG.FX && GG.FX.burst(DF.x + x + (Math.random() - 0.5), hAt(DF.x + x, DF.z + z) + 0.3, DF.z + z + (Math.random() - 0.5), 1, { c: [1, 0.9, 0.55], sp: 0.1, up: 0.7, g: -0.1, life: 1.5, size: 0.07 }); }); return; }
  if (DR.ph === 4 && GG.DW.stage) { const v = (DF.z + 9 - P_().z) / (9 - HTOP[1] - 6), n = Math.min(11, 1 + Math.floor(clamp(v, 0, 1) * 10.4)); for (let i = 0; i < n; i++) starOn(STAR_SEQ[i]); if (Math.hypot((P_().x-DF.x)*1.06,P_().z-DF.z-HTOP[1]) <= 6.75 && !P_().act) starsBow(S, G); return; }
  if ((DR.idle += dt) > 0.7) { DR.idle = 0; dreamField(S, G); } } /* a game picked up again in this step begins the dream anew */
{ const all = Object.keys(steps).map(k => [k, steps[k]]); for (const [k] of all) delete steps[k];
  steps.p_dream = { ch: 1, obj: '요셉이 꿈을 꾸고', list: () => [], enter(S, G, re) { S.q.tut = 'move'; DR.ph = 0; DR.idle = 0; if (re && S.flags.opened) setTimeout(() => { if (Gm().S() === S && S.step === 'p_dream' && DR.ph === 0 && !GG.DW.stage && !GG.Cine.on) dreamField(S, Gm()); }, 0); /* v47 picked up again: the dream opens from the dark, the camp is not shown first */ }, check: () => false, next: 'p_wake' };
  for (const [k, v] of all) steps[k] = v; ORDER = Object.keys(steps); }

// ---- the dreams remembered (창 42:9): a cut inside a later scene, back to the very field and hill the player walked in. No words are added.
/* use as shot.fn / the scene's last callback; the camera itself goes to DF (far from the land), so nothing of the world is touched */
function recall(kind) { Object.assign(DR, kind === 'hill' ? { ph: 4, cel: 1, celBow: 0, t: 100, at: Array.from({ length: 11 }, () => 0) } : { ph: 2, got: [1, 1, 1], rise: 1, pull: 1, bow: 0 }); GG.DW.stage = kind === 'hill' ? hillStage : fieldStage; }
function recallEnd() { if (GG.DW.stage && !GG.DW.on()) GG.DW.stage = null; }
// ------------------------------------------------------------------ v50 THE OFFICERS' DREAMS (창 40:9–19) AND PHARAOH'S (창 41:1–7, 17–24)
/* The dreams used to be told over toys: sticks with green discs, a cup standing in the air, three white drums, cows that shrank to nothing. Now each man
   stands in his own dream and does what he says he did: the vine grows by his side, he presses the grapes, the birds come down to the basket on his head.
   Nothing is said that is not in Genesis 40–41. DN holds how far each thing has come (0–1); the films move it and dreamDyn draws it. */
const DREAM = { x: DWX, z: DWZ - 72 };
const DN = { fat: 0, grow: 0, bloom: 0, ripe: 0, pick: 0, juice: 0, serve: 0, birds: 0, eat: 0, ears: 0, lean: 0, take: 0, wind: 0, swallow: 0 };
const DH = {}; // where the hands of the men of the dream are, read back from their rigs
const dcine = (L, end) => cine(L.map(q => Object.assign({ keepFrame: true }, q)), end); // these pictures are composed by hand
const dk = (t, a, b) => softK((t - a) / (b - a));
// ---- poses (js/human.js inverse kinematics: metres of the body as it stands)
{ const PO = GG.Motion._.P, HU = GG.Human, rch = (rig, sd, p, k, pole) => HU.reach(rig, sd, 'w', p, k, pole), mix3 = (a, b, k) => a.map((v, i) => lerp(v, b[i], k));
  // Left hand holds the stem. The right plucks, squeezes, then supports
  // the foot of the goblet. The baker and king use independent hand poses.
  PO.dreamCup = (r,st,t) => {
    const u=DN.pick,g=DN.serve,br=.005*Math.sin(1.73*t);
    const high=beatWindow(u,.018,.402,.505,.925),over=dk(u,.524,.949);
    const closing=DN.juice>0&&DN.juice<.998?.5-.5*Math.cos(t*6.22):0;
    const support=dk(DN.juice,.843,1), lift=beatWindow(g,.23,2.541,3.976,5.487);
    const bow=beatWindow(g,3.538,5.46,5.779,7.33),release=dk(g,3.775,5.598);
    const close=support*(1-release);
    r.set(B.pelvis,0,0,0);
    r.set(B.chest,.037-.072*high+.104*lift+.234*bow+br,-.084*high,.037*high);
    r.set(B.head,.082+.196*over-.414*high-.114*lift+.175*bow,-.12*high,0);
    const cup=[.096-.042*lift,1.073+.083*lift+br,.289+.143*lift];
    const resting=[-.189,.93+br,.173], reach=[-.192,1.945,.207];
    const crush=[.048,1.484+br-.035*closing,.33];
    const under=[-.021,.968+.064*lift+br,.34+.137*lift];
    const right=mix3(mix3(mix3(resting,reach,high),crush,over),under,support);
    right[0]-=.232*Math.sin(Math.PI*support);
    const pole=[.743,-1,-.498];
    rch(r,'L',cup,1-release,pole);
    rch(r,'R',right,(1-release)*dk(u,0,.165),pole);
    turnPalm(r,'R',-1,close);
  };
  PO.dreamCup.up=true;
  PO.dreamReceive=(r,st,t)=>{
    const g=DN.serve,br=.006*Math.sin(1.49*t);
    const take=dk(g,.923,2.83),draw=dk(g,4.17,6.421),lift=dk(g,5.03,6.726);
    const weight=take*(1-draw);
    r.set(B.pelvis,0,0,0);
    r.set(B.chest,.018+.091*weight+br,.033*draw,0);
    r.set(B.head,.04+.157*dk(g,.48,2.29)+.079*draw+br,0,0);
    rch(r,'R',[-.05,1.027+.177*lift+br,.454-.124*draw],take,[.59,-1,-.537]);
    rch(r,'L',[.053,1.138+.126*lift+br,.399-.128*draw],take,[.61,-1,-.539]);
    turnPalm(r,'R',-1,take);
  };
  PO.dreamReceive.up=true;
  /* three baskets on the head: the back straight, one hand up to steady them */
  PO.dreamLoad = (rig, st, t) => { const sw = Math.sin(t * 1.1) * 0.02, e = DN.birds; rig.set(B.pelvis, 0, 0, sw * 0.5); rig.set(B.chest, -0.02, 0, sw); rig.set(B.head, 0.02, 0, -sw); rch(rig, 'R', [-0.2, 1.9, 0.06], 1, [1, -0.2, -0.3]); rch(rig, 'L', mix3([0.24, 0.92, 0.16], [0.42 + Math.sin(t * 9) * 0.1, 1.86 + Math.sin(t * 7) * 0.08, 0.2], dk(e, 0.45, 0.8)), 1); };
  if (GG.Motion.HOLD_IK_OFF) { GG.Motion.HOLD_IK_OFF.add('dreamCup'); GG.Motion.HOLD_IK_OFF.add('dreamReceive'); GG.Motion.HOLD_IK_OFF.add('dreamLoad'); } }
// ---- the vine
const VBR = [[-1, 0.12, -0.34], [0.08, 0.3, 0.2], [1, -0.06, 0.42]]; // three branches: which way, how high, how far forward
const vineAt = (b, u) => { const [dx, dy, dz] = VBR[b], s = Math.sin(u * 2.6 + b) * 0.07; return [dx * u * 1.45 + s, 1.32 + (0.62 + dy) * Math.sin(u * 1.9) + u * 0.16, dz * u + Math.cos(u * 3 + b) * 0.08]; };
function tube(g, f, n, r0, r1, c, seg) { const S = seg || 8; g.surf((u, v) => { const k = v * n / (n), p = f(k), q = f(Math.min(1, k + 0.02)), o = f(Math.max(0, k - 0.02)); let d = [q[0] - o[0], q[1] - o[1], q[2] - o[2]]; const l = Math.hypot(...d) || 1; d = d.map(v2 => v2 / l); const a0 = Math.abs(d[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0]; let x = [a0[1] * d[2] - a0[2] * d[1], a0[2] * d[0] - a0[0] * d[2], a0[0] * d[1] - a0[1] * d[0]]; const xl = Math.hypot(...x); x = x.map(v2 => v2 / xl); const y = [d[1] * x[2] - d[2] * x[1], d[2] * x[0] - d[0] * x[2], d[0] * x[1] - d[1] * x[0]], a = u * Math.PI * 2, R0 = lerp(r0, r1, k) * (1 + 0.14 * Math.sin(a * 3 + k * 16)); return [0, 1, 2].map(i => p[i] + (x[i] * Math.cos(a) + y[i] * Math.sin(a)) * R0); }, S, n, { c, ds: true, j: 0.04 }); }
const vineWood = () => mk('dVineT', g => { for (let i = 0; i < 2; i++) tube(g, k => { const a = k * 5 + i * Math.PI; return [Math.sin(a) * 0.075 * (1 - k * 0.4), k * 1.42 - 0.08, Math.cos(a) * 0.075 * (1 - k * 0.4)]; }, 16, 0.105, 0.062, (x, y, z) => mixHex(0x7a5a4a, 0xb08e74, clamp(y * 0.6 + 0.25 * Math.sin(y * 22 + x * 30), 0, 1)), 9); g.sph(0.085, 9, 7, { at: [0, 1.34, 0], c: 0xa08068, s: [1, 0.9, 1] }); for (let i = 0; i < 6; i++) { const a = i * 1.05; tube(g, k => [Math.sin(a) * (0.08 + k * 0.42), 0.1 - k * 0.16 + 0.04 * Math.sin(k * 5), Math.cos(a) * (0.08 + k * 0.42)], 5, 0.06, 0.012, 0x5a4038, 6); } });
const vineArm = b => mk('dVineA' + b, g => { tube(g, k => { const p = vineAt(b, k), o = vineAt(b, 0); return [p[0] - o[0], p[1] - o[1], p[2] - o[2]]; }, 16, 0.058, 0.016, (x, y) => mixHex(0x8a6850, 0xa39c5a, clamp(Math.hypot(x, y) * 0.6, 0, 1)), 8); });
/* a vine leaf: five lobes, a fold along the middle, paler veins */
function vleaf(g, at, s, ry, rx, c) { const L = [[0, 1], [0.34, 0.55], [0.86, 0.5], [0.6, 0.08], [0.72, -0.42], [0.2, -0.3], [0, -0.12], [-0.2, -0.3], [-0.72, -0.42], [-0.6, 0.08], [-0.86, 0.5], [-0.34, 0.55]], M = m4trs(m4(), at[0], at[1], at[2], ry, rx, 0, s, s, s), P = [], N = [], C = []; for (let i = 0; i < 12; i++) { const a = L[i], b = L[(i + 1) % 12], h = p => -0.22 * Math.abs(p[0]) - 0.1 * p[1] * p[1]; for (const [p, k] of [[[0, 0.1], 0], [a, 1], [b, 1]]) { P.push(p[0], h(p), p[1]); N.push(-p[0] * 0.3, 1, 0.12); C.push(k ? mixHex(c, 0x2f5a34, i % 2 ? 0.3 : 0.02) : mixHex(c, 0xe8f0a0, 0.45)); } } P.cols = C; g._emit(P, N, { m: M, j: 0.03, sw: 0.25 }); }
const vineLeaves = b => mk('dVineL' + b, (g, M, r) => { const o = vineAt(b, 0); for (let i = 0; i < 30; i++) { const u = 0.08 + i / 30 * 0.95, p = vineAt(b, Math.min(1, u)), a = i * 2.4, q = 0.1 + r() * 0.12; vleaf(g, [p[0] - o[0] + Math.cos(a) * q, p[1] - o[1] + 0.05 + r() * 0.12, p[2] - o[2] + Math.sin(a) * q], 0.1 + r() * 0.075, Math.atan2(Math.cos(a), Math.sin(a) + 0.5) + (r() - 0.5) * 0.7, 0.95 + r() * 0.55, [0x5a8f3e, 0x6c9e48, 0x4a7f3c, 0x86ab52][i % 4]); }
  for (let i = 0; i < 3; i++) { const p = vineAt(b, 0.35 + i * 0.28); tube(g, k => [p[0] - o[0] + Math.cos(k * 16) * 0.035 * (1 - k * 0.5), p[1] - o[1] - k * 0.26, p[2] - o[2] + 0.06 + Math.sin(k * 16) * 0.035 * (1 - k * 0.5)], 18, 0.006, 0.003, 0xa9c860, 4); } });
const CL = [[0, 0.62], [0, 0.96], [1, 0.6], [1, 0.98], [2, 0.58], [2, 0.96]]; // the clusters: branch, how far along it
const clusterAt = i => { const p = vineAt(...CL[i]); return [p[0] + (i % 2 ? 0.02 : -0.03), p[1] - 0.05, p[2] + 0.07]; };
const vineBloom = () => mk('dVineB', (g, M, r) => { for (let i = 0; i < 34; i++) { const y = i / 34, a = i * 2.4, q = 0.055 * Math.sqrt(1 - y); g.sph(0.017, 5, 4, { at: [Math.cos(a) * q, -y * 0.24, Math.sin(a) * q], c: i % 4 ? 0xfffbe0 : 0xf2f0a8, j: 0 }); } });
const grapeC = k => mk('dGrape' + k, (g, M, r) => { for (let i = 0; i < 46; i++) { const y = (i + 0.4) / 46, a = i * 2.39996, q = 0.105 * Math.pow(Math.sin(Math.min(1, y * 1.15 + 0.22) * Math.PI), 0.7), c = k ? [0x5a2a72, 0x6e3488, 0x4a225e, 0x8a4498][i % 4] : [0x9cc45c, 0xb0d070][i % 2]; g.sph(0.031 + r() * 0.005, 9, 7, { at: [Math.cos(a) * q, -0.03 - y * 0.3, Math.sin(a) * q], c: (x, yy, z) => mixHex(c, 0xffffff, clamp(yy * 14 - 0.05, 0, 0.42)), j: 0.03 }); } tube(g, t => [0, 0.09 - t * 0.12, 0], 3, 0.009, 0.007, 0x7a8a3c, 5); });
const gobletM = () => mk('dCup', g => { const c = (x, y) => mixHex(0xb07a1e, 0xffe08a, 0.5 + 0.5 * Math.sin(Math.atan2(x, 0.03) * 3 + y * 30)); g.lathe([[0.001, 0], [0.052, 0.002], [0.056, 0.01], [0.03, 0.022], [0.012, 0.035], [0.011, 0.062], [0.019, 0.07], [0.012, 0.078], [0.03, 0.092], [0.058, 0.118], [0.068, 0.155], [0.071, 0.196], [0.066, 0.197], [0.062, 0.156], [0.05, 0.122], [0.001, 0.1]], 28, { c, j: 0 }); for (let i = 0; i < 10; i++) { const a = i * 0.628; g.sph(0.007, 6, 4, { at: [Math.cos(a) * 0.0695, 0.17, Math.sin(a) * 0.0695], c: i % 2 ? 0x2c5aa0 : 0xc84a3a, j: 0 }); } });
const wineM = () => mk('dWine', g => { g.cyl(0.0605, 0.0605, 0.003, 22, { c: 0x7a1c48, j: 0 }); });
// ---- the baskets
const basketM = () => mk('dBasket', g => { /* white wicker: rows of weave going round, a rolled rim */ const n = 9; for (let k = 0; k < n; k++) { const y = 0.016 + k * 0.03, r0 = 0.27 + 0.075 * Math.sin(k / n * 1.4); g.surf((u, v) => { const a = u * 6.2832, b = v * 6.2832, w = r0 + 0.009 * Math.sin(a * 13 + (k % 2) * Math.PI) + Math.cos(b) * 0.015; return [Math.cos(a) * w, y + Math.sin(b) * 0.017, Math.sin(a) * w]; }, 52, 6, { c: k % 2 ? 0xf7f0de : 0xe9dec4, j: 0.03, ds: true }); }
  g.surf((u, v) => { const a = u * 6.2832, b = v * 6.2832, w = 0.352 + Math.cos(b) * 0.021; return [Math.cos(a) * w, 0.28 + Math.sin(b) * 0.021 + 0.006 * Math.sin(a * 24), Math.sin(a) * w]; }, 60, 7, { c: 0xfffaf0, j: 0.02, ds: true }); g.cyl(0.27, 0.27, 0.02, 24, { at: [0, 0.01, 0], c: 0xe0d2b4 }); });
const LOAF = Array.from({ length: 15 }, (_, i) => { const l = i < 8 ? 0 : i < 13 ? 1 : 2, n = [8, 5, 2][l], a = i * 2.39996 + l, q = [0.23, 0.13, 0.05][l]; return { x: Math.cos((i % n) / n * 6.283 + l) * q, y: 0.27 + l * 0.075, z: Math.sin((i % n) / n * 6.283 + l) * q, ry: a, k: i % 4 }; });
const loafM = k => mk('dLoaf' + k, (g, M, r) => { const crust = (x, y, z) => mixHex(0xe9b45c, 0x9a5420, clamp(0.4 + y * 9 + 0.2 * Math.sin(x * 60), 0, 1));
  if (k === 0) { g.sph(0.1, 14, 9, { s: [1, 0.56, 1], c: crust, j: 0.02 }); for (let i = 0; i < 22; i++) { const a = i * 2.4, q = Math.sqrt(i / 22) * 0.065; g.sph(0.006, 5, 4, { at: [Math.cos(a) * q, 0.054 - q * q * 4, Math.sin(a) * q], c: 0xfff0cc, j: 0 }); } }
  else if (k === 1) { for (let i = 0; i < 6; i++) g.sph(0.042, 10, 7, { at: [(i - 2.5) * 0.036, 0.006, (i % 2 ? 1 : -1) * 0.02], s: [1.05, 0.95, 1.25], ry: i % 2 ? 0.7 : -0.7, c: crust, j: 0.02 }); }
  else if (k === 2) { g.surf((u, v) => { const a = u * 6.2832, b = v * 6.2832; return [Math.cos(a) * (0.066 + 0.032 * Math.cos(b)), 0.03 * Math.sin(b), Math.sin(a) * (0.066 + 0.032 * Math.cos(b))]; }, 26, 9, { c: crust, j: 0.02, ds: true }); }
  else { g.lathe([[0.001, -0.02], [0.095, -0.016], [0.105, 0.012], [0.08, 0.026], [0.001, 0.03]], 20, { c: crust, j: 0.02 }); for (let i = 0; i < 7; i++) g.sph(0.017, 6, 5, { at: [Math.cos(i * 0.9) * 0.05, 0.034, Math.sin(i * 0.9) * 0.05], c: 0x8a3a22, j: 0 }); } });
const FLOCK = []; let flockT = 0;
function birdsTick(t, hx, hy, hz) { if (!FLOCK.length) for (let i = 0; i < 9; i++) FLOCK.push({ rig: new Rig(AB.dove), M: m4(), st: { seed: i * 1.7 }, a: i * 0.7, r: 6 + (i % 4) * 1.6, x: 0, y: 0, z: 0, i }); const dt = clamp(t - flockT, 0, 0.1), jump = Math.abs(t - flockT) > 0.5; flockT = t;
  for (const b of FLOCK) { const land = b.i < 5, k = land ? dk(DN.birds, 0.12 + b.i * 0.09, 0.42 + b.i * 0.09) : 0, a = b.a + t * (0.75 + b.i * 0.05), R0 = lerp(9, b.r * 0.55, dk(DN.birds, 0, 0.5)), fl = [hx + Math.cos(a) * R0, hy + 1.3 + (b.i % 3) * 0.7 + Math.sin(t * 1.3 + b.i) * 0.3, hz + Math.sin(a) * R0], pa = b.i * 1.2566 + 0.5, pr = b.i % 2 ? 0.33 : 0.12, pe = [hx + Math.cos(pa) * pr, hy + (b.i % 2 ? 0.0 : 0.13), hz + Math.sin(pa) * pr], tx = fl.map((v, j) => lerp(v, pe[j], k)), ox = b.x, oz = b.z; b.x = tx[0]; b.y = tx[1]; b.z = tx[2];
    const f = k > 0.985 ? pa + Math.PI * 0.5 + 0.9 : Math.atan2(b.x - ox, b.z - oz), cur = b.f === undefined || jump ? -a : b.f, want = Math.hypot(b.x - ox, b.z - oz) > 0.001 || k > 0.98 ? f : cur; let d = want - cur; while (d > Math.PI) d -= 6.2832; while (d < -Math.PI) d += 6.2832; b.f = cur + d * Math.min(1, dt * 9); b.st.fly = k < 0.97; b.st.graze = k >= 0.97; b.st.speed = 0; if (jump) b.rig.cut = 1; animAnimal(b.rig, b.st, t); b.rig.update(m4trs(b.M, b.x, b.y, b.z, b.f, 0, 0, 1.35, 1.35, 1.35)); } }
// ---- all of it, drawn
const handW = (n, s) => { const w = n && n.rig && n.rig.world && n.rig.world[s === 'L' ? B.handL : B.handR]; return w && isFinite(w[13]) ? [w[12], w[13], w[14]] : null; };
function dreamDyn(list, S, G, t) {
  const fx = RT.dreamFx; if (!fx) return; const x = DREAM.x, z = DREAM.z, h = hAt(x, z) - 0.03;
  if (fx === 'ears') earsDraw(list, t);
  if (fx === 'vine') { const g = DN.grow, tk = 0.12 + 0.88 * dk(g, 0, 0.42), wd = 0.45 + 0.55 * dk(g, 0, 0.5), sway = Math.sin(t * 0.9) * 0.012; list.push({ mesh: vineWood(), m: mat('dvT', x, h, z, 0, 0, sway, wd, tk, wd) });
    const top = h + 1.32 * tk; for (let b = 0; b < 3; b++) { const k = dk(g, 0.3 + b * 0.1, 0.72 + b * 0.1), o = vineAt(b, 0), Mx2 = [x + o[0] * wd, top - 0.0, z + o[2] * wd]; if (k <= 0.01) continue; list.push({ mesh: vineArm(b), m: mat('dvA' + b, Mx2[0], Mx2[1], Mx2[2], 0, 0, sway, k, k, k) }); const lk = dk(g, 0.45 + b * 0.1, 1) ; if (lk > 0.01) list.push({ mesh: vineLeaves(b), m: mat('dvL' + b, Mx2[0], Mx2[1], Mx2[2], 0, 0, sway * 1.6, k, k * (0.6 + 0.4 * lk), k) }); }
    for (let i = 0; i < 6; i++) { const p = clusterAt(i), q = i * 0.05, bl = dk(DN.bloom, q, 0.55 + q) * (1 - dk(DN.ripe, q, 0.25 + q)), gr = dk(DN.ripe, 0.1 + q, 0.6 + q), rp = DN.ripe > 0.52 + q, at = [x + p[0], h + p[1], z + p[2]], sw = Math.sin(t * 1.1 + i) * 0.05; if (bl > 0.01) list.push({ mesh: vineBloom(), m: mat('dvB' + i, at[0], at[1], at[2], 0, sw, 0, bl), emis: [0.3, 0.28, 0.16] });
      const gone = i === DN.took && DN.take>.001 ? 1 : 0; if (gr > 0.01 && gone < 0.98) list.push({ mesh: grapeC(rp ? 1 : 0), m: mat('dvG' + i, at[0], at[1], at[2], i, sw, 0, gr * (0.75 + 0.35 * dk(DN.ripe, 0.4 + q, 0.8 + q)) * (1 - gone)), emis: rp ? [0.05, 0.015, 0.07] : [0.03, 0.05, 0.01] }); }
    const n=G.npc('cupbearer'),L=n&&n.act==='dreamCup'&&handW(n,'L'),R1=L&&handW(n,'R');
    if(L){
      const f=n.face,fx2=Math.sin(f),fz2=Math.cos(f);
      const ruler=G.npc('pharaoh'),other=ruler?.act==='dreamReceive'&&handW(ruler,'L');
      const handOver=other?dk(DN.serve,3.038,3.712):0;
      const offer=dk(DN.serve,1.04,2.672);
      const settle=dk(DN.serve,4.245,6.478);
      const cx=lerp(L[0]+fx2*(.087+.041*offer)-fz2*.039,other?other[0]-.128+.011*settle:0,handOver);
      const cz=lerp(L[2]+fz2*.087+fx2*.041,other?other[2]-.049:0,handOver);
      const cy=lerp(L[1]-.072+.018*offer,other?other[1]-.058-.016*settle:0,handOver);
      DH.cup=[cx,cy+.215,cz];
      list.push({mesh:gobletM(),m:mat('dcup',cx,cy,cz,f,0,0,1.25),emis:[.16,.11,.03]});
      const w=DN.juice;
      if(w>.02)list.push({mesh:wineM(),m:mat('dwine',cx,cy+(.13+.055*w)*1.25,cz,0,0,0,(.72+.28*w)*1.22)});
      if(DN.take>.001&&w<.976&&R1){
        const p=clusterAt(5),u=DN.take;
        const s=lerp(1.1,.766,dk(DN.pick,.464,.994))*(1-.405*w)*(1-dk(w,.717,.976));
        const grip=[lerp(x+p[0],R1[0]+fx2*.064,u),lerp(h+p[1],R1[1]+.016,u),lerp(z+p[2],R1[2]+fz2*.064,u)];
        list.push({mesh:grapeC(1),m:mat('dheld',...grip,5-.66*w,.058*u,0,s)});
        if(w>.032&&w<.883){
          const stream=mk('dJuice',g=>g.sph(1,9,8,{c:0x852246,j:0}));
          const liquid=cy+(.13+.055*w)*1.25;
          for(let i=0;i<3;i++){
            const k=(t*1.92+i/3)%1, vol=Math.sin(k*Math.PI)**.37;
            const r=(.009+.0017*Math.sin(t*6.22))*vol;
            list.push({mesh:stream,m:mat('dJuice'+i,
              lerp(grip[0],cx,k),lerp(grip[1]-.26*s,liquid,k*k),lerp(grip[2],cz,k),0,0,0,r,r*(1.27+1.88*k),r)});
          }
        }
      }
    }
  }
  if (fx === 'sheaves') { for (let i = 0; i < 12; i++) { const center = i === 11, a = i / 11 * Math.PI * 2, R0 = center ? 0 : 2.2, sx = x + Math.cos(a) * R0, sz = z + Math.sin(a) * R0;
      const bow = center ? 0 : (RT.dreamK || 0) * 0.55, ry = Math.atan2(x - sx, z - sz);
      list.push({ mesh: mk('sheaf', g => { g.cyl(0.18, 0.26, 1.0, 8, { base: true, c: 0xe2b844, j: 0.06 }); g.cyl(0.27, 0.27, 0.07, 8, { at: [0, 0.55, 0], c: 0xb88a2a }); for (let q = 0; q < 8; q++) g.cyl(0.02, 0.03, 0.4, 3, { at: [Math.cos(q) * 0.12, 1.12, Math.sin(q) * 0.12], rx: Math.sin(q) * 0.3, rz: Math.cos(q) * 0.3, c: 0xf0d060 }); }),
        m: mat('shf' + i, sx, hAt(sx, sz), sz, ry, bow, 0, center ? 1.25 : 1), emis: center ? [0.4, 0.32, 0.1] : [0.18, 0.14, 0.05] }); } }
  if (fx === 'baskets') { const n = G.npc('baker'), w = n && n.rig && n.rig.world && n.rig.world[B.head]; if (!w || n.act !== 'dreamLoad') return; const hy = w[13] + 0.27, tl = Math.sin(t * 1.1) * 0.012; for (let i = 0; i < 3; i++) list.push({ mesh: basketM(), m: mat('dbk' + i, w[12] + Math.sin(t * 1.1 + i * 0.4) * 0.008 * (i + 1), hy + i * 0.295, w[14], i * 0.4, tl, tl, 1 - i * 0.035), emis: [0.17, 0.15, 0.1] }); const ty = hy + 0.59; DH.top = [w[12], ty + 0.31, w[14]];
    LOAF.forEach((o, i) => { const gone = dk(DN.eat, i / 15 * 0.86, i / 15 * 0.86 + 0.14); if (gone < 0.98) list.push({ mesh: loafM(o.k), m: mat('dlf' + i, w[12] + o.x * 0.92, ty + o.y - gone * 0.03, w[14] + o.z * 0.92, o.ry, 0, 0, 1 - gone * 0.85) }); }); if (DN.birds > 0) birdsTick(t, DH.top[0], DH.top[1], DH.top[2]); }
}
function dreamSkinned(list) { for (const c of RT.cows) if (!c.off && c.gone < 0.98) list.push({ mesh: c.mesh, bones: c.rig.bones, outline: c.gone < 0.05, tint: c.tint, gone: c.gone, emis: c.gone > 0 ? [0.5 * c.gone, 0.34 * c.gone, 0.12 * c.gone] : undefined });
  if (RT.dreamFx === 'baskets' && DN.birds > 0 && FLOCK.length) { const m = Gm().animalMesh('dove', 'plain'); for (const b of FLOCK) list.push({ mesh: m, bones: b.rig.bones, outline: true, tint: [0.34, 0.3, 0.36] }); } }
/* on his throne he sits; by the river of his dream he stands (창 41:17) */
const kingUp = on => { const p = Gm().npc('pharaoh'); if (p) p.d.sit = !on; };
const dreamReset = o => Object.assign(DN, { grow: 0, bloom: 0, ripe: 0, pick: 0, take: 0, took: 5, juice: 0, serve: 0, birds: 0, eat: 0, ears: 0, lean: 0, wind: 0, swallow: 0 }, o || {});
const motes = (x, y, z, n, c, r, o) => { for (let i = 0; i < n; i++) Gm().FX.burst(x + (Math.random() - 0.5) * r, y + (Math.random() - 0.5) * r * 0.7, z + (Math.random() - 0.5) * r, 1, Object.assign({ c, sp: 0.12, up: 0.3, g: -0.06, life: 2, size: 0.05, a: 0.9 }, o || {})); };
/* the men of the dream go back to the cell when it is over */
const cellAgain = () => { place('cupbearer', CELL[3][0] - 1.1, CELL[3][1] - 0.2, 0); place('baker', CELL[3][0] + 1.1, CELL[3][1] - 0.4, 0); if (Gm().S().step === 'c3_dreams') return; const p = Gm().npc('pharaoh'); if (p) p.forceVis = undefined; };
// Joseph is already at the edge of the dream. Begin the walk while the
// cup or basket fills the frame. A skipped close-up passes on its actual
// elapsed time, so the first visible step still starts from the last mark.
function prayerApproach(p,x,z,face,duration){
  const walk=followThrough(p,x,z,0,duration,face);
  let elapsed=0,last=0,continuation,praying=false;
  p.spd=p.travelSpeed=0;
  return {
    // Track the actual stride in the reverse shot. Looking past his
    // shoulder lined the baskets up with his own head on narrow screens.
    frame:{
      cam:()=>[p.x+2.8,p.y+1.124,p.z+.12],cam2:()=>[p.x+1.308,p.y+1.438,p.z-1.289],
      look:()=>[p.x,p.y+1.06,p.z-.079],look2:()=>[p.x,p.y+1.417,p.z-.086],
      fov:.79
    },
    begin(t){elapsed=Math.max(0,t);walk(elapsed);},
    arrive(t){
      last=t;
      const at=elapsed+t;
      walk(at);
      if(!praying&&at>=duration+.069){
        cpose('dreamPetition',1.81,true);
        praying=true;
      }
    },
    onward(t){
      if(continuation==null)continuation=last;
      this.arrive(continuation+t);
    },
    end(){p.spd=p.travelSpeed=0;cpose(null);}
  };
}
// The camera follows a single physical cup. Leave time to feel the weight
// change between the hands. Reading slowly or skipping retains the completed
// fraction of each walk in the following shot.
function vineDelivery(G,x,z,ph) {
  const cluster=clusterAt(5),tx=x+cluster[0]-.194,tz=z+cluster[2]+.309;
  const fx=ph[0]-.95, fz=ph[1], entry=2.3, heading=Math.PI+.479;
  let n,begin,carry,elapsed=0,travel=0,before=0,leg=-1,arrival;
  function nearVine(shot,t){
    if(shot!==leg){before=elapsed;leg=shot;}
    elapsed=before+t;
    begin(elapsed);
  }
  function step(t) {
    travel=clamp(t,0,3.186);
    carry(travel);
    DN.serve=Math.max(0,t-3.186);
  }
  return {
    start(){
      n=place('cupbearer',x+entry,z+3,Math.atan2(-entry,-3),{act:'dreamCup'});
      n.atWork=true;
      begin=actorPath(n,[[0,n.x,n.z,0,0],[2.6,tx,tz,0,0]],
        t=>lerp(heading,Math.PI,dk(t,1.67,2.552)));
      carry=actorPath(n,[[0,tx,tz,0,0],[.56,tx,tz,0,0],[2.73,fx,fz,0,0],[3.186,fx,fz,0,0]],
        t=>Math.PI-2.47*dk(t,.026,.792)+.8992*dk(t,2.371,3.18));
    },
    nearVine,
    press(t){if(t<4.281)nearVine(4,t);else step(t-4.281);},
    introduce(){
      DN.pick=DN.take=DN.juice=1;arrival=travel;
      kingUp(1);
      place('pharaoh',ph[0]+.12,ph[1],-Math.PI/2,{act:'dreamReceive',vis:true,dy:.001});
    },
    offer(t){step(arrival+t);},
    camera(){
      // A gentle dolly along the line of travel, independent of the
      // steward's pivot. Following his facing would spin the camera.
      const c=DH.cup||[tx,n.y+1.174,tz],a=Math.PI-.458*dk(travel,0,3.18);
      return [c[0]-1.271*Math.cos(a)+.472*Math.sin(a),
        c[1]+.271,c[2]+1.271*Math.sin(a)+.472*Math.cos(a)];
    },
    end(){if(n){n.atWork=false;n.cineSpeed=0;} DH.cup=null;}
  };
}
function vineVision(S, G) { const x = DREAM.x, z = DREAM.z, h = hAt(x, z), P = G.P; dreamReset({ grow: .02 });
  const approach=prayerApproach(P,x-.9,z+2.6,Math.PI-.3,3.837);
  const ph = [x + 3.6, z + 2.9], pour=vineDelivery(G,x,z,ph); GG.DW.look('night'); GG.DW.look('vine', 26);
  dcine([
    { fn: () => { RT.dreamFx = 'vine'; pour.start(); }, cam: [x + 3.9, h + 1.75, z + 7.6], cam2: [x + 2.9, h + 1.6, z + 6.2], look: [x + 0.9, h + 1.15, z], fov: 0.8, dur: 7.5, fadeIn: 1.4, music: 'j_dream', t: '「내가 꿈에 보니 내 앞에 포도나무가 있는데」', ref: '창세기 40:9', each: t => { DN.grow = 0.12 + 0.32 * dk(t, 0.6, 7.5); if (Math.random() < 0.4) motes(x, h + 0.5, z, 1, [1, 0.92, 0.72], 1.6); } },
    { cam: [x - 2.9, h + 0.75, z + 4.2], cam2: [x - 2.2, h + 1.35, z + 3.7], look: [x, h + 1.2, z], look2: [x + 0.1, h + 1.75, z], fov: 0.8, dur: 7.5, t: '「그 나무에 세 가지가 있고」', ref: '창세기 40:10', each: t => { pour.nearVine(1,t); DN.grow = 0.44 + 0.56 * dk(t, 0, 6.6); } },
    { cam: [x + 2.17, h + 2.05, z - .966], cam2: [x + 2.67, h + 1.84, z - .294], look: () => { const p = clusterAt(5); return [x + p[0], h + p[1] - .107, z + p[2]]; }, fov: .49, dur: 9, t: '「싹이 나서 꽃이 피고 포도송이가 익었고」', ref: '창세기 40:10', sfx: 'insight', each: t => { pour.nearVine(2,t); DN.grow = 1; DN.bloom = dk(t, 0, 3.4); DN.ripe = dk(t, 3.6, 9); if (t < 4.4 && Math.random() < 0.5) motes(x + 0.3, h + 2, z + 0.4, 1, [1, 0.96, 0.86], 1.6, { up: 0.12, size: 0.035 }); } },
    { fn: () => { DN.bloom = 1; DN.ripe = 1; DN.took = 5; DN.pick = .02; }, cam: [x+3.3,h+1.544,z-.553], cam2: [x+2.964,h+1.576,z-.513], look: [x+1.22,h+1.421,z+.677], fov: .763, dur: 8.5, t: '「내 손에 바로의 잔이 있기로 내가 포도를 따서」', ref: '창세기 40:11', each: t => { pour.nearVine(3,t); DN.pick = 0.02 + 0.98 * dk(t, 0.6, 5.2); DN.take = dk(DN.pick,.405,.502); if (t > 2.69 && !DN._rs) { DN._rs = 1; G.sfx('rustle', { vol: 0.6 }); } if (t < 1) DN._rs = 0; DN.juice = 0.02 * (t > 5.4 ? 1 : 0); } },
    { cam: pour.camera, look: () => { const c=DH.cup||[x,h+1.3,z]; return [c[0],c[1]+.022,c[2]]; }, fov: .517, dur: 7.5, t: '「그 즙을 바로의 잔에 짜서」', ref: '창세기 40:11', sfx: 'pour', each: t => { DN.pick = DN.take = 1; DN.juice = .02 + .98 * dk(t,.207,4.21); pour.press(t);  } },
    { fn: pour.introduce, cam: [ph[0]-.46,h+1.446,ph[1]+3.542], cam2: [ph[0]-.416,h+1.337,ph[1]+3.042], look: [ph[0]-.386,h+1.246,ph[1]], fov: .72, dur: 7.5, t: '「그 잔을 바로의 손에 드렸노라」', ref: '창세기 40:11', each: t => { approach.begin(t-4.99); pour.offer(t); if (Math.random() < 0.3) motes(ph[0] - 0.4, h + 1.4, ph[1], 1, [1, 0.88, 0.6], 1.4); } },
    { fn: () => { pour.end(); RT.godRay = 0.01; const p = G.npc('pharaoh'); if (p) p.forceVis = false; place('cupbearer', x + 60, z, 0); G.sfx('insight', { pitch: 0.6 }); }, ...approach.frame, dur: 7, t: '「해석은 하나님께 있지 아니하니이까」', ref: '창세기 40:8', e: 'solemn', each: t => { approach.arrive(t); RT.godRay = Math.min(1, t / 4); } },
    { cam: [x + 0.2, h + 1.6, z + 5.4], cam2: [x + 0.2, h + 1.75, z + 4.2], look: [x, h + 1.8, z], fov: 0.86, dur: 8.5, t: '「세 가지는 사흘이라」', ref: '창세기 40:12', e: 'solemn', each: t => { approach.onward(t); GG.DW.dawn = Math.pow(Math.max(0, Math.sin(clamp((t - 0.3) / 7.8, 0, 0.999) * 3 % 1 * Math.PI)), 0.8) * 0.9; const b = Math.min(2, Math.floor(clamp((t - 0.3) / 7.8, 0, 0.999) * 3)); const p = vineAt(b, 0.5 + Math.random() * 0.5); if (Math.random() < 0.7) motes(x + p[0], h + p[1], z + p[2], 1, [1, 0.9, 0.55], 0.3, { size: 0.07 }); } },
  ], () => { RT.dreamFx = null; RT.godRay = 0; GG.DW.dawn = 0; approach.end(); pour.end(); dreamReset(); S.q.dreamGo = null; S.q.cupSeen = 1; GG.DW.exit(() => cupTell(S, G)); cellAgain(); const p = G.npc('pharaoh'); if (p) { (kingUp(0), place('pharaoh', p.d.x, p.d.z, 0, { sit: true })); p.forceVis = undefined; } });
}
function basketVision(S, G) { const x = DREAM.x, z = DREAM.z, h = hAt(x, z), bx = x, bz = z + 0.6; dreamReset(); GG.DW.look('night'); GG.DW.look('dread', 18); const hd = () => DH.top || [bx, h + 2.9, bz];
  const approach=prayerApproach(G.P,x-1.9,z+3.3,2.6,3.472);
  dcine([
    { fn: () => { RT.dreamFx = 'baskets'; place('baker', bx, bz, 0.25, { act: 'dreamLoad' }); }, cam: [x + 2.4, h + 1.35, z + 6.4], cam2: [x + 1.6, h + 1.4, z + 4.9], look: [bx, h + 1.65, bz], fov: 0.8, dur: 7.5, fadeIn: 1.4, music: 'j_dread', t: '「나도 꿈에 보니 흰 떡 세 광주리가 내 머리에 있고」', ref: '창세기 40:16' },
    { cam: () => { const c = hd(); return [c[0] + 1.35, c[1] + 0.75, c[2] + 1.45]; }, cam2: () => { const c = hd(); return [c[0] + 1.0, c[1] + 0.62, c[2] + 1.2]; }, look: () => { const c = hd(); return [c[0], c[1] - 0.16, c[2]]; }, fov: 0.62, dur: 7.5, t: '「그 윗광주리에 바로를 위하여 만든 각종 구운 식물이 있는데」', ref: '창세기 40:17', each: t => { DN.birds = 0.1 * dk(t, 4, 7.5); } },
    { cam: [x - 2.5, h + 1.0, z + 4.3], cam2: [x - 1.9, h + 1.2, z + 3.5], look: () => { const c = hd(); return [c[0], c[1] - 0.25, c[2]]; }, fov: 0.84, dur: 7, sfx: 'flap', t: '「새들이 내 머리의 광주리에서」', ref: '창세기 40:17', each: t => { DN.birds = 0.1 + 0.7 * dk(t, 0, 6.5); if (Math.random() < 0.05) G.sfx('flap', { vol: 0.4, pitch: 0.8 + Math.random() * 0.4 }); } },
    { cam: () => { const c = hd(); return [c[0] - 1.15, c[1] + 0.5, c[2] + 1.05]; }, look: () => { const c = hd(); return [c[0], c[1] + 0.02, c[2]]; }, fov: 0.62, dur: 8, t: '「그것을 먹더라」', ref: '창세기 40:17', each: t => { approach.begin(t-5.828); DN.birds = 0.8 + 0.2 * dk(t, 0, 2); DN.eat = dk(t, 0.6, 8); const c = hd(); if (Math.random() < 0.5) G.FX.burst(c[0] + (Math.random() - 0.5) * 0.4, c[1] + 0.05, c[2] + (Math.random() - 0.5) * 0.4, 2, { c: [0.9, 0.7, 0.4], sp: 0.7, up: 0.7, g: 5, life: 0.6, size: 0.025 }); } },
    { fn: () => { DN.birds = 1; DN.eat = 1; G.sfx('insight', { pitch: 0.45 }); }, ...approach.frame, dur: 8.5, t: '「세 광주리는 사흘이라」', ref: '창세기 40:18', e: 'solemn', each: t => { approach.arrive(t); RT.godRay = Math.min(0.35, t / 9); } },
  ], () => { RT.dreamFx = null; RT.godRay = 0; approach.end(); dreamReset(); GG.DW.look('night'); S.q.dreamGo = null; S.q.bakeSeen = 1; GG.DW.exit(() => bakerTell(S, G)); cellAgain(); });
}

/* the story goes straight from the telling into the dream (the 「꿈의 세계」 button stays for a game that was closed in between) */
function intoDream(S, G, k) { S.q.dreamGo = k; G.UI.quest(); if (GG.DW.enter) GG.DW.enter('vine', { story: 1, arrival: [-4.48,4.48,Math.PI*.75] }); }
// ------------------------------------------------------------------ PHARAOH'S DREAM: two dreams, one after the other (창 41:4–5, 21–22)
const VX = x => DWX - 70 + (x + 78), VZ = z => DWZ + 10 + (z + 204);
const VISION = [{ id: 'cows', x: DWX - 73, z: DWZ + 15 }, { id: 'ears', x: DWX - 62.6, z: DWZ + 3.4 }];
const visSeen = (S, id) => { const q = S.q.seen || {}; return !!(q[id] || (id === 'cows' && q.thin) || (id === 'ears' && q.blight)); };
const EAR = [DWX - 60, DWZ + 0.6], PHB = [DWX - 79.2, DWZ + 20.2];
function visionEnter(S, G, re) {
  const go = () => { S.q.vision = 1; S.time = GG.Game.clockTo(S, 6.9, 1); GG.DW.ensure(); const x = DWX - 70.5, z = DWZ + 26; G.teleport(x, z, -2.7); G.P.y = G.P.airTop = hAt(x, z); if (GG.Game.CAM) GG.Game.CAM.yaw = 0.35; G.snapCam && G.snapCam(); document.body.classList.add('dreamOn'); dreamReset(); const c = visSeen(S, 'cows'); GG.DW.look(c ? 'gold' : 'river'); if (!c) { spawnCows(G); pharAt(); } G.UI.hint(c ? '빛나는 이삭 곁으로 가 보세요' : '하숫가에 바로가 서 있어요', 'vision', 'eye'); GG.Game.musicOverride = 'j_dream'; };
  if (re || !GG.DW.bloom) { go(); return; } GG.DW.bloom(go, null);
}
const pharAt = () => (kingUp(1), place('pharaoh', PHB[0], PHB[1], -1.75, { dy: 0.001, vis: true }));
function spawnCows(G) { RT.cows.length = 0;
  for (let i = 0; i < 14; i++) { const thin = i >= 7, k = i % 7, fx = DWX - 80.6 + (k % 2) * 1.5 + (k % 3) * 0.4, fz = DWZ + 9.4 + (k - 3) * 2.25;
    RT.cows.push({ thin, i: k, rig: new Rig(AB.cow), mesh: G.animalMesh('cow', 'brown', thin ? { shape: 'lean', hide: [0x8a8078, 0x7a7068, 0x968c80][k % 3] } : { shape: 'fat', hide: [0xb4683a, 0xc98250, 0xa85c34, 0xd6a070][k % 4] }), M: m4(), x: 0, y: 0, z: 0, tx: thin ? fx - 2.35 : fx, tz: thin ? fz + 1.0 : fz, sx: DWX - 96 - (k % 3) * 1.4, sz: DWZ + 9.4 + (k - 3) * 1.5, gone: 0, off: true, tint: thin ? [1.12, 1.1, 1.06] : [1.06, 1.02, 0.98], face: 1.57, st: { seed: k * 2.3 + (thin ? 9 : 0) } }); } }
const cowMouth = c => { const w = c.rig.world && c.rig.world[11]; return w && isFinite(w[13]) ? [w[12] + Math.sin(c.face) * 0.22, w[13] - 0.2, w[14] + Math.cos(c.face) * 0.22] : [c.x + 1.4, c.y + 1.1, c.z]; };
/* light drawn out of a body and into a mouth */
function stream(a, b, n, r, c) { const F = Gm().FX; for (let i = 0; i < n; i++) { const p = [a[0] + (Math.random() - 0.5) * r[0], a[1] + (Math.random() - 0.5) * r[1], a[2] + (Math.random() - 0.5) * r[2]], L = 0.8 + Math.random() * 0.5; F.list.push({ x: p[0], y: p[1], z: p[2], vx: (b[0] - p[0]) / L, vy: (b[1] - p[1]) / L, vz: (b[2] - p[2]) / L, life: L, t: 0, size: 0.04 + Math.random() * 0.05, c: c || [1, 0.84, 0.42], g: 0, a: 1, drag: 0 }); } }
function visionUpdate(dt, S, G, t) {
  if (!S.q.vision) return;
  for (const c of RT.cows) { const p = c.thin ? DN.lean : DN.fat || 0, k = clamp(p * 1.45 - c.i * 0.065 - (c.i % 2) * 0.03, 0, 1); c.off = k <= 0.001; if (c.off) { c.px = undefined; continue; }
    const e = k < 1 ? k : 1, x = lerp(c.sx, c.tx, e), z = lerp(c.sz, c.tz, softK(e)), g = hAt(x, z), y = Math.max(lerp(GG.DWORLD.Y - 1.75, GG.DWORLD.Y - 0.1, softK(e / 0.42)), e > 0.4 ? lerp(-9, g, softK((e - 0.36) / 0.2)) : -9);
    const jump = c.px === undefined || Math.hypot(x - c.px, z - c.pz) > 1.2, sp = jump || dt <= 0 ? 0 : Math.min(2.2, Math.hypot(x - c.px, z - c.pz) / dt); c.v = lerp(c.v || 0, sp, jump ? 1 : Math.min(1, dt * 6)); c.px = x; c.pz = z; c.x = x; c.z = z; c.y = Math.min(y, Math.max(g, GG.DWORLD.Y - 0.1));
    const want = e < 1 ? Math.atan2(c.tx - c.sx, (c.tz - c.sz) * 0.7) : c.thin ? 1.95 : 1.45 + Math.sin(c.i * 2.1) * 0.35; c.face = jump ? want : c.face + (want - c.face) * Math.min(1, dt * 1.6);
    c.gone = c.thin ? 0 : dk(DN.swallow, c.i * 0.07, c.i * 0.07 + 0.5); c.st.speed = c.v; c.st.graze = !c.thin && c.v < 0.2 && c.gone < 0.02 && Math.sin(t * 0.5 + c.i * 1.9) > -0.55; c.st.alert = c.thin && DN.swallow > 0 && DN.swallow < 1 ? 1 : 0; if (jump) c.rig.cut = 1;
    animAnimal(c.rig, c.st, t); const s = c.thin ? 1.02 : 1.08; c.rig.update(m4trs(c.M, c.x, c.y, c.z, c.face, 0, 0, s, s, s));
    if (e < 0.5 && Math.random() < dt * 14) G.FX.burst(c.x + (Math.random() - 0.5) * 1.6, GG.DWORLD.Y + 0.05, c.z + (Math.random() - 0.5) * 0.8, 2, { c: [0.86, 0.9, 1], sp: 0.7, up: 1.3, g: 6, life: 0.7, size: 0.05 });
    if (!c.thin && c.gone > 0.01 && c.gone < 0.97) { const o = RT.cows[c.i + 7]; if (o && !o.off && Math.random() < 0.9) stream([c.x, c.y + 0.95, c.z], cowMouth(o), 2, [1.5, 0.7, 0.9]); } }
  if (GG.Cine.on || GG.UI.busy()) return;
  const v = VISION.find(q => !visSeen(S, q.id)); if (!v) return;
  if (Math.hypot(G.P.x - v.x, G.P.z - v.z) < 4.2) (v.id === 'cows' ? cowVision : earVision)(S, G, v);
}
const phT = (t, ref, e) => ({ t: '「' + t + '」', ref: '창세기 41:' + ref, e });
function cowVision(S, G) { const O = (x, y, z) => [DWX + x, GG.DWORLD.Y + y, DWZ + z], near = i => { const c = RT.cows[i]; return c && !c.off ? c : null; }; GG.UI.hint(null); if (RT.cows.length !== 14) spawnCows(G); dreamReset({ fat: 0 }); GG.DW.look('river'); pharAt();
  dcine([
    { fn: () => G.teleport(DWX - 75.6, DWZ + 23.4, -2.0), cam: O(-74.4, 2.5, 23.6), cam2: O(-75.6, 2.45, 22.6), look: O(-88, 1.35, 15), fov: 0.86, dur: 7, fadeIn: 0.6, music: 'j_dream', ...phT('내가 꿈에 하숫가에 서서', 17, 'awe') },
    { cam: O(-77.6, 1.55, 19.4), cam2: O(-76.8, 1.7, 18.2), look: O(-92, 0.5, 9), look2: O(-83, 1.1, 9), fov: 0.86, dur: 10, sfx: 'splash', each: t => { DN.fat = 0.02 + 0.86 * t / 10; }, ...phT('보니 살지고 아름다운 일곱 암소가 하수에서 올라와', 18, 'awe') },
    { cam: O(-73.6, 1.9, 3.4), cam2: O(-74.4, 1.8, 5.6), look: O(-80.6, 1.3, 10.4), fov: 0.84, dur: 7.5, sfx: 'moo', each: t => { DN.fat = 0.88 + 0.12 * Math.min(1, t / 2); if (Math.random() < 0.25) motes(DWX - 79, GG.DWORLD.Y + 1.6, DWZ + 9, 1, [1, 0.9, 0.62], 9); }, ...phT('갈밭에서 뜯어먹고', 18, 'awe') },
    { fn: () => { DN.fat = 1; GG.DW.look('lean', 7); G.sfx('wind', { vol: 0.7 }); }, cam: O(-84.6, 1.35, -2.6), cam2: O(-84.0, 1.4, -1.8), look: O(-94.5, 0.7, 6.4), look2: O(-82.4, 1.0, 7.0), fov: 0.86, dur: 10, music: 'j_dread', each: t => { DN.lean = 0.02 + 0.84 * t / 10; }, ...phT('그 뒤에 또 약하고 심히 흉악하고 파리한 일곱 암소가 올라오니', 19, 'fear') },
    { fn: () => { DN.lean = 1; const c = near(7); if (c) c.px = undefined; }, cam: () => { const c = near(7); return c ? [c.x + 0.3, c.y + 1.45, c.z - 5.2] : O(-83, 1.6, 0); }, cam2: () => { const c = near(7); return c ? [c.x + 2.2, c.y + 1.35, c.z - 4.3] : O(-83, 1.6, 0); }, look: () => { const c = near(7); return c ? [c.x + 0.25, c.y + 0.95, c.z] : O(-83, 1.2, 4); }, fov: 0.92, dur: 7.5, ...phT('그같이 흉악한 것들은 애굽 땅에서 내가 아직 보지 못한 것이라', 19, 'fear') },
    { cam: O(-73.4, 2.5, 17.6), cam2: O(-74.6, 2.1, 16.4), look: O(-81.6, 1.35, 9.4), fov: 0.88, dur: 11, sfx: 'wind', each: t => { DN.lean = 1; DN.swallow = clamp((t - 0.8) / 9.2, 0, 1); }, ...phT('그 파리하고 흉악한 소가 처음의 일곱 살진 소를 먹었으며', 20, 'fear') },
    { fn: () => { DN.swallow = 1; }, cam: O(-76.2, 1.5, 12.6), cam2: O(-77.0, 1.45, 11.8), look: O(-83.0, 1.3, 9.0), fov: 0.84, dur: 8.5, ...phT('먹었으나 먹은 듯하지 아니하여 여전히 흉악하더라', 21, 'fear') },
    { keepFrame: true, cam: O(-77.0, 1.45, 11.8), cam2: O(-77.5, 1.5, 12.3), look: O(-83.0, 1.3, 9.0), fov: 0.84, dur: 3.8, fadeOut: 2.6, music: '', ...phT('내가 곧 깨었다가', 21) }, // (the picture sinks into the dark as he wakes: it was 3.8 s of plain black under the verse)
  ], () => { RT.cows.length = 0; dreamReset(); const p = G.npc('pharaoh'); kingUp(1); if (p) place('pharaoh', EAR[0] + 3.4, EAR[1] + 4.6, -2.5, { dy: 0.001, vis: true }); (S.q.seen = S.q.seen || {}).cows = 1; GG.DW.look('gold'); GG.Game.musicOverride = 'j_dream'; G.teleport(DWX - 69.5, DWZ + 11.5, 2.4); if (GG.Game.CAM) GG.Game.CAM.yaw = 2.4 + Math.PI; G.snapCam && G.snapCam(); G.UI.quest(); G.UI.hint('다시 꿈이 이어져요 · 빛나는 이삭 곁으로', 'visionears', 'eye'); });
}
// ---- the ears of corn (창 41:22–24)
const earM = good => mk(good ? 'dEarG' : 'dEarT', (g, M, r) => { const R0 = good ? 9 : 7, H = good ? 0.3 : 0.24; tube(g, k => [good ? 0 : Math.sin(k * 5) * 0.012, k * H, 0], 5, 0.012, 0.005, good ? 0xc79a3c : 0x7a6a50, 5);
  for (let i = 0; i < R0; i++) for (let s = 0; s < 6; s++) { if (!good && r() < 0.22) continue; const a = s * 1.0472 + (i % 2) * 0.52, y = 0.02 + i / R0 * H, q = (good ? 0.029 : 0.013) * Math.sin(Math.min(1, (i + 1.6) / (R0 * 0.62)) * 1.57) * (i > R0 * 0.7 ? 1 - (i / R0 - 0.7) * 1.7 : 1), c = good ? [0xf2c04a, 0xe6aa36, 0xffd670][(i + s) % 3] : [0x8a7a5c, 0x6e6048, 0x9a8a68][(i + s) % 3]; g.sph(good ? 0.0185 : 0.009, 7, 5, { at: [Math.cos(a) * q, y, Math.sin(a) * q], s: [0.85, good ? 1.75 : 2.3, 0.85], rz: -Math.cos(a) * 0.32, rx: Math.sin(a) * 0.32, c: good ? (x, yy) => mixHex(c, 0xfff2c0, clamp(yy * 22 + 0.1, 0, 0.5)) : c, j: 0.04 });
    if (i > 1 && s % 2 === i % 2) { const L = (good ? 0.17 : 0.09) * (0.8 + r() * 0.4), o = good ? 0.34 : 0.6; tube(g, k => [Math.cos(a) * (q + k * L * o), y + k * L, Math.sin(a) * (q + k * L * o)], 2, 0.0022, 0.0009, good ? 0xffe39a : 0x8a7c60, 3); } } });
const EN = Array.from({ length: 7 }, (_, i) => i === 6 ? { a: 0, q: 0, y: 1.42, tl: 0.02 } : { a: i * 1.0472 + 0.3, q: 0.17 + (i % 2) * 0.05, y: 1.2 + (i % 2) * 0.12, tl: 0.42 + (i % 3) * 0.08 });
const stalkM = good => mk(good ? 'dStkG' : 'dStkT', (g, M, r) => { const c = good ? (x, y) => mixHex(0x7fa04a, 0xd8b452, clamp(y * 0.72, 0, 1)) : 0x867658, w = good ? 1 : 0.6, wb = k => good ? 0 : Math.sin(k * 7) * 0.03; tube(g, k => [wb(k), k * 1.42, 0], 12, 0.024 * w, 0.013 * w, c, 7); for (const y of [0.36, 0.78]) g.sph(0.027 * w, 8, 5, { at: [wb(y / 1.42), y, 0], s: [1, 0.55, 1], c });
  for (let i = 0; i < 6; i++) { const e = EN[i]; tube(g, k => [Math.cos(e.a) * e.q * k * k + wb((e.y - 0.3 + k * 0.3) / 1.42) * (1 - k), e.y - 0.34 + k * 0.34, Math.sin(e.a) * e.q * k * k], 6, 0.011 * w, 0.008 * w, c, 5); }
  for (let i = 0; i < (good ? 5 : 3); i++) { const a = i * 2.2, y0 = 0.2 + i * 0.17, L = good ? 0.62 : 0.34, W = good ? 0.026 : 0.014; g.surf((u, v) => { const k = v, w2 = W * Math.sin(Math.min(1, k * 3 + 0.25) * 1.57) * (1 - k * k), x = k * L * 0.62, y = y0 + Math.sin(k * 2.3) * L * 0.5 - (good ? 0 : k * k * 0.3), s = (u - 0.5) * 2 * w2; return [Math.cos(a) * x - Math.sin(a) * s, y - Math.abs(u - 0.5) * w2 * 0.8, Math.sin(a) * x + Math.cos(a) * s]; }, 2, 10, { c: good ? 0x9ab455 : 0x8a7a58, ds: true, j: 0.05, sw: 0.2 }); } });
const EB = [m4(), m4()], EPOS = [[], []];
/* an ear stands where its stem ends, whatever the wind does to the stalk */
function earSet(list, key, x, z, good, gr, full, t) { const h = hAt(x, z) - 0.04, w = good ? 1 : 1.8, bx = Math.sin(t * (0.8 * w)) * 0.028 * w, bz = (good ? 0 : 0.12) + Math.sin(t * 1.1 * w + 1) * 0.026 * w, S0 = 1.25, k = 0.04 + 0.96 * gr, B0 = m4trs(EB[good ? 0 : 1], x, h, z, 0, bx, bz, S0 * (0.5 + 0.5 * k), S0 * k, S0 * (0.5 + 0.5 * k)); list.push({ mesh: stalkM(good), m: B0, emis: good ? [0.08, 0.07, 0.02] : null });
  EN.forEach((e, i) => { const q = dk(full, i * 0.06, 0.55 + i * 0.06); if (q <= 0.01) return; const lx = Math.cos(e.a) * e.q, lz = Math.sin(e.a) * e.q, px = B0[0] * lx + B0[4] * e.y + B0[8] * lz + B0[12], py = B0[1] * lx + B0[5] * e.y + B0[9] * lz + B0[13], pz = B0[2] * lx + B0[6] * e.y + B0[10] * lz + B0[14], gone = good ? dk(DN.swallow, i * 0.08, i * 0.08 + 0.42) : 0; EPOS[good ? 0 : 1][i] = [px, py + 0.15, pz]; if (gone > 0.98) return;
    const lean = good ? e.tl : e.tl * 0.8 - 0.55 * Math.sin(clamp(DN.swallow, 0, 1) * Math.PI) * 0.6; list.push({ mesh: earM(good), m: mat(key + i, px, py, pz, Math.atan2(Math.cos(e.a), Math.sin(e.a)), lean + bx, bz * 0.5, S0 * q, S0 * q, S0 * q), gone, emis: good ? [0.12 + 0.4 * gone, 0.09 + 0.26 * gone, 0.02 + 0.08 * gone] : null }); if (gone > 0.01 && EPOS[1][i] && Math.random() < 0.6) stream([px, py + 0.14, pz], EPOS[1][i], 1, [0.08, 0.3, 0.08]); }); }
function earsDraw(list, t) { earSet(list, 'eg', EAR[0], EAR[1], true, DN.grow, DN.ripe, t); if (DN.lean > 0) earSet(list, 'et', EAR[0] + 0.78, EAR[1] + 0.12, false, DN.lean, dk(DN.lean, 0.45, 1), t); }
const eastWind = n => { const F = Gm().FX; for (let i = 0; i < n; i++) F.list.push({ x: EAR[0] + 3 + Math.random() * 4, y: hAt(EAR[0], EAR[1]) + 0.1 + Math.random() * 2.4, z: EAR[1] + (Math.random() - 0.5) * 7, vx: -5 - Math.random() * 4, vy: (Math.random() - 0.4) * 0.5, vz: (Math.random() - 0.5) * 0.8, life: 1.4, t: 0, size: 0.05 + Math.random() * 0.22, c: [0.86, 0.68, 0.46], g: 0, a: 0.4, drag: 0 }); };
function earVision(S, G) { const x = EAR[0], z = EAR[1], h = hAt(x, z); GG.UI.hint(null); dreamReset(); GG.DW.look('gold');
  dcine([
    { fn: () => { RT.dreamFx = 'ears'; DN.grow = 0; G.teleport(x - 3.0, z + 3.4, 2.4); kingUp(1); place('pharaoh', x + 3.4, z + 4.6, -2.5, { dy: 0.001, vis: true }); }, cam: [x - 2.4, h + 0.9, z + 3.3], cam2: [x - 1.9, h + 1.4, z + 2.8], look: [x, h + 0.7, z], look2: [x, h + 1.35, z], fov: 0.78, dur: 8, fadeIn: 0.8, music: 'j_dream', each: t => { DN.grow = dk(t, 0.4, 6.4); DN.ripe = 0.16 * dk(t, 5, 8); }, ...phT('다시 꿈에 보니 한 줄기에', 22, 'awe') },
    { cam: [x + 0.95, h + 1.95, z + 1.45], cam2: [x + 0.6, h + 1.9, z + 1.35], look: [x, h + 1.72, z], fov: 0.72, dur: 8.5, sfx: 'insight', each: t => { DN.grow = 1; DN.ripe = 0.16 + 0.84 * dk(t, 0, 7); if (Math.random() < 0.4) motes(x, h + 1.8, z, 1, [1, 0.88, 0.5], 0.9, { size: 0.035 }); }, ...phT('무성하고 충실한 일곱 이삭이 나오고', 22, 'awe') },
    { fn: () => { DN.ripe = 1; GG.DW.look('east', 5); }, cam: [x - 1.5, h + 1.35, z + 2.5], cam2: [x - 1.2, h + 1.55, z + 2.2], look: [x + 0.4, h + 1.35, z], fov: 0.76, dur: 8.5, sfx: 'wind', music: 'j_dread', each: t => { DN.lean = 0.02 + 0.98 * dk(t, 0.5, 7.5); eastWind(2); }, ...phT('그 후에 또 세약하고 동풍에 마른 일곱 이삭이 나더니', 23, 'fear') },
    { fn: () => { DN.lean = 1; }, cam: [x + 0.35, h + 1.95, z + 1.9], cam2: [x + 0.45, h + 1.9, z + 1.55], look: [x + 0.42, h + 1.68, z], fov: 0.74, dur: 9.5, sfx: 'wind', each: t => { DN.swallow = clamp((t - 0.7) / 7.8, 0, 1); eastWind(1); }, ...phT('그 세약한 이삭이 좋은 일곱 이삭을 삼키더라', 24, 'fear') },
    { fn: () => { DN.swallow = 1; }, cam: [x - 1.4, h + 1.0, z + 3.4], cam2: [x - 1.7, h + 1.2, z + 4.0], look: [x + 0.4, h + 1.3, z], fov: 0.82, dur: 6, sfx: 'wind', fadeOut: 1.2, each: () => eastWind(2) },
  ], () => { (S.q.seen = S.q.seen || {}).ears = 1; const out = () => { S.q.vision = 0; RT.dreamFx = null; RT.cows.length = 0; dreamReset(); document.body.classList.remove('dreamOn'); GG.DW.look('night'); const p = G.npc('pharaoh'); if (p) { (kingUp(0), place('pharaoh', p.d.x, p.d.z, 0, { sit: true })); p.forceVis = undefined; } G.teleport(SPOTS.court[0], SPOTS.court[1], Math.PI); G.P.airTop = G.P.y; S.time = GG.Game.clockTo(S, 10.5, 1); GG.Game.musicOverride = null; G.UI.hint(null); }; if (GG.DW.bloom) GG.DW.bloom(out, () => G.go('c4_answer'), { wake: true }); else fade(out, () => G.go('c4_answer')); });
}
// ------------------------------------------------------------------ v30 임무와 자유 시간 (js/mission.js 가 보여 줘요)
/* The story used to run on without a stop: one step handed over to the next, and the 56 side stories stayed locked nearly all the way (they only open while the
   story rests). Now the steps are gathered into 24 missions with a name, and between them stands free time: Joseph goes where he likes, the people of that place
   have errands of their own and talk about what has happened, and the next mission begins when the player walks up to its mark and says so.
   Nothing is added to what the people of the Bible say: a mission has a name, a passage and one verse out of it. */
const MISSIONS = [
  { id: 'dream', a: 'p_dream', t: '요셉이 꿈을 꾸고', ref: '창세기 37:5–11', v: '그 형들은 시기하되 그 아비는 그 말을 마음에 두었더라', vr: '창세기 37:11' },
  { id: 'send', a: 'p_provision', t: '형들에게로', ref: '창세기 37:12–14', v: '내가 그리하겠나이다', vr: '창세기 37:13' },
  { id: 'field', a: 'p_shechem', t: '들에서 방황하는 자', ref: '창세기 37:15–17', v: '내가 나의 형들을 찾으오니', vr: '창세기 37:16' },
  { id: 'dothan', a: 'p_dothan', t: '도단', ref: '창세기 37:17–20', v: '꿈 꾸는 자가 오는도다', vr: '창세기 37:19' },
  { id: 'pit', a: 'c1_pit', t: '빈 구덩이', ref: '창세기 37:23–28', v: '그 구덩이는 빈 것이라. 그 속에 물이 없었더라', vr: '창세기 37:24' },
  { id: 'road', a: 'c1_caravan', t: '은 이십', ref: '창세기 37:28–36', v: '그 상고들이 요셉을 데리고 애굽으로 갔더라', vr: '창세기 37:28' },
  { id: 'slave', a: 'c2_arrive', t: '애굽 사람의 집', ref: '창세기 39:1', v: '요셉이 이끌려 애굽에 내려가매', vr: '창세기 39:1' },
  { id: 'days', a: 'c2_days', t: '새벽부터 저녁까지', ref: '창세기 39:2', v: '여호와께서 요셉과 함께하시므로 그가 형통한 자가 되어', vr: '창세기 39:2' },
  { id: 'steward', a: 'c2_store', t: '맞지 않는 장부', ref: '창세기 39:3–4', v: '그 주인이 여호와께서 그와 함께하심을 보며', vr: '창세기 39:3' },
  { id: 'trust', a: 'c2_manage', t: '그 손에 맡긴 것', ref: '창세기 39:4–6', v: '주인이 그 소유를 다 요셉의 손에 위임하고', vr: '창세기 39:6' },
  { id: 'cloak', a: 'c2_tempt1', t: '버려 둔 옷', ref: '창세기 39:7–20', v: '내가 어찌 이 큰 악을 행하여 하나님께 득죄하리이까', vr: '창세기 39:9' },
  { id: 'jail', a: 'c3_cell', t: '왕의 죄수를 가두는 곳', ref: '창세기 39:20–23', v: '여호와께서 그의 범사에 형통케 하셨더라', vr: '창세기 39:23' },
  { id: 'two', a: 'c3_officers', t: '두 관원장의 꿈', ref: '창세기 40장', v: '해석은 하나님께 있지 아니하니이까', vr: '창세기 40:8' },
  { id: 'pharaoh', a: 'c4_shave', t: '바로의 꿈', ref: '창세기 41:1–36', v: '이는 내게 있는 것이 아니라', vr: '창세기 41:16' },
  { id: 'ring', a: 'c4_robe', t: '인장 반지', ref: '창세기 41:37–45', v: '내가 너로 애굽 온 땅을 총리하게 하노라', vr: '창세기 41:41' },
  { id: 'land', a: 'c5_patrol', t: '애굽 온 땅을 순찰하다', ref: '창세기 41:46–48', v: '요셉이 애굽 땅에 있는 그 칠 년 곡물을 거두어 각 성에 저축하되', vr: '창세기 41:48' },
  { id: 'first', a: 'c5_manasseh', t: '므낫세', ref: '창세기 41:50–51', v: '하나님이 나로 나의 모든 고난과 나의 아비의 온 집 일을 잊어버리게 하셨다', vr: '창세기 41:51' },
  { id: 'second', a: 'c5_ephraim', t: '에브라임', ref: '창세기 41:52', v: '하나님이 나로 나의 수고한 땅에서 창성하게 하셨다', vr: '창세기 41:52' },
  { id: 'sand', a: 'c5_years', t: '바다 모래같이', ref: '창세기 41:49', v: '세기를 그쳤으니 그 수가 한이 없음이었더라', vr: '창세기 41:49' },
  { id: 'famine', a: 'c6_dry', t: '요셉에게 가서', ref: '창세기 41:53–56', v: '요셉에게 가서 그가 너희에게 이르는대로 하라', vr: '창세기 41:55' },
  { id: 'spies', a: 'c6_sell', t: '요셉은 그 형들을 아나', ref: '창세기 41:57–42장', v: '요셉은 그 형들을 아나, 그들은 요셉을 알지 못하더라', vr: '창세기 42:8' },
  { id: 'benj', a: 'g3_return', t: '너희 작은 동생', ref: '창세기 43장', v: '요셉이 아우를 인하여 마음이 타는 듯하므로 급히 울 곳을 찾아', vr: '창세기 43:30' },
  { id: 'cup', a: 'g4_cup', t: '은잔', ref: '창세기 44장', v: '주의 종으로 아이를 대신하여 있어서 주의 종이 되게 하시고', vr: '창세기 44:33' },
  { id: 'reveal', a: 'g5_reveal', t: '나는 요셉이라', ref: '창세기 45장', v: '하나님이 생명을 구원하시려고 나를 당신들 앞서 보내셨나이다', vr: '창세기 45:5' },
  { id: 'father', a: 'g7_goshen', t: '고센', ref: '창세기 46장', v: '네가 지금까지 살아 있고 내가 네 얼굴을 보았으니', vr: '창세기 46:30' },
  { id: 'bless', a: 'g8_pharaoh', t: '바로 앞에 선 야곱', ref: '창세기 47:1–27', v: '내 나그네 길의 세월이 일백삼십 년이니이다', vr: '창세기 47:9' },
];
/* v49 nobody walks to a bare spot to start a story: somebody has something to say to him (servants and clerks without a name, never anyone of the Bible) */
const Q9 = (n, t, e) => ({ n, t, e }), LEAD = {
  f_servant: { npc: 'scribe', who: '서기관 이피', call: S => [{ n: NM.boy, t: '형! 이피 영감님이 형을 찾아요. 곳간 장부가 자꾸 안 맞는대요!' }], hail: '요셉, 여기 좀 보게.',
    ask: [Q9(NM.scribe, '마침 왔구먼. 이 장부 말일세, 세 번을 세었는데 세 번 다 다르네.'), Q9(NM.scribe, '자네가 셈이 밝다고 다들 그러더군. 곳간으로 같이 가서 봐 주겠나?', 'tender')], yes: '예, 가서 보겠습니다' },
  f_steward: { look: 'maid', who: '여종', call: null, hail: '총무님, 잠시만요.', ask: [Q9('여종', '총무님… 안주인께서 연못가에서 찾으십니다.'), Q9('여종', '무슨 일이신지는 말씀을 안 하셨어요. 요즘 심기가 편치 않으세요.', 'sad')], yes: '알겠어요. 가 볼게요' },
  f_year1: { look: 'maid', who: '관저의 여종', hail: '총리님! 총리님!', ask: [Q9('관저의 여종', '총리님, 어서 집으로 가 보십시오! 마님께서 찾으십니다!', 'urgent')], yes: '바로 갈게요' },
  f_year2: { look: 'maid', who: '관저의 여종', hail: '총리님, 집에 기쁜 일이에요!', ask: [Q9('관저의 여종', '총리님, 마님께서 집으로 어서 오시랍니다. 이번에도 기쁜 소식이에요!', 'happy')], yes: '바로 갈게요' },
  f_full: { look: 'official', who: '곳간 서기', hail: '총리님, 장부를 좀 보십시오.', ask: [Q9('곳간 서기', '총리님, 이제 더는 못 세겠습니다. 적을 자리가 없습니다.'), Q9('곳간 서기', '바다의 모래를 세는 것 같습니다.', 'awe')], yes: '함께 가서 봅시다' },
  f_nations: { look: 'official', who: '곳간 서기', hail: '총리님, 곳간 앞이 사람으로 가득합니다!', ask: [Q9('곳간 서기', '총리님, 먼 나라에서도 양식을 사러 왔습니다. 줄이 성문 밖까지 이어졌습니다.', 'urgent')], yes: '곳간 문을 여세요' },
  f_simeon: { look: 'official', who: '곳간 서기', hail: '총리님, 그 가나안 사람들입니다.', ask: [Q9('곳간 서기', '총리님, 가나안 사람들이 다시 왔습니다. 이번에는 막내도 함께입니다.')], yes: '함께 가 봅시다' },
  f_wagons: { look: 'servantH', who: '먼저 온 종', hail: '총리님! 고센에서 왔습니다!', ask: [Q9('먼저 온 종', '어르신께서 유다 님을 앞서 보내셨습니다. 수레가 고센에 다 와 갑니다!', 'happy')], yes: '수레를 갖춰 주세요. 내가 갈게요' },
  f_goshen: { look: 'servantH', who: '형들의 종', hail: '총리님, 형님들께서 채비를 마치셨습니다.', ask: [Q9('형들의 종', '총리님, 형님들께서 바로를 뵈러 갈 채비를 모두 마치셨습니다. 기다리고 계십니다.')], yes: '함께 갑시다' },
};
/* free time: [id, the step the next mission starts with, where its mark stands, what the time is called, what has to stand in the world] */
/* who brings a word from somebody stands well away from that somebody (the maid used to say "by the pond" at the pond) */
const FREE = [
  ['f_servant', 'c2_store', [-24.6, 47.4], '보디발의 집에서 지내는 날들'],
  ['f_steward', 'c2_tempt1', [-38.5, 54.5], '가정 총무의 날들'],
  ['f_years', 'c4_shave', [LEAN3[0] - 1.3, LEAN3[1]], '잊힌 두 해', S => { S.q.youngIn = 1; }, (S, G) => yearsEnd(S, G)], /* 40:23 → 41:1 「만 이 년 후에」: the two years are his own to live through now */
  ['f_year1', 'c5_manasseh', [21.6, -54.6], '풍년의 날들'],
  ['f_year2', 'c5_ephraim', [21.6, -54.6], '풍년의 날들'],
  ['f_full', 'c5_years', [16, -56.4], '풍년의 날들'],
  ['f_nations', 'c6_sell', [16, -51], '흉년의 날들'],
  ['f_simeon', 'g3_return', [16, -53], '시므온이 옥에 있는 동안'],
  ['f_wagons', 'g7_goshen', [20, -129.4], '아버지를 기다리는 동안'],
  ['f_goshen', 'g8_pharaoh', [72, 44], '고센의 날들', S => { S.q.goshen = 1; ageBrothers(); goshenCamp(S); placeGoshen(S); }],
];
steps.c3_wait.done = (S, G) => say([T('술 맡은 관원장이 요셉을 기억지 않고 잊었더라.', '창세기 40:23')], () => yearsBegin(S, G));
{ const all = Object.entries(steps), at = {}; for (const f of FREE) at[f[1]] = f; for (const k of Object.keys(steps)) delete steps[k];
  for (const [k, v] of all) { const f = at[k]; if (f) { const [id, to, [x, z], n, en, run] = f, m = MISSIONS.find(o => o.a === to);
      steps[id] = { ch: id === 'f_years' ? 4 : v.ch, /* v54 the two forgotten years are still 2장 (39:20–41:14): 3장 opens when he is called out */ free: to, name: n, who: LEAD[id] && LEAD[id].who, hail: LEAD[id] && LEAD[id].hail, lead: LEAD[id] ? LEAD[id].npc || 'lead_' + id : null, obj: () => LEAD[id] ? `${LEAD[id].who}에게 가 보기 · 「${m.t}」` : `해 질 녘 담에 기대어 쉬기 · 「${m.t}」`, list: S => GG.Mission ? GG.Mission.around(S) : [], target: LEAD[id] ? 'npc:' + (LEAD[id].npc || 'lead_' + id) : { x, z }, enter(S, G, re) { if (en) en(S, G, re); const c = LEAD[id] && LEAD[id].call; if (c && !re) setTimeout(() => { if (G.S().step === id && !GG.UI.busy() && !(GG.Cine && GG.Cine.on)) say(c(S)); }, 900); } };
      if (LEAD[id]) { const L9 = LEAD[id], who = L9.npc || 'lead_' + id; if (!L9.npc) npcs.push({ id: who, name: L9.who, look: LOOK[L9.look], x, z, face: 0.4, noBond: true, show: S => S.step === id });
        steps[id].talk = { [who](S, G) { say(L9.ask.concat([{ n: '', t: '어떻게 할까요?', choices: [{ t: L9.yes, then: () => { if (S.step !== id) return; if (GG.Life) GG.Life.goal(null); S.wp = null; run ? run(S, G) : G.go(to); } }, { t: '조금 뒤에 갈게요', then: () => { } }] }])); } }; steps[k] = v; continue; }
      specials.push({ id: 'mis_' + id, x, z, r: 3.4, y: 1.5, reach: 0.3, label: '담에 기대어 해 지는 것 보기', on: S => S.step === id, use: (S, G) => { if (S.step === id) run ? run(S, G) : G.go(to); } }); }
    steps[k] = v; }
  ORDER = Object.keys(steps); }
/* what people say to one another about it all, while the story rests: servants, prisoners, villagers and their children (never anyone of the Bible) */
const NEWS = {
  f_servant: { house: ['새로 온 히브리 소년 말이야, 물을 엎지르는 걸 한 번도 못 봤어.', '이상하지? 저 아이가 거들면 무슨 일이든 금방 끝나.', '팔려 온 첫날엔 다들 울기만 하는데, 저 아이는 별을 보며 기도하더라.', '밤마다 북쪽 하늘을 보던데. 고향이 그쪽인가 봐.'] },
  f_steward: { house: ['우리 집 일이 다 요셉 손에 있어. 주인께서는 상에 오르는 것 말고는 묻지도 않으셔.', '밭도 가축도 이렇게 잘된 해가 없었어. 저 사람이 온 뒤로 그래.', '히브리 사람이 총무라니, 처음엔 웃었지. 이젠 아무도 안 웃어.', '총무님은 남들 다 쉴 때 곳간을 한 번 더 돌아보시더라.'] },
  f_years: { jail: ['술 맡은 관원장은 소식도 없네. 나간 지가 벌써 언제야.', '까맣게 잊은 게지. 궁에 돌아가면 다 그래.', '그래도 요셉은 아침마다 떡을 나눠. 하루도 안 거르고.', '나 같으면 벌써 원망하고 드러누웠을 텐데.', '간수장이 열쇠를 저 히브리 사람한테 맡겼다니까. 죄수한테 말이야!', '옥에서도 저렇게 사는 사람이 있구나 싶어.'] },
  f_year1: { folk: ['올해 이삭 좀 봐. 한 줄기에 이렇게 많이 달린 건 처음이야.', '다섯 중 하나를 바치라니 많다 싶었는데, 남는 게 더 많네.', '총리님은 왜 저렇게 곳간을 크게 지으실까? 이렇게 풍년인데.', '관저에 아기 울음소리가 난대. 좋은 소식이겠지?'], kid: ['곳간이 산 같아! 꼭대기까지 올라가 보고 싶다.', '빵 또 먹어도 된대! 올해는 많대!'] },
  f_year2: { folk: ['또 풍년이래. 이제 놀랍지도 않다니까.', '우리 할아버지도 이런 물은 못 보셨대. 밭이 온통 까매.', '흉년이 온다던 말, 다들 잊어 가는 것 같아. 총리님만 안 잊으셨지.', '첫아이 이름이 므낫세래. 무슨 뜻일까?'], kid: ['아기 이름이 므낫세래! 므·낫·세!', '낟알로 집도 지을 수 있겠다!'] },
  f_full: { folk: ['서기들이 곡식 세는 걸 그만뒀대. 셀 수가 없어서!', '항아리가 모자라 새 항아리를 굽느라 가마가 쉴 틈이 없어.', '일곱 해가 거의 다 찼네. 정말 그 뒤에 흉년이 올까?', '난 우리 집 독도 채워 뒀어. 총리님 말이 틀린 적이 있어야지.'], kid: ['나 곡식 산에서 미끄럼 탔다! 쉿, 비밀이야.', '우리 형은 백까지 세다가 졸았대!'] },
  f_nations: { folk: ['강물이 무릎까지도 안 와. 내 평생 처음이야.', '그때 다섯 중 하나를 거둔 게 우릴 살렸어.', '시돈 사람, 에돔 사람… 처음 듣는 말이 장터에 가득해.', '가나안에도 양식이 없대. 거기 사람들도 곧 오겠지.'], kid: ['나일 강 바닥이 보여! 물고기는 다 어디 갔지?', '낙타가 엄청 많이 왔어! 백 마리도 넘어!'] },
  f_simeon: { folk: ['가나안에서 온 열 사람 봤어? 정탐이라고 잡혔었대.', '하나는 옥에 두고 아홉만 돌아갔다던데.', '총리님이 그날 자리를 뜨셨다가 한참 만에 돌아오셨대. 무슨 일일까?', '막내를 데려와야만 다시 곡식을 살 수 있대.'], kid: ['그 아저씨들 수염이 엄청 길었어!', '감옥에 있는 아저씨는 왜 집에 못 가?'] },
  f_wagons: { folk: ['그 가나안 사람들이 총리님의 형들이었다니!', '총리님 우는 소리가 바로의 궁까지 들렸대.', '바로께서 수레를 내주셨다던데. 온 집안이 온다는 거야.', '형들이 팔았다는 소문이 있던데… 그런데도 좋은 옷을 주셨대.'], kid: ['수레가 줄줄이 갔어! 소가 끄는 수레!', '총리님도 아빠가 있대! 보고 싶었겠다.'] },
  f_goshen: { folk: ['고센에 양 떼가 가득해졌어. 목자 집안이래.', '노인 한 분이 수레에서 내리는데, 총리님이 달려가 목을 안고 우시더라고.', '일흔 사람이 왔대. 한 집안이 일흔 사람이라니!', '우리 땅에서 제일 좋은 풀밭이지, 고센은.'], kid: ['거기 가면 새끼 양을 안아 볼 수 있대!', '저 애들 말이 신기해. 그래도 술래잡기는 똑같이 하더라!'] },
};

// ------------------------------------------------------------------ ITEMS · MUSIC registered at load
Object.assign(GG.Game.ITEMS, { skin: { n: '물가죽 부대', cat: 'key', p: 0, ic: 'drop', c: '#8a6440' } });
/* v53 real players in place of rendered ones: music of 0 A.D. by Wildfire Games (CC BY-SA 3.0, music/CREDITS.md), made ready by tools/make_music.py.
   key: [score used when the file can't load, [file, seconds until the next song starts], …]. The plain mood names (night, camp, haran …) play these too. */
const TRK = {
  j_theme: ['title', ['j_theme', 143.3]],
  j_canaan: ['camp', ['j_canaan', 134.1], ['j_canaan2', 106.0]],
  j_dread: ['night', ['j_dread', 133.4]],
  j_pit: ['night', ['j_pit', 99.7]],
  j_mourn: ['night', ['j_mourn', 86.1]],
  j_caravan: ['desert', ['j_caravan', 99.5]],
  j_egypt: ['haran', ['j_egypt', 132.9], ['j_egypt2', 116.1]],
  j_house: ['haran', ['j_house', 136.5], ['j_house2', 97.2]],
  j_night: ['night', ['j_night', 125.2], ['j_night2', 80.0]],
  j_prison: ['night', ['j_prison', 125.2]],
  j_hope: ['epilogue', ['j_hope', 100.5]],
  j_dream: ['dream', ['j_dream', 101.7]],
  j_court: ['festival', ['j_court', 109.8]],
  j_triumph: ['festival', ['j_triumph', 117.2]],
  j_plenty: ['festival', ['j_plenty', 108.2]],
  j_famine: ['desert', ['j_famine', 126.1]],
  j_finale: ['epilogue', ['j_finale', 138.3]],
};
if (GG.Audio && GG.Audio.addTracks) { const m = {}; for (const k in TRK) m[k] = { list: TRK[k].slice(1).map(([f, loop]) => ({ url: 'music/' + f + '.mp3?v=53', loop })), gain: 0.95, fallback: TRK[k][0], fadeIn: 1.2, xfade: 2.8 };
  for (const [a, b] of Object.entries({ title: 'j_theme', camp: 'j_canaan', haran: 'j_egypt', night: 'j_night', desert: 'j_caravan', dream: 'j_dream', festival: 'j_plenty', epilogue: 'j_hope' })) m[a] = { ...m[b], fallback: a }; GG.Audio.addTracks(m); }

// ------------------------------------------------------------------ MUSIC & MOOD
function music(S, G, hr) {
  const st = S.step, night = hr > 20.6 || hr < 5;
  if (S.q.vision || RT.dreamFx) return 'j_dream';
  if (before(S, 'p_dothan')) return night ? 'j_night' : 'j_canaan';
  if (st === 'p_dothan' || st === 'p_approach') return 'j_dread';
  if (st === 'c1_pit') return 'j_pit';
  if (st === 'c1_caravan') return S.q.night ? 'j_egypt' : night ? 'j_night' : 'j_caravan';
  if (st === 'c1_market') return 'j_egypt';
  if (between(S, 'c2_arrive', 'c2_flee')) { if (st === 'c2_tempt3' || st === 'c2_flee') return 'j_dread'; return night ? 'j_night' : 'j_house'; }
  if (st === 'c3_cell' || st === 'c3_officers' || st === 'c3_wait') return night ? 'j_night' : 'j_prison';
  if (between(S, 'c3_keeper', 'c3_dreams') || st === 'c4_shave') return 'j_hope';
  if (between(S, 'c4_court', 'c4_answer')) return 'j_court';
  if (st === 'c5_patrol') { if (night) return 'j_night'; const d5 = G.dist(-22, -74); RT.near5 = d5 < 50 || (!!RT.near5 && d5 < 72); return RT.near5 ? 'j_triumph' : 'j_egypt'; } /* v59 the overseer stands close to this border: walking about beside him swapped the two songs over and over */
  if (between(S, 'c5_year1', 'c5_years')) return night ? 'j_night' : 'j_plenty';
  if (between(S, 'c6_open', 'c6_sell')) return 'j_famine';
  return night ? 'j_night' : 'j_egypt';
}
const NEXT_TRACK = { p_wake: 'j_night', p_shechem: 'j_dread', p_approach: 'j_pit', c1_pit: 'j_mourn', c1_caravan: 'j_egypt', c1_market: 'j_house', c2_tempt2: 'j_dread', c2_flee: 'j_prison', c3_keeper: 'j_hope',
  c3_dreams: 'j_dream', c3_wait: 'j_court', c4_vision: 'j_triumph', c5_patrol: 'j_plenty', c5_years: 'j_famine', c6_sell: 'j_finale' };
function mood(S, G) {
  { const tm = GG.Title && GG.Title.mood(); if (tm) return tm; }
  if (S.q.vision) return { mod(e) { e.skyTop = [0.42, 0.3, 0.52]; e.skyHor = [1.0, 0.76, 0.52]; e.fogCol = [0.96, 0.78, 0.6]; e.sunCol = [1.0, 0.86, 0.62]; e.skyAmb = [0.62, 0.52, 0.56]; e.gndAmb = [0.4, 0.3, 0.28]; e.fogDen = 1 / 70; e.cloudCol = [1, 0.8, 0.7]; e.night = 0; } };
  if (RT.dreamFx) return { mod(e) { e.skyTop = [0.08, 0.06, 0.22]; e.skyHor = [0.55, 0.38, 0.5]; e.fogCol = [0.28, 0.2, 0.36]; e.sunCol = [1.0, 0.85, 0.6]; e.skyAmb = [0.5, 0.42, 0.6]; e.gndAmb = [0.25, 0.18, 0.3]; e.night = 1; e.sunDir = [0.2, 0.75, -0.6]; e.fogDen = 1 / 60; e.cloudCol = [0.6, 0.45, 0.7]; } };
  if (LAND === 'famine' && between(S, 'c6_open', 'c6_sell')) return { mod(e) { if (GG.Atmo) { GG.Atmo.want = 6.5; GG.Atmo.wantTint = [1.14, 0.98, 0.78]; } /* v63 the years of famine: dust hangs in the air (js/world.js G.Atmo) */ const k = 1 - (e.night || 0) * 0.7; e.fogCol = e.fogCol.map((v, i) => lerp(v, [0.82, 0.64, 0.44][i], 0.55 * k)); e.skyHor = e.skyHor.map((v, i) => lerp(v, [0.9, 0.72, 0.5][i], 0.5 * k)); e.fogDen = (e.fogDen || 1 / 300) * 1.8; e.sunCol = e.sunCol.map((v, i) => v * [1.04, 0.94, 0.8][i]); } };
  return null;
}
function grade(env, S, G) {
  if (GG.Atmo && G.P.x < 1500) { /* v63 how hazy the air of this place is (one number for js/world.js G.Atmo, eased there over seconds): the hills of Canaan clear,
      the open desert dusty, the river valley of Egypt hazier and a little warm */
    const c = canaanK(G.P.x), d = smooth(-40, 10, G.P.x) * (1 - c), A = GG.Atmo; A.want = lerp(lerp(2.9, 4.0, d), 1.7, c); A.wantTint = [lerp(1.07, 1, c), 1, lerp(0.9, 1, c)]; }
  if (G.P.indoor || G.P.x > 1500 || S.q.inPit) return;
  const canaan = canaanK(G.P.x);
  const daylight = 1 - env.night;
  const dusk = (1 - smooth(0.12, 0.48, env.sunDir[1])) * daylight;
  const dust = GG.Weather?.cur.dust || 0;
  const clarity = (1 - dust) * daylight;
  for (let i = 0; i < 3; i++) {
    env.fogCol[i] = lerp(env.fogCol[i], [0.53, 0.70, 0.82][i], 0.28 * canaan * clarity * (1 - dusk));
    env.skyHor[i] = lerp(env.skyHor[i], [0.98, 0.68, 0.46][i], 0.22 * dusk * (1 - dust));
    env.gndAmb[i] *= lerp([1.02, 0.95, 0.90][i], [0.8, 0.98, 1.13][i], canaan * clarity);
  }
  env.fogDen *= 1 - 0.17 * canaan * clarity;
  { const eg = (1 - canaan) * clarity * (1 - dusk); /* v29 Egypt: a clear turquoise day over golden sand, instead of a white haze that washed the houses out */
    for (let i = 0; i < 3; i++) { env.fogCol[i] = lerp(env.fogCol[i], [0.80, 0.84, 0.82][i], 0.4 * eg); env.skyTop[i] = lerp(env.skyTop[i], [0.10, 0.46, 0.84][i], 0.35 * eg); env.sunCol[i] *= lerp(1, [1.0, 0.955, 0.88][i], eg); }
    env.fogDen *= 1 - 0.22 * eg; }
  if (GG.Cine && GG.Cine.on && G.cineCam && G.W() && G.cineCam.y - G.W().heightAt(G.cineCam.x, G.cineCam.z) > 9) env.fogDen *= 0.62; /* v48 a view over the whole land: the air is clearer (the first sight of Egypt was only haze) */
}

// ------------------------------------------------------------------ RUNTIME UPDATE
const FIELD_N = { pflax: 32, royal: 40 };
function ripe(S, f, crop) { const F = fields.find(x => x.id === f); for (let i = 0; i < F.cols; i++) for (let j = 0; j < F.rows; j++) S.plots[f + ':' + i + ',' + j] = { s: 2, c: crop, st: 3, g: 0, w: 1 }; GG.Game.ENT.plotsDirty = true; }
/* v59 a field that was worked stays a field. The story used to wipe its tiles after the harvest, and the ground turned back into untouched land.
   3 = reaped or pulled, lying fallow (js/game.js rebuildFarm draws the dry furrows and what the harvest left). Saves from before get it here. */
function fallow(S, f, crop) { const F = fields.find(x => x.id === f); if (!F) return; for (let i = 0; i < F.cols; i++) for (let j = 0; j < F.rows; j++) { const k = f + ':' + i + ',' + j; if (!S.plots[k]) S.plots[k] = crop ? { s: 3, c: crop } : { s: 3 }; } GG.Game.ENT.plotsDirty = true; }
function ripeLeft(S, f) { let n = 0; for (const k in S.plots) if (k.startsWith(f + ':') && S.plots[k].s === 2) n++; return n; }
{ const en = steps.c2_field.enter; steps.c2_field.enter = function (S, G, re) { if (!G.tool('sickle')) G.giveTool('sickle'); if (!re || !S.q.flaxPlanted) { ripe(S, 'pflax', 'flax'); S.q.flaxPlanted = 1; } en.call(this, S, G, re); }; }
{ const en = steps.c2_tempt2.enter; steps.c2_tempt2.enter = function (S, G, re) { if (!S.q.flax2Planted) { ripe(S, 'pflax', 'flax'); S.q.flax2Planted = 1; } en.call(this, S, G, re); }; }
{ const en = steps.c5_year2.enter; steps.c5_year2.enter = function (S, G, re) { G.unlock('royal'); if (!S.q.wheatPlanted) { ripe(S, 'royal', 'wheat'); S.q.wheatPlanted = 1; } en.call(this, S, G, re); }; }
{ const en = steps.c5_patrol.enter; steps.c5_patrol.enter = function (S, G, re) { S.q.chariotOk = 1; /* v18.52 the 은 200 gift (바로의 하사금) is gone, as asked */ en.call(this, S, G, re); }; }
const SCENE_ONLY = { c1_market: 1, c4_answer: 1, c5_years: 1 };
/* v18.35 the cook and the gardener argue by the pool path where the player can find them (no teleporting once he talks to them) */
function quarrelStage(S, G, dt) { const c = G.npc('cook'), g = G.npc('gardener'); if (!c || !g) return; const near = G.dist(-13, 54) < 16; if (!RT.qsOn) { RT.qsOn = 1; if (near) { G.npcWalk('cook', -13.4, 53.6, null, 1.6, GG.NpcAI && GG.NpcAI.pathTo ? GG.NpcAI.pathTo(c.x, c.z, -13.4, 53.6) : null); G.npcWalk('gardener', -15.2, 54.6, null, 1.6); } else { place('cook', -13.4, 53.6, -2.2); place('gardener', -15.2, 54.6, 0.9); } c.act = null; g.act = null; } if (c.walk || g.walk) return; c.face = c.homeFace = Math.atan2(g.x - c.x, g.z - c.z); g.face = g.homeFace = Math.atan2(c.x - g.x, c.z - g.z); c.act = g.act = 'point'; if (near && RT.t - (RT.qsB || 0) > 5) { RT.qsB = RT.t; const k = Math.floor(RT.t / 5) % 2; bubble(k ? 'gardener' : 'cook', k ? '연못 물은 안 돼요!' : '물이 모자라단 말이에요!', 3); } }
function update(dt, S, G, t) { serveTick(S); /* v58u 시중: 상과 등잔, 손에 든 저녁상 */
  if (S.step === 'j_end' && !S.flags.clearMark) { S.flags.clearMark = 1; clearMark(S); } /* v18.73 (the vizier title) */
  dreamTick(dt, S); if (typeof prTick === 'function') prTick(dt, S); if (typeof plTick === 'function') plTick(dt, S); if (typeof proTick === 'function') proTick(dt, S); if (typeof ch2Tick === 'function') ch2Tick(dt, S); if (typeof ch3Tick === 'function') ch3Tick(dt, S); if (typeof ch4Tick === 'function') ch4Tick(dt, S); if (typeof ch5Tick === 'function') ch5Tick(dt, S); if (typeof ch6Tick === 'function') ch6Tick(dt, S); if (typeof ch8Tick === 'function') ch8Tick(dt, S); /* v18.67 prologue (e_prologue.js) */
  const P = G.P, st = S.step; RT.t += dt;
  roadsideTick(S, G); slTick(dt, S); dothanAnyWay(S, G);
  if (P.cpose) { P.cpose.t += dt; if (P.cpose.dur && !P.cpose.hold && P.cpose.t > P.cpose.dur) P.cpose = null; }
  if (P.cpose && P.spd > 0.6 && !GG.Cine.on && ['reach', 'scratchWall', 'shave', 'think', 'bow', 'gather'].includes(P.cpose.k)) P.cpose = null;
  if (P.cpose && P.cpose.hold && !GG.Cine.on && P.spd > 0.6 && !['bound'].includes(P.cpose.k)) P.cpose = null;
  if (S.step === 'c3_dreams' && S.q.dreamGo && GG.DW && GG.DW.on() && !GG.Cine.on && !GG.UI.busy() && !RT.dreamFx && G.dist(DREAM.x, DREAM.z) < 6.5) { if (S.q.dreamGo === 'vine') vineVision(S, G); else basketVision(S, G); }
  if (S.step === 'c2_tempt3' && S.q.called && !GG.Cine.on && !GG.UI.busy() && !Gm().cineOn) { S.q.called = 0; S.q.grab = 0; } /* (closed in the middle of the film: it can be begun again) */
  if (P.spd > 0.8 && P.grounded && !P.ride) for (const p of GG.WADE || []) if (Math.abs(P.x - p.x) < p.w / 2 && Math.abs(P.z - p.z) < p.d / 2) { if ((RT.wadeT = (RT.wadeT || 0) - dt) <= 0) { RT.wadeT = P.spd > 3.5 ? 0.22 : 0.38; G.sfx('step', { surf: 'water', vol: 0.5 }); if (GG.FX && GG.FX.burst) GG.FX.burst(P.x, p.y + 0.4, P.z, 4, { c: [0.75, 0.88, 0.95], sp: 0.7, up: 0.8, size: 0.06, g: 5 }); } break; }
  if (S.q.chain && !between(S, 'c3_cell', 'c3_keeper')) S.q.chain = 0; /* v18.70 the fetters are back for the first night and day (시 105:18); old saves that kept them on lose them */
  if (S.outfit === 'josephFettered' && !GG.Cine.on && !S.q.chain) G.setOutfit('josephPrisoner');
  if (S.q.bound && !between(S, 'p_approach', 'c1_market')) S.q.bound = 0; /* v46 never bound hands without a rope */
  if (S.q.inPit && !(st === 'p_dream' && GG.Cine.on) && !between(S, 'p_approach', 'c1_market')) { S.q.inPit = 0; G.P.cpose = null; } /* and never held in a pit he has left */
  if (S.q.bound && !P.cpose && !GG.Cine.on) P.cpose = { k: 'bound', t: 0, dur: 0, hold: true }; /* (fetters are on the feet: the hands stay free to carry water) */
  if (!S.q.bound && P.cpose && P.cpose.k === 'bound' && !GG.Cine.on) P.cpose = null;
  if (S.q.bound || S.q.chain) P.sprint = false;
  tutorial(dt, S, G);
  caravanUpdate(dt, S, G);
  visionUpdate(dt, S, G, t);
  /* v16.8 a story scene that only starts when its step begins (노예 장터 · 바로의 꿈 해석 · 일곱 해 풍년) must never hang: if the
     step is still here and nothing is playing for 6 s (a puzzle or dialogue was somehow closed), the scene picks up again.
     Talking to 바로 during 꿈 해석 does the same at once. */
  if (SCENE_ONLY[st]) { const idle = !GG.Cine.on && !GG.Game.cineOn && !GG.UI.busy(); RT.sceneIdle = RT.sceneStep === st && idle ? (RT.sceneIdle || 0) + dt : RT.sceneStep === st ? Math.min(0, RT.sceneIdle || 0) : 0; RT.sceneStep = st;
    if (RT.sceneIdle > 6) { RT.sceneIdle = -20; G.UI.toast('멈춘 장면을 다시 이어 가요'); steps[st].enter(S, G, true); } }
  if (st === 'c2_field') { const n = FIELD_N.pflax - ripeLeft(S, 'pflax'); if (n !== S.q.flax) { S.q.flax = n; G.UI.quest(); G.checkStep(); } }
  if (st === 'c2_tempt2') { const n = FIELD_N.pflax - ripeLeft(S, 'pflax'); if (n !== S.q.flax2) { S.q.flax2 = n; G.UI.quest(); G.checkStep(); } }
  if (st === 'c5_year2') { const n = FIELD_N.royal - ripeLeft(S, 'royal'); if (n !== S.q.wheat) { S.q.wheat = n; G.UI.quest(); G.checkStep(); } }
  // fetters clink as he walks
  if (S.q.chain && P.spd > 0.5) { RT.chT = (RT.chT || 0) - dt; if (RT.chT <= 0) { RT.chT = 0.62; G.sfx('chain', { vol: 0.32, pitch: 0.9 + Math.random() * 0.2 }); } }
  // the second chariot
  const ride = !!S.q.riding && !!S.q.chariotOk && !GG.Cine.on;
  G.CAM.zoom = lerp(G.CAM.zoom || 1, S.q.riding ? 2.35 : 1, Math.min(1, dt * 2)); /* v18.24 farther back on the chariot (it is long now) */
  if (S.q.riding) { /* v18.22 galloping (달리기) wears the horses out: breath drains, and at zero the gallop stops until they have rested */
    /* (the game's own sprint already spends breath; the old floor of 60 that kept it full is gone) */
    if (P.exhausted && !RT.horseTired) { RT.horseTired = 1; GG.UI.pop && GG.UI.pop('말이 지쳤어요', '숨을 돌리면 다시 달려요', 'donkey'); } else if (!P.exhausted) RT.horseTired = 0;
    RT.hoof = (RT.hoof || 0) + P.spd * dt; if (RT.hoof > 1.3 && P.spd > 1) { RT.hoof = 0; G.sfx('step', { surf: 'stone', vol: 0.4 + P.spd / 30, pitch: 0.7 + Math.random() * 0.2 }); }
    if (ride && P.spd > 7) { RT.dustT = (RT.dustT || 0) - dt; if (RT.dustT < 0) { RT.dustT = 0.08; G.FX.burst(P.x - Math.sin(P.face) * 1.2, P.y + 0.1, P.z - Math.cos(P.face) * 1.2, 3, { c: [0.85, 0.76, 0.6], sp: 0.8, up: 0.6, size: 0.3, a: 0.6, g: 0.4 }); } } }
  // prefetch the next score
  if (RT.preStep !== st) { RT.preStep = st; const nx = NEXT_TRACK[st]; if (nx && GG.Audio && GG.Audio.prefetch) setTimeout(() => GG.Audio.prefetch(nx), 4000); }
  // buyers line up and the visited one steps aside
  if (st === 'c6_sell') for (const b of BUYERS) { const n = G.npc(b.id); if (n && (S.q.sold || {})[b.id] && !n.left) { n.left = 1; G.npcWalk(b.id, n.x + (Math.random() - 0.5) * 6, n.z + 8, null, 1.4); } }
}
function tutorial(dt, S, G) {
  const P = G.P, st = S.step; if (GG.Cine.on || GG.UI.busy() || (GG.Opening && GG.Opening.on)) return;
  if (st === 'p_wake') { if (!RT.tut0) RT.tut0 = [P.x, P.z]; const moved = Math.hypot(P.x - RT.tut0[0], P.z - RT.tut0[1]);
    if (moved < 3) GG.UI.hint('왼쪽 아래를 끌면 걸어요 · 오른쪽 화면을 끌면 둘러봐요 (키보드: WASD · 방향키)', 'move', 'move');
    else GG.UI.hint('화살표가 가리키는 곳으로 · 아버지 야곱께 가서 A로 말해요', 'goJacob', 'tap'); }
  else if (st === 'p_provision') { if (!S.q.skin) GG.UI.hint('물건 가까이에서 A를 누르면 챙길 수 있어요', 'items', 'tap'); }
  else if (st === 'p_road') { const dl = Math.hypot(P.x - SPOTS.log[0], P.z - SPOTS.log[1]);
    if (dl < 11 && P.z > SPOTS.log[1] - 1) GG.UI.hint('쓰러진 나무가 길을 막았어요 · 점프 버튼(스페이스)으로 넘어요', 'jump', 'jump');
    else if (!RT.ran && P.z > SPOTS.log[1]) { if (P.sprint && P.spd > 5) RT.ran = 1; GG.UI.hint('달리기 버튼을 누른 채 걸으면 빨리 달려요 (키보드: Shift)', 'run', 'run'); }
    else GG.UI.hint(null); }
  else if (st === 'c2_work' && !S.q.w1 && S.water < 4) GG.UI.hint('물이 모자라요 · 우물에서 더 길어 오세요', 'w1water', 'drop');
}

// ------------------------------------------------------------------ BOUNDS · CAMERA · MOVEMENT · POSE
const ESTATE = { x0: -50.4, x1: 16, z0: 26, z1: 84 };
function bounds(P, S) { if (P.x > 1500) return; /* v18.35 the dream land keeps its own limits */
  const st = S.step;
  if (S.q.inPit) { const d = Math.hypot(P.x - PIT.x, P.z - PIT.z), R0 = PIT.wall - 0.48; if (d > R0) { P.x = PIT.x + (P.x - PIT.x) / d * R0; P.z = PIT.z + (P.z - PIT.z) / d * R0; } }
  else { const d = Math.hypot(P.x - PIT.x, P.z - PIT.z), R0 = PIT.r + 1.5; if (d < R0 && d > 0.01) { P.x = PIT.x + (P.x - PIT.x) / d * R0; P.z = PIT.z + (P.z - PIT.z) / d * R0; } }
  if (st === 'c1_caravan' && RT.car) { const n = GG.Game.npc('camel3'); if (n) { const d = Math.hypot(P.x - n.x, P.z - n.z), L = 6.6; if (d > L) { P.x = n.x + (P.x - n.x) / d * L; P.z = n.z + (P.z - n.z) / d * L; } /* v18.40 the rope is tied to the last camel's saddle: he stays behind its tail and never walks into it */ const fx = Math.sin(n.face), fz = Math.cos(n.face), along = (P.x - n.x) * fx + (P.z - n.z) * fz, BACK = 1.9; if (along > -BACK) { P.x -= fx * (along + BACK); P.z -= fz * (along + BACK); } } }
  if (S.q.cellLock) { P.x = clamp(P.x, -21.2, -16.8); P.z = clamp(P.z, -9.3, -6); }
  if (between(S, 'c3_keeper', 'c3_wait') && !GG.Cine.on) { P.x = clamp(P.x, -44.3, -15.7); { const own = P.x > -21.6 && P.x < -16.4 && (P.z < -5.2 || P.x > -20.5 && P.x < -18); P.z = clamp(P.z, own ? -9.2 : -4.6, 13.2); } /* v59 the whole of his own cell, wall to wall (at its west wall he used to be pushed out through the bars) */ }
  if (between(S, 'c2_arrive', 'c2_tempt3')) { const ox = P.x, oz = P.z; P.x = clamp(P.x, ESTATE.x0, ESTATE.x1); P.z = clamp(P.z, ESTATE.z0, ESTATE.z1); if (Math.hypot(ox - P.x, oz - P.z) > 3) { P.y = P.airTop = hAt(P.x, P.z); P.vy = 0; G.snapCam && G.snapCam(); } /* v29 brought back from far off: onto the ground, never dropped from the air */ if ((ox !== P.x || oz !== P.z) && (!RT.estT || RT.t - RT.estT > 6)) { RT.estT = RT.t; GG.UI.toast('보디발의 집 종은 멀리 갈 수 없어요'); } }
  if (S.q.vision) { const d = Math.hypot(P.x + 80, P.z + 203), R0 = 26; if (d > R0) { P.x = -80 + (P.x + 80) / d * R0; P.z = -203 + (P.z + 203) / d * R0; } }
}
function camera(S, G, dt) {
  if (!S.q.inPit) return null; const P = G.P, C = G.CAM;
  const yaw = C.yaw, dist = 2.1, cx = P.x + Math.sin(yaw) * dist, cz = P.z + Math.cos(yaw) * dist, d = Math.hypot(cx - PIT.x, cz - PIT.z), R0 = PIT.wall - 0.25;
  const k = d > R0 ? R0 / d : 1, x = PIT.x + (cx - PIT.x) * k, z = PIT.z + (cz - PIT.z) * k, up = clamp(C.pitch, -0.3, 0.9);
  return { x, y: P.y + 1.25 + up * 0.35, z, lx: P.x - Math.sin(yaw) * 0.6, ly: P.y + 1.95 + up * 1.8, lz: P.z - Math.cos(yaw) * 0.6, fov: 1.1 };
}
function speedMul(S, P, mag) { if (S.q.riding && S.q.chariotOk) return P.sprint ? 1.85 : 2.2; if (S.q.chain) return 0.52; if (S.q.bound) return 0.74; if (S.q.inPit) return 0.6; return 1; }
function pose(pst, S, G) {
  const P = G.P;
  if (S.q.riding && S.q.chariotOk) { pst.act = 'charioteer'; pst.actT = 0; pst.speed = 0; pst.staff = false; pst.carry = null; return; }
  if (S.step === 'p_dream' && GG.DW?.stage) {
    pst.shiver=0; pst.emo=null; pst.ready=false;
    if (GG.Cine.on) {
      pst.talk=pst.listen=false;
      pst.lip=0;
      if (DR.ph===5) GG.Gaze?.at(P,[DF.x,DF.y+25-DR.celBow*7,DF.z-65],.12);
      if (DR.ph===2) GG.Gaze?.at(P,[DF.x,DF.y+.65+DR.rise*1.42,DF.z],.12);
    }
  }
  if (S.step==='p_dream' && (P.cpose?.k==='takeCoat' || P.cpose?.k==='wearCoat' || P.cpose?.k==='nightRest'||P.cpose?.k==='pitRise'||P.cpose?.k==='pitLook')) {
    pst.act=null; pst.emo=null; pst.shiver=0;
  }
  if (P.cpose && !pst.act) { pst.act = P.cpose.k; pst.actT = P.cpose.dur ? Math.min(1, P.cpose.t / P.cpose.dur) : (P.cpose.t % 2) / 2; }
}
function rootY(S, G) { return S.q.riding && S.q.chariotOk ? 0.46 : 0; }
const extra = [{ id: 'chariot', label: S => S.q.riding ? '수레 내리기' : '버금 수레 타기', ic: 'donkey', on: S => !!S.q.chariotOk && between(S, 'c5_patrol'),
  click: (S, G) => { S.q.riding = S.q.riding ? 0 : 1; G.sfx(S.q.riding ? 'whoosh' : 'step'); if (S.q.riding) { S.q.rode = 1; G.UI.tipOnce('chariotRun','달리기 버튼을 누르면 말이 힘차게 달려요'); G.checkStep(); } G.snapCam(); } }];
/* v18.14 the wardrobe lives in the personal chest now (storage.js): EP.openWardrobe / EP.wardOk */
function canSleep(S) { return S.step === 'c2_night1' || S.step === 'p_night'; }

// ------------------------------------------------------------------ DYNAMIC MESHES
const MESH = {};
const softGB = g => GG.softG && GG.softG(g);
const mk = (k, fn) => { if (!MESH[k]) { const g = new GG.GB(k.length * 7 + 3); fn(g, m4(), rng(k.length * 13 + 1)); MESH[k] = R.mesh(g); } return MESH[k]; };
const Mx = {}; const mat = (k, x, y, z, ry, rx, rz, sx, sy, sz) => m4trs(Mx[k] || (Mx[k] = m4()), x, y, z, ry || 0, rx || 0, rz || 0, sx, sy, sz);
function ropeSeg(list, k, a, b, col) { const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], L = Math.hypot(dx, dy, dz) || 1e-3; const ry = Math.atan2(dx, dz), rx = Math.acos(clamp(dy / L, -1, 1));
  list.push({ mesh: mk('rope', g => g.cyl(0.022, 0.022, 1, 5, { base: true, c: col || 0x8a6a40 })), m: mat(k, a[0], a[1], a[2], ry, rx, 0, 1, L, 1) }); }
const wpos = M => [M[12], M[13], M[14]];
function dyn(list, S, G, t) {
  GG.ReedBoats.draw(list,G,t,mk,mat);
  const P = G.P, W = G.W();
  if(GG.Cine.on&&P.cpose?.k==='drawBasin')basinTools(list,P);
  if(GG.Cine.on&&P.cpose?.k==='atDesk')reedPen(list,P);
  if(GG.Cine.on&&RT.haul)hoistLine(list,P);
  if (S.step==='p_dream' && P.cpose && GG.Cine.on) {
    if(P.cpose.k==='takeCoat')coatProp(list,P);
    if(P.cpose.k==='nightRest')restProp(list,P);
  }
  /* v18.78 the water in Jacob's basin: empty until Joseph pours, then it rises */
  if (Math.hypot(P.x - 172.4, P.z - 149.9) < 70 && idx(S) <= ORDER.indexOf('c1_pit')) { const q = S.q.pr || {}, washed = q.wash || idx(S) > ORDER.indexOf('p_wake'), k = !washed ? 0 : q.washAt === undefined ? 1 : Math.min(1, (RT.t - q.washAt) / 1.8);
    if (k > 0) { const wy = 0.49 + 0.15 * k, wr = 0.4 + (wy - 0.47) / 0.21 * 0.12 - 0.006; list.push({ mesh: mk('basinWater', g => g.cyl(1, 1, 0.01, 20, { at: [0, 0, 0], c: 0x5f9cc4, j: 0 })), m: mat('basinWater', 172.4, hAt(172.4, 149.9) + wy, 149.9, 0, 0, 0, wr, 1, wr) }); } } /* (the water fills the open bowl from its bottom (y 0.47) up to just under the rim (0.68)) */
  /* v18.78 the dry branches to gather (the action used to stand over bare grass) */
  { const q = S.q.pr || {}, br = (n, x, z, i) => list.push({ mesh: mk('dryBranch' + (i % 3), g => { g.cyl(0.035, 0.05, 1.2, 5, { at: [0, 0.05, 0], rz: Math.PI / 2, ry: (i % 3) * 0.7, c: 0x6f5b45 }); g.cyl(0.02, 0.03, 0.5, 4, { at: [0.25, 0.07, 0.12], rz: Math.PI / 2, ry: 0.9 + (i % 3) * 0.4, c: 0x5f4b38 }); g.cyl(0.018, 0.025, 0.4, 4, { at: [-0.3, 0.06, -0.1], rz: Math.PI / 2, ry: -0.6, c: 0x7d6a50 }); /* (grey-brown: dry wood, not fresh orange) */ }), m: mat('dryBranch' + n, x, hAt(x, z) + 0.02, z, (i * 1.3) % 3), outline: true });
    if (S.step === 'p_road' && q.rescue === 'search') { /* v50 the way the little one went */ const T = LAMB_SIGN, pr2 = mk('lambPrint', g => { for (const s1 of [-1, 1]) g.sph(1, 6, 4, { at: [s1 * 0.013, 0, 0], s: [0.011, 0.006, 0.026], ry: s1 * 0.14, c: 0x3f3026, j: 0 }); }); for (let i = 0; i < 26; i++) { const k = i / 26, x = lerp(T[0][0] + 1.5, T[1][0] + 0.8, k), z = lerp(T[0][1], T[1][1], k) + Math.sin(i * 0.7) * 0.5 + (i % 2 ? 0.09 : -0.09); list.push({ mesh: pr2, m: mat('lpr' + i, x, hAt(x, z) + 0.022, z, -Math.PI / 2 + Math.cos(i * 0.7) * 0.4, 0, 0, 2), shadow: false }); }
      if ((q.sign || 0) < 2) list.push({ mesh: mk('blackWool', (g, M, r) => { for (let i = 0; i < 9; i++) g.sph(0.045, 6, 5, { at: [(r() - 0.5) * 0.13, (r() - 0.5) * 0.1, (r() - 0.5) * 0.1], s: [1.2, 0.8, 1], c: 0x3a302c }); }), m: mat('blackWool', T[1][0] + 0.1, hAt(T[1][0], T[1][1]) + 0.55, T[1][1] + 0.15, RT.t * 0.2) }); }
    if (S.step === 'p_micah') BRANCH_C.forEach(([x, z], i) => { if (!(q.cb || {})[i]) br('c' + i, x, z, i); });
    if ((S.step === 'p_road' || S.step === 'p_micah') && q.mi === 3) BRANCH_M.forEach(([x, z], i) => { if ((q.br || {})[i]) return; /* v18.80 a pole, a bundle of pegs on a dry bush, a flat stone */
      const mesh = i === 0 ? mk('findPole', g => { g.cyl(0.05, 0.07, 2.6, 6, { at: [0, 0.08, 0], rz: Math.PI / 2, c: 0x6f5b45 }); g.cyl(0.025, 0.03, 0.5, 4, { at: [0.6, 0.12, 0.14], rz: Math.PI / 2, ry: 0.8, c: 0x5f4b38 }); g.cyl(0.12, 0.16, 0.5, 7, { at: [-1.4, 0.18, 0], rz: 1.2, c: 0x5a4632 }); })
        : i === 1 ? mk('findPegs', g => { g.sph(0.42, 6, 4, { at: [0, 0.32, 0], s: [1, 0.8, 1], c: 0x8a7a50 }); for (let k = 0; k < 6; k++) g.cyl(0.018, 0.024, 0.55, 4, { at: [Math.cos(k * 1.1) * 0.22, 0.5, Math.sin(k * 1.1) * 0.22], rz: 0.5 * Math.cos(k), rx: 0.5 * Math.sin(k), c: 0x6a5238 }); })
        : mk('findStone', g => { g.sph(0.17, 6, 4, { at: [0, 0.06, 0], s: [1.3, 0.45, 1], c: 0x8e8678, flat: true }); });
      list.push({ mesh, m: mat('find' + i, x, hAt(x, z) + 0.02, z, i * 1.3), outline: true }); }); }
  // v16.9 the things to pack before the road actually lie there (the action used to float beside the jars over nothing)
  if (S.step === 'p_provision' || S.step === 'p_wake' || S.step === 'p_jacob') {
    if (!S.q.bread) list.push({ mesh: mk('provBread', g => { g.cyl(0.26, 0.2, 0.16, 12, { at: [0, 0.08, 0], c: 0xa57a3c }); g.cyl(0.25, 0.25, 0.02, 12, { at: [0, 0.17, 0], c: 0x7a5530 });
      for (let i = 0; i < 4; i++) g.sph(0.085, 8, 5, { at: [Math.cos(i * 1.6) * 0.11, 0.21, Math.sin(i * 1.6) * 0.11], s: [1, 0.55, 1], c: 0xd8a860 });
      for (let i = 0; i < 3; i++) g.sph(0.045, 6, 4, { at: [Math.cos(i * 2.1 + 0.6) * 0.06, 0.27, Math.sin(i * 2.1 + 0.6) * 0.06], c: 0x6a3a52 }); }), m: mat('provBread', 178.9, hAt(178.9, 152.2), 152.2, 0.4) /* v18.57 a step away from the fire */, outline: true });
    if (!S.q.skin) list.push({ mesh: mk('provSkin', g => { g.sph(0.2, 10, 8, { at: [0, 0.16, 0], s: [1.25, 0.75, 0.85], c: 0x7a5034 }); g.cyl(0.035, 0.045, 0.12, 6, { at: [0.26, 0.24, 0], rz: -1.1, c: 0x6a4228 });
      g.cyl(0.012, 0.012, 0.5, 4, { at: [0, 0.3, 0], rz: 1.5708, c: 0x3a2a1a }); }), m: mat('provSkin', 182.2, hAt(182.2, 155.2), 155.2, 1.1), outline: true }); }
  // v46 whoever stands with bound hands really has a rope round the wrists
  { const tie = (rig, id) => { if (!rig || !rig.world) return; const R = rig.world[HBI.handR], L = rig.world[HBI.handL]; if (!R || !L) return; const ring = mk('wristRope', g => { for (const y of [-0.012, 0.008, 0.028]) g.lathe([[0.034, y - 0.01], [0.049, y - 0.006], [0.049, y + 0.006], [0.034, y + 0.01]], 12, { c: y ? 0xa8854e : 0x8c6a38 }); });
      list.push({ mesh: ring, m: R, outline: true }, { mesh: ring, m: L, outline: true }); const a = wpos(R), b = wpos(L), mid = [(a[0] + b[0]) / 2, Math.min(a[1], b[1]) - 0.05, (a[2] + b[2]) / 2]; ropeSeg(list, id + 'a', a, mid); ropeSeg(list, id + 'b', mid, b); ropeSeg(list, id + 'c', mid, [mid[0], mid[1] - 0.24, mid[2]]); };
    if (P.cpose && /^(bound|plea|riseBound)$/.test(P.cpose.k)) tie(P.rig, 'wb'); for (const id of ['cupbearer', 'baker', 'simeon']) { const n = G.npc(id); if (n && n.vis && n.act === 'bound') tie(n.rig, 'wb' + id); } }
  // the rope: last camel → Joseph's hands
  if (S.q.bound && (S.step === 'c1_caravan' && RT.car || RT.onRope)) { const n = G.npc('camel3'); if (n && n.vis) { const a = [n.x - Math.sin(n.face) * 0.9, n.y + 1.2, n.z - Math.cos(n.face) * 0.9], h = wpos(P.rig.world[HBI.handR]), mid = [(a[0] + h[0]) / 2, Math.min(a[1], h[1]) - 0.35, (a[2] + h[2]) / 2];
    ropeSeg(list, 'r1', a, mid); ropeSeg(list, 'r2', mid, h); } }
  // the second chariot and its horses (v18.24b: cart.js draws the wagon itself)
  if (S.q.riding && S.q.chariotOk && !GG.Cart) {
    const f = P.face, y = P.y + (G.EP().rootY ? 0 : 0);
    list.push({ mesh: mk('chariot', g => { g.box(1.3, 0.08, 1.0, { at: [0, 0.42, 0], c: 0x8a6440 }); g.box(1.3, 0.62, 0.06, { at: [0, 0.74, 0.48], c: 0xd9a73a }); for (const s of [1, -1]) { g.box(0.06, 0.5, 0.95, { at: [s * 0.62, 0.7, 0], c: 0xd9a73a }); g.cyl(0.42, 0.42, 0.07, 14, { at: [s * 0.74, 0.42, -0.1], rz: Math.PI / 2, c: 0x6a4a30 }); g.cyl(0.06, 0.06, 0.14, 6, { at: [s * 0.78, 0.42, -0.1], rz: Math.PI / 2, c: 0xd9a73a }); }
      g.box(0.08, 0.08, 2.2, { at: [0, 0.6, 1.5], rx: -0.15, c: 0x8a6440 }); g.box(1.8, 0.07, 0.07, { at: [0, 0.82, 2.55], c: 0x8a6440 }); band2(g); }), m: mat('char', P.x, y, P.z, f), outline: true });
    for (const s of [1, -1]) { const hx = P.x + Math.sin(f) * 2.6 + Math.cos(f) * s * 0.55, hz = P.z + Math.cos(f) * 2.6 - Math.sin(f) * s * 0.55; RT.hph = (RT.hph || 0) + 0; }
  }
  // the banquet table
  { const open = (S.step === 'c2_tempt3' && S.q.called) || S.step === 'c2_flee', door = GG.POTDOOR; if (door) door.on = !open; RT.pdA = (RT.pdA || 0) + ((open ? 1.75 : 0) - (RT.pdA || 0)) * 0.12;
    if (Math.hypot(G.P.x + 30, G.P.z - 34) < 60) list.push({ mesh: mk('pdoor', g => { g.box(1.95, 2.46, 0.09, { at: [0.975, 1.23, 0], c: 0x7a5232 }); for (const y of [0.5, 1.2, 1.9]) g.box(1.95, 0.1, 0.12, { at: [0.975, y, 0], c: 0x5a3e28 }); g.cyl(0.05, 0.05, 0.04, 8, { at: [1.75, 1.15, 0.07], rx: PI / 2, c: 0xc8a040 }); }), m: mat('pdoor', -31.5, hAt(-30.5, 32.5) + 0.05, 32.5, -RT.pdA), outline: true }); }
  if (S.step === 'c2_banquet') { if (GG.BQ) { GG.BQ.table.on = true; GG.BQ.serve.on = true; }
    list.push({ mesh: mk('bqTable', g => { g.cyl(1.25, 1.25, 0.07, 22, { at: [0, 0.66, 0], c: 0x8a6440 }); g.cyl(1.3, 1.3, 0.03, 22, { at: [0, 0.61, 0], c: 0x6a4a30 }); g.cyl(0.22, 0.32, 0.62, 12, { at: [0, 0.31, 0], c: 0x6a4a30 }); g.cyl(1.0, 1.0, 0.012, 22, { at: [0, 0.7, 0], c: 0xf0e8d6 });
      for (let i = 0; i < 5; i++) { const a = i / 5 * PI * 2 + 0.3, x = Math.sin(a) * 0.82, z = Math.cos(a) * 0.82; g.cyl(0.19, 0.15, 0.04, 12, { at: [x, 0.725, z], c: 0xd8c49a }); g.sph(0.09, 7, 5, { at: [x, 0.77, z], s: [1.3, 0.6, 1.2], c: [0xd8a060, 0x6a3a5a, 0xc8783a, 0xe8c070, 0x7a4a3a][i] }); g.lathe([[0.02, 0], [0.05, 0.02], [0.06, 0.1], [0.04, 0.13]], 8, { at: [x * 0.68 + Math.cos(a) * 0.14, 0.71, z * 0.68 - Math.sin(a) * 0.14], c: 0xb5673a }); }
      g.lathe([[0.04, 0], [0.13, 0.1], [0.14, 0.26], [0.06, 0.4], [0.08, 0.45]], 10, { at: [0.1, 0.7, -0.12], c: 0x8a3a3a }); g.cyl(0.26, 0.2, 0.08, 12, { at: [-0.1, 0.74, 0.14], c: 0x2f8a77 }); for (let i = 0; i < 7; i++) g.sph(0.06, 6, 4, { at: [-0.1 + (i % 3 - 1) * 0.1, 0.81, 0.14 + (Math.floor(i / 3) - 1) * 0.09], c: [0xd8a060, 0x6a3a5a, 0xd9a73a][i % 3] });
      for (const [sx, sz] of [[-1.53, -1.7], [-2.1, 0.95], [0.25, 2.3], [1.15, -2]]) { g.box(0.46, 0.06, 0.4, { at: [sx, 0.42, sz], c: 0x8a6440 }); for (const [x, z] of [[-0.17, -0.14], [0.17, -0.14], [-0.17, 0.14], [0.17, 0.14]]) g.cyl(0.03, 0.03, 0.4, 4, { at: [sx + x, 0.2, sz + z], c: 0x6a4a30 }); } }), m: mat('bqTable', -30.4, hAt(-30.4, 38.9) + 0.06, 38.9, 0), outline: true }); }
  else if (GG.BQ && GG.BQ.table.on) { GG.BQ.table.on = false; GG.BQ.serve.on = false; }
  if (S.step === 'c2_banquet') list.push({ mesh: mk('feast', g => { ENVX.tableEg(g, m4()); for (let i = 0; i < 4; i++) { g.lathe([[0.05, 0], [0.16, 0.1], [0.18, 0.32], [0.08, 0.5], [0.1, 0.55]], 8, { at: [-0.6 + i * 0.4, 0.84, -0.15], c: [0x8a3a3a, 0xc8865a, 0xd8b860, 0x6a4a6a][i] }); }
      for (let i = 0; i < 5; i++) g.sph(0.09, 6, 4, { at: [-0.5 + i * 0.25, 0.9, 0.2], s: [1.4, 0.7, 1], c: 0xd8a060 }); for (let i = 0; i < 7; i++) g.sph(0.05, 5, 4, { at: [0.3 + (i % 3) * 0.1, 0.9, 0.18 + Math.floor(i / 3) * 0.08], c: 0x6a3a5a }); }), m: mat('feast', -40.1, hAt(-40.1, 43.1), 43.1, PI / 2), outline: true });
  // v18.13 the coat lying on the ground at the pit (garment motif, 창 37:23)
  if (RT.coatG && S.step === 'p_approach') list.push({ mesh: mk('coatW', g => { const C = LOOK.josephCoat.mantleStripes, O = { ds: true, inner: 0.62, j: 0 }, F = Math.sin; /* v51 a coat torn off and dropped: body, spread hem, one sleeve flung out and one folded under (it was a flat rug with a hole in it) */
    const body = (sg) => g.surf((u, v) => { const s = (u - 0.5) * 2, w = 0.25 + 0.2 * v * v + 0.05 * F(v * 7 + sg), open = sg > 0 ? 0.05 + 0.13 * v : 0, x = s * w + 0.09 * F(v * 3.1), gap = sg > 0 && Math.abs(s) < open ? 1 : 0; return [x, (sg > 0 ? 0.13 : 0.07) + (1 - s * s) * 0.05 + 0.035 * F(u * 17 + v * 5) * (0.4 + v) + 0.03 * F(v * 13 + u * 4) - gap * 0.045, (v - 0.45) * 1.25 + 0.03 * F(u * 9)]; }, 44, 26, Object.assign({ cuv: (u, v) => sg > 0 && Math.abs(u - 0.5) < 0.025 + 0.06 * v ? 0xd8c8a4 : v > 0.95 ? C[0] : GG.weaveCol(C, u, v) }, O));
    body(-1); body(1);
    const sleeve = (P0, P1, P2, r0, r1) => g.surf((u, v) => { const q = 1 - v, cx = q * q * P0[0] + 2 * q * v * P1[0] + v * v * P2[0], cz = q * q * P0[1] + 2 * q * v * P1[1] + v * v * P2[1], dx = 2 * q * (P1[0] - P0[0]) + 2 * v * (P2[0] - P1[0]), dz = 2 * q * (P1[1] - P0[1]) + 2 * v * (P2[1] - P1[1]), l = Math.hypot(dx, dz) || 1, a = u * Math.PI * 2, r = r0 + (r1 - r0) * v + 0.012 * F(v * 22 + a); return [cx - dz / l * Math.cos(a) * r, 0.115 + Math.sin(a) * r * 0.42 + 0.02 * F(v * 9), cz + dx / l * Math.cos(a) * r]; }, 18, 18, Object.assign({ cuv: (u, v) => GG.weaveCol(C, 0.5 + v * 0.5, u) }, O));
    sleeve([0.2, -0.42], [0.5, -0.5], [0.74, -0.2], 0.12, 0.14); sleeve([-0.2, -0.42], [-0.52, -0.36], [-0.4, 0.06], 0.12, 0.14); }), m: mat('coatW', RT.coatG.x, RT.coatG.y, RT.coatG.z, 0.7), outline: true });
  else if (RT.coatG && S.step !== 'p_approach') RT.coatG = null;
  // grain piled before the granaries
  const sacks = RT.sacks || (between(S, 'c5_years') ? 3 : 0);
  if (sacks && GG.StoreYard) for(const s of sites) {
    if (!S.built[s.id] && S.step!=='c5_years') continue;
    list.push({mesh:mk('sacks'+sacks,(g,M,r)=>GG.StoreYard.sacks(g,M,r,sacks)),
      m:mat('sk'+s.id,s.x,hAt(s.x,s.z),s.z,0),outline:false});
  }
  if(GG.StoreYard && G.npc('scribeR')?.vis){
    const n=G.npc('scribeR');
    if(n.d.sit && !n.noSit && !n.walk && !n.seatY && !n.pass) list.push({
      mesh:mk('scribe.stool',GG.StoreYard.stool),
      m:mat('scribe.stool',n.x,n.y??hAt(n.x,n.z),n.z,n.homeFace),outline:true});
  }
  dreamDyn(list, S, G, t); if (typeof prDyn === 'function') prDyn(list, S, G, t); if (typeof plDyn === 'function') plDyn(list, S); slDyn(list, S); if (typeof ch8Dyn === 'function') ch8Dyn(list, S, G, t);
}
function band2(g) { for (let i = 0; i < 6; i++) g.box(0.2, 0.08, 0.02, { at: [-0.5 + i * 0.2, 0.92, 0.52], c: [0x2c5aa0, 0xb3472e, 0x2f8a77][i % 3] }); }
const HR = { rigs: [new Rig(AB.horse), new Rig(AB.horse)], ph: 0 };
// Live, resting pack animals at the two stopping places. Only build a
// saddle and a skeleton once the player or a story camera gets close.
function restAtCamp(list,S,game,t){
  const C=game.CAM, P=game.P, h=S.time%24;
  for(const a of campAnimals){
    const d=Math.hypot(C.x-a.x,C.z-a.z);
    if(d>52)continue;
    if(!a.rig){
      a.rig=new Rig(AB.camel);
      a.M=m4trs(m4(),a.x,a.y,a.z,a.face);
      a.rig.update(a.M);
      a.sk={mesh:game.animalMesh('camel','plain',a.extra),bones:a.rig.bones,
        bs:[a.x,a.y+.76,a.z,2.374],observed:a};
      a.attend=0;
    }
    const dx=P.x-a.x,dz=P.z-a.z,k=clamp((6-Math.hypot(dx,dz))*.296,0,1);
    const diff=Math.atan2(dx,dz)-a.face;
    const dt=a.tick==null?.033:clamp(t-a.tick,0,.112);
    a.tick=t;
    const turn=Math.atan2(Math.sin(diff),Math.cos(diff));
    a.sleep=k<.13&&(h>21.2+a.seed*.16||h<4.55-a.seed*.104);
    a.attend+=(k*clamp(turn,-.69,.69)-a.attend)*-Math.expm1(-dt*2.86);
    animAnimal(a.rig,{phase:0,speed:0,lie:true,seed:a.seed,sleep:a.sleep,attend:a.attend},t);
    a.rig.update(a.M);
    a.sk.outline=d<19;
    a.sk.shadow=d<25;
    list.push(a.sk);
  }
}
function skinned(list, S, G, t) {
  dreamSkinned(list);
  restAtCamp(list,S,G,t);
  if(!RT.noCloak)try{CLK.draw(list,S,G,t);fetters(list,S,G);}catch(e){RT.noCloak=true;console.error('cloak',e);} // 창 39:12 (e_garment.js)
  if (S.q.riding && S.q.chariotOk) { const P = G.P, f = P.face, CT = GG.Cart, hv = CT && CT.hv ? Math.abs(CT.hv()) : P.spd, ex = CT && CT.sx ? CT.sx() : 0; const dt=HR.tick==null?0:clamp(t-HR.tick,0,.1); HR.tick=t;
    HR.ph+=hv*dt*1.6; /* v18.25b the horses run at their own pace, a little ahead of the wagon when the traces are taut */
    const bk = CT && CT.beast ? CT.beast() : 'horse', RG = bk === 'horse' ? HR.rigs : (HR['r' + bk] || (HR['r' + bk] = [new Rig(AB[bk]), new Rig(AB[bk])])); /* v18.45 oxen pull the cart */
    RG.forEach((rig, i) => { const s = i ? 1 : -1, hx = P.x + Math.sin(f) * (2.6 + ex) + Math.cos(f) * s * 0.55, hz = P.z + Math.cos(f) * (2.6 + ex) - Math.sin(f) * s * 0.55;
      animAnimal(rig, { speed: hv * (bk === 'horse' ? 0.55 : 1.1), phase: HR.ph + i * 0.4, graze: false }, t); rig.update(m4trs(HR['M' + i] || (HR['M' + i] = m4()), hx, hAt(hx, hz), hz, f));
      list.push({ mesh: bk === 'horse' ? G.animalMesh('horse', 'plain', { royal: 1 }) : G.animalMesh(bk, 'plain'), bones: rig.bones, outline: true }); }); }
}
// light: the moonlight shaft in Joseph's cell, the dream glows
let shechemHooves;
function drawShechemTracks(list, G, t) {
  const W = G.W();
  if (!shechemHooves) {
    const builder = new GG.GB(7);
    const random = rng(735);
    const hoof = [[-0.08, -0.15], [-0.16, -0.03], [-0.12, 0.16], [-0.045, 0.21], [0, 0.08], [0.045, 0.21], [0.12, 0.16], [0.16, -0.03], [0.08, -0.15]];
    for (let i = 1; i < SHECHEM_TRACK.length; i++) {
      const [ax, az] = SHECHEM_TRACK[i - 1], [bx, bz] = SHECHEM_TRACK[i];
      const dx = bx - ax, dz = bz - az, len = Math.hypot(dx, dz);
      const fx = dx / len, fz = dz / len;
      for (let along = 0.45, j = 0; along < len; along += 0.84, j++) {
        const side = (j % 2 ? 1 : -1) * (0.23 + random() * 0.19);
        const x = ax + fx * along + fz * side, z = az + fz * along - fx * side;
        const point = (u, v) => {
          const px = x + fz * u + fx * v, pz = z - fx * u + fz * v;
          return [px, W.heightAt(px, pz) + 0.045, pz];
        };
        const center = point(0, -0.025);
        const edge = hoof.map(([u, v]) => point(u * 1.36, v * 1.3));
        for (let p = 0; p < edge.length; p++) builder.tri(center, edge[p], edge[(p + 1) % edge.length], { c: 0xffffff });
      }
    }
    shechemHooves = { mesh: R.mesh(builder), m: m4(), alpha: true };
  }
  const sense = GG.Focus?.sense;
  const highlight = sense && sense.t < 8;
  shechemHooves.color = highlight ? [0.93, 0.78, 0.43, 0.9] : [0.18, 0.11, 0.065, 0.77];
  list.push(shechemHooves);
}

function flats(list, S, G, t) {
  const hr = S.time % 24; if (typeof prFlats === 'function') prFlats(list);
  if (S.step === 'p_shechem' && G.dist(...SPOTS.shechem) < 85) drawShechemTracks(list, G, t);
  const light=GG.Haze;
  if(RT.godRay>0){
    const {x,z}=DREAM,y=hAt(x,z);
    light.draw(list,'vision',[x-1.8,y+25,z-.6],[x,y+.058,z],3.46,
      [1,.874,.595],.82*RT.godRay,t,{noSource:true});
  }
  if(between(S,'c3_cell','c4_shave')&&(hr>19||hr<5.5||RT.grace>0)){
    const h=hAt(-18.4,-9),k=RT.grace>0?.337+RT.grace*.529:.32;
    light.draw(list,'cell',[-18.4,h+2.75,-9.55],[-18.4,h+.065,-8],.784,
      RT.grace>0?light.warm:light.cool,k,t,{length:1.71});
  }
  if(S.q.vision&&!GG.Cine.on){
    const v=VISION.find(q=>!visSeen(S,q.id));
    if(v){
      const {x,z}=v,y=hAt(x,z);
      light.draw(list,'path',[x,y+5.2,z],[x,y+.056,z],1.816,
        light.warm,.9,t,{noSource:true,hot:true,length:1.44});
    }
  }
}

// ------------------------------------------------------------------ LOAD · DAY
const SHORTER_STEPS = {
  p_micah: 'p_shechem', p_road2: 'p_shechem', p_night: 'p_shechem',
  c2_tour: 'c2_work',
  c2_quiz: 'c2_days', c2_story: 'c2_days', c2_night1: 'c2_days', c2_flax2: 'c2_store', /* v46 the days of work are back: trust is earned */
  c2_banquet: 'c2_manage', c2_seasons: 'c2_tempt1',
  c5_year1: 'c5_farm', c5_year2: 'c5_haul', /* v50 the plenty years are back (e_plenty.js) */
  c6_west: 'c6_sell', c6_south: 'c6_sell'
};
function resumeShorterStory(S, G) {
  const next = SHORTER_STEPS[S.step];
  if (next) {
    if (S.step === 'c3_charge') S.q.chain = S.q.cellLock = 0;
    if (S.step === 'c6_west' || S.step === 'c6_south') {
      S.q.c6carry = 0;
      const opened = S.q.opened || (S.q.opened = {});
      opened.A = opened.B = opened.C = 1;
    }
    S.step = next;
  }
  if (S.step === 'c2_flee' && S.q.jail) {
    S.q.jail = null; S.q.bound = 0; S.step = 'c3_cell';
    G.teleport(-18.4, -6.2, Math.PI);
  }
}
function onLoad(S, G) {
  if (shechemHooves) { R.free(shechemHooves.mesh); shechemHooves = null; }
  if (G.mode === 'play') resumeShorterStory(S, G);
  RT.car = null; RT.cows.length = 0; RT.ears = null; RT.dreamFx = null; RT.dust = 0; RT.sacks = 0; RT.grace = 0; RT.lookBack = 0; RT.tut0 = null; RT.preStep = null; GG.Game.musicOverride = null; G.CAM.zoom = 1;
  const want = S.step === 'j_end' ? 'normal' /* v54 the famine is over: the fields are green again */ : between(S, 'c6_dry') ? 'famine' : between(S, 'c5_years') ? 'plenty' : 'normal';
  if (LAND !== want) { LAND = want; G.W().recolor(color); }
  if (between(S, 'c6_open') && S.step !== 'c6_open') { /* the land stays dry */ }
  if (S.step === 'c1_pit') S.q.inPit = 1; if (!S.q.inPit) G.P.cpose = null;
  if (S.step === 'c2_field' && !S.q.flaxPlanted) { ripe(S, 'pflax', 'flax'); S.q.flaxPlanted = 1; }
  RT.ch5t = 0; RT.ch5say = 0; RT.ch5a = null;
  try { if (between(S, 'c2_field') && (S.step !== 'c2_field' || S.q.c2 && S.q.c2.fBind)) fallow(S, 'pflax', 'flax'); if (between(S, 'c5_farm') && S.unlocked && S.unlocked.royal && !(S.step === 'c5_farm' && PB(S).i === 0)) fallow(S, FIELD5, between(S, 'c6_dry') ? null : 'wheat'); } catch (e) { }
  if (between(S, 'c5_year2')) G.unlock('royal');
  G.P.sleeping = false; G.P.sit = false; G.P.kneel = false;
  vizTitle(S, G);
}
/* v18.73 once the story has reached its end (j_end, in any slot), the title shows Joseph as Egypt's vizier (linen robe, gold chain)
   · v18.74 seen from the front: Pharaoh's palace gate and its two towers fill the picture, Joseph stands in the middle before it and looks at us;
   under the name 「애굽의 총리 · 사브낫바네아」 */
const CLEAR_KEY = 'yakgil_joseph_clear', TITLE0 = {}, TITLE_BACK = 10; /* Joseph stands 10 m in front of the gate */
function clearMark(S) { if (S && S.step === 'j_end') { try { localStorage.setItem(CLEAR_KEY, '1'); } catch (e) { } } }
const clearedJ = () => { try { return localStorage.getItem(CLEAR_KEY) === '1'; } catch (e) { return false; } };
function vizTitle(S, G) { const E = GG.EP.joseph, sub = document.getElementById('tSub'); clearMark(S);
  if (!('cam' in TITLE0)) { TITLE0.cam = E.titleCam; TITLE0.music = E.titleMusic; }
  const on = G.mode === 'title' && clearedJ(); if (GG.Title) GG.Title.stop(); if (sub) sub.hidden = !on; G.titleHero = on;
  document.getElementById('title')?.classList.toggle('reunion',on);
  if (!on) { E.titleCam = TITLE0.cam; E.titleMusic = TITLE0.music; if (G.mode === 'title') titleVista(S, G); return; }
  const W = G.W(), P = G.P, x = SPOTS.palaceGate[0], z = SPOTS.palaceGate[1] + TITLE_BACK;
  P.x = x; P.z = z; P.y = W.heightAt(x, z); P.face = 0; P.vx = P.vz = 0; P.emote = null; P.cpose = null; P.carry = null; S.hand = null; P.face = -.105; S.time = 16.65;
  G.setOutfit('josephVizier');
  // Do not borrow live followers or move anyone in the saved world.
  for(const n of Object.values(G.ENT.npcs))n.forceVis=false;
  const cast=[
    ['jacob',-.76,1.08], ['asenath',.76,1.14],
    ['benjaminAdult',-1.42,2.08], ['judah',1.48,2.04],
    ['manasseh',.858,.513,.713], ['ephraim',-.889,.546,.652],
    ['reuben',-.654,2.82], ['simeon',.72,2.83], ['levi',-2.04,2.19], ['dan',2.12,2.43],
    ['naphtali',-2.87,3.06], ['gad',2.95,3.18], ['asher',-1.315,3.82],
    ['issachar',1.11,3.82], ['zebulun',-1.98,4.11], ['dinah',2.02,4.18]
  ];
  const villagers=['official','maid','woman','scribe','farmer','elder'];
  for(const side of [-1,1])for(let i=0;i<8;i++){
    const dx=i<5?.757+.927*i:3.53+.797*(i-5);
    cast.push([villagers[(i+(side===1?2:0))%6],side*dx,i<5?5.43+.41*(i%2):3.82+.42*(i%2)]);
  }
  cast.forEach(([look,dx,dz,scale],i)=>{
    const faceId=look==='benjaminAdult'?'benjamin':look;
    const n=G.spawnNPC({id:'reunion'+i,name:NM[faceId]||'애굽 사람',look:LOOK[look],
      faceId:i<16?faceId:undefined,scale,x:x+dx,z:z-dz,
      dy:GG.Title.step(dz)+(dz<1.35?.083:.026),
      face:-Math.sign(dx)*(i===0?.36:.09+(.137*i)%.208),
      noTalk:true,noTag:true,noBond:true,reunion:true,fixed:true});
    n.forceVis=true;
  });
  E.titleCam={x,z,r:5.72,h:0,fn:GG.Title.reunion};
  E.titleMusic='j_finale';
}
function titleVista(S, G) { if (GG.Title) GG.Title.start(S, G); }
function onDay(S, G) { if (between(S, 'c5_patrol', 'c5_years')) { S.silver += 0; } }
function calmWeather(S) { return !!(S.step === 'p_micah' || S.step === 'p_night' || S.q.vision || RT.dreamFx || S.q.inPit || between(S, 'c2_tempt3', 'c3_cell') || between(S, 'c4_shave', 'c4_answer') || (GG.Opening && GG.Opening.on)); }
function calmSurv() { return true; }
function climate(S, x, z, hr) { if (canaanK(x) > 0.5) return null; return { clear: 0.66, cloudy: 0.12, rain: 0.004, storm: 0, wind: 0.12, dust: LAND === 'famine' ? 0.22 : 0.06, fog: hr > 4 && hr < 8 && fert(x, z) > 0.5 ? 0.08 : 0 }; }
function quiet(S) { return !!(S.q.inPit || S.q.vision || between(S, 'c2_tempt3', 'c3_cell') || S.step === 'c1_caravan' || S.step === 'c3_wait'); }
function ledger(S) {
  const buyers = { ...S.q.sold, ...S.q.c6?.sold };
  const rows = [
    ['배운 애굽 말', Object.keys(S.q.words || {}).length + '개'],
    ['지은 곳간', ['granA', 'granB', 'granC'].filter(k => S.built[k]).length + '채'],
    ['곡식을 판 사람', Object.keys(buyers).length + '명']
  ];
  const allocation = S.q.c6?.allocation;
  if (allocation) rows.push(['첫 곡식 배급', allocation === 'seed' ? '다음 파종용 씨곡식을 남김' : '끼니가 필요한 집에 나눔']);
  rows.push(['지난 날', S.day + '일']);
  return { title: '요셉의 기록', rows };
}
function worldFacts(S) {
  if (before(S, 'c1_caravan')) return '요셉은 헤브론에 사는 야곱의 열한째 아들로, 채색옷을 입은 열일곱 살 목자 소년이다.';
  if (before(S, 'c3_cell')) return '여기는 애굽 땅이다. 요셉은 가나안에서 팔려 온 히브리 종으로, 시위대장 보디발의 집에서 일한다. 애굽 말을 배우는 중이다.';
  if (before(S, 'c4_court')) return '요셉은 왕의 옥에 갇힌 히브리 사람이다. 간수장이 옥중 일을 그에게 맡겼다.';
  return '요셉은 바로가 세운 애굽의 총리(사브낫바네아)다. 풍년에 오분의 일을 거두어 곳간에 쌓게 했다. 여기는 애굽 땅이고, 사람들은 나일 강을 따라 산다.';
}
function rumors(S) { if (between(S, 'c6_open')) return ['곳간 문이 열렸습니다! 총리님 덕분에 우리 아이들이 살았습니다.', '가나안에서도 곡식을 사러 사람들이 온다고 합니다.']; /* v18.42 said to the vizier himself: polite */
  if (between(S, 'c5_patrol')) return ['총리님이 각 성마다 곳간을 짓게 하셨대요.', '버금 수레를 탄 총리님을 봤어요? 히브리 사람이라던데요.', '올해는 밀이 사람 키만큼 자랐어요!'];
  return ['나일 강이 불어날 철이 다가와요.', '온의 신전 앞에 새 오벨리스크를 세운다더군요.']; }
const chatter = [
  { a: 'cook', b: 'gardener', when: S => between(S, 'c2_arrive', 'c2_tempt2'), lines: [[0, '앙쿠! 연못 물 좀 쓰자니까.'], [1, '연꽃이 다 죽는다고 몇 번을 말해!']] },
  { a: 'neb', b: 'ameni', when: S => between(S, 'c2_arrive', 'c2_quiz'), lines: [[0, '저 히브리 녀석, 말 한마디 못 알아듣던데.'], [1, '두고 보게. 눈빛이 다른 아이야.']] },
  { a: 'prisA', b: 'prisB', when: S => between(S, 'c3_keeper', 'c3_wait') && S.step !== 'c3_fire' && !(S.step === 'c3_charge' && Object.keys(S.q.fed || {}).length >= 4 && !S.q.fight) /* v58v not while they quarrel over the straw or while the straw burns */, r: 7, lines: [[0, '저 히브리 사람은 왜 늘 기도하지?'], [1, '그 덕에 우리가 물이라도 마시잖아.']] },
  { a: 'magician', b: 'sage', when: S => between(S, 'c4_court', 'c4_answer'), r: 16, lines: [[0, '히브리 죄수가 바로의 꿈을 푼다고?'], [1, '…우리가 못 푼 꿈이에요. 지켜봅시다.']] },
  { a: 'reuben', b: 'judah', when: S => S.step === 'c1_pit', r: 8, lines: [[0, '…해가 지면 내가 구덩이 쪽을 살펴보겠다.'], [1, '왜, 형? 마음이 약해졌소?']] },
  { a: 'ct_mer', b: 'ct_wat', when: S => between(S, 'c5_patrol'), lines: [[0, '총리님 수레가 지나갔다며?'], [1, '말들이 금빛 굴레를 쓰고 있더래요!']] },
];

// ------------------------------------------------------------------ OPENING
const SV = (body, sky) => `<svg viewBox="0 0 320 200" xmlns="http://www.w3.org/2000/svg">${sky || ''}${body}</svg>`;
const STARS = (n, seed) => { let s = '', r = rng(seed); for (let i = 0; i < n; i++) s += `<circle cx="${(r() * 320).toFixed(1)}" cy="${(r() * 110).toFixed(1)}" r="${(0.4 + r() * 1.1).toFixed(2)}" fill="#fff6dc" opacity="${(0.4 + r() * 0.6).toFixed(2)}"/>`; return s; };
const SKY_N = `<defs><linearGradient id="jn" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0a1230"/><stop offset=".72" stop-color="#2b3b70"/><stop offset="1" stop-color="#6a5274"/></linearGradient><radialGradient id="jf" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#ffcf70" stop-opacity=".85"/><stop offset="1" stop-color="#ff9a40" stop-opacity="0"/></radialGradient></defs><rect width="320" height="200" fill="url(#jn)"/>`;
const SKY_D = `<defs><linearGradient id="jd" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7fb2d8"/><stop offset=".7" stop-color="#f2d8a8"/><stop offset="1" stop-color="#e8b878"/></linearGradient></defs><rect width="320" height="200" fill="url(#jd)"/>`;
const SKY_G = `<defs><linearGradient id="jg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f6c66a"/><stop offset=".6" stop-color="#f4dca0"/><stop offset="1" stop-color="#e6a85a"/></linearGradient></defs><rect width="320" height="200" fill="url(#jg)"/>`;
const COATS = (x, y, s) => { const C = ['#b3472e', '#e5b552', '#2f8a77', '#2c5aa0', '#c06a9a', '#f0e6cc']; let o = ''; for (let i = 0; i < 6; i++) o += `<path d="M${x - 9 * s} ${y + i * 5 * s}H${x + 9 * s}V${y + (i + 1) * 5 * s}H${x - 9 * s}z" fill="${C[i]}"/>`; return o; };
const BOY = (x, y, s, c) => `<g><circle cx="${x}" cy="${y - 8 * s}" r="${5 * s}" fill="${c || '#c98a5a'}"/><path d="M${x - 5 * s} ${y - 12 * s}Q${x} ${y - 16 * s} ${x + 5 * s} ${y - 12 * s}" fill="#2a1810"/>${COATS(x, y - 3 * s, s)}<path d="M${x - 4 * s} ${y + 27 * s}V${y + 36 * s}M${x + 4 * s} ${y + 27 * s}V${y + 36 * s}" stroke="#7a5232" stroke-width="${2.4 * s}"/></g>`;
const OPENING = {
  music: 'j_theme', startLabel: '이야기 시작하기',
  /* v29 no still pages any more: the first settings over the live world, then 창 37:2–4 as a scene and the two dreams, played (e_dream.js) */
  pages: [],
  setup: false, /* v32 the story begins at once; the settings are in the menu */
  after(S, G) { if (S.step === 'p_dream') coldOpen(S, G); else morningFire(S, G); },
};
/* the morning by the fire, right after the dreams (v18.35 he begins out in the open) */
function morningFire(S, G) {
  const bx = 177.11, bz = 153.76, h = hAt(bx, bz), jx = 170.6, jz = 150.8, ff = -1.023;
  let beckoned=false;
  G.teleport(bx, bz, ff); cpose('byFire', 0, true); S.time = 6.4; /* v23 on the log seat beside the fire */
  cine([{ hour: 6.4, title:'야곱의 장막', sub:'헤브론 골짜기 · 창세기 37:1–14', cam: [bx + 30, h + 26, bz + 34], cam2: [bx + 7, h + 4, bz + 7], look: [176, h + 1, 152], look2: [bx, h + 0.8, bz], dur: 7, fadeIn: 1.4, music: 'j_canaan', t: '그 형들이 세겜에 가서 아비의 양떼를 칠 때에', ref: '창세기 37:12' },
    {
      cam:[bx-2.19,h+1.12,bz+2.25],cam2:[bx-1.344,h+1.142,bz+2.47],
      look:[bx-.436,h+.785,bz-.167],look2:[bx-.325,h+.825,bz-.108],
      keepFrame:true,dur:4.6,fov:.838
    },
    { fn: () => { cpose('riseFromFire',1.66,false); },
      each:t=>{
        const P=G.P,u=sst(.232,1.462,t);
        // The log is next to the fire. Stand facing the open side, trace
        // the rim, then turn toward Jacob before returning the controls.
        const m=clamp((t-1.55)/2.106,0,1),v=sst(0,1,m);
        const X=bx+Math.sin(ff)*.444*u,Z=bz+Math.cos(ff)*.444*u;
        const a0=Math.atan2(X-176,Z-153),a=lerp(a0,-.474,v);
        const rad=lerp(Math.hypot(X-176,Z-153),1.44,v); /* (1.568 ended a hand's width inside the camp log, which is solid now: the first frame of play pushed him 11 cm aside) */
        P.x=176+Math.sin(a)*rad;P.z=153+Math.cos(a)*rad;
        P.y=P.airTop=hAt(P.x,P.z);
        P.spd=P.travelSpeed=6*m*(1-m)*Math.hypot(rad*(a0+.474),.316)/2.106;
        P.face=lerp(lerp(ff,a-Math.PI*.5+.105,sst(1.371,2.031,t)),
          Math.atan2(jx-P.x,jz-P.z),sst(3.006,3.84,t));
        if(t>2.481&&!beckoned){beckoned=true;emote('jacob','wave',2.112);}
      },
      cam:t=>{
        const k=sst(.643,3.224,t);
        return [bx-1.344+1.172*k,h+1.142+.437*sst(.196,2.579,t),bz+2.47+.847*k];
      },
      look:t=>{
        const a=sst(.322,1.591,t),k=sst(1.96,2.982,t);
        return [lerp(G.P.x-.186,jx,k),lerp(h+.825+.15*a,hAt(jx,jz)+1.224,k),lerp(G.P.z-.069,jz,k)];
      },keepFrame:true,dur:4.6,fov:.838,fov2:.649, t: '아버지 야곱이 장막 앞에서 요셉을 기다리고 있었습니다.', ref: '창세기 37:13' },
    { home: true, dur: 2.2 } /* from behind him, toward his father: the picture play goes on with */],
  () => { cpose(null);G.P.spd=G.P.travelSpeed=0;GG.Game.musicOverride = null; const C = GG.Game.CAM, f = Math.atan2(jx - G.P.x, jz - G.P.z); G.P.face = f; if (C) { C.yaw = f + Math.PI; C.yv = 0; C.hold = 1; } /* v18.56 the first look: from behind Joseph, toward his father */ GG.UI.quest(); });
}

// ------------------------------------------------------------------ REGISTER
G.EP.joseph = {
  roadD, handOnly: S => between(S, 'c1_market', 'c4_answer') ? ['jar', 'bigjar', 'sickle'] : null, /* v18.35 a new slave: his hands hold the jar he was given, or nothing */
  floor: (x, z) => { for (const p of GG.WADE || []) { const dx = Math.abs(x - p.x), dz = Math.abs(z - p.z); if (dx < p.w / 2 + 0.4 && dz < p.d / 2 + 0.4) return dx >= p.w / 2 || dz >= p.d / 2 ? p.y + 0.42 : p.y + 0.04; } return pitFloor(x, z); }, // v16.9 the pit collar · v18.35 pools to wade in
  id: 'joseph', title: '요셉 편 · 꿈꾸는 자', hero: '요셉', sub: '창세기 37–47장',
  blurb: '채색옷을 입은 소년이 형들을 찾아 나섰다가 구덩이에 던져집니다. 은 이십에 팔려 애굽의 종이 되고, 누명을 쓰고 옥에 갇혀도 하나님은 그와 함께 하셨습니다. 보디발의 집과 왕의 옥을 지나 바로 앞에 서고, 마침내 고센에서 아버지를 다시 만나기까지.',
  /* v54 what the player reads: 프롤로그 / 1장 / 2장 / 3장 / 4장 / 에필로그. The inner numbers 1–10 stay (old saves, the chapter snapshots, the questions and the missions hang on them):
     `same` = this inner chapter goes on inside the one before it (one card, one looking-back), `p` = the name of that part. */
  chapters: [{ t: '프롤로그 · 꿈꾸는 자', r: '창 37:2–36', p: '꿈꾸는 자' }, { t: '프롤로그 · 꿈꾸는 자', r: '창 37:2–36', p: '빈 구덩이', same: 1 }, { t: '1장 · 보디발의 집', r: '창 39:1–20' }, { t: '2장 · 왕의 옥', r: '창 39:20–41:14' },
    { t: '3장 · 바로의 꿈, 풍년과 흉년', r: '창 41:14–42:9', p: '바로의 꿈' }, { t: '3장 · 바로의 꿈, 풍년과 흉년', r: '창 41:14–42:9', p: '일곱 해 풍년', same: 1 }, { t: '3장 · 바로의 꿈, 풍년과 흉년', r: '창 41:14–42:9', p: '일곱 해 흉년', same: 1 },
    { t: '4장 · 형제들과 고센 땅', r: '창 42:9–47:26', p: '형제들' }, { t: '4장 · 형제들과 고센 땅', r: '창 42:9–47:26', p: '고센 땅', same: 1 }, { t: '에필로그 · 고센의 이스라엘', r: '창 47:27' }],
  spec: { size: SIZE, cell: 2, seed: 37, height, color, water: { level: -0.35, shallow: [0.36, 0.62, 0.56], deep: [0.14, 0.32, 0.36] } },
  build, npcs, pens, fields, sites, specials, shops, stations, spots: SPOTS, tents: tentLots, steps, talk, chatter, envx: ENVX, quests: QUESTS,
  outfits: Object.assign({ default: LOOK.josephCoat }, ...['josephCoat', 'josephPlain', 'josephSlave', 'josephServant', 'josephSteward', 'josephFled', 'josephPrisoner', 'josephFettered', 'josephShaved', 'josephVizier'].map(k => ({ [k]: LOOK[k] })), { prisoner: LOOK.josephPrisoner }, WARD_LOOKS),
  start: { step: 'p_dream', x: 177.11, z: 153.76, face: -2.2, /* v18.35 by the fire, out in the open */ time: 6.4, silver: 0, inv: {}, tools: {}, outfit: 'josephCoat' },
  recipes: ['bread', 'bbread', 'linen', 'brick', 'grain', 'grainW', 'hay', 'torch'],
  showStaff: false, rain: 0.02, sleepFrom: 17, titleCam: { x: 176, z: 152, r: 32, h: 9, ty: 1.5 }, titleTime: 17, titleMusic: 'j_theme', timeScale: 1,
  openWardrobe, wardOk: S => !before(S, 'c5_patrol'),
  mood, grade, update, skinned, dyn, flats, bounds, camera, speedMul, pose, rootY, extra, onDay, onLoad, canSleep, music, ledger, aridAt, waterDist, climate, noRain: false,
  villages, strangers, opening: OPENING, places: PLACES, roads: ROADS, roadD, rumors, worldFacts, quiet, calmWeather, calmSurv,
  heroName: S => between(S, 'c5_patrol') ? '요셉 (사브낫바네아)' : '요셉', heroCall: S => between(S, 'c5_patrol') ? '총리님' : '요셉', settled: (x, z) => inLevel(x, z, 3) || PADS.some(p => p.set && Math.hypot(x - p.x, z - p.z) < p.r + 10),
  canBuild: () => '요셉 편에서는 정해진 곳간 터에만 지을 수 있어요',
  _dbg: { RT, CLK, DR, titleVista, carFilm, LEG1, LEG2, dream: { coldOpen, coatScene, dreamField, sheavesBow, dreamTold, dreamHill, starsBow, fatherHears, dreamDone }, stage, stage8, VISION, WAIT, ORDER, hAt, cin: (k, nx) => ({ vineVision, basketVision, cowVision, earVision, cine8Noon, cinSpies, cinNight, cinPlot, cinPit, cinSold, cinCaravanNight, cinReveal, cinMarket, cinDays, cinGrab, cinAccuse, windowPray, cinOfficers, cinBirthday, cinPharaohDream, courtIntro, cinInvest, plentyMontage, cinBrothers, cinSpiesB, cinPlea, cinReunion, cinIAmJoseph, cinCup8,
      cinJourney, cinPotiphar, cinTrust, cinBless, cinParade4, wedEnd, nile6, cry6, cinDepart, cinJudahPledge, cine8Return, weep8, cinMarvel, cine8Night, cine8Command, cine8Judah, cine8Phar1, cine8Phar2, cine8Ration, cineFamine8, epilogue8, sendOff8 })[k](GG.Game.S(), GG.Game, nx || (() => { })) },
};
{ const u0 = G.EP.joseph.update; G.EP.joseph.update = function (dt, S) { if (u0) u0.apply(this, arguments); goshenTick(dt, S); }; } // v16.7 고센 마을
// ------------------------------------------------------------------ v18.78 chapter cards: one picture for each chapter, a breath between chapters (js/chapters.js shows it)
const CARD_SKY = (id, a, b, c) => `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset=".65" stop-color="${b}"/><stop offset="1" stop-color="${c}"/></linearGradient></defs><rect width="320" height="200" fill="url(#${id})"/>`;
const MAN = (x, y, s, c, o) => `<g opacity="${o || 1}"><circle cx="${x}" cy="${y - 13 * s}" r="${3.6 * s}" fill="${c}"/><path d="M${x - 4.6 * s} ${y - 9 * s}Q${x} ${y - 11 * s} ${x + 4.6 * s} ${y - 9 * s}L${x + 5.6 * s} ${y + 6 * s}H${x - 5.6 * s}z" fill="${c}"/></g>`;
const BOW = (x, y, s, c) => `<g><circle cx="${x + 7 * s}" cy="${y - 2.6 * s}" r="${3 * s}" fill="${c}"/><path d="M${x - 7 * s} ${y}Q${x - 6 * s} ${y - 8 * s} ${x + 4 * s} ${y - 5 * s}L${x + 5 * s} ${y}z" fill="${c}"/></g>`;
const CAMEL = (x, y, s, c) => `<path d="M${x} ${y}l${2 * s} ${-9 * s}q${3 * s} ${-6 * s} ${7 * s} ${-2 * s}q${3 * s} ${-5 * s} ${7 * s} 0l${3 * s} ${-5 * s}q${2 * s} ${-2 * s} ${4 * s} 0l${-2 * s} ${8 * s}l${-1 * s} ${8 * s}h${-1.5 * s}l${-1 * s} ${-6 * s}l${-8 * s} 0l${-1 * s} ${6 * s}h${-1.5 * s}z" fill="${c}"/>`;
const PALM = (x, y, h, c) => `<path d="M${x} ${y}q${-3} ${-h / 2} ${2} ${-h}" stroke="${c}" stroke-width="3" fill="none"/><g fill="${c}"><path d="M${x + 2} ${y - h}q-14 -4 -22 6q12 -9 22 -6z"/><path d="M${x + 2} ${y - h}q14 -5 22 5q-12 -8 -22 -5z"/><path d="M${x + 2} ${y - h}q-4 -12 -16 -14q13 4 16 14z"/><path d="M${x + 2} ${y - h}q6 -12 18 -12q-13 3 -18 12z"/></g>`;
const DOMEG = (x, y, s, c, d) => `<g><rect x="${x - 9 * s}" y="${y - 22 * s}" width="${18 * s}" height="${22 * s}" fill="${c}"/><ellipse cx="${x}" cy="${y - 22 * s}" rx="${9 * s}" ry="${8 * s}" fill="${c}"/><rect x="${x - 2.6 * s}" y="${y - 30 * s}" width="${5.2 * s}" height="${4 * s}" fill="${d}"/></g>`;
const SHEAF = (x, y, s, c) => `<g fill="${c}"><path d="M${x - 1.5 * s} ${y}L${x - 3 * s} ${y - 16 * s}Q${x} ${y - 24 * s} ${x + 3 * s} ${y - 16 * s}L${x + 1.5 * s} ${y}z"/><rect x="${x - 3.6 * s}" y="${y - 9 * s}" width="${7.2 * s}" height="${1.6 * s}" fill="#9a6a2a"/></g>`;
const COW = (x, y, s, c, thin) => { const b = thin ? 3.2 : 6; return `<g fill="${c}"><ellipse cx="${x}" cy="${y - 7 * s}" rx="${9 * s}" ry="${b * s}"/><circle cx="${x + 10 * s}" cy="${y - 9 * s}" r="${2.8 * s}"/><rect x="${x - 7 * s}" y="${y - 6 * s}" width="${1.4 * s}" height="${7 * s}"/><rect x="${x + 5 * s}" y="${y - 6 * s}" width="${1.4 * s}" height="${7 * s}"/></g>`; };
const CARD_ART = {
  2: SV(`<path d="M0 132Q90 112 180 126T320 118V200H0z" fill="#7a4a30"/><path d="M0 150Q100 136 200 146T320 140V200H0z" fill="#5a3422"/>
    ${CAMEL(210, 118, 1.3, '#3a2218')}${CAMEL(238, 116, 1.2, '#3a2218')}${CAMEL(264, 115, 1.1, '#3a2218')}${MAN(196, 118, 0.9, '#3a2218')}
    <ellipse cx="150" cy="168" rx="58" ry="20" fill="#2a1a12"/><ellipse cx="150" cy="168" rx="58" ry="20" fill="none" stroke="#8a6a4a" stroke-width="5"/><ellipse cx="150" cy="172" rx="44" ry="13" fill="#140c08"/>
    ${BOY(150, 160, 0.42)}${MAN(98, 152, 1.3, '#24160e')}${MAN(116, 148, 1.25, '#24160e')}${MAN(196, 150, 1.3, '#24160e')}`, CARD_SKY('k2', '#3a2a5a', '#d0784a', '#f2b060')),
  3: SV(`<path d="M0 170H320V200H0z" fill="#e8d2a2"/><rect x="40" y="70" width="190" height="100" fill="#efe6d2"/><rect x="40" y="62" width="190" height="10" fill="#2c5aa0"/><rect x="40" y="72" width="190" height="4" fill="#b3472e"/>
    <rect x="118" y="112" width="34" height="58" fill="#5a3a22"/>${[64, 90, 180, 206].map(x => `<rect x="${x - 5}" y="80" width="10" height="90" fill="#e2d6ba"/><rect x="${x - 8}" y="76" width="16" height="6" fill="#2f8a77"/>`).join('')}
    ${PALM(268, 172, 70, '#3a6a3a')}${PALM(292, 176, 56, '#2f5a32')}<ellipse cx="275" cy="182" rx="34" ry="6" fill="#6aa8c8"/>
    ${BOY(100, 150, 0.8, '#b07850').replace(/fill="#(b3472e|e5b552|2f8a77|2c5aa0|c06a9a|f0e6cc)"/g, 'fill="#f0e6cc"')}<path d="M110 134q10 -6 14 4l-4 10q-8 0 -10 -6z" fill="#b5673a"/>`, CARD_SKY('k3', '#7fb2d8', '#f0dcb0', '#f2c890')),
  4: SV(`<rect width="320" height="200" fill="#1a1626"/><rect x="0" y="0" width="320" height="200" fill="#2a2236"/>
    <rect x="196" y="38" width="44" height="34" fill="#0d1428"/>${[204, 214, 224, 234].map(x => `<rect x="${x}" y="38" width="3" height="34" fill="#3a2a1a"/>`).join('')}<circle cx="226" cy="52" r="6" fill="#f2eedc" opacity=".9"/>
    <path d="M196 72L240 72L180 200L80 200z" fill="#e8e0c8" opacity=".14"/><path d="M0 178H320V200H0z" fill="#3a3024"/>${[...Array(14)].map((_, i) => `<path d="M${30 + i * 18} 186l6 -8" stroke="#8a7a52" stroke-width="2"/>`).join('')}
    <g fill="#120e18"><circle cx="146" cy="138" r="7"/><path d="M134 148Q146 140 158 148L166 176H126z"/><path d="M138 150l-6 -16l4 -2l6 14z"/><path d="M154 150l6 -16l-4 -2l-6 14z"/></g><path d="M139 148q7 -4 14 0" stroke="#e8e0c8" stroke-width="1" opacity=".5" fill="none"/>`),
  5: SV(`${STARS(40, 9)}<circle cx="262" cy="34" r="12" fill="#f4ecd0"/><circle cx="268" cy="30" r="11" fill="#14183a"/><path d="M0 120H320V152H0z" fill="#22406a"/><path d="M0 128Q160 122 320 130" stroke="#5a86b8" stroke-width="2" fill="none" opacity=".6"/><path d="M0 152H320V200H0z" fill="#2a3a22"/>
    ${[0, 1, 2, 3, 4, 5, 6].map(i => COW(28 + i * 20, 116, 0.95, '#c88a4a')).join('')}${[0, 1, 2, 3, 4, 5, 6].map(i => COW(28 + i * 20, 172, 0.9, '#5a4a3a', true)).join('')}
    ${[0, 1, 2, 3, 4, 5, 6].map(i => `<path d="M${180 + i * 18} 112q2 -22 0 -40" stroke="#c8a040" stroke-width="2" fill="none"/><ellipse cx="${180 + i * 18}" cy="${70 - (i % 2) * 2}" rx="3.4" ry="9" fill="#e8c050"/>`).join('')}
    ${[0, 1, 2, 3, 4, 5, 6].map(i => `<path d="M${180 + i * 18} 196q2 -18 -2 -32" stroke="#7a6a3a" stroke-width="1.6" fill="none"/><ellipse cx="${178 + i * 18}" cy="${164}" rx="1.6" ry="7" fill="#8a7a4a"/>`).join('')}`, CARD_SKY('k5', '#0a1230', '#1e2a58', '#3a3a6a')),
  6: SV(`<circle cx="246" cy="52" r="26" fill="#fff2c0" opacity=".9"/><path d="M0 128Q100 116 200 126T320 120V200H0z" fill="#d8a848"/>${[...Array(9)].map((_, r) => [...Array(16)].map((_, i) => SHEAF(12 + i * 20 + (r % 2) * 10, 150 + r * 7, 0.42 + r * 0.03, r % 2 ? '#e8b848' : '#d4a030')).join('')).join('')}
    <path d="M60 128H244V136H60z" fill="#c8a878"/>${DOMEG(98, 128, 1.6, '#f4ecd8', '#3a2618')}${DOMEG(152, 128, 1.6, '#f4ecd8', '#3a2618')}${DOMEG(206, 128, 1.6, '#f4ecd8', '#3a2618')}
    <rect x="70" y="106" width="164" height="4" fill="#2c5aa0" opacity=".85"/>${[0, 1, 2, 3].map(i => `<ellipse cx="${240 + i * 9}" cy="${132 - (i % 2) * 3}" rx="5" ry="4" fill="#c8a060"/>`).join('')}`, CARD_SKY('k6', '#f2c860', '#f8e2a8', '#f0c070')),
  7: SV(`<circle cx="70" cy="44" r="20" fill="#fffaf0" opacity=".85"/><path d="M0 120Q120 110 320 118V200H0z" fill="#c8b088"/>
    ${[...Array(18)].map((_, i) => `<path d="M${(i * 37) % 320} ${130 + (i * 13) % 60}l${8 + (i % 4) * 4} ${(i % 3) * 4 - 4}l${6} ${6}" stroke="#8a6a48" stroke-width="1.4" fill="none"/>`).join('')}
    <path d="M196 118H268V124H196z" fill="#b8a07c"/>${DOMEG(232, 118, 1.7, '#ece2cc', '#2a1a10')}<rect x="226" y="100" width="12" height="18" fill="#1a120c"/>
    ${[0, 1, 2, 3, 4, 5, 6, 7].map(i => MAN(210 - i * 19, 160 + (i % 2) * 4, 1.25, '#5a4636')).join('')}${[0, 2, 4, 6].map(i => `<ellipse cx="${216 - i * 19}" cy="${156 + (i % 2) * 4}" rx="4" ry="5" fill="#b8955a"/>`).join('')}`, CARD_SKY('k7', '#c8cdd4', '#e4dcc8', '#d8c09a')),
  8: SV(`<path d="M0 150Q160 140 320 152V200H0z" fill="#c8a878"/>${[0, 1, 2].map(i => SHEAF(40 + i * 26, 92, 1.5, '#e8c060')).join('')}${[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(i => SHEAF(20 + i * 26, 104, 0.9, 'rgba(232,192,96,.35)')).join('')}
    <path d="M226 150H300V160H226z" fill="#d8b878"/><g fill="#f0e6cc"><circle cx="262" cy="104" r="5"/><path d="M254 112Q262 108 270 112L274 150H250z"/></g><rect x="252" y="112" width="20" height="4" fill="#d9a73a"/>
    ${[0, 1, 2, 3, 4].map(i => BOW(36 + i * 34, 166, 1.9, '#4a3426')).join('')}${[0, 1, 2, 3, 4].map(i => BOW(52 + i * 34, 186, 1.9, '#3a281c')).join('')}`, CARD_SKY('k8', '#8aa8c8', '#e8d6b0', '#d8b080')),
  9: SV(`<path d="M0 132Q110 118 200 130T320 124V200H0z" fill="#7aa84a"/><path d="M0 160Q120 148 320 162V200H0z" fill="#5a8a3a"/>
    <path d="M30 132L56 104L84 132z" fill="#3a2a22"/><path d="M70 134L92 110L116 134z" fill="#4a3428"/>${[0, 1, 2, 3, 4].map(i => `<ellipse cx="${40 + i * 14}" cy="${170 + (i % 2) * 6}" rx="6" ry="4" fill="#f4f0e4"/>`).join('')}
    <g><path d="M236 156h40l-4 -14h-32z" fill="#8a6a48"/><circle cx="242" cy="160" r="6" fill="none" stroke="#5a4030" stroke-width="2.4"/><circle cx="270" cy="160" r="6" fill="none" stroke="#5a4030" stroke-width="2.4"/></g>
    <g><circle cx="152" cy="118" r="5.4" fill="#e8dcc8"/><path d="M144 124Q152 120 160 124L163 160H141z" fill="#5a4636"/><path d="M140 126L132 162" stroke="#6a4a2a" stroke-width="2"/></g>
    <g><circle cx="164" cy="114" r="5.4" fill="#c98a5a"/><path d="M156 120Q164 116 172 120L176 160H152z" fill="#f4ecd8"/><rect x="156" y="120" width="16" height="3.4" fill="#d9a73a"/><path d="M158 126Q152 128 150 134" stroke="#f4ecd8" stroke-width="4" fill="none"/></g>`, CARD_SKY('k9', '#9ac0e0', '#e8f0e0', '#d8e8b8')),
};
const CARD_VERSE = { 2: ['그를 잡아 구덩이에 던지니 그 구덩이는 빈 것이라 그 속에 물이 없었더라.', '창세기 37:24'], 3: ['여호와께서 요셉과 함께 하시므로 그가 형통한 자가 되어 그 주인 애굽 사람의 집에 있으니', '창세기 39:2'],
  4: ['여호와께서 요셉과 함께 하시고 그에게 인자를 더하사 전옥에게 은혜를 받게 하시매', '창세기 39:21'], 5: ['만 이 년 후에 바로가 꿈을 꾼즉 자기가 하숫가에 섰는데', '창세기 41:1'],
  6: ['일곱 해 풍년에 토지 소출이 심히 많은지라.', '창세기 41:47'], 7: ['온 지면에 기근이 있으매 요셉이 모든 창고를 열고 애굽 백성에게 팔새', '창세기 41:56'],
  8: ['그들이 서로 말하되 우리가 아우의 일로 인하여 범죄하였도다.', '창세기 42:21'], 9: ['요셉이 수레를 갖추고 고센으로 올라가서 아비 이스라엘을 맞으며 그에게 보이고 그 목을 어긋맞겨 안고 얼마 동안 울매', '창세기 46:29'],
  10: ['이스라엘 족속이 애굽 고센 땅에 거하며 거기서 산업을 얻고 생육하며 번성하였더라.', '창세기 47:27'] };
CARD_ART[10] = CARD_ART[9]; /* v54 the way to Goshen runs on inside 4장 without a card: father and son before the tents of Goshen now stand at the epilogue */
G.EP.joseph.chapterCards = {}; for (const k in CARD_ART) { if (G.EP.joseph.chapters[+k - 1].same) continue; const ch = +k, c = G.EP.joseph.chapters[ch - 1] || {}; G.EP.joseph.chapterCards[ch] = { art: CARD_ART[k], kick: c.r ? c.r.replace(/^창 /, '창세기 ') : '', title: c.t || '', t: CARD_VERSE[k][0], ref: CARD_VERSE[k][1] }; }
Object.assign(G.EP.joseph, { missions: MISSIONS, news: NEWS }); // v30
GG.NpcAI && GG.NpcAI.register(G.EP.joseph);
})(window.G);
