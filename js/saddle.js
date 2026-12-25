/* 약속의 길 — v55 안장 위에서 쏘기 (saddle.js · marksman.js · reins.js 다음)
   나귀 · 낙타 · 말을 탄 채로 물매와 활을 써요. 짐승은 가던 길을 그대로 가고, 요셉만 허리를 틀어 옆이나 뒤를 겨눠요.
   다리는 등을 조이고, 고삐는 안장 앞머리에 걸려 있다가 쏘고 나면 다시 손에 들려요. 빨리 달릴수록 숨은 덜 가라앉아요.   끄기: ?saddle=0 */
'use strict';
(function (G) {
const Game = G.Game, C = G.Combat, SL = G.Sling, M = G.Motion, Rd = G.Ride; if (!Game || !C || !SL || !M || !Rd || /[?&]saddle=0\b/.test(location.search)) return;
const P = Game.P, B = M._.B, wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), clamp = (v, a, b) => v < a ? a : v > b ? b : v, sst = M._.sst;
const Sa = G.Saddle = { a: 0, k: 0 }, T1 = G.m4();
const shot = () => P.atk && P.atk.g && P.atk.g.kind === 'ranged' ? P.atk : null;
Sa.on = () => !!P.ride && Game.mode === 'play' && !Game.cineOn && !!(SL.on || shot());
const mark = () => { const s = shot(), t = s && s.tg || G.Lock && G.Lock.target; return t && t.x !== undefined ? t : null; };
Sa.want = () => { if (SL.on || shot()) return true; const k = C.armedK && C.armedK(), g = k && C.GEAR[k], t = G.Lock && G.Lock.target; return !!(g && g.kind === 'ranged' && t && !t.K && t.st && t.st !== 'dead' && t.st !== 'gone'); };
/* which way the bow points; the saddle keeps its own way */
Sa.face = () => P.face + (Sa.k > 0.01 ? Sa.a : 0);
Sa.y = () => Rd.riderMatrix(T1)[13];
for (const k of ['start', 'update', 'release']) { const f = SL[k]; SL[k] = function () { if (!P.ride) return f.apply(this, arguments); const a = P.face, v = P.spd; if (k === 'update') P.spd = v * 0.32; const r = f.apply(this, arguments); P.face = a; P.spd = v; return r; }; }
{ const f = C.attack; C.attack = function () { if (!P.ride) return f.apply(this, arguments); const a = P.face, r = f.apply(this, arguments); P.face = a; P.lungeT = 0; return r; }; }

const LOW = ['pelvis', 'thighL', 'thighR', 'shinL', 'shinR', 'footL', 'footR'].map(n => B[n]).filter(i => i !== undefined), UPB = ['chest', 'head', 'uArmL', 'uArmR', 'fArmL', 'fArmR', 'handL', 'handR'].map(n => B[n]).filter(i => i !== undefined);
const sv = new Float32Array(LOW.length * 3), last = new Float32Array(UPB.length * 3), base = new Float32Array(UPB.length * 3), off = [0, 0, 0];
const grab = (r, L, o) => { L.forEach((b, i) => { o[i * 3] = r[b * 3]; o[i * 3 + 1] = r[b * 3 + 1]; o[i * 3 + 2] = r[b * 3 + 2]; }); }, back = (r, L, o) => { L.forEach((b, i) => { r[b * 3] = o[i * 3]; r[b * 3 + 1] = o[i * 3 + 1]; r[b * 3 + 2] = o[i * 3 + 2]; }); };
const d0 = M.drag; M.drag = function (rig, st, dt) { if (rig !== P.rig || !st.ride) { if (rig === P.rig) Sa.k = 0; return d0.apply(this, arguments); }
  const on = Sa.on() && (st.act === 'sling' || st.act === 'shoot') && M.POSES[st.act], h = Math.min(dt || 0.016, 0.05), R = rig.rot; Sa.k = clamp(Sa.k + (on ? h / 0.24 : -h / 0.4), 0, 1);
  if (!on) { if (Sa.k <= 0) { Sa.a = 0; return d0.apply(this, arguments); } grab(R, UPB, base); const e = sst(0, 1, Sa.k); for (let i = 0; i < last.length; i++) base[i] += (last[i] - base[i]) * e; d0.apply(this, arguments); back(R, UPB, base); return; }
  const t = mark(), want = t ? wrap(Math.atan2(t.x - P.x, t.z - P.z) - P.face) : Sa.a; /* once past straight behind he does not swing round through the front at once */ Sa.a += clamp(wrap(want - Sa.a), -h * 9, h * 9); Sa.a = wrap(Sa.a);
  grab(R, UPB, base); grab(R, LOW, sv); off[0] = rig.off[0]; off[1] = rig.off[1]; off[2] = rig.off[2]; const lean = R[B.pelvis * 3 + 1]; M.POSES[st.act](rig, st.actT || 0, st.t || 0, st); const hip = R[B.pelvis * 3 + 1]; back(R, LOW, sv); rig.off[0] = off[0]; rig.off[1] = off[1]; rig.off[2] = off[2];
  const ride = st.ride; st.ride = false; try { d0.apply(this, arguments); } finally { st.ride = ride; }
  /* the turn: a little in the hips, most in the back; the eyes stay on the mark */
  const ph = clamp(Sa.a * 0.22, -0.4, 0.4), cy = R[B.chest * 3 + 1] + hip, ch = clamp(cy + Sa.a - ph, -1.9, 1.9); R[B.pelvis * 3 + 1] = lean + ph; R[B.chest * 3 + 1] = ch; R[B.head * 3 + 1] = clamp(Sa.a - ph - ch, -1.15, 1.15); R[B.chest * 3] -= 0.05;
  grab(R, UPB, last); const e = sst(0, 1, Sa.k); if (e < 1) for (let i = 0; i < UPB.length; i++) for (let c = 0; c < 3; c++) R[UPB[i] * 3 + c] = base[i * 3 + c] + (last[i * 3 + c] - base[i * 3 + c]) * e; };
})(window.G);
