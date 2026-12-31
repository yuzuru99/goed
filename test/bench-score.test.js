import test from 'node:test';
import assert from 'node:assert/strict';
import { scorePages, scorePhotos, settleMarkedReadings, majorityAnswer, predictNext } from '../bench/score.js';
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
  assert.deepEqual(result.reading, { exact: 1, misread: 1, marked: 1, unmarked: 0, rightMarked: 0 });
  assert.equal(result.next.hit, 1);
  assert.equal(result.next.total, 2);
  assert.equal(result.next.settledHit, 1);
});

test('only marked misreadings are settled from the key, with a fresh diagnosis', async () => {
  const photos = [{ id: 'p', subject: 'addition', items: [
    { q: '15 + 65', a: '710' }, { q: '24 + 46', a: '610' },
    { q: '55 + 56', a: '1011' }, { q: '65 + 69', a: '1214' }
  ], next: next('p') }];
  const calls = [];
  const result = await scorePhotos({
    photos,
    diagnose: async (page) => { calls.push(['raw', page.items]); return prediction('46'); },
    diagnoseCorrected: async (page) => { calls.push(['settled', page.items]); return prediction('54'); },
    read: async () => ({ items: [
      { q: '15 + 65', a: '80', unsure: '80 or 710 for the answer' },
      { q: '24 + 46', a: '70', unsure: false },
      { q: '55 + 56', a: '1011', unsure: '1011 or 111 for the answer' },
      { q: '65 + 69', a: '134', unsure: '134 or 1214 for the answer' }
    ] })
  });
  assert.deepEqual(result.reading, { exact: 1, misread: 3, marked: 2, unmarked: 1, rightMarked: 1 });
  assert.equal(calls.length, 2);
  assert.deepEqual(calls[1][1].map((item) => item.a), ['710', '70', '1011', '1214']);
  assert.ok(calls[1][1].every((item) => item.unsure === false));
  assert.equal(result.pages[0].corrections, 2);
  assert.equal(result.next.hit, 1);
  assert.equal(result.next.settledHit, 1);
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
  assert.deepEqual(result.reading, { exact: 2, misread: 1, marked: 0, unmarked: 1, rightMarked: 0 });
});

test('photo readings reserve exact matches before pairing the rest in order', async () => {
  const result = await scorePhotos({
    photos: [{ id: 'p', subject: 'subtraction', items: [
      { q: '51 - 23', a: '28' }, { q: '42 - 21', a: '21' }, { q: '35 - 14', a: '21' }
    ], next: [] }],
    diagnose: async () => ({ outcome: 'none' }),
    read: async () => ({ items: [
      { q: '42 - 21', a: '21' }, { q: 'changed question', a: '28' }, { q: '35 - 14', a: '21' }
    ] })
  });
  assert.deepEqual(result.reading, { exact: 2, misread: 1, marked: 0, unmarked: 1, rightMarked: 0 });
});

test('marked settlement reserves exact matches before pairing marked leftovers in order', () => {
  const photo = { items: [
    { q: '51 - 23', a: '28' }, { q: '42 - 21', a: '21' }, { q: '35 - 14', a: '21' }
  ] };
  const actual = { items: [
    { q: '42 - 21', a: '99', unsure: true },
    { q: 'changed question', a: '28', unsure: true },
    { q: '35 - 14', a: '21', unsure: true }
  ] };
  const result = settleMarkedReadings(photo, actual);
  assert.deepEqual(result.items.map((item) => item.q), ['42 - 21', '51 - 23', '35 - 14']);
  assert.deepEqual(result.items.map((item) => item.a), ['21', '28', '21']);
  assert.equal(result.corrections, 2);
  assert.ok(result.items.every((item) => item.unsure === false));
});

test('marked settlement never consumes an unmarked reading in the second pass', () => {
  const photo = { items: [{ q: '51 - 23', a: '28' }, { q: '42 - 21', a: '21' }] };
  const actual = { items: [
    { q: '42 - 21', a: '99', unsure: false },
    { q: 'changed question', a: '28', unsure: true }
  ] };
  const result = settleMarkedReadings(photo, actual);
  assert.equal(result.items[0].a, '99');
  assert.equal(result.items[0].unsure, false);
  assert.deepEqual(result.items[1], { q: '51 - 23', a: '28', unsure: false, alternatives: [] });
  assert.equal(result.corrections, 1);
});

