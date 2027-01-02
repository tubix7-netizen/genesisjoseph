/* 약속의 길 — v35 촬영감독 (dop.js)
   세로 화면은 좁아서, 자리를 숫자로 적어 둔 컷은 정작 봐야 할 사람을 자주 놓쳤어요(상봉 장면에서 천막만 보이는 식).
   컷이 시작되면 ① 누구의 컷인지 정하고(말하는 이 → 말씀에 나오는 이름 → 바라보는 곳에 선 사람)
   ② 화면 안에 있는지 · 가려지지 않았는지 · 말하는데 등을 돌리고 있지 않은지 보고
   ③ 틀렸을 때만, 원래 방향에서 가장 가까운 좋은 자리로 카메라를 옮겨요. 맞는 컷은 그대로 둬요.
   컷에 적을 수 있는 것  who: 'jacob' 또는 ['hero','jacob'] (누구의 컷인지) · keepFrame: true (손대지 않기) · size: 보이는 높이(m)
   끄기: ?dop=0   검사: G.Dop.audit() → 지금 컷의 판정 */
'use strict';
(function (G) {
const Game = G.Game, Cine = G.Cine, Shot = G.Shot; if (!Game || !Cine || !Cine.ndc || /[?&]dop=0\b/.test(location.search)) return;
const D = G.Dop = { log: [], cur: null }, hyp = Math.hypot, clamp = (v, a, b) => v < a ? a : v > b ? b : v, wrap = d => Math.atan2(Math.sin(d), Math.cos(d));
const HEAD = G.Motion && G.Motion._ ? G.Motion._.B.head : -1;
const ent = id => id === 'hero' ? Game.P : Game.ENT.npcs[id];
/* where the head really is in this pose (kneeling, bowed, lying); the rig is asked, and the standing height is the fallback */
/* the head where it really is this frame (kneeling with a lowered root, lying in a story pose). Only for checks made after the first half second of a shot, when the bones are fresh */
function liveHead(id) { const e = ent(id), m = HEAD >= 0 && e && e.rig && e.rig.world && e.rig.world[HEAD]; if (m && isFinite(m[13]) && hyp(m[12] - e.x, m[14] - e.z) < 2.5) return [m[12] + m[4] * 0.12, m[13] + m[5] * 0.12, m[14] + m[6] * 0.12]; return head(id); }
function head(id) { const e = ent(id), w = Shot.who(id); if (!e || !w) return null; const r = [w.x, w.eye, w.z];
  if ((e.sleeping || e.sleep) && HEAD >= 0 && e.rig && e.rig.world && e.rig.world[HEAD]) { const m = e.rig.world[HEAD]; if (hyp(m[12] - w.x, m[14] - w.z) < 2.5) return [m[12] + m[4] * 0.12, m[13] + m[5] * 0.12, m[14] + m[6] * 0.12]; } /* v48 lying down the whole figure is turned over */
  try { if (HEAD >= 0 && e.rig && e.rig.def && e.rig.rot && G.Human) { const p = G.Human.frameOf(e.rig, HEAD).p, k = e.scale || 1, s = Math.sin(w.face), c = Math.cos(w.face); if (p[1] > 0.1 && p[1] < 2.2) { r[0] = w.x + (p[0] * c + p[2] * s) * k; r[2] = w.z + (-p[0] * s + p[2] * c) * k; r[1] = w.y + (p[1] + 0.12) * k; } } } catch (er) { }
  return r; }
const alive = id => { const n = ent(id); return !!n && (id === 'hero' || (n.vis !== false && !n.schedHidden && !(n.d && n.d.animal))); };
const people = () => { const L = ['hero']; const c = Game.cineCam; for (const id in Game.ENT.npcs) { const n = Game.ENT.npcs[id]; if (alive(id) && c && hyp(n.x - c.x, n.z - c.z) < 30) L.push(id); } return L; };
const nameOf = id => id === 'hero' ? (Game.EP().hero || '요셉') : Game.ENT.npcs[id].name;

// ------------------------------------------------------------------ whose shot is it?
function subjects(cc, sh) {
  if(sh.actorId&&!sh.who&&alive(sh.actorId))return {ids:[sh.actorId],talk:true};
  if (sh.who) return { ids: [].concat(sh.who).filter(alive), talk: !!sh.n };
  const L = people(), at = id => Shot.who(id), dl = id => { const w = at(id); return hyp(w.x - cc.lx, w.z - cc.lz); };
  if (sh.n && sh.t) { let c = L.filter(id => nameOf(id) === sh.n); if (!c.length && sh.n === '형들') c = L.filter(id => Game.EP().brothers ? Game.EP().brothers.includes(id) : /^(reuben|simeon|levi|judah|dan|naphtali|gad|asher|issachar|zebulun)$/.test(id)).slice(); c.sort((a, b) => dl(a) - dl(b)); const f = c.find(id => { const w = at(id); return hyp(w.x - cc.x, w.z - cc.z) < 22; }); return f ? { ids: [f], talk: true, alts: c.filter(id => id !== f).slice(0, 5) } : null; }
  const R = hyp(cc.lx - cc.x, cc.ly - cc.y, cc.lz - cc.z), g = Game.W().heightAt(cc.lx, cc.lz), near = L.filter(id => dl(id) < 1.35 && Math.abs(at(id).eye - 0.5 - cc.ly) < 1.6).sort((a, b) => dl(a) - dl(b)).slice(0, 2);
  if (R > 9.5) return null; // a landscape, a crowd: as directed
  if (near.length) return { ids: near };
  if (cc.ly - g > 0.85 && cc.ly - g < 1.95 && R < 6.5) { const m = L.filter(id => dl(id) < 5 && sh.t && sh.t.includes(nameOf(id))).sort((a, b) => dl(a) - dl(b)); if (m.length) return { ids: [m[0]] }; }
  return null;
}
/* the cloth of a tent hangs well beyond its walls: is there one on the line? (not the one the people themselves are under) */
const inTent = (b, x, z) => { const s = Math.sin(b.ry || 0), c = Math.cos(b.ry || 0), dx = x - b.x, dz = z - b.z, lx = dx * c - dz * s, lz = dx * s + dz * c; return Math.abs(lx) < 3.6 && lz > -2.6 && lz < 4.6; };
Cine.blocked = (c, l) => { const S = Game.S(), L = S && S.bld || []; for (const b of L) { if (b.k !== 'tent' || hyp(b.x - c[0], b.z - c[2]) > 18 || inTent(b, l[0], l[2])) continue; for (let i = 0; i <= 10; i++) { const k = i / 10, y = c[1] + (l[1] - c[1]) * k; if (y - Game.W().heightAt(b.x, b.z) < 3 && inTent(b, c[0] + (l[0] - c[0]) * k, c[2] + (l[2] - c[2]) * k)) return true; } } return false; };
// ------------------------------------------------------------------ is the shot good?
/* v48 everything solid counts, not only the walls the play camera minds: pillars, potted trees, lamp stands and awning posts stood in front of faces */
const inC = (o, x, y, z, g) => { if (y < o.y0 || y > o.y1) return false; const dx = x - o.x, dz = z - o.z; if (o.t === 'c') return dx * dx + dz * dz < (o.r * 0.85 + g) * (o.r * 0.85 + g); return Math.abs(dx * o.ca - dz * o.sa) < o.hw + g && Math.abs(dx * o.sa + dz * o.ca) < o.hd + g; };
function solidOn(c, h) { const W = Game.W(); if (!W.near) return false; const dx = h[0] - c[0], dy = h[1] - c[1], dz = h[2] - c[2], len = hyp(dx, dy, dz), n = Math.min(60, Math.ceil(len / 0.14)), who = D.cols || (D.cols = new Set()); who.clear(); for (const id in Game.ENT.npcs) if (Game.ENT.npcs[id].col) who.add(Game.ENT.npcs[id].col);
  for (let i = 0; i < n; i++) { const k = i / n, x = c[0] + dx * k, y = c[1] + dy * k, z = c[2] + dz * k; for (const o of W.near(x, z)) { if (!o.on || o.npcOnly || who.has(o) || inC(o, h[0], h[1], h[2], 0.12)) continue; if (inC(o, x, y, z, i < 2 ? 0.14 : 0.03)) return true; } } return false; }
function covered(c, h, skip, L) { const W = Game.W(); if (W.ray && W.ray(c[0], c[1], c[2], h[0], h[1], h[2]) < 0.95) return true; if (solidOn(c, h)) return true;
  const dx = h[0] - c[0], dy = h[1] - c[1], dz = h[2] - c[2], q = dx * dx + dz * dz; if (q < 0.01) return false;
  for (const id of L) { if (skip.includes(id)) continue; const w = Shot.who(id), k = ((w.x - c[0]) * dx + (w.z - c[2]) * dz) / q; if (k < 0.03 || k > 0.93) continue; if (hyp(c[0] + dx * k - w.x, c[2] + dz * k - w.z) < 0.34 && c[1] + dy * k < w.top + 0.1 && c[1] + dy * k > w.y) return true; } return false; }
function faceAway(id, c) { const w = Shot.who(id); return Math.abs(wrap(Math.atan2(c[0] - w.x, c[2] - w.z) - w.face)); }
/* v54 is the lens standing in somebody? */
const inBody = (c, L) => { for (const id of L) { const w = Shot.who(id); if (hyp(w.x - c[0], w.z - c[2]) < 0.45 && c[1] < w.top + 0.05 && c[1] > w.y) return true; } return false; };
function judge(cc, S, L) { const c = [cc.x, cc.y, cc.z]; if (inBody(c, L)) return 'near'; for (const id of S.ids) { const h = head(id), q = h && Cine.ndc(cc, h); if (!q) return 'behind'; if (Math.abs(q[0]) > (S.talk && S.ids.length < 2 ? 0.66 : 0.86) || q[1] > 0.84 || q[1] < (S.ids.length < 2 && hyp(h[0] - cc.x, h[2] - cc.z) < 4.5 ? -0.24 : -0.5) || (q[1] < -0.06 && S.ids.length < 2 && innerHeight > innerWidth && hyp(h[0] - cc.x, h[2] - cc.z) < 3.4 && h[1] - Shot.who(id).y > 1.2)) return 'out'; /* v48 upright, the lower quarter is for the words: a close face belongs in the upper half */ if (covered(c, h, S.ids, L) || Cine.blocked(c, h)) return 'hidden'; if (S.talk && faceAway(id, c) > 1.95) return 'back'; } return ''; }
// ------------------------------------------------------------------ a better place for the camera
function place(cc, sh, S, L) { const H = S.ids.map(head).filter(Boolean); if (!H.length) return null; const two = H.length > 1, asp = innerWidth / Math.max(1, innerHeight), W = Game.W();
  const m = [0, 1, 2].map(i => (H[0][i] + H[H.length - 1][i]) / 2), len = two ? hyp(H[0][0] - H[1][0], H[0][2] - H[1][2]) : 0, fov = clamp(cc.fov || 0.75, 0.5, 0.85), th = Math.tan(fov / 2);
  const vis = sh.size || (S.talk ? (sh.e === 'cry' || sh.e === 'tender' || sh.e === 'pray' ? 1.3 : 1.55) : two ? Math.max(1.7, (len + 0.75) / asp) : 2.1), R0 = clamp(vis / (2 * th), 1.35, 9), was = Math.atan2(cc.x - m[0], cc.z - m[2]);
  let pref = was; if (two) { const a = Math.atan2(H[1][0] - H[0][0], H[1][2] - H[0][2]) + Math.PI / 2; pref = Math.abs(wrap(a - was)) < Math.PI / 2 ? a : a + Math.PI; } else { const f = Shot.who(S.ids[0]).face, d = wrap(was - f); pref = f + clamp(d, -0.75, 0.75); if (!S.talk && Math.abs(d) < 1.7) pref = was; }
  let best = null, bs = 1e9; for (const o of [0, 0.3, -0.3, 0.6, -0.6, 0.95, -0.95, 1.3, -1.3, 1.75, -1.75, 2.3, -2.3, 3.1]) for (const r of [1, 0.8, 1.3]) for (const up of [0.05, 0.55]) { const a = pref + o, R = R0 * r, look = [m[0], m[1] - vis * 0.17, m[2]], c = [m[0] + Math.sin(a) * R, m[1] - 0.02 + up, m[2] + Math.cos(a) * R];
    c[1] = Math.max(c[1], W.heightAt(c[0], c[2]) + 0.45); let s = Math.abs(o) + Math.abs(r - 1) * 1.1 + up * 0.5; if (S.talk || !two) s += Math.max(0, faceAway(S.ids[0], c) - 1.0) * (S.talk ? 1.6 : 0.5); if (S.talk && faceAway(S.ids[0], c) > 1.9) s += 2; if (s >= bs) continue;
    // Price the framing as well as the space. An unobstructed angle
    // still fails a pair if one face falls off a narrow phone screen.
    const candidate={x:c[0],y:c[1],z:c[2],lx:look[0],ly:look[1],lz:look[2],fov};
    for(const h of H){
      const q=Cine.ndc(candidate,h);
      if(!q||Math.abs(q[0])>.82||q[1]>.78||q[1]<-.42)s+=4;
      else s+=1.25*Math.max(0,Math.abs(q[0])-.64)+.35*Math.abs(q[1]-.28);
    }
    s+=Math.max(0,Math.abs(wrap(a-was))-.98)*.34;
    if(s>=bs)continue;
    if (!Cine.clearAt(c, look)) s += 6; if (H.some(h => covered(c, h, S.ids, L))) s += 3; for (const id of L) { if (S.ids.includes(id)) continue; const w = Shot.who(id); if (hyp(w.x - c[0], w.z - c[2]) < 0.55 && c[1] < w.top + 0.15) s += 4; } if (Cine.blocked && Cine.blocked(c, look)) s += 5;
    if (s < bs) { bs = s; best = { c: [c[0] - m[0], c[1] - m[1], c[2] - m[2]], l: [0, -vis * 0.17, 0], fov, m }; } }
  return bs < 6 ? best : null; }
/* v60 the same man, from the same side, at the same size as the last time he spoke: that picture was there already. Now he is seen past the one he speaks to: a shoulder in front, his face, and the place behind him */
function over(cc, S, L) { const id = S.ids[0], h = head(id), A = Shot.who(id); if (!h || !A) return null; let b = null, bd = 99; for (const o of L) { if (o === id) continue; const w = Shot.who(o), e = ent(o), d = hyp(w.x - A.x, w.z - A.z); if (d < 1.1 || d > 6.5 || e.sleeping || e.sleep || (e.aspd || 0) > 0.5 || w.top - w.y < 1 || Math.abs(wrap(Math.atan2(w.x - A.x, w.z - A.z) - A.face)) > 0.95) continue; const s = d + Math.abs(wrap(Math.atan2(w.x - A.x, w.z - A.z) - A.face)) * 2; if (s < bd) { bd = s; b = o; } } if (!b) return null;
  const B = Shot.who(b), hb = head(b), dx = hb[0] - h[0], dz = hb[2] - h[2], d = hyp(dx, dz) || 1, ux = dx / d, uz = dz / d, was = Math.sign((cc.x - h[0]) * uz - (cc.z - h[2]) * ux) || 1, asp = innerWidth / Math.max(1, innerHeight); let best = null, bs = 1e9;
  for (const sd of [was, -was]) for (const vis of [1.8, 2.4, 3.1]) for (const back of [1.2, 1.7, 2.3, 3.1]) for (const edge of [0.82, 1, 1.16]) { const R = d + back, fov = clamp(2 * Math.atan(vis / (2 * R)), 0.3, 0.8), t = Math.tan(fov / 2) * asp, side = (edge - 0.14) * t * back * R / d, wide = 0.15 / (back * t) /* half a head, on the screen */; if (edge - wide < 0.3 || edge - wide > 0.86) continue;
    const c = [hb[0] + ux * back + uz * sd * side, Math.max(hb[1], h[1] - 0.25) + 0.08, hb[2] + uz * back - ux * sd * side], look = [h[0] + uz * sd * R * t * 0.14, h[1] - vis * 0.15, h[2] - ux * sd * R * t * 0.14]; if (c[1] < Game.W().heightAt(c[0], c[2]) + 0.5) continue;
    const cam = { x: c[0], y: c[1], z: c[2], lx: look[0], ly: look[1], lz: look[2], fov }, q = Cine.ndc(cam, h), n = Cine.ndc(cam, hb); if (!q || !n || Math.abs(q[0]) > 0.6 || q[1] > 0.8 || q[1] < -0.1 || Math.abs(n[0] - q[0]) < wide + 0.24 || Math.abs(n[0]) - wide > 0.9 || n[1] > 0.7) continue;
    const s = (sd === was ? 0 : 0.8) + (vis - 1.8) * 0.6 + Math.abs(Math.abs(n[0]) - 0.95) + Math.abs(wide - 0.42); if (s >= bs || covered(c, h, [id, b], L) || inBody(c, L) || !Cine.clearAt(c, look) || Cine.blocked(c, h)) continue; bs = s; best = { c: [c[0] - h[0], c[1] - h[1], c[2] - h[2]], l: [look[0] - h[0], look[1] - h[1], look[2] - h[2]], fov, m: h.slice(), by: b }; }
  return best; }
let told = [], toldOf = null;
function again(q, cc, sh, L) { if (toldOf !== Cine.shots) { toldOf = Cine.shots; told = []; } const S = q.S; if (!S || !S.talk || S.ids.length > 1 || sh.black || sh.title) return; const id = S.ids[0], h = head(id); if (!h) return; const f = q.fix, c = f ? [f.m[0] + f.c[0], f.m[1] + f.c[1], f.m[2] + f.c[2]] : [cc.x, cc.y, cc.z], R = hyp(c[0] - h[0], c[2] - h[2]), sig = { id, a: Math.atan2(c[0] - h[0], c[2] - h[2]), v: R * Math.tan((f ? f.fov : cc.fov) / 2) };
  const same = told.find(o => o.id === id && Math.abs(wrap(o.a - sig.a)) < 0.42 && Math.abs(Math.log(o.v / sig.v)) < 0.35); if (same && !sh.cam2 && typeof sh.cam !== 'function' && !/cry|tender|pray/.test(sh.e || '') && (same.n = (same.n || 0) + 1) % 2 === 1) { const o = over(cc, S, L); if (o) { q.fix = o; q.k = 1; q.why = q.why || 'again'; q.over = o.by; return; } } if (!same) told.push(sig); }
/* the way to the better place leads through a post or a wall: that is a cut, not a drive (the lens went right through the bars of the cells) */
const through = (c, f, l) => { const cut = !!f && (solidOn(c, [f.m[0] + f.c[0], f.m[1] + f.c[1], f.m[2] + f.c[2]]) || Math.abs(wrap(Math.atan2(l[0] - c[0], l[2] - c[2]) - Math.atan2(-f.c[0], -f.c[2]))) > 0.9); /* (and a big swing would show only bare wall on its way) */ if (cut && Cine.rail) Cine.rail.last = null; /* (the steadying hand in life.js starts anew) */ return cut; };
// ------------------------------------------------------------------ every frame of a scene, after the authored camera
D.frame = function (cc, sh, dt) {
  let q = D.cur; if (!q || q.sh !== sh) { q = D.cur = { sh, S: null, fix: null, k: 0, bad: 0, next: 0, why: '' }; if (!(sh.black || sh.title || sh.keepFrame || sh.voiceOver || sh.inside || (sh.shot && sh.shot.type === 'POV'))) { q.S = subjects(cc, sh); if (q.S && !q.S.ids.length) q.S = null; }
    if (q.S) { const L = people(); q.why = judge(cc, q.S, L); if (!q.why && sh.cam2 && Array.isArray(sh.cam2)) { const l2 = Array.isArray(sh.look2) ? sh.look2 : [cc.lx, cc.ly, cc.lz], e2 = { x: sh.cam2[0], y: sh.cam2[1], z: sh.cam2[2], lx: l2[0], ly: l2[1], lz: l2[2], fov: sh.fov2 || cc.fov }; if (sh.who || !sh.look2) q.why = judge(e2, q.S, L); } if (q.why) { q.fix = place(cc, sh, q.S, L); q.k = 1; const back = f => !f || faceAway(q.S.ids[0], [f.m[0] + f.c[0], 0, f.m[2] + f.c[2]]) > 1.7; /* v60 「형들」: when this one can only be seen from behind, another of them says it */ if (q.S.alts && q.S.alts.length && back(q.fix)) { const S0 = q.S, f0 = q.fix; for (const id of S0.alts) { q.S = { ids: [id], talk: true }; q.fix = place(cc, sh, q.S, L); if (!back(q.fix)) break; } if (back(q.fix)) { q.S = S0; q.fix = f0; } } } try { again(q, cc, sh, L); } catch (e) { } }
    D.log.push({ i: Cine.i, who: q.S && q.S.ids, why: q.why, fixed: !!q.fix, t: (sh.t || '').slice(0, 14) }); if (D.log.length > 400) D.log.shift(); }
  /* v54 a picture composed by hand is left alone, except when somebody speaks in it and there is nobody to be seen at all: then the camera goes and finds the speaker */
  if (!q.S && sh.keepFrame && sh.n && sh.t && !sh.bars /* he stands behind a grating: seen all the same */ && !sh.voiceOver && !sh.inside && !sh.black && !q.fix && Cine.t > (q.look || 0.7)) { q.look = Cine.t + 0.35; const L = people(), c = [cc.x, cc.y, cc.z], seen = id => { const h = liveHead(id) /* (a kneeling or lying man was looked for at standing height, found missing, and the fixed frame was tilted up to a bare wall) */, n = h && Cine.ndc(cc, h); return !!n && Math.abs(n[0]) < 0.96 && Math.abs(n[1]) < 0.96 && hyp(h[0] - cc.x, h[2] - cc.z) < 16 && (!covered(c, h, [id], L) || [-0.17, 0.17].some(o => { const r = hyp(h[0] - c[0], h[2] - c[2]) || 1; return !covered(c, [h[0] - (h[2] - c[2]) / r * o, h[1], h[2] + (h[0] - c[0]) / r * o], [id], L); })); }; /* (one bar before the nose hides nobody: the prison pictures were all thrown away for it) */
    if (L.some(seen)) q.bad = 0; else if (++q.bad >= 2) { const S = subjects(cc, { n: sh.n, t: sh.t }); if (S && S.ids.length) { const f = place(cc, sh, S, L); if (f) { q.S = S; q.fix = f; q.k = through(c, f, [cc.lx, cc.ly, cc.lz]) ? 1 : 0; q.why = 'empty'; } } if (!q.fix) q.look = 1e9; } }
  if (!q.S) return; const T = Cine.t;
  if (!q.fix && T > q.next) { q.next = T + 0.22; const w = judge(cc, q.S, people()); q.bad = w ? q.bad + 1 : 0; if (q.bad >= 3) { q.fix = place(cc, sh, q.S, people()); q.k = through([cc.x, cc.y, cc.z], q.fix, [cc.lx, cc.ly, cc.lz]) ? 1 : 0; q.why = w; q.bad = q.fix ? 0 : -8; } }
  const f = q.fix; if (!f) return; const H = q.S.ids.map(head).filter(Boolean); if (!H.length) return; if(q.k<1){
    // Do not rush across the set when a walking face leaves the frame.
    if(!q.duration)q.duration=Math.max(1.2,.36*hyp(f.m[0]+f.c[0]-cc.x,f.m[1]+f.c[1]-cc.y,f.m[2]+f.c[2]-cc.z));
    q.k=Math.min(1,q.k+dt/q.duration);
  }
  for (let i = 0; i < 3; i++) { const v = (H[0][i] + H[H.length - 1][i]) / 2; f.m[i] += (v - f.m[i]) * (1 - Math.exp(-dt * (i === 1 ? 7 : 3.2))); } /* the camera walks with them, a little late */
  const u = q.k * q.k * (3 - 2 * q.k), p = 1 - 0.07 * clamp(T / Math.max(4, sh.dur || 5), 0, 1), b = Math.sin(T * 0.7) * 0.012, X = (a, v) => a + (v - a) * u;
  const cy = Math.max(f.m[1] + f.c[1] * p, Game.W().heightAt(f.m[0] + f.c[0] * p, f.m[2] + f.c[2] * p) + 0.4);
  cc.x = X(cc.x, f.m[0] + f.c[0] * p + b); cc.y = X(cc.y, cy + b * 0.6); cc.z = X(cc.z, f.m[2] + f.c[2] * p - b); cc.lx = X(cc.lx, f.m[0] + f.l[0]); cc.ly = X(cc.ly, f.m[1] + f.l[1]); cc.lz = X(cc.lz, f.m[2] + f.l[2]); cc.fov = X(cc.fov, f.fov); };
D.audit = () => { const q = D.cur, c = Game.cineCam; return q && q.S && c ? [q.S.ids.join('+'), q.why, judge(c, q.S, people())] : null; };
D.head = head; D.solidOn = solidOn;
})(window.G);
