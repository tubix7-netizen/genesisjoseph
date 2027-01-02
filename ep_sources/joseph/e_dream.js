// ------------------------------------------------------------------ v29 THE TWO DREAMS (창 37:5–11), played: 곡식 단의 꿈 · 해와 달과 열한 별의 꿈
/* The story used to begin with six still pages. Now the player binds the sheaf himself, climbs the hill under the stars himself, and hears what his
   brothers and his father said. Every word spoken is Scripture (창 37:5–12); nothing is added to it. The step p_dream comes first and ends in p_wake. */
const DF = { x: DWX, z: DWZ, y: DWY }, DREAM_BRO = BRO.concat('benjamin');
const DSWATH = [[-3.6, 2.2], [3.8, 1.2], [-0.8, -3.9]];
const DR = { ph: 0, work:0, watch:0, got: [0, 0, 0], rise: 0, pull: 0, bow: 0, lit: 0, cel: 0, celBow: 0, t: 0, idle: 0, at: [] };
const backOut = k => { const s = 1.9, q = clamp(k, 0, 1) - 1; return q * q * ((s + 1) * q + s) + 1; };
const softK = k => { k = clamp(k, 0, 1); return k * k * (3 - 2 * k); };

// ---- ground: a wide field that rises softly to the horizon; and the hill under the stars
const fieldH = (x, z) => { const u = x - DF.x, v = z - DF.z, r = Math.hypot(u, v); return DF.y + smooth(12, 40, r) * (0.7 * Math.sin(u * 0.07 + 1) * Math.cos(v * 0.06)) + smooth(34, 100, r) * (6 + 3 * Math.sin(Math.atan2(v, u) * 3 + 0.6)); };
const HTOP = [0, -40]; // (local) the top of the hill
const hillH = (x, z) => { const u = x - DF.x, v = z - DF.z, d = Math.hypot((u - HTOP[0]) * 0.72, v - HTOP[1]); return DF.y + 11 * (1 - softK((d - 3) / 46)) + 0.35 * Math.sin(u * 0.16) * Math.sin(v * 0.13) * smooth(4, 12, d) + smooth(60, 120, Math.hypot(u, v)) * 5; };
function dreamGround(key, h, col, tuft) { return mk(key, (g, M, r) => {
  const N = 84, H = 120; g.surf((u, v) => { const x = (u - 0.5) * 2 * H, z = (v - 0.5) * 2 * H, xx = Math.sign(x) * Math.pow(Math.abs(x) / H, 1.5) * H, zz = Math.sign(z) * Math.pow(Math.abs(z) / H, 1.5) * H; return [xx, h(DF.x + xx, DF.z + zz) - DF.y, zz]; }, N, N, { flip: true, j: 0, c: col });
  tuft(g, r); }); }
/* a blade / stalk with an upward normal, so a whole field shades as one soft surface */
function blade(g, x, y, z, a, w, h, lx, lz, c, tipC) { const sx = Math.cos(a) * w, sz = Math.sin(a) * w, tx = x + lx, tz = z + lz; for (const s of [1, -1]) { const P = [x - sx * s, y, z - sz * s, x + sx * s, y, z + sz * s, tx, y + h, tz]; g._emit(P, [0, 1, 0, 0, 1, 0, 0, 1, 0], { c: (px, py) => mixHex(c, tipC, clamp((py - y) / h, 0, 1)), j: 0.05, sw: (px, py) => clamp((py - y) / h, 0, 1) * 0.55 }); } }
const mixHex = GG.mixHex || ((a, b, t) => { const f = s => Math.round(((a >> s) & 255) + (((b >> s) & 255) - ((a >> s) & 255)) * t); return (f(16) << 16) | (f(8) << 8) | f(0); });
const wheat = (...a) => GG.Botany.wheat(...a);
const LOWP = () => GG.Game.SET && GG.Game.SET.quality === 'low' || (window.matchMedia && matchMedia('(pointer:coarse)').matches);
const fieldMesh = () => dreamGround('dreamField', fieldH, (x, y, z) => { const r = Math.hypot(x, z), row = Math.sin(x * 2.2 + z * 0.6) > 0.35; return r < 11 ? mixHex(row ? 0xb07c34 : 0xc6954a, 0xd6a85a, smooth(0, 11, r) * 0.4) : mixHex(mixHex(0xb67c24, 0xdca23c, 0.5 + 0.5 * Math.sin(x * 0.11 + 2) * Math.cos(z * 0.09)), 0xe8b866, smooth(50, 110, r)); },
  (g, r) => { const n = LOWP() ? 1700 : 3600; for (let i = 0; i < n; i++) { const a = r() * 6.283, d = 11.4 + Math.pow(r(), 1.7) * 50, x = Math.cos(a) * d, z = Math.sin(a) * d;
      wheat(g, x, fieldH(DF.x + x, DF.z + z) - DF.y - 0.03, z, r, (.95 + d * .012)); }
    for(let i=0;i<910;i++){
      const a=r()*6.283,d=Math.sqrt(r())*42,x=Math.cos(a)*d,z=Math.sin(a)*d;
      const y=fieldH(DF.x+x,DF.z+z)-DF.y-.015,h=.075+.286*r();
      GG.Botany.spray(g,null,[x,y,z],[x+.046,y+h,z+.057],h*.82,a,i%2?0xe1aa42:0xbd872d,.17,5,true);
    }
    for (let i = 0; i < 420; i++) { const a = r() * 6.283, d = Math.sqrt(r()) * 11, x = Math.cos(a) * d, z = Math.sin(a) * d, y = fieldH(DF.x + x, DF.z + z) - DF.y; const L=.068+.116*r(),angle=r()*6.28;
      GG.Botany.spray(g,null,[x,y-.012,z],[x+.06,y+L,z],.066+L*.24,angle,0xd59e42,.13,5,false); } });
