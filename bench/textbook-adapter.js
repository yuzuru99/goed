import { textbook } from './textbook.js';
import { checkRules, nearlyThreshold } from '../lib/diagnose.js';
import { localAnswer } from '../lib/answers.js';

export async function textbookCandidates(page) {
  if (!Array.isArray(page.items) || page.items.length < 4) return [];
  if (!textbook.some((rule) => rule.subject === page.subject)) {
    throw new Error(`No textbook list for subject "${page.subject}".`);
  }
  const rules = textbook
    .filter((rule) => rule.subject === page.subject)
    .map((rule) => ({ rule: rule.rule, steps: [], js: `s=>(${rule.fn.toString()})(s)`, source: rule.source, id: rule.id }));
  const checked = [];
  for (const rule of rules) {
    checked.push(...await checkRules([rule], page.items, { remaining: 1000 }, { stopOnError: true }));
  }
  return checked;
}

export async function diagnoseTextbook(page) {
  if (!textbook.some((rule) => rule.subject === page.subject)) {
    throw new Error(`No textbook list for subject "${page.subject}".`);
  }
  if (!Array.isArray(page.items) || page.items.length < 4) return { outcome: 'unreadable', candidates: [] };
  if (page.items.every((item) => {
    const right = localAnswer(item.q);
    return right !== null && item.a === right;
  })) return { outcome: 'right', candidates: [] };
  const candidates = await textbookCandidates(page);
  const qualifying = candidates.filter((rule) => rule.matches >= nearlyThreshold(page.items.length) && rule.misfits.length <= 3);
  const bestMatches = qualifying.reduce((best, rule) => Math.max(best, rule.matches), 0);
  const best = qualifying.filter((rule) => rule.matches === bestMatches);
  if (bestMatches === page.items.length) return { outcome: 'fits', candidates: best, js: best[0]?.js };
  if (best.length) {
    return { outcome: 'nearly', candidates: best, js: best[0]?.js };
  }
  return { outcome: 'none', candidates: [] };
}
