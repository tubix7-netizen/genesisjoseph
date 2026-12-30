/* 약속의 길 · 강에서 나는 소리와 작은 물결
   River travel is compressed into game time. Hippopotamuses push up
   from the bed. Crocodiles keep the eyes at the surface and scull. */
'use strict';
(function(G){
const {smooth,clamp,lerp}=G;
const N=7,anims=new Float32Array(N*4),hull=new Float32Array(4);
const R=G.RiverLife={anims,hull,count:0};
const near=()=>({at:-5,x:0,z:0,wet:false});
let previous,previousTime,hand=near(),float=near(),boatAt=-1,crests=[];
R.level=function(a,water,t,dt){
  const wl=water?.level??-999,depth=wl-a.y,wet=a.river;
  if(depth<=.025&&!wet)return;
  const q=wet||(a.river=near()),hippo=a.sp==='hippo',scale=a.scale||1;
  const phase=q.phase??((a.home[0]*.317+a.home[1]*.742)%14+14)%14;
  q.phase=(phase+dt)%14;
  q.deep=smooth(.139,hippo?1.27:.38,depth/scale);
  if(depth<=.025){q.wet=false;q.deep=0;q.hidden=0;q.air=0;return}
  const engaged=a.angry||a.st==='dead'||a.st==='chase'||a.st==='windup'||a.st==='attack'||a.st==='recover';
  q.ready=lerp(q.ready||0,engaged?1:0,-Math.expm1(-dt*(engaged?4.7:1.37)));
  const sink=smooth(3.87,6.5,phase)*(1-smooth(8.25,10.22,phase));
  q.push=smooth(7.81,8.32,phase)*(1-smooth(8.4,9.33,phase))*(1-q.ready);
  const wave=Math.sin(t*1.3+a.x*.35)*.03+Math.cos(t*1.1+a.z*.3)*.03;
  const dest=hippo?1.206+.038*Math.sin(t*1.88+phase)-.09*q.ready:.32+.015*Math.sin(t*1.8+phase)-.05*q.ready;
  const dive=(1-q.ready)*sink*(hippo?1:.089);
  const surface=wl-dest*scale+wave*(hippo?.34:.71);
  const lift=Math.max(0,surface-a.y);
  const bound=lift*(1-dive);
  q.air=bound/(.171+lift);
  q.breath=smooth(9.11,10.23,phase)*(1-smooth(10.87,12.6,phase))*(1-q.ready);
  q.ears=smooth(9.51,10.3,phase)*(1-smooth(10.77,11.58,phase))*(1-q.ready);
  a.y+=bound;
  q.top=a.y+(hippo?1.516:.387)*scale;
  q.hidden=smooth(.028,.207,wl-q.top);
  q.wave=wave;
};
R.pulse=function(x,z,power,t){
  if(!previous||!Number.isFinite(x+z+t+power))return;
  if(crests.length>=N){
    let k=0;
    for(let j=1;j<N;j++){
      const a=crests[j],b=crests[k];
      if(a.amp*(a.t+1.816-t)<b.amp*(b.t+1.816-t))k=j;
    }
    crests.splice(k,1);
  }
  crests.push({x,z,t,amp:power});
};
function trail(q,x,z,t,amp,distance,delay){
  if(!q.wet||t<q.at||(t-q.at>=.239&&(Math.hypot(x-q.x,z-q.z)>distance||t-q.at>delay))){
    q.at=t;q.x=x;q.z=z;q.wet=true;
    R.pulse(x,z,amp,t);
  }
}
R.frame=function(scene,game,world){
  const cam=scene.cam,t=scene.time,water=scene.water,level=water?.level;
  const playing=game.mode==='play'&&!game.cineOn,P=game.P;
  if(water!==previous||t<previousTime||!water||game.mode!=='play'){
    previous=water;crests.length=0;hand=near();float=near();boatAt=-1;
  }
  previousTime=t;
  R.count=0;hull.fill(0);
  if(!water)return;
  if(playing){
    const v=P.spd||0;
    if(P.y<level-.023&&P.y>level-2&&world.heightAt(P.x,P.z)<level){
      const side=P.swim?.23*(Math.sin(t*6)>.02?1:-1):0;
      trail(hand,P.x+Math.cos(P.face)*side,P.z-Math.sin(P.face)*side,t,
        hand.wet?.298+.593*smooth(.12,2.714,v):.938,.734,v>.233?.41:1.406);
    }else hand.wet=false;
    const fish=G.Combat?.fish,point=G.Angler?.bob;
    if(fish&&point&&/^(wait|nibble|bite|reel)$/.test(fish.st)&&Math.abs(point[1]-level)<.18){
      if(float.st!==fish.st){float.wet=false;float.st=fish.st}
      trail(float,point[0],point[2],t,fish.st==='wait'?(float.wet?.196:.481):.745,.43,fish.st==='wait'?1.309:.391);
    }else {float.wet=false;float.st=null}
    for(const a of game.ENT?.wild||[]){
      const q=a.river;
      if(!q||!a.near||a.st==='dead'||q.deep<.08||q.hidden>.4){if(q)q.wet=false;continue}
      if(Math.hypot(cam[0]-a.x,cam[2]-a.z)>29)continue;
      const hippo=a.sp==='hippo',w=a.rig?.world?.[11];
      if(!w)continue;
      const len=hippo?.436:.277,x=w[12]+w[8]*len,z=w[14]+w[10]*len;
      trail(q,x,z,t,(hippo?.429+.701*q.breath:.288)+Math.min(.52,a.speed*.181),.649,hippo?1.405:1.893);
    }
  }
  let closest=74;
  if(water===world.water&&game.mode==='play'&&!G.Byblos?.inBy?.()){
    for(const b of world.nileBoats||[]){
      const d=Math.hypot(b.x-cam[0],b.z-cam[2]),m=b.m;
      if(d>closest||!m)continue;
      closest=d;
      hull[0]=b.x;hull[1]=b.z;hull[2]=m[8];hull[3]=m[10];
      if(d<28&&t>boatAt){
        const a=Math.sin(t*3.07)>0?1:-1;
        R.pulse(b.x+m[8]*2.923+m[10]*a*.916,b.z+m[10]*2.923-m[8]*a*.916,.29,t);
        boatAt=t+1.724;
      }
    }
  }
  for(let i=crests.length-1;i>=0;i--){
    const q=crests[i],age=t-q.t;
    if(age>1.81||age<0){crests.splice(i,1);continue}
    if(Math.hypot(q.x-cam[0],q.z-cam[2])>34)continue;
    const j=(R.count++)*4;
    anims[j]=q.x;anims[j+1]=q.z;anims[j+2]=age;
    anims[j+3]=q.amp*(1-smooth(.217,1.821,age));
  }
};
R.bind=function(gl,u){
  gl.uniform1i(u.uPulseCount,R.count);
  if(R.count)gl.uniform4fv(u.uPulses,anims);
  gl.uniform4fv(u.uHull,hull);
};
})(window.G);
