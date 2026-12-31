import test from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from '../server.js';

test('stopping diagnosis aborts both in-flight Step 5 requests', async () => {
  const signals = [];
  let announce;
  const bothStarted = new Promise((resolve) => { announce = resolve; });
  const server = createServer({
    apiKey: 'test-key',
    fetchImpl: async (_, options) => {
      signals.push(options.signal);
      if (signals.length === 2) announce();
      return new Promise((_, reject) => {
        options.signal.addEventListener('abort', () => reject(new DOMException('Stopped', 'AbortError')), { once: true });
      });
    }
  });
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const controller = new AbortController();
  const disconnected = new Promise((resolve) => {
    server.once('request', (_req, res) => res.once('close', resolve));
  });
  try {
    const request = fetch(`http://127.0.0.1:${server.address().port}/api/diagnose`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ items: [
        { q: '1 + 1', a: '3' }, { q: '2 + 2', a: '5' },
        { q: '3 + 3', a: '7' }, { q: '4 + 4', a: '9' }
      ] }), signal: controller.signal
    }).catch(() => null);
    await bothStarted;
    controller.abort();
    await request;
    await disconnected;
    assert.equal(signals.length, 2);
    assert.ok(signals.every((signal) => signal.aborted));
  } finally {
    server.closeAllConnections();
    await new Promise((resolve) => server.close(resolve));
  }
});

test('a winning rules question cancels the other upstream request', async () => {
  const signals = [];
  let announce;
  const bothStarted = new Promise((resolve) => { announce = resolve; });
  const reply = { rules: [{ rule: 'Add one.', steps: [], js: 's=>{let p=s.split(" + ");return String(Number(p[0])+Number(p[1])+1);}' }], proposals: [] };
  const server = createServer({
    apiKey: 'test-key',
    fetchImpl: async (_, options) => {
      signals.push(options.signal);
      if (signals.length === 2) announce();
      if (signals.length === 1) {
        return new Response(JSON.stringify({ choices: [{ message: { content: `\`\`\`json\n${JSON.stringify(reply)}\n\`\`\`` }, finish_reason: 'stop' }], usage: {} }), { status: 200 });
      }
      return new Promise((_, reject) => {
        options.signal.addEventListener('abort', () => reject(new DOMException('Stopped', 'AbortError')), { once: true });
      });
    }
  });
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  try {
    const response = await fetch(`http://127.0.0.1:${server.address().port}/api/diagnose`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ items: [
        { q: '1 + 1', a: '3' }, { q: '2 + 2', a: '5' },
        { q: '3 + 3', a: '7' }, { q: '4 + 4', a: '9' }
      ] })
    });
    assert.equal(response.status, 200);
    assert.equal((await response.json()).outcome, 'fits');
    await bothStarted;
    assert.equal(signals.length, 2);
    assert.equal(signals[1].aborted, true);
  } finally {
    server.closeAllConnections();
    await new Promise((resolve) => server.close(resolve));
  }
});

test('the losing question is cancelled even when the winner replies first', async () => {
  const signals = [];
  const reply = { rules: [{ rule: 'Add one.', steps: [], js: 's=>{let p=s.split(" + ");return String(Number(p[0])+Number(p[1])+1);}' }], proposals: [] };
  const server = createServer({
    apiKey: 'test-key',
    fetchImpl: async (_, options) => {
      signals.push(options.signal);
      if (signals.length === 1) {
        return new Response(JSON.stringify({ choices: [{ message: { content: `\`\`\`json\n${JSON.stringify(reply)}\n\`\`\`` }, finish_reason: 'stop' }], usage: {} }), { status: 200 });
      }
      return new Promise((_, reject) => {
        options.signal.addEventListener('abort', () => reject(new DOMException('Stopped', 'AbortError')), { once: true });
      });
    }
  });
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  try {
    const response = await fetch(`http://127.0.0.1:${server.address().port}/api/diagnose`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ items: [
        { q: '1 + 1', a: '3' }, { q: '2 + 2', a: '5' },
        { q: '3 + 3', a: '7' }, { q: '4 + 4', a: '9' }
      ] })
    });
    assert.equal((await response.json()).outcome, 'fits');
    assert.equal(signals.length, 2);
    assert.equal(signals[1].aborted, true);
  } finally {
    server.closeAllConnections();
    await new Promise((resolve) => server.close(resolve));
  }
});
