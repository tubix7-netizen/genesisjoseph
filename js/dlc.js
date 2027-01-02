/* 약속의 길 — v18.64 조상들의 이야기 (dlc.js) · 두 DLC가 함께 쓰는 틀
   요셉 편을 마치면 고센의 모닥불에서 「조상들의 길」이 열려요. 그 안에서는 야곱이나 아브라함이 되어 걸어요.
   · 「창세기 야곱 편 · 라헬을 위한 일곱 해」(dlc_jacob.js) · 「창세기 아브라함 편 · 약속의 별」(dlc_abraham.js)
   · 고센의 아버지 야곱에게 말을 걸어도 같은 길이 나오고, 세겜 들판의 옛 제단 앞에서는 아브라함의 길로 바로 들어가요.
   v18.64 이야기는 요셉 지도 위의 무대가 아니라 「따로 된 지도」예요(dlcep.js). 들어가면 요셉 편을 저장하고 이야기의 땅을 새로 불러오고,
     나오면 이야기를 저장하고 요셉 편을 그 자리에서 다시 불러와요. 요셉의 가방 · 밤샘 · 날씨 · 부탁은 요셉 편에 그대로 남아 있어요.
   · 화면 오른쪽 위 「이야기에서 나오기」 단추로 언제든 나와요(꿈의 세계의 「현실 세계」 단추와 같은 자리). 한 만큼은 남아요.
   · 이야기 속에서 게임을 끄면, 다음에 「이어하기」로 그 이야기 속에서 다시 시작해요.
   · 이야기 값: 이야기 안에서는 그 이야기의 저장(S.flags.st), 요셉 편에서는 요약(S.flags.dlcSt[key] = { ch, done, best, again }).
   API: G.DLC.add(def) · enter(key) · enterAt(key, 장) · leave(cb) · cur() · st(key) · restart(key) · rename(n) · paths() · tale(이야기) · raisedStone(새 돌) */
