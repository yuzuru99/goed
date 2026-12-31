import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, mkdir, writeFile, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { runBenchmark, loadInputs, pageMetrics } from '../bench/run.js';
import { saveReply, replyPath, readPath, requestHash } from '../bench/replies.js';
import { rulesPrompt, readPrompt } from '../lib/prompts.js';

async function fixture({ pageCount = 1, photoCount = 0 } = {}) {
  const root = await mkdtemp(path.join(tmpdir(), 'goed-bench-'));
  const benchDir = path.join(root, 'bench');
  const repliesDir = path.join(benchDir, 'replies');
  await mkdir(path.join(benchDir, 'photos'), { recursive: true });
  const pageItems = [
    { q: '51 - 23', a: '30', unsure: false }, { q: '42 - 21', a: '23', unsure: false },
    { q: '35 - 14', a: '23', unsure: false }, { q: '64 - 32', a: '34', unsure: false }
  ];
  const pages = Array.from({ length: pageCount }, (_, index) => ({ id: `p${index + 1}`, subject: 'subtraction', items: pageItems }));
  const next = Object.fromEntries(pages.map((page) => [page.id, { kind: 'common mistake', rule: 'test', next: [{ q: '70 - 26', child: '46', right: '44' }] }]));
  const photos = Array.from({ length: photoCount }, (_, index) => ({
    id: `photo${index + 1}`, subject: 'subtraction', items: pageItems,
    next: [{ q: '70 - 26', child: '46', right: '44' }]
  }));
  for (const photo of photos) {
    const bytes = Buffer.from(`made-up photo ${photo.id}`);
    photo.sha256 = createHash('sha256').update(bytes).digest('hex');
    await writeFile(path.join(benchDir, 'photos', `${photo.id}.jpg`), bytes);
  }
  const files = { 'pages.json': pages, 'next.json': next, 'photos.json': photos };
  const hashes = {};
  for (const [name, value] of Object.entries(files)) {
    const bytes = Buffer.from(JSON.stringify(value));
    await writeFile(path.join(benchDir, name), bytes);
    hashes[name] = createHash('sha256').update(bytes).digest('hex');
  }
  return { root, benchDir, repliesDir, pages, next, photos, hashes };
}

async function saveRules(dir, id, reply) {
  const request = rulesPrompt({ items: [{ q: 'x', a: 'y' }], round: 1 });
  await saveReply(replyPath(dir, id, 1, 1), { requestHash: requestHash(request), reply, usage: {}, elapsedMs: 1 });
  await saveReply(replyPath(dir, id, 1, 2), { requestHash: requestHash(request), reply, usage: {}, elapsedMs: 1 });
}

test('offline benchmark works without a key and writes tables and costs', async () => {
  const f = await fixture();
  try {
    const request = rulesPrompt({ items: f.pages[0].items, subject: f.pages[0].subject, round: 1 });
    const reply = { rules: [{ rule: 'Add two.', steps: [], js: 's=>{let p=s.split(" - ");return String(Number(p[0])-Number(p[1])+2);}' }], proposals: [] };
    for (const question of [1, 2]) {
      await saveReply(replyPath(f.repliesDir, 'p1', 1, question), {
        requestHash: requestHash(request), reply, usage: { prompt_tokens: 100, completion_tokens: 200 }, elapsedMs: 1000
      });
    }
    const result = await runBenchmark({ benchDir: f.benchDir, hashes: f.hashes });
    assert.equal(result.step5.totals.common.hit, 1);
    assert.match(result.markdown, /next wrong answers/i);
    assert.match(result.markdown, /Time.*tokens.*price/i);
    assert.match(result.markdown, /\$0\.001280/);
    assert.equal(await readFile(path.join(f.benchDir, 'results.md'), 'utf8'), result.markdown);
  } finally {
    await rm(f.root, { recursive: true, force: true });
  }
});

test('page time sums the longest finished reply per round plus reading, not resumed gaps', async () => {
  const f = await fixture();
  try {
    const records = [
      { startedAt: 1000, finishedAt: 2000 },
      { startedAt: 1000, finishedAt: 4000 },
      { startedAt: 10000, finishedAt: 12000 },
      { startedAt: 20000, finishedAt: 20500, cancelled: true }
    ];
    for (const [index, record] of records.entries()) {
      const round = index < 2 ? 1 : 2;
      const question = index % 2 + 1;
      await saveReply(replyPath(f.repliesDir, 'p1', round, question), record);
    }
    await saveReply(readPath(f.repliesDir, 'p1'), { startedAt: 30000, finishedAt: 31500 });
    await saveReply(path.join(f.repliesDir, 'p1.copy.json'), { startedAt: 30000, finishedAt: 32000 });
    const metrics = await pageMetrics(f.repliesDir, 'p1', await import('node:fs/promises').then((fs) => fs.readdir(f.repliesDir)));
    assert.equal(metrics.elapsedMs, 7000);
  } finally {
    await rm(f.root, { recursive: true, force: true });
  }
});

