/* 보디발의 집과 왕의 옥 · 자유 시간에만 만나는 네 사람.
   진행 중인 부탁은 보통 부탁과 같은 저장칸을 쓴다. 마당을 떠날 때에는
   진행도만 보관해 두고, 다시 자유 시간이 되면 원래의 부탁을 돌려놓는다. */
'use strict';
(function (G) {
const Game = G.Game, EP = G.EP && G.EP.joseph, L = G.Life, UI = G.UI, C = G.Cine;
if (!EP || !EP.quests || !L || !C || EP.quests.yardWing) return;
const S = () => Game.S(), house = s => s.step === 'f_servant' || s.step === 'f_steward', jail = s => s.step === 'f_years';
const data = s => s.flags.courtyard || (s.flags.courtyard = {});
const active = (s, id) => s.side && s.side.act[id], height = p => Game.W().heightAt(p[0], p[1]);
const marked = s => s.flags.courtyard && s.flags.courtyard.yardWing;
const stories = [];
const rack = [-36.1, 66.4], stamp = [-41.2, 58.4], drums = [-21, 51.6], linen = [-41, 63.2];
const water = [-42, 11], slip = [-27.6, 1.6], stones = [-41, 1.1], board = [-20.1, -3.1];

function detail(pt, text, y, zoom, fx) {
  const [x,z] = pt, h = height(pt), portrait = innerWidth < innerHeight;
  let d = zoom || 1.6;
  if (pt === rack && d > 1.9) d = portrait ? 4.5 : 2.2;
  if (pt === drums && portrait) d *= 1.65;
  if (pt === linen && portrait) d *= 1.45;
  if (pt === slip && portrait) d *= 1.42;
  const front = pt === water || pt === stamp;
  const down = front ? .33 : pt === rack ? 1.19 : .94;
  const forward = front ? 1.18 : pt === rack ? .52 : .82;
  const aim = front ? .29 : y;
  // Aim above the row of choices on a narrow screen.
  return { yardInsert:true, cam: [x - d * .08, h + y + d * down, z + d * forward], cam2: [x, h + y + d * down * .95, z + d * forward * .96],
    look: [x, h + aim, z + (front ? .05 : d * .09)], dur: 3.2, fov: .85, t: text, sfx: fx, grade: 'none', keepFrame: true, inside: true };
}
function portrait(q, t, e) {
  const n = Game.npc(q.giver), dx = Game.P.x - n.x, dz = Game.P.z - n.z;
  const a = Math.hypot(dx,dz) < 4 ? Math.atan2(dx,dz) : n.homeFace;
  const at = (r, off, y) => [n.x + r * Math.sin(a + off), n.y + y, n.z + r * Math.cos(a + off)];
  return { cam: at(2.35, .53, 1.58), cam2: at(1.92, .48, 1.54), look: at(0, 0, 1.42),
    n: n.name, t, dur: 3.6, e: e || 'tender', grade: 'none', fov: .81, keepFrame: true };
}
function film(shots, done) {
  const s = S(), k = s.step;
  C.play(shots, () => { if (S() === s && s.step === k && done) done(); }, { cut: true });
}
// A skipped question leaves the object available. Never resolve a choice on behalf of the player.
const style = document.createElement('style');
style.textContent = `
body.yardPick #cineAsk {bottom:calc(24% + env(safe-area-inset-bottom,0px));flex-direction:row;align-items:stretch;justify-content:center;gap:6px;left:9px;right:9px}
body.yardPick #cineAsk button {width:auto;max-width:210px;min-width:0;flex:1;padding:11px 5px;font-size:clamp(13px,3.65vw,16px);word-break:keep-all;text-wrap:balance;line-height:1.42}
@media(min-aspect-ratio: 1/1){ body.yardPick #cineAsk{top:24%;bottom:auto;right:2%;left:auto;width:25%;flex-direction:column}
body.yardPick #cineAsk button{font-size:14px; padding:9px 6px} }`;
document.head.appendChild(style);
addEventListener('keydown', e => {
  if (e.code === 'Digit3' && document.body.classList.contains('yardPick') && document.querySelector('#cineAsk [data-i="2"]')) {
    e.stopPropagation(); C.pick(2);
  }
}, true);
function choose(shots, labels, done) {
  let pick = -1;
  shots[shots.length - 1].ask = labels.map((t, i) => ({ t, fn: () => { pick = i; } }));
  document.body.classList.add('yardPick');
  film(shots, () => { document.body.classList.remove('yardPick'); if (pick >= 0) done(pick); });
}
function next(q, st, shots) {
  if (active(S(), q.id) !== st) return;
  st.part++;
  UI.quest(); Game.save(true);
  const note = () => UI.toast(st.part < q.beats.length ? q.beats[st.part][1] : q.who + '에게 돌아가요');
  if (shots) film(shots, note); else note();
}
function add(q) {
  stories.push(q);
  EP.npcs.push({ id: q.giver, name: q.who, x: q.at[0], z: q.at[1], face: q.face, fixed: true,
    look: Object.assign({}, EP.npcs.find(n => n.id === q.model).look, q.look), noBond: true, talkR: 2.55,
    show: q.when, chat: s => [q.after((s.flags.courtyard || {})[q.id], s)] });
  EP.quests[q.id] = {
    title: q.title, desc: q.desc, when: q.when, giver: q.giver, offer: q.offer,
    obj: q.beats.map((b,i) => ({ t: b[1], ok: (s,g,st) => !!st && st.part > i })),
    loc(s) { const st = active(s,q.id), p = st && q.beats[st.part]; return p ? { x:p[0][0], z:p[0][1] } : 'npc:' + q.giver; },
    start(s, g, st) { st.part = 0; g.save(true); film(q.open(q, s)); },
    prog(s) { const st = active(s,q.id); return q.beats[st.part][3]; },
    done(s) { const st = active(s,q.id); return [q.reply(st, s)]; },
    reward: { xp: q.xp },
    finish(s) { const outcome = data(s)[q.id]; film(q.close(q, outcome, s)); }
  };
}

// 1. A potter signs her first delivery. The actual vessel and painted mark return in the prison yard.
add({
  id: 'yardWing', title: '첫 그릇에 새긴 새', who: '도공 미우', giver: 'yardMiu', model: 'weaver', look: { sash: 0x925340 },
  at: [-34.7, 60], face: 1.8, when: house, xp: 24, hail: '또 금이 갔나… 소리가 이상한데.',
  desc: '우물 옆 미우가 처음으로 혼자 구운 물동이를 내는 날이에요.',
  offer: ['아버지가 옥에 갇힌 뒤로 가마에 불을 못 땠어요. 어제야 겨우 세 개를 구웠는데…',
    '하필 첫 주문이 옥에 보낼 물동이예요. 가서 두드려 봐 줄래요? 금이 없으면 맑은 소리가 길게 나요.'],
  open: q => [detail(rack,'우물 남쪽, 물동이 세 개에 서로 다른 빛깔의 띠가 둘려 있어요.',.41,2.1),
    portrait(q,'아버지는 눈을 감고도 골라내셨는데. 전 자꾸 셋 다 멀쩡한 것 같아요.')],
  beats: [
    [rack, '우물 남쪽에서 물동이 세 개 두드리기', function(q,st) {
      const labels = ['붉은 띠','푸른 띠','흰 띠'], heard = ['탁. 주둥이에 가느다란 금이 보여요.', '딩… 손을 뗀 뒤에도 맑은 울림이 남아요.', '툭. 손바닥에 흙가루가 묻어나요.'];
      function test(line) {
        const all = st.taps === 7;
        choose([detail(rack, line || '세 물동이를 한 번씩 두드려 봐요.',.38,2.05)],
          all ? labels.map(t => t + ' 고르기') : labels.map((t,i) => (st.taps & (1 << i) ? '✓ ' : '') + t + ' 두드리기'), i => {
            if (all && i === 1) return next(q,st,[detail(stamp,'푸른 띠 물동이에 물을 부어도 한 방울도 새지 않아요.',.42,1.5,'pour')]);
            if (all) return test(heard[i] + ' 다른 걸 골라 봐요.');
            st.taps = (st.taps | 0) | (1 << i); ring(i === 1 ? 520 : 188, i === 1 ? .96 : .14);
            test(heard[i] + (st.taps === 7 ? ' 어느 걸 쓸까요?' : ''));
          });
      }
      test(st.taps === 7 ? '맑게 울리던 물동이를 골라요.' : '');
    },'우물 남쪽이에요. 두드린 다음에도 소리가 남는 걸 골라 주세요.'],
    [stamp, '숙소 앞에서 미우의 표식 고르기', function(q,st) {
      choose([detail(stamp,'미우의 붓 옆에 두 그림이 있어요. 제비는 미우의 표식이고, 물결은 아버지의 것이에요.',.45,1.8)],
        ['제비 한 마리만 그리기', '물결 위에 제비 그리기'], i => {
          data(S()).yardWing = i ? 'wave' : 'bird';
          next(q,st,[detail(stamp,i ? '물결 위로 제비가 날아올라요.' : '텅 비어 있던 자리에 제비 한 마리가 날개를 펴요.',.4,1.2,'craft')]);
        });
    }, '숙소 앞에 붓을 두었어요. 제비만 그리면 아버지가 서운해하실까요?']
  ],
  reply: st => marked(S()) === 'wave' ? '두 표식을 나란히 보니 아버지랑 한 가마에서 구운 것 같아요.' : '내 표식만으로도 제법 그럴듯하네요. 미우의 물동이… 어때요?',
  close: (q,m) => [portrait(q,'저기, 이거 비밀인데요. 제비 꼬리 한쪽이 좀 짧아요.'), detail(stamp,'갈라진 두 꼬리 중 왼쪽이 짧아요.',.4,1.15),
    portrait(q,'제가 어릴 때부터 그린 제비는 다 이래요. 아버지라면 알아보실 텐데.', 'happy')],
  after: m => m === 'wave' ? '다음 물동이도 저 물결 위로 날려 보내려고요.' : '다음 주문이 들어왔어요. 제비 그려진 걸로 다섯 개나!'
});

// Two distinct pitches for the workshop and the answering drums, also spelled out in subtitles.
function ring(hz, seconds) {
  if (!G.Audio) return;
  if (!G.Audio.ext) G.Audio.ext = {};
  if (!G.Audio.ext.yardNote) G.Audio.ext.yardNote = (dest,t,p,o) => {
    const ctx = dest.context;
    for (const [ratio,vol] of [[1,.19],[2.38,.044]]) {
      const osc = ctx.createOscillator(), env = ctx.createGain();
      osc.frequency.setValueAtTime(o.hz * ratio, t);
      env.gain.setValueAtTime(vol,t); env.gain.exponentialRampToValueAtTime(.0001,t + o.seconds);
      osc.connect(env); env.connect(dest); osc.start(t); osc.stop(t + o.seconds);
    }
  };
  G.Audio.sfx('yardNote', {hz, seconds, gap: .01});
}

// 2. The call has a fixed rhythm. The player decides which answer the workers keep.
const beat = i => ring(i ? 305 : 134, i ? .27 : .52);
const syllable = ['둥','딱'];
function phrase(pt, notes) {
  return notes.map((v, i) => Object.assign(detail(pt,'',.45,1.36), { dur: i === notes.length - 1 ? .81 : .56,
    fn: () => beat(v), cam: [pt[0] + (v ? .33 : -.33), height(pt) + 1.55, pt[1] + 1.2] }));
}
add({
  id: 'yardBeat', title: '노를 놓은 날', who: '옛 뱃사공 네히', giver: 'yardKemu', model: 'ameni', look: { bottom: 0xb99861 },
  at: [-26, 53.1], face: -1.7, when: house, xp: 26, hail: '둥, 딱, 둥… 거기서 누가 받아야지.',
  desc: '노를 놓고 뜰에서 일하는 네히에게 뱃노래를 배워요.',
  offer: ['이 손이 굽은 뒤론 배에 못 타네. 그런데 물동이 나르는 사람들을 보면 자꾸 장단을 치고 싶어.',
    '내가 먼저 칠 테니 자네가 받아 주겠나? 손이 좀 느려도 괜찮지?'],
  open: q => [portrait(q,'노를 젓는 놈마다 팔 길이가 다른데 어떻게 배가 똑바로 가는 줄 아나?'),
    ...phrase(drums,[0,1,0]), detail(drums,'둥, 딱, 둥. 연못 북쪽에서 북 두 개가 번갈아 울려요.',.47,1.72)],
  beats: [
    [drums, '연못 북쪽에서 장단 받아 치기', function(q,st) {
      const target = [0,1,0];
      function play(i, retry) {
        const lead = target.slice(0,i).map(v=>syllable[v]).join(' · ');
        choose([detail(drums, (retry ? '조금 어긋났어요. ' : '') + '둥 · 딱 · 둥  /  ' + (lead ? lead + ' · ' : '') + ' ?',.45,1.7)],
          ['큰북 · 둥','작은북 · 딱','다시 듣기'], v => {
            if (v === 2) return film(phrase(drums,target), () => play(0));
            beat(v);
            if (v !== target[i]) return play(0,true);
            if (i < 2) return play(i+1);
            next(q,st,[detail(drums,'마지막 울림이 가시기 전에 숙소 쪽에서 빨래 두드리는 소리가 맞장단을 쳐요.',.4,1.8)]);
          });
      }
      play(0);
    },'연못 북쪽 큰북부터. 둥, 딱, 둥.'],
    [linen,'베틀 옆에서 뒷장단 고르기',function(q,st) {
      choose([detail(linen,'손이 느린 이들이 뒤로 밀려요. 모두 같이 들 수 있게 장단 끝을 바꿔 봐요.',.25,1.6)],
        ['둥, 둥… 길게 두 번', '딱, 딱, 둥… 끝을 길게'], i => {
          data(S()).yardBeat = i ? 'quick' : 'slow';
          next(q,st,[...phrase(linen,i ? [1,1,0] : [0,0]),detail(linen,'젖은 천 끝에서 물이 떨어져요. 무거운 천이 양쪽에서 동시에 들려요.',.25,1.7,'splash')]);
        });
    },'베틀 옆에 잠깐 서 보게. 둘이 젖은 베를 드는데 영 손발이 안 맞더군.']
  ],
  reply: () => '저쪽에서 내 장단을 받아 주더군. 여기서도 배를 몰게 될 줄이야.',
  close: (q,m) => [portrait(q,'자네, 아까 내 손이 느려도 좋으냐고 물었지?'), ...phrase(drums,m === 'slow' ? [0,0] : [1,1,0]),
    portrait(q,'내가 제일 느리거든. 다들 나한테 맞춰 주는 거야.', 'happy')],
  after: m => m === 'quick' ? '딱, 딱, 둥! 오늘은 나도 저쪽에서 베를 들었네.' : '둥… 둥… 두 번째 둥에 힘을 주는 거야.'
});

// 3. Independent of the first request. A saved mark changes both the prop and the reunion.
add({
  id: 'yardAnswer', title: '짧은 꼬리', who: '도공 하이', giver: 'yardHai', model: 'prisB', look: { hair: 0x655143, beardCol: 0x655143 },
  at: [-36.9, -1.35], face: 1.25, when: jail, xp: 24, hail: '저 물동이, 이리 좀 돌려 주겠어요?',
  desc: '눈이 어두운 도공이 새로 온 물동이에 그려진 그림을 궁금해해요.',
  offer: ['물을 달라는 게 아니에요. 저 푸른 띠 아래 뭐가 그려져 있나 좀 봐 주세요.',
    '딸아이가 보낸 것 같아서 그래요. 이 눈으론 새인지 벌레인지 통 분간이 안 돼서.'],
  open: (q,s) => [detail(water,marked(s) ? '보디발의 집에서 만져 본 푸른 띠. 물동이 주둥이에 익숙한 붓 자국이 있어요.' : '물 긷는 곳 옆, 푸른 띠가 둘린 새 물동이 하나가 놓여 있어요.',.45,1.38),
    portrait(q,'미우는 새를 참 이상하게 그려요. 그래서 보면 금방 알아요.')],
  beats: [
    [water,'물동이의 제비 꼬리 살펴보기',function(q,st) {
      const wave = marked(S()) === 'wave';
      choose([detail(water,wave ? '물결 위에 제비가 날고 있어요. 양쪽 꼬리 길이가 달라요.' : '제비 한 마리예요. 양쪽 꼬리 길이가 달라요.',.35,1.25),
        detail(water,'제비의 어느 쪽 꼬리가 짧은가?',.4,1.08)],['왼쪽','오른쪽','더 가까이 보기'],i => {
          if (i) return film([detail(water,'붓끝이 왼쪽에서 먼저 멈췄어요. 왼쪽 꼬리가 한참 짧아요.',.39,1.02)]);
          next(q,st,[portrait(q,'왼쪽이요? 미우야… 기어이 혼자 불을 땠구나.', 'happy'),
            portrait(q,wave ? '내 물결까지 넣었단 말이에요? 나는 그 아이 그릇에 내 표식만 찍어 왔는데.' :
              '제비 혼자 날고 있다고요? 잘했구나. 이젠 제 이름으로 그릇을 파는구나.'),
            portrait(q,'빈 동이를 돌려보낼 때 답을 보내고 싶어요. 저쪽에 흙판이 하나 있어요.')]);
        });
    },'새 꼬리를 봐 주세요. 어느 쪽이 짧은지만 알면 돼요.'],
    [slip,'흙판에 하이의 답 새기기',function(q,st) {
      choose([detail(slip,'부드러운 흙 위, 하이가 손끝으로 물결을 그렸다가 지운 흔적이 있어요.',.21,1.54)],
        ['나란히 나는 제비 두 마리', '제비 아래 드넓은 물결'], i => {
          data(S()).yardAnswer = i ? 'river' : 'pair';
          next(q,st,[detail(slip,i ? '손끝으로 길게 강을 그어요. 제비 한 마리가 그 위를 날아요.' : '두 마리 모두 왼쪽 꼬리를 짧게 그려요.',.2,1.24,'craft')]);
        });
    }, '마당 가운데 있는 흙판에 그려 주겠어요? 글은 못 읽어도 그림은 단박에 알아볼 거예요.']
  ],
  reply: () => data(S()).yardAnswer === 'pair' ? '나까지 제비가 됐군요. 꼬리가 짧은 것까지 쏙 닮았네요.' : '이렇게 넓은 강은 처음 그려 봐요. 멀리까지 날아가겠네요.',
  close: q => [detail(slip,'손가락으로 문지른 자리에 자그마한 지문이 남았어요.',.22,1.21),
    portrait(q,'이대로 말려 주세요. 지문은 지우지 말고요.'), portrait(q,'어렸을 때 그 애가 잠들면, 내 손가락을 꼭 쥐고 안 놔 줬거든요.')],
  after: m => m === 'pair' ? '구름만 두 덩이 나란히 떠도 우리 제비 생각이 나는군요.' : '그 애가 물결 그리는 법을 가르쳐 달랄 때 알려 줄걸 그랬어요.'
});

// 4. A three-stone position. Two ways to continue, then a real decision over who keeps the board.
const boardShot = (t,fx) => {
  const [x,z] = board, h = height(board);
  return { yardInsert:true, cam:[x,h+(innerWidth < innerHeight ? 4.05 : 2.98),z+.57], look:[x,h+.12,z+.19], dur:3.5, t, fov:.78, grade:'none', keepFrame:true, inside:true, still:true, sfx:fx };
};
add({
  id: 'yardGame', title: '두고 간 한 수', who: '옥졸 파후', giver: 'yardPahu', model: 'keeper', look: { top: 0x80714d, build: 1.07 },
  at: [-21.8, 2], face: -1.4, when: jail, xp: 27, hail: '저 녀석, 마지막 한 수는 두고 가지.',
  desc: '하루도 빠짐없이 옥졸과 돌을 두던 사람이 어제 옥을 나갔어요.',
  offer: ['서로 말도 안 섞던 사이였지. 한 번은 내가 돌을 놓으니 그자가 돌 하나를 밀어 놓더군.',
    '어제 드디어 나갔어. 저 판만 덩그러니 남기고. 자네가 흰 돌을 잡아 줄 텐가?'],
  open: q => [boardShot('창살 앞 아홉 칸. 흑과 백이 두 점씩 놓여 있어요.'),
    portrait(q,'세 돌이 한 줄이면 이겨. 가로든 세로든, 비스듬히든. 잔돌은 서쪽 꽃밭 옆에 있네.')],
  beats: [
    [stones,'꽃밭 옆에서 흰 돌 고르기',function(q,st) {
      choose([detail(stones,'한쪽은 납작하고 다른 한쪽은 동그란 흰 돌이에요.',.14,1.2)],
        ['납작한 돌 집기','동그란 돌 집기'], i => {
          st.round = i;
          next(q,st,[detail(stones,i ? '매끈한 돌에 조그만 홈이 패어 있어요. 손가락 끝으로도 자기 돌을 알아볼 수 있어요.' : '납작한 돌 뒷면에 여러 겹 닳은 자국이 있어요. 수없이 판 위를 오간 돌이에요.',.12,1.1,'gather')]);
        });
    },'서쪽 꽃밭 옆에 흰 돌이 있어. 한 점이면 충분하네.'],
    [board,'창살 앞 놀이판에 세 번째 흰 돌 놓기',function(q,st) {
      function play(hint) {
        choose([boardShot(hint || '흰 돌이 이길 수 있는 빈칸은 어디일까요?')],['왼쪽 아래','가운데 아래','오른쪽 아래'], i => {
          if (i !== 2) return play(i ? '그 칸에는 흰 돌 두 점만 모여요. 비스듬한 줄도 세어 봐요.' : '왼쪽 줄에 검은 돌이 끼어 있어요. 한 수 물려요.');
          st.placed = true;
          next(q,st,[boardShot('왼쪽 위에서 오른쪽 아래까지 흰 돌 세 점이 나란히 이어졌어요.','click'),
            portrait(q,'또 졌군! 아, 자네가 두니까 이제 보이네. 어제 그자도 이길 수 있었어.'),
            portrait(q,'다 끝난 판에 내가 혼자 앉아 있을까 봐… 일부러 한 수를 남겨 둔 거야.')]);
        });
      }
      play();
    },'흰 돌을 따라 비스듬히 내려가 보게.'],
    [board,'다음 사람을 위해 놀이판 정리하기',function(q,st) {
      choose([boardShot('교대 시간이 다가와요. 돌을 어떻게 둘까요?')],['첫 수만 놓아두기','그가 떠난 아침처럼 돌려놓기'], i => {
        data(S()).yardGame = i ? 'memory' : 'invite';
        next(q,st,[boardShot(i ? '돌 네 점이 어제 아침의 자리를 되찾았어요.' : '판 한가운데 작은 흰 돌 한 점. 누구든 두 번째 수를 둘 수 있어요.','gather')]);
      });
    },'자넨 저 판을 어쩌면 좋겠나?']
  ],
  reply: () => data(S()).yardGame === 'memory' ? '내일도 여기 앉아 저 한 수를 궁리해 봐야지.' : '허, 벌써 한 수 두고 갔나? 그럼 이번엔 내 차례겠군.',
  close: (q,m) => [portrait(q,'그러고 보니 이름도 한 번 안 물어봤네.'),
    boardShot(m === 'invite' ? '잠시 뒤 누군가 흰 돌 옆에 검은 돌 하나를 얹어요.' : '희미한 손자국이 남은 판. 이번엔 옥졸이 한 수를 남겨 둬요.'),
    portrait(q,'나는 파후야. 내일 또 보세.','happy')],
  after: m => m === 'invite' ? '교대하러 온 친구가 벌써 세 판이나 졌어. 내 이름부터 묻더군.' : '다시 생각해도 참 좋은 수야. 한 수를 남기고 가다니.'
});

// Fixed sets, built lazily. The game keeps the painted answer and the last position on the board.
const dark = 0x423128, bone = 0xf4dfa5, blue = 0x265987, clay = 0xb46943, wood = 0x80502a;
function swallow(g, x, y, z, flat) {
  const line = (u, v, len, angle) => g.box(.024,flat ? .014 : len, flat ? len : .016,
    {at:[x+u, y+(flat ? 0 : v), z-(flat ? v : 0)], rz:flat ? 0 : angle, ry:flat ? -angle : 0, c:dark});
  g.sph(.028,7,5,{at:[x,y+(flat?0:.069),z-(flat?.069:0)],s:flat?[.86,.42,1]:[.86,1,.42],c:dark});
  line(0,.018,.11,.1);
  for (const side of [-1,1]) {
    line(.054*side,.048,.132,-side*.97); line(.132*side,.071,.081,side*1.28);
    line(.057*side,.028,.104,-side*1.09);
  }
  line(-.018,-.061,.063,-.56); line(.033,-.077,.11,.52);
}
function jug(g, x, band, m) {
  g.lathe([[.16,0],[.29,.23],[.3,.48],[.23,.63],[.125,.69],[.145,.75],[.115,.75],[.11,.69],[.22,.6],[.13,.35],[0,.33]],18,{at:[x,0,0],c:clay,j:.02});
  g.lathe([[.302,.21],[.301,.51]],18,{at:[x,0,0],c:bone});
  for(const y of [.22,.5]) g.lathe([[.309,y-.022],[.309,y+.022]],18,{at:[x,0,0],c:band});
  if(m) {
    swallow(g,x,.402,.308,false);
    if(m === 'wave') for(let k=-2;k<3;k++) g.box(.064,.014,.016,{at:[x+k*.054,.264,.31],rz:k%2?.38:-.38,c:blue});
  }
}
function drum(g, x, h, r) {
  const at = [x,0,0];
  g.lathe([[r*.75,0],[r*.56,h*.38],[r,h*.78],[r,h]],14,{at,c:wood});
  g.cyl(r*1.03,r*1.03,.055,14,{at:[x,h,0],c:bone});
  for(let k=0;k<12;k++) {
    const a = Math.PI*k/6;
    g.cyl(.013,.013,h*.32,5,{at:[x+r*Math.cos(a),h*.87,r*Math.sin(a)],c:k%2?bone:blue});
  }
}
function gameboard(g, state, round) {
  g.box(1.3,.115,1.3,{at:[0,.063,0],c:wood});
  g.box(1.2,.02,1.2,{at:[0,.126,0],c:0xd8a963});
  for (const d of [-.2,.2]) {
    g.box(.014,.01,1.19,{at:[d,.14,0],c:dark}); g.box(1.19,.01,.014,{at:[0,.14,d],c:dark});
  }
  const pieces = state === 'invite' ? [4,5] : state === 'first' ? [4] :
    state === 'won' ? [0,1,4,3,8] : [0,1,4,3];
  pieces.forEach((v,i) => g.sph(.133,10,6,{at:[(v%3-1)*.4,.195,(Math.floor(v/3)-1)*.4],s:[1,round && i===4?.82:.45,1],c:i%2?dark:0xfff2cf}));
}
// Only the detail shots are first-person inserts. Joseph can reach a prop
// from any side, including between the prop and its camera.
const skinned = EP.skinned;
EP.skinned = function(list) {
  if (skinned) skinned.apply(this,arguments);
  if (C.on && C.shots[C.i] && C.shots[C.i].yardInsert) {
    const i = list.indexOf(Game.P.sk);
    if (i >= 0) list.splice(i,1);
  }
};
const models = new Map(), transforms = new Map(), dyn = EP.dyn;
EP.dyn = function(list,s) {
  if (dyn) dyn.apply(this, arguments);
  if (!s || Game.mode !== 'play' || !(house(s) || jail(s))) return;
  const f = s.flags.courtyard || {};
  function place(pt,key,draw) {
    if (Math.hypot(Game.P.x-pt[0],Game.P.z-pt[1]) > 40) return;
    if (!models.has(key)) { const g = new G.GB(216); draw(g); models.set(key,G.R.mesh(g)); }
    if (!transforms.has(pt)) transforms.set(pt,G.m4());
    const m = transforms.get(pt);
    G.m4trs(m,pt[0],height(pt)+.052,pt[1],0,0,0,1,1,1);
    list.push({mesh:models.get(key),m,outline:true});
  }
  if (house(s)) {
    const picked = f.yardWing || (active(s,'yardWing') || {}).part;
    place(rack,picked?'spare':'rack',g => {
      jug(g,-.73,0x862f22); if(!picked) jug(g,0,blue); jug(g,.73,0xf2e4d0);
    });
    if (picked) place(stamp,'jar'+(f.yardWing || ''),g=>jug(g,0,blue,f.yardWing));
    place(drums,'drums',g => { drum(g,-.33,.68,.31); drum(g,.34,.47,.225); });
    place(linen,'linen',g => {
      for(let i=0;i<4;i++) {
        g.box(1.12,.092,.72,{at:[0,.065+i*.087,0],ry:.035*i,c:i%2?0xf0dfb8:0xbbb899});
        g.box(.07,.091,.73,{at:[-.29,.065+i*.087,0],ry:.035*i,c:blue});
      }
    });
  } else {
    const m = marked(s) || 'bird', a = active(s,'yardGame'), end = s.side && s.side.done.yardGame !== undefined;
    const b = f.yardGame === 'invite' ? (end ? 'invite' : 'first') : !f.yardGame && a && a.placed ? 'won' : 'start';
    place(water,'jar'+m,g=>jug(g,0,blue,m));
    place(slip,'slip'+f.yardAnswer,g => {
      g.box(.94,.13,.59,{at:[0,.093,0],c:0xce875a});
      if(f.yardAnswer) swallow(g,.015,.166,0,true);
      if(f.yardAnswer === 'pair') swallow(g,-.28,.166,0,true);
      if(f.yardAnswer === 'river') for(let k=-4;k<5;k++) g.box(.083,.013,.015,{at:[k*.072,.17,.167],ry:k%2?.45:-.45,c:dark});
    });
    place(stones,'stones',g => {
      for(let i=0;i<5;i++) g.sph(.138,10,6,{at:[(i%3-1)*.29,.057,Math.floor(i/3)*.3],s:[1,i?.46:.92,1],c:i<2?bone:dark});
    });
    place(board,'board'+b+!!(a&&a.round),g=>gameboard(g,b,a&&a.round));
  }
};

Game.CTX.push(function(s) {
  if (!s || s.ep !== 'joseph' || !(house(s) || jail(s)) || Game.cineOn || UI.busy() || Game.P.ride || Game.P.act) return null;
  for (const q of stories) {
    const st = active(s,q.id), b = st && q.beats[st.part];
    if (!b || !q.when(s)) continue;
    const [x,z] = b[0], d = Math.hypot(x-Game.P.x,z-Game.P.z);
    if (d < 2.25) return [{ x,z,y:.85,d:d-.75,reach:1.55,story:true,key:q.id+st.part,label:b[1],
      use() { if (S() === s && q.when(s) && active(s,q.id) === st && b === q.beats[st.part] && !Game.cineOn && !UI.busy()) b[2](q,st); } }];
  }
  return null;
});

let prev, step, cooldown = 0;
const hailed = new Set();
const update = EP.update;
EP.update = function(dt) {
  const ret = update && update.apply(this,arguments), s = S();
  if (!s || Game.mode !== 'play' || s.ep !== 'joseph') return ret;
  if (s !== prev || step !== s.step) {
    document.body.classList.remove('yardPick');
    if (s !== prev) hailed.clear();
    prev = s; step = s.step; cooldown = 2;
    let changed = false;
    for (const q of stories) {
      const st = active(s,q.id), pending = s.flags.courtyard && s.flags.courtyard.pending;
      if (!q.when(s)) {
        if (s.wp && s.wp.q === q.id) { s.wp = null; changed = true; }
        if (!st) continue;
        const f = data(s);
        (f.pending || (f.pending = {}))[q.id] = st;
        delete s.side.act[q.id];
        if (s.side.track === q.id) { s.side.track = null; s.side.goal = 'main'; }
        changed = true;
      } else if (pending && pending[q.id] && !st && s.side.done[q.id] === undefined) {
        s.side.act[q.id] = pending[q.id]; delete pending[q.id]; changed = true;
      }
    }
    if (changed) UI.quest();
  }
  if (!(house(s)||jail(s)) || Game.cineOn || UI.busy() || (cooldown -= dt) > 0) return ret;
  cooldown = .65;
  for (const q of stories) {
    if (!q.when(s) || hailed.has(q.id) || !L.avail(s,q.id)) continue;
    const n = Game.npc(q.giver);
    if (n && n.vis && Math.hypot(n.x-Game.P.x,n.z-Game.P.z)<6.3) {
      hailed.add(q.id); cooldown = 9; L.bubble(q.giver,q.hail,3.5); break;
    }
  }
  return ret;
};
})(window.G);
