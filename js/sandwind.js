/* 약속의 길 — v72 모래 바람 (sandwind.js)
   너른 모래땅에서는 사오십 초에서 백 초에 한 번, 낮은 먼지 자락이 바람 부는 쪽에서 굴러 와 몇 초 동안 머리 위를 지나가고, 다시 맑아져요.
   옷자락·풀·천막·야자는 바람을 함께 맞고(G.Weather.gust), 모래 언덕 마루에서는 엷은 모래가 늘 조금씩 날려요.
   해가 없고 걸음도 느려지지 않아요. 풀밭에는 없고, 마을 길에는 기운만, 이야기 장면과 대화와 비 오는 동안에는 오지 않아요.
   Every sheet fades before the lens and is clear at its own foot, so none cuts the ground with an edge. Fixed pools, nothing allocated while it runs.
   끄기: G.GFX.gust2 = 0 */
'use strict';
(function (G) {
const Game = G.Game, R = G.R; if (!Game || !R) return;
const { sin, abs, min, max, hypot, floor, round } = Math, WX = 0.9052, WZ = 0.4250, V = 6.5, FROM = -52, TO = 62;
const sm = (a, b, x) => { const t = max(0, min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); }, fr = x => x - floor(x), h1 = (i, k) => fr(sin(i * 127.1 + k * 311.7) * 43758.5453);
const SW = G.SandWind = { k: 0, on: false, s: FROM, x: 0, z: 0, wait: 24, hold: 1, open: 0, n: 0, no: 0, go() { start(); } };
const pool = [], grip = [], keep = { sun: [0, 0, 0], fog: [0, 0, 0] }; let used = 0, bank = null, veil = null, last = 0, seenAt = [1e9, 1e9], W0 = null, look = 0;
const item = mesh => { const o = pool[used] || (pool[used] = { m: new Float32Array(16), color: [1, 1, 1, 1], alpha: true }); used++; o.mesh = mesh; return o; };
function grid(nx, ny, f) { const g = new G.GB(43), put = (i, j) => { const q = f(i / nx, j / ny); g.d.push(q[0], q[1], q[2], 0, 1, 0, 1, 1, 1, q[3], 0); }; for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { put(i, j); put(i + 1, j); put(i + 1, j + 1); put(i, j); put(i + 1, j + 1); put(i, j + 1); } return R.mesh(g); }
function shapes() {
  bank = grid(16, 8, (u, v) => { const d = 2 * u - 1, top = 0.72 + 0.16 * sin(u * 7.1 + 1) + 0.12 * sin(u * 13.7); return [d, v * top, 0, (1 - d * d) ** 2 * sm(0, 0.30, v) * (1 - v) ** 1.35 * 1.7]; }); // a billow: clear at its foot and at its sides
  veil = grid(5, 16, (u, v) => { const d = 2 * u - 1; return [d * (0.45 + 0.55 * v) + 0.18 * sin(v * 5), v * v * 0.5, v, (1 - d * d) ** 2 * sm(0, 0.14, v) * (1 - v) ** 1.4]; }); } // sand that blows off a crest: dense at the lip, spread and thin behind it
function start() { const P = Game.P; if (!P) return; SW.on = true; SW.s = FROM; SW.x = P.x; SW.z = P.z; SW.no++; }
/* how open the sand is round him: 0 in green land, a breath in towns, 1 in the empty desert (looked up twice a second) */
function open(W, P) { let sand = 0, trod = 0; const N = W.N, t = W.trodA; for (let i = 0; i < 12; i++) { const a = i * 2.399, r = 3 + i * 1.5, x = P.x + Math.cos(a) * r, z = P.z + sin(a) * r; if (abs(x) > W.half - 2 || abs(z) > W.half - 2) { sand++; continue; } if (W.surfAt(x, z) !== 'grass' && !(W.water && W.heightAt(x, z) < W.water.level + 0.1)) sand++; if (t) trod += t[round((z + W.half) / W.cell) * N + round((x + W.half) / W.cell)] / 15; }
  return sm(0.45, 0.9, sand / 12) * (1 - 0.72 * sm(0.35, 0.8, trod / 12)); }
/* lips of dunes near the lens: where the ground falls away to leeward and did not fall before */
function crests(W, cx, cz) { if (W === W0 && hypot(cx - seenAt[0], cz - seenAt[1]) < 7) return; W0 = W; seenAt[0] = cx; seenAt[1] = cz; let n = 0; const C = 6, gx = round(cx / C), gz = round(cz / C);
  for (let i = -8; i <= 8; i++) for (let j = -8; j <= 8; j++) { const s = (gx + i) * 31 + (gz + j) * 17; let x = (gx + i + h1(s, 1) - 0.5) * C, z = (gz + j + h1(s, 2) - 0.5) * C; if (abs(x) > W.half - 12 || abs(z) > W.half - 12) continue;
    let b = -1e9, bk = 0; for (let k = -2; k <= 2; k++) { const h = W.heightAt(x + WX * k * 1.5, z + WZ * k * 1.5); if (h > b) { b = h; bk = k; } } x += WX * bk * 1.5; z += WZ * bk * 1.5;
    const lee = b - W.heightAt(x + WX * 5, z + WZ * 5), up = b - W.heightAt(x - WX * 5, z - WZ * 5); if (lee < 0.75 || up < 0.25 || W.surfAt(x, z) !== 'sand') continue; const o = grip[n] || (grip[n] = [0, 0, 0, 0, 0]); n++; o[0] = x; o[1] = b; o[2] = z; o[3] = s; o[4] = min(1, lee / 1.6); if (n >= 60) { grip.length = n; return; } }
  grip.length = n; }
function step(W, P, dt, film, rain) { const g = G.GFX.gust2, quiet = film || rain > 0.06 || P.indoor; SW.hold += ((quiet ? 0 : 1) - SW.hold) * min(1, dt * 1.6);
  if ((look -= dt) <= 0) { look = 0.5; SW.aim = open(W, P); } SW.open += ((SW.aim || 0) - SW.open) * min(1, dt * 1.2);
  if (!SW.on) { if (!quiet && SW.open > 0.15 && (SW.wait -= dt) <= 0) start(); }
  else { SW.s += V * dt; const C = Au(); if (SW.s > -26 && !SW.rang && C) { SW.rang = 1; if (G.RealSfx && G.RealSfx.gust && SW.hold * SW.open > 0.3) G.RealSfx.gust(C.bus, C.ctx.currentTime, 0.17 * SW.open * g); } // a faint hiss: a seventh of the gust that films use
    if (SW.s > TO || quiet && SW.hold < 0.02) { SW.on = false; SW.rang = 0; SW.wait = 40 + 60 * Math.random(); } }
  const d = SW.on ? SW.s - ((P.x - SW.x) * WX + (P.z - SW.z) * WZ) : 99; SW.k = sm(-22, -5, d) * sm(21, 7, d) * SW.hold * SW.open * g; if (G.Weather) G.Weather.gust = 1.15 * SW.k; }
const Au = () => G.Audio && G.Audio.core && G.Audio.core();
function put(sc, W, low) { const c = sc.cam, E = sc.env, su = E.sunCol, ms = max(su[0], su[1], su[2], 0.01), br = 1 - 0.72 * (E.night || 0), fx = sc.target[0] - c[0], fz = sc.target[2] - c[2], fl = hypot(fx, fz) || 1, face = max(0, (fx * E.sunDir[0] + fz * E.sunDir[2]) / fl), g = G.GFX.gust2; SW.n = 0;
  const cr = br * (0.60 * su[0] / ms + 0.33 + 0.07 * face), cg = br * (0.53 * su[1] / ms + 0.31 + 0.05 * face), cb = br * (0.44 * su[2] / ms + 0.27);
  if (SW.on && SW.hold * SW.open > 0.02) { const N = low ? 9 : 20, life = sm(FROM, FROM + 14, SW.s) * sm(TO, TO - 22, SW.s) * SW.hold * SW.open * g;
    for (let i = 0; i < N; i++) { const side = ((i + 0.5) / N * 2 - 1) * 17 + 2 * (h1(i, 3) - 0.5), back = -15 * h1(i, 4) - 0.02 * side * side, roll = SW.s * (0.9 + 0.2 * h1(i, 5)) + 0.0 , a = roll + back, x = SW.x + WX * a - WZ * side, z = SW.z + WZ * a + WX * side; if (abs(x) > W.half - 3 || abs(z) > W.half - 3) continue;
      const ax = c[0] - x, az = c[2] - z, ds = hypot(ax, az) || 1; if (-(ax * fx + az * fz) / fl < -2) continue; const sand = W.surfAt(x, z) === 'grass' ? 0.25 : 1, al = life * sand * sm(3.2, 11, ds) * (0.58 + 0.16 * sin(sc.time * 0.9 + i * 2.1)) * (low ? 1.3 : 1) * sm(17.5, 11, abs(side)); if (al < 0.012) continue;
      const w = 4.6 + 3.4 * h1(i, 6), h = (2.9 + 2.1 * h1(i, 7)) * (1 + 0.14 * sin(sc.time * 1.3 + i * 1.7)) * (0.55 + 0.45 * life), px = az / ds, pz = -ax / ds, hl = W.heightAt(x - px * w * 0.7, z - pz * w * 0.7), hr = W.heightAt(x + px * w * 0.7, z + pz * w * 0.7), o = item(bank), m = o.m, f = i & 1 ? 1 : -1;
      m.fill(0); m[0] = px * w * f; m[1] = (hr - hl) / 1.4 * f; m[2] = pz * w * f; m[4] = WX * h * 0.35; m[5] = h; m[6] = WZ * h * 0.35; m[8] = ax / ds; m[10] = az / ds; m[12] = x; m[13] = min(W.heightAt(x, z), (hl + hr) / 2) - 0.12; m[14] = z; m[15] = 1;
      o.color[0] = cr; o.color[1] = cg; o.color[2] = cb; o.color[3] = al; sc.flats.push(o); SW.n++; } }
  /* the crests smoke a little, more when it blows */
  const wd = (G.Weather && G.Weather.cur ? G.Weather.cur.wind : 0.8) + 1.15 * SW.k, kv = g * SW.hold * (0.30 + 0.45 * sm(0.8, 2.2, wd)) * (1 - 0.6 * (E.night || 0)) * (0.65 + 0.7 * face); let n = 0; crests(W, c[0], c[2]);
  for (const q of grip) { if (n >= (low ? 5 : 12)) break; const ax = c[0] - q[0], az = c[2] - q[2], ds = hypot(ax, az); if (-(ax * fx + az * fz) / fl < 1 || ds > 48) continue; const puff = 0.5 + 0.5 * sin(sc.time * 0.55 + q[3] * 1.9), al = kv * q[4] * puff * puff * sm(4, 10, ds) * sm(48, 34, ds); if (al < 0.015) continue; n++;
    const o = item(veil), m = o.m, ln = 3.4 + 2.2 * h1(q[3], 6) + wd, w = 1.3 + 1.3 * h1(q[3], 5); m.fill(0); m[0] = -WZ * w; m[2] = WX * w; m[5] = 0.55; m[8] = WX * ln; m[9] = 0.10 * ln; m[10] = WZ * ln; m[12] = q[0] - WX * 0.5; m[13] = q[1] + 0.10; m[14] = q[2] - WZ * 0.5; m[15] = 1; o.color[0] = min(1, cr * 1.05); o.color[1] = min(1, cg * 1.06); o.color[2] = min(1, cb * 1.08); o.color[3] = al; sc.flats.push(o); SW.n++; }
  /* grains that race along the ground inside the gust */
  if (SW.k > 0.04 && sc.pts && R.ptsBuf) { const d = R.ptsBuf.data, cap = R.ptsBuf.max, N = low ? 22 : 70, B = 7, mx = c[0] + fx / fl * 7, mz = c[2] + fz / fl * 7; let p = sc.pts.n; const wr = (v, a) => a - B + fr((v - a + B) / (2 * B)) * 2 * B;
    for (let i = 0; i < N && p < cap; i++) { const t = sc.time * (7 + 4 * h1(i, 13)), sd = h1(i, 12) * 60 + 0.25 * sin(sc.time * 3 + i), x = wr(h1(i, 11) * 60 + WX * t - WZ * sd, mx), z = wr(WZ * t + WX * sd, mz), e = sm(B, B * 0.6, max(abs(x - mx), abs(z - mz))) * sm(1.4, 3, hypot(x - c[0], z - c[2])); if (e < 0.05) continue; const o = p++ * 8; d[o] = x; d[o + 1] = W.heightAt(x, z) + 0.05 + 0.9 * h1(i, 14) ** 2; d[o + 2] = z; d[o + 3] = br; d[o + 4] = 0.90 * br; d[o + 5] = 0.66 * br; d[o + 6] = 0.55 * SW.k * e; d[o + 7] = 0.022 + 0.02 * h1(i, 15); }
    sc.pts.n = p; } }
const r0 = R.render; R.render = function (sc) { let f = -1, n = -1, E = null, den = 0;
  try { const g = G.GFX, W = Game.W && Game.W(), P = Game.P; if (sc === Game.scene && W && sc.env) { const t = sc.time || 0, dt = max(0, min(2, t - last)); last = t; sc.gust = 0; if (G.Weather) G.Weather.gust = 0;
      if (g && g.on && g.gust2 > 0 && P && W.surfAt && sc.flats && R.skyOn && !(G.DW && G.DW.on && G.DW.on()) && abs(sc.cam[0]) < W.half - 4 && abs(sc.cam[2]) < W.half - 4) { const film = Game.cineOn || Game.mode !== 'play' || Game.dlgW > 0.3;
        step(W, P, dt, film, (G.Weather && G.Weather.cur.rain) || 0); if (!sc.indoor && !P.indoor) { if (!bank) shapes(); used = 0; f = sc.flats.length; if (sc.pts) n = sc.pts.n; put(sc, W, !!Game.COARSE || Game.SET.quality === 'low' || Game.SET.quality === 'mid');
          const k = sc.gust = SW.k; if (k > 0.01) { E = sc.env; den = E.fogDen; const s = E.sunCol, q = E.fogCol, b = 1 - 0.75 * (E.night || 0); for (let i = 0; i < 3; i++) { keep.sun[i] = s[i]; keep.fog[i] = q[i]; } /* inside it the light is a little warmer and dimmer, the air thicker */
            s[0] *= 1 - 0.14 * k; s[1] *= 1 - 0.20 * k; s[2] *= 1 - 0.30 * k; q[0] += (0.90 * b - q[0]) * 0.55 * k; q[1] += (0.74 * b - q[1]) * 0.55 * k; q[2] += (0.53 * b - q[2]) * 0.55 * k; E.fogDen = den * (1 + 5 * k); } } }
      else { SW.k = 0; SW.on = false; } } } catch (e) { if (!SW.err) { SW.err = 1; console.error('sandwind', e); } }
  const r = r0.apply(this, arguments); if (f >= 0) sc.flats.length = f; if (n >= 0) sc.pts.n = n; if (E) { E.fogDen = den; for (let i = 0; i < 3; i++) { E.sunCol[i] = keep.sun[i]; E.fogCol[i] = keep.fog[i]; } } return r; };
})(window.G);
