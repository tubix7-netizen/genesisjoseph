// 창 39:7–20, one line of action: she asks and he answers, day after day he goes his way, the empty house, her hand on the
// cloak, the run, her charge, the master, the king's prison. (the linen itself: e_garment.js)
const WIFE='보디발의 아내', her=()=>Gm().npc('wife');
/* where her hand goes (world), how far it has come, how hard he pulls, how far the arm has come down again */
const GRAB={w:[0,0,0],k:0,u:0,rest:0,show:0,point:0};
const toBody=(n,w)=>{const s=n.scale||1,c=Math.cos(n.face),d=Math.sin(n.face),x=w[0]-n.x,z=w[2]-n.z;return [(x*c-z*d)/s,(w[1]-n.y)/s,(x*d+z*c)/s];};
const fromBody=(n,b)=>{const s=n.scale||1,c=Math.cos(n.face),d=Math.sin(n.face);return [n.x+(b[0]*c+b[2]*d)*s,n.y+b[1]*s,n.z+(b[2]*c-b[0]*d)*s];};
/* the hole of the closed fist comes to T (body space); the wrist follows from it */
function fistTo(r,left,T,k,pole){
  if(k<=.004)return;
  const u=(left?B.uArmL:B.uArmR)*3,f=(left?B.fArmL:B.fArmR)*3,h=left?B.handL:B.handR,s=left?-1:1,F=GG.Grasp?.F0||[0,-.1,0],R=r.rot;
  const keep=[R[u],R[u+1],R[u+2],R[f],R[f+1],R[f+2]],w=T.slice();
  for(let i=0;i<3;i++){
    if(i)for(let q=0;q<3;q++){R[u+q]=keep[q];R[f+q]=keep[3+q];}
    GG.Human.reach(r,left?'L':'R','w',w,k,pole);
    const m=GG.Human.frameOf(r,h).R;
    for(let a=0;a<3;a++)w[a]=T[a]-(m[a*3]*F[0]*s+m[a*3+1]*F[1]+m[a*3+2]*F[2]);
  }
}
/* standing braced: the feet stay where they are while the body gives and pulls */
function braced(r,l,rr){GG.Human.plant(r,'L',[l[0],l[1],l[2]],1);GG.Human.plant(r,'R',[rr[0],rr[1],rr[2]],1);}

// he is on his way out; the cloak holds him back at the neck
addPose('cloakTug',true,(r,p,t)=>{
  const u=GRAB.u,b=.007*Math.sin(t*5.3);
  r.off[1]=-.07-.025*u;r.off[2]=.03+.05*u;
  bset(r,B.pelvis,.15+.08*u,.06);bset(r,B.chest,.10+.09*u+b,.16+.12*u,-.05);bset(r,B.head,-.02-.10*u,-.22-.10*u,.05);
  braced(r,[.10,.085,-.31],[-.10,.08,.29]);
  handIK(r,'R',-.25-.03*u,1.10+.05*u,.36+.06*u,1,[1,-.62,-.3]);
  GG.Human.reach(r,'L','c',[.105,1.36+b,.215],1,[1,-.75,.25]);
},true);
// out of it: both arms trail behind, the shoulders go first
addPose('cloakSlip',true,(r,p,t)=>{
  const k=Math.sin(Math.min(1,p)*Math.PI);
  bset(r,B.chest,.24+.30*k,.10*k);bset(r,B.head,-.12-.18*k,-.05);
  bset(r,B.uArmL,.55*k-.1,0,-.16*k);bset(r,B.uArmR,.62*k-.1,0,.16*k);bset(r,B.fArmL,-.45);bset(r,B.fArmR,-.4);
});
const herBody=(r,n,k)=>{const v=toBody(n,GRAB.w),yaw=clamp(Math.atan2(v[0]-.1,Math.max(.2,v[2])),-.5,.5);bset(r,B.chest,.05+.12*k,(yaw-.22)*k);return v;};
addPose('cloakReach',true,(r,p,t)=>{
  const n=her(),k=GRAB.k;if(!n)return;
  const v=herBody(r,n,k);bset(r,B.head,-.02,.12*k);
  handIK(r,'R',-.20,.98,.16,.6*k,[1,-.7,-.4]);fistTo(r,true,v,k,[1,-.8,-.25]);
});
addPose('cloakHold',true,(r,p,t)=>{
  const n=her(),u=GRAB.u;if(!n)return;
  r.off[1]=-.045-.02*u;r.off[2]=-.02-.05*u;bset(r,B.pelvis,-.02-.07*u);
  const v=herBody(r,n,1-.5*u);bset(r,B.head,.02+.06*u,.14);
  braced(r,[.09,.08,.13],[-.09,.08,-.13]);
  handIK(r,'R',-.17,1.10+.02*u,.21,1,[1,-.8,-.4]);fistTo(r,true,v,1,[1,-.8,-.25]);
},true);
/* the garment in her hand: hanging at her side (0) … held up before everyone (1) */
const CARRY=[.27,.94,.20],SHOW=[.30,1.33,.36];
const inHand=()=>{const k=GRAB.show;return [lerp(CARRY[0],SHOW[0],k),lerp(CARRY[1],SHOW[1],k),lerp(CARRY[2],SHOW[2],k)];};
addPose('cloakCarry',true,(r,p,t)=>{
  const n=her();if(!n)return;
  const k=GRAB.rest,c=inHand(),v=k<1?toBody(n,GRAB.w):c,b=.006*Math.sin(t*1.7);
  bset(r,B.chest,.03+b,-.06*(1-k));
  fistTo(r,true,[lerp(v[0],c[0],k),lerp(v[1],c[1]+b,k),lerp(v[2],c[2],k)],1,[1,-.9,-.35]);
});
addPose('cloakShow',true,(r,p,t)=>{ // she speaks with the other hand; once it points to the gate he ran through
  const n=her();if(!n)return;
  const c=inHand(),beat=Math.sin(t*2.3)*.5+Math.sin(t*3.7+1)*.5,q=GRAB.point;
  bset(r,B.chest,.05+.02*beat,.07*Math.sin(t*1.1)-.02+.16*q);
  fistTo(r,true,[c[0],c[1]+.018*Math.sin(t*2.9),c[2]],1,[1,-.8,-.3]);
  handIK(r,'R',lerp(-.27-.03*beat,-.30,q),lerp(1.10+.05*beat,1.40,q),lerp(.33+.05*beat,.53,q),1,[1,-.85,-.35]);
});

