import { test } from 'node:test';
import assert from 'node:assert/strict';
import { resolveRunnableStep } from '../../src/main/ipc/runnable-step';
import { buildCommandSpec } from '../../src/core/product/command-spec';
import { CommandBuilder } from '../../src/core/shell/command-builder';
import { PRODUCTS } from '../../src/shared/product';
import { stepVars } from '../../src/shared/product/step-inputs';
import { flavianManifest } from '../../src/shared/product/flavian';

// runStep runs any script-backed step of the active manifest. The `module` and `delegate`
// steps have their own flows (the wizard's apply(), Canva's theme generator), so asking runStep
// for one must fail with a message that says so. resolveRunnableStep is imported from its own
// module, not from register-handlers (which re-exports it), because loading that file loads
// `electron`.

test('a script-backed step resolves to its manifest entry', () => {
  const step = resolveRunnableStep(flavianManifest, 'qa', 'visual:diff');
  assert.equal(step.id, 'visual:diff');
  assert.equal(step.label, 'Visual diff');
  assert.equal(step.taskKind, 'qa:visual:diff');
  assert.deepEqual(step.command, { exec: 'bashCommand', command: 'pnpm run visual:diff' });
});

test('a module step is refused: the wizard runs through its own flow', () => {
  assert.throws(() => resolveRunnableStep(flavianManifest, 'wizard', 'apply'), {
    message: `Step "wizard/apply" is a 'module' command and runs through its own flow, not runStep.`,
  });
});

test('a delegate step is refused: Canva runs through its own flow', () => {
  assert.throws(() => resolveRunnableStep(flavianManifest, 'pipeline', 'canva'), {
    message: `Step "pipeline/canva" is a 'delegate' command and runs through its own flow, not runStep.`,
  });
});

test('an unknown screen or step is refused', () => {
  assert.throws(() => resolveRunnableStep(flavianManifest, 'site', 'list'), /has no "site" screen/);
  assert.throws(() => resolveRunnableStep(flavianManifest, 'qa', 'nope'), /has no "nope" step/);
});

test('a step with a declared input is refused without it, and gets it as an argument with it', async () => {
  const step = resolveRunnableStep(PRODUCTS.aurelius, 'qa', 'cross-browser');
  assert.throws(() => stepVars(step, {}), { message: 'App URL is required.' });
  assert.throws(() => stepVars(step, { url: 'localhost:3000' }), { message: 'Enter an http(s) URL.' });

  const commands = new CommandBuilder({
    resolveBash: async () => 'bash',
    resolveTool: async () => null,
  });
  const vars = stepVars(step, { url: ' http://localhost:5173 ' });
  const spec = await buildCommandSpec(commands, '/repo', step.command, vars);
  assert.deepEqual(spec.args.slice(1), ['compare', 'http://localhost:5173']);
});

test('in every manifest it accepts exactly the steps buildCommandSpec can build', async () => {
  const commands = new CommandBuilder({
    resolveBash: async () => 'bash',
    resolveTool: async () => null,
  });
  for (const manifest of Object.values(PRODUCTS)) {
    for (const screen of manifest.screens) {
      for (const { id, command } of screen.steps) {
        const buildable = await buildCommandSpec(commands, '/repo', command).then(
          () => true,
          () => false,
        );
        const resolve = () => resolveRunnableStep(manifest, screen.id, id);
        if (buildable) assert.doesNotThrow(resolve, `${manifest.id}: ${screen.id}/${id}`);
        else assert.throws(resolve, /runs through its own flow/, `${manifest.id}: ${screen.id}/${id}`);
      }
    }
  }
});
