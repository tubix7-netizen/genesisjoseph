/* 약속의 길 — living villages and open-country strangers.
   · Villagers (EP.villages[].folk) follow a daily routine built from their role — farmer, water-carrier, potter, weaver,
     merchant, shepherd, hunter, elder, child — with a little variety each day; they shelter from rain, gather at the well,
     the gate and the fire, go home at night, chat with each other in speech bubbles, and now and then walk up to the hero
     to greet him, share news, give a small gift, ask a favour or worry that he looks hungry or cold. Never while a story
     moment is on, near the current objective or right after another conversation (and the player can turn it down).
   · Favours are generated requests (bring N things / hunt N animals) that run through the side-quest system.
   · Strangers roam roads and fields: beggars, hunters, travelers on donkeys, Ishmaelite caravans, shepherds with flocks,
     an old storyteller, a wounded traveler, a woman carrying water. Each has its own ways to interact.
   · Free conversation: with the artifact `sample` capability the hero can say anything and the person answers in
     character (a short Korean reply that knows the place, the hour, the weather and the story so far). Without it, a
     set of topic buttons answers from the scripted pools. */
'use strict';
(function (G) {
const Game = G.Game, PI = Math.PI, clamp = G.clamp;
const AI = G.NpcAI = { strangers: [], sample: null, sampleOK: true, speaking: null };
const $ = id => document.getElementById(id);
const sfx = (n, o) => G.Audio && G.Audio.sfx(n, o);
const rnd = a => a[Math.floor(Math.random() * a.length)];
const hash = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0) / 4294967296; };
const dayR = (id, S, k) => hash(id + ':' + S.day + ':' + (k || ''));
const EPf = () => Game.EP(), Sf = () => Game.S();
const hero = S => { const EP = EPf(); return EP.heroName ? EP.heroName(S) : EP.hero; };
const callOf = S => { const EP = EPf(); return EP.heroCall ? EP.heroCall(S) : hero(S); }; /* v18.41 what people call him (「총리님」), not the name tag with its brackets */
const hourOf = S => S.time % 24;
const say = (l, cb) => G.UI.say(l, cb);

// claude.use('sample') resolves later (or null outside a Claude viewer) — the free-talk button appears when it is ready
try { if (window.claude && window.claude.use) window.claude.use('sample').then(s => { AI.sample = s || null; }).catch(() => { AI.sample = null; }); } catch (e) { }

// =================================================================== ROUTINES
/* [hour, place:mode]. Places: home, work, well, market, gate, fire, fold, pasture, play, shade, hunt, eat, visit.
   Modes: sit, hide (indoors), act:<anim>, wander:<radius>, wake (stretch by the door). */
const ROUT = AI.ROUT = {
  farmer: [[5.4, 'home:wake'], [6.3, 'work:act:hoe'], [9.4, 'work:act:water'], [11.8, 'eat'], [13, 'work:act:harvest'], [16.4, 'market:wander:2'], [18.2, 'fire:sit'], [20.8, 'home']],
  water: [[5.6, 'well:act:gather'], [7.2, 'home:act:gather'], [9.4, 'market:wander:2'], [11.4, 'home'], [14.2, 'well:act:gather'], [15.8, 'work:act:gather'], [18, 'fire:sit'], [20.4, 'home']],
  potter: [[6.2, 'work:act:mine'], [11.8, 'eat'], [13, 'work:act:mine'], [17.4, 'market:wander:2'], [19, 'fire:sit'], [21, 'home']],
  weaver: [[6.5, 'work:act:gather'], [12, 'eat'], [13, 'work:act:gather'], [16.8, 'well:wander:2'], [18.4, 'fire:sit'], [20.6, 'home']],
  merchant: [[6.6, 'work:wander:1.2'], [12.4, 'eat'], [13.4, 'work:wander:1.2'], [18.6, 'fire:sit'], [21.2, 'home']],
  elder: [[7.2, 'gate:sit'], [11.4, 'home'], [14.4, 'gate:sit'], [17.8, 'fire:sit'], [20.8, 'home']],
  child: [[6.8, 'play:wander:6'], [11.6, 'home'], [13, 'well:wander:4'], [15.6, 'play:wander:7'], [18.4, 'home']],
  shepherd: [[5.4, 'home:wake'], [6, 'fold:wander:3'], [7, 'pasture:wander:8'], [12, 'shade:sit'], [13.2, 'pasture:wander:8'], [17.6, 'fold:wander:3'], [19, 'fire:sit'], [21, 'home']],
  hunter: [[5.2, 'home:wake'], [5.8, 'hunt:wander:12'], [14.6, 'work:act:gather'], [18.4, 'fire:sit'], [21, 'home']],
  oldwoman: [[6.6, 'home:sit'], [9, 'well:sit'], [11.6, 'home'], [15, 'market:wander:1.5'], [17.2, 'fire:sit'], [20, 'home']],
  /* v18.35 people of the night: they sleep by day. The watchman walks the gate and the square with the dark; the baker fires the oven before dawn */
  watch: [[1, 'gate:wander:3'], [3.6, 'hub:wander:6'], [6.4, 'home'], [15, 'home:wake'], [15.6, 'market:wander:2'], [18, 'eat'], [19.4, 'gate:wander:3'], [22, 'hub:wander:6']],
  baker: [[2.4, 'work:act:gather'], [9, 'market:wander:2'], [10.4, 'home'], [17, 'home:wake'], [17.6, 'fire:sit'], [19.6, 'home']],
};
const nightRole = f => { if (f.role === 'baker' || f.age === 'kid' || f.age === 'old' || f.role === 'merchant' || f.role === 'child' || f.role === 'elder') return null; const k = hash(f.id + 'night'); return k < 0.1 ? 'watch' : k < 0.18 ? 'baker' : null; };
AI.nightRole = nightRole;
const OUTDOOR = new Set(['work', 'well', 'market', 'gate', 'fire', 'fold', 'pasture', 'play', 'shade', 'hunt', 'visit', 'eat']);
function spotPos(v, name, f, S, k) {
  const sp = v.spots[name] || v.spots.hub || [v.x, v.z]; const a = hash(f.id + name) * PI * 2 + (dayR(f.id, S, k) - 0.5) * 1.4, r = (sp[2] !== undefined ? sp[2] : 2.4) * (0.55 + hash(f.id + 'r') * 0.45);
  const x = sp[0] + Math.cos(a) * r, z = sp[1] + Math.sin(a) * r; return [x, z, Math.atan2(sp[0] - x, sp[1] - z)];
}
/* v18.40 a day's plan is the same all day (until the weather turns): worked out once and kept, not rebuilt for every villager every frame */
const PLANC = new Map();
AI.plan = function (v, f, S) { const Wx = G.Weather, wet = !!(Wx && (Wx.rainy() || ['storm', 'dust'].includes(Wx.kind(S)))), key = S.day + '|' + (wet ? 1 : 0) + '|' + (f.stall ? 1 : 0) + '|' + (f.home || 0) + '|' + (f.role || '');
  const c = PLANC.get(f.id); if (c && c.k === key && c.v === v) return c.p; const p = plan0(v, f, S, wet); if (PLANC.size > 600) PLANC.clear(); PLANC.set(f.id, { k: key, v, p }); return p; };
function plan0(v, f, S, wet) {
  const nr = f.stall ? null : nightRole(f), rout = (f.stall && ROUT.merchant) || (nr && ROUT[nr]) || (v.routines && v.routines[f.role]) || ROUT[f.role] || ROUT.farmer;
  const hm = v.homes[f.home || 0] || [v.x, v.z, 0], Ho = G.Homes, hd = Ho && Ho.door(v, f.home || 0); /* v18.35 home = in through the door (the middle of the house can't be walked to) */
  return rout.map(([h, act], i) => {
    let [where, ...m] = act.split(':'); let mode = m.join(':') || null;
    if (where === 'market' && dayR(f.id, S, i) < 0.3) where = 'well'; // a little different every day
    if (where === 'fire' && f.age !== 'kid' && dayR(f.id, S, 'f' + i) < 0.22) { where = 'visit'; mode = 'wander:1.4'; }
    if (wet && OUTDOOR.has(where) && !(f.role === 'merchant' && where === 'work')) { if (v.shelters && v.shelters.length && dayR(f.id, S, 'w' + i) < 0.45) { where = 'shelter'; mode = null; } else { where = 'home'; mode = null; } }
    let p;
    if (where === 'home') { p = hd ? [hd.fx, hd.fz, hd.a + PI] : [hm[0], hm[1], hm[2] || 0]; if (!mode) mode = 'hide'; else if (mode === 'wake') mode = 'wander:1.2'; else if (hd && !(mode === 'sit' && dayR(f.id, S, 'dr' + i) < 0.4)) mode = 'hide'; }
    else if (where === 'work') { const w = f.work; if (typeof w === 'string') p = spotPos(v, w, f, S, i); else if (w) { const a = dayR(f.id, S, 'k' + i) * PI * 2, rr = w[3] || 1.6; p = [w[0] + Math.cos(a) * rr * dayR(f.id, S, 'q' + i), w[1] + Math.sin(a) * rr * dayR(f.id, S, 'q' + i), w[2] || 0]; } else p = spotPos(v, 'hub', f, S, i); }
    else if (where === 'visit') { const others = v.folk.filter(o => o !== f); const o = others[Math.floor(dayR(f.id, S, 'v') * others.length)] || f; const oh = v.homes[o.home || 0] || hm, od = Ho && Ho.door(v, o.home || 0); p = od ? [od.fx, od.fz, od.a + PI] : [oh[0] + 1.4, oh[1] + 1.1, Math.atan2(-1.4, -1.1)]; }
    else if (where === 'eat') { if (dayR(f.id, S, 'e' + i) < 0.5) { p = hd ? [hd.fx, hd.fz, hd.a + PI] : [hm[0], hm[1], hm[2] || 0]; mode = dayR(f.id, S, 'd' + i) < 0.25 ? 'sit' : 'hide'; } else { p = spotPos(v, 'fire', f, S, i); mode = 'sit'; } }
    else if (where === 'shelter') { const sh = v.shelters[Math.floor(hash(f.id + S.day) * v.shelters.length)]; const a = hash(f.id) * PI * 2; p = [sh[0] + Math.cos(a) * 0.8, sh[1] + Math.sin(a) * 0.6, sh[2] || 0]; }
    else p = spotPos(v, where, f, S, i);
    /* v18.34 at home (or visiting) means inside the house: the spot is the middle of the house, so 'wander' / 'act' / 'sit' there sent people
       pacing back and forth in front of the door. A few still sit by their own door in the evening air. */
    if (where === 'visit') mode = 'hide';
    return [h, +p[0].toFixed(2), +p[1].toFixed(2), +(p[2] || 0).toFixed(2), mode];
  });
}
// Give each villager room at a shared destination, including neighbours still on the way.
// Resolve once on schedule change. Never move a stall holder, a home entrance or a story mark.
AI.destination = function (n, row) {
  const [, x, z, face, mode, reason] = row, v = n.d.village;
  if (!v || !v.folk || mode === 'hide' || n.d.folk.stall || n.d.fixed) return row;
  const W = Game.W(), floor = W.heightAt(x, z), wet = W.water ? W.water.level + 0.06 : -Infinity;
  const taken = [];
  for (const f of v.folk) {
    const o = Game.ENT.npcs[f.id];
    if (!o || n === o || o.schedHidden || o.schedHome || o.follow || o.pass || o.schedSlot < 0) continue;
    const q = o.walk || o;
    if (Math.abs(q.x - x) < 7 && Math.abs(q.z - z) < 7) taken.push({ x: q.x, z: q.z, gap: n.d.mount || o.d.mount ? 1.56 : 1.12 });
  }
  const occupied = (a, b) => {
    if (Game.solidAt(a, b, 0.4)) return true;
    const h = W.heightAt(a, b);
    // A Nile job can be under water after the annual rise. Find the dry bank,
    // without treating the submerged riverbed as the worker's standing height.
    if (h < wet || Math.abs(h - Math.max(floor, wet + 0.3)) > 0.55) return true;
    for (const q of taken) if ((q.x - a) ** 2 + (q.z - b) ** 2 < q.gap * q.gap) return true;
    return false;
  };
  if (!occupied(x, z)) return row;
  const start = hash(n.id) * 2 * PI;
  for (let ring = 1; ring <= (floor < wet ? 6 : 3); ring++) {
    for (let i = 0; i < 8 * ring; i++) {
      const a = start + i * PI / (4 * ring), tx = x + Math.sin(a) * ring * 0.84, tz = z + Math.cos(a) * ring * 0.84;
      if (occupied(tx, tz) || !W.sees(x, floor + 1, z, tx, floor + 1, tz)) continue;
      const turn = mode === 'sit' || reason === 'drink' || reason === 'well';
      const f = turn ? Math.atan2(x + Math.sin(face || 0) * 1.8 - tx, z + Math.cos(face || 0) * 1.8 - tz) : face;
      return [row[0], tx, tz, f, mode, reason];
    }
  }
  return row;
};
// walking around houses: go through the village square (and the gate) when the straight way is blocked
function blocked(ax, az, bx, bz, street) {
  const W = Game.W(), L = Math.hypot(bx - ax, bz - az), n = Math.ceil(L / (street ? 0.48 : 1.1));
  if (street && W.water && W.heightAt(bx, bz) < W.water.level - 0.12) return true;
  for (let i = 1; i < n; i++) { const x = ax + (bx - ax) * i / n, z = az + (bz - az) * i / n;
    // In a village the short walls and round wells matter as much as the houses.
    if (street) { if (Game.solidAt(x, z, 0.36) || W.water && W.heightAt(x, z) < W.water.level - 0.12) return true; continue; }
    for (const c of W.near(x, z)) { if (!c.on || c.t !== 'b' || (c.y1 - c.y0) < 1.3) continue; const dx = x - c.x, dz = z - c.z, lx = dx * c.ca - dz * c.sa, lz = dx * c.sa + dz * c.ca; if (Math.abs(lx) < c.hw + 0.3 && Math.abs(lz) < c.hd + 0.3) return true; } }
  return false;
}
AI.blocked = blocked;
/* v18.35 a real way round: A* on a 1 m grid (solid cells remembered). People used to slide along a wall towards a door on the far side of a house, all night long */
const NEIGHBOURS = [[1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1], [1, 1, 1.41], [1, -1, 1.41], [-1, 1, 1.41], [-1, -1, 1.41]];
const NAVM = new Map(); let navW = null, navDay = -1, navCols = 0, navLevel = -Infinity;
function cellS(cx, cz, street) {
  const k = (cx + 2048) * 8192 + (cz + 2048);
  let v = NAVM.get(k);
  if (v === undefined) {
    v = Game.solidAt(cx + 0.5, cz + 0.5, 0.36) ? 1 : navW.heightAt(cx + 0.5, cz + 0.5) < navLevel - 0.12 ? 2 : 0;
    NAVM.set(k, v);
  }
  return v === 1 || (street && v === 2);
}
AI.pathTo = function (x0, z0, x1, z1, street) {
  const W = Game.W(), S = Sf(), level = W.water ? W.water.level : -Infinity;
  if (navW !== W || navDay !== S.day || navCols !== W.cols.length || Math.abs(navLevel - level) > 0.15) {
    NAVM.clear(); navW = W; navDay = S.day; navCols = W.cols.length; navLevel = level;
  }
  const sx = Math.floor(x0), sz = Math.floor(z0), gx = Math.floor(x1), gz = Math.floor(z1), key = (x, z) => (x + 2048) * 8192 + (z + 2048); if (Math.abs(sx - gx) > 90 || Math.abs(sz - gz) > 90) return null;
  const hsc = (x, z) => { const a = Math.abs(x - gx), b = Math.abs(z - gz); return Math.max(a, b) + 0.41 * Math.min(a, b); };
  const gS = new Map(), from = new Map(), heap = []; const push = (f, x, z) => { heap.push([f, x, z]); let i = heap.length - 1; while (i > 0) { const p = (i - 1) >> 1; if (heap[p][0] <= heap[i][0]) break; const t = heap[p]; heap[p] = heap[i]; heap[i] = t; i = p; } };
  const pop = () => { const top = heap[0], l = heap.pop(); if (heap.length) { heap[0] = l; let i = 0; for (;;) { const a = 2 * i + 1, b = a + 1; let m = i; if (a < heap.length && heap[a][0] < heap[m][0]) m = a; if (b < heap.length && heap[b][0] < heap[m][0]) m = b; if (m === i) break; const t = heap[m]; heap[m] = heap[i]; heap[i] = t; i = m; } } return top; };
  gS.set(key(sx, sz), 0); push(hsc(sx, sz), sx, sz); let n = 0, found = false;
  while (heap.length && n++ < 3500) { const [estimate, x, z] = pop(), k0 = key(x, z), g0 = gS.get(k0);
    if (street && estimate > g0 + hsc(x, z) + 1e-6) continue; // a cheaper way here already won
    if (x === gx && z === gz) { found = true; break; }
    for (const [dx, dz, c] of NEIGHBOURS) { const nx = x + dx, nz = z + dz; if ((nx !== gx || nz !== gz) && cellS(nx, nz, street)) continue; if (dx && dz && (cellS(x + dx, z, street) || cellS(x, z + dz, street))) continue;
      const k = key(nx, nz), g = g0 + c; if (gS.has(k) && gS.get(k) <= g) continue; gS.set(k, g); from.set(k, k0); push(g + hsc(nx, nz), nx, nz); } }
  if (!found) return null; const cells = []; let k = key(gx, gz); const k0 = key(sx, sz); while (k !== undefined && k !== k0) { cells.push([Math.floor(k / 8192) - 2048 + 0.5, (k % 8192) - 2048 + 0.5]); k = from.get(k); } cells.reverse();
  // Test the real endpoint when smoothing a street path. The centre of its grid cell
  // may be on the other side of a corner from the place at the well.
  if (street && cells.length) cells[cells.length - 1] = [x1, z1];
  const out = []; let ax = x0, az = z0, i = 0; while (i < cells.length) { let j = Math.min(cells.length - 1, i + 14); while (j > i && blocked(ax, az, cells[j][0], cells[j][1], street)) j--; out.push(cells[j]); ax = cells[j][0]; az = cells[j][1]; i = j + 1; } if (out.length) out.pop(); return out; };
