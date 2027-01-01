
// ------------------------------------------------------------------ 3장 · the king's prison
NM.prisD = '죄수 네헤시';
npcs.push({ id: 'prisD', name: NM.prisD, look: Object.assign({}, LOOK.prisoner, { skin: 0x7a4a2a, hairStyle: 'bald', beard: null }), x: CELL[3][0], z: CELL[3][1], face: 0, talkR: 4.2,
  show: S => between(S, 'c3_cell', 'c3_fire'), chat: ['나는 곧 풀려난다. 남쪽 마을에 가족이 있지.', '히브리 사람, 너는 왜 그리 평안하냐?'] });
{ const pot = npcs.find(n => n.id === 'potiphar'); const s0 = pot.show; pot.show = S => s0(S) || !!S.q.potPrison; delete pot.sched; delete pot.sit;
  const wf = npcs.find(n => n.id === 'wife'); delete wf.sched; const sc = npcs.find(n => n.id === 'scribe'); delete sc.sched; delete sc.sit;
  BRO.forEach(id => { const b = npcs.find(n => n.id === id); delete b.sit; }); }
const CELL_IDS = ['prisA', 'prisB', 'oldP', 'prisD'];
const PRAY = [-18.4, -8.2];
function windowPray(S, G) {
  const h = hAt(PRAY[0], PRAY[1]);
  if (S.step === 'c3_cell') {
    cine([
      { fn: () => { G.teleport(PRAY[0], PRAY[1] + 0.2, Math.PI); cpose('kneelPray', 0, true); RT.grace = 0; }, keepFrame: true, cam: [-16.9, h + 1.25, -6.2], look: [-18.4, h + 0.75, -8.6], dur: 6, n: '요셉', t: '하나님… 저는 아무 잘못도 하지 않았어요.', e: 'pray', music: 'j_prison' },
      { cam: [-19.8, h + 0.9, -6.6], look: [-18.4, h + 1.1, -8.3], dur: 6.5, n: '요셉', t: '구덩이에서도, 종의 숙소에서도… 그리고 이제는 왕의 옥이에요.', e: 'weary' },
      { cam: [-17.4, h + 0.7, -7.0], look: [-18.4, h + 1.15, -8.3], dur: 8, n: '요셉', t: '아버지가 말씀하셨어요. 하나님은 벧엘에서도, 하란에서도, 얍복 강가에서도 함께 계셨다고.', e: 'pray' },
      { cam: [-18.0, h + 1.1, -7.1], look: [-18.4, h + 1.2, -8.3], dur: 6, fov: 0.58, n: '요셉', t: '여기서도… 함께 계신 거죠?', e: 'cry' },
      { cam: [-18.6, h + 0.5, -6.4], cam2: [-18.5, h + 0.7, -6.8], look: [-18.4, h + 2.6, -9.6], look2: [-18.4, h + 1.4, -8.4], dur: 9, music: 'j_hope', each: t => { RT.grace = Math.min(1, t / 6); },
        t: '여호와께서 요셉과 함께하시고 그에게 인자를 더하사, 전옥에게 은혜를 받게 하시매', ref: '창세기 39:21' },
    ], () => { cpose(null); RT.grace = 0; G.newDay('옥에서의 아침'); G.go('c3_keeper'); });
  } else {
    cine([
      { fn: () => { G.teleport(PRAY[0], PRAY[1] + 0.2, Math.PI); cpose('kneelPray', 0, true); RT.grace = 0; }, keepFrame: true, cam: [-16.9, h + 1.25, -6.2], look: [-18.4, h + 0.75, -8.6], dur: 6.5, n: '요셉', t: '하나님, 술 맡은 관원장이 떠난 지 벌써 두 해가 다 되어 가요.', e: 'weary' },
      { cam: [-19.8, h + 0.9, -6.6], look: [-18.4, h + 1.1, -8.3], dur: 7, n: '요셉', t: '날마다 문소리가 나면 혹시나 했어요. …이제는 그 문소리가 무서워요.', e: 'sad' },
      { cam: [-18.0, h + 1.1, -7.1], look: [-18.4, h + 1.2, -8.3], dur: 6.5, fov: 0.58, n: '요셉', t: '그래도… 하나님은 저를 잊지 않으셨죠? 사람은 잊어도요.', e: 'cry' },
      { cam: [-18.6, h + 0.5, -6.4], look: [-18.4, h + 2.6, -9.6], dur: 10, each: t => { RT.grace = Math.min(0.7, t / 8); },
        t: '만 이 년이 그렇게 흘러가고 있었습니다.' },
    ], () => { cpose(null); RT.grace = 0; S.q.wReady = 0; waitNext(S, G); });
  }
}
function cinOfficers(S, G) {
  const gx = -30, gz = 14, gh = hAt(gx, gz);
  cine([
    { fn: () => { S.q.potPrison = 1; place('potiphar', gx, gz + 3.4, Math.PI); place('cupbearer', gx - 1.3, gz + 2.2, Math.PI, { act: 'bound' }); place('baker', gx + 1.3, gz + 2.2, Math.PI, { act: 'bound' }); place('pg1', gx - 2.4, gz + 3.2, Math.PI); place('pg2', gx + 2.4, gz + 3.2, Math.PI);
        G.teleport(gx, gz - 4.4, 0); G.sfx('door'); },
      cam: [gx + 5, gh + 2.2, gz - 7], cam2: [gx + 3.6, gh + 1.8, gz - 5.6], look: [gx, gh + 1.3, gz + 2], dur: 7, music: 'j_dread', t: '그 후에 애굽왕의 술 맡은 자와 떡 굽는 자가 그 주 애굽왕에게 범죄한지라. 바로가 그 두 관원장 곧 술 맡은 관원장과 떡 굽는 관원장에게 노하여', ref: '창세기 40:1–2' },
    { cam: [gx - 2.6, gh + 1.5, gz - 1.6], look: [gx, gh + 1.4, gz + 2.4], who: ['cupbearer', 'baker'], dur: 6, t: '그들을 시위대장의 집 안에 있는 옥에 가두니, 곧 요셉의 갇힌 곳이라.', ref: '창세기 40:3' },
    { fn: () => walkTo('potiphar', gx, gz - 1.6, 1.4, () => face('potiphar', gx, gz - 4.4)), cam: [gx + 2.4, gh + 1.6, gz - 6], look: [gx, gh + 1.5, gz - 1], dur: 6, },
    { cam: [gx - 1.4, gh + 1.6, gz - 0.6], look: [gx, gh + 1.5, gz - 4.4], dur: 4.5, fov: 0.6, },
    /* (v18.72 the long look between Potiphar and Joseph was not in Scripture) */
    { cam: [gx + 1.2, gh + 1.6, gz - 6.2], look: [gx, gh + 1.6, gz - 1.6], dur: 7, t: '시위대장이 요셉으로 그들에게 수종하게 하매', ref: '창세기 40:4' },
    { fn: () => { walkTo('potiphar', gx, gz + 6, 1.6); place('cupbearer', CELL[3][0] - 1.1, CELL[3][1] - 0.2, 0); place('baker', CELL[3][0] + 1.1, CELL[3][1] - 0.4, 0); },
      keepFrame: true, cam: [CELL[3][0] - 0.45, hAt(CELL[3][0], -3) + 1.5, -1.2], look: [CELL[3][0], hAt(CELL[3][0], -8) + 1.15, -7.9], fov: 1.0, dur: 6, t: '요셉이 그들을 섬겼더라.', ref: '창세기 40:4' }, // (keepFrame: left to itself the camera went into the next cell and showed a bare wall)
  ], () => { S.q.potPrison = 0; GG.Game.musicOverride = null; stage(S, G); });
}
// the officers' dreams (창 40:5–19)
function cupDream(S, G) {
  say([J('오늘 어찌하여 근심 빛이 있나이까?', '창세기 40:7', 'tender'), N('cupbearer', '우리가 꿈을 꾸었으나 이를 해석할 자가 없도다.', '창세기 40:8', 'sad'),
    { n: '', t: '요셉은 무엇이라 대답했을까요?', choices: [{ t: '해석은 하나님께 있지 아니하니이까? 청컨대 내게 고하소서…', ok: true, ref: '창세기 40:8' },
      { t: '"제가 꿈을 잘 풉니다. 말씀해 보세요."', ok: false, fb: '요셉은 「해석은 하나님께 있지 아니하니이까」 하고 말했어요(창 40:8). 다시 골라 보세요.' }] },
    J('해석은 하나님께 있지 아니하니이까? 청컨대 내게 고하소서…', '창세기 40:8'),
    T('관원장이 꿈을 이야기하는 동안, 요셉은 가만히 귀를 기울였습니다.')], () => intoDream(S, G, 'vine')); }
