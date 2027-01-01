/* 약속의 길 — v31 불빛 (firelight.js · core.js의 uPt)
   모닥불 · 화덕 · 등불 · 손에 든 횃불이 밤이면 둘레의 땅과 벽과 사람을 따뜻하게 비춰요. 가까운 여덟(가벼운 기기는 넷)만 켜요.
   다른 파일은 G.Light.add(fn)로 등불을 보태요: fn(push) → push(x, y, z, 닿는 거리). 끄기: ?light=0 */
'use strict';
(function (G) {
const Game = G.Game, R = G.R; if (!Game || !R || /[?&]light=0\b/.test(location.search)) return;
const L = G.Light = { src: [] }, buf = new Float32Array(32), col = new Float32Array(3); L.add = f => { L.src.push(f); };
let list = [], T = 0, frameN = 0; const push = (x, y, z, r, kind, spots) => { list.push([x, y, z, r, kind | 0, undefined, spots]); }; /* v65 spots: small lit panes that belong to this light (the windows of a house) */ /* v64 kind: 0 a wood fire or torch · 1 an oil lamp (steadier, yellower) · 2 an oven or forge (deep orange) · 3 a cool light */
const colK = new Float32Array(24), live = new Map(), KIND = [[1.55, 0.8, 0.32], [0.98, 0.62, 0.29], [1.6, 0.6, 0.2], [0.5, 0.62, 0.9]], CAVE = [1.02, 0.68, 0.38];
/* v66 whose surroundings are lit: the hero's; while a film or a set lens looks elsewhere, the place it looks at */
const far = { x: 0, y: 0, z: 0 };
function spot(sc) { const P = Game.P, c = sc.cam, t = sc.target; if (!(Game.cineOn || Game.cineCam) || !c || !t) return P; const dx = t[0] - c[0], dy = t[1] - c[1], dz = t[2] - c[2], l = Math.hypot(dx, dy, dz) || 1, k = Math.min(l, 5) / l; far.x = c[0] + dx * k; far.y = c[1] + dy * k; far.z = c[2] + dz * k; if (Math.hypot(far.x - P.x, far.z - P.z) < 6) return P; if (Math.hypot(far.x - lx, far.z - lz) > 6) T = 0; lx = far.x; lz = far.z; return far; }
let lx = 0, lz = 0;
function collect(sc) {
  const special=Game.EP()?.lamps;
  if (special && Game.mode === 'play') {
    sc.pt=buf; sc.ptC=col; sc.ptN=0;
    special((x,y,z,r)=>{
      if(sc.ptN >= (Game.COARSE ? 4 : 8))return;
      const j=4*sc.ptN++;
      buf[j]=x;buf[j+1]=y;buf[j+2]=z;buf[j+3]=r;
    },col,sc.time);
    return;
  }
  const S = Game.S && Game.S(), E = Game.EP && Game.EP(), W = Game.W && Game.W(), n = sc.env ? sc.env.night || 0 : 0, dn = sc.env && sc.env.dark || 0; sc.ptN = 0; sc.ptK = null; if (G.Fire && sc === Game.scene) G.Fire.lamps = null; if (!S || !E || !W || !sc.env) return; const GF = G.GFX || {}, NEW = !!(GF.on && GF.lamp), under = !!((G.Caves && G.Caves.inside && G.Caves.inside()) || (G.Cave && G.Cave.inside && G.Cave.inside())), su = sc.env.sunCol, lum = su[0] * 0.3 + su[1] * 0.59 + su[2] * 0.11, dk = Math.max(0, Math.min(1, (0.72 - lum) / 0.36)),
    room = NEW ? 0.62 * Math.min(1, R.gfxRoom || 0) : 0, /* v64 under a roof the lamps burn by day too: the room is dim */
    k = Math.max(under ? 0.9 : 0, room, Math.min(1, Math.max(n, dn, dk * dk * (3 - 2 * dk)))); /* (dusk counts: the fire begins to colour things as the sun sinks) */ if (k < 0.06) { if (live.size) live.clear(); return; }
  if (G.Fire && NEW && sc === Game.scene) G.Fire.lamps = W._lamps || null;
  const C = Game.CAM, now = performance.now(), P = spot(sc); if (now - T > 250 || T === 0) { T = now; list.length = 0; for (const s of E.stations || []) { if (s.type !== 'fire' || s.noFlame || (s.on && !s.on(S, Game)) || Math.hypot(s.x - P.x, s.z - P.z) > 55) continue; push(s.x + (s.fdx || 0), (E.floor ? E.floor(s.x, s.z, S) || W.heightAt(s.x, s.z) : W.heightAt(s.x, s.z)) + (s.torchOnly ? 1.8 : s.oven ? 0.8 : 0.95), s.z + (s.fdz || 0), s.oven ? 6 : 11, s.oven ? 2 : 0); } for (const f of L.src) try { f(push); } catch (e) { console.error('light', e); } if (NEW && GF.flames && G.Fire && G.Fire.sites) { const fn = G.Fire.now(); for (const e of G.Fire.sites.values()) { if (fn - e[4] > 0.6 || e[3] < 0.12) continue; let near = 0; for (const q of list) { const dx = q[0] - e[0], dz = q[2] - e[2], dy = q[1] - e[1]; if (dx * dx + dz * dz < 4 && dy * dy < 9) { near = 1; break; } } if (!near) list.push([e[0], e[1] + 0.45 + 0.5 * e[3], e[2], 3 + 6 * e[3], 0]); } } /* v65 every flame that is drawn gives light: cooking fires, torches, the forge, the kiln, a burning field (whatever has no light of its own within two metres) */ if (NEW && W._lamps) for (const q of W._lamps) { const dx = q[0] - P.x, dz = q[2] - P.z; if (dx * dx + dz * dz < 1024 && Math.abs(q[1] - P.y) < 7) list.push(q); } /* the lamps, stands and braziers that stand in the world */ }
  const all = list.slice(); if (G.Chem && G.Chem.torchT > 0 && Game.P.rig && Game.hand && Game.hand() === 'torch') { const m = Game.P.rig.world[G.HBI.handR]; for (let i = all.length - 1; i >= 0; i--) { const q = all[i]; if (!q[4] && !q[5] && Math.hypot(q[0] - Game.P.x, q[2] - Game.P.z) < 1.3 && q[1] > Game.P.y + 0.9) all.splice(i, 1); } /* (its own flame, found among the fires, is not a second light) */ all.push(m ? [m[12], m[13] + 0.5, m[14], 9, 0, 'hand'] : [Game.P.x, Game.P.y + 2, Game.P.z, 9, 0, 'hand']); }
  if (!all.length && !live.size) return;
  const cx = P.x, cz = P.z; all.sort((a, b) => (a[0] - cx) * (a[0] - cx) + (a[2] - cz) * (a[2] - cz) - (b[0] - cx) * (b[0] - cx) - (b[2] - cz) * (b[2] - cz)); const M = Game.COARSE ? 4 : 8, N = Math.min(all.length, M), t = now / 1000;
  const kk = k * (G.Savor && G.Savor.on ? 0.62 : 1); /* v50 a face close to the fire was burnt out to white */ if (under) { col[0] = 1.02 * kk; col[1] = 0.68 * kk; col[2] = 0.38 * kk; } /* v50 softer on bare rock */ else { col[0] = 1.55 * kk; col[1] = 0.8 * kk; col[2] = 0.32 * kk; }
  if (!NEW) { for (let i = 0; i < N; i++) { const q = all[i], f = 1 + Math.sin(t * 7.3 + q[0]) * 0.035 + Math.sin(t * 17.1 + q[2] * 2) * 0.03; buf[i * 4] = q[0]; buf[i * 4 + 1] = q[1]; buf[i * 4 + 2] = q[2]; buf[i * 4 + 3] = q[3] * f; } sc.ptN = N; sc.pt = buf; sc.ptC = col; return; }
  /* v64 every flame its own colour; a light that joins or leaves the nearest few comes and goes over half a second instead of popping */
  const dt = Math.min(0.1, Math.max(0, (now - (collect.t || now)) / 1000)), step = collect.t && dt < 0.09 ? dt * 2 : 1; collect.t = now; frameN++;
  for (let i = 0; i < N; i++) { const q = all[i], key = q[5] || (Math.round(q[0] * 2) + ',' + Math.round(q[2] * 2) + ',' + Math.round(q[1])); let e = live.get(key); if (!e) live.set(key, e = { w: 0 }); e.q = q; e.f = frameN; e.w = Math.min(1, e.w + step); }
  let m = 0; for (const [key, e] of live) { if (e.f !== frameN) { e.w -= step; if (e.w <= 0) { live.delete(key); continue; } } if (m >= 8) continue;
    const q = e.q, c = under ? CAVE : KIND[q[4] || 0] || KIND[0], slow = q[4] === 1 ? 0.5 : 1, f = 1 + slow * (Math.sin(t * 2.1 + q[0]) * 0.035 + Math.sin(t * 6.7 + q[2] * 2) * 0.022), s = kk * e.w * f; /* a slow breath and a smaller quick one, never a blink; an oil lamp burns steadier */
    buf[m * 4] = q[0]; buf[m * 4 + 1] = q[1]; buf[m * 4 + 2] = q[2]; buf[m * 4 + 3] = q[3] * (q[4] === 1 ? 1.15 : 1.25); colK[m * 3] = c[0] * s; colK[m * 3 + 1] = c[1] * s; colK[m * 3 + 2] = c[2] * s;
    /* the glow one sees round the flame: one wide soft sprite among the fire's own */
    if (GF.halo > 0 && sc.fire && R.fireBuf && sc.fire.n < 318) { const d = R.fireBuf.data, o = sc.fire.n++ * 8, cd = sc.cam ? Math.hypot(q[0] - sc.cam[0], q[1] - sc.cam[1], q[2] - sc.cam[2]) : 8, nr = Math.max(0, Math.min(1, (cd - 2.2) / 3.5)), a = 0.105 * GF.halo * kk * e.w * f * nr * nr * (3 - 2 * nr); /* (none right before the lens: it would veil the whole picture) */ if (a > 0.004) { const pu = GF.haloFwd === 0 || !sc.cam ? 0 : Math.min(1.3, cd * 0.3) / cd; /* v66 (a little nearer to the lens than the flame: the wall or ground behind it no longer cuts the glow with a straight edge) */ d[o] = q[0] + (pu && (sc.cam[0] - q[0]) * pu); d[o + 1] = q[1] + (q[5] ? 0 : 0.1) + (pu && (sc.cam[1] - q[1]) * pu); d[o + 2] = q[2] + (pu && (sc.cam[2] - q[2]) * pu); d[o + 3] = 1; d[o + 4] = c[1] / c[0] * 0.92; d[o + 5] = c[2] / c[0] * 0.8; d[o + 6] = a; d[o + 7] = Math.min(3.4, q[3] * 0.3) * (1 - pu); } else sc.fire.n--; }
    if (q[6] && sc.fire && R.fireBuf) for (const w of q[6]) { if (sc.fire.n >= 318) break; const d = R.fireBuf.data, o = sc.fire.n++ * 8, a = Math.min(0.85, 1.5 * kk) * e.w * (0.94 + 0.06 * f); d[o] = w[0]; d[o + 1] = w[1]; d[o + 2] = w[2]; d[o + 3] = 1; d[o + 4] = 0.74; d[o + 5] = 0.36; d[o + 6] = a * 0.9; d[o + 7] = 0.6; } /* v65 the lit window itself */
    m++; }
  sc.ptN = m; sc.pt = buf; sc.ptC = col; sc.ptK = colK; }
const r0 = R.render; R.render = function (sc) { try { collect(sc); } catch (e) { sc.ptN = 0; if (!collect.err) { collect.err = 1; console.error("firelight", e); } } return r0.apply(this, arguments); };
if (G.Base) L.add(p => { const b = G.Base.cur(), W = Game.W(), S = Game.S(); if (!b || !b.when(S) || !G.Base.rec(b).up.lamp) return; for (const q of b.lamp) p(q[0], W.heightAt(q[0], q[1]) + 2.0, q[1], 6.5, 1); });
})(window.G);
