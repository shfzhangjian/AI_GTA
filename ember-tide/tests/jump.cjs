'use strict';
const assert = require('node:assert/strict');
global.window = {};
require('../sim.js');
const { create, tick, keys: K } = window.Sim;
const runFire = K.right | K.shoot;
const leaps = g => g.events.filter(e => e.type === 'jump').map(e => e.n);
const step = (g, held, pressed=0) => tick(g, [held], 1/60, [pressed]);

// Running and firing must work before, during and after either jump.
for (const direction of [K.left, K.right]) {
  for (const attack of [K.shoot, K.slash, K.shoot | K.slash]) {
    for (const dashOffset of [-1, 0, 1, 2, 6, null]) {
      const g = create(0);
      for (let i=-2; i<14; i++) {
        step(g, direction | attack | (i>=0 ? K.jump : 0) | (i===dashOffset ? K.dash : 0));
      }
      assert.deepEqual(leaps(g), [1]);
      assert(g.ps[0].y < 246, 'a dash must not cancel upward speed');
      // The held mask is unchanged when releasing and re-pressing between ticks.
      step(g, direction | attack | K.jump, K.jump);
      assert.deepEqual(leaps(g), [1,2]);
      for (let i=0; i<55; i++) step(g, direction | attack | K.jump);
      assert.deepEqual(leaps(g), [1,2], 'holding never causes extra jumps');
    }
  }
}

// A tap entirely inside the hit pause, including the last frozen step.
for (const freeze of [.037, .085]) {
  for (let i=0; i<Math.ceil(freeze*60); i++) {
    const g = create(0);
    g.freeze = freeze;
    for (let j=0; j<10; j++) step(g, runFire, j===i ? K.jump : 0);
    assert.deepEqual(leaps(g), [1]);
    assert(g.ps[0].y < 288 && g.events.some(e=>e.type==='fire'));
  }
}

// Rehearse both players through sustained running + shooting cycles on flat ground.
const team=create(0,2);
team.es=[]; team.pl=[{type:'ground',x:0,y:288,w:640,h:92}];
for(let cycle=0;cycle<30;cycle++){
  const drive=(cycle%2 ? K.left : K.right) | K.shoot;
  const start=team.events.length;
  for(let n=0;n<80;n++){
    const held=drive | (n>=4 && n<24 ? K.jump : 0);
    tick(team,[held,held],1/60,[n===20?K.jump:0,n===20?K.jump:0]);
  }
  const events=team.events.slice(start);
  assert.deepEqual(events.filter(e=>e.type==='jump').map(e=>e.n), [1,1,2,2]);
  assert(events.some(e=>e.type==='fire') && team.ps.every(p=>p.ground));
}
const ledge=create(0);
Object.assign(ledge.ps[0],{x:258,y:224});
step(ledge,K.drop|K.jump);
assert.deepEqual(leaps(ledge),[1]);
assert(ledge.ps[0].y<224);
console.log('✓ Running fire, jump timing, dash combinations, hit pauses and 30 two-player cycles');
