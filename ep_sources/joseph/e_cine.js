
// ------------------------------------------------------------------ POSES for this episode (player & NPCs)
const MP = GG.Motion.POSES, B = GG.HBI;
const sst = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const bset = (rig, b, x, y, z) => rig.set(b, x, y || 0, z || 0);
function addPose(name, up, fn, holdIK) { MP[name] = fn; fn.up = !!up; if (holdIK && GG.Motion.HOLD_IK_OFF) GG.Motion.HOLD_IK_OFF.add(name); }
addPose('bound', true, (rig, p, t) => { // wrists tied in front, head low (the rope / the fetters)
  bset(rig, B.uArmL, -0.45, 0, -0.36); bset(rig, B.uArmR, -0.45, 0, 0.36); bset(rig, B.fArmL, -1.0, 0.35); bset(rig, B.fArmR, -1.0, -0.35);
  bset(rig, B.chest, 0.14); bset(rig, B.head, 0.3 + Math.sin(t * 0.7) * 0.03); rig.faceE = 0.55; });
addPose('fallen', false, (rig, p, t) => { // thrown down: on the back, knees drawn up, an arm over the face
  rig.off[1] = -0.74; bset(rig, B.pelvis, -Math.PI / 2 + 0.05); bset(rig, B.chest, 0.28 + Math.sin(t * 1.6) * 0.02); bset(rig, B.head, 0.3, 0.25, 0);
  bset(rig, B.uArmR, -2.2, 0, 0.5); bset(rig, B.fArmR, -2.2); bset(rig, B.uArmL, -0.3, 0, -0.2); bset(rig, B.fArmL, -0.5);
  bset(rig, B.thighL, -0.4, 0, -0.32); bset(rig, B.shinL, 0.7); bset(rig, B.thighR, -0.3, 0, -0.38); bset(rig, B.shinR, 0.55); rig.faceE = 0.2; }, true); // v13: knees together and fallen to one side, not drawn up
addPose('reach', true, (rig, p, t) => { const s = Math.sin(t * 3) * 0.08; // reaching up the wall
  bset(rig, B.uArmL, -2.95 + s, 0, -0.12); bset(rig, B.uArmR, -2.9 - s, 0, 0.12); bset(rig, B.fArmL, -0.15); bset(rig, B.fArmR, -0.15); bset(rig, B.chest, -0.18); bset(rig, B.head, -0.5); });
addPose('mourn', false, (rig, p, t) => { const sob = Math.sin(t * 5.2) * 0.045 * (0.6 + 0.4 * Math.sin(t * 1.1)); // on the knees, hands on the head
  rig.off[1] = -0.66; bset(rig, B.thighL, -1.42, 0, 0.1); bset(rig, B.thighR, -1.42, 0, -0.1); bset(rig, B.shinL, 2.85); bset(rig, B.shinR, 2.85);
  bset(rig, B.pelvis, 0.18); bset(rig, B.chest, 0.42 + sob); bset(rig, B.head, 0.38); bset(rig, B.uArmL, -0.95, 0, -0.42 + sob); bset(rig, B.uArmR, -0.95, 0, 0.42 - sob); bset(rig, B.fArmL, -2.3, 0.25); bset(rig, B.fArmR, -2.3, -0.25); rig.faceE = 0.1; }, true); // v12: hands over the face, elbows in (it used to throw the arms over the head)
addPose('tearClothes', false, (rig, p, t) => { const rip = sst(0.25, 0.42, p) * (1 - sst(0.8, 1, p)); // rend the garment at the neck
  rig.off[1] = -0.36; bset(rig, B.thighL, -1.1, 0, 0.12); bset(rig, B.shinL, 1.6); bset(rig, B.thighR, 0.05, 0, -0.08); bset(rig, B.shinR, 1.2);
  bset(rig, B.chest, 0.2 + 0.15 * rip); bset(rig, B.head, -0.25 + 0.4 * rip); bset(rig, B.uArmL, -1.35, 0, -0.35 + 0.75 * rip); bset(rig, B.uArmR, -1.35, 0, 0.35 - 0.75 * rip);
  bset(rig, B.fArmL, -1.5 + 0.6 * rip); bset(rig, B.fArmR, -1.5 + 0.6 * rip); rig.faceE = 0.2; }, true);
addPose('beg', false, (rig, p, t) => { const s = Math.sin(t * 2.2) * 0.07; // kneeling, hands held out
  rig.off[1] = -0.62; bset(rig, B.thighL, -1.3, 0, 0.12); bset(rig, B.thighR, -1.3, 0, -0.12); bset(rig, B.shinL, 2.6); bset(rig, B.shinR, 2.6);
  bset(rig, B.chest, 0.12 + s * 0.5); bset(rig, B.head, -0.22); bset(rig, B.uArmL, -1.45 + s, 0, -0.12); bset(rig, B.uArmR, -1.45 - s, 0, 0.12); bset(rig, B.fArmL, -0.45); bset(rig, B.fArmR, -0.45); rig.faceE = 0.4; }, true);
addPose('grabCloth', true, (rig, p, t) => { bset(rig, B.uArmR, -1.55, 0, 0.12); bset(rig, B.fArmR, -0.35); bset(rig, B.uArmL, -1.2, 0, -0.1); bset(rig, B.fArmL, -0.7); bset(rig, B.chest, 0.2); bset(rig, B.head, -0.05); });
addPose('present', true, (rig, p, t) => { bset(rig, B.uArmL, -1.2, 0, -0.28); bset(rig, B.uArmR, -1.2, 0, 0.28); bset(rig, B.fArmL, -0.65, 0.2); bset(rig, B.fArmR, -0.65, -0.2); bset(rig, B.chest, 0.18); bset(rig, B.head, 0.22); });
addPose('charioteer', false, (rig, p, t) => { const b = Math.sin(t * 9) * 0.015; // standing in the chariot, reins in the hands
  rig.off[1] = -0.07 + b; bset(rig, B.thighL, -0.28, 0, 0.1); bset(rig, B.shinL, 0.45); bset(rig, B.thighR, -0.12, 0, -0.1); bset(rig, B.shinR, 0.3);
  bset(rig, B.chest, 0.16); bset(rig, B.head, -0.05); bset(rig, B.uArmL, -0.85, 0, -0.18); bset(rig, B.uArmR, -0.85, 0, 0.18); bset(rig, B.fArmL, -0.95); bset(rig, B.fArmR, -0.95); }, true);
addPose('shave', true, (rig, p, t) => { const s = Math.sin(t * 6) * 0.15; bset(rig, B.uArmR, -0.6, 0, 0.42); bset(rig, B.fArmR, -2.3 + s, -0.3); bset(rig, B.uArmL, -0.4, 0, -0.3); bset(rig, B.fArmL, -1.2); bset(rig, B.head, -0.15, 0.2, 0); });
addPose('scratchWall', true, (rig, p, t) => { const s = Math.sin(t * 7) * 0.18; bset(rig, B.uArmR, -1.75, 0, 0.1); bset(rig, B.fArmR, -0.35 + s); bset(rig, B.uArmL, -0.3, 0, -0.1); bset(rig, B.fArmL, -0.5); bset(rig, B.head, 0.12); });
addPose('kneelPray', false, (rig, p, t) => { const br = Math.sin(t * 1.3) * 0.02; // on the knees, hands folded, face lifted
  rig.off[1] = -0.66; bset(rig, B.thighL, -1.42, 0, 0.1); bset(rig, B.thighR, -1.42, 0, -0.1); bset(rig, B.shinL, 2.85); bset(rig, B.shinR, 2.85);
  bset(rig, B.chest, 0.06 + br); bset(rig, B.head, -0.32); bset(rig, B.uArmL, -0.75, 0, -0.42); bset(rig, B.uArmR, -0.75, 0, 0.42); bset(rig, B.fArmL, -1.75, 0.3); bset(rig, B.fArmR, -1.75, -0.3); rig.faceE = 0.25; }, true);

// ------------------------------------------------------------------ HELPERS
const hAt = (x, z) => { if (x > 1500 && GG.DW) return GG.DW.h(x, z); const h = Gm().W().heightAt(x, z), f = pitFloor(x, z); return f !== null ? Math.max(h, f) : h; };
const at = (x, z, dy) => [x, hAt(x, z) + (dy || 0), z];
const P_ = () => Gm().P;
const cpose = (k, dur, hold) => { const p = P_(); p.cpose = k ? { k, t: 0, dur: dur || 0, hold: !!hold } : null; if (p.rig && GG.Cine && GG.Cine.on && GG.Cine.t < 0.06 && (hold ? k !== 'fallen' : !k)) p.rig.cut = 1; }; /* v48 a posture that belongs to a new shot is there from its first picture (he was still getting up or kneeling down in it) */
/* v48 level, empty ground near (x, z), r metres free all round: nobody falls onto a stump or stands in a fire */
function openSpot(x, z, r) { const W = Gm().W(); for (let d = 0; d < 9; d += 0.8) for (let i = 0, n = d ? 10 : 1; i < n; i++) { const a = i / n * 6.283, X = x + Math.sin(a) * d, Z = z + Math.cos(a) * d; let ok = Math.abs(hAt(X + r, Z) - hAt(X - r, Z)) < 0.7; for (let j = 0; ok && j < 13; j++) { const q = j ? r * (j % 2 ? 0.55 : 1) : 0, b = j * 0.524, px = X + Math.sin(b) * q, pz = Z + Math.cos(b) * q; for (const c of W.near(px, pz)) { if (!c.on || c.npcOnly || Object.values(Gm().ENT.npcs).some(n => n.col === c)) continue; if (c.t === 'c' ? Math.hypot(px - c.x, pz - c.z) < c.r + 0.25 : Math.abs((px - c.x) * c.ca - (pz - c.z) * c.sa) < c.hw + 0.25 && Math.abs((px - c.x) * c.sa + (pz - c.z) * c.ca) < c.hd + 0.25) { ok = false; break; } } } if (ok && !(typeof PIT !== 'undefined' && Math.hypot(X - PIT.x, Z - PIT.z) < PIT.r + 2.5)) return [X, Z]; } return [x, z]; }
/* v48 someone lying down: the camera hangs over their face from the side, chest and head in the picture */
const overLying = (k, up, s) => () => { const D = GG.Dop, P = P_(), h = (D && D.head('hero')) || [P.x, P.y + 0.4, P.z], dx = P.x - h[0], dz = P.z - h[2], l = Math.hypot(dx, dz) || 1, ux = dx / l, uz = dz / l; return [h[0] + ux * 0.42 * k + uz * s * k, h[1] + up, h[2] + uz * 0.42 * k - ux * s * k]; };
const lyingFace = d => () => { const D = GG.Dop, P = P_(), h = (D && D.head('hero')) || [P.x, P.y + 0.4, P.z], dx = P.x - h[0], dz = P.z - h[2], l = Math.hypot(dx, dz) || 1; return [h[0] + dx / l * d, h[1] + 0.02, h[2] + dz / l * d]; };
function npcSet(id, props) { const n = Gm().npc(id); if (!n) return null; n.d = Object.assign({}, n.d, props); if (props.look) n.meshes = null; return n; }
function place(id, x, z, face, o) { const Gx = Gm(), n = Gx.npc(id); if (!n) return null;
  // Relinquish the bed *before* placing a character. The first frame of a
  // cut can be morning, and the night routine must not send them back.
  if (n._nh && GG.Night) GG.Night.release(n,id,false);
  if (n._psleep) { n.sleep=false; n._psleep=false; }
  Gx.npcTo(id, x, z, face, false); n.walk = null; n.sit = !!(o && o.sit); n.act = (o && o.act) || null; n.emote = null; if (o && o.vis !== undefined) n.forceVis = o.vis; if (o && o.dy) { if (n._dy0 === undefined) n._dy0 = n.d.dy || 0; n.d.dy = o.dy; } else if (n._dy0 !== undefined) { n.d.dy = n._dy0; n._dy0 = undefined; } /* v48 (dy: up on a platform, until he is placed again) */ return n; }
