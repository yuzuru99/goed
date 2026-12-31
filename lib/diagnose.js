import { runFunction } from './sandbox.js';
import { pickQuestions } from './questions.js';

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

async function checkRules(rules, items, budget) {
  const checked = [];
  for (const rule of rules) {
    if (!rule || typeof rule.js !== 'string') continue;
    const run = await runFunction(rule.js, items.map((item) => item.q), {
      pageAnswers: items.map((item) => item.a),
      budget
    });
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

export async function diagnose({ items, step5 }) {
  const page = normaliseItems(items);
  if (page.length < 4) {
    return { outcome: 'unreadable', rounds: 0, rule: null, steps: [], js: null, misfits: [], guess: null, practice: [] };
  }

  let proposals = [];
  let lastChecked = [];
  let bestNearly = null;
  const budget = { deadline: Date.now() + 1000 };
  const nearlyResult = async (rounds) => {
    const chosen = await pickQuestions({ pageItems: page, candidates: [bestNearly.rule], proposals, budget });
    return {
      outcome: 'nearly',
      rounds,
      rule: bestNearly.rule.rule,
      steps: bestNearly.rule.steps || [],
      js: bestNearly.rule.js,
      misfits: bestNearly.rule.misfits,
      guess: chosen.guess,
      practice: chosen.practice,
      slip: bestNearly.slip,
      rules: [{ ...publicRule(bestNearly.rule), guess: chosen.separates[0] ?? null }]
    };
  };
  for (let round = 1; round <= 4; round += 1) {
    const candidate = lastChecked[0] ? { rule: lastChecked[0].rule, steps: lastChecked[0].steps || [], js: lastChecked[0].js } : null;
    const reply = await step5({ kind: 'rules', items: page, candidate, misfits: lastChecked[0]?.misfits || [], round });
    if (reply?.allRight) {
      return { outcome: 'right', rounds: round, rule: null, steps: [], js: null, misfits: [], guess: null, practice: [] };
    }
    const activePage = typeof reply?.slip === 'string' ? page.filter((item) => item.q !== reply.slip) : page;
    if (Array.isArray(reply?.proposals) && reply.proposals.length) proposals = reply.proposals;
    const rules = Array.isArray(reply?.rules) ? reply.rules : [];
    if (!rules.length) {
      if (bestNearly) return nearlyResult(round);
      return { outcome: 'none', rounds: round, rule: null, steps: [], js: null, misfits: [], guess: null, practice: [] };
    }

    const checked = await checkRules(rules, activePage, budget);
    lastChecked = checked;
    const fitting = checked.filter((rule) => rule.matches === activePage.length);
    if (fitting.length) {
      const chosen = await pickQuestions({ pageItems: page, candidates: fitting, proposals, budget });
      const rulesOut = fitting.map((rule, index) => ({ ...publicRule(rule), guess: chosen.separates[index] ?? null }));
      const best = fitting[0];
      return {
        outcome: 'fits',
        rounds: round,
        rule: best.rule,
        steps: best.steps || [],
        js: best.js,
        misfits: [],
        guess: chosen.guess,
        practice: chosen.practice,
        slip: reply.slip || null,
        rules: rulesOut
      };
    }

    const best = checked[0];
    const threshold = Math.ceil((activePage.length * 2) / 3);
    if (best && best.matches >= threshold && best.misfits.length <= 3) {
      if (!bestNearly || best.matches > bestNearly.rule.matches) {
        bestNearly = { rule: best, round, slip: reply.slip || null };
      }
    }
  }

  if (bestNearly) return nearlyResult(4);
  return {
    outcome: 'none',
    rounds: 4,
    rule: null,
    steps: [],
    js: null,
    misfits: lastChecked[0]?.misfits || [],
    guess: null,
    practice: [],
    rules: []
  };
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
      holds: false,
      correct: true,
      needMore: true,
      message: 'That is the right answer. The rule does not hold every time, so ask one more item.',
      rules
    };
  }
  return { holds: false, message: 'That answer does not match the rule. Try the item again.', rules };
}
