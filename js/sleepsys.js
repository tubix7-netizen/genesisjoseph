/* 약속의 길 — v18.67 잠자는 방법 (sleepsys.js · pace.js 다음)
   · 아무 데서나 눕고 자는 것은 없어요(「동작 → 눕기」는 쉬기만 해요).
   · 잠은 세 곳에서만 자요.
     - 모닥불 곁: 날씨가 좋을 때만. 불가에 앉아 「불가에서 자기」(낮에는 「불가에서 눈 붙이기」)
     - 텐트 · 장막: 어느 날씨에나. 궂은 날(비 · 폭풍 · 모래바람 · 추운 밤 · 무더운 밤)에는 텐트(또는 집)에서만 잘 수 있어요.
     - 집 안 침대: 언제나.
   · 잠들면 요셉이 눕고, 카메라가 하늘을 올려다보며 밤이 흘러가요(별이 돌고, 달이 지고, 동이 터요). 화면을 누르면 넘어가요.
   API: G.Sleep.go(kind 'fire' | 'tent' | 'bed', after) · G.Sleep.bad() → 궂은 까닭 | '' · G.Sleep.sky(text, done) */
'use strict';
(function (G) {
const Game = G.Game; if (!Game) return;
const S = () => Game.S(), P = () => Game.P, pop = (t, s, i) => (G.UI.pop || G.UI.toast)(t, s, i);
const Sl = G.Sleep = {};
const night = () => { const h = S().time % 24; return h >= 18.5 || h < 4.5 || S().time >= 24 /* v62c before the morning it is still night: he sleeps on until it is light (a nap ended a minute before six, and the night counted as sleepless) */ || !!(G.storyNight && G.storyNight(S())); }; /* v18.78 (a story night — the first night on the road — counts from dusk) */
Sl.bad = function () { const s = S(), Wx = G.Weather, C = G.Climate || {}, Sv = G.Surv; const k = Wx && Wx.kind ? Wx.kind(s) : 'clear';
  if (k === 'rain' || k === 'storm' || (Wx && Wx.rainy && Wx.rainy())) return '비가 와요';
  if (k === 'dust') return '모래바람이 불어요';
  if (C.cold || (night() && Sv && Sv.cold - Sv.heat > 14)) return '밤바람이 너무 차요';
  if ((C.heat || 0) > 55) return '밤이 너무 무더워요';
  return ''; };
/* his own bed in his house: he lies on it, head on the headrest, and not on the floor where he stood (62d) */
let bedOn = null;
Sl.bedIn = function () { const p = P(), h = S().flags.inHouse, H = G.Homes; if (bedOn || !h || h.t !== 'mine' || !H || !H.point) return; const [x, z] = H.point(h, -2.5, 1.95), [hx, hz] = H.point(h, -2.5, 2.7); if (Math.hypot(x - p.x, z - p.z) > 4) return;
  bedOn = { x: p.x, y: p.y, z: p.z, f: p.face, top: p.y + 0.56 }; p.x = x; p.z = z; p.face = Math.atan2(x - hx, z - hz); p.y = p.airTop = bedOn.top; Sl.bedded = true; if (p.rig) p.rig.cut = 1; };
Sl.bedOut = function () { const b = bedOn, p = P(); if (!b) return; bedOn = null; Sl.bedded = false; p.x = b.x; p.z = b.z; p.y = p.airTop = b.y; p.vy = 0; p.face = b.f; if (p.rig) p.rig.cut = 1; };
/* the sky while he sleeps: from where he lies, up into the night; the hours run on to the morning */
Sl.sky = function (text, done) { const s = S(), p = P(), W = Game.W(); if (!s || !W || !G.Cine) { Sl.bedOut(); done && done(); return; } const y = bedOn ? bedOn.top : W.heightAt(p.x, p.z), f = p.face, t0 = s.time;
  const t1 = t0 < 18 && t0 >= 4.5 ? t0 + 3 : Math.min(29.3, t0 < 4.5 ? t0 + 24 : Math.max(t0, 29.3)); /* (a nap by day: three hours; a night: on to just before dawn) */
  p.emote = { k: 'lie', t: 0, dur: 0 };
  /* under a roof or a tree the lens looked into the boards: then the sky is taken from the nearest open ground, looking away from the house */
  const open = (x, z) => !(W.roofAt && W.roofAt(x, z, y)) && !(W.coverAt && W.coverAt(x, z, y)) && !(W.inBuilding && W.inBuilding(x, z, 0.9)) && ![1, 5, 9].some(k => G.Cine.canopyAt && G.Cine.canopyAt(x - Math.sin(f) * k * 0.4, y + k, z - Math.cos(f) * k * 0.4));
  let ox = p.x, oz = p.z, a = f; if (!open(ox, oz)) { let ok = false; for (let d = 3; d <= 18 && !ok; d += 1.5) for (let i = 0; i < 12 && !ok; i++) { const b = f + Math.PI + (i % 2 ? -1 : 1) * Math.ceil(i / 2) * Math.PI / 6, x = p.x + Math.sin(b) * d, z = p.z + Math.cos(b) * d; if (open(x, z) && open(x + Math.sin(b) * 4, z + Math.cos(b) * 4)) { ok = true; ox = x; oz = z; a = b + Math.PI; } } }
  const gy = W.heightAt(ox, oz), lx = ox - Math.sin(a) * 6, lz = oz - Math.cos(a) * 6, shots = [];
  /* first he lies there, seen from his side: face and chest in the picture */
  for (const s1 of [1, -1]) { const hd = k => { const w = p.rig && p.rig.world, h = w && w[G.HBI.head], c = w && w[0], q = h && c ? [c[12] + (h[12] - c[12]) * k, h[13], c[14] + (h[14] - c[14]) * k] : [p.x, y + 0.3, p.z]; return q; },
      cam = t => { if (bedOn) p.y = p.airTop = bedOn.top; const q = hd(0.6), e = 1 - Math.min(1, t / 2.6) * 0.1; return [q[0] + Math.cos(f) * 1.9 * s1 * e, y + 1.5 * e, q[2] - Math.sin(f) * 1.9 * s1 * e]; };
    if (!G.Cine.clearAt || !G.Cine.clearAt([p.x + Math.cos(f) * 2 * s1, y + 1.5, p.z - Math.sin(f) * 2 * s1], [p.x, y + 0.45, p.z])) continue; shots.push({ fn: () => { if (p.rig) p.rig.cut = 1; }, cam, look: () => { const q = hd(0.6); return [q[0], q[1] - 0.02, q[2]]; }, dur: 2.9, fadeIn: 0.7, fov: 0.85, keepFrame: true, still: true }); break; }

  /* whoever walks with him sleeps beside the bed: both in one quiet picture, from the foot of it */
  const by = bedOn && G.Together && G.Together.who().map(id => Game.npc(id)).filter(Boolean)[0];
  if (by) { const mx = (p.x + by.x) / 2, mz = (p.z + by.z) / 2, at = k => [mx + Math.sin(f) * k, y + 1.55, mz + Math.cos(f) * k]; let k = 3.1; while (k > 1.8 && G.Cine.clearAt && !G.Cine.clearAt(at(k), [mx, y + 0.3, mz])) k -= 0.3;
    shots.unshift({ cam: () => { if (bedOn) p.y = p.airTop = bedOn.top; return at(k); }, look: [mx - Math.sin(f) * 0.5, y - 0.15, mz - Math.cos(f) * 0.5], dur: 4.2, fadeIn: 0.7, fov: 1.1, keepFrame: true, still: true }); }
  G.Cine.play([...shots, { cam: [ox + Math.sin(a) * 1.1, gy + 0.9, oz + Math.cos(a) * 1.1], cam2: [ox + Math.sin(a) * 1.0, gy + 1.1, oz + Math.cos(a) * 1.0], look: [lx, gy + 14, lz], look2: [lx, gy + 18, lz], dur: 7, fov: 1.15, t: text || '요셉은 하늘을 올려다보다 스르르 잠이 들었습니다.',
    each: tt => { s.time = t0 + (t1 - t0) * Math.min(1, tt / 6.5); }, fadeOut: 1.2 }], () => { s.time = Math.max(s.time, t1); if (p.emote && p.emote.k === 'lie') p.emote = null; Sl.bedOut(); done && done(); }, { cut: true }); };
Sl.go = function (kind, after) { const s = S(); if (!s) return;
  if (kind === 'fire') { const b = Sl.bad(); if (b) { G.UI.toast(`${b} · 이런 날은 텐트(장막)나 집에서만 잘 수 있어요`, true); after && after(false); return; } }
  if (!night()) { if (G.Rest && G.Rest.napAsk) G.Rest.napAsk(kind === 'fire' ? 'fire' : kind, ok => after && after(ok)); return; }
  const j = G.Rest && G.Rest.judge ? G.Rest.judge() : null; if (kind !== 'fire' && kind !== 'bed' && kind !== 'tent' && j && j.block) { G.UI.toast(j.block, true); return; }
  const T = { fire: '모닥불이 사위어 가고, 요셉은 별을 올려다보다 스르르 잠이 들었습니다.', tent: '장막 천 너머로 바람 소리를 들으며, 요셉은 잠이 들었습니다.', bed: '요셉은 자리에 누워 하루를 되새기다 잠이 들었습니다.' }[kind];
  Sl.sky(T, () => { Game.sleep(); setTimeout(() => after && after(true), 1600); }); };
/* naps happen in the same places only: the nap's own place check (rest.js treats 'fire' like the open air, and refuses it in foul weather) */
})(window.G);
