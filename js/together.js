/* 약속의 길 — v62c 함께 쉬기 (together.js)
   함께 걷는 사람이 있으면 (누구든, 맡은 일이 없어도):
     · 요셉이 앉거나 누우면 곁에 와서 같이 앉고 같이 누워요. 일어나 걸으면 같이 일어나 따라와요.
     · 가방에서 먹을 것을 꺼내 먹으면 같이 먹어요. 상을 차려 먹는 장면에서는 먼저 나누어 줘요.
     · 불가에서 자면 곁에 누워 같이 자요.
   모닥불가에 앉는 것은 js/fireside.js, 나누어 주는 장면은 js/share.js 가 해요.
   API: G.Together.who() → 함께 쉬는 사람 · G.Together.on */
'use strict';
(function (G) {
const Game = G.Game, C = G.Companion, FS = G.Fireside, SV = G.Savor, Sh = G.Share, MO = G.Motion, Sl = G.Sleep, EP = G.EP && G.EP.joseph;
if (!Game || !C || !FS || !Sh || !EP || !MO) return;
const T = G.Together = { on: false }, sin = Math.sin, cos = Math.cos, hyp = Math.hypot, turn = a => Math.atan2(sin(a), cos(a));
const near = R => (Game.P.follow || []).filter(n => n.follow && n.vis && !n.d.animal && !n.pass && !n._inCart && !n.talking && hyp(n.x - Game.P.x, n.z - Game.P.z) < R).slice(0, 4);
const atFire = () => !!(FS.fireOf && FS.fireOf()), EATS = /^(eat|savor|sit_eat|stoolEat)$/;
let L = [], up = 0, bed = 0, fire = 0, mine = 0;

/* places beside him: both sides first, on level free ground, a good arm's length from each other */
const SPOTS = [[1.35, 1.3], [-1.35, 1.3], [0.95, 1.6], [-0.95, 1.6], [1.9, 1.5], [-1.9, 1.5], [1.35, 2.3], [-1.35, 2.3], [2.5, 1.9], [-2.5, 1.9]];
function spot(n, used) { const P = Game.P, W = Game.W(), wl = W.water ? W.water.level : -99, h = W.heightAt(P.x, P.z); let best = null;
  for (const [a, r] of SPOTS) { const x = P.x + sin(P.face + a) * r, z = P.z + cos(P.face + a) * r, y = W.heightAt(x, z), q = { x, z }; if (Math.abs(y - h) > 0.4 || y < wl + 0.1 && h > wl + 0.1 || used.some(u => hyp(u.x - x, u.z - z) < 1)) continue;
    W.collide(q, 0.34); if (hyp(q.x - x, q.z - z) > 0.08 || W.ray && W.ray(P.x, h + 0.8, P.z, x, y + 0.8, z) < 0.97) continue; const c = hyp(n.x - x, n.z - z) * 0.25 + Math.abs(Math.abs(a) - 1.35) * 0.6 + (r - 1.3) * 0.8; if (!best || c < best.c) best = { x, z, c }; }
  if (best) best.face = Math.atan2(P.x + sin(P.face) * 2.6 - best.x, P.z + cos(P.face) * 2.6 - best.z); return best; }
/* two lie side by side with him, on the side away from the lens (js/sleepsys.js looks from his left first) */
function bedSpot(i) { const P = Game.P, r = 1.15 * (i + 1); return { x: P.x - cos(P.face) * r, z: P.z + sin(P.face) * r, face: P.face }; }
function call(now) { const used = []; for (const n of near(now ? 30 : 16)) { let c = L.find(q => q.n === n); if (!c) { const s = bed ? bedSpot(L.length) : spot(n, used.concat(L)); if (!s) continue; c = { n, t: 0.35 + L.length * 0.55, x: s.x, z: s.z, face: s.face }; L.push(c); n._tog = c; } used.push(c); if (now) sit(c, 1); } T.on = L.length > 0; }
function sit(c, cut) { const n = c.n; if (cut) { n.x = c.x; n.z = c.z; n.y = undefined; n.face = c.face; if (n.rig) n.rig.cut = 1; } c.in = 1; c.s = 0; n.act = c.act = bed ? 'lie' : 'sitg'; n.emote = null; }
const plate = n => { const i = Sh.got.findIndex(g => g.id === n.id); if (i >= 0) Sh.got.splice(i, 1); };
function rise(c) { const n = c.n; n._tog = null; if (c.in) { plate(n); if (/^(sit|lie|shareTake)/.test(n.act || '')) n.act = null; } L = L.filter(q => q !== c); T.on = L.length > 0; }
const all = () => { for (const c of L.slice()) rise(c); up = 0; };
T.who = () => L.filter(c => c.in).map(c => c.n.id);

const s0 = C.slot; C.slot = function (n) { const c = n._tog; if (c) return c.t > 0 || c.up > 0 ? [n.x, n.z] : [c.x, c.z]; return s0.apply(this, arguments); };
const u0 = EP.update; EP.update = function (dt) { const r = u0 ? u0.apply(this, arguments) : undefined; try { tick(dt || 0.016); } catch (e) { console.error('together', e); all(); } return r; };
function tick(dt) { const P = Game.P; if (!L.length && !(P.follow && P.follow.length)) return;
  const own = mine || bed || Sh.on && T.on || SV && SV.on; if (atFire() && !fire) { if (L.length) all(); return; } if (Game.mode !== 'play' || P.ride || P.swim || Game.cineOn && !own || G.Combat && G.Combat.inCombat) { if (L.length) all(); return; }
  const k = P.emote ? P.emote.k : P.cpose ? P.cpose.k : '', rest = own || (MO.isRest(k) && k !== 'warmHands') || L.some(c => c.in) && EATS.test(k);
  if (rest) { up = 0; if (!Game.cineOn) call(); }
  else if (L.length) { /* he has got up: they stay until he sets off */ up += dt; if (!L[0].n.follow || hyp(P.x - (P._togX ?? P.x), P.z - (P._togZ ?? P.z)) > 0.5 || up > 9) { L.forEach((c, i) => { if (!c.up) c.up = 0.05 + i * 0.3; }); } }
  if (rest || !L.length) { P._togX = P.x; P._togZ = P.z; }
  for (const c of L.slice()) { const n = c.n; if (!n.follow || !n.vis || Game.ENT.npcs[n.id] !== n) { rise(c); continue; } if (c.up) { c.up -= dt; if (c.up <= 0) rise(c); continue; } if (c.t > 0) { c.t -= dt; continue; }
    const d = hyp(c.x - n.x, c.z - n.z); if (!c.in) { if (d < 0.5) sit(c); else if ((n.fstuck > 0.8 || c.w > 4) && hyp(n.x - P.x, n.z - P.z) < 3.2) { /* something in the way: he sits down where he stands */ c.x = n.x; c.z = n.z; c.face = Math.atan2(P.x + sin(P.face) * 2 - n.x, P.z + cos(P.face) * 2 - n.z); sit(c); } else if ((c.w = (c.w || 0) + dt) > 8) { rise(c); } continue; }
    n.emote = null; /* (a word or a wave does not bring them to their feet) */ c.s += dt; const e = 1 - Math.exp(-dt * 5); n.x += (c.x - n.x) * e; n.z += (c.z - n.z) * e; n.face += turn(c.face - n.face) * e;
    const want = (k === 'lie' || bed) && (bed || c.s > 1.6) ? 'lie' : 'sitg'; if (/^(sitg|lie)$/.test(n.act || '') || !n.act) n.act = want; } }

// ------------------------------------------------------------------ 먹기
const food = k => { const it = Game.ITEMS[k]; return it && it.cat !== 'drink' && k !== 'milk' && k !== 'water'; };
/* the eating scene: they sit down round him, he hands it round first (once a day; after that they simply eat along) */
if (SV) { const p0 = SV.play; SV.play = function (k, done, opt) { const s = Game.S(); if (Sh.on || Sh.want === k || atFire() || !food(k) || !SV.can() || !near(16).length) return p0.apply(this, arguments);
    const P = Game.P; bed = 0; mine = 1; call(true); const ids = T.who(); if (!ids.length) { mine = 0; return p0.apply(this, arguments); }
    const end = () => { mine = 0; if (fire) { fire = 0; Sh.fire = null; } P._togX = P.x; P._togZ = P.z; done && done(); };
    if (s.flags.togDay !== s.day) { s.flags.togDay = s.day; fire = 1; Sh.fire = { x: P.x + sin(P.face) * 1.5, z: P.z + cos(P.face) * 1.5 }; Sh.want = k; } else Sh.munch(ids, k, 24);
    const r = p0.call(this, k, end, opt); if (!r) { mine = 0; if (fire) { fire = 0; Sh.fire = null; Sh.want = null; } } return r; }; }
/* a bite on the way, straight from the bag: they get one too, standing or seated */
{ const e0 = Game.eat; Game.eat = function (k) { const b = Game.inv(k), r = e0.apply(this, arguments); try { if (Game.inv(k) < b && food(k) && !(SV && (SV.on || SV.mute)) && !Sh.on && !Game.cineOn && Game.mode === 'play' && !Game.P.ride && !atFire()) { const ids = near(8).filter(n => !n.act || n._tog && n._tog.in).map(n => n.id); if (ids.length) Sh.munch(ids, k, 3.4); } } catch (e) { console.warn('together', e); } return r; }; }

// ------------------------------------------------------------------ 불가에서 자기
if (Sl && Sl.go && Sl.sky) { let kind = ''; const g0 = Sl.go, k0 = Sl.sky; Sl.go = function (k) { kind = k; return g0.apply(this, arguments); };
  Sl.sky = function (text, done) { const at = kind; kind = ''; if (at !== 'fire') return k0.apply(this, arguments); all(); const fs = FS.ring && FS.ring(); if (fs || !near(30).length) return k0.apply(this, arguments);
    bed = 1; call(true); return k0.call(this, text, function () { bed = 0; all(); return done && done.apply(this, arguments); }); }; }
})(window.G);
