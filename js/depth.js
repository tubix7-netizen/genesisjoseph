/* 약속의 길 — v58m 곁이야기의 깊이 (depth.js)
   부탁 하나가 「일」로 끝나지 않고 「사람」으로 남게 하는 얇은 층이에요. 부탁마다 하는 일은 그 부탁의 파일에 그대로 있고, 여기서는
   ① 오가는 말(way)    함께 걷고 기다리는 동안 그 사람이 속을 조금씩 꺼내요. 놀이는 멈추지 않고 자막으로 흘러요.
   ② 고르기(ask)       한 번은 요셉이 정해요. 어느 쪽도 틀리지 않고, 끝과 뒷이야기와 남는 흔적이 달라져요.
   ③ 뒷이야기(after)   며칠 뒤 그 사람이 먼저 부르고(이름 위 「…」), 그 뒤 어떻게 되었는지 들려줘요.
   ④ 소문(word)        같은 고장 사람들이 그 일을 두고 한마디씩 해요.
   ⑤ 지난 이야기(tale) 메뉴 → 부탁 아래쪽에서, 도운 일을 한 토막 글로 다시 읽어요.
   를 맡아요. 함께 앉아 기다리는 자리와 화면(settle · rise · view), 부탁이 세워 둔 물건의 단단함(solid)도 여기 있어요. 저장: S.flags.dep = { 부탁: { 고른 것…, way: { 걸음: 몇째 줄 }, heard: { 뒷이야기: 들은 날 } } }   끄기: ?depth=0
   성경 사람은 지어낸 말을 하지 않으니, 그들의 부탁에는 이름표 없는 글줄(지문)과 이름 없는 사람의 말만 써요. */
