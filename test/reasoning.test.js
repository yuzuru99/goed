import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { chooseWorkedExample, localAnswer, ruleSummary } from '../public/reasoning.js';

const items = (pairs) => pairs.map(([q, a]) => ({ q, a }));

test('a nearly right rule only claims the answers that were checked', () => {
  const page = items([['85 + 60', '145'], ['39 + 93', '1212'], ['65 + 65', '1210'], ['19 + 27', '310'], ['96 + 69', '1515'], ['95 + 70', '165'], ['39 + 37', '1016'], ['67 + 31', '98'], ['44 + 49', '813']]);
  const text = ruleSummary({ outcome: 'nearly', items: page, misfits: page.slice(3, 5) });
  assert.match(text, /7 of 9/);
  assert.doesNotMatch(text, /all 9/i);
});

test('a fitting rule can claim the whole page', () => {
  const page = items([['85 - 58', '33'], ['41 - 34', '27']]);
  assert.match(ruleSummary({ outcome: 'fits', items: page, misfits: [] }), /all 2 answers/i);
});

test('the worked example is a mistake explained by the rule for every sample', async () => {
  const cases = {
    mia: ['85 - 58', '33'],
    leo: ['drop', 'droped'],
    ada: ['1:55 + 20', '1:75'],
    noah: ['39 + 93', '1212'],
    sam: ['35 - 23', '11']
  };
  for (const [sample, expected] of Object.entries(cases)) {
    const data = JSON.parse(await readFile(new URL(`../samples/${sample}.json`, import.meta.url), 'utf8'));
    const example = chooseWorkedExample(data.read.items);
    assert.equal(example.q, expected[0], sample);
    assert.equal(example.a, expected[1], sample);
  }
  assert.equal(localAnswer('smile'), 'smiled');
  assert.equal(localAnswer('drop'), 'dropped');
});
