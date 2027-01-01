/* 약속의 길 — v30 임무와 자유 시간 (mission.js · ep_joseph.js 의 MISSIONS · FREE · NEWS)
   · 이야기를 임무 스물넷으로 묶어요. 임무가 시작되면 제목과 성경 구절이, 마치면 「임무 완료」와 그 임무의 말씀 한 절이 풍경 위에 떠요.
   · 임무와 임무 사이는 자유 시간이에요. 어디든 다니고, 그곳 사람들의 부탁을 들어주고, 준비가 되면 표시(★)가 있는 곳에서 다음 이야기를 시작해요.
   · 자유 시간에는 곁을 지나는 사람들이 방금 있었던 일을 두고 수군거려요 (성경 인물은 말하지 않아요).
   · 작은 지도에 다음 이야기 ★ 와 부탁 ! 이 보여요. 메뉴 → 「임무」에 지나온 임무와 그 말씀이 모여요.
   끄기: ?mission=0 (예전처럼 이야기가 쉬지 않고 이어져요) */
'use strict';
(function (G) {
const Game = G.Game, UI = G.UI, EP = G.EP && G.EP.joseph; if (!Game || !UI || !EP || !EP.missions) return;
const OFF = /[?&]mission=0\b/.test(location.search), $ = id => document.getElementById(id), S = () => Game.S(), sfx = (n, o) => G.Audio && G.Audio.sfx(n, o), rnd = a => a[Math.floor(Math.random() * a.length)];
const esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const M = G.Mission = { bypass: OFF }, L = EP.missions, ORD = Object.keys(EP.steps), AT = {}, GATE = {}, FREE0 = { p_wake: 1, j_end: 1 };
L.forEach((m, i) => { m.i = i; m.at = ORD.indexOf(m.a); }); for (const k of ORD) { const st = EP.steps[k]; if (st.free) GATE[st.free] = k; }
const mine = () => { const s = S(); return !!s && s.ep === 'joseph'; };
const isFree = k => !!(FREE0[k] || (EP.steps[k] && EP.steps[k].free));
const missionOf = k => { if (AT[k] !== undefined) return AT[k]; let r = null; const i = ORD.indexOf(k); if (i >= 0 && !isFree(k)) for (const m of L) if (m.at <= i) r = m; return AT[k] = r; };
const nextOf = k => { const i = ORD.indexOf(k); return L.find(m => m.at > i) || null; };
M.free = () => mine() && isFree(S().step); M.current = () => mine() ? missionOf(S().step) : null; M.next = () => mine() ? nextOf(S().step) : null;
/* the side stories open while the story rests (game.js keeps them shut otherwise); before Joseph has gone to his father he is free at home as well */
if (!OFF && Game.CALM) { Game.CALM.p_wake = 1; for (const k in GATE) Game.CALM[GATE[k]] = 1; }
const rec = () => { const f = S().flags; return f.mis || (f.mis = { cur: null, t: 0, done: {} }); };

// ------------------------------------------------------------------ the story stops at the free time, and goes on when the player says so
const go0 = Game.go;
Game.go = function (id, resume) {
  if (mine() && !resume && !M.bypass && GATE[id] && S().step !== GATE[id] && ORD.indexOf(S().step) < ORD.indexOf(GATE[id])) id = GATE[id];
  const ch=S()?.step && Game.step()?.ch;
  const r = go0.call(this, id, resume); try { if (mine()) sync(!!resume,ch!==Game.step()?.ch && !!EP.chapterCards?.[Game.step()?.ch]); } catch (e) { console.error('mission', e); } return r;
};
function sync(quiet,chapter=false) { const f = rec(), m = missionOf(S().step), id = m ? m.id : null; if (f.cur === id) return; const old = f.cur && L.find(o => o.id === f.cur);
  if (!quiet && old && Game.mode === 'play') { f.done[old.id] = { d: S().day, t: Math.round(f.t) }; Q.length = 0; if(!chapter)Q.push({ k: 'done', m: old }); }
  if(chapter){Q.length=0;if(end)hide(true);} f.cur = id; f.t = 0; if (!chapter && m && !quiet && Game.mode === 'play') Q.push({ k: 'new', m }); }

// ------------------------------------------------------------------ what there is to do nearby while the story rests
let arT = 0, ar = [], marks = [];
function look() { const t = performance.now(); if (t < arT) return; arT = t + 1600; ar = []; marks = []; const s = S(), Lf = G.Life, P = Game.P; if (!Lf || !Lf.avail || !EP.quests) return;
  for (const id in EP.quests) { const q = EP.quests[id], n = q.giver && Game.npc(q.giver); if (!n || !n.vis) continue; let a = false; try { a = Lf.avail(s, id); } catch (e) { } if (!a) continue;
    if (!marks.some(m => m.n === n)) marks.push({ n, q, d: Math.hypot(n.x - P.x, n.z - P.z) }); }
  marks.sort((a, b) => a.d - b.d); ar = marks.slice(0, 3).map(m => ({ t: `부탁 · ${m.q.title}` })); if (marks.length > 3) ar.push({ t: `그 밖의 부탁 ${marks.length - 3}곳 · 지도의 !` }); }
M.around = () => { try { look(); } catch (e) { } return ar; };

// ------------------------------------------------------------------ the cards over the landscape
const css = document.createElement('style'); css.textContent = `
#misCard{position:fixed;left:0;right:0;top:15%;z-index:9;pointer-events:none;text-align:center;opacity:0;transition:opacity .8s;color:#fff6de;padding:26px 22px 30px;background:radial-gradient(60% 60% at 50% 50%,rgba(8,12,28,.62),rgba(8,12,28,0) 100%);text-shadow:0 2px 12px rgba(0,0,0,.6),0 0 3px rgba(0,0,0,.5)}
#misCard.on{opacity:1}#misCard small{display:block;font-size:13px;letter-spacing:.32em;margin-right:-.32em;color:#f3d28a;font-weight:600}
#misCard b{display:block;font-family:var(--serif);font-weight:600;font-size:clamp(27px,7.6vw,40px);line-height:1.25;letter-spacing:.05em;margin:8px 0 2px;word-break:keep-all}
#misCard hr{border:0;height:1px;width:0;margin:10px auto 11px;background:linear-gradient(90deg,transparent,rgba(243,210,138,.95),transparent);transition:width 1.5s cubic-bezier(.2,.7,.2,1) .2s}#misCard.on hr{width:min(300px,72vw)}
#misCard p{margin:0 auto;max-width:min(420px,86vw);font-family:var(--serif);font-size:16.5px;line-height:1.6;word-break:keep-all}#misCard em{display:block;font-style:normal;font-size:12.5px;margin-top:6px;opacity:.82}
body.busy #misCard,body.cine #misCard,body.photo #misCard{visibility:hidden}body.misOn #questBox,body.misOn #compass,body.misOn #popBox,body.misOn #stVerse,body.misOn #helpC,body.misOn #gains,body.misOn #featCard,body.misOn #tags,body.misOn #prompt,body.misOn #placeName,body.misOn #toast,body.misOn #hint{opacity:0!important}body.misOn #placeName{transition:none!important}#tripBtn{transition:opacity .5s}body.misOn #tripBtn{opacity:0!important}#questBox,#tags{transition:opacity .5s}
@media (min-aspect-ratio:1/1){#misCard{top:14%}#misCard b{font-size:34px}}
#misMark{position:absolute;left:0;top:0;display:grid;justify-items:center;gap:2px;pointer-events:none;font-size:12px;font-weight:700;color:#ffe9b0;text-shadow:0 1px 3px #000,0 0 6px rgba(0,0,0,.6)}#misMark[hidden]{display:none}
#misMark i{display:grid;place-items:center;width:32px;height:32px;border-radius:50%;background:#e2ab3c;border:2.5px solid #fff3cf;box-shadow:0 2px 10px rgba(0,0,0,.45);font-style:normal;font-size:17px;line-height:1;color:#2a1a08}
.miRow{display:flex;gap:11px;padding:10px 4px;border-bottom:1px solid rgba(255,255,255,.08)}.miRow i{flex:none;width:24px;height:24px;border-radius:50%;display:grid;place-items:center;font-style:normal;font-size:13px;font-weight:800;background:rgba(255,255,255,.12)}
.miRow.ok i{background:#e2ab3c;color:#2a1a08}.miRow.now i{background:#fff3cf;color:#2a1a08}.miRow b{display:block;font-size:15.5px}.miRow span{display:block;font-size:13px;opacity:.86;line-height:1.5;margin-top:2px;word-break:keep-all}.miRow em{font-style:normal;color:#e5b552;font-size:12px}`;
document.head.appendChild(css);
const card = document.createElement('div'); card.id = 'misCard'; card.innerHTML = '<small></small><b></b><hr><p></p><em></em>'; document.body.appendChild(card);
const Q = []; let end = 0, calm = 0; const cineOn = () => !!((G.Cine && G.Cine.on) || Game.cineOn || (G.Opening && G.Opening.on));
function show(c) { if (c.k === 'done' && c.m.id === 'dream') return; /* v32 from the dream straight into the morning */ const m = c.m, d = c.k === 'done', n = d && M.free() ? marks.length : 0, e = card.children; e[0].textContent = d ? '임무 완료' : '임무'; e[1].textContent = m.t; e[3].textContent = d ? m.v : ''; e[4].textContent = d ? m.vr + (n ? ` · 자유 시간 · 부탁 ${n}곳` : M.free() ? ' · 자유 시간' : '') : m.ref;
  card.classList.add('on'); document.body.classList.add('misOn'); end = performance.now() + (d ? 5200 : 3800); sfx(d ? 'insight' : 'quest', { vol: 0.7, pitch: d ? 1 : 0.85 }); if (G.Journey && G.Journey.look) { let at = null; try { at = Game.target(); } catch (e) { } G.Journey.look(d ? 'done' : 'open', at); } /* v31 the first and the last picture of a mission */ }
let offT = 0; function hide(now) { card.classList.remove('on'); clearTimeout(offT); const o = () => { if (!end) document.body.classList.remove('misOn'); }; end = 0; calm = 0; if (now) o(); else offT = setTimeout(o, 760); } /* v48 the rest comes back when the title is gone, not while it fades */
function cards(dt) { const t = performance.now(), busy = UI.busy() || cineOn() || Game.mode !== 'play' || !!(G.Regard && G.Regard.on); if (end) { if (t > end || busy) hide(busy); return; } UI.titleWait = Q.length > 0 && !busy; if (!Q.length) return; if (busy) { calm = 0; return; } if ((calm += dt) < 0.9) return; if (UI.titleUp()) return; { const pb = $('popBox'), up = id => { const e = $(id); return e && !e.hidden && e.classList.contains('show'); }; if (calm < 7 && ((pb && pb.children.length) || up('toast') || up('featCard'))) return; } // (after whatever note is up)
  if (Q[0].k === 'done') { arT = 0; try { look(); } catch (e) { } } show(Q.shift()); }

// ------------------------------------------------------------------ the mark of the next story, in the world and on the small map
const mk = document.createElement('div'); mk.id = 'misMark'; mk.hidden = true; mk.innerHTML = '<i>★</i><span></span>'; { const h = $('tags'); (h ? h.parentNode : document.body).insertBefore(mk, h || null); }
const spot = () => { const s = S(), st = s && EP.steps[s.step]; if (!st || !st.free || OFF) return null; const t = typeof st.target === 'string' ? Game.resolveT(st.target) : st.target; return t && t.x !== undefined ? t : null; };
M.spot = spot; M.titleUp = () => !!end || Q.length > 0; M.marks = () => { look(); return marks; }; M.OFF = OFF;
/* v49 the one who has news calls to him as he passes */
let hT = 0; const hail = dt => { const s = S(), st = EP.steps[s.step]; if ((hT -= dt) > 0 || !st || !st.lead || !st.hail) return; hT = 1; const n = Game.npc(st.lead); if (!n || !n.vis || UI.busy() || cineOn() || end) return; const d = Math.hypot(n.x - Game.P.x, n.z - Game.P.z); if (d < 3 || d > 13) return; G.Life && G.Life.bubble(st.lead, st.hail, 3.6); n.face = Math.atan2(Game.P.x - n.x, Game.P.z - n.z); hT = 26; };
function mark() { const sp = mine() && !Game.goalSide() && !S().wp && Game.mode === 'play' && !UI.busy() && !cineOn() && !end ? spot() : null, P = Game.P; if (!sp || Game.dlgW > 0.3 || (G.DW && G.DW.on()) || P.x > 1000) { mk.hidden = true; return; }
  const d = Math.hypot(sp.x - P.x, sp.z - P.z); if (d < 3.4 || d > 130) { mk.hidden = true; return; } const p = G.R.project(sp.x, Game.W().heightAt(sp.x, sp.z) + 2.3 + Math.min(3, d * 0.03), sp.z, UI.W, UI.H); if (!p || p[0] < 24 || p[0] > UI.W - 24 || p[1] < 60 || p[1] > UI.H * 0.72) { mk.hidden = true; return; }
  const q = $('questBox'), r = q && q.offsetParent ? q.getBoundingClientRect() : null; if (r && p[0] < r.right + 18 && p[1] < r.bottom + 20) { mk.hidden = true; return; }
  mk.hidden = false; mk.style.transform = `translate(${p[0]}px,${p[1]}px) translate(-50%,-100%) scale(var(--uik,1))`; mk.style.opacity = d > 100 ? ((130 - d) / 30).toFixed(2) : ''; const t = Math.round(d) + 'm', e = mk.lastChild; if (e.textContent !== t) e.textContent = t; }
UI.miniExtra = function (c, P, k, R) { if (!mine() || OFF) return; look(); const one = Game.goalSide() || !!S().wp; /* v49 one thing at a time: the chosen errand alone */ if (one) return; const at = (x, z, f) => { let dx = (x - P.x) * k, dz = (z - P.z) * k; const d = Math.hypot(dx, dz), lim = R - 13; if (d > lim) { if (!f) return null; dx *= lim / d; dz *= lim / d; } return [R + dx, R + dz]; };
  c.save(); c.textAlign = 'center'; c.textBaseline = 'middle'; for (const m of marks) { if (!m.n.vis) continue; const p = at(m.n.x, m.n.z); if (!p) continue; c.fillStyle = '#7cc8ff'; c.strokeStyle = '#10283a'; c.lineWidth = 2; c.beginPath(); c.arc(p[0], p[1], 8.5, 0, 7); c.fill(); c.stroke(); c.fillStyle = '#10283a'; c.font = '900 14px sans-serif'; c.fillText('!', p[0], p[1] + 1); }
  const sp = spot(); if (sp) { const p = at(sp.x, sp.z, 1); c.fillStyle = '#e2ab3c'; c.strokeStyle = '#fff3cf'; c.lineWidth = 2.5; c.beginPath(); c.arc(p[0], p[1], 10.5, 0, 7); c.fill(); c.stroke(); c.fillStyle = '#2a1a08'; c.font = '900 14px sans-serif'; c.fillText('★', p[0], p[1] + 1); } c.restore(); };

// ------------------------------------------------------------------ people talk about what has happened
const HOUSE = ['ameni', 'cook', 'gardener', 'scribe', 'neb', 'maid'], JAIL = ['youngP', 'oldP', 'prisA', 'prisB', 'prisD', 'grdSeti', 'nebka']; const said = {}; let nT = 9, lastWho = null;
function news(dt) { if ((nT -= dt) > 0) return; nT = 1.5; const s = S(), pool = EP.news && EP.news[s.step]; if (!pool || UI.busy() || cineOn() || end || !G.Life || !G.Life.bubble) return; const P = Game.P, c = [];
  for (const id in Game.ENT.npcs) { const n = Game.ENT.npcs[id]; if (!n.vis || n.talking || n.sleep || n.d.animal || id === lastWho || Math.abs(n.y - P.y) > 2) continue; const d = Math.hypot(n.x - P.x, n.z - P.z); if (d < 1.6 || d > 9.5) continue;
    const f = n.d.folk, kid = f && (f.age === 'kid' || f.role === 'child'), k = HOUSE.includes(id) ? 'house' : JAIL.includes(id) ? 'jail' : f ? (kid ? 'kid' : 'folk') : null; if (k && pool[k]) c.push([d, id, k, n]); }
  if (!c.length) return; c.sort((a, b) => a[0] - b[0]); const [, id, k, n] = c[0], u = said[s.step + k] || (said[s.step + k] = []); if (u.length >= pool[k].length) { nT = 40; if (u.n = (u.n || 0) + 1, u.n > 3) { u.length = 0; u.n = 0; } return; }
  const left = pool[k].filter(t => !u.includes(t)), t = rnd(left); u.push(t); lastWho = id; G.Life.bubble(id, t, 4.2); if (!n.walk && !n.sit) n.lookAt = true; nT = 13 + Math.random() * 9; }

// ------------------------------------------------------------------ the list of missions in the menu
const time = t => t >= 60 ? `${Math.floor(t / 60)}분 ${t % 60}초` : `${t}초`;
function render(body) { const s = S(), f = rec(), i = ORD.indexOf(s.step), now = missionOf(s.step), nx = nextOf(s.step), past = m => m.at < i && m !== now, n = L.filter(past).length; let h = `<div class="sec">이야기 · ${n}/${L.length}</div>`, ch = 0; /* v58n the menu calls this list 지나온 이야기 (it sits folded under 할 일) */
  for (const m of L) { const c = EP.steps[m.a].ch, ok = past(m), on = m === now, up = !now && m === nx; if (!ok && !on && !up) continue; if (c !== ch) { const hd = G.Chapters && G.Chapters.head || (x => x), same = ch && hd(c) === hd(ch); ch = c; if (!same) h += `<div class="trG">${esc((EP.chapters[c - 1] || {}).t || '')}</div>`; } const d = f.done[m.id];
    h += `<div class="miRow ${ok ? 'ok' : on || up ? 'now' : ''}"><i>${ok ? '✓' : on ? '▶' : '★'}</i><div><b>${esc(m.t)}</b>${ok ? `<span>${esc(m.v)}</span>` : `<span>${on ? '지금 하고 있는 이야기예요' : '다음 이야기 · 지도의 ★ 를 찾아가요'}</span>`}<em>${esc(ok ? m.vr : m.ref)}${d && d.t > 5 ? ' · ' + time(d.t) : ''}</em></div></div>`; }
  if (n < L.length) h += `<div class="miRow"><i>…</i><div><b>아직 오지 않은 이야기</b><span>${L.length - n - (now || nx ? 1 : 0)}개가 남아 있어요</span></div></div>`; body.innerHTML = h; }
if (!OFF) (UI.extraTabs = UI.extraTabs || []).unshift({ k: 'mission', n: '임무', render, on: mine });

// ------------------------------------------------------------------ every frame
let last = performance.now();
M.tick = function (dt) { if (OFF || !mine()) { mk.hidden = true; return; } if (Game.mode === 'play') { rec().t += dt; news(dt); hail(dt); } cards(dt); mark(); };
const u0 = UI.frame; UI.frame = function () { const r = u0.apply(this, arguments), t = performance.now(), dt = Math.min(0.2, (t - last) / 1000); last = t; try { M.tick(dt); } catch (e) { console.error('mission', e); } return r; };
})(window.G);
