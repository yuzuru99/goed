import test from 'node:test';
import assert from 'node:assert/strict';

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

test('practice wording and actions match the number of available questions', () => {
  renderPractice([], { name: 'Mia', subject: 'subtraction' });
  assert.match(main.innerHTML, /No practice questions yet/);
  assert.doesNotMatch(main.innerHTML, /Print a page/);
  renderPractice([{ q: '2 - 1', child: '3', right: '1', notice: 'Check.' }], { name: 'Mia', subject: 'subtraction' });
  assert.match(main.innerHTML, /1 practice question/);
  assert.match(main.innerHTML, /Print a page/);
});