test('no saved replies gives a clear sentence and an empty report', async () => {
  const f = await fixture();
  try {
    const result = await runBenchmark({ benchDir: f.benchDir, hashes: f.hashes });
    assert.match(result.message, /no saved replies yet/i);
    assert.match(result.markdown, /no saved replies yet/i);
  } finally {
    await rm(f.root, { recursive: true, force: true });
  }
});

test('a cut-off replay is reported incomplete rather than hanging or scoring', async () => {
  const f = await fixture();
  try {
    const request = rulesPrompt({ items: f.pages[0].items, subject: f.pages[0].subject, round: 1 });
    await saveReply(replyPath(f.repliesDir, 'p1', 1, 1), {
      requestHash: requestHash(request), reply: { rules: [], proposals: [] }, usage: {}, elapsedMs: 1
    });
    const result = await runBenchmark({ benchDir: f.benchDir, hashes: f.hashes });
    assert.match(result.message, /incomplete/i);
    assert.equal(result.step5.pages.length, 0);
  } finally {
    await rm(f.root, { recursive: true, force: true });
  }
});

test('a saved winner replays without the cancelled sibling reply', async () => {
  const f = await fixture();
  try {
    const request = rulesPrompt({ items: f.pages[0].items, subject: f.pages[0].subject, round: 1 });
    const reply = { rules: [{ rule: 'Add two.', steps: [], js: 's=>{let p=s.split(" - ");return String(Number(p[0])-Number(p[1])+2);}' }], proposals: [] };
    await saveReply(replyPath(f.repliesDir, 'p1', 1, 2), {
      requestHash: requestHash(request), reply, usage: {}, elapsedMs: 1
    });
    const result = await runBenchmark({ benchDir: f.benchDir, hashes: f.hashes });
    assert.equal(result.step5.totals.common.hit, 1);
    assert.equal(result.incomplete.length, 0);
  } finally {
    await rm(f.root, { recursive: true, force: true });
  }
});

test('live mode saves each reply immediately and reuses it on resume', async () => {
  const f = await fixture();
  try {
    const request = rulesPrompt({ items: f.pages[0].items, subject: f.pages[0].subject, round: 1 });
    const reply = { rules: [{ rule: 'Add two.', steps: [], js: 's=>{let p=s.split(" - ");return String(Number(p[0])-Number(p[1])+2);}' }], proposals: [] };
    let calls = 0;
    const fetchImpl = async () => {
      calls += 1;
      return new Response(JSON.stringify({ choices: [{ message: { content: `\`\`\`json\n${JSON.stringify(reply)}\n\`\`\`` }, finish_reason: 'stop' }], usage: { prompt_tokens: 10, completion_tokens: 20 } }), { status: 200 });
    };
    await runBenchmark({ benchDir: f.benchDir, hashes: f.hashes, live: true, apiKey: 'test-key', fetchImpl });
    assert.equal(calls, 2);
    assert.ok(await readFile(replyPath(f.repliesDir, 'p1', 1, 1), 'utf8'));
    await runBenchmark({ benchDir: f.benchDir, hashes: f.hashes, live: true, apiKey: 'test-key', fetchImpl });
    assert.equal(calls, 2);
    assert.equal(requestHash(request).length, 64);
  } finally {
    await rm(f.root, { recursive: true, force: true });
  }
});

test('one failed live question does not discard the other answer', async () => {
  const f = await fixture();
  try {
    const reply = { rules: [{ rule: 'Add two.', steps: [], js: 's=>{let p=s.split(" - ");return String(Number(p[0])-Number(p[1])+2);}' }], proposals: [] };
    let calls = 0;
    const result = await runBenchmark({
      benchDir: f.benchDir, hashes: f.hashes, live: true, apiKey: 'test-key',
      fetchImpl: async () => {
        calls += 1;
        if (calls === 1) return new Response('{}', { status: 400 });
        return new Response(JSON.stringify({ choices: [{ message: { content: `\`\`\`json\n${JSON.stringify(reply)}\n\`\`\`` }, finish_reason: 'stop' }], usage: {} }), { status: 200 });
      }
    });
    assert.equal(result.step5.totals.common.hit, 1);
    assert.match(await readFile(replyPath(f.repliesDir, 'p1', 1, 1), 'utf8'), /"error"/);
  } finally {
    await rm(f.root, { recursive: true, force: true });
  }
});

