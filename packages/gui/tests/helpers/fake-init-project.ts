import { mkdtemp, mkdir, readFile, writeFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

/** One recorded call into the fake project's apply.mjs. */
export interface InitCall {
  fn: 'apply' | 'applyTheme';
  options: unknown;
}

const RESOLVER = `export function resolveDefaults(flags) {
  if (!flags.name) throw new Error('A project name is required.');
  return {
    projectName: flags.name,
    themeStarter: flags.theme,
    canvaExport: flags.canvaExport ?? null,
    port: flags.port,
  };
}
`;

const RECORD = `import { appendFile } from 'node:fs/promises';
import { join } from 'node:path';
const record = (dir, entry) => appendFile(join(dir, 'calls.jsonl'), JSON.stringify(entry) + '\\n');
`;

/** What `apply()` in the project's scripts does: the whole setup, .env first. */
const APPLY = `export async function apply(dir, config, logger, options) {
  await record(dir, { fn: 'apply', options: options ?? null });
  logger('✓ .env');
}
`;

/** The theme-only entry point newer project scripts export. */
const APPLY_THEME = `export async function applyTheme(dir, config, logger) {
  await record(dir, { fn: 'applyTheme', options: null });
  logger('✓ theme');
}
`;

/**
 * A throwaway project whose `scripts/init` modules record how the app called
 * them instead of doing any work. `themeOnly: false` models project scripts that
 * predate the theme-only entry point.
 */
export async function fakeInitProject(options: { themeOnly?: boolean } = {}): Promise<{
  root: string;
  calls: () => Promise<InitCall[]>;
  cleanup: () => Promise<void>;
}> {
  const root = await mkdtemp(join(tmpdir(), 'gui-init-'));
  const dir = join(root, 'scripts', 'init');
  await mkdir(dir, { recursive: true });
  await writeFile(join(dir, 'default-resolver.mjs'), RESOLVER);
  await writeFile(
    join(dir, 'apply.mjs'),
    RECORD + APPLY + (options.themeOnly === false ? '' : APPLY_THEME),
  );
  return {
    root,
    calls: async () => {
      let raw = '';
      try {
        raw = await readFile(join(root, 'calls.jsonl'), 'utf8');
      } catch {
        return [];
      }
      return raw
        .split('\n')
        .filter(Boolean)
        .map((line) => JSON.parse(line) as InitCall);
    },
    cleanup: () => rm(root, { recursive: true, force: true }),
  };
}