const PUT=(G,x,z,f)=>{G.teleport(x,z,f);const P=G.P;P.airTop=P.y;P.emote=null;P.spd=P.travelSpeed=0;};

// ------------------------------------------------------------------ 창 39:10–11: day after day; then the day the house was empty
const V3910=['여인이 날마다 요셉에게 청하였으나,','요셉이 듣지 아니하여 함께 있지도 아니하니라.'], V3911='그러할 때에 요셉이 시무하러 그 집에 들어갔더니, 그 집 사람은 하나도 거기 없었더라.';
/* the afternoon of that day: the clock of the whole sequence starts here and only goes forward (15 → 17.5 → 19.2 → 21.4) */
const thatDay=S=>{S.day=(S.day||1)+1;S.time=15;};
function cinDays(S,G,done){
  const P=G.P,hh=hAt(-28,43),yh=hAt(-28,54),FOLK=['ameni','gardener','neb','cook','weaver','maid'];
  let go=null,am=null,hers=null,back=null;
  const eyes=(n,at,s)=>{if(n)GG.Gaze?.at(n,at,s||9);};
  const who=(id,x,z,f)=>{const n=place(id,x,z,f,{vis:true});if(n){n.homeFace=f;n.cineSpeed=0;n.talking=false;n.noSit=true;}return n;};
  const off=id=>{const n=G.npc(id);if(n){n.forceVis=false;n.walk=null;n.cineSpeed=0;}};
  const cast=()=>{for(const id of [...FOLK,'wife','potiphar']){const n=G.npc(id);if(n){n.forceVis=undefined;n.cineSpeed=0;n.noSit=false;n.talking=false;}}};
  cine([
    // 1 · a morning in the yard: he stands with the old servant. She comes out between the pillars toward him; he goes on with the people
    { cut:true, fadeIn:.7, hour:9.3, fn:()=>{S.day=(S.day||1)+1;S.q.empty=0;cpose(null);PUT(G,-28.10,55.40,1.34);FOLK.forEach(off);
        const a=who('ameni',-26.92,55.68,-1.80),w=who('wife',-29.10,46.12,.15);
        hers=actorPath(w,[[0,-29.10,46.12,.15,1.0],[3.1,-28.5,50.1,.1,1.1],[3.9,-28.39,50.77,0,0]]);eyes(w,'hero');eyes(P,a,4);eyes(a,'hero',4);
        go=actorPath(P,[[0,-28.10,55.40,0,0],[1.0,-27.45,55.62,.95,.25],[4.4,-23.3,57.3,1.3,.45]],q=>lerp(1.34,1.25,sst(0,1.2,q))); /* (he goes the way he stands: no turn on the spot) */
        am=actorPath(a,[[0,-26.92,55.68,0,0],[.9,-26.4,56.1,.9,.45],[4.4,-22.0,57.6,1.3,.35]],q=>-1.80+3.08*sst(0,.85,q));}, /* (the old man turns round as he sets off) */
      each:t=>{hers(t);if(t>1.3&&t<1.4)eyes(P,her(),5);if(t>2.5){if(t<2.6){eyes(P,[-20,yh+1.3,58],6);eyes(G.npc('ameni'),[-20,yh+1.3,58.4],6);}go(t-2.5);am(Math.max(0,t-2.75));}},
      keepFrame:true, cam:[-26.6,yh+1.55,60.2], cam2:[-26.75,yh+1.5,59.7], look:[-28.6,yh+1.05,50], fov:.86, dur:7.2, min:3, fadeOut:.5, music:'j_dread',
      t:V3910[0], ref:'창세기 39:10' },
    // 2 · another day, toward evening: she waits in the hall. He comes up to the pillars, sees her, and turns back to where the people are
    { cut:true, fadeIn:.6, hour:16.7, fn:()=>{S.day=(S.day||1)+1;FOLK.forEach(off);off('potiphar');cpose(null);PUT(G,-28,54.2,Math.PI);
        const w=who('wife',-28.86,43.7,.04);eyes(w,'hero');who('ameni',-26.95,57.2,-2.6);who('cook',-26.25,56.4,2.3);eyes(G.npc('ameni'),G.npc('cook'),4);eyes(G.npc('cook'),G.npc('ameni'),4);
        go=actorPath(P,[[0,-28,54.2,0,-1.25],[3.0,-28,50.4,0,-1.0],[3.7,-28,49.95,0,0]],()=>Math.PI);eyes(P,w,3);
        back=actorPath(P,[[0,-28,49.95,0,0],[1.0,-27.9,50.3,.1,.6],[4.6,-27.35,54.9,.1,1.3],[5.4,-27.3,55.6,0,0]],q=>lerp(Math.PI,.12,sst(0,1.0,q)));},
      each:t=>{if(t<4.5)go(t);else{if(t<4.6){eyes(P,G.npc('ameni'),5);eyes(G.npc('ameni'),'hero',4);}back(t-4.5);}},
      keepFrame:true, cam:[-28.62,hh+1.62,38.4], look:[-28.3,hh+1.15,60], fov:.68, dur:9.6, min:4, fadeOut:.6, t:V3910[1], ref:'창세기 39:10' },
    // 3 · that day: nobody in the yard, nobody between the pillars. He goes in to his work; the picture settles behind him and play goes on
    { cut:true, fadeIn:.8, fn:()=>{thatDay(S);S.q.empty=1;cast();place('wife',-33.6,30.4,1.5);cpose(null);PUT(G,-28,58.6,Math.PI);
        go=actorPath(P,[[0,-28,58.6,0,-1.3],[6.9,-28,49.7,0,-1.3],[8.0,-28,48.7,0,0]],()=>Math.PI);eyes(P,[-28,hh+1.3,40],3);},
      each:t=>go(t), cam:[-26.7,yh+1.75,62.6], look:[-28.15,hh+1.3,45], home:[-28,48.7,Math.PI], fov:.8, dur:8.2, min:4, title:'그날', sub:'창세기 39:11', part:true, t:V3911, ref:'창세기 39:11' },
  ],()=>{ cast();cpose(null);if(!S.q.empty){thatDay(S);S.q.empty=1;place('wife',-33.6,30.4,1.5);} /* (skipped: the day is still that day) */ RT.thatDay=1;done(); });
}
Object.assign(steps.c2_tempt2,{ done(S,G,next){ cinDays(S,G,next); } });
steps.c2_tempt3.holdClock=steps.c2_flee.holdClock=true; /* that afternoon stands still until the film moves it on */
steps.c2_tempt3.enter=function(S,G,re){
  S.q.empty=1;
  if(RT.thatDay){RT.thatDay=0;return;}
  if(re){if(S.time>=17||S.time<13)thatDay(S);return;} /* (a save from before: it was evening there, and the charge is laid in the afternoon) */
  thatDay(S);narr([{ kick:'창세기 39:11', title:'그날', t:V3911, ref:'창세기 39:11', e:'solemn' }],()=>{});
};
const LED={x:-22,z:41.041}; // where he stands at the ledgers
/* how hard he pulls: long, uneven pulls against her hand */
const pull=t=>clamp(.52-.48*Math.cos(t*3.05)+.1*Math.sin(t*1.7),0,1);
const GRIP_AT=[5,8];
/* her hand: as far behind his collar as the linen between them reaches */
function taut(u){
  const n=her();if(!n)return;
  const c=CLK.spot(6,1),s=fromBody(n,[.17,1.15,.05]),x=s[0]-c[0],y=s[1]-c[1],z=s[2]-c[2],L=Math.hypot(x,y,z)||1,d=Math.min(L-.22,.40+.06*u);
  GRAB.w=[c[0]+x/L*d,c[1]+y/L*d,c[2]+z/L*d];GRAB.u=u;
}
function cinGrab(S,G){
  const P=G.P,h=hAt(LED.x,LED.z),hh=hAt(-28,43),yh=hAt(-28,54),gx=SPOTS.pGate[0],J=[-24.12,42.33],W=[-23.26,42.30];
  let go=null,start=0;S.q.robe=0;S.q.grab=1;GRAB.k=GRAB.u=GRAB.rest=GRAB.show=0;
  if(S.time>=16.4||S.time<13)thatDay(S); /* (he lingered until dark: the charge, the master's return and the prison follow in one afternoon and evening) */
  // the run: out of the door, between the columns, down the tiled way and through the gate
  const run=actorPath(P,[[0,J[0]-.05,J[1],-1.1,0],[.42,-24.95,42.33,-3.1,.02],[.95,-26.62,42.72,-3.0,1.3],[1.55,-27.86,44.35,-1.1,3.6],[2.35,-28.1,47.5,-.05,4.25],[5.3,-28,60.1,0,4.3],[7.95,gx,71.5,0,4.3],[10,gx,79.8,0,3.6],[11,gx,81.6,0,0]]);
  const wife=(x,z,f,act)=>{const n=place('wife',x,z,f,{act,vis:true});if(n){n.cineSpeed=0;n.talking=false;n.homeFace=f;}return n;};
  const eyes=(n,at,s)=>GG.Gaze?.at(n,at,s||9);
  const hold=(settle)=>{ // the two of them, the linen tight between them
    PUT(G,J[0],J[1],-Math.PI/2);cpose('cloakTug',0,true);wife(W[0],W[1],-Math.PI/2,'cloakHold');eyes(her(),'hero');eyes(P,[-27,h+1.2,43.2]);taut(pull(0));
    CLK.next(()=>{if(CLK.start()){CLK.S.bodies.push({id:'wife',gown:true});for(let i=0;i<20;i++)CLK.run(1);CLK.grip('wife',true,...GRIP_AT,{quick:true});for(let i=0;i<(settle||40);i++)CLK.run(1);}});
  };
  const strain=t=>{const u=pull(t);taut(u);P.x=J[0]-.035*u;P.z=J[1];};
  cine([
    // 1 · he is at work, the house is still. Someone comes into the doorway behind him
    { cut:true, fn:()=>{PUT(G,LED.x,LED.z,Math.PI);cpose('atDesk',0,true);const n=wife(-28.7,42.6,Math.PI/2);go=actorPath(n,[[0,-28.7,42.6,.85,-.03],[3.9,-25.35,42.36,.8,-.05],[4.7,-24.95,42.33,0,0]]);eyes(n,'hero');},
      each:t=>go(t), keepFrame:true, cam:[-20.5,h+1.7,38.3], cam2:[-20.7,h+1.66,38.6], look:[-23.1,h+1.1,41.75], fov:.92, dur:5.2, min:1.6, music:'j_dread', t:'요셉은 장부를 펼쳤습니다. 집 안은 고요했습니다.' },
    // 2 · she comes to the end of his table. He lays the reed down, straightens and goes round her to the door
    { fn:()=>{const n=wife(-24.0,41.97,2.0);PUT(G,LED.x,LED.z,Math.PI);cpose('atDesk',0,true);G.sfx('step',{vol:.35});start=0;
        go=actorPath(n,[[0,-24.0,41.97,.8,-.5],[1.05,-23.32,41.36,0,0],[2.4,-23.32,41.36,0,0],[3.9,-23.3,41.5,0,.2]],t=>lerp(lerp(2.0,2.05,sst(0,.5,t)),lerp(1.72,-.35,sst(2.15,3.75,t)),sst(.5,1.1,t)));eyes(n,'hero');},
      each:t=>{go(t);if(t>.7&&!start){start=1;eyes(P,her(),1.6);}
        if(t>1.35&&start===1){start=2;cpose(null);G.sfx('page',{vol:.3});P._go=actorPath(P,[[0,LED.x,LED.z,0,0],[.55,LED.x,LED.z+.02,0,.1],[1.55,-22.32,41.98,-.75,.75],[2.45,-23.2,42.32,-1.0,.06]],q=>-Math.PI+1.85*sst(0,1.15,q)-.28*sst(1.35,2.3,q));}
        if(start===2)P._go(t-1.35);},
      keepFrame:true, cut:true, cam:[-20.85,h+1.62,45.3], cam2:[-21.15,h+1.6,45.0], look:[-22.6,h+1.06,41.4], fov:.92, dur:3.45, min:3.1 },
    // 3 · his face, coming to the door; behind him she turns after him and puts out her hand
    { cut:true, fn:()=>{const n=wife(-23.3,41.5,-.35,'cloakReach');PUT(G,-23.2,42.32,-1.57);GRAB.k=0;
        go=actorPath(n,[[0,-23.3,41.5,0,.45],[.85,W[0],W[1]-.12,0,.5],[1.25,W[0],W[1],0,0]],t=>lerp(-.35,-Math.PI/2,sst(0,.95,t)));
        P._go=actorPath(P,[[0,-23.2,42.32,-1.0,.0],[.95,J[0],J[1],-.55,0],[1.5,J[0]-.05,J[1],0,0]],()=>-Math.PI/2);eyes(n,'hero');eyes(P,[-27,h+1.35,43.2]);},
      each:t=>{go(t);P._go(t);const s=CLK.spot(...GRIP_AT,.12);GRAB.w=s;GRAB.k=sst(.35,1.25,t);},
      keepFrame:true, cam:[-26.35,h+1.55,43.95], look:[-23.75,h+1.24,42.3], fov:.86, dur:1.45, min:1.3, mood:{'요셉':['solemn',.6]} },
    // 4 · the hand closes on the linen
    { cut:true, fn:()=>{PUT(G,J[0]-.05,J[1],-Math.PI/2);wife(W[0],W[1],-Math.PI/2,'cloakReach');GRAB.k=1;GRAB.w=CLK.spot(...GRIP_AT,.12);start=0;eyes(her(),'hero');
        CLK.next(()=>{if(CLK.start()){CLK.S.bodies.push({id:'wife',gown:true});for(let i=0;i<30;i++)CLK.run(1);}});},
      each:t=>{if(!start){GRAB.w=CLK.spot(...GRIP_AT,.05);if(t>.22){start=1;CLK.next(()=>CLK.grip('wife',true,...GRIP_AT));her().act='cloakHold';G.sfx('rustle',{vol:.8});GG.haptic&&GG.haptic('thud');}}
        else{const q=t-.22;if(q>.3&&start===1){start=2;cpose('cloakTug',0,true);P.rig.cut=0;}const u=sst(.12,.55,q);const c=GRAB.w;taut(u*.8);GRAB.w=c.map((v,i)=>lerp(v,GRAB.w[i],sst(0,.4,q)));}},
      keepFrame:true, cam:[-23.55,h+1.44,44.2], cam2:[-23.65,h+1.38,43.95], look:[-23.86,h+1.1,42.35], fov:.74, dur:1.5, min:1.2 },
    // 5 · in the doorway
    { cut:true, fn:()=>hold(), each:strain, keepFrame:true, cam:[-26.45,h+1.5,43.98], cam2:[-26.1,h+1.48,43.78], look:[-23.78,h+1.2,42.3], fov:.84, dur:5.6, shake:.16, shakeDecay:.6,
      mood:{'요셉':['fear',.85],[WIFE]:['urgent',.5]}, t:'그 여인이 그 옷을 잡고 가로되, 나와 동침하자', ref:'창세기 39:12' },
    // 6 · the linen between them: the player's one word
    { cut:true, fn:()=>hold(), each:strain, keepFrame:true, cam:[-23.45,h+1.46,46.0], look:[-23.86,h+1.1,42.3], fov:.94, dur:4, sfx:'heart', mood:{'요셉':['fear',.8],[WIFE]:['urgent',.5]},
      ask:[{t:'뿌리치기',fn:()=>{G.sfx('rip');G.sfx('whoosh',{vol:.8});GG.haptic&&GG.haptic('thud');}}] },
    // 7 · he leaves it in her hand
    { fn:()=>{S.q.robe=1;CLK.slip();G.setOutfit('josephFled');cpose('cloakSlip',.62);start=GG.Cine.T;GRAB.rest=0;const n=her();if(n){n.act='cloakCarry';n.cineSpeed=0;eyes(n,[-27,h+1.3,43],3);}},
      each:t=>{run(GG.Cine.T-start);const n=her();if(!n)return;n.x=W[0]+.07*sst(.02,.4,t);GRAB.u=0;GRAB.rest=sst(.55,2.1,t)*.86;},
      keepFrame:true, ease:'out', cam:[-23.45,h+1.46,46.0], cam2:[-23.25,h+1.4,45.5], look:[-23.86,h+1.1,42.3], look2:[-23.42,h+1.0,42.3], fov:.94, fov2:.84, dur:3.2, min:1.4, t:'요셉이 자기 옷을 그 손에 버리고', ref:'창세기 39:12', mood:{[WIFE]:['startle',.7]} },
    // 8 · out between the columns and past us
    { cut:true, fn:()=>{cpose(null);start=GG.Cine.T-1.2;run(1.2);if(P.rig)P.rig.cut=1;CLK.next(()=>CLK.stop());},
      each:()=>{run(GG.Cine.T-start);if(P.spd>1.5&&Math.random()<.3)GG.FX.burst(P.x,P.y+.08,P.z,2,{c:[.85,.76,.6],sp:.6,up:.5,size:.14,a:.34,life:.5});},
      keepFrame:true, cam:[-29.15,yh+1.15,54.2], look:()=>[lerp(P.x,-28.3,.3),yh+1.2,Math.min(P.z,51.4)], fov:.84, dur:2.15, min:1.2, /* (the cut comes while he is still in the picture) */ mood:{'요셉':['urgent',.8]} },
    // 9 · from the house: the garment in her hand, and he is gone through the gate
    { cut:true, fn:()=>{GRAB.rest=1;GRAB.show=.2;const n=wife(-28.86,43.3,.03,'cloakCarry');go=actorPath(n,[[0,-28.86,43.3,0,.75],[1.0,-28.84,43.9,0,.3],[1.35,-28.84,43.95,0,0]],()=>.08);eyes(n,'hero');start=GG.Cine.T-4.3;run(4.3);CLK.next(()=>CLK.hang('wife',true,...GRIP_AT,true));},
      each:t=>{go(t);run(GG.Cine.T-start);}, keepFrame:true, cam:[-28.3,hh+1.62,38.4], look:[-28.12,hh+1.15,60], fov:.68, dur:3.6, min:2, fadeOut:.6, t:'도망하여 나가매', ref:'창세기 39:12' },
  ],()=>{ cpose(null);P._go=null;const n=her();if(n){n.cineSpeed=0;n.act=null;n.forceVis=undefined;}CLK.stop();S.q.robe=1;if(S.outfit!=='josephFled')G.setOutfit('josephFled');G.go('c2_flee'); });
}