'use strict';
(function (G) {
const Game = G.Game, EP = G.EP && G.EP.joseph; if (!Game || !EP) return;
const S = () => Game.S(), P = () => Game.P, sfx = (n, o) => G.Audio && G.Audio.sfx(n, o);
const D = G.DLC = { defs: {} };
const inStory = () => { const E = Game.EP && Game.EP(); return !!(E && E.dlc); };
D.ended = () => { const s = S(); return !!s && !inStory() && s.step === 'j_end'; };
D.cur = () => { const E = Game.EP && Game.EP(); return E && E.dlc ? E.dlcKey : null; };
const epOf = key => 'dlc_' + key;
/* the story's values: inside the story its own save; in Joseph's world the short record of it */
D.st = key => { const s = S(); if (!s || !s.flags) return {}; if (D.cur() === key) return s.flags.st || (s.flags.st = {}); const a = s.flags.dlcSt || (s.flags.dlcSt = {}); return a[key] || (a[key] = {}); };
D.add = function (def) { D.defs[def.key] = def; };
const heroName = (def, st) => typeof def.hero === 'function' ? def.hero(st) : def.hero;
D.rename = n => { const E = Game.EP(); if (E && E.dlc) E.hero = n; };
/* a finished story can be heard again from the start (what was earned stays) */
D.restart = key => { D._fresh = key; };
const lsGet = (id, n) => { try { return JSON.parse(localStorage.getItem('genesisSave_' + id + ((n || Game.slot) > 1 ? '#' + (n || Game.slot) : '')) || 'null'); } catch (e) { return null; } };
function why() { const s = S(), p = P(); if (p.ride || (s.q && s.q.riding)) return '탈것에서 먼저 내려 주세요'; if ((G.Phys && G.Phys.held) || p.carry) return '들고 있는 것을 먼저 내려놓아요'; if ((p.follow || []).length) return '함께 가는 사람이 있을 땐 들어갈 수 없어요'; return null; }
const SUM = ['ch', 'done', 'best', 'again', 'rewarded']; /* what Joseph's save keeps of a story */
D.enter = function (key, at) { const def = D.defs[key]; if (!def || inStory() || !G.EP[epOf(key)]) return; const w = why(); if (w) { G.UI.toast(w); return; }
  const s = S(), restart = D._fresh === key, fresh = restart || !Game.hasSave(epOf(key), Game.slot); D._fresh = null;
  const rec = Object.assign({}, D.st(key)); s.flags.dlcIn = key; if (WAYS.includes(key)) s.flags.dlcCanaan = 1; /* (he has found the way: no notice any more) */ Game.save(true);
  /* a story begun before v18.64 (a stage over Joseph's map) has its whole state in the record: it carries on from there. A restart keeps only what was earned. */
  const old = Object.keys(rec).some(k => SUM.indexOf(k) < 0 && k !== 'kit' && rec[k] !== undefined && rec[k] !== null);
  D._seed = !fresh ? null : restart || !old || rec.done ? { done: rec.done, best: rec.best, again: (rec.again | 0) + (restart ? 1 : 0) } : (() => { const c = JSON.parse(JSON.stringify(rec)); delete c.kit; return c; })();
  D._at = at; sfx('insight', { pitch: 0.8, vol: 0.6 });
  G.UI.fade(() => { try { G.UI.hush && G.UI.hush(); G.UI.clearTags && G.UI.clearTags(); if (G.UI.hint) G.UI.hint(null); Game.start(epOf(key), fresh); G.UI.buildMap && G.UI.buildMap(); } catch (e) { console.error('dlc enter', e); } },
    () => { const st = D.st(key); if (D._introNow && def.intro) try { def.intro(st); } catch (e) { console.error('dlc', e); } D._introNow = 0; G.UI.quest && G.UI.quest(); }); };
/* the story's episode calls this when it has loaded (a new start, a continue, or a reopened tab) */
D.loaded = function (key, s) { G.UI.clearPlace?.(); const def = D.defs[key]; if (!def) return; const E = Game.EP();
  if (D._seed) { s.flags.st = D._seed; D._seed = null; } const st = s.flags.st || (s.flags.st = {});
  { const n = D._at; D._at = undefined; if (n !== undefined && (st.ch | 0) !== n) { for (const k in st) if (SUM.indexOf(k) < 0) delete st[k]; st.ch = n; if (def.at) def.at(st, n); setTimeout(() => Game.save(true), 0); } } /* (straight into one chapter: D.enterAt) */
  if (!s.flags.kitGiven) { s.flags.kitGiven = 1; const k = (def.kit && def.kit(st)) || {}; s.inv = Object.assign({}, k.inv || {}); s.tools = {}; for (const x of k.tools || []) s.tools[x] = true; s.silver = k.silver | 0; s.water = k.water | 0; s.hand = k.hand && s.tools[k.hand] ? k.hand : null; }
  E.hero = heroName(def, st); document.body.classList.add('dlcOn'); document.body.dataset.story=key;
  xb.firstElementChild.textContent=def.exitLabel||'이야기에서 나오기';
  const sp = (def.spawn && def.spawn(st)) || null; if (sp) { Game.teleport(sp[0], sp[1], sp[2] || 0); const p = P(); p.y = p.airTop = Game.W().heightAt(sp[0], sp[1]); }
  if (def.onEnter) try { def.onEnter(st); } catch (e) { console.error('dlc', e); }
  const now = D._introNow = {}; setTimeout(() => { if (D._introNow === now && D.cur() === key) { D._introNow = 0; if (def.intro) try { def.intro(st); } catch (e) { console.error('dlc', e); } G.UI.quest && G.UI.quest(); } }, 900); };
D.leave = function (cb) { const key = D.cur(); if (!key) { cb && cb(); return; } const def = D.defs[key], st = Object.assign({}, D.st(key));
  if (def && def.onLeave) try { def.onLeave(st); } catch (e) { console.error('dlc', e); }
  Game.save(true); sfx('insight', { pitch: 0.7, vol: 0.5 });
  G.UI.fade(() => { try { G.UI.hush && G.UI.hush(); G.UI.clearTags && G.UI.clearTags(); if (G.UI.hint) G.UI.hint(null); G.UI.clearPlace?.(); D._leaving = 1; Game.start('joseph', false); D._leaving = 0; G.UI.buildMap && G.UI.buildMap();
      const s = S(), a = s.flags.dlcSt || (s.flags.dlcSt = {}), o = a[key] || {}; s.flags.dlcIn = null;
      a[key] = { ch: st.ch | 0, done: st.done || o.done, best: Math.max(st.best | 0, o.best | 0), again: st.again | 0, rewarded: o.rewarded };
      if (def?.onReturn) def.onReturn(s, st, a[key]);
      else if (st.done && !o.rewarded) { a[key].rewarded = 1; const f = { jacob: 'dlcJacobDone', abraham: 'dlcAbrahamDone' }[key]; if (f) s.flags[f] = 1; setTimeout(() => { Game.insight && Game.insight(3, def.title); }, 1400); }
      Game.save(true); } catch (e) { D._leaving = 0; console.error('dlc leave', e); } }, () => { G.UI.quest && G.UI.quest(); cb && cb(); }); };
/* a Joseph game saved while inside a story opens in that story */
{ const st0 = Game.start; Game.start = function (epId, fresh, preview) {
    if (epId !== 'joseph' || preview) document.body.classList.remove('dlcOn');
    if (epId === 'joseph' && !fresh && !preview && !D._leaving) { const sv = lsGet('joseph'); const k = sv && sv.flags && sv.flags.dlcIn; if (k && D.defs[k] && G.EP[epOf(k)]) { const r = st0.call(this, epOf(k), !Game.hasSave(epOf(k), Game.slot), false); return r; } }
    if (epId === 'joseph') document.body.classList.remove('dlcOn');
    return st0.apply(this, arguments); }; }
/* a new Joseph game (or a deleted slot) takes its stories with it */
{ const ds0 = Game.deleteSave; Game.deleteSave = function (id, n) { const r = ds0.apply(this, arguments); if (id === 'joseph') for (const k in D.defs) ds0.call(this, epOf(k), n); return r; }; }
/* sleeping inside a story: a quiet night, nothing of Joseph's day turns */
{ const sl0 = Game.sleep; Game.sleep = function () { if (inStory()) { const s = S(); G.UI.fade(() => { s.time = 6.5; P().stam = (G.Vitals && G.Vitals.cap) || 140; if (s.hero) s.hero.hp = s.hero.hpMax; }, () => D.toast('푹 자고 일어났어요')); return; } return sl0.apply(this, arguments); }; }
D.pop = (a, b, c) => (G.UI.pop || G.UI.toast)(a, b, c); D.toast = (a, x) => G.UI.toast(a, x);
/* the map of a story: every place in it is known */
if (G.UI) { const pk0 = G.UI.placeKnown; G.UI.placeKnown = function (p, s) { if (inStory()) return 'seen'; return pk0 ? pk0.apply(this, arguments) : 'seen'; }; }
/* the clock's day: not Egypt's days and Nile seasons, but the story's own (def.dayLabel) */
setTimeout(() => { if (G.UI && G.UI.dayLabel) { const dl0 = G.UI.dayLabel; G.UI.dayLabel = function () { const k = D.cur(); if (k && D.defs[k]) { try { return D.defs[k].dayLabel ? D.defs[k].dayLabel(D.st(k)) : D.defs[k].title.split(' · ')[0]; } catch (e) { return ''; } } return dl0.apply(this, arguments); }; } }, 0);
/* the extras Joseph's map draws on top (notice boards, 「가 본 곳」 of Egypt and Canaan …) belong to his map, not to a story's */
setTimeout(() => { if (G.UI && G.UI.mapExtra) { const mx0 = G.UI.mapExtra; G.UI.mapExtra = function () { if (inStory()) return; return mx0.apply(this, arguments); }; } }, 0);
if (G.DW && G.DW.enter) { const e0 = G.DW.enter; G.DW.enter = function () { if (inStory()) { G.UI.toast('이야기 속에서는 꿈의 세계에 들어갈 수 없어요'); return; } return e0.apply(this, arguments); }; }
/* an old save (v18.59–v18.63) that was inside a story over Joseph's map: Joseph gets his things back and stands where he went in; the story waits */
{ const ol = EP.onLoad; EP.onLoad = function (s) { const r = ol ? ol.apply(this, arguments) : undefined; try { const d = s && s.flags && s.flags.dlc; if (d && d.key) { const b = d.bag || {}, H = s.hero || (s.hero = {});
        if (b.inv) { const a = s.flags.dlcSt || (s.flags.dlcSt = {}), k = a[d.key] || (a[d.key] = {}); k.kit = undefined; s.inv = b.inv || {}; s.tools = b.tools || {}; s.silver = b.silver | 0; s.water = b.water | 0; s.jarMax = b.jarMax || 12; s.quick = b.quick; s.seedSel = b.seedSel; H.weapon = b.weapon; H.ranged = b.ranged; H.armor = b.armor; H.gear = b.gear || {}; const sd = s.side || (s.side = { act: {}, done: {}, track: null }); sd.act = b.act || {}; sd.track = b.track; sd.goal = b.goal; s.wp = b.wp; }
        s.flags.land_dlcj = 0; s.flags.land_dlca = 0; s.outfit = d.o || 'default'; if (d.t) s.time = d.t; s.hand = d.h || null; s.flags.dlc = null; Game.teleport(d.x, d.z, d.f || 0); Game.setOutfit(s.outfit); } } catch (e) { console.error('dlc old save', e); } return r; }; }
/* v18.59 본편을 마치면 가나안 길이 다시 열려요 (세겜 · 헤브론) */
{ const lo = EP.landOf; EP.landOf = function (s) { if (s && s.step === 'j_end') return null; return lo ? lo.apply(this, arguments) : null; }; }
// ------------------------------------------------------------------ 오른쪽 위 「이야기에서 나오기」 (꿈의 세계 「현실 세계」 단추 자리)
const xb = document.createElement('button'); xb.id = 'dlcExit'; xb.className = 'cbtn'; xb.innerHTML = '<span>이야기에서 나오기</span>'; xb.hidden = true;
{ const css = document.createElement('style'); css.textContent = '#dlcExit{position:fixed;right:var(--gr,12px);top:calc(var(--gt,12px) + var(--mw,100px) + 112px);width:auto;height:36px;padding:0 14px;border-radius:18px;font-size:12.5px;z-index:12;background:linear-gradient(135deg,#d8a040,#a86a30);color:#fff;border:1px solid #ffe8b0;box-shadow:0 2px 8px #0005}body.dlcOn #dreamBtn,body.dlcOn #rideBtn,body.dlcOn #seedBtn,body.dlcOn #waterBtn,body.dlcOn #gFood,body.dlcOn #gWarm{display:none!important}'; document.head.appendChild(css); }
setTimeout(() => (document.getElementById('hud') || document.body).appendChild(xb), 0);
xb.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); if (G.UI.busy() || Game.cineOn || !inStory()) return; const def = D.defs[D.cur()];
  G.UI.say([{ n: '', t: `${def && def.backTo ? def.backTo : '요셉의 이야기로 돌아갈까요?'} 여기까지 한 것은 남아요. 다음에 다시 들어오면 이어서 할 수 있어요.`, choices: [{ t: def?.exitLabel || '이야기에서 나오기', then: () => setTimeout(() => D.leave(def && def.afterLeave), 30) }, { t: '조금 더 머물기' }] }], null); });