const hillMesh = () => dreamGround('dreamHill', hillH, (x, y, z) => mixHex(mixHex(0x2a3a66, 0x3d5480, 0.5 + 0.5 * Math.sin(x * 0.13) * Math.cos(z * 0.1)), 0x6f7fc4, smooth(2, 11, y) * 0.55),
  (g,r)=>{
    const n=LOWP()?3150:6300;
    for(let i=0;i<n;i++){
      const x=(r()+r()-1)*47,z=-24+(r()-.5)*94,y=hillH(DF.x+x,DF.z+z)-DF.y;
      const h=(.15+r()*.376)*(.44+.56*smooth(.68,2.86,Math.abs(x+Math.sin(z*.31))));
      const c=mixHex(0x4555a0,0x92acdf,.5+.27*Math.sin(x*.627+z*.187)+.156*Math.sin(z*2));
      GG.Botany.spray(g,null,[x,y-.03,z],[x+.11,y+h,z+.061],h*.81,i*2.399,c,.51,5,true,[.02,.85,.12]);
    }
    // A meandering line of silver seed heads and small six-petal
    // blooms accompanies the stars without adding another objective marker.
    for(let i=0;i<328;i++){
      const z=9-r()*69, side=i%2?1:-1;
      const x=i<160?(r()-.5)*56:side*(1.16+1.68*r())-Math.sin(z*.31);
      const y=hillH(DF.x+x,DF.z+z)-DF.y,h=.21+.218*r(),dx=.12*side;
      const col=[0xe4eaff,0xffedc1,0x9fb8fc,0x8498db][i%4];
      if(i%3===1){
        GG.Botany.stalk(g,x,y-.03,z,i*.79,h,dx,0,0x455999,0x6686c0,col,.35,.137);
      }else{
        blade(g,x,y-.02,z,0,.009,h,dx,.0,0x40609a,0x6a86c8);
        for(let j=0;j<6;j++){
          const a=j*1.0472+i*.57;
          g.sph(1,5,3,{at:[x+dx+.044*Math.sin(a),y+h-.015,z+.044*Math.cos(a)],s:[.023,.015,.05],ry:a,rx:-.38,c:col,j:0,sw:.55});
        }
        g.sph(.023,5,4,{at:[x+dx,y+h-.02,z],c:0xffd473,j:0,sw:.55});
      }
    }
  });

// ---- a sheaf in two pieces, so that it can bow from the waist like a man
const sheafLow = own => mk('dSheafLow'+(own?1:0), g=>GG.Botany.bundle(g,null,own,'foot'));
const sheafUp = own => mk('dSheafUp'+(own?1:0), g=>GG.Botany.bundle(g,null,own,'top'));
function drawSheaf(list, id, x, z, y, ry, lean, bend, s, own, glow) { /* lean: the whole sheaf tips (lying = 1.5) · bend: the head bows from the waist */
  const l = lean + bend * 0.32, up = lean + bend, e = glow ? [0.5 * glow, 0.3 * glow, 0.05 * glow] : null; list.push({ mesh: sheafLow(own), m: mat('dsl' + id, x, y, z, ry, l, 0, s, s, s), emis: e });
  const w = 0.62 * s; list.push({ mesh: sheafUp(own), m: mat('dsu' + id, x + Math.sin(ry) * Math.sin(l) * w, y + Math.cos(l) * w, z + Math.cos(ry) * Math.sin(l) * w, ry, up, 0, s, s, s), emis: e }); }
const swathMesh = () => mk('dSwath', (g,M,r)=>GG.Botany.swath(g,r));

// ---- what is seen in each dream
const ringAt = (i, rr, off) => { const a = i / 11 * Math.PI * 2 + 0.28 + (off || 0); return [DF.x + Math.sin(a) * rr, DF.z + Math.cos(a) * rr]; };
const fieldStage = { name: 'field', h: fieldH, r: 41, wake: '꿈에서 깨기',
  mood(e) { e.skyTop = [0.34, 0.42, 0.86]; e.skyHor = [1.0, 0.8, 0.56]; e.fogCol = [0.98, 0.8, 0.58]; e.sunCol = [0.98, 0.74, 0.44]; e.skyAmb = [0.4, 0.38, 0.5]; e.gndAmb = [0.34, 0.25, 0.16]; e.fogDen = 1 / 150; e.cloudCol = [1, 0.86, 0.78]; e.night = 0; e.sunDir = [-0.62, 0.42, -0.66]; },
  goal() { const n = DR.got.reduce((a, b) => a + b, 0); if (n < 3) { const P = P_(); let b = null, bd = 1e9; DSWATH.forEach(([x, z], i) => { const d = Math.hypot(DF.x + x - P.x, DF.z + z - P.z); if (!DR.got[i] && d < bd) { bd = d; b = [x, z]; } }); return { x: DF.x + b[0], z: DF.z + b[1], t: `밭에서 곡식을 거두어 안기 (${n}/3)`, ch: '첫 번째 꿈 · 밭에서' }; }
    return { x: DF.x, z: DF.z, t: '한가운데서 내 단을 묶기', ch: '첫 번째 꿈 · 밭에서' }; },
  dyn(list, S, sc, t) { list.push({ mesh: fieldMesh(), m: mat('dField', DF.x, DF.y, DF.z), shadow: false }); const y0 = hAt(DF.x, DF.z), n = DR.got.reduce((a, b) => a + b, 0);
    DSWATH.forEach(([x, z], i) => { if (DR.got[i]) return; const k = 0.22 + 0.2 * Math.sin(t * 3 + i); list.push({ mesh: swathMesh(), m: mat('dsw' + i, DF.x + x, hAt(DF.x + x, DF.z + z) + 0.01, DF.z + z, i * 1.3, 0, 0, 1.15, 1.15, 1.15), emis: [k, k * 0.8, k * 0.3] }); });
    /* his own sheaf: it lies in the middle until it is bound, then it stands up by itself */
    fieldProps(list); const rise = softK(DR.rise); if (n > 0 || DR.rise) drawSheaf(list, 'me', DF.x, DF.z, y0 + 0.16 * (1 - Math.min(1, rise)), Math.PI, 1.42 * (1 - rise), 0, (DR.rise ? 1 : 0.5 + n * 0.17) * (1 + 0.42 * softK(DR.rise)), 1, DR.rise ? 0.2 + 0.25 * softK(DR.rise) : n === 3 ? 0.2 + 0.15 * Math.sin(t * 3) : 0);
    for (let i = 0; i < 11; i++) { const pk = softK(clamp(DR.pull * 1.5 - i * 0.045, 0, 1)), bk = softK(clamp(DR.bow * 2 - i * 0.09, 0, 1)), [x, z] = ringAt(i, lerp(6.1, 3.0, pk), pk * (DR.gap || 0)), up = clamp(DR.pull * 5 - i * 0.12, 0, 1), hop = Math.sin(pk * Math.PI) * 0.053; drawSheaf(list, i, x, z, hAt(x, z) + hop + 0.14 * (1 - up), Math.atan2(DF.x - x, DF.z - z), 1.42 * (1 - softK(up)), bk * 1.25, 0.98 + (i % 3) * 0.05, 0, 0.05); } } };