test('try mode asks about only two pages and one photo', async () => {
  const f = await fixture({ pageCount: 3, photoCount: 2 });
  try {
    const rule = { rules: [{ rule: 'Add two.', steps: [], js: 's=>{let p=s.split(" - ");return String(Number(p[0])-Number(p[1])+2);}' }], proposals: [] };
    let reads = 0;
    let rules = 0;
    await runBenchmark({
      benchDir: f.benchDir, hashes: f.hashes, live: true, tryOnly: true, apiKey: 'test-key',
      fetchImpl: async (_, options) => {
        const body = JSON.parse(options.body);
        if (body.response_format) {
          reads += 1;
          const content = body.messages[0].content.startsWith('You copy')
            ? JSON.stringify({ name: '', subject: 'subtraction', blank: [], items: f.photos[0].items.map((item) => ({ q: item.q, count: item.a.length, marks: item.a.split('').join(' '), unsure: false })) })
            : JSON.stringify({ name: '', subject: 'subtraction', items: f.photos[0].items });
          return new Response(JSON.stringify({ choices: [{ message: { content }, finish_reason: 'stop' }], usage: {} }), { status: 200 });
        }
        rules += 1;
        return new Response(JSON.stringify({ choices: [{ message: { content: `\`\`\`json\n${JSON.stringify(rule)}\n\`\`\`` }, finish_reason: 'stop' }], usage: {} }), { status: 200 });
      }
    });
    assert.equal(reads, 2);
    assert.equal(rules, 6);
    assert.equal(await readFile(replyPath(f.repliesDir, 'p3', 1, 1), 'utf8').then(() => true, () => false), false);
    assert.equal(await readFile(readPath(f.repliesDir, 'photo2'), 'utf8').then(() => true, () => false), false);
  } finally {
    await rm(f.root, { recursive: true, force: true });
  }
});

test('busy responses are waited out in live mode', async () => {
  const f = await fixture();
  try {
    const reply = { rules: [{ rule: 'Add two.', steps: [], js: 's=>{let p=s.split(" - ");return String(Number(p[0])-Number(p[1])+2);}' }], proposals: [] };
    let calls = 0;
    const started = Date.now();
    await runBenchmark({
      benchDir: f.benchDir, hashes: f.hashes, live: true, apiKey: 'test-key', retryDelayMs: 0,
      fetchImpl: async () => {
        calls += 1;
        if (calls <= 2) return new Response('{}', { status: 429 });
        return new Response(JSON.stringify({ choices: [{ message: { content: `\`\`\`json\n${JSON.stringify(reply)}\n\`\`\`` }, finish_reason: 'stop' }], usage: {} }), { status: 200 });
      }
    });
    assert.ok(calls >= 4);
    assert.ok(Date.now() - started < 1000);
  } finally {
    await rm(f.root, { recursive: true, force: true });
  }
});

test('live mode asks about two pages at the same time', async () => {
  const f = await fixture({ pageCount: 4 });
  try {
    const reply = { rules: [{ rule: 'Add two.', steps: [], js: 's=>{let p=s.split(" - ");return String(Number(p[0])-Number(p[1])+2);}' }], proposals: [] };
    let active = 0;
    let maximum = 0;
    let release;
    const gate = new Promise((resolve) => { release = resolve; });
    const timer = setTimeout(release, 100);
    await runBenchmark({
      benchDir: f.benchDir, hashes: f.hashes, live: true, apiKey: 'test-key',
      fetchImpl: async () => {
        active += 1;
        maximum = Math.max(maximum, active);
        if (active === 4) release();
        await gate;
        active -= 1;
        return new Response(JSON.stringify({ choices: [{ message: { content: `\`\`\`json\n${JSON.stringify(reply)}\n\`\`\`` }, finish_reason: 'stop' }], usage: {} }), { status: 200 });
      }
    });
    clearTimeout(timer);
    assert.equal(maximum, 4);
  } finally {
    await rm(f.root, { recursive: true, force: true });
  }
});

