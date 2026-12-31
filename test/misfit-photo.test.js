import test from 'node:test';
import assert from 'node:assert/strict';
import { sampleMisfitPhoto } from '../public/misfit-photo.js';

test('Noah’s uncertain items use exact crops containing the question and answer', () => {
  assert.equal(sampleMisfitPhoto('noah', '19 + 27'), '/samples/noah-19-plus-27.jpg');
  assert.equal(sampleMisfitPhoto('noah', '39 + 37'), '/samples/noah-39-plus-37.jpg');
});

test('other samples and uploads do not use a hard-coded crop', () => {
  assert.equal(sampleMisfitPhoto('mia', '85 - 58'), null);
  assert.equal(sampleMisfitPhoto(null, '19 + 27'), null);
});
