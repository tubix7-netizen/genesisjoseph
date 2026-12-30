/* 약속의 길 · 꿈의 별지도. This overlay has its own coordinate system and
   never consumes a waypoint from the journey in the waking world. */
'use strict';
(function(G){
const {Game:g,UI,DW,NightGarden:N}=G;
if(!DW||!N)return;
const Ch=G.StarChart={},P=g.P,{X,Z}=G.DWORLD, $=id=>document.getElementById(id);
const {cos,sin,PI,hypot}=Math,TAU=2*PI;
const sigil='<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-linejoin="round" aria-hidden="true"><circle cx="16" cy="16" r="12" opacity=".62"/><path d="M16 1l3 11 12 4-12 3-3 12-3-12-12-3 12-4z" stroke-width="1.3"/><path d="M16 6v20l-3-10zM7 16h18l-9-3z" fill="currentColor"/></svg>';
const launch=document.createElement('button');
launch.id='skyBtn';launch.innerHTML=sigil+'별지도';launch.hidden=true;
launch.setAttribute('aria-label','꿈의 별지도 열기 (M)');
$('hud').append(launch);
const cover=document.createElement('div');
cover.id='starChart';cover.hidden=true;cover.className='overlay';
cover.innerHTML=`<section role="dialog" aria-modal="true" aria-labelledby="scHeading">
  <header>${sigil}<div><h2 id="scHeading"></h2><span id="scSub"></span></div>
  <button id="scClose">닫기</button></header>
  <div id="scFace"><canvas id="scSky" aria-label="표시된 별을 누르거나 장소 목록에서 골라 보세요"></canvas></div>
  <nav aria-label="꿈의 장소" id="scList"></nav>
  <div id="scDetail"><div><strong id="scTitle"></strong><small id="scRange"></small></div>
  <div id="scInfo"></div><footer><button id="scHome">원래 목표</button><button id="scWalk">빛 따라가기</button><button id="scCross">건너가기</button></footer></div>
</section>`;
document.body.append(cover);
const sky=$('scSky'), list=$('scList'),walk=$('scWalk'),cross=$('scCross');
let opts=[],current=null,hot=[],previous=null;
const short=k=>({olive:'감람나무',spring:'연꽃 샘',lyre:'수금',stars:'별의 뜰',rain:'유성',moon:'달의 문',dawn:'새벽',nile:'나일',lake:'거울 물가',ladder:'사다리',sheaf:'곡식단',vine:'포도나무',hub:'들판',base:'이야기'}[k]);
const nearest=o=>hypot(o.x-P.x,o.z-P.z);
const free=()=>N.phase==='free',opened=()=>!cover.hidden;
const byId=k=>opts.find(o=>o.id===k);
function disk(c,x,y,r,color,line,w=1){
  c.beginPath();c.arc(x,y,r,0,TAU);
  if(color){c.fillStyle=color;c.fill();}
  if(line){c.strokeStyle=line;c.lineWidth=w;c.stroke();}
}
function star(c,x,y,r,a,fill){
  c.beginPath();
  for(let i=0;i<8;i++){
    const q=PI*i/4+a,v=r*(i%2 ? .27:1);
    c.lineTo(x+v*cos(q),y+v*sin(q));
  }
  c.closePath();c.fillStyle=fill;c.fill();
}
function roadmap(){
  if(!opened())return;
  const w=sky.clientWidth,h=sky.clientHeight,k=Math.min(2,window.devicePixelRatio||1);
  if(!w||!h)return;
  sky.width=Math.round(w*k);sky.height=Math.round(h*k);
  const c=sky.getContext('2d');c.setTransform(k,0,0,k,0,0);
  const r=G.rng(1636),d=Math.min(w,h),cx=w/2,cy=h/2,unit=(d-26)/(free()?368:98),ox=X,oz=Z+(N.phase==='hill'?-23:0);
  const sx=x=>cx+(x-ox)*unit,sz=z=>cy+(z-oz)*unit;
  const fog=c.createRadialGradient(cx,cy,d*.06,cx,cy,d*.71);
  fog.addColorStop(0,'#263766');fog.addColorStop(.69,'#151e40');fog.addColorStop(1,'#11182f');
  c.fillStyle=fog;c.fillRect(0,0,w,h);
  for(let i=0;i<w*h/336;i++){
    const x=r()*w,y=r()*h;
    disk(c,x,y,.22+r()*.73,i%4?'#c3d3ff80':'#fcdb966b');
    if(i%76===0)star(c,x,y,3.3,0,'#9fb9d077');
  }
  const D=(d-27)/2;
  for(const f of [.26,.47,.73,.948,1])disk(c,cx,cy,D*f,null,'#b9b5d253',f===1?1:.75);
  for(let j=0;j<120;j++){
    const q=TAU*j/120,b=j%5 ? .991:.961;
    c.beginPath();c.moveTo(cx+D*sin(q),cy+D*cos(q));c.lineTo(cx+D*b*sin(q),cy+D*b*cos(q));
    c.strokeStyle=j%5?'#b9b9cb77':'#d9bd7eab';c.lineWidth=j%5 ? .6:1.2;c.stroke();
  }
  c.fillStyle='#fbeaaf';c.font='700 11px sans-serif';c.textAlign='center';c.fillText('북',cx,12+cy-D-11);
  if(free()){
    for(const o of DW.islands){
      const x=sx(X+o.x),y=sz(Z+o.z);
      for(const v of [1.17,.93]){
        c.beginPath();for(let j=0;j<33;j++){
          const a=j*TAU/32,k=v*unit*(1+.1*sin(3*a+o.p)+.055*sin(5*a-o.p*2));
          c.lineTo(x+k*cos(a)*o.a,y+k*sin(a)*o.b);
        }
        c.fillStyle=v<1?'#40637f':'#233457';c.fill();
        c.strokeStyle=v<1?'#9dcfd4aa':'#82b7ce83';c.lineWidth=.87;c.stroke();
      }
    }
  }else if(N.phase==='hill'){
    for(let i=0;i<10;i++){
      c.beginPath();
      for(let j=0;j<=76;j++){
        const a=TAU*j/76,l=(3+i*2.65)*unit*(1+.08*sin(a*4+i*.21)+.07*sin(a*3+i*.4));
        c.lineTo(cx+1.391*l*cos(a),sz(Z-40)+l*sin(a));
      }
      c.lineWidth=.81;c.strokeStyle='#8fc2f141';c.stroke();
    }
  }else{
    // Eleven knots of wheat, with a gap for the path back to the centre.
    for(let i=0;i<11;i++){
      const a=i*TAU/11+.28;
      const x=cx+7.5*unit*sin(a),y=cy+7.5*unit*cos(a);
      c.save();c.translate(x,y);c.rotate(-a);c.fillStyle='#e9b24c97';c.beginPath();c.ellipse(0,0,1.7,3.6,0,0,TAU);c.fill();c.restore();
    }
  }
  const nodes=opts.filter(o=>!o.old&&o.id!=='base');
  c.save();c.beginPath();
  const order=free()?['olive','lyre','spring','dawn','moon','stars','rain']:nodes.map(o=>o.id);
  for(const id of order){const n=byId(id);c.lineTo(sx(n.x),sz(n.z));}
  c.closePath();c.lineWidth=1;c.strokeStyle='#d3b16873';c.stroke();c.restore();
  const px=sx(P.x),py=sz(P.z),brass='#ffda89';
  if(current){
    c.setLineDash([3,5]);c.lineWidth=1.65;c.strokeStyle='#ffe7b3';
    c.beginPath();c.moveTo(px,py);c.lineTo(sx(current.x),sz(current.z));c.stroke();c.setLineDash([]);
  }
  c.font='700 '+(d>470?14:12)+'px "IBM Plex Sans KR",sans-serif';
  c.textAlign='center';c.textBaseline='middle';c.lineJoin='round';
  hot=[];
  const boxes=[[px-9,py-9,px+9,py+9]];
  const visible=opts.filter(o=>!free()||o.id!=='base'||!opts.some(p=>p.old&&hypot(p.x-o.x,p.z-o.z)<16));
  for(const o of visible){
    const x=sx(o.x),y=sz(o.z),v=N.seen(o.id),base=o.id==='base',on=current===o,fg=base?'#b3f3e7':v?brass:'#ccd9ff';
    const radius=o.old?5.4:8.4;
    if(on){disk(c,x,y,16,'#ffebbe18',brass,1.2);disk(c,x,y,19,null,'#ffd5916e',1);}
    disk(c,x,y,radius+2,'#1a2340c9',fg);
    star(c,x,y,radius,0,fg);if(v)star(c,x,y,radius*.8,PI/4,brass);
    boxes.push([x-radius-2,y-radius-2,x+radius+2,y+radius+2]);
    hot.push({x,y,o,fg});
  }
  for(const q of hot.slice().sort((a,b)=>(b.o===current)-(a.o===current)||!!a.o.old-!!b.o.old)){
    const {x,y,o,fg}=q,name=short(o.id)||o.n,tw=c.measureText(name).width*.5+2;
    for(const [u,v] of [[x,y+21],[x,y-21],[x+tw+15,y],[x-tw-15,y]]){
      const b=[u-tw,v-9,u+tw,v+9];
      if(b[0]<3||b[1]<2||b[2]>w-3||b[3]>h-3||boxes.some(a=>a[0]<b[2]&&a[2]>b[0]&&a[1]<b[3]&&a[3]>b[1]))continue;
      boxes.push(b);q.box=b;
      c.lineWidth=4;c.strokeStyle='#121b36';c.strokeText(name,u,v);c.fillStyle=fg;c.fillText(name,u,v);break;
    }
  }
  c.save();c.translate(px,py);c.rotate(PI-P.face);
  c.fillStyle='#fff';c.strokeStyle='#122345';c.lineWidth=2.1;
  c.beginPath();c.moveTo(0,-10);c.lineTo(7,8);c.lineTo(0,4.5);c.lineTo(-7,8);c.closePath();c.stroke();c.fill();
  c.restore();
}
function inspect(o,scroll=false){
  if(!o)return;
  current=o;
  const story=o.id==='base',seen=N.seen(o.id);
  $('scTitle').textContent=story?(free()?'꿈의 목표':'이야기 따라가기'):o.n;
  $('scRange').textContent=(seen?'다녀온 곳 · ':'')+Math.round(nearest(o))+'걸음';
  $('scInfo').textContent=o.info;
  $('scHome').hidden=story;
  walk.textContent=story?(free()?'목표로':'이야기로'):'빛 따라가기';
  cross.hidden=!(free()&&N.canTravel()&&seen&&nearest(o)>10);
  for(const b of list.children){
    const chosen=b.dataset.loc===o.id;
    b.setAttribute('aria-pressed',chosen);
    if(chosen&&scroll)b.scrollIntoView({block:'nearest',inline:'center'});
  }
  roadmap();
}
sky.onclick=e=>{
  const r=sky.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;
  const score=q=>q.box&&x>q.box[0]&&x<q.box[2]&&y>q.box[1]&&y<q.box[3]?0:hypot(q.x-x,q.y-y);
  const best=hot.slice().sort((a,b)=>score(a)-score(b))[0];
  if(best&&score(best)<22)inspect(best.o,true);
};
list.onclick=e=>{const b=e.target.closest('[data-loc]');if(b)inspect(byId(b.dataset.loc));};
function open(){
  if(N.intro()||UI.busy()||g.cineOn||G.Cine?.on||!DW.on()||DW.changing())return;
  opts=N.places();const base=N.original();
  if(base&&base.x!=null)opts.unshift({id:'base',n:free()?'기존 목표':'이야기',info:base.t,x:base.x,z:base.z});
  const title=free()?'거울 바다':N.phase==='field'?'금빛 들판':'열한 별의 언덕';
  $('scHeading').textContent=title;
  $('scSub').textContent=`꿈의 별지도  ·  여섯 빛 ${N.count()}/6`;
  list.replaceChildren();
  for(const o of opts){
    const b=document.createElement('button');
    b.textContent=(N.seen(o.id)?'✦ ':'')+o.n;b.dataset.loc=o.id;list.append(b);
  }
  previous=document.activeElement;
  cover.hidden=false;UI.setBusy('nightChart',true);document.body.classList.add('chartOpen');
  g.INPUT.mx=g.INPUT.my=g.INPUT.cx=g.INPUT.cy=0;
  const sel=N.guide?byId(N.guide.id):null,first=free()&&!G.Sagas?.active()&&!g.S().q?.dreamGo?
    opts.filter(o=>!o.old&&!N.seen(o.id)&&o.id!=='base'&&(o.id!=='dawn'||N.complete())).sort((a,b)=>nearest(a)-nearest(b))[0]:null;
  inspect(sel||first||opts[0],true);
  $('scClose').focus({preventScroll:true});
  G.Audio?.sfx('page',{vol:.6});
}
function close(){
  if(!opened())return;
  cover.hidden=true;UI.setBusy('nightChart',false);document.body.classList.remove('chartOpen');
  if(previous&&!previous.hidden)previous.focus?.({preventScroll:true});
  opts=[];previous=current=null;
}
function walkTo(o){
  close();N.follow(o&&o.id!=='base'?o:null);G.Audio?.sfx('click',{vol:.6});
}
$('scHome').onclick=()=>walkTo(null);walk.onclick=()=>walkTo(current);
cross.onclick=()=>{const o=current;close();N.cross(o);};
$('scClose').onclick=close;launch.onclick=open;
cover.addEventListener('click',e=>{if(e.target===cover)close();});
window.addEventListener('keydown',e=>{
  if(!opened())return;
  e.stopImmediatePropagation();
  if(e.code==='KeyM'||e.code==='Escape'){e.preventDefault();if(!e.repeat)close();}
  if(e.code==='Tab'){
    const a=Array.from(cover.querySelectorAll('button')).filter(b=>!b.hidden);
    const i=a.indexOf(document.activeElement);
    if(i===0&&e.shiftKey||i===a.length-1&&!e.shiftKey){e.preventDefault();a[e.shiftKey?a.length-1:0].focus();}
  }
},true);
window.addEventListener('resize',()=>{if(opened())requestAnimationFrame(roadmap);});
const map=UI.bigMap;
UI.bigMap=function(){if(DW.on())return open();return map.apply(this,arguments);};
const tick=UI.frame;
UI.frame=function(){
  const r=tick.apply(this,arguments);
  const on=DW.on(),story=on&&!!DW.stage;
  if((!on||N.intro())&&opened())close();
  const hide=!on||N.intro()||g.mode!=='play'||UI.busy()||g.cineOn||G.Cine?.on||DW.changing();
  const exit=$('dreamBtn');
  if(on&&!story&&exit&&!hide&&exit.hidden){exit.hidden=false;exit.classList.add('real');exit.firstChild.textContent='현실 세계';}
  if(launch.hidden!==!!hide)launch.hidden=!!hide;
  document.body.classList.toggle('gardenIntro',story);
  document.body.classList.toggle('dreamTrail',on&&!!N.guide);
  return r;
};
Ch.close=close;Ch.open=open;Ch.opened=opened;
})(window.G);
