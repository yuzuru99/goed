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
