import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const element = () => ({ addEventListener() {}, setAttribute() {}, focus() {}, style: {}, hidden: false, value: '' });
const main = { ...element(), innerHTML: '', querySelector: () => element() };
globalThis.document = { title: '', querySelector: (selector) => selector === '#main' ? main : element() };
const { renderRule, renderPractice } = await import('../public/app.js');

test('a fitting rule without a new wrong question shows useful guidance', () => {
  const reading = { name: 'Mia', items: [{ q: '1 + 1', a: '3' }] };
  const diagnosis = { outcome: 'fits', rule: 'Add one.', steps: ['Add one.'], misfits: [], guess: null, practice: [] };
  assert.doesNotThrow(() => renderRule(diagnosis, reading));
  assert.match(main.innerHTML, /No new question yet/);
  assert.match(main.innerHTML, /another example/i);
  assert.doesNotMatch(main.innerHTML, /Lift the flap/);
});

test('a rule with a new wrong question keeps the guess and flap', () => {
  renderRule({ outcome: 'fits', rule: 'Add one.', steps: [], misfits: [], guess: { q: '2 + 2', child: '5', right: '4' }, practice: [] }, { name: 'Mia', items: [{ q: '1 + 1', a: '3' }] });
  assert.match(main.innerHTML, /Lift the flap/);
  assert.match(main.innerHTML, /2 \+ 2/);
});

test('whole-number arithmetic stands in columns at the large type sizes', async () => {
  const css = await readFile(new URL('../public/style.css', import.meta.url), 'utf8');
  for (const [q, first, sign, second, answer] of [['43 + 88', '43', '+', '88', '131'], ['611 - 112', '611', '-', '112', '499'], ['47 x 6', '47', 'x', '6', '282']]) {
    renderRule({ outcome: 'fits', rule: 'Add columns.', steps: [], misfits: [], guess: null, practice: [] }, { name: 'Mia', items: [{ q, a: answer }] });
    const signPattern = sign.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    assert.match(main.innerHTML, new RegExp(`<div class="worked-example handwritten worked-column"[^>]*><span>${first}</span><span>${signPattern} ${second}</span><span class="worked-line">${answer}</span></div>`));
  }
  assert.match(css, /\.worked-column\{[^}]*font-size:64px/);
  assert.match(css, /@media\(max-width:560px\)\{[\s\S]*?\.worked-column\{[^}]*font-size:58px/);
});

test('worked examples keep the whole question on one line with the guess type sizes', () => {
  for (const [q, size] of [['10:30 + 50', ''], ['three hundred five', ' long-guess'], ['1/2 + 1/3', ''], ['6.9 + 8.28', ''], ['2 + 3 x 4', ''], ['fox', '']]) {
    renderRule({ outcome: 'fits', rule: 'Add one.', steps: [], misfits: [], guess: null, practice: [] }, { name: 'Mia', items: [{ q, a: 'wrong' }] });
    assert.match(main.innerHTML, new RegExp(`<div class="worked-example handwritten${size}"[^>]*><span>${q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}</span>`));
    assert.doesNotMatch(main.innerHTML, /<span>→<\/span>/);
  }
});

test('practice wording and actions match the number of available questions', () => {
  renderPractice([], { name: 'Mia', subject: 'subtraction' });
  assert.match(main.innerHTML, /No practice questions yet/);
  assert.doesNotMatch(main.innerHTML, /Print a page/);
  renderPractice([{ q: '2 - 1', child: '3', right: '1', notice: 'Check.' }], { name: 'Mia', subject: 'subtraction' });
  assert.match(main.innerHTML, /1 practice question/);
  assert.match(main.innerHTML, /Print a page/);
});
