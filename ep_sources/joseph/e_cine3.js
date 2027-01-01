
// =================================================================== v16.7 7장 형제들 · 8장 고센 땅 (창세기 42:9 – 47:12)
/* The story no longer stops when the brothers bow. 7장: 정탐꾼 누명 → 시므온을 묶어 둠 → 자루에 은을 도로 넣음 → 옥의 시므온 →
   야곱이 베냐민을 보냄(유다의 담보) → 요셉의 집 잔치(나이 순서 자리 · 베냐민의 다섯 배 몫) → 은잔 → 유다의 간청 → 「나는 요셉이라」.
   8장: 아버지께 보낼 수레와 선물 → 브엘세바의 밤 → 고센에서 아버지를 맞음 → 바로 앞에서(목자라 하라) → 고센에 정착.
   After that the free journey (j_end) adds 고센 마을: Jacob's tents, the brothers, sheep — and their side requests (IF). */
const GOSHEN = [78, 56];
const BRO11 = ['reuben', 'simeon', 'levi', 'judah', 'dan', 'naphtali', 'gad', 'asher', 'issachar', 'zebulun', 'benjamin2'];
const AGE = { reuben: '레아의 맏아들', simeon: '레아의 둘째', levi: '레아의 셋째', judah: '레아의 넷째', dan: '빌하의 첫째', naphtali: '빌하의 둘째', gad: '실바의 첫째', asher: '실바의 둘째', issachar: '레아의 다섯째', zebulun: '레아의 여섯째', benjamin2: '라헬의 둘째, 막내' };
const grown = id => { const L0 = LOOK[id] || LOOK.man; return Object.assign({}, L0, { beard: L0.beard === 'none' ? 'short' : 'long', beardCol: L0.beardCol || L0.hair, build: (L0.build || 1) * 1.04 }); };
const ageBrothers = () => { for (const id of BRO) { const n = Gm().npc(id); if (n && !n.d.grown) npcSet(id, { look: grown(id), grown: 1 }); } };
for (const n of npcs) { if (n.id === 'jacob' || n.id === 'benjamin2') { const s0 = n.show; n.show = S => s0(S) || !!S.q.goshen || !!S.q.famShow; } }
const GH = () => hAt(GOSHEN[0], GOSHEN[1]);
const hide = ids => ids.forEach(id => { const n = Gm().npc(id); if (n) n.forceVis = false; });
const showAt = (id, x, z, f, o) => place(id, x, z, f, Object.assign({ vis: true }, o || {}));
const brosRow = (x, z, f, ids, gap) => (ids || BRO).forEach((id, i) => showAt(id, x + (i % 6) * (gap || 1.5) - 3.6, z + Math.floor(i / 6) * 1.6, f));
const G7GRAN = [16, -58], G7HOUSE = [SPOTS.josephHouse[0], SPOTS.josephHouse[1] + 6], /* the courtyard in front of the house */ G7YARD = SPOTS.yard, G7HEB = SPOTS.jacobTent;
const atHouse = S => { S.q.broShow = 1; S.q.famShow = 1; ageBrothers(); const [hx, hz] = G7HOUSE; BRO11.forEach((id, i) => showAt(id, hx - 4 + (i % 6) * 1.6, hz + 4 + Math.floor(i / 6) * 1.5, Math.PI)); };

