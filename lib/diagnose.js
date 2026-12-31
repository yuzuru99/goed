import { runFunction } from './sandbox.js';
import { pickQuestions } from './questions.js';
import { localAnswer, allAnswersRight } from './answers.js';

function normaliseItems(items) {
  return (items || []).map((item) => typeof item === 'string'
    ? { q: item, a: '', unsure: false }
    : { q: String(item.q || ''), a: String(item.a ?? ''), unsure: item.unsure ?? false });
}

function maybeText(value) {
  if (typeof value === 'string' && value) return value;
  if (value === true) return 'This reading is uncertain.';
  return '';
}

function publicRule(rule) {
  return { rule: rule.rule, steps: rule.steps || [], js: rule.js };
}

export async function checkRules(rules, items, budget, { stopOnError = false } = {}) {
  const checked = [];
  for (const rule of rules) {
    if (!rule || typeof rule.js !== 'string') continue;
    const run = await runFunction(rule.js, items.map((item) => item.q), {
      pageAnswers: items.map((item) => item.a), budget
    });
    if (stopOnError && (!run.ok || run.errors.some(Boolean))) {
      throw new Error(`Textbook rule "${rule.id || rule.rule}" could not run: ${run.error || run.errors.find(Boolean)}`);
    }
    if (!run.ok) {
      checked.push({ ...rule, refused: true, error: run.error, matches: 0, misfits: items.map((item) => ({ ...item, child: null, error: run.error, maybe: maybeText(item.unsure) })) });
      continue;
    }
    const misfits = [];
    let matches = 0;
    for (let i = 0; i < items.length; i += 1) {
      if (run.outputs[i] !== null && run.errors[i] === null && run.outputs[i] === items[i].a) matches += 1;
      else misfits.push({ ...items[i], child: run.outputs[i], error: run.errors[i], maybe: maybeText(items[i].unsure) });
    }
    checked.push({ ...rule, matches, misfits });
  }
  return checked.sort((a, b) => b.matches - a.matches);
}

function knownWrong(page) {
  return page.some((item) => {
    const right = localAnswer(item.q);
    return right !== null && item.a !== right;
  });
}

async function evaluateReply(reply, page, budget, hasKnownWrong) {
  if (reply?.allRight && !hasKnownWrong) return { right: true, activePage: page, checked: [], fitting: [] };
  const activePage = typeof reply?.slip === 'string' ? page.filter((item) => item.q !== reply.slip) : page;
  const rules = Array.isArray(reply?.rules) ? reply.rules : [];
  const checked = rules.length ? await checkRules(rules, activePage, budget) : [];
  return { reply, activePage, checked, fitting: checked.filter((rule) => rule.matches === activePage.length) };
}

async function raceQuestions(request, page, budget, hasKnownWrong) {
  const controllers = [new AbortController(), new AbortController()];
  const results = [];
  const errors = [];
  return new Promise((resolve, reject) => {
    let remaining = 2;
    let finished = false;
    const requests = [];
    const done = (index, value) => {
      if (finished) return;
      results[index] = value;
      if (value?.fitting?.length) {
        finished = true;
        controllers[1 - index]?.abort();
        Promise.allSettled(requests).then(() => resolve({ winner: value, results: results.filter(Boolean), errors }));
        return;
      }
      remaining -= 1;
      if (!remaining) {
        finished = true;
        const usable = results.filter(Boolean);
        if (!usable.length && errors.length) reject(errors[0]);
        else resolve({ winner: usable.length === 2 && usable.every((result) => result.right) ? { right: true } : null, results: usable, errors });
      }
    };
    controllers.forEach((controller, index) => {
      requests.push((async () => {
        try {
          const reply = await request({ ...request.options, signal: controller.signal, question: index + 1 });
          done(index, await evaluateReply(reply, page, budget, hasKnownWrong));
        } catch (error) {
          if (error.name !== 'AbortError') errors.push(error);
          done(index, null);
        }
      })());
    });
  });
}

function mergedProposals(results) {
  const seen = new Set();
  return results.flatMap((result) => Array.isArray(result.reply?.proposals) ? result.reply.proposals : [])
    .filter((item) => item?.q && !seen.has(item.q) && seen.add(item.q));
}

