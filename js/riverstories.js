/* 나일 강둑의 세 부탁. 풍년 순찰부터, 지도와 대화, 집중 길안내는 원래 부탁을 따라간다.
   진행은 side.act에만, 마지막 장면의 결과는 끝까지 보거나 건너뛴 뒤에만 기록한다. */
'use strict';
(function (G) {
const { Game, Cine, Life, UI } = G, ep = G.EP.joseph;
if (!ep || !Cine || !Life) return;
const { sin, cos, PI, hypot } = Math, S = () => Game.S(), P = () => Game.P;
const ground = (x,z) => Game.W().heightAt(x,z);
const active = (s,id) => s.side && s.side.act[id];
const done = (s,id) => s.side && s.side.done[id] !== undefined;
const home = s => {
  if (!s || Game.mode !== 'play' || Game.EP() !== ep || P().x > 1000) return false;
  const order = Game.stepOrder();
  if (order.indexOf(s.step) < order.indexOf('c5_patrol')) return false;
  return !Game.inCave() && !G.Byblos?.inBy() && !G.Caphtor?.inKf() && !G.Lands?.list.some(l => l.on());
};
const snd = (k,o) => G.Audio && G.Audio.sfx(k,o);
const npc = (id,name,x,z,face,base,colors,extra) => {
  const look = Object.assign({}, ep.npcs.find(n => n.id === base)?.look, colors, {vary:false});
  ep.npcs.push({id,name,x,z,face,look,show:home,noBond:true,fixed:true,...extra});
};
const boat = 'river_sail', bird = 'river_basket', reed = 'river_pipes';
const kid = '뱃사공의 손녀', keeper = '거위 치는 소녀', shepherd = '늙은 목자', boy = '어린 목자';
const sail = v => v === 1 ? '붉은' : '푸른';
const red = 0xbb513a, blue = 0x298395, straw = 0xe8b964, cord = 0x805330, linen = 0xf4e4ba;
const low = [-117,25], high = [-112.6,25], basket = [-68,83.8], hatch = [-68.35,85.85];
const notes = [low,high,low];
const sites = {
  [boat]: {
    giver:'rvGrandchild',title:'한 뼘짜리 나룻배',
    desc:'북쪽 나루에서 동쪽 강둑을 따라 남쪽으로 가면, 아이가 작은 돛 두 장을 말리고 있어요.',
    offer:['할아버지랑 전 강을 사이에 두고 살아요. 저기 건너편 말뚝 보이세요?',
      '제가 붉은 돛을 띄우면 제가 놀러 가고, 푸른 돛을 띄우면 할아버지가 오세요.',
      '오늘은 어느 쪽이 좋을까요? 저기 널어 둔 돛을 한 장만 골라 주세요.'],
    chat:s => !done(s,boat) ? '전 노도 저을 줄 알아요. 아버지랑 같이 탈 때만요.' :
      s.flags.riverSail === 1 ? '할아버지 댁에 가서 노 젓는 법을 또 배웠어요. 벌써 열 번은 배웠는데요!' :
        '할아버지가 오셔서 제 배를 한 척 더 만드셨어요. 이젠 저도 답장을 보낼 수 있어요.',
    goal:q => q.k ? '아이 곁 물가에서 '+sail(q.color)+' 돛단배 띄우기' : '빨랫줄에서 붉은 돛이나 푸른 돛 고르기',
    at:q => q.k ? [-89.5,-37.1] : [-83.5,-37],
    memory:'나룻배보다 먼저 강을 건너는, 손녀의 작은 기별을 보냈다.'
  },
  [bird]: {
    giver:'rvKeeper',title:'한 마리가 더 있어요',
    desc:'남쪽 나루에서 북쪽으로 조금만 올라가면, 밭과 강 사이에서 거위가 목청껏 울어요.',
    offer:['저 녀석 좀 보세요. 새끼를 다 세어서 데려왔는데도 자꾸 짐을 쪼아 대요.',
      '하나, 둘, 셋… 다 맞는데. 제가 뭘 빠뜨렸을까요?',
      '저 바구니 둘레에 난 발자국을 좀 살펴봐 주시겠어요?'],
    chat:s => done(s,bird) ? '어미까지 다섯이에요. 아, 저까지 치면 여섯이네요! 어딜 가나 다 같이 다니는데.' :
      '거위는요, 졸졸 따라다니다가도 길이 틀리면 대뜸 앞을 막아선답니다.',
    goal:q => q.k ? '작은 발자국을 따라 엎어진 광주리 들어 보기' : '거위 곁에 찍힌 작은 발자국 살피기',
    at:q => q.k ? basket : [-68.5,86.75],
    memory:'셈에 없던 막내를 찾아 어미 거위 곁에 놓아 주었다.'
  },
  [reed]: {
    giver:'rvOld',title:'한 소절 더',
    desc:'서쪽 마을에서 남쪽 마을로 가는 길, 강 서쪽 들판의 목자가 갈대 피리를 매달아 두었어요.',
    offer:['손자 녀석이 오늘 처음 혼자 양을 몰고 나갔어요. 아침부터 어찌나 어른 행세를 하던지.',
      '해 질 때가 아니어도, 둘이 정한 가락을 불면 잘 있다고 대답하기로 했지.',
      '내가 불면 또 걱정하냐고 흉을 볼 테니… 긴 피리, 짧은 피리, 긴 피리. 대신 한번 불어 주겠어요?'],
    chat:s => done(s,reed) ? '오늘도 마지막 한 소절은 내 차지요. 그 녀석이 남겨 주는 거라오.' :
      '저 녀석이 태어난 날 깎은 피리예요. 입에 댄 자리만 반들반들해졌어요.',
    goal:q => ['긴 피리로 낮게 부르기','짧은 피리로 높게 잇기','긴 피리로 한 번 더 낮게 부르기'][q.k],
    at:q => notes[q.k],
    memory:'목자와 손자가 서로의 안부를 묻는 세 음을 배웠다.'
  }
};
for (const id in sites) {
  const a = sites[id];
  ep.quests[id] = {
    giver:a.giver, title:a.title, desc:a.desc, when:home, offer:a.offer,
    start(s,game,q) { q.k = 0; game.save(true); },
    prog:s => a.goal(active(s,id)), loc:s => {
      const q = active(s,id);
      if (!q) return null;
      const [x,z] = a.at(q);
      return {x,z};
    },
    // Each errand ends on location. Talking to its giver midway only repeats the next step.
    obj:[{t:s => a.goal(active(s,id) || {k:0}), ok:() => false}],
    done:[], reward:{xp:12},
    finish() { if (G.Eco?.remember) G.Eco.remember('river:'+id,a.memory); }
  };
}
const lines = id => ({chat:s => [sites[id].chat(s)]});
npc('rvGrandchild',kid,-89.25,-38.45,0.2,'bcTirza',{top:0xc28246,trim:blue},{scale:0.69,...lines(boat)});
npc('rvFerry','강 건너 할아버지',-116.35,-40.2,1.45,'bcHelmon',{top:0xc9b181,trim:blue},
  {chat:s => [done(s,boat) ? '강물에 대고 대답하면 소리가 묻혀 버려서, 이젠 우리 둘 다 돛을 쓴답니다.' :
    '손녀가 만든 배는 작아도 용케 여기까지 온답니다. 저 건너편에 사는 아이예요.']});
npc('rvKeeper',keeper,-66.9,88.45,-2.55,'dinah',{top:0xc89154,wrap:0xdcc89c},lines(bird));
npc('rvOld',shepherd,-115,29.25,PI,'bcHelmon',{top:0x987448,trim:0x665543},lines(reed));
npc('rvYoung',boy,-105,19,-0.94,'bcYoa',{top:0x557b87,trim:linen},
  {scale:0.73,chat:s => [done(s,reed) ? '아까 피리를 분 건 할아버지가 아니죠? 할아버지는 끝에 꼭 한 소절을 더 붙이시거든요.' :
    '양 몰고 오는 길엔 할아버지랑 피리로 얘기해요. 바람이 잘 불면 멀리서도 들려요.']});
function animal(id,kind,x,z,face,scale,show=home) {
  ep.npcs.push({id,name:kind === 'goose' ? '강가의 거위' : '들판의 양',animal:kind,pattern:'plain',
    x,z,face,scale,show,noTalk:true,noTag:true,fixed:true,fixedFace:true});
}
animal('rvEwe','sheep',-103.7,19.3,1.3,0.94);
animal('rvLamb','sheep',-103.65,20.3,2.3,0.64);
animal('rvMother','goose',-68.45,86.75,PI,1);
animal('rvSmall1','goose',-69.36,87.34,2.4,0.47);
animal('rvSmall2','goose',-69.45,86.39,1.9,0.49);
animal('rvSmall3','goose',-68.6,87.92,2.8,0.45);
animal('rvLittle','goose',...basket,0,0.41,s => home(s) && (done(s,bird) || inScene(bird) && lift() > 0.16));

// Only the current shot animates props and sounds. No timers outlive a skip, pause or load.
function inScene(id) { return Cine.on && Cine.shots[Cine.i]?.bank === id; }
function lift() {
  if (!inScene(bird)) return 0;
  return Cine.shots[Cine.i].raised ? 1 : Cine.shots[Cine.i].lifting ? G.clamp((Cine.t-0.28)/1.3,0,1) : 0;
}
function shot(cam,look,dur,opts) {
  return {cam,look,dur,keepFrame:true,cut:true,grade:'none',...opts};
}
function close(x,z,y,a,d,opts) {
  const h = ground(x,z) + y;
  return shot([x+sin(a)*d,h+0.39,z+cos(a)*d],[x,h,z],4.5,
    {cam2:[x+sin(a+0.11)*d*0.93,h+0.29,z+cos(a+0.11)*d*0.93],fov:0.75,...opts});
}
function play(s,id,q,shots,last,clean) {
  for (const sh of shots) sh.bank = id;
  Cine.play(shots,() => {
    if (S() !== s || active(s,id) !== q) return;
    if (clean) clean();
    if (last) Life.complete(id);
    else { q.k++; UI.quest(); Game.save(true); }
  },{blendIn:0});
}
function watch(id,act) {
  const n = Game.npc(id);
  if (!n) return;
  n.act = act;
  if (id === 'rvGrandchild') n._chatFace = act ? -1.12 : undefined;
}
const water = () => Game.W().water.level;
const sailPos = t => {
  const u = Math.min(1,t/5.2);
  return [-93.8-13.8*u,water()+0.01+sin(t*3.8)*0.022,-37.3-1.68*u+0.25*sin(u*PI)];
};
function launch(s,q) {
  const v = q.color, y = ground(-115.52,-39.23);
  play(s,boat,q,[
    close(-89.25,-38.45,0.88,-0.21,2.78,{n:kid,t:v === 1 ? '붉은 돛이네요. 그럼 오늘은 제가 노를 저을 차례예요!' : '푸른 돛이네요. 할아버지가 오시면 제 키부터 재실 거예요.'}),
    shot(t=>{ const [x,h,z] = sailPos(t); return [x-2.64,h+1.3,z+3.28]; },
      t=>{ const [x,h,z] = sailPos(t); return [x-0.06,h+0.43,z]; },5.2,
      {crossing:true,sfx:'splash',fov:0.72,t:'아이 손을 떠난 배가 물살에 한 번 기우뚱하더니, 곧장 강을 가로질렀습니다.'}),
    shot([-110.6,y+1.35,-39.2],[-115.8,y+1.35,-39.7],4.6,
      {answer:true,cam2:[-111.05,y+1.43,-38.55],sfx:'cloth',t:'건너편 말뚝에도 '+sail(v)+' 천이 올라갔습니다.',each:() => watch('rvFerry','wave')}),
    close(-89.25,-38.45,0.87,-1.08,2.54,{n:kid,t:v === 1 ? '보셨죠? 저렇게 손을 흔드시면, 어서 오라는 뜻이에요!' :
      '저기요! 벌써 오시려나 봐요. 저, 까치발 든 거 말씀하시면 안 돼요.',fadeOut:0.55,each:() => watch('rvGrandchild','wave')})
  ],true,() => { s.flags.riverSail = v; watch('rvGrandchild',null); watch('rvFerry',null); });
}
function tracks(s,q) {
  const y = ground(-68.2,85.1);
  play(s,bird,q,[
    shot([-66.55,y+1.65,86.25],[-68.3,y+0.07,85.62],3.9,
      {cam2:[-66.94,y+1.22,84.9],look2:[-68,y+0.27,83.9],sfx:'honk',t:'어미 발자국 안에 아주 작은 발자국이 겹쳐 있었습니다.'}),
    close(...basket,0.28,-0.7,3.25,{sfx:'chirp',t:'엎어진 광주리 안에서 가느다란 소리가 났습니다.',dur:3.8,fadeOut:0.35})
  ],false);
}
function rescue(s,q) {
  const y = ground(...basket);
  // Leave the gosling a clear lane. Joseph kneels by the near edge between shots.
  const p = P();
  const pose = {k:'squat',t:0,dur:0};
  let moved = false;
  play(s,bird,q,[
    close(...basket,0.48,1.18,3.75,{lifting:true,
      fn:() => Game.teleport(-68.76,83.99,1.79),
      each(t) { pose.t = t; p.emote = pose; },sfx:'rustle',dur:2.55}),
    shot([-65.86,y+0.78,85.15],() => {
      const n = Game.npc('rvLittle');
      return [n.x,y+0.21,n.z+0.08];
    },3.6,{raised:true,cam2:[-66.12,y+0.69,86.48],sfx:'chirp',fov:0.68,
       each() { if (!moved) { moved = true; p.emote = null; Game.npcWalk('rvLittle',...hatch,null,1.22); } }}),
    close(-68.71,86.68,0.68,0.35,5.72,{raised:true,n:keeper,sfx:'honk',t:'어머, 넷! 어제까진 분명히 셋이었는데… 밤새 막내가 태어났구나!'}),
    close(-66.9,88.45,1.38,-2.45,2.9,{raised:true,n:keeper,t:'미안해, 어미야. 넌 몇 번을 다시 세어 봤겠니.',fadeOut:0.55})
  ],true,() => {
    if (p.emote === pose) p.emote = null;
    Game.npcTo('rvLittle',...hatch,0);
  });
}
function melody(actor,pitches) {
  let played = -1;
  return t => {
    watch(actor,'flute');
    const i = Math.floor((t-0.34)/0.48);
    if (i < 0 || i <= played || i >= pitches.length) return;
    played = i;
    snd('ney',{note:pitches[i],dur:i === pitches.length-1 ? 0.7 : 0.41});
  };
}
function call(s,q,pos) {
  const tall = pos === low;
  snd('ney',{note:tall ? 62 : 69,dur:0.74});
  if (pos !== notes[q.k]) { UI.toast('목자가 고개를 저어요 · '+sites[reed].goal(q)); return; }
  if (q.k < 2) {
    q.k++; UI.toast(q.k === 1 ? '낮게 한 번… 이제 짧은 피리예요.' : '낮게, 높게… 다시 긴 피리예요.');
    UI.quest(); Game.save(true); return;
  }
  play(s,reed,q,[
    close(-115,29.25,1.39,-2.65,2.8,{n:shepherd,t:'쉿. 저기, 저 야자나무 너머에서…'}),
    close(-105,19,0.95,-0.42,3.75,{each:melody('rvYoung',[62,69,62,65,64,62]),dur:4.2,t:'낮게, 높게, 다시 낮게. 잠시 뒤에 세 음이 더 따라왔습니다.'}),
    close(-115,29.25,1.36,-2.76,2.68,{n:shepherd,t:'하하! 저건 어릴 적부터 잠자기 전에 부르던 가락이에요. 내가 마저 불러 줘야 잠이 들었지.',each:() => watch('rvYoung',null)}),
    close(-115,29.25,1.21,2.19,3.38,{each:melody('rvOld',[65,64,62,60,62]),t:'목자는 한 소절을 더 불었습니다. 멀리서 아이가 손을 흔들었습니다.',fadeOut:0.6})
  ],true,() => { watch('rvOld',null); watch('rvYoung',null); });
}
Game.CTX.push(function river(s) {
  const p = P();
  if (!s?.side || p.x > -60 || p.x < -124 || Game.cineOn || UI.busy() || p.act || p.swim ||
      p.ride || p.atk || Game.mainBusy() || !home(s)) return null;
  const out = [];
  for (const id in sites) {
    const q = active(s,id);
    if (!q) continue;
    const k = q.k;
    function near([x,z],label,run,r=2.4) {
      const d = hypot(p.x-x,p.z-z);
      if (d > r) return;
      const hands = !!(p.carry || G.Phys?.held);
      out.push({key:'bank:'+id+':'+k+':'+x,d:d-2.9,x,z,y:0.88,noMagnet:true,
        label:hands ? '든 것을 먼저 내려놓아요' : label,disabled:hands,
        use() {
          if (Game.cineOn || UI.busy() || S() !== s || active(s,id) !== q || q.k !== k || hands) return;
          p.face = Math.atan2(x-p.x,z-p.z); p.vx = p.vz = 0;
          if (p.emote && G.Acts) G.Acts.stop();
          run(s,q);
        }});
    }
    if (id === boat && !k) {
      for (const v of [1,2]) near([v === 1 ? -85.3 : -81.7,-37],v === 1 ? '붉은 돛 · 놀러 가기' : '푸른 돛 · 초대하기',() => {
        q.color = v; q.k++; snd('cloth'); UI.toast(sail(v)+' 돛을 골랐어요 · 강둑의 아이 곁으로 가요'); UI.quest(); Game.save(true);
      });
    } else if (id === boat) near(sites[id].at(q),'작은 나룻배 띄우기',launch);
    else if (id === bird) near(sites[id].at(q),k ? '광주리 들어 보기' : '발자국 살피기',k ? rescue : tracks);
    else for (const pos of [low,high]) near(pos,pos === low ? '긴 피리 불기' : '짧은 피리 불기',() => call(s,q,pos),1.95);
  }
  return out.length ? out : null;
});

// Near the bank only. The hull floats on the current Nile level, including during the famine.
const models = new Map(), matrix = [];
function poles(g) {
  for (const x of [-2.59,2.59]) g.cyl(0.042,0.061,2.24,7,{at:[x,0.91,0],c:cord});
  g.cyl(0.018,0.018,5.2,5,{at:[0,1.82,0],rz:PI/2,c:straw});
}
function cloth(g,c) {
  g.box(1.17,1.04,0.052,{at:[0,0,0],c});
  for (const s of [-1,1]) {
    g.box(1.17,0.045,0.063,{at:[0,s*0.42,0],c:linen});
    g.box(0.049,0.17,0.085,{at:[s*0.46,0.49,0],c:cord});
  }
  for(let i=-2;i<=2;i++) g.box(0.131,0.131,0.066,{at:[i*0.229,0,0],rz:PI/4,c:linen});
}
function skiff(g,c) {
  for (let i=-3;i<=3;i++) {
    const d = Math.abs(i)/3;
    g.sph(1,9,5,{at:[0,0.025+d*d*0.161,i*0.167],s:[0.24-d*d*0.147,0.119,0.21],c:straw});
    if (i) g.cyl(0.009,0.009,0.467-d*d*0.28,5,{at:[0,0.14+d*d*0.16,i*0.167],rz:PI/2,c:cord});
  }
  g.cyl(0.014,0.024,0.94,7,{at:[0,0.54,0],c:cord});
  g.cyl(0.014,0.014,0.95,6,{at:[0,0.897,0],rz:PI/2,c:cord});
  const m = G.m4trs(G.m4(),0,0.61,0.06,0,0,0,0.7,0.54,0.85);
  g.box(1.17,1.04,0.06,{m,c});
  for(const s of [-1,1]) g.box(1.17,0.057,0.08,{m,at:[0,s*0.41,0],c:linen});
  for(let i=-1;i<=1;i++) g.box(0.208,0.26,0.095,{m,at:[i*0.36,0,0],rz:PI/4,c:linen});
}
function cover(g) {
  g.lathe([[0.535,0],[0.565,0.047],[0.52,0.1],[0.398,0.54],[0.332,0.62],[0,0.62]],14,{c:0xad7040});
  for (let i=0;i<6;i++) {
    const r = 0.529-i*0.0265, y = 0.08+i*0.093;
    g.lathe([[r+0.004,y],[r+0.014,y+0.022],[r,y+0.035]],14,{c:i===4?red:straw});
  }
  for(let j=0;j<14;j++) {
    const a=j*PI/7;
    g.box(0.026,0.58,0.026,{at:[0.46*sin(a),0.315,0.46*cos(a)],ry:a,rx:-0.28,c:straw});
  }
}
function feet(g) {
  for(let i=0;i<8;i++) {
    const x=i%2 ? -0.07 : 0.07, z=0.69-i*0.21;
    for(let j=-1;j<=1;j++) g.sph(1,6,3,{at:[x+j*0.032,0.026,z],s:[0.027,0.012,0.073],ry:-j*0.49,c:cord});
  }
}
function stand(g,c) {
  for(const s of [-1,1]) g.cyl(0.03,0.047,1.9,6,{at:[s*0.52,0.82,0],c:cord});
  g.cyl(0.044,0.044,1.25,6,{at:[0,1.65,0],rz:PI/2,c:cord});
  for(let i=-3;i<=3;i++) {
    const h = (c === blue ? 0.99 : 0.57)-i*0.037, x=i*0.112;
    g.cyl(0.012,0.012,0.18,5,{at:[x,1.57,0],c:cord});
    g.lathe([[0.051,-h],[0.051,0],[0.043,0.007],[0.038,0],[0.038,-0.087],[0,-0.09]],8,
      {at:[x,1.5,0],c:(x,y) => y > -0.1 ? 0x654520 : straw});
    for(const v of [0.105,h-0.097]) g.cyl(0.055,0.055,0.064,8,{at:[x,1.5-v,0],c});
  }
}
const dyn = ep.dyn;
ep.dyn = function (list,s,game,t) {
  if (dyn) dyn.apply(this,arguments);
  if (!home(s)) return;
  let m = 0;
  const put = (fn,x,z,c,y=ground(x,z),ry=0,rz=0,size=1) => {
    const key = fn.name+c;
    if (!models.has(key)) {
      const g = new G.GB(9809);
      fn(g,c); models.set(key,G.R.mesh(g));
    }
    const mat = matrix[m] || (matrix[m] = G.m4()); m++;
    G.m4trs(mat,x,y,z,ry,0,rz,size,size,size);
    list.push({m:mat,mesh:models.get(key),outline:true});
  };
  const near = (x,z) => hypot(P().x-x,P().z-z) < 54;
  if (near(-96,-38)) {
    const q = active(s,boat), v = q?.color || s.flags.riverSail, c = v === 1 ? red : blue;
    const h = ground(-83.5,-37), scene = inScene(boat) && Cine.shots[Cine.i];
    put(poles,-83.5,-37,0,h);
    if (v !== 1) put(cloth,-85.3,-37,red,h+1.32);
    if (v !== 2) put(cloth,-81.7,-37,blue,h+1.32);
    const a = -115.52, z = -39.23, y = ground(a,z);
    put(post,a,z,0,y);
    if (scene && Cine.i>=2 || done(s,boat)) {
      const rise = scene.answer ? G.smooth(0,1.55,Cine.t) : 1;
      put(cloth,a,z,c,y+0.52+1.62*rise,PI/2,0,0.84);
    }
    if (scene.crossing) {
      const [x,y,z] = sailPos(Cine.t);
      put(skiff,x,z,c,y,-1.55,0.081*sin(Cine.t*4.9));
    } else if (v && !done(s,boat) && (!scene || Cine.i===0)) put(skiff,-89.2,-37.54,c,ground(-89.2,-37.54)+0.087,-1.7);
  }
  if (near(-68,86)) {
    const k = done(s,bird) ? 1 : G.smooth(0,1,lift());
    const x = basket[0]-k*0.52;
    const z = basket[1]-k*1.52;
    put(cover,x,z,0,ground(x,z)+sin(PI*k)*0.83+0.54*k,0,k*PI/2);
    if (!done(s,bird)) put(feet,-68.22,85.16,0,ground(-68.22,85.16),-0.17);
  }
  if (near(-115,25)) {
    put(stand,...low,blue);
    put(stand,...high,red);
    if (inScene(reed)) for (const id of ['rvOld','rvYoung']) {
      const n = Game.npc(id);
      if (!n || n.act !== 'flute') continue;
      const mouth = n.rig.world[G.HBI.mouth];
      put(pipe,0,0,straw,0);
      G.m4mul(matrix[m-1],mouth,pipeM);
    }
  }
};
const pipeM = G.m4trs(G.m4(),0,0,0.028,-0.1,-0.8,0,1);
function pipe(g) {
  g.cyl(0.021,0.028,0.532,7,{at:[0,-0.257,0],c:straw});
  for(const y of [-0.07,-0.412,-0.484]) g.cyl(0.028,0.029,0.024,7,{at:[0,y,0],c:cord});
}
function post(g) {
  g.cyl(0.061,0.08,2.98,8,{at:[0,1.34,0],c:cord});
  g.sph(0.107,8,4,{at:[0,2.82,0],c:straw});
}
})(window.G);
