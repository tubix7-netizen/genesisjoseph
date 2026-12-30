/* 약속의 길 · 꿈속 산책. Tapered branches, inlaid wood, light and water.
   Static silhouettes are built once. Individual strings, blooms, and stars
   can move independently and are only drawn close to the player. */
'use strict';
(function(G){
const {NightGarden:N,Game:g,DW,GB,R}=G, E=G.EP.joseph;
if(!N)return;
const {sin,cos,PI,hypot,atan2}=Math,TAU=2*PI;
const brass=0xc28135,gold=0xffc34f,ivory=0xffefbe,limestone=0xd3a46c,
  blue=0x34577b,sky=0x82caea,aqua=0x388d91,lilac=0xc99adf,amber=0xe2832b,
  bough=0x633b31,bark=0x91552e,dusk=0x373455,milk=0xf7f1ff;
const warm=[.65,.38,.11],cool=[.3,.54,.89],glow=[1.48,1.03,.54];
const cache=new Map(), at=(x,y,z,a=0,rx=0,rz=0,s=1,sy=s,sz=s)=>G.m4trs(G.m4(),x,y,z,a,rx,rz,s,sy,sz);
const ease=(a,b,x)=>{const k=G.clamp((x-a)/(b-a),0,1);return k*k*(3-2*k);};
function link(m,x,y,z,u,v,w,c,r=.046,e=r,n=7){
  const a=u-x,b=v-y,d=w-z,l=hypot(a,b,d);if(l<.0005)return;
  m.cyl(e,r,l,n,{at:[x+a/2,y+b/2,z+d/2],rx:atan2(hypot(a,d),b),ry:atan2(a,d),c,j:.036,capB:true});
}
function orb(m,x,y,z,s,sy,sz,c,a=0,rx=0,rz=0,n=8){
  m.sph(1,n,Math.max(3,Math.floor(n*.7)),{at:[x,y,z],s:[s,sy,sz],ry:a,rx,rz,c,j:.045});
}
function rim(m,x,y,z,r,w,c,n=28){
  m.lathe([[r-w,-w*.56],[r,-w],[r+w,0],[r,w],[r-w,w*.56],[r-w,-w*.56]],n,{at:[x,y,z],c,j:.018});
}
function ring(m,x,y,z,r,tilt,c,w=.044,n=32,a=0,b=TAU){
  const p=t=>[x+r*cos(t),y+r*sin(t)*sin(tilt),z+r*sin(t)*cos(tilt)];
  for(let j=0;j<n;j++)link(m,...p(a+(b-a)*j/n),...p(a+(b-a)*(j+1)/n),c,w,w,5);
}
function gem(m,x,y,z,r,c){
  m.lathe([[.001,-1.62*r],[.87*r,-.24*r],[r,.18*r],[.001,1.64*r]],6,{at:[x,y,z],c,j:.025});
}
function stand(m,x,y,z,w,h){
  m.lathe([[w,-.7],[w,.12],[w*.72,.25],[w*.69,.32],[w*.55,.39],[w*.43,h-.41],[w*.62,h-.24],[w*.85,h-.2],[w*.85,h-.1],[w*.22,h]],12,{at:[x,y,z],c:limestone});
  for(const [k,r,c] of [[.1,1,brass],[.24,.76,blue],[.37,.61,ivory],[h-.53,.51,blue],[h-.385,.52,gold],[h-.24,.75,brass]])
    rim(m,x,y+k,z,w*r,.068,c,14);
}
function ribbon(m,x,y,z,a,len,w,c){
  m.surf((u,v)=>{
    const b=.34*sin(u*2*PI+a)+.49*u,r=.91*u+.08*sin(13*u)+(v-.5)*w;
    return [x+r*cos(a)+b*sin(a),y-u*len+.038*cos(v*PI+3*u),z+r*sin(a)-b*cos(a)];
  },11,2,{c,ds:true,j:.025,sw:(x,h)=>Math.max(0,y-h)*.3});
}
function olive(m,r){
  const A=G.Botany,branch=(p,c,n,s)=>A.branch(m,null,p,c,n,s);
  const crown=(x,y,z,w,h,c,n)=>{
    G.leafMass(m,null,r,{c:[x,y,z],R:[w,h,w*.95],n,size:w*1.09,
      cols:[c,0xf2bf51,0xe9ad2f,0xedc662],kind:6,noCore:true,
      mid:[0,4.1,0],lo:2.8,hi:6.9,cool:0,sun:0});
  };
  const wood=0x814525;
  branch([[-.08,-.3,0,1.03],[.02,.38,.037,.74],[-.134,1.17,.09,.57],[.19,2.06,-.05,.56],[-.28,3.31,-.15,.35],[-.09,4.8,0,.19],[.13,5.95,.18,.028]],wood,25,4);
  for(let k=0;k<8;k++){
    const a=k*TAU/8+.196*r(),x=cos(a),z=sin(a),q=1.75+r()*.95;
    branch([[x*q,-.19,z*q,.036],[x*1.42,.08,z*1.42,.187],[x*.815-z*.09,.36,z*.815+x*.13,.27],
      [x*.48-.09,1.06,z*.48+.05,.235],[x*.47+.16,1.91,z*.47-.09,.13]],k%2?bark:wood,11,3);
  }
  for(let k=0;k<6;k++){
    const a=k*TAU/6+.22*r(),x=cos(a),z=sin(a),h=2.56+k*.145;
    branch([[-.08,1.12,.07,.37],[.22+x*.47,1.98+k*.084,z*.58-.08,.329],
      [x*1.46,h,z*1.46,.221],[x*2.45,h+.32,z*2.45,.12],[x*3.17,h+1.06,z*3.17,.035]],k%2?bark:bough,13);
    for(let j=0;j<3;j++){
      const b=a+(j-1)*.565,radius=(j===1?.63:1)*(1.56+r()*.8),xx=x*1.4+cos(b)*radius,zz=z*1.4+sin(b)*radius;
      const v=3.6+(j===1?1.37:0)+r()*1.11;
      const cc=[0xb38836,0xdb9d33,0xc4a34b,0xe9ad2f,0x8a7531][k%5];
      branch([[x*1.2,h-.15,z*1.2,.172],[x*1.44+cos(b)*.61,h+.51,z*1.44+sin(b)*.61,.131],
        [xx-.19*cos(b),v-.35,zz-.25*sin(b),.084],[xx,v+.4,zz,.017]],bark,9);
      const R=1.13+.35*r();
      crown(xx,v+.19,zz,R,.85+.285*r(),cc,46);
      for(let t=0;t<3;t++){
        const a=b+(t-1)*1.37,d=R*(.8+r()*.36),u=xx+cos(a)*d,w=zz+sin(a)*d,y=v-.5+r()*.91;
        branch([[xx-.23*cos(b),v-.36,zz-.23*sin(b),.06],[(u+xx)/2,y-.32,(w+zz)/2,.027],[u,y,w,.008]],wood,6,2);
        crown(u,y+.23,w,.56+.32*r(),.45+r()*.31,t?cc:gold,18);
        if(t===0){
          for(let j=0;j<4;j++) {
            const yy=y-j*.184;
            m.card(null,[u-.13*sin(j),yy,w+.13*cos(j)],[x,.22,z],.67-.076*j,j===3?ivory:gold,6);
          }
        }
      }
      if(j===0||j===1){
        const dy=1.31+r()*1.21;
        link(m,xx,v,zz,xx,v-dy,zz,brass,.014);
        gem(m,xx,v-dy,zz,.103,gold);
        ribbon(m,xx,v,zz,b,dy*.84,.126,k%2?ivory:amber);
      }
    }
  }
  crown(-.14,5.74,0,1.69,.994,0xf3c450,60);
  branch([[.15,1.89,.03,.081],[-.54,1.42,.46,.066],[-.85,1.47,.726,.024]],bark,8);
  for(let i=0;i<11;i++)A.leaf(m,null,.27+r()*.134,i%2?gold:0xd6b147,i*2.399,1.71+.41*r(),[-.6-.02*i,1.421+.006*i,.53+.021*i]);
}
function falling(m,r){
  for(let i=0;i<85;i++){
    const a=i*2.4,b=.76+3.64*r();
    G.Botany.leaf(m,null,.197+r()*.12,i%3?gold:ivory,a,1.2+r(),[b*cos(a),r()*3.86,b*sin(a)]);
  }
}
function lyre(m){
  m.lathe([[.85,-.7],[.95,.18],[1.14,.37],[.73,.66],[.6,.75]],22,{s:[2.72,1,.246],c:bough});
  for(const y of [.18,.25,.59])m.box(y<.5?5.18:4.55,.065,.472,{at:[0,y,0],c:y===.25?blue:gold});
  for(const i of [-1,1]){
    let q=[i*1.87,.22,0];
    for(let j=1;j<=13;j++){
      const d=j/13,b=[i*(1.85+1.28*sin(d*PI*.8)+.54*d),.22+4.5*d+.94*d*d,.12*sin(d*4)];
      link(m,...q,...b,j%4===0?brass:bark,.354-.163*d,.34-.176*d,10);
      link(m,q[0],q[1],q[2]+.24,b[0],b[1],b[2]+.23,ivory,.052,.049);
      q=b;
    }
    ring(m,i*3.073,5.63,0,.392,PI/2,gold,.128,20);
    gem(m,i*3.063,5.649,0,.215,sky);
    ribbon(m,i*3.28,5.64,0,i*.4,2.22,.169,i===1?gold:aqua);
  }
  for(const y of [4.96,5.12,5.25])link(m,-3.46,y,0,3.46,y,0,y===5.12?blue:brass,.091,.091,12);
  for(let i=-8;i<=8;i++){
    const x=i*.3164;
    if(i%6!==0)link(m,x,.363,0,x,5.16,0,i%2?brass:ivory,.013);
    m.cyl(.071,.038,.32,6,{at:[x,5.39,0],c:gold});
    orb(m,x,5.44,.04,.079,.14,.079,x===0?ivory:amber,0,0,0,6);
  }
  for(const h of [-1,1]){
    ring(m,0,5.34,0,h===1 ? .64:.51,PI/2,brass,.046,18,0,PI);
    for(let i=0;i<5;i++)link(m,h*(2.7+i*.067),4-i*.17,0,h*(3.6+i*.19),4.38-i*.12,0,ivory,.152,.018);
  }
}
function thread(m){
  link(m,0,.56,0,0,5.24,0,ivory,.03);
  for(const y of [1.34,3.56])gem(m,0,y,0,.114,milk);
}
function spring(m,r){
  m.lathe([[1.33,-.72],[1.39,.18],[1.49,.26],[1.51,.41],[1.38,.48],[1.26,.42],[1.25,.32]],30,{c:limestone});
  for(const y of [.09,.27,.408])rim(m,0,y,0,1.436,.039,y===.27?blue:gold);
  m.cyl(1.33,1.33,.11,32,{at:[0,.354,0],c:0x368fa2});
  for(let i=0;i<25;i++){
    const a=i*TAU/25;
    gem(m,1.493*cos(a),.314,1.493*sin(a),.062,i%2?blue:milk);
  }
  for(let n=0;n<12;n++){
    const a=TAU*n/12+.15,b=1.89+r()*.58;
    for(let j=0;j<5;j++){
      const x=b*cos(a)+r()*.24,z=b*sin(a)+r()*.24;
      link(m,x,-.44,z,x+.36*sin(j*1.75),.07+.45*r(),z+.42*cos(j*1.75),j%2?aqua:0x73ae76,.093,.001,5);
    }
  }
}
function flower(m){
  for(let row=0;row<3;row++)for(let i=0;i<9;i++){
    const a=TAU*(i+row*.47)/9,b=.44-row*.11;
    orb(m,b*sin(a),.109+.1*row,b*cos(a),.21,.12,.47,[0xd879a4,0xf8b4c5,0xffead6][row],a,-.28-row*.21,0,9);
  }
  orb(m,0,.435,0,.24,.14,.24,gold);
}
function moons(m){
  const h=3.38;
  for(const i of [-1,1]){
    stand(m,i*2.84,-.17,0,.86,h+.17);
    link(m,i*2.84,.42,.506,i*2.84,h-.27,.439,sky,.037);
    gem(m,i*2.84,h+.203,0,.29,milk);
    for(let j=1;j<=4;j++)link(m,i*(2.84+.18*j),h-.15,0,i*(2.84+.46*j),h+1.4-j*.27,.11,blue,.149,.014);
  }
  for(const [r,w,col] of [[2.69,.185,dusk],[2.49,.041,ivory],[2.928,.063,sky],[3.15,.032,brass]]){
    ring(m,0,h,0,r,PI/2,col,w,36,0,PI);
  }
  for(let i=1;i<16;i++){
    const t=PI*i/16,x=2.782*cos(t),y=h+2.782*sin(t),d=.36+(i%4)*.234;
    link(m,x,y,.13,x,y-d,.13,gold,.012);
    gem(m,x,y-d,.13,i%4===0 ? .131:.073,i%2?ivory:sky);
  }
  for(const n of [-1,1])for(const x of [-1.43,0,1.43]){
    const b=3.09*n;
    m.cyl(.39,.46,.156,12,{at:[x,0,b],c:blue});
    rim(m,x,.097,b,.32,.024,sky);
  }
}
function crescent(m){
  m.surf((u,v)=>{
    const a=-2.29+4.58*u,b=.012+.41*sin(u*PI),t=TAU*v;
    return [-cos(a)*(1.4+b*cos(t)),sin(a)*(1.4+.6*b*cos(t)),b*.61*sin(t)];
  },36,11,{c:milk,ds:true,j:.022});
  gem(m,.33,.19,.09,.204,gold);
}
function marker(m){
  m.lathe([[.61,-.42],[.64,.012],[.55,.122],[.06,.143]],14,{c:blue});
  rim(m,0,.125,0,.5,.033,ivory);
  rim(m,0,.139,0,.394,.022,sky);
}
function star(m){
  for(let j=0;j<8;j++){
    const a=j*PI*.25,r=j%2 ? .59:1;
    link(m,0,0,0,r*sin(a),r*cos(a),0,j%2?gold:ivory,.194,.005,5);
  }
  orb(m,0,0,0,.274,.274,.274,milk);
}
function zodiac(m){
  for(const j of [-1,1]){
    ring(m,0,0,0,1.7,j*.67+.22,j===1?sky:gold,.037);
    ring(m,0,0,0,1.87,j*1.3,j===1?milk:lilac,.023);
    for(let i=0;i<8;i++){
      const a=TAU*i/8,tilt=j*.67+.22;
      gem(m,1.7*cos(a),1.7*sin(a)*sin(tilt),1.7*sin(a)*cos(tilt),.11,i%2?milk:gold);
    }
  }
}
function rain(m,r){
  for(let i=-5;i<=5;i++){
    const len=(i===0?3.6:1+r()*2.2)*(.88+.12*cos(i)), x=i*.56,z=-1.6-.3*cos(i);
    m.lathe([[.35,-.78],[.3,len*.33],[.19,len*.82],[.02,len]],5,{at:[x,0,z],c:[blue,sky,lilac][(i+6)%3],rz:-i*.11});
    for(const s of [-1,1])gem(m,x+.18*s,len*.8,z,.115,s>0?milk:gold);
  }
  stand(m,0,-.2,0,.54,1);
  gem(m,0,1.18,0,.226,sky);
}
function meteor(m){
  link(m,0,0,0,1,0,0,milk,.076,.003);
  orb(m,0,0,0,.01,.145,.14,ivory);
}
function dawn(m){
  for(let i=0;i<6;i++){
    const a=(i+.5)*TAU/6,x=4.38*sin(a),z=4.38*cos(a);
    stand(m,x,-.29,z,.66,2.21);
    for(let j=0;j<3;j++){
      const rad=j*.26+.91;
      link(m,x,-.18,z,rad*sin(a),.1,rad*cos(a),j===1?gold:blue,.059,.027);
    }
    for(const sign of [-1,1])ribbon(m,x,1.85,z,a+sign*.53,1.254,.14,sign===1?blue:ivory);
  }
  for(const radius of [.8,1.13,1.29]){
    rim(m,0,.09,0,radius,.048,gold);
  }
}
const makers={olive,falling,lyre,thread,spring,flower,moon:moons,crescent,marker,star,zodiac,rain,meteor,dawn,
  light:m=>orb(m,0,0,0,.096,.094,.096,ivory,0,0,0,6),
  leaf:m=>G.Botany.leaf(m,null,.395,gold,0,.83),
  wave:m=>rim(m,0,0,0,1,.018,0xbaf7ff),
  ray:m=>link(m,0,0,0,0,1,0,ivory,.02,.02),
  dot:m=>gem(m,0,0,0,.141,milk)};
function mesh(id){
  if(cache.has(id))return cache.get(id);
  const m=new GB(683),r=G.rng(7112);
  makers[id](m,r);
  const v=R.mesh(m);cache.set(id,v);return v;
}


const halos=[];
const dim=[.03,.06,.131],lit=[.5,.77,1.33],white=[1.5,1.27,.86];
const tint=[.44,.45,.69];
function push(list,id,m,emis,mirror=false){
  const v=mesh(id);
  list.push({mesh:v,m,emis,shadow:false});
  if(mirror&&!DW.stage){
    const a=G.m4mul(G.m4(),at(0,DW.level*2-.1,0,0,0,0,1,-1,1),m);
    list.push({mesh:v,m:a,tint,shadow:false});
  }
}
function shine(x,y,z,r,c,a=.5){halos.push([x,y,z,r,c,a]);}
function ray(list,p,q,dy=0){
  const x=q.x-p.x,y=q.y-p.y,z=q.z-p.z,len=hypot(x,y,z);
  push(list,'ray',at(p.x,p.y+dy,p.z,atan2(x,z),atan2(hypot(x,z),y),0,1,len,1),lit);
}
function sculpture(list,o,t,near){
  const {id,x,y,z}=o,age=N.age(id),v=N.seen(id),phase=N.phase;
  const pulse=.5+.5*sin(t*2.7),a=atan2(g.CAM.x-x,g.CAM.z-z);
  const start=ease(0,1.5,age),effect=1-ease(2,7,age);
  const draw=(id,dx,dy,dz,ry=0,rx=0,rz=0,s=1,light,mirror=false,sy=s,sz=s)=>
    push(list,id,at(x+dx,y+dy,z+dz,ry,rx,rz,s,sy,sz),light,mirror);
  if(id!=='stars')draw(id,0,0,0,0,0,0,1,phase==='field'?null:dim,near);
  if(id==='olive'){
    draw('falling',0,1.184+.65*sin(t*.43),0,t*(.068+.21*effect),0,0,1,warm);
    if(near)for(let i=0;i<10;i++){
      const a=i*2.4+t*.38,b=(i%3)*.65+1+effect*1.15;
      const px=x+b*cos(a),py=y+.99+(sin(t*.911+i)*.5+.5)*2.27,pz=z+b*sin(a);
      push(list,'leaf',at(px,py,pz,i+t,0,.64*sin(i+t)),v?glow:warm);shine(px,py,pz,.44,glow,.35);
    }
    if(v)shine(x,y+3.54,z,6,glow,.27+.16*effect);
  }
  if(id==='lyre'){
    for(let i=0;i<3;i++){
      const age=N.time-(N.steps[id+i]??-500),vib=.103*Math.exp(-3*age)*sin(age*47),dx=(i-1)*1.9;
      const play=!!(N.heard&(1<<i));
      draw('thread',dx+vib,0,.057,0,0,-vib*.31,1,play?lit:glow);
      shine(x+dx,y+1.37,z+.08,.73+.14*cos(t*3+i),play?cool:glow,.41+.33*effect);
    }
    draw('star',0,5.64,0,t*.24,0,0,.25,white);
  }
  if(id==='spring'){
    draw('flower',0,.421,0,t*.087,0,0,(v ? .54:.24)+.3*effect*start,v?warm:dim);
    if(near)for(let i=0;i<8;i++){
      const b=(i%2 ? .94:1.11),a=i*TAU/8;
      draw('flower',b*sin(a),.414,b*cos(a),a-t*.21,0,0,(v ? .222:.079)+effect*.064*sin(t*3+i),v?warm:dim);
    }
    if(near)for(let j=0;j<3;j++){
      const p=((t*.51+j/3)%1);
      draw('wave',0,.426+p*.011,0,0,0,0,.32+.93*p,cool);
    }
    shine(x,y+.634,z,1.66,v?warm:cool,.36+effect*.32);
  }
  if(id==='moon'){
    const h=3.34+sin(t*.53)*.115+2.47*(v?start:0),size=v ? .94:.69;
    draw('crescent',0,h,0,0,.02,-.245-t*.014,size,lit,true);
    shine(x,y+h,z,3.89,cool,.52+.11*pulse);
    if(v)draw('zodiac',0,h,0,t*.104,0,0,1.23,warm);
  }
  if(id==='stars'){
    const litAll=N.walked===7;
    for(let i=0;i<3;i++){
      const p=o.steps[i],q=o.steps[(i+1)%3],b=(N.walked&(1<<i))!==0;
      const y=p.y+.526+.116*cos(t*1.38+i)+.21*b;
      push(list,'marker',at(p.x,p.y,p.z),b?cool:null);
      push(list,'star',at(p.x,y,p.z,a,0,-t*.29,.342),b?glow:lit);
      if(b&&N.walked&(1<<((i+1)%3)))ray(list,p,q,.33);
      shine(p.x,y,p.z,1.25,b?glow:cool,.51);
    }
    draw('zodiac',0,3.24+.22*sin(t*.8),0,t*.17,0,t*.084,1,v?lit:cool,true);
    draw('star',0,3.25,0,a,0,t*.33,.46+(litAll ? .31:0),glow);
    if(near)shine(x,y+3.25,z,2.34,lit,.51);
  }
  if(id==='rain'){
    draw('zodiac',0,4.65,-1.51,-.18*t,.28,t*.13,.793,cool,true);
    draw('star',0,4.7,-1.54,a,0,.41*t,.54,glow);
    if(near&&age<11){
      for(let i=0;i<15;i++){
        const p=(age*.467+3-i*.065)%1, u=(i*2.94+1.51),d=14+3*(i%4);
        const x0=x+cos(u)*d,z0=z+sin(u)*d,h=y+11+2*(i%3)-p*10;
        const k=sin(p*PI)*ease(0,.43,age)*(1-ease(9,11,age));
        if(k<.015)continue;
        const xx=x0+cos(u+1.4)*(p-.5)*12,zz=z0+sin(u+1.4)*(p-.5)*12;
        push(list,'meteor',at(xx,h,zz,-u-1.4+PI,0,.69,6*k,k,k),lit);
        shine(xx,h,zz,.91*k,cool,.611);
      }
    }
    shine(x,y+4.62,z-1.42,2,cool,.6);
  }
  if(id==='dawn'){
    N.sites.forEach((name,i)=>{
      const th=(i+.5)*TAU/6,lit=N.seen(name),py=2.41+.156*sin(t+i);
      draw('star',4.38*sin(th),py,4.38*cos(th),a+.215*sin(t),0,t*.14,.38,lit?glow:dim);
      if(lit&&near)shine(x+4.38*sin(th),y+py,z+4.38*cos(th),1.44,glow,.43);
    });
    const h=1.13+.12*sin(t*.68)+4.32*(v?start:0);
    draw('flower',0,.104,0,t*.11,0,0,1+(v?start:0),warm);
    draw('zodiac',0,h,0,t*.154,t*.163,t*.2,.42+(v?start:0),warm,true);
    if(N.complete())draw('star',0,h,0,a,0,t*.18,.33+(v?start*.86:0),glow);
    shine(x,y+h,z,2.64+(v?2.2:0),glow,.32+.32*pulse);
  }
  if(v&&near&&age<5){
    for(let i=0;i<9;i++){
      const u=i*2.34+t*1.49,d=1.49+.7*cos(u*.61),h=age*1.31+.34*i;
      draw('light',sin(u)*d,h,cos(u)*d,t,0,0,1.3*effect,white);
    }
  }
}
function guide(list,t){
  const o=N.target(),p=g.P;
  if(!o)return;
  const d=hypot(p.x-o.x,p.z-o.z);
  if(d<1.2)return;
  const a=atan2(o.x-p.x,o.z-p.z),k=1.1+.19*sin(t*3);
  for(let j=0;j<(DW.stage?10:16);j++){
    const s=.95+((j+t*.61)%16)*1.75;if(s>d-.6)continue;
    const x=p.x+s*sin(a),z=p.z+s*cos(a),y=DW.h(x,z)+(N.phase==='field' ? .72:.37)+.13*sin(s+t);
    push(list,'dot',at(x,y,z,t+j,0,0,.37*k),glow);
    if(j<8)shine(x,y,z,.47,glow,.53);
  }
}
N.shine=shine;
const dyn=E.dyn;
E.dyn=function(list){
  halos.length=0;dyn?.apply(this,arguments);
  if(!DW.on()||g.scene?.cam?.[0]<1500)return;
  N.ensure();
  const p=g.P;
  if(N.phase==='hill'||N.phase==='field'){
    const hill=N.phase==='hill',t=N.time;
    // Motes have fixed roots in the meadow and fade as they pass the camera.
    for(let i=0;i<142;i++){
      const x=G.DWORLD.X+32*sin(i*2.39996)+.43*cos(t*.68+i*.34);
      const z=G.DWORLD.Z+(hill?-22:0)+Math.sin(i*1.45213)*(hill?39:32)+.44*Math.sin(t*.4+i*.34);
      const d=hypot(p.x-x,p.z-z);
      if(d>20||d<1.1)continue;
      const h=DW.h(x,z)+.38+1.27*(1+sin(t*.7+i*1.31)),k=.5+.5*sin(i*1.615+t*1.24);
      const cam=g.scene.cam,dist=hypot(cam[0]-x,cam[1]-h,cam[2]-z);
      if(k<.19||dist<1.4)continue;
      shine(x,h,z,Math.min(.021*dist,.04+.097*k),hill?lit:warm,.84*k*(1-ease(9,20,d))*ease(1.4,3.6,dist));
    }
  }
  for(const o of N.active){
    const d=hypot(p.x-o.x,p.z-o.z);
    if(d>114)continue;
    sculpture(list,o,N.time,d<38);
  }
  if(!g.cineOn)guide(list,N.time);
};
// Soft billboards share one small radial mesh. The game renders this pass
// after all opaque geometry so a halo is hidden by a shoulder or a branch.
let soft;
function halo(){
  const m=new GB(0);
  const v=(a,r,q)=>m.d.push(r*cos(a),r*sin(a),0,0,0,1,1,1,1,q,0);
  const fade=[[0,.88],[.083,.57],[.32,.18],[.72,.042],[1,0]];
  for(let j=1;j<fade.length;j++)for(let i=0;i<16;i++){
    const a=i*TAU/16,b=(i+1)*TAU/16;
    v(a,...fade[j-1]);v(a,...fade[j]);v(b,...fade[j]);
    v(a,...fade[j-1]);v(b,...fade[j]);v(b,...fade[j-1]);
  }
  return R.mesh(m);
}
const flat=E.flats;
E.flats=function(list){
  flat?.apply(this,arguments);
  if(!DW.on()||!halos.length)return;
  if(!soft)soft=halo();
  const cam=g.scene.cam;
  for(const [x,y,z,r,c,a] of halos){
    const dx=cam[0]-x,dz=cam[2]-z,dy=y-cam[1];
    list.push({mesh:soft,m:at(x,y,z,atan2(dx,dz),atan2(dy,hypot(dx,dz)),0,r),color:[Math.min(1,c[0]),Math.min(1,c[1]),Math.min(1,c[2]),a]});
  }
};
})(window.G);
