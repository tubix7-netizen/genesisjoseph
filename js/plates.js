/* 약속의 길 · 들짐승 세밀화
 * A tiny orthographic printmaker for the notebook. Draw directly from the
 * same coloured game mesh. No second WebGL context, pictures or remote API. */
'use strict';
(function(G){
const W=372,H=228,cl=G.clamp,pages=new Map(),requests=new Map();
// Match the shader's 256-period lattice. Broaden the line on the tiny print.
let table;
const lattice=(x,y)=>table[(x&255)+((y&255)<<8)]/255;
const {lerp:mix,smooth}=G,{sin,floor}=Math;
function noise(u,v){
  const x=floor(u),y=floor(v),t=smooth(0,1,u-x);
  return mix(mix(lattice(x,y),lattice(x+1,y),t),mix(lattice(x,y+1),lattice(x+1,y+1),t),smooth(0,1,v-y));
}
function markings(sp){
  const id=({leopard:1,cheetah:2,fallow:3,hyena:4,gazelle:5})[sp];
  if(!id)return null;
  if(!table){const r=G.rng(2611);table=Uint8Array.from({length:65536},()=>floor(r()*256));}
  const d=G.BEAST_DEF[sp],eye=d.b[15],ez=eye[4]/d.H,width=Math.max(.06,Math.hypot(eye[3]-d.n[1],eye[4]-d.n[2])/d.H);
  return function(x,y,z,shade){
    if(id===5)return shade*(1-.64*(1-smooth(.021,.054,Math.abs(y-.638-.052*sin(z*4))))*(1-smooth(.33,.55,Math.abs(z))));
    if(id===4){
      const warp=noise(z*12+x,y*6+x),l=z*45+1.91*warp+.724*sin(y*13+3*z)+mix(11.1,-23,1-smooth(-.47,-.14,z))*y;
      const skirt=(1-smooth(.55,.71,Math.abs(z)))*(1-smooth(.704,.92,y));
      const bars=sin(61*y+4.7*z+warp*1.61),ribs=smooth(.28,.95,sin(l)+.447*sin(l*1.47+.49))*(.53+.46*warp);
      return shade*(1-.771*mix(ribs,smooth(.36,.99,bars)*.83,(1-smooth(.29,.491,y))*smooth(.043,.21,y))*skirt*smooth(.04,.171,y));
    }
    const limb=1-smooth(.44,.69,y),head=smooth(ez-width*.981,ez-.17*width,z),m=Math.max(limb,head);
    const a=z+.039*sin(y*12),b=y-.49*Math.abs(x)-.057*sin(z*5),freq=id===1?14.6:id===2?17.3:10.4;
    const q=(b+.028*noise(a*14+17,b*14+17)-.65*Math.max(.53-y,0)+.0045)*freq;
    const p=(a+.029*noise(a*12.2,b*12.2)+.83*Math.max(0,z-ez+width)+.0045)*freq+.37*(floor(q)&1);
    const ix=floor(p),iy=floor(q),t=lattice(ix,iy+1),r=lattice(ix+1,iy+1);
    const dy=q-iy-.5-.326*(lattice(ix+1,iy)-.5),dx=p-ix-.5-.326*(lattice(ix,iy)-.5)+.25*dy*(t-.5);
    const dist=Math.sqrt(dx*dx+(dy*(.793+.321*r))**2)+.026*sin((dx+1.213*dy)*21+8.7*lattice(ix+1,iy));
    const rad=(id===1?.31:id===2?.213:.228)*(.717+.464*t)*(1-.34*m);
    let spot=(1-smooth(rad-.045,rad+.045,dist))*(1-smooth(ez+.045*width,ez+.503*width,z));
    if(id===1)spot*=(1-.873*(1-smooth(rad*.38,rad*.682,dist))*(1-m))*mix(.379+.621*smooth(-.03,.058,Math.abs(dx+(r-.5)*dy*1.59)-.054),1,m);
    return mix(shade,id===3?.996:.039,id===3?spot*(1-limb)*(1-head):spot*.941);
  };
}

function plate({verts:v,ind:idx},sp){
  const mark=markings(sp),unit=G.BEAST_DEF[sp]?.H||1.838;
  const sa=sp ? .162 : .916,ca=Math.sqrt(1-sa*sa);
  const count=v.length/11,points=new Float32Array(count*4);
  let loX=1e5,hiX=-1e5,loY=1e5,hiY=-1e5;
  for(let i=0,j=0;i<v.length;i+=11,j+=4){
    const x=ca*v[i+2]-sa*v[i],d=sa*v[i+2]+ca*v[i];
    const y=-v[i+1];
    const l=cl(.495+.252*v[i+3]+.376*v[i+4]-.153*v[i+5],.156,1);
    points[j]=x;points[j+1]=y;points[j+2]=d;points[j+3]=l*(.354+.219*v[i+6]+.412*v[i+7]+.108*v[i+8]);
    loX=Math.min(x,loX);hiX=Math.max(hiX,x);loY=Math.min(y,loY);hiY=Math.max(hiY,y);
  }
  const k=Math.min((W-22)/(hiX-loX),(H-23)/(hiY-loY));
  for(let j=0;j<points.length;j+=4){
    points[j]=(points[j]-(hiX+loX)*.5)*k+W*.5;
    points[j+1]=(points[j+1]-hiY)*k+H-13;
  }
  const z=new Float32Array(W*H).fill(-9999), grey=new Float32Array(W*H);
  for(let i=0;i<idx.length;i+=3){
    const a=idx[i]*4,b=idx[i+1]*4,c=idx[i+2]*4;
    const ax=points[a],ay=points[a+1],bx=points[b],by=points[b+1],cx=points[c],cy=points[c+1];
    const d=(by-cy)*(ax-cx)+(cx-bx)*(ay-cy);
    if(Math.abs(d)<1e-5)continue;
    const x0=Math.ceil(Math.min(ax,bx,cx)),x1=Math.max(ax,bx,cx);
    const y0=Math.ceil(Math.min(ay,by,cy)),y1=Math.max(ay,by,cy);
    for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){
      const i0=(y*W+x);
      const s=((by-cy)*(x-cx)+(cx-bx)*(y-cy))/d;
      if(s<-.0001||s>1.0001)continue;
      const t=((cy-ay)*(x-cx)+(ax-cx)*(y-cy))/d,u=1-s-t;
      if(t<-.0001||u<-.0001)continue;
      const depth=points[a+2]*s+points[b+2]*t+points[c+2]*u;
      if(z[i0]>depth)continue;
      z[i0]=depth;grey[i0]=points[a+3]*s+points[b+3]*t+points[c+3]*u;
    }
  }
  const cv=document.createElement('canvas');cv.width=W;cv.height=H;
  const ctx=cv.getContext('2d'),img=ctx.createImageData(W,H),p=img.data;
  for(let y=1;y<H-1;y++)for(let x=1;x<W-1;x++){
    const i=y*W+x;
    if(z[i]<-999)continue;
    const contour=Math.max(z[i]-z[i-1],z[i]-z[i+1],z[i]-z[i-W],z[i]-z[i+W])*k;
    let light=grey[i];
    if(mark){
      const a=(x-W*.5)/k+(hiX+loX)*.5,b=hiY+(y-H+13)/k;
      light=mark((z[i]*ca-a*sa)/unit,-b/unit,(ca*a+sa*z[i])/unit,light);
    }
    const s=Math.floor(1.08*Math.sin(.181*x+.077*y)+light*7);
    const noise=((Math.imul(i,1934917)^(i*719))>>>7&31)/31;
    let shade=.319+.74*light;
    if(contour>3.6)shade=.024;
    else {
      if(light<.641&&((x+y+s)%7)<2)shade-=.274;
      if(light<.382&&((x-y+s+W)%6)<2)shade-=.262;
      if(light<.25)shade-=.21;
    }
    shade=cl(shade+noise*.094-.047,0,1);
    p[4*i]=57+183*shade;p[4*i+1]=30+182*shade;p[4*i+2]=20+135*shade;p[4*i+3]=255;
  }
  ctx.putImageData(img,0,0);
  cv.print={k,height:hiY-loY,width:hiX-loX};
  return cv;
}
let joseph;
function companion(){
  const data=G.HeroAsset?.get('joseph')?.src;
  if(!data)return null;
  const verts=data.d.slice();
  // The original model stands with both arms down. Use the normals to
  // hatch his robe in the same ink as the animal study.
  for(let i=0;i<verts.length;i+=11)verts.fill(.64,i+6,i+9);
  return plate({verts,ind:data.idx},null);
}
function mount(cv,print){
  const ctx=cv.getContext('2d'),a=print.print,scale=cv.animalScale;
  ctx.clearRect(0,0,W,H);
  if(cv.together){
    joseph=joseph||companion();
    const h=joseph?.print.height||1.838,w=joseph?.print.width||.49;
    const gap=.26,full=a.width*scale+w+gap;
    const k=Math.min((W-41)/full,(H-32)/Math.max(a.height*scale,h));
    const left=(W+11-k*full)*.5,base=H-18;
    ctx.font='bold 16px system-ui';ctx.fillStyle='#704225';ctx.lineWidth=1;
    for(let i=0;i<=Math.max(a.height*scale,h)*2;i++){
      const y=Math.round(base-i*k/2)-.5;
      ctx.setLineDash(i%2?[3,7]:[]);ctx.strokeStyle=i%2?'#7144212a':'#7144214e';
      ctx.beginPath();ctx.moveTo(23,y);ctx.lineTo(W-6,y);ctx.stroke();
      if(i&&!(i%2))ctx.fillText(i/2+'m',0,y-4);
    }
    ctx.setLineDash([]);
    const set=(sheet,cx,s)=>{
      const ratio=k*s/sheet.print.k;
      ctx.drawImage(sheet,cx-W*.5*ratio,base-(H-13)*ratio,W*ratio,H*ratio);
    };
    if(joseph)set(joseph,left+w*.5*k,1);
    else {
      ctx.fillStyle='#674328';
      ctx.fillRect(left+(w-.033)*k/2,base-h*k,.033*k,h*k);
      ctx.fillText('요셉',left+w*k*.5-16,base+16);
    }
    ctx.save();ctx.translate(W,0);ctx.scale(-1,1);
    set(print,W-left-(w+gap+a.width*scale*.5)*k,scale);
    ctx.restore();
    const cm=Math.round(100*a.height*scale);
    cv.caption.textContent='서 있을 때 높이 약 '+cm+'cm'+(scale<.81?' · 어린 개체':'');
    cv.setAttribute('aria-label',cv.animalName+' · 요셉과 나란히, 약 '+cm+'cm');
  }else{
    ctx.drawImage(print,0,0);
    ctx.save();ctx.globalCompositeOperation='destination-over';
    ctx.strokeStyle='rgba(101,61,34,.46)';ctx.lineWidth=1;
    for(let j=0;j<19;j++){
      const y=H-10+(j%5)*1.4;
      const x=W*.49+(W-70)*.37*Math.sin(j*2.37);
      ctx.beginPath();ctx.moveTo(x-32,y+.48);ctx.lineTo(x+18+7*Math.cos(j),y);ctx.stroke();
    }
    ctx.restore();
    if(cv.caption)cv.caption.textContent='';
  }
}
const pending=[];
let busy=false;
function next(){
  if(!pending.length){busy=false;return;}
  busy=true;
  const sp=pending.shift();
  const done=()=>{requests.delete(sp);if(window.requestIdleCallback)requestIdleCallback(next,{timeout:200});else setTimeout(next,17);};
  const els=requests.get(sp);
  if(!els?.some(el=>el.isConnected)){done();return;}
  G.Beast?.illustration(sp).then(data=>{
    const print=plate(data,sp);pages.set(sp,print);
    for(const el of els)if(el.isConnected&&el.species===sp)mount(el,print);
  }).catch(()=>{for(const el of els)if(el.species===sp)el.hidden=true;}).finally(done);
}
G.drawPlate=function(cv,sp){
  if(!G.Beast?.illustration||!G.BEAST_DEF[sp]){cv.hidden=true;return;}
  cv.hidden=false;cv.species=sp;cv.width=W;cv.height=H;const saved=pages.get(sp);
  if(saved){mount(cv,saved);return;}
  if(!requests.has(sp)){requests.set(sp,[]);pending.push(sp);}
  if(!requests.get(sp).includes(cv))requests.get(sp).push(cv);
  if(!busy){busy=true;requestAnimationFrame(next);}
};
})(window.G);
