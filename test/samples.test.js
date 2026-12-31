import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { diagnose } from '../lib/diagnose.js';

const expected = {
  mia: 'fits',
  leo: 'fits',
  ada: 'fits',
  noah: 'nearly',
  sam: 'none'
};

for (const [name, outcome] of Object.entries(expected)) {
  test(`${name} has outcome ${outcome}`, async () => {
    const sample = JSON.parse(await readFile(new URL(`../samples/${name}.json`, import.meta.url), 'utf8'));
    let call = 0;
    const result = await diagnose({
      items: sample.read.items,
      step5: async () => sample.replies[Math.min(call++, sample.replies.length - 1)]
    });
    assert.equal(result.outcome, outcome);
    if (name === 'mia') {
      assert.deepEqual(result.guess, { q: '83 - 57', child: '34', right: '26' });
      assert.deepEqual(result.practice.map((item) => item.q), ['60 - 58', '52 - 49', '43 - 39']);
      assert.deepEqual(result.practice.map((item) => item.right), ['2', '3', '4']);
    }
    if (name === 'ada') {
      assert.equal(sample.replies[0].slip ?? null, null);
      assert.equal(result.slip ?? null, null);
      assert.equal(result.misfits.length, 0);
    }
    if (name === 'noah') {
      assert.deepEqual(result.misfits.map((item) => item.q), ['19 + 27', '39 + 37']);
      assert.deepEqual(result.misfits.map((item) => item.maybe), [
        '21 or 27 for the second number',
        '616 or 1016 for the answer'
      ]);
    }
  });
}