setInterval(() => { const show = inStory() && Game.mode === 'play' && !Game.cineOn && !(G.Cine && G.Cine.on) && !G.UI.busy(); if (xb.hidden === show) xb.hidden = !show; }, 250);

// ================================================================== 조상들의 길
/* The older stories are offered where old stories are told: at the fire in Goshen (js/fireside.js), by the father, and at the altar near Shechem.
   WAYS: by key and in the order they were lived (D.defs also holds other places: petra, lantern …). A story's definition says
   last (its chapter number after the end) · after (a life that goes on after it) · tales ({ a tale of the fire: its chapter }) · at(st, n) (what chapter n needs when he comes straight into it). */
const WAYS = ['abraham', 'jacob', 'jacob2'], LASTCH = { jacob: 6, abraham: 7 };
D.ways = () => WAYS.filter(k => D.defs[k] && G.EP[epOf(k)]);
const wayName = k => D.defs[k].title.split(' · ').pop();
const ask = (t, choices) => G.UI.say([{ n: '', t, choices }], null), soon = f => () => setTimeout(f, 40);
/* how far he has walked it: under (begun and not at its end, also a second time) · done (the story's own save knows best) */
D.stand = key => { const a = D.st(key), sv = lsGet(epOf(key)), v = (sv && sv.flags && sv.flags.st) || a, ch = v.ch | 0, last = D.defs[key].last ?? LASTCH[key] ?? 1;
  return { ch, last, sv: !!sv, under: ch < last && (!!sv || ch > 0), done: !!(a.done || v.done) }; };
