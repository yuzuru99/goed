import test from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from '../server.js';

const MIME = {
  '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css',
  '.json': 'application/json', '.jpg': 'image/jpeg', '.png': 'image/png',
  '.svg': 'image/svg+xml', '.woff2': 'font/woff2'
};

function dependencies(url, text) {
  const patterns = url.pathname.endsWith('.js')
    ? [/\b(?:import|export)\s+(?:[^'";]*?\s+from\s*)?['"]([^'"]+)['"]/g]
    : !/\.[^/]+$/.test(url.pathname)
      ? [/<(?:script|link|img)\b[^>]*(?:src|href)=["']([^"']+)["']/gi]
      : [/@import\s+(?:url\(\s*)?["']([^"']+)["']/gi, /url\(\s*["']?([^"')]+)["']?\s*\)/gi];
  return patterns.flatMap((pattern) => [...text.matchAll(pattern)].map((match) => new URL(match[1], url).href));
}

test('the real server serves the complete browser dependency graph', async (t) => {
  const server = createServer({ apiKey: '' });
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  t.after(() => new Promise((resolve) => { server.closeAllConnections(); server.close(resolve); }));
  const origin = `http://127.0.0.1:${server.address().port}`;
  const pending = [new URL('/', origin)];
  const seen = new Set();
  while (pending.length) {
    const url = pending.shift();
    if (seen.has(url.href)) continue;
    seen.add(url.href);
    const response = await fetch(url);
    const type = response.headers.get('content-type') || '';
    assert.equal(response.status, 200, `${url.pathname} should be served`);
    assert.equal(type.split(';')[0], MIME[`.${url.pathname.split('.').pop()}`] || MIME['.html'], `${url.pathname} content type`);
    const text = await response.text();
    for (const dependency of dependencies(url, text)) {
      assert.equal(new URL(dependency).origin, origin, `${dependency} should be local`);
      pending.push(new URL(dependency));
    }
  }
  assert.ok(seen.has(`${origin}/app.js`), `Crawled: ${[...seen].join(', ')}`);
  assert.ok(seen.has(`${origin}/style.css`));
  assert.ok([...seen].some((url) => url.endsWith('/answers.js') && !url.includes('/lib/')), 'browser answer keys must have a public URL');
});

test('the whole library directory is not exposed by the static server', async (t) => {
  const server = createServer({ apiKey: '' });
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  t.after(() => new Promise((resolve) => { server.closeAllConnections(); server.close(resolve); }));
  const response = await fetch(`http://127.0.0.1:${server.address().port}/lib/diagnose.js`);
  assert.equal(response.status, 404);
});
