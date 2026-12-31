const pastTense = {
  smile: 'smiled', drop: 'dropped', see: 'saw', sit: 'sat', make: 'made', worry: 'worried',
  go: 'went', jump: 'jumped', bake: 'baked', stop: 'stopped', try: 'tried', carry: 'carried',
  study: 'studied', clap: 'clapped', prefer: 'preferred', jog: 'jogged', run: 'ran'
};

function formatScaled(value, scale) {
  const negative = value < 0;
  const digits = String(Math.abs(value)).padStart(scale + 1, '0');
  const whole = scale ? digits.slice(0, -scale) : digits;
  const fraction = scale ? digits.slice(-scale).replace(/0+$/, '') : '';
  return `${negative ? '-' : ''}${whole}${fraction ? `.${fraction}` : ''}`;
}

export function calculateRight(q) {
  const text = String(q).trim();
  const clock = text.match(/^(\d{1,2}):(\d{2})\s*\+\s*(\d+)$/);
  if (clock) {
    const total = Number(clock[1]) * 60 + Number(clock[2]) + Number(clock[3]);
    const hours = Math.floor(total / 60);
    if (Number(clock[1]) > 12) return `${String(hours % 24).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`;
    return `${hours % 12 || 12}:${String(total % 60).padStart(2, '0')}`;
  }
  const match = text.match(/^(-?\d+(?:\.\d+)?)\s*([+\-x])\s*(-?\d+(?:\.\d+)?)$/);
  if (!match) return null;
  const decimals = (value) => value.includes('.') ? value.split('.')[1].length : 0;
  const scale = Math.max(decimals(match[1]), decimals(match[3]));
  const left = Math.round(Number(match[1]) * 10 ** scale);
  const right = Math.round(Number(match[3]) * 10 ** scale);
  if (match[2] === '+') return formatScaled(left + right, scale);
  if (match[2] === '-') return formatScaled(left - right, scale);
  return formatScaled(left * right, scale * 2);
}

export function localAnswer(text) {
  return calculateRight(text) ?? pastTense[String(text).trim().toLowerCase()] ?? null;
}

export function allAnswersRight(items) {
  return items.length > 0 && items.every((item) => {
    const right = localAnswer(item.q);
    return right !== null && item.a === right;
  });
}