/* the choices for going into a story. go: just before he goes · back: when he thinks better of it */
D.storyChoices = function (key, begin, { go, back } = {}) { const def = D.defs[key], w = D.stand(key), out = [], walk = anew => soon(() => { go && go(); if (anew) D.restart(key); D.enter(key); });
  if (!w.sv && !w.under && !w.done) return [{ t: begin, then: walk(false) }];
  if (w.under) out.push({ t: '이어서 걷기', then: walk(false) }); else if (def.after && w.sv) out.push({ t: def.after, then: walk(false) });
  out.push({ t: '처음부터 다시 걷기', then: !out.length ? walk(true) : soon(() => ask('지금까지 걸은 자취는 지워져요. 처음부터 다시 걸을까요?', [{ t: '처음부터 다시 걷기', then: walk(true) }, { t: '그대로 두기', then: soon(() => back && back()) }])) });
  return out; };
/* the list: one tap goes in; only a story already begun asks how */
D.paths = function (o = {}) { const w = why(); if (w) { G.UI.toast(w); o.back && o.back(); return; }
  ask('아브라함과 야곱의 길이에요. 어느 길을 걸어 볼까요?', D.ways().map(k => ({ t: wayName(k), then: soon(() => { const again = { go: o.go, back: () => D.paths(o) }, L = D.storyChoices(k, '', again), s = D.stand(k);
    if (L.length === 1 && !s.done) L[0].then(); else ask(`「${wayName(k)}」${(wayName(k).charCodeAt(wayName(k).length - 1) - 0xac00) % 28 ? '은' : '는'} ${s.under ? '걷다가 멈춘' : '끝까지 걸은'} 길이에요.`, L.concat([{ t: '다음에', then: soon(again.back) }])); }) })).concat([{ t: '다음에', then: soon(() => o.back && o.back()) }])); };
