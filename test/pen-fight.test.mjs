import assert from 'node:assert/strict';
import { test } from 'node:test';
import { advance, chooseShot, flick, isMoving, setUp, simulate } from '../src/lib/pen-fight.ts';

const desks = [{ width: 160, height: 96 }, { width: 96, height: 160 }];
const towards = (from, to) => Math.atan2(to.y - from.y, to.x - from.x);

test('a hit pushes the other pen away', () => {
  for (const desk of desks) {
    const pens = setUp(desk);
    const after = simulate(pens, desk, 0, { grip: 0, direction: towards(pens[0], pens[1]), power: 0.8 });
    const moved = Math.hypot(after[1].x - pens[1].x, after[1].y - pens[1].y);
    assert.ok(moved > 5, `moved ${moved}`);
  }
});

test('a hard shot in the wrong direction sends your own pen off', () => {
  const pens = setUp(desks[0]);
  const after = simulate(pens, desks[0], 0, { grip: 0, direction: Math.PI, power: 1 });
  assert.ok(after[0].off && !after[1].off);
});

test('hitting near an end spins the pen', () => {
  const [pen] = setUp(desks[0]);
  flick(pen, { grip: 0.9, direction: 0, power: 0.5 });
  assert.ok(Math.abs(pen.spin) > 1);
});

test('pens always stop, with sane positions, and never gain energy', () => {
  let seed = 7;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const energy = (pens) => pens.reduce((sum, p) => sum + p.vx ** 2 + p.vy ** 2 + (p.spin ** 2 * 400) / 3, 0);
  for (let game = 0; game < 300; game++) {
    const desk = desks[game % 2];
    const pens = setUp(desk);
    flick(pens[0], { grip: random() * 2 - 1, direction: random() * 6.3, power: random() });
    let before = energy(pens);
    let time = 0;
    while (pens.some(isMoving)) {
      advance(pens, desk, 1 / 60);
      const now = energy(pens);
      assert.ok(now <= before + 1e-6, 'gained energy');
      before = now;
      assert.ok((time += 1 / 60) < 6, 'never stopped');
      assert.ok(pens.every((pen) => Number.isFinite(pen.x + pen.y + pen.angle)));
    }
  }
});

test('the hard computer beats the easy one', () => {
  let seed = 11;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const wins = [0, 0];
  for (let game = 0; game < 60; game++) {
    const desk = desks[game % 2];
    let pens = setUp(desk);
    let player = (game >> 1) % 2;
    for (let i = 0; i < 40 && !pens.some((pen) => pen.off); i++) {
      pens = simulate(pens, desk, player, chooseShot(pens, desk, player, player === 0 ? 0.05 : 0.28, random));
      player = 1 - player;
    }
    if (pens[0].off !== pens[1].off) wins[pens[0].off ? 1 : 0]++;
  }
  console.log(`hard ${wins[0]}, easy ${wins[1]} of 60 rounds`);
  assert.ok(wins[0] > wins[1] * 1.3);
});
