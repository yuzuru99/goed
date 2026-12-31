import { createHash } from 'node:crypto';

export const SEALED = {
  'pages.json': '2743d126a1f664ff2a2425a2ddbeefaee7d78f4a5ea1c082ee55bd1e8b42bccf',
  'next.json': '8fe74945c203f4890eb633d120c32c8f474f409d0c15e19d9dc4d60b16c3441f',
  'photos.json': '465b499d21016f557fbf2a4f303816418a293caf3ff93886bf74ef14b369f5c7'
};

export async function verifySealed(name, bytes, hashes = SEALED) {
  return createHash('sha256').update(bytes).digest('hex') === hashes[name];
}
