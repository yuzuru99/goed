import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

test('screen copy uses they, them, and their in the correct grammatical roles', async () => {
  const source = await readFile(new URL('../public/app.js', import.meta.url), 'utf8');
  assert.doesNotMatch(source, /Three questions \$\{pronoun\(name\)\} rule/);
  assert.doesNotMatch(source, /Let \$\{pronoun\(name\)\} find out/);
  assert.doesNotMatch(source, /Do not tell \$\{pronoun\(name\)\} first/);
  assert.doesNotMatch(source, /not \$\{pronoun\(name\)\}/);
  assert.match(source, /Three questions \$\{they\.possessive\} rule/);
  assert.match(source, /Let \$\{they\.object\} find out/);
  assert.match(source, /Do not tell \$\{they\.object\} first/);
  assert.match(source, /not \$\{they\.object\}/);
});
