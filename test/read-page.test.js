import test from 'node:test';
import assert from 'node:assert/strict';
import { copyistPrompt, compareReadings, normaliseQuestion, readPage } from '../lib/read-page.js';

const reader = (items, extra = {}) => ({ name: 'Mia', subject: 'addition', items, ...extra });
const copyist = (items, blank = [], extra = {}) => ({ name: 'Mia', subject: 'addition', items, blank, ...extra });
const copied = (q, marks, unsure = false) => ({ q, count: String(marks).length, marks, unsure });
const read = (q, a, unsure = false) => ({ q, a, unsure });

test('the copyist prompt is the measured wording and the reader prompt is unchanged', () => {
  const request = copyistPrompt('data:image/jpeg;base64,AA==');
  assert.equal(request.image, 'data:image/jpeg;base64,AA==');
  assert.equal(request.system, "You copy one page of a child's homework from a photo, mark by mark. You are a copyist, not a teacher: you never calculate and never judge. The child's answers are often wrong, and a wrong answer such as 15 + 65 = 710 must be copied as 7 1 0. A digit may be written back to front. A crossed-out answer does not count; copy the answer written instead. Ignore a teacher's red marks. Return only JSON.");
  assert.match(request.prompt, /from top to bottom, column by column/);
  assert.match(request.prompt, /"blank":\["757 - 570"\]/);
  assert.match(request.prompt, /"marks":"1 2 1 1"/);
  assert.match(request.prompt, /21 or 27 for the answer/);
});

test('question comparison ignores equals signs spacing and times symbols', () => {
  assert.equal(normaliseQuestion('15+65='), '15 + 65');
  assert.equal(normaliseQuestion('1 3 x  5'), '13 x 5');
  assert.equal(normaliseQuestion('6 . 9 + 8.28'), '6.9 + 8.28');
  assert.equal(normaliseQuestion('1 : 55 + 20'), '1:55 + 20');
});

test('question normalisation preserves words and spaces only arithmetic signs', () => {
  const cases = [
    ['fox', 'fox'],
    ['box', 'box'],
    ['six hundred four', 'six hundred four'],
    ['twenty-one', 'twenty-one'],
    ['try', 'try'],
    ['hour', 'hour'],
    ['0.4 or 0.35', '0.4 or 0.35'],
    ['1/2+1/3', '1/2 + 1/3'],
    ['43+88 =', '43 + 88'],
    ['6 . 9 + 8 . 2 8', '6.9 + 8.28'],
    ['13 × 5', '13 x 5'],
    ['752 − 636', '752 - 636'],
    ['10:30 + 50 min', '10:30 + 50'],
    ['2 + 3 x 4', '2 + 3 x 4'],
    ['8 – 3 — 1', '8 - 3 - 1']
  ];
  for (const [input, expected] of cases) assert.equal(normaliseQuestion(input), expected, input);
});

test('the child’s wrong answer survives when the reader calculates the right answer', () => {
  const result = compareReadings(
    reader([read('15 + 65', '80'), read('24 + 46', '70'), read('55 + 56', '111'), read('65 + 69', '134')]),
    copyist([copied('15 + 65', '7 1 0'), copied('24 + 46', '6 1 0'), copied('55 + 56', '1 0 1 1'), copied('65 + 69', '1 2 1 4')])
  );
  assert.deepEqual(result.items.map((item) => item.a), ['710', '610', '1011', '1214']);
  assert.deepEqual(result.items.map((item) => item.unsure), [
    '80 or 710 for the answer', '70 or 610 for the answer',
    '111 or 1011 for the answer', '134 or 1214 for the answer'
  ]);
  assert.deepEqual(result.items[0].alternatives, ['80', '710']);
});

test('agreement is accepted and copy marks are joined without losing punctuation', () => {
  const result = compareReadings(
    reader([read('13 x 5', '65'), read('6.9 + 8.28', '15.18'), read('9 : 15', '9:15')]),
    copyist([copied('13 × 5', '6 5'), copied('6.9 + 8.28', '1 5 . 1 8'), copied('9:15', '9 : 1 5')])
  );
  assert.deepEqual(result.items.map((item) => item.a), ['65', '15.18', '9:15']);
  assert.ok(result.items.every((item) => item.unsure === false));
});

test('a disagreement without a calculated right answer keeps the reader’s value', () => {
  const result = compareReadings(
    reader([read('a word', 'geod')]), copyist([copied('a word', 'g o e d')])
  );
  assert.equal(result.items[0].a, 'geod');
  assert.equal(result.items[0].unsure, 'geod or goed for the answer');
});

test('a line found by only one reading is kept and marked', () => {
  const result = compareReadings(reader([read('1 + 1', '3')]), copyist([]));
  assert.equal(result.items.length, 1);
  assert.equal(result.items[0].unsure, 'Only one of two readings found this line.');
});

test('an answer against a copyist blank is marked unsure', () => {
  const result = compareReadings(
    reader([read('757 - 570', '187')]), copyist([], ['757 - 570'])
  );
  assert.equal(result.items[0].a, '187');
  assert.equal(result.items[0].unsure, 'Only one of two readings found this line.');
});

test('one failed reading is used alone without a failure mark', async () => {
  const result = await readPage({ call: async (request) => {
    if (request.kind === 'copy') throw new Error('copy failed');
    return reader([read('1 + 1', '3')]);
  } });
  assert.equal(result.items[0].a, '3');
  assert.equal(result.items[0].unsure, false);
  assert.equal(result.readings.copyist, null);
});

test('both failed readings report an error', async () => {
  await assert.rejects(readPage({ call: async () => { throw new Error('failed'); } }), /failed/);
});

test('both readings start together and stop cancels both', async () => {
  const signals = [];
  let announce;
  const started = new Promise((resolve) => { announce = resolve; });
  const controller = new AbortController();
  const pending = readPage({ signal: controller.signal, call: async (_, { signal }) => {
    signals.push(signal);
    if (signals.length === 2) announce();
    return new Promise((_, reject) => signal.addEventListener('abort', () => reject(new DOMException('Stopped', 'AbortError')), { once: true }));
  } });
  await started;
  controller.abort();
  await assert.rejects(pending, (error) => error.name === 'AbortError');
  assert.equal(signals.length, 2);
  assert.ok(signals.every((signal) => signal.aborted));
});
