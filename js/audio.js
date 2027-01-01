/* 약속의 길 — procedural audio: music (plucked oud/lyre, ney flute, frame drums, drones, pads), sound effects, ambience.
   Everything is synthesized with Web Audio; no audio files. Starts on the first tap/keypress (browser autoplay rules). */
'use strict';
(function (G) {
const Au = G.Audio = { on: false, mood: null };
let ctx = null, master, comp, musicBus, sfxBus, ambBus, verbSend, noiseBuf, sched = null, curMood = null, moodGain = null, moodT0 = 0;
const PL = new Map(); // pluck buffer cache by midi*10+tone
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const mtof = m => 440 * Math.pow(2, (m - 69) / 12);
const SETV = () => (G.Game && G.Game.SET) || { music: 0.6, sfx: 0.8 };

// Asking for the default device can block the very first input for several
// frames. During the loading card create an unconnected, suspended context.
// No source, transport, or sound is started until a real user gesture.
let standby = null;
const openDevice = () => new (window.AudioContext || window.webkitAudioContext)({latencyHint:'interactive'});
function ambienceBuffers(ac) {
  const noise = ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate);
  const verb = ac.createConvolver();
  verb.buffer = impulse(2.4,2.6,ac);
  const nd = noise.getChannelData(0);
  for (let i=0; i<nd.length; i++) nd[i]=Math.random()*2-1;
  return {ac,verb,noise};
}
Au.prepare = function () {
  if (ctx || standby || document.hidden || !window.AudioContext) return;
  const vol = SETV();
  if (!vol.music && !vol.sfx) return;
  let ac;
  try {
    ac = openDevice();
    if (ac.state==='running') ac.suspend().catch(()=>{});
    standby = ambienceBuffers(ac);
  } catch (_) { if (ac) ac.close().catch(()=>{}); }
};
Au.init = function () {
  if (ctx) { if (ctx.state === 'suspended' || ctx.state === 'interrupted') ctx.resume().catch(() => { }); return; }
  let ready = standby;
  standby = null;
  try {
    if (!ready || ready.ac.state === 'closed') ready = ambienceBuffers(openDevice());
    ctx = ready.ac;
    if (ctx.state !== 'running') ctx.resume().catch(()=>{});
  } catch (e) { ctx = null; return; }
  comp = ctx.createDynamicsCompressor(); comp.threshold.value = -16; comp.knee.value = 12; comp.ratio.value = 3; comp.attack.value = 0.01; comp.release.value = 0.25;
  master = ctx.createGain(); master.gain.value = 0.9; const dl = ctx.createBiquadFilter(); dl.type = 'lowpass'; dl.frequency.value = 20000; dl.Q.value = 0.3; master.connect(dl); dl.connect(comp); comp.connect(ctx.destination);
  /* v52 a hard knock: the world goes dull for a breath */ Au.dull = (k, s) => { const t = ctx.currentTime, f = dl.frequency; f.cancelScheduledValues(t); f.setValueAtTime(20000 - 19300 * Math.min(1, k), t); f.setValueAtTime(20000 - 19300 * Math.min(1, k), t + s * 0.35); f.exponentialRampToValueAtTime(20000, t + s); };
  musicBus = ctx.createGain(); sfxBus = ctx.createGain(); ambBus = ctx.createGain();
  musicBus.connect(master); sfxBus.connect(master); ambBus.connect(master);
  // reverb (generated impulse)
  const verb = ready.verb; const vOut = ctx.createGain(); vOut.gain.value = 0.32; verb.connect(vOut); vOut.connect(master);
  verbSend = ctx.createGain(); verbSend.gain.value = 1; verbSend.connect(verb);
  const mv = ctx.createGain(); mv.gain.value = 0.55; musicBus.connect(mv); mv.connect(verbSend);
  const sv = ctx.createGain(); sv.gain.value = 0.18; sfxBus.connect(sv); sv.connect(verbSend);
  noiseBuf = ready.noise;
  Au.applyVolume(); Au.on = true;
  sched = setInterval(tick, 60);
  document.addEventListener('visibilitychange', () => { if (!ctx) return; if (document.hidden) ctx.suspend().catch(() => { }); else ctx.resume().catch(() => { }); });
  ambInit();
  /* v59 the four strings of the 「새 할 일」 tune, one at a time: they used to be worked out together in the very frame a chapter changes */
  [62, 66, 69, 74].forEach((m, i) => setTimeout(() => { try { pluckBuf(m, 1); } catch (e) { } }, 5000 + i * 700));
};
let ducked = false;
Au.applyVolume = function () { if (!ctx) return; const s = SETV(); musicBus.gain.setTargetAtTime(0.5 * (s.music === undefined ? 0.6 : s.music) * (ducked ? 0.58 : 1) * (Au.roam === undefined ? 1 : Au.roam), ctx.currentTime, ducked ? 0.25 : Au.roam < 1 ? 5 : 0.9); sfxBus.gain.setTargetAtTime(s.sfx === undefined ? 0.8 : s.sfx, ctx.currentTime, 0.1); ambBus.gain.setTargetAtTime(0.75 * (s.sfx === undefined ? 0.8 : s.sfx) * (ducked ? 0.7 : 1), ctx.currentTime, 0.3); };
// lower the music a little (kept for episodes that duck under a scene)
Au.core = () => ctx && Au.on ? { ctx, bus: sfxBus, verb: verbSend, noise: noiseBuf } : null; /* v18.49 for js/voice.js */
Au.duck = function (on) { if (ducked === !!on) return; ducked = !!on; Au.applyVolume(); };
function impulse(sec, decay, ac) { const sr = ac.sampleRate, n = Math.floor(sr * sec), b = ac.createBuffer(2, n, sr); for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); let lp = 0; for (let i = 0; i < n; i++) { lp += (Math.random() * 2 - 1 - lp) * 0.35; d[i] = lp * Math.pow(1 - i / n, decay); } } return b; }

