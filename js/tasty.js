/* 약속의 길 — v43 맛있는 소리 (tasty.js)
   지글지글, 보글보글, 바삭, 후루룩, 꿀꺽. 소리 파일 없이, 그 소리가 실제로 나는 방식대로 셈해서 만들어요.
   · 지글지글 = 물방울이 뜨거운 기름에서 터지는 아주 짧은 소리 수백 개 + 굵은 기름방울 몇 개
   · 보글보글 = 거품 하나하나가 '봉' 하고 울리는 소리(작은 거품일수록 높아요)
   · 바삭 = 딱딱한 겉이 여러 번 갈라지는 소리, 후루룩 = 떨리는 바람 + 국물 거품
   처음 쓸 때 한 번만 셈해 두고 다시 써요.   API: G.Tasty.loop({sizz,boil,fire,fry}) · G.Audio.sfx('t_이름') */
'use strict';
(function (G) {
const Au = G.Audio; if (!Au) return; const T = G.Tasty = {}, PI2 = Math.PI * 2, rnd = (a, b) => a + Math.random() * (b - a), exp = Math.exp, sin = Math.sin;
// ------------------------------------------------------------------ 작은 셈틀
let SR = 44100; const buf = d => new Float32Array(Math.ceil(d * SR));
/* 필터(biquad): lp · hp · bp */
const filt = (x, type, f, q) => { const w = PI2 * Math.min(f, SR * 0.45) / SR, c = Math.cos(w), al = sin(w) / (2 * (q || 0.7)), a0 = 1 + al, b = type === 'lp' ? [(1 - c) / 2, 1 - c, (1 - c) / 2] : type === 'hp' ? [(1 + c) / 2, -(1 + c), (1 + c) / 2] : [al, 0, -al], a1 = -2 * c / a0, a2 = (1 - al) / a0, [B0, B1, B2] = b.map(v => v / a0); let x1 = 0, x2 = 0, y1 = 0, y2 = 0; for (let i = 0; i < x.length; i++) { const v = x[i], y = B0 * v + B1 * x1 + B2 * x2 - a1 * y1 - a2 * y2; x2 = x1; x1 = v; y2 = y1; y1 = y; x[i] = y; } return x; };
const noise = d => { const o = buf(d); for (let i = 0; i < o.length; i++) o[i] = Math.random() * 2 - 1; return o; };
const add = (o, x, t, g) => { const s = Math.floor(t * SR), n = o.length, L = o.wrap; for (let i = 0; i < x.length; i++) { let j = s + i; if (j >= n) { if (!L) break; j %= n; } if (j >= 0) o[j] += x[i] * g; } return o; };
/* 울림 하나: f가 f1로 미끄러지며 d초에 사라져요 */
const ring = (f, f1, d, at) => { const n = Math.ceil(d * 5 * SR), o = new Float32Array(Math.min(n, SR)), a = Math.max(1, (at || 0.0006) * SR); let ph = 0; for (let i = 0; i < o.length; i++) { const t = i / SR, k = Math.min(1, t / (d * 2.5)); ph += PI2 * (f + (f1 - f) * k) / SR; o[i] = sin(ph) * exp(-t / d) * Math.min(1, i / a); } return o; };
/* 짧은 갈라짐: 잡음 한 톨 */
const crack = (f, q, d) => { const n = Math.ceil(d * 4 * SR), o = new Float32Array(n); for (let i = 0; i < n; i++) o[i] = (Math.random() * 2 - 1) * exp(-i / SR / d); return filt(o, 'bp', f, q); };
const burst = (type, f, q, a, d, len) => { const o = noise(len || d * 4 + a); filt(o, type, f, q); for (let i = 0; i < o.length; i++) { const t = i / SR; o[i] *= Math.min(1, t / a) * exp(-Math.max(0, t - a) / d); } return o; };
const norm = (o, pk) => { let m = 1e-6; for (const v of o) m = Math.max(m, Math.abs(v)); const g = (pk || 0.9) / m; for (let i = 0; i < o.length; i++) o[i] = Math.tanh(o[i] * g * 1.15) / 1.0; return o; };
const rms = (o, r) => { let s = 0; for (const v of o) s += v * v; const g = r / Math.sqrt(s / o.length + 1e-12); for (let i = 0; i < o.length; i++) o[i] = Math.tanh(o[i] * g); return o; };
const fall = (o, t) => { const n = Math.floor(t * SR); for (let i = 0; i < n; i++) o[o.length - 1 - i] *= i / n; return o; };
const bubble = (f, d) => ring(f, f * rnd(1.25, 1.7), d === undefined ? rnd(0.012, 0.035) : d, 0.002);
const pops = (o, t0, t1, n, f0, f1, d0, d1, g0, g1) => { for (let i = 0; i < n; i++) { const g = g0 * Math.pow(g1 / g0, Math.pow(Math.random(), 2.2)); add(o, crack(rnd(f0, f1), rnd(1.5, 5), rnd(d0, d1)), rnd(t0, t1), g * 3); } return o; };
// ------------------------------------------------------------------ 이어지는 소리 (끝과 처음이 맞물려요)
const LOOP = {
  /* 기름이 달군 돌 위에서 */
  sizz: () => { const D = 3.2, o = buf(D); o.wrap = 1; const n = filt(filt(noise(D), 'hp', 4200, 0.6), 'lp', 11000, 0.6), m = filt(noise(D), 'bp', 2400, 0.7); let a = 0.6; for (let i = 0; i < o.length; i++) { if (i % 600 === 0) a += (rnd(0.35, 1) - a) * 0.35; const e = Math.min(1, i / 3000, (o.length - i) / 3000); o[i] = (n[i] * 0.55 + m[i] * 0.10) * a * (0.35 + 0.65 * e); } pops(o, 0, D, 420, 3000, 9000, 0.0006, 0.0028, 0.10, 0.9); pops(o, 0, D, 26, 1100, 2600, 0.002, 0.006, 0.4, 1.4); return rms(o, 0.12); },
  /* 넉넉한 기름에 튀길 때: 더 촘촘하고 낮은 거품 */
  fry: () => { const D = 3.2, o = buf(D); o.wrap = 1; const n = filt(noise(D), 'bp', 3400, 0.5); for (let i = 0; i < o.length; i++) o[i] = n[i] * 0.35 * Math.min(1, 0.4 + i / 3000, 0.4 + (o.length - i) / 3000); for (let i = 0; i < 520; i++) add(o, bubble(rnd(900, 2600), rnd(0.003, 0.008)), rnd(0, D), rnd(0.08, 0.4)); pops(o, 0, D, 200, 2500, 7000, 0.0006, 0.002, 0.1, 0.8); return rms(o, 0.13); },
  /* 솥이 보글보글 */
  boil: () => { const D = 4, o = buf(D); o.wrap = 1; const n = filt(noise(D), 'lp', 260, 0.8); for (let i = 0; i < o.length; i++) o[i] = n[i] * 0.5 * Math.min(1, i / 2000, (o.length - i) / 2000); for (let i = 0; i < 95; i++) { const big = Math.random() < 0.3; add(o, bubble(big ? rnd(190, 340) : rnd(380, 950), big ? rnd(0.03, 0.06) : rnd(0.012, 0.03)), rnd(0, D), big ? rnd(0.5, 1) : rnd(0.15, 0.55)); } return rms(o, 0.11); },
  /* 장작이 타닥타닥 */
  fire: () => { const D = 5, o = buf(D); o.wrap = 1; const n = filt(noise(D), 'lp', 420, 0.6); let a = 0.5; for (let i = 0; i < o.length; i++) { if (i % 900 === 0) a += (rnd(0.2, 1) - a) * 0.3; o[i] = n[i] * 0.5 * a * Math.min(1, i / 3000, (o.length - i) / 3000); } pops(o, 0, D, 46, 1400, 5200, 0.0008, 0.004, 0.2, 1.8); for (let i = 0; i < 6; i++) { const t = rnd(0, D); add(o, crack(rnd(700, 1300), 2, 0.012), t, 5); add(o, ring(rnd(180, 300), 150, 0.02), t, 0.7); } return rms(o, 0.075); } };
// ------------------------------------------------------------------ 한 번 나는 소리
const wood = (o, t, g, f) => { f = f || 1; for (const [q, d, a] of [[190, 0.05, 1], [420, 0.032, 0.7], [880, 0.02, 0.4], [1550, 0.012, 0.25]]) add(o, ring(q * f * rnd(0.97, 1.03), q * f * 0.97, d), t, a * g); return o; };
const clay = (o, t, g, f) => { f = f || 1; for (const [q, d, a] of [[780, 0.05, 1], [1720, 0.035, 0.6], [2950, 0.02, 0.4], [4300, 0.012, 0.2]]) add(o, ring(q * f * rnd(0.98, 1.02), q * f, d), t, a * g); return o; };
const crisp = (o, t0, d, n, f0, f1, g) => { for (let i = 0; i < n; i++) { const u = Math.pow(Math.random(), 1.4); add(o, crack(rnd(f0, f1), rnd(1.2, 3.5), rnd(0.0012, 0.005)), t0 + u * d, g * rnd(0.5, 1.6) * (1.2 - u) * 3); } return o; };
const wet = (o, t0, d, n, g) => { for (let i = 0; i < n; i++) add(o, ring(rnd(700, 1900), rnd(1200, 2900), rnd(0.003, 0.009), 0.001), t0 + Math.random() * d, g * rnd(0.3, 1)); return o; };
const ONE = {
  /* 도마 위의 칼: 아삭 + 나무 */
  chop: () => { const o = buf(0.3); crisp(o, 0, 0.05, 16, 1800, 6500, 0.6); add(o, burst('hp', 2600, 0.7, 0.002, 0.014), 0, 1.1); wood(o, 0.045, 0.9); return norm(o, 0.75); },
  /* 고기 · 생선을 가를 때: 부드럽고 촉촉하게 */
  slice: () => { const o = buf(0.4); add(o, burst('bp', 900, 0.8, 0.05, 0.05), 0, 1.6); wet(o, 0, 0.14, 7, 0.10); wood(o, 0.15, 0.6, 0.85); return norm(o, 0.6); },
  /* 빵 껍질이 갈라지며 뜯길 때 */
  crust: () => { const o = buf(0.95); crisp(o, 0, 0.75, 85, 1300, 7500, 0.55); add(o, burst('bp', 1500, 0.6, 0.12, 0.22, 0.9), 0, 0.9); return fall(norm(o, 0.75), 0.1); },
  /* 바삭하게 베어 물 때 (입 안이라 낮고 가까워요) */
  crunch: () => { const o = buf(0.42); crisp(o, 0, 0.16, 34, 900, 4200, 0.9); add(o, ring(150, 90, 0.03), 0.01, 0.9); add(o, burst('lp', 900, 0.8, 0.01, 0.05), 0, 0.9); crisp(o, 0.2, 0.09, 9, 900, 3000, 0.4); return norm(o, 0.8); },
  /* 아삭한 열매 · 나물 */
  snap: () => { const o = buf(0.4); add(o, burst('bp', 2300, 1.1, 0.002, 0.022), 0, 3); crisp(o, 0.01, 0.12, 18, 1800, 5200, 0.7); wet(o, 0.06, 0.14, 9, 0.16); add(o, ring(210, 130, 0.025), 0, 0.5); return norm(o, 0.75); },
  /* 육즙이 나오는 고기 한 입 */
  juicy: () => { const o = buf(0.55); add(o, burst('bp', 620, 0.8, 0.03, 0.07), 0, 1.7); crisp(o, 0, 0.08, 9, 1200, 3600, 0.35); wet(o, 0.05, 0.32, 20, 0.2); add(o, burst('bp', 1500, 1.2, 0.05, 0.06), 0.16, 0.7); return norm(o, 0.75); },
  /* 오물오물: 세 번 씹기 */
  munch: () => { const o = buf(1.1); for (let i = 0; i < 3; i++) { const t = 0.02 + i * 0.34 + rnd(-0.02, 0.02); add(o, burst('bp', rnd(480, 720), 0.9, 0.025, 0.045), t, 1.1); wet(o, t, 0.13, 5, 0.09); crisp(o, t, 0.07, 6 - i * 2, 900, 2600, 0.22); } return fall(norm(o, 0.5), 0.08); },
  /* 후루룩 */
  slurp: () => { const D = 0.75, o = buf(D), n = noise(D); let y1 = 0, y2 = 0, ph = 0; for (let i = 0; i < o.length; i++) { const t = i / SR, u = t / D, f = 700 + 1700 * u * u, r = 0.965, c = 2 * r * Math.cos(PI2 * f / SR), y = n[i] * 0.05 + c * y1 - r * r * y2; y2 = y1; y1 = y; ph += PI2 * (24 + 14 * u) / SR; o[i] = y * (0.55 + 0.45 * sin(ph)) * Math.min(1, t / 0.06) * Math.min(1, (D - t) / 0.05); } for (let i = 0; i < 26; i++) { const t = rnd(0.03, D - 0.05); add(o, bubble(rnd(500, 1500), rnd(0.004, 0.012)), t, 0.35); } return norm(o, 0.62); },
  /* 꿀꺽 */
  gulp: () => { const o = buf(0.42); add(o, ring(330, 120, 0.035, 0.006), 0.02, 1.2); add(o, burst('lp', 700, 1.4, 0.01, 0.03), 0.01, 0.7); add(o, ring(240, 420, 0.022, 0.004), 0.15, 0.7); add(o, burst('lp', 420, 1, 0.02, 0.04), 0.16, 0.5); return norm(o, 0.7); },
  /* 물 · 젖을 따를 때: 그릇이 차오를수록 소리가 높아져요 */
  pour: () => { const D = 1.7, o = buf(D); const n = filt(noise(D), 'bp', 1900, 0.5); for (let i = 0; i < o.length; i++) { const t = i / SR; o[i] = n[i] * 0.22 * Math.min(1, t / 0.12) * Math.min(1, (D - t) / 0.35); } for (let i = 0; i < 150; i++) { const t = rnd(0.02, D - 0.2), u = t / D, f = 330 + 620 * u; add(o, bubble(f * rnd(0.75, 1.5), rnd(0.008, 0.026)), t, rnd(0.15, 0.7) * (1 - 0.5 * u)); } return norm(o, 0.62); },
  /* 꿀처럼 걸쭉한 것 */
  drip: () => { const o = buf(1.1); for (let i = 0; i < 5; i++) add(o, ring(rnd(260, 420), rnd(420, 640), 0.03, 0.006), 0.05 + i * 0.19 + rnd(-0.03, 0.03), rnd(0.4, 0.9)); add(o, burst('bp', 700, 1, 0.3, 0.3, 1.1), 0, 0.25); return norm(o, 0.42); },
  /* 뜨거운 데 닿는 첫 순간: 치이이익 */
  sear: () => { const D = 1.7, o = buf(D), n = filt(filt(noise(D), 'hp', 2800, 0.6), 'lp', 8500, 0.6), m = filt(noise(D), 'bp', 1900, 0.6); for (let i = 0; i < o.length; i++) { const t = i / SR; o[i] = (n[i] + m[i] * 0.5) * Math.min(1, t / 0.012) * (0.9 * exp(-t / 0.28) + 0.35 * exp(-t / 0.9)); } for (let i = 0; i < 170; i++) { const t = Math.pow(Math.random(), 1.6) * (D - 0.1); add(o, crack(rnd(2200, 8000), rnd(1.5, 5), rnd(0.0007, 0.003)), t, 2.4 * rnd(0.3, 1.4) * (1 - t / D)); } return fall(norm(o, 0.8), 0.3); },
  /* 맷돌 · 절구 */
  grind: () => { const D = 0.85, o = buf(D), n = filt(noise(D), 'bp', 620, 0.6), m = filt(noise(D), 'bp', 2100, 0.8); let a = 0.5; for (let i = 0; i < o.length; i++) { if (i % 90 === 0) a = rnd(0.2, 1); const t = i / SR, e = sin(Math.PI * t / D); o[i] = (n[i] * 1.1 + m[i] * 0.45 * a) * e; } crisp(o, 0.05, 0.6, 40, 1200, 4200, 0.18); return norm(o, 0.55); },
  pound: () => { const o = buf(0.4); add(o, ring(150, 85, 0.05), 0, 1.2); clay(o, 0, 0.28, 0.6); crisp(o, 0.004, 0.09, 22, 1300, 5000, 0.4); return norm(o, 0.72); },
  /* 반죽을 치댈 때 */
  dough: () => { const o = buf(0.45); add(o, ring(125, 70, 0.045), 0, 1.3); add(o, burst('bp', 850, 0.8, 0.003, 0.03), 0, 1.6); add(o, burst('bp', 420, 0.8, 0.05, 0.08), 0.05, 0.6); return norm(o, 0.68); },
  slap: () => { const o = buf(0.35); add(o, burst('bp', 1250, 0.7, 0.001, 0.022), 0, 2.4); add(o, ring(180, 95, 0.04), 0, 1); add(o, burst('hp', 3000, 0.7, 0.02, 0.09), 0.03, 0.35); return norm(o, 0.75); },
  /* 새알 */
  egg: () => { const o = buf(0.7); clay(o, 0, 0.35, 1.5); crisp(o, 0.02, 0.18, 14, 2600, 7000, 0.6); add(o, bubble(300, 0.045), 0.4, 0.9); wet(o, 0.36, 0.12, 6, 0.12); return norm(o, 0.62); },
  /* 휘젓기 · 버무리기 */
  whisk: () => { const o = buf(0.9); for (let i = 0; i < 5; i++) { const t = i * 0.17; add(o, burst('bp', rnd(900, 1300), 1, 0.02, 0.03), t, 0.8); clay(o, t + 0.01, 0.10, rnd(0.95, 1.05)); wet(o, t, 0.1, 4, 0.1); } return norm(o, 0.5); },
  toss: () => { const o = buf(0.8); add(o, burst('bp', 3200, 0.6, 0.12, 0.18, 0.8), 0, 1); crisp(o, 0.02, 0.6, 30, 2200, 6500, 0.24); wet(o, 0.1, 0.5, 9, 0.07); return fall(norm(o, 0.45), 0.1); },
  /* 즙을 짤 때 */
  squeeze: () => { const o = buf(0.9); add(o, burst('bp', 760, 1.2, 0.25, 0.16, 0.9), 0, 1.2); wet(o, 0.05, 0.6, 30, 0.2); for (let i = 0; i < 12; i++) add(o, bubble(rnd(500, 1100), rnd(0.008, 0.02)), rnd(0.25, 0.8), 0.45); return norm(o, 0.55); },
  /* 꼬치에 꿰기 · 속 채우기 */
  squish: () => { const o = buf(0.35); add(o, burst('bp', 560, 1.4, 0.05, 0.05), 0, 1.4); wet(o, 0.02, 0.16, 8, 0.16); return norm(o, 0.45); },
  /* 나물 · 잎을 뜯거나 쌀 때 */
  leaf: () => { const o = buf(0.7); add(o, burst('hp', 3400, 0.6, 0.08, 0.14, 0.7), 0, 0.5); crisp(o, 0, 0.5, 34, 2400, 8000, 0.3); return fall(norm(o, 0.4), 0.1); },
  /* 낟알 · 견과 */
  seeds: () => { const o = buf(0.8); for (let i = 0; i < 70; i++) add(o, ring(rnd(1500, 4200), rnd(1400, 4000), rnd(0.002, 0.006)), Math.pow(Math.random(), 1.3) * 0.7, rnd(0.1, 0.5)); return norm(o, 0.42); },
  nut: () => { const o = buf(0.4); add(o, crack(1500, 1.4, 0.01), 0, 6); wood(o, 0.002, 0.6, 1.9); crisp(o, 0.02, 0.1, 9, 2000, 6000, 0.5); return norm(o, 0.7); },
  /* 옹기 뚜껑 · 그릇 */
  lid: () => { const o = buf(0.6); clay(o, 0, 0.7, 0.62); clay(o, 0.06, 0.25, 0.64); add(o, burst('bp', 900, 0.7, 0.01, 0.03), 0, 0.5); return norm(o, 0.5); },
  bowl: () => { const o = buf(0.5); clay(o, 0, 0.6, 0.85); wood(o, 0.004, 0.45); return norm(o, 0.42); },
  /* 구운 진흙 껍질을 깨뜨릴 때 */
  shell: () => { const o = buf(0.95); wood(o, 0, 0.8, 0.8); add(o, crack(1100, 1, 0.018), 0, 6); for (let i = 0; i < 11; i++) clay(o, 0.03 + Math.pow(Math.random(), 1.5) * 0.6, rnd(0.08, 0.35), rnd(0.8, 1.7)); crisp(o, 0.02, 0.4, 26, 900, 4200, 0.4); return norm(o, 0.78); },
  /* 김이 새어 나올 때 */
  steam: () => { const D = 1.5, o = buf(D), n = filt(filt(noise(D), 'hp', 2600, 0.6), 'lp', 9000, 0.6); for (let i = 0; i < o.length; i++) { const t = i / SR; o[i] = n[i] * Math.min(1, t / 0.05) * exp(-t / 0.42); } return norm(o, 0.5); },
  /* 재 · 흙을 덮을 때 */
  earth: () => { const o = buf(0.9); add(o, burst('bp', 1100, 0.5, 0.1, 0.2, 0.9), 0, 1); crisp(o, 0, 0.6, 40, 700, 3200, 0.22); add(o, ring(95, 60, 0.05), 0.02, 0.7); return norm(o, 0.5); },
  /* 후우 */
  blow: () => { const D = 1.15, o = buf(D), n = filt(filt(noise(D), 'bp', 900, 0.5), 'lp', 3200, 0.7); for (let i = 0; i < o.length; i++) { const t = i / SR; o[i] = n[i] * Math.pow(sin(Math.PI * Math.min(1, t / D)), 0.8) * (0.9 + 0.1 * sin(t * 40)); } return norm(o, 0.34); },
  /* 냄새를 들이마실 때 */
  sniff: () => { const D = 0.95, o = buf(D), n = filt(noise(D), 'bp', 1800, 0.6); for (let i = 0; i < o.length; i++) { const u = i / o.length; o[i] = n[i] * u * u * (u > 0.94 ? (1 - u) / 0.06 : 1); } return norm(o, 0.2); } };
const NVAR = { chop: 4, slice: 2, crunch: 3, munch: 3, slurp: 2, juicy: 2, snap: 2, pound: 3, dough: 3, nut: 2, grind: 2, squish: 2 }, BUF = {};
T.names = () => Object.keys(ONE); T.raw = (k, sr) => { const s = SR; SR = sr || 44100; try { return (ONE[k] || LOOP[k])(); } finally { SR = s; } };
const get = (c, k) => { const V = BUF[k] || (BUF[k] = []), i = Math.floor(Math.random() * (NVAR[k] || 1)); if (V[i]) return V[i]; SR = c.sampleRate; const o = (ONE[k] || LOOP[k])(), b = c.createBuffer(1, o.length, SR); b.copyToChannel(o, 0); return V[i] = b; };
const X = Au.ext = Au.ext || {};
for (const k of Object.keys(ONE)) X['t_' + k] = (g, t, p) => { const c = g.context, n = c.createBufferSource(); n.buffer = get(c, k); n.playbackRate.value = (p || 1) * rnd(0.96, 1.04); n.connect(g); n.start(t); };
// ------------------------------------------------------------------ 이어지는 소리 켜고 끄기: T.loop({ sizz: 0.8, fire: 0.4 })
const ON = {}; T.loop = w => { const s = Au.core && Au.core(); if (!s) return; w = w || {}; const c = s.ctx, now = c.currentTime;
  for (const k of Object.keys(LOOP)) { const v = Math.max(0, w[k] || 0), q = ON[k]; if (!v && !q) continue; if (!q) { const n = c.createBufferSource(); const rl = { sizz: 'fry', fry: 'fry', fire: 'fire' }[k], rb = rl && G.RealSfx && G.RealSfx.loop(rl); n.buffer = rb || get(c, k); n.loop = true; const g = c.createGain(); g.gain.value = 0; n.connect(g); g.connect(s.bus); n.start(0, Math.random() * 2); ON[k] = { n, g, v: 0, off: 0 }; }
    const e = ON[k]; if (v) { e.off = 0; if (Math.abs(e.v - v) > 0.02) { e.v = v; e.g.gain.setTargetAtTime(v, now, 0.09); } } else if (!e.off) { e.off = now; e.v = 0; e.g.gain.setTargetAtTime(0, now, 0.14); setTimeout(() => { if (ON[k] !== e || !e.off) return; try { e.n.stop(); } catch (r) { } e.g.disconnect(); delete ON[k]; }, 1300); } } };
T.on = () => Object.keys(ON).filter(k => ON[k].v > 0);
/* 첫 소리가 늦지 않게, 요리를 고르는 동안 조금씩 미리 셈해 둬요 */
T.warm = () => { const s = Au.core && Au.core(); if (!s) return; if (G.RealSfx) { G.RealSfx.loop('fry'); G.RealSfx.loop('fire'); } if (T.warmed) return; T.warmed = 1; const L = ['sizz', 'boil', 'fire', 'chop', 'sear', 'pour', 'crust', 'crunch', 'munch', 'slurp', 'gulp', 'juicy', 'steam', 'dough', 'pound', 'grind']; const go = () => { const k = L.shift(); if (!k) return; get(s.ctx, k); setTimeout(go, 60); }; setTimeout(go, 200); };
})(window.G);