AI.route = function (v, n, x, z) {
  if (!blocked(n.x, n.z, x, z, true)) return null; const way = AI.pathTo(n.x, n.z, x, z, true); if (way) return way; const hub = v.spots.hub || [v.x, v.z]; const path = [[hub[0], hub[1]]];
  if (v.gate) { const outN = Math.hypot(n.x - v.x, n.z - v.z) > v.r * 0.8, outD = Math.hypot(x - v.x, z - v.z) > v.r * 0.8; if (outN) path.unshift([v.gate[0], v.gate[1]]); if (outD) path.push([v.gate[0], v.gate[1]]); }
  return path;
};
// villagers become ordinary NPCs whose schedule comes from AI.plan
AI.register = function (EP) { for (const v of EP.villages || []) for (const f of v.folk) AI.addFolk(EP, v, f); };
/* v18.23 one villager at a time, so later scripts (village.js) can add more people to a village */
AI.addFolk = function (EP, v, f) { if (v.folk.indexOf(f) < 0) v.folk.push(f); {
    const hm = v.homes[f.home || 0] || [v.x, v.z, 0];
    EP.npcs.push({ id: f.id, name: f.name, look: f.look, x: hm[0], z: hm[1], face: hm[2] || 0, scale: f.scale || (f.age === 'kid' ? 0.6 : 1), prop: f.prop, mount: f.mount, pack: f.pack,
      show: S => (!v.when || v.when(S)) && (!f.when || f.when(S)), sched: S => AI.plan(v, f, S), route: (n, x, z) => AI.route(v, n, x, z),
      village: v, folk: f, walkSp: f.age === 'old' ? 1.15 : f.age === 'kid' ? 2.1 : 1.55, rider: f.age === 'kid' || f.rider });
  }
};

// =================================================================== WORDS
const ROLE_N = { farmer: '농부', water: '물 긷는 여인', potter: '토기장이', weaver: '베 짜는 여인', merchant: '상인', elder: '성읍의 장로', child: '아이', shepherd: '목자', hunter: '사냥꾼', oldwoman: '할머니' };
/* v58m how people speak: grown-ups 「-해요」, children 「-해요」 and call him 형 · 오빠 · 아저씨 · 총리님, old men 「-하네」 to a young man.
   Once he is the vizier everybody is polite. What they talk about follows the land they live in and the times (풍년 · 흉년 …). */
const vz = () => callOf(Sf()) === '총리님', times = () => (G.Persona && G.Persona.times ? G.Persona.times() : '');
const jong = w => { const c = String(w || '').charCodeAt(String(w || '').length - 1); return c >= 0xac00 && c <= 0xd7a3 ? (c - 0xac00) % 28 : 0; }, J = (w, a, b) => w + (jong(w) ? a : b), JRO = w => w + (jong(w) && jong(w) !== 8 ? '으로' : '로');
function tone(n) { const p = n && G.Persona && G.Persona.of && G.Persona.of(n.id), f = n && n.d && n.d.folk, a = p ? p.grp : f && f.age === 'kid' ? 'kid' : (f && f.age === 'old') || (n && n.d && n.d.stranger === 'elder') ? 'old' : 'adult'; return a === 'kid' ? 'kid' : a === 'old' && !(p && p.fem) && !(f && f.role === 'oldwoman') && !vz() ? 'old' : 'adult'; }
const youOf = n => (G.Persona && G.Persona.you && G.Persona.you(n.id)) || (vz() ? '총리님' : '아저씨');
const landOf = n => { const E = G.EP && G.EP.joseph; return !E || EPf() !== E ? 'canaan' : n.x > 1000 ? 'far' : n.x > 110 ? 'canaan' : 'egypt'; };
const put = (t, n) => String(t).replace(/\{you(?:\|([^/}]*)\/([^}]*))?\}/g, (m, a, b) => { const w = youOf(n); return a === undefined ? w : w + (jong(w) ? a : b); });
/* one of these for this speaker (never the one heard last) */
const heard = []; function by(n, T) { const L0 = Array.isArray(T) ? T : T[tone(n)] || T.adult, L = L0.filter(t => !heard.includes(t)), t = rnd(L.length ? L : L0); heard.push(t); if (heard.length > 14) heard.shift(); return put(t, n); }
Object.assign(AI, { by, tone, put, you: youOf, vz, J }); /* for the other talk files: AI.by(npc, { adult: [..], old: [..], kid: [..] }) */
const SMALL = {
  farmer: ['올해는 보리가 잘 여물 것 같아요.', '밭 가는 일은 허리가 아프지만, 거둘 때면 다 잊어요.', '씨를 뿌리면 거두는 날이 꼭 오더라고요.', '땅이 물을 마시는 날이 제일 좋아요.', '돌을 골라내야 쟁기가 안 상해요.'],
  water: ['우물가에서 물을 긷다 보면 온 동네 소식을 다 들어요.', '물동이가 무거워도 집에 물이 있어야 마음이 놓여요.', '아이들이 우물가에서 물장난을 치다가 혼났어요.', '새벽 물이 제일 맑고 시원해요.'],
  potter: ['진흙은 손이 이끄는 대로 모양이 돼요.', '불에 잘 구워야 안 깨지는 그릇이 되지요.', '이 항아리 하나면 한 철 곡식은 거뜬히 담아요.'],
  weaver: ['실 한 올 한 올이 모여 옷 한 벌이 되지요.', '이 무늬는 우리 어머니께 배웠어요.', '양털을 잘 빗어야 실이 고와요.'],
  merchant: ['좋은 물건은 사람을 다시 오게 하지요.', '다메섹 상인이 양털 값을 후하게 쳐 줬어요.', '저울추를 속이는 장사꾼은 오래 못 가요.'],
  elder: ['좋은 것은 천천히 자라요. 이 나이가 되니 그게 보이네요.', '말은 아끼고 귀는 열어 두는 게 좋더라고요.', '약속을 지키는 사람이 끝까지 믿음을 얻지요.'],
  child: ['저는 커서 사냥꾼이 될 거예요!', '저기 도마뱀 봤어요? 엄청 빨라요!', '엄마가 해 지기 전에 들어오래요.', '저 돌멩이 멀리 던질 수 있어요. 보여 줄까요?', '어제 양이 새끼를 낳았어요! 하얀 새끼요!'],
  shepherd: ['양은 목자의 목소리를 알아들어요.', '물이 있는 곳에 풀이 있고, 풀이 있는 곳에 양이 있지요.', '밤에 늑대가 울면 잠을 설쳐요.', '어린양은 품에 안고 가야 해요.'],
  hunter: ['바람을 안고 다가가야 짐승이 냄새를 못 맡아요.', '새벽이면 가젤이 물을 마시러 내려와요.', '활시위는 마른 힘줄로 매야 오래가요.'],
  oldwoman: ['따뜻한 죽 한 그릇이 보약이지요.', '젊을 때 부지런히 움직여 두면 늙어서 편해요.', '아이고, 우리 손주 얼굴이 생각나네요.'],
};
const LIKES = { farmer: ['bread', 'cheese', 'stew'], water: ['flower', 'oil', 'fig'], potter: ['bread', 'roast', 'clay'], weaver: ['wool', 'thread', 'flower'], merchant: ['cheese', 'oil', 'honey'], elder: ['herb', 'honey', 'stew'],
  child: ['flower', 'fig', 'honey', 'feather'], shepherd: ['bread', 'cheese', 'milk'], hunter: ['roast', 'bread', 'sinew'], oldwoman: ['herb', 'fig', 'stew', 'flower'] };
