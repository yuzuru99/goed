import { childName } from './text.js';
import { localAnswer } from './reasoning.js';

export function whyExplanation({ name, subject = '', practice = [] }) {
  const child = childName(name);
  const item = practice[0];
  if (!item) return `When ${child} asks why, work through one question together and ask them to explain each step.`;

  const clock = item.q.match(/^(\d{1,2}):(\d{2})\s*\+\s*(\d+)$/);
  if (clock) {
    const added = Number(clock[3]);
    const toHour = 60 - Number(clock[2]);
    const rest = added - toHour;
    const right = localAnswer(item.q);
    const minutes = (value) => `${value} ${value === 1 ? 'minute' : 'minutes'}`;
    return rest > 0
      ? `When ${child} asks why, start at ${item.q.split(' + ')[0]}. It takes ${minutes(toHour)} to reach the next hour, then ${minutes(rest)} to reach ${right}. Sixty minutes make one new hour.`
      : `When ${child} asks why, start at ${item.q.split(' + ')[0]} and count on ${minutes(added)} to reach ${right}. Sixty minutes make one new hour.`;
  }

  const addition = item.q.match(/^(\d+)\s*\+\s*(\d+)$/);
  if (addition) {
    const left = Number(addition[1]);
    const right = Number(addition[2]);
    const ones = left % 10 + right % 10;
    const carry = Math.floor(ones / 10);
    const tens = Math.floor(left / 10) + Math.floor(right / 10) + carry;
    if (carry) {
      return `When ${child} asks why, add the ones first: ${left % 10} + ${right % 10} = ${ones}. Write ${ones % 10} and carry 1 ten; then ${Math.floor(left / 10)} + ${Math.floor(right / 10)} + 1 = ${tens}, so ${item.q} = ${localAnswer(item.q)}.`;
    }
    return `When ${child} asks why, add the ones first: ${left % 10} + ${right % 10} = ${ones}. There is no carry, so the tens stay at ${tens} and ${item.q} = ${localAnswer(item.q)}.`;
  }

  const subtraction = practice.find((entry) => {
    const parts = entry.q.match(/^(\d+)\s*-\s*(\d+)$/);
    return parts && Number(parts[1]) % 10 < Number(parts[2]) % 10;
  });
  if (subtraction) {
    const parts = subtraction.q.match(/^(\d+)\s*-\s*(\d+)$/);
    const tens = Math.floor(Number(parts[1]) / 10);
    const ones = Number(parts[1]) % 10;
    const take = Number(parts[2]) % 10;
    return `When ${child} asks why, put out ${tens} tens and ${ones} ones. To take away ${take} ${take === 1 ? 'one' : 'ones'}, ${child} has to swap a ten first. That is the step missing from their rule.`;
  }

  if (subject === 'past tense' || !Number.isFinite(Number(item.q))) {
    const right = localAnswer(item.q);
    return `When ${child} asks why, say “${item.q}” with -ed aloud and compare it with “${right}”. ${item.notice}`;
  }

  return `When ${child} asks why, work through “${item.q}” one step at a time. ${item.notice} The correct answer is ${localAnswer(item.q)}.`;
}

export function noRuleAdvice({ name, items = [] }) {
  const child = childName(name);
  const wrong = items.filter((item) => {
    const parts = item.q.match(/^(\d+)\s*-\s*(\d+)$/);
    const right = localAnswer(item.q);
    return parts && right !== null && item.a !== right;
  });
  const noBorrow = wrong.filter((item) => {
    const parts = item.q.match(/^(\d+)\s*-\s*(\d+)$/);
    return Number(parts[1]) % 10 >= Number(parts[2]) % 10;
  });
  const examples = (noBorrow.length >= 2 ? noBorrow : wrong).slice(0, 2);
  if (examples.length < 2) return `Sit with ${child} for two questions and ask them to say each step out loud. Work out together where the first step becomes uncertain.`;
  const first = examples[0].q.replace('-', '−');
  const second = examples[1].q.replace('-', '−');
  return `Sit with ${child} for two of these and ask them to say each step out loud: ${first} and ${second}. ${child} missed both${noBorrow.length >= 2 ? ', and neither needs a ten swapped' : ''}.`;
}