/* the answer is given to a man: the talk camera needs to know to whom (it stayed on his back) */
function tellTo(id, on) { const G = GG.Game, n = G.npc(id); if (!n) return; n.talking = !!on; if (on) { G.teleport(-24.5 + (id === 'baker' ? 0.35 : -0.35), -4.5, Math.PI); /* before their cell, as he was when they spoke */ G.dlgNpc = n; G.P.face = Math.atan2(n.x - G.P.x, n.z - G.P.z); } }
function cupTell(S, G) { tellTo('cupbearer', 1); say([T('요셉은 눈을 떴습니다.')], () => { say([
    { n: '', t: '세 가지는 무엇을 뜻할까요?', choices: [{ t: '사흘', ok: true }, { t: '세 해', ok: false, fb: '기도할 때 마음에 또렷해진 뜻을 떠올려 보세요. 해석은 하나님께 있습니다 (창세기 40:8).' }, { t: '세 사람', ok: false, fb: '가지가 자라 열매 맺기까지의 「때」를 생각해 보세요.' }] },
    J('그 해석이 이러하니, 세 가지는 사흘이라. 지금부터 사흘 안에 바로가 당신의 머리를 들고 당신의 전직을 회복하리니, 당신이 이왕에 술 맡은 자가 되었을 때에 하던것 같이 바로의 잔을 그 손에 받들게 되리이다.', '창세기 40:12–13'),
    J('당신이 득의하거든 나를 생각하고 내게 은혜를 베풀어서, 내 사정을 바로에게 고하여 이 집에서 나를 건져내소서…', '창세기 40:14', 'urgent'),
    J('나는 히브리 땅에서 끌려온 자요, 여기서도 옥에 갇힐 일은 행치 아니하였나이다.', '창세기 40:15', 'sad')], () => { tellTo('cupbearer'); tick(S, 'cupDone'); }); });
}
function bakerDream(S, G) {
  say([N('baker', '(해석이 좋은 것을 보고) 나도 꿈에 보았네! 나도 좀 풀어 주게.', '창세기 40:16'), T('이번에는 떡 굽는 관원장의 꿈이었습니다. 요셉은 다시 눈을 감고 귀를 기울였습니다.')], () => intoDream(S, G, 'baskets')); }
function bakerTell(S, G) { tellTo('baker', 1); say([T('요셉은 한참을 말없이 앉아 있었습니다.')], () => { say([
    T('요셉의 얼굴이 굳어졌습니다. 좋은 소식이 아니었습니다.'),
    { n: '', t: '어떻게 할까요?', choices: [{ t: '꿈의 해석을 그대로 말한다', ok: true }, { t: '좋은 꿈이라고 둘러댄다', ok: false, fb: '듣기 좋은 거짓말은 그 사람을 준비하지 못하게 해요. 하나님이 보이신 것을 요셉은 그대로 전했어요.' }] },
    J('그 해석은 이러하니, 세 광주리는 사흘이라. 지금부터 사흘 안에 바로가 당신의 머리를 끊고 당신을 나무에 달리니, 새들이 당신의 고기를 뜯어 먹으리이다.', '창세기 40:18–19', 'solemn'),
    N('baker', '……', '', 'fear')], () => { tellTo('baker'); tick(S, 'bakeDone'); }); });
}
function cinBirthday(S, G, next) {
  const px = -30, pz = -176.8, ph = hAt(px, -176) + 1.1, ch = hAt(-30, 10);
  cine([
    { hour: 9, fn: () => { place('messenger', -30, 12.6, Math.PI); place('cupbearer', -30, 8, 0); place('baker', -27.6, 8.6, 0, { act: 'bound' }); G.teleport(-30, 4.6, 0); }, cam: [-34, ch + 2, 2], look: [-30, ch + 1.3, 9], keepFrame: true, dur: 7,
      t: '제 삼일은 바로의 탄일이라. 바로가 모든 신하를 위하여 잔치할 때에', ref: '창세기 40:20' },
    { fn: () => walkTo('cupbearer', -30, 15.5, 1.6, () => face('cupbearer', -30, 4.6)), cam: [-31.6, ch + 1.6, 3.4], look: [-30, ch + 1.5, 4.6], dur: 4.5, },
    { fn: () => emote('cupbearer', 'wave', 3), cam: [-28.6, ch + 1.6, 11.6], look: [-30, ch + 1.5, 15.5], dur: 5, },
    { fn: () => { S.q.pharShow = 1; place('pharaoh', px, pz, 0, { sit: true }); place('cupbearerC', px - 1.0, -175.45, 2.6, { act: 'present', dy: 1.1 + padH(px, -176) - hAt(px - 1.0, -175.45) }); }, cam: [px + 5, ph + 1.4, -168], look: [px, ph + 0.8, pz + 1], keepFrame: true, dur: 7, music: 'j_court',
      t: '술 맡은 관원장은 전직을 회복하매, 그가 잔을 바로의 손에 받들어 드렸고', ref: '창세기 40:21' },
    { fn: () => { const n = G.npc('baker'); if (n) n.forceVis = false; }, cam: [CELL[3][0] + 0.8, hAt(CELL[3][0], -4) + 1.5, -3], look: [CELL[3][0], hAt(CELL[3][0], -8) + 0.8, -8.2], dur: 6,
      t: '떡 굽는 관원장은 매여 달리니, 요셉이 그들에게 해석함과 같이 되었으나', ref: '창세기 40:22' },
    { fn: () => { const n = G.npc('cupbearerC'); if (n) { n.act = 'laugh'; } ['magician', 'sage'].forEach(id => emote(id, 'laugh', 6)); }, cam: [px + 4.5, ph + 2.4, -163.5], cam2: [px + 3.5, ph + 1.7, -167], look: [px + 1.6, ph + 0.4, -173.6], dur: 9, fadeOut: 2, music: '',
      t: '술 맡은 관원장이 요셉을 기억지 않고 잊었더라.', ref: '창세기 40:23', e: 'solemn' },
    { fn: () => { S.q.pharShow = 0; const c = G.npc('cupbearerC'); if (c) place('cupbearerC', c.d.x, c.d.z, c.d.face || 0); const b = G.npc('baker'); if (b) b.forceVis = undefined; G.teleport(PRAY[0], PRAY[1] + 0.6, Math.PI); }, fadeIn: 1.6, hour: 16.5, music: 'j_prison',
      cam: [-18.4, hAt(-18.4, -6) + 1.5, -4.4], look: [-18.4, hAt(-18.4, -8) + 1.6, -9.4], dur: 7, t: '하루, 또 하루. 요셉은 옥 문이 열리기를 기다렸습니다.' },
  ], () => { GG.Game.musicOverride = null; next(); });
}
// c3_wait · the forgotten two years (창 41:1)
const SEASON = [
  { kick: '잊힌 시간 · 첫째 철', title: '물이 불어나는 철', t: '술 맡은 관원장이 떠난 뒤로 나일 강이 불어났다가 줄어들었습니다. 옥 문은 열리지 않았습니다. 그 사이, 옥에 어린 죄수 하나가 새로 들어왔습니다.', ref: '' },
  { kick: '잊힌 시간 · 둘째 철', title: '씨 뿌리는 철', t: '들판에 씨를 뿌리는 철이 왔습니다. 옥 밖에서는 농부들의 노랫소리가 들렸습니다. 오늘은 늙은 죄수가 풀려나는 날입니다.', ref: '' },
  { kick: '잊힌 시간 · 셋째 철', title: '거두는 철', t: '한 해가 지나고, 또 한 해가 흘러갔습니다. 요셉은 벽에 날들을 새기기 시작했습니다.', ref: '' },
  { kick: '만 이 년', title: '다시 물이 불어나는 철', t: '술 맡은 관원장이 떠난 지 만 이 년. 그날 밤, 간수장이 요셉을 찾아왔습니다.', ref: '창세기 41:1' }];
const WAIT = [
  { obj: '새로 들어온 어린 죄수 달래기', target: S => 'npc:youngP' },
  { obj: '풀려나는 늙은 죄수 배웅하기', target: S => 'npc:oldP' },
  { obj: S => S.q.wReady ? '창가에서 기도하기' : '벽에 지난 날들을 새기기', target: S => S.q.wReady ? { x: PRAY[0], z: PRAY[1] } : { x: -20.4, z: -6.4 } },
  { obj: '간수장과 이야기하기', target: S => 'npc:keeper' }];
