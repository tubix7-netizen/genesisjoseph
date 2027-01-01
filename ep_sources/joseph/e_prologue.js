// =================================================================== v18.67 프롤로그 다시 짜기 · 「형들을 찾아서」 (e_prologue.js · 설계표_프롤로그_v18_67.md)
/* 지금의 여덟 단계를 요셉이 직접 겪는 장면으로 늘려요. 걷는 길은 건너뛰지 않아요(a_map.js의 구불구불한 큰길).
   ① 헤브론의 새벽: 이부자리 개기 → 엘닷의 부탁 · 우물에서 세숫물 긷기 → 아버지 대야에 붓기 → 아버지의 부탁(창 37:13–14) · 걱정 · 채색옷(37:3)
   ② 채비: 레아의 보따리 · 물가죽 부대(우물에서 채우기) · 엘닷의 지팡이와 땅바닥 지도 · 베냐민의 약속 → 배웅
   ③ 큰길: 길 표시 돌무더기(집중) · 상수리나무 그늘에서 쉬기 · 지친 나그네에게 물 나누기(소식)
   ④ 목동 아이 미가: 우는 아이 → 가시덤불의 새끼양(안고 오기) → 나뭇가지 여섯 · 텐트 세우기 → 해 질 녘 자칼 둘 쫓기
      → 미가의 아버지(보리 · 소금 · 렌틸) → 미가네 장막에서 첫 밤
   ⑤ 둘째 날 길: 마른 시내 · 올리브 밭 · 가나안 마을 우물(물 긷기를 돕고 물과 빵) → 해 질 녘 세겜 골짜기를 내려다보는 언덕
   ⑥ 세겜 들판 어귀의 밤: 마른 나뭇가지 셋 → 부싯돌 · 불씨 → 요리(보리떡 · 렌틸 죽) → 먹기 → 열한 별(창 37:9) → 불가에서 자기
   ⑦ 세겜 들판: 흔적 넷(식은 재 · 발굽 자국 · 돌 표시 · 깨진 물동이) → 헤매기(창 37:15) → 들판의 사람(37:15–17) · 언덕까지 함께 걷기
   ⑧ 도단 길: 바위 골짜기 → 도단 우물가 여인들 → 언덕에서 형들이 먼저 본다(37:18) → 도단 들판(37:19–24) */
Object.assign(NM, { shepBoy: '목동 아이 미가', prDad: '미가의 아버지', prTrav: '지친 나그네', prWellW: '우물가의 가나안 여인', prDotW1: '도단 우물가의 여인', prDotW2: '물동이 진 소녀', hServ: '종 엘닷' });
{ const sb = npcs.find(n => n.id === 'shepBoy'); if (sb) Object.assign(sb, { name: '목동 아이 미가', x: SPOTS.micah[0], z: SPOTS.micah[1], wander: 0, show: S => between(S, 'p_road', 'p_road2') && !(S.q.pr && S.q.pr.mGone), chat: ['형, 그 알록달록한 옷 정말 멋져요!', '우리 양들 중에 제일 말썽쟁이는 꼬리 까만 녀석이에요.'] }); }
{ const hs = npcs.find(n => n.id === 'hServ'); if (hs) hs.name = '종 엘닷'; }
npcs.push(
  { id: 'prTrav', name: '지친 나그네', look: { skin: 0xb88456, top: 0x8a7a60, trim: 0x4a3a2a, hair: 0xb8b0a6, beard: 'long', beardCol: 0xd0c8be, age: 'old', headwear: 'cloth', clothCol: 0xc8b896, bandCol: 0x4a3a2a, legWrap: 0x6a5a48 }, x: SPOTS.shadeOak[0] + 1.6, z: SPOTS.shadeOak[1] - 1.2, face: 0.9, sit: true, talkR: 2.8, noBond: true, show: S => S.step === 'p_road' },
  { id: 'prDad', name: '미가의 아버지', look: { skin: 0xc08a5a, top: 0x8a8462, under: 0xd0c4a4, trim: 0x5a4a32, belt: 0x4a3420, hair: 0x2a1c14, beard: 'short', beardCol: 0x2a1c14, headwear: 'band', bandCol: 0x9a3a2a, goatskin: true, legWrap: 0x6a5a48 }, x: SPOTS.micahTent[0] + 4, z: SPOTS.micahTent[1] + 2, face: -1.2, prop: 'staff', talkR: 2.8, noBond: true, show: S => !!(S.q.pr && S.q.pr.mi >= 6) && before(S, 'p_night') },
  { id: 'prWellW', name: '우물가의 가나안 여인', look: { skin: 0xc8946a, fem: true, long: true, top: 0x9a5a3a, under: 0x9a5a3a, trim: 0x3a3a5a, headwear: 'veil', clothCol: 0xd8c8a8, clothStripe: 0x9a5a3a, hair: 0x2a1a12 }, x: SPOTS.hamletWell[0] + 0.51, z: SPOTS.hamletWell[1] + 0.74, face: -2.54, talkR: 2.8, noBond: true, act: 'gather', show: S => between(S, 'p_road2', 'p_night') },
  { id: 'prDotW1', name: '도단 우물가의 여인', look: { skin: 0xc08a5a, fem: true, long: true, top: 0x6a7a5a, under: 0x6a7a5a, trim: 0x8a3a2a, headwear: 'veil', clothCol: 0xe0d4bc, clothStripe: 0x6a7a5a, hair: 0x1a1410 }, x: SPOTS.dothanWell[0] + 1.6, z: SPOTS.dothanWell[1], face: -1.5, talkR: 2.8, noBond: true, show: S => S.step === 'p_dothan' },
  { id: 'prDotW2', name: '물동이 진 소녀', look: KID({ fem: true, top: 0xb8a47e, hairStyle: 'braid' }), scale: 0.78, x: SPOTS.dothanWell[0] - 1.4, z: SPOTS.dothanWell[1] + 1.2, face: 1.2, talkR: 2.4, noBond: true, show: S => S.step === 'p_dothan', chat: ['언니, 물동이가 너무 무거워요.', '그 옷 진짜 예뻐요!'] });
for (let i = 0; i < 5; i++) npcs.push({ id: 'prFlock' + i, name: '미가네 양', animal: i === 3 ? 'goat' : 'sheep', pattern: i === 1 ? 'black' : 'plain', x: SPOTS.micah[0] - 6 + (i % 3) * 2.2, z: SPOTS.micah[1] - 4 + Math.floor(i / 3) * 2, wander: 4, noTalk: true, noTag: true, show: S => between(S, 'p_road', 'p_road2') });
/* the old pick-ups are now part of the scenes: the bread comes from Leah, the straw bed is not where he sleeps (he sleeps by his fire) */
{ const bed = specials.find(sp => sp.id === 'restBed'); if (bed) bed.on = () => false; }

const PR = S => S.q.pr || (S.q.pr = { mi: 0, br: {}, fb: {}, clue4: 0 });
const nearG = (x, z, r) => Math.hypot(Gm().P.x - x, Gm().P.z - z) < r;
const prPop = (t, s, ic) => (GG.UI.pop || GG.UI.toast)(t, s, ic || 'star');
const mg = (k, o, cb) => GG.UI.minigame(k, o, cb);
const MICAH_ROADSIDE = [157.5, 118.3];
const LOST_LAMB = [121.5, 117.5]; /* v50 up the slope to the west, some 36 m off (it used to stand right behind the boy) */
const LAMB_SIGN = [[146.4, 118.6], [134, 117]]; /* small hoofprints, then a tuft of black wool on a thorn */
const lambGoal = q => (q.sign || 0) < 2 ? LAMB_SIGN[q.sign || 0] : LOST_LAMB;
const SHECHEM_TRACK = [[149.5, 18.5], [154, 16.5], [160, 14], [165.2, 11.2], [169.4, 6.1], [172.5, 1.3], [175.3, -2.5], [178, -6]];

function roadsideLamb(S, G) {
  let lamb = G.npc('roadLamb');
  if (!lamb) {
    const [x, z] = LOST_LAMB;
    lamb = G.spawnNPC({ id: 'roadLamb', name: '새끼양', animal: 'sheep', pattern: 'black',
      scale: 0.62, x, z, face: 1.1, noTalk: true, noTag: true, fixedFace:true });
    // The full-size livestock radius otherwise stops the hand outside the fleece.
    if(lamb.col)lamb.col.r=.132;
  }
  if (PR(S).rescue === 'escort') G.npcFollow(lamb.id, true);
  return lamb;
}


