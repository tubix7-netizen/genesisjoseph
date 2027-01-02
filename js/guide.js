/* 약속의 길 — v54 길벗 (guide.js)
   처음 온 사람이 헤매지 않게 곁에서 알려 줘요.
   · 프롤로그를 처음 하는 동안에만: 할 일 · 지도 · 방향이 사라지지 않아요. 한 번에 하나씩, 해 보면 사라지는 안내가 나와요.
     한 번이라도 프롤로그를 마친 기기에서는 새로 시작해도 안내가 꺼져 있어요.
   · 길을 못 찾고 서성이면 빛바람이 갈 쪽으로 불어요(고스트처럼 바람이 길을 알려 줘요). 다 배운 뒤에는 화면 맨 위를 누르면 다시 불어요.
   · 물매 · 활을 손에 들고 있으면 「쏘기」 단추는 언제나 또렷하게 떠 있어요. 짐승이 덤비면 빈손이어도 「공격」이 뜨고, 누르면 무기를 꺼내 들어요.
   끄기: 설정 → 도움말 표시 → 끄기, 또는 ?guide=0 */
'use strict';
(function (G) {
const Game = G.Game, UI = G.UI; if (!Game || !UI || /[?&]guide=0\b/.test(location.search)) return;
const $ = id => document.getElementById(id), B = document.body.classList, S = () => Game.S(), hyp = Math.hypot, Gd = G.Guide = {}, touch = () => matchMedia('(pointer: coarse)').matches;
const css = document.createElement('style'); css.textContent = `
body.gdAtk:not(.busy):not(.cine):not(.regard):not(.photo) #controls #btnAtk:not([hidden]){opacity:1!important;pointer-events:auto!important}
body.gdEarly.st:not(.busy):not(.cine) #controls #btnA:not(.off),body.gdEarly.st:not(.busy):not(.cine) #controls #btnRun,body.gdEarly.st:not(.busy):not(.cine) #controls #btnJump{opacity:1!important;pointer-events:auto!important}`; document.head.appendChild(css);

// ------------------------------------------------------------------ 「쏘기」
const foeNear = r => { const P = Game.P; for (const a of G.Combat && G.Combat.wild ? G.Combat.wild() : []) if (a.st !== 'dead' && a.st !== 'gone' && (a.angry || a.st === 'windup' || a.st === 'attack') && hyp(a.x - P.x, a.z - P.z) < r) return true; return false; };
/* v61 the button does what is written on it first: 「내리기」 on the wagon and the horse, 「쓰다듬기」, 「짐칸」, 「문단속」. (Both hands are empty on the bench, so every press took up the staff,
   which may not be held up there and went away again: he could never get down.) In the saddle only a weapon may be held, not the staff. */
const said = () => !!(G.Cart && G.Cart.bCtx && G.Cart.bCtx()) || !!(G.Homes && G.Homes.lockCtx && G.Homes.lockCtx());
const canDraw = () => !said() && !(S().q && S().q.riding) && !(Game.P.ride && !G.Combat.hasWeapon()) && !(Game.handLock && Game.handLock()) && !Game.hand() && !(G.Phys && G.Phys.held) && !Game.P.carry && !!(G.Combat.hasWeapon() || Game.tool('staff'));
Gd.ranged = () => { const k = G.Combat && G.Combat.armedK && G.Combat.armedK(), g = k && G.Combat.GEAR[k]; return !!(g && g.kind === 'ranged'); };
if (G.Combat) { const a0 = G.Combat.attack; G.Combat.attack = function () { if (!G.Combat.armedK() && Game.mode === 'play' && !UI.busy() && !Game.cineOn && canDraw()) { Game.hold(G.Combat.hasWeapon() ? 'weapon' : 'staff'); UI.hud(); return; } return a0.apply(this, arguments); }; }
{ const h0 = UI.hud; UI.hud = function () { const r = h0.apply(this, arguments); try { const b = $('btnAtk'); if (b && b.hidden && S() && G.Combat && !G.Combat.armedK() && foeNear(16) && canDraw()) { b.hidden = false; $('btnAtkL').textContent = '공격'; } } catch (e) { } return r; }; }

// ------------------------------------------------------------------ 빛바람
let gust = null; Gd.gust = () => { const P = Game.P, t = Game.curTarget; if (gust || !t || t.x === undefined) return false; const d = hyp(t.x - P.x, t.z - P.z); if (d < 4) return false; gust = { t: 0, a: Math.atan2(t.x - P.x, t.z - P.z), x: P.x, z: P.z, L: Math.min(17, d - 1) }; G.Audio && G.Audio.sfx('whoosh', { vol: 0.22, pitch: 0.7 }); return true; };
function gustTick(dt) { const g = gust; if (!g) return; g.t += dt; const W = Game.W(), s = g.t * 7.5; if (s > g.L || !W || !G.FX) { gust = null; return; }
  for (let k = 0; k < 3; k++) { const u = s - k * 0.5; if (u < 0.6) continue; const w = Math.sin(u * 0.8 + k * 2.1) * 0.42, x = g.x + Math.sin(g.a) * u + Math.cos(g.a) * w, z = g.z + Math.cos(g.a) * u - Math.sin(g.a) * w; G.FX.burst(x, W.heightAt(x, z) + 0.75 + 0.3 * Math.sin(u * 1.1 + k), z, 1, { c: [1, 0.86, 0.46], sp: 0.16, up: 0.12, size: 0.085, a: 0.95, g: -0.05, life: 1.7, drag: 1 }); } }
addEventListener('pointerdown', e => { if (e.clientY < innerHeight * 0.2 && Game.mode === 'play' && !UI.busy() && !Game.cineOn) setTimeout(Gd.gust, 60); }, true);

// ------------------------------------------------------------------ 한 번에 하나씩
const idx = k => Game.stepOrder().indexOf(k), fOn = id => { const e = $(id); return !!e && e.offsetParent !== null; }, lab = () => $('btnAL').textContent;
const acted = () => Gd.pressed > 0; Gd.pressed = 0; $('btnA') && $('btnA').addEventListener('pointerdown', () => { Gd.pressed++; }, true); addEventListener('keydown', e => { if (e.code === 'KeyE') Gd.pressed++; }, true);
let jumped = 0; for (const id of ['btnJump']) $(id) && $(id).addEventListener('pointerdown', () => { jumped++; }, true); addEventListener('keydown', e => { if (e.code === 'Space') jumped++; }, true);
let walk = 0, turn = 0, yaw0 = null, cur = null;
/* { 언제, 무슨 말, 해냈나 } */
const TIPS = [
  { k: 'walk', when: () => true, t: () => touch() ? '왼쪽 아래 동그라미를 밀면 걸어요' : 'W A S D 로 걸어요', ic: 'move', ok: () => walk > 2.2 },
  { k: 'look', when: () => walk > 2.2, t: () => touch() ? '화면 오른쪽을 손가락으로 쓸면 둘러봐요' : '마우스로 끌면 둘러봐요', ic: 'move', ok: () => turn > 0.7 },
  { k: 'act', when: () => fOn('btnA') && !$('btnA').classList.contains('off') && lab(), t: () => touch() ? `노란 테의 「${lab().slice(0, 12)}」 단추를 눌러요` : `E 를 누르면 「${lab().slice(0, 12)}」`, ic: 'tap', ok: acted, live: 1 },
  { k: 'goal', when: s => s.step === 'p_wake', t: () => '왼쪽 위 글이 지금 할 일이에요 · 빛바람을 따라가요', ic: 'star', ok: () => false, max: 7, gust: 1 },
  { k: 'run', when: s => idx(s.step) >= idx('p_road') && idx(s.step) < idx('c1_pit') && fOn('btnRun'), t: () => touch() ? '「달리기」를 누르면 더 빨리 가요' : 'Shift 를 누르면 달려요', ic: 'move', ok: () => (Game.P.spd || 0) > 4.2 },
  { k: 'jump', when: s => idx(s.step) >= idx('p_road') && idx(s.step) < idx('c1_pit') && fOn('btnJump') && Game.P.hit, t: () => touch() ? '막히면 「점프」로 넘거나 기어올라요' : '막히면 Space 로 넘거나 기어올라요', ic: 'jump', ok: () => jumped > 0 },
  { k: 'map', when: s => idx(s.step) >= idx('p_road') && idx(s.step) < idx('c1_pit') && fOn('mapwrap'), t: () => '작은 지도를 누르면 큰 지도가 펼쳐져요', ic: 'star', ok: () => false, max: 7 } ];
let gap = 1.5, best = 1e9, idle = 0, tg = '';
function tips(s, dt) { const done = s.flags.gd = s.flags.gd || {}; if (Game.SET.help === 'off') return;
  const h = $('hint'), up = h && h.classList.contains('show');
  if (cur) { cur.t += dt; const T = cur.tip; if (T.ok(s) || cur.t > (T.max || 16) || !T.when(s)) { const did = T.ok(s) || cur.t > (T.max || 16); if (did) done[T.k] = 1; if (!up || $('hintT').textContent === cur.txt) UI.hint(null); cur = null; gap = did ? 1.1 : 0.4; return; }
    // One demonstration for the action, independent of the object under the thumb.
    if (!cur.raw) {
      cur.raw = T.t(s);
      done[T.k] = 1;
      if (!UI.hint(cur.raw, 'gd' + T.k, T.ic)) { cur = null; gap = .5; return; }
      cur.txt = $('hintT').textContent;
    } else if (!up || $('hintT').textContent !== cur.txt) { cur = null; gap = 1.6; }
    return; }
  if ((gap -= dt) > 0 || up || $('helpC') || G.Sling?.on || G.Combat && G.Combat.inCombat) return;
  for (const T of TIPS) { if (done[T.k]) continue; if (T.ok(s)) { done[T.k] = 1; continue; } if (!T.when(s)) { if (T.k === 'walk' || T.k === 'look') return; continue; } cur = { tip: T, t: 0, raw: '' }; if (T.k === 'act') Gd.pressed = 0; if (T.gust) Gd.gust(); return; } }
/* 다가가지 못하고 서성이면 */
function lost(s, dt, early) { const t = Game.curTarget, P = Game.P; if (!t || t.x === undefined) { idle = 0; return; } const k = s.step + '|' + Math.round(t.x / 6) + ',' + Math.round(t.z / 6), d = hyp(t.x - P.x, t.z - P.z);
  if (k !== tg) { tg = k; best = d; idle = early ? 6 : 0; return; } if (d < best - 2.5) { best = d; idle = Math.min(idle, 0) || 0; return; } if (d < 6 || P.ride || P.act || Game.hand() === 'weapon' && foeNear(20)) { idle = 0; return; }
  idle += dt; if (idle > (early ? 9 : 45)) { idle = 0; best = d; if (Gd.gust() && early && !cur && Game.SET.help !== 'off') UI.hint(`빛바람이 부는 쪽으로 · ${Math.round(d * 1.4)}걸음`, 'gdW', 'star'); } }
/* 프롤로그를 처음 하는 동안만. 이 기기에서 한 번이라도 보디발의 집에 닿은 적이 있으면 새로 시작해도 나오지 않아요 (설정에 적어 둬요) */
const inPr = s => !!s && Game.stepOrder().includes('c2_arrive') && idx(s.step) < idx('c2_arrive');
const know = () => { if (!Game.SET.prDone) { Game.SET.prDone = 1; Game.saveSettings(); } };
try { const old = Object.keys(G.EP.joseph.steps), pr = old.indexOf('c2_arrive'); for (const n of ['', '#2', '#3', '#4']) { const v = JSON.parse(localStorage.getItem('genesisSave_joseph' + n) || 'null'); if (v) { UI.importLessons(v.flags); if(old.indexOf(v.step) >= pr)know(); } } } catch (e) { }
Gd.early = s => !Game.SET.prDone && inPr(s);
{ const h0 = UI.hint; UI.hint = function (t, k) { if (t && Game.SET.prDone && Game.mode === 'play' && inPr(S()) && !/^slg/.test(k || '')) return; return h0.apply(this, arguments); }; const e0 = UI.help; if (e0) UI.help = function () { if (Game.SET.prDone && Game.mode === 'play' && inPr(S())) return false; return e0.apply(this, arguments); }; } /* 아는 분께는 말을 아껴요 (물매를 배우겠다고 고른 때만 빼고) */
function tick(dt) { const s = S(), on = Game.mode === 'play' && !!s; if (on && s.ep === 'joseph' && !inPr(s) && idx(s.step) >= 0) know(); const e = on && Gd.early(s); B.toggle('gdEarly', !!e); B.toggle('gdAtk', on && (Gd.ranged() || foeNear(16))); if (!on) { cur = null; gust = null; return; } gustTick(dt);
  if (e && G.Still) { G.Still.hud = Math.max(G.Still.hud, 1); G.Film && G.Film.wake && G.Film.wake(1); }
  if (UI.busy() || Game.cineOn || G.Cine && G.Cine.on) return; const P = Game.P; if (!P.ride) walk += Math.min(0.3, (P.spd || 0) * dt); const y = Game.CAM.yaw; if (yaw0 !== null) { const d = Math.abs(G.angDiff ? G.angDiff(y, yaw0) : y - yaw0); if (d < 0.6 && Game.INPUT && (P.spd || 0) < 9) turn += d; } yaw0 = y;
  if (e) tips(s, dt); if (e && Game.SET.help !== 'off') lost(s, dt, e); }
let last = performance.now(); (function loop(t) { const dt = Math.min(0.1, Math.max(0, (t - last) / 1000 || 0)); last = t; try { tick(dt); } catch (e) { if (!Gd.err) { Gd.err = 1; console.error('guide', e); } } requestAnimationFrame(loop); })(performance.now());
Gd.tick = tick; Gd.state = () => ({ cur: cur && cur.tip.k, walk, turn, gust: !!gust, idle });
})(window.G);
