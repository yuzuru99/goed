import http from 'node:http';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { callStep5 } from './lib/step5.js';
import { rulesPrompt } from './lib/prompts.js';
import { diagnose, applyAnswer } from './lib/diagnose.js';
import { combineSignals } from './lib/signals.js';
import { readPage } from './lib/read-page.js';

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const PUBLIC_DIR = path.join(ROOT, 'public');
const SAMPLES_DIR = path.join(ROOT, 'samples');
const MAX_BODY = 25 * 1024 * 1024;
export const DEFAULT_HOST = '127.0.0.1';

function sendJson(res, status, value) {
  const body = JSON.stringify(value);
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
  res.end(body);
}

function error(res, status, code, message) {
  sendJson(res, status, { error: { code, message } });
}

async function readJson(req) {
  let size = 0;
  const chunks = [];
  for await (const chunk of req) {
    size += chunk.length;
    if (size > MAX_BODY) throw Object.assign(new Error('The photo is too large.'), { code: 'TOO_LARGE', status: 413 });
    chunks.push(chunk);
  }
  try {
    return JSON.parse(Buffer.concat(chunks).toString('utf8'));
  } catch {
    throw Object.assign(new Error('The request body must be valid JSON.'), { code: 'BAD_JSON', status: 400 });
  }
}

function sampleName(value) {
  const name = String(value || '').toLowerCase();
  if (!/^[a-z0-9_-]+$/.test(name)) throw Object.assign(new Error('Unknown sample.'), { code: 'SAMPLE', status: 404 });
  return name;
}

async function loadSample(value) {
  const name = sampleName(value);
  try {
    return JSON.parse(await readFile(path.join(SAMPLES_DIR, `${name}.json`), 'utf8'));
  } catch {
    throw Object.assign(new Error('That saved sample could not be found.'), { code: 'SAMPLE', status: 404 });
  }
}

function recordedStep5(sample) {
  let call = 0;
  return async () => sample.replies[Math.min(call++, sample.replies.length - 1)];
}

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.woff2': 'font/woff2'
};

async function serveStatic(req, res, pathname) {
  const relative = pathname === '/' ? 'index.html' : pathname.replace(/^\/+/, '');
  const target = path.resolve(PUBLIC_DIR, relative);
  if (!target.startsWith(`${PUBLIC_DIR}${path.sep}`)) return error(res, 403, 'FORBIDDEN', 'That path is not allowed.');
  try {
    const body = await readFile(target);
    res.writeHead(200, { 'Content-Type': MIME[path.extname(target)] || 'application/octet-stream' });
    res.end(body);
  } catch {
    error(res, 404, 'NOT_FOUND', 'That file could not be found.');
  }
}

export function createServer({ apiKey = process.env.STEP_API_KEY, fetchImpl = globalThis.fetch } = {}) {
  return http.createServer(async (req, res) => {
    const url = new URL(req.url || '/', 'http://localhost');
    if (req.method === 'GET') return serveStatic(req, res, url.pathname);
    if (req.method !== 'POST' || !url.pathname.startsWith('/api/')) return error(res, 404, 'NOT_FOUND', 'That route could not be found.');

    const controller = new AbortController();
    const abort = () => controller.abort();
    req.once('aborted', abort);
    res.once('close', abort);
    try {
      const body = await readJson(req);
      if (url.pathname === '/api/read') {
        if (body.sample) {
          const sample = await loadSample(body.sample);
          return sendJson(res, 200, sample.read);
        }
        if (!apiKey) return error(res, 400, 'NO_KEY', 'Add STEP_API_KEY to read your own photos. Saved sample pages still work.');
        if (typeof body.image !== 'string' || !body.image.startsWith('data:image/')) {
          return error(res, 400, 'IMAGE', 'Choose a photo to read.');
        }
        const reply = await readPage({
          image: body.image,
          signal: controller.signal,
          call: (request, options) => callStep5(request, { apiKey, fetchImpl, ...options })
        });
        return sendJson(res, 200, reply);
      }

      if (url.pathname === '/api/diagnose') {
        let items = body.items;
        let step5;
        if (body.sample) {
          const sample = await loadSample(body.sample);
          items ||= sample.read.items;
          step5 = recordedStep5(sample);
        } else {
          if (!apiKey) return error(res, 400, 'NO_KEY', 'Add STEP_API_KEY to check your own pages. Saved sample pages still work.');
          step5 = async (request, { signal } = {}) => callStep5(rulesPrompt({ ...request, subject: body.subject, image: body.image }), {
            apiKey, fetchImpl, signal: combineSignals([controller.signal, signal])
          });
        }
        if (!Array.isArray(items)) return error(res, 400, 'ITEMS', 'Send the readings that need checking.');
        const result = await diagnose({ items, step5 });
        return sendJson(res, 200, result);
      }

      if (url.pathname === '/api/answer') {
        if (!body.diagnosis || typeof body.answer !== 'string') {
          return error(res, 400, 'ANSWER', 'Send the diagnosis and the answer to check.');
        }
        return sendJson(res, 200, applyAnswer(body.diagnosis, body.answer));
      }

      return error(res, 404, 'NOT_FOUND', 'That route could not be found.');
    } catch (caught) {
      if (controller.signal.aborted) return;
      if (caught.code) return error(res, caught.status || 400, caught.code, caught.message);
      return error(res, 500, 'SERVER', 'Something went wrong. Please try again.');
    } finally {
      req.removeListener('aborted', abort);
      res.removeListener('close', abort);
    }
  });
}

export function startServer({ port = Number(process.env.PORT || 3000), host = process.env.HOST || DEFAULT_HOST, log = true } = {}) {
  const server = createServer();
  server.listen(port, host, () => {
    if (log) console.log(`Goed is running on http://localhost:${server.address().port}${host === '0.0.0.0' ? ' (network access enabled)' : ''}`);
  });
  return server;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  startServer();
}
