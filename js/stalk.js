/* 약속의 길 — v42 사냥 (stalk.js)
   맞히는 놀이가 아니라 들에서 짐승을 따라가는 시간이에요. 점수도, 별도, 실패라는 말도 없어요.
   · 발자국: 짐승은 걸은 자리에 자국을 남겨요. 굽 · 발바닥 · 새 발 · 토끼 발이 서로 달라요. 물매나 활을 들었거나 몸을 낮췄을 때 발자국 곁에서
     「발자국 살피기」를 하면 요셉이 무릎을 굽혀 흙을 짚어 보고, 짐승이 간 쪽으로 자국이 차례로 밝아져요. 「집중」도 가까운 자국을 밝혀요.
   · 바람: 풀이 눕는 쪽으로 냄새가 가요. 바람을 등지고 다가가면 짐승이 먼저 고개를 들고, 맞바람으로 돌아가면 가까이 갈 수 있어요. 티끌이 바람을 보여 줘요.
   · 숨: 덤불 곁에 몸을 낮추면 잘 안 보여요. 가까워질수록 음악이 물러나고 요셉의 심장 소리가 들려요.
   · 겨누기는 js/sling.js. 빗나간 돌은 흙에 떨어지고 짐승은 달아나요. 다친 짐승은 절뚝이며 가다가 얼마 못 가 쓰러져요. 자국을 따라가면 만나요.
   · 잡은 뒤: 짐승이 쓰러지는 자리, 곁에 무릎 꿇는 요셉, 짧은 말씀 한 절 (개역한글 그대로). 요셉은 지어낸 말을 하지 않아요.
   끄기: ?stalk=0 */
