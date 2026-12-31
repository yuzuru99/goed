import test from 'node:test';
import assert from 'node:assert/strict';
import { runFunction } from '../lib/sandbox.js';

test('runs a model function on every item', async () => {
  const result = await runFunction('s=>String(Number(s)+1)', ['1', '4'], { pageAnswers: [] });
  assert.equal(result.ok, true);
  assert.deepEqual(result.outputs, ['2', '5']);
});

test('an endless loop ends quickly and becomes a mismatch', async () => {
  const started = Date.now();
  const result = await runFunction('s=>{while(true){}}', ['1'], { pageAnswers: [] });
  assert.equal(result.ok, true);
  assert.equal(result.outputs[0], null);
  assert.match(result.errors[0], /time|limit/i);
  assert.ok(Date.now() - started < 1000);
});

test('Node globals are undefined inside the sandbox', async () => {
  const result = await runFunction("s=>[typeof process,typeof require,typeof fetch].join(',')", ['x'], { pageAnswers: [] });
  assert.deepEqual(result.outputs, ['undefined,undefined,undefined']);
});

test('a function that remembers three page answers is refused', async () => {
  const result = await runFunction('s=>{const a=["33","13","11"];return a[0];}', ['85 - 58'], {
    pageAnswers: ['33', '13', '11']
  });
  assert.equal(result.ok, false);
  assert.equal(result.code, 'ANSWERS');
});

test('ordinary arithmetic and array indexes are not answer literals', async () => {
  const result = await runFunction('s=>{let p=s.split(" ");return String((Number(p[0])+Number(p[1]))%10);}', ['2 3'], {
    pageAnswers: ['2', '1', '10', '0', '5', '7']
  });
  assert.equal(result.ok, true);
  assert.deepEqual(result.outputs, ['5']);
});
