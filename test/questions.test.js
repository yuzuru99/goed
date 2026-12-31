import test from 'node:test';
import assert from 'node:assert/strict';
import { pickQuestions } from '../lib/questions.js';

test('picks a new wrong guess and three different practice items', async () => {
  const result = await pickQuestions({
    pageItems: [{ q: '1 + 1', a: '3' }],
    candidates: [{ js: 's=>String(Number(s.split(" + ")[0])+Number(s.split(" + ")[1])+1)' }],
    proposals: [
      { q: '2 + 2', right: '4', notice: 'Try adding without the extra one.' },
      { q: '3 + 3', right: '6', notice: 'Check whether you added an extra one.' },
      { q: '4 + 4', right: '8', notice: 'Count the extra one again.' },
      { q: '5 + 5', right: '10', notice: 'Compare your answer with a direct count.' }
    ]
  });
  assert.equal(result.guess.q, '2 + 2');
  assert.equal(result.guess.child, '5');
  assert.equal(result.guess.right, '4');
  assert.equal(result.practice.length, 3);
  assert.equal(new Set(result.practice.map((item) => item.q)).size, 3);
  assert.ok(result.practice.every((item) => item.child !== item.right));
});

test('with two fitting rules the guess separates them', async () => {
  const result = await pickQuestions({
    pageItems: [{ q: '1 + 1', a: '2' }],
    candidates: [
      { js: 's=>String(Number(s.split(" + ")[0])+Number(s.split(" + ")[1]))' },
      { js: 's=>String(Number(s.split(" + ")[0])*Number(s.split(" + ")[1]))' }
    ],
    proposals: [{ q: '2 + 3', right: '5', notice: 'Add the two amounts.' }]
  });
  assert.equal(result.guess.q, '2 + 3');
  assert.notEqual(result.separates[0], result.separates[1]);
});

test('equivalent wordings still produce a guess and practice', async () => {
  const result = await pickQuestions({
    pageItems: [{ q: '1 + 1', a: '3' }],
    candidates: [
      { js: 's=>String(Number(s.split(" + ")[0])+Number(s.split(" + ")[1])+1)' },
      { js: 's=>{let p=s.split(" + ");return String(Number(p[0])+Number(p[1])+1);}' }
    ],
    proposals: [
      { q: '2 + 2', right: '4', notice: 'Check the extra one.' },
      { q: '3 + 3', right: '6', notice: 'Check the extra one.' },
      { q: '4 + 4', right: '8', notice: 'Check the extra one.' },
      { q: '5 + 5', right: '10', notice: 'Check the extra one.' }
    ]
  });
  assert.equal(result.guess.q, '2 + 2');
  assert.equal(result.guess.child, '5');
  assert.equal(result.practice.length, 3);
  assert.deepEqual(result.separates, ['5', '5']);
});

test('arithmetic proposal keys are corrected by our own calculation', async () => {
  const cases = [
    ['52 - 38', '15', '14'],
    ['0.1 + 0.2', '0.4', '0.3'],
    ['1:50 + 20', '1:70', '2:10'],
    ['11:50 + 20', '12:70', '12:10'],
    ['12:40 + 35', '13:15', '1:15'],
    ['12:00 + 0', '12:00', '12:00'],
    ['14:50 + 20', '14:70', '15:10'],
    ['23:50 + 20', '23:70', '00:10']
  ];
  for (const [q, wrongRight, expectedRight] of cases) {
    const result = await pickQuestions({
      pageItems: [{ q: '9 + 9', a: '18' }],
      candidates: [{ js: 's=>"wrong"' }],
      proposals: [{ q, right: wrongRight, notice: 'Check the answer.' }]
    });
    assert.equal(result.guess.right, expectedRight);
    assert.notEqual(result.guess.child, result.guess.right);
  }
});
