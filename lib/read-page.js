import { localAnswer } from './answers.js';
import { copyistPrompt, readPrompt } from './prompts.js';

export { copyistPrompt };

export function normaliseQuestion(value) {
  let question = String(value ?? '')
    .replace(/=/g, '')
    .replace(/[×*]/g, 'x')
    .replace(/\b(x|times)\b/gi, 'x')
    .replace(/(\d)\s*\.\s*(?=\d)/g, '$1.')
    .replace(/(\d)\s*:\s*(?=\d)/g, '$1:')
    .replace(/(\d)\s+(?=\d)/g, '$1')
    .replace(/\s+/g, ' ')
    .trim();
  if (!/\d\s*[+\-x−–—]\s*\d/.test(question)) return question;
  return question
    .replace(/[−–—]/g, '-')
    .replace(/\s+(?:min|minutes)$/i, '')
    .replace(/(\d)\s*([+\-x])\s*(?=\d)/g, '$1 $2 ')
    .trim();
}

function normaliseAnswer(value) {
  return String(value ?? '').replace(/[×*]/g, 'x').replace(/\s+/g, '').trim();
}

function readerItem(item) {
  return {
    q: normaliseQuestion(item?.q),
    a: normaliseAnswer(item?.a),
    unsure: item?.unsure || false
  };
}

function copyistItem(item) {
  return {
    q: normaliseQuestion(item?.q),
    a: normaliseAnswer(String(item?.marks ?? '').split(/\s+/).join('')),
    unsure: item?.unsure || false
  };
}

function cleanReading(reading, copy = false) {
  const items = (Array.isArray(reading?.items) ? reading.items : []).map(copy ? copyistItem : readerItem);
  const blank = copy ? (Array.isArray(reading?.blank) ? reading.blank.map(normaliseQuestion) : []) : [];
  return {
    name: String(reading?.name ?? '').trim(),
    subject: String(reading?.subject ?? '').trim(),
    items: items.filter((item) => item.q),
    blank: blank.filter(Boolean)
  };
}

function alternatives(item) {
  if (Array.isArray(item?.alternatives)) return item.alternatives.map(String);
  const match = String(item?.unsure || '').match(/^(.+?) or (.+?) for (?:the )?answer$/i);
  return match ? [match[1].trim(), match[2].trim()] : [];
}

export function compareReadings(readerReading, copyistReading) {
  const reader = cleanReading(readerReading);
  const copy = cleanReading(copyistReading, true);
  const used = new Set();
  const items = reader.items.map((item) => ({ ...item, alternatives: alternatives(item) }));
  const blankConflicts = copy.blank.map((q) => {
    const index = items.findIndex((item) => item.q === q);
    if (index < 0) return null;
    items[index].unsure = 'Only one of two readings found this line.';
    return q;
  }).filter(Boolean);

  for (const copied of copy.items) {
    const index = items.findIndex((item) => item.q === copied.q);
    if (index < 0) {
      items.push({ ...copied, unsure: 'Only one of two readings found this line.', alternatives: alternatives(copied) });
      continue;
    }
    used.add(copied.q);
    if (blankConflicts.includes(copied.q)) continue;
    const item = items[index];
    if (item.a === copied.a) {
      item.unsure = item.unsure || copied.unsure || false;
      item.alternatives = alternatives(item);
      continue;
    }
    const right = localAnswer(item.q);
    const readerIsRight = right !== null && normaliseAnswer(right) === item.a;
    const copyIsRight = right !== null && normaliseAnswer(right) === copied.a;
    item.alternatives = [item.a, copied.a];
    if (readerIsRight !== copyIsRight) item.a = readerIsRight ? copied.a : item.a;
    item.unsure = `${item.alternatives[0]} or ${item.alternatives[1]} for the answer`;
  }
  for (const item of items) {
    if (!used.has(item.q) && !blankConflicts.includes(item.q)) item.unsure = 'Only one of two readings found this line.';
  }
  return {
    name: reader.name || copy.name,
    subject: reader.subject || copy.subject,
    items,
    readings: { reader: readerReading || null, copyist: copyistReading || null }
  };
}

function singleReading(reading, copy = false) {
  const clean = cleanReading(reading, copy);
  return {
    ...clean,
    items: clean.items.map((item) => ({ ...item, alternatives: alternatives(item) })),
    readings: { reader: copy ? null : reading, copyist: copy ? reading : null }
  };
}

export async function readPage({ image, call, signal }) {
  const requests = [readPrompt(image), copyistPrompt(image)];
  const settled = await Promise.allSettled(requests.map((request) => call(request, { signal })));
  const failed = settled.filter((result) => result.status === 'rejected');
  if (failed.length === 2) {
    if (failed.some((result) => result.reason?.name === 'AbortError')) throw failed.find((result) => result.reason?.name === 'AbortError').reason;
    throw failed[0].reason;
  }
  const reader = settled[0].status === 'fulfilled' ? settled[0].value : null;
  const copy = settled[1].status === 'fulfilled' ? settled[1].value : null;
  if (reader && copy) return compareReadings(reader, copy);
  return reader ? singleReading(reader) : singleReading(copy, true);
}