steps.c3_wait.obj = S => { const w = WAIT[S.q.wait || 0]; return w ? (typeof w.obj === 'function' ? w.obj(S) : w.obj) : ''; };
function waitSetup(S, G, re) { S.q.wait = S.q.wait || 0; if (S.q.wait === 0) S.q.youngIn = 1; if (!re) narr([SEASON[S.q.wait]]); }
function waitNext(S, G) {
  S.q.wait = (S.q.wait || 0) + 1; G.UI.quest();
  if (S.q.wait >= 4) { cinPharaohDream(S, G); return; }
  fade(() => { S.day += 60; S.time = GG.Game.clockTo(S, (S.q.wait === 3 ? 20.4 : 8.5), S.q.wait !== 3); if (S.q.wait === 2) S.q.oldGone = 1; }, () => narr([SEASON[S.q.wait]], () => G.UI.quest()));
}
steps.c3_wait.talk = {
  youngP(S, G) { if ((S.q.wait || 0) !== 0) return false;
    say([N('youngP', '…엄마… 엄마…', '', 'cry'), N('youngP', '…타후예요. 빵 하나 훔쳤다고… 여기 갇혔어요.', '', 'cry'), T('요셉은 어린 죄수 곁에 앉아 그를 달랬습니다. 자기 몫의 물도 건넸습니다.')], () => waitNext(S, G)); },
  _oldYoungP(S, G) { say([
      J('타후. 내 동생 베냐민도 지금쯤 너만 하겠구나. …나도 처음 여기 왔을 때 많이 무서웠어.', '', 'tender'),
      /* v18.48 the choice on the caravan night comes back here (a save from before that choice has no such line) */ ...(S.q.tookWater === undefined ? [] : [J(S.q.tookWater ? '이 땅으로 끌려오던 밤에, 꼭 너만 한 아이가 내게 물을 건넸단다. 그 한 모금을 잊은 적이 없어. …자, 내 물이야. 마시렴.' : '이 땅으로 끌려오던 밤에, 꼭 너만 한 아이가 내게 물을 건넸는데… 나는 고개를 돌렸어. 그런데도 그 아이는 물을 내 곁에 두고 갔지. …자, 내 물이야. 마시렴.', '', 'tender')]),
      N('youngP', '형도요? 형은 어른이잖아요.', ''),
      J('무서울 땐 이렇게 해 봐. 하늘을 보고 「여호와여」 하고 불러. 우리 아버지가 그랬어. 어디에 있든지 함께 계시는 분이라고.', '', 'tender'),
      N('youngP', '…여호와. 여기에도요?', ''), J('응. 구덩이 속에도 계셨어. 내가 알아.', '', 'calm')], () => waitNext(S, G)); },
  oldP(S, G) { if ((S.q.wait || 0) !== 1) return false;
    say([N('oldP', '요셉… 오늘 내가 나간다. 앓아누웠던 이 늙은이를 살린 건 너였어.', '', 'tender'),
      N('oldP', '그래, 네 하나님. …얘야, 그 관원장 녀석이 너를 잊었다고 낙심하지 마라.', '', 'tender'),
      N('oldP', '네가 늘 말하던 그 하나님 말이다. 네 말대로라면, 그분은 너를 잊지 않으셨겠지.', '', 'tender'),
      T('파네브는 요셉의 손을 오래도록 붙잡았습니다.')], () => waitNext(S, G)); },
  keeper(S, G) { if ((S.q.wait || 0) !== 3) return false;
    say([N('keeper', '요셉, 잠이 안 오는구나. 나도 그렇다.', '', 'calm'), N('keeper', '너는 왜 원망하지 않느냐? 그 관원장 녀석은 너를 까맣게 잊었을 텐데.', '', 'calm'),
      { n: '', t: '요셉은 무엇이라 대답할까요?', choices: [{ t: '"원망한 날도 있었어요. 그래도… 하나님은 구덩이에서도, 보디발의 집에서도, 여기서도 저를 떠나지 않으셨어요."', ok: true },
        { t: '"원망 같은 건 해 본 적 없어요."', ok: false, fb: '그건 정직한 대답이 아니었어요. 요셉도 사람이었고, 울며 기도한 밤들이 있었습니다.' }] },
      N('keeper', '…네 하나님이 부럽구나. 애굽의 신들은 옥에 갇힌 자를 찾아오지 않는다.', '', 'tender'), T('그 밤, 나일 강 건너 바로의 궁에서는 한 왕이 잠 못 이루고 있었습니다.', '창세기 41:1')], () => waitNext(S, G)); },
};
// Pharaoh's dreams and the cupbearer remembers (창 41:1–14)
function cinPharaohDream(S, G) {
  const px = -30, pz = -177.2, ph = hAt(px, -176) + 1.1;
  const [bx,bz]=SPOTS.basin,by=hAt(bx,bz);
  let water=false,heard=false,shook=false;
  /* v59 seen exactly once: a save made in the two years by an older version has had it already (it came before them then) */
  const seen = !!S.flags.dream41 || (S.step === 'f_years' && !S.flags.yearsFirst);
  const L = [
    { hour: 5.6, fn: () => { S.q.pharShow = 1; place('pharaoh', px, pz, 0, { sit: true }); place('magician', px - 1.25, -170.3, Math.atan2(1.25, pz + 170.3)); place('sage', px + 1.45, -169.9, Math.atan2(-1.45, pz + 169.9)); place('cupbearerC', -26, -169, -0.4); },
      cam: [px - 0.95, ph + 1.2, pz + 4.3], cam2: [px - 0.75, ph + 1.12, pz + 3.1], look: [px, ph + 0.95, pz], fov: 0.66, keepFrame: true, /* (between the posts of the canopy, not behind one) */ dur: 7, music: 'j_dream', t: '만 이년 후에 바로가 꿈을 꾼즉, 자기가 하숫가에 섰는데', ref: '창세기 41:1' },
    { cam: [px + 0.5, ph + 2.0, -163.2], cam2: [px + 0.35, ph + 1.8, -164.2], look: [px, ph + 0.35, pz + 3], fov: 0.86, dur: 7, each: t => { if (t > 2.4 && !shook) { shook = true; emote('sage', 'bow', 2.6); } }, music: 'j_court', t: '아침에 그 마음이 번민하여, 보내어 애굽의 술객과 박사를 모두 불러 그들에게 그 꿈을 고하였으나', ref: '창세기 41:8' },
    { cam: [px + 0.35, hAt(px, -171) + 1.75, -172.7], cam2: [px + 0.2, hAt(px, -171) + 1.7, -172.4], look: [px - 0.35, hAt(px, -171) + 1.3, -170.2], fov: 0.84, dur: 5, t: '그것을 바로에게 해석하는 자가 없었더라.', ref: '창세기 41:8', fn: () => emote('magician', 'bow', 3.2) },
    { fn: () => { place('sage', px + 3.4, -169.2, Math.atan2(-3.4, pz + 169.2)); place('cupbearerC',px+1.9,-169.7,-2.51);
        walkTo('cupbearerC',px+1,-170.9,1.31,n=>{
          n.homeFace=Math.atan2(px-n.x,pz-n.z);
          n.emote={k:'bow',t:0,dur:1.84,amb:true};
        }); },
      actorId:'cupbearerC',address:'pharaoh',listeners:['pharaoh','magician','sage'],
      cam:[px-.83,ph+.66,-173.467],cam2:[px-.318,ph+.51,-173.086],
      look:[px+1.32,ph-.045,-170.46],look2:[px+1.04,ph+.116,-170.637],fov:.758,dur:6, n: '술 맡은 관원장', t: '내가 오늘날 나의 허물을 추억하나이다.', ref: '창세기 41:9', e: 'solemn' },
    { actorId:'cupbearerC',address:'pharaoh',listeners:['pharaoh','magician','sage'],
      cam:[px-.376,ph+.69,-171.99],cam2:[px-.252,ph+.624,-171.834],
      look:[px+1.16,ph+.296,-170.601],fov:.7,dur:10, n: '술 맡은 관원장', t: '그곳에 시위대장의 종된 히브리 소년이 우리와 함께 있기로, 우리가 그에게 고하매 그가 우리의 꿈을 풀되 그 꿈대로 각인에게 해석하더니, 그 해석한대로 되어 나는 복직하고 그는 매여 달렸나이다.', ref: '창세기 41:12–13' },
    { address:'cupbearerC',listeners:['cupbearerC'],cam:[px-1.28,ph+.99,pz+2.134],look:[px,ph+.958,pz],dur:5, fov: 0.6, fadeOut:.53, n: '바로', t: '그를 부르라.', ref: '창세기 41:14', e: 'solemn' },
    { hour: 6.6, fn:()=>{
        S.q.pharShow=0;G.teleport(bx+1.631,bz,-Math.PI/2);cpose('drawBasin',6.5,true);
        if(S.q.youngIn)place('youngP',bx+2.4,bz+2.75,-2.2);
      }, music:'j_prison',fadeIn:.535,keepFrame:true,
      each:t=>{
        if(t>2.54&&!water){water=true;G.sfx('water',{vol:.51,pitch:1.25});}
        if(t>5.312&&!heard){heard=true;G.sfx('door',{vol:.417});}
      },
      cam:[bx+1.491,by+1.886,bz-3.58],cam2:[bx+.722,by+1.96,bz-3.061],
      look:[bx+1.245,by+.978,bz],look2:[bx+1.228,by+1.013,bz],dur:6.5,fov:.893, t: '그 시각, 옥에서는 요셉이 여느 아침처럼 대야에서 물을 긷고 있었습니다. 아무것도 모른 채.' },
    { cam:[-33.481,by+1.83,8.082],cam2:[-35.28,by+1.514,10.245],
      look:[-30.297,by+1.267,12.74],look2:[-30.38,by+1.261,10.581],dur:6,hour:7.2,
      keepFrame:true,fov:1.095,fov2:1.155,
      fn:()=>{
        cpose(null);
        place('messenger',-29.966,13.572,Math.PI,{vis:true});
        walkTo('messenger',-30.08,11.529,1.42);
      },
      each:t=>{
        // Curve around the brazier. Walk into the next shot from the
        // actual basin, while the messenger enters through the gate.
        const p=G.P,k=clamp((t-.432)/4.125,0,1),u=sst(0,1,k);
        p.x=bx+1.631+7.962*u;
        p.z=bz+.74*u+1.428*Math.sin(u*Math.PI);
        const dz=.74+1.428*Math.PI*Math.cos(u*Math.PI);
        const a=Math.atan2(7.962,dz);
        p.face=lerp(lerp(-Math.PI/2,a,sst(.01,.831,t)),.162,sst(.735,1,k));
        p.y=p.airTop=hAt(p.x,p.z);
        p.spd=p.travelSpeed=6*k*(1-k)*Math.hypot(7.962,dz)/4.125;
      },
      t: '바로가 보내어 요셉을 부르매, 그들이 급히 그를 옥에서 낸지라.', ref: '창세기 41:14' },
    { black: true, title: '3장 · 바로의 꿈, 풍년과 흉년', sub: '창세기 41:14–42:9', cam: [-30, 4, 10], look: [-30, 1, 0], dur: 4 },
  ]; if (seen) { L[6].t = '이튿날 아침, 요셉은 여느 날처럼 대야에서 물을 긷고 있었습니다.'; L[6].fadeIn = 1; }
  cine(seen ? L.slice(6) : L, () => { S.flags.dream41 = 1; cpose(null);G.npcShow('messenger',undefined);G.P.travelSpeed=G.P.spd=0;
    S.q.pharShow = 0; GG.Game.musicOverride = null; G.go('c4_shave'); });
}

