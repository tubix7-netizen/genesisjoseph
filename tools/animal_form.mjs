// Measurements are fractions of wither height. The horse's saddle is
// fitted in js/ride.js. See docs/open-world-58.md for references.
const sizes = {
 // length, depth, width, tummy tuck, croup height
 horse:   [1.027,.418,.326,.048,.99], donkey:[1.097,.503,.355,.01,.998], wildass:[1.075,.467,.34,.03,1.005],
 cow:     [1.224,.567,.436,-.026,.985], camel:[.994,.447,.33,.018,.963],
 sheep:   [1.08,.545,.448,0,.986], goat:[1.06,.505,.347,.001,.997],
 gazelle: [1.011,.403,.266,.067,1.015], oryx:[1.075,.477,.338,.015,.97], addax:[1.09,.492,.353,.008,.975],
 ibex:    [1.074,.488,.334,.01,.992], wgoat:[1.05,.485,.327,.018,1.007],
 deer:    [1.086,.455,.307,.042,1.027], fallow:[1.104,.453,.319,.034,1.014],
 wolf:    [1.167,.463,.303,.069,.955], fox:[1.191,.449,.307,.04,.968], jackal:[1.134,.428,.282,.05,.965],
 dog:     [1.12,.495,.348,.065,.98], hound:[1.01,.47,.286,.154,.96], hyena:[1.064,.526,.335,.03,.837],
 lion:    [1.356,.492,.393,.047,.978], leopard:[1.35,.484,.37,.053,.99], cheetah:[1.189,.449,.302,.134,.985],
 cat:     [1.293,.529,.406,.035,1.04], wildcat:[1.258,.488,.38,.059,1.024],
 bear:    [1.369,.682,.547,-.025,.945], boar:[1.29,.63,.434,-.02,.911],
 hippo:   [1.47,.69,.708,-.03,.966], hare:[1.238,.709,.583,0,1.125], hyrax:[1.372,.807,.695,-.03,1.03],
 baboon:  [.964,.545,.391,.02,.93], mongoose:[1.87,.63,.56,0,1.009], porcupine:[1.18,.775,.633,-.01,1.058]
};
const equine=/^(horse|donkey|wildass)$/, antelope=/^(gazelle|oryx|addax|deer|fallow|ibex|wgoat)$/,
 canine=/^(wolf|dog|hound|jackal|hyena|fox)$/, feline=/^(lion|cheetah|leopard|cat|wildcat)$/;
