import { test } from 'node:test';
import assert from 'node:assert/strict';
import { SCREEN_PANELS } from '../../src/renderer/screen-panels';
import { PRODUCTS } from '../../src/shared/product';

// The nav is built from the manifest and the content area from SCREEN_PANELS, so a screen
// without a panel would show a nav entry that opens nothing. Importing the map also loads
// every panel while Flavian is the active product, which fails if a panel looks up a screen
// Flavian does not have at module load instead of when it renders.

for (const manifest of Object.values(PRODUCTS)) {
  test(`${manifest.displayName}: every screen in the manifest has a panel`, () => {
    for (const screen of manifest.screens) {
      assert.ok(Object.hasOwn(SCREEN_PANELS, screen.id), `no panel for screen "${screen.id}"`);
      assert.equal(typeof SCREEN_PANELS[screen.id], 'function', `"${screen.id}" is not a component`);
    }
  });
}
