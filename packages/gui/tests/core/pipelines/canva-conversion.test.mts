import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cp, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createPipelineRun } from '../../../src/core/pipelines/pipeline-run';
import { CommandBuilder } from '../../../src/core/shell/command-builder';
import { getScreen, getStep, initModuleDir } from '../../../src/shared/product';
import { flavianManifest } from '../../../src/shared/product/flavian';
import type { ShellResolver } from '../../../src/core/shell/shell-resolver';
import type { ProcessEvent, ProcessRunner } from '../../../src/core/process/runner-types';

// The app against the real project scripts (not fakes): the contract between
// packages/gui and scripts/init that Trajan #7 broke.

const REPO_ROOT = fileURLToPath(new URL('../../../../../', import.meta.url));
const CANVA_EXPORT = join(REPO_ROOT, 'tests/fixtures/canva/landing');

// A project that is already set up. None of these values match .env.example or
// the slug of the design being converted.
const EXISTING_ENV = [
  'WORDPRESS_DB_NAME=client_site',
  'WORDPRESS_DB_PASSWORD=s3cret',
  'WP_ADMIN_EMAIL=owner@client.test',
  'WC_DEFAULT_THEME=first-design',
  'WP_PORT=8123',
  '',
].join('\n');

const fakeShell: ShellResolver = {
  resolveBash: async () => 'bash',
  resolveTool: async () => null,
};
const neverSpawns: ProcessRunner = {
  run: () => {
    throw new Error('The Canva conversion runs in-process; it must not spawn a command.');
  },
};

test('Convert design → Canva builds the theme and leaves the project .env alone', async (t) => {
  const project = await mkdtemp(join(tmpdir(), 'gui-canva-'));
  t.after(() => rm(project, { recursive: true, force: true }));
  for (const item of ['.env.example', '.claude/templates/theme', 'scripts/init', 'scripts/canva-fse']) {
    await cp(join(REPO_ROOT, item), join(project, item), { recursive: true });
  }
  await writeFile(join(project, '.env'), EXISTING_ENV);

  const run = await createPipelineRun({
    repoRoot: project,
    input: { kind: 'canva', slug: 'second-design', canvaExport: CANVA_EXPORT },
    runner: neverSpawns,
    commands: new CommandBuilder(fakeShell),
    command: getStep(getScreen(flavianManifest, 'pipeline'), 'canva').command,
    initModuleDir: initModuleDir(flavianManifest),
  });
  const log: string[] = [];
  run.run((event: ProcessEvent) => {
    if (event.type === 'stdout' || event.type === 'stderr') log.push(event.chunk);
  });
  const result = await run.result;

  assert.equal(result.ok, true, log.join(''));
  assert.equal(await readFile(join(project, '.env'), 'utf8'), EXISTING_ENV);
  const pattern = await readFile(
    join(project, 'themes/second-design/patterns/canva-content.php'),
    'utf8',
  );
  assert.match(pattern, /Welcome to Acme/);
  assert.deepEqual(
    log.map((line) => line.trim()),
    ['✓ theme', '✓ verify'],
  );
});
