// node tests/posture.cjs — drive the real skeleton through actions and interruptions.
'use strict';
const assert = require('node:assert/strict');
global.window = global;
global.location = { search: '' };
Math.random = () => 0.56;
for (const name of ['core', 'models', 'motion', 'human','mocap','recorded','muscle']) require('../js/' + name + '.js');
const { HBI: B } = G;
G.UI = {};
G.EP = { joseph: {} };
G.Game = { P: {}, SET: {}, ENT: { npcs: {} }, EP: () => G.EP.joseph, W: () => ({ heightAt: () => 12 }) };
require('../js/gaze.js');
require('../js/stride.js');

function actor(fps, hero = true) {
  const rig = new G.Rig(G.HB), root = G.m4();
  rig.body = G.Motion.bodyOf({});
  let t = 0, phase = 0;
  return (state = {}) => {
    phase += G.stepRate(state.speed || 0) / fps;
    G.animHuman(rig, { hero, idle: 1, face: 0, gnd: () => 0, phase, ...state }, t += 1 / fps);
    rig.update(root);
    assert(rig.bones.every(Number.isFinite));
    return rig;
  };
}

for (const fps of [30, 60]) {
  for (const act of ['sitg', 'kneelRest', 'pray', 'warmHands', 'prostrate', 'sit', 'stoolWarm', 'pick', 'gather', 'pet', 'bow', 'wave']) {
    const step = actor(fps, act !== 'sit');
    const duration = act === 'prostrate' ? 3.4 : 2;
    let high = 0, travel = 0;
    for (let i = -fps; i < (duration + 1) * fps; i++) {
      const p = i / (fps * duration);
      const rig = step(p < 0 || p >= 1 ? {} : act === 'sit' ? { sit: true } : { act, actT: p });
      const hand = rig.world[B.handR][13];
      high = Math.max(high, hand);
      if (act === 'wave' && (p < 0.01 || p > 0.99)) assert(hand < 1.05, 'hand jumps at greeting boundary');
      for (const joint of [B.footL, B.footR]) {
        const m = rig.world[joint];
        // Sole of sandal in local space. When laid back, the toes point away from the floor.
        const y = m[13] - 0.072 * Math.max(0, m[5]) + Math.min(-0.052 * m[9], 0.174 * m[9]);
        assert(y > -0.045, act + ' buried a foot at ' + p + ': ' + y);
        travel = Math.max(travel, Math.abs(m[14]));
      }
      if (p > 1.44) assert(rig.off[1] > -0.05, act + ' failed to stand');
    }
    if (act === 'wave') assert(high > 1.5, 'greeting never raised hand');
    if (act === 'bow') assert(travel < 0.065, 'feet slid during a bow');
  }
  const step = actor(fps);
  for (let i = 0; i < fps; i++) step();
  for (let i = 0; i < 1.5 * fps; i++) step({ act: 'sitg' });
  for (let i = 0; i < 0.45 * fps; i++) step({ speed: 2 });
  assert(step({ speed: 2 }).off[1] > -0.1, 'walking on knees after rest');
  for (let i = 0; i < fps / 2; i++) step({ act: 'kneelRest' });
  assert.equal(step({ act: 'swingStaff', actT: 0.1 }).pt.u, 1, 'old posture overrode combat');
  step().cut = 1;
  G.Game.cineOn = true;
  assert.equal(step({ act: 'sitg' }).off[1], -0.74, 'scripted cut eased through a standing pose');
  G.Game.cineOn = false;
}

// Relative interaction points and absolute node heights must aim at the same point.
const hero = actor(60)(), p = G.Game.P;
Object.assign(p, { rig: hero, x: 0, y: 12, z: 0, face: 0, gazeC: { x: 2, z: 1, y: 1.3 } });
G.Gaze.hero({}, 1 / 60, 1);
assert.equal(hero.gz.y, 13.3);
p.gazeC = { x: 2, z: 1, yAbs: 13.3 };
G.Gaze.hero({}, 1 / 60, 2);
assert.equal(hero.gz.y, 13.3);
for (let i = 0; i < 12; i++) G.Motion.gaze(hero, {}, 2 + i / 60, 1 / 60, false);
assert(hero.gz.yaw > hero.gz.chest && hero.gz.chest > 0, 'shoulders must follow the head');
hero.zero();
G.Motion.gaze(hero, { act: 'cr_weave' }, 3, 1 / 60, false);
assert.equal(hero.rot[B.chest * 3 + 1], 0, 'gaze moved working hands');

const pace = () => G.EP.joseph.speedMul({ step: 'free' }, p, 1);
assert(pace() < 1);
p.sprint = true; assert.equal(pace(), 1);
p.sprint = false; p.chaseT = 4; assert.equal(pace(), 1);
p.chaseT = 0; G.Game.cineOn = true; assert.equal(pace(), 1);
console.log('Posture, gestures, gaze, pace and interruptions OK');
