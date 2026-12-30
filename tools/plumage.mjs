// Layered scapulars, coverts, flight feathers, tail and bills, in metres.
// Both states are part of the skin. The wing bones control the hand-off.
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
const mix=(a,b,u)=>a+u*(b-a);
const plus=(a,b,t=1)=>a.map((v,i)=>v+t*b[i]);
const cross=(a,b)=>[a[1]*b[2]-b[1]*a[2],a[2]*b[0]-b[2]*a[0],a[0]*b[1]-b[0]*a[1]];
const unit=a=>{const d=Math.hypot(...a)||1;return a.map(v=>v/d);};
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const thin=new Set(['heron','ibis','stork','flamingo','goose','pelican']);
export function avianForm(p){
  const name=p.sp,water=thin.has(name);
  p.tris=water?1830:1584; p.bitTris=1130;
  p.er=name==='ostrich'?.209:name==='partridge'?.202:water?.171:.205;
  p.iris=true;
  if(name==='stork')p.neck=[[.03,.10,.051],[.111,.158,.04],[.262,.172,.026],[.36,.215,.027]];
  if(name==='heron')p.neck=[[.045,.106,.063],[.106,.187,.047],[.16,.18,.036],[.243,.133,.029],[.315,.132,.024],[.366,.186,.023]];
  if(name==='flamingo'){
    p.web=1;p.lr=.0071;p.head=.034;
    p.neck=[[.03,.10,.057],[.066,.187,.029],[.123,.242,.021],[.209,.237,.019],[.341,.149,.017],[.407,.145,.017],[.47,.216,.018]];
    p.bill.pts=[[0,0,.021],[-.014,.042,.019],[-.037,.058,.015],[-.07,.067,.006]];
  }
  if(name==='pelican')p.neck=[[.055,.14,.115],[.175,.232,.078],[.281,.173,.066],[.378,.248,.052]];
  if(name==='vulture'){p.neck=[[.086,.123,.097],[.14,.16,.068],[.245,.224,.048]];p.head=.052;}
  if(name==='goose'){p.neck=[[.051,.168,.103],[.169,.251,.072],[.27,.241,.046],[.369,.30,.043]];p.body=[.147,.143,.286];}
  if(name==='ibis')p.neck=[[.048,.094,.062],[.14,.158,.044],[.23,.14,.028],[.312,.196,.026]];
  if(name==='partridge'){p.neck=[[.032,.068,.066],[.076,.097,.057],[.109,.116,.042]];p.leg=.083;p.body=[.094,.099,.159];p.head=.046;}
  if(name==='dove'){p.neck=[[.054,.072,.058],[.092,.106,.044],[.126,.119,.032]];p.tl=.83;}
  if(name==='ostrich'){
    p.body=[.312,.326,.474]; p.leg=.924;p.lr=.029;
    p.neck=[[.117,.302,.157],[.282,.458,.077],[.68,.423,.048],[.987,.50,.042]];
  }
  // Tangent continuity where the neck curves back on itself.
  const cv=p.neck, count=cv.length, pts=[];
  for(let i=0;i<count-1;i++){
    const a=cv[Math.max(0,i-1)],b=cv[i],c=cv[i+1],d=cv[Math.min(i+2,count-1)];
    for(let j=0;j<3;j++){
      const t=j/3;
      pts.push(b.map((x,k)=>x+.5*t*(c[k]-a[k]+t*(2*a[k]-5*x+4*c[k]-d[k]+t*(3*(x-c[k])+d[k]-a[k])))));
    }
  }
  pts.push(cv.at(-1));p.neck=pts;
}
export function plumes(name,s,V,put,face){
  if(!s.plume)return;
  const {b,by,tilt,k,wx,p,pts}=s.plume;
  const [bx,ry,rz]=b;
  function tri(a,b,c){
    const v=V[a],r=cross(plus(V[b].p,v.p,-1),plus(V[c].p,v.p,-1));
    if(dot(r,v.n)>0)face(a,b,c);else face(a,c,b);
  }
  const grid=(r,c,fn)=>{
    let prev;
    for(let j=0;j<=r;j++){
      const row=[];
      for(let i=0;i<=c;i++){
        const v=fn(j/r,i/c*2-1);
        if(prev&&i>0){tri(prev[i-1],prev[i],v);tri(v,row[i-1],prev[i-1]);}
        row.push(v);
      }
      prev=row;
    }
  };
  const white=/^(goose|ostrich|ibis|heron|stork|pelican)$/.test(name);
  for(const side of [-1,1]){
    const bone=side===1?2:3, angle=tilt-.074;
    // Curved quill with two vanes, close to an ellipsoid above the breast.
    // The primary row continues beyond the trailing edge.
    for(let row=0;row<3;row++){
      const count=[9,11,10][row],half=[1.133,1.262,1.17][row];
      for(let i=0;i<count;i++){
        const v=(i+.5)/count*2-1,ph=v*half;
        const tip=[-1.654+.539*v*v+.14*v,-.73+.252*v*v,.056+.177*v*v][row]+.037*Math.sin(i*8.43);
        const root=[.13,.667,.959][row]-.105*v*v;
        const slot=row===0?12:row===1&&name==='goose'?1:2;
        grid(5,2,(t,f)=>{
          const u=.42+.58*Math.sin(Math.pow(t,.912)*Math.PI);
          const beta=ph+f*half/count*1.6*Math.sqrt(u)+(.105+.089*v)*t;
          const a=mix(root,tip,t)+Math.abs(f)*.029*t;
          const rem=Math.max(-a-.674,0);
          const envelope=Math.sqrt(Math.max(.013,1-Math.max(-.674,a)**2));
          const rr=envelope*(1-.778*rem);
          const z=rz*(a*.84-.031), y=ry*(.09+.679*Math.sin(beta)*rr-.275*rem+.081*t);
          const camber=.047*(1-f*f)*u, flare=name==='ostrich'?.147*Math.pow(t,3)*Math.sin(i*4+row):0;
          const outward=.026*row +.049*t+.016+camber+flare;
          const x=side*(wx + bx*((.279+outward)*Math.cos(beta)*rr - .528*rem));
          const vtx=[x,by+y*Math.cos(angle)-z*Math.sin(angle),z*Math.cos(angle)+y*Math.sin(angle)];
          const n=unit([side*(.171+Math.cos(beta)),Math.sin(beta)*.826+.27*f,.421*a+.091]);
          const shade=clamp(.891+.066*Math.cos(i*4+row)+.072*(1-Math.abs(f))-.094*f+.09*t,.55,1);
          const pale=row>0&&name!=='vulture'&&slot!==1;
          return put(vtx,n,bone,slot,{ao:shade,sb:pale?1:2,m:(pale?.24:.104)*(t*t*.64+(1-Math.abs(f))*.36),ol:0});
        });
      }
    }
    // Flight. The leading edge stays whole. The longer outer remiges
    // trail and fan independently over the wrist/finger transition.
    const wing=s.bits.find(x=>x.t==='W'&&x.s===side),{sp,ch,at}=wing;
    const broad=/(stork|vulture|pelican|goose|ibis|heron|flamingo)/.test(name);
    const edge=t=>.185+.255*Math.sin(3.316*t)-.252*t**4;
    const leading=t=>at[2]+ch*edge(t);
    const point=(t,u)=>[at[0]+side*sp*t,
      at[1]+sp*(.054*Math.sin(Math.PI*t)-.024*u*u+.023*Math.sin(u*Math.PI)),
      leading(t)-ch*u];
    const spanWeight=t=>({ba:wing.b,bb:wing.b2,w:clamp((t-.303)/.245,0,1)});
    for(const dir of [1,-1]){
      grid(19,5,(r,x)=>{
        const t=r*.934, u=(x+1)*.321*(1-.83*r**5),v=point(t,u);
        v[1]+=dir*sp*(.021-.013*t)*(.53+Math.sin(Math.PI*u));
        return put(v,unit([side*.078*(t-.41),dir,.149-x*.16]),wing.b,t>.783?12:2,{...spanWeight(t),sb:12,m:u*u*.481,ol:.19});
      });
      for(let row=0;row<2;row++){
        const n=row?16:18;
        for(let i=0;i<n;i++){
          const f=(i+.35)/n,primary=clamp((f-.512)*2.04,0,1),separate=broad?primary**2.43:.092*primary;
          const rootSpan=.884*f-.083*primary;
          const rootDepth=row?.065:.178;
          const tipSpan=f+.052*primary-(row?.071:0);
          const len=(1.113+.141*Math.sin(f*4.43)-.708*primary**2.8 + .014*Math.cos(i*9.5))*(row?.476:1);
          const rootZ=leading(rootSpan)-ch*rootDepth;
          const endZ=leading(tipSpan)-ch*len;
          grid(5,primary>.44?4:2,(q,l)=>{
            const curve=Math.pow(q,7);
            const width=(.59+.198*Math.sin(q*3.14)+.094*q-.299*curve-.285*separate*curve)/n;
            const t=mix(rootSpan,tipSpan,q)+l*width+.047*primary*Math.sin(q*Math.PI);
            const u=mix(rootDepth,len,q),v=point(t,u);
            v[2]=mix(rootZ,endZ,q)+ch*(.016*l*l*q*q+.027*l*primary*q+.012*separate*l*l*q);
            const curl=.015*Math.sin(primary*2.36+q*2.395);
            v[1]+=(.004+.032*row+(.009-.004*l)*(1-q*q)+curl)*sp*dir;
            const dark = !row && (white||name==='flamingo'||name==='vulture'||f>.564);
            const light = row&&name==='goose'&&f>.28&&f<.77;
            return put(v,unit([side*(.12*l+.23*t),dir,.3-u*.365]),wing.b,dark?12:light?1:2,
              {...spanWeight(t),ao:clamp(.893-.072*l+.058*Math.cos(i*35)+.042*(1-Math.abs(l)),.65,1),sb:dark?2:1,m:.074+.075*q,ol:0});
          });
        }
      }
    }
    // The dark joint along the beak runs from the gape towards the tip.
    const bill=p.bill.pts;
    grid((pts.length-1)*5,1,(u,v)=>{
      const j=Math.min(pts.length-2,Math.floor(u*(pts.length-1))),f=u*(pts.length-1)-j;
      const r=k*mix(bill[j][2],bill[j+1][2],f);
      const a=pts[j].map((w,i)=>mix(w,pts[j+1][i],f));
      a[0]=side*r*((p.bill.w||.8)+.03);a[1]+=r*(-.10+.076*v+.102*u);
      return put(a,[side,.17,.19],11,14,{sb:7,m:.378,ol:0});
    });
  }
  const fan=s.bits.find(x=>x.t==='F');
  for(let i=0;i<11;i++){
    const q=(i-5)/5;
    for(const dir of [1,-1])grid(4,2,(t,u)=>{
      const v=q+.148*u*(.81+.23*Math.sin(Math.PI*t)-.288*t**5);
      const len=fan.l*(1-.27*q*q-.098*Math.abs(u)*t);
      const pt=[v*fan.w*(.43+.413*t),fan.at[1]+t*len*fan.up-.17*fan.w*v*v+dir*.016*fan.w-.008*fan.w*u,fan.at[2]-t*len];
      return put(pt,unit([.26*u,dir,-.094]),6,fan.c,{ao:.904-.089*u,sb:12,m:.196*t,ol:0});
    });
  }
  s.bits=s.bits.filter(p=>p.t!=='F'&&p.t!=='W');
}
