import test from 'node:test';
import assert from 'node:assert/strict';
import { renderReport } from '../bench/report.js';

const totals = (hit, total) => ({ common: { hit, total }, unusual: { hit: 0, total: 0 }, all: { hit, total } });
const emptyPhotos = () => ({ pages: [], reading: { exact: 0, misread: 0, marked: 0, unmarked: 0, rightMarked: 0 }, next: { hit: 0, total: 0, settledHit: 0 } });

test('the overview uses all 25 rule pages for both sides and keeps photos separate', () => {
  const rule = (id, hit, total = 1) => ({ id, outcome: hit === total ? 'fits' : 'none', hit, total, misses: [], elapsedMs: 1 });
  const markdown = renderReport({
    step5: { pages: [rule('a', 1), rule('b', 0)], claims: [], totals: totals(1, 2) },
    textbook: { pages: [rule('a', 1), rule('b', 0)], claims: [], totals: totals(1, 2) },
    step5Photos: { ...emptyPhotos(), pages: [rule('photo', 1)], next: { hit: 1, total: 1, settledHit: 1 } },
    textbookPhotos: emptyPhotos(), metrics: new Map(), incomplete: []
  });
  assert.match(markdown, /Rule pages: every next answer predicted \| 1\/2 \| 1\/2/);
});

test('the report explains the test and prints the child’s real rule instead of answer lists', () => {
  const row = { id: 'page-x', kind: 'common mistake', rule: 'Adds the columns without carrying.', outcome: 'nearly', hit: 1, total: 2, misses: [{ q: '1 + 1', expected: '2', predicted: '11' }], elapsedMs: 1 };
  const markdown = renderReport({
    step5: { pages: [row], claims: [], totals: totals(1, 2) },
    textbook: { pages: [{ ...row, outcome: 'none', hit: 0 }], claims: [], totals: totals(0, 2) },
    step5Photos: emptyPhotos(), textbookPhotos: emptyPhotos(), metrics: new Map(), incomplete: []
  });
  assert.match(markdown, /363/);
  assert.match(markdown, /363 known mistakes, from research and classroom experience/);
  assert.doesNotMatch(markdown, /published textbook mistakes/);
  assert.match(markdown, /practice pages/i);
  assert.match(markdown, /357a29f/);
  assert.match(markdown, /\*\*page-x\*\*.*child’s rule: Adds the columns without carrying\./i);
  assert.doesNotMatch(markdown, /expected 2, predicted 11/);
  assert.doesNotMatch(markdown, /Textbook ms/);
});

test('photo problems are explained once in plain words without a photo-key rule label', () => {
  const photo = (id, values) => ({
    id, outcome: 'none', hit: 0, total: 10, settledHit: 0,
    misread: 0, marked: 0, unmarked: 0, misses: [], elapsedMs: 1,
    ...values
  });
  const photo28 = photo('photo-28', { misread: 7, unmarked: 7 });
  const photo29 = photo('photo-29', { misread: 7, marked: 4, unmarked: 3, settledHit: 12, total: 12 });
  const photo30 = photo('photo-30', { outcome: 'nearly', hit: 10, settledHit: 10, misread: 1, unmarked: 1 });
  const markdown = renderReport({
    step5: { pages: [], claims: [], totals: totals(0, 0) },
    textbook: { pages: [], claims: [], totals: totals(0, 0) },
    step5Photos: {
      pages: [photo28, photo29, photo30, { ...photo30 }],
      reading: { exact: 0, misread: 0, marked: 0, unmarked: 0, rightMarked: 0 },
      next: { hit: 0, total: 0, settledHit: 0 }
    },
    textbookPhotos: {
      pages: [photo28, photo29, photo30].map((row) => ({ ...row, outcome: 'fits', hit: row.total })),
      reading: { exact: 0, misread: 0, marked: 0, unmarked: 0, rightMarked: 0 },
      next: { hit: 0, total: 0, settledHit: 0 }
    },
    metrics: new Map(), incomplete: []
  });
  const wrong = markdown.split('## Every page that went wrong')[1];
  assert.match(wrong, /Both readings read the same 7 lines differently[\s\S]*?many digits are written back to front/);
  assert.match(wrong, /The readings misread 7 answers and marked 4 of them[\s\S]*?all 12 next answers were right/);
  assert.match(wrong, /Both readings misread one answer in the same way[\s\S]*?rule was found anyway/);
  assert.equal((wrong.match(/\*\*photo-30\*\*/g) || []).length, 1);
  assert.doesNotMatch(wrong, /child’s rule: not recorded in the photo key/);
});
