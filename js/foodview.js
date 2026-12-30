/* 약속의 길 — v38 음식을 그리는 작은 화면 (foodview.js)
   게임 화면과 따로 된 WebGL 화면 하나로 요리 장면도, 가방·요리책의 음식 사진도 그려요. 쓰지 않을 때는 크기를 1로 줄여 기억 장치를 아껴요.
   F.V.mesh(b) → 모형 · F.V.draw(list, cam, opt) → 한 장 그리기 · F.icon(k) → 사진 주소(없으면 '') */
'use strict';
(function (G) {
const F = G.Food; if (!F) return;
const V = F.V = {}, NF = F._.NF, cos = Math.cos, sin = Math.sin;
let fx = null, pp = null, po = null, gl = null, cv = null, pr = null, ps = null, pq = null, sh = null, SZ = 1024, dead = false; const L = {};
const NOISE = `
float h3(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float ns(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fb(vec3 p){return ns(p)*.55+ns(p*2.1+3.)*.28+ns(p*4.3+7.)*.17;}`;
const VS = `#version 300 es
precision highp float;layout(location=0)in vec3 aP;layout(location=1)in vec3 aN;layout(location=2)in vec3 aC;layout(location=3)in vec3 aW;layout(location=4)in vec4 aM;layout(location=5)in float aO;
uniform mat4 uM,uV,uL;uniform float uT,uWob;out vec3 vP,vW,vN,vC,vR;out vec4 vS;out float vO;out vec4 vL;
void main(){vec3 p=aP;if(uWob>0.)p.y+=sin(p.x*9.+uT*3.)*cos(p.z*8.-uT*2.3)*.008*uWob;vec4 w=uM*vec4(p,1.);vP=aP;vW=w.xyz;vN=mat3(uM)*aN;vC=aC;vR=aW;vS=aM;vO=aO;vL=uL*(w+vec4(normalize(vN)*.016,0.));gl_Position=uV*w;}`;
const FS = `#version 300 es
precision highp float;precision highp sampler2DShadow;in vec3 vP,vW,vN,vC,vR;in vec4 vS;in float vO;in vec4 vL;out vec4 o;
uniform vec3 uEye,uKey,uKeyC,uTint,uAmb;uniform float uT,uCook,uCook2,uA,uFire,uExp,uWet;uniform vec4 uClip;uniform sampler2DShadow uS;uniform float uPx,uLinear;
${NOISE}
float ed(float a,float x){float w=max(fwidth(x),.012);return smoothstep(a-w,a+w,x);}
float w0(float x){return min(x,1.);}
float shad(){vec3 p=vL.xyz/vL.w*.5+.5;if(p.x<0.||p.y<0.||p.x>1.||p.y>1.)return 1.;float s=0.;p.z-=.0050;for(int i=0;i<4;i++)s+=texture(uS,vec3(p.xy+(vec2(i&1,i>>1)-.5)*uPx*2.2,p.z));return s*.25;}
void main(){if(dot(vP,uClip.xyz)>uClip.w)discard;
 int k=int(vS.w+.5);vec3 N=normalize(vN),E=normalize(uEye-vW),P=vP;if(dot(N,E)<0.)N=-N;float g=vS.x,ss=vS.y,ck=vS.z;
 float cook=mix(uCook,uCook2,smoothstep(-.3,.3,-N.y)),t=smoothstep(0.,1.,cook);vec3 c=mix(vR,vC,t);c=pow(c,vec3(.80));{float l=dot(c,vec3(.3,.59,.11));c=clamp(mix(vec3(l),c,1.10),0.,1.);}float n1=ns(P*5.);
 /* v40 셀 애니메이션: 결은 붓으로 찍은 듯 경계가 또렷한 무늬로만 */
 if(k==1){float f=ns(vec3(P.x*4.,P.y*15.,P.z*13.));c=mix(c,c*.86,ed(.58,f));c=mix(c,min(c*1.16+.08,1.),ed(.70,ns(P*8.+4.))*(1.-.5*t));float q=ns(P*5.5+21.);c=mix(c,c*vec3(.60,.46,.42),ed(.56,q)*t*.8);c=mix(c,vec3(.24,.11,.07),ed(.74,q)*t*.35*(1.+ck));}
 else if(k==2){float q=ns(P*4.6+2.)*.75+ns(P*11.)*.25;c=mix(c,mix(c,vec3(.80,.47,.17),.62),ed(.46,q)*t);c=mix(c,vec3(.66,.36,.14),ed(.66,q)*t*.7);c=mix(c,min(c*1.12+.05,1.),ed(.72,ns(P*9.+5.))*.6);}
 else if(k==3){float r=ns(vec3(P.xz*4.,uT*.35));c*=.96;c=mix(c,min(c*1.18+.05,1.),ed(.60,r)*.8);c=mix(c,c*.86,ed(.68,1.-r)*.7);}
 else if(k==4){float w=fract(P.z*2.6+ns(P*vec3(1.3,2.,2.4))*1.5),l=smoothstep(.03,.06,w)*(1.-smoothstep(.10,.13,w));c*=.97+.07*ed(.5,ns(P*vec3(.8,2.,5.)));c=mix(c,c*.78,l*.7);}
 else if(k==5){c=mix(c,c*.90,ed(.55,ns(P*vec3(2.,11.,2.)))*.8);}
 else if(k==6){c=mix(c,min(c*1.2+.05,1.),ed(.55,n1)*.6);}
 else if(k==7){c=mix(c,c*.92,ed(.6,ns(P*vec3(7.,3.,7.))));}
 else if(k==8){float q=ns(P*4.5+1.)*.7+ns(P*10.)*.3;c=mix(c,c*vec3(.74,.52,.36),ed(.50,q)*t*.8);c=mix(c,vec3(.44,.21,.08),ed(.70,q)*t*.5);c=mix(c,min(c*1.2+.07,1.),ed(.72,ns(P*8.+9.))*.6);}
 else if(k==11){c=mix(c,vec3(.95,.84,.66),.55);c=mix(c,vec3(1.,.97,.88),ed(.62,fract(P.z*1.6+P.y*1.2+.2)));}
 else if(k==9){c=mix(c,c*.84,ed(.55,ns(P*4.)));c=mix(c,c*1.14,ed(.70,ns(P*6.+3.)));}
 if(k==13){float R=length(P.xz),q=ns(P*2.3)*.9+ns(P*6.)*.45+ns(P*17.)*.2;if(R>2.0+q*.9)discard;}
 vec3 glow=vec3(0.);float self=0.;
 if(k==10){float q=ns(P*4.+vec3(0,-uT*.25,0))*.7+ns(P*9.+uT*.2)*.3+.06*sin(uT*3.+P.x*7.);c=vec3(.23,.15,.17);self=ed(.47,q)*min(1.,uFire*1.3);glow=mix(vec3(.93,.27,.09),mix(vec3(1.,.58,.14),vec3(1.,.90,.48),ed(.68,q)),ed(.57,q));}
 if(ck>0.){float m=ns(P*5.+11.);c=mix(c,vec3(.27,.13,.08),ed(1.10,cook*.62+m*.62)*ck*.75*step(.6,cook));c=mix(c,vec3(.10,.08,.08),smoothstep(1.2,1.9,cook+.35*m)*ck*.92);}
 float ao=vO,sd=shad(),nl=dot(N,uKey),nv=max(dot(N,E),0.);
 float lit=smoothstep(-.02,.05,nl+ss*.16-.06+(ao-1.)*.10)*mix(1.,smoothstep(.35,.62,sd),1.),deep=1.-smoothstep(-.52,-.44,nl+(ao-1.)*.5+ss*.2);
 vec3 shc=mix(vec3(.68,.56,.68),vec3(.84,.66,.64),ss);shc=mix(shc,vec3(.80,.77,.87),smoothstep(.62,.86,min(c.r,min(c.g,c.b)))*.9);vec3 col=mix(c*shc,min(c*vec3(1.06,1.02,.96),1.),lit);col=mix(col,col*vec3(.80,.74,.84),deep*.8);
 col=mix(col,col*vec3(1.28,1.,.74)+vec3(.07,.03,0.),smoothstep(.30,.36,dot(N,normalize(vec3(.35,-.75,.55))))*(1.-lit*.6)*min(1.,uFire*1.1)*(k==1?.45:.75));
 float wet=0.;if(uWet>0.&&(k==1||k==8)){wet=uWet*smoothstep(.25,.7,cook);g=min(1.,g+.35*w0(wet));}
 vec3 H=normalize(uKey+E);float nh=max(dot(N,H),0.),th=mix(1.02,.968,smoothstep(.28,1.,g))+(k==1?.012:0.),sp=smoothstep(th,th+.008,nh+.022*(ns(P*7.)-.5))*smoothstep(.3,.55,sd);if(N.y>.975&&(k==3||k==12||k==0)&&g>.7){float b=ns(vec3(P.x*2.2+P.z*1.4,uT*.25,P.z*9.-P.x*3.));sp=ed(.76,b)*.8*smoothstep(.3,.55,sd);}
 if(k==1)sp*=ed(.50,ns(P*vec3(5.,7.,6.)+3.));
 col=mix(col,vec3(1.,.985,.93),sp*smoothstep(.28,.6,g)*.92);
 if(g>.55){vec3 R=reflect(-E,N);float w=smoothstep(.90,.915,dot(R,normalize(vec3(.72,.42,.35))));col=mix(col,min(col*1.25+.12,1.),w*.8*smoothstep(.55,.8,g));}
 if(wet>0.){float m=ns(P*21.+vec3(uT*.5,-uT*.9,uT*.4));col=mix(col,vec3(1.,.90,.66),ed(.80,m)*min(1.,wet)*lit*.85);}
 col=mix(col,min(col*1.22+.06,1.),smoothstep(.66,.72,1.-nv)*lit*.55);
 if(k==13){col=vC*mix(.62,1.,smoothstep(.3,.6,sd))*(.94+.12*ed(.55,ns(P*5.)));col+=vec3(.42,.17,.04)*uFire*(1.-smoothstep(1.2,2.6,length(P.xz)))*.75;}else col*=uAmb;
 col=mix(col,glow,self);col*=uTint;o=vec4(clamp(col,0.,1.)*uA,uA);}`;
/* 외곽선: 모형을 살짝 부풀려 뒤쪽 면만 어두운 색으로 */
const VO = `#version 300 es
precision highp float;layout(location=0)in vec3 aP;layout(location=1)in vec3 aN;layout(location=2)in vec3 aC;layout(location=4)in vec4 aM;uniform mat4 uM,uV;uniform vec3 uEye;uniform vec2 uW;out vec3 vP,vN,vE,vC;
void main(){vec4 w=uM*vec4(aP,1.);vN=normalize(mat3(uM)*aN);vE=uEye-w.xyz;vP=aP;vC=aC;vec4 q=uV*w,n=uV*vec4(vN,0.);vec2 d=n.xy*uW.yx;float l=length(d);q.xy+=l>1e-5?normalize(n.xy*vec2(uW.x/uW.y,1.))*vec2(uW.y/uW.x,1.)*uW.y*q.w*min(1.,3.2/q.w):vec2(0.);q.z+=.0006*q.w;gl_Position=q;}`, FO = `#version 300 es
precision highp float;in vec3 vP,vN,vE,vC;out vec4 o;uniform vec4 uClip;uniform float uA;void main(){if(dot(vP,uClip.xyz)>uClip.w||dot(normalize(vN),normalize(vE))>.10)discard;o=vec4(mix(vec3(.13,.07,.09),vC*.30,.55)*uA,uA);}`;
const VQ = `#version 300 es
precision highp float;layout(location=0)in vec3 aP;layout(location=1)in vec3 aN;uniform mat4 uV;uniform vec3 uRt,uUp;uniform vec4 uQ;uniform float uSz,uScr;out vec2 v;void main(){v=aP.xy;if(uScr>.5)gl_Position=vec4(aP.xy,.9999,1.);else gl_Position=uV*vec4(uQ.xyz+(uRt*aP.x+uUp*aP.y)*uSz,1.);}`;
/* puffs of steam and flames, and the soft room behind the table */
const FQ = `#version 300 es
precision highp float;in vec2 v;out vec4 o;uniform float uK,uT,uA,uAsp,uFire;uniform vec4 uCol;uniform vec3 uBg;uniform float uRoom,uLift;uniform vec3 uBR,uBU,uBF;uniform sampler2D uRm;
vec3 room(vec3 d){vec3 a=abs(d);float t;vec2 q,p;if(a.y>a.x&&a.y>a.z){q=d.y<0.?vec2(d.x,-d.z):vec2(d.x,d.z);q/=a.y;t=d.y<0.?4.:5.;}else if(a.z>=a.x){q=vec2(d.z<0.?d.x:-d.x,d.y)/a.z;t=d.z<0.?0.:2.;}else{q=vec2(d.x>0.?d.z:-d.z,d.y)/a.x;t=d.x>0.?1.:3.;}q=clamp(q*.8391*.5+.5,.004,.996);p=vec2(mod(t,3.),t<3.?1.:0.);return texture(uRm,(p+q)/vec2(3.,2.)).rgb;}
${NOISE}
void main(){if(uK<.5&&uRoom>.5){o=vec4(room(normalize(uBF+uBR*v.x+uBU*v.y)),1.);return;}if(uK<.5){vec2 p=vec2(v.x*uAsp,v.y);vec3 c=mix(vec3(.085,.055,.075),vec3(.24,.15,.14),smoothstep(-.6,1.2,v.y+.25*sin(p.x*1.3)));c=mix(c,uBg,.35);for(int i=0;i<9;i++){float f=float(i);vec2 q=vec2(fract(f*.377+.1)*2.6-1.3,.25+fract(f*.618)*.85);float r=.10+.11*fract(f*.29),d=length(p-q);float b=smoothstep(r,r*.72,d)*(.6+.4*smoothstep(r*.4,r*.95,d));c+=vec3(.55,.30,.14)*b*(.07+.10*fract(f*.73))*(.85+.15*sin(uT*(1.+f*.3)+f));}o=vec4(pow(c,vec3(.72))*uA,uA);return;}
 float r=length(v);if(r>1.)discard;if(uK<1.5){float n=fb(vec3(v*1.6+uCol.w*9.,uT*.35+uCol.w*5.));float f=(.35+n*1.15)*(1.-r*r*.95);float a=(smoothstep(.50,.62,f)*.45+smoothstep(.74,.82,f)*.40)*uA*.72;o=vec4(uCol.rgb*a,a);}
 else if(uK<2.5){vec2 q=v;q.x*=1.6+.7*q.y;float n=fb(vec3(q*vec2(2.,1.3)-vec2(0.,uT*1.9),uCol.w*7.+uT*.4));float f=smoothstep(.95,.0,length(q*vec2(1.2,.85)+vec2((n-.5)*.7,.25))+n*.4);float b=smoothstep(.16,.19,f);vec3 c=mix(vec3(.95,.30,.10),mix(vec3(1.,.60,.16),vec3(1.,.93,.58),smoothstep(.60,.63,f)),smoothstep(.36,.39,f));float al=b*uA;o=vec4(c*al,al*.85);}
 else{float a=smoothstep(.85,.7,r)*uA;o=vec4(uCol.rgb*a,a*uCol.w);}}`;
const FP = `#version 300 es
precision highp float;precision highp sampler2D;in vec2 v;out vec4 o;uniform sampler2D uC,uD;uniform vec2 uPix;uniform float uFoc,uBl,uFade;
float lin(float d){return 6./(60.-d*59.9);}
float coc(vec2 q){float d=texture(uD,q).r;if(d>.99995)return clamp(uBl*.075,0.,.34);float z=lin(d);return clamp(abs(z-uFoc)/z*uBl*.5-.08,0.,1.);}
void main(){vec2 q=v*.5+.5;float c0=coc(q),R=.024;vec2 as=vec2(1./uPix.x,1./uPix.y)*min(uPix.x,uPix.y);
 vec3 s=texture(uC,q).rgb,sum=s,gl=vec3(0.);float w=1.;for(int i=1;i<30;i++){float f=float(i),r=sqrt(f/29.),a=f*2.39996;vec2 d=vec2(cos(a),sin(a))*r;vec2 p=q+d*as*R;float cs=coc(p),k=smoothstep(r-.25,r+.05,max(min(cs,c0+.35),c0*.6));vec3 c=texture(uC,p).rgb;c*=1.+.12*smoothstep(.75,1.,max(c.r,c.g))*cs;sum+=c*k;w+=k;vec3 b=texture(uC,q+d*as*.05).rgb;gl+=max(b-.72,0.);}
 vec3 c=sum/w+gl/29.*vec3(1.1,.95,.75)*.30;c=min(c,vec3(1.));c*=mix(vec3(1.),vec3(.62,.55,.68),.62*pow(length(v*vec2(.72,.78)),3.));o=vec4(c*uFade,1.);}`;
const VD = `#version 300 es
precision highp float;layout(location=0)in vec3 aP;uniform mat4 uM,uL;out vec3 vP;void main(){vP=aP;gl_Position=uL*uM*vec4(aP,1.);}`, FD = `#version 300 es
precision highp float;in vec3 vP;uniform vec4 uClip;void main(){if(dot(vP,uClip.xyz)>uClip.w)discard;}`;
const prog = (v, f) => { const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const q = gl.createShader(t); gl.shaderSource(q, s); gl.compileShader(q); if (!gl.getShaderParameter(q, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error('food shader: ' + gl.getShaderInfoLog(q)); gl.attachShader(p, q); } gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS) && !gl.isContextLost()) throw new Error('food link: ' + gl.getProgramInfoLog(p)); p.u = n => p['_' + n] === undefined ? p['_' + n] = gl.getUniformLocation(p, n) : p['_' + n]; return p; };
const mul = (a, b) => { const o = new Float32Array(16); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { let s = 0; for (let k = 0; k < 4; k++) s += a[k * 4 + j] * b[i * 4 + k]; o[i * 4 + j] = s; } return o; };
const nrm = a => { const l = Math.hypot(...a) || 1; return a.map(q => q / l); }, crs = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const look = (e, t, up) => { const f = nrm(t.map((q, i) => q - e[i])), r = nrm(crs(f, up || [0, 1, 0])), u = crs(r, f); return { r, u, f, m: new Float32Array([r[0], u[0], -f[0], 0, r[1], u[1], -f[1], 0, r[2], u[2], -f[2], 0, -dot(r, e), -dot(u, e), dot(f, e), 1]) }; };
const persp = (fov, as, n, f) => { const t = 1 / Math.tan(fov * Math.PI / 360); return new Float32Array([t / as, 0, 0, 0, 0, t, 0, 0, 0, 0, (f + n) / (n - f), -1, 0, 0, 2 * f * n / (n - f), 0]); }, orth = (s, n, f) => new Float32Array([1 / s, 0, 0, 0, 0, 1 / s, 0, 0, 0, 0, -2 / (f - n), 0, 0, 0, -(f + n) / (f - n), 1]);
/* a model matrix: place, turn (y, x, z), size */
V.trs = (p, r, s) => { r = r || [0, 0, 0]; s = s === undefined ? [1, 1, 1] : typeof s === 'number' ? [s, s, s] : s; const cx = cos(r[0]), sx = sin(r[0]), cy = cos(r[1]), sy = sin(r[1]), cz = cos(r[2]), sz = sin(r[2]); return new Float32Array([(cy * cz + sy * sx * sz) * s[0], cx * sz * s[0], (-sy * cz + cy * sx * sz) * s[0], 0, (-cy * sz + sy * sx * cz) * s[1], cx * cz * s[1], (sy * sz + cy * sx * cz) * s[1], 0, sy * cx * s[2], -sx * s[2], cy * cx * s[2], 0, p[0], p[1], p[2], 1]); };
V.mul = mul;
let quad = null;
V.init = function () { if (gl && !gl.isContextLost()) return !dead; if (dead) return false; try { cv = V.canvas = V.canvas || document.createElement('canvas'); if (!cv._h) { cv._h = 1; cv.addEventListener('webglcontextlost', e => { e.preventDefault(); gl = null; dead = true; }); }
    gl = V.gl = cv.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: true, preserveDrawingBuffer: true, powerPreference: 'low-power' }); if (!gl) { dead = true; return false; }
    pr = prog(VS, FS); ps = prog(VD, FD); pq = prog(VQ, FQ); po = prog(VO, FO); fx = null; pp = null; SZ = G.PERF && G.PERF.mobile ? 1024 : 1536;
    // Particles share the backdrop shader. Reserve unit 2 even with no
    // room panorama, since unit 0 will hold a depth comparison sampler.
    gl.useProgram(pq); gl.uniform1i(pq.u('uRm'), 2);
    const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, SZ, SZ); for (const [a, b] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE], [gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL]]) gl.texParameteri(gl.TEXTURE_2D, a, b);
    const f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, t, 0); gl.drawBuffers([gl.NONE]); gl.readBuffer(gl.NONE); gl.bindFramebuffer(gl.FRAMEBUFFER, null); sh = { t, f };
    quad = gl.createVertexArray(); gl.bindVertexArray(quad); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 0, 1, -1, 0, -1, 1, 0, 1, 1, 0]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0); gl.bindVertexArray(null); return true; } catch (e) { console.warn(e); dead = true; return false; } };
