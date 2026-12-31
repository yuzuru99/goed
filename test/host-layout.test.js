import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { DEFAULT_HOST, startServer } from '../server.js';

test('the server listens on loopback by default and network access is an explicit opt-in', async () => {
  assert.equal(DEFAULT_HOST, '127.0.0.1');
  const previous = process.env.HOST;
  delete process.env.HOST;
  const server = startServer({ port: 0, log: false });
  try {
    if (!server.listening) await new Promise((resolve) => server.once('listening', resolve));
    assert.equal(server.address().address, '127.0.0.1');
  } finally {
    await new Promise((resolve) => server.close(resolve));
    if (previous === undefined) delete process.env.HOST;
    else process.env.HOST = previous;
  }
  const open = startServer({ port: 0, host: '0.0.0.0', log: false });
  try {
    if (!open.listening) await new Promise((resolve) => open.once('listening', resolve));
    assert.equal(open.address().address, '0.0.0.0');
  } finally {
    await new Promise((resolve) => open.close(resolve));
  }
});

test('longer validation questions use smaller type and never wrap', async () => {
  const app = await readFile(new URL('../public/app.js', import.meta.url), 'utf8');
  const css = await readFile(new URL('../public/style.css', import.meta.url), 'utf8');
  const readme = await readFile(new URL('../README.md', import.meta.url), 'utf8');
  assert.match(app, /function equationSize\(q\) \{\s*return q\.length > 15 \? ' long-guess' : q\.length > 10 \? ' medium-guess' : '';/);
  assert.match(app, /worked-example handwritten\$\{wholeNumberSum\(example\.q\) \? ' worked-column' : equationSize\(example\.q\)\}/);
  assert.match(app, /guess-equation\$\{equationSize\(guess\.q\)\}/);
  assert.match(css, /\.guess-equation>span:first-child\{[^}]*white-space:nowrap/);
  assert.match(css, /\.worked-example>span\{[^}]*white-space:nowrap/);
  assert.match(css, /\.guess-equation\.medium-guess,\.worked-example\.medium-guess\{[^}]*font-size:/);
  assert.match(css, /\.guess-equation\.long-guess,\.worked-example\.long-guess\{[^}]*font-size:/);
  assert.match(css, /\.guess-equation\.long-guess\{[^}]*font-size:/);
  assert.match(css, /\.flap\{[^}]*white-space:normal/);
  assert.match(readme, /HOST=0\.0\.0\.0/);
  assert.match(readme, /anyone|network|warning/i);
});
