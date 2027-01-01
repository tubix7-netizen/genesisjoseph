/* 약속의 길 — 진짜 소리 (v50 realsfx.js)
   셈으로 만들던 효과음을 실제로 녹음한 소리(CC0, sfx/CREDITS.md)로 바꿔요.
   · 짧은 소리 116개는 sfx/bank.mp3 한 파일에 모아 첫 손길 뒤에 한 번만 받아요. 다 받기 전이나 받지 못하면 예전 소리가 그대로 나요.
   · 바람·새·풀벌레·물·비·모닥불·지글지글은 그 소리가 필요할 때만 받고, 끝과 처음을 겹쳐 이음매 없이 돌려요.
   · 같은 소리도 여러 녹음을 번갈아 쓰고 높낮이를 조금씩 바꿔 기계처럼 들리지 않아요.   끄기: ?realsfx=0 */
'use strict';
(function (G) {
const Au = G.Audio, BK = G.SFX_BANK; if (!Au || !BK || /[?&]realsfx=0\b/.test(location.search)) return;
const V = '?v=50a', RS = G.RealSfx = {}, last = {};
/* 이름: [묶음, 크기, 높낮이, 흔들림] */
const MAP = { thud: ['thud', 1.7], stamp: ['stamp', 0.7], hammer: ['hammer', 0.65], wood: ['wood', 0.7], chop: ['chop', 0.9], mine: ['mine', 1.2], hoe: ['dig', 1.2], dig: ['dig', 1.1], gather: ['leaf', 0.32], rustle: ['leaf', 0.3], pour: ['pour', 0.6], water: ['pour', 0.5], splash: ['splash', 0.7],
  bubble: ['bubble', 0.35], pickup: ['bag', 0.55], cloth: ['cloth', 0.4], coin: ['coins', 0.4, 1.12], coins: ['coins', 0.55], page: ['page', 0.4], swing: ['air', 0.5], dodge: ['cloth', 0.5], whoosh: ['whoosh', 0.5], hit: ['hit', 0.85], crit: ['crit', 1], arrowHit: ['arrow', 0.5], eat: ['eat', 0.35], bite: ['eat', 0.55],
  door: ['door', 0.4], rope: ['creak', 0.35], chain: ['chain', 0.5], scratch: ['scratch', 0.45], thunder: ['thunder', 1], clap: ['clap', 0.5], flap: ['flap', 0.2], heart: ['heart', 1.1], butcher: ['knife', 0.5], sheep: ['sheep', 0.5, 0.96], bleat: ['sheep', 0.5, 1.22], cow: ['cow', 0.5], moo: ['cow', 0.5],
  horse: ['horse', 0.45], neigh: ['horse', 0.45], crow: ['crow', 0.4], chirp: ['bird', 0.3], t_leaf: ['leaf', 0.45, 1.15], t_slice: ['knife', 0.5], t_chop: ['cut', 0.9], t_squish: ['squish', 0.45], t_gulp: ['gulp', 0.8], t_bowl: ['clay', 0.5], t_earth: ['dig', 0.6], baby: ['cry', 0.9, 1, 0.01], babyCoo: ['coo', 0.45, 1, 0.01], crash: ['crash', 0.7] };
const SURF = { grass: ['step_grass', 0.15], stone: ['step_stone', 0.18], wood: ['step_wood', 0.14], sand: ['step_sand', 0.15], water: ['splash', 0.12, 1.2] };
let bank = null, bankSr = 0, off = 0, asked = 0;
const get = async f => { const s = Au.core && Au.core(), r = await fetch(f + V); if (!r.ok) throw new Error(f); const a = await r.arrayBuffer(); return await new Promise((ok, no) => s.ctx.decodeAudioData(a, ok, no)); };
/* v59 풀어 놓은 묶음(66초, 12 MB)을 통째로 쥐고 있지 않아요: 16비트로 접어 두고(1/2 → 6 MB) 쓰는 소리만 그때그때 꺼내요. 자주 쓰는 소리는 합쳐서 12초까지 꺼내 둔 채로 둬요 */
const CUT = new Map(); let cutN = 0;
async function keep(b, d) { const n = d.length, q = new Int16Array(n); for (let i = 0; i < n;) { const e = Math.min(n, i + 300000); for (; i < e; i++) { const v = d[i]; q[i] = v >= 1 ? 32767 : v <= -1 ? -32767 : v * 32767; } if (i < n) await new Promise(r => setTimeout(r, 0)); } bankSr = b.sampleRate; bank = q; if (Au.letGo) Au.letGo(b); }
function cut(c, name, i) { const k = name + i; let b = CUT.get(k); if (b) { CUT.delete(k); CUT.set(k, b); return b; } const [t0, du] = BK[name][i], a = Math.max(0, Math.floor((t0 + 0.1 + off) * bankSr)), n = Math.max(1, Math.min(Math.ceil((du + 0.03) * bankSr), bank.length - a)); b = c.createBuffer(1, n, bankSr); const y = b.getChannelData(0); for (let j = 0; j < n; j++) y[j] = bank[a + j] / 32767;
  CUT.set(k, b); cutN += n; for (const [o, x] of CUT) { if (cutN < bankSr * 12 || o === k) break; CUT.delete(o); cutN -= x.length; } return b; }
async function load() { asked = 1; try { const b = await get('sfx/bank.mp3'), d = b.getChannelData(0), n = Math.min(d.length, b.sampleRate * 0.35); let m = 0, at = 0; for (let i = 0; i < n; i++) if (Math.abs(d[i]) > m) { m = Math.abs(d[i]); at = i; } off = m > 0.08 ? at / b.sampleRate - 0.1 : 0; await keep(b, d); RS.ready = true; } catch (e) { console.warn('realsfx', e); } } /* 맨 앞의 딱 소리로 기기마다 다른 mp3 앞 여백을 재요 */
const tm = setInterval(() => { if (Au.core && Au.core()) { clearInterval(tm); setTimeout(load, 700); } }, 400);
/* js/audio.js가 물어요: 이 이름의 진짜 소리가 있나? 있으면 틀고 true */
Au.real = function (name, g, t, p, o) { if (!bank) return false; const m = name === 'step' ? SURF[o.surf || 'sand'] || SURF.sand : MAP[name]; if (!m) return false; const L = BK[m[0]]; if (!L) return false;
  let i = Math.floor(Math.random() * L.length); if (L.length > 1 && i === last[m[0]]) i = (i + 1) % L.length; last[m[0]] = i; const c = g.context, s = c.createBufferSource(), v = c.createGain(), w = m[3] === undefined ? 0.06 : m[3]; s.buffer = cut(c, m[0], i); s.playbackRate.value = Math.max(0.5, Math.min(2, p)) * (m[2] || 1) * (1 + (Math.random() - 0.5) * 2 * w); v.gain.value = m[1] * (0.9 + Math.random() * 0.2); s.connect(v); v.connect(g); s.start(t); return true; };
RS.has = n => !!(bank && (n === 'step' || MAP[n]));
// ------------------------------------------------------------------ 이어지는 소리
const LP = {}; /* 끝 1.2초를 처음에 겹쳐 녹여요 */
const seam = (c, b) => { const sr = b.sampleRate, cut = Math.floor(sr * 0.07), n = b.length - cut * 2, x = Math.floor(sr * 1.2), d = b.getChannelData(0), o = c.createBuffer(1, n - x, sr), y = o.getChannelData(0); for (let i = 0; i < n - x; i++) { let q = d[cut + i]; if (i < x) { const k = i / x; q = q * Math.sqrt(k) + d[cut + n - x + i] * Math.sqrt(1 - k); } y[i] = q; } return o; };
RS.loop = k => { const q = LP[k] || (LP[k] = { b: null, n: 0 }); q.at = Date.now(); if (!q.b && !q.n && Au.core && Au.core()) { q.n = 1; get('sfx/loop_' + k + '.mp3').then(b => { q.b = seam(Au.core().ctx, b); if (Au.letGo) Au.letGo(b); }).catch(e => console.warn('realsfx', k, e)); } return q.b; };
/* v58 둘레 소리는 깔개예요. 예전에는 바람이 발소리보다 열 배 가까이 크고 음악까지 덮었어요 (한낮 광야 -27 LUFS, 발소리 -46, 음악 -27~-43).
   이제 맑은 날 바람은 -53 안팎, 모래폭풍도 -43 아래. 바람 녹음은 500~2000Hz가 세서 귀에 '휘이' 하고 걸리니 낮게 거르고, 천천히 숨 쉬듯 커졌다 작아져요.
   곳이 바뀌어도 몇 초에 걸쳐 옮겨 가요 (TAU: 초). 크기를 바꿀 때는 어디서나 발소리·음악 아래에 머물게 해요. */
const TAU = { wind: 3.5, birds: 3, night: 3, rain: 2.2, water: 1.4, fire: 0.8 };
const ON = {}; function play(k, v, bus) { let q = ON[k]; if (v < 0.002 && !q) return !!(LP[k] && LP[k].b); const b = RS.loop(k); if (!b) return false; const c = bus.context, now = c.currentTime;
  if (!q) { const s = c.createBufferSource(), g = c.createGain(); s.buffer = b; s.loop = true; g.gain.value = 0; let nd = s, o = null;
    if (k === 'wind') { const f = c.createBiquadFilter(), w = c.createGain(), d = c.createGain(); o = c.createOscillator(); f.type = 'lowpass'; f.frequency.value = 560; f.Q.value = 0.3; s.playbackRate.value = 0.82; w.gain.value = 0.7; o.frequency.value = 0.075; d.gain.value = 0.3; o.connect(d); d.connect(w.gain); o.start(now); s.connect(f); f.connect(w); nd = w; }
    nd.connect(g); g.connect(bus); s.start(now, Math.random() * b.duration); q = ON[k] = { s, g, o, z: 0 }; }
  q.g.gain.setTargetAtTime(v, now, TAU[k] || 1); if (v < 0.002) { if (!q.z) q.z = now; else if (now - q.z > 16) { try { q.s.stop(); if (q.o) q.o.stop(); q.g.disconnect(); } catch (e) { } delete ON[k]; } } else q.z = 0; return true; }
/* 둘레 소리: 셈으로 만든 바람·물·비 대신. 무엇이 진짜 소리로 바뀌었는지 돌려줘요 */
const cl = (v, a, b) => v < a ? a : v > b ? b : v;
Au.realAmb = function (o, bus) { const night = o.hour < 5.3 || o.hour > 20.2, inn = o.indoor ? 0.35 : 1, rain = o.rain || 0, green = cl(1 - o.arid * 1.25, 0, 1);
  return { wind: play('wind', Au.windBed(o) * 0.19, bus), water: play('water', cl(1 - o.water / 22, 0, 1) ** 1.8 * 0.085 * inn, bus), rain: play('rain', rain * 0.1 * (o.indoor ? 0.45 : 1), bus),
    birds: play('birds', o.cave || night || rain > 0.3 ? 0 : (0.018 + 0.05 * green) * inn, bus), night: play('night', !o.cave && night && rain < 0.3 ? (0.03 + 0.035 * green) * inn : 0, bus), fire: play('fire', cl(1 - o.fire / 13, 0, 1) ** 1.6 * 0.125, bus) }; };
/* 장면에서 한 번 부는 바람: 뚝 끊기는 잡음 대신 같은 녹음이 스르르 일었다 잦아들어요 */
RS.gust = function (g, t, vol) { const b = LP.wind && LP.wind.b, c = g.context; if (!b) return false; const s = c.createBufferSource(), f = c.createBiquadFilter(), w = c.createGain(); s.buffer = b; s.loop = true; s.playbackRate.value = 0.86 + Math.random() * 0.1; f.type = 'lowpass'; f.Q.value = 0.3; f.frequency.setValueAtTime(420, t); f.frequency.linearRampToValueAtTime(820, t + 2); f.frequency.linearRampToValueAtTime(380, t + 5.4);
  w.gain.setValueAtTime(0.0001, t); w.gain.linearRampToValueAtTime(0.12 * (vol === undefined ? 1 : vol), t + 1.9); w.gain.linearRampToValueAtTime(0.0001, t + 5.6); s.connect(f); f.connect(w); w.connect(g); s.start(t, Math.random() * b.duration); s.stop(t + 5.7); return true; };
RS.on = () => Object.keys(ON);
setInterval(() => { for (const k in LP) if (LP[k].b && !ON[k] && Date.now() - LP[k].at > 60000) { LP[k].b = null; LP[k].n = 0; } }, 20000); /* v59 1분 넘게 나지 않은 둘레 소리(하나에 3 MB)는 내려놓고, 다시 필요하면 다시 풀어요 */
})(window.G);
