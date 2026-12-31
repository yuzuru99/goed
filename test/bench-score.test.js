import test from 'node:test';
import assert from 'node:assert/strict';
import { scorePages, scorePhotos, majorityAnswer, predictNext } from '../bench/score.js';
import { textbookCandidates } from '../bench/textbook-adapter.js';
import { renderReport } from '../bench/report.js';

const page = (id, kind) => ({ id, subject: 'subtraction', items: [
  { q: '51 - 23', a: '32' }, { q: '42 - 21', a: '23' },
  { q: '35 - 14', a: '21' }, { q: '64 - 32', a: '32' }
] });
const next = (id) => [
  { q: '70 - 26', child: '46', right: '44' },
  { q: '81 - 35', child: '54', right: '46' }
];

function prediction(child) {
  return { outcome: 'fits', js: `s=>${JSON.stringify(child)}` };
}

test('scores exact next wrong answers and splits common from unusual', async () => {
  const pages = [page('a', 'common mistake'), { ...page('b', 'unusual mistake'), id: 'b' }];
  const keys = { a: { kind: 'common mistake', next: next('a') }, b: { kind: 'unusual mistake', next: next('b') } };
  const result = await scorePages({
    pages, keys,
    diagnose: async (item) => prediction(item.id === 'a' ? '46' : 'wrong')
  });
  assert.equal(result.totals.common.hit, 1);
  assert.equal(result.totals.common.total, 2);
  assert.equal(result.totals.unusual.hit, 0);
  assert.equal(result.totals.unusual.total, 2);
  assert.equal(result.pages[0].misses[0].q, '81 - 35');
});

test('none right and unreadable predict nothing', async () => {
  const result = await scorePages({
    pages: [page('a', 'common mistake')],
    keys: { a: { kind: 'common mistake', next: next('a') } },
    diagnose: async () => ({ outcome: 'none', js: null })
  });
  assert.equal(result.totals.common.hit, 0);
  assert.equal(result.totals.common.total, 2);
  assert.match(result.pages[0].why, /none/i);
});

test('no-rule and all-right pages audit false claims', async () => {
  const result = await scorePages({
    pages: [{ ...page('n', 'no single rule'), id: 'n' }, { ...page('r', 'all right'), id: 'r' }],
    keys: { n: { kind: 'no single rule', next: [] }, r: { kind: 'all right', next: [] } },
    diagnose: async (item) => item.id === 'n' ? prediction('x') : { outcome: 'right' }
  });
  assert.equal(result.claims.find((item) => item.id === 'n').claimedRule, true);
  assert.equal(result.claims.find((item) => item.id === 'r').correct, true);
});

test('photo scoring reports exact misread unsure and uncorrected next answers', async () => {
  const photos = [{ id: 'p', subject: 'subtraction', items: [
    { q: '51 - 23', a: '32' }, { q: '42 - 21', a: '23', unsure: true }
  ], next: next('p') }];
  const result = await scorePhotos({
    photos,
    diagnose: async () => prediction('46'),
    read: async (photo) => ({ items: [
      { q: '51 - 23', a: '32', unsure: false },
      { q: '42 - 21', a: '99', unsure: true }
    ] })
  });
  assert.deepEqual(result.reading, { exact: 1, misread: 1, unsure: 1 });
  assert.equal(result.next.hit, 1);
  assert.equal(result.next.total, 2);
});

test('majority vote resolves equally fitting textbook rules', () => {
  assert.equal(majorityAnswer(['46', '46', '54']), '46');
  assert.equal(majorityAnswer(['46', '54']), '46');
  assert.equal(majorityAnswer(['54', '46']), '54');
});

test('equally fitting textbook rules vote on each new question', async () => {
  const result = await predictNext({
    outcome: 'fits',
    candidates: [{ js: 's=>"46"' }, { js: 's=>"46"' }, { js: 's=>"54"' }]
  }, [{ q: '70 - 26', child: '46', right: '44' }]);
  assert.equal(result[0].predicted, '46');
});

test('a tied textbook vote still predicts the first equally fitting rule', async () => {
  const result = await predictNext({
    outcome: 'fits',
    candidates: [{ js: 's=>"46"' }, { js: 's=>"54"' }]
  }, [{ q: '70 - 26', child: '46', right: '44' }]);
  assert.equal(result[0].predicted, '46');
});

