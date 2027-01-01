/* 약속의 길 — 나일로미터 (나일 강 수위 재는 돌계단) · 곡식 세기 · 한 헤카트 재기
   옛 애굽 사람들은 강가에 돌계단을 쌓고 눈금을 새겨 해마다 나일 강이 얼마나 불었는지 쟀어요. 물이 알맞게 불면 풍년,
   모자라면 흉년이었지요. 바로의 꿈(살진 소 일곱, 마른 소 일곱)을 풀었던 요셉에게 이 눈금은 남의 일이 아니었어요.
   · 도성 강가의 돌계단에서 A 「나일 강 수위 재기」(하루 한 번): 지금 계절과 물 높이를 서기 석판에 적어요.
     계절마다 처음 적으면 깨달음 +1, 세 계절을 다 적으면 「강을 읽는 사람」 카드. 풍년·흉년마다 요셉의 혼잣말이 달라요.
   · 계단 곁의 늙은 수위 서기 「네브」가 말을 걸어요(눈금 읽는 법, 옛 흉년 이야기).
   · 성읍 곳간 계단에서 서기 돕기, 계단 왼쪽에서 곡식 한 헤카트 재기.
     다 맞추면 은 6 · 정확히 맞춘 날이 쌓이면 창세기 41:49 카드 (「셀 수 없을 만큼 많아 세기를 그쳤더라」). */
