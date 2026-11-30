import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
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

// Real script, real probe. Machine-independent: node is always present; exit code must follow the git line.
const run = (args, env = process.env) =>
  spawnSync(process.execPath, args, { encoding: 'utf8', env });

test('entry guard runs main however the script path is spelled (B6)', async (t) => {
  const abs = fileURLToPath(new URL('../scripts/smoke.js', import.meta.url));
  for (const spelling of ['scripts/smoke.js', './scripts/../scripts/smoke.js', abs]) {
    await t.test(spelling, () => {
      const r = run([spelling]);
      const lines = r.stdout.trim().split('\n');
      assert.equal(lines.length, 4, r.stdout + r.stderr);
      assert.match(lines.find((l) => /\bnode\b/.test(l)), /^ok\s/);
      assert.equal(r.status, /^ok\s/.test(lines.find((l) => /\bgit\b/.test(l))) ? 0 : 1);
    });
  }
});

test('empty PATH: required tools cannot be confirmed, so exit 1 and git is named (B3)', () => {
  const r = run(['scripts/smoke.js'], { ...process.env, PATH: '', Path: '' });
  assert.equal(r.status, 1, r.stdout + r.stderr);
  assert.match(r.stderr, /git/);
});

test('probe: unknown tool is not found; unsafe names are rejected (ND3)', () => {
  assert.deepEqual(probe('no-such-tool-xyz'), { found: false });
  for (const bad of ['', 'a b', 'x;y', 'x&&y', '$(id)']) assert.throws(() => probe(bad), /invalid tool name/);
});

