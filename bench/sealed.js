import { createHash } from 'node:crypto';

export const SEALED = {
  'pages.json': '2743d126a1f664ff2a2425a2ddbeefaee7d78f4a5ea1c082ee55bd1e8b42bccf',
  'next.json': '8fe74945c203f4890eb633d120c32c8f474f409d0c15e19d9dc4d60b16c3441f',
  'photos.json': '189eb1fd2a82f36a71c7420c855690bef2217002285f25a65c129b629abd16c7'
};

export async function verifySealed(name, bytes, hashes = SEALED) {
  return createHash('sha256').update(bytes).digest('hex') === hashes[name];
}
