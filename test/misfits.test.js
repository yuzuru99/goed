import test from 'node:test';
import assert from 'node:assert/strict';
import { misfitContext } from '../public/misfits.js';

test('a misfit always includes the whole question and the child’s answer', () => {
  assert.equal(misfitContext({ q: '19 + 27', a: '310' }), '19 + 27 = 310');
  assert.equal(misfitContext({ q: '123456789 + 987654321', a: 'tryed' }), '123456789 + 987654321 = tryed');
});
