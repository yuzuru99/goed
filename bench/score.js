import { runFunction } from '../lib/sandbox.js';

export function majorityAnswer(values) {
  const counts = new Map();
  for (const value of values) {
    if (value === null || value === undefined) continue;
    counts.set(value, (counts.get(value) || 0) + 1);
  }
  const ranked = [...counts.entries()].sort((a, b) => b[1] - a[1]);
  if (!ranked.length) return null;
  return ranked[0][0];
}

export async function predictNext(diagnosis, next) {
  if (!['fits', 'nearly'].includes(diagnosis?.outcome)) return [];
  if (Array.isArray(diagnosis.candidates) && diagnosis.candidates.length > 1) {
    const runs = [];
    for (const candidate of diagnosis.candidates) {
      runs.push(await runFunction(candidate.js, next.map((item) => item.q), { pageAnswers: [] }));
    }
    return next.map((item, index) => ({
      q: item.q, expected: item.child,
      predicted: majorityAnswer(runs.map((run) => run.errors[index] === null ? run.outputs[index] : null))
    }));
  }
  if (typeof diagnosis.js !== 'string') return [];
  const run = await runFunction(diagnosis.js, next.map((item) => item.q), { pageAnswers: [] });
  return next.map((item, index) => ({
    q: item.q, expected: item.child,
    predicted: run.outputs[index] !== null && run.errors[index] === null ? run.outputs[index] : null
  }));
}

function blankTotals() {
  return { pages: 0, hit: 0, total: 0 };
}

export async function scorePages({ pages, keys, diagnose, stopOnError = false }) {
  const totals = { common: blankTotals(), unusual: blankTotals(), all: blankTotals() };
  const claims = [];
  const rows = [];
  const errors = [];
  for (const page of pages) {
    const key = keys[page.id];
    const started = Date.now();
    let diagnosis;
    try {
      diagnosis = await diagnose(page);
    } catch (error) {
      if (stopOnError) throw new Error(`${page.id}: ${error.message}`);
      errors.push(`${page.id}: ${error.message}`);
      continue;
    }
    const elapsedMs = Date.now() - started;
    const predictions = key.next?.length ? await predictNext(diagnosis, key.next) : [];
    const answered = new Set(predictions.map((item) => item.q));
    const missing = key.next.filter((item) => !answered.has(item.q)).map((item) => ({ q: item.q, expected: item.child, predicted: null }));
    const misses = [...predictions, ...missing].filter((item) => item.predicted !== item.expected);
    const row = {
      id: page.id, kind: key.kind, outcome: diagnosis.outcome,
      hit: rowTotal(key) - misses.length, total: rowTotal(key), misses, elapsedMs
    };
    if (misses.length) row.why = !predictions.length
      ? `${diagnosis.outcome} predicts nothing`
      : `${misses.length} of ${row.total} next answers differed`;
    rows.push(row);
    if (['common mistake', 'unusual mistake'].includes(key.kind)) {
      const bucket = key.kind === 'unusual mistake' ? totals.unusual : totals.common;
      for (const target of [bucket, totals.all]) {
        target.pages += 1;
        target.hit += row.hit;
        target.total += row.total;
      }
    } else {
      const correct = key.kind === 'all right' ? diagnosis.outcome === 'right' : diagnosis.outcome === 'none';
      claims.push({ id: page.id, kind: key.kind, outcome: diagnosis.outcome, claimedRule: ['fits', 'nearly'].includes(diagnosis.outcome), correct, elapsedMs });
    }
  }
  return { pages: rows, claims, totals, errors };
}

export async function scorePhotos({ photos, diagnose, read, stopOnError = false }) {
  const reading = { exact: 0, misread: 0, unsure: 0 };
  const rows = [];
  const errors = [];
  const next = { hit: 0, total: 0 };
  for (const photo of photos) {
    const started = Date.now();
    let actual;
    let diagnosis;
    try {
      actual = await read(photo);
      diagnosis = await diagnose({
        ...photo,
        subject: actual?.subject || photo.subject,
        items: Array.isArray(actual?.items) ? actual.items : []
      });
    } catch (error) {
      if (stopOnError) throw new Error(`${photo.id}: ${error.message}`);
      errors.push(`${photo.id}: ${error.message}`);
      continue;
    }
    const items = Array.isArray(actual?.items) ? actual.items : [];
    let exact = 0;
    let misread = 0;
    let unsure = 0;
    const remaining = new Set(items.map((_, index) => index));
    for (const [position, expected] of photo.items.entries()) {
      let index = items.findIndex((item, candidate) => remaining.has(candidate) && item?.q === expected.q);
      if (index < 0 && remaining.has(position)) index = position;
      const item = index === undefined ? undefined : items[index];
      remaining.delete(index);
      if (item?.q === expected.q && item?.a === expected.a) exact += 1;
      else misread += 1;
    }
    misread += remaining.size;
    unsure = items.filter((item) => item?.unsure).length;
    reading.exact += exact;
    reading.misread += misread;
    reading.unsure += unsure;
    const predictions = await predictNext(diagnosis, photo.next || []);
    const answered = new Set(predictions.map((item) => item.q));
    const missing = (photo.next || []).filter((item) => !answered.has(item.q)).map((item) => ({ q: item.q, expected: item.child, predicted: null }));
    const misses = [...predictions, ...missing].filter((item) => item.predicted !== item.expected);
    next.hit += (photo.next || []).length - misses.length;
    next.total += (photo.next || []).length;
    rows.push({ id: photo.id, exact, misread, unsure, outcome: diagnosis.outcome, hit: (photo.next || []).length - misses.length, total: (photo.next || []).length, misses, elapsedMs: Date.now() - started });
  }
  return { reading, next, pages: rows, errors };
}

function rowTotal(key) {
  return key.next?.length || 0;
}