test('marked settlement removes an answered empty question that is not on the page', () => {
  const result = settleMarkedReadings(
    { items: [{ q: '51 - 23', a: '28' }] },
    { items: [{ q: '', a: '28', unsure: true }] }
  );
  assert.deepEqual(result.items, []);
  assert.equal(result.corrections, 1);
});

test('marked settlement removes a marked question with no remaining partner', () => {
  const result = settleMarkedReadings(
    { items: [{ q: '611 - 112', a: '499' }, { q: '757 - 570', a: '187' }] },
    { items: [
      { q: '611 - 112', a: '499' },
      { q: '757 - 570', a: '187' },
      { q: '757 - 570', a: '187', unsure: true }
    ] }
  );
  assert.deepEqual(result.items, [
    { q: '611 - 112', a: '499' }, { q: '757 - 570', a: '187' }
  ]);
  assert.equal(result.corrections, 1);
});

test('marked settlement keeps unmatched unmarked questions, right or wrong', () => {
  for (const a of ['187', '177']) {
    const result = settleMarkedReadings(
      { items: [{ q: '757 - 570', a: '187' }] },
      { items: [{ q: '757 - 570', a: '187' }, { q: '611 - 112', a }] }
    );
    assert.deepEqual(result.items.map((item) => item.a), ['187', a]);
    assert.equal(result.corrections, 0);
  }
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
  assert.match(markdown, /\*\*p\*\* — child’s rule: not recorded\. Step 5 fits 1\/1; textbook none 0\/1\./s);
});

test('the report opens with page outcomes and timing for both sides', () => {
  const markdown = renderReport({
    step5: {
      pages: [
        { id: 'rule', outcome: 'fits', hit: 2, total: 2, misses: [], elapsedMs: 900 },
        { id: 'none', outcome: 'none', hit: 0, total: 0, misses: [], elapsedMs: 900 },
        { id: 'right', outcome: 'right', hit: 0, total: 0, misses: [], elapsedMs: 900 }
      ],
      claims: [
        { id: 'none', kind: 'no single rule', outcome: 'none', correct: true },
        { id: 'right', kind: 'all right', outcome: 'right', correct: true }
      ],
      totals: { common: { hit: 2, total: 3 }, unusual: { hit: 0, total: 0 }, all: { hit: 2, total: 3 } }
    },
    textbook: {
      pages: [
        { id: 'rule', outcome: 'nearly', hit: 2, total: 2, misses: [], elapsedMs: 300 },
        { id: 'none', outcome: 'unreadable', hit: 0, total: 0, misses: [], elapsedMs: 400 },
        { id: 'right', outcome: 'right', hit: 0, total: 0, misses: [], elapsedMs: 500 }
      ],
      claims: [
        { id: 'none', kind: 'no single rule', outcome: 'fits', correct: false },
        { id: 'right', kind: 'all right', outcome: 'right', correct: true }
      ],
      totals: { common: { hit: 2, total: 3 }, unusual: { hit: 0, total: 0 }, all: { hit: 2, total: 3 } }
    },
    step5Photos: { pages: [], reading: { exact: 0, misread: 0, unsure: 0 }, next: { hit: 0, total: 0 } },
    textbookPhotos: { pages: [], reading: { exact: 0, misread: 0, unsure: 0 }, next: { hit: 0, total: 0 } },
    metrics: new Map([
      ['rule', { elapsedMs: 1000, input: 0, output: 0, reasoning: 0, cancelled: 0 }],
      ['none', { elapsedMs: 2000, input: 0, output: 0, reasoning: 0, cancelled: 0 }],
      ['right', { elapsedMs: 500, input: 0, output: 0, reasoning: 0, cancelled: 1 }]
    ]),
    incomplete: []
  });
  assert.match(markdown, /## Overview[\s\S]*?Rule pages: every next answer predicted \| 1\/1 \| 1\/1/);
  assert.match(markdown, /No-rule or all-right pages called correctly \| 2\/2 \| 1\/2/);
  assert.match(markdown, /Median page time \| 1\.00 s \| —/);
  assert.match(markdown, /Longest page time \| 2\.00 s \| —/);
  assert.ok(markdown.indexOf('## Overview') < markdown.indexOf('Exact next wrong answers'));
  assert.match(markdown, /1 question was cancelled;.*may bill/i);
  assert.match(markdown, /The textbook list cannot read a photo, so it was given the perfect reading\./);
});