function cinSpies(S, G, next) { const [gx, gz] = G7GRAN, gh = hAt(gx, gz), jx = gx, jz = gz - 1.6;
  cine([
    { hour: 10, fn: () => { ageBrothers(); S.q.broShow = 1; G.teleport(jx, jz, 0); brosRow(gx, gz + 4, Math.PI); },
      cam: [gx + 6, gh + 2.2, gz + 9], look: [gx, gh + 1.2, gz + 3], dur: 6, music: 'j_mourn', t: '요셉이 그들에게 대하여 꾼 꿈을 생각하고 그들에게 이르되,', ref: '창세기 42:9' },
    { cam: [jx + 1.4, gh + 1.7, jz + 1.2], look: [jx, gh + 1.6, jz], dur: 6, n: '요셉', t: '너희는 정탐들이라. 이 나라의 틈을 엿보려고 왔느니라.', ref: '창세기 42:9', e: 'cold' },
    { cam: [gx - 2, gh + 1.3, gz + 1.8], look: [gx - 0.6, gh + 1.1, gz + 4], dur: 8, n: '유다', t: '내 주여 아니니이다. 우리는 다 한 사람의 아들로서 독실한 자니, 종들은 정탐이 아니니이다. 주의 종 우리들은 십이 형제로서 가나안 땅 한 사람의 아들들이라. 말째 아들은 오늘 아버지와 함께 있고 또 하나는 없어졌나이다.', ref: '창세기 42:10–13', e: 'fear' },
    { cam: [jx + 0.9, gh + 1.7, jz + 1.1], look: [jx, gh + 1.6, jz], dur: 8, fov: 0.55, n: '요셉', t: '나는 하나님을 경외하노니 너희는 이같이 하여 생명을 보전하라 너희가 독실한 자이면 너희 형제중 한 사람만 그 옥에 갇히게 하고 너희는 곡식을 가지고 가서 너희 집들의 주림을 구하고, 너희 말째 아우를 내게로 데리고 오라.', ref: '창세기 42:18–20', e: 'cold' },
    { cam: [gx + 2.2, gh + 1.4, gz + 6.2], look: [gx, gh + 1.2, gz + 4.2], dur: 10, n: '형들', t: '우리가 아우의 일로 인하여 범죄하였도다. 그가 우리에게 애걸할 때에 그 마음의 괴로움을 보고도 듣지 아니하였으므로 이 괴로움이 우리에게 임하도다.', ref: '창세기 42:21', e: 'sad' }, /* v18.42 the brothers' confession (the pit scene's foreshadowing comes home) */
    { cam: [gx + 2.6, gh + 1.4, gz + 6.8], look: [gx, gh + 1.2, gz + 4.2], dur: 9, n: '르우벤', t: '내가 너희더러 그 아이에게 득죄하지 말라고 하지 아니하였느냐? 그래도 너희가 듣지 아니하였느니라. 그러므로 그의 피 값을 내게 되었도다.', ref: '창세기 42:22', e: 'sad' },
    { fn: () => cpose('weep', 6), cam: [jx - 3, gh + 1.5, jz - 2.4], look: [jx, gh + 1.4, jz], dur: 7, t: '피차간에 통변을 세웠으므로 그들은 요셉이 그 말을 알아 들은줄을 알지 못하였더라. 요셉이 그들을 떠나 가서 울고,', ref: '창세기 42:23–24' },
    { fn: () => { cpose(null); const n = G.npc('simeon'); if (n) { n.act = 'bound'; } }, cam: [gx - 0.6, gh + 1.6, gz + 1.4], look: [gx - 1.5, gh + 0.9, gz + 4], dur: 7, t: '다시 돌아와서 그들과 말하다가 그들 중에서 시므온을 취하여 그들의 목전에서 결박하고', ref: '창세기 42:24' },
  ], () => { const n = G.npc('simeon'); if (n) n.act = null; GG.UI.quest(); next && next(); });
}
function cinDepart(S, G, next) { const [gx, gz] = G7GRAN, gh = hAt(gx, gz);
  cine([
    { fn: () => { hide(['simeon']); BRO.filter(id => id !== 'simeon').forEach((id, i) => walkTo(id, gx + 30 + i, gz + 40, 1.6)); }, cam: [gx + 6, gh + 3, gz + 6], look: [gx + 14, gh + 1, gz + 18], dur: 7, music: 'j_mourn',
      t: '그들이 곡식을 나귀에 싣고 그곳을 떠났더니 한 사람이 객점에서 나귀에게 먹이를 주려고 자루를 풀고 본즉 그 돈이 자루 아구에 있는지라.', ref: '창세기 42:26–27' },
    { fn: () => { S.q.heb2 = 1; place('jacob', G7HEB[0], G7HEB[1] + 2.6, 0); npcSet('jacob', { look: LOOK.jacobMourn }); place('reuben', G7HEB[0] - 1.2, G7HEB[1] + 4.6, Math.PI, { vis: true }); /* v18.34 Reuben is there to speak */ }, cam: [G7HEB[0] + 3.4, hAt(G7HEB[0], G7HEB[1]) + 1.6, G7HEB[1] + 6.4], look: [G7HEB[0], hAt(G7HEB[0], G7HEB[1]) + 1.3, G7HEB[1] + 2.6], dur: 8,
      n: '야곱', t: '너희가 나로 나의 자식들을 잃게 하도다. 요셉도 없어졌고 시므온도 없어졌거늘 베냐민을 또 빼앗아 가고자 하니, 이는 다 나를 해롭게 함이로다.', ref: '창세기 42:36', e: 'weary' },
    /* v18.34 Reuben's pledge (42:37), so Judah's later pledge (43:9) reads against it: words offered vs. himself offered */
    { cam: [G7HEB[0] + 0.6, hAt(G7HEB[0], G7HEB[1]) + 1.55, G7HEB[1] + 3.2], look: [G7HEB[0] - 1.2, hAt(G7HEB[0], G7HEB[1]) + 1.5, G7HEB[1] + 4.6], dur: 7, n: '르우벤', t: '내가 그를 아버지께로 데리고 오지 아니하거든 나의 두 아들을 죽이소서. 그를 내 손에 맡기소서…', ref: '창세기 42:37' },
    { cam: [G7HEB[0] + 1.6, hAt(G7HEB[0], G7HEB[1]) + 1.6, G7HEB[1] + 4.6], look: [G7HEB[0], hAt(G7HEB[0], G7HEB[1]) + 1.4, G7HEB[1] + 2.6], dur: 6, n: '야곱', t: '내 아들은 너희와 함께 내려가지 못하리니, 그의 형은 죽고 그만 남았음이라.', ref: '창세기 42:38', e: 'sad' },
  ], () => { S.q.heb2 = 0; S.q.broShow = 0; npcSet('jacob', { look: LOOK.jacob }); BRO.forEach(id => { const n = G.npc(id); if (n) n.forceVis = undefined; }); next && next(); });
}
function cinJudahPledge(S, G, next) { const hh = hAt(G7HEB[0], G7HEB[1]);
  cine([
    { hour: 8, fn: () => { S.q.heb2 = 1; brosRow(G7HEB[0], G7HEB[1] + 5, Math.PI, BRO.filter(id => id !== 'simeon')); place('jacob', G7HEB[0], G7HEB[1] + 2.6, 0); npcSet('jacob', { look: LOOK.jacobMourn }); },
      cam: [G7HEB[0] + 5, hh + 2.6, G7HEB[1] + 10], look: [G7HEB[0], hh + 1.2, G7HEB[1] + 3], dur: 7, music: 'j_mourn', t: '그 땅에 기근이 심하고, 그들이 애굽에서 가져온 곡식을 다 먹으매', ref: '창세기 43:1–2' },
    { cam: [G7HEB[0] - 1.6, hh + 1.5, G7HEB[1] + 5.4], look: [G7HEB[0] - 0.6, hh + 1.5, G7HEB[1] + 4.8], dur: 9, n: '유다', t: '저 아이를 나와 함께 보내시면 우리가 곧 가리니, 그러면 우리와 아버지와 우리 어린 것들이 다 살고 죽지 아니하리이다. 내가 그의 몸을 담보하오리니 아버지께서 내 손에 그를 물으소서…', ref: '창세기 43:8–9', e: 'solemn' },
    { cam: [G7HEB[0] + 1.4, hh + 1.6, G7HEB[1] + 4.6], look: [G7HEB[0], hh + 1.5, G7HEB[1] + 2.6], dur: 9, n: '야곱', t: '그러할진대 이렇게 하라. 너희는 이 땅의 아름다운 소산을 그릇에 담아가지고 내려가서 그 사람에게 예물을 삼을지니 곧 유향 조금과 꿀 조금과 향품과 몰약과 비자와 파단행이니라.', ref: '창세기 43:11', e: 'weary' },
    { cam: [G7HEB[0] + 2.8, hh + 1.4, G7HEB[1] + 3.4], look: [G7HEB[0], hh + 1.5, G7HEB[1] + 2.6], dur: 7, n: '야곱', t: '전능하신 하나님께서 그 사람 앞에서 너희에게 은혜를 베푸사, 그 사람으로 너희 다른 형제와 베냐민을 돌려보내게 하시기를 원하노라. 내가 자식을 잃게 되면 잃으리로다.', ref: '창세기 43:14', e: 'weary' },
  ], () => { S.q.heb2 = 0; npcSet('jacob', { look: LOOK.jacob }); next && next(); });
}
function cinFeast(S, G, next) { const [hx, hz] = G7HOUSE, hh = hAt(hx, hz + 4);
  cine([
    { hour: 12, fn: () => { G.teleport(hx, hz + 1.2, 0); S.q.broShow = 1; BRO11.forEach((id, i) => showAt(id, hx - 6 + (i % 6) * 2.2, hz + 6 + Math.floor(i / 6) * 2, Math.PI)); },
      cam: [hx + 7, hh + 2.6, hz + 12], look: [hx, hh + 1.2, hz + 6], dur: 7, music: 'j_finale', t: '요셉이 베냐민이 그들과 함께 있음을 보고 청지기에게 이르되, 「이 사람들을 집으로 인도해 들이고 짐승을 잡고 준비하라. 이 사람들이 오정에 나와 함께 먹을 것이니라」', ref: '창세기 43:16' },
    { cam: [hx + 1.8, hh + 1.6, hz + 3.2], look: [hx + 0.4, hh + 1.4, hz + 6.2], dur: 7, fov: 0.55, n: '요셉', t: '너희 아버지 너희가 말하던 그 노인이 안녕하시냐? 지금까지 생존하셨느냐?', ref: '창세기 43:27' },
    { fn: () => { BRO11.forEach((id, i) => { const n = G.npc(id); if (n) n.emote = { k: 'prostrate', t: -i * 0.1, dur: 7, amb: true }; }); }, cam: [hx - 4, hh + 2.4, hz + 2], look: [hx - 1, hh + 0.5, hz + 6.5], dur: 7, n: '유다', t: '주의 종 우리 아비가 평안하고 지금까지 생존하였나이다.', ref: '창세기 43:28' },
    { fn: () => BRO11.forEach(id => { const n = G.npc(id); if (n) n.emote = null; }), cam: [hx + 4.2, hh + 1.5, hz + 8.8], look: [hx + 4.4, hh + 1.3, hz + 8], dur: 7, n: '요셉', t: '너희가 내게 말하던 너희 작은 동생이 이냐? …소자여, 하나님이 네게 은혜 베푸시기를 원하노라.', ref: '창세기 43:29' },
    { fn: () => { G.teleport(hx + 13, hz - 1, -Math.PI / 2); cpose('weep', 8); }, cam: [hx + 10.8, hAt(hx + 13, hz - 1) + 1.5, hz + 0.6], look: [hx + 13, hAt(hx + 13, hz - 1) + 1.4, hz - 1], dur: 8, fadeIn: 0.6,
      t: '요셉이 아우를 인하여 마음이 타는듯 하므로 급히 울곳을 찾아 안방으로 들어가서 울고, 얼굴을 씻고 나와서 그 정을 억제하고 음식을 차리라 하매', ref: '창세기 43:30–31' },
  ], () => { cpose(null); G.teleport(hx, hz + 1.2, 0); next && next(); });
}
function cinMarvel(S, G, next) { const [hx, hz] = G7HOUSE, hh = hAt(hx, hz + 4);
  cine([
    /* v18.55 three tables (창 43:32): Joseph alone, the brothers together, the Egyptians who ate with him apart */
    { fn: () => { BRO11.forEach((id, i) => showAt(id, hx - 6 + i * 1.2, hz + 7, Math.PI, { sit: true, act: 'eat' })); G.teleport(hx, hz + 3.4, 0); cpose('sitg', 40, true); showAt('steward2', hx + 8, hz + 4.6, -Math.PI / 2, { sit: true, act: 'eat' }); },
      cam: [hx - 9, hh + 3.2, hz + 2.6], look: [hx + 1, hh + 0.8, hz + 5.4], dur: 9, music: 'j_finale',
      t: '그들이 요셉에게 따로 하고 그 형제들에게 따로 하고 배식하는 애굽 사람에게도 따로 하니 애굽 사람은 히브리 사람과 같이 먹으면 부정을 입음이었더라.', ref: '창세기 43:32' },
    { fn: () => BRO11.forEach((id, i) => showAt(id, hx - 6 + i * 1.2, hz + 7, Math.PI, { sit: true, act: 'eat' })), cam: [hx + 8, hh + 2.6, hz + 11], look: [hx, hh + 0.9, hz + 7], dur: 8, music: 'j_finale',
      t: '그들이 요셉의 앞에 앉되 그 장유의 차서대로 앉히운바 되니 그들이 서로 이상히 여겼더라.', ref: '창세기 43:33' },
    { cam: [hx + 6.6, hh + 1.3, hz + 5], look: [hx + 6, hh + 0.9, hz + 7], dur: 8, t: '요셉이 자기 식물로 그들에게 주되 베냐민에게는 다른 사람보다 오배나 주매, 그들이 마시며 요셉과 함께 즐거워하였더라.', ref: '창세기 43:34' },
  ], () => { cpose(null); BRO11.forEach(id => { const n = G.npc(id); if (n) { n.sit = false; n.act = null; } }); { const st = G.npc('steward2'); if (st) { st.sit = false; st.act = null; } } next && next(); });
}
function cinCup(S, G, next) { const cx = 34, cz = -30, ch = hAt(cx, cz), [hx, hz] = G7HOUSE, hh = hAt(hx, hz + 4);
  cine([
    { hour: 6, fn: () => { BRO11.forEach((id, i) => showAt(id, cx + (i % 6) * 1.6 - 4, cz + Math.floor(i / 6) * 1.8, 0.6)); showAt('steward2', cx - 3, cz - 6, 0.4); },
      cam: [cx + 8, ch + 3, cz - 8], look: [cx, ch + 1.2, cz], dur: 7, music: 'j_mourn', t: '개동시에 사람들과 그 나귀를 보내니라. 그들이 성에서 나가 멀리 가기 전에, 청지기가 그들의 뒤를 따라 미쳐', ref: '창세기 44:3–6' },
    { fn: () => { const n = G.npc('benjamin2'); if (n) n.act = 'kneelRest'; }, cam: [cx + 4.4, ch + 1.4, cz + 3.2], look: [cx + 4, ch + 0.8, cz + 1.8], dur: 8, t: '그들이 각각 급히 자루를 땅에 내려놓고 각기 푸니, 그가 나이 많은 자에게서부터 시작하여 나이 적은 자에게까지 수탐하매 잔이 베냐민의 자루에서 발견된지라.', ref: '창세기 44:11–12' },
    { fn: () => BRO11.forEach((id, i) => { const n = G.npc(id); if (n) n.emote = { k: 'weep', t: -i * 0.1, dur: 9, amb: true }; }), cam: [cx - 3, ch + 2.2, cz + 5], look: [cx, ch + 1, cz + 0.6], dur: 6, t: '그들이 옷을 찢고 각기 짐을 나귀에 싣고 성으로 돌아오니라.', ref: '창세기 44:13' },
    { fn: () => { G.teleport(hx, hz + 1.2, 0); BRO11.forEach((id, i) => { const n = showAt(id, hx - 5 + (i % 6) * 2, hz + 5 + Math.floor(i / 6) * 1.6, Math.PI); if (n) n.emote = { k: 'prostrate', t: -i * 0.08, dur: 10, amb: true }; }); hide(['steward2']); },
      cam: [hx + 5, hh + 2.4, hz + 9], look: [hx, hh + 0.6, hz + 5], dur: 7, fadeIn: 0.8, t: '유다와 그 형제들이 요셉의 집에 이르니 요셉이 오히려 그곳에 있는지라. 그 앞 땅에 엎드리니', ref: '창세기 44:14' },
    { cam: [hx + 1.6, hh + 1.2, hz + 4], look: [hx + 0.4, hh + 0.8, hz + 3.2], dur: 9, n: '유다', t: '하나님이 종들의 죄악을 적발하셨으니 우리와 이 잔이 발견된 자가 다 내 주의 종이 되겠나이다.', ref: '창세기 44:16', e: 'cry' }, /* v18.42 Judah's confession */
  ], () => { BRO11.forEach(id => { const n = G.npc(id); if (n) n.emote = null; }); next && next(); });
}
// When Judah offers to stay, his hand comes to his chest. The other
// stays on his thigh. Between phrases the shot is allowed to rest.
addPose('pleadFamily',false,(r,p,t)=>{
  MP.kneelRest(r,p,t);
  const u=GG.Cine.t,v=beatWindow(u,.521,1.667,4.69,6.363),b=sst(5.181,7.34,u),rise=sst(7.764,8.694,u);
  bset(r,B.chest,.077+.16*b-.107*rise,-.121*v,.056*v);
  bset(r,B.head,-.22+.487*b-.377*rise,-.04-.129*v,-.055*v);
  handIK(r,'R',-.073,.639,.229,.94*v);
  handIK(r,'L',.179,.222,.264,.82);
},true);
function cinPlea(S, G, next) { const [hx, hz] = G7HOUSE, hh = hAt(hx, hz + 4), jd = () => G.npc('judah'), as = G.npc('asenath'), av = as && as.forceVis; /* (she stood half cut off at the edge of his close take) */
  cine([
    { fn:()=>{
        BRO11.forEach(id=>{const n=G.npc(id);if(n)n.act='kneelRest';});
        if(jd())showAt('judah',hx+.441,hz+3.2,Math.PI+.173,{act:'kneelRest'});
      },actorId:'judah',address:'hero',keepFrame:true,
      cam:[hx+1.995,hh+1.331,hz+1.96],cam2:[hx+1.877,hh+1.267,hz+2.049],
      look:[hx+.407,hh+.759,hz+3.163],fov:.717,dur:9, music: 'j_mourn',
      n: '유다', t: '내 주여, 청컨대 종으로 내 주의 귀에 한 말씀을 고하게 하소서. … 아비의 생명과 아이의 생명이 서로 결탁되었거늘,', ref: '창세기 44:18, 30', e: 'cry' },
    { actorId:'judah',address:'hero',reaction:'hero',keepFrame:true,
      cam:[hx+1.38,hh+1.462,hz+3.51],cam2:[hx+1.189,hh+1.493,hz+3.296],
      look:[hx+.032,hh+1.394,hz+1.203],fov:.598,dur:9,n:'유다', t: '아이의 없음을 보고 죽으리니, 이같이 되면 종들이 주의 종 우리 아비의 흰 머리로 슬피 음부로 내려가게 함이니이다.', ref: '창세기 44:31', e: 'cry' },
    { actorId:'judah',address:'hero',keepFrame:true,
      fn:()=>{if(jd())jd().act='pleadFamily';},
      cam:[hx+1.352,hh+1.118,hz+1.629],cam2:[hx+1.241,hh+1.023,hz+1.792],
      look:[hx+.416,hh+.788,hz+3.192],fov:.689,dur:9,n:'유다', t: '주의 종으로 아이를 대신하여 있어서 주의 종이 되게 하시고 아이는 형제와 함께 도로 올려 보내소서. 내가 어찌 아이와 함께 하지 아니하고 내 아비에게로 올라 갈 수 있으리이까.', ref: '창세기 44:33–34', e: 'cry' },
    { fn:()=>{GG.Gaze?.at(G.P,jd(),6.4);if(as)as.forceVis=false;},keepFrame:true,
      cam:[hx+1.02,hh+1.56,hz+2.49],look:[hx+.03,hh+1.46,hz+1.21],dur:7,fov:.56,t:'스무 해 남짓 전, 아우 요셉을 팔자고 했던 유다가 이제 아우 베냐민을 위해 자기를 내어 주고 있었습니다.', ref: '창세기 37:26–27; 44:33' },
  ],()=>{if(as)as.forceVis=av;BRO11.forEach(id=>{const n=G.npc(id);if(n)n.act=null;}); next?.();});
}
function cinIAmJoseph(S, G, next) { const [hx, hz] = G7HOUSE, hh = hAt(hx, hz + 4);
  /* v18.58 when Joseph speaks the lens finds his real head (he weeps bent over, so a fixed height looked over the top of it or cut him off at the edge) */
  const jHead = () => { const P = GG.Game.P, w = P.rig && P.rig.world && GG.HBI && P.rig.world[GG.HBI.head]; return w && isFinite(w[13]) && Math.hypot(w[12] - P.x, w[14] - P.z) < 1.5 ? [w[12], w[13] + 0.08, w[14]] : [P.x, P.y + 1.5, P.z]; };
  let jA, jT = 0; const onJ = (dx, dy, dz) => () => { const eye = () => { const h = jHead(), P = GG.Game.P, w = P.rig && P.rig.world && GG.HBI && P.rig.world[GG.HBI.head], a = w && isFinite(w[8]) ? Math.atan2(w[8], w[10]) : P.face; /* v32 the lens looks into his face, wherever he turns it */ const tn = performance.now(), dj = Math.min(0.5, (tn - jT) / 1000); jA = jA === undefined || tn - jT > 900 ? a : jA + Math.atan2(Math.sin(a - jA), Math.cos(a - jA)) * (1 - Math.exp(-dj * 2.6)); jT = tn; const D = Math.hypot(dx, dz) * 1.05, b = jA + 0.3; return { look: [h[0], h[1] - 0.06, h[2]], cam: [h[0] + Math.sin(b) * D, h[1] + dy, h[2] + Math.cos(b) * D] }; }; return { cam: () => eye().cam, look: () => eye().look }; };
  cine([
    { fn: () => { G.teleport(hx, hz, 0); /* v18.58 Joseph on his mark: every camera here is aimed at this spot */ cpose('weep', 10); hide(['asenath', 'steward2']); /* v18.42 45:1 「그와 함께 한 다른 사람이 없었더라」 */ BRO11.forEach((id, i) => showAt(id, hx - 4 + (i % 6) * 1.6, hz + 4 + Math.floor(i / 6) * 1.5, Math.PI)); }, cam: [hx + 2, hh + 1.6, hz - 1.8], look: [hx, hh + 1.5, hz + 0.6], dur: 8, music: 'j_finale',
      t: '요셉이 시종하는 자들 앞에서 그 정을 억제하지 못하여 소리질러 「모든 사람을 자기에게서 물러가라」 하고, 그 형제에게 자기를 알리니 때에 그와 함께한 자가 없었더라. 요셉이 방성대곡하니 애굽 사람에게 들리며 바로의 궁중에 들리더라.', ref: '창세기 45:1–2' },
    { at: onJ(1.22, 0.05, 1.46), cam: [hx + 1, hh + 1.7, hz + 1.2], look: [hx, hh + 1.6, hz], dur: 7, fov: 0.48, n: '요셉', t: '나는 요셉이라. 내 아버지께서 아직 살아 계시니이까?', ref: '창세기 45:3', e: 'cry' },
    { fn: () => BRO11.forEach(id => { const n = G.npc(id); if (n) n.act = 'kneelRest'; }), cam: [hx - 3, hh + 1.8, hz + 1], look: [hx - 1, hh + 1, hz + 4.5], dur: 6, t: '형들이 그 앞에서 놀라서 능히 대답하지 못하는지라.', ref: '창세기 45:3' },
    { at: onJ(1.40, 0.05, 1.60), cam: [hx + 1.4, hh + 1.6, hz + 1.6], look: [hx, hh + 1.6, hz], dur: 9, n: '요셉', t: '나는 당신들의 아우 요셉이니 당신들이 애굽에 판 자라. 당신들이 나를 이곳에 팔았으므로 근심하지 마소서. 한탄하지 마소서. 하나님이 생명을 구원하시려고 나를 당신들 앞서 보내셨나이다.', ref: '창세기 45:4–5', e: 'cry' },
    { at: onJ(-1.20, 0.05, 1.80), cam: [hx - 1.2, hh + 1.6, hz + 1.8], look: [hx, hh + 1.6, hz], dur: 9, n: '요셉', t: '그런즉 나를 이리로 보낸 자는 당신들이 아니요 하나님이시라. 하나님이 나로 바로의 아비를 삼으시며 그 온 집의 주를 삼으시며 애굽 온 땅의 치리자를 삼으셨나이다.', ref: '창세기 45:8', e: 'tender' },
    { fn: () => { const b = G.npc('benjamin2'); if (b) { b.act = null; G.npcTo('benjamin2', hx + 0.5, hz + 0.9, Math.PI, false); b.emote = { k: 'weep', t: 0, dur: 22, amb: true }; } }, cam: [hx + 2.6, hh + 1.5, hz + 0.4], look: [hx + 0.2, hh + 1.4, hz + 0.5], dur: 8,
      t: '자기 아우 베냐민의 목을 안고 우니 베냐민도 요셉의 목을 안고 우니라. 요셉이 또 형들과 입맞추며 안고 우니 형들이 그제야 요셉과 말하니라.', ref: '창세기 45:14–15' },
    /* v18.73 the made-up lines after 45:15 (Benjamin's promise and stone, Judah's and Reuben's words, Joseph's answers) are gone: the main story is the Bible only */
  ], () => { cpose(null); BRO11.forEach(id => { const n = G.npc(id); if (n) { n.act = null; n.emote = null; } }); next && next(); });
}
function cinSendOff(S, G, next) { const cx = 34, cz = -30, ch = hAt(cx, cz), hh = hAt(G7HEB[0], G7HEB[1]);
  cine([
    { hour: 7, fn: () => { G.teleport(cx - 2, cz - 3, 0.5); BRO11.forEach((id, i) => showAt(id, cx + (i % 6) * 1.6 - 3, cz + 2 + Math.floor(i / 6) * 1.8, 0.4)); },
      cam: [cx + 6, ch + 2.6, cz - 5], look: [cx, ch + 1.2, cz + 2], dur: 8, music: 'j_finale', t: '그들에게 다 각기 옷 한벌씩 주되 베냐민에게는 은 삼백과 옷 다섯벌을 주고, 그가 또 이와 같이 그 아비에게 보내되 수나귀 열 필에 애굽의 아름다운 물품을 실리고 암나귀 열 필에는 아비에게 길에서 공궤할 곡식과 떡과 양식을 실리고…', ref: '창세기 45:22–23' },
    (() => { const sh = garmentBeat(3, [cx, ch + 1.25, cz + 2], [cx, ch + 0.75, cz + 5], '네 번째 옷 · 옷을 빼앗겼던 요셉이, 이제 형들에게 옷을 입혀 줍니다.'), f0 = sh.fn;
      sh.fn = () => { f0(); const n = G.npc('benjamin2') || G.npc(BRO11[0]); if (!n) return; const h = hAt(n.x, n.z), f = n.face, sx = Math.cos(f) * 0.7, sz = -Math.sin(f) * 0.7; // in front of Benjamin, a little to the side, looking up at his new clothes
        sh.look = [n.x, h + 1.3, n.z]; sh.cam = [n.x + Math.sin(f) * 3.4 + sx, h + 0.8, n.z + Math.cos(f) * 3.4 + sz]; sh.cam2 = [n.x + Math.sin(f) * 2.8 + sx, h + 0.9, n.z + Math.cos(f) * 2.8 + sz];
        /* v18.58 the lens sat inside a wall or a pack animal (a plain brown screen, nobody in it): try the spots around him until the way to his face is clear and no one stands on the lens */
        { const W = GG.Game.W(), ok = c => { if (W && W.ray && W.ray(c[0], c[1], c[2], sh.look[0], sh.look[1], sh.look[2]) < 1) return false; if (GG.Game.solidAt && GG.Game.solidAt(c[0], c[2], 0.5)) return false; const E = GG.Game.ENT.npcs; for (const id in E) { const m = E[id]; if (m !== n && m.vis && Math.hypot(m.x - c[0], m.z - c[2]) < (m.d.animal ? 1.6 : 0.9)) return false; } return true; };
          if (!ok(sh.cam) || !ok(sh.cam2)) for (const [da, r, up] of [[0.5, 3.2, 1.2], [-0.5, 3.2, 1.2], [1.0, 3, 1.3], [-1.0, 3, 1.3], [0, 2.2, 1.4], [1.6, 2.8, 1.4], [-1.6, 2.8, 1.4], [0.3, 4.5, 2.2], [-0.3, 4.5, 2.2], [3.14, 3, 1.5]]) { const a = f + da, c = [n.x + Math.sin(a) * r, h + up, n.z + Math.cos(a) * r], c2 = [n.x + Math.sin(a) * (r - 0.5), h + up + 0.05, n.z + Math.cos(a) * (r - 0.5)]; if (ok(c) && ok(c2)) { sh.cam = c; sh.cam2 = c2; break; } }
          /* and never under the ground: on a slope the low lens (0.8 m above Benjamin's feet, 3 m away) could sit below the hillside */ for (const c of [sh.cam, sh.cam2]) c[1] = Math.max(c[1], hAt(c[0], c[2]) + 0.75); } };
      return sh; })(),
    { cam: [cx - 0.4, ch + 1.7, cz - 1.6], look: [cx - 2, ch + 1.6, cz - 3], dur: 6, n: '요셉', t: '당신들은 노중에서 다투지 말라.', ref: '창세기 45:24', e: 'happy' },
    { fn: () => { S.q.heb2 = 1; place('jacob', G7HEB[0], G7HEB[1] + 2.6, 0); npcSet('jacob', { look: LOOK.jacob }); }, cam: [G7HEB[0] + 3, hh + 1.5, G7HEB[1] + 5.6], look: [G7HEB[0], hh + 1.4, G7HEB[1] + 2.6], dur: 8, fadeIn: 0.8,
      t: '가나안 땅으로 들어가서 아비 야곱에게 이르러 고하여 가로되 「요셉이 지금까지 살아 있어 애굽 땅 총리가 되었더이다」 야곱이 그들을 믿지 아니하므로 기색하더니, 요셉의 자기를 태우려고 보낸 수레를 보고야 기운이 소생한지라.', ref: '창세기 45:26–27' },
    { cam: [G7HEB[0] + 1.2, hh + 1.6, G7HEB[1] + 4], look: [G7HEB[0], hh + 1.5, G7HEB[1] + 2.6], dur: 7, fov: 0.55, n: '야곱', t: '족하도다. 내 아들 요셉이 지금까지 살았으니 내가 죽기 전에 가서 그를 보리라.', ref: '창세기 45:28', e: 'cry' },
    { hour: 21, fn: () => { place('jacob', G7HEB[0] + 6, G7HEB[1] - 20, 0.3, { act: 'kneelRest' }); }, cam: [G7HEB[0] + 9, hAt(G7HEB[0] + 6, G7HEB[1] - 20) + 1.4, G7HEB[1] - 16], look: [G7HEB[0] + 6, hAt(G7HEB[0] + 6, G7HEB[1] - 20) + 1.2, G7HEB[1] - 20], dur: 9, fadeIn: 1,
      t: '이스라엘이 모든 소유를 이끌고 발행하여 브엘세바에 이르러 그 아비 이삭의 하나님께 희생을 드리니, 밤에 하나님이 이상 중에 이스라엘에게 나타나시고', ref: '창세기 46:1–2' },
    { cam: [G7HEB[0] + 6.6, hAt(G7HEB[0] + 6, G7HEB[1] - 20) + 3, G7HEB[1] - 17], look: [G7HEB[0] + 6, hAt(G7HEB[0] + 6, G7HEB[1] - 20) + 12, G7HEB[1] - 24], dur: 9, fov: 1.1,
      t: '「나는 하나님이라 네 아비의 하나님이니 애굽으로 내려가기를 두려워 말라. 내가 거기서 너로 큰 민족을 이루게 하리라. 내가 너와 함께 애굽으로 내려가겠고 정녕 너를 인도하여 다시 올라올 것이며」', ref: '창세기 46:3–4' },
  ], () => { S.q.heb2 = 0; S.q.broShow = 0; S.q.famShow = 0; const n = G.npc('jacob'); if (n) n.act = null; BRO11.forEach(id => { const n2 = G.npc(id); if (n2) n2.forceVis = undefined; }); next && next(); });
}
function goshenCamp(S) {
  const Bd=GG.Build;
  if(!Bd?.prebuild || S.flags.gvil && S.flags.folds)return;
  const [x0,z0]=GOSHEN;
  function put(k,dx,dz,ry,name){
    const existing=(S.bld||[]).find(b=>b.pre&&b.name===name);
    if(existing)return existing;
    const fold=k==='pen',count=fold?61:12;
    for(let t=0;t<count;t++){
      const a=t*2.4,r=t?(fold?.927*Math.sqrt(t):1.5+t*.8):0;
      const x=x0+dx+Math.sin(a)*r,z=z0+dz+Math.cos(a)*r;
      // Neither a player building nor the shepherd can be boxed in.
      if(fold && Math.hypot(GG.Game.P.x-x,GG.Game.P.z-z)<7.9)continue;
      const angle=fold&&t>28 ? (t%2 ? 0:-Math.PI/2):ry;
      if(Bd.check(k,x,z,angle,1,true))continue;
      const q=Bd.prebuild(S,k,x,z,angle,name);
      if(fold)GG.Game.refreshAnimals('bp_'+q.id);
      return q;
    }
  }
  const settled=S.flags.gvil;
  S.flags.gvil=1;
  if(!settled){
    put('tent',-6,-3,.4,'야곱의 장막'); put('tent',4,-6,-.3,'르우벤의 장막');
    put('tent',9,2,-1.2,'유다의 장막'); put('tent',-9,6,1.1,'레위의 장막');
    put('tent',2,9,2.6,'베냐민의 장막'); put('campfire',0,1,0,'고센 모닥불');
  }
  // Also repair an older camp where a steep field had rejected a fold.
  const sheep=put('pen',-17,-7,.2,'고센 양 우리');
  const goats=put('pen',16,-12,-.4,'고센 염소 우리');
  S.flags.folds=sheep&&goats?1:0;
  if(!settled){
    put('well',6,-1,0,'고센 우물'); put('altar',-2,14,0,'고센 돌 제단'); put('oven',-3,-6,0,'고센 화덕');
  }
}
const GPOS = { jacob: [-5, -1, 0.6], reuben: [4.5, -3.6, -0.6], simeon: [6, -4.4, -1], levi: [-7.6, 4.4, 1.6], judah: [7.6, 1.4, -1.5], dan: [-2.4, -8, 0.2], naphtali: [-0.6, -8.6, 0.1], gad: [-12, -7, 0.8], asher: [-11, -4.6, 1.2],
  issachar: [11, -9, -0.5], zebulun: [12.4, -7.4, -0.9], benjamin2: [2.2, 7, 2.8] };
