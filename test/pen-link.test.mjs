import assert from 'node:assert/strict';
import { test } from 'node:test';
import { setUp, simulate } from '../src/lib/pen-fight.ts';
import { decode, encode, LINK_DESK, nextPens, rounded, scorer, scoresBefore } from '../src/lib/pen-link.ts';

let seed = 5;
const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const play = (pens, shooter, scores) => {
  const start = rounded(pens, { grip: random() * 2 - 1, direction: random() * 9 - 3, power: random() });
  const after = simulate(start.pens, LINK_DESK, shooter, start.shot);
  const winner = scorer(after);
  if (winner !== null) scores[winner]++;
  return { shooter, scores: [...scores], styles: [1, 3], before: start.pens, shot: start.shot, after };
};

test('whole games survive being sent as links', () => {
  for (let game = 0; game < 100; game++) {
    let pens = setUp(LINK_DESK);
    const scores = [0, 0];
    for (let i = 0; i < 60 && !scores.includes(3); i++) {
      const turn = play(pens, i % 2, scores);
      const code = encode(turn);
      const opened = decode(code);
      assert.ok(opened, code);
      assert.equal(encode(opened), code);
      assert.ok(code.length < 120);
      // The replay ends the way the sender saw it.
      const replayed = simulate(opened.before, LINK_DESK, opened.shooter, opened.shot);
      opened.after.forEach((pen, p) => {
        assert.equal(replayed[p].off, pen.off);
        assert.ok(Math.hypot(replayed[p].x - pen.x, replayed[p].y - pen.y) < 0.02);
      });
      const winner = scorer(opened.after);
      const before = scoresBefore(opened);
      assert.equal(before[0] + before[1], scores[0] + scores[1] - Number(winner !== null));
      pens = nextPens(opened);
      assert.ok(pens.every((pen) => !pen.off));
    }
  }
});

test('broken or made-up links are refused', () => {
  const code = encode(play(setUp(LINK_DESK), 0, [0, 0]));
  const parts = code.split('.');
  const change = (at, value) => parts.map((part, i) => (i === at ? value : part)).join('.');
  for (const bad of ['', 'x', `${code}.1`, code.slice(0, -2), change(0, '2'), change(1, '5'), change(2, 'z'), change(4, '9'), change(6, 'zzzz'), change(14, 'zzz'), change(18, '4'), '<script>', '__proto__'])
    assert.equal(decode(bad), null, bad);
});
