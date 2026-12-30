/* 약속의 길 · 손질과 불씨
   Tap once to join in, or watch the whole meal cook on its own.
   A sheltered oven and an exposed fire don't cool at the same rate. */
'use strict';
(function(G){
const H=G.Hearth, CF=G.CookFilm;
if(!H||!CF||!CF._)return;
const {F,K,KT,I,once,clamp,mix,hx}=CF._, game=G.Game;
const E=G.Embers={}, tau=2*Math.PI;
// A gesture belongs to the shot that already shows this action. There is
// no separate mode, precision prompt, result grade, or input wait.
const verbs={
  pluck:['포도알 떼기','leaf','말랑한 알만 골라 냈어요'],
  pit:['씨 빼기','squish','씨가 쏙 빠졌어요'],
  knead:['반죽 치대기','dough','매끈하게 늘어나는 반죽에서 밀 냄새가 나요'],
  skewer:['꼬치 꿰기','squish','조각 사이로 열기가 잘 들어가요'],
  grind:['맷돌 돌리기','grind','고운 가루가 맷돌 밑에 쌓였어요'],
  crush:['절구질하기','pound','향이 진하게 올라와요'],
  chop:['재료 썰기','chop','먹기 좋은 크기로 썰었어요'],
  wash:['헹구기','drip','말끔히 씻어 물기를 털어요'],
  rinse:['씻기','drip','말끔히 씻어 물기를 털어요'],
  rub:['양념 바르기','squish','양념이 고루 배었어요'],
  marinate:['양념 입히기','squish','양념이 고루 배었어요'],
  squeeze:['즙 짜기','squeeze','마지막 한 방울까지 짰어요'],
  churn:['젓기','whisk','고소한 향이 올라와요'],
  toss:['버무리기','toss','재료가 고루 섞였어요'],
  whisk:['휘젓기','whisk','고운 거품이 올라와요'],
  spin:['물기 털기','drip','물기가 쏙 빠졌어요'],
  tear:['잎 뜯기','leaf','잎 향이 짙어졌어요'],
  pour:['따르기','pour','한 그릇 가득 담았어요'],
  mould:['모양 빚기','dough','손끝이 닿은 자리가 동그래져요'],
  sprinkle:['고명 얹기','seeds','고명을 고루 뿌렸어요'],
  plate:['그릇에 담기','bowl','가지런히 담았어요'],
  drizzle:['살짝 두르기','drip','반짝이는 윤기가 돌아요'],
  stir:['솥 젓기','whisk','바닥에 눌어붙지 않아요'],
  swirl:['섞기','whisk','빛깔이 곱게 어우러져요'],
  seal:['뚜껑 덮기','lid','향을 가두었어요'],
  spoonup:['한 술 뜨기','bowl','먹기 좋게 한 술 떴어요']
};
const fireVerbs={
  spearC:['꼬치 돌리기','sear'],stonesC:['달군 돌 넣기','steam'],jarC:['뚜껑 들기','lid'],
  sajC:['뒤집기','slap'],ovenC:['뚜껑 열기','lid'],steamerC:['뚜껑 열기','steam'],
  fryC:['건져 올리기','sear'],tannurC:['빵 떼기','crust'],smokeC:['꺼내기','steam'],
  leafFire:['부채질하기','sear'],pitCover:['덮어 주기','earth'],parch:['곡식 볶기','seeds']
};
const profile={
  stew:['불 낮추기','steam','국물이 한층 깊어졌어요',.64,.367],
  steam:['김 올리기','steam','속까지 촉촉하게 익었어요',.68,.485],
  bread:['부채질하기','sear','가장자리가 바삭하게 구워졌어요',.635,.452],
  smoke:['부채질하기','sear','그윽한 불향이 배었어요',.524,.352],
  fish:['부채질하기','sear','껍질은 바삭하고 속은 촉촉해요',.603,.42],
  roast:['부채질하기','sear','노릇한 겉면에 육즙이 맺혀요',.726,.446],
  stone:['부채질하기','sear','노릇노릇하게 익었어요',.66,.51],
  pan:['부채질하기','sear','구수한 향이 번져요',.643,.441]
};
const fireCut=/^(climax|jarC|stonesC|spearC|ovenC|tannurC|sajC|leafFire|fryC|pitCover|smokeC|steamerC|clayFire|parch|pressC|plankC)$/;
const keyOf=s=>s.kind.split('-')[0];
E.plan=(shots,method,view)=>{
  let hot=null,hand=null,k=null;
  // Some salads share a 'stew' method with lentils. The actual shot (and
  // never the opening ember insert) decides if a flame belongs here.
  for(const s of shots)if(s.fire&&fireCut.test(s.kind))hot=s;
  if(hot){
    const z=hot.kind;
    k=z==='smokeC'?'smoke':z==='steamerC'?'steam':z==='parch'||z==='fryC'?'pan':
      z==='jarC'||z==='stonesC'||hot.sub==='pot'||method==='stew'?'stew':
      /^(bread|pie|cake)$/.test(view)?'bread':view==='fish'?'fish':
      /^(steak|kebab|bird|ribs|platter|balls)$/.test(view)?'roast':'stone';
  }
  for(const id of Object.keys(verbs)){
    const q=shots.find(s=>s!==hot&&keyOf(s)===id&&(!hot||shots.indexOf(s)<shots.indexOf(hot))&&!s.tap);
    if(q){hand=q;break;}
  }
  if(!hand&&!hot)hand=shots.find(s=>!!verbs[keyOf(s)]);
  return {hot,hand,k};
};
// Ambient wind and the shelter change the flame, never the ingredients
// or the outcome. The cook banks the coals as the dish finishes.
E.stove=function(kind,oven,wind,rain){
  const v=profile[kind],draft=oven?.043:clamp(wind,0,2.4)*.32;
  let t=0,h=oven?.531:.39;
  return (dt,p,pulse)=>{
    const aim=G.lerp(v[3],v[4],G.smooth(.36,.85,p));
    t+=dt;
    const gust=.011*Math.sin(t*3.1)+draft*.089*Math.sin(t*2.8+.71);
    const cool=oven?0:rain*.125;
    h=G.lerp(h,aim+gust-cool+.182*pulse,1-Math.exp(-dt*6));
    return clamp(h,.16,.916);
  };
};
function earthenware(key){
  return once('riverJar'+key,b=>{
    const v=G.Vessels[key],r=v.r*4,h=v.h*4;
    const base=hx(key==='water'?0xb65d37:0xd5a36d), ink=hx(key==='water'?0xf8cb8c:0x84381e);
    b.lathe(v.profile.map(([x,y])=>[x*4,y*4]),{q:44,qv:3,n:.009,k:K.clay,g:.19,
      c:(u,y)=>{const grain=Math.sin(y*387+Math.cos(u*tau)*1.37)*.04;
        return mix(base,ink,y>.219&&y<.239||y>.296&&y<.309||y>.536&&y<.581?.914:grain);}});
    if(key==='water')return;
    for(let j=0;j<3;j++){
      const X=(a,y,d)=>[(r+d)*Math.cos(a),y*h,(r+d)*Math.sin(a)];
      const p=j*tau/3;
      for(let i=-4;i<=4;i++)b.tube([X(p+i*.156-.04,.603,.001),X(p+i*.156,.684,.002)],()=>.006,{c:0x863a22,k:K.clay});
      b.tube(Array.from({length:15},(_,i)=>X(p+(i-7)*.118,.631+(i-7)**2*.0015,.003)),()=>.012,{c:0x863a22,k:K.clay});
    }
  },21,0);
}
const sound=(k,vol)=>G.Audio?.sfx?.(k,{vol});
E.attach=function(R,st,cf,back){
  const out=R.r.out,plan=E.plan(R.st0,H.METHOD[out],F.view(out));
  const wx=G.Weather?.cur||{},oven=!!st?.oven;
  const coals=plan.k?E.stove(plan.k,oven,wx.wind??.65,wx.rain||0):null;
  const link=new AbortController();
  let gesture=cf.querySelector('.cookTouch'),br=cf.querySelector('.bcancel');
  if(!gesture){
    gesture=document.createElement('button');gesture.className='cookTouch';
    br=document.createElement('button');br.className='bcancel';br.textContent='재료로 돌아가기';
    cf.append(gesture,br);
  }
  const reaction=new Map();
  if(plan.hand)reaction.set(plan.hand,verbs[keyOf(plan.hand)]);
  if(plan.hot)reaction.set(plan.hot,fireVerbs[plan.hot.kind]||profile[plan.k]);
  for(const s of R.st0){
    s.gate=0;s.tap=0;
    if(!reaction.has(s))continue;
    const cam=s.cam;
    s.cam=p=>{
      const C=cam(p),portrait=innerHeight>innerWidth;
      const tabletop=['skewer','chop','knead','rub','crush','grind'].includes(keyOf(s));
      C.fov*=s===plan.hot?(portrait?1.15:1.133):tabletop?(portrait?1.277:1.057):1.039;
      return C;
    };
  }
  let current=null,pulse=0,heat=.47,helped=null,saved=false;
  function hide(){
    gesture.hidden=true;cf.classList.remove('oneTouch');
  }
  function enter(s){
    hide();pulse=0;current=null;br.hidden=!!(R.done||R.tk);
    if(R.done||!reaction.has(s))return;
    const v=reaction.get(s);
    current={s,hot:s===plan.hot,fire:s.fire||0,used:false};
    gesture.textContent=v[0];gesture.hidden=false;
    gesture.setAttribute('aria-label',v[0]+' · 선택 사항');
    cf.classList.add('oneTouch');
  }
  function tap(){
    if(!current||current.used||R.done||KT.R!==R||R.tk||gesture.hidden)return;
    const {s,hot}=current;
    current.used=true;helped=s;pulse=1;hide();
    // One tap gives a little extra to share. No timing window or penalties.
    R.sc=1;sound('t_'+reaction.get(s)[1],.554);
    if(hot){
      if(/^(roast|fish|stone|bread|pan)$/.test(plan.k))KT.spray(6,[0,.266,0],KT.SP);
    }
  }
  window.addEventListener('keydown',e=>{
    if(KT.R!==R||R.done||R.tk||e.repeat)return;
    if(e.code==='Escape'){e.preventDefault();e.stopImmediatePropagation();back();}
  },{capture:true,signal:link.signal});
  br.onclick=e=>{e.stopPropagation();back();};
  gesture.onclick=e=>{e.stopPropagation();tap();};
  return {
    enter,down:tap,move:()=>true,
    destroy(){hide();br.onclick=gesture.onclick=null;br.hidden=true;link.abort();},
    step(dt){
      const a=current;if(!a)return dt;
      const p=R.t/a.s.dur;
      if(p>.836)hide();
      if(a.hot){
        heat=coals(dt,p,pulse);
        a.s.fire=a.fire*(.37+heat*1.14);
      }
      // Follow the hand with a short surge, easing back into the shot.
      // The untouched time path remains continuous at the original speed.
      const delta=dt*(1+pulse*(a.hot?.937:1.22));
      pulse*=Math.exp(-dt*3.27);
      return delta;
    },
    loop(amb){
      if(!current?.hot)return amb;
      const h=.329+heat*.922;
      return {...amb,fire:h*.699,sizz:(amb.sizz||0)*h,boil:(amb.boil||0)*h,fry:(amb.fry||0)*h};
    },
    shot(s,list,pf){
      if(s.kind==='hero'&&G.Vessels){
        list.push(I(earthenware(oven?'boat':'water'),[oven?-1.074:.971,-.016,-1.092],[0,.846,0],.833));
      }
      if(!current?.hot)return;
      for(const j of list)if(Number.isFinite(j.cook))j.cook=clamp(j.cook+pulse*.062,0,1);
      for(const b of pf){
        if(b.k===2)b.s*=.655+heat*.736+pulse*.272;
        if(b.k===1&&Array.isArray(b.p)){
          b.a=(b.a??.5)*(.655+.595*heat+pulse*.362);
          if(!oven)b.p[0]+=(wx.wind||0)*.065*b.s;
        }
      }
      if(pulse>.12&&['stew','steam'].includes(plan.k))KT.steam(pf,0,.987,0,.49*pulse,.883);
    },
    remember(){
      if(!helped||saved)return '';saved=true;
      const fire=helped===plan.hot,msg=fire?profile[plan.k][2]:verbs[keyOf(helped)][2];
      const flags=game.S().flags,prev=flags.hearthNotes||[];
      flags.hearthNotes=[{out,pick:{...R.pick},oven,k:fire?plan.k:keyOf(helped),day:game.S().day},
        ...prev.filter(n=>n.out!==out)].slice(0,12);
      return msg;
    }
  };
};
const draw=H.draw;
H.draw=function(){
  draw.apply(this,arguments);
  const out=document.getElementById('cookOut'),s=game.S(),notes=s?.flags?.hearthNotes;
  const titleEl=document.querySelector('#cookUI .p-head h3');
  if(titleEl)titleEl.textContent=H.st?.oven?(H.st.id==='ovenCity'?'도성 빵마당':'장막 화덕'):'모닥불 요리';
  if(!out||!Array.isArray(notes)||!notes.length||Object.keys(H.pick).length)return;
  const box=document.createElement('div');box.className='hearthMemory';
  const title=document.createElement('b');title.textContent='손으로 익힌 요리';box.append(title);
  for(const n of notes){
    if(!game.ITEMS[n.out]||!n.pick)continue;
    const b=document.createElement('button');b.type='button';
    const ok=Object.keys(n.pick).every(k=>s.inv[k]>=n.pick[k]);
    b.textContent=game.ITEMS[n.out].n;b.classList.toggle('lacks',!ok);
    const parts=Object.keys(n.pick).map(k=>(game.ITEMS[k]?.n||k)+' ×'+n.pick[k]).join(' · ');
    b.title=parts;
    b.onclick=()=>{
      if(!ok||H.result(n.pick)?.out!==n.out){G.UI.toast(parts);return;}
      H.pick={...n.pick};H.draw();sound('gather',.47);
    };
    box.append(b);
  }
  out.replaceChildren(box);
};
})(window.G);
