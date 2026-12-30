/* 약속의 길 · 돌결과 손자국
   Built on the first visit. Keep the collision footprint, the landing height
   and the rope anchor in the same coordinates as the traversal code. */
'use strict';
(function(G){
const R=G.R,art=G.Rockwork={},tau=2*Math.PI,{sin,cos,abs}=Math;
const tint=(x,y,t)=>{
  const u=1-t;
  return (((x>>16)*u+(y>>16)*t)<<16)|((((x>>8)&255)*u+((y>>8)&255)*t)<<8)|
    ((x&255)*u+(y&255)*t);
};
function random(seed){return ()=>((seed=(seed*16807)%2147483647)/2147483647);}
function rod(g,a,b,r,t,c,n=5){
  const vx=b[0]-a[0],vy=b[1]-a[1],vz=b[2]-a[2],d=Math.hypot(vx,vy,vz);
  if(d<.0004)return;
  g.cyl(t,r,d,n,{at:a.map((v,i)=>(v+b[i])*.5),ry:Math.atan2(vx,vz),rx:Math.acos(vy/d),c,raw:true,j:.03});
}
// Each lip has its own fractures. The offsets of a seam are shared by
// the two beds that meet there, so even a grazing view has no holes.
function outcrop(g,mat,id,X,Y,Z,w,h,rest){
  const rnd=random(139+71*id),s=w/2,t=Y+h,N=16,n=Math.max(1,Math.round(h/1.22));
  const a=[],face=[],r0=[],r1=[];
  for(let j=0;j<N;j++){
    const u=tau*j/N,cr=cos(u),sn=-sin(u),r=1/Math.pow(cr**8+sn**8,1/8);
    a.push([cr*r,sn*r]);r0.push(.935+rnd()*.08);r1.push(.92+rnd()*.09);
    face.push(.03+.19*rnd());
  }
  const palette=[0x675545,0x615247,0x706153,0x655b4f,0x594e49];
  const base=palette[Math.floor(rnd()*palette.length)];
  let last=null;
  const ring=(y,R,D,c,k=0,shift=null)=>{
    const vertices=[];
    for(let j=0;j<N;j++){
      const [x,z]=a[j], f=Math.max(0,y/h),r=R*(1-k+k*((1-f)*r0[j]+f*r1[j]))+D*(rnd()-.5);
      vertices.push([X+r*x,Y+y+(shift?shift[j]:0),Z+r*z]);
    }
    if(last){
      for(let j=0;j<N;j++){
        const m=(j+1)%N;
        g.quadN(last[j],last[m],vertices[m],vertices[j],{c:tint(c,0x382e2d,face[j]),j:.12,ol:.55});
      }
    }
    return last=vertices;
  };
  ring(-.18,s,.08,base,1);
  for(let i=1;i<n;i++){
    const y=(h-.23)*(i+(rnd()-.5)*.31)/n;
    const shift=a.map(([x,z],j)=>.092*sin(id+x+i+z*1.9)+.023*sin(j*3.7+i));
    ring(y-.072,s-.019,.054,base,1,shift);
    ring(y,s-.072,.068,tint(base,0x2c201f,.36),1,shift);
    ring(y+.069,s-.007,.055,tint(base,i%2?0xb1957b:0x88765e,.34),1,shift);
  }
  const seam=a.map(([x,z])=>.043*sin(x*2.8+z*1.3+id));
  ring(h-.275,s-.036,.05,base,.9,seam);
  ring(h-.222,s-.076,.038,0x423632,.8,seam);
  ring(h-.16,s+.022,.046,0x8a7360,.48,seam);
  ring(h-.051,s+.038,.03,0xa68867,.27);
  const cap=rest?0x8b9961:0xb69d7c;
  const lip=ring(h+.008,s-.028,.036,rest?0xbac581:0xe3bd89,.22);
  const centre=[X,t+.014,Z];
  for(let j=0;j<N;j++){
    g.tri(centre,lip[j],lip[(j+1)%N],{c:tint(cap,rest?0xb5af77:0xd2b494,rnd()*.38),j:.03,ol:.18});
  }
  // Veins along broken edges, with small gaps instead of a luminous border.
  for(let j=0;j<N;j++){
    if(rnd()<.32)continue;
    const a=lip[j],b=lip[(j+1)%N],col=rest?0xbcd28c:0xe3c494;
    const p=(u,v)=>[X+((a[0]-X)*(1-u)+(b[0]-X)*u)*v,t+.017,Z+((a[2]-Z)*(1-u)+(b[2]-Z)*u)*v];
    mat.quadN(p(.11,.985),p(.83,.994),p(.92,.964),p(.26,.915+rnd()*.04),{c:col,ol:0});
    if(j%3===1){
      const c=p(.65,.87);
      const u=[c[0]+.07,t+.016,c[2]-.08];
      g.tri(p(.64,.99),c,p(.69,.99),{c:0x685445,ol:0});
      rod(g,c,u,.009,.004,0x806950,3);
    }
  }
  for(let k=0;k<(rest?70:21);k++){
    const j=Math.floor(rnd()*N),p=lip[j],u=rest?.56+rnd()*.43:.79+rnd()*.17;
    const x=X+(p[0]-X)*u+(rnd()-.5)*.093,z=Z+(p[2]-Z)*u+(rnd()-.5)*.093;
    const r=.011+rnd()*(rest?.086:.046);
    const c=rest?tint(0x5d7849,0xbbc780,rnd()):tint(0x726155,0xdcc096,rnd());
    const y=t+.016+.003*rnd();
    g.tri([x-r,y,z],[x+r*.62,y,z+r*.65],[x+r,y,z-r*.72],{c,ol:0});
    if(rnd()>.3||!rest)continue;
    // Small folded leaves. A ragged edge reads distinctly from a distance.
    const f=rnd()*tau,dx=sin(f),dz=cos(f);
    for(let m=-2;m<=2;m++){
      const u=r*(1.45+rnd()),a=[x,y,z],l=[x+dx*u*m*.53,y+u*.61,z+dz*u*m*.53];
      const b=[l[0]+dz*r*.4,l[1]-.02,l[2]-dx*r*.4],d=[l[0]-dz*r*.4,l[1]-.02,l[2]+dx*r*.4];
      const e=[x+dx*u*m*.86,y+u*(1.27-.19*abs(m)),z+dz*u*m*.86];
      g.tri(a,b,l,{c:0x788a45,ol:0});g.tri(l,b,e,{c:0xc5c777,ol:0});
      g.tri(a,l,d,{c:0x94aa53,ol:0});g.tri(d,l,e,{c:0xa7b460,ol:0});
    }
  }
}
function rope(g,x,y,z,h){
  const dark=0x7d573b,light=0xc99d6b;
  g.cyl(.028,.028,h+.06,7,{at:[x,y+h*.5,z],c:dark});
  for(let j=0;j<2;j++)g.surf((u,v)=>{
    const a=tau*u,phase=v*tau*h*3.2+j*Math.PI;
    return [x+.019*cos(phase)+.017*cos(a),y+h*v,z+.019*sin(phase)-.017*sin(a)];
  },4,Math.round(h*17),{c:j?0x996d47:light,ol:.2});
  for(let q=.6;q<h;q+=.75){
    for(const j of [-1,0,1])g.cyl(.058,.056,.031,7,{at:[x,y+q+.028*j,z],rx:.19*j,rz:.11,c:j?light:dark});
  }
  for(let m=0;m<7;m++){
    const f=m*.27;
    rod(g,[x,y+h+.036+.079*sin(f),z+.15*(1-cos(f))],
      [x,y+h+.036+.079*sin(f+.27),z+.15*(1-cos(f+.27))],.034,.034,light,6);
  }
  rod(g,[x,y+h+.109,z+.18],[x,y+h+.105,z+.44],.033,.033,light,6);
  g.cyl(.055,.044,.19,7,{at:[x,y+h+.091,z+.44],c:0x765036});
  for(let i=0;i<3;i++)g.cyl(.077,.075,.028,9,{at:[x,y+h+.067+i*.025,z+.44],c:i===1?dark:light});
}
art.ledges=(g,c,steps)=>{
  const mat=new G.GB(504),{x:X,z:Z,y:Y}=c.st;
  steps.forEach(([x,z,w,h,rest,top],i)=>{
    outcrop(g,mat,i,X+x,Y,Z+z,w,h,rest);
    if(top)rope(g,X+x,Y,Z+z-w*.5-.1,h);
    else{
      const next=steps[i+1],u=next[0]-x,v=next[1]-z,turn=Math.atan2(u,v);
      // A pair of ochre brush strokes pointing along the ridge.
      const D=.5*w/Math.max(abs(sin(turn)),abs(cos(turn)));
      for(const d of [-1,1]){
        const anchor=f=>[X+x+sin(turn)*(D-.173-f*.119)+d*cos(turn)*f*.144,Y+h+.023,Z+z+cos(turn)*(D-.173-f*.119)-d*sin(turn)*f*.144];
        rod(mat,anchor(.02),anchor(.85),.022,.012,0xf9dfa0);
        rod(mat,anchor(.94),anchor(1.13),.011,.006,0xe7bf76);
      }
    }
  });
  return R.mesh(mat);
};
let firefly=null,guideM=G.m4();
art.guide=(list,c,steps,i,t)=>{
  const b=steps[i];if(!b || i>=20)return;
  if(!firefly){
    const m=new G.GB(505);
    for(let j=0;j<7;j++){
      const h=.008+j*.017;
      m.sph(.027-j*.0013,6,4,{at:[.028*sin(j*1.4),h,.027*cos(j*1.9)],s:[1,1.28,1],c:j%2?0xffca71:0xffed9c,ol:0});
    }
    firefly=R.mesh(m);
  }
  const prev=steps[i-1]||[0,10],a=Math.atan2(prev[0]-b[0],prev[1]-b[1]),d=b[2]*.37;
  G.m4trs(guideM,c.st.x+b[0]+sin(a)*d,c.st.y+b[3]+.041+.015*sin(t*2),c.st.z+b[1]+cos(a)*d,t*.31);
  const v=.89+.17*sin(t*3);
  list.push({mesh:firefly,m:guideM,emis:[1.41*v,.82*v,.28*v]});
};
// A vessel keeps its body when the contents have been taken. The cord,
// stopper and the painted shoulder are separate from the hollow wall.
const groove=(x,y,z)=>[5,z+.72*y,x],weave=(x,y,z)=>[7,x+.49*z,y];
function band(g,m,r,y,w,c){
  g.lathe([[r,y-w*.5],[r+.003,y],[r,y+w*.5]],22,{m,c,raw:true,j:.01,ol:.05});
}
function vase(g,m,i,large=false){
  const slip=[0xb56843,0xcd8351,0xa8613c,0xbc7951][i%4],ink=i%3?0x743826:0x554336;
  const chalk=large?0xf0cb86:i%2?0xe1ae73:0xcf915d;
  g.lathe([[.12,.005],[.174,.014],[.193,.075],[.257,.204],[.303,.355],[.303,.417],[.272,.515],[.224,.558],[.156,.58],[.155,.63],[.182,.647],[.18,.672],[.142,.67],[.13,.623],[.134,.59],[.19,.52],[.19,.462]],large?28:15,{m,c:slip,raw:true,j:.04});
  g.cyl(.194,.182,.01,14,{m,at:[0,.461,0],c:0x34231d,raw:true});
  g.cyl(.213,.163,.044,17,{m,at:[0,.023,0],c:0x784735,raw:true});
  band(g,m,.181,.653,.023,ink);
  band(g,m,.158,.607,.02,chalk);
  band(g,m,.305,.368,.021,ink);
  band(g,m,.306,.401,.036,chalk);
  band(g,m,.302,.431,.014,ink);
  band(g,m,.274,.511,.015,chalk);
  for(const d of [-1,1]){
    g.surf((u,v)=>{
      const a=tau*u,theta=(v-.5)*3.37;
      return [d*(.236-.043*theta+.098*cos(theta)+.022*cos(a)*cos(theta)),.526+(.081+.023*cos(a))*sin(theta),.025*sin(a)];
    },6,9,{m,c:i%2?ink:slip,flip:d<0,ol:.6});
  }
  const N=large?21:12;
  for(let k=0;k<N;k++){
    const pt=(offset,r,y)=>[r*cos(tau*(k+offset)/N),y,r*sin(tau*(k+offset)/N)];
    g.tri(pt(.1,.301,.445),pt(.86,.301,.445),pt(.5,.284,.49),{m,c:k%2?chalk:ink,ol:0});
  }
  if(!large)return;
  for(let k=0;k<10;k++){
    const f=k*tau/10;
    const w=(u,y)=>{const rad=.265+(y-.217)*.31;return [rad*sin(f+u),y,rad*cos(f+u)]};
    g.quadN(w(-.012,.217),w(.012,.217),w(.012,.339),w(-.012,.339),{m,c:chalk,ol:0});
    for(let j=0;j<4;j++)for(const d of [-1,1]){
      const y=.222+.022*j;
      g.tri(w(0,y),w(d*.087,y+.041),w(0,y+.016),{m,c:chalk,ol:0});
      g.tri(w(0,y+.016),w(d*.087,y+.041),w(0,y),{m,c:chalk,ol:0});
    }
  }
}
function seal(g,i){
  g.lathe([[.141,0],[.181,.022],[.168,.042],[.113,.069],[.049,.083],[.039,.099],[.054,.117],[.039,.132],[0,.139]],21,{c:i%2?0x8d4e32:0xae623c,raw:true});
  band(g,null,.178,.03,.015,0xedbf68);
  g.cyl(.036,.036,.018,11,{at:[0,.133,0],c:0xd99c55});
}
function broken(g,rnd){
  const N=27,o=[];
  for(let i=0;i<N;i++)o.push(i<5||i>22?.118+rnd()*.16:.38+rnd()*.245);
  const point=(i,z,y)=>[z*sin(tau*i/N),y,z*cos(tau*i/N)];
  for(let i=0;i<N;i++){
    const n=(i+1)%N;
    const section=k=>{
      const y=o[k],r=.19+.16*sin(4.06*y);
      return [point(k,.198,.002),point(k,.247,.094),point(k,r,y),point(k,r-.021,y-.008),point(k,.208,.093)];
    };
    const a=section(i),b=section(n);
    for(let j=0;j<4;j++)g.quadN(a[j],b[j],b[j+1],a[j+1],{c:[0x8b4a30,0xa75e36,0xe6aa72,0x693a26][j]});
  }
  g.cyl(.213,.191,.014,15,{at:[0,.094,0],c:0x4b2b1d});
  band(g,null,.239,.074,.026,0xe4af77);
  for(let j=0;j<12;j++){
    const a=rnd()*tau,r=.302+rnd()*.21;
    g.tri([-.071,.01,0],[.076,.012,.062],[.051,.03,-.092],{ry:1.8*a,at:[r*sin(a),.008,r*cos(a)],c:j%3?0xc97947:0xd6a064});
  }
}
function purse(g){
  g.surf((u,v)=>{
    const a=tau*u,y=v*.423,fold=sin(11*a+v*1.9)*.012+cos(6*a+v*.62)*.008;
    const r=.037+.19*Math.pow(Math.max(0,sin(Math.PI*(.1+v*.91))),1.25)-.055*v+fold+.095*Math.pow(v,12);
    return [r*cos(a),y+.006*cos(a*7)*v,-r*sin(a)*.88];
  },38,17,{fibre:weave,cuv:(u,v)=>tint(0x75452c,0xc79862,.16+.3*v+.22*cos(69.1*u+1.9*v)),ol:.7});
  for(let j=0;j<4;j++)band(g,null,.093,.361+.009*j,.01,j%2?0xe6b76a:0xbc8247);
  g.cyl(.073,.077,.021,11,{at:[0,.405,0],c:0x573326});
  for(const sign of [-1,1]){
    const pt=u=>[.128*sin(u)*sign,.361-.054*sin(u*.5),.104+.041*cos(u)];
    for(let i=0;i<9;i++)rod(g,pt(i*tau/9),pt((i+1)*tau/9),.009,.009,0xf2ce8b,4);
    rod(g,[0,.352,.111],[sign*.082,.243,.18],.009,.008,0xdfb263);
  }
  g.cyl(.036,.036,.025,10,{rx:Math.PI*.5,at:[0,.337,.135],c:0xc45032});
}
function chips(g,rnd){
  // Silver by weight, in irregular little pieces.
  for(let j=0;j<13;j++){
    const a=j*2.4,r=.205+rnd()*.115;
    g.stone(.023+.016*rnd(),6,4,{at:[r*cos(a),.02,r*sin(a)],s:[1.24,.56,.92],c:j%3?0xdad8bc:0xd6ae6b,ol:.32});
  }
}
function chest(g,lid){
  for(let k=0;k<4;k++){
    const wood=k%2?0x895033:0xa36039;
    for(const sign of [-1,1]){
      g.box(.894,.101,.052,{at:[0,.079+k*.106,sign*.239],c:wood,fibre:groove});
      g.box(.057,.101,.427,{at:[sign*.414,.079+k*.106,0],c:wood,fibre:(x,y,z)=>[5,x+.77*y,z]});
    }
    lid.box(.895,.075,.136,{at:[0,.038,-.069-k*.136],c:k%2?0xb57038:0xa96236,fibre:groove});
  }
  g.box(.885,.084,.488,{at:[0,.051,0],c:0x5b3520,fibre:groove});
  g.box(.815,.01,.439,{at:[0,.223,0],c:0x412117});
  for(const dx of [-.326,.326]){
    for(const sign of [-1,1]){
      g.box(.07,.429,.025,{at:[dx,.247,sign*.268],c:0x523126});
      for(const y of [.081,.223,.408])g.sph(.015,6,5,{at:[dx,y,sign*.284],c:0xe5aa65,ol:.1});
    }
    lid.box(.07,.021,.549,{at:[dx,.084,-.271],c:0x623927});
    for(const z of [-.05,-.5])lid.sph(.016,6,5,{at:[dx,.093,z],c:0xe0bb72,ol:.1});
    lid.cyl(.041,.041,.139,9,{at:[dx,.026,0],rz:Math.PI*.5,c:0xb68647});
  }
  for(const y of [.134,.345])g.box(.545,.016,.018,{at:[0,y,-.268],c:0xd19c62});
  lid.box(.101,.162,.025,{at:[0,-.017,-.553],c:0xc38048});
  lid.sph(.024,8,6,{at:[0,-.054,-.567],c:0xeabe69});
}
const stash=Object.create(null);
function makeToken(id){
  const g=new G.GB(836),lid=new G.GB(882),rnd=random(25);
  const m=G.m4(),n=G.m4(),temp=G.m4();
  switch(id){
    case 'echo':return null;
    case 'fox':purse(g);chips(g,rnd);break;
    case 'sage':
      broken(g,rnd);
      lid.cyl(.04,.04,.34,12,{at:[0,.043,0],c:0xebca8b,rz:Math.PI/2});
      for(const d of [-1,1])lid.cyl(.044,.044,.015,9,{at:[d*.09,.043,0],rz:Math.PI/2,c:0x854530});
      break;
    case 'quarry':chest(g,lid);break;
    default:vase(g,null,id==='jump'?0:1,true);seal(lid,id==='jump'?0:1);break;
  }
  return {mesh:R.mesh(g),cap:lid.count?R.mesh(lid):null,m,n,temp};
}
let turning=null;
art.touch=id=>{turning={id,t:0,s:G.Game.S()}};
art.update=dt=>{
  if(turning && (turning.s!==G.Game.S() || (turning.t+=dt)>.66))turning=null;
};
art.clear=()=>{turning=null;};
art.show=(list,c,s,at,y,t)=>{
  const id=c.id;
  if(id==='echo')return;
  const taken=s.flags['cvLoot_'+id],f=phase(id,taken);
  const pulse=(1-f)*(.096+.034*sin(t*2.4));
  const item=stash[id] || (stash[id]=makeToken(id));
  const {m,n,temp}=item,scale=scaleOf(id);
  if(id==='fox'&&f>=1)return;
  const x=c.st.x+at[0],z=c.st.z+at[1];
  const yaw=yawOf[id];
  const pouch=id==='fox';
  G.m4trs(m,x,y+.019+(pouch?f*.32:0),z,yaw,0,pouch?f*.42:0,scale*(pouch?1-f*f:1));
  list.push({mesh:item.mesh,m,outline:true,emis:[pulse,pulse*.68,pulse*.28]});
  if(!item.cap)return;
  if(id==='quarry')G.m4trs(temp,0,.452,.27,0,1.73*f);
  else if(id==='sage'){
    if(f>=1)return;
    G.m4trs(temp,0,.259+.205*f,0,0,0,.732+.41*f,1-f*f);
  }else G.m4trs(temp,...stopper(id,f),-.62*f,0,.13*sin(f*Math.PI));
  G.m4mul(n,m,temp);
  list.push({mesh:item.cap,m:n,outline:true,emis:[pulse,pulse*.7,pulse*.32]});
};
art.amphora=(g,x,y,z,i)=>{
  const size=1.12+.09*(i%4);
  const m=G.m4trs(G.m4(),x,y-.02,z,i*2.4,0,0,1.05,size*1.29,1.05);
  vase(g,m,i);
  g.lathe([[.141,0],[.18,.014],[.171,.036],[.094,.075],[0,.083]],13,{at:[0,.665,0],m,c:0x8b543b,raw:true});
};

// The Echo cavern. The inscription can be found in torchlight without a
// floating marker. The scratches are an in-world clue, not a translation.
art.inscription=(g,X,Y,Z)=>{
  const rnd=random(87),outline=[[-.89,-.12],[-.87,.8],[-.73,1.19],[-.39,1.39],[.41,1.34],[.82,1.08],[.91,.22],[.85,-.1]];
  const at=(x,y,z=0)=>[X+x,Y+y,Z+.137+.171*y+z];
  for(let j=0;j<outline.length;j++){
    const a=outline[j],b=outline[(j+1)%outline.length],p=at(...a),q=at(...b);
    const point=(a)=>at(a[0]*1.04,(a[1]-.64)*1.062+.64,.078);
    g.tri(at(0,.71),p,q,{c:0x77695b,ol:.26,j:.075});
    g.quadN(q,p,point(a),point(b),{c:0x978775,j:.13});
    g.quadN(point(b),point(a),at(...a,.33),at(...b,.33),{c:0x594a42,j:.1});
  }
  const stroke=(a,b,r=.016)=>{
    rod(g,at(...a),at(...b),r*1.6,r*1.16,0x39241d,4);
    rod(g,at(...a,-.016),at(...b,-.016),r*.89,r*.47,0xe1c189,4);
  };
  for(let i=0;i<5;i++){
    const x=-.25+i*.13;
    stroke([x,.57],[x+.033,.781],.019);
  }
  stroke([-.322,.591],[.328,.749]);
  for(const s of [-1,1]){
    stroke([s*.36,.64],[s*.508,.815]);
    stroke([s*.508,.815],[s*.589,.689]);
    stroke([s*.51,.815],[s*.5,1.059]);
    stroke([s*.48,.824],[s*.62,.998]);
    stroke([s*.42,.52],[s*.3,.408]);
  }
  for(let k=0;k<8;k++){
    const a=k*tau/8;
    stroke([cos(a)*.076,.992+sin(a)*.076],[cos(a)*.153,.992+sin(a)*.153],.012);
  }
  for(let j=0;j<12;j++)g.stone(.045+.099*rnd(),6,4,{at:at((rnd()-.5)*1.6,.017,-.2*rnd()),s:[1.32,.81,1],c:j%2?0x82705a:0x70604e});
};

// The torch stays in the right hand. The free hand follows the actual
// stopper, the hinge or the tie. A jar on a plinth is opened standing.
const ease=(a,b,v)=>{const x=G.clamp((v-a)/(b-a),0,1);return x*x*(3-2*x);};
const yawOf={quarry:-.32,fox:2.84,jump:.41,hidden:0,sage:3.25};
const scaleOf=id=>id==='hidden'?1.42:id==='fox'?1.16:1;
const phase=(id,taken)=>taken?ease(0,.58,turning?.id===id?turning.t:1):0;
const stopper=(id,f)=>{
  const k=sin(f*Math.PI);
  return id==='jump' ? [.16*f,.664-.631*f+.206*k,.481*f]
    : [.382*f,.664-.631*f+.157*k,-.063*f];
};
const lipOf=(c,f)=>{
  const id=c.id;
  if(id==='quarry')return [0,.485+.525*sin(1.73*f),.27-.53*cos(1.73*f)];
  if(id==='fox')return [0,.365+.12*f,0];
  if(id==='sage')return [0,.37+.17*f,0];
  const q=stopper(id,f);
  q[1]+=.124;
  return q;
};
art.grip=(p,c)=>{
  const id=c.id,spot=c.loot.at;
  const top=spot?null:G.Caves.course()[20],yaw=yawOf[id];
  const f=phase(id,G.Game.S().flags['cvLoot_'+id]);
  const [x,y,z]=lipOf(c,f),k=scaleOf(id);
  const dx=c.st.x+(spot?spot[0]:top[0]-.7)-p.x,dz=c.st.z+(spot?spot[1]:top[1])-p.z;
  return [dx+k*(cos(yaw)*x+sin(yaw)*z),c.st.y-p.y+(c.loot.dy||top?.[3]||0)+.019+y*k,dz+k*(cos(yaw)*z-sin(yaw)*x)];
};
G.Motion.POSES.cvLid=(rig,t)=>{
  const k=ease(.03,.48,t)*(1-ease(.72,.99,t)),B=G.HBI;
  rig.rot[3*B.chest]+=.124*k;
  rig.rot[3*B.chest+1]+=.149*k;
  rig.rot[3*B.head]+=.048*k;
  rig.rot[3*B.fArmL]-=.27*k;
};
G.Motion.POSES.cvLid.up=true;
art.hands=(p,a,tool)=>{
  const c=p.caveContainer;
  if(!c||G.Caves.current()!==c||p.act!=='pick'&&p.act!=='cvLid')return;
  const t=p.actT/p.actDur;
  const H=G.Human,r=p.rig,b=G.HBI;
  const w=ease(.105,.447,t)*(1-ease(.733,.956,t)),standing=c.id==='hidden';
  const bend=(standing?.293:c.id==='sage'?.693:c.id==='fox'?.54:c.id==='quarry'?.268:.043)*ease(.069,.406,t)*(1-ease(.61,.88,t));
  r.rot[3*b.pelvis]+=bend*.356;
  r.rot[3*b.thighL]-=bend*.356;
  r.rot[3*b.thighR]-=bend*.356;
  r.rot[3*b.chest]+=bend*.644;
  r.rot[3*b.head]-=bend*.652;
  // Left shoulder comes forward first. Do not translate the feet.
  r.rot[3*b.chest+1]-=(standing?.38:.18)*w;
  if(tool==='torch'){
    const hold=ease(0,.145,t)*(1-ease(.859,1,t));
    const drop=standing?0:ease(.012,.34,t)*(1-ease(.682,1,t));
    H.reach(r,'R','w',[-.457,1.253-.415*drop,.349],hold,[.82,-1,-.23]);
    G.Grasp.aim(r,false,[-.23,.96,.15],hold,1.59);
  }
  if(w<.001)return;
  const [x,y,z]=art.grip(p,c),dy=standing?.003:.039;
  const l=x*cos(a)-z*sin(a),d=x*sin(a)+z*cos(a);
  H.reach(r,'L','w',[l+.006,y+dy,d-.084],w,[.93,-.81,-.41]);
  // Curl over the edge without flipping the elbow through the chest.
  const f=H.frameOf(r,b.fArmL).R,rx=standing?.039:.437;
  const m=[];
  for(let i=0;i<3;i++){
    const dx=f[i],dy=f[3+i],dz=f[6+i];
    m.push(-cos(rx)*dy-sin(rx)*dz,sin(rx)*dy-cos(rx)*dz,dx);
  }
  const u=H.angles(m,0,0,0);
  for(let i=0;i<3;i++)r.rot[b.handL*3+i]+=G.angDiff(r.rot[b.handL*3+i],u[i])*w;
};
// Small shift toward the working hand. Give the view back on the same
// curve and only where the freely chosen camera has room for this move.
art.frame=(p,cam,dt,auto)=>{
  if(!p.caveContainer){cam.grip=null;return null;}
  const t=p.actT/p.actDur,c=p.caveContainer;
  if(!cam.grip){
    const point=Math.atan2(sin(p.face+Math.PI-.88-cam.yaw),cos(p.face+Math.PI-.88-cam.yaw));
    const angle=G.clamp(point,-.94,.94);
    const dx=sin(cam.yaw+angle),dz=cos(cam.yaw+angle);
    const room=G.Caves.boom(c,p.x,p.y+.9,p.z,dx,.18,dz,2.79);
    cam.grip={angle:angle*ease(1.12,2.18,room),allow:auto?1:0};
  }
  const q=cam.grip;
  if(!auto)q.allow=Math.max(0,q.allow-dt*5);
  q.k=q.allow*ease(0,.48,t)*(1-ease(.651,1,t));
  q.pivot=c.id==='hidden'?1.32:c.id==='sage'?.62:.748;
  return q;
};
// Small bodies, articulated forearms, scalloped membranes. Keep the
// silhouettes out of the near plane, especially above the first landing.
let bat=null;
function buildBats(){
  const g=new G.GB(329);
  g.sph(.025,7,6,{s:[.83,.76,1.97],at:[0,0,-.01],c:0x4e372d});
  g.sph(.019,7,5,{s:[1,.92,1.2],at:[0,.006,.032],c:0x56382f});
  g.sph(.009,6,4,{s:[1.1,.78,1.4],at:[0,.002,.047],c:0x302322});
  const result={};
  for(const d of [-1,1]){
    g.sph(.009,6,4,{at:[d*.011,.021,.033],s:[.7,1.66,.49],rz:-d*.39,c:0x8a5549});
    g.sph(.0022,5,4,{at:[d*.011,.009,.049],c:0xb6744c});
    const a=new G.GB(310),b=new G.GB(311);
    const fold=(part,u,v,w,c)=>{
      part.tri(u,v,w,{c,ol:.25});
      part.tri(w,v,u,{c:tint(c,0xa76b54,.11),ol:.25});
    };
    const start=[d*.008,.007,.017],arm=[d*.065,.016,.02],wrist=[d*.099,0,.056],tail=[d*.099,0,-.054];
    rod(a,start,arm,.006,.0045,0x56372e);
    rod(a,arm,wrist,.0045,.003,0x735047);
    fold(a,start,arm,[d*.014,0,-.045],0x39282b);
    fold(a,arm,[d*.014,0,-.045],tail,0x412d33);
    fold(a,arm,tail,wrist,0x432d31);
    const root=[0,0,.056],fingers=[[0,0,-.054],[d*.033,-.003,-.056],[d*.071,.004,-.047],[d*.113,.007,-.011]];
    for(let j=0;j<fingers.length;j++){
      const q=fingers[j];
      rod(b,root,q,.0036,.0014,0x6f4b46,4);
      if(!j)continue;
      const p=fingers[j-1],k=j===3?.004:.009;
      const arch=[(p[0]+q[0])*.5,k,(p[2]+q[2])*.5+.01];
      fold(b,root,p,arch,0x4b3037);fold(b,arch,q,root,0x402b34);
    }
    result[d]=[R.mesh(a),R.mesh(b)];
  }
  result.body=R.mesh(g);
  return result;
}
const tmp=G.m4();
art.bats=(list,animals,cam)=>{
  if(!animals.length)return;
  const flock=bat||(bat=buildBats());
  for(const b of animals){
    const d=Math.hypot(b.x-cam.x,b.y-cam.y,b.z-cam.z);
    if(d<.487)continue;
    const t=b.ph-b.t*(29.7+1.48*b.ph),beat=sin(t),bank=.23*sin(t*.17);
    const k=(.91+.093*cos(b.ph))*ease(.469,.934,d)*ease(0,.24,b.t);
    const m=b.parts||(b.parts=Array.from({length:5},()=>G.m4()));
    G.m4trs(m[0],b.x,b.y,b.z,Math.atan2(b.vx,b.vz),-.08-.097*beat,bank,k);
    list.push({mesh:flock.body,m:m[0]});
    for(const side of [-1,1]){
      const i=side===1?1:3;
      G.m4trs(tmp,0,0,0,.06*side*sin(t+.91),0,side*(.211+.738*beat));
      G.m4mul(m[i],m[0],tmp);
      G.m4trs(tmp,side*.099,0,0,.11*side*(1+sin(t-.72)),0,side*(.44*sin(t-1.18)-.35));
      G.m4mul(m[i+1],m[i],tmp);
      list.push({mesh:flock[side][0],m:m[i]},{mesh:flock[side][1],m:m[i+1]});
    }
  }
};
})(window.G);
