import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { childName, childPossessive, they } from '../public/text.js';

test('screen language works without a name and for an unfamiliar child', () => {
  for (const name of [undefined, '', '   ', 'Emma', 'Mia', 'Leo', 'Ada', 'Noah', 'Sam']) {
    const display = childName(name);
    assert.ok(display.length > 0);
    assert.doesNotMatch(display, /undefined|null/);
    assert.equal(childPossessive(name), `${display}’s`);
    assert.deepEqual(they, { subject: 'they', object: 'them', possessive: 'their' });
  }
  assert.equal(childName('Emma'), 'Emma');
  assert.equal(childName(undefined), 'your child');
  assert.equal(childPossessive(undefined), 'your child’s');
});

test('screen copy contains no gendered pronouns', async () => {
  const source = await readFile(new URL('../public/app.js', import.meta.url), 'utf8');
  assert.doesNotMatch(source, /\b(?:his|her)\b/i);
});