function roadsideJackal(G, staged=false) {
  const C=GG.Combat, [x,z]=LOST_LAMB;
  const a=C.wild().find(w=>w.special==='roadJackal' && w.st!=='gone' && w.st!=='dead') ||
    C.spawn('jackal',x-(staged?9.3:5),z+(staged?2.23:1),{special:'roadJackal',scale:.9});
  a.d={...a.d,hp:16,dmg:3,speed:4.6,beh:'hunt',aggro:15};
  a.hp=a.hpMax=a.d.hp;
  a.face=Math.atan2(G.P.x-a.x,G.P.z-a.z);
  a.angry=!staged;
  a.st='alert';a.t=.76;
  if(staged)a.scenePace=0;else delete a.scenePace;
  return a;
}
function greetKamang(S,G,lamb,friend){
  const p=G.P,q=PR(S), [x,z]=LOST_LAMB;
  if(!lamb||G.cineOn||q.rescue!=='search')return;
  if(p.crouch)GG.Vitals?.crouch(false);
  const W=G.W(), y=W.heightAt(x,z), d=(p.z-z)>0?1:-1;
  const point=(dx,dz,h)=>[x+dx,W.heightAt(x+dx,z+dz)+h,z+dz];
  const a=roadsideJackal(G,true);
  const growl=()=>{a.snarl=.98;G.sfx('growl',{x:a.x,z:a.z,pitch:.93,vol:.78});};
  // Keep the same jackal for the shot, the last slow step and the encounter.
  // Side effects stay in the last callback so skipping and resuming are safe.
  let heard=false;
  const move=t=>{
    const f=clamp(t/4.65,0,1);
    a.x=x-9.3+4.34*f;a.z=z+2.23-1.09*f+.2*Math.sin(f*Math.PI);
    a.face=Math.atan2(p.x-a.x,p.z-a.z);
    a.scenePace=f<1?.96:0;
  };
  const defend=()=>{
    document.body.classList.remove('pettingKamang');
    if(p.emote?.k==='pet')p.emote=null;
    p.petTarget=null;lamb.st.alert=false;
    move(4.65);
    const staff=G.tool('staff') && (G.hand()==='staff' || !GG.Combat.owns('sling'));
    if(staff)G.hold('staff',true);else slingGive(S,G,true);
    q.rescue='fight';q.jackalGear=staff?'staff':'sling';
    roadsideJackal(G);
    p.face=Math.atan2(a.x-p.x,a.z-p.z);
    G.CAM.yaw=p.face+Math.PI;
    G.CAM.pitch=clamp(Math.atan2(p.y-W.heightAt(a.x,a.z)+.82,Math.hypot(a.x-p.x,a.z-p.z)),.16,.644);
    // Keep control live during its last cautious step, including a skipped shot.
    a.scenePace=.33;a.caution=.86;
    if(GG.Lock){GG.Lock.aim=null;GG.Lock.target=a;}
    if(GG.Still){GG.Still.act=5;GG.Still.hud=6;}
    G.UI.quest();G.save(true);
  };
  const pet={k:'pet',t:0,dur:2.94};
  GG.Life?.hush();
  p.petTarget=friend;p.emote=pet;
  document.body.classList.add('pettingKamang');
  const eye=[x+.05,y+.64,z+.17*d];
  GG.Cine.play([
    {cam:point(2.26,.89*d,1.39),cam2:point(1.67,.35*d,.74),look:eye,look2:[x+.09,y+.488,z+.06*d],
      fov:1.04,fov2:.976,dur:2.72,
      fn:()=>G.sfx('bleat',{x,z,vol:.45,pitch:1.16}),
      each:t=>{
        pet.t=t;move(Math.max(0,t-1.4));
        if(t>1.68&&!heard){heard=true;growl();lamb.st.alert=true;}
      }},
    {cam:point(-6.53,.71,.61),cam2:point(-4.32,.91,.68),
      look:t=>{const f=(1.32+t)/4.65;return point(-9.3+4.34*f,2.23-1.09*f+.21*Math.sin(f*Math.PI),.41);},fov:.842,fov2:.901,dur:2.48,keepFrame:true,
      fn:()=>{p.emote=null;p.petTarget=null;lamb.st.alert=true;if(!heard)growl();a.snarl=1.17;},
      each:t=>{move(1.32+t);p.face+=GG.angDiff(p.face,Math.atan2(a.x-p.x,a.z-p.z))*.16;}},
    {cam:[x+1.91,y+2.92,z-.64*d],cam2:[x+3.14,y+3.29,z-.75],
      look:point(-1.83,.49,.69),look2:point(-1.76,.47,.77),fov:1.09,dur:.94,keepFrame:true,
      fn:growl,each:t=>move(3.8+t)}
  ],defend);
}
function kamangAction(S,G,p){
  const n=G.npc('roadLamb');if(!n||G.dist(...LOST_LAMB)>3.56)return;
  const friend={x:n.x,y:n.y,z:n.z,face:n.face,rig:n.rig,mesh:n.mesh,pen:'road',sp:'sheep',lamb:true};
  const posture=GG.Flock.greet(p,friend);
  return {key:'roadLamb',label:'까망이 쓰다듬기',post:posture.post,approach:posture.approach,
    use:()=>greetKamang(S,G,n,friend)};
}

function leadRoadsideLamb(S, G) {
  if(GG.Lock?.target?.special==='roadJackal')GG.Lock.target=null;
  PR(S).rescue = 'escort';
  roadsideLamb(S, G);
  G.sfx('bleat', { x: LOST_LAMB[0], z: LOST_LAMB[1], vol: 0.55 });
  G.UI.toast('까망이가 바짝 붙어 따라와요. 길가의 미가에게 데려가요.');
  G.UI.quest();
  G.save(true);
}

function roadsideTick(S, G) {
  if (S.step !== 'p_road' || !S.q.pr) return;
  const q = S.q.pr;
  if (!q.rescue && !q.micahCalled && G.dist(...MICAH_ROADSIDE) < 20 && !G.UI.busy()) {
    q.micahCalled = 1;
    GG.Life.bubble('shepBoy', '까망아! 까망아, 어디 있니!', 4);
  }
  if (q.rescue === 'search' && !G.UI.busy() && !G.cineOn) { /* the bleating leads him: faint at first, plainer the nearer he comes */
    const d = G.dist(...LOST_LAMB), now = performance.now(); if (!(now < q._bl)) { q._bl = now + 3600 + d * 60; G.sfx('bleat', { x: LOST_LAMB[0], z: LOST_LAMB[1], vol: clamp(0.75 - d * 0.013, 0.16, 0.7), pitch: 1.18 }); }
  }
  if (q.rescue === 'escort' && !q.met && G.dist(...MICAH_ROADSIDE) < 17 && !G.UI.busy()) { q.met = 1; const b = G.npc('shepBoy'); if (b) { GG.Life.bubble('shepBoy', '까망아!', 3); const k = 5 / Math.max(6, G.dist(b.x, b.z)); G.npcWalk('shepBoy', lerp(b.x, G.P.x, k), lerp(b.z, G.P.z, k), null, 2.6); } }
  if (q.rescue !== 'fight') return;
  const a = GG.Combat.wild().find(w => w.special === 'roadJackal');
  if (G.dist(...LOST_LAMB) > 24) {
    if (a) a.st = 'gone';
    q.rescue = 'search';
    G.UI.quest();
    return;
  }
  if (!a) { roadsideJackal(G); return; }
  if (a.st !== 'stun' && a.st !== 'dead' && a.hp > a.hpMax * 0.5) return;
  if (a.st !== 'dead') {
    a.d = { ...a.d, beh: 'flee' };
    a.angry = false;
    a.alert = 0;
    a.st = 'flee';
    a.t = 6;
  }
  leadRoadsideLamb(S, G);
}

