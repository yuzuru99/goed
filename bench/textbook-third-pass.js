const C = 'common classroom observation';

export const thirdPass = [
  {
    id: 'sub-borrow-add-nine', subject: 'subtraction', source: C,
    rule: 'When borrowing, the child adds nine instead of ten to the top digit.',
    fn: s => {
      const m = String(s).match(/(\d+)\s*-\s*(\d+)/); if (!m) return '';
      const n = Math.max(m[1].length, m[2].length);
      const a = m[1].padStart(n, '0').split('').map(Number), b = m[2].padStart(n, '0').split('').map(Number);
      let out = '';
      for (let i = n - 1; i >= 0; i -= 1) {
        let t = a[i];
        if (t < b[i]) {
          t += 9;
          let j = i - 1;
          while (j >= 0 && a[j] === 0) { a[j] = 9; j -= 1; }
          if (j >= 0) a[j] -= 1;
        }
        out = String(t - b[i]) + out;
      }
      return String(Number(out));
    }
  },
  {
    id: 'sub-borrow-add-nine-no-decrement', subject: 'subtraction', source: C,
    rule: 'When borrowing, the child adds nine instead of ten and also forgets to reduce the next digit.',
    fn: s => {
      const m = String(s).match(/(\d+)\s*-\s*(\d+)/); if (!m) return '';
      const n = Math.max(m[1].length, m[2].length);
      const a = m[1].padStart(n, '0').split('').map(Number), b = m[2].padStart(n, '0').split('').map(Number);
      let out = '';
      for (let i = n - 1; i >= 0; i -= 1) {
        const t = a[i] < b[i] ? a[i] + 9 : a[i];
        out = String(t - b[i]) + out;
      }
      return String(Number(out));
    }
  },
  {
    id: 'sub-units-borrow-add-nine', subject: 'subtraction', source: C,
    rule: 'Only in the units column, the child adds nine instead of ten when borrowing.',
    fn: s => {
      const m = String(s).match(/(\d+)\s*-\s*(\d+)/); if (!m) return '';
      const n = Math.max(m[1].length, m[2].length);
      const a = m[1].padStart(n, '0').split('').map(Number), b = m[2].padStart(n, '0').split('').map(Number);
      let out = '';
      for (let i = n - 1; i >= 0; i -= 1) {
        let t = a[i];
        if (t < b[i]) {
          t += i === n - 1 ? 9 : 10;
          let j = i - 1;
          while (j >= 0 && a[j] === 0) { a[j] = 9; j -= 1; }
          if (j >= 0) a[j] -= 1;
        }
        out = String(t - b[i]) + out;
      }
      return String(Number(out));
    }
  },
  {
    id: 'sub-tens-borrow-add-nine', subject: 'subtraction', source: C,
    rule: 'Only in the tens column, the child adds nine instead of ten when borrowing.',
    fn: s => {
      const m = String(s).match(/(\d+)\s*-\s*(\d+)/); if (!m) return '';
      const n = Math.max(m[1].length, m[2].length);
      const a = m[1].padStart(n, '0').split('').map(Number), b = m[2].padStart(n, '0').split('').map(Number);
      let out = '';
      for (let i = n - 1; i >= 0; i -= 1) {
        let t = a[i];
        if (t < b[i]) {
          t += i === n - 2 ? 9 : 10;
          let j = i - 1;
          while (j >= 0 && a[j] === 0) { a[j] = 9; j -= 1; }
          if (j >= 0) a[j] -= 1;
        }
        out = String(t - b[i]) + out;
      }
      return String(Number(out));
    }
  },
  {
    id: 'sub-borrow-decrement-two', subject: 'subtraction', source: C,
    rule: 'When borrowing, the child reduces the borrowed-from digit by two instead of one.',
    fn: s => {
      const m = String(s).match(/(\d+)\s*-\s*(\d+)/); if (!m) return '';
      const n = Math.max(m[1].length, m[2].length);
      const a = m[1].padStart(n, '0').split('').map(Number), b = m[2].padStart(n, '0').split('').map(Number);
      let out = '';
      for (let i = n - 1; i >= 0; i -= 1) {
        let t = a[i];
        if (t < b[i]) {
          t += 10;
          let j = i - 1;
          while (j >= 0 && a[j] === 0) { a[j] = 10; j -= 1; }
          if (j >= 0) a[j] = Math.max(0, a[j] - 2);
        }
        out = String(t - b[i]) + out;
      }
      return String(Number(out));
    }
  },
  {
    id: 'sub-borrow-add-eight', subject: 'subtraction', source: C,
    rule: 'When borrowing, the child adds eight instead of ten to the top digit but reduces the next digit normally.',
    fn: s => {
      const m = String(s).match(/(\d+)\s*-\s*(\d+)/); if (!m) return '';
      const n = Math.max(m[1].length, m[2].length);
      const a = m[1].padStart(n, '0').split('').map(Number), b = m[2].padStart(n, '0').split('').map(Number);
      let out = '';
      for (let i = n - 1; i >= 0; i -= 1) {
        let t = a[i];
        if (t < b[i]) {
          t += 8;
          let j = i - 1;
          while (j >= 0 && a[j] === 0) { a[j] = 9; j -= 1; }
          if (j >= 0) a[j] -= 1;
        }
        out = String(t - b[i]) + out;
      }
      return String(Number(out));
    }
  },
  {
    id: 'sub-borrow-skip-zero', subject: 'subtraction', source: C,
    rule: 'When borrowing across a zero, the child leaves that zero unchanged and borrows from the next digit to its left.',
    fn: s => {
      const m = String(s).match(/(\d+)\s*-\s*(\d+)/); if (!m) return '';
      const n = Math.max(m[1].length, m[2].length);
      const a = m[1].padStart(n, '0').split('').map(Number), b = m[2].padStart(n, '0').split('').map(Number);
      const present = m[2].padStart(n, ' ').split('').map(c => c !== ' ');
      let out = '';
      for (let i = n - 1; i >= 0; i -= 1) {
        let t = a[i];
        if (t < b[i]) {
          t += 10;
          let j = i - 1;
          while (j >= 0 && a[j] === 0) { if (present[j]) a[j] = 0; j -= 1; }
          if (j >= 0) a[j] -= 1;
        }
        out = String(t - b[i]) + out;
      }
      return String(Number(out));
    }
  },
  {
    id: 'sub-zero-write-sum', subject: 'subtraction', source: C,
    rule: 'When the top digit is zero, the child writes the sum of the two digits without borrowing.',
    fn: s => {
      const m = String(s).match(/(\d+)\s*-\s*(\d+)/); if (!m) return '';
      const n = Math.max(m[1].length, m[2].length);
      const a = m[1].padStart(n, '0').split('').map(Number), b = m[2].padStart(n, '0').split('').map(Number);
      let out = '';
      for (let i = n - 1; i >= 0; i -= 1) {
        let t = a[i], d = t - b[i];
        if (t === 0) d = t + b[i];
        else if (t < b[i]) {
          t += 10;
          let j = i - 1;
          while (j >= 0 && a[j] === 0) { a[j] = 9; j -= 1; }
          if (j >= 0) a[j] -= 1;
          d = t - b[i];
        }
        out = String(d) + out;
      }
      return String(Number(out));
    }
  },
  {
    id: 'sub-zero-write-zero', subject: 'subtraction', source: C,
    rule: 'When the top digit is zero, the child writes zero and goes on without borrowing.',
    fn: s => {
      const m = String(s).match(/(\d+)\s*-\s*(\d+)/); if (!m) return '';
      const n = Math.max(m[1].length, m[2].length);
      const a = m[1].padStart(n, '0').split('').map(Number), b = m[2].padStart(n, '0').split('').map(Number);
      let out = '';
      for (let i = n - 1; i >= 0; i -= 1) {
        let t = a[i], d = t - b[i];
        if (t === 0) d = 0;
        else if (t < b[i]) {
          t += 10;
          let j = i - 1;
          while (j >= 0 && a[j] === 0) { a[j] = 9; j -= 1; }
          if (j >= 0) a[j] -= 1;
          d = t - b[i];
        }
        out = String(d) + out;
      }
      return String(Number(out));
    }
  },
  {
    id: 'sub-units-complement-carry', subject: 'subtraction', source: C,
    rule: 'After a units borrow, the child replaces the units difference by its complement to ten and adds one to the tens answer.',
    fn: s => {
      const m = String(s).match(/(\d+)\s*-\s*(\d+)/); if (!m) return '';
      const a = +m[1], b = +m[2], right = a - b;
      if (a % 10 >= b % 10) return String(right);
      return String(right + 20 - 2 * (right % 10));
    }
  },
  {
    id: 'sub-smaller-write-zero', subject: 'subtraction', source: C,
    rule: 'When the top digit is smaller, the child writes zero and goes on without borrowing.',
    fn: s => {
      const m = String(s).match(/(\d+)\s*-\s*(\d+)/); if (!m) return '';
      const n = Math.max(m[1].length, m[2].length);
      const a = m[1].padStart(n, '0').split('').map(Number), b = m[2].padStart(n, '0').split('').map(Number);
      let out = '';
      for (let i = 0; i < n; i += 1) out += String(a[i] < b[i] ? 0 : a[i] - b[i]);
      return String(Number(out));
    }
  },
  {
    id: 'sub-smaller-write-top', subject: 'subtraction', source: C,
    rule: 'When the top digit is smaller, the child copies that top digit without borrowing.',
    fn: s => {
      const m = String(s).match(/(\d+)\s*-\s*(\d+)/); if (!m) return '';
      const n = Math.max(m[1].length, m[2].length);
      const a = m[1].padStart(n, '0').split('').map(Number), b = m[2].padStart(n, '0').split('').map(Number);
      let out = '';
      for (let i = n - 1; i >= 0; i -= 1) {
        let t = a[i], d = t - b[i];
        if (t < b[i]) d = t;
        out = String(d) + out;
      }
      return String(Number(out));
    }
  },
  {
    id: 'sub-smaller-write-sum', subject: 'subtraction', source: C,
    rule: 'When the top digit is smaller, the child writes the sum of the digits without borrowing.',
    fn: s => {
      const m = String(s).match(/(\d+)\s*-\s*(\d+)/); if (!m) return '';
      const n = Math.max(m[1].length, m[2].length);
      const a = m[1].padStart(n, '0').split('').map(Number), b = m[2].padStart(n, '0').split('').map(Number);
      let out = '';
      for (let i = 0; i < n; i += 1) out += String(a[i] < b[i] ? a[i] + b[i] : a[i] - b[i]);
      return String(Number(out));
    }
  },
  {
    id: 'mul-carry-before-tens-product', subject: 'multiplication', source: C,
    rule: 'The child adds the carry to the tens digit before multiplying that digit by the multiplier.',
    fn: s => {
      const m = String(s).match(/(\d+)\s*x\s*(\d+)/i); if (!m) return '';
      const a = +m[1], b = +m[2], p = a % 10 * b, carry = Math.floor(p / 10);
      return String((Math.floor(a / 10) + carry) * b * 10 + p % 10);
    }
  },
  {
    id: 'mul-carry-before-hundreds-product', subject: 'multiplication', source: C,
    rule: 'The child adds the carry from the tens product to the hundreds digit before multiplying it.',
    fn: s => {
      const m = String(s).match(/(\d+)\s*x\s*(\d+)/i); if (!m) return '';
      const a = m[1].split('').map(Number), b = +m[2]; let out = '', carry = 0;
      for (let i = a.length - 1; i >= 0; i -= 1) {
        const t = i < a.length - 2 ? (a[i] + carry) * b : a[i] * b + carry;
        out = String(t % 10) + out; carry = Math.floor(t / 10);
      }
      return String(Number((carry ? carry : '') + out));
    }
  },
  {
    id: 'mul-forget-carry', subject: 'multiplication', source: C,
    rule: 'The child multiplies each digit separately but forgets the carried digit.',
    fn: s => {
      const m = String(s).match(/(\d+)\s*x\s*(\d+)/i); if (!m) return '';
      const b = +m[2]; let out = '';
      for (const d of m[1].split('')) out += String(+d * b % 10);
      return String(Number(out));
    }
  },
  {
    id: 'mul-forget-later-carry', subject: 'multiplication', source: C,
    rule: 'The child carries from the units product but forgets carries from every later product.',
    fn: s => {
      const m = String(s).match(/(\d+)\s*x\s*(\d+)/i); if (!m) return '';
      const a = m[1].split('').map(Number), b = +m[2]; let out = '', carry = 0;
      for (let i = a.length - 1; i >= 0; i -= 1) {
        const t = a[i] * b + (i === a.length - 1 ? carry : 0);
        out = String(t % 10) + out; carry = Math.floor(t / 10);
      }
      return String(Number((carry ? carry : '') + out));
    }
  },
  {
    id: 'mul-carry-to-hundreds', subject: 'multiplication', source: C,
    rule: 'The child sends a units carry to the hundreds column instead of the tens column.',
    fn: s => {
      const m = String(s).match(/(\d+)\s*x\s*(\d+)/i); if (!m) return '';
      const a = +m[1], b = +m[2], carry = Math.floor(a % 10 * b / 10);
      return String(a * b + (carry ? carry * 90 : 0));
    }
  },
  {
    id: 'mul-swap-carry-remainder', subject: 'multiplication', source: C,
    rule: 'The child writes the carried digit and carries the units digit of each product to the next column.',
    fn: s => {
      const m = String(s).match(/(\d+)\s*x\s*(\d+)/i); if (!m) return '';
      const a = m[1].split('').map(Number), b = +m[2]; let out = '', carry = 0;
      for (let i = a.length - 1; i >= 0; i -= 1) {
        const t = a[i] * b + carry;
        out = String(t >= 10 ? Math.floor(t / 10) : t) + out; carry = t >= 10 ? t % 10 : 0;
      }
      return String(Number((carry ? carry : '') + out));
    }
  },
  {
    id: 'add-forget-all-incoming-carries', subject: 'addition', source: C,
    rule: 'The child writes the units digit of each column sum but forgets to carry into the next column.',
    fn: s => {
      const m = String(s).match(/(\d+)\s*\+\s*(\d+)/); if (!m) return '';
      const n = Math.max(m[1].length, m[2].length);
      const a = m[1].padStart(n, '0').split('').map(Number), b = m[2].padStart(n, '0').split('').map(Number);
      let out = '';
      for (let i = n - 1; i >= 0; i -= 1) {
        const t = a[i] + b[i];
        out = String(t % 10) + out;
        if (i === 0 && t >= 10) out = '1' + out;
      }
      return String(Number(out));
    }
  },
  {
    id: 'add-forget-ones-carry', subject: 'addition', source: C,
    rule: 'The child forgets the units carry but handles every later column correctly.',
    fn: s => {
      const m = String(s).match(/(\d+)\s*\+\s*(\d+)/); if (!m) return '';
      const n = Math.max(m[1].length, m[2].length);
      const a = m[1].padStart(n, '0').split('').map(Number), b = m[2].padStart(n, '0').split('').map(Number);
      let out = '', carry = 0;
      for (let i = n - 1; i >= 0; i -= 1) {
        const t = a[i] + b[i] + carry;
        out = String(t % 10) + out; carry = i === n - 1 ? 0 : t >= 10 ? 1 : 0;
      }
      return String(Number((carry ? carry : '') + out));
    }
  },
  {
    id: 'add-carry-to-next-next-column', subject: 'addition', source: C,
    rule: 'The child sends a column carry two places left instead of one place left.',
    fn: s => {
      const m = String(s).match(/(\d+)\s*\+\s*(\d+)/); if (!m) return '';
      const n = Math.max(m[1].length, m[2].length), a = m[1].padStart(n, '0').split('').map(Number), b = m[2].padStart(n, '0').split('').map(Number);
      const digits = Array(n + 2).fill(0);
      for (let i = n - 1; i >= 0; i -= 1) {
        const t = a[i] + b[i] + digits[i + 2];
        digits[i + 2] = t % 10; digits[i] += Math.floor(t / 10);
      }
      return String(Number(digits.join('')));
    }
  },
  {
    id: 'add-swap-carry-remainder', subject: 'addition', source: C,
    rule: 'The child writes the tens digit of a column sum and carries its units digit to the next column.',
    fn: s => {
      const m = String(s).match(/(\d+)\s*\+\s*(\d+)/); if (!m) return '';
      const n = Math.max(m[1].length, m[2].length), a = m[1].padStart(n, '0').split('').map(Number), b = m[2].padStart(n, '0').split('').map(Number);
      let out = '', carry = 0;
      for (let i = n - 1; i >= 0; i -= 1) {
        const t = a[i] + b[i] + carry;
        if (i === 0) { out = String(t % 10) + out; carry = Math.floor(t / 10); }
        else { out = String(t >= 10 ? Math.floor(t / 10) : t) + out; carry = t >= 10 ? t % 10 : 0; }
      }
      return String(Number((carry ? carry : '') + out));
    }
  },
  {
    id: 'add-swap-carry-later-columns', subject: 'addition', source: C,
    rule: 'The child carries units correctly but reverses the carry and written digit in every later column.',
    fn: s => {
      const m = String(s).match(/(\d+)\s*\+\s*(\d+)/); if (!m) return '';
      const n = Math.max(m[1].length, m[2].length), a = m[1].padStart(n, '0').split('').map(Number), b = m[2].padStart(n, '0').split('').map(Number);
      let out = '', carry = 0;
      for (let i = n - 1; i >= 0; i -= 1) {
        const t = a[i] + b[i] + carry, first = i === n - 1;
        if (i === 0 || first) { out = String(t % 10) + out; carry = Math.floor(t / 10); }
        else { out = String(t >= 10 ? Math.floor(t / 10) : t) + out; carry = t >= 10 ? t % 10 : 0; }
      }
      return String(Number((carry ? carry : '') + out));
    }
  },
  {
    id: 'dec-parts-separate', subject: 'adding decimals', source: C,
    rule: 'The child adds the whole parts and the fractional digits separately without carrying from the fractional sum.',
    fn: s => {
      const m = String(s).match(/(\d+(?:\.\d+)?)\s*\+\s*(\d+(?:\.\d+)?)/); if (!m) return '';
      const p = v => v.split('.'), a = p(m[1]), b = p(m[2]);
      const x = +(a[1] || 0), y = +(b[1] || 0);
      return `${+a[0] + +b[0]}.${x + y}`;
    }
  },
  {
    id: 'dec-fraction-carry-to-next-fraction', subject: 'adding decimals', source: C,
    rule: 'The child carries a tenths overflow into the hundredths instead of into the whole-number part.',
    fn: s => {
      const m = String(s).match(/(\d+(?:\.\d+)?)\s*\+\s*(\d+(?:\.\d+)?)/); if (!m) return '';
      const p = v => v.split('.'), a = p(m[1]), b = p(m[2]);
      const k = Math.max((a[1] || '').length, (b[1] || '').length);
      const x = +((a[1] || '').padEnd(k, '0')), y = +((b[1] || '').padEnd(k, '0'));
      const overflow = x + y >= 10 ** k ? 10 ** (k - 1) : 0;
      return `${+a[0] + +b[0]}.${String(x + y + overflow).padStart(k, '0')}`;
    }
  },
  {
    id: 'round-hundred-forty-threshold', subject: 'round to the nearest hundred', source: C,
    rule: 'The child rounds up when the last two digits reach forty instead of fifty.',
    fn: s => {
      const n = Number(String(s).trim()); if (!Number.isFinite(n)) return '';
      return String((Math.floor(n / 100) + (n - Math.floor(n / 100) * 100 >= 40 ? 1 : 0)) * 100);
    }
  },
  {
    id: 'cmp-more-written-digits', subject: 'which decimal is larger', source: C,
    rule: 'The child chooses the decimal with more written digits, including its decimal point.',
    fn: s => {
      const m = String(s).match(/(-?\d+(?:\.\d+)?)\s+or\s+(-?\d+(?:\.\d+)?)/i);
      return m ? (m[1].length === m[2].length ? (+m[1] >= +m[2] ? m[1] : m[2]) : (m[1].length > m[2].length ? m[1] : m[2])) : '';
    }
  },
  {
    id: 'cmp-fewer-written-digits', subject: 'which decimal is larger', source: C,
    rule: 'The child chooses the decimal with fewer written digits, including its decimal point.',
    fn: s => {
      const m = String(s).match(/(-?\d+(?:\.\d+)?)\s+or\s+(-?\d+(?:\.\d+)?)/i);
      return m ? (m[1].length === m[2].length ? (+m[1] >= +m[2] ? m[1] : m[2]) : (m[1].length < m[2].length ? m[1] : m[2])) : '';
    }
  },
  {
    id: 'order-right-to-left', subject: 'work it out', source: C,
    rule: 'The child evaluates the expression strictly from right to left.',
    fn: s => {
      const m = String(s).match(/^\s*(-?\d+)\s*([+x-])\s*(-?\d+)\s*([+x-])\s*(-?\d+)\s*$/i); if (!m) return '';
      const b = +m[3], c = +m[5], second = m[4].toLowerCase();
      const r = second === 'x' ? b * c : second === '+' ? b + c : b - c;
      const first = m[2].toLowerCase();
      return String(first === 'x' ? r * +m[1] : first === '+' ? +m[1] + r : +m[1] - r);
    }
  }
];