function walkTo(id, x, z, sp, cb) { const n = Gm().npc(id); if (!n) return; n.sit = false; n.act = null; Gm().npcWalk(id, x, z, () => { cb && cb(n); }, sp || 2); if (n.walk) n.walk.solid = false; }
function emote(id, k, dur) { const n = Gm().npc(id); if (n) n.emote = { k, t: 0, dur: dur || 2.5 }; }
function face(id, x, z) { const n = Gm().npc(id); if (n) { n.face = n.homeFace = Math.atan2(x - n.x, z - n.z); } }
const bubble = (id, t, d) => GG.Life && GG.Life.bubble(id, t, d || 3);
const cine = (shots, done, o) => { if (o && o.cut && GG.Life && GG.Life.hush) GG.Life.hush(); /* v59 what somebody was just saying in the yard stays in the yard */ return GG.Cine.play(shots, done, o); };
const fade = (mid, after) => GG.UI.fade(mid, after);
const RT = { crumbs: [], car: null, cows: [], tw: [], t: 0, grace: 0 };
const OUTFIT_AT = [['p_wake', 'josephCoat'], ['c1_pit', 'josephPlain'], ['c2_arrive', 'josephSlave'], ['c2_store', 'josephServant'], ['c2_manage', 'josephSteward'], ['c2_flee', 'josephFled'], ['c3_cell', 'josephPrisoner'],
  ['c3_charge', 'josephPrisoner'], ['c4_court', 'josephShaved'], ['c5_patrol', 'josephVizier']];
function outfitFor(S) { let o = 'josephCoat'; for (const [k, v] of OUTFIT_AT) if (!before(S, k)) o = v; const wd = S.flags && S.flags.ward; if (o === 'josephVizier' && wd && wd.sel && WARD[wd.sel]) o = wd.sel; return o; }
// ------------------------------------------------------------------ v16 옷장: once Joseph is vizier he can have clothes made and change into them
const WARD = {
  josephVizier: { n: '총리 예복', d: '바로가 입혀 준 세마포 옷과 금 사슬', need: null },
  wLinen: { n: '세마포 평상복', d: '가벼운 아마 치마와 청록 목걸이. 더운 날 들판 순찰에 좋아요.', need: { linen: 1 } },
  wLapis: { n: '청금석 예복', d: '푸른 물을 들인 긴 옷에 금띠. 궁에 들어갈 때 입어요.', need: { cloth: 2 }, silver: 40 },
  wFeast: { n: '잔치 예복', d: '흰 겉옷에 금 테두리. 손님을 맞을 때 입어요.', need: { linen: 2 }, silver: 60 },
  wRed: { n: '붉은 겉옷', d: '붉게 물들인 양털 겉옷. 밤바람이 찬 날에 좋아요.', need: { wool: 2, cloth: 1 } },
  wField: { n: '들판 차림', d: '수수한 겉옷과 가죽 띠. 사냥하고 낚시할 때 편해요.', need: { wool: 2, thread: 1 } },
  wCoat: { n: '채색옷 (그리움)', d: '아버지가 지어 주신 채색옷을 떠올리며 새로 지었어요.', need: { cloth: 3, thread: 2 } },
  wNight: { n: '밤하늘 겉옷', d: '쪽빛으로 물들인 긴 겉옷에 금실 별무늬.', need: null, silver: 160 }, /* v18.55 clothes bought with silver */
  wDesert: { n: '광야 나그네 차림', d: '흙빛 겉옷과 머리 두건. 먼 길을 갈 때 편해요.', need: null, silver: 90 },
  wGold: { n: '금빛 예복', d: '금박을 두른 흰 세마포 예복. 바로의 잔치에나 입을 만한 귀한 옷이에요.', need: null, silver: 320 },
  josephShaved: { n: '겉옷 벗기', d: '겉옷을 벗고 아마 치마만 입어요.', need: null } };
const WARD_LOOKS = {
  wLinen: Object.assign({}, JO, { skin: 0xd09868, bare: true, kilt: true, kiltLong: true, bottom: LINEN, collar: TURQ, collar2: GOLD, hairStyle: 'wig', hair: 0x15100c, build: 0.95, jaw: 0.05, sandal: 0x8a6a40 }),
  wLapis: Object.assign({}, LOOK.josephVizier, { top: LAPIS, under: LINEN, trim: GOLD, trim2: LINEN, sash: GOLD }),
  wFeast: Object.assign({}, LOOK.josephVizier, { mantle: LINEN, mantleTrim: GOLD, collar: GOLD, collar2: TURQ }),
  wRed: Object.assign({}, LOOK.josephVizier, { mantle: 0x9a2a22, mantleTrim: GOLD }),
  wField: Object.assign({}, JO, { skin: 0xd09868, top: 0xc8a878, trim: 0x6a4a30, belt: 0x5a3a22, mantle: 0x6a5a48, hairStyle: 'short', build: 0.95, jaw: 0.05 }),
  wCoat: Object.assign({}, LOOK.josephCoat, { skin: 0xd09868, build: 0.95, jaw: 0.05 }),
  wNight: Object.assign({}, LOOK.josephVizier, { mantle: 0x1e2a5a, mantleTrim: GOLD, collar: GOLD, collar2: LAPIS }),
  wDesert: Object.assign({}, JO, { skin: 0xd09868, top: 0xb89868, trim: 0x7a5a38, belt: 0x5a3a22, mantle: 0x8a7050, hairStyle: 'short', build: 0.95, jaw: 0.05 }),
  wGold: Object.assign({}, LOOK.josephVizier, { mantle: LINEN, mantleTrim: GOLD, collar: GOLD, collar2: GOLD, sash: GOLD, trim: GOLD, trim2: GOLD }) };
function wardState(S) { const w = S.flags.ward = S.flags.ward || { own: { josephVizier: 1, josephShaved: 1 }, sel: null }; return w; }
function openWardrobe(S, G2) { const UI = GG.UI, w = wardState(S); let el = document.getElementById('wardUI');
  if (!el) { el = document.createElement('div'); el.className = 'overlay sheet'; el.id = 'wardUI'; el.hidden = true; document.body.appendChild(el);
    el.addEventListener('click', e => { const b = e.target.closest('[data-w]'); if (e.target.closest('#wardX') || e.target === el) { el.hidden = true; UI.setBusy('ward', false); return; } if (!b) return; const k = b.dataset.w, it = WARD[k], st = wardState(Gm().S());
      if (!st.own[k]) { const S2 = Gm().S(); for (const i in it.need || {}) if (!Gm().have(i, it.need[i])) { UI.toast(`${Gm().ITEMS[i].n}이(가) 모자라요`); return; } if (it.silver && S2.silver < it.silver) { UI.toast('은이 부족해요'); return; }
        for (const i in it.need || {}) Gm().take(i, it.need[i]); if (it.silver) Gm().silver(-it.silver); st.own[k] = 1; GG.Audio && GG.Audio.sfx('craft'); UI.toast(`${it.n}을(를) 지었어요`); }
      st.sel = k === 'josephVizier' ? null : k; Gm().setOutfit(outfitFor(Gm().S())); const P = Gm().P; GG.FX.burst(P.x, P.y + 1.1, P.z, 18, { c: [1, 0.9, 0.6], sp: 1.2, up: 1.2 }); GG.Audio && GG.Audio.sfx('whoosh'); draw(); }); }
  const draw = () => { const st = wardState(Gm().S()), cur = st.sel || 'josephVizier', I = Gm().ITEMS;
    el.innerHTML = `<div class="panel"><div class="p-head"><h3>옷장 · 총리의 옷</h3><button class="p-x" id="wardX">닫기</button></div><div class="p-body"><p class="muted" style="margin:0 0 8px">옷을 지어 두면 언제든 갈아입을 수 있어요.</p><div class="ward">${Object.keys(WARD).map(k => { const it = WARD[k], own = st.own[k], need = Object.keys(it.need || {}).map(i => `${I[i].n} ${it.need[i]}`).concat(it.silver ? [`은 ${it.silver}`] : []).join(' · ');
      return `<button class="wcard${cur === k ? ' on' : ''}" data-w="${k}"><b>${it.n}</b><span>${it.d}</span><em>${cur === k ? '입는 중' : own ? '입기' : '짓기 · ' + need}</em></button>`; }).join('')}</div></div></div>`; };
  draw(); el.hidden = false; UI.setBusy('ward', true); }


// where everyone stands, step by step (also restores the scene after loading a save)
const DOTHAN = { x: 158, z: -150 };
const broRing = (i, r) => { const a = i / BRO.length * Math.PI * 2 + 0.3; return [DOTHAN.x + Math.cos(a) * (r || 3.4), DOTHAN.z + Math.sin(a) * (r || 3.4), Math.atan2(-Math.cos(a), -Math.sin(a))]; };
function stage(S, G) {
  if (!G || !G.npc) return; GG.UI.hint(null); G.P.sleeping = false; G.P.sit = false; G.P.kneel = false;
  const want = outfitFor(S); if (S.outfit !== want) G.setOutfit(want);
  if (between(S, 'p_dothan', 'c1_pit') && !S.q.broShow) BRO.forEach((id, i) => { const [x, z, f] = broRing(i); place(id, x, z, f, { sit: i % 4 !== 0, act: S.step === 'c1_pit' && i % 3 === 1 ? 'eat' : null }); });
  if (S.step === 'c1_market') { place('potiphar', -3.6, 121, -2.6); }
  else if (between(S, 'c2_arrive', 'c2_flee')) {
    if (S.step === 'c2_store') { place('potiphar', -12.6, 59.2, -1.4); place('scribe', -14.2, 62.4, -1.6); }
    else { place('potiphar', -28, 39.4, 0, { sit: true }); place('scribe', -22, 39, 0, { sit: true }); }
    if (S.step === 'c2_tempt3') place('wife', -33.6, 30.4, 1.5); else if (S.step === 'c2_banquet') { place('potiphar', -28, 39.4, -1.776, { sit: true, act: 'eat' }); place('wife', -29.25, 36.9, -0.52, { sit: true, act: 'eat' }); ['guest1', 'guest2', 'guest3'].forEach(id => { const n = G.npc(id); if (n) n.act = 'eat'; }); } else if (S.step !== 'c2_flee') place('wife', -20.6, 61.6, Math.PI);
  }
  if (between(S, 'c3_officers', 'c3_dreams')) { place('cupbearer', CELL[3][0] - 1.1, CELL[3][1] - 0.2, 0); place('baker', CELL[3][0] + 1.1, CELL[3][1] - 0.4, 0); }
  if (between(S, 'c5_patrol')) { place('pharaoh', -30, -177.2, 0, { sit: true }); }
  if (S.step === 'c6_sell' || S.step === 'j_end') { const n = G.npc('overseerW'); if (n) n.forceVis = false; }
  ['pg1', 'pg2'].forEach(id => G.npcShow(id, undefined)); if (between(S, 'c3_cell', 'c4_shave')) { place('pg1', -32.6, 16, 0); place('pg2', -27.4, 16, 0); }
}
// every step's enter re-stages the world
for (const k in steps) { const st = steps[k], en = st.enter; st.enter = function (S, G, re) { stage(S, G); if (en) en.call(this, S, G, re); }; }
const talk = {};