/* t: by the hour (morning · noon · evening · night)   w: the weather   f: to a friend, to someone they know */
const HI = {
  adult: { t: [['좋은 아침이에요!', '일찍 나오셨네요.', '잘 주무셨어요?'], ['해가 뜨거워요. 그늘에서 좀 쉬다 가세요.', '점심은 드셨어요?', '이 더위에 어딜 그렇게 바삐 가세요?'], ['벌써 해가 기우네요.', '저녁 바람이 시원하네요.', '오늘도 애쓰셨어요.'], ['이 시간에 어쩐 일이세요?', '밤길 조심하세요.', '오늘따라 별이 참 많네요.']],
    w: { rain: ['비가 오네요. 어서 처마 밑으로 들어오세요.', '이런, 다 젖으셨네요!'], storm: ['이런 날엔 집에 있어야지요. 하늘이 무섭게 우네요.'], wind: ['바람이 세네요. 옷깃 여미세요.'], dust: ['모래바람이에요! 입을 가리세요.'], fog: ['안개가 짙어서 바로 앞도 안 보이네요.'], cloudy: ['구름이 끼니 한결 시원하네요.'] },
    f: [['왔어요? 안 그래도 기다렸어요.', '마침 잘 왔어요!'], ['또 만났네요!', '자주 보니 반갑네요.']] },
  old: { t: [['일찍 나왔구먼.', '잘 잤는가?'], ['해가 뜨겁네. 그늘로 들어오게.', '점심은 먹었는가?'], ['해가 기우는구먼.', '오늘도 애썼네.'], ['이 밤에 어딜 가나?', '별이 참 많구먼.']],
    w: { rain: ['비가 오는구먼. 어서 처마 밑으로 들어오게.'], storm: ['하늘이 사납네. 오늘은 집에 있게나.'], wind: ['바람이 세구먼. 옷깃 여미게.'], dust: ['모래바람일세! 입을 가리게.'], fog: ['안개가 짙구먼. 발밑 조심하게.'], cloudy: ['구름이 끼니 무릎이 먼저 아는구먼.'] },
    f: [['왔는가! 안 그래도 기다렸네.'], ['또 보는구먼. 반갑네.']] },
  kid: { t: [['안녕하세요!', '일찍 일어났네요! 저도요!'], ['안녕하세요! 어디 가요?', '저 지금 엄청 바빠요. 노느라고요!'], ['저 조금 있으면 들어가야 해요. 그 전에 많이 놀 거예요!', '해가 빨개졌어요!'], ['저 안 졸려요. 진짜예요. 하암…', '별이 엄청 많아요!']],
    w: { rain: ['비다! 비 맞아도 돼요?'], storm: ['우르릉! 저 안 무서워요. …조금만 무서워요.'], wind: ['바람이 자꾸 저를 밀어요!'], dust: ['눈에 모래 들어갔어요!'], fog: ['아무것도 안 보여요! 숨바꼭질하기 딱 좋아요!'], cloudy: ['해가 구름 뒤에 숨었어요!'] },
    f: [['{you}! 기다렸어요!', '{you}다! 여기예요, 여기!'], ['{you|이/가} 또 왔어요! 신난다!']] },
  vz: { t: [['좋은 아침입니다, 총리님!', '총리님, 일찍 나오셨습니다.'], ['총리님, 해가 뜨겁습니다. 그늘에서 쉬어 가십시오.', '총리님, 점심은 드셨습니까?'], ['벌써 해가 기웁니다, 총리님.', '총리님, 오늘도 애쓰셨습니다.'], ['밤이 깊었습니다. 조심히 들어가십시오, 총리님.', '오늘따라 별이 참 많습니다, 총리님.']],
    w: { rain: ['총리님, 비가 옵니다. 어서 처마 밑으로 드십시오.'], storm: ['총리님, 하늘이 사납습니다. 어서 지붕 밑으로 드십시오!'], wind: ['바람이 셉니다, 총리님. 옷깃을 여미십시오.'], dust: ['모래바람입니다, 총리님! 입을 가리십시오.'], fog: ['안개가 짙습니다. 발밑을 조심하십시오, 총리님.'], cloudy: ['구름이 끼니 한결 시원합니다, 총리님.'] },
    f: [['총리님! 기다리고 있었습니다.', '오셨군요, 총리님! 반갑습니다.'], ['총리님, 또 뵙습니다!']] },
};
function greet(S, n) {
  const h = hourOf(S), Wx = G.Weather, k = Wx ? Wx.kind(S) : 'clear', fr = friend(n.id), tn = tone(n), T = HI[tn === 'kid' ? 'kid' : vz() ? 'vz' : tn];
  const w = T.w[k], t = T.t[h < 4.5 ? 3 : h < 10 ? 0 : h < 15 ? 1 : h < 19.6 ? 2 : 3];
  if (fr >= 3 && Math.random() < 0.5) return by(n, T.f[fr >= 6 ? 0 : 1]);
  if (w && Math.random() < 0.5) return by(n, w); if (tn === 'kid' && vz() && Math.random() < 0.5) return by(n, ['총리님! 안녕하세요!', '총리님이다! 안녕하세요!']);
  return by(n, t);
}
const friend = id => { const S = Sf(); return (S.fr && S.fr[id]) || 0; };
function addFriend(n, k, quiet) { const S = Sf(); S.fr = S.fr || {}; const o = S.fr[n.id] || 0; S.fr[n.id] = clamp(o + k, 0, 10); void 0; }
// what villagers say about the hero's life
function remarks(S, n) {
  const P = Game.P, out = [], f = Game.feat('surv') && S.surv ? S.surv : null, v = vz();
  if (f && f.food < 35) out.push(['hungry', by(n, { adult: [v ? '총리님, 얼굴이 핼쑥하세요. 식사는 하셨어요?' : '얼굴이 핼쑥해요. 밥은 먹고 다니세요?'], old: ['얼굴이 핼쑥하구먼. 밥은 먹고 다니는가?'], kid: ['방금 {you} 배에서 꼬르륵 소리 났어요!'] })]);
  if (Game.feat('warm') && S.surv && S.surv.warm < 40) out.push(['cold', by(n, { adult: ['입술이 파래요! 불 곁에 가서 몸 좀 녹이세요.'], old: ['입술이 파랗구먼! 불 곁에 가서 몸 좀 녹이게.'], kid: ['입술이 파래요! 추워요?'] })]);
  if (P.ride) { const a = P.ride.m.sp === 'camel' ? 0 : P.ride.m.sp === 'horse' ? 1 : 2; out.push(['ride', by(n, { adult: [['낙타를 타고 오셨네요! 높은 데서 보면 다 보이겠어요.', '말이 참 늠름하네요! 이름이 뭐예요?', '나귀가 참 순해 보여요. 이름이 뭐예요?'][a]], old: [['낙타로구먼! 높은 데서 보니 어떤가?', '말이 참 늠름하구먼! 이름이 뭔가?', '나귀가 참 순하게 생겼구먼. 이름이 뭔가?'][a]], kid: [['우와, 낙타다! 침 안 뱉어요?', '우와, 말이다! 만져 봐도 돼요?', '우와, 나귀다! 만져 봐도 돼요?'][a]] })]); }
  if (G.Build && (S.bld || []).some(b => b.k === 'house')) out.push(['house', by(n, { adult: [v ? '저 흙벽돌집을 총리님이 손수 지으셨다면서요? 솜씨가 대단하세요.' : '들판에 흙벽돌집 지으신 분 맞지요? 솜씨가 좋으시던데요.'], old: ['들판에 흙벽돌집을 지은 게 자네지? 솜씨가 좋더구먼.'], kid: ['저기 흙벽돌집, {you|이/가} 지었어요? 저도 하나 지어 주세요!'] })]);
  else if ((S.bld || []).length) out.push(['built', by(n, { adult: ['지으신 것 봤어요. 손재주가 좋으시네요.'], old: ['자네가 지은 것 봤네. 손재주가 좋구먼.'], kid: ['저거 {you|이/가} 만들었어요? 멋지다!'] })]);
  if (G.Build && G.Build.homePens(S).some(p => S.herds[p.id] && S.herds[p.id].list.length)) out.push(['herd', by(n, { adult: ['가축을 키우신다면서요? 구유 물은 날마다 갈아 줘야 해요.'], old: ['가축을 키운다지? 구유 물은 날마다 갈아 주게.'], kid: ['저도 동물들한테 먹이 줘 보고 싶어요!'] })]);
  if (S.hero && S.hero.lvl >= 5) out.push(['strong', by(n, { adult: ['팔뚝을 보니 들짐승도 무서워하겠어요.'], old: ['팔뚝을 보니 들짐승도 무서워하겠구먼.'], kid: ['팔 좀 만져 봐도 돼요? 우와, 돌 같다!'] })]);
  return out;
}
/* what is going round: by the land and the times; what children hear is not what grown-ups hear */
const RUM = {
  kid: { egypt: ['강가에 하마 가족이 산대요! 아기 하마도 있대요!', '시돈에서 온 배에 원숭이가 타고 있었대요!', '우리 동네 고양이가 새끼를 다섯 마리나 낳았어요. 제가 세어 봤어요!', '옆집 형이 악어를 봤대요. 근데 그 형은 맨날 부풀려서 말해요.'], canaan: ['어제 양이 새끼를 낳았어요! 아직 비틀비틀 걸어요.', '저 언덕에 여우 굴이 있어요. 어른들은 몰라요!', '낙타를 백 마리나 끌고 가는 사람을 봤어요. 음, 열 마리였나?'] },
  egypt: [['요즘 강가에 악어가 자주 보인대요. 물가에선 조심하세요.', '요즘 강가에 악어가 자주 보인다더군. 물가에선 조심하게.'], ['나루에 시돈 배가 들어왔대요. 향나무 냄새가 여기까지 나요.', '나루에 시돈 배가 들어왔다더군. 향나무 냄새가 여기까지 난다네.'], ['간밤에 하마가 밭을 밟고 갔대요. 온 동네가 횃불을 들고 쫓았다나 봐요.', '간밤에 하마가 밭을 밟고 갔다더군. 온 동네가 횃불을 들고 쫓았다네.'], ['피라미드 마을에서 큰 돌을 끈대요. 일꾼보다 구경꾼이 더 많다던데요.', '피라미드 마을에서 큰 돌을 끈다더군. 일꾼보다 구경꾼이 더 많다네.'], ['밤이면 사막 쪽에서 재칼이 울어요. 문단속 잘하세요.', '밤이면 사막 쪽에서 재칼이 운다네. 문단속 잘하게.']],
  plenty: [['곳간을 하나 더 짓는대요. 어디까지 쌓을 셈인지 몰라요.'], ['서기들이 곡식을 세다가 손을 들었대요. 셀 수가 없어서요.'], ['장터에 빵 굽는 집이 둘이나 늘었어요. 골라 먹게 생겼어요.']],
  famine: [['곳간 앞에 새벽부터 줄을 선대요. 그래도 다들 받아 간다니 다행이지요.'], ['강 한가운데 모래톱이 드러났대요. 걸어서 건넌 사람도 있다던데요.'], ['북쪽 길로 먼 나라 사람들이 끝도 없이 내려온대요.']],
  canaan: [['요즘 들에 늑대가 자주 나타난대요. 밤길 조심하세요.', '요즘 들에 늑대가 자주 나타난다더군. 밤길 조심하게.'], ['남쪽으로 대상이 지나갔는데, 향품 냄새가 온 길에 가득했어요.', '남쪽으로 대상이 지나갔는데, 향품 냄새가 온 길에 가득했다네.'], ['어제 새끼 양이 셋이나 태어났대요.', '어제 새끼 양이 셋이나 태어났다는구먼.'], ['저 언덕 너머 상수리 숲엔 사슴이 산대요.', '저 언덕 너머 상수리 숲엔 사슴이 산다네.'], ['비가 오면 시냇물이 금방 불어요. 건널 때 조심하세요.', '비가 오면 시냇물이 금방 분다네. 건널 때 조심하게.']],
};
/* v58m what he did for somebody in this place comes first (js/depth.js), once from each neighbour */
const newsOf = (S, n) => (G.FarCity && G.FarCity.rumor && G.FarCity.rumor(S, tone(n))) || (G.Depth && G.Depth.gossip && G.Depth.gossip(n)) || rumor(S, n);
function rumor(S, n) { const EP = EPf(), k = tone(n), l = landOf(n) === 'egypt' ? 'egypt' : 'canaan', tm = times(); if (k === 'kid') return by(n, RUM.kid[l]);
  const own = EP.rumors ? EP.rumors(S, n) : [], pool = RUM[l].concat(l === 'egypt' && (tm === 'plenty' || tm === 'famine') ? RUM[tm].concat(RUM[tm]) : []).map(x => k === 'old' ? x[1] || x[0] : x[0]);
  return by(n, k !== 'old' && own.length && Math.random() < 0.4 ? own : pool); }

// =================================================================== REQUESTS (generated side quests)
const REQ = {
  farmer: [['straw', 4], ['stone', 5], ['branch', 6], ['clay', 3]], water: [['clay', 3], ['reed', 4], ['flower', 3], ['fig', 3]], potter: [['clay', 6], ['wood', 2], ['branch', 5]], weaver: [['wool', 4], ['flax', 3], ['thread', 1]],
  merchant: [['wool', 6], ['cheese', 2], ['cloth', 1], ['oil', 1]], elder: [['herb', 2], ['bread', 1], ['honey', 1], ['fig', 4]], child: [['flower', 3], ['fig', 2], ['feather', 2]], shepherd: [['hay', 4], ['herb', 2], ['bread', 2], ['K', 'wolf', 2]],
  hunter: [['meat', 2], ['hide', 2], ['sinew', 1], ['K', 'hare', 2], ['K', 'boar', 1], ['K', 'gazelle', 1], ['feather', 4]], oldwoman: [['herb', 2], ['fig', 3], ['milk', 2]],
};
const WHY = { straw: '지붕을 새로 이으려는데', stone: '담장이 무너져서', branch: '땔나무가 다 떨어져서', clay: '항아리를 빚으려는데', reed: '바구니를 엮으려는데', flower: '딸아이 혼례 화관을 만들려는데', fig: '손님상에 올리려는데', wood: '가마에 불을 넣으려는데',
  wool: '겨울 겉옷을 지으려는데', flax: '세마포를 짜려는데', thread: '짜던 천을 마저 짜려는데', cheese: '대상이 치즈를 찾아서', cloth: '새 장막을 지으려는데', oil: '등잔 기름이 떨어져서', herb: '무릎이 쑤셔서', bread: '앓아누운 이웃에게 가져다주려는데', honey: '며칠째 목이 칼칼해서',
  feather: '화살 깃으로 쓰려는데', hay: '새끼 양들을 먹여야 해서', meat: '말린 고기를 만들어 두려는데', hide: '신발을 지으려는데', sinew: '활시위가 끊어져서', milk: '젖이 모자란 아기에게 먹이려는데' };
const WHY2 = { child: { flower: '엄마한테 화관을 만들어 드릴 건데', fig: '동생이랑 나눠 먹을 건데', feather: '깃털 모자를 만들 건데' }, farmer: { clay: '담벼락 금 간 데를 바르려는데' }, water: { clay: '화덕 갈라진 데를 메우려는데' }, shepherd: { herb: '다친 양 다리에 붙여 줘야 해서', bread: '며칠은 들에서 지내야 해서' }, oldwoman: { fig: '손주들이 온다고 해서' }, merchant: { wool: '대상이 양털을 찾아서' } };
/* 짚 네 단, 꽃 세 송이: things are counted the way people count them */
const UNIT = { straw: '단', stone: '개', branch: '개', clay: '덩이', reed: '줄기', flower: '송이', fig: '개', wood: '토막', wool: '뭉치', flax: '단', thread: '타래', cheese: '덩이', cloth: '필', oil: '병', herb: '포기', bread: '개', honey: '병', feather: '개', hay: '단', meat: '덩이', hide: '장', sinew: '가닥', milk: '병' }, KN = ['', '한', '두', '세', '네', '다섯', '여섯', '일곱', '여덟'];
const ANIM_N = { wolf: '늑대', hare: '들토끼', boar: '멧돼지', gazelle: '가젤', partridge: '자고새', deer: '사슴', dove: '비둘기', goose: '나일 거위', wgoat: '들염소', oryx: '오릭스', ostrich: '타조' };
const dq = S => S.dq || (S.dq = {});
function regQuest(id, d) {
  const EP = EPf(), L = G.Life; EP.quests = EP.quests || {}; const it = d.item && Game.ITEMS[d.item], nm = it ? it.n : d.item, giver = () => Game.ENT.npcs[d.giver] || { id: d.giver, d: {} };
  const obj = d.kill ? [{ t: (S2, G2, st) => `${ANIM_N[d.kill] || d.kill} 사냥 (${Math.min(d.n, L.killsSince(st, d.kill))}/${d.n})`, ok: (S2, G2, st) => L.killsSince(st, d.kill) >= d.n }]
    : [{ t: (S2, G2) => `${nm} ${Math.min(d.n, G2.inv(d.item))}/${d.n}`, ok: (S2, G2) => G2.have(d.item, d.n) }];
  EP.quests[id] = { title: d.title, giver: d.giver, desc: d.desc, obj, dyn: true, kill: d.kill || null, when: () => false, take: d.kill ? null : { [d.item]: d.n }, reward: { silver: d.silver, xp: d.xp },
    prog: () => by(giver(), d.kill ? { adult: ['사냥은 잘돼 가요?'], old: ['사냥은 잘돼 가는가?'], kid: ['잡았어요? 잡았어요?'] } : { adult: [`${J(nm, '은', '는')} 좀 구하셨어요?`], old: [`${J(nm, '은', '는')} 좀 구했는가?`], kid: [`${nm} 구했어요?`] }),
    done: () => [{ n: d.name, t: by(giver(), d.kill ? { adult: ['정말 잡아 오셨네요! 이제 마음 놓고 지내겠어요. 고마워요!'], old: ['정말 잡아 왔구먼! 이제 두 다리 뻗고 자겠네. 고맙네!'], kid: ['진짜 잡았어요? 우와, 고마워요!'] } : { adult: [`${J(nm, '을', '를')} 구해 오셨네요! 정말 고마워요. 얼마 안 되지만 받아 주세요.`], old: [`${J(nm, '을', '를')} 구해 왔구먼! 고맙네. 얼마 안 되지만 받아 두게.`], kid: [`우와, ${nm}! 진짜 구해 왔네요! 고마워요! 이건 아빠가 드리래요.`] }) }],
    finish: (S2) => { delete dq(S2)[id]; delete EP.quests[id]; const n = Game.ENT.npcs[d.giver]; if (n) addFriend(n, 3); } };
}
function makeRequest(n, S) {
  const role = n.d.folk ? n.d.folk.role : n.d.stranger === 'hunter' ? 'hunter' : n.d.stranger === 'shepherd' ? 'shepherd' : null; const pool = REQ[role]; if (!pool) return null;
  if (Object.keys(dq(S)).length >= 2 || Object.values(dq(S)).some(q => q.giver === n.id)) return null;
  const r = rnd(pool), kill = r[0] === 'K', item = kill ? null : r[0], cnt = kill ? r[2] : r[1];
  if (!kill && !Game.ITEMS[item]) return null; const short = n.name.split(' ').pop();
  const val = kill ? 14 * cnt : Game.ITEMS[item].p * cnt; const silver = Math.round(val * 1.5 + 6 + Math.random() * 6);
  const id = 'dq' + (S.dqN = (S.dqN || 0) + 1), why = kill ? '' : (WHY2[role] && WHY2[role][item]) || WHY[item] || '쓸 데가 있어서', q = kill ? '' : `${Game.ITEMS[item].n} ${KN[cnt] || cnt} ${UNIT[item] || '개'}`, an = kill ? ANIM_N[r[1]] : '';
  const d = { giver: n.id, name: n.name, short, item, kill: kill ? r[1] : null, n: cnt, silver, xp: 12 + cnt * 2, title: `${short}의 부탁`, desc: kill ? `${J(an, '이', '가')} 가축을 해쳐요` : `${why} ${J(q, '이', '가')} 필요해요` };
  const sv = G.Econ ? G.Econ.boost(silver) : silver; /* v18.55 what they will really pay */
  return { id, d, line: by(n, kill ? { adult: [`요즘 ${an} 때문에 골치가 아파요. ${KN[cnt] || cnt} 마리만 잡아 주시면 은 ${sv}세겔을 드릴게요.`], old: [`요즘 ${an} 때문에 골치가 아프다네. ${KN[cnt] || cnt} 마리만 잡아 주면 은 ${sv}세겔을 줌세.`] }
    : { adult: [`${why} ${J(q, '이', '가')} 모자라요. 구해다 주시면 은 ${sv}세겔을 드릴게요.`], old: [`${why} ${J(q, '이', '가')} 모자라다네. 구해다 주면 은 ${sv}세겔을 줌세.`], kid: [`${why} ${J(q, '이', '가')} 없어요. 구해 주면 아빠가 은 ${sv}세겔 준댔어요!`] }) };
}
function acceptRequest(rq) { const S = Sf(); dq(S)[rq.id] = rq.d; regQuest(rq.id, rq.d); G.Life.accept(rq.id); }

