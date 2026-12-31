import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile, access } from 'node:fs/promises';

const readme = await readFile(new URL('../README.md', import.meta.url), 'utf8');

test('the README opens with what Goed is, an app picture, and the demo date', async () => {
  assert.match(readme, /^# Goed/m);
  assert.match(readme, /parents and teachers/i);
  assert.match(readme, /\[Watch the walkthrough\]\(https:\/\/youtu\.be\/8Dx64Hcx9lA\)/);
  assert.match(readme, /!\[[^\]]*\]\(docs\/goed-app\.png\)/);
  await access(new URL('../docs/goed-app.png', import.meta.url));
});

test('the README explains the workflow, Step 5 boundary, and comparison link', () => {
  assert.match(readme, /## How it works/);
  assert.match(readme, /Two independent Step 5 readings/i);
  assert.match(readme, /own code compares them/i);
  assert.match(readme, /marks differences for an adult/i);
  assert.match(readme, /\*\*What only Step 5 can do:\*\*[^\n]*read[^\n]*handwriting/i);
  assert.match(readme, /propose candidate rules and new questions/i);
  assert.match(readme, /own code[^\n]*chooses[^\n]*guess/i);
  assert.match(readme, /## Comparison/);
  assert.match(readme, /QuickJS/);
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

test('the README reports the real page and second photo numbers', () => {
  assert.match(readme, /363 known mistakes, from research and classroom experience/);
  assert.doesNotMatch(readme, /published textbook mistakes/);
  assert.match(readme, /Average price per page/);
  assert.match(readme, /239\/239 \| 151\/239/);
  assert.match(readme, /140\/140 \| 90\/140/);
  assert.match(readme, /99\/99 \| 61\/99/);
  assert.match(readme, /9\/9 \| 7\/9/);
  assert.match(readme, /32\.98 s/);
  assert.doesNotMatch(readme, /pending/i);
  assert.match(readme, /Photo answers read exactly \| 83\/95 \| Cannot read photos/);
  assert.match(readme, /Misread photo answers marked for the adult \| 5\/13/);
  assert.match(readme, /Next wrong answers from photos, nobody looking \| 80\/100 \| Cannot read photos/);
  assert.match(readme, /Next wrong answers from photos, adult settled marked answers \| 90\/100 \| Cannot read photos/);
  assert.match(readme, /The textbook list cannot read a photo\.[^\n]*without a single reading mistake, it predicted 100 of 100/);
  assert.match(readme, /digits written back to front/i);
  assert.match(readme, /first set[^\n]*before the second reading was added[^\n]*bench\/first-photos\/[^\n]*74 of 100/);
  assert.ok((readme.match(/digits written back to front/gi) || []).length >= 2);
  assert.match(readme, /91 of 226/);
  assert.match(readme, /224 of 226/);
  assert.match(readme, /Indie Flower/);
  assert.match(readme, /Patrick Hand/);
  assert.match(readme, /Reenie Beanie/);
  assert.match(readme, /Nanum Pen Script/);
  assert.match(readme, /Just Me Again Down Here/);
  assert.match(readme, /Google Stitch/);
});
