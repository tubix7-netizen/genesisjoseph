/* 약속의 길 — v35 손끝 (deed.js)
   줍고 따고 건네는 일을 '버튼'이 아니라 '손'으로 해요.
   · 손이 정말 그 물건이 있는 자리로 가요. 쥐고, 들어 올려 보고, 허리의 주머니에 넣어요. 쥔 것이 손에 보여요.
   · 그날 처음 하는 일은 천천히, 카메라가 어깨 너머로 다가가요. 되풀이하면 금세 끝나요(지루하지 않게).
   · 선물: 두 사람이 손을 내밀어 물건이 이 손에서 저 손으로 건너가요.   끄기: ?deed=0   API: G.Deed.hand(npc, 물건) */
'use strict';
(function (G) {
const Game = G.Game, M = G.Motion, H = G.Human; if (!Game || !M || !M._ || !H || /[?&]deed=0\b/.test(location.search)) return;
const { B, P: POSE, sst } = M._, T = G.Deed = { cur: null, give: null, k: 0 }, P = () => Game.P, sfx = (n, o) => G.Audio && G.Audio.sfx(n, o), clamp = (v, a, b) => v < a ? a : v > b ? b : v;
// ------------------------------------------------------------------ what is in the hand (small things, one mesh each)
const LOOK = [[/참외/, 'melon'], [/알/, 'egg'], [/석청|꿀/, 'honey'], [/마늘|갈대|짚|부추|풀|약초|박하|고수|캐기|뜯/, 'herb'], [/돌|바위|부싯/, 'stone'], [/가지|나무|장작/, 'stick'], [/열매|포도|따기|참외|무화과|대추|흔들/, 'fruit'], [/진흙/, 'stone']];
const kindOf = s => { for (const [r, k] of LOOK) if (r.test(s || '')) return k; return 'fruit'; }, cache = {};
function mesh(k) { if (cache[k]) return cache[k]; const g = new G.GB(77), at = [0, -0.1, 0.03];
  if (k === 'egg') { g.sph(0.026, 8, 6, { at, s: [1, 1.3, 1], c: 0xe8dcc4 }); g.sph(0.026, 8, 6, { at: [0.04, -0.1, 0.045], s: [1, 1.3, 1], c: 0xdfcfb2 }); }
  else if (k === 'melon') g.sph(0.07, 9, 7, { at: [0, -0.13, 0.05], s: [1, 1.2, 1], c: 0xb8b45a });
  else if (k === 'honey') { g.sph(0.045, 7, 5, { at, s: [1.2, 0.7, 1], c: 0xc98a2a }); g.sph(0.03, 6, 5, { at: [0.03, -0.12, 0.05], c: 0xe0a83c }); }
  else if (k === 'herb') { for (let i = 0; i < 7; i++) g.cyl(0.001, 0.007, 0.2, 4, { at: [(i - 3) * 0.008, -0.14, 0.03 + (i % 3) * 0.01], rx: PI(i), rz: (i - 3) * 0.13, c: [0x5a7436, 0x6d8440, 0x4c6630][i % 3] }); }
  else if (k === 'stone') g.sph(0.045, 6, 5, { at, s: [1.2, 0.8, 1], c: 0x8a8072 });
  else if (k === 'stick') { g.cyl(0.011, 0.015, 0.46, 5, { at: [0, -0.1, 0.04], rx: 1.45, c: 0x6a4a30 }); g.cyl(0.006, 0.009, 0.16, 4, { at: [0.02, -0.06, 0.14], rx: 0.8, c: 0x6a4a30 }); }
  else if (k === 'gift') { g.sph(0.07, 9, 7, { at: [0, -0.12, 0.05], s: [1.15, 0.85, 1], c: 0xc9ab78 }); g.cyl(0.018, 0.035, 0.05, 7, { at: [0, -0.055, 0.05], c: 0xa98a58 }); }
  else for (let i = 0; i < 4; i++) g.sph(0.022, 7, 5, { at: [(i % 2) * 0.034 - 0.017, -0.1 - (i >> 1) * 0.03, 0.03 + (i & 1) * 0.02], c: [0x8a3040, 0xa04038, 0x6a2a48, 0x94402e][i] });
  return cache[k] = G.R.mesh(g); }
function PI(i) { return Math.PI + (i % 2 ? 0.12 : -0.1); }
// ------------------------------------------------------------------ one deed
const FINE = /^(pick|gather)$/, use0 = Game.useAction;
Game.useAction = function (a, mag) { const p = P(), had = p.act; const r = use0.apply(this, arguments);
  if (p.act && !had && a && !a.disabled && !a.caveOpen && a.x !== undefined && FINE.test(p.act) && !p.actProp && !Game.cineOn) { const S = Game.S(), D = S.deed && S.deed.day === S.day ? S.deed : (S.deed = { day: S.day, n: {} }), kind = kindOf(a.label), n = D.n[kind] = (D.n[kind] || 0) + 1, g = G.Caves?.current()?.st.y ?? Game.W().heightAt(a.x, a.z);
    const shake = /흔들/.test(a.label || ''), low = /캐기|뜯기|베기/.test(a.label || '') && !(a.y > 1), y = shake ? g + 1.55 : low ? g + 0.14 : clamp(a.yAbs !== undefined ? a.yAbs - 0.6 : g + (a.y || 0.7) - 0.3, g + 0.12, g + 1.3); if (p.actHits === 1 && n <= 2) p.actDur = Math.max(p.actDur, n === 1 ? 1.75 : 1.35);
    const d = Math.hypot(a.x - p.x, a.z - p.z) || 1, reach = Math.min(d, 0.62); T.cur = { x: p.x + (a.x - p.x) / d * reach, y, z: p.z + (a.z - p.z) / d * reach, kind, first: n === 1 && p.actHits === 1, act: p.act, show: !/상처|글자|거푸|벽돌/.test(a.label || ''), snd: 0 }; }
  return r; };
/* the hand goes to the thing, closes, and brings it to the pouch at the belt */
for (const n of ['pick', 'gather']) { const o = POSE[n]; if (!o) continue; const f = (rig, p, t, st) => { o(rig, p, t, st); const c = T.cur, q = P(); if (!c || rig !== q.rig || q.act !== c.act) return;
  const s = Math.sin(q.face), cs = Math.cos(q.face), dx = c.x - q.x, dz = c.z - q.z, L = [dx * cs - dz * s, c.y - q.y, dx * s + dz * cs];
  const go = sst(0.12, 0.4, p) * (1 - sst(0.5, 0.62, p)), lift = sst(0.5, 0.62, p) * (1 - sst(0.74, 0.84, p)), stow = sst(0.76, 0.87, p) * (1 - sst(0.93, 1, p)); if (go > 0.01 && L[1] < 0.35) { M._.add(rig, B.chest, 0.5 * go, 0, 0, 1); M._.add(rig, B.pelvis, 0.16 * go, 0, 0, 1); } /* (to the ground itself) */ if (go > 0.01) H.reach(rig, 'R', 'w', [L[0], L[1] + 0.1, L[2]], go); if (lift > 0.01) H.reach(rig, 'R', 'c', [-0.03, 1.2, 0.3], lift); if (stow > 0.01) H.reach(rig, 'R', 'c', [-0.17, 0.98, 0.1], stow, [1, -0.3, -0.7]);
  rig.rot[B.head * 3] += 0.22 * lift; }; f.up = o.up; POSE[n] = f; }
// ------------------------------------------------------------------ from hand to hand
T.hand = function (n, name) { const p = P(); if (!n || !n.rig || p.ride || n.sleep) return false; const d = Math.hypot(n.x - p.x, n.z - p.z); if (d > 2.6) return false; T.give = { n, t: 0, D: 2.3, kind: name === 'bowl' ? 'bowl' : 'gift' }; p.face = Math.atan2(n.x - p.x, n.z - p.z); if (!n.sit && !n.d.sit && !n.d.kneel && !n.seatY) n.face = Math.atan2(p.x - n.x, p.z - n.z); p.emote = { k: 'handOver', t: 0, dur: 2.3 }; if (!n.sit && !n.d.sit) n.emote = { k: 'handTake', t: 0, dur: 2.3, amb: true }; return true; };
const mid = (rig, me, you) => { const dx = you.x - me.x, dz = you.z - me.z, s = Math.sin(me.face), c = Math.cos(me.face), k = 0.5, a = me.scale || 1, b = you.scale || 1, h = 1.12 * (a + Math.min(b, a * 1.2)) / 2; return [(dx * c - dz * s) * k / a, clamp(h + ((you.y || 0) - (me.y || 0)) * k, 0.8 * a, 1.32 * a) / a, clamp((dx * s + dz * c) * k, 0.25, 0.62) / a]; }; /* (a child reaches up, he bends down) */
const reg = (n, f) => { f.up = true; POSE[n] = f; };
reg('handOver', (rig, p) => { const g = T.give, me = P(); if (!g) return; const up = sst(0, 0.3, p) * (1 - sst(0.62, 0.85, p)); M._.add(rig, B.chest, (0.12 + 0.5 * clamp(1 - (g.n.scale || 1), 0, 0.5)) * up, 0, 0, 1); M._.add(rig, B.head, 0.1 * up, 0, 0, 1); H.reach(rig, 'R', 'w', mid(rig, me, g.n), up); const out = g.kind !== 'gift' ? 0 : sst(0, 0.07, p) * (1 - sst(0.1, 0.2, p)); if (out > 0.01) H.reach(rig, 'R', 'c', [-0.17, 0.98, 0.1], out, [1, -0.3, -0.7]); }); /* (out of the pouch at his belt) */
reg('handTake', (rig, p) => { const g = T.give; if (!g) return; const up = sst(0.22, 0.48, p) * (1 - sst(0.64, 0.9, p)), stow = sst(0.82, 0.9, p) * (1 - sst(0.96, 1, p)), hold = sst(0.62, 0.74, p) * (1 - sst(0.82, 0.9, p)), m = mid(rig, g.n, P()); M._.add(rig, B.chest, 0.08 * up, 0, 0, 1); M._.add(rig, B.head, 0.22 * hold, 0, 0, 1); H.reach(rig, 'R', 'w', [m[0], m[1] - 0.05, m[2]], up); H.reach(rig, 'L', 'w', [m[0] + 0.1, m[1] - 0.06, m[2]], up); if (hold > 0.01) { H.reach(rig, 'R', 'c', [-0.05, 1.12, 0.24], hold); H.reach(rig, 'L', 'c', [0.05, 1.1, 0.24], hold); } if (stow > 0.01) H.reach(rig, 'R', 'c', [-0.15, 0.98, 0.12], stow, [1, -0.3, -0.7]); });
// ------------------------------------------------------------------ every frame
const HR = G.HBI ? G.HBI.handR : null, dyA = { outline: true, m: G.m4 ? G.m4() : new Float32Array(16) };
T.dyn = function (L) { const p = P(); if (HR === null || Game.mode !== 'play') return; const c = T.cur; if (c && p.act === c.act && c.show && p.rig && p.rig.world) { const q = (p.actT % p.actDur) / p.actDur; if (q > 0.44 && q < 0.85) { dyA.mesh = mesh(c.kind); dyA.m.set(p.rig.world[HR]); L.push(dyA); } }
  const g = T.give; if (g) { const k = g.t / g.D, w = k < 0.55 ? p.rig : g.n.rig; if (k > 0.08 && k < 0.94 && w && w.world) { const s = sst(0.07, 0.15, k) * (1 - sst(0.88, 0.94, k)); if (g.kind === 'bowl' && G.Grasp) { G.Grasp.place(dyA.m, { kind: 'bowl', rig: w, face: k < 0.55 ? p.face : g.n.face, y: 0, scale: 1, act: null }); dyA.mesh = G.Grasp.mesh('bowl'); L.push(dyA); return; } dyA.mesh = mesh('gift'); dyA.m.set(w.world[HR]); for (let i = 0; i < 11; i++) dyA.m[i] *= 0.3 + 0.7 * s; L.push(dyA); } } };
T.update = function (dt) { const p = P(), c = T.cur; if (c && p.act !== c.act) T.cur = null; else if (c) { const q = p.actT / p.actDur; if (!c.snd && q > 0.3) { c.snd = 1; sfx('rustle', { vol: 0.35 }); } }
  const g = T.give; if (g && g.t < 0.6) { const dx = g.n.x - p.x, dz = g.n.z - p.z, d = Math.hypot(dx, dz), w = Math.min(d - 1.05, dt * 2.2); if (w > 0) { p.x += dx / d * w; p.z += dz / d * w; } } /* one step nearer */ if (g && (g.t += dt) > g.D) { T.give = null; if (g.n.emote && g.n.emote.k === 'handTake') g.n.emote = null; }
  const on = T.cur && T.cur.first && p.actT / p.actDur < 0.86 && !Game.cineOn && !p.ride && !((Game.CAM.aimK || 0) > 0.05); T.k += ((on ? 1 : 0) - T.k) * (1 - Math.exp(-dt * (on ? 3.6 : 2.4))); if (T.k < 0.003) T.k = 0; if (on) { T.lx = T.cur.x; T.ly = Math.max(T.cur.y, p.y + 0.55); T.lz = T.cur.z; } };
/* the lens leans over his shoulder to see what the hand does (after the follow camera; js/game.js calls it) */
T.cam = function () { const k = T.k * T.k * (3 - 2 * T.k), C = Game.CAM, p = P(), W = Game.W(); if (!k || T.lx === undefined) return; const s = Math.sin(p.face), c = Math.cos(p.face);
  if (T.side === undefined || T.k < 0.06) { T.side = null; for (const [r, b] of [[1.75, -0.55], [1.5, 1.15], [-1.75, -0.55], [1.2, -1.5]]) { const x = p.x - c * r - s * -b, z = p.z + s * r - c * -b; if ((!Game.solidAt || !Game.solidAt(x, z, 0.35)) && W.ray(x, p.y + 1.35, z, T.lx, T.ly, T.lz) > 0.9 && !(G.Cine.inShrub && G.Cine.inShrub([x, p.y + 1.35, z], [T.lx, T.ly, T.lz]))) { T.side = [r, b]; break; } } }
  if (!T.side) return; const [r, b] = T.side, nx = p.x - c * r + s * b, nz = p.z + s * r + c * b, ny = Math.max(p.y + 1.3, W.heightAt(nx, nz) + 0.6);
  { const dx = C.lx - C.x, dy = C.ly - C.y, dz = C.lz - C.z, l = Math.hypot(dx, dy, dz) || 1, r = Math.hypot(p.x - C.x, p.y + 1 - C.y, p.z - C.z); C.lx = C.x + dx / l * r; C.ly = C.y + dy / l * r; C.lz = C.z + dz / l * r; } /* (his distance, so that the turn of the lens stays even) */
  C.x += (nx - C.x) * k; C.y += (ny - C.y) * k; C.z += (nz - C.z) * k; const lx = (T.lx + p.x) / 2, lz = (T.lz + p.z) / 2, ch = p.rig && p.rig.world && p.rig.world[B.chest], ly = ch && isFinite(ch[13]) ? Math.max(p.y + 0.72, ch[13] - 0.12) : p.y + 0.72; C.lx += (lx - C.lx) * k; C.ly += (ly - C.ly) * k; C.lz += (lz - C.lz) * k; C.fov += (0.95 - C.fov) * k * 0.6; };
})(window.G);