// ------------------------------------------------------------------ PROLOGUE · the errand (tutorial)
const nightSide = (ux, uz) => { const P = P_(), f = P.face; return Math.cos(f) * ux - Math.sin(f) * uz > 0 ? -1 : 1; }; /* the side away from the oak */
function cinNight(S, G) {
  const bx = SPOTS.restBed[0], bz = SPOTS.restBed[1], h = hAt(bx, bz);
  // v15: the big oak stands north-east of the straw bed (190, 29), so every shot stays on the open south-west side and the upward
  // looks point away from its crown. The scene ends on Joseph asleep, then cuts (no flying camera) to the stars above him.
  const ox = 190 - bx, oz = 29 - bz, ol = Math.hypot(ox, oz), ux = -ox / ol, uz = -oz / ol; // unit vector pointing away from the oak
  const sky = (k, up) => [bx + ux * k, h + up, bz + uz * k];
  const pf = innerHeight > innerWidth * 1.15 ? 1 : 0, m = 1 + pf * 0.45; /* v18.42 on a phone held upright the frame is narrow: the shots step back and widen so Joseph's head stays in */
  fade(() => { G.teleport(bx, bz, 1.9708); G.P.sleeping = true; /* v18.12j lie along the straw mat (its long side runs at ry 0.4) */ if (G.hour() < 22) S.time = GG.Game.clockTo(S, 22.2, 0); GG.UI.hint(null); }, () => cine([
    { cam: [bx + (ux * 3.2 + uz * 1.4) * m, h + 1.35 + pf * 0.7, bz + (uz * 3.2 - ux * 1.4) * m], cam2: [bx + (ux * 2.6 + uz * 1.1) * m, h + 1.1 + pf * 0.7, bz + (uz * 2.6 - ux * 1.1) * m], look: [bx, h + 0.3, bz], dur: 5, fov: 0.85 + pf * 0.2, t: '모닥불이 사위어 갈 무렵, 요셉은 짚자리에 누워 하늘을 올려다보았습니다.', music: 'j_night' },
    { cam: overLying(1.15, 0.95, 0.62 * nightSide(ux, uz)), look: lyingFace(0.0), keepFrame: true, dur: 7, fov: 0.85, n: '요셉', t: '해와 달과 열한 별이 내게 절을 했지… 형들은 그 꿈 이야기에 더 화를 냈고.', ref: '창세기 37:9–11', e: 'tender' },
    { cam: overLying(1.5, 0.62, 1.05 * nightSide(ux, uz)), look: lyingFace(0.12), keepFrame: true, dur: 6, fov: 0.8, n: '요셉', t: '아버지는 그 말을 마음에 두셨는데… 형들은 왜 나를 미워할까. 이번엔 형들이 반가워해 주면 좋겠다.', ref: '창세기 37:4, 11', e: 'sad' },
    { cam: [bx + (ux * 3.4 + uz * 0.6) * m, h + 2.3 + pf * 0.6, bz + (uz * 3.4 - ux * 0.6) * m], cam2: [bx + (ux * 3.1 + uz * 0.5) * m, h + 2.15 + pf * 0.6, bz + (uz * 3.1 - ux * 0.5) * m], look: [bx, h + 0.25, bz], dur: 4.5, fov: 0.8 + pf * 0.2, t: '모닥불이 꺼지고, 소년은 스르르 잠이 들었습니다.' },
    { cam: [bx + ux * 11, hAt(bx + ux * 11, bz + uz * 11) + 0.9, bz + uz * 11], look: sky(40, 24), look2: sky(40, 26), dur: 6, fov: 1.15, fadeIn: 0.6, t: '그날 밤, 별들은 말없이 소년을 내려다보았습니다.', fadeOut: 1.8 },
  ], () => { G.P.sleeping = false; GG.Game.musicOverride = null; G.newDay('세겜 들판으로'); G.teleport(bx - 1.5, bz - 1.5, Math.PI); G.go('p_shechem'); }));
}
const CLUE_T = [
  [T('식은 모닥불 자리예요. 재가 차가워요. 목자들이 떠난 지 며칠은 된 것 같아요.')],
  [T('수많은 양 떼 발자국이 북쪽으로 이어져 있어요.')],
  [T('목자들이 쌓은 돌 표시예요. 길이 여기서 여러 갈래로 갈라져요.')]];
function clue(S, G, k, i) {
  (S.q.cl = S.q.cl || {})[k] = 1; S.q.clues = Object.keys(S.q.cl).length; pick(); G.FX.burst(SPOTS[k][0], hAt(SPOTS[k][0], SPOTS[k][1]) + 0.5, SPOTS[k][1], 12, { c: [1, 0.9, 0.55], sp: 1, up: 1.5 });
  say(CLUE_T[i], () => { G.UI.quest(); G.checkStep(); });
}
// p_dothan: from the brothers' side of the valley (창 37:18–22)
function cinPlot(S, G, next) {
  const P = G.P, px = P.x, pz = P.z, ph = hAt(px, pz), fx = DOTHAN.x, fz = DOTHAN.z, fh = hAt(fx, fz);
  stage(S, G); GG.UI.hint(null);
  cine([
    { cam: [px + 2.6, ph + 2.35, pz + 4.3], cam2: [px + 1.65, ph + 2.6, pz + 3.6], look: [fx, fh + 1.1, fz], dur: 3.2, fov: 0.76, t: '도단 들판. 형들은 요셉을 먼저 보았습니다.', music: 'j_dread' },
    { cam: [fx + 2.4, fh + 1.3, fz - 1.4], look: [fx - 1, fh + 1.0, fz + 1.5], dur: 2.8, n: '시므온', t: '꿈 꾸는 자가 오는도다.', ref: '창세기 37:19', e: 'cold', fn: () => { emote('simeon', 'point', 3); } },
    { cam: [fx - 2.2, fh + 1.2, fz + 2.6], look: [fx + 1, fh + 1.0, fz - 1], dur: 5.5, n: '레위', t: '자, 그를 죽여 한 구덩이에 던지고, 우리가 말하기를 악한 짐승이 그를 잡아먹었다 하자. 그 꿈이 어떻게 되는 것을 우리가 볼 것이니라.', ref: '창세기 37:20', e: 'cold' },
    { cam: [fx + 3.2, fh + 1.4, fz + 2.4], cam2: [fx + 2.6, fh + 1.3, fz + 1.8], look: [fx + 1.6, fh + 1.2, fz + 2.6], dur: 5.5, n: '르우벤', t: '우리가 그 생명은 상하지 말자. 르우벤이 또 그들에게 이르되 피를 흘리지 말라. 그를 광야 그 구덩이에 던지고 손을 그에게 대지 말라.', ref: '창세기 37:21–22', e: 'urgent', fn: () => emote('reuben', 'think', 6) },
    { pit: true, cam: [PIT.x + 5.39, PIT.rim + 3.82, PIT.z + 5.39], cam2: [PIT.x + 3.16, PIT.rim + 5.03, PIT.z + 3.16], look: [PIT.x, PIT.rim -.47, PIT.z], look2: [PIT.x, PIT.rim -1.035, PIT.z], dur: 3.8, t: '이는 그가 요셉을 그들의 손에서 구원하여 그 아비에게로 돌리려 함이었더라.', ref: '창세기 37:22' },
  ], next);
}
/* v18.13 the garment motif: three clothes carry the story — the coat torn off (37:23), the cloak left behind (39:12), the linen
   Pharaoh puts on him (41:42). Each gets the same shot: low, close, a slow push toward the cloth, the same chime (lower on the
   way down, higher on the way up) and one quiet line, so the three moments rhyme. */
function garmentBeat(i, look, from, t) { const k = 0.28, cam2 = [from[0] + (look[0] - from[0]) * k, from[1] + (look[1] - from[1]) * k, from[2] + (look[2] - from[2]) * k];
  return { fn: () => { GG.Audio && GG.Audio.sfx('insight', { pitch: [0.72, 0.84, 1.12, 1.25][i], vol: 0.7 }); }, cam: from, cam2, look, keepFrame: true /* v35 the cloth is the subject */, dur: 3.6, fov: 0.48, ease: 'out', t, e: undefined }; }