'use strict';
(function (G) {
const Game = G.Game, EP = G.EP && G.EP.joseph, Lf = G.Life, UI = G.UI;
if (!Game || !EP || !Lf || !UI) return;
const QS = EP.quests = EP.quests || {}, OFF = /[?&]depth=0\b/.test(location.search);
const S = () => Game.S(), P = () => Game.P, hyp = Math.hypot, sfx = (n, o) => G.Audio && G.Audio.sfx(n, o);
const idx = k => Game.stepOrder().indexOf(k);
const D = G.Depth = { on: !OFF };

// ------------------------------------------------------------------ 적어 두기
const rec = q => { const f = S().flags, d = f.dep || (f.dep = {}); return d[q] || (d[q] = {}); };
const peek = q => { const s = S(), d = s && s.flags && s.flags.dep; return (d && d[q]) || {}; }; /* (looking does not write anything) */
D.rec = rec;
D.got = (q, k) => peek(q)[k];
D.set = (q, k, v) => { rec(q)[k] = v; return v; };
D.active = q => { const s = S(); return !!(s && s.side && s.side.act && s.side.act[q]); };
D.doneOn = q => { const s = S(), v = s && s.side && s.side.done && s.side.done[q]; return v === undefined ? null : v; };
D.done = q => D.doneOn(q) !== null && D.doneOn(q) !== undefined;
D.days = q => D.done(q) ? S().day - D.doneOn(q) : -1; /* days since it was finished */
const line = (l, nm) => typeof l === 'string' ? { n: nm || '', t: l } : l;
const list = (v, ...a) => typeof v === 'function' ? v(...a) : v;

// ------------------------------------------------------------------ ② 고르기
/* D.ask('부탁', '열쇠', [여는 말…], [{ t: 고를 말, v: 값, r: [돌아오는 말…] }…], 다음(값))
   The answer is kept; neither is wrong. Every spoken line is { n, t, e } or a plain string (a narration line). */
D.ask = function (q, k, lines, opts, then) {
  const ls = lines.map(l => line(l)), last = ls.pop();
  const choose = c => setTimeout(() => {
    D.set(q, k, c.v); const r = list(c.r) || [];
    const go = () => then && then(c.v);
    if (r.length) UI.say(r.map(l => line(l)), go); else go();
  }, 40);
  ls.push(Object.assign({}, last, { choices: opts.map(c => ({ t: c.t, then: () => choose(c) })) }));
  UI.say(ls, null);
};

// ------------------------------------------------------------------ ① 오가는 말
/* D.way('부탁', { who: 사람, name: 자막에 쓸 이름, stage: () => 걸음, lines: { 걸음: [말…] } })
   Said once each, only while that person is within a few steps and nothing else is going on. A line may be ['이름', '말']. */
const WAY = [];
D.way = (q, o) => { WAY.push(Object.assign({ q }, o)); };
let sayT = 0, gapT = 1.5, talker = null;
const free = () => !UI.busy() && !(G.Cine && G.Cine.on) && !Game.cineOn && !UI.inDialog() && !(G.Regard && G.Regard.on) && !(G.Along && G.Along.cur) && !(G.Film && G.Film.saying && G.Film.saying() && !talker);
function speak(o, n, l) {
  const nm = Array.isArray(l) ? l[0] : o.name || n.name, t = Array.isArray(l) ? l[1] : l;
  if (G.Film && G.Film.on && G.Film.sub) {
    sayT = G.Film.sub(nm, t); n.talking = n.walk ? n.talking : true; talker = n;
    if (UI.onLine) try { UI.onLine({ n: n.name, t, along: 1 }); } catch (e) { }
  } else if (Lf.bubble) { sayT = Math.max(2.6, 1.2 + t.length * 0.11); Lf.bubble(o.who, t, sayT); }
}
function wayTick(dt) {
  if (sayT > 0) { sayT -= dt; if (sayT <= 0) { if (talker) { talker.talking = false; talker = null; } gapT = 1.4; } return; }
  if (!free() || (gapT -= dt) > 0) return;
  const p = P();
  for (const o of WAY) {
    if (!D.active(o.q)) continue;
    const k = o.stage(), ls = list(o.lines[k], S()); if (!ls || !ls.length) continue;
    const w = peek(o.q).way, i = (w && w[k]) | 0; if (i >= ls.length) continue;
    const who = list(o.who, S()), n = Game.npc(who); if (!n || !n.vis || hyp(n.x - p.x, n.z - p.z) > (o.r || 6.5)) continue;
    const r = rec(o.q); (r.way || (r.way = {}))[k] = i + 1; speak(Object.assign({}, o, { who }), n, ls[i]); return;
  }
  gapT = 0.5;
}

// ------------------------------------------------------------------ 함께 앉아 기다리는 자리와 화면
/* D.settle(사람, [x, z] 바라볼 것, { act, walk }): that person comes and sits at his shoulder, both facing the same thing, and the view turns to the
   clearest side (no jar or wall before the lens). D.rise(사람) when it is over. */
const clear = (x, z, r) => !Game.solidAt(x, z, r || 0.35);
D.settle = function (who, at, o) {
  o = o || {}; const p = P(), n = who && Game.npc(who), a = Math.atan2(at[0] - p.x, at[1] - p.z); p.face = a; p.vx = p.vz = 0;
  let q = null;
  if (n) {
    for (const [side, d, back] of [[1, 1.25, 0.1], [-1, 1.25, 0.1], [1, 1.5, 0.7], [-1, 1.5, 0.7], [1, 1.9, -0.6], [-1, 1.9, -0.6]]) {
      const x = p.x + Math.cos(a) * d * side - Math.sin(a) * back, z = p.z - Math.sin(a) * d * side - Math.cos(a) * back;
      if (clear(x, z, 0.4) && Math.abs(Game.W().heightAt(x, z) - Game.W().heightAt(p.x, p.z)) < 0.5) { q = [x, z]; break; }
    }
    Game.npcFollow(who, false); n.wander = null; n.lookAt = false; n._set = 1;
    const down = () => { if (n._set) { n.walk = null; n.face = a; n.act = o.act || 'sitg'; } };
    if (q && hyp(n.x - q[0], n.z - q[1]) > 0.5) { if (hyp(n.x - p.x, n.z - p.z) < 14) Game.npcWalk(who, q[0], q[1], down, 1.5); else { Game.npcTo(who, q[0], q[1], a, false); down(); } } else down();
  }
  D.view(p.x, p.z, { see: [at].concat(q ? [q] : []) });
};
D.rise = function (who) { const n = who && Game.npc(who); if (n) { n._set = 0; n.walk = null; if (n.act === 'sitg' || n.act === 'squat') n.act = null; } };
let turn = null;
D.view = function (x, z, o) {
  const W = Game.W(), CAM = Game.CAM; if (!CAM || Game.inCave && Game.inCave()) return; const y = W.heightAt(x, z), R = 4.6, see = (o && o.see) || []; let best = CAM.yaw, bs = -1e9;
  for (let i = 0; i < 24; i++) {
    const a = CAM.yaw + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * Math.PI / 12, ux = Math.sin(a), uz = Math.cos(a); let v = -Math.ceil(i / 2) * 0.05;
    try { v += 3 * Math.min(1, W.ray(x, y + 1.3, z, x + ux * R, y + 1.9, z + uz * R)); } catch (e) { v += 3; }
    for (let k = 2; k <= 7; k++) if (Game.solidAt(x + ux * R * k / 6, z + uz * R * k / 6, 0.35)) v -= k > 3 ? 1.2 : 0.8;
    if (W.heightAt(x + ux * R, z + uz * R) > y + 1.3) v -= 2;
    for (const q of see) { const dx = q[0] - x, dz = q[1] - z, l = hyp(dx, dz) || 1, c = -(dx * ux + dz * uz) / l; v += c > 0.25 ? 0.9 : c * 0.7; }
    if (v > bs) { bs = v; best = a; }
  }
  turn = { a0: CAM.yaw, da: Math.atan2(Math.sin(best - CAM.yaw), Math.cos(best - CAM.yaw)), t: 0 }; CAM.hold = 1; /* (stays until he moves or the player looks around) */
};
function turnTick(dt) {
  if (!turn) return; const I = Game.INPUT || {}, CAM = Game.CAM; if (hyp(I.cx || 0, I.cy || 0) > 0.2 || hyp(I.mx || 0, I.my || 0) > 0.3 || Game.cineOn) { turn = null; return; }
  turn.t += dt; const u = Math.min(1, turn.t / 1.5), k = u * u * (3 - 2 * u); CAM.yaw = turn.a0 + turn.da * k; CAM.hold = 1; if (u >= 1) turn = null;
}

// ------------------------------------------------------------------ 부탁이 세워 둔 물건도 진짜로 거기 있어요
/* D.solid(x, z, { r } 또는 { w, d, a }, { h: 높이, when: s => 있을 때 }): an oven, a stall or a heap of logs put there by an errand is solid like the rest
   of the world: nobody walks through it. It never closes on somebody who is standing in it. */
const SOLID = []; let solidW = null, solidT = 0;
D.solid = (x, z, shape, o) => { SOLID.push(Object.assign({ x, z, shape }, o)); };
const inside = (q, x, z) => { const m = 0.45, c = q.shape; if (c.r) return hyp(x - q.x, z - q.z) < c.r + m; const dx = x - q.x, dz = z - q.z, ca = Math.cos(c.a || 0), sa = Math.sin(c.a || 0); return Math.abs(dx * ca - dz * sa) < c.w / 2 + m && Math.abs(dx * sa + dz * ca) < c.d / 2 + m; };
function solidTick(dt, s) {
  if ((solidT -= dt) > 0) return; solidT = 0.3; const W = Game.W(), p = P(); if (!W || !W.addCol) return;
  if (solidW !== W) { solidW = W; for (const q of SOLID) q.c = null; }
  for (const q of SOLID) {
    let on = true; try { on = !q.when || !!q.when(s); } catch (e) { on = false; }
    if (on && !(q.c && q.c.on) && inside(q, p.x, p.z)) continue; /* (he steps away first) */
    if (!q.c) { if (!on) continue; const y = W.heightAt(q.x, q.z); q.c = W.addCol(Object.assign({ x: q.x, z: q.z, y0: y - 0.3, y1: y + (q.h || 1) }, q.shape)); }
    q.c.on = on;
  }
}

// ------------------------------------------------------------------ ③ 뒷이야기
/* D.after('부탁', { k: 열쇠, who, days: 며칠 뒤, from / until: 이야기 걸음, when(s), prev: 먼저 들어야 하는 뒷이야기, hail: 부르는 말,
     lines: [말…] 또는 (기록, s) => [말…], ask: { k, opts: [고르기…] 또는 (기록) => [고르기…] }, gift: { 물건: 수 }, then(s, 고른 값), tale: '지난 이야기에 덧붙일 글' }) */
const AFTER = D.list = [], DUE = {};
D.after = (q, o) => { AFTER.push(Object.assign({ q, k: '1', days: 2 }, o)); };
function scan() {
  for (const k in DUE) delete DUE[k];
  const s = S(); if (OFF || !s || !s.side || !s.side.done) return; /* (while the story itself is moving nobody calls out to him and no mark shows, but whoever he goes to and speaks with still tells it: they used to give small talk, as if nothing had happened) */
  for (const a of AFTER) {
    const day0 = s.side.done[a.q]; if (day0 === undefined) continue;
    const h = peek(a.q).heard || {}; if (h[a.k] !== undefined || (a.prev && h[a.prev] === undefined)) continue;
    if (s.day - (a.prev ? h[a.prev] : day0) < a.days) continue;
    const at = idx(s.step); if ((a.from && at < idx(a.from)) || (a.until && at > idx(a.until))) continue;
    try { if (a.when && !a.when(s)) continue; } catch (e) { continue; }
    const who = list(a.who, s); if (who && !DUE[who] && Game.npc(who)) DUE[who] = a;
  }
}
D.due = id => DUE[id] || null;
function tell(id) {
  const a = DUE[id], n = Game.npc(id); if (OFF || !a || !n || !n.vis) return false;
  delete DUE[id]; const s = S(), r = rec(a.q); n.talking = true; n.lookAt = true;
  const fin = v => {
    n.talking = false; (r.heard || (r.heard = {}))[a.k] = s.day;
    if (a.gift) for (const k in a.gift) { Game.give(k, a.gift[k], true); if (UI.gain) UI.gain(k, a.gift[k]); }
    if (a.then) try { a.then(s, v); } catch (e) { console.error('depth after', e); }
    sfx('insight', { vol: 0.5 }); if (Game.save) Game.save(true);
  };
  const ls = (list(a.lines, r, s) || []).map(l => line(l, n.name));
  if (a.ask) D.ask(a.q, a.ask.k, ls, list(a.ask.opts, r, s).map(o => Object.assign({}, o, { r: (list(o.r) || []).map(l => line(l, n.name)) })), fin);
  else UI.say(ls, () => fin());
  return true;
}
/* they call out when he comes by, not from across the square, and not again and again */
let hailT = 6; const HAIL = {};
const busy = () => !!(Game.mainBusy && Game.mainBusy());
let woken = null; /* someone shaken awake says his sleepy word first and then the news, instead of falling silent until asked again */
function wokenTick() { if (!woken || !free()) return; const id = woken, n = Game.npc(id), p = P(); woken = null; if (DUE[id] && n && n.vis && !n.sleep && hyp(n.x - p.x, n.z - p.z) < 4) Game.talkTo(id); }
function hailTick(dt) {
  if ((hailT -= dt) > 0 || !free() || busy()) return; hailT = 1.2; const p = P(), s = S(); if (p.ride || (s.q && s.q.riding)) return;
  for (const id in DUE) {
    const a = DUE[id], n = Game.npc(id); if (!n || !n.vis || n.sleep || !a.hail || HAIL[id] === s.day) continue;
    const d = hyp(n.x - p.x, n.z - p.z); if (d > 11 || d < 1.5) continue;
    HAIL[id] = s.day; if (!n.walk) n.lookAt = true; if (Lf.bubble) Lf.bubble(id, a.hail, 3); hailT = 25; return;
  }
}

// ------------------------------------------------------------------ ④ 소문
/* D.word('부탁', 마을 id 들, 말 또는 (기록) => 말): what the neighbours say about it afterwards. { adult, old, kid } or one string. */
const WORD = [];
D.word = (q, where, t) => { WORD.push({ q, where: [].concat(where || []), t }); };
D.gossip = function (n) {
  const s = S(); if (OFF || !s || !G.NpcAI || !G.NpcAI.by) return null;
  const v = n.village || (G.Tales && G.Tales.villageOf ? G.Tales.villageOf(n) : null), id = v && v.id;
  const seen = s.flags.depSaid || (s.flags.depSaid = {});
  const L = WORD.filter(w => D.done(w.q) && D.days(w.q) >= 1 && D.days(w.q) < 40 && (!w.where.length || w.where.includes(id)) && (seen[n.id] || []).indexOf(w.q) < 0 && QS[w.q] && QS[w.q].giver !== n.id);
  if (!L.length) return null;
  const w = L[Math.floor(Math.random() * L.length)], t = list(w.t, peek(w.q), s); if (!t) return null;
  const o = typeof t === 'string' ? { adult: t } : t, tone = G.NpcAI.tone ? G.NpcAI.tone(n) : 'adult', V = [].concat(o[tone] || o.adult), said = rec(w.q).said || (rec(w.q).said = {}), i = said[tone] | 0;
  (seen[n.id] || (seen[n.id] = [])).push(w.q); if (i >= V.length) return null; said[tone] = i + 1; /* each version once: the whole street does not repeat one sentence */
  return G.NpcAI.put ? G.NpcAI.put(V[i], n) : V[i];
};

// ------------------------------------------------------------------ ⑤ 지난 이야기
/* D.tale('부탁', 글 또는 (기록, s) => 글) */
const TALE = {};
D.tale = (q, t) => { TALE[q] = t; };
D.page = function (q) {
  const r = peek(q), s = S(); let t = '';
  try { t = list(TALE[q], r, s) || ''; } catch (e) { console.error('depth tale', q, e); }
  if (!t && G.Strangers && G.Strangers.D && G.Strangers.D[q]) t = (G.Strangers.D[q].mem || '') + '.';
  if (!t) t = QS[q] && QS[q].desc || '';
  for (const a of AFTER) if (a.q === q && a.tale && r.heard && r.heard[a.k] !== undefined) t += ' ' + list(a.tale, r, s);
  return t.trim();
};
D.pages = () => { const s = S(), d = (s && s.side && s.side.done) || {}; return Object.keys(d).filter(q => QS[q]).map(q => ({ id: q, title: QS[q].title, day: d[q], text: D.page(q) })).filter(p => p.text).sort((a, b) => b.day - a.day); };
{ const css = document.createElement('style');
  css.textContent = '.pastTale{margin:0;padding:9px 12px;border-bottom:1px solid rgba(255,235,200,.12)}.pastTale summary{cursor:pointer;font-weight:700;list-style:none;display:flex;justify-content:space-between;gap:10px;min-height:28px;align-items:center}.pastTale summary::-webkit-details-marker{display:none}.pastTale summary::after{content:"펼치기";font-weight:400;font-size:12px;opacity:.6;white-space:nowrap}.pastTale[open] summary::after{content:"접기"}.pastTale p{margin:6px 0 4px;line-height:1.75;font-size:14.5px;opacity:.92;word-break:keep-all}';
  document.head.appendChild(css); }
const esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
UI.questMore = function (body) { /* (js/ui.js calls this at the foot of the errands page) */
  const L = D.pages(); if (!L.length) return;
  body.insertAdjacentHTML('beforeend', `<div class="row"><div class="t"><b>지난 이야기 ${L.length}</b><span>도와준 사람들과 있었던 일이에요. 눌러서 다시 읽어요.</span></div></div>` +
    L.map((p, i) => `<details class="pastTale"${i ? '' : ' open'}><summary>${esc(p.title)}</summary><p>${esc(p.text)}</p></details>`).join(''));
};

// ------------------------------------------------------------------ 끝맺음과 시계
/* rewardOf(s): what they give can follow from how it ended */
/* the wrappers go on at the first frame, after every quest file has put on its own: the news he is waiting to tell comes before anything else */
let worn = false;
function wear() {
  worn = true;
  const talk0 = Lf.talk, mark0 = Lf.mark, complete0 = Lf.complete;
  Lf.talk = function (id) { return tell(id) || talk0.apply(this, arguments); };
  Lf.mark = function (id) { const m = mark0.apply(this, arguments); return m === '?' || !DUE[id] || busy() ? m : '…'; };
  const Pe = G.Persona; if (Pe && Pe.wake) { const wake0 = Pe.wake; Pe.wake = function (n) { const r = wake0.apply(this, arguments), id = n && (n.id || n.d && n.d.id); if (r && id && DUE[id]) woken = id; return r; }; }
  Lf.complete = function (id) { const q = QS[id]; if (q && q.rewardOf) try { q.reward = q.rewardOf(S()); } catch (e) { console.error('depth reward', e); } return complete0.apply(this, arguments); };
}
let scanT = 0, me = null;
const up0 = EP.update; EP.update = function (dt, s) {
  const r = up0 ? up0.apply(this, arguments) : undefined;
  if (!worn) wear();
  if (Game.mode !== 'play' || !s || !s.flags) return r;
  const d = typeof dt === 'number' && dt < 1 ? dt : 1 / 60;
  try { solidTick(d, s); turnTick(d); } catch (e) { if (!D.err) { D.err = 1; console.error('depth', e); } }
  if (OFF) return r;
  if (me !== s) { me = s; scanT = 0; sayT = 0; talker = null; turn = null; woken = null; for (const k in HAIL) delete HAIL[k]; } /* (another save) */
  try { if ((scanT -= d) <= 0) { scanT = 0.8; scan(); } wayTick(d); wokenTick(); hailTick(d); } catch (e) { if (!D.err) { D.err = 1; console.error('depth', e); } }
  return r;
};
})(window.G);
