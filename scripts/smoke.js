import { spawnSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';

export const TOOLS = [
  { name: 'git', required: true },
  { name: 'node', required: true },
  { name: 'gh', required: false },
  { name: 'claude', required: false },
];

const firstLine = (s) => (s ?? '').split(/\r?\n/).find((l) => l.trim())?.trim() ?? '';

// Pure: asks `probe` about every tool, never stops early, returns what to print and the exit code.
export function check(tools, probe) {
  const lines = [];
  const failures = [];
  for (const { name, required } of tools) {
    const r = probe(name);
    const status = !r.found ? 'not found' : r.ok ? 'ok' : 'broken';
    const detail = r.detail || (status !== 'ok' && !required ? '(optional)' : '');
    lines.push([status.padEnd(9), name.padEnd(6), detail].join(' ').trimEnd());
    if (required && status !== 'ok') failures.push(`${name} (${status})`);
  }
  return { lines, failures, code: failures.length ? 1 : 0 };
}

// shortcut: needs `where` (Windows) or `which` (macOS/Linux) on PATH; swap for a manual PATH scan if a locked-down machine lacks it.
export function probe(name) {
  const lookup = spawnSync(process.platform === 'win32' ? 'where' : 'which', [name], { stdio: 'ignore' });
  if (lookup.status !== 0) return { found: false };
  // shell: true so Windows .cmd shims (gh, claude) resolve; names come from the fixed TOOLS list.
  const r = spawnSync(`${name} --version`, { shell: true, encoding: 'utf8', timeout: 10_000 });
  return { found: true, ok: r.status === 0, detail: firstLine(r.stdout) || firstLine(r.stderr) };
}

function main() {
  const { lines, failures, code } = check(TOOLS, probe);
  console.log(lines.join('\n'));
  if (code) console.error(`\nsmoke check failed: required tool(s) missing or broken: ${failures.join(', ')}. Install them and re-run.`);
  process.exit(code);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) main();