const starMesh = () => mk('dStar', g => { for (let i = 0; i < 5; i++) { const a = i / 5 * 6.283, p = q => [Math.sin(q), Math.cos(q)]; const [ax, ay] = p(a), [bx, by] = p(a + 0.628), [cx, cy] = p(a - 0.628); for (const s of [1, -1]) { const tip = [ax, ay, 0], l = [cx * 0.46, cy * 0.46, 0], r2 = [bx * 0.46, by * 0.46, 0], m = [0, 0, 0.3 * s]; if (s > 0) { g.tri(m, tip, l, { c: 0xfff0b0, j: 0 }); g.tri(m, r2, tip, { c: 0xffe48a, j: 0 }); } else { g.tri(m, l, tip, { c: 0xffe48a, j: 0 }); g.tri(m, tip, r2, { c: 0xfff0b0, j: 0 }); } } } });
/* the eleven stand in an arch over the hill, the sun and the moon within it; on a tall phone the arch is narrow and high. b: how far they have bowed */
const skyW = () => Math.min(1,innerWidth/innerHeight*.92);
const starPos = (i, bow, t) => { const a = (i - 5) * 0.295, k = skyW(), b = softK(clamp(bow * 1.9 - Math.abs(i - 5) * 0.07, 0, 1)), up = 13.5 + 10.5 * Math.cos(a * 0.98); return [DF.x + HTOP[0] + (i - 5) * 3.72 * k, DF.y + 11 + lerp(up, 3.2 + up * 0.27, b) + Math.sin(t * 1.1 + i) * 0.22 * (1 - b), DF.z + HTOP[1] - 28, a * 0.35, b]; };
const hillStage = { name: 'hill', h: hillH, r: 0, wake: '꿈에서 깨기',
  bounds(p) { p.x = clamp(p.x, DF.x - 45, DF.x + 45); p.z = clamp(p.z, DF.z - 64, DF.z + 17); },
  mood(e) { const k = softK(DR.cel) * 0.5; e.skyTop = [0.03 + k * 0.16, 0.05 + k * 0.12, 0.22 + k * 0.2]; e.skyHor = [0.24 + k * 0.7, 0.24 + k * 0.42, 0.56 + k * 0.06]; e.fogCol = [0.2 + k * 0.4, 0.23 + k * 0.24, 0.5 + k * 0.08]; e.sunCol = [0.34 + k * 0.6, 0.4 + k * 0.36, 0.66]; e.skyAmb = [0.24 + k * 0.1, 0.27 + k * 0.06, 0.46]; e.gndAmb = [0.14, 0.15, 0.3]; e.fogDen = 1 / 190; e.cloudCol = [0.5, 0.5, 0.86]; e.night = 1 - k * 0.5; e.sunDir = [0.3, 0.66, -0.55]; },
  goal() { return { x: DF.x + HTOP[0], z: DF.z + HTOP[1], t: '별빛을 따라 언덕 위로 걷기', ch: '두 번째 꿈 · 하늘 아래' }; },
  dyn(list, S, sc, t) { list.push({ mesh: hillMesh(), m: mat('dHill', DF.x, DF.y, DF.z), shadow: false });
    for (let i = 0; i < 11; i++) { const on = DR.at[i] === undefined ? 0 : backOut((DR.t - DR.at[i]) / 0.9); if (on <= 0.01) continue; const [x, y, z, a, b] = starPos(i, DR.celBow, t), s = (1.3 + 0.12 * Math.sin(t * 2.4 + i * 1.7)) * on * (skyW() < 1 ? 0.72 : 1), f = 1.5 + 0.5 * Math.sin(t * 2 + i);
      GG.NightGarden?.shine?.(x,y,z,s*3.22,[1,.85,.54],.39+.063*Math.sin(t*2+i));
      list.push({ mesh: starMesh(), m: mat('dst' + i, x, y, z, -a, b * 0.95, Math.sin(t * 0.8 + i) * 0.12, s, s, s), emis: [f, f * 0.86, f * 0.4], shadow: false }); }
    if (DR.cel > 0) { const k = backOut(DR.cel), b = softK(clamp(DR.celBow * 1.6, 0, 1)), w = skyW(), q = w < 1 ? 0.6 : 0.92, sx = w < 1 ? 4.65 : 7.4, y = v => DF.y + 11 + lerp(lerp(-14, 14.5, k), v, b);
      const shine=GG.NightGarden?.shine;
      if(shine){
        shine(DF.x-sx,y(3.6),DF.z+HTOP[1]-31,q*13.3,[1,.76,.42],.517);
        shine(DF.x+sx,y(3.5),DF.z+HTOP[1]-31,q*9.4,[.69,.83,1],.42);
      }
      list.push({ mesh: mk('dSun', g => { g.sph(3.4, 34, 20, { c: 0xffd45a, j: 0 });
        for(let k=0;k<2;k++)g.surf((u,v)=>{
          const a=u*6.2831853,w=v*6.2831853,d=3.716+.244*k+.041*Math.sin(w);
          return [Math.sin(a)*d,Math.cos(a)*d,.046*Math.cos(w)];
        },64,6,{ds:true,j:0,c:0xffbb51});
        for (let i = 0; i < 14; i++) { const a = i / 14 * 6.283, L = i % 2 ? 1.5 : 2.3; g.cyl(0.001, 0.299, L, 9, { at: [Math.sin(a) * (4.2 + L / 2), Math.cos(a) * (4.2 + L / 2), 0], rz: -a, c: 0xffb83a, j: 0 }); } }), m: mat('dSun', DF.x - sx, y(3.6), DF.z + HTOP[1] - 31, 0.2, b * 0.75, t * 0.12, q, q, q), emis: [1.5, 1.05, 0.35], shadow: false });
      list.push({ mesh: mk('dMoon', g => { g.surf((u, v) => { const a = lerp(-2.15, 2.15, u), w = 1.45 * Math.sin(u * Math.PI), q = v * 6.283; return [Math.sin(a) * (2.6 + Math.cos(q) * w * 0.62) - 0.4, -Math.cos(a) * (2.6 + Math.cos(q) * w * 0.62), Math.sin(q) * w * 0.55]; }, 30, 10, { c: 0xeaf0ff, j: 0, ds: true }); }), m: mat('dMoon', DF.x + sx, y(3.5), DF.z + HTOP[1] - 31, -0.2, b * 0.75, 0.5, q, q, q), emis: [0.95, 1.02, 1.3], shadow: false }); } } };

