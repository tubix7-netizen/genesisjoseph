/* 약속의 길 · 먼 산과 들판
   Solid ridges beyond the map. Peaks are anchored in world space so that
   the near pass, second ridge and skyline separate when riding or climbing.
   No panorama image, extra download, map collision or off-map landmark. */
'use strict';
(function(G){
const {vnoise,fbm,smooth,lerp,clamp}=G;
const V=G.Vista={};
const VS=`
layout(location=0) in vec3 aPos;
layout(location=1) in vec3 aFace;
layout(location=2) in vec3 aLayer;
uniform mat4 uVP;
uniform vec3 uCamPos,uSunDir,uSunCol,uSkyAmb,uTop,uFogCol;
uniform float uAir,uLayers;
uniform vec4 uGfxD;
uniform vec4 uAtmX,uAtmL; // v63 the model of the air (js/world.js G.Atmo; uAtmS and uAtmA come with airCol)
out vec3 vPaint;out vec4 vHill; // v68 vHill: where on the slope this is (direction, height 0..1) and how much of its face the air still shows
`+(G.AIRCOL||'vec3 airCol(vec3 b,vec3 s,vec3 L,vec3 d,float k){return b;}')+`
void main(){
  vec3 to=aPos-uCamPos;
  vec3 ray=normalize(to);
  float scale=aLayer.x, height=aLayer.y, arid=aLayer.z;
  float sunlight=smoothstep(-.03,.41,dot(aFace,uSunDir));
  float bright=smoothstep(.05,.78,dot(aFace,uSunDir));
  float contrast=.82+.18*bright;
  vec3 side=mix(vec3(.354,.43,.425),vec3(.58,.424,.332),arid);
  vec3 lit=mix(vec3(.639,.68,.478),vec3(.779,.57,.387),arid);
  vec3 rock=side*(uSkyAmb*.842+uTop*.19)*contrast;
  float crease=smoothstep(-.19,.186,dot(aFace,vec3(.625,0.,-.394)));
  rock*=mix(.893,1.07,crease);
  rock+=lit*uSunCol*(.31*sunlight+.223*bright);
  float vista=pow(max(dot(ray,uSunDir),.0),5.);
  vec3 mist=uFogCol+uSunCol*vista*.307;
  float cool=clamp(height*.259+.121+.085*scale-.069*arid,0.,.493);
  vec3 haze=mix(mist,uTop,cool);
  float clarity=(.574-scale*.291)*uAir;
  clarity*=.485+.515*smoothstep(-.04,.935,height);
  clarity+=(.064+.046*(1.-crease))*max(0.,height)*uAir*(1.-scale);
  vec3 pigment=mix(haze,rock,clarity*(1.-.19*vista));
  float base=smoothstep(-.014,.084,ray.y+.018*(1.-scale));
  vPaint=mix(mist,pigment,uAir*base);
  // Light just catches the exposed lip, with no line on the sky.
  vPaint+=uSunCol*max(0.,height-.897)*bright*uAir*.425;
  if(uGfxD.y>0.){
    // v62 clean ridges: one broad light and shade instead of streaks, the foot of each range sunk in the air of the plain,
    // and every range paler and bluer than the one in front of it (the same air colour the near land and the foot of the sky take)
    vec3 inw=normalize(vec3(-aPos.x,0.,-aPos.z));
    vec3 nS=normalize(mix(aFace,inw+vec3(0.,.55,0.),.86));
    float sun2=smoothstep(-.25,.6,dot(nS,uSunDir));
    vec3 body=mix(vec3(.29,.42,.54),vec3(.53,.44,.50),arid);
    vec3 warm=mix(vec3(.56,.64,.48),vec3(.80,.62,.46),arid);
    vec3 rock2=body*(uSkyAmb*1.05+uTop*.30)+warm*uSunCol*(.40*sun2);
    vec3 air=airCol(uFogCol,uSunCol,uSunDir,ray,uGfxD.w)+uSunCol*vista*.6;
    vec3 far=mix(air,uTop,.16+.18*scale);
    float clar=mix(.80,.40,scale)*(.52+.48*smoothstep(0.,.9,height));
    vec3 p2=mix(air,mix(far,rock2,clar*uAir),uAir*base);
    if(uAtmS.a>.5){
      // v63 range behind range, each in more air than the one before it. Blue is lost first: the first range keeps its own colours, the second
      // has turned blue, the last is a pale shape just darker than the sky; the foot of each stands deeper in the air than its crest.
      // Toward a low sun the air between them is gold, away from it rose and blue (airCol), and the lit flanks take the sun's colour.
      vec3 air3=airCol(uFogCol,uSunCol,uSunDir,ray,uGfxD.w)+uSunCol*vista*min(uAtmL.a,.4);
      float dep=mix(.42,2.3,scale)*(1.22-.62*smoothstep(0.,.9,height));
      float lay=uGfxD.w>=0.?uLayers:0.;dep*=mix(1.,scale<.25?.62:scale<.75?.66:1.05,lay); // v69 (GFX.skies) near range dark and warm, the second blue, the last pale: each a step of its own
      vec3 tr=exp(-dep*uAtmX.rgb)*uAir;
      body=mix(body,scale<.25?body*vec3(.92,.84,.80):body*vec3(.70,.86,1.16),lay);
      vec3 rock3=body*(uSkyAmb*1.05+uTop*.30)*(1.+uAtmL.rgb*dot(nS.xz,uSunDir.xz))+warm*uSunCol*(.46*sun2);
      p2=mix(air3,air3+(rock3-air3)*tr,uAir*base);
    }
    vPaint=mix(vPaint,p2,uGfxD.y);
  }
  vHill=vec4(aPos.xz,height,uAir*base*mix(1.,.34,scale)*(1.-.5*vista)*smoothstep(.02,.3,height));
  gl_Position=uVP*vec4(aPos,1.);
  // The hills never displace a playable object or enter the shadow map.
  gl_Position.z=gl_Position.w*(.99988+scale*.000067);
}`;
const FS=`
in vec3 vPaint;in vec4 vHill;
uniform float uFlash,uRidge;
out vec4 o;
void main(){
  vec3 c=vPaint;
  if(uRidge*vHill.w>.01){ // v68 buttresses and gullies running down, layers of stone running round: broad brush marks, so that a far range is a body and not a cut-out
    float a=atan(vHill.x,vHill.y)*40.7436654,h=vHill.z; // (256 cells round the sky: the noise closes on itself)
    bool lo=uRidge<1.;float g=lo?noise(vec2(a*2.+h*1.6,h*4.1)):noise(vec2(a+h*1.6,h*3.1))*.66+noise(vec2(a*3.-h*2.2,h*7.+7.))*.34; // (a slant: no combed stripes)
    float y=h*11.+g*1.9,b=lo?noise(vec2(a,y*1.3)):noise(vec2(a,y))*.7+noise(vec2(a*3.,y*2.7))*.3,px=fwidth(y);
    float m=(smoothstep(.40,.56,g)-.5)*.72+(smoothstep(.38,.60,b)-.5)*.62*(1.-smoothstep(.35,1.2,px));
    c*=1.+uRidge*vHill.w*m*vec3(.27,.235,.17);
  }
  o=vec4(tone(c+vec3(.75,.8,1.)*uFlash),.28);
}`;
function ranges(){
  const indices=[],vertices=[],dist=[378,603,962],rows=[-1.5,.04,.27,.47,.643,.816,.908,1];
  // Eroded limestone along the Nile and lower, rounded passes on the
  // hills of Canaan. The contours close without an angular texture seam.
  for(let l=0;l<3;l++){
    const n=[731,607,523][l],base=vertices.length/9, r=dist[l];
    for(let i=0;i<n;i++){
      const a=i*Math.PI*2/n,x=Math.sin(a),z=Math.cos(a);
      const u=13.7*l+x*6.12+.15,v=z*6.12-16.37*l;
      const dry=1-smooth(-.19,.56,x);
      const grain=fbm(u*.93+10,v*.93+9,5);
      const soft=.46*fbm(u*1.324-6,v*1.324+2,5)+.54*grain;
      const rock=lerp(grain,.2+.585*smooth(.36,.625,grain),.627);
      const rough=fbm(u*5.73,v*5.73+23,3)-.5;
      const grit=fbm(u*11.5+59,v*11.5,3)-.5;
      const folded=(lerp(soft,rock,dry)-.5)*.215+rough*.043+grit*.018;
      const flank=.022*(1-Math.abs(z))+.029*(1-dry);
      const h=r*Math.max(.018,[.041,.088,.137][l]+flank+folded);
      const outcrop=vnoise(u*2,v*2)-.5;
      const gutter=(vnoise(u*6.132+4,v*6.132+6)-.5);
      for(const y of rows){
        const k=1-y,taper=4*k*y,vertical=r*rough*.046;
        const flat=smooth(.635,.88,y);
        const rad=r*(1-.19*Math.min(1,k)+.063*outcrop+
                    (.045*outcrop+.018*gutter)*Math.min(1,k*3)+.024*dry*flat);
        const alt=y<0?-115:h*y+vertical*taper;
        vertices.push(x*rad,alt,z*rad,0,0,0,l*.5,y,dry);
      }
    }
    const stride=rows.length,at=(i,j)=>(base+((i+n)%n)*stride+clamp(j,0,stride-1))*9;
    for(let i=0;i<n;i++)for(let j=0;j<stride;j++){
      const a=at(i-1,j),b=at(i+1,j),c=at(i,j-1),d=at(i,j+1);
      const dx=vertices[b]-vertices[a],dy=vertices[b+1]-vertices[a+1],dz=vertices[b+2]-vertices[a+2];
      const ex=vertices[d]-vertices[c],ey=vertices[d+1]-vertices[c+1],ez=vertices[d+2]-vertices[c+2];
      const nx=ey*dz-ez*dy,ny=ez*dx-ex*dz,nz=ex*dy-ey*dx;
      const l0=1/(Math.hypot(nx,ny,nz)||1),p=at(i,j);
      vertices[p+3]=nx*l0;vertices[p+4]=ny*l0;vertices[p+5]=nz*l0;
    }
    for(let j=0;j<stride-1;j++){
      for(let i=0;i<=n;i++)indices.push(at(i,j)/9,at(i,j+1)/9);
      indices.push(65535); // WebGL 2 fixed primitive restart
    }
  }
  return {indices:new Uint16Array(indices),vertices:new Float32Array(vertices)};
}
V.make=function(gl,compile,common){
  const p=compile(VS,common+FS),{vertices,indices}=ranges();
  p.vao=gl.createVertexArray();gl.bindVertexArray(p.vao);
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER,vertices,gl.STATIC_DRAW);
  for(let a=0;a<3;a++){
    gl.enableVertexAttribArray(a);
    gl.vertexAttribPointer(a,3,gl.FLOAT,false,36,a*12);
  }
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,indices,gl.STATIC_DRAW);
  gl.bindVertexArray(null);
  p.length=indices.length;
  return p;
};
V.draw=function(gl,p,scene,set){
  gl.useProgram(p.p);set(p,scene);
  gl.uniform3fv(p.U.uTop,scene.env.skyTop);
  gl.uniform1f(p.U.uAir,scene.air);gl.uniform1f(p.U.uLayers,G.GFX&&G.GFX.on?G.GFX.skies:0);gl.uniform1f(p.U.uRidge,G.GFX&&G.GFX.on?G.GFX.ridge*(G.R.shadowOne?.9:1):0);
  gl.uniform1f(p.U.uFlash,scene.env.flash||0);
  gl.bindVertexArray(p.vao);gl.disable(gl.CULL_FACE);
  gl.drawElements(gl.TRIANGLE_STRIP,p.length,gl.UNSIGNED_SHORT,0);
  gl.enable(gl.CULL_FACE);
};