// ------------------------------------------------------------------ the charge, the master, the prison (창 39:13–20)
/* Potiphar with the garment in his fist: he looks at it, then up; later it hangs from his hand (1) */
addPose('cloakFist',true,(r,p,t)=>{
  const k=Math.pow(Math.max(0,Math.sin(t*1.9)),6)*.02,d=GRAB.rest,u=GRAB.show;
  bset(r,B.chest,.08+k,.05*(1-d));bset(r,B.head,lerp(.24,-.02,Math.max(u,d)),lerp(.16,0,Math.max(u,d)));
  handIK(r,'R',-.30,.93,.03,1,[1,-.4,-.9]);fistTo(r,true,[lerp(.24,.29,d),lerp(1.20,.92,d)+k,lerp(.34,.12,d)],1,[1,-.75,-.4]);
});
// she waits by the chair, her hands together
addPose('cloakBeside',true,(r,p,t)=>{
  const b=.006*Math.sin(t*1.6);
  bset(r,B.chest,.04+b);handIK(r,'L',.055,1.00+b,.215,1,[1,-.8,-.4]);handIK(r,'R',-.045,.985+b,.235,1,[1,-.8,-.4]);
});
/* two guards at his elbows, wrists tied, along a line */
function escort(G,from,to,speed,o){
  o=o||{};const P=G.P,dx=to[0]-from[0],dz=to[1]-from[1],L=Math.hypot(dx,dz)||1,ux=dx/L,uz=dz/L,f=Math.atan2(ux,uz),T=L/speed,ids=['pg1','pg2'];
  PUT(G,from[0],from[1],f);cpose('bound',0,true);
  const at=i=>{const s=i?-1:1;return [P.x+s*uz*.555+ux*.054,P.z-s*ux*.555+uz*.054];};
  const go=actorPath(P,[[0,from[0],from[1],ux*speed,uz*speed],[T*.72,from[0]+dx*.76,from[1]+dz*.76,ux*speed,uz*speed],[T,to[0],to[1],o.on?ux*speed:0,o.on?uz*speed:0],...(o.on?[[T+4,to[0]+ux*speed*4,to[1]+uz*speed*4,ux*speed,uz*speed]]:[])],()=>f);
  ids.forEach((id,i)=>{const q=at(i),n=place(id,q[0],q[1],f,{act:i?'leadLeft':'leadRight',vis:true});if(n)n.atWork=true;});
  return t=>{go(t);ids.forEach((id,i)=>{const n=G.npc(id),q=at(i);if(!n)return;n.x=q[0];n.z=q[1];n.y=hAt(q[0],q[1]);n.face=n.homeFace=f;n.cineSpeed=P.spd;if(n.col){n.col.x=n.x;n.col.z=n.z;}});};
}
/* the master's chair as two boxes (seat, back): the linen lies over them */
const CHAIR=()=>{const r=0 /* (as it stands: seatEg in b_build.js) */,c=Math.cos(r),s=Math.sin(r),h=hAt(-28,39.4);return [[-28,h+.22,39.4,.3,.225,.275,c,s],[-28-.24*s,h+.65,39.4-.24*c,.3,.25,.04,c,s]];};
/* the people of the house: where they come from, where they stop (a half circle before the pillars) */
const HOUSE=[['ameni',-37.5,50.6,-31.5,47.65],['weaver',-34.6,53.2,-31.05,48.65],['neb',-26.9,53.8,-29.85,48.75],['gardener',-23.6,52.6,-29.15,47.85],['cook',-22.6,48.2,-28.6,46.75],['maid',-37.6,46.9,-32.05,46.55]];
const SHOWN=[11,1]; // held up by the neck: the whole garment falls from her hand
function cinAccuse(S,G,next){
  const P=G.P,hh=hAt(-28,43),yh=hAt(-28,54),gx=SPOTS.pGate[0],gz=SPOTS.pGate[1],AT=[-30.5,45.7],jh=hAt(-30,20),ch=hAt(-18.4,-7),SIDE=[-28.85,41.0],HIM=[-28.5,43.1];
  let go=null,go2=()=>{},walked=0;GRAB.rest=1;GRAB.show=GRAB.point=GRAB.k=GRAB.u=0;
  if(S.time>=16.6||S.time<13)thatDay(S); /* (a save from before stood here in the evening) */
  const set=(id,x,z,f,o)=>{const n=place(id,x,z,f,o);if(n){n.homeFace=f;n.cineSpeed=0;n.atWork=false;n.noSit=true;n.walk=null;}return n;};
  const eyes=(id,at,s)=>{const n=id==='hero'?P:G.npc(id);if(n)GG.Gaze?.at(n,at,s||30);};
  const toHer=(x,z)=>Math.atan2(AT[0]-x,AT[1]-z);
  const crowd=()=>HOUSE.forEach(([id,,,x,z])=>{if(id==='maid'){x=-30.33;z=49.4;}set(id,x,z,toHer(x,z),{vis:true});eyes(id,her());});
  const herAt=(x,z,f,act)=>set('wife',x,z,f,{act,vis:true});
  const held=()=>CLK.next(()=>CLK.hang('wife',true,...SHOWN,true));
  const onChair=()=>CLK.next(()=>CLK.lay(CHAIR(),-28,hh+1.0,39.195,0,hh));
  const cast=()=>{for(const id of ['wife','potiphar','scribe',...HOUSE.map(h=>h[0]),'pg1','pg2']){const n=G.npc(id);if(n){n.forceVis=undefined;n.noSit=false;n.cineSpeed=0;n.atWork=false;n.act=null;}}};
  const evening=()=>{herAt(...SIDE,.23,'cloakBeside');onChair();};
  cine([
    // 1 · before the pillars, the garment in her hand, she calls: they come running from the yard, the kitchen, the quarters
    { cut:true, fn:()=>{S.q.empty=0;S.q.robe=1;PUT(G,gx+5.4,gz+11.7,0);cpose(null);for(const id of ['potiphar','scribe']){const n=G.npc(id);if(n)n.forceVis=false;} /* (the master is not home yet: 39:16) */
        herAt(...AT,0,'cloakShow');GRAB.show=.15;GRAB.point=0;
        HOUSE.forEach(([id,x0,z0,x,z],i)=>{const n=set(id,x0,z0,Math.atan2(x-x0,z-z0),{vis:true});if(!n)return;G.npcWalk(id,x,z,()=>{n.face=n.homeFace=toHer(x,z);eyes(id,her());},3.1+.17*(i%3));if(n.walk)n.walk.solid=false;});held();},
      each:t=>{GRAB.show=lerp(.15,.8,sst(.5,1.7,t));}, keepFrame:true, cam:[-30.3,hh+1.78,54.4], cam2:[-30.38,hh+1.7,53.0], look:[-30.45,hh+1.06,45.7], fov:.88, dur:6, min:2.4, sfx:'crowd', mood:{[WIFE]:['shout',.8]},
      t:'요셉이 그 옷을 자기 손에 버려두고 도망하여 나감을 보고, 집 사람들을 불러서', ref:'창세기 39:13–14' },
    // 2 · her charge, in three breaths: she, their faces, the garment
    { cut:true, fn:()=>{crowd();herAt(...AT,-.08,'cloakShow');GRAB.show=1;GRAB.point=0;held();}, keepFrame:true, cam:[-31.0,hh+1.42,48.2], look:[-30.42,hh+1.16,45.7], fov:.84, dur:5, n:WIFE, address:'ameni', e:'shout',
      t:'보라! 주인이 히브리 사람을 우리에게 데려다가 우리를 희롱하게 하도다.', ref:'창세기 39:14' },
    { cut:true, fn:()=>{crowd();}, keepFrame:true, cam:[-31.9,hh+1.72,42.3], look:[-30.2,hh+1.12,48.4], fov:.95, dur:5, n:WIFE, address:'neb', e:'cry',
      t:'그가 나를 겁간코자 내게로 들어오기로 내가 크게 소리질렀더니,', ref:'창세기 39:14' },
    { cut:true, fn:()=>{crowd();}, each:t=>{GRAB.show=1+.12*sst(.6,1.4,t)*(1-sst(3.2,4.4,t));}, keepFrame:true, cam:[-30.05,hh+1.38,47.95], look:[-30.45,hh+1.2,45.7], fov:.8, dur:5, n:WIFE, address:'weaver', e:'shout',
      t:'그가 나의 소리질러 부름을 듣고 그 옷을 내게 버려두고 도망하여 나갔느니라!', ref:'창세기 39:15' },
    { cut:true, fn:()=>{crowd();set('ameni',-31.95,48.75,.35,{vis:true});eyes('ameni',[-28,yh+1.1,66],8);}, keepFrame:true, cam:[-32.45,hh+1.5,52.0], look:[-31.72,hh+1.32,48.8], fov:.74, dur:4.4, n:'늙은 종 아메니', t:'(…요셉이 그럴 리가 없어. 그 아이는…)', e:'whisper' },
    // 3 · evening light: the garment beside her, she waits; far off the master comes in at the gate
    { cut:true, hour:17.5, fn:()=>{HOUSE.forEach(([id])=>{const n=G.npc(id);if(n){n.forceVis=false;n.walk=null;}});evening();
        const p=set('potiphar',-28,63.5,Math.PI,{vis:true});go=actorPath(p,[[0,-28,63.5,0,-1.3],[8,-28,53.1,0,-1.3],[14,-28.1,46,0,-1.2],[17,HIM[0],HIM[1],0,0]],()=>Math.PI);eyes('wife',p);eyes('potiphar',her());},
      each:t=>go(t), keepFrame:true, cam:[-27.85,hh+1.2,37.42], look:[-28.75,hh+.78,44], fov:.98, dur:7, music:'j_dread', t:'옷을 곁에 두고 자기 주인이 집으로 돌아 오기를 기다려', ref:'창세기 39:16' },
    { cut:true, fn:()=>{evening();set('potiphar',...HIM,-2.976,{vis:true});eyes('potiphar',her());eyes('wife',G.npc('potiphar'));}, keepFrame:true, cam:[-29.13,hh+1.5,43.6], look:[-28.63,hh+1.04,41.05], fov:.86, dur:6, n:WIFE, address:'potiphar', e:'cry',
      t:'당신이 우리에게 데려온 히브리 종이 나를 희롱코자 내게로 들어 왔기로,', ref:'창세기 39:17' },
    { cut:true, fn:()=>{evening();set('potiphar',...HIM,-2.976,{vis:true});eyes('potiphar',her(),2.2);}, each:t=>{if(t>2.2&&t<2.3)eyes('potiphar',[-28,hh+.85,39.3],9);}, keepFrame:true, cam:[-30.1,hh+1.52,41.2], look:[-28.58,hh+1.34,43.05], fov:.78, dur:6, n:WIFE, address:'potiphar', e:'cry', mood:{'보디발':['angry',.45]},
      t:'내가 소리질러 불렀더니 그가 그 옷을 내게 버려두고 도망하여 나갔나이다.', ref:'창세기 39:18' },
    // 4 · the garment in his fist
    { cut:true, fn:()=>{const p=set('potiphar',-28.35,40.75,-.12,{act:'cloakFist',vis:true});GRAB.show=GRAB.rest=0;herAt(-29.0,39.6,.6,null);eyes('wife',p);if(p&&p.rig&&p.rig.gz)p.rig.gz.on=false;CLK.next(()=>CLK.hang('potiphar',true,...SHOWN,false));},
      each:t=>{GRAB.show=sst(1.6,3,t);}, keepFrame:true, cam:[-28.95,hh+1.42,44.2], cam2:[-28.9,hh+1.4,43.85], look:[-28.42,hh+1.02,40.7], fov:.84, dur:7.5, e:'angry', who:'potiphar', mood:{'보디발':['angry',1],[WIFE]:['cry',.6]},
      t:'주인이 그 아내가 자기에게 고하기를 「당신의 종이 내게 이같이 행하였다」 하는 말을 듣고 심히 노한지라.', ref:'창세기 39:19' },
    // 5 · they bring Joseph in, and lead him away again
    { cut:true, hour:18.3, fn:()=>{CLK.next(()=>CLK.stop());go=escort(G,[-28,58.4],[-28,52.2],1.25);const p=set('potiphar',-28.4,45.2,0,{vis:true});eyes('potiphar','hero');}, each:t=>go(t), keepFrame:true, cam:[-28.35,yh+1.5,48.3], look:()=>[lerp(P.x,-28,.4),yh+1.16,P.z], fov:.86, dur:6.2, who:'hero', mood:{'요셉':['sad',.8]}, t:'요셉은 아무 말도 하지 않았습니다.' },
    { cut:true, fn:()=>{GRAB.show=GRAB.rest=1;const p=set('potiphar',-28.86,43.95,.06,{act:'cloakFist',vis:true});eyes('potiphar','hero');CLK.next(()=>CLK.hang('potiphar',true,...SHOWN,false));go=escort(G,[-28,49.4],[-28,62],1.35,{on:true});}, each:t=>go(t), keepFrame:true, cam:[-28.3,hh+1.62,38.4], look:[-28.12,hh+1.15,60], fov:.68, dur:5, t:'요셉의 주인이 그를 잡아 옥에 넣으니,', ref:'창세기 39:20', mood:{'보디발':['angry',.8]} },
    // 6 · the king's prison
    { cut:true, hour:19.2, fn:()=>{CLK.next(()=>CLK.stop());const p=G.npc('potiphar');if(p){p.forceVis=false;p.act=null;}go=escort(G,[-30,21.6],[-30,16.6],1.05,{on:true});}, each:t=>go(t), keepFrame:true, cam:[-29.6,jh+1.72,25.4], look:[-30,jh+1.45,17], fov:.95, dur:6, fadeOut:1.4,
      t:'그 옥은 왕의 죄수를 가두는 곳이었더라. 요셉이 옥에 갇혔으나', ref:'창세기 39:20' },
    { black:true, title:'2장 · 왕의 옥', sub:'창세기 39:20–41:14', cam:[-30,4,10], look:[-30,1,0], dur:4, fn:()=>{cast();cpose(null);CLK.stop();G.setOutfit('josephFettered');stage(S,G);if(S.outfit!=='josephFettered')G.setOutfit('josephFettered');} },
    { hour:21.4, fn:()=>{G.sfx('door');G.sfx('chain',{vol:.5});go=actorPath(P,[[0,-18.45,-5.98,0,0],[.7,-18.44,-6.1,0,-.36],[2.7,-18.4,-6.82,0,-.3],[3.3,-18.4,-6.9,0,0]],()=>Math.PI);PUT(G,-18.45,-5.98,Math.PI);cpose(null);}, each:t=>{walked=t;go(t);}, fadeIn:1.2, music:'j_prison', keepFrame:true,
      cam:[-17.5,ch+.4,-8.35], look:[-18.42,ch+.2,-6.5], fov:.66, dur:3.3, min:1.4 },
    /* one take with the last: the picture rises from the irons to his face (he ends his steps if the take before was cut short) */
    { fn:()=>{const w=walked;walked=-1;eyes('hero',[-18.3,ch+2.5,-9.7],20);go2=t=>go(Math.min(3.3,w+t));}, each:t=>go2(t), keepFrame:true, cam:[-17.62,ch+1.4,-9.05], cam2:[-17.75,ch+1.38,-8.75], look:[-18.42,ch+1.16,-6.9], fov:.84, dur:8, mood:{'요셉':['sad',.6]}, t:'「그의 발은 차꼬를 차고, 그의 몸은 쇠사슬에 매였으니」', ref:'시편 105:18' },
  ],()=>{ cast();CLK.stop();GG.Game.musicOverride=null;next(); });
}