// ------------------------------------------------------------------ instruments
// Karplus–Strong plucked string, rendered once per pitch. tone: 0 = oud (darker, longer), 1 = lyre/kinnor (bright), 2 = low bass
function pluckBuf(midi, tone) {
  const key = midi * 10 + tone; if (PL.has(key)) return PL.get(key);
  const sr = ctx.sampleRate, f = mtof(midi), N = Math.max(2, Math.round(sr / f)), dur = tone === 1 ? 2.2 : tone === 2 ? 1.8 : 1.6, L = Math.floor(sr * dur);
  const b = ctx.createBuffer(1, L, sr), d = b.getChannelData(0), buf = new Float32Array(N);
  let lp = 0; for (let i = 0; i < N; i++) { lp += ((Math.random() * 2 - 1) - lp) * (tone === 1 ? 0.75 : 0.45); buf[i] = lp; }
  const damp = tone === 1 ? 0.4985 : tone === 2 ? 0.4975 : 0.4965; let p = 0, prev = 0;
  for (let i = 0; i < L; i++) { const cur = buf[p]; const nx = (cur + prev) * damp; prev = cur; buf[p] = nx; d[i] = cur; p = (p + 1) % N; }
  // gentle pick attack + body
  for (let i = 0; i < Math.min(L, 120); i++) d[i] *= i / 120;
  let pk = 0; for (let i = 0; i < L; i++) pk = Math.max(pk, Math.abs(d[i])); if (pk > 0) for (let i = 0; i < L; i++) d[i] /= pk;
  PL.set(key, b); return b;
}
function pluck(dest, t, midi, vel, tone, pan) {
  const s = ctx.createBufferSource(); s.buffer = pluckBuf(Math.round(midi), tone || 0); s.playbackRate.value = Math.pow(2, (midi - Math.round(midi)) / 12) * (1 + (Math.random() - 0.5) * 0.002);
  const g = ctx.createGain(); g.gain.value = vel * (tone === 2 ? 0.55 : 0.42);
  const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = tone === 1 ? 6000 : tone === 2 ? 900 : 2600; f.Q.value = 0.6;
  s.connect(f); f.connect(g); out(g, dest, pan); s.start(t); s.stop(t + 2.4);
}
function out(node, dest, pan) { if (pan && ctx.createStereoPanner) { const p = ctx.createStereoPanner(); p.pan.value = clamp(pan, -1, 1); node.connect(p); p.connect(dest); } else node.connect(dest); }
// ney (reed flute): breathy sine with vibrato
function ney(dest, t, midi, dur, vel, pan) {
  const f = mtof(midi), o = ctx.createOscillator(), o2 = ctx.createOscillator(), g = ctx.createGain(), g2 = ctx.createGain();
  o.type = 'sine'; o.frequency.value = f; o2.type = 'triangle'; o2.frequency.value = f * 2; g2.gain.value = 0.12;
  const lfo = ctx.createOscillator(), lg = ctx.createGain(); lfo.frequency.value = 5.2; lg.gain.value = 9; lfo.connect(lg); lg.connect(o.detune); lg.connect(o2.detune);
  const att = Math.min(0.12, dur * 0.3), rel = Math.min(0.35, dur * 0.4), v = vel * 0.2;
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + att); g.gain.setValueAtTime(v * 0.85, t + Math.max(att, dur - rel)); g.gain.linearRampToValueAtTime(0, t + dur + 0.02);
  // breath
  const n = ctx.createBufferSource(); n.buffer = noiseBuf; const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = f * 2.5; bp.Q.value = 2.5; const ng = ctx.createGain(); ng.gain.value = 0.18;
  n.connect(bp); bp.connect(ng); ng.connect(g); o.connect(g); o2.connect(g2); g2.connect(g); out(g, dest, pan);
  const off = Math.random() * 1.5; o.start(t); o2.start(t); lfo.start(t); n.start(t, off); const e = t + dur + 0.05; o.stop(e); o2.stop(e); lfo.stop(e); n.stop(e);
}
function drum(dest, t, kind, vel) {
  vel = vel || 1;
  if (kind === 'dum') { const o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'sine'; o.frequency.setValueAtTime(115, t); o.frequency.exponentialRampToValueAtTime(52, t + 0.18); g.gain.setValueAtTime(0.55 * vel, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.35); o.connect(g); g.connect(dest); o.start(t); o.stop(t + 0.4); noiseHit(dest, t, 400, 0.04, 0.12 * vel, 'lowpass'); }
  else if (kind === 'tek') noiseHit(dest, t, 3200, 0.05, 0.16 * vel, 'highpass');
  else if (kind === 'ka') noiseHit(dest, t, 1400, 0.06, 0.12 * vel, 'bandpass');
  else if (kind === 'jingle') { for (let i = 0; i < 3; i++) noiseHit(dest, t + i * 0.012, 7000, 0.09, 0.05 * vel, 'highpass'); }
  else if (kind === 'clap') { for (let i = 0; i < 3; i++) noiseHit(dest, t + i * 0.011, 1600, 0.05, 0.11 * vel, 'bandpass'); }
  else if (kind === 'boom') { const o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.setValueAtTime(70, t); o.frequency.exponentialRampToValueAtTime(34, t + 0.6); g.gain.setValueAtTime(0.7 * vel, t); g.gain.exponentialRampToValueAtTime(0.001, t + 1.1); o.connect(g); g.connect(dest); o.start(t); o.stop(t + 1.2); noiseHit(dest, t, 200, 0.2, 0.2 * vel, 'lowpass'); }
}
function noiseHit(dest, t, freq, dur, vel, type) { const n = ctx.createBufferSource(); n.buffer = noiseBuf; const f = ctx.createBiquadFilter(); f.type = type || 'bandpass'; f.frequency.value = freq; f.Q.value = type === 'bandpass' ? 1.2 : 0.7; const g = ctx.createGain(); g.gain.setValueAtTime(vel, t); g.gain.exponentialRampToValueAtTime(0.0008, t + dur); n.connect(f); f.connect(g); g.connect(dest); n.start(t, Math.random() * 1.5); n.stop(t + dur + 0.02); }
// sustained pad / choir
function pad(dest, t, midis, dur, vel, choir) {
  const g = ctx.createGain(), lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = choir ? 1400 : 900; lp.Q.value = 0.5;
  const v = vel * 0.06; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + Math.min(1.6, dur * 0.4)); g.gain.setValueAtTime(v, t + dur * 0.7); g.gain.linearRampToValueAtTime(0, t + dur);
  let last = lp;
  if (choir) { const f1 = ctx.createBiquadFilter(); f1.type = 'peaking'; f1.frequency.value = 760; f1.gain.value = 9; f1.Q.value = 3; const f2 = ctx.createBiquadFilter(); f2.type = 'peaking'; f2.frequency.value = 1150; f2.gain.value = 7; f2.Q.value = 3; lp.connect(f1); f1.connect(f2); last = f2; }
  last.connect(g); g.connect(dest);
  for (const m of midis) for (const det of [-6, 6]) { const o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.value = mtof(m); o.detune.value = det + (Math.random() - 0.5) * 4; o.connect(lp); o.start(t); o.stop(t + dur + 0.05); }
}
function bell(dest, t, midi, vel) { const f = mtof(midi); for (const [r, a, d] of [[1, 1, 1.6], [2.76, 0.4, 0.7], [5.4, 0.18, 0.35]]) { const o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'sine'; o.frequency.value = f * r; g.gain.setValueAtTime(vel * 0.12 * a, t); g.gain.exponentialRampToValueAtTime(0.0005, t + d); o.connect(g); g.connect(dest); o.start(t); o.stop(t + d + 0.05); } }