// A small world-aligned field stores lateral bend and compression, never
// the positions of the blades themselves. 16 KiB per upload at most 30 Hz.
// Scroll in whole cells. The grass at an old step stays bent if the lens
// pans. Nothing is interpolated across a teleport or a change of world.
const N=64,RATE=4.5,HALF=N/2;
const buffer=()=>new Float32Array(N*N*3);
const soil=V.soil={a:buffer(),b:buffer(),img:new Uint8Array(N*N*4),
  startX:0,startZ:0,elapsed:0,wind:new Float32Array([.905,.425,0,1]),uploads:0,dirty:true};
const bounds=new Float32Array([0,0,RATE/N,0]);
let lastMap,lastPlayerX,lastPlayerZ;
function bend(x,z,radius,force){
  const xx=x*RATE-soil.startX-.5,zz=z*RATE-soil.startZ-.5,r=radius*RATE;
  if(xx<-r||zz<-r||xx>N+r||zz>N+r)return;
  const x1=Math.min(N-1,Math.ceil(xx+r)),z1=Math.min(N-1,Math.ceil(zz+r));
  const x0=Math.max(0,Math.floor(xx-r)),data=soil.b;
  for(let j=Math.max(0,Math.floor(zz-r));j<=z1;j++){
    const b=(j-zz)/r;
    for(let i=x0;i<=x1;i++){
      const a=(i-xx)/r,dd=a*a+b*b;
      if(dd>=1)continue;
      const o=(i+j*N)*3,k=(1-dd)*(1-dd)*force;
      if(k<=data[o+2])continue;
      const q=1/Math.sqrt(.072+dd);
      data[o]=a*q*k;data[o+1]=b*q*k;data[o+2]=k;
    }
  }
}
function field(s,g,world,dt,reset){
  const P=g.P,grass=s.grass;
  const x=Math.floor(grass.center[0]*RATE)-HALF,z=Math.floor(grass.center[1]*RATE)-HALF;
  const dx=x-soil.startX,dz=z-soil.startZ;
  const old=soil.a,next=soil.b,h=soil.img;
  if(reset||Math.abs(dx)>=N||Math.abs(dz)>=N)next.fill(0);
  else{
    const decay=Math.exp(-dt*1.93);
    if(dx||dz)next.fill(0);
    const lo=Math.max(0,-dx),hi=Math.min(N,N-dx),end=Math.min(N,N-dz);
    const skip=3*(dx+dz*N);
    for(let j=Math.max(0,-dz);j<end;j++){
      for(let i=3*(lo+N*j),stop=3*(hi+N*j);i<stop;i++)next[i]=old[i+skip]*decay;
    }
  }
  soil.startX=x;soil.startZ=z;
  const moving=clamp(P.spd/4.2,0,1);
  if(g.mode==='play'&&!P.swim&&!P.ride&&!g.S().q.riding){
    const low=1-smooth(.19,.75,P.y-world.heightAt(P.x,P.z));
    if(low>.001){
      const r=.82+moving*.17;
      bend(P.x,P.z,r,.8*low);
      for(const foot of [s.footL,s.footR]){
        if(foot&&foot[13]-P.y<.28)bend(foot[12],foot[14],.425,.98*low);
      }
    }
  }
  for(const k of s.skinned){
    const sp=k.mesh?.species;
    if(!sp||k.mesh?.wait||!k.bones)continue;
    const root=k.bones,b=k.bs,px=b?b[0]:root[12],pz=b?b[2]:root[14];
    if(Math.max(Math.abs(px-grass.center[0]),Math.abs(pz-grass.center[1]))>8)continue;
    if(b&&b[1]-world.heightAt(px,pz)>1.48)continue;
    const sz=clamp((G.BEAST_DEF?.[sp]?.H||.77)*.46+.298,.42,1.184);
    bend(px,pz,sz,.824);
  }
  for(let i=0,o=0;i<h.length;i+=4,o+=3){
    h[i]=128+Math.round(next[o]*126);h[i+1]=128+Math.round(next[o+1]*126);
    h[i+2]=Math.round(next[o+2]*255);h[i+3]=255;
  }
  soil.a=next;soil.b=old;soil.dirty=true;
  bounds[0]=x/RATE;bounds[1]=z/RATE;bounds[3]=1;
}
V.frame=function(s,g,world,dt){
  const b=soil.wind,w=G.Stalk?.wind,c=G.Weather?.cur;
  b[0]=w?.[0]??.905;b[1]=w?.[1]??.425;
  const speed=clamp((c?.wind??s.env.wind)+(G.Weather?.gust||0),.1,3); // v72 a gust of js/sandwind.js runs through the grass too
  b[2]+=Math.min(dt,.105)*(.323+.751*speed);
  b[3]=speed;
  s.breeze=b;
  const patch=s.grass;
  if(!patch?.on||!g.P){lastMap=null;return}
  const cam=s.cam,look=s.target;
  const x=look[0]-cam[0],z=look[2]-cam[2];
  const gap=Math.hypot(g.P.x-cam[0],g.P.z-cam[2]);
  // A close-up can be on a brother half a valley away.
  if(g.cineOn||g.cineCam||gap>6){
    const k=Math.min(.893,4.1/Math.max(.1,Math.hypot(x,z)));
    patch.center[0]=cam[0]+x*k;patch.center[1]=cam[2]+z*k;
  }
  soil.elapsed+=dt;
  const reset=lastMap!==world||Math.hypot(lastPlayerX-g.P.x,lastPlayerZ-g.P.z)>3.6;
  if(reset||soil.elapsed>=.0327||Math.abs(patch.center[0]*RATE-HALF-soil.startX)>4||
      Math.abs(patch.center[1]*RATE-HALF-soil.startZ)>4){
    field(s,g,world,Math.min(.183,soil.elapsed),reset);
    lastMap=world;lastPlayerX=g.P.x;lastPlayerZ=g.P.z;
    soil.elapsed=0;
  }
};
V.bind=function(gl,u){
  gl.activeTexture(gl.TEXTURE11);
  if(!soil.tex||soil.gl!==gl){
    soil.gl=gl;soil.tex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,soil.tex);
    gl.texStorage2D(gl.TEXTURE_2D,1,gl.RGBA8,N,N);
    for(const a of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])
      gl.texParameteri(gl.TEXTURE_2D,a,gl.LINEAR);
    for(const a of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])
      gl.texParameteri(gl.TEXTURE_2D,a,gl.CLAMP_TO_EDGE);
    soil.dirty=true;
  }else gl.bindTexture(gl.TEXTURE_2D,soil.tex);
  if(soil.dirty){
    gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,N,N,gl.RGBA,gl.UNSIGNED_BYTE,soil.img);
    soil.dirty=false;soil.uploads++;
  }
  gl.uniform1i(u.uPress,11);gl.uniform4fv(u.uField,bounds);gl.activeTexture(gl.TEXTURE0);
};

