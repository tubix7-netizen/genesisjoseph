/* 약속의 길 · 손질과 차림. Keep the same picked ingredients at the board,
   over the fire and when the dish reaches the mat. */
'use strict';
(function(G){
const CF=G.CookFilm,F=G.Food,H=G.Hearth;
if(!CF?._ || !F || !H)return;
const {S,SH,cam,hand,board0,table,I,bitM,once,ease,sg,lerp,hash,nm,eul,
  dishM,dTop,K,NUTS,GREENS,GRAIN,BEAN,SPICE,LQ}=CF._;
const pi=Math.PI,phase=(p,a,b)=>ease(sg(p,a,b));
const before=CF.direct;
const note=(s,text)=>Object.assign(s,{say:text});

// A bunch stays on the board. One berry travels with the thumb and
// forefinger, falls, rolls and settles against the ones already removed.
function pluck(h){
  return S('pluck','grapes',2.75,'송이를 받치고 포도알을 하나씩 떼어요',
    cam([0,.29,.01],[.89,.7],[-.35,.14],[.48,.7],{blur:2.2}),p=>{
      const o=board0([]),m=bitM('grapes',0);
      o.push(I(once('vine-pedicel',b=>{
        b.tube([[-.67,.2,-.23],[-.4,.21,-.13],[-.23,.22,.025],[-.03,.14,.15]],.018,{c:0x728040,k:K.wood});
      })));
      for(let i=0;i<15;i++){
        const a=2.4*i,r=Math.sqrt(i+1)*.086;
        o.push(I(m,[-.32+r*Math.cos(a),.184+.107*(i<6),-.03+.76*r*Math.sin(a)],[0,i,0],.97+(i%3)*.048));
      }
      o.push(hand('pinch',[-.53,.277,-.18],[-.07,-.33,.07],.82,true));
      for(let i=0;i<3;i++){
        const t=p*3-i,up=phase(t,.06,.38),go=phase(t,.18,.65),down=phase(t,.46,.74);
        const fall=sg(t,.63,.86),roll=phase(t,.8,1),back=phase(t,.72,1);
        const bx=-.13-.068*i,bz=.13-i*.12,tx=.36+.066*i,tz=.22-i*.19;
        const x=lerp(bx,tx,go),z=lerp(bz,tz,go),y=.322+.27*up-.136*down;
        o.push(I(m,[x+.105*roll,y-.278*fall*fall+.018*Math.sin(pi*roll),z],[0,t,roll*2],1.03));
        if(t>=0&&(t<1||p===1&&i===2)){
          o.push(hand('pinch',[lerp(x,bx-(i===2?-.7:.068),back),y+.084+.122*back,
            lerp(z,bz-.12,back)],[.09,.15+.21*go,0],.84));
        }
      }
      return o;
    },{snd:[.1,.43,.76].map(t=>[t,'t_squish',{vol:.26,pitch:1.3}])});
}
function takeSeed(k){
  const date=k==='dates';
  return S('pit',k,2.25,date?'대추야자를 벌려 긴 씨를 빼요':'올리브를 갈라 씨를 빼요',
    cam([0,.27,0],[.77,.54],[.3,.02],[.42,.66],{blur:2.3}),p=>{
      const o=board0([]),m=bitM(k,0),pull=phase(p,.22,.57),to=phase(p,.43,.81),drop=sg(p,.76,.94);
      const l=.07+.123*pull,x=.52*to,y=.218+.23*pull-.12*to;
      for(let i=0;i<5;i++)o.push(I(m,[-.54+.12*(i%2),.18,-.25+i*.114],[.05,i,0],1.16));
      for(const s of [-1,1])o.push(I(m,[s*l,.196,0],[0,.2,-s*(.24+pull*.45)],[.85,1.18,1.49]));
      const seed=once('fruit-seed',b=>b.sph(.065,{c:0x965424,s:[.62,.58,1.34]}));
      if(p>.17)o.push(I(seed,[x,y-.197*drop*drop,0],[0,p,0],date?1:.85));
      o.push(hand('pinch',[-l-.085,.294,.015],[.16,-.07,0],.82,true),
        hand('pinch',[x+.052,y+.068+.5*(1-phase(p,0,.2)+phase(p,.81,1)),.02],[.2,.27,0],.8));
      return o;
    },{snd:[[.24,'t_squish',{vol:.45}],[.94,'thud',{pitch:1.6,vol:.16}]]});
}
function freshBite(k,v,h){
  return S('pickup',k+'@'+v,2.1,k==='grapes'?'껍질이 탱탱한 한 알을 집어요':
    k==='fig'?'무화과 속에 작은 씨가 가득해요':GREENS.includes(k)?'잎 끝에 물방울이 맺혀요':
    k==='cheese'?'부드럽게 부서지는 치즈를 집어요':eul(nm(k))+' 한 점 집어요',
    p=>cam([0,dTop()+.2,.06],[.68,.48],h%2?[.4,.1]:[-.4,-.1],[.23,.4],{blur:4})(p),p=>{
      const o=[table(),I(dishM())],a=phase(p,.23,.79),x=.14-.21*a,y=dTop()+.02+.35*a;
      if(p>.18)o.push(I(bitM(k,0),[x,y,.08],[.23,p*1.1,.17],1.38));
      o.push(hand('pinch',[x,y+.096+.72*(1-phase(p,.01,.21)),.09],[.12,.3,0],.85));
      return o;
    },{snd:[[.23,'t_squish',{vol:.19}]]});
}
function prepare(k,h){
  if(k==='grapes')return pluck(h);
  if(k==='dates'||k==='olive')return takeSeed(k);
  if(k==='pomegranate')return SH.arils(k,h);
  if(k==='cheese'||GREENS.includes(k))return SH.tear(k,h);
  if(k==='fig'||k==='sycfig')return note(SH.chop(k,h,'thick'),'껍질째 갈라서 붉은 속이 보이게 펼쳐요');
  if(NUTS.includes(k))return SH.nut(k,h);
  if(BEAN.includes(k)||GRAIN.includes(k))return note(SH.wash(k,h),eul(nm(k))+' 불려 물기를 빼요');
  if(k==='melon')return note(SH.chop(k,h,'thick'),'참외를 도톰하게 썰어 씨를 덜어요');
  if(k==='cucumber'||k==='radish'||k==='onion')return SH.chop(k,h,'thin');
  if(k==='raisins'||LQ[k]||k==='salt')return null;
  return CF._.prep(k,h,'fine');
}
function board(out,P,v,h){
  const list=[SH.hero(P,h)];
  for(const k of P){
    const shot=prepare(k,h);
    if(shot)list.push(shot);
  }
  if(out==='jacobGift')list.push(note(SH.parch(P.filter(k=>NUTS.includes(k)),out,h),
    '깐 견과를 살짝 볶아 식힌 뒤 꿀을 곁들여요'));
  const fruit=P.includes('fig')&&P.includes('grapes');
  const text=fruit?'무화과 사이사이에 포도알을 담아요':P.every(k=>NUTS.includes(k))?
    '견과를 종류별로 나눠 담아요':P.includes('cheese')?'치즈를 한쪽에 놓고 곁들일 것을 둘러 담아요':'넓은 나무 접시에 나누어 담아요';
  list.push(SH.plate(P,out,h,text));
  if(P.includes('honey'))list.push(SH.drizzle('honey',out,h));
  list.push(fruit?freshBite('grapes',v,h):CF.HEART?.macro(P,out,v,h),SH.beauty(out,h));
  return list.filter(Boolean);
}
const serving=/^(beauty|pickup|macro|plate|sprinkle|drizzle|spoonup|seal|split|chill|mould)$/;
// Cook the base separately. Let it cool before fresh leaves or a dressing
// come into the frame. None of this adds steps to the input controls.
function precook(shots,P,out,v,h){
  if(!['salad','mash','spread'].includes(v))return;
  const grain=P.filter(k=>BEAN.includes(k)||GRAIN.includes(k));
  const at=shots[0]?.kind==='hero'?1:0;
  if(P.includes('egg')){
    shots.splice(at,0,SH.bury('egg',h,'새알을 따뜻한 재 속에서 익혀요'),
      note(SH.chop('egg',h,'thick'),'식힌 새알을 한입 크기로 썰어요'));
  }
  if(!grain.length)return;
  for(let i=shots.length-1;i>=0;i--){
    const q=shots[i];
    if(q.kind==='wash'&&grain.includes(q.sub))shots.splice(i,1);
  }
  const name=grain.map(nm).join(' · ');
  shots.splice(at,0,note(SH.wash(grain[0],h),eul(name)+' 씻어 불려요'),
    SH.potDrop(grain,out,grain,h),note(SH.stir(grain,out,h),eul(name)+' 부드럽게 삶아요'),
    note(SH.wash(grain[0],h),'찬물에 헹궈 물기를 빼요'));
}
CF.direct=function(out,chosen){
  const P=(chosen?.length?chosen:F.parts(out)).filter(k=>G.Game.ITEMS[k]).slice(0,6);
  const h=hash(out),v=F.view(out),t=F.serving(out),fresh=!F.steams(out);
  const arranged=fresh&&(v==='board'||v==='spread')&&P.length;
  const shots=arranged?board(out,P,v,h):before.apply(this,arguments);
  if(fresh)precook(shots,P,out,v,h);
  const bite=P.find(k=>!LQ[k]&&!SPICE.includes(k)&&!GRAIN.includes(k))||P[0];
  const result=[];
  for(let q of shots){
    if(fresh){
      if(q.kind==='pickup'&&!arranged){
        if(!bite)continue;
        q=freshBite(bite,v,h);
      }
      if(q.kind==='crush'&&q.sub==='grapes'&&!arranged)q=pluck(h);
      if(q.kind==='crush'&&(q.sub==='dates'||q.sub==='olive')&&!arranged){
        result.push(Object.assign(takeSeed(q.sub),{serving:t}));
        if(!['dango','cake','mash','cup'].includes(v))continue;
      }
      if(q.kind==='crush'&&q.sub==='cheese')q=SH.tear('cheese',h);
      if(q.kind==='wash'&&q.sub==='grapes')q=pluck(h);
      if(q.kind==='melt')q=SH.drizzle('butter',out,h);
      if(q.kind==='spoonup')q.say=v==='curd'?'엉긴 젖과 고명을 한 술에 떠요':'한 술 떠서 결을 살펴요';
      if(q.kind==='ember'&&H.METHOD[out]==='bowl')continue;
      if(serving.test(q.kind)){
        // Leave a brief parching shot intact, never carry it to the table.
        delete q.puffs;delete q.fire;delete q.loop;
        if(q.snd)q.snd=q.snd.filter(s=>!/steam|fire|bubble|sizz/.test(s[1]));
      }
    }
    q.serving=t;
    result.push(q);
  }
  return result;
};
})(window.G);
