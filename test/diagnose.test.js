import test from 'node:test';
import assert from 'node:assert/strict';
import { diagnose, applyAnswer } from '../lib/diagnose.js';

const page = [
  { q: '1 + 1', a: '3', unsure: false },
  { q: '2 + 2', a: '5', unsure: false },
  { q: '3 + 3', a: '7', unsure: false },
  { q: '4 + 4', a: '9', unsure: false }
];

const proposals = [
  { q: '5 + 5', right: '10', notice: 'Check the extra one.' },
  { q: '6 + 6', right: '12', notice: 'Count without the extra one.' },
  { q: '7 + 7', right: '14', notice: 'Compare with a direct count.' },
  { q: '8 + 8', right: '16', notice: 'Look for the extra one again.' }
];

const good = {
  rules: [{ rule: 'Add one after adding.', steps: ['Add the numbers.', 'Add one more.'], js: 's=>{let p=s.split(" + ");return String(Number(p[0])+Number(p[1])+1);}' }],
  proposals
};

test('wrong replies are sent back until the second round fits', async () => {
  let round = 0;
  const result = await diagnose({
    items: page,
    step5: async () => (++round < 3 ? { rules: [{ rule: 'Wrong.', steps: [], js: 's=>"0"' }], proposals } : good)
  });
  assert.equal(result.outcome, 'fits');
  assert.equal(result.rounds, 2);
});

test('the loop stops after two rounds', async () => {
  let calls = 0;
  const result = await diagnose({
    items: page,
    step5: async () => {
      calls += 1;
      return { rules: [{ rule: 'Wrong.', steps: [], js: 's=>"0"' }], proposals };
    }
  });
  assert.equal(calls, 4);
  assert.equal(result.rounds, 2);
  assert.equal(result.outcome, 'none');
});

test('a nearly right first rule does not stop a later full rule', async () => {
  let call = 0;
  const near = {
    rules: [{
      rule: 'Add one, but miss the last item.',
      steps: [],
      js: 's=>{let p=s.split(" + ");return String(Number(p[0])+Number(p[1])+(s==="4 + 4"?0:1));}'
    }],
    proposals
  };
  const result = await diagnose({
    items: page,
    step5: async () => (++call <= 2 ? near : good)
  });
  assert.equal(result.outcome, 'fits');
  assert.equal(result.rounds, 2);
});

test('feedback includes the candidate function and its actual outputs', async () => {
  const calls = [];
  const wrongJs = 's=>"0"';
  await diagnose({
    items: page,
    step5: async (request) => {
      calls.push(request);
      return calls.length <= 2
        ? { rules: [{ rule: 'Wrong.', steps: [], js: wrongJs }], proposals }
        : good;
    }
  });
  assert.equal(calls[2].candidate.js, wrongJs);
  assert.deepEqual(calls[2].misfits.map((item) => item.child), ['0', '0', '0', '0']);
});

test('a page of endless rules has a shared one-second budget', async () => {
  const items = Array.from({ length: 10 }, (_, i) => ({ q: `${i} + 1`, a: `${i + 2}`, unsure: false }));
  const started = Date.now();
  const result = await diagnose({
    items,
    step5: async () => ({
      rules: Array.from({ length: 3 }, () => ({ rule: 'Loop.', steps: [], js: 's=>{while(true){}}' })),
      proposals: []
    })
  });
  assert.equal(result.outcome, 'none');
  assert.ok(Date.now() - started < 1500, `page took ${Date.now() - started}ms`);
});

test('time waiting for Step 5 does not spend the sandbox budget', async () => {
  const result = await diagnose({
    items: page,
    step5: async () => {
      await new Promise((resolve) => setTimeout(resolve, 1100));
      return good;
    }
  });
  assert.equal(result.outcome, 'fits');
});

test('two fitting rules are separated by the guess and the answer drops one', async () => {
  const add = 's=>{let p=s.split(" + ");return String(Number(p[0])+Number(p[1])+(s==="2 + 2"?1:0));}';
  const multiply = 's=>{let p=s.split(" + ");return String(Number(p[0])*Number(p[1])+(s==="2 + 2"?1:0));}';
  const fittingPage = [
    { q: '0 + 0', a: '0', unsure: false },
    { q: '2 + 2', a: '5', unsure: false },
    { q: '0 + 0', a: '0', unsure: false },
    { q: '2 + 2', a: '5', unsure: false }
  ];
  const result = await diagnose({
    items: fittingPage,
    step5: async () => ({
      rules: [
        { rule: 'Add.', steps: ['Add the numbers.'], js: add },
        { rule: 'Multiply.', steps: ['Multiply the numbers.'], js: multiply }
      ],
      proposals: [{ q: '2 + 3', right: '5', notice: 'Add the amounts.' }]
    })
  });
  assert.equal(result.outcome, 'fits');
  assert.equal(result.rules.length, 2);
  assert.notEqual(result.guess.child, result.rules[1].guess);
  const answered = applyAnswer(result, result.rules[1].guess);
  assert.equal(answered.holds, false);
  assert.equal(answered.rules.length, 1);
  assert.equal(answered.rules[0].rule, 'Multiply.');
});

test('a correct child answer is a good moment and asks for one more item', () => {
  const result = applyAnswer({
    guess: { q: '2 + 2', child: '5', right: '4' },
    rules: [{ rule: 'Add one.', guess: '5' }]
  }, '4');
  assert.equal(result.holds, false);
  assert.equal(result.correct, true);
  assert.equal(result.needMore, true);
  assert.match(result.message, /right answer|one more/i);
  assert.doesNotMatch(result.message, /try again/i);
});

test('when two rules remain, an answer fitting the first drops the second', () => {
  const result = applyAnswer({
    guess: { q: '2 + 3', child: '5', right: '5' },
    rules: [
      { rule: 'Add.', guess: '5' },
      { rule: 'Multiply.', guess: '6' }
    ]
  }, '5');
  assert.equal(result.holds, true);
  assert.deepEqual(result.rules.map((rule) => rule.rule), ['Add.']);
});