V.mesh = function (b) { if (!V.init()) return null; const vao = gl.createVertexArray(), vb = gl.createBuffer(), ib = gl.createBuffer(); gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(b.d), gl.STATIC_DRAW); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint32Array(b.ix), gl.STATIC_DRAW);
  let o = 0; [3, 3, 3, 3, 4, 1].forEach((n, i) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, NF * 4, o * 4); o += n; }); gl.bindVertexArray(null); return { vao, vb, ib, n: b.ix.length, steam: b.steam }; };
/* the place itself, photographed all round by the game (six views on one sheet) */
V.setRoom = c => { if (V.room && gl) gl.deleteTexture(V.room); V.room = null; if (!c || !V.init()) return; const t = V.room = gl.createTexture(); gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, c); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); for (const [a, b] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, a, b); gl.activeTexture(gl.TEXTURE0); };
V.free = m => { if (!m || !gl) return; gl.deleteVertexArray(m.vao); gl.deleteBuffer(m.vb); gl.deleteBuffer(m.ib); m.n = 0; };
V.size = (w, h) => { if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; } };
const NOCLIP = [0, 0, 0, 1];
/* the picture goes through a lens first: drawn aside with its depth, then blurred by distance. If the device cannot, it is drawn directly */
const lens = (W, Hh) => { if (fx === false) return null; if (fx && fx.W === W && fx.H === Hh) return fx; try { if (!pp) pp = prog(VQ, FP); if (fx) { gl.deleteFramebuffer(fx.a); gl.deleteFramebuffer(fx.b); gl.deleteRenderbuffer(fx.rc); gl.deleteRenderbuffer(fx.rd); gl.deleteTexture(fx.c); gl.deleteTexture(fx.d); } const n = Math.min(4, gl.getParameter(gl.MAX_SAMPLES)), f = { W, H: Hh, a: gl.createFramebuffer(), b: gl.createFramebuffer(), rc: gl.createRenderbuffer(), rd: gl.createRenderbuffer(), c: gl.createTexture(), d: gl.createTexture() }; gl.bindFramebuffer(gl.FRAMEBUFFER, f.a); for (const [rb, fm, at] of [[f.rc, gl.RGBA8, gl.COLOR_ATTACHMENT0], [f.rd, gl.DEPTH_COMPONENT24, gl.DEPTH_ATTACHMENT]]) { gl.bindRenderbuffer(gl.RENDERBUFFER, rb); gl.renderbufferStorageMultisample(gl.RENDERBUFFER, n, fm, W, Hh); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, at, gl.RENDERBUFFER, rb); }
    const ok1 = gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE; gl.bindFramebuffer(gl.FRAMEBUFFER, f.b); gl.activeTexture(gl.TEXTURE0); for (const [t, fm, at, fl] of [[f.c, gl.RGBA8, gl.COLOR_ATTACHMENT0, gl.LINEAR], [f.d, gl.DEPTH_COMPONENT24, gl.DEPTH_ATTACHMENT, gl.NEAREST]]) { gl.bindTexture(gl.TEXTURE_2D, t); gl.texStorage2D(gl.TEXTURE_2D, 1, fm, W, Hh); for (const [a, b] of [[gl.TEXTURE_MIN_FILTER, fl], [gl.TEXTURE_MAG_FILTER, fl], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, a, b); gl.framebufferTexture2D(gl.FRAMEBUFFER, at, gl.TEXTURE_2D, t, 0); }
    if (!ok1 || gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) throw new Error('lens'); return fx = f; } catch (e) { console.warn('food lens', e); fx = false; return null; } };
