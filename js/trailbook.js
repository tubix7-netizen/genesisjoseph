/* 약속의 길 · 관찰 수첩. Keep a time and a location, never a pointer to
 * the roaming animal. A track is a separate record, not a sighting. */
'use strict';
(function(G){
const g=G.Game,U=G.UI,R=G.Regard,St=G.Stalk;
if(!R||!R.NOTE||!U||/[?&]regard=0\b/.test(location.search))return;
const T=G.TrailBook={},P=g.P,S=()=>g.S(),N=R.NOTE;
Object.assign(N,{
  oryx:['오릭스','얼굴에 검고 흰 무늬가 있고 두 뿔이 뒤로 길게 뻗었어요. 멀리서 뿔의 각도를 살펴보세요.'],
  wgoat:['들염소','바위 곁에서 뿔이 휘는 모양과 턱밑의 털을 살펴보세요. 발굽 둘로 바위 모서리를 딛고 서요.'],
  ostrich:['타조','발가락이 둘이에요. 긴 다리로 달릴 때 날개를 펼쳐 몸의 균형을 잡아요.'],
  dove:['비둘기','접은 날개에 짙은 띠가 보여요. 마당에 내려앉아 낟알을 쪼다가 발소리가 나면 무리 지어 날아요.']
});
const words={clear:'맑음',rain:'비',storm:'장대비',dust:'모래바람',fog:'안개',cloudy:'흐림',wind:'바람'};
const actions={quiet:'가만히 쉬는 중',walk:'걷는 중',feed:'먹이를 찾는 중',watch:'주위를 살피는 중',drink:'물을 마시는 중',
  flight:'나는 중',run:'달리는 중',startle:'달아나는 중',sleep:'자는 중',swim:'헤엄치는 중',alarm:'경계하는 중'};
const signs={bite:'뜯긴 풀',hair:'가시 끝의 털',plume:'깃털',dug:'파헤친 흙',bed:'누운 자리',
  paw:'발바닥 자국',hoof:'갈라진 굽 자국',round:'둥근 발자국',hare:'엇갈린 뒷발',bird:'새 발자국',two:'두 발가락 자국',web:'물갈퀴 자국',drag:'끌린 자국'};
const direction=['남','남동','동','북동','북','북서','서','남서'];
const name=sp=>sp==='hound'?'사냥개':N[sp]?.[0]||'짐승';
const act=o=>o?.fly?'flight':o?.sleep||o?.rig?.snooze>.81?'sleep':o?.rig?.am?.key==='L'?'quiet':o?.swim||o?.rig?.paddle>.55?'swim':
  o?.st==='eco'&&o.em==='drink'&&o.speed<.15?'drink':
  o?.st==='eco'&&o.em==='rest'?'quiet':
  o?.st==='flee'||o?.st==='eco'&&(o.em==='prey'||o.em==='scare')?'startle':
  o?.st==='chase'||o?.alert>.66?'alarm':o?.watch||o?.alert>.28?'watch':
  o?.graze||o?.st==='graze'||o?.rig?.kg>.45?'feed':o?.st==='drink'?'drink':(o?.speed||0)>3?'run':
  (o?.speed||0)>.17||o?.walk||o?.st==='walk'?'walk':'quiet';
T.behavior=(o,action)=>actions[action||act(o)];
const printDir=f=>direction[(Math.round(f*4/Math.PI)%8+8)%8];
T.dir=printDir;
T.sign=q=>signs[q.hurt?'drag':q.k]||'발자국';
const item=(tag,cl,text)=>{
  const e=document.createElement(tag);if(cl)e.className=cl;
  if(text)e.textContent=text;return e;
};
const btn=(text,cl,click)=>{const b=item('button',cl,text);b.type='button';b.onclick=click;return b;};
function knownPlace(x,z){
  const s=S();let near=46,title='';
  for(const p of g.EP().places||[]){
    const d=Math.hypot(p.x-x,p.z-z);
    if(d<near&&(!p.when||p.when(s))&&(!U.placeKnown||U.placeKnown(p,s)==='seen')){
      near=d;title=p.n;
    }
  }
  return title;
}
function stamp(x,z){
  const s=S(),w=G.Weather?.kind?.(s);
  return {x:Math.round(x*10)/10,z:Math.round(z*10)/10,d:s.day,
    t:Math.floor((s.time%24)*60),site:knownPlace(x,z),w:words[w]?w:''};
}
function when(q){
  return [q.d+'일째',Math.floor(q.t/60)+'시 '+String(q.t%60).padStart(2,'0')+'분',words[q.w],q.site].filter(Boolean).join(' · ');
}
const journal=()=>S().watch||(S().watch={});
const normalize=sp=>({ram:'sheep',lamb:'sheep',ox:'cow',calf:'cow',bull:'cow',hound:'dog'})[sp]||sp;
const belongs=()=>g.EP()===G.EP.joseph&&Math.abs(P.x)<1000&&Math.abs(P.z)<1000;
const valid=p=>p&&Number.isFinite(p.x)&&Number.isFinite(p.z);
T.observe=function(sp,o,add=true){
  const k=normalize(sp);
  if(!belongs()||!valid(o)||!N[k])return false;
  if(add)R.note(k);
  const rec=journal()[k];if(!rec)return false;
  const a=o.subject||o;
  const type=sp==='hound'||a.sp==='hound'||a.mesh?.species==='hound'?'hound':k;
  const q=stamp(o.x,o.z);
  q.a=o.behavior||act(a);q.model=type;
  const bones=o.sk?.bones||a.rig?.bones;
  const meters=bones?Math.hypot(bones[0],bones[1],bones[2]):a.scale;
  if(Number.isFinite(meters)&&meters>.25&&meters<2.4)q.scale=Math.round(meters*1000)/1000;
  q.dist=Math.round(Math.hypot(o.x-P.x,o.z-P.z));
  rec.last=q;
  if(!rec.first)rec.first=q;
  rec.beh=rec.beh||[];if(!rec.beh.includes(q.a))rec.beh.push(q.a);
  if(k==='dog'){rec.breeds=rec.breeds||[];if(!rec.breeds.includes(type))rec.breeds.push(type);}
  const trail=S().flags.fieldTracks?.[k];
  if(trail&&T.follow&&T.follow.sp===k&&T.follow.id!=null&&T.follow.id===a.id&&St.T-T.follow.at<=79){
    rec.followed=true;
    T.follow=null;
  }
  return true;
};
T.follow=null;
T.track=function(q,clue){
  if(!belongs()||!q||!valid(q)||!N[q.sp])return;
  const F=S().flags,r=F.fieldTracks||(F.fieldTracks={});
  const pt=stamp(q.x,q.z),age=St.T-q.t;
  pt.kind=clue?.k||(q.hurt?'drag':q.k);pt.to=printDir(q.f);
  pt.age=age<25?0:age<70?1:2;
  const old=r[q.sp];
  pt.found=[...new Set([...(old?.found||[]),pt.kind])].slice(-5);
  r[q.sp]=pt;
  T.follow={id:q.a,sp:q.sp,i:q.i,at:St.T,k:pt.kind};
};
const spotted=(k,q)=>({sp:k,x:q.x,z:q.z,n:name(q.model||k)+(lastParticle(name(q.model||k))?'을':'를')+' 본 곳',
  text:when(q)+' · '+(actions[q.a]||'관찰')+'  /  그때의 자리예요. 짐승은 이동해요.'});
function lastParticle(w){const v=w.charCodeAt(w.length-1)-44032;return v>=0&&v%28!==0;}
const signAt=(k,q)=>({sp:k,x:q.x,z:q.z,n:name(k)+' 흔적',text:when(q)+' · '+(signs[q.kind]||'발자국')+' · '+q.to+'쪽으로 이어졌어요.'});
T.points=s=>{
  const list=[],tracks=s.flags.fieldTracks||{};
  for(const k of Object.keys(N)){
    const r=s.watch?.[k]?.last;
    if(valid(r))list.push(spotted(k,r));
    const q=tracks[k];
    if(valid(q)&&(!valid(r)||q.d>r.d||q.d===r.d&&q.t>r.t||Math.hypot(q.x-r.x,q.z-r.z)>8))list.push(signAt(k,q));
  }
  return list;
};
function show(p){
  if(!belongs()){U.status('wakeForMap','꿈속이에요','깨어난 뒤 지도를 펼쳐 보세요');return;}
  G.Scout?.stop(true);R.close();U.closePanel();
  U.bigMap();G.FieldMap?.point(p);
}
T.show=(k)=>{const rec=journal()[normalize(k)]?.last;if(rec)show(spotted(normalize(k),rec));};
function keyTime(q){return q?q.d*1440+q.t:0;}
const home='sheep goat cow donkey camel horse dog cat'.split(' ');
const group=sp=>home.includes(sp)?'camp':G.BEAST_DEF[sp]?.bird?'birds':'field';
const getHistory=()=>Object.keys(N).sort((a,b)=>keyTime(journal()[b]?.last)-keyTime(journal()[a]?.last));
const brief=(q)=>[q.to+'쪽',...q.found.map(s=>signs[s]||'자국')].join(' · ');
function card(k,r,t){
  const a=item('article','folioStudy');
  const p=r.last,sp=p?.model==='hound'?'hound':k;
  const fig=item('figure','folioFigure'),cv=item('canvas');
  fig.append(cv);cv.setAttribute('aria-label',name(sp)+' 옆모습');a.append(fig);
  const caption=cv.caption=item('figcaption','folioMeasure');fig.append(caption);
  const nav=item('div','folioCompare');fig.append(nav);
  const renderPlate=z=>{
    cv.animalName=name(z);cv.setAttribute('aria-label',name(z)+' 옆모습');
    cv.animalScale=p?.model===z?p.scale||1:1;
    G.drawPlate?.(cv,z);
  };
  renderPlate(sp);
  const size=btn('요셉과 나란히','folioScale',()=>{
    cv.together=!cv.together;
    size.textContent=cv.together?'가까이 보기':'요셉과 나란히';
    size.setAttribute('aria-pressed',String(cv.together));
    renderPlate(cv.species||sp);
  });
  size.setAttribute('aria-pressed','false');nav.append(size);
  const heading=item('header','folioHead');heading.append(item('b','',name(sp)),item('span','',r.n+'회 관찰'));
  a.append(heading,item('p','',N[k][1]));
  if(k==='dog'&&r.breeds?.length===2){
    const b=btn('다른 개 보기','folioOther',()=>{
      const z=cv.dataset.hound==='1'?'dog':'hound';
      cv.dataset.hound=String(+(z==='hound'));renderPlate(z);
      heading.firstElementChild.textContent=name(z);
    });
    cv.dataset.hound=String(+(sp==='hound'));nav.append(b);
  }
  const info=item('div','folioDetails');
  if(r.beh?.length)info.append(item('small','',r.beh.map(x=>actions[x]).filter(Boolean).join(' / ')));
  if(r.followed)info.append(item('small','folioPath','흔적을 따라 만났어요'));
  if(t)info.append(item('small','',brief(t)));
  if(valid(p)){
    info.append(item('small','',when(p)));
    info.append(btn('마지막으로 본 곳  ↗','folioRoute',()=>show(spotted(k,p))));
  }else info.append(item('small','',r.d+'일째에 처음 만났어요'));
  a.append(info);return a;
}
T.render=body=>{
  const w=journal(),tracks=S().flags.fieldTracks||{},all=getHistory(),got=all.filter(k=>w[k]),signsSeen=all.filter(k=>valid(tracks[k]));
  const items=Object.keys(R.THING).filter(k=>w[k]);
  const top=item('div','folioTop'),nav=item('nav','folioTabs'),box=item('div','folioGrid');
  top.append(item('b','',`관찰 수첩　${got.length} / ${all.length}`),
    btn('멀리 보기','folioLook',()=>{U.closePanel();G.Scout?.open();}));
  body.replaceChildren(top);
  if(!got.length && !G.Scout?.on && U.firstLesson('watchZoom'))
    body.append(item('p','folioHelp',U.isDesk()?'Z로 멀리 보기':'작은 지도를 길게 누르면 멀리 볼 수 있어요.'));
  body.append(nav,box);
  const tabs=[['all','최근 관찰'],['prints','흔적'],['camp','마을'],['field','들짐승'],['birds','새'],['things','물건']];
  const draw=sel=>{
    for(const q of nav.children)q.setAttribute('aria-pressed',String(q.dataset.sel===sel));
    box.replaceChildren();
    if(sel==='things'){
      for(const k of items){
        const a=item('article','folioStudy folioItem');
        a.append(item('b','',R.THING[k][0]),item('p','',R.THING[k][1]));box.append(a);
      }
    }else if(sel==='prints'){
      for(const k of signsSeen.sort((a,b)=>keyTime(tracks[b])-keyTime(tracks[a]))){
        const q=tracks[k],a=item('article','folioStudy folioItem');
        a.append(item('b','',name(k)+' 흔적'),item('p','',brief(q)),
          item('small','',when(q)),btn('흔적이 있던 곳  ↗','folioRoute',()=>show(signAt(k,q))));box.append(a);
      }
    }else {
      for(const k of got)if(sel==='all'||group(k)===sel)box.append(card(k,w[k],tracks[k]));
    }
    if(!box.children.length){
      const msg={things:'우물이나 화덕 곁에서 행동을 길게 누르고 살펴보세요.',
        prints:'들판에서 몸을 낮추고 발자국이나 깃털이 있는 곳을 살펴보세요. 발자국을 읽으면 바람과 진행 방향이 나타나요.',
        camp:'장막 곁의 양과 염소, 도성 장터의 고양이를 찾아보세요.',
        field:'지도에서 서식지를 찾아보고 바람을 안고 천천히 다가가세요.',
        birds:'큰 물을 따라 걷거나 곡식이 있는 마당에서 잠시 기다려 보세요.'};
      const tip=msg[sel] && U.firstLesson(sel==='things'?'regard':'folio/'+sel);
      box.append(item('p','folioEmpty',tip?msg[sel]:'아직 기록이 없어요.'));
    }
  };
  for(const [k,label] of tabs){
    const b=btn(label,'',()=>draw(k));b.dataset.sel=k;nav.append(b);
  }
  draw(got.length?'all':signsSeen.length?'prints':'all');
};
if(St){
  const reset=St.reset;
  St.reset=function(){T.follow=null;return reset.apply(this,arguments);};
}
})(window.G);