// ---- playing it
const dreamCalm = () => !(GG.Opening && GG.Opening.on) && !GG.Cine.on && !GG.Game.cineOn && !GG.UI.busy();
const broFree = () => DREAM_BRO.forEach(id => { const n = Gm().npc(id); if (!n) return; n.forceVis = undefined; n.noTagNow = n.noTalkNow = n.atWork = false; delete n.st.rowIndex; n.act = null; n.emote = null; n.walk = null; n.sit = !!n.d.sit; Gm().npcTo(id, n.d.x, n.d.z, n.d.face, false); delete Gm().S().npcPos[id]; });
/* v29 창 37:2–4, seen instead of read: the lad among the flock, the coat, the brothers who watch, and the night on which he dreams */
/* v34 the film opens where the story is darkest: the bottom of the empty pit, and the brothers' own words about his dreams (창 37:20, 24).
   Black, the name — and only then the boy of seventeen with the sheep. Scripture's words only. */
function coldOpen(S, G) { const P = G.P, tall = innerHeight > innerWidth, rim = (a, r) => [PIT.x + Math.cos(a) * r, PIT.z + Math.sin(a) * r], jx = PIT.x - .69, jz = PIT.z - .48, out = () => { S.q.inPit = 0; cpose(null); broFree(); };
  cine([{ black: true, hour: 18.2, dur: 3.6, t: '그를 잡아 구덩이에 던지니', ref: '창세기 37:24', music: 'j_pit', sfx: 'thud', cam: [jx, PIT.floor + 2, jz], look: [jx, PIT.floor, jz],
      fn: () => { G.setOutfit('josephPlain'); S.q.inPit = 1; G.teleport(jx, jz, .924); P.y = PIT.floor; cpose('fallen', 0, true); [['simeon', 0.7], ['levi', 1.25], ['judah', 1.9], ['dan', 2.6], ['gad', 0.1]].forEach(([id, a]) => { const [x, z] = rim(a, PIT.wall + 0.85), n = place(id, x, z, Math.atan2(PIT.x - x, PIT.z - z), { vis: true }); if (n) { n.noTagNow = true; n.act = null; } }); } },
    /* v51 the pit is shown whole before anything else: from the rim down to the boy; then beside him; then up, as he sees it. (The camera used to stand inside the stones of the wall) */
    { cam: [PIT.x + 0.5, PIT.rim + 4.6, PIT.z + 0.9], cam2: [PIT.x + 0.35, PIT.rim + 1.5, PIT.z + 0.6], look: [PIT.x - 0.1, PIT.floor, PIT.z - 0.1], look2: [jx, PIT.floor + 0.2, jz], fov: tall ? 1.05 : 0.95, dur: 6, fadeIn: 1.6, ease: 'lin', t: '그 구덩이는 빈 것이라.', ref: '창세기 37:24' },
    { fn: () => { cpose('pitRise',4.55,true); },
      cam:[PIT.x+1.56,PIT.floor+1.36,PIT.z+.45], cam2:[PIT.x+1.13,PIT.floor+.82,PIT.z+.23],
      look:[jx-.181,PIT.floor+.383,jz-.177], look2:[jx+.08,PIT.floor+.659,jz+.044], fov: tall ? 0.92 : 0.72, dur: 6.4, ease: 'lin', t: '그 속에 물이 없었더라.', ref: '창세기 37:24' },
    { fn: () => { cpose('pitLook',13.9,true); },
      cam:[jx+.195,PIT.floor+.794,jz+.143],cam2:[jx+.279,PIT.floor+.863,jz+.226], look: [PIT.x + 0.45, PIT.rim - 0.2, PIT.z + 1.4], look2: [PIT.x + 0.4, PIT.rim + 0.1, PIT.z + 1.4], fov: tall ? 1.2 : 1.0, dur: 6.6, ease: 'lin', pit: true, keepFrame: true, voiceOver: true, n: '형들', t: '그 꿈이 어떻게 되는 것을 우리가 볼 것이니라.', ref: '창세기 37:20', e: 'cold' },
    { fn: () => { ['simeon', 'levi', 'judah', 'dan', 'gad'].forEach((id, i) => { const [x, z] = rim(0.7 + i * 0.5, 13); walkTo(id, x, z, 1.5); }); }, cam: [PIT.x + 0.2, PIT.rim + 0.6, PIT.z - 0.3], cam2: [PIT.x + 0.2, PIT.rim + 8.5, PIT.z - 1.2], look: [jx, PIT.floor + .548, jz], fov: tall ? 0.95 : 0.8, dur: 7.5, ease: 'in', fadeOut: 1.4 },
    { fn: out, black: true, music: 'j_canaan', dur: 5.2, title: '요 셉', sub: '창세기 37장 — 50장', cam: [jx, PIT.rim + 9, jz], look: [jx, PIT.rim, jz] }],
  () => { out(); coatScene(S, G); }, { cut: true }); }