/* straight into chapter n: after a tale that can be walked. A story under way elsewhere is left alone (tale). */
D.enterAt = (key, n) => D.enter(key, n);
D.tale = k => { if (D.ended()) for (const key of D.ways()) { const n = (D.defs[key].tales || {})[k]; if (n === undefined) continue; const w = D.stand(key); if (!w.under || w.ch === n) return { key, n }; } return null; };
D.why = why;
/* the fire of the camp in Goshen (ep_sources/joseph/e_cine3.js puts it there) */
D.fire = () => { const s = S(); return (s && s.bld || []).find(b => b.name === '고센 모닥불') || null; };
D.atFire = f => { if (!f || !D.ended() || !D.ways().length) return false; const b = D.fire(); return !!b && Math.hypot(b.x - f.x, b.z - f.z) < 1.5; };
// ------------------------------------------------------------------ 고센의 야곱: the second door (his requests come first)
D.jacobOpen = () => D.ended();
{ const lt0 = G.Life.talk; let heard = null; /* the day he last offered a request (a request put off does not shut this door) */
  G.Life.talk = function (id) { if (id !== 'jacob' || !D.jacobOpen() || !D.ways().length || (G.DW && G.DW.on && G.DW.on())) return lt0.apply(this, arguments);
    const m = G.Life.mark('jacob'), day = S().day | 0; if (m && (m !== '!' || heard !== day)) { heard = day; return lt0.apply(this, arguments); }
    const n = Game.npc('jacob'), fin = () => { if (n) n.talking = false; }, p = P(), C = Game.CAM;
    if (n) { n.talking = true; const a = Math.atan2(p.x - n.x, p.z - n.z), off = Math.atan2(Math.sin(C.yaw - a), Math.cos(C.yaw - a)); if (Math.abs(off) < 0.6) C.yaw = a + (off < 0 ? -0.75 : 0.75); } /* (the son does not stand in front of his father) */
    ask('아버지의 지난날을 함께 걸어 볼까요?', [{ t: '조상들의 길 걸어 보기', then: soon(() => D.paths({ go: fin, back: fin })) }, { t: '다른 이야기를 나눠요', then: soon(() => { fin(); lt0.call(G.Life, id); }) }, { t: '다음에', then: fin }]); return true; }; }