'use strict';
(function (G) {
const Game = G.Game, EP = G.EP && G.EP.joseph, AI = G.NpcAI; if (!EP) return;
const S = () => Game.S(), P = () => Game.P, sfx = (n, o) => G.Audio && G.Audio.sfx(n, o), rnd = a => a[Math.floor(Math.random() * a.length)];
const pop = (t, s, i) => G.UI.pop ? G.UI.pop(t, s, i) : G.UI.toast(s ? t + ' · ' + s : t);
const ord = () => Game.stepOrder(), after = k => { const s = S(), o = ord(); return !!s && o.indexOf(s.step) >= o.indexOf(k); };
const famine = () => after('c6_open') && S().step !== 'j_end';
const NM = { x: 0, z: 0, f: 0, ok: false };
// ------------------------------------------------------------------ the stairway, on the city's riverbank
const pb = EP.build; EP.build = function (W) { if (pb) pb.apply(this, arguments); try { const v = (EP.villages || []).find(q => q.id === 'city'), r = v && v.spots && v.spots.river; if (!r) return;
  const wl = W.water ? W.water.level : -99; let bx = r[0], bz = r[1], dx = r[0] - v.x, dz = r[1] - v.z; const L = Math.hypot(dx, dz) || 1; dx /= L; dz /= L;
  /* walk along the bank a little so it does not sit on the villagers' washing place */ const sx = -dz, sz = dx; bx += sx * 9; bz += sz * 9;
  for (let k = 0; k < 12 && W.heightAt(bx, bz) < wl + 0.3; k++) { bx -= dx; bz -= dz; } const f = Math.atan2(dx, dz), y = W.heightAt(bx, bz);
  Object.assign(NM, { x: bx, z: bz, f, ok: true, y });
  W.place((g, M) => { const ST = [0xd8c8a8, 0xc8b898, 0xbcac8c];
    for (let i = 0; i < 9; i++) g.box(2.6, 0.5, 0.7, { m: M, at: [0, -i * 0.32, 0.4 + i * 0.62], c: ST[i % 3], j: 0.04 }); /* steps going down into the river */
    for (const s2 of [1, -1]) g.box(0.5, 1.2 + 2.6, 6.2, { m: M, at: [1.55 * s2, -0.9, 2.8], c: 0xc0b090, j: 0.05 }); /* side walls */
    g.box(0.36, 3.6, 0.36, { m: M, at: [-1.05, -0.3, 4.6], c: 0xe4d4b0 }); for (let i = 0; i < 9; i++) g.box(0.4, 0.04, 0.4, { m: M, at: [-1.05, -1.9 + i * 0.4, 4.6], c: i % 3 === 0 ? 0x2c5aa0 : 0x6a4a30, j: 0 }); /* the marked column: a blue mark every three cubits */
    g.box(0.9, 0.5, 0.5, { m: M, at: [1.9, 0.25, -0.6], c: 0xb8a888 }); g.box(0.5, 0.04, 0.36, { m: M, at: [1.9, 0.52, -0.6], c: 0x7a7a70 }); /* the scribe's seat and slate */
  }, bx, bz, { y: y + 0.02, ry: f, col: null });
  for (const s2 of [1, -1]) W.addCol({ x: bx + Math.cos(f) * 1.55 * s2 + dx * 2.8, z: bz - Math.sin(f) * 1.55 * s2 + dz * 2.8, w: 0.5, d: 6.2, a: f, y0: y - 3, y1: y + 0.4 });
  /* the steps carry a walker down to the water (they were only drawn: feet went through them) */
  if (W.addStair) { const q = { x: bx, z: bz, a: f, y: y + 0.02, u0: -1.3, u1: 1.3, npc: true }; W.addStair(Object.assign({ va: -0.3, vb: 0.05, v0: -0.3, y0: 0, v1: 0.05, y1: 0.27 }, q)); W.addStair(Object.assign({ va: 0.05, vb: 5.71, v0: 5.09, y0: -2.29, v1: 0.13, y1: 0.27, n: 8 }, q)); }
  addKeeper(W);
} catch (e) { console.error('egypt3', e); } };
// the old gauge keeper (added while the world is built: the NPCs are made right after)
const vl = id => { for (const v of EP.villages || []) { const f = (v.folk || []).find(q => q.id === id); if (f) return f.look; } return null; };
const NEB = ['눈금이 넉넉히 차오르면 풍년이에요. 모자라면 배고프고, 너무 넘치면 마을이 잠기지요.', '내 아버지도, 할아버지도 이 계단에서 물을 쟀어요. 강은 거짓말을 안 해요.', '총리께서 바로의 꿈을 푸셨다지요? 저는 그 뒤로 눈금을 더 꼼꼼히 적어요.', '옛날, 우리 할아버지 때 일곱 해 동안 강이 안 분 적이 있었답니다. 그때 사람들은 나무껍질까지 먹었다지요.', '물은 남쪽 먼 산에서 온답니다. 거기 비가 와야 여기 밭이 산다니, 참 신기하지 않아요?'];
const NEBF = ['요즘 눈금을 보면 가슴이 철렁해요. 총리께서 곳간을 지어 두지 않았다면…', '흉년에도 저는 날마다 눈금을 적어요. 언젠가 다시 물이 차오르는 날을 첫 번째로 보려고요.'];
function addKeeper(W) { if (!NM.ok || !EP.npcs) return; for (let i = EP.npcs.length - 1; i >= 0; i--) if (EP.npcs[i].id === 'nmNeb') EP.npcs.splice(i, 1); const L = vl('ct_mer') || vl('ct_pot');
  const x = NM.x + Math.cos(NM.f) * 1.9 - Math.sin(NM.f) * 1.2, z = NM.z - Math.sin(NM.f) * 1.9 - Math.cos(NM.f) * 1.2; /* v18.34 behind his seat, not in it */
  EP.npcs.push({ id: 'nmNeb', name: '수위 서기 하피', look: Object.assign({}, L || {}, { skin: 0x9a6a40, top: 0xece2c8, age: 'old', beard: null, hair: 0xd8d0c0 } /* v18.42 shaved */), x, z, face: NM.f + Math.PI, talkR: 2.4, noBond: true, show: s => after('c5_patrol'), persona: '나일 강 수위를 평생 재 온 늙은 서기. 숫자에 엄격하지만 강 이야기만 나오면 눈이 반짝인다.' }); }
if (G.Life && G.Life.talk) { const t0 = G.Life.talk; G.Life.talk = function (id) { if (id !== 'nmNeb') return t0.apply(this, arguments); const n = Game.ENT.npcs[id]; if (n) n.talking = true;
  const s = S(), log = s.flags.nmLog || {}, met = s.flags.nebMet; s.flags.nebMet = 1; let t;
  if (!met) t = '처음 뵙겠습니다, 총리님. 저는 이 계단을 마흔 해 지켜 온 수위 서기 하피예요. 강물이 얼마나 불었는지 날마다 이 눈금에 적지요.';
  else if (s.step === 'j_end') t = '총리님! 어제 눈금이 한 자 올랐어요! 마른 해가 끝나 가는 거예요. 제가 제일 먼저 봤어요!';
  else if (s.flags.nmCard) t = rnd(['허허, 이제 총리께서 저보다 강을 더 잘 읽으세요.', '세 계절 눈금을 다 적으셨으니, 우리 서기들 사이에서 소문이 났어요.']);
  else if (Object.keys(log).length) { const left = ['akhet', 'peret', 'shemu'].filter(k => !log[k]).map(k => ({ akhet: '범람기', peret: '씨 뿌림', shemu: '거둠' })[k]); t = left.length ? `${Object.keys(log).length === 1 ? '첫 눈금을' : '눈금을'} 적으셨네요. 이제 ${left.join('·')} 철만 남았어요.` : rnd(NEB); }
  else t = rnd(famine() ? NEBF.concat(NEB.slice(3)) : NEB);
  G.UI.say([{ n: '수위 서기 하피', t }], () => { if (n) n.talking = false; }); return true; }; } /* v18.34 return true: otherwise the default 「평안하시오.」 replaced his line */
// ------------------------------------------------------------------ reading the level
const LEVEL = () => { const s = S(), z = G.Nile ? G.Nile.season(s) : { k: 'peret', n: '' }, off = G.Nile && G.Nile.offset ? G.Nile.offset() : 0; const cub = Math.round(14 + off * 6 + (z.k === 'akhet' ? 1 : z.k === 'shemu' ? -2 : 0)); return { z, cub: famine() ? Math.min(cub, 11) : cub }; };
const WORD = (c, k) => !famine() && k && k !== 'akhet' ? (k === 'shemu' ? '물이 빠지는 거둠 철이에요 · 이맘때는 낮은 게 당연해요' : '물이 빠져 씨를 뿌리는 철이에요 · 범람기 눈금이 한 해를 정해요') : c >= 18 ? '너무 많이 불었어요 · 둑을 살펴야 해요' : c >= 15 ? '알맞게 불었어요 · 풍년이 들겠어요' : c >= 13 ? '조금 모자라요 · 물길을 잘 대야 해요' : '물이 거의 불지 않았어요 · 흉년의 눈금이에요';
const MUSE = { plenty: ['(물이 넉넉하다… 하나님이 바로에게 보이신 살진 소 일곱 마리의 해로구나.)', '(이 넉넉함이 끝나는 날이 온다. 오늘 한 자루라도 더 곳간에 쌓아야지.)', '(강도 하나님의 손 안에 있다. 넘치게 하시는 분도, 마르게 하시는 분도.)'],
  famine: ['(눈금이 바닥에 닿았다… 마른 소 일곱 마리가 살진 소를 삼킨다더니.)', '(곳간의 곡식이 사람들을 살린다. 하나님이 먼저 알려 주셔서 다행이야.)', '(아버지 계신 가나안도 이 가뭄을 겪고 있겠지… 하나님, 그들을 지켜 주세요.)'] };
function read() { const s = S(), { z, cub } = LEVEL(), log = s.flags.nmLog = s.flags.nmLog || {}, first = !log[z.k]; s.flags.nmDay = s.day; log[z.k] = cub;
  if (G.Acts && G.Acts.play) G.Acts.play('kneelRest', { quiet: true }); sfx('water', { vol: 0.5 });
  const ls = [{ n: '나일 강 수위', t: `${z.n || '지금'} · 눈금 ${cub}자 — ${WORD(cub, z.k)}` }, { n: '요셉', t: rnd(MUSE[famine() ? 'famine' : 'plenty']) }];
  G.UI.say(ls, () => { if (G.Acts && G.Acts.stop) G.Acts.stop(); if (first) { if (Game.insight) Game.insight(1, '나일 강 수위 기록'); pop('수위를 적었어요', `${z.n} · ${cub}자 · 깨달음 +1`, 'drop'); } else pop('수위를 적었어요', `${cub}자`, 'drop');
    if (Object.keys(log).length >= 3 && !s.flags.nmCard) { s.flags.nmCard = 1; setTimeout(() => G.UI.featCard && G.UI.featCard('nilo', { kick: '세 계절의 눈금', n: '강을 읽는 사람', ic: 'star', d: '범람기·씨 뿌림·거둠, 세 계절의 나일 강 눈금을 모두 적었어요. 애굽의 풍년과 흉년은 이 눈금에 먼저 나타났어요. 요셉은 하나님이 보여 주신 꿈과 이 강을 함께 읽었어요.' }), 700); } G.UI.hud(); }); }
// ------------------------------------------------------------------ counting the grain at the city storehouse
// The separate measuring table is optional. A date ration is granted
// once per game day, without touching story grain, money or quest flags.
const CT=G.GrainRecord={on:false,fixture:null,spot:null};
const isBuilt=s=>s?.built?.granA && G.Labor?.KD.heqat;
const buildYard=EP.build;
EP.build=function(W){
  buildYard.apply(this,arguments);
  const gr=granary();
  if(!gr)return;
  const x=gr.x-5.25,z=gr.z+1.082,y=W.heightAt(x,z);
  CT.spot={x,z,f:Math.PI};
  CT.fixture={x,z:z-.713,w:1.041,d:.926,y0:y-.13,y1:y+.981,on:false};
  W.addCol(CT.fixture);
};
CT.nearby=function(){
  const a=CT.spot,p=P();
  if(!a||!CT.fixture||!p)return null;
  CT.fixture.on=!!isBuilt(S());
  return CT.fixture.on && Math.abs(p.x-a.x)<22 && Math.abs(p.z-a.z)<22 ? a : null;
};
// This folded leaf only appears in the journal. It never schedules
// popups, advances objectives or awards a point for reading.
CT.leaf=function(s){
  const f=s.flags||{},did=f.labored||{},n=f.heqatCount|0;
  const mud=did['벽돌 찍기']||did['흙벽돌 찍기'],grain=did['키질'],tally=f.ctPerfect;
  if(!(mud||grain||tally||n))return '';
  const entries=[];
  const entry=(title,t,credit,href)=>{
    entries.push(`<section><b>${title}</b><p>${t}</p><a href="${href}" target="_blank" rel="noopener noreferrer">${credit} ↗</a></section>`);
  };
  if(n)entry('한 헤카트의 무게는 늘 같을까?',
    '헤카트는 부피를 재는 단위라서 곡식에 따라 무게가 달라요. 중왕국의 한 헤카트는 약 4.8리터였고 열 헤카트가 한 카르였어요. 시대에 따라 셈법도 달라졌어요.',
    '런던대학교 UCL · 부피 단위','https://www.ucl.ac.uk/museums-static/digitalegypt/weights/volume.html');
  if(tally)entry('흰 나무판에 남은 흔적',
    '곡식을 쌓는 곳과 수량을 적는 마당이 나뉜 곳간 모형이 남아 있어요. 그 안의 서기들은 파피루스와 나무판을 나눠 쓰고 있어요.',
    '메트로폴리탄 미술관 · 메케트레의 곳간','https://www.metmuseum.org/art/collection/search/545281');
  if(n)entry('일을 마친 뒤의 대추야자',
    '어느 날 일꾼들에게 곡식과 대추야자를 얼마나 나눠 줬는지 적은 파피루스가 남아 있어요. 게임에서는 그 장부에 착안해 하루에 한 알을 건네요.',
    '메트로폴리탄 미술관 · 일꾼의 급여 장부','https://www.metmuseum.org/art/collection/search/545455');
  if(grain)entry('바람이 고르는 낟알',
    '탈곡한 이삭을 두 손에 든 나무 주걱으로 던져 올려요. 무거운 낟알은 발치에 떨어지고 가벼운 겨는 바람에 밀려나요. 라훈에서도 키질용 주걱이 나왔어요.',
    '런던대학교 UCL · 라훈의 농기구','https://www.ucl.ac.uk/museums-static/digitalegypt/lahun/town/agriculture.html');
  if(mud)entry('한 장씩 남는 흙벽돌',
    '짚을 섞은 진흙을 빈 나무틀에 눌러 담고 틀만 빼내요. 갓 찍은 벽돌은 마당에 늘어놓아 햇볕에 말려요. 중왕국의 작은 나무틀 모형도 남아 있어요.',
    '메트로폴리탄 미술관 · 벽돌틀 모형','https://www.metmuseum.org/art/collection/search/555759');
  return `<details class="nileLeaf"><summary>나일강의 일과 도구${n?`<small>곡식을 잰 날 ${n}일</small>`:''}</summary>
    <div>${entries.join('')}<p class="period">여러 시기의 생활 자료를 참고했어요. 이 유물로 요셉의 연대를 정할 수는 없어요.</p></div>
  </details>`;
};


function measure(){
  const s=S(),q=CT.spot,p=P();
  if(!q||!isBuilt(s)||CT.on||G.UI.busy()||famine()||p.ride||p.swim||
     !after('c5_patrol')||Math.hypot(q.x-p.x,q.z-p.z)>2.4)return;
  CT.on=true;
  const ok=G.Labor.play('count',{title:'곡식 한 헤카트',need:3},done=>{
    CT.on=false;
    if(!done || s!==S())return;
    const f=s.flags;
    if(f.heqatDay!==s.day){
      f.heqatDay=s.day;
      f.heqatCount=(f.heqatCount||0)+1;
      Game.give('dates',1);
      Game.save(true);
    }
    G.UI.hud();
  });
  if(!ok)CT.on=false;
}

function granary() { const sp = EP.spots && EP.spots.granaryA; return sp ? { x: sp[0], z: sp[1] + 4 } : null; }
/* v50 예전에는 지나가는 자루를 파란 줄에서 눌러 맞추는 놀이였는데, 글자가 깨지고 무엇을 하라는지 알 수 없었어요.
   이제 서기 곁에 서서 자루를 하나씩 짚어 세고, 흰 나무판에 금을 긋는 짧은 손 장면이에요 (js/labor.js의 tally). 틀리거나 지는 일은 없어요. */
function startCount() { if (CT.on || G.UI.busy()) return; const s = S(), p = P(), gr = granary(); CT.on = true; if (gr) p.face = Math.atan2(gr.x - p.x, gr.z - 4 - p.z);
  G.UI.minigame('count', { title: '곡식 세기', hint: '쌓인 자루를 하나씩 짚어 세면, 서기가 흰 나무판에 금을 그어요.', need: 6, dur: 60, btn: '기록', unit: '자루' }, ok => { CT.on = false; if (ok === false) return; s.flags.ctDay = s.day; s.flags.ctPerfect = (s.flags.ctPerfect || 0) + 1; const before=s.silver; Game.silver(5); G.UI.toast('은 +'+(s.silver-before));
    if (s.flags.ctPerfect >= 3 && !s.flags.ctCard) { s.flags.ctCard = 1; setTimeout(() => G.UI.featCard && G.UI.featCard('count', { kick: '창세기 41:49', n: '셀 수 없을 만큼', ic: 'star', d: '요셉이 곡식을 바다의 모래같이 쌓았어요. 셀 수 없을 만큼 많아 세기를 그쳤대요. (창 41:49)' }), 900); } G.UI.hud(); Game.save(true); }); }
// ------------------------------------------------------------------ actions
Game.CTX.push(function (s) { const p = P(); if (!after('c5_patrol') || p.ride || p.swim || p.act || Game.cineOn || (s.q && s.q.riding)) return null; const out = [];
  if (NM.ok) { const ax = NM.x + Math.sin(NM.f) * 1.0, az = NM.z + Math.cos(NM.f) * 1.0, d = Math.hypot(ax - p.x, az - p.z);
    if (d < 2.6) out.push(s.flags.nmDay === s.day ? { d: d - 0.3, label: '나일 강 수위 · 오늘은 적었어요', disabled: true, x: ax, z: az, y: 0.8, key: 'nmRead' } : { d: d - 0.6, label: '나일 강 수위 재기', x: ax, z: az, y: 0.8, key: 'nmRead', noMagnet: true, use: read }); }
  const gr = granary(); if (gr && !famine() && s.built && s.built.granA) { /* v18.34 only once the city storehouse stands */ const d = Math.hypot(gr.x - p.x, gr.z - p.z); if (d < 4.5) out.push(s.flags.ctDay === s.day ? { d: d + 0.4, label: '곡식 세기 · 오늘은 도왔어요', disabled: true, x: gr.x, z: gr.z, y: 1, key: 'ctCount' } : { d: d + 0.2, label: '곳간 서기 돕기 · 곡식 세기', x: gr.x, z: gr.z, y: 1, key: 'ctCount', use: startCount }); }
  const a=CT.nearby();
  if(a&&!famine()&&p.z>a.z-.32){
    const d=Math.hypot(a.x-p.x,a.z-p.z);
    if(d<1.95)out.push({d:d-.47,x:a.x,z:a.z-.39,y:1.02,key:'grainMeasure',
      label:'한 헤카트 재기',noMagnet:true,use:measure});
  }
  return out.length ? out : null; });
(EP.places = EP.places || []).push({ n: '나일로미터 (수위 계단)', get x() { return NM.x; }, get z() { return NM.z; }, when: s => NM.ok && after('c5_patrol') });
/* v18.34 the steps are walkable: going down them follows each tread (you walked through them on the bank's slope) */
/* (the steps' floor is one of the world's stairs now: W.addStair above; it was a floor of its own that jumped a whole step at a time) */
G.Nilometer = NM;
})(window.G);
