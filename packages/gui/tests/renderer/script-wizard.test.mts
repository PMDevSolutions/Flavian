import { test } from 'node:test';
import assert from 'node:assert/strict';
import { isValidProjectName, scriptWizardVars } from '../../src/renderer/components/script-wizard';
import { fillTemplate } from '../../src/core/product/command-spec';
import { resolveRunnableStep } from '../../src/main/ipc/runnable-step';
import { PRODUCTS, soleStep } from '../../src/shared/product';
import { stepVars } from '../../src/shared/product/step-inputs';

// The script-backed setup wizard (Aurelius) turns its form into arguments for a shell script.
// The name is the script's first argument, so a bad one is refused before anything runs.

test('a project name is lowercase letters, digits and hyphens', () => {
  for (const name of ['my-app', 'app2', '2048', 'a']) {
    assert.equal(isValidProjectName(name), true, name);
  }
  for (const name of ['My-App', 'my app', 'my_app', '../app', 'app/one', 'app;ls', 'app\nls']) {
    assert.equal(isValidProjectName(name), false, JSON.stringify(name));
  }
});

test('an empty or blank project name is refused', () => {
  assert.equal(isValidProjectName(''), false);
  assert.equal(isValidProjectName('   '), false);
});

test('a name the script would read as an option is refused', () => {
  // setup-project.sh answers -h and --help with its usage text and exit code 0, which the
  // wizard would report as a created project.
  for (const name of ['-h', '--help', '--dry-run', '-']) {
    assert.equal(isValidProjectName(name), false, name);
  }
});

test('spaces around the name are ignored, in the check and in what is run', () => {
  assert.equal(isValidProjectName('  my-app '), true);
  assert.equal(scriptWizardVars({ name: '  my-app ', renderer: 'vite', dryRun: false }).name, 'my-app');
});

test('the vars are exactly name, renderer and dryRun', () => {
  assert.deepEqual(scriptWizardVars({ name: 'my-app', renderer: 'astro', dryRun: false }), {
    name: 'my-app',
    renderer: 'astro',
    dryRun: '',
  });
  assert.deepEqual(scriptWizardVars({ name: 'my-app', renderer: 'astro', dryRun: true }), {
    name: 'my-app',
    renderer: 'astro',
    dryRun: '--dry-run',
  });
});

test("the vars fill Aurelius's setup script arguments, with --dry-run only when it is asked for", () => {
  const { id } = soleStep(PRODUCTS.aurelius, 'wizard');
  const step = resolveRunnableStep(PRODUCTS.aurelius, 'wizard', id);
  const { command } = step;
  assert.ok(command.exec === 'bashScript');
  // stepVars is what the main process passes on: only what the step declares.
  const argv = (dryRun: boolean) =>
    fillTemplate(
      command.argsTemplate,
      stepVars(step, scriptWizardVars({ name: 'my-app', renderer: 'nextjs', dryRun })),
    );
  assert.deepEqual(argv(false), ['my-app', '--renderer', 'nextjs']);
  assert.deepEqual(argv(true), ['my-app', '--renderer', 'nextjs', '--dry-run']);
});
