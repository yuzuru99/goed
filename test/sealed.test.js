import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { SEALED, verifySealed } from '../bench/sealed.js';

test('the final inputs are sealed before they arrive', async () => {
  const text = await readFile(new URL('../bench/SEALED.md', import.meta.url), 'utf8');
  assert.equal(SEALED['pages.json'], '2743d126a1f664ff2a2425a2ddbeefaee7d78f4a5ea1c082ee55bd1e8b42bccf');
  assert.equal(SEALED['next.json'], '8fe74945c203f4890eb633d120c32c8f474f409d0c15e19d9dc4d60b16c3441f');
  assert.equal(SEALED['photos.json'], '189eb1fd2a82f36a71c7420c855690bef2217002285f25a65c129b629abd16c7');
  assert.match(text, /before.*answer key|answer key.*before/i);
  assert.match(text, /second set/i);
  assert.match(text, /f4defd5/);
  assert.match(text, /sums.*second photo set.*pushed before.*photos.*added/i);
});

test('the first photo set is archived outside the final result', async () => {
  const { access } = await import('node:fs/promises');
  await access(new URL('../bench/first-photos/photos.json', import.meta.url));
  await access(new URL('../bench/first-photos/photos/photo-19.jpg', import.meta.url));
  await access(new URL('../bench/first-photos/replies/photo-19.read.json', import.meta.url));
  const photos = JSON.parse(await readFile(new URL('../bench/photos.json', import.meta.url), 'utf8'));
  assert.equal(photos.length, 10);
  assert.ok(photos.every((photo) => /^photo-(?:2[1-9]|30)$/.test(photo.id)));
});

test('sealed verification accepts exact bytes and rejects changes', async () => {
  const { createHash } = await import('node:crypto');
  const value = 'small made-up fixture';
  const hash = createHash('sha256').update(value).digest('hex');
  assert.equal(await verifySealed('pages.json', Buffer.from(value), { 'pages.json': hash }), true);
  assert.equal(await verifySealed('pages.json', Buffer.from(`${value}!`), { 'pages.json': hash }), false);
});
