import test from 'node:test';
import assert from 'node:assert/strict';
import { diagnosisProgress } from '../public/progress.js';

test('diagnosis progress explains both questions and honest waiting times', () => {
  const progress = diagnosisProgress('Noah');
  assert.match(progress.title, /answers.*rules/i);
  assert.match(progress.detail, /two independent/i);
  assert.match(progress.detail, /most pages.*half a minute/i);
  assert.match(progress.detail, /hard ones.*two minutes or more/i);
  assert.match(progress.detail, /Stop/i);
});
