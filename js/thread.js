/* 약속의 길 • 서로의 안부
   Three stops in any order. Each discovery and the last word in each letter
   belong to this save slot. Story scenes never advance the calendar. */
'use strict';
(function(G) {
const E=G.EP.joseph, game=G.Game, L=G.Life, U=G.UI;
if (!E || !G.Bldg || !G.Cine || !L) return;
const {sin,cos,PI,hypot}=Math, hero=()=>game.P;
const open=s=>s?.ep==='joseph' && game.EP()===E && game.mode==='play' && !game.inCave()
  && game.stepOrder().indexOf(s.step)>=game.stepOrder().indexOf('c5_patrol')
  && !G.Byblos?.inBy() && !G.Caphtor?.inKf() && !G.Lands?.list.some(l=>l.on());
const streets = {}, begun=(s,id)=>s.side?.act?.[id], found=(s,id)=>s.side?.done?.[id]!==undefined;
const result=(s,id)=>s.flags.lettersHome?.[id];
function street(building, id, giver, name, at, look, add) {
  const b=G.Bldg.list.find(q=>q.id===building);
  const point=(x,z,up=0)=>({x:b.x+x*cos(b.ry)+z*sin(b.ry),z:b.z-x*sin(b.ry)+z*cos(b.ry),a:b.ry,up});
  const p=point(...at), style=Object.assign({},E.npcs.find(q=>q.id===look)?.look,{vary:false},add);
  const q=streets[id]={id,name,giver,p,point,b,parts:[]};
  E.npcs.push({id:giver,name,x:p.x,z:p.z,face:p.a,look:style,scale:style.kid?0.72:1,show:open,
    fixed:true,noBond:true,talkR:2.55,chat:s=>[found(s,id)?q.again[result(s,id)]:q.hello]});
  return q;
}
const market=street('hall','twScale','twSen','저울장이 세누',[-3,4.7],'hServ',
  {top:0xc7b48e,trim:0x477367,age:'old',hair:0xaba291,beard:'chin'});
const school=street('school','twSlate','twMay','글방 아이 마이',[-1,4.7],'py_kid',
  {kid:true,top:0xd5c6a7,trim:0x99402b});
const south=street('bakery','twWind','twNef','천을 짜는 네프루',[0,4.7],'fv_merti',
  {fem:true,age:'adult',hair:0x342521,top:0x9f6648,trim:0xbfa877});

// Detail shots stay on the street side of the wall. If Joseph is standing on
// the lens side, move the lens around the object instead of moving the player.
function view(p,d,up,lo,t,name='',fn) {
  // In portrait the narrower horizontal field needs extra space around both pans.
  const portrait=Math.min(1.56,Math.max(1,0.85*innerHeight/innerWidth));
  if (p.up) d*=portrait;
  const y=p.y ?? game.W().heightAt(p.x,p.z), look=[p.x,y+lo,p.z], a=p.a ?? p.face;
  let best=-1, az=a;
  for(const off of [0.26,-0.46,0.83,-1.02,1.34,-1.48,2.15,-2.35]){
    const angle=a+off, dx=sin(angle), dz=cos(angle);
    const cx=p.x+d*dx, cz=p.z+d*dz, px=hero().x-p.x,pz=hero().z-p.z;
    const near=px*dx+pz*dz>0 && px*dx+pz*dz<d+0.25 && Math.abs(px*dz-pz*dx)<0.58;
    const score=game.W().ray(...look,cx,y+up,cz)-(near?0.8:0)-Math.abs(off)*0.04;
    if(score>best){best=score;az=angle;}
  }
  const lens=(da,s)=>[p.x+sin(az+da)*d*s,y+up,p.z+cos(az+da)*d*s];
  return {cam:lens(0,1),cam2:lens(0.08,0.92),look,fov:0.82,keepFrame:true,cut:true,n:name,t,
    dur:t?Math.max(3.1,t.length*0.115+1.25):1.6,fn};
}
function face(q,t,act) {
  const n=game.npc(q.giver), p=hero();
  const a=Math.atan2(p.x-n.x,p.z-n.z), height=q===school?1.01:1.43;
  return view({x:n.x,z:n.z,a,y:n.y},2.15,height+0.14,height,t,q.name,()=>{
    n.face=a;
    if(act)n.emote={k:act,t:0,dur:2.3};
    G.Gaze?.at(n,'hero',3);
  });
}
function film(q,shots,after){
  const n=game.npc(q.giver), p=hero(), before=n.face;
  G.Cine.play(shots,()=>{
    n.face=before; n.emote=null;
    if(p.emote?.thread)p.emote=null;
    after();
  });
}
function pose(k,sound) {
  return ()=>{
    hero().emote={k,t:0,dur:2.4,thread:true};
    if(sound) G.Audio?.sfx(sound,{vol:0.5});
  };
}
function choose(name,t,choices,next) {
  let pick;
  U.say([{n:name,t,choices:choices.map((c,i)=>({t:c,then:()=>{pick=i;}}))}],()=>{
    if (pick!==undefined)next(pick);
  });
}
const inspect=(q,at,label,task,run)=>q.parts.push({at,label,task,run});
function finish(q,st,pick,shots) {
  film(q,shots,()=>{
    const s=game.S();
    if(begun(s,q.id)!==st)return;
    (s.flags.lettersHome ||= {})[q.id]=pick;
    L.complete(q.id);
  });
}

// The same beam and pans are used throughout. The pin and the tilt move
// together, so the cause of the discrepancy is visible before the answer.
const oak=0x795233, brass=0xc99b50, rope=0xd2ae75, linen=0xeddab2, red=0xa74533, blue=0x356278;
const box=(g,x,y,z,w,h,d,c,rz=0)=>g.box(w,h,d,{at:[x,y,z],rz,c,j:0.02});
const stand=(g,h,w)=>{box(g,0,0.04,0,w,0.1,0.39,oak);box(g,0,h/2,-0.1,0.09,h,0.085,oak);};
function scales(g,correct){
  stand(g,1.33,0.62);
  box(g,0,1.22,0,0.17,0.17,0.18,brass,PI/4);
  const k=correct?0:-0.16;
  box(g,0,1.21,0.11,1.65,0.066,0.067,oak,k);
  for (const side of [-1,1]){
    const x=side*0.71,y=1.21+x*k;
    for(const t of [-1,1])box(g,x+t*0.102,y-0.27,0.11,0.014,0.57,0.014,rope,0.37*t);
    g.lathe([[0.04,0],[0.16,0.03],[0.235,0.115],[0.22,0.122],[0.06,0.024]],12,{at:[x,y-0.64,0.11],c:brass});
    g.cyl(0.08,0.11,0.14,8,{at:[x,y-0.53,0.11],c:0x61594d});
  }
  box(g,correct?0:-0.09,1.21,0.17,0.044,0.1,0.045,red);
}
const scale=market.point(2.7,3.98,0.92);
Object.assign(market,{title:'한쪽으로 기운 하루',desc:'도성 열주 회랑 앞. 똑같은 추 두 개가 자꾸 다른 무게를 가리켜요.',
  hello:'젊을 때는 눈을 감고도 저울을 맞췄지요.',
  offer:['오늘 아침에 손녀가 제 저울로 모래를 샀습니다. 한쪽에 담고 달면 두 줌, 반대쪽에 담으면 세 줌이라나요.',
    '그 저울로 어제 일꾼들 품삯을 달아 줬는데…','회랑 반대편에 똑같은 추를 둘 올려뒀어요. 나 대신 한 번 바꿔 달아 주시겠어요?'],
  again:['새벽부터 내 저울 앞에 줄을 섰어요. 다들 어제 못 받은 몫을 받아 갔지요.','새로 온 견습공이 저울부터 뒤집어 보더군요. 그 녀석, 잘하겠어요.']});
inspect(market,scale,'추 맞바꾸기','회랑 오른쪽 저울의 추를 바꿔 달기',(st,next)=>{
  film(market,[
    view(scale,3.4,1.7,1.04,'두 접시 위에 같은 크기의 돌이 놓여 있어요. 오른쪽 접시만 낮아요.'),
    view(scale,2.48,1.23,0.94,'추를 서로 바꿨어요. 이번에도 오른쪽이 내려가요.','',pose('latch','click'))
  ],()=>choose('저울장이 세누','어디가 잘못된 걸까요?',['추의 밑바닥을 살핀다','저울대의 붉은 눈금을 본다'],i=>{
    const shots=[];
    if(i===0)shots.push(view(scale,1.47,0.84,0.72,'두 추 모두 바닥까지 매끈해요. 그런데 위쪽에 가느다란 붉은 선이 보여요.'));
    shots.push(view(scale,1.18,1.28,1.21,'붉은 선과 못이 어긋나 있어요. 못을 옮기자 두 접시가 나란해졌어요.','',()=>{
      st.fixed=true; G.Audio?.sfx('click');
    }));
    film(market,shots,next);
  }));
});
inspect(market,market.p,'세누와 의논하기','세누에게 어제의 품삯에 대해 묻기',st=>{
  choose(market.name,'어제 온 사람들 이름은 모르지만, 다들 일하러 이 길을 다시 지나갑니다.',['회랑에서 이름을 불러 한 사람씩 돌려줍시다','직접 달아 보게 저울을 길가에 둡시다'],i=>{
    finish(market,st,i,[view(market.p,4.8,2,1,'세누가 무릎 위에 올려 둔 장부를 펴요.'),
      face(market,i?'제 저울을 의심하는 법부터 가르쳐야겠군요. 우리 손녀가 첫 선생이네요.':'이름부터 묻겠어요. 여태 몇 자루 날랐는지만 물었지, 이름은 한 번도…','think')]);
  });
});

// A child learning to write has drawn a route, read in either direction.
const slate=school.point(2.9,3.6,0.7);
function board(g,edge){
  stand(g,1.25,0.59);
  box(g,0,0.85,0,1.37,0.88,0.11,oak);box(g,0,0.85,0.065,1.24,0.73,0.038,linen);
  for(let i=0;i<12;i++)box(g,-0.53+i*0.096,0.62+0.023*sin(i*1.5),0.09,0.103,0.04,0.015,blue,0.3*cos(i*1.5));
  for(let j=0;j<3;j++) {
    const x=-0.43+j*0.13;
    box(g,x,0.77,0.1,0.026,0.28,0.02,oak);
    for (const t of [-1,1])box(g,x+0.044*t,0.92,0.1,0.124,0.041,0.019,0x5e7351,0.47*t);
  }
  for(const x of [0.22,0.42])box(g,x,0.81,0.1,0.062,0.31,0.014,red);
  box(g,0.32,0.97,0.1,0.36,0.05,0.014,red);
  if(edge!==undefined)for (const x of (edge===2?[-0.3,0.32]:[edge?0.32:-0.3])) {
    box(g,x,1.10,0.11,0.106,0.106,0.02,brass,PI/4);
    for (let j=0;j<6;j++)box(g,x+cos(j*PI/3)*0.098,1.10+sin(j*PI/3)*0.098,0.11,0.034,0.012,0.01,brass,j*PI/3);
  }
}
Object.assign(school,{title:'거꾸로 쓴 편지',desc:'서쪽 마을 글방 앞. 마이가 글 대신 그려 놓은 그림을 읽어 줘요.',
  hello:'나무는 세 그루예요. 꼭 세 그루여야 해요.',
  offer:['엄마한테 편지를 쓰랬는데, 자꾸만 거꾸로 쓰게 돼요.','엄마는 남쪽 공방에서 천을 짜요. 우리 집은 야자나무 세 그루 옆이고요.',
    '글방 밖에 세워 둔 판 좀 봐 줄래요? 엄마가 어디서부터 읽을 것 같아요?'],
  again:['엄마가 편지에 조그만 해를 하나 더 그려 줬어요. 우리 집 위에도, 공방 위에도요.','제가 찾아간다고 했더니 엄마가 마중 나온대요. 그럼 우린 강 한가운데서 만날까요?']});
inspect(school,slate,'그림 읽기','글방 옆 그림판에서 마이의 집 찾기',(st,next)=>{
  film(school,[view(slate,2.7,1.28,0.83,'강 한 줄기가 나무 세 그루와 붉은 기둥 두 개 사이를 흘러요.'),
    view(slate,2.06,0.92,0.83,'글자는 하나도 없어요. 물길만 손가락으로 여러 번 짚은 자국이 있어요.')],()=>{
    U.say([{n:school.name,t:'우리 집이 어느 쪽인지 보여요?',choices:[
      {t:'붉은 기둥 두 개',ok:false,fb:'그건 엄마가 일하는 곳이에요. 우리 집은 열매가 떨어져서 밤에도 툭, 툭 소리가 나요.'},
      {t:'야자나무 세 그루',ok:true}]}],next);
  });
});
inspect(school,school.p,'마이 옆에 앉기','마이와 편지의 마지막 그림 정하기',st=>{
  choose(school.name,'해를 어디에 그리면 좋을까요?',['집 위에 그리자. 엄마가 올 날이니까.','공방 위에 그리자. 네가 찾아가는 날이니까.'],i=>{
    st.ending=i;
    finish(school,st,i,[view(slate,1.91,1.12,0.88,'마이가 물든 손가락 끝으로 작은 해를 찍어요.','',pose('squat','page')),
      face(school,i?'그럼 제가 편지를 들고 가면 되겠네요. 가는 동안엔 제가 읽을래요.':'엄마가 집에 오는 길을 그리느라 거꾸로 썼나 봐요. 엄마 쪽에서 보면 똑바른데!')]);
  });
});

const signal=south.point(3.5,3.65,1.45);
function loom(g,ending){
  for(const t of [-1,1])box(g,0.49*t,1.07,0,0.078,2.32,0.078,oak);
  box(g,0,2.13,0,1.23,0.078,0.08,oak);
  for(let j=0;j<15;j++){
    const crossed=ending===undefined && (j===7 || j===8);
    box(g,-0.39+j*0.056,1.54,0,crossed?0.019:0.011,1.16,0.012,crossed?red:rope,crossed?(j===7?0.21:-0.21):0);
  }
  const c=ending===undefined?linen:ending?blue:red;
  const drop=ending===undefined?0.5:1.11;
  g.surf((u,v)=>[(u-0.5)*0.85,2.1-v*drop,0.045+0.025*cos(u*19)+v*v*0.16],18,14,
    {ds:true,cuv:(u,v)=>v>0.88 || (v>0.15&&v<0.24) || u<0.07 || u>0.94 ? brass:c});
  if(ending!==undefined) for (let j=0;j<16;j++){
    const x=(j-7.5)*0.043, y=ending ? 1.49+0.053*sin(18*x) : 1.61-Math.abs(x)*0.62;
    box(g,x,y,0.137,0.056,0.058,0.049,linen,ending?cos(18*x)*0.8:-Math.sign(x)*0.55);
  }
}
Object.assign(south,{title:'바람이 읽는 답장',desc:'남쪽 공방 앞. 뱃사람들이 멀리서도 알아볼 수 있는 천을 짜 봐요.',
  hello:'저 길로 가면 서쪽 마을 나루예요. 내 아들이 거기서 글을 배운다지요.',
  offer:s=>[found(s,school.id)?'마이가 그린 편지를 보셨다지요? 나무 세 그루를 보고 얼른 알아봤어요.':'서쪽 글방에서 아들이 편지를 쓰고 있대요. 글자보다 그림을 더 좋아하는 녀석이요.',
    '아이가 날마다 사공들한테 제 소식을 묻는대요. 멀리서도 보이게 답장을 하나 걸까 해요.',
    '공방 옆에 걸어 둔 베를 좀 펴 주시겠어요? 저는 이쪽 끝을 붙들게요.'],
  again:['어제 사공이 와서 묻더라고요. 붉은 천이 걸렸으니 오늘은 집에 가시냐고. 맞아요. 오늘은 가요.','나루에서 아이를 기다려요. 이만큼 컸을까요? 아니, 더 컸겠지요.']});
inspect(south,signal,'날실 살피기','공방 옆 베틀의 엉킨 실 찾기',(st,next)=>{
  film(south,[view(signal,3.38,1.72,1.32,'바람이 불 때마다 한쪽 귀퉁이만 팽팽해져요.'),
    view(signal,1.56,1.33,1.31,'아래에 늘어진 실 두 올이 서로 엇갈려 있어요.')],()=>{
    U.say([{n:south.name,t:'잠깐만요. 거기서 더 당기면…',choices:[
      {t:'천을 단단히 잡아당긴다',ok:false,fb:'매듭이 더 조여들어요. 네프루가 잡고 있던 끝을 조금 놓아 줘요.'},
      {t:'느슨하게 풀어 두 올을 갈라낸다',ok:true}]}],next);
  });
});
inspect(south,signal,'답장 짜기','베틀에서 마이에게 보낼 답장 완성하기',st=>{
  const prev=result(game.S(),school.id);
  choose(south.name,prev===undefined?'아들이 이 천을 보면 뭐라고 읽을까요?':prev?'우리 마이가 이 먼 길을 오겠다고요?':'집 위에 그려 놓은 작은 해를 봤어요.',['붉은 지붕을 짠다 · 엄마가 집으로','푸른 물결을 짠다 · 나루에서 마중'],i=>{
    st.ending=i;
    finish(south,st,i,[view(signal,2.6,1.62,1.48,'마지막 한 올이 제자리를 찾아가요.','',pose('weave','page')),
      face(south,i?'저 무늬는 아들 포대기에도 있었어요. 그때부터 배만 타면 곧잘 잤지요.':'저 지붕 아래서 하룻밤만 자도 좋겠어요. 새벽이면 아이가 꼭 제 이불로 기어들거든요.'),
      view(signal,4.4,1.22,1.36,'저 높이라면, 사공의 어깨 너머로 아이에게도 보일 거예요.')]);
  });
});

// The day after both messages, the mother is at the school instead of
// the workshop. Wait for the player to approach. No forced scene or time skip.
const visit=s=>found(s,school.id) && found(s,south.id) &&
  s.day>Math.max(s.side.done[school.id],s.side.done[south.id]) &&
  (!found(s,'twDawn') || s.side.done.twDawn===s.day);
const mother=E.npcs.find(n=>n.id===south.giver);
mother.show=s=>open(s) && !visit(s);
const greeting=school.point(1,4.7);
const dawn=streets.twDawn={id:'twDawn',name:mother.name,giver:'twGuest',p:greeting,parts:[],
  title:'해가 두 개 뜬 날',desc:'서쪽 글방에서 마이의 그림을 들여다보는 낯익은 사람이 있어요.',
  when:s=>open(s) && visit(s),
  offer:s=>[result(s,south.id)?'나루에 나가 보니 아이가 벌써 건너오고 있었지 뭐예요. 올 때는 한 배를 탔어요.':'나무에서 열매가 떨어지는 소리에 잠이 깼어요. 아이는 벌써 제 옆에 와 있었고요.',
    '그런데 마이가 그린 편지에 하나가 빠졌어요. 저랑 같이 가서 그려 주실래요?']};
E.npcs.push({...mother,id:dawn.giver,x:greeting.x,z:greeting.z,face:greeting.a-1.3,show:dawn.when,
  chat:()=>['글을 몰라도 읽을 수 있는 편지를 받았어요. 평생 간직해야지요.']});
inspect(dawn,slate,'두 번째 해 그리기','마이의 그림판에 두 번째 해 그리기',st=>{
  const s=game.S(), x=result(s,school.id), two=school.point(0,4.7,1);
  finish(dawn,st,0,[
    view(two,3.7,1.37,1.1,'해를 또 그려요? 그럼 너무 더울 텐데.',school.name,()=>{
      for(const [a,b] of [[school,dawn],[dawn,school]]){
        const n=game.npc(a.giver), m=game.npc(b.giver);
        n.face=Math.atan2(m.x-n.x,m.z-n.z);G.Gaze?.at(n,m,4);
      }
    }),
    view(slate,2.4,1.18,0.9,x?'네가 엄마를 보러 가는 날, 엄마도 너를 보러 오잖니.':'엄마가 집에 오는 날, 너도 엄마한테 오잖니.',dawn.name,()=>{
      st.ending=0;pose('latch','page')();
    }),
    face(school,'아, 그럼 오늘이 이틀이네. 엄마, 내일도 이틀이면 좋겠다.'),
    view(two,4.2,1.32,1.04,'','',()=>{game.npc(dawn.giver).emote={k:'squat',t:0,dur:3};})
  ]);
});
for (const q of Object.values(streets)) {
  const now=s=>q.parts[begun(s,q.id)?.part || 0];
  E.quests[q.id]={giver:q.giver,title:q.title,desc:q.desc,when:q.when || open,offer:q.offer,
    obj:[{t:s=>now(s).task,ok:()=>false}],loc:s=>{const {x,z}=now(s).at;return {x,z};},prog:s=>now(s).task,
    start(s,g,st){st.part=0; g.save(true);},reward:{xp:12,insight:1}};
}
const models=new Map(), displays=[[market,scale,scales],[school,slate,board],[south,signal,loom]];
const build=E.build;
E.build=function(w){
  build.apply(this,arguments);
  for(const [q,p] of displays){
    p.base=w.addCol({x:p.x,z:p.z,a:p.a,w:q===south?1.05:0.68,d:0.24,h:p.up,on:false});
  }
};
const update=E.update;
E.update=function(dt,s){
  const res=update.apply(this,arguments);
  const on=open(s);
  for(const [,p] of displays) if(p.base)p.base.on=on;
  return res;
};
const dyn=E.dyn;
E.dyn=function(list,s,g,t){
  dyn.apply(this,arguments);
  if(!open(s))return;
  for(const [q,p,build] of displays){
    if(hypot(hero().x-p.x,hero().z-p.z)>44)continue;
    const st=begun(s,q.id), state=q===market?!!(st?.fixed || found(s,q.id)):st?.ending ?? result(s,q.id);
    const current=q===school && (found(s,dawn.id) || begun(s,dawn.id)?.ending===0) ? 2 : state;
    const key=q.id+current;
    if(!models.has(key)){const m=new G.GB(72);build(m,current);models.set(key,G.R.mesh(m));}
    const mat=G.m4trs(p.mat ||= G.m4(),p.x,game.W().heightAt(p.x,p.z),p.z,p.a,0,0,1,1,1);
    list.push({mesh:models.get(key),m:mat,outline:true});
  }
};
game.CTX.push(function(s){
  const p=hero();
  if(!s.side || p.ride || p.act || p.swim || game.cineOn || U.busy() || game.mainBusy() || !open(s))return null;
  const out=[];
  for (const q of Object.values(streets)){
    const st=begun(s,q.id);
    if(!st || q.when && !q.when(s))continue;
    const stage=q.parts[st.part], at=stage.at, d=hypot(p.x-at.x,p.z-at.z);
    if(d>2.35 || p.carry || G.Phys?.held)continue;
    out.push({key:q.id+st.part,x:at.x,z:at.z,y:at.up||1.45,d:d-2.6,noMagnet:true,label:stage.label,
      use(){
        if(begun(s,q.id)!==st || stage!==q.parts[st.part] || game.cineOn || U.busy())return;
        p.vx=p.vz=0; p.face=Math.atan2(at.x-p.x,at.z-p.z);
        stage.run(st,()=>{
          if(begun(s,q.id)!==st || stage!==q.parts[st.part])return;
          st.part++; U.quest(); game.save(true);
        });
      }});
  }
  return out.length?out:null;
});
})(window.G);
