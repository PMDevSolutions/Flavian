// Packaged-build smoke test: launch the built Electron app and assert it boots to
// the shell and reaches a usable view (the Prerequisites/setup view or the project
// gate). Requires `electron-vite build` to have produced out/ first.
//
// Run: pnpm --filter @flavian/gui build && pnpm --filter @flavian/gui smoke
// In headless CI (Linux), wrap with `xvfb-run`. The script runs under tsx (see the `smoke`
// script) so it can read what to expect from the active product manifest.
import { _electron as electron } from 'playwright';
import { strict as assert } from 'node:assert';
import { fileURLToPath } from 'node:url';
import { electronLaunchArgs, electronLaunchEnv } from '../../scripts/launch-flags.mjs';
import { activeManifest, getScreen } from '../../src/shared/product/index.ts';

const { displayName } = activeManifest;
const firstScreen = getScreen(activeManifest, activeManifest.screens[0].id).navLabel;

const mainPath = fileURLToPath(new URL('../../out/main/index.js', import.meta.url));

// Linux gets --ozone-platform=x11 and the environment loses ELECTRON_RUN_AS_NODE, the same
// way the dev runner starts the app (scripts/launch-flags.mjs, issue #190).
const app = await electron.launch({
  args: [...electronLaunchArgs(process.platform), mainPath],
  env: electronLaunchEnv(process.env),
});
try {
  const win = await app.firstWindow();
  await win.waitForLoadState('domcontentloaded');

  // The shell always renders the product's name as its brand; content is either the first
  // screen (when a project is found) or the "Open a <product> project" gate.
  await win.waitForSelector('.brand', { timeout: 30_000 });
  const brand = ((await win.textContent('.brand')) ?? '').trim();
  assert.equal(brand, displayName, 'app shell (brand) did not render the active product');
  assert.equal(await win.title(), displayName, 'the window is not titled after the active product');

  const body = (await win.textContent('body')) ?? '';
  assert.ok(
    body.includes(firstScreen) || body.includes(`Open a ${displayName} project`),
    `expected the setup view (${firstScreen}) or the project gate`,
  );

  console.log('smoke: GUI launched and reached the setup view');
} finally {
  await app.close();
}
