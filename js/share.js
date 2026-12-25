/* 약속의 길 — v54 함께 나눠 먹기 (share.js)
   불가에 누가 앉아 있을 때 요리를 마치면 「한 입 먹기」가 「함께 나눠 먹기」가 돼요 (새 단추는 없어요).
   요셉이 몸을 숙여 한 사람씩 음식을 건네고 → 받은 사람은 두 손으로 받아 먹고 → 요셉도 제 몫을 먹고 → 다 같이 먹는 모습이 잠깐 비쳐요.
   성경 인물은 말하지 않아요(몸짓과 이야기글만). 이름 없는 사람들만 한마디씩 해요. */
'use strict';
(function (G) {
const Game = G.Game, Cine = G.Cine, FS = G.Fireside, H = G.Human, MO = G.Motion, SV = G.Savor; if (!Game || !Cine || !FS || !FS.company || !H || !MO || !SV) return;
const { B, set, add, sst } = MO._, sin = Math.sin, cos = Math.cos, hyp = Math.hypot, lerp = (a, b, k) => a + (b - a) * k, sfx = (n, o) => G.Audio && G.Audio.sfx(n, o), rnd = a => a[Math.random() * a.length | 0];
const Sh = G.Share = { on: false, want: null, got: [] }, PALM = [0, -0.088, 0.02];
const N = id => Game.ENT.npcs[id];
/* 불가에 함께 앉은 사람: 와서 앉은 이들 + 저녁이면 원래 둘러앉아 있던 이들 */
Sh.with = () => { const f = FS.fireOf && FS.fireOf(); if (!f) return []; const L = FS.company().filter(id => N(id) && N(id).vis); for (const id in Game.ENT.npcs) { const n = N(id); if (L.length >= 4) break; if (!n.vis || n.d.animal || L.includes(id) || hyp(n.x - f.x, n.z - f.z) > 3.4 || !(n.sit || /^sit/.test(n.act || ''))) continue; L.push(id); } return L.slice(0, 4); };

// =================================================================== 건네는 몸 · 받는 몸
MO.POSES.shareGive = Object.assign((rig, p) => { const k = sst(0, 0.35, p) * (1 - sst(0.82, 1, p)), y = rig.def[B.footL][3]; rig.off[1] = -0.2 * k; set(rig, B.pelvis, 0.34 * k, 0, 0); set(rig, B.chest, 0.3 * k, 0, 0); set(rig, B.head, -0.28 * k, 0, 0); H.plant(rig, 'L', [0.11, y, 0.12 * k], 1); H.plant(rig, 'R', [-0.11, y, -0.16 * k], 1);
  const z = lerp(0.3, 0.5, k), h = lerp(1.05, 0.78, k); H.reach(rig, 'R', 'c', [-0.07, h, z], sst(0, 0.12, p), [0.8, -1, 0]); H.reach(rig, 'L', 'c', [0.07, h, z], sst(0, 0.12, p) * (1 - sst(0.7, 1, p)), [0.8, -1, 0]); }, { up: false });
MO.POSES.shareTake = Object.assign((rig, p, t) => { MO.POSES.sitg(rig, 0, t || 0, {}); const k = sst(0.15, 0.5, p), h = 0.62; add(rig, B.chest, 0.08 * k, 0, 0, 1); add(rig, B.head, -0.18 * k, 0, 0, 1); H.reach(rig, 'R', 'c', [-0.075, h, 0.37], k, [0.9, -0.8, 0]); H.reach(rig, 'L', 'c', [0.075, h, 0.37], k, [0.9, -0.8, 0]); }, { up: false });
if (MO.HOLD_IK_OFF) { MO.HOLD_IK_OFF.add('shareGive'); MO.HOLD_IK_OFF.add('shareTake'); }

// =================================================================== 손에 든 음식
const mW = (m, v) => [m[0] * v[0] + m[4] * v[1] + m[8] * v[2] + m[12], m[1] * v[0] + m[5] * v[1] + m[9] * v[2] + m[13], m[2] * v[0] + m[6] * v[1] + m[10] * v[2] + m[14]];
let meshes = [], whole = null; const pieceOf = k => { try { const o = SV.kit(k); whole = o.at ? o.at(0) : null; return (o.bits && o.bits.length ? o.bits : o.bit ? [o.bit] : [whole]).filter(Boolean); } catch (e) { return []; } };
const put = (list, mesh, w, m) => { if (!mesh || !w) return; G.m4trs(m, w[0], w[1], w[2], m.face || 0, 0, 0, 1, 1, 1); list.push({ mesh, m, outline: true }); };
const EP = G.EP && G.EP.joseph, d0 = EP.dyn; let hm = null; const mats = [], bm = []; EP.dyn = function (list) { if (d0) d0.apply(this, arguments); if (!Sh.on && !Sh.got.length) return; try {
  for (let i = 0; i < Sh.got.length; i++) { const g = Sh.got[i], n = N(g.id); if (!n || !n.vis || !n.rig || !n.rig.world || n.act !== 'sit_eat' && n.act !== 'shareTake') continue; const m = mats[i] || (mats[i] = G.m4()); put(list, meshes.length ? meshes[i % meshes.length] : Game.propMesh('bread'), mW(n.rig.world[B.handR], PALM), m); }
  const P = Game.P; if (Sh.on && Sh.hold && P.rig && P.rig.world) { const a = mW(P.rig.world[B.handR], PALM), b = mW(P.rig.world[B.handL], PALM); const c = a.map((v, i) => (v + b[i]) / 2); put(list, Game.propMesh('bowl'), [c[0], c[1] - 0.02, c[2]], hm || (hm = G.m4())); /* a bowl with the good pieces on top */ for (let i = 0; i < Math.min(3, meshes.length); i++) put(list, meshes[i], [c[0] + sin(i * 2.1) * 0.035, c[1] + 0.045, c[2] + cos(i * 2.1) * 0.035], bm[i] || (bm[i] = G.m4())); } } catch (e) { console.warn('share', e); } };

const SAY = { m: ['허, 이 맛이야. 고맙소!', '이런 걸 나눠 주다니… 잘 먹겠소.', '속이 다 따뜻해지는구려.'], f: ['어머, 정말 맛있어요!', '잘 먹을게요. 고마워요.', '손맛이 참 좋으시네요.'], k: ['우와, 맛있다!', '더 먹어도 돼요?'] };
const sayOf = n => { const p = G.Persona && G.Persona.of && G.Persona.of(n.id); return rnd(SAY[(n.d.look || {}).kid || p && p.age === 'kid' ? 'k' : p && p.fem || (n.d.look || {}).fem ? 'f' : 'm']); };
let clock = 0; const letEat = (g, sec) => { const n = N(g.id); if (!n) return; n.act = 'sit_eat'; g.until = clock + sec; };
const u0 = EP.update; EP.update = function (dt) { const r = u0 ? u0.apply(this, arguments) : undefined; clock += dt || 0.016; if (!Sh.on && Sh.got.length) { for (const g of Sh.got.slice()) { const n = N(g.id); if (!n || !n.vis || clock > g.until) { if (n && n.act === 'sit_eat') n.act = g.act || 'sitg'; Sh.got.splice(Sh.got.indexOf(g), 1); } } } return r; };

// =================================================================== 장면
Sh.serve = (k, done) => { const ids = Sh.with(), f = FS.fireOf(), P = Game.P, W = Game.W(), name = Game.ITEMS[k].n; if (!ids.length || !f) { done(); return; }
  Sh.on = true; meshes = pieceOf(k); Sh.got = []; Sh.hold = true; const home = [P.x, P.z, P.face], shots = [], gy = (x, z) => W.heightAt(x, z);
  ids.slice(0, 3).forEach((id, i) => { const n = N(id); const g = { id, act: /^sit/.test(n.act || '') && n.act !== 'sit_eat' ? n.act : 'sitg', until: 1e9 }; let c = null; const t0 = () => { const a = n.face !== undefined ? n.face : Math.atan2(f.x - n.x, f.z - n.z); /* he comes to them from the side, not through the fire */
      let best = null; for (const s of [0.95, -0.95, 0.6, -0.6, 1.4, -1.4]) { const x = n.x + sin(a + s) * 0.88, z = n.z + cos(a + s) * 0.88; const q = (Game.solidAt && Game.solidAt(x, z, 0.2) ? 5 : 0) + (hyp(x - f.x, z - f.z) < 0.8 ? 4 : 0) + Math.abs(s) * 0.3; if (!best || q < best[0]) best = [q, x, z, a + s]; }
      const [, x, z, b] = best; P.x = x; P.z = z; P.y = gy(x, z); P.vx = P.vz = 0; P.face = b + Math.PI; if (P.rig) P.rig.cut = 1; P.emote = null; P.cpose = { k: 'shareGive', t: 0, dur: 0, hold: true, len: i ? 2.0 : 2.7 }; Sh.hold = true; n.face = a + Math.atan2(sin(b - a), cos(b - a)) * 0.55; n.act = 'shareTake'; n.st && (n.st.act = 'shareTake'); if (n.rig) n.rig.cut = 1;
      const mx = (x + n.x) / 2, mz = (z + n.z) / 2, dir = b; let bc = null; for (const s of [1.35, -1.35, 1.0, -1.0, 1.8, -1.8]) for (const d of [2.7, 2.2]) { const cx = mx + sin(dir + s) * d, cz = mz + cos(dir + s) * d, cy = gy(mx, mz) + 1.25, ok = Cine.clearAt([cx, cy, cz], [mx, cy - 0.35, mz]), fd = hyp(cx - f.x, cz - f.z), q = (ok ? 0 : 6) + (fd < 1 ? 3 : 0) + Math.abs(Math.abs(s) - 1.35); if (!bc || q < bc[0]) bc = [q, cx, cy, cz]; } c = { cam: bc.slice(1), look: [mx, gy(mx, mz) + 0.86, mz] }; };
    const D = i ? 2.0 : 2.7; shots.push({ fn: t0, cam: () => c ? c.cam : [P.x + 2, P.y + 1.4, P.z + 2], look: () => c ? c.look : [P.x, P.y + 0.9, P.z], fov: 0.72, dur: D, still: true, fadeIn: i ? 0.16 : 0.3, bars: true, each: (() => { let q = 0; return t => { const c1 = P.cpose; if (c1 && c1.k === 'shareGive') { c1.t = t; c1.dur = D; } n.act = q < 2 ? 'shareTake' : 'sit_eat'; if (!q && t > D * 0.55) { q = 1; Sh.hold = false; Sh.got.push(g); sfx('pickup', { vol: 0.5, pitch: 0.9 }); } if (q === 1 && t > D * 0.78) { q = 2; if (!FS.quiet(id) && G.Life && G.Life.bubble) G.Life.bubble(id, sayOf(n), 2.4); } }; })() }); });
  const end = () => { for (const id of ids) { let g = Sh.got.find(q => q.id === id); if (!g) { g = { id, act: 'sitg' }; Sh.got.push(g); } letEat(g, 26); const b = G.Bond && G.Bond.get && G.Bond.get(id); if (b && G.Bond.add) G.Bond.add(id, 5, '함께 나눈 음식'); } P.emote = null; P.cpose = null; P.x = home[0]; P.z = home[1]; P.face = home[2]; P.y = gy(P.x, P.z); if (P.rig) P.rig.cut = 1; Sh.hold = false; Sh.on = false; const s = Game.S(); s.flags.shared = (s.flags.shared | 0) + 1; G.Vitals && G.Vitals.mindGain && G.Vitals.mindGain(10); done();
    const nm = ids.map(id => N(id) && N(id).name).filter(Boolean); setTimeout(() => G.UI.toast(`${nm.slice(0, 2).join(' · ')}${nm.length > 2 ? ' 그리고 여럿과' : ' 곁에서'} ${name} 나눠 먹기 · 정신력 +10`), 400); };
  Cine.play(shots, end, { cut: true }); };
/* 먼저 나누어 주고, 그다음에 요셉도 제 몫을 먹어요 */
const p0 = SV.play; SV.play = function (k, done, opt) { if (Sh.want !== k || Sh.on) return p0.apply(this, arguments); Sh.want = null; if (!SV.can() || !Sh.with().length) return p0.apply(this, arguments); const me = this;
  try { Sh.serve(k, () => { let n = 0; const go = () => { if (SV.can()) { if (!p0.call(me, k, done, opt)) { Game.eat(k); done && done(); } return; } if (++n > 20) { Game.eat(k); done && done(); return; } setTimeout(go, 60); }; go(); }); return true; } catch (e) { console.warn('share', e); Sh.on = false; Sh.hold = false; Sh.got = []; Game.P.cpose = null; return p0.apply(this, arguments); } };
})(window.G);