function roadsideTalk(S, G) {
  const q = PR(S);
  const micah = G.npc('shepBoy');
  if (q.rescue === 'learn') { if (micah) micah.talking = false; GG.Life.bubble('shepBoy', '저 바위 위예요! 꾹 눌러서 빙빙 돌려요!', 3); return; }
  if (q.rescue === 'done' && q.hunt === 'back') { quailMeal(S, G); return; }
  if (q.rescue === 'done' && /^(track|birds)$/.test(q.hunt || '')) { if (micah) micah.talking = false; GG.Life.bubble('shepBoy', '저 아래 풀밭이에요. 살금살금!', 3); return; }
  if (q.rescue === 'done') { say([N('shepBoy', q.ate ? ['아빠 오시면 자랑할 거예요. 무지개 옷 입은 형이랑 메추라기 구워 먹었다고요!', '뼈는 까망이 못 먹게 묻어 놨어요. 형, 세겜 갔다 오는 길에 또 같이 먹어요!'][(q.ateN = (q.ateN | 0) + 1) % 2] : '이 녀석, 이제 눈 떼면 안 되겠어요.', '', q.ate ? 'happy' : '')]); return; }
  if (q.rescue === 'escort') {
    const lamb = roadsideLamb(S, G);
    if (Math.hypot(lamb.x - (micah ? micah.x : MICAH_ROADSIDE[0]), lamb.z - (micah ? micah.z : MICAH_ROADSIDE[1])) > 8) {
      if (micah) micah.talking = false;
      G.UI.toast('새끼양이 따라올 때까지 잠시 기다려 주세요.');
      return;
    }
    q.rescue = 'done';
    G.npcFollow(lamb.id, false);
    G.npcWalk(lamb.id, (micah ? micah.x : MICAH_ROADSIDE[0]) + 1.2, (micah ? micah.z : MICAH_ROADSIDE[1]) - 0.8, null, 1.5);
    G.give('fig', 2);
    GG.Deeds?.char?.('care', 'micah');
    G.UI.quest();
    G.save(true);
    huntAsk(S, G);
    return;
  }
  if (q.rescue) {
    if (micah) micah.talking = false;
    GG.Life.bubble('shepBoy', (q.sign || 0) < 1 ? '저쪽 비탈에 발굽 자국이 있을 거예요!' : '저 언덕 위예요! 우는 소리가 나요!', 3);
    return;
  }
  say([N('shepBoy', '형, 오는 길에 까만 새끼양 못 보셨어요? 우리 까망이요. 떼에서 제일 어린 녀석이에요.', '', 'sad'), J('못 보았는데. 언제부터 안 보였니?', '', 'tender'), N('shepBoy', '물 먹이고 세어 보니 한 마리가 비어요. 발굽 자국이 저 서쪽 비탈로 나 있는데… 아까 거기서 자칼이 울었어요.', '', 'fear'), Object.assign(N('shepBoy', '남은 양들을 두고 갈 수가 없어요. 형, 까망이 좀 찾아봐 주실 수 있어요?', '', 'sad'), { choices: [
    { t: '너는 양 떼를 지켜. 내가 찾아볼게', then: () => {
      slingTeach(S, G); /* v50 e_sling.js: 물매를 빌려 손을 풀고 떠나요 */
    } },
    { t: '지금은 길을 가야 해' }
  ] })]);
}

const BRANCH_M = [[168, 104], [161, 108], [170, 95]]; /* round Micah's camp · v18.80 three different things (not six of the same): a long pole, pegs, a stone */
const FIND_M = [['쓰러진 나무에서 긴 장대 끌어오기', 'gather', 1.4, 'branch', 2, '기둥 할 장대예요.'], ['마른 덤불에서 말뚝감 꺾기', 'pick', 1, 'branch', 2, '짧고 단단한 가지 넷, 말뚝감이에요.'], ['말뚝 박을 납작한 돌 줍기', 'pick', 0.9, 'stone', 1, '손에 꼭 맞는 납작한 돌이에요.']];
const BRANCH_O = [[SPOTS.restOak[0] - 4, SPOTS.restOak[1] + 3], [SPOTS.restOak[0] + 3.5, SPOTS.restOak[1] + 4.5], [SPOTS.restOak[0] - 2.5, SPOTS.restOak[1] - 4.5]];
const TENT_RY = 2.6;
const BRANCH_C = [[137.5, 99.5], [145.5, 99], [139, 92.5]]; /* round the first night's camp (CAMP1) */

/* the places on the road: a shade oak, the waystone, Micah's flock pen and things, the hamlet and its well, the Dothan well, boulders in the gorge */
const CAMP1 = [141, 96.5]; /* v18.72 the first night: his own fire beside the road */
stations.push({ id: 'fCamp1', type: 'fire', x: CAMP1[0], z: CAMP1[1], r: 3, on: S => !!(S.q && S.q.camp1Lit) || !before(S, 'p_road2') });
function proBuild(W, P) { slingBuild(W, P);
  P((g, M) => { g.cyl(0.42, 0.48, 0.42, 14, { m: M, at: [0, 0.21, 0], c: 0x9a8e7e, j: 0.06 }); g.lathe([[0.42, 0.42], [0.56, 0.6], [0.62, 0.68]], 20, { m: M, c: 0xb5673a, j: 0.03 }); g.lathe([[0.62, 0.68], [0.52, 0.68]], 20, { m: M, c: 0xc47a48, j: 0.02 }); g.lathe([[0.52, 0.68], [0.4, 0.47]], 20, { m: M, c: 0x8a4a2a, j: 0.02 }); g.lathe([[0.4, 0.47], [0.001, 0.47]], 20, { m: M, c: 0x5a3a24, j: 0 }); /* (an open bowl: the outer wall, the rim, the inner wall going down, the bottom — the lid-like top is gone) */ }, 172.4, 149.9, { col: { r: 0.62, h: 0.75 } }); P('jars', 173.5, 151.1, { args: [1], col: null }); P('stool', 170.8, 150.6); /* v18.78 the basin before Jacob's tent: a wide clay basin on a stone stand (it was a small jug and bowl) — empty until water is poured (f_runtime dyn) */
  P('baskets', 179.3, 152.7, { args: [2] }); P('loaves', 178.6, 152.5, { dy: 0.02 }); P('pots', 182.7, 155.8, { ry: 0.6 }); /* the food and the waterskins he packs */
  for (const [dx, dz, s, dy] of [[0, 0, 0.9, 0], [0.15, 0.1, 0.6, 0.55], [-0.05, 0, 0.38, 0.95]]) P('rock', SPOTS.waystone[0] + dx, SPOTS.waystone[1] + dz, { s, dy, keep: 1 }); /* a cairn, not a field of stones */
  P('pots', SPOTS.clue4[0] + 0.4, SPOTS.clue4[1] + 0.2, { ry: 2.2, s: 0.7 }); /* the broken jar */
  P('campfire', CAMP1[0], CAMP1[1], { col: { r: 0.8, h: 0.5 } }); P('woodStack', CAMP1[0] + 1.9, CAMP1[1] + 1.1, { ry: 0.5 });
  P('oak', SPOTS.shadeOak[0], SPOTS.shadeOak[1], { s: 1.4, col: { r: 0.6, h: 3 } });
  P('rockField', SPOTS.waystone[0], SPOTS.waystone[1], { s: 0.45 }); W.addCol({ x: SPOTS.waystone[0], z: SPOTS.waystone[1], r: 0.7, h: 1 });
  P('fence', SPOTS.micah[0] - 6, SPOTS.micah[1] - 7.5, { args: [7] }); P('trough', SPOTS.micah[0] - 3, SPOTS.micah[1] - 6.2, { ry: 0.3 }); P('sacks', SPOTS.micahTent[0] - 2.4, SPOTS.micahTent[1] + 2.2); P('woodStack', SPOTS.micahTent[0] + 3.4, SPOTS.micahTent[1] - 1.6, { ry: 0.4 });
  for (const [x, z] of [[SPOTS.micahLamb[0] - 1.2, SPOTS.micahLamb[1] + 0.8], [SPOTS.micahLamb[0] + 1.1, SPOTS.micahLamb[1] - 0.6], [SPOTS.micahLamb[0], SPOTS.micahLamb[1] + 1.6]]) P('caperBush', x, z, { s: 1.2 });
  for (const [dx, dz, s] of [[-1.5, 0.8, 1.08], [1.1, -1, 0.9], [-0.9, -1.7, 0.72]]) {
    P('caperBush', LOST_LAMB[0] + dx, LOST_LAMB[1] + dz, { s, detail: 1 });
  }
  P('caperBush', LAMB_SIGN[1][0] - 0.5, LAMB_SIGN[1][1] + 0.4, { s: 1, detail: 1 });
  const wildflowers = rng(9081);
  for (const [x, z] of [[151, 123], [143.5, 118], [140.8, 93], [143.8, 78], [142.2, 58], [143.2, 22], [152, 20], [162, 18], [167, 9]]) {
    for (let i = 0; i < 5; i++) P('flowers', x + (wildflowers() - 0.5) * 3.3, z + (wildflowers() - 0.5) * 2.1,
      { s: 0.85 + wildflowers() * 0.5, detail: 1, args: [i < 3 ? 0xe8b448 : 0xa66fc3] });
  }
  for (let i = 0; i < 12; i++) { const x = 150 + (i % 4) * 6.5, z = 54 + Math.floor(i / 4) * 6; P('olive', x, z, { s: 0.9 }); } /* an olive grove beside the second day's road */
  const [hx, hz] = SPOTS.hamlet; P('house', hx - 4, hz + 3, { ry: 0.3, args: [{ retreat: 'oliveRuin', w: 5, d: 4.5, h: 2.6, c: 0xc4b08c }], col: { w: 5, d: 4.5, h: 2.9, cam: true } }); P('house', hx + 3, hz + 6, { ry: -0.2, args: [{ retreat: 'woolRuin', w: 4.5, d: 4, h: 2.5, c: 0xb8a684 }], col: { w: 4.5, d: 4, h: 2.8, cam: true } });
  P('well', SPOTS.hamletWell[0], SPOTS.hamletWell[1]); P('jars', SPOTS.hamletWell[0] + 2.2, SPOTS.hamletWell[1] - 1.4, { args: [3] });
  P('well', SPOTS.dothanWell[0], SPOTS.dothanWell[1]); P('trough', SPOTS.dothanWell[0] - 3.2, SPOTS.dothanWell[1] + 1.6, { ry: 0.6 });
  P('well', SPOTS.dothanWell[0] + 9, SPOTS.dothanWell[1] - 6); /* 「도단」: two wells */
  for (const [dx, dz, s] of [[-2.6, -1, 0.9], [2.8, 1.2, 0.8], [-4.4, 3, 1.1], [4.4, -3.4, 1]]) P('rock', SPOTS.gorge[0] + dx, SPOTS.gorge[1] + dz, { s, keep: 1, col: { r: 0.8 * s, h: 0.7 } });
}