function coatScene(S, G) { const { x, z } = TELL, h = hAt(x, z), jx = x + 0.986, jz = z + 0.276, tall = innerHeight > innerWidth, fx = 190.4, fz = 169.6, fh = hAt(fx, fz), nx = NIGHT0.x, nz = NIGHT0.z, nh = hAt(nx, nz); S.time = 15.6; cpose(null);
  cine([{ hour: 15.6, fn: () => { G.setOutfit('josephPlain'); G.teleport(fx, fz, 0.7); [['dan', 5.6, 7.4], ['naphtali', 7.4, 6.6], ['gad', 0.4, 7.6], ['asher', 2.0, 8.4]].forEach(([id, a, b], i) => { const n = place(id, fx + a, fz + b, Math.PI + (i - 1.5) * 0.4, { vis: true }); if (n) n.noTagNow = true; }); },
      cam: [fx - 6.6, fh + 6.4, fz - 8.2], cam2: [fx - 3.2, fh + 3.5, fz - 4.6], look: [fx + 1.6, fh + 0.4, fz + 2.6], look2: [fx + 0.9, fh + 0.6, fz + 1.4], fov: tall ? 1.05 : 0.86, dur: 8, fadeIn: 1.4, fadeOut:.728, music: 'j_canaan', t: '요셉이 십칠 세의 소년으로서 그 형제와 함께 양을 칠 때에', ref: '창세기 37:2' },
    { hour: 17, fn: () => { G.teleport(x, z, Math.PI / 2); G.P.face = Math.atan2(jx - x, jz - z); place('jacob', jx, jz, Math.atan2(x - jx, z - jz), { vis: true }); place('benjamin', x - 1.7, z - 0.7, 1.2, { vis: true });
        watchFamily(x,z,byCoat); cpose('takeCoat',6.6,true);
        const jac=G.npc('jacob'); if(jac){jac.atWork=true;jac.act='giveCoat';} }, each:exchangeLooks('judah','dan',2.16,1.65),
      cam: [x + 0.4, h + 1.78, z - (tall ? 4.4 : 3.1)], cam2: [x + 0.36, h + 1.57, z - (tall ? 3.67 : 2.6)], look: [x + 0.55, h + 1.12, z + 0.2], fov: 0.84, dur: 6.6, fadeIn: 0.7, t: '요셉은 노년에 얻은 아들이므로 이스라엘이 여러 아들보다 그를 깊이 사랑하여', ref: '창세기 37:3', e: 'happy', fadeOut: 0.5 },
    { fn: () => { cpose('wearCoat',3.73,false); const jac=G.npc('jacob'); if(jac){jac.act=null;jac.atWork=false;} G.setOutfit('josephCoat'); G.sfx('insight', { vol: 0.4, pitch: 0.9 }); }, cam: [x + 1.7, h + 0.6, z - 1.7], cam2: [x + 1.35, h + 1.5, z - 1.2], look: [x, h + 0.55, z], look2: [x, h + 1.42, z], fov: tall ? 0.8 : 0.72, dur: 5.8, fadeIn: 0.7, t: '위하여 채색옷을 지었더니', ref: '창세기 37:3', e: 'happy' },
    { cam: [x + 0.4, h + 2.15, z + 11.6], cam2: [x + 0.51, h + 1.93, z + 10.6], look: [x + 0.5, h + 1.1, z], fov: 0.7, dur: 6, t: '그 형들이 아비가 형제들보다 그를 사랑함을 보고', ref: '창세기 37:4' },
    { each:exchangeLooks('levi','simeon',.69,1.97), keepFrame:true,
      cam:[x-1.66,h+1.464,z+(tall?4.75:5.394)],cam2:[x-1.17,h+1.52,z+(tall?5.04:5.689)],
      look:[x-1.276,h+1.259,z+7.902],look2:[x-1.251,h+1.314,z+7.94],fov:tall ? .877:.67, dur: 6.4, music: 'j_mourn', t: '그를 미워하여 그에게 언사가 불평하였더라.', ref: '창세기 37:4', fadeOut: 1 },
    { hour: 23.2, fn: () => { broFree(); G.npcShow('jacob', undefined); place('benjamin', nx - 6, nz + 7, 2.2, { vis: true }); G.teleport(nx, nz, NIGHT0.f); cpose('nightRest', 0, true); }, keepFrame: true, cam: [nx - 2.0, nh + 1.9, nz + 2.7], cam2: [nx - 1.5, nh + 1.15, nz + 1.5], look: [nx + 0.16, nh + 0.64, nz - 0.18], look2: [nx + 0.16, nh + 0.34, nz + 0.24], fov: tall ? 1.0 : 0.8, dur: 5.4, music: 'j_dream', fadeIn: 1.2, fadeOut: 1.6 }],
  () => { cpose(null); if (S.outfit !== 'josephCoat') G.setOutfit('josephCoat'); if (S.step === 'p_dream') dreamField(S, G); }, { cut: true }); }
