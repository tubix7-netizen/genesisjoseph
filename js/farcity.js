/* 약속의 길 — 멀리서 보이는 바위 도시 (farcity.js · petra.js 다음)
   헤브론 골짜기 동남쪽과 고센 남쪽, 두 바위 틈에서 시작하는 「물의 기억」(IF)을 눈으로 찾아낼 수 있게 해요.
   · 멀리서: 낮에는 큰 새들이 바위 위를 돌고, 해가 지면 바위 틈이 푸르게 숨 쉬어요. 골짜기 어귀부터 끊어진 물길이 차례로 밝아지며 길을 가리켜요.
   · 가까이서: 물소리가 커져요. 지도에는 처음부터 「?」로 적혀 있고, 45 m 안에 들면 「?」가 빠져요.
   · 어디서든: 메뉴의 일지와 타이틀에 「어느 먼 날의 꿈」 한 줄. 꿈에서 나오면 떠난 자리 · 떠난 때 그대로예요.
   끄기: ?farcity=0    API: G.FarCity.open(s) · dream() · leaf() */
'use strict';
(function (G) {
const g = G.Game, D = G.DLC, E = G.EP && G.EP.joseph, U = G.UI; if (!g || !D || !E || !D.defs.petra) return;
const { sin, cos, PI, hypot, min, max } = Math, KEY = 'petra';
const OFF = /[?&]farcity=0\b/.test(location.search);
const SITES = [{ x: 215.6, z: 215.1, n: '바위 도시 · 헤브론 동남쪽', land: 'canaan' }, { x: 80, z: 188, n: '바위 도시 · 고센 남쪽', land: 'egypt' }];
const F = G.FarCity = { SITES };
/* the split in the rock on his side of the wilderness (js/petra.js SEAMS) */
const site = () => { const p = g.P, d = q => hypot(p.x - q.x, p.z - q.z); return d(SITES[0]) < d(SITES[1]) ? SITES[0] : SITES[1]; };
/* he walks where he likes: not sold, not in Potiphar's wife's hours, not in prison, not before Pharaoh */
F.open = s => !!s && !/^(c1_|c2_tempt|c2_flee|c3_|f_years|c4_|p_micah|p_shechem|p_man|p_dothan|p_approach|p_dream)/.test(s.step || '');
const near = () => { const p = g.P, q = site(); return hypot(p.x - q.x, p.z - q.z); }, inJoseph = () => g.EP && g.EP() === E;
if (OFF) return;
for (const q of SITES) (E.places = E.places || []).push({ n: q.n, x: q.x, z: q.z - 2.5, when: F.open });
// ------------------------------------------------------------------ 길손의 말 (js/npcai.js newsOf)
const SAID = { kid: '푸른 물길 봤어요? 밤이 되면 바위까지 반짝반짝 이어진대요!', old: w => `${w} 바위에 푸른 물길이 있다더군. 해가 지면 저 혼자 빛난다네.`, any: w => `${w} 바위에 푸른 물길이 있대요. 해가 지면 저 혼자 빛난다던데요.` };
F.rumor = (s, k) => { if (!inJoseph() || !F.open(s)) return null; const land = (E.landOf && E.landOf(s)) || (g.P.x > 112 ? 'canaan' : 'egypt'), q = SITES.find(a => a.land === land), m = s.flags.mapKnown || {}; if (!q || m[q.n] === 'seen' || s.flags.farTold) return null; s.flags.farTold = 1; G.MapFog?.markName(q.n, 'heard'); const t = SAID[k] || SAID.any; return typeof t === 'string' ? t : t(land === 'egypt' ? '고센 남쪽' : '헤브론 동남쪽'); };
// ------------------------------------------------------------------ 끊어진 물길 · 새 · 빛
const line = (X0, Z0) => { const slabs = [], more = []; for (let j = 0; j < 32; j++) if (![9, 10, 17, 21].includes(j)) slabs.push([X0 - j * .453 + .45 * sin(j * .38), Z0 - j * .66, .60 - .16 * cos(j * .38), 1]);
  for (let k = 0; k < 15; k++) if (k !== 4 && k !== 9) { const u = k / 14; more.push([X0 - 15.2 - 18.6 * u + 1.5 * sin(u * 7), Z0 - 21.5 - 27.8 * u, .56 + .1 * sin(k * 2), 0]); } return { slabs, more }; };
for (const q of SITES) Object.assign(q, line(q.x, q.z));
const tilt = (W, x, z) => -Math.atan((W.heightAt(x + .2, z + .33) - W.heightAt(x - .2, z - .33)) / .78);
const solid = (W, x, z) => { for (const c of W.near(x, z)) { if (!c.on) continue; if (hypot(c.x - x, c.z - z) < (c.t === 'b' ? hypot(c.hw, c.hd) : c.r || .3) + .7) return true; } return false; };
{ const b0 = E.build; E.build = function (W) { const r = b0.apply(this, arguments); try { for (const at of SITES) for (const q of at.more) { q[3] = solid(W, q[0], q[1]) ? 0 : 1; if (!q[3]) continue; const [x, z, ry] = q, y = W.heightAt(x, z), A = W.gb(x, z), rx = tilt(W, x, z);
    A.box(.5, .14, 1.15, { at: [x, y + .045, z], ry, rx, c: 0xa7684d, j: .07 }); A.box(.2, .02, 1.02, { at: [x, y + .125, z], ry, rx, c: 0x478986 }); } } catch (e) { console.error('farcity', e); } return r; }; }
const GROUPS = 9; let lit = null, litW = null, litS = null, bird = null; const birds = Array.from({ length: 7 }, (_, i) => ({ m: null, r: 7 + i * 1.7, h: 17 + (i * 5 % 7) * 1.5, s: .30 - i * .012, a: i * 2.1 }));
function strips() { const W = g.W(), q0 = site(), { slabs, more } = q0; if (lit && litW === W && litS === q0) return lit; litS = q0; if (lit) for (const o of lit) G.R.free?.(o.mesh); litW = W; lit = [];
  const all = slabs.concat(more.filter(q => q[3])).reverse(), n = all.length; /* from the valley to the rocks */
  for (let k = 0; k < GROUPS; k++) { const b = new G.GB(930 + k); for (let i = Math.floor(k * n / GROUPS); i < Math.floor((k + 1) * n / GROUPS); i++) { const [x, z, ry] = all[i]; b.box(.225, .02, i < more.length ? 1.0 : .8, { at: [x, W.heightAt(x, z) + .139, z], ry, rx: tilt(W, x, z), c: 0x3fc9cf }); } lit.push({ mesh: G.R.mesh(b), m: G.m4(), emis: [0, 0, 0], outline: false, shadow: false }); }
  return lit; }
function flock() { if (bird) return bird; return bird = [-.5, -.1, .35, .7].map((up, i) => { const b = new G.GB(950 + i), c = 0x3a2f35, tip = 0x6d5a55; b.sph(.2, 7, 5, { at: [0, 0, 0], s: [.62, .55, 2.3], c }); b.box(.3, .03, .42, { at: [0, 0, -.55], c: tip });
    for (const s of [-1, 1]) { const y = up * .55; b.box(.78, .035, .44, { at: [s * .45, y * .5, .04], rz: s * Math.atan(up * .8), c }); b.box(.72, .03, .3, { at: [s * 1.13, y * (up > 0 ? .9 : 1.15), -.04], rz: s * Math.atan(up * .25), ry: s * .18, c: tip }); }
    return G.R.mesh(b); }); }
const ease = (a, b, t) => { t = max(0, min(1, (t - a) / (b - a))); return t * t * (3 - 2 * t); };
const dusk = s => { const h = (s.time || 12) % 24; return h > 12 ? ease(17.4, 19.2, h) : 1 - ease(4.6, 6.2, h); };
const here = s => inJoseph() && g.mode === 'play' && F.open(s) && !(G.DW?.on?.()) && !g.inCave?.() && g.P.x < 1000;
{ const d0 = E.dyn; E.dyn = function (list, s, Gm, t) { d0 && d0.apply(this, arguments); if (!here(s)) return; const d = near(); if (d > 190) return;
    try { const T = performance.now() / 1000, k = dusk(s);
      if (d < 110) strips().forEach((o, i) => { const w = .5 + .5 * sin(T * 1.5 - i * .75), v = (.12 + .95 * w * w * w) * (.16 + .84 * k); o.emis[0] = .06 * v; o.emis[1] = .8 * v; o.emis[2] = .95 * v; list.push(o); });
      if (k < .9) { const { x: X0, z: Z0 } = site(), M = flock(), y = g.W().heightAt(X0, Z0); for (const b of birds) { const a = b.a + T * 2.6 / b.r, glide = sin(T * .5 + b.a * 3) > .1, f = glide ? 1 : Math.round(1.5 + 1.5 * sin(T * 7 + b.a)); b.m = b.m || G.m4(); G.m4trs(b.m, X0 + cos(a) * b.r, y + b.h + sin(T * .4 + b.a) * 1.1, Z0 + sin(a) * b.r, -a, 0, -.34, b.s * 4.2, b.s * 4.2, b.s * 4.2); list.push({ mesh: M[f], m: b.m, shadow: false }); } }
    } catch (e) { if (!F.err) { F.err = 1; console.error('farcity', e); } } }; }
{ const f0 = E.flats; E.flats = function (list, s, Gm, t) { f0 && f0.apply(this, arguments); if (!here(s) || !G.Haze) return; const d = near(), k = dusk(s); if (d > 190 || d < 7 || k < .02) return;
    const { x: X0, z: Z0 } = site(), y = g.W().heightAt(X0, Z0), b = .8 + .2 * sin(t * .9), q = ease(7, 20, d);
    G.Haze.draw(list, 'farUp', [X0, y + 21, Z0 + .6], [X0, y + 2.4, Z0 + .6], 3.1, [.2, .86, .98], .62 * k * b * q, t, { noSource: true, noSpill: true });
    G.Haze.draw(list, 'farIn', [X0, y + 3.4, Z0 - .6], [X0, y + .4, Z0 - 1.6], 4.2, [.2, .9, 1], .8 * k * b * q, t, {}); }; }
// ------------------------------------------------------------------ 물소리 · 지도
if (G.Audio && G.Audio.ambient) { const a0 = G.Audio.ambient; G.Audio.ambient = function (o, dt) { try { if (o && !o.cave && here(g.S())) { const d = near(); if (d < 50) o.water = min(o.water === undefined ? 99 : o.water, d * .55); } } catch (e) { } return a0.apply(this, arguments); }; }
let tk = 0; { const u0 = E.update; E.update = function (dt, s) { const r = u0 ? u0.apply(this, arguments) : undefined; if ((tk -= typeof dt === 'number' && dt < 1 ? dt : .016) <= 0) { tk = .5; if (here(s)) { if (s.flags.mapKnown) for (const q of SITES) G.MapFog?.markName(q.n, 'heard', true); /* on the map from the start: one can set out for it */ if (near() < 45) G.MapFog?.markName(site().n, 'seen'); } } return r; }; }
// ------------------------------------------------------------------ 어느 먼 날의 꿈 (메뉴 · 타이틀)
F.leaf = () => inJoseph() ? '<button class="farL" data-far><span>어느 먼 날의 꿈 · 바위 도시 <small style="opacity:.7">IF</small></span></button>' : '';
F.dream = () => { const p = g.P, s = g.S(); if (!inJoseph() || g.cineOn || G.Cine?.on) return;
  if (G.DW?.on?.() || p.x > 1000 || G.Byblos?.inBy?.() || p.act || p.climb || !p.grounded) { U.toast('지금은 잠들 수 없어요'); return; } D.enter(KEY); };
{ const c = document.createElement('style'); c.textContent = '#panel.jm .farL{display:flex;align-items:center;justify-content:space-between;flex:none;width:100%;min-height:48px;padding:0 14px;border-radius:14px;border:1px solid rgba(110,214,224,.34);background:rgba(50,140,160,.12);color:var(--sand);font-size:14px;font-weight:700;text-align:left}#panel.jm .farL::after{content:"";width:8px;height:8px;margin-right:4px;border:solid var(--muted);border-width:0 2px 2px 0;transform:rotate(-45deg)}'; document.head.appendChild(c); }
document.getElementById('panel')?.addEventListener('click', e => { if (!e.target.closest('[data-far]')) return; U.closePanel(); setTimeout(F.dream, 60); });
/* from the title: the last saved journey sleeps, and its dream opens at once */
F.fromTitle = n => { try { const k = 'genesisSave_joseph' + (n > 1 ? '#' + n : ''), s = JSON.parse(localStorage.getItem(k)); if (!s || !s.flags) return false; if (!s.flags.dlcIn) { s.flags.dlcIn = KEY; localStorage.setItem(k, JSON.stringify(s)); } return true; } catch (e) { return false; } };
/* back from any story: the same spot, the same way he faced, the same look over the shoulder, the same hour */
{ const e0 = D.enter; D.enter = function (key) { const s = g.S(), p = g.P; if (inJoseph() && s && s.flags) s.flags.dlcPose = { x: p.x, y: p.y, z: p.z, f: p.face, c: g.CAM.yaw, h: g.CAM.pitch, t: s.time, st: p.stam }; const r = e0.apply(this, arguments); if (inJoseph() && s && s.flags && !s.flags.dlcIn) s.flags.dlcPose = null; /* refused (he is riding, or has his hands full): nothing to come back to */ return r; };

  const s0 = g.start; g.start = function (ep, fresh, preview) { const r = s0.apply(this, arguments); try { const s = g.S(), q = s && s.flags && s.flags.dlcPose; if (ep === 'joseph' && !fresh && !preview && inJoseph() && q) { s.flags.dlcPose = null;
      const p = g.P; if (!g.inCave?.() && hypot(p.x - q.x, p.z - q.z) < 400) { if (hypot(p.x - q.x, p.z - q.z) > .05) g.teleport(q.x, q.z, q.f); p.face = q.f; if (Math.abs(q.y - p.y) < 30) p.y = p.airTop = max(p.y, q.y); g.CAM.yaw = q.c; g.CAM.pitch = q.h; s.time = q.t; p.stam = q.st; } } } catch (e) { console.error('farcity', e); } return r; }; }
})(window.G);
