/* 약속의 길 — 겨누기 (v42)
   물매와 활은 이제 막대 맞추기가 아니라 숨으로 겨눠요. 「쏘기」를 누르고 있으면 요셉이 물매를 돌리거나 시위를 당기고, 짐승 둘레에
   엷은 고리가 떠요. 가만히 있으면 숨이 가라앉으면서 고리가 몸에 붙고, 걷거나 오래 끌면 다시 흔들려요. 손을 떼면 날아가요.
   · 고리가 좁을수록, 가까울수록, 짐승이 아직 모르고 있을수록 잘 맞아요. 맞았는지는 글자가 아니라 짐승의 몸이 말해요.
   · 「집중」을 켜 두면 시간이 느려지고 숨이 빨리 가라앉아요. 단추에서 아래로 끌어 놓으면 취소. 자판: F 를 누르고 있기. */
'use strict';
(function (G) {
const Game = G.Game, $ = id => document.getElementById(id), sfx = (n, o) => G.Audio && G.Audio.sfx(n, o);
const SL = G.Sling = { on: null };
const free = () => !(G.Phys && G.Phys.held) && !(G.Cart && G.Cart.bCtx && G.Cart.bCtx()) && !(G.Homes && G.Homes.lockCtx && G.Homes.lockCtx()) && !Game.P.downed && !Game.P.climb; /* v18.34 B shows 「내리기」/「문단속」, or a held jar is thrown: then the sling leaves the press alone */
const kind = () => { const S = Game.S(), h = S && S.hero; if (!h || h.mode !== 'ranged' || !h.ranged) return null; const k = G.Combat.armedK ? G.Combat.armedK() : h.ranged, g = G.Combat.GEAR[k]; return g && g.kind === 'ranged' && free() ? k : null; };
const isSling = () => !!kind(), clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const target = () => { const t = G.Lock && G.Lock.target; return t && !t.K && t.st !== 'dead' && t.st !== 'gone' ? t : null; };
const RANGE = () => { const g = G.Combat.GEAR[kind() || 'sling'], h = Game.S().hero; return g.range + (h.sk ? h.sk.aim * 2 : 0); };
const ring = document.createElement('div'); ring.id = 'aimRing'; ring.hidden = true; document.body.appendChild(ring);
{ const c = document.createElement('style'); c.textContent = `#aimRing{position:fixed;left:0;top:0;z-index:6;pointer-events:none;border-radius:50%;border:1.6px solid rgba(255,240,206,.9);box-shadow:0 0 10px rgba(255,226,160,.35),inset 0 0 14px rgba(255,226,160,.16)}#aimRing.cancel{border-color:rgba(255,150,130,.7);border-style:dashed}body.cine #aimRing,body.busy #aimRing{visibility:hidden}`; document.head.appendChild(c); }
const stop = () => { SL.on = null; ring.hidden = true; ring.classList.remove('cancel'); Game.P.emote = null; if (G.Focus && G.Focus.off) G.Focus.off(); };
SL.start = function () { if (SL.on || G.UI.busy() || Game.cineOn || Game.P.atk || Game.P.knock) return; const k = kind(), g = k && G.Combat.GEAR[k]; if (!g) return;
  if (!target() && G.Lock && !G.Lock.aim) { const n = G.Lock.nearest && G.Lock.nearest(); if (n) G.Lock.target = n; } /* v42 no need to press 「조준」 first: he picks out the animal in view */
  const t = target(); if (!t) { G.UI.toast('겨눌 짐승이 보이지 않아요'); return; }
  if (!(g.ammo === 'stone' && G.Stones ? G.Stones.has() : Game.have(g.ammo))) { G.UI.toast(g.ammo === 'stone' ? '물매에 쓸 돌이 없어요 (돌무더기에서 주워요)' : '화살이 없어요 (제작에서 만들어요)'); return; }
  const P = Game.P, focus = G.Focus ? G.Focus.aimOn() : false; if (G.Acts) G.Acts.stop();
  SL.on = { k, bow: g.ammo === 'arrow', t: 0, r: 1, focus, ph: Math.random() * 6 }; P.emote = { k: SL.on.bow ? 'shoot' : 'sling', t: 0, dur: SL.on.bow ? 1 : 0 }; P.face = Math.atan2(t.x - P.x, t.z - P.z); if (SL.on.bow) sfx('rope', { vol: 0.35, pitch: 0.8 }); };
/* how wide the aim still is: 1 = just begun, about 0.2 = breath held, body still. Closer is easier; an animal that runs is harder. */
SL.spread = function (s, t) { const P = Game.P, d = Math.hypot(t.x - P.x, t.z - P.z), run = clamp((t.speed || 0) / 9, 0, 1); return clamp(s.r * (0.62 + 0.62 * d / RANGE()) + run * 0.32, 0.06, 1.3); };
SL.release = function () { const s = SL.on; if (!s) return; if (!s.bow && s.t < 0.6) { s.let = 1; return; } /* v51 even a tap is a whole throw: set, once round, loose */ const t = target(); stop(); SL.last = s; if (!t) return; const P = Game.P, far = Math.hypot(t.x - P.x, t.z - P.z) > RANGE();
  const w = SL.spread(s, t), off = Math.abs(Math.random() + Math.random() + Math.random() - 1.5) * 1.45 * w, unaware = (t.alert || 0) < 0.35 && t.st !== 'chase' ? 1.5 : 1; /* v42 a beast that never saw him coming */
  const o = far ? { mul: 1, crit: false, miss: true, short: true, head: false } : off < 0.1 ? { mul: 2.6 * unaware, crit: true, miss: false, short: false, head: true } : off < 0.3 ? { mul: unaware, crit: false, miss: false, short: false, head: false } : off < 0.42 ? { mul: 0.5, crit: false, miss: false, short: false, head: false } : { mul: 1, crit: false, miss: true, short: false, head: false };
  const was = P.atk; G.Combat.attack(); if (P.atk && P.atk !== was) { Object.assign(P.atk, o); P.atk.t = P.atk.dur * (s.bow ? 0.5 : 0.2); /* the arm is already back */ if (G.Stalk) G.Stalk.loosed(t, d2(t), far); } };
const d2 = t => Math.hypot(t.x - Game.P.x, t.z - Game.P.z);
SL.update = function (dt) { const s = SL.on; if (!s) return; const t = target(), P = Game.P;
  if (!t || G.UI.busy() || Game.cineOn || kind() !== s.k) { stop(); return; }
  s.t += dt; if (s.let && s.t >= 0.6) { SL.release(); return; } P.face = Math.atan2(t.x - P.x, t.z - P.z); if (P.emote) P.emote.t = s.bow ? Math.min(0.49, s.t * 0.7) : s.t;
  const h = Game.S().hero, sk = h.sk ? h.sk.aim : 0, tired = Math.max(0, s.t - 5 - sk) * 0.09, goal = clamp((s.focus ? 0.1 : 0.2 - sk * 0.012) + clamp((P.spd || 0) / 4, 0, 1) * 0.6 + (P.crouch ? -0.03 : 0) + tired + Math.sin(s.ph + s.t * 2.2) * 0.045 * (s.focus ? 0.4 : 1), 0.06, 1);
  s.r += (goal - s.r) * (1 - Math.exp(-dt * (goal > s.r ? 4 : s.focus ? 3.4 : 1.7 + sk * 0.12)));
  const cy = (t.y || 0) + (t.fy || 0) + (t.d && t.d.big ? 0.95 : t.sp === 'hare' || t.sp === 'partridge' ? 0.3 : 0.75), q = G.R.project(t.x, cy, t.z, G.UI.W, G.UI.H); if (!q) { ring.hidden = true; return; }
  const w = SL.spread(s, t), wr = (t.d && t.d.big ? 0.75 : 0.34) + w * 1.25, R = clamp(G.UI.H * 0.5 / Math.tan((Game.CAM.fov || 0.9) / 2) * wr / Math.max(1, q[2]), 13, G.UI.W * 0.42), far = d2(t) > RANGE();
  ring.hidden = false; ring.style.width = ring.style.height = (R * 2).toFixed(1) + 'px'; ring.style.transform = `translate(${(q[0] - R).toFixed(1)}px,${(q[1] - R).toFixed(1)}px)`; ring.style.opacity = far ? 0.22 : clamp(1.02 - w * 0.6, 0.35, 0.95).toFixed(2); };
// take over the attack button and F while the sling is the weapon
const btn = $('btnAtk');
btn.addEventListener('pointerdown', e => { if (!isSling()) return; e.preventDefault(); e.stopImmediatePropagation(); y0 = e.clientY; cancelling = false; try { btn.setPointerCapture(e.pointerId); } catch (x) { } SL.start(); if (SL.on) guide(true, 0); }, true);
/* v18.23 a guide under 「쏘기」 while the sling spins: ⌄⌄ arrows and a ✕ circle that fills as the finger slides down, red when letting go will cancel */
const gd = document.createElement('div'); gd.id = 'slingCancel'; gd.hidden = true; gd.innerHTML = '<i>⌄</i><i>⌄</i><b><em></em>✕</b><span>아래로 끌면 취소</span>'; document.body.appendChild(gd);
const gcss = document.createElement('style'); gcss.textContent = `#slingCancel{position:fixed;z-index:8;display:flex;flex-direction:column;align-items:center;gap:0;pointer-events:none;transform:translateX(-50%)}
#slingCancel i{font-style:normal;font-size:16px;line-height:10px;color:#fff;opacity:.55;animation:slcA 1s infinite}#slingCancel i:nth-child(2){animation-delay:.15s}
#slingCancel b{position:relative;width:38px;height:38px;margin-top:4px;border-radius:50%;display:grid;place-items:center;font-size:16px;color:#fff;background:rgba(9,16,34,.8);border:2px solid rgba(255,255,255,.5);overflow:hidden}
#slingCancel b em{position:absolute;left:0;right:0;bottom:0;height:var(--p,0%);background:rgba(255,110,90,.55)}#slingCancel.on b{border-color:#ff7a6a;background:#a03a2a;box-shadow:0 0 14px #ff6a5a;animation:slcP .5s infinite alternate}
#slingCancel span{margin-top:3px;font-size:10.5px;font-weight:700;color:#fff;text-shadow:0 1px 3px #000;white-space:nowrap}@keyframes slcA{0%,100%{transform:translateY(0);opacity:.3}50%{transform:translateY(4px);opacity:.9}}@keyframes slcP{to{transform:scale(1.12)}}`; document.head.appendChild(gcss);
setInterval(() => { if (!SL.on && !gd.hidden) gd.hidden = true; }, 200); // (the sling may stop by itself: target lost, a menu opened)
function guide(on, k) { if (!on) { gd.hidden = true; return; } const r = btn.getBoundingClientRect(); gd.style.left = (r.left + r.width / 2) + 'px'; gd.style.top = (r.bottom + 4) + 'px'; gd.hidden = false;
  gd.style.setProperty('--p', Math.round(Math.min(1, Math.max(0, k)) * 100) + '%'); gd.querySelector('b em').style.height = Math.round(Math.min(1, Math.max(0, k)) * 100) + '%'; gd.classList.toggle('on', k >= 1); gd.querySelector('span').textContent = k >= 1 ? '놓으면 취소' : '아래로 끌면 취소'; }
/* v18.12j slide the finger down off 「쏘기」 while holding and let go there = cancel (no stone is spent, nothing is shot) */
let y0 = 0, cancelling = false;
SL.cancel = function () { if (!SL.on) return; cancelling = false; stop(); }; /* he lowers his arm; nothing is said */
const mark = e => { if (!SL.on) return; guide(true, (e.clientY - y0) / 48); cancelling = e.clientY - y0 > 48; ring.classList.toggle('cancel', cancelling); };
btn.addEventListener('pointermove', mark, true);
const up = e => { if (SL.on) { e.preventDefault(); if (e.clientY !== undefined && e.type !== 'pointercancel') mark(e); if (cancelling || e.type === 'pointercancel') SL.cancel(); else SL.release(); } guide(false); };
btn.addEventListener('pointerup', up, true); btn.addEventListener('pointercancel', up, true); /* (no pointerleave: the finger is captured, so sliding down off the button no longer shoots early) */
addEventListener('keydown', e => { if (e.code === 'KeyF' && isSling() && Game.mode === 'play') { e.stopImmediatePropagation(); if (!e.repeat) SL.start(); } }, true);
addEventListener('keyup', e => { if (e.code === 'KeyF' && SL.on) SL.release(); }, true);
})(window.G);
