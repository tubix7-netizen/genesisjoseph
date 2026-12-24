/* 약속의 길 — v38 음식을 그리는 작은 화면 (foodview.js)
   게임 화면과 따로 된 WebGL 화면 하나로 요리 장면도, 가방·요리책의 음식 사진도 그려요. 쓰지 않을 때는 크기를 1로 줄여 기억 장치를 아껴요.
   F.V.mesh(b) → 모형 · F.V.draw(list, cam, opt) → 한 장 그리기 · F.icon(k) → 사진 주소(없으면 '') */
'use strict';
(function (G) {
const F = G.Food; if (!F) return;
const V = F.V = {}, NF = F._.NF, cos = Math.cos, sin = Math.sin;
let gl = null, cv = null, pr = null, ps = null, pq = null, sh = null, SZ = 1024, dead = false; const L = {};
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
uniform vec3 uEye,uKey,uKeyC,uTint;uniform float uT,uCook,uCook2,uA,uFire,uExp;uniform vec4 uClip;uniform sampler2DShadow uS;uniform float uPx,uLinear;
${NOISE}
vec3 env(vec3 r){float y=r.y*.5+.5;vec3 c=mix(vec3(.16,.09,.05),vec3(.42,.36,.32),smoothstep(.35,.95,y));float w=smoothstep(.90,.975,dot(r,normalize(vec3(-.8,.62,-.12))));c+=vec3(1.5,1.3,1.05)*w;c+=vec3(1.2,.5,.16)*smoothstep(.55,1.,dot(r,normalize(vec3(.75,.12,.5))))*(.35+uFire);return c;}
float shad(){vec3 p=vL.xyz/vL.w*.5+.5;if(p.x<0.||p.y<0.||p.x>1.||p.y>1.)return 1.;float s=0.;p.z-=.0022;for(int i=0;i<4;i++)s+=texture(uS,vec3(p.xy+(vec2(i&1,i>>1)-.5)*uPx*2.2,p.z));return s*.25;}
void main(){if(dot(vP,uClip.xyz)>uClip.w)discard;
 int k=int(vS.w+.5);vec3 N=normalize(vN),E=normalize(uEye-vW),P=vP;if(dot(N,E)<0.)N=-N;float g=vS.x,ss=vS.y,ck=vS.z;
 float cook=mix(uCook,uCook2,smoothstep(-.3,.3,-N.y+.001*0.));float t=smoothstep(0.,1.,cook);vec3 c=mix(vR,vC,t);c=c*c;
 float bump=0.,fr=30.,n1=fb(P*7.);
 if(k==1){float f=ns(vec3(P.x*9.,P.y*34.,P.z*30.));c*=.72+.5*f;c=mix(c,c*vec3(1.35,1.15,.95)+.03,smoothstep(.62,.8,fb(P*13.+4.))*.6);float se=smoothstep(.44,.72,fb(P*8.+21.));c=mix(c,vec3(.055,.017,.007),se*.62*t);bump=.55;fr=26.;g*=.8+.5*n1;}
 else if(k==2){float s=smoothstep(.42,.70,fb(P*6.5+2.)),d=fb(P*26.);c*=.86+.26*d;vec3 br=vec3(.38,.13,.03);c=mix(c,br,s*.74*t);float sp=smoothstep(.62,.78,fb(P*12.+9.));c=mix(c,vec3(.10,.035,.012),sp*.72*t);c=mix(c,vec3(.93,.80,.58),smoothstep(.6,.8,ns(P*40.))*.12);bump=.45;fr=22.;g*=.6+.6*n1;}
 else if(k==3){float r=fb(vec3(P.xz*5.,uT*.15));c*=.45+.85*r;bump=.10;fr=5.;}
 else if(k==4){float w=sin((P.z*16.+ns(P*vec3(2.,4.,6.))*5.))*.5+.5;c*=.62+.42*w+.2*ns(P*vec3(4.,22.,34.));bump=.25;fr=30.;}
 else if(k==5){c*=.78+.34*fb(P*vec3(7.,30.,7.));bump=.22;fr=24.;}
 else if(k==6){float v=abs(fract(P.x*13.+P.z*9.)-.5);c*=.82+.45*n1;c+=.03*smoothstep(.4,.5,v);bump=.2;fr=18.;}
 else if(k==7){c*=.75+.3*(sin(P.x*130.)*sin(P.z*130.)*.5+.5);bump=.3;fr=60.;}
 else if(k==8){float s=smoothstep(.42,.76,fb(P*5.+1.));c*=.80+.42*fb(P*vec3(18.,18.,18.));c=mix(c,c*vec3(.52,.32,.2),s*.72*t);float sp=smoothstep(.66,.82,fb(P*15.+5.));c=mix(c,vec3(.055,.02,.01),sp*.6*t);bump=.5;fr=24.;}
 else if(k==9){c*=.6+.6*fb(P*9.);bump=.5;fr=20.;}
 else if(k==12){bump=.06;fr=9.;c*=.9+.2*n1;}
 else c*=.88+.24*n1;
 vec3 glow=vec3(0.);
 if(k==10){float q=fb(P*6.+vec3(0,-uT*.12,0));float e=smoothstep(.40,.86,q+.05*sin(uT*2.+P.x*8.)+.14*(1.-max(dot(N,E),0.)));glow=mix(vec3(.75,.05,.004),vec3(3.,.85,.12),e)*e*uFire*1.25;c=mix(vec3(.05,.045,.045),vec3(.24,.22,.2),smoothstep(.5,.8,ns(P*14.)));}
 if(ck>0.){float m=fb(P*7.+11.);float ch=clamp((cook-.72)*.9+(m-.5)*1.1,0.,1.)*ck*smoothstep(.55,.95,cook);c=mix(c,vec3(.075,.028,.012),ch*.72);float bu=smoothstep(1.15,2.,cook+.35*m)*ck;c=mix(c,vec3(.018,.014,.012),bu*.92);g*=1.-bu*.7;}
 if(bump>0.){float e=.35/fr;vec3 q=P*fr;float a=ns(q);vec3 d=vec3(ns(q+vec3(.35,0,0))-a,ns(q+vec3(0,.35,0))-a,ns(q+vec3(0,0,.35))-a);N=normalize(N-(d-N*dot(d,N))*bump*1.5);}
 float ao=vO,sd=shad();vec3 Ld=uKey,H=normalize(Ld+E);float nl=dot(N,Ld),nv=max(dot(N,E),.02),w=mix(.12,.55,ss);
 vec3 df=uKeyC*max(0.,(nl+w)/(1.+w))*mix(sd,1.,ss*.22);vec3 am=mix(vec3(.26,.15,.09),vec3(.42,.38,.38),N.y*.5+.5)*ao;vec3 fl=normalize(vec3(.7,.05,.55));am+=vec3(1.1,.42,.12)*max(0.,dot(N,fl)*.6+.4)*(.16+uFire*.45)*ao;
 vec3 tr=c*vec3(1.35,.8,.45)*pow(max(0.,dot(-E,Ld)*.5+.5),2.)*ss*.55*uKeyC*mix(sd,1.,.3);
 vec3 col=c*(df*mix(.55,1.,ao)+am)+tr*ao;
 float ro=mix(.72,.09,clamp(g,0.,1.)),a2=ro*ro*ro*ro,nh=max(dot(N,H),0.),D=a2/(3.14*pow(nh*nh*(a2-1.)+1.,2.)),F0=.04+.02*g,Fr=F0+(1.-F0)*pow(1.-nv,5.);
 col+=uKeyC*sd*max(nl,0.)*min(D,16.)*(F0+(1.-F0)*pow(1.-max(dot(H,E),0.),5.))*.62*(.25+g)*mix(.5,1.,ao);
 col+=env(reflect(-E,N))*Fr*(g*g*3.1+.15*g)*ao*mix(.55,1.,sd);col+=glow;col*=uTint;
 col*=uExp;col=(col*(2.51*col+.03))/(col*(2.43*col+.59)+.14);col=pow(clamp(col,0.,1.),vec3(1./2.2));col=mix(vec3(dot(col,vec3(.3,.59,.11))),col,1.02);o=vec4(clamp(col,0.,1.)*uA,uA);}`;
const VQ = `#version 300 es
precision highp float;layout(location=0)in vec3 aP;layout(location=1)in vec3 aN;uniform mat4 uV;uniform vec3 uRt,uUp;uniform vec4 uQ;uniform float uSz,uScr;out vec2 v;void main(){v=aP.xy;if(uScr>.5)gl_Position=vec4(aP.xy,.9999,1.);else gl_Position=uV*vec4(uQ.xyz+(uRt*aP.x+uUp*aP.y)*uSz,1.);}`;
/* puffs of steam and flames, and the soft room behind the table */
const FQ = `#version 300 es
precision highp float;in vec2 v;out vec4 o;uniform float uK,uT,uA,uAsp,uFire;uniform vec4 uCol;uniform vec3 uBg;
${NOISE}
void main(){if(uK<.5){vec2 p=vec2(v.x*uAsp,v.y);vec3 c=mix(vec3(.055,.036,.028),vec3(.17,.105,.065),smoothstep(-.6,1.2,v.y+.25*sin(p.x*1.3)));c=mix(c,uBg,.35);for(int i=0;i<9;i++){float f=float(i);vec2 q=vec2(fract(f*.377+.1)*2.6-1.3,.25+fract(f*.618)*.85);float r=.10+.11*fract(f*.29),d=length(p-q);float b=smoothstep(r,r*.72,d)*(.6+.4*smoothstep(r*.4,r*.95,d));c+=vec3(.55,.27,.09)*b*(.12+.16*fract(f*.73))*(.85+.15*sin(uT*(1.+f*.3)+f));}o=vec4(pow(c,vec3(.72))*uA,uA);return;}
 float r=length(v);if(r>1.)discard;if(uK<1.5){float n=fb(vec3(v*1.6+uCol.w*9.,uT*.35+uCol.w*5.));float a=smoothstep(1.,.1,r)*smoothstep(.36,.78,n)*uA;o=vec4(uCol.rgb*a,a*.75);}
 else if(uK<2.5){vec2 q=v;q.x*=1.6+.7*q.y;float n=fb(vec3(q*vec2(2.,1.3)-vec2(0.,uT*1.9),uCol.w*7.+uT*.4));float f=smoothstep(.95,.0,length(q*vec2(1.2,.85)+vec2((n-.5)*.7,.25))+n*.4);vec3 c=mix(vec3(1.,.18,.02),vec3(1.,.82,.35),smoothstep(.15,.8,f))*f*1.5;o=vec4(c*uA,f*.25*uA);}
 else{float a=smoothstep(1.,.35,r)*uA;o=vec4(uCol.rgb*a,a*uCol.w);}}`;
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
    pr = prog(VS, FS); ps = prog(VD, FD); pq = prog(VQ, FQ); SZ = G.PERF && G.PERF.mobile ? 1024 : 1536;
    const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, SZ, SZ); for (const [a, b] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE], [gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL]]) gl.texParameteri(gl.TEXTURE_2D, a, b);
    const f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, t, 0); gl.drawBuffers([gl.NONE]); gl.readBuffer(gl.NONE); gl.bindFramebuffer(gl.FRAMEBUFFER, null); sh = { t, f };
    quad = gl.createVertexArray(); gl.bindVertexArray(quad); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 0, 1, -1, 0, -1, 1, 0, 1, 1, 0]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0); gl.bindVertexArray(null); return true; } catch (e) { console.warn(e); dead = true; return false; } };
V.mesh = function (b) { if (!V.init()) return null; const vao = gl.createVertexArray(), vb = gl.createBuffer(), ib = gl.createBuffer(); gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(b.d), gl.STATIC_DRAW); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint32Array(b.ix), gl.STATIC_DRAW);
  let o = 0; [3, 3, 3, 3, 4, 1].forEach((n, i) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, NF * 4, o * 4); o += n; }); gl.bindVertexArray(null); return { vao, vb, ib, n: b.ix.length, steam: b.steam }; };
V.free = m => { if (!m || !gl) return; gl.deleteVertexArray(m.vao); gl.deleteBuffer(m.vb); gl.deleteBuffer(m.ib); m.n = 0; };
V.size = (w, h) => { if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; } };
const NOCLIP = [0, 0, 0, 1];
/* list: {m, M, cook, cook2, a, tint, clip, wob, sh:0} · cam: {e, t, fov} · opt: {bg, T, fire, puffs: [{k:1 steam|2 flame|3 dot, p, s, a, c, w}], ext, exp} */
V.draw = function (list, cam, opt) { if (!gl || gl.isContextLost()) return false; opt = opt || {}; const W = cv.width, Hh = cv.height, key = nrm(opt.key || [-0.5, 0.95, -0.28]), c = opt.at || [0, 0.2, 0], e = opt.ext || 2, lk = look(c.map((q, i) => q + key[i] * 6), c, [0, 0, 1]), LP = mul(orth(e, 0.5, 13), lk.m), T = opt.T || 0;
  gl.enable(gl.DEPTH_TEST); gl.disable(gl.BLEND); gl.depthMask(true); gl.bindFramebuffer(gl.FRAMEBUFFER, sh.f); gl.viewport(0, 0, SZ, SZ); gl.clear(gl.DEPTH_BUFFER_BIT); gl.useProgram(ps); gl.uniformMatrix4fv(ps.u('uL'), false, LP);
  for (const q of list) if (q.m && q.sh !== 0 && !(q.a < 0.5)) { gl.uniformMatrix4fv(ps.u('uM'), false, q.M || (q.M = V.trs([0, 0, 0]))); gl.uniform4fv(ps.u('uClip'), q.clip || NOCLIP); gl.bindVertexArray(q.m.vao); gl.drawElements(gl.TRIANGLES, q.m.n, gl.UNSIGNED_INT, 0); }
  gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, W, Hh); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); const lc = look(cam.e, cam.t), VP = mul(persp(cam.fov || 32, W / Hh, 0.1, 60), lc.m); V.last = { VP, lc, cam };
  if (opt.bg) { gl.disable(gl.DEPTH_TEST); gl.useProgram(pq); gl.uniform1f(pq.u('uScr'), 1); gl.uniform1f(pq.u('uK'), 0); gl.uniform1f(pq.u('uT'), T); gl.uniform1f(pq.u('uA'), 1); gl.uniform1f(pq.u('uAsp'), W / Hh); gl.uniform3fv(pq.u('uBg'), opt.bg); gl.bindVertexArray(quad); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); gl.enable(gl.DEPTH_TEST); }
  gl.useProgram(pr); gl.uniformMatrix4fv(pr.u('uV'), false, VP); gl.uniformMatrix4fv(pr.u('uL'), false, LP); gl.uniform3fv(pr.u('uEye'), cam.e); gl.uniform3fv(pr.u('uKey'), key); gl.uniform3fv(pr.u('uKeyC'), opt.keyC || [2.5, 2.15, 1.72]); gl.uniform1f(pr.u('uT'), T); gl.uniform1f(pr.u('uFire'), opt.fire || 0); gl.uniform1f(pr.u('uPx'), 1 / SZ); gl.uniform1f(pr.u('uExp'), opt.exp || 0.6); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, sh.t); gl.uniform1i(pr.u('uS'), 0);
  let bl = false; for (const q of list) if (q.m) { const a = q.a === undefined ? 1 : q.a; if (a <= 0.003) continue; if ((a < 1) !== bl) { bl = a < 1; bl ? gl.enable(gl.BLEND) : gl.disable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); } gl.uniformMatrix4fv(pr.u('uM'), false, q.M); gl.uniform4fv(pr.u('uClip'), q.clip || NOCLIP); const k = q.cook === undefined ? 1 : q.cook; gl.uniform1f(pr.u('uCook'), k); gl.uniform1f(pr.u('uCook2'), q.cook2 === undefined ? k : q.cook2); gl.uniform1f(pr.u('uA'), a); gl.uniform1f(pr.u('uWob'), q.wob || 0); gl.uniform3fv(pr.u('uTint'), q.tint || [1, 1, 1]); gl.bindVertexArray(q.m.vao); gl.drawElements(gl.TRIANGLES, q.m.n, gl.UNSIGNED_INT, 0); }
  const pf = opt.puffs; if (pf && pf.length) { gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false); gl.useProgram(pq); gl.uniform1f(pq.u('uScr'), 0); gl.uniformMatrix4fv(pq.u('uV'), false, VP); gl.uniform3fv(pq.u('uRt'), lc.r); gl.uniform3fv(pq.u('uUp'), pf.up || lc.u); gl.uniform1f(pq.u('uT'), T); gl.bindVertexArray(quad); for (const q of pf) { gl.uniform1f(pq.u('uK'), q.k); gl.uniform4f(pq.u('uQ'), q.p[0], q.p[1], q.p[2], 0); gl.uniform1f(pq.u('uSz'), q.s); gl.uniform1f(pq.u('uA'), q.a); const C = q.c || [1, 0.97, 0.92]; gl.uniform4f(pq.u('uCol'), C[0], C[1], C[2], q.w === undefined ? 0.3 : q.w); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); } gl.depthMask(true); }
  gl.disable(gl.BLEND); gl.bindVertexArray(null); return true; };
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
