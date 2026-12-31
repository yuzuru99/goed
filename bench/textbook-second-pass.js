const C = 'common classroom observation';
const BB = 'Brown & Burton, Diagnostic Models for Procedural Bugs in Basic Mathematical Skills (1978)';

export const secondPass = [
  {
    id: 'add-write-carry-only', subject: 'addition', source: BB,
    rule: 'The child writes the carried digit in place of the units digit when a column sum reaches ten.',
    fn: s => {
      const m = String(s).match(/(\d+)\s*\+\s*(\d+)/); if (!m) return '';
      const n = Math.max(m[1].length, m[2].length), a = m[1].padStart(n, '0').split('').map(Number), b = m[2].padStart(n, '0').split('').map(Number);
      let out = '', carry = 0;
      for (let i = n - 1; i >= 0; i -= 1) { const t = a[i] + b[i] + carry; out = String(t >= 10 ? Math.floor(t / 10) : t) + out; carry = t >= 10 ? 1 : 0; }
      return String(Number((carry ? carry : '') + out));
    }
  },
  {
    id: 'add-carry-never-reset', subject: 'addition', source: BB,
    rule: 'The child keeps adding the first carried one to every later column instead of clearing it.',
    fn: s => {
      const m = String(s).match(/(\d+)\s*\+\s*(\d+)/); if (!m) return '';
      const n = Math.max(m[1].length, m[2].length), a = m[1].padStart(n, '0').split('').map(Number), b = m[2].padStart(n, '0').split('').map(Number);
      let out = '', carry = 0;
      for (let i = n - 1; i >= 0; i -= 1) { const t = a[i] + b[i] + carry; out = String(t % 10) + out; if (t >= 10) carry = 1; }
      return String(Number((carry ? carry : '') + out));
    }
  },
  {
    id: 'add-ignore-ones', subject: 'addition', source: C,
    rule: 'The child calculates the tens and higher columns but replaces the units answer with zero.',
    fn: s => {
      const m = String(s).match(/(\d+)\s*\+\s*(\d+)/); return m ? String((Number(m[1]) + Number(m[2])) - Number(m[1]) % 10 - Number(m[2]) % 10) : '';
    }
  },
  {
    id: 'add-ignore-hundreds', subject: 'addition', source: C,
    rule: 'The child adds the tens and units but leaves out both hundreds columns.',
    fn: s => {
      const m = String(s).match(/(\d+)\s*\+\s*(\d+)/); if (!m) return '';
      return String((Number(m[1]) % 100) + (Number(m[2]) % 100));
    }
  },
  {
    id: 'add-reverse-first', subject: 'addition', source: C,
    rule: 'The child reverses the digits of the first addend before adding.',
    fn: s => {
      const m = String(s).match(/(\d+)\s*\+\s*(\d+)/); return m ? String(Number(m[1].split('').reverse().join('')) + Number(m[2])) : '';
    }
  },
  {
    id: 'add-drop-zero-digits', subject: 'addition', source: C,
    rule: 'The child treats every zero as an empty place and removes it before adding.',
    fn: s => {
      const m = String(s).match(/(\d+)\s*\+\s*(\d+)/); return m ? String(Number(m[1].replace(/0/g, '')) + Number(m[2].replace(/0/g, ''))) : '';
    }
  },
  {
    id: 'add-units-twice', subject: 'addition', source: C,
    rule: 'The child writes the units digit and also adds the whole units sum to the tens answer.',
    fn: s => {
      const m = String(s).match(/(\d+)\s*\+\s*(\d+)/); if (!m) return '';
      const a = Number(m[1]), b = Number(m[2]), u = a % 10 + b % 10;
      return String(u >= 10 ? a + b + u : a + b);
    }
  },
  {
    id: 'add-one-too-small', subject: 'addition', source: C,
    rule: 'The child’s answer is consistently one less than the correct sum.',
    fn: s => {
      const m = String(s).match(/(\d+)\s*\+\s*(\d+)/); return m ? String(Number(m[1]) + Number(m[2]) - 1) : '';
    }
  },
  {
    id: 'add-copy-first', subject: 'addition', source: C,
    rule: 'The child copies the first addend and ignores the second.',
    fn: s => { const m = String(s).match(/(\d+)\s*\+\s*(\d+)/); return m ? m[1] : ''; }
  },
  {
    id: 'add-drop-final-zero', subject: 'addition', source: C,
    rule: 'The child calculates correctly but removes a trailing zero from the answer.',
    fn: s => {
      const m = String(s).match(/(\d+)\s*\+\s*(\d+)/); if (!m) return '';
      return String(Number(String(Number(m[1]) + Number(m[2])).replace(/0$/, '')) || 0);
    }
  },
  {
    id: 'add-tens-too-large', subject: 'addition', source: C,
    rule: 'The child adds an extra ten for every ten in either addend.',
    fn: s => {
      const m = String(s).match(/(\d+)\s*\+\s*(\d+)/); if (!m) return '';
      return String(Number(m[1]) + Number(m[2]) + 10 * (Math.floor(Number(m[1]) / 10) + Math.floor(Number(m[2]) / 10)));
    }
  },
  {
    id: 'add-concatenate-addends', subject: 'addition', source: C,
    rule: 'The child places the two written addends side by side instead of adding them.',
    fn: s => { const m = String(s).match(/(\d+)\s*\+\s*(\d+)/); return m ? String(Number(m[1] + m[2])) : ''; }
  },
  {
    id: 'mul-carry-never-reset', subject: 'multiplication', source: BB,
    rule: 'The child keeps using the first carried digit in every later column.',
    fn: s => {
      const m = String(s).match(/(\d+)\s*x\s*(\d+)/i); if (!m) return '';
      const n = m[1].length, a = m[1].split('').map(Number), b = Number(m[2]); let out = '', carry = 0;
      for (let i = n - 1; i >= 0; i -= 1) { const t = a[i] * b + carry; out = String(t % 10) + out; if (t >= 10) carry = Math.floor(t / 10); }
      return String(Number((carry ? carry : '') + out));
    }
  },
  {
    id: 'mul-carry-multiply-tens', subject: 'multiplication', source: C,
    rule: 'The child multiplies the tens digit by the carry and then by the multiplier.',
    fn: s => {
      const m = String(s).match(/(\d+)\s*x\s*(\d+)/i); if (!m) return '';
      const a = Number(m[1]), b = Number(m[2]), carry = Math.floor((a % 10 * b) / 10);
      return String(Math.floor(a / 10) * carry * b * 10 + a % 10 * b % 10);
    }
  },
  {
    id: 'mul-only-tens', subject: 'multiplication', source: C,
    rule: 'The child multiplies only the tens digit and ignores the units digit.',
    fn: s => {
      const m = String(s).match(/(\d+)\s*x\s*(\d+)/i); if (!m) return '';
      return String(Number(m[1].slice(-2, -1) || 0) * Number(m[2]) * (m[1].length > 1 ? 10 : 1));
    }
  },
  {
    id: 'mul-strip-zeros', subject: 'multiplication', source: C,
    rule: 'The child removes zeros from the multiplicand as if they were empty places.',
    fn: s => {
      const m = String(s).match(/(\d+)\s*x\s*(\d+)/i); return m ? String(Number(m[1].replace(/0/g, '')) * Number(m[2])) : '';
    }
  },
  {
    id: 'mul-drop-product-zero', subject: 'multiplication', source: C,
    rule: 'The child calculates correctly but drops a trailing zero from the product.',
    fn: s => {
      const m = String(s).match(/(\d+)\s*x\s*(\d+)/i); if (!m) return '';
      return String(Number(String(Number(m[1]) * Number(m[2])).replace(/0$/, '')) || 0);
    }
  },
  {
    id: 'mul-digit-product-then-multiplier', subject: 'multiplication', source: C,
    rule: 'The child multiplies the digits of the multiplicand together and then multiplies by the other number.',
    fn: s => {
      const m = String(s).match(/(\d+)\s*x\s*(\d+)/i); if (!m) return '';
      return String(m[1].split('').reduce((p, d) => p * Number(d), 1) * Number(m[2]));
    }
  },
  {
    id: 'mul-product-digit-sum', subject: 'multiplication', source: C,
    rule: 'The child multiplies correctly but reports the sum of the product’s digits.',
    fn: s => {
      const m = String(s).match(/(\d+)\s*x\s*(\d+)/i); if (!m) return '';
      return String(String(Number(m[1]) * Number(m[2])).split('').reduce((p, d) => p + Number(d), 0));
    }
  },
  {
    id: 'mul-one-too-small', subject: 'multiplication', source: C,
    rule: 'The child’s product is consistently one less than the correct product.',
    fn: s => {
      const m = String(s).match(/(\d+)\s*x\s*(\d+)/i); return m ? String(Number(m[1]) * Number(m[2]) - 1) : '';
    }
  },
  {
    id: 'mul-append-zero', subject: 'multiplication', source: C,
    rule: 'The child appends a zero to every product.',
    fn: s => {
      const m = String(s).match(/(\d+)\s*x\s*(\d+)/i); return m ? `${Number(m[1]) * Number(m[2])}0` : '';
    }
  },
  {
    id: 'mul-copy-multiplicand', subject: 'multiplication', source: C,
    rule: 'The child copies the multiplicand without multiplying.',
    fn: s => { const m = String(s).match(/(\d+)\s*x\s*(\d+)/i); return m ? m[1] : ''; }
  },
  {
    id: 'mul-reverse-multiplier', subject: 'multiplication', source: C,
    rule: 'The child reverses the digits of the multiplier before multiplying.',
    fn: s => {
      const m = String(s).match(/(\d+)\s*x\s*(\d+)/i); return m ? String(Number(m[1]) * Number(m[2].split('').reverse().join(''))) : '';
    }
  },
  {
    id: 'mul-add-partial-twice', subject: 'multiplication', source: C,
    rule: 'The child adds the units partial product a second time after shifting the tens product.',
    fn: s => {
      const m = String(s).match(/(\d+)\s*x\s*(\d+)/i); if (!m) return '';
      const a = Number(m[1]), b = Number(m[2]); return String(Math.floor(a / 10) * b * 10 + 2 * (a % 10 * b));
    }
  },
  {
    id: 'frac-scale-first-only', subject: 'adding fractions', source: C,
    rule: 'The child scales the first numerator to the common denominator but adds the second numerator unchanged.',
    fn: s => {
      const m = String(s).match(/(\d+)\s*\/\s*(\d+)\s*\+\s*(\d+)\s*\/\s*(\d+)/); if (!m) return '';
      const a = +m[1], b = +m[2], c = +m[3], d = +m[4];
      return `${a * d + c}/${b * d}`;
    }
  },
  {
    id: 'frac-scale-second-only', subject: 'adding fractions', source: C,
    rule: 'The child scales the second numerator to the common denominator but adds the first numerator unchanged.',
    fn: s => {
      const m = String(s).match(/(\d+)\s*\/\s*(\d+)\s*\+\s*(\d+)\s*\/\s*(\d+)/); if (!m) return '';
      const a = +m[1], b = +m[2], c = +m[3], d = +m[4];
      return `${a + c * b}/${b * d}`;
    }
  },
  {
    id: 'frac-second-denominator', subject: 'adding fractions', source: C,
    rule: 'The child adds the numerators but always keeps the second denominator.',
    fn: s => {
      const m = String(s).match(/(\d+)\s*\/\s*(\d+)\s*\+\s*(\d+)\s*\/\s*(\d+)/); return m ? `${+m[1] + +m[3]}/${m[4]}` : '';
    }
  },
  {
    id: 'frac-multiply-numerators-keep-denominator', subject: 'adding fractions', source: C,
    rule: 'The child multiplies the numerators and keeps the first denominator.',
    fn: s => {
      const m = String(s).match(/(\d+)\s*\/\s*(\d+)\s*\+\s*(\d+)\s*\/\s*(\d+)/); return m ? `${+m[1] * +m[3]}/${m[2]}` : '';
    }
  },
  {
    id: 'frac-invert-first', subject: 'adding fractions', source: C,
    rule: 'The child turns the first fraction upside down before adding.',
    fn: s => {
      const m = String(s).match(/(\d+)\s*\/\s*(\d+)\s*\+\s*(\d+)\s*\/\s*(\d+)/); if (!m) return '';
      const a = +m[1], b = +m[2], c = +m[3], d = +m[4]; return `${b * d + c * a}/${a * d}`;
    }
  },
  {
    id: 'frac-lcd-unchanged-numerators', subject: 'adding fractions', source: C,
    rule: 'The child finds the least common denominator but does not scale either numerator.',
    fn: s => {
      const m = String(s).match(/(\d+)\s*\/\s*(\d+)\s*\+\s*(\d+)\s*\/\s*(\d+)/); if (!m) return '';
      const b = +m[2], d = +m[4], g = (x, y) => y ? g(y, x % y) : x;
      return `${+m[1] + +m[3]}/${b * d / g(b, d)}`;
    }
  },
  {
    id: 'frac-cross-products-add-numerator', subject: 'adding fractions', source: C,
    rule: 'The child multiplies each numerator by its own denominator and adds the results.',
    fn: s => {
      const m = String(s).match(/(\d+)\s*\/\s*(\d+)\s*\+\s*(\d+)\s*\/\s*(\d+)/); if (!m) return '';
      return `${+m[1] * +m[2] + +m[3] * +m[4]}/${+m[2] + +m[4]}`;
    }
  },
  {
    id: 'frac-correct-numerators-wrong-denominator', subject: 'adding fractions', source: C,
    rule: 'The child scales the numerators correctly but multiplies the original denominators again.',
    fn: s => {
      const m = String(s).match(/(\d+)\s*\/\s*(\d+)\s*\+\s*(\d+)\s*\/\s*(\d+)/); if (!m) return '';
      const a = +m[1], b = +m[2], c = +m[3], d = +m[4];
      return `${a * d * b * d + c * b * b * d}/${b * d * b * d}`;
    }
  },
  {
    id: 'frac-subtract-scaled-numerators', subject: 'adding fractions', source: C,
    rule: 'The child finds a common denominator but subtracts the scaled numerators.',
    fn: s => {
      const m = String(s).match(/(\d+)\s*\/\s*(\d+)\s*\+\s*(\d+)\s*\/\s*(\d+)/); if (!m) return '';
      return `${+m[1] * +m[4] - +m[3] * +m[2]}/${+m[2] * +m[4]}`;
    }
  },
  {
    id: 'frac-divide-each-term', subject: 'adding fractions', source: C,
    rule: 'The child divides each numerator by its denominator and adds the two quotients.',
    fn: s => {
      const m = String(s).match(/(\d+)\s*\/\s*(\d+)\s*\+\s*(\d+)\s*\/\s*(\d+)/);
      return m ? String(Math.round((+m[1] / +m[2] + +m[3] / +m[4]) * 1000) / 1000) : '';
    }
  },
  {
    id: 'frac-reciprocals-add', subject: 'adding fractions', source: C,
    rule: 'The child takes the reciprocal of each fraction before adding.',
    fn: s => {
      const m = String(s).match(/(\d+)\s*\/\s*(\d+)\s*\+\s*(\d+)\s*\/\s*(\d+)/); if (!m) return '';
      return `${+m[2] * +m[4] + +m[1] * +m[3]}/${+m[1] * +m[3]}`;
    }
  },
  {
    id: 'frac-simplify-by-numerator', subject: 'adding fractions', source: C,
    rule: 'The child divides numerator and denominator by the first numerator after adding.',
    fn: s => {
      const m = String(s).match(/(\d+)\s*\/\s*(\d+)\s*\+\s*(\d+)\s*\/\s*(\d+)/); if (!m) return '';
      const a = +m[1], b = +m[2], c = +m[3], d = +m[4]; return `${a * d + c * b}/${a * b * d}`;
    }
  },
  {
    id: 'frac-simplify-halve-both', subject: 'adding fractions', source: C,
    rule: 'The child halves numerator and denominator after every fraction addition.',
    fn: s => {
      const m = String(s).match(/(\d+)\s*\/\s*(\d+)\s*\+\s*(\d+)\s*\/\s*(\d+)/); if (!m) return '';
      const b = +m[2], d = +m[4]; return `${+m[1] * d + +m[3] * b}/${b * d * 2}`;
    }
  },
  {
    id: 'frac-add-one-numerator', subject: 'adding fractions', source: C,
    rule: 'The child adds one extra to the numerator after adding fractions.',
    fn: s => {
      const m = String(s).match(/(\d+)\s*\/\s*(\d+)\s*\+\s*(\d+)\s*\/\s*(\d+)/); if (!m) return '';
      return `${+m[1] * +m[4] + +m[3] * +m[2] + +m[2] * +m[4]}/${+m[2] * +m[4]}`;
    }
  },
  {
    id: 'frac-whole-number-instead', subject: 'adding fractions', source: C,
    rule: 'The child converts the answer to a whole number by rounding it.',
    fn: s => {
      const m = String(s).match(/(\d+)\s*\/\s*(\d+)\s*\+\s*(\d+)\s*\/\s*(\d+)/);
      return m ? String(Math.round(+m[1] / +m[2] + +m[3] / +m[4])) : '';
    }
  },
  {
    id: 'dec-point-from-first', subject: 'adding decimals', source: C,
    rule: 'The child adds as scaled integers but places the point using only the first number’s decimal places.',
    fn: s => {
      const m = String(s).match(/(\d+(?:\.\d+)?)\s*\+\s*(\d+(?:\.\d+)?)/); if (!m) return '';
      const k = Math.max((m[1].split('.')[1] || '').length, (m[2].split('.')[1] || '').length);
      const d = (m[1].split('.')[1] || '').length, n = Math.round(+m[1] * 10 ** k) + Math.round(+m[2] * 10 ** k), text = String(n).padStart(d + 1, '0');
      return d ? `${text.slice(0, -d)}.${text.slice(-d)}` : text;
    }
  },
  {
    id: 'dec-point-total-places', subject: 'adding decimals', source: C,
    rule: 'The child counts the decimal places in both addends and puts that many places in the answer.',
    fn: s => {
      const m = String(s).match(/(\d+(?:\.\d+)?)\s*\+\s*(\d+(?:\.\d+)?)/); if (!m) return '';
      const d = v => (v.split('.')[1] || '').length, k = d(m[1]) + d(m[2]), n = Math.round(+m[1] * 10 ** d(m[1])) + Math.round(+m[2] * 10 ** d(m[2])), text = String(n).padStart(k + 1, '0');
      return k ? `${text.slice(0, -k)}.${text.slice(-k)}` : text;
    }
  },
  {
    id: 'dec-drop-point', subject: 'adding decimals', source: C,
    rule: 'The child calculates the sum correctly but omits the decimal point.',
    fn: s => {
      const m = String(s).match(/(\d+(?:\.\d+)?)\s*\+\s*(\d+(?:\.\d+)?)/); if (!m) return '';
      return String(+m[1] + +m[2]).replace('.', '');
    }
  },
  {
    id: 'dec-round-tenths-first', subject: 'adding decimals', source: C,
    rule: 'The child rounds each addend to one decimal place before adding.',
    fn: s => {
      const m = String(s).match(/(\d+(?:\.\d+)?)\s*\+\s*(\d+(?:\.\d+)?)/);
      return m ? String(Math.round((Math.round(+m[1] * 10) / 10 + Math.round(+m[2] * 10) / 10) * 10) / 10) : '';
    }
  },
  {
    id: 'dec-only-hundredths', subject: 'adding decimals', source: C,
    rule: 'The child keeps only the hundredths digit of each addend and ignores the rest.',
    fn: s => {
      const m = String(s).match(/(\d+(?:\.\d+)?)\s*\+\s*(\d+(?:\.\d+)?)/); if (!m) return '';
      const h = v => Number(((v.split('.')[1] || '').padEnd(2, '0')).slice(-2));
      return String(Math.round((h(m[1]) + h(m[2])) / 100 * 100) / 100);
    }
  },
  {
    id: 'dec-ignore-tenths', subject: 'adding decimals', source: C,
    rule: 'The child ignores the tenths digits and adds only whole parts and later decimal places.',
    fn: s => {
      const m = String(s).match(/(\d+(?:\.\d+)?)\s*\+\s*(\d+(?:\.\d+)?)/); if (!m) return '';
      const f = v => { const p = v.split('.')[1] || ''; return Number(`0.${p.slice(1).padStart(p.length, '0')}`); };
      return String(Math.round((Math.floor(+m[1]) + Math.floor(+m[2]) + f(m[1]) + f(m[2])) * 1000) / 1000);
    }
  },
  {
    id: 'dec-subtract-whole-add-fractions', subject: 'adding decimals', source: C,
    rule: 'The child subtracts the whole-number parts but adds the fractional parts.',
    fn: s => {
      const m = String(s).match(/(\d+(?:\.\d+)?)\s*\+\s*(\d+(?:\.\d+)?)/); if (!m) return '';
      const k = Math.max((m[1].split('.')[1] || '').length, (m[2].split('.')[1] || '').length);
      const n = Math.round((Math.floor(+m[1]) - Math.floor(+m[2]) + (+m[1] % 1) + (+m[2] % 1)) * 10 ** k);
      const text = String(Math.abs(n)).padStart(k + 1, '0');
      return `${n < 0 ? '-' : ''}${text.slice(0, -k)}.${text.slice(-k)}`;
    }
  },
  {
    id: 'dec-multiply', subject: 'adding decimals', source: C,
    rule: 'The child multiplies the two decimals instead of adding them.',
    fn: s => {
      const m = String(s).match(/(\d+(?:\.\d+)?)\s*\+\s*(\d+(?:\.\d+)?)/);
      return m ? String(Math.round(+m[1] * +m[2] * 1000) / 1000) : '';
    }
  },
  {
    id: 'dec-copy-first', subject: 'adding decimals', source: C,
    rule: 'The child copies the first decimal and ignores the second.',
    fn: s => { const m = String(s).match(/(\d+(?:\.\d+)?)\s*\+\s*(\d+(?:\.\d+)?)/); return m ? m[1] : ''; }
  },
  {
    id: 'dec-reverse-second', subject: 'adding decimals', source: C,
    rule: 'The child reverses the digits of the second decimal before adding.',
    fn: s => {
      const m = String(s).match(/(\d+(?:\.\d+)?)\s*\+\s*(\d+(?:\.\d+)?)/);
      return m ? String(Math.round((+m[1] + Number(m[2].split('').reverse().join(''))) * 1000) / 1000) : '';
    }
  },
  {
    id: 'dec-drop-zero-digits', subject: 'adding decimals', source: C,
    rule: 'The child removes zero digits before adding the decimals.',
    fn: s => {
      const m = String(s).match(/(\d+(?:\.\d+)?)\s*\+\s*(\d+(?:\.\d+)?)/); if (!m) return '';
      return String(Number(m[1].replace(/0/g, '').replace('.', '') || 0) + Number(m[2].replace(/0/g, '').replace('.', '') || 0));
    }
  },
  {
    id: 'dec-one-hundredth-too-large', subject: 'adding decimals', source: C,
    rule: 'The child’s decimal sum is consistently one hundredth too large.',
    fn: s => {
      const m = String(s).match(/(\d+(?:\.\d+)?)\s*\+\s*(\d+(?:\.\d+)?)/);
      return m ? String(Math.round((+m[1] + +m[2] + 0.01) * 1000) / 1000) : '';
    }
  },
  {
    id: 'dec-point-before-answer', subject: 'adding decimals', source: C,
    rule: 'The child writes zero point before the entire scaled-integer answer.',
    fn: s => {
      const m = String(s).match(/(\d+(?:\.\d+)?)\s*\+\s*(\d+(?:\.\d+)?)/); if (!m) return '';
      const k = Math.max((m[1].split('.')[1] || '').length, (m[2].split('.')[1] || '').length);
      return `0.${Math.round(+m[1] * 10 ** k) + Math.round(+m[2] * 10 ** k)}`;
    }
  },
  {
    id: 'dec-add-whole-parts-only', subject: 'adding decimals', source: C,
    rule: 'The child adds only the whole-number parts and discards the fractional parts.',
    fn: s => {
      const m = String(s).match(/(\d+(?:\.\d+)?)\s*\+\s*(\d+(?:\.\d+)?)/);
      return m ? String(Math.floor(+m[1]) + Math.floor(+m[2])) : '';
    }
  },
  {
    id: 'dec-one-too-small', subject: 'adding decimals', source: C,
    rule: 'The child’s decimal sum is consistently one less than the correct sum.',
    fn: s => {
      const m = String(s).match(/(\d+(?:\.\d+)?)\s*\+\s*(\d+(?:\.\d+)?)/);
      return m ? String(Math.round((+m[1] + +m[2] - 1) * 1000) / 1000) : '';
    }
  },
  {
    id: 'dec-digit-sum', subject: 'adding decimals', source: C,
    rule: 'The child adds correctly but reports the sum of the answer’s digits.',
    fn: s => {
      const m = String(s).match(/(\d+(?:\.\d+)?)\s*\+\s*(\d+(?:\.\d+)?)/); if (!m) return '';
      return String(String(Math.round((+m[1] + +m[2]) * 1000) / 1000).replace('.', '').split('').reduce((n, d) => n + +d, 0));
    }
  },
  {
    id: 'dec-concatenate-addends', subject: 'adding decimals', source: C,
    rule: 'The child places the two decimal strings side by side instead of adding them.',
    fn: s => { const m = String(s).match(/(\d+(?:\.\d+)?)\s*\+\s*(\d+(?:\.\d+)?)/); return m ? m[1] + m[2] : ''; }
  },
  {
    id: 'dec-fractional-carry-to-tenths-twice', subject: 'adding decimals', source: C,
    rule: 'The child carries one whole from the fractional columns twice.',
    fn: s => {
      const m = String(s).match(/(\d+(?:\.\d+)?)\s*\+\s*(\d+(?:\.\d+)?)/);
      return m ? String(Math.round((+m[1] + +m[2] + ((+m[1] % 1) + (+m[2] % 1) >= 1 ? 1 : 0)) * 1000) / 1000) : '';
    }
  },
  {
    id: 'cmp-always-right', subject: 'which decimal is larger', source: C,
    rule: 'The child always chooses the second decimal without comparing their values.',
    fn: s => { const m = String(s).match(/^\s*(\d+(?:\.\d+)?)\s+or\s+(\d+(?:\.\d+)?)\s*$/i); return m ? m[2] : ''; }
  },
  {
    id: 'cmp-whole-part-only', subject: 'which decimal is larger', source: C,
    rule: 'The child compares only the whole-number parts and chooses the right number on a tie.',
    fn: s => {
      const m = String(s).match(/(\d+(?:\.\d+)?)\s+or\s+(\d+(?:\.\d+)?)/i); return m ? (Math.floor(+m[1]) > Math.floor(+m[2]) ? m[1] : m[2]) : '';
    }
  },
  {
    id: 'cmp-first-fraction-left-tie', subject: 'which decimal is larger', source: C,
    rule: 'The child compares only the tenths digits and chooses the left number on a tie.',
    fn: s => {
      const m = String(s).match(/(\d+(?:\.\d+)?)\s+or\s+(\d+(?:\.\d+)?)/i); if (!m) return '';
      const f = v => +(v.split('.')[1] || '0')[0]; return f(m[1]) >= f(m[2]) ? m[1] : m[2];
    }
  },
  {
    id: 'cmp-hundredths-only', subject: 'which decimal is larger', source: C,
    rule: 'The child compares only the hundredths digits and chooses the right number on a tie.',
    fn: s => {
      const m = String(s).match(/(\d+(?:\.\d+)?)\s+or\s+(\d+(?:\.\d+)?)/i); if (!m) return '';
      const f = v => +((v.split('.')[1] || '').padEnd(2, '0'))[1]; return f(m[1]) > f(m[2]) ? m[1] : m[2];
    }
  },
  {
    id: 'cmp-integer-digits', subject: 'which decimal is larger', source: C,
    rule: 'The child chooses the decimal with more digits before the point, regardless of value.',
    fn: s => {
      const m = String(s).match(/(\d+(?:\.\d+)?)\s+or\s+(\d+(?:\.\d+)?)/i); if (!m) return '';
      const a = m[1].split('.')[0].length, b = m[2].split('.')[0].length;
      return a === b ? (+m[1] >= +m[2] ? m[1] : m[2]) : (a > b ? m[1] : m[2]);
    }
  },
  {
    id: 'cmp-last-digit-smaller', subject: 'which decimal is larger', source: C,
    rule: 'The child compares only the last written digits and chooses the smaller one.',
    fn: s => {
      const m = String(s).match(/(\d+(?:\.\d+)?)\s+or\s+(\d+(?:\.\d+)?)/i); if (!m) return '';
      return +m[1].slice(-1) <= +m[2].slice(-1) ? m[1] : m[2];
    }
  },
  {
    id: 'cmp-closer-to-zero', subject: 'which decimal is larger', source: C,
    rule: 'The child believes the decimal closer to zero is the larger one.',
    fn: s => {
      const m = String(s).match(/(\d+(?:\.\d+)?)\s+or\s+(\d+(?:\.\d+)?)/i); return m ? (+m[1] <= +m[2] ? m[1] : m[2]) : '';
    }
  },
  {
    id: 'cmp-more-trailing-zeros', subject: 'which decimal is larger', source: C,
    rule: 'The child believes adding trailing zeros makes a decimal larger.',
    fn: s => {
      const m = String(s).match(/(\d+(?:\.\d+)?)\s+or\s+(\d+(?:\.\d+)?)/i); if (!m) return '';
      const z = v => (v.match(/0+$/) || [''])[0].length;
      return z(m[1]) === z(m[2]) ? (+m[1] >= +m[2] ? m[1] : m[2]) : (z(m[1]) > z(m[2]) ? m[1] : m[2]);
    }
  },
  {
    id: 'cmp-digit-product', subject: 'which decimal is larger', source: C,
    rule: 'The child chooses the decimal whose nonzero digits have the larger product.',
    fn: s => {
      const m = String(s).match(/(\d+(?:\.\d+)?)\s+or\s+(\d+(?:\.\d+)?)/i); if (!m) return '';
      const p = v => v.replace('.', '').split('').filter(d => d !== '0').reduce((n, d) => n * +d, 1);
      return p(m[1]) >= p(m[2]) ? m[1] : m[2];
    }
  },
  {
    id: 'cmp-middle-digit', subject: 'which decimal is larger', source: C,
    rule: 'The child compares the digits immediately beside the decimal points and chooses the left on a tie.',
    fn: s => {
      const m = String(s).match(/(\d+(?:\.\d+)?)\s+or\s+(\d+(?:\.\d+)?)/i); if (!m) return '';
      const f = v => +v.replace('.', '').slice(-2, -1); return f(m[1]) >= f(m[2]) ? m[1] : m[2];
    }
  },
  {
    id: 'round-ten-units-five', subject: 'round to the nearest ten', source: C,
    rule: 'The child changes the units digit to five instead of zero.',
    fn: s => { const n = Number(String(s).trim()); return Number.isFinite(n) ? String(Math.round(n / 10) * 10 + 5) : ''; }
  },
  {
    id: 'round-ten-first-digit', subject: 'round to the nearest ten', source: C,
    rule: 'The child decides from the first written digit instead of the units digit.',
    fn: s => {
      const t = String(s).trim(), n = Number(t); if (!Number.isFinite(n)) return '';
      return String((Math.floor(n / 10) + (+t[0] >= 5 ? 1 : 0)) * 10);
    }
  },
  {
    id: 'round-ten-next-always', subject: 'round to the nearest ten', source: C,
    rule: 'The child always moves to the following multiple of ten, even at an exact multiple.',
    fn: s => { const n = Number(String(s).trim()); return Number.isFinite(n) ? String((Math.floor(n / 10) + 1) * 10) : ''; }
  },
  {
    id: 'round-ten-tens-only', subject: 'round to the nearest ten', source: C,
    rule: 'The child writes only the tens digit as a one-digit answer.',
    fn: s => { const n = Number(String(s).trim()); return Number.isFinite(n) ? String(Math.abs(Math.floor(n / 10)) % 10) : ''; }
  },
  {
    id: 'round-ten-append-units', subject: 'round to the nearest ten', source: C,
    rule: 'The child rounds the tens but writes the original units digit after the zero.',
    fn: s => { const n = Number(String(s).trim()); return Number.isFinite(n) ? `${Math.round(n / 10) * 10}${Math.abs(n) % 10}` : ''; }
  },
  {
    id: 'round-ten-even', subject: 'round to the nearest ten', source: C,
    rule: 'The child sends exact halves to the even multiple of ten.',
    fn: s => {
      const n = Number(String(s).trim()); if (!Number.isFinite(n)) return '';
      const q = Math.floor(n / 10), r = n - q * 10, up = r > 5 || (r === 5 && Math.abs(q) % 2 === 1);
      return String((q + (up ? 1 : 0)) * 10);
    }
  },
  {
    id: 'round-ten-odd-half', subject: 'round to the nearest ten', source: C,
    rule: 'The child sends every exact half to the odd multiple of ten.',
    fn: s => {
      const n = Number(String(s).trim()); if (!Number.isFinite(n)) return '';
      const q = Math.floor(n / 10), r = n - q * 10, up = r > 5 || (r === 5 && q % 2 === 0);
      return String((q + (up ? 1 : 0)) * 10);
    }
  },
  {
    id: 'round-ten-reverse-threshold', subject: 'round to the nearest ten', source: C,
    rule: 'The child rounds down when the units digit is above five and up when it is five or below.',
    fn: s => {
      const n = Number(String(s).trim()); if (!Number.isFinite(n)) return '';
      const r = n - Math.floor(n / 10) * 10; return String((Math.floor(n / 10) + (r <= 5 ? 1 : 0)) * 10);
    }
  },
  {
    id: 'round-ten-reverse-rounded', subject: 'round to the nearest ten', source: C,
    rule: 'The child rounds correctly but reverses the digits of the rounded answer.',
    fn: s => {
      const n = Number(String(s).trim()); if (!Number.isFinite(n)) return '';
      return String(Math.round(n / 10) * 10).split('').reverse().join('');
    }
  },
  {
    id: 'round-hundred-down', subject: 'round to the nearest hundred', source: C,
    rule: 'The child always rounds down to the preceding multiple of one hundred.',
    fn: s => { const n = Number(String(s).trim()); return Number.isFinite(n) ? String(Math.floor(n / 100) * 100) : ''; }
  },
  {
    id: 'round-hundred-up', subject: 'round to the nearest hundred', source: C,
    rule: 'The child always rounds up to the following multiple of one hundred.',
    fn: s => { const n = Number(String(s).trim()); return Number.isFinite(n) ? String(Math.ceil(n / 100) * 100) : ''; }
  },
  {
    id: 'round-hundred-half-down', subject: 'round to the nearest hundred', source: C,
    rule: 'The child rounds exact halfway cases down to the lower hundred.',
    fn: s => {
      const n = Number(String(s).trim()); if (!Number.isFinite(n)) return '';
      const q = Math.floor(n / 100), r = n - q * 100; return String((q + (r > 50 ? 1 : 0)) * 100);
    }
  },
  {
    id: 'round-hundred-tens-digit', subject: 'round to the nearest hundred', source: C,
    rule: 'The child decides from the tens digit instead of the last two digits.',
    fn: s => {
      const n = Number(String(s).trim()); if (!Number.isFinite(n)) return '';
      return String((Math.floor(n / 100) + (Math.floor(Math.abs(n) / 10) % 10 >= 5 ? 1 : 0)) * 100);
    }
  },
  {
    id: 'round-hundred-units-digit', subject: 'round to the nearest hundred', source: C,
    rule: 'The child decides from the units digit instead of the last two digits.',
    fn: s => {
      const n = Number(String(s).trim()); if (!Number.isFinite(n)) return '';
      return String((Math.floor(n / 100) + (Math.abs(n) % 10 >= 5 ? 1 : 0)) * 100);
    }
  },
  {
    id: 'round-hundred-ten-then-hundred', subject: 'round to the nearest hundred', source: C,
    rule: 'The child rounds to the nearest ten first and then rounds that result to the nearest hundred.',
    fn: s => { const n = Number(String(s).trim()); return Number.isFinite(n) ? String(Math.round(Math.round(n / 10) * 10 / 100) * 100) : ''; }
  },
  {
    id: 'round-hundred-thousand', subject: 'round to the nearest hundred', source: C,
    rule: 'The child rounds to the nearest thousand instead of the nearest hundred.',
    fn: s => { const n = Number(String(s).trim()); return Number.isFinite(n) ? String(Math.round(n / 1000) * 1000) : ''; }
  },
  {
    id: 'round-hundred-ten', subject: 'round to the nearest hundred', source: C,
    rule: 'The child rounds to the nearest ten instead of the nearest hundred.',
    fn: s => { const n = Number(String(s).trim()); return Number.isFinite(n) ? String(Math.round(n / 10) * 10) : ''; }
  },
  {
    id: 'round-hundred-one', subject: 'round to the nearest hundred', source: C,
    rule: 'The child rounds to the nearest one instead of the nearest hundred.',
    fn: s => { const n = Number(String(s).trim()); return Number.isFinite(n) ? String(Math.round(n)) : ''; }
  },
  {
    id: 'round-hundred-digit-sum', subject: 'round to the nearest hundred', source: C,
    rule: 'The child rounds up when the sum of all digits is at least five.',
    fn: s => {
      const t = String(s).trim(), n = Number(t); if (!Number.isFinite(n)) return '';
      const sum = t.replace(/[^0-9]/g, '').split('').reduce((a, d) => a + +d, 0);
      return String((Math.floor(n / 100) + (sum >= 5 ? 1 : 0)) * 100);
    }
  },
  {
    id: 'round-hundred-replace-hundreds', subject: 'round to the nearest hundred', source: C,
    rule: 'The child replaces the hundreds digit with the tens digit and clears the rest.',
    fn: s => {
      const n = Number(String(s).trim()); if (!Number.isFinite(n)) return '';
      return String((Math.floor(n / 100) * 100 + Math.floor(Math.abs(n) / 10) % 10 * 100));
    }
  },
  {
    id: 'round-hundreds-only-digit', subject: 'round to the nearest hundred', source: C,
    rule: 'The child writes only the hundreds digit as a one-digit answer.',
    fn: s => { const n = Number(String(s).trim()); return Number.isFinite(n) ? String(Math.floor(Math.abs(n) / 100) % 10) : ''; }
  },
  {
    id: 'round-hundred-next-always', subject: 'round to the nearest hundred', source: C,
    rule: 'The child always moves to the following hundred, even at an exact multiple.',
    fn: s => { const n = Number(String(s).trim()); return Number.isFinite(n) ? String((Math.floor(n / 100) + 1) * 100) : ''; }
  },
  {
    id: 'round-hundred-tens-parity', subject: 'round to the nearest hundred', source: C,
    rule: 'The child rounds up when the tens digit is odd and down when it is even.',
    fn: s => {
      const n = Number(String(s).trim()); if (!Number.isFinite(n)) return '';
      return String((Math.floor(n / 100) + (Math.floor(Math.abs(n) / 10) % 2)) * 100);
    }
  },
  {
    id: 'order-ignore-middle', subject: 'work it out', source: C,
    rule: 'The child ignores the middle number and combines the first and last numbers with the first sign.',
    fn: s => {
      const m = String(s).match(/^\s*(\d+)\s*([+x])\s*(\d+)\s*([+x])\s*(\d+)\s*$/i); if (!m) return '';
      return String(m[2].toLowerCase() === 'x' ? +m[1] * +m[5] : +m[1] + +m[5]);
    }
  },
  {
    id: 'order-pairwise-products', subject: 'work it out', source: C,
    rule: 'The child multiplies every pair of numbers and adds the three products.',
    fn: s => {
      const m = String(s).match(/^\s*(\d+)\s*([+x])\s*(\d+)\s*([+x])\s*(\d+)\s*$/i); if (!m) return '';
      const a = +m[1], b = +m[3], c = +m[5]; return String(a * b + b * c + a * c);
    }
  },
  {
    id: 'order-product-plus-sum', subject: 'work it out', source: C,
    rule: 'The child multiplies all three numbers and then adds all three numbers.',
    fn: s => {
      const m = String(s).match(/^\s*(\d+)\s*([+x])\s*(\d+)\s*([+x])\s*(\d+)\s*$/i); if (!m) return '';
      const a = +m[1], b = +m[3], c = +m[5]; return String(a * b * c + a + b + c);
    }
  },
  {
    id: 'order-double-middle', subject: 'work it out', source: C,
    rule: 'The child calculates correctly but adds the middle number to the answer again.',
    fn: s => {
      const m = String(s).match(/^\s*(\d+)\s*([+x])\s*(\d+)\s*([+x])\s*(\d+)\s*$/i); if (!m) return '';
      const a = +m[1], b = +m[3], c = +m[5], op = m[2].toLowerCase(), op2 = m[4].toLowerCase();
      let r; if (op === '+' && op2 === '+') r = a + b + c; else if (op === 'x' && op2 === 'x') r = a * b * c; else if (op === '+') r = a + b * c; else r = a * b + c;
      return String(r + b);
    }
  },
  {
    id: 'order-double-first', subject: 'work it out', source: C,
    rule: 'The child calculates correctly but adds the first number to the answer again.',
    fn: s => {
      const m = String(s).match(/^\s*(\d+)\s*([+x])\s*(\d+)\s*([+x])\s*(\d+)\s*$/i); if (!m) return '';
      const a = +m[1], b = +m[3], c = +m[5], op = m[2].toLowerCase(), op2 = m[4].toLowerCase();
      let r; if (op === '+' && op2 === '+') r = a + b + c; else if (op === 'x' && op2 === 'x') r = a * b * c; else if (op === '+') r = a + b * c; else r = a * b + c;
      return String(r + a);
    }
  },
  {
    id: 'order-digit-sum', subject: 'work it out', source: C,
    rule: 'The child calculates correctly but reports the sum of the answer’s digits.',
    fn: s => {
      const m = String(s).match(/^\s*(\d+)\s*([+x])\s*(\d+)\s*([+x])\s*(\d+)\s*$/i); if (!m) return '';
      const a = +m[1], b = +m[3], c = +m[5], op = m[2].toLowerCase(), op2 = m[4].toLowerCase();
      let r; if (op === '+' && op2 === '+') r = a + b + c; else if (op === 'x' && op2 === 'x') r = a * b * c; else if (op === '+') r = a + b * c; else r = a * b + c;
      return String(String(r).split('').reduce((n, d) => n + +d, 0));
    }
  },
  {
    id: 'order-last-product-then-add-all', subject: 'work it out', source: C,
    rule: 'The child multiplies only the last two numbers and then adds all three original numbers.',
    fn: s => {
      const m = String(s).match(/^\s*(\d+)\s*([+x])\s*(\d+)\s*([+x])\s*(\d+)\s*$/i); if (!m) return '';
      return String(+m[3] * +m[5] + +m[1] + +m[3] + +m[5]);
    }
  },
  {
    id: 'order-first-operation-twice', subject: 'work it out', source: C,
    rule: 'The child performs the first operation twice and then uses the last sign with the third number.',
    fn: s => {
      const m = String(s).match(/^\s*(\d+)\s*([+x])\s*(\d+)\s*([+x])\s*(\d+)\s*$/i); if (!m) return '';
      const a = +m[1], b = +m[3], c = +m[5], op = m[2].toLowerCase(), op2 = m[4].toLowerCase();
      const r = op === '+' ? a + b + b : a * b * b;
      return String(op2 === 'x' ? r * c : r + c);
    }
  },
  {
    id: 'order-add-all-times-first', subject: 'work it out', source: C,
    rule: 'The child adds all three numbers and then multiplies by the first number.',
    fn: s => {
      const m = String(s).match(/^\s*(\d+)\s*([+x])\s*(\d+)\s*([+x])\s*(\d+)\s*$/i); if (!m) return '';
      return String((+m[1] + +m[3] + +m[5]) * +m[1]);
    }
  },
  {
    id: 'order-repeated-addition-short', subject: 'work it out', source: C,
    rule: 'The child replaces multiplication by repeated addition but includes one fewer copy.',
    fn: s => {
      const m = String(s).match(/^\s*(\d+)\s*([+x])\s*(\d+)\s*([+x])\s*(\d+)\s*$/i); if (!m) return '';
      const a = +m[1], b = +m[3], c = +m[5], op = m[2].toLowerCase(), op2 = m[4].toLowerCase();
      const add = (x, y) => x * Math.max(0, y - 1);
      if (op === '+' && op2 === '+') return String(a + b + c); if (op === 'x' && op2 === 'x') return String(add(add(a, b), c));
      if (op === '+') return String(a + add(b, c)); return String(add(a, b) + c);
    }
  },
  {
    id: 'clock-no-twelve-wrap', subject: 'the time after so many minutes', source: C,
    rule: 'The child carries minutes past sixty but never changes twelve back to one.',
    fn: s => {
      const m = String(s).match(/(\d{1,2}):(\d{2})\s*\+\s*(\d+)/); if (!m) return '';
      const h = +m[1], total = +m[2] + +m[3]; return `${h + Math.floor(total / 60)}:${String(total % 60).padStart(2, '0')}`;
    }
  },
  {
    id: 'clock-drop-rollover-minutes', subject: 'the time after so many minutes', source: C,
    rule: 'The child advances the hour on rollover but resets the minute field to zero.',
    fn: s => {
      const m = String(s).match(/(\d{1,2}):(\d{2})\s*\+\s*(\d+)/); if (!m) return '';
      const h = +m[1], total = +m[2] + +m[3], hour = (h + Math.floor(total / 60) - 1) % 12 + 1;
      return `${hour}:${total >= 60 ? '00' : String(total).padStart(2, '0')}`;
    }
  },
  {
    id: 'clock-only-carry-above-sixty', subject: 'the time after so many minutes', source: C,
    rule: 'The child carries only when minutes exceed sixty, not when they equal sixty.',
    fn: s => {
      const m = String(s).match(/(\d{1,2}):(\d{2})\s*\+\s*(\d+)/); if (!m) return '';
      const h = +m[1], total = +m[2] + +m[3], q = total > 60 ? Math.floor(total / 60) : 0;
      return `${(h + q - 1) % 12 + 1}:${String(total - q * 60).padStart(2, '0')}`;
    }
  },
  {
    id: 'clock-ten-minute-hours', subject: 'the time after so many minutes', source: C,
    rule: 'The child advances the hour once for every ten added minutes.',
    fn: s => {
      const m = String(s).match(/(\d{1,2}):(\d{2})\s*\+\s*(\d+)/); if (!m) return '';
      return `${(+m[1] + Math.floor(+m[3] / 10) - 1) % 12 + 1}:${m[2]}`;
    }
  },
  {
    id: 'clock-subtract-rollover-hour', subject: 'the time after so many minutes', source: C,
    rule: 'The child subtracts sixty from the minutes but also subtracts an hour.',
    fn: s => {
      const m = String(s).match(/(\d{1,2}):(\d{2})\s*\+\s*(\d+)/); if (!m) return '';
      const h = +m[1], total = +m[2] + +m[3], q = Math.floor(total / 60);
      return `${(h - q - 1 + 120) % 12 + 1}:${String(total - q * 60).padStart(2, '0')}`;
    }
  },
  {
    id: 'clock-extra-hour', subject: 'the time after so many minutes', source: C,
    rule: 'The child always advances the hour by one but calculates the minutes correctly.',
    fn: s => {
      const m = String(s).match(/(\d{1,2}):(\d{2})\s*\+\s*(\d+)/); if (!m) return '';
      const h = +m[1], total = h * 60 + +m[2] + +m[3];
      return `${Math.floor(total / 60) % 12 + 1}:${String(total % 60).padStart(2, '0')}`;
    }
  },
  {
    id: 'clock-swap-fields', subject: 'the time after so many minutes', source: C,
    rule: 'The child calculates the new time correctly but swaps the hour and minute fields.',
    fn: s => {
      const m = String(s).match(/(\d{1,2}):(\d{2})\s*\+\s*(\d+)/); if (!m) return '';
      const total = (+m[1] % 12) * 60 + +m[2] + +m[3], h = Math.floor(total / 60) % 12 || 12, mm = String(total % 60).padStart(2, '0');
      return `${mm}:${String(h).padStart(2, '0')}`;
    }
  },
  {
    id: 'clock-add-sixty-first', subject: 'the time after so many minutes', source: C,
    rule: 'The child adds sixty to the minute field without carrying that extra hour.',
    fn: s => {
      const m = String(s).match(/(\d{1,2}):(\d{2})\s*\+\s*(\d+)/); if (!m) return '';
      return `${m[1]}:${String(+m[2] + +m[3] + 60).padStart(2, '0')}`;
    }
  },
  {
    id: 'clock-complement-minutes', subject: 'the time after so many minutes', source: C,
    rule: 'The child replaces the starting minutes by sixty minus those minutes before adding.',
    fn: s => {
      const m = String(s).match(/(\d{1,2}):(\d{2})\s*\+\s*(\d+)/); if (!m) return '';
      const total = (+m[1] % 12) * 60 + (60 - +m[2]) + +m[3];
      return `${Math.floor(total / 60) % 12 || 12}:${String(total % 60).padStart(2, '0')}`;
    }
  },
  {
    id: 'words-thousand-as-hundred', subject: 'write the number in digits', source: C,
    rule: 'The child treats the word thousand as one hundred.',
    fn: s => {
      const t = { zero: 0, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12, thirteen: 13, fourteen: 14, fifteen: 15, sixteen: 16, seventeen: 17, eighteen: 18, nineteen: 19, twenty: 20, thirty: 30, forty: 40, fifty: 50, sixty: 60, seventy: 70, eighty: 80, ninety: 90 };
      let total = 0, group = 0;
      for (const w of String(s).toLowerCase().replace(/-/g, ' ').split(/\s+/)) {
        if (w === 'hundred') group = Math.max(group, 1) * 100; else if (w === 'thousand') { total += Math.max(group, 1) * 100; group = 0; } else if (t[w] !== undefined) group += t[w];
      }
      return String(total + group);
    }
  },
  {
    id: 'words-scale-additive', subject: 'write the number in digits', source: C,
    rule: 'The child adds the scale words as if three hundred meant three plus one hundred.',
    fn: s => {
      const t = { zero: 0, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12, thirteen: 13, fourteen: 14, fifteen: 15, sixteen: 16, seventeen: 17, eighteen: 18, nineteen: 19, twenty: 20, thirty: 30, forty: 40, fifty: 50, sixty: 60, seventy: 70, eighty: 80, ninety: 90 };
      return String(String(s).toLowerCase().replace(/-/g, ' ').split(/\s+/).reduce((n, w) => n + (t[w] ?? (w === 'hundred' ? 100 : w === 'thousand' ? 1000 : 0)), 0));
    }
  },
  {
    id: 'words-no-zero-placeholders', subject: 'write the number in digits', source: C,
    rule: 'The child writes the named parts side by side without zero placeholders.',
    fn: s => {
      const t = { zero: 0, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12, thirteen: 13, fourteen: 14, fifteen: 15, sixteen: 16, seventeen: 17, eighteen: 18, nineteen: 19, twenty: 20, thirty: 30, forty: 40, fifty: 50, sixty: 60, seventy: 70, eighty: 80, ninety: 90 };
      const nums = String(s).toLowerCase().replace(/-/g, ' ').split(/\s+/).filter(w => t[w] !== undefined).map(w => t[w]);
      return nums.length ? String(Number(nums.join(''))) : '0';
    }
  },
  {
    id: 'words-ignore-thousand', subject: 'write the number in digits', source: C,
    rule: 'The child treats thousand as an ordinary word to ignore and keeps only the remaining group.',
    fn: s => {
      const t = { zero: 0, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12, thirteen: 13, fourteen: 14, fifteen: 15, sixteen: 16, seventeen: 17, eighteen: 18, nineteen: 19, twenty: 20, thirty: 30, forty: 40, fifty: 50, sixty: 60, seventy: 70, eighty: 80, ninety: 90 };
      const after = String(s).toLowerCase().split('thousand')[1] || '';
      let group = 0;
      for (const w of after.replace(/-/g, ' ').split(/\s+/)) {
        if (w === 'hundred') group = Math.max(group, 1) * 100;
        else if (t[w] !== undefined) group += t[w];
      }
      return String(group);
    }
  },
  {
    id: 'words-only-hundreds', subject: 'write the number in digits', source: C,
    rule: 'The child keeps only the hundreds group and ignores the final tens and units.',
    fn: s => {
      const before = String(s).toLowerCase().split('hundred')[0] || '', t = { one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9 };
      return String((t[before.trim()] || 1) * 100);
    }
  },
  {
    id: 'words-reverse-parts', subject: 'write the number in digits', source: C,
    rule: 'The child reads the number words from right to left.',
    fn: s => {
      const t = { zero: 0, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12, thirteen: 13, fourteen: 14, fifteen: 15, sixteen: 16, seventeen: 17, eighteen: 18, nineteen: 19, twenty: 20, thirty: 30, forty: 40, fifty: 50, sixty: 60, seventy: 70, eighty: 80, ninety: 90 };
      let total = 0, group = 0;
      for (const w of String(s).toLowerCase().replace(/-/g, ' ').split(/\s+/).reverse()) {
        if (w === 'hundred') group = Math.max(group, 1) * 100; else if (w === 'thousand') { total += Math.max(group, 1) * 1000; group = 0; } else if (t[w] !== undefined) group += t[w];
      }
      return String(total + group);
    }
  },
  {
    id: 'words-swap-tens-units', subject: 'write the number in digits', source: C,
    rule: 'The child reads the tens and units words in the opposite order.',
    fn: s => {
      const t = { zero: 0, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12, thirteen: 13, fourteen: 14, fifteen: 15, sixteen: 16, seventeen: 17, eighteen: 18, nineteen: 19, twenty: 20, thirty: 30, forty: 40, fifty: 50, sixty: 60, seventy: 70, eighty: 80, ninety: 90 };
      const nums = String(s).toLowerCase().replace(/-/g, ' ').split(/\s+/).filter(w => t[w] !== undefined).map(w => t[w]);
      if (nums.length === 2 && nums[0] >= 20 && nums[0] % 10 === 0) return String(nums[1] * 10 + nums[0] / 10);
      return String(nums.reduce((a, b) => a + b, 0));
    }
  },
  {
    id: 'words-teen-reversed', subject: 'write the number in digits', source: C,
    rule: 'The child reverses the digits of every teen number word.',
    fn: s => {
      const t = { zero: 0, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12, thirteen: 13, fourteen: 14, fifteen: 15, sixteen: 16, seventeen: 17, eighteen: 18, nineteen: 19, twenty: 20, thirty: 30, forty: 40, fifty: 50, sixty: 60, seventy: 70, eighty: 80, ninety: 90 };
      return String(String(s).toLowerCase().replace(/-/g, ' ').split(/\s+/).reduce((n, w) => n + (t[w] !== undefined && t[w] >= 13 && t[w] <= 19 ? +String(t[w]).split('').reverse().join('') : t[w] || 0), 0));
    }
  },
  {
    id: 'words-hyphen-subtract', subject: 'write the number in digits', source: C,
    rule: 'The child treats the hyphen in a compound number as a subtraction sign.',
    fn: s => {
      const m = String(s).toLowerCase().match(/^(\w+)-(\w+)$/); if (!m) return '';
      const t = { twenty: 20, thirty: 30, forty: 40, fifty: 50, sixty: 60, seventy: 70, eighty: 80, ninety: 90, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9 };
      return t[m[1]] !== undefined && t[m[2]] !== undefined ? String(t[m[1]] - t[m[2]]) : '';
    }
  },
  {
    id: 'plural-consonant-y-add-es', subject: 'plural of the word', source: C,
    rule: 'The child adds es after a consonant and y instead of changing y to ies.',
    fn: s => { const w = String(s).trim().toLowerCase(); return /[^aeiou]y$/.test(w) ? `${w}es` : `${w}s`; }
  },
  {
    id: 'plural-vowel-y-add-es', subject: 'plural of the word', source: C,
    rule: 'The child adds es after a vowel and y instead of simply adding s.',
    fn: s => { const w = String(s).trim().toLowerCase(); return /[aeiou]y$/.test(w) ? `${w}es` : `${w}s`; }
  },
  {
    id: 'plural-final-e-add-es', subject: 'plural of the word', source: C,
    rule: 'The child adds es after every final e instead of adding only s.',
    fn: s => { const w = String(s).trim().toLowerCase(); return w.endsWith('e') ? `${w}es` : `${w}s`; }
  },
  {
    id: 'plural-f-fe-add-ves', subject: 'plural of the word', source: C,
    rule: 'The child adds ves after final f or fe instead of replacing the ending.',
    fn: s => { const w = String(s).trim().toLowerCase(); return /f|fe$/.test(w) ? `${w}ves` : `${w}s`; }
  },
  {
    id: 'plural-add-en', subject: 'plural of the word', source: C,
    rule: 'The child adds en to every noun instead of using its actual plural.',
    fn: s => `${String(s).trim().toLowerCase()}en`
  },
  {
    id: 'plural-drop-final-e', subject: 'plural of the word', source: C,
    rule: 'The child drops a final e before adding s.',
    fn: s => { const w = String(s).trim().toLowerCase(); return `${w.endsWith('e') ? w.slice(0, -1) : w}s`; }
  },
  {
    id: 'plural-reverse-answer', subject: 'plural of the word', source: C,
    rule: 'The child forms the plural correctly but reverses its letters.',
    fn: s => {
      const w = String(s).trim().toLowerCase(), ir = { child: 'children', man: 'men', woman: 'women', person: 'people', mouse: 'mice', goose: 'geese', foot: 'feet', tooth: 'teeth', sheep: 'sheep', fish: 'fish', ox: 'oxen' };
      const p = ir[w] || (/[^aeiou]y$/.test(w) ? `${w.slice(0, -1)}ies` : /(?:s|x|z|ch|sh)$/.test(w) ? `${w}es` : `${w}s`);
      return p.split('').reverse().join('');
    }
  },
  {
    id: 'plural-double-before-es', subject: 'plural of the word', source: C,
    rule: 'The child doubles the final consonant before adding es.',
    fn: s => {
      const w = String(s).trim().toLowerCase();
      return /(?:s|x|z|ch|sh)$/.test(w) ? `${w}${w.slice(-1)}es` : `${w}s`;
    }
  },
  {
    id: 'past-always-ing', subject: 'past tense of the verb', source: C,
    rule: 'The child uses an ing form for every past tense.',
    fn: s => {
      const w = String(s).trim().toLowerCase();
      if (w.endsWith('ie')) return `${w.slice(0, -2)}ying`;
      return w.endsWith('e') ? `${w.slice(0, -1)}ing` : `${w}ing`;
    }
  },
  {
    id: 'past-base-en', subject: 'past tense of the verb', source: C,
    rule: 'The child adds en to every verb as a past-tense ending.',
    fn: s => `${String(s).trim().toLowerCase()}en`
  },
  {
    id: 'past-no-cvc-doubling', subject: 'past tense of the verb', source: C,
    rule: 'The child never doubles a final consonant before ed, even after a short vowel.',
    fn: s => {
      const w = String(s).trim().toLowerCase(), ir = { go: 'went', see: 'saw', run: 'ran', sit: 'sat', make: 'made', eat: 'ate', drink: 'drank', swim: 'swam', sing: 'sang', ring: 'rang', come: 'came', become: 'became', write: 'wrote', ride: 'rode', drive: 'drove', speak: 'spoke', break: 'broke', choose: 'chose', take: 'took', give: 'gave', have: 'had', do: 'did', say: 'said', tell: 'told', think: 'thought', buy: 'bought', bring: 'brought', catch: 'caught', teach: 'taught', find: 'found', leave: 'left', lose: 'lost', stand: 'stood', understand: 'understood', get: 'got', keep: 'kept', sleep: 'slept', read: 'read', build: 'built', spend: 'spent', send: 'sent', sell: 'sold', hold: 'held', hear: 'heard', feel: 'felt', meet: 'met', pay: 'paid', lay: 'laid', lead: 'led', fall: 'fell', grow: 'grew', know: 'knew', throw: 'threw', fly: 'flew', blow: 'blew', wake: 'woke', wear: 'wore', tear: 'tore', bear: 'bore', shake: 'shook', steal: 'stole', freeze: 'froze', begin: 'began', bite: 'bit', hide: 'hid', hurt: 'hurt', put: 'put', cut: 'cut', let: 'let', set: 'set', shut: 'shut', cost: 'cost' };
      return ir[w] || (w.endsWith('e') ? `${w}d` : /[^aeiou]y$/.test(w) ? `${w.slice(0, -1)}ied` : `${w}ed`);
    }
  },
  {
    id: 'past-final-e-unchanged', subject: 'past tense of the verb', source: C,
    rule: 'The child leaves every verb ending in e unchanged instead of adding d.',
    fn: s => { const w = String(s).trim().toLowerCase(); return w.endsWith('e') ? w : `${w}ed`; }
  },
  {
    id: 'past-keep-e-add-ed', subject: 'past tense of the verb', source: C,
    rule: 'The child keeps a final e and adds ed instead of adding only d.',
    fn: s => { const w = String(s).trim().toLowerCase(); return w.endsWith('e') ? `${w}ed` : `${w}d`; }
  },
  {
    id: 'past-final-e-add-t', subject: 'past tense of the verb', source: C,
    rule: 'The child adds t rather than d after a final e.',
    fn: s => { const w = String(s).trim().toLowerCase(); return w.endsWith('e') ? `${w}t` : `${w}ed`; }
  },
  {
    id: 'past-consonant-y-add-ed', subject: 'past tense of the verb', source: C,
    rule: 'The child keeps a consonant and y and adds ed instead of changing y to ied.',
    fn: s => {
      const w = String(s).trim().toLowerCase();
      if (/[^aeiou]y$/.test(w)) return `${w}ed`;
      return w.endsWith('e') ? `${w}d` : `${w}ed`;
    }
  },
  {
    id: 'past-y-to-i-only', subject: 'past tense of the verb', source: C,
    rule: 'The child changes a final y to i but leaves off the past-tense ending.',
    fn: s => {
      const w = String(s).trim().toLowerCase();
      if (/[^aeiou]y$/.test(w)) return `${w.slice(0, -1)}i`;
      return w.endsWith('e') ? `${w}d` : `${w}ed`;
    }
  },
  {
    id: 'past-reverse-answer', subject: 'past tense of the verb', source: C,
    rule: 'The child forms the past tense correctly but reverses its letters.',
    fn: s => {
      const w = String(s).trim().toLowerCase(), ir = { go: 'went', see: 'saw', run: 'ran', sit: 'sat', make: 'made', eat: 'ate', drink: 'drank', swim: 'swam', sing: 'sang', ring: 'rang', come: 'came', become: 'became', write: 'wrote', ride: 'rode', drive: 'drove', speak: 'spoke', break: 'broke', choose: 'chose', take: 'took', give: 'gave', have: 'had', do: 'did', say: 'said', tell: 'told', think: 'thought', buy: 'bought', bring: 'brought', catch: 'caught', teach: 'taught', find: 'found', leave: 'left', lose: 'lost', stand: 'stood', understand: 'understood', get: 'got', keep: 'kept', sleep: 'slept', read: 'read', build: 'built', spend: 'spent', send: 'sent', sell: 'sold', hold: 'held', hear: 'heard', feel: 'felt', meet: 'met', pay: 'paid', lay: 'laid', lead: 'led', fall: 'fell', grow: 'grew', know: 'knew', throw: 'threw', fly: 'flew', blow: 'blew', wake: 'woke', wear: 'wore', tear: 'tore', bear: 'bore', shake: 'shook', steal: 'stole', freeze: 'froze', begin: 'began', bite: 'bit', hide: 'hid', hurt: 'hurt', put: 'put', cut: 'cut', let: 'let', set: 'set', shut: 'shut', cost: 'cost' };
      const p = ir[w] || (w.endsWith('e') ? `${w}d` : /[^aeiou]y$/.test(w) ? `${w.slice(0, -1)}ied` : /[^aeiou][aeiou][bcdfgklmnprst]$/.test(w) ? `${w}${w.slice(-1)}ed` : `${w}ed`);
      return p.split('').reverse().join('');
    }
  },
  {
    id: 'article-second-letter', subject: 'a or an before the word', source: C,
    rule: 'The child chooses the article from the second letter instead of the first sound.',
    fn: s => { const w = String(s).trim().toLowerCase(); return /^.[aeiou]/.test(w) ? 'an' : 'a'; }
  },
  {
    id: 'article-first-vowel-anywhere', subject: 'a or an before the word', source: C,
    rule: 'The child uses an whenever any vowel appears in the word.',
    fn: s => /[aeiou]/i.test(String(s)) ? 'an' : 'a'
  },
  {
    id: 'article-e-always-a', subject: 'a or an before the word', source: C,
    rule: 'The child uses a before every word beginning with e, even when e has a vowel sound.',
    fn: s => String(s).trim().toLowerCase().startsWith('e') ? 'a' : (/^[aeiou]/i.test(String(s).trim()) ? 'an' : 'a')
  },
  {
    id: 'article-s-always-an', subject: 'a or an before the word', source: C,
    rule: 'The child uses an before every word beginning with s, even when s has a consonant sound.',
    fn: s => String(s).trim().toLowerCase().startsWith('s') ? 'an' : (/^[aeiou]/i.test(String(s).trim()) ? 'an' : 'a')
  },
  {
    id: 'article-consonant-cluster-an', subject: 'a or an before the word', source: C,
    rule: 'The child uses an before words beginning with two consonants.',
    fn: s => {
      const w = String(s).trim().toLowerCase();
      return /^[^aeiou]{2}/.test(w) ? 'an' : (/^[aeiou]/.test(w) ? 'an' : 'a');
    }
  },
  {
    id: 'article-hyphen', subject: 'a or an before the word', source: C,
    rule: 'The child uses an before every hyphenated word regardless of its first sound.',
    fn: s => String(s).includes('-') ? 'an' : (/^[aeiou]/i.test(String(s).trim()) ? 'an' : 'a')
  },
  {
    id: 'article-acronym-a', subject: 'a or an before the word', source: C,
    rule: 'The child uses a before every acronym regardless of how its name begins.',
    fn: s => { const w = String(s).trim(); return /^[A-Z]{2,}/.test(w) ? 'a' : (/^[aeiou]/i.test(w) ? 'an' : 'a'); }
  },
  {
    id: 'article-eu-one-an', subject: 'a or an before the word', source: C,
    rule: 'The child uses an before eu and one beginnings even though they begin with a y sound.',
    fn: s => {
      const w = String(s).trim().toLowerCase();
      if (/^(?:eu|one)/.test(w)) return 'an';
      if (/^(?:uni|use)/.test(w)) return 'a';
      return /^[aeiou]/.test(w) ? 'an' : 'a';
    }
  },
  {
    id: 'article-all-h-a', subject: 'a or an before the word', source: C,
    rule: 'The child uses an before every h word but a before other spelled vowels.',
    fn: s => {
      const w = String(s).trim().toLowerCase();
      if (/^h/.test(w)) return 'an';
      return 'a';
    }
  },
  {
    id: 'mul-drop-leading-carry', subject: 'multiplication', source: C,
    rule: 'The child calculates every column but omits the final carry into a new leading column.',
    fn: s => {
      const m = String(s).match(/(\d+)\s*x\s*(\d+)/i); if (!m) return '';
      const a = m[1].split('').map(Number), b = +m[2]; let out = '', carry = 0;
      for (let i = a.length - 1; i >= 0; i -= 1) { const t = a[i] * b + carry; out = String(t % 10) + out; carry = Math.floor(t / 10); }
      return String(Number(out));
    }
  },
  {
    id: 'mul-zero-multiplier-as-one', subject: 'multiplication', source: C,
    rule: 'The child treats a zero multiplier as one.',
    fn: s => {
      const m = String(s).match(/(\d+)\s*x\s*(\d+)/i); return m ? String(+m[1] * (+m[2] || 1)) : '';
    }
  },
  {
    id: 'mul-sum-multiplier-digits', subject: 'multiplication', source: C,
    rule: 'The child adds the digits of the multiplier and multiplies by that sum.',
    fn: s => {
      const m = String(s).match(/(\d+)\s*x\s*(\d+)/i); if (!m) return '';
      return String(+m[1] * m[2].split('').reduce((n, d) => n + +d, 0));
    }
  },
  {
    id: 'mul-product-ten-too-large', subject: 'multiplication', source: C,
    rule: 'The child’s product is consistently ten greater than the correct product.',
    fn: s => {
      const m = String(s).match(/(\d+)\s*x\s*(\d+)/i); return m ? String(+m[1] * +m[2] + 10) : '';
    }
  },
  {
    id: 'cmp-first-written-digit', subject: 'which decimal is larger', source: C,
    rule: 'The child compares only the first written digit and chooses the left number on a tie.',
    fn: s => {
      const m = String(s).match(/(\d+(?:\.\d+)?)\s+or\s+(\d+(?:\.\d+)?)/i); if (!m) return '';
      return +m[1][0] >= +m[2][0] ? m[1] : m[2];
    }
  },
  {
    id: 'cmp-round-tenths-left-tie', subject: 'which decimal is larger', source: C,
    rule: 'The child rounds both decimals to tenths before comparing and chooses the left on a tie.',
    fn: s => {
      const m = String(s).match(/(\d+(?:\.\d+)?)\s+or\s+(\d+(?:\.\d+)?)/i); if (!m) return '';
      return Math.round(+m[1] * 10) >= Math.round(+m[2] * 10) ? m[1] : m[2];
    }
  },
  {
    id: 'cmp-round-hundredths-right-tie', subject: 'which decimal is larger', source: C,
    rule: 'The child rounds both decimals to hundredths before comparing and chooses the right on a tie.',
    fn: s => {
      const m = String(s).match(/(\d+(?:\.\d+)?)\s+or\s+(\d+(?:\.\d+)?)/i); if (!m) return '';
      return Math.round(+m[1] * 100) > Math.round(+m[2] * 100) ? m[1] : m[2];
    }
  },
  {
    id: 'cmp-last-two-digits', subject: 'which decimal is larger', source: C,
    rule: 'The child treats the last two written digits as a two-digit number and compares those.',
    fn: s => {
      const m = String(s).match(/(\d+(?:\.\d+)?)\s+or\s+(\d+(?:\.\d+)?)/i); if (!m) return '';
      const n = v => +(v.replace('.', '').slice(-2).padStart(2, '0')); return n(m[1]) >= n(m[2]) ? m[1] : m[2];
    }
  },
  {
    id: 'cmp-fraction-digit-sum', subject: 'which decimal is larger', source: C,
    rule: 'The child chooses the decimal with the larger sum of fractional digits.',
    fn: s => {
      const m = String(s).match(/(\d+(?:\.\d+)?)\s+or\s+(\d+(?:\.\d+)?)/i); if (!m) return '';
      const n = v => (v.split('.')[1] || '').split('').reduce((a, d) => a + +d, 0); return n(m[1]) >= n(m[2]) ? m[1] : m[2];
    }
  },
  {
    id: 'cmp-more-nonzero-digits', subject: 'which decimal is larger', source: C,
    rule: 'The child chooses the decimal with more digits that are not zero.',
    fn: s => {
      const m = String(s).match(/(\d+(?:\.\d+)?)\s+or\s+(\d+(?:\.\d+)?)/i); if (!m) return '';
      const n = v => (v.match(/[1-9]/g) || []).length; return n(m[1]) === n(m[2]) ? (+m[1] >= +m[2] ? m[1] : m[2]) : (n(m[1]) > n(m[2]) ? m[1] : m[2]);
    }
  },
  {
    id: 'cmp-equal-longer', subject: 'which decimal is larger', source: C,
    rule: 'When values are equal, the child chooses the representation with more decimal places.',
    fn: s => {
      const m = String(s).match(/(\d+(?:\.\d+)?)\s+or\s+(\d+(?:\.\d+)?)/i); if (!m) return '';
      const d = v => (v.split('.')[1] || '').length;
      return +m[1] === +m[2] ? (d(m[1]) >= d(m[2]) ? m[1] : m[2]) : (+m[1] > +m[2] ? m[1] : m[2]);
    }
  },
  {
    id: 'round-ten-keep-units-on-up', subject: 'round to the nearest ten', source: C,
    rule: 'The child increases the tens digit when rounding up but keeps the original units digit.',
    fn: s => {
      const n = Number(String(s).trim()); if (!Number.isFinite(n)) return '';
      return String((Math.floor(n / 10) + (Math.abs(n) % 10 >= 5 ? 1 : 0)) * 10 + Math.abs(n) % 10);
    }
  },
  {
    id: 'round-ten-add-on-down', subject: 'round to the nearest ten', source: C,
    rule: 'The child adds ten rather than subtracting ten when rounding down.',
    fn: s => {
      const n = Number(String(s).trim()); if (!Number.isFinite(n)) return '';
      const r = n - Math.floor(n / 10) * 10; return String((Math.floor(n / 10) + (r < 5 ? 1 : 0)) * 10);
    }
  },
  {
    id: 'round-ten-subtract-on-up', subject: 'round to the nearest ten', source: C,
    rule: 'The child subtracts ten rather than adding ten when rounding up.',
    fn: s => {
      const n = Number(String(s).trim()); if (!Number.isFinite(n)) return '';
      const r = n - Math.floor(n / 10) * 10; return String((Math.floor(n / 10) - (r >= 5 ? 1 : 0)) * 10);
    }
  },
  {
    id: 'round-ten-nearest-five', subject: 'round to the nearest ten', source: C,
    rule: 'The child rounds to the nearest multiple of five instead of ten.',
    fn: s => { const n = Number(String(s).trim()); return Number.isFinite(n) ? String(Math.round(n / 5) * 5) : ''; }
  },
  {
    id: 'round-ten-up-nine', subject: 'round to the nearest ten', source: C,
    rule: 'The child uses nine as the units digit after rounding up and zero after rounding down.',
    fn: s => {
      const n = Number(String(s).trim()); if (!Number.isFinite(n)) return '';
      const q = Math.floor(n / 10), r = n - q * 10, up = r >= 5; return `${(q + (up ? 1 : 0)) * 10 - (up ? 1 : 0)}`;
    }
  },
  {
    id: 'round-ten-swap-digits', subject: 'round to the nearest ten', source: C,
    rule: 'The child swaps the tens and units digits instead of rounding.',
    fn: s => {
      const t = String(Math.abs(Number(String(s).trim()))); if (!Number.isFinite(Number(t))) return '';
      return String(Number(t.length > 1 ? t.slice(-1) + t.slice(0, -1) : t));
    }
  },
  {
    id: 'round-ten-even-up', subject: 'round to the nearest ten', source: C,
    rule: 'The child rounds up for even whole numbers and down for odd whole numbers.',
    fn: s => { const n = Number(String(s).trim()); return Number.isFinite(n) ? String((Math.floor(n / 10) + (Math.abs(n) % 2 === 0 ? 1 : 0)) * 10) : ''; }
  },
  {
    id: 'round-ten-tens-plus-units', subject: 'round to the nearest ten', source: C,
    rule: 'The child rounds up when the tens and units digits add to ten or more.',
    fn: s => {
      const n = Number(String(s).trim()); if (!Number.isFinite(n)) return '';
      return String((Math.floor(n / 10) + (Math.floor(Math.abs(n) / 10) % 10 + Math.abs(n) % 10 >= 10 ? 1 : 0)) * 10);
    }
  },
  {
    id: 'round-hundreds-digit-nine', subject: 'round to the nearest hundred', source: C,
    rule: 'The child rounds correctly but changes the hundreds digit to nine and clears the rest.',
    fn: s => {
      const n = Number(String(s).trim()); if (!Number.isFinite(n)) return '';
      return '900';
    }
  },
  {
    id: 'round-hundred-subtract-on-down', subject: 'round to the nearest hundred', source: C,
    rule: 'The child subtracts one hundred rather than adding one hundred when rounding down.',
    fn: s => {
      const n = Number(String(s).trim()); if (!Number.isFinite(n)) return '';
      return String((Math.floor(n / 100) + (n - Math.floor(n / 100) * 100 >= 50 ? 1 : 0) - (n - Math.floor(n / 100) * 100 < 50 ? 1 : 0)) * 100);
    }
  },
  {
    id: 'round-hundred-add-on-up', subject: 'round to the nearest hundred', source: C,
    rule: 'The child adds an extra hundred when rounding up.',
    fn: s => {
      const n = Number(String(s).trim()); if (!Number.isFinite(n)) return '';
      return String((Math.floor(n / 100) + (n - Math.floor(n / 100) * 100 >= 50 ? 2 : 0)) * 100);
    }
  },
  {
    id: 'round-hundred-first-digit', subject: 'round to the nearest hundred', source: C,
    rule: 'The child decides from the first written digit instead of the last two digits.',
    fn: s => {
      const t = String(s).trim(), n = Number(t); if (!Number.isFinite(n)) return '';
      return String((Math.floor(n / 100) + (+t[0] >= 5 ? 1 : 0)) * 100);
    }
  },
  {
    id: 'round-hundred-last-three-threshold', subject: 'round to the nearest hundred', source: C,
    rule: 'The child treats the last three digits as a number and rounds up when it reaches five hundred.',
    fn: s => {
      const n = Number(String(s).trim()); if (!Number.isFinite(n)) return '';
      return String((Math.floor(n / 100) + (Math.abs(n) % 1000 >= 500 ? 1 : 0)) * 100);
    }
  },
  {
    id: 'round-hundred-append-remainder', subject: 'round to the nearest hundred', source: C,
    rule: 'The child rounds the hundreds but writes the original last two digits after the answer.',
    fn: s => {
      const n = Number(String(s).trim()); if (!Number.isFinite(n)) return '';
      return `${Math.round(n / 100) * 100}${String(Math.abs(n) % 100).padStart(2, '0')}`;
    }
  },
  {
    id: 'round-hundred-up-ninety-nine', subject: 'round to the nearest hundred', source: C,
    rule: 'The child uses ninety-nine as the ending after rounding up and zero after rounding down.',
    fn: s => {
      const n = Number(String(s).trim()); if (!Number.isFinite(n)) return '';
      const q = Math.floor(n / 100), r = n - q * 100, up = r >= 50; return `${(q + (up ? 1 : 0)) * 100 - (up ? 1 : 0)}`;
    }
  },
  {
    id: 'round-hundred-keep-units', subject: 'round to the nearest hundred', source: C,
    rule: 'The child rounds the hundreds but keeps the original units digit.',
    fn: s => {
      const n = Number(String(s).trim()); if (!Number.isFinite(n)) return '';
      return String(Math.round(n / 100) * 100 + Math.abs(n) % 10);
    }
  },
  {
    id: 'round-hundred-even', subject: 'round to the nearest hundred', source: C,
    rule: 'The child sends exact halfway cases to the even multiple of one hundred.',
    fn: s => {
      const n = Number(String(s).trim()); if (!Number.isFinite(n)) return '';
      const q = Math.floor(n / 100), r = n - q * 100, up = r > 50 || (r === 50 && Math.abs(q) % 2 === 1);
      return String((q + (up ? 1 : 0)) * 100);
    }
  },
  {
    id: 'round-hundred-sixty-threshold', subject: 'round to the nearest hundred', source: C,
    rule: 'The child rounds up only when the last two digits reach sixty.',
    fn: s => {
      const n = Number(String(s).trim()); if (!Number.isFinite(n)) return '';
      return String((Math.floor(n / 100) + (n - Math.floor(n / 100) * 100 >= 60 ? 1 : 0)) * 100);
    }
  },
  {
    id: 'round-hundred-whole-parity', subject: 'round to the nearest hundred', source: C,
    rule: 'The child rounds up for odd whole numbers and down for even whole numbers.',
    fn: s => { const n = Number(String(s).trim()); return Number.isFinite(n) ? String((Math.floor(n / 100) + (Math.abs(n) % 2)) * 100) : ''; }
  },
  {
    id: 'order-use-second-sign', subject: 'work it out', source: C,
    rule: 'The child ignores the first sign and uses the second sign for both operations.',
    fn: s => {
      const m = String(s).match(/^\s*(\d+)\s*([+x])\s*(\d+)\s*([+x])\s*(\d+)\s*$/i); if (!m) return '';
      const a = +m[1], b = +m[3], c = +m[5], op = m[4].toLowerCase();
      return String(op === 'x' ? a * b * c : a + b + c);
    }
  },
  {
    id: 'order-use-first-sign', subject: 'work it out', source: C,
    rule: 'The child ignores the second sign and uses the first sign for both operations.',
    fn: s => {
      const m = String(s).match(/^\s*(\d+)\s*([+x])\s*(\d+)\s*([+x])\s*(\d+)\s*$/i); if (!m) return '';
      const a = +m[1], b = +m[3], c = +m[5], op = m[2].toLowerCase();
      return String(op === 'x' ? a * b * c : a + b + c);
    }
  },
  {
    id: 'order-adjacent-sums-product', subject: 'work it out', source: C,
    rule: 'The child adds each adjacent pair and multiplies the two pair sums.',
    fn: s => {
      const m = String(s).match(/^\s*(\d+)\s*([+x])\s*(\d+)\s*([+x])\s*(\d+)\s*$/i); if (!m) return '';
      return String((+m[1] + +m[3]) * (+m[3] + +m[5]));
    }
  },
  {
    id: 'order-adjacent-products-sum', subject: 'work it out', source: C,
    rule: 'The child multiplies each adjacent pair and adds the two products.',
    fn: s => {
      const m = String(s).match(/^\s*(\d+)\s*([+x])\s*(\d+)\s*([+x])\s*(\d+)\s*$/i); if (!m) return '';
      return String(+m[1] * +m[3] + +m[3] * +m[5]);
    }
  },
  {
    id: 'order-double-partial-product', subject: 'work it out', source: C,
    rule: 'The child adds the first partial product twice and then adds the third number.',
    fn: s => {
      const m = String(s).match(/^\s*(\d+)\s*([+x])\s*(\d+)\s*([+x])\s*(\d+)\s*$/i); if (!m) return '';
      return String(+m[1] * +m[3] * 2 + +m[5]);
    }
  },
  {
    id: 'order-repeat-addition', subject: 'work it out', source: C,
    rule: 'The child adds all three numbers and then adds the first pair a second time.',
    fn: s => {
      const m = String(s).match(/^\s*(\d+)\s*([+x])\s*(\d+)\s*([+x])\s*(\d+)\s*$/i); if (!m) return '';
      return String(+m[1] + +m[3] + +m[5] + +m[1] + +m[3]);
    }
  },
  {
    id: 'order-reverse-result', subject: 'work it out', source: C,
    rule: 'The child calculates correctly but reverses the digits of the answer.',
    fn: s => {
      const m = String(s).match(/^\s*(\d+)\s*([+x])\s*(\d+)\s*([+x])\s*(\d+)\s*$/i); if (!m) return '';
      const a = +m[1], b = +m[3], c = +m[5], op = m[2].toLowerCase(), op2 = m[4].toLowerCase();
      let r; if (op === '+' && op2 === '+') r = a + b + c; else if (op === 'x' && op2 === 'x') r = a * b * c; else if (op === '+') r = a + b * c; else r = a * b + c;
      return String(Number(String(r).split('').reverse().join('')));
    }
  }
];
