/* 약속의 길 · 나뭇결과 이삭
   One cutout atlas. Only tree crowns turn to face the camera. Grain, dry
   grass and the divided palm leaves stay attached to their stalks in 3D. */
'use strict';
((G)=>{
const A=G.Botany={}, {rng,clamp,mixHex,hexRGB}=G, {cos,sin,PI,hypot,sqrt}=Math, TAU=2*PI;
A.atlas=(ctx,C)=>{
  const r=rng(15428),x=ctx;
  function grey(v){return 'rgb('+clamp(Math.round(255*v),6,255)+',0,0)';}
  function cell(id,draw){
    x.save();x.translate((id%2)*C,(id>>1)*C);x.scale(C,C);
    x.beginPath();x.rect(.006,.006,.988,.988);x.clip();
    x.lineCap='round';x.lineJoin='round';draw();x.restore();
  }
  function pen(a,b,c,d,e,f,w,v){
    x.beginPath();x.moveTo(a,b);x.quadraticCurveTo(c,d,e,f);x.lineWidth=w;x.strokeStyle=grey(v);x.stroke();
  }
  function lance(a,b,c,d,e,f,w,v,vein=false){
    const dx=e-a,dy=f-b,l=hypot(dx,dy)||1,ox=-dy/l*w,oy=dx/l*w;
    x.beginPath();x.moveTo(a,b);x.quadraticCurveTo(c+ox,d+oy,e,f);
    x.quadraticCurveTo(c-ox,d-oy,a,b);x.fillStyle=grey(v);x.fill();
    x.beginPath();x.moveTo(a,b);x.quadraticCurveTo(c+ox,d+oy,e,f);x.quadraticCurveTo(c,d,a,b);
    x.fillStyle=grey(v+.107);x.fill();
    if(vein){
      pen(a,b,c,d,.94*e+.06*a,.94*f+.06*b,.0022,v+.21);
      for(let j=1;j<=3;j++){
        const t=j*.19,px=a+dx*t,py=b+dy*t;
        pen(px,py,px+dx*.142+ox*.22,py+dy*.142+oy*.22,px+dx*.21+ox*.39,py+dy*.21+oy*.39,.0011,v+.156);
      }
    }
  }
  // Branches break up into smaller sprays. A few leaves turn a pale back
  // to the sun. Silhouette cuts, stem, folded blade and veins at close range.
  for(const id of [0,1,2,3,6])cell(id,()=>{
    const fine=id===3,olive=id===1||id===6, oak=id===2, len=olive?.108:fine?.071:oak?.144:.105;
    const width=fine?.27:olive?.305:oak?.67:.56;
    const n=fine?23:olive?18:oak?12:15;
    for(let branch=0;branch<n;branch++){
      const a=branch*2.39996+r()*.37,co=cos(a),si=sin(a),R=.259+.127*r(),u=.5+co*R,v=.5+si*R;
      const arc=(r()-.5)*.21,base=.432+.143*si;
      const X=t=>.5+co*t*R+si*t*(1-t)*arc,Y=t=>.5+si*t*R-co*t*(1-t)*arc;
      pen(.5,.5,.5+.5*(R*co+si*arc),.5+.5*(R*si-co*arc),u,v,.0047,.21);
      for(let j=0;j<8;j++){
        const t=.055+.114*j,x0=X(t),y0=Y(t);
        for(let side=-1;side<=1;side+=2){
          if(!fine&&r()<.11)continue;
          const h=a+side*(.27+.91*r())-.18, L=len*(.68+.63*r()), W=L*width*(.81+.31*r());
          const dx=L*cos(h),dy=L*sin(h),k=(r()-.5)*.45;
          const q=base+.39*(r()-.5)+.09*(1-t);
          const bx=x0+dx*.09,by=y0+dy*.09;
          pen(x0,y0,bx,by,bx+dx*.1,by+dy*.1,.0026,q-.21);
          lance(bx,by,bx+dx*.47+dy*k,by+dy*.47-dx*k,bx+dx,by+dy,W,q,!fine);
          if(oak)lance(bx+.2*dx,by+.2*dy,bx+dx*.46+dy*.09,by+dy*.46-dx*.09,bx+dx*.77,by+dy*.77,W*1.34,q+.03);
        }
      }
      const k=len*(.6+.39*r());
      lance(X(.95),Y(.95),u+.47*k*co,v+.42*k*si,u+k*co,v+k*si,k*width,base+.08);
    }
  });
  // A single ripe ear. Embossed husks alternate left and right. Each awn
  // follows its own curve, with the more delicate ones trailing at the tip.
  cell(4,()=>{
    const spine=t=>.48+.038*sin(3*t)-.036*t;
    pen(.48,.996,.55,.68,.47,.153,.052,.32);
    pen(.494,.992,.54,.61,.476,.157,.014,.73);
    for(let j=0;j<13;j++){
      const t=j/13,y=.925-.674*t, w=(.22-.084*t)*(.92+.12*r()),h=.125+.015*r();
      for(const side of [-1,1]){
        const sy=y+(side<0?.022:0),u=spine(t),dx=(w+r()*.052)*side,v=.32+r()*.25;
        const lx=u+dx, ly=sy-h;
        pen(lx,ly,lx+.073*side,ly-.12,lx+(.069+.08*r())*side,Math.max(.011+.033*r(),ly-.21-r()*.144),.009+r()*.006,v+.15);
        lance(u-side*.018,sy,u+dx*.77,sy-h*.37,lx,ly,.089,v);
        lance(u,sy-.013,u+dx*.5,sy-h*.59,lx,ly,.039,v+.27);
        pen(u+.011*side,sy-.012,u+dx*.66,sy-h*.38,lx,ly,.0047,v+.37);
      }
      lance(spine(t)-.033,y,spine(t)+.029,y-h*.6,spine(t)+.016,y-h,.067,.51+r()*.16);
    }
    for(let j=0;j<7;j++){
      const dx=(j-3)*.036;
      lance(.475,.267,.473+dx,.13,.467+dx*1.64,.011+.042*r(),.026,.58+.31*r());
    }
  });
  cell(5,()=>{
    for(let i=0;i<56;i++){
      const s=2*r()-1,l=.29+r()*.68, a=.5+s*.18, b=.5+s*.48, v=.26+r()*.47;
      const X=(a+b)*.5+(r()-.5)*.23,y=.99-l;
      const w=.005+r()*.016;
      pen(a,.994,X,y+.48*l,b,y+.18*l,w*.61,v-.078);
      lance(a,.99,X,y+.38*l,b,y,w,v);
    }
  });
  cell(7,()=>{
    for(let j=0;j<32;j++){
      const t=j/32,y=.015+.874*t,len=(.115+.365*Math.pow(sin(.145+PI*.922*t),.69))*(1-.27*t);
      for(const side of [-1,1]){
        const s=side*len*(.89+.105*r()),v=.269+.244*r()+.138*t;
        const h=(.052+.163*(1-t))*(.79+.42*r());
        const u=.5+side*.003,w=(.034+.021*r())*(1-.64*t);
        const dy=y+(side>0?.012:0);
        lance(u,dy,.5+s*.63,dy+h*.15,.5+s,dy+h,w,v,true);
      }
    }
    lance(.5,.003,.5,.369,.5,.992,.072,.51);
    pen(.5,.01,.5,.3,.5,.913,.009,.77);
    for(let k=-4;k<=4;k++)lance(.5,.84,.5+.014*k,.92,.5+.023*k,.991-Math.abs(k)*.013,.017,.51+r()*.37);
  });
};

// Write a fixed cutout without losing its transform when it is baked into
// a village chunk. Stem and tips use the same sway at the point of contact.
function point(M,p,n,c,sw,b){
  const x=p[0],y=p[1],z=p[2],u=n[0],v=n[1],w=n[2];
  if(!M)return [x,y,z,u,v,w,c[0],c[1],c[2],sw,b];
  const a=M[0]*u+M[4]*v+M[8]*w,h=M[1]*u+M[5]*v+M[9]*w,d=M[2]*u+M[6]*v+M[10]*w,l=hypot(a,h,d)||1;
  return [M[0]*x+M[4]*y+M[8]*z+M[12],M[1]*x+M[5]*y+M[9]*z+M[13],M[2]*x+M[6]*y+M[10]*z+M[14],
    a/l,h/l,d/l,c[0],c[1],c[2],sw,b];
}
const put=(m,A,B,C,D)=>{
  m._v(...A);m._v(...B);m._v(...D);m._v(...A);m._v(...D);m._v(...C);
};
A.spray=(g,M,a,b,rad,angle,col,sw=0,kind=4,cross=true,normal=null)=>{
  const L=g.leaf||g,c=hexRGB(col),base=2+4*kind;
  const x=b[0]-a[0],y=b[1]-a[1],z=b[2]-a[2],h=hypot(x,y,z);
  if(h<.0001)return;
  const nx=x/h,ny=y/h,nz=z/h,l=hypot(nx,nz);
  const ux=l<.0001?1:nz/l,uz=l<.0001?0:-nx/l;
  const vx=ny*uz,vy=nz*ux-nx*uz,vz=-ny*ux;
  for(let j=0;j<(cross?2:1);j++){
    const t=angle+PI*.5*j,co=cos(t)*rad,si=sin(t)*rad;
    const dx=co*ux+si*vx,dy=si*vy,dz=co*uz+si*vz;
    const N=normal||[.61*cos(angle),.43,.61*sin(angle)];
    function vert(q){
      const tip=q>1,p=tip?b:a,s=q&1?1:-1;
      return point(M,[p[0]+dx*s,p[1]+dy*s,p[2]+dz*s],
        [N[0]+s*dx/rad*.39,N[1]+(tip?.17:0),N[2]+s*dz/rad*.39],c,tip?sw:kind===5?0:sw*.86,base+q);
    }
    put(L,vert(0),vert(1),vert(2),vert(3));
  }
  L.hasLeaf=true;
};
// The central rib and its left and right comb are one curved, swaying frond.
function frond(g,M,a,x0,h,reach,loft,drop,span,c){
  const L=g.leaf||g,co=cos(a),si=sin(a),n=G.treeLod?6:9;
  const grid=[];
  for(let i=0;i<=n;i++){
    const v=i/n,reachV=reach*v*(1.11-.11*v),y=h+loft*sin(PI*v)-drop*v;
    const slope=(loft*PI*cos(PI*v)-drop)/reach;
    for(let k=-1;k<=1;k++){
      const across=k*span*(.72+.28*sin(v*PI));
      const p=[x0+co*reachV-si*across,y-.36*Math.abs(across)+.09*k*sin(6*v+a),si*reachV+co*across];
      const N=[-.24*slope*co-.25*k*si,.63,.25*k*co-.24*slope*si];
      const col=hexRGB(mixHex(c,0xacc776,.068+.419*v+.07*k));
      grid.push(point(M,p,N,col,.044+.8*v,64+128*16*(1+k)+Math.round(v*96)));
    }
    if(i)for(let k=0;k<2;k++){const j=i*3+k;put(L,grid[j-3],grid[j-2],grid[j],grid[j+1]);}
  }
  L.hasLeaf=true;
}
A.palm=(g,M,r)=>{
  const h=9+r()*4,bend=sin((r()-.5)*.5)*h*.6,arch=u=>bend*u*u;
  // Retain the original ten random pairs, since the same seeded stream also
  // locates neighbouring objects. The higher sprays have a separate seed.
  const fr=rng(10817+(h*57|0));
  g.surf((u,v)=>{
    const a=-u*TAU,R=(.202-.052*v+.089*(1-v)**14+.041*v**14)*(1+.046*cos(9*a+v*2));
    return [arch(v)+cos(a)*R,v*(h+.135)-.137,sin(a)*R];
  },G.treeLod?9:13,G.treeLod?12:18,{m:M,b:-2,j:0,cuv:(u,v)=>mixHex(0x7a5a39,0x8a6a48,.5+.44*sin(6.28*u*5+v*5))});
  for(let k=0;k<17;k++){
    const a=k<10?k*PI/5+r()*.18:(k-10)*TAU/7+.29;
    const length=k<10?2.55+r()*.65:1.59+fr()*.96;
    frond(g,M,a,bend,h,length,.84+fr()*.31,k<10?.38+.78*fr():-.44-.89*fr(),k<10?.654:.53,k%2?0x488453:0x63975a);
  }
  for(let k=0;k<4;k++){
    const a=k*1.63;
    for(let j=0;j<7;j++){
      const x=bend+.205*cos(a)+.083*sin(j*2.4),z=.205*sin(a)+.076*cos(j*2.4);
      g.sph(1,5,4,{at:[x,h-.18-j*.045,z],s:[.058,.099,.06],m:M,c:j%3?0x8a4a20:0xb9742c,rx:.23,j:0});
    }
  }
};

// Curve the centreline through all knots, letting wood flare out at the roots.
// Reuse a frame along the branch so ridges continue round its bends.
A.branch=(g,M,nodes,col,width=9,pieces=3)=>{
  const count=(nodes.length-1)*pieces;
  const unit=p=>{const l=hypot(...p)||1;return p.map(v=>v/l);};
  const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
  const centres=[];
  for(let i=0;i<=count;i++){
    const j=Math.min(nodes.length-2,i/pieces|0),u=i/pieces-j;
    const p=nodes[Math.max(0,j-1)],a=nodes[j],b=nodes[j+1],q=nodes[Math.min(nodes.length-1,j+2)];
    centres.push(a.map((v,k)=>v+.5*u*((b[k]-p[k])+u*(2*p[k]-5*v+4*b[k]-q[k]+u*(3*(v-b[k])+q[k]-p[k])))));
  }
  const frames=[];
  for(let i=0;i<=count;i++){
    const b=centres[Math.min(count,i+1)],a=centres[Math.max(0,i-1)],T=unit([b[0]-a[0],b[1]-a[1],b[2]-a[2]]);
    const guide=i?frames[i-1].V:Math.abs(T[2])<.82?[0,0,1]:[0,1,0];
    const U=unit(cross(T,guide));frames.push({U,V:cross(U,T)});
  }
  g.surf((u,v)=>{
    const i=Math.round(v*count),a=TAU*u,c=centres[i],{U,V}=frames[i];
    const w=c[3]*(1+.084*cos(a*4+v*6)+.066*cos(a*3-v*5.6));
    return [0,1,2].map(k=>c[k]+w*(U[k]*cos(a)+V[k]*sin(a)));
  },width,count,{m:M,j:0,b:-1,cuv:(u,v)=>mixHex(col,0xd1974c,.083+.072*sin(u*TAU*4+v*8))});
};
// Side roots fade under soil. Do not draw from the map's random stream
// for twig placement: graphics quality must not change foraging sites.
A.roots=(g,M,tr,bark,a,lod)=>{
  if(lod)return;
  for(let i=0;i<5;i++){
    const phi=a+TAU*i/5+.34*sin(3*i+a),x=cos(phi)*tr,z=sin(phi)*tr;
    const length=3.25+.974*sin(a+4*i);
    A.branch(g,M,[[.46*x,tr*1.615,.46*z,.521*tr],
      [1.327*x,tr*.567,1.327*z,tr*.525],
      [2.284*x+.247*z,tr*.146,2.284*z-.247*x,tr*.246],
      [length*x+.58*z,-tr*.339,length*z-.58*x,tr*.042]],bark,5,1);
  }
};
// Broad forks with smaller, crooked lateral twigs. The canopy is open
// between forks, so there is a view through it from a folded branch.
A.fork=(g,M,b,e,az,tr,span,bark,cols,kind,lod)=>{
  const x=cos(az),z=sin(az),f=sin(az*6.49+e[1]*1.77),k=span*.14*f;
  const along=(t,v,l,r)=>[b[0]+(e[0]-b[0])*t+z*l,b[1]+(e[1]-b[1])*t+v,
    b[2]+(e[2]-b[2])*t-x*l,r*tr];
  const first=along(.319,.038*span,k*.518,.424),knee=along(.645,-.026*span,k,.264);
  A.branch(g,M,[[...b,.565*tr],first,knee,[...e,.15*tr],along(1.107,span*.157,-k,.046)],bark,lod?5:7,1);
  if(lod)return;
  const L=g.leaf||g;
  for(let i=0;i<3;i++){
    const s=i%2?1:-1,u=i===2?.63:1;
    const start=i===2?first:knee;
    const v=span*(i===2?.205:i===1?.061:-.107),d=span*(.622+.117*f)*s;
    const mid=along(u*.924,v-.043*span,d*.603,.143),tip=along(u*1.12,v+.075*span,d,.049);
    A.branch(g,M,[[start[0],start[1],start[2],tr*(i===2?.206:.156)],mid,tip],bark,5,1);
    const dir=[z*s,.38,-x*s],col=cols[i%cols.length];
    L.card(M,tip,dir,span*(.576+.071*f),col,kind);
    L.card(M,[tip[0]+span*.193*x,tip[1]+.169*span,tip[2]+span*.193*z],dir,span*.521,col,kind);
  }
};
// An olive leaf is folded along the midrib, pointed at both ends.
A.leaf=(g,M,L,col,az=0,lean=0,at=[0,0,0])=>{
  const K=G.m4trs(G.m4(),...at,az,lean,0,1,1,1);
  const T=M?G.m4mul(G.m4(),M,K):K;
  g.surf((u,v)=>[L*.18*sin(PI*v)*(2*u-1),v*L,L*(.092*sin(v*PI)-.057*Math.abs(u-.5)*2)],
    2,6,{m:T,ds:true,j:0,cuv:(u,v)=>mixHex(col,0xffefbe,.15+.43*u+.28*v)});
};

// Straw is made of tapered, individually bent stems. The long edge keeps
// its sheen even if the player rotates round a bundle lying on the ground.
function reed(g,M,a,b,radius,c1,c2,angle,arc,wind,up=[0,1,0],n=3){
  const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2];
  const len=hypot(dx,dy,dz)||1,l=hypot(dx,dz);
  const ux=l<.0001?1:dz/l,uz=l<.0001?0:-dx/l;
  const co=cos(angle),si=sin(angle)/len;
  const U=[ux*co+si*dy*uz,si*(dz*ux-dx*uz),uz*co-si*dy*ux];
  const C=hexRGB(c1),D=hexRGB(c2);
  let l0,h0;
  for(let i=0;i<=n;i++){
    const u=i/n,t=u*(1-u)*4;
    const p=[a[0]+u*dx+arc[0]*t,a[1]+u*dy+arc[1]*t,a[2]+u*dz+arc[2]*t];
    const w=radius*(1-.38*u),c=[C[0]*(1-u)+u*D[0],C[1]*(1-u)+u*D[1],C[2]*(1-u)+u*D[2]];
    const l1=point(M,[p[0]-U[0]*w,p[1]-U[1]*w,p[2]-U[2]*w],up,c,u*wind,-3);
    const h1=point(M,[p[0]+U[0]*w,p[1]+U[1]*w,p[2]+U[2]*w],up,[c[0]*.887,c[1]*.887,c[2]*.887],u*wind,-3);
    if(i)put(g,l0,h0,l1,h1);
    l0=l1;h0=h1;
  }
}
A.stalk=(g,x,y,z,ang,h,dx,dz,base,top,grain,wind=.6,size=.27)=>{
  const p=[x+dx*.77,y+h-.018,z+dz*.77];
  reed(g,null,[x,y,z],p,.0132,base,top,ang,[dx*-.22,.012,dz*-.22],wind*.86,[cos(ang),.42,sin(ang)],2);
  if(grain)A.spray(g,null,p,[p[0]+dx*.59,p[1]+size,p[2]+dz*.59],size*.221,ang,grain,wind);
};
A.wheat=(g,x,y,z,r,k)=>{
  if(k<.15)return;
  const phase=r()*TAU;
  for(let i=0;i<4;i++){
    const a=phase+i*2.4,d=.05+r()*.19,h=(.72+r()*.37)*k,dx=.04+.16*cos(a)*k,dz=.131*sin(a)*k;
    A.stalk(g,x+d*cos(a),y,z+d*sin(a),a,h,dx,dz,0xa06c22,0xd9a03c,i%2?0xf6c860:0xe2a63a,.6,.326*k);
  }
  A.spray(g,null,[x,y,z],[x+.04*k,y+k*.813,z+.05*k],.41*k,phase,0xd49b35,.49,5);
};
// Braided plies, a knot and the ends of the binding thread.
function tie(g,M,y,scale,own,small){
  const colors=own?[0xb3472e,0xe5b552,0x2c5aa0]:[0x8a5a28,0xa87436,0x8a5a28];
  const R=scale*.18;
  for(let j=0;j<3;j++){
    const y0=y+.035*scale*(j-1);
    g.surf((u,v)=>{
      const a=-TAU*u,b=v*TAU,w=R+.019*scale*cos(b)+scale*.002*cos(36*a-2*b);
      return [cos(a)*w,y0+scale*(.021*sin(b)+.009*cos(a+.7*j)),sin(a)*w];
    },small?18:66,small?5:8,{m:M,j:0,ds:true,cuv:(u,v)=>mixHex(colors[j],0xffe3ae,.094+.083*cos(u*TAU*22-v*TAU))});
  }
  if(small)return;
  for(let i=0;i<2;i++){
    const s=i?1:-1,c=colors[1+i];
    g.sph(.048,8,6,{m:M,at:[.015*s,y,.188],s:[1.15,.81,.72],c,rz:s*.51,j:0});
    A.branch(g,M,[[.012*s,y-.016,.184,.016],[.074*s,y-.08,.213,.016],[.083*s,y-.193,.24,.012],
      [.116*s,y-.253+i*.067,.283,.011]],c,7,3);
  }
}
// The waist is the pivot for the bow. Low and high halves use identical
// attachment points so stems do not pop when the sheaf stands or bows.
A.bundle=(g,M,own,half='both',small=false)=>{
  const scale=small?.414:1,y=half==='top'||small?0:.62;
  const n=small?27:126,lo=half!=='top',hi=half!=='foot';
  const r=rng(own?7943:7939);
  // Packed straw underneath. Individual stems protrude beyond both ends.
  for(const high of [false,true]){
    if(high?!hi:!lo)continue;
    g.surf((u,v)=>{
      const t=high?v:1-v,a=-u*TAU;
      const len=(high?.47:.532)+.025*cos(28*a);
      const d=(.132+.138*t*t+.008*sin(39*a+v*.7))*scale;
      return [cos(a)*d,y+scale*t*(high?len:-len),sin(a)*d];
    },small?18:80,4,{j:0,m:M,cuv:(u,v)=>mixHex(0xa56824,0xd89d3f,.44+.33*cos(u*TAU*28+v*.8))});
  }
  for(let i=0;i<n;i++){
    const q=sqrt((i+.54)/n),a=i*2.399963+.104*r(),x=cos(a),z=sin(a),off=(r()-.5)*.092;
    const w=q*.163*scale,waist=[x*w,y,z*w],col=[0xd89d3f,0xc38933,0xf6bc51,0xdca03a,0xffd16c][i%5];
    const rad=(.007+.008*r())*scale,dy=(r()-.45)*.039,y0=y-scale*(.621+dy),foot=.354*q*(.915+.183*r());
    const d=(.052+.328*q+off)*scale,h=(.804-.246*q+.155*(r()-.48))*scale;
    const top=[x*d,y+h,z*d];
    const up=[.924*x,.224,.924*z],side=.5+1.192*sin(i*1.6)+.63*r();
    if(lo){
      const bx=foot*x*scale,bz=foot*z*scale;
      reed(g,M,[bx,y0,bz],waist,rad*1.22,mixHex(col,0xa2611c,.36),col,side,[-bx*.12,0,-bz*.12],0,up);
      if(i%3===0)reed(g,M,[bx,y0,bz],waist,rad*.91,0xd89d3f,col,side+1.57,[-bx*.12,0,-bz*.12],0,up);
      if(q>.84)A.spray(g,M,[x*w,y-.086*scale,z*w],[bx,y0,bz],.089*scale,a,col,0,5,false,up);
    }
    if(hi){
      reed(g,M,waist,top,rad*1.1,col,mixHex(col,0xffdd83,.24),side,[-top[0]*.086,0,-top[2]*.086],0,up);
      if(i%4===0||q>.854)A.spray(g,M,[x*w,y+.086*scale,z*w],top,.091*scale,a,col,0,5,false,up);
      const L=(.274+rng(742+i)()*.12)*scale;
      A.spray(g,M,top,[top[0]+x*L*.697*q,top[1]+L*(1-.29*q),top[2]+z*L*.697*q],
        L*.222,a,i%3===0?0xffd977:i%3===1?0xf2c052:0xdc9c30,0,4,true,[x,.44+(1-q),z]);
      if(i%4===0){
        const p=[top[0]*1.28,top[1]-.15*scale,top[2]*1.28];
        reed(g,M,waist,p,rad*.53,0xb07a26,col,side,[0,scale*.109,0],0,up);
      }
    }
  }
  if(lo){
    g.sph(scale*.165,small?7:14,7,{m:M,at:[0,y,0],s:[1,.64,1],c:0xb98437,j:0});
    tie(g,M,y,scale,own,small);
  }
};
A.swath=(g,r)=>{
  for(let i=0;i<93;i++){
    const x=(r()-.5)*.724,y=.041+r()*.156*(1-Math.abs(x)),a=(r()-.5)*.267,z=.416+r()*.192;
    const tip=[x+a,y,z],foot=[x-a*.87,y*.7,-.49-r()*.196],c=i%2?0xe0b048:0xcb9834;
    reed(g,null,foot,tip,.0083,c,0xefbd53,i,[.028*sin(i),.033*r(),0],0,[sin(i),.6,cos(i)]);
    A.spray(g,null,tip,[x+a*1.25,y+.04*r(),z+.272],.062,i*.385,i%3?0xffd66c:0xd79f37,0);
    if(i%3===0)A.spray(g,null,tip,foot,.096,i,c,0,5,false);
  }
};
})(window.G);
