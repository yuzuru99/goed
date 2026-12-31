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
      id: page.id, kind: key.kind, rule: key.rule || null, outcome: diagnosis.outcome,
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

function matchQuestions(expected, actual, canMatch = () => true) {
  const remaining = new Set(actual.map((_, index) => index));
  const matches = expected.map(() => undefined);
  for (const [position, item] of expected.entries()) {
    const index = actual.findIndex((candidate, candidateIndex) => remaining.has(candidateIndex) && candidate?.q === item.q);
    if (index < 0) continue;
    matches[position] = index;
    remaining.delete(index);
  }
  const leftovers = [...remaining].filter((index) => canMatch(actual[index]));
  let next = 0;
  for (const [position, item] of expected.entries()) {
    if (matches[position] !== undefined || next >= leftovers.length) continue;
    const index = leftovers[next++];
    matches[position] = index;
    remaining.delete(index);
  }
  return { matches, remaining };
}

export function settleMarkedReadings(photo, actual) {
  const readings = Array.isArray(actual?.items) ? actual.items : [];
  const present = readings.filter((item) => item?.q || !item?.unsure);
  const items = present.map((item) => ({ ...item }));
  const { matches, remaining } = matchQuestions(photo.items, items, (item) => item.unsure);
  let corrections = 0;
  corrections += readings.length - present.length;
  for (const [position, index] of matches.entries()) {
    if (index === undefined) continue;
    const expected = photo.items[position];
    const item = items[index];
    if (!item?.unsure) continue;
    if (item.q !== expected.q || item.a !== expected.a) corrections += 1;
    items[index] = { ...item, q: expected.q, a: expected.a, unsure: false, alternatives: [] };
  }
  corrections += [...remaining].filter((index) => items[index]?.unsure).length;
  return { items: items.filter((item, index) => !remaining.has(index) || !item?.unsure), corrections };
}

async function nextScore(diagnosis, next) {
  const predictions = await predictNext(diagnosis, next);
  const answered = new Set(predictions.map((item) => item.q));
  const missing = next.filter((item) => !answered.has(item.q)).map((item) => ({ q: item.q, expected: item.child, predicted: null }));
  const misses = [...predictions, ...missing].filter((item) => item.predicted !== item.expected);
  return { hit: next.length - misses.length, total: next.length, misses };
}

export async function scorePhotos({ photos, diagnose, diagnoseCorrected, read, stopOnError = false }) {
  const reading = { exact: 0, misread: 0, marked: 0, unmarked: 0, rightMarked: 0 };
  const rows = [];
  const errors = [];
  const next = { hit: 0, total: 0, settledHit: 0 };
  for (const photo of photos) {
    const started = Date.now();
    let actual;
    let diagnosis;
    let settled;
    try {
      actual = await read(photo);
      diagnosis = await diagnose({
        ...photo,
        subject: actual?.subject || photo.subject,
        items: Array.isArray(actual?.items) ? actual.items : []
      });
      const correction = settleMarkedReadings(photo, actual);
      settled = correction.corrections && diagnoseCorrected
        ? await diagnoseCorrected({ ...photo, subject: actual?.subject || photo.subject, items: correction.items })
        : diagnosis;
    } catch (error) {
      if (stopOnError) throw new Error(`${photo.id}: ${error.message}`);
      errors.push(`${photo.id}: ${error.message}`);
      continue;
    }
    const items = Array.isArray(actual?.items) ? actual.items : [];
    let exact = 0;
    let marked = 0;
    let unmarked = 0;
    let rightMarked = 0;
    const { matches, remaining } = matchQuestions(photo.items, items);
    for (const [position, expected] of photo.items.entries()) {
      const index = matches[position];
      const item = index === undefined ? undefined : items[index];
      if (item?.q === expected.q && item?.a === expected.a) {
        exact += 1;
        if (item.unsure) rightMarked += 1;
      } else if (item?.unsure) marked += 1;
      else unmarked += 1;
    }
    unmarked += remaining.size;
    const misread = marked + unmarked;
    reading.exact += exact;
    reading.misread += misread;
    reading.marked += marked;
    reading.unmarked += unmarked;
    reading.rightMarked += rightMarked;
    const raw = await nextScore(diagnosis, photo.next || []);
    const corrected = await nextScore(settled, photo.next || []);
    next.hit += raw.hit;
    next.settledHit += corrected.hit;
    next.total += raw.total;
    rows.push({
      id: photo.id, rule: photo.rule || null, exact, misread, marked, unmarked, rightMarked,
      corrections: settleMarkedReadings(photo, actual).corrections,
      outcome: diagnosis.outcome, hit: raw.hit, total: raw.total, misses: raw.misses,
      settledOutcome: settled.outcome, settledHit: corrected.hit, settledMisses: corrected.misses,
      elapsedMs: Date.now() - started
    });
  }
  return { reading, next, pages: rows, errors };
}

function rowTotal(key) {
  return key.next?.length || 0;
}