// ------------------------------------------------------------------ hands-on things (CTX)
GG.Game.CTX.push(function (S) { const G = Gm(), p = G.P; if (!S || p.ride || p.act || G.cineOn || GG.UI.busy()) return null; const st = S.step, q = PR(S), out = [];
  const at = (x, z, r, o) => { const d = Math.hypot(x - p.x, z - p.z); if (d < (r || 2.4)) out.push(Object.assign({ d: d - 0.8, x, z, y: 1, noMagnet: true, story: true }, o)); }; /* (the scene's own thing wins over chatting with whoever stands by the well) */
  if (st === 'p_road' || st === 'p_micah') {
    if (st === 'p_road' && q.rescue === 'search') {
      const k = q.sign || 0; if (k < 2) at(LAMB_SIGN[k][0], LAMB_SIGN[k][1], 2.8, { label: k ? '까만 양털 살피기' : '발굽 자국 살피기', key: 'lambSign' + k, approach: /[?&]feel=0\b/.test(location.search) ? 0 : k ? 0.62 : 0.5, soft: 1, use: () => { p.emote = GG.Fit && !GG.Fit.off ? { k: 'touch', t: 0, dur: 2.1, y: k ? 0.53 : 0.06, z: k ? 0.56 : 0.5 } : { k: 'pick', t: 0, dur: 1.5 }; /* 발자국은 무릎을 굽혀, 가시에 걸린 털은 허리를 숙여 살펴요 */ G.sfx('rustle', { vol: 0.5 }); q.sign = k + 1; G.UI.quest(); G.save(true); G.UI.toast(k ? '가시에 걸린 까만 양털이에요. 아직 따뜻해요. 언덕 위에서 울음소리가 나요.' : '아주 작은 발굽 자국이에요. 비틀비틀 서쪽 비탈로 올라갔어요.'); } });
      const greet=kamangAction(S,G,p);
      if(greet)at(...LOST_LAMB,3.56,greet);
    }
    if (st === 'p_micah' && q.mi === 3) BRANCH_M.forEach(([x, z], i) => { const f = FIND_M[i]; if (!q.br[i] && f) at(x, z, 2, { label: f[0], key: 'prBr' + i, use: () => { q.br[i] = 1; p.emote = { k: f[1], t: 0, dur: f[2] }; G.give(f[3], f[4]); G.sfx(i === 1 ? 'rustle' : 'pickup'); GG.UI.toast(f[5]); GG.UI.quest(); const n = [0, 1, 2].filter(k => q.br[k]).length; if (n === 1) GG.Life.bubble('shepBoy', '맞아요, 그거예요!', 2.6); if (n >= 3) { q.mi = 4; GG.UI.quest(); prPop('장대 · 말뚝감 · 돌을 모았어요', '텐트 자리(평평한 풀밭)에서 「텐트 세우기」', 'house'); } } }); });
    if (st === 'p_micah' && q.mi === 4) at(SPOTS.micahTent[0], SPOTS.micahTent[1], 3.2, { label: '텐트 세우기', key: 'prTent', use: buildTent });
    if (st === 'p_micah' && q.mi === 1 && !q.lamb) at(SPOTS.micahLamb[0], SPOTS.micahLamb[1], 2.8, { label: '가시덤불에서 새끼양 떼어 내기', key: 'prLamb', use: () => mg('push', { title: '가시에 걸린 털 떼어 내기', hint: '살살 당겨요. 너무 세게 당기면 새끼양이 놀라요.', btn: '살살 당기기' }, ok => { if (!ok) { GG.UI.toast('새끼양이 버둥거려요 · 다시 살살'); return; } q.lamb = 1; q.mi = 2; lambFollow(); GG.UI.quest(); say([J('쉿, 괜찮아. 이제 미가에게 가자.', '', 'tender'), T('새끼양이 요셉을 따라와요. 미가에게 데려가요.')]); }) });
  }
  if (st === 'p_micah') { q.cb = q.cb || {};
    BRANCH_C.forEach(([x, z], i) => { if (!q.cb[i]) at(x, z, 1.9, { label: `마른 나뭇가지 줍기 (${Object.keys(q.cb).length}/3)`, key: 'prCb' + i, use: () => { q.cb[i] = 1; p.emote = { k: 'pick', t: 0, dur: 0.9 }; G.sfx('pickup'); GG.UI.quest(); } }); });
    if (Object.keys(q.cb).length >= 3 && !S.q.camp1Lit) at(CAMP1[0], CAMP1[1], 3, { label: '불 피우기', key: 'prFire1', use: () => lightFire(S, 'camp1') }); }
  if (st === 'p_night' && !S.q.oakLit) at(SPOTS.restOak[0], SPOTS.restOak[1], 3, { label: '어젯밤처럼 불 피우기', key: 'prFire', use: () => { p.emote = { k: 'gather', t: 0, dur: 1.6 }; S.q.oakLit = 1; G.sfx('fire', { vol: 0.6 }); GG.UI.quest(); say([T('어젯밤 배운 대로 마른 나뭇가지를 모아 불을 피웠어요.'), T('밤하늘에 별이 하나둘 돋아요. 오른쪽 아래 ✦ 「별자리」 단추를 눌러 별을 이어 보세요.')]); } });
  if (st === 'p_shechem' && !q.clue4) at(SPOTS.clue4[0], SPOTS.clue4[1], 2.4, { label: '깨진 물동이 살피기', key: 'prClue4', use: () => { q.clue4 = 1; S.q.clues = (S.q.clues || 0) + 1; GG.UI.quest(); say([T('깨진 물동이가 버려져 있어요. 목자들이 머물다 간 자리예요.')], () => G.checkStep()); } });
  return out.length ? out : null; });

