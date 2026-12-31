import { runFunction } from './sandbox.js';

function formatScaled(value, scale) {
  const negative = value < 0;
  const digits = String(Math.abs(value)).padStart(scale + 1, '0');
  const whole = scale ? digits.slice(0, -scale) : digits;
  const fraction = scale ? digits.slice(-scale).replace(/0+$/, '') : '';
  return `${negative ? '-' : ''}${whole}${fraction ? `.${fraction}` : ''}`;
}

function calculateRight(q) {
  const text = String(q).trim();
  const clock = text.match(/^(\d{1,2}):(\d{2})\s*\+\s*(\d+)$/);
  if (clock) {
    const total = Number(clock[1]) * 60 + Number(clock[2]) + Number(clock[3]);
    const hours = Math.floor(total / 60);
    if (Number(clock[1]) > 12) {
      return `${String(hours % 24).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`;
    }
    const hour = hours % 12 || 12;
    return `${hour}:${String(total % 60).padStart(2, '0')}`;
  }
  const match = text.match(/^(-?\d+(?:\.\d+)?)\s*([+\-x])\s*(-?\d+(?:\.\d+)?)$/);
  if (!match) return null;
  const decimals = (value) => value.includes('.') ? value.split('.')[1].length : 0;
  const leftDecimals = decimals(match[1]);
  const rightDecimals = decimals(match[3]);
  const scale = Math.max(leftDecimals, rightDecimals);
  const left = Math.round(Number(match[1]) * 10 ** scale);
  const right = Math.round(Number(match[3]) * 10 ** scale);
  if (match[2] === '+') return formatScaled(left + right, scale);
  if (match[2] === '-') return formatScaled(left - right, scale);
  return formatScaled(left * right, scale * 2);
}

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
