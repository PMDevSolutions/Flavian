import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createInitRun } from '../../../src/core/init/run-init';
import type { InitInput } from '../../../src/shared/types/init';
import type { ProcessEvent } from '../../../src/core/process/runner-types';
import { fakeInitProject } from '../../helpers/fake-init-project';

const input: InitInput = {
  name: 'second-design',
  title: '',
  theme: 'canva',
  canvaExport: './export',
  woo: false,
  multisite: false,
  multisiteMode: 'subdirectory',
  port: 8080,
  email: '',
  git: false,
};

test('the setup wizard runs apply() and asks it to write .env', async (t) => {
  const project = await fakeInitProject();
  t.after(project.cleanup);

  const init = await createInitRun({ repoRoot: project.root, moduleDir: 'scripts/init', input });
  const events: ProcessEvent[] = [];
  init.run((event) => events.push(event));
  const result = await init.result;

  assert.equal(result.ok, true);
  assert.equal(result.projectName, 'second-design');
  assert.deepEqual(await project.calls(), [{ fn: 'apply', options: { overwriteEnv: true } }]);
  assert.ok(events.some((e) => e.type === 'stdout' && e.chunk.includes('✓ .env')));
});

test('a theme-only run calls applyTheme() and never the whole setup', async (t) => {
  const project = await fakeInitProject();
  t.after(project.cleanup);

  const init = await createInitRun({
    repoRoot: project.root,
    moduleDir: 'scripts/init',
    input,
    themeOnly: true,
  });
  const events: ProcessEvent[] = [];
  init.run((event) => events.push(event));
  const result = await init.result;

  assert.equal(result.ok, true);
  assert.deepEqual(await project.calls(), [{ fn: 'applyTheme', options: null }]);
  assert.ok(events.some((e) => e.type === 'stdout' && e.chunk.includes('✓ theme')));
});

test('a theme-only run refuses project scripts that can only run the whole setup', async (t) => {
  const project = await fakeInitProject({ themeOnly: false });
  t.after(project.cleanup);

  await assert.rejects(
    () =>
      createInitRun({
        repoRoot: project.root,
        moduleDir: 'scripts/init',
        input,
        themeOnly: true,
      }),
    /setup scripts are older than this app/,
  );
  // Refused before any task exists: nothing in the project ran.
  assert.deepEqual(await project.calls(), []);
});
