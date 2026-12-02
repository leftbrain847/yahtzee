import { test } from 'node:test';
import assert from 'node:assert';
import { CATEGORIES, CONFIG, score, totals, newGame, roll, toggleHold, choose, isOver } from '../src/game.mjs';

test('upper section counts matching faces', () => {
  assert.equal(score('threes', [3, 3, 1, 3, 6]), 9);
  assert.equal(score('sixes', [1, 2, 3, 4, 5]), 0);
});

test('lower section patterns', () => {
  assert.equal(score('threeKind', [2, 2, 2, 5, 6]), 17);
  assert.equal(score('threeKind', [2, 2, 3, 5, 6]), 0);
  assert.equal(score('fourKind', [4, 4, 4, 4, 1]), 17);
  assert.equal(score('fullHouse', [3, 3, 5, 5, 5]), CONFIG.fullHouse);
  assert.equal(score('fullHouse', [5, 5, 5, 5, 5]), 0);
  assert.equal(score('smallStraight', [1, 3, 2, 4, 4]), CONFIG.smallStraight);
  assert.equal(score('smallStraight', [1, 2, 4, 5, 6]), 0);
  assert.equal(score('largeStraight', [2, 3, 4, 5, 6]), CONFIG.largeStraight);
  assert.equal(score('largeStraight', [1, 2, 3, 4, 6]), 0);
  assert.equal(score('fiveKind', [6, 6, 6, 6, 6]), CONFIG.fiveKind);
  assert.equal(score('chance', [1, 2, 3, 4, 6]), 16);
  assert.throws(() => score('nope', [1, 1, 1, 1, 1]), /unknown/);
});

test('upper bonus at threshold', () => {
  const card = { ones: 3, twos: 6, threes: 9, fours: 12, fives: 15, sixes: 18 }; // 63
  assert.deepEqual(totals(card), { upper: 63, bonus: CONFIG.upperBonus, lower: 0, total: 63 + CONFIG.upperBonus });
  assert.equal(totals({ ...card, sixes: 12 }).bonus, 0);
});

test('held dice survive a reroll; rolls run out', () => {
  const seq = [0, 0.99, 0.5, 0.2, 0.4]; let i = 0;
  let s = roll(newGame(), () => seq[i++ % seq.length]);
  const first = s.dice.slice();
  s = toggleHold(s, 1);
  s = roll(s, () => 0);
  assert.equal(s.dice[1], first[1]);
  assert.equal(s.dice[0], 1);
  s = roll(s);
  assert.equal(s.rollsLeft, 0);
  assert.strictEqual(roll(s), s);
});

test('full game end to end: 13 turns, each category once', () => {
  let s = newGame();
  assert.strictEqual(choose(s, 'chance'), s, 'cannot score before rolling');
  for (const c of CATEGORIES) {
    s = roll(s, () => 0.99); // all sixes
    const again = choose(s, c.id);
    assert.strictEqual(choose({ ...again, rollsLeft: 2 }, c.id).card[c.id], again.card[c.id], 'no double scoring');
    s = again;
  }
  assert.ok(isOver(s));
  const t = totals(s.card);
  assert.equal(t.total, 30 /*sixes*/ + 0 /*bonus*/ + 30 + 30 + 0 + 0 + 0 + CONFIG.fiveKind + 30);
});
