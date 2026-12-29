import test from 'node:test'; import assert from 'node:assert';
import { run, SHARED, CAMPS } from '../sim/simulate.mjs';
const ids = ['modern', 'caveman', 'together'];
test('identical start: same people and same calories', () => {
  // Food after day 1 differs only through what each camp gathered/ate, never through the starting stock.
  assert.equal(SHARED.people, 100); for (const id of ids) assert.ok(!('startFoodDays' in CAMPS[id]) && !('people' in CAMPS[id]));
});
for (const id of ids) test(`${id}: people are conserved, never negative, deterministic`, () => {
  const a = run(id), b = run(id); assert.deepEqual(a.log, b.log); assert.equal(a.log.length, 1000);
  const last = a.log.at(-1).popExact, dead = Object.values(a.lost).reduce((x, y) => x + y, 0);
  assert.ok(Math.abs(last + dead - 100) < 0.3, `${last}+${dead}`);
  for (let i = 1; i < 1000; i++) { assert.ok(a.log[i].popExact <= a.log[i - 1].popExact); assert.ok(a.log[i].foodDays >= 0); }
});
test('narrated claims match the model', async () => {
  const { CLAIMS } = await import('../src/episodes/claims.mjs');
  for (const c of CLAIMS) { const v = run(c.camp).log[c.day - 1][c.key]; assert.ok(Math.abs(v - c.value) <= (c.tol ?? 0), `${c.text}: model says ${v}`); }
});