// p_approach → the pit (창 37:23–24)
function cinPit(S, G, next) {
  const P = G.P, fx = DOTHAN.x, fz = DOTHAN.z, [px, pz] = openSpot(P.x, P.z, 1.9), ph = hAt(px, pz); /* v48 on open ground: he used to fall across the stump by their fire */
  const fr = Math.atan2(fx - px, fz - pz); const at = (a, r, y) => [px + Math.sin(fr + a) * r, ph + y, pz + Math.cos(fr + a) * r];
  const walk=dothanSteps(G,px,pz,fr);
  const rim = (a, r) => [PIT.x + Math.cos(a) * (r || PIT.wall + 0.85), PIT.z + Math.sin(a) * (r || PIT.wall + 0.85)]; // v16.9 at the very edge, looking down (they stood back out of sight)
  cine([
    { fn:()=>cpose(null),each:walk.approach, shot: { type: 'MS', a: 'hero', b: 'simeon' }, dur: 4.5, e: 'happy' },
    { fn: () => { const RA = [0.75, -0.75, 1.75, -1.75, 2.5]; ['simeon', 'levi', 'judah', 'dan', 'gad'].forEach((id, i) => { const a = RA[i], q = at(a, 4.4 + (i % 2) * 0.5, 0), w = at(a, i < 2 ? 1.15 : 1.75, 0); place(id, q[0], q[2], fr + a + Math.PI); walkTo(id, w[0], w[2], 1.35, n => face(id, px, pz)); }); },
      cam: at(0.12, 5.6, 2.3), cam2: at(0.06, 4.7, 1.9), look: at(0, 0, 1.0), keepFrame: true, fov: 0.78, dur: 5, e: 'cold' }, /* v48 they close in round him, seen from the front (the camera kept looking at the place Simeon had left) */
    { shot: { type: 'CU', a: 'hero', b: 'simeon', lens: 'tele', move: 'pushIn' }, dur: 4.5, e: 'fear', fn: () => cpose('think', 4) },
    { each:walk.closeIn, fn: () => { walk.seize(); G.sfx('rip'); G.setOutfit('josephPlain'); cpose('seized',1.297,true); }, cam: at(-2.22, 2.22, 2.045), look: at(0, 0, .945), keepFrame: true, fov: 0.8, dur: 5, shake: 0.6, shakeDecay: 1.4,
      t: '요셉이 형들에게 이르매, 그 형들이 요셉의 옷 곧 그 입은 채색옷을 벗기고', ref: '창세기 37:23' },
    Object.assign(garmentBeat(0, at(-2.6, 1.95, 0.05), at(-2.85, 4.3, 1.75), /* v51 behind him, where nobody stands: a brother's robe hid the coat */ '첫 번째 옷 · 아버지가 지어 주신 채색옷이 흙바닥에 떨어졌습니다.'), { fn: () => { walk.freeArms(); ['judah', 'dan', 'gad'].forEach((id, i) => { const a = [1.3, -1.3, 1.9][i], w = at(a, 1.9, 0); place(id, w[0], w[2], fr + a + Math.PI); }); { const q = at(-2.6, 1.95, 0); RT.coatG = { x: q[0], z: q[2], y: hAt(q[0], q[2]) }; } GG.Audio && GG.Audio.sfx('insight', { pitch: 0.72, vol: 0.7 }); } }),
    { fn:walk.rise, cam: at(.056, 1.965, 1.28), look:at(0,0,1.171), keepFrame:true, fov:.936, dur:3.765, min:2.76, each:t=>walk.face(t) },
    { fn:walk.start, cam:walk.cam, look:()=>[P.x,P.y+1.071,P.z], fov:.657, keepFrame:true, dur:walk.duration+.424,
      t: '형들은 요셉의 두 팔을 잡아 끌고 들판의 빈 구덩이로 갔습니다.', ref:'창세기 37:24', each:walk.lead, fadeOut:.247 },
    { black: true, cam: [px, ph + 2, pz + 3], look: [px, ph, pz], dur: 1.1, sfx: 'thud', /* (the dark is the fall itself; the words come with the pit) */
      fn: () => { walk.clear(); S.q.inPit = 1; G.teleport(PIT.x + 0.4, PIT.z + 0.3, 0.6); P.y = PIT.floor; cpose('fallen', 0, true);
        [['simeon', 0.6], ['levi', 1.4], ['judah', 2.4], ['reuben', 3.6], ['dan', 4.6]].forEach(([id, a]) => { const [x, z] = rim(a); place(id, x, z, Math.atan2(PIT.x - x, PIT.z - z)); }); } },
    { cam: [PIT.x - 0.5, PIT.rim + 3.6, PIT.z - 0.8], cam2: [PIT.x - 0.3, PIT.rim + 0.9, PIT.z - 0.5], look: [PIT.x + 0.4, PIT.floor + 0.2, PIT.z + 0.3], fov: 1.0, dur: 6.4, fadeIn: 0.35, shake: 0.4, shakeDecay: 1, t: '그를 잡아 구덩이에 던지니 그 구덩이는 빈 것이라. 그 속에 물이 없었더라.', ref: '창세기 37:24', music: 'j_pit' }, /* v51 the whole pit, from the rim */
    { cam: [PIT.x - 0.9, PIT.floor + 0.45, PIT.z - 1.2], cam2: [PIT.x - 0.75, PIT.floor + 0.6, PIT.z - 1.0], look: [PIT.x + 0.6, PIT.rim - 0.1, PIT.z + 1.5], dur: 5, fov: 1.15 },
    { shot: { type: 'LOW', a: 'simeon', b: 'hero', lens: 'wide' }, dur: 5, e: 'cold', fn: () => emote('levi', 'laugh', 4) },
    { cam: [rim(3.6, 6)[0], PIT.rim + 1.7, rim(3.6, 6)[1]], look: [rim(3.6)[0], PIT.rim + 1.4, rim(3.6)[1]], dur: 4 },
    { fn: () => { cpose('pitStand',6.66,true); BRO.forEach((id, i) => { const [x, z, f] = broRing(i); walkTo(id, x, z, 1.8, n => { n.face = n.homeFace = f; n.sit = i % 4 !== 0; if (i % 3 === 1) n.act = 'eat'; }); }); },
      cam: [PIT.x, PIT.rim + 1.5, PIT.z + 1], cam2: [PIT.x, PIT.rim + 6, PIT.z + 1.5], look: [PIT.x + 0.4, PIT.floor + 0.6, PIT.z + 0.3], dur: 7, title: '구덩이', sub: '창세기 37:23–36' },
  ], () => { walk.clear(); cpose(null); stage(S, G); next(); }, { noSkip: false });
}
// c1_pit: jumping, calling, praying
function pitShout(S, G) {
  cpose('reach', 2.4);
  say([J('르우벤 형! 유다 형! 여기서 꺼내 주세요! 형들!', '', 'cry'), T('위에서 형들이 음식을 먹으며 웃는 소리가 들렸습니다. 아무도 대답하지 않았습니다.', '창세기 37:25'),
    J('…제발요. 잘못했어요. 꿈 이야기 다시는 안 할게요…', '', 'cry'),
    T('훗날 형들은 이 날을 이렇게 기억했습니다. "그가 우리에게 애걸할 때에 그 마음의 괴로움을 보고도 듣지 아니하였으므로…"', '창세기 42:21')], () => tick(S, 'shout'));
}
function pitPray(S, G) {
  cpose('kneelPray', 0, true);
  cine([{ cam: [PIT.x + 1.6, PIT.floor + 1.0, PIT.z + 1.2], look: [PIT.x + 0.6, PIT.floor + 0.8, PIT.z - 0.6], dur: 6, n: '요셉', t: '하나님… 아브라함과 이삭과, 우리 아버지 야곱의 하나님.', e: 'pray' },
    { cam: [PIT.x - 0.5, PIT.floor + 0.6, PIT.z - 1.4], look: [PIT.x + 0.6, PIT.floor + 1.1, PIT.z - 0.6], dur: 7, n: '요셉', t: '아버지에게 돌아가겠다고… 베냐민에게 금방 간다고 약속했어요. 저를 여기서 꺼내 주세요.', e: 'cry' },
    { cam: [PIT.x + 0.6, PIT.floor + 0.5, PIT.z - 0.4], look: [PIT.x + 0.6, PIT.rim + 30, PIT.z - 0.6], dur: 7, t: '동그랗게 뚫린 하늘로 구름이 천천히 흘러갔습니다.' }],
  () => { cpose(null); tick(S, 'pitPray'); });
}
// c1_pit done → sold for twenty pieces of silver (창 37:25–28), Reuben, Jacob's grief (37:29–35)
function cinSold(S, G, next) {
  const fx = DOTHAN.x, fz = DOTHAN.z, fh = hAt(fx, fz), heb = SPOTS.jacobTent, hh = hAt(heb[0], heb[1] + 4);
  const top = [PIT.x + 4.6, PIT.z + 1.2];
  const CAR = ['ishmael', 'camel1', 'camel2', 'camel3', 'midian', 'ishBoy'];
  const path=soldSteps(S,G,top,CAR);
  const road = carFilm(LEG1, 26, 1.3);
  cine([
    { fn: () => { place('reuben', PIT.x + 26, PIT.z + 14, 2.2, { vis: false }); /* 37:29 he is not with them at the meal: he comes back when it is done */ S.q.caravanOn = 1; CAR.forEach((id, i) => { place(id, 214 + i * 3.4, -155.5 + (i % 2) * 0.6, -1.55); walkTo(id, 184 + i * 3.4, -152 + (i % 2) * 0.6, id.startsWith('camel') ? 2.2 : 2.3); }); },
      cam: [fx - 2, fh + 1.8, fz - 2.6], cam2: [fx - 1, fh + 2.2, fz - 2], look: [fx, fh + 1, fz], look2: [200, hAt(200, -154) + 2, -154], dur: 8, music: 'j_dread',
      t: '그들이 앉아 음식을 먹다가 눈을 들어 본즉, 한 떼 이스마엘 족속이 길르앗에서 오는데, 그 약대들에 향품과 유향과 몰약을 싣고 애굽으로 내려가는지라.', ref: '창세기 37:25' },
    /* he gets up among them: first his face, then the ring of brothers who listen (both used to be the same picture) */
    { fn: () => { const n = G.npc('judah'); if (n) { n.sit = false; n.act = null; } }, cam: [fx + 0.14, fh + 1.52, fz + 1.43], cam2: [fx - 0.12, fh + 1.52, fz + 1.6], look: [fx - 1.96, fh + 1.36, fz + 2.78], keepFrame: true, fov: 0.62, dur: 6, n: '유다', t: '우리가 우리 동생을 죽이고 그의 피를 은익한들 무엇이 유익할까.', ref: '창세기 37:26', e: 'solemn' },
    { cam: [fx + 3.5, fh + 1.95, fz + 2.2], cam2: [fx + 3.1, fh + 1.85, fz + 2.3], look: [fx - 1.2, fh + 0.95, fz + 2.85], keepFrame: true, fov: 0.8, dur: 7, n: '유다', t: '자, 그를 이스마엘 사람에게 팔고 우리 손을 그에게 대지 말자. 그는 우리의 동생이요 우리의 골육이니라.', ref: '창세기 37:27' },
    { each:path.under, min:2.552, fn: () => { path.prepare(); ['judah', 'simeon', 'levi'].forEach((id, i) => walkTo(id, top[0] - 1 + i * 1.3, top[1] + 1.8 - i * 0.6, 2.4)); CAR.forEach((id, i) => walkTo(id, PIT.x + 9 + i * 3, PIT.z - 4.5 - (i % 2), 2.2)); },
      cam: [fx - 2.6, fh + 2.0, fz - 4.2], cam2: [fx - 2.0, fh + 1.9, fz - 3.6], look: [fx + 1.4, fh + 0.9, fz + 0.6], keepFrame: true, dur: 5, t: '형제들이 청종하였더라.', ref: '창세기 37:27', sfx: 'rope' },
    { fn:path.draw, each:path.raise, min:7.162, keepFrame:true, fov:.894, cam:path.cam, look:path.look,dur:7.54,
      t: '때에 미디안 사람 상고들이 지나는지라 그들이 요셉을 구덩이에서 끌어올리고…', ref: '창세기 37:28', sfx: 'rope' },
    { fn: () => { path.ready(); place('midian', top[0] + 2.7, top[1] - 1.6, -0.75); place('judah', top[0] + 1.75, top[1] - 0.55, 2.4); place('levi', top[0] - 1.5, top[1] + 1.7, 2.4); place('simeon', top[0] - 1.9, top[1] - 0.6, 1.6); }, who: ['judah', 'midian'],
      cam: [top[0] + 4.4, hAt(top[0], top[1]) + 1.5, top[1] + 0.6], look: [top[0] + 1.8, hAt(top[0], top[1]) + 1.3, top[1] - 0.6], dur: 4 },
    { cam: [top[0] + 0.2, hAt(top[0], top[1]) + 1.5, top[1] + 2.4], look: [top[0] + 1.4, hAt(top[0], top[1]) + 1.4, top[1]], who: 'judah', dur: 3 }, /* v18.42 no haggling over the boy */
    { cam: [top[0] + 3.4, hAt(top[0], top[1]) + 1.3, top[1] - 0.2], look: [top[0] + 1.8, hAt(top[0], top[1]) + 1.0, top[1] - 0.8], who: ['judah', 'midian'], dur: 5.5, sfx: 'coins', t: '은 이십 개에 그를 이스마엘 사람들에게 팔매', ref: '창세기 37:28', fn: () => { emote('midian', 'present', 4); setTimeout(() => emote('judah', 'present', 3), 700); } },
    { cam: [top[0] - 1.8, hAt(top[0], top[1]) + 1.4, top[1] - 1.2], look: [top[0], hAt(top[0], top[1]) + 1.4, top[1]], who: 'hero', size: 1.45, dur: 7, fov: 0.62, t: '요셉이 애걸하였으나, 형들은 듣지 아니하였습니다.', ref: '창세기 42:21', e: 'cry', each: () => { G.P.y = hAt(G.P.x, G.P.z); }, fn: () => cpose('plea', 1.314, true) },
    { fn:path.leave,each:path.march,min:3.66,cam:[top[0]+1.2,hAt(...top)+1.6,top[1]+3.2],
      look:()=>[G.P.x,G.P.y+1.02,G.P.z], keepFrame:true, dur:4 },
    { each:path.march, keepFrame:true, cam:[PIT.x+12,PIT.rim+6,PIT.z+7],cam2:[PIT.x+1,PIT.rim+8,PIT.z+10],
      look:[PIT.x-2.2,PIT.rim+1,PIT.z-5.488],look2:[PIT.x-14,PIT.rim+.71,PIT.z-4.2],fov:.823,
      dur:8.641,fadeOut:.76,t:'요셉을 데리고 애굽으로 갔더라.',ref:'창세기 37:28',music:'j_mourn' },
    { hour: 18.4, fadeIn:.62, fn: () => { path.done(); S.q.caravanOn = 0; const [x, z] = [PIT.x + 6.4, PIT.z - 1.4]; place('reuben', x, z, Math.atan2(PIT.x - x, PIT.z - z), { act: 'tearClothes', vis: true }); },
      /* v18.40 across the empty pit from its far side (the camera used to sit inside the pit wall) */ cam: [PIT.x - 4.6, Math.max(PIT.rim, hAt(PIT.x - 4.6, PIT.z + 0.8)) + 2.3, PIT.z + 0.8], look: [PIT.x + 6.4, PIT.rim + 1.0, PIT.z - 1.4], dur: 6, t: '르우벤이 돌아와서 구덩이에 이르러 본즉 거기 요셉이 없는지라. 옷을 찢고', ref: '창세기 37:29' },
    { cam: [PIT.x + 9.4, PIT.rim + 1.7, PIT.z - 3.2], look: [PIT.x + 6.4, PIT.rim + 1.3, PIT.z - 1.4], dur: 6, n: '르우벤', t: '아이가 없도다! 나는 나는 어디로 갈까!', ref: '창세기 37:30', e: 'cry' },
    { hour: 21, fn: () => { const n = G.npc('reuben'); if (n) n.act = null; stage(S, G); }, cam: [fx + 6, fh + 3, fz + 6], cam2: [fx + 4, fh + 2.2, fz + 4], look: [fx, fh + 0.8, fz], dur: 6, t: '그들이 요셉의 옷을 취하고 수염소를 죽여 그 옷을 피에 적시고, 그 채색옷을 보내어 그 아비에게로 가져다가', ref: '창세기 37:31–32' },
    { hour: 10, fn: () => { S.q.heb = 1; S.q.broShow = 1; ['judah', 'reuben', 'simeon', 'levi', 'dan', 'naphtali', 'gad', 'asher', 'issachar', 'zebulun'].forEach((id, i) => place(id, heb[0] - 3 + (i % 5) * 1.5, heb[1] + 5 + Math.floor(i / 5) * 1.6, Math.PI));
        place('jacob', heb[0], heb[1] + 2.6, 0); place('benjamin', heb[0] - 2.6, heb[1] + 3.0, 1.75); }, /* v18.76 Benjamin stands left of his father (he stood on the basin's stool and blocked the shot) */
      cam: [heb[0] + 4, hh + 1.7, heb[1] + 9], cam2: [heb[0] + 2.4, hh + 1.6, heb[1] + 7.2], look: [heb[0], hh + 1.2, heb[1] + 3], dur: 7, n: '형들', t: '우리가 이것을 얻었으니, 아버지의 아들의 옷인가 아닌가 보소서…', ref: '창세기 37:32', e: 'solemn' },
    { cam: [heb[0] - 1.2, hh + 1.6, heb[1] + 4.8], look: [heb[0], hh + 1.5, heb[1] + 2.6], dur: 7, fov: 0.62, n: '야곱', t: '내 아들의 옷이라. 악한 짐승이 그를 먹었도다. 요셉이 정녕 찢겼도다!', ref: '창세기 37:33', e: 'cry', fadeOut: 0.6, fn: () => { const n = G.npc('jacob'); if (n) n.act = 'tearClothes'; } },
    /* …and the day goes down: he sits on the ground in sackcloth, his sons stand about him (37:34–35, in the order of the verses; his words used to be told twice) */
    { hour: 18.1, fadeIn: 0.9, fn: () => { const n = npcSet('jacob', { look: LOOK.jacobMourn }); if (n) n.act = 'mourn';
        [['reuben', -2.9, 1.7], ['judah', 2.7, 1.9], ['simeon', -4.1, 2.9], ['levi', 3.9, 3.2], ['dan', -4.9, 4.2], ['naphtali', 4.6, 4.5]].forEach(([id, x, z]) => place(id, heb[0] + x, heb[1] + z, Math.atan2(-x, 2.6 - z)));
        ['gad', 'asher', 'issachar', 'zebulun'].forEach((id, i) => place(id, heb[0] + 9 + i, heb[1] + 13, Math.PI)); },
      cam: [heb[0] + 3.4, hh + 1.5, heb[1] + 7.6], cam2: [heb[0] + 2.7, hh + 1.35, heb[1] + 6.7], look: [heb[0] - 0.3, hh + 0.85, heb[1] + 2.6], keepFrame: true, dur: 7,
      t: '자기 옷을 찢고 굵은 베로 허리를 묶고 오래도록 그 아들을 위하여 애통하니', ref: '창세기 37:34' },
    { cam: [heb[0] - 4.2, hh + 0.9, heb[1] + 4.8], look: [heb[0] - 2.6, hh + 0.8, heb[1] + 3.0], dur: 3.4, fn: () => { const n = G.npc('benjamin'); if (n) n.act = 'weep'; } },
    { fn: () => { walkTo('reuben', heb[0] - 1.15, heb[1] + 1.95, 0.9, n => { n.face = n.homeFace = Math.atan2(1.15, 0.65); n.act = 'kneelRest'; }); walkTo('judah', heb[0] + 1.2, heb[1] + 2.0, 0.9, n => { n.face = n.homeFace = Math.atan2(-1.2, 0.6); n.act = 'kneelRest'; }); },
      cam: [heb[0] - 3.1, hh + 1.75, heb[1] + 6.2], cam2: [heb[0] - 2.5, hh + 1.6, heb[1] + 5.6], look: [heb[0] + 0.1, hh + 0.85, heb[1] + 2.4], keepFrame: true, dur: 5.6, t: '모든 자녀가 위로하되 그가 그 위로를 받지 아니하여 가로되', ref: '창세기 37:35' },
    { cam: [heb[0] + 0.9, hh + 1.15, heb[1] + 4.7], look: [heb[0], hh + 0.95, heb[1] + 2.6], dur: 8, n: '야곱', t: '내가 슬퍼하며 음부에 내려 아들에게로 가리라.', ref: '창세기 37:35', e: 'cry' },
    { cam: [heb[0] + 6, hh + 4, heb[1] + 11], cam2: [heb[0] + 11, hh + 9.5, heb[1] + 18], look: [heb[0], hh + 1, heb[1] + 2], dur: 6.5, t: '그 아비가 그를 위하여 울었더라.', ref: '창세기 37:35', fadeOut: 1.5 },
    { hour: 17.6, fn: () => { GG.Cine.hold = true; /* v18.24 from the prayer in the pit to Egypt: one unbroken chain of scenes, no control in between */ S.q.heb = 0; S.q.broShow = 0; const n = npcSet('jacob', { look: LOOK.jacob }); if (n) n.act = null; const b = G.npc('benjamin'); if (b) b.act = null; G.npcShow('reuben', undefined); road.start(); },
      each: road.each, fadeIn: 1.2, cam: road.cam(2.7, 3.3, 1.95), look: road.look(4, 1.15), keepFrame: true, fov: 0.78, dur: 6, music: 'j_caravan', t: '그 시각, 요셉은 줄에 묶인 채 약대 뒤를 따라 걷고 있었습니다.', ref: '창세기 37:28' },
  ], () => { road.stop(); next(); });
}

