import test from 'node:test';
import assert from 'node:assert/strict';
import { check, TOOLS } from '../scripts/smoke.js';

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
