/* 약속의 길 — v29 화면 마무리 (post.js · core.js 다음)
   The 3D picture is drawn into an off-screen target first (multisampled where the device allows), then finished here:
   soft glow round bright things · light shafts when the sun is in view · a far blur in cutscenes and talks · warm-light / cool-shade
   colour grading and a light vignette. Everything runs at a quarter or an eighth of the size except the last pass.
   R.post.level: 2 = all · 1 = grade + glow · 0 = off (straight to the screen, as before v29). ?post=0 switches it off. */
'use strict';
(function (G) {
const R = G.R; if (!R) return;
const OFF = /[?&]post=0\b/.test(location.search);
const VS = `layout(location=0) in vec3 aPos;out vec2 v;void main(){v=aPos.xy*0.5+0.5;gl_Position=vec4(aPos.xy,0.0,1.0);}`;
const FS_DOWN = `in vec2 v;out vec4 o;uniform sampler2D uA;uniform vec2 uPx;void main(){o=(texture(uA,v+uPx*vec2(-1.0,-1.0))+texture(uA,v+uPx*vec2(1.0,-1.0))+texture(uA,v+uPx*vec2(-1.0,1.0))+texture(uA,v+uPx))*0.25;}`;
const FS_BRIGHT = `in vec2 v;out vec4 o;uniform sampler2D uA;uniform vec2 uPx;uniform float uWh,uTh;
vec3 b(vec2 p){vec4 c=texture(uA,p);float l=max(max(c.r,c.g),c.b),n=min(min(c.r,c.g),c.b);return c.rgb*(smoothstep(uTh,uTh+0.22,l)*mix(0.45,1.0,c.a)*(1.0-uWh*c.a*(1.0-smoothstep(0.30,0.62,(l-n)/max(l,0.05)))));} /* v66 uWh: at night white cloth and pale sand do not glow of themselves, a flame (deep in colour) does */ /* the open sky glows less than sunlit things and flames */
void main(){vec3 s=b(v)*0.3+(b(v+vec2(uPx.x*1.4,0.0))+b(v-vec2(uPx.x*1.4,0.0)))*0.24+(b(v+vec2(uPx.x*3.2,0.0))+b(v-vec2(uPx.x*3.2,0.0)))*0.11;o=vec4(s,1.0);}`;
const FS_BLUR = `in vec2 v;out vec4 o;uniform sampler2D uA;uniform vec2 uPx;void main(){o=texture(uA,v)*0.227+(texture(uA,v+uPx*1.385)+texture(uA,v-uPx*1.385))*0.316+(texture(uA,v+uPx*3.231)+texture(uA,v-uPx*3.231))*0.0702;}`;
const FS_SHAFT = `in vec2 v;out vec4 o;uniform sampler2D uA;uniform vec2 uSun;uniform float uAsp,uRay,uBand,uTm;void main(){vec2 d=(uSun-v)/14.0;vec2 p=v;float s=0.0,w=1.0,t=0.0;
  float j=fract(sin(dot(v,vec2(12.98,78.23)))*43758.5);p+=d*j;for(int i=0;i<13;i++){vec4 c=texture(uA,p);float m=(1.0-c.a)*smoothstep(0.55,0.95,max(c.r,c.g));if(uRay>0.0)m*=1.0-smoothstep(0.10,0.44,length((p-uSun)*vec2(uAsp,1.0)));s+=m*w;t+=w;w*=0.93;p+=d;}
  float r=length((v-uSun)*vec2(uAsp,1.0));vec4 c0=texture(uA,v);float own=(1.0-c0.a)*smoothstep(0.55,0.95,max(c0.r,c0.g)); // v63 uRay: the rays show where they cross trees, walls and ground; the open sky itself is not bleached by them (0 = as before)
  float open=1.0-texture(uA,uSun).a; // (only the sky close to the sun sends rays; a sun that stands free in the sky has its glow already: the rays belong to one that is partly hidden)
  float ray=s/t*exp(-r*mix(1.9,1.5,uRay))*(1.0-uRay*own)*(1.0-0.62*uRay*open);
  if(uBand>0.0){vec2 dv=(v-uSun)*vec2(uAsp,1.0);float an=atan(dv.y,dv.x),b=0.5+0.5*sin(an*13.0+2.2*sin(an*5.0+uTm*0.11)+uTm*0.05),b2=0.5+0.5*sin(an*31.0-uTm*0.07); // v65 rays one can point at: the light is gathered into a few soft beams that fan out from the sun and turn slowly; between them it stays clear
    float beam=smoothstep(0.22,0.92,b)*(0.72+0.28*b2);ray=s/t*exp(-r*1.15)*(1.0-0.80*(1.0-c0.a))*(1.0-0.35*open)*mix(0.30,2.0,beam)*smoothstep(0.02,0.16,r)*uBand;}
  o=vec4(vec3(ray),1.0);}`;
/* v41 contact shade: 1/z runs straight across any flat surface, so a pair of opposite samples that lie nearer than the middle can only mean a hollow —
   where a jar meets the ground, under a bench, in the folds of a coat. No normals needed, no false shade on slopes. Quarter size, then blurred. */
const FS_AO = `in vec2 v;out vec4 o;uniform highp sampler2D uA;uniform vec2 uPx;uniform vec4 uPj;
float iz(vec2 p){return 1.0-texture(uA,p).r;}
void main(){float c=iz(v);if(c<1e-5){o=vec4(0.0);return;}float z=uPj.x/c;float s=0.0,a=fract(sin(dot(floor(gl_FragCoord.xy),vec2(12.9898,78.233)))*43758.5453)*3.1416;
  for(int i=0;i<5;i++){float r=(i<3?0.16:0.55)*(0.55+0.225*float(i%3));vec2 d=vec2(cos(a),sin(a))*clamp(r*uPj.y/z,0.0015,0.09);d.x*=uPj.z;a+=1.257;
    float p=iz(v+d),q=iz(v-d);float zp=uPj.x/max(p,1e-6),zq=uPj.x/max(q,1e-6);
    float k=((p+q)*0.5/c-1.0)*z/r,f=1.0-smoothstep(1.2,2.6,max(abs(zp-z),abs(zq-z))/r);s+=clamp(k*1.5-0.06,0.0,1.0)*f;}
  o=vec4(vec3(clamp(s*0.36,0.0,1.0)*(1.0-smoothstep(35.0,70.0,z))),1.0);}`;
/* v52 the moment of a blow (js/impact.js): the picture is smeared outward from the place and along the push, at half size, then laid over with a mask */
const FS_SMEAR = `in vec2 v;out vec4 o;uniform sampler2D uA;uniform vec4 uC,uV;void main(){vec2 d=(v-uC.xy)*uC.z+uV.xy;float j=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453);vec3 s=vec3(0.0);float t=0.0;for(int i=0;i<11;i++){float u=(float(i)+j)/11.0-0.35,w=1.0-abs(u-0.1)*0.9;s+=vec3(texture(uA,v-d*(u+0.05)).r,texture(uA,v-d*u).g,texture(uA,v-d*(u-0.05)).b)*w;t+=w;}o=vec4(s/t,1.0);}`;
const FS_LAY = `in vec2 v;out vec4 o;uniform sampler2D uA;uniform vec4 uC,uV;void main(){vec2 q=(v-uC.xy)*vec2(uC.w,1.0);float r=length(q),m=max(smoothstep(0.09,0.40,r)*min(uC.z*4.5,1.0),smoothstep(0.05,0.30,r)*uV.w);
  vec2 e=v-0.5;float ed=smoothstep(0.16,0.62,dot(e,e)*1.5+dot(e,-uV.xy)*3.2*step(0.0001,dot(uV.xy,uV.xy))*0.5)*uV.z;vec3 c=texture(uA,v).rgb;float l=dot(c,vec3(0.3,0.59,0.11));c=mix(c,vec3(l*0.95+0.10,l*0.22,l*0.18),ed*0.8);o=vec4(c,clamp(max(m,ed),0.0,0.96));}`;
const FS_FIN = `in vec2 v;out vec4 o;uniform sampler2D uA,uB,uS,uD,uO;uniform highp sampler2D uZ;uniform vec4 uPj;uniform vec2 uPx;uniform vec4 uK;uniform vec3 uSunCol;uniform vec4 uDof,uLens;uniform float uAA,uNight,uT,uPj2,uPj0;uniform vec4 uWarp;uniform vec4 uGfx; // v61 G.GFX (js/core.js): x = the line, y = the contact shade; 0 = as before
float lum(vec3 c){return dot(c,vec3(0.299,0.587,0.114));}
/* v50 between waking and dreaming the picture itself ripples like water and slowly turns (uWarp.x), and in a dream its edges stay soft (uWarp.y) */
vec2 warpV(vec2 p){if(uWarp.x<0.002)return p;vec2 a=vec2(uPx.y/uPx.x,1.0),q=(p-vec2(0.5,0.54))*a;float r=length(q),k=uWarp.x;q+=q/max(r,0.001)*sin(r*34.0-uWarp.z*5.5)*0.022*k*smoothstep(0.0,0.12,r);float t=k*k*1.15*exp(-r*2.0),c=cos(t),s=sin(t);q=mat2(c,s,-s,c)*q*(1.0-0.3*k*k);return clamp(q/a+vec2(0.5,0.54),0.001,0.999);}
void main(){
  vec2 wp=warpV(v);
#define v wp
  vec3 c;{ // v37 the picture is enlarged here, not by the browser: a cubic filter keeps lines clean when it was drawn smaller than the screen
    vec2 sp=v/uPx,tc=floor(sp-0.5)+0.5,f=sp-tc,w0=f*(-0.5+f*(1.0-0.5*f)),w1=1.0+f*f*(-2.5+1.5*f),w2=f*(0.5+f*(2.0-1.5*f)),w3=f*f*(-0.5+0.5*f),w12=w1+w2,t0=(tc-1.0)*uPx,t3=(tc+2.0)*uPx,t12=(tc+w2/w12)*uPx;
    vec4 s=vec4(texture(uA,t12).rgb,1.0)*w12.x*w12.y+vec4(texture(uA,vec2(t12.x,t0.y)).rgb,1.0)*w12.x*w0.y+vec4(texture(uA,vec2(t0.x,t12.y)).rgb,1.0)*w0.x*w12.y+vec4(texture(uA,vec2(t3.x,t12.y)).rgb,1.0)*w3.x*w12.y+vec4(texture(uA,vec2(t12.x,t3.y)).rgb,1.0)*w12.x*w3.y;c=clamp(s.rgb/s.a,0.0,1.0);}
#ifdef AA
  { // edge smoothing where the picture was not multisampled
    vec3 a=texture(uA,v+uPx*vec2(-0.75,-0.75)).rgb,b=texture(uA,v+uPx*vec2(0.75,-0.75)).rgb,d=texture(uA,v+uPx*vec2(-0.75,0.75)).rgb,e=texture(uA,v+uPx*0.75).rgb;
    float la=lum(a),lb=lum(b),ld=lum(d),le=lum(e),lc=lum(c),mn=min(lc,min(min(la,lb),min(ld,le))),mx=max(lc,max(max(la,lb),max(ld,le)));
    if(mx-mn>max(0.045,mx*0.12)){vec2 dir=vec2(-((la+lb)-(ld+le)),((la+ld)-(lb+le)));float rd=max((la+lb+ld+le)*0.03,0.008),m=1.0/(min(abs(dir.x),abs(dir.y))+rd);dir=clamp(dir*m,-6.0,6.0)*uPx;
      vec3 r1=0.5*(texture(uA,v+dir*(1.0/3.0-0.5)).rgb+texture(uA,v+dir*(2.0/3.0-0.5)).rgb),r2=r1*0.5+0.25*(texture(uA,v-dir*0.5).rgb+texture(uA,v+dir*0.5).rgb);float l2=lum(r2);c=(l2<mn||l2>mx)?r1:r2;}
    else{vec3 av=(a+b+d+e)*0.25;c=clamp(c+(c-av)*0.45,min(c,min(min(a,b),min(d,e))),max(c,max(max(a,b),max(d,e))));}
  }
#endif
  float soft=0.0;
#ifdef DOF
  if(uDof.x>0.01){ // v60 uLens (js/lens.js): x..y the far side goes soft, z..w the near side (a shoulder, a jar before the lens), with a soft rim
    float n2=2.0*uDof.z*uDof.w,sm=uDof.w+uDof.z,df=uDof.w-uDof.z;
#define ZAT(p) (n2/(sm-(texture(uZ,p).r*2.0-1.0)*df))
    float z=ZAT(v),k=smoothstep(uLens.x,uLens.y,z);
    {vec2 e=uPx*uPj0*9.0;float n=1.0-smoothstep(uLens.z,uLens.w,z),f=0.0,q; // (four looks round about: a soft rim for what is near, and no halo of the sharp man in the soft hills behind him)
      q=ZAT(v+e);f+=smoothstep(uLens.x*0.8,uLens.x*1.1,q);n+=1.0-smoothstep(uLens.z,uLens.w,q);q=ZAT(v-e);f+=smoothstep(uLens.x*0.8,uLens.x*1.1,q);n+=1.0-smoothstep(uLens.z,uLens.w,q);e.x=-e.x;
      q=ZAT(v+e);f+=smoothstep(uLens.x*0.8,uLens.x*1.1,q);n+=1.0-smoothstep(uLens.z,uLens.w,q);q=ZAT(v-e);f+=smoothstep(uLens.x*0.8,uLens.x*1.1,q);n+=1.0-smoothstep(uLens.z,uLens.w,q);
      k*=f*f*0.0625;if(uLens.w>0.0)k=max(k,n*0.2);}
    k*=uDof.x;soft=k;c=mix(c,texture(uD,v).rgb,k);}
#endif
#ifdef INK
  { // v41 a fine drawn line where one thing ends in front of another (1/z again: a flat floor never makes a line), and the soft contact shade
    float zc=1.0-texture(uZ,v).r;float sky=texture(uA,v).a;
#ifdef AO
    float ao=texture(uO,v).r;float skn=uGfx.y*step(0.9885,sky)*(1.0-step(0.9960,sky)); // v67 on skin (marked in js/core.js) the shade is a deeper brown: the violet one laid a grey-mauve patch on every neck and open collar
    c*=mix(vec3(1.0),mix(mix(vec3(0.56,0.50,0.60),vec3(0.66,0.62,0.80),uGfx.y),vec3(0.86,0.73,0.66),skn),ao*mix(0.72,0.58,uGfx.y)); // (v61 the contact shade is lighter and cooler: a clean blue-violet, not soot)
#endif
    vec2 e=uPj.w*uPx;float l=1.0-texture(uZ,v-vec2(e.x,0.0)).r,r=1.0-texture(uZ,v+vec2(e.x,0.0)).r,u=1.0-texture(uZ,v+vec2(0.0,e.y)).r,d=1.0-texture(uZ,v-vec2(0.0,e.y)).r;
    float m=max(zc,1e-6),z=uPj.x/m,pxa=uPj.w*uPx.y/uPj.y*0.5; // (size of a pixel at one metre)
    float cv=max(max((zc*2.0-l-r),(zc*2.0-u-d)),0.0)/m; // only on the nearer side: the line belongs to the thing in front
    float gap=cv*z,sil=smoothstep(0.05,0.16,gap)*smoothstep(6.0,16.0,cv/pxa);
    float grn=clamp((c.g-max(c.r*0.98,c.b))*5.0,0.0,1.0);
    // A hair or a leaf can cover just one MSAA sample in front of sky.
    // A partial sample must not pick up the full ink of a solid surface.
    float grass=1.0-step(0.963,sky),leaf=step(0.963,sky)*(1.0-step(0.985,sky)); // (marked in js/core.js)
    sil=mix(sil,smoothstep(0.25,1.6,gap)*smoothstep(8.0,22.0,cv/pxa)*0.42,max(leaf,grn*0.7));
    sil*=1.0-.73*smoothstep(.019,.116,c.g-max(c.r*.967,c.b));
    float k=sil*(1.0-grass)*(1.0-smoothstep(26.0,60.0,z))*uPj2;
    vec3 ik=c*vec3(0.40,0.30,0.30)+vec3(0.020,0.008,0.012);float ka=k*0.80;
    if(uGfx.x>0.0){ // v61 the line: a third as strong, gone by the middle distance, and a darker, fuller tone of what lies under it instead of one brown-violet
      float li=lum(c);ik=mix(ik,clamp(mix(vec3(li),c,1.7),0.0,1.0)*vec3(0.50,0.46,0.56),uGfx.x);ka*=mix(1.0,0.40*(1.0-smoothstep(12.0,34.0,z)),uGfx.x);}
    c=mix(c,ik,ka*(1.0-0.85*soft));
  }
#endif
  if(uWarp.x+uWarp.y>0.002){vec2 q=v-0.5;float k=clamp(uWarp.x*0.85+uWarp.y*smoothstep(0.10,0.42,dot(q,q)*1.6),0.0,1.0);c=mix(c,texture(uD,v).rgb,k);c+=vec3(0.30,0.22,0.36)*uWarp.x*uWarp.x*0.6;}
  vec3 bl=texture(uB,v).rgb*uK.x;c=1.0-(1.0-c)*(1.0-clamp(bl,0.0,1.0));
#ifdef SHAFT
  c+=uSunCol*texture(uS,v).r*uK.y*(1.0-c*0.55);
#endif
#ifdef PAINT
  { // v41 the last wash: gentle depth, warm light over slate-violet shade, clean colours, hardly any vignette, no grain
    vec3 wide=texture(uD,v).rgb;c+=clamp((c-wide)*0.16,-0.04,0.04);c=clamp(c,0.0,1.0);
    float l=lum(c);c=mix(c,c*c*(3.0-2.0*c),0.24);
    c*=mix(vec3(0.95,0.975,1.07),vec3(1.035,1.0,0.955),smoothstep(0.10,0.66,l));
    float st=max(max(c.r,c.g),c.b)-min(min(c.r,c.g),c.b);c=mix(vec3(lum(c)),c,1.0+0.14*(1.0-st));
    if(uGfx.z>0.0)c=c*(1.0-0.034*uGfx.z)+vec3(0.026,0.029,0.038)*uGfx.z; // v62 by day the darks are lifted a little, toward the sky's blue: nothing in daylight goes near black
    vec2 q=v-0.5;c*=1.0-(uK.z+0.05)*smoothstep(0.25,1.0,dot(q,q)*2.0);
    c+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-0.5)/255.0;
    o=vec4(clamp(c,0.0,1.0),1.0);return;
  }
#elif defined(REAL)
  { // v34 film: local contrast, deep but open shadows, amber highlights over slate shade, dusty greens, grain
    vec3 wide=texture(uD,v).rgb;c+=clamp((c-wide)*0.30,-0.07,0.07);c=clamp(c,0.0,1.0);
    float l=lum(c);c=mix(c,c*c*(3.0-2.0*c),0.42);
    float gr=clamp((c.g-max(c.r*0.96,c.b))*4.0,0.0,1.0);c=mix(c,vec3(l*0.99,l*0.985,l*0.74),gr*0.42);
    c=mix(vec3(lum(c)),c,0.90);
    c*=mix(vec3(0.90,0.97,1.09),vec3(1.075,1.0,0.89),smoothstep(0.08,0.62,l));c=c*0.965+vec3(0.020,0.017,0.021);
    vec2 q=v-0.5;c*=1.0-(uK.z+0.24)*smoothstep(0.18,0.95,dot(q,q)*2.0);
    float gn=fract(sin(dot(floor(gl_FragCoord.xy/1.5)+uT,vec2(12.9898,78.233)))*43758.5453)-0.5;c+=gn*0.016*(1.0-0.6*l);
    o=vec4(clamp(c,0.0,1.0),1.0);return;
  }
#endif
  // grade: a gentle S-curve, warm lights, blue-violet shade, a touch more life in the weak colours
  float l=lum(c);c=mix(c,c*c*(3.0-2.0*c),0.26*uK.w);
  c*=mix(vec3(0.965,0.985,1.06),vec3(1.022,1.006,0.978),smoothstep(0.12,0.72,l));
  float sat=max(max(c.r,c.g),c.b)-min(min(c.r,c.g),c.b);c=mix(vec3(lum(c)),c,1.0+0.16*(1.0-sat)*uK.w);
  vec2 q=v-0.5;c*=1.0-uK.z*smoothstep(0.35,1.05,dot(q,q)*2.0);
  c+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-0.5)/255.0;
  o=vec4(clamp(c,0.0,1.0),1.0);
}`;
const Post = R.post = { level: OFF ? 0 : 2, msaa: 4, w: 0, h: 0, ok: null, dof: 0, dofDist: 6, t: null };
let gl, Pg = null, q = null;
const tex = (w, h, depth) => { const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, t); gl.texStorage2D(gl.TEXTURE_2D, 1, depth ? gl.DEPTH_COMPONENT24 : gl.RGBA8, w, h); const f = depth ? gl.NEAREST : gl.LINEAR;
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, f); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, f); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); return t; };
const fbo = (c, d) => { const f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, c, 0); if (d) gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, d, 0); return f; };
function drop() { const T = Post.t; if (!T) return; for (const k of T.tex) gl.deleteTexture(k); for (const k of T.fb) gl.deleteFramebuffer(k); for (const k of T.rb) gl.deleteRenderbuffer(k); Post.t = null; }
Post.drop = () => { if (gl) drop(); };
function build(W, H, ms) {
  drop(); const T = { tex: [], fb: [], rb: [], W, H, ms }; const tx = (w, h, d) => { const t = tex(w, h, d); T.tex.push(t); return t; }, fb = (c, d) => { const f = fbo(c, d); T.fb.push(f); return f; };
  T.col = tx(W, H); T.dep = tx(W, H, true); T.main = fb(T.col, T.dep); let ok = gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE;
  if (ok && ms > 0) { const rb = (fmt) => { const r = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, r); gl.renderbufferStorageMultisample(gl.RENDERBUFFER, ms, fmt, W, H); T.rb.push(r); return r; };
    const c = rb(gl.RGBA8), d = rb(gl.DEPTH_COMPONENT24); T.msf = gl.createFramebuffer(); T.fb.push(T.msf); gl.bindFramebuffer(gl.FRAMEBUFFER, T.msf); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, c); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, d);
    if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) T.msf = null; }
  const w4 = T.w4 = Math.max(8, W >> 2), h4 = T.h4 = Math.max(8, H >> 2), w8 = T.w8 = Math.max(4, W >> 3), h8 = T.h8 = Math.max(4, H >> 3);
  T.q = tx(w4, h4); T.fq = fb(T.q); T.q2 = tx(w4, h4); T.fq2 = fb(T.q2); T.b1 = tx(w8, h8); T.f1 = fb(T.b1); T.b2 = tx(w8, h8); T.f2 = fb(T.b2); T.s = tx(w8, h8); T.fs = fb(T.s); if (G.PAINT) { T.ao = tx(w4, h4); T.fa = fb(T.ao); T.ao2 = tx(w4, h4); T.fa2 = fb(T.ao2); }
  T.h = tx(W >> 1, H >> 1); T.fh = fb(T.h);
  gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.bindRenderbuffer(gl.RENDERBUFFER, null);
  if (!ok) { drop(); return false; } Post.t = T; return true;
}
function setup() {
  gl = R.gl; const C = f => R.handOver(VS, f); Pg = { down: C(FS_DOWN), bright: C(FS_BRIGHT), blur: C(FS_BLUR), shaft: C(FS_SHAFT), ao: C(FS_AO), smear: C(FS_SMEAR), lay: C(FS_LAY) }; for (const k in Pg) R.ready(Pg[k]); q = {};
  Post.max = gl.getInternalformatParameter ? Math.max(0, ...(gl.getInternalformatParameter(gl.RENDERBUFFER, gl.RGBA8, gl.SAMPLES) || [0])) : 0;
}
const finK = (aa, dof, sh, ink) => (aa ? 1 : 0) + (dof ? 2 : 0) + (sh ? 4 : 0) + (ink ? 8 : 0) + (ink && Post.level >= 2 ? 16 : 0);
const give = (aa, dof, sh, ink) => { const k = finK(aa, dof, sh, ink); return q[k] || (q[k] = R.handOver(VS, FS_FIN, [aa && 'AA', dof && 'DOF', sh && 'SHAFT', ink && 'INK', ink && Post.level >= 2 && 'AO'].filter(Boolean))); };
const fin = (aa, dof, sh, ink) => R.ready(give(aa, dof, sh, ink));
/* v48 the finish with a soft background is first needed when a scene begins, and the one with sun shafts when he turns to the sun: made only then,
   they held that very frame. Now all of them are handed over at the start and each is tried once on a single point, one a frame. */
