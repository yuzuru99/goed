import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const spec = await readFile(new URL('../docs/spec.md', import.meta.url), 'utf8');

test('the spec documents the measured two-question engine', async () => {
  assert.match(spec, /Two independent Step 5 questions/i);
  assert.match(spec, /at most two rounds/i);
  assert.match(spec, /last fenced/i);
  assert.match(spec, /200-second/);
  assert.match(spec, /18,000|18000/);
  assert.match(spec, /no `response_format`/);
  assert.match(spec, /locally known wrong/i);
});

test('the spec documents offline and live benchmark commands', async () => {
  assert.match(spec, /npm run bench/);
  assert.match(spec, /npm run bench:live/);
  assert.match(spec, /npm run bench:try/);
  assert.match(spec, /bench\/SEALED\.md/);
  assert.match(spec, /without a key or network/i);
});