// ------------------------------------------------------------------ 길가에 서 있는 것: 세겜의 옛 제단 (창 12:6–7) · 이름 없는 돌
const ALTAR = D.ALTAR = { x: 193.5, z: -5.5, r: 1.3, h: 1.2, ry: 0.3, rz: 0, far: 80, make() { const g = new G.GB(1207); let sd = 7; const r = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  for (let ly = 0; ly < 4; ly++) { const n = 7 - ly, rad = 1.05 - ly * 0.18; for (let i = 0; i < n; i++) { const a = i / n * 6.283 + ly * 0.4; g.sph(0.3 + r() * 0.1, 6, 4, { at: [Math.cos(a) * rad, 0.2 + ly * 0.3, Math.sin(a) * rad], s: [1.15, 0.72, 1], c: [0x9a9284, 0x8a8276, 0xa8a090][i % 3], flat: true, j: 0.08 }); } }
  g.box(1.25, 0.14, 1.25, { at: [0, 1.32, 0], c: 0x8a8276, j: 0.05 }); g.box(0.5, 0.12, 0.14, { at: [0.1, 1.45, 0.05], ry: 0.5, c: 0x4a3a2a }); g.box(0.46, 0.1, 0.12, { at: [-0.12, 1.47, -0.08], ry: -0.7, c: 0x3a2e22 });
  return g; } };
/* a stone set up by hand, 90 cm high, beside the road from Hebron to Shechem, from the prologue on. It has no name and no button; the story 「돌아오는 길」 will tell whose it is.
   raisedStone(true) is the same stone on the day it was raised: clean, no grass. */
