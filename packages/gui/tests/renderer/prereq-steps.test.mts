import { test } from 'node:test';
import assert from 'node:assert/strict';
import { extraPrereqSteps } from '../../src/renderer/components/prereq-steps';
import { resolveRunnableStep } from '../../src/main/ipc/runnable-step';
import { PRODUCTS } from '../../src/shared/product';

// The Prerequisites screen runs its first step as the check; every later step is a button
// (Aurelius installs the Playwright browsers that way).

test('Flavian has no extra prerequisite step', () => {
  assert.deepEqual(extraPrereqSteps(PRODUCTS.flavian), []);
});

test('Aurelius offers the Playwright install as its one extra step', () => {
  assert.deepEqual(
    extraPrereqSteps(PRODUCTS.aurelius).map((step) => step.id),
    ['playwright'],
  );
});

test('every extra step of every product can be run through runStep', () => {
  for (const manifest of Object.values(PRODUCTS)) {
    for (const step of extraPrereqSteps(manifest)) {
      assert.doesNotThrow(
        () => resolveRunnableStep(manifest, 'prereq', step.id),
        `${manifest.id}: ${step.id}`,
      );
    }
  }
});
