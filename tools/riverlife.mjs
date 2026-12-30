// Banks of the Nile. Local units are metres. The ridges are built against
// the SAME implicit field and skin weights as the tail, never a flat shelf.
const {abs,sin,cos,PI,sqrt,hypot}=Math;
const lerp=(a,b,t)=>a+(b-a)*t,clamp=(v,l,h)=>Math.max(l,Math.min(v,h));
const E=(b,c,at,r,o={})=>({t:'E',b,c,at,r,...o});
const C=(b,c,a,z,ra,rb,o={})=>({t:'C',b,c,a,z,ra,rb,...o});
const plus=(a,b,k=1)=>a.map((v,i)=>v+b[i]*k);
const cross=([x,y,z],[a,b,c])=>[y*c-z*b,z*a-x*c,x*b-y*a];
const dot=(a,b)=>a.reduce((val,x,i)=>val+x*b[i],0);
const unit=v=>v.map(x=>x/(hypot(...v)||1));

export function riverForm(s,p){
  const k=p.k,B=p.y*k,H=s.H,tort=p.type==='tortoise',croc=p.type==='croc';
  // Broaden the forefoot into separate tapered toes. The inside toes
  // lead on land. The outer toe is shorter and carried slightly higher.
  for(const [i,f] of s.feet.entries()){
    const a=i%2?-1:1,sc=p.lr*k,leg=7+i,count=croc&&i>=2?4:5;
    for(let j=0;j<count;j++){
      const t=(j-(count-1)*.5)/((count-1)*.5);
      const dir=.78*t+(i>=2?.61:.265);
      const r=sc*(tort?.393:.274),l=sc*(tort?1.76:croc?2.99:3.9)*(1-t*t*.31);
      const root=[f[0]+a*t*.623*sc,sc*.43,f[2]+sc*.83],
        tip=[root[0]+a*l*sin(dir),r*.74,root[2]+l*cos(dir)];
      const nail=[tip[0]+a*sc*.29*sin(dir),r*.165,tip[2]+sc*.344*cos(dir)];
      s.bits.push(C(leg,0,root,tip,r,r*.59,{g:'leg'}));
      if(!croc||j<3)s.bits.push(C(leg,4,tip,nail,r*.643,r*.18,{g:'leg'}));
    }
  }
  s.bits=s.bits.filter(v=>v.b!==11||![8,13].includes(v.c));
  s.tris=tort?2350:croc?5280:3230;
  // Use the upper lip as a plate and let the complete lower jaw hinge at
  // the back of the skull. The throat joins both halves behind the hinge.
  if(croc){
    s.def.push(['lowerJaw',11,0,.209,1.038]);
    const skull=s.body[3],muzzle=s.body[4];
    skull.floor=.186;skull.r[1]=.113;
    Object.assign(muzzle,{a:[0,.243,1.098],z:[0,.233,1.686],ra:.094,rb:.056,floor:.205,sx:1.5});
    s.body.push(E(11,0,[0,.232,1.634],[.1,.065,.123],{k:.023,floor:.205}));
    s.body.push(C(11,0,[0,.311,1.113],[0,.263,1.612],.042,.028,{k:.06,sx:1.77}));
    s.bits.push(C(13,1,[0,.181,1.063],[0,.175,1.653],.046,.032,{sx:2.6,g:'mandible'}),
      E(13,1,[0,.171,1.123],[.148,.048,.201],{g:'mandible'}),
      E(13,1,[0,.174,1.591],[.085,.033,.14],{g:'mandible'}),
      C(13,15,[0,.215,1.072],[0,.2,1.643],.017,.011,{sx:6,g:'palate'}));
    s.bitTris=1450;
    // Paired nostrils and supraorbital ridges.
    for(const a of [-1,1]){
      s.body.push(E(11,0,[a*.039,.283,1.661],[.034,.022,.043],{k:.029}));
      s.body.push(C(11,0,[a*.087,.351,1.014],[a*.061,.303,1.317],.042,.019,{k:.024}));
    }
  }else{
    if(tort){
      s.body[3].r[0]*=1.18;s.body[3].r[1]*=1.21;
      s.body[4].sx=1.7;
      const shell=s.bits.find(o=>o.g==='shell');
      shell.r[0]*=1.086;shell.r[2]*=1.091;
      const rim=s.bits.find(o=>o.g==='rim');
      rim.r[0]*=1.102;rim.r[2]*=1.092;
    }
    s.def.push(['tongue',11,...s.nose]);
    if(!tort){
      const n=s.nose,end=plus(n,[0,-.025,.071]),j=plus(n,[0,-.034,.116]);
      s.bits.push(C(13,15,plus(n,[0,-.006,-.034]),end,.0064,.0045,{g:'leg'}));
      for(const a of [-1,1])s.bits.push(C(13,15,end,plus(j,[.015*a,0,0]),.0039,.0008,{g:'leg'}));
    }
  }
  const R=p.hr*k,oy=B+(p.hy+p.hr*(croc?.68:.57))*k,oz=(p.hz+p.hr*.766)*k;
  s.def.push(['eyelids',11,0,oy,oz]);
  s.orbit=[R*.72,oy,oz,R*(croc?.16:.193)];
}
export function riverDetail(sp,s,V,put,face,F,grad,weigh){
  if(!s.rep)return;
  const H=s.H,croc=sp==='croc',tort=sp==='tortoise';
  const tri=(a,b,c)=>{
    const A=V[a],n=cross(plus(V[b].p,A.p,-1),plus(V[c].p,A.p,-1));
    if(dot(n,A.n)<0)face(a,c,b);else face(a,b,c);
  };
  const join=(a,b,loop=false)=>{
    for(let i=0;i<b.length-(loop?0:1);i++){
      const j=(i+1)%b.length;
      tri(a[i]??a[0],b[i],b[j]);if(a.length>1)tri(a[i],b[j],a[j]);
    }
  };
  // Ray from a known interior point to the surface.
  const skin=(origin,axis)=>{
    let r=0;
    for(let j=0;j<25;j++){
      const d=F(...plus(origin,axis,r));
      r=clamp(r-d,-.122*H,.59*H);
      if(abs(d)<.000008*H)break;
    }
    return plus(origin,axis,r);
  };
  const [ex,ey,ez,er]=s.orbit;
  for(const a of [-1,1]){
    const ax=unit([a,croc?.387:.24,.36]);
    const base=skin([a*ex,ey,ez],ax);
    const w=unit(cross(ax,[0,a,0])),v=unit(cross(w,ax));
    // Move all of the pupil, iris, glint and lids with a single hinge.
    let old=[put(plus(base,ax,er*.41),ax,14,8,{ol:0})];
    const pupil=croc?.185:.542;
    for(const [dh,dv,d,c] of [[pupil,.63,.36,8],[pupil+.036,.661,.344,13],
      [.774,.76,.183,13],[.817,.797,.176,8],[1,.848,.154,8],[1.184,1,.226,0],[1.47,1.34,-.59,0]]){
      const ring=[];
      for(let i=0;i<24;i++){
        const u=i*PI/12,x=cos(u),y=sin(u);
        const dir=plus(plus(base,w,er*dh*x),v,er*dv*y);
        const pt=plus(skin(dir,ax),ax,d*er);
        ring.push(put(pt,unit(plus(plus(ax,w,dh*x),v,dv*y)),14,c,{ol:0}));
      }
      join(old,ring,true);old=ring;
    }
    s.bits.push(E(14,9,plus(plus(plus(base,ax,er*.393),v,er*.34),w,er*.121),
       [er*.103,er*.103,er*.103],{hi:1}));
    const n=s.nose;
    const q=skin(croc?[.039*a,.264,1.664]:[a*.062*H,n[1],n[2]-.017*H],unit([a*.42,.71,.41]));
    s.bits.push(E(11,8,q,croc?[.015,.007,.02]:[.018*H,.011*H,.022*H]));
    let row;
    for(let j=0;j<28;j++){
      const t=j/27,z=lerp(s.def[11][4]+.22*s.orbit[3],n[2]+(croc?.069*H:.037*H),t);
      const y=croc?.206+.004*sin(t*21):lerp(s.def[11][3]-.063*H,n[1]-.014*H,t)+.008*H*sin(t*7);
      const src=skin([0,y+(croc?.012:0),z],[a,0,0]);
      const next=[-1,0,1].map((r,i)=>put([src[0]+(i===1?.006:-.015)*H*a,y+r*(croc?.011:.009)*H,z],[a,.31*r,0],11,i===1?15:2,{ol:0}));
      if(row)join(row,next);row=next;
    }
    if(croc){
      for(let i=0;i<15;i++){
        const z=1.184+.0365*i,t=i/14,h=.019+.009*(.5+.5*cos(i*4.613))+(i===11?.013:0);
        const top=skin([0,.226,z],[a,0,0]);
        s.bits.push(C(11,9,[top[0]-.026*a,.216,z],[top[0]-.0135*a,.206-h,z-.004],.0105,.0018,{g:'tooth'}));
        if(i%4!==1){
          const x=a*lerp(.111,.075,t);
          s.bits.push(C(13,9,[x-.008*a,.179,z+.019],[x+.007*a,.201+h*(i%4===0?.847:.516),z+.024],.0082,.0016,{g:'tooth'}));
        }
      }
    }
  }
  if(!croc)return;
  function ridge(cx,z,w,l,h){
    let prev;
    for(let i=0;i<=4;i++){
      const t=i/4,zz=z+l*(.5-t);
      const edge=1-.162*Math.abs(2*t-1);
      const row=[];
      for(let j=0;j<=4;j++){
        const u=j*.5-1,x=cx+u*w*edge;
        const p=skin([x,zz>=-.54?.24:zz>=-1.395?lerp(.24,.21,(-zz-.54)/.855):lerp(.21,.108,(-zz-1.395)/.825),zz],[0,1,0]);
        const rim=i===0||i===4||j===0||j===4;
        const k=rim?-.43:(1-.766*abs(u))*[0,.39,.734,1,0][i];
        const n=unit(plus(grad(F,...p,.0009),[u*.805,.222,i===4?-.71:.497]));
        const {ba,bb,w:factor}=weigh(s.body,...p);
        row.push(put(plus(p,[0,h*k,-h*k*.55]),n,ba,0,{bb,w:factor,sb:2,m:rim?.322:.46+.23*t,ol:0}));
      }
      if(prev)join(prev,row);prev=row;
    }
  }
  for(const a of [-1,1]){
    for(let j=0;j<15;j++)ridge(.045*a,.581-.082*j,.042,.099,.025);
    for(let j=0;j<13;j++)ridge(.121*a,.499-.082*j,.034,.095,.019);
    for(let j=0;j<11;j++)ridge(lerp(.064,.023,j/10)*a,-.632-j*.086,.032-.011*j/10,.12,.046);
  }
  for(let j=0;j<7;j++)ridge(0,-1.564-j*.084,.025-j*.0016,.098,.042-.0043*j);
}