const SLAB = [[0.06, 0.07, 1, 0.135], [-0.1, 0.03, -1, 0.15], [1, 0.2, 0.1, 0.25], [-1, 0.05, -0.12, 0.235], [0.42, 0.9, 0.06, 0.53], [-0.85, 0.5, 0.14, 0.42], [0.9, 0.4, -0.1, 0.335], [0.74, 0.1, 0.66, 0.262], [-0.62, 0.04, 0.78, 0.235], [0.66, 0, -0.75, 0.245], [-0.72, 0.1, -0.68, 0.262], [0, -1, 0, 0.66]]; /* a slab split from the hill: faces [x, y, z, how far] */
D.raisedStone = function (fresh) { const g = new G.GB(3520), sin = Math.sin, mix = G.mixHex; let sd = 41; const r = () => (sd = (sd * 16807) % 2147483647) / 2147483647, c = fresh ? 0xe2d6b8 : 0xd2c8ae;
  const at = (u, v) => { const a = -u * 6.2832, t = v * Math.PI, q = sin(t), x = Math.cos(a) * q * 0.26, y = -Math.cos(t) * 0.62, z = sin(a) * q * 0.16; let m = 0; for (const f of SLAB) { const k = (x * f[0] + y * f[1] + z * f[2]) / f[3]; if (k > 0) m += Math.pow(k, 24); } const k = Math.pow(m, -1 / 24) * (1 + 0.026 * sin(a * 3 + y * 9) + 0.02 * sin(a * 5 - y * 21) - 0.09 * Math.exp(-((y - 0.17) * (y - 0.17) + (x - 0.2) * (x - 0.2)) / 0.006)); return [x * k, y * k, z * k]; };
  g.surf(at, 30, 22, { at: [0, 0.29, 0], j: 0, sw: 0, fibre: () => [15, 0, 0], cuv: (u, v) => { const p = at(u, v), e = sin(p[0] * 23 + p[1] * 11) * sin(p[1] * 19 - p[2] * 31 + 1), low = Math.max(0, Math.min(1, (0.05 - p[1]) * 2.6)); let k = mix(c, 0x6e6456, low * 0.6); k = mix(k, 0xfff4da, Math.max(0, p[1] - 0.3) * 0.9); return fresh ? k : e > 0.3 ? mix(k, p[1] > 0.1 ? 0xc79a4a : 0x7d9450, (e - 0.3) * 0.75) : k; } });
  for (let i = 0; i < 6; i++) { const a = i * 1.047 + 0.3 * r(), k = 0.11 + r() * 0.07; G.boulder(g, null, r, { at: [Math.cos(a) * 0.36, 0.02, sin(a) * 0.27], s: [k * 1.25, k * 0.8, k], ry: r() * 6, c: [0xb8ac92, 0xa89c84, 0xc4b89c][i % 3], moss: fresh ? 0 : 0.35, nu: 9, nv: 5 }); }
  if (!fresh) for (let i = 0; i < 44; i++) { const a = r() * 6.2832, d = 0.9 + r() * 0.35, x = Math.cos(a) * 0.4 * d, z = sin(a) * 0.31 * d, h = 0.16 + r() * 0.24, w = 0.011 + r() * 0.006, l = 0.06 + r() * 0.12, q = a + (r() - 0.5) * 1.6, ux = -sin(q) * w, uz = Math.cos(q) * w, b = [x - ux, -0.06, z - uz], e = [x + ux, -0.06, z + uz], t = [x + Math.cos(q) * l, h, z + sin(q) * l], o = { c: [0x5f9238, 0x78a644, 0x8fb04c][i % 3], j: 0.06 }; g.tri(b, t, e, o); g.tri(b, e, t, o); } /* grass round the foot */
  return g; };
const STONE = D.STONE = { x: 196.5, z: 65.5, r: 0.34, h: 0.9, ry: -1.1, rz: 0.1, far: 70, make: () => D.raisedStone() };
const STAND = [ALTAR, STONE];
{ const pb = EP.build; EP.build = function (W) { if (pb) pb.apply(this, arguments); for (const q of STAND) try { W.addCol({ x: q.x, z: q.z, r: q.r, y1: W.heightAt(q.x, q.z) + q.h }); } catch (e) { console.error('dlc stone', e); } }; }
{ const dyn0 = EP.dyn; EP.dyn = function (list) { if (dyn0) dyn0.apply(this, arguments); if (Game.mode !== 'play' || (G.Byblos && G.Byblos.inBy && G.Byblos.inBy()) || (G.DW && G.DW.on && G.DW.on())) return; const p = P();
    for (const q of STAND) { if (Math.hypot(q.x - p.x, q.z - p.z) > q.far) continue; if (!q.d) q.d = { mesh: G.R.mesh(q.make()), m: G.m4(), outline: true }; G.m4trs(q.d.m, q.x, Game.W().heightAt(q.x, q.z), q.z, q.ry, 0, q.rz, 1, 1, 1); list.push(q.d); } }; }
