// 창 39:12 「그 옷」. The steward's cloak is one piece of linen for the whole story: worn (skinned to his bones), caught by a
// hand, drawn off his shoulders, hanging in a fist, laid over a chair. Only the film moves it as cloth: a net of points with
// fixed lengths, hung on his neck or in a hand, kept outside the bodies. In play it is an ordinary skinned garment.
const CLK=(()=>{
  const NU=25,NV=17,N=NU*NV,TAU=Math.PI*2,ZC=-.012,VS=.15,HEM=.56,H=1/120,ITER=6;
  const C0=0xc8ab78,C1=0x8a3d2a,C2=0x33517c;
  const M4=(B,o,x,y,z,r,k)=>{ // one bone's matrix on a point
    r[k]=B[o]*x+B[o+4]*y+B[o+8]*z+B[o+12];r[k+1]=B[o+1]*x+B[o+5]*y+B[o+9]*z+B[o+13];r[k+2]=B[o+2]*x+B[o+6]*y+B[o+10]*z+B[o+14];};

  // ---------------------------------------------------------------- how it lies on him (bind pose, metres)
  /* u runs from the left front edge round the back to the right one, v from the neck to the hem. Open in front: the edges
     leave the breastbone, pass the elbows and hang behind the arms, so his hands stay free. */
  const edge=v=>.16+.46*sst(0,.15,v)+1.25*sst(.1,.72,v)+.1*sst(.6,1,v);
  function bodyR(y,a){
    const T=GG.Folk&&GG.Folk.BP;if(!T)return 0;
    const q=clamp((y-.6)/.02,0,47.99),j=q|0,f=q-j,k=((a/TAU*48)%48+48)%48,i=k|0,g=k-i,n=(i+1)%48,o=j*48,p=o+48;
    return (T[o+i]*(1-g)+T[o+n]*g)*(1-f)+(T[p+i]*(1-g)+T[p+n]*g)*f;
  }
  function worn(u,v,o,k){
    const e=edge(v),a=e+(TAU-2*e)*u,sn=Math.sin(a),cs=Math.cos(a),sh=Math.abs(sn),fr=Math.max(0,cs);
    let y,rx,rz;
    if(v<VS){
      const q=v/VS;
      y=lerp(1.51-.02*fr,1.432+.022*sh,Math.pow(q,1.6));rx=lerp(.078,.226,Math.pow(q,.72));rz=lerp(.082,.146,Math.pow(q,.8));
    }else{
      const d=(v-VS)/(1-VS),f=(.002+.021*d)*Math.cos(u*TAU*6);
      y=lerp(1.432+.022*sh,HEM+.045*sh,d);
      rx=.226+.066*sst(0,.2,d)+f;rz=.146+.071*d+f;
    }
    let x=sn*rx,z=cs*rz;
    const r=Math.hypot(x,z),w=bodyR(y,Math.atan2(x,z))+.016;
    if(y>.6&&r<w){x*=w/r;z*=w/r;}
    o[k]=x;o[k+1]=y;o[k+2]=z+ZC;
  }
  const REST=new Float32Array(N*3); let ready=false;
  const pack=(a,b,w)=>w<=.004?a:w>=.996?b:a+b*32+Math.round(w*255)*1024;
  function bones(x,y,v){
    const l=x>=0,ax=Math.abs(x),s=sst(.13,.23,ax)*sst(1.46,1.35,y)*sst(1,1.16,y);
    const c=y>1.02?(s>.02?pack(B.chest,l?B.uArmL:B.uArmR,s*.5):pack(B.chest,B.pelvis,sst(1.22,1.02,y)))
      :pack(B.pelvis,l?B.thighL:B.thighR,.74*sst(.98,.62,y)*sst(-.02,.12,ax));
    return c+Math.round(27*sst(.3,1,v))*262144; // the hem trails a little when he walks (js/heroasset.js sway)
  }

  // ---------------------------------------------------------------- the surface that is drawn: a finer net, bands along its edges
  function bands(def){const t=[],c=[],join=[];for(const [a,b,n,k] of def)for(let i=0;i<=n;i++){t.push(a+(b-a)*i/n);c.push(k);join.push(i<n);}return {t,c,join,n:t.length};}
  const BU=bands([[0,.03,1,1],[.03,.046,1,0],[.046,.058,1,2],[.058,.942,36,0],[.942,.954,1,2],[.954,.97,1,0],[.97,1,1,1]]);
  const BV=bands([[0,.035,1,1],[.035,.895,27,0],[.895,.909,1,2],[.909,.93,1,0],[.93,1,2,1]]);
  function weights(t,n){ // Catmull-Rom through n points: four weights for the place, four for the slope
    const s=new Uint8Array(t.length),w=new Float32Array(t.length*8);
    t.forEach((q,m)=>{
      const x=q*(n-1),i=Math.min(n-2,x|0),f=x-i,f2=f*f,f3=f2*f,o=m*8,b=clamp(i-1,0,n-4);s[m]=b;
      const W=[-.5*f3+f2-.5*f,1.5*f3-2.5*f2+1,-1.5*f3+2*f2+.5*f,.5*f3-.5*f2],D=[-1.5*f2+2*f-.5,4.5*f2-5*f,-4.5*f2+4*f+.5,1.5*f2-f];
      for(let k=0;k<4;k++){
        const g=i-1+k;
        const put=(j,z)=>{w[o+j-b]+=z*W[k];w[o+4+j-b]+=z*D[k];};
        if(g<0){put(0,2);put(1,-1);}else if(g>n-1){put(n-1,2);put(n-2,-1);}else put(g,1);
      }
    });
    return {s,w};
  }
  const WU=weights(BU.t,NU),WV=weights(BV.t,NV),NG=BU.n*BV.n,SHADE=new Float32Array(NG);
  {let s=7;for(let i=0;i<NG;i++){s=s*16807%2147483647;SHADE[i]=1+(s/2147483647-.5)*.05;}}
  const COL=new Float32Array(NG*3);
  for(let j=0;j<BV.n;j++)for(let i=0;i<BU.n;i++){
    const a=BU.c[i],b=BV.c[j],k=a===1||b===1?1:a===2||b===2?2:0,c=GG.hexRGB([C0,C1,C2][k]),o=(j*BU.n+i)*3;
    for(let q=0;q<3;q++)COL[o+q]=c[q]*SHADE[j*BU.n+i];
  }
  const IDX=(()=>{const I=[];for(let j=0;j<BV.n-1;j++)if(BV.join[j])for(let i=0;i<BU.n-1;i++)if(BU.join[i]){
    const a=j*BU.n+i,b=a+1,c=a+BU.n,d=c+1;I.push(a,c,b,b,c,d,NG+a,NG+b,NG+c,NG+b,NG+d,NG+c);}return new Uint16Array(I);})();
  const ROW=new Float32Array(BV.n*NU*6);
  function surface(X,D,code){
    const V=BV.n,U=BU.n;
    for(let j=0;j<V;j++){ // first along v …
      const s=WV.s[j],o=j*8;
      for(let i=0;i<NU;i++){
        const r=(j*NU+i)*6;
        for(let q=0;q<3;q++){let p=0,d=0;for(let k=0;k<4;k++){const x=X[((s+k)*NU+i)*3+q];p+=WV.w[o+k]*x;d+=WV.w[o+4+k]*x;}ROW[r+q]=p;ROW[r+3+q]=d;}
      }
    }
    for(let j=0;j<V;j++)for(let i=0;i<U;i++){ // … then along u
      const s=WU.s[i],o=i*8,g=j*U+i;let px=0,py=0,pz=0,ax=0,ay=0,az=0,bx=0,by=0,bz=0;
      for(let k=0;k<4;k++){
        const r=(j*NU+s+k)*6,w=WU.w[o+k],d=WU.w[o+4+k];
        px+=w*ROW[r];py+=w*ROW[r+1];pz+=w*ROW[r+2];ax+=d*ROW[r];ay+=d*ROW[r+1];az+=d*ROW[r+2];
        bx+=w*ROW[r+3];by+=w*ROW[r+4];bz+=w*ROW[r+5];
      }
      let nx=by*az-bz*ay,ny=bz*ax-bx*az,nz=bx*ay-by*ax;const l=Math.hypot(nx,ny,nz)||1;nx/=l;ny/=l;nz/=l;
      const c=code?code[g]:0;
      for(let side=0;side<2;side++){
        const e=(g+side*NG)*11,z=side?-1:1,m=side?.7:1;
        // the two faces lie a hair apart, so neither shows through the other
        D[e]=px+nx*z*.0025;D[e+1]=py+ny*z*.0025;D[e+2]=pz+nz*z*.0025;D[e+3]=nx*z;D[e+4]=ny*z;D[e+5]=nz*z;
        D[e+6]=COL[g*3]*m;D[e+7]=COL[g*3+1]*m;D[e+8]=COL[g*3+2]*m;D[e+9]=.36;D[e+10]=c;
      }
    }
  }
  const DATA=new Float32Array(NG*2*11);
  const upload=()=>R.meshWelded({verts:DATA,ind:IDX,big:false,uniq:NG,count:IDX.length},[0,1,0,1.4]);
  function measure(){
    if(ready)return;
    for(let j=0;j<NV;j++)for(let i=0;i<NU;i++)worn(i/(NU-1),j/(NV-1),REST,(j*NU+i)*3);
    ready=true;
  }
  let wornMesh=null,pin=null;
  function buildWorn(){
    measure();surface(REST,DATA,null);
    const code=new Float32Array(NG);
    for(let j=0;j<BV.n;j++)for(let i=0;i<BU.n;i++){const g=j*BU.n+i,o=g*11;code[g]=bones(DATA[o],DATA[o+1],BV.t[j]);}
    surface(REST,DATA,code);wornMesh=upload();
    const g=new GG.GB(39); // a bronze pin holds the two corners together under the throat
    const y=1.466,z=bodyR(y,0)+ZC+.03;
    g.sph(1,12,8,{at:[0,y,z],s:[.017,.017,.008],c:0xb9873e,b:B.chest});g.sph(1,8,6,{at:[0,y,z+.008],s:[.007,.007,.005],c:0x2f8a77,b:B.chest});
    pin=R.mesh(softGB(g)||g);
  }

  // ---------------------------------------------------------------- the net
  const X=new Float32Array(N*3),Q=new Float32Array(N*3),W=new Float32Array(N),A0=new Float32Array(N*3),A1=new Float32Array(N*3);
  let CI,CJ,CL,CK,NC=0;
  function lace(){
    if(CI)return;measure();
    const L=[],len=(a,b)=>Math.hypot(REST[a*3]-REST[b*3],REST[a*3+1]-REST[b*3+1],REST[a*3+2]-REST[b*3+2]);
    const add=(a,b,k)=>L.push([a,b,len(a,b),k]);
    for(let j=0;j<NV;j++)for(let i=0;i<NU;i++){
      const a=j*NU+i;
      if(j+1<NV)add(a,a+NU,0);if(i+1<NU)add(a,a+1,0);
      if(i+1<NU&&j+1<NV){add(a,a+NU+1,1);add(a+1,a+NU,1);}
    }
    // heavy linen does not crease sharply: points two and four apart never come closer than a round fold allows
    const flat=(a,step,n)=>{let s=0;for(let k=0;k<n;k++)s+=len(a+k*step,a+(k+1)*step);return s;};
    for(let j=0;j<NV;j++)for(let i=0;i<NU;i++){
      const a=j*NU+i;
      for(const [n,k] of [[2,2],[4,3]]){if(i+n<NU)L.push([a,a+n,flat(a,1,n),k]);if(j+n<NV)L.push([a,a+n*NU,flat(a,NU,n),k]);}
    }
    NC=L.length;CI=new Uint16Array(NC);CJ=new Uint16Array(NC);CL=new Float32Array(NC);CK=new Uint8Array(NC);
    L.forEach((c,i)=>{CI[i]=c[0]*3;CJ[i]=c[1]*3;CL[i]=c[2];CK[i]=c[3];});
  }
  const STIFF=[1,.32,.3,.16],NEAR=[0,0,.8,.62];
  /* how far each point is from a held one, along the linen */
  function reachOf(i,j){
    const d=new Float32Array(N).fill(9);d[j*NU+i]=0;
    for(let r=0;r<NU;r++){let ch=false;for(let c=0;c<NC;c++){if(CK[c]>1)break;const a=CI[c]/3,b=CJ[c]/3,l=CL[c];if(d[a]+l<d[b]-1e-5){d[b]=d[a]+l;ch=true;}if(d[b]+l<d[a]-1e-5){d[a]=d[b]+l;ch=true;}}if(!ch)break;}
    return d;
  }
  const S={on:false,still:false,neck:false,grips:[],bodies:[],boxes:[],acc:0,tick:null,floor:null,t:0,wind:0};
  const rigOf=id=>id==='hero'?P_().rig:Gm().npc(id)?.rig;

  // bodies: capsules in the bind pose, carried by the bones. [bone, x,y,z, bone, x,y,z, r0, r1]
  const LIMB=[[0,.07,.9,-.004,1,.076,1.36,-.012,.138,.128],[0,-.07,.9,-.004,1,-.076,1.36,-.012,.138,.128],[1,-.15,1.4,-.012,1,.15,1.4,-.012,.066,.066],[1,0,1.42,-.008,2,0,1.58,0,.07,.07],
    [3,.17,1.4,-.018,3,.187,1.18,-.018,.062,.086],[5,-.17,1.4,-.018,5,-.187,1.18,-.018,.062,.086],[4,.187,1.18,-.018,4,.208,.95,-.018,.088,.09],[6,-.187,1.18,-.018,6,-.208,.95,-.018,.088,.09],
    [7,.09,.9,0,8,.095,.5,0,.125,.1],[9,-.09,.9,0,10,-.095,.5,0,.125,.1],[8,.095,.5,0,17,.09,.1,0,.085,.06],[10,-.095,.5,0,18,-.09,.1,0,.085,.06]];
  const GOWN=[[0,0,.95,0,0,0,.08,0,.17,.27]]; // a long dress hangs straight from the hips
  function capsules(b){
    const r=rigOf(b.id);if(!r)return;
    const L=b.gown?LIMB.slice(0,8).concat(GOWN):LIMB,n=L.length;
    if(!b.now){b.now=new Float32Array(n*8);b.was=new Float32Array(n*8);b.n=n;b.fresh=true;}
    b.was.set(b.now);
    L.forEach((c,i)=>{const o=i*8;M4(r.bones,c[0]*16,c[1],c[2],c[3],b.now,o);M4(r.bones,c[4]*16,c[5],c[6],c[7],b.now,o+3);b.now[o+6]=c[8]*(b.k||1);b.now[o+7]=c[9]*(b.k||1);});
    if(b.fresh){b.was.set(b.now);b.fresh=false;}
  }
  const F3=[0,0,0];
  function aims(first){
    if(S.neck){const r=rigOf('hero');if(r)for(let j=0;j<2;j++)for(let i=0;i<NU;i++){const a=j*NU+i;M4(r.bones,16,REST[a*3],REST[a*3+1],REST[a*3+2],A1,a*3);}}
    for(const g of S.grips){
      const r=rigOf(g.id);if(!r)continue;
      const w=r.world[g.left?B.handL:B.handR],c=GG.Grasp&&GG.Grasp.fist?GG.Grasp.fist(w,g.left):[w[12],w[13],w[14]];
      g.p=c;const k=g.quick?1:sst(0,g.close,S.t-g.t0);
      for(const [a,di,dj] of g.pts){
        // gathered in the fist: the linen comes out above the thumb and below the little finger
        for(let q=0;q<3;q++)F3[q]=c[q]+w[q]*di*.007-w[8+q]*dj*.021-w[4+q]*Math.abs(di)*.004;
        for(let q=0;q<3;q++)A1[a*3+q]=g.from[a]?lerp(g.from[a][q],F3[q],k):F3[q];
      }
    }
    if(first)A0.set(A1);
  }
  const held=a=>W[a]===0;
  function pins(){W.fill(1);if(S.neck)for(let a=0;a<2*NU;a++)W[a]=0;for(const g of S.grips)for(const [a] of g.pts)W[a]=0;}
  function sub(k){
    // the hands and the shoulders move on
    for(let a=0;a<N;a++)if(held(a)){const o=a*3;for(let q=0;q<3;q++){const x=A0[o+q]+(A1[o+q]-A0[o+q])*k;Q[o+q]=X[o+q];X[o+q]=x;}}
    const damp=.986,g=9.81*H*H,top=8*H,wx=S.wind*Math.sin(S.t*1.9)*H*H,wz=S.wind*Math.cos(S.t*1.3)*H*H;
    for(let a=0;a<N;a++){
      if(held(a))continue;const o=a*3;
      let x=(X[o]-Q[o])*damp,y=(X[o+1]-Q[o+1])*damp,z=(X[o+2]-Q[o+2])*damp;const l=Math.hypot(x,y,z);if(l>top){const s=top/l;x*=s;y*=s;z*=s;}
      Q[o]=X[o];Q[o+1]=X[o+1];Q[o+2]=X[o+2];X[o]+=x+wx;X[o+1]+=y-g;X[o+2]+=z+wz;
    }
    for(let it=0;it<ITER;it++){
      for(let m=0;m<NC;m++){
        const c=it&1?NC-1-m:m,i=CI[c],j=CJ[c],kd=CK[c],wi=W[i/3],wj=W[j/3],s=wi+wj;if(!s)continue;
        const x=X[j]-X[i],y=X[j+1]-X[i+1],z=X[j+2]-X[i+2],d=Math.sqrt(x*x+y*y+z*z)||1e-6;let L=CL[c];
        if(kd>1){L*=NEAR[kd];if(d>=L)continue;}
        const f=(d-L)/d*STIFF[kd]/s,fi=f*wi,fj=f*wj;
        X[i]+=x*fi;X[i+1]+=y*fi;X[i+2]+=z*fi;X[j]-=x*fj;X[j+1]-=y*fj;X[j+2]-=z*fj;
      }
      if(it===2||it===ITER-1)solid(k);
    }
    // linen does not stretch: nothing is farther from the holding hand than the cloth between them
    for(const g of S.grips){const p=g.p,D=g.far;if(!p||S.t-g.t0<g.close)continue;for(let a=0;a<N;a++){if(held(a))continue;const o=a*3,x=X[o]-p[0],y=X[o+1]-p[1],z=X[o+2]-p[2],d=Math.sqrt(x*x+y*y+z*z),L=D[a]*1.015+.02;if(d>L){const s=L/d;X[o]=p[0]+x*s;X[o+1]=p[1]+y*s;X[o+2]=p[2]+z*s;}}}
  }
  function solid(k){
    for(let a=0;a<N;a++){
      if(held(a))continue;const o=a*3;let x=X[o],y=X[o+1],z=X[o+2],rub=0;
      for(const b of S.bodies){
        const P0=b.was,P1=b.now;if(!P1)continue;
        const bx=(P1[0]+P1[3])*.5-x,bz=(P1[2]+P1[5])*.5-z;if(bx*bx+bz*bz>1.7)continue;
        for(let c=0;c<b.n;c++){
          const e=c*8,ax=P0[e]+(P1[e]-P0[e])*k,ay=P0[e+1]+(P1[e+1]-P0[e+1])*k,az=P0[e+2]+(P1[e+2]-P0[e+2])*k;
          const dx=P0[e+3]+(P1[e+3]-P0[e+3])*k-ax,dy=P0[e+4]+(P1[e+4]-P0[e+4])*k-ay,dz=P0[e+5]+(P1[e+5]-P0[e+5])*k-az;
          const px=x-ax,py=y-ay,pz=z-az,t=clamp((px*dx+py*dy+pz*dz)/(dx*dx+dy*dy+dz*dz||1),0,1);
          const r=(P1[e+6]+(P1[e+7]-P1[e+6])*t)+.012,qx=px-dx*t,qy=py-dy*t,qz=pz-dz*t,d2=qx*qx+qy*qy+qz*qz;
          if(d2<r*r&&d2>1e-8){const d=Math.sqrt(d2),s=(r-d)/d;x+=qx*s;y+=qy*s;z+=qz*s;rub=.22;}
        }
      }
      for(const b of S.boxes){ // furniture: [x,y,z, half w,h,d, cos,sin]
        const dx=x-b[0],dy=y-b[1],dz=z-b[2],lx=dx*b[6]-dz*b[7],lz=dx*b[7]+dz*b[6],m=.014;
        const ox=b[3]+m-Math.abs(lx),oy=b[4]+m-Math.abs(dy),oz=b[5]+m-Math.abs(lz);if(ox<=0||oy<=0||oz<=0)continue;
        let nx=lx,nz=lz;if(oy<=ox&&oy<=oz)y=b[1]+Math.sign(dy||1)*(b[4]+m);else if(ox<oz)nx=Math.sign(lx||1)*(b[3]+m);else nz=Math.sign(lz||1)*(b[5]+m);
        x=b[0]+nx*b[6]+nz*b[7];z=b[2]-nx*b[7]+nz*b[6];rub=.6;
      }
      const f=S.floor;if(f!=null&&y<f+.012){y=f+.012;rub=.7;}
      X[o]=x;X[o+1]=y;X[o+2]=z;
      if(rub){Q[o]+=(x-Q[o])*rub;Q[o+1]+=(y-Q[o+1])*rub;Q[o+2]+=(z-Q[o+2])*rub;}
    }
  }
  function run(n){for(const b of S.bodies)capsules(b);aims(false);for(let i=1;i<=n;i++){S.t+=H;sub(i/n);}A0.set(A1);}
  function advance(t){
    const dt=S.tick==null?0:clamp(t-S.tick,0,.05);S.tick=t;
    if(!S.on||S.still)return;
    S.acc+=dt;const n=Math.floor(S.acc/H+1e-6);if(n<1)return;S.acc-=n*H;run(n);
  }
  /* put it on his shoulders as he stands now */
  function start(){
    lace();const r=rigOf('hero');if(!r)return false;
    for(let j=0;j<NV;j++)for(let i=0;i<NU;i++){
      const a=j*NU+i,o=a*3,x=REST[o],y=REST[o+1],z=REST[o+2],c=bones(x,y,0),b0=c%32,b1=Math.floor(c/32)%32,w=Math.floor(c/1024)%256/255;
      M4(r.bones,b0*16,x,y,z,X,o);if(w>0){const p=[0,0,0];M4(r.bones,b1*16,x,y,z,p,0);for(let q=0;q<3;q++)X[o+q]+=(p[q]-X[o+q])*w;}
    }
    Q.set(X);Object.assign(S,{on:true,still:false,neck:true,grips:[],bodies:[{id:'hero'}],boxes:[],acc:0,tick:null,t:0,wind:0,floor:hAt(P_().x,P_().z)});
    pins();aims(true);return true;
  }
  /* a hand closes on the linen at net point (i, j). quick = already holding when the picture begins */
  function grip(id,left,i,j,o){
    lace();const g=Object.assign({id,left:!!left,i,j,t0:S.t,close:.16,pts:[],from:{},far:reachOf(i,j)},o||{});
    for(let dj=-2;dj<=2;dj++)for(let di=-2;di<=2;di++){const x=i+di,y=j+dj;if(x<0||y<0||x>=NU||y>=NV||di*di+dj*dj>5)continue;const a=y*NU+x;g.pts.push([a,di,dj]);if(!g.quick)g.from[a]=[X[a*3],X[a*3+1],X[a*3+2]];}
    S.grips.push(g);pins();aims(true);if(g.quick)for(const [a] of g.pts)for(let q=0;q<3;q++)X[a*3+q]=Q[a*3+q]=A1[a*3+q];
    S.on=true;S.still=false;return g;
  }
  /* the pin gives: nothing holds it to him any more */
  function slip(){S.neck=false;pins();for(const b of S.bodies)if(b.id==='hero')b.k=.9;}
  /* hang it in a hand from nothing (a new picture): gathered below the fist, then it falls into its folds */
  function hang(id,left,i,j,gown){
    lace();const r=rigOf(id);if(!r)return;
    const w=r.world[left?B.handL:B.handR],c=GG.Grasp?.fist?GG.Grasp.fist(w,left):[w[12],w[13],w[14]],D=reachOf(i,j),far=Math.max(...D),q=r.world[0],fx=q[8],fz=q[10],l=Math.hypot(fx,fz)||1,ux=fz/l,uz=-fx/l;
    for(let a=0;a<N;a++){const x=(a%NU)-i,s=x/(NU-1),d=D[a],o=a*3;X[o]=c[0]+ux*s*.42+fx/l*(.05+.05*Math.cos(x*1.25))*d;X[o+1]=c[1]-d*.93;X[o+2]=c[2]+uz*s*.42+fz/l*(.05+.05*Math.cos(x*1.25))*d;}
    Q.set(X);Object.assign(S,{on:true,still:false,neck:false,grips:[],bodies:[{id,gown}],boxes:[],acc:0,tick:null,t:0,wind:0,floor:hAt(c[0],c[2])});
    grip(id,left,i,j,{quick:true,close:0});for(let k=0;k<100;k++)run(1);
  }
  /* laid over the back of a chair (furniture boxes) and left there */
  function lay(boxes,x,y,z,ry,floor){
    lace();const c=Math.cos(ry),s=Math.sin(ry);
    for(let j=0;j<NV;j++)for(let i=0;i<NU;i++){const o=(j*NU+i)*3,lx=(i/(NU-1)-.5)*.78+.05*Math.sin(j*.9),lz=(j/(NV-1)-.46)*1.02,ly=.02*Math.sin(i*1.1+j*.4)-.1*Math.abs(lz);X[o]=x+lx*c+lz*s;X[o+1]=y+ly;X[o+2]=z-lx*s+lz*c;}
    Q.set(X);Object.assign(S,{on:true,still:false,neck:false,grips:[],bodies:[],boxes,acc:0,tick:null,t:0,wind:0,floor});pins();for(let k=0;k<200;k++)run(1);S.still=true;drawn=false;
  }
  function stop(){S.on=false;S.grips=[];S.bodies=[];soon.length=0;}
  /* where a point of the worn cloak is right now, a little off the body */
  function spot(i,j,out){
    measure();const r=rigOf('hero'),a=(j*NU+i)*3,p=[0,0,0];if(!r||!r.bones)return p;
    if(S.on&&S.neck){p[0]=X[a];p[1]=X[a+1];p[2]=X[a+2];return p;}
    const c=bones(REST[a],REST[a+1],0),q=[0,0,0],w=Math.floor(c/1024)%256/255,k=1+(out||0);
    M4(r.bones,(c%32)*16,REST[a]*k,REST[a+1],REST[a+2]*k,p,0);
    if(w>0){M4(r.bones,(Math.floor(c/32)%32)*16,REST[a]*k,REST[a+1],REST[a+2]*k,q,0);for(let n=0;n<3;n++)p[n]+=(q[n]-p[n])*w;}
    return p;
  }
  /* a cut puts people somewhere else: the linen follows in the same picture, once their bones are there */
  const soon=[];const next=f=>soon.push(f);

  // ---------------------------------------------------------------- drawing
  const ID=new Float32Array(25*16);for(let i=0;i<25;i++)for(let k=0;k<4;k++)ID[i*16+k*5]=1;
  let mesh=null,drawn=false;const free={bones:ID,outline:true,shadow:true,bs:[0,0,0,1.5]},onHim={outline:true,shadow:true,bs:[0,0,0,1.8]},pinE={outline:false,shadow:false,bs:[0,0,0,1.8]};
  function draw(list,St,G,t){
    const P=G.P;
    while(soon.length)soon.shift()();
    if(S.on){
      advance(t);
      if(!mesh){surface(X,DATA,null);mesh=upload();}
      else if(!S.still||!drawn){surface(X,DATA,null);R.updateMesh(mesh,DATA);mesh.count=IDX.length;}
      drawn=true;const m=(8*NU+12)*3;free.mesh=mesh;free.bs[0]=X[m];free.bs[1]=X[m+1];free.bs[2]=X[m+2];list.push(free);
      if(!S.neck)return;
    }
    if(St.outfit!=='josephSteward'||!P.rig||!P.ha||P.ha.name!=='joseph'||P.sleeping||P.swim||(!S.neck&&S.on)||(P.act&&/^(lie|sleep)$/.test(P.act)))return;
    if(!GG.Folk||!GG.Folk.BP)return;
    if(!wornMesh)buildWorn();
    const M=P.rig.bones;
    if(!S.on){onHim.mesh=wornMesh;onHim.bones=M;onHim.sway=P.sway;onHim.tint=P.tint||null;onHim.bs[0]=P.x;onHim.bs[1]=P.y+1;onHim.bs[2]=P.z;list.push(onHim);}
    pinE.mesh=pin;pinE.bones=M;pinE.tint=P.tint||null;pinE.bs[0]=P.x;pinE.bs[1]=P.y+1;pinE.bs[2]=P.z;list.push(pinE);
  }
  return {start,grip,slip,hang,lay,stop,draw,next,spot,S,X,NU,NV,run};
})();
