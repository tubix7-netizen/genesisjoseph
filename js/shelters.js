/* The two abandoned buildings above the old well. These addresses have no
   households, no shop menu and no separate stage. */
'use strict';
(function(G){
const H=G.Homes,game=G.Game,T=G.Shelters={},pi=Math.PI;
const sites={
  oliveRuin:{name:'옛 기름 창고',x:-1.84,z:1.57,give:'oil',n:1,label:'남은 기름병 챙기기'},
  woolRuin:{name:'무너진 목자 오두막',x:1.81,z:1.67,give:'thread',n:2,label:'실타래 줍기'}
};
T.register=r=>{
  const id=r.retreat;
  const v={id,n:sites[id].name,x:r.x,z:r.z,r:5,homes:[[r.x,r.z,0]],folk:[],open:true,retreat:true};
  H.retreats.push(v);
  const k=H.houseKey(v,0);
  H.setDoor(k,{k,x:r.dx,z:r.dz,a:r.a,y:r.floor,fx:r.dx+1.04*r.s,fz:r.dz+1.04*r.c});
};
T.furniture=(id,item)=>{
  const q=sites[id];
  item(q.x,q.z,1.32,1.06,.64);
  if(id==='oliveRuin')item(2.42,1.82,1.27,1.56,1.14);
  else item(-2.75,1.45,.86,2.27,.54);
};
T.actions=(h,s,add)=>{
  const id=h.v,q=sites[id];
  if(!q||s.flags.retreats?.[id])return;
  add(q.x,q.z,2.08,{label:q.label,key:'roadCache',anim:'pick',approach:.826,dur:.94,
    fn:()=>{
      if(game.S()!==s||s.flags.inHouse!==h||s.flags.retreats?.[id])return;
      const [x,z]=H.point(h,q.x,q.z);
      if(Math.hypot(game.P.x-x,game.P.z-z)>1.8)return;
      (s.flags.retreats||(s.flags.retreats={}))[id]=1;
      game.give(q.give,q.n);
      game.sfx('rustle',{vol:.41});game.save(true);
    }});
};
T.roof=(g,m,o)=>{
  // A broken strip of the roof, with two surviving beams across it.
  const hw=o.w*.5+.15,hd=o.d*.5+.15;
  const slab=(a,b,c,d)=>g.box(b-a,.25,d-c,{m,at:[(a+b)/2,o.h+.1,(c+d)/2],
    c:G.mixHex(o.c,0x6a5040,.3),j:.031});
  slab(-hw,-1.67,-hd,hd);slab(-.67,hw,-hd,hd);
  slab(-1.67,-.67,-hd,-.87);slab(-1.67,-.67,.265,hd);
  for(const z of [-.78,.154])g.box(1.32,.101,.095,{m,at:[-1.2,o.h,z],c:umber});
  for(let j=0;j<7;j++){
    g.box(.29,.142,.147,{m,at:[j%2?-1.685:-.639,o.h+.047,-.737+.134*j],ry:.12*j,c:0x92735a});
  }
};
T.facade=(g,m,r)=>{
  const broken=r.retreat==='woolRuin';
  const rand=G.rng(broken?416:914);
  for(let side of [-1,1]){
    for(let i=0;i<7;i++){
      const a=rand(),z=rand();
      const u=side*(1.39+a*(r.hw-1.32)), v=r.hd+.22+z*.64;
      g.sph(.125+.13*rand(),7,5,{m,at:[u,(r.ground ? r.ground(u,v) : 0)+.04,v], // fallen stones lie on the slope, not level with the sill
        s:[1,.55,1.1],ry:z,j:.15,c:i%3?0xad9475:0x977956});
    }
  }
  if(broken){
    for(const s of [-1,1])for(let i=0;i<13;i++){
      const y=.098+.15*i;
      const x=s*(r.hw-.275-.076*Math.sin(i*.84));
      g.box(.44+.19*rand(),.137,.046,{m,at:[x,y,r.hd+.009],
        c:i%2?0x957456:0x806452,j:.074});
    }
    for(let i=0;i<9;i++){
      if(i>2&&i<6)continue;
      g.box(.47,.182,.236,{m,at:[(i-4)*.476,r.h+.302,-r.hd+.015],
        c:0xad8966,j:.076,rz:rand()*.105});
    }
    for(let i=0;i<3;i++)
      g.box(.19,1.51-.2*i,.177,{m,at:[r.hw-.27-.19*i,.548+(r.ground ? Math.min(0,r.ground(r.hw-.27-.19*i,r.hd+.348)) : 0),r.hd+.348],rx:-.25,rz:.16*rand(),c:0x735135});
  }else{
    for(let i=0;i<15;i++){
      const a=rand(),b=rand();
      g.sph(.062,5,4,{m,at:[-r.hw+.038+1.28*a,r.h+.228-b*b*(1.28-a),r.hd+.184],
        rz:b-.64,ry:a,s:[.66,1.61,.51],c:i%2?0x666d35:0x75823e});
    }
  }
};
const umber=0x68442e,cedar=0x946540,gold=0xc99d61,straw=0xd7b678,teal=0x437a70;
function crock(g,x,y,z,s,c){
  g.cyl(.247*s,.23*s,.006,16,{at:[x,y+.004,z],c:0x80543a});
  g.lathe([[.162,0],[.22,.05],[.344,.31],[.355,.5],[.266,.729],[.14,.81],[.133,.92],[.158,.944],[.142,.985],[.108,.985],[.097,.84]],
    16,{at:[x,y,z],s:[s,s,s],c,j:.024});
  for(const [v,r,h,t] of [[.596,.321,.054,umber],[.65,.301,.03,straw],[.901,.14,.035,umber]]){
    g.cyl((r-.006)*s,(r+.012)*s,h*s,16,{at:[x,y+v*s,z],c:t});
  }
  g.cyl(.109*s,.12*s,.025*s,12,{at:[x,y+.862*s,z],c:0x35241c});
}
function room(g,id,gone){
  const rand=G.rng(id==='oliveRuin'?71:82),q=sites[id],oil=id==='oliveRuin';
  const wood=(x,y,z,w,h,d,c=cedar,rz=0)=>g.box(w,h,d,{at:[x,y,z],c,j:.031,rz});
  // A worn rush mat, dyed borders and the remaining fringe.
  for(let i=0;i<14;i++)wood(0,-.053,(i-6.5)*.448,7.38,.101,.452,i%3?0xac805a:0xb48761);
  for(let i=0;i<48;i++){
    const band=i<4||i>43;
    wood(0,.009,-1.721+i*.071,2.38+rand()*.042,.018,.073,band?(i%2?umber:straw):i%4?oil?0xa04c36:teal:oil?0xb05036:0x527f6e);
    if(i%2===0)for(const z of [-1.798,1.686])wood(-1.09+i*.047,.01,z,.016,.016,.13+rand()*.095,straw);
  }
  for(const x of [-1.045,1.045])wood(x,.023,-.05,.044,.009,2.84,gold);
  for(let i=-3;i<=3;i++)for(let j=-1;j<=1;j++)for(let k=0;k<7;k++){
    const u=.048*k-.144;
    wood(.58*j,.025,.388*i+u,.044+.248*(1-Math.abs(u/.152)),.012,.049,(i+j)%2?straw:umber);
  }
  // The old shelf and storage, never in the path of the door.
  wood(.128,1.43,2.778,3.6,.09,.458);
  for(const x of [-1.228,1.49])wood(x,1.275,2.824,.135,.295,.156,umber);
  if(oil){
    for(let j=0;j<3;j++)crock(g,-1.19+j*.45,1.481,2.756,.34+rand()*.289,j%2?0x894331:0xcd9563);
    for(let i=0;i<4;i++){
      g.lathe([[.037,0],[.151,.035],[.199,.114],[.192,.132]],11,
        {at:[1.23,1.477+.051*i,2.748],c:i%2?0xc9723e:0xf1b264});
    }
    wood(.28,1.55,2.713,.491,.158,.354,umber);
    for(const u of [.136,.417])wood(u,1.554,2.706,.042,.184,.372,gold);
  }else{
    for(let i=0;i<4;i++){
      const x=.83+.062*Math.cos(i),y=1.53+.101*i;
      wood(x,y,2.736,1.153,.101,.466,[umber,teal,straw,0x914036][i]);
      for(const d of [-1,1])wood(x+.435*d,y,2.729,.066,.11,.47,gold);
    }
    crock(g,-.328,1.48,2.719,.552,0xae8664);
    // Part of an unfinished woven panel is still tied to the shelf.
    for(let i=0;i<18;i++){
      const x=-1.549+.048*i,z=2.482+.046*Math.sin(i*.62);
      const y=.483+.054*Math.cos(i*.565);
      g.surf((u,v)=>[x+u*.051,y+v*(1.517-y),z+.045*Math.sin(v*4+.41*u+.41*i)],
        2,17,{ds:true,j:.023,fibre:(x,y)=>[6,x,y],
          cuv:(u,v)=>[straw,teal,umber,gold,teal,teal,0x28605f,teal,teal,teal,
            teal,teal,teal,teal,gold,umber,teal,straw][Math.round(v*17)]});
      wood(x,y-.051,z,.023,.169,.02,straw);
    }
  }
  if(oil){
    for(const [x,z,s] of [[2.67,2.41,1.276],[2.03,1.73,1.046],[2.95,1.29,.851]])
      crock(g,x,0,z,s,0xa95b35);
    g.cyl(.477,.525,.144,16,{at:[2.63,.087,-1.34],c:0x897053});
    g.cyl(.246,.286,.274,14,{at:[2.65,.324,-1.339],c:0x74614b});
    wood(2.52,.458,-1.34,1.25,.084,.102);
    for(let i=0;i<23;i++)g.sph(.052,7,5,{at:[2.35+rand()*.522,.049,-.29+rand()*.438],s:[1,.83,1.23],ry:rand()*pi,c:i%3?0x59672d:0x412840});
  }else{
    for(let j=0;j<12;j++)wood(-2.784,.15,.329+.198*j,1.117,.212,.17,cedar);
    wood(-2.782,.283,1.41,1.21,.091,2.48,straw);
    g.cyl(.2,.2,1.06,14,{at:[-2.764,.45,2.429],rz:pi/2,c:teal});
    for(let j=0;j<11;j++)wood(-2.782,.338,.52+j*.063,1.18,.042,.06,j%4===0?straw:0xa45037);
    for(let i=0;i<3;i++)wood(3.041-.122*i,.817,-.86,.092,2.18,.109,umber,-.28+.079*i);
    crock(g,2.69,0,-1.276,.746,0xb26b41);
  }
  for(let j=0;j<(oil?33:56);j++){
    const s=j%2?1:-1;
    g.sph(.047+.124*rand(),6,4,{at:[s*(2.457+rand()*.894),.04,-2.47+rand()*5.15],
      s:[1,.53,1.3],ry:rand()*pi,j:.24,c:j%3?0x8d6a49:0x99684a});
  }
  // Crossbeams, loose rushes and uneven stones around the wall foot.
  for(const x of [-2.82,.13,2.78])wood(x,oil?2.325:2.201,0,.17,.14,6.27,umber);
  for(let j=0;j<13;j++)wood(-3.289+j*.55,.084,2.991,.54,.181+rand()*.069,.18,0x88644b);
  for(let i=0;i<55;i++){
    const x=(i%2?-1:1)*(1.292+rand()*1.75),z=rand()*5.7-2.811;
    g.box(.019,.011,.23+.25*rand(),{at:[x,.011,z],ry:rand()*pi,c:i%3?straw:gold});
  }
  if(!oil){
    for(let j=0;j<8;j++){
      const x=2.4+rand()*.57;
      g.box(.47,.248,.297,{at:[x,.107+(j<4?0:.154),.31+rand()*.66],
        ry:rand()*pi,rz:rand()*.52,c:0x9e775e,j:.093});
    }
  }
  // An unlatched reed box remains visibly empty on later visits.
  const {x,z}=q;
  wood(x,.081,z,1.199,.143,.959,umber);
  for(const s of [-1,1]){
    for(let i=0;i<7;i++){
      const y=.152+.048*i,c=i%3===1?0xa66d34:gold;
      wood(x,y,z+s*.441,1.21,.048,.072,c);
      wood(x+s*.559,y,z,.078,.052,.92,c);
    }
    for(const d of [-1,1])wood(x+s*.493,.298,z+d*.449,.051,.455,.12,0x8d5330);
  }
  if(gone)return;
  if(oil){
    crock(g,x,.141,z,.723,0xc7864a);
    g.cyl(.075,.085,.085,9,{at:[x,.846,z],c:0xc9a979});
  }else for(const d of [-1,1]){
    const X=x+d*.251,Y=.578;
    const colors=d===1?[0xcfb08b,0xecd7a7,0xd7c296]:[0xb68253,0xc89664,0xe3b87d];
    g.sph(.221,17,12,{at:[X,Y,z],s:[1,1,1.34],c:colors[0]});
    // Two directions of spun thread cross on each ball.
    for(let k=0;k<2;k++)for(let j=0;j<10;j++){
      const a=(k?-.58:.651)+.133*d;
      g.surf((u,v)=>{
        const lat=(j-4.5)*.208+.163*(v-.5),r=(.225+k*.003)*Math.cos(lat);
        const b=u*2*pi,i=r*Math.cos(b),l=.224*Math.sin(lat);
        return [X+i*Math.cos(a)-l*Math.sin(a),Y+i*Math.sin(a)+l*Math.cos(a),z+1.34*r*Math.sin(b)];
      },20,2,{c:colors[(j+k)%3],ds:true,raw:true});
    }
    g.cyl(.237,.236,.058,22,{at:[X,Y,z],rx:pi/2,ry:-d*.29,c:d===1?teal:0x963b25});
  }
}
T.draw=(list,h,m)=>{
  if(!sites[h.v])return;
  const found=!!game.S().flags.retreats?.[h.v];
  list.push({mesh:H.mk(h.v+(found?'Empty':'Full'),g=>room(g,h.v,found)),m});
};
const episode=G.EP.joseph,old=episode.flats;
episode.flats=function(list,s,g,t){
  old?.apply(this,arguments);
  const h=s.flags?.inHouse;
  if(h?.t!=='ruin'||!H.doors.matrix(h))return;
  const oil=h.v==='oliveRuin',y=H.doors.floor(h);
  const [x,z]=H.point(h,oil?2.445:2.124,oil?-2.9:.536);
  const [a,b]=H.point(h,oil?1.12:1.202,oil?.195:1.252);
  const k=Math.max(0,Math.sin((s.time-6)*pi/12));
  G.Haze.draw(list,'hut',[x,y+(oil?1.838:2.223),z],[a,y+.046,b],
    oil?.693:1.09,k>.08?G.Haze.warm:G.Haze.cool,.111+.493*k,t,
    {noSource:oil,yaw:h.f,length:2.083});
};
})(window.G);
