import { localAnswer } from '../lib/answers.js';

export { localAnswer };

export function chooseWorkedExample(items) {
  return items.find((item) => {
    const right = localAnswer(item.q);
    return right !== null && item.a !== right;
  }) || items[0];
}

export function ruleSummary({ outcome, items, misfits = [] }) {
  const total = items.length;
  const correctCount = items.filter((item) => {
    const right = localAnswer(item.q);
    return right !== null && item.a === right;
  }).length;
  const claim = outcome === 'nearly' ? `This rule gives ${total - misfits.length} of ${total} answers` : `This gives all ${total} answers`;
  return `${claim} on their page${correctCount ? `, including the ${correctCount} right ${correctCount === 1 ? 'one' : 'ones'}` : ''}. They are not careless.`;
}
