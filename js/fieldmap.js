/* 약속의 길 · 여정 지도
   The register is built from this save's places, real thresholds and active
   hunting grounds. Route legs live on the existing waypoint so that changing
   quests, loading another slot or cancelling a route has one source of truth. */
'use strict';
(function(G){
const {Game:g,UI,QuestMap:Q,Homes:H} = G, S=()=>g.S(), $=k=>document.getElementById(k);
const root=$('bigmap'), board=root.querySelector('.bm'), cv=$('bmC'), foot=board.querySelector('.bm-foot');
if(!board||!Q)return;
const F=G.FieldMap={active:false};
const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z), P=g.P;
const esc=t=>String(t??'').replace(/[<>&"']/g,c=>({'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;',"'":'&#39;'}[c]));
const iconPath={
  search:'M17 17l5 5 M19 11a8 8 0 1 1-16 0 8 8 0 1 1 16 0',
  compass:'M12 2v3m0 14v3M2 12h3m14 0h3 M20 12a8 8 0 1 1-16 0 8 8 0 1 1 16 0M12 10v4m-2-2h4',
  route:'M6 16a3 3 0 1 1 0 6 3 3 0 1 1 0-6M18 2a3 3 0 1 1 0 6 3 3 0 0 1 0-6M9 19h8a3.5 3.5 0 0 0 0-7H7a3.5 3.5 0 0 1 0-7h8',
  map:'M2 5l7-2 6 2 7-2v16l-7 2-6-2-7 2zM9 3v16m6 2V5',
  house:'M2 11L12 3l10 8M5 10v11h14V10M10 21v-8h4v8',
  key:'M3 8a5 5 0 1 0 10 0A5 5 0 1 0 3 8M12 12l9 9m-5-5 3-3m0 6 3-3',
  shop:'M4 3h16l2 6c0 4-5 4-5 1 0 3-5 3-5 0 0 3-5 3-5 0 0 3-5 3-5-1zM5 13v8h14v-8m-10 8v-6h6v6',
  tent:'M3 20L14 3M21 20L10 3M2 20h20M8 20l4-8 4 8',
  well:'M12 2C8 9 5 11 5 15a7 7 0 1 0 14 0C19 11 16 9 12 2zM9 14q-1 3 2 4',
  fire:'M10 2c11 8 12 19 2 20C3 22 1 14 7 8l3 4c2-4 2-6 0-10zM9 20q-1-3 4-7 3 5 1 7',
  paw:'M4 18q8-14 16 0c1 6-6 2-8 2s-9 4-8-2zM4 8a1.5 2.2 0 1 0 0 4.4A1.5 2.2 0 1 0 4 8M9 3a1.6 2.6 0 1 0 0 5.2A1.6 2.6 0 1 0 9 3M15 3a1.6 2.6 0 1 0 0 5.2A1.6 2.6 0 1 0 15 3M20 8a1.5 2.2 0 1 0 0 4.4A1.5 2.2 0 1 0 20 8',
  note:'M5 3h14v19l-7-5-7 5z', mark:'M12 22S4 14 4 10a8 8 0 1 1 16 0c0 4-8 12-8 12z M15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
  star:'M12 2l3 7h7l-5.5 5 2 7-6.5-4-6.5 4 2-7L2 9h7z',
  x:'M5 5l14 14M5 19L19 5', up:'M5 12l7-7 7 7M12 5v15', down:'M5 12l7 7 7-7M12 19V4',
  edit:'M3 21l1-6L17 2l5 5-13 13zM14 5l5 5M4 15l5 5',
  loom:'M4 3v18M20 3v18M4 6h16M4 17h16M8 6v11M12 6v11M16 6v11M4 12h16',
  atlas:'M4 9V4h5m6 0h5v5M4 15v5h5m6 0h5v-5M8 12h8',
  water:'M2 8Q5 5 8 8t6 0q3-3 8 0M2 14q3-3 6 0t6 0q3-3 8 0M2 20q3-3 6 0t6 0q3-3 8 0'
};
const glyph=id=>`<svg class="fmGlyph" viewBox="0 0 24 24" aria-hidden="true"><path d="${iconPath[id]||iconPath.mark}"/></svg>`;
const paths=Object.fromEntries(Object.entries(iconPath).map(([k,d])=>[k,new Path2D(d)]));
const palette={fire:'#9d3b18',well:'#1e6575',house:'#594132',shop:'#155452',tent:'#8b471b',note:'#902843',paw:'#46622c',star:'#885115',loom:'#762f43',key:'#5c3347',water:'#1e6575'};
const categories={all:'전체',place:'지명',world:'생활',trade:'가게·공용',home:'민가',wild:'사냥터',quest:'이야기·부탁',pin:'책갈피'};
const labels={city:'왕의 도성',west:'서쪽 마을',south:'남쪽 마을',pyr:'피라미드 일꾼 마을',fish:'갈대 어촌',jhouse:'총리의 집',keeperH:'왕의 옥'};
const kinds={well:'우물',fire:'모닥불',shop:'가판대',bed:'잠자리',loom:'베틀'};
const vendor={grain:'곡물',herb:'약초',fruit:'과일',fish:'생선',meat:'고기'};
const size=()=>matchMedia('(min-width:910px) and (min-height:570px)').matches;
const paperSound=()=>G.Audio&&G.Audio.sfx('page',{vol:.42});
const box=(tag,id,cls='',html='')=>{const el=document.createElement(tag);el.id=id;el.className=cls;el.innerHTML=html;return el;};
const btn=(id,sign,txt,label)=>`<button id="${id}" aria-label="${label||txt}">${sign?glyph(sign):''}${txt}</button>`;
const tools=box('div','fmTools','',btn('fmFind','search','찾기','지도에서 장소 찾기')+btn('fmPlan','route','경로','여행 경로'));
board.insertBefore(tools,cv);
tools.append($('qmChips'));
const panel=box('section','fmPanel','',`<div class="fmRow"><h4 id="fmHead">장소 찾기</h4>${btn('fmFold','x','','목록 접기')}</div>
 <div id="fmSearch"><label>${glyph('search')}<input autocomplete="off" maxlength="40" type="search" id="fmQuery" aria-label="장소·인물·동물 검색" placeholder="장소, 인물, 동물 찾기"></label>
 <div id="fmCats">${Object.entries(categories).map(([k,t])=>`<button data-cat="${k}">${t}</button>`).join('')}</div></div>
 <div id="fmStat"></div><div id="fmItems"></div><div id="fmEnd"></div>`);
panel.setAttribute('aria-labelledby','fmHead');
const card=box('section','fmCard'), brief=box('div','fmBrief');
card.setAttribute('aria-label','선택한 위치');
card.setAttribute('aria-live','polite');
card.hidden=panel.hidden=true;
board.append(panel,card,brief);
$('bmMe').innerHTML=glyph('compass')+'내 위치';
$('bmClr').textContent='지우기';
$('bmZi').textContent='＋';
$('bmZo').textContent='－';
$('bmMe').insertAdjacentHTML('afterend',btn('fmFit','atlas','전역','지도 전체 보기'));
const query=$('fmQuery'), items=$('fmItems');
let BM,zoom,category='all',tab='',list=[],sel=null,hit=[],editing=false,extras=[],courseKey='',notes=[],dirty=false;
const inside=(x,y,b)=>x>=b[0]&&y>=b[1]&&x<=b[2]&&y<=b[3];
const rectOverlap=(b,b2)=>!(b[2]<b2[0]||b[3]<b2[1]||b[0]>b2[2]||b[1]>b2[3]);
const visible=p=>(category==='all'||p.cat===category);
const fit=(a,b)=>Math.abs(a.x-b.x)+Math.abs(a.z-b.z)<.1;
const dest=p=>({x:p.x,z:p.z,n:p.n,r:p.r||3,field:true,...(p.q?{npc:p.npc,q:p.q}:{})});
const route=()=>{const wp=S().wp;return wp?[wp,...(wp.stops||[])]:[];};
const anchor=a=>({...dest(a[0]),...(a.length>1?{stops:a.slice(1).map(dest)}:{})});
const dir=(p,a=P)=>['북','북동','동','남동','남','남서','서','북서'][(Math.round(Math.atan2(p.x-a.x,a.z-p.z)*4/Math.PI)+8)%8];
const howFar=(p,a=P)=>dist(p,a)<2?'이곳':`${dir(p,a)} · ${Math.round(dist(p,a))}걸음`;
const compact=t=>String(t||'').normalize().toLowerCase().replace(/\s/g,'');
const paintStyle=p=>`style="--fmInk:${palette[p.cat==='pin'?'note':p.ic]||'#67412a'}"`;
const badge=p=>`<i ${paintStyle(p)}>${glyph(p.ic)}</i>`;
const freshInk=()=>{notes=(S().flags.mapPins||[]).filter(p=>Number.isFinite(p.x)&&Number.isFinite(p.z));};
function collect(){
  const s=S(),E=g.EP(),K=s.flags.mapKnown||{},W=g.W(),D=[];
  const add=(cat,ic,n,x,z,zone='',info='',more={})=>{
    if(!Number.isFinite(x+z)||Math.max(Math.abs(x),Math.abs(z))>W.half)return;
    const o={cat,ic,n,x,z,zone,info,...more};o.d=dist(o,P);D.push(o);
  };
  const known=(id,p,r)=>K[id]==='seen'||dist(p,P)<r;
  const seen=[];
  for(const p of E.places||[]){
    const q=UI.placeKnown?UI.placeKnown(p,s):'seen';
    if(!q||p.when&&!p.when(s))continue;
    if(q==='seen')seen.push(p);
    const onChart=p.cavern && q==='heard' && (s.flags.mapP?.[p.cavern]||p.cavern==='hidden');
    add('place','map',p.n,p.x,p.z,q==='seen'?'가 본 곳':onChart?'동굴 지도':'들은 곳',q==='heard'&&!onChart?'소문을 들었어요. 가까이 가면 지명 옆의 물음표가 사라져요.':'',{r:5,place:true});
  }
  for(const p of E.places2||[]){
    const yes=s.flags.found?.[p.id];
    if(yes||s.flags.heard?.[p.id])add('place','star',p.n,p.x,p.z,yes?'찾은 장소':'소문',yes?p.d:'가까이 다가가 살펴보세요.',{r:5});
  }
  const region=p=>{const n=seen.reduce((a,v)=>dist(v,p)<(a?dist(a,p):50)?v:a,null);return n?n.n:'';};
  for(const v of H?.allV?.()||[]){
    const name=labels[v.id]||v.n||'마을';
    if(!known(name,v,25))continue;
    v.homes.forEach((_,i)=>{
      const d=H.door(v,i),h=H.describe(v,i);
      if(!d||!h)return;
      if(v.retreat) {
        const found=s.flags.retreats?.[v.id];
        add('world','house',v.n,d.fx,d.fz,'세겜 옛길',
          found?'한번 살펴본 빈집이에요.':'한동안 사람이 살지 않은 집이에요. 문을 밀고 들어갈 수 있어요.',
          {r:2,sub:found?'살펴봄':'빈집',door:H.doors.threshold(d)});
        return;
      }
      const priv=h.kind==='private',mine=h.kind==='mine',night=s.time%24>=21||s.time%24<6;
      add(priv?'home':mine?'world':'trade',priv?'house':mine?'key':'shop',h.title,d.fx,d.fz,name,
        priv?(night?'한밤에는 문을 열어 주지 않아요. 아침에 다시 찾아오세요.':'노크하고 주인이 문을 열어 주면 들어가세요. 저녁 무렵엔 가족이 모여요.'):mine?'요셉의 집이에요. 문을 열고 들어갈 수 있어요.':'가게나 함께 쓰는 곳이에요. 문을 바로 열 수 있어요.',
        {r:1.9,sub:priv?'노크':mine?'내 집':'공용',door:H.doors.threshold(d)});
    });
  }
  for(const [x,z,a,k,kind] of E.tents||[]){
    const regionName=kind==='brothers'?'도단':'헤브론 골짜기';
    if(!known(regionName,{x,z},23)||kind==='loom'||kind==='bread')continue;
    add('world','tent',{jacob:'야곱의 장막',bed:'요셉의 장막',brothers:'형들의 장막'}[kind]||'장막',
      x+Math.sin(a)*k*1.45,z+Math.cos(a)*k*1.45,regionName,'열린 장막 안에 걸어 들어갈 수 있어요.',{r:2});
  }
  for(const t of E.stations||[]){
    if(!kinds[t.type])continue;
    const heb=t.id==='loomHeb'||t.id==='ovenHeb';
    if(!heb&&t.id!=='ovenCity'&&t.on&&!t.on(s,g))continue;
    const area=region(t);
    if(!(area||dist(P,t)<28||heb&&K['헤브론 골짜기']==='seen')||/^fB_/.test(t.id))continue;
    const type=t.type;
    const n=t.id==='ovenCity'?'도성 빵마당':t.oven?'빵 굽는 화덕':type==='shop'?((vendor[(t.id.split('_')[1]||'').replace(/[WS]$/,'')]||'장터')+' 가판대'):kinds[type];
    const text=t.id==='ovenCity'?'장터 남쪽의 두 화덕. 새벽과 오후에는 이네트가 빵을 만들어요.':type==='well'?'물을 긷고 물가죽을 채워요.':type==='fire'?'재료를 골라 요리하고 불가에서 쉬어요.':type==='loom'?'실을 걸고 천을 짜요.':type==='bed'?'잠을 청해요.':'시장 물건을 사고팔 수 있어요.';
    add(type==='shop'?'trade':'world',type==='bed'?'tent':type,n,t.x,t.z,area,text,{r:2.1});
  }
  const species=G.Combat?.WILD||{};
  for(const z of E.wildZones||[]){
    if(z.on&&!z.on(s,g))continue;
    const names=(z.sp||[]).map(a=>species[a[0]]?.n).filter(Boolean);
    if(!names.length)continue;
    const zoneName=region(z)||'들판', title=names.slice(0,2).join(' · ');
    add('wild','paw',title+' 서식지',z.x,z.z,zoneName,names.join(' · '),{rad:z.r,r:Math.max(6,z.r*.68),species:names});
  }
  if(G.TrailBook?.points) for(const p of G.TrailBook.points(s))add('wild','paw',p.n,p.x,p.z,'관찰 기록',p.text,{r:4,last:true});
  for(const q of Q.list())add('quest','star',q.t,q.x,q.z,q.who||'이야기',q.d,{quest:q});
  notes.forEach((p,i)=>add('pin',paths[p.ic]?p.ic:'note',p.n,p.x,p.z,'내 책갈피',p.note||'',{pin:i,r:2.5}));
  list=D.sort((a,b)=>a.d-b.d);
  list.forEach((p,i)=>{p.i=i;p.index=compact([p.n,p.zone,p.sub,p.info,categories[p.cat]].join(' '));});
}


function showTab(next,stay=false){
  tab=next;
  panel.hidden=!next;
  board.classList.toggle('fmHasPanel',!!next);
  $('fmFind').setAttribute('aria-expanded',next==='find');
  $('fmPlan').setAttribute('aria-expanded',next==='plan');
  $('fmHead').textContent=next==='plan'?'여행 경로':'장소 찾기';
  $('fmSearch').hidden=next!=='find';
  if(next){
    if(!size()&&!stay)dismiss();
    if(!stay)items.scrollTop=0;
    renderList();
  } else query.blur();
  if(BM)BM.hits=[];
}
function classify(k){
  category=k;
  if(k!=='quest')Q.close();
  if(sel&&k!=='all'&&sel.cat!==k)dismiss();
  if(k==='wild'&&BM.k>4.4)zoom(3.6);
  items.scrollTop=0;
  renderList();footer();
}
function renderList(){
  if(!tab)return;
  const stat=$('fmStat'),end=$('fmEnd');
  if(tab==='plan'){
    const a=route();
    stat.textContent=`${a.length} / 6곳`;
    let from=P;
    items.innerHTML=a.length?a.map((p,i)=>{
      const row=`<div class="fmStop"><button data-view="${i}" class="fmPlace"><i>${i+1}</i><span>${esc(p.n)}<small>${howFar(p,from)}</small></span></button><div class="fmStep">${i?`<button data-up="${i}" aria-label="앞으로 옮기기">${glyph('up')}</button>`:''}${i+1<a.length?`<button data-down="${i}" aria-label="뒤로 옮기기">${glyph('down')}</button>`:''}<button data-out="${i}" aria-label="경로에서 빼기">${glyph('x')}</button></div></div>`;
      from=p;return row;
    }).join(''):(F.explainPlan??=UI.firstLesson('routePlan'))?
        '<p>첫 목적지를 고른 뒤 다음 장소에서 <b>경로에 추가</b>를 누르세요.</p>':
        '<p>정한 목적지가 없어요.</p>';
    end.innerHTML=`<button data-add="1">＋ 장소 찾기</button>${a.length?'<button data-fit="1">경로 한눈에</button>':''}`;
    return;
  }
  const term=compact(query.value);
  const visibleRows=list.filter(o=>visible(o)&&(!term||o.index.includes(term)));
  for(const b of $('fmCats').children)b.setAttribute('aria-pressed',b.dataset.cat===category);
  stat.textContent=`가까운 순  ·  ${visibleRows.length}곳`;
  items.innerHTML=visibleRows.length?visibleRows.map(p=>`<button data-i="${p.i}" class="fmPlace" aria-pressed="${!!(sel&&sel===p)}">${badge(p)}<span>${esc(p.n)}<small>${esc([p.zone,p.sub].filter(Boolean).join(' · '))}</small></span><em>${Math.round(p.d)}걸음</em></button>`).join(''):`<p>${category==='pin'&&!term?'지도를 길게 누르고 이름을 적어 두세요. 다음 여행에도 그 자리를 찾을 수 있어요.':term?'검색한 곳이 없어요. 지명이나 사람 이름의 일부로 찾아보세요.':'아직 알려진 곳이 없어요. 가까이 가거나 이야기를 들으면 지도에 기록돼요.'}</p>`;
  end.innerHTML=category==='all'&&!term?`<span>${S().flags.mapPins?.length||0} / 24 책갈피</span>`:'<button data-reset="1">전체 보기</button>';
}
function footer(){
  const a=route();
  $('bmClr').hidden=!a.length;
  $('fmPlan').innerHTML=glyph('route')+'경로'+(a.length?' '+a.length:'');
  const s=category==='all'?'':categories[category];
  $('fmFind').innerHTML=glyph('search')+(s||'찾기');
  const fmOn=s||query.value;
  $('fmFind').classList.toggle('fmActive',!!fmOn);
  const tip=s?`<button data-reset="1">${esc(s)} ${glyph('x')}</button>`:'';
  if(a.length)F.explainPin=F.explainPlan=false;
  let text=a.length?`${a.length>1?'첫째 길 · ':''}${esc(a[0].n||'표시한 곳')} · ${Math.round(dist(P,a[0]))}걸음`:F.explainPin?'누르면 길 안내  ·  길게 누르면 책갈피':'';
  brief.innerHTML=tip+`<span>${text}</span>`;
  brief.hidden=(!tip&&!text)||!card.hidden||!!Q.sel;
}
const short=()=>!size();
function rowAction(k,t,kind=''){
  return `<button data-do="${k}" class="${kind}">${t}</button>`;
}
function detail(){
  if(!sel){card.hidden=true;footer();return;}
  const p=sel, a=route(),at=a.findIndex(o=>fit(o,p)),saved=p.pin!==undefined;
  let actions=at<0?rowAction('go',a.length?'여기만 안내':'안내 시작','primary')+(a.length&&a.length<6?rowAction('append','경로에 추가'):''):
    rowAction('done',at===0?'안내 중':'경유지 '+(at+1),'primary')+(a.length>1?rowAction('steps','경로 편집'):'');
  actions+=rowAction('note',glyph(saved?'edit':'note')+(saved?'수정':'책갈피'));
  card.innerHTML=`<div class="fmInfo">${badge(p)}<div><small>${esc([p.zone,p.sub,howFar(p)].filter(Boolean).join(' · '))}</small>
  <strong>${esc(p.n)}</strong>${p.info?`<span>${esc(p.info)}</span>`:''}</div>
  <button data-do="back" aria-label="정보 접기">${glyph('x')}</button></div>
  <div class="fmAct">${actions}</div>`;
  card.hidden=false;
  editing=false;
  footer();
}
function dismiss(){
  if(editing&&document.activeElement?.blur)document.activeElement.blur();
  editing=false;sel=null;
  card.hidden=true;card.replaceChildren();
  footer();
}
function view(p,center,write=false){
  if(short())showTab('');
  if(p.quest){Q.open(p.quest,true);return;}
  Q.close();sel=p;editing=false;
  if(write)setRoute([p]);else detail();
  if(center){
    BM.cx=p.x;BM.cz=p.z;
    const k=p.rad?Math.min(cv.clientWidth,cv.clientHeight)/(p.rad*3.1):p.door?15:p.place?4.7:9;
    zoom(k);BM.hits=[];
  }
  if(tab==='find')for(const b of items.querySelectorAll('[data-i]'))b.setAttribute('aria-pressed',Number(b.dataset.i)===p.i);
}
function writeNote(){
  if(!sel)return;
  if(sel.pin===undefined&&notes.length>=24){UI.toast('책갈피가 가득 찼어요. 하나를 지우고 다시 적어 주세요.');return;}
  if(short())showTab('');
  const p=sel, old=notes[p.pin], types=['note','fire','well','paw','tent','shop','star'];
  let init=old?.ic||(types.includes(p.ic)?p.ic:'note');
  editing=true;card.hidden=false;
  card.innerHTML=`<form id="fmNote"><div class="fmRow"><h4>${old?'책갈피 수정':'새 책갈피'}</h4><button type="button" data-do="cancel" aria-label="취소">${glyph('x')}</button></div>
  <div id="fmTypes">${types.map((ic,i)=>`<button type="button" aria-label="${['기록','불','물','동물','장막','가게','별'][i]}" aria-pressed="${init===ic}" data-type="${ic}">${glyph(ic)}</button>`).join('')}</div>
  <input id="fmName" maxlength="21" autocomplete="off" aria-label="책갈피 이름" placeholder="이름을 적어 주세요" value="${esc(p.n==='표시한 곳'?'':p.n)}">
  <input id="fmMemo" maxlength="60" aria-label="메모" placeholder="메모 (선택)" autocomplete="off" value="${esc(old?.note)}">
  <div class="fmAct">${old?'<button data-do="erase" type="button">삭제</button>':''}<button class="primary" type="submit">저장</button></div></form>`;
  $('fmNote').onsubmit=e=>{
    e.preventDefault();
    const field=$('fmName');
    const data={x:p.x,z:p.z,n:field.value.trim()||'책갈피 '+((p.pin??notes.length)+1),note:$('fmMemo').value.trim(),ic:card.querySelector('[data-type][aria-pressed="true"]').dataset.type};
    const i=p.pin??notes.length;
    notes[i]=data;F.explainPin=false;saveNotes();sel=list.find(x=>x.pin===i);detail();paperSound();
  };
  footer();
  if(!short())$('fmName').select();
}
function saveNotes(){
  S().flags.mapPins=notes.slice();
  dirty=true;
  collect();renderList();
}
function setRoute(a){
  const s=S();
  s.wp=a.length?anchor(a):null;
  dirty=true;
  Q.refresh();
  g.curTarget=g.target();
  UI.quest();detail();renderList();
  courseKey='';
  G.Audio?.sfx('click');
}
F.next=s=>{
  const next=s.wp.stops;
  s.wp=next.length?anchor(next):null;
  Q.refresh();
  if(s.wp){UI.toast('다음 목적지 · '+s.wp.n);G.Audio?.sfx('quest',{vol:.45});}
};
F.clear=()=>{dismiss();setRoute([]);};
function frameRoute(full=false){
  dismiss();Q.close();if(short())showTab('');
  const a=[P,...route()];
  if(full||a.length<2){BM.cx=BM.cz=0;zoom(0);return;}
  const x=a.map(p=>p.x),z=a.map(p=>p.z),x0=Math.min(...x),x1=Math.max(...x),z0=Math.min(...z),z1=Math.max(...z);
  BM.cx=(x0+x1)/2;BM.cz=(z0+z1)/2;
  zoom(Math.min((cv.clientWidth-75)/(x1-x0+1),(cv.clientHeight-80)/(z1-z0+1),14));
}
$('fmFit').onclick=()=>frameRoute(true);
$('fmFind').onclick=()=>{showTab(tab==='find'?'':'find');paperSound();};
$('fmPlan').onclick=()=>{showTab(tab==='plan'?'':'plan');paperSound();};
$('fmFold').onclick=()=>showTab('');
query.oninput=()=>{items.scrollTop=0;renderList();};
query.onkeydown=e=>{
  if(e.key==='Enter'&&!e.isComposing){e.preventDefault();query.blur();items.querySelector('button')?.click();}
  if(e.key==='Escape'){e.preventDefault();if(query.value){query.value='';renderList();}else query.blur();}
};
function onPanel(e){
  const b=e.target.closest('button');if(!b)return;
  const d=b.dataset;
  if(d.cat)classify(d.cat);
  if(d.i!==undefined)view(list[+d.i],true);
  if(d.reset){query.value='';classify('all');}
  if(d.fit)frameRoute();
  if(d.add){showTab('find');classify('all');}
  if(d.view!==undefined){
    const o=route()[+d.view];
    if(o)view(list.find(p=>fit(o,p)&&!p.quest)||{...o,ic:'mark'},true);
  }
  const a=route();
  for(const [key,delta] of [['up',-1],['down',1],['out',0]]){
    if(d[key]===undefined)continue;
    const i=+d[key];if(i>=a.length)break;
    const [o]=a.splice(i,1);
    if(delta)a.splice(i+delta,0,o);
    setRoute(a);break;
  }
}
panel.onclick=onPanel;brief.onclick=onPanel;
card.onclick=e=>{
  const b=e.target.closest('button');if(!b||!sel)return;
  if(b.dataset.type)for(const bt of card.querySelectorAll('[data-type]'))bt.setAttribute('aria-pressed',bt===b);
  switch(b.dataset.do){
    case 'back':dismiss();break;
    case 'cancel':detail();break;
    case 'note':writeNote();break;
    case 'erase':
      b.dataset.do='confirm';b.textContent='지울까요?';break;
    case 'confirm':notes.splice(sel.pin,1);dismiss();saveNotes();break;
    case 'done':$('bmX').click();break;
    case 'go':setRoute([sel]);break;
    case 'steps':showTab('plan');break;
    case 'append':if(route().length<6)setRoute([...route(),sel]);break;
  }
};
F.expand=()=>zoom(Math.max(7,BM.k*2.1));
F.cluster=()=>F.active&&category==='all';
F.open=(state,handle)=>{
  BM=state;zoom=handle;
  F.active=g.EP()===G.EP.joseph&&!g.EP().dlc&&P.x<1000;
  board.classList.toggle('fmOn',F.active);
  if(!F.active)return;
  F.explainPin=!route().length && !(S().flags.mapPins?.length) && UI.firstLesson('mapBookmark');
  dirty=false;category='all';hit=[];query.value='';BM.floor=.45;
  freshInk();collect();dismiss();
  showTab(size()?'find':'');footer();
};
F.point=(p,edit=false)=>{
  if(!F.active||!p||!Number.isFinite(p.x+p.z))return false;
  const q=list.find(t=>(p.place?t.place:t.last)&&fit(t,p)&&t.n===p.n)||{cat:'wild',ic:p.ic||'paw',x:p.x,z:p.z,
    n:p.n,zone:p.zone||'관찰 기록',info:p.text||'',d:dist(p,P),r:3,last:true};
  view(q,true);if(edit)writeNote();
  return true;
};
F.close=()=>{
  if(!F.active)return;
  F.active=false;F.explainPlan=null;F.explainPin=false;
  panel.hidden=card.hidden=true;
  query.blur();sel=null;list=[];extras=[];courseKey='';hit=[];BM=null;editing=false;
  if(dirty&&g.save)g.save(true);
};
F.here=()=>{if(F.active){dismiss();Q.close();if(short())showTab('');zoom(Math.max(BM.k,5));}};
F.quiet=()=>F.active&&category!=='all'&&category!=='quest'&&!Q.sel;
F.quest=()=>{if(!F.active)return;dismiss();if(short())showTab('');brief.hidden=true;};
F.pad=(x,z,factor,pick)=>{
  if(!F.active||!BM||editing)return;
  if(pick){F.tap(cv.clientWidth*.5,cv.clientHeight*.5,BM.cx,BM.cz,false);return;}
  if(x||z){
    if(sel)dismiss();
    if(short()&&tab)showTab('');
    BM.cx+=x/BM.k;BM.cz+=z/BM.k;
  }
  if(factor&&factor!==1)zoom(BM.k*factor);
};
F.padBack=()=>{
  if(!F.active)return false;
  if(editing)detail();
  else if(sel)dismiss();
  else if(tab&&short())showTab('');
  else return false;
  return true;
};
F.tap=(x,y,wx,wz,hold)=>{
  if(tab&&short()){showTab('');return true;}
  if(editing)return true;
  const label=BM.hits.find(({b})=>inside(x,y,b));
  let found,bd=17;
  for(const h of hit){
    const d=h.b&&inside(x,y,h.b)?0:Math.hypot(h.x-x,h.y-y);if(d<bd){found=h.o;bd=d;}
  }
  if(!label&&!found&&!hold&&UI.mapTap?.(x,y)){footer();return true;}
  if(Math.max(Math.abs(wx),Math.abs(wz))>g.W().half&&!found&&!label)return true;
  Q.close();
  let pl=label?list.find(p=>p.place&&p.n===label.p.n):found;
  if(!pl&&category==='all'&&!hold){
    const p={x:wx,z:wz};
    pl=list.filter(o=>o.place).sort((a,b)=>dist(a,p)-dist(b,p)).find(o=>dist(o,p)<9/BM.k+1);
  }
  const o=pl||{x:wx,z:wz,ic:'mark',n:'표시한 곳',zone:'직접 표시',r:3};
  view(o,false,!hold&&!S().wp);if(hold)writeNote();
  return true;
};


// Each additional leg uses the same cost field as walking. Solve only while the
// map is open, one small slice per frame. A dotted tail means no path was found.
function jobs(a){
  const key=a.map(o=>o.x.toFixed(2)+','+o.z.toFixed(2)).join('/');
  if(key!==courseKey){
    extras=[];
    for(let i=1;i<a.length;i++){
      const prev=a[i-1],to=a[i];
      extras.push({prev,to,job:G.Journey?.wayG(to.x,to.z,null,prev)});
    }
    courseKey=key;
  }
  const leg=extras.find(o=>o.job);
  if(!leg)return;
  const t=performance.now()+2.3;
  do{
    const r=leg.job.next();
    if(r.done){leg.path=r.value;leg.job=null;break;}
  }while(performance.now()<t);
}
function line(c,path,stroke,thick,dash){
  c.beginPath();
  for(const [x,y] of path)c.lineTo(x,y);
  c.setLineDash(dash);c.lineWidth=thick;c.strokeStyle=stroke;c.stroke();
}
function ring(c,x,y,r,fill,edge,b){
  c.beginPath();c.arc(x,y,r,0,Math.PI*2);
  if(fill){c.fillStyle=fill;c.fill();}
  if(edge){c.lineWidth=b;c.strokeStyle=edge;c.stroke();}
}
function stamp(c,x,y,o,r,number){
  const color=number?'#8c2922':palette[o.cat==='pin'?'note':o.ic]||'#734327';
  ring(c,x,y+1.6,r+1,'#4624125e');ring(c,x,y,r,color,'#fff1c1',1.75);
  ring(c,x,y,r+.95,null,'#4a2a1f',1);
  c.save();c.translate(x,y);
  if(number){c.font='bold '+(r*1.22)+'px sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillStyle='#fff6d3';c.fillText(number,0,.6);}
  else{
    const k=r/15;c.scale(k,k);c.translate(-12,-12);c.strokeStyle='#fff5da';c.lineWidth=2.1;c.lineJoin=c.lineCap='round';c.stroke(paths[o.ic]||paths.mark);
  }
  c.restore();
}
F.under=(c,sx,sz,k,w,h)=>{
  const a=route();jobs(a);
  c.save();c.lineJoin=c.lineCap='round';
  if(k>4.5)for(const p of list){
    const d=p.door;
    if(!d)continue;
    const x=sx(d.x),y=sz(d.z),z=2*d.depth,b=d.w,margin=(z+b)*k;
    if(x<-margin||y<-margin||x>w+margin||y>h+margin)continue;
    c.save();c.translate(x,y);c.rotate(-d.a);c.scale(k,k);
    // Roof coping, inner court and the opening over the door.
    c.lineWidth=.09;c.strokeStyle='#543726';c.fillStyle='#bd8d5b';
    c.fillRect(-b,-z,2*b,z);c.strokeRect(-b,-z,2*b,z);
    c.strokeStyle='#ffda99';c.strokeRect(.23-b,.23-z,2*b-.46,z-.46);
    c.fillStyle='#79502b85';c.fillRect(.38-b,.35-z,2*b-.76,.31);
    c.fillRect(.38-b,.35-z,.36,z-.78);
    c.fillStyle='#703e25';c.fillRect(-.72,-.33,1.44,.38);
    c.fillStyle=p.cat==='home'?'#f2ba73':'#265857';c.fillRect(-.65,-.26,1.3,.2);
    c.strokeStyle='#e7bd7b';c.strokeRect(.47-b,.72-z,.91,1.2);
    c.fillStyle='#855733';c.fillRect(.52-b,.77-z,.81,1.10);c.restore();
  }
  if(category==='wild'||sel?.cat==='wild'){
    for(const p of list)if(p.rad&&(category==='wild'||p===sel)){
      const x=sx(p.x),y=sz(p.z),r=p.rad*k;
      c.setLineDash([7,4]);ring(c,x,y,r,'#647f3636','#3c582c',1.6);
    }
  }
  for(const l of extras){
    const path=(l.path||[[l.prev.x,l.prev.z]]).map(([x,z])=>[sx(x),sz(z)]);
    const last=path[path.length-1],end=[sx(l.to.x),sz(l.to.z)];
    if(last&&Math.hypot(last[0]-end[0],last[1]-end[1])>4*k)line(c,[last,end],'#894032bb',1.8,[2,6]);
    else path.push(end);
    line(c,path,'#ffe7aa',5,[]);line(c,path,'#8e3421',2.6,[8,5]);
  }
  if(a.length&&!Q.path&&!G.Nav?.on()){
    line(c,[[sx(P.x),sz(P.z)],[sx(a[0].x),sz(a[0].z)]],'#8e301d',2,[2,5]);
  }
  c.restore();
};
function legend(c,o,x,y,boxes,w,h){
  const name=o.n;
  c.font='700 12.5px "IBM Plex Sans KR",sans-serif';c.textAlign='center';c.textBaseline='middle';
  const half=Math.min(c.measureText(name).width/2+4,78);
  for(const v of [y+24,y-24]){
    const b=[x-half,v-9,x+half,v+9];
    if(b[0]<2||b[2]>w-2||b[1]<3||b[3]>h-3||boxes.some(a=>rectOverlap(a,b)))continue;
    boxes.push(b);
    c.lineWidth=3.6;c.lineJoin='round';c.strokeStyle='#ffedc1';c.strokeText(name,x,v,2*half-4);
    c.fillStyle='#381b10';c.fillText(name,x,v,2*half-4);
    hit.push({o,x,y:v,b});return;
  }
}
F.icons=(c,sx,sz,k,w,h,boxes)=>{
  hit=[];c.save();
  const a=route(),labels=[];
  for(const p of list){
    if(p.place||p.quest||!visible(p)||sel===p||a.some(o=>fit(o,p)))continue;
    const x=sx(p.x),y=sz(p.z),pin=p.cat==='pin', all=category==='all';
    if(x<3||x>w-3||y<3||y>h-3)continue;
    if(all&&!pin&&k<(p.door?(p.cat==='home'?7:4.2):p.rad?2.35:2.9))continue;
    const r=all&&!pin?10:12;
    const b=[x-r-2,y-r-2,x+r+2,y+r+2];
    if(boxes.some(old=>rectOverlap(b,old)))continue;
    stamp(c,x,y,p,r);boxes.push(b);hit.push({x,y,o:p});
    if(k>=(pin?2.5:all?9:3.5))labels.push([p,x,y]);
  }
  for(const args of labels)legend(c,...args,boxes,w,h);
  c.restore();
};
F.over=(c,sx,sz,k,w,h,boxes)=>{
  const a=route();c.save();
  // Indicate the way back to the player when the paper is panned away.
  const x0=sx(P.x),y0=sz(P.z);
  if(x0<-5||x0>w+5||y0<-5||y0>h+5){
    const angle=Math.atan2(y0-h/2,x0-w/2),dx=Math.cos(angle),dz=Math.sin(angle);
    const l=Math.min((w/2-17)/Math.abs(dx),(h/2-17)/Math.abs(dz));
    c.save();c.translate(w/2+dx*l,h/2+dz*l);c.rotate(angle);
    ring(c,0,0,11,'#18414d','#fff1c9',1.6);
    c.fillStyle='#fff';c.beginPath();c.moveTo(7,0);c.lineTo(-4,6);c.lineTo(-2,0);c.lineTo(-4,-6);c.closePath();c.fill();c.restore();
  }
  for(let i=a.length-1;i>=0;i--){
    const p=a[i],x=sx(p.x),y=sz(p.z);
    if(x<-13||y<-13||x>w+13||y>h+13)continue;
    const o=list.find(o=>!o.quest&&fit(o,p))||{...p,ic:'mark'};
    stamp(c,x,y,o,11,i+1);hit.push({x,y,o});
  }
  if(sel){
    const x=sx(sel.x),y=sz(sel.z);
    if(!a.some(o=>fit(sel,o)))stamp(c,x,y,sel,12);
    ring(c,x,y,17,null,'#fff7d6',4.1);
    ring(c,x,y,17,null,'#7a2517',2.1);
    hit.push({x,y,o:sel});
  }
  if(G.Pad?.active&&!sel){
    c.beginPath();
    for(let i=0;i<4;i++){
      const a=Math.PI*.5*i;
      c.moveTo(w/2+Math.sin(a)*5,h/2+Math.cos(a)*5);
      c.lineTo(w/2+Math.sin(a)*12,h/2+Math.cos(a)*12);
    }
    c.strokeStyle='#fff7d6';c.lineWidth=4;c.stroke();
    c.strokeStyle='#592c16';c.lineWidth=2;c.stroke();
  }
  c.restore();
};
F.mini=(c,p,k,R)=>{
  const s=S();
  if(!s||p.x>1000||g.EP().dlc)return;
  const a=s.wp?.stops||[],m=s.flags?.mapPins;
  if(!a.length&&!m?.length)return;
  c.save();
  for(const q of m||[])if(dist(q,p)*k<R-12)ring(c,R+(q.x-p.x)*k,R+(q.z-p.z)*k,4.8,'#922245','#fff3cd',1.7);
  for(let i=0;i<a.length;i++){
    const q=a[i];if(dist(q,p)*k>R-13)continue;
    stamp(c,R+(q.x-p.x)*k,R+(q.z-p.z)*k,q,8,i+2);
  }
  c.restore();
};
})(window.G);