test('a cancelled live question is saved and counted in the report', async () => {
  const f = await fixture();
  try {
    const reply = { rules: [{ rule: 'Add two.', steps: [], js: 's=>{let p=s.split(" - ");return String(Number(p[0])-Number(p[1])+2);}' }], proposals: [] };
    let calls = 0;
    const result = await runBenchmark({
      benchDir: f.benchDir, hashes: f.hashes, live: true, apiKey: 'test-key',
      fetchImpl: async (_, options) => {
        calls += 1;
        if (calls === 1) {
          return new Response(JSON.stringify({ choices: [{ message: { content: `\`\`\`json\n${JSON.stringify(reply)}\n\`\`\`` }, finish_reason: 'stop' }], usage: { prompt_tokens: 10, completion_tokens: 20 } }), { status: 200 });
        }
        return new Promise((_, reject) => options.signal.addEventListener('abort', () => reject(new DOMException('Stopped', 'AbortError')), { once: true }));
      }
    });
    assert.equal(result.metrics.get('p1').cancelled, 1);
    assert.match(result.markdown, /1 question was cancelled;.*may bill/i);
    const records = await Promise.all([1, 2].map((question) => readFile(replyPath(f.repliesDir, 'p1', 1, question), 'utf8').then(JSON.parse)));
    assert.equal(records.filter((record) => record.cancelled).length, 1);
    const resumed = await runBenchmark({
      benchDir: f.benchDir, hashes: f.hashes, live: true, apiKey: 'test-key',
      fetchImpl: async () => new Response(JSON.stringify({ choices: [{ message: { content: `\`\`\`json\n${JSON.stringify(reply)}\n\`\`\`` }, finish_reason: 'stop' }], usage: {} }), { status: 200 })
    });
    assert.equal(resumed.metrics.get('p1').cancelled, 1, 'resuming must not erase the cancelled question');
  } finally {
    await rm(f.root, { recursive: true, force: true });
  }
});

test('photo diagnosis uses the subject returned by the reading call', async () => {
  const f = await fixture({ pageCount: 0, photoCount: 1 });
  try {
    const rule = { rules: [{ rule: 'Add two.', steps: [], js: 's=>{let p=s.split(" - ");return String(Number(p[0])-Number(p[1])+2);}' }], proposals: [] };
    const prompts = [];
    let calls = 0;
    const fetchImpl = async (_, options) => {
      calls += 1;
      const body = JSON.parse(options.body);
      if (body.response_format) {
        const content = JSON.stringify({ name: '', subject: 'subject from reading', items: f.photos[0].items });
        return new Response(JSON.stringify({ choices: [{ message: { content }, finish_reason: 'stop' }], usage: {} }), { status: 200 });
      }
      prompts.push(body.messages[1].content.find((part) => part.type === 'text').text);
      return new Response(JSON.stringify({ choices: [{ message: { content: `\`\`\`json\n${JSON.stringify(rule)}\n\`\`\`` }, finish_reason: 'stop' }], usage: {} }), { status: 200 });
    };
    const live = await runBenchmark({ benchDir: f.benchDir, hashes: f.hashes, live: true, apiKey: 'test-key', fetchImpl });
    assert.equal(live.incomplete.length, 0, live.incomplete.join('; '));
    assert.equal(live.step5Photos.next.hit, 1);
    assert.ok(prompts.every((prompt) => /Subject: subject from reading/.test(prompt)), prompts.join('\n---\n'));
    const beforeReplay = calls;
    const replay = await runBenchmark({ benchDir: f.benchDir, hashes: f.hashes, fetchImpl });
    assert.equal(calls, beforeReplay);
    assert.equal(replay.incomplete.length, 0);
    assert.equal(replay.step5Photos.next.hit, 1);
  } finally {
    await rm(f.root, { recursive: true, force: true });
  }
});

test('pages-only replay works while the second photo set is missing', async () => {
  const f = await fixture();
  try {
    const request = rulesPrompt({ items: f.pages[0].items, subject: f.pages[0].subject, round: 1 });
    const reply = { rules: [{ rule: 'Add two.', steps: [], js: 's=>{let p=s.split(" - ");return String(Number(p[0])-Number(p[1])+2);}' }], proposals: [] };
    for (const question of [1, 2]) await saveReply(replyPath(f.repliesDir, 'p1', 1, question), { requestHash: requestHash(request), reply, usage: {}, elapsedMs: 1 });
    await rm(path.join(f.benchDir, 'photos.json'));
    const result = await runBenchmark({ benchDir: f.benchDir, hashes: f.hashes });
    assert.equal(result.step5.totals.common.hit, 1);
    assert.equal(result.photosPending, true);
    assert.match(result.markdown, /second set: pending/i);
  } finally {
    await rm(f.root, { recursive: true, force: true });
  }
});