/* list: {m, M, cook, cook2, a, tint, clip, wob, sh:0} · cam: {e, t, fov} · opt: {bg, T, fire, puffs: [{k:1 steam|2 flame|3 dot, p, s, a, c, w}], ext, exp} */
V.draw = function (list, cam, opt) { if (!gl || gl.isContextLost()) return false; opt = opt || {}; const W = cv.width, Hh = cv.height, ln = opt.foc ? lens(W, Hh) : null, key = nrm(opt.key || [-0.5, 0.95, -0.28]), c = opt.at || [0, 0.2, 0], e = opt.ext || 2, lk = look(c.map((q, i) => q + key[i] * 6), c, [0, 0, 1]), LP = mul(orth(e, 0.5, 13), lk.m), T = opt.T || 0;
  gl.enable(gl.DEPTH_TEST); gl.disable(gl.BLEND); gl.depthMask(true); gl.bindFramebuffer(gl.FRAMEBUFFER, sh.f); gl.viewport(0, 0, SZ, SZ); gl.clear(gl.DEPTH_BUFFER_BIT); gl.useProgram(ps); gl.uniformMatrix4fv(ps.u('uL'), false, LP);
  for (const q of list) if (q.m && q.sh !== 0 && !(q.a < 0.5)) { gl.uniformMatrix4fv(ps.u('uM'), false, q.M || (q.M = V.trs([0, 0, 0]))); gl.uniform4fv(ps.u('uClip'), q.clip || NOCLIP); gl.bindVertexArray(q.m.vao); gl.drawElements(gl.TRIANGLES, q.m.n, gl.UNSIGNED_INT, 0); }
  gl.bindFramebuffer(gl.FRAMEBUFFER, ln ? ln.a : null); gl.viewport(0, 0, W, Hh); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); const lc = look(cam.e, cam.t), VP = mul(persp(cam.fov || 32, W / Hh, 0.1, 60), lc.m); V.last = { VP, lc, cam };
  if (opt.bg) { gl.disable(gl.DEPTH_TEST); gl.useProgram(pq); gl.uniform1f(pq.u('uScr'), 1); gl.uniform1f(pq.u('uK'), 0); gl.uniform1f(pq.u('uT'), T); gl.uniform1f(pq.u('uA'), 1); gl.uniform1f(pq.u('uAsp'), W / Hh); gl.uniform3fv(pq.u('uBg'), opt.bg); const rm = opt.room && V.room; gl.uniform1f(pq.u('uRoom'), rm ? 1 : 0); if (rm) { const f = lc.f, az = Math.atan2(f[0], -f[2]), el = Math.asin(Math.max(-1, Math.min(1, f[1]))) * 0.42 - 0.02, t = Math.tan((cam.fov || 32) * Math.PI / 360) * 1.35, F2 = [sin(az) * cos(el), sin(el), -cos(az) * cos(el)], R2 = nrm(crs(F2, [0, 1, 0])), U2 = crs(R2, F2); gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, V.room); gl.uniform1i(pq.u('uRm'), 2); gl.uniform3fv(pq.u('uBF'), F2); gl.uniform3fv(pq.u('uBR'), R2.map(q => q * t * W / Hh)); gl.uniform3fv(pq.u('uBU'), U2.map(q => q * t)); } gl.bindVertexArray(quad); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); gl.enable(gl.DEPTH_TEST); }
  gl.useProgram(pr); gl.uniformMatrix4fv(pr.u('uV'), false, VP); gl.uniformMatrix4fv(pr.u('uL'), false, LP); gl.uniform3fv(pr.u('uEye'), cam.e); gl.uniform3fv(pr.u('uKey'), key); gl.uniform3fv(pr.u('uKeyC'), opt.keyC || [2.5, 2.15, 1.72]); gl.uniform1f(pr.u('uT'), T); gl.uniform1f(pr.u('uFire'), opt.fire || 0); gl.uniform1f(pr.u('uWet'), opt.wet || 0); gl.uniform3fv(pr.u('uAmb'), opt.amb || [1, 1, 1]); gl.uniform1f(pr.u('uPx'), 1 / SZ); gl.uniform1f(pr.u('uExp'), opt.exp || 0.6); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, sh.t); gl.uniform1i(pr.u('uS'), 0);
  let bl = false; for (const q of list) if (q.m) { const a = q.a === undefined ? 1 : q.a; if (a <= 0.003) continue; if ((a < 1) !== bl) { bl = a < 1; bl ? gl.enable(gl.BLEND) : gl.disable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); } gl.uniformMatrix4fv(pr.u('uM'), false, q.M); gl.uniform4fv(pr.u('uClip'), q.clip || NOCLIP); const k = q.cook === undefined ? 1 : q.cook; gl.uniform1f(pr.u('uCook'), k); gl.uniform1f(pr.u('uCook2'), q.cook2 === undefined ? k : q.cook2); gl.uniform1f(pr.u('uA'), a); gl.uniform1f(pr.u('uWob'), q.wob || 0); gl.uniform3fv(pr.u('uTint'), q.tint || [1, 1, 1]); gl.bindVertexArray(q.m.vao); gl.drawElements(gl.TRIANGLES, q.m.n, gl.UNSIGNED_INT, 0); }
  gl.useProgram(po); gl.disable(gl.BLEND); gl.uniformMatrix4fv(po.u('uV'), false, VP); gl.uniform3fv(po.u('uEye'), cam.e); const lw = (opt.line || 2.6) * Math.max(0.55, Math.min(W, Hh) / 720) * 1.0; gl.uniform2f(po.u('uW'), lw * 2 / W, lw * 2 / Hh); for (const q of list) if (q.m && q.ol !== 0 && !(q.a < 0.97)) { gl.uniformMatrix4fv(po.u('uM'), false, q.M); gl.uniform4fv(po.u('uClip'), q.clip || NOCLIP); gl.uniform1f(po.u('uA'), 1); gl.bindVertexArray(q.m.vao); gl.drawElements(gl.TRIANGLES, q.m.n, gl.UNSIGNED_INT, 0); }
  const pf = opt.puffs; if (pf && pf.length) { gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false); gl.useProgram(pq); gl.uniform1f(pq.u('uScr'), 0); gl.uniformMatrix4fv(pq.u('uV'), false, VP); gl.uniform3fv(pq.u('uRt'), lc.r); gl.uniform3fv(pq.u('uUp'), pf.up || lc.u); gl.uniform1f(pq.u('uT'), T); gl.bindVertexArray(quad); for (const q of pf) { gl.uniform1f(pq.u('uK'), q.k); gl.uniform4f(pq.u('uQ'), q.p[0], q.p[1], q.p[2], 0); gl.uniform1f(pq.u('uSz'), q.s); gl.uniform1f(pq.u('uA'), q.a); const C = q.c || [1, 0.97, 0.92]; gl.uniform4f(pq.u('uCol'), C[0], C[1], C[2], q.w === undefined ? 0.3 : q.w); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); } gl.depthMask(true); }
  gl.disable(gl.BLEND); if (ln) { gl.bindFramebuffer(gl.READ_FRAMEBUFFER, ln.a); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, ln.b); gl.blitFramebuffer(0, 0, W, Hh, 0, 0, W, Hh, gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT, gl.NEAREST); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.disable(gl.DEPTH_TEST); gl.useProgram(pp); gl.uniform1f(pp.u('uScr'), 1); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, ln.d); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, ln.c); gl.uniform1i(pp.u('uC'), 0); gl.uniform1i(pp.u('uD'), 1); gl.uniform2f(pp.u('uPix'), W, Hh); gl.uniform1f(pp.u('uFoc'), opt.foc); gl.uniform1f(pp.u('uBl'), opt.blur === undefined ? 2 : opt.blur); gl.uniform1f(pp.u('uFade'), opt.fade === undefined ? 1 : opt.fade); gl.bindVertexArray(quad); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); gl.enable(gl.DEPTH_TEST); }
  gl.bindVertexArray(null); return true; };
