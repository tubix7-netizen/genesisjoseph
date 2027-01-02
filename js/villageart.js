/* 약속의 길 · 장막살이와 애굽의 거리
 * Small sets modelled in metres. Keep their geometry separate from the
 * landscape generator so that an extra pot never changes a distant tree. */
'use strict';
(function(G){
const E=G.EP.joseph, game=G.Game, H=G.Homes;
if(!E || !H)return;
const {sin,cos,PI}=Math, TAU=PI*2;
const linen=0xefd9ae, sand=0xc99558, amber=0xe1a342, indigo=0x354764, blue=0x316f97;
const dark=0x523123, cedar=0x965d39, ochre=0xbe734c, leaf=0x55713d, gold=0xd8a647;
const rose=0xa53c36, sage=0x698348, teal=0x337972, clay=0xcc8459, soot=0x392a28;
const lampLights=[], lofts=[], signs=[];
const T=(x,y,z,a=0,s=1,rx=0,rz=0)=>G.m4trs(G.m4(),x,y,z,a,rx,rz,s,s,s);
const at=(m,...v)=>G.m4mul(G.m4(),m,T(...v));
function box(g,m,c,x,y,z,w,h,d,ry=0,rz=0,rx=0){
  g.box(w,h,d,{m,at:[x,y,z],c,ry,rx,rz,j:.018});
}
function ball(g,m,c,x,y,z,sx,sy=sx,sz=sx,rz=0,ry=0){
  g.sph(1,7,5,{m,at:[x,y,z],s:[sx,sy,sz],c,rz,ry,j:.028});
}
function rod(g,m,c,x,y,z,x1,y1,z1,r=.022,n=6,taper=1){
  const dx=x1-x, dy=y1-y, dz=z1-z;
  g.cyl(r*taper,r,Math.hypot(dx,dy,dz),n,{m,at:[x+dx*.5,y+dy*.5,z+dz*.5],
    rx:Math.atan2(Math.hypot(dx,dz),dy),ry:Math.atan2(dx,dz),c,capB:true});
}
function rim(g,m,x,y,z,r,w,c,n=14){
  g.lathe([[r-w,y-w*.6],[r,y-w],[r+w,y],[r,y+w],[r-w,y+w*.6]],n,{m,at:[x,0,z],c,j:.015});
}
function handle(g,m,x,y,z,w,h,r,c,a=0,b=PI){
  let la,lb;
  for(let i=0;i<=9;i++) {
    const t=a+(b-a)*i/9, xx=x+w*cos(t), yy=y+h*sin(t);
    if(i)rod(g,m,c,la,lb,z,xx,yy,z,r,5);
    la=xx;lb=yy;
  }
}
function pot(g,m,c=ochre,dye=linen){
  g.lathe([[.132,0],[.171,.037],[.236,.19],[.232,.281],[.212,.326],[.13,.436],
    [.148,.466],[.15,.49],[.11,.49],[.108,.439],[.16,.351],[0,.34]],12,{m,c});
  for(const y of [.219,.293])rim(g,m,0,y,0,.233,.008,dye,12);
  rim(g,m,0,.478,0,.151,.012,dye);
  g.cyl(.154,.14,.008,10,{m,at:[0,.359,0],c:soot});
  for(const s of [-1,1])handle(g,m,s*.179,.388,0,.088,.082,.019,c,-.92,4.13);
}
function basket(g,m,what='date'){
  g.lathe([[.228,0],[.238,.032],[.314,.23],[.31,.26],[.285,.254],[.25,.168],[0,.166]],12,{m,c:sand});
  for(let i=0;i<5;i++)rim(g,m,0,.04+i*.052,0,.247+i*.017,.013,i%3?0xd2a462:0x9c6337,12);
  for(let i=0;i<12;i++){
    const a=i*TAU/12;rod(g,m,0xb47e43,.233*sin(a),.02,.233*cos(a),.318*sin(a),.243,.318*cos(a),.009,4);
  }
  if(what==='empty')return;
  if(what==='wool'){
    for(let i=0;i<6;i++)ball(g,m,i===3?sand:linen,.15*cos(i*2.4),.258+i*.026,.151*sin(i*2.4),.127,.116,.156);
    return;
  }
  if(what==='wheat'){
    ball(g,m,0xeac47c,0,.23,0,.294,.124,.29);
    for(let i=1;i<=24;i++){
      const r=Math.sqrt(i/24)*.24;
      ball(g,m,i%3?amber:linen,cos(i*2.4)*r,.35-r*r,sin(i*2.4)*r,.022,.017,.04,.4,i*.57);
    }
    return;
  }
  for(let i=0;i<18;i++){
    const a=i*2.4,d=.222*Math.sqrt(i/18),c=what==='date' ? (i%4?0x8a4733:0xb36239) : (i%3?0xae4338:0xd67f32);
    const x=d*sin(a),z=d*cos(a),y=.355-.105*i/18;
    ball(g,m,c,x,y,z,.068,.084,what==='date' ? .049:.073,a,a);
    if(what!=='date')rod(g,m,dark,x,y+.06,z,x+.014,y+.102,z,.009,4);
  }
}
function carpet(g,m,w,d,dye,edge=linen){
  const H=d/2,W=w/2;
  box(g,m,dye,0,0,0,w,.027,d);
  for(const s of [-1,1]){
    for(const [i,c] of [[0,edge],[1,indigo],[2,sand],[3,edge]]){
      box(g,m,c,s*(W-.06-.057*i),.017,0,.053,.007,d-.036);
      box(g,m,c,0,.021,s*(H-.06-.055*i),w-.09,.006,.049);
    }
    for(let i=0;i<27;i++)rod(g,m,i%3?edge:sand,(i/26-.5)*(w-.08),0,s*H,(i/26-.5)*(w-.08)+.019*sin(i),-.006,s*(H+.084+.017*cos(i)),.011,4);
  }
  const n=w>3?5:3,r=Math.min((w-.56)/n,d-.56)*.333;
  for(let i=0;i<n;i++)for(const [k,c] of [[1,edge],[.8,indigo],[.5,sand],[.24,dye]]){
    const x=(i-(n-1)/2)*r*3;
    box(g,m,c,x,.041-k*.016,0,2*r*k,.005,2*r*k,PI/4);
  }
  for(const s of [-1,1])for(let j=-5;j<=5;j++)box(g,m,j%2?edge:amber,j*(w-.84)/10,.027,s*(H-.38),.118,.005,.118,PI/4);
}
function greens(g,m,flower=false){
  for(let i=0;i<12;i++){
    const a=i*2.4,b=at(m,0,0,0,a),span=.18+.065*(i%5),h=.33+.4*(i%3)/3;
    const c=i%3 ? leaf : sage;
    const v=[0,0,0],p=[0,h*.76,span*.51],q=[0,h*.81,span],l=[-.079,h*.738,span*.51],r=[.079,h*.738,span*.51];
    for(const e of [l,r]){g.quadN(v,e,q,p,{m:b,c});g.quadN(v,p,q,e,{m:b,c});}
    if(i%3 && flower){
      const y=h+.14;
      rod(g,b,sage,0,0,0,0,y,span*.55,.011,4);
      for(let j=0;j<4;j++)ball(g,b,[rose,0xe9a561,rose,0xc75542][j],sin(j*1.57)*.044,y,span*.55+cos(j*1.57)*.044,.045,.047,.044);
      ball(g,b,amber,0,y+.03,span*.55,.034);
    }
  }
}
function oilLamp(g,m){
  g.lathe([[.077,0],[.13,.041],[.12,.083],[.082,.108],[.053,.112],[0,.086]],10,{m,c:0xa96430});
  ball(g,m,0xc68845,.09,.066,0,.096,.048,.05,.21);
  rod(g,m,soot,.14,.084,0,.166,.124,0,.019,5);
  handle(g,m,-.115,.1,0,.059,.062,.014,0xb77742,-.35,4.9);
  lampLights.push(at(m,.165,.176,0));
}
// A vertical loom with warp weights, a half-woven cloth and a shuttle.
function loom(g,m){
  for(const x of [-.616,.616]){
    box(g,m,cedar,x,.933,0,.079,1.86,.079);
    box(g,m,dark,x,.026,.03,.137,.08,.556);
    rod(g,m,cedar,x,.446,0,x,.052,.275,.031);
    for(let i=0;i<3;i++)rim(g,m,x,1.656+i*.044,0,.055,.014,linen,8);
  }
  for(const y of [.37,1.72,.92])rod(g,m,dark,-.733,y,0,.733,y,0,y===.92 ? .027:.048,8);
  for(let i=0;i<=24;i++){
    const x=i/24-.5;
    rod(g,m,i%3?linen:sand,x,.238,.066,x,1.72,0,.007,4);
    if(i%4===0)ball(g,m,clay,x,.258,.071,.036,.073,.041);
  }
  for(let j=0;j<19;j++){
    const c=[indigo,indigo,linen,rose,amber,rose,linen,indigo,indigo][j%9];
    box(g,m,c,0,.422+j*.04,.076,1,.041,.021);
  }
  for(const x of [-.34,0,.34]){
    box(g,m,linen,x,.75,.096,.211,.211,.016,0,PI/4);
    box(g,m,indigo,x,.75,.107,.156,.156,.016,0,PI/4);
  }
  rod(g,m,cedar,-.56,1.29,.068,.62,1.28,.068,.021);
  rod(g,m,rose,-.26,1.118,.094,.158,1.15,.086,.035);
}
function hanging(g,m,count,w,dyer){
  for(const s of [-1,1]){
    rod(g,m,cedar,s*w/2,0,0,s*w/2,2.04,0,.053);
    rod(g,m,dark,s*w/2,1.925,0,s*(w/2+.64),.04,.3,.014);
    rod(g,m,cedar,s*(w/2+.64),0,.3,s*(w/2+.64),.22,.3,.038);
  }
  const y=x=>1.923-.174*(1-(x/(w/2))**2);
  for(let i=0;i<16;i++){
    const x=(i/16-.5)*w;
    rod(g,m,sand,x,y(x),0,x+w/16,y(x+w/16),0,.014,4);
  }
  for(let j=0;j<count;j++){
    const x=((j+.5)/count-.5)*w, mm=at(m,x,y(x),0,.034*sin(j*3.3)),size=w/count*.77;
    if(dyer||j===0){
      const c=[linen,0xbf6347,indigo,sand,rose][j%5],b=[rose,linen,sand,indigo,linen][j%5];
      const h=.87+.28*cos(j*2);
      g.surf((u,v)=>[(u-.5)*size,-v*(h+.043*cos(u*7)),.03+.037*sin(u*23)+v*v*(.174+.061*sin(u*6+j))],18,14,
        {m:mm,cuv:(u,v)=>v>.93||v<.078||Math.abs(v-.81)<.035||u<.079||u>.926?b:c,ds:true});
      for(const sign of [-1,1])box(g,mm,cedar,.37*size*sign,.021,0,.036,.15,.065);
    }else{
      const color=j%3===1?leaf:j%3===2?amber:0x90953e;
      for(let i=0;i<9;i++){
        const a=i*2.4;
        rod(g,mm,0x907637,0,-.06,0,.18*cos(a),-.5+.063*sin(a),.17*sin(a),.009,4);
        ball(g,mm,color,.125*cos(a),-.43+.057*sin(a),.15*sin(a),.048,.212,.048,.34*cos(a),a);
      }
      rim(g,mm,0,-.221,0,.106,.018,sand,9);
    }
  }
}
function mill(g,m) {
  g.cyl(.265,.31,.173,11,{m,at:[0,.09,0],c:0x907c69,flat:true});
  g.cyl(.241,.263,.124,11,{m,at:[0,.246,0],c:0xae9c84,flat:true});
  g.cyl(.061,.06,.013,9,{m,at:[0,.312,0],c:soot});
  rod(g,m,dark,.182,.267,0,.188,.51,0,.029);
}
function oven(g,m){
  g.lathe([[.64,0],[.618,.38],[.55,.63],[.353,.87],[.31,.912],[.234,.897],[.196,.76],[0,.69]],16,{m,c:clay});
  rim(g,m,0,.888,0,.321,.038,ochre,16);
  rim(g,m,0,.129,0,.632,.045,0xa56648,16);
  ball(g,m,soot,0,.253,.603,.239,.208,.063);
  for(let j=0;j<=8;j++){
    const a=j/8*PI;
    box(g,m,j%2?ochre:0xd89963,.239*cos(a),.255+.194*sin(a),.593,.124,.069,.14,0,a-PI/2);
    ball(g,m,j%2?0xd75927:0xe88c3e,.034*(j-4),.158,.661,.034,.027,.024);
  }
  rod(g,m,cedar,-.09,.177,.553,-.21,.121,.922,.045);
  rod(g,m,dark,.067,.17,.572,.131,.102,.951,.042);
  rod(g,m,dark,.504,.084,.312,.848,1.087,.032,.027);
  ball(g,m,cedar,.874,1.173,.015,.142,.221,.032,-.29);
}
function tentSet(g,m,r,kind) {
  const color={jacob:rose,loom:blue,bread:teal,brothers:indigo,bed:0x8e3534}[kind];
  // A low kilim runs out over the threshold. Hemmed woven dividers close
  // the side seams and the triangular gap below the back of the ridge.
  for(const s of [-1,1]){
    const c=s>0 ? indigo:color;
    const height=u=>2.391+.497*Math.pow(1-u,1.4);
    g.surf((u,v)=>[s*u*2.72,2.18+v*(height(u)-2.18),-1.615+.02*cos(24*u)],14,4,
      {m,cuv:(u,v)=>v<.34?color:0x493532,ds:true});
    g.surf((u,v)=>[s*(2.471+.033*cos(21*u)-.063*v),.36+v*1.69,(u-.5)*2.67],23,23,
      {m,cuv:(u,v)=> v>.95 || v<.06 || u<.064 || u>.951 ? c : v>.898 || v<.14 ? sand : v<.19 || v>.84 ? 0x60392d : 0x7d4e43,ds:true});
    for(let i=0;i<4;i++){
      const x=s*2.352,y=1.213,z=-.911+i*.62;
      const panel=at(m,x,y,z,-s*PI/2);
      for(const [k,col] of [[1,sand],[.65,c],[.36,linen]]){
        const p=.209*k, q=.323*k;
        g.quadN([0,-q,0],[p,0,0],[0,q,0],[-p,0,0],{m:at(panel,0,0,.04*(1-k)),c:col});
      }
    }
    rod(g,m,cedar,2.61*s,2.238,1.608,3.38*s,.082,2.281,.016);
    rod(g,m,dark,3.38*s,.01,2.281,3.41*s,.231,2.27,.037);
  }
  if(kind==='bed'){
    carpet(g,at(m,-.094,.067,1.054),3.218,1.45,color);
    basket(g,at(m,1.975,.015,.714,.32,.77),'wool');
    rod(g,m,dark,-1.938,0,-.7,-2.112,1.443,-1.36,.027);
    pot(g,at(m,-2.144,0,.246,.32,1.18),clay,indigo);
    for(let i=0;i<2;i++)box(g,m,i===0?linen:color,1.53,.36+i*.071,-.86,.532,.068,.475,i*.054);
    oilLamp(g,at(m,1.584,.479,-.805,.76));
    return;
  }
  carpet(g,at(m,0,.064,0),4.47,2.725,color);
  carpet(g,at(m,-.158,.073,1.864),2.08,1.085,kind==='loom'?rose:teal);
  if(kind==='brothers'){
    pot(g,at(m,-2,.071,-.58),clay,linen);
    basket(g,at(m,1.62,.079,-.318,.49),'date');
    return;
  }
  if(kind==='loom'){
    loom(g,at(m,-1.548,.066,-.996,.26));
    basket(g,at(m,-2.028,.075,.237,.24,.99),'wool');
    for(let i=0;i<3;i++){
      const x=1.81-.18*(i%2),y=.193+.17*(i===2);
      ball(g,m,[linen,0xaa4940,blue][i],x,y,-.03,.135,.134,.112);
    }
  }else if(kind==='bread'){
    oven(g,at(m,-1.69,.041,-.883,.41,.88));
    basket(g,at(m,-2.05,.051,.474,0,.813),'wheat');
    mill(g,at(m,1.837,.057,-.06));
    const board=at(m,1.728,.053,-.862,.051);
    box(g,board,dark,0,.074,0,.812,.151,.445);
    box(g,board,cedar,0,.174,0,.885,.051,.483);
    woven(g,at(board,.114,.201,.047,.42));
    woven(g,at(board,.298,.201,-.026,.241),true);
    jar(g,at(board,-.253,.201,-.044,.462),'water',clay,linen);
    jar(g,at(board,-.076,.201,.037,.823),'spout',0xab603d,cedar);
  }else{
    // A shepherd's bag hung over the rail, a pair of red-dyed skins
    // and an oil jar under the leading edge of the rug.
    const h=at(m,-2.102,.074,-.073,1.49);
    box(g,h,cedar,0,1.292,0,1.631,.091,.098);
    for(let i=0;i<2;i++){
      const x=i*.76-.38;
      box(g,h,dark,x,1.276,.076,.061,.06,.224);
      for(const side of [-1,1])rod(g,h,sand,x,1.356,.166,x+side*.16,.802,.166,.016);
      ball(g,h,i===0?0x873c28:0x964a24,x,.65,.168,.245,.275,.118);
      box(g,h,0x623320,x,.745,.279,.345,.098,.038);
      ball(g,h,gold,x,.738,.302,.037,.037,.019);
    }
    const staff=at(m,-1.944,.06,-.757,-.18);
    rod(g,staff,cedar,0,0,0,.24,1.62,-.314,.031);
    handle(g,staff,.341,1.62,-.314,.101,.14,.03,cedar,-.521,PI);
    for(let i=0;i<3;i++)box(g,m,[sand,rose,linen][i],-1.354,.128+.13*i,-.938,.986,.115,.495,.164-i*.064);
    basket(g,at(m,1.79,.076,.098,.14,.88),'date');
  }
  box(g,m,dark,1.938,1.306,1.316,.504,.078,.402);
  for(const s of [-1,1])rod(g,m,sand,1.936+.223*s,1.319,1.332,2.042,2.29,1.458,.012);
  oilLamp(g,at(m,1.941,1.353,1.342,2.42,1.21));
  pot(g,at(m,-2.208,0,1.601,-.22,1.23),0xb66842,color);
  greens(g,at(m,-2.208,.546,1.601,0,1.17),true);
}
const tents=E.tents;
for(const [x,z,a,k,room] of tents){
  if(room!=='bread' && room!=='loom')continue;
  const [u,v]=room==='bread'?[-1.69,-.883]:[-1.548,-.996];
  E.stations.push({id:room==='bread'?'ovenHeb':'loomHeb',type:room==='bread'?'fire':'loom',oven:room==='bread',
    x:x+k*(u*cos(a)+v*sin(a)),z:z+k*(v*cos(a)-u*sin(a)),r:1.94,
    on:()=>{const dx=game.P.x-x,dz=game.P.z-z;
      return Math.abs(dx*cos(a)-dz*sin(a))<2.48 && dz*cos(a)+dx*sin(a)>-1.56;}});
}
function canaan(W){
  for(const [x,z,a,s,k] of tents) {
    const y=W.heightAt(x,z);
    W.place(tentSet,x,z,{ry:a,s,args:[k],detail:true,col:null});
    if(k==='bed')continue;
    const shell=W.near(x,z).find(c=>c.t==='b' && Math.hypot(x-c.x,z-c.z)<.04 && c.hw>2.76);
    if(!shell)continue;
    shell.on=false;
    const wall=(u,v,w,d,h=2.43,cam=true)=>W.addCol({
      x:x+s*(cos(a)*u+sin(a)*v),z:z+s*(-sin(a)*u+cos(a)*v),w:w*s,d:d*s,a,cam,
      y0:y-.25,y1:y+h*s});
    wall(0,-1.682,5.533,.266);
    for(const side of [-1,1]){
      wall(side*2.603,0,.318,3.52);
      wall(side*2.308,1.789,.755,.174);
      wall(side*1.4,1.795,.091,.111,2.2,false);
    }
    // Leave both aisles open and maintain a straight route to the flap.
    if(k!=='brothers'){
      wall(.416,.691,1.443,.67,.481,false);
      wall(-1.686,-.873,k==='loom'?1.27:1.11,.61,k==='bread' ? .91:1.43,false);
    }else wall(-1.37,.46,1.51,1.06,.567,false);
    wall(1.55,-.88,.752,.701,.59,false);
    wall(1.97,1.06,.588,.522,.68,false);
    W.addRoof({x,z,w:5.64*s,d:3.69*s,a,y:y+2.364*s,k:'tent'});
  }
  W.place(hanging,157.78,156.315,{ry:.29,args:[4,4.41,true],detail:true,
    col:{w:4.44,d:.12,h:2}});
  W.place(hanging,185.13,139.1,{ry:-1.097,args:[6,4.02,false],detail:true,
    col:{w:4.06,d:.13,h:2}});
}
// The west side of the well is a work place. Packs, rope and grain are
// within the old clearance line so travellers can still draw water.
function wellSet(g,m) {
  for(const s of [-1,1]){
    rod(g,m,cedar,s*1.479,.86,0,s*1.48,3.177,0,.079);
    for(let i=0;i<4;i++)rim(g,m,s*1.48,2.746+i*.071,0,.093,.014,i%2?linen:rose,8);
    rod(g,m,cedar,s*1.47,2.326,.012,s*.92,2.984,.017,.049);
  }
  rod(g,m,dark,-1.808,3.002,0,1.812,3.002,0,.091,8);
  // The water is drawn by hand. The spare rope is tied up on the crosspiece, its end well clear of the opening (v59 it hung down through the middle of the shaft).
  for(let i=0;i<6;i++){
    handle(g,m,-.515+i*.036,2.662,.153,.136,.419,.013,sand,.028,TAU+.028);
  }
  rod(g,m,sand,-.269,2.85,.117,-.246,2.31,.124,.014);
  g.surf((u,v)=>[(u-.5)*3.81,3.118-.416*Math.pow(Math.abs(v-.5)*2,1.2)-.02*cos(u*60),1.783*(v-.5)],
    29,6,{m,cuv:(u,v)=>v<.1 || v>.91 ? indigo : Math.floor(11*u)%3===0?sand:linen,ds:true});
  for(const s of [-1,1])for(let j=-8;j<=8;j++){
    rod(g,m,sand,j*.206,2.69,s*.873,j*.206,2.56+.069*sin(j*.81),s*.882,.016,4);
  }
}
function shareMeal(g,m) {
  carpet(g,m,2.39,1.73,0x974534);
  basket(g,at(m,-.627,.041,.089,0,.814),'fruit');
  const tray=at(m,.122,.055,-.227);
  g.lathe([[0,0],[.31,.013],[.363,.059],[.344,.07],[.261,.039],[0,.021]],12,{m:tray,c:0xa57e4b});
  for(let j=0;j<3;j++){
    const x=.104*sin(j*2),z=.109*cos(j*2);
    ball(g,tray,j%2?sand:amber,x,.072+j*.041,z,.205,.044,.155,.091,j*.7);
    for(let k=0;k<5;k++)ball(g,tray,0xad6436,x+.1*sin(k*2.49),.111+j*.041,z+.082*cos(k*2.49),.019,.005,.01);
  }
  pot(g,at(m,.631,.056,.297,.39,.921),clay,linen);
  for(let j=0;j<3;j++){
    const mm=at(m,-.162+j*.186,.047,.414+.107*sin(j*2.7));
    g.lathe([[.047,0],[.071,.104],[.058,.107],[.048,.035],[0,.03]],8,{m:mm,c:j%2?indigo:clay});
    g.cyl(.058,.057,.016,9,{m:mm,at:[0,.078,0],c:0x723c2b});
  }
}
function grainStore(g,m) {
  // A split-reed rack on four short legs holds a row of earthen jars.
  for(const s of [-1,1])for(const p of [-1,1]){
    rod(g,m,cedar,1.3*s,0,p*.453,1.3*s,.738,p*.451,.049);
    rod(g,m,cedar,1.3*s,.097,p*.453,.71*s,.46,p*.453,.031);
  }
  for(let j=0;j<10;j++)rod(g,m,sand,-1.43,.484,j*.093-.415,1.43,.484,j*.093-.415,.049);
  for(const s of [-1,1])rod(g,m,cedar,-1.338,.438,s*.408,1.338,.438,s*.408,.055);
  for(let j=0;j<3;j++)pot(g,at(m,-.983+j*.699,.53,.04,-.2,1.21+.1*cos(j)),j%2?clay:ochre,j%2?indigo:linen);
  basket(g,at(m,1.054,.535,0,.21),'wheat');
  basket(g,at(m,.83,0,.828,.11,1.264),'date');
  for(let i=0;i<2;i++){
    const mm=at(m,-.935+i*.791,0,.871,i*.41,1);
    g.cyl(.333,.226,.545,10,{m:mm,at:[0,.275,0],c:i?0xb58c5d:0xd6b787});
    for(const y of [.505,.559])rim(g,mm,0,y,0,.318,.024,i?sage:dark);
    ball(g,mm,i?0xb88849:amber,0,.536,0,.316,.106,.316);
  }
}
function outside(W) {
  const put=(fn,x,z,ry,s=1,col=null,dy=0)=>W.place(fn,x,z,{ry,s,detail:true,col,dy});
  put(wellSet,160,150,.123);
  put(grainStore,181.432,145.764,-.283,1,{w:2.83,d:1.53,h:1.03});
  put(grainStore,161.694,158.042,.387,.823,{w:2.48,d:1.19,h:.82});
  put(shareMeal,179.673,153.278,.694,1,null,.055);
  put((g,m)=>{
    carpet(g,m,2.289,1.804,indigo);
    basket(g,at(m,-.724,.048,.03),'wool');
    rod(g,m,cedar,-.042,.051,-.27,.613,.063,.164,.018);
    for(let i=0;i<3;i++){
      const b=at(m,.674,.141,-.45+.327*i,PI*.5);
      rod(g,b,i===0?linen:i===1?rose:sand,0,0,-.32,0,0,.32,.115,9);
      rod(g,b,dark,0,0,-.044,0,0,.044,.119,8);
    }
  },164.381,158.542,.48,.935,null,.062);
  put((g,m)=>{
    const d=0x775034;
    for(const x of [-.68,.68]){
      rod(g,m,d,x,.61,-.18,x,1.11,.089,.04);
      rod(g,m,d,x,0,.381,x,1.145,-.184,.043);
      rod(g,m,d,x,.013,-.461,x,.964,.144,.043);
    }
    for(let j=0;j<5;j++)rod(g,m,j%2?cedar:sand,-.866,.468+j*.151,.024,.866,.468+j*.151,.024,.046);
    const mm=at(m,-.106,.741,.123);
    for(let j=0;j<3;j++)box(g,mm,[rose,linen,indigo][j],.279*j-.18,.074,.062,.328,.813,.059,0,(j-1)*.081);
    for(const x of [-.196,.095,.364])box(g,mm,sand,x,-.217,.108,.288,.039,.05);
    basket(g,at(m,-.836,0,.629,.38,1.35),'wool');
    pot(g,at(m,.624,.02,.713,.153),clay,linen);
  },178.99,160.537,-.609,1,{w:1.89,d:.629,h:1.065});
}

// Street set
// Carved shop signs. At a distance the colour distinguishes the trades.
// Close up the silhouette identifies the service, even from a side street.
function tradeSign(g,t) {
  const m=G.m4(), hue={shop:teal,senet:indigo,bake:rose,potter:0xab5035,loom:0x884065,
    healer:0x467455,school:blue,keep:0x7e573b,mine:0x365472}[t]||teal;
  box(g,m,dark,0,.348,-.21,.106,.111,.796);
  rod(g,m,cedar,0,.637,-.539,0,.355,.031,.041);
  box(g,m,cedar,0,.367,.071,.948,.069,.078);
  for(const side of [-1,1]){
    rod(g,m,sand,side*.246,.36,.059,side*.246,.187,.055,.014);
    ball(g,m,gold,side*.433,.369,.068,.059);
  }
  const p=at(m,0,-.213,.059);
  rod(g,p,dark,0,0,-.066,0,0,.048,.429,12);
  rod(g,p,gold,0,0,.046,0,0,.063,.408,12);
  rod(g,p,hue,0,0,.062,0,0,.079,.366,12);
  const mm=at(p,0,0,.089);
  for(let i=0;i<12;i++)ball(g,p,linen,.338*cos(TAU*i/12),.338*sin(TAU*i/12),.081,.013);
  if(t==='loom'){
    for(let i=0;i<7;i++)box(g,mm,i%3?linen:gold,(i-3)*.047,-.005,.016,.041,.328,.034);
    for(const y of [-.199,.19])box(g,mm,sand,0,y,.031,.409,.053,.063);
    box(g,mm,hue,0,.014,.038,.174,.174,.035,0,.785);
    box(g,mm,gold,0,.014,.061,.084,.084,.038,0,.785);
  }else if(t==='bake'){
    ball(g,mm,gold,0,-.046,.031,.241,.132,.064);
    for(let i=-1;i<=1;i++)rod(g,mm,0x874228,i*.088-.021,-.016,.096,i*.088+.016,.044,.094,.013,5);
    for(let i=-1;i<=1;i++)rod(g,mm,linen,.075*i,.123,.015,.075*i+.027,.195,.015,.011,4);
  }else if(t==='healer'){
    for(let i=-1;i<=1;i++){
      rod(g,mm,gold,0,-.211,.024,.147*i,.142-.089*Math.abs(i),.024,.013,5);
      ball(g,mm,linen,.137*i,.146-.099*Math.abs(i),.024,.056,.105,.031,-.796*i);
    }
  }else if(t==='school'){
    box(g,mm,linen,-.033,.026,.018,.327,.315,.047,0,-.118);
    for(const s of [-1,1])rod(g,mm,gold,-.205,.165*s+.022,.031,.159,.165*s-.019,.033,.029);
    for(let i=0;i<3;i++)box(g,mm,hue,-.069,.1-i*.067,.045,.163,.018,.023,0,-.125);
    rod(g,mm,dark,.108,-.212,.076,.219,.191,.076,.026,6,.57);
  }else if(t==='potter'){
    pot(g,at(mm,0,-.21,.027,.066,.848),linen,rose);
  }else if(t==='senet'){
    box(g,mm,gold,0,-.012,.021,.451,.269,.049);
    for(let i=0;i<5;i++)for(let j=0;j<3;j++)box(g,mm,(i+j)%2?indigo:linen,(i-2)*.08,(j-1)*.08-.01,.057,.072,.071,.026);
    ball(g,mm,gold,-.122,.175,.081,.056);
    ball(g,mm,linen,.059,.175,.081,.056);
  }else if(t==='mine'||t==='keep'){
    for(let i=-2;i<=2;i++){
      const mm2=at(mm,0,-.2,.025,0,1,0,i*.34);
      rod(g,mm2,gold,0,0,0,0,.299,0,.011,5);
      ball(g,mm2,linen,0,.323,0,.037,.116,.027);
    }
  }else{
    // A balance with two suspended pans.
    rod(g,mm,linen,0,-.194,.019,0,.216,.019,.027);
    rod(g,mm,linen,-.223,.114,.031,.223,.151,.037,.021);
    box(g,mm,gold,0,-.186,.042,.216,.042,.043);
    for(const s of [-1,1]){
      for(const side of [-1,1])rod(g,mm,linen,s*.172,.132+s*.019,.031,s*.172+side*.076,-.071+s*.019,.036,.009,4);
      ball(g,mm,gold,s*.172,-.067+s*.019,.042,.101,.038,.04);
    }
  }
  for(let i=-1;i<=1;i++) {
    const x=.124*i;
    rod(g,p,gold,x,-.355,0,x,-.56+.059*Math.abs(i),0,.009,4);
    g.cyl(.014,.041,.097,6,{m:p,at:[x,-.56+.059*Math.abs(i),0],c:i===0?hue:gold});
  }
}
function grapevine(g,m) {
  box(g,m,cedar,.25,-.066,-.218,1.06,.084,.514);
  for(const x of [-.124,.634]){
    rod(g,m,cedar,x,-.372,-.312,x,-.089,-.012,.034);
    rod(g,m,leaf,x,-.024,-.334,x,.016,.083,.023);
  }
  for(let j=0;j<3;j++){
    const l=.53+.232*j;
    rod(g,m,leaf,j*.314,0,.05,j*.334-.16,-l,.061,.014,5);
    for(let i=0;i<7;i++) {
      const x=.314*j-.154*(i/7)+.077*(i%2?1:-1);
      ball(g,m,i%2?sage:0x526d37,x,-i*l/7,.047+.057*cos(i),.115,.103,.039,-.42+i%2);
    }
    if(j!==1)for(let i=0;i<8;i++)ball(g,m,i%2?0x754358:0x603e57,.31*j-.13+cos(i*2.4)*.046,-l*.818-.032*i,.137+.042*sin(i*2.4),.044);
  }
}
function wallArt(g,m,w,h,seed,dye){
  // Thin courses of pigment and reed borders below a mud plaster roof.
  for(const [dy,k,c] of [[.04,.051,linen],[.107,.081,dye],[.21,.111,sand],[.301,.069,dye]])box(g,m,c,0,h-dy,.016,2*w,.955*k,.038);
  const n=Math.floor(w*4);
  for(let j=0;j<n;j++){
    const x=(j-(n-1)/2)*.481;
    box(g,m,j%2?linen:indigo,x,h-.212,.046,.102,.102,.015,0,.785);
  }
  if(seed%3!==1){
    const x=-w+.157;
    box(g,m,dye,x,.997,.028,.241,1.94,.036);
    for(let j=0;j<6;j++)box(g,m,j%2?linen:gold,x,.219+.286*j,.053,.131,.131,.026,0,.785);
    for(const t of [-1,1])box(g,m,linen,x+t*.152,.982,.026,.043,1.96,.044);
  }
  if(seed%4===0){
    box(g,m,cedar,-w*.63,1.607,.156,.943,.092,.313);
    for(const s of [-1,1])rod(g,m,dark,-w*.63+.317*s,1.342,.043,-w*.63+.317*s,1.583,.277,.036);
    pot(g,at(m,-w*.63,1.654,.157,.03,.586),clay,teal);
    greens(g,at(m,-w*.63,1.917,.167,.03,.61),seed%8===0);
  }
}
/* w1 what hangs and leans on the wall of a house where people live: a reed mat or a dyed cloth drying on a pole, trays and a coil
   of rope on pegs, rolled mats and jars stacked in the dry. (x, y from the door's foot; nothing is deeper than .42 m.) */
function peg(g,m,x,y){rod(g,m,dark,x,y-.02,.0,x,y+.03,.13,.02);}
function drying(g,m,x,y,w,h,kind,dye){
  rod(g,m,cedar,x-w*.58,y,.1,x+w*.58,y+.015,.1,.022);peg(g,m,x-w*.45,y+.02);peg(g,m,x+w*.45,y+.02);
  const mat=kind===0;
  g.surf((u,v)=>[x+(u-.5)*w*(1-.05*v),y+.03-h*v-(mat?.02:.05)*sin(PI*u)*v,.118+(mat?.05*v*v+.012*sin(u*9+v*3):.03*sin(u*PI*7+v*.8)*(.25+.75*v)+.035*v)],mat?10:22,mat?13:7,{m,ds:true,inner:.1,j:0,
    cuv:(u,v)=>mat?(v>.93?0x9a7038:Math.round(v*13)%4===1?dye:Math.round(v*13)%2?0xd2ac68:0xbf9450)
      :(v>.86?linen:v>.76&&v<.84?gold:(u<.06||u>.94)?linen:Math.floor(v*7+.01)%3===1?G.mixHex(dye,0xffffff,.16):dye)});
  if(mat)for(let i=0;i<9;i++)box(g,m,0xa67c40,x+(i-4)*w*.103,y-h-.045,.17,.014,.1,.014);
}
function pegs(g,m,x,y,dye){
  for(const [dx,dy,r0] of [[-.34,.05,.25],[.27,-.24,.19]]){peg(g,m,x+dx,y+dy+r0*.9);
    g.lathe([[0,0],[r0*.5,.005],[r0*.9,.02],[r0,.06],[r0*.94,.064],[r0*.84,.035],[r0*.45,.02],[0,.016]],18,{m:G.m4mul(G.m4(),at(m,x+dx,y+dy,.045),G.m4trs(G.m4(),0,0,0,0,PI/2,0,1,1,1)),c:(a,b,c)=>{const q=Math.hypot(a,c)/r0;return q>.9?0x8a6234:q>.55&&q<.7?dye:0xd0a660;},j:.02});}
  peg(g,m,x+.3,y+.32);
  for(let i=0;i<4;i++)g.tube&&handle(g,m,x+.3,y+.17,.05+.018*i,.085+.012*i,.17+.008*i,.013,i%2?0xc8a870:0xb08e56,0,2*PI);
}
function rolls(g,m,x,dye){
  [[-.2,.085,1.32,.05],[.0,.1,1.08,-.06],[.2,.075,1.5,.09]].forEach(([dx,r,h,l],i)=>{const c=[0xcfa764,0xb98e4c,0xdcbc80][i];
    rod(g,m,c,x+dx,-.04,.34,x+dx+l,h,.1,r,11);for(const q of [.25,.72])rod(g,m,i===1?dye:0x8a5a30,x+dx+l*q,h*q-.02,.34-.24*q,x+dx+l*(q+.03),h*(q+.03)-.02,.34-.24*(q+.03),r+.008,11);});
}
function stack(g,m,x,dye){
  const C=[0xb5673a,0xa85a30,0xc98a58,0xbd7443],J=(X,Y,Z,k,c,rx=0)=>g.lathe([[.05,0],[.13,.05],[.205,.2],[.19,.34],[.1,.45],[.085,.5],[.115,.545],[.095,.55],[.07,.5]],14,{m:at(m,X,Y,Z,0,k,rx),c,j:.02});
  J(x-.24,-.03,.24,1,C[0]);J(x+.2,-.03,.25,1.02,C[1]);J(x-.02,.47,.22,.9,C[2]);
  g.cyl(.085,.085,.035,11,{m,at:[x-.02,.99,.22],c:dye});
}
function shade(g,m,r,width,depth,c,d){
  for(const sign of [-1,1]){
    const x=sign*width*.5;
    for(const s of [-1,1]){
      const z=s*depth*.5;
      rod(g,m,dark,x,0,z,x,3.771,z,.049);
      for(let j=0;j<3;j++)rim(g,m,x,3.472+.055*j,z,.06,.012,j%2?linen:c,7);
      ball(g,m,gold,x,3.793,z,.079,.125,.079);
    }
    rod(g,m,cedar,x,3.51,-depth*.5,x,3.51,depth*.5,.05);
    const offset=sign*(width*.5-.855);
    rod(g,m,cedar,x,3.54,0,offset,3.252,0,.021);
    for(const q of [-1,1])rod(g,m,0xc3964c,offset,3.236,0,offset+q*.213,2.286,0,.012);
    rod(g,m,0xb67536,offset,2.291,0,offset,2.344,0,.244,10);
    oilLamp(g,at(m,offset,2.346,0,sign>0?0:PI,1.604));
  }
  const h=(u,v)=>3.51-.41*sin(u*PI)-.071*sin(v*PI)+.048*sin(PI*6*v)*sin(PI*u);
  g.surf((u,v)=>[(u-.5)*width,h(u,v),(v-.5)*depth],24,17,{
    m,ds:true,cuv:(u,v)=>v<.038||v>.962||u<.02||u>.98 ? d : v<.087||v>.913||Math.abs(u-.25)<.036||Math.abs(u-.75)<.036 ? linen : c});
  for(const s of [-1,1])for(let j=0;j<18;j++){
    const u=(j+.5)/18,x=(u-.5)*width,y=h(u,0),w=width/18;
    const mm=at(m,x,y,s*depth*.5);
    const a0=[-w*.497,.014,0],b=[w*.497,-.014,0],end=[0,-.26-.067*(j%2),.046*s];
    g.tri(a0,end,b,{m:mm,c:j%3?d:linen});g.tri(b,end,a0,{m:mm,c:j%3?d:linen});
    if(j%3===0)ball(g,mm,gold,0,end[1],.046*s,.027);
  }
}
function royalPlanter(g,m) {
  // Fluted blue-green stone around a papyrus stand.
  box(g,m,0xc59e74,0,.107,0,1.298,.207,1.15);
  g.lathe([[.616,.148],[.636,.243],[.487,.294],[.657,.736],[.668,.825],[.513,.826],[0,.749]],12,
    {m,c:0xe4c593,flat:true});
  for(const y of [.238,.731,.827])rim(g,m,0,y,0,y>.3 ? .66:.632,.027,y>.8?gold:blue,12);
  for(let i=0;i<12;i++){
    const a=i*TAU/12,mm=at(m,0,0,0,a);
    const x=.332*sin(i*2.5), h=1.997+.527*cos(a*5);
    rod(g,mm,sage,0,.837,.193,x,h,.522,.023,6,.57);
    const f=at(mm,x,h,.522,a*4,.741);
    g.cyl(.14,.04,.21,9,{m:f,at:[0,.062,0],c:leaf});
    for(let k=0;k<7;k++){
      const q=k*2.4;
      ball(g,f,k%2?0x718941:0x99a343,.16*cos(q),.257,.166*sin(q),.053,.211,.07,-cos(q)*.82,q);
    }
    ball(g,f,sand,0,.312,0,.137,.054,.13);
    box(g,mm,i%2?teal:blue,0,.504,.574,.076,.431,.043,0,0,.33);
  }
  for(let i=0;i<3;i++)greens(g,at(m,.398*cos(i*2.09),.772,.321*sin(i*2.09),i*2,1.37),false);
}
function lotusFrieze(g,m,r,w,flipped){
  box(g,m,0xe4cc94,0,1.046,0,w,1.66,.044);
  for(const y of [.271,.355,1.758,1.839])box(g,m,y<1?teal:blue,0,y,.033,w,.045,.056);
  const n=Math.floor(w/1.118);
  for(let j=0;j<n;j++) {
    const x=(j-(n-1)*.5)*w/n, y=j%2?1.21:1.064;
    box(g,m,teal,x,(.42+y)*.5,.046,.043,y-.38,.041);
    ball(g,m,j%2?rose:gold,x,1.531,.043,.113,.111,.029);
    for(let i=-2;i<=2;i++){
      const a=i*.481,p=.201;
      const o=at(m,x,y,.07+.018*(2-Math.abs(i)),0,1,0,-a);
      const c=[teal,blue,gold,blue,teal][2+i];
      const v=[-.116,p,0],u=[.116,p,0];
      g.quadN([0,0,0],u,[0,.409,0],v,{m:o,c});
    }
    for(const s of [-1,1]){
      const p=at(m,x,.506,.07,0,1,0,s*.903);
      g.quadN([0,0,0],[.074,.174,0],[0,.459,0],[-.074,.174,0],{m:p,c:j%2?sage:teal});
    }
    for(const a of [-1,1])box(g,m,flipped?rose:gold,x+a*.426,1.56,.048,.08,.08,.036,0,PI/4);
  }
}
function fishRack(g,m){
  for(const s of [-1,1]){
    box(g,m,cedar,.866*s,.758,0,.072,1.515,.077);
    box(g,m,dark,.866*s,.063,0,.11,.122,.706);
  }
  box(g,m,dark,0,1.413,0,1.98,.083,.071);
  for(let j=0;j<7;j++){
    const x=(j-3)*.21, h=.941+.07*cos(j*1.14), c=j%2?0x72919a:0x657379;
    const q=at(m,x,h,0,.29*sin(j*2),1+.12*sin(2*j),0,.084*sin(j*2));
    rod(g,m,sand,x,1.416,0,x,h+.183,.026,.011,4);
    ball(g,q,c,0,0,0,.077,.226,.047);
    ball(g,q,linen,.024,0,.016,.041,.158,.036);
    ball(g,q,soot,0,-.141,.042,.013);
    for(const s of [-1,1])ball(g,q,c,s*.034,.246,0,.029,.079,.016,-s*.58);
  }
  basket(g,at(m,.431,0,.341,.54,.827),'empty');
}
function streetGoods(g,m,r,kind){
  carpet(g,m,2.77,1.61,kind===0?0x934639:teal);
  for(let i=0;i<3;i++){
    const p=at(m,(i-1)*.792,.045,.113*cos(i*2),.19*i,1.01+.11*r());
    if(kind===0)basket(g,p,['date','fruit','wheat'][i]);
    if(kind===1) {
      pot(g,p,[0x8f4630,clay,0xcc8e56][i],i%2?teal:linen);
      if(i!==1)greens(g,at(p,0,.463,0,.176,.91),true);
    }
  }
}
function jar(g,m,key='water',pigment=clay,dye=rose){
  const {h,r,lip,profile}=G.Vessels[key];
  g.lathe(profile,24,{m,c:pigment,j:.012});
  rim(g,m,0,h*.98,0,lip*1.016,.0037,dye,24);
  const i=key==='water'?4:key==='boat'?4:key==='store'?5:3;
  const y=profile[i][1];
  for(const d of [-1,1])rim(g,m,0,y+.038*h*d,0,r*.998,h*.012,dye,24);
  if(key==='boat'){
    // Reed boats with a little awning, oars and ripples incised around the belly.
    for(let j=0;j<3;j++){
      for(let k=-6;k<=6;k++){
        const u=k/6,b=at(m,0,y,0,j*TAU/3+u*.773);
        box(g,b,dye,0,h*(.074+.065*u*u),r*.993,.022,.006,.004,0,-.27*u);
        if(k%2===0)box(g,b,dye,0,h*(.082+.049*u*u),r*.994,.004,.034,.004,0,-.34);
        box(g,b,dye,0,h*(-.092+.02*sin(k*1.37)),r*.991,.021,.004,.005,0,-.42*cos(k*1.37));
      }
      const b=at(m,0,y,0,j*TAU/3);
      box(g,b,dye,0,h*.17,r*.97,.068,.009,.004);
      for(const d of [-1,1])box(g,b,dye,d*.023,h*.129,r*.98,.004,.023,.004);
    }
  }else if(key==='spout'){
    rod(g,m,pigment,.048,.05,0,.085,.096,0,.013,12,.68);
    rod(g,m,soot,.083,.094,0,.0858,.097,0,.006,10);
    handle(g,m,-.06,.071,0,.026,.022,.005,dye,.75,4.6);
  }
}
function woven(g,m,lidded=false) {
  const form=G.Collection[lidded?'basket':'basket2'], h=form.h,r=form.d*.5;
  g.lathe([[r*.73,0],[r*.818,h*.05],[r*.96,h*.3],[r,h*.934],[r*.94,h],[r*.86,h*.904],[r*.72,h*.41],[0,h*.326]],20,{m,c:sand});
  for(let i=0;i<9;i++){
    const rr=r*(.81+.16*Math.min(1,i/2)+.004*i);
    rim(g,m,0,h*(.073+.113*i),0,rr,.0032,i%4===2?cedar:0xe1b775,20);
  }
  for(let i=0;i<20;i++){
    const b=at(m,0,0,0,i*TAU/20);
    rod(g,b,0xca904a,0,.022,r*.92,.006,.101,r,.0019,4);
  }
  if(lidded){
    const a=G.Collection.lid, b=a.d*.5;
    g.lathe([[b*.94,h-.005],[b,h],[b*.974,h+a.h*.6],[b*.849,h+a.h*.9],[0,h+a.h]],20,{m,c:0xdca869});
    rim(g,m,0,h+.006,0,b,.004,cedar,20);
    handle(g,m,0,h+a.h,0,.018,.013,.004,cedar);
  }else{
    for(let i=0;i<7;i++){
      const t=i*TAU/6, b=at(m,0,0,0,t),z=i===6?0:.04;
      g.lathe([[.013,.045],[.022,.09],[.02,.128],[.012,.166],[.004,.18],[0,.18]],10,
        {m:b,at:[0,i===6?.019:0,z],rx:i===6?0:.116,c:[0xc77834,0xd98f42,0xe5a651][i%3]});
    }
  }
}
const yard=G.BakeYard;
const furnaces=[[1.852,-1.104,1.03],[.444,-1.174,.881]];
E.stations.push({id:'ovenCity',type:'fire',oven:true,x:yard.x-1.85,z:yard.z+1.02,r:2.13,
  on:()=>game.P.z<yard.z+1.853 && game.P.x>yard.x-yard.width*.5+.16});
function breadHouse(g,m,r) {
  const w=yard.width,d=yard.depth,h=yard.height, plaster=0xe3be88;
  // A low open court in the scale of the museum model. The workman's
  // actual moving trough belongs to the baker, so leave an aisle for it.
  box(g,m,plaster,0,h/2-.071,-d/2+.139,w,h+.174,.273);
  box(g,m,0xc0864b,0,h,-d/2+.135,w+.069,.106,.338);
  box(g,m,teal,0,h-.168,-d/2+.282,w,.087,.031);
  box(g,m,rose,0,h-.264,-d/2+.282,w,.048,.034);
  for(let i=-12;i<=12;i++)box(g,m,i%2?sand:teal,.222*i,h-.391,-d/2+.287,.119,.115,.026,0,PI/4);
  for(const s of [-1,1]){
    const x=s*(w*.5-.112);
    box(g,m,plaster,x,.309,0,.234,.945,d);
    box(g,m,0xc38a58,x,.807,0,.262,.076,d+.011);
    box(g,m,plaster,x,1.123,-1.357,.239,.68,1.362);
    box(g,m,0xca9259,x,1.479,-1.368,.286,.079,1.429);
  }
  // Pole and rush shade on the kneading side. Alternating woven bands.
  for(const x of [-2.654,.116]){
    for(const z of [-1.791,1.922]){
      rod(g,m,cedar,x,0,z,x,2.698,z,.063,9);
      for(let j=0;j<3;j++)rim(g,m,x,2.281+.037*j,z,.069,.016,sand);
    }
    rod(g,m,dark,x,2.423,-2.127,x,2.568,2.092,.065,8);
  }
  for(let i=0;i<=5;i++)rod(g,m,cedar,-2.91,2.485+i*.029,-1.936+i*.761,.331,2.485+i*.029,-1.936+i*.761,.044);
  for(let i=0;i<48;i++){
    const x=-2.821+i*.0658;
    rod(g,m,[0xd7aa68,0xdca863,0xb4804c,0xe2bd7c][i%4],x,2.539,-2.13,x,2.697,2.13+r()*.06,.034,5);
  }
  const sail=(u,v)=>[-2.86+u*3.18,2.66-.067*sin(PI*u)-v*(.294+.049*sin(PI*5*u)),2.093+.031*sin(24*u)];
  g.surf(sail,40,8,{m,ds:true,cuv:(u,v)=>v>.77&&v<.98?amber:(u<.09||u>.91?rose:teal)});
  for(let j=0;j<9;j++) {
    const [x,y,z]=sail((j+.53)/9,1);
    rod(g,m,linen,x,y+.016,z,x-.023,y-.118,z+.012,.012);
    ball(g,m,j%2?rose:gold,x-.026,y-.124,z+.012,.029,.051,.031);
  }
  for(const [x,z,k] of furnaces){
    const b=at(m,x,0,z,0,k);
    g.lathe([[.658,-.062],[.655,.113],[.605,.838],[.564,1.039],[.503,1.136],[.354,1.213],[.287,1.231],[.251,1.126],[0,1.04]],24,{m:b,c:0x955137,j:.036});
    g.lathe([[.587,.959],[.572,1.047],[.508,1.148],[.354,1.221],[.286,1.246],[.241,1.191],[.241,1.044],[0,1.035]],24,{m:b,c:0x543830,j:.051});
    for(let i=0;i<3;i++)rim(g,b,0,.093+i*.352,0,.651-i*.024,.025,0xc38750,22);
    for(let i=0;i<12;i++) {
      const a=PI*i/11;
      box(g,b,i%2?0xb9693d:0xc37b42,.309*cos(a),.249+.299*sin(a),.596,.106,.129,.153,0,a-PI/2);
    }
    ball(g,b,soot,0,.279,.619,.286,.269,.054);
    for(let i=0;i<7;i++) {
      const x=.056*i-.177;ball(g,b,i%2?0xf69237:0xb14622,x,.165,.667,.063,.039,.034);
    }
    for(const s of [-1,1])rod(g,b,dark,s*.181,.095,.937,s*.069,.211,.627,.053,7);
  }
  // Stacked kindling and an ash rake in the cool corner.
  for(let i=0;i<10;i++) {
    const x=2.087+.128*(i%4), y=.071+.114*Math.floor(i/4);
    rod(g,m,i%3?dark:cedar,x,y,.607,x+.026,y,1.4+.19*r(),.066,7,.78);
  }
  rod(g,m,cedar,2.431,.033,.492,2.628,1.588,-.09,.033);
  ball(g,m,cedar,2.569,1.382,-.059,.042,.252,.183,-.08);
  // Baking board, water for the dough, and a basket of cooling loaves.
  box(g,m,0xc78f60,-1.754,.326,-1.28,1.456,.856,.754);
  box(g,m,cedar,-1.754,.78,-1.28,1.584,.077,.815);
  box(g,m,linen,-1.754,.821,-1.28,.752,.013,.782);
  box(g,m,linen,-1.754,.67,-.882,.758,.306,.017);
  for(const i of [0,1,2])box(g,m,i%2?teal:rose,-1.754,.557+i*.034,-.865,.758,.016,.019);
  jar(g,at(m,-2.274,.826,-1.474,-.3),'boat',0xe2ad77,0x8b4430);
  jar(g,at(m,-2.287,.826,-1.172,.1),'water',0xa35c45,linen);
  jar(g,at(m,-1.248,.826,-1.399,.39),'store',0xc87a47,indigo);
  jar(g,at(m,-1.189,.826,-1.098,-.45),'spout',ochre,0x6e4030);
  woven(g,at(m,-1.878,.833,-1.254,.46));
  woven(g,at(m,-1.552,.833,-1.184,.28),true);
  for(let i=0;i<5;i++) {
    const a=i*2.4;
    ball(g,m,i%2?0xe3ac54:0xc58040,-1.791+.207*cos(a),.859+.007*i,-1.393+.121*sin(a),.128,.045,.086,.01,a);
  }
  basket(g,at(m,-2.201,.031,-.362,.32,.947),'wheat');
  mill(g,at(m,-2.192,.008,.449,.13,1.089));
  const sales=at(m,-1.723,0,1.511);
  for(const x of [-.609,.609])box(g,sales,dark,x,.318,0,.098,.733,.431);
  box(g,sales,cedar,0,.723,0,1.521,.131,.596);
  box(g,sales,rose,-.286,.791,0,.738,.021,.605);
  for(let i=0;i<4;i++)woven(g,at(sales,-.49+.314*i,.808,i%2?.09:-.054,i*.57),i===2);
  for(let j=0;j<4;j++){
    const b=at(sales,.489,.823+.04*j,.019,j*.782);
    ball(g,b,0xd4934c,0,0,0,.164,.036,.124);
    for(let i=-1;i<=1;i++)rod(g,b,sand,-.05,.033,-.015+i*.046,.063,.033,.016+i*.046,.005);
  }
  for(let i=0;i<5;i++){
    const b=at(m,-2.45+i*.399,2.42,-1.262,i*PI*.34);
    rod(g,b,sand,0,0,0,0,-.247-i*.033,0,.008);
    for(let j=0;j<5;j++){
      const k=at(b,0,-.199-i*.033,0,1.247*j);
      rod(g,k,leaf,0,0,0,.052,-.221,0,.009);
      ball(g,k,i%2?sage:0x8f6032,.067,-.223,0,.049,.106,.026,.246);
    }
  }
}
let lastSmoke=0,ground=0;
function bakeYard(W){
  const {x,z,width:w,depth:d,height:h}=yard;
  ground=W.heightAt(x,z); lastSmoke=0;
  W.place(breadHouse,x,z,{ry:PI,detail:true,col:null});
  const col=(u,v,w,d,h,cam=false)=>W.addCol({x:x-u,z:z-v,w,d,cam,y0:ground-.16,y1:ground+h});
  col(0,-d*.5+.139,w,.278,h,true);
  for(const s of [-1,1]){
    col(s*(w*.5-.112),0,.234,d,.811);
    col(s*(w*.5-.112),-1.357,.234,1.363,1.49);
    W.addCol({x:x-.116,z:z-s*1.867,r:.075,h:2.713});
  }
  for(const [u,v,k] of furnaces)W.addCol({x:x-u,z:z-v,r:.638*k,h:1.231*k});
  col(-1.754,-1.28,1.525,.778,.824);
  col(-1.723,1.511,1.512,.594,.816);
  col(-2.192,.037,.579,1.494,.363);
  col(2.278,1.055,.521,1.079,.363);
  W.addCover(x+1.266,z,3.156,4.09,0,ground+2.59);
}
function flare(g){
  // Curved tips with a cooler red edge under a honey-coloured heart.
  for(const side of [-1,0,1]){
    const x=side*.024;
    g.surf((u,v)=>{
      const a=u*TAU,r=.031*Math.pow(1-v,.81)*(.67+.41*sin(v*PI));
      return [x+r*cos(a)+v*v*(.017*side+.024*sin(v*6)),(.114-.033*Math.abs(side))*v,.025*side+r*sin(a)];
    },8,8,{cuv:(u,v)=>v>.83?0xcc3510:v>.55?0xf55e12:v>.29?0xff9d25:0xffcf71,ds:true});
  }
}
function bakeFire(list,C,s,t){
  const hr=s.time%24;
  if(hr<4.55||hr>19.6||Math.hypot(C.x-yard.x,C.z-yard.z)>68)return;
  const fx=game.FX, puff=lastSmoke>t||t-lastSmoke>.143;
  if(puff)lastSmoke=t;
  const [dx,dz]=G.Stalk?.wind||[.905,.425],breeze=.31*(G.Weather?.cur?.wind||.2);
  for(const [u,v,k] of furnaces){
    const x=yard.x-u,z=yard.z-v;
    if(puff && fx.list.length<fx.max-128){
      fx.list.push({x:x+.048*sin(t*5),z,y:ground+1.111*k,vx:breeze*dx+.038*sin(t*2),vy:.882+.12*sin(t*4+x),
        vz:breeze*dz,life:4.327,t:0,size:.392+.083*cos(t*8),c:[.817,.762,.691],g:-.096,drag:.025,a:.159});
    }
    if(Math.abs(C.z-z)>26)continue;
    if(G.Fire?.mouths&&G.GFX?.on&&G.GFX.flame){ G.Fire.mouths.push([x,ground+k*.12,z-.69*k,.19*k]);continue; } // (the same living flame as every other fire, js/firesim.js)
    for(let j=-1;j<=1;j++) {
      const m=G.m4trs(G.m4(),x+j*.083*k,ground+k*.152,z-.672*k,t*2+j,.084,.19*sin(9*t+u+j),1.06*k,(j?1.22:1.957)*k*(1+.31*sin(13*t+x+j*4)),1.04*k);
      list.push({mesh:H.mk('ovenFlame',flare),m,shadow:false,emis:[.98,.207,.021]});
    }
  }
}
function egypt(W){
  bakeYard(W);
  function place(fn,x,z,ry,args=[],col=null,dy=0){
    W.place(fn,x,z,{ry,args,detail:true,col,dy});
  }
  for(const [x,z,w,d,c,tr] of [
    [-22,-76,8,2.596,0xa44040,0xc89241],[-22,-66,8,2.596,0x2c6f77,sand],
    [-8,124,4.614,3.274,0xa45035,gold],[-8.5,110,5.244,2.871,indigo,clay]
  ]){
    place(shade,x,z,0,[w,d,c,tr]);W.addCover(x,z,w,d,0,W.heightAt(x,z)+3.327);
    if(z>0){
      for(const s of [-1,1]){
        place(streetGoods,x+s*1.614,z,PI/2,[s===1?1:0],{w:2.12,d:.81,h:.577},.052);
        for(const j of [-1,1])W.addCol({x:x+s*w/2,z:z+j*d/2,r:.057,h:3.56});
      }
    }
  }
  // v58z the goods stand behind the sellers (market.js: 1.6 m behind the stall's middle), not on their feet
  place(streetGoods,-28.55,-76.1,1.56,[0],{w:2.116,d:.86,h:.492},.047);
  place(streetGoods,-28.6,-66.09,1.57,[1],{w:2.311,d:.92,h:.638},.051);
  place(fishRack,-16.78,-66,1.57,[],{w:1.72,d:.164,h:1.431});
  place(grainStore,-15.33,-76.05,1.57,[],{w:2.58,d:1.146,h:1.174});
  place(wellSet,-21,-90,.05);
  for(const s of [-1,1]){
    for(const [dx,z] of [[5.166,-135.651],[10.189,-140.3],[5.32,-149.94],[5.32,-163.32]])
      place(royalPlanter,-30+s*dx,z,0,[],{r:.587,h:.879});
    place(lotusFrieze,-30+s*15.912,-141.43,0,[11.1,s>0]);
  }
  // Model each type once. A street of traders reuses the same geometry.
  for(const v of H.allV()) if(!v.retreat)v.homes.forEach((_,i)=>{
    const d=H.door(v,i), r=H.doors.threshold(d);
    if(!r)return;
    const desc=H.describe(v,i), seed=Math.abs(Math.round(r.x*31+r.z*17));
    const m=T(r.x,r.floor-.13,r.z,r.a), pigment=[teal,blue,rose,0xad7337][seed%4];
    const sig=desc.kind==='private' ? null : desc.t;
    if(sig)signs.push({m:at(m,Math.min(1.557,r.w-.53),1.93,.644),t:sig,seed});
    if(seed%4!==2 || sig)W.place((g,b)=>wallArt(g,b,r.w,r.height,seed,pigment),
      r.x,r.z,{y:r.floor-.13,ry:r.a,detail:true,col:null});
    if(!G.GFX||G.GFX.worn!==0){
      const y=r.floor-.13, gr=u=>{const c0=Math.cos(r.a),s0=Math.sin(r.a);return Math.max(-.6,Math.min(.06,W.heightAt(r.x+c0*u+s0*.26,r.z-s0*u+c0*.26)-y));};
      const hs=(Math.imul(seed+11,2654435761)>>>0)/4294967296, k=Math.floor(hs*3), k2=Math.floor(hs*31)%3, dye=[rose,teal,0xc07a2c,indigo,0x9c3f52][Math.floor(hs*97)%5], xl=-Math.max(1.12,r.w*.56), xr=Math.min(1.5,r.w-.62);
      W.place((g,b)=>{
        const low=at(b,0,gr(xl),0);
        if(k===0)rolls(g,low,xl,dye);else if(k===1)stack(g,low,xl,dye);else drying(g,b,xl,1.52,Math.min(1,r.w-.95),1.08,0,dye);
        if(!sig&&r.w>1.9){ if(k2===0)pegs(g,b,xr,1.62,dye);else drying(g,b,xr,2.16,Math.min(1.25,r.w-.9),1.28,k2===1?1:0,dye); }
      },r.x,r.z,{y,ry:r.a,detail:true,col:null});
    }
    if(seed%3!==2)lofts.push({m:at(m,seed%2 ? .815:-1.398,r.height+.12,.297),seed});
  });
}
function streets(list,C,t) {
  for(const q of signs) {
    const m=q.m;
    if(Math.hypot(m[12]-C.x,m[14]-C.z)>33)continue;
    list.push({mesh:H.mk('tradeSign:'+q.t,g=>tradeSign(g,q.t)),m,outline:true});
  }
  for(const q of lofts){
    const m=q.m;
    if(Math.hypot(m[12]-C.x,m[14]-C.z)>22)continue;
    list.push({mesh:H.mk('grapevine',g=>grapevine(g,G.m4())),m,shadow:false});
  }
}

// Courtyard doves keep their feet on the ground until disturbed. The
// direction of the first arc is away from the player and the landing area
// must be clear before they fold their wings and resume pecking.
const flocks=[
  [179.19,147.86,3], [162.58,151.88,2],
  [-21.268,-71.206,4], [-23.718,-86.422,3], [-27.85,-132.508,3],
  [-9.732,121.841,3],[-136.606,-41.328,3]
].map(([x,z,count],ix)=>({x,z,ix,birds:Array.from({length:count},(_,i)=>({
  bx:x+.787*cos(ix+2.47*i),bz:z+.539*sin(ix+2.47*i),seed:3.154*ix+4.603*i,
  i,launch:null,clock:0,phase:0,angle:i*1.582,model:G.m4()
}))}));
function scatter(f,p,t){
  const ang=Math.atan2(f.x-p.x,f.z-p.z);
  for(const b of f.birds) {
    b.launch=t+b.i*.078;
    b.start=ang+(b.i-(f.birds.length-1)*.5)*.327;
    b.turn=b.land=6.86+b.i*.74;
  }
  game.sfx('flap',{vol:.48,x:f.x,z:f.z});
}
const prevSkin=E.skinned;
E.skinned=function(list,s,g,t) {
  if(prevSkin)prevSkin.apply(this,arguments);
  if(!G.AB.dove || game.mode!=='play' || !s || game.cineOn || s.step==='p_dream' || g.CAM.x>1500 ||
    s.time%24<5.49 || s.time%24>18.86)return;
  const P=game.P, W=game.W();
  for(const f of flocks){
    const dist=Math.hypot(f.x-P.x,f.z-P.z);
    if(dist>26 && Math.hypot(f.x-g.CAM.x,f.z-g.CAM.z)>24)continue;
    if(!f.birds.some(b=>b.launch!==null) && dist<(P.ride || P.spd>3?3.93:P.crouch?1.12:2.087)
       && Math.abs(P.y-W.heightAt(f.x,f.z))<1.7)scatter(f,P,t);
    for(const b of f.birds) {
      if(!b.rig){
        b.rig=new G.Rig(G.AB.dove);
        b.sk={mesh:game.animalMesh('dove','plain'),bones:b.rig.bones,outline:false,bs:[0,0,0,.84]};
      }
      const dt=Math.max(0,Math.min(t-b.clock,.09)),sd=b.seed;
      b.clock=t;
      let sec=b.launch===null?-1:t-b.launch;
      if(sec>=b.land-2.02 && dist<3.61)b.land+=b.turn;
      if(sec>=b.land){b.launch=null;sec=-1;}
      let x=b.bx,z=b.bz,y=W.heightAt(x,z),yaw=b.angle,lean=0,bank=0,fly=sec>=0;
      const A={seed:sd,phase:b.phase,fly,speed:0};
      if(fly){
        const v=sec/b.turn;
        const a=TAU*v,rad=4.27+.286*b.i;
        const dx=rad*(sin(b.start+a)-sin(b.start)),dz=rad*(cos(b.start+a)-cos(b.start));
        x-=dz;z+=dx;
        yaw=b.start+a;
        const rise=1-(1-Math.min(1,sec/1.93))**2;
        const fall=1-(1-Math.min(1,Math.max(0,(b.land-sec)/2.01)))**2;
        y+=Math.min(rise,fall)*(6.82+b.i*.58+.37*sin(sd+t*1.47));
        bank=rise*fall*.33;lean=-.392*(1-rise)+.23*(1-fall);
        A.glide=rise*fall>.95 && sin(t*1.91+sd)>.1;
        A.speed=3.8;
      }else{
        const step=sin(t*.93+sd);
        b.angle=yaw=sd+.625*sin(t*.55+sd);
        const m=.124*Math.max(0,step);
        x+=m*sin(yaw);z+=m*cos(yaw);y=W.heightAt(x,z);
        A.graze=step<.018; A.speed=step>.12 ? .114:0;
        b.phase+=A.speed*dt*11;
      }
      if(!b.sk.mesh || Math.hypot(x-g.CAM.x,y-g.CAM.y,z-g.CAM.z)<.66)continue;
      G.animAnimal(b.rig,A,t);
      b.rig.update(G.m4trs(b.model,x,y,z,yaw,lean,bank,1.13,1.13,1.13));
      Object.assign(b.sk.bs,{0:x,1:y+.235,2:z});
      list.push(b.sk);
    }
  }
};

const build=E.build;
E.build=function(W){
  const ret=build.apply(this,arguments);
  for(const f of flocks)for(const b of f.birds){b.rig=b.sk=null;b.launch=null;b.clock=b.phase=0;}
  lampLights.length=lofts.length=signs.length=0;
  W._defer.push(()=>{canaan(W);outside(W);egypt(W);});
  return ret;
};
G.Light?.add(push=>{
  if(game.EP()!==E)return;
  const h=game.S().time%24;
  if(h>4.55&&h<19.6)push(yard.x-1.35,ground+.443,yard.z+.143,3.613);
  for(const m of lampLights)push(m[12],m[13]+.111,m[14],4.85);
});
function fire(g){g.sph(.039,6,4,{s:[1,1.62,1],c:0xffbb4d});}
const dyn=E.dyn;
E.dyn=function(list,s,g,t){
  dyn.apply(this,arguments);
  const C=game.cineCam || game.CAM;
  if(C.x>1500 || game.mode!=='play')return;
  streets(list,C,t);
  bakeFire(list,C,s,t);
  const night=s.time%24<6.82 || s.time%24>17.61;
  if(G.Fire)G.Fire.wicks=night?lampLights:null;
  if(night) for(const m of lampLights){
    if(Math.hypot(C.x-m[12],C.z-m[14])>32)continue;
    const k=.95+.08*sin(t*11+m[14]);
    list.push({mesh:H.mk('wick',fire),m:at(m,0,.01,0,0,k,0,.18*sin(m[14]+t*6)),shadow:false,emis:[1.85,1,.29]});
  }
};
})(window.G);