// ------------------------------------------------------------------ music
const SC = { hijaz: [0, 1, 4, 5, 7, 8, 10], dorian: [0, 2, 3, 5, 7, 9, 10], aeolian: [0, 2, 3, 5, 7, 8, 10], ionian: [0, 2, 4, 5, 7, 9, 11], mixo: [0, 2, 4, 5, 7, 9, 10], phryg: [0, 1, 3, 5, 7, 8, 10], lydian: [0, 2, 4, 6, 7, 9, 11] };
const deg = (m, d) => { const s = SC[m.scale], o = Math.floor(d / 7), i = ((d % 7) + 7) % 7; return m.root + 12 * o + s[i]; };
// melodies: [degree, beats] (null degree = rest)
const MEL = {
  camp: [[0, 1], [1, .5], [2, .5], [3, 1], [2, .5], [1, .5], [0, 2], [2, 1], [3, .5], [4, .5], [5, 1], [4, .5], [3, .5], [2, 2], [4, 1], [3, .5], [2, .5], [1, 1], [2, .5], [1, .5], [0, 1], [-1, .5], [0, 2.5], [null, 2]],
  haran: [[4, 1.5], [3, .5], [2, 1], [0, 1], [1, 2], [null, 1], [2, 1], [3, 1], [4, 1], [6, 1], [5, 2], [4, 2], [3, 1], [2, .5], [1, .5], [0, 2], [null, 1], [4, 1], [5, .5], [4, .5], [3, 1], [2, 1], [1, 1.5], [0, .5], [0, 3], [null, 3]],
  night: [[4, 3], [3, 1], [2, 4], [null, 2], [0, 2], [1, 1], [2, 1], [-1, 4], [null, 4], [2, 3], [4, 1], [3, 2], [2, 2], [0, 4], [null, 6]],
  desert: [[0, 2], [1, 1], [0, 1], [-1, 2], [-2, 2], [null, 2], [2, 1.5], [3, .5], [2, 1], [1, 1], [0, 4], [null, 4]],
  combat: [[0, .5], [1, .5], [2, .5], [1, .5], [4, 1], [3, .5], [2, .5], [1, .5], [0, .5], [-1, .5], [0, 1.5], [null, .5], [4, .5], [5, .5], [4, .5], [3, .5], [2, 1], [1, .5], [2, .5], [0, 2]],
  boss: [[7, 2], [6, 1], [5, 1], [4, 3], [null, 1], [5, 1], [4, .5], [3, .5], [2, 1], [1, 1], [0, 4]],
  dream: [[7, 3], [9, 1], [8, 2], [7, 2], [4, 4], [null, 2], [5, 2], [7, 2], [9, 4], [8, 4], [null, 4]],
  festival: [[0, .5], [2, .5], [4, .5], [5, .5], [4, .5], [2, .5], [4, 1], [5, .5], [4, .5], [2, .5], [1, .5], [0, 1], [2, .5], [4, .5], [7, 1], [5, .5], [4, .5], [5, .5], [4, .5], [2, .5], [1, .5], [0, 2]],
  epilogue: [[2, 1], [4, 1], [5, 1], [4, .5], [2, .5], [0, 2], [null, 1], [1, 1], [2, 1], [4, 1.5], [2, .5], [1, 3], [null, 1], [2, 1], [4, 1], [7, 1.5], [5, .5], [4, 1], [2, 1], [0, 3], [null, 3]],
  title: [[4, 2], [3, 1], [2, 1], [0, 2], [1, 2], [2, 3], [null, 1], [4, 1], [5, 1], [6, 1], [7, 1], [6, 2], [4, 2], [5, 1.5], [4, .5], [2, 2], [0, 4], [null, 4]],
};
const MOODS = {
  title: { scale: 'dorian', root: 57, bpm: 66, lead: 'ney', arp: [0, 4, 7, 9], arpTone: 1, arpEvery: 0.5, drone: [45, 52], drum: null },
  camp: { scale: 'hijaz', root: 62, bpm: 74, lead: 'oud', arp: [0, 4, 7, 4], arpTone: 2, arpEvery: 1, drone: [38, 45], drum: 'maqsum', soft: 1 },
  haran: { scale: 'dorian', root: 57, bpm: 82, lead: 'ney', arp: [0, 2, 4, 7, 4, 2], arpTone: 1, arpEvery: 0.5, drone: [45], drum: 'soft' },
  night: { scale: 'aeolian', root: 64, bpm: 58, lead: 'ney', arp: null, drone: [40, 47], drum: null, sparse: 1 },
  desert: { scale: 'phryg', root: 62, bpm: 64, lead: 'oud', arp: [0, 7], arpTone: 2, arpEvery: 2, drone: [38, 45], drum: null },
  combat: { scale: 'hijaz', root: 64, bpm: 116, lead: 'oud', arp: [0, 0, 1, 0, 3, 1, 0, -1], arpTone: 2, arpEvery: 0.5, drone: [40], drum: 'battle' },
  boss: { scale: 'hijaz', root: 62, bpm: 92, lead: 'ney', arp: [0, 0, 1, 0], arpTone: 2, arpEvery: 0.5, drone: [38, 45, 50], drum: 'boss', choir: [[0, 4, 7], [1, 5, 8]] },
  dream: { scale: 'lydian', root: 60, bpm: 50, lead: 'bell', arp: [0, 4, 7, 11, 14], arpTone: 1, arpEvery: 0.5, drone: null, drum: null, choir: [[0, 4, 7], [5, 9, 12], [3, 7, 10], [4, 8, 11]] },
  festival: { scale: 'mixo', root: 67, bpm: 108, lead: 'oud', arp: [0, 4, 7, 4], arpTone: 1, arpEvery: 0.5, drone: [43], drum: 'dance' },
  epilogue: { scale: 'mixo', root: 62, bpm: 80, lead: 'ney', arp: [0, 2, 4, 7], arpTone: 1, arpEvery: 0.5, drone: [38, 45], drum: 'soft' },
};
const DRUMS = { // per 8 eighth-notes of a 4-beat bar
  maqsum: ['dum', 'tek', null, 'tek', 'dum', null, 'tek', null],
  soft: ['dum', null, null, 'ka', null, null, 'ka', null],
  battle: ['dum', 'tek', 'dum', 'tek', 'dum', 'tek', 'ka', 'tek'],
  boss: ['boom', null, 'tek', 'tek', 'dum', null, 'dum', 'tek'],
  dance: ['dum', 'jingle', 'tek', 'jingle', 'dum', 'clap', 'tek', 'jingle'],
};
let seq = null;
// ------------------------------------------------------------------ recorded music (rendered orchestral tracks)
/* Episodes register files: Au.addTracks({ key: { url, loop (seconds until the next one starts), gain, once } }) or { list: [{ url, loop }, …] } (songs that take
   turns); if a file can't load, the procedural score below takes over for that mood.
   v59 A song decoded whole is 30–54 MB of plain samples. From the wedding over the chapter card to the patrol four of them were alive within a minute, and walking
   up to the overseer crossed a music border that decoded one more: phones closed the game there, every time. Now a song is kept as its file (1–2 MB) and only
   pieces of ~10 s are decoded, shortly before they are heard: cut at MP3 frame borders with a few frames of run-up and laid over each other sample by sample.
   Two or three pieces (~4 MB each) are alive at a time. A file that is not a plain MP3 is still decoded whole. */