// ------------------------------------------------------------------ 4장 · Pharaoh's court
function shaveScene(S, G) {
  const [bx, bz] = SPOTS.basin, h = hAt(bx, bz);
  cine([
    { fn: () => { G.teleport(bx + 1.72, bz, -1.57); cpose('gather', 3); }, cam: [bx + 3.2, h + 1.4, bz + 2], look: [bx, h + 0.8, bz], dur: 5, sfx: 'water', t: '요셉이 곧 수염을 깎고', ref: '창세기 41:14' },
    { fn: () => cpose('shave', 0, true), cam: [bx + 2.7, h + 1.6, bz - 0.6], look: [bx + 1.72, h + 1.5, bz], dur: 5, fov: 0.6 },
    { fn: () => { cpose(null); G.setOutfit('josephShaved'); G.sfx('whoosh'); G.FX.burst(bx + 1.72, h + 1, bz, 20, { c: [1, 0.95, 0.8], sp: 1.4, up: 1.4 }); }, cam: [bx + 3.4, h + 1.5, bz + 1.4], look: [bx + 1.72, h + 1.1, bz], dur: 5, t: '옷을 갈아 입고 바로에게 들어오니', ref: '창세기 41:14' },
    { fn: () => { place('youngP', bx + 4, bz + 2.4, -2, { vis: true }); place('keeper', bx + 3.4, bz - 1.6, -1.2); }, cam: [bx + 4.6, h + 1.5, bz + 4.4], look: [bx + 2.4, h + 1.2, bz + 1], dur: 5, n: '어린 죄수', t: '형… 가는 거야? 진짜 가는 거야?', e: 'cry' },
    { cam: [bx + 0.6, h + 1.5, bz + 2.2], look: [bx + 2.4, h + 1.2, bz + 1.6], dur: 6, n: '요셉', t: '응. 하나님이 문을 여셨어. 타후, 너도 꼭 기도해. 그분은 너도 잊지 않으셔.', e: 'tender' },
    { cam: [bx + 5.6, h + 1.6, bz - 2], look: [bx + 3.4, h + 1.5, bz - 1.6], dur: 5, n: '간수장', t: '…가거라, 요셉. 너는 원래부터 여기 있을 사람이 아니었다.', e: 'tender' },
  ], () => { const y = G.npc('youngP'); if (y) y.forceVis = undefined; fade(() => { G.teleport(SPOTS.palaceGate[0], SPOTS.palaceGate[1] + 2, Math.PI); S.time = GG.Game.clockTo(S, 9, 1); GG.Game.musicOverride = 'j_court'; }, () => G.go('c4_court')); });
}
function courtIntro(S, G, next) {
  const px = -30, pz = -177.2, ph = hAt(px, -176) + 1.1, cx = SPOTS.court[0], cz = SPOTS.court[1], chh = hAt(cx, cz);
  /* he walks the last steps up the carpet from where the player brought him, and bows */
  let bowed = 0; const P = G.P, ax = P.x, az = P.z, ex = cx, ez = cz - 1.6, L = Math.hypot(ex - ax, ez - az), T = clamp(L / 1.5, 0.8, 4.2), dir = L > 0.3 ? Math.atan2(ex - ax, ez - az) : Math.PI;
  cine([
    { fn: () => { place('pharaoh', px, pz, 0, { sit: true }); place('cupbearerC', px + 3.4, -169.4, -0.9); }, keepFrame: true, cam: [cx + 4.2, chh + 3.0, cz + 8.4], cam2: [cx + 2.3, chh + 2.3, cz + 5], look: [px - 0.5, ph + 0.35, pz + 3], look2: [px - 0.55, ph + 0.5, pz + 2], fov: 0.86, dur: 7,
      each: t => { const u = clamp((t - 0.2) / T, 0, 1), e = u * u * (3 - 2 * u); if (L > 0.3) { P.x = lerp(ax, ex, e); P.z = lerp(az, ez, e); P.y = P.airTop = hAt(P.x, P.z); } P.spd = P.travelSpeed = L > 0.3 ? 6 * u * (1 - u) * L / T : 0; P.face = dir + GG.angDiff(dir, Math.PI) * sst(0.7, 1, u); if (!bowed && t > Math.max(2.6, T + 0.2)) { bowed = 1; cpose('bow', 2.6); } }, music: 'j_court',
      t: '요셉이 … 바로에게 들어오니', ref: '창세기 41:14' },
    { fn: () => { cpose(null); P.spd = P.travelSpeed = 0; }, cam: [px + 1.25, ph + 1.1, pz + 3.3], cam2: [px + 1.05, ph + 1.05, pz + 2.8], look: [px, ph + 0.95, pz], dur: 9, fov: 0.62, n: '바로', t: '내가 한 꿈을 꾸었으나 그것을 해석하는 자가 없더니, 들은즉 너는 꿈을 들으면 능히 푼다더라.', ref: '창세기 41:15', e: 'solemn' },
  ], () => say([{ n: '', t: '요셉은 무엇이라 대답했을까요?', choices: [{ t: '이는 내게 있는 것이 아니라 하나님이 바로에게 평안한 대답을 하시리이다.', ok: true, ref: '창세기 41:16' },
    { t: '"그렇습니다. 저는 어떤 꿈이든 풀 수 있습니다."', ok: false, fb: '이 년 전 옥에서처럼, 요셉은 공을 자기에게 돌리지 않았습니다.' }] },
    J('이는 내게 있는 것이 아니라 하나님이 바로에게 평안한 대답을 하시리이다.', '창세기 41:16', 'solemn'),
    N('pharaoh', '내가 꿈에 하숫가에 서서…', '창세기 41:17', 'awe')], next));
}
function answerScene(S, G) {
  stage(S, G); G.P.face = Math.PI;
  say([N('pharaoh', '내가 그 꿈을 술객에게 말하였으나 그것을 내게 보이는 자가 없느니라.', '창세기 41:24'), J('바로의 꿈은 하나이라. 하나님이 그 하실 일을 바로에게 보이심이니이다.', '창세기 41:25', 'solemn')], () =>
  GG.UI.puzzle({ title: '바로의 꿈 해석', hint: '꿈속 장면(왼쪽)을 고르고, 하나님이 보이신 뜻(오른쪽)을 찾아 짝지으세요',
    syms: [{ id: 'fat', t: '일곱 살진 암소', m: 'y7', h: '살지고 좋은 것은 좋은 해를 뜻해요. 일곱은…?' }, { id: 'good', t: '충실한 일곱 이삭', m: 'y7', h: '무성한 이삭은 풍성한 해예요.' },
      { id: 'thin', t: '파리하고 흉한 일곱 암소', m: 'f7', h: '살진 소를 먹고도 여전히 흉한 소… 무엇이 풍년을 삼킬까요?' }, { id: 'blight', t: '동풍에 마른 일곱 이삭', m: 'f7', h: '마른 이삭은 굶주림의 해예요.' },
      { id: 'twice', t: '꿈을 두 번 겹쳐 꾸심', m: 'sure', h: '같은 뜻을 두 번 보이신 것은…' }],
    means: [{ id: 'y7', t: '온 애굽 땅에 일곱 해 큰 풍년' }, { id: 'f7', t: '뒤이어 일곱 해 흉년' }, { id: 'sure', t: '하나님이 이 일을 정하셨고 속히 행하시리라' }] }, () => say([
    J('일곱 좋은 암소는 일곱해요, 일곱 좋은 이삭도 일곱해니, 그 꿈은 하나이라.', '창세기 41:26'),
    J('온 애굽 땅에 일곱해 큰 풍년이 있겠고, 후에 일곱해 흉년이 들므로 애굽 땅에 있던 풍년을 다 잊어버리게 되고, 이 땅이 기근으로 멸망되리니', '창세기 41:29–30', 'solemn'),
    J('바로께서 꿈을 두번 겹쳐 꾸신 것은, 하나님이 이 일을 정하셨음이라. 속히 행하시리니', '창세기 41:32', 'solemn'),
    { n: '', t: '그렇다면 바로께 무엇을 아뢸까요?', choices: [
      { t: '"명철하고 지혜 있는 사람을 택하여 애굽 땅을 치리하게 하시고, … 국중에 여러 관리를 두어 그 일곱 해 풍년에 애굽 땅의 오분의 일을 거두되…"', ok: true, ref: '창세기 41:33–36' },
      { t: '"지금 실컷 먹고 즐기소서. 흉년은 그때 가서 걱정하면 됩니다."', ok: false, fb: '하나님이 미리 보이신 것은 준비하라는 뜻이었어요.' },
      { t: '"신들께 제물을 더 바치소서."', ok: false, fb: '요셉은 하나님이 보이신 길을 그대로 전했습니다. 거두고, 쌓고, 나누는 길을.' }] },
    J('양식을 위하여 각 성에 적치하게 하소서. 이와 같이 그 곡물을 이 땅에 저장하여 애굽 땅에 임할 일곱해 흉년을 예비하시면, 땅이 이 흉년을 인하여 멸망치 아니하리이다.', '창세기 41:35–36'),
    N('pharaoh', '이와 같이 하나님의 신에 감동한 사람을 우리가 어찌 얻을 수 있으리요.', '창세기 41:38', 'awe'),
    N('pharaoh', '하나님이 이 모든 것을 네게 보이셨으니 너와 같이 명철하고 지혜 있는 자가 없도다. 너는 내 집을 치리하라. 내 백성이 다 네 명을 복종하리니, 나는 너보다 높음이 보좌 뿐이니라.', '창세기 41:39–40', 'solemn'),
    { n: '', t: '바로의 말에 요셉은 어떻게 대답했을까요? (어느 쪽도 정답은 아니에요)', choices: [
      { t: '"이는 저의 지혜가 아니라, 하나님께서 보여 주신 것입니다."', then: () => { GG.Deeds && GG.Deeds.char('god', 'credit'); } },
      { t: '"맡겨 주신 일을 힘을 다해 맡아 하겠습니다."', then: () => { GG.Deeds && GG.Deeds.char('duty', 'credit'); } }] }],
  () => cinInvest(S, G))));
}
// v16.8 if the interpretation was interrupted, speaking to 바로 again takes it up from the start of the scene
steps.c4_answer.talk = { pharaoh(S, G) { answerScene(S, G); } };
function cinInvest(S, G) {
  const jx = G.P.x, jz = G.P.z, jh = hAt(jx, jz), jf = G.P.face; // v18.13c the linen shot looks at Joseph where he really stands (he is not moved to the court spot)
  const px = -30, pz = -177.2, ph = hAt(px, -176) + 1.1, cx = SPOTS.court[0], cz = SPOTS.court[1], chh = hAt(cx, cz);
  const road = [[-29, -138], [-28, -124], [-24, -100], [-22, -80], [-22, -66]];
  const along = k => { const n = road.length - 1, f = clamp(k, 0, 0.999) * n, i = Math.floor(f), u = f - i; return [lerp(road[i][0], road[i + 1][0], u), lerp(road[i][1], road[i + 1][1], u), Math.atan2(road[i + 1][0] - road[i][0], road[i + 1][1] - road[i][1])]; };
  cine([
    { fn: () => { G.setOutfit('josephVizier'); G.sfx('fanfare'); G.FX.burst(cx, chh + 1.2, cz, 30, { c: [1, 0.85, 0.4], sp: 2, up: 2 }); }, cam: [cx + 1.6, chh + 1.6, cz - 1.8], look: [cx, chh + 1.4, cz], dur: 9, music: 'j_triumph',
      t: '자기의 인장 반지를 빼어 요셉의 손에 끼우고, 그에게 세마포 옷을 입히고 금사슬을 목에 걸고', ref: '창세기 41:42' },
    garmentBeat(2, [jx, jh + 1.25, jz], [jx + Math.sin(jf) * 1.15 + Math.cos(jf) * 0.45, jh + 0.65, jz + Math.cos(jf) * 1.15 - Math.sin(jf) * 0.45], '세 번째 옷 · 빼앗기고 내려놓았던 자리에, 하나님이 새 옷을 입혀 주셨습니다.'),
    { cam: [px + 2, ph + 0.8, pz + 4.2], look: [px, ph + 1.3, pz], dur: 6, n: '바로', t: '내가 너로 애굽 온 땅을 총리하게 하노라.', ref: '창세기 41:41', e: 'solemn' },
    { cam: [cx - 3, chh + 2.2, cz + 3], look: [cx, chh + 1.3, cz - 2], fadeOut:.811,dur: 9, n: '바로', t: '그가 요셉의 이름을 사브낫바네아라 하고, 또 온 제사장 보디베라의 딸 아스낫을 그에게 주어 아내를 삼게 하니라.', ref: '창세기 41:45' },
    { fadeIn:.863,fn: () => { S.q.parade = 1; S.q.riding = 1; S.q.chariotOk = 1; const [x, z, f] = along(0); G.teleport(x, z, f); crowdLine(G, road, true); },
      cam: t => { const [x, z] = along(t / 16); return [x + 6, hAt(x, z) + 3, z + 4]; }, look: t => { const [x, z] = along(t / 16); return [x, hAt(x, z) + 1.4, z]; }, dur: 9, sfx: 'cheerC',
      each: t => { const [x, z, f] = along(t / 16); const P = G.P; P.x = x; P.z = z; P.y = hAt(x, z); P.face = f; P.spd = 6; },
      t: '자기에게 있는 버금 수레에 그를 태우매, 무리가 그 앞에서 소리 지르기를 「엎드리라」 하더라.', ref: '창세기 41:43' },
    { cam: t => { const [x, z] = along((t + 9) / 16); return [x - 5, hAt(x, z) + 1.8, z + 7]; }, look: t => { const [x, z] = along((t + 9) / 16); return [x, hAt(x, z) + 1.6, z]; }, dur: 7, sfx: 'cheerC',
      each: t => { const [x, z, f] = along((t + 9) / 16); const P = G.P; P.x = x; P.z = z; P.y = hAt(x, z); P.face = f; P.spd = 6; }, t: '아브렉! 아브렉!', n: '애굽 백성', e: 'shout' },
    { cam: [-14, hAt(-22, -66) + 6, -56], cam2: [-8, hAt(-22, -66) + 14, -48], look: [-22, hAt(-22, -66) + 1.4, -66], dur: 8, t: '바로가 그로 애굽 전국을 총리하게 하였더라. 요셉이 애굽 왕 바로 앞에 설 때에 삼십 세라.', ref: '창세기 41:43, 46', fadeOut: 1.6 },
    { black: true, title: '일곱 해 풍년', sub: '창세기 41:46–52', cam: [-22, 6, -60], look: [-22, 1, -66], dur: 4, fn: () => { S.q.parade = 0; crowdLine(G, road, false); } },
  ], () => { S.q.chariotOk = 1; S.q.riding = 0; S.q.needCart = 1; S.q.cartAt = { x: -20.6, z: -25.6, f: Math.PI }; G.teleport(-25, -29.5, 1.2); /* v18.47 further out from the town (the market setting up beside it was too much at once) */ GG.Game.musicOverride = null; G.go('c5_patrol'); }); /* v18.35 the wagon is handed over outside the town by its keeper: the patrol is where you learn to drive it */
}
function crowdLine(G, road, on) {
  const LK = [LOOK.farmer, LOOK.woman, LOOK.elder, LOOK.maid, LOOK.official, LOOK.farmerThin, LOOK.priest, EGV.kidA, EGV.kidB, EGV.waterB];
  for (let i = 0; i < 18; i++) { const id = 'abrek' + i; if (!on) { if (G.npc(id)) G.removeNPC(id); continue; }
    const k = (i % 9) / 9 * 0.68 + 0.1, n = road.length - 1, f = k * n, j = Math.floor(f), u = f - j; const x = lerp(road[j][0], road[j + 1][0], u), z = lerp(road[j][1], road[j + 1][1], u), s = i < 9 ? 1 : -1;
    if (!G.npc(id)) G.spawnNPC({ id, name: '애굽 백성', look: LK[i % LK.length], scale: LK[i % LK.length].kid ? 0.7 : 1, x: x + s * 3.1, z: z + (i % 3) * 0.7, face: s > 0 ? -1.57 : 1.57, noTalk: true, noTag: true, act: i % 3 === 0 ? 'cheer' : i % 3 === 1 ? 'prostrate' : 'wave' }); }
}

