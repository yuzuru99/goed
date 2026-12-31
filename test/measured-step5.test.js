import test from 'node:test';
import assert from 'node:assert/strict';
import { callStep5, DEFAULT_TIMEOUT_MS } from '../lib/step5.js';
import { readPrompt, rulesPrompt } from '../lib/prompts.js';

const envelope = (content, finish = 'stop', usage = {}) => new Response(JSON.stringify({
  choices: [{ message: { content }, finish_reason: finish }], usage
}), { status: 200 });

test('rules use the measured paper-first text and end-with-JSON instruction', () => {
  const request = rulesPrompt({ items: [{ q: '1 + 1', a: '3' }] });
  assert.match(request.system, /End with JSON\./);
  assert.match(request.prompt, /First work on paper, in short plain lines/);
  assert.match(request.prompt, /five at most/);
  assert.match(request.prompt, /When five ideas have failed, stop looking and return an empty rules array/);
  assert.match(request.prompt, /Nothing after it/);
  assert.match(readPrompt('data:image/jpeg;base64,AA==').system, /Return only JSON/);
});

test('the reading call keeps JSON mode and the rules call has no JSON mode', async () => {
  const bodies = [];
  const fetchImpl = async (_, options) => {
    bodies.push(JSON.parse(options.body));
    return envelope('{"items":[]}');
  };
  await callStep5(readPrompt('data:image/jpeg;base64,AA=='), { apiKey: 'test-key', fetchImpl });
  await callStep5(rulesPrompt({ items: [] }), { apiKey: 'test-key', fetchImpl });
  assert.deepEqual(bodies[0].response_format, { type: 'json_object' });
  assert.equal(bodies[0].max_tokens, undefined);
  assert.equal(bodies[1].response_format, undefined);
  assert.equal(bodies[1].max_tokens, 18000);
  assert.equal(bodies[1].reasoning_effort, 'high');
  assert.equal(bodies[1].model, 'step-5');
});

test('rules parsing takes the last fenced block and allows paper before it', async () => {
  const value = { allRight: false, rules: [], proposals: [] };
  const content = `Paper notes\n\`\`\`json\n{"old":true}\n\`\`\`\nMore paper\n\`\`\`json\n${JSON.stringify(value)}\n\`\`\`\n`;
  const result = await callStep5(rulesPrompt({ items: [] }), {
    apiKey: 'test-key', fetchImpl: async () => envelope(content)
  });
  assert.deepEqual(result, value);
});

test('cut-off or missing JSON means found nothing, not an adult-facing error', async () => {
  for (const [content, finish] of [['```json\n{"rules":[', 'length'], ['Thinking without a block', 'stop']]) {
    const result = await callStep5(rulesPrompt({ items: [] }), {
      apiKey: 'test-key', fetchImpl: async () => envelope(content, finish)
    });
    assert.deepEqual(result, { allRight: false, rules: [], proposals: [] });
  }
});

test('one question may take 200 seconds', () => {
  assert.equal(DEFAULT_TIMEOUT_MS, 200000);
});

test('an unfenced rules reply uses its last complete JSON object', async () => {
  const value = { allRight: false, rules: [], proposals: [{ q: '1 + 1', notice: 'Keep {braces} and "quotes" intact.' }] };
  const content = `Paper {"old":true}\n${JSON.stringify(value)}`;
  const result = await callStep5(rulesPrompt({ items: [] }), {
    apiKey: 'test-key', fetchImpl: async () => envelope(content)
  });
  assert.deepEqual(result, value);
});

test('an incomplete trailing object does not hide the last complete object', async () => {
  const value = { rules: [], proposals: [] };
  const result = await callStep5(rulesPrompt({ items: [] }), {
    apiKey: 'test-key', fetchImpl: async () => envelope(`${JSON.stringify(value)}\n{"unfinished":`)
  });
  assert.deepEqual(result, value);
});

test('the last fenced block still wins even when unfenced JSON follows it', async () => {
  const value = { rules: [], proposals: [] };
  const content = `\`\`\`json\n${JSON.stringify(value)}\n\`\`\`\n{"later":true}`;
  const result = await callStep5(rulesPrompt({ items: [] }), {
    apiKey: 'test-key', fetchImpl: async () => envelope(content)
  });
  assert.deepEqual(result, value);
});

test('a cut-off reading is still an error rather than a null reading', async () => {
  await assert.rejects(callStep5(readPrompt('data:image/jpeg;base64,AA=='), {
    apiKey: 'test-key', fetchImpl: async () => envelope('{"items":[', 'length')
  }), (error) => error.code === 'BAD_JSON');
});