const NIGHT0 = { x: 174.2, z: 155.6, f: Math.PI + 0.71 }; // beside the camp fire
function dreamField(S, G) {
  Object.assign(DR, { ph: 1, work:0, watch:0, bs:0, pendingBind:false, got: [0, 0, 0], rise: 0, pull: 0, bow: 0, lit: 0, cel: 0, celBow: 0, at: [], idle: 0 }); cpose(null); GG.DW.play(fieldStage, DF.x + 0.6, DF.z + 6.6, Math.PI);
  DREAM_BRO.forEach((id, i) => { const [x, z] = ringAt(i, 7.5); const n = place(id, x, z, Math.atan2(DF.x - x, DF.z - z), { vis: true, act: 'wheatTie' }); if (n) { n.y = hAt(x, z); n.noTagNow = n.noTalkNow = n.atWork = true;
      n.st.rowIndex=i; n.aspd=0; n.sleep=false; n.seatY=0; n.schedHidden=false; n._va=null; } });
  const c = [DF.x, hAt(DF.x, DF.z), DF.z];
  cine([{ black: true, dur: 3.4, music: 'j_dream', cam: [c[0], c[1] + 6, c[2] + 16], look: c, t: '요셉이 꿈을 꾸고', ref: '창세기 37:5' },
    { cam: [c[0]-6.7,c[1]+4.36,c[2]+13.9], cam2:[c[0]-2.6,c[1]+2.4,c[2]+11.65], look:[c[0]+.9,c[1]+1.17,c[2]+3.9], look2:[c[0]+.56,c[1]+1.03,c[2]+5.15], dur: 7.5, fadeIn: 1.8, keepFrame: true, voiceOver: true, n: '요셉', t: '우리가 밭에서 곡식을 묶더니', ref: '창세기 37:7' }],
  () => { G.CAM.yaw = 0; G.CAM.pitch = 0.3; G.snapCam && G.snapCam(); GG.Game.musicOverride = 'j_dream'; GG.UI.quest(); if (!matchMedia('(pointer: coarse)').matches) GG.UI.hint('W A S D 걷기 · 곡식 곁에서 E', 'dreamF', 'move'); }, { cut: true });
}
GG.Game.CTX.push(function (S) { if (S.step !== 'p_dream' || DR.ph !== 1 || !dreamCalm()) return null; const P = P_(), n = DR.got.reduce((a, b) => a + b, 0), out = [];
  if (n < 3) DSWATH.forEach(([x, z], i) => { if (DR.got[i]) return; const X0 = DF.x + x, Z0 = DF.z + z, d = Math.hypot(P.x - X0, P.z - Z0); if (d < 2.2) out.push({ d: d - 0.6, story: true, noMagnet: true, label: '곡식 거두어 안기', approach: .536, x: X0, z: Z0, yAbs: hAt(X0, Z0) + 0.9, key: 'dSw' + i, anim: 'liftWheat', dur: 1.85, fn: () => { DR.got[i] = 1; Gm().sfx('page', { vol: 0.5, pitch: 0.8 }); Gm().sfx('insight', { vol: 0.35, pitch: 0.9 + DR.got.reduce((a, b) => a + b, 0) * 0.16 }); GG.FX && GG.FX.burst(X0, hAt(X0, Z0) + 0.4, Z0, 18, { c: [1, 0.84, 0.4], sp: 1.3, up: 1.8, g: 2, life: 1.2, size: 0.07 }); GG.UI.quest(); if (DR.got.every(Boolean)) GG.UI.hint('한가운데로 가서 내 단을 묶어요', 'dreamB', 'star'); } }); });
  else { const d = Math.hypot(P.x - DF.x, P.z - DF.z); if (d < 2.5) out.push({ d: d - 0.8, story: true, noMagnet: true, label: '내 단 묶기', x: DF.x, z: DF.z, yAbs: hAt(DF.x, DF.z) + 1.2, key: 'dBind', anim: 'cordTie', approach:.7, dur: 2.1, fn: () => { DR.pendingBind = true; } }); }
  return out.length ? out : null; });
function sheavesBow(S, G) { if (S.step !== 'p_dream' || DR.ph !== 2) return; GG.UI.hint(null); const [x, y, z] = [DF.x, hAt(DF.x, DF.z), DF.z];
  const step=standBack(G.P,x,z),frame=step.compose;
  { const at = Math.atan2(G.P.x - x, G.P.z - z) - 0.28, w = Math.PI * 2 / 11; DR.gap = at - (Math.round(at / w - 0.5) + 0.5) * w; } /* the closing ring turns a little, so that two sheaves pass left and right of him and none bows onto his back */
  cine([{ fn: () => { step.begin(); DR.watch=0; G.sfx('insight', { pitch: 0.8 }); }, cam:frame(-3.655,.893,-3.13), cam2:frame(-3.381,.711,-2.83), look:frame(0,.784,.658), look2:frame(0,1.174,.606), fov: 0.96, dur: 5.4, each: t => { step.tick(t); DR.rise = clamp((t - 1.44) / 1.704, 0, 1); if (t > 1.5 && t < 3.21 && Math.random() < 0.5) GG.FX && GG.FX.burst(x, y + 0.4, z, 3, { c: [1, 0.88, 0.5], sp: 1.2, up: 2.4, g: 1, life: 1.6, size: 0.08 }); }, keepFrame: true, voiceOver: true, n: '요셉', t: '내 단은 일어서고', ref: '창세기 37:7' },
    { fn: () => { DR.rise = 1; }, cam: t => { const a = 0.75 - t * 0.07, r = (10.9 - softK(t / 7) * 2.6) * Math.max(1,Math.min(2.5,innerHeight/innerWidth*.93)); return [x + Math.sin(a) * r, y + r * .79, z + Math.cos(a) * r]; }, look: [x, y + 0.7, z], fov: 0.84, dur: 9, each: t => { DR.pull = clamp(t / 3.4, 0, 1); DR.bow = clamp((t - 3.8) / 2.6, 0, 1); if (t > 3.8 && !DR.bs) { DR.bs = 1; G.sfx('thud', { vol: 0.35, pitch: 0.7 }); G.sfx('page', { vol: 0.8, pitch: 0.6 }); } }, keepFrame: true, voiceOver: true, n: '요셉', t: '당신들의 단은 내 단을 둘러서서 절하더이다.', ref: '창세기 37:7' },
    { fn: () => { DR.pull = DR.bow = 1; DR.bs = 0; }, cam:frame(-1.735,1.25,-.084), cam2:frame(-1.569,1.35,.292), look:frame(0,1.428,step.stop), fov: 0.62, dur: 4.4, e: 'awe', fadeOut: 1.3 },
    { black: true, dur: 0.7 }], () => dreamTold(S, G)); }
