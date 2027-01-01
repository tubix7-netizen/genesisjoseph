/* 약속의 길 — v33 이음새
   컷신 → 대화 → 다음 컷신 사이에 0.3~2초씩 게임 화면과 단추가 번쩍 보이고, 카메라가 멀리서 날아왔다.
   장면이 끝나면 마지막 화면을 잠깐 붙들고 있다가: 다음 장면이 오면 그 자리에서 영화처럼 컷으로 잇고, 오지 않으면
   가까울 때는 부드럽게, 멀 때는 짧게 어두워졌다가 게임으로 돌아온다. 스틱을 밀면 바로 풀린다. ?seam=0 이면 끈다. */
'use strict';
(function (G) {
const Game = G.Game, UI = G.UI, Cine = G.Cine; if (!Game || !UI || !Cine || /[?&]seam=0/.test(location.search)) return;
const Z = G.Seam = { holding: false, last: null, n: 0 }, B = document.body.classList, K = ['x', 'y', 'z', 'lx', 'ly', 'lz', 'fov'];
const css = document.createElement('style'); css.textContent = `#seamDip{position:fixed;inset:0;z-index:17;background:#000;opacity:0;pointer-events:none;transition:opacity .34s}#seamDip.on{opacity:1;transition:opacity .16s}
body.fBars #flm{background-size:100% calc(7vh + env(safe-area-inset-top)),100% calc(20.5vh + env(safe-area-inset-bottom))}@media (min-aspect-ratio:1/1){body.fBars #flm{background-size:100% calc(7vh + env(safe-area-inset-top)),100% 21vh}}`; document.head.insertBefore(css, document.head.querySelector('style')); const dip = document.createElement('div'); dip.id = 'seamDip'; document.body.appendChild(dip);
let tap = false; for (const ev of ['pointerdown', 'keydown']) addEventListener(ev, () => { if (Z.holding) tap = true; }, true); /* a touch gives the game back at once */
let was = false, t = 0, cam = null, dipT = -1, filmAt = -9, clock = 0;
const film = () => { const f = UI._bf || {}; return !!(Cine.on || Game.cineOn || Cine.hold || (UI.inDialog && UI.inDialog()) || f.narr || f.fade || (G.Opening && G.Opening.on)); };
const push = () => { const I = Game.INPUT; return I && Math.hypot(I.mx || 0, I.my || 0) > 0.35; };
const danger = () => { for (const a of G.Combat && G.Combat.wild ? G.Combat.wild() : []) if (a.angry && a.st !== 'dead' && a.st !== 'gone' && Math.hypot(a.x - Game.P.x, a.z - Game.P.z) < 16) return true; return false; };
Z.recent = () => clock - filmAt < 0.35 || Z.holding; // (a scene that follows another one starts with a cut)
function off(ease, CAM) { Z.holding = false; B.remove('seam'); if (!Cine.on) B.remove('cine'); if (ease && cam) { const d = Math.hypot(CAM.x - cam.x, CAM.y - cam.y, CAM.z - cam.z); const Vl = G.Veil, tn = Vl ? Vl.turn(cam, CAM) : 0; if (Vl && Vl.up() && Vl.dark) { Vl.dark = false; Vl.keep(); } /* v47 out of the dark straight into play */ else if (Vl && (d > 7 || tn > 0.9 || (Game.P.filmBare && G.Veil.held()))) { const q = {}; for (const k of K) { q[k] = CAM[k]; CAM[k] = cam[k]; } Vl.drop(); if (Vl.take()) Vl.show(0.5); for (const k of K) CAM[k] = q[k]; } else if (d > 7) { dipT = 0.17; dip.classList.add('on'); } else Game.camBlend = Object.assign({}, cam, { t: 0, dur: 0.55 + d * 0.05 }); } }
Z.cam = function (dt, CAM) { clock += dt; if (Game.mode !== 'play') { if (Z.holding) off(false, CAM); was = false; dip.classList.remove('on'); dipT = -1; return; }
  // A route through a doorway already cuts under an opaque fader.
  // Do not hold a second shot or add letterboxing when control comes back.
  if ((Z.crossing && UI._bf?.fade || B.contains('readingChapter')) && !Cine.on && !Game.cineOn) {
    if(Z.holding)off(false,CAM);
    was=false;B.remove('fBars');Game.camBlend=null;
    return;
  }
  const f = film(); if (Cine.on) Z.bars = !$bars(); else if (f) Z.bars = true; B.toggle('fBars', Z.holding ? Z.bars : Cine.on && Z.bars); /* v47 the same height as the film's own bars, and none after a film that had none */
  if (f) { filmAt = clock; if (Z.holding) { off(false, CAM); Z.n++; } if (dipT >= 0) { dipT = -1; dip.classList.remove('on'); } Game.camBlend = null; cam = cam || {}; for (const k of K) cam[k] = CAM[k]; was = true; return; }
  /* the film's last shot already is the picture of play (shot.home): the bars go and he walks on */
  if (was && Cine.landed && cam && cam.x !== undefined) { was = false; Cine.landed = 0; Z.holding = false; B.remove('seam', 'cine', 'fBars'); for (const k of K) CAM[k] = cam[k]; Game.camBlend = Object.assign({}, cam, { t: 0, dur: 0.45 }); return; }
  if (was) { was = false; if (cam && cam.x !== undefined && !push() && !danger() && !Game.P.riding) { Z.holding = true; Z.free = !!(G.Veil && G.Veil.up() && G.Veil.jump); t = 0; tap = false; Game.camBlend = null; Game.dlgW = 0; B.add('seam', 'cine'); B.toggle('fBars', Z.bars !== false); } }
  /* the story has put him (or somebody in sight) elsewhere at the end of the film: the last picture stays for a moment while the camera of play already waits at the new place, then one gives way to the other. Nobody is seen jumping through the old camera. */
  if (Z.holding && Z.free) { t += dt; const ending = Game.stepEnding && Game.stepEnding(), st = Game.S() && Game.S().step; if (st !== Z.step) { Z.step = st; Z.stepAt = clock; } if (t > (ending ? 1.4 : clock - Z.stepAt < 1 ? 0.45 : 0.2) || (t > 0.12 && (tap || push())) || danger() || !G.Veil.up()) { Z.free = false; off(false, CAM); } else G.Veil.keep(); return; }
  if (Z.holding) { t += dt; const st = Game.S() && Game.S().step; if (st !== Z.step) { Z.step = st; Z.stepAt = clock; } const lim = Game.stepEnding && Game.stepEnding() ? 2.6 : clock - Z.stepAt < 2 ? 1.5 : 0.75; /* (a new step often opens with a scene of its own) */ if (t > lim || (t > 0.12 && (tap || push())) || danger()) off(true, CAM); else { if (G.Veil && G.Veil.dark) G.Veil.keep(); /* it ended in the dark: stay there until the next scene or the game */ for (const k of K) CAM[k] = cam[k]; return; } }
  if (dipT >= 0) { dipT -= dt; if (dipT > 0) { for (const k of K) CAM[k] = cam[k]; } else { dipT = -1; dip.classList.remove('on'); Game.snapCam && setTimeout(() => { }, 0); } } };
/* a cutscene ends after this frame's camera was set: without this, one frame of play (camera and buttons) flashed at every cut */
Z.after = function (CAM) { if (Game.mode !== 'play' || !was || !cam || cam.x === undefined) return; for (const k of K) CAM[k] = cam[k]; if (!film()) Z.cam(0, CAM); };
const $bars = () => { const c = document.getElementById('cine'); return !c || c.classList.contains('nobars'); };
/* 어두워졌다 밝아질 때, 다음 장면을 어두운 동안 시작한다 (밝아진 뒤에 시작해서 게임 화면이 0.4초 보였다) */
let tok = 0; UI.fade = function (mid, after, options) { Z.crossing=!!options?.crossing; const me = ++tok, F = UI._bf, el = document.getElementById('fader'); F.fade = true; el.classList.add('on');
  setTimeout(() => { mid && mid(); setTimeout(() => { if (me === tok) {F.fade = false;Z.crossing=false;} after && after(); setTimeout(() => { if (me === tok) el.classList.remove('on'); }, 90); }, 200); }, 470); };
})(window.G);