// Two bending wild oats per tuft. The same blade shader drives the stalk,
// tapered hulls and awns so that the seeds cannot shake free of the stem.
V.oats=function(){
  const out=[];
  for(let j=0;j<2;j++){
    const direction=j?1:-1,phase=j?.15:1.213,x0=j?.031:-.046,z0=j?.054:-.018;
    const vertex=(t,width,side,lift=0,d=0)=>{
      const a=phase+t*.83;
      const x=x0+(.023*t+.11*t*t*t)*direction+Math.cos(phase)*d;
      const z=z0+.094*t*t+Math.sin(phase)*d;
      const f=width*side*32;
      return [x,t*(j?.945:1.095),z,Math.cos(a)*f,side,Math.sin(a)*f,x0,z0,0,lift,0];
    };
    const blade=(a,b,c)=>out.push(...a,...b,...c);
    for(let k=0;k<5;k++){
      const t=k/5,h=(k+1)/5,la=vertex(t,.0048,-1),ra=vertex(t,.0048,1);
      const lb=vertex(h,.0042,-1),rb=vertex(h,.0042,1);
      blade(la,ra,lb);blade(lb,ra,rb);
    }
    for(let k=0;k<6;k++){
      const sign=k%2?1:-1,t=.66+k*.052;
      const a=vertex(t,.003,-1,.37),b=vertex(t+.041,.0096,1,.915,.023*sign);
      const c=vertex(t+.037,.0091,-1,.723,.023*sign);
      const d=vertex(t+.126,0,0,1,.052*sign);
      blade(a,b,c);blade(c,b,d);
    }
  }
  return new Float32Array(out);
};
})(window.G);
