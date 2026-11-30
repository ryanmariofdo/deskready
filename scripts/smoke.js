import { spawnSync } from 'node:child_process';
import { realpathSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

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
// `lookupCmd` is a command or [command, ...leading args]; injectable so tests can drive lookup failures.
export function probe(name, lookupCmd = process.platform === 'win32' ? 'where' : 'which') {
  if (!/^\w[\w.-]*$/.test(name)) throw new Error(`invalid tool name: ${name}`); // name goes into a shell command below; no leading "-"
  const [cmd, ...lead] = [lookupCmd].flat();
  const lookup = spawnSync(cmd, [...lead, name], { stdio: 'ignore' });
  // Only exit 1 means "not on PATH" (where and which agree). Any other failure of the lookup itself is not
  // "tool absent": report broken so the check fails closed.
  if (lookup.status === 1) return { found: false };
  if (lookup.error || lookup.status !== 0) return { found: true, ok: false, detail: `lookup failed: ${lookup.error?.code ?? lookup.signal ?? `exit ${lookup.status}`}` };
  // shell: true so Windows .cmd shims (gh, claude) resolve.
  const r = spawnSync(`${name} --version`, { shell: true, encoding: 'utf8', timeout: 10_000 });
  return { found: true, ok: r.status === 0, detail: firstLine(r.stdout) || firstLine(r.stderr) };
}

function main() {
  const { lines, failures, code } = check(TOOLS, probe);
  console.log(lines.join('\n'));
  if (code) console.error(`\nsmoke check failed: required tool(s) missing or broken: ${failures.join(', ')}. Install them and re-run.`);
  process.exit(code);
}

// Compare real paths so a symlinked invocation still runs main (a silent skip would exit 0 unchecked).
if (process.argv[1] && realpathSync.native(process.argv[1]) === realpathSync.native(fileURLToPath(import.meta.url))) main();