function emptyResult(outcome, rounds, misfits = []) {
  return { outcome, rounds, rule: null, steps: [], js: null, misfits, guess: null, practice: [], rules: [] };
}

export function nearlyThreshold(itemCount) {
  return Math.ceil((itemCount * 2) / 3);
}

export async function diagnose({ items, step5 }) {
  const page = normaliseItems(items);
  if (page.length < 4) return emptyResult('unreadable', 0);
  if (allAnswersRight(page)) return emptyResult('right', 0);

  const hasKnownWrong = knownWrong(page);
  const budget = { remaining: 1000 };
  let proposals = [];
  let lastChecked = [];
  let bestNearly = null;
  const nearlyResult = async (rounds) => {
    const chosen = await pickQuestions({ pageItems: page, candidates: [bestNearly.rule], proposals, budget });
    return {
      outcome: 'nearly', rounds,
      rule: bestNearly.rule.rule, steps: bestNearly.rule.steps || [], js: bestNearly.rule.js,
      misfits: bestNearly.rule.misfits, guess: chosen.guess, practice: chosen.practice,
      slip: bestNearly.slip,
      rules: [{ ...publicRule(bestNearly.rule), guess: chosen.separates[0] ?? null }]
    };
  };

  for (let round = 1; round <= 2; round += 1) {
    const candidate = lastChecked[0] ? { rule: lastChecked[0].rule, steps: lastChecked[0].steps || [], js: lastChecked[0].js } : null;
    const request = Object.assign(
      async (options) => step5({ kind: 'rules', items: page, candidate, misfits: lastChecked[0]?.misfits || [], round }, options),
      { options: {} }
    );
    const { winner, results } = await raceQuestions(request, page, budget, hasKnownWrong);
    proposals = mergedProposals(results);
    if (winner?.right) return emptyResult('right', round);

    const checked = results.flatMap((result) => result.checked).sort((a, b) => b.matches - a.matches);
    lastChecked = checked;
    for (const result of results) {
      const threshold = nearlyThreshold(result.activePage.length);
      for (const rule of result.checked) {
        if (rule.matches >= threshold && rule.misfits.length <= 3 && (!bestNearly || rule.matches > bestNearly.rule.matches)) {
          bestNearly = { rule, round, slip: result.reply.slip || null };
        }
      }
    }

    if (winner?.fitting.length) {
      const chosen = await pickQuestions({ pageItems: page, candidates: winner.fitting, proposals, budget });
      const rulesOut = winner.fitting.map((rule, index) => ({ ...publicRule(rule), guess: chosen.separates[index] ?? null }));
      const best = winner.fitting[0];
      return {
        outcome: 'fits', rounds: round,
        rule: best.rule, steps: best.steps || [], js: best.js, misfits: [],
        guess: chosen.guess, practice: chosen.practice, slip: winner.reply.slip || null, rules: rulesOut
      };
    }

    const anyRules = results.some((result) => result.checked.length > 0);
    if (!anyRules) return bestNearly ? nearlyResult(round) : emptyResult('none', round, checked[0]?.misfits || []);
  }
  if (bestNearly) return nearlyResult(2);
  return emptyResult('none', 2, lastChecked[0]?.misfits || []);
}

export function applyAnswer(diagnosis, answer) {
  const rules = diagnosis?.rules || [];
  const expected = diagnosis?.guess?.child;
  if (expected === null || expected === undefined) {
    return { holds: false, message: 'There is no guess to check yet.', rules };
  }
  const matching = rules.filter((rule) => String(rule.guess) === String(answer));
  if (matching.length) {
    const holds = String(rules[0]?.guess) === String(answer);
    return {
      holds,
      message: holds ? 'That matches the first rule, so the other rule is ruled out.' : 'That matches another rule, so the first rule is ruled out.',
      rules: matching
    };
  }
  if (String(answer) === String(diagnosis.guess.right)) {
    return {
      holds: false, correct: true, needMore: true,
      message: 'That is the right answer. The rule does not hold every time, so ask one more item.', rules
    };
  }
  return { holds: false, message: 'That answer does not match the rule. Try the item again.', rules };
}
