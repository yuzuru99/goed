import { runFunction } from './sandbox.js';
import { calculateRight } from './answers.js';

function distance(a, b) {
  const left = String(a);
  const right = String(b);
  const x = Number(left);
  const y = Number(right);
  if (Number.isFinite(x) && Number.isFinite(y) && left.trim() !== '' && right.trim() !== '') {
    return Math.abs(x - y);
  }
  const rows = Array.from({ length: right.length + 1 }, (_, i) => [i]);
  for (let i = 1; i <= left.length; i += 1) {
    rows[i] = [i];
    for (let j = 1; j <= right.length; j += 1) {
      rows[i][j] = Math.min(
        rows[i - 1][j] + 1,
        rows[i][j - 1] + 1,
        rows[i - 1][j - 1] + (left[i - 1] === right[j - 1] ? 0 : 1)
      );
    }
  }
  return rows[left.length][right.length];
}

export async function pickQuestions({ pageItems = [], candidates = [], proposals = [], budget } = {}) {
  const page = new Set(pageItems.map((item) => item.q));
  const fresh = proposals
    .filter((item) => item.q && !page.has(item.q))
    .map((item) => ({ ...item, right: calculateRight(item.q) ?? item.right }));
  if (!candidates.length || !fresh.length) return { guess: null, practice: [], separates: [] };

  const runs = [];
  for (const candidate of candidates) {
    runs.push(await runFunction(candidate.js, fresh.map((item) => item.q), {
      pageAnswers: pageItems.map((item) => item.a),
      budget
    }));
  }

  let guessIndex = -1;
  const distinctOutputs = new Set(runs.map((run) => JSON.stringify(run.outputs))).size;
  if (candidates.length > 1 && distinctOutputs > 1) {
    guessIndex = fresh.findIndex((_, index) => {
      const values = runs.map((run) => run.outputs[index]);
      return new Set(values).size > 1 && values.some((value) => value !== null);
    });
  } else {
    guessIndex = fresh.findIndex((_, index) => runs[0].outputs[index] !== null && runs[0].outputs[index] !== fresh[index].right);
  }
  if (guessIndex < 0) return { guess: null, practice: [], separates: [] };

  const guessItem = fresh[guessIndex];
  const separates = runs.map((run) => run.outputs[guessIndex]);
  const guess = { q: guessItem.q, child: separates[0], right: guessItem.right };
  const practice = fresh
    .map((item, index) => ({ item, index }))
    .filter(({ item, index }) => index !== guessIndex && runs[0].outputs[index] !== null && runs[0].outputs[index] !== item.right)
    .sort((a, b) => distance(runs[0].outputs[b.index], b.item.right) - distance(runs[0].outputs[a.index], a.item.right))
    .slice(0, 3)
    .map(({ item, index }) => ({
      q: item.q,
      child: runs[0].outputs[index],
      right: item.right,
      notice: item.notice || 'Compare your answer with a direct check.'
    }));

  return { guess, practice, separates };
}
