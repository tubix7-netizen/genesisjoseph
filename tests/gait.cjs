// node tests/gait.cjs — exercise the shipped skeleton and animation stack without WebGL.
'use strict';
const assert = require('node:assert/strict');
global.window = global;
global.location = { search: '' };
Math.random = () => 0.56; // consistent initial resting pose
for (const file of ['core', 'models', 'motion', 'human','mocap','recorded','muscle']) require('../js/' + file + '.js');
const { HBI: B } = G;

function walker(fps, long, slope = 0) {
  const rig = new G.Rig(G.HB), root = G.m4(), dt = 1 / fps;
  const st = { idle: 1, hero: true, long, face: 0, phase: 0, gnd: (_, z) => slope * z };
  rig.body = G.Motion.bodyOf({});
  let t = 0;
  return (speed, face = 0) => {
    st.phase += G.stepRate(speed) * dt;
    st.speed = speed;
    st.face = face;
    st.sprint = speed > 5.8;
    G.animHuman(rig, st, t += dt);
    root[14] += speed * dt;
    rig.update(root);
    assert(rig.bones.every(Number.isFinite));
    const u = (st.phase + rig.lm.ext) / (2 * Math.PI) - 0.25;
    return [B.footL, B.footR].map((bone, i) => {
      const m = rig.world[bone];
      const y = m[13] - 0.072 * m[5], z = m[14] - 0.072 * m[6];
      const clearance = q => y + q * m[9] - slope * (z + q * m[10] - root[14]);
      const phase = (u + 0.5 * i) % 1;
      return { height: Math.min(clearance(-0.052), clearance(0.174)), ball: z + 0.155 * m[10],
        planted: phase >= 0.15 * rig.lm.duty && phase < rig.lm.duty };
    });
  };
}

for (const fps of [30, 60]) for (const long of [false, true]) {
  for (const speed of [1.3, 3, 4.3, 7.2]) {
    const step = walker(fps, long);
    let prev, sum = 0, samples = 0;
    for (let f = 0; f < fps * 4; f++) {
      const feet = step(speed);
      if (f > fps) feet.forEach((foot, i) => {
        if (!foot.planted || !prev[i].planted) return;
        assert(Math.abs(foot.height) < 0.035, 'planted sole too high or too low');
        sum += Math.abs(foot.ball - prev[i].ball) * fps;
        samples++;
      });
      prev = feet;
    }
    assert(samples > 20);
    assert(sum / samples < 0.1 * speed, 'stance slip at ' + speed + ' m/s');
  }

  for (const feel of ['calm', 'snappy', 'heavy']) for (const slope of [-0.22, 0, 0.22]) {
    G.Game = { SET: { feel } };
    const { acc, dec } = G.Motion.feel();
    const step = walker(fps, long, slope);
    for (let f = 0; f < fps * 5; f++) {
      const t = f / fps, speed = t < 1 ? 0
        : t < 3 ? 7.2 * (1 - Math.exp(-acc / 3 * (t - 1)))
        : 7.2 * Math.exp(-dec / 3 * (t - 3));
      const feet = step(speed, Math.min(1, t * 3));
      if (t >= 3 && !slope) for (const foot of feet) assert(foot.height > -0.03, 'heel buried while stopping');
      if (t > 4.8) for (const foot of feet) assert(Math.abs(foot.height) < 0.055, 'foot did not settle');
    }
  }
}
// Vertical head travel (m) and shoulder/arm rotation (rad) during free travel.
// Hold each speed long enough to sample a full cycle after the first step.
const span = xs => Math.max(...xs) - Math.min(...xs);
for (const fps of [30, 60]) for (const speed of [1.3, 2.4, 3.7, 4.3, 7.2]) {
  const rig = new G.Rig(G.HB), root = G.m4(), y = [], arm = [], chest = [];
  rig.body = G.Motion.bodyOf({});
  for (let i = 1; i <= 3 * fps; i++) {
    const t = i / fps;
    G.animHuman(rig, { speed, hero: true, face: 0, idle: 1, phase: G.stepRate(speed) * t, sprint: speed > 5.8 }, t);
    rig.update(root);
    if (t > 1) {
      y.push(rig.world[B.head][13]);
      arm.push(rig.rot[B.uArmR * 3]);
      chest.push(rig.rot[B.chest * 3 + 1]);
    }
  }
  assert(span(y) < (speed > 5.8 ? 0.06 : 0.036), 'excessive vertical bounce');
  assert(span(arm) > 0.15 && span(arm) < (speed > 5.8 ? 1.4 : 0.95), 'arm swing out of range');
  assert(span(chest) < (speed > 5.8 ? 0.82 : 0.65), 'excessive shoulder rotation');
}
console.log('Gait OK at 30 and 60 fps');