let wk = -1, WL = [];
function ahead(aa, ink, lite) { const k = finK(aa, 0, 0, ink) + (lite ? 64 : 0); if (k !== wk) { wk = k; WL = []; for (const [d, s] of lite ? [[0, 1], [1, 0], [1, 1]] : [[1, 0], [0, 1], [1, 1]]) WL.push(give(aa, d, s, ink)); WL.t = 12; return; } /* v63 lite: the tier without a far blur still gets its finish with sun rays ahead of time */ if (!WL.length || --WL.t > 0) return; WL.t = 3;
  const P = R.ready(WL.shift()), z = P.U; gl.useProgram(P.p); for (const [u, n] of [['uA', 0], ['uB', 1], ['uS', 2], ['uD', 3], ['uZ', 5], ['uO', 6]]) if (z[u]) gl.uniform1i(z[u], n); gl.enable(gl.SCISSOR_TEST); gl.scissor(0, 0, 1, 1); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.disable(gl.SCISSOR_TEST); }
// Until the next begin(), these textures and the final program's
// uniforms are exactly those of the last frame, even after WebGL
// discards the default framebuffer. Only redraw the fullscreen triangle
// when a cut actually needs an outgoing picture.
let lastProgram=null;
Post.replay=()=>{
  const T=Post.t,P=lastProgram;
  if(!T||!P||!gl||gl.isContextLost())return false;
  gl.bindFramebuffer(gl.FRAMEBUFFER,null);
  gl.viewport(0,0,gl.canvas.width,gl.canvas.height);
  gl.disable(gl.DEPTH_TEST);gl.depthMask(false);gl.disable(gl.BLEND);gl.disable(gl.CULL_FACE);
  gl.useProgram(P.p);gl.bindVertexArray(R.fs.vao);
  const bind=(n,t,u)=>{if(u&&t){gl.activeTexture(gl.TEXTURE0+n);gl.bindTexture(gl.TEXTURE_2D,t);}};
  const U=P.U;
  bind(0,T.col,U.uA);bind(1,T.b2,U.uB);bind(2,T.s,U.uS);
  bind(3,T.q,U.uD);bind(5,T.dep,U.uZ);bind(6,T.ao,U.uO);
  gl.activeTexture(gl.TEXTURE0);gl.drawArrays(gl.TRIANGLES,0,3);
  gl.bindTexture(gl.TEXTURE_2D,null);gl.enable(gl.DEPTH_TEST);gl.depthMask(true);gl.enable(gl.CULL_FACE);
  return true;
};
Post.begin = function (W, H) {
  lastProgram=null;
  R.a2c = false; if (OFF || !Post.level || Post.ok === false || W < 16 || H < 16) return false;
  try {
    if (!Pg) setup(); const ms = Math.min(Post.msaa || 0, Post.max || 0), T = Post.t;
    if (!T || T.W !== W || T.H !== H || T.ms !== ms) { if (!build(W, H, ms)) { Post.ok = false; return false; } }
  } catch (e) { console.warn('post off:', e && e.message); Post.ok = false; if (gl) { gl.bindFramebuffer(gl.FRAMEBUFFER, null); try { drop(); } catch (e2) { } } return false; }
  Post.ok = true; const T = Post.t; R.a2c = !!T.msf; gl.bindFramebuffer(gl.FRAMEBUFFER, T.msf || T.main); gl.viewport(0, 0, W, H); return true;
};
const SV = [0, 0, 0];
Post.end = function (W, H, S) {
  const T = Post.t, env = S.env, full = Post.level >= 2, dof = (full || Post.lens && T.ao && !Post.noInk) && Post.dof > 0.01 /* v60 phones on the middle tier too, while a scene or a talk runs (js/lens.js): two quarter-size passes */, ink = !!T.ao && !Post.noInk, pj = [S.near || 0.15, 0.5 / Math.tan((S.fov || 1) / 2), H / W, Math.max(1, H / 1000)];
  if (T.msf) { gl.bindFramebuffer(gl.READ_FRAMEBUFFER, T.msf); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, T.main); gl.blitFramebuffer(0, 0, W, H, 0, 0, W, H, gl.COLOR_BUFFER_BIT | (dof || ink ? gl.DEPTH_BUFFER_BIT : 0), gl.NEAREST);
    if (gl.invalidateFramebuffer) gl.invalidateFramebuffer(gl.READ_FRAMEBUFFER, [gl.COLOR_ATTACHMENT0, gl.DEPTH_ATTACHMENT]); }
  gl.disable(gl.DEPTH_TEST); gl.depthMask(false); gl.disable(gl.BLEND); gl.disable(gl.CULL_FACE); gl.bindVertexArray(R.fs.vao);
  const pass = (P, f, w, h, src, px, py, more) => { gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.viewport(0, 0, w, h); gl.useProgram(P.p); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, src); gl.uniform1i(P.U.uA, 0); if (P.U.uPx) gl.uniform2f(P.U.uPx, px, py); if (more) more(P.U); gl.drawArrays(gl.TRIANGLES, 0, 3); };
  const Im = G.Impact; if (Im && Im.on) { const kx = Im.vx * Im.dir * 0.17, ky = Im.vy * Im.dir * 0.17, up = u => { gl.uniform4f(u.uC, Im.cx, Im.cy, Im.rad * 0.42, W / H); gl.uniform4f(u.uV, kx, ky, Im.red, Math.min(1, Im.dir * 1.6)); };
    pass(Pg.smear, T.fh, W >> 1, H >> 1, T.col, 0, 0, up); gl.enable(gl.BLEND); gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ZERO, gl.ONE); pass(Pg.lay, T.main, W, H, T.h, 0, 0, up); gl.disable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); }
  pass(Pg.down, T.fq, T.w4, T.h4, T.col, 1 / W, 1 / H);
  pass(Pg.bright, T.f1, T.w8, T.h8, T.q, 1 / T.w8, 1 / T.h8, u => { gl.uniform1f(u.uTh, 0.80 - 0.26 * env.night); if (u.uWh) gl.uniform1f(u.uWh, G.GFX && G.GFX.on && G.GFX.fireSoft ? 0.85 * env.night : 0); }); pass(Pg.blur, T.f2, T.w8, T.h8, T.b1, 0, 1 / T.h8); pass(Pg.blur, T.f1, T.w8, T.h8, T.b2, 2.2 / T.w8, 0); pass(Pg.blur, T.f2, T.w8, T.h8, T.b1, 0, 2.2 / T.h8);
  // the sun on the screen (for the shafts)
  let shaft = 0; const m = R.VP, d = env.sunDir, x = S.cam[0] + d[0] * 500, y = S.cam[1] + d[1] * 500, z = S.cam[2] + d[2] * 500, cw = m[3] * x + m[7] * y + m[11] * z + m[15];
  const gx = G.GFX && G.GFX.on && G.GFX.shaft && env.atm ? G.GFX.shaft : 0; // v63 rays of light on every tier that has this pass (the eighth-size picture they are made in is there anyway), stronger in hazy air and under a low sun
  if ((full || gx) && !S.indoor && cw > 1) { SV[0] = (m[0] * x + m[4] * y + m[8] * z + m[12]) / cw * 0.5 + 0.5; SV[1] = (m[1] * x + m[5] * y + m[9] * z + m[13]) / cw * 0.5 + 0.5; const o = Math.max(Math.abs(SV[0] - 0.5), Math.abs(SV[1] - 0.5)); shaft = Math.max(0, Math.min(1, (1.05 - o) / 0.5)) * (1 - env.night) * (1 - Math.max(0, (env.cloud || 0) - 0.5) * 1.8); }
  if (shaft > 0.02) pass(Pg.shaft, T.fs, T.w8, T.h8, T.q, 0, 0, u => { gl.uniform2f(u.uSun, SV[0], SV[1]); gl.uniform1f(u.uAsp, W / H); if (u.uRay) gl.uniform1f(u.uRay, gx ? 0.72 : 0); if (u.uBand) gl.uniform1f(u.uBand, gx && G.GFX.beam ? G.GFX.beam : 0); if (u.uTm) gl.uniform1f(u.uTm, (performance.now() / 1000) % 1000); });
  if (dof) { pass(Pg.blur, T.fq2, T.w4, T.h4, T.q, 1.25 / T.w4, 0); pass(Pg.blur, T.fq, T.w4, T.h4, T.q2, 0, 1.25 / T.h4); }
  if (ink && full) { pass(Pg.ao, T.fa, T.w4, T.h4, T.dep, 1 / T.w4, 1 / T.h4, u => gl.uniform4fv(u.uPj, pj)); pass(Pg.blur, T.fa2, T.w4, T.h4, T.ao, 0.9 / T.w4, 0); pass(Pg.blur, T.fa, T.w4, T.h4, T.ao2, 0, 0.9 / T.h4); }
  const P = fin(!T.msf, dof, shaft > 0.02, ink), U = P.U; gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, gl.canvas.width, gl.canvas.height); if (full) ahead(!T.msf, ink); else if (gx || G.Lens) ahead(!T.msf, ink, 1); gl.useProgram(P.p); /* v37 the canvas may be finer than the picture */
  const bind = (n, t, u) => { if (!u) return; gl.activeTexture(gl.TEXTURE0 + n); gl.bindTexture(gl.TEXTURE_2D, t); gl.uniform1i(u, n); };
  bind(0, T.col, U.uA); bind(1, T.b2, U.uB); bind(2, T.s, U.uS); bind(3, T.q, U.uD); bind(5, T.dep, U.uZ); if (U.uGfx) { const g = G.GFX || {}, on = g.on ? 1 : 0; gl.uniform4f(U.uGfx, on * (g.ink || 0), on * (g.ao || 0), on * (g.glow || 0) * (1 - (env.night || 0)) * (S.indoor ? 0.4 : 1), 0); } if (ink) { if (full) bind(6, T.ao, U.uO); gl.uniform4fv(U.uPj, pj); gl.uniform1f(U.uPj2, (Post.ink === undefined ? 1 : Post.ink) * (Im && Im.on ? 1 - 0.85 * Math.min(1, (Im.rad + Im.dir) * 2.2) : 1)); } gl.activeTexture(gl.TEXTURE0);
  if (U.uPx) gl.uniform2f(U.uPx, 1 / W, 1 / H); gl.uniform4f(U.uK, (0.50 + 0.35 * env.night) * (Post.glow || 1) * (G.GFX && G.GFX.on && G.GFX.glow ? 1 + 0.18 * G.GFX.glow : 1), 0.62 * shaft * (gx ? gx * (0.95 + 0.75 * env.atm.halo) : 1), 0.13 + 0.09 * Math.min(1, Post.dof || 0), 1); if (U.uSunCol) gl.uniform3fv(U.uSunCol, env.sunCol); { const D = G.DW; if (U.uWarp) gl.uniform4f(U.uWarp, D ? D.warp || 0 : 0, D && D.on && D.on() ? 0.7 : 0, (performance.now() / 1000) % 1000, 0); } if (U.uT) gl.uniform1f(U.uT, Math.floor((S.time || 0) * 14) % 61);
  if (U.uDof) gl.uniform4f(U.uDof, Math.min(1, Post.dof) * (Post.lens ? Post.lensK : 1), Post.dofDist, S.near || 0.15, S.far || 900); if (U.uLens) { const d = Post.dofDist, L = Post.lens; if (L) gl.uniform4f(U.uLens, L[0], L[1], L[2], L[3]); else gl.uniform4f(U.uLens, d * 1.35 + 1.2, d * 3.2 + 9, 0, 0); } if (U.uPj0) gl.uniform1f(U.uPj0, pj[3]);
  gl.drawArrays(gl.TRIANGLES, 0, 3); gl.bindTexture(gl.TEXTURE_2D, null);
  gl.enable(gl.DEPTH_TEST); gl.depthMask(true); gl.enable(gl.CULL_FACE);
  lastProgram=P;
};
})(window.G);