// =================================================================== STRANGERS
const ST = AI.ST = {
  beggar: { n: '구걸하는 사람', sit: true, where: 'road', life: 330, call: ['먹을 것 좀 나눠 주세요…', '사흘을 굶었어요…'], persona: '가뭄에 밭과 양을 다 잃고 길가에서 구걸하는 늙은 남자. 지치고 서글프지만 친절에 깊이 감사한다.' },
  hunter: { n: '떠돌이 사냥꾼', prop: 'bow', where: 'wild', wander: 9, life: 300, call: ['쉿! 짐승이 놀라요.', '사냥하러 오셨어요?'], persona: '들에서 혼자 사냥하며 사는 무뚝뚝하지만 정 많은 사냥꾼. 짐승의 습성과 들판의 지형을 잘 안다.' },
  traveler: { n: '나귀 탄 나그네', mount: 'donkey', pack: 0x8a6a48, where: 'road', travel: true, life: 260, call: ['저기요! 길 좀 물을게요.', '안녕하세요! 먼 길 가세요?'], persona: '여러 성읍을 오가며 소식을 전하는 나그네. 이집트, 다메섹, 갈대아 우르 같은 먼 곳 이야기를 즐겨 한다.' },
  caravan: { n: '이스마엘 대상', mount: 'camel', where: 'road', travel: true, train: 2, life: 300, call: ['향품 사세요! 길르앗 유향이에요!', '좋은 물건 많아요. 구경하고 가세요!'], persona: '낙타에 향품과 유향과 몰약을 싣고 길르앗에서 이집트로 가는 이스마엘 사람 상인. 흥정을 좋아하고 말솜씨가 좋다.' },
  shepherd: { n: '떠돌이 목자', prop: 'staff', where: 'wild', wander: 6, flock: 4, life: 320, call: ['여기 풀이 좋네요!', '혹시 제 양 못 보셨어요?'], persona: '풀과 물을 따라 양 떼를 몰고 다니는 순박한 목자. 양 한 마리 한 마리의 이름을 다 안다.' },
  elder: { n: '지팡이 짚은 노인', prop: 'staff', where: 'road', travel: true, slow: true, life: 320, call: { adult: ['옛이야기 하나 들어 보시겠어요?', '쉬어 가면서 이야기나 나누시지요.'], old: ['이보게, 옛이야기 하나 들어 보겠나?', '쉬어 가면서 이야기나 하세.'] }, persona: '아브라함 시절부터 전해 내려오는 이야기를 많이 아는 나이 지긋한 노인. 하나님을 경외하며 젊은이를 아낀다.' },
  wounded: { n: '다친 나그네', sit: true, where: 'road', life: 280, call: ['아이고… 다리를 다쳤어요. 좀 도와주세요…'], persona: '길에서 넘어져 다리를 다친 젊은 나그네. 아프지만 씩씩하려 애쓴다.' },
  waterwoman: { n: '물동이 진 여인', where: 'road', travel: true, life: 240, call: ['목마르면 물 한 모금 드세요.'], persona: '먼 우물에서 물을 길어 집으로 가는 상냥한 여인. 근처 우물과 샘을 잘 안다.' },
};
const TALES = [
  { title: '고향을 떠난 아브라함', t: '오래전, 여호와께서 아브람에게 이르셨어요. "너는 너의 본토 친척 아비 집을 떠나 내가 네게 지시할 땅으로 가라. 내가 너로 큰 민족을 이루고 네게 복을 주어 네 이름을 창대케 하리니 너는 복의 근원이 될지라." 아브람은 그 말씀을 좇아 길을 떠났어요. 그때 나이가 일흔다섯이었지요.', ref: '창세기 12:1–4' },
  { title: '하늘의 뭇별', t: '아브람에게는 아직 자식이 없었어요. 하나님이 그를 밖으로 이끌고 나가 말씀하셨지요. "하늘을 우러러 뭇별을 셀 수 있나 보라. 네 자손이 이와 같으리라." 아브람이 여호와를 믿으니, 여호와께서 이를 그의 의로 여기셨어요.', ref: '창세기 15:5–6' },
  { title: '마므레의 세 사람', t: '날이 뜨거울 때였어요. 아브라함이 장막 문에 앉았다가 맞은편에 선 세 사람을 보고 달려 나가 몸을 땅에 굽혔지요. 발 씻을 물을 가져오고, 떡과 송아지 요리와 버터와 우유를 차려 냈어요. 그날 아브라함은 아내 사라가 아들을 낳으리라는 말씀을 들었어요.', ref: '창세기 18:1–10' },
  { title: '브엘세바의 우물', t: '아브라함이 판 우물을 아비멜렉의 종들이 빼앗은 일이 있었어요. 아브라함은 암양 새끼 일곱을 따로 내어, 그 우물을 자기가 팠다는 증거로 삼았지요. 두 사람이 거기서 서로 맹세해서 그곳 이름이 브엘세바예요. 아브라함은 거기에 에셀나무를 심었어요.', ref: '창세기 21:25–33' },
  { title: '여호와 이레', t: '하나님이 아브라함을 시험하셨어요. 아브라함은 아들 이삭을 데리고 모리아 땅의 산으로 갔지요. 이삭이 물었어요. "불과 나무는 있거니와 번제할 어린 양은 어디 있나이까?" 아브라함이 대답했어요. "아들아 번제할 어린 양은 하나님이 자기를 위하여 친히 준비하시리라." 정말로 뒤에 숫양 한 마리가 수풀에 뿔이 걸려 있었어요.', ref: '창세기 22:1–14' },
];
const NEWS = { any: ['시돈에서는 향나무로 배를 짓는대요. 새 배가 들어오면 나루에 향이 다 밴다나요.', '다메섹으로 가는 대상을 만났어요. 낙타가 서른 마리는 됐을 거예요.', '길르앗에는 유향나무가 많아서 바람에서도 향이 난대요.', '갈대아 우르에는 하늘에 닿을 듯한 탑이 있대요. 다녀온 사람한테 들었어요.', '하란 장터에서는 점박이 양이 귀하대요. 값을 갑절로 쳐 준다나 봐요.', '바다 건너 섬에서는 소 등을 뛰어넘는 놀이를 한대요. 믿기세요?'],
  canaan: ['남쪽 애굽 땅에는 큰 강이 있어서 해마다 넘쳐 들판을 적신대요.', '브엘세바 우물 물맛이 제일이라던데, 정말 그래요?', '염해 쪽은 아직도 소금 냄새가 나요. 풀 한 포기 없더라고요.'],
  plenty: ['어느 마을을 지나도 곳간 짓는 소리가 나요.', '나귀 먹일 풀 걱정이 없으니 길이 절반은 짧아진 것 같아요.'], famine: ['가나안에도 양식이 떨어졌대요. 다들 애굽으로 내려온다고 해요.', '오는 길에 마른 우물을 넷이나 봤어요.'] };
const newsFor = n => { const l = landOf(n), tm = times(); return by(n, NEWS.any.concat(l === 'canaan' ? NEWS.canaan : [], NEWS[tm] ? NEWS[tm].concat(NEWS[tm]) : [])); };
let stN = 0, stT = 45;
function strangerLook(type) { const EP = EPf(), L = (EP.strangers && EP.strangers.looks) || {}; return L[type] || L.default || { skin: 0xc0885a, top: 0x8a7a60, trim: 0x4a3a2a, hair: 0x3a2a1a, headwear: 'cloth', clothCol: 0xb8a888, bandCol: 0x3a2a1a }; }
function roadPath(S, len) {
  const EP = EPf(), P = Game.P, roads = EP.roads || []; let best = null, bd = 60;
  for (let ri = 0; ri < roads.length; ri++) { const r = roads[ri]; for (let i = 0; i < r.length - 1; i++) { const a = r[i], b = r[i + 1], vx = b[0] - a[0], vz = b[1] - a[1], L2 = vx * vx + vz * vz || 1; const t = clamp(((P.x - a[0]) * vx + (P.z - a[1]) * vz) / L2, 0, 1); const x = a[0] + vx * t, z = a[1] + vz * t, d = Math.hypot(P.x - x, P.z - z); if (d < bd) { bd = d; best = { ri, i, t, x, z }; } } }
  if (!best) return null; const r = roads[best.ri];
  // densify the polyline, then walk from `len` metres one way to `len` metres the other way
  const pts = []; for (let i = 0; i < r.length - 1; i++) { const a = r[i], b = r[i + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.ceil(L / 4)); for (let k = 0; k < n; k++) pts.push([a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n]); } pts.push(r[r.length - 1].slice());
  let ci = 0, cd = 1e9; pts.forEach((p, i) => { const d = Math.hypot(p[0] - best.x, p[1] - best.z); if (d < cd) { cd = d; ci = i; } });
  const dir = Math.random() < 0.5 ? 1 : -1; const out = []; let i0 = ci, acc = 0; while (i0 - dir >= 0 && i0 - dir < pts.length && acc < len) { acc += Math.hypot(pts[i0][0] - pts[i0 - dir][0], pts[i0][1] - pts[i0 - dir][1]); i0 -= dir; }
  for (let i = i0, a2 = 0; i >= 0 && i < pts.length && a2 < len * 2.2; i += dir) { out.push(pts[i]); if (out.length > 1) a2 += Math.hypot(pts[i][0] - out[out.length - 2][0], pts[i][1] - out[out.length - 2][1]); }
  return out.length > 3 ? { pts: out, near: best } : null;
}
function okGround(x, z) { const W = Game.W(), wl = W.water ? W.water.level : -99; return W.heightAt(x, z) > wl + 0.4 && W.slopeAt(x, z) < 0.35 && Math.max(Math.abs(x), Math.abs(z)) < W.half - 25; }
function inVillage(x, z) { for (const v of EPf().villages || []) if (Math.hypot(x - v.x, z - v.z) < v.r + 25) return true; const EP = EPf(); return EP.settled ? EP.settled(x, z) : false; }
function spawnStranger(S) {
  const EP = EPf(), P = Game.P, cfg = EP.strangers || {}; const arid = EP.aridAt ? EP.aridAt(P.x, P.z) : 0.3;
  const w = Object.assign({ beggar: 1, hunter: 1.1, traveler: 1.3, caravan: 0.5 + arid, shepherd: 1.2 - arid * 0.6, elder: 0.7, wounded: 0.45, waterwoman: 0.8 - arid * 0.4 }, cfg.weights ? cfg.weights(S) : {});
  for (const s of AI.strangers) w[s.type] = (w[s.type] || 0) * 0.15; if (S.flags.taleN >= TALES.length) w.elder *= 0.3;
  let tot = 0; for (const k in w) tot += Math.max(0, w[k]); let r = Math.random() * tot, type = 'traveler'; for (const k in w) { r -= Math.max(0, w[k]); if (r <= 0) { type = k; break; } }
  const T = ST[type]; let x, z, path = null, face = 0;
  if (T.where === 'road') { const rp = roadPath(S, T.travel ? 62 : 34); if (!rp) return;
    if (T.travel) { path = rp.pts; x = path[0][0]; z = path[0][1]; }
    else { const p = rp.pts[rp.pts.length - 1 - Math.floor(rp.pts.length * 0.2)]; const p2 = rp.pts[Math.max(0, rp.pts.length - 2 - Math.floor(rp.pts.length * 0.2))]; const ang = Math.atan2(p[0] - p2[0], p[1] - p2[1]) + PI / 2; x = p[0] + Math.sin(ang) * 2.6; z = p[1] + Math.cos(ang) * 2.6; face = ang + PI; } }
  else { const ca = Game.CAM.yaw + PI; let tries = 0; do { const a = ca + (Math.random() - 0.5) * 2.2, d = 30 + Math.random() * 22; x = P.x + Math.sin(a) * d; z = P.z + Math.cos(a) * d; tries++; } while (tries < 8 && (!okGround(x, z) || (EP.roadD && EP.roadD(x, z) < 4))); if (tries >= 8) return; }
  if (!okGround(x, z) || inVillage(x, z) || Math.hypot(x - P.x, z - P.z) < 18) return;
  const id = 'stg' + (++stN), name = T.n, d = { id, name, look: strangerLook(type), x, z, face, prop: T.prop, mount: T.mount, pack: T.pack, stranger: type, persona: T.persona, rider: false, noRide: true, talkR: T.mount ? 3.2 : 2.6, walkSp: T.slow ? 1.1 : 1.6 };
  const n = Game.spawnNPC(d); n.trav = true; if (T.sit) n.act = 'sitg';
  const s = { id, type, life: T.life, path, called: false, followers: [] };
  if (T.travel && path) Game.npcWalk(id, path[path.length - 1][0], path[path.length - 1][1], () => { s.arrived = true; }, T.mount === 'camel' ? 2.4 : T.mount ? 2.6 : T.slow ? 1.1 : 1.6, path.slice(1, -1));
  if (T.wander) n.wander = { r: T.wander, cx: x, cz: z, tx: null, wait: 2 };
  if (T.train) for (let k = 0; k < T.train; k++) { const fid = id + 'c' + k; Game.spawnNPC({ id: fid, name: '대상의 낙타', animal: 'camel', extra: { saddle: [0x8a5a3a, 0x6a4a2a][k % 2] }, x: x - Math.sin(face) * (3 + k * 3), z: z - Math.cos(face) * (3 + k * 3), noTalk: true, noTag: true }); s.followers.push(fid); }
  if (type === 'caravan') { const did = id + 'd'; Game.spawnNPC({ id: did, name: '낙타 몰이꾼', look: strangerLook('driver'), x: x + 1.5, z: z + 1.5, prop: 'staff', noTalk: true, noTag: true }); s.followers.push(did); }
  if (T.flock) for (let k = 0; k < T.flock; k++) { const fid = id + 's' + k; const sx = x + (Math.random() - 0.5) * 6, sz = z + (Math.random() - 0.5) * 6; Game.spawnNPC({ id: fid, name: '목자의 양', animal: 'sheep', pattern: k === 2 ? 'black' : 'plain', x: sx, z: sz, wander: 4, noTalk: true, noTag: true }); s.followers.push(fid); }
  AI.strangers.push(s); return s;
}
function despawn(s) { for (const f of s.followers) Game.removeNPC(f); Game.removeNPC(s.id); AI.strangers = AI.strangers.filter(x => x !== s); }
function strangers(dt, S) {
  const P = Game.P, EP = EPf(), cfg = EP.strangers;
  for (const s of AI.strangers.slice()) { const n = Game.ENT.npcs[s.id]; if (!n) { despawn(s); continue; } if(!n.talking&&!n.exchange)s.life -= dt; const d = Math.hypot(n.x - P.x, n.z - P.z);
    if ((s.arrived || s.life <= 0 || s.done) && !n.talking) { if (d > 45 || s.arrived && d > 30) { despawn(s); continue; } if (s.done && !n.walk && !s.leaving) { s.leaving = true; const a = Math.atan2(n.x - P.x, n.z - P.z); Game.npcWalk(s.id, n.x + Math.sin(a) * 70, n.z + Math.cos(a) * 70, () => { s.arrived = true; }, 1.8); n.sit = false; } }
    if (d > 150) { despawn(s); continue; }
    // caravan camels and drivers walk behind the leader, the flock drifts after its shepherd
    s.ft = (s.ft || 0) - dt; if (s.ft <= 0) { s.ft = 0.35; s.followers.forEach((fid, k) => { const f = Game.ENT.npcs[fid]; if (!f) return;
      if (f.d.animal === 'sheep') { if (f.wander) { f.wander.cx = n.x + Math.cos(k * 1.7) * 2.5; f.wander.cz = n.z + Math.sin(k * 1.7) * 2.5; } return; }
      const back = 3.2 + k * 3.1, tx = n.x - Math.sin(n.face) * back + (f.d.animal ? 0 : Math.cos(n.face) * 1.4), tz = n.z - Math.cos(n.face) * back - (f.d.animal ? 0 : Math.sin(n.face) * 1.4);
      if (Math.hypot(tx - f.x, tz - f.z) > 0.9) { f.walk = { x: tx, z: tz, sp: Math.min(4, Math.max(n.aspd || 0, 1) * 1.15 + Math.hypot(tx - f.x, tz - f.z) * 0.3), solid: false, stuck: 0 }; } }); }
    if (!s.called && d < 13 && !n.talking && !G.UI.busy() && Math.random() < dt * 0.4) { s.called = true; G.Life.bubble(s.id, by(n, ST[s.type].call), 3); }
  }
  stT -= dt; if (stT > 0) return; stT = 40 + Math.random() * 45;
  if (!cfg || (cfg.when && !cfg.when(S)) || AI.strangers.length >= (cfg.max || 2) || G.UI.busy() || Game.cineOn || (G.Combat && G.Combat.inCombat)) return;
  if (inVillage(P.x, P.z) || (EP.quiet && EP.quiet(S))) return;
  spawnStranger(S);
}

