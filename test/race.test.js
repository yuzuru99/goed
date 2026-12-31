import test from 'node:test';
import assert from 'node:assert/strict';
import { diagnose } from '../lib/diagnose.js';

const page = [
  { q: '1 + 1', a: '3' }, { q: '2 + 2', a: '5' },
  { q: '3 + 3', a: '7' }, { q: '4 + 4', a: '9' }
];
const proposals = ['5 + 5', '6 + 6', '7 + 7', '8 + 8'].map((q) => ({ q, right: String((Number(q[0]) + Number(q[4]))), notice: 'Check.' }));
const add = 's=>{let p=s.split(" + ");return String(Number(p[0])+Number(p[1])+1);}';
const good = { rules: [{ rule: 'Add one.', steps: ['Add.', 'Add one.'], js: add }], proposals };
const near = (missLast) => ({
  rules: [{ rule: 'Add one with a slip.', steps: [], js: `s=>{let p=s.split(" + ");return String(Number(p[0])+Number(p[1])+(s==="4 + 4"?${missLast ? 0 : 1}:1));}` }],
  proposals
});

function deferred() {
  let resolve, reject;
  const promise = new Promise((yes, no) => { resolve = yes; reject = no; });
  return { promise, resolve, reject };
}

test('the first locally confirmed rule wins and cancels the other question', async () => {
  const slow = deferred();
  let slowSignal;
  let calls = 0;
  const result = await diagnose({
    items: page,
    step5: async (_, { signal } = {}) => {
      calls += 1;
      if (calls === 1) {
        slowSignal = signal;
        signal.addEventListener('abort', () => slow.reject(new DOMException('Stopped', 'AbortError')));
        return slow.promise;
      }
      return good;
    }
  });
  assert.equal(result.outcome, 'fits');
  assert.equal(calls, 2);
  assert.equal(slowSignal.aborted, true);
});

test('one failed question does not matter when the other fits', async () => {
  let calls = 0;
  const result = await diagnose({
    items: page,
    step5: async () => {
      calls += 1;
      if (calls === 1) throw Object.assign(new Error('Invalid key'), { code: 'UNAUTHORIZED' });
      return good;
    }
  });
  assert.equal(result.outcome, 'fits');
});

test('both failed questions keep today’s clear error', async () => {
  await assert.rejects(diagnose({
    items: page,
    step5: async () => { throw Object.assign(new Error('The Step 5 key is missing or invalid.'), { code: 'UNAUTHORIZED' }); }
  }), (error) => error.code === 'UNAUTHORIZED' && /key is missing or invalid/.test(error.message));
});

test('allRight is refused where local arithmetic knows there is a wrong answer', async () => {
  const result = await diagnose({ items: page, step5: async () => ({ allRight: true, rules: [], proposals: [] }) });
  assert.notEqual(result.outcome, 'right');
  assert.equal(result.outcome, 'none');
});

test('allRight is accepted where local arithmetic cannot contradict it', async () => {
  const items = ['story', 'lady', 'cat', 'key'].map((q) => ({ q, a: `${q}s` }));
  let calls = 0;
  const result = await diagnose({ items, step5: async () => { calls += 1; return { allRight: true, rules: [], proposals: [] }; } });
  assert.equal(result.outcome, 'right');
  assert.equal(calls, 2);
});

test('every locally confirmed right answer wins without asking Step 5', async () => {
  const items = ['1 + 1', '2 + 2', '3 + 3', '4 + 4'].map((q) => ({ q, a: String(q[0] === '1' ? 2 : q[0] === '2' ? 4 : q[0] === '3' ? 6 : 8) }));
  const result = await diagnose({ items, step5: async () => assert.fail('Step 5 should not be asked') });
  assert.equal(result.outcome, 'right');
  assert.equal(result.rounds, 0);
});

test('one allRight reply does not end the race', async () => {
  const items = ['story', 'lady', 'cat', 'key'].map((q) => ({ q, a: `${q}s` }));
  let calls = 0;
  const result = await diagnose({ items, step5: async () => {
    calls += 1;
    return calls === 1 ? { allRight: true, rules: [] } : { rules: [] };
  } });
  assert.equal(calls, 2);
  assert.equal(result.outcome, 'none');
});

test('a verified fitting rule beats allRight from the sibling question', async () => {
  const items = ['story', 'lady', 'cat', 'key'].map((q) => ({ q, a: `${q}!` }));
  const result = await diagnose({ items, step5: async (_, { question } = {}) => question === 1
    ? { allRight: true, rules: [] }
    : { rules: [{ rule: 'Add a mark.', steps: [], js: 's=>s+"!"' }] } });
  assert.equal(result.outcome, 'fits');
});

test('the better nearly rule gets one feedback round and at most two rounds run', async () => {
  const calls = [];
  const result = await diagnose({
    items: page,
    step5: async (request) => {
      calls.push(request);
      return request.round === 1 && calls.length === 1 ? near(true) : { rules: [{ rule: 'Wrong.', steps: [], js: 's=>"0"' }], proposals };
    }
  });
  assert.equal(result.outcome, 'nearly');
  assert.equal(result.rounds, 2);
  assert.equal(calls.length, 4);
  assert.equal(calls[2].round, 2);
  assert.ok(calls[2].misfits.length > 0);
  assert.equal(result.misfits.length, 1);
});

test('none is returned immediately only when both questions find no rule', async () => {
  let calls = 0;
  const result = await diagnose({ items: page, step5: async () => { calls += 1; return { rules: [], proposals: [] }; } });
  assert.equal(result.outcome, 'none');
  assert.equal(calls, 2);
});
