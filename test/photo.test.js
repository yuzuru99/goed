import test from 'node:test';
import assert from 'node:assert/strict';
import { fitWithin, preparePhoto } from '../public/photo.js';

test('a 12-megapixel photo is reduced to Step 5’s needed longest edge', () => {
  assert.deepEqual(fitWithin(4000, 3000), { width: 1600, height: 1200 });
  assert.deepEqual(fitWithin(3000, 4000), { width: 1200, height: 1600 });
  assert.deepEqual(fitWithin(900, 1200), { width: 900, height: 1200 });
});

test('photo preparation honours EXIF orientation and sends compact JPEG data', async () => {
  let bitmapOptions;
  let drawn;
  let blobOptions;
  const output = new Blob(['jpeg']);
  const canvas = {
    getContext: () => ({ drawImage: (bitmap, x, y, width, height) => { drawn = { bitmap, x, y, width, height }; } }),
    toBlob: (callback, type, quality) => { blobOptions = { type, quality }; callback(output); }
  };
  const bitmap = { width: 4000, height: 3000, close() {} };
  const result = await preparePhoto({ name: 'phone.jpg' }, {
    createImageBitmap: async (file, options) => { bitmapOptions = options; return bitmap; },
    createCanvas: (width, height) => ({ ...canvas, width, height })
  });
  assert.equal(result, output);
  assert.deepEqual(bitmapOptions, { imageOrientation: 'from-image' });
  assert.deepEqual(drawn, { bitmap, x: 0, y: 0, width: 1600, height: 1200 });
  assert.deepEqual(blobOptions, { type: 'image/jpeg', quality: 0.85 });
});