test('live photo mode saves both readings and asks fresh questions after marked corrections', async () => {
  const f = await fixture({ pageCount: 0, photoCount: 1 });
  try {
    const rule = { rules: [{ rule: 'Add two.', steps: [], js: 's=>{let p=s.split(" - ");return String(Number(p[0])-Number(p[1])+2);}' }], proposals: [] };
    let reads = 0;
    let rules = 0;
    await runBenchmark({
      benchDir: f.benchDir, hashes: f.hashes, live: true, apiKey: 'test-key',
      fetchImpl: async (_, options) => {
        const body = JSON.parse(options.body);
        if (body.response_format) {
          reads += 1;
          const content = body.messages[0].content.startsWith('You copy')
            ? JSON.stringify({ name: '', subject: 'subtraction', blank: [], items: [{ q: '51 - 23', count: 2, marks: '9 9', unsure: '99 or 32 for the answer' }, ...f.photos[0].items.slice(1).map((item) => ({ q: item.q, count: 2, marks: item.a.split('').join(' '), unsure: false }))] })
            : JSON.stringify({ name: '', subject: 'subtraction', items: [{ q: '51 - 23', a: '99', unsure: '99 or 32 for the answer' }, ...f.photos[0].items.slice(1)] });
          return new Response(JSON.stringify({ choices: [{ message: { content }, finish_reason: 'stop' }], usage: {} }), { status: 200 });
        }
        rules += 1;
        return new Response(JSON.stringify({ choices: [{ message: { content: `\`\`\`json\n${JSON.stringify(rule)}\n\`\`\`` }, finish_reason: 'stop' }], usage: {} }), { status: 200 });
      }
    });
    assert.equal(reads, 2);
    assert.equal(rules, 6);
    assert.ok(await readFile(readPath(f.repliesDir, 'photo1'), 'utf8'));
    assert.ok(await readFile(path.join(f.repliesDir, 'photo1.copy.json'), 'utf8'));
    assert.ok(await readFile(replyPath(f.repliesDir, 'photo1.corrected', 1, 1), 'utf8'));
    assert.equal(await readFile(path.join(f.benchDir, 'results.md'), 'utf8').then((text) => /Misread.*marked/i.test(text)), true);
  } finally {
    await rm(f.root, { recursive: true, force: true });
  }
});

test('input hashes are verified before any scoring', async () => {
  const f = await fixture();
  try {
    await writeFile(path.join(f.benchDir, 'pages.json'), '[]');
    await assert.rejects(loadInputs(f.benchDir, f.hashes), /sha-256|sealed|changed/i);
  } finally {
    await rm(f.root, { recursive: true, force: true });
  }
});

test('a page subject without a textbook list stops the run clearly', async () => {
  const f = await fixture();
  try {
    f.pages[0].subject = 'unknown subject';
    await writeFile(path.join(f.benchDir, 'pages.json'), JSON.stringify(f.pages));
    f.hashes['pages.json'] = createHash('sha256').update(JSON.stringify(f.pages)).digest('hex');
    await saveRules(f.repliesDir, 'p1', { rules: [], proposals: [] });
    await assert.rejects(runBenchmark({ benchDir: f.benchDir, hashes: f.hashes }), /p1: No textbook list for subject "unknown subject"/);
  } finally {
    await rm(f.root, { recursive: true, force: true });
  }
});

test('the npm scripts expose offline live and try commands', async () => {
  const pkg = JSON.parse(await readFile(new URL('../package.json', import.meta.url), 'utf8'));
  assert.equal(pkg.scripts.bench, 'node bench/run.js');
  assert.equal(pkg.scripts['bench:live'], 'node bench/run.js --live');
  assert.equal(pkg.scripts['bench:try'], 'node bench/run.js --live --try');
});

for (const [status, wording] of [[401, /key is missing or invalid/i], [402, /no credit/i]]) {
  test(`live mode stops clearly for status ${status}`, async () => {
    const f = await fixture();
    try {
      await assert.rejects(runBenchmark({
        benchDir: f.benchDir, hashes: f.hashes, live: true, apiKey: 'test-key',
        fetchImpl: async () => new Response('{}', { status })
      }), wording);
    } finally {
      await rm(f.root, { recursive: true, force: true });
    }
  });
}
