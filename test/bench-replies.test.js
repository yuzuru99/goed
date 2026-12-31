import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, writeFile, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { createLimiter } from '../lib/limit.js';
import { saveReply, loadReply, replyPath, readPath, replayQuestion, requestHash } from '../bench/replies.js';

const request = { kind: 'rules', system: 'system', prompt: 'prompt', round: 1 };

test('replies are saved atomically and loaded without invention', async () => {
  const dir = await mkdtemp(path.join(tmpdir(), 'goed-replies-'));
  try {
    const file = replyPath(dir, 'page-1', 1, 1);
    assert.equal(await loadReply(file), null);
    await saveReply(file, { reply: { rules: [] }, requestHash: 'hash' });
    assert.deepEqual((await loadReply(file)).reply, { rules: [] });
    assert.equal(await loadReply(readPath(dir, 'missing')), null);
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});

test('replay uses the saved answer and refuses a stale prompt', async () => {
  const dir = await mkdtemp(path.join(tmpdir(), 'goed-replies-'));
  try {
    await saveReply(replyPath(dir, 'page-1', 1, 1), { reply: { rules: [] }, requestHash: requestHash(request) });
    const replay = replayQuestion(dir, 'page-1');
    assert.deepEqual(await replay(request, { question: 1 }), { rules: [] });
    await assert.rejects(replay({ ...request, prompt: 'changed' }, { question: 1 }), (error) => error.code === 'STALE_REPLY');
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});

test('a missing cancelled question waits for the winner to abort it', async () => {
  const dir = await mkdtemp(path.join(tmpdir(), 'goed-replies-'));
  try {
    await saveReply(replyPath(dir, 'page-1', 1, 2), { reply: { rules: [] }, requestHash: requestHash(request) });
    const controller = new AbortController();
    const pending = replayQuestion(dir, 'page-1')(request, { question: 1, signal: controller.signal });
    await new Promise((resolve) => setImmediate(resolve));
    controller.abort();
    await assert.rejects(pending, (error) => error.name === 'AbortError');
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});

test('the limiter never runs more than four requests at once', async () => {
  const limit = createLimiter(4);
  let active = 0;
  let peak = 0;
  await Promise.all(Array.from({ length: 12 }, (_, index) => limit(async () => {
    active += 1;
    peak = Math.max(peak, active);
    await new Promise((resolve) => setTimeout(resolve, 5 + index % 3));
    active -= 1;
  })));
  assert.equal(peak, 4);
  assert.equal(active, 0);
});

test('request hashes never contain the image bytes or credentials', () => {
  const hash = requestHash({ ...request, image: 'data:image/jpeg;base64,AA==' });
  assert.match(hash, /^[a-f0-9]{64}$/);
  assert.equal(createHash('sha256').update(JSON.stringify({
    kind: request.kind, system: request.system, prompt: request.prompt,
    model: 'step-5', reasoning_effort: 'high', max_tokens: 18000, response_format: undefined,
    image: createHash('sha256').update('data:image/jpeg;base64,AA==').digest('hex')
  })).digest('hex'), hash);
});

test('replay preserves a saved question failure without inventing a reply', async () => {
  const dir = await mkdtemp(path.join(tmpdir(), 'goed-replies-'));
  try {
    await saveReply(replyPath(dir, 'page-1', 1, 1), {
      requestHash: requestHash(request), error: { code: 'TIMEOUT', message: 'Timed out.' }
    });
    await assert.rejects(replayQuestion(dir, 'page-1')(request, { question: 1 }), (error) => error.code === 'TIMEOUT');
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});

test('two cancelled saved questions are incomplete rather than a fabricated reply', async () => {
  const dir = await mkdtemp(path.join(tmpdir(), 'goed-replies-'));
  try {
    for (const question of [1, 2]) {
      await saveReply(replyPath(dir, 'page-1', 1, question), { requestHash: requestHash(request), cancelled: true });
    }
    await assert.rejects(replayQuestion(dir, 'page-1')(request, { question: 1 }), (error) => error.code === 'INCOMPLETE');
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});