function placeGoshen(S) { const [x0, z0] = GOSHEN; for (const id in GPOS) { const [dx, dz, f] = GPOS[id]; const n = Gm().npc(id); if (!n) continue; Gm().npcTo(id, x0 + dx, z0 + dz, f, false); n.walk = null; n.sit = id === 'jacob'; n.act = null; n.emote = null; n.forceVis = undefined;
  if (id !== 'jacob' && id !== 'benjamin2') n.wander = { r: 3, cx: x0 + dx, cz: z0 + dz, tx: null, wait: 2 }; }
  if (!RT.gSheep) { RT.gSheep = 1; for (let i = 0; i < (S.flags.folds?4:9); i++) { const a = i * 0.7, r = 6 + (i % 3) * 3; GG.Game.spawnNPC({ id: 'gsheep' + i, name: '고센의 양', animal: i % 4 === 3 ? 'goat' : 'sheep', pattern: i % 5 === 2 ? 'black' : 'plain', x: x0 - 14 + Math.cos(a) * r * 0.5, z: z0 - 18 + Math.sin(a) * r * 0.5, wander: 5, noTalk: true, noTag: true }); } } }
function cinReunion(S, G, next) { const [x0, z0] = GOSHEN, gh = GH();
  cine([
    { hour: 16, fn: () => { S.q.goshen = 1; S.q.broShow = 1; goshenCamp(S); BRO11.forEach((id, i) => showAt(id, x0 - 8 + (i % 6) * 2.4, z0 + 10 + Math.floor(i / 6) * 2, Math.PI)); place('jacob', x0, z0 + 6, Math.PI); npcSet('jacob', { look: LOOK.jacob }); G.teleport(x0, z0 - 6, 0); },
      cam: [x0 + 14, gh + 4, z0 - 6], cam2: [x0 + 10, gh + 3, z0 - 2], look: [x0, gh + 1.2, z0 + 4], dur: 8, music: 'j_finale', t: '야곱이 유다를 요셉에게 미리 보내어 자기를 고센으로 인도하게 하고 다 고센 땅에 이르니, 요셉이 수레를 갖추고 고센으로 올라가서 아비 이스라엘을 맞으며', ref: '창세기 46:28–29' },
    { fn: () => { G.teleport(x0, z0 + 4.8, 0); cpose('weep', 12); const j = G.npc('jacob'); if (j) j.emote = { k: 'weep', t: 0, dur: 12, amb: true }; }, cam: [x0 + 2.4, gh + 1.6, z0 + 5.6], look: [x0, gh + 1.5, z0 + 5.4], dur: 9, fov: 0.6,
      t: '그에게 보이고 그 목을 어긋맞겨 안고 얼마 동안 울매', ref: '창세기 46:29' },
    { cam: [x0 - 1.4, gh + 1.6, z0 + 7.4], look: [x0, gh + 1.6, z0 + 6], dur: 9, n: '야곱', t: '네가 지금까지 살아 있고 내가 네 얼굴을 보았으니 지금 죽어도 가하도다.', ref: '창세기 46:30', e: 'cry' },
    { cam: [x0 + 0.9, gh + 1.55, z0 + 5.9], look: [x0, gh + 1.6, z0 + 5.0], dur: 8, fov: 0.5, t: '피 묻은 채색옷을 스무 해 넘게 품고 살던 늙은 손이, 살아 있는 아들의 얼굴을 천천히 더듬었습니다.' }, /* v18.56 the reunion, given time */
    { cam: [x0 - 1.0, gh + 1.6, z0 + 7.0], look: [x0, gh + 1.6, z0 + 5.2], dur: 7, n: '야곱', t: '어디 보자… 이 눈, 이 이마… 네 어미를 꼭 닮았구나. 내 아들 요셉이구나.', e: 'cry' },
    { cam: [x0 + 1.4, gh + 1.6, z0 + 4], look: [x0, gh + 1.6, z0 + 4.8], dur: 7, n: '요셉', t: '아버지… 스무 해 남짓, 하나님은 하루도 저를 떠나지 않으셨어요.', e: 'cry' },
    { cam: [x0 + 6, gh + 1.7, z0 + 6], look: [x0 - 2, gh + 1.2, z0 + 10.5], dur: 7, t: '형들은 멀찍이 선 채 고개를 들지 못했습니다. 그날 헤브론에서 아버지께 피 묻은 옷을 내밀던 손들이었습니다.' },
    { cam: [x0 + 3.0, gh + 1.6, z0 + 8.0], look: [x0 + 1, gh + 1.5, z0 + 10.5], dur: 6, n: '베냐민', t: '아버지가 웃으셔… 형, 스무 해 만에 처음이야.', e: 'cry' },
    { cam: [x0 - 1.4, gh + 1.6, z0 + 7.4], look: [x0, gh + 1.6, z0 + 6], dur: 7, n: '야곱', t: '요셉아, 네 아이들은 어디 있느냐. 이 늙은 아비가 손주들 얼굴을 보고 싶구나.', e: 'tender' },
    { cam: [x0 + 1.4, gh + 1.6, z0 + 4], look: [x0, gh + 1.6, z0 + 4.8], dur: 6, n: '요셉', t: '므낫세와 에브라임이에요, 아버지. 곧 데려올게요. 아버지 무릎에 앉혀 드릴게요.', e: 'tender' },
    { fn: () => { cpose(null); const j = G.npc('jacob'); if (j) j.emote = null; }, cam: [x0 + 18, gh + 9, z0 + 18], cam2: [x0 + 22, gh + 14, z0 + 22], look: [x0, gh + 1, z0 + 3], dur: 9, fadeOut: 1.2,
      t: '야곱의 집 사람으로 애굽에 이른 자의 도합이 칠십명이었더라.', ref: '창세기 46:27' },
  ], () => { placeGoshen(S); G.teleport(x0 + 2, z0 - 4, 0); next && next(); });
}
function cinPharaoh(S, G, next) { const [cx, cz] = SPOTS.court, ch = hAt(cx, cz), FIVE = ['reuben', 'judah', 'levi', 'asher', 'benjamin2'];
  cine([
    { hour: 10, fn: () => { S.q.pharShow = 1; G.teleport(cx + 1.6, cz - 1, Math.PI); FIVE.forEach((id, i) => showAt(id, cx - 2.4 + i * 1.2, cz + 1.4, Math.PI)); showAt('jacob', cx, cz - 2.4, Math.PI); },
      cam: [cx + 6, ch + 3, cz + 6], look: [cx, ch + 1.4, cz - 6], dur: 7, music: 'j_finale', t: '형들 중 오인을 택하여 바로에게 보이니', ref: '창세기 47:2' },
    { cam: [cx - 2, ch + 2.4, cz - 2], look: [-30, hAt(-30, -177) + 2, -177.2], dur: 6, n: '바로', t: '너희 생업이 무엇이냐?', ref: '창세기 47:3' },
    { cam: [cx + 2.4, ch + 1.5, cz - 1], look: [cx - 1, ch + 1.4, cz + 1.4], dur: 8, n: '유다', t: '종들은 목자이온데 우리와 선조가 다 그러하니이다. 하고 그들이 또 바로에게 고하되 가나안 땅에 기근이 심하여 종들의 떼를 칠 곳이 없기로 종들이 이곳에 우거하러 왔사오니 청컨대 종들로 고센 땅에 거하게 하소서…', ref: '창세기 47:3–4' },
    { cam: [cx - 1.6, ch + 2.2, cz - 3], look: [-30, hAt(-30, -177) + 2, -177.2], dur: 8, n: '바로', t: '애굽 땅이 네 앞에 있으니 땅의 좋은 곳에 네 아비와 형들로 거하게 하되 고센 땅에 그들로 거하게 하고, 그들 중에 능한 자가 있는 줄 알거든 그들로 나의 짐승을 주관하게 하라.', ref: '창세기 47:6' },
    { cam: [cx + 1.6, ch + 1.6, cz - 4.2], look: [cx, ch + 1.5, cz - 2.4], dur: 7, n: '바로', t: '네 연세가 얼마뇨?', ref: '창세기 47:8' },
    { cam: [cx - 1.2, ch + 1.6, cz - 1.2], look: [cx, ch + 1.5, cz - 2.4], dur: 9, n: '야곱', t: '내 나그네 길의 세월이 일백 삼십년이니이다. 나의 연세가 얼마 못되니 우리 조상의 나그네 길의 세월에 미치지 못하나 험악한 세월을 보내었나이다.', ref: '창세기 47:9', e: 'weary' },
    { fn: () => { const j = G.npc('jacob'); if (j) j.act = 'raiseHands'; }, cam: [cx + 3, ch + 2, cz - 0.6], look: [cx, ch + 1.6, cz - 3.4], dur: 7, t: '야곱이 바로에게 축복하고 그 앞에서 나오니라.', ref: '창세기 47:10' },
    { fn: () => { const j = G.npc('jacob'); if (j) j.act = null; placeGoshen(S); }, cam: [GOSHEN[0] + 20, GH() + 10, GOSHEN[1] - 16], cam2: [GOSHEN[0] + 14, GH() + 6, GOSHEN[1] - 10], look: [GOSHEN[0], GH() + 1, GOSHEN[1]], dur: 10, fadeIn: 1,
      t: '요셉이 바로의 명대로 그 아비와 형들에게 거할 곳을 주되 애굽의 좋은 땅 라암세스를 그들에게 주어 기업을 삼게 하고, 또 그 아비와 형들과 아비의 온 집에 그 식구를 따라 식물을 주어 공궤하였더라.', ref: '창세기 47:11–12' },
  ], () => { S.q.pharShow = 0; next && next(); });
}
// --- 나이 순서 자리 (창 43:33): the brothers were seated "the firstborn according to his birthright"
function seatPuzzle(S, G, done) { let k = 0, miss = 0; const ORD = BRO11;
  const ask = () => { if (k >= ORD.length) { done(miss); return; } const rest = ORD.slice(k), right = ORD[k], pool = rest.slice(1).sort(() => Math.random() - 0.5).slice(0, 3), opts = [right].concat(pool).sort(() => Math.random() - 0.5);
    say([{ n: '요셉', t: `${k + 1}번째 자리에는…`, choices: opts.map(id => ({ t: `${NM[id] || '베냐민'} (${AGE[id]})`, then: () => { if (id === right) { k++; Gm().sfx('coin', { pitch: 1 + k * 0.03 }); setTimeout(ask, 30); } else { miss++; setTimeout(() => say([T(`음… ${NM[right] || '베냐민'}이(가) 더 먼저 태어났어요. 레아의 네 아들, 빌하의 두 아들, 실바의 두 아들, 다시 레아의 두 아들, 그리고 라헬의 베냐민 순서예요.`)], ask), 30); } } })) }], null); };
  ask(); }

