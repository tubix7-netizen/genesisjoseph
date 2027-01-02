/* 약속의 길 · 장막과 밭의 일손. The pot and baskets are world objects.
   Each has one owner at a time (rack, hands, destination). */
'use strict';
(function(G){
const g=G.Game,ep=G.EP?.joseph,Cr=G.Craft,B=G.HBI;
if(!ep||!Cr?.hand||!B)return;
const A=G.Chores={},jobs=new Map(),sin=Math.sin,cos=Math.cos,pi=Math.PI;
const limit=x=>Math.min(1,Math.max(0,x)),mix=(a,b,t)=>a+(b-a)*t;
const smooth=(x,a=0,b=1)=>{const t=limit((x-a)/(b-a));return t*t*(3-2*t)};
const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z),height=(x,z)=>g.W().heightAt(x,z);
const beside=(a,dx,dz)=>({x:a.x+dx*cos(a.a)+dz*sin(a.a),z:a.z-dx*sin(a.a)+dz*cos(a.a),a:a.a});
const plans={
  bcNaara:['water',162.18,149.45,-1.32,164.32,151.12,.55],
  bcYoa:['basket',172.66,165.87,-1.22,178.46,164.42,.12],
  bcHelmon:['soil',181.28,164.28,.45],
  bcHapu:['basket',7.41,-121,.72,3.42,-124.35,-1.32],
  bcMeri:['soil',.2,-137.4,1.2],
  bcYoa2:['basket',67.8,57.4,1.6,72.1,60.17,.32]
};
const tags={water:'우물에서 항아리에 물을 길어 나르고 있어요',basket:'바구니를 옮겨 쌓고 있어요',soil:'고랑을 파고 씨를 심고 있어요'};
const phase=(j,key,sec)=>{j.phase=key;j.elapsed=0;j.duration=sec;j.progress=0;};
const terrain=(p,h)=>({...p,y:height(p.x,p.z)+h});
function create(n,row,day){
  const [type,x,z,a,tx,tz,ta]=row,src={x,z,a},dst={x:tx,z:tz,a:ta};
  const k=n.scale||1,j={n,type,src,dst,k,count:0,completed:0,day,owner:'source',
    original:{a:n.homeFace,wander:n.wander},loop:0,goal:src};
  n.wander=null;n._chore=j;n._cr=n._ldK=null;
  if(type!=='soil'){
    j.items=Array.from({length:type==='basket'?3:1},(_,i)=>{
      const left=type==='basket'?(1-i)*.46*k:0;
      return {at:'source',from:terrain(beside(src,left,.44*k),.54*k),
        to:terrain(beside(dst,left,.44*k),.54*k),left};
    });
  }
  j.cells=type==='soil'?Array.from({length:5},(_,i)=>{
    const c=terrain(beside(src,(i-2)*.24*k,.69*k),.012);
    return {...c,depth:0,sow:0};
  }):null;
  jobs.set(n.id,j);phase(j,'begin',.15);return j;
}
const release=j=>{
  const n=j.n;
  if(n.walk?.job===j)n.walk=null;
  if(n._chore===j){
    if(!n._vil&&!n.walk&&!n.sit){
      if(n.wander==null)n.wander=j.original.wander;
      if(!n.d.folk)n.homeFace=j.original.a;
    }
    n._chore=null;
  }
  jobs.delete(n.id);
};
function approach(j,goal,then){
  const n=j.n;
  j.goal=goal;j.next=then;n.homeFace=goal.a;
  phase(j,'walk',15);
  if(dist(n,goal)>.075){
    const blocked=G.NpcAI?.blocked(n.x,n.z,goal.x,goal.z,true);
    const route=blocked?G.NpcAI.pathTo(n.x,n.z,goal.x,goal.z,true):null;
    // Temporary errands never overwrite a story position in S.npcPos.
    n.walk={x:goal.x,z:goal.z,path:route?.length?route.slice():null,job:j,
      sp:(j.owner==='hands'?1.03:1.35)*j.k,stuck:0};
  }
}
function plan(j,back=false){
  if(j.type==='soil'){approach(j,j.src,'dig');return;}
  j.item=j.items[j.type==='basket'?j.count:0];
  const a=back?j.dst:j.src;
  approach(j,beside(a,j.item.left,0),back?(j.type==='water'?'pour':'unload'):'lift');
}
const seconds={dig:1.62,plant:1.46,lift:1.85,pour:2.42,unload:1.79,refill:2.3,returnJar:1.62};
function hands(j,to){
  j.owner=j.item.at=to;
}
function run(j,dt){
  const n=j.n;
  if(n.exchange||n.talking||n._chat||n.emote||n.sleep||g.cineOn)return;
  if(j.phase==='finished')return;
  j.elapsed+=dt;
  const old=j.progress,t=j.progress=limit(j.elapsed/j.duration);
  if(j.phase==='walk'){
    if(n.walk)return;
    if(dist(n,j.goal)>.2){
      if((j.fail=(j.fail||0)+1)>2){release(j);n._workWait=g.S().day*24+g.S().time+.35;return;}
      approach(j,j.goal,j.next);return;
    }
    j.fail=0;n.homeFace=j.goal.a;
    phase(j,'turn',.74);return;
  }
  if(j.phase==='dig'&&j.count<5){
    const c=j.cells[j.count];c.depth=smooth(t,.46,.61);
    if(old<.54&&t>=.54&&dist(n,g.P)<19)
      G.FX?.burst(c.x,c.y+.035,c.z,5,{c:[.49,.32,.16],sp:.36,up:1.16,size:.041,g:4.8});
  }
  if(j.phase==='plant')j.cells[j.count].sow=smooth(t,.5,.77);
  if(j.phase==='lift'&&old<.39&&t>=.39)hands(j,'hands');
  if((j.phase==='unload'||j.phase==='returnJar')&&old<.6&&t>=.6)hands(j,j.phase==='unload'?'destination':'source');
  if(t<1)return;
  const finish=()=>{
    j.completed++;phase(j,'finished',1);
    n.wander=j.original.wander;n.homeFace=j.original.a;n._chore=null;
  };
  switch(j.phase){
    case 'begin':plan(j);break;
    case 'turn':phase(j,j.next,seconds[j.next]);break;
    case 'lift':plan(j,true);break;
    case 'unload':
      j.count++;
      if(j.count===j.items.length){finish();return;}
      j.owner='source';phase(j,'return',1.2+j.count*.78);break;
    case 'return':plan(j);break;
    case 'pour':j.count++;approach(j,j.src,'returnJar');break;
    case 'returnJar':
      if(j.count>=3)finish();else phase(j,'refill',seconds.refill+j.count*.62);
      break;
    case 'refill':phase(j,'lift',seconds.lift);break;
    case 'dig':
      j.count++;
      if(j.count===5){j.count=0;phase(j,'rest',2.8);}
      else phase(j,'dig',seconds.dig+(j.count%3)*.17);
      break;
    case 'rest':phase(j,'plant',seconds.plant);break;
    case 'plant':
      if(++j.count>=5)finish();
      else phase(j,'plant',seconds.plant+(j.count%2)*.33);
      break;
  }
}
const prev=ep.update;
ep.update=function(dt){
  const v=prev?.apply(this,arguments);
  if(g.mode!=='play'||g.EP()!==ep||!g.P)return v;
  const s=g.S(),hour=s.time%24,labor=hour>=6&&hour<17.45&&s.step!=='p_dream';
  for(const [id,j] of jobs){
    const n=j.n;
    if(j.phase==='finished'&&n===g.npc(id)&&j.day===s.day&&n.vis&&labor&&!n.d.folk)continue;
    if(n!==g.npc(id)||!n.vis||n._vil||n.pass||n.follow||n.atWork||n.sit||n._rain||
      n.walk&&n.walk.job!==j||j.day!==s.day||!labor||n.d.folk&&n.act!=='hoe'){
      release(j);continue;
    }
    if(dist(n,g.P)<42)run(j,dt);
  }
  if(!labor||g.cineOn||s.step==='p_dream')return v;
  A.cooldown=(A.cooldown||0)-dt;
  if(A.cooldown>0)return v;
  A.cooldown=.48;
  for(const id in g.ENT.npcs){
    const n=g.ENT.npcs[id];
    if(!n.vis||n.d.animal||jobs.has(id)||n._chore||n.talking||n.walk||n.sleep||n.exchange||n.emote||n._vil||
      n.sit||n.atWork||n._rain||n._chat||n.follow||n.pass||n.schedHidden||dist(n,g.P)>32||n._workWait>s.day*24+s.time)continue;
    const row=plans[id]||(n.d.folk?.role==='farmer'&&n.act==='hoe'?['soil',n.x,n.z,n.homeFace??n.face]:null);
    if(!row||g.questNeed(id))continue;
    create(n,row,s.day);
  }
  return v;
};
A.jobs=jobs;A.description=n=>n._chore&&n._chore.phase!=='finished'?tags[n._chore.type]:null;

// Put the hands on the load after the walking legs, gaze and breathing
// have been resolved. Both arms use the same rigid handle as the prop.
function bend(r,b,lean){
  r.off[1]=-.86*(1-cos(b));r.off[2]=-.065*sin(b);
  r.set(B.pelvis,lean,0,0);
  for(const sign of [1,-1]){
    r.set(sign>0?B.thighL:B.thighR,-b-lean,0,.047*sign);
    r.set(sign>0?B.shinL:B.shinR,2*b,0,0);
    r.set(sign>0?B.footL:B.footR,-b,0,0);
  }
}
const local=(n,x,y,z)=>{
  const a=n.face,k=n.scale||1;
  return [n.x+(x*cos(a)+z*sin(a))*k,n.y+(n.d.dy||0)+y*k,n.z+(z*cos(a)-x*sin(a))*k];
};
const pose=n=>{
  const j=n._chore,r=n.rig,t=j.progress,k=j.phase;
  const moving=!!n.walk,paused=n.talking||n.exchange&&!n.exchange.returning;
  if(k==='finished'||!j.item&&j.type!=='soil')return;
  if(j.type==='soil'){
    if(moving||!['dig','rest','plant'].includes(k))return;
    const sow=k==='plant',rest=k==='rest';
    const sweep=smooth(t,.27,.55)*(1-smooth(t,.7,1));
    const up=smooth(t,0,.26)*(1-smooth(t,.27,.53));
    const u=rest?0:sweep;
    const crouch=sow?smooth(t,0,.46)*(1-smooth(t,.65,1)):0;
    const off=(j.count-2)*.24;
    if(sow){
      bend(r,.23+.88*crouch,.16+.72*crouch);
      r.set(B.chest,.07+.09*crouch,off*.85,0);
      const T=Cr.trunk(r);
      Cr.hand(r,T,'R',-.19+(.19+off)*crouch,1.01-.84*crouch,.32+.32*crouch);
      Cr.hand(r,T,'L',.22,.98-.44*crouch,.33,.75);
      j.tool=null;return;
    }
    bend(r,.2+.36*u,.14+.56*u);
    r.set(B.chest,.06-.08*up,off*.4*u,0);
    const T=Cr.trunk(r),z=.49+.23*u-.21*smooth(t,.56,.78)*(1-smooth(t,.8,.99));
    const top=[-.16+.245*off*u,1.21+.23*up-.31*u,.21+.028*u];
    const end=[.064+(off-.064)*u,.49+.71*up-.46*u,z+.54*up];
    const along=p=>top.map((a,i)=>mix(a,end[i],p));
    const L=along(.395),R=along(.084);
    Cr.hand(r,T,'R',...R,.62);Cr.hand(r,T,'L',...L,.78);
    j.tool={a:local(n,...along(-.082)),b:local(n,...end)};return;
  }
  if(!j.item)return;
  const water=j.type==='water',tilt=k==='pour'?smooth(t,.08,.35)*(1-smooth(t,.72,.97)):0;
  const unloading=k==='unload'||k==='returnJar';
  const lift=k==='lift',reach=lift?smooth(t,0,.39)*(1-smooth(t,.4,.94)):
    unloading?smooth(t,.03,.57)*(1-smooth(t,.62,1)):0;
  if(j.owner!=='hands'&&!lift&&!unloading)return;
  if(!moving&&!paused)bend(r,.62*reach,.46*reach);
  const h=water?.235:.128;
  const y=mix(1.037,.54+h,reach)+.09*tilt+.012*sin((n.st.phase||0)*2)*Math.min(1,n.st.speed||0);
  const x=water?.158:.195,z=.305+.12*reach+.144*tilt;
  r.set(B.chest,.042+.105*reach+.145*tilt,0,0);
  const T=Cr.trunk(r);
  for(const s of [1,-1])Cr.hand(r,T,s===1?'L':'R',x*s,y,z,.88);
  j.carry={tilt:tilt*1.97,y,z,h};
};

A.pose=n=>{
  const j=n._chore,r=n.rig,p=j.phase,t=j.progress;
  let weight=1;
  if(p==='lift')weight=smooth(t,0,.29);
  if(p==='returnJar'||p==='unload')weight=1-smooth(t,.72,1);
  if(p==='dig'&&!j.count)weight=smooth(t,0,.16);
  if(p==='plant'&&j.count===4)weight=1-smooth(t,.8,1);
  if(weight>=1){pose(n);return;}
  const prior=j.prior||(j.prior=new Float32Array(r.rot.length)),off=j.priorOff||(j.priorOff=new Float32Array(3));
  prior.set(r.rot);off.set(r.off);pose(n);
  for(let i=0;i<prior.length;i++)r.rot[i]=prior[i]+G.angDiff(prior[i],r.rot[i])*weight;
  for(let i=0;i<3;i++)r.off[i]=mix(off[i],r.off[i],weight);
};
// Build once and reuse local meshes. A complete row costs one draw per
// worked cell. A finished delivery never doubles the item in transit.
const cache={},pool=[];let ix=0;
function mesh(key,build){
  if(!cache[key]||cache[key].freed){const b=new G.GB(61973);build(b);cache[key]=G.R.mesh(b);}
  return cache[key];
}
const holder=()=>mesh('rack',b=>{
  for(const s of [-1,1])for(const t of [-1,1])b.cyl(.026,.035,.515,7,{c:0x825338,at:[s*.188,.245,t*.146]});
  for(let i=0;i<3;i++)b.box(.45,.047,.138,{at:[0,.515,(i-1)*.144],c:i===1?0xba8959:0xa6784a});
  b.box(.418,.043,.032,{c:0x925938,at:[0,.204,.146]});
});
const load=()=>mesh('forage',b=>{
  b.lathe([[.01,0],[.153,0],[.191,.138],[.185,.177],[.17,.19],[.01,.152]],16,{c:0xbe9259});
  for(let i=0;i<5;i++)b.cyl(.156+i*.009,.16+i*.009,.009,16,{at:[0,.019+i*.038,0],c:i===4?0x754327:0x945d35});
  for(let i=0;i<22;i++){
    const a=2.4*i,r=Math.sqrt(i+1)*.029;
    b.sph(.052,7,4,{at:[cos(a)*r,.204-.0024*i+.014*sin(a),sin(a)*r],s:[.79,1.12,.73],c:[0xc1a357,0xc49b40,0x9a873d,0xe1b451][i%4]});
  }
  for(let i=0;i<20;i++)b.cyl(.005,.011,.22,4,{at:[sin(i*2)*.093,.227,cos(i*2)*.084],rx:.72*cos(i),rz:sin(i*2),c:i%3?0xc0a653:0x8e9e4c});
});
const bed=()=>mesh('pit',b=>{
  b.sph(.115,11,5,{s:[.9,.18,1.28],c:0x57331d});
  for(let i=0;i<9;i++){
    const a=i*2.417;
    b.sph(.048,7,4,{at:[cos(a)*.094,.016,sin(a)*.132],s:[1.15,.53+.28*sin(i),1.01],c:i%3?0xa5713d:0x946036,j:.17});
  }
});
const planted=()=>mesh('seeds',b=>{
  for(let i=0;i<5;i++)b.sph(.014,6,4,{at:[cos(i*3.5)*.052,.026,sin(i*2)*.054],s:[1,.65,1.45],c:0xeac677});
});
const trough=()=>mesh('waterpot',b=>{
  b.lathe([[0,.018],[.22,.02],[.294,.214],[.302,.247],[.266,.25],[.213,.054],[0,.054]],18,{c:0xb57855});
  b.lathe([[.286,.203],[.303,.207],[.303,.226],[.289,.226]],18,{c:0xe5b672});
});
const handle=()=>mesh('handle',b=>b.cyl(.018,.019,1,8,{c:0xad7648}));
const blade=()=>mesh('blade',b=>{b.box(.196,.024,.162,{rx:-.39,c:0x756759});b.box(.072,.071,.056,{at:[0,.044,-.043],c:0x53463d})});
const liquid=()=>mesh('water',b=>b.cyl(1,1,1,14,{c:0x9fe0e2}));
function show(list,m,x,y,z,ry,rx,s,sy=s,sz=s){
  const q=pool[ix]||(pool[ix]={m:G.m4(),outline:false,shadow:true});ix++;
  G.m4trs(q.m,x,y,z,ry,rx,0,s,sy,sz);q.mesh=m;list.push(q);
}
function span(list,m,a,b,rad){
  const x=b[0]-a[0],y=b[1]-a[1],z=b[2]-a[2],r=Math.hypot(x,z);
  show(list,m,a[0]+x/2,a[1]+y/2,a[2]+z/2,Math.atan2(x,z),Math.atan2(r,y),rad,Math.hypot(r,y),rad);
}
function draw(list,j){
  const {n,k}=j;
  if(j.type==='soil'){
    for(const c of j.cells){
      if(c.depth>.001)show(list,bed(),c.x,c.y,c.z,c.a,0,k*c.depth);
      if(c.sow>.001)show(list,planted(),c.x,c.y,c.z,c.a,0,k*c.sow);
    }
    if(j.tool&&['dig','rest'].includes(j.phase)){
      const {a,b}=j.tool;
      span(list,handle(),a,b,k);
      show(list,blade(),...b,n.face,0,k);
    }
    return;
  }
  const water=j.type==='water';
  for(const o of j.items){
    const props=water?[o.from]:[o.from,o.to];
    for(const p of props)show(list,holder(),p.x,p.y-.54*k,p.z,p.a,0,k);
    const m=water?Cr.T.jar():load();
    let pos,angle=0,yaw=n.face;
    if(o.at==='hands'&&j.carry){
      const {h,tilt}=j.carry;
      const r=n.rig.world[B.handR],l=n.rig.world[B.handL];
      const center=[12,13,14].map(i=>(r[i]+l[i]-.032*(r[i-8]+l[i-8]))*.5);
      pos=[center[0]-h*k*sin(yaw)*sin(tilt),center[1]-h*k*cos(tilt),center[2]-h*k*cos(yaw)*sin(tilt)];
      angle=tilt;
      // During the change of support ease the load between the wrists
      // and the shelf, also for the shorter child rig.
      const unload=j.phase==='unload',pad=unload?o.to:o.from;
      const weight=j.phase==='lift'?smooth(j.progress,.39,.56):
        unload||j.phase==='returnJar'?1-smooth(j.progress,.42,.60):1;
      if(weight<1){
        pos=pos.map((v,i)=>mix([pad.x,pad.y,pad.z][i],v,weight));
        yaw=pad.a+G.angDiff(pad.a,n.face)*weight;
      }
    }else{
      const pt=o.at==='destination'?o.to:o.from;
      pos=[pt.x,pt.y,pt.z];yaw=pt.a;
    }
    o.pos=pos;
    show(list,m,...pos,yaw,angle,k);
    if(water){
      const p=beside(j.dst,0,.68*k),y=height(p.x,p.z),pour=j.phase==='pour';
      show(list,trough(),p.x,y,p.z,p.a,0,k);
      const t=(j.count+(pour?smooth(j.progress,.29,.785):0))/3;
      if(t>0)G.Pool.put(p.x,y+(.066+.16*t)*k,p.z,(.209+.046*t)*k,{deep:.5,mir:false});
      if(pour&&angle>1.55){
        const len=.405*k;
        const top=[pos[0]+len*sin(yaw)*sin(angle),pos[1]+len*cos(angle),pos[2]+len*cos(yaw)*sin(angle)];
        const fall=y+(.065+.16*t)*k;
        const mid=[mix(top[0],p.x,.65),mix(top[1],fall,.27),mix(top[2],p.z,.65)];
        span(list,liquid(),top,mid,.019*k);
        span(list,liquid(),mid,[p.x,fall,p.z],.011*k);
        if((j.ringT=(j.ringT||0)-1)<0){j.ringT=14;G.Pool.ring(p.x,fall,p.z,.5);}
        for(let i=0;i<3;i++){
          const a=i*2.1,u=(j.progress*9+i/3)%1;
          show(list,liquid(),p.x+.093*u*cos(a),fall+.062*sin(pi*u),p.z+.093*u*sin(a),a,0,.012,.024,.012);
        }
      }
    }
  }
}
const dyn=ep.dyn;
ep.dyn=function(list){
  dyn?.apply(this,arguments);ix=0;
  if(g.mode!=='play'||g.EP()!==ep)return;
  for(const j of jobs.values())if(j.n.vis&&dist(j.n,g.P)<31)draw(list,j);
};
const doing=G.Eco?.doing;
if(doing)G.Eco.doing=n=>n?.vis&&!n.talking&&A.description(n)||doing(n);
})(window.G);
