import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { diagnose } from '../lib/diagnose.js';
import { noRuleAdvice, whyExplanation } from '../public/explanations.js';

async function sampleResult(name) {
  const sample = JSON.parse(await readFile(new URL(`../samples/${name}.json`, import.meta.url), 'utf8'));
  let call = 0;
  return diagnose({ items: sample.read.items, step5: async () => sample.replies[Math.min(call++, sample.replies.length - 1)] });
}

test('every practice explanation is concrete and true for its mistake type', async () => {
  const cases = {
    mia: /swap a ten/i,
    leo: /carry.*carried|carried.*carry/i,
    ada: /4:45.*5:15|5:15.*4:45/i,
    noah: /7 \+ 8 = 15.*carry 1 ten.*95/i
  };
  for (const [name, expected] of Object.entries(cases)) {
    const sample = JSON.parse(await readFile(new URL(`../samples/${name}.json`, import.meta.url), 'utf8'));
    const result = await sampleResult(name);
    const text = whyExplanation({ name, subject: sample.subject, practice: result.practice });
    assert.match(text, expected, name);
    assert.doesNotMatch(text, /use the notice beside/i, name);
  }
});

test('the no-rule advice names real mistakes and a concrete next step', async () => {
  const sample = JSON.parse(await readFile(new URL('../samples/sam.json', import.meta.url), 'utf8'));
  const text = noRuleAdvice({ name: 'Sam', items: sample.read.items });
  assert.match(text, /35 − 23.*48 − 20/);
  assert.match(text, /say each step out loud/i);
});
