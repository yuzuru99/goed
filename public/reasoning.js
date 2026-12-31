const pastTense = {
  smile: 'smiled', drop: 'dropped', see: 'saw', sit: 'sat', make: 'made', worry: 'worried',
  go: 'went', jump: 'jumped', bake: 'baked', stop: 'stopped', try: 'tried', carry: 'carried',
  study: 'studied', clap: 'clapped', prefer: 'preferred', jog: 'jogged', run: 'ran'
};

export function localAnswer(text) {
  const clock = String(text).match(/^(\d{1,2}):(\d{2})\s*\+\s*(\d+)$/);
  if (clock) {
    const total = Number(clock[1]) * 60 + Number(clock[2]) + Number(clock[3]);
    const hours = Math.floor(total / 60);
    const hour = Number(clock[1]) > 12 ? String(hours % 24).padStart(2, '0') : String(hours % 12 || 12);
    return `${hour}:${String(total % 60).padStart(2, '0')}`;
  }
  const match = String(text).match(/^(-?\d+(?:\.\d+)?)\s*([+\-x])\s*(-?\d+(?:\.\d+)?)$/);
  if (match) {
    const left = Number(match[1]);
    const right = Number(match[3]);
    return String(match[2] === '+' ? left + right : match[2] === '-' ? left - right : left * right);
  }
  return pastTense[String(text).trim().toLowerCase()] || null;
}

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
