import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

test('the phone flap has room for its full label', async () => {
  const css = await readFile(new URL('../public/style.css', import.meta.url), 'utf8');
  assert.match(css, /@media\(max-width:560px\)[^\n]*\.flap\{font-size:16px;padding:8px;line-height:1\.2\}/);
});
