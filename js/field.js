/* 약속의 길 — v54 들에서 만나는 것들 (field.js · stalk.js 와 marksman.js 다음)
   사냥을 더 들여다보게 해요. 여전히 점수도 실패도 없어요.
   · 흔적: 발자국 곁에 뜯긴 풀, 가시에 걸린 털, 떨어진 깃털, 파헤친 흙, 누웠던 자리가 남아요. 손을 대 보면 얼마나 되었는지 알 수 있어요.
   · 파수: 무리 지은 짐승은 한 마리가 번갈아 고개를 들고 망을 봐요. 그 한 마리가 놀라면 나머지도 차례로 고개를 들어요.
   · 달아나는 버릇: 가젤은 통통 튀어 오르고, 토끼는 갑자기 꺾고, 새는 깃털을 흘리며 솟아요. 굽 뒤로 흙이 날려요.
   · 화살: 맞은 자리에 꽂힌 채 함께 달리고, 빗나가면 땅에 비스듬히 꽂혀요. 뽑아서 다시 쓸 수 있어요.
   · 쓰러짐: 달리던 힘만큼 미끄러지고, 몸집만큼 무겁게 땅이 울려요.
   · 손질: 가죽이 말리고 고기 꾸러미가 곁에 하나씩 놓여요. 새는 깃을 뽑아요.
   끄기: ?field=0 */
