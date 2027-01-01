/* 약속의 길 — 자리에 맞는 손 (fit.js)
   어디에 다가가든 두 손을 머리 위로 번쩍 들던 것('reach'는 구덩이 벽을 더듬는 몸짓이었어요)과,
   무엇을 하든 바닥으로 몸을 숙이던 것('pick')을 그 자리의 일에 맞는 몸짓으로 바꿔요.
   · 받기(두 손을 가슴 앞으로) · 등불 켜기(심지 높이로 한 손, 다른 손은 바람을 가려요) · 상에 내려놓기
   · 적기(서판과 갈대 펜) · 세기(하나씩 짚어요) · 건네기 · 살피기 · 문 밀기 · 인 치기
   끄기: ?fit=0 또는 ?feel=0 (예전 몸짓으로 돌아가요)   숫자는 아래 N 한 곳에 있어요. */
'use strict';
(function (G) {
const Game = G.Game, M = G.Motion, H = G.Human; if (!Game || !M || !M._ || !H || !H.reach) return;
const { B, P: POSE, sst, add } = M._, OFF = /[?&](fit|feel)=0\b/.test(location.search);
const N = { chestY: 1.08, trayZ: 0.4, trayX: 0.17, headY: 1.5, lampY: 1.16, lampZ: 0.42, tableY: 0.66, tableZ: 0.46, slateY: 1.1, countY: 1.3, offerY: 1.1, offerZ: 0.48, lookY: 0.82, doorY: 1.15, doorZ: 0.5, sealY: 0.82, pourY: 1.12, pourZ: 0.4, pourTilt: 1.05, bowDown: 0.5, bowLook: 0.36, bowSeal: 0.3 };
const Fit = G.Fit = { N, off: OFF, OLD: { takeTray: 'reach', lightLamp: 'reach', setDown: 'pick', tally: 'pick', countOff: 'pick', offer: 'pick', inspect: 'reach', pushDoor: 'pick', takeOne: 'pick', touch: 'pick', wickLight: 'gather', stamp: 'pick', stampLow: 'pick', pourOut: 'handOver' } };
const emo = () => { const p = Game.P; return (p && p.emote) || {}; }, lean = (rig, c, h, k) => { add(rig, B.chest, c * k, 0, 0, 1); add(rig, B.head, h * k, 0, 0, 1); };
/* 허리에서 접는 숙임: 골반이 숙고 다리는 곧게 남아요 (가슴만 굽히면 손이 상 높이까지 내려가지 않아요) */
const hinge = (rig, h) => { if (h < 0.004) return; add(rig, B.pelvis, h, 0, 0, 1); add(rig, B.thighL, -h, 0, 0, 1); add(rig, B.thighR, -h, 0, 0, 1); };
const reg = (n, f) => { if (OFF) { const o = POSE[Fit.OLD[n]]; if (o) POSE[n] = o; return; } f.up = true; POSE[n] = f; };
const bell = (a, b, c, d, p) => sst(a, b, p) * (1 - sst(c, d, p));
/* 받기: 두 손이 가슴 앞으로 나가 받치고, 끝에 머리 쪽으로 올려요 (상은 머리에 이고 가요) */
reg('takeTray', (rig, p) => { const up = sst(0, 0.28, p), rise = sst(0.6, 0.96, p), y = N.chestY + (N.headY - N.chestY) * rise, z = N.trayZ - 0.22 * rise; lean(rig, 0.12, 0.16, up * (1 - rise)); H.reach(rig, 'L', 'c', [N.trayX, y, z], up); H.reach(rig, 'R', 'c', [-N.trayX, y, z], up); });
/* 등불 켜기: 오른손이 심지로, 왼손은 불꽃 곁에서 바람을 가려요. 고개를 숙여 불을 봐요 */
reg('lightLamp', (rig, p, t) => { const e = emo(), y = e.y || N.lampY, up = bell(0, 0.26, 0.8, 1, p), lit = sst(0.5, 0.62, p); lean(rig, 0.14, 0.2, up); H.reach(rig, 'R', 'c', [-0.07, y + 0.015 * Math.sin(t * 7) * (1 - lit), N.lampZ], up); H.reach(rig, 'L', 'c', [0.09, y - 0.03, N.lampZ - 0.07], up * sst(0.12, 0.4, p)); });
/* 손에 든 등잔에 불 붙이기: 오른손의 등잔은 가슴 앞에 있고, 왼손이 불씨를 심지에 대었다가 바람을 가려요 */
reg('wickLight', (rig, p, t) => { const up = bell(0, 0.24, 0.84, 1, p), lit = sst(0.5, 0.66, p); lean(rig, 0.1, 0.24, up); H.reach(rig, 'R', 'c', [-0.1, 1.06, 0.36], up, [0.7, -1, -0.1]); H.reach(rig, 'L', 'c', [0 + 0.1 * lit, 1.17 - 0.04 * lit + 0.01 * Math.sin(t * 7) * (1 - lit), 0.47 - 0.03 * lit], up); });
/* 내려놓기: 가슴 앞에 든 것을 상 높이로 내리고 손을 떼요 */
reg('setDown', (rig, p) => { const e = emo(), yT = e.y || N.tableY, dn = sst(0.1, 0.5, p), off = sst(0.72, 1, p), k = 1 - off, y = N.chestY + (yT - N.chestY) * dn, z = 0.3 + (N.tableZ - 0.3) * dn; hinge(rig, N.bowDown * dn * k); lean(rig, 0.3, 0.12, dn * k); H.reach(rig, 'L', 'c', [N.trayX, y, z], k * sst(0, 0.12, p)); H.reach(rig, 'R', 'c', [-N.trayX, y, z], k * sst(0, 0.12, p)); });
/* 적기: 왼손에 서판, 오른손의 갈대 펜이 조금씩 움직여요 */
reg('tally', (rig, p, t) => { const up = bell(0, 0.2, 0.85, 1, p), w = Math.sin(t * 9), y = N.slateY; lean(rig, 0.1, 0.3, up); H.reach(rig, 'L', 'c', [0.1, y, 0.27], up); H.reach(rig, 'R', 'c', [-0.02 + 0.03 * ((p * 4) % 1), y + 0.05 + 0.012 * w, 0.3], up); });
/* 세기: 오른손이 하나, 둘, 셋 짚어 가요. 왼손은 서판을 들고 있어요 */
reg('countOff', (rig, p) => { const up = bell(0, 0.18, 0.86, 1, p), n = Math.min(2, Math.floor(p * 3.4)), tap = Math.sin(Math.min(1, (p * 3.4) % 1) * Math.PI); lean(rig, 0.06, -0.04, up); add(rig, B.head, 0, (0.22 - 0.22 * n) * up, 0, 1); H.reach(rig, 'R', 'c', [-0.26 + 0.2 * n, N.countY + 0.03 * tap, 0.46 + 0.04 * tap], up); H.reach(rig, 'L', 'c', [0.12, N.slateY - 0.06, 0.22], up * 0.9); });
/* 건네기: 한 손을 가슴 높이로 내밀어요 */
reg('offer', (rig, p) => { const up = bell(0, 0.3, 0.7, 0.95, p); lean(rig, 0.12, 0.08, up); H.reach(rig, 'R', 'c', [-0.06, N.offerY, N.offerZ], up); });
/* 살피기: 허리를 숙이고 한 손을 그쪽으로 (덤불에 걸린 것, 상 위의 것) */
reg('inspect', (rig, p) => { const e = emo(), y = e.y || N.lookY, up = bell(0, 0.3, 0.78, 1, p); hinge(rig, (N.bowLook + 0.5 * Math.max(0, 0.9 - y)) * up); lean(rig, 0.22, 0.24, up); H.reach(rig, 'R', 'c', [-0.08, y, 0.44], up * sst(0.15, 0.45, p)); });
/* 하나 집기: 오른손이 상 위의 것에 닿아 쥐고, 가슴 앞으로 가져와요 */
reg('takeOne', (rig, p) => { const e = emo(), y = e.y || (Game.P && Game.P.fitY) || N.tableY, out = sst(0, 0.42, p), back = sst(0.56, 0.9, p), k = out * (1 - back); hinge(rig, 0.34 * k); lean(rig, 0.24, 0.2, k); H.reach(rig, 'R', 'w', [-0.12 - 0.06 * back, y + 0.06 + (1.06 - y) * back + 0.05 * Math.sin(Math.PI * back), 0.56 - 0.24 * back], out * (1 - sst(0.9, 1, p))); H.reach(rig, 'L', 'w', [0.2, y + 0.03, 0.36], k * (y > 0.6 ? 0.8 : 0)); });
/* 짚어 보기: 땅의 자국은 쪼그려 앉아, 벽의 금이나 덤불에 걸린 것은 몸을 기울여 손끝이 정말 거기 닿아요 (e.y 높이 · e.z 앞으로 얼마) */
reg('touch', (rig, p) => { const e = emo(), y = e.y === undefined ? 0.12 : e.y, z = e.z || 0.5, up = bell(0, 0.34, 0.76, 1, p), on = bell(0.16, 0.44, 0.7, 0.9, p), s = 0.035 * Math.sin(p * 11) * on, k = up * Math.max(0, Math.min(1, (1.08 - y) / 0.85)), D = G.DrawWater; if (k > 0.01 && D && D.stance) D.stance(rig, { hip: 0.82 * k, chest: 0.74 * k, croll: -0.1 * k, head: -0.3 * k + 0.14 * up, bend: 0.5 * k + 0.015, z: -0.2 * k, wide: 0.06, fr: 0.1 * k, heel: 0.8 * k }); else lean(rig, 0.12, 0.14, up); H.reach(rig, 'R', 'w', [-0.06 + s, y + 0.07, z], on); H.reach(rig, 'L', 'tL', [0.1, 0.62, 0.12], up * k * 0.9); });
if (!OFF) { POSE.touch.up = false; if (M.HOLD_IK_OFF) M.HOLD_IK_OFF.add('touch'); }
/* 문 밀기: 두 손바닥을 문에 대고 몸을 실어요 */
reg('pushDoor', (rig, p) => { const up = bell(0, 0.25, 0.8, 1, p), push = sst(0.3, 0.7, p); lean(rig, 0.1 + 0.16 * push, -0.06, up); H.reach(rig, 'L', 'c', [0.16, N.doorY, N.doorZ + 0.08 * push], up); H.reach(rig, 'R', 'c', [-0.16, N.doorY, N.doorZ + 0.08 * push], up); });
/* 인 치기: 왼손으로 문서를 누르고 오른손의 인장을 눌러 찍어요 */
reg('stamp', (rig, p) => { const up = bell(0, 0.22, 0.86, 1, p), dn = bell(0.42, 0.55, 0.68, 0.8, p), y = (rig === (Game.P && Game.P.rig) && Game.P.fitY) || N.sealY; hinge(rig, (N.bowSeal + 1.8 * Math.max(0, N.sealY - y)) * up); lean(rig, 0.2, 0.26, up); H.reach(rig, 'L', 'c', [0.16, y, 0.4], up); H.reach(rig, 'R', 'c', [-0.06, y + 0.16 - 0.16 * dn, 0.42], up); });
/* 낮은 책상에 인 치기: 두 무릎을 꿇고 앉아 왼손으로 문서를 누르고 반지를 눌러 찍어요 (책상 높이가 0.5 m 라 선 채로는 손이 닿지 않아요) */
{ const LOW = [B.pelvis, B.thighL, B.thighR, B.shinL, B.shinR, B.footL, B.footR, B.chest], S0 = new Float64Array(LOW.length * 3), O0 = [0, 0, 0], lp = (a, b, k) => a + (b - a) * k;
  const kneelTo = (rig, k) => { LOW.forEach((b, i) => { for (let c = 0; c < 3; c++) S0[i * 3 + c] = rig.rot[b * 3 + c]; }); for (let c = 0; c < 3; c++) O0[c] = rig.off[c]; POSE.kneelRest(rig, 0, 0, {}); LOW.forEach((b, i) => { for (let c = 0; c < 3; c++) rig.rot[b * 3 + c] = lp(S0[i * 3 + c], rig.rot[b * 3 + c], k); }); for (let c = 0; c < 3; c++) rig.off[c] = lp(O0[c], rig.off[c], k); };
  reg('stampLow', (rig, p) => { const k = bell(0, 0.28, 0.82, 1, p), up = bell(0.18, 0.36, 0.78, 0.9, p), dn = bell(0.44, 0.54, 0.66, 0.74, p), y = (Game.P && Game.P.fitY) || 0.56; kneelTo(rig, k); lean(rig, 0.26 + 0.1 * dn, 0.24, up); H.reach(rig, 'L', 'w', [0.17, y + 0.05, 0.5], up); H.reach(rig, 'R', 'w', [-0.05, y + 0.24 - 0.17 * dn, 0.52], up); });
  if (!OFF) { POSE.stampLow.up = false; if (M.HOLD_IK_OFF) M.HOLD_IK_OFF.add('stampLow'); } }
/* 붓기: 두 손으로 안은 항아리를 앞으로 내밀어 기울여요 (항아리는 두 손 사이에 그대로 있어요: game.js 가 P.carryTilt 만큼 기울여 그려요) */
reg('pourOut', (rig, p) => { const up = bell(0, 0.22, 0.86, 1, p), tip = bell(0.2, 0.42, 0.74, 0.9, p), y = N.pourY - 0.05 * tip, z = N.pourZ + 0.06 * tip; if (rig === (Game.P && Game.P.rig)) Game.P.carryTilt = N.pourTilt * tip; lean(rig, 0.1 + 0.12 * tip, 0.18, up); H.reach(rig, 'L', 'c', [0.17, y + 0.05 * tip, z - 0.05 * tip], up); H.reach(rig, 'R', 'c', [-0.17, y + 0.05 * tip, z - 0.05 * tip], up); });
/* 곁이야기의 자리: 몇 걸음 밖에서 눌러도 그 앞까지 걸어가 마주 보고 해요 (막히면 선 자리에서 그대로) */
Fit.near = d => OFF ? null : { approach: Math.max(0.6, Math.min(1.02, d)), soft: 1 };
/* 건넬 사람이 곁에 있으면 손에서 손으로 (js/deed.js), 없으면 내밀기만 해요 */
Fit.give = function (dur) { const p = Game.P; let best = null, bd = 2.2; const ns = (Game.ENT && Game.ENT.npcs) || {}; for (const id in ns) { const n = ns[id]; if (!n || !n.vis || !n.rig || n.d.animal) continue; const d = Math.hypot(n.x - p.x, n.z - p.z); if (d < bd) { bd = d; best = n; } }
  try { if (!OFF && best && G.Deed && G.Deed.hand && G.Deed.hand(best)) return true; } catch (e) { } p.emote = { k: OFF ? 'pick' : 'offer', t: 0, dur: dur || 1.2 }; return false; };
/* 머리에 인 짐을 내려놓기 / 땅의 것을 머리에 이기: 두 손이 짐의 양옆을 잡고, 짐은 머리 → 가슴 앞 → 놓을 자리로 이어서 움직여요.
   Fit.haul({ mesh: () => 메시, scale, up, x, z, h 놓일 높이, ry, rx, rz, w 손 사이 반, done }) · 하는 동안 Fit.hl 이 있어요 */
{ const EP = G.EP && G.EP.joseph, { sin, cos } = Math, D = () => G.DrawWater, mix = (a, b, k) => a + (b - a) * k, M4 = G.m4();
  const center = (q, p, up) => { const a = q.a0, y = q.y - Game.P.y, k1 = up ? 1 - sst(0.64, 0.92, p) : sst(0.06, 0.4, p), k2 = up ? 1 - sst(0.36, 0.66, p) : sst(0.38, 0.74, p), cy = mix(mix(a[1], 1.12, k1), y, k2), cz = mix(mix(a[2], 0.44, k1) + 0.16 * sin(Math.PI * k1), q.a, k2); return [mix(a[0], 0, k1), cy, cz]; };
  const f = (rig, p) => { const q = Fit.hl; if (!q || rig !== Game.P.rig) return; const y = q.y - Game.P.y, low = Math.max(0, Math.min(1, (0.95 - y) / 0.8)), c = center(q, p, q.up), bow = q.up ? sst(0, 0.26, p) * (1 - sst(0.36, 0.62, p)) : sst(0.4, 0.72, p) * (1 - sst(0.82, 1, p)), hold = q.up ? sst(0.02, 0.28, p) : 1 - sst(0.8, 0.94, p);
    D().stance(rig, { hip: 0.82 * bow * mix(0.25, 1, low), chest: 0.6 * bow * mix(0.4, 1, low), head: (-0.3 * low + 0.3) * bow, bend: 0.5 * bow * low + 0.02, z: -0.2 * bow * low, wide: 0.075, fr: 0.03, heel: 0.8 * bow * low }); for (const s of [1, -1]) H.reach(rig, s > 0 ? 'L' : 'R', 'w', [s * q.w + c[0], c[1] + 0.05, c[2] - 0.03], hold, [1, -0.7, -0.35]); };
  if (!OFF) for (const n of ['headDown', 'headUp']) { POSE[n] = (rig, p) => f(rig, p); if (M.HOLD_IK_OFF) M.HOLD_IK_OFF.add(n); }
  Fit.haul = o => { const p = Game.P, d = D(); if (OFF || !d || !d.stance || p.ride || !p.rig || !p.rig.world) { o.done && o.done(); return; } const w = p.rig.world[B.head], s = sin(p.face), c = cos(p.face), dx = w[12] - p.x, dz = w[14] - p.z, L = Math.hypot(o.x - p.x, o.z - p.z); p.face = L > 0.2 ? Math.atan2(o.x - p.x, o.z - p.z) : p.face;
    Fit.hl = Object.assign({ w: 0.3, scale: 1, ry: p.face, rx: 0, rz: 0 }, o, { y: Game.W().heightAt(o.x, o.z) + (o.h || 0), a: Math.max(0.36, Math.min(0.62, L)), a0: [dx * c - dz * s, w[13] - p.y + (o.hh || 0.44), dx * s + dz * c] }); if (!o.up) p.carry = null; Object.assign(p, { act: o.up ? 'headUp' : 'headDown', actT: 0, actDur: 2.1, actHits: 1, fired: true, actProp: null, emote: null, vx: 0, vz: 0 }); const b = p.face + Math.PI, e = G.angDiff(b, Game.CAM.yaw); Fit.hl.cam = b + (e >= 0 ? 1 : -1) * Math.max(0.75, Math.min(1.3, Math.abs(e))); };
  let pt = 0; /* (the distant stories draw their own world: they call Fit.draw themselves, js/dlc_*.js) */
  Fit.draw = function (list) { if (OFF) return; const n = Game.now ? Game.now() : performance.now() / 1000, dt = Math.max(0, Math.min(0.1, n - pt)); pt = n; const q = Fit.hl; if (!q) return; const p = Game.P;
    try { if (p.act !== 'headDown' && p.act !== 'headUp') { Fit.hl = null; q.done && q.done(); return; } const t = p.actT / p.actDur, c = center(q, t, q.up), s = sin(p.face), k = cos(p.face), on = q.up ? 1 - sst(0.3, 0.42, t) : sst(0.66, 0.78, t), x = p.x + c[0] * k + c[2] * s, z = p.z - c[0] * s + c[2] * k; if (!q.snd && t > (q.up ? 0.34 : 0.76)) { q.snd = 1; if (G.Audio) G.Audio.sfx(q.up ? 'gather' : 'thud', { vol: 0.45 }); }
      if (!Game.cineOn && q.cam !== null) { if (Game.INPUT && (Game.INPUT.dragging || Game.INPUT.look)) q.cam = null; else Game.CAM.yaw += G.angDiff(Game.CAM.yaw, q.cam) * -Math.expm1(-dt * 2.3); }
      G.m4trs(M4, mix(x, q.x, on), mix(p.y + c[1], q.y, on), mix(z, q.z, on), p.face + G.angDiff(p.face, q.ry) * on, q.rx * on, q.rz * on, q.scale, q.scale, q.scale); list.push({ mesh: q.mesh(), m: M4, outline: true }); } catch (e) { Fit.hl = null; console.error('haul', e); q.done && q.done(); } };
  const d0 = EP && EP.dyn; if (d0 && !OFF) EP.dyn = function (list) { const r = d0.apply(this, arguments); Fit.draw(list); return r; }; }
})(window.G);
