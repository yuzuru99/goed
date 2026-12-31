import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, mkdir, copyFile, readFile, symlink, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { execFileSync, spawnSync } from 'node:child_process';

const root = path.resolve(new URL('..', import.meta.url).pathname);

test('a fresh keyless checkout reproduces the committed report twice', async () => {
  const directory = await mkdtemp(path.join(tmpdir(), 'goed-fresh-'));
  try {
    const files = execFileSync('git', ['ls-files', '-z'], { cwd: root }).toString('utf8').split('\0').filter(Boolean);
    for (const file of files) {
      const target = path.join(directory, file);
      await mkdir(path.dirname(target), { recursive: true });
      await copyFile(path.join(root, file), target);
    }
    await symlink(path.join(root, 'node_modules'), path.join(directory, 'node_modules'), 'dir');
    const expected = await readFile(path.join(root, 'bench/results.md'));
    for (let run = 0; run < 2; run += 1) {
      const result = spawnSync('npm', ['run', 'bench'], {
        cwd: directory, encoding: 'utf8',
        env: { ...process.env, STEP_API_KEY: '' }
      });
      assert.equal(result.status, 0, result.stderr);
      assert.deepEqual(await readFile(path.join(directory, 'bench/results.md')), expected);
    }
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});