const TELL = { x: 171.4, z: 158.6 }; // the open ground of the camp, south of the fire
function dreamTold(S, G) { DR.ph = 3; GG.DW.wake(); S.time = 7.6; const { x, z } = TELL, h = hAt(x, z); G.teleport(x, z, 0);
  DREAM_BRO.forEach(id => { const n = G.npc(id); if (n) { n.noTagNow = true; n.noTalkNow=n.atWork=false; delete n.st.rowIndex; } }); G.npcShow('jacob', false);
  watchFamily(x,z,byStory);
  place('benjamin', x - 3.4, z + 0.6, 1.5, { vis: true });
  cine([{ each:exchangeLooks('simeon','levi',2.3,1.76), cam: [x + 1.3, h + 1.75, z - 2.3], cam2: [x + 0.9, h + 1.65, z - 1.7], look: [x - 0.3, h + 1.2, z + 3], fov: 0.86, dur: 5.5, fadeIn: 1.4, music: 'j_canaan', t: '자기 형들에게 고하매 그들이 그를 더욱 미워하였더라.', ref: '창세기 37:5', e: 'solemn' },
    { cam: [x - 0.9, h + 1.2, z + 0.1], cam2: [x - 0.7, h + 1.25, z + 0.45], look: [x + 0.55, h + 1.42, z + 3.2], fov: 0.86, dur: 6.5, keepFrame:true, actorId:'judah', listeners:['levi','reuben','simeon'], n: '형들', t: '네가 참으로 우리의 왕이 되겠느냐? 참으로 우리를 다스리게 되겠느냐?', ref: '창세기 37:8', e: 'angry' },
    { each:partWays(false), cam: [x - 0.9, h + 1.35, z + 1.9], cam2: [x - 0.6, h + 1.4, z + 1.5], look: [x, h + 1.32, z], look2: [x, h + 1.44, z], fov: 0.6, dur: 6, t: '그 꿈과 그 말을 인하여 그를 더욱 미워하더니', ref: '창세기 37:8', e: 'sad', fadeOut: 1.2 }],
  () => dreamHill(S, G), { cut: true }); }
function dreamHill(S, G) { Object.assign(DR, { ph: 4, lit: 0, cel: 0, celBow: 0, at: [] }); broFree(); G.npcShow('jacob', undefined); GG.DW.play(hillStage, DF.x, DF.z + 9, Math.PI);
  const x = DF.x, z = DF.z + 9, h = hAt(x, z);
  cine([{ black: true, dur: 3.2, music: 'j_dream', cam: [x, h + 3, z + 8], look: [x, h + 3, z - 10], t: '요셉이 다시 꿈을 꾸고', ref: '창세기 37:9' },
    { cam: [x + 3, h + 0.7, z + 4.6], cam2: [x + 1.2, h + 1.9, z + 5.6], look: [x, h + 6, z - 30], look2: [x, h + 5, z - 30], fov: 0.95, dur: 5, fadeIn: 1.8, each: t => { if (t > 2.6 && DR.at[5] === undefined) starOn(5); } }],
  () => { G.CAM.yaw = 0; G.CAM.pitch = 0.05; G.snapCam && G.snapCam(); GG.Game.musicOverride = 'j_dream'; if (DR.at[5] === undefined) starOn(5); GG.UI.quest(); GG.UI.hint('별빛을 따라 언덕 위로', 'dreamH', 'star'); }, { cut: true }); }
const STAR_SEQ = [5, 4, 6, 3, 7, 2, 8, 1, 9, 0, 10], PENTA = [1, 1.125, 1.25, 1.5, 1.667, 2, 2.25, 2.5, 3, 3.333, 4];
function starOn(i) { if (DR.at[i] !== undefined) return; DR.at[i] = DR.t; Gm().sfx('insight', { vol: 0.42, pitch: 0.6 * PENTA[STAR_SEQ.indexOf(i)] }); GG.haptic && GG.haptic('tap'); }
function starsBow(S, G) { if (DR.ph !== 4) return; DR.ph = 5; GG.UI.hint(null); STAR_SEQ.forEach(starOn); const x = DF.x + HTOP[0], z = DF.z + HTOP[1] + 1.5, h = hAt(x, z);
  const P=G.P,len=Math.hypot(P.x-x,P.z-z),dur=clamp(.55+len*.294,.59,3.39);
  const finish=followThrough(P,x,z,0,dur,Math.PI,true);
  const ox=P.x,oy=P.y,oz=P.z;
  cine([{ cam: t => {
        const k=sst(0,Math.max(2.91,dur+.824),t);
        return [lerp(ox+.89,x+.085,k),lerp(oy+1.45,h+1.55,k),lerp(oz+6.4,z+7.4,k)];
      }, look: [x, h + 9, z - 30], look2: [x, h + 11, z - 30], fov: 1.24, dur: 6.4, each: t => { finish(t); DR.cel = clamp((t - 0.3) / 3.6, 0, 1); }, sfx: ['insight', { pitch: 0.6 }], keepFrame: true, voiceOver: true, n: '요셉', t: '내가 또 꿈을 꾼즉', ref: '창세기 37:9' },
    { fn: () => { DR.cel = 1; }, cam: [x + .085, h + 1.55, z + 7.4], cam2: [x, h + 2.1, z + 9.6], look: [x, h + 11, z - 30], look2: [x, h + 6, z - 30], fov: 1.24, fov2: 1.18, dur: 8.5, each: t => { DR.celBow = clamp((t - 0.8) / 3.8, 0, 1); }, keepFrame: true, voiceOver: true, n: '요셉', t: '해와 달과 열 한 별이 내게 절하더이다.', ref: '창세기 37:9' },
    { fn: () => { DR.celBow = 1; }, cam: [x - 0.7, h + 1.15, z - 2.6], cam2: [x - 0.5, h + 1.3, z - 2.1], look: [x, h + 1.4, z], fov: 0.6, dur: 4.2, e: 'awe', fadeOut: 1.3 }, { black: true, dur: 0.7 }], () => fatherHears(S, G)); }
