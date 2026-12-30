/* 약속의 길 — v45 고삐 (reins.js)
   나귀 · 낙타 · 말을 타면 굴레의 고리에서 두 손까지 고삐가 이어져요. 줄은 목 옆으로 늘어지고 걸음에 맞춰 출렁이며, 손은 짐승의 고갯짓을 따라가요.
   방향을 틀면 안쪽 손이 줄을 벌려 당기고, 속도를 줄이면 두 손을 배 쪽으로 당겨 줄이 팽팽해지고, 달려 나갈 때는 손을 앞으로 내줘요.
   내리면 고삐는 안장 앞머리에 걸려 있어요. 길에서 만나는 나그네의 나귀와 낙타, 수레를 끄는 짐승도 같아요. 끄기: ?reins=0 */
'use strict';
(function (G) {
const Game = G.Game, R = G.R, Rd = G.Ride, HBI = G.HBI; if (!Game || !Rd || !G.AB || !G.BEAST_DEF || /[?&]reins=0\b/.test(location.search)) return;
const Rn = G.Reins = { turn: 0, pull: 0, go: 0 }, P = () => Game.P, S = () => Game.S(), PI = Math.PI, hyp = Math.hypot, lerp = (a, b, t) => a + (b - a) * t, clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const N = 7, NL = 6, BN = N * 2 + NL; /* knots of each side and of the loop that hangs between the hands: 20 bones, one draw call a mount */
const DEF = G.BEAST_DEF, LEA = 0x7a4a26, DARK = 0x5c3518, BRASS = 0xd8a848;
const BIND = {}; function bind(sp) { if (BIND[sp]) return BIND[sp]; const d = DEF[sp]; if (!d) return null; const b = {}; d.b.forEach((q, i) => { b[q[0]] = [i, q[2], q[3], q[4]]; }); const k = b.skull, u = [0, d.n[1] - k[2], d.n[2] - k[3]], l = hyp(...u), H = d.H, t = sp === 'camel' ? 0.66 : 0.6, w = { horse: 0.062, donkey: 0.07, camel: 0.05, cow: 0.085 }[sp] || 0.06;
  return BIND[sp] = { H, skull: k[0], head: b.head[0], bit: [w * H, k[2] + u[1] * t - u[2] / l * 0.03 * H, k[3] + u[2] * t + u[1] / l * 0.03 * H], poll: [0, k[2], k[3]], base: [0, b.head[2], b.head[3]], nr: { horse: 0.135, donkey: 0.13, camel: 0.09, cow: 0.16 }[sp] * H }; }
let mesh = null; function rope() { if (mesh) return mesh; const g = new G.GB(451), r = 0.0125, K = 6; /* every ring sits at z = its knot in the rest pose, so the knot's own matrix carries it */
  const tube = (n, b0) => { for (let i = 0; i < n - 1; i++) for (let k = 0; k < K; k++) { const a = k / K * PI * 2, e = (k + 1) / K * PI * 2, p = (q, z) => [Math.cos(q) * r, Math.sin(q) * r * 1.25, z], o = { bf: (x, y, z) => Math.round(z), c: k % 3 ? LEA : DARK, j: 0 }; g.tri(p(a, b0 + i), p(e, b0 + i), p(e, b0 + i + 1), o); g.tri(p(a, b0 + i), p(e, b0 + i + 1), p(a, b0 + i + 1), o); } };
  tube(N, 0); tube(N, N); tube(NL, N * 2); for (const b of [0, N]) g.sph(1, 9, 7, { at: [0, 0, b], s: [0.024, 0.024, 0.024], c: BRASS, b, j: 0 }); for (const b of [N - 1, N * 2 - 1]) g.sph(1, 7, 6, { at: [0, 0, b], s: [0.017, 0.017, 0.03], c: DARK, b, j: 0 });
  const m = R.meshIdx(g); m.bs = [0, 0, 0, 1e6]; return mesh = m; }
const app = (M, o, x, y, z, out) => { out[0] = M[o] * x + M[o + 4] * y + M[o + 8] * z + M[o + 12]; out[1] = M[o + 1] * x + M[o + 5] * y + M[o + 9] * z + M[o + 13]; out[2] = M[o + 2] * x + M[o + 6] * y + M[o + 10] * z + M[o + 14]; return out; };
/* a knot's matrix: its place, its z along the rope, minus where the ring sat in the rest pose */
function knot(B, i, p, a, b) { let x = b[0] - a[0], y = b[1] - a[1], z = b[2] - a[2], l = hyp(x, y, z) || 1; x /= l; y /= l; z /= l; let ux = -x * y, uy = 1 - y * y, uz = -z * y, m = hyp(ux, uy, uz); if (m < 0.05) { ux = 1 - x * x; uy = -x * y; uz = -x * z; m = hyp(ux, uy, uz) || 1; } ux /= m; uy /= m; uz /= m; const sx = uy * z - uz * y, sy = uz * x - ux * z, sz = ux * y - uy * x, o = i * 16;
  B[o] = sx; B[o + 1] = sy; B[o + 2] = sz; B[o + 3] = 0; B[o + 4] = ux; B[o + 5] = uy; B[o + 6] = uz; B[o + 7] = 0; B[o + 8] = x; B[o + 9] = y; B[o + 10] = z; B[o + 11] = 0; B[o + 12] = p[0] - x * i; B[o + 13] = p[1] - y * i; B[o + 14] = p[2] - z * i; B[o + 15] = 1; }
const V = () => [0, 0, 0], nb = V(), np = V(), PT = Array.from({ length: BN }, V);
const make = () => ({ bones: new Float32Array(BN * 16), A: [V(), V()], E: [V(), V()], sw: [0, 1, 2].map(() => ({ o: V(), v: V(), m: null })), sk: null, t: 0 });
/* the slack part of the rope lags behind its ends and swings back */
function swing(s, a, b, dt) { const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2]; if (!s.m || hyp(m[0] - s.m[0], m[2] - s.m[2]) > 1.2 || dt > 0.2) { s.m = m; s.o.fill(0); s.v.fill(0); s.pv = null; return; }
  if (dt > 1e-4) { const pv = s.pv || (s.pv = V()), h = Math.min(dt, 0.05) / 2; for (let k = 0; k < 3; k++) { const ve = (m[k] - s.m[k]) / dt, ac = clamp((ve - pv[k]) / dt, -22, 22); pv[k] += (ve - pv[k]) * 0.6; for (let i = 0; i < 2; i++) { s.v[k] += (-ac * 0.5 - 95 * s.o[k] - 6.5 * s.v[k]) * h; s.o[k] = clamp(s.o[k] + s.v[k] * h, -0.09, 0.09); } } s.m = m; } }
/* q: the rope, M: the animal's bones, sp, ends: two points in the world, f: which way the animal faces, slack 0..1 */
function lay(q, M, sp, ends, f, slack, loop, dt) { const b = bind(sp); if (!b) return false; const L = [Math.cos(f), -Math.sin(f)]; app(M, b.head * 16, 0, b.base[1], b.base[2], nb); app(M, b.skull * 16, 0, b.poll[1], b.poll[2], np); const dx = np[0] - nb[0], dy = np[1] - nb[1], dz = np[2] - nb[2], dd = dx * dx + dy * dy + dz * dz || 1;
  for (let s = 0; s < 2; s++) { const sg = s ? -1 : 1, A = app(M, b.skull * 16, b.bit[0] * sg, b.bit[1], b.bit[2], q.A[s]), E = ends[s], d = hyp(A[0] - E[0], A[1] - E[1], A[2] - E[2]), sag = d * lerp(0.035, 0.16, slack), w = q.sw[s]; swing(w, A, E, dt);
    for (let i = 0; i < N; i++) { const t = i / (N - 1), k = 4 * t * (1 - t), p = PT[s * N + i], bul = (.067+.059*slack) * k * sg; p[0] = lerp(A[0], E[0], t) + w.o[0] * k + L[0] * bul; p[1] = lerp(A[1], E[1], t) - sag * k + w.o[1] * k; p[2] = lerp(A[2], E[2], t) + w.o[2] * k + L[1] * bul;
      if (i > 0 && i < N - 1) { /* it lies on the neck, never in it */ const u = clamp(((p[0] - nb[0]) * dx + (p[1] - nb[1]) * dy + (p[2] - nb[2]) * dz) / dd, 0, 1), cx = nb[0] + dx * u, cy = nb[1] + dy * u, cz = nb[2] + dz * u, rr = b.nr * lerp(1.25, 0.8, u) + 0.012; let ex = p[0] - cx, ey = p[1] - cy, ez = p[2] - cz; const side = ex * L[0] + ez * L[1]; let e = hyp(ex, ey, ez); if (e < rr) { if (side * sg < 0.03) { ex += L[0] * (0.05 * sg - side); ez += L[1] * (0.05 * sg - side); e = hyp(ex, ey, ez) || 1; } p[0] = cx + ex / e * rr; p[1] = cy + ey / e * rr; p[2] = cz + ez / e * rr; } } }
    for (let i = 0; i < N; i++) knot(q.bones, s * N + i, PT[s * N + i], PT[s * N + Math.max(0, i - 1)], PT[s * N + Math.min(N - 1, i + 1)]); }
  { const a = ends[0], e = ends[1], w = q.sw[2]; swing(w, a, e, dt); for (let i = 0; i < NL; i++) { const t = i / (NL - 1), k = 4 * t * (1 - t), p = PT[N * 2 + i]; p[0] = lerp(a[0], e[0], t) + (w.o[0] + Math.sin(f) * 0.05) * k * loop; p[1] = lerp(a[1], e[1], t) - 0.13 * k * loop + w.o[1] * k; p[2] = lerp(a[2], e[2], t) + (w.o[2] + Math.cos(f) * 0.05) * k * loop; }
    for (let i = 0; i < NL; i++) knot(q.bones, N * 2 + i, PT[N * 2 + i], PT[N * 2 + Math.max(0, i - 1)], PT[N * 2 + Math.min(NL - 1, i + 1)]); }
  return true; }
function push(list, q, x, y, z, d) { const sk = q.sk || (q.sk = { mesh: rope(), bones: q.bones, bs: [0, 0, 0, 3] }); sk.mesh = rope(); sk.outline = d < 14; sk.bs[0] = x; sk.bs[1] = y + 1; sk.bs[2] = z; list.push(sk); }
/* the fist closes a little below the wrist */
const fist = (rig, left, out) => app(rig.world[left ? HBI.handL : HBI.handR], 0, 0, -0.062, 0.026, out);
const hooks = (r, sp, q) => { const M = r.rig.bones, b = bind(sp), y = Rd.spec(r.m || { sp }).seatY+.028,z=.102*b.H;
  app(M,0,.076*b.H,y,z,q.E[0]);app(M,0,-.076*b.H,y,z,q.E[1]); };
let last = 0; const near = (x, z) => hyp(x - Game.CAM.x, z - Game.CAM.z);
const sk0 = Rd.skinned; Rd.skinned = function (list) { const n0 = performance.now() / 1000, dt = Math.min(0.25, n0 - last); last = n0; sk0.apply(this, arguments); try { draw(list, dt); } catch (e) { if (!Rn.err) { Rn.err = 1; console.error('reins', e); } } };
function draw(list, dt) { const p = P();
  for (const r of Rd.list) { if (!r.vis || !r.mesh || r.mesh.wait) continue; const d = near(r.x, r.z); if (d > 34 || d < 0.6) continue; const q = r.rein || (r.rein = make()), on = r === p.ride && Game.mode === 'play' && !(G.Saddle && G.Saddle.k > 0.4); let k = 0;
    if(p.board&&p.board.animal===r.m.id){
      hooks(r,r.m.sp,q);
      const a=clamp(((p.board.pose||0)-.488)*2.46,0,1),w=a*a*(3-2*a);
      const end=q.grasp||(q.grasp=[0,0,0]);
      for(let j=0;j<2;j++){
        fist(p.rig,!j,end);
        for(let i=0;i<3;i++)q.E[j][i]+=(end[i]-q.E[j][i])*w;
      }
      k=.55+w*.07;
    }
    else if (on) { fist(p.rig, true, q.E[0]); fist(p.rig, false, q.E[1]); k = clamp(0.62 - Rn.pull * 0.6 - Math.abs(Rn.turn) * 0.22, 0, 1); } else { hooks(r, r.m.sp, q); k = .27; }
    if (lay(q, r.rig.bones, r.m.sp, q.E, r.face, k, on ? 1 : 0.35, dt)) push(list, q, r.x, r.y, r.z, d); }
  for (const [id, m] of Rd.npcM) { const n = Game.ENT.npcs[id]; if (!n || !n.vis || !n.near || !m.sit || m.mesh.wait) continue; const d = near(n.x, n.z); if (d > 26) continue; const q = m.rein || (m.rein = make()); fist(n.rig, true, q.E[0]); fist(n.rig, false, q.E[1]); if (lay(q, m.rig.bones, m.sp, q.E, n.face, 0.6, 1, dt)) push(list, q, n.x, n.y - n.seatY, n.z, d); }
  team(list, dt); }
/* the pair before the wagon: found among what the episode has just drawn */
const TEAM = [make(), make()];
function team(list, dt) { const s = S(), C = G.Cart; if (!s || !s.q || !s.q.chariotOk || !C || !C.beast) return; const ride = s.q.riding, p = P(), at = ride ? p : s.q.cartAt; if (!at) return; const d = near(at.x, at.z); if (d > 34) return; const bk = C.beast(), want = bk === 'horse' ? Game.animalMesh('horse', 'plain', { royal: 1 }) : Game.animalMesh(bk, 'plain'); if (!want || want.wait) return;
  const f = ride ? p.face : at.f, sn = Math.sin(f), cs = Math.cos(f); let i = 0; for (let j = 0, n = list.length; j < n && i < 2; j++) { const k = list[j]; if (k.mesh !== want) continue; const b = bind(bk); if (!b) return; app(k.bones, 0, 0, 0, 0, nb); if (hyp(nb[0] - at.x, nb[2] - at.z) > 5) continue; const q = TEAM[i++];
    if (ride) { fist(p.rig, true, q.E[0]); fist(p.rig, false, q.E[1]); } else { const y = Game.W().heightAt(at.x, at.z) + 1.42; for (let h = 0; h < 2; h++) { const x = h ? -0.16 : 0.16; q.E[h][0] = at.x + cs * x + sn * 0.32; q.E[h][1] = y; q.E[h][2] = at.z - sn * x + cs * 0.32;
        const board=p.board;
        if(board&&!board.animal&&board.w>=1){
          const phase=clamp(((board.pose||0)-(h?.782:.834))/.156,0,1);
          if(phase>0){
            const dst=q.grasp||(q.grasp=[0,0,0]);
            fist(p.rig,!h,dst);
            const k=phase*phase*(3-2*phase);
            for(let a=0;a<3;a++)q.E[h][a]+=(dst[a]-q.E[h][a])*k;
          }
        }
      } }
    if (lay(q, k.bones, bk, q.E, f, ride ? clamp(0.32 - (C.pulling && C.pulling() ? 0.3 : 0), 0, 1) : 0.4, i === 1 && ride ? 0.8 : 0, dt)) push(list, q, at.x, Game.W().heightAt(at.x, at.z), at.z, d); } }

// =================================================================== 손: 고갯짓을 따라가고, 틀고, 당기고, 내주고
let fc = null, sp0 = 0; const up0 = Rd.update; Rd.update = function (dt) { const o = up0.apply(this, arguments), r = P().ride; if (!r || !(dt > 0)) { fc = null; Rn.turn = Rn.pull = Rn.go = 0; return o; }
  if (fc === null) { fc = r.face; sp0 = r.sp; } const w = Math.atan2(Math.sin(r.face - fc), Math.cos(r.face - fc)) / dt, a = (r.sp - sp0) / dt; fc = r.face; sp0 = r.sp; const e = Math.min(1, dt * 7); Rn.turn += (clamp(w / 1.9, -1, 1) - Rn.turn) * e; const k = Math.min(1, dt * (a < 0 ? 9 : 4)); Rn.pull += (clamp((-a - 1.2) / 6, 0, 1) - Rn.pull) * k; Rn.go += (clamp((a - 1) / 6, 0, 1) - Rn.go) * Math.min(1, dt * 8); return o; };
/* js/models.js calls this for the arms of whoever holds the reins; A 0..1 how fast, ph the stride */
Rn.pose = function (rig, B, st, t, A) { const me = rig === P().rig, T = me ? Rn.turn : 0, U = me ? Rn.pull : 0, F = me ? Rn.go : 0, ph = (st.ridePh || 0) * 2, nod = Math.cos(ph) * (0.03 + 0.1 * A), hb = Math.sin(ph) * 0.05 * A, br = Math.sin(t * 1.7) * 0.012, tl = Math.max(0, T), tr = Math.max(0, -T);
  /* elbows by the ribs, fists low before the belly, thumbs up; the inside hand opens, the outside one follows the neck */
  rig.set(B.uArmL, -0.5 + nod + br + 0.34 * U - 0.42 * F - 0.3 * A * 0.5 + 0.2 * tl - 0.16 * tr, 0.1, 0.1 + 0.34 * tl - 0.1 * tr); rig.set(B.uArmR, -0.5 + nod + br + 0.34 * U - 0.42 * F - 0.3 * A * 0.5 + 0.2 * tr - 0.16 * tl, -0.1, -0.1 - 0.34 * tr + 0.1 * tl);
  rig.set(B.fArmL, -0.98 - nod * 0.8 - hb - 0.5 * U + 0.36 * F + 0.1 * tl, -0.36 + 0.5 * tl, 0); rig.set(B.fArmR, -0.98 - nod * 0.8 - hb - 0.5 * U + 0.36 * F + 0.1 * tr, 0.36 - 0.5 * tr, 0);
  return { lean: T * (0.05 + 0.1 * A), back: U * 0.2 - F * 0.14, look: T * 0.22 }; };
})(window.G);