/* a point on the screen (0..1) → where it meets the height y */
V.pick = (sx, sy, y) => { if (!V.last) return null; const { lc, cam } = V.last, t = Math.tan((cam.fov || 32) * Math.PI / 360), x = (sx * 2 - 1) * t * cv.width / cv.height, z = (1 - sy * 2) * t, d = [0, 1, 2].map(i => lc.f[i] + lc.r[i] * x + lc.u[i] * z); if (Math.abs(d[1]) < 1e-4) return null; const k = (y - cam.e[1]) / d[1]; return k < 0 ? null : [cam.e[0] + d[0] * k, y, cam.e[2] + d[2] * k]; };

// ------------------------------------------------------------------ 사진 (가방 · 요리책)
const PIC = {}, wait = []; let busy = false; const isDish = k => !!G.Hearth.METHOD[k] && !F.PLAIN.has(k), isFood = k => isDish(k) || G.Hearth.KIND[k];
const shoot = (k, px) => { if (!V.init()) return ''; const w0 = cv.width, h0 = cv.height; let m = null; try { const b = new F.B(k.length * 7 + k.charCodeAt(0)), dish = isDish(k); if (dish) F.dish(b, k); else F.whole(b, k, 0, 1, F.kindOf(k) === 'fish' ? 1.2 : 0); b.shade(0); m = V.mesh(b); let mn = [9, 9, 9], mx = [-9, -9, -9]; for (let i = 0; i < b.d.length; i += NF) for (let q = 0; q < 3; q++) { mn[q] = Math.min(mn[q], b.d[i + q]); mx[q] = Math.max(mx[q], b.d[i + q]); }
    const c = mn.map((q, i) => (q + mx[i]) / 2), r = Math.hypot(...mx.map((q, i) => (q - mn[i]) / 2)); V.size(px, px); const d = r / Math.tan(15 * Math.PI / 180) * 0.94, a = 0.86, e = [c[0] + sin(0.12) * d * cos(a), c[1] + d * sin(a), c[2] + d * cos(a)]; if (!V.draw([{ m, M: V.trs([0, 0, 0]), cook: dish ? 1 : 0 }], { e, t: c, fov: 30 }, { ext: r * 1.1, at: c, fire: 0.25, T: 1.2, exp: 0.62 })) return ''; const o = document.createElement('canvas'); o.width = o.height = px; o.getContext('2d').drawImage(cv, 0, 0); let u = o.toDataURL('image/webp', 0.86); if (!/^data:image\/webp/.test(u)) u = o.toDataURL('image/png'); return u; } catch (e) { console.warn('food picture', k, e); return ''; } finally { V.free(m); if (V.live) V.size(w0, h0); } };