// =================================================================== TALK
AI.makeRequest = (n, S) => makeRequest(n, S); AI.acceptRequest = rq => acceptRequest(rq); AI.rumor = (S, n) => rumor(S, n); /* v18.54 for the notice boards (js/notice.js) */
AI.talk = function (n) {
  if (n.d.lambOf) { n.talking = false; if (!n.follow) { Game.npcFollow(n.id, true); sfx('bleat', { pitch: 1.4 }); G.UI.toast('어린양을 안았어요 · 목자에게 데려가요'); } return true; }
  if (n.d.folk) { if (n.d.folk.stall && G.Market && G.Market.talk(n)) return true; folkTalk(n); return true; }
  if (n.d.stranger) { strangerTalk(n); return true; }
  return false;
};
const freeOK = () => !!AI.sample && AI.sampleOK;
function endTalk(n) { return () => { n.talking = false; G.UI.lastTalk = performance.now(); }; }
function giftChoice(n, after) {
  const S = Sf(), likes = LIKES[n.d.folk ? n.d.folk.role : 'elder'] || [];
  const items = Object.keys(S.inv).filter(k => S.inv[k] > 0 && Game.ITEMS[k] && ['food', 'gift', 'crop', 'good', 'mat'].includes(Game.ITEMS[k].cat)).sort((a, b) => (likes.includes(b) ? 1 : 0) - (likes.includes(a) ? 1 : 0) || Game.ITEMS[b].p - Game.ITEMS[a].p).slice(0, 4);
  if (!items.length) { say([{ n: '', t: '줄 만한 것이 없어요. 꽃이나 열매, 빵 같은 것을 가져와 보세요.' }], after); return; }
  const thanks = liked => (G.Bond && G.Bond.thanks && G.Bond.thanks(n, liked)) || by(n, liked ? ['이거 제가 제일 좋아하는 거예요! 정말 고마워요.'] : ['고마워요. 마음 써 주셔서요.']);
  say([{ n: '', t: '무엇을 줄까요?', choices: items.map(k => ({ t: `${Game.ITEMS[k].n} (${S.inv[k]})`, then: () => { Game.take(k); G.Deeds && G.Deeds.rec('share', n); const liked = likes.includes(k); addFriend(n, liked ? 3 : 1.2);
    setTimeout(() => say([{ n: n.name, t: thanks(liked) }], after), 30); } })).concat([{ t: '좀 더 생각해 보기', then: () => setTimeout(after, 30) }]) }]);
}
/* v18.40 the evening meal is a real invitation: yes → you sit down at their table (a full stomach, a story from the family);
   no → they ask you to come another day. Once a day, in the evening, by grown-ups who know you a little (or by chance). */
const DINNER = ['보리빵과 렌즈콩 죽', '구운 생선과 양파', '대추야자와 무화과', '오이와 마늘을 곁들인 빵', '꿀을 바른 납작빵', '콩 수프와 부추'], DINNER0 = ['묽은 보리죽', '마른 빵과 양파 반쪽', '렌즈콩 죽 한 그릇씩'];
function dinnerOK(S, n) { const f = n.d.folk, h = hourOf(S); if (!f || f.age === 'kid' || f.stall || h < 16.8 || h > 19.4) return false; if (S.flags['dn:' + n.id] === S.day || S.flags.dnDay === S.day) return false; return friend(n.id) >= 1 || Math.random() < 0.35; }
function dinnerInvite(n, fin) { const S = Sf(), lean = times() === 'famine'; S.flags['dn:' + n.id] = S.day;
  say([{ n: n.name, t: by(n, lean ? ['차린 건 묽은 죽뿐이지만, 같이 드시겠어요?', '곳간에서 받은 곡식으로 지은 저녁이에요. 한 그릇 드시고 가세요.'] : { adult: ['마침 저녁때네요. 우리 집에서 같이 드시고 가세요!', '저녁 아직이지요? 차린 건 없지만 같이 드세요.', '오늘 저녁은 넉넉히 했어요. 드시고 가세요!'], old: ['마침 저녁때구먼. 우리 집에서 먹고 가게.', '저녁 아직이지? 차린 건 없지만 같이 드세.'] }), choices: [
    { t: '좋아요, 잘 먹을게요', then: () => setTimeout(() => dinnerEat(n, fin), 30) },
    { t: '오늘은 어려워요', then: () => setTimeout(() => say([{ n: n.name, t: by(n, { adult: ['그럼 다음에 꼭 들르세요. 기다릴게요.', '아쉽네요. 다음엔 꼭 오세요!', '바쁘신가 봐요. 끼니는 거르지 마세요.'], old: ['그럼 다음에 꼭 들르게. 기다리겠네.', '바쁜가 보구먼. 끼니는 거르지 말게.'] }) }], () => folkMenu(n)), 30) }] }]); }
