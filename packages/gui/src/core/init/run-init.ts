import { basename, join } from 'node:path';
import { pathToFileURL } from 'node:url';
import type { InitInput, InitResult, MultisiteMode, ThemeStarter } from '../../shared/types/init';
import type { ProcessEvent, RunHandle } from '../process/runner-types';
import { makeAsyncRun } from '../process/async-run';
import { toInitFlags, type InitFlags } from './init-flags';

/** The config resolveDefaults() returns (see scripts/init/default-resolver.mjs). */
interface ResolvedInitConfig {
  projectName: string;
  siteTitle: string;
  themeStarter: ThemeStarter;
  canvaExport: string | null;
  woocommerce: boolean;
  multisite: boolean;
  multisiteMode: MultisiteMode;
  port: number;
  adminEmail: string;
  initGit: boolean;
}

type ResolveDefaults = (
  flags: InitFlags,
  env: { cwdBasename: string; gitEmail: string | null },
) => ResolvedInitConfig;
type Apply = (
  targetDir: string,
  config: ResolvedInitConfig,
  logger?: (line: string) => void,
  options?: { overwriteEnv?: boolean },
) => Promise<void>;
type ApplyTheme = (
  targetDir: string,
  config: ResolvedInitConfig,
  logger?: (line: string) => void,
) => Promise<void>;

export interface RunInitDeps {
  repoRoot: string;
  /** Repo-relative dir holding default-resolver.mjs + apply.mjs (from the manifest). */
  moduleDir: string;
  input: InitInput;
  /**
   * Build the theme and nothing else (the project's `applyTheme()`), for a design
   * conversion inside a project that is already set up. The default is the whole
   * setup (`apply()`), which writes `.env`.
   */
  themeOnly?: boolean;
}

export interface InitRun {
  run: (onEvent: (event: ProcessEvent) => void) => RunHandle;
  result: Promise<InitResult>;
}

/**
 * Prepare a project-setup run. Dynamically imports the repo's own
 * default-resolver.mjs + apply.mjs (runtime file:// URLs so they're not bundled),
 * validates/normalizes the input via resolveDefaults (throws on bad input — the
 * caller surfaces it), then returns a Task-compatible run thunk that calls apply()
 * with its logger wired to the task's stream.
 *
 * With `themeOnly` the thunk calls applyTheme() instead. The scripts belong to the
 * project, so they can be older than this app; scripts with no applyTheme() are
 * refused here, before any task exists, because their apply() would rebuild the
 * project's `.env`.
 */
export async function createInitRun(deps: RunInitDeps): Promise<InitRun> {
  const moduleParts = deps.moduleDir.split('/');
  const resolverUrl = pathToFileURL(
    join(deps.repoRoot, ...moduleParts, 'default-resolver.mjs'),
  ).href;
  const applyUrl = pathToFileURL(join(deps.repoRoot, ...moduleParts, 'apply.mjs')).href;

  const { resolveDefaults } = (await import(resolverUrl)) as { resolveDefaults: ResolveDefaults };
  const { apply, applyTheme } = (await import(applyUrl)) as {
    apply: Apply;
    applyTheme?: ApplyTheme;
  };
  if (deps.themeOnly && typeof applyTheme !== 'function') {
    throw new Error(
      "This project's setup scripts are older than this app: they cannot convert a design " +
        `without rewriting .env. Update the project's ${deps.moduleDir} folder from the ` +
        'current release, then convert again.',
    );
  }

  const env = { cwdBasename: basename(deps.repoRoot), gitEmail: null };
  const config = resolveDefaults(toInitFlags(deps.input), env); // throws on invalid input

  let resolveResult!: (result: InitResult) => void;
  const result = new Promise<InitResult>((resolve) => {
    resolveResult = resolve;
  });

  const run = (onEvent: (event: ProcessEvent) => void): RunHandle => {
    const handle = makeAsyncRun(async (emit) => {
      if (deps.themeOnly && applyTheme) {
        await applyTheme(deps.repoRoot, config, emit);
      } else {
        // The wizard's answers live in .env, so it asks apply() to write the file
        // even when one exists.
        await apply(deps.repoRoot, config, emit, { overwriteEnv: true });
      }
    })(onEvent);
    void handle.done.then((res) => {
      resolveResult({
        ok: res.code === 0,
        projectName: config.projectName,
        themeStarter: config.themeStarter,
        port: config.port,
        error: res.code === 0 ? undefined : 'Setup failed — see the log for details.',
      });
    });
    return handle;
  };

  return { run, result };
}
