/* 약속의 길 — v49 이야기 지도와 길 안내 (questmap.js)
   · 큰 지도에 이야기(★ 금색)와 부탁(! 푸른색, 다 했으면 ?)이 미리 보여요. 지금 이야기가 바빠 아직 못 맡는 부탁은 흐리게 보여요.
   · 표시를 누르면 카드가 떠요: 제목 · 누가 · 무슨 일 · 거리, 그리고 「여기로 안내」. 위쪽 단추는 이야기 · 부탁을 가까운 순서로 넘겨 봐요.
   · 고른 것 하나만 목표예요: 왼쪽 위 상자 · 나침반 · 작은 지도 · 길이 모두 그것만 가리켜요.
   · 걸어갈 때도 벽과 물을 돌아가는 길을 작은 지도와 큰 지도에 그려요 (이야기는 금빛, 부탁은 푸른빛).
   API: G.QuestMap.list() · pick(id) · path */
'use strict';
(function (G) {
const Game = G.Game, UI = G.UI, L = G.Life, J = G.Journey; if (!Game || !UI || !L) return;
const $ = id => document.getElementById(id), S = () => Game.S(), hyp = Math.hypot, sfx = (n, o) => G.Audio && G.Audio.sfx(n, o);
const esc = t => String(t == null ? '' : t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const QM = G.QuestMap = { path: null, sel: null };
const GOLD = '#f0bd4a', BLUE = '#7cc8ff', quests = () => (Game.EP() && Game.EP().quests) || {}, step = () => Game.EP().steps[S().step];
const val = (f, s) => typeof f === 'function' ? f(s, Game) : f;

// ------------------------------------------------------------------ what stands on the map
function mainMark() { const s = S(), st = s && step(); if (!st || !st.target) return null; let t = null; try { t = Game.resolveT(val(st.target, s)); } catch (e) { } if (!t || t.x === undefined) return null;
  const M = G.Mission, m = M && ((M.free && M.free()) ? M.next() : M.current && M.current()); return { id: 'main', k: 'main', x: t.x, z: t.z, t: m ? m.t : (Game.EP().chapters[(st.ch || 1) - 1] || {}).t || '이야기', d: val(st.obj, s) || '', ref: m ? m.ref : '' }; }
QM.list = function () { const s = S(), out = [], P = Game.P; if (!s) return out; const mm = mainMark(); if (mm) out.push(mm); const Q = quests(), act = L.active(s), tr = L.tracked(s);
  for (const id of act) { const q = Q[id], ok = L.qOk(s, id); let t = null; if (tr && tr.id === id) t = Game.sideTarget(); if (!t) { const n = q.giver && Game.npc(q.giver); try { t = ok ? n : Game.resolveT(typeof q.loc === 'function' ? q.loc(s) : q.loc) || n; } catch (e) { t = n; } } if (!t || t.x === undefined) continue;
    const n = q.giver && Game.npc(q.giver); out.push({ id, k: 'act', ok, x: t.x, z: t.z, t: q.title, who: n && n.name, d: ok ? `다 했어요 · ${n ? n.name + '에게 돌아가 말해요' : '돌아가 말해요'}` : (q.obj.filter(o => !o.ok(s, Game, s.side.act[id])).map(o => val(o.t, s)).join(' · ') || q.desc || '') }); }
  for (const id in Q) { const q = Q[id], n = q.giver && Game.npc(q.giver); if (q.hidden || !n || !n.vis || s.side && s.side.act && s.side.act[id]) continue; let a = false, w = false; try { a = L.avail(s, id); w = a || L.waiting(s, id); } catch (e) { } if (!w) continue; if (out.some(o => o.npc === q.giver)) continue;
    out.push({ id, k: 'new', wait: !a, npc: q.giver, x: n.x, z: n.z, t: q.title, who: n.name, d: q.desc || ask(q, s) }); }
  for (const o of out) o.dist = hyp(o.x - P.x, o.z - P.z);
  if (!L.nearby) return out;
  return out.filter(o=>o.k!=='new').concat(L.nearby(s,out.filter(o=>o.k==='new'))); };
/* what they would say, if the errand has no line of its own */
function ask(q, s) { try { const l = val(q.offer, s) || [], e = l[l.length - 1], t = typeof e === 'string' ? e : (e && e.t) || ''; return t.length > 74 ? t.slice(0, 72) + '…' : t; } catch (e) { return ''; } }
/* one goal at a time */
QM.isGoal = o => { const s = S(); if (o.k === 'main') return !s.wp && !Game.goalSide(); if (o.k === 'act') return !s.wp && Game.goalSide() && L.tracked(s).id === o.id; return !!(s.wp && s.wp.q === o.id); };
QM.pick = function (id) { const s = S(), o = QM.list().find(a => a.id === id); if (!o) return; if (o.k === 'new') { s.wp = { x: o.x, z: o.z, n: o.who, npc: o.npc, q: o.id }; if (s.side) s.side.goal = 'main'; } else { s.wp = null; L.goal(o.k === 'act' ? o.id : null); }
  const cl = $('bmClr'); if (cl) cl.hidden = true; UI.quest(); Game.curTarget = Game.target(); goalAt = null; QM.path = null; sfx('quest', { vol: 0.6 }); UI.toast(`「${o.t}」${o.k === 'new' ? ` · ${o.who}에게 가는 길이에요` : ' 을(를) 목표로 정했어요'}`); };

// ------------------------------------------------------------------ on the big map
let pins = [], view = null, cyc = {}, listT = 0, cur = [];
const fresh = () => { const t = performance.now(); if (t > listT) { listT = t + 700; cur = QM.list(); } return cur; };
const overlaps = (boxes,b) => boxes.some(q => q[0]<b[2] && q[2]>b[0] && q[1]<b[3] && q[3]>b[1]);
function pinPosition(x,y,r,boxes,w,h) {
  // Look for the nearest open spot. A leader keeps the quest at its real-world position.
  for (let ring=0; ring<=3; ring++) {
    const steps = ring ? 8*ring : 1;
    for (let j=0; j<steps; j++) {
      const a=j*2*Math.PI/steps, u=x+Math.cos(a)*ring*30, v=y+Math.sin(a)*ring*30;
      if (u<r+2 || v<r+2 || u>w-r-2 || v>h-r-2) continue;
      if (!overlaps(boxes,[u-r-2,v-r-2,u+r+2,v+r+2])) return [u,v];
    }
  }
  return [x,y];
}
UI.mapMarks = function (c, sx, sz, k, w, h, boxes = []) {
  view = { sx, sz, k, w, h }; pins = [];
  const list = fresh().slice().sort((a,b) => (b.k==='main')-(a.k==='main') || (b.k==='act')-(a.k==='act') || a.dist-b.dist);
  const lab = [], clusters = new Map(), group = k<3.7 && G.FieldMap?.cluster();
  if (G.FieldMap && G.FieldMap.quiet()) { chips(list); return; }
  if(group) for(const o of list){
    if(o.k!=='new'||o.id===QM.sel||QM.isGoal(o))continue;
    const u=sx(o.x),v=sz(o.z);
    if(u<0||v<0||u>w||v>h)continue;
    const near=[...clusters.keys()].find(n=>clusters.get(n)&&hyp(u-sx(n.x),v-sz(n.z))<52);
    if(near){clusters.set(near,clusters.get(near)+1);clusters.set(o,0);}
    else clusters.set(o,1);
  }
  for (const o of list) {
    const num=clusters.get(o);
    if(num===0)continue;
    const u=sx(o.x), v=sz(o.z);
    if (u<0 || v<0 || u>w || v>h) continue;
    const on=QM.isGoal(o), se=QM.sel===o.id;
    const r=o.k==='main' ? 14 : on || se ? 13 : 10.5, col=o.k==='main' ? GOLD : BLUE;
    const [x,y]=pinPosition(u,v,r,boxes,w,h);
    pins.push([o,x,y,num]);
    c.save(); c.globalAlpha = o.wait && !se ? 0.64 : 1;
    if (x!==u || y!==v) {
      c.beginPath(); c.moveTo(u,v); c.lineTo(x,y);
      c.lineWidth=3; c.strokeStyle='#fff0c6'; c.stroke(); c.lineWidth=1.4; c.strokeStyle='#58341c'; c.stroke();
      c.fillStyle='#58341c'; c.beginPath(); c.arc(u,v,2.2,0,7); c.fill();
    }
    if (on) {
      const t = performance.now()/1000; c.strokeStyle=col; c.lineWidth=2.5;
      c.beginPath(); c.arc(x,y,r+5+3*Math.sin(t*3.4),0,7); c.stroke();
    }
    c.fillStyle=col; c.strokeStyle=se || on ? '#fff8dc' : '#382416'; c.lineWidth=2.2;
    c.beginPath(); c.arc(x,y,r,0,7); c.fill(); c.stroke();
    c.fillStyle='#28211c'; c.font='900 '+Math.round(r*1.45)+'px sans-serif';
    c.textAlign='center'; c.textBaseline='middle';
    if(num>1)c.font='bold 13px sans-serif';
    c.fillText(num>1?String(num):o.k==='main' ? '★' : o.k==='act' ? (o.ok ? '?' : '•') : '!',x,y+1); c.restore();
    boxes.push([x-r,y-r,x+r,y+r]); lab.push([o,x,y,r,on||se]);
  }
  c.save(); c.textAlign='center'; c.textBaseline='middle'; c.lineJoin='round';
  for (const [o,x,y,r,hi] of lab.sort((a,b)=>b[4]-a[4])) {
    if (clusters.get(o)>1) continue;
    if (!hi && o.k!=='main' && k<2.2) continue;
    c.font='700 '+(hi || o.k==='main' ? 14 : 12.5)+'px "IBM Plex Sans KR",sans-serif';
    const tw=Math.min(c.measureText(o.t).width/2+4,w/2-5), lx=Math.max(tw+4,Math.min(w-tw-4,x));
    for (const ly of [y+r+13, y-r-13]) {
      const b=[lx-tw,ly-9,lx+tw,ly+9];
      if (ly<10 || ly>h-10 || overlaps(boxes,b)) continue;
      boxes.push(b);
      c.globalAlpha=o.wait && !hi ? 0.7 : 1; c.lineWidth=4; c.strokeStyle='#fff1c9';
      c.strokeText(o.t,lx,ly,2*tw-8); c.fillStyle=o.k==='main' ? '#582800' : '#093e56'; c.fillText(o.t,lx,ly,2*tw-8);
      break;
    }
  }
  c.restore(); chips(list);
};
UI.mapTap = function (x, y) { let b = null, bd = 26; for (const p of pins) { const d = hyp(p[1] - x, p[2] - y) - (p[0].k === 'main' ? 2 : 0); if (d < bd) { bd = d; b = p; } } if (b) { if(b[3]>1){UI.mapCenter(b[0].x,b[0].z);G.FieldMap.expand();return true;} open(b[0]); return true; } if (QM.sel) { close(); return true; } return false; };

const css = document.createElement('style'); css.textContent = `
#bigmap .bm{position:relative}
#qmChips{display:flex;gap:7px;padding:0 12px 9px 14px;flex-wrap:wrap}#qmChips button{display:flex;align-items:center;gap:7px;min-height:38px;padding:5px 13px 5px 7px;border-radius:19px;border:1px solid rgba(255,255,255,.16);background:rgba(255,255,255,.06);color:#f4e8cc;font:600 13.5px/1 inherit;font-family:inherit}
#qmChips i{display:grid;place-items:center;width:24px;height:24px;border-radius:50%;background:${GOLD};color:#151a2c;font:900 15px/1 sans-serif}#qmChips .s i{background:${BLUE}}
#qmCard{position:absolute;left:10px;right:10px;bottom:62px;z-index:2;display:flex;gap:12px;align-items:center;padding:13px 14px;border-radius:14px;background:rgba(18,22,40,.95);border:1px solid rgba(240,189,74,.55);box-shadow:0 10px 30px rgba(0,0,0,.45);color:#f4e8cc}#qmCard[hidden]{display:none}#qmCard.s{border-color:rgba(124,200,255,.6)}
#qmCard div{flex:1;min-width:0}#qmCard small{display:block;font-size:12px;font-weight:700;color:${GOLD};letter-spacing:.03em}#qmCard.s small{color:${BLUE}}#qmCard b{display:block;font-family:var(--serif);font-size:18px;line-height:1.3;margin:2px 0 3px;word-break:keep-all}#qmCard span{display:block;font-size:13.5px;line-height:1.5;opacity:.9;word-break:keep-all;max-height:4.6em;overflow:auto}
#qmCard button{flex:none;min-width:86px;min-height:46px;padding:8px 12px;border-radius:12px;border:0;background:${GOLD};color:#221505;font:700 14.5px/1.25 inherit;font-family:inherit}#qmCard.s button{background:${BLUE};color:#0c2233}#qmCard button[disabled]{background:rgba(255,255,255,.12);color:#cfc6b2}
.quest.sideGoal #qCh,.quest.sideGoal #qObj,.quest.sideGoal #qList{display:none}.quest.sideGoal .q-side{border-top:0;margin-top:0;padding-top:0;font-size:13.5px;gap:3px}.quest.sideGoal .q-side b{font-size:14.5px;line-height:1.35}`; document.head.appendChild(css);
const bm = document.querySelector('#bigmap .bm'), chipBox = document.createElement('div'), card = document.createElement('div'); chipBox.id = 'qmChips'; card.id = 'qmCard'; card.hidden = true; if (bm) { bm.insertBefore(chipBox, $('bmC')); bm.appendChild(card); }
let chipK = ''; function chips(list) { const n = [list.filter(o => o.k === 'main').length, list.filter(o => o.k === 'act').length, list.filter(o => o.k === 'new').length], key = n.join(); if (key === chipK) return; chipK = key; chipBox.innerHTML = (n[0] ? '<button data-c="main"><i>★</i>이야기</button>' : '') + (n[1] ? `<button class="s" data-c="act"><i>•</i>맡은 부탁 ${n[1]}</button>` : '') + (n[2] ? `<button class="s" data-c="new"><i>!</i>부탁 ${n[2]}</button>` : ''); }
chipBox.onclick = e => { const b = e.target.closest('[data-c]'); if (!b) return; const k = b.dataset.c, l = QM.list().filter(o => o.k === k).sort((a, b) => (!!a.wait - !!b.wait) || a.dist - b.dist); if (!l.length) return; const i = QM.sel && l.some(o => o.id === QM.sel) ? (l.findIndex(o => o.id === QM.sel) + 1) % l.length : 0; open(l[i], true); };
function open(o, go) { if(G.FieldMap) G.FieldMap.quest(); QM.sel = o.id; const on = QM.isGoal(o); card.className = o.k === 'main' ? '' : 's'; card.innerHTML = `<div><small>${o.k === 'main' ? '이야기' + (o.ref ? ' · ' + esc(o.ref) : '') : o.k === 'act' ? '맡은 부탁' : '부탁'}${o.who ? ' · ' + esc(o.who) : ''} · ${Math.round(o.dist)}걸음</small><b>${esc(o.t)}</b><span>${esc(o.d)}${o.wait ? `${o.d ? '<br>' : ''}지금 이야기를 마치고 쉴 때 맡을 수 있어요` : ''}</span></div><button ${on || o.wait ? 'disabled' : ''}>${on ? '지금 목표' : o.wait ? '나중에' : '여기로 안내'}</button>`; card.hidden = false; if (go && UI.mapCenter) UI.mapCenter(o.x, o.z); sfx('click'); }
function close() { QM.sel = null; card.hidden = true; }
QM.close=close; QM.open=open;
card.onclick = e => { const b = e.target.closest('button'); if (!b || b.disabled) return; const id = QM.sel; QM.pick(id); listT = 0; const o = QM.list().find(a => a.id === id); if (o) open(o); };
{ const b0 = UI.bigMap; UI.bigMap = function () { listT = 0; chipK = ''; close(); return b0.apply(this, arguments); }; const h0 = UI.mapHead; UI.mapHead = function () { const b = h0 && h0.apply(this, arguments); return b || '표시를 누르면 무슨 일인지 보여요'; }; }

// ------------------------------------------------------------------ the box at the top left shows the one goal and nothing else
const q0 = UI.quest; UI.quest = function () { const r = q0.apply(this, arguments); const s = S(), box = $('questBox'), qs = $('qSide'); if (!s || !box || !qs || !Game.EP().quests) return r; const w = s.wp && s.wp.q && quests()[s.wp.q];
  if (w) { box.classList.add('sideGoal'); qs.hidden = false; qs.classList.add('goal'); qs.innerHTML = `<b>${esc(w.title)}</b><span>· ${esc(s.wp.n)}에게 가 보기</span>`; } else if (!Game.goalSide()) qs.hidden = true; return r; };
{ const qs = $('qSide'), c0 = qs && qs.onclick; if (qs) qs.onclick = e => { const s = S(); if (s && s.wp && s.wp.q) { e.stopPropagation(); s.wp = null; UI.quest(); sfx('click'); UI.status('pickQuest','이야기를 따라가요','다른 부탁은 지도에서 골라요'); return; } return c0 && c0.call(qs, e); }; }

// ------------------------------------------------------------------ the way on foot: found a little each frame, drawn on both maps
let goalAt = null, job = null, jobFor = null, nextT = 0, wpWas = null;
QM.refresh = function(){ job=jobFor=goalAt=QM.path=null; nextT=0; };
const off = P => { const a = QM.path; let bd = 1e9; for (let i = 0; i < a.length - 1; i++) { const [ax, az] = a[i], dx = a[i + 1][0] - ax, dz = a[i + 1][1] - az, l = dx * dx + dz * dz || 1, t = Math.max(0, Math.min(1, ((P.x - ax) * dx + (P.z - az) * dz) / l)); bd = Math.min(bd, hyp(P.x - ax - dx * t, P.z - az - dz * t)); } return bd; };
const away = () => { const f = (o, k) => !!(G[o] && G[o][k] && G[o][k]()); return f('Cave', 'inside') || f('Caves', 'inside') || f('Homes', 'inside') || f('DW', 'on') || Game.P.x > 1000; };
QM.tick = function () { const s = S(), P = Game.P; if (!s || !J || !J.wayG || Game.mode !== 'play') return; const map = !$('bigmap').hidden; const wk = s.wp ? s.wp.q || 'p' : ''; if (wk !== wpWas) { wpWas = wk; UI.quest(); }
  let tg = map ? Game.target() : Game.curTarget; if (tg && tg.via) { const n = tg.npc && Game.npc(tg.npc), o = n || cur.find(QM.isGoal) || QM.list().find(QM.isGoal); if (o) tg = o; } /* the whole way, not only to the next door */ if (!tg || tg.x === undefined || Game.cineOn || (G.Nav && G.Nav.on()) || P.swim || away() || hyp(tg.x - P.x, tg.z - P.z) < 5) { QM.path = null; job = null; goalAt = null; return; }
  const t = performance.now(), mv = !goalAt || hyp(goalAt[0] - tg.x, goalAt[1] - tg.z) > 6;
  if (job && hyp(jobFor[0] - tg.x, jobFor[1] - tg.z) > 6) job = null;
  if (!job && ((mv && (map || t > nextT)) || (t > nextT && QM.path && off(P) > 9))) { job = J.wayG(tg.x, tg.z); jobFor = [tg.x, tg.z]; }
  if (job) { const lim = t + (map ? 8 : 2); try { let r; do r = job.next(); while (!r.done && performance.now() < lim); if (r.done) { QM.path = r.value && r.value.length > 1 ? r.value : null; goalAt = jobFor; job = null; nextT = performance.now() + 3000; } } catch (e) { console.error('questmap', e); job = null; goalAt = jobFor; QM.path = null; nextT = t + 8000; } }
  const a = QM.path; if (a && !map) { let bi = 0, bd = 1e9; for (let i = 0, n = Math.min(a.length, 14); i < n; i++) { const d = hyp(a[i][0] - P.x, a[i][1] - P.z); if (d < bd) { bd = d; bi = i; } } if (bi > 0 && bd < 7) a.splice(0, bi); } };
UI.footRoute = function (c, toS, w) { const a = QM.path; if (!a || a.length < 2) return false; const tg = Game.curTarget, side = tg && tg.side, P = Game.P; c.save(); c.lineJoin = c.lineCap = 'round'; for (const [col, lw] of [['rgba(20,16,10,.8)', w + 3], [side ? BLUE : tg && tg.wp ? '#ff9a7c' : '#ffd24a', w]]) { c.strokeStyle = col; c.lineWidth = lw; c.beginPath(); const p = toS(P.x, P.z); c.moveTo(p[0], p[1]); for (let i = 1; i < a.length; i++) { const q = toS(a[i][0], a[i][1]); c.lineTo(q[0], q[1]); } c.stroke(); } c.restore(); return true; };
const f0 = UI.frame; UI.frame = function () { const r = f0.apply(this, arguments); try { QM.tick(); } catch (e) { console.error('questmap', e); } return r; };
})(window.G);