/* 시편 105:18 the fetters: an iron ring on each ankle and a chain between them. Its links belong to both feet, so it follows his steps */
let IRON=null;
function fetters(list,S,G){
  const P=G.P;if(S.outfit!=='josephFettered'||!P.rig||P.sleeping)return;
  if(!IRON){
    const g=new GG.GB(105),C=[0x57504a,0x47413c];
    for(const l of [1,-1]){
      const b=l>0?B.shinL:B.shinR;
      g.lathe([[.052,-.019],[.066,-.019],[.071,-.008],[.071,.008],[.066,.019],[.052,.019]],16,{at:[l*.0835,.142,-.008],c:C[0],b,ds:true});
      g.sph(1,8,6,{at:[l*.078,.138,.064],s:[.012,.017,.012],c:C[1],b});
    }
    const N=11;for(let i=0;i<=N;i++){
      const u=i/N,e=Math.min(u,1-u),y=lerp(.122,.014,sst(0,.24,e)),w=Math.round(255*u);
      g.sph(1,8,6,{at:[lerp(.078,-.078,u),y,.07+.055*sst(0,.3,e)+.012*Math.sin(u*9)],s:i&1?[.021,.0085,.011]:[.018,.012,.0085],ry:.5*Math.sin(i*2.1),c:C[i&1],bf:()=>B.footL+B.footR*32+w*1024});
    }
    IRON=R.mesh(softGB(g)||g);
  }
  list.push({mesh:IRON,bones:P.rig.bones,tint:P.tint||null,outline:true,shadow:true,bs:[P.x,P.y+.3,P.z,.8]});
}