// ------------------------------------------------------------------ pieces of the scenes
function lambFollow() { const G = Gm(); let n = G.npc('prLamb'); if (!n) n = G.spawnNPC({ id: 'prLamb', name: '새끼양', animal: 'sheep', scale: 0.6, x: SPOTS.micahLamb[0], z: SPOTS.micahLamb[1], noTalk: true, noTag: true }); n.follow = true; if (!G.P.follow.includes(n)) G.P.follow.push(n); }
function buildTent() { const S = Gm().S(), q = PR(S), G = Gm();
  say([N('shepBoy', '여기가 좋아요! 평평하고, 바위가 바람을 막아 줘요.', '', 'happy'), T('장대를 세우고 미가의 염소털 천을 덮은 뒤, 말뚝을 돌로 박아 줄을 매요.')], () =>
    mg('count', { title: '말뚝 박기', hint: '주운 돌로 말뚝 머리를 쳐서 땅에 박아요.', need: 6, btn: '탕!', onPress: () => G.sfx('thud', { pitch: 1.2, vol: 0.5 }) }, ok => { if (!ok) { GG.UI.toast('기둥이 기울었어요 · 다시 박아요'); return; }
      mg('push', { title: '천 덮고 줄 당기기', hint: '꾹 눌러 줄을 팽팽하게 당겨요.', btn: '당기기' }, ok2 => { if (!ok2) { GG.UI.toast('천이 흘러내렸어요 · 다시 당겨요'); return; }
        const Bd = GG.Build; if (Bd && Bd.prebuild && !S.flags.prTent) { S.flags.prTent = 1; Bd.prebuild(S, 'tent', SPOTS.micahTent[0], SPOTS.micahTent[1], TENT_RY, '미가네 장막'); if (Bd.attach) try { Bd.attach(S, G.W()); } catch (e) { } }
        G.take && G.take('branch', Math.min(4, G.inv ? G.inv('branch') : 4)); q.mi = 5; G.sfx('craft'); GG.UI.quest(); if (G.hour() < 18) S.time = GG.Game.clockTo(S, 18.1, 0);
        say([N('shepBoy', '와, 진짜 장막이다! 형, 고마워요!', '', 'happy'), T('「짓기」로 세운 텐트예요. 궂은 날에는 이런 텐트 안에서만 잘 수 있어요. 요셉도 나중에 짓기 메뉴로 자기 텐트를 칠 수 있어요.'), T('해가 기울었습니다. 저 멀리 덤불 쪽에서 무언가 움직여요…', '', 'fear')], jackals); }); }));
}
function jackals() { const S = Gm().S(), q = PR(S), C = GG.Combat; if (!C || !C.spawn) { q.mi = 6; return; }
  if (!C.WILD.jackalP) C.WILD.jackalP = Object.assign({}, C.WILD.jackal, { n: '굶주린 자칼', hp: 16, beh: 'hunt', aggro: 32, sight: 32, dmg: 3, speed: 5, flee: 0 });
  for (let k = 0; k < 2; k++) { const a = C.spawn('jackalP', SPOTS.micah[0] + 16 + k * 2, SPOTS.micah[1] - 10 + k * 3, { special: 'prJackal', scale: 0.9 }); a.st = 'chase'; }
  const b = Gm().npc('shepBoy'); if (b) { Gm().npcWalk('shepBoy', SPOTS.micahTent[0], SPOTS.micahTent[1] + 0.6, () => { b.act = 'sitHug'; }, 2.6); GG.Life.bubble('shepBoy', '형! 자칼이에요!', 3); }
  q.mi = 5.5; GG.UI.quest(); if (GG.Game.P && !S.hand && S.tools.staff) { S.hand = 'staff'; GG.UI.hud && GG.UI.hud(); }
  GG.UI.hint && GG.UI.hint('지팡이를 들고 「공격」 단추로 자칼을 쫓아요', 'sword', 'atk'); }
function jackalsLeft() { const C = GG.Combat; if (!C || !C.wild) return 0; const P = Gm().P; return C.wild().filter(a => a.special === 'prJackal' && a.hp > 0 && Math.hypot(a.x - P.x, a.z - P.z) < 45).length; }
function sleepTent(S) { const G = Gm(), q = PR(S); fade(() => { G.P.emote = null; G.teleport(SPOTS.micahTent[0], SPOTS.micahTent[1], TENT_RY + Math.PI); }, () => {
    GG.Sleep && GG.Sleep.sky ? GG.Sleep.sky('미가네 장막에서 첫 밤을 보냅니다. 염소털 천 너머로 양들이 뒤척이는 소리가 들려요.', () => { q.mi = 8; S.time = 6.2; S.day += 1; G.teleport(SPOTS.micahTent[0] - Math.sin(TENT_RY) * 2.8, SPOTS.micahTent[1] - Math.cos(TENT_RY) * 2.8, TENT_RY); G.go('p_shechem'); }) : (q.mi = 8, G.go('p_shechem')); }); }
function lightFire(S, which) { const G = Gm();
  say([T('둥글게 놓은 돌 가운데 마른 풀과 잔가지를 모았어요. 부싯돌로 불씨를 만들어요.')], () =>
    mg('rhythm', { title: '부싯돌 치기', hint: '불똥이 마른 풀에 떨어지게, 줄에 닿을 때 쳐요.', need: 5, onHit: () => { G.sfx('flint', { pitch: 0.9 + Math.random() * 0.25 }); const p = Gm().P; G.FX.burst(p.x + Math.sin(p.face) * 0.5, hAt(p.x, p.z) + 0.25, p.z + Math.cos(p.face) * 0.5, 8, { c: [1, 0.75, 0.3], sp: 1, up: 1.2, size: 0.04, g: 4, life: 0.4 }); } }, ok => { /* v18.78 팅! — the flint (it used to be silent: rhythm calls onHit) */ if (!ok) { GG.UI.toast('불똥이 튀지 않았어요 · 다시 쳐요'); return; }
      let blowT = 0; mg('push', { title: '불씨 불어 넣기', hint: '꾹 눌러 숨을 길게 불어 넣다가, 숨이 차면 잠깐 쉬어요.', btn: '후—', onTick: (dt, on) => { blowT -= dt; if (on && blowT <= 0) { blowT = 1.0; G.sfx('blow', { dur: 0.95 }); } } }, ok2 => { /* v18.78 후~ */ if (!ok2) { GG.UI.toast('불씨가 꺼졌어요 · 다시 불어요'); return; }
        if (which === 'camp1') S.q.camp1Lit = 1; else S.q.oakLit = 1; G.sfx('fire', { vol: 0.6 }); GG.UI.quest(); say([T('불이 붙었어요. 모닥불이 생겼어요.'), T('맑은 밤에는 불가에서 「불가에서 자기」로 잘 수 있어요. 비 · 모래바람 · 추위가 심한 궂은 밤에는 텐트나 집에서만 자요.')]); }); }));
}

