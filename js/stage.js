/* 약속의 길 — v29 무대: 화면을 비워 이야기와 풍경이 보이게 (ui.js · pop.js · pace.js 뒤)
   · 알림 한 줄기: 토스트 · 카드 · 도움말이 저마다 다른 자리에 겹쳐 뜨지 않고, 목표 상자와 지도 아래 한 자리에 차례로 떠요.
   · 목표 상자: 새 목표가 생기면 또렷하게 떴다가, 몇 초 뒤 한 줄 글씨로 작아져요. 누르면 다시 펴지고, 한 번 더 누르면 일지가 열려요.
   · 체력 · 기력 · 정신력: 가득 차 있으면 숨고, 줄거나 싸울 때만 나타나요.
   · 시각 · 은 · 왼쪽 단추: 걷는 동안 옅어졌다가 멈추면 돌아와요(UI.quietPad()일 때만, 1장부터는 늘 또렷해요).
   · 새 장소: 상자 대신 땅 이름이 풍경 위에 크게 떠올랐다 사라져요.
   ?hud=full 이면 예전처럼 늘 다 보여요. */
'use strict';
(function (G) {
const UI = G.UI, Game = G.Game, $ = id => document.getElementById(id); if (!UI || !Game) return;
const FULL = /[?&]hud=full\b/.test(location.search), B = document.body, now = () => performance.now();
const cineOn = () => !!((G.Cine && G.Cine.on) || Game.cineOn);
const css = document.createElement('style'); css.textContent = `
html body #toast{top:var(--lane,27%);transition:opacity .25s,transform .25s,top .25s}
#popBox{top:var(--laneA,15%);transition:top .25s}
html body #featCard{top:var(--laneB,20%);padding:7px 14px 7px 8px;gap:9px;border-radius:999px;border-color:rgba(229,181,82,.55);background:rgba(12,20,42,.86);box-shadow:0 4px 14px rgba(0,0,0,.3)}
body #featCard i{width:30px;height:30px;border-radius:50%}body #featCard i svg{width:19px;height:19px}body #featCard small{display:none}body #featCard b{font-size:14px;margin:0}body #featCard span{font-size:12px;line-height:1.35}
html body #hint{top:var(--laneB,24%);bottom:auto;border-color:rgba(229,181,82,.5);background:rgba(9,16,34,.8);transition:opacity .3s,transform .3s,top .25s}
body.laneBusy #hint,body.titled #hint,body.titled #exHud,body.titled #shadeTip{opacity:0}#exHud{transition:opacity .3s}
.popC{min-width:0;padding:8px 16px 8px 9px;gap:10px;border-radius:999px}.popC .pi{width:32px;height:32px}.popC .pi svg{width:19px;height:19px}.popC b{font-size:15px}.popC span{font-size:12px;margin-top:0}
#questBox{transition:opacity .5s,background .6s,border-color .6s}
#questBox.slim{background:none;border-left-color:rgba(229,181,82,.55);padding-top:3px;padding-bottom:3px}
#questBox.slim .q-ch,#questBox.slim .q-list,#questBox.slim .q-side:not(.goal){display:none}
#questBox.slim .q-obj{font-size:13.5px;text-shadow:0 1px 3px rgba(0,0,0,.85),0 0 10px rgba(0,0,0,.55)}
#questBox.fresh{animation:qFresh .7s ease-out}@keyframes qFresh{0%{opacity:0;transform:translateX(-14px)}100%{opacity:1;transform:none}}
.core{transition:opacity .5s}.core.idle{opacity:0}.core#coreMind.idle{opacity:.34}
.pills>.pill,.hot,#dreamBtn{transition:opacity .7s}body.strollHud .pills>.pill{opacity:0}body.strollHud .hot{opacity:.32}
#opening.live{background:linear-gradient(180deg,rgba(8,13,32,.1),rgba(8,13,32,.35) 45%,rgba(8,13,32,.8));align-items:end;padding-bottom:calc(env(safe-area-inset-bottom,0px) + 26px)}#opening.live #opArt,#opening.live #opDots,#opening.live #opNext,#opening.live #opSkip{display:none!important}html body.cine #toast{visibility:hidden}html body:not(.playing) #keyLegend{display:none!important}html body.desk #keyLegend{white-space:normal;width:max-content;max-width:calc(100vw - 24px);box-sizing:border-box;text-align:center;line-height:1.5;border-radius:14px;transition:opacity .8s}@media (min-aspect-ratio:1/1){html body.desk #keyLegend{left:var(--gl,14px);transform:none;max-width:270px;text-align:left}#placeName{top:8%}}body.noLegend #keyLegend{opacity:0}
#placeName{position:fixed;left:50%;top:27%;transform:translate(-50%,0);z-index:8;pointer-events:none;text-align:center;opacity:0;transition:opacity .9s;color:#fff8e4;text-shadow:0 2px 14px rgba(0,0,0,.6),0 0 3px rgba(0,0,0,.5);white-space:nowrap}
#placeName.on{opacity:1}#placeName b{display:block;font-family:var(--serif);font-weight:600;font-size:30px;letter-spacing:.14em;margin-right:-.14em}
#placeName::before,#placeName::after{content:'';display:block;height:1px;margin:9px auto;width:0;background:linear-gradient(90deg,transparent,rgba(255,236,190,.9),transparent);transition:width 1.4s cubic-bezier(.2,.7,.2,1)}#placeName.on::before,#placeName.on::after{width:112%;margin-left:-6%}
body.busy #placeName,body.cine #placeName,body.photo #placeName{visibility:hidden}
@media (max-aspect-ratio:1/1){#placeName b{font-size:25px}#placeName{top:31%}}`;
document.head.appendChild(css);

// ------------------------------------------------------------------ the name of the land
const pn = document.createElement('div'); pn.id = 'placeName'; pn.innerHTML = '<b></b>'; B.appendChild(pn);
const pq = []; let pnEnd = 0;
UI.clearPlace=()=>{pq.length=0;pnEnd=0;pn.classList.remove('on');pn.firstChild.textContent='';};
UI.place = n => { if (!n || (n==='보디발의 집' && Game.S()?.step==='c2_arrive') || (Game.inCave && Game.inCave()) /* v50 the villages on the map below */ || pq.includes(n) || (pnEnd && pn.firstChild.textContent === n)) return; pq.push(n); };
function placeTick(t) { if (pnEnd) { if (t > pnEnd) { pn.classList.remove('on'); if (t > pnEnd + 1100) pnEnd = 0; } return; }
  if (!pq.length || UI.busy() || cineOn() || Game.mode !== 'play' || B.classList.contains('misOn') || B.classList.contains('regard') || vis($('featCard')) || vis($('toast')) || UI.titleWait || ($('popBox') && $('popBox').children.length) || (UI.titleUp && UI.titleUp('placeName'))) return; const n = pq.pop(); pq.length = 0; pn.firstChild.textContent = n; { const r = rectOf('questBox'), tall = innerHeight > innerWidth; pn.style.top = tall && r && r.bottom + 6 > innerHeight * 0.31 && r.top < innerHeight * 0.4 ? Math.min(innerHeight * 0.44, r.bottom + 10) + 'px' : ''; } /* v48 under the goal, not on it */ pn.classList.add('on'); pnEnd = t + 3400; if (Game.CAM && Game.P && !Game.P.indoor) Game.CAM.arrival = 4.2; /* v60 the land opens for a moment behind its name (game.js updateCamera: vista; the stick stays his) */ }
{ const pop0 = UI.pop; UI.pop = function (t, sub, ic) { if (t === '지도에 새 장소' && sub) { UI.place(sub); return; } return pop0.apply(this, arguments); }; }

// ------------------------------------------------------------------ one lane for every note
const vis = el => !!(el && !el.hidden && el.classList.contains('show'));
const rectOf = id => { const e = $(id); if (!e || e.hidden || !e.offsetParent) return null; const r = e.getBoundingClientRect(); return r.height ? r : null; };
let laneY = 0;
/* v41 a person's words come first: a notice that would lie on a speech bubble goes under it */
const bubs = document.getElementsByClassName('bub'), under = (y, r) => { if (!r || !r.height) return y; for (const e of bubs) { if (e.hidden) continue; const q = e.getBoundingClientRect(); if (q.height && q.right > r.left - 4 && q.left < r.right + 4 && q.top < y + r.height + 4 && q.bottom + 12 > y) y = Math.max(y, q.bottom + 14); } return y; };
function lane() { const st = document.documentElement.style, tall = innerHeight > innerWidth, k = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--uik')) || 1;
  let y = 12; if (tall) { for (const id of ['questBox', 'mapwrap', 'compass']) { const r = rectOf(id); if (r && r.top < innerHeight * 0.45) y = Math.max(y, r.bottom); } y += 12; } else { const r = rectOf('compass'), q = rectOf('questBox'); y = Math.max(52, r ? r.bottom + 10 : 0); if (q && q.right > innerWidth / 2 - 156 * k) y = Math.max(y, q.bottom + 8); /* 넓은 알림이 할 일 상자에 닿을 만큼 좁으면 그 아래로 */ }
  if (pnEnd && pn.classList.contains('on')) { const r = pn.getBoundingClientRect(); if (r.height) y = Math.max(y, r.bottom + 10); } /* v31 a note waits under the name of the place, never on it */ if (tall) { const b = B.classList.contains('padAll') && G.Rail && G.Rail.box; st.setProperty('--laneH', Math.max(Math.min(y, innerHeight * 0.4), b ? Math.min(b.bottom + 4, innerHeight * 0.47) : 0) + 'px'); /* 자막은 오른쪽 줄(자동 이동 · 여행 · 별자리)도 가리지 않게 그 아래로 */ } else { const q = rectOf('questBox'); st.setProperty('--laneH', Math.min(Math.max(y, q ? q.bottom + 8 : 0), innerHeight * 0.4) + 'px'); } /* 눕힌 화면에서도: 세로일 때의 값이 남아 있지 않게 */ let low = 0; for (const id of ['stVerse', 'daycard', 'arrival', 'bossBar', 'exHud', 'helpC', 'flSub']) { if (id === 'helpC' && vis($('toast'))) continue; /* 도움말은 알림이 지나갈 때까지 비켜 줘요 (js/pop.js) */ const e = UI.bigOf && UI.bigOf(id), r = e && e.getBoundingClientRect(); if (r && r.height && r.top < y + 60 && r.bottom > y - 4) { y = r.bottom + 10; if (id === 'flSub') low = r.bottom + 4; } } /* v48 nor on a verse, the day, a bar */ y = Math.max(Math.min(y, innerHeight * 0.46), Math.min(low, innerHeight * 0.6)); /* 자막 위에는 겹쳐 쓰지 않아요 */ { const p0 = $('popBox'); if (p0 && p0.children.length) y = under(y, p0.getBoundingClientRect()); } if (Math.abs(y - laneY) > 2) { laneY = y; st.setProperty('--laneA', y + 'px'); }
  /* the card first, a toast under it; a hint only shows while nothing else is up */
  const pb = $('popBox'), card = pb && pb.children.length ? pb.getBoundingClientRect() : null, fc = $('featCard'), f = vis(fc) ? fc.getBoundingClientRect() : null, ts = $('toast'), tOn = ts && ts.classList.contains('show');
  const y1 = card ? card.bottom + 8 : y; st.setProperty('--laneB', y1 / k + 'px'); let y2 = f ? f.height + y1 + 8 : y1; if (tOn && !(G.Room && G.Room.on)) y2 = under(y2, ts.getBoundingClientRect()); /* js/room.js: 말풍선이 알림을 비켜요 */ st.setProperty('--lane', y2 / k + 'px');
  B.classList.toggle('laneBusy', !!(card || f || tOn)); B.classList.toggle('padLow', tall && !!G.HotFit && G.HotFit.top < y2 + (tOn ? ts.offsetHeight * k : 44) + 8); }

// ------------------------------------------------------------------ the goal: clear when it is new, then a single line
const qb = $('questBox'); let obj = null, list = null, openT = 0;
const openQ = (ms, fresh) => { openT = Math.max(openT, now() + ms); qb.classList.remove('slim'); if (fresh) { qb.classList.remove('fresh'); void qb.offsetWidth; qb.classList.add('fresh'); } };
if (qb) { const oc = qb.onclick; qb.onclick = function (e) { if (qb.classList.contains('slim')) { openQ(7000); qb.classList.remove('all'); if (!qb.classList.contains('more')) return; } else if (qb.classList.contains('all')) openT = 0; else openQ(7000); return oc && oc.call(this, e); }; } /* a tap on the thin line opens it with its list; on the opened list it goes on to 할 일 */
function questTick(t) { if (!qb) return; const o = $('qObj').textContent, l = $('qList').textContent + ($('qSide').hidden ? '' : $('qSide').textContent), seen = !UI.busy() && !cineOn();
  if (!seen) { if (openT > t) openT += 250; if (o !== obj) return; } /* a goal given in the middle of a scene is shown once the scene is over */
  if (o !== obj) { obj = o; list = l; qb.classList.remove('all'); openQ(7500, true); } else if (l !== list) { list = l; openQ(4500); }
  if (!FULL && t > openT) { qb.classList.add('slim'); qb.classList.remove('all'); } }

// ------------------------------------------------------------------ gauges only when they say something
const coreT = {};
function coreTick(t) { const s = Game.S(), H = s && s.hero, p = Game.P; if (!H) return; const mx = H.stamMax || 100, mm = H.mindMax || 100, fight = !!(G.Combat && G.Combat.inCombat), v = { coreHp: H.hp / H.hpMax, coreSt: p.stam / mx, coreMind: (H.mind === undefined ? mm : H.mind) / mm };
  for (const k in v) { const el = $(k); if (!el) continue; if (v[k] < 0.985 || fight) coreT[k] = t + 1400; const idle = !FULL && !(coreT[k] > t); if (el.classList.contains('idle') !== idle) el.classList.toggle('idle', idle); } }

// ------------------------------------------------------------------ the clock and the side buttons step back while he walks
let walk = 0, still = 0, playT = 0, silver = null, silT = 0;
function strollTick(t, dt) { const p = Game.P, s = Game.S(); if (!p || !s) return; const mv = p.spd > 0.8 || (p.ride && G.Ride && G.Ride.H && Math.abs(G.Ride.H.v || 0) > 0.8);
  if (mv) { walk += dt; still = 0; } else { still += dt; if (still > 0.9) walk = 0; } const sil = s.silver; if (silver !== null && sil !== silver) silT = t + 3500; silver = sil;
  B.classList.toggle('strollHud', !FULL && (!UI.quietPad || UI.quietPad()) && walk > 2.4 && t > silT && !UI.busy());
  if (!UI.busy() && !cineOn()) playT += dt; B.classList.toggle('noLegend', !FULL && playT > 24 && still < 25); }

/* v48 a toast finds its place before it is seen, and one that comes under a mission's title waits for the title to go */
{ const t0 = UI.toast; let held = null; const wait = () => B.classList.contains('misOn') || !!(UI.bigOf && (UI.bigOf('daycard') || UI.bigOf('arrival'))) || vis($('featCard')); UI.toast = function (m, full) { if (wait()) { held = [m, full, now()]; return; } held = null; try { if (Game.mode === 'play') lane(); } catch (e) { } return t0.apply(this, arguments); };
  setInterval(() => { if (held && !wait()) { const h = held; held = null; if (now() - h[2] < 9000 && !cineOn()) UI.toast(h[0], h[1]); } }, 200); }
let last = now();
setInterval(() => { const t = now(), dt = Math.min(0.5, (t - last) / 1000); last = t; try { B.classList.toggle('titled', !!(UI.titleUp && UI.titleUp())); if (Game.mode !== 'play' || !Game.S()) { B.classList.remove('strollHud'); pn.classList.remove('on'); return; } lane(); questTick(t); coreTick(t); strollTick(t, dt); placeTick(t); } catch (e) { console.error('stage', e); } }, 160);
G.Stage = { openQuest: ms => openQ(ms || 7000) };
})(window.G);
