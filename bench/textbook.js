import { secondPass } from './textbook-second-pass.js';

const BB = 'Brown & Burton, Diagnostic Models for Procedural Bugs in Basic Mathematical Skills (1978)';
const VL = 'Resnick, Beyond Error Analysis: The Role of Understanding in Elementary School Arithmetic (1984)';
const RSS = 'Rodríguez-Sánchez, Sánchez-García & López-Fernández, Subtraction: More than an Algorithm? (2020), Table 2';
const CLASSROOM = 'common classroom observation';
const MARCUS = 'Marcus et al., Overregularization in Language Acquisition (1992)';

export const textbook = [
  {
    id: 'sub-add', subject: 'subtraction',
    rule: 'The child adds the two numbers instead of subtracting them.',
    source: CLASSROOM,
    fn: s => {
      const m = String(s).match(/(\d+)\s*-\s*(\d+)/);
      return m ? String(Number(m[1]) + Number(m[2])) : '';
    }
  },
  {
    id: 'sub-copy-smaller-column', subject: 'subtraction',
    rule: 'When a top digit is smaller, the child copies the bottom digit instead of borrowing.',
    source: CLASSROOM,
    fn: s => {
      const m = String(s).match(/(\d+)\s*-\s*(\d+)/);
      if (!m) return '';
      const n = Math.max(m[1].length, m[2].length);
      const a = m[1].padStart(n, '0').split('').map(Number);
      const b = m[2].padStart(n, '0').split('').map(Number);
      let out = '';
      for (let i = 0; i < n; i += 1) out += String(a[i] < b[i] ? b[i] : a[i] - b[i]);
      return String(Number(out));
    }
  },
  {
    id: 'sub-column-smaller-larger', subject: 'subtraction',
    rule: 'The child subtracts the smaller digit from the larger digit in every column without borrowing.',
    source: BB,
    fn: s => {
      const m = String(s).match(/(\d+)\s*-\s*(\d+)/);
      if (!m) return '';
      const n = Math.max(m[1].length, m[2].length);
      const a = m[1].padStart(n, '0').split('').map(Number);
      const b = m[2].padStart(n, '0').split('').map(Number);
      let out = '';
      for (let i = 0; i < n; i += 1) out += String(Math.abs(a[i] - b[i]));
      return String(Number(out));
    }
  },
  {
    id: 'sub-reverse-answer', subject: 'subtraction',
    rule: 'The child calculates the difference correctly but writes its digits in reverse order.',
    source: CLASSROOM,
    fn: s => {
      const m = String(s).match(/(\d+)\s*-\s*(\d+)/);
      return m ? String(Number(String(Number(m[1]) - Number(m[2])).split('').reverse().join(''))) : '';
    }
  },
  {
    id: 'sub-one-too-large', subject: 'subtraction',
    rule: 'The child’s difference is consistently one greater than the correct difference.',
    source: CLASSROOM,
    fn: s => {
      const m = String(s).match(/(\d+)\s*-\s*(\d+)/);
      return m ? String(Number(m[1]) - Number(m[2]) + 1) : '';
    }
  },
  {
    id: 'sub-borrow-no-decrement', subject: 'subtraction',
    rule: 'When a column needs borrowing, the child adds ten to the top digit but never reduces the next column.',
    source: RSS,
    fn: s => {
      const m = String(s).match(/(\d+)\s*-\s*(\d+)/);
      if (!m) return '';
      const n = Math.max(m[1].length, m[2].length);
      const a = m[1].padStart(n, '0').split('').map(Number);
      const b = m[2].padStart(n, '0').split('').map(Number);
      let out = '';
      for (let i = n - 1; i >= 0; i -= 1) {
        let t = a[i];
        if (t < b[i]) t += 10;
        out = String(t - b[i]) + out;
      }
      return String(Number(out));
    }
  },
  {
    id: 'sub-borrow-only-once', subject: 'subtraction',
    rule: 'The child borrows correctly the first time, then adds ten on later borrows without reducing the next column.',
    source: RSS,
    fn: s => {
      const m = String(s).match(/(\d+)\s*-\s*(\d+)/);
      if (!m) return '';
      const n = Math.max(m[1].length, m[2].length);
      const a = m[1].padStart(n, '0').split('').map(Number);
      const b = m[2].padStart(n, '0').split('').map(Number);
      let out = '', borrowed = 0;
      for (let i = n - 1; i >= 0; i -= 1) {
        let t = a[i];
        if (t < b[i]) {
          t += 10;
          if (borrowed === 0) {
            let j = i - 1;
            while (j >= 0 && a[j] === 0) { a[j] = 9; j -= 1; }
            if (j >= 0) a[j] -= 1;
          }
          borrowed += 1;
        }
        out = String(t - b[i]) + out;
      }
      return String(Number(out));
    }
  },
  {
    id: 'sub-borrow-decrement-leftmost-only', subject: 'subtraction',
    rule: 'The child reduces a borrowed-from column only when it is the leftmost column.',
    source: RSS,
    fn: s => {
      const m = String(s).match(/(\d+)\s*-\s*(\d+)/);
      if (!m) return '';
      const n = Math.max(m[1].length, m[2].length);
      const a = m[1].padStart(n, '0').split('').map(Number);
      const b = m[2].padStart(n, '0').split('').map(Number);
      let out = '';
      for (let i = n - 1; i >= 0; i -= 1) {
        let t = a[i];
        if (t < b[i]) {
          t += 10;
          if (i === 1) a[i - 1] -= 1;
        }
        out = String(t - b[i]) + out;
      }
      return String(Number(out));
    }
  },
  {
    id: 'sub-add-borrow-decrement', subject: 'subtraction',
    rule: 'Instead of reducing the next column after borrowing, the child increases it by one.',
    source: RSS,
    fn: s => {
      const m = String(s).match(/(\d+)\s*-\s*(\d+)/);
      if (!m) return '';
      const n = Math.max(m[1].length, m[2].length);
      const a = m[1].padStart(n, '0').split('').map(Number);
      const b = m[2].padStart(n, '0').split('').map(Number);
      let out = '';
      for (let i = n - 1; i >= 0; i -= 1) {
        let t = a[i];
        if (t < b[i]) {
          t += 10;
          if (i > 0) a[i - 1] += 1;
        }
        out = String(t - b[i]) + out;
      }
      return String(Number(out));
    }
  },
  {
    id: 'sub-add-borrow-decrement-no-carry', subject: 'subtraction',
    rule: 'The child increases the borrowed-from digit by one but discards any carry when it becomes ten.',
    source: CLASSROOM,
    fn: s => {
      const m = String(s).match(/(\d+)\s*-\s*(\d+)/);
      if (!m) return '';
      const n = Math.max(m[1].length, m[2].length);
      const a = m[1].padStart(n, '0').split('').map(Number);
      const b = m[2].padStart(n, '0').split('').map(Number);
      let out = '';
      for (let i = n - 1; i >= 0; i -= 1) {
        let t = a[i];
        if (t < b[i]) {
          t += 10;
          if (i > 0) a[i - 1] = (a[i - 1] + 1) % 10;
        }
        out = String(t - b[i]) + out;
      }
      return String(Number(out));
    }
  },
  {
    id: 'sub-borrow-from-one-is-nine', subject: 'subtraction',
    rule: 'When borrowing from a one, the child changes that one to nine.',
    source: RSS,
    fn: s => {
      const m = String(s).match(/(\d+)\s*-\s*(\d+)/);
      if (!m) return '';
      const n = Math.max(m[1].length, m[2].length);
      const a = m[1].padStart(n, '0').split('').map(Number);
      const b = m[2].padStart(n, '0').split('').map(Number);
      let out = '';
      for (let i = n - 1; i >= 0; i -= 1) {
        let t = a[i];
        if (t < b[i]) {
          t += 10;
          if (i > 0) a[i - 1] = a[i - 1] === 1 ? 9 : a[i - 1] - 1;
        }
        out = String(t - b[i]) + out;
      }
      return String(Number(out));
    }
  },
  {
    id: 'sub-borrow-from-one-is-ten', subject: 'subtraction',
    rule: 'When borrowing from a one, the child changes that one to ten.',
    source: RSS,
    fn: s => {
      const m = String(s).match(/(\d+)\s*-\s*(\d+)/);
      if (!m) return '';
      const n = Math.max(m[1].length, m[2].length);
      const a = m[1].padStart(n, '0').split('').map(Number);
      const b = m[2].padStart(n, '0').split('').map(Number);
      let out = '';
      for (let i = n - 1; i >= 0; i -= 1) {
        let t = a[i];
        if (t < b[i]) {
          t += 10;
          if (i > 0) a[i - 1] = a[i - 1] === 1 ? 10 : a[i - 1] - 1;
        }
        out = String(t - b[i]) + out;
      }
      return String(Number(out));
    }
  },
  {
    id: 'sub-borrow-zero-stop', subject: 'subtraction',
    rule: 'When borrowing across a zero, the child changes it to nine but does not continue borrowing to the left.',
    source: VL,
    fn: s => {
      const m = String(s).match(/(\d+)\s*-\s*(\d+)/);
      if (!m) return '';
      const n = Math.max(m[1].length, m[2].length);
      const a = m[1].padStart(n, '0').split('').map(Number);
      const b = m[2].padStart(n, '0').split('').map(Number);
      let out = '';
      for (let i = n - 1; i >= 0; i -= 1) {
        let t = a[i];
        if (t < b[i]) {
          t += 10;
          if (i > 0) {
            if (a[i - 1] === 0) a[i - 1] = 9;
            else a[i - 1] -= 1;
          }
        }
        out = String(t - b[i]) + out;
      }
      return String(Number(out));
    }
  },
  {
    id: 'sub-borrow-zero-ten', subject: 'subtraction',
    rule: 'When borrowing across a zero, the child changes it to ten and stops.',
    source: RSS,
    fn: s => {
      const m = String(s).match(/(\d+)\s*-\s*(\d+)/);
      if (!m) return '';
      const n = Math.max(m[1].length, m[2].length);
      const a = m[1].padStart(n, '0').split('').map(Number);
      const b = m[2].padStart(n, '0').split('').map(Number);
      let out = '';
      for (let i = n - 1; i >= 0; i -= 1) {
        let t = a[i];
        if (t < b[i]) {
          t += 10;
          if (i > 0) {
            if (a[i - 1] === 0) a[i - 1] = 10;
            else a[i - 1] -= 1;
          }
        }
        out = String(t - b[i]) + out;
      }
      return String(Number(out));
    }
  },
  {
    id: 'sub-borrow-across-zero', subject: 'subtraction',
    rule: 'The child skips across zero to borrow but reduces the distant digit once for every column crossed.',
    source: CLASSROOM,
    fn: s => {
      const m = String(s).match(/(\d+)\s*-\s*(\d+)/);
      if (!m) return '';
      const n = Math.max(m[1].length, m[2].length);
      const a = m[1].padStart(n, '0').split('').map(Number);
      const b = m[2].padStart(n, '0').split('').map(Number);
      let out = '';
      for (let i = n - 1; i >= 0; i -= 1) {
        let t = a[i];
        if (t < b[i]) {
          t += 10;
          let j = i - 1, zeros = 0;
          while (j >= 0 && a[j] === 0) { a[j] = 9; zeros += 1; j -= 1; }
          if (j >= 0) a[j] -= zeros + 1;
        }
        out = String(t - b[i]) + out;
      }
      return String(Number(out));
    }
  },
  {
    id: 'sub-zero-as-ten-and-continue', subject: 'subtraction',
    rule: 'When borrowing across a zero above a real digit, the child changes the zero to ten instead of nine and continues left.',
    source: RSS,
    fn: s => {
      const m = String(s).match(/(\d+)\s*-\s*(\d+)/);
      if (!m) return '';
      const n = Math.max(m[1].length, m[2].length);
      const a = m[1].padStart(n, '0').split('').map(Number);
      const b = m[2].padStart(n, '0').split('').map(Number);
      const present = m[2].padStart(n, ' ').split('').map(c => c !== ' ');
      let out = '';
      for (let i = n - 1; i >= 0; i -= 1) {
        let t = a[i];
        if (t < b[i]) {
          t += 10;
          let j = i - 1;
          while (j >= 0 && a[j] === 0) { a[j] = present[j] ? 10 : 9; j -= 1; }
          if (j >= 0) a[j] -= 1;
        }
        out = String(t - b[i]) + out;
      }
      return String(Number(out));
    }
  },
  {
    id: 'sub-borrow-from-bottom', subject: 'subtraction',
    rule: 'When borrowing, the child reduces a digit in the bottom number instead of the top number.',
    source: VL,
    fn: s => {
      const m = String(s).match(/(\d+)\s*-\s*(\d+)/);
      if (!m) return '';
      const n = Math.max(m[1].length, m[2].length);
      const a = m[1].padStart(n, '0').split('').map(Number);
      const b = m[2].padStart(n, '0').split('').map(Number);
      let out = '';
      for (let i = n - 1; i >= 0; i -= 1) {
        let t = a[i];
        if (t < b[i]) {
          t += 10;
          if (i > 0 && b[i - 1] > 0) b[i - 1] -= 1;
        }
        out = String(t - b[i]) + out;
      }
      return String(Number(out));
    }
  },
  {
    id: 'sub-double-decrement-one', subject: 'subtraction',
    rule: 'When borrowing from a one, the child treats it as zero, changes it to nine, and also reduces the next digit.',
    source: RSS,
    fn: s => {
      const m = String(s).match(/(\d+)\s*-\s*(\d+)/);
      if (!m) return '';
      const n = Math.max(m[1].length, m[2].length);
      const a = m[1].padStart(n, '0').split('').map(Number);
      const b = m[2].padStart(n, '0').split('').map(Number);
      let out = '';
      for (let i = n - 1; i >= 0; i -= 1) {
        let t = a[i];
        if (t < b[i]) {
          t += 10;
          if (i > 0) {
            if (a[i - 1] === 1) {
              a[i - 1] = 9;
              if (i > 1) a[i - 2] -= 1;
            } else a[i - 1] -= 1;
          }
        }
        out = String(t - b[i]) + out;
      }
      return String(Number(out));
    }
  },
  {
    id: 'sub-treat-zero-nine', subject: 'subtraction',
    rule: 'In a zero-minus-a-digit column, the child treats the zero as nine and does not borrow.',
    source: CLASSROOM,
    fn: s => {
      const m = String(s).match(/(\d+)\s*-\s*(\d+)/);
      if (!m) return '';
      const n = Math.max(m[1].length, m[2].length);
      const a = m[1].padStart(n, '0').split('').map(Number);
      const b = m[2].padStart(n, '0').split('').map(Number);
      let out = '';
      for (let i = 0; i < n; i += 1) out += String(a[i] === 0 ? 9 - b[i] : Math.abs(a[i] - b[i]));
      return String(Number(out));
    }
  },
  {
    id: 'sub-equal-nine-decrement', subject: 'subtraction',
    rule: 'Whenever the top and bottom digits match, the child writes nine and reduces the next column.',
    source: RSS,
    fn: s => {
      const m = String(s).match(/(\d+)\s*-\s*(\d+)/);
      if (!m) return '';
      const n = Math.max(m[1].length, m[2].length);
      const a = m[1].padStart(n, '0').split('').map(Number);
      const b = m[2].padStart(n, '0').split('').map(Number);
      const present = m[2].padStart(n, ' ').split('').map(c => c !== ' ');
      let out = '';
      for (let i = n - 1; i >= 0; i -= 1) {
        let d;
        if (present[i] && a[i] === b[i]) {
          d = 9;
          if (i > 0) a[i - 1] -= 1;
        } else {
          let t = a[i];
          if (t < b[i]) {
            t += 10;
            let j = i - 1;
            while (j >= 0 && a[j] === 0) { a[j] = 9; j -= 1; }
            if (j >= 0) a[j] -= 1;
          }
          d = t - b[i];
        }
        out = String(d) + out;
      }
      return String(Number(out));
    }
  },
  {
    id: 'sub-once-borrow-always-borrow', subject: 'subtraction',
    rule: 'After the first necessary borrow, the child borrows in every remaining column.',
    source: RSS,
    fn: s => {
      const m = String(s).match(/(\d+)\s*-\s*(\d+)/);
      if (!m) return '';
      const n = Math.max(m[1].length, m[2].length);
      const a = m[1].padStart(n, '0').split('').map(Number);
      const b = m[2].padStart(n, '0').split('').map(Number);
      let out = '', started = false;
      for (let i = n - 1; i >= 0; i -= 1) {
        let t = a[i];
        if (t < b[i] || started) {
          started = true;
          t += 10;
          if (i > 0) a[i - 1] -= 1;
        }
        out = String(t - b[i]) + out;
      }
      return String(Number(out));
    }
  },
  {
    id: 'sub-smaller-larger-with-borrow', subject: 'subtraction',
    rule: 'The child reduces the next column when borrowing but still subtracts the smaller digit from the larger.',
    source: RSS,
    fn: s => {
      const m = String(s).match(/(\d+)\s*-\s*(\d+)/);
      if (!m) return '';
      const n = Math.max(m[1].length, m[2].length);
      const a = m[1].padStart(n, '0').split('').map(Number);
      const b = m[2].padStart(n, '0').split('').map(Number);
      let out = '';
      for (let i = n - 1; i >= 0; i -= 1) {
        if (a[i] < b[i]) {
          let j = i - 1;
          while (j >= 0 && a[j] === 0) { a[j] = 9; j -= 1; }
          if (j >= 0) a[j] -= 1;
        }
        out = String(Math.abs(a[i] - b[i])) + out;
      }
      return String(Number(out));
    }
  },
  {
    id: 'sub-equal-after-borrow-one', subject: 'subtraction',
    rule: 'If equal digits become unequal after a borrow, the child writes one in that column.',
    source: RSS,
    fn: s => {
      const m = String(s).match(/(\d+)\s*-\s*(\d+)/);
      if (!m) return '';
      const n = Math.max(m[1].length, m[2].length);
      const a = m[1].padStart(n, '0').split('').map(Number);
      const original = a.slice(), b = m[2].padStart(n, '0').split('').map(Number);
      const present = m[2].padStart(n, ' ').split('').map(c => c !== ' ');
      let out = '';
      for (let i = n - 1; i >= 0; i -= 1) {
        let d;
        if (present[i] && original[i] === b[i] && a[i] !== original[i]) d = 1;
        else {
          let t = a[i];
          if (t < b[i]) { t += 10; if (i > 0) a[i - 1] -= 1; }
          d = t - b[i];
        }
        out = String(d) + out;
      }
      return String(Number(out));
    }
  },
  {
    id: 'sub-borrow-skip-equal', subject: 'subtraction',
    rule: 'When borrowing, the child does not reduce the next digit if it matches the digit beneath it.',
    source: RSS,
    fn: s => {
      const m = String(s).match(/(\d+)\s*-\s*(\d+)/);
      if (!m) return '';
      const n = Math.max(m[1].length, m[2].length);
      const a = m[1].padStart(n, '0').split('').map(Number);
      const b = m[2].padStart(n, '0').split('').map(Number);
      const present = m[2].padStart(n, ' ').split('').map(c => c !== ' ');
      let out = '';
      for (let i = n - 1; i >= 0; i -= 1) {
        let t = a[i];
        if (t < b[i]) {
          t += 10;
          let j = i - 1;
          while (j >= 0 && a[j] === 0) { a[j] = 9; j -= 1; }
          if (j >= 0 && !(present[j] && a[j] === b[j])) a[j] -= 1;
        }
        out = String(t - b[i]) + out;
      }
      return String(Number(out));
    }
  },
  {
    id: 'sub-nine-as-one-after-borrow', subject: 'subtraction',
    rule: 'After borrowing, the child subtracts one instead of nine from a digit.',
    source: RSS,
    fn: s => {
      const m = String(s).match(/(\d+)\s*-\s*(\d+)/);
      if (!m) return '';
      const n = Math.max(m[1].length, m[2].length);
      const a = m[1].padStart(n, '0').split('').map(Number);
      const b = m[2].padStart(n, '0').split('').map(Number);
      const raised = [];
      let out = '';
      for (let i = n - 1; i >= 0; i -= 1) {
        let t = a[i];
        if (t < b[i]) { raised[i] = true; t += 10; if (i > 0) a[i - 1] -= 1; }
        out = String(raised[i] && b[i] === 9 ? t - 1 : t - b[i]) + out;
      }
      return String(Number(out));
    }
  },
  {
    id: 'sub-ignore-leftmost-one', subject: 'subtraction',
    rule: 'When a leading one has no digit beneath it, the child ignores that column.',
    source: RSS,
    fn: s => {
      const m = String(s).match(/(\d+)\s*-\s*(\d+)/);
      if (!m) return '';
      const a = Number(m[1]), b = Number(m[2]);
      return String(m[1].length > m[2].length && m[1][0] === '1' ? a % 10 ** (m[1].length - 1) - b : a - b);
    }
  },
  {
    id: 'sub-units-add-decrement', subject: 'subtraction',
    rule: 'When the units digit needs borrowing, the child adds the units digits and still reduces the tens.',
    source: RSS,
    fn: s => {
      const m = String(s).match(/(\d+)\s*-\s*(\d+)/);
      if (!m) return '';
      const a = Number(m[1]), b = Number(m[2]);
      if (a % 10 < b % 10) {
        const rest = Math.floor(a / 10) - Math.floor(b / 10) - 1;
        return String(rest * 10 + (a % 10 + b % 10));
      }
      return String(a - b);
    }
  },
  {
    id: 'sub-units-add-no-decrement', subject: 'subtraction',
    rule: 'When the units digit needs borrowing, the child adds the units digits and does not reduce the tens.',
    source: RSS,
    fn: s => {
      const m = String(s).match(/(\d+)\s*-\s*(\d+)/);
      if (!m) return '';
      const a = Number(m[1]), b = Number(m[2]);
      if (a % 10 < b % 10) return String((Math.floor(a / 10) - Math.floor(b / 10)) * 10 + a % 10 + b % 10);
      return String(a - b);
    }
  },
  {
    id: 'sub-units-one-too-large', subject: 'subtraction',
    rule: 'After a units borrow, the child writes a units answer one too large.',
    source: RSS,
    fn: s => {
      const m = String(s).match(/(\d+)\s*-\s*(\d+)/);
      if (!m) return '';
      const a = Number(m[1]), b = Number(m[2]);
      return a % 10 < b % 10 ? String(a - b + 1) : String(a - b);
    }
  },
  {
    id: 'sub-units-write-bottom', subject: 'subtraction',
    rule: 'When the units digit needs borrowing, the child copies the bottom units digit as the answer.',
    source: RSS,
    fn: s => {
      const m = String(s).match(/(\d+)\s*-\s*(\d+)/);
      if (!m) return '';
      const a = Number(m[1]), b = Number(m[2]);
      if (a % 10 < b % 10) return String((Math.floor(a / 10) - Math.floor(b / 10) - 1) * 10 + b % 10);
      return String(a - b);
    }
  },
  {
    id: 'sub-zero-bottom-decrements', subject: 'subtraction',
    rule: 'The child treats every zero in the bottom number as a reason to reduce the next top digit.',
    source: CLASSROOM,
    fn: s => {
      const m = String(s).match(/(\d+)\s*-\s*(\d+)/);
      if (!m) return '';
      const n = Math.max(m[1].length, m[2].length);
      const a = m[1].padStart(n, '0').split('').map(Number);
      const b = m[2].padStart(n, '0').split('').map(Number);
      const present = m[2].padStart(n, ' ').split('').map(c => c !== ' ');
      let out = '';
      for (let i = n - 1; i >= 0; i -= 1) {
        let t = a[i];
        if (present[i] && b[i] === 0) {
          let j = i - 1;
          while (j >= 0 && a[j] === 0) { a[j] = 9; j -= 1; }
          if (j >= 0) a[j] -= 1;
        } else if (t < b[i]) {
          t += 10;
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
    id: 'sub-borrow-add-digits', subject: 'subtraction',
    rule: 'When a column needs borrowing, the child adds the two digits instead of adding ten and subtracting.',
    source: CLASSROOM,
    fn: s => {
      const m = String(s).match(/(\d+)\s*-\s*(\d+)/);
      if (!m) return '';
      const n = Math.max(m[1].length, m[2].length);
      const a = m[1].padStart(n, '0').split('').map(Number);
      const b = m[2].padStart(n, '0').split('').map(Number);
      let out = '';
      for (let i = n - 1; i >= 0; i -= 1) {
        let t = a[i], d;
        if (t < b[i]) {
          d = t + b[i];
          if (i > 0) a[i - 1] -= 1;
        } else d = t - b[i];
        out = String(d) + out;
      }
      return String(Number(out));
    }
  },
  {
    id: 'sub-zero-over-zero-borrow', subject: 'subtraction',
    rule: 'When borrowing through a zero above another zero, the child leaves the zero unchanged and reduces the next digit.',
    source: RSS,
    fn: s => {
      const m = String(s).match(/(\d+)\s*-\s*(\d+)/);
      if (!m) return '';
      const n = Math.max(m[1].length, m[2].length);
      const a = m[1].padStart(n, '0').split('').map(Number);
      const b = m[2].padStart(n, '0').split('').map(Number);
      const present = m[2].padStart(n, ' ').split('').map(c => c !== ' ');
      let out = '';
      for (let i = n - 1; i >= 0; i -= 1) {
        let t = a[i];
        if (t < b[i]) {
          t += 10;
          if (i > 0 && a[i - 1] === 0 && present[i - 1] && b[i - 1] === 0) {
            if (i > 1) a[i - 2] -= 1;
          } else {
            let j = i - 1;
            while (j >= 0 && a[j] === 0) { a[j] = 9; j -= 1; }
            if (j >= 0) a[j] -= 1;
          }
        }
        const d = t - b[i];
        out = String(d) + out;
      }
      return String(Number(out));
    }
  },
  {
    id: 'sub-reversed-operands', subject: 'subtraction',
    rule: 'The child subtracts the top number from the bottom number.',
    source: CLASSROOM,
    fn: s => {
      const m = String(s).match(/(\d+)\s*-\s*(\d+)/);
      return m ? String(Number(m[2]) - Number(m[1])) : '';
    }
  },
  {
    id: 'sub-add-back', subject: 'subtraction',
    rule: 'After subtracting, the child adds the whole bottom number back and reports the top number.',
    source: CLASSROOM,
    fn: s => {
      const m = String(s).match(/(\d+)\s*-\s*(\d+)/);
      return m ? m[1] : '';
    }
  },
  {
    id: 'sub-digit-sum', subject: 'subtraction',
    rule: 'The child gives the sum of the digits of the correct difference instead of the difference.',
    source: CLASSROOM,
    fn: s => {
      const m = String(s).match(/(\d+)\s*-\s*(\d+)/);
      if (!m) return '';
      const r = String(Number(m[1]) - Number(m[2]));
      return String(r.split('').reduce((n, d) => n + Number(d), 0));
    }
  },
  {
    id: 'sub-ten-too-large', subject: 'subtraction',
    rule: 'The child’s difference is consistently ten greater than the correct difference.',
    source: CLASSROOM,
    fn: s => {
      const m = String(s).match(/(\d+)\s*-\s*(\d+)/);
      return m ? String(Number(m[1]) - Number(m[2]) + 10) : '';
    }
  },
  {
    id: 'sub-zero-minus-bottom', subject: 'subtraction',
    rule: 'Without borrowing, the child writes the bottom digit beneath a top zero and subtracts directly elsewhere.',
    source: RSS,
    fn: s => {
      const m = String(s).match(/(\d+)\s*-\s*(\d+)/);
      if (!m) return '';
      const n = Math.max(m[1].length, m[2].length);
      const a = m[1].padStart(n, '0').split('').map(Number);
      const b = m[2].padStart(n, '0').split('').map(Number);
      let out = '';
      for (let i = 0; i < n; i += 1) out += String(a[i] === 0 ? b[i] : a[i] < b[i] ? a[i] + 10 - b[i] : a[i] - b[i]);
      return String(Number(out));
    }
  },
  {
    id: 'add-no-carry', subject: 'addition',
    rule: 'The child writes each column sum without trading ten ones for a ten or ten tens for a hundred.',
    source: CLASSROOM,
    fn: s => {
      const m = String(s).match(/(\d+)\s*\+\s*(\d+)/);
      if (!m) return '';
      const n = Math.max(m[1].length, m[2].length);
      const a = m[1].padStart(n, '0').split('').map(Number);
      const b = m[2].padStart(n, '0').split('').map(Number);
      let out = '';
      for (let i = 0; i < n; i += 1) out += String(a[i] + b[i]);
      return String(Number(out));
    }
  },
  {
    id: 'add-carry-to-ones', subject: 'addition',
    rule: 'The child notices a carry but adds it to the units answer instead of the tens column.',
    source: CLASSROOM,
    fn: s => {
      const m = String(s).match(/(\d+)\s*\+\s*(\d+)/);
      if (!m) return '';
      const a = Number(m[1]), b = Number(m[2]);
      const ones = a % 10 + b % 10;
      if (ones < 10) return String(a + b);
      return String((Math.floor(a / 10) + Math.floor(b / 10)) * 10 + ones + 1);
    }
  },
  {
    id: 'add-carry-full-column', subject: 'addition',
    rule: 'The child carries the whole units-column sum into the tens column instead of carrying one.',
    source: CLASSROOM,
    fn: s => {
      const m = String(s).match(/(\d+)\s*\+\s*(\d+)/);
      if (!m) return '';
      const a = Number(m[1]), b = Number(m[2]);
      const ones = a % 10 + b % 10;
      if (ones < 10) return String(a + b);
      return String((Math.floor(a / 10) + Math.floor(b / 10) + ones) * 10 + ones % 10);
    }
  },
  {
    id: 'add-carry-twice', subject: 'addition',
    rule: 'The child carries two into the next column whenever a carry is needed.',
    source: CLASSROOM,
    fn: s => {
      const m = String(s).match(/(\d+)\s*\+\s*(\d+)/);
      if (!m) return '';
      const a = Number(m[1]), b = Number(m[2]);
      const ones = a % 10 + b % 10;
      if (ones < 10) return String(a + b);
      return String(a + b + 10);
    }
  },
  {
    id: 'add-carry-ten', subject: 'addition',
    rule: 'The child carries ten into the next column whenever a carry is needed.',
    source: CLASSROOM,
    fn: s => {
      const m = String(s).match(/(\d+)\s*\+\s*(\d+)/);
      if (!m) return '';
      const a = Number(m[1]), b = Number(m[2]);
      return a % 10 + b % 10 >= 10 ? String(a + b + 90) : String(a + b);
    }
  },
  {
    id: 'add-left-align', subject: 'addition',
    rule: 'The child lines the numbers up on the left and adds the resulting columns without carrying.',
    source: CLASSROOM,
    fn: s => {
      const m = String(s).match(/(\d+)\s*\+\s*(\d+)/);
      if (!m) return '';
      const n = Math.max(m[1].length, m[2].length);
      const a = m[1].padEnd(n, '0').split('').map(Number);
      const b = m[2].padEnd(n, '0').split('').map(Number);
      let out = '';
      for (let i = 0; i < n; i += 1) out += String(a[i] + b[i]);
      return String(Number(out));
    }
  },
  {
    id: 'add-digit-sum', subject: 'addition',
    rule: 'The child adds every digit in both numbers and reports that single sum.',
    source: CLASSROOM,
    fn: s => {
      const m = String(s).match(/(\d+)\s*\+\s*(\d+)/);
      return m ? String((m[1] + m[2]).split('').reduce((n, d) => n + Number(d), 0)) : '';
    }
  },
  {
    id: 'add-reverse-second', subject: 'addition',
    rule: 'The child reverses the digits of the second addend before adding.',
    source: CLASSROOM,
    fn: s => {
      const m = String(s).match(/(\d+)\s*\+\s*(\d+)/);
      return m ? String(Number(m[1]) + Number(m[2].split('').reverse().join(''))) : '';
    }
  },
  {
    id: 'add-reverse-result', subject: 'addition',
    rule: 'The child adds correctly but reverses the digits of the answer.',
    source: CLASSROOM,
    fn: s => {
      const m = String(s).match(/(\d+)\s*\+\s*(\d+)/);
      return m ? String(Number(String(Number(m[1]) + Number(m[2])).split('').reverse().join(''))) : '';
    }
  },
  {
    id: 'add-one-too-large', subject: 'addition',
    rule: 'The child’s answer is consistently one greater than the correct sum.',
    source: CLASSROOM,
    fn: s => {
      const m = String(s).match(/(\d+)\s*\+\s*(\d+)/);
      return m ? String(Number(m[1]) + Number(m[2]) + 1) : '';
    }
  },
  {
    id: 'add-ten-too-large', subject: 'addition',
    rule: 'The child’s answer is consistently ten greater than the correct sum.',
    source: CLASSROOM,
    fn: s => {
      const m = String(s).match(/(\d+)\s*\+\s*(\d+)/);
      return m ? String(Number(m[1]) + Number(m[2]) + 10) : '';
    }
  },
  {
    id: 'add-double-ones', subject: 'addition',
    rule: 'The child adds the units-column sum to the finished answer a second time.',
    source: CLASSROOM,
    fn: s => {
      const m = String(s).match(/(\d+)\s*\+\s*(\d+)/);
      if (!m) return '';
      const a = Number(m[1]), b = Number(m[2]);
      return String(a + b + a % 10 + b % 10);
    }
  },
  {
    id: 'add-ignore-tens', subject: 'addition',
    rule: 'The child adds the tens and units columns but then replaces the tens total with zero.',
    source: CLASSROOM,
    fn: s => {
      const m = String(s).match(/(\d+)\s*\+\s*(\d+)/);
      if (!m) return '';
      const a = Number(m[1]), b = Number(m[2]);
      return String(a % 10 + b % 10);
    }
  },
  {
    id: 'add-carry-to-hundreds', subject: 'addition',
    rule: 'The child adds an extra hundred whenever the units column carries.',
    source: CLASSROOM,
    fn: s => {
      const m = String(s).match(/(\d+)\s*\+\s*(\d+)/);
      if (!m) return '';
      const a = Number(m[1]), b = Number(m[2]);
      if (a % 10 + b % 10 < 10) return String(a + b);
      return String(a + b + 100);
    }
  },
  {
    id: 'add-column-reversal', subject: 'addition',
    rule: 'The child calculates column sums from right to left but writes them from left to right.',
    source: CLASSROOM,
    fn: s => {
      const m = String(s).match(/(\d+)\s*\+\s*(\d+)/);
      if (!m) return '';
      const n = Math.max(m[1].length, m[2].length);
      const a = m[1].padStart(n, '0').split('').map(Number);
      const b = m[2].padStart(n, '0').split('').map(Number);
      let out = '';
      for (let i = n - 1; i >= 0; i -= 1) out += String(a[i] + b[i]);
      return String(Number(out));
    }
  },
  {
    id: 'add-ignore-hundreds-carry', subject: 'addition',
    rule: 'The child carries from units to tens but drops any new hundred made by the tens column.',
    source: CLASSROOM,
    fn: s => {
      const m = String(s).match(/(\d+)\s*\+\s*(\d+)/);
      if (!m) return '';
      const a = Number(m[1]), b = Number(m[2]);
      const ones = a % 10 + b % 10;
      const tens = Math.floor(a / 10) % 10 + Math.floor(b / 10) % 10 + (ones >= 10 ? 1 : 0);
      if (tens < 10) return String(a + b);
      return String(a + b - 100);
    }
  },
  {
    id: 'mul-add', subject: 'multiplication',
    rule: 'The child adds the multiplicand and multiplier instead of multiplying them.',
    source: CLASSROOM,
    fn: s => {
      const m = String(s).match(/(\d+)\s*x\s*(\d+)/i);
      return m ? String(Number(m[1]) + Number(m[2])) : '';
    }
  },
  {
    id: 'mul-no-carry', subject: 'multiplication',
    rule: 'The child multiplies each digit separately and writes the digit products side by side without carrying.',
    source: CLASSROOM,
    fn: s => {
      const m = String(s).match(/(\d+)\s*x\s*(\d+)/i);
      if (!m) return '';
      let out = '';
      for (const d of m[1].split('')) out += String(Number(d) * Number(m[2]));
      return String(Number(out));
    }
  },
  {
    id: 'mul-carry-to-ones', subject: 'multiplication',
    rule: 'The child calculates the carry but adds it to the units answer instead of the tens product.',
    source: CLASSROOM,
    fn: s => {
      const m = String(s).match(/(\d+)\s*x\s*(\d+)/i);
      if (!m) return '';
      const a = Number(m[1]), b = Number(m[2]);
      const p = a % 10 * b, carry = Math.floor(p / 10);
      if (carry === 0) return String(a * b);
      return String(Number(`${Math.floor(a / 10) * b}${p + carry}`));
    }
  },
  {
    id: 'mul-carry-twice', subject: 'multiplication',
    rule: 'The child carries the same amount twice into the tens product.',
    source: CLASSROOM,
    fn: s => {
      const m = String(s).match(/(\d+)\s*x\s*(\d+)/i);
      if (!m) return '';
      const a = Number(m[1]), b = Number(m[2]);
      return String(a * b + Math.floor(a % 10 * b / 10));
    }
  },
  {
    id: 'mul-carry-full-product', subject: 'multiplication',
    rule: 'The child carries the whole units product into the tens column instead of only its tens digit.',
    source: CLASSROOM,
    fn: s => {
      const m = String(s).match(/(\d+)\s*x\s*(\d+)/i);
      if (!m) return '';
      const a = Number(m[1]), b = Number(m[2]), p = a % 10 * b;
      const carry = Math.floor(p / 10);
      return String(a * b + (p >= 10 ? (p - carry) * 10 : 0));
    }
  },
  {
    id: 'mul-partial-products-not-shifted', subject: 'multiplication',
    rule: 'The child multiplies each digit but adds the partial products without shifting the tens product one place left.',
    source: CLASSROOM,
    fn: s => {
      const m = String(s).match(/(\d+)\s*x\s*(\d+)/i);
      if (!m) return '';
      const b = Number(m[2]);
      return String(m[1].split('').reduce((n, d) => n + Number(d) * b, 0));
    }
  },
  {
    id: 'mul-reverse-multiplicand', subject: 'multiplication',
    rule: 'The child reverses the digits of the two-digit number before multiplying.',
    source: CLASSROOM,
    fn: s => {
      const m = String(s).match(/(\d+)\s*x\s*(\d+)/i);
      return m ? String(Number(m[1].split('').reverse().join('')) * Number(m[2])) : '';
    }
  },
  {
    id: 'mul-digit-product', subject: 'multiplication',
    rule: 'The child multiplies every digit in the question together instead of using place value.',
    source: CLASSROOM,
    fn: s => {
      const m = String(s).match(/(\d+)\s*x\s*(\d+)/i);
      return m ? String((m[1] + m[2]).split('').reduce((n, d) => n * Number(d), 1)) : '';
    }
  },
  {
    id: 'mul-reverse-result', subject: 'multiplication',
    rule: 'The child multiplies correctly but reverses the digits of the product.',
    source: CLASSROOM,
    fn: s => {
      const m = String(s).match(/(\d+)\s*x\s*(\d+)/i);
      return m ? String(Number(String(Number(m[1]) * Number(m[2])).split('').reverse().join(''))) : '';
    }
  },
  {
    id: 'mul-repeated-addition-short', subject: 'multiplication',
    rule: 'The child uses repeated addition but includes one fewer copy of the multiplicand.',
    source: CLASSROOM,
    fn: s => {
      const m = String(s).match(/(\d+)\s*x\s*(\d+)/i);
      if (!m) return '';
      const a = Number(m[1]), b = Number(m[2]);
      return String(a * (b > 1 ? b - 1 : b));
    }
  },
  {
    id: 'mul-repeated-addition-long', subject: 'multiplication',
    rule: 'The child uses repeated addition but includes one extra copy of the multiplicand.',
    source: CLASSROOM,
    fn: s => {
      const m = String(s).match(/(\d+)\s*x\s*(\d+)/i);
      return m ? String(Number(m[1]) * (Number(m[2]) + 1)) : '';
    }
  },
  {
    id: 'mul-ignore-tens', subject: 'multiplication',
    rule: 'The child multiplies only the units digit of the two-digit number and ignores its tens digit.',
    source: CLASSROOM,
    fn: s => {
      const m = String(s).match(/(\d+)\s*x\s*(\d+)/i);
      return m ? String(Number(m[1].slice(-1)) * Number(m[2])) : '';
    }
  },
  {
    id: 'frac-add-all', subject: 'adding fractions',
    rule: 'The child adds both numerators and both denominators.',
    source: CLASSROOM,
    fn: s => {
      const m = String(s).match(/(\d+)\s*\/\s*(\d+)\s*\+\s*(\d+)\s*\/\s*(\d+)/);
      if (!m) return '';
      const a = Number(m[1]), b = Number(m[2]), c = Number(m[3]), d = Number(m[4]);
      return `${a + c}/${b + d}`;
    }
  },
  {
    id: 'frac-numerators-first-denominator', subject: 'adding fractions',
    rule: 'The child adds the numerators but keeps the first denominator unchanged.',
    source: CLASSROOM,
    fn: s => {
      const m = String(s).match(/(\d+)\s*\/\s*(\d+)\s*\+\s*(\d+)\s*\/\s*(\d+)/);
      if (!m) return '';
      const a = Number(m[1]), b = Number(m[2]), c = Number(m[3]), d = Number(m[4]);
      const n = a * d + c * b, q = b * d, g = (x, y) => y ? g(y, x % y) : x;
      return b === d ? `${a + c}/${b}` : `${a + c}/${b}`;
    }
  },
  {
    id: 'frac-denominators-first-numerator', subject: 'adding fractions',
    rule: 'The child adds the denominators but keeps the first numerator unchanged.',
    source: CLASSROOM,
    fn: s => {
      const m = String(s).match(/(\d+)\s*\/\s*(\d+)\s*\+\s*(\d+)\s*\/\s*(\d+)/);
      return m ? `${m[1]}/${Number(m[2]) + Number(m[4])}` : '';
    }
  },
  {
    id: 'frac-product-denominator-original-numerators', subject: 'adding fractions',
    rule: 'The child multiplies the denominators but adds the original numerators without scaling them.',
    source: CLASSROOM,
    fn: s => {
      const m = String(s).match(/(\d+)\s*\/\s*(\d+)\s*\+\s*(\d+)\s*\/\s*(\d+)/);
      return m ? `${Number(m[1]) + Number(m[3])}/${Number(m[2]) * Number(m[4])}` : '';
    }
  },
  {
    id: 'frac-larger-denominator', subject: 'adding fractions',
    rule: 'The child uses the larger denominator as the common denominator and adds the unchanged numerators.',
    source: CLASSROOM,
    fn: s => {
      const m = String(s).match(/(\d+)\s*\/\s*(\d+)\s*\+\s*(\d+)\s*\/\s*(\d+)/);
      if (!m) return '';
      const b = Number(m[2]), d = Number(m[4]);
      return `${Number(m[1]) + Number(m[3])}/${Math.max(b, d)}`;
    }
  },
  {
    id: 'frac-smaller-denominator', subject: 'adding fractions',
    rule: 'The child uses the smaller denominator as the common denominator and adds the unchanged numerators.',
    source: CLASSROOM,
    fn: s => {
      const m = String(s).match(/(\d+)\s*\/\s*(\d+)\s*\+\s*(\d+)\s*\/\s*(\d+)/);
      if (!m) return '';
      const b = Number(m[2]), d = Number(m[4]);
      return `${Number(m[1]) + Number(m[3])}/${Math.min(b, d)}`;
    }
  },
  {
    id: 'frac-cross-add', subject: 'adding fractions',
    rule: 'The child cross-adds each numerator with the opposite denominator.',
    source: CLASSROOM,
    fn: s => {
      const m = String(s).match(/(\d+)\s*\/\s*(\d+)\s*\+\s*(\d+)\s*\/\s*(\d+)/);
      return m ? `${Number(m[1]) + Number(m[4])}/${Number(m[2]) + Number(m[3])}` : '';
    }
  },
  {
    id: 'frac-multiply-numerators', subject: 'adding fractions',
    rule: 'The child multiplies the numerators and adds the denominators.',
    source: CLASSROOM,
    fn: s => {
      const m = String(s).match(/(\d+)\s*\/\s*(\d+)\s*\+\s*(\d+)\s*\/\s*(\d+)/);
      return m ? `${Number(m[1]) * Number(m[3])}/${Number(m[2]) + Number(m[4])}` : '';
    }
  },
  {
    id: 'frac-subtract', subject: 'adding fractions',
    rule: 'The child subtracts the second fraction from the first instead of adding.',
    source: CLASSROOM,
    fn: s => {
      const m = String(s).match(/(\d+)\s*\/\s*(\d+)\s*\+\s*(\d+)\s*\/\s*(\d+)/);
      if (!m) return '';
      const a = Number(m[1]), b = Number(m[2]), c = Number(m[3]), d = Number(m[4]);
      let n = a * d - c * b, q = b * d;
      const g = (x, y) => y ? g(y, x % y) : x;
      const k = g(Math.abs(n), q);
      n /= k; q /= k;
      return `${n}/${q}`;
    }
  },
  {
    id: 'frac-invert-second', subject: 'adding fractions',
    rule: 'The child turns the second fraction upside down before adding.',
    source: CLASSROOM,
    fn: s => {
      const m = String(s).match(/(\d+)\s*\/\s*(\d+)\s*\+\s*(\d+)\s*\/\s*(\d+)/);
      if (!m) return '';
      const a = Number(m[1]), b = Number(m[2]), c = Number(m[3]), d = Number(m[4]);
      let n = a * c + d * b, q = b * c;
      const g = (x, y) => y ? g(y, x % y) : x;
      const k = g(Math.abs(n), q);
      return `${n / k}/${q / k}`;
    }
  },
  {
    id: 'frac-leave-unsimplified', subject: 'adding fractions',
    rule: 'The child uses the product of the denominators and does not simplify the result.',
    source: CLASSROOM,
    fn: s => {
      const m = String(s).match(/(\d+)\s*\/\s*(\d+)\s*\+\s*(\d+)\s*\/\s*(\d+)/);
      return m ? `${Number(m[1]) * Number(m[4]) + Number(m[3]) * Number(m[2])}/${Number(m[2]) * Number(m[4])}` : '';
    }
  },
  {
    id: 'frac-equal-denominators-add-denominators', subject: 'adding fractions',
    rule: 'When denominators match, the child adds the denominators as well as the numerators.',
    source: CLASSROOM,
    fn: s => {
      const m = String(s).match(/(\d+)\s*\/\s*(\d+)\s*\+\s*(\d+)\s*\/\s*(\d+)/);
      if (!m) return '';
      const a = Number(m[1]), b = Number(m[2]), c = Number(m[3]), d = Number(m[4]);
      if (b === d) return `${a + c}/${b + d}`;
      let n = a * d + c * b, q = b * d;
      const g = (x, y) => y ? g(y, x % y) : x;
      const k = g(n, q);
      return `${n / k}/${q / k}`;
    }
  },
  {
    id: 'dec-remove-points', subject: 'adding decimals',
    rule: 'The child removes the decimal points and adds the resulting whole numbers.',
    source: CLASSROOM,
    fn: s => {
      const m = String(s).match(/(-?\d+(?:\.\d+)?)\s*\+\s*(-?\d+(?:\.\d+)?)/);
      return m ? String(Number(m[1].replace('.', '')) + Number(m[2].replace('.', ''))) : '';
    }
  },
  {
    id: 'dec-scaled-integer-answer', subject: 'adding decimals',
    rule: 'The child lines up the decimal places but leaves the answer scaled as an integer.',
    source: CLASSROOM,
    fn: s => {
      const m = String(s).match(/(-?\d+(?:\.\d+)?)\s*\+\s*(-?\d+(?:\.\d+)?)/);
      if (!m) return '';
      const d = v => (v.split('.')[1] || '').length, k = Math.max(d(m[1]), d(m[2]));
      return String(Math.round(Number(m[1]) * 10 ** k) + Math.round(Number(m[2]) * 10 ** k));
    }
  },
  {
    id: 'dec-fractional-parts-no-carry', subject: 'adding decimals',
    rule: 'The child adds whole parts and fractional parts separately but never carries from the fractional sum.',
    source: CLASSROOM,
    fn: s => {
      const m = String(s).match(/(-?\d+(?:\.\d+)?)\s*\+\s*(-?\d+(?:\.\d+)?)/);
      if (!m) return '';
      const parts = v => v.split('.'), a = parts(m[1]), b = parts(m[2]);
      const k = Math.max((a[1] || '').length, (b[1] || '').length);
      const x = Number((a[1] || '').padEnd(k, '0')), y = Number((b[1] || '').padEnd(k, '0'));
      return `${Number(a[0]) + Number(b[0])}.${String(x + y).padStart(k, '0')}`;
    }
  },
  {
    id: 'dec-only-tenths', subject: 'adding decimals',
    rule: 'The child keeps only the tenths place when adding decimals.',
    source: CLASSROOM,
    fn: s => {
      const m = String(s).match(/(-?\d+(?:\.\d+)?)\s*\+\s*(-?\d+(?:\.\d+)?)/);
      if (!m) return '';
      const a = Math.round(Number(m[1]) * 10), b = Math.round(Number(m[2]) * 10);
      const n = a + b, sign = n < 0 ? '-' : '';
      const d = String(Math.abs(n));
      return `${sign}${d.slice(0, -1) || '0'}.${d.slice(-1)}`;
    }
  },
  {
    id: 'dec-subtract', subject: 'adding decimals',
    rule: 'The child subtracts the second decimal from the first instead of adding.',
    source: CLASSROOM,
    fn: s => {
      const m = String(s).match(/(-?\d+(?:\.\d+)?)\s*\+\s*(-?\d+(?:\.\d+)?)/);
      if (!m) return '';
      const d = v => (v.split('.')[1] || '').length, k = Math.max(d(m[1]), d(m[2]));
      const n = Math.round(Number(m[1]) * 10 ** k) - Math.round(Number(m[2]) * 10 ** k);
      const digits = String(Math.abs(n)).padStart(k + 1, '0');
      const whole = k ? digits.slice(0, -k) : digits, frac = k ? digits.slice(-k).replace(/0+$/, '') : '';
      return `${n < 0 ? '-' : ''}${whole}${frac ? `.${frac}` : ''}`;
    }
  },
  {
    id: 'dec-reverse-result', subject: 'adding decimals',
    rule: 'The child adds correctly but reverses every digit and the decimal point in the answer.',
    source: CLASSROOM,
    fn: s => {
      const m = String(s).match(/(-?\d+(?:\.\d+)?)\s*\+\s*(-?\d+(?:\.\d+)?)/);
      if (!m) return '';
      const d = v => (v.split('.')[1] || '').length, k = Math.max(d(m[1]), d(m[2]));
      const n = Math.round(Number(m[1]) * 10 ** k) + Math.round(Number(m[2]) * 10 ** k);
      const digits = String(Math.abs(n)).padStart(k + 1, '0');
      const whole = k ? digits.slice(0, -k) : digits, frac = k ? digits.slice(-k).replace(/0+$/, '') : '';
      return `${n < 0 ? '-' : ''}${whole}${frac ? `.${frac}` : ''}`.split('').reverse().join('');
    }
  },
  {
    id: 'dec-one-tenth-too-large', subject: 'adding decimals',
    rule: 'The child’s decimal sum is consistently one tenth too large.',
    source: CLASSROOM,
    fn: s => {
      const m = String(s).match(/(-?\d+(?:\.\d+)?)\s*\+\s*(-?\d+(?:\.\d+)?)/);
      return m ? String(Math.round((Number(m[1]) + Number(m[2]) + 0.1) * 100) / 100) : '';
    }
  },
  {
    id: 'dec-ignore-whole-parts', subject: 'adding decimals',
    rule: 'The child adds only the digits after the decimal points and ignores the whole-number parts.',
    source: CLASSROOM,
    fn: s => {
      const m = String(s).match(/(-?\d+(?:\.\d+)?)\s*\+\s*(-?\d+(?:\.\d+)?)/);
      if (!m) return '';
      const f = v => Number(`0.${v.split('.')[1] || '0'}`);
      return String(Math.round((f(m[1]) + f(m[2])) * 1000) / 1000);
    }
  },
  {
    id: 'cmp-more-decimal-places', subject: 'which decimal is larger',
    rule: 'The child chooses the decimal with more digits after the decimal point.',
    source: CLASSROOM,
    fn: s => {
      const m = String(s).match(/(-?\d+(?:\.\d+)?)\s+or\s+(-?\d+(?:\.\d+)?)/i);
      if (!m) return '';
      const d = v => (v.split('.')[1] || '').length;
      return d(m[1]) === d(m[2]) ? (Number(m[1]) >= Number(m[2]) ? m[1] : m[2]) : (d(m[1]) > d(m[2]) ? m[1] : m[2]);
    }
  },
  {
    id: 'cmp-fewer-decimal-places', subject: 'which decimal is larger',
    rule: 'The child chooses the decimal with fewer digits after the decimal point.',
    source: CLASSROOM,
    fn: s => {
      const m = String(s).match(/(-?\d+(?:\.\d+)?)\s+or\s+(-?\d+(?:\.\d+)?)/i);
      if (!m) return '';
      const d = v => (v.split('.')[1] || '').length;
      return d(m[1]) === d(m[2]) ? (Number(m[1]) >= Number(m[2]) ? m[1] : m[2]) : (d(m[1]) < d(m[2]) ? m[1] : m[2]);
    }
  },
  {
    id: 'cmp-remove-points', subject: 'which decimal is larger',
    rule: 'The child removes the decimal points and compares the resulting whole numbers.',
    source: CLASSROOM,
    fn: s => {
      const m = String(s).match(/(-?\d+(?:\.\d+)?)\s+or\s+(-?\d+(?:\.\d+)?)/i);
      if (!m) return '';
      const a = Number(m[1].replace('.', '')), b = Number(m[2].replace('.', ''));
      return a >= b ? m[1] : m[2];
    }
  },
  {
    id: 'cmp-first-fraction-digit-only', subject: 'which decimal is larger',
    rule: 'The child compares only the first digit after the decimal point and chooses the right number on a tie.',
    source: CLASSROOM,
    fn: s => {
      const m = String(s).match(/(-?\d+(?:\.\d+)?)\s+or\s+(-?\d+(?:\.\d+)?)/i);
      if (!m) return '';
      const f = v => Number((v.split('.')[1] || '0')[0] || 0);
      return f(m[1]) > f(m[2]) ? m[1] : m[2];
    }
  },
  {
    id: 'cmp-last-digit', subject: 'which decimal is larger',
    rule: 'The child compares only the last written digit of each decimal.',
    source: CLASSROOM,
    fn: s => {
      const m = String(s).match(/(-?\d+(?:\.\d+)?)\s+or\s+(-?\d+(?:\.\d+)?)/i);
      if (!m) return '';
      const a = Number(m[1].slice(-1)), b = Number(m[2].slice(-1));
      return a >= b ? m[1] : m[2];
    }
  },
  {
    id: 'cmp-digit-sum-larger', subject: 'which decimal is larger',
    rule: 'The child chooses the decimal whose digits have the larger sum.',
    source: CLASSROOM,
    fn: s => {
      const m = String(s).match(/(-?\d+(?:\.\d+)?)\s+or\s+(-?\d+(?:\.\d+)?)/i);
      if (!m) return '';
      const sum = v => v.replace(/[^0-9]/g, '').split('').reduce((n, d) => n + Number(d), 0);
      return sum(m[1]) >= sum(m[2]) ? m[1] : m[2];
    }
  },
  {
    id: 'cmp-digit-sum-smaller', subject: 'which decimal is larger',
    rule: 'The child chooses the decimal whose digits have the smaller sum.',
    source: CLASSROOM,
    fn: s => {
      const m = String(s).match(/(-?\d+(?:\.\d+)?)\s+or\s+(-?\d+(?:\.\d+)?)/i);
      if (!m) return '';
      const sum = v => v.replace(/[^0-9]/g, '').split('').reduce((n, d) => n + Number(d), 0);
      return sum(m[1]) <= sum(m[2]) ? m[1] : m[2];
    }
  },
  {
    id: 'cmp-always-left', subject: 'which decimal is larger',
    rule: 'The child always chooses the first decimal without comparing their values.',
    source: CLASSROOM,
    fn: s => {
      const m = String(s).match(/^\s*(-?\d+(?:\.\d+)?)\s+or\s+(-?\d+(?:\.\d+)?)\s*$/i);
      return m ? m[1] : '';
    }
  },
  {
    id: 'round-down', subject: 'round to the nearest ten',
    rule: 'The child always rounds down to the preceding multiple of ten.',
    source: CLASSROOM,
    fn: s => {
      const n = Number(String(s).trim());
      return Number.isFinite(n) ? String(Math.floor(n / 10) * 10) : '';
    }
  },
  {
    id: 'round-up', subject: 'round to the nearest ten',
    rule: 'The child always rounds up to the next multiple of ten.',
    source: CLASSROOM,
    fn: s => {
      const n = Number(String(s).trim());
      return Number.isFinite(n) ? String(Math.ceil(n / 10) * 10) : '';
    }
  },
  {
    id: 'round-by-tens-digit', subject: 'round to the nearest ten',
    rule: 'The child decides whether to round up by looking at the tens digit instead of the units digit.',
    source: CLASSROOM,
    fn: s => {
      const n = Number(String(s).trim());
      if (!Number.isFinite(n)) return '';
      const tens = Math.floor(Math.abs(n) / 10) % 10;
      return String((tens >= 5 ? Math.floor(n / 10) + 1 : Math.floor(n / 10)) * 10);
    }
  },
  {
    id: 'round-hundred', subject: 'round to the nearest ten',
    rule: 'The child rounds to the nearest hundred instead of the nearest ten.',
    source: CLASSROOM,
    fn: s => {
      const n = Number(String(s).trim());
      return Number.isFinite(n) ? String(Math.round(n / 100) * 100) : '';
    }
  },
  {
    id: 'round-one', subject: 'round to the nearest ten',
    rule: 'The child rounds to the nearest one instead of the nearest ten.',
    source: CLASSROOM,
    fn: s => {
      const n = Number(String(s).trim());
      return Number.isFinite(n) ? String(Math.round(n)) : '';
    }
  },
  {
    id: 'round-half-down', subject: 'round to the nearest ten',
    rule: 'The child rounds exact halves down instead of up.',
    source: CLASSROOM,
    fn: s => {
      const n = Number(String(s).trim());
      if (!Number.isFinite(n)) return '';
      const r = n - Math.floor(n / 10) * 10;
      return String((Math.floor(n / 10) + (r > 5 ? 1 : 0)) * 10);
    }
  },
  {
    id: 'round-by-digit-sum', subject: 'round to the nearest ten',
    rule: 'The child rounds up when the sum of the number’s digits is at least five.',
    source: CLASSROOM,
    fn: s => {
      const text = String(s).trim(), n = Number(text);
      if (!Number.isFinite(n)) return '';
      const sum = text.replace(/[^0-9]/g, '').split('').reduce((a, d) => a + Number(d), 0);
      return String((Math.floor(n / 10) + (sum >= 5 ? 1 : 0)) * 10);
    }
  },
  {
    id: 'round-by-units-parity', subject: 'round to the nearest ten',
    rule: 'The child rounds up for an odd units digit and down for an even units digit.',
    source: CLASSROOM,
    fn: s => {
      const n = Number(String(s).trim());
      if (!Number.isFinite(n)) return '';
      const u = Math.abs(n) % 10;
      return String((Math.floor(n / 10) + (u % 2 === 1 ? 1 : 0)) * 10);
    }
  },
  {
    id: 'order-left-to-right', subject: 'work it out',
    rule: 'The child evaluates the expression strictly from left to right.',
    source: CLASSROOM,
    fn: s => {
      const m = String(s).match(/^\s*(-?\d+)\s*([+x])\s*(-?\d+)\s*([+x])\s*(-?\d+)\s*$/i);
      if (!m) return '';
      const a = Number(m[1]), b = Number(m[3]), c = Number(m[5]);
      const x = m[2].toLowerCase() === 'x' ? a * b : a + b;
      return String(m[4].toLowerCase() === 'x' ? x * c : x + c);
    }
  },
  {
    id: 'order-addition-first', subject: 'work it out',
    rule: 'The child does every addition before doing any multiplication.',
    source: CLASSROOM,
    fn: s => {
      const m = String(s).match(/^\s*(-?\d+)\s*([+x])\s*(-?\d+)\s*([+x])\s*(-?\d+)\s*$/i);
      if (!m) return '';
      const a = Number(m[1]), b = Number(m[3]), c = Number(m[5]);
      const op = m[2].toLowerCase(), op2 = m[4].toLowerCase();
      if (op === '+' && op2 === 'x') return String((a + b) * c);
      if (op === 'x' && op2 === '+') return String(a * (b + c));
      return String(op === '+' ? a + b + c : a * b * c);
    }
  },
  {
    id: 'order-add-all', subject: 'work it out',
    rule: 'The child ignores multiplication signs and adds all three numbers.',
    source: CLASSROOM,
    fn: s => {
      const m = String(s).match(/^\s*(-?\d+)\s*([+x])\s*(-?\d+)\s*([+x])\s*(-?\d+)\s*$/i);
      return m ? String(Number(m[1]) + Number(m[3]) + Number(m[5])) : '';
    }
  },
  {
    id: 'order-multiply-all', subject: 'work it out',
    rule: 'The child ignores addition signs and multiplies all three numbers.',
    source: CLASSROOM,
    fn: s => {
      const m = String(s).match(/^\s*(-?\d+)\s*([+x])\s*(-?\d+)\s*([+x])\s*(-?\d+)\s*$/i);
      return m ? String(Number(m[1]) * Number(m[3]) * Number(m[5])) : '';
    }
  },
  {
    id: 'order-first-operation-only', subject: 'work it out',
    rule: 'The child performs only the first operation and ignores the rest of the expression.',
    source: CLASSROOM,
    fn: s => {
      const m = String(s).match(/^\s*(-?\d+)\s*([+x])\s*(-?\d+)\s*([+x])\s*(-?\d+)\s*$/i);
      if (!m) return '';
      return String(m[2].toLowerCase() === 'x' ? Number(m[1]) * Number(m[3]) : Number(m[1]) + Number(m[3]));
    }
  },
  {
    id: 'order-last-operation-only', subject: 'work it out',
    rule: 'The child skips to the last operation and ignores the first number.',
    source: CLASSROOM,
    fn: s => {
      const m = String(s).match(/^\s*(-?\d+)\s*([+x])\s*(-?\d+)\s*([+x])\s*(-?\d+)\s*$/i);
      if (!m) return '';
      return String(m[4].toLowerCase() === 'x' ? Number(m[3]) * Number(m[5]) : Number(m[3]) + Number(m[5]));
    }
  },
  {
    id: 'order-outer-product-middle-sum', subject: 'work it out',
    rule: 'The child multiplies the outer numbers and then adds the middle number.',
    source: CLASSROOM,
    fn: s => {
      const m = String(s).match(/^\s*(-?\d+)\s*([+x])\s*(-?\d+)\s*([+x])\s*(-?\d+)\s*$/i);
      return m ? String(Number(m[1]) * Number(m[5]) + Number(m[3])) : '';
    }
  },
  {
    id: 'order-multiplication-only', subject: 'work it out',
    rule: 'The child carries out only the multiplication parts and discards the addition.',
    source: CLASSROOM,
    fn: s => {
      const m = String(s).match(/^\s*(-?\d+)\s*([+x])\s*(-?\d+)\s*([+x])\s*(-?\d+)\s*$/i);
      if (!m) return '';
      const a = Number(m[1]), b = Number(m[3]), c = Number(m[5]);
      const op = m[2].toLowerCase(), op2 = m[4].toLowerCase();
      if (op === 'x' && op2 === 'x') return String(a * b * c);
      if (op === '+' && op2 === 'x') return String(b * c);
      if (op === 'x' && op2 === '+') return String(a * b);
      return String(a + b + c);
    }
  },
  {
    id: 'clock-no-carry', subject: 'the time after so many minutes',
    rule: 'The child adds the minutes to the minute field without carrying a new hour.',
    source: CLASSROOM,
    fn: s => {
      const m = String(s).match(/(\d{1,2}):(\d{2})\s*\+\s*(\d+)/);
      return m ? `${m[1]}:${String(Number(m[2]) + Number(m[3])).padStart(2, '0')}` : '';
    }
  },
  {
    id: 'clock-minutes-to-hour', subject: 'the time after so many minutes',
    rule: 'The child adds the minutes to the hour field and leaves the minute field unchanged.',
    source: CLASSROOM,
    fn: s => {
      const m = String(s).match(/(\d{1,2}):(\d{2})\s*\+\s*(\d+)/);
      return m ? `${Number(m[1]) + Number(m[3])}:${m[2]}` : '';
    }
  },
  {
    id: 'clock-return-start', subject: 'the time after so many minutes',
    rule: 'The child repeats the starting time instead of adding the minutes.',
    source: CLASSROOM,
    fn: s => {
      const m = String(s).match(/(\d{1,2}):(\d{2})\s*\+\s*(\d+)/);
      return m ? `${m[1]}:${m[2]}` : '';
    }
  },
  {
    id: 'clock-subtract-minutes', subject: 'the time after so many minutes',
    rule: 'The child subtracts the given minutes instead of adding them.',
    source: CLASSROOM,
    fn: s => {
      const m = String(s).match(/(\d{1,2}):(\d{2})\s*\+\s*(\d+)/);
      if (!m) return '';
      const h = Number(m[1]), total = h * 60 + Number(m[2]) - Number(m[3]);
      const hours = Math.floor(total / 60), minute = total % 60;
      const hour = h > 12 ? (hours % 24 + 24) % 24 : (hours % 12 + 12) % 12 || 12;
      return `${hour}:${String(minute).padStart(2, '0')}`;
    }
  },
  {
    id: 'clock-hour-up-raw-minutes', subject: 'the time after so many minutes',
    rule: 'The child increases the hour once even when no hour is crossed and also writes the raw minute sum.',
    source: CLASSROOM,
    fn: s => {
      const m = String(s).match(/(\d{1,2}):(\d{2})\s*\+\s*(\d+)/);
      return m ? `${Number(m[1]) + 1}:${String(Number(m[2]) + Number(m[3])).padStart(2, '0')}` : '';
    }
  },
  {
    id: 'clock-hundred-minute-cycle', subject: 'the time after so many minutes',
    rule: 'The child carries a new hour only after the minute field reaches one hundred.',
    source: CLASSROOM,
    fn: s => {
      const m = String(s).match(/(\d{1,2}):(\d{2})\s*\+\s*(\d+)/);
      if (!m) return '';
      const h = Number(m[1]), total = h * 100 + Number(m[2]) + Number(m[3]);
      const hours = Math.floor(total / 100), minute = total % 100;
      const hour = h > 12 ? hours % 24 : hours % 12 || 12;
      return `${hour}:${String(minute).padStart(2, '0')}`;
    }
  },
  {
    id: 'clock-rollover-keeps-minutes', subject: 'the time after so many minutes',
    rule: 'When the minute field passes sixty, the child changes the hour but keeps the original minutes.',
    source: CLASSROOM,
    fn: s => {
      const m = String(s).match(/(\d{1,2}):(\d{2})\s*\+\s*(\d+)/);
      if (!m) return '';
      const h = Number(m[1]), mm = Number(m[2]), total = h * 60 + mm + Number(m[3]);
      const hours = Math.floor(total / 60), minute = total % 60;
      const hour = h > 12 ? hours % 24 : hours % 12 || 12;
      return `${mm + Number(m[3]) >= 60 ? hour : h}:${m[2]}`;
    }
  },
  {
    id: 'clock-add-to-both-fields', subject: 'the time after so many minutes',
    rule: 'The child adds the given number to both the hour and the minute fields.',
    source: CLASSROOM,
    fn: s => {
      const m = String(s).match(/(\d{1,2}):(\d{2})\s*\+\s*(\d+)/);
      return m ? `${Number(m[1]) + Number(m[3])}:${String(Number(m[2]) + Number(m[3])).padStart(2, '0')}` : '';
    }
  },
  {
    id: 'clock-double-rollover', subject: 'the time after so many minutes',
    rule: 'When the minute field passes sixty, the child advances the clock by two hours instead of one.',
    source: CLASSROOM,
    fn: s => {
      const m = String(s).match(/(\d{1,2}):(\d{2})\s*\+\s*(\d+)/);
      if (!m) return '';
      const h = Number(m[1]), mm = Number(m[2]), total = h * 60 + mm + Number(m[3]);
      const hours = Math.floor(total / 60), minute = total % 60;
      const hour = h > 12 ? (hours + (mm + Number(m[3]) >= 60 ? 1 : 0)) % 24 : (hours + (mm + Number(m[3]) >= 60 ? 1 : 0)) % 12 || 12;
      return `${hour}:${String(minute).padStart(2, '0')}`;
    }
  },
  {
    id: 'words-sum', subject: 'write the number in digits',
    rule: 'The child adds the values of the number words and ignores hundred and thousand scales.',
    source: CLASSROOM,
    fn: s => {
      const t = { zero: 0, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12, thirteen: 13, fourteen: 14, fifteen: 15, sixteen: 16, seventeen: 17, eighteen: 18, nineteen: 19, twenty: 20, thirty: 30, forty: 40, fifty: 50, sixty: 60, seventy: 70, eighty: 80, ninety: 90 };
      const nums = String(s).toLowerCase().replace(/-/g, ' ').split(/\s+/).map(w => t[w]).filter(v => v !== undefined);
      return String(nums.reduce((a, b) => a + b, 0));
    }
  },
  {
    id: 'words-concatenate-ends', subject: 'write the number in digits',
    rule: 'The child concatenates the first and last number words and ignores the scale word.',
    source: CLASSROOM,
    fn: s => {
      const t = { zero: 0, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12, thirteen: 13, fourteen: 14, fifteen: 15, sixteen: 16, seventeen: 17, eighteen: 18, nineteen: 19, twenty: 20, thirty: 30, forty: 40, fifty: 50, sixty: 60, seventy: 70, eighty: 80, ninety: 90 };
      const nums = String(s).toLowerCase().replace(/-/g, ' ').split(/\s+/).map(w => t[w]).filter(v => v !== undefined);
      return nums.length ? String(Number(`${nums[0]}${nums[nums.length - 1]}`)) : '';
    }
  },
  {
    id: 'words-hundred-as-ten', subject: 'write the number in digits',
    rule: 'The child treats the word hundred as ten.',
    source: CLASSROOM,
    fn: s => {
      const t = { zero: 0, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12, thirteen: 13, fourteen: 14, fifteen: 15, sixteen: 16, seventeen: 17, eighteen: 18, nineteen: 19, twenty: 20, thirty: 30, forty: 40, fifty: 50, sixty: 60, seventy: 70, eighty: 80, ninety: 90 };
      let total = 0, group = 0;
      for (const w of String(s).toLowerCase().replace(/-/g, ' ').split(/\s+/)) {
        if (w === 'hundred') group = Math.max(group, 1) * 10;
        else if (w === 'thousand') { total += Math.max(group, 1) * 1000; group = 0; }
        else if (t[w] !== undefined) group += t[w];
      }
      return String(total + group);
    }
  },
  {
    id: 'words-hundred-as-thousand', subject: 'write the number in digits',
    rule: 'The child treats the word hundred as one thousand.',
    source: CLASSROOM,
    fn: s => {
      const t = { zero: 0, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12, thirteen: 13, fourteen: 14, fifteen: 15, sixteen: 16, seventeen: 17, eighteen: 18, nineteen: 19, twenty: 20, thirty: 30, forty: 40, fifty: 50, sixty: 60, seventy: 70, eighty: 80, ninety: 90 };
      let total = 0, group = 0;
      for (const w of String(s).toLowerCase().replace(/-/g, ' ').split(/\s+/)) {
        if (w === 'hundred') group = Math.max(group, 1) * 1000;
        else if (w === 'thousand') { total += Math.max(group, 1) * 1000; group = 0; }
        else if (t[w] !== undefined) group += t[w];
      }
      return String(total + group);
    }
  },
  {
    id: 'words-reverse-answer', subject: 'write the number in digits',
    rule: 'The child reads the number words correctly but reverses the digits of the result.',
    source: CLASSROOM,
    fn: s => {
      const t = { zero: 0, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12, thirteen: 13, fourteen: 14, fifteen: 15, sixteen: 16, seventeen: 17, eighteen: 18, nineteen: 19, twenty: 20, thirty: 30, forty: 40, fifty: 50, sixty: 60, seventy: 70, eighty: 80, ninety: 90 };
      let total = 0, group = 0;
      for (const w of String(s).toLowerCase().replace(/-/g, ' ').split(/\s+/)) {
        if (w === 'hundred') group = Math.max(group, 1) * 100;
        else if (w === 'thousand') { total += Math.max(group, 1) * 1000; group = 0; }
        else if (t[w] !== undefined) group += t[w];
      }
      return String(Number(String(total + group).split('').reverse().join('')));
    }
  },
  {
    id: 'words-last-only', subject: 'write the number in digits',
    rule: 'The child writes only the value of the last number word.',
    source: CLASSROOM,
    fn: s => {
      const t = { zero: 0, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12, thirteen: 13, fourteen: 14, fifteen: 15, sixteen: 16, seventeen: 17, eighteen: 18, nineteen: 19, twenty: 20, thirty: 30, forty: 40, fifty: 50, sixty: 60, seventy: 70, eighty: 80, ninety: 90 };
      const nums = String(s).toLowerCase().replace(/-/g, ' ').split(/\s+/).map(w => t[w]).filter(v => v !== undefined);
      return nums.length ? String(nums[nums.length - 1]) : '';
    }
  },
  {
    id: 'words-first-only', subject: 'write the number in digits',
    rule: 'The child writes only the value of the first number word.',
    source: CLASSROOM,
    fn: s => {
      const t = { zero: 0, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12, thirteen: 13, fourteen: 14, fifteen: 15, sixteen: 16, seventeen: 17, eighteen: 18, nineteen: 19, twenty: 20, thirty: 30, forty: 40, fifty: 50, sixty: 60, seventy: 70, eighty: 80, ninety: 90 };
      const nums = String(s).toLowerCase().replace(/-/g, ' ').split(/\s+/).map(w => t[w]).filter(v => v !== undefined);
      return nums.length ? String(nums[0]) : '';
    }
  },
  {
    id: 'words-product', subject: 'write the number in digits',
    rule: 'The child multiplies the values of the number words instead of using place value.',
    source: CLASSROOM,
    fn: s => {
      const t = { zero: 0, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12, thirteen: 13, fourteen: 14, fifteen: 15, sixteen: 16, seventeen: 17, eighteen: 18, nineteen: 19, twenty: 20, thirty: 30, forty: 40, fifty: 50, sixty: 60, seventy: 70, eighty: 80, ninety: 90 };
      const nums = String(s).toLowerCase().replace(/-/g, ' ').split(/\s+/).map(w => t[w]).filter(v => v !== undefined);
      return String(nums.reduce((a, b) => a * b, 1));
    }
  },
  {
    id: 'words-subtract-ends', subject: 'write the number in digits',
    rule: 'The child subtracts the last number word from the first and ignores the scale.',
    source: CLASSROOM,
    fn: s => {
      const t = { zero: 0, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12, thirteen: 13, fourteen: 14, fifteen: 15, sixteen: 16, seventeen: 17, eighteen: 18, nineteen: 19, twenty: 20, thirty: 30, forty: 40, fifty: 50, sixty: 60, seventy: 70, eighty: 80, ninety: 90 };
      const nums = String(s).toLowerCase().replace(/-/g, ' ').split(/\s+/).map(w => t[w]).filter(v => v !== undefined);
      return nums.length > 1 ? String(nums[0] - nums[nums.length - 1]) : (nums.length ? String(nums[0]) : '');
    }
  },
  {
    id: 'words-ignore-tens', subject: 'write the number in digits',
    rule: 'The child keeps hundreds and units but ignores tens words.',
    source: CLASSROOM,
    fn: s => {
      const t = { zero: 0, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12, thirteen: 13, fourteen: 14, fifteen: 15, sixteen: 16, seventeen: 17, eighteen: 18, nineteen: 19, twenty: 20, thirty: 30, forty: 40, fifty: 50, sixty: 60, seventy: 70, eighty: 80, ninety: 90 };
      let total = 0, group = 0;
      for (const w of String(s).toLowerCase().replace(/-/g, ' ').split(/\s+/)) {
        if (w === 'hundred') group = Math.max(group, 1) * 100;
        else if (w === 'thousand') { total += Math.max(group, 1) * 1000; group = 0; }
        else if (t[w] !== undefined && t[w] < 20) group += t[w];
      }
      return String(total + group);
    }
  },
  {
    id: 'plural-always-s', subject: 'plural of the word',
    rule: 'The child adds s to every noun, including nouns that need es or ies.',
    source: CLASSROOM,
    fn: s => `${String(s).trim().toLowerCase()}s`
  },
  {
    id: 'plural-always-es', subject: 'plural of the word',
    rule: 'The child adds es to every noun.',
    source: CLASSROOM,
    fn: s => `${String(s).trim().toLowerCase()}es`
  },
  {
    id: 'plural-always-ies', subject: 'plural of the word',
    rule: 'The child changes every word ending to ies.',
    source: CLASSROOM,
    fn: s => {
      const w = String(s).trim().toLowerCase();
      return w.endsWith('y') ? `${w.slice(0, -1)}ies` : `${w}ies`;
    }
  },
  {
    id: 'plural-unchanged', subject: 'plural of the word',
    rule: 'The child leaves every noun unchanged.',
    source: CLASSROOM,
    fn: s => String(s).trim().toLowerCase()
  },
  {
    id: 'plural-double-final', subject: 'plural of the word',
    rule: 'The child doubles the last letter before adding s.',
    source: CLASSROOM,
    fn: s => {
      const w = String(s).trim().toLowerCase();
      return `${w}${w.slice(-1)}s`;
    }
  },
  {
    id: 'plural-drop-final', subject: 'plural of the word',
    rule: 'The child drops the last letter before adding s.',
    source: CLASSROOM,
    fn: s => {
      const w = String(s).trim().toLowerCase();
      return `${w.slice(0, -1)}s`;
    }
  },
  {
    id: 'plural-y-always-ies', subject: 'plural of the word',
    rule: 'The child changes every final y to ies, even after a vowel.',
    source: CLASSROOM,
    fn: s => {
      const w = String(s).trim().toLowerCase();
      if (w.endsWith('y')) return `${w.slice(0, -1)}ies`;
      const ir = { child: 'children', man: 'men', woman: 'women', person: 'people', mouse: 'mice', goose: 'geese', foot: 'feet', tooth: 'teeth', sheep: 'sheep', fish: 'fish', ox: 'oxen' };
      if (ir[w]) return ir[w];
      return /(?:s|x|z|ch|sh)$/.test(w) ? `${w}es` : `${w}s`;
    }
  },
  {
    id: 'plural-y-always-ys', subject: 'plural of the word',
    rule: 'The child keeps y and adds s even after a consonant.',
    source: CLASSROOM,
    fn: s => {
      const w = String(s).trim().toLowerCase();
      if (w.endsWith('y')) return `${w}s`;
      const ir = { child: 'children', man: 'men', woman: 'women', person: 'people', mouse: 'mice', goose: 'geese', foot: 'feet', tooth: 'teeth', sheep: 'sheep', fish: 'fish', ox: 'oxen' };
      if (ir[w]) return ir[w];
      return /(?:s|x|z|ch|sh)$/.test(w) ? `${w}es` : `${w}s`;
    }
  },
  {
    id: 'plural-f-always-ves', subject: 'plural of the word',
    rule: 'The child changes every final f or fe to ves.',
    source: CLASSROOM,
    fn: s => {
      const w = String(s).trim().toLowerCase();
      if (w.endsWith('fe')) return `${w.slice(0, -2)}ves`;
      if (w.endsWith('f')) return `${w.slice(0, -1)}ves`;
      const ir = { child: 'children', man: 'men', woman: 'women', person: 'people', mouse: 'mice', goose: 'geese', foot: 'feet', tooth: 'teeth', sheep: 'sheep', fish: 'fish', ox: 'oxen' };
      if (ir[w]) return ir[w];
      if (/[^aeiou]y$/.test(w)) return `${w.slice(0, -1)}ies`;
      return /(?:s|x|z|ch|sh)$/.test(w) ? `${w}es` : `${w}s`;
    }
  },
  {
    id: 'plural-twice', subject: 'plural of the word',
    rule: 'The child adds a plural ending and then adds s again.',
    source: CLASSROOM,
    fn: s => {
      const w = String(s).trim().toLowerCase();
      const ir = { child: 'children', man: 'men', woman: 'women', person: 'people', mouse: 'mice', goose: 'geese', foot: 'feet', tooth: 'teeth', sheep: 'sheep', fish: 'fish', ox: 'oxen' };
      let right = ir[w];
      if (!right) right = /[^aeiou]y$/.test(w) ? `${w.slice(0, -1)}ies` : /(?:s|x|z|ch|sh)$/.test(w) ? `${w}es` : `${w}s`;
      return `${right}s`;
    }
  },
  {
    id: 'plural-irregular-regular', subject: 'plural of the word',
    rule: 'The child adds a regular plural ending to nouns with irregular plurals.',
    source: CLASSROOM,
    fn: s => {
      const w = String(s).trim().toLowerCase();
      const ir = { child: 'children', man: 'men', woman: 'women', person: 'people', mouse: 'mice', goose: 'geese', foot: 'feet', tooth: 'teeth', sheep: 'sheep', fish: 'fish', ox: 'oxen' };
      if (ir[w]) return `${w}s`;
      if (/[^aeiou]y$/.test(w)) return `${w.slice(0, -1)}ies`;
      return /(?:s|x|z|ch|sh)$/.test(w) ? `${w}es` : `${w}s`;
    }
  },
  {
    id: 'plural-s-ending-adds-s', subject: 'plural of the word',
    rule: 'The child adds s rather than es to a noun already ending in s.',
    source: CLASSROOM,
    fn: s => {
      const w = String(s).trim().toLowerCase();
      if (w.endsWith('s')) return `${w}s`;
      const ir = { child: 'children', man: 'men', woman: 'women', person: 'people', mouse: 'mice', goose: 'geese', foot: 'feet', tooth: 'teeth', sheep: 'sheep', fish: 'fish', ox: 'oxen' };
      if (ir[w]) return ir[w];
      if (/[^aeiou]y$/.test(w)) return `${w.slice(0, -1)}ies`;
      return /(?:x|z|ch|sh)$/.test(w) ? `${w}es` : `${w}s`;
    }
  },
  {
    id: 'plural-ch-sh-add-s', subject: 'plural of the word',
    rule: 'The child adds s rather than es after ch or sh.',
    source: CLASSROOM,
    fn: s => {
      const w = String(s).trim().toLowerCase();
      if (/(?:ch|sh)$/.test(w)) return `${w}s`;
      const ir = { child: 'children', man: 'men', woman: 'women', person: 'people', mouse: 'mice', goose: 'geese', foot: 'feet', tooth: 'teeth', sheep: 'sheep', fish: 'fish', ox: 'oxen' };
      if (ir[w]) return ir[w];
      if (/[^aeiou]y$/.test(w)) return `${w.slice(0, -1)}ies`;
      return /(?:s|x|z)$/.test(w) ? `${w}es` : `${w}s`;
    }
  },
  {
    id: 'past-always-ed', subject: 'past tense of the verb',
    rule: 'The child adds ed to every verb, including irregular verbs.',
    source: MARCUS,
    fn: s => `${String(s).trim().toLowerCase()}ed`
  },
  {
    id: 'past-always-d', subject: 'past tense of the verb',
    rule: 'The child adds d to every verb.',
    source: CLASSROOM,
    fn: s => `${String(s).trim().toLowerCase()}d`
  },
  {
    id: 'past-double-final-ed', subject: 'past tense of the verb',
    rule: 'The child doubles the last letter before adding ed to every verb that does not end in e.',
    source: CLASSROOM,
    fn: s => {
      const w = String(s).trim().toLowerCase();
      const ir = { go: 'went', see: 'saw', run: 'ran', sit: 'sat', make: 'made', eat: 'ate', drink: 'drank', swim: 'swam', sing: 'sang', ring: 'rang', come: 'came', become: 'became', write: 'wrote', ride: 'rode', drive: 'drove', speak: 'spoke', break: 'broke', choose: 'chose', take: 'took', give: 'gave', have: 'had', do: 'did', say: 'said', tell: 'told', think: 'thought', buy: 'bought', bring: 'brought', catch: 'caught', teach: 'taught', find: 'found', leave: 'left', lose: 'lost', stand: 'stood', understand: 'understood', sit: 'sat', get: 'got', keep: 'kept', sleep: 'slept', read: 'read', build: 'built', spend: 'spent', send: 'sent', sell: 'sold', hold: 'held', hear: 'heard', feel: 'felt', meet: 'met', pay: 'paid', lay: 'laid', lead: 'led', fall: 'fell', grow: 'grew', know: 'knew', throw: 'threw', fly: 'flew', blow: 'blew', wake: 'woke', wear: 'wore', tear: 'tore', bear: 'bore', shake: 'shook', steal: 'stole', freeze: 'froze', begin: 'began', bite: 'bit', hide: 'hid', hurt: 'hurt', put: 'put', cut: 'cut', let: 'let', set: 'set', shut: 'shut', cost: 'cost' };
      if (ir[w]) return ir[w];
      if (w.endsWith('e')) return /[^aeiou]y$/.test(w) ? `${w.slice(0, -1)}ied` : `${w}d`;
      return `${w}${w.slice(-1)}ed`;
    }
  },
  {
    id: 'past-y-always-ied', subject: 'past tense of the verb',
    rule: 'The child changes every final y to ied, even after a vowel.',
    source: CLASSROOM,
    fn: s => {
      const w = String(s).trim().toLowerCase();
      if (w.endsWith('y')) return `${w.slice(0, -1)}ied`;
      const ir = { go: 'went', see: 'saw', run: 'ran', sit: 'sat', make: 'made', eat: 'ate', drink: 'drank', swim: 'swam', sing: 'sang', ring: 'rang', come: 'came', become: 'became', write: 'wrote', ride: 'rode', drive: 'drove', speak: 'spoke', break: 'broke', choose: 'chose', take: 'took', give: 'gave', have: 'had', do: 'did', say: 'said', tell: 'told', think: 'thought', buy: 'bought', bring: 'brought', catch: 'caught', teach: 'taught', find: 'found', leave: 'left', lose: 'lost', stand: 'stood', understand: 'understood', get: 'got', keep: 'kept', sleep: 'slept', read: 'read', build: 'built', spend: 'spent', send: 'sent', sell: 'sold', hold: 'held', hear: 'heard', feel: 'felt', meet: 'met', pay: 'paid', lay: 'laid', lead: 'led', fall: 'fell', grow: 'grew', know: 'knew', throw: 'threw', fly: 'flew', blow: 'blew', wake: 'woke', wear: 'wore', tear: 'tore', bear: 'bore', shake: 'shook', steal: 'stole', freeze: 'froze', begin: 'began' };
      return ir[w] || (w.endsWith('e') ? `${w}d` : `${w}ed`);
    }
  },
  {
    id: 'past-vowel-y-unchanged', subject: 'past tense of the verb',
    rule: 'The child applies y to ied after a consonant but leaves a vowel plus y unchanged.',
    source: CLASSROOM,
    fn: s => {
      const w = String(s).trim().toLowerCase();
      if (/[aeiou]y$/.test(w)) return w;
      const ir = { go: 'went', see: 'saw', run: 'ran', sit: 'sat', make: 'made', eat: 'ate', drink: 'drank', swim: 'swam', sing: 'sang', ring: 'rang', come: 'came', become: 'became', write: 'wrote', ride: 'rode', drive: 'drove', speak: 'spoke', break: 'broke', choose: 'chose', take: 'took', give: 'gave', have: 'had', do: 'did', say: 'said', tell: 'told', think: 'thought', buy: 'bought', bring: 'brought', catch: 'caught', teach: 'taught', find: 'found', leave: 'left', lose: 'lost', stand: 'stood', understand: 'understood', get: 'got', keep: 'kept', sleep: 'slept', read: 'read', build: 'built', spend: 'spent', send: 'sent', sell: 'sold', hold: 'held', hear: 'heard', feel: 'felt', meet: 'met', pay: 'paid', lay: 'laid', lead: 'led', fall: 'fell', grow: 'grew', know: 'knew', throw: 'threw', fly: 'flew', blow: 'blew', wake: 'woke', wear: 'wore', tear: 'tore', bear: 'bore', shake: 'shook', steal: 'stole', freeze: 'froze', begin: 'began' };
      if (ir[w]) return ir[w];
      if (/[^aeiou]y$/.test(w)) return `${w.slice(0, -1)}ied`;
      return w.endsWith('e') ? `${w}d` : `${w}ed`;
    }
  },
  {
    id: 'past-drop-e-add-ed', subject: 'past tense of the verb',
    rule: 'The child drops a final e and adds ed instead of only adding d.',
    source: CLASSROOM,
    fn: s => {
      const w = String(s).trim().toLowerCase();
      if (w.endsWith('e')) return `${w.slice(0, -1)}ed`;
      const ir = { go: 'went', see: 'saw', run: 'ran', sit: 'sat', make: 'made', eat: 'ate', drink: 'drank', swim: 'swam', sing: 'sang', ring: 'rang', come: 'came', become: 'became', write: 'wrote', ride: 'rode', drive: 'drove', speak: 'spoke', break: 'broke', choose: 'chose', take: 'took', give: 'gave', have: 'had', do: 'did', say: 'said', tell: 'told', think: 'thought', buy: 'bought', bring: 'brought', catch: 'caught', teach: 'taught', find: 'found', leave: 'left', lose: 'lost', stand: 'stood', understand: 'understood', get: 'got', keep: 'kept', sleep: 'slept', read: 'read', build: 'built', spend: 'spent', send: 'sent', sell: 'sold', hold: 'held', hear: 'heard', feel: 'felt', meet: 'met', pay: 'paid', lay: 'laid', lead: 'led', fall: 'fell', grow: 'grew', know: 'knew', throw: 'threw', fly: 'flew', blow: 'blew', wake: 'woke', wear: 'wore', tear: 'tore', bear: 'bore', shake: 'shook', steal: 'stole', freeze: 'froze', begin: 'began' };
      if (ir[w]) return ir[w];
      return /[^aeiou]y$/.test(w) ? `${w.slice(0, -1)}ied` : `${w}ed`;
    }
  },
  {
    id: 'past-drop-final-add-ed', subject: 'past tense of the verb',
    rule: 'The child drops the last letter of the verb before adding ed.',
    source: CLASSROOM,
    fn: s => {
      const w = String(s).trim().toLowerCase();
      return `${w.slice(0, -1)}ed`;
    }
  },
  {
    id: 'past-unchanged', subject: 'past tense of the verb',
    rule: 'The child leaves every verb in its base form.',
    source: CLASSROOM,
    fn: s => String(s).trim().toLowerCase()
  },
  {
    id: 'past-add-t', subject: 'past tense of the verb',
    rule: 'The child adds t to every verb.',
    source: CLASSROOM,
    fn: s => `${String(s).trim().toLowerCase()}t`
  },
  {
    id: 'past-add-s', subject: 'past tense of the verb',
    rule: 'The child adds s to every verb.',
    source: CLASSROOM,
    fn: s => `${String(s).trim().toLowerCase()}s`
  },
  {
    id: 'past-vowel-change-only', subject: 'past tense of the verb',
    rule: 'The child forms the past by changing the main vowel and otherwise keeps the base verb.',
    source: CLASSROOM,
    fn: s => {
      const w = String(s).trim().toLowerCase();
      const ir = { run: 'ran', sit: 'sat', sing: 'sang', ring: 'rang', swim: 'swam', drink: 'drank', begin: 'began', stand: 'stood', understand: 'understood' };
      return ir[w] || `${w}e`;
    }
  },
  {
    id: 'past-double-after-long-vowel', subject: 'past tense of the verb',
    rule: 'The child doubles a final consonant after a long-vowel spelling before adding ed.',
    source: CLASSROOM,
    fn: s => {
      const w = String(s).trim().toLowerCase();
      const ir = { go: 'went', see: 'saw', run: 'ran', sit: 'sat', make: 'made', eat: 'ate', drink: 'drank', swim: 'swam', sing: 'sang', ring: 'rang', come: 'came', become: 'became', write: 'wrote', ride: 'rode', drive: 'drove', speak: 'spoke', break: 'broke', choose: 'chose', take: 'took', give: 'gave', have: 'had', do: 'did', say: 'said', tell: 'told', think: 'thought', buy: 'bought', bring: 'brought', catch: 'caught', teach: 'taught', find: 'found', leave: 'left', lose: 'lost', stand: 'stood', understand: 'understood', get: 'got', keep: 'kept', sleep: 'slept', read: 'read', build: 'built', spend: 'spent', send: 'sent', sell: 'sold', hold: 'held', hear: 'heard', feel: 'felt', meet: 'met', pay: 'paid', lay: 'laid', lead: 'led', fall: 'fell', grow: 'grew', know: 'knew', throw: 'threw', fly: 'flew', blow: 'blew', wake: 'woke', wear: 'wore', tear: 'tore', bear: 'bore', shake: 'shook', steal: 'stole', freeze: 'froze', begin: 'began' };
      if (ir[w]) return ir[w];
      if (/[^aeiou]y$/.test(w)) return `${w.slice(0, -1)}ied`;
      if (w.endsWith('e')) return `${w}d`;
      if (/(?:ai|ea|ee|oa|oo)/.test(w) && /[bcdfgklmnprst]$/.test(w)) return `${w}${w.slice(-1)}ed`;
      return `${w}ed`;
    }
  },
  {
    id: 'article-always-a', subject: 'a or an before the word',
    rule: 'The child uses a before every word.',
    source: CLASSROOM,
    fn: s => 'a'
  },
  {
    id: 'article-always-an', subject: 'a or an before the word',
    rule: 'The child uses an before every word.',
    source: CLASSROOM,
    fn: s => 'an'
  },
  {
    id: 'article-spelling-vowel', subject: 'a or an before the word',
    rule: 'The child chooses an for a spelled vowel and a for a spelled consonant, ignoring pronunciation.',
    source: CLASSROOM,
    fn: s => {
      const w = String(s).trim().toLowerCase();
      return /^[aeiou]/.test(w) ? 'an' : 'a';
    }
  },
  {
    id: 'article-silent-h-as-consonant', subject: 'a or an before the word',
    rule: 'The child uses a before silent-h words such as hour and honest.',
    source: CLASSROOM,
    fn: s => {
      const w = String(s).trim().toLowerCase();
      if (/^(?:hour|honest|heir|honou?r)/.test(w)) return 'a';
      if (/^(?:uni|use|eu|one|once)/.test(w)) return 'a';
      return /^[aeiou]/.test(w) ? 'an' : 'a';
    }
  },
  {
    id: 'article-pronounced-h-as-silent', subject: 'a or an before the word',
    rule: 'The child uses an before every word beginning with h, even when h is pronounced.',
    source: CLASSROOM,
    fn: s => {
      const w = String(s).trim().toLowerCase();
      if (/^h/.test(w)) return 'an';
      if (/^(?:uni|use|eu|one|once)/.test(w)) return 'a';
      return /^[aeiou]/.test(w) ? 'an' : 'a';
    }
  },
  {
    id: 'article-all-u-an', subject: 'a or an before the word',
    rule: 'The child uses an before every word beginning with u, even when it begins with a y sound.',
    source: CLASSROOM,
    fn: s => {
      const w = String(s).trim().toLowerCase();
      if (w.startsWith('u')) return 'an';
      if (/^(?:hour|honest|heir|honou?r)/.test(w)) return 'an';
      if (/^e/.test(w) && /^(?:eu|one)/.test(w)) return 'a';
      return /^[aeiou]/.test(w) ? 'an' : 'a';
    }
  },
  {
    id: 'article-no-u-an', subject: 'a or an before the word',
    rule: 'The child uses a before every word beginning with u, even words that begin with an uh sound.',
    source: CLASSROOM,
    fn: s => {
      const w = String(s).trim().toLowerCase();
      if (w.startsWith('u')) return 'a';
      if (/^(?:hour|honest|heir|honou?r)/.test(w)) return 'an';
      if (/^(?:eu|one)/.test(w)) return 'a';
      return /^[aeiou]/.test(w) ? 'an' : 'a';
    }
  },
  {
    id: 'article-final-letter-vowel', subject: 'a or an before the word',
    rule: 'The child chooses the article from the word’s last letter instead of its first sound.',
    source: CLASSROOM,
    fn: s => {
      const w = String(s).trim().toLowerCase();
      return /[aeiou]$/.test(w) ? 'an' : 'a';
    }
  }
];

textbook.push(...secondPass);