const STEPS7 = {
  g1_spy: { ch: 8, obj: '청지기에게 형들의 자루를 채우라 이르기', target: 'npc:steward2',
    enter(S, G, re) { if (!re) cinSpies(S, G, () => G.teleport(SPOTS.josephHouse[0] + 3, SPOTS.josephHouse[1] + 6, 0)); else ageBrothers(); },
    talk: { steward2(S, G) { if (S.q.sacks) return false; const order = [];
      const pick = () => say([{ n: '요셉', t: `청지기에게 무엇을 이를까? (${order.length}/3)`, choices: [
        { t: '그들의 그릇에 곡식을 채우라', then: () => { if (!order.includes('g')) order.push('g'); setTimeout(next2, 30); } },
        { t: '각 사람의 돈은 그의 자루에 도로 넣으라', then: () => { if (!order.includes('s')) order.push('s'); setTimeout(next2, 30); } },
        { t: '길 양식을 그들에게 주라', then: () => { if (!order.includes('p')) order.push('p'); setTimeout(next2, 30); } },
        { t: '돈을 받고 곡식은 조금만 주라', then: () => setTimeout(() => say([T('성경에서 요셉은 곡물을 그 그릇에 채우게 하고, 길 양식도 주게 했어요(창 42:25). 다시 골라 보세요.')], pick), 30) }] }], null);
      const next2 = () => { if (order.length < 3) return pick(); say([N('steward2', '분부대로 하겠습니다, 총리님. 은은 자루 아귀에 몰래 넣어 두겠습니다.'), T('요셉이 명하여 곡물을 그 그릇에 채우게 하고 각 사람의 돈은 그의 자루에 도로 넣게 하고 또 길 양식을 그들에게 주게 하니 그대로 행하였더라. (창세기 42:25)')], () => tick(S, 'sacks')); };
      say([N('steward2', '총리님, 가나안에서 온 사람들의 나귀가 문 앞에 있습니다. 어떻게 할까요?')], pick); } },
    check: S => qd(S, 'sacks'), done(S, G, next) { cinDepart(S, G, next); }, next: 'g2_simeon' },
  g2_simeon: { ch: 8, obj: '옥에 갇힌 시므온 찾아가기', target: 'npc:simeon',
    enter(S, G) { S.q.broShow = 0; ageBrothers(); showAt('simeon', G7YARD[0] + 1.4, G7YARD[1] + 1.4, 0.4, { sit: true }); },
    talk: { simeon(S, G) { if (S.q.visitS) return false; say([N('simeon', '…총리께서 이 옥까지 무슨 일이십니까. 형제들은 반드시 돌아올 것입니다. 막내를 데리고요.', '', 'fear'),
      N('simeon', '밤마다 꿈에 한 소년이 보입니다. 구덩이 속에서 우리를 올려다보던 눈… 이 옥은 그 값인지도 모르지요.', '', 'sad'),
      { n: '', t: '무엇이라 답할까요?', choices: [{ t: '"이곳 간수장은 내가 아는 이다. 너를 잘 대하라 일러 두겠다."' }, { t: '"…네 하나님이 너를 잊지 않으셨을 것이다."' }] },
      T('요셉은 시므온에게 빵과 물을 넣어 주게 하고 옥을 나섰습니다. 문을 나서자마자 눈시울이 붉어졌습니다.'), T('(이 만남은 성경에 기록되지 않은 「IF」 장면이에요.)')], () => tick(S, 'visitS')); } },
    check: S => qd(S, 'visitS'), done(S, G, next) { hide(['simeon']); cinJudahPledge(S, G, next); }, next: 'g3_feast' },
  g3_feast: { ch: 8, obj: '형들을 집으로 맞아 나이 순서대로 자리 정하기', target: { x: SPOTS.josephHouse[0], z: SPOTS.josephHouse[1] + 10 },
    enter(S, G, re) { atHouse(S); if (!re) cinFeast(S, G, () => { atHouse(S); GG.UI.toast('식탁 옆에서 「잔치 음식 차리기」 · 형들 앞에서 「자리 정하기」', true); }); },
    list: S => [{ t: '잔치 음식 차리기 (직접 만든 요리나 청지기에게)', ok: qd(S, 'feastDish') }, { t: '나이 순서대로 자리 정하기', ok: qd(S, 'seated') }, { t: '베냐민에게 줄 몫 정하기', ok: qd(S, 'portion') }],
    check: S => qd(S, 'feastDish') && qd(S, 'seated') && qd(S, 'portion'), done(S, G, next) { cinMarvel(S, G, next); }, next: 'g4_cup' },
  g4_cup: { ch: 8, obj: '청지기에게 은잔을 베냐민의 자루에 넣게 하기', target: 'npc:steward2', enter(S) { atHouse(S); },
    talk: { steward2(S, G) { if (S.q.cup) return false; say([N('steward2', '날이 밝으면 형제분들이 떠납니다. 무엇을 분부하시겠습니까?'),
      { n: '', t: '(창세기 44:2)', choices: [{ t: '"나의 은잔을 막내의 자루 아귀에 넣으라."', then: () => setTimeout(() => say([N('steward2', '…은잔을요? 알겠습니다. 분부대로 하겠습니다.', '', 'fear'), T('청지기가 요셉의 명대로 하였어요(창 44:2).')], () => tick(S, 'cup')), 30) },
        { t: '"아무것도 넣지 말라. 평안히 보내라."', then: () => setTimeout(() => say([T('성경에서 요셉은 은잔을 막내의 자루 아귀에 넣게 했어요(창 44:2). 청지기에게 다시 일러요.')], () => setTimeout(() => G.talkTo('steward2'), 60)), 30) }] }], null); } },
    check: S => qd(S, 'cup'), done(S, G, next) { cinCup(S, G, () => cinPlea(S, G, next)); }, next: 'g5_reveal' },
  g5_reveal: { ch: 8, obj: '형들 앞에서 결단하기', target: { x: SPOTS.josephHouse[0], z: SPOTS.josephHouse[1] + 8 },
    enter(S, G, re) { atHouse(S); G.teleport(G7HOUSE[0], G7HOUSE[1], 0);
      setTimeout(() => { if (Gm().S().step !== 'g5_reveal') return; say([T('유다의 간청이 끝났습니다. 요셉은 더 이상 참을 수 없었습니다.'), { n: '', t: '어떻게 할까요?', choices: [
        { t: '"모든 사람은 내게서 물러가라."', then: () => tick(Gm().S(), 'revealJ') },
        { t: '조금 더 엄하게 대한다', then: () => setTimeout(() => say([T('성경은 「요셉이 시종하는 자들 앞에서 그 정을 억제하지 못하여 소리 질러」라고 전해요(창 45:1).'), { n: '', t: '어떻게 할까요?', choices: [{ t: '"모든 사람은 내게서 물러가라."', then: () => tick(Gm().S(), 'revealJ') }] }], null), 30) }] }], null); }, re ? 900 : 300); },
    check: S => qd(S, 'revealJ') /* v18.58 q.reveal was already set back in chapter 1 (the slave market), so this step finished the instant it began: the scene played over the question and the choice came after it */, done(S, G, next) { cinIAmJoseph(S, G, () => narr([{ kick: '창세기 45:5', title: '나는 요셉이라', t: '"하나님이 생명을 구원하시려고 나를 당신들 앞서 보내셨나이다." 스무 해의 눈물이 화해로 바뀌었습니다. 이제 아버지를 모셔 올 차례예요.', ref: '창세기 45:5' }], next)); }, next: 'g6_wagons' },
  // =============================================================== 8장 · 고센 땅
  g6_wagons: { ch: 9, obj: '아버지께 보낼 수레 채비', list: S => [{ t: '성읍 곳간에서 곡식 자루 싣기', ok: qd(S, 'wGrain') }, { t: '장터에서 애굽의 좋은 물품 고르기', ok: qd(S, 'wGoods') }, { t: '형들에게 옷 나눠 주기 (청지기)', ok: qd(S, 'wClothes') }],
    target: S => !qd(S, 'wGrain') ? { x: G7GRAN[0], z: G7GRAN[1] - 2 } : !qd(S, 'wGoods') ? { x: -22, z: -71 } : 'npc:steward2',
    enter(S, G, re) { S.q.broShow = 0; S.q.famShow = 0; BRO11.forEach(id => { const n = G.npc(id); if (n) n.forceVis = undefined; }); { const a = G.npc('asenath'); if (a) a.forceVis = undefined; } /* v18.56 Asenath comes back after the reveal (she was sent out for 45:1) */ showAt('steward2', 15, -138.6, -0.6); /* v18.22 the steward is back at the house (the cup scene left him out on the road, so 「옷 나눠 주기」 pointed at an empty spot) */ if (!re) narr([{ kick: '창세기 45:17–20', title: '바로의 명령', t: '바로는 요셉에게 이르되 「너희는 애굽 땅에서 수레를 가져다가 너희 자녀와 아내를 태우고 너희 아비를 데려오라. 온 애굽 땅의 좋은 것이 너희 것임이니라」', ref: '창세기 45:17–20' }]); },
    talk: { steward2(S, G) { if (S.q.wClothes || !S.q.wGrain || !S.q.wGoods) return false; say([N('steward2', '형제분들께 드릴 옷을 마련해 두었습니다. 어떻게 나누어 드릴까요?'),
      { n: '', t: '(창세기 45:22)', choices: [{ t: '모두에게 한 벌씩, 베냐민에게는 은 삼백과 옷 다섯 벌', then: () => setTimeout(() => say([N('steward2', '알겠습니다. 막내분께는 각별히요.', '', 'happy')], () => tick(S, 'wClothes')), 30) },
        { t: '모두 똑같이 한 벌씩', then: () => setTimeout(() => say([N('steward2', '알겠습니다. 모두 같게 준비하겠습니다.'), T('성경은 베냐민에게 은 삼백과 옷 다섯 벌을 주었다고 기록해요. 그리고 요셉은 형들에게 「당신들은 노중에서 다투지 말라」고 당부했어요.', '창세기 45:22, 24')], () => tick(S, 'wClothes')), 30) } /* v18.42 both answers are accepted: equal gifts are not 'wrong' after a story about favouritism */] }], null); } },
    check: S => qd(S, 'wGrain') && qd(S, 'wGoods') && qd(S, 'wClothes'), done(S, G, next) { cinSendOff(S, G, next); }, next: 'g7_goshen' },
  g7_goshen: { ch: 9, obj: '수레를 타고 고센으로 가서 아버지 맞이하기', target: { x: GOSHEN[0], z: GOSHEN[1] - 6 },
    enter(S, G, re) { if (Gm().FEATS && Gm().FEATS.ride) Gm().unlockFeat('ride', true); if (!re) narr([{ kick: '창세기 46:28', title: '고센으로', t: '아버지와 온 집안이 애굽 땅 고센에 이르렀다는 소식이 왔어요. 동쪽 광야 가장자리, 가나안으로 가는 길목의 고센 땅으로 가세요.', ref: '창세기 46:28' }]); },
    check: S => Math.hypot(Gm().P.x - GOSHEN[0], Gm().P.z - (GOSHEN[1] - 6)) < 12, done(S, G, next) { cinReunion(S, G, next); }, next: 'g8_pharaoh' },
  g8_pharaoh: { ch: 9, obj: '형들에게 바로 앞에서 할 말 일러 주기', target: 'npc:judah',
    enter(S, G) { S.q.goshen = 1; S.q.broShow = 1; ageBrothers(); goshenCamp(S); placeGoshen(S); },
    talk: { judah(S, G) { if (S.q.coach) return false; say([N('judah', '아우야, 내일 바로 앞에 선다지? 무엇이라 말해야 하느냐?'),
      { n: '', t: '바로가 「너희의 업이 무엇이냐」 물으면… (창세기 46:33–34)', choices: [
        { t: '"우리 조상 때부터 가축을 치는 자들입니다" 하라', then: () => setTimeout(() => say([J('그리하면 형님들이 고센 땅에 살게 될 거예요. 애굽 사람은 목축을 다 가증히 여기니, 따로 떨어져 우리 식대로 살 수 있어요.'), N('judah', '허허, 우리 아우가 다 생각이 있었구나.', '', 'happy')], () => tick(S, 'coach')), 30) },
        { t: '"우리는 장사꾼입니다" 하라', then: () => setTimeout(() => say([T('형들은 목자예요. 정직하게 말하는 것이 좋고, 그래야 양 떼를 칠 고센 땅에서 살 수 있어요.')], () => setTimeout(() => G.talkTo('judah'), 60)), 30) },
        { t: '"총리의 형제이니 궁에서 살게 해 달라" 하라', then: () => setTimeout(() => say([T('요셉은 가족이 애굽 궁의 화려함보다, 하나님을 섬기며 목자로 살아가길 바랐어요.')], () => setTimeout(() => G.talkTo('judah'), 60)), 30) }] }], null); } },
    check: S => qd(S, 'coach'), done(S, G, next) { cinPharaoh(S, G, () => narr([{ kick: '창세기 47:27', title: '고센 땅', t: '이스라엘 족속이 애굽 고센 땅에 거하며 거기서 산업을 얻고 생육하며 번성하였더라.', ref: '창세기 47:27' }], next)); }, next: 'j_end' },
};
{ const end = steps.j_end; delete steps.j_end; Object.assign(steps, STEPS7); steps.j_end = end; ORDER = Object.keys(steps); }
steps.c6_sell.next = 'g1_spy';
// v18.13d the feast table (창 43:16 「짐승을 잡고 준비하라」): Joseph sets out a dish he cooked himself, or leaves it to the steward
function feastDish(S, G) { const H = GG.Hearth, CU = GG.Cuisine; if (!H) { tick(S, 'feastDish'); return; }
  const tierOf = k => (CU && CU.CLS && CU.CLS[k] ? CU.CLS[k][1] : 1), clsOf = k => (CU && CU.CLS && CU.CLS[k] ? CU.CLS[k][0] : 'mixed');
  const mine = H.ALL.filter(k => G.inv(k) > 0).sort((a, b) => tierOf(b) - tierOf(a)).slice(0, 3);
  const hunted = k => (GG.Hunt && GG.Hunt.NEW && GG.Hunt.NEW[k]) || clsOf(k) === 'meat';
  const serve = k => { G.take(k, 1); S.q.feastDish = k; const t = tierOf(k), n = G.ITEMS[k].n;
    const lines = t >= 4 ? [N('judah', `「${n}」… 이런 잔칫상은 처음 봅니다. 애굽의 총리께서 손수 차리신 것 같군요.`, '', 'awe'), N('benjamin', '형들, 이것 좀 봐요! 아버지 장막의 잔치 같아요!', '', 'happy')]
      : hunted(k) ? [N('judah', `「${n}」… 들에서 잡은 짐승 맛이 납니다. 고향 들판이 생각나는군요.`, '', 'tender'), N('reuben', '우리 아우가 있었다면 이런 사냥 솜씨였을 텐데…', '', 'sad')]
      : clsOf(k) === 'sweet' ? [N('benjamin', `「${n}」! 달아요. 어머니가 살아 계실 때 이런 걸 해 주셨대요.`, '', 'happy')]
      : [N('judah', `「${n}」… 정성이 담긴 음식이군요. 감사히 먹겠습니다.`, '', 'calm')];
    say(lines.concat([T(t >= 3 ? '요셉은 돌아서서 눈가를 훔쳤습니다. 형들은 이 음식을 누가 만들었는지 모릅니다.' : '형들이 음식을 나누며 조금씩 긴장을 풀었어요.')]), () => tick(S, 'feastDish')); };
  const ch = mine.map(k => ({ t: `${G.ITEMS[k].n} 올리기${tierOf(k) >= 3 ? ' ★' : ''}`, then: () => setTimeout(() => serve(k), 30) }));
  ch.push({ t: '청지기에게 맡기기', then: () => setTimeout(() => say([N('steward2', '알겠습니다. 짐승을 잡아 정오 잔치를 준비하겠습니다.', '창세기 43:16')], () => { S.q.feastDish = 'steward'; tick(S, 'feastDish'); }), 30) });
  say([{ n: '요셉', t: mine.length ? '형들 앞에 무엇을 차릴까? (직접 사냥하고 요리한 음식이면 더 좋아요)' : '가방에 요리가 없어요. 모닥불에서 만들어 오거나 청지기에게 맡길 수 있어요.', choices: ch }], null); }