// ------------------------------------------------------------------ 5장 · the seven years of plenty
function birthScene(S, G, which) {
  const ax = 7.6, az = -137.4, h = hAt(ax, az);
  if (which === 'manasseh') cine([
    { fn: () => { G.teleport(ax + 1.4, az + 1.8, -2.4); place('asenath', ax, az, 0.6, { sit: true }); S.time = GG.Game.clockTo(S, 19.6, 0); }, cam: [ax + 3.4, h + 1.6, az + 3.4], look: [ax + 0.6, h + 1, az + 0.8], dur: 7, music: 'j_night',
      t: '흉년이 들기 전에 요셉에게 두 아들을 낳되, 곧 온 제사장 보디베라의 딸 아스낫이 그에게 낳은지라.', ref: '창세기 41:50' },
    { cam: [ax + 2.75, h + 1.4, az - 0.7], look: [ax + 0.4, h + 1.0, az + 0.4], dur: 6, n: '아스낫', t: '당신을 닮았어요. 이 아이의 이름을 무엇이라 할까요?', e: 'tender' },
    { cam: [ax + 1.45, h + 1.45, az + 0.5], look: [ax + 1.4, h + 1.55, az + 1.8], dur: 9, fov: 0.6, n: '요셉', t: '요셉이 그 장자의 이름을 므낫세라 하였으니, 하나님이 나로 나의 모든 고난과 나의 아비의 온 집 일을 잊어버리게 하셨다 함이요.', ref: '창세기 41:51', e: 'tender' },
    { fn: () => { const a = G.npc('asenath'); if (a) a.sit = false; G.P.face = 1.2; }, hour: 22.5, cam: [ax - 2, h + 1.2, az + 4], look: [ax + 30, h + 14, az - 6], dur: 9,
      t: '그러나 그날 밤, 요셉은 오래도록 동쪽 하늘을 바라보았습니다. 가나안이 있는 쪽이었습니다.', fadeOut: 1.6 },
  ], () => { S.q.born1 = 1; GG.Game.musicOverride = null; G.newDay('풍년 둘째 해'); G.go('c5_year2'); });
  else cine([
    { fn: () => { G.teleport(ax + 1.4, az + 1.8, -2.4); place('asenath', ax, az, 0.6, { sit: true }); S.time = GG.Game.clockTo(S, 18.4, 0); }, cam: [ax + 3.4, h + 1.6, az + 3.4], look: [ax + 0.6, h + 1, az + 0.8], dur: 6, music: 'j_hope',
      t: '이듬해, 아스낫이 둘째 아들을 낳았습니다. 므낫세가 아장아장 걸어와 동생을 들여다보았습니다.' },
    { cam: [ax + 1.45, h + 1.45, az + 0.5], look: [ax + 1.4, h + 1.55, az + 1.8], dur: 9, fov: 0.6, n: '요셉', t: '차자의 이름을 에브라임이라 하였으니, 하나님이 나로 나의 수고한 땅에서 창성하게 하셨다 함이었더라.', ref: '창세기 41:52', e: 'happy' },
    { cam: [ax + 5, h + 2.6, az + 6], look: [ax, h + 0.8, az], dur: 7, t: '구덩이에서 울던 소년은, 이제 두 아이의 아버지가 되었습니다.', fadeOut: 1.4 },
  ], () => { S.q.born2 = 1; GG.Game.musicOverride = null; const a = G.npc('asenath'); if (a) a.sit = false; G.go('c5_years'); });
}
function plentyMontage(S, G) {
  const gs = sites.map(s => [s.x, s.z, hAt(s.x, s.z)]);
  cine([
    { fn: () => { LAND = 'plenty'; G.W().recolor(color); RT.sacks = 1; }, cam: [gs[0][0] + 12, gs[0][2] + 7, gs[0][1] + 10], cam2: [gs[0][0] + 8, gs[0][2] + 4, gs[0][1] + 7], look: [gs[0][0], gs[0][2] + 1.5, gs[0][1]], dur: 7, music: 'j_plenty', title: '풍년 셋째 해', sub: '',
      t: '일곱해 풍년에 토지 소출이 심히 많은지라.', ref: '창세기 41:47' },
    { fn: () => { RT.sacks = 2; }, cam: [-60, 18, -120], cam2: [-90, 22, -60], look: [-100, 1, -100], look2: [-120, 1, -20], dur: 8, title: '풍년 다섯째 해', sub: '', t: '요셉이 애굽 땅에 있는 그 칠년 곡물을 거두어 각성에 저축하되, 각성 주위의 밭의 곡물을 그 성중에 저장하매', ref: '창세기 41:48' },
    { fn: () => { RT.sacks = 3; }, cam: [gs[1][0] + 10, gs[1][2] + 5, gs[1][1] - 8], look: [gs[1][0], gs[1][2] + 1.5, gs[1][1]], dur: 7, title: '풍년 일곱째 해', sub: '', t: '곡식이 바다 모래 같이 심히 많아, 세기를 그쳤으니 그 수가 한이 없음이었더라.', ref: '창세기 41:49' },
    { fn: () => { RT.sacks = 3; }, cam: [gs[2][0] + 8, gs[2][2] + 4, gs[2][1] + 9], look: [gs[2][0], gs[2][2] + 2, gs[2][1]], dur: 6, t: '언덕 위 곳간은 물 한 방울 들지 않았고, 곳간마다 곡식이 천장까지 쌓였습니다.' },
    { fn: () => { LAND = 'famine'; G.W().recolor(color); }, hour: 13, cam: [-50, 16, 40], cam2: [-70, 20, 10], look: [-100, 1, 40], look2: [-110, 1, 0], dur: 9, music: 'j_famine', sfx: 'wind',
      t: '애굽 땅에 일곱해 풍년이 그치고, 요셉의 말과 같이 일곱해 흉년이 들기 시작하매, 각국에는 기근이 있으나 애굽 온 땅에는 식물이 있더니', ref: '창세기 41:53–54', fadeOut: 1.6 },
    { black: true, title: '일곱 해 흉년', sub: '창세기 41:53–42:9', cam: [-22, 6, -60], look: [-22, 1, -66], dur: 4 },
  ], () => { GG.Game.musicOverride = null; S.day += 7 * 360; G.go('c6_open'); });
}