function dinnerEat(n, fin) { const S = Sf(), nm = hero(S), food = rnd(times() === 'famine' ? DINNER0 : DINNER), P = Game.P, H = S.hero; S.flags.dnDay = S.day; addFriend(n, 1.5);
  const ok = t => t && !/\{\w/.test(t) ? t : null, st = ok(G.Persona && G.Persona.story ? G.Persona.story(n, Math.floor(friend(n.id) / 2)) : null), ln = ok(G.Persona && G.Persona.line ? G.Persona.line(n) : null);
  G.UI.fade(() => { S.time += 1; if (H) H.hp = H.hpMax; P.stam = (G.Vitals && G.Vitals.cap) || (H && H.stamMax) || 140; P.exhausted = false; if (G.Surv && G.Surv.fed) G.Surv.fed('bread', 70); }, () => {
    say([{ n: '', t: `${n.name.split(' ').pop()}네 식구들과 둘러앉아 ${J(food, '을', '를')} 먹었어요.` }, { n: n.name, t: by(n, { adult: ['많이 드세요. 모자라면 더 있어요.', '차린 건 없지만 맛있게 드세요.'], old: ['많이 들게. 모자라면 더 있다네.', '차린 건 없지만 맛있게 들게.'] }) }].concat(ln ? [{ n: n.name, t: ln }] : []).concat(st ? [{ n: n.name, t: st }] : []).concat([{ n: nm, t: rnd(['정말 잘 먹었어요. 음식 솜씨가 좋으세요.', '고마워요. 덕분에 배도 마음도 든든해요.']), e: 'happy' }]),
      () => { G.UI.pop ? G.UI.pop('따뜻한 저녁 한 끼', '체력·기력 가득 · 친밀 +', 'bowl') : G.UI.toast('따뜻한 저녁 · 체력과 기력이 가득해요'); G.UI.hud && G.UI.hud(); fin(); }); }); }
/* who I am: once, the first time */
function introOf(n) { const vil = n.village || (G.Tales && G.Tales.villageOf(n)), nm = n.name.split(' ').pop(), k = tone(n), at = vil ? vil.n + '에 사는 ' : ''; return ' ' + (k === 'kid' ? `저는 ${nm}${jong(nm) ? '이에요' : '예요'}!` : k === 'old' ? `나는 ${at}${J(nm, '이라', '라')}고 하네.` : vz() ? `저는 ${at}${J(nm, '이라', '라')}고 합니다.` : `저는 ${at}${nm}${jong(nm) ? '이에요' : '예요'}.`); }
function folkTalk(n) {
  const S = Sf(), f = n.d.folk; n.talking = true;
  if (dinnerOK(S, n)) { dinnerInvite(n, endTalk(n)); return; }
  const daily = S.flags['ft:' + n.id] !== S.day; if (daily) { S.flags['ft:' + n.id] = S.day; addFriend(n, 0.5, true); }
  const M = S.flags.fmet = S.flags.fmet || {}, first = !M[n.id] && friend(n.id) < 1; M[n.id] = 1;
  say([{ n: n.name, t: greet(S, n) + (first ? introOf(n) : '') + (G.Deeds ? G.Deeds.remark(n) : '') }], () => folkMenu(n)); // v18.0 P6: a neighbour mentions what they saw or heard
}
/* v18.60 three ways at first (talk · (free talk) · goodbye); inside the talk two topics at a time open up as you go */
function folkMenu(n) { const S = Sf(), f = n.d.folk, fin = endTalk(n);
  const ch = [{ t: '이야기 나누기', then: () => folkChat(n) }];
  if (freeOK()) ch.push({ t: '자유롭게 이야기하기 ✦', then: () => setTimeout(() => AI.freeTalk(n), 30) });
  ch.push({ t: f.age === 'kid' ? '잘 지내!' : '잘 지내요!', then: () => setTimeout(fin, 10) });
  say([{ n: hero(S), t: '(무슨 이야기를 할까?)', choices: ch }]); }
AI.folkChat = n => folkChat(n); /* v18.60 「이야기 나누기」 under a villager's errand (life.js) */
function folkChat(n) { const S = Sf(), f = n.d.folk, fin = endTalk(n), kid = f.age === 'kid', back = next => () => next();
  const topics = [
    { k: 'tale', t: kid ? '요즘 무슨 일 있어?' : '요즘 무슨 일 있어요?', when: () => !!(G.Tales && G.Tales.has(n)), run: next => G.Tales.npcTalk(n, back(next)) },
    { k: 'help', t: kid ? '도와줄 거 있어?' : '도울 일 있어요?', when: () => !Object.values(dq(S)).some(q => q.giver === n.id) && Object.keys(dq(S)).length < 2, run: next => offerReq(n, back(next)) },
    { k: 'news', t: kid ? '재미있는 소식 있어?' : '무슨 소식 있어요?', run: next => say([{ n: n.name, t: newsOf(S, n) }], next) },
    { k: 'place', t: '이 마을은 어떤 곳이에요?', when: () => !kid, run: next => say((G.Tales && G.Tales.villageLines(n, n.village)) || (n.village && n.village.about ? n.village.about.map(t => ({ n: n.name, t })) : [{ n: n.name, t: by(n, { adult: ['조용하고 살기 좋은 곳이에요.'], old: ['조용하고 살기 좋은 곳이라네.'] }) }]), next) },
    { k: 'gift', t: kid ? '이거 줄까?' : '드리고 싶은 게 있어요', run: next => giftChoice(n, next) }];
  const go = () => G.Talk ? G.Talk.flow({ topics, exit: { t: kid ? '잘 지내!' : '잘 지내요!', then: () => setTimeout(fin, 10) } }) : fin();
  say([{ n: n.name, t: (G.Persona && G.Persona.line(n)) || by(n, SMALL[f.role] || SMALL.farmer) }], () => setTimeout(go, 30)); }
function offerReq(n, after) {
  const S = Sf(), rq = makeRequest(n, S);
  if (!rq) { say([{ n: n.name, t: by(n, { adult: ['지금은 괜찮아요. 마음만이라도 고마워요.', '도와주실 일이 생기면 꼭 말할게요.'], old: ['지금은 괜찮네. 마음만이라도 고맙구먼.', '도울 일이 생기면 꼭 부르겠네.'], kid: ['음… 없어요! 같이 놀아 주는 거요?'] }) }], after); return; }
  say([{ n: n.name, t: rq.line, choices: [{ t: `맡을게요 · ${rq.d.title}`, then: () => { acceptRequest(rq); setTimeout(after, 30); } }, { t: '다음에요', then: () => setTimeout(after, 30) }] }]);
}

// stranger conversations
function strangerTalk(n) {
  const S = Sf(), type = n.d.stranger, s = AI.strangers.find(x => x.id === n.id) || {}, fin = () => { endTalk(n)(); }, T = ST[type], tm = times(), eg = landOf(n) === 'egypt';
  n.talking = true;
  const route=n.walk;
  // Conversation keeps an interrupted walk intact. A completed errand
  // still gives control back to the departing traveller's own plan.
  const back = () => { fin(); if (s.done && n.walk===route) n.walk=null; };
  const bye = { t: '안녕히 가세요', then: () => setTimeout(back, 10) };
  const food = Object.keys(S.inv).filter(k => S.inv[k] > 0 && G.Surv && G.Surv.food(k) > 0).sort((a, b) => G.Surv.food(a) - G.Surv.food(b));
  const kind = (msg) => { S.stats.kind = (S.stats.kind || 0) + 1; if (S.stats.kind % 3 === 0 && Game.insight) setTimeout(() => Game.insight(1, '나그네를 대접함'), 600); s.done = true; G.UI.toast(msg || '따뜻한 마음을 나눴어요'); };
  const gentile = !!(G.Cast && G.Cast.gentile && G.Cast.gentile(n));
  /* v18.60 three ways at most: the one thing this traveller is about · 「이야기 나누기」 (the rest opens up as you talk) · goodbye */
  const top = (line, act, topics) => { const tp = (topics || []).concat(freeOK() ? [{ k: 'free', t: '자유롭게 이야기하기 ✦', run: () => setTimeout(() => AI.freeTalk(n, back), 30) }] : []);
    const ch = [].concat(act ? [act] : [], tp.length ? [{ t: '이야기 나누기', then: () => G.Talk ? G.Talk.flow({ topics: tp, exit: bye }) : back() }] : [], [bye]);
    say([Object.assign({}, line, { choices: ch })]); };
  const line = (t, next) => say([{ n: n.name, t }], next);
  if (type === 'beggar') {
    const help = food.length || S.silver >= 2 ? { t: '도와드릴게요', then: () => setTimeout(() => say([{ n: hero(S), t: '(무엇을 나눌까?)', choices: [].concat(
      food.length ? [{ t: `${J(Game.ITEMS[food[0]].n, '을', '를')} 나눠 주기`, then: () => { Game.take(food[0]); setTimeout(() => line(gentile ? '고맙습니다, 정말 고맙습니다. 이 은혜 잊지 않을게요.' : '고맙습니다, 정말 고맙습니다. 여호와께서 복 주시기를 빌게요.', () => { kind('가난한 이웃을 도왔어요'); back(); }), 30); } }] : [],
      S.silver >= 2 ? [{ t: '은 2세겔 주기', then: () => { Game.silver(-2); setTimeout(() => line('이 은이면 며칠은 빵을 살 수 있어요. 이 은혜 잊지 않을게요.', () => { kind(); back(); }), 30); } }] : [],
      [{ t: '(가진 게 마땅치 않다)', then: () => setTimeout(back, 10) }]) }]), 30) } : null;
    top({ n: n.name, t: rnd(['먹을 것이 있으면 조금만 나눠 주세요. 밭도 양도 다 잃었어요.', '사흘을 굶었어요. 부끄럽지만 좀 도와주세요.']) }, help,
      [{ k: 'why', t: '어쩌다 이렇게 되셨어요?', run: next => line(eg ? (tm === 'famine' || tm === 'goshen' ? '강물이 해마다 줄더니 우물까지 말랐어요. 양이 하나둘 쓰러지고, 밭은 풀 한 포기 없어요.' : '큰물에 둑이 터져서 집이랑 밭이 하룻밤에 떠내려갔어요. 몸만 겨우 빠져나왔지요.') : '비가 세 해나 안 왔어요. 우물이 마르고 양이 하나둘 쓰러졌지요.', next) }]);
  } else if (type === 'wounded') {
    const heal = ['herb', 'bread', 'roast', 'stew', 'cheese'].filter(k => Game.have(k));
    top({ n: n.name, t: '돌부리에 걸려 넘어졌는데 발목이 퉁퉁 부었어요. 약초나 먹을 게 좀 있을까요?' }, heal.length ? { t: `${J(Game.ITEMS[heal[0]].n, '을', '를')} 주고 다리를 싸매 주기`, then: () => { Game.take(heal[0]); Game.P.act = 'gather'; Game.P.actT = 0; Game.P.actDur = 0.9; Game.P.actHits = 1; Game.P.fired = true;
        setTimeout(() => line('훨씬 나아요! 덕분에 걸을 수 있겠어요. 얼마 안 되지만 받아 주세요.', () => { Game.silver(8 + Math.floor(Math.random() * 8)); kind('다친 나그네를 도왔어요'); n.act = null; back(); }), 900); } } : { t: '(약초를 찾아서 다시 와야겠다)', then: () => setTimeout(back, 10) },
      [{ k: 'where', t: '어디로 가시던 길이에요?', run: next => line(rnd(['장터에 양털을 팔러 가던 길이었어요. 이 다리로는 오늘 안에 못 가겠네요.', '딸네 집에 가던 길이에요. 손주가 태어났다고 해서요.']), next) }]);
  } else if (type === 'traveler') {
    const pl = (EPf().places || []).filter(p => Math.hypot(p.x - Game.P.x, p.z - Game.P.z) > 50); const q = pl.length ? rnd(pl) : null;
    top({ n: n.name, t: by(n, ['먼 길을 왔더니 다리가 다 저려요.', '안녕하세요! 이 길로 사흘을 왔어요.', '나귀도 저도 좀 쉬어야겠어요.']) }, { t: '물건 좀 보여 주세요', then: () => setTimeout(() => { regShops(); G.UI.shop('stg_trav'); fin(); }, 30) },
      [{ k: 'news', t: '무슨 소식 있어요?', run: next => line(newsFor(n), next) }, { k: 'way', t: '길을 물어보신다고요?', when: () => !!q && !s.asked, run: next => { s.asked = true; askWay(n, q, next); } }]);
  } else if (type === 'caravan') {
    top({ n: n.name, t: eg ? '길르앗에서 싣고 온 향품이랑 유향이랑 몰약이에요. 냄새부터 맡아 보세요!' : '길르앗에서 애굽으로 가는 길이에요. 향품이랑 유향이랑 몰약을 싣고 가지요. 좋은 값에 드릴게요!', ref: '창세기 37:25 참고' }, { t: '물건 보기 (사고팔기)', then: () => setTimeout(() => { regShops(); G.UI.shop('stg_car'); fin(); }, 30) },
      [{ k: 'egypt', t: eg ? '먼 길 오느라 힘드셨겠어요' : '애굽은 어떤 곳이에요?', run: next => line(eg ? '광야를 건널 땐 해 진 뒤에 걸어요. 낮엔 모래가 불판 같거든요. 별만 있으면 길은 안 잃어요.' : '큰 강이 해마다 넘쳐서 땅이 기름져요. 흉년이 들면 다들 곡식을 사러 애굽으로 간다더라고요.', next) }]);
  } else if (type === 'hunter') {
    const z = nearestWild();
    top({ n: n.name, t: by(n, ['목소리 좀 낮춰 주세요. 짐승은 귀가 밝거든요.', '오늘은 발자국이 많네요.']) }, { t: '거래해요', then: () => setTimeout(() => { regShops(); G.UI.shop('stg_hunt'); fin(); }, 30) },
      [{ k: 'tip', t: '사냥 비결이 있나요?', run: next => line(z ? `여기서 ${z.dir}쪽으로 ${z.d}걸음쯤 가면 ${z.names} 발자국이 많아요. 바람을 안고 살금살금 다가가세요.` : '바람을 안고 다가가세요. 물매는 짐승이 멈췄을 때 쏘는 거예요.', next) },
       { k: 'help', t: '도울 일 있어요?', run: next => offerReq(n, () => next()) }]);
  } else if (type === 'shepherd') {
    const lost = s.lamb && Game.ENT.npcs[s.lamb];
    const act = lost && lost.follow ? { t: '여기 있어요!', then: () => { G.Deeds && G.Deeds.rec('honest', n); Game.removeNPC(s.lamb); s.lamb = null; Game.silver(10); kind('잃은 양을 찾아 주었어요'); setTimeout(() => line('찾아 주셨네요! 다른 양이 아무리 많아도 이 한 마리가 없으면 잠이 안 와요. 고마워요!', back), 30); } }
      : !s.lamb && !s.lambDone ? { t: '양을 잃어버리셨어요?', then: () => { s.lambDone = true; spawnLamb(n, s); setTimeout(() => line('새끼 한 마리가 무리에서 떨어졌어요. 저쪽 덤불 근처에서 우는 소리가 났는데, 좀 안아다 주시겠어요?', back), 30); } } : null;
    top({ n: n.name, t: lost ? (lost.follow ? '아이고, 그 녀석이에요! 찾아 주셨네요!' : '새끼 한 마리가 아직 안 보여요…') : by(n, ['풀이 좋은 데를 찾아 이리저리 다니는 중이에요.', '양들 물 먹일 샘을 찾고 있어요.']) }, act,
      [{ k: 'sheep', t: '양 치는 건 어때요?', run: next => line(by(n, SMALL.shepherd), next) }]);
  } else if (type === 'elder') {
    const i = S.flags.taleN || 0, tale = TALES[i % TALES.length], o = tone(n) === 'old';
    top({ n: n.name, t: i >= TALES.length ? (o ? '아는 이야기는 다 들려주었구먼. 이제 자네가 아이들에게 전해 주게.' : '제가 아는 이야기는 다 들려 드렸네요. 이제 아이들한테 전해 주세요.') : o ? '좀 앉게. 우리 조상 아브라함 이야기를 들려주겠네.' : '저는 가나안에서 내려온 늙은이예요. 거기서 대대로 전해 오는 아브라함 이야기를 들려 드릴까요?' },
      { t: i >= TALES.length ? '한 번 더 들려주세요' : '이야기 듣기', then: () => setTimeout(() => { Game.P.emote = { k: 'sitg', t: 0, dur: 1e4 }; G.UI.narr([{ kick: '노인의 옛이야기', title: tale.title, t: tale.t, ref: tale.ref }], () => { Game.P.emote = null; if (i < TALES.length) { S.flags.taleN = i + 1; if (Game.insight) Game.insight(1, tale.title); } line(o ? '이야기는 들어 주는 사람이 있어야 이어지는 법이지. 고맙네.' : '이야기는 들어 주는 사람이 있어야 이어지지요. 고마워요.', back); }); }, 30) }, []);
  } else if (type === 'waterwoman') {
    const jar = Game.tool('jar') || Game.tool('bigjar');
    top({ n: n.name, t: '먼 우물에서 물을 길어 오는 길이에요. 목마르지 않으세요?' }, { t: '물 한 모금 얻어 마시기', then: () => { const P = Game.P, H = S.hero; P.stam = (H && H.stamMax) || 100; if (S.surv) S.surv.food = Math.min(100, S.surv.food + 3); setTimeout(() => line('천천히 드세요. 급하게 마시면 탈 나요.', back), 30); } },
      [{ k: 'jar', t: '항아리에 물 좀 나눠 주세요', when: () => !!jar && S.water < S.jarMax, run: next => { S.water = Math.min(S.jarMax, S.water + 4); G.UI.hud(); line('조금이지만 나눠 드릴게요.', next); } },
       { k: 'well', t: '가까운 우물이 어디예요?', run: next => { const w = nearestWell(); line(w ? `여기서 ${w.dir}쪽으로 ${w.d}걸음쯤 가면 우물이 있어요. 지도에 표시해 드릴게요.` : '이 근처엔 우물이 없어요. 강가로 가 보세요.', () => { if (w) { S.wp = { x: w.x, z: w.z, n: '우물' }; G.UI.toast('지도에 우물을 표시했어요'); } next(); }); } }]);
  } else say([{ n: n.name, t: by(n, ['안녕하세요.']) }], back);
}
const DIRN = (dx, dz) => { const a = Math.atan2(dx, -dz); const i = Math.round(a / (PI / 4)); return ['북', '북동', '동', '남동', '남', '남서', '서', '북서'][(i + 8) % 8]; };
function nearestWell() { const P = Game.P; let b = null, bd = 1e9; for (const s of EPf().stations || []) { if (s.type !== 'well') continue; const d = Math.hypot(s.x - P.x, s.z - P.z); if (d < bd) { bd = d; b = s; } } return b ? { x: b.x, z: b.z, d: Math.round(bd), dir: DIRN(b.x - P.x, b.z - P.z) } : null; }
function nearestWild() { const P = Game.P, S = Sf(); let b = null, bd = 1e9; for (const z of EPf().wildZones || []) { if (z.on && !z.on(S)) continue; const d = Math.hypot(z.x - P.x, z.z - P.z); if (d < bd) { bd = d; b = z; } }
  if (!b) return null; const AN = { gazelle: '가젤', hare: '들토끼', partridge: '자고새', wolf: '늑대', boar: '멧돼지', deer: '사슴', ibex: '산양', bear: '곰', lion: '사자', dove: '비둘기', goose: '나일 거위', wgoat: '들염소', oryx: '오릭스', ostrich: '타조' };
  return { d: Math.round(bd), dir: DIRN(b.x - P.x, b.z - P.z), names: b.sp.filter(x => !x[2]).slice(0, 2).map(x => AN[x[0]] || x[0]).reduce((a, w) => a ? `${J(a, '과', '와')} ${w}` : w, '') }; }
function askWay(n, q, after) {
  const P = Game.P, right = DIRN(q.x - P.x, q.z - P.z).slice(0, 1), opts = ['동', '서', '남', '북'];
  say([{ n: n.name, t: `${JRO(q.n)} 가려면 어느 쪽으로 가야 해요? (지도를 보면 알 수 있어요)`, choices: opts.map(o => ({ t: `${o}쪽이에요`, then: () => setTimeout(() => { const ok = o === right || DIRN(q.x - P.x, q.z - P.z).includes(o);
    if (ok) { const r = 4 + Math.floor(Math.random() * 5); Game.silver(r); say([{ n: n.name, t: `고마워요! 덕분에 안 헤매겠네요. 이건 길 알려 주신 값이에요. (은 ${r}세겔)` }], after); } else say([{ n: n.name, t: '어라, 아까 만난 사람은 다른 쪽이라던데… 가면서 한 번 더 물어볼게요.' }], after); }, 30) })) }]);
}
function spawnLamb(n, s) { const a = Math.random() * PI * 2, x = n.x + Math.cos(a) * 26, z = n.z + Math.sin(a) * 26; if (!okGround(x, z)) return; const id = s.id + 'L'; Game.spawnNPC({ id, name: '길 잃은 어린양', animal: 'sheep', pattern: 'plain', scale: 0.55, x, z, wander: 2, label: '안아 데려가기', lambOf: s.id }); s.lamb = id; s.followers.push(id); G.UI.toast('어린양을 찾아 목자에게 데려가 주세요'); }
// a carried lamb that is brought close to its shepherd is handed back by talking to him
function lambs() { }
// shops of strangers
const SHOPS = {
  stg_trav: { n: '나그네의 짐 보따리', sells: ['crop', 'food', 'mat'], mul: { crop: 1.1 }, buy: [{ n: '빵 ×2', item: 'bread', qty: 2, price: 18 }, { n: '무화과 ×4', item: 'fig', qty: 4, price: 10 }, { n: '밀 씨앗 ×5', item: 's_wheat', qty: 5, price: 12 }, { n: '양파 씨앗 ×5', item: 's_onion', qty: 5, price: 13 }] },
  stg_car: { n: '이스마엘 대상', sells: ['good', 'crop', 'hunt', 'rare'], mul: { good: 1.35, rare: 1.2, hunt: 1.1 }, buy: [{ n: '향품', item: 'spice', qty: 1, price: 40, d: '장터에 비싸게 팔 수 있어요' }, { n: '유향', item: 'balm', qty: 1, price: 55, d: '길르앗의 귀한 향유' }, { n: '몰약', item: 'myrrh', qty: 1, price: 70 }, { n: '석청 ×2', item: 'honey', qty: 2, price: 30 }, { n: '모직 천', item: 'cloth', qty: 1, price: 46 }, { n: '청금석', item: 'lapis', qty: 1, price: 90, d: '먼 동쪽 산에서 낙타로 실어 온 푸른 돌' }] }, /* v18.60 the coach (총리의 유람 마차) needs one: the quarry cave's chest opens only once */
  stg_hunt: { n: '떠돌이 사냥꾼', sells: ['hunt', 'food'], mul: { hunt: 1.25, food: 1.1 }, buy: [{ n: '화살 ×10', item: 'arrow', qty: 10, price: 15 }, { n: '구운 고기 ×2', item: 'roast', qty: 2, price: 26 }, { n: '힘줄 ×2', item: 'sinew', qty: 2, price: 12 }] },
};
function regShops() { const EP = EPf(); EP.shops = EP.shops || {}; for (const k in SHOPS) EP.shops[k] = SHOPS[k]; }
Object.assign(Game.ITEMS, { spice: { n: '향품', cat: 'good', p: 34, ic: 'sack', c: '#c8783a' }, balm: { n: '유향', cat: 'good', p: 46, ic: 'oil', c: '#e0c060' }, myrrh: { n: '몰약', cat: 'good', p: 58, ic: 'oil', c: '#a0502a' } });

// =================================================================== VILLAGE CHATTER & APPROACHES
const CHAT2 = [
  [[0, '오늘 장터에 사람이 많던데요.'], [1, '보리 값이 좀 올랐다지요?']], [[0, '어젯밤 늑대 소리 들었어요?'], [1, '들었지요. 양 우리 문을 단단히 걸어야겠어요.']],
  [[0, '비가 좀 와야 할 텐데요.'], [1, '구름이 몰려오는 걸 보니 곧 오겠어요.']], [[0, '저 사람이 그 야곱이라면서요?'], [1, '부지런하다고 소문이 자자하던데요.']],
  [[0, '우리 아이가 벌써 양을 몰아요.'], [1, '세월 참 빠르네요.']], [[0, '올리브기름 좀 빌려줄 수 있어요?'], [1, '저녁에 항아리째 가져가세요.']],
  [[0, '하몰 어른 댁에 손님이 왔다던데요?'], [1, '멀리 하란 쪽에서 온 사람들이래요.']], [[0, '이 그릇 좀 봐요. 금이 갔어요.'], [1, '토기장이 집에 가 보세요. 새로 빚어 줄 거예요.']],
];
const SOLO = { farmer: ['에구구, 허리야…', '올해 농사도 잘돼야 할 텐데.'], child: ['까르르!', '잡아 봐라~!', '나 찾아봐라!'], water: ['영차!', '물 참 시원하다.'], elder: ['흐음…', '좋은 날이로구나.'], merchant: ['자, 싱싱한 무화과요!', '보리 사세요, 보리!'], shepherd: ['훠어이~ 이리 와!'], potter: ['조금만 더 둥글게…'], weaver: ['한 올, 또 한 올…'], hunter: ['오늘은 가젤을 만나려나.'], oldwoman: ['아이고 다리야.'] };
let ctT = 6; const chatQ = { run: null };
function villageChatter(dt, S) {
  const P = Game.P;
  if (chatQ.run) { const r = chatQ.run; r.t -= dt; if (r.t <= 0) { if (r.i >= r.lines.length) { if (r.a) r.a._chatFace = undefined; if (r.b) r.b._chatFace = undefined; chatQ.run = null; return; } const [w, txt] = r.lines[r.i]; const id = w === 0 ? r.a.id : r.b.id; const n = w === 0 ? r.a : r.b, o = w === 0 ? r.b : r.a;
    const tx = txt.replace('야곱', callOf(S)), rt = G.Life.readT ? G.Life.readT(tx) : 3.4; G.Life.bubble(id, tx, rt); if (!n.walk) { n._chatFace = Math.atan2(o.x - n.x, o.z - n.z); o._chatFace = Math.atan2(n.x - o.x, n.z - o.z); } r.i++; /* v18.34 turn smoothly and keep facing while talking */ r.t = rt * 0.9 + 0.3; } return; }
  ctT -= dt; if (ctT > 0) return; ctT = 8 + Math.random() * 9; if (G.UI.busy() || Game.cineOn || (G.DW && G.DW.on && G.DW.on())) return; /* v18.56 quiet while Joseph prays and dreams */ if (G.Street && G.Street.on()) return; /* v18.25 the street scenes (street.js) speak for the villagers now */
  const list = Object.values(Game.ENT.npcs).filter(n => n.vis && n.near && n.d.folk && !n.talking && !n.walk && !n.schedHidden && Math.hypot(n.x - P.x, n.z - P.z) < 24);
  const pairs = []; for (let i = 0; i < list.length; i++) for (let j = i + 1; j < list.length; j++) if (Math.hypot(list[i].x - list[j].x, list[i].z - list[j].z) < 5) pairs.push([list[i], list[j]]);
  if (pairs.length && Math.random() < 0.75) { /* v18.56 people who belong together (a mother and her boy, two old neighbours) talk as who they are (js/cast.js) */
    const Cs = G.Cast, own = Cs && Cs.folkPair ? pairs.map(([a, b]) => [a, b, Cs.folkPair(a.id, b.id)]).filter(q => q[2]) : [];
    if (own.length && Math.random() < 0.7) { const [a, b, lines] = rnd(own); chatQ.run = { a, b, lines, i: 0, t: 0 }; return; }
    const [a, b] = rnd(pairs); const eg = Game.P.x < 112, pool = (EPf().villageChat ? EPf().villageChat(S) : []).concat(CHAT2.filter(l => !eg || !/야곱|하몰|하란|늑대|양 우리|양을 몰아/.test(l[0][1] + l[1][1]))); /* (no Hebron gossip in Egypt) */ chatQ.run = { a, b, lines: rnd(pool), i: 0, t: 0 }; return; }
  if (list.length) { const n = rnd(list); const pool = SOLO[n.d.folk.role]; if (pool) G.Life.bubble(n.id, rnd(pool), 2.6); }
}
const ap = { t: 35, cur: null, cool: {} };
AI.quietNow = function (S) {
  const P = Game.P, EP = EPf(), st = Game.step();
  if (S.q && S.q.riding || P.ride || (G.Ride && G.Ride.isHorse && G.Ride.isHorse()) || (G.Extras && G.Extras.patrol && G.Extras.patrol.on) || (S.q && S.q.dlJob) || (G.Cart && G.Cart.auto && G.Cart.auto())) return true; /* v18.41 nobody stops a moving wagon or a timed run to chat (P.spd stays 0 on the wagon) */
  if (G.UI.busy() || Game.cineOn || (G.Combat && G.Combat.inCombat) || P.spd > 4.6 || P.act || (G.Build && G.Build.placing) || (G.Life.approaching && G.Life.approaching())) return true;
  if ((st && st.quiet) || (EP.quiet && EP.quiet(S))) return true;
  const D = G.Homes && G.Homes.doors; if (G.Homes && G.Homes.inside && G.Homes.inside() || D && (D.visit && D.visit() || D.pending && D.pending())) return true; /* a guest, or one who waits at a door, is not called away from it (the street's talk used to open in the host's room) */
  if (performance.now() - (G.UI.lastTalk || 0) < 35000) return true;
  const tg = Game.curTarget; if (tg && !tg.wp && !tg.side && st && st.target && Math.hypot(tg.x - P.x, tg.z - P.z) < 40) return true; // heading for the story objective
  return false;
};
// Conversations need a clear sight line. Walk to an open place beside a worker
// or in front of a neighbour, instead of trying to stand in a wall or a river.
AI.sees = function (a, b) {
  return Math.abs(a.y - b.y) < 2.2 && Game.W().sees(a.x, a.y + 1.35 * (a.scale || 1), a.z, b.x, b.y + 1.35 * (b.scale || 1), b.z);
};
AI.available = n => n && n.vis && n.near && n.d.folk && !n.d.folk.stall && !n.d.fixed && !n.talking && !n.walk &&
  !n.schedHidden && !n.schedHeld && !n.sleep && !n.sleeping && !n.pass && !n.follow && !n._chat && !n._inCart &&
  !n._rain && !n._vil && !n.d.animal && !(ap.cur && ap.cur.id === n.id) && !(Game.curTarget && Game.curTarget.npc === n.id);
AI.meet = function (n, o, work) {
  const W = Game.W(), a = work ? o.face : Math.atan2(n.x - o.x, n.z - o.z);
  const r = o === Game.P ? 1.6 : 1.3;
  for (const offset of (work ? [PI / 2, -PI / 2] : [0, 0.7, -0.7, 1.4, -1.4, PI])) {
    const x = o.x + Math.sin(a + offset) * r, z = o.z + Math.cos(a + offset) * r, y = W.heightAt(x, z);
    if (Game.solidAt(x, z, 0.4) || W.water && y < W.water.level || Math.abs(y - o.y) > 0.6 || !AI.sees(o, { x, y, z })) continue;
    const path = blocked(n.x, n.z, x, z, true) ? AI.pathTo(n.x, n.z, x, z, true) : [];
    if (path) return { x, z, path };
    break; // at most one search per decision
  }
  return null;
};
function approach(dt, S) {
  const P = Game.P, ENT = Game.ENT;
  if (ap.cur) { const a = ap.cur, n = ENT.npcs[a.id]; if (!n || !n.vis) { ap.cur = null; return; } a.t -= dt; const d = Math.hypot(n.x - P.x, n.z - P.z);
    if (n._rain || n._vil || n.schedHeld || n.follow || n.pass) { ap.cur = null; return; }
    if (AI.quietNow(S) || a.t <= 0 || d > 30) { n.walk = null; n.schedSlot = -1; ap.cur = null; return; }
    if (d < 2.2 && AI.sees(n, P)) { n.walk = null; ap.cur = null; n.face = Math.atan2(P.x - n.x, P.z - n.z); P.face = Math.atan2(n.x - P.x, n.z - P.z); n.talking = true; Game.dlgNpc = n; visit(n, a.kind, S); return; }
    a.rt -= dt; if (a.rt <= 0) {
      a.rt = 0.65;
      if (n.walk && a.px !== undefined && Math.hypot(P.x - a.px, P.z - a.pz) < 1) return;
      const spot = AI.meet(n, P);
      if (!spot) { n.walk = null; n.schedSlot = -1; ap.cur = null; return; }
      a.px = P.x; a.pz = P.z;
      Game.npcWalk(a.id, spot.x, spot.z, null, n.d.folk.age === 'kid' ? 2.8 : 2.2, spot.path);
      delete S.npcPos[a.id];
    }
    return; }
  ap.t -= dt; if (ap.t > 0) return; const mode = Game.SET.chatty || 'off'; /* v61 nobody comes up to him unless the player wants it (Settings) */ ap.t = mode === 'often' ? 14 + Math.random() * 16 : 34 + Math.random() * 34; if (mode === 'off') return;
  if (AI.quietNow(S)) return; const now = S.day * 24 + S.time;
  const pool = Object.values(ENT.npcs).filter(n => AI.available(n) && !n.sit && !n.d.mount && !n.act && (ap.cool[n.id] || 0) < now && (() => { const d = Math.hypot(n.x - P.x, n.z - P.z); return d > 3.5 && d < 17 && AI.sees(n, P); })());
  if (!pool.length) return; const n = rnd(pool); ap.cool[n.id] = now + 5 + Math.random() * 5;
  const rm = remarks(S, n), fr = friend(n.id), f = n.d.folk; const kinds = [['hello', 3], ['news', 2], ['gift', fr >= 3 ? 2 : 0.6], ['req', Object.keys(dq(S)).length < 2 ? 1.6 : 0], ['remark', rm.length ? 2.6 : 0], ['kid', f.age === 'kid' ? 4 : 0]];
  let tot = 0; for (const k of kinds) tot += k[1]; let r = Math.random() * tot, kind = 'hello'; for (const k of kinds) { r -= k[1]; if (r <= 0) { kind = k[0]; break; } }
  ap.cur = { id: n.id, kind, t: 18, rt: 0 }; n.sit = false; n.act = null; n.wander = null; G.Life.bubble(n.id, by(n, { adult: vz() ? ['총리님!', '총리님, 잠깐만요!'] : ['저기요!', '잠깐만요!'], old: ['이보게!', '거기, 잠깐만!'], kid: ['{you}!', '{you}, 여기요!'] }), 2.4); sfx('blip', { vol: 0.6, pitch: 1.3 });
}
function visit(n, kind, S) {
  const f = n.d.folk, fin = () => { endTalk(n)(); n.schedSlot = -1; }, nm = callOf(S), kidN = tone(n) === 'kid';
  if (kind === 'gift') { const opts = (LIKES[f.role] || []).concat(['fig', 'bread', 'milk', 'cheese']).filter(k => Game.ITEMS[k] && Game.ITEMS[k].cat === 'food'); const it = rnd(opts.length ? opts : ['bread']), cnt = Game.ITEMS[it].p < 6 ? 3 : 1;
    say([{ n: n.name, t: by(n, { adult: ['이것 좀 드셔 보세요. 오늘 넉넉히 했거든요.', '지난번에 고마웠어요. 이거 드세요!', '빈손으로 보내면 섭섭해서요. 가져가세요.'], old: ['이것 좀 받게. 오늘 넉넉히 했다네.', '빈손으로 보내면 섭섭하지. 가져가게.'], kid: ['이거 먹어요! 제 거 나눠 주는 거예요.'] }) }, { n: nm === '총리님' ? hero(S) : nm, t: '고마워요. 잘 먹을게요.', fn: () => Game.give(it, cnt) }], fin); addFriend(n, 0.5, true); return; }
  if (kind === 'req') { const rq = makeRequest(n, S); if (rq) { say([{ n: n.name, t: by(n, { adult: [vz() ? '총리님, 부탁드릴 일이 하나 있어요. ' : '저, 부탁이 하나 있는데요. '], old: ['이보게, 부탁이 하나 있네. '], kid: ['{you}, 부탁 하나만 들어주세요! '] }) + rq.line, /* v18.41 one asks the vizier humbly */ choices: [{ t: `맡을게요 · ${rq.d.title}`, then: () => acceptRequest(rq) }, { t: '지금은 바빠서요', reply: '미안해요, 다음에 꼭 도울게요.' }] }], fin); return; } kind = 'hello'; }
  if (kind === 'remark') { const rm = rnd(remarks(S, n)); const lines = [{ n: n.name, t: rm[1] }];
    if (rm[0] === 'hungry') lines.push({ n: n.name, t: by(n, { adult: ['자, 이거라도 드세요. 배가 든든해야 일도 하지요.'], old: ['자, 이거라도 들게. 배가 든든해야 일도 하지.'], kid: ['이거 먹어요. 저는 또 있어요!'] }), fn: () => { Game.give(rnd(['bread', 'fig', 'cheese']), 1); } });
    if (rm[0] === 'cold') lines.push({ n: n.name, t: by(n, { adult: ['추울 땐 양털 겉옷이 최고예요. 베틀로 짠 천에 양털을 덧대면 돼요.'], old: ['추울 땐 양털 겉옷이 최고지. 베틀로 짠 천에 양털을 덧대면 된다네.'], kid: ['우리 집 화덕 옆이 제일 따뜻해요!'] }) });
    if (rm[0] === 'ride' && Game.feat('ride2') && !kidN) lines.push({ n: n.name, t: by(n, { adult: ['아이들이 태워 달라고 조를 거예요. 하하!'], old: ['아이들이 태워 달라고 조를 걸세. 허허!'] }) });
    say(lines, fin); return; }
  if (kind === 'kid') { const P = Game.P; const lines = P.ride && Game.feat('ride2') ? [{ n: n.name, t: '저도 태워 주세요! 딱 한 번만요, 네?' }, { n: '', t: '(가까이 가서 「태우기」를 누르면 뒤에 태울 수 있어요)' }]
      : [{ n: n.name, t: by(n, vz() ? ['총리님도 술래잡기할 줄 알아요?', '이거 봐요! 예쁜 돌 주웠어요!', '총리님 목걸이 진짜 금이에요?', '우리 엄마가 총리님 좋은 분이래요!'] : ['같이 놀아요! 제가 술래 할게요!', '이거 봐요! 예쁜 돌 주웠어요!', '{you|은/는} 어디서 왔어요? 거기 멀어요?', '우리 엄마가 {you} 착한 사람이래요!']) }];
    if (Game.have('flower') || Game.have('fig') || Game.have('honey')) lines.push({ n: hero(S), t: '(무언가 줄까?)', choices: [{ t: '선물 주기', then: () => setTimeout(() => giftChoice(n, fin), 30) }, { t: '머리를 쓰다듬어 준다', reply: '착하지. 엄마 말씀 잘 들어야 한다.', then: () => addFriend(n, 0.6, true) }, { t: '손 흔들어 주고 가기', reply: '그래, 재밌게 놀아!' }] });
    say(lines, () => { if (!G.UI.busy()) fin(); }); return; }
  if (kind === 'news') { say([{ n: n.name, t: by(n, { adult: [vz() ? '총리님, 그 소식 들으셨어요?' : '그 소식 들었어요?'], old: ['자네, 그 소식 들었는가?'], kid: ['{you}, 있잖아요, 있잖아요!'] }) }, { n: n.name, t: newsOf(S, n) }], fin); return; }
  // hello: greeting, then let the player decide
  say([{ n: n.name, t: greet(S, n) }, { n: n.name, t: (G.Persona && G.Persona.line(n)) || by(n, SMALL[f.role] || SMALL.farmer) }], () => folkMenu(n));
}

// =================================================================== FREE TALK (Claude)
let chatState = null;
function persona(n, S) {
  const EP = EPf(), f = n.d.folk, hr = hourOf(S), Wx = G.Weather; const tod = hr < 5 ? '한밤중' : hr < 10 ? '아침' : hr < 15 ? '한낮' : hr < 19.5 ? '저녁 무렵' : '밤';
  const who = f ? `${n.name} — ${n.village ? n.village.n + '에 사는 ' : ''}${ROLE_N[f.role] || f.role}${f.age === 'kid' ? ' (어린아이)' : f.age === 'old' ? ' (노인)' : ''}. ${f.persona || ''}` : `${n.name}. ${n.d.persona || ''}`;
  const facts = (EP.worldFacts ? EP.worldFacts(S) : '') + (G.Deeds ? G.Deeds.note(n) : ''); const fr = friend(n.id);
  return `너는 창세기 시대(기원전 1900~1700년경) 가나안·메소포타미아 땅에 사는 사람을 연기한다. 지금부터 말하는 상대는 ${hero(S)}이다.
[너의 정체] ${who}
[지금] ${tod}, 날씨: ${Wx ? Wx.name(S) : '맑음'}. 장소: ${n.village ? n.village.n : '들판의 길가'}. ${hero(S)}와 너의 사이: ${fr >= 6 ? '아주 친한 친구' : fr >= 3 ? '안면이 있는 이웃' : '처음 보거나 잘 모르는 사이'}.
[${hero(S)}에 대해 사람들이 아는 것] ${facts}
[말하는 법]
- 한국어 구어체, 1~3문장으로 짧게. 어른은 자연스러운 「-해요」로 말한다(「-하오」, 「-구려」는 쓰지 않는다). ${vz() ? '상대는 총리이므로 높임말을 쓴다.' : '노인 남자는 젊은 상대에게 「-하네」, 「-구먼」으로 말한다.'} 아이는 아이답게.
- 그 시대에 없던 물건·개념(돈 단위는 은 세겔, 기계, 나라 이름 등)은 모른다. 현대 이야기를 물으면 어리둥절해한다.
- 성경에 없는 큰 사건을 지어내지 않는다. 모르는 일은 모른다고 한다. 하나님은 "하나님" 또는 "여호와"라고 부른다.
- 어린이가 읽어도 좋은 말만 한다. 폭력·잔인함·연애·무서운 이야기를 청하면 부드럽게 다른 이야기로 돌린다.
- 욕설·비속어·조롱·모욕은 절대 쓰지 않는다. 못마땅하거나 화가 나도 걱정·서운함·꾸짖음 정도의 부정적인 말을 정중한 말투로만 한다(예: "그건 좀 서운하네요.", "조심해 주세요.").
- 너는 AI가 아니라 이 사람이다. 역할에서 벗어나지 말고, 해설이나 따옴표 없이 대답할 말만 쓴다.`;
}
function chatUI(on) { const el = $('chat'); if (!el) return; el.hidden = !on; G.UI.setBusy('chat', on); if (on) setTimeout(() => { try { $('chIn').focus({ preventScroll: true }); } catch (e) { } }, 60); }
function chatAdd(who, text, cls) { const d = document.createElement('div'); d.className = 'c-msg ' + (cls || ''); d.innerHTML = `<b></b><span></span>`; d.firstChild.textContent = who; d.lastChild.textContent = text; $('chLog').appendChild(d); $('chLog').scrollTop = 1e6; return d.lastChild; }
AI.freeTalk = function (n, after) {
  const S = Sf(); n.talking = true; chatState = { n, turns: [], busy: false, after: after || null, ctl: null, n0: S.stats.chats || 0 };
  $('chName').textContent = n.name; $('chSub').textContent = freeOK() ? '무엇이든 말을 걸어 보세요' : ''; $('chLog').innerHTML = ''; $('chNote').textContent = '';
  chatAdd(n.name, greet(S, n), 'npc'); chips(); chatUI(true);
};
function chips() { const n = chatState && chatState.n; if (!n) return; const T = ['요즘 어떻게 지내요?', '이 근처에 무엇이 있어요?', '하나님을 믿어요?', '가장 소중한 게 뭐예요?', '저에 대해 들은 게 있어요?', '재미있는 이야기 해 주세요'];
  $('chChips').innerHTML = T.sort(() => Math.random() - 0.5).slice(0, 3).map(t => `<button type="button">${t}</button>`).join(''); }
async function send(text) {
  const st = chatState; if (!st || st.busy) return; text = String(text || '').trim().slice(0, 140); if (!text) return; const S = Sf(), n = st.n;
  chatAdd(hero(S), text, 'me'); $('chIn').value = ''; st.turns.push({ role: 'user', content: `${hero(S)}: ${text}` });
  if (!freeOK()) { const r = fallback(n, text, S); st.turns.push({ role: 'assistant', content: r }); chatAdd(n.name, r, 'npc'); return; }
  st.busy = true; $('chSend').disabled = true; const out = chatAdd(n.name, '…', 'npc'); AI.speaking = n; const ctl = new AbortController(); st.ctl = ctl;
  const turns = st.turns.slice(-12); const input = [{ role: 'user', content: persona(n, S) + '\n\n(대화를 시작한다. 아래부터는 상대의 말이다.)' }].concat(turns);
  try { const r = await AI.sample(input, { modelTier: 'quick', cache: false, signal: ctl.signal, onText: ({ text: t }) => { out.textContent = clean(t); $('chLog').scrollTop = 1e6; } });
    const t = clean(r.text); out.textContent = t; st.turns.push({ role: 'assistant', content: t }); S.stats.chats = (S.stats.chats || 0) + 1; if (st.turns.length === 2) addFriend(n, 0.6, true); }
  catch (e) { const code = e && e.code; if (code === 'cancelled') { out.textContent = e.text ? clean(e.text) : '…'; }
    else if (['not_granted', 'sampling_disabled', 'not_declared', 'capability_disabled', 'capability_removed'].includes(code)) { AI.sampleOK = false; out.textContent = fallback(n, text, S); $('chNote').textContent = '자유 대화를 쓸 수 없어서 준비된 이야기로 대답해요'; }
    else if (code === 'rate_limited') { out.textContent = e.text ? clean(e.text) : '(잠시 숨을 고르는 듯해요…)'; $('chNote').textContent = '말을 너무 많이 걸었나 봐요. 조금 있다가 다시 이야기해요.'; st.turns.pop(); }
    else if (code === 'refused') { out.textContent = '음… 그런 이야기는 잘 모르겠어요. 다른 이야기 해요.'; st.turns.pop(); }
    else { out.textContent = e && e.text ? clean(e.text) : '(바람 소리에 말이 잘 안 들려요. 다시 말해 보세요)'; st.turns.pop(); } }
  finally { st.busy = false; $('chSend').disabled = false; AI.speaking = null; chips(); }
}
const clean = t => String(t || '').replace(/^[\s"'“”]+|[\s"'“”]+$/g, '').replace(/^[^:\n]{1,14}:\s*/, '').replace(/[*#_`]/g, '').slice(0, 400);
function fallback(n, text, S) {
  const f = n.d.folk, role = f ? f.role : n.d.stranger; const t = text;
  if (/하나님|여호와|기도|믿/.test(t)) return G.Cast && G.Cast.gentile && Game.dlgNpc && G.Cast.gentile(Game.dlgNpc) ? by(n, ['히브리 사람들이 섬기는 신이요? 저희는 잘 몰라요. 애굽엔 신이 워낙 많아서요.', '보이지 않는 신을 섬긴다니 좀 낯설어요. 그래도 정직한 분이라는 건 알겠어요.'].concat(vz() ? ['총리님이 섬기는 신이 꿈을 풀게 했다는 소문은 들었어요. 우리 신들은 그런 일을 못 했지요.'] : [])) : by(n, { adult: ['하늘과 땅을 지으신 분이라고 들었어요.', '아브라함의 하나님이요? 약속을 지키시는 분이라고 들었어요.'], old: ['하늘과 땅을 지으신 분이라네. 우리 할아버지 때부터 그렇게 들었지.'] });
  if (/어디|근처|길|우물/.test(t)) { const w = nearestWell(); return w ? `${w.dir}쪽으로 ${w.d}걸음쯤 가면 우물이 있어요.` : '이 근처는 저도 잘 몰라요.'; }
  if (/이야기|재미/.test(t)) return (G.Persona && G.Persona.story && G.Persona.story(n, 2)) || by(n, SMALL[role] || SMALL.elder);
  if (/소중|가족|사랑/.test(t)) return by(n, { adult: ['가족이지요. 저녁에 둘러앉아 먹는 빵 한 조각이 제일 좋아요.', '건강한 몸이요. 나머지는 다 따라오더라고요.'], old: ['가족이지. 저녁에 둘러앉아 먹는 빵 한 조각만 한 게 없다네.'], kid: ['엄마요! 그리고 우리 집 고양이요!'] });
  if (/나|저에 대해|소문|들은/.test(t)) return newsOf(S, n);
  return (G.Persona && G.Persona.line(n)) || by(n, SMALL[role] || SMALL.elder);
}
function closeChat() { const st = chatState; if (!st) return; if (st.ctl) try { st.ctl.abort(); } catch (e) { } chatUI(false); st.n.talking = false; G.UI.lastTalk = performance.now(); const a = st.after; chatState = null; if (a) a(); }
if ($('chForm')) { $('chForm').addEventListener('submit', e => { e.preventDefault(); send($('chIn').value); }); $('chX').onclick = closeChat;
  $('chChips').addEventListener('click', e => { const b = e.target.closest('button'); if (b) send(b.textContent); }); $('chat').addEventListener('pointerdown', e => { if (e.target === $('chat')) closeChat(); }); }
AI.chatOpen = () => !!chatState;
AI.busyId = () => ap.cur ? ap.cur.id : null;
AI._spawn = S => spawnStranger(S); AI._approach = () => { ap.t = 0; };

// =================================================================== HOOKS
AI.reset = function (S) {
  for (const s of AI.strangers.slice()) { try { despawn(s); } catch (e) { } } AI.strangers = []; ap.cur = null; ap.t = 40; chatQ.run = null; stT = 50;
  const EP = EPf(); if (EP.quests) for (const k in EP.quests) if (EP.quests[k].dyn) delete EP.quests[k];
  for (const id in dq(S)) { if (S.side && S.side.act && S.side.act[id]) regQuest(id, dq(S)[id]); else delete dq(S)[id]; }
  regShops(); if (chatState) closeChat();
};
AI.onDay = function (S) { for (const k in ap.cool) delete ap.cool[k]; };
AI.update = function (dt, t) {
  const S = Sf(); if (!S || Game.mode !== 'play') return; if (Game.cineOn) return;
  villageChatter(dt, S); approach(dt, S); strangers(dt, S); lambs();
};
AI.skinned = function () { };
})(window.G);
