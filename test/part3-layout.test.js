import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const app = await readFile(new URL('../public/app.js', import.meta.url), 'utf8');
const css = await readFile(new URL('../public/style.css', import.meta.url), 'utf8');

test('an uploaded misfit photo and its hint share one grid item', () => {
  assert.match(app, /<div class="misfit-photo">/);
  assert.match(app, /<div class="misfit-photo">[\s\S]*?misfit-photo-hint[\s\S]*?<\/div>/);
  assert.match(css, /\.misfit-photo\{[^}]*min-width:0/);
});

test('Noah’s cut-outs leave room below the complete answer', async () => {
  const { readFile } = await import('node:fs/promises');
  for (const name of ['noah-19-plus-27.jpg', 'noah-39-plus-37.jpg']) {
    const bytes = await readFile(new URL(`../public/samples/${name}`, import.meta.url));
    let offset = 2;
    let width;
    let height;
    while (offset < bytes.length) {
      if (bytes[offset] !== 0xff) { offset += 1; continue; }
      const marker = bytes[offset + 1];
      if ([0xc0, 0xc1, 0xc2].includes(marker)) {
        height = bytes.readUInt16BE(offset + 5);
        width = bytes.readUInt16BE(offset + 7);
        break;
      }
      offset += 2 + bytes.readUInt16BE(offset + 2);
    }
    assert.equal(width, 300, name);
    assert.ok(height >= 330, `${name} is only ${height}px high`);
  }
});
