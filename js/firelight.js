/* 약속의 길 — v31 불빛 (firelight.js · core.js의 uPt)
   모닥불 · 화덕 · 등불 · 손에 든 횃불이 밤이면 둘레의 땅과 벽과 사람을 따뜻하게 비춰요. 가까운 여덟(가벼운 기기는 넷)만 켜요.
   다른 파일은 G.Light.add(fn)로 등불을 보태요: fn(push) → push(x, y, z, 닿는 거리). 끄기: ?light=0 */
'use strict';
(function (G) {
const Game = G.Game, R = G.R; if (!Game || !R || /[?&]light=0\b/.test(location.search)) return;
const L = G.Light = { src: [] }, buf = new Float32Array(32), col = new Float32Array(3); L.add = f => { L.src.push(f); };
let list = [], T = 0; const push = (x, y, z, r) => { list.push([x, y, z, r]); };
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
  const S = Game.S && Game.S(), E = Game.EP && Game.EP(), W = Game.W && Game.W(), n = sc.env ? sc.env.night || 0 : 0, dn = sc.env && sc.env.dark || 0; sc.ptN = 0; if (!S || !E || !W || !sc.env) return; const under = !!((G.Caves && G.Caves.inside && G.Caves.inside()) || (G.Cave && G.Cave.inside && G.Cave.inside())), su = sc.env.sunCol, lum = su[0] * 0.3 + su[1] * 0.59 + su[2] * 0.11, dk = Math.max(0, Math.min(1, (0.72 - lum) / 0.36)), k = Math.max(under ? 0.9 : 0, Math.min(1, Math.max(n, dn, dk * dk * (3 - 2 * dk)))); /* (dusk counts: the fire begins to colour things as the sun sinks) */ if (k < 0.06) return;
  const C = Game.CAM, P = Game.P, now = performance.now(); if (now - T > 250) { T = now; list.length = 0; for (const s of E.stations || []) { if (s.type !== 'fire' || s.noFlame || (s.on && !s.on(S, Game)) || Math.hypot(s.x - P.x, s.z - P.z) > 55) continue; push(s.x + (s.fdx || 0), (E.floor ? E.floor(s.x, s.z, S) || W.heightAt(s.x, s.z) : W.heightAt(s.x, s.z)) + (s.torchOnly ? 1.8 : s.oven ? 0.8 : 0.95), s.z + (s.fdz || 0), s.oven ? 6 : 11); } for (const f of L.src) try { f(push); } catch (e) { console.error('light', e); } }
  const all = list.slice(); if (G.Chem && G.Chem.torchT > 0 && P.rig && Game.hand && Game.hand() === 'torch') { const m = P.rig.world[G.HBI.handR]; all.push(m ? [m[12], m[13] + 0.5, m[14], 9] : [P.x, P.y + 2, P.z, 9]); } if (!all.length) return;
  const cx = P.x, cz = P.z; all.sort((a, b) => (a[0] - cx) * (a[0] - cx) + (a[2] - cz) * (a[2] - cz) - (b[0] - cx) * (b[0] - cx) - (b[2] - cz) * (b[2] - cz)); const N = Math.min(all.length, Game.COARSE ? 4 : 8), t = now / 1000; for (let i = 0; i < N; i++) { const q = all[i], f = 1 + Math.sin(t * 7.3 + q[0]) * 0.035 + Math.sin(t * 17.1 + q[2] * 2) * 0.03; buf[i * 4] = q[0]; buf[i * 4 + 1] = q[1]; buf[i * 4 + 2] = q[2]; buf[i * 4 + 3] = q[3] * f; }
  const kk = k * (G.Savor && G.Savor.on ? 0.62 : 1); /* v50 a face close to the fire was burnt out to white */ if (under) { col[0] = 1.02 * kk; col[1] = 0.68 * kk; col[2] = 0.38 * kk; } /* v50 softer on bare rock */ else { col[0] = 1.55 * kk; col[1] = 0.8 * kk; col[2] = 0.32 * kk; } sc.ptN = N; sc.pt = buf; sc.ptC = col; }
const r0 = R.render; R.render = function (sc) { try { collect(sc); } catch (e) { sc.ptN = 0; } return r0.apply(this, arguments); };
if (G.Base) L.add(p => { const b = G.Base.cur(), W = Game.W(), S = Game.S(); if (!b || !b.when(S) || !G.Base.rec(b).up.lamp) return; for (const q of b.lamp) p(q[0], W.heightAt(q[0], q[1]) + 2.0, q[1], 6.5); });
})(window.G);
