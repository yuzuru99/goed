import test from 'node:test';
import assert from 'node:assert/strict';
import { errorActions, normaliseReading } from '../public/recovery.js';

test('a failed first read offers retry and another photo, not a broken edit action', () => {
  const actions = errorActions({ hasReading: false, hasImage: true, hasSample: false });
  assert.deepEqual(actions.map((item) => item.action), ['home', 'retry-read', 'choose-picture']);
  assert.ok(actions.every((item) => item.label.length > 0));
});

test('a failed check can return to the reading or retry the check', () => {
  const actions = errorActions({ hasReading: true, hasImage: true, hasSample: false });
  assert.deepEqual(actions.map((item) => item.action), ['home', 'back-reading', 'retry-diagnosis', 'choose-picture']);
});

test('a nameless empty reading is safe and ready for manual entry', () => {
  const reading = normaliseReading({ name: '', items: null });
  assert.equal(reading.name, '');
  assert.deepEqual(reading.items, []);
  assert.equal(reading.subject, '');
});