specials.push({ id: 'g_dish', x: SPOTS.josephHouse[0] - 2.4, z: SPOTS.josephHouse[1] + 10, r: 3.2, label: '잔치 음식 차리기', on: S => S.step === 'g3_feast' && !S.q.feastDish, use: (S, G) => feastDish(S, G) });
// the seating and the portion: actions in the courtyard while the feast is on
specials.push({ id: 'g_seat', x: SPOTS.josephHouse[0], z: SPOTS.josephHouse[1] + 10, r: 3.4, label: '자리 정하기', on: S => S.step === 'g3_feast' && !S.q.seated,
  use: (S, G) => { say([T('나이 많은 형부터 막내 베냐민까지, 형들이 태어난 순서대로 자리를 정해 주세요. (창세기 43:33)')], () => seatPuzzle(S, G, miss => say([T(miss ? `틀린 곳이 ${miss}번 있었지만, 마침내 모두 제자리에 앉았어요.` : '단번에 맞혔어요! 형들이 서로 놀란 얼굴로 바라봅니다.')], () => tick(S, 'seated')))); } },
  { id: 'g_portion', x: SPOTS.josephHouse[0] + 2, z: SPOTS.josephHouse[1] + 10, r: 3.4, label: '베냐민의 몫 정하기', on: S => S.step === 'g3_feast' && S.q.seated && !S.q.portion,
    use: (S, G) => say([{ n: '', t: '베냐민에게는 얼마나 줄까요?', choices: [{ t: '다른 형들과 똑같이' }, { t: '두 배' }, { t: '다섯 배', then: () => tick(S, 'portion') }] }], () => { if (!S.q.portion) GG.UI.toast('성경에는 베냐민의 몫이 다른 사람보다 「다섯 배」였다고 해요 (창 43:34)'); }) },
  { id: 'g_grain', x: G7GRAN[0], z: G7GRAN[1] - 2, r: 3.2, label: '곡식 자루 싣기', on: S => S.step === 'g6_wagons' && !S.q.wGrain, use: (S, G) => { GG.UI.toast('수레에 곡식 자루를 실었어요 · 암나귀 열 필 분량'); tick(S, 'wGrain'); } },
  { id: 'g_goods', x: -22, z: -71, r: 4, /* v18.34 the city market (SPOTS.market is the slave market far south) */ label: '애굽의 좋은 물품 고르기', on: S => S.step === 'g6_wagons' && !S.q.wGoods,
    use: (S, G) => say([{ n: '', t: '아버지께 무엇을 보낼까요? (창세기 45:23)', choices: [{ t: '고운 세마포와 꿀, 대추야자, 향품', then: () => tick(S, 'wGoods') }, { t: '금 장신구와 우상 조각', then: () => setTimeout(() => GG.UI.toast('아버지는 하나님만 섬기셨어요 · 다른 걸 골라 봐요'), 30) }] }], null) });

