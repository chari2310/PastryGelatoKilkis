import { readFile, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';

// Restore the exact published bytes (not a transcode). No external services.
const root = new URL('../', import.meta.url);
const file = new URL('dist/assets/entry/entry-uhd.mp4', root);
const expected = 'a7feaffb04d025f53658cd5c6a414dc2ef3265dcfffa9559d05c12b98b2ef3f6';
const hash = b => createHash('sha256').update(b).digest('hex');
let existing;
try { existing = await readFile(file); } catch (e) { if (e.code !== 'ENOENT') throw e; }
if (existing && hash(existing) === expected) {
  console.log('Verified 4K video; dist/ is ready.');
} else {
  const parts = await Promise.all(['00', '01'].map(n => readFile(new URL('media-source/entry-uhd.part' + n, root))));
  const video = Buffer.concat(parts);
  if (hash(video) !== expected) throw new Error('4K video checksum mismatch: check media-source/ before deploying.');
  await writeFile(file, video);
  console.log('Restored and verified the original 4K video; dist/ is ready.');
}
