import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
import { combineSignals } from '../lib/signals.js';
import { DEFAULT_TIMEOUT_MS, READING_TIMEOUT_MS, RULES_TIMEOUT_MS } from '../lib/step5.js';

test('signal combination works without AbortSignal.any', () => {
  const original = AbortSignal.any;
  AbortSignal.any = undefined;
  try {
    const first = new AbortController();
    const second = new AbortController();
    const combined = combineSignals([first.signal, second.signal]);
    assert.equal(combined.aborted, false);
    second.abort();
    assert.equal(combined.aborted, true);
  } finally {
    AbortSignal.any = original;
  }
});

test('rules allow 200 seconds while reading keeps its original 150', () => {
  assert.equal(RULES_TIMEOUT_MS, 200000);
  assert.equal(READING_TIMEOUT_MS, 150000);
  assert.equal(DEFAULT_TIMEOUT_MS, RULES_TIMEOUT_MS);
});

test('the benchmark CLI compares native paths on Windows', async () => {
  const source = await readFile(new URL('../bench/run.js', import.meta.url), 'utf8');
  assert.match(source, /fileURLToPath\(import\.meta\.url\)/);
  assert.doesNotMatch(source, /new URL\(import\.meta\.url\)\.pathname/);
});

test('git keeps every benchmark input byte for byte on Windows', async () => {
  const rules = await readFile(new URL('../.gitattributes', import.meta.url), 'utf8');
  assert.match(rules, /^bench\/\*\*\s+-text\s*$/m);
  const attributes = execFileSync('git', ['check-attr', 'text', '--', 'bench/pages.json', 'bench/photos/example.jpg'], {
    cwd: new URL('..', import.meta.url), encoding: 'utf8'
  });
  assert.match(attributes, /bench\/pages\.json: text: unset/);
  assert.match(attributes, /bench\/photos\/example\.jpg: text: unset/);
});
