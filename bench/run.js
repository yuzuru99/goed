import { readFile, readdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';
import { diagnose } from '../lib/diagnose.js';
import { callStep5Detailed } from '../lib/step5.js';
import { readPrompt, copyistPrompt, rulesPrompt } from '../lib/prompts.js';
import { readPage } from '../lib/read-page.js';
import { createLimiter } from '../lib/limit.js';
import { SEALED, verifySealed } from './sealed.js';
import { diagnoseTextbook } from './textbook-adapter.js';
import { scorePages, scorePhotos, settleMarkedReadings } from './score.js';
import { renderReport } from './report.js';
import { loadReply, readPath, copyPath, replayQuestion, requestHash, saveReply } from './replies.js';

const hashes = (bytes) => createHash('sha256').update(bytes).digest('hex');

export async function loadInputs(benchDir, expected = SEALED) {
  const values = {};
  let photosPending = false;
  for (const name of ['pages.json', 'next.json', 'photos.json']) {
    let bytes;
    try {
      bytes = await readFile(path.join(benchDir, name));
    } catch (error) {
      if (error.code === 'ENOENT' && name === 'photos.json') {
        values[name] = [];
        photosPending = true;
        continue;
      }
      if (error.code === 'ENOENT') throw new Error(`The sealed final input ${name} is not available yet.`);
      throw error;
    }
    if (!await verifySealed(name, bytes, expected)) throw new Error(`${name} failed its sealed SHA-256 check. The final inputs changed after the code was sealed.`);
    values[name] = JSON.parse(bytes);
  }
  for (const photo of values['photos.json']) {
    const bytes = await readFile(path.join(benchDir, 'photos', `${photo.id}.jpg`));
    if (hashes(bytes) !== photo.sha256) throw new Error(`${photo.id}.jpg failed its sealed SHA-256 check.`);
  }
  return { pages: values['pages.json'], keys: values['next.json'], photos: values['photos.json'], photosPending };
}

async function savedFiles(repliesDir) {
  try {
    return (await readdir(repliesDir)).filter((name) => name.endsWith('.json'));
  } catch (error) {
    if (error.code === 'ENOENT') return [];
    throw error;
  }
}

function savedRecord(file, prompt) {
  return loadReply(file).then((record) => {
    if (record && record.requestHash !== requestHash(prompt)) {
      throw Object.assign(new Error(`Saved reply ${path.basename(file)} does not match the current prompt. Run bench:live again.`), { code: 'STALE_REPLY' });
    }
    if (record?.cancelled) return null;
    return record;
  });
}

function liveReader(repliesDir, { apiKey, fetchImpl }) {
  return async (photo) => {
    const image = `data:image/jpeg;base64,${(await readFile(path.join(repliesDir, '..', 'photos', `${photo.id}.jpg`))).toString('base64')}`;
    return readPage({ image, call: async (request) => {
      const file = request.kind === 'copy' ? copyPath(repliesDir, photo.id) : readPath(repliesDir, photo.id);
      const saved = await savedRecord(file, request);
      if (saved) {
        if (saved.error) {
          if (['UNAUTHORIZED', 'PAYMENT', 'NO_KEY'].includes(saved.error.code)) throw Object.assign(new Error(saved.error.message), { code: saved.error.code });
        } else return saved.reply;
      }
      const startedAt = Date.now();
      try {
        const detail = await callStep5Detailed(request, { apiKey, fetchImpl });
        await saveReply(file, { requestHash: requestHash(request), ...detail, startedAt, finishedAt: Date.now() });
        return detail.reply;
      } catch (error) {
        if (error.name !== 'AbortError') await saveReply(file, { requestHash: requestHash(request), error: { code: error.code || 'STEP5', message: error.message }, startedAt, finishedAt: Date.now() });
        throw error;
      }
    } });
  };
}

function liveQuestion(repliesDir, id, page, { apiKey, fetchImpl, retryDelayMs }) {
  return async (request, options = {}) => {
    const prompt = rulesPrompt({ ...request, subject: page.subject, image: page.image });
    const file = path.join(repliesDir, `${id}.r${request.round}.q${options.question}.json`);
    const previous = await loadReply(file);
    const saved = await savedRecord(file, prompt);
    if (saved) {
      if (saved.error) {
        if (['UNAUTHORIZED', 'PAYMENT', 'NO_KEY'].includes(saved.error.code)) throw Object.assign(new Error(saved.error.message), { code: saved.error.code });
      } else {
        return saved.reply;
      }
    }
    const startedAt = Date.now();
    const cancelledQuestions = previous?.cancelledQuestions ?? (previous?.cancelled ? 1 : 0);
    try {
      const detail = await callStep5Detailed(prompt, {
        apiKey, fetchImpl, signal: options.signal, retryDelayMs, maxAttempts: 6
      });
      await saveReply(file, { requestHash: requestHash(prompt), ...detail, cancelledQuestions, startedAt, finishedAt: Date.now() });
      return detail.reply;
    } catch (error) {
      if (error.name === 'AbortError') await saveReply(file, { requestHash: requestHash(prompt), cancelled: true, cancelledQuestions: cancelledQuestions + 1, startedAt, finishedAt: Date.now() });
      else await saveReply(file, { requestHash: requestHash(prompt), error: { code: error.code || 'STEP5', message: error.message }, cancelledQuestions, startedAt, finishedAt: Date.now() });
      throw error;
    }
  };
}

function replayReader(repliesDir) {
  return async (photo) => {
    const image = `data:image/jpeg;base64,${(await readFile(path.join(repliesDir, '..', 'photos', `${photo.id}.jpg`))).toString('base64')}`;
    return readPage({ image, call: async (request) => {
      const file = request.kind === 'copy' ? copyPath(repliesDir, photo.id) : readPath(repliesDir, photo.id);
      const record = await savedRecord(file, request);
      if (!record) throw Object.assign(new Error(`No saved reading for ${photo.id}.`), { code: 'INCOMPLETE' });
      if (record.error) throw Object.assign(new Error(record.error.message), { code: record.error.code });
      return record.reply;
    } });
  };
}

async function replayDiagnosis(repliesDir, id, page, replyId = id) {
  let incomplete = false;
  const step5 = async (request, options) => {
    try {
      let image = page.image;
      if (!image && page.sha256) {
        image = `data:image/jpeg;base64,${(await readFile(path.join(repliesDir, '..', 'photos', `${id}.jpg`))).toString('base64')}`;
      }
      const prompt = { ...rulesPrompt({ ...request, subject: page.subject, image }), round: request.round };
      return await replayQuestion(repliesDir, replyId)(prompt, options);
    } catch (error) {
      if (error.code === 'INCOMPLETE') incomplete = true;
      throw error;
    }
  };
  const result = await diagnose({ items: page.items, step5 });
  if (incomplete) {
    throw Object.assign(new Error(`Saved run is incomplete for ${id}.`), { code: 'INCOMPLETE' });
  }
  return result;
}

export async function pageMetrics(repliesDir, id, files) {
  const records = [];
  for (const file of files.filter((name) => name.startsWith(`${id}.`))) {
    const record = await loadReply(path.join(repliesDir, file));
    if (record) records.push({ file, ...record });
  }
  const groups = new Map();
  for (const record of records) {
    if (record.cancelled) continue;
    const duration = record.startedAt && record.finishedAt
      ? record.finishedAt - record.startedAt
      : record.elapsedMs;
    if (!Number.isFinite(duration)) continue;
    const group = /\.(?:read|copy)\.json$/.test(record.file)
      ? 'reading'
      : record.file.match(/\.r(\d+)\.q\d+\.json$/)?.[1] || 'other';
    groups.set(group, Math.max(groups.get(group) || 0, duration));
  }
  const elapsedMs = [...groups.values()].reduce((sum, value) => sum + value, 0);
  return records.reduce((sum, record) => {
    const usage = record.usage || {};
    sum.input += usage.prompt_tokens || usage.input_tokens || 0;
    sum.output += usage.completion_tokens || usage.output_tokens || 0;
    sum.reasoning += usage.completion_tokens_details?.reasoning_tokens || usage.reasoning_tokens || 0;
    return sum;
  }, { elapsedMs, input: 0, output: 0, reasoning: 0, cancelled: records.reduce((sum, record) => sum + (record.cancelledQuestions ?? (record.cancelled ? 1 : 0)), 0) });
}

export async function runBenchmark({
  benchDir = path.resolve('bench'), live = false, tryOnly = false,
  apiKey = process.env.STEP_API_KEY, fetchImpl = globalThis.fetch, hashes: expectedHashes,
  retryDelayMs = 2000
} = {}) {
  const repliesDir = path.join(benchDir, 'replies');
  if (live && !apiKey) throw Object.assign(new Error('Add STEP_API_KEY to ask Step 5. Offline npm run bench needs no key.'), { code: 'NO_KEY' });
  const { pages, keys, photos, photosPending } = await loadInputs(benchDir, expectedHashes);
  const files = await savedFiles(repliesDir);
  if (!live && !files.length) {
    const message = `No saved replies yet. Run npm run bench:live (or npm run bench:try) when the sealed final inputs are available.${photosPending ? ' The second photo set is still missing.' : ''}`;
    const markdown = renderReport({ message });
    await writeFile(path.join(benchDir, 'results.md'), markdown);
    return { message, markdown };
  }
  const selectedPages = tryOnly ? pages.slice(0, 2) : pages;
  const selectedPhotos = tryOnly ? photos.slice(0, 1) : photos;

  if (live) {
    const limit = createLimiter(4);
    const limitedFetch = (url, options) => limit(() => fetchImpl(url, options));
    for (let index = 0; index < selectedPages.length; index += 2) {
      await Promise.all(selectedPages.slice(index, index + 2).map((page) => diagnose({
        items: page.items,
        step5: liveQuestion(repliesDir, page.id, page, { apiKey, fetchImpl: limitedFetch, retryDelayMs })
      })));
    }
    for (const photo of selectedPhotos) {
      const options = { apiKey, fetchImpl: limitedFetch, retryDelayMs };
      const reading = await liveReader(repliesDir, options)(photo);
      const image = `data:image/jpeg;base64,${(await readFile(path.join(benchDir, 'photos', `${photo.id}.jpg`))).toString('base64')}`;
      await diagnose({
        items: reading.items,
        step5: liveQuestion(repliesDir, photo.id, { ...photo, subject: reading.subject || photo.subject, image }, options)
      });
      const settled = settleMarkedReadings(photo, reading);
      if (settled.corrections) await diagnose({
        items: settled.items,
        step5: liveQuestion(repliesDir, `${photo.id}.corrected`, { ...photo, subject: reading.subject || photo.subject, image }, options)
      });
    }
  }

  const allFiles = await savedFiles(repliesDir);
  const incomplete = [];
  const step5 = await scorePages({
    pages, keys,
    diagnose: (page) => replayDiagnosis(repliesDir, page.id, page)
  });
  incomplete.push(...step5.errors);
  const textbook = await scorePages({ pages, keys, diagnose: diagnoseTextbook, stopOnError: true });
  const step5Photos = await scorePhotos({
    photos,
    read: replayReader(repliesDir),
    diagnose: (page) => replayDiagnosis(repliesDir, page.id, page),
    diagnoseCorrected: (page) => replayDiagnosis(repliesDir, page.id, page, `${page.id}.corrected`)
  });
  incomplete.push(...step5Photos.errors);
  const textbookPhotos = await scorePhotos({
    photos,
    read: async (photo) => ({ items: photo.items }),
    diagnose: diagnoseTextbook,
    diagnoseCorrected: diagnoseTextbook,
    stopOnError: true
  });
  const metrics = new Map();
  for (const item of [...pages, ...photos]) metrics.set(item.id, await pageMetrics(repliesDir, item.id, allFiles));
  const markdown = renderReport({ step5, textbook, step5Photos, textbookPhotos, metrics, incomplete, photosPending });
  await writeFile(path.join(benchDir, 'results.md'), markdown);
  const messages = [];
  if (incomplete.length) messages.push(`Saved run incomplete: ${incomplete.join('; ')}`);
  if (photosPending) messages.push('Second photo set: pending.');
  const message = messages.length ? messages.join(' ') : undefined;
  return { markdown, step5, textbook, step5Photos, textbookPhotos, metrics, incomplete, photosPending, message };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    const result = await runBenchmark({ live: process.argv.includes('--live'), tryOnly: process.argv.includes('--try') });
    console.log(result.markdown);
    if (result.message) console.log(result.message);
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
