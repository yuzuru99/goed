import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile, access } from 'node:fs/promises';

const readme = await readFile(new URL('../README.md', import.meta.url), 'utf8');

test('the README opens with what Goed is and an app picture', async () => {
  assert.match(readme, /^# Goed/m);
  assert.match(readme, /parents and teachers/i);
  assert.match(readme, /!\[[^\]]*\]\(docs\/goed-app\.png\)/);
  await access(new URL('../docs/goed-app.png', import.meta.url));
  assert.match(readme, /Demo video: coming later/i);
});

test('the README explains the workflow, Step 5 boundary, and comparison link', () => {
  assert.match(readme, /## How it works/);
  assert.match(readme, /QuickJS/);
  assert.match(readme, /## Comparison/);
  assert.match(readme, /\[bench\/results\.md\]\(bench\/results\.md\)/);
  assert.match(readme, /failed page|went wrong/i);
  assert.match(readme, /Two independent Step 5 questions/i);
  assert.match(readme, /at most two rounds/i);
  assert.match(readme, /every answer.*right.*without asking Step 5/i);
  assert.match(readme, /both replies/i);
  assert.match(readme, /two pages at a time/i);
  assert.doesNotMatch(readme, /up to four rounds/i);
  assert.doesNotMatch(readme, /made-up fixture data/i);
});

test('the README has cross-platform run steps and benchmark commands', () => {
  assert.match(readme, /Windows/);
  assert.match(readme, /macOS/);
  assert.match(readme, /Linux/);
  assert.match(readme, /npm run bench/);
  assert.match(readme, /npm run bench:try/);
  assert.match(readme, /npm run bench:live/);
});

test('the README credits contributors and discloses made-up samples and licenses', () => {
  assert.match(readme, /Step 5/);
  assert.match(readme, /Step Code/);
  assert.match(readme, /Claude/);
  assert.match(readme, /made up|made-up/i);
  assert.match(readme, /MNIST/);
  assert.match(readme, /Yann LeCun/);
  assert.match(readme, /Corinna Cortes/);
  assert.match(readme, /CC BY-SA 3\.0/);
  assert.match(readme, /Andika/);
  assert.match(readme, /SIL Open Font License/);
  assert.match(readme, /Schoolbell/);
  assert.match(readme, /Apache/);
});

test('the README states limitations and has no Still missing section', () => {
  assert.match(readme, /## What it cannot do yet/);
  assert.doesNotMatch(readme, /Still missing/);
});