const TR = Au.TRACKS = {}, FILES = new Map(); let fileCur = null, fileGen = 0, LAG = 0;
const FRM = 1152, SEG = 392 /* frames = 10.24 s: a whole number of samples at 44.1 and at 48 kHz */, RUN = 4, XF = 0.03, AHEAD = 7;
Au.addTracks = function (map) { Object.assign(TR, map || {}); };
Au.hasTrack = k => !!TR[k];
const align = t => Math.ceil(t * ctx.sampleRate) / ctx.sampleRate;
const decode = ab => new Promise((res, rej) => { try { const q = ctx.decodeAudioData(ab, res, rej); if (q && q.catch) q.catch(rej); } catch (e) { rej(e); } });
/* gives the samples of a finished buffer back at once instead of whenever the garbage collector comes by (where the browser allows it) */
Au.letGo = function (buf) { try { for (let i = 0; i < buf.numberOfChannels; i++) { const ab = buf.getChannelData(i).buffer; if (ab.transfer) ab.transfer(0); } } catch (e) { } };
function mp3Frames(u) { // where every frame starts (and the last one ends); null when it is not a plain MPEG-1 layer III file
  let p = 0, sr = 0; if (u[0] === 73 && u[1] === 68 && u[2] === 51) p = 10 + ((u[6] & 127) << 21 | (u[7] & 127) << 14 | (u[8] & 127) << 7 | (u[9] & 127));
  const BR = [0, 32, 40, 48, 56, 64, 80, 96, 112, 128, 160, 192, 224, 256, 320], SR = [44100, 48000, 32000], at = [];
  while (p + 4 <= u.length) { if (u[p] !== 255 || (u[p + 1] & 254) !== 250) break; const b = BR[u[p + 2] >> 4], s = SR[(u[p + 2] >> 2) & 3]; if (!b || !s || (sr && s !== sr)) break; sr = s; at.push(p); p += Math.floor(144000 * b / s) + ((u[p + 2] >> 1) & 1); }
  if (at.length < 3 || p < u.length - 4096) return null;
  let tag = ''; for (let i = at[0] + 4; i < at[0] + 44; i++) tag += String.fromCharCode(u[i]); if (/Xing|Info/.test(tag)) at.shift(); // the encoder's own note, not music
  at.push(Math.min(p, u.length)); return { at: Uint32Array.from(at), n: at.length - 1, sr };
}
function openFile(url) { // the last three files stay
  if (FILES.has(url)) { const p = FILES.get(url); FILES.delete(url); FILES.set(url, p); return p; }
  const p = fetch(url).then(r => { if (!r.ok) throw new Error('music ' + r.status); return r.arrayBuffer(); }).then(ab => { const u = new Uint8Array(ab); return Object.assign({ u, whole: false }, mp3Frames(u) || { whole: true }); });
  p.catch(() => FILES.delete(url)); FILES.set(url, p); while (FILES.size > 3) FILES.delete(FILES.keys().next().value);
  return p;
}
async function piece(f, k) {
  if (f.whole) { const buf = await decode(f.u.slice().buffer); return { buf, lead: 0, dur: buf.duration, end: true }; }
  const a = k * SEG, b = Math.min(f.n, a + SEG), p = Math.max(0, a - RUN), q = Math.min(f.n, b + RUN), buf = await decode(f.u.slice(f.at[p], f.at[q]).buffer);
  return { buf, lead: (a - p) * FRM / f.sr, dur: (b - a) * FRM / f.sr, end: b >= f.n };
}
Au.files = { open: openFile, piece, frames: mp3Frames, get cur() { return fileCur; } }; // (for tests)
Au.prefetch = function (k) { if (ctx && TR[k]) openFile((TR[k].list || [TR[k]])[0].url).catch(() => { }); };
/* both pieces hold the music around their border: how many samples the new one lies off (0 with every decoder seen so far; one that cuts its run-up differently is followed) */
function fit(A, ta, B, tb) {
  const a = A.getChannelData(0), b = B.getChannelData(0), n = 640, ia = Math.round(ta * A.sampleRate), ib = Math.round(tb * B.sampleRate); let p = 0; for (let i = 0; i < n; i++) p += (a[ia + i] || 0) ** 2; if (!(p > 1e-4) || ia + n > a.length) return LAG;
  const err = l => { if (ib + l < 0 || ib + l + n > b.length) return 9; let e = 0; for (let i = 0; i < n; i++) { const x = a[ia + i] - b[ib + l + i]; e += x * x; } return e / p; };
  if (err(LAG) < 0.05) return LAG; let bl = 0, be = 9; for (let l = -2700; l <= 2700; l++) { const e = err(l); if (e < be) { be = e; bl = l; } } if (be < 0.15) LAG = bl; return LAG;
}
function lay(c, s, q) { // puts one piece on the time line
  const P = s.last, first = !P && s.k === 0, now = ctx.currentTime; if (first && s.fresh) { s.t0 = align(now + 0.06); s.fresh = false; const tr = TR[c.key] || {}; c.g.gain.setValueAtTime(0, s.t0); c.g.gain.linearRampToValueAtTime(tr.gain || 1, s.t0 + (tr.fadeIn || 2.0)); c.next = s.t0 + s.loop; }
  const ts = s.t0 + s.at, late = Math.max(0, now + 0.01 - ts), t = ts + late, off = Math.max(0, q.lead + (P ? fit(P.buf, P.off + P.dur, q.buf, q.lead) / q.buf.sampleRate : 0));
  s.k++; s.at += q.dur; if (q.end) s.done = true; if (late >= q.dur) { Au.letGo(q.buf); return; }
  const src = ctx.createBufferSource(), g = ctx.createGain(); src.buffer = q.buf; src.connect(g); g.connect(c.g); src.start(t, off + late);
  if (P) { g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(1, t + XF); P.g.gain.setValueAtTime(1, t); P.g.gain.linearRampToValueAtTime(0, t + XF); try { P.src.stop(t + XF + 0.02); } catch (e) { } }
  const r = s.last = { src, g, buf: q.buf, off, dur: q.dur, end: t + q.buf.duration - off - late }; c.srcs.push(r);
}
const drop = r => { try { r.src.stop(); } catch (e) { } try { r.src.disconnect(); r.g.disconnect(); r.src.buffer = null; } catch (e) { } Au.letGo(r.buf); r.gone = true; };
function fileStop(fade) {
  if (!fileCur) return; const old = fileCur; fileCur = null; old.dead = true; const now = ctx.currentTime, f = fade === undefined ? 2.4 : fade;
  old.g.gain.cancelScheduledValues(now); old.g.gain.setValueAtTime(old.g.gain.value, now); old.g.gain.linearRampToValueAtTime(0, now + f);
  setTimeout(() => { old.srcs.forEach(drop); old.srcs = []; old.songs = []; try { old.g.disconnect(); } catch (e) { } }, f * 1000 + 200);
}
/* v53 a track may be a list of songs: they take turns, and the next one is fetched a little before the last ends. Two moods that share their song don't start it over. */
function filePlay(k) {
  const tr = TR[k], my = ++fileGen, L = tr.list || [tr]; if (fileCur && !fileCur.dead && fileCur.L[0].url === L[0].url) { fileCur.key = k; return; } fileStop(tr.xfade || 2.4);
  const g = ctx.createGain(); g.gain.value = 0; g.connect(musicBus);
  const cur = fileCur = { key: k, g, srcs: [], songs: [], next: 0, L, i: 0, gen: my, once: !!tr.once };
  cur.fail = () => { if (fileCur !== cur) return; fileCur = null; cur.dead = true; try { g.disconnect(); } catch (e) { } const fb = tr.fallback || (MOODS[k] ? k : 'haran'); curMood = null; procMood(fb); curMood = k; };
  openFile(L[0].url).then(f => { if (fileCur !== cur) return; cur.songs.push({ f, t0: ctx.currentTime, at: 0, k: 0, loop: L[0].loop, fresh: true, last: null }); cur.next = Infinity; fileTick(); }).catch(cur.fail);
}
function fileTick() {
  const c = fileCur; if (!c || c.dead) return; const now = ctx.currentTime;
  for (const s of c.songs) { if (s.done || s.busy || (!s.fresh && s.t0 + s.at - now > AHEAD)) continue; s.busy = true;
    piece(s.f, s.k).then(q => { s.busy = false; if (c.dead) Au.letGo(q.buf); else lay(c, s, q); }).catch(() => { s.busy = false; if (!s.k && !s.f.whole) { s.f.whole = true; return; } /* (tried once more in one go) */ s.done = true; if (s.fresh) c.fail(); }); }
  if (!c.once && !c.ask && c.next - now < AHEAD + 2) { c.ask = true; const i = (c.i + 1) % c.L.length, e = c.L[i];
    openFile(e.url).then(f => { c.ask = false; c.i = i; if (c.dead) return; const t0 = align(Math.max(c.next, ctx.currentTime + 0.5)); c.songs.push({ f, t0, at: 0, k: 0, loop: e.loop, last: null }); c.next = t0 + e.loop; }).catch(() => { c.ask = false; c.i = i; c.next = Math.max(c.next, ctx.currentTime + 20 + AHEAD); /* (tried again in a while) */ }); }
  if (c.srcs.length) c.srcs = c.srcs.filter(r => { if (r.end > now - 0.3) return true; for (const s of c.songs) if (s.last === r) s.last = null; drop(r); return false; });
  c.songs = c.songs.filter(s => !(s.done && s.t0 + s.at < now - 1));
}
Au.setMood = function (m) {
  if (!ctx || !m || m === curMood) return;
  if (TR[m] && !Au.noFiles) { curMood = m; Au.mood = m; procStop(); filePlay(m); return; }
  fileStop(); procMood(m);
};
function procStop() { const now = ctx.currentTime; if (moodGain) { const old = moodGain; old.gain.cancelScheduledValues(now); old.gain.setValueAtTime(old.gain.value, now); old.gain.linearRampToValueAtTime(0, now + 2.2); setTimeout(() => { try { old.disconnect(); } catch (e) { } }, 3000); moodGain = null; }
  if (seq && seq.drone) seq.drone.forEach(o => { try { o.stop(now + 2.4); } catch (e) { } }); seq = null; }
function procMood(m) {
  if (!MOODS[m]) m = 'haran'; curMood = m; Au.mood = m;
  const now = ctx.currentTime;
  procStop();
  moodGain = ctx.createGain(); moodGain.gain.setValueAtTime(0, now); moodGain.gain.linearRampToValueAtTime(1, now + 2.0); moodGain.connect(musicBus);
  const M = MOODS[m]; seq = { M, name: m, t: now + 0.25, beat: 0, mi: 0, mt: 0, rep: 0, rest: 0, drone: null, out: moodGain, bar: 0 };
  if (M.drone) { const g = ctx.createGain(); g.gain.value = m === 'boss' ? 0.07 : 0.04; const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 420; const lfo = ctx.createOscillator(), lg = ctx.createGain(); lfo.frequency.value = 0.09; lg.gain.value = 160; lfo.connect(lg); lg.connect(lp.frequency); lp.connect(g); g.connect(moodGain);
    seq.drone = [lfo]; lfo.start(now); for (const d of M.drone) for (const det of [-5, 5]) { const o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.value = mtof(d); o.detune.value = det; o.connect(lp); o.start(now); seq.drone.push(o); } }
};
function tick() {
  if (!ctx || ctx.state !== 'running') return; fileTick(); if (!seq) return;
  const ahead = ctx.currentTime + 0.25, M = seq.M, spb = 60 / M.bpm, dest = seq.out;
  while (seq.t < ahead) {
    const t = seq.t, b = seq.beat; // eighth-note grid
    // drums
    if (M.drum) { const pat = DRUMS[M.drum]; const k = pat[b % 8]; if (k) drum(dest, t, k, M.soft ? 0.6 : 1); }
    // accompaniment arpeggio
    if (M.arp && (b % Math.round(M.arpEvery * 2) === 0)) { const i = Math.floor(b / Math.round(M.arpEvery * 2)) % M.arp.length; const bar = Math.floor(b / 8) % 4, shift = [0, 0, 3, 4][bar] * (M.name === 'combat' ? 0 : 1); pluck(dest, t, deg(M, M.arp[i] + shift) - 12, 0.5, M.arpTone, Math.sin(b) * 0.3); }
    // choir pads every 2 bars
    if (M.choir && b % 16 === 0) { const ch = M.choir[(b / 16) % M.choir.length]; pad(dest, t, ch.map(d => deg(M, d)), spb * 8, 1, true); }
    // lead melody
    if (seq.mt <= 0) {
      const mel = MEL[seq.name] || MEL.haran;
      if (seq.rest > 0) { seq.rest--; seq.mt = 1; }
      else { const [d, len] = mel[seq.mi]; const dur = len * spb;
        if (d !== null && !(M.sparse && Math.random() < 0.15)) { const note = deg(M, d) + (seq.rep % 2 && Math.random() < 0.25 ? 12 : 0);
          if (M.lead === 'ney') ney(dest, t, note, dur * 0.95, 0.9, -0.15); else if (M.lead === 'bell') bell(dest, t, note + 12, 1); else { pluck(dest, t, note, 0.8, 0, 0.1); if (len >= 1 && M.name !== 'combat') pluck(dest, t + spb * 0.5, note, 0.35, 0, 0.1); } }
        seq.mt = len * 2; seq.mi++;
        if (seq.mi >= mel.length) { seq.mi = 0; seq.rep++; if (seq.rep % 2 === 0) seq.rest = M.sparse ? 16 : 8; } }
    }
    seq.mt--; seq.beat++; seq.t += spb / 2;
  }
}