export function form(p){
  const sp=p.species;
  if(!sizes[sp])return;
  [p.L,p.D,p.W,p.T,p.CR]=sizes[sp];
  const n=p.neck,h=p.head,e=p.ear||(p.ear={}),tail=p.tail||{},eye=p.eye||(p.eye={});
  if(equine.test(sp)){
    const horse=sp==='horse', wild=sp==='wildass';
    Object.assign(h,horse?{s:.117,l:.341,m:.058,w:.754,p:.881,cheek:1.014}:{s:.133,l:.375,m:.075,w:.77,p:.71,cheek:.99});
    Object.assign(n,horse?{l:.563,a:.627,a1:.96,r0:.173,r1:.087,flat:.65,y:.36,z:.04}:{l:.486,a:.452,a1:.902,r0:.185,r1:.102,flat:.68});
    Object.assign(e,{l:horse?.102:wild?.173:.232,w:horse?.038:.046,dir:[.359,.92,-.75],face:[.42,.04,1],z:-.23,tip:.28,round:horse?0:1});
    Object.assign(eye,{y:.232,z:.827,r:horse?.16:.166});
    if(horse)Object.assign(tail,{l:.786,a:-1.232,a1:-1.574,r:.04,r2:.059,r3:.046});
    else Object.assign(tail,{l:.627,a:-1.338,a1:-1.56,tuft:.049});
    p.fr=[.13,.063,.041,.027,.046]; p.hr=[.204,.094,.049,.031,.046];
    if(horse){
      p.fr=[.122,.049,.031,.0195,.037];p.hr=[.174,.079,.035,.021,.038];
      p.knee=.301;p.hock=.942;p.stz=.133;p.hkz=.064;p.sz=.012;
    }
  }else if(sp==='sheep'){
    Object.assign(n,{l:.326,a:.458,a1:.864,r0:.182,r1:.112});
    Object.assign(h,{s:.129,l:.299,w:.819,m:.068,p:.637,cheek:.82});
    Object.assign(e,{l:.242,w:.063,tip:.35,round:1,y:.303,x:.71,z:-.112,dir:[.887,-.561,.145],face:[.38,-.23,1]});
    Object.assign(eye,{r:.174,z:.869,y:.183});
    Object.assign(tail,{l:.316,r:.08,r2:.075,r3:.028,a:-1.119,a1:-1.746,y:.147});
    p.fr=[.11,.055,.037,.028,.043];p.hr=[.146,.061,.042,.029,.044];
  }else if(sp==='cow'){
    Object.assign(n,{a:.058,a1:.573,r0:.2});Object.assign(h,{l:.358,s:.14,m:.083,w:.837,p:.696,cheek:1});
    Object.assign(eye,{r:.15,z:.794,y:.158});Object.assign(e,{round:1,l:.184,w:.061,dir:[1,.18,-.03]});
    p.hr=[.188,.089,.05,.032,.05];
  }else if(sp==='camel'){
    Object.assign(h,{s:.079,l:.22,m:.047,p:.131,w:.83,cheek:.805});Object.assign(eye,{r:.17,y:.23,z:.745});
    Object.assign(e,{l:.072,w:.028,dir:[.51,.91,-.19],round:1,y:.68,x:.6,z:-.14});
    Object.assign(tail,{l:.52,y:.12,tuft:.041});
  }else if(antelope.test(sp)||sp==='goat'){
    const goat=sp==='goat'||sp==='wgoat'||sp==='ibex', swift=sp==='gazelle', cervid=/^(deer|fallow)$/.test(sp);
    Object.assign(h,{l:goat?.29:cervid?.278:.263,m:goat?.056:cervid?.05:.044,s:goat?.114:cervid?.098:.093,w:.855,cheek:.816});
    n.r0*=1.105; n.r1*=1.165; n.l*=cervid?.92:.955;
    Object.assign(eye,{r:goat?.187:.21,z:.819,y:.22});
    if(sp==='goat')Object.assign(e,{l:.17,w:.055,dir:[1,-.109,-.067],face:[.12,-.05,1],tip:.267});
    else Object.assign(e,{l:swift?.18:goat?.14:.171,w:swift?.041:.052,dir:[.688,.79,-.06],face:[.56,0,1],tip:.267});
    if(cervid)tail.l=.106;
  }else if(canine.test(sp)){
    const hyena=sp==='hyena', racy=sp==='hound', fox=sp==='fox';
    Object.assign(h,{l:fox||racy?.329:.306,s:fox?.124:hyena?.136:racy?.115:.14,m:fox?.039:hyena?.07:.051,w:.921,cheek:1});
    Object.assign(eye,{r:fox?.18:.171,z:.866,y:.19,x:.49,fwd:1,iris:1});
    n.r0*=1.104;n.r1*=1.092;n.a-=.14;n.a1-=.094;
    if(hyena){n.a-=.14;e.w=.058;e.l=.184;tail.l=.372;}
    if(fox)Object.assign(tail,{l:.861,r2:.098,r3:.04});
    if(!racy)p.hr[0]*=1.16;
  }else if(feline.test(sp)){
    const house=sp==='cat'||sp==='wildcat', runner=sp==='cheetah';
    Object.assign(h,{s:house?.187:runner?.127:.17,l:house?.275:runner?.229:.293,m:house?.075:runner?.058:.08,w:1.051,p:.206,cheek:1.13});
    Object.assign(eye,{r:house?.21:.159,z:1.109,x:.382,y:.174,fwd:1,iris:1});
    Object.assign(e,{l:house?.166:.098,w:house?.088:.068,dir:[.587,.816,-.047],x:.68,y:.61,z:-.12});
    if(!house){n.l*=.91;n.r0*=1.134;n.r1*=1.176;n.a-=.16;n.a1-=.17;}
    if(!runner){p.fr[1]*=1.17;p.fr[4]*=1.186;p.hr[0]*=1.19;p.hr[4]*=1.108;}
    if(sp==='lion')Object.assign(tail,{l:.871,r2:.028,r3:.019,tuft:.058});
    if(runner)Object.assign(tail,{l:.98,r:.042,r2:.032,r3:.022});
  }

  if(sp==='hare'){
    Object.assign(n,{l:.218,a:.806,a1:1.038,r0:.217,r1:.17});
    Object.assign(h,{s:.221,l:.38,m:.097,w:.887,p:.352}); Object.assign(eye,{r:.199,z:.72});
    Object.assign(e,{l:.575,w:.114,dir:[.367,.952,-.686],face:[.42,-.21,1],tip:.22,round:1});
    Object.assign(tail,{l:.213,a:.12,a1:.21,r:.075,r2:.076,r3:.042});
    p.hr=[.25,.155,.092,.073,.132]; p.stz=.26; p.hkz=.158;
  }else if(sp==='hyrax'){
    n.l=.115;Object.assign(h,{l:.398,m:.112,s:.254,w:1});e.l=.083;e.w=.067;
    p.hr[0]=.227;
  }else if(sp==='mongoose'){
    p.tail.r=.153;p.tail.r2=.114;p.tail.a=-.328;p.tail.a1=-.02;n.l=.227;h.l=.427;h.s=.21;e.l=.071;
  }else if(sp==='boar'){
    n.a=-.223;n.a1=-.07;n.r0=.282;h.s=.194;h.l=.5;h.m=.069;e.w=.092;
  }else if(sp==='bear'){
    n.r0=.266;n.l=.213;h.s=.202;h.l=.38;h.m=.082;eye.r=.106;
    p.fr=[.197,.155,.101,.082,.092];p.hr=[.221,.147,.106,.088,.099];
  }else if(sp==='hippo'){
    Object.assign(n,{l:.143,y:.481,r0:.314,r1:.256,a:-.241,a1:-.183});
    Object.assign(h,{s:.213,l:.538,m:.18,w:.969,cheek:1.21,p:.278,k:1.3});Object.assign(eye,{r:.115,z:.749,y:.994,x:.788});
    Object.assign(e,{l:.124,w:.048,dir:[.378,.95,-.496],x:.781,z:-.143,y:.876,tip:.763,round:1,dark:1,face:[.441,-.13,1]});
    p.fr=[.184,.121,.092,.079,.084];p.hr=[.199,.127,.099,.084,.087];
    p.stz=.062;p.hkz=.038;p.fx=.294;p.hx=.287;
  }else if(sp==='baboon'){
    n.l=.204;h.s=.157;h.l=.342;h.m=.079;eye.r=.134;
    p.fr=[.097,.071,.049,.044,.058];p.hr=[.152,.086,.057,.045,.068];
  }else if(sp==='porcupine'){
    h.l=.401;h.s=.207;p.hr[0]=.2;
  }
}

