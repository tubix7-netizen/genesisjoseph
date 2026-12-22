/* 약속의 길 — v30 풍경 카메라 (rideshow.js · cart.js · ride.js 뒤)
   수레나 말의 「자동 이동」을 켜 두고 손을 떼고 있으면, 잠시 뒤 카메라가 길가 · 옆 · 앞 · 높은 곳으로 옮겨 다니며 가는 길을 영화처럼 보여 줘요.
   화면을 건드리거나 키를 누르면 바로 돌아와요. 싸움 · 대화 · 도착 때도 돌아와요. 끄기: ?rideshow=0 */
'use strict';
(function (G) {
const Game = G.Game, UI = G.UI; if (!Game || !UI || /[?&]rideshow=0\b/.test(location.search)) return;
const RS = G.RideShow = { on: false }, B = document.body; let idle = 0, k = -1, t = 0, dur = 0, bad = 0, cam = null, fixed = null, sd = 1, sx = 0, sy = 0, sz = 0;
const css = document.createElement('style'); css.textContent = `#rsBars{position:fixed;inset:0;pointer-events:none;z-index:7;opacity:0;transition:opacity .7s}#rsBars::before,#rsBars::after{content:'';position:absolute;left:0;right:0;height:9vh;background:#05070f}#rsBars::before{top:0}#rsBars::after{bottom:0}
body.rideShow #rsBars{opacity:1}#hud,#tags{transition:opacity .6s}body.rideShow :is(#hud,#tags,#prompt,#misMark,#popBox,#featCard,#exHud,#gains,#stam,#tgtBar,#btnFocus,#btnLock,#btnQuick,#aDrop,#starBtn,.cbtn,.hot,.stick,#hint){opacity:0!important}`; document.head.appendChild(css);
const bars = document.createElement('div'); bars.id = 'rsBars'; B.appendChild(bars);
const auto = () => { const s = Game.S(); return !!(s && ((s.q && s.q.riding && G.Cart && G.Cart.auto && G.Cart.auto()) || (Game.P.ride && G.Ride && G.Ride.H && G.Ride.H.auto))); };
const ok = () => Game.mode === 'play' && auto() && Game.P.spd > 1 && !UI.busy() && !Game.cineOn && !(G.Cine && G.Cine.on) && !(G.Combat && G.Combat.inCombat) && (!Game.cineCam || Game.cineCam === cam);
const left = () => { const g = Game.curTarget; return g ? Math.hypot(g.x - Game.P.x, g.z - Game.P.z) : 99; };
/* [name, seconds, camera (right, up, ahead of the hero), looks at (up, ahead), lens] · road: it stands by the wayside and lets him pass */
const SHOT = [['side', 7, [6.2, 1.7, 1.6], [1.3, 0.9], 0.78], ['road', 9, [3.6, 1.0, 17], [1.4, 0], 0.62], ['wide', 8, [7, 8.5, -15], [1, 7], 0.95], ['front', 6.5, [2.2, 1.2, 8.6], [1.4, 0], 0.7], ['road', 9, [-5, 2.6, 20], [1.4, 0], 0.55], ['back', 7, [-3.4, 1.5, -6.4], [1.5, 6], 0.85]];
const at = (s, f, r, a) => [s.x + Math.cos(f) * r + Math.sin(f) * a, s.z - Math.sin(f) * r + Math.cos(f) * a];
function put(first) { const P = Game.P, W = Game.W(), sh = SHOT[k], [r, u, a] = sh[2], f = P.face; let x, y, z; if (sh[0] === 'road') { if (!fixed) { const p = at(P, f, r * sd, a); fixed = [p[0], W.heightAt(p[0], p[1]) + u, p[1]]; } [x, y, z] = fixed; }
  else { const p = at(P, f, r * sd, a); x = p[0]; z = p[1]; y = Math.max(P.y + u, W.heightAt(x, z) + 0.7); } const q = at(P, f, 0, sh[3][1]), ly = P.y + sh[3][0] + (Game.S().q.riding ? 0.5 : 0.9);
  const e = first || sh[0] === 'road' ? 1 : 1 - Math.exp(-0.016 * 9); sx += (x - sx) * e; sy += (y - sy) * e; sz += (z - sz) * e; const s = W.sees(sx, sy, sz, P.x, P.y + 1.6, P.z) && !(W.water && sy < W.water.level + 0.4) && !Game.solidAt(sx, sz, 0.5);
  if (first && !s) return false; bad = s ? 0 : bad + 1; if (!cam) cam = {}; Object.assign(cam, { x: sx, y: sy, z: sz, lx: q[0], ly, lz: q[1], fov: sh[4] }); return true; }
function next() { for (let i = 0; i < SHOT.length * 2; i++) { k = (k + 1) % SHOT.length; if (i === SHOT.length) sd = -sd; fixed = null; if (put(true)) { t = 0; dur = SHOT[k][1]; bad = 0; return true; } } return false; }
function start() { sd = Math.random() < 0.5 ? 1 : -1; if (!next()) { idle = 0; return; } RS.on = true; Game.cineCam = cam; B.classList.add('rideShow'); }
RS.stop = function () { idle = 0; if (!RS.on) return; RS.on = false; B.classList.remove('rideShow'); if (Game.cineCam === cam) { Game.cineCam = null; Game.camBlend = { x: cam.x, y: cam.y, z: cam.z, lx: cam.lx, ly: cam.ly, lz: cam.lz, fov: cam.fov, t: 0, dur: 0.6 }; } cam = null; };
for (const e of ['pointerdown', 'keydown', 'wheel', 'touchstart']) addEventListener(e, () => RS.stop(), { capture: true, passive: true });
function tick(dt) { if (!ok() || left() < 24) { RS.stop(); return; } const IN = Game.INPUT; if (Math.abs(IN.mx) + Math.abs(IN.my) + Math.abs(IN.cx) + Math.abs(IN.cy) > 0.1) { RS.stop(); return; }
  if (!RS.on) { if ((idle += dt) > 5 && left() > 60) start(); return; } t += dt; put(); const P = Game.P, far = fixed && Math.hypot(fixed[0] - P.x, fixed[2] - P.z) > 24 && t > 3; if (t > dur || bad > 24 || far) { if (!next()) RS.stop(); } }
const f0 = UI.frame; UI.frame = function (dt) { const r = f0.apply(this, arguments); try { tick(Math.min(0.1, dt || 0.016)); } catch (e) { console.error('rideshow', e); RS.stop(); } return r; };
})(window.G);
