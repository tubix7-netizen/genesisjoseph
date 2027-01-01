/* 약속의 길 — v47 겹쳐 넘기기 (영화의 디졸브)
   컷신의 앞과 뒤에서 화면이 한순간 튀었다: 사람들이 한 프레임 만에 자리를 옮기고, 손의 지팡이가 사라지고, 화면이 갑자기 검어지거나 카메라가 몸을 뚫고 돌아왔다.
   그런 순간에는 바뀌기 바로 앞의 화면을 한 장 잡아 두고, 새 화면이 그 아래에서 자리를 잡은 뒤에 스르르 걷는다. ?veil=0 이면 끈다. */
'use strict';
(function (G) {
const Game = G.Game, V = G.Veil = { o: 0, n: 0, log: null }; const OFF = /[?&]veil=0/.test(location.search), $ = id => document.getElementById(id);
const el = document.createElement('canvas'); el.id = 'veil'; el.hidden = true; const cx = el.getContext('2d', { alpha: false });
const css = document.createElement('style'); css.textContent = `#veil{position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:0}#cine>#veil{position:absolute;z-index:1}
#hud,#controls,#tags,#prompt,#stam,#tgtBar,#compass{transition:opacity .35s ease .05s,visibility 0s}body.cine #hud,body.cine #controls,body.cine #tags,body.cine #prompt,body.cine #stam,body.cine #tgtBar{opacity:0;transition:opacity .2s,visibility 0s .2s}`; document.head.appendChild(css);
const view = $('view'); view.after(el);
let t = 0, dur = 0.45, wait = 0, frames = 0;
const hidden = () => { const f = $('fader'), b = $('dreamBloom'); return !!((G.UI._bf && G.UI._bf.fade) || (f && f.classList.contains('on')) || (b && b.classList.contains('on'))); }; // something already covers the picture
const place = film => { const c = $('cine'); if (film && c) { if (el.parentNode !== c) $('cineFade').after(el); } else if (el.previousElementSibling !== view) view.after(el); };
/* hold the picture as it is now (called before anything has changed) */
V.take = function (black) { if (OFF || Game.mode !== 'play' || hidden()) { V.drop(); return false; } if (V.o > 0.6 && (!black || V.solid)) return true; // (the one already up still hides the change)
  // finish() can synchronously open another film. Reuse its outgoing
  // frame, even when that frame is pure black. The actors underneath may
  // have moved to a new set already.
  if (V.ready && (!black || V.solid)) return true;
  V.solid=!!black;
  if (black) { el.width = el.height = 2; cx.fillStyle = '#000'; cx.fillRect(0, 0, 2, 2); } else { try { if(!Game.replayFrame()){V.drop();return false;} const k = Math.min(1, (Game.COARSE ? 1100 : 1600) / Math.max(view.width, view.height)) /* 폰에서는 작은 종이에: 곧 걷힐 한 장이라 표가 나지 않고, 옮겨 그리는 시간이 절반 */, w = Math.max(1, Math.round(view.width * k)), h = Math.max(1, Math.round(view.height * k)); if (el.width !== w || el.height !== h) { el.width = w; el.height = h; } cx.drawImage(view, 0, 0, w, h); } catch (e) { console.error('veil', e); V.drop(); return false; } }
  V.o = 0; V.ready = true; return true; };
/* lay it over the new picture and let it go: sec, and film = inside the film layer (under its bars and words, over its black) */
V.show = function (sec, film) { if (!V.ready && !(V.o > 0)) return; V.ready = false; V.gd = null; V.o = 1; t = 0; frames = 0; dur = sec || 0.45; place(film); el.style.opacity = 1; el.hidden = false; V.n++; };
V.drop = function () { V.ready = V.dark = V.solid = V.jump = false; V.gd = null; V.o = 0; el.hidden = true; };
V.keep = () => { if (V.o > 0) { t = 0; V.o = 1; el.style.opacity = 1; } }; // (still waiting for what comes next)
V.up = () => V.o > 0;
V.tick = function (dt) { if (V.gd && settle()) return; if (!(V.o > 0)) return; if (hidden()) { V.drop(); return; } { const c = $('cine'); if (el.parentNode === c && c.hidden) place(false); }
  if (++frames < 3) return; /* the first frames of a new scene are the heavy ones */ t += dt; const u = Math.min(1, t / dur); V.o = 1 - u * u * (3 - 2 * u); el.style.opacity = V.o; if (u >= 1) V.drop(); };
/* where everyone in sight stands, to know whether the change would show as a jump */
V.stand = function () { const P = Game.P, S = Game.S(), C = Game.CAM, m = { h: [P.x, P.y, P.z, P.face], k: [S.hand, P.carry, P.holdProp, S.outfit, !!P.ride].join(), t: S.time, n: {} }; for (const id in Game.ENT.npcs) { const n = Game.ENT.npcs[id]; if (n.near && Math.hypot(n.x - C.x, n.z - C.z) < 26) m.n[id] = [n.x, n.z, n.vis !== false]; } return m; };
V.moved = function (a) { const P = Game.P, S = Game.S(); if (Math.hypot(P.x - a.h[0], P.y - a.h[1], P.z - a.h[2]) > 0.12 || Math.abs(Math.atan2(Math.sin(P.face - a.h[3]), Math.cos(P.face - a.h[3]))) > 0.35 || [S.hand, P.carry, P.holdProp, S.outfit, !!P.ride].join() !== a.k || Math.abs(S.time - a.t) > 0.05) return true;
  for (const id in a.n) { const n = Game.ENT.npcs[id], q = a.n[id]; if (!n || Math.hypot(n.x - q[0], n.z - q[1]) > 0.15 || (n.vis !== false) !== q[2]) return true; } const C = Game.CAM; for (const id in Game.ENT.npcs) { const n = Game.ENT.npcs[id]; if (n.near && n.vis !== false && !a.n[id] && Math.hypot(n.x - C.x, n.z - C.z) < 20) return true; } return false; };
/* 이야기 단계가 바뀌거나 이야기가 요셉을 다른 자리로 옮길 때: 사람들이 눈앞에서 한순간에 나타나거나 자리를 바꾸었다.
   바뀌기 바로 앞의 화면을 잡아 두고(guard), 사람들이 새 자리에 선 다음 프레임에 정말 달라졌는지 보고(settle), 달라졌을 때만 스르르 넘긴다. */
V.guard = function () { if (OFF || V.gd || V.o > 0 || V.ready || Game.mode !== 'play' || Game.cineOn || !Game.S() || (G.Cine && (G.Cine.on || G.Cine.hold)) || (G.Opening && G.Opening.on) || hidden() || Game.P.board) return; const a = V.stand(); if (V.take()) V.gd = a; };
const inView = (x, y, z) => { const q = G.Cine && G.Cine.ndc && G.Cine.ndc(Game.CAM, [x, y + 1, z]); return !!q && Math.abs(q[0]) < 1.1 && Math.abs(q[1]) < 1.2; };
V.jumped = function (a) { const P = Game.P; if (Math.hypot(P.x - a.h[0], P.z - a.h[2]) > 0.6 || Math.abs(Math.atan2(Math.sin(P.face - a.h[3]), Math.cos(P.face - a.h[3]))) > 1.1) return true; const C = Game.CAM;
  for (const id in Game.ENT.npcs) { const n = Game.ENT.npcs[id], q = a.n[id], on = n.vis !== false && n.near; if (!q) { if (on && Math.hypot(n.x - C.x, n.z - C.z) < 22 && inView(n.x, n.y, n.z)) return true; continue; } if (on !== q[2] ? inView(q[0], n.y, q[1]) || inView(n.x, n.y, n.z) : on && Math.hypot(n.x - q[0], n.z - q[1]) > 0.6 && (inView(q[0], n.y, q[1]) || inView(n.x, n.y, n.z))) return true; } return false; };
function settle() { const a = V.gd; if ((G.Cine && G.Cine.on) || Game.cineOn || hidden()) { V.gd = null; if (hidden()) V.drop(); return false; }
  if (!a.n1) { a.n1 = 1; V.ready = false; V.o = 1; t = 0; frames = 0; place(false); el.style.opacity = 1; el.hidden = false; return true; } /* (this very frame: nobody has taken his new place yet) */
  if (V.jumped(a)) V.show(0.5); else V.drop(); return true; }
V.held = () => !!(Game.S().hand || Game.P.carry || (G.Combat && G.Combat.heldProp && G.Combat.heldProp()));
/* the angle between two looks: a camera that has to turn round never glides (it went through people's heads) */
V.turn = (a, b) => { const v = q => { const x = q.lx - q.x, y = q.ly - q.y, z = q.lz - q.z, l = Math.hypot(x, y, z) || 1; return [x / l, y / l, z / l]; }, p = v(a), q = v(b); return Math.acos(Math.max(-1, Math.min(1, p[0] * q[0] + p[1] * q[1] + p[2] * q[2]))); };
})(window.G);