// ------------------------------------------------------------------ v18.52 surround: sound comes from where it is, heard from Joseph's head
/* the listener stands at Joseph's head and faces the way Joseph faces (his right ear = right). A sound far off is quieter (inverse
   distance), duller (air takes the high end) and more in the room's echo; HRTF panning gives left/right and a little front/back.
   Only a few voices and beasts at once: a nearer one may push out the farthest. */
const SP = Au.space = { act: [] };
const setP = (pn, x, y, z) => { if (pn.positionX) { pn.positionX.value = x; pn.positionY.value = y; pn.positionZ.value = z; } else pn.setPosition(x, y, z); };
SP.ear = () => { const Gm = G.Game, P = Gm && Gm.P; return P ? [P.x, (P.y || 0) + 1.6, P.z] : [0, 0, 0]; };
SP.listen = function () { if (!ctx) return; const Gm = G.Game, P = Gm && Gm.P, C = Gm && Gm.CAM; if (!P || !C) return; const L = ctx.listener, e = SP.ear(), fx = Math.sin(P.face || 0), fz = Math.cos(P.face || 0); /* v18.52d heard as Joseph hears: his head, the way he faces */
  try { if (L.positionX) { L.positionX.value = e[0]; L.positionY.value = e[1]; L.positionZ.value = e[2]; L.forwardX.value = fx; L.forwardY.value = 0; L.forwardZ.value = fz; L.upX.value = 0; L.upY.value = 1; L.upZ.value = 0; } else { L.setPosition(e[0], e[1], e[2]); L.setOrientation(fx, 0, fz, 0, 1, 0); } } catch (er) { }
  for (let i = SP.act.length - 1; i >= 0; i--) { const a = SP.act[i]; if (ctx.currentTime > a.end) { SP.act.splice(i, 1); continue; } if (a.npc && a.pn) { const n = a.npc; setP(a.pn, n.x, (n.y || 0) + 1.55, n.z); } } };
SP.dist = (x, y, z) => { const e = SP.ear(); return Math.hypot(x - e[0], (y === undefined ? e[1] : y) - e[1], z - e[2]); };
SP.chain = function (dest, x, y, z, o) { o = o || {}; const e = SP.ear(); if (y === undefined) y = e[1] - 0.4; const d = SP.dist(x, y, z);
  const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = clamp(17000 * Math.exp(-d / 24), 1600, 17000); lp.Q.value = 0.5;
  const pn = ctx.createPanner(); pn.panningModel = G.Game && G.Game.COARSE && G.Game.SET && G.Game.SET.quality === 'low' ? 'equalpower' : 'HRTF'; pn.distanceModel = 'inverse'; pn.refDistance = o.ref || 2; pn.rolloffFactor = o.roll || 1.5; pn.maxDistance = 90; setP(pn, x, y, z);
  const wet = ctx.createGain(); wet.gain.value = (0.04 + clamp(d / 36, 0, 1) * 0.32) * (o.verb === undefined ? 1 : o.verb);
  lp.connect(pn); pn.connect(dest); pn.connect(wet); wet.connect(verbSend);
  setTimeout(() => { try { pn.disconnect(); wet.disconnect(); lp.disconnect(); } catch (er) { } }, ((o.ttl || 9) + 1) * 1000);
  return { inp: lp, pn, d }; };
/* room for one more? kind: 'voice' (max 3) · 'beast' (max 3). A nearer sound pushes out the farthest one (it fades quickly). */
SP.claim = function (kind, d, dur, out, npc) { if (!ctx) return null; const now = ctx.currentTime, max = { voice: 3, beast: 3 }[kind] || 4; for (let i = SP.act.length - 1; i >= 0; i--) if (now > SP.act[i].end) SP.act.splice(i, 1);
  const same = SP.act.filter(a => a.kind === kind); if (same.length >= max) { let far = null; for (const a of same) if (!far || a.d > far.d) far = a; if (!far || far.d <= d) return null; try { far.out.gain.setTargetAtTime(0, now, 0.06); } catch (er) { } SP.act.splice(SP.act.indexOf(far), 1); }
  const a = { kind, d, end: now + (dur || 2), out, npc: npc || null, pn: null }; SP.act.push(a); return a; };
setInterval(() => { if (ctx && ctx.state === 'running') SP.listen(); }, 33);

