/* 약속의 길 — v32 첫걸음 (first.js)
   처음 켠 사람에게 단추 열두 개와 글 안내를 한꺼번에 내밀지 않아요. 단추는 그것이 필요한 순간에 하나씩 나타나고, 한 번 누를 때까지 부드럽게 빛나요.
   · 꿈속에서는 걷기뿐. 거둘 곡식 곁에 가면 행동 단추. 길을 떠나면 달리기, 막힌 것 앞에서 점프, 짐승이 나타나면 막기와 치기 …
   · 새로 시작한 이야기에만 적용돼요(이어 하던 저장은 그대로). 세겜에 닿으면 모두 나와 있어요. `?first=0` 이면 꺼져요. */
'use strict';
(function (G) {
const Game = G.Game, EP = G.EP && G.EP.joseph; if (!Game || !EP || /[?&]first=0\b/.test(location.search)) return;
const $ = id => document.getElementById(id), S = () => Game.S(), F = G.First = {}, hyp = Math.hypot;
const IDS = ['btnA', 'btnJump', 'btnRun', 'btnCrouch', 'btnLock', 'btnFocus', 'btnAtk', 'btnGuard', 'bagBtn', 'hotFoldBtn', 'handBtn', 'emoBtn', 'clock', 'silverPill', 'mapwrap', 'compass', 'tripBtn', 'starBtn'];
const PRESS = new Set(['btnA', 'btnJump', 'btnRun', 'btnCrouch', 'btnLock', 'btnFocus', 'btnAtk', 'btnGuard', 'bagBtn', 'handBtn', 'tripBtn']);
const css = document.createElement('style'); css.textContent = IDS.map(i => `body.first #${i}:not(.fOn)`).join(',') + `{display:none!important}
@keyframes fIn{0%{opacity:0;transform:scale(.6)}70%{opacity:1;transform:scale(1.08)}100%{opacity:1;transform:none}}
@keyframes fGlow{0%,100%{box-shadow:0 0 0 0 rgba(255,222,150,.0),0 0 14px rgba(255,214,130,.35)}50%{box-shadow:0 0 0 7px rgba(255,222,150,.22),0 0 26px rgba(255,214,130,.75)}}
body.first #dreamBtn{display:none!important}
.fNew{animation:fIn .5s ease-out,fGlow 1.5s ease-in-out .5s infinite!important}
#fThumb{position:absolute;left:50%;top:50%;width:44%;height:44%;margin:-22% 0 0 -22%;border-radius:50%;background:radial-gradient(circle,rgba(255,236,190,.85),rgba(255,226,160,.12) 70%);pointer-events:none;animation:fSlide 2.1s ease-in-out infinite;transition:opacity .5s}
@keyframes fSlide{0%{transform:none;opacity:0}18%{opacity:1}62%{transform:translateY(-62%);opacity:1}100%{transform:translateY(-62%);opacity:0}}
@media (prefers-reduced-motion:reduce){.fNew{animation:none!important;outline:3px solid rgba(255,222,150,.8)}#fThumb{animation:none;transform:translateY(-40%)}}`; document.head.appendChild(css);
let live = false, gap = 0, walked = 0, px = 0, pz = 0, sec = 0, rec = null, stepWas = '', stepWalk = 0, stepSec = 0, hitT = 0, thumb = null, glow = [];
const idx = s => { const o = Game.stepOrder(); return o.indexOf(s); };
function show(id, quiet) { if (rec.on[id]) return; rec.on[id] = 1; const e = $(id); if (!e) return; e.classList.add('fOn'); if (!quiet && PRESS.has(id)) { e.classList.add('fNew'); glow.push([id, 0]); gap = 2.2; G.Audio && G.Audio.sfx('click', { vol: 0.35, pitch: 1.5 }); } }
const calm = e => { e.classList.remove('fNew'); };
for (const id of PRESS) addEventListener('pointerdown', ev => { const e = $(id); if (e && e.contains(ev.target)) calm(e); }, true);
function end() { live = false; document.body.classList.remove('first'); for (const id of IDS) { const e = $(id); if (e) { e.classList.remove('fOn', 'fNew'); } } if (thumb) { thumb.remove(); thumb = null; } glow = []; }
function begin(s) { live = true; rec = s.flags.first; walked = rec.w || 0; px = Game.P.x; pz = Game.P.z; document.body.classList.add('first'); for (const id of IDS) { const e = $(id); if (e) e.classList.toggle('fOn', !!rec.on[id]); } }
const foe = r => { for (const a of G.Combat ? G.Combat.wild() : []) if (a.st !== 'dead' && a.st !== 'gone' && (a.angry || a.st === 'windup' || a.st === 'attack' || a.special === 'roadJackal') && hyp(a.x - Game.P.x, a.z - Game.P.z) < r) return true; return false; };
function rules(s, dt) { const P = Game.P, st = s.step, road = idx(st) >= idx('p_road'), one = id => { if (!rec.on[id] && gap <= 0) show(id); };
  const a = $('btnA'); if (a && !a.classList.contains('off')) one('btnA');
  if (foe(15)) { gap = 0; show('btnAtk'); show('btnGuard'); show('btnLock'); show('handBtn', true); }
  if (P.ride) { gap = 0; show('btnAtk'); show('btnRun'); } /* v55 how to get down is always there */
  { const t = G.Lock && G.Lock.target, k = G.Combat && G.Combat.armedK && G.Combat.armedK(), g = k && G.Combat.GEAR[k]; if (t && !t.K && t.st && t.st !== 'dead' && t.st !== 'gone' && g && g.kind === 'ranged') { gap = 0; show('btnAtk'); show('btnLock'); show('handBtn', true); } } /* v55 a beast in his sights: 「쏘기」 is there to press */
  if (st !== 'p_dream' && (st !== 'p_wake' || stepSec > 14)) { show('compass', true); if (st !== 'p_wake') show('mapwrap', true); }
  if (!road) return;
  show('clock', true); show('silverPill', true); one('bagBtn');
  if(st==='p_road' && Math.abs(P.x-181.1)<4.6 && Math.abs(P.z-84)<4)show('btnJump',true);
  if (stepWalk > 9) one('btnRun'); hitT = P.hit && P.spd < 1.2 && hyp(Game.INPUT.mx, Game.INPUT.my) > 0.5 ? hitT + dt : 0; if (hitT > 0.4 || stepWalk > 55) one('btnJump');
  const q = s.q && s.q.pr; if (stepWalk > 80 || q && q.rescue === 'search') one('btnFocus'); if (stepWalk > 105) one('tripBtn'); if (stepWalk > 130) one('btnCrouch');
  if (q && (q.rescue === 'learn' || /^(track|birds)$/.test(q.hunt || ''))) { gap = 0; show('btnAtk'); show('handBtn', true); show('btnLock', true); if (q.hunt) { show('btnCrouch'); show('btnFocus', true); } } /* v50 물매를 배울 때 */
  if (stepWalk > 150) { show('handBtn', true); show('btnAtk', true); show('btnGuard', true); show('btnLock', true); show('emoBtn', true); show('hotFoldBtn', true); show('starBtn', true); } }
function tick(dt) { const s = S(); if (!s || Game.mode !== 'play') { if (live) end(); return; }
  if (!s.flags.first && s.step === 'p_dream' && !s.flags.firstDone && !Game.SET.prDone /* v54 only for someone who has never finished the prologue */) s.flags.first = { on: {} };
  const want = !!s.flags.first && !s.flags.firstDone; if (want && idx(s.step) >= idx('p_shechem')) { s.flags.firstDone = 1; delete s.flags.first; end(); return; }
  if (!want) { if (live) end(); return; } if (!live || rec !== s.flags.first) begin(s);
  const P = Game.P, d = hyp(P.x - px, P.z - pz); px = P.x; pz = P.z; if (stepWas !== s.step) { stepWas = s.step; stepWalk = rec.k === s.step ? rec.w || 0 : 0; stepSec = 0; rec.k = s.step; } if (d < 2) { walked += d; stepWalk += d; } rec.w = +stepWalk.toFixed(1); gap -= dt;
  const free = !G.UI.busy() && !(G.Cine && G.Cine.on) && !Game.cineOn; if (!free) return; stepSec += dt;
  /* the first step of all: a thumb of light slides up the stick until he walks */
  if (!rec.walk) { if (d > 0.001) sec += d; if (sec > 1.4) { rec.walk = 1; if (thumb) { const t = thumb; thumb = null; t.style.opacity = 0; setTimeout(() => t.remove(), 500); } } else if (!thumb && stepSec > 0.8) { const k = $('stickL'); if (k) { thumb = document.createElement('i'); thumb.id = 'fThumb'; k.appendChild(thumb); } } }
  for (let i = glow.length - 1; i >= 0; i--) { glow[i][1] += dt; if (glow[i][1] > 9) { const e = $(glow[i][0]); if (e) calm(e); glow.splice(i, 1); } }
  rules(s, dt); }
/* the glowing button says it: no lines of instruction on a touch screen */
if (G.UI && G.UI.hint) { const h0 = G.UI.hint; G.UI.hint = function (t, k) { if (live && t && /^(move|items|run|dreamF)$/.test(k || '') && matchMedia('(pointer: coarse)').matches) return; return h0.apply(this, arguments); }; }
F.live = () => live;
const u0 = EP.update; EP.update = function (dt) { const r = u0 ? u0.apply(this, arguments) : undefined; try { tick(typeof dt === 'number' && dt < 1 ? dt : 1 / 60); } catch (e) { console.error('first', e); end(); } return r; };
F.tick = tick; F.end = end;
})(window.G);