// ------------------------------------------------------------------ c1_caravan · bound behind the camels
const CAR_IDS = ['ishmael', 'midian', 'camel1', 'camel2', 'camel3', 'ishBoy']; const CAR_GAP = { ishmael: 0, midian: 5, camel1: 10, camel2: 15, camel3: 20, ishBoy: 35 }; const CAR_ME = 27;
const LEG1 = [[150, -138], [130, -124], [112, -104], [96, -84], [80, -60], [64, -34], [60, -28]];
const LEG2 = [[34, 62], [30, 76], [20, 92], [10, 108], [-2, 115], [-6, 118]];
function caravanStart(S, G, resume) {
  S.q.caravanOn = 1; S.q.bound = 1; const leg = RT.legOver || (S.q.night ? LEG2 : LEG1);
  let i0 = 0; if (resume && RT.car && RT.car.leg === leg) i0 = RT.car.i; else if (resume) { let bd = 1e9; leg.forEach((p, i) => { const d = Math.hypot(p[0] - G.P.x, p[1] - G.P.z); if (d < bd) { bd = d; i0 = i; } }); }
  const p0 = leg[i0], p1 = leg[Math.min(leg.length - 1, i0 + 1)], a = Math.atan2(p1[0] - p0[0], p1[1] - p0[1]);
  RT.car = { leg, i: i0 + 1, done: false, wait: 0 }; RT.crumbs = [];
  for (let k = 0; k < 40; k++) RT.crumbs.push({ x: p0[0] - Math.sin(a) * k * 0.6, z: p0[1] - Math.cos(a) * k * 0.6 });
  CAR_IDS.forEach(id => { const c = RT.crumbs[Math.min(RT.crumbs.length - 1, CAR_GAP[id])]; place(id, c.x, c.z, a); });
  const tail = RT.crumbs[CAR_ME];
  if (!resume || Math.hypot(G.P.x - tail.x, G.P.z - tail.z) > 9) G.teleport(tail.x, tail.z, a);
  cpose('bound', 0, true);
}
// the guide points at Joseph's own place on the rope (behind the last camel), not at the leader: walking up to the leader
// used to leave the boy ahead of the camels, the leader waiting for him behind and the rope holding him in front — a dead end
function carSlot() { const c = RT.crumbs[Math.min(RT.crumbs.length - 1, CAR_ME)]; return c ? { x: c.x, z: c.z } : null; }
function caravanTarget(S) { return carSlot() || (n => n ? { x: n.x, z: n.z } : null)(Gm().npc('ishmael')); }
function caravanUpdate(dt, S, G) {
  const C = RT.car; if (!C || S.step !== 'c1_caravan') return;
  const lead = G.npc('ishmael'); if (!lead) return; const P = G.P;
  const tailN = G.npc('camel3'), dTail = tailN ? Math.hypot(P.x - tailN.x, P.z - tailN.z) : 0;
  const busy = GG.UI.busy() || GG.Cine.on;
  // the leader walks the road and waits for the boy on the rope
  if (!C.done) {
    // wait only for a boy who lags behind his place on the rope (one who has walked ahead is no reason to stop)
    const wp = C.leg[C.i], slot = carSlot(), dSlot = slot ? Math.hypot(P.x - slot.x, P.z - slot.z) : dTail;
    const behind = !slot || Math.hypot(P.x - lead.x, P.z - lead.z) > Math.hypot(slot.x - lead.x, slot.z - lead.z);
    const wait = busy || (dTail > 6.2 && dSlot > 4 && behind);
    if (wait) { lead.walk = null; }
    else if (!lead.walk) { G.npcWalk('ishmael', wp[0], wp[1], () => { C.i++; if (C.i >= C.leg.length) C.done = true; }, 2.45); if (lead.walk) lead.walk.solid = false; }
  }
  // breadcrumb train
  const last = RT.crumbs[0]; if (!last || Math.hypot(lead.x - last.x, lead.z - last.z) > 0.6) { RT.crumbs.unshift({ x: lead.x, z: lead.z }); if (RT.crumbs.length > 60) RT.crumbs.pop(); }
  CAR_IDS.forEach((id, k) => { if (!k) return; const n = G.npc(id); if (!n) return; const c = RT.crumbs[Math.min(RT.crumbs.length - 1, CAR_GAP[id])]; const d = Math.hypot(c.x - n.x, c.z - n.z);
    if (d > 0.35) { G.npcWalk(id, c.x, c.z, null, clamp(d * 1.6, 0.6, 4.2)); if (n.walk) n.walk.solid = false; } });
  /* v18.73 the traders' made-up talk on the road and Joseph's look back at Hebron are gone (37:25–28 only: the caravan, silent) */
  /* v18.38 the walk on the rope: Joseph walks this stretch himself; if he stands still the rope drags him on after a while */
  if (RT.ropeDone) { RT.ropeT = (RT.ropeT || 0) + dt; if (RT.ropeT > 50 && !busy) C.done = true; if (C.done && !busy) { const f = RT.ropeDone; RT.ropeDone = null; RT.legOver = null; RT.car = null; RT.ropeT = 0; GG.UI.hint(null); f(); return; } return; }
  // arrivals
  if (C.done && !S.q.night && Math.hypot(P.x - SPOTS.caravanNight[0], P.z - SPOTS.caravanNight[1]) < 26 && !busy) { C.done = false; cinCaravanNight(S, G); }
  if (S.q.night && !S.q.reveal && Math.hypot(P.x - SPOTS.egyptGate[0], P.z - SPOTS.egyptGate[1]) < 13 && !busy) cinReveal(S, G);
}
// v16.1: the road to Egypt is a cutscene now (walking two long legs behind the camels was the slowest part of the game):
// leaving Dothan on the rope → the long road south, looking back toward Hebron → the night by the fire (as before) → crossing
// the desert → Egypt revealed → the slave market.
function stageCar(x, z, a, bound) { CAR_IDS.forEach(id => { const g = CAR_GAP[id] * 0.6; place(id, x - Math.sin(a) * g, z - Math.cos(a) * g, a); });
  const g = CAR_ME * 0.6; Gm().teleport(x - Math.sin(a) * g, z - Math.cos(a) * g, a); if (bound) cpose('bound', 0, true); }
/* the caravan on the move, for the camera: everybody follows one track, one behind the other, Joseph on the rope behind the last camel
   (in these films they used to stand still in a row). s0 = how far the leader has come along the leg, v = metres a second. */
