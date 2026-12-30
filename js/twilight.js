
/* 약속의 길 · 저녁 노을. Sky, distant terraces, water, reeds and trees
   share one still canvas. Only a few airborne flecks move between lines. */
'use strict';
(function(G){
if(/[?&]fx=0\b/.test(location.search))return;
const {exp,pow,sin,cos,max,min,abs,floor,sqrt,PI}=Math;
const sat=x=>x<0?0:x>1?1:x,lerp=(a,b,t)=>a+(b-a)*t,smooth=x=>x*x*(3-2*x);
function random(seed){
  return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
}
const r0=random(384),grid=Float32Array.from({length:16384},()=>r0()-.5);
function noise(x,y){
  const ix=floor(x),iy=floor(y),u=smooth(x-ix),v=smooth(y-iy);
  const i=ix+128*iy;
  return lerp(lerp(grid[i&16383],grid[i+1&16383],u),lerp(grid[i+128&16383],grid[i+129&16383],u),v);
}
function landscape(canvas,river,small){
  const c=canvas.getContext('2d',{alpha:false});
  if(!c)return;
  const w=canvas.width,h=canvas.height,short=min(w,h),r=random(river?2691:6721);
  const sun=(river?.642:.367)*w,base=h*(small?.879:.829),hz=base+.012*short;
  const smallMap=document.createElement('canvas');
  const size=min(.72,321/sqrt(w*h)),nx=smallMap.width=max(80,Math.round(size*w)),ny=smallMap.height=max(80,Math.round(size*h));
  const tex=smallMap.getContext('2d'),img=tex.createImageData(nx,ny);
  const a=img.data;
  // A warm falloff at the horizon, with several scales of haze.
  for(let j=0,k=0;j<ny;j++){
    const y=j*h/ny,v=y/h,z=(y-base)/h,shade=sat((v-.46)*2.9);
    const altitude=exp(-z*z*32),low=exp(-z*z*176);
    for(let i=0;i<nx;i++,k+=4){
      const x=i*w/nx,u=x/w,d=(x-sun)/short;
      const wav=noise(u*4,v*7);
      const s=4*x/short,t=v*31+wav*1.17;
      const clouds=(noise(s,t)+.48*noise(s*2.46,t*2.63)+.234*noise(6*s,7.5*t)+.11*noise(15*s,t*20));
      const m=.64*wav+.36*clouds;
      const veil=1+.27*m-.22*pow((u-.5)*2,2);
      const bright=exp(-d*d*3.76-z*z*48),center=exp(-d*d*24-z*z*305);
      const red=altitude*72+low*48+bright*57+center*78;
      const azure=19*(1-v)*exp(-8*(u-.34)*(u-.34));
      const light=veil*(.89+.11*shade);
      const band=exp(-z*z*55)*max(0,clouds-.095);
      const drift=r()*2.38-1.19;
      a[k]=18+drift+14*m+v*24+azure*.39+red*light-47*band;
      a[k+1]=10+drift+9*m+v*10+azure*.27+(altitude*23+low*26+bright*33+center*95)*light-28*band;
      a[k+2]=21+drift+16*m+v*6+azure+(altitude*21+low*11+bright*14+center*51)*light-13*band;
      a[k+3]=255;
    }
  }
  tex.putImageData(img,0,0);c.drawImage(smallMap,0,0,w,h);
  const oval=(x,y,rx,ry,color,a=0)=>{
    c.fillStyle=color;c.beginPath();c.ellipse(x,y,rx,ry,a,0,2*PI);c.fill();
  };
  function glow(x,y,sz,color,alpha=1,ys=1){
    c.save();c.translate(x,y);c.scale(1,ys);c.globalAlpha=alpha;
    const g=c.createRadialGradient(0,0,0,0,0,sz);
    for(const [t,v] of [[0,'ff'],[.062,'ce'],[.161,'7b'],[.338,'39'],[.606,'11'],[1,'00']])g.addColorStop(t,color+v);
    c.fillStyle=g;c.fillRect(-sz,-sz,2*sz,2*sz);c.restore();
  }
  function flick(x,y,size,a,b,len,color,rot=0){
    c.strokeStyle=color;c.lineWidth=size;c.beginPath();c.moveTo(x,y);
    c.quadraticCurveTo(x+a,y+b,x+len,y+rot);c.stroke();
  }
  for(let i=0;i<142;i++){
    const x=r()*w,y=pow(r(),1.55)*h*.48;
    c.globalAlpha=(1-y/(.5*h))*(.22+.64*r());
    const sz=short*(.00031+.00104*pow(r(),4));
    oval(x,y,sz,sz,'#ffeed5');
    if(i%19===0)glow(x,y,sz*7,'#ffe6ba',.36);
  }
  c.globalAlpha=1;
  glow(sun,base,short*.248,'#ffbc55',.84);
  glow(sun,base,short*.128,'#fff4b5',.94);
  glow(sun,base,short*.051,'#fff3be',.99);
  oval(sun,base,.021*short,.021*short,'#fff6cb');
  // The sun is partly obscured by a fine scattering of low cloud and hills.
  for(let i=0;i<87;i++){
    const y=base-(r()-.08)*.145*short,x=w*r();
    oval(x,y,short*(.006+.156*r()**2),short*(.00035+.0017*r()),i%4?'#841c251c':'#ffee922e',(r()-.52)*.08);
  }
  const ridge=(line,color,dx=2)=>{
    c.beginPath();c.moveTo(0,h);
    for(let i=0;i<=w+dx;i+=dx)c.lineTo(i,line(i));
    c.lineTo(w,h);c.closePath();c.fillStyle=color;c.fill();
  };
  const hills=x=>noise(6*x/short,1)*.051+noise(17*x/short,4)*.022+noise(51*x/short,2)*.01+noise(165*x/short,2)*.003;
  ridge(x=>hz+short*(.002+hills(x)-.062*sat(abs(x-sun)/(.62*w))), '#792e38a8');
  const bank=x=>hz+short*(.029+.64*hills(x+732)+.003*noise(x*.25,1));
  ridge(bank,'#612435');
  for(let i=0;i<500;i++){
    const x=r()*w;if(abs(sun-x)<.09*short)continue;
    const t=short*(.001+.021*r()**3);
    oval(x,bank(x),t*.97,t*.55,'#612435');
  }
  glow(sun,base,.233*short,'#ffb960',.44,.26);
  if(river){
    const top=hz+.048*short,deep=h-top;
    const g=c.createLinearGradient(0,top,0,h);
    g.addColorStop(0,'#bc5f47');g.addColorStop(.3,'#763746');g.addColorStop(1,'#1b101f');
    c.fillStyle=g;c.fillRect(0,top,w,deep);
    glow(sun,top,.163*short,'#ffb95a',.54,1.65);
    for(let i=0;i<2350;i++){
      const z=r()**1.55,y=top+z*deep,x=r()*w;
      const sz=(.001+.018*r()*r())*(.56+z)*short;
      oval(x,y,sz,.39+.34*r(),r()<.54?'#4420345c':'#ffb37c3d');
    }
    for(let j=0;j<422;j++){
      const z=r()**1.7,u=r()+r()-1,y=top+z*deep*.84,x=sun+u*(.081+z*.147)*short;
      c.globalAlpha=(1-z)**2*(1-abs(u))*(.38+.6*r());
      oval(x,y,(.002+r()**2*.028)*short,.39+r()*.81,z<.3?'#fff3ad':'#ffba6b');
    }
    c.globalAlpha=1;
    const hull=short*.037,bx=w*.486,by=top+.043*short;
    flick(bx-hull,by,short*.0025,hull,hull*.32,2*hull,'#3d2031',-hull*.08);
    flick(bx,by,short*.0016,0,-hull*.51,hull*.065,'#482338',-hull);
    flick(bx+hull*.33,by,.0013*short,-hull*.3,-hull*.63,-hull*.925,'#4e2932',-hull*.84);
    oval(bx,by+.0015*short,hull*.634,hull*.086,'#462133');
  }
  if(!river){
    for(let i=0;i<3;i++){
      ridge(x=>hz+(h-hz)*(.119+.171*i+.24*noise(3*x/w+11*i,8))+
        short*(hills(x+513*i)+.009*noise(x*.18,42)),
        ['#582135','#451d30','#3a192a'][i]);
    }
  }
  const land=x=>base+short*(.056+.76*hills(x+190)+.077*sat(1-abs(x-sun)/w))+(h-base-.15*short)*(1-abs(x-sun)/w);
  ridge(land,'#331725');
  if(river){
    function palm(x,y,H,col){
      c.save();c.translate(x,y);c.scale(H,H);
      const tx=r()*.19-.09;
      flick(0,0,.023,tx*.26,-.74,tx,col,-1);
      flick(.007,0,.012,tx*.29+.004,-.724,tx,col,-1);
      for(let j=0;j<18;j++){
        const side=j%2?-1:1,spread=(.094+r()*.334)*side;
        const arc=.096+.29*r(),tip=.257*r()-.12;
        flick(tx,-1,.008,spread*.6,-arc,spread,col,tip);
        for(let k=0;k<24;k++){
          const u=(k+.12)/24;
          const px=tx+spread*(1.2-.2*u)*u,py=-1-2*u*(1-u)*arc+tip*u*u;
          const a=.037*(1+.67*r())*sin(PI*u)+.012;
          flick(px,py,.0065,side*a*.53,-a*.02,a*side*(1-.5*u),col,a*(1+u));
        }
      }
      c.restore();
    }
    for(const [u,H] of [[.146,.171],[.195,.098],[.27,.061],[.316,.035],[.88,.054],[.954,.097]]){
      const x=u*w;palm(x,land(x)+.005*short,H*short,'#2e1724');
    }
  }else{
    for(let i=0;i<8;i++){
      const x=w*(.548+.049*i+r()*.019),z=land(x),t=(.012+r()*.025)*short;
      for(let j=0;j<16;j++)oval(x+(r()-.5)*t*1.72,z-r()*t*.48,t*.49,t*(.28+.265*r()),'#301825');
    }
  }
  for(let j=0;j<24;j++){
    const x=w*(river?.12+.214*r():.552+.335*r()),z=land(x)+short*r()*.013;
    glow(x,z,short*.012,'#ff9124',.68);oval(x,z,.0014*short,.001*short,'#ffdc80');
  }
  for(const [dx,dy,size] of [[-.137,-.116,.013],[-.172,-.123,.01],[-.103,-.127,.009],[-.083,-.147,.008],[-.187,-.103,.007]]){
    const x=sun+(river?dx:-dx)*short,y=base+dy*short,W=size*short;
    for(const dir of [-1,1])flick(x,y,W*.129,W*.34*dir,-W*.527,W*dir,'#341526b5',-W*(.19+r()*.26));
  }
  const edge=x=>h-short*(.007+.162*pow(abs(.5-x/w)*2,3)+hills(x+31)*.9);
  ridge(edge,'#160f1a');
  for(let i=0;i<660;i++){
    const x=r()*w,y=edge(x)+.002*short,q=abs(.5-x/w)*2;
    const t=(.005+.097*q**4)*short*pow(r(),1.92),slant=t*(r()-.64);
    flick(x,y,.0015*short,slant*.19,-t*.86,slant,'#160f1a',-t);
    if(i%4===0)oval(x+slant,y-t,.0019*short,.112*t,'#160f1a',slant/max(.001,t));
  }
  const rim=c.createRadialGradient(.47*w,.41*h,0,w*.5,h*.5,Math.hypot(w,h)*.53);
  rim.addColorStop(0,'#0c071300');rim.addColorStop(.67,'#0e071416');rim.addColorStop(1,'#0704107c');
  c.fillStyle=rim;c.fillRect(0,0,w,h);
}


function setup(){
  const el=document.getElementById('narr'),card=el?.querySelector('.n-card');
  if(!card||el.querySelector('.n-land'))return;
  const sky=document.createElement('canvas'),dust=document.createElement('div');
  sky.className='n-land';dust.className='n-motes';
  for(const q of [sky,dust])q.setAttribute('aria-hidden','true');
  el.prepend(sky,dust);
  const rand=random(741);
  for(let j=0;j<31;j++){
    const dot=document.createElement('i'),u=rand();
    dot.style.cssText=`left:${u*100}%;top:${(rand()*.323+.61)*100}%;--s:${3+11*rand()**3}px;--x:${(rand()-.5)*45}px;--l:${.205+.55*rand()};--delay:${-rand()*14}s;--life:${8+rand()*10}s`;
    dust.append(dot);
  }
  let signature='';
  function refresh(){
    if(el.hidden||!el.clientWidth)return;
    const s=G.Game.S(),w=el.clientWidth,h=el.clientHeight;
    const river=/^(?:[cg][1-9]|j_end|f_)/.test(s?.step||'')&&!(G.DLC?.on===true);
    const scale=min(2.5,devicePixelRatio||1.5,1130/sqrt(w*h),2024/max(w,h));
    const id=[w,h,scale,river].join('/');
    const bottom=card.offsetTop+card.offsetHeight;
    const fade=sat((bottom-h*.711)/(h*.144));
    sky.style.opacity=String(1-fade*.69);
    dust.style.opacity=String(1-fade);
    if(id===signature)return;
    sky.width=Math.round(w*scale);sky.height=Math.round(h*scale);
    landscape(sky,river,h<480);signature=id;
  }
  // Text and viewport may change independently when a phone is turned.
  new MutationObserver(refresh).observe(el,{attributes:true,attributeFilter:['hidden']});
  if(window.ResizeObserver){
    const size=new ResizeObserver(refresh);
    size.observe(el);size.observe(card);
  }else addEventListener('resize',refresh);
  refresh();
}
if(document.readyState==='loading')addEventListener('DOMContentLoaded',setup);else setup();
})(window.G);