'use strict';
(function (G) {
const Game = G.Game, C = G.Combat, St = G.Stalk, EP = G.EP && G.EP.joseph; if (!Game || !C || !St || !EP || /[?&]field=0\b/.test(location.search)) return;
const { GB, R, m4, m4trs, m4mul } = G, P = Game.P, CAM = Game.CAM, PI = Math.PI, hyp = Math.hypot, sin = Math.sin, cos = Math.cos, rnd = (a, b) => a + Math.random() * (b - a), clamp = (v, a, b) => v < a ? a : v > b ? b : v, sfx = (n, o) => G.Audio && G.Audio.sfx(n, o), H = (x, z) => Game.W().heightAt(x, z), alive = a => a.st !== 'dead' && a.st !== 'gone', bird = a => a.d.beh === 'fly' || /ostrich|partridge|quail/.test(a.sp);
const F = G.Field = { signs: [], shafts: [], laid: [] };
const jong = (w, a, b) => { const c = w.charCodeAt(w.length - 1) - 44032; return w + (c >= 0 && c % 28 ? a : b); }, burst = (x, y, z, n, o) => G.FX.burst(x, y, z, n, o);

// =================================================================== 그림
const MESH = {}, BUILD = {
  /* grass bitten short: pale fresh ends */
  bite: g => { for (let i = 0; i < 15; i++) { const a = i * 2.4, r = 0.05 + 0.017 * i, h = 0.05 + (i * 7 % 5) * 0.012, x = cos(a) * r, z = sin(a) * r; g.cyl(0.004, 0.009, h, 4, { at: [x, h / 2, z], rx: 0.2 * sin(a), rz: -0.2 * cos(a), c: 0x7f9a48 }); g.cyl(0.0045, 0.0045, 0.008, 4, { at: [x + 0.2 * cos(a) * h / 2, h + 0.002, z + 0.2 * sin(a) * h / 2], c: 0xe6e8a8 }); } },
  /* a thorn twig that kept a pinch of hair */
  hair: g => { g.cyl(0.006, 0.013, 0.62, 5, { at: [0, 0.3, 0], rz: 0.16, c: 0x6d5238 }); g.cyl(0.004, 0.008, 0.36, 5, { at: [0.1, 0.42, 0.03], rz: -0.75, c: 0x6d5238 }); g.cyl(0.004, 0.007, 0.28, 5, { at: [-0.12, 0.38, -0.02], rz: 0.95, c: 0x745a3e }); for (let i = 0; i < 7; i++) g.cyl(0, 0.006, 0.05, 3, { at: [-0.05 + (i % 3) * 0.05, 0.2 + i * 0.055, 0.02 * (i % 2 ? 1 : -1)], rx: i % 2 ? 1.3 : -1.3, c: 0x8a6f50 }); for (let i = 0; i < 9; i++) g.cyl(0.0015, 0.004, 0.11, 3, { at: [0.19 + 0.012 * (i % 3), 0.5 - 0.006 * i, 0.03 + 0.008 * (i - 4)], rx: 0.18 * (i - 4), rz: 0.5 + 0.12 * (i % 4), c: i % 2 ? 0xcaa676 : 0xe6cfa6 }); },
  plume: g => { for (let k = 0; k < 3; k++) { const a = k * 2.1, x = cos(a) * 0.1 * k, z = sin(a) * 0.1 * k; g.cyl(0.002, 0.004, 0.17, 4, { at: [x, 0.022, z], rx: PI / 2, ry: a, c: 0xf2ead8 }); g.sph(1, 7, 4, { at: [x + sin(a) * 0.02, 0.023, z + cos(a) * 0.02], ry: a, s: [0.02, 0.004, 0.066], c: k === 1 ? 0xb08d62 : 0xd9c4a0 }); } },
  dug: g => { for (let i = 0; i < 16; i++) { const a = i * 2.4, r = 0.1 + 0.02 * i, s = 0.028 + (i * 5 % 4) * 0.013; g.sph(s, 5, 4, { at: [cos(a) * r, s * 0.35, sin(a) * r * 0.8], c: i % 3 ? 0x6b4c33 : 0x80603f }); } g.sph(1, 10, 4, { at: [0, 0.002, 0], s: [0.24, 0.014, 0.19], c: 0x4e3624 }); },
  /* a bed: stalks pressed down and swept round */
  bed: g => { for (let i = 0; i < 74; i++) { const a = i * 0.47, r = 0.16 + (i * 13 % 37) / 37 * 0.4, l = 0.17 + (i % 4) * 0.03; g.cyl(0.004, 0.009, l, 4, { at: [cos(a) * r * 1.25, 0.016 + (i % 5) * 0.004, sin(a) * r * 0.85], ry: -a + (i % 3 - 1) * 0.25, rx: PI / 2 - 0.05, c: [0xb9ab63, 0xa3a158, 0xcdbd7c][i % 3] }); } for (let i = 0; i < 16; i++) { const a = i / 16 * PI * 2; g.cyl(0.002, 0.008, 0.16, 4, { at: [cos(a) * 0.76, 0.06, sin(a) * 0.53], rx: 0.85 * sin(a), rz: -0.85 * cos(a), c: 0x93a052 }); } },
  shaft: g => { g.cyl(0.009, 0.009, 0.74, 5, { rx: PI / 2, c: 0xc8a070 }); g.cyl(0, 0.022, 0.07, 4, { rx: PI / 2, at: [0, 0, 0.4], c: 0x8a8a90 }); for (const r of [0, 2.1, 4.2]) g.box(0.004, 0.045, 0.11, { at: [sin(r) * 0.024, cos(r) * 0.024, -0.31], rz: -r, c: 0xf0e2c4 }); g.cyl(0.011, 0.011, 0.02, 5, { rx: PI / 2, at: [0, 0, -0.23], c: 0x9a4a34 }); },
  /* what is laid beside him while he works */
  roll: g => { for (const s of [-1, 0, 1]) g.cyl(0.085, 0.085, 0.16, 12, { rz: PI / 2, at: [s * 0.16, 0.085, 0], c: s ? 0xb98d60 : 0xa87b50 }); for (const s of [-1, 1]) { g.cyl(0.066, 0.066, 0.006, 12, { rz: PI / 2, at: [s * 0.243, 0.085, 0], c: 0xead2b0 }); g.cyl(0.036, 0.036, 0.008, 10, { rz: PI / 2, at: [s * 0.244, 0.085, 0], c: 0xa87b50 }); g.cyl(0.089, 0.089, 0.018, 12, { rz: PI / 2, at: [s * 0.1, 0.085, 0], c: 0xe4d2a4 }); } },
  pack: g => { g.sph(1, 12, 8, { at: [0, 0.075, 0], s: [0.15, 0.08, 0.12], c: 0x6f8d45 }); for (let i = 0; i < 6; i++) { const a = i / 6 * PI * 2; g.sph(1, 8, 4, { at: [cos(a) * 0.1, 0.05, sin(a) * 0.08], ry: -a, s: [0.09, 0.02, 0.055], c: i % 2 ? 0x7f9e50 : 0x62803c }); } g.box(0.3, 0.012, 0.016, { at: [0, 0.152, 0], c: 0xe0cc98 }); g.box(0.016, 0.012, 0.25, { at: [0, 0.153, 0], c: 0xe0cc98 }); for (const s of [-1, 1]) g.sph(0.02, 6, 4, { at: [s * 0.022, 0.165, 0], c: 0xe0cc98 }); },
  down: g => { for (let i = 0; i < 16; i++) { const a = i * 2.4, r = 0.03 + i * 0.011; g.sph(1, 6, 4, { at: [cos(a) * r, 0.02 + 0.05 * (1 - i / 16), sin(a) * r], ry: a, s: [0.02, 0.008, 0.055], c: i % 3 ? 0xe8dcc4 : 0xb99a70 }); } } };
const mesh = k => MESH[k] || (MESH[k] = (() => { const g = new GB(11); BUILD[k](g); return R.mesh(g); })());

// =================================================================== 흔적
const WORD = { bite: () => '풀을 뜯고 갔어요.', hair: q => `가시 끝에 털이 걸려 있어요. ${jong(q.n, '이', '가')} 스치고 갔어요.`, plume: () => '깃털이 떨어져 있어요. 여기서 쉬었나 봐요.', dug: () => '주둥이로 흙을 뒤집었어요. 뿌리를 찾았나 봐요.', bed: q => `풀이 둥글게 눌렸어요. ${jong(q.n, '이', '가')} 누웠던 자리예요.` };
const AGE = { bite: ['뜯긴 끝이 아직 촉촉해요.', '끝이 마르기 시작했어요.', '끝이 다 말랐어요.'], bed: ['손을 대니 아직 따뜻해요.', '온기는 가셨지만 풀은 아직 누워 있어요.', '벌써 차갑게 식었어요.'], dug: ['뒤집힌 흙이 아직 축축해요.', '흙 겉이 말라 가요.', '흙이 바싹 말랐어요.'] };
F.words = q => { const t = St.T - q.t, A = AGE[q.k]; return WORD[q.k](q) + (A ? ' ' + A[t < 45 ? 0 : t < 95 ? 1 : 2] : ''); };
function leave(a) { a.signed = 1; if (a.special && a.d.big) return; const L = St.prints.filter(q => q.a === a.id); if (L.length < 9) return; const K = bird(a) ? ['plume'] : [a.d.beh === 'hunt' ? 'hair' : /boar|bear/.test(a.sp) ? 'dug' : 'bite', Math.random() < 0.5 ? 'hair' : 'bed', a.d.beh === 'hunt' ? 'bed' : 'bite'], done = {};
  K.forEach((k, i) => { if (done[k] || k === 'bed' && /hare|hyrax/.test(a.sp)) return; done[k] = 1; const q = L[clamp(Math.round(L.length * (0.2 + 0.3 * i + rnd(0, 0.12))), 0, L.length - 1)], s = i % 2 ? 0.55 : -0.55, x = q.x + cos(q.f) * s, z = q.z - sin(q.f) * s; if (Game.W().water && H(x, z) < Game.W().water.level + 0.1) return; if (F.signs.length > 40) F.signs.shift(); F.signs.push({ k, x, z, f: q.f + rnd(-0.6, 0.6), a: a.id, n: a.name || a.d.n, t: q.t, i: q.i, s: k === 'bed' ? (a.d.big ? 1.35 : 0.9) : k === 'dug' ? 1.2 : 1 }); }); }
const hands = () => P.crouch || (() => { const k = C.armedK && C.armedK(), g = k && C.GEAR[k]; return !!(g && g.kind === 'ranged'); })(), free = () => Game.mode === 'play' && !Game.cineOn && !P.ride && !P.swim && !P.indoor && !C.inCombat && !(G.Sling && G.Sling.on);
function touch(q) { q.seen = 1; P.face = Math.atan2(q.x - P.x, q.z - P.z); P.vx = P.vz = 0; P.emote = { k: 'gather', t: 0, dur: 2.2 }; sfx('rustle', { vol: 0.35 }); let b = null, bd = 9; for (const p of St.prints) if (p.a === q.a) { const d = Math.abs(p.i - q.i); if (d < bd) { bd = d; b = p; } } if (b) St.read(b,q); G.UI.toast(F.words(q)); }
function pull(q) { const i = F.shafts.indexOf(q); if (i < 0) return; F.shafts.splice(i, 1); P.face = Math.atan2(q.x - P.x, q.z - P.z); P.emote = { k: 'gather', t: 0, dur: 1 }; sfx('rustle', { vol: 0.4 }); Game.give('arrow', 1); }
const cx0 = C.context; C.context = function () { const out = cx0.apply(this, arguments); if (!free()) return out;
  if (hands() && !(G.Lock && G.Lock.target)) { let b = null, bd = 1.6; for (const q of F.signs) { if (q.seen) continue; const d = hyp(q.x - P.x, q.z - P.z); if (d < bd) { b = q; bd = d; } } if (b) out.push({ d: bd + 0.3, label: '흔적 살피기', x: b.x, z: b.z, y: 0.6, use: () => touch(b), key: 'sign:' + b.a + b.k }); }
  for (const q of F.shafts) { const d = hyp(q.x - P.x, q.z - P.z); if (d < 1.5) { out.push({ d: d + 0.5, label: '화살 뽑기', x: q.x, z: q.z, y: 0.6, use: () => pull(q), key: 'shaft:' + q.id }); break; } } return out; };

// =================================================================== 화살이 남아요
const th0 = St.thud; let sid = 0; St.thud = function (p) { const r = th0.apply(this, arguments); if (p.kind === 'arrow' && p.vx !== undefined && p.t < 2.5) { const g = H(p.x, p.z), W = Game.W(); if (Math.abs(p.y - g) < 1.2 && !(W.water && g < W.water.level)) { if (F.shafts.length > 11) F.shafts.shift(); F.shafts.push({ id: ++sid, x: p.x, z: p.z, y: g + 0.24, f: Math.atan2(p.vx, p.vz), p: 0.75 + rnd(-0.12, 0.15), t: St.T, w: 1 }); } } return r; };
const MK = G.Marksman; if (MK && MK.struck) { const s0 = MK.struck; MK.struck = function (p, a, arrow) { const r = s0.apply(this, arguments); if (arrow && a.rig && a.rig.def) { const L = a.stuck || (a.stuck = []); if (L.length < 5) { const d = Math.atan2(p.vx, p.vz) - a.face, m = a.rig.def.meta, h = m ? m.H : 1; L.push({ y: a.rig.def[0][3] + rnd(-0.04, 0.1) * h, z: rnd(-0.12, 0.28) * h, d, p: 0.12 + rnd(-0.05, 0.1), o: 0.37 - 0.03 * h, m: m4() }); } } return r; }; }
const bt0 = C.butcher; C.butcher = function (a) { const n = a && a.st === 'dead' && a.stuck ? a.stuck.length : 0, r = bt0.apply(this, arguments); if (n) { a.stuck = null; Game.give('arrow', n); } return r; };

// =================================================================== 파수와 달아나는 버릇
const HERD = C.HERD || {}, se0 = C.sense; C.sense = function (a, dist, dt, night) { const b = a.alert || 0; se0.apply(this, arguments);
  if(a.watch&&alive(a)&&a.alert<.27&&a.st==='idle')a.alert=.27;
  if(HERD[a.sp]&&b<.35&&a.alert>=.35&&dist<40&&!a.callT&&!a.frightT){
    sfx('hoof',{x:a.x,z:a.z,vol:.26,pitch:.9});
    G.Habitat.warn(a,false);
  }
  return a.alert;
};
let wT = 0; function watch() { const seen = {}; for (const a of C.wild()) { if (!alive(a) || !a.near || !HERD[a.sp]) continue; (seen[a.sp] || (seen[a.sp] = [])).push(a); } for (const k in seen) { const L = seen[k]; if (L.length < 2) { L[0].watch = 0; continue; } const i = L.findIndex(a => a.watch); L.forEach(a => { a.watch = 0; }); L[(i + 1) % L.length].watch = 1; } }
const SOIL = { c: [0.76, 0.66, 0.48], sp: 1.1, up: 0.9, size: 0.13, g: 1.4, life: 0.75, a: 0.45 };
function run(a, dt) { if (a.st !== 'flee' || a.d.water) { a.fl = 0; return; } const f0 = a.fl || 0; a.fl = f0 + dt; const d = hyp(a.x - P.x, a.z - P.z); if (d > 45) return;
  if (!f0) { if (bird(a)) { burst(a.x, a.y + 0.5, a.z, 7, { c: [0.93, 0.87, 0.74], sp: 1.1, up: 1.2, size: 0.055, g: 0.7, life: 1.9, a: 1 }); if (a.d.beh === 'fly') for (const t of [130, 270]) setTimeout(() => sfx('flap', { x: a.x, z: a.z, vol: 0.5, pitch: 1.15 }), t); } else burst(a.x, a.y + 0.06, a.z, a.d.big ? 12 : 7, SOIL); }
  if (a.fly || (a.speed || 0) < 3) return; if ((a.lame === undefined || a.lame > 0.85) && a.sp === 'gazelle' && a.fl < 2.6) a.fy = Math.max(a.fy, 0.62 * Math.max(0, sin(a.fl * 7.2)));
  if (/hare|hyrax/.test(a.sp) && (a.jk = (a.jk === undefined ? 0.7 : a.jk) - dt) <= 0) { a.jk = rnd(0.45, 0.9); a.jink = (Math.random() < 0.5 ? -1 : 1) * rnd(0.7, 1.15); burst(a.x, a.y + 0.05, a.z, 5, SOIL); }
  if ((a.dst = (a.dst || 0) - dt) <= 0) { a.dst = 0.16; burst(a.x - sin(a.face) * 0.5, a.y + 0.06, a.z - cos(a.face) * 0.5, a.d.big ? 3 : 2, SOIL); } }
/* it goes down with the speed it had; the ground answers by its weight */
function fall(a, dt) { if (a.fell === undefined) { a.fell = a.quiet || a.snr ? 9 : 0; a.v0 = Math.min(a.run || 0, 9) * 0.5; } if (a.fell > 0.75 || a.on || a.up !== undefined) return; const b = a.fell; a.fell += dt; const v = a.v0 * Math.max(0, 1 - a.fell / 0.7); if (v > 0.3 && !(a.fy > 0.4)) { Game.W().move(a, sin(a.face) * v * dt, cos(a.face) * v * dt, 0.4); a.y = H(a.x, a.z); if (Math.random() < dt * 34) burst(a.x, a.y + 0.06, a.z, 2, SOIL); } if (b < 0.26 && a.fell >= 0.26) { const w = a.d.big ? 1 : bird(a) || /hare|hyrax/.test(a.sp) ? 0.2 : 0.55; sfx('thud', { x: a.x, z: a.z, vol: 0.55 * w, pitch: 1.55 - 0.7 * w }); burst(a.x, a.y + 0.08, a.z, 5 + 9 * w, Object.assign({}, SOIL, { sp: 0.8 + w, size: 0.1 + 0.1 * w })); if (hyp(a.x - P.x, a.z - P.z) < 9) CAM.shake = Math.max(CAM.shake || 0, 0.26 * w); } }

// =================================================================== 손질하는 동안 곁에 놓이는 것
let J = null, jn = 0; function work(dt) { const j = St.job(); if (j && j.t > 0) { if (!J || J.a !== j.a) { const dx = P.x - j.a.x, dz = P.z - j.a.z, l = hyp(dx, dz) || 1, L = j.a.d.loot || {}, fx = dx / l, fz = dz / l, side = (s, o) => ({ x: P.x + fz * s + fx * o, z: P.z - fx * s + fz * o }); J = { a: j.a, L: [], bird: bird(j.a), t: 0 }; const meat = Object.keys(L).filter(k => /meat|dove|goose|partridge|quail/i.test(k)).reduce((n, k) => n + (Array.isArray(L[k]) ? L[k][1] : L[k]), 0);
        if (J.bird) J.L.push(Object.assign({ k: 'down', at: 0.3 }, side(0.62, 0))); else if (L.hide) J.L.push(Object.assign({ k: 'roll', at: 0.42 }, side(0.72, 0.08))); for (let i = 0; i < Math.min(3, Math.max(meat ? 1 : 0, Math.ceil(meat / 2))); i++) J.L.push(Object.assign({ k: 'pack', at: 0.62 + 0.14 * i }, side(-0.6 - 0.05 * (i % 2), 0.02 + 0.27 * i - 0.12))); for (const o of J.L) { o.f = Math.atan2(fx, fz) + rnd(-0.2, 0.2); o.g = 0; } jn = 0; }
      const u = j.t / j.need; J.t = 0; for (const o of J.L) if (u >= o.at) { if (!o.g) sfx('rustle', { vol: 0.3, pitch: 0.9 }); o.g = Math.min(1, o.g + dt * 4); } if (J.bird && (jn -= dt) <= 0) { jn = 0.32; burst(J.a.x, J.a.y + 0.2, J.a.z, 2, { c: [0.95, 0.9, 0.8], sp: 0.5, up: 0.8, size: 0.045, g: 0.5, life: 1.6, a: 1 }); } return; }
  if (!J) return; if (J.a.st === 'gone') { const b = J.t; J.t += dt; if (!b && !P.emote && !Game.cineOn) { P.face = Math.atan2(J.a.x - P.x, J.a.z - P.z); P.emote = { k: 'gather', t: 0, dur: 1.5 }; } for (const o of J.L) o.g = Math.max(0.001, 1 - clamp((J.t - 0.75 - 0.2 * o.at) / 0.35, 0, 1)); if (J.t > 1.5) J = null; } else J = null; }
F.job = () => J;

// =================================================================== 매 순간
/* 짐승의 몸에도 부피가 있어요: 선 짐승도 누운 짐승도 뚫고 지나가지 않고 옆으로 비켜 걸어요 (덮치는 순간과 작은 짐승은 빼고) */
const bulk = a => { if (a.vol) return a.vol; const H0 = a.rig && a.rig.def && a.rig.def.meta ? a.rig.def.meta.H || 0.8 : 0.8, k = a.scale || 1; return a.vol = H0 * k < 0.42 || a.d.beh === 'fly' ? [0, 0] : [Math.min(0.85, H0 * k * 0.5), Math.min(0.5, H0 * k * (a.d.big ? 0.3 : 0.24))]; };
function solid(a, dt) { if (P.ride || P.knock || P.swim || P.dodgeT > 0 || Game.cineOn || a.st === 'attack' || a.fy > 0.5 || a.on || a.snr || a.d.water || (G.Struggle && G.Struggle.owns && G.Struggle.owns(a)) || (G.Trap && (G.Trap.held === a || G.Trap.down === a))) return; const dx = P.x - a.x, dz = P.z - a.z; if (dx * dx + dz * dz > 4 || Math.abs(P.y - a.y) > (a.st === 'dead' ? 0.35 : 1)) return;
  const [L, r] = bulk(a); if (!r) return; const fx = sin(a.face), fz = cos(a.face), u = clamp(dx * fx + dz * fz, -L, L); let ex = dx - fx * u, ez = dz - fz * u, d = hyp(ex, ez); const R0 = r + 0.2; if (d >= R0) return; if (d < 0.02) { ex = fz; ez = -fx; d = 1; } const m = Math.min(R0 - d, 3.4 * dt); Game.W().move(P, ex / d * m, ez / d * m, 0.25); }
function tick(dt) { if (Game.mode !== 'play' || !Game.W()) return; for (const a of C.wild()) { if (!a.near) continue; solid(a, dt); if (a.st === 'dead') { fall(a, dt * (Game.worldScale || 1)); /* in the slow breath of the last blow the thud waits for the body */ continue; } if (!alive(a)) continue; if (a.speed > 0.3) a.run = a.speed; if (a.trod && !a.signed && St.prints.length) leave(a); run(a, dt); }
  if ((wT -= dt) <= 0) { wT = rnd(4.5, 7.5); watch(); } work(dt); const rain = G.Weather && G.Weather.cur && G.Weather.cur.rain > 0.3; while (F.signs.length && (St.T - F.signs[0].t > 420 || rain && St.T - F.signs[0].t > 200)) F.signs.shift(); while (F.shafts.length && St.T - F.shafts[0].t > 600) F.shafts.shift();
  let n = 9; for (const q of F.signs) if (!q.seen) n = Math.min(n, hyp(q.x - P.x, q.z - P.z)); if (n < 5 && hands() && free() && G.UI.tipOnce) G.UI.tipOnce('fdSign', '뜯긴 풀이나 털, 눌린 자리 곁에서 「흔적 살피기」를 하면 짐승이 간 쪽을 알 수 있어요'); }
const up0 = EP.update; EP.update = function (dt) { const r = up0 ? up0.apply(this, arguments) : undefined; try { tick(typeof dt === 'number' && dt < 0.2 ? dt : 1 / 60); } catch (e) { if (!F.err) { F.err = 1; console.error('field', e); } } return r; };
const rs0 = St.reset; St.reset = function () { F.signs.length = F.shafts.length = 0; J = null; return rs0.apply(this, arguments); };
let zone = null; const pool = []; const T1 = m4();
const rd0 = C.render; C.render = function (scene) { const r = rd0.apply(this, arguments), W = Game.W(); if (W !== zone) { zone = W; F.signs.length = F.shafts.length = 0; J = null; return r; } let n = 0; const put = (k, x, y, z, f, p, s, far) => { if (hyp(x - CAM.x, z - CAM.z) > far) return; const o = pool[n] || (pool[n] = { m: m4() }); n++; o.mesh = mesh(k); o.shadow = false; o.outline = false; m4trs(o.m, x, y, z, f, p, 0, s, s, s); scene.dyn.push(o); };
  if (Game.mode === 'play') for (const q of F.signs) put(q.k, q.x, H(q.x, q.z) + 0.01, q.z, q.f, 0, q.s, 26);
  for (const q of F.shafts) { q.w = Math.max(0, q.w - 0.03); put('shaft', q.x - sin(q.f) * 0.17, q.y, q.z - cos(q.f) * 0.17, q.f, q.p + 0.12 * q.w * sin(q.w * 40), 1, 45); }
  if (J) for (const o of J.L) if (o.g > 0.01) put(o.k, o.x, H(o.x, o.z) + 0.01, o.z, o.f, 0, 0.6 + 0.4 * o.g < 0.61 ? 0.001 : o.g, 30);
  for (const a of C.wild()) { if (!a.stuck || a.st === 'gone' || !a.near || !a.rig.bones) continue; for (const q of a.stuck) { m4trs(T1, -sin(q.d) * q.o, q.y + sin(q.p) * q.o, q.z - cos(q.d) * q.o, q.d, q.p, 0); m4mul(q.m, a.rig.bones.subarray(0, 16), T1); scene.dyn.push(q.r || (q.r = { mesh: mesh('shaft'), m: q.m, shadow: false })); } }
  return r; };
})(window.G);