// ------------------------------------------------------------------ the steps
/* Micah's story (a side story: not in Scripture) — he can be met on the road (p_road) and by the first night (p_micah) */
function micahEnter(S, G, re) { const b = G.npc('shepBoy'); if (b && PR(S).mi === 0) { b.act = 'sitHug'; GG.Life.bubble('shepBoy', '흑흑… 어떡해…', 3); } if (re && PR(S).mi >= 1 && PR(S).mi < 3 && PR(S).lamb) lambFollow(); if (re && PR(S).mi === 5.5) PR(S).mi = 5; if (re && PR(S).mi === 5) setTimeout(jackals, 1500); }
const MICAH_TALK = {
      shepBoy(S, G) { const q = PR(S), b = G.npc('shepBoy');
        if (q.mi === 0) { say([N('shepBoy', '흑… 새끼양이 없어졌어요. 아빠가 오기 전에 찾아야 하는데…', '', 'cry'), J('울지 마. 어느 쪽으로 갔는지 봤니?'), N('shepBoy', '저쪽, 덤불 골짜기 쪽으로요. 작은 발자국이 있을 거예요.'),
          T('「집중」을 켜면 작은 발굽 자국이 보여요. 따라가 보세요.')], () => { q.mi = 1; if (b) b.act = null; GG.UI.quest(); }); return; }
        if (q.mi === 2) { if (G.dist(b.x, b.z) > 4) return; const l = G.npc('prLamb'); if (l) { l.follow = false; G.P.follow = G.P.follow.filter(f => f !== l); G.npcWalk('prLamb', SPOTS.micah[0] - 4, SPOTS.micah[1] - 3, () => { l.wander = { r: 3, cx: l.x, cz: l.z, tx: null, wait: 2 }; }, 1.2); }
          say([N('shepBoy', '찾았다! 아이고, 너 어디 갔었어!', '', 'happy'), N('shepBoy', '고마워요, 형! …형, 하나만 더 도와줄래요? 아빠가 해 지기 전에 장막을 쳐 두라고 했는데, 저 혼자서는 기둥을 못 세워요.'),
            J('그래, 같이 하자. 뭐가 필요하니?'), N('shepBoy', '천이랑 줄은 있어요. 기둥 할 긴 장대랑, 말뚝 할 짧은 가지, 그리고 말뚝 박을 돌이 하나 필요해요!'), T('주변을 돌며 장대 · 말뚝감 · 돌을 하나씩 찾아요(A). 찾은 것은 「가방」에 들어가요.')], () => { q.mi = 3; GG.UI.quest(); }); return; }
        if (q.mi >= 7) { say([N('shepBoy', '형, 또 와요! 우리 양들이 형 기억할 거예요.', '', 'happy')]); return; }
        say([N('shepBoy', ['형, 나뭇가지 저기도 있어요!', '형 최고!', '자칼 무서워요…'][Math.min(2, Math.floor(q.mi / 2.5))])]); },
      prDad(S, G) { const q = PR(S); if (q.mi !== 6) { if (q.mi >= 7) say([N('prDad', '길 조심하세요, 젊은이.')]); return; }
        say([N('prDad', '미가야! 무사하냐? …아니, 이분은 누구시냐?', '', 'fear'), N('shepBoy', '아빠! 이 형이 새끼양도 찾아 주고, 장막도 같이 쳐 주고, 자칼도 쫓아 줬어요!', '', 'happy'),
          N('prDad', '허허… 이 고마움을 어찌 갚을까요. 그 고운 옷을 보니 헤브론 야곱 어른 댁 아드님이시군요.', '', 'tender'), J('형들을 찾아 세겜에 가는 길이에요.'),
          N('prDad', '세겜까지는 아직 하루 길이에요. 이건 우리 저녁거리지만 가져가세요. 보리랑 소금, 렌틸이에요. 불에 익혀 먹으면 든든할 거예요.'),
          N('prDad', '해 지기 전에 길을 서두르세요. 불을 꼭 피우고 주무세요. 자칼은 불을 무서워해요.')], () => { G.give('barley', 2); if (G.ITEMS && G.ITEMS.salt) G.give('salt', 1); G.give('lentil', 3); q.mi = 8; GG.UI.quest(); prPop('곁이야기 · 목동 아이 미가', '보리 2 · 렌틸 3 (소금)을 받았어요', 'bag'); }); }
};
const MICAH_OBJ = { 0: '길가에서 우는 아이', 1: '덤불 골짜기에서 새끼양 찾기 (집중)', 2: '새끼양을 미가에게 데려가기', 3: '장대 · 말뚝감 · 돌 찾기', 4: '텐트 자리에서 텐트 세우기', 5: '자칼이 다가와요!', 5.5: '지팡이로 자칼 쫓기 (공격 단추)', 6: '미가의 아버지와 이야기하기' };
function micahJackals(S) { const q = PR(S); if (q.mi !== 5.5 || jackalsLeft() > 0) return; q.mi = 6; GG.UI.hint && GG.UI.hint(null); GG.UI.quest(); prPop('자칼을 쫓아냈어요', '미가의 아버지가 돌아와요', 'star'); const G = Gm(); if (G.npc('prDad')) { const d = G.npc('prDad'); d.x = SPOTS.micah[0] + 18; d.z = SPOTS.micah[1] - 12; G.npcWalk('prDad', SPOTS.micahTent[0] + 3, SPOTS.micahTent[1] + 1.5, null, 1.8); } const b = G.npc('shepBoy'); if (b) b.act = null; }
const PRO_STEPS = {
  p_wake: { ch: 1, obj: '아버지 야곱께 가기', list: () => [], target: 'npc:jacob',
    enter(S) { S.q.tut = 'move'; },
    talk: { jacob(S, G) {
      say([N('jacob', '네 형들이 세겜에서 양을 치지 아니하느냐? 너를 그들에게로 보내리라.', '창세기 37:13'),
        J('내가 그리하겠나이다.', '창세기 37:13', 'calm'),
        N('jacob', '가서 네 형들과 양떼가 다 잘 있는 여부를 보고 돌아와 내게 고하라.', '창세기 37:14')],
        () => { S.q.tut = 'items'; G.go('p_provision'); });
    } } },
  p_provision: { ch: 1, obj: '길 떠날 채비 챙기기', list: () => [], target: { x: 178.9, z: 152.2 },
    enter(S) { S.q.tut = 'items'; },
    check: S => !!PR(S).packed,
    done(S, G, next) { S.q.tut = 'run'; next(); }, next: 'p_road' },
  p_road: { ch: 1, obj: S => ({ search: ['서쪽 비탈에서 발굽 자국 살피기','가시덤불에 걸린 까만 양털 살피기','언덕 위 까망이에게 다가가 쓰다듬기'][PR(S).sign||0], fight: PR(S).jackalGear==='staff'?'자칼이 달려들 때 지팡이로 막기':'자칼을 겨냥해 물매 놓기', escort: '까망이와 길가로 돌아가 미가에게 말 걸기' })[PR(S).rescue] || '고갯길을 따라 세겜으로 가기',
    target: S => { const q = PR(S), jackal = q.rescue === 'fight' && GG.Combat.wild().find(a=>a.special==='roadJackal' && a.st!=='gone');if(jackal)return {x:jackal.x,z:jackal.z,noRing:true}; const g = q.rescue === 'search' ? lambGoal(q) : q.rescue === 'fight' ? LOST_LAMB : q.rescue === 'escort' ? MICAH_ROADSIDE : SPOTS.shechemView; return { x: g[0], z: g[1] }; },
    enter(S, G) {
      const q = PR(S);
      const n = G.npc('shepBoy');
      if (n) {
        G.npcTo(n.id, ...MICAH_ROADSIDE, 0.8, false);
        n.act = null;
      }
      if (q.rescue) roadsideLamb(S, G);
      if (q.rescue === 'fight') roadsideJackal(G);
    },
    check: (S, G) => G.dist(...SPOTS.shechemView) < 13 || (G.P.x > 115 && G.P.z < 18),
    talk: { shepBoy: roadsideTalk, prTrav(S, G) { const q = PR(S); if (q.trav === 2) { say([N('prTrav', '세겜에 닿으면 발굽 자국을 살펴보세요. 마른 개울 북쪽에 있어요.')]); return; }
      say([N('prTrav', '…물… 물 한 모금만 얻을 수 있을까요? 해가 이리 뜨거울 줄 몰랐네요.', '', 'sad'), { n: '', t: '물가죽 부대의 물을 나눌까요?', choices: [
        ...((S.water || 0) >= 2 ? [{ t: '물 두 모금을 나눈다', then: () => {
          S.water -= 2;
          q.trav = 2;
          GG.Deeds?.char?.('care', 'water');
          G.save(true);
        }, lines: [N('prTrav', '고마워요. 세겜 고개를 넘어 맨 처음 만나는 양 떼 발자국을 따라가 보세요. 히브리 목자들이 그 끝에 불을 피웠더군요.', '', 'tender')] }] : []),
        { t: '이대로 길을 간다' }] }]); } },
    done(S, G, next) {
      S.q.tut = null;
      G.removeNPC('roadLamb');
      G.removeNPC('prLamb');
      for (const a of GG.Combat.wild()) if (a.special === 'roadJackal' || a.special === 'prJackal') a.st = 'gone';
      next();
    }, next: 'p_shechem' },
  p_micah: { ch: 1, obj: S => { const q = PR(S), n = Object.keys(q.cb || {}).length; return n < 3 ? '첫날 밤 · 마른 나뭇가지 셋 줍기' : !S.q.camp1Lit ? '돌 둘레 한가운데에 불 피우기' : !q.cooked1 ? '불가에 앉아 「활동하기」 → 「요리하기」' : !q.ate1 ? '만든 음식 먹기 (가방)' : '불가에 앉아 「활동하기」 → 「불가에서 자기」'; },
    list: S => { const q = PR(S), n = Object.keys(q.cb || {}).length; return [{ t: `마른 나뭇가지 (${Math.min(3, n)}/3)`, ok: n >= 3 }, { t: '불 피우기', ok: !!S.q.camp1Lit }, { t: '같은 불에 요리하기', ok: !!q.cooked1 }, { t: '먹기', ok: !!q.ate1 }, { t: '불가에서 자기 (맑은 밤)', ok: false }]; },
    target: S => { const q = PR(S); const i = BRANCH_C.findIndex((b, k) => !(q.cb || {})[k]); return i >= 0 ? { x: BRANCH_C[i][0], z: BRANCH_C[i][1] } : { x: CAMP1[0], z: CAMP1[1] }; },
    enter(S, G, re) { const q = PR(S); q.cb = q.cb || {}; if (!q.n1) q.n1 = S.day; micahEnter(S, G, re); if (!re) { if (G.hour() < 18.2) S.time = GG.Game.clockTo(S, 18.3, 0); narr([{ kick: '창세기 37:14', title: '길에서 맞는 첫 밤', t: '해가 기울었습니다. 세겜까지는 아직 멀어요. 길가에서 마른 나뭇가지를 모아 불을 피우고 밤을 지내요.', ref: '' }]); } },
    talk: MICAH_TALK,
    check: S => S.day > (PR(S).n1 || 1e9), next: 'p_road2' },
  p_road2: { ch: 1, obj: S => { const q = PR(S); return !q.olive ? '둘째 날 · 큰길 따라 북쪽으로' : '해 질 녘 · 세겜 골짜기가 보이는 언덕으로'; },
    list: S => { const q = PR(S); return [{ t: '올리브 밭 지나기', ok: !!q.olive }, { t: '가나안 마을 우물 (도와도 되고 지나가도 돼요)', ok: !!q.well }, { t: '세겜 골짜기 내려다보기', ok: !!q.view }]; },
    target: S => { const q = PR(S); return !q.olive ? { x: 160, z: 52 } : { x: SPOTS.shechemView[0], z: SPOTS.shechemView[1] }; },
    enter(S, G, re) { if (!re) { PR(S).mGone = 1; narr([{ kick: '창세기 37:14', title: '둘째 날', t: '불에 흙을 덮고 다시 큰길에 올랐어요. 마른 시내를 건너고 올리브 밭을 지나면 작은 마을이 있어요.', ref: '' }]); } },
    check: (S, G) => { const q = PR(S); if (!q.olive && G.dist(160, 54) < 14) { q.olive = 1; GG.UI.quest(); GG.UI.toast('올리브 밭 · 가나안 사람들의 밭이에요'); }
      if (!q.view && G.dist(SPOTS.shechemView[0], SPOTS.shechemView[1]) < 5) { q.view = 1; viewShechem(S, G); } return !!q.view2; }, /* (the hamlet well is on the way; helping there is up to you) */
    talk: { prWellW(S, G) { const q = PR(S); if (q.well) { say([N('prWellW', '평안히 가세요. 해 지기 전에 골짜기에 닿을 거예요.')]); return; }
      say([N('prWellW', '아이고, 이 두레박 줄이 왜 이리 무거운지… 젊은이, 좀 거들어 주겠어요?')], () =>
        mg('push', { title: '두레박 끌어올리기', hint: '꾹 눌러 줄을 당기다가, 팔이 아프면 잠깐 놓아요.', btn: '당기기' }, ok => { if (!ok) { GG.UI.toast('두레박이 다시 내려갔어요 · 다시 당겨요'); return; }
          G.sfx('splash', { vol: 0.5 }); S.water = S.jarMax || 12; G.give('bread', 1); q.well = 1; GG.UI.quest();
          say([N('prWellW', '고마워요! 자, 물가죽도 채우고, 이 빵도 가져가요.', '', 'happy'), S.flags.metBro ? N('prWellW', '먼 길에 몸조심하세요.') : N('prWellW', '그러고 보니 며칠 전에도 히브리 목자들이 여기서 물을 먹이고 세겜 들판 쪽으로 가더군요. 조심해서 가세요.')]); })); } },
    next: 'p_night' },
  p_night: { ch: 1, obj: S => { const f = (S.flags.ex && S.flags.ex.stars) || {}; return !S.q.oakLit ? '세겜 들판 어귀 · 어젯밤처럼 불 피우기' : !f.eleven ? '하늘을 보며 별자리 찾기 (✦ 단추)' : '불가에 앉아 「활동하기」 → 「불가에서 자기」'; }, /* v18.78 the cooking and eating are the first night's (one fire, all of it) — no second round here */
    list: S => { const f = (S.flags.ex && S.flags.ex.stars) || {}; return [{ t: '불 피우기', ok: !!S.q.oakLit }, { t: '열한 별 찾기', ok: !!f.eleven }, { t: '불가에서 자기', ok: false }]; },
    target: () => ({ x: SPOTS.restOak[0], z: SPOTS.restOak[1] }),
    enter(S, G, re) { if (!re) { if (G.hour() < 18.6) S.time = GG.Game.clockTo(S, 18.7, 0); S.q.tut = null; G.UI.hint(null); narr([{ kick: '창세기 37:14', title: '세겜 들판 어귀', t: '해가 서쪽 산 너머로 넘어갔습니다. 들판 어귀의 큰 상수리나무 아래, 형들은 보이지 않았습니다. 요셉은 여기서 밤을 지내고 내일 찾아보기로 했습니다.', ref: '' }]); } } },
  p_shechem: { ch: 1, obj: '발굽 자국을 따라 형들의 흔적 찾기', list: () => [],
    enter(S, G, re) {
      S.q.tut = null;
      if (G.npc('prLamb')?.follow) G.removeNPC('prLamb');
      if (!re) {
        G.CAM.arrival = 4.2;
        G.UI.arrive('세겜', '형들이 떠난 들판 · 창세기 37:14');
      }
    },
    target(S, G) {
      if (PR(S).trav === 2 || G.dist(...SPOTS.clue1) < 10) return 'spot:clue1';
      let near = 0; SHECHEM_TRACK.forEach((point, i) => { if (G.dist(...point) < G.dist(...SHECHEM_TRACK[near])) near = i; }); /* v46 the arrow leads along the hoof prints, one stretch at a time */
      if (G.dist(...SHECHEM_TRACK[near]) < 9) near++;
      if (near >= SHECHEM_TRACK.length) return 'spot:clue1';
      const [x, z] = SHECHEM_TRACK[near];
      return { x, z };
    },
    focusTarget: () => ({ x: SPOTS.clue1[0], z: SPOTS.clue1[1] }),
    check: S => (S.q.clues || 0) >= 1,
    done(S, G, next) { G.npcShow('man', true); next(); }, next: 'p_man' },
  p_man: { ch: 1, obj: '들판의 어떤 사람과 이야기하기', target: 'npc:man',
    talk: { man(S, G) { if (S.q.prWalkDone) return false;
      say([T('어떤 사람이 그를 만난즉, 그가 들에서 방황하는지라.', '창세기 37:15'), N('man', '네가 무엇을 찾느냐?', '창세기 37:15'),
        J('내가 나의 형들을 찾으오니, 청컨대 그들의 양 치는 곳을 내게 가르치소서…', '창세기 37:16'),
        N('man', '그들이 여기서 떠났느니라. 내가 그들의 말을 들으니 「도단으로 가자」 하더라.', '창세기 37:17'),
        T('요셉이 그 형들의 뒤를 따라가서 도단에서 그들을 만나니라. 도단은 북쪽 골짜기 너머예요.', '창세기 37:17')], () => { S.q.prWalkDone = 1; GG.UI.quest(); G.npcWalk('man', 214, -30, () => G.npcShow('man', false), 1.5); G.checkStep(); }); } },
    check: S => !!S.q.prWalkDone, next: 'p_dothan' },
  p_dothan: { ch: 1, obj: S => { const q = PR(S); return !q.gorge ? '도단으로 · 바위 골짜기 지나기' : '언덕 너머 도단 평원으로'; },
    target: S => !PR(S).gorge ? { x: SPOTS.gorge[0] + 1, z: SPOTS.gorge[1] - 8 } : 'spot:dothanView',
    talk: { prDotW1(S, G) { const q = PR(S); if (q.dwell) { say([N('prDotW1', S.flags.metBro ? '물은 넉넉해요. 언제든 들러요.' : '저 아래 들판이에요. 조심해서 가요.')]); return; }
      if (S.flags.metBro) { say([N('prDotW1', '물 좀 드시겠어요? 먼 데서 오신 것 같은데.'), N('prDotW2', '그 옷 진짜 예뻐요!', '', 'happy')], () => { S.water = S.jarMax || 12; q.dwell = 1; GG.UI.quest(); }); return; }
      say([N('prDotW1', '물 좀 드시겠어요? 먼 데서 오신 것 같은데.'), J('내가 나의 형들을 찾으오니…', '창세기 37:16'),
        N('prDotW1', '아, 열 명쯤 되는 형제들 말이지요? 어제 이 우물에서 양을 먹이고 저 아래 들판에 장막을 쳤어요.'),
        N('prDotW2', '그 옷 진짜 예뻐요!', '', 'happy')], () => { S.water = S.jarMax || 12; q.dwell = 1; GG.UI.quest(); }); } },
    check: (S, G) => { const q = PR(S); if (!q.gorge && G.P.z < SPOTS.gorge[1] - 6) { q.gorge = 1; GG.UI.quest(); } return !!q.gorge && G.P.z < -98; }, /* (the well women are on the way; speaking to them is up to you) */
    done(S, G, next) { cinPlot(S, G, next); }, next: 'p_approach' }
};
/* the walk with the man: he leads to the northern rise and waits when Joseph falls behind */
const MAN_PATH = [[186, -20], [184, -32], [181, -42], [178, -48]];
function manWalk(S, dt) { const G = Gm(), n = G.npc('man'); if (!n || !S.q.prWalk || S.q.prWalkDone || GG.UI.busy()) return; const i = S.q.prWalkI | 0, d = G.dist(n.x, n.z);
  if (d > 7) { if (n.walk) n.walk = null; n.face = Math.atan2(G.P.x - n.x, G.P.z - n.z); S.q.prWaitT = (S.q.prWaitT || 0) + dt; if (S.q.prWaitT > 5) { S.q.prWaitT = 0; GG.Life.bubble('man', '이쪽일세, 젊은이!', 2.6); } return; }
  if (!n.walk) { if (i >= MAN_PATH.length) { S.q.prWalkDone = 1; say([N('man', '여기서부터는 길이 하나일세. 저 골짜기를 지나면 도단이네.'), N('man', '하나님이 자네 걸음을 지키시기를… 아니, 자네 아버지의 하나님이라고 했던가. 잘 가게.', '', 'tender'), J('고맙습니다! 평안히 가세요!', '', 'happy')], () => { G.npcWalk('man', 214, -30, () => G.npcShow('man', false), 1.5); G.checkStep(); }); return; }
    const [x, z] = MAN_PATH[i]; G.npcWalk('man', x, z, () => { S.q.prWalkI = i + 1; }, 1.4); if (i === 1) GG.Life.bubble('man', '도단 우물은 물맛이 좋다네.', 3); } }
