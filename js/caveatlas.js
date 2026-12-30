/* 약속의 길 · 동굴에서 밟아 본 길
   All coordinates passed to the rest of the game are world coordinates.
   The cave floor, including props, is sampled only when a route is needed. */
'use strict';
(function(G){
const cs=G.Caves, g=G.Game, U=G.UI;
if(!cs||!g||!U)return;
const A=G.CaveAtlas={}, $=id=>document.getElementById(id);
const P=g.P, active=cs.current, cap=(v,a,b)=>Math.max(a,Math.min(b,v));
let sheet=null,pin=null,cache=null,bm=null,view=null,zoom=null,oldLabel='';
const grid=.4;
function bounds(c){
  let x0=1e4,z0=1e4,x1=-1e4,z1=-1e4;
  for(const [x,z,r] of Object.values(c.CH)){
    x0=Math.min(x0,x-r);z0=Math.min(z0,z-r);x1=Math.max(x1,x+r);z1=Math.max(z1,z+r);
  }
  return {x0,z0,x1,z1,w:x1-x0,h:z1-z0,x:(x0+x1)/2,z:(z0+z1)/2};
}
function survey(c){
  const b=bounds(c),w=Math.ceil(b.w/grid)+1,h=Math.ceil(b.h/grid)+1;
  const baseX=c.st.x+b.x0,baseZ=c.st.z+b.z0,world=g.W();
  const free=new Uint8Array(w*h),pred=new Int32Array(w*h),order=new Int32Array(w*h);
  const xx=i=>baseX+(i%w)*grid, zz=i=>baseZ+Math.floor(i/w)*grid;
  const p={};
  for(let i=0;i<free.length;i++){
    const x=xx(i),z=zz(i);
    if(!cs.walkable(c,x-c.st.x,z-c.st.z,.42))continue;
    p.x=x;p.z=z;
    world.settle(p,.42,c.st.y);
    if(Math.abs(p.x-x)+Math.abs(p.z-z)<.01)free[i]=1;
  }
  function closest(x,z,reach){
    const a=Math.round((x-baseX)/grid),b=Math.round((z-baseZ)/grid);
    const R=Math.ceil(reach/grid);
    let dist=reach,best=-1;
    for(let j=Math.max(0,b-R);j<=Math.min(h-1,b+R);j++)
      for(let k=Math.max(0,a-R);k<=Math.min(w-1,a+R);k++){
        const i=j*w+k;
        if(!free[i])continue;
        const d=Math.hypot(x-xx(i),z-zz(i));
        if(d<dist){dist=d;best=i;}
      }
    return best;
  }
  // Remove stair-steps only when the straight line leaves room for
  // Joseph's shoulders. A clear view of the door isn't proof of a route.
  function walk(a,b) {
    const n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/.18);
    for(let i=1;i<n;i++){
      const f=i/n,x=a[0]+(b[0]-a[0])*f,z=a[1]+(b[1]-a[1])*f;
      const j=Math.round((x-baseX)/grid),k=Math.round((z-baseZ)/grid);
      if(!free[j+k*w])return false;
    }
    return true;
  }
  let last=-1,origin=-1,coarse=[];
  function path(x,z){
    const to=closest(x,z,3.4),start=closest(P.x,P.z,3.4);
    if(to<0||start<0)return [];
    if(last!==to){
      origin=-1;pred.fill(-1);pred[to]=to;order[0]=to;
      let count=1;
      for(let j=0;j<count;j++){
        const i=order[j];
        for(let dz=-1;dz<=1;dz++)for(let dx=-1;dx<=1;dx++){
          const next=i+dz*w+dx;
          if(!free[next]||pred[next]>=0)continue;
          if(dx&&dz&&(!free[i+dx]||!free[i+dz*w]))continue;
          pred[next]=i;order[count++]=next;
        }
      }
      last=to;
    }
    if(pred[start]<0)return [];
    if(origin===start)return [[P.x,P.z],...coarse];
    const out=[[P.x,P.z]];
    let prev;
    for(let i=start;i!==to;i=pred[i]){
      const delta=pred[i]-i;
      if(delta!==prev)out.push([xx(i),zz(i)]);
      prev=delta;
    }
    out.push([xx(to),zz(to)]);
    coarse=[];
    for(let i=0;i<out.length-1;){
      let j=out.length-1;
      while(j>i+1&&!walk(out[i],out[j]))j--;
      coarse.push(out[j]);i=j;
    }
    origin=start;
    return [out[0],...coarse];
  }
  return {world,c,path,closest,xx,zz};
}
function graph(c){
  if(cache?.world!==g.W()||cache.c!==c)cache=survey(c);
  return cache;
}
A.path=(x,z)=>{
  const c=active();
  return c?graph(c).path(x,z):null;
};
A.mark=()=>pin;
function memory(c){
  const f=g.S().flags, pages=(f.cvChart ||= {});
  return pages[c.id] ||= {};
}
function discover(c){
  const q=memory(c),x=P.x-c.st.x,z=P.z-c.st.z;
  q.A=1;
  for(const k in c.CH){
    const [u,v,r]=c.CH[k];
    if(!q[k]&&Math.hypot(x-u,z-v)<r+1.45)q[k]=1;
  }
  if(pin&&Math.hypot(P.x-pin.x,P.z-pin.z)<1.1)pin=null;
  return q;
}
A.reset=()=>{
  if(bm)$('bmX').click();
  cache=pin=null;
  const c=active();
  const mm=$('mapwrap');
  if(mm&&!G.DW?.on())mm.style.visibility='';
  document.body.classList.toggle('inGrotto',!!c);
  if(c){
    U.clearPlace?.();
    discover(c);
    $('questBox').dataset.passage=c.n;
    $('minimap').setAttribute('aria-label',c.n+' 지도 열기');
  }else{
    delete $('questBox').dataset.passage;
    $('minimap').setAttribute('aria-label',$('minimap').title||'지도');
  }
};
const root=$('bigmap'),bar=root.querySelector('.bm-foot'),cv=$('bmC');
const head=root.querySelector('.bm-head span');
function button(id,text,fn) {
  const b=document.createElement('button');b.type='button';b.id=id;b.className='sbtn';b.textContent=text;b.hidden=true;
  b.addEventListener('click',fn);bar.append(b);return b;
}
function back(ledge) {
  if(!bm||!active())return;
  $('bmX').click();cs.retrace(ledge);
}
const ledge=button('cvLedge','쉼터로',()=>back(true));
const home=button('cvDoor','입구로',()=>back(false));
const css=document.createElement('style');
css.textContent=`
.inGrotto #questBox{width:fit-content;min-width:0;pointer-events:auto;padding:6px 10px}
.inGrotto #questBox>*{display:none!important}
.inGrotto #questBox::before{content:attr(data-passage);font:650 13px/1.3 var(--sans);color:var(--gold-hi)}
#bigmap.inCaveMap .bm>*:not(.bm-head):not(.bm-foot):not(#bmC),
#bigmap.inCaveMap .bm-foot>*:not(#bmMe):not(#bmZi):not(#bmZo):not(#cvLedge):not(#cvDoor){display:none!important}
#bigmap.inCaveMap .bm-foot button{padding:4px 9px;min-width:42px;min-height:42px;white-space:nowrap}
#bigmap.inCaveMap .bm-foot button[hidden]{display:none!important}
#bigmap.inCaveMap #bmMe svg{display:none}
#bigmap.inCaveMap #cvDoor{background:#853a20;color:#ffebbc}
#bigmap.inCaveMap #bmC{background:#231c17}
#bigmap.inCaveMap #mapName{font-size:clamp(21px,6.8vw,29px)}
#bigmap.inCaveMap .bm-head span{text-align:right;letter-spacing:.02em}
@media(max-width:380px){#bigmap.inCaveMap .bm-foot{gap:3px}#bigmap.inCaveMap .bm-foot button{min-width:38px;padding:4px 7px;font-size:12px}#bigmap.inCaveMap .bm-head span{font-size:10px}}
body.inGrotto #placeName{visibility:hidden}
#bigmap.inCaveMap button:disabled{opacity:.55}
@media(max-height:475px){#bigmap.inCaveMap .bm-head{padding-block:14px 4px}#bigmap.inCaveMap .bm-foot{padding:4px 4px 14px}}
@media(min-width:550px) and (min-aspect-ratio:13/10){
  #bigmap.inCaveMap .bm{display:grid;grid-template-columns:minmax(0,1fr) clamp(190px,28vw,244px);grid-template-rows:1fr 1fr}
  #bigmap.inCaveMap #bmC{grid-area:1 / 1 / 3 / 2;min-width:0;min-height:0;height:100%;box-shadow:3px 0 6px #64390163}
  #bigmap.inCaveMap .bm-head{grid-area:1 / 2;align-self:end;position:static;flex-direction:column;justify-content:flex-end;gap:10px;padding:6px 6px 13px}
  #bigmap.inCaveMap #mapName{font-size:clamp(23px,3.2vw,32px)}
  #bigmap.inCaveMap .bm-head span{flex:none;visibility:visible;letter-spacing:.06em;text-align:center;font-size:13px;line-height:1.4}
  #bigmap.inCaveMap #bmX{position:absolute;right:12px;top:17px}
  #bigmap.inCaveMap .bm-foot{grid-area:2 / 2;align-self:start;margin-inline:14px;padding:13px 0 0;border-top:1px solid #9a6a3c61;display:grid;grid-template-columns:1.4fr 1fr 1fr;gap:6px}
  #bigmap.inCaveMap #cvDoor{grid-column:1 / -1}
  #bigmap.inCaveMap #cvLedge:not([hidden]) + #cvDoor{grid-column:2 / -1}
}
@media(min-width:550px) and (min-aspect-ratio:13/10) and (max-height:338px){
  #bigmap.inCaveMap .bm-head{padding:0 0 6px;gap:3px}
  #bigmap.inCaveMap #mapName{font-size:23px}
  #bigmap.inCaveMap #bmX{top:13px}
  #bigmap.inCaveMap .bm-foot{padding-top:5px;gap:3px}
}
@media(max-height:270px){#bigmap.inCaveMap .bm-head span{display:none}}
`;document.head.appendChild(css);
A.isOpen=()=>!!bm;
A.open=(state,handle)=>{
  const c=active();
  bm=state;zoom=handle;sheet=c;view=null;
  root.classList.add('inCaveMap');
  $('mapName').textContent=c.n;
  oldLabel=cv.getAttribute('aria-label');cv.setAttribute('aria-label',c.n+'의 통로와 출구');
  home.hidden=false;
  home.disabled=!!(P.act||P.climb||P.downed||!P.grounded);
  ledge.hidden=!c.jump||![6,13].includes(g.S().flags.cvLedge);
  ledge.disabled=home.disabled;
  head.textContent='';
  A.draw();
};
A.close=()=>{
  root.classList.remove('inCaveMap');
  $('mapName').textContent='여정 지도';head.textContent='';
  cv.setAttribute('aria-label',oldLabel||'지도');
  home.hidden=ledge.hidden=true;
  sheet=bm=view=zoom=null;
};
A.tap=(x,z)=>{
  if(!bm||!sheet||active()!==sheet)return;
  const a=graph(sheet),i=a.closest(x,z,Math.min(3.2,28/bm.k));
  if(i<0||pin&&Math.hypot(pin.x-x,pin.z-z)<22/bm.k)pin=null;
  else pin={x:a.xx(i),z:a.zz(i),side:true,cavern:true};
  g.curTarget=g.target();G.Audio?.sfx('click',{vol:.5});
  A.draw();
};
A.pad=(dx,dz,f,tap=false)=>{
  if(!bm)return;
  if(tap)return A.tap(bm.cx,bm.cz);
  bm.cx+=dx/bm.k;bm.cz+=dz/bm.k;
  if(f!==1)zoom(bm.k*f);
};
A.here=()=>{
  if(bm){bm.k=Math.max(bm.floor,Math.min(28,bm.floor*1.9));bm.cx=P.x;bm.cz=P.z;}
};

// Keep the same mineral, fire and ochre tones as the playable chambers.
function paint(ctx,w,h,c,cx,cz,k,mini){
  const t=c.st,seen=discover(c),ox=w/2+(t.x-cx)*k,oz=h/2+(t.z-cz)*k;
  const X=x=>ox+x*k,Z=z=>oz+z*k;
  const px=X(P.x-t.x),pz=Z(P.z-t.z);
  const here=(mini&&!pin)?null:mapTarget(c);
  const dot=(x,z,r,col)=>{
    ctx.fillStyle=col;ctx.beginPath();ctx.arc(x,z,r,0,Math.PI*2);ctx.fill();
  };
  const stroke=(a,b,color,width)=>{
    ctx.strokeStyle=color;ctx.lineWidth=width;ctx.beginPath();ctx.moveTo(X(a[0]),Z(a[1]));ctx.lineTo(X(b[0]),Z(b[1]));ctx.stroke();
  };
  function vein(v,col,lit){
    for(const [a,b,d] of c.TU){
      if(lit&&(!seen[a]||!seen[b]))continue;
      stroke(c.CH[a],c.CH[b],col,Math.max(1,(d+2*v)*k));
    }
    for(const id in c.CH){
      if(lit&&!seen[id])continue;
      const [x,z,r]=c.CH[id];dot(X(x),Z(z),(r+v)*k,col);
    }
  }
  ctx.save();
  ctx.lineJoin=ctx.lineCap='round';
  ctx.fillStyle='#231d1a';ctx.fillRect(0,0,w,h);
  if(!mini){
    const stride=Math.max(19,k*5);
    ctx.lineWidth=.7;ctx.strokeStyle='#51443851';ctx.beginPath();
    for(let x=ox%stride;x<w;x+=stride){ctx.moveTo(x,0);ctx.lineTo(x,h);}
    for(let z=oz%stride;z<h;z+=stride){ctx.moveTo(0,z);ctx.lineTo(w,z);}
    ctx.stroke();
    for(let i=3;i>=0;i--){
      const r=1.1+i*.79+i*i*.28;
      vein(r,'#70573966',false);vein(r-.095,'#2f261e',false);
    }
  }
  vein(.53,'#191612',false);vein(.3,'#785e42',false);vein(.14,'#3e342a',false);
  vein(.23,'#cfac75',true);vein(.05,'#71553b',true);vein(-.27,'#826348',true);
  for(const [a,b,d] of c.TU) {
    if(!seen[a]&&!seen[b] || seen[a]&&seen[b])continue;
    const l=c.CH[seen[a]?a:b],r=c.CH[seen[a]?b:a];
    const line=ctx.createLinearGradient(X(l[0]),Z(l[1]),X(r[0]),Z(r[1]));
    line.addColorStop(0,'#826348');line.addColorStop(.7,'#674f37');line.addColorStop(1,'#3e342a00');
    stroke(l,r,line,(d-.36)*k);
  }
  if(!mini){
    // Short pen strokes around the rock edges, fixed to the cave coordinates.
    const spacing=1.3;
    for(const key in c.CH){
      const [x,z,r]=c.CH[key],n=Math.floor(6.283*r/spacing);
      for(let i=0;i<n;i++){
        const a=6.283*i/n,dx=Math.cos(a),dz=Math.sin(a);
        const near=[x+(r+.56)*dx,z+(r+.56)*dz];
        const end=r+.93+.34*Math.sin(7*a+x);
        if(cs.walkable(c,near[0],near[1],-.45))continue;
        stroke(near,[x+end*dx-.19*dz,z+end*dz+.19*dx],'#b48e5e68',1);
      }
    }
    // Flecks in the paper use the same world origin as the grid, even
    // across wide screens and when the zoom crosses a chamber boundary.
    const pitch=Math.max(8,k*1.25),originX=Math.floor(-ox/pitch),originZ=Math.floor(-oz/pitch);
    ctx.fillStyle='#edd99512';
    for(let i=originX;i<originX+w/pitch+1;i++)for(let j=originZ;j<originZ+h/pitch+1;j++){
      const seed=(Math.imul(i,73856093)^Math.imul(j,19349663))>>>0;
      const x=ox+(i+(seed&255)/256)*pitch,z=oz+(j+((seed>>8)&255)/256)*pitch;
      const l=.35+(seed>>>24)*.004;
      ctx.fillRect(x,z,l,l*.86);
    }
  }
  if(c.pool&&seen[c===G.Cave.room?'C':'B']){
    const [x,z,r]=c.pool;
    dot(X(x),Z(z),r*k,'#90ab98');dot(X(x),Z(z),r*k-1,'#2d5858');
  }
  if(c.jump){
    const pl=cs.course(),pos=cs.platform(P.x-t.x,P.z-t.z,.02);
    for(let i=0;i<pl.length;i++){
      const [x,z,size,,rest]=pl[i],q=size*k;
      const next=i===pos+1&&P.y>=t.y;
      ctx.fillStyle=next?'#ffdb77':rest?'#93af7c':'#c7a679';
      ctx.strokeStyle='#2f221b';ctx.lineWidth=mini?1.5:1;
      ctx.fillRect(X(x)-q*.5,Z(z)-q*.5,q,q);
      ctx.strokeRect(X(x)-q*.5,Z(z)-q*.5,q,q);
    }
  }
  for(const [a,b] of c.braz){
    if(!Object.values(c.CH).some(([x,z,r],idx)=>seen[Object.keys(c.CH)[idx]]&&Math.hypot(x-a,z-b)<=r+.6))continue;
    const x=X(a),y=Z(b),u=mini?5:3.25;
    const glow=ctx.createRadialGradient(x,y,0,x,y,5*u);
    glow.addColorStop(0,'#ffbc4da9');glow.addColorStop(1,'#ffb44100');
    dot(x,y,5*u,glow);dot(x,y,u,'#ffe598');
  }
  // Follow the passage all the way to the door. Nothing is written to the
  // player's surface waypoint or their planned journey.
  if(here && (!mini||pin||here.side) && (!c.jump || P.y<c.st.y+.26)){
    const pts=A.path(here.x,here.z);
    if(pts.length){
      ctx.save();ctx.setLineDash(mini?[3,7]:[3,5]);ctx.beginPath();
      for(const [x,z] of pts)ctx.lineTo(X(x-t.x),Z(z-t.z));
      ctx.lineWidth=mini?3.6:2;ctx.strokeStyle=here.side?'#78dfde':'#ffde92';ctx.stroke();ctx.restore();
    }
  }
  const labels=[[w-39,30,w],[w-39,47,w],[10,h-36,Math.min(w*.43,5*k)+20]];
  const avoid=[];
  function mark(pt,s,col,icon='',side=1){
    const x=X(pt[0]),z=Z(pt[1]),r=mini?7:5;
    if(x<0||z<0||x>w||z>h)return;
    if(icon==='exit'){
      ctx.fillStyle='#231810';ctx.strokeStyle=col;ctx.lineWidth=mini?3.5:2;
      ctx.beginPath();ctx.moveTo(x-r,z+r);ctx.arc(x,z,r,Math.PI,2*Math.PI);
      ctx.lineTo(x+r,z+r);ctx.closePath();ctx.fill();ctx.stroke();
    }else{
      ctx.save();ctx.translate(x,z);ctx.rotate(Math.PI/4);ctx.fillStyle='#36251d';
      ctx.fillRect(-r-1,-r-1,r*2+2,r*2+2);ctx.fillStyle=col;ctx.fillRect(-r,-r,r*2,r*2);ctx.restore();
    }
    if(mini||!s)return;
    avoid.push([x,z]);
    ctx.font='bold 12px system-ui,sans-serif';ctx.textAlign='left';ctx.textBaseline='middle';
    const tw=ctx.measureText(s).width;
    for(const v of [0,-17,17,-31,31]){
      let sx=side<0?x-tw-12:x+12;
      if(sx+tw>w-6||sx<5)sx=side<0?x+12:x-tw-12;
      if(sx+tw>w-6||sx<5)continue;
      const sy=z+v;
      if(sy<9||sy>h-9||sy>pz-17&&sy<pz+17&&sx<px+12&&sx+tw>px-12)continue;
      if(avoid.some(([x0,y0])=>Math.abs(y0-sy)<13&&x0+10>sx&&sx+tw>x0-10))continue;
      if(labels.some(([x0,y0,x1])=>Math.abs(sy-y0)<17&&x1>sx-4&&sx+tw+4>x0))continue;
      ctx.lineWidth=3.5;ctx.strokeStyle='#1b140fff';ctx.strokeText(s,sx,sy);
      ctx.fillStyle=col;ctx.fillText(s,sx,sy);
      labels.push([sx,sy,sx+tw]);break;
    }
  }
  mark(c.exit,'출구','#ffe0a1','exit');
  if(c.sage){
    if(seen.F)mark(c.sage,'네브세니','#ffe6b7','',-1);
    if(seen.D&&!mini)mark(c.sky,'하늘 창','#bde3de');
    if(seen.C&&!mini)mark(c.pool,'샘','#bde3de','',-1);
  }
  if(c.jump&&seen.B&&!mini){
    const pl=cs.course();
    for(const i of [6,13])if((g.S().flags.cvLedge??-1)>=i){
      const a=pl[i];
      if(Math.hypot(P.x-t.x-a[0],P.z-t.z-a[1])>1.55)mark(a,'쉼터','#d5ebb1','',i===6?1:-1);
    }
    mark(pl[20],'꼭대기','#ffe09a');
  }
  if(here?.side)mark([here.x-t.x,here.z-t.z],pin?'표시한 곳':here.n||'목표','#82eeed','',-1);
  const r=mini?13:9;
  ctx.save();ctx.translate(px,pz);ctx.rotate(-g.CAM.yaw);
  const beam=ctx.createRadialGradient(0,0,r,0,0,r*3.6);
  beam.addColorStop(0,'#ffeeac99');beam.addColorStop(1,'#ffecbd00');
  ctx.fillStyle=beam;ctx.beginPath();ctx.moveTo(0,0);ctx.arc(0,0,r*3.6,-2.14,-1.0);ctx.fill();
  ctx.strokeStyle='#25160e';ctx.lineWidth=mini?4:3;ctx.fillStyle='#fff2c8';
  ctx.beginPath();ctx.moveTo(0,-r*1.4);ctx.lineTo(r,r);ctx.lineTo(0,r*.6);ctx.lineTo(-r,r);ctx.closePath();ctx.stroke();ctx.fill();ctx.restore();
  if(!mini){
    ctx.textBaseline='middle';ctx.textAlign='center';ctx.fillStyle='#eccf98';ctx.font='600 12px system-ui';
    ctx.save();ctx.translate(0,11);ctx.fillText('북',w-23,18);ctx.beginPath();ctx.moveTo(w-23,28);ctx.lineTo(w-18,45);ctx.lineTo(w-23,41);ctx.lineTo(w-28,45);ctx.closePath();ctx.fill();
    ctx.restore();ctx.translate(0,-11);
    const meter=k*5>w*.43?2:5,len=k*meter;
    ctx.lineWidth=1.2;ctx.strokeStyle='#edcf9c';
    ctx.beginPath();ctx.moveTo(15,h-19);ctx.lineTo(15,h-14);ctx.lineTo(15+len,h-14);ctx.lineTo(15+len,h-19);ctx.stroke();
    ctx.textAlign='left';ctx.fillText(meter+' m',15,h-29);
  }
  ctx.restore();
}
function mapTarget(c){
  const goal=g.target();
  return goal&&Math.abs(goal.x-c.st.x)<35&&Math.abs(goal.z-c.st.z)<65?goal:null;
}
A.mini=ctx=>{
  const c=active();if(!c)return false;
  const n=ctx.canvas.width;
  ctx.save();ctx.clearRect(0,0,n,n);ctx.beginPath();ctx.arc(n*.5,n*.5,n*.5,0,Math.PI*2);ctx.clip();
  paint(ctx,n,n,c,P.x,P.z,n/(c.jump?29:28),true);ctx.restore();
  return true;
};
A.draw=()=>{
  if(!bm||!sheet||sheet!==active())return;
  const rect=cv.getBoundingClientRect(),w=rect.width,h=rect.height;if(!(w>3&&h>3))return;
  const c=sheet,t=c.st,b=bounds(c),dpr=Math.min(devicePixelRatio||1,2);
  const dw=Math.max(1,Math.round(w*dpr)),dh=Math.max(1,Math.round(h*dpr));
  if(cv.width!==dw||cv.height!==dh){cv.width=dw;cv.height=dh;view=null;}
  const ctx=cv.getContext('2d');
  ctx.setTransform(dpr,0,0,dpr,0,0);
  bm.floor=Math.max(.5,Math.min(24,(w-37)/b.w,(h-46)/b.h));
  if(!view||view.w!==w||view.h!==h){bm.k=bm.floor;bm.cx=t.x+b.x;bm.cz=t.z+b.z;view={w,h};}
  const k=bm.k=cap(bm.k,bm.floor,42);
  const limitX=Math.max(0,(b.w-w/k)*.5+16/k),limitZ=Math.max(0,(b.h-h/k)*.5+16/k);
  bm.cx=cap(bm.cx,t.x+b.x-limitX,t.x+b.x+limitX);
  bm.cz=cap(bm.cz,t.z+b.z-limitZ,t.z+b.z+limitZ);
  const text=pin?'표시한 곳':'지도 조각 '+cs.pieces()+'/5';
  if(head.textContent!==text)head.textContent=text;
  const key=[k,bm.cx,bm.cz,P.x,P.z,g.CAM.yaw,pin?.x,pin?.z,g.S().flags.cvLedge,text].join(',');
  if(view.key===key)return;
  view.key=key;
  paint(ctx,w,h,c,bm.cx,bm.cz,k,false);
};
// Impressions from the same landscape as the journey map. The five torn
// edges match, so the final piece closes the sheet around the entrance.
A.fragments=body=>{
  const s=g.S(),count=cs.pieces(),have=s.flags.mapP||{},complete=count>=5;
  const canPoint=!g.inCave()&&!G.DW?.on()&&Math.abs(P.x)<1000&&Math.abs(P.z)<1000;
  const here=[G.Cave.room,...cs.list],find=id=>here.find(c=>c.id===id);
  const labels=['quarry','sage','jump','echo','fox'];
  const edge={
    quarry:'M0 0H169L151 31L153 38L131 67L70 58L55 62L0 52Z',
    sage:'M0 52L55 62L70 58L131 67L111 96L117 111L88 151L47 134L26 138L0 130Z',
    jump:'M0 130L26 138L47 134L88 151L69 171L74 177L41 244H0Z',
    echo:'M41 244L74 177L69 171L88 151L153 158L163 152L227 169L251 166L360 184V244Z',
    fox:'M169 0H360V184L251 166L227 169L163 152L153 158L88 151L117 111L111 96L131 67L153 38L151 31Z'
  };
  const numbered=complete?[...labels,'hidden']:labels;
  const entries=complete?['hidden',...labels]:labels;
  const heading=complete?'동굴 지도':'동굴 지도 조각';
  const cards=entries.map(id=>{
    const c=find(id),on=id==='hidden'||have[id],done=id==='hidden'?s.flags.cvLoot_hidden:on;
    return `<div class="cvLine"><b>${c.n}</b><span>${done?(id==='hidden'?'열어 봄':'찾음'):id==='hidden'?'발견':'·'}</span>${canPoint&&on?`<button class="sbtn ${id==='hidden'?'pri':''}" data-chamber="${id}" aria-label="${c.n} 지도에서 보기">지도</button>`:''}</div>`;
  }).join('');
  body.innerHTML=`<div class="sec">${heading} · ${count}/5</div><div class="cvBook"><canvas width="720" height="488" aria-label="찾은 동굴의 위치"></canvas><div>${cards}</div></div>`;
  for(const b of body.querySelectorAll('[data-chamber]')){
    b.onclick=()=>{
      const c=find(b.dataset.chamber);
      if(g.inCave()||!c||!c.when(s))return;
      U.closePanel();U.bigMap();
      G.FieldMap?.point({x:c.mouth.x,z:c.mouth.z,n:c.n,ic:'map',zone:'동굴 지도',place:true});
    };
  }
  const ctx=body.querySelector('.cvBook canvas').getContext('2d'),k=.703;
  ctx.scale(2,2);
  G.Atlas.draw(U.mapArt(),ctx,g.W(),x=>176+x*k,z=>87+z*k,k,360,244);
  for(const id of labels){
    const shape=new Path2D(edge[id]);
    if(!have[id]){ctx.fillStyle='#302622';ctx.fill(shape);}
    ctx.lineWidth=1.5;ctx.strokeStyle=have[id]?'#7c4c29a8':'#956d49';ctx.stroke(shape);
  }
  for(const id of numbered){
    if(id!=='hidden'&&!have[id])continue;
    const c=find(id),p=c.mouth,x=176+p.x*k,y=87+p.z*k,secret=id==='hidden';
    ctx.save();ctx.translate(x,y);ctx.lineJoin='round';
    ctx.beginPath();ctx.arc(0,0,secret?11:8,0,Math.PI*2);
    ctx.fillStyle=secret?'#993b22':'#4f3423';ctx.fill();
    ctx.strokeStyle='#ffe6ae';ctx.lineWidth=1.4;ctx.stroke();
    ctx.beginPath();
    if(secret){
      ctx.moveTo(-4,-4);ctx.lineTo(4,4);ctx.moveTo(4,-4);ctx.lineTo(-4,4);
    }else{
      ctx.moveTo(-3.6,3.4);ctx.arc(0,0,3.6,Math.PI,2*Math.PI);ctx.lineTo(3.6,3.4);
    }
    ctx.lineWidth=2;ctx.lineCap='round';ctx.stroke();
    ctx.font='bold 12px system-ui,sans-serif';ctx.textBaseline='middle';
    ctx.lineWidth=3;ctx.strokeStyle='#ffedc9';ctx.fillStyle=secret?'#8f2318':'#462a17';
    ctx.strokeText(c.n,14,0);ctx.fillText(c.n,14,0);
    ctx.restore();
  }
};
css.textContent+=`
.cvBook{display:grid;grid-template-columns:1fr;align-items:start;gap:12px}
.cvBook canvas{display:block;width:100%;max-width:480px;border-radius:6px;justify-self:center;box-shadow:0 0 0 1px #ce9a5d82}
.cvBook .cvLine{min-height:49px;display:flex;align-items:center;gap:12px;border-bottom:1px solid var(--line)}
.cvBook .cvLine b{font-size:14px;flex:1}
.cvBook .cvLine span{color:var(--gold);font-size:12px}
.cvBook .cvLine button{min-width:54px;min-height:42px}
@media(min-width:730px){.cvBook{grid-template-columns:minmax(0,1.36fr) minmax(211px,1fr)}}
`;
})(window.G);
