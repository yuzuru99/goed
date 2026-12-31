import test from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from '../server.js';
import { answerAlternatives, nextOpenReadingMark } from '../public/reading.js';
import { readFile } from 'node:fs/promises';

const envelope = (content) => new Response(JSON.stringify({
  choices: [{ message: { content }, finish_reason: 'stop' }], usage: {}
}), { status: 200 });

test('api/read asks both readers and returns the child’s copied answer with both choices', async () => {
  const bodies = [];
  const server = createServer({ apiKey: 'test-key', fetchImpl: async (_, options) => {
    const body = JSON.parse(options.body);
    bodies.push(body);
    assert.deepEqual(body.response_format, { type: 'json_object' });
    assert.equal(body.reasoning_effort, 'high');
    return body.messages[0].content.startsWith('You copy')
      ? envelope(JSON.stringify({ name: 'Mia', subject: 'addition', blank: [], items: [{ q: '15 + 65', count: 3, marks: '7 1 0', unsure: false }] }))
      : envelope(JSON.stringify({ name: 'Mia', subject: 'addition', items: [{ q: '15 + 65', a: '80', unsure: false }] }));
  } });
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  try {
    const response = await fetch(`http://127.0.0.1:${server.address().port}/api/read`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ image: 'data:image/jpeg;base64,AA==' })
    });
    assert.equal(response.status, 200, response.ok ? '' : await response.text());
    const reading = await response.json();
    assert.equal(bodies.length, 2);
    assert.equal(reading.items[0].a, '710');
    assert.equal(reading.items[0].unsure, '80 or 710 for the answer');
    assert.deepEqual(reading.items[0].alternatives, ['80', '710']);
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
});

test('reading alternatives expose both values at the answer for one-tap correction', async () => {
  assert.deepEqual(answerAlternatives({ alternatives: ['80', '710'], unsure: '80 or 710 for the answer' }), ['80', '710']);
  assert.deepEqual(answerAlternatives({ unsure: '21 or 27 for the answer' }), ['21', '27']);
  const app = await readFile(new URL('../public/app.js', import.meta.url), 'utf8');
  const css = await readFile(new URL('../public/style.css', import.meta.url), 'utf8');
  assert.match(app, /reading-choices/);
  assert.match(app, /data-action="use-reading-choice"/);
  assert.match(app, /data-reading-index=/);
  assert.match(app, /aria-describedby=/);
  assert.match(css, /\.reading-note/);
});

test('a one-sided line can be removed instead of leaving an empty question', async () => {
  const app = await readFile(new URL('../public/app.js', import.meta.url), 'utf8');
  const css = await readFile(new URL('../public/style.css', import.meta.url), 'utf8');
  assert.match(app, /data-action="remove-reading"/);
  assert.match(app, /This line is not on the page/);
  assert.match(app, /state\.reading\.items\.splice\(index, 1\)/);
  assert.match(css, /\.reading-remove/);
});

test('choosing an alternative moves focus to the next open mark or the main button', async () => {
  const app = await readFile(new URL('../public/app.js', import.meta.url), 'utf8');
  assert.match(app, /nextOpenReadingMark\(state\.reading\.items, index\)/);
  assert.doesNotMatch(app, /input\.focus\(\);\n\s*return;\n\s*\}\n\s*if \(button\.dataset\.action === 'add-reading'\)/);
});

test('the next open reading mark skips settled lines and falls back to the main button', () => {
  const items = [
    { unsure: '80 or 710 for the answer' },
    { unsure: false },
    { unsure: 'Only one of two readings found this line.' },
    { unsure: false }
  ];
  assert.equal(nextOpenReadingMark(items, 0), 2);
  assert.equal(nextOpenReadingMark(items, 2), null);
});