// ------------------------------------------------------------------ 고센 마을 (free journey, IF)
const goshenOn = S => !!S.q.goshen && idx(S) >= ORDER.indexOf('j_end');
const QUESTS = {
  /* v18.13 Joseph starts with a staff; Pharaoh's huntsman gives the vizier a sling and a first hunt */
  e_hunt: { giver: 'hunterE', title: '왕의 사냥꾼과 첫 사냥', when: S => idx(S) >= ORDER.indexOf('c5_patrol'),
    offer: ['총리 나으리, 동쪽 들의 들짐승이 곡식 밭을 자꾸 헤집어 놓습니다. 저와 함께 사냥해 주시겠습니까?', '이건 제가 쓰던 물매입니다. 목자 출신이시라니 금방 손에 익으실 겁니다. 돌도 몇 개 챙겨 드리지요.'],
    obj: [{ t: (S, G2, st) => `동쪽 들에서 토끼나 가젤 사냥 (${Math.min(2, GG.Life.killsSince(st, ['hare', 'gazelle']))}/2)`, ok: (S, G2, st) => GG.Life.killsSince(st, ['hare', 'gazelle']) >= 2 }], loc: () => ({ x: 48, z: -40 }),
    start(S) { S.flags.slingOK = 1; const C = GG.Combat; if (C) { C.giveGear('sling'); S.hero.mode = 'ranged'; if (!Gm().hand()) Gm().hold('weapon'); } if ((S.inv.stone || 0) < 8) Gm().give('stone', 8 - (S.inv.stone || 0), true); GG.UI.featCard && GG.UI.featCard('sling', { kick: '새 무기', n: '물매', ic: 'star', d: '왼쪽 무기 단추로 근접 ↔ 물매를 바꿔요 · 「쏘기」를 누르고 있다가 놓아요' }); GG.UI.hud(); },
    prog: '동쪽 들입니다. 몸을 낮추고 바람을 안고 다가가십시오.', done: ['목자 출신이라 하시더니 솜씨가 과연 대단하십니다!', '이제 물매와 활 만드는 법도 알려 드리지요.', { n: '', t: '물매와 활은 메뉴의 「만들기」에서 만들어요.' }],
    reward: { silver: 12, items: { meat: 2, sinew: 2, smooth: 3 }, xp: 24 } },
  g_lamb: { giver: 'reuben', title: '르우벤의 길 잃은 어린양', when: goshenOn, repeat: 5,
    offer: ['아우야, 어린양 한 마리가 무리에서 떨어져 나갔다. 저 광야 쪽으로… 가 줄 수 있겠느냐?', '…예전 같으면 내가 너를 찾으러 갔어야 했는데. 이젠 네게 부탁하는구나.'],
    obj: [{ t: '광야의 샘 근처에서 어린양 데려오기', ok: S => !!S.q.gLamb }], loc: () => ({ x: 90, z: 25 }),
    start(S) { S.q.gLamb = 0; const G = Gm(); if (!G.npc('glamb')) G.spawnNPC({ id: 'glamb', name: '길 잃은 어린양', animal: 'sheep', x: 88, z: 30, wander: 2, label: '어린양 안아 들기', talkR: 2.4, noBond: true }); },
    prog: '광야의 샘 쪽이다. 해 지기 전에 찾아 다오.', done: ['찾았구나! 허허… 잃은 하나를 찾아 돌아오는 게 이렇게 기쁜 일이었구나.', '요셉아, 그때… 정말 미안했다.'],
    reward: { silver: 8, items: { wool: 2, milk: 1 }, heart: 1 } },
  g_tent: { giver: 'levi', title: '레위의 장막 말뚝', when: goshenOn, repeat: 4, offer: ['바람이 세서 장막 말뚝이 자꾸 빠지는구나. 단단한 나뭇가지 다섯 개만 구해 주겠느냐?'],
    obj: [{ t: '나뭇가지 5개', ok: S => Gm().have('branch', 5) }], take: { branch: 5 }, prog: '나뭇가지 다섯 개면 된다. 들판 덤불에 마른 가지가 많더라.',
    done: S => (S.side && S.side.done && S.side.done.g_tent !== undefined) ? ['이제 바람이 불어도 끄떡없겠다. 고맙다, 아우야.'] : [N('levi', '(말뚝을 박다가 손을 멈추고) …요셉아, 이 손이 예전엔 세겜에서 칼을 들었었다. 아버지가 우리 이름을 들으면 지금도 한숨을 쉬시지.', '', 'sad'),
      { n: '', t: '무엇이라 말할까요?', choices: [{ t: '"형님 손은 이제 집을 세우는 손이에요."', lines: [N('levi', '…집을 세우는 손이라. (말뚝을 다시 쥐며) 그래, 그런 손으로 살아 보마.', '', 'tender')] },
        { t: '(말없이 망치를 받아 함께 말뚝을 박는다)', lines: [T('두 형제는 해가 질 때까지 말없이 말뚝을 박았습니다. 레위의 장막은 고센에서 가장 단단한 장막이 되었습니다.')] }] },
      N('levi', '이제 바람이 불어도 끄떡없겠다. 고맙다, 아우야.', '', 'happy')], reward: { silver: 6, items: { cheese: 1 } } }, /* v18.60 the first time it is more than five sticks (창 34 · 49:5–7: Levi's hands) */
  g_bread: { giver: 'judah', title: '유다네 아이들의 빵', when: goshenOn, repeat: 3, offer: ['우리 집 꼬맹이들이 애굽 빵이 그렇게 맛있다는구나. 빵 세 덩이만 구해 줄 수 있겠느냐?'],
    obj: [{ t: '빵 3개 (도성 장터 곡식·잡화 장수)', ok: S => Gm().have('bread', 3) }], take: { bread: 3 }, loc: () => Gm().have('bread', 3) ? null : { x: -18, z: -76 }, /* v18.60 the way to the bread, not to Judah */ prog: '빵 세 덩이면 아이들이 춤을 출 거다. 장터 빵 장수나 화덕에서 구하면 되겠지.',
    done: S => (S.side && S.side.done && S.side.done.g_bread !== undefined) ? ['얘들아, 요셉 삼촌이 빵을 가져왔다! …이 녀석들 웃는 소리 좀 들어 봐라.'] : [N('judah', '얘들아, 요셉 삼촌이 빵을 가져왔다! …이 녀석들 웃는 소리 좀 들어 봐라.', '', 'happy'),
      N('judah', '(아이들을 바라보다가) 흉년에 내 아이들이 굶을까 밤마다 잠을 못 잤다. 그때 알았지. 베냐민을 내놓으라던 그 총리 앞에서, 아버지 마음이 어땠을지.', '', 'tender'),
      { n: '', t: '무엇이라 말할까요?', choices: [{ t: '"형님은 그 마음으로 베냐민 대신 종이 되겠다고 하셨잖아요."', lines: [N('judah', '(웃으며 고개를 젓는다) 그 말을 한 게 내 평생에 제일 잘한 일이다. 그 덕에 네 얼굴을 다시 봤으니.', '', 'happy')] },
        { t: '"형님 아이들은 이 고센에서 배곯을 일 없을 거예요."', lines: [N('judah', '네 곳간 덕분이지. …아니, 너를 거기 먼저 보내신 분 덕분이지.', '', 'tender')] }] }], reward: { silver: 10, heart: 1 } }, /* v18.60 창 43:8–9 · 44:33 */
  g_story: { giver: 'jacob', title: '아버지와 저녁 이야기', when: goshenOn, repeat: 2, offer: ['요셉아, 오늘 저녁 모닥불가에서 이 늙은 아비와 이야기 좀 하자꾸나.'],
    obj: [{ t: '고센 모닥불가에 앉기 (저녁)', ok: S => S.flags.fsNight === (S.time % 24 < 5 ? S.day - 1 : S.day) && Math.hypot(Gm().P.x - GOSHEN[0], Gm().P.z - GOSHEN[1]) < 30 }], loc: () => ({ x: GOSHEN[0], z: GOSHEN[1] + 1 }),
    prog: '해가 지면 모닥불가로 오너라.', done: ['네 할아버지 이삭도, 증조할아버지 아브라함도 이렇게 불가에서 하나님 이야기를 하셨단다.', '내가 벧엘에서 본 사다리… 하나님은 그때 한 약속을 다 지키셨구나. 너를 내게 돌려주셨으니.'],
    reward: { insight: 1, items: { jacobGift: 1 } } },
  g_benj: { giver: 'benjamin2', title: '베냐민과 별 세기', when: goshenOn, repeat: 3, offer: ['형! 어릴 때 형이 별 이야기 해 줬던 거 기억나? 오늘 밤 모래 언덕에서 같이 별 보자.'],
    obj: [{ t: '남쪽 모래 언덕에서 별 바라보기 (밤)', ok: S => { const r = (S.flags.sev || {}).stars; return !!(r && r.n && r.n > (S.q.gbStars || 0)); } }], loc: () => ({ x: -6, z: 198 }),
    start(S) { const r = (S.flags.sev || {}).stars; S.q.gbStars = r ? r.n : 0; const b = Gm().ENT.npcs.benjamin2; if (b) b.follow = true; GG.UI.toast('베냐민이 함께 걸어요 · 남쪽 모래 언덕으로'); }, finish(S) { const b = Gm().ENT.npcs.benjamin2; if (b) b.follow = false; }, /* v18.56 he comes along: 「같이 별 보자」 */ prog: '형, 같이 가자! 남쪽 모래 언덕이야. 밤에!', done: ['형, 별이 정말 셀 수 없이 많더라. 아브라함 할아버지 약속 이야기, 이제 나도 내 아이들한테 해 줄 거야.'],
    reward: { heart: 1, items: { raisins: 2 } } },
};
// the lamb is picked up by talking to it
const lambTalk = GG.Life && GG.Life.talk;
if (GG.Life) GG.Life.talk = function (id) { if (id === 'glamb') { const S = Gm().S(); S.q.gLamb = 1; Gm().removeNPC('glamb'); GG.UI.toast('어린양을 품에 안았어요 · 르우벤에게 데려가요'); return true; } return lambTalk.apply(this, arguments); };
// keep the Goshen camp (fixed records) and the family in place after loading
const RT_G = { t: 0 };
function goshenTick(dt, S) { if (!S || !S.q || !S.q.goshen || idx(S) < ORDER.indexOf('g8_pharaoh')) return; if ((RT_G.t -= dt) > 0) return; RT_G.t = 2;
  if ((!S.flags.gvil || !S.flags.folds) && !(RT.retryFolds>0)) {
    goshenCamp(S);
    RT.retryFolds=10;
  }else if(RT.retryFolds>0)RT.retryFolds--;
  // The palace audience stages Jacob at the gate and the five brothers
  // in the courtyard. A delayed first camp tick must never recall them.
  if(S.step==='g8_pharaoh')return;
  if(RT.gPlaced!==S&&!(GG.Cine&&GG.Cine.on)){RT.gPlaced=S;placeGoshen(S);}
}