// ------------------------------------------------------------------ sound effects
const lastSfx = {};
/* v18.35 cave stinger: a low thump under a sour, rising screech */
Au.sting = function (k) { try { if (!ctx) return; const c = ctx, t = c.currentTime, dst = c.destination, g = c.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.5 * k, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.9); g.connect(dst); for (const [f0, f1, ty] of [[46, 34, 'sine'], [620, 1180, 'sawtooth'], [655, 1240, 'sawtooth']]) { const o = c.createOscillator(); o.type = ty; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + 0.5); const v = c.createGain(); v.gain.value = ty === 'sine' ? 1 : 0.1; o.connect(v); v.connect(g); o.start(t); o.stop(t + 0.95); } } catch (e) { } };
Au.sfx = function (name, o) {
  if (!ctx || ctx.state !== 'running') return; o = o || {};
  const has = G.RealSfx && G.RealSfx.has(name), ex = Au.ext && Au.ext[name], fn = SFX[name];
  if (!ex && !fn && !has) return;
  const now = ctx.currentTime; if (lastSfx[name] && now - lastSfx[name] < (o.gap || 0.03)) return; lastSfx[name] = now;
  let vol = o.vol === undefined ? 1 : o.vol, pan = 0;
  let sp = null; if (o.x !== undefined && G.Game && G.Game.P) { const d = SP.dist(o.x, o.y, o.z); if (d > (o.range || 34) * 1.4) return; if (ex && !SP.claim('beast', d, o.dur || 3, null)) return; sp = SP.chain(sfxBus, o.x, o.y, o.z, { ttl: ex ? 9 : 4 }); }
  const g = ctx.createGain(); g.gain.value = vol; if (sp) { g.connect(sp.inp); const a = SP.act[SP.act.length - 1]; if (a && !a.out && a.kind === 'beast') a.out = g; } else out(g, sfxBus, pan); const t = now + 0.005 + (o.at > 0 ? Math.min(o.at, 0.5) : 0) /* at: a layer of one event, a few milliseconds after its first sound */, p = o.pitch || 1;
  if (has && Au.real(name, g, t, p, o)) return; /* v50 a recorded sound (js/realsfx.js); the computed one is the fallback */
  if (ex) { try { ex(g, t, p, o, SFX); } catch (e) { } return; } // Animal calls are supplied by voice.js.
  fn(g, t, p, o);
};
const osc = (dest, t, type, f0, f1, dur, v, at) => { const o = ctx.createOscillator(), g = ctx.createGain(); o.type = type; o.frequency.setValueAtTime(f0, t); if (f1 && f1 !== f0) o.frequency.exponentialRampToValueAtTime(f1, t + dur); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + (at || 0.005)); g.gain.exponentialRampToValueAtTime(0.0005, t + dur); o.connect(g); g.connect(dest); o.start(t); o.stop(t + dur + 0.05); return o; };
const nz = (dest, t, type, f, q, dur, v, f1, at) => { const n = ctx.createBufferSource(); n.buffer = noiseBuf; const fl = ctx.createBiquadFilter(); fl.type = type; fl.frequency.setValueAtTime(f, t); if (f1) fl.frequency.exponentialRampToValueAtTime(f1, t + dur); fl.Q.value = q || 1; const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + (at || 0.004)); g.gain.exponentialRampToValueAtTime(0.0005, t + dur); n.connect(fl); fl.connect(g); g.connect(dest); n.start(t, Math.random() * 1.6); n.stop(t + dur + 0.05); };
const SFX = {
  step: (d, t, p, o) => { const s = o.surf || 'sand'; nz(d, t, s === 'stone' ? 'bandpass' : 'lowpass', s === 'grass' ? 1800 : s === 'stone' ? 1200 : 900 * p, 0.8, 0.09, s === 'grass' ? 0.11 : 0.09); if (s === 'water') nz(d, t, 'bandpass', 600, 2, 0.18, 0.12, 300); },
  hoe: (d, t, p) => { osc(d, t, 'sine', 140 * p, 55, 0.18, 0.5); nz(d, t + 0.01, 'lowpass', 1400, 0.7, 0.22, 0.35); },
  chop: (d, t, p) => { osc(d, t, 'triangle', 260 * p, 120, 0.09, 0.4); nz(d, t, 'bandpass', 900, 3, 0.12, 0.45); },
  mine: (d, t, p) => { osc(d, t, 'square', 1800 * p, 900, 0.05, 0.12); nz(d, t, 'highpass', 2500, 0.8, 0.14, 0.35); osc(d, t, 'sine', 120, 70, 0.15, 0.3); },
  gather: (d, t, p) => { nz(d, t, 'bandpass', 2600 * p, 1.2, 0.16, 0.2, 1400); },
  pour: (d, t, p) => { for (let i = 0; i < 9; i++) osc(d, t + i * 0.055 + Math.random() * 0.02, 'sine', 500 + Math.random() * 500, 900 + Math.random() * 400, 0.05, 0.05); nz(d, t, 'lowpass', 1600, 0.5, 0.6, 0.12, 700, 0.05); },
  splash: (d, t, p) => { nz(d, t, 'lowpass', 2400 * p, 0.6, 0.45, 0.4, 500); nz(d, t + 0.05, 'bandpass', 900, 2, 0.3, 0.2); },
  pickup: (d, t, p) => { osc(d, t, 'sine', 880 * p, 880 * p, 0.25, 0.12); osc(d, t + 0.07, 'sine', 1320 * p, 1320 * p, 0.3, 0.1); },
  coin: (d, t, p) => { for (const [f, k] of [[2100, 0], [2650, 0.05], [3150, 0.09]]) osc(d, t + k, 'sine', f * p, f * p, 0.28, 0.08); },
  craft: (d, t) => { nz(d, t, 'bandpass', 1800, 1, 0.2, 0.2); osc(d, t + 0.12, 'triangle', 660, 660, 0.3, 0.14); osc(d, t + 0.2, 'triangle', 990, 990, 0.35, 0.12); },
  click: (d, t) => { osc(d, t, 'sine', 1500, 1200, 0.03, 0.08); },
  flint: (d, t, p) => { osc(d, t, 'triangle', 3300 * p, 2700 * p, 0.14, 0.2); osc(d, t, 'sine', 5600 * p, 4800 * p, 0.09, 0.1); nz(d, t, 'highpass', 4200, 1, 0.05, 0.22); }, /* v18.78 팅! (a flint on iron) */
  blow: (d, t, p, o) => { const du = (o && o.dur) || 1; nz(d, t, 'bandpass', 650 * p, 0.6, du, 0.3, 1050 * p, 0.25); nz(d, t, 'lowpass', 420, 0.5, du * 0.9, 0.14); }, /* v18.78 후~ (a long breath on the ember) */
  blip: (d, t, p) => { osc(d, t, 'triangle', 620 * p, 600 * p, 0.06, 0.05); },
  page: (d, t) => { nz(d, t, 'bandpass', 2400, 0.6, 0.35, 0.12, 800, 0.08); },
  swing: (d, t, p) => { nz(d, t, 'bandpass', 500 * p, 1.5, 0.22, 0.32, 2200, 0.05); },
  hit: (d, t, p) => { osc(d, t, 'sine', 180 * p, 60, 0.16, 0.6); nz(d, t, 'lowpass', 2600, 0.6, 0.12, 0.45); },
  /* the layers of a blow (js/hitfeel.js): wood on a body, and the weight of the body under it (o.m: 0 a hare .. 1 a bear) */
  knock: (d, t, p) => { osc(d, t, 'triangle', 560 * p, 210 * p, 0.05, 0.34, 0.001); nz(d, t, 'bandpass', 950 * p, 3, 0.05, 0.42, 0, 0.002); },
  body: (d, t, p, o) => { const m = o.m === undefined ? 0.5 : o.m; osc(d, t, 'sine', (118 - 52 * m) * p, 36, 0.14 + 0.2 * m, 0.42 + 0.4 * m, 0.004); nz(d, t, 'lowpass', 340 + 160 * (1 - m), 0.8, 0.1 + 0.1 * m, 0.22 + 0.2 * m, 110); },
  crit: (d, t, p) => { osc(d, t, 'sine', 220 * p, 50, 0.22, 0.7); nz(d, t, 'highpass', 1800, 0.6, 0.2, 0.35); osc(d, t + 0.02, 'triangle', 1400, 900, 0.18, 0.12); },
  hurt: (d, t) => { osc(d, t, 'sine', 160, 70, 0.25, 0.6); nz(d, t, 'lowpass', 900, 0.8, 0.25, 0.35); },
  dodge: (d, t) => { nz(d, t, 'bandpass', 900, 1.2, 0.25, 0.25, 300, 0.04); nz(d, t + 0.1, 'lowpass', 600, 0.6, 0.15, 0.2); },
  slingSet: (d, t) => { osc(d, t, 'sine', 95, 48, 0.12, 0.4); nz(d, t, 'lowpass', 900, 0.7, 0.1, 0.3); }, /* v51 the lead foot goes down */
  slingWhirl: (d, t, p) => { nz(d, t, 'bandpass', 420 * p, 2.2, 0.2, 0.55, 1150 * p, 0.09); nz(d, t + 0.02, 'lowpass', 260 * p, 0.8, 0.16, 0.22, 420 * p, 0.07); },
  slingLoose: (d, t) => { nz(d, t, 'bandpass', 900, 1.4, 0.13, 0.7, 3600, 0.07); nz(d, t + 0.1, 'highpass', 3200, 0.7, 0.045, 0.85, 0, 0.001); osc(d, t + 0.1, 'square', 1500, 240, 0.03, 0.18, 0.001); nz(d, t + 0.13, 'bandpass', 3000, 3, 0.3, 0.22, 900, 0.02); },
  slingHit: (d, t, p) => { osc(d, t, 'sine', 165 * p, 42, 0.24, 1, 0.002); osc(d, t, 'triangle', 420 * p, 90, 0.07, 0.5, 0.001); nz(d, t, 'highpass', 2400, 0.6, 0.035, 0.7, 0, 0.001); nz(d, t + 0.004, 'lowpass', 1500 * p, 0.8, 0.15, 0.75, 300, 0.002); },
  sling: (d, t) => { for (let i = 0; i < 3; i++) nz(d, t + i * 0.08, 'bandpass', 700 + i * 300, 4, 0.08, 0.12); nz(d, t + 0.26, 'highpass', 2000, 0.6, 0.08, 0.3); },
  bow: (d, t) => { pluck(d, t, 45, 1.1, 2); nz(d, t, 'bandpass', 2400, 3, 0.15, 0.2, 1200); },
  arrowHit: (d, t) => { osc(d, t, 'square', 240, 120, 0.06, 0.18); nz(d, t, 'bandpass', 1600, 2, 0.08, 0.25); },
  die: (d, t, p) => { osc(d, t, 'sine', 200 * p, 60, 0.6, 0.35); },
  butcher: (d, t) => { for (let i = 0; i < 3; i++) nz(d, t + i * 0.14, 'bandpass', 1200 + i * 200, 2, 0.1, 0.25); osc(d, t, 'sine', 160, 90, 0.2, 0.25); },
  levelup: (d, t) => { [0, 4, 7, 12, 16].forEach((s, i) => bell(d, t + i * 0.08, 72 + s, 1.1)); },
  dreamStrings: (d,t,p,o) => {
    const notes=o.notes||[62];
    notes.forEach((m,i)=>{
      const at=t+i*(o.gapNote||.19);
      pluck(d,at,m,.64,1,(i%3-1)*.21);
      bell(d,at+.032,m+12,.32);
    });
    if(notes.length>2)pad(d,t+.04,[50,57,62,66],Math.min(5,notes.length*.41+1),.57,true);
  },
  insight: (d, t) => { [0, 7, 12, 19].forEach((s, i) => bell(d, t + i * 0.12, 67 + s, 1)); pad(d, t, [55, 62, 67], 2.2, 1.6, true); },
  quest: (d, t) => { const n = [62, 66, 69, 74]; n.forEach((m, i) => pluck(d, t + i * 0.11, m, 1.0, 1)); drum(d, t, 'dum', 0.8); drum(d, t + 0.44, 'dum', 0.6); },
  fail: (d, t) => { pluck(d, t, 52, 0.8, 0); pluck(d, t + 0.18, 51, 0.8, 0); },
  bite: (d, t) => { for (let i = 0; i < 2; i++) nz(d, t + i * 0.12, 'bandpass', 1200, 3, 0.07, 0.3); },
  reel: (d, t) => { for (let i = 0; i < 4; i++) osc(d, t + i * 0.035, 'square', 2200, 2000, 0.02, 0.04); },
  baby: (d, t) => { [0, 4, 7, 11, 12].forEach((s, i) => bell(d, t + i * 0.14, 76 + s, 0.9)); },
  bleat: (d, t, p) => { const o = osc(d, t, 'sawtooth', 340 * p, 300 * p, 0.55, 0.06, 0.05); const l = ctx.createOscillator(), lg = ctx.createGain(); l.frequency.value = 9; lg.gain.value = 25 * p; l.connect(lg); lg.connect(o.frequency); l.start(t); l.stop(t + 0.6); },
  goat: (d, t, p) => SFX.bleat(d, t, 1.4 * p),
  howl: (d, t) => { const o = osc(d, t, 'sine', 380, 520, 1.6, 0.12, 0.4); o.frequency.setValueAtTime(380, t); o.frequency.linearRampToValueAtTime(560, t + 0.6); o.frequency.linearRampToValueAtTime(420, t + 1.6); },
  bark: (d, t, p, o) => { const n = o.n || 2; for (let i = 0; i < n; i++) { const k = t + i * (0.24 + Math.random() * 0.05), q = p * (0.95 + Math.random() * 0.1); nz(d, k, 'bandpass', 620 * q, 1.6, 0.13, 0.55, 380 * q, 0.012); osc(d, k, 'sawtooth', 430 * q, 210 * q, 0.12, 0.16, 0.01); osc(d, k, 'triangle', 300 * q, 160 * q, 0.13, 0.2, 0.008); } },
  whine: (d, t, p) => { osc(d, t, 'sine', 780 * p, 1050 * p, 0.28, 0.07, 0.06); osc(d, t + 0.26, 'sine', 1020 * p, 720 * p, 0.3, 0.06, 0.03); },
  pantd: (d, t, p) => { for (let i = 0; i < 5; i++) nz(d, t + i * 0.17, 'bandpass', (i % 2 ? 1500 : 1100) * p, 1.2, 0.1, 0.1, 900 * p, 0.03); },
  growl: (d, t, p) => { nz(d, t, 'lowpass', 300 * p, 3, 0.7, 0.35, 160, 0.08); osc(d, t, 'sawtooth', 70 * p, 55 * p, 0.7, 0.12, 0.08); },
  roar: (d, t) => { nz(d, t, 'lowpass', 500, 2, 1.4, 0.5, 180, 0.15); osc(d, t, 'sawtooth', 90, 60, 1.3, 0.18, 0.15); osc(d, t, 'sawtooth', 135, 80, 1.2, 0.1, 0.2); },
  grunt: (d, t, p) => { nz(d, t, 'lowpass', 400 * p, 4, 0.22, 0.4); osc(d, t, 'square', 90 * p, 70 * p, 0.2, 0.06); },
  chirp: (d, t, p) => { for (let i = 0; i < 3; i++) osc(d, t + i * 0.09, 'sine', 3200 * p, 4200 * p, 0.06, 0.04); },
  flap: (d, t) => { for (let i = 0; i < 5; i++) nz(d, t + i * 0.06, 'bandpass', 700, 1, 0.05, 0.15); },
  camel: (d, t) => { nz(d, t, 'lowpass', 350, 5, 0.6, 0.3, 200, 0.06); osc(d, t, 'sawtooth', 110, 85, 0.6, 0.06, 0.06); },
  fire: (d, t) => { for (let i = 0; i < 4; i++) nz(d, t + Math.random() * 0.3, 'highpass', 2500 + Math.random() * 2000, 0.6, 0.02, 0.08); },
  rustle: (d, t) => { nz(d, t, 'bandpass', 3000, 0.7, 0.4, 0.06, 1500, 0.1); },
  bubble: (d, t) => { osc(d, t, 'sine', 900, 1300, 0.08, 0.06); },
  thunder: (d, t, p) => { nz(d, t, 'highpass', 1800, 0.5, 0.25, 0.5, 600, 0.002); nz(d, t + 0.05, 'lowpass', 260 * p, 1.2, 2.8, 0.9, 70, 0.08); nz(d, t + 0.4, 'lowpass', 180, 1, 2.4, 0.6, 60, 0.4); },
  eat: (d, t) => { for (let i = 0; i < 3; i++) nz(d, t + i * 0.13, 'bandpass', 900 + i * 200, 2.5, 0.07, 0.28); },
  hammer: (d, t, p) => { osc(d, t, 'square', 600 * p, 300, 0.05, 0.12); nz(d, t, 'bandpass', 1500, 2, 0.08, 0.4); osc(d, t, 'sine', 160, 90, 0.12, 0.35); },
  whistle: (d, t) => { osc(d, t, 'sine', 1500, 2300, 0.18, 0.12); osc(d, t + 0.22, 'sine', 1700, 2600, 0.22, 0.12); },
  ney: (d, t, p, o) => { ney(d, t, o.note || 69, o.dur || 0.45, 1.1, 0); }, // one reed-pipe note (player's 피리 emote)
  clap: (d, t, p) => { nz(d, t, 'bandpass', 1400 * p, 1.4, 0.06, 0.5, 900, 0.002); nz(d, t + 0.004, 'highpass', 2600, 0.7, 0.04, 0.25); },
  hoof: (d, t, p) => { /* v18.35 a hard clop on packed earth, not a thud */ nz(d, t, 'bandpass', 2300 * p, 7, 0.03, 0.46); osc(d, t, 'triangle', 820 * p, 380 * p, 0.05, 0.3); nz(d, t + 0.014, 'bandpass', 1050 * p, 5, 0.03, 0.2); },
  // ---- story sounds (요셉 편)
  knuckle: (d,t,p)=>{
    // A short tap and two hollow wood resonances. The caller owns both beats.
    nz(d,t,'bandpass',1460*p,1.75,.038,.47,460*p);
    osc(d,t,'sine',218*p,167*p,.115,.52);
    osc(d,t+.002,'triangle',374*p,293*p,.071,.11);
  },
  thud: (d, t, p) => { osc(d, t, 'sine', 95 * p, 38, 0.5, 0.95); nz(d, t, 'lowpass', 520, 0.8, 0.45, 0.7, 120); nz(d, t + 0.02, 'bandpass', 1400, 1, 0.25, 0.25, 500); },
  rope: (d, t) => { for (let i = 0; i < 4; i++) nz(d, t + i * 0.16, 'bandpass', 700 + Math.random() * 500, 6, 0.14, 0.12, 400); },
  chain: (d, t, p) => { for (let i = 0; i < 6; i++) { const k = t + i * 0.045 + Math.random() * 0.03; osc(d, k, 'square', (2400 + Math.random() * 1800) * p, 1800 * p, 0.05, 0.035); osc(d, k, 'sine', (3800 + Math.random() * 900) * p, 3600 * p, 0.12, 0.05); } nz(d, t, 'highpass', 4000, 0.7, 0.2, 0.08); },
  coins: (d, t) => { for (let i = 0; i < 9; i++) { const k = t + i * 0.09 + Math.random() * 0.05, f = 2000 + Math.random() * 1400; osc(d, k, 'sine', f, f, 0.22, 0.06); osc(d, k + 0.01, 'sine', f * 1.5, f * 1.5, 0.14, 0.03); } },
  rip: (d, t) => { for (let i = 0; i < 12; i++) nz(d, t + i * 0.025 + Math.random() * 0.01, 'bandpass', 1800 + Math.random() * 2400, 1.4, 0.04, 0.22); nz(d, t, 'highpass', 2500, 0.6, 0.35, 0.12, 6000, 0.05); },
  heart: (d, t) => { for (const k of [0, 0.22]) { osc(d, t + k, 'sine', 62, 40, 0.22, k ? 0.45 : 0.6); nz(d, t + k, 'lowpass', 160, 0.8, 0.12, 0.25); } },
  fanfare: (d, t, p) => { const n = [62, 69, 74, 69, 74, 78, 81]; n.forEach((m, i) => { const f = mtof(m) * p, k = t + [0, 0.18, 0.36, 0.62, 0.74, 0.92, 1.1][i], len = i === n.length - 1 ? 1.2 : 0.2; const o = ctx.createOscillator(), g = ctx.createGain(), lp = ctx.createBiquadFilter(); o.type = 'sawtooth'; o.frequency.value = f; lp.type = 'lowpass'; lp.frequency.setValueAtTime(800, k); lp.frequency.linearRampToValueAtTime(2600, k + 0.06); g.gain.setValueAtTime(0, k); g.gain.linearRampToValueAtTime(0.11, k + 0.03); g.gain.setValueAtTime(0.1, k + len * 0.7); g.gain.linearRampToValueAtTime(0, k + len); o.connect(lp); lp.connect(g); g.connect(d); o.start(k); o.stop(k + len + 0.05); }); drum(d, t, 'boom', 0.7); },
  sistrum: (d, t) => { for (let i = 0; i < 3; i++) drum(d, t + i * 0.13, 'jingle', 1.2); },
  door: (d, t) => { const o = osc(d, t, 'sawtooth', 120, 90, 0.7, 0.05, 0.1); nz(d, t, 'bandpass', 500, 8, 0.7, 0.1, 300, 0.1); nz(d, t + 0.62, 'lowpass', 300, 1, 0.2, 0.4); },
  scratch: (d, t) => { for (let i = 0; i < 3; i++) nz(d, t + i * 0.22, 'bandpass', 2600, 4, 0.18, 0.18, 1800, 0.03); },
  whoosh: (d, t, p) => { nz(d, t, 'bandpass', 300 * p, 1.2, 1.1, 0.35, 3200 * p, 0.45); },
  grind: (d, t, p) => { nz(d, t, 'lowpass', 340 * p, 1.5, 0.5, 0.35, 220, 0.08); osc(d, t, 'triangle', 48 * p, 44 * p, 0.5, 0.12, 0.1); },
  moo: (d, t, p) => { const o = ctx.createOscillator(), lp = ctx.createBiquadFilter(), g = ctx.createGain(); o.type = 'sawtooth'; o.frequency.setValueAtTime(140 * p, t); o.frequency.linearRampToValueAtTime(116 * p, t + 0.9); lp.type = 'lowpass'; lp.frequency.setValueAtTime(380, t); lp.frequency.linearRampToValueAtTime(900, t + 0.3); lp.frequency.linearRampToValueAtTime(340, t + 1.0); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.13, t + 0.15); g.gain.linearRampToValueAtTime(0, t + 1.1); o.connect(lp); lp.connect(g); g.connect(d); o.start(t); o.stop(t + 1.2); },
  bell2: (d, t, p) => { bell(d, t, 79 * (p || 1), 1.2); bell(d, t + 0.02, 86, 0.6); },
  water: (d, t) => { for (let i = 0; i < 6; i++) osc(d, t + i * 0.07 + Math.random() * 0.03, 'sine', 600 + Math.random() * 700, 1100 + Math.random() * 400, 0.06, 0.04); },
  wind: (d, t) => { if (G.RealSfx && G.RealSfx.gust && G.RealSfx.gust(d, t)) return; nz(d, t, 'bandpass', 300, 0.6, 4.6, 0.05, 480, 1.8); }, /* v58 a soft gust that rises and dies away, not a two-second hiss as loud as the music */
  stamp: (d, t) => { osc(d, t, 'sine', 140, 60, 0.12, 0.6); nz(d, t, 'bandpass', 900, 1.5, 0.08, 0.35); },
};

