/* 약속의 길 — camp life: NPC daily schedules, NPC-to-NPC chatter bubbles, NPCs who walk up and talk to you,
   passing travelers, side quests ("부탁"), and simple camera cutscenes. Content comes from the episode (EP.*). */
'use strict';
(function (G) {
const Game = G.Game, PI = Math.PI;
const L = G.Life = {};
const sfx = (n, o) => G.Audio && G.Audio.sfx(n, o);
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

// =================================================================== SPEECH BUBBLES
const bubbles = []; L.hush = () => { for (const b of bubbles) b.t = 0; }; /* v55 at a cut: the words stay with the picture they were said in */
/* v18.34 time to read a line: about 7 Korean letters a second plus a moment to find the bubble (lines vanished before they could be read) */
L.readT = text => Math.min(9, 2.0 + String(text || '').length * 0.14);
L.bubble = function (who, text, dur) { if (/^Z+/i.test(text) && G.DW && G.DW.on && G.DW.on()) return; /* v32 no snoring inside his own dream */ dur = Math.max(dur || 0, L.readT(text));
  const el = document.createElement('div'); el.className = 'bub'; el.textContent = text; el.hidden = true; /* v18.21 shown only once placed over the speaker (it flashed in the top-left corner) */ $('bubbles').appendChild(el);
  for (const b of bubbles) if (b.who === who && b.t > 0.4) b.t = 0.4; /* one bubble per speaker: the old one makes way */
  bubbles.push({ who, el, t: dur });
};
/* 많아야 둘, 가까운 사람부터. 자리를 못 얻은 말은 잠깐 기다렸다가 (그사이 시간이 가지 않아요) 차례가 오면 보여요 */
function roomBubbles(dt) { const R = G.R, UI = G.UI, Rm = G.Room, P = Game.P, L1 = []; Rm.bubs.length = 0;
  for (let i = bubbles.length - 1; i >= 0; i--) { const b = bubbles[i], n = typeof b.who === 'string' ? Game.ENT.npcs[b.who] : b.who; if (b.t <= 0 || !n || n.vis === false || UI.busy()) { b.el.remove(); bubbles.splice(i, 1); continue; } b.n = n; b.d = Math.hypot(n.x - P.x, n.z - P.z); L1.push(b); }
  L1.sort((a, b) => a.d - (a.up ? 3 : 0) - b.d + (b.up ? 3 : 0)); let k = 0;
  for (const b of L1) { const n = b.n; let q = null; if (k < Rm.n && b.d < (k ? 11 : Rm.far) + (b.up ? 2 : 0)) { const s = R.project(n.x, n.y + (n.bubY || 2.55) * (n.scale || 1), n.z, UI.W, UI.H);
      if (s && s[0] > -60 && s[0] < UI.W + 60 || s && b.d < 6) { b.el.hidden = false; if (!b.w) { b.el.style.opacity = 0; const r = b.el.getBoundingClientRect(); if (r.width) { b.w = r.width; b.h = r.height; } }
        const w = b.w || 120, h = b.h || 30; let x = s[0], y = x < -20 || x > UI.W + 20 ? Math.min(s[1], UI.H * 0.42) : s[1]; const tg = typeof b.who === 'string' && UI.tagOf && UI.tagOf(b.who); if (tg && !tg.hidden && tg.style.opacity !== '0') y -= 30;
        q = Rm.seat(b.st || (b.st = {}), Math.max(w / 2 + 6, Math.min(UI.W - w / 2 - 6, x)), y - 8, w / 2, h + 8 /* 꼬리까지 */, [Rm.prompt].concat(Rm.bubs), 240, dt);
        if (q) { const tx = Math.max(20 - w / 2, Math.min(w / 2 - 20, s[0] - q.x)) | 0; if (b.tx !== tx) { b.tx = tx; b.el.style.setProperty('--tx', tx + 'px'); } b.el.style.transform = `translate(${q.x}px,${q.y}px) translate(-50%,-100%) scale(var(--uik,1))`; } } }
    if (q) { k++; b.up = 1; b.t -= dt; b.o = Math.min(1, (b.o || 0) + dt * 6); b.el.style.opacity = Math.min(b.o, b.t * 2); Rm.bubs.push(q); } else { b.el.hidden = true; if (b.st) b.st.on = 0; b.o = 0; b.wait = (b.wait || 0) + dt; if (b.up || b.wait > 2.5) b.t -= dt; b.up = 0; } } }
function drawBubbles(dt) { if (G.Room && G.Room.on) return roomBubbles(dt);
  const mr = ['mapwrap', 'compass', 'toast'].map(k => { const e = bubbles.length && $(k); if (!e || (k === 'toast' ? !e.classList.contains('show') : !e.offsetParent)) return null; const r = e.getBoundingClientRect(); return r.width ? r : null; }).filter(Boolean); /* v49 nor under the map */
  const R = G.R, UI = G.UI, placed = [], qe = bubbles.length ? $('questBox') : null, qb = qe && !qe.hidden && qe.offsetParent ? qe.getBoundingClientRect() : null;
  for (let i = bubbles.length - 1; i >= 0; i--) { const b = bubbles[i]; b.t -= dt; const n = typeof b.who === 'string' ? Game.ENT.npcs[b.who] : b.who;
    if (b.t <= 0 || !n || (n.vis === false) || UI.busy()) { b.el.remove(); bubbles.splice(i, 1); continue; }
    const s = R.project(n.x, n.y + (n.bubY || 2.55) * (n.scale || 1), n.z, UI.W, UI.H); /* (v18.34 bubY: a cat's bubble sits over the cat) */ if (!s || Math.hypot(n.x - Game.P.x, n.z - Game.P.z) > 30) { b.el.hidden = true; continue; }
    b.el.hidden = false; if (!b.w) { const r = b.el.getBoundingClientRect(); if (r.width) { b.w = r.width; b.h = r.height; } }
    /* v18.29 kept on screen, off the quest list, and stacked instead of piled on top of each other */
    let x = s[0], y = x < -20 || x > UI.W + 20 ? Math.min(s[1], UI.H * 0.42) : s[1]; /* 화면 밖에서 하는 말은 머리 높이쯤에 */ const w = b.w || 120, h = b.h || 30; { const tg = typeof b.who === 'string' && UI.tagOf && UI.tagOf(b.who); if (tg && !tg.hidden && tg.style.display !== 'none' && tg.style.opacity !== '0') y -= 30; } /* v18.34 above the name tag, not on it */ x = Math.max(w / 2 + 6, Math.min(UI.W - w / 2 - 6, x)); y = Math.max(h + 52, y); /* (and below the notch) */ { const rb = G.Rail && G.Rail.box; if (rb && x + w / 2 > rb.left - 4 && y - h < rb.bottom && y > rb.top - 4) x = Math.max(w / 2 + 6, rb.left - w / 2 - 6); } /* v18.42 not over the right column (distance, auto, chips) */
    for (const r of mr) if (x + w / 2 > r.left - 6 && x - w / 2 < r.right + 6 && y > r.top - 4 && y - h < r.bottom + 6) { if (r.left - 6 - w > 6 && y < r.bottom) x = r.left - 6 - w / 2; else y = r.bottom + 6 + h; }
    if (qb && x + w / 2 > qb.left && x - w / 2 < qb.right && y > qb.top && y - h < qb.bottom && qb.bottom + 14 + h <= Math.max(s[1] + 46, y + 24)) y = qb.bottom + 14 + h; /* 할 일 상자에 가려 흐려지지 않게 그 아래로 */
    if (UI.offPad) y = UI.offPad(x, y, w / 2, h); /* 단추 위에도 얹지 않아요 */
    for (let k = 0; k < 3; k++) { const hit = placed.find(q => Math.abs(q[0] - x) < (q[2] + w) / 2 && Math.abs(q[1] - y) < (q[3] + h) / 2 + 2); if (!hit) break; y = hit[1] - hit[3] - 4; }
    { const tx = Math.max(20 - w / 2, Math.min(w / 2 - 20, s[0] - x)) | 0; if (b.tx !== tx) { b.tx = tx; b.el.style.setProperty('--tx', tx + 'px'); } } /* v41 the tail points at the one who speaks */
    placed.push([x, y, w, h]); let op = Math.min(1, b.t * 2); if (qb && x + w / 2 > qb.left && x - w / 2 < qb.right && y > qb.top && y - h < qb.bottom) op *= 0.12;
    b.el.style.transform = `translate(${x}px,${y}px) translate(-50%,-100%) scale(var(--uik,1))`; b.el.style.opacity = op; }
}
L.clearBubbles = () => { bubbles.forEach(b => b.el.remove()); bubbles.length = 0; };

// =================================================================== CHATTER (NPC ↔ NPC)
const chat = { t: 4, cool: {}, run: null };
function chatter(dt, S) {
  const EP = Game.EP(), P = Game.P, ENT = Game.ENT;
  if (chat.run) { const r = chat.run; r.t -= dt; if (r.t <= 0) { if (r.i >= r.lines.length) { chat.run = null; return; } const [who, txt] = r.lines[r.i]; const id = who === 0 ? r.a : who === 1 ? r.b : who; L.bubble(id, txt, 3.4); const n = ENT.npcs[id], o = ENT.npcs[id === r.a ? r.b : r.a]; if (n && o && !n.walk && !(Game.rooted && Game.rooted(n))) n.face = Math.atan2(o.x - n.x, o.z - n.z); r.i++; r.t = 3.3; } return; }
  chat.t -= dt; if (chat.t > 0 || !EP.chatter) return; chat.t = 6 + Math.random() * 8;
  const pool = EP.chatter.filter((c, i) => { if ((chat.cool[i] || 0) > S.day * 24 + S.time % 24) return false; if (c.when && !c.when(S, Game)) return false;
    const a = ENT.npcs[c.a], b = c.b ? ENT.npcs[c.b] : null; if (!a || !a.vis || a.talking || (c.b && (!b || !b.vis || b.talking))) return false;
    if (Math.hypot(a.x - P.x, a.z - P.z) > 24) return false; if (b && Math.hypot(a.x - b.x, a.z - b.z) > (c.r || 9)) return false; return true; });
  if (!pool.length) return; const c = pool[Math.floor(Math.random() * pool.length)], idx = EP.chatter.indexOf(c);
  chat.cool[idx] = S.day * 24 + S.time % 24 + (c.cool || 8); // cooldown in game hours
  chat.run = { a: c.a, b: c.b, lines: typeof c.lines === 'function' ? c.lines(S, Game) : c.lines, i: 0, t: 0 };
}

// =================================================================== NPCs WHO COME TO YOU
const appr = { t: 25, cur: null, cool: {} };
function approach(dt, S) {
  const EP = Game.EP(), P = Game.P, ENT = Game.ENT; if (!EP.approach) return;
  if (appr.cur) { const a = appr.cur, n = ENT.npcs[a.id]; if (!n || !n.vis) { appr.cur = null; return; } a.t -= dt;
    const d = Math.hypot(n.x - P.x, n.z - P.z);
    if (G.UI.busy() || (G.Combat && G.Combat.inCombat) || a.t <= 0 || d > 40) { n.walk = null; giveUp(n, a); return; }
    if (d < 2.3) { n.walk = null; appr.cur = null; n.face = Math.atan2(P.x - n.x, P.z - n.z); P.face = Math.atan2(n.x - P.x, n.z - P.z); n.talking = true;
      const r = a.def.say(S, Game, n); if (Array.isArray(r)) G.UI.say(r, () => back(n, a)); else if (typeof r === 'function') r(() => back(n, a)); else back(n, a); return; }
    a.rt -= dt; if (a.rt <= 0) { a.rt = 0.6; const k = 1.6 / Math.max(1, d); Game.npcWalk(a.id, P.x + (n.x - P.x) * k, P.z + (n.z - P.z) * k, null, a.def.speed || 2.6); delete S.npcPos[a.id]; }
    return; }
  appr.t -= dt; if (appr.t > 0) return; appr.t = 12 + Math.random() * 14;
  if (G.UI.busy() || P.spd > 5 || P.act || (G.Combat && G.Combat.inCombat) || Game.cineOn || (G.Build && G.Build.placing) || (Game.SET.chatty || 'off') === 'off') return;
  const now = S.day * 24 + S.time;
  const pool = EP.approach.filter(a => { if (a.once && S.flags['ap:' + a.key]) return false; if ((appr.cool[a.key] || 0) > now) return false; if (a.when && !a.when(S, Game)) return false; const n = ENT.npcs[a.id]; if (!n || !n.vis || n.walk || n.talking || n.follow) return false; const d = Math.hypot(n.x - P.x, n.z - P.z); return d < (a.range || 20) && d > 3.2; });
  if (!pool.length) return; const def = pool[Math.floor(Math.random() * pool.length)], n = ENT.npcs[def.id];
  appr.cool[def.key] = now + (def.cool || 6); if (def.once) S.flags['ap:' + def.key] = 1;
  appr.cur = { id: def.id, def, t: 25, rt: 0, home: [n.x, n.z, n.homeFace] }; L.bubble(def.id, def.call || '야곱!', 2.6); sfx('blip', { vol: 0.6, pitch: 1.3 });
}
function back(n, a) { n.talking = false; if (a.def.stay) return; giveUp(n, a); }
function giveUp(n, a) { appr.cur = null; const h = a.home; if (n.d.sched) { n.schedSlot = -1; return; } Game.npcWalk(n.id, h[0], h[1], () => { n.face = n.homeFace = h[2]; }, 1.8); }

// =================================================================== DAILY SCHEDULES
const atHomeSpawn = n => { const v = n.d.village, h = v && n.d.folk && v.homes && v.homes[n.d.folk.home || 0]; return !!h && Math.hypot(n.x - (h.x === undefined ? h[0] : h.x), n.z - (h.z === undefined ? h[1] : h.z)) < 1.2; };
function schedules(S) {
  const ENT = Game.ENT, hr = S.time % 24;
  let departures = 0;
  for (const id in ENT.npcs) { const n = ENT.npcs[id], sc = n.d.sched; if (!sc || n.walk?.yieldDoor || n.follow || n.talking || n.exchange || n._chat || n.pass || n._vil || n._rain /* v18.92 sheltering from the rain (rainfolk.js) */ || (appr.cur && appr.cur.id === id) || (G.NpcAI && G.NpcAI.busyId && G.NpcAI.busyId() === id) || n.d.show && !n.d.show(S, Game)) continue;
    const needed = Game.questNeed && Game.questNeed(id);
    const duty = needed && n.d.folk && n.d.folk.questShifts;
    if (needed && !duty) { if (n.schedHidden || !n.schedHeld && !n.walk && !(n.schedSlot >= 0) && atHomeSpawn(n)) { /* v58z also one who was needed from the first moment: he began in the middle of his house box */ n.schedHidden = false; n.schedSlot = -1; const hd = G.Night && G.Night.doorOfFolk(n); if (hd) Game.npcTo(id, hd[0], hd[1], hd[2], false); } if (n.schedHeld || (n.walk && n.d.folk && n.schedHome)) { n.walk = null; } n.schedHeld = 1; continue; } if (n.schedHeld) { n.schedHeld = 0; n.schedSlot = -1; } /* v18.35 needed by a quest: stays out until it is done */
    const list = duty || (typeof sc === 'function' ? sc(S, Game) : sc); if (!list || !list.length) continue;
    let k = list.length - 1; for (let i = 0; i < list.length; i++) if (hr >= list[i][0]) k = i; // last slot whose hour has passed (wraps from previous day)
    const key = list[k]._k || (list[k]._k = list[k].join(',')); /* v18.40 no new string per person per frame */ if (n.schedSlot === k && n.schedKey === key&&(!n.seatWait||(hr<n.seatWait&&n.seatWait-hr<.16))) continue;
    // Stagger simultaneous departures after a time jump or a change of weather.
    // Leave the old slot untouched so the next short tick picks up where we stopped.
    if (n.d.folk && n.d.route && n.near && !Game.Q.firstFrame && departures >= 3) { L.schT = 0.12; continue; }
    n.schedSlot = k; n.schedKey = key; n.seatWait=0;
    const [h, x, z, face, mode] = n.d.folk && G.NpcAI ? G.NpcAI.destination(n, list[k]) : list[k]; n.sit = false; n.act = null; n.schedHidden = false; n.wander = null; n.schedHome = mode === 'hide';
    const wantsSeat=mode==='sit';
    if(wantsSeat&&G.Seats?.busy(x,z,n)){
      // No open place now. Try again later without displacing the person there.
      n.walk=null;n.seatWait=hr+.12;continue;
    }
    const arrive = () => {
      if(wantsSeat&&G.Seats?.busy(x,z,n)){n.seatWait=hr+.12;return;}
      // The walk controller can also stop after a failed route. Do not disappear
      // in the middle of a street or begin work far away from the assigned station.
      if (n.d.folk && Math.hypot(n.x - x, n.z - z) > 1.35) return;
      n.face = n.homeFace = face || 0; if (mode === 'sit') { if (n.d.folk) n.act = 'sitg'; else n.sit = true; } /* v18.34 villagers sit on the ground (the chair pose floated on nothing) */ else if (mode === 'hide') { Game.npcTo(id, x, z, face, false); n.schedHidden = true; } else if (mode && mode.startsWith('act:')) n.act = mode.slice(4); else if (mode && mode.startsWith('wander')) n.wander = { r: +(mode.split(':')[1] || 4), cx: x, cz: z, tx: null, wait: 1 }; };
    const d = Math.hypot(n.x - x, n.z - z);
    // Beyond the NPC simulation radius a walk never advances. Resolve distant village
    // routines at their posts without running path searches for every town on the map.
    const far = n.d.folk && !n.near && !Game.cineOn && !Game.cineCam &&
      Math.hypot(n.x - Game.P.x, n.z - Game.P.z) > 100 && Math.hypot(x - Game.P.x, z - Game.P.z) > 100;
    if (d < 0.6 || Game.Q.firstFrame || far) { Game.npcTo(id, x, z, face, false); arrive(); }
    else {
      if (n.d.folk && n.d.route && n.near) departures++;
      Game.npcWalk(id, x, z, arrive, n.d.walkSp || 1.7, n.d.route ? n.d.route(n, x, z) : null);
      if(wantsSeat&&n.walk)n.walk.toSeat=true;
    }
    delete S.npcPos[id];
  }
}

// =================================================================== TRAVELERS
const trav = { t: 60, cur: null, n: 0 };
function travelers(dt, S) {
  const EP = Game.EP(), P = Game.P; if (!EP.travelers) return;
  if (trav.cur) { const c = trav.cur, n = Game.ENT.npcs[c.id]; if (!n) { trav.cur = null; return; } c.life -= dt;
    if (c.st === 'come' && !n.walk) { c.st = 'wait'; c.wt = 40; }
    if (c.st === 'wait') { c.wt -= dt; const d = Math.hypot(n.x - P.x, n.z - P.z); if (!c.met && d < 26 && !G.UI.busy() && !appr.cur && !(G.Combat && G.Combat.inCombat)) { c.met = true; appr.cur = { id: c.id, def: { say: (S2, G2, nn) => c.def.say(S2, G2, nn, c), call: c.def.call || '여보세요, 젊은이!', stay: true }, t: 30, rt: 0, home: [n.x, n.z, n.face] }; L.bubble(c.id, c.def.call || '여보세요, 젊은이!', 2.6); }
      if (c.wt <= 0 || c.done) { c.st = 'leave'; Game.npcWalk(c.id, c.from[0], c.from[1], () => { c.st = 'gone'; }, 2.2); } }
    if (c.st === 'gone' || c.life <= 0) { Game.removeNPC(c.id); trav.cur = null; }
    return; }
  trav.t -= dt; if (trav.t > 0) return; trav.t = 70 + Math.random() * 90;
  if (G.UI.busy()) return; const now = S.day * 24 + S.time;
  const pool = EP.travelers.filter(t => (!t.when || t.when(S, Game)) && !(t.once && S.flags['tv:' + t.key]) && ((S.q.tvCool || {})[t.key] || 0) <= now);
  if (!pool.length) return; const def = pool[Math.floor(Math.random() * pool.length)];
  const spot = typeof def.at === 'function' ? def.at(S, Game) : def.at; if (!spot) return; const [fx, fz, tx, tz] = spot; if (Math.hypot(tx - P.x, tz - P.z) > 70) return;
  S.q.tvCool = S.q.tvCool || {}; S.q.tvCool[def.key] = now + (def.cool || 30); if (def.once) S.flags['tv:' + def.key] = 1;
  const id = 'trv' + (++trav.n); Game.spawnNPC({ id, name: def.name, look: def.look, x: fx, z: fz, face: 0, prop: def.prop, noTalk: false, trav: true });
  Game.npcWalk(id, tx, tz, null, 2.1); trav.cur = { id, def, from: [fx, fz], st: 'come', life: 260, met: false };
}
L.travelerDone = () => { if (trav.cur) trav.cur.done = true; };
L.approaching = () => !!appr.cur;

// =================================================================== SIDE QUESTS
const QS = () => Game.EP().quests || {};
const side = S => S.side || (S.side = { act: {}, done: {}, track: null });
L.active = S => Object.keys(side(S).act).filter(id => QS()[id]);
L.qOk = (S, id) => { const q = QS()[id]; const st = side(S).act[id]; return q.obj.every(o => o.ok(S, Game, st)); };
L.avail = (S, id) => { const q = QS()[id], sd = side(S); if (sd.act[id]) return false; if (!q.main && Game.mainBusy && Game.mainBusy()) return false; /* v18.35 while the story itself is moving, side errands wait (they tangled with it) */ const dn = sd.done[id]; if (dn !== undefined && !(q.repeat && S.day - dn >= q.repeat)) return false; return !q.when || q.when(S, Game); };
L.mark = function (id) { const S = Game.S(); if (!S || !Game.EP().quests) return null; for (const qid of L.active(S)) if (QS()[qid].giver === id && L.qOk(S, qid)) return '?'; for (const qid in QS()) if (QS()[qid].giver === id && !QS()[qid].hidden && L.avail(S, qid)) return '!'; return null; };
/* v49 an errand somebody has, whether or not the story leaves room for it just now (for the map) */
L.waiting = (S, id) => { const q = QS()[id], sd = side(S); if (sd.act[id] || q.main) return false; const dn = sd.done[id]; if (dn !== undefined && !(q.repeat && S.day - dn >= q.repeat)) return false; try { return !q.when || !!q.when(S, Game); } catch (e) { return false; } };
L.accept = function (id) { const S = Game.S(), q = QS()[id], st = { day: S.day, kills: Object.assign({}, S.hero.kills), fish: Object.assign({}, S.hero.fish), got: Object.assign({}, S.stats.got), stats: { fish: S.stats.fish || 0, butchered: S.stats.butchered || 0 } };
  side(S).act[id] = st; side(S).track = id; side(S).goal = 'side'; S.wp = null; /* v49 what he has taken on is the one goal */ Game.sendHome && Game.sendHome(); if (q.start) q.start(S, Game, st); sfx('quest'); if (G.UI.pop) G.UI.pop('부탁을 맡았어요', q.title, 'star'); else G.UI.toast(`부탁을 맡았어요 · ${q.title}`); G.UI.quest(); if(G.Still)G.Still.hud=Math.max(G.Still.hud,9); if(Game.S()===S&&!Game.cineOn)Game.save(true);
  setTimeout(() => G.UI.tipOnce && G.UI.tipOnce('goalSide', '맡은 부탁이 목표가 됐어요 · 집중하면 푸른 빛이 안내해요 · 왼쪽 위 부탁 줄을 누르면 이야기로 돌아가요', true), 2800); }; // v18.13b a new request becomes the goal (blue)
L.complete = function (id) {
  const S = Game.S(), q = QS()[id], rw = q.reward || {}, sd = side(S);
  if (q.take) for (const k in q.take) Game.take(k, q.take[k]);
  delete sd.act[id]; sd.done[id] = S.day; if (sd.track === id) { sd.track = L.active(S)[0] || null; if (sd.goal === 'side') sd.goal = 'main'; }
  if (rw.silver) Game.silver(rw.silver); if (rw.items) for (const k in rw.items) Game.give(k, rw.items[k]); if (rw.gear) G.Combat.giveGear(rw.gear);
  if (rw.xp) Game.addXP(rw.xp); if (rw.trust) Game.trust && Game.trust(rw.trust); if (rw.heart) Game.heart && Game.heart(rw.heart);
  if (rw.insight) setTimeout(() => Game.insight(rw.insight, q.title), 400);
  if (q.finish) q.finish(S, Game); Game.stat('quests'); sfx('quest'); if (G.UI.pop) G.UI.pop('부탁 완료!', q.title + (rw.silver ? ` · 은 ${rw.silver}` : ''), 'coin'); G.UI.quest(); Game.save(true); Game.checkStep();
};
const sideDone = (S, id) => !!(S.side && S.side.done && S.side.done[id] !== undefined);
L.talk = function (npcId) {
  const S = Game.S(), N = Game.ENT.npcs[npcId], nm = N ? N.name : '';
  const done = () => { if (N) N.talking = false; };
  const mine = L.active(S).filter(qid => QS()[qid].giver === npcId);
  // 1) hand in finished requests
  for (const qid of mine) { const q = QS()[qid]; if (L.qOk(S, qid)) { G.UI.say((typeof q.done === 'function' ? q.done(S, Game) : q.done).map(l => fix(l, nm)), () => { L.complete(qid); done(); }); return true; } }
  // 2) offer: story-critical requests first, then a reminder of one in progress, then other requests
  const avail = Object.keys(QS()).filter(qid => QS()[qid].giver === npcId && L.avail(S, qid)).sort((a, b) => ((QS()[b].main ? 2 : 0) + (sideDone(S, b) ? 0 : 1)) - ((QS()[a].main ? 2 : 0) + (sideDone(S, a) ? 0 : 1))); /* v18.62 story first, then a request never done before, then the repeatable ones */
  const offer = qid => { const q = QS()[qid]; let lines = (typeof q.offer === 'function' ? q.offer(S, Game) : q.offer).map(l => fix(l, nm));
    { const sn = S.flags.qSeen || (S.flags.qSeen = {}); if (sn[qid] && lines.length > 1) lines = [lines[lines.length - 1]]; sn[qid] = 1; } /* v18.60 heard once: next time only the ask itself, not the whole story again */
    const oc = L.chatWith(npcId, done), other = oc ? () => oc() : null; /* v18.56 an errand never shuts out a plain talk (a father is not only someone who sends you on errands) · v18.60 straight into the talk */
    lines.push({ n: Game.EP().hero, t: '어떻게 할까?', choices: [{ t: `맡겠습니다 · ${q.title}`, then: () => L.accept(qid) }].concat(other ? [{ t: '이야기 나누기', then: other }] : []).concat([{ t: '다음에 하겠습니다' }]) }); /* v18.60 three at most: take it on · just talk · later */
    G.UI.say(lines, done); return true; };
  if (avail.length && QS()[avail[0]].main) return offer(avail[0]);
  for (const qid of mine) { const q = QS()[qid]; if (q.prog) { /* v18.60 a reminder of the errand, then the person is still someone to talk with (it used to end there every time) */
      const pl = fix(typeof q.prog === 'function' ? q.prog(S, Game) : q.prog, nm), chatF = L.chatWith(npcId, done);
      G.UI.say([Object.assign({}, pl, { choices: [].concat(chatF ? [{ t: '이야기 나누기', then: chatF }] : [], [{ t: chatF ? '떠나기' : '알겠어요', then: done }]) })], null); return true; } }
  if (avail.length) return offer(avail[0]);
  return false;
};
/* v18.60 the plain talk with someone (their own menu if the story gave them one, else the 친밀도 talk) — for 「이야기 나누기」 under an errand */
L.chatWith = function (npcId, done) { const N = Game.ENT.npcs[npcId], E = Game.EP(); if (!N || N.d.animal) return null; if (E.talk && E.talk[npcId]) return () => setTimeout(() => E.talk[npcId](Game.S(), Game), 40);
  if (N.d.folk && G.NpcAI && G.NpcAI.folkChat) return () => { N.talking = true; G.NpcAI.folkChat(N); };
  if (G.Bond && !N.d.noBond) return () => { N.id = npcId; N.talking = true; if (G.Bond.chat) G.Bond.chat(N, done); else G.Bond.talk(N, null, done); }; return null; };
L.questTalk = L.talk; /* v18.51 the request engine itself, for wrappers that answer some people first (js/sagas.js) */
function fix(l, nm) { return typeof l === 'string' ? { n: nm, t: l } : l; }
L.tracked = function (S) { const sd = side(S); const id = sd.track && sd.act[sd.track] ? sd.track : L.active(S)[0]; return id ? { id, q: QS()[id], st: sd.act[id] } : null; };
L.track = id => { side(Game.S()).track = id; G.UI.quest(); };
L.goal = (id) => { const sd = side(Game.S()); if (id) { sd.track = id; sd.goal = 'side'; } else sd.goal = 'main'; G.UI.quest(); }; // v18.13 null → the story (gold), id → that side quest (blue)
L.onKill = function () { G.UI.quest(); };
// counters relative to when the quest was accepted
L.killsSince = (st, sp) => { const S = Game.S(); const sps = Array.isArray(sp) ? sp : [sp]; let n = 0; for (const k of sps) n += (S.hero.kills[k] || 0) - ((st && st.kills[k]) || 0); return n; };
L.fishSince = (st) => (Game.S().stats.fish || 0) - ((st && st.stats.fish) || 0);
L.gotSince = (st, k) => (Game.S().stats.got[k] || 0) - ((st && st.got[k]) || 0);

// =================================================================== CUTSCENES
/* shot: { cam:[x,y,z]|fn(t), cam2, look, look2, dur, fov, fov2, ease:'lin'|'in'|'out',  t (subtitle), n (speaker), e (emotion), ref,
           fn(S,G) at start, each(t,S,G) per frame, hour, hold, min, fadeIn, fadeOut (s), black (whole shot black), title, sub (big centred
           card), shake, music (track key or null to clear), sfx: name | [name, opts] }
   「장면 건너뛰기」 runs the remaining shots'
   fn() in order so the story state ends up exactly as if the scene had played. */
const Cine = G.Cine = { on: false };
/* v18.38 a shot with `ask: [{ t, fn }]` waits for the player: buttons over the film, nothing else on screen changes (skipping the scene takes no choice) */
function askOff() { const a = document.getElementById('cineAsk'); if (a) a.remove(); }
function askOn(sh) { askOff(); const el = document.createElement('div'); el.id = 'cineAsk'; el.innerHTML = sh.ask.map((c, i) => `<button class="choice" data-i="${i}">${c.t}</button>`).join(''); const pick = i => { if (!sh.ask) return; /* v18.48 a second event of the same tap */ const c = sh.ask[i]; askOff(); if (c && c.fn) { try { c.fn(Game.S(), Game); } catch (e) { console.error('cine ask', e); } } sfx('blip', { vol: 0.5 }); sh.ask = null; sh.hold = false; Cine.t = 1e4; }; el.addEventListener('pointerdown', e => { e.stopPropagation(); e.preventDefault(); const b = e.target.closest('button'); if (b) pick(+b.dataset.i); }); el.addEventListener('click', e => { e.stopPropagation(); const b = e.target.closest('button'); if (b) pick(+b.dataset.i); }); document.body.appendChild(el); sh.hold = true; Cine.pick = pick; }
{ const css = document.createElement('style'); css.textContent = '#cineAsk{position:fixed;left:16px;right:16px;bottom:calc(env(safe-area-inset-bottom,0px) + 34%);z-index:9500;display:flex;flex-direction:column;gap:10px;align-items:center}#cineAsk button{width:min(340px,100%);padding:14px 16px;border-radius:12px;border:1px solid rgba(255,217,138,.7);background:rgba(12,16,32,.82);color:#ffe9b8;font-size:16px;font-family:inherit}'; document.head.appendChild(css); }
{ const css = document.createElement('style'); css.textContent = '#cineTitle.part{top:20%}#cineTitle.part b{font-size:clamp(19px,5.2vw,32px);letter-spacing:.06em}#cineTitle.part::before,#cineTitle.part::after{display:none}#cineTitle.part.show b{animation:cfSheen 4.6s ease-out forwards}#cineTitle.part span{white-space:pre-line;letter-spacing:.08em;line-height:1.7}#cineTitle.part span:empty{display:none}'; document.head.appendChild(css); }
addEventListener('keydown', e => { if (!document.getElementById('cineAsk') || !Cine.pick) return; if (e.code === 'KeyE' || e.code === 'Enter' || e.code === 'Digit1') { e.stopPropagation(); Cine.pick(0); } else if (e.code === 'Digit2') { e.stopPropagation(); Cine.pick(1); } }, true);
Cine.play = function (shots, done, opt) {
  opt = opt || {}; const Vl = G.Veil, inPlay = Game.mode === 'play' && !Cine.hold, chain = !!(G.Seam && G.Seam.recent()) || Game.cineOn, vf = shots.filter(Boolean)[0]; let vs = null; // v47 js/veil.js
  if (Vl && inPlay && vf && !opt.cut && (!chain || vf.fadeIn || vf.black)) { const gd = Vl.gd; if (Vl.take()) vs = gd || Vl.stand(); /* (a step that has just begun may already have moved them: the picture is from before) */ } else if (Vl && Vl.up() && Vl.dark && !Cine.hold) { Vl.dark = false; Vl.show(0.5, true); } else if (Vl && chain) Vl.drop();
  // A black end card already owns the outgoing frame. Do not
  // cross-fade a freshly staged play camera on top of the incoming black.
  if (Vl && (vf?.black || vf?.fadeIn) && Vl.solid) { Vl.drop(); vs=null; }
  /* v59 the last thing his hands did in play (picking up, pouring) ends where the film begins; opt.act keeps it */
  { const P = Game.P; if (P && P.act && !P.board && !opt.act && !(G.Labor && G.Labor.on) && !(G.Combat && G.Combat.fish)) { P.act = null; P.actProp = null; } }
  if (G.Shot) G.Shot.reset();
  // Glide from play only if the first setup has a short, unobstructed approach.
  { const f0 = shots.filter(Boolean)[0], CM = Game.CAM, bi = opt.blendIn === undefined ? 0.6 : opt.blendIn; Cine.enter = !opt.cut && !(G.Seam && G.Seam.recent()) && bi > 0 && f0 && !f0.black && !f0.title && !f0.fadeIn && !Cine.hold && Game.mode === 'play' && !Game.cineOn ? { x: CM.x, y: CM.y, z: CM.z, lx: CM.lx === undefined ? CM.tx : CM.lx, ly: CM.ly === undefined ? CM.ty : CM.ly, lz: CM.lz === undefined ? CM.tz : CM.lz, fov: CM.fov || 0.9, dur: bi } : null; }
  // Let the new chapter own its title. Keep cleanup and the dark cut when
  // a transition in the original script already contained a second title.
  const cards=Game.EP()?.chapterCards;
  if(G.Chapters && G.Opening && cards)shots=shots.map(sh=>{
    if(!sh?.black || !sh.title || !Object.values(cards).some(c=>c.title===sh.title))return sh;
    return {...sh,title:'',sub:'',dur:.33};
  });
  const first=Game.CAM;
  Cine.lastCam=[first.x,first.y,first.z];
  Cine.lastLook=[first.lx??first.tx,first.ly??first.ty,first.lz??first.tz];
  Cine.on = true; Game.cineOn = true; Cine.shots = shots.filter(Boolean); Cine.i = -1; Cine.done = done; Cine.opt = opt; Cine.T = 0;
  const tap=$('cine').querySelector('.ctap');
  if(tap)tap.hidden=document.body.classList.contains('savoring')||!G.UI.firstLesson('advance');
  document.body.classList.add('cine'); { const cn = $('cine'); cn.classList.add('pre'); cn.hidden = false; void cn.offsetWidth; cn.classList.remove('pre'); } $('cineSkip').hidden = true; G.UI.hint && G.UI.hint(null); next();
  if (vs && Cine.on) { const en = Cine.enter, s0 = Cine.shots[0], val = v => typeof v === 'function' ? v(0) : v; let c = null, l = null; try { c = en && val(s0.cam); l = en && val(s0.look); } catch (e) { }
    if (en && c && l && !Vl.moved(vs) && !Vl.held() && Math.hypot(en.x-c[0],en.y-c[1],en.z-c[2])<2.15 && Vl.turn(en,{x:c[0],y:c[1],z:c[2],lx:l[0],ly:l[1],lz:l[2]})<.48) Vl.drop(); // near, and nobody has moved: the camera simply glides in
    else { Cine.enter = null; Vl.show(s0.fadeIn || s0.black ? 0.4 : 0.5, true); } }
};
function finish() {
  const Vl = G.Veil, dark = +($('cineFade').dataset.o || 0) > 0.5, vs = Vl && !Vl.up() ? (Vl.take(dark) ? Vl.stand() : null) : null; // v47
  askOff();
  { const gr = $('cineGrade'); if (gr) gr.style.opacity = 0; const cn = $('cine'); cn && cn.classList.remove('nobars'); }
  if (G.Shot && G.Shot.hideDbg) G.Shot.hideDbg();
  // v16.6 Cine.hold: a chain of cutscenes (e.g. the road to Egypt) stays behind a black screen between scenes
  if (Cine.hold) { if (vs && !dark) Vl.show(0.4, true); Cine.on = false; Game.cineOn = true; Cine.holdT = 0; setFade(1); titleCard(null); $('cineBox').hidden = true; const d = Cine.done; Cine.done = null; if (G.Combat) G.Combat.busy = false; d && d(); return; }
  const cc = Game.cineCam, fd = $('cineFade'); if (cc && cc.x !== undefined && !(fd && +fd.dataset.o > 0.05)) Game.camBlend = { x: cc.x, y: cc.y, z: cc.z, lx: cc.lx, ly: cc.ly, lz: cc.lz, fov: cc.fov || 0.9, t: 0, dur: 0.85 }; // v16.8 ease back into play
  Cine.on = false; Game.cineOn = false; Game.cineCam = null; Cine.speaker = undefined; document.body.classList.remove('cine'); $('cine').hidden = true; setFade(0); titleCard(null);
  const d = Cine.done; Cine.done = null; if (G.Combat) G.Combat.busy = false; Game.snapCam && Game.snapCam(); d && d();
  const last = Cine.shots[Cine.shots.length - 1], home = Cine.home && last && last.home && !dark && !Cine.on ? Cine.home : null; Cine.home = null;
  if (vs) { const moved = Vl.moved(vs); if (Cine.on || Game.cineOn) { if (Vl.ready) Vl.drop(); } else if (home && !Vl.jumped(vs)) Vl.drop(); else if (dark || Vl.held() || moved || G.UI.inDialog()) { Vl.show(dark ? 0.6 : moved ? 0.55 : 0.4); Vl.dark = dark; Vl.jump = moved && !dark; /* js/seam.js does not hold the old camera then: nobody is seen jumping through it */ } else Vl.drop(); }
  Cine.landed = home && !(Vl && Vl.up()) ? 1 : 0;
}
/* v17.7 P3: colour grade per shot. shot.grade = a preset name or { c: 'rgba(...)', blend: 'soft-light', vig: 0..1, a: 0..1 }; a spoken shot without one gets a light
   grade from its feeling (shot.e) unless Settings → 연출 색감 is off. Shots with grade:'none' clear it. */
const GRADE = { dawn: { c: 'rgba(255,176,96,.22)', blend: 'soft-light', vig: 0.15 }, noon: { c: 'rgba(255,244,214,.06)', blend: 'soft-light', vig: 0.08 }, dusk: { c: 'rgba(255,118,58,.26)', blend: 'soft-light', vig: 0.28 },
  night: { c: 'rgba(40,64,132,.30)', blend: 'multiply', vig: 0.35 }, grief: { c: 'rgba(112,134,168,.34)', blend: 'color', vig: 0.34 }, hope: { c: 'rgba(255,214,140,.22)', blend: 'soft-light', vig: 0.1 }, dread: { c: 'rgba(18,72,62,.32)', blend: 'multiply', vig: 0.5 } };
const EGRADE = { sad: 'grief', cry: 'grief', weary: 'grief', fear: 'dread', cold: 'dread', happy: 'hope', tender: 'hope', awe: 'dawn' };
function applyGrade(sh) {
  const el = $('cineGrade'); if (!el) return; let g = sh.grade, k = 1;
  if (g === undefined && sh.e && sh.t && Game.SET.cgrade !== 'off') { g = EGRADE[sh.e]; k = 0.55; } // (feelings: a gentler tint)
  if (typeof g === 'string') g = g === 'none' ? null : GRADE[g]; if (!g || (sh.black && !sh.grade)) { el.style.opacity = 0; return; }
  const al = Math.min(1, (g.a === undefined ? 1 : g.a) * k); el.style.mixBlendMode = g.blend || 'soft-light';
  el.style.background = `radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) ${Math.round((1 - (g.vig || 0)) * 62)}%, rgba(0,0,0,${((g.vig || 0) * 0.9).toFixed(2)}) 100%), ${g.c}`; el.style.opacity = al;
}
function next() {
  askOff(); { const b = $('cineBox'); if (b) b.classList.remove('wait'); } Cine.i++; const sh = Cine.shots[Cine.i];
  if (!sh) { finish(); return; }
  Cine.pending=true; Cine.rail=null; Cine.fw=0; if (Cine.enter && Cine.enter.checked) Cine.enter = null; /* v59 a glide into the last take ends with that take: carried into the next one (a take skipped while it still ran) it dragged the lens back through the people of the new picture */
  if(sh.black||sh.fadeIn)setFade(1);
  Cine.t = 0; const prev = Cine.shots[Cine.i - 1], snap = walkSnap(prev);
  if (sh.fn) { try { sh.fn(Game.S(), Game); } catch (e) { console.error('cine fn', e); } } if (sh.at) Object.assign(sh, sh.at(Game.S(), Game)); if (sh.hour !== undefined) Game.S().time = Game.clockTo(Game.S(), sh.hour, sh.hour < 12);
  { const cn = $('cine'); cn.classList.toggle('nobars', sh.bars === false); applyGrade(sh); }
  if (G.Shot) { G.Shot.auto(sh); G.Shot.prepare(sh, Cine.i); } // v17.6 P1: a `shot:` (who, how) becomes live cam/look functions; it counts as a new camera for walkInstead
  if (snap) walkInstead(snap, sh);
  /* shot.home = true | [x, z, face]: the take settles into the very picture play goes on with (he stands there, the camera behind him) */
  Cine.home = null; if (sh.home && Game.playView) { const P = Game.P, h = Array.isArray(sh.home) ? sh.home : [P.x, P.z, P.face], v = Game.playView(h[0], h[1], h[2]); if (v) { sh.cam2 = v.cam; sh.look2 = v.look; sh.fov2 = v.fov; sh.keepFrame = true; Cine.home = h; if (!sh.each && Array.isArray(sh.home)) Game.teleport(h[0], h[1], h[2]); if (sh.cam === undefined || sh.look === undefined) { const s = Math.sin(h[2]), c = Math.cos(h[2]); sh.cam = [v.cam[0] - s * 2.2 + c * 0.9, v.cam[1] + 1.1, v.cam[2] - c * 2.2 - s * 0.9]; sh.look = v.look.slice(); if (sh.fov === undefined) sh.fov = v.fov * 0.94; } } }
  if (sh.music !== undefined) Game.musicOverride = sh.music || null;
  if (sh.sfx) { const [nm, o] = Array.isArray(sh.sfx) ? sh.sfx : [sh.sfx, {}]; sfx(nm, o); }
  if (sh.shake && (typeof sh.shake !== 'number' || sh.shake >= 0.4)) G.haptic && G.haptic('thud');
  $('cineN').textContent = sh.n || ''; $('cineN').hidden = !sh.n; $('cineT').textContent = sh.t || ''; $('cineR').textContent = sh.ref || ''; $('cineBox').hidden = !sh.t;
  Cine.speaker = sh.voiceOver ? '' : sh.t ? (sh.n || '') : undefined;
  if (G.Actor && G.Actor.start) G.Actor.start(sh.n, sh.t, sh.ref, sh.e);
  if (G.Dub && G.Dub.line) { if (sh.t) G.Dub.line(sh.n, sh.t); else G.Dub.stop && G.Dub.stop(); }
  if (Cine.onShot && sh.t && sh.n) { try { Cine.onShot(sh); } catch (e) { } } /* v18.49 js/voice.js */
  titleCard(sh.title ? sh : null);
  if (sh.t) sfx(sh.n ? 'blip' : 'page', { vol: 0.5 });
  if (sh.ask) askOn(sh);
}
/* v17.0 컷신 순간이동 → 걷기: a shot's fn often moves people with npcTo. Behind a cut that is invisible, but when the camera
   carries on (the shot has no new camera, or one within 1.5 m of the last) people used to jump. Then anyone who moved 0.4-9 m
   and is on screen walks there instead (and turns to the facing the shot asked for when they arrive). Skipping the scene still
   places everyone at once (skipAll does not come through here). */
function walkSnap(prev) { if (!prev || prev.black || prev.fadeOut || !Game.cineCam) return null; const m = new Map(), cc = Game.cineCam;
  for (const id in Game.ENT.npcs) { const n = Game.ENT.npcs[id]; if (n.d.animal || n.pass || n.follow || n.vis === false || !n.near) continue;
    if (Math.hypot(n.x - cc.x, n.z - cc.z) > 32) continue; m.set(id, { x: n.x, z: n.z, y: n.y, face: n.face }); } return m; }
function walkInstead(snap, sh) {
  if (sh.black || sh.fadeIn || sh.title || sh.cut) return; const S = Game.S();
  if (sh.cam !== undefined) { const c0 = typeof sh.cam === 'function' ? null : sh.cam, cc = Game.cineCam, lc = cc && [cc.x, cc.y, cc.z]; if (!c0 || !lc || Math.hypot(c0[0] - lc[0], c0[1] - lc[1], c0[2] - lc[2]) > 1.5) return; }
  for (const [id, o] of snap) { const n = Game.ENT.npcs[id]; if (!n || n.walk || n.vis === false) continue; const d = Math.hypot(n.x - o.x, n.z - o.z); if (d < 0.4 || d > 9) continue;
    const tx = n.x, tz = n.z, tf = n.face; n.x = o.x; n.z = o.z; n.y = o.y; n.face = o.face; n.col.x = o.x; n.col.z = o.z;
    const em = n.emote && !n.emote.idle ? n.emote : null, si = n.sit, ac = n.act; Game.npcWalk(id, tx, tz, () => { n.face = n.homeFace = tf; if (Cine.on) { if (em && !n.emote) { em.t = 0; n.emote = em; } if (si) n.sit = si; if (ac && !n.act) n.act = ac; } }, d > 5 ? 2.6 : 1.9); /* v48 what the shot asked of him he does when he arrives (it was lost: the wife walked up and never took hold) */ if (S.npcPos[id]) S.npcPos[id][2] = tf; }
}
function setFade(o) { const f = $('cineFade'); if (!f) return; const v = Math.max(0, Math.min(1, o)); if (Math.abs((+f.dataset.o || 0) - v) > 0.004) { f.dataset.o = v; f.style.opacity = v; } }
function titleCard(sh) { const el = $('cineTitle'); if (!el) return; if (!sh) { el.classList.remove('show'); return; } $('ctT').textContent = sh.title; $('ctS').textContent = sh.sub || ''; el.classList.toggle('part', !!sh.part); /* a small caption high in the sky (「풍년 셋째 해」) */ el.classList.remove('show'); void el.offsetWidth; el.classList.add('show'); }
Cine.release = function () { const wasHold = Cine.hold || Game.cineOn; Cine.hold = false; if (!Cine.on) { if (wasHold && G.Veil && G.Veil.take(true)) G.Veil.show(0.6); Game.cineOn = false; Game.cineCam = null; document.body.classList.remove('cine'); $('cine').hidden = true; setFade(0); Game.snapCam && Game.snapCam(); } };
Cine.skip = function () { if (!Cine.on) return; const sh = Cine.shots[Cine.i]; if (sh && sh.ask) return; if (Cine.t < (sh && sh.min !== undefined ? sh.min : 0.7)) return; next(); };
Cine.skipAll = function () { if (!Cine.on) return; const Vl = G.Veil; if (Vl && !Vl.up() && Vl.take(+($('cineFade').dataset.o || 0) > 0.5)) Vl.show(0.5); /* v47 */ for (let i = Cine.i + 1; i < Cine.shots.length; i++) { const sh = Cine.shots[i]; Cine.i = i; if (sh.fn) sh.fn(Game.S(), Game); if (sh.hour !== undefined) Game.S().time = Game.clockTo(Game.S(), sh.hour, sh.hour < 12); if (sh.music !== undefined) Game.musicOverride = sh.music; } finish(); };
// v15: a cutscene camera that ends up inside a tree crown sees nothing but leaves — slide it toward what it looks at (or out
// sideways) until it is clear. Episodes register crowns in W.canopies = [{ x, z, y0, y1, r }].
function inCanopy(W, x, y, z) { for (const c of W.canopies) { if (Math.abs(c.x - x) > c.r || Math.abs(c.z - z) > c.r) continue; if (y > c.y0 - 0.4 && y < c.y1 && Math.hypot(c.x - x, c.z - z) < c.r * 0.92) return c; } return null; }
function keepOutOfTrees(cc) { const W = Game.W(); if (!W || !W.canopies || !W.canopies.length) return; let c = inCanopy(W, cc.x, cc.y, cc.z); if (!c) return;
  const dx = cc.lx - cc.x, dy = cc.ly - cc.y, dz = cc.lz - cc.z, L = Math.hypot(dx, dy, dz) || 1;
  for (let i = 1; i <= 16 && c; i++) { const t = Math.min(L * 0.8, i * 0.5) / L, x = cc.x + dx * t, y = cc.y + dy * t, z = cc.z + dz * t; if (!inCanopy(W, x, y, z)) { cc.x = x; cc.y = y; cc.z = z; return; } }
  c = inCanopy(W, cc.x, cc.y, cc.z); if (c) { const ax = cc.x - c.x, az = cc.z - c.z, al = Math.hypot(ax, az) || 1; cc.x = c.x + ax / al * c.r * 0.95; cc.z = c.z + az / al * c.r * 0.95; } }
/* v18.85 a cutscene camera never sits inside a wall, house, tent or rock (it saw the inside of the model), nor under the ground or the river:
   slide it toward what it looks at until it is clear (or lift it over the roof), and keep it a little above the ground and the water */
function inSolid(W, x, y, z) { for (const c of W.near(x, z)) { if (!c.on || !c.cam || c.npcOnly || y < c.y0 || y > c.y1 - 0.05) continue;
  if (c.t === 'c') { if (Math.hypot(x - c.x, z - c.z) < c.r) return c; continue; } const dx = x - c.x, dz = z - c.z, lx = dx * c.ca - dz * c.sa, lz = dx * c.sa + dz * c.ca; if (Math.abs(lx) < c.hw && Math.abs(lz) < c.hd) return c; } return null; }
function keepOutOfWalls(cc) { const W = Game.W(); if (!W || !W.near) return; const gy = W.heightAt(cc.x, cc.z); if (cc.y < gy + 0.3) cc.y = gy + 0.3; if (W.water && W.water.level !== undefined && cc.y < W.water.level + 0.35 && W.heightAt(cc.x, cc.z) < W.water.level) cc.y = W.water.level + 0.35;
  let c = inSolid(W, cc.x, cc.y, cc.z); if (!c || inSolid(W, cc.lx, cc.ly, cc.lz) === c) return; /* (a scene set inside that very tent or room is left as directed) */ const dx = cc.lx - cc.x, dy = cc.ly - cc.y, dz = cc.lz - cc.z, L = Math.hypot(dx, dy, dz) || 1;
  for (let d = 0.3; d < L * 0.85; d += 0.3) { const x = cc.x + dx / L * d, y = cc.y + dy / L * d, z = cc.z + dz / L * d; if (!inSolid(W, x, y, z)) { cc.x = x; cc.y = y; cc.z = z; return; } }
  cc.y = Math.max(cc.y, c.y1 + 0.6); }
// Before a take, try the complete camera move against the set. Keep ONE
// offset for its duration. Moving forward to the first clear ray on every
// frame caused metre-long jumps when a rooftop crossed the line of sight.
function chooseRail(sh,a,b,l,m) {
  const W=Game.W(), neutral={lift:0,advance:0};
  if(!W||!W.near||sh.black||sh.inside||sh.pit)return neutral;
  // Never call a live tracking camera with a future time. It can refer
  // to actors which have not taken their next step yet.
  const count=Math.min(40,Math.max(1,Math.ceil(Math.hypot(
    a[0]-b[0],a[1]-b[1],a[2]-b[2])/.63)));
  const samples=[];
  for(let j=0;j<=count;j++){
    const u=j/count,x=a[0]+(b[0]-a[0])*u,y=a[1]+(b[1]-a[1])*u,z=a[2]+(b[2]-a[2])*u;
    const lx=l[0]+(m[0]-l[0])*u,ly=l[1]+(m[1]-l[1])*u,lz=l[2]+(m[2]-l[2])*u;
    const L=Math.hypot(lx-x,ly-y,lz-z);
    samples.push({x,y,z,lx,ly,lz,L});
  }
  const trees=W.canopies?.length?{canopies:W.canopies.filter(t=>
    t.x>=Math.min(a[0],b[0])-t.r-5&&t.x<=Math.max(a[0],b[0])+t.r+5&&
    t.z>=Math.min(a[2],b[2])-t.r-5&&t.z<=Math.max(a[2],b[2])+t.r+5)}:null;
  const clear=(lift,advance)=>{
    for(const s of samples){
      const {lx,ly,lz,L}=s;
      if(advance>L*.415)return false;
      const f=advance/Math.max(.01,L);
      const x=s.x+(lx-s.x)*f,y=s.y+(ly-s.y)*f+lift,z=s.z+(lz-s.z)*f;
      const roof=inSolid(W,x,y,z);
      if(roof){
        if(roof!==inSolid(W,lx,ly,lz))return false;
        continue; // shot inside the house in question
      }
      if(y<W.heightAt(x,z)+.31)return false;
      if(trees&&inCanopy(trees,x,y,z))return false;
      // In a panorama, buildings beyond the foreground are scenery.
      // Do not zoom through a whole village in search of a clear ray.
      if(L>6&&W.ray){
        const hit=W.ray(x,y,z,lx,ly,lz);
        if(hit<.97&&(1-hit)*L>5.85&&hit*L<Math.max(11,L*.36))return false;
      }
    }
    return true;
  };
  if(clear(0,0))return neutral;
  const vista=samples[0].L>11;
  const lifts=vista?[.44,.94,1.6,2.46,3.55,5.3,7.6]:[.22,.45,.78,1.21];
  const forward=[.38,.78,1.24,1.84,2.52,3.26,4.23];
  for(let i=0;i<forward.length;i++){
    if(i<lifts.length&&clear(lifts[i],0))return {lift:lifts[i],advance:0};
    if(!vista&&clear(0,forward[i]))return {lift:0,advance:forward[i]};
  }
  if(vista)for(const d of forward)if(clear(0,d))return {lift:0,advance:d};
  return neutral;
}
function onRail(cc,sh,a,b,l,m) {
  const r=Cine.rail||(Cine.rail=chooseRail(sh,a,b,l,m));
  if(r.advance){
    const x=cc.lx-cc.x,y=cc.ly-cc.y,z=cc.lz-cc.z;
    const t=Math.min(.415,r.advance/Math.max(.01,Math.hypot(x,y,z)));
    cc.x+=x*t;cc.y+=y*t;cc.z+=z*t;
  }
  cc.y+=r.lift;
  if(!sh.inside&&!sh.pit&&!sh.black){
    keepOutOfTrees(cc);
    keepOutOfWalls(cc);
  }
}
// Smooth residual impulses from live actors and automatic framing. Start
// on the new pose at every edit. Filter the direction separately from lens
// position, so a tilt never dives through the target of a previous shot.
function steadyTake(cc,dt){
  const r=Cine.rail;
  const x=cc.lx-cc.x,y=cc.ly-cc.y,z=cc.lz-cc.z,L=Math.hypot(x,y,z);
  if(L<.01)return;
  let u=x/L,v=y/L,w=z/L;
  if(r.last&&dt>0){
    const p=r.last,dx=cc.x-p.x,dy=cc.y-p.y,dz=cc.z-p.z;
    const k=Math.min(-Math.expm1(-dt*20),8.8*dt/Math.max(.001,Math.hypot(dx,dy,dz)));
    cc.x=p.x+dx*k;cc.y=p.y+dy*k;cc.z=p.z+dz*k;
    const dot=Math.max(-1,Math.min(1,p.u*u+p.v*v+p.w*w));
    const blend=Math.min(-Math.expm1(-dt*21),1.57*dt/Math.max(.001,Math.acos(dot)));
    u=p.u+(u-p.u)*blend;v=p.v+(v-p.v)*blend;w=p.w+(w-p.w)*blend;
    const d=Math.hypot(u,v,w)||1;
    u/=d;v/=d;w/=d;
    cc.lx=cc.x+L*u;cc.ly=cc.y+L*v;cc.lz=cc.z+L*w;
    cc.fov=p.fov+(cc.fov-p.fov)*-Math.expm1(-dt*18);
  }
  const p=r.last||(r.last={});
  p.x=cc.x;p.y=cc.y;p.z=cc.z;p.u=u;p.v=v;p.w=w;p.fov=cc.fov;
}
/* v49 a slope, a bank or a hump between the camera and what it looks at: the camera rises just enough to see over it (scenes set below the ground, in the pit or a cave, are left as directed) */
function overLand(cc, sh, dt) { const W = Game.W(), EP = Game.EP && Game.EP(), S = Game.S(); if (!W || !W.heightAt || sh.inside || sh.pit) return; const h = (x, z) => { const f = EP && EP.floor ? EP.floor(x, z, S) : null; return f != null ? f : W.heightAt(x, z); };
  if (cc.ly < h(cc.lx, cc.lz) - 0.02 || cc.y < h(cc.x, cc.z) - 0.4) { Cine.ovK = 0; return; } const dx = cc.lx - cc.x, dz = cc.lz - cc.z, L = Math.hypot(dx, dz); let need = 0; const n = L < 6 ? 8 : 14, end = Math.max(0, 1 - 0.5 / Math.max(0.6, L));
  for (let i = 0; i < n; i++) { const t = i / n * end * 0.96, y = cc.y + (cc.ly - cc.y) * t, g = h(cc.x + dx * t, cc.z + dz * t) + 0.3 * (1 - t) + 0.04; if (y < g) need = Math.max(need, (g - y) / Math.max(0.12, 1 - t)); }
  if (need > 2.2) need = 0; /* that far under is a composition of its own */ if (sh !== Cine.ovS) { Cine.ovS = sh; Cine.ovK = need; } else Cine.ovK += (need - Cine.ovK) * (1 - Math.exp(-(dt || 0) * 4)); if (Cine.ovK > 0.004) { cc.y += Cine.ovK; Cine.ovMax = Math.max(Cine.ovMax || 0, Cine.ovK); } }
/* v54 the lens never stands in somebody, nor with a back pressed against it (it stayed there for as long as the words took): it steps aside, just enough, and goes on
   looking at the same thing. The one the picture is about may come close. A point of view, the pit and rooms marked `inside` stay as directed. */
function offBodies(cc, sh, dt) {
  const r = Cine.rail; if (!r) return; let need = 0, sx = 0, sz = 0;
  if (!sh.black && !sh.inside && !sh.pit && !sh.shot /* (js/shots.js knows where people stand) */) {
    const dx = cc.lx - cc.x, dz = cc.lz - cc.z, L = Math.hypot(dx, dz); if (L > 0.3) {
      const fx = dx / L, fz = dz / L; sx = fz; sz = -fx;
      const one = (x, y, z, top, animal) => { const ex = x - cc.x, ez = z - cc.z, a = ex * fx + ez * fz, b = ex * sx + ez * sz, own = Math.hypot(x - cc.lx, z - cc.lz) < 0.75;
        if (a < -0.35 || a > (own ? 0.4 : animal ? 1.2 : 1) || Math.abs(b) > (animal ? 0.8 : 0.5) || cc.y > top + 0.12 || cc.y < y - 0.1) return; const w = (animal ? 0.85 : 0.56) - Math.abs(b), v = b > 0 ? -w : w; if (Math.abs(v) > Math.abs(need)) need = v; };
      const P = Game.P; if (!P.sleeping && !P.ride) one(P.x, P.y, P.z, P.y + (P.sit || P.kneel ? 1.3 : 1.75), false);
      for (const id in Game.ENT.npcs) { const n = Game.ENT.npcs[id]; if (!n.near || n.vis === false || n.sleep || n.walk || Math.abs(n.x - cc.x) > 2 || Math.abs(n.z - cc.z) > 2) continue; const k = n.scale || 1, an = !!(n.d && n.d.animal); one(n.x, n.y + (n.d && n.d.dy || 0), n.z, n.y + (n.d && n.d.dy || 0) + (an ? 1.5 : n.sit || n.d.sit ? 1.3 : 1.75) * k, an); }
    }
  }
  if (r.body === undefined) r.body = need; else if (need * r.body >= 0 && Math.abs(need) > Math.abs(r.body)) r.body += (need - r.body) * (1 - Math.exp(-(dt || 0) * 3)); /* (once aside it stays aside: no swaying back and forth) */
  if (r.body) { const dx = cc.lx - cc.x, dz = cc.lz - cc.z, L = Math.hypot(dx, dz) || 1; cc.x += dz / L * r.body; cc.z -= dx / L * r.body; }
}
// v15: when a line is spoken by someone standing just outside the picture, turn the camera the least amount that brings them in
// (POV shots from the speaker's own eyes, people behind the camera and far-away voices are left as directed).
function speakerPos(nm) { if (!nm) return null; for (const id in Game.ENT.npcs) { const n = Game.ENT.npcs[id]; if (n.name === nm && n.vis) return [n.x, n.y + (n.d && n.d.dy || 0) + (n.sit ? 1.05 : 1.45) * (n.scale || 1), n.z]; }
  const EP = Game.EP && Game.EP(); if (EP && nm === EP.hero) return [Game.P.x, Game.P.y + (Game.P.sleeping ? 0.4 : 1.45), Game.P.z]; return null; }
function ndc(cc, p) { let fx = cc.lx - cc.x, fy = cc.ly - cc.y, fz = cc.lz - cc.z; const fl = Math.hypot(fx, fy, fz) || 1; fx /= fl; fy /= fl; fz /= fl;
  let rx = fz, rz = -fx; const rl = Math.hypot(rx, rz) || 1; rx /= rl; rz /= rl; const ux = fy * rz, uy = fz * rx - fx * rz, uz = -fy * rx;
  const dx = p[0] - cc.x, dy = p[1] - cc.y, dz = p[2] - cc.z, d = dx * fx + dy * fy + dz * fz; if (d < 0.3) return null; const th = Math.tan((cc.fov || 0.9) / 2), asp = innerWidth / Math.max(1, innerHeight);
  return [(dx * rx + dz * rz) / d / (th * asp), (dx * ux + dy * uy + dz * uz) / d / th]; }
function frameSpeaker(cc, sh,dt) { if (!sh || !sh.n || !sh.t || sh.keepFrame || sh.voiceOver || G.Dop) { Cine.fw = 0; return; } const p = speakerPos(sh.n); if (!p) return; const dist = Math.hypot(p[0] - cc.x, p[1] - cc.y, p[2] - cc.z); if (dist < 1.6 || dist > 14) return;
  const q = ndc(cc, p); if (!q) return; let need = 0; if (Math.abs(q[0]) > 0.9 || Math.abs(q[1]) > 0.9) { const lx = cc.lx, ly = cc.ly, lz = cc.lz;
    for (let w = 0.1; w <= 0.8; w += 0.1) { const c2 = { x: cc.x, y: cc.y, z: cc.z, lx: lx + (p[0] - lx) * w, ly: ly + (p[1] - ly) * w, lz: lz + (p[2] - lz) * w, fov: cc.fov }; const q2 = ndc(c2, p); if (q2 && Math.abs(q2[0]) < 0.72 && Math.abs(q2[1]) < 0.8) { need = w; break; } } if (!need) need = 0.8; }
  Cine.fw = Cine.t < 0.08 ? need : (Cine.fw || 0) + (need - (Cine.fw || 0)) * -Math.expm1(-dt*3.8); const w = Cine.fw; if (w < 0.01) return;
  cc.lx += (p[0] - cc.lx) * w; cc.ly += (p[1] - cc.ly) * w; cc.lz += (p[2] - cc.lz) * w; }
/* v16.8 acting: the emotion of the line being spoken (shot.e) goes to the speaker's body and face (motion.js ACTING). The
   others in the shot listen with a lighter share of a few feelings (grief and fear spread, tenderness and awe too). */
const SHARED = { cry: 0.45, sad: 0.5, fear: 0.55, awe: 0.6, solemn: 0.6, pray: 0.5, tender: 0.35, happy: 0.4, weary: 0.4 };
Cine.emoOf = function (name) { if (!Cine.on) return null; const sh = Cine.shots[Cine.i]; if (sh && sh.mood && sh.mood[name]) return sh.mood[name]; /* a silent face has its feeling too: mood: { '이름': ['fear', 0.8] } */ if (!sh || !sh.e || !sh.t) return null;
  if (sh.n === name) return [sh.e, 1]; const k = SHARED[sh.e]; return k && sh.n ? [sh.e === 'cry' ? 'sad' : sh.e, k] : null; };
/* v31 can the camera at c see what is at l? · Cine.side(n, 거리, 높이, 볼 높이) → the clearest angle round a person, their face first */
/* low leaves on the lens: a bush the camera stands in, or one within the first few steps of its look */
Cine.inShrub = (c, l) => { const W = Game.W(); if (!W || !W.shrubs) return false; const dx = l[0] - c[0], dy = l[1] - c[1], dz = l[2] - c[2], L = Math.hypot(dx, dy, dz) || 1; for (const s of W.shrubs) { if (Math.abs(s.x - c[0]) > 9 || Math.abs(s.z - c[2]) > 9) continue; for (let d = 0; d < Math.min(L - 1.5, 6); d += 1) { const x = c[0] + dx / L * d, y = c[1] + dy / L * d, z = c[2] + dz / L * d; if (y < s.y1 && Math.hypot(x - s.x, z - s.z) < s.r + (d < 1 ? 0.6 : 0)) return true; } } return false; };
Cine.clearAt = (c, l) => { const W = Game.W(); if (!W) return true; if (c[1] < W.heightAt(c[0], c[2]) + 0.25 || (W.near && inSolid(W, c[0], c[1], c[2])) || (W.canopies && inCanopy(W, c[0], c[1], c[2])) || Cine.inShrub(c, l)) return false; return !W.ray || W.ray(c[0], c[1], c[2], l[0], l[1], l[2]) >= 0.97; };
Cine.ndc = ndc; Cine.side = (n, R, h, lh, first) => { const f = first || 0.55; for (const o of [f, -f, f * 1.7, -f * 1.7, 0.1, 1.5, -1.5, 2, -2]) { const a = n.face + o; if (Cine.clearAt([n.x + Math.sin(a) * R, n.y + h, n.z + Math.cos(a) * R], [n.x, n.y + lh, n.z])) return a; } return n.face + f; };
Cine.canopyAt = (x, y, z) => { const W = Game.W(); return W && W.canopies ? inCanopy(W, x, y, z) : null; };
/* v16.8 camera grammar from the line's emotion (프롬프트 8장 recipes), laid over the authored shot without changing its framing:
   · sorrow, tenderness, prayer, whispering → a slow, nearly linear push-in (up to 9% of the distance) that draws you into the
     face; · fear, urgency, shouting, anger → a light handheld drift (low-frequency noise, not random jitter); anger also
     drops the camera a little for a low angle · awe → a slow pedestal up · every spoken shot breathes very slightly, so no
     shot is ever dead-still (organic, not CCTV). Shots that already move (cam2) only get the noise. */
const GRAM = { cry: { push: 0.09, hh: 0.35 }, sad: { push: 0.08 }, weary: { push: 0.05 }, tender: { push: 0.07 }, solemn: { push: 0.05 }, pray: { push: 0.06 }, whisper: { push: 0.08 },
  fear: { hh: 1, push: 0.04 }, urgent: { hh: 0.7 }, shout: { hh: 0.8, low: 0.22 }, angry: { hh: 0.6, low: 0.28, push: 0.05 }, awe: { up: 0.35 }, happy: { hh: 0.2 }, calm: {}, cold: { hh: 0.3 } };
const nz = (t, a) => Math.sin(t * 1.13 + a) * 0.5 + Math.sin(t * 2.31 + a * 1.7) * 0.3 + Math.sin(t * 4.07 + a * 2.3) * 0.2; // smooth noise in −1..1
function grammar(cc, sh, k, dur) { if (sh.black || sh.title || sh.still || sh.home) return; const g = (sh.e && GRAM[sh.e]) || null, T = Cine.T, moving = !!(sh.cam2 || (typeof sh.cam === 'function' && !sh.shotStatic));
  const dx = cc.lx - cc.x, dy = cc.ly - cc.y, dz = cc.lz - cc.z, L = Math.hypot(dx, dy, dz) || 1;
  if (g && g.push && !moving && L > 1.8) { const p = g.push * Math.min(1, Cine.t / Math.max(3, dur)); cc.x += dx * p; cc.y += dy * p; cc.z += dz * p; }
  if (g && g.up && !moving) { const p = g.up * (Cine.t / Math.max(3, dur)); cc.y += p; }
  /* a picture that has nothing left to do never stands dead still: it goes on closing in, a hand's breadth at a time, while the words are read */
  if (sh.t && L > 1.8 && !(typeof sh.cam === 'function' && !sh.shotStatic)) { const p = (moving || (g && g.push) ? 0 : 0.028 * Math.min(1, Cine.t / Math.max(4, dur))) + (Cine.t > dur ? 0.045 * (1 - Math.exp(-(Cine.t - dur) / 5)) : 0); cc.x += dx * p; cc.y += dy * p; cc.z += dz * p; }
  if (g && g.low && !moving) { const W = Game.W(), gy = W ? W.heightAt(cc.x, cc.z) + 0.5 : -1e9; cc.y = Math.max(gy, cc.y - g.low); }
  const hh = (g && g.hh) || 0, br = sh.t ? 1 : 0.4, a = 0.012 * br + 0.05 * hh, r = 0.008 * br + 0.035 * hh;
  cc.x += nz(T, 0.3) * a; cc.y += nz(T * 1.1, 2.1) * a * 0.7; cc.z += nz(T * 0.9, 4.2) * a; cc.lx += nz(T * 1.3, 5.7) * r * L * 0.12; cc.ly += nz(T * 1.2, 7.3) * r * L * 0.1; }
/* v54 a new take that starts almost where the last one ended used to be a jump cut (the same picture, hopping). The camera moves over instead */
function reframe(cc, sh) { const p = Cine.end; if (!p || Cine.enter || sh.black || sh.fadeIn || sh.cut || sh.home) return; const q = Cine.shots[Cine.i - 1]; if (!q || q.black || q.fadeOut) return;
  const d = Math.hypot(p.x - cc.x, p.y - cc.y, p.z - cc.z), a = G.Veil && G.Veil.turn ? G.Veil.turn(p, cc) : 1; if (d < 0.03 && a < 0.02 || d > 1.6 || a > 0.36) return;
  Cine.enter = { x: p.x, y: p.y, z: p.z, lx: p.lx, ly: p.ly, lz: p.lz, fov: p.fov, dur: 0.6 + d * 0.7 + a, t0: Cine.T - Cine.t, checked: true }; }
const restOf = (sh, D) => Math.max(1, Math.min(4.5, 3 + String(sh.t || '').length * 0.15 - D));
const EASE = { lin: k => k, in: k => k * k, out: k => 1 - (1 - k) * (1 - k), smooth: k => k * k * (3 - 2 * k) };
const stepFilm=Cine.update=function stepFilm(dt, again) {
  if (!Cine.on) return; if (G.Opening && G.Opening.on && Cine.cardHold) return; /* v18.78 a chapter card is up: the scene underneath waits */ const sh = Cine.shots[Cine.i]; if (!sh) return; Cine.pending=false; { const N = Game.ENT.npcs; for (const id in N) { const e = N[id].emote; if (e && e.idle) { N[id].emote = null; if (N[id].rig) N[id].rig.cut = 1; } } } /* v48 the village's own little habits (a stretch on waking, a clap, a wave) have no place in a scene: Simeon was stretching while Joseph was sold */ Cine.t += dt; Cine.T += dt; const dur = sh.dur || 4, k = Math.min(1, Cine.t / dur), e = (EASE[sh.ease] || EASE.smooth)(k);
  const fnv = (v, d) => v === undefined ? d : typeof v === 'function' ? v(Cine.t) : v;
  const c0 = fnv(sh.cam, Cine.lastCam), l0 = fnv(sh.look, Cine.lastLook); if (!c0 || !l0) return; const c1 = fnv(sh.cam2, c0), l1 = fnv(sh.look2, l0); Cine.lastCam = c0; Cine.lastLook = l0;
  const cc = Game.cineCam || (Game.cineCam = {}); cc.x = c0[0] + (c1[0] - c0[0]) * e; cc.y = c0[1] + (c1[1] - c0[1]) * e; cc.z = c0[2] + (c1[2] - c0[2]) * e; cc.lx = l0[0] + (l1[0] - l0[0]) * e; cc.ly = l0[1] + (l1[1] - l0[1]) * e; cc.lz = l0[2] + (l1[2] - l0[2]) * e;
  cc.fov = sh.fov2 ? (sh.fov || 0.9) + (sh.fov2 - (sh.fov || 0.9)) * e : (sh.fov || 0.9);
  grammar(cc, sh, k, dur);
  onRail(cc,sh,c0,c1,l0,l1);
  frameSpeaker(cc, sh,dt);
  if (G.Dop) G.Dop.frame(cc, sh, dt);
  offBodies(cc, sh, dt);
  overLand(cc, sh, dt);
  steadyTake(cc,dt);
  if (Cine.re !== sh) { Cine.re = sh; if (Cine.i > 0) reframe(cc, sh); }
  if (Cine.enter) { const en = Cine.enter; if(!en.checked) {
    en.checked=true;
    const move=Math.hypot(en.x-cc.x,en.y-cc.y,en.z-cc.z);
    const arc=G.Veil?.turn(en,cc)||0;
    if(move>2.15||arc>.48||!Number.isFinite(move))en.dur=0;
    else en.dur=Math.max(en.dur,move*.46,arc*1.52);
  }
  if (Cine.T - (en.t0 || 0) >= en.dur) Cine.enter = null; else { const u = (Cine.T - (en.t0 || 0)) / en.dur, w = 1 - u * u * (3 - 2 * u); // (smoothstep weight of the play camera, fading out)
    cc.x += (en.x - cc.x) * w; cc.y += (en.y - cc.y) * w; cc.z += (en.z - cc.z) * w; cc.lx += (en.lx - cc.lx) * w; cc.ly += (en.ly - cc.ly) * w; cc.lz += (en.lz - cc.lz) * w; cc.fov += (en.fov - cc.fov) * w; } }
  if (sh.shake) { const a = (typeof sh.shake === 'number' ? sh.shake : 0.3) * (sh.shakeDecay ? Math.max(0, 1 - Cine.t / sh.shakeDecay) : 1); // An impact has one direction and a decaying rebound, independent of frame rate.
    const j=Cine.t*21.1,rise=Math.min(1,Cine.t*19);
    const h=nz(j*.51,.33)*a*.127*rise,v=nz(j*.64,1.36)*a*.116*rise;
    cc.x+=h;cc.y+=v;cc.lx+=.56*h;cc.ly+=.54*v; }
  { const E = Cine.end || (Cine.end = {}); E.x = cc.x; E.y = cc.y; E.z = cc.z; E.lx = cc.lx; E.ly = cc.ly; E.lz = cc.lz; E.fov = cc.fov; }
  if (sh.each) { try { sh.each(Cine.t, Game.S(), Game); } catch (e) { console.error('cine each', e); sh.each = null; } }
  /* (the last line: as long as a slow reader needs, no longer. It used to stand seven seconds more on a face or an empty wall, whatever its length) */
  /* v18.52 a spoken line always gets time to be read (about 9 letters a second, at least 2.4 s); the last line of a scene waits for a tap (▼),
     or 7 s more, so a scene never closes on a line nobody could finish reading */
  const D0 = sh.t ? Math.max(dur, 1.2 + String(sh.t).length * 0.11, 2.4, G.Actor && G.Actor.len ? G.Actor.len(sh.n, sh.t, sh.ref, sh.e) : 0) : dur, D = sh.t && G.Dub && G.Dub.speaking && Cine.t < D0 + 10 ? Math.max(D0, Cine.t + 0.4) : D0, lastLine = sh.t && !sh.black && !sh.flow /* v59 a small hand-over in the middle of the work goes on by itself */ && !Cine.shots.slice(Cine.i + 1).some(q => q && q.t);
  let fo = 0; if (sh.black) fo = 1; if (sh.fadeIn) fo = Math.max(fo, 1 - Cine.t / sh.fadeIn); if (sh.fadeOut) fo = Math.max(fo, (Cine.t - (D - sh.fadeOut)) / sh.fadeOut); setFade(fo);
  if (Cine.T > 1.6 && $('cineSkip').hidden && !Cine.opt.noSkip) $('cineSkip').hidden = false;
  const box = $('cineBox'), wait = lastLine && !sh.fadeOut && Cine.t >= D; if (box && box.classList.contains('wait') !== wait) box.classList.toggle('wait', wait);
  if (Cine.t >= D + (lastLine && !sh.fadeOut ? restOf(sh, D) : 0) && !sh.hold) { next(); if (Cine.on && again !== 1) stepFilm(0, 1); } /* v47 the next shot's camera belongs to this very frame */
};
Cine.prime=()=>{
  if(!Cine.on||!Cine.pending)return false;
  stepFilm(0,1);
  return Cine.on&&!Cine.pending&&!!Game.cineCam;
};
$('cineSkip') && ($('cineSkip').onpointerdown = e => { e.preventDefault(); e.stopPropagation(); Cine.skipAll(); });

// =================================================================== MAIN HOOKS
L.update = function (dt, t) {
  const S = Game.S(); if (!S || Game.mode !== 'play') return;
  drawBubbles(dt); /* (v47 Cine.update is called from Game.frame, before the camera) */
  if (!Cine.on && (Cine.hold || Game.cineOn)) { Cine.holdT = (Cine.holdT || 0) + dt; if (Cine.holdT > 4) Cine.release(); } else Cine.holdT = 0; /* v18.48 also when the hold flag was cleared with no scene running: the black screen never stays for good */
  if (Cine.on) return;
  L.schT = (L.schT || 0) - dt; if (L.schT <= 0) { L.schT = 0.5; schedules(S); }
  chatter(dt, S); approach(dt, S); travelers(dt, S);
};
L.reset = function () { L.clearBubbles(); chat.run = null; chat.t = 5; appr.cur = null; appr.t = 30; if (trav.cur) { try { Game.removeNPC(trav.cur.id); } catch (e) { } } trav.cur = null; trav.t = 50; for (const id in Game.ENT.npcs) Game.ENT.npcs[id].schedSlot = -1; };
L.esc = esc;
})(window.G);