const FIRE = '고센 모닥불';
(EP.places = EP.places || []).push({ n: '세겜 · 아브라함의 옛 제단', x: ALTAR.x, z: ALTAR.z, when: () => D.ended() },
  { n: FIRE, get x() { const f = D.fire(); return f ? f.x : 1e6; }, get z() { const f = D.fire(); return f ? f.z : 1e6; }, when: () => D.ended() && !!D.fire() });
Game.CTX.push(function (s) { const p = P(); if (D.cur() || p.ride || p.act || Game.cineOn || G.UI.busy() || (s.q && s.q.riding) || (G.Byblos && G.Byblos.inBy && G.Byblos.inBy())) return null; const d = Math.hypot(ALTAR.x - p.x, ALTAR.z - p.z); if (d > 3.2) return null;
  if (!D.ended()) return [{ d: d - 0.4, label: '옛 돌 제단 · 증조할아버지 아브라함이 쌓았대요', disabled: true, x: ALTAR.x, z: ALTAR.z, y: 1.2, key: 'dlcAltar' }];
  return [{ d: d - 0.6, label: '아브라함의 제단 앞에 서기', x: ALTAR.x, z: ALTAR.z, y: 1.2, key: 'dlcAltar', noMagnet: true, use: () => {
    G.UI.say([{ n: '', t: '세겜 땅 모레 상수리나무 곁, 풀에 덮인 돌 제단입니다. 증조할아버지 아브라함이 이 땅에 처음 들어와 쌓은 제단입니다. 「내가 이 땅을 네 자손에게 주리라」(창 12:7).' },
      { n: '', t: '아브라함이 걸은 길을 걸어 볼까요?', choices: D.storyChoices('abraham', '아브라함의 길 걸어 보기').concat([{ t: '조용히 기도하고 돌아서기', then: () => { P().emote = { k: 'pray', t: 0, dur: 3 }; G.Vitals && G.Vitals.mindGain && G.Vitals.mindGain(10); } }]) }], null); } }]; });
/* after the end: one notice, and the fire is on the map (so a missed notice costs nothing) */
{ const up0 = EP.update; let tT = 3; EP.update = function (dt, s) { const r = up0 ? up0.apply(this, arguments) : undefined; if (!s || (tT -= dt) > 0) return r; tT = 4; try { if (D.ended() && Game.mode === 'play' && !G.UI.busy() && !Game.cineOn && D.fire()) { if (G.MapFog && !(s.flags.mapKnown || {})[FIRE]) G.MapFog.markName(FIRE, 'heard', true);
      if (!s.flags.dlcCanaan) { s.flags.dlcCanaan = 1; (G.UI.pop || G.UI.toast)('조상들의 길', '고센의 모닥불에 앉으면 아브라함과 야곱의 길을 걸어 볼 수 있어요.', 'star'); } } } catch (e) { } return r; }; }
/* 발자취: what has been walked of them (at the very end: the groups' rewards are kept by their number) */
addEventListener('DOMContentLoaded', () => setTimeout(() => { const T = G.Trail && G.Trail.GROUPS; if (!T) return; const at = k => s => { const a = ((s && s.flags && s.flags.dlcSt) || {})[k] || {}; return a.done ? 99 : a.ch | 0; };
  T.push({ t: '조상들의 길', on: () => D.ended(), list: D.ways().map(k => ({ id: 'way_' + k, n: wayName(k), h: '고센의 모닥불에 앉으면 걸어 볼 수 있어요', v: at(k), max: D.defs[k].last ?? LASTCH[k] ?? 1 })) }); }, 0));
/* helpers the two stories share */
D.Ln = (n, t, e, ref) => ({ n, t, e, ref }); D.T = (t, ref) => ({ n: '', t, ref });
D.card = (kick, title, t, ref) => ({ kick, title, t, ref });
})(window.G);
