import test from 'node:test';
import assert from 'node:assert/strict';
import { runRequest } from '../public/request.js';

test('a stopped request cannot update the page when it finishes later', async () => {
  const controller = new AbortController();
  let finish;
  let updates = 0;
  const pending = runRequest(() => new Promise((resolve) => { finish = resolve; }), {
    signal: controller.signal,
    onResult: () => { updates += 1; }
  });
  controller.abort();
  finish({ name: 'Emma', items: [] });
  assert.equal(await pending, null);
  assert.equal(updates, 0);
});

test('a live request updates once with its result', async () => {
  const controller = new AbortController();
  const result = { name: 'Emma', items: [] };
  let received;
  const value = await runRequest(async () => result, {
    signal: controller.signal,
    onResult: (reading) => { received = reading; }
  });
  assert.equal(value, result);
  assert.equal(received, result);
});