function carTrack(leg) {
  const p = [], s = [0]; for (let i = 0; i < leg.length - 1; i++) { const a = leg[Math.max(0, i - 1)], b = leg[i], c = leg[i + 1], d = leg[Math.min(leg.length - 1, i + 2)];
    for (let k = 0; k < 14; k++) { const t = k / 14, u = t * t, w = u * t; p.push([0, 1].map(q => 0.5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * u + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * w))); } }
  p.push(leg[leg.length - 1]); for (let i = 1; i < p.length; i++) s.push(s[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]));
  const pt = m => { let i = 1; while (i < p.length - 1 && s[i] < m) i++; const k = (m - s[i - 1]) / Math.max(0.01, s[i] - s[i - 1]); return [p[i - 1][0] + (p[i][0] - p[i - 1][0]) * k, p[i - 1][1] + (p[i][1] - p[i - 1][1]) * k]; };
  return m => { const q = pt(m), a = pt(m - 0.9), b = pt(m + 0.9); return [q[0], q[1], Math.atan2(b[0] - a[0], b[1] - a[1])]; };
}
function carFilm(leg, s0, v) {
  const at = carTrack(leg), me = CAR_ME * 0.6; let clock = 0;
  const now = () => s0 + v * Math.max(0, GG.Cine.T - clock), my = d => { const q = at(now() - me + (d || 0)); return [q[0], hAt(q[0], q[1]), q[1], q[2]]; };
  const each = () => { const G = Gm(), P = G.P, d = now(); CAR_IDS.forEach(id => { const n = G.npc(id); if (!n) return; const q = at(d - CAR_GAP[id] * 0.6); n.x = q[0]; n.z = q[1]; n.y = hAt(n.x, n.z); n.face = n.homeFace = q[2]; n.cineSpeed = v; if (n.col) { n.col.x = n.x; n.col.z = n.z; } });
    const q = my(); P.x = q[0]; P.z = q[2]; P.y = P.airTop = q[1]; P.face = q[3]; P.spd = P.travelSpeed = v; };
  return { at, my, each,
    start() { const G = Gm(), S = G.S(); clock = GG.Cine.T; RT.car = null; RT.onRope = 1; S.q.caravanOn = 1; S.q.bound = 1; CAR_IDS.forEach(id => { const q = at(s0 - CAR_GAP[id] * 0.6), n = place(id, q[0], q[1], q[2], { vis: true }); if (n) n.atWork = true; }); const q = at(s0 - me); G.teleport(q[0], q[1], q[2]); cpose('bound', 0, true); each(); },
    stop() { const G = Gm(); CAR_IDS.forEach(id => { const n = G.npc(id); if (n) { n.cineSpeed = 0; n.atWork = false; n.forceVis = undefined; } }); G.P.spd = G.P.travelSpeed = 0; RT.onRope = 0; },
    /* a camera that walks along with him: a = the angle off his nose, r = how far, y = how high, l = where he looks at (m ahead of him) */
    cam: (a, r, y) => () => { const q = my(), f = q[3] + a, x = q[0] + Math.sin(f) * r, z = q[2] + Math.cos(f) * r; return [x, Math.max(q[1], hAt(x, z)) + y, z]; }, look: (l, y) => () => { const q = my(l), p = my(); return [q[0], (q[1] + p[1]) / 2 + y, q[2]]; } };
}
function cinJourney(S, G) {
  if (GG.Cine.on) return; if (S.q.reveal) { if (S.step === 'c1_caravan') Gm().go('c1_market'); return; } /* v18.24 (a save from after the border goes on to the market) */ RT.car = null; S.q.caravanOn = 1; S.q.bound = 1; GG.UI.hint(null); GG.Cine.hold = true; // one long cutscene to the market
  if (S.q.night) { afterNight(S, G); return; }
  const w = carFilm(LEG1, 44, 1.3), m = w.at(41), h = hAt(m[0], m[1]), sx = Math.cos(m[2]), sz = -Math.sin(m[2]);
  cine([
    { fn: w.start, each: w.each, cam: w.cam(-0.62, 2.5, 1.5), look: w.look(0, 1.25), keepFrame: true, fov: 0.62, dur: 4.2, music: 'j_caravan' },
    { each: w.each, cam: [m[0] + sx * 15, h + 5.4, m[1] + sz * 15], cam2: [m[0] + sx * 17, h + 7.4, m[1] + sz * 17], look: [m[0] - 1, h + 1.2, m[1]], keepFrame: true, fov: 0.95, dur: 6.6,
      t: '이스마엘 대상은 광야를 지나 애굽으로 내려갔습니다.', ref: '창세기 37:25, 28' }],
  () => { w.stop(); cinCaravanNight(S, G, () => afterNight(S, G)); });
}
function afterNight(S, G) {
  const w = carFilm(LEG2, 34, 1.3), m = w.at(32), h = hAt(m[0], m[1]), sx = Math.cos(m[2]), sz = -Math.sin(m[2]);
  cine([
    { fn: w.start, each: w.each, cam: w.cam(2.62, 3.6, 2.15), look: w.look(5, 1.1), keepFrame: true, fov: 0.8, dur: 6.2, fadeIn: 0.8, music: 'j_caravan', t: '여러 날을 걸어 광야를 건넜습니다. 모래 너머로 초록빛이 비치기 시작했습니다.' }],
    () => { w.stop(); const g = SPOTS.egyptGate, a = LEG2[0], b = LEG2[1], ang = Math.atan2(b[0] - a[0], b[1] - a[1]); stageCar(g[0] + 1, g[1] - 4, ang, true); cinReveal(S, G, () => { stageCar(SPOTS.market[0] + 6, SPOTS.market[1] - 9, -0.4, true); S.q.reveal = 1; S.q.atMkt = 1; GG.Cine.hold = true; if (S.step === 'c1_caravan') Gm().go('c1_market'); }); });
}
function cinReveal(S, G, then) {
  S.q.reveal = 1; const P = G.P, h = P.y;
  cine([
    { cam: [P.x - 1.5, h + 2.4, P.z + 3.5], cam2: [P.x - 20, h + 32, P.z + 12], look: [P.x - 10, h + 1, P.z - 3], look2: [-92, 0, 80], dur: 8, music: 'j_egypt', title: '애굽', sub: '나일 강의 땅',
      t: '광야가 끝나는 곳에, 끝없이 푸른 땅이 펼쳐졌습니다.' },
    { cam: [-58, 15, 92], cam2: [-72, 13, 70], look: [-108, 3, 34], look2: [-116, 3, 14], dur: 6, t: '강을 따라 늘어선 종려나무와 푸른 밭, 흰 벽의 집들.' },
    { cam: [-70, 5, -146], cam2: [-84, 7, -150], look: [-205, 20, -172], fov: 0.85, dur: 6.4, ease: 'lin', t: '그리고 저 멀리, 하늘을 찌르는 거대한 돌산이 서 있었습니다.' }, // v34 (it was said but never seen: 250 m away in the haze)
    { cam: [P.x - 1.6, h + 1.6, P.z - 2.4], look: [P.x, h + 1.5, P.z], dur: 4, fov: 0.65 },
  ], () => { G.UI.quest(); if (then) then(); });
}
// c1_market · sold again (창 37:36; 39:1)
function cinMarket(S, G) {
  GG.Cine.hold = false; // The market owns the final fade, including an immediate skip.
  const bx = SPOTS.block[0], bz = SPOTS.block[1] - 2, bh = hAt(bx, bz) + 0.9;
  // A passage through the spectators. Follow Potiphar through the gap,
  // then hold on him as he looks up at Joseph. No one has to walk through
  // the other onlookers or the baskets in the market.
  const crowd = [], entrance=bx+.82, walkZ=bz+3.04;
  const buyer=()=>{
    const n=G.npc('potiphar');
    return [n.x,n.y+1.27,n.z];
  };
  cine([
    { fn: () => { S.q.caravanOn = 0; S.q.bound = 1; RT.car = null; G.teleport(bx + 0.6, bz + 0.5, 0); G.P.y = bh; cpose('bound', 0, true); place('auctioneer', bx - 1.3, bz + 0.2, 0.4);
        place('ishmael', bx + 3.2, bz + 2.2, -0.6); for (let i = 0; i < 7; i++) { const id = 'mkC' + i; if (!G.npc(id)) G.spawnNPC({ id, name: '구경꾼', look: [LOOK.farmer, LOOK.woman, LOOK.official, LOOK.elder, LOOK.farmerThin, LOOK.maid, LOOK.priest][i], x: bx+[-4.36,-2.97,-1.91,-.68,2.31,3.48,4.54][i], z: bz+[4.25,4.9,4.16,5.04,5.56,4.07,5.21][i], face: Math.PI + (i - 3) * 0.19, noTalk: true, noTag: true, show: s => s.step === 'c1_market' }); crowd.push(id); } },
      cam: [bx + 2, bh + 2, bz + 11], cam2: [bx + 1, bh + 1.4, bz + 8], look: [bx, bh + 1.2, bz], dur: 7, sfx: 'crowd', music: 'j_egypt',
      t: '애굽의 장터. 이스마엘 상인들은 요셉을 장터에 세웠습니다.' },
    { cam: [bx - 3, bh + 0.8, bz + 3], look: [bx - 1.3, bh + 1.6, bz + 0.2], dur: 6, fn: () => emote('auctioneer', 'wave', 4), ...EG('auctioneer', '헴! 헴 네페르! 가나안의 젊은 종이오!', '종이오! 좋은 종! 가나안에서 온 젊은 종이오!', 'shout') },
    { cam: [bx + 2.6, bh + 0.6, bz + 2.2], look: [bx + 0.6, bh + 1.3, bz + 0.5], dur: 6, fov: 0.62, t: '사람들이 요셉의 팔을 만져 보고, 이를 들여다보고, 값을 불렀습니다. 요셉은 땅만 내려다보았습니다.' },
    { fn: () => {
        place('potiphar', entrance, bz+9.52, Math.PI, {vis:true});
        walkTo('potiphar',entrance,walkZ,1.52,n=>{
          face('potiphar',G.P.x,G.P.z);
          GG.Gaze?.at(n,'hero',5.5);
        });
        G.sfx('crowd');
      }, who:'potiphar',cam:[bx-.91,bh+1.77,bz+1.06],cam2:[bx-.43,bh+.94,bz+.99],
      look:buyer,fov:.75,dur:5 },
    { cam:[bx+2.57,bh+.76,bz+1.6],cam2:[bx+2.27,bh+.72,bz+1.73],look:buyer,
      who:'potiphar',dur:5,fov:.675,fn:()=>{
        const n=G.npc('potiphar');
        if(n.walk&&n.z>walkZ+.42)place('potiphar',entrance,walkZ,Math.PI);
        face('potiphar',G.P.x,G.P.z);
        GG.Gaze?.at(n,'hero',5);
        G.sfx('coins');
      } }, /* v18.72 (Potiphar's questions and Joseph's chosen answer were not in Scripture) */
    { cam: [bx + 8, bh + 5, bz + 12], cam2: [bx + 6, bh + 9, bz + 16], look: [bx, bh, bz], dur: 8, t: '요셉이 이끌려 애굽에 내려가매, 바로의 신하 시위대장 애굽 사람 보디발이 그를 그리로 데려간 이스마엘 사람의 손에서 그를 사니라.', ref: '창세기 39:1', fadeOut: 1.6 },
  ], () => {
    // Do not reveal the market again to start another fade. The new view
    // and the question are installed together before the next render.
    crowd.forEach(id => G.removeNPC(id)); G.npc('potiphar').forceVis=undefined;
    S.q.bound=0;cpose(null);G.musicOverride=null;G.camBlend=null;
    S.time=G.clockTo(S,16.4,0);
    G.teleport(SPOTS.pGate[0],SPOTS.pGate[1]-5,Math.PI+.59);
    G.go('c2_arrive');G.snapCam();
  });
}

// ------------------------------------------------------------------ 2장 · Potiphar's house
WORDS.irp = ['이르프 · 포도주', '포도주. 잔칫상에 빠지지 않는 말이에요.', 'stew']; WORDS.dab = ['데브 · 무화과', '무화과. 보디발 나리가 제일 좋아하는 과일이에요.', 'berry'];
function ledgerPuzzle(S, G) {
  const sh = S.q.shelf || {};
  say([N('scribe', '내 장부에는 이렇게 적혀 있네. 포도주 열넷, 기름 열둘, 곡식 스물둘, 무화과 아홉.', '', 'weary'),
    { n: '요셉', t: `내가 센 것과 다른 것은? (포도주 ${sh.wine} · 기름 ${sh.oil} · 곡식 ${sh.grain} · 무화과 ${sh.figs})`, choices: [
      { t: '포도주', ok: false, fb: '포도주는 열넷. 장부와 같아요.' }, { t: '기름과 무화과', ok: true }, { t: '곡식', ok: false, fb: '곡식 자루는 스물둘. 장부와 같아요.' }, { t: '모두 맞아요', ok: false, fb: '다시 한 번 장부와 선반의 수를 견주어 보세요.' }] },
    N('scribe', '기름이 셋, 무화과가 셋 모자란다고…? 그럼 누가 훔쳐 갔단 말인가!', '', 'fear'),
    { n: '요셉', t: '모자란 기름 셋과 무화과 셋은 어디로 갔을까?', choices: [
      { t: '"지난 잔치 때 부엌으로 내간 것을 장부에 적지 않으셨어요. 부엌에서 기름병 셋과 무화과 바구니 셋을 보았어요."', ok: true },
      { t: '"누군가 훔쳐 간 게 틀림없어요."', ok: false, fb: '증거 없이 사람을 의심하면 안 돼요. 요셉은 오늘 부엌에서 일하며 본 것을 떠올렸습니다.' }] },
    N('scribe', '아이고! 맞다, 지난번 잔치 때…! 내 정신 좀 봐. 히브리 청년, 자네는 눈이 밝기도 하구먼.', '', 'laugh'),
    N('potiphar', '…장부가 맞았다고? 저 종이 셈을 했단 말이냐.', '', 'awe')], () => tick(S, 'ledger'));
}
function cinPotiphar(S, G, next) {
  const hx = -28, hz = 41.6, hh = hAt(hx, hz);
  fade(() => { S.time = GG.Game.clockTo(S, 17.6, 0); place('potiphar', -28, 39.4, 0, { sit: true }); G.teleport(-28, 43.4, Math.PI); }, () => cine([
    { cam: [hx + 4, hh + 2, hz + 6], cam2: [hx + 2.6, hh + 1.6, hz + 4.4], look: [hx, hh + 1.1, hz - 1], dur: 6, music: 'j_house', t: '여호와께서 요셉과 함께하시므로 그가 형통한 자가 되어 그 주인 애굽 사람의 집에 있으니', ref: '창세기 39:2' },
    { cam: [hx - 1.8, hh + 1.2, hz + 1.4], look: [hx, hh + 1.0, hz - 2.2], dur: 6, t: '그 주인이 여호와께서 그와 함께하심을 보며, 또 여호와께서 그의 범사에 형통케 하심을 보았더라.', ref: '창세기 39:3' },
  ], next));
}
const WANT = { guest1: { eg: '이르프!', ko: '포도주!', item: '포도주 항아리', prop: 'jar', arms: true }, guest2: { eg: '무… 무 네페르.', ko: '물… 좋은 물.', item: '물동이', prop: 'jarHead' },
  guest3: { eg: '타! 타 네페르!', ko: '빵! 좋은 빵!', item: '빵 바구니', prop: 'basket' }, potiphar: { eg: '데브.', ko: '무화과.', item: '무화과 쟁반', prop: 'basket' } };