/* the second day's view of the Shechem valley at dusk */
function viewShechem(S, G) { const p = G.P, x = SPOTS.shechemView[0], z = SPOTS.shechemView[1], h = hAt(x, z); if (G.hour() < 18.2) S.time = GG.Game.clockTo(S, 18.3, 0);
  const at = (X, Z, u) => [X, hAt(X, Z) + u, Z];
  cine([{ cam: at(150, 4, 6.4), cam2: at(150.6, 3.4, 9), look: at(196, -28, 4.4), look2: at(196, -28, 3), fov: 1, dur: 6.4, fadeIn: 0.5, t: '해 질 녘, 언덕 위에서 두 산 사이로 펼쳐진 세겜 골짜기가 보였습니다.', music: 'j_night' },
    { cam: at(169.4, 12.6, 3), cam2: at(171.4, 11.2, 2.8), look: at(188, -12, 5), fov: 0.92, dur: 5, t: '들판 어귀에 큰 상수리나무 한 그루가 서 있었습니다.' }], /* (from the open side of the rise: the old camera stood in front of a trunk) */
    () => { PR(S).view2 = 1; G.checkStep(); }); }
/* hooks: cooking, eating and sleeping by the fire on the Shechem night; the lost wander; the walk */
setTimeout(() => { if (GG.Hearth && GG.Hearth.done) GG.Hearth.done.push(() => { try { const S = Gm().S(); if (S && S.step === 'p_micah' && S.q.camp1Lit && !PR(S).cooked1) { PR(S).cooked1 = 1; GG.UI.quest(); setTimeout(() => GG.UI.toast('다 익었어요 · 「가방」에서 먹어요'), 600); } } catch (e) { } }); }, 0);
{ const e0 = GG.Game.eat; if (e0) GG.Game.eat = function () { const r = e0.apply(this, arguments); try { const S = Gm().S(); if (S && S.step === 'p_micah' && PR(S).cooked1 && !PR(S).ate1) { PR(S).ate1 = 1; GG.UI.quest(); setTimeout(() => say([T('배가 든든해졌어요. 이제 같은 불가에서 자요.')]), 800); } } catch (e) { } return r; }; }
/* sleeping by the fire on the Shechem night is the story's own night (the stars, the dream remembered) */
GG.storyNight = S => !!S && (S.step === 'p_micah' || S.step === 'p_night') && S.time % 24 >= 17.5; /* v18.78 the first two nights on the road: 「불가에서 자기」 even at dusk (not a nap that never ends the night) */
GG.prFireSleep = function (S) { if (!S) return false; const q = PR(S), f = (S.flags.ex && S.flags.ex.stars) || {};
  if (S.step === 'p_micah') { if (!q.cooked1 || !q.ate1) { GG.UI.toast(!q.cooked1 ? '자기 전에 이 불에 먹을 것을 지어요 · 「활동하기」 → 「요리하기」' : '먼저 만든 음식을 먹어요 (가방)'); return true; } return false; } /* v18.78 the first night: one fire, all of it */
  if (S.step !== 'p_night') return false;
  if (!S.q.oakLit) { GG.UI.toast('먼저 불을 피워요'); return true; }
  if (!f.eleven) { GG.UI.status('firstStars','잠들기 전에 하늘을 봐요','✦ 별자리 단추'); return true; }
  cinNight(S, Gm()); return true; };