// ------------------------------------------------------------------ 6장 · the seven years of famine
function famineEnter(S, G, re) {
  if (LAND !== 'famine') { LAND = 'famine'; G.W().recolor(color); }
  if (!re) narr([{ kick: '창세기 41:55', title: '요셉에게 가라', t: '애굽 온 땅이 주리매 백성이 바로에게 부르짖어 양식을 구하는지라. 바로가 애굽 모든 백성에게 이르되 「요셉에게 가서 그가 너희에게 이르는대로 하라」 하니라.', ref: '창세기 41:55' }]);
}
function openGranary(S, G, k) {
  const g = sites.find(s => s.id === 'gran' + k), h = hAt(g.x, g.z);
  doorPush(G, () => cine([{ cam: [g.x + 5, h + 2.2, g.z + 9], look: [g.x, h + 2, g.z], dur: 5, sfx: 'door', t: k === 'A' ? '요셉이 모든 창고를 열고 애굽 백성에게 팔았습니다.' : k === 'B' ? '서쪽 마을 사람들이 곳간 앞으로 몰려들었습니다.' : '물이 닿지 않는 언덕 위 곳간의 곡식은 한 톨도 상하지 않았습니다.', ref: k === 'A' ? '창세기 41:56' : '',
    fn: () => { (S.q.opened = S.q.opened || {})[k] = 1; G.sfx('cheerC'); G.FX.burst(g.x, h + 1.5, g.z + 3, 26, { c: [0.95, 0.82, 0.45], sp: 2, up: 2 }); } }],
  () => { G.UI.quest(); G.checkStep(); }));
}
/* 문을 미는 몸짓이 보인 다음에 장면이 시작돼요 (예전에는 누르자마자 장면이 잘라 들어와 미는 것이 보이지 않았어요) */
function doorPush(G, go) { if (/[?&]feel=0\b/.test(location.search) || !(GG.Fit && !GG.Fit.off)) { go(); return; } act('pushDoor', 1.1); G.sfx('door', { vol: 0.5 }); setTimeout(() => { try { go(); } catch (e) { console.error(e); } }, 820); }
steps.c6_sell.talk = {
  byFarmer(S, G) { return sellTo(S, G, 'byFarmer', [N('farmer', '총리님… 풍년에 오분의 일을 바치라 하실 때는 원망도 했습니다. 그 곡식이 이렇게 돌아올 줄이야.', '', 'weary'),
    { n: '', t: '어떻게 할까요?', choices: [{ t: '"정한 값으로 파세요. 그리고 씨앗도 조금 덤으로 드리세요. 흉년이 끝나면 다시 뿌려야 하니까."', ok: true }, { t: '"값을 두 배로 받으세요. 모자라니까요."', ok: false, fb: '곳간은 백성을 살리려고 지은 것이었어요.' }] },
    N('farmer', '씨앗까지…! 총리님, 이 은혜를 잊지 않겠습니다.', '', 'happy')]); },
  byWoman(S, G) { return sellTo(S, G, 'byWoman', [N('woman', '아이들이 사흘을 굶었어요. 은이 이것밖에 없는데… 반 자루라도 될까요?', '', 'cry'),
    J('한 자루를 가져가세요. 모자라는 값은 아이들이 자라서 갚으면 돼요.', '', 'tender'), N('woman', '…한 자루를요? 총리님, 이 은혜를 어찌 갚을까요.', '', 'cry')]); },
  buyElder(S, G) { return sellTo(S, G, 'buyElder', [N('overseerW', '총리님! 저를 기억하십니까? 오분의 일이 웬 말이냐고 대들던 서쪽 마을 촌장입니다.', '', 'happy'),
    N('overseerW', '그때 총리님이 「지금 쌓은 곡식이 당신의 아이들을 살릴 거예요」 하셨지요. 제 손녀가… 살았습니다. 이제 다섯 살이에요.', '', 'cry'), J('하나님이 하신 일이에요, 촌장.', '', 'tender')]); },
  bySidon(S, G) { return sellTo(S, G, 'bySidon', [N('sidon', '바다 건너 시돈에서 왔습니다. 온 세상에 기근이 심하여, 각국 백성이 다 애굽으로 곡식을 사러 옵니다.', '창세기 41:57'),
    J('먼 길 오셨어요. 정한 값에 파세요. 이방인이라고 값을 더 받지 마세요.', '', 'calm')]); },
  byEdom(S, G) { return sellTo(S, G, 'byEdom', [N('edom', '에돔 땅에서 왔습니다. 가나안도 기근이 아주 심하지요.', '', 'weary'),
    N('edom', '헤브론 골짜기의 늙은 족장 집안도 곧 애굽으로 곡식을 사러 올 거라더군요. 아들이 열하나라던가…', '', 'calm'),
    J('……헤브론? 그 족장의 이름이… 혹시…', '', 'awe'), N('edom', '야곱이라던가. 이스라엘이라고도 하고. 옛날에 아들 하나를 들짐승에게 잃었다지요.', '', 'calm'),
    T('요셉의 손이 떨렸습니다. 이십 년 동안 한 번도 잊은 적 없는 이름이었습니다.')]); },
  byAmeni(S, G) { return sellTo(S, G, 'byAmeni', [N('ameni', '총리님께 곡식을 사러 왔습니다. 보디발 나리 댁에서… 얘야? 너… 요셉이냐?', '', 'awe'),
    J('아메니! 아메니 할아버지!', '', 'happy'), T('요셉은 총리의 자리에서 내려와, 늙은 종을 끌어안았습니다.'),
    N('ameni', '네 하나님이… 정말로 너와 함께 하셨구나. 그 구덩이에서도, 그 옥에서도.', '', 'cry'),
    J('할아버지가 가르쳐 주신 애굽 말로 바로 앞에서 말했어요. 엠 헤테프, 아메니. 평안히.', '', 'tender')]); },
};
function sellTo(S, G, id, lines) {
  const b = BUYERS.find(x => x.id === id); if ((S.q.sold || {})[id]) return false;
  if (b.last && Object.keys(S.q.sold || {}).length < 5) { say([N(id === 'byAmeni' ? 'ameni' : id, '…먼저 온 사람들부터 사게 해 주세요.')]); return; }
  say(lines, () => { (S.q.sold = S.q.sold || {})[id] = 1; G.sfx('coins'); emote(id, 'bow', 2); const k = Object.keys(S.q.sold).length; GG.UI.pop && GG.UI.pop('곡식을 내주었어요', k >= 6 ? '줄이 다 끝났어요' : `기다리는 사람이 ${6 - k}명 남았어요 · 곳간 곡식은 아직 넉넉해요`, 'coin'); G.UI.quest(); G.checkStep(); });
}
// the brothers come (창 42:1–9)
function cinBrothers(S, G, next) {
  const heb = SPOTS.jacobTent, hh = hAt(heb[0], heb[1] + 4), gx = 16, gz = -58, gh = hAt(gx, gz);
  const jx = gx, jz = gz - 1.6;
  cine([
    { hour: 9, fn: () => { S.q.heb2 = 1; S.q.broShow = 1; BRO.forEach((id, i) => place(id, heb[0] - 3 + (i % 5) * 1.5, heb[1] + 5 + Math.floor(i / 5) * 1.6, Math.PI)); place('jacob', heb[0], heb[1] + 2.6, 0); npcSet('jacob', { look: LOOK.jacobMourn }); place('benjamin2', heb[0] + 2.2, heb[1] + 2.4, -0.4); },
      cam: [heb[0] + 4.4, hh + 1.8, heb[1] + 9.6], look: [heb[0], hh + 1.2, heb[1] + 3.4], dur: 7, music: 'j_mourn', t: '때에 야곱이 애굽에 곡식이 있음을 보고 아들들에게 이르되, 「너희는 어찌하여 서로 관망만 하느냐」', ref: '창세기 42:1' },
    { cam: [heb[0] - 1.4, hh + 1.6, heb[1] + 5], look: [heb[0], hh + 1.4, heb[1] + 2.6], dur: 8, n: '야곱', t: '내가 들은즉 저 애굽에 곡식이 있다 하니, 너희는 그리로 가서 거기서 우리를 위하여 사오라. 그리하면 우리가 살고 죽지 아니하리라.', ref: '창세기 42:2', e: 'weary' },
    { cam: [heb[0] + 3.6, hh + 1.4, heb[1] + 1.4], look: [heb[0] + 2.2, hh + 1.5, heb[1] + 2.4], fadeOut:.94,dur: 8, t: '요셉의 형 십인이 애굽에서 곡식을 사려고 내려갔으나, 야곱이 요셉의 아우 베냐민을 그 형들과 함께 보내지 아니하였으니, 이는 그의 말이 재난이 그에게 미칠까 두렵다 함이었더라.', ref: '창세기 42:3–4' },
    { fadeIn:.86,fn: () => { S.q.heb2 = 0; G.teleport(jx, jz, 0); BRO.forEach((id, i) => place(id, gx - 4.5 + (i % 5) * 2.2, gz + 4 + Math.floor(i / 5) * 1.8, Math.PI)); ['byFarmer', 'byWoman', 'buyElder', 'bySidon', 'byEdom', 'byAmeni'].forEach(id => G.npcShow(id, false)); },
      cam: [gx + 8, gh + 2.6, gz + 12], cam2: [gx + 5, gh + 2, gz + 9], look: [gx, gh + 1.2, gz + 2], dur: 7, music: 'j_finale', t: '요셉이 나라의 총리로서 그 땅 모든 백성에게 팔더니, 요셉의 형들이 와서', ref: '창세기 42:6' },
    { fn: () => BRO.forEach((id, i) => { const n = G.npc(id); if (n) { n.act = null; n.emote = { k: 'prostrate', t: -i * 0.15, dur: 12, amb: true }; } }), cam: [jx + 0.8, gh + 2.8, jz - 2.8], look: [gx, gh + 0.3, gz + 5], dur: 9, t: '그 앞에서 땅에 엎드려 절하매', ref: '창세기 42:6' },
    { fn: () => { RT.dreamFx = 'sheaves'; RT.dreamK = 0; }, cam: [DREAM.x + 3.6, hAt(DREAM.x, DREAM.z) + 1.2, DREAM.z + 3.6], cam2: [DREAM.x + 2.8, hAt(DREAM.x, DREAM.z) + 1.6, DREAM.z + 2.8], look: [DREAM.x, hAt(DREAM.x, DREAM.z) + 0.8, DREAM.z], dur: 9, fadeIn: 1,
      each: t => { RT.dreamK = Math.min(1, t / 6); }, t: '요셉이 그들에게 대하여 꾼 꿈을 생각하고', ref: '창세기 42:9' },
    { fn: () => { RT.dreamFx = null; GG.Audio && GG.Audio.sfx('insight', { pitch: 1.0, vol: 0.7 }); cpose(null); BRO.forEach((id, i) => { const n = G.npc(id); if (n) { n.act = null; n.emote = { k: 'prostrate', t: 1.6 + i * 0.05, dur: 9, amb: true }; } }); }, cam: [gx + 1.4, gh + 0.55, gz + 8.5], cam2: [gx + 1.1, gh + 0.6, gz + 7.6], look: [jx, gh + 1.5, jz], dur: 5, fov: 0.6, fadeIn: 0.6,
      t: '곡식 단들이 둘러서서 절하던 그 꿈, 그대로였습니다. 스무 해 남짓이 지나 있었습니다.', ref: '창세기 37:7' }, /* v18.13d match cut: the real brothers bow just as the sheaves did */
    { fn: () => { RT.dreamFx = null; }, cam: [jx - 1.2, gh + 1.7, jz + 1.4], look: [jx, gh + 1.6, jz], dur: 7, fov: 0.55, fadeIn: 0.8, t: '요셉이 보고 형들인줄 아나, 모르는체 하고 엄한 소리로 그들에게 말하여…', ref: '창세기 42:7' },
    { cam: [jx + 1.6, gh + 1.7, jz + 1.2], look: [jx, gh + 1.6, jz], dur: 5, n: '요셉', t: '너희가 어디서 왔느냐?', ref: '창세기 42:7', e: 'cold' },
    { fn: () => { const n = G.npc('judah'); if (n) n.act = 'kneelRest'; }, cam: [gx - 2, gh + 1.2, gz + 1.6], look: [gx - 0.1, gh + 0.9, gz + 4], dur: 6, n: '유다', t: '곡물을 사려고 가나안에서 왔나이다.', ref: '창세기 42:7', e: 'fear' },
    { cam: [jx + 0.8, gh + 1.6, jz + 0.9], look: [jx, gh + 1.6, jz], dur: 7, fov: 0.5, t: '요셉은 그 형들을 아나, 그들은 요셉을 알지 못하더라.', ref: '창세기 42:8' },
    { cam: [gx + 14, gh + 8, gz + 14], cam2: [gx + 20, gh + 16, gz + 20], look: [gx, gh + 1, gz + 2], dur: 10, fadeOut: 2.4,
      t: '스무 해 전 도단의 구덩이에서 울던 소년이, 이제 애굽의 총리가 되어 형들 앞에 서 있었습니다. 그리고 이야기는 이제, 용서와 화해를 향해 나아갑니다.', ref: '창세기 42–45장' },
  ], () => { GG.Game.musicOverride = 'j_finale'; const H = S.hero || { lvl: 1 };
    narr([{ kick: '창세기 42:9', title: '모르는 체하고', t: '요셉은 곧바로 자기를 밝히지 않았습니다. 성경은 「요셉이 보고 형들인 줄 아나, 모르는 체하고 엄한 소리로 그들에게 말하여」라고 전합니다.', ref: '창세기 42:7–9' },
      { kick: '나의 여정', title: `${S.day}일의 기록`, t: `배운 애굽 말 ${Object.keys(S.q.words || {}).length}개 · 지은 곳간 ${['granA', 'granB', 'granC'].filter(k => S.built[k]).length}채 · 곡식을 판 사람 ${Object.keys(S.q.sold || {}).length}명 · 살펴서 알아낸 것 ${Object.keys(S.flags.lore || {}).length}개 · 만들어 본 요리 ${Object.keys(S.flags.dishes || {}).length}가지 · 체력 Lv ${H.lvl}`, ref: '' }], () => {
      S.q.broShow = 0; GG.Game.musicOverride = null; npcSet('jacob', { look: LOOK.jacob }); BRO.forEach(id => { const n = G.npc(id); if (n) { n.act = null; n.emote = null; } }); next(); }); });
}
// ------------------------------------------------------------------ precise targets (the guide light points at the next thing to use)
steps.p_approach.target = { x: 160, z: -141 };
steps.c2_store.target = S => { const sh = S.q.shelf || {}; const sp = specials.find(s => s.id.startsWith('sh_') && !sh[s.id.slice(3)]); return sp ? { x: sp.x, z: sp.z } : 'npc:scribe'; };
steps.c3_keeper.target = S => { const g = S.q.gave || {}; const i = [0, 1, 2, 3].find(k => !g[k]); if (i === undefined) return 'npc:oldP'; return S.water > 0 ? { x: CELL[i][0], z: -4.9 } : 'spot:basin'; };
steps.c3_charge.target = S => { const f = S.q.fed || {}; const i = [0, 1, 2, 3].find(k => !f[k]); if (i === undefined) return 'npc:prisA'; return Gm().P.carry === 'basket' ? { x: CELL[i][0], z: -4.9 } : { x: -33.7, z: 7 }; };
steps.c6_open.target = S => { const o = S.q.opened || {}; const k = ['A', 'B', 'C'].find(q => !o[q]); if (!k) return null; const g = sites.find(s => s.id === 'gran' + k); return { x: g.x, z: g.z + 4 }; };
/* v18.41 (c5_patrol's own target in c_steps.js is used: 호리 → the wagon → 카이 → the overseers; this line used to overwrite it and left no arrow before boarding) */
