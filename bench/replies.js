import { createHash } from 'node:crypto';
import { mkdir, readFile, rename, writeFile } from 'node:fs/promises';
import path from 'node:path';

export function requestHash(request) {
  return createHash('sha256').update(JSON.stringify({
    kind: request.kind, system: request.system, prompt: request.prompt,
    model: 'step-5', reasoning_effort: 'high',
    max_tokens: request.kind === 'rules' ? 18000 : undefined,
    response_format: request.kind === 'rules' ? undefined : { type: 'json_object' },
    image: request.image ? createHash('sha256').update(request.image).digest('hex') : null
  })).digest('hex');
}

export function replyPath(dir, id, round, question) {
  return path.join(dir, `${id}.r${round}.q${question}.json`);
}

export function readPath(dir, id) {
  return path.join(dir, `${id}.read.json`);
}

export function copyPath(dir, id) {
  return path.join(dir, `${id}.copy.json`);
}

export async function saveReply(file, record) {
  await mkdir(path.dirname(file), { recursive: true });
  const temporary = `${file}.${process.pid}.tmp`;
  await writeFile(temporary, JSON.stringify(record, null, 2));
  await rename(temporary, file);
}

export async function loadReply(file) {
  try {
    return JSON.parse(await readFile(file, 'utf8'));
  } catch (error) {
    if (error.code === 'ENOENT') return null;
    throw error;
  }
}

export function replayQuestion(dir, id) {
  return async (request, options = {}) => {
    const file = replyPath(dir, id, request.round, options.question);
    const saved = await loadReply(file);
    const hash = requestHash(request);
    if (saved && !saved.cancelled) {
      if (saved.requestHash !== hash) throw Object.assign(new Error(`Saved reply ${path.basename(file)} does not match the current prompt. Run bench:live again.`), { code: 'STALE_REPLY' });
      if (saved.error) throw Object.assign(new Error(saved.error.message), { code: saved.error.code });
      return saved.reply;
    }
    const sibling = await loadReply(replyPath(dir, id, request.round, options.question === 1 ? 2 : 1));
    if (!sibling || sibling.cancelled) throw Object.assign(new Error(`No saved replies for ${id} round ${request.round}.`), { code: 'INCOMPLETE' });
    return new Promise((_, reject) => {
      if (options.signal?.aborted) {
        reject(new DOMException('Cancelled saved question', 'AbortError'));
        return;
      }
      const timer = setTimeout(() => {
        reject(Object.assign(new Error(`Saved run is incomplete for ${id} round ${request.round}.`), { code: 'INCOMPLETE' }));
      }, 1500);
      options.signal?.addEventListener('abort', () => {
        clearTimeout(timer);
        reject(new DOMException('Cancelled saved question', 'AbortError'));
      }, { once: true });
    });
  };
}
