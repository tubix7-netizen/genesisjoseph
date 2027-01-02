/* 약속의 길 — v31 걸음 (stride.js)
   몸무게가 느껴지는 걸음: 오르막은 숨이 차게 느려지고 내리막은 발이 조금 빨라져요. 얕은 물은 다리를 붙잡아요.
   누군가와 같은 쪽으로 걸으면 저절로 걸음을 맞춰 나란히 걸어요(「달리기」를 누르면 바로 앞질러요). 끄기: ?stride=0 */
'use strict';
(function (G) {
const Game = G.Game, EP = G.EP && G.EP.joseph; if (!Game || !EP || /[?&]stride=0\b/.test(location.search)) return; const hyp = Math.hypot, cl = (v, a, b) => v < a ? a : v > b ? b : v; const Sd = G.Stride = { slope: 0, wade: 0, side: null, k: 0 };
let last = 0, tick = 0;
/* the one walking the same way, close by */
function beside(p, a) { let b = null, bd = 2.7; const N = Game.ENT.npcs; for (const id in N) { const n = N[id]; if (!n.vis || !n.near || n.d.animal || !n.walk || !(n.aspd > 0.7) || n.aspd > 3.6) continue; const dx = n.x - p.x, dz = n.z - p.z, d = hyp(dx, dz); if (d > bd) continue; if (Math.abs(G.angDiff(a, n.face)) > 0.75) continue; const ahead = dx * Math.sin(a) + dz * Math.cos(a); if (ahead < -1.1) continue; bd = d; b = n; } return b; }
const m0 = EP.speedMul; EP.speedMul = function (s, p, mag) { let r = m0 ? m0.apply(this, arguments) : 1; if (p.ride || (s.q && s.q.riding) || p.x > 1500) { Sd.slope = Sd.wade = 0; Sd.k = 0; return r; }
  const t = performance.now() / 1000, dt = cl(t - last, 0, 0.1); last = t; const W = Game.W(), e = 1 - Math.exp(-dt * 5), sp = hyp(p.vx, p.vz), a = sp > 0.4 ? Math.atan2(p.vx, p.vz) : p.face, sx = Math.sin(a), sz = Math.cos(a);
  if (p.swim || !p.grounded) Sd.slope += (0 - Sd.slope) * e; else { const h = (q) => { const y = W.heightAt(p.x + sx * q, p.z + sz * q); if (EP.floor) { const f = EP.floor(p.x + sx * q, p.z + sz * q, s); if (f !== null && f !== undefined && f > y - 0.3) return Math.max(f, y); } return y; }; const g = cl((h(0.8) - h(-0.8)) / 1.6, -0.6, 0.6); Sd.slope += (g - Sd.slope) * e; }
  const up = Sd.slope; if (up > 0.05) r *= Math.max(0.62, 1 - (up - 0.05) * (p.sprint ? 0.85 : 0.6)); else if (up < -0.08) r *= Math.min(1.1, 1 + (-up - 0.08) * 0.3);
  /* v61 how deep his own feet stand in the water that is there: not the bed of the Nile under a quay, a bridge, a boat or a far land (he walked at half speed on all of them) */
  const sea = EP.waterAt ? EP.waterAt(p.x, p.z, s) : null, wl = sea ? sea.level : G.Lands && G.Lands.overseas() ? -99 : W.water ? W.water.level : -99, dep = p.swim ? 0 : cl(wl - p.y, 0, 0.75); if (p.grounded || p.swim) Sd.wade += (dep - Sd.wade) * e; if (Sd.wade > 0.08) r *= 1 - 0.5 * (Sd.wade / 0.75);
  // Ease the ordinary walking pace. Keep the full stick range, timed pursuits,
  // combat and sprint speed. Companion matching uses the same reference speed.
  const calm = G.Motion && G.Motion.feel() === G.Motion.FEEL.calm;
  const walking = calm && !Game.cineOn && !p.sprint && !p.swim && !p.atk && !p.crouch && !p.staffGuard &&
    !(p.chaseT > 0) && s.step !== 'c2_flee' && !(s.q && s.q.flee) && !(G.Combat && G.Combat.inCombat) &&
    !(G.Extras && (G.Extras.herd && G.Extras.herd.on || G.Extras.hide && G.Extras.hide.on));
  const pace = walking ? 1 - (p.town ? 0.2 : 0.14) * cl(mag / 0.55, 0, 1) : 1;
  r *= pace;
  if ((tick -= dt) <= 0) { tick = 0.2; Sd.side = !p.sprint && mag > 0.35 && s.step !== 'c2_flee' && !(G.Combat && G.Combat.inCombat) ? beside(p, a) : null; }
  const n = Sd.side; if (n && (!n.walk || p.sprint)) Sd.side = null; Sd.k += ((Sd.side ? 1 : 0) - Sd.k) * (1 - Math.exp(-dt * 3)); if (Sd.side) { const ahead = (n.x - p.x) * sx + (n.z - p.z) * sz, full = (p.town ? 3 : 4.3) * pace; Sd.want = cl((n.aspd + cl(ahead - 0.1, -0.5, 1.2) * 0.8) / (full * Math.max(0.5, mag)), 0.35, 1); }
  if (Sd.k > 0.02 && Sd.want) r *= 1 + (Sd.want - 1) * Sd.k; return r; };
})(window.G);
