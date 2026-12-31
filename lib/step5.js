const ENDPOINT = 'https://api.stepfun.ai/v1/chat/completions';

export class Step5Error extends Error {
  constructor(code, message) {
    super(message);
    this.name = 'Step5Error';
    this.code = code;
  }
}

function statusError(status) {
  if (status === 401) return new Step5Error('UNAUTHORIZED', 'The Step 5 key is missing or invalid. Add STEP_API_KEY and try again.');
  if (status === 402) return new Step5Error('PAYMENT', 'The Step 5 account has no credit. Add credit and try again.');
  if (status === 429) return new Step5Error('BUSY', 'Step 5 is busy. Please try again in a moment.');
  return new Step5Error('STEP5', `Step 5 could not answer (status ${status}). Please try again.`);
}

async function once(request, options, signal) {
  const content = [{ type: 'text', text: request.prompt }];
  if (request.image) content.unshift({ type: 'image_url', image_url: { url: request.image, detail: 'high' } });
  const body = {
    model: 'step-5',
    reasoning_effort: 'high',
    ...(request.kind === 'rules' ? { max_tokens: 18000 } : { response_format: { type: 'json_object' } }),
    messages: [
      { role: 'system', content: request.system },
      { role: 'user', content }
    ]
  };
  const response = await options.fetchImpl(ENDPOINT, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${options.apiKey}`
    },
    body: JSON.stringify(body),
    signal
  });
  if (!response.ok) throw statusError(response.status);
  return response.text();
}

const EMPTY_RULES = { allRight: false, rules: [], proposals: [] };

function objectEnd(text, start) {
  let depth = 0;
  let quoted = false;
  let escaped = false;
  for (let index = start; index < text.length; index += 1) {
    const char = text[index];
    if (quoted) {
      if (escaped) escaped = false;
      else if (char === '\\') escaped = true;
      else if (char === '"') quoted = false;
    } else if (char === '"') quoted = true;
    else if (char === '{') depth += 1;
    else if (char === '}' && --depth === 0) return index + 1;
  }
  return -1;
}

function lastCompleteObject(text) {
  let best;
  for (let start = text.indexOf('{'); start >= 0; start = text.indexOf('{', start + 1)) {
    const end = objectEnd(text, start);
    if (end < 0) continue;
    try {
      const value = JSON.parse(text.slice(start, end));
      if (!value || typeof value !== 'object' || Array.isArray(value)) continue;
      if (!best || end > best.end || (end === best.end && start < best.start)) best = { start, end, value };
    } catch {}
  }
  return best?.value || EMPTY_RULES;
}

export function parseStep5Content(content, { kind, finishReason }) {
  if (finishReason === 'length' && kind === 'rules') return EMPTY_RULES;
  if (kind !== 'rules') return JSON.parse(content);
  const text = String(content);
  const blocks = [...text.matchAll(/```(?:json)?\s*([\s\S]*?)```/gi)];
  if (!blocks.length) return lastCompleteObject(text);
  try {
    const value = JSON.parse(blocks[blocks.length - 1][1]);
    return value && typeof value === 'object' && !Array.isArray(value) ? value : EMPTY_RULES;
  } catch {
    return EMPTY_RULES;
  }
}

export const RULES_TIMEOUT_MS = 200000;
export const READING_TIMEOUT_MS = 150000;
export const DEFAULT_TIMEOUT_MS = RULES_TIMEOUT_MS;

function wait(ms, signal) {
  return new Promise((resolve, reject) => {
    let timer;
    const cleanup = () => signal?.removeEventListener('abort', abort);
    const abort = () => {
      clearTimeout(timer);
      cleanup();
      reject(new DOMException('The request was stopped.', 'AbortError'));
    };
    timer = setTimeout(() => {
      cleanup();
      resolve();
    }, ms);
    signal?.addEventListener('abort', abort, { once: true });
  });
}

export async function callStep5Detailed(request, {
  apiKey, fetchImpl = globalThis.fetch, timeoutMs = request.kind === 'rules' ? RULES_TIMEOUT_MS : READING_TIMEOUT_MS,
  signal: externalSignal, retryDelayMs = 1000, maxAttempts = 2
} = {}) {
  if (!apiKey) throw new Step5Error('NO_KEY', 'Add STEP_API_KEY to read your own photos. Saved sample pages still work.');
  const started = Date.now();
  const attempts = maxAttempts;
  let lastError;
  for (let attempt = 0; attempt < attempts; attempt += 1) {
    const controller = new AbortController();
    let timer;
    const abort = () => controller.abort();
    externalSignal?.addEventListener('abort', abort, { once: true });
    if (externalSignal?.aborted) controller.abort();
    try {
      const timeout = new Promise((_, reject) => {
        timer = setTimeout(() => {
          controller.abort();
          reject(new Step5Error('TIMEOUT', 'Step 5 took too long to answer. Please try again.'));
        }, timeoutMs);
      });
      const text = await Promise.race([once(request, { apiKey, fetchImpl }, controller.signal), timeout]);
      let envelope;
      try {
        envelope = JSON.parse(text);
      } catch {
        throw new Step5Error('BAD_JSON', 'Step 5 did not return a valid response. Please try again.');
      }
      const choice = envelope?.choices?.[0];
      const content = choice?.message?.content;
      if (typeof content !== 'string') {
        throw new Step5Error('BAD_JSON', 'Step 5 did not return a text answer. Please try again.');
      }
      let reply;
      try {
        reply = parseStep5Content(content, { kind: request.kind, finishReason: choice.finish_reason });
      } catch {
        throw new Step5Error('BAD_JSON', 'Step 5 did not return valid JSON. Please try again.');
      }
      return { reply, content, usage: envelope.usage || {}, finishReason: choice.finish_reason || 'stop', elapsedMs: Date.now() - started, attempts: attempt + 1 };
    } catch (error) {
      lastError = error;
      if (externalSignal?.aborted || error.name === 'AbortError') throw new DOMException('The request was stopped.', 'AbortError');
      const retry = (error.code === 'TIMEOUT' && request.kind !== 'rules') || error.code === 'BUSY' || (error.code === 'STEP5' && /status 5\d\d/.test(error.message));
      if (!retry || attempt + 1 >= attempts) throw error;
      await wait(retryDelayMs, externalSignal);
    } finally {
      clearTimeout(timer);
      externalSignal?.removeEventListener('abort', abort);
    }
  }
  throw lastError;
}

export async function callStep5(request, options) {
  return (await callStep5Detailed(request, options)).reply;
}
