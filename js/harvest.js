/* 약속의 길 — 타작마당과 곳간. 좌표는 m, Food의 물건은 1칸 10cm.
   See docs/nile.md for the different periods of the objects and records.
   All tools here are drawn from the moving skeleton. */
'use strict';
(function(G){
G.HarvestHands=function(A){
  const {mk,box,M,K,kf,hr,hs,put,putW,seg,palmW,mid,palmTo,both,legs,tors,knees,br,fx,sfx}=A;
  const {PALM,app,eulA,toW,add,sub,lerp,l3,clamp,ease}=G.Savor._;
  const {sin,cos,PI,hypot}=Math;
  const screen={outline:false},flying={outline:false,shadow:false};
  const tan=0xc58a4f,brown=0x86522b,straw=0xe5bb64,ochre=0xb44628,ink=0x30251f;
  function local(q,world,p,r) {
    return add(world,toW(q.f,r?app(eulA(r),p):p));
  }
  const grain=(b,x,y,z,i,d=1)=>{
    const w=hr(i+512,.86,1.2)*d;
    b.sph(1,{at:[x,y,z],s:[.025*w,.024*w,.065*w],q:5,r:[0,i*1.63,.06],
      n:.04,c:[0xf7d88c,0xd49231,0xdfac58,0xf2c670][i%4],occ:0});
  };
  // The pointed grip opens into a shallow cupped blade. Its underside
  // follows the same curve, so a raised scoop still has a wooden rim.
  const scoop=()=>mk('harvest.scoop',b=>{
    b.tube([[0,0,-.58],[0,0,-.28],[0,0,.7],[0,-.06,1.13]],f=>.148+.042*cos(f*6),{q:12,c:brown,k:K.wood});
    for(const z of [-.43,.55,.62])b.tube([[0,0,z],[0,0,z+.048]],.18,{q:14,c:0xd6b26b,k:K.wood});
    b.surf(26,24,(u,v)=>{
      const a=u*PI*2,h=cos(a),t=sin(PI*(v*.94+.03));
      const width=.66*Math.pow(t,.29)*(.32+.70*ease(v*2.5));
      return [h*width,.09*h*h+.109*sin(a)*Math.pow(t,.35)-.144*t,.63+v*2.42];
    },{c:(u,v)=>G.Food._.mix(G.Food._.hx(0xb87942),G.Food._.hx(0xe1b469),.56+.22*cos(u*58+sin(v*3.1))+.16*v),k:K.wood,occ:0});
  });
  const fullScoop=()=>mk('harvest.full',b=>{
    b.sph(1,{at:[0,.054,1.96],s:[.529,.127,.842],n:.095,q:14,c:0xd3994c});
    for(let i=0;i<54;i++){
      const a=i*2.4,r=Math.sqrt(i/54);
      grain(b,.53*cos(a)*r,.067+.118*Math.sqrt(1-r*r),1.96+.875*sin(a)*r,i);
    }
  });
  // A small shared spray per trajectory keeps the number of draws low.
  const seeds=(pale,n)=>mk('spray.'+pale+n,b=>{
    for(let j=0;j<8;j++){
      const k=j+23*n, x=hr(k+11,-.37,.37),y=hr(k+18,-.35,.35),z=hr(k+8,-.34,.34);
      if(pale)b.sph(1,{s:[.029,.018,hr(k+22,.056,.111)],at:[x,y,z],r:[j,.6*j,n],q:6,c:j%3?0xffdd87:0xffefaa,occ:0});
      else grain(b,x,y,z,k,1.12);
    }
  });
  function separate(q){
    const a=q.scoops;
    if(!a?.length)return;
    const origin=l3(a[0],a[1],.5),v=G.Stalk?.wind||[.9,.425];
    const gust=clamp(G.Weather?.cur?.wind??.8,.2,2.7)*.55+.69;
    q.toss={origin,time:q.T,wind:[v[0]*gust,v[1]*gust]};
    sfx('rustle',{vol:.32,pitch:1.38});
  }
  function flight(q){
    if(!q.toss)return;
    const {origin,time,wind}=q.toss,age=q.T-time,W=G.Game.W();
    if(age>2.34){q.toss=null;return}
    for(let i=0;i<18;i++){
      const light=i>=8,t=age-(i%4)*.023;
      if(t<0)continue;
      const drift=light?t-.28*(1-Math.exp(-t/.28)):.016*t*t;
      const loss=light?Math.exp(-2.87*t):1;
      const lift=light?1.08*(1-loss)-1.37*t:t*(hr(i+90,2.1,3.19)-4.903*t);
      const x=origin[0]+wind[0]*drift+hr(i+8,-.258,.258)*(.49+t),
        y=origin[1]+lift,z=origin[2]+wind[1]*drift+hr(i+151,-.19,.19)*(.5+t);
      if(y<W.heightAt(x,z)+.018)continue;
      const scale=(light?1.54:1.46)*ease((2.26-t)*2.2);
      putW(seeds(light,i%3),[x,y,z],[t*4.9+i*.79,3.7*t,i+t*1.1],scale,flying);
    }
  }
  const winnow={
    T:[1.22,1.58],hit:.36,n:4,look:[0,.923,.41],w:1.825,close:[0,1.18,.494],
    wc:1.175,elc:.182,az:[.694,-.81,1.24,-1.05,.50],endv:0,gentle:true,
    snd:['rustle',{vol:.54,pitch:1.04}],bt:'키질',
    say:['겨가 바람을 타고 흩어져요','발치에 낟알이 모였어요'],
    pose(q,rig,c,t){
      const o=kf(c,[[0,[.19,.96,.33]],[.25,[.214,.689,.41]],
        [.43,[.172,.305,.54]],[.58,[.113,.30,.54]],[.876,[.095,.93,.39]],
        [1,[.096,.98,.36]],[1.175,[.10,.793,.38]],[1.39,[.134,1.313,.43]],
        [1.53,[.208,1.325,.394]],[1.824,[.22,.983,.371]],[2,[.19,.96,.33]]]);
      const k=clamp((.97-o[1])/.682,0,1),toss=ease((o[1]-1.02)/.32);
      legs(rig,.088+.547*k,.12,.181,.04+.46*k);
      tors(rig,.075+.36*k-.137*toss+br(t),.034*k,.015*sin(t*2),.188-.43*toss,.02);
      both(rig,[o[0],o[1],o[2]],[-o[0],o[1]-.004,o[2]+.011]);
    },
    draw(q,c){
      const pitch=kf(c,[[0,.235],[.418,.599],[.60,.212],[.874,-.015],[1,.058],[1.174,.119],[1.40,-.42],[1.52,-.19],[2,.235]]);
      const open=kf(c,[[0,0],[.339,1],[.6,0],[1.28,0],[1.517,1],[2,0]]);
      const load=ease((c-.46)/.21)*(1-ease((c-1.33)/.091));
      const palms=[palmW(0),palmW(1)];
      q.scoops=q.scoops||[];
      for(let k=0;k<2;k++){
        const sign=k?-1:1,p=palms[k];
        const offset=(p[0]-palms[1-k][0])*cos(q.f)-(p[2]-palms[1-k][2])*sin(q.f);
        const angle=clamp((sign*offset*.5-.079-open*.085)/.26,0,.81);
        const r=[pitch,-sign*angle,-sign*(.084+.246*open)];
        putW(scoop(),p,r,1);
        q.scoops[k]=local(q,p,[0,.01,.175],r);
        if(load>.01)putW(fullScoop(),p,r,[1,load,1],screen);
      }
      put(M.heapG(),[0,-.011,.855],0,[.87+.12*q.p,.60+.33*q.p,.813]);
      for(const s of [-1,1]){
        put(M.sheafS(),[s*1.12,0,-.25],[0,1,.1*s],1);
        put(M.sheafS(),[s*1.044,0,-.76],[.1,2,0],1.034);
      }
      flight(q);
    },
    fx:separate
  };
  // Brickmaking. The frame is open on both faces. The fibres lie in
  // the earth as well as on its surface and the form comes off upward.
  const mold=()=>mk('harvest.mold',b=>{
    for(const h of [-1,1]){
      box(b,3.86,.94,.139,{at:[0,.47,h*.904],c:h<0?0x895527:0xa77039});
      box(b,.16,.94,1.71,{at:[h*1.608,.47,0],c:0x946130});
      for(const j of [-1,1]){
        b.tube([[1.61*h,.633,j*.86],[1.61*h,.633,j*.998]],.057,{c:0x533524,q:7});
        b.tube([[1.69*h,.62,j*.389],[1.936*h,.62,j*.359]],.098,{c:tan,q:9,k:K.wood});
      }
      b.tube([[1.916*h,.62,-.406],[1.916*h,.62,.406]],.121,{q:12,c:tan,k:K.wood});
    }
  });
  const mudBrick=stage=>mk('harvest.brick'+stage,b=>{
    const dark=stage===0;
    const clay=dark?0x87553e:stage===1?0xa56641:0xbf8f5c;
    b.sph(1,{at:[0,.462,0],s:[1.513,.456,.828],e:.177,n:.036,nf:6,q:28,c:clay,k:K.clay});
    for(let i=0;i<54;i++){
      const x=hr(i+11,-1.25,1.25),z=hr(i+33,-.636,.642),k=hr(i+6,0,3.14);
      b.sph(1,{s:[hr(i+23,.055,.21),.0085,.0145],r:[0,k,0],e:.65,q:5,
        at:[x,.909+hr(i,.00,.016),z],c:i%3?dark?0xc4a36d:0xe6bf7e:0x5f432f,occ:0});
    }
  });
  const chaffHeap=()=>mk('harvest.chaff',b=>{
    for(let i=0;i<98;i++){
      const a=i*2.3999,d=Math.sqrt(i/98),y=1.33*(1-d);
      b.tube([[0,0,-.56],[.04,.082,.0],[.14,.016,.81]],.035,
        {r:[.1*cos(i),i,.09],at:[1.65*d*cos(a),y,1.17*d*sin(a)],q:4,c:i%3?straw:0xb88543,occ:0});
    }
  });
  // Two neighbours in each row. The old brick stays where the mould
  // was lifted. Only the frame travels to the next wet patch.
  const slot=i=>[((i+1)%4<2?1:-1)*.199,0,.743-.208*Math.floor(i/2)];
  function framePath(q,c){
    const n=Math.min(q.n-1,q.i),p=slot(n),next=slot(Math.min(n+1,q.n-1));
    const prev=slot(Math.max(n-1,0)),start=l3(prev,p,.5),end=l3(p,next,.5);
    const stay=q.fin||q.i===q.n-1;
    if(q.fin)return [p[0]*.5,.292,p[2]*.5+.227];
    const pos=c<=1?l3(start,p,ease(c/.21)):l3(p,end,ease((c-1.806)/.194));
    const lift=1-ease(c/.166)+ease((c-1.712)/.166);
    if(stay&&c>1.806)return l3([p[0],.241,p[2]],[p[0]*.5,.292,p[2]*.5+.227],ease((c-1.806)/.194));
    pos[1]=.082+.181*lift;
    return pos;
  }
  const brick={
    focus(q,base){
      const p=framePath(q,q.c);
      return [p[0]*.61,base[1]+.068,p[2]*.643+.185];
    },
    pose(q,rig,c,t){
      const p=framePath(q,c),i=Math.min(q.n-1,q.i);
      const reach=kf(c,[[0,0],[.28,0],[.464,1],[.579,1],[.916,0]]);
      const press=kf(c,[[0,0],[1,0],[1.395,1],[1.52,1],[1.691,0]]);
      const grab=kf(c,[[0,1],[.166,1],[.286,0],[1.529,0],[1.687,1],[2,1]]);
      const lower=kf(c,[[0,0],[.15,1],[.244,.833],[.34,0],[1.58,0],[1.695,1],[1.845,0]]);
      const bodyZ=p[2]-.534,dx=.066+.123*grab,rub=.026*sin(8*t)*press;
      const z=.54+bodyZ*.5,side=-.468;
      const o=kf(c,[[0,p],[.206,p],[.301,[p[0]*.31,.263,z]],
        [.464,[side,.119,z]],[.575,[side,.112,z]],[.741,[side*.53+p[0]*.5,.276,z]],
        [.929,[p[0],.2,p[2]]],[1,[p[0],.167,p[2]]],[1.435,[p[0],.118,p[2]]],
        [1.533,[p[0],.146,p[2]]],[1.684,p],[2,p]]);
      knees(rig,1.017-.365*press-.168*reach-.27*lower,.295+.284*press+.146*reach+.27*lower);
      rig.off[2]+=bodyZ*.87;
      rig.off[0]=o[0]*.27;
      tors(rig,.30+.18*press+.13*reach+.086*lower+br(t),o[0]*.793,-o[0]*.24,.3,o[0]*.47);
      both(rig,add(o,[dx,.002,rub]),add(o,[-dx,.002,-rub]));
      q.up=ease((p[1]-.085)/.054);
      q.atBrick=slot(i);
    },
    draw(q,c){
      const a=ease((c-.488)/.098)*(1-ease((c-.831)/.133));
      if(a>0)putW(M.clod(0),mid(),[.04,.3,-.01],a*1.15);
      put(M.clod(1),[-.519,.048,.514],0,[1.48,1.2,1.638],screen);
      put(chaffHeap(),[-.587,.001,.77],[0,.34,0],1.038,screen);
      const p=q.atBrick||slot(0),rising=q.up||0,pressed=ease((c-1.075)/.368),lump=ease((c-.8)/.142);
      if(lump>0&&!q.fin)put(mudBrick(0),[p[0],.004,p[2]],0,[.79+.189*pressed,lump*(1.36-.36*pressed),.76+.22*pressed],screen);
      for(let i=0;i<q.i;i++)put(mudBrick(0),add(slot(i),[0,.004,0]),0,[.979,1,.98],screen);
      let base=local(q,q.o,add(p,[0,.007,0]));
      base[1]=G.Game.W().heightAt(base[0],base[2])+.007;
      const o=local(q,mid(),[0,-.062,0]);
      putW(mold(),l3(base,o,rising),[.061*rising,.031*rising,.016*rising],1);
      for(let i=0;i<7;i++){
        const row=i>=4?1:0;
        put(mudBrick(row?2:1),[(i%4-1.5)*.36+.026*row,.007,1.039+row*.222],[0,.023*sin(i*2.41),0],.963,screen);
      }
    }
  };
  // A whitewashed board and a brush. The new dark stroke starts when
  // the frayed tip lands. The older, pale impressions remain under it.
  const board=()=>mk('harvest.board',b=>{
    box(b,4.30,.161,1.90,{at:[0,0,0],c:0x95592d});
    box(b,4.18,.033,1.80,{at:[-.006,.088,.002],c:0xfff3cf,k:K.clay});
    for(let i=0;i<4;i++){
      const x=-1.81+i*1.206;
      b.tube([[x,.113,-.81],[x+.025,.114,.73]],.011,{q:5,c:0xc08456,occ:0});
      if(i<3)for(let j=0;j<5;j++){
        const u=x+.14+j*.178;
        b.tube([[u,.111,-.54],[u+.04,.111,-.27+hs(i+j)*.19]],.011,{c:0xe0b87c,q:5,occ:0});
      }
    }
    for(let j=0;j<3;j++){
      const y=[.54,.20,-.669][j];
      b.tube([[-1.95,.114,y],[.39,.113,y-.007],[1.88,.114,y+.016]],.011,{c:0xc68459,q:5,occ:0});
    }
    for(let i=0;i<16;i++){
      const x=-1.681+Math.floor(i/4)*.989+.141*(i%4);
      b.tube([[x,.12,.452],[x+.024,.126,.323],[x+.084,.119,.302]],.027,{q:5,c:i%4===0?ochre:ink,occ:0});
    }
    for(let j=0;j<3;j++){
      const x=.91+.17*j;
      b.tube([[x-.04,.119,-.18],[x,.12,-.019],[x+.066,.122,.032],[x+.093,.122,-.219]],.02,{q:6,c:ochre,occ:0});
    }
  });
  const brush=()=>mk('harvest.brush',b=>{
    b.tube([[0,1,0],[.02,4,0],[0,9.95,0]],t=>.87-.23*t,{q:10,k:K.wood,c:0xbf9254});
    b.tube([[0,.973,0],[0,1.18,0]],1,{q:10,c:0x743e21});
    for(let i=0;i<5;i++)b.tube([[.36*cos(i),0,sin(i)*.33],[.46*cos(i),1.01,.41*sin(i)]],.408,{q:6,c:ink,occ:0});
  });
  const inkLine=()=>mk('harvest.ink',b=>{
    b.tube([[0,0,0],[.026,.006,-.08],[.019,0,-.354]],t=>.032-.012*t,{q:7,c:ink,occ:0});
  });
  function palette(b,x,y,z){
    box(b,3.46,.17,.43,{at:[x,y,z],c:0xab6732});
    for(const sign of [-1,1]){
      const X=x+sign*1.41;
      b.lathe([[.159,0],[.172,.029],[.141,.064],[.124,.067],[.107,.018]],{at:[X,y+.074,z],q:17,c:0x734327,k:K.wood});
      b.sph(1,{s:[.12,.01,.115],q:14,at:[X,y+.114,z],c:sign>0?ochre:ink});
    }
    box(b,2.13,.014,.172,{at:[x,y+.081,z],c:0x5e351d});
    for(let i=0;i<2;i++){
      const Z=z+.083*i-.04;
      b.tube([[x-.989,y+.107,Z],[x+.939,y+.109,Z]],.037,{q:7,c:0xe0b373});
      b.tube([[x-.99,y+.107,Z],[x-.86,y+.107,Z]],.031,{q:7,c:i?ink:ochre});
    }
  }
  const desk=()=>mk('harvest.desk',b=>{
    for(const s of [-1,1]){
      for(const z of [-1,1])box(b,.244,4.31,.244,{at:[s*2.07,2.156,z*1.40],c:brown});
      box(b,.251,.21,3.19,{at:[s*2.071,1.356,0],c:tan});
    }
    for(let i=0;i<4;i++)box(b,4.85,.18,.864,{at:[0,4.369,i*.877-1.32],c:i%2?0xb8753a:0xc58348});
    palette(b,0,4.54,1.224);
    for(let i=0;i<2;i++){
      const x=(1.32+i*.32);
      b.tube([[x,4.631,-1.326],[x,4.624,.726]],.157,{c:0xecd699,q:13});
      b.tube([[x,4.631,-.533],[x,4.63,-.424]],.167,{c:0x955c2b,q:10});
    }
    b.lathe([[0,0],[.374,0],[.438,.17],[.362,.652],[.298,.674],[.261,.569],[0,.169]],{at:[-1.691,4.459,.276],k:K.clay,c:0x994627,q:20});
    for(let i=0;i<3;i++)b.tube([[-1.69,4.66,.27],[-1.752+.19*i,6.09+.22*i,.34-.12*i]],.042,{c:0xdda867,q:7});
  });
  const tilt=[-.338,-.062,.054];
  const titlePoint=(i,v)=>[-.12+(5-i)*.182/5,.013,.019-v*.0354];
  const tally={
    T:[.692,.947],hit:.288,n:6,look:[0,1.065,.511],w:1.72,close:[.006,1.12,.358],wc:.634,elc:.671,
    ca:.615,az:[.917,-1.069,1.252,-.715,1.425,-1.461,1.653,-1.634],bt:'기록',endv:0,gentle:true,
    snd:['scratch',{vol:.46,pitch:1.08}],say:['',''],
    pose(q,rig,c,t){
      const raised=kf(c,[[0,0],[.211,.856],[.65,1],[.994,0]]),
        drag=ease((c-1.24)/.34),down=ease((c-1.063)/.17)*(1-ease((c-1.587)/.244));
      legs(rig,.056,.109,.116,.043);
      tors(rig,.054+br(t),.068-.09*raised,.01,.423-.402*raised,.044-.1*raised);
      const l=[.163,1.028+.014*sin(1.43*t),.302];
      const idx=clamp(q.i-(1-ease(c/.24))*(q.i>0?1:0),0,q.n-1);
      const x=titlePoint(idx,drag)[0]-.022;
      const r=[x-.051-.098*raised,1.228-.046*down+.029*raised+.01*sin(t),.415-.035*drag+.018*raised];
      both(rig,l,r);
      q.drag=drag;q.down=down;
    },
    draw(q,c){
      const p=local(q,palmW(0),[-.172,.067,.075]);
      const w=(pt)=>local(q,p,pt,tilt);
      putW(board(),p,tilt);
      const n=Math.min(q.i,q.n);
      for(let i=0;i<n;i++)putW(inkLine(),w(titlePoint(i,0)),tilt,1,screen);
      if(q.drag>0&&!q.fin)putW(inkLine(),w(titlePoint(n,0)),tilt,[1,1,q.drag],screen);
      const hand=local(q,palmW(1),[.006,-.006,.019]),rest=local(q,hand,[.021,-.065,-.012]);
      const tip=l3(rest,w(titlePoint(n,q.drag||0)),q.down||0),v=sub(hand,tip),k=.215/Math.max(.001,hypot(...v));
      q.pen=[hypot(...v),palmW(0)[1]-p[1],q.down];
      seg(brush(),tip,add(tip,v.map(t=>k*t)),.0052);
      put(desk(),[.651,.001,.672],[0,.34,0],1);
      for(let j=0;j<10+n;j++){
        const row=Math.floor(j/6),i=j%6;
        put(M.sack(j%2),[(i-2.52)*.425+(row%2)*.151,.144+.232*Math.floor(row/2),1.302+.392*(row%2)],[0,j*1.37,0],.975);
      }
    },
    fx(){sfx('rustle',{vol:.13,pitch:1.6})}
  };
  // 1 heqat, rounded to 4.8 litres. This is a playable approximation
  // based on internal volume, not a surviving vessel of Joseph.
  const benchY=.814,stoolZ=.392,centre=[0,benchY,stoolZ],cupHeight=.148;
  const R=.106,H=.136,volume=PI*R*R*H*1000;
  const tub=()=>mk('measure.tub',b=>{
    const r=R*10,y=H*10+.12;
    b.lathe([[0,0],[r+.093,0],[r+.118,.052],[r+.119,y-.036],[r+.096,y],
      [r+.023,y],[r,y-.03],[r,.12],[0,.12]],{k:K.wood,q:48,c:0xc1884a});
    // Each stave has its own slight contrast. Fibre bindings sit just
    // below the lip and above the foot, clear of the striking edge.
    for(let i=0;i<22;i++){
      const a=i*PI/11,x=(r+.124)*cos(a),z=(r+.124)*sin(a);
      b.tube([[x,.08,z],[x,y-.038,z]],.011,{c:0x85532a,q:5,occ:0});
    }
    for(const h of [.183,1.182]){
      for(let j=0;j<3;j++)b.lathe([[1.176,h],[1.224,h+.016],[1.226,h+.044],[1.176,h+.055]],{k:K.wood,q:42,c:j===1?0xdfb77a:0x81502e,at:[0,j*.054,0]});
    }
    for(const s of [-1,1]){
      box(b,.103,.28,.582,{c:0x945422,at:[s*1.21,.739,0]});
      for(const t of [-1,1])b.tube([[1.232*s,.766,.226*t],[1.471*s,.766,.226*t]],.058,{c:tan,q:9});
      b.tube([[1.468*s,.766,-.338],[1.468*s,.766,.338]],.093,{q:13,c:brown,k:K.wood});
    }
    for(let i=0;i<3;i++)box(b,.056,.265,.038,{c:i===0?ink:ochre,at:[i*.115-.115,.761,1.181]});
  });
  const fillTop=()=>mk('measure.grain',b=>{
    b.lathe([[0,-.152],[1.033,-.151],[1.043,-.02],[1.039,0],[0,0]],{q:36,c:0xe6a13f});
    for(let i=0;i<246;i++){
      const a=2.4*i,d=1.014*Math.sqrt((i+.5)/246);
      grain(b,d*cos(a),hr(i+194,.006,.023),d*sin(a),i,1.19);
    }
  });
  const over=()=>mk('measure.extra',b=>{
    b.sph(1,{s:[.961,.231,.944],at:[0,-.004,0],q:20,c:0xe7ab4d,n:.043});
    for(let i=0;i<127;i++){
      const a=i*2.39,d=.94*Math.sqrt((i+.5)/127);
      grain(b,d*cos(a),.23*Math.sqrt(1-d*d),d*sin(a),i,1.14);
    }
  });
  const dipper=()=>mk('measure.bowl',b=>{
    b.lathe([[0,0],[.56,0],[.97,.348],[1.402,.903],[1.475,1.176],[1.56,1.285],[1.493,1.36],[1.338,1.192],[.913,.524],[.437,.19],[0,.19]],{k:K.clay,q:38,c:0xaa603f});
    for(const h of [0,.109])b.lathe([[1.355,.957],[1.439,.97],[1.446,1.024],[1.362,1.03]],{s:[1+h*.42,1,1+h*.42],at:[0,h,0],c:h?0x66301b:0xefd19a,q:39});
    b.tube([[-1.21,1.109,0],[-1.663,1.102,0],[-1.74,.776,0],[-1.32,.659,0],[-1.14,.65,0]],.111,{k:K.clay,q:13,c:0xa85535});
  });
  const rule=()=>mk('measure.level',b=>{
    box(b,4.52,.204,.315,{c:0xb27538});
    for(const s of [-1,1])for(let i=0;i<3;i++)box(b,.037,.214,.324,{at:[s*(1.859+i*.097),0,0],c:i===1?ochre:0x6c4024});
  });
  const bag=()=>mk('measure.open',b=>{
    b.lathe([[0,0],[1.513,.068],[1.989,1.2],[1.752,3.506],[1.439,4.052],[1.61,4.299],[1.602,4.473],[1.432,4.51],[1.348,4.247],[1.317,4.046],[1.574,3.541],[1.572,2.25],[0,1.5]],
      {q:30,c:0xcead77,k:K.cloth,n:.058,w:.037});
    for(let i=0;i<2;i++)b.lathe([[1.775,3.102],[1.902,3.128],[1.899,3.24],[1.762,3.245]],{q:32,c:i?0xa3582d:0x7d502e,at:[0,-.178*i,0],w:.032});
  });
  const figs=()=>mk('measure.dates',b=>{
    b.lathe([[0,0],[.426,0],[.793,.311],[.831,.49],[.75,.54],[.62,.285],[0,.16]],{q:24,k:K.clay,c:0xc17645});
    for(let i=0;i<15;i++){
      const x=.51*cos(i*2.413)*Math.sqrt(i/15),z=.5*sin(i*2.413)*Math.sqrt(i/15),y=.649-.26*i/15;
      b.sph(1,{at:[x,y,z],s:[.122,.128,.229],r:[.55,i*1.863,.441],n:.074,q:10,
        c:[0x803719,0x973c19,0x612619,0xaa5222][i%4]});
      b.sph(.057,{at:[x,y+.108,z],c:0xc79550,q:6});
    }
  });
  const bench=()=>mk('measure.bench',b=>{
    for(const s of [-1,1]){
      for(const z of [-1,1])box(b,.44,8.01,.446,{at:[4.34*s,3.982,z*1.972],c:brown});
      box(b,.331,.566,4.536,{at:[s*4.332,2.34,0],c:tan});
      box(b,9.185,.476,.396,{at:[0,7.683,s*1.829],c:0x86512a});
    }
    for(let i=0;i<6;i++)box(b,9.946,.24,.781,{at:[0,8.02,(i-2.5)*.792],c:i%2?0xb97c43:0xb67a3d});
    for(const h of [-1,1]){
      for(let j=0;j<10;j++)b.tube([[h*4.227,8.14,j*.398-1.832],[h*4.516,8.15,j*.398-1.83]],.025,{c:0xe0aa61,q:6});
    }
    // A solid stand under the open linen sack.
    box(b,4.61,3.356,4.67,{c:0xad6c36,at:[0,1.673,5.452]});
    for(const z of [3.215,7.657])box(b,4.648,.297,.226,{c:brown,at:[0,2.846,z]});
    box(b,4.843,.22,4.845,{c:tan,at:[0,3.384,5.452]});
  });
  // The handoff between the three movements is one continuous pose.
  const restR=[-.253,1.045,.269],startL=[.2,.954,.302],gripL=[.159,.899,stoolZ];
  const dish=[-.314,benchY+.005,.428],ruleRest=[.04,benchY+.013,.201],bagPos=[0,.35,.937];
  const heqat={
    T:[1.026,1.39],hit:.265,n:3,look:[0,1.012,.373],w:1.468,close:[0,.958,.437],wc:.892,ely:.31,
    elc:.521,ca:.866,az:[.746,-.772,1.099,-1.091,1.288,-1.298],gentle:true,endv:0,
    focus(q,base){
      if(q.fin)return base;
      const lean=q.i===2 ? ease(q.c/.931)*(1-ease((q.c-1.592)/.394)) : 0;
      return [base[0],base[1]+.05*lean,base[2]+.317*lean];
    },
    steps:['채우기','고르기','붓기'],bt:'채우기',say:['',''],litres:volume,anchor:true,
    pose(q,rig,c,t){
      const i=q.i;
      let L=startL,R=restR,tilt=0,angle=0,bend=0,turn=0;
      if(!i){
        const open=ease(c/.46),lean=ease((c-.413)/.36)*(1-ease((c-1.65)/.332));
        L=l3(startL,gripL,open*(1-ease((c-1.728)/.272)));
        angle=kf(c,[[0,0],[1,.085],[1.219,.51],[1.567,1.562],[1.608,1.63],[1.842,0]]);
        R=kf(c,[[0,restR],[.4,[-.443,.931,.426]],[.53,[-.446,.923,.426]],[.837,[-.29,1.224,.406]],
          [1,[-.251,1.22,.431]],[1.35,[-.167,1.294,.415]],[1.588,[-.134,1.314,.412]],
          [1.727,[-.301,1.169,.398]],[1.86,[-.443,.933,.426]],[2,restR]]);
        turn=-.102+.154*lean;
        bend=.108*(1-lean)*sin(PI*c*.5);
      }else if(i===1){
        L=l3(startL,gripL,ease(c/.723)*(1-ease((c-1.7)/.3)));
        R=kf(c,[[0,restR],[.313,[-.136,.865,.224]],[.429,[-.131,.864,.227]],[.697,[-.19,1.046,.413]],
          [1,[-.185,1.015,.54]],[1.134,[-.182,.986,.521]],[1.607,[-.15,.981,.262]],[1.747,[-.126,.961,.237]],
          [1.876,[-.129,.864,.218]],[2,restR]]);
        bend=.066+.133*ease((c-.613)/.318)*(1-ease((c-1.68)/.32));
      }else if(i===2){
        tilt=kf(c,[[0,0],[.857,.012],[1,.259],[1.146,.592],[1.497,1.819],[1.568,1.984],[1.892,0],[2,0]]);
        const o=kf(c,[[0,[0,1.03,.291]],[.302,[0,.899,stoolZ]],[.378,[0,.899,stoolZ]],[.687,[0,1.182,.407]],
          [1,[0,1.206,.56]],[1.24,[0,1.174,.628]],[1.522,[0,1.166,.694]],[1.66,[0,1.137,.58]],[1.882,[0,.896,stoolZ]],[2,[0,1.028,.291]]]);
        const w=ease(c/.264)*(1-ease((c-1.888)/.112));
        L=l3(startL,add(o,[.161,0,0]),w);R=l3(restR,add(o,[-.161,0,0]),w);
        bend=ease((c-.346)/.582)*(1-ease((c-1.633)/.325))*.367;
      }
      legs(rig,.072,.098,.156,.039+bend*.42);
      tors(rig,.068+br(t)+bend*.61,turn,.017*sin(t*1.2),.352-bend*.28,-.016-.016*cos(t));
      both(rig,L,R);
      q.level=i===1?ease((c-1.122)/.492):i>1?1:0;
      q.scoopAngle=angle;q.cupAngle=tilt;
    },
    fx(q){
      sfx(q.i===1?'scratch':'rustle',{pitch:q.i===1?.931:1.02,vol:.439});
    }
  };
  const drips=()=>mk('measure.stream',b=>{
    for(let i=0;i<11;i++){
      const a=i*2.393,d=.078*Math.sqrt(i);
      grain(b,d*cos(a),.081*(i%3-1),d*sin(a),i,1.41);
    }
  });
  function stream(q,from,to,rate,wide=1){
    if(rate<=.01)return;
    const s=ease(rate),fall=Math.sqrt(2*Math.max(.01,from[1]-to[1])/9.81);
    for(let k=0;k<11;k++){
      const u=((q.T/fall)+k/11)%1;
      const p=l3(from,to,u);
      p[1]=lerp(from[1],to[1],u*u);
      putW(drips(),p,[k*.017,q.T*9+k*.72,0],s*wide*(.66+.41*u),flying);
    }
  }
  function placeFurniture(q,active){
    const w=p=>local(q,q.o,p);
    putW(bench(),w([0,0,stoolZ]),0,1);
    putW(bag(),w(bagPos),0,1,screen);
    putW(figs(),w([.359,benchY+.006,.356]),0,1,screen);
    // Other implements stand on their own little desk at the seated scribe.
    if(!active){
      putW(tub(),w(centre),0);
      putW(dipper(),w(dish),0,1,screen);
      putW(rule(),w(ruleRest),0,1,screen);
      putW(fillTop(),w(add(dish,[0,.119,0])),0,1.245,screen);
      putW(fillTop(),w(add(bagPos,[0,.349,0])),0,1.29,screen);
    }
  }
  const air=(c,a,b,fade)=>ease((c-a)/fade)*(1-ease((c-b)/fade));
  heqat.draw=function(q,c){
    placeFurniture(q,true);
    const i=q.i,at=p=>local(q,q.o,p);
    const ladle=air(c,.388,1.849,.116)*(i===0?1:0);
    const lift=air(c,.299,1.817,.121)*(i===2?1:0);
    const tilt=q.cupAngle||0,angle=q.scoopAngle||0;
    const R=[tilt,0,0],T=[0,0,-angle],turn=(p,v,r)=>local(q,p,v,r);
    const palm=palmW(1),p=l3(at(dish),turn(palm,[.179,-.091,0],T),ladle);
    const moved=l3(at(centre),turn(mid(),[0,-.076,0],R),lift);
    putW(dipper(),p,T,1,screen);putW(tub(),moved,R,1);
    const source=i===0?1-ease((c-1.163)/.434):0;
    const grainIn=(i===0?ease((c-1.23)/.429):i===1?1:i===2?1-ease((c-1.187)/.425):0);
    const excess=grainIn*(1-(q.level||0));
    const bagFull=i<2?0:i===2?ease((c-1.225)/.422):1;
    q.fill=grainIn;
    if(source>.01){
      const drawAt=turn(p,[0,.017+.102*source,0],T);
      const sc=.425+.867*source;
      putW(fillTop(),drawAt,T,[sc,source,sc],screen);
      putW(over(),drawAt,T,[sc,source,sc],screen);
    }
    const grainY=.012+grainIn*H;
    const top=turn(moved,[0,grainY,0],R);
    if(grainIn>.01){
      putW(fillTop(),top,R,[1,Math.min(1,grainIn*4),1],screen);
      if(excess>.01)putW(over(),top,R,[1,excess,1],screen);
    }
    if(i===0){
      const a=air(c,1.142,1.523,.104);
      stream(q,turn(p,[.14,.128,0],T),top,a);
    }
    const held=i===1?air(c,.304,1.852,.137):0;
    const board=l3(at(ruleRest),turn(palm,[.171,-.021,.004]),held);
    if(i===1 && c>1.045 && c<1.648){
      const t=ease((c-1.045)/.124)*(1-ease((c-1.542)/.106));
      board[1]=lerp(board[1],q.o[1]+benchY+cupHeight+.01,t);
    }
    putW(rule(),board,0,1,screen);
    if(i===1 && q.level>0 && c<1.889){
      const t=(c-1.102)*1.39;
      for(let j=0;j<11;j++){
        const u=t-j*.061;
        if(u<0||u>.285)continue;
        const y=Math.max(.009,.154+u*.29-4.905*u*u);
        putW(seeds(false,j%3),at([-.083+.161*hs(j+3),benchY+y,.311-u*.316]),[u*3,j,u],.743*ease((.285-u)*16),flying);
      }
    }
    const bagSurface=at(add(bagPos,[0,.349+.057*bagFull,0]));
    putW(fillTop(),bagSurface,0,1.296,screen);
    if(i===2){
      stream(q,turn(moved,[0,cupHeight,.105],R),bagSurface,air(c,1.111,1.505,.127),1.32);
    }
  };
  function station(q,show){
    if(show)placeFurniture(q,false);
    const w=p=>local(q,q.o,p);
    putW(desk(),w([-1.676,0,.183]),[0,-.584,0],1,screen);
    putW(board(),w([-1.676,.46,.159]),[0,-.584,0],.756,screen);
    for(let j=0;j<3;j++)putW(M.sack(j%2),w([.63+.309*(j%2),.151+.252*(j>>1),.574-.24*(j%2)]),[0,.23+j,0],1,screen);
  }
  // Keep the register on the clerk's knees. At the start of a
  // conversation the rush stops mid-mark; the nib lifts before the
  // clerk looks up. Keep that exact mark when the exchange is over.
  function clerk(n,dt){
    const st=n.st,k=st.register||(st.register={clock:0,rest:0});
    const pause=st.talk||st.listen||n.talking||n.exchange;
    k.rest=lerp(k.rest,pause?1:0,-Math.expm1(-dt*(pause?9:6)));
    if(!pause && k.rest<.056)k.clock+=dt;
    st.act='registerGrain';
    if(!pause && k.rest<.3 && n.rig.gz)n.rig.gz.on=false;
  }
  const clerkTilt=[-.26,.056,-.029];
  function register(rig,p,t,st){
    const k=st.register;
    if(!k)return;
    const clock=k.clock%6.57,check=ease((clock-4.68)/.56)*(1-ease((clock-5.789)/.711));
    const up=1-(1-check)*(1-k.rest);
    const phase=Math.min(clock/.756,6),c=phase%1,i=Math.floor(phase);
    const j=i+ease((c-.739)/.26)-(i>=6?6*ease((clock-4.73)/1.58):0);
    const x=.073-.034*j,v=ease((c-.225)/.461),touch=ease(c/.22)*(1-ease((c-.679)/.205))*(1-up);
    const h=.768+.007*sin(t*1.32);
    k.stroke=[x,.013,.021-.037*v];
    k.touch=touch;
    rig.set(G.HBI.chest,.193-.157*up+br(t),.035-.042*up,.013);
    rig.set(G.HBI.head,.479-.528*up+.019*sin(6.46*k.clock),x*.52+.123*check,.036*up);
    both(rig,[.199,h-.053,.314],[x-.056-.042*up,h+.143-.045*touch+.025*up,.384-.032*v*touch+.033*up]);
  }
  register.up=true;
  G.Motion.POSES.registerGrain=register;
  function clerkProps(q,n){
    const k=n.st.register;
    if(!k?.stroke)return;
    const palm=b=>G.Savor._.mW(n.rig.world[b],PALM);
    const p=local(q,palm(G.HBI.handL),[-.184,.054,.053]);
    const hand=local(q,palm(G.HBI.handR),[.005,-.005,.011]);
    const tip=l3(local(q,hand,[.023,-.074,-.013]),local(q,p,k.stroke,clerkTilt),k.touch);
    const shaft=sub(hand,tip),len=.204/Math.max(.001,hypot(...shaft));
    putW(board(),p,clerkTilt);
    seg(brush(),tip,add(tip,shaft.map(v=>v*len)),.005);
  }
  return {winnow,brick,tally,heqat,station,clerk,clerkProps};
};
})(window.G);