// ------------------------------------------------------------------ ambience (continuous layers driven by the game)
let amb = null;
function loopNoise(type, f, q, g0) { const n = ctx.createBufferSource(); n.buffer = noiseBuf; n.loop = true; const fl = ctx.createBiquadFilter(); fl.type = type; fl.frequency.value = f; fl.Q.value = q; const g = ctx.createGain(); g.gain.value = g0 || 0; n.connect(fl); fl.connect(g); g.connect(ambBus); n.start(); return { n, fl, g }; }
function ambInit() {
  amb = { wind: loopNoise('bandpass', 420, 0.6, 0), water: loopNoise('lowpass', 1100, 0.5, 0), rain: loopNoise('highpass', 900, 0.4, 0), rainLo: loopNoise('lowpass', 500, 0.6, 0), crick: null, nextBird: 0, nextCrick: 0, nextFire: 0, nextAnimal: 0 };
  const lfo = ctx.createOscillator(), lg = ctx.createGain(); lfo.frequency.value = 0.13; lg.gain.value = 220; lfo.connect(lg); lg.connect(amb.wind.fl.frequency); lfo.start();
}
/* v58 how much wind there is to hear, 0 … 1.1: a hush on a still day, a little more on open sand and hilltops, and only a real blow is a sound of its own */
Au.windBed = o => (0.1 + 0.12 * (o.arid || 0) + 0.1 * (o.high || 0) + 0.42 * Math.pow(clamp(((o.wind === undefined ? 1 : o.wind) - 1) / 1.9, 0, 1), 1.5)) * (o.indoor ? 0.35 : 1);
/* o: {hour, arid (0..1), water (distance), fire (distance), pens (distance), night} */
Au.ambient = function (o, dt) {
  if (!amb || !ctx || ctx.state !== 'running') return; const now = ctx.currentTime;
  if (o.cave) o = Object.assign({}, o, { arid: 0.1, water: 99, high: 0, rain: 0, wind: 0.6, indoor: true }); /* v50 underground: no river, rain, birds or gale from the land outside */
  const night = o.hour < 5.3 || o.hour > 20.4, R = Au.realAmb ? Au.realAmb(o, ambBus) : {}; /* v50 recorded wind, water, rain, birds, crickets and fire take over once they are loaded */
  amb.wind.g.gain.setTargetAtTime(R.wind ? 0 : Au.windBed(o) * 0.07, now, 2.5); /* v58 these stand-ins (until the recordings are there) were as loud as the music; now a bed under the footsteps */
  amb.rain.g.gain.setTargetAtTime(R.rain ? 0 : (o.rain || 0) * 0.026 * (o.indoor ? 0.45 : 1), now, 1.6); amb.rainLo.g.gain.setTargetAtTime(R.rain ? 0 : (o.rain || 0) * 0.09 * (o.indoor ? 0.45 : 1), now, 1.6);
  amb.water.g.gain.setTargetAtTime(R.water ? 0 : Math.pow(clamp(1 - o.water / 22, 0, 1), 1.8) * 0.05, now, 1.4);
  if (!o.cave && !R.birds && !night && now > amb.nextBird && o.arid < 0.75 && !(o.rain > 0.3)) { amb.nextBird = now + 9 + Math.random() * 14 * (0.5 + o.arid); const P = G.Game && G.Game.P; if (P && Math.random() < 0.7) { const a = Math.random() * 6.283, r = 8 + Math.random() * 18; Au.sfx('chirp', { x: P.x + Math.sin(a) * r, z: P.z + Math.cos(a) * r, y: (P.y || 0) + 3 + Math.random() * 4, vol: 0.7, pitch: 0.8 + Math.random() * 0.5 }); } } /* v18.52d fewer birds, each from a tree somewhere round Joseph */
  if (!o.cave && !R.night && night && now > amb.nextCrick) { amb.nextCrick = now + 0.4 + Math.random() * 0.5; const t = now + 0.01, g = ctx.createGain(); g.gain.value = 0.02; g.connect(ambBus); for (let i = 0; i < 3; i++) { const o2 = ctx.createOscillator(), g2 = ctx.createGain(); o2.frequency.value = 4400 + Math.random() * 300; g2.gain.setValueAtTime(0, t + i * 0.05); g2.gain.linearRampToValueAtTime(1, t + i * 0.05 + 0.01); g2.gain.linearRampToValueAtTime(0, t + i * 0.05 + 0.035); o2.connect(g2); g2.connect(g); o2.start(t + i * 0.05); o2.stop(t + i * 0.05 + 0.05); } }
  if (!R.fire && o.fire < 14 && now > amb.nextFire) { amb.nextFire = now + 0.15 + Math.random() * 0.35; Au.sfx('fire', { vol: clamp(1 - o.fire / 14, 0, 1) * 0.8, gap: 0.05 }); }
  /* v18.52 pen animals now call by their own kind, from where they stand (js/voice.js) */
};
// unlock on first gesture
const unlock = () => { Au.init(); };
addEventListener('pointerdown', unlock, { capture: true }); addEventListener('keydown', unlock, { capture: true });
})(window.G);
