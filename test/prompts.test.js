import test from 'node:test';
import assert from 'node:assert/strict';
import { rulesPrompt } from '../lib/prompts.js';

test('rule feedback can include the photo for uncertain readings', () => {
  const request = rulesPrompt({
    items: [{ q: '19 + 27', a: '310', unsure: '21 or 27 for the second number' }],
    misfits: [{ q: '19 + 27', a: '310', maybe: '21 or 27 for the second number' }],
    candidate: { rule: 'Add columns separately.', js: 's=>"0"' },
    image: 'data:image/jpeg;base64,AA=='
  });
  assert.equal(request.image, 'data:image/jpeg;base64,AA==');
  assert.match(request.prompt, /21 or 27/);
});
