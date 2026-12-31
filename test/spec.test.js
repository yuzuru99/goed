import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const spec = await readFile(new URL('../docs/spec.md', import.meta.url), 'utf8');

test('the spec documents the measured two-question engine', async () => {
  assert.match(spec, /Two independent Step 5 questions/i);
  assert.match(spec, /at most two rounds/i);
  assert.match(spec, /last fenced/i);
  assert.match(spec, /last complete JSON object/i);
  assert.match(spec, /200-second/);
  assert.match(spec, /18,000|18000/);
  assert.match(spec, /no `response_format`/);
  assert.match(spec, /locally known wrong/i);
  assert.match(spec, /both replies/i);
  assert.match(spec, /without asking Step 5/i);
  assert.match(spec, /own 1000 ms budget/i);
  assert.match(spec, /No textbook list/i);
  assert.match(spec, /two pages at a time/i);
  assert.match(spec, /cancelled questions/i);
  assert.match(spec, /\.gitattributes/);
+  assert.match(spec, /25 ruled pages/);
+  assert.match(spec, /longest finished reply per round/);
+  assert.match(spec, /textbook milliseconds are omitted/);
+  assert.match(spec, /fresh-checkout regression/);
+  assert.match(spec, /copyist/);
+  assert.match(spec, /second photo set is missing/);
});

test('the spec documents offline and live benchmark commands', async () => {
  assert.match(spec, /npm run bench/);
  assert.match(spec, /npm run bench:live/);
  assert.match(spec, /npm run bench:try/);
  assert.match(spec, /bench\/SEALED\.md/);
  assert.match(spec, /without a key or network/i);
});
