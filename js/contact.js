/* 약속의 길 — contact shade (v30). The sun's shadow alone leaves a bright gap under a sandal, so people looked as if they hovered.
   Wherever a part of the body comes close to the ground — a planted foot, a kneeling knee, the back and head of a sleeper — a soft
   dark patch lies under it, darker the closer it is. Nothing is posed by hand: the patches come from the bones themselves. */
'use strict';
(function (G) {
const { R, GB, HBI: B, m4trs } = G, PI = Math.PI;
const C = G.Contact = { on: !/[?&]contact=0\b/.test(location.search), n: 0 };
let disc = null; const pool = [];
function mesh() { const g = new GB(3), N = 20, P = [[0, 1], [0.35, 0.86], [0.68, 0.4], [1, 0]];
  for (let i = 0; i < N; i++) { const a = i / N * 2 * PI, b = (i + 1) / N * 2 * PI, v = (t, k) => g.d.push(Math.cos(t) * P[k][0], 0, Math.sin(t) * P[k][0], 0, 1, 0, 1, 1, 1, P[k][1], 0);
    for (let k = 0; k < 3; k++) { v(a, k); v(b, k + 1); v(a, k + 1); if (k) { v(a, k); v(b, k); v(b, k + 1); } } }
  return R.mesh(g); }
// bone, width, length, reach (fades out this high above the ground), strength, ahead (the foot's middle lies in front of the ankle), rest (height of the bone itself when it touches)
const PART = [[B.footL, 0.135, 0.225, 0.22, 0.95, 0.05, 0.072], [B.footR, 0.135, 0.225, 0.22, 0.95, 0.05, 0.072], [B.pelvis, 0.42, 0.44, 2.0, 0.66, 0, 0.13], [B.chest, 0.36, 0.46, 0.55, 0.6, 0, 0.13], [B.head, 0.21, 0.24, 0.4, 0.62, 0, 0.13, 0.15],
  [B.shinL, 0.13, 0.17, 0.24, 0.34, 0, 0.07], [B.shinR, 0.13, 0.17, 0.24, 0.34, 0, 0.07], [B.handL, 0.09, 0.11, 0.16, 0.3, 0, 0.05], [B.handR, 0.09, 0.11, 0.16, 0.3, 0, 0.05]];
function body(out, rig, x, y, z, face, sc, air, far, night) { if (night < 0.03) return;
  const W = G.Game.W(), g0 = W.heightAt(x, z), floor = !air && Math.abs(y - g0) > 0.1; // on a floor, a deck or a roof the ground is flat at the feet
  for (let i = 0; i < (far ? 3 : PART.length); i++) { const p = PART[i], m = rig.world[p[0]]; if (!m) continue;
    const up = p[7] || 0; let bx = m[12] + m[4] * up, bz = m[14] + m[6] * up; const by = m[13] + m[5] * up; bx += Math.sin(face) * p[5] * sc; bz += Math.cos(face) * p[5] * sc;
    const gy = floor ? y : W.heightAt(bx, bz), h = Math.max(0, (by - gy) / sc - p[6]), k = 1 - h / p[3]; if (k <= 0.02) continue;
    const s = pool[C.n] || (pool[C.n] = { mesh: disc, m: new Float32Array(16), color: [0.13, 0.08, 0.16, 0], alpha: true }); C.n++;
    const gx = floor ? 0 : W.heightAt(bx + 0.2, bz) - W.heightAt(bx - 0.2, bz), gz = floor ? 0 : W.heightAt(bx, bz + 0.2) - W.heightAt(bx, bz - 0.2), w = sc * (1.25 - 0.25 * k);
    m4trs(s.m, bx, gy + 0.016, bz, face, 0, 0, p[1] * w, 1, p[2] * w); // laid on the slope: the disc's own axes are sheared by the ground's rise
    s.m[1] = (s.m[0] * gx + s.m[2] * gz) / 0.4; s.m[9] = (s.m[8] * gx + s.m[10] * gz) / 0.4;
    s.pull = i > 1 && i < 5 ? 2600 : 0; /* v72 the wide discs: where the ground folds it cut them off along a straight line */ s.color[3] = p[4] * k * k * night; out.push(s); }
}
C.flats = function (out) { const Game = G.Game; C.n = 0; if (!C.on || Game.SET.quality === 'low') return; const P = Game.P, S = Game.S(), ENT = Game.ENT, cam = Game.CAM; if (!P.rig || !P.rig.world) return; if (!disc) disc = mesh();
  const nt = Game.scene.env ? 1 - 0.45 * (Game.scene.env.night || 0) : 1, lim = Game.COARSE ? 6 : 14;
  if (!P.swim && !P.ride && Game.mode === 'play') body(out, P.rig, P.x, P.y, P.z, P.face, 1, !P.grounded, false, nt);
  let c = 0; for (const id in ENT.npcs) { const n = ENT.npcs[id]; if (c >= lim) break; if (!n.vis || !n.near || n.d.animal || !n.rig || !n.rig.world || n.d.emis) continue; const d = Math.hypot(n.x - cam.x, n.z - cam.z); if (d > 22) continue; c++; body(out, n.rig, n.x, n.y, n.z, n.face, n.scale || (n.d && n.d.scale) || 1, false, d > 11, nt * (1 - ((n.sk && n.sk.sight) || 0)) /* whoever is thinned out because he stands before the lens takes his shade with him */); } };
})(window.G);