V.shoot = shoot;
const pump = () => { if (V.live) { busy = false; return; } if (!V.eager && !(G.UI && G.UI.busy())) { setTimeout(pump, 400); return; } /* photos are taken only while a menu is open, never while walking */ const vis = k => { for (const e of document.querySelectorAll('svg[data-food="' + k + '"]')) { const r = e.getBoundingClientRect(); if (r.width && r.bottom > -260 && r.top < innerHeight + 260) return true; } return false; }, wi = V.eager ? 0 : wait.findIndex(vis); if (wait.length && wi < 0) { setTimeout(pump, 250); return; } /* only what is (almost) on the screen is photographed */
  const k = wait.length ? wait.splice(wi, 1)[0] : null; if (!k) { busy = false; if (cv && !V.live) V.size(1, 1); return; } if (!PIC[k]) PIC[k] = shoot(k, isDish(k) ? 224 : 144) || '-'; if (PIC[k] !== '-') for (const e of document.querySelectorAll('svg[data-food="' + k + '"]')) { e.innerHTML = im(k); e.setAttribute('viewBox', VB); } setTimeout(pump, 16); };
V.pump = () => { if (!busy && wait.length) { busy = true; setTimeout(pump, 10); } };
/* the picture of a food for the bag, the recipe book …; the old line drawing stays until the photo is ready */
F.has = k => !dead && !!isFood(k);
const VB = '1.5 1.5 21 21', im = k => '<image href="' + PIC[k] + '" width="24" height="24"/>';
F.icon = (k, old) => { if (PIC[k] === '-' || dead) return old || ''; if (PIC[k]) return '<svg class="fpic" data-food="' + k + '" viewBox="' + VB + '" aria-hidden="true">' + im(k) + '</svg>'; const w = wait.indexOf(k); if (w < 0) wait.push(k); V.pump(); return (old || '<svg viewBox="0 0 24 24"></svg>').replace('<svg', '<svg data-food="' + k + '"'); };
F.PIC = PIC; F.first = k => { if (PIC[k] || dead) return; const w = wait.indexOf(k); if (w >= 0) wait.splice(w, 1); wait.unshift(k); V.pump(); };
})(window.G);
