// node tests/street.cjs — real village planning, visibility and street decisions, with no renderer.
'use strict';
const assert = require('node:assert/strict');
global.window = global;
global.location = { search: '' };
global.document = { getElementById: () => null };
require('../js/core.js');
require('../js/world.js');
const world = new G.World({ size: 150 });
world.heightAt = (x, z) => x > 16 ? -1 : 0;
world.water = { level: -0.1 };
const state = { day: 1, time: 9, step: 'c5_patrol', npcPos: {}, bond: {} };
const npcs = {}, player = { x: 0, y: 0, z: 5, spd: 0, vx: 0, vz: 0 };
const game = G.Game = {
  mode: 'play', S: () => state, W: () => world, P: player, ITEMS: {}, SET: { chatty: 'off' }, ENT: { npcs },
  solidAt(x, z, r) { const p = { x, z }; world.collide(p, r); return !!p.hit; },
  npcWalk(id, x, z, cb, sp, path) { npcs[id].walk = { x, z, cb, sp, path }; state.npcPos[id] = [x, z]; }
};
const speech = [];
G.Life = { bubble: (id, line) => speech.push([id, line]) };
G.UI = { busy: () => false };
G.Weather = { rainy: () => false };
require('../js/npcai.js');
require('../js/street.js');
const ai = G.NpcAI, street = G.Street, village = { id: 'city', folk: [] };
function person(id, x, z) {
  const folk = { id, role: 'farmer' };
  village.folk.push(folk);
  return npcs[id] = { id, name: id, x, z, y: 0, face: 0, vis: true, near: true, d: { folk, village } };
}
const a = person('a', -3, 0), b = person('b', 3, 0);
const rank = [9, 3, 0, 0, 'sit'];
const [, x, z] = ai.destination(a, rank);
assert(Math.hypot(x - b.x, z - b.z) > 1);
assert.deepEqual(rank, [9, 3, 0, 0, 'sit']); // leave the cached timetable alone
const door = [9, 3, 0, 0, 'hide'];
assert.equal(ai.destination(a, door), door);
assert(ai.destination(a, [9, 17.2, 0, 0, 'wander:2'])[1] <= 16); // Nile has risen

// A wall built in the course of the day invalidates the previously clear path.
assert.deepEqual(ai.pathTo(-3, 0, 3, 0, true), []);
const wall = world.addCol({ x: 0, z: 0, w: 0.6, d: 3.1, h: 2.5 });
assert(!street.exchange(a, b, ['a', 'b']));
const spot = ai.meet(a, b, false);
assert(spot && spot.path.length);
let from = a;
for (const [x, z] of [...spot.path, [spot.x, spot.z]]) {
  assert(!ai.blocked(from.x, from.z, x, z, true));
  from = { x, z };
}
wall.on = false;
b.x = -1;
assert(street.exchange(a, b, ['a', 'b']));
street.tick(0.25);
assert.deepEqual(speech, [['a', 'a']]);
G.Weather.rainy = () => true;
street.tick(0.1);
assert(!a._chat && !b._chat);
assert.deepEqual(street.state(), { runs: 0, games: 0, visits: 0, helps: 0 });
G.Weather.rainy = () => false;

// An idle villager yields without changing a saved position or overriding a quest.
const c = person('c', 0, 8);
state.npcPos.c = [0, 8, 0];
player.vz = player.spd = 4;
game.cineOn = true;
street.tick(0.2);
assert(!c.walk);
game.cineOn = false;
state.step = 'p_road';
street.tick(0.2);
assert(!c.walk);
state.step = 'c5_patrol';
c.schedHeld = true;
street.tick(0.2);
assert(!c.walk);
c.schedHeld = false;
street.tick(0.2);
assert(c.walk && Math.abs(c.walk.x) > 1);
assert.deepEqual(state.npcPos.c, [0, 8, 0]);
player.vz = player.spd = 0;
const d = person('d', 0, 2);
state.bond.d = { p: 15 };
street.tick(0.2);
assert(!d.emote); // everybody minds their own business...
G.Game.SET.chatty = 'often';
street.tick(0.2);
assert.equal(d.emote.k, 'wave'); // ...unless the player asked for friendly neighbours
G.Game.SET.chatty = 'off';
d.emote = null;
street.tick(8);
assert(!d.emote);
// A head-on encounter bends both headings to their own right before contact.
const left = person('left', 7, 4), right = person('right', 9, 4);
Object.assign(left, { walk: { x: 14, z: 4, sp: 1.6 }, face: Math.PI / 2, aspd: 1.6 });
Object.assign(right, { walk: { x: 2, z: 4, sp: 1.6 }, face: -Math.PI / 2, aspd: 1.6 });
street.tick(0.2);
assert(left.walk.yieldAngle > 0 && right.walk.yieldAngle > 0);
console.log('Village posts, navigation, conversations, yielding and greetings passed.');