'use strict';
(function (G) {
const Game = G.Game, C = G.Combat, EP = G.EP && G.EP.joseph; if (!Game || !C || !EP || /[?&]stalk=0\b/.test(location.search)) return;
const { GB, R, m4, m4trs } = G, PI = Math.PI, S = () => Game.S(), P = Game.P, CAM = Game.CAM, sfx = (n, o) => G.Audio && G.Audio.sfx(n, o), clamp = (v, a, b) => v < a ? a : v > b ? b : v, hyp = Math.hypot, rnd = (a, b) => a + Math.random() * (b - a);
const St = G.Stalk = { on: 0, eye: 0, prints: [] };
const alive = a => a.st !== 'dead' && a.st !== 'gone', cine = () => Game.cineOn || (G.Cine && G.Cine.on);
/* game: whatever would rather run than fight */
St.prey = a => !!(a && a.d && !/^(windup|attack|chase)$/.test(a.st) && (a.d.beh === 'flee' || a.d.beh === 'fly' || a.d.beh === 'defend'));
const bow = () => { const k = C.armedK && C.armedK(), g = k && C.GEAR[k]; return !!(g && g.kind === 'ranged'); };
const stance = () => Game.mode === 'play' && !cine() && !P.ride && !P.indoor && !P.swim && !(S().q && S().q.riding) && (bow() || P.crouch);

// =================================================================== 바람
/* the grass leans this way (core.js bend), so the scent goes this way */
const WX = 0.905, WZ = 0.425; St.wind = [WX, WZ];
const blow = () => (G.Weather && G.Weather.cur ? G.Weather.cur.wind : 0.8);
/* 0..1 how much of him the animal can smell: it must stand downwind of him, in a widening plume */
St.scent = function (a) { const dx = a.x - P.x, dz = a.z - P.z, d = hyp(dx, dz) || 1, w = blow(), R0 = clamp(13 + w * 6, 12, 27), c = (dx * WX + dz * WZ) / d; if (d > R0 || c < 0.55 || w<.04) return 0; return (a.blind?.118:1)*clamp((c - 0.55) / 0.35, 0, 1) * (1 - d / R0) * (G.Weather && G.Weather.cur.rain > 0.3 ? 0.5 : 1); };
/* low and beside leaves he is hard to see */
St.cover = function () { if (!P.crouch) return 0; const W = Game.W(); if (W && W.shrubs) for (const s of W.shrubs) { if (Math.abs(s.x - P.x) > 5 || Math.abs(s.z - P.z) > 5) continue; if (hyp(s.x - P.x, s.z - P.z) < s.r + 0.9) return 1; } return 0; };
let cov = 0, smelt = 0;
const sense0 = C.sense; C.sense = function (a, dist, dt, night) { const b = a.alert || 0; sense0.apply(this, arguments); let g = a.alert - b; if (cov && g > 0 && dist > 3) a.alert = b + g * 0.35;
  if (dist < 28 && !P.ride && a.d.beh !== 'fly' && !cine()) { const s = St.scent(a); if (s > 0.04) { G.Habitat.notice(a,s*1.15); a.alert = clamp(a.alert + s * 1.15 * dt, 0, 1.6); if (alive(a) && St.prey(a)) smelt = Math.max(smelt, s); } }
  if (G.Sling && G.Sling.on && !G.Sling.on.bow && dist < 13) a.alert = clamp(a.alert + 0.22 * (1 - dist / 13) * dt, 0, 1.6); /* the whirring cord */
  return a.alert; };

// =================================================================== 발자국
const FOOT = { hare: 'hare', hyrax: 'hare', mongoose: 'paw', partridge: 'bird', dove: 'bird', goose: 'web', ibis: 'bird', heron: 'bird', stork: 'bird', flamingo: 'web', pelican: 'web', vulture: 'bird', ostrich: 'two', wolf: 'paw', jackal: 'paw', fox: 'paw', lion: 'paw', bear: 'paw', hyena: 'paw', leopard: 'paw', cheetah: 'paw', wildcat: 'paw', porcupine: 'paw', baboon: 'paw', monitor: 'paw', wildass: 'round', hippo: 'round' };
const SIZE = { gazelle: 0.9, deer: 1.05, ibex: 1.1, oryx: 1.25, addax: 1.25, wildass: 1.25, boar: 1.05, lion: 1.7, bear: 1.9, hippo: 2, ostrich: 1.8, wolf: 1.15, jackal: 0.9, fox: 0.75, dove: 0.5, partridge: 0.6 };
const NO = { croc: 1, tortoise: 1 }, MAX = 420;
const MESH = {};
function mesh(k) { if (MESH[k]) return MESH[k]; const g = new GB(2);
  const ov = (x, z, rx, rz, r) => { const n = 9, c = Math.cos(r || 0), s = Math.sin(r || 0), q = i => { const a = i / n * PI * 2, X = Math.cos(a) * rx, Z = Math.sin(a) * rz; return [x + X * c + Z * s, 0, z - X * s + Z * c]; }; for (let i = 0; i < n; i++) for (const v of [[x, 0, z], q(i), q(i + 1)]) g.d.push(v[0], v[1], v[2], 0, 1, 0, 1, 1, 1, 1, 0); };
  const foot = (x, z) => { if (k === 'hoof') { ov(x - 0.027, z, 0.021, 0.055, -0.14); ov(x + 0.027, z, 0.021, 0.055, 0.14); } else if (k === 'round') { ov(x, z, 0.055, 0.062); }
    else if (k === 'paw') { ov(x, z - 0.02, 0.042, 0.034); for (const [a, b] of [[-0.044, 0.026], [-0.016, 0.046], [0.016, 0.046], [0.044, 0.026]]) ov(x + a, z + b, 0.013, 0.018); }
    else if (k === 'bird') { ov(x, z + 0.035, 0.008, 0.05); ov(x - 0.028, z + 0.025, 0.008, 0.043, -0.6); ov(x + 0.028, z + 0.025, 0.008, 0.043, 0.6); ov(x, z - 0.03, 0.007, 0.022); }
    else if (k === 'two') { ov(x-.007,z,.024,.074,.02); ov(x+.031,z,.012,.044,.37); }
    else if (k === 'web') { ov(x,z,.047,.045,0); for(let i=-1;i<=1;i++)ov(x+i*.036,z+.017,.012,.062,-i*.71); }
    else if (k === 'drag') { ov(x, z, 0.03, 0.17, 0.12); ov(x + 0.05, z + 0.1, 0.018, 0.09, -0.1); } };
  if (k === 'hare') { ov(-0.05, 0.16, 0.022, 0.06); ov(0.05, 0.16, 0.022, 0.06); ov(-0.012, -0.03, 0.018, 0.026); ov(0.014, -0.14, 0.018, 0.026); }
  else if (k === 'bird' || k === 'two' || k === 'web') { foot(-0.045, -0.14); foot(0.045, 0.14); } else if (k === 'drag') foot(0, 0); else { foot(-0.085, -0.3); foot(0.085, -0.16); foot(-0.085, 0.2); foot(0.085, 0.34); }
  return MESH[k] = R.mesh(g); }
const okAt = (x, z) => { const W = Game.W(); return !!W && !(W.water && W.heightAt(x, z) < W.water.level + 0.04); };
function press(a, x, z, f, age) { if (!okAt(x, z)) return; const L = St.prints; if (L.length >= MAX) L.splice(0, L.length - MAX + 1); L.push({ x, z, f, a: a.id, sp: a.sp, n: a.name, k: FOOT[a.sp] || 'hoof', s: (SIZE[a.sp] || 1) * (a.scale || 1), t: St.T - (age || 0), hurt: a.hurtT ? 1 : 0, i: (a.pn = (a.pn || 0) + 1) }); }
/* where it has been before he came: a path of a stone's throw or two, leaning toward him so that he can come upon it */
function past(a) { a.trod = 1; if (NO[a.sp] || a.d.beh === 'fly' && Math.random() < 0.5 || St.prints.length > 300) return; const n = Math.round(rnd(20, 30)), pts = []; let x = a.x, z = a.z, h = a.face + PI, bend = rnd(-0.05, 0.05);
  for (let i = 0; i < n; i++) { let d = Math.atan2(P.x - x, P.z - z) - h; while (d > PI) d -= 2 * PI; while (d < -PI) d += 2 * PI; bend += rnd(-0.05, 0.05); bend = clamp(bend, -0.16, 0.16); h += bend + clamp(d, -1, 1) * 0.055; x += Math.sin(h) * 1.15; z += Math.cos(h) * 1.15; if (hyp(x - P.x, z - P.z) < 4 || !okAt(x, z)) break; pts.push([x, z, h + PI, 6 + i * 2.6]); }
  for (const q of pts.reverse()) press(a, q[0], q[1], q[2], q[3]); a.px = a.x; a.pz = a.z; }
function tread(a) { if (NO[a.sp]) return; if (!a.trod) { past(a); return; } if (a.fly || a.d.water && a.y < (Game.W().water ? Game.W().water.level : -99)) { a.px = a.x; a.pz = a.z; return; } if (a.px === undefined) { a.px = a.x; a.pz = a.z; return; }
  const dx = a.x - a.px, dz = a.z - a.pz, d = hyp(dx, dz), run = (a.speed || 0) > 3; if (d > 9) { a.px = a.x; a.pz = a.z; } else if (d > (run ? 1.75 : 1.1)) { press(a, a.px + dx / 2, a.pz + dz / 2, Math.atan2(dx, dz)); a.px = a.x; a.pz = a.z; } }
const near = (r, sel) => { let b = null, bd = r; for (const q of St.prints) { if (sel && !sel(q)) continue; const d = hyp(q.x - P.x, q.z - P.z); if (d < bd) { bd = d; b = q; } } return b; };
/* drawing: pressed soil, darker than the ground; while he is reading them they light up one after another, the way it went */
const pool = [], NEAR = 0.15; let pn = 0;
St.flats = function (out) { pn = 0; if (Game.mode !== 'play' || !St.prints.length) return; const W = Game.W(), T = St.T, eye = St.eye > 0 ? clamp(St.eye / 1.5, 0, 1) : 0, reach = eye ? 46 : 22, ref = St.ref; let c = 0;
  for (let i = St.prints.length - 1; i >= 0 && c < 150; i--) { const q = St.prints[i], d = hyp(q.x - CAM.x, q.z - CAM.z); if (d > reach) continue; const age = T - q.t, fade = clamp((210 - age) / 60, 0, 1) * clamp((reach - d) / 5, 0, 1); if (fade < 0.02) continue; c++;
    const lay = (col, alpha, y) => { const o = pool[pn] || (pool[pn] = { m: m4(), color: [0, 0, 0, 0] }); pn++; o.mesh = mesh(q.hurt && q.i % 2 ? 'drag' : q.k); o.alpha = alpha; { const dd = Math.max(1.5, hyp(d, CAM.y - P.y)); o.pull = (alpha ? 0.36 : 0.42) * NEAR / (dd * dd) * 16777216; } const gy = W.heightAt(q.x, q.z), gx = (W.heightAt(q.x + 0.25, q.z) - W.heightAt(q.x - 0.25, q.z)) / 0.5, gz = (W.heightAt(q.x, q.z + 0.25) - W.heightAt(q.x, q.z - 0.25)) / 0.5, s = q.s * (alpha ? 1.02 : 1.14);
      m4trs(o.m, q.x, gy + y, q.z, q.f, 0, 0, s, 1, s); o.m[1] = o.m[0] * gx + o.m[2] * gz; o.m[9] = o.m[8] * gx + o.m[10] * gz; o.color[0] = col[0]; o.color[1] = col[1]; o.color[2] = col[2]; o.color[3] = col[3]; out.push(o); };
    lay([0.16, 0.1, 0.07, (q.hurt ? 0.62 : 0.5) * fade], true, 0.022);
    if (eye && (!ref || q.a === ref)) { const w = St.wave === undefined ? 1 : clamp((St.wave - (q.i - St.from)) / 5, 0, 1) * (q.i >= St.from - 2 ? 1 : 0.25); /* 차례로 켜진 뒤에는 깜빡이지 않고 그대로 */ if (w > 0.02) lay([1, 0.78, 0.42, 0.52 * eye * fade * w], false, 0.03); } } };
if (G.Contact && G.Contact.flats) { const f0 = G.Contact.flats; G.Contact.flats = function (out) { const r = f0.apply(this, arguments); try { St.flats(out); } catch (e) { console.error('stalk', e); } return r; }; }

// =================================================================== 발자국 살피기
const jong = (w, a, b) => { const c = w.charCodeAt(w.length - 1) - 44032; return w + (c >= 0 && c % 28 ? a : b); };
St.read = function (q, clue) { G.TrailBook?.track(q,clue); St.ref = q.a; St.from = q.i; St.wave = 0; St.eye = 13; St.seen = St.seen || {}; St.seen[q.a] = St.T; };
const words = q => { const age = St.T - q.t, k = { hoof: '둘로 갈라진 굽', round: '둥근 굽', paw: '발가락이 또렷한 발', bird: '가는 새 발', two: '길이가 다른 두 발가락', web: '넓은 물갈퀴', hare: '길게 뻗은 뒷발' }[q.k] || '발'; return { a: `${k} 자국이에요. ${jong(q.n, '이', '가')} 지나갔어요.`, b: q.hurt ? '한쪽 발을 끌었어요. 멀리 가지 못했을 거예요.' : age < 25 ? '흙 모서리가 아직 서 있어요. 방금이에요.' : age < 70 ? '흙이 조금 말랐어요. 얼마 되지 않았어요.' : '바람이 모서리를 지웠어요. 한참 되었어요.' }; };
/* v45 he kneels where he is and the world goes on: the camera and the stick stay with the player, a step ends it */
function kneelRead(q) { const w = words(q), F = S().flags, n = F.stRead = (F.stRead || 0) + 1; P.face = Math.atan2(q.x - P.x, q.z - P.z); P.vx = P.vz = 0; sfx('rustle', { vol: 0.4 }); St.read(q); P.emote = { k: 'gather', t: 0, dur: n < 3 ? 3 : 2 }; G.UI.toast(w.a + ' ' + w.b); }
const ctx0 = C.context; C.context = function () { const out = ctx0.apply(this, arguments); for (const o of out) if (/^carcass:/.test(o.key || '')) { const a = C.wild().find(b => 'carcass:' + b.id === o.key); if (a) { delete o.anim; delete o.fn; delete o.prop; o.use = () => (St.choose ? St.choose(a) : dress(a)); } }
  if (stance() && !C.inCombat && !(G.Sling && G.Sling.on) && !(G.Lock && G.Lock.target)) { const q = near(1.7, o => !(St.seen && St.T - (St.seen[o.a] ?? -99) < 24) && St.T - o.t < 190); if (q) out.push({ d: hyp(q.x - P.x, q.z - P.z) + 0.6, label: '발자국 살피기', x: q.x, z: q.z, y: 0.5, use: () => kneelRead(q), key: 'print:' + q.a }); }
  return out; };
if (G.Focus) { const f0 = G.Focus.press; G.Focus.press = function () { const b = G.Focus.sense, r = f0.apply(this, arguments); if (G.Focus.sense && G.Focus.sense !== b && !cine()) { const q = near(26); if (q) { St.ref = null; St.wave = undefined; St.eye = 11; if (P.crouch) G.Focus.trail = null; } } return r; }; }

// =================================================================== 맞은 짐승 · 빗나간 돌
St.loosed = (t, d) => { St.shot = { a: t, d, t: St.T }; };
St.thud = p => { if (p.vx === undefined) return; for (const a of C.wild()) if (alive(a) && St.prey(a)) { const d = hyp(a.x - p.x, a.z - p.z); if (d < 9) a.alert = Math.max(a.alert || 0, d < 5 ? 1.15 : 0.8); } sfx(p.kind === 'arrow' ? 'arrowHit' : 'hit', { x: p.x, z: p.z, vol: 0.3, pitch: 1.5 }); };
/* v61 곁을 스쳐 지나가는 돌과 화살: 지나는 그 순간 놀라 달아나요 */
St.whiz = p => { for (const a of C.wild()) { if (a === p.wz || !alive(a) || !St.prey(a)) continue; const dx = a.x - p.x, dz = a.z - p.z; if (dx * dx + dz * dz < 12 && dx * p.vx + dz * p.vz < 0 && Math.abs(p.y - a.y) < 4) { p.wz = a; a.alert = Math.max(a.alert || 0, 1.2); } } };
/* it is hurt and runs, but not far: it tires, drags a foot, lies down, and does not get up */
St.wound = a => { if (a.special || !a.hurtT) { a.hurtT = a.hurtT || 0.01; a.hurtL = rnd(9, 15) * clamp(a.hp / (a.hpMax || 1) + 0.45, 0.6, 1.2); } a.lame = clamp(0.5 + a.hp / (a.hpMax || 1) * 0.42, 0.5, 0.9); };
function hurtTick(a, dt) { if (!a.hurtT || !alive(a) || !St.prey(a) || a.special) return; if (a.st === 'stun') return; a.hurtT += dt; const k = clamp(a.hurtT / a.hurtL, 0, 1); a.lame = Math.min(a.lame, 0.92 - 0.62 * k); if (a.st === 'idle' && k < 1) a.alert = Math.max(a.alert || 0, 0.5);
  if (k >= 1) { a.lame = 0.12; if (!a.told && hyp(a.x - P.x, a.z - P.z) < 70) { a.told = 1; St.ref = a.id; } if (a.hurtT > a.hurtL + 2.2) { a.quiet = 1; C.kill(a); } } }

// =================================================================== 쓰러지는 순간
const VERSE = [['무릇 산 동물은 너희의 식물이 될지라 채소 같이 내가 이것을 다 너희에게 주노라', '창세기 9:3'], ['여호와여 주의 하신 일이 어찌 그리 많은지요 주께서 지혜로 저희를 다 지으셨으니 주의 부요가 땅에 가득하니이다', '시편 104:24'], ['게으른 자는 그 잡을 것도 사냥하지 아니하나니 사람의 부귀는 부지런한 것이니라', '잠언 12:27'], ['주께서 주신즉 저희가 취하며 주께서 손을 펴신즉 저희가 좋은 것으로 만족하다가', '시편 104:28'], ['이것들이 다 주께서 때를 따라 식물 주시기를 바라나이다', '시편 104:27']];
St.VERSE = VERSE;
const big = a => a.d.big ? 1.5 : /hare|partridge|dove|hyrax|quail/.test(a.sp) ? 0.55 : 1;
const danger = () => C.wild().some(a => alive(a) && (a.angry && !St.prey(a) || /chase|windup|attack/.test(a.st)) && hyp(a.x - P.x, a.z - P.z) < 24);
const today = k => { const F = S().flags, h = F.stDay = F.stDay || {}; if (h[k] === S().day) return false; h[k] = S().day; return true; };
const busyStory = () => cine() || G.UI.busy() || Game.mode !== 'play' || C.busy || P.downed;
const kill0 = C.kill;
function fallScene(a) { St.calm = 9; if (!(G.HitFeel && G.HitFeel.on)) Game.critSlow = 0.55; /* the slow breath now comes with the blow itself: js/hitfeel.js */ sfx('wind', { vol: 0.5 }); } /* v45 a slow breath in his own eyes instead of a cut */
St.fell = function (a) { if (!St.prey0(a)) return; St.calm = 7; St.hold = 1.6; St.ref = a.id; const sh = St.shot, by = sh && sh.a === a && St.T - sh.t < 2.5; if (by && !a.quiet && !a.special && !danger() && today('fall')) setTimeout(() => { if (a.st === 'dead' && !busyStory() && !danger()) fallScene(a); }, 260); };
St.prey0 = a => !!(a && a.d && /flee|fly|defend/.test(a.d.beh));
if (EP.onKill) { const k0 = EP.onKill; EP.onKill = function (a) { try { St.fell(a); } catch (e) { console.error('stalk', e); } return k0.apply(this, arguments); }; } else EP.onKill = a => St.fell(a);

// =================================================================== 손질: 짐승 곁에 무릎을 꿇고
/* v45 done by hand: he goes to its flank, kneels and works while you look about; moving the stick leaves it for later */
let job = null; St.job = () => job; const vEl = document.createElement('div'); vEl.id = 'stVerse'; document.body.appendChild(vEl); let vT = 0;
St.say = (t, ref) => G.UI.turn ? G.UI.turn(() => say1(t, ref)) : say1(t, ref);
const say1 = (t, ref) => { vEl.innerHTML = ''; const a = document.createElement('span'); a.textContent = t; vEl.appendChild(a); if (ref) { const b = document.createElement('small'); b.textContent = ref; vEl.appendChild(b); } vEl.classList.add('on'); clearTimeout(vT); vT = setTimeout(() => vEl.classList.remove('on'), 6200); };
function dress(a) { if (a.st !== 'dead' || busyStory() || job) return; const b = big(a), dx = P.x - a.x, dz = P.z - a.z, ax = Math.cos(a.face), az = -Math.sin(a.face), sd = dx * ax + dz * az >= 0 ? 1 : -1, r = 0.5 + 0.2 * b; P.crouch && G.Vitals && G.Vitals.crouch(false); if (G.Lock) G.Lock.target = null; P.emote = null;
  job = { a, x: a.x + ax * sd * r, z: a.z + az * sd * r, t: 0, n: 0, need: 2.4 + 0.7 * b, go: 0 }; }
function jobTick(dt) { const j = job; if (!j) return; const I = Game.INPUT || {}, mag = hyp(I.mx || 0, I.my || 0), a = j.a; if (a.st !== 'dead' || busyStory() || P.ride || P.swim || mag > 0.25) { if (P.emote && P.emote.job) P.emote = null; P.actProp = null; job = null; return; }
  const dx = j.x - P.x, dz = j.z - P.z, d = hyp(dx, dz); if (d > 0.12 && j.go < 1.2 && !j.t) { j.go += dt; const v = Math.min(d, 2.3 * dt); Game.W().move(P, dx / d * v, dz / d * v, 0.25); P.face += Math.atan2(Math.sin(Math.atan2(dx, dz) - P.face), Math.cos(Math.atan2(dx, dz) - P.face)) * Math.min(1, dt * 9); return; }
  P.face += Math.atan2(Math.sin(Math.atan2(a.x - P.x, a.z - P.z) - P.face), Math.cos(Math.atan2(a.x - P.x, a.z - P.z) - P.face)) * Math.min(1, dt * 9); if (!P.emote || !P.emote.job) P.emote = { k: 'skin', t: 0, dur: 1e4, job: 1 }; j.t += dt; /* v51 js/marksman.js */ P.actProp = 'knife'; const n = Math.floor(j.t / 0.75); if (n > j.n) { j.n = n; sfx('butcher', { vol: 0.35, pitch: 0.95 + 0.1 * (n % 3) }); }
  if (j.t >= j.need) { job = null; P.emote = null; P.actProp = null; C.butcher(a); St.calm = 10; St.eye = 0; if (a.d.loot && a.d.loot.meat && today('dress')) { const F = S().flags, v = VERSE[(F.stV || 0) % VERSE.length]; F.stV = (F.stV || 0) + 1; setTimeout(() => St.say(v[0], v[1]), 900); } } }
St.dress = dress;

// =================================================================== 숨 · 매 순간
let hT = 0, mT = 0, duck = false, act = 0; St.T = 0;
const mote = () => { const a = rnd(-1, 1) * 5, d = rnd(1, 7), w = blow(), x = P.x - WX * d + WZ * a, z = P.z - WZ * d - WX * a, y = Game.W().heightAt(x, z) + rnd(0.25, 1.5); if (G.FX.list.length < G.FX.max - 60) G.FX.list.push({ x, y, z, vx: WX * (0.9 + w * 1.1), vy: rnd(-0.05, 0.12), vz: WZ * (0.9 + w * 1.1), life: rnd(2, 3.4), t: 0, size: rnd(0.028, 0.05), c: [1, 0.95, 0.8], g: 0, a: 0.6, drag: 0 }); };
St.tick = function (dt) { St.T += dt; if (job) jobTick(dt); const s = S(); if (!s || !s.hero) return; const L = St.prints, rain = G.Weather && G.Weather.cur.rain > 0.3 ? 3 : 0; if (rain) for (const q of L) q.t -= dt * rain; while (L.length && St.T - L[0].t > 212) L.shift();
  if (Game.mode !== 'play') return; if (St.eye > 0) { St.eye -= dt; if (St.wave !== undefined) St.wave += dt * 11; }
  cov = St.cover(); let nd = 99, na = 0; for (const a of C.wild()) { if (!alive(a) || !a.near) continue; tread(a); hurtTick(a, dt); if (!St.prey(a)) continue; const d = hyp(a.x - P.x, a.z - P.z); if (d < nd) { nd = d; na = a.alert || 0; } }
  const on = stance() && !C.inCombat && nd < 40, close = on && nd < 26 && (P.crouch || (G.Lock && G.Lock.target)); St.on = on ? 1 : 0; St.close = close;
  if (St.calm > 0) St.calm -= dt; if (St.hold > 0) St.hold -= dt; const want = close || St.calm > 0; if (want !== duck && !cine()) { duck = want; G.Audio && G.Audio.duck && G.Audio.duck(want); }
  if (on && (mT -= dt) <= 0) { mT = 0.16; mote(); }
  if (on && nd < 30 && G.Still) G.Still.act = Math.max(G.Still.act || 0, 0.6);
  if (close && (hT -= dt) <= 0) { hT = 1.25 - 0.5 * clamp(na, 0, 1) - 0.15 * clamp(1 - nd / 20, 0, 1); sfx('heart', { vol: 0.16 + 0.24 * clamp(na, 0, 1) }); }
  if (on && P.crouch && smelt > 0.25 && nd < 26) G.UI.tipOnce && G.UI.tipOnce('stWind', '바람 · 풀이 눕는 쪽으로 냄새가 가요. 맞바람으로 돌아가면 가까이 갈 수 있어요'); smelt = 0; };
const up0 = EP.update; EP.update = function (dt) { const r = up0 ? up0.apply(this, arguments) : undefined; try { St.tick(typeof dt === 'number' && dt < 0.2 ? dt : 1 / 60); } catch (e) { console.error('stalk', e); } return r; };
St.VERSE = VERSE; St.reset = () => { job = null; St.prints.length = 0; St.eye = 0; St.ref = null; };
const css = document.createElement('style'); css.textContent = '#stVerse{position:fixed;left:8%;right:8%;top:19%;z-index:5;text-align:center;pointer-events:none;opacity:0;transition:opacity .9s;font-family:var(--serif);font-size:15px;line-height:1.65;color:#fff6e0;text-shadow:0 1px 5px rgba(30,18,8,.9),0 0 16px rgba(30,18,8,.6);word-break:keep-all}#stVerse small{display:block;margin-top:4px;font-size:12px;opacity:.8}#stVerse.on{opacity:1}body.cine #stVerse,body.busy #stVerse{opacity:0}body.padAll #stVerse{top:var(--laneH,26%)}#tgtBar.hq .hpb{display:none}#tgtBar.hq span{font-family:var(--serif);font-weight:500;letter-spacing:.08em;opacity:.85}'; document.head.appendChild(css);
})(window.G);