function fatherHears(S, G) { DR.ph = 6; GG.DW.wake(); S.time = 16.2; const { x, z } = TELL, h = hAt(x, z); G.teleport(x, z, 0.35); const jx = x + 1.0, jz = z + 2.3; G.P.face = Math.atan2(jx - x, jz - z);
  place('jacob', jx, jz, Math.atan2(x - jx, z - jz), { vis: true }); watchFamily(x-.53,z+2.94,byStory); place('benjamin', x - 2.2, z + 1.4, 1.9, { vis: true });
  const leave=followThrough(G.P,x-.3,z-3.4,.423,3.60,Math.PI);
  const separate=partWays(true);
  cine([{ keepFrame: true, /* past his left shoulder, the family to one side (he stood in the line, and a brother's head grew out of his father's hat) */ cam: [x - 1.57, h + 1.66, z - 0.73], cam2: [x - 1.3, h + 1.62, z - 0.42], look: [jx, h + 1.28, jz], fov: 0.8, dur: 4.6, fadeIn: 1.4, music: 'j_canaan', t: '그가 그 꿈으로 부형에게 고하매 아비가 그를 꾸짖고', ref: '창세기 37:10', e: 'solemn' },
    { keepFrame: true, cam: [x - 0.85, h + 1.5, z + 0.25], cam2: [x - 0.65, h + 1.5, z + 0.5], look: [jx, h + 1.33, jz], fov: 0.72, dur: 8, n: '야곱', t: '너의 꾼 꿈이 무엇이냐? 나와 네 모와 네 형제들이 참으로 가서 땅에 엎드려 네게 절하겠느냐?', ref: '창세기 37:10', e: 'solemn' },
    { each:t=>{separate(t);leave(t);},keepFrame:true,
      cam:[x-2.21,h+1.801,z+1.04],cam2:[x-3.47,h+2.57,z+3.12],
      look:[x-.632,h+1.11,z+5.91],look2:[x-1.52,h+1.08,z+11.13],fov:.84, dur: 5, t: '그 형들은 시기하되', ref: '창세기 37:11' },
    { fn: () => { emote('jacob', 'think', 6); }, cam: [jx - 1.5, h + 1.4, jz - 2.5], cam2: [jx - 1.2, h + 1.45, jz - 2.0], look: [jx, h + 1.38, jz], fov: 0.72, dur: 5.5, t: '그 아비는 그 말을 마음에 두었더라.', ref: '창세기 37:11', e: 'tender', fadeOut: 1.4 },
    { black: true, dur: 3.4, title: '꿈꾸는 자', sub: '창세기 37–47장' }],
  () => dreamDone(S, G), { cut: true }); }
/* the end of both dreams (or 「꿈에서 깨기」): the morning by the fire, and the errand to Shechem begins */
function dreamDone(S, G) { if (S.step !== 'p_dream') return; DR.ph = 0; if (GG.DW.stage) GG.DW.wake(); broFree(); G.npcShow('jacob', undefined); { const n = G.npc('jacob'); if (n) { G.npcTo('jacob', n.d.x, n.d.z, n.d.face, false); delete S.npcPos.jacob; } } GG.Game.musicOverride = null; G.go('p_wake'); morningFire(S, G); }
fieldStage.exit = hillStage.exit = () => { const G = Gm(), S = G.S(); GG.UI.hint(null); GG.UI.fade(() => dreamDone(S, G)); };
function dreamTick(dt, S) { if (S.step !== 'p_dream') return; const G = Gm(); DR.t += dt;
  if (DR.ph===1 || DR.ph===2) wheatWatch(dt);
  if (DR.ph===1 && DR.pendingBind && !G.P.act && dreamCalm()) { DR.pendingBind=false; DR.ph=2; sheavesBow(S,G); return; }
  if (!dreamCalm()) { DR.idle = 0; return; }
  if (DR.ph === 1 && GG.DW.stage) { DSWATH.forEach(([x, z], i) => { if (!DR.got[i] && Math.random() < dt * 5) GG.FX && GG.FX.burst(DF.x + x + (Math.random() - 0.5), hAt(DF.x + x, DF.z + z) + 0.3, DF.z + z + (Math.random() - 0.5), 1, { c: [1, 0.9, 0.55], sp: 0.1, up: 0.7, g: -0.1, life: 1.5, size: 0.07 }); }); return; }
  if (DR.ph === 4 && GG.DW.stage) { const v = (DF.z + 9 - P_().z) / (9 - HTOP[1] - 6), n = Math.min(11, 1 + Math.floor(clamp(v, 0, 1) * 10.4)); for (let i = 0; i < n; i++) starOn(STAR_SEQ[i]); if (Math.hypot((P_().x-DF.x)*1.06,P_().z-DF.z-HTOP[1]) <= 6.75 && !P_().act) starsBow(S, G); return; }
  if ((DR.idle += dt) > 0.7) { DR.idle = 0; dreamField(S, G); } } /* a game picked up again in this step begins the dream anew */
{ const all = Object.keys(steps).map(k => [k, steps[k]]); for (const [k] of all) delete steps[k];
  steps.p_dream = { ch: 1, obj: '요셉이 꿈을 꾸고', list: () => [], enter(S, G, re) { S.q.tut = 'move'; DR.ph = 0; DR.idle = 0; if (re && S.flags.opened) setTimeout(() => { if (Gm().S() === S && S.step === 'p_dream' && DR.ph === 0 && !GG.DW.stage && !GG.Cine.on) dreamField(S, Gm()); }, 0); /* v47 picked up again: the dream opens from the dark, the camp is not shown first */ }, check: () => false, next: 'p_wake' };
  for (const [k, v] of all) steps[k] = v; ORDER = Object.keys(steps); }

// ---- the dreams remembered (창 42:9): a cut inside a later scene, back to the very field and hill the player walked in. No words are added.
/* use as shot.fn / the scene's last callback; the camera itself goes to DF (far from the land), so nothing of the world is touched */
function recall(kind) { Object.assign(DR, kind === 'hill' ? { ph: 4, cel: 1, celBow: 0, t: 100, at: Array.from({ length: 11 }, () => 0) } : { ph: 2, got: [1, 1, 1], rise: 1, pull: 1, bow: 0 }); GG.DW.stage = kind === 'hill' ? hillStage : fieldStage; }
function recallEnd() { if (GG.DW.stage && !GG.DW.on()) GG.DW.stage = null; }
