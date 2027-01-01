/* 약속의 길 — v60 일한 자리는 일한 그대로 남는다 (staywork.js)
   손으로 하는 일(labor.js)이 끝나면 그 장면이 남긴 것(쪼갠 장작, 찍어 놓은 벽돌, 일군 흙, 쌓은 돌 …)이 가까운 화면과 함께 사라지지 않고
   마지막 모습 그대로 그 자리에 남아요. 떠났다 돌아와도, 이어하기를 해도 그대로예요.
   · 저장: S.flags.left = [{ k 일, m 물건, o 자리, f 향, d 날, q 마지막 상태 }] (가장 새것 14곳. 같은 자리에서 다시 일하면 새것으로 바뀜)
   · 그리기: 그 기록으로 일의 마지막 그림을 한 번 다시 그려 두고 (손이나 몸에 든 것, 짐승, 불꽃은 빼고) 가까이 있을 때만 보여 줘요.   끄기: ?stay=0 */
'use strict';
(function (G) {
const Game = G.Game, LB = G.Labor, H = G.Hearth; if (!Game || !LB || !LB.still || !H || /[?&]stay=0\b/.test(location.search)) return;
/* 땅에 무언가를 남기는 일 가운데, 남은 모습을 그림으로 확인한 것만 ('일/물건'). 줄 당기기·이고 걷기·받기처럼 남는 것이 없는 일,
   세상에 제 물건이 따로 있는 일(우물, 화덕, 부엌 맷돌), 이야기가 제 자리를 정해 두고 결과를 스스로 그리는 일(opt.at: 옥 뜰의 텃밭)은 빼요.
   빠진 것: tamp(달구가 혼자 서 있음), mallet/peg(줄이 허공에 남음), mark(새김 벽이 통째로 남음), whittle·squeeze(손에 들려 나가 남는 것이 없음),
   stack/straw·wool·plank(이야기가 제 것을 따로 둠) */
const KEEP = { 'axe/': 1, 'hoe/': 1, 'press/brick': 1, 'stack/brick': 1, 'stack/stone': 1, 'flint/': 1, 'sow/': 1, 'scoop/grain': 1, 'mould/jar': 1, 'mould/camel': 1, 'mallet/flax': 1, 'press/plant': 1, 'press/figcake': 1, 'pound/': 1, 'stack/clod': 1, 'tie/sheaf': 1 };
const MAX = 14, NEAR = 2.5, FAR = 42, ST = G.StayWork = { KEEP, made: new WeakMap() };
const box = () => { const S = Game.S(); return S && S.flags ? (Array.isArray(S.flags.left) ? S.flags.left : (S.flags.left = [])) : null; };
const r3 = v => Math.round(v * 1000) / 1000, flat = v => typeof v === 'number' ? isFinite(v) : typeof v === 'string' ? v.length < 40 : typeof v === 'boolean';
const prim = q => { const o = {}; for (const k of Object.keys(q)) { const v = q[k]; if (/^(kd|kind|f|f0|T|ct|wt|need|told|short|cv|near|lk|shk|hold|go|auto|mo|mvd|smile|bt|em)$/.test(k)) continue; if (flat(v)) o[k] = typeof v === 'number' ? r3(v) : v; else if (Array.isArray(v) && v.length && v.length <= 8 && v.every(x => typeof x === 'number' && isFinite(x))) o[k] = v.map(r3); } return o; };
/* 그 일의 마지막 그림에서 땅에 남는 것만: 몸(뼈)을 통째로 옮겨 다시 그려 보아, 따라 움직인 것은 손에 든 것이에요 */
const shot = q => { const rig = Game.P.rig, W = rig && rig.world, FX = G.FX, A = G.Audio, b0 = FX && FX.burst, s0 = A && A.sfx, rn = Math.random, tl = q.tl; let a = [], b = []; q.tl = null; if (FX) FX.burst = () => { }; if (A) A.sfx = () => { }; Math.random = () => 0.999;
  const run = () => LB.still(q, 0, q.Tq || 0).map(o => Object.assign({}, o, { m: Array.prototype.slice.call(o.m) })), lift = d => { if (W) for (const w of W) if (w && w.length >= 16) w[13] += d; };
  try { a = run(); lift(7); try { b = run(); } finally { lift(-7); } } finally { q.tl = tl; if (FX) FX.burst = b0; if (A) A.sfx = s0; Math.random = rn; }
  const same = (x, y) => y && x.mesh === y.mesh && Math.abs(x.m[12] - y.m[12]) + Math.abs(x.m[13] - y.m[13]) + Math.abs(x.m[14] - y.m[14]) < 0.02;
  return a.filter((x, i) => x.mesh && !x.bones && !x.glow && (a.length === b.length ? same(x, b[i]) : b.some(y => same(x, y)))).map(x => { const m = G.m4(); for (let i = 0; i < 16; i++) m[i] = x.m[i]; return Object.assign(x, { m }); }); };
const ghost = r => { const q = LB.ghost(r); Object.assign(q, r.q, { o: r.o.slice(), f: r.f, fin: 9, c: 0, tl: null }); if (q.n === undefined) q.n = 5; if (q.i === undefined) q.i = q.n; return q; };
/* v61 묶은 단: 장면에서는 손에 들려 있으니, 끝나면 그 단(같은 그물, 같은 크기)을 앉았던 자리 바로 앞 땅에 세워 둬요 */
const SET = { 'tie/sheaf': r => { const q = ghost(r); q.O = [0.02, 0.42, 0.36]; q.pp = 1; q.pl = 0; q.T = 0; const a = LB.still(q, 2, 0)[0]; if (!a || !a.mesh) return []; const s = Math.hypot(a.m[0], a.m[1], a.m[2]) || 0.62, x = r.o[0] + Math.sin(r.f) * 0.42 + Math.cos(r.f) * 0.02, z = r.o[2] + Math.cos(r.f) * 0.42 - Math.sin(r.f) * 0.02, m = G.m4(); G.m4trs(m, x, Game.W().heightAt(x, z) + 0.2 * s / 0.62, z, r.f + 0.4, 0.05, 0.04, s, s, s); return [{ mesh: a.mesh, m, outline: true, shadow: true }]; } };
const make = r => { let it = ST.made.get(r); if (it) return it; try { if (!LB.KD[r.k]) throw 0; const f = SET[r.k + '/' + (r.m && r.m.o || '')]; it = f ? f(r) : shot(ghost(r)); } catch (e) { it = []; if (!ST.err) { ST.err = 1; console.warn('staywork', r.k, e); } } ST.made.set(r, it); return it; };
const ok = q => q && !q.opt.K && KEEP[q.kd + '/' + (q.m.o || '')] && !q.m.wet && !q.real && !(q.opt.at && !q.opt.at.keep) && !q.opt.noStay;
ST.keep = q => { const L = box(); if (!L || !ok(q)) return null; const S = Game.S(), m = {}; for (const k in q.m) if (flat(q.m[k])) m[k] = q.m[k];
  const r = { k: q.kd, m, o: q.o.map(r3), f: r3(q.f), d: S.day | 0, q: prim(q) }; r.q.Tq = 0; r.q.i = r.q.n = q.n;
  for (let i = L.length - 1; i >= 0; i--) if (Math.hypot(L[i].o[0] - r.o[0], L[i].o[2] - r.o[2]) < NEAR) { ST.made.delete(L[i]); L.splice(i, 1); } L.push(r); while (L.length > MAX) ST.made.delete(L.shift()); return r; };
/* v62 이야기가 들고 나르는 것도 같은 기록으로: put 은 여기 세워 두고, take 는 집어 든다 (그 자리에서 사라짐) */
ST.put = (k, o, x, z, f, tag) => { const L = box(); if (!L) return null; const r = { k, m: { o }, o: [r3(x), r3(Game.W().heightAt(x, z)), r3(z)], f: r3(f || 0), d: Game.S().day | 0, q: {}, tag }; L.push(r); while (L.length > MAX) ST.made.delete(L.shift()); return r; };
ST.take = (x, z, r, k) => { const L = box(); let n = 0; if (L) for (let i = L.length - 1; i >= 0; i--) if ((!k || L[i].k === k) && Math.hypot(L[i].o[0] - x, L[i].o[2] - z) < r) { ST.made.delete(L[i]); L.splice(i, 1); n++; } return n; };
const play0 = LB.play; LB.play = function (kind, opt, done) { let q = null; const d2 = function () { try { ST.keep(q); } catch (e) { console.warn('staywork keep', e); } return done && done.apply(this, arguments); }; const r = play0.call(this, kind, opt, d2); if (r) q = LB.q; return r; };
const dyn0 = H.dyn; H.dyn = function (list) { const r = dyn0.apply(this, arguments); try { const L = box(), P = Game.P; if (L && L.length && P && P.rig && P.rig.world) { const w = LB.on && LB.q ? LB.q.o : null, W = Game.W(); const day = Game.S().day | 0; for (const e of L) { if (e.k === 'tie' && day - e.d > 30) continue; /* (the sheaves of a field are brought in within the month) */ const dx = e.o[0] - P.x, dz = e.o[2] - P.z; if (dx * dx + dz * dz > FAR * FAR || w && Math.hypot(e.o[0] - w[0], e.o[2] - w[2]) < NEAR) continue; if (Math.abs(W.heightAt(e.o[0], e.o[2]) - e.o[1]) > 0.6) continue; /* 다른 땅(꿈, 굴 속)에서는 그리지 않아요 */ for (const o of make(e)) list.push(o); } } } catch (e) { if (!ST.err2) { ST.err2 = 1; console.warn('staywork draw', e); } } return r; };
})(window.G);
