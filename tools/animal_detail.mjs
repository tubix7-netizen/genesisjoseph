// Wet eye, orbital folds, lips and nostrils. Fit rings to the signed-distance
// surface in bind space so the same topology works on a hare and a camel.
const plus=(a,b,t=1)=>[a[0]+b[0]*t,a[1]+b[1]*t,a[2]+b[2]*t];
const unit=v=>v.map(a=>a/(Math.hypot(...v)||1));
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const clamp=(a,l,h)=>Math.max(l,Math.min(h,a)), tau=Math.PI*2;
export function detail(sp,s,V,put,face,F,grad){
  const p=s.form;if(!p)return;
  const H=s.H,h=p.head,at=s.at,sc=h.s*H,sz=h.m*H,L=h.l,ms=h.m;
  const cat=/^(cat|wildcat|lion|leopard|cheetah)$/.test(sp), smallCat=/^(cat|wildcat)$/.test(sp),
    dog=/^(dog|hound|wolf|hyena|jackal|fox|bear)$/.test(sp), ride=/^(donkey|horse|wildass)$/.test(sp),
    slit=!p.paw&&sp!=='boar', round=/^(hare|hyrax|porcupine|mongoose)$/.test(sp);
  const U=[0,-Math.sin(h.p),Math.cos(h.p)],Up=[0,U[2],-U[1]],ox=[1,0,0];
  const project=(p,d,offset,bound=.09*H)=>{
    let t=0;
    for(let i=0;i<9;i++){
      const v=plus(p,d,t),g=F(...v)-offset;
      if(Math.abs(g)<.00005*H)break;
      t=clamp(t-g,-bound,bound);
    }
    return plus(p,d,t);
  };
  const normal=P=>grad(F,...P,.0038*H);
  const tri=(a,b,c)=>{
    const v=V[a],e=plus(V[b].p,v.p,-1),f=plus(V[c].p,v.p,-1);
    if(dot(cross(e,f),v.n)>0)face(a,b,c);else face(a,c,b);
  };
  const strip=(a,b,open=false)=>{
    for(let i=0;i<b.length-(open?1:0);i++){
      const j=(i+1)%b.length;
      if(a.length===1)tri(a[0],b[i],b[j]);
      else{tri(a[i],b[i],b[j]);tri(a[i],b[j],a[j]);}
    }
  };
  function rings(n,fn,sections){
    let old;
    for(const item of sections){
      const ids=[];
      for(let i=0;i<(old?n:1);i++){
        const a=tau*i/n;
        ids.push(fn(Math.cos(a),Math.sin(a),item,i));
      }
      if(old)strip(old,ids);old=ids;
    }
  }
  if(sp==='horse'){
    // Long, tapered locks from the poll to the withers. Build a narrow
    // overlapping fan on the skin so a bend of the neck never opens holes.
    s.bits=s.bits.filter(o=>o.g!=='mane'||o.b===11&&o.rb<.017*H);
    const crest=t=>{
      const f=t<.5?t*2:2*t-1;
      const a=p.neck.a+(p.neck.a1-p.neck.a)*t;
      const base=t<.5?plus(s.N0,plus(s.Nm,s.N0,-1),f):plus(s.Nm,plus(s.N1,s.Nm,-1),f);
      const axis=[0,Math.cos(a),-Math.sin(a)];
      return project(plus(base,axis,H*(.192-.088*t)),axis,.009*H,.172*H);
    };
    const guide=(t,j,side,len,lane)=>{
      const root=crest(t),peak=Math.sin(j*Math.PI),curl=Math.sin(j*4+9*t)*.013;
      const q=plus(root,[0,.018*peak-len*j,-.042*j+curl*j],H);
      const across=[side,0,0];
      // At the ridge use the exact crown instead of projecting sideways
      // from a tangent point. Below it follow the neck in cross section.
      const v=project(plus(q,across,H*(.108-.04*t)),across,.006*H,.151*H);
      const spread=clamp(j*6,0,1);
      q[0]=(v[0]+side*H*(.009*peak+lane*.004))*spread
        +side*H*(.002+.051*peak)*(1-spread);
      q[1]+=H*(lane*.002+.007*(1-spread));
      return q;
    };
    for(const side of [1,-1]){
      const count=side>0?27:22;
      for(let i=0;i<count;i++){
        const t=.045+.906*(i+.3)/count;
        const len=(side>0?.185:.089)*(.91+.153*Math.sin(i*7.3)+.084*Math.cos(i*4.1))*(.61+.45*Math.sin(t*2.893));
        let last;
        for(let row=0;row<=6;row++){
          const j=row/6,ids=[],tip=Math.pow(j,3),k=Math.min(1,(1-tip)*1.21);
          for(const col of [-1,0,1]){
            const phase=clamp(t+.718*col*k/count-.014*j+.008*Math.sin(i*5.7+j*3)*j,.007,.991);
            const root=guide(phase,j,side,len*(1-.04*col*col),1-col*col);
            const w=clamp((phase-.786)*4.23,0,.68);
            const tint=.058+.109*j+.077*(.5+.5*Math.sin(5.38*i))+.063*(1-col*col);
            ids.push(put(root,unit(plus([side*.65,.091,-.115],normal(root),.462)),1,6,
              {bb:11,w,sb:0,m:tint,ol:0,ao:.87+.13*j}));
          }
          if(last)strip(last,ids,true);last=ids;
        }
      }
    }

    for(let j=0;j<4;j++){
      const [x,,z]=s.feet[j];
      rings(18,(a,b,[y,rx,rz,ahead,slope,slot])=>{
        const wall=unit([a*(1-.109*b),slope,b]);
        return put([x+H*a*rx*(1-.09*b),H*y,z+H*(ahead+b*rz)],wall,21+j,slot,{ol:.48});
      },[[.002,0,0,.037,-100,4],[.002,.037,.042,.037,-1,4],[.009,.039,.045,.036,.1,4],
         [.044,.034,.036,.021,.34,4],[.051,.035,.036,.018,.46,4],
         [.054,.035,.034,.017,.53,2],[.058,.033,.033,.017,.65,2],[.067,.017,.017,.016,1,2]]);
    }
  }
  for(const side of [1,-1]){
    const base=s.bits.find(o=>o.snap?.id==='eye'&&o.at[0]*side>0);
    if(!base)continue;
    const r=base.r[0]*(round?.951:cat?.954:slit?.913:.964),q=project(base.at,unit([side*(cat?.269:dog?.46:base.snap.d[0]),0,base.snap.d[2]]),0,sc*.69);
    const nf=normal(q),N=unit(plus(nf,[side*(cat?.31:1),0,p.eye?.fwd?1.18:.14],.402));
    const X=unit(cross(N,[0,1,0])),Y=cross(X,N),hb=round?.853:slit?.656:cat?.68:.726;
    const upper=slit?.17:.20;
    const eye=(a,b,offset,slot,opt={},bone=15)=>{
      const z=plus(plus(q,X,r*a),Y,r*(hb*b-side*a*(cat?.196:.088)));
      const col=project(z,N,0,r*.96);
      const v=plus(col,N,r*offset*(round?.686:.82));
      return put(v,unit(plus(plus(N,X,a*.53),Y,b*.53)),bone,slot,{ol:0,...opt});
    };
    // The narrow pupil stays on the iris while its lid closes. Vary the
    // iris subtly from the lower rim towards the shelter of the upper lid.
    const pw=slit?.655:smallCat?.29:round?.711:cat?.466:.59, ph=slit?.27:smallCat?.86:round?.698:cat?.59:.684;
    rings(18,(ca,sa,[x,y,h,slot,dark],i)=>{
      const b=sa*y*(slot===14?1-.26*Math.abs(ca):1);
      const fakeSh=slot===13?clamp(dark+sa*.22+(cat?.081:0)+.072*Math.sin(i*79),0,.78):0;
      return eye(ca*x,b,h,slot,{sb:8,m:fakeSh});
    },[[0,0,.469,8],[pw,ph,.401,8],[pw+.042,ph+.065,.39,13,.23],[.789,.86,.308,13,.04],
       [.899,.946,.243,13,.31],[.967,1,.214,14],[1.079,1.052,.176,14],[1.125,1.118,.125,15],
       [1.243,1.272,.025,15],[1.281,1.293,-.143,15]]);
    // Two small reflections at different depths. The second reflection
    // takes some of the iris colour and does not draw a white outline.
    const gleam=(x,y,d,t)=>{
      rings(8,(ca,sa,[r,h])=>eye(x+ca*r*d,y+sa*r*d/hb,h,9,{sb:13,m:t}),
        [[0,.518],[1,.472]]);
    };
    gleam(-side*.301,.288,.125,.046);gleam(side*.26,-.348,.052,.38);
    // Upper lash line sweeps beyond the dark corner of the eye.
    let last;
    for(let row=0;row<3;row++){
      const a=[];
      for(let j=0;j<=14;j++){
        const t=Math.PI*j/14, f=Math.sin(t), l=Math.cos(t);
        a.push(eye(l*1.128,f*(.948+upper*row)*(1-.174*Math.abs(l)),.242+.031*row, row===2?15:14));
      }
      if(last)strip(last,a,true);last=a;
    }
  }
  const muzzle=at(0,L-ms*.586,-h.s*.34);
  // Skin just under the mouth follows the jaw. Avoid moving the skull,
  // nose leather and bridle as the animal crops grass or chews.
  for(const v of V){
    if(v.ba!==11||v.sa===6||v.sa>7)continue;
    const local=plus(v.p,muzzle,-1),f=dot(local,U)/sz, y=dot(local,Up)/sz;
    const w=clamp((f+1.58)/1.15,0,1)*clamp((-y-.19)/.42,0,1);
    if(w>.03){v.bb=16;v.w=w;}
  }

  function patch(center,d,A,B,slot,scale){
    const N=unit(d),base=project(center,N,0,.73*sz);
    rings(14,(ca,sa,[rad,out,id,shade])=>{
      const P=project(plus(plus(base,A,ca*rad*(id===10&&cat?1+sa*.331:1)),B,sa*rad),N,0,.926*sz),
        n=normal(P);
      return put(plus(P,N,out*scale),unit(plus(n,N,.25)),11,id,{sb:8,m:shade,ol:0});
    },slot);
  }
  // The nose pad has its own shape. Nostrils are inset into a rolled edge.
  const pad=cat||dog||p.nose!=null;
  if(pad){
    const size=sz*(cat?.63:sp==='boar'?.87:dog?.721:.447);
    patch(plus(muzzle,Up,sz*.277),unit(plus(U,Up,.275)),[size,0,0],Up.map(u=>u*size*.616),
      [[0,.105,10,.18],[.75,.094,10,.14],[.96,.069,10,.1],[1.076,.028,10,.023],[1.137,-.061,16,.14]],sz);
  }
  for(const side of [-1,1]){
    const hip=sp==='hippo',f=ride?.288:hip?.209:pad?.147:.198, width=hip?.637:.45;
    const A=ride?.86:hip?.4:pad?.125:.544;
    const D=unit(plus(plus(U,ox,A*side),Up,hip?1.53:ride?.36:pad?.28:.305));
    const W=unit(cross(D,Up)),Y=cross(W,D);
    const pos=plus(plus(muzzle,ox,sz*side*(hip?.627:pad?.251:ride?.636:.498)),Up,sz*(hip?1.078:ride?.23:pad?.323:.251));
    const lift=ride?-.423:hip?.073:-.654;
    const x=unit(plus(Y,W,side*lift)),y=unit(cross(x,D));
    const nr=sz*f;
    patch(pos,D,x.map(k=>k*nr),y.map(k=>k*nr*width),
      [[0,pad?.119:hip?.014:.046,8,0],[.727,pad?.123:hip?.023:.055,8,0],[.988,pad?.144:hip?.041:.084,10,.54],
       [1.162,pad?.122:hip?.04:.084,16,.066],[1.308,pad?.093:.017,hip?3:16,0],[1.425,pad?.051:-.047,hip?3:16,0]],sz);
  }
  // Give the lip a slight hollow and turn it around the sides of the muzzle.
  let last;
  for(const [y,clr,alt,dark,offset,weight] of [[-.123,16,3,.44,-.063,.9],[-.055,16,3,.464,.093,.88],[-.021,16,14,.448,.132,.67],
    [.017,16,14,.51,.131,.33],[.048,16,3,.424,.09,.16],[.131,16,3,.67,-.063,.073]]){
    const ids=[];
    for(let j=0;j<=24;j++){
      const t=j/12-1,u=t*(cat?1.204:dog?1.304:ride?1.296:1.198);
      const d=plus(U.map(x=>x*Math.cos(u)),ox,Math.sin(u));
      const height=y*(1-.722*t*t)-(cat?.325:.366)-(.071+.278*h.p)*t*t+(cat?.051:.022)*Math.cos(u*3.642);
      const v=plus(muzzle,Up,height*sz),b=project(v,d,0,1.648*sz);
      const n=normal(b);
      ids.push(put(plus(b,n,offset*sz*(.436+.251*t*t)),n,11,clr,{bb:16,w:weight,sb:alt,m:dark,ol:0}));
    }
    if(last)strip(last,ids,true);last=ids;
  }
  if(!ride&&sp!=='cow'&&sp!=='hippo'){
    let l;
    for(const x of [-.024,.024]){
      const a=[];
      for(let j=0;j<=6;j++){
        const q=plus(plus(muzzle,Up,sz*(-.291+.445*j/6)),ox,x*sz*(1-j*.071)), n=unit(plus(U,Up,j*.067));
        a.push(put(project(q,n,sz*(pad?.028:.027),sz*1.452),n,11,16,{sb:14,m:.712,ol:0}));
      }
      if(l)strip(l,a,true);l=a;
    }
  }
  s.bits=s.bits.filter(o=>!o.snap);
}
