/* 약속의 길 — v31 시선과 몸짓 (gaze.js · motion.js의 M.gaze)
   사람은 서로를 봐요. 말하는 이를 바라보고, 지나가는 요셉을 힐끗 보고, 옆 사람과 눈을 맞추고, 먼 데를 봐요.
   고개는 허리 · 가슴 · 목이 나누어 돌아가고, 일하던 사람도 잠깐 고개를 들어요. 크게 돌릴 때는 눈을 한 번 깜박여요.
   요셉은 다가간 물건과 사람을 보고, 가만히 서 있을 때는 카메라가 보는 쪽을 봐요.
   · G.Gaze.at(npc, 대상, 초)  대상 = 'hero' | npc | [x, y, z]   · G.Gaze.attract(x, y, z, 반지름, 초)  다들 그쪽을 봐요
   끄기: ?gaze=0 */
'use strict';
(function (G) {
const Game = G.Game, M = G.Motion, B = G.HBI; if (!Game || !M || !B || /[?&]gaze=0\b/.test(location.search)) return;
const Z = G.Gaze = {}, { clamp, lerp, angDiff } = G, PI = Math.PI, R = Math.random, hyp = Math.hypot;
const BLOCK = /^(sick3|sip3|doze|pleadFamily|seekSilver|seeSilver|dreamPetition|dreamCup|dreamReceive|dreamLoad|wheatTie|nightRest|drawBasin|receiveFather|receiveSon|seized|onHisFeet|leadLeft|leadRight|ropeRise|hauler|pitStand|pitRise|pitLook|riseFromFire|cordTie|liftWheat|prostrate|bow|pray|lie|sleep|weep|kneelRest|dance|dance2|swing|thrust|shoot|sling|cast|climb|fallen|dodge|drink|stretch|flute|roll|shakeMat|smoothMat|sitHug)/;
const HANDS = /^(pet|shear|cr_|harvest|gather|plant|pick|grind|knead|weave|hammer|chop|saw|sweep|wash|water|cook|stir|write|carve|dig|hoe|milk|spin|eat|pour)/;
const get = rig => rig.gz || (rig.gz = { on: false, w: 0, yaw: 0, pit: 0, vy: 0, vp: 0, chest: 0, vc: 0, x: 0, y: 0, z: 0, next: R() * 2, bl: 0 });

// ------------------------------------------------------------------ 몸: 고개와 가슴을 대상 쪽으로
// Exact critically damped response, including NPCs updated every few frames.
function follow(z, angle, speed, target, rate, dt) {
  const d = z[angle] - target, j = z[speed] + rate * d, e = Math.exp(-rate * dt);
  z[angle] = target + (d + j * dt) * e;
  z[speed] = (z[speed] - rate * j * dt) * e;
}
M.gaze = function (rig, st, t, dt, hold) { const z = rig.gz; if (!z || !rig.world) return; const r = rig.rot, m = rig.world[B.head]; let w = 0, y = 0, p = 0;
  if (z.on && m && !st.sleep && !st.swim && !st.air && !(st.act && BLOCK.test(st.act)) && !st.hurt) { const dx = z.x - m[12], dz = z.z - m[14], d = hyp(dx, dz), a = angDiff(st.face || 0, Math.atan2(dx, dz)); if (Math.abs(a) < (z.w > 0.3 ? 2.2 : 1.9) && d > 0.15) { w = z.k === undefined ? 1 : z.k; y = clamp(a, -1.55, 1.55); p = clamp(Math.atan2(m[13] + 0.05 - z.y, Math.max(d, 0.5)), -0.65, 0.7); } }
  if (st.emo && /sad|weep|grief|shame|fear/.test(st.emo)) w *= 0.45;
  // The neck leads. When the shoulders catch up subtract their turn from the
  // head, keeping the sightline still. Hands at a workbench keep their reach.
  if (rig.cut) { z.w = z.yaw = z.pit = z.vy = z.vp = z.chest = z.vc = z.bl = z.big = 0; }
  z.w += (w - z.w) * -Math.expm1(-dt * (w > z.w ? 7 : 4.4));
  if (z.w < 0.01 && !w) { z.yaw = z.pit = z.vy = z.vp = z.chest = z.vc = z.bl = z.big = 0; return; }
  if (w > 0) {
    if (Math.abs(y - z.yaw) > 0.62 && z.bl <= 0 && !z.big) { z.bl = 0.17; z.big = 1; }
    else if (Math.abs(y - z.yaw) < 0.2) z.big = 0;
    follow(z, 'yaw', 'vy', y, 11, dt);
    follow(z, 'pit', 'vp', p, 9, dt);
    follow(z, 'chest', 'vc', y, 6.1, dt);
  }
  if (z.bl > 0) {
    z.bl = Math.max(0, z.bl - dt);
    if (rig.faceE === undefined) rig.faceE = 1 - 0.9 * Math.sin(PI * z.bl / 0.17);
  }
  const k = z.w, c = B.chest * 3, o = B.head * 3, q = B.pelvis * 3;
  const work = st.act && HANDS.test(st.act), A = Math.min(1, (st.speed || 0) / 2.2);
  const sh = work ? 0 : st.carry || st.staff || st.tool || st.pole ? 0.07 : hold ? 0.22 : 0.27 * (1 - 0.6 * A);
  const cy = clamp(z.chest * sh, -0.42, 0.42);
  r[c + 1] += cy * k; if (!hold && !work && r[c] > 0.12) r[c] -= (r[c] - 0.12) * 0.35 * k;
  const hy = clamp(z.yaw - r[q + 1] - r[c + 1], -1.12, 1.12), hx = clamp(z.pit - 0.05 - r[q] - r[c], -0.95, 0.6);
  r[o] += (hx - r[o]) * k; r[o + 1] += (hy - r[o + 1]) * k; r[o + 2] += (-hy * 0.09 - r[o + 2]) * 0.7 * k; };

// ------------------------------------------------------------------ 누가 무엇을 볼까
const LOUD = []; let SAY = null; Z.attract = (x, y, z, r, s) => { LOUD.push({ x, y, z, r, t: s || 2 }); if (LOUD.length > 4) LOUD.shift(); };
Z.at = (n, who, s) => { const z = n && n.rig && get(n.rig); if (!z) return; z.f = who; z.ft = s || 2.5; z.next = 0; };
const eyeY = n => { const d = n.d || {}; return n.rig && n.rig.world && n.rig.world[B.head] && n.d && !d.animal ? n.rig.world[B.head][13] : (n.y || 0) + (d.animal || !n.d ? 0.7 : (n.sit || d.sit ? 1.05 : 1.55) * (n.scale || 1)); };
const heroY = () => { const p = Game.P, m = p.rig && p.rig.world && p.rig.world[B.head]; return m ? m[13] : p.y + 1.55; };
function aim(z, T) { if (!T) { z.on = false; return; } const p = Game.P; if (T === 'hero') { z.x = p.x; z.y = heroY(); z.z = p.z; } else if (Array.isArray(T)) { z.x = T[0]; z.y = T[1]; z.z = T[2]; } else { if (T.vis === false) { z.on = false; return; } z.x = T.x; z.y = eyeY(T); z.z = T.z; } z.on = true; }
const speaker = () => {
  const shot=G.Cine?.on&&G.Cine.shots[G.Cine.i];
  if(shot&&shot.voiceOver)return null;
  if(shot?.n&&shot.t){
    const id=G.Shot?.byName(shot.n);
    if(id)return id==='hero'?id:Game.ENT.npcs[id];
  }
  const s = G.UI.speaker && G.UI.speaker(); if (!s) return null; const E = Game.EP(); if (s === E.hero || s === '이스라엘') return 'hero'; for (const id in Game.ENT.npcs) { const n = Game.ENT.npcs[id]; if (n.vis && n.name === s) return n; } return null; };
let spT=-1,spV=null,spShot;
const spk=now=>{
  const sh=G.Cine?.on&&G.Cine.shots[G.Cine.i];
  if(spShot!==sh||Math.abs(now-spT)>.09){spT=now;spShot=sh;spV=speaker();}
  return spV;
};
// In a reverse angle the speaker keeps looking at their scene partner.
// A camera turn is not a reason to look at another extra in the room.
function partner(n,z){
  const sh=G.Cine?.on&&G.Cine.shots[G.Cine.i];
  if(!sh?.address||!n.st?.talk&&!(n===Game.P&&sh.n===Game.EP()?.hero))return false;
  const other=sh.address==='hero'?'hero':Game.ENT.npcs[sh.address];
  if(!other||other===n)return false;
  aim(z,other);return true;
}
const pos = T => T === 'hero' ? Game.P : T;
function near(n, r, not) { let b = null, bd = r * r; for (const id in Game.ENT.npcs) { const m = Game.ENT.npcs[id]; if (m === n || m === not || !m.vis || m.sleep || m.d.animal) continue; const d = (m.x - n.x) * (m.x - n.x) + (m.z - n.z) * (m.z - n.z); if (d < bd) { bd = d; b = m; } } return b; }
const front = (n, x, z) => Math.abs(angDiff(n.face, Math.atan2(x - n.x, z - n.z)));

Z.npc = function (n, dist, dt, t) { if (!n.rig || !n.rig.rot || n.d.animal) return; const z = get(n.rig), cine = Game.cineOn, p = Game.P; if (n.sleep || (dist > 26 && !cine)) { z.on = false; z.T = null; return; }
  z.k = undefined; if (z.ft > 0) { z.ft -= dt; aim(z, z.f); return; }
  if(cine&&partner(n,z))return;
  if ((z.next -= dt) <= 0) { z.T = null; const s = spk(t);
    if (cine || (s && dist < 14)) { z.next = 0.22 + R() * 0.3; if (s === n) { if ((z.aw = (z.aw || 0) - z.next) < -4 && !n.talking) { z.aw = 0.5 + R() * 0.4; z.T = null; } else z.T = z.aw > 0 ? null : n.talking || hyp(p.x - n.x, p.z - n.z) < 9 ? 'hero' : near(n, 8); } else if (s && !n.walk) { const q = pos(s); if (hyp(q.x - n.x, q.z - n.z) < 13) z.T = s; } else if (n.talking) z.T = 'hero'; }
    else if (n.talking) { z.T = 'hero'; z.next = 0.4; }
    else { const L = LOUD.find(l => hyp(l.x - n.x, l.z - n.z) < l.r); z.next = 0.6 + R() * 0.8;
      if (L) z.T = [L.x, L.y, L.z]; else if (SAY && SAY.n !== n && SAY.n.vis && hyp(SAY.n.x - n.x, SAY.n.z - n.z) < 6.5 && (n._eve || R() < 0.6)) z.T = SAY.n;
      else if (SAY && SAY.n === n) { z.T = dist < 5 && !n._eve ? 'hero' : near(n, 5) || (dist < 8 ? 'hero' : null); }
      else { const odd = p.ride || p.spd > 5 || p.act || p.carry || (G.Chem && G.Chem.torchT > 0) || (G.Combat && G.Combat.inCombat), rng = odd ? 11 : 6.5; z.see = (z.see || 0) - z.next;
        if (dist < rng && front(n, p.x, p.z) < 1.75 && z.see <= 0) { z.T = 'hero'; z.next = (odd ? 2.4 : 1.5) + R() * 1.8; z.see = (odd ? 5 : 9) + R() * 9; }
        else { const q = R(), m = q < 0.3 ? near(n, 4.5) : null; if (m && front(n, m.x, m.z) < 1.6) { z.T = m; z.next = 1 + R() * 1.6; } else if (q > 0.72 && !n.act && !n.walk) { const a = n.face + (R() - 0.5) * 2.2; z.T = [n.x + Math.sin(a) * 30, n.y + 1.2 + R() * 3, n.z + Math.cos(a) * 30]; z.next = 1.6 + R() * 2.4; } else z.next = 1 + R() * 2.5; } } } }
  aim(z, z.T); };

Z.hero = function (st, dt, t) { const p = Game.P; if (!p.rig) return; const z = get(p.rig); z.k = undefined; if (z.ft > 0) { z.ft -= dt; aim(z, z.f); return; }
  if (p.act || p.ride && !Game.cineOn || p.atk || p.sleeping || p.climb) { z.on = false; return; }
  // Watch the shoulder as the animal settles, even if someone walks past.
  if(p.farewell){
    p.farewell.t-=dt;
    if(p.farewell.t<=0||p.spd>.35||p.act||p.emote||p.ride||Game.cineOn)p.farewell=null;
  }
  const friend=p.magnet?.a.penFriend||(p.emote?.k==='pet'&&p.petTarget)||p.farewell?.a;
  if(!Game.cineOn&&friend?.pen){
    const m=friend.rig?.world?.[1],hand=p.emote?.brush;
    const w=hand?.x!=null ? .762 : 0;
    z.x=lerp(m?.[12]??friend.x,hand?.x??friend.x,w);
    z.z=lerp(m?.[14]??friend.z,hand?.z??friend.z,w);
    z.y=(hand?.y??m?.[13]??friend.y)-.058;
    z.on=true;z.k=1;
    return;
  }
  if(Game.cineOn&&partner(p,z))return;
  const s = spk(t); if (s && s !== 'hero') { aim(z, s); return; } if (s === 'hero' || (Game.cineOn && !s)) { const n = Game.dlgNpc && Game.dlgNpc.talking ? Game.dlgNpc : s ? near(p, 9) : null; if (n) { aim(z, n); return; } z.on = false; return; }
  if (Game.cineOn) { z.on = false; return; }
  const lock = G.Lock && G.Lock.target, c = lock || p.gazeC;
  if (c && c.x !== undefined) {
    const d = hyp(c.x - p.x, c.z - p.z);
    if (d > 0.4 && d < 9) {
      const n = c.npc && c.npc.rig ? c.npc : typeof c.npc === 'string' ? Game.ENT.npcs[c.npc] : c.rig ? c : c.id && Game.ENT.npcs[c.id];
      z.x = c.x; z.z = c.z;
      if (n) z.y = eyeY(n);
      else if (c.yAbs !== undefined) z.y = c.yAbs;
      else if (lock) z.y = c.y ?? p.y + 0.7;
      else {
        // Context heights are relative to the floor, just like the prompt in ui.js.
        const ep = Game.EP(), floor = ep.floor && ep.floor(c.x, c.z, Game.S());
        z.y = (floor ?? Game.W().heightAt(c.x, c.z)) + (c.y ?? 0.7);
      }
      z.on = true; z.k = 0.9; return;
    }
  }
  if ((z.next -= dt) <= 0) { z.next = 0.35; const l = LOUD.find(l => hyp(l.x - p.x, l.z - p.z) < l.r); z.T = l ? [l.x, l.y, l.z] : null; if (!z.T && SAY && SAY.n.vis && hyp(SAY.n.x - p.x, SAY.n.z - p.z) < 8) z.T = SAY.n; if (!z.T) { const n = near(p, 3.6); if (n && Math.abs(angDiff(p.face, Math.atan2(n.x - p.x, n.z - p.z))) < 1.4 && (z.pas = (z.pas || 0) - 0.35) <= 0) { z.T = n; z.next = 1.3; if (R() < 0.35) z.pas = 5 + R() * 5; } } }
  if (z.T) { aim(z, z.T); return; }
  const C = Game.CAM; if (C && C.yaw !== undefined) { const a = C.yaw + PI, q = Math.abs(angDiff(p.face, a)); if (q < 1.35) { z.x = p.x + Math.sin(a) * 20; z.z = p.z + Math.cos(a) * 20; z.y = heroY() - Math.sin(clamp((C.pitch || 0.3) - 0.28, -0.5, 0.5)) * 14; z.on = true; z.k = p.spd > 0.4 ? 0.45 : 0.85; return; } } z.on = false; };

if (G.Life && G.Life.bubble) { const b0 = G.Life.bubble; G.Life.bubble = function (w, t, d) { const n = typeof w === 'string' ? Game.ENT.npcs[w] : w; if (n && n.rig && n.d && n.x !== undefined && !n.d.animal) SAY = { n, t: d || 2.6 }; return b0.apply(this, arguments); }; }
Z.tick = dt => { if (SAY && (SAY.t -= dt) <= 0) SAY = null; for (let i = LOUD.length - 1; i >= 0; i--) if ((LOUD[i].t -= dt) <= 0) LOUD.splice(i, 1); };

// ------------------------------------------------------------------ 말할 때의 손짓을 더해요 (motion.js의 GEST 뒤에 붙어요)
const add = (rig, b, x, y, z, w) => { const o = b * 3; rig.rot[o] += (x || 0) * w; rig.rot[o + 1] += (y || 0) * w; rig.rot[o + 2] += (z || 0) * w; };
if (M.GEST && !G.Human) M.GEST.push(
  (r, e, t) => { const k = Math.floor((t * 1.6) % 3) * 0.12, h = Math.max(0, Math.sin(t * 10)); add(r, B.uArmL, -0.75, 0, 0.12, e); add(r, B.fArmL, -1.35, 0.5, 0, e); add(r, B.uArmR, -0.8, 0, -0.15 + k, e); add(r, B.fArmR, -1.25 - h * 0.12, -0.75, 0, e); add(r, B.head, 0.14, 0, 0, e); },   // 손가락으로 하나, 둘, 셋
  (r, e, t) => { const k = Math.pow(Math.max(0, Math.sin(t * 3.4)), 3); add(r, B.uArmL, -0.7, 0, 0.1, e); add(r, B.fArmL, -1.1, 0.55, 0, e); add(r, B.uArmR, -0.95 + k * 0.35, 0, 0, e); add(r, B.fArmR, -1.2 + k * 0.4, -0.35, 0, e); add(r, B.chest, 0.05 * k, 0, 0, e); },   // 손바닥을 치며 힘주어
  (r, e, t) => { const s = Math.sin(t * 1.3); add(r, B.uArmL, -0.45, 0, 0.75 + s * 0.08, e); add(r, B.uArmR, -0.45, 0, -0.75 - s * 0.08, e); add(r, B.fArmL, -0.7, 0, 0, e); add(r, B.fArmR, -0.7, 0, 0, e); add(r, B.chest, -0.08, 0, 0, e); add(r, B.head, -0.05, 0, 0, e); },   // 두 팔을 벌려
  (r, e, t) => { add(r, B.uArmR, -0.95, 0, 0.42, e); add(r, B.fArmR, -2.0, -0.25, 0, e); add(r, B.uArmL, -0.35, 0, 0.35, e); add(r, B.fArmL, -1.5, 0.9, 0, e); add(r, B.head, 0.1, 0.12, 0.08, e); },   // 턱을 만지며 생각
  (r, e, t) => { const k = Math.max(0, Math.sin(t * 5)); add(r, B.uArmR, -1.1, 0, -0.15, e); add(r, B.fArmR, -0.5 - k * 0.6, 0, 0, e); add(r, B.chest, 0, -0.08, 0, e); add(r, B.head, -0.04, 0.05, -0.06, e); },   // 이리 와 보라고
  (r, e, t) => { add(r, B.uArmR, -0.55, 0, -0.18, e); add(r, B.fArmR, -1.0, 0, 0, e); add(r, B.chest, 0.05, Math.sin(t * 0.9) * 0.05, 0, e); }, /* v49 */   // 두 손을 모아
  (r, e, t) => { const k = Math.sin(t * 5.5); add(r, B.uArmR, -0.8, 0, -0.3 + k * 0.22, e); add(r, B.fArmR, -1.0, k * 0.3, 0, e); add(r, B.head, 0, k * 0.1, 0, e); },   // 아니라고 손을 저으며
  (r, e, t) => { add(r, B.pelvis, 0, 0.1, 0.05, e); add(r, B.uArmL, 0.15, 0, 0.5, e); add(r, B.fArmL, -1.45, 0.9, 0, e); add(r, B.uArmR, -0.6, 0, -0.2, e); add(r, B.fArmR, -0.9 + Math.sin(t * 4.4) * 0.2, 0, 0, e); });   // 한 손은 허리에
})(window.G);