const WANT_ORDER = ['guest1', 'guest2', 'guest3', 'potiphar'];
function banquetStart(S, G, re) {
  const go = () => { S.q.served = S.q.served || 0; S.q.want = WANT_ORDER[S.q.served]; S.q.carry = null; G.P.carry = null; askNext(S); };
  if (re) { go(); return; }
  fade(() => { S.time = GG.Game.clockTo(S, 19.3, 0); G.teleport(-38.3, 42.8, -Math.PI / 2); }, () => say([N('ameni', '요셉, 잘 들어라. 손님들은 애굽 말로만 주문할 게다. 마당 쓸고 자루 나르며 배운 말, 기억하지? 「이르프」는 포도주, 「데브」는 무화과다.', '', 'whisper'),
    N('ameni', '무와 타는 알지? 시중 상에서 알맞은 것을 들고 가서 손님께 드려라.', '', 'tender')], () => { learn('irp'); learn('dab'); go(); }));
}
// v16.6: the order stays above the guest's head until it is served; v18.14 the table names the dishes without their Egyptian
// word, so the player has to remember what 「이르프」, 「무」, 「타」, 「데브」 mean
function askNext(S) { const w = WANT[S.q.want]; if (!w) return; const id = S.q.want; const keep = () => { if (Gm().S().step === 'c2_banquet' && Gm().S().q.want === id && !GG.UI.busy()) bubble(id, w.eg, 6); }; setTimeout(keep, 600); clearInterval(RT.ordT); RT.ordT = setInterval(() => { if (Gm().S().step !== 'c2_banquet' || Gm().S().q.want !== id) { clearInterval(RT.ordT); return; } keep(); }, 5500); GG.UI.quest(); }
function serveTable(S, G) {
  const keys = WANT_ORDER.map(k => WANT[k].item); keys.sort();
  const w0 = WANT[S.q.want]; /* v18.14 the dishes are listed without their Egyptian words: the player has to remember them */
  GG.UI.choose(`무엇을 들고 갈까? · 지금 주문: 「${w0 ? w0.eg : '…'}」`, keys, i => { const it = keys[i]; const w = Object.values(WANT).find(x => x.item === it);
    S.q.carry = it; G.P.carry = w.prop; G.P.carryArms = !!w.arms; G.sfx('pickup'); G.UI.quest(); });
}
for (const id of WANT_ORDER) steps.c2_banquet.talk = Object.assign(steps.c2_banquet.talk || {}, { [id]: (S, G) => serveGuest(S, G, id) });
function serveGuest(S, G, id) {
  const w = WANT[id];
  if (id !== S.q.want) { say([N(id === 'potiphar' ? 'potiphar' : id, id === 'potiphar' ? '손님들부터 모셔라.' : '…나는 아직 괜찮다.')]); return; }
  if (!S.q.carry) { say([EG(id, w.eg, '', 'calm'), T('무엇을 원하는 걸까? 시중 상으로 가서 알맞은 것을 들고 오세요.')]); return; }
  if (S.q.carry !== w.item) { const had = S.q.carry; S.q.carry = null; G.P.carry = null; G.UI.quest(); say([EG(id, '이아! ' + w.eg, '아니! ' + w.ko, 'angry'), T(`가져온 것은 ${had}. 손님은 다른 것을 원해요. 시중 상으로 돌아가 다시 골라 보세요.`)]); return; }
  G.P.carry = null; S.q.carry = null; G.sfx(w.prop === 'jar' || w.prop === 'jarHead' ? 'pour' : 'pickup'); act('pick', 0.8); S.q.served++;
  const praise = { guest1: [EG('guest1', '네페르! 이르프 네페르!', '좋다! 좋은 포도주로군!', 'happy')], guest2: [N('guest2', '…히브리 사람이 따른 물이라. 그래도 정성스럽군.', '', 'cold')],
    guest3: [EG('guest3', '타 네페르! 하하!', '좋은 빵이다! 하하!', 'laugh')], potiphar: [N('potiphar', '…데브. 내가 무화과를 좋아하는 걸 어찌 알았느냐.', '', 'tender')] }[id];
  say(praise, () => { if (S.q.served < 4) { S.q.want = WANT_ORDER[S.q.served]; askNext(S); } else { S.q.want = null; G.UI.quest(); G.checkStep(); } });
}
function banquetEnd(S, G, next) {
  say([N('guest1', '보디발, 이 종은 어디서 구했소? 애굽 말도 서툰 이방인이 손님 마음을 이리 잘 읽다니. 바로의 궁에도 이런 자는 드물 거요.', '', 'happy'),
    N('potiphar', '…요셉. 앞으로 나오너라.'),
    N('potiphar', '오늘부터 너는 내 집의 총무다. 내 집과 내 모든 소유를 네 손에 맡긴다.', '창세기 39:4'),
    T('요셉이 그 주인에게 은혜를 입어 섬기매, 그가 요셉으로 가정 총무를 삼고 자기 소유를 다 그 손에 위임하니', '창세기 39:4'),
    N('ameni', '(눈시울을 붉히며) …네 하나님이 정말 너와 함께 계시는구나.', '', 'tender')], () => { G.setOutfit('josephSteward'); G.sfx('fanfare'); S.q.carry = null; next(); });
}
// c2_manage
function assignPuzzle(S, G) {
  GG.UI.puzzle({ title: '일꾼들에게 일 맡기기', hint1: '이 사람에게 어떤 일이 맞을까요?', okText: '이대로 일 맡기기', doneMsg: '모두에게 알맞은 일을 찾았어요!', hint: '왼쪽의 일꾼을 고르고, 그 사람에게 가장 잘 맞는 일(오른쪽)을 고르세요',
    syms: [{ id: 'cook', t: '요리사 헤누 · 혀가 예민해 맛을 잘 본다', m: 'feast', h: '헤누는 맛을 잘 봐요. 음식과 관계된 일이 좋겠지요?' },
      { id: 'gard', t: '정원지기 앙쿠 · 물길을 손금 보듯 안다', m: 'water', h: '앙쿠는 물길을 잘 알아요.' },
      { id: 'boy', t: '소 치는 아이 파이 · 소들이 졸졸 따른다', m: 'cattle', h: '소들이 따르는 아이에게는…' },
      { id: 'weave', t: '베 짜는 여인 타뮈 · 손끝이 섬세하다', m: 'linen', h: '섬세한 손끝은 무엇을 짜는 데 쓰일까요?' },
      { id: 'scr', t: '서기관 이피 · 글과 셈을 안다 (눈은 침침하다)', m: 'ledger', h: '글과 셈을 아는 사람에게는 기록을 맡겨요. 대신 곳간은 함께 세어 주면 되지요.' }],
    means: [{ id: 'water', t: '밭과 정원 물대기' }, { id: 'feast', t: '잔치 음식 준비' }, { id: 'ledger', t: '곳간 기록 (요셉이 함께 셈)' }, { id: 'cattle', t: '외양간 돌보기' }, { id: 'linen', t: '세마포 짜기' }] },
  () => { say([T('일꾼들은 저마다 잘하는 일을 맡자 신이 나서 일했습니다. 보디발의 집이 하루가 다르게 달라졌습니다.')], () => tick(S, 'assign')); });
}
function quarrel(S, G) {
  const ck = G.npc('cook'), gd = G.npc('gardener'); if (ck) { ck.act = 'point'; ck.face = ck.homeFace = gd ? Math.atan2(gd.x - ck.x, gd.z - ck.z) : ck.face; } if (gd) { gd.act = 'point'; gd.face = gd.homeFace = ck ? Math.atan2(ck.x - gd.x, ck.z - gd.z) : gd.face; } /* v18.35 they stay where the player found them (the cook used to vanish to the pool) */
  say([N('cook', '연못 물을 부엌에 써야겠소! 잔치가 코앞인데 우물만으로는 모자라!', '', 'angry'), N('gardener', '안 되오! 연못 물을 퍼 가면 연꽃이 다 말라 죽소! 마님이 아끼시는 연꽃이란 말이오!', '', 'angry'),
    { n: '요셉', t: '어떻게 해결할까?', choices: [
      { t: '"아침에는 부엌이 우물물을 먼저 쓰고, 연못은 앙쿠가 돌보세요. 그리고 샤두프로 수로 물을 길어 올려 연못을 채웁시다."', ok: true },
      { t: '"헤누, 요리가 더 중요하니 연못 물을 쓰세요."', ok: false, fb: '앙쿠의 얼굴이 굳었습니다. 한쪽 편만 들면 다툼은 끝나지 않아요.' },
      { t: '"둘 다 그만! 오늘은 아무도 물을 쓰지 마시오."', ok: false, fb: '그러면 잔치도 정원도 망가져요. 둘 다 살리는 길은 없을까요?' }] },
    N('gardener', '샤두프로…? 아, 동쪽 담 곁의 그 두레박 장대 말이오? 그거면 수로 물을 금방 퍼 올리겠군!', '', 'happy'), N('cook', '흠… 아침에 우물을 먼저 쓴다면야. 좋소, 총무.', '', 'calm')],
  () => { const c = G.npc('cook'), g = G.npc('gardener'); if (c) { G.npcTo('cook', -10.8, 43.8, Math.PI, false); c.act = 'gather'; } if (g) { G.npcTo('gardener', -18.4, 61.2, -1.6, false); g.act = 'water'; } tick(S, 'quarrel'); });
}
steps.c2_manage.talk.gardener = steps.c2_manage.talk.gardener || ((S, G) => { if (S.q.quarrel) return false; quarrel(S, G); });
function cinBless(S, G, next) {
  cine([
    { cam: [16, hAt(6, 44) + 6, 52], cam2: [12, hAt(6, 44) + 4, 50], look: [6, hAt(6, 44) + 0.6, 44], dur: 7, music: 'j_house', hour: 9.5, t: '그가 요셉에게 자기 집과 그 모든 소유물을 주관하게 한 때부터, 여호와께서 요셉을 위하여 그 애굽 사람의 집에 복을 내리시므로', ref: '창세기 39:5',
      fn: () => { const pl = S.plots; for (let i = 0; i < 8; i++) for (let j = 0; j < 4; j++) pl['pflax:' + i + ',' + j] = { s: 2, c: 'flax', st: 3, g: 0, w: 1 }; G.ENT.plotsDirty = true; } },
    { cam: [16, hAt(9, 76) + 3, 84], look: [9, hAt(9, 76) + 0.8, 76], dur: 6, t: '여호와의 복이 그의 집과 밭에 있는 모든 소유에 미친지라.', ref: '창세기 39:5' },
    { cam: [-26, hAt(-28, 41) + 2.4, 50.5], look: [-29, hAt(-28, 41) + 1.2, 40], dur: 7, t: '주인이 그 소유를 다 요셉의 손에 위임하고, 자기 식료 외에는 간섭하지 아니하였더라.', ref: '창세기 39:6' },
    { fn: () => place('wife', -20.6, 61.6, Math.PI), cam: [-23, hAt(-20, 60) + 1.5, 64.5], look: [-20.6, hAt(-20, 60) + 1.5, 61.6], dur: 6, fov: 0.6, t: '요셉은 용모가 준수하고 아담하였더라.', ref: '창세기 39:6' },
    { cam: [-19.6, hAt(-20, 60) + 1.6, 63.4], look: [-28, hAt(-28, 44) + 1.2, 44], dur: 6, fov: 0.55, t: '그리고 그 모습을, 연못가에서 한 여인이 오래도록 바라보고 있었습니다.' },
  ], next);
}
// c2_tempt3 → the garment (창 39:11–12)
/* v50 one film from the desk to the gate, in the room where he works. The only thing to press is 「뿌리치기」. (It used to be five presses, a chase against
   the clock through the house and three ways to start again: 창 39:12 needs one breath.) */