PRO_STEPS.p_night.check = S => false;
PRO_STEPS.p_road.talk = Object.assign({}, MICAH_TALK, PRO_STEPS.p_road.talk); /* Micah can be met on the road */
/* v46 whichever way he comes to the plain of Dothan, his brothers are there: the man in the field need not have been met */
let dotT = 0;
function dothanAnyWay(S, G) { if (!between(S, 'p_wake', 'p_man') || GG.Cine.on || GG.UI.busy() || G.cineOn || (dotT = (dotT + 1) % 20)) return; const p = G.P; if (p.x > 1000 || Math.hypot(p.x - SPOTS.dothanCamp[0], p.z - SPOTS.dothanCamp[1]) > 50 || p.z > -99) return;
  if (S.step === 'p_wake') { S.flags.metBro = 1; if (!S.q.dotEarly) { S.q.dotEarly = 1; GG.UI.toast('형들이 보여요 · 먼저 아버지 야곱의 말씀을 들어야 해요'); } return; }
  S.flags.metBro = 1; const q = PR(S); q.rescue = q.rescue === 'search' || q.rescue === 'fight' ? null : q.rescue; q.gorge = 1; S.q.prWalkDone = 1; G.npcShow('man', false);
  G.go('p_dothan'); } /* he has found them himself: nobody needs to tell him where they are */
function proTick(dt, S) { if (!S) return; try { if (S.step === 'p_shechem' && S.q.prLost) { const p = Gm().P; if (p.spd > 0.6) PR(S).lostT = (PR(S).lostT || 0) + dt; } if ((S.step === 'p_road' || S.step === 'p_micah') && PR(S).mi === 5.5) { PR(S).jT = (PR(S).jT || 0) - dt; if (PR(S).jT <= 0) { PR(S).jT = 0.5; micahJackals(S); } } } catch (e) { console.error('prologue', e); } }
/* put the new steps in order: the old p_wake … p_approach keys are kept (old saves land in them), p_micah and p_road2 slot in after p_road */
{ const keys = Object.keys(steps), at = keys.indexOf('p_road'); const rest = keys.slice(at + 1).map(k => [k, steps[k]]); for (const [k] of rest) delete steps[k];
  for (const k of ['p_wake', 'p_provision', 'p_road']) steps[k] = Object.assign({}, steps[k], PRO_STEPS[k]);
  steps.p_provision.talk = Object.assign({}, steps.p_provision.talk, { benjamin: () => false }); /* v18.73 Benjamin's made-up farewell (「약속!」 · the stone) is gone: he is quiet like everyone of the Bible (js/quiet.js) */
  steps.p_micah = PRO_STEPS.p_micah; steps.p_road2 = PRO_STEPS.p_road2;
  for (const [k, v] of rest) steps[k] = PRO_STEPS[k] ? Object.assign({}, v, PRO_STEPS[k]) : v;
  ORDER = Object.keys(steps); }
