import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync, symlinkSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { check, probe, TOOLS } from '../scripts/smoke.js';

// Fake probe: `state` maps tool name -> 'ok' | 'missing' | 'broken'; unlisted tools are ok.
const fake = (state = {}) => (name) => {
  const s = state[name] ?? 'ok';
  if (s === 'missing') return { found: false };
  return { found: true, ok: s === 'ok', detail: s === 'ok' ? `${name} 1.0.0` : 'boom' };
};

test('all tools present: exit 0, one line per tool with its version (AC-1)', () => {
  const r = check(TOOLS, fake());
  assert.equal(r.code, 0);
  assert.equal(r.lines.length, 4);
  assert.match(r.lines[0], /^ok\s+git\s+git 1\.0\.0$/);
});

test('optional tool missing: reported, still exit 0 (AC-1)', () => {
  const r = check(TOOLS, fake({ gh: 'missing', claude: 'missing' }));
  assert.equal(r.code, 0);
  assert.match(r.lines[2], /^not found\s+gh\s+\(optional\)$/);
});

test('required tool missing: exit 1 and it is named (AC-2)', () => {
  const r = check(TOOLS, fake({ git: 'missing' }));
  assert.equal(r.code, 1);
  assert.deepEqual(r.failures, ['git (not found)']);
});

test('both required tools missing: both reported in one run (AC-3)', () => {
  const r = check(TOOLS, fake({ git: 'missing', node: 'missing' }));
  assert.deepEqual(r.failures, ['git (not found)', 'node (not found)']);
  assert.equal(r.lines.length, 4);
});

test('broken required tool fails, broken optional tool does not (AC-5)', () => {
  assert.equal(check(TOOLS, fake({ node: 'broken' })).code, 1);
  const r = check(TOOLS, fake({ gh: 'broken' }));
  assert.equal(r.code, 0);
  assert.match(r.lines[2], /^broken\s+gh\s+boom$/);
});

// Real script and real probe from here on.
const smokeJs = fileURLToPath(new URL('../scripts/smoke.js', import.meta.url));
const run = (script) => spawnSync(process.execPath, [script], { encoding: 'utf8' });

test('real run prints a line per tool and the exit code follows the git line', async (t) => {
  for (const spelling of [smokeJs, 'scripts/smoke.js', './scripts/../scripts/smoke.js']) {
    await t.test(spelling, () => {
      const r = run(spelling);
      const lines = r.stdout.trim().split('\n');
      assert.equal(lines.length, 4, r.stdout + r.stderr);
      assert.match(lines.find((l) => /\bnode\b/.test(l)), /^ok\s/);
      assert.equal(r.status, /^ok\s/.test(lines.find((l) => /\bgit\b/.test(l))) ? 0 : 1);
    });
  }
});

// The old guard compared the real module URL with argv[1] as typed, so a path through a link skipped main
// silently (no output, exit 0). Node reports the real path for the module but the linked path in argv[1].
test('entry guard still runs main when launched through a symlink or junction (B6)', (t) => {
  const dir = mkdtempSync(join(tmpdir(), 'smoke-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  try {
    symlinkSync(fileURLToPath(new URL('../scripts', import.meta.url)), join(dir, 'link'), 'junction');
  } catch (e) {
    return t.skip(`cannot create a link here: ${e.code}`);
  }
  const r = run(join(dir, 'link', 'smoke.js'));
  assert.equal(r.stdout.trim().split('\n').length, 4, `main did not run: ${r.stdout}${r.stderr}`);
});

test('lookup that cannot run is broken, not "not found" (B3)', () => {
  const r = probe('node', 'no-such-lookup-binary-xyz');
  assert.equal(r.found, true);
  assert.equal(r.ok, false);
  assert.match(r.detail, /^lookup failed: ENOENT/);
});

test('probe: unknown tool is not found; unsafe names are rejected (ND3)', () => {
  assert.deepEqual(probe('no-such-tool-xyz'), { found: false });
  for (const bad of ['', 'a b', 'x;y', 'x&&y', '$(id)']) assert.throws(() => probe(bad), /invalid tool name/);
});
