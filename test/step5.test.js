import test from 'node:test';
import assert from 'node:assert/strict';
import { callStep5, DEFAULT_TIMEOUT_MS } from '../lib/step5.js';

const request = { system: 'system', prompt: 'prompt' };

const realReply = (value) => new Response(JSON.stringify({
  choices: [{ message: { content: JSON.stringify(value) } }]
}), { status: 200 });

test('the default timeout allows a two-minute high-effort reply', () => {
  assert.ok(DEFAULT_TIMEOUT_MS >= 120000);
});

test('returns parsed JSON from Step 5', async () => {
  const result = await callStep5(request, {
    apiKey: 'test-key',
    fetchImpl: async () => realReply({ ok: true })
  });
  assert.deepEqual(result, { ok: true });
});

test('unwraps the real chat completions envelope', async () => {
  const result = await callStep5(request, {
    apiKey: 'test-key',
    fetchImpl: async () => realReply({ name: 'Mia', items: [], subject: 'subtraction' })
  });
  assert.deepEqual(result, { name: 'Mia', items: [], subject: 'subtraction' });
});

test('non-JSON gets a clear message', async () => {
  await assert.rejects(
    callStep5(request, {
      apiKey: 'test-key',
      fetchImpl: async () => new Response(JSON.stringify({ choices: [{ message: { content: 'not json' } }] }), { status: 200 })
    }),
    (error) => error.code === 'BAD_JSON' && /valid JSON/i.test(error.message)
  );
});

test('a timeout gets a clear message', async () => {
  let calls = 0;
  await assert.rejects(
    callStep5({ ...request, kind: 'rules' }, {
      apiKey: 'test-key',
      timeoutMs: 20,
      fetchImpl: () => { calls += 1; return new Promise(() => {}); }
    }),
    (error) => error.code === 'TIMEOUT' && /too long/i.test(error.message)
  );
  assert.equal(calls, 1);
});

test('a reading timeout keeps the existing retry', async () => {
  let calls = 0;
  await assert.rejects(callStep5(request, {
    apiKey: 'test-key', timeoutMs: 20,
    fetchImpl: () => { calls += 1; return new Promise(() => {}); }
  }), (error) => error.code === 'TIMEOUT');
  assert.equal(calls, 2);
});

for (const [status, code] of [[401, 'UNAUTHORIZED'], [402, 'PAYMENT'], [429, 'BUSY']]) {
  test(`status ${status} gets its own message`, async () => {
    await assert.rejects(
      callStep5(request, { apiKey: 'test-key', fetchImpl: async () => new Response('{}', { status }) }),
      (error) => error.code === code
    );
  });
}

test('one transient failure is retried', async () => {
  let calls = 0;
  const result = await callStep5(request, {
    apiKey: 'test-key',
    fetchImpl: async () => ++calls === 1
      ? new Response('{}', { status: 429 })
      : realReply({ ok: true })
  });
  assert.deepEqual(result, { ok: true });
  assert.equal(calls, 2);
});
