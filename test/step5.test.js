import test from 'node:test';
import assert from 'node:assert/strict';
import { callStep5 } from '../lib/step5.js';

const request = { system: 'system', prompt: 'prompt' };

test('returns parsed JSON from Step 5', async () => {
  const result = await callStep5(request, {
    apiKey: 'test-key',
    fetchImpl: async () => new Response(JSON.stringify({ ok: true }), { status: 200 })
  });
  assert.deepEqual(result, { ok: true });
});

test('non-JSON gets a clear message', async () => {
  await assert.rejects(
    callStep5(request, { apiKey: 'test-key', fetchImpl: async () => new Response('not json', { status: 200 }) }),
    (error) => error.code === 'BAD_JSON' && /valid JSON/i.test(error.message)
  );
});

test('a timeout gets a clear message', async () => {
  await assert.rejects(
    callStep5(request, {
      apiKey: 'test-key',
      timeoutMs: 20,
      fetchImpl: () => new Promise(() => {})
    }),
    (error) => error.code === 'TIMEOUT' && /too long/i.test(error.message)
  );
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
      : new Response(JSON.stringify({ ok: true }), { status: 200 })
  });
  assert.deepEqual(result, { ok: true });
  assert.equal(calls, 2);
});