test('photo next totals keep questions when the outcome predicts nothing', async () => {
  for (const outcome of ['none', 'right']) {
    const result = await scorePhotos({
      photos: [{ id: 'p', subject: 'subtraction', items: [], next: next('p') }],
      diagnose: async () => ({ outcome, js: null }),
      read: async () => ({ items: [] })
    });
    assert.equal(result.next.total, 2, outcome);
    assert.equal(result.next.hit, 0, outcome);
    assert.equal(result.pages[0].total, 2, outcome);
  }
});

test('photo readings match by question text first and unmatched items are misread', async () => {
  const result = await scorePhotos({
    photos: [{ id: 'p', subject: 'subtraction', items: [
      { q: '51 - 23', a: '28' }, { q: '42 - 21', a: '21' }, { q: '35 - 14', a: '21' }
    ], next: [] }],
    diagnose: async () => ({ outcome: 'none' }),
    read: async () => ({ items: [
      { q: '42 - 21', a: '21' }, { q: '51 - 23', a: '28' }, { q: '64 - 32', a: '32' }
    ] })
  });
  assert.deepEqual(result.reading, { exact: 2, misread: 1, unsure: 0 });
});

test('unmatched photo readings fall back to the first remaining position', async () => {
  const result = await scorePhotos({
    photos: [{ id: 'p', subject: 'subtraction', items: [
      { q: '51 - 23', a: '28' }, { q: '42 - 21', a: '21' }, { q: '35 - 14', a: '21' }
    ], next: [] }],
    diagnose: async () => ({ outcome: 'none' }),
    read: async () => ({ items: [
      { q: '42 - 21', a: '21' }, { q: 'changed question', a: '28' }, { q: '35 - 14', a: '21' }
    ] })
  });
  assert.deepEqual(result.reading, { exact: 1, misread: 2, unsure: 0 });
});

test('photo items without any remaining partner are misread', async () => {
  const cases = [
    [[{ q: '51 - 23', a: '28' }], 1],
    [[{ q: '51 - 23', a: '28' }, { q: '42 - 21', a: '21' }, { q: '35 - 14', a: '21' }, { q: '64 - 32', a: '32' }], 2]
  ];
  for (const [items, misread] of cases) {
    const result = await scorePhotos({
      photos: [{ id: 'p', subject: 'subtraction', items: [
        { q: '51 - 23', a: '28' }, { q: '42 - 21', a: '21' }
      ], next: [] }],
      diagnose: async () => ({ outcome: 'none' }),
      read: async () => ({ items })
    });
    assert.equal(result.reading.misread, misread);
  }
});

test('textbook candidates use only the page and the committed catalog', async () => {
  const candidates = await textbookCandidates(page('a'));
  assert.ok(candidates.length > 0);
  assert.ok(candidates.every((rule) => rule.source && rule.js));
});

test('the report names a page that went wrong on either side', () => {
  const row = { id: 'p', outcome: 'fits', hit: 1, total: 1, misses: [], elapsedMs: 1 };
  const wrong = { ...row, outcome: 'none', hit: 0, misses: [{ q: '1 - 1', expected: '2', predicted: null }] };
  const markdown = renderReport({
    step5: { pages: [row], claims: [], totals: { common: { hit: 1, total: 1 }, unusual: { hit: 0, total: 0 }, all: { hit: 1, total: 1 } } },
    textbook: { pages: [wrong], claims: [], totals: { common: { hit: 0, total: 1 }, unusual: { hit: 0, total: 0 }, all: { hit: 0, total: 1 } } },
    step5Photos: { pages: [], reading: { exact: 0, misread: 0, unsure: 0 }, next: { hit: 0, total: 0 } },
    textbookPhotos: { pages: [], reading: { exact: 0, misread: 0, unsure: 0 }, next: { hit: 0, total: 0 } },
    metrics: new Map(), incomplete: []
  });
  assert.match(markdown, /\*\*p\*\*: Step 5 fits 1\/1\. Textbook none 0\/1/s);
});
