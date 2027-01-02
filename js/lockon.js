/* 약속의 길 — 조준 (lock-on) · v16
   · The 「조준」 button by the left stick locks onto the nearest wild animal in view (or, while carrying something, a jar / stone /
     basket to hit). The camera keeps the target in shot, Joseph turns to it, and the sling, bow, staff and thrown things all go to
     it. While locked the button reads 「해제」: tap it to let go.
   · Carrying something with nothing to lock onto: 「조준」 puts a landing mark on the ground. The left stick then moves the mark
     (Joseph turns to it) and A throws the thing in an arc onto the mark. 「조준」 again (or dropping the thing) ends it.
   Keyboard: V. API: G.Lock.target · G.Lock.aim · G.Lock.point() → {x,y,z} to throw at, or null. */
'use strict';
(function (G) {
const Game = G.Game, $ = id => document.getElementById(id), PI = Math.PI;
const L = G.Lock = { target: null, aim: null };
const sfx = (n, o) => G.Audio && G.Audio.sfx(n, o);
const alive = a => a && a.st !== 'dead' && a.st !== 'gone' && (a.near === undefined || a.near);
const posOf = t => t.K ? { x: t.x, y: t.y, z: t.z } : { x: t.x, y: (t.y || 0) + (t.fy || 0) + (t.d && t.d.big ? 0.9 : 0.5), z: t.z };
function candidates() { const P = Game.P, CAM = Game.CAM, fx = -Math.sin(CAM.yaw), fz = -Math.cos(CAM.yaw), out = [];
  if (G.Combat) for (const a of G.Combat.wild()) { if (!alive(a)) continue; const dx = a.x - P.x, dz = a.z - P.z, d = Math.hypot(dx, dz); if (d > 28 || (a.blind && d > 5 && a !== L.target)) continue; /* v61 천막이나 바위 너머는 겨눌 수 없어요 */ const dot = (dx * fx + dz * fz) / (d || 1); if (dot < -0.1 && d > 4) continue; out.push({ t: a, s: d * (1.7 - dot), ang: Math.atan2(dx, dz) }); }
  if (G.Phys && G.Phys.held) for (const b of G.Phys.list) { if (b.gone || b === G.Phys.held) continue; const dx = b.x - P.x, dz = b.z - P.z, d = Math.hypot(dx, dz); if (d > 16 || d < 1.2) continue; const dot = (dx * fx + dz * fz) / (d || 1); if (dot < 0.2) continue; out.push({ t: b, s: d * (1.7 - dot) + 3, ang: Math.atan2(dx, dz) }); }
  if (G.Loot) for (const t of G.Loot.targets()) { const dx = t.x - P.x, dz = t.z - P.z, d = Math.hypot(dx, dz); if (d > 16 || d < 1.2) continue; const dot = (dx * fx + dz * fz) / (d || 1); if (dot < 0.2) continue; out.push({ t, s: d * (1.7 - dot) + 2, ang: Math.atan2(dx, dz) }); }
  return out.sort((a, b) => a.s - b.s); }
L.nearest = () => { const c = candidates().find(o => !o.t.K); return c ? c.t : null; }; /* v42 js/sling.js */
/* v18.47 people can be aimed at too (L.pick): on the wagon it chooses whom to take up (태우기) */
function people() { const P = Game.P, CAM = Game.CAM, fx = -Math.sin(CAM.yaw), fz = -Math.cos(CAM.yaw), out = [];
  for (const id in Game.ENT.npcs) { const n = Game.ENT.npcs[id]; if (!n.vis || !n.near || n.d.animal || n._inCart || n._board || n.sleep) continue; const dx = n.x - P.x, dz = n.z - P.z, d = Math.hypot(dx, dz); if (d > 11 || d < 0.3) continue; const dot = (dx * fx + dz * fz) / d; if (dot < 0.1 && d > 3) continue; out.push({ t: n, s: d * (1.7 - dot) }); }
  return out.sort((a, b) => a.s - b.s); }
const riding = () => { const s = Game.S(); return !!(s && s.q && s.q.riding); };
/* v60 수레 위의 조준: 탈 수 있는 사람만, 바라보는 쪽 가까운 사람부터 차례로 돌아요. 표시는 조준하지 않아도 「태우기」가 부를 사람 위에 떠 있고(js/cart.js),
   끝까지 돌면 「아무도 아님」(짐칸 · 내려 주기)으로 갔다가 다시 처음 사람. 못 타는 사람을 가리키면 왜인지 한 줄로 알려요. 사람을 손끝으로 눌러도 돼요. */
const carting = () => riding() && !!(G.Cart && G.Cart.paxList && G.Cart.cand);
const folk = r => { const P = Game.P, CAM = Game.CAM, fx = -Math.sin(CAM.yaw), fz = -Math.cos(CAM.yaw); let b = null, bs = 1e9; for (const id in Game.ENT.npcs) { const n = Game.ENT.npcs[id]; if (!n.vis || !n.near || n.d.animal || !G.Cart.paxWhy(n)) continue; const dx = n.x - P.x, dz = n.z - P.z, d = Math.hypot(dx, dz); if (d > r || d < 0.3) continue; const sc = d * (1.7 - (dx * fx + dz * fz) / d); if (sc < bs) { bs = sc; b = n; } } return b; };
const seen = new Set(); let seenT = 0;
L.aimAt = function (n) { const C = G.Cart, why = C.paxWhy(n); if (why === '') return; if (C.paxFull()) { G.UI.toast('수레에 자리가 다 찼어요'); sfx('click', { pitch: 0.8 }); return; }
  if (why) { G.UI.toast(n.name + ' · ' + why); sfx('click', { pitch: 0.8 }); return; } if (Math.hypot(n.x - Game.P.x, n.z - Game.P.z) > 14) { G.UI.toast(n.name + ' · 조금 더 가까이 가면 부를 수 있어요'); return; }
  L.pick = n; L.turnT = 1.6; L.none = null; seen.add(n.id); seenT = performance.now(); sfx('click', { pitch: 1.2 }); G.UI.status('lockRide', n.name, '「태우기」로 불러요'); };
function pressCart() { const C = G.Cart, list = C.paxList(), cur = C.cand(), P = Game.P;
  if (!list.length) { L.pick = null; L.none = null; const n = C.paxFull() ? null : folk(11); G.UI.toast(C.paxFull() ? '수레에 자리가 다 찼어요' : n ? n.name + ' · ' + C.paxWhy(n) : '가까이에 태울 사람이 없어요'); sfx('click', { pitch: 0.8 }); return; }
  if (cur && !L.pick && ring._eg) { L.aimAt(cur); return; } /* v61 화살표만 보이던 사람: 먼저 그 사람을 보게 돌아서요 */ if (performance.now() - seenT > 6000 || L.none) seen.clear(); seenT = performance.now(); if (cur) seen.add(cur.id); const nx = list.find(n => !seen.has(n.id));
  if (nx) { L.pick = nx; L.turnT = 1.6; L.none = null; seen.add(nx.id); sfx('click', { pitch: 1.2 }); G.UI.status('lockRide', nx.name, '「태우기」로 불러요'); }
  else { L.pick = null; seen.clear(); L.none = { x: P.x, z: P.z }; sfx('click', { pitch: 0.8 }); } }
L.press = function () { if (G.UI.busy() || (G.Cine && G.Cine.on)) return; if (carting()) { pressCart(); return; } const c = candidates();
  if (L.pick) { const pp = people(), i = pp.findIndex(o => o.t === L.pick); if (pp.length > 1 && i >= 0 && i < pp.length - 1 && (L.pickN = (L.pickN || 0) + 1) < pp.length) { L.pick = pp[i + 1].t; sfx('click', { pitch: 1.3 }); return; } L.pick = null; L.pickN = 0; sfx('click', { pitch: 0.8 }); return; }
  if (riding() || (!c.length && !L.aim && !L.target && !(G.Phys && G.Phys.held))) { const pp = people(); if (pp.length) { L.pick = pp[0].t; L.pickN = 0; sfx('click', { pitch: 1.2 }); G.UI.status(riding()?'lockRide':'lockNext',pp[0].t.name,riding()?'「태우기」로 불러요':'한 번 더 누르면 다음 사람'); return; } if (riding()) { G.UI.toast('가까이에 사람이 없어요'); return; } }
  if (L.aim) { L.aim = null; sfx('click', { pitch: 0.8 }); return; }
  if (L.free) { L.free = false; sfx('click', { pitch: 0.8 }); return; }
  if (L.target) { L.release(); return; } // v16.1: while locked the button reads 「해제」 and lets go
  if (c.length) { L.target = c[0].t; sfx('click', { pitch: 1.2 }); if (!Game.S().flags.tipLock) { Game.S().flags.tipLock = 1; G.UI.status('releaseAim','','한 번 더 누르면 조준이 풀려요'); } return; }
  if (G.Phys && G.Phys.held) { const P = Game.P; L.aim = { x: P.x + Math.sin(P.face) * 6, z: P.z + Math.cos(P.face) * 6 }; sfx('click', { pitch: 1.1 }); G.UI.status('aimThrow','','이동 조작으로 표시를 옮긴 뒤 던져요'); return; }
  if (!riding() && !(G.Game.P.ride)) { L.free = true; sfx('click', { pitch: 1.1 }); return; } /* v49 nothing to lock onto: he still narrows his eyes and looks closer */
  G.UI.toast('조준할 대상이 없어요'); };
L.release = function () { L.target = null; L.aim = null; L.pick = null; L.free = false; sfx('click', { pitch: 0.8 }); };
L.point = function () { if (L.aim) return { x: L.aim.x, y: Game.W().heightAt(L.aim.x, L.aim.z) + 0.2, z: L.aim.z }; if (L.target && (L.target.K ? !L.target.gone : alive(L.target))) return posOf(L.target); return null; };
// the left stick moves the landing mark while aiming (called from updatePlayer; returns true when it used the stick)
L.steer = function (mx, my, dt) { if (!L.aim) return false; const P = Game.P, CAM = Game.CAM, sp = 9 * dt; // stick is camera-relative, like walking
  const fx = -Math.sin(CAM.yaw), fz = -Math.cos(CAM.yaw), rx = Math.cos(CAM.yaw), rz = -Math.sin(CAM.yaw); if (Math.hypot(mx, my) > 0.12) { L.aim.x += (fx * -my + rx * mx) * sp; L.aim.z += (fz * -my + rz * mx) * sp; }
  let dx = L.aim.x - P.x, dz = L.aim.z - P.z, d = Math.hypot(dx, dz); const dd = Math.max(2, Math.min(14, d)); if (d > 0.01) { L.aim.x = P.x + dx / d * dd; L.aim.z = P.z + dz / d * dd; }
  P.face = Math.atan2(L.aim.x - P.x, L.aim.z - P.z); return true; };
L.update = function (dt) { const P = Game.P, CAM = Game.CAM, IN = Game.INPUT;
  if (L.aim && !(G.Phys && G.Phys.held)) L.aim = null;
  if (L.target && !(L.target.K ? !L.target.gone && L.target !== (G.Phys && G.Phys.held) : alive(L.target))) L.target = null;
  if (L.target && Math.hypot(L.target.x - P.x, L.target.z - P.z) > 34) L.target = null;
  /* 달아난 짐승은 놓아줘요: 멀어졌거나 시야에서 벗어난 채 잠시 지나면 이름도 조준도 조용히 사라져요 (물매를 돌리는 동안은 그대로) */
  if (L.target && !L.target.K && L.target.st === 'flee' && !(G.Sling && G.Sling.on)) { const d = Math.hypot(L.target.x - P.x, L.target.z - P.z); L.gone = d > 17 ? (L.gone || 0) + dt * (d > 24 ? 2 : 1) : 0; if (L.gone > 1.1) { L.target = null; L.gone = 0; } } else L.gone = 0;
  if (L.target && !L.target.K && L.target.blind && !(G.Sling && G.Sling.on) && Math.hypot(L.target.x - P.x, L.target.z - P.z) > 5) { if ((L.hid = (L.hid || 0) + dt) > 1.4) { L.target = null; L.hid = 0; } } else L.hid = 0;
  if (L.pick && (!L.pick.vis || L.pick._inCart || L.pick._board || Math.hypot(L.pick.x - P.x, L.pick.z - P.z) > 16)) L.pick = null;
  const cart = carting(); if (cart && L.pick && G.Cart.paxWhy(L.pick) !== null) L.pick = null; if (L.none && (!cart || Math.hypot(P.x - L.none.x, P.z - L.none.z) > 6)) L.none = null; const auto = cart && !L.target && !L.none ? G.Cart.cand() : null; /* v60 */
  const p = L.target ? posOf(L.target) : L.aim ? L.point() : null;
  if (p && L.target && !Game.cineOn && !G.UI.busy()) { const dx = p.x - P.x, dz = p.z - P.z; // keep it in shot: ease the camera behind Joseph toward it (unless the right stick is turning it)
    const so = (CAM.cOff || 0), sx = dx - Math.cos(CAM.yaw) * so, sz = dz + Math.sin(CAM.yaw) * so; // v16.8 over the shoulder: line up from the shoulder pivot, not the body
    if (Math.hypot(IN.cx || 0, IN.cy || 0) < 0.2 && Math.hypot(dx, dz) > 1.5) { const want = Math.atan2(-sx, -sz); let df = want - CAM.yaw; while (df > PI) df -= 2 * PI; while (df < -PI) df += 2 * PI; CAM.yaw += df * Math.min(1, dt * 3); }
    if ((P.spd || 0) < 0.5 && !P.act && !P.ride && L.target) { let df = Math.atan2(dx, dz) - P.face; while (df > PI) df -= 2 * PI; while (df < -PI) df += 2 * PI; P.face += df * Math.min(1, dt * 8); } }
  // markers
  const ring = $('lockRing'), mark = $('aimMark'), R = G.R; if (!ring) return;
  if ((L.pick || auto) && !L.target && !G.UI.busy() && !Game.cineOn) { const n = L.pick || auto; let q = R.project(n.x, (n.y || 0) + 1.25 * (n.scale || 1), n.z, G.UI.W, G.UI.H); let eg = 0; if (!q || q[0] < 26 || q[0] > G.UI.W - 26) { const dx = n.x - CAM.x, dz = n.z - CAM.z, r = dx * Math.cos(CAM.yaw) - dz * Math.sin(CAM.yaw); eg = r >= 0 ? 1 : -1; q = [eg > 0 ? G.UI.W - 34 : 34, G.UI.H * 0.42, 8]; } /* v61 화면 밖(뒤쪽까지): 그 사람이 있는 쪽 가장자리에서 화살표로 */ if (ring._eg !== eg) { ring._eg = eg; ring.classList.toggle('edgeL', eg < 0); ring.classList.toggle('edgeR', eg > 0); } if (cart && L.pick && L.turnT > 0) { L.turnT -= dt; if (Math.hypot(IN.cx || 0, IN.cy || 0) > 0.2) L.turnT = 0; else { let df = Math.atan2(-(n.x - P.x), -(n.z - P.z)) - CAM.yaw; while (df > PI) df -= 2 * PI; while (df < -PI) df += 2 * PI; if (Math.abs(df) < 0.12) L.turnT = 0; else CAM.yaw += df * Math.min(1, dt * 4); } } ring.classList.add('pax'); ring.style.opacity = L.pick ? '1' : '.92'; /* (a shade lighter until he is aimed at; at .72 it was lost on bright sand) */ if (q) { q[0] = Math.max(26, Math.min(G.UI.W - 26, q[0])); q[1] = Math.max(74, Math.min(G.UI.H - 130, q[1])); /* someone right by the wheel but out of the picture: the mark waits at the edge on his side */ ring.hidden = false; ring.style.transform = `translate(${q[0]}px,${q[1]}px) translate(-50%,-50%) scale(${Math.max(0.55, Math.min(1.1, 8 / q[2]))})`; } else ring.hidden = true; } else
  if (L.target && !G.UI.busy() && !Game.cineOn) { const q = R.project(p.x, p.y + 0.3, p.z, G.UI.W, G.UI.H); ring.style.opacity = ''; ring.classList.remove('pax'); if (q) { ring.hidden = !!(G.Sling && G.Sling.on); ring.style.transform = `translate(${q[0]}px,${q[1]}px) translate(-50%,-50%) scale(${Math.max(0.55, Math.min(1.1, 8 / q[2]))})`; } else ring.hidden = true; } else ring.hidden = true;
  if (L.aim && !G.UI.busy() && !Game.cineOn) { const q = R.project(p.x, p.y, p.z, G.UI.W, G.UI.H); if (q) { mark.hidden = false; mark.style.transform = `translate(${q[0]}px,${q[1]}px) translate(-50%,-50%) scale(${Math.max(0.5, Math.min(1.6, 10 / q[2]))}) rotateX(62deg)`; } else mark.hidden = true; } else mark.hidden = true;
  const b = $('btnLock'); if (b) { const lab = L.target || L.aim || L.free ? '해제' : L.pick || (auto && !ring._eg) ? '다음' : '조준'; if (b.dataset.l !== lab) { b.dataset.l = lab; b.setAttribute('aria-label', lab); b.querySelector('span').textContent = lab; } b.classList.toggle('on', !!(L.target || L.aim || L.pick || L.free)); } };
// the sling / bow / staff go for the locked target
if (G.Combat) { const pick0 = G.Combat.pickTarget; G.Combat.pickTarget = function () { if (L.target && !L.target.K && alive(L.target)) return L.target; return null; }; } // v16.6: no auto-target — the target (and its health bar) only when you lock on
// thrown things fly in an arc onto the target or the mark
if (G.Phys) { const th0 = G.Phys.throwIt; G.Phys.throwIt = function () { const p = L.point(), Ph = G.Phys, b = Ph.held, P = Game.P; if (!p || !b) return th0.apply(this, arguments);
    th0.apply(this, arguments); const dx = p.x - b.x, dz = p.z - b.z, D = Math.hypot(dx, dz), T = 0.35 + D / 11, GR = 18; b.vx = dx / T; b.vz = dz / T; b.vy = (p.y - b.y + 0.5 * GR * T * T) / T; P.face = Math.atan2(dx, dz); if (L.aim) L.aim = null; }; }
// a button by the left stick, the markers, and Q on the keyboard
const btn = document.createElement('button'); btn.className = 'cbtn'; btn.id = 'btnLock'; btn.innerHTML = '<span>조준</span>'; btn.setAttribute('aria-label', '조준');
btn.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); L.press(); }); const ctl = $('controls'); if (ctl) ctl.appendChild(btn);
const ring = document.createElement('div'); ring.id = 'lockRing'; ring.hidden = true; ring.innerHTML = '<i></i><i></i><i></i><i></i><b></b>'; document.body.appendChild(ring);
{ const st = document.createElement('style'); /* v60 the mark on a person to take up: larger, gold, with a dark edge, so it reads on bright sand too */ st.textContent = '#lockRing.pax{width:62px;height:62px}#lockRing.pax i{width:18px;height:18px;border-color:#ffd24a;filter:drop-shadow(0 0 2px rgba(0,0,0,1)) drop-shadow(0 0 2px rgba(0,0,0,.95)) drop-shadow(0 0 1px rgba(0,0,0,.9))}#lockRing.pax i:nth-child(1){border-left-width:4.5px;border-top-width:4.5px}#lockRing.pax i:nth-child(2){border-right-width:4.5px;border-top-width:4.5px}#lockRing.pax i:nth-child(3){border-left-width:4.5px;border-bottom-width:4.5px}#lockRing.pax i:nth-child(4){border-right-width:4.5px;border-bottom-width:4.5px}#lockRing.pax b{background:#ffd666;width:5px;height:5px;margin:-2.5px;box-shadow:0 0 3px #000}#lockRing.pax.edgeL b,#lockRing.pax.edgeR b{width:0;height:0;background:none;box-shadow:none;border:11px solid transparent;margin:-11px -5px;border-left:15px solid #ffd24a;border-right:0;filter:drop-shadow(0 0 2px #000)}#lockRing.pax.edgeL b{transform:scaleX(-1)}#lockRing.pax.edgeL i,#lockRing.pax.edgeR i{display:none}'; document.head.appendChild(st); }
const vg = document.createElement('div'); vg.id = 'aimVig'; document.body.appendChild(vg);
const mk = document.createElement('div'); mk.id = 'aimMark'; mk.hidden = true; document.body.appendChild(mk);
addEventListener('keydown', e => { if (e.code === 'KeyV' && !e.repeat && Game.mode === 'play') L.press(); });
L.reset = () => { L.target = null; L.aim = null; L.pick = null; L.none = null; };
/* v60 수레 위에서는 화면 속 사람을 짧게 눌러도 그 사람이 조준돼요 (끌면 카메라, 단추와 조작 원은 그대로) */
function personAt(x, y) { const P = Game.P, R = G.R; let b = null, bd = 1e9; for (const id in Game.ENT.npcs) { const n = Game.ENT.npcs[id]; if (!n.vis || !n.near || n.d.animal || n._inCart || n._board || Math.hypot(n.x - P.x, n.z - P.z) > 24) continue;
    const k = n.scale || 1, f = R.project(n.x, n.y || 0, n.z, G.UI.W, G.UI.H), h = R.project(n.x, (n.y || 0) + 1.7 * k, n.z, G.UI.W, G.UI.H); if (!f || !h) continue; const tall = Math.abs(f[1] - h[1]), pad = Math.max(22, tall * 0.32);
    if (y < h[1] - pad || y > f[1] + pad * 0.6) continue; const t = Math.max(0, Math.min(1, (y - h[1]) / (f[1] - h[1] || 1))), dx = Math.abs(x - (h[0] + (f[0] - h[0]) * t)); if (dx > pad) continue; const sc = dx + f[2] * 0.8; if (sc < bd) { bd = sc; b = n; } } return b; }
{ let id = null, t0 = 0, x0 = 0, y0 = 0;
  addEventListener('pointerdown', e => { id = null; if (!carting() || Game.mode !== 'play' || G.UI.busy() || Game.cineOn || !e.target || !e.target.closest || e.target.closest('button,.cbtn,.hot,#hud,#menu,.overlay,.stick')) return; id = e.pointerId; t0 = performance.now(); x0 = e.clientX; y0 = e.clientY; }, true);
  addEventListener('pointerup', e => { if (e.pointerId !== id) return; id = null; if (performance.now() - t0 > 350 || Math.hypot(e.clientX - x0, e.clientY - y0) > 14 || !carting() || G.UI.busy()) return; try { const n = personAt(e.clientX, e.clientY); if (n) L.aimAt(n); } catch (er) { } }, true); }

})(window.G);
