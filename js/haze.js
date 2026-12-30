/* Dust in light. A continuous soft cross section in the additive pass,
   depth tested against the world, with a separate spill on the surface. */
'use strict';
(function(G){
const {sin,cos,hypot,atan2,max,min,PI,exp}=Math;
const cache=Object.create(null);
let halo,mist,point;
function mesh(profile,cols,rows){
  const g=new G.GB(912);
  function put(i,j){
    const [x,y,a]=profile(i/cols,j/rows);
    g.d.push(x,y,0,0,0,1,1,1,1,a,0);
  }
  for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
    put(i,j);put(i+1,j);put(i+1,j+1);
    put(i,j);put(i+1,j+1);put(i,j+1);
  }
  return G.R.mesh(g);
}
function setup(){
  halo=mesh((u,v)=>{
    const a=u*2*PI,r=v*v;
    return [cos(a)*r,sin(a)*r,(1-r*r)**2*exp(-3.35*r)];
  },23,10);
  point=mesh((u,v)=>[cos(2*PI*u)*v,sin(2*PI*u)*v,(1-v)**3],7,3);
  mist=mesh((u,v)=>{
    const d=2*u-1;
    const end=min(1,v*9,(1-v)*7),k=end*end*(3-2*end);
    const width=.62+.38*v;
    const w=sin(6*v+.32)*.042;
    return [(d+w)*width,v,k*exp(-5.25*d*d)*(1-d*d)**2*(1-.42*v)];
  },16,18);
}
function entry(bank,i,shape,color,alpha){
  const o=bank[i]||(bank[i]={m:G.m4(),color:[1,1,1,1]});
  o.mesh=shape;
  for(let k=0;k<3;k++)o.color[k]=color[k];
  o.color[3]=alpha;
  return o;
}
const warm=[1,.786,.447],cool=[.518,.723,1];
G.Haze={warm,cool,
  // A is the aperture. B is where the light lands. Only the mirror
  // and dream markers have a glowing endpoint above the ground.
  draw(list,id,A,B,r,c,intensity,t,options={}){
    if(!(intensity>.002))return;
    if(!halo)setup();
    const cam=G.Game.scene.cam;
    const bank=cache[id]||(cache[id]=[]);
    const [x,y,z]=A,a=B[0]-x,b=B[1]-y,d=B[2]-z;
    const len=hypot(a,b,d);
    if(len<.01)return;
    const vx=cam[0]-x,vy=cam[1]-y,vz=cam[2]-z;
    const u=max(0,min(1,(vx*a+vy*b+vz*d)/(len*len)));
    const dist=hypot(vx-u*a,vy-u*b,vz-u*d);
    const fade=min(1,dist/(.84*r))**2;
    const q=intensity*(.965+.035*sin(1.28*t+y));
    let i=0;
    const glow=(x,y,z,w,h,k,ground=false,shape=halo)=>{
      const dx=cam[0]-x,dy=y-cam[1],dz=cam[2]-z;
      const o=entry(bank,i++,shape,c,q*k);
      G.m4trs(o.m,x,y,z,ground?(options.yaw||0):atan2(dx,dz),
        ground?-PI/2:atan2(dy,hypot(dx,dz)),0,w,h,1);
      list.push(o);
    };
    if(!options.noSource)glow(x,y,z,r*1.55,r*(options.tall||1.45),1.33);
    if(!options.noSpill)glow(...B,r*1.43,r*(options.length||1.98),.77,true);
    glow(B[0],B[1]+.081,B[2],r,r*.52,options.hot?.88:.21);
    // Project the width perpendicular to both the sight line and the light.
    // Looking up the axis sees the soft aperture instead of a hard plane.
    const cx=b*vz-d*vy,cy=d*vx-a*vz,cz=a*vy-b*vx,L=hypot(cx,cy,cz);
    if(L<.001||fade<.002)return;
    const X=cx/L,Y=cy/L,Z=cz/L;
    const slope=min(1,L/(len*max(.1,hypot(vx,vy,vz)))*4.8);
    for(let j=0;j<3;j++){
      const w=r*[1.31,.53,.231][j],off=j===0?0:r*(j===1?-.103:.137);
      const o=entry(bank,i++,mist,c,q*fade*slope*[.308,.114,.074][j]);
      const m=o.m;
      m[0]=X*w;m[1]=Y*w;m[2]=Z*w;m[3]=0;
      m[4]=a;m[5]=b;m[6]=d;m[7]=0;
      m[8]=m[9]=m[11]=0;m[10]=m[15]=1;
      m[12]=x+X*off;m[13]=y+Y*off;m[14]=z+Z*off;
      list.push(o);
    }
    if(options.still||dist>r*8+9)return;
    const count=G.Game.COARSE?7:12;
    for(let j=0;j<count;j++){
      const phase=j*2.399+.018*x,f=.07+.86*((j*.618+t*.014)%1);
      const pulse=sin(PI*((f-.07)/.86))**2;
      const w=(.017+.013*cos(j))*(1+.12*sin(phase+t));
      const dx=r*.285*cos(phase+.29*t),dz=r*.246*sin(.34*t+phase);
      const px=x+f*a+dx,py=y+f*b+.052*sin(phase+t),pz=z+f*d+dz;
      if(hypot(px-cam[0],py-cam[1],pz-cam[2])>.85)
        glow(px,py,pz,w,w,(.93+.38*sin(t*1.57+phase))*pulse*fade,false,point);
    }
  }
};
})(window.G);