addPose('atDesk',true,writeLedger,true);
addPose('holdCloak', true, (rig, p, t) => { const u = Math.sin(t * 3.1) * 0.02; bset(rig, B.pelvis, 0.04); bset(rig, B.chest, 0.12 + u); bset(rig, B.head, 0.02); GG.Human.reach(rig, 'L', 'w', [0.041, 1.182, 0.42 - u], 1); GG.Human.reach(rig, 'R', 'w', [-0.074, 1.145, 0.4 - u], 1); }, true);
addPose('pullAway',true,pulledBack);
const LED = {x:-22, z:41.041};
const runHero = (P, a, b, k, v) => { P.x = lerp(a[0], b[0], k); P.z = lerp(a[1], b[1], k); P.y = P.airTop = hAt(P.x, P.z); P.face = Math.atan2(b[0] - a[0], b[1] - a[1]); P.spd = k < 1 ? v : 0; };
function cinGrab(S, G) {
  const x = LED.x, z = LED.z, h = hAt(x, z), J = [-22.5, 42.3], W1 = [-21.62, 42.42], gx = SPOTS.pGate[0], gz = SPOTS.pGate[1], gh = hAt(gx, gz), yh = hAt(-28, 54); S.q.robe = 0; S.q.grab = 1;
  const steps=flightSteps(G,x,z,J,W1,gx,gz);
  cine([
    { fn:steps.desk, each:steps.work, min:1.542, keepFrame: true, cam: [-17.4, h + 1.75, 44.6], cam2: [-18.2, h + 1.65, 44.0], look: [x - 0.7, h + 1.15, z], fov: 0.86, dur: 7, fadeIn: 0.8, music: 'j_dread', t: '그러할 때에 요셉이 시무하러 그 집에 들어갔더니, 그 집 사람은 하나도 거기 없었더라.', ref: '창세기 39:11' },
    { fn:()=>{steps.arrive();G.sfx('step',{vol:.35});}, each:steps.enter, min:4.907, keepFrame: true, cam: [-19.6, h + 1.62, 41.5], cam2: [-19.9, h + 1.6, 41.6], look: [-24.2, h + 1.3, 42.3], fov: 0.74, dur: 5 },
    { fn:steps.leave, each:steps.turn, min:3.147, keepFrame:true, cam:()=>[G.P.x-1.39,h+1.55,G.P.z-.62], look:()=>[G.P.x,h+1.422,G.P.z], fov:.678, dur:3.31, e:'fear' },
    { fn: () => { steps.pull(); G.sfx('rustle', { vol: 0.8 }); GG.haptic && GG.haptic('thud'); }, cut: true, keepFrame: true, cam: [-22.45, h + 1.5, 45.9], cam2: [-22.4, h + 1.47, 45.5], look: [-22.14, h + 1.22, 42.3], fov: .95, dur: 6, shake: 0.18, shakeDecay: 0.7, t: '그 여인이 그 옷을 잡고 가로되, 나와 동침하자', ref: '창세기 39:12', e: 'fear' },
    { keepFrame: true, cam: [-24.3, h + 1.55, 43.7], cam2: [-24.15, h + 1.55, 43.6], look: [-22.26, h + 1.382, 42.35], fov: .823, dur: 4, e: 'fear', sfx: 'heart', ask: [{ t: '뿌리치기', fn: () => { G.sfx('rip'); GG.haptic && GG.haptic('thud'); } }] },
    { fn: () => { RT.pull = 0; S.q.robe = 1; G.setOutfit('josephFled'); cpose(null); G.sfx('whoosh', { vol: 0.8 }); steps.flee(); }, cut:true, keepFrame:true, cam:[-22.5,h+1.45,45.9], look:()=>[Math.max(-23.6,G.P.x+.35),h+1.15,42.3], fov:.9, min:1.864,dur:1.89, shake:.19,shakeDecay:.767,each:steps.out },
    Object.assign(garmentBeat(1, [W1[0] - 0.4, h + 1.0, W1[1]], [W1[0] - 1.7, h + 1.3, W1[1] + 2.4], '요셉이 자기 옷을 그 손에 버리고'), { dur: 3.18, min:3.124, each:steps.out, ref:'창세기 39:12', fn:()=>GG.Audio?.sfx('insight',{pitch:.84,vol:.7}) }),
    { keepFrame: true, cam: () => [-28.633, yh + 1.445, G.P.z + 4.28], look: () => [G.P.x, G.P.y + 1.1, G.P.z], fov: 0.84, dur: 4, t: '도망하여 나가매', ref: '창세기 39:12', each:steps.dust, min:3.967 },
    { each:steps.out,min:1.674, keepFrame: true, cam: [gx + 1.3, gh + 1.35, gz + 7.4], cam2: [gx + 1.0, gh + 1.45, gz + 6.6], look: [gx, gh + 1.35, gz + 4.2], fov: 0.66, dur: 4.6, e: 'sad', fadeOut: 0.8 },
  ], () => { RT.pull = 0; steps.stop(); cpose(null); S.q.robe = 1; if (S.outfit !== 'josephFled') G.setOutfit('josephFled'); G.go('c2_flee'); });
}
// c2_flee done → accused and imprisoned (창 39:13–20)
function cinAccuse(S, G, next) {
  let aside,back,clock;
  const behind=()=>back(GG.Cine.T-clock);
  const hx = -28, hz = 41.6, hh = hAt(hx, hz), gx = SPOTS.pGate[0], gz = SPOTS.pGate[1], gh = hAt(gx, gz);
  cine([
    { fn: () => { S.q.empty = 0; place('wife', -27, 43, 0, { act: 'holdCloak' }); { const p = G.npc('potiphar'), c = G.npc('scribe'); if (p) p.forceVis = false; if (c) c.forceVis = false; } /* (the master is not home yet: 39:16) */ [['cook', -31, 46], ['gardener', -25.8, 47.4], ['maid', -29.4, 47.6], ['neb', -26.2, 48], ['ameni', -32.4, 47]].forEach(([id, x, z]) => place(id, x, z, Math.atan2(-27 - x, 43 - z))); if (Math.hypot(G.P.x-gx,G.P.z-gz)>39) G.teleport(gx,gz+4.2,0); aside=followThrough(G.P,gx+5.36,gz+7.51,.14,4.168,-2.32); }, each:t=>aside(t),
      keepFrame: true, fov: 0.8, cam: [-29.9, hh + 2.1, 52.2], cam2: [-29.2, hh + 1.9, 51.0], look: [-27.4, hh + 1.15, 44], dur: 7, sfx: 'crowd', t: '요셉이 그 옷을 자기 손에 버려두고 도망하여 나감을 보고, 집 사람들을 불러서', ref: '창세기 39:13–14' },
    { fn: () => { const n = G.npc('wife'); if (n) n.act = 'holdCloak'; }, each: () => { const n = G.npc('wife'); if (n) n.act = 'holdCloak'; }, cam: [-25.4, hh + 1.45, 46.2], look: [-27, hh + 1.3, 43], keepFrame: true, dur: 9, fov: 0.7, n: '보디발의 아내', t: '보라! 주인이 히브리 사람을 우리에게 데려다가 우리를 희롱하게 하도다. 그가 나를 겁간코자 내게로 들어오기로 내가 크게 소리질렀더니, 그가 나의 소리질러 부름을 듣고 그 옷을 내게 버려두고 도망하여 나갔느니라!', ref: '창세기 39:14–15', e: 'shout' },
    { cam: [-33.6, hh + 1.5, 48.6], look: [-32.4, hh + 1.5, 47], dur: 5, fov: 0.6, n: '늙은 종 아메니', t: '(…요셉이 그럴 리가 없어. 그 아이는…)', e: 'whisper' },
    { hour: 18.8, each:behind, fn: () => {
        const P=G.P;
        clock=GG.Cine.T;
        back=actorPath(P,[[0,P.x,P.z,0,0],[3,P.x,P.z,0,0],[6.759,gx,gz+2,-.186,-1.837],
          [14.229,gx,gz-12.672,0,-2.093],[20.319,-27.6,49.4,0,0]]);
        place('potiphar', gx, gz + 4, Math.PI, { vis: true }); walkTo('potiphar', -27.3, 44.9, 1.6, () => face('potiphar', -27, 43)); place('pg1', gx - 1.4, gz + 3.6, Math.PI); place('pg2', gx + 1.4, gz + 3.6, Math.PI); G.npcShow('pg1', true); G.npcShow('pg2', true); },
      cam: [gx + 3, gh + 2, gz - 6], look: [gx, gh + 1.3, gz + 1], dur: 6, t: '옷을 곁에 두고 자기 주인이 집으로 돌아 오기를 기다려', ref: '창세기 39:16' },
    { each: () => { behind();const n = G.npc('wife'); if (n) n.act = 'holdCloak'; }, cam: [-25.7, hh + 1.5, 45.3], look: [-27, hh + 1.35, 43], keepFrame: true, fov: 0.68, dur: 8, n: '보디발의 아내', t: '당신이 우리에게 데려온 히브리 종이 나를 희롱코자 내게로 들어 왔기로, 내가 소리질러 불렀더니 그가 그 옷을 내게 버려두고 도망하여 나갔나이다.', ref: '창세기 39:17–18', e: 'cry' },
    { cut: true, each:behind, fn: () => place('potiphar', -27.3, 44.9, Math.PI), look: [-27.3, hh + 1.6, 44.9], dur: 7, fov: 0.6, t: '주인이 그 아내가 자기에게 고하기를 「당신의 종이 내게 이같이 행하였다」 하는 말을 듣고 심히 노한지라.', ref: '창세기 39:19', who: 'potiphar', e: 'angry', cam: [-28.4, hh + 1.5, 43.1] },
    { fn:()=>cpose(null), each:behind, cam: [-28.7, hh + 1.55, 47.5], look: [-27.6, hh + 1.45, 49.4], who: 'hero', dur: 6, e: 'sad', t: '요셉은 아무 말도 하지 않았습니다.' },
    { fn: () => { G.setOutfit('josephPrisoner'); cpose(null); /* v18.14 no shackles */ walkTo('pg1', -28.8, 49.8, 2); walkTo('pg2', -26.4, 49.8, 2); }, cam: [-24.6, hh + 1.8, 46.4], look: [-27.6, hh + 1.2, 49.6], dur: 8,
      t: '요셉의 주인이 그를 잡아 옥에 넣으니, 그 옥은 왕의 죄수를 가두는 곳이었더라. 요셉이 옥에 갇혔으나', ref: '창세기 39:20', fadeOut: 1.6 },
    { black: true, title: '2장 · 왕의 옥', sub: '창세기 39:20–41:14', cam: [-30, 4, 10], look: [-30, 1, 0], dur: 4, fn: () => { stage(S, G); } },
    { hour: 21.4, fn: () => { G.teleport(-18.4, -6.2, Math.PI); cpose(null); G.sfx('door'); }, fadeIn: 1.6, music: 'j_prison',
      cam: [-18.4, hAt(-18.4, -6) + 1.6, -1.6], look: [-18.4, hAt(-18.4, -6) + 1.0, -6.4], dur: 8, t: '「그의 발은 차꼬를 차고, 그의 몸은 쇠사슬에 매였으니」', ref: '시편 105:18' },
  ], () => { ['potiphar', 'scribe'].forEach(id => { const n = G.npc(id); if (n) n.forceVis = undefined; }); GG.Game.musicOverride = null; next(); });
}
