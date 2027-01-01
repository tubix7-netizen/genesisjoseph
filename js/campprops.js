/* 약속의 길 · 장막의 나무와 짚
   Shared geometry for chapter scenes, camp upgrades, and gatherable nodes. */
'use strict';
((G)=>{
const A=G.Botany,C=G.CampProps={}, {m4,m4trs,m4mul,mixHex,rng}=G;
const {PI,sin,cos,abs,sqrt,pow,hypot}=Math,TAU=PI*2;
function local(M,x=0,y=0,z=0,ry=0,rx=0,rz=0,k=1){
  const m=m4trs(m4(),x,y,z,ry,rx,rz,k,k,k);
  return M?m4mul(m4(),M,m):m;
}
const bark=(x,y,z)=>[5,x+.817*z,y];
const fibre=(x,y,z)=>[6,z+.662*y,x];
const textile=(x,y,z)=>[7,x,z];
const groove=(x,y,z)=>[5,z+.76*y,x];
function ring(g,M,at,r,w,c,rot=0,parts=22){
  g.surf((u,v)=>{
    const a=TAU*u,b=TAU*v,h=r+w*cos(b);
    return [h*cos(a),w*sin(b),h*sin(a)];
  },parts,4,{m:M,at,c,rx:rot,j:.01,raw:true});
}
// Local xz coordinates make the end grain turn with either cut face.
C.log=(g,M,at,r,length,opt={})=>{
  const {ry=0,rx=0,rz=0,c=0x69472a,light=0xd1a46c,half=false,base=1.066,
         sides=r>.16?27:r>.08?15:10,planes=r>.16?5:2,seat=false,rough=.053}=opt;
  const m=local(M,...at,ry,rx,rz),h=length*.5;
  const sweep=half?PI:TAU,nu=half?Math.ceil(sides*.5):sides;
  g.surf((u,v)=>{
    const a=sweep*u,pitch=1+(1-v)*(base-1);
    const rr=r*pitch*(1+rough*sin(v*PI)*(sin(5*a+v*3.83)+.496*sin(a*9-v*4)+.264*cos(11*a+v)));
    return [rr*cos(a),length*(v-.5),rr*sin(a)];
  },nu,planes,{m,raw:true,j:0,fibre:bark,cuv:(u,v)=>mixHex(c,0x34251c,.145+.129*sin(u*TAU*6.2+v*1.1))});
  for(const d of [-1,1]){
    if(d<0&&seat)continue;
    const w=r*(d<0?base:1);
    // One bevel, one fan. No overlapping faces or hairline z-fighting.
    const v=w*.892,lip=d*(h+Math.min(.004,r*.061));
    g.surf((u,t)=>{
      const k=v+(w-v)*t,y=lip+(d*h-lip)*t;
      return [k*cos(u*sweep),y,k*sin(u*sweep)];
    },nu,1,{m,c,flip:d>0,j:.006,raw:true});
    const p=[],n=[];
    for(let i=0;i<nu;i++){
      const a=sweep*(i+(d>0?1:0))/nu,b=sweep*(i+(d>0?0:1))/nu;
      p.push(0,lip,0,v*cos(a),lip,v*sin(a),v*cos(b),lip,v*sin(b));
      n.push(0,d,0,0,d,0,0,d,0);
    }
    g._emit(p,n,{m,c:light,fibre:(x,y,z)=>[4,x/w,z/w],j:.003});
  }
  if(half)g.box(r*(base+1),length,.006,{m,c:light,j:.015,fibre:bark});
};
C.block=(g,M,r=.30,h=.5,root=false)=>{
  C.log(g,M,[0,h*.5,0],r,h,{base:root?1.266:1.104,seat:true,c:root?0x8a6a48:0x64432b});
  if(root){
    A.roots(g,M,r,0x78583c,3.72,false);
    const a=local(M,r*1.045,h*.602,.041,-.269,0,-.776);
    C.log(g,a,[0,0,0],r*.155,r*.832,{base:1.654,c:0x866142,light:0xba8f56,seat:true});
    g.sph(.088,10,7,{m:M,at:[r*1.069,h*.54,.031],c:0x80613c,b:-1,s:[1.126,1.188,.937],j:.027});
  }
};
C.bench=(g,M)=>{
  C.log(g,M,[0,.221,0],.205,1.7,{rz:PI/2,base:1.029,c:0x5e4129});
  for(const s of [-1,1])
    C.log(g,M,[s*.553,.051,0],.061,.474,{rx:PI/2,c:0x493322});
  g.box(1.61,.052,.304,{m:M,at:[0,.415,0],fibre:groove,c:0x9a7246,j:.009});
  for(const s of [-1,1])for(const k of [-1,1])
    g.cyl(.012,.012,.005,8,{m:M,at:[s*.64,.44,k*.083],c:0x654126});
};
C.seat=(g,M)=>{
  C.block(g,M,.213,.365); // the seated pose rests on a .46 m seat
  const stripes=[0x873829,0xbd8b49,0xe1c296,0x425874,0xd9bd91,0xbc8835,0x903f2e];
  g.sph(.25,23,12,{m:M,at:[0,.402,0],s:[1,.242,.948],fibre:textile,
    c:(x,y,z)=>stripes[Math.floor((x+.3)*17.4)%7],j:.007});
  ring(g,M,[0,.398,0],.238,.01,0x743b2e);
};
C.woodpile=(g,M,r=rng(925),hatchet=true)=>{
  for(let k=0;k<3;k++)for(let i=0;i<(k===2?2:3);i++){
    const l=.619+r()*.118,c=k===2?0x6a4328:i%2?0x886343:0x745135;
    const x=(i-(k===2?.54:1))*.134,y=.06+k*.112;
    C.log(g,M,k%2?[x,y,.012]:[.002,y,x],.056,l,{ry:(r()-.5)*.14,rx:k%2?PI/2:0,rz:k%2?0:PI/2,c});
  }
  if(!hatchet)return;
  const a=local(M,0,.374,.015,0,0,-.91);
  g.cyl(.016,.018,.417,10,{m:a,at:[0,.143,0],fibre:bark,c:0x8c6b44});
  for(let k=0;k<4;k++)g.cyl(.018,.018,.01,10,{m:a,at:[0,.263+.013*k,0],c:0x6e472e});
  g.box(.128,.077,.029,{m:a,at:[.024,.004,0],c:0x737677,j:.01});
  g.box(.021,.089,.014,{m:a,at:[.088,.004,0],c:0xb0ada2,j:.012});
};
C.tripod=(g,M,k=1)=>{
  const m=local(M,0,0,0,.334,0,0,k);
  for(let i=0;i<3;i++){
    const a=i*TAU/3+.4,x=cos(a),z=sin(a);
    const c=[0x6a4c30,0x745136,0x593b23][i];
    A.branch(g,m,[[x*.906,-.041,z*.906,.038],[x*.473,.816,z*.473,.032],
      [x*.046,1.714,z*.046,.028],[-x*.056,1.936+i*.021,-z*.056,.021]],c,9,2);
  }
  for(let i=0;i<4;i++)ring(g,m,[0,1.674+i*.021,0],.093-.009*i,.014,i%2?0xb09057:0x987345,.088*sin(i),10);
  g.cyl(.011,.011,.495,8,{m,at:[0,1.458,0],c:0x87633e});
  // The bail meets the cord above the soup. Nothing pierces the broth.
  g.surf((u,v)=>{
    const a=u*PI,b=v*TAU,r=.245+.011*cos(b);
    return [cos(a)*r,.967+sin(a)*r,sin(b)*.011];
  },17,4,{m,c:0x4a3729,j:.025,flip:true,raw:true});
  g.lathe([[.003,.631],[.118,.647],[.203,.695],[.259,.771],[.274,.854],[.261,.921],[.214,.979],
    [.205,1.007],[.223,1.028],[.225,1.046],[.205,1.063],[.187,1.047],[.194,.974],[.204,.936],[.058,.922]],
    25,{m,raw:true,c:(x,y)=>mixHex(0x28211d,0x764937,G.clamp((y-.694)*3.66,0,1)),j:.009});
  for(const s of [-1,1])ring(g,m,[s*.232,.941,0],.042,.017,0x68412a,PI/2,10);
  for(let j=0;j<3;j++)ring(g,m,[0,.902+j*.026,0],.269-j*.016,.005,j===1?0x602d20:0xb78348,0,22);
  g.cyl(.209,.209,.012,23,{m,at:[0,.976,0],c:0x996335,j:0});
  for(let j=0;j<10;j++){
    const a=j*2.396,r=.163*sqrt((j+.13)/10);
    g.sph(.018,5,3,{m,at:[r*cos(a),.981,r*sin(a)],ry:a,s:[1.47,.51,.822],
      c:[0xbd8a46,0x7c8937,0xb75f2e,0xd5ae6d][j%4]});
  }
};
C.deadwood=(g,M,r)=>{
  for(let i=0;i<4;i++){
    const a=r()*TAU,x=cos(a),z=sin(a),u=(r()-.5)*.612,v=(r()-.5)*.604,y=.052+i*.01;
    const p=[u,.082,v,.038],c=i%2?0x88633d:0x795b39;
    A.branch(g,M,[[u-.49*x,y,v-.49*z,.057],p,[u+.27*x-z*.079,y+.011,v+.27*z+x*.079,.035],
      [u+.587*x-z*.169,.056,v+.587*z+x*.169,.018]],c,8,2);
    A.branch(g,M,[p,[u+x*.147+z*.134,y+.052,v+z*.147-x*.134,.024],[u+x*.197+z*.32,.057,v+z*.197-x*.32,.012]],c,6,1);
  }
};
C.poplar=(g,M,r,far=false)=>{
  const lod=G.treeLod||far,c=0xc8c0b0;
  const cols=[0x7aa04a,0x8ab058,0x749a47,0x79a04c];
  A.roots(g,M,.219,c,.976,lod);
  A.branch(g,M,[[0,-.125,0,.267],[.077,.524,-.044,.212],[-.034,1.496,.041,.167],
    [.035,2.591,-.032,.13],[.103,4.174,0,.087],[0,5.476,.097,.028]],c,lod?8:14,lod?1:3);
  for(let i=0;i<10;i++){
    const a=i*2.3995+.23*r(),x=cos(a),z=sin(a);
    const y=1.553+i*.369,d=.745*(1-i*.068)*(.85+.35*r()),tip=[d*x,y+.984,d*z,.013];
    A.branch(g,M,[[.03,y,0,.053],[d*x*.819,y+.46,d*z*.819,.028],tip],0xb3a890,lod?4:6,1);
    G.leafMass(g,M,r,{c:tip,R:[.707-i*.018,.834,.707-i*.018],n:lod?9:14,size:.808,cols,kind:0,
        lo:1.987,hi:6.689,mid:[0,3.963,0],cool:.386,sun:.223,noCore:true,crown:true});
  }
};

// Bales have a dense core, narrow binding channels, open broken ends
// and several rings of real stems where they catch the light.
const strawC=[0xd2ac5a,0xc29a48,0xe0c070,0xcfab58,0xe3c274,0xc59643];
function bale(g,m,r,c,cord,small=false) {
  const R=.269+r()*.025,L=.512,n=small?14:21;
  const w=(a,v)=>R*(1-.105*Math.exp(-pow((abs(v)-.415)*9,2)))*(1+.04*sin(a*11+1.32*v)+.037*cos(3*a));
  g.surf((u,t)=>{
    const a=-TAU*u,v=t*2-1,k=w(a,v);
    return [k*cos(a),k*.916*sin(a),L*v];
  },n,9,{m,raw:true,fibre:(x,y,z)=>[6,.77*x+y,z],j:.01,cuv:(u,v)=>c[(Math.floor(39*u)+Math.round(v*.63))%c.length]});
  for(const s of [-1,1]){
    // One disk seals the bale from inside; the edge is a ragged brush.
    g.surf((u,v)=>{
      const a=TAU*u,rad=v*w(a,s);
      return [rad*cos(a),rad*.916*sin(a),s*(L+.008+.019*sin(v*36.+3.*a)*v)];
    },n,4,{m,c:c[0],fibre:(x,y,z)=>[8,x,y],flip:s<0,raw:true,j:.094});
    const qty=small?21:42;
    for(let i=0;i<qty;i++){
      const a=2.399963*i,q=sqrt((i+.7)/qty)*.986;
      const x=q*R*cos(a),y=q*R*sin(a)*.918;
      const top=[x*1.079+.037*sin(i*7.69),y*1.079+.048*cos(i*4.68),s*(L+.046+.121*r())];
      A.spray(g,m,[x*.83,y*.83,s*(L-.05)],top,.066,.276*i,c[i%c.length],0,5,false,[.386*cos(a),.427,.616*s]);
    }
    {
      const mid=.424*L*s;
      g.surf((u,v)=>{
        const a=TAU*u,h=TAU*v,rad=w(a,.416)+.008+.013*cos(h);
        return [rad*cos(a),rad*.916*sin(a),mid+.018*sin(h)+.003*cos(a*4)];
      },n,4,{m,c:cord,flip:true,raw:true,j:.006});
    }
  }
  for(let i=0;i<n*2;i++){
    const a=i*2.3999,x=cos(a),y=sin(a)*.916;
    const end=(i%2?1:-1),z=end*(L-.045),u=w(a,end)*.967,v=w(a,end)*1.083;
    A.spray(g,m,[x*u*.804,y*u*.804,.13*end],[x*v,y*v,z+end*r()*.153],.067,a,c[i%c.length],0,5,false,[x,y,.24]);
  }
}
// One bundle by itself: carried on a shoulder, stacked one by one.
C.bale=(g,M,r,burnt,small)=>bale(g,M,r,burnt?[0x2c2620,0x3a322a,0x4a3e32]:strawC,burnt?0x261a13:0x816031,small);
C.bales=(g,M,r,burnt)=>{
  const c=burnt?[0x2c2620,0x3a322a,0x4a3e32]:strawC;
  const bundles=[[-.592,.267,.05,.08],[0,.266,-.03,-.06],[.594,.27,.04,.05],
    [-.312,.721,0,-.05],[.307,.716,.02,.1],[.02,1.157,0,.03]];
  for(const q of bundles)bale(g,local(M,...q),r,c,burnt?0x261a13:0x816031,G.treeLod);
  if(!burnt)for(let i=0;i<38;i++){
    const a=r()*TAU,x=cos(a)*(1+r()*.324),z=sin(a)*(.648+r()*.397);
    A.spray(g,M,[x,.026,z],[x+.319*cos(a+.493),.034,z+.312*sin(a+.493)],.065,a,strawC[i%6],0,5,false,[0,1,0]);
  }
};
C.straw=(g,M,r=rng(132))=>{
  // Thin mat over loose rushes, deep enough for the existing sleep pose.
  g.sph(.5,18,7,{m:M,at:[0,.061,0],s:[1.934,.148,.878],c:0xc8b070,
    fibre, j:.012});
  for(let i=0;i<30;i++){
    const z=(i/29-.5)*.78,y=.08+.049*cos(z*3.917),c=strawC[i%6];
    const x=.81+.137*r();
    g.cyl(.017,.015,1.697+r()*.129,5,{m:M,raw:true,at:[0,y,z],rz:PI*.5,fibre:bark,c,j:.011});
    for(const s of [-1,1]){
      const tip=z+(r()-.5)*.079;
      A.spray(g,M,[s*.653,y-.028,z],[s*(x+.168*r()),.064+.095*r(),tip],.06,i*.812,c,0,5,true,[0,1,0]);
    }
  }
  // A pair of flattish plaits wraps all the way around each end.
  for(const s of [-1,1]){
    for(const k of [-.012,.012])A.branch(g,M,[[.746*s+k,.033,-.407,.011],[.76*s+k,.117,-.386,.012],[.753*s+k,.149,0,.011],[.764*s+k,.12,.386,.012],[.743*s+k,.027,.404,.011]],0x836031,7,2);
    for(let j=0;j<7;j++)g.sph(.016,6,4,{m:M,at:[.758*s,.15-.00334*(j-3)**2,(j-3)*.12],s:[1.91,.647,.894],c:0xe0b669});
  }
  // The outer rows are loose, so the mat reads as straw at ground level.
  for(let i=0;i<32;i++){
    const x=(r()-.5)*1.668,z=(i%2?1:-1)*.383;
    A.spray(g,M,[x*.746,.069,z*.828],[x,.036,z*(1+r()*.306)],.081,i,strawC[i%6],0,5,true,[0,.79,.149]);
  }
};
C.haystack=(g,M,r,far=false)=>{
  const n=far?18:30;
  g.lathe([[.61,0],[.686,.12],[.529,.413],[.315,.806],[.165,.931],[.003,.985]],n,
    {m:M,j:.017,fibre:(x,y,z)=>[6,x+.58*z,y],c:0xd8b862});
  for(let i=0;i<n*4;i++){
    const a=i*2.39996,x=cos(a),z=sin(a),k=(i%4)*.19,h=.103+r()*.047;
    const R=.693-.504*k-.226*k*k;
    A.spray(g,M,[x*(R-.176),k+.316,z*(R-.176)],[x*(R+h),Math.max(.018,k-.123*r()),z*(R+h)],
      .211,a,strawC[i%6],0,5,!far,[x,.393,z]);
  }
  for(let i=0;i<18;i++){
    const a=i*2.27,x=cos(a),z=sin(a);
    A.spray(g,M,[.23*x,.78,.23*z],[.14*z,.978+r()*.114,.11*x],.129,a,strawC[i%6],0,5,false);
  }
};
C.smallSheaf=(g,M,r)=>{
  g.lathe([[.212,0],[.188,.246],[.147,.49],[.173,.682],[.196,.784],[.106,.859]],11,
    {m:M,c:0xd3ad47,fibre:(x,y,z)=>[6,z+.69*x,y]});
  for(let j=0;j<16;j++){
    const a=j*2.39996,x=cos(a),z=sin(a);
    A.spray(g,M,[x*.116,.453,z*.116],[x*.231,.907+r()*.141,z*.231],.101,a,strawC[j%6],0,5,false);
    A.spray(g,M,[x*.13,.435,z*.13],[x*.277,.009+r()*.052,z*.277],.097,a,strawC[j%6],0,5,false);
  }
  for(let j=0;j<2;j++)g.cyl(.16,.162,.022,14,{m:M,at:[0,.455+.025*j,0],c:j?0xaa7837:0x93632d,cap:false});
};
// Split rails are clipped between posts. Keep the grain in those short
// local frames so a long fence still fits the packed material coordinates.
C.rails=(g,M,r,len=4)=>{
  const n=Math.max(1,Math.round(len/1.64)),piece=len/n;
  for(let i=0;i<=n;i++){
    const x=-len/2+piece*i,h=1.09+.072*r();
    C.log(g,M,[x,h*.5-.021,0],.058,h,{seat:true,c:i%3?0x76512e:0x735437,base:1.32,sides:8});
    for(const y of [.436,.893]){
      // Two turns of twisted flax and the crossing wrap.
      for(const j of [-1,1])g.cyl(.093,.093,.024,8,{m:M,at:[x,y+.027*j,0],
        rz:.247*j,rx:-.094,c:j>0?0xb99154:0x957344,cap:false,raw:true});
      if(i===n)continue;
      g.box(piece+.008,.081,.073,{m:M,at:[x+.5*piece,y,.012],fibre:groove,
        c:mixHex(0x956e47,0x744829,r()*.56),j:.018,rz:(r()-.5)*.023});
    }
  }
};
C.wicket=g=>{
  for(const y of [.346,.614,.906])g.box(2.114,.104,.054,
    {at:[1.078,y,0],c:0x9f7347,fibre:groove,j:.025});
  for(const x of [.092,1.063,2.064]){
    g.box(.084,1.021,.096,{at:[x,.564,.002],c:0x775130,fibre:bark});
    for(const y of [.346,.614,.906])for(const sd of [-1,1])
      g.cyl(.014,.016,.011,8,{at:[x,y,sd*.051],rx:sd*1.5708,c:0x55402b});
  }
  for(const sd of [-1,1]){
    g.box(2.118,.077,.033,{at:[1.076,.594,.044*sd],rz:.315*sd,c:0x8a613e,fibre:groove});
    for(const y of [.375,.896])g.box(.254,.061,.027,{at:[.117,y,.057*sd],c:0x503e32});
    for(const x of [1.566,1.943])g.cyl(.029,.028,.153,8,{at:[x,.906,.06*sd],rx:PI/2,c:0x735137,capB:true});
    C.log(g,null,[1.754,.906,.129*sd],.022,.429,{rz:PI/2,c:0x90734b,sides:8});
    for(let k=0;k<5;k++)g.cyl(.024,.024,.019,8,{at:[1.691+.021*k,.906,.129*sd],rz:1.415,c:0xd3b56f,cap:false});
  }
  for(const y of [.371,.89])g.cyl(.039,.039,.16,10,{at:[.011,y,0],c:0x534237});
};
C.trough=(g,M,r,dry=false)=>{
  // Deep stone lip around a recessed water surface.
  g.box(2.376,.327,.767,{m:M,at:[0,.149,0],c:0x847862,taper:1.06,j:.056});
  for(const sd of [-1,1]){
    g.box(2.41,.201,.119,{m:M,at:[0,.396,sd*.332],c:0xa89a82,j:.043});
    g.box(.131,.2,.557,{m:M,at:[sd*1.121,.394,0],c:0xa89a82,j:.043});
    g.box(2.446,.037,.143,{m:M,at:[0,.499,sd*.334],c:0xb9ab91,j:.017});
    g.box(.158,.037,.542,{m:M,at:[sd*1.136,.499,0],c:0xb9ab91,j:.017});
  }
  if(!dry)C.water(g,M,r);
  for(const x of [-.916,.913])g.sph(.104,8,6,{m:M,at:[x,.059,.415],s:[1.49,.626,1],c:0x81755e});
};
C.water=(g,M,r=G.rng(453))=>{
  g.surf((u,v)=>[(u-.5)*2.137,.449+.0028*sin(17*u+v*9),(v-.5)*.569],19,5,
    {m:M,cuv:(u,v)=>mixHex(0x386978,0x95bbb4,r()*.458),j:.009});
  for(let i=0;i<11;i++){
    const x=(r()-.5)*1.832,z=(r()-.5)*.437;
    g.sph(.02,6,3,{m:M,at:[x,.453,z],s:[1.6+3*r(),.084,.206],c:0x9dbbbc});
  }
};
C.hayrack=(g,M,r,empty=false)=>{
  for(const dir of [-1,1]){
    g.box(2.18,.178,.054,{m:M,at:[0,.446,.297*dir],rx:dir*.296,c:0xa98454,fibre:groove});
    C.log(g,M,[0,.712,.385*dir],.037,2.263,{rz:PI/2,c:0x94623b});
    for(const x of [-.94,.94])C.log(g,M,[x,.389,.077*dir],.049,1.028,
      {rx:dir*.762,c:0x71442a,seat:true,base:1.07});
    for(let j=-3;j<=3;j++)g.cyl(.019,.025,.443,7,{m:M,at:[.235*j,.515,.299*dir],
      rx:dir*.442,c:j%2?0x704329:0xa87546,fibre:bark});
  }
  if(!empty)C.fodder(g,M,r);
  for(let i=0;i<49;i++){
    const x=(r()-.5)*2.18,z=(r()-.5)*1.391;
    A.spray(g,M,[x,.023,z],[x+.232,.019,z+.098*sin(i)],.114,i,strawC[i%6],0,5,false,[0,1,0]);
  }
};
C.fodder=(g,M,r)=>{
  g.sph(.427,18,8,{m:M,at:[0,.612,0],s:[2.37,.673,.754],c:0xb49649,fibre});
  for(const side of [-1,1])for(let i=0;i<67;i++){
    const x=(r()-.5)*1.94;
    A.spray(g,M,[x,.638,.208*side],[x+.14*(r()-.5),.683+.22*r(),side*(.305+.138*r())],.124,i*.62,strawC[i%6],0,5,true,[0,.9,.37*side]);
  }
  for(let i=0;i<167;i++){
    const x=(r()-.5)*1.937,a=r()*4.2-.536,b=.37+.12*r();
    A.spray(g,M,[x,.557,.15*cos(a)],[x+(r()-.5)*.318,.591+b*sin(a),b*cos(a)],.153,i*.672,
      strawC[i%6],0,5,true,[0,.815,.464]);
  }
};
})(window.G);
