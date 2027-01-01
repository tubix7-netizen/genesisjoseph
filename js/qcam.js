/* 약속의 길 — 목표 쪽 돌아보기 (v16.6): with the light pillar gone, when a new objective arrives the camera turns once toward
   where it is (about 1.5 s), holds a moment, and gives control back. Moving the right stick or dragging cancels it. */
'use strict';
(function (G) {
const Game = G.Game, PI = Math.PI;
const Q = G.QCam = { pend: null, run: null, sinceFilm: 9 }, SOFT = !/[?&]feel=0\b/.test(location.search); /* v58u 장면이 막 끝났으면: 목표가 이미 화면 안이면 돌지 않고, 밖이면 한 박자 쉬고 천천히 돌아요 (장면 끝에 화면이 두 번 움직이지 않게) */
const chap = () => { const c = Game.step()?.ch; return G.Chapters?.head ? G.Chapters.head(c) : c; }; /* v54 (the chapter as it is shown: inside it the story runs on) */
const go0 = Game.go; Game.go = function (id, resume) { const old=Game.S()?.step && chap();
  const r=go0.apply(this,arguments);
  Q.run=null;
  Q.pend=!resume && old===chap() && Game.S().step===id?{step:id,t:0}:null;
  return r; };
if (G.Life && G.Life.accept) { const acc0 = G.Life.accept; G.Life.accept = function () { const r = acc0.apply(this, arguments); Q.pend = { step: Game.S().step, t: 0, side: true }; return r; }; }
Q.update = function (dt) { const S = Game.S(), P = Game.P, CAM = Game.CAM, IN = Game.INPUT; if (!S || Game.mode !== 'play') return;
  const quiet = !(G.Cine && G.Cine.on) && !G.UI.busy() && !Game.cineOn;
  Q.sinceFilm = quiet ? Math.min(9, Q.sinceFilm + dt) : (G.Cine && G.Cine.on) || Game.cineOn ? 0 : Q.sinceFilm;
  if(Q.pend && (Q.pend.step!==S.step||Math.hypot(IN.cx||0,IN.cy||0)>.16||Math.hypot(IN.mx||0,IN.my||0)>.36))Q.pend=null;
  if (Q.pend && quiet) { Q.pend.t += dt; const film = SOFT && Q.sinceFilm < 2.5 && !Q.pend.side; if (Q.pend.t > (film ? 1.3 : 0.6)) { const tg = Game.target && Game.target(); Q.pend = null;
      if (film && tg && Math.abs(G.angDiff(CAM.yaw, Math.atan2(P.x - tg.x, P.z - tg.z))) < 0.5) return; /* 이미 보여요 */
      if (tg && Math.hypot(tg.x-P.x,tg.z-P.z)>6 && Math.abs(G.angDiff(CAM.yaw,Math.atan2(P.x-tg.x,P.z-tg.z)))<1.16) { Q.run = { yaw0: CAM.yaw, want: Math.atan2(-(tg.x - P.x), -(tg.z - P.z)), t: 0, d: film ? 2 : 1.1 }; } } }
  const R = Q.run; if (!R) return; if (!quiet || Math.hypot(IN.cx || 0, IN.cy || 0) > 0.25) { Q.run = null; return; }
  R.t += dt; let df = R.want - R.yaw0; while (df > PI) df -= 2 * PI; while (df < -PI) df += 2 * PI;
  const D = R.d || 1.1, k = R.t < D ? (1 - Math.cos(Math.min(1, R.t / D) * PI)) / 2 : 1; CAM.yaw = R.yaw0 + df * k; if (R.t > D + 0.8) Q.run = null; };
})(window.G);
