/* 약속의 길 — v32 길동무 (along.js)
   긴 길을 혼자 말없이 걷지 않아요. 성경에 없는 사람(목동 아이, 젊은 서기 …)이 곁에서 나란히 걸으며 말을 걸어요. 게임은 멈추지 않고 자막으로 흘러요.
   · 요셉은 말하지 않고 돌아보며 듣기만 해요 (큰 이야기는 성경만). 멀어지면 말을 멈추고, 다시 가까워지면 이어서 해요.
   · 정해진 곳에 가까워지면 인사하고 돌아가요. `?along=0` 이면 꺼져요. */
'use strict';
(function (G) {
const Game = G.Game, EP = G.EP && G.EP.joseph, A = G.Along = { cur: null }; if (!Game || !EP || !G.Film || !G.Film.on || /[?&]along=0\b/.test(location.search)) return;
const hyp = Math.hypot, S = () => Game.S(), rnd = a => a[Math.floor(Math.random() * a.length)];
const SCRIBE = () => ({ id: 'alScribe', name: '젊은 서기 센누', look: Object.assign({}, EP.looks && EP.looks.scribe || {}, { linenPanel: true, kilt: true, kiltLong: true, bottom: 0xf2ead8, top: 0xf2ead8, hairStyle: 'wig', hair: 0x15100c, bare: false, sleeveless: true, sandal: 0x8a6a40, collar: 0x4a8a9a, build: 0.4, skin: 0xb07448, faceShape: { width: 0.94, jaw: 0.9, eyeOpen: 1.1 } }) });
/* far = he says goodbye after so many metres; lines in order; wait = what he says when left behind; bye = parting words */
const T = {
  p_road: { npc: 'bcYoa', who: '요아', from: [172, 158], far: 62, wait: ['형, 같이 가요!', '헉… 다리가 왜 그렇게 길어요.'],
    lines: ['요셉 형! 저 고갯길까지만 같이 가도 되죠?', '세겜이 며칠 길이라면서요. 혼자 안 무서워요?', '…그 옷 입고 가는 거예요? 멀리서도 형인 줄 다 알겠다.', '저는 예쁘기만 한데. 형님들은 그 옷만 보면 말이 없어져요.', '곡식 단이 절했다는 꿈 있잖아요. 저도 밖에서 다 들었어요.', '그날 밤에 형님들, 불가에서 한마디도 안 했어요.', '그래도 가는 거죠? 아버지가 보내셨으니까.'],
    bye: ['저는 여기까지예요. 양들이 저만 찾거든요.', '빨리 와요, 형! 늑대 얘기 또 해 줄게요!'] },
  c5_patrol: { make: SCRIBE, who: '센누', far: 95, wait: ['총리님, 잠시만요. 두루마리가…!', '걸음이 참 빠르십니다.'],
    lines: ['총리님, 오늘부터 곁에서 적을 서기 센누입니다.', '아침까지 옥에 계시던 분이라고, 온 성읍이 그 이야기뿐입니다.', '칠 년 풍년에 칠 년 흉년… 솔직히 말씀드리면, 서기들 절반은 믿지 않습니다.', '나머지 절반은 무서워하고요. 저는… 적어 두려고 합니다. 맞는지 틀린지 나중에 볼 수 있게요.', '곳간 터는 물이 닿지 않는 높은 자리라야 합니다. 저 앞입니다.'],
    bye: ['감독관이 기다립니다. 저는 붓을 갈아 오겠습니다.'] },
  c6_open: { make: SCRIBE, who: '센누', far: 95, wait: ['총리님, 사람들이 길을 막고 있습니다. 천천히요.'],
    lines: ['총리님. 일곱 해 전에 적어 둔 것을 오늘 아침 다시 펴 보았습니다.', '한 글자도 틀리지 않았습니다.', '강물이 무릎까지밖에 안 옵니다. 제 아버지 밭은 갈라져서 손이 들어갑니다.', '믿지 않던 서기들이 지금 곳간 앞에 제일 먼저 줄을 섰습니다.', '…문을 여시면, 저 사람들 얼굴부터 보십시오. 저는 그걸 적고 싶습니다.'],
    bye: ['저기 다들 모였습니다. 열쇠는 문지기가 가지고 있습니다.'] },
  c6_sell: { make: SCRIBE, who: '센누', far: 95, wait: ['총리님, 같이 가시지요.'],
    lines: ['오늘은 북쪽에서 온 줄이 더 깁니다. 가나안 땅에도 양식이 없답니다.', '말이 안 통해서 통역을 셋이나 더 불렀습니다.', '아까는 한 노인이 은 대신 어린 시절 이야기를 해 주겠다더군요. 받아 적었습니다.', '먼 길을 온 사람들은 발을 보면 압니다. 신이 다 닳았습니다.', '…총리님은 가끔 저 줄 끝을 오래 보시더군요. 기다리는 사람이라도 있으십니까?'],
    bye: ['자리를 마련해 두었습니다. 저는 뒤에서 적겠습니다.'] },
  g6_palace: { npc: 'bcHapu', who: '하푸', far: 44, wait: ['주인님, 같이 가요!'],
    lines: ['주인님! 소문이 벌써 궁까지 갔대요!', '형님이 열한 분이라면서요? 저는 하나도 없는데.', '어제 집 밖에서 우시는 소리를 다 들었어요. 부엌 사람들도 따라 울었어요.', '다친 데가 있으신 줄 알았는데… 기뻐서 우신 거래요. 그런 울음도 있어요?'],
    bye: ['저는 문 앞에서 기다릴게요. 좋은 소식 듣고 오세요!'] } };
const st = { step: '', t: 0, x: 0, z: 0 }; let c = null;
function leave(quiet) { if (!c) return; const n = c.n, made = c.made, id = n.id; Game.npcFollow(id, false); n.beside = 0; n.talking = false; n.d.noTalk = c.nt; n.noTagNow = false; const to = c.home || [c.x0, c.z0]; if (hyp(to[0] - n.x, to[1] - n.z) > 3) Game.npcWalk(id, to[0], to[1], null, 1.7); if (made) setTimeout(() => { const m = Game.npc(id); if (m && !m.follow && !(c && c.n === m)) Game.removeNPC(id); }, 26000); if (n.forceVis) setTimeout(() => { if (!n.follow) n.forceVis = false; }, 26000); c = A.cur = null; if (quiet) G.Film.clear(); }
function join(d) { const P = Game.P; let n = null, made = false; const s = S(); if (d.npc) { n = Game.npc(d.npc); if (!n) return false; if (n.vis === false || hyp(n.x - P.x, n.z - P.z) > 34) { const f = P.face; let q = null; for (const [r, a] of [[7, 2.7], [7, -2.7], [8, 3.14], [5, 2], [5, -2]]) { const x = P.x + Math.sin(f + a) * r, z = P.z + Math.cos(f + a) * r; if (!Game.solidAt(x, z, 0.4)) { q = [x, z]; break; } } if (!q) return false; d.home = [n.x, n.z]; Game.npcTo(n.id, q[0], q[1], f, false); n.forceVis = n.vis = true; } } else { const k = d.make(), f = P.face, W = Game.W(); let q = null; for (const [r, a] of [[6, 2.4], [6, -2.4], [7, 3.1], [5, 1.6], [5, -1.6], [4, 2.8]]) { const x = P.x + Math.sin(f + a) * r, z = P.z + Math.cos(f + a) * r; if (Game.solidAt(x, z, 0.4) || W.inBuilding && W.inBuilding(x, z, 0.4)) continue; q = [x, z]; break; } if (!q) return false; if (Game.npc(k.id)) Game.removeNPC(k.id); n = Game.spawnNPC(Object.assign(k, { x: q[0], z: q[1], face: f, noBond: true, chat: ['적을 것이 많은 날입니다.'] })); made = true; }
  if (!n) return false; c = A.cur = { n, d, i: 0, gap: 1.2, walked: 0, x0: n.x, z0: n.z, home: d.npc ? d.home || [n.x, n.z] : null, made, nt: n.d.noTalk, lost: 0, px: P.x, pz: P.z, bye: -1, side: 1 }; n.wander = null; n.walk = null; n.act = null; n.sit = false; n.beside = 1; n.d.noTalk = true; n.noTagNow = true; Game.npcFollow(n.id, true); (s.flags.along = s.flags.along || {})[s.step] = 1; return true; }
function speak(t) { const n = c.n; n.talking = true; c.say = G.Film.sub(c.d.who, t); if (G.Actor && G.Actor.start) { G.Actor.start(n.name, t); c.say = Math.max(c.say, G.Actor.len(n.name, t) + 0.5); } if (G.UI.onLine) try { G.UI.onLine({ n: n.name, t, along: 1 }); } catch (e) { } }
function tick(dt) { const s = S(); if (Game.mode !== 'play' || !s || Game.EP() !== EP) { if (c) leave(1); return; } const P = Game.P;
  if (st.step !== s.step) { st.step = s.step; st.t = 0; if (c && c.d !== T[s.step]) leave(1); }
  const free = !G.UI.busy() && !(G.Cine && G.Cine.on) && !Game.cineOn && !document.body.classList.contains('misOn') && !(G.Regard && G.Regard.on); if (!free) return; st.t += dt;
  if (!c) { const d = T[s.step]; if (!d || (s.flags.along || {})[s.step] || st.t < 1.2 || P.spd < 0.8 || P.ride || G.DW && G.DW.on() || s.q && s.q.riding) return; if (st.t > 90) return; if (!join(d)) st.t = Math.max(st.t, 0); return; }
  const n = c.n; if (!Game.npc(n.id)) { c = A.cur = null; return; } const d = hyp(P.x - n.x, P.z - n.z); c.walked += Math.min(1, hyp(P.x - c.px, P.z - c.pz)); c.px = P.x; c.pz = P.z;
  if (P.ride) { leave(); return; }
  if (c.say > 0) { c.say -= dt; if (c.say <= 0.1 && G.Dub && G.Dub.speaking) { c.say = 0.1; return; } if (c.say <= 0) { n.talking = false; c.gap = c.bye >= 0 ? 0.5 : 1.1 + Math.random() * 1.3; } return; }
  if (G.Combat && G.Combat.wild().some(a => a.angry && a.st !== 'dead' && a.st !== 'gone' && hyp(a.x - P.x, a.z - P.z) < 14)) return; /* nobody chats with a jackal at his heels */
  if (d > 9) { c.lost += dt; if (c.lost > 2.5 && d < 22 && !c.waited) { c.waited = 1; speak(rnd(c.d.wait)); } if (c.lost > 40) leave(); return; } c.lost = 0; if ((c.gap -= dt) > 0) return; if (d > 5.5) return;
  if (c.bye < 0 && (c.i >= c.d.lines.length ? c.walked > c.d.far * 0.55 || (c.idle = (c.idle || 0) + dt) > 14 : c.walked > c.d.far)) c.bye = 0;
  if (c.bye >= 0) { if (c.bye < c.d.bye.length) speak(c.d.bye[c.bye++]); else leave(); return; }
  if (c.i < c.d.lines.length) speak(c.d.lines[c.i++]); }
const u0 = EP.update; EP.update = function (dt) { const r = u0 ? u0.apply(this, arguments) : undefined; try { tick(typeof dt === 'number' && dt < 1 ? dt : 1 / 60); } catch (e) { console.error('along', e); c = A.cur = null; } return r; }; A.T = T; A.tick = tick; A.leave = leave;
/* he walks at the shoulder, not at the heels */
const C = G.Companion; if (C && C.slot) { const s0 = C.slot; C.slot = function (n) { if (n.beside) { const P = Game.P, f = P.face, ahead = Math.min(0.9, P.spd * 0.22); for (const sd of [n.beside, -n.beside]) { const x = P.x + Math.cos(f) * 1.25 * sd + Math.sin(f) * ahead, z = P.z - Math.sin(f) * 1.25 * sd + Math.cos(f) * ahead; if (!Game.solidAt(x, z, 0.35)) { n.beside = sd; return [x, z]; } } } return s0.apply(this, arguments); }; }
})(window.G);