// Add the broad planes of the jaw, nose bridge, shoulder blade and flank to
// the same continuous surface as the trunk. Scale about joints, not the floor.
export function sculpt(name,s,E,C,both){
  const p=s.form;if(!p)return s;
  const {head:h}=p, H=s.H, m=h.m,u=h.s, L=h.l, w=h.w||.82, at=s.at;
  const shape=(b,slot,q,sz,k=.022,rx=h.p)=> E(b,slot,q,sz.map(t=>t*H),{k:k*H,rx});
  const cat=feline.test(name),dog=canine.test(name),hoof=!p.paw,ride=equine.test(name);
  s.tris=Math.max(p.H<.46?2070:2856,s.tris*1.239|0);
  if(name==='sheep'){
    s.bitTris=5270;s.tris=2280;
    // The cap blends into the neck rather than climbing over the brow.
    for(const x of s.bits)if(x.g==='fleece'&&x.b===11){
      x.at=at(0,-.04,.076);x.r=[.108*H,.060*H,.113*H];
    }
  }
  const barrel=/^(hare|hyrax|hippo|porcupine|boar|bear)$/.test(name);
  const v=(x,y,z)=>[x*H,y*H,z*H], W=s.W/H,D=s.D/H,b=s.L/H;
  s.body.push(
    shape(0,0,v(0,1-D*.49+(p.T||0)*.37,-.043*b),[W*.508,D*(barrel?.503:.48),b*.447],.093,.038),
    shape(0,0,v(0,p.CR-D*.444,-.376*b),[W*.488,D*.444,b*.218],.082,-.099));
  const chest=ride||cat||name==='cow'||name==='bear'||dog;
  if(chest){
    s.body.push(...both([shape(2,0,v(s.S[0]/H*.951,1-.514*D,.342*b),[W*.213,.362*D,b*.121],.046,-.272),
      shape(4,0,v(s.Hp[0]/H*.973,p.CR-.52*D,-.362*b),[W*.228,.415*D,.14*b],.061,-.217)]));
  }
  if(ride||name==='cow'){
    const crest=ride?(name==='horse'?.092:.116):.102;
    s.body.push(C(1,0,[0,s.N0[1]+(name==='horse'?.107:.104)*H,s.N0[2]-.067*H],[0,s.N1[1]+.014*H,s.N1[2]-.042*H],
      crest*H,.067*H,{k:.093*H,sx:.721}));
    s.body.push(...both([shape(11,0,at(.412*u,.42*u,-.448*u),[.375*u,.677*u,.759*u],.027)]));
  }
  if(ride||hoof||dog){
    const r=ride?.66:dog?.5:.611;
    // Arc across the bridge instead of a cone tapering from the poll.
    s.body.push(shape(11,0,at(0,L*.549,-u*.047),[u*.535,u*r,L*.338],.023,h.p+.171));
  }
  if(name==='camel'){
    s.body.push(shape(0,0,v(0,.987,-.103),[.121,.191,.225],.081,-.21));
    s.bits=s.bits.filter(x=>!(x.b===0&&x.c===6&&x.t==='E'));
    for(let i=0;i<5;i++)s.bits.push(shape(0,6,v(0,1.176+(2-Math.abs(i-2))*.008,.012-i*.026),[.038,.025,.052],.026,.05));
  }
  if(name==='hare'||name==='hyrax'){
    s.body.push(...both([shape(4,0,v(.143,.674,-b*.295),[.174,.429,b*.275],.137,-.16)]),
      shape(0,0,v(0,.783,-b*.242),[W*.473,.295,b*.308],.132,.04));
    if(name==='hare')s.body.push(...both([shape(9,0,v(s.feet[2][0]/H,.061,s.feet[2][2]/H+.133),[.077,.064,.239],.035,0)]));
  }
  if(name==='horse'){
    // The fetlock breaks the line between the upright cannon and the
    // sloped pastern. The separate hoof wall pivots with the foot bone.
    s.bits=s.bits.filter(o=>o.c!==4);
    for(const [idx,j] of [[0,7],[2,9]]){
      const [x,,z]=s.feet[idx],y=idx?.137:.123;
      const x0=x/H,z0=z/H;
      s.body.push(...both([
        shape(j,2,v(x0,y,z0-.012),[.028,.036,.037],.009,-.19),
        shape(j,2,v(x0,(idx?.244:.204),z0-.014),[.017,idx?.11:.082,.023],.007,-.039),
        shape(j,2,v(x0,.078,z0+.008),[.026,.054,.031],.014,-.448)
      ]));
    }
    s.body.push(...both([
      shape(2,0,v(.074,.804,.393),[.075,.172,.111],.048,.302),
      shape(4,0,v(.092,.747,-.438),[.061,.172,.115],.048,-.288),
      shape(19,0,v(.107,.49,-.369),[.051,.135,.06],.033,.589)
    ]));
  }
  if(name==='hippo'){
    // Eyes, pinnae and the pair of nostril valves sit above the bridge.
    s.body.push(...both([
      shape(11,0,at(.131,.131,.182),[.068,.085,.092],.036),
      shape(11,0,at(.122,.104,.134),[.078,.093,.13],.068),
      shape(11,0,at(.123,.186,.183),[.061,.06,.058],.034),
      shape(11,3,at(.108,.452,.093),[.076,.061,.079],.035),
      shape(11,3,at(.112,.423,-.053),[.106,.165,.157],.052),
      shape(11,3,at(.095,.352,-.148),[.092,.09,.158],.06),
      shape(1,0,v(.128,.647,.667),[.142,.236,.12],.032,.46),
      shape(1,0,v(.126,.653,.589),[.163,.249,.11],.036,.42)
    ]));
    for(const [foot,bone] of [[0,21],[2,23]]){
      const [u,,w]=s.feet[foot];
      for(const i of [-1.5,-.5,.5,1.5]){
        const z=w/H+.134-.017*i*i,x=u/H+i*.044;
        s.body.push(...both([shape(bone,0,v(x,.043,z-.032),[.033,.042,.065],.013,.12)]));
        s.bits.push(...both([shape(bone,4,v(x,.023,z+.009),[.0215,.021,.027],.01,.215)]));
      }
    }
  }
  if(cat||dog||name==='hare'||name==='bear'||name==='hyrax'){
    s.body.push(...both([shape(11,3,at(m*.496,L-m*.549,-.331*u),[m*.817,m*.745,1.09*m],m*.247)]));
  }
  // Chin sits behind the lip with a gentle taper to the hinge.
  s.body.push(shape(11,3,at(0,L-.885*m,-u*.34-m*.694),[m*.823,m*.513,m*1.175],m*.247));
  if(antelope.test(name)||name==='goat'){
    for(const x of s.bits)if(x.g==='horn'){x.ra*=1.26;x.rb*=1.26;}
  }
  if(name==='lion'){
    for(const x of s.bits)if(x.g==='lionmane'&&x.at){x.r[0]*=1.07;x.r[1]*=1.08;}
  }
  // A continuous crest. Locks grow out of it instead of isolated bumps
  // on top of the neck. Offset one shoulder to part the mane to one side.
  if(ride||name==='hyena'){
    const horse=name==='horse', hya=name==='hyena';
    s.bits=s.bits.filter(x=>x.g!=='mane');
    const P=(t)=>{
      const A=t<.5?s.N0:s.Nm,B=t<.5?s.Nm:s.N1,f=t<.5?t*2:2*t-1;
      const a=p.neck.a+(p.neck.a1-p.neck.a)*t;
      const r=H*(p.neck.r0+(p.neck.r1-p.neck.r0)*t+(horse?.013:hya?.015:.026));
      return [0,A[1]+(B[1]-A[1])*f+Math.cos(a)*r,A[2]+(B[2]-A[2])*f-Math.sin(a)*r];
    };
    const opts={g:'mane',k:.026*H};
    for(let i=0;i<10;i++){
      const t=i*.099, q=P(t), B=i>=9?11:1, r=H*(horse?.032:hya?.032:.023);
      s.bits.push(C(B,6,q,P(t+.101),r,r*.94,opts));
      if(horse) {
        const a=q.slice();a[0]=.019*H;
        const fall=.149+.033*Math.sin(i*7);
        s.bits.push(C(B,6,a,[H*(.127-t*.051),a[1]-fall*H,a[2]-.018*H],r*1.087,r*.547,opts));
      }
    }
    if(horse)s.bits.push(C(11,6,P(.99),at(.012,.113,.088),.036*H,.012*H,opts));
    s.bitTris=horse?1800:1200;
  }
  const eye=s.bits.find(z=>z.snap?.id==='eye'&&z.at[0]>0);
  if(eye){
    s.def.push(['blink',11,0,eye.at[1],eye.at[2]],['jaw',11,...at(0,u*.445,-u*.564)]);
  }
  // Retain the original bone numbers used for walking, footwear and reins.
  // Elbow, stifle and foot rotations are local and neutral during locomotion.
  if(s.el && s.st && s.def.length===17){
    const e=s.el,t=s.st;
    s.def.push(['elbowL',2,...e],['elbowR',3,-e[0],e[1],e[2]],
      ['stifleL',4,...t],['stifleR',5,-t[0],t[1],t[2]]);
    for(let j=0;j<4;j++){
      s.def[7+j][1]=17+j;
      const [x,y,z]=j<2?s.ft:s.fh;
      s.def.push(['foot'+['FL','FR','BL','BR'][j],7+j,j%2?-x:x,y,z]);
    }
  }
  return s;
}
