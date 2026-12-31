import test from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from '../server.js';

test('the home page serves the start screen', async () => {
  const server = createServer({ apiKey: '' });
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  try {
    const response = await fetch(`http://127.0.0.1:${server.address().port}/`);
    assert.equal(response.status, 200);
    assert.match(response.headers.get('content-type'), /text\/html/);
    assert.match(await response.text(), /A child who writes/);
  } finally {
    await new Promise((resolve, reject) => server.close((error) => error ? reject(error) : resolve()));
  }
});

test('the start screen assets and local fonts are served', async () => {
  const server = createServer({ apiKey: '' });
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  try {
    const base = `http://127.0.0.1:${server.address().port}`;
    for (const path of ['/app.js', '/style.css', '/fonts/andika-latin-400-normal.woff2', '/fonts/schoolbell-latin-400-normal.woff2']) {
      const response = await fetch(`${base}${path}`);
      assert.equal(response.status, 200, path);
    }
    const font = await fetch(`${base}/fonts/andika-latin-400-normal.woff2`);
    assert.match(font.headers.get('content-type'), /font\/woff2/);
  } finally {
    await new Promise((resolve, reject) => server.close((error) => error ? reject(error) : resolve()));
  }
});
