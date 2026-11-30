// Proves the baseline away from the working copy: clone -> bootstrap -> exit code.
// Usage: npm run fresh-clone -- <repo-url-or-path>
import { spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const source = process.argv[2];
if (!source) {
  console.error('usage: npm run fresh-clone -- <repo-url-or-path>');
  process.exit(2);
}

const root = mkdtempSync(join(tmpdir(), 'deskready-'));
const dir = join(root, 'deskready');
// shell: true on the one-string forms so Windows resolves npm.cmd; the temp dir path is never printed.
const sh = (cmd, opts = {}) => spawnSync(cmd, { shell: true, encoding: 'utf8', ...opts });
const out = (cmd, opts) => sh(cmd, opts).stdout.trim();

let code = 1;
try {
  const clone = spawnSync('git', ['clone', '--quiet', source, dir], { stdio: 'inherit' });
  if (clone.status !== 0) throw new Error('git clone failed');
  console.log(`commit: ${out('git rev-parse --short HEAD', { cwd: dir })}`);
  console.log(`git ${out('git --version').replace(/^git version /, '')}`);
  console.log(`node ${process.version}`);
  console.log(`npm ${out('npm --version')}`);
  console.log('$ npm run bootstrap');
  code = sh('npm run bootstrap', { cwd: dir, stdio: 'inherit' }).status ?? 1;
} catch (e) {
  console.error(`fresh-clone failed: ${e.message}`);
} finally {
  rmSync(root, { recursive: true, force: true });
}
console.log(`bootstrap + smoke exit: ${code}`);
process.exit(code);
