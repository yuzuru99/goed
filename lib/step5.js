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
  const response = await options.fetchImpl(ENDPOINT, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${options.apiKey}`
    },
    body: JSON.stringify({
      model: 'step-5',
      response_format: { type: 'json_object' },
      reasoning_effort: 'high',
      messages: [
        { role: 'system', content: request.system },
        { role: 'user', content }
      ]
    }),
    signal
  });
  if (!response.ok) throw statusError(response.status);
  const text = await response.text();
  try {
    const envelope = JSON.parse(text);
    const content = envelope?.choices?.[0]?.message?.content;
    if (typeof content !== 'string') {
      throw new Step5Error('BAD_JSON', 'Step 5 did not return a text answer. Please try again.');
    }
    return JSON.parse(content);
  } catch {
    throw new Step5Error('BAD_JSON', 'Step 5 did not return valid JSON. Please try again.');
  }
}

export const DEFAULT_TIMEOUT_MS = 150000;

export async function callStep5(request, { apiKey, fetchImpl = globalThis.fetch, timeoutMs = DEFAULT_TIMEOUT_MS } = {}) {
  if (!apiKey) throw new Step5Error('NO_KEY', 'Add STEP_API_KEY to read your own photos. Saved sample pages still work.');
  const attempts = 2;
  let lastError;
  for (let attempt = 0; attempt < attempts; attempt += 1) {
    const controller = new AbortController();
    let timer;
    try {
      const timeout = new Promise((_, reject) => {
        timer = setTimeout(() => {
          controller.abort();
          reject(new Step5Error('TIMEOUT', 'Step 5 took too long to answer. Please try again.'));
        }, timeoutMs);
      });
      return await Promise.race([once(request, { apiKey, fetchImpl }, controller.signal), timeout]);
    } catch (error) {
      lastError = error;
      const retry = error.code === 'TIMEOUT' || error.code === 'BUSY' || (error.code === 'STEP5' && /status 5\d\d/.test(error.message));
      if (!retry || attempt + 1 >= attempts) throw error;
    } finally {
      clearTimeout(timer);
    }
  }
  throw lastError;
}
