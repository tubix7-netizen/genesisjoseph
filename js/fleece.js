/* Fleeces, coats and manes. The comb lives in bind space. Body markings and
   the outline colours are the ones painted by beasts.js, including piebalds. */
'use strict';
((G) => {
const F = G.Fleece = {}, TAU = Math.PI * 2, { clamp, rng } = G;
const plain = new Set(['hippo', 'porcupine']);
const thick = new Set(['bear','wolf','fox','cat','wildcat','dog','jackal','hare','hyrax','baboon','hyena']);
const long = new Set(['goat','wgoat','ibex','boar','camel','hound','mongoose']);
const len = { sheep:.019, goat:.043, hare:.069, fox:.091, bear:.062, wolf:.073, dog:.053, cat:.048, wildcat:.059, baboon:.085, boar:.047 };
const dot = (a,b) => a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const cross = (a,b) => [a[1]*b[2]-a[2]*b[1], a[2]*b[0]-a[0]*b[2], a[0]*b[1]-a[1]*b[0]];
const unit = a => { const l = Math.sqrt(dot(a,a)) || 1; return [a[0]/l,a[1]/l,a[2]/l]; };
const mix = (a,b,t) => [a[0]+b[0]*t,a[1]+b[1]*t,a[2]+b[2]*t];
const mat = (sp,id) => {
  if (id === 11 && sp === 'sheep') return 2;
  if (id === 6) return 4;
  if (id === 0 || id === 1 || id === 12 || id === 2 || id === 3) return thick.has(sp) || long.has(sp) ? 3 : 1;
  return 0; // hooves, eyes, nose, teeth, horns, tack
};
// A mipmapped, seamless comb tile with short guard hairs, little curls and
// longer strands in RGB. The fourth channel is the loose end of one lock.
F.tile = () => {
  const cv = document.createElement('canvas'), n = 512, r = rng(77184);
  cv.width = cv.height = n;
  const x = cv.getContext('2d',{willReadFrequently:true}), data = new Uint8Array(4*n*n);
  const start = (c=128) => { x.globalAlpha=1; x.fillStyle='rgb('+c+',0,0)'; x.fillRect(0,0,n,n); x.lineCap='round'; };
  function store(channel) {
    const d=x.getImageData(0,0,n,n).data;
    let mean=0; for(let i=0;i<d.length;i+=4)mean+=d[i];
    mean/=n*n;
    for(let i=0;i<d.length;i+=4)data[i+channel]=channel===3?d[i]:clamp(128+d[i]-mean,0,255);
  }
  function stroke(px,py,dx,dy,bx,by,v,w,a) {
    x.lineWidth=w; x.strokeStyle='rgb('+Math.floor(v)+',0,0)'; x.globalAlpha=a;
    const l=Math.min(px,px+dx,px+bx)-w, u=Math.min(py,py+dy,py+by)-w,
          h=Math.max(px,px+dx,px+bx)+w, b=Math.max(py,py+dy,py+by)+w;
    x.beginPath();
    for(let ox=h>=n?-n:0; ox<=(l<0?n:0);ox+=n)for(let oy=b>=n?-n:0;oy<=(u<0?n:0);oy+=n){
      x.moveTo(px+ox,py+oy); x.quadraticCurveTo(px+ox+bx,py+oy+by,px+ox+dx,py+oy+dy);
    }
    x.stroke();
  }
  for (let k=0;k<2;k++) {
    start();
    for(let i=0;i<(k?520:1150);i++) {
      const px=r()*n, py=r()*n, a=.32*Math.sin(TAU*(px+py)/n*2)+.22*(r()-.5), v=90+r()*75;
      const l=(k?109:38)*(.7+r()*.63), bend=(r()-.5)*(.20*l);
      stroke(px,py,a*l,l,a*l*.5+bend,.5*l,v,k?21:17,.7);
      for(let j=0;j<(k?14:9);j++){
        const xx=px+(r()-.5)*21, yy=py-r()*l*.24, d=l*(.56+r()*.59), f=(a+(r()-.5)*(k?.05:.27))*d;
        stroke(xx,yy,f,d,f*.5+bend+r()*3,.49*d,clamp(v+195*(r()-.5),12,246),.67+r()*1.8,.52+r()*.43);
      }
    }
    store(k?2:0);
  }
  start();
  for(let i=0;i<1370;i++){
    const px=r()*n,py=r()*n,a=r()*TAU,co=Math.cos(a),si=Math.sin(a),l=9+25*r(),f=l*(.57+r()*.53);
    const dc=l*co,ds=l*si,bx=.48*dc-f*si,by=.48*ds+f*co;
    stroke(px,py,dc,ds,bx,by,42,14,.38);
    for(let j=0;j<8;j++){
      const t=(j-3.3)*1.61;
      stroke(px-t*si,py+t*co,dc-.32*t*si,ds+.32*t*co,bx-t*si+r()*3,by+t*co+r()*3,
             clamp(100+r()*124-j*6,20,254),1.14+r()*1.55,.92);
    }
  }
  store(1); start(0);
  for(let j=0;j<35;j++){
    const s=(r()-.5)*.9, e=s*.66+(r()-.5)*.24, y=(j<6?.90+.08*r():.43+.48*r())*n;
    const px=(.5+s*.72)*n,dx=(.5+e)*n-px;
    stroke(px,5,dx,y,dx*.59+Math.sin(j)*.073*n,y*.62,255,2.5+r()*6.6,.88);
  }
  store(3);return {data,n};
};

// Relax the faceted transitions between the original clumps without touching
// the muzzle, markings, hooves or horn edges, and without shrinking the fleece.
function soften(f,d,type) {
  const sum=new Float32Array(f.n*7), ii=f.near;
  for(let j=0;j<ii.length;j+=3)for(let i=0;i<3;i++){
    const a=ii[j+i],p=a*7;
    if(!type[a])continue;
    for(let k=1;k<=2;k++){
      const b=ii[j+(i+k)%3]; if(type[b]!==type[a])continue;
      for(let u=0;u<6;u++)sum[p+u]+=d[b*11+u];
      sum[p+6]++;
    }
  }
  for(let i=0;i<f.n;i++){
    const p=i*7,q=i*11,N=sum[p+6]; if(!N)continue;
    const relax=type[i]===2?.196:type[i]===4?.30:.0;
    let mag=0;
    for(let k=0;k<3;k++){
      d[q+k]+=relax*(sum[p+k]/N-d[q+k]);
      const j=q+k+3;
      d[j]+=(relax?.61:.42)*(sum[p+k+3]/N-d[j]); mag+=d[j]*d[j];
    }
    if(mag>.01)for(let k=3;k<6;k++)d[q+k]/=Math.sqrt(mag);
  }
}
F.coat = (sp,f,d,o) => {
  const def=G.BEAST_DEF[sp];
  if(!def||def.bird||def.rep||plain.has(sp))return;
  const type=new Uint8Array(f.n);
  for(let i=0;i<f.n;i++){
    const slot=f.W[i*8+3]; type[i]=mat(sp,slot);
    // Down on the bridge and around the eye is shorter than the coat.
    if(type[i]===3 && f.W[i*8]===11 && (slot===3 || Math.hypot(d[11*i+1]-def.b[15][3],d[11*i+2]-def.b[15][4]) < .148*def.H)) type[i]=1;
    if(type[i])d[i*11+9]=-1-type[i];
    else if((f.W[i*8]===11||f.W[i*8]===15)&&(slot===8||slot===13))d[i*11+9]=-13;
  }
  soften(f,d,type);
  const clip=sp==='sheep' ? clamp(o.clip||0,0,2) : 0;
  if(sp==='sheep'){
    soften(f,d,type);
    // Only sheep actually clipped by the player wear the shorter coat.
    // These use the same dye, spots, joints and original low mesh indices.
    if(clip)for(let i=0;i<f.n;i++)if(type[i]===2){
      const j=i*11,H=def.H,x=d[j]/H,y=d[j+1]/H,z=d[j+2]/H;
      const body=1-G.smooth(.414,.706,z), lower=1-G.smooth(.439,.611,y);
      const k=(clip===2?1:.548);
      d[j]=H*x*(1-k*(.128+body*.145-.059*lower));
      d[j+1]-=H*k*((y-.716)*.268*body+(.026+Math.max(0,y-1.198)*.164)*(1-body));
      d[j+2]-=H*k*z*.081*body;
      if(clip===2||lower>.76){type[i]=1;d[j+9]=-2;}
    }
  }
  const pigment=({leopard:1,cheetah:2,fallow:3,hyena:4,gazelle:5,ibex:6,oryx:7,lion:9,hare:10,cat:14,wildcat:14})[sp]||8;
  const eye=def.b[15]||def.b[11],diam=Math.hypot(eye[3]-def.n[1],eye[4]-def.n[2]);
  const dye=new Float32Array([pigment,eye[3]/def.H,eye[4]/def.H,diam/def.H]);
  // Use the projected centre of the cornea on the finished mesh.
  for(let i=0;i<f.n;i++)if(f.W[i*8]===15&&f.W[i*8+3]===8){
    dye[1]=d[i*11+1]/def.H;dye[2]=d[i*11+2]/def.H;
    break;
  }
  return {sp, f, d, type, dye, clip,H:def.H, tack:!!(o.pack||o.saddle||o.royal)};
};

// Interpolate the *weights* at each follicle, not the packed bone number.
function skin(f,a,b,c,l,m,n,ws) {
  ws.fill(0);
  const W=f.W;
  for(let k=0;k<3;k++){
    const j=(k===0?a:k===1?b:c)*8,w=k===0?l:k===1?m:n,t=W[j+2]/255;
    ws[W[j]]+=w*(1-t);ws[W[j+1]]+=w*t;
  }
  let i=0,j=1;
  if(ws[i]<ws[j]){i=1;j=0;}
  for(let k=2;k<ws.length;k++)if(ws[k]>ws[i]){j=i;i=k;}else if(ws[k]>ws[j])j=k;
  return ws[j]<.009?i:i+j*32+Math.round(255*ws[j]/(ws[i]+ws[j]))*1024;
}

// Smooth only the exposed edges of the face, ears, eyes and lower legs.
// Adjacent triangles share their new midpoint even across a mixed LOD edge.
F.round = (coat,verts,ind) => {
  const {f,type}=coat, mid=new Map(),extra=[],next=[],ws=new Float32Array(25);
  function edge(a,b){
    const ba=f.W[a*8],bb=f.W[b*8],pa=f.W[a*8+3],pb=f.W[b*8+3];
    if(ba<7||bb<7||ba===15||pa>13||type[a]!==type[b]||pa!==pb||ba!==bb)return -1;
    const key=Math.min(a,b)*65536+Math.max(a,b);
    if(mid.has(key))return mid.get(key);
    const A=a*11,B=b*11,e=[verts[B]-verts[A],verts[B+1]-verts[A+1],verts[B+2]-verts[A+2]];
    const n=[verts[A+3],verts[A+4],verts[A+5]], m=[verts[B+3],verts[B+4],verts[B+5]];
    const an=dot(n,e),bm=dot(m,e),id=(verts.length+extra.length)/11;
    if(id>=65535||dot(n,m)<.13)return -1;
    const u=unit(mix(n,m,1));
    for(let j=0;j<3;j++)extra.push(.5*(verts[A+j]+verts[B+j])+.127*(bm*m[j]-an*n[j]));
    extra.push(...u);
    for(let j=6;j<=9;j++)extra.push((verts[A+j]+verts[B+j])*.5);
    extra.push(skin(f,a,b,b,.5,.5,0,ws));
    mid.set(key,id);return id;
  }
  for(let j=0;j<f.near.length;j+=3){
    const a=ind[j],b=ind[j+1],c=ind[j+2];
    const e=edge(a,b),g=edge(b,c),h=edge(c,a);
    if(e<0&&g<0&&h<0)next.push(a,b,c);
    else if(e>=0&&g>=0&&h>=0)next.push(a,e,h,e,b,g,h,g,c,e,g,h);
    else if(e>=0&&g>=0)next.push(e,b,g,a,e,c,e,g,c);
    else if(g>=0&&h>=0)next.push(g,c,h,b,g,a,g,h,a);
    else if(h>=0&&e>=0)next.push(h,a,e,c,h,b,h,e,b);
    else if(e>=0)next.push(a,e,c,e,b,c);
    else if(g>=0)next.push(b,g,a,g,c,a);
    else next.push(c,h,b,h,a,b);
  }
  const v=new Float32Array(verts.length+extra.length), i=new Uint16Array(next.length+ind.length-f.near.length);
  v.set(verts);v.set(extra,verts.length);i.set(next);i.set(ind.subarray(f.near.length),next.length);
  return {verts:v,ind:i};
};

// Spread follicles by area in an interleaved order. Each level is a prefix
// of the next one so the same hairs stay put as the camera moves.
F.build = ({sp,f,d,type,H,tack,clip}) => {
  const ii=f.near,r=rng(18941+f.n),cdf=new Float32Array(ii.length/3);
  const ws=new Float32Array(25);
  let area=0;
  for(let j=0;j<ii.length;j+=3){
    const a=ii[j],b=ii[j+1],c=ii[j+2],t=type[a]; cdf[j/3]=area;
    if(!t || !type[b] || !type[c])continue;
    const A=a*11,B=b*11,C=c*11, bone=f.W[a*8];
    if(tack&&bone===0&&Math.abs(d[A+2])<.32*H&&d[A+1]>.79*H)continue;
    const x=d[B]-d[A],y=d[B+1]-d[A+1],z=d[B+2]-d[A+2];
    const u=d[C]-d[A],v=d[C+1]-d[A+1],w=d[C+2]-d[A+2];
    const a2=Math.sqrt((y*w-z*v)**2+(z*u-x*w)**2+(x*v-y*u)**2);
    cdf[j/3]=area+=a2*(t===2?1.8:t===4?(sp==='horse'?4.26:2.8):bone>=7&&bone<=10?.25:bone===11?.63:t===3?1:.43);
  }
  const total=sp==='sheep'?(clip===2?2240:5872):sp==='horse'?5960:sp==='lion'?5376:thick.has(sp)?5904:long.has(sp)?4336:2720;
  const verts=new Float32Array((total*12+240)*11),ind=new Uint16Array(total*30+550), cuts=[];
  let V=0,I=0,locks=0;
  const reach=({hare:.198,cat:.246,wildcat:.216,lion:.111,leopard:.146,cheetah:.137,fox:.126,dog:.075,wolf:.076,hyrax:.12,mongoose:.155})[sp];
  if(reach){
    const muzzle=G.BEAST_DEF[sp].n;
    for(const side of [-1,1])for(let j=0;j<9;j++){
      const t=j/8,L=reach*H*(.62+r()*.48),up=(t-.4)*.64+(r()-.5)*.17, value=.70+r()*.24;
      const z=muzzle[2]-H*(.026+r()*.034),h=muzzle[1]+H*(.02*t-.01+r()*.02);
      for(let step=0;step<=5;step++){
        const u=step*.2,thick=(1-.97*u)*L*.0072;
        for(let k=0;k<2;k++){
          const p=11*V++;
          verts[p]=side*(.019*H+L*u);
          verts[p+1]=h+L*u*(up-.26*u)+(k?1:-1)*thick;
          verts[p+2]=z+L*u*(.52-.42*u);
          verts[p+3]=.32*side;verts[p+4]=.51;verts[p+5]=.79;
          verts[p+6]=value;verts[p+7]=value*.96;verts[p+8]=value*.91;verts[p+9]=-6;verts[p+10]=11;
        }
        if(step){
          ind[I++]=V-4;ind[I++]=V-3;ind[I++]=V-2;
          ind[I++]=V-3;ind[I++]=V-1;ind[I++]=V-2;
        }
      }
    }
  }

  for(let i=0;area>0&&i<total;i++){
    let lo=0,hi=cdf.length-1,q=area*((i*.61803398875+.0383+r()*.003)%1);
    while(lo<hi){const mid=(lo+hi)>>1;if(cdf[mid]>q)hi=mid;else lo=mid+1;}
    const a=ii[lo*3],b=ii[lo*3+1],c=ii[lo*3+2],t=type[a],bone=f.W[a*8];
    const h=Math.sqrt(r()),m=h*r(),n=h-m,l=1-h,A=a*11,B=b*11,C=c*11;
    const at=k=>l*d[A+k]+m*d[B+k]+n*d[C+k],root=[at(0),at(1),at(2)];
    const wool=t===2,mane=t===4,head=bone===11||bone===13||bone===14,leg=bone>=7&&bone<=10;
    const N=unit([at(3),at(4),at(5)]),X=root[0]/H,Y=root[1]/H,Z=root[2]/H;
    const forelock=mane&&sp==='horse'&&bone===11;
    const maneHair=mane&&sp==='horse'&&!forelock;
    const frizz=Math.sin(X*39+Y*21+Math.sin(Z*36))+Math.cos(Z*21+Y*32+X*7);
    // A lock starts normal to the hide and turns toward gravity. On the
    // spine it opens away from the centre parting. Along the flank it hangs.
    const drape=clamp((1.03-Y)*3.65,0,1), bib=clamp((Z-.515)*4.3,0,1);
    const dir=wool ? [X*2.4+.286*frizz+(r()-.5)*.45,-.79-.944*drape,-.65+.32*drape+.258*frizz]
      : [.19*frizz+.35*X+(r()-.5)*.38,mane?-1.47:head?.12:leg?-2:-.68+.18*frizz,leg?-.15:mane?(sp==='goat'?.15:-.47):head?-1:-1];
    let T=unit(mix(dir,N,-dot(dir,N)));const Bn=unit(cross(N,T));
    const arc=(r()-.5)*(maneHair?.269:wool?1.07:.84);
    T=mix([T[0]*Math.cos(arc),T[1]*Math.cos(arc),T[2]*Math.cos(arc)],Bn,Math.sin(arc));
    const W=unit(cross(N,T)), colour=[at(6),at(7),at(8)], bn=skin(f,a,b,c,l,m,n,ws);
    const plait=r()<(wool?.267:maneHair?.231:mane?.185:.13), pieces=wool?(plait?4:5):mane?4:plait?3:2;
    const size=wool?(clip===1?.622:1)*(plait?.086:.088)*(.737+.345*drape)*(1-.486*bib):mane?(sp==='lion'?.119:sp==='goat'?.046:maneHair?(Z>0?.169:.13):forelock?.093:.081):len[sp]||(t===3?.041:.023);
    const close=bone===11&&Math.hypot(root[1]-G.BEAST_DEF[sp].n[1],root[2]-G.BEAST_DEF[sp].n[2])<H*.155;
    const L=H*size*(close?.267:1)*(.59+.62*r()+.08*frizz)*(wool||mane?1:head?.46:leg?.42:1);
    const width=plait?L*(wool?.247:.235):Math.min(L*.048,H*(wool?.0018:.00176))*(.52+.72*r());
    const twist=(r()-.5)*(plait?.67:1.87),curl=(wool?.121:.036)*(r()<.5?-1:1),stiff=(.7+.33*r());
    const value=(.844+r()*.30), upper=(wool?.434:mane?.233:.202)+.18*r(), sign=r()>.5?1:-1;
    if(plait)locks++;
    for(let j=0;j<=pieces;j++){
      const u=j/pieces, ss=Math.sin(u*Math.PI), ang=u*(wool?6.82:2.5);
      const bend=L*(curl*Math.sin(ang)+twist*u*u*.108);
      const along=L*(wool ? (.71*u+.19*u*u)*stiff : u*.91*stiff);
      const lift=L*(wool ? -.149+upper*(2.16*u-1.47*u*u)+.145*ss+.031*Math.sin(ang) :
          -.092+upper*(1.61*u-.62*u*u)+.145*ss);
      const U=mix(mix(mix(root,N,lift),T,along),W,bend);
      if(wool)U[1]-=L*drape*u*u*.216;
      if(maneHair){
        // Start close to the ridge, part over the crest, settle downwards.
        // Shorter tail filaments follow the same curving bundles.
        const side=X>0?1:-1,w=clamp(u*1.8,0,1),fall=Z>0;
        const curlX=Math.sin((Y+Z)*36+u*5)*.052+frizz*.057;
        const pull=fall?clamp(.67-4.39*Math.abs(X),.085,.62):.07;
        U[0]=U[0]*(1-w)+(root[0]+L*side*(pull*(1-(1-u)**3)+curlX*u))*w;
        U[1]=U[1]*(1-w)+(root[1]-L*(.367*u+.696*u*u-.104*ss))*w;
        U[2]=U[2]*(1-w)+(root[2]+L*(fall?-.129+.131*frizz:-.15+curlX)*u)*w;
      }
      const theta=twist*(.61+.44*u)+curl*1.82*ss;
      const cw=Math.cos(theta)*width*(plait?wool?.716+.28*ss-.657*u:1-.81*u:1-u*.965);
      const cn=Math.sin(theta)*width*(plait?wool?.716+.28*ss-.657*u:1-.81*u:1-u*.965);
      const shade=value*(wool ? .814+.288*u+.065*ss : .854+.286*u+.044*ss);
      const skinN=unit(mix(mix(N,T,(u-.5)*(wool?.319:.18)),W,.078*sign));
      for(let k=0;k<2;k++){
        if(j===pieces&&!plait&&k)break;
        const side=j===pieces&&!plait?0:k?1:-1, p=V++*11;
        for(let e=0;e<3;e++){
          verts[p+e]=U[e]+(W[e]*cw+N[e]*cn)*side;verts[p+e+3]=skinN[e]+(wool&&plait?.18*W[e]*side:0);
          verts[p+e+6]=colour[e]*shade;
        }
        // Keep the root-to-tip coordinate on individual wool fibres as
        // well as the wide locks. Other species share the original IDs.
        verts[p+9]=plait?(wool?-32:-8)-2*(sign===1?k:1-k)-u:wool?-26-u:-6;
        verts[p+10]=bn;
      }
      if(j===pieces&&!plait){ind[I++]=V-3;ind[I++]=V-2;ind[I++]=V-1;}
      else if(j){
        ind[I++]=V-4;ind[I++]=V-3;ind[I++]=V-2;
        ind[I++]=V-3;ind[I++]=V-1;ind[I++]=V-2;
      }
    }
    if((i&15)===15)cuts.push(I);
  }
  cuts.push(I);
  return {verts:verts.subarray(0,V*11), ind:ind.subarray(0,I), uniq:V, count:I, big:false, cuts, locks, total};
};
const live=new Map(), pending=new WeakSet();
F.free = m => {
  pending.delete(m);
  if(live.has(m)){G.R.free(live.get(m));live.delete(m);}
};
function install(m,w){
  if(!w || !w.count || m.freed)return;
  const fringe=G.R.meshWelded(w,m.bs);
  fringe.cuts=w.cuts;
  if(live.size>=15)F.free(live.keys().next().value);
  live.set(m,fringe);
}
F.prepare = (m,near=true) => {
  if(m.freed||!m.coat||pending.has(m)||live.has(m))return;
  const D=G.Details;
  if(D?.enabled){
    if(D.pending>=(near?10:4)||(!near&&live.size>=12))return;
    const {sp,f,d,type,H,tack,clip}=m.coat;
    const input={sp,d,type,H,tack,clip,nose:G.BEAST_DEF[sp].n,f:{W:f.W,n:f.n,near:f.near}};
    if(D.ask('coat',input,w=>{
      if(pending.delete(m))install(m,w);
    })){
      pending.add(m);
      return;
    }
  }
  if(near)install(m,F.build(m.coat));
};
F.ready=m=>live.has(m);
// The extra vertices are only uploaded for nearby coats. A herd with the
// same markings shares a single comb, including the close-up ribbons.
F.draw = (k,S) => {
  const m=k.mesh;
  if(!m.coat||!k.bs||m!==k.mm)return G.R.draw(k.mm);
  const b=k.bs, d=Math.hypot(b[0]-S.cam[0],b[1]-S.cam[1],b[2]-S.cam[2])*S.fov/(m.bs[3]||1);
  const R=G.R, gl=R.gl;
  const layers=Math.min(5,Math.max(0,Math.round((5.4-d)*1.74)));
  if(layers)gl.drawElementsInstanced(gl.TRIANGLES,m.count,m.it,0,1+layers);
  else R.draw(m);
  // Fetch before the first visible strand. The underlying fleece and
  // all five shell layers render even if the browser is still preparing.
  if(d<10.5)F.prepare(m,d<7.1);
  if(d>=7.1)return;
  const fringe=live.get(m);
  if(!fringe)return;
  live.delete(m);live.set(m,fringe);
  const density=clamp((7.1-d)/4.43,0,1),a=fringe.cuts;
  const count=a[Math.floor((a.length-1)*density*density)];
  gl.disable(gl.CULL_FACE);
  gl.bindVertexArray(fringe.vao);
  // With a full fleece the depth-tested wisps already give sub-pixel
  // coverage. Their alpha is reserved for the fine-line exclusion mask.
  const coverage=R.a2c && m.coat.sp!=='sheep';
  if(coverage)gl.enable(gl.SAMPLE_ALPHA_TO_COVERAGE);
  gl.drawElements(gl.TRIANGLES,count,gl.UNSIGNED_SHORT,0);
  if(coverage)gl.disable(gl.SAMPLE_ALPHA_TO_COVERAGE);
  gl.enable(gl.CULL_FACE);
};

// A few loose strands along the original hairline. Source UVs, head bone,
// movement weights and the actor's own hair dye all follow the parent curl.
F.hair = (d,uv,idx) => {
  const area=[],faces=[],r=rng(381);let sum=0;
  for(let j=0;j<idx.length;j+=3){
    const a=11*idx[j],b=11*idx[j+1],c=11*idx[j+2];
    if(d[a+10]>=0||d[b+10]>=0||d[c+10]>=0||d[a+1]<1.548||d[b+1]<1.536||d[c+1]<1.536)continue;
    const p=[d[a],d[a+1]-1.665,d[a+2]+.016],n=[d[a+3],d[a+4],d[a+5]];
    if(dot(p,n)<.065||dot(p,p)<.013||p[2]>.074&&p[1]<.037||p[1]<-.026&&p[2]>-.044)continue;
    const x=cross([d[b]-d[a],d[b+1]-d[a+1],d[b+2]-d[a+2]],[d[c]-d[a],d[c+1]-d[a+1],d[c+2]-d[a+2]]);
    const s=Math.sqrt(dot(x,x)); if(s<1e-8)continue;
    faces.push(j);area.push(sum+=s);
  }
  if(!sum)return;
  const v=[],u=[],i=[];
  for(let id=0;id<1080;id++){
    let a=0,b=faces.length-1;const q=(id+r())/1080*sum;
    while(a<b){const mid=(a+b)>>1;if(area[mid]>q)b=mid;else a=mid+1;}
    const j=faces[a],A=idx[j],B=idx[j+1],C=idx[j+2];
    const l=Math.sqrt(r()),m=r()*l;
    const at=k=>(1-l)*d[A*11+k]+m*d[B*11+k]+(l-m)*d[C*11+k];
    const p=[at(0),at(1),at(2)], N=unit([at(3),at(4),at(5)]),h=p[1]-1.668;
    const az=Math.atan2(p[0],p[2]+.016),f=Math.sin(az*8+h*29),back=p[2]<0;
    const dir=[.22*f+.13,-1,back?-.26:.19];
    let T=unit(mix(dir,N,-dot(dir,N)));
    if(dot(T,T)<.5)continue;
    const W=unit(cross(N,T)),L=(.011+r()*.018)*((p[2]>.065||p[1]<1.624)?.48:1),air=.0016+r()*.0045;
    const thick=.00021+r()*.00029,wave=(r()-.5)*.008;
    // A single hair keeps a single atlas coordinate, even when its parent
    // triangle straddles the seam behind the ear.
    const ix=m>.5?B:l-m>.5?C:A, bone=d[ix*11+10];
    for(let step=0;step<=5;step++){
      const t=step*.2,s=Math.sin(t*Math.PI),radius=thick*(1-.972*t);
      const at=mix(mix(mix(p,T,L*t),N,-.0013+air*s+.003*t*t),W,wave*s+.003*f*t);
      const n=unit(mix(N,W,.12*(t-.5)));
      for(const side of [-1,1]){
        v.push(...mix(at,W,side*radius),...n,...n,-2,bone);
        u.push(uv[ix*2],uv[ix*2+1]);
      }
      if(step){const n=v.length/11;i.push(n-4,n-3,n-2,n-3,n-1,n-2);}
    }
  }
  const mesh=G.R.meshTex(Float32Array.from(v),Float32Array.from(u),Uint16Array.from(i));
  return mesh;
};
})(window.G);
