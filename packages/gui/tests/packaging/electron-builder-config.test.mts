import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { PRODUCTS } from '../../src/shared/product';

// electron-builder.cjs and package.json together decide what electron-builder names the
// packaged binaries (gui-release.yml runs it on all three platforms). These tests pin the
// parts of that config the names depend on, so a Linux package build cannot silently
// regress again (issue #168), and the three fields that say which product a build is.

interface BuilderConfig {
  appId?: string;
  productName?: string;
  executableName?: string;
  linux?: { executableName?: string };
  appImage?: { executableArgs?: string[] };
}
interface BuildIdentity {
  productName: string;
  appId: string;
  executableName: string;
}

const require = createRequire(import.meta.url);
const { BUILD_IDENTITIES } = require('../../build-identity.cjs') as {
  BUILD_IDENTITIES: Record<string, BuildIdentity>;
};

/** The config electron-builder would read with GUI_PRODUCT set to `product` (or unset). */
function configFor(product?: string): BuilderConfig {
  const file = require.resolve('../../electron-builder.cjs');
  const before = process.env.GUI_PRODUCT;
  if (product === undefined) delete process.env.GUI_PRODUCT;
  else process.env.GUI_PRODUCT = product;
  try {
    delete require.cache[file];
    return require(file) as BuilderConfig;
  } finally {
    if (before === undefined) delete process.env.GUI_PRODUCT;
    else process.env.GUI_PRODUCT = before;
  }
}

const config = configFor();
const pkg = JSON.parse(readFileSync(new URL('../../package.json', import.meta.url), 'utf8')) as { name: string };

// The build identity: GUI_PRODUCT picks it, and exactly three fields vary with it.

test('with GUI_PRODUCT unset, or empty, the build is Flavian', () => {
  for (const built of [config, configFor('')]) {
    assert.equal(built.productName, 'Flavian');
    assert.equal(built.appId, 'net.pmds.flavian.gui');
    assert.equal(built.linux?.executableName, 'flavian');
  }
});

test('GUI_PRODUCT changes the product name, the app id and the Linux executable name, and nothing else', () => {
  const built = configFor('aurelius');
  assert.equal(built.productName, 'Aurelius');
  assert.equal(built.appId, 'net.pmds.aurelius.gui');
  assert.equal(built.linux?.executableName, 'aurelius');

  const rest = ({ productName: _p, appId: _a, linux, ...others }: BuilderConfig) => ({
    ...others,
    linux: { ...linux, executableName: undefined },
  });
  assert.deepEqual(rest(built), rest(config));
});

test('an unknown GUI_PRODUCT stops the build and names the ones that exist', () => {
  assert.throws(() => configFor('nero'), /GUI_PRODUCT="nero".*flavian, aurelius, vespasian/);
});

test('every registered product has a build identity named after its manifest', () => {
  assert.deepEqual(Object.keys(BUILD_IDENTITIES).sort(), Object.keys(PRODUCTS).sort());
  for (const [id, identity] of Object.entries(BUILD_IDENTITIES)) {
    assert.equal(identity.productName, PRODUCTS[id].displayName, id);
    assert.equal(configFor(id).productName, identity.productName, id);
  }
});

// The Linux packager names the binary after linux.executableName, then the top-level
// executableName, and otherwise after the package name with path separators stripped and
// lowercased (app-builder-lib/src/linuxPackager.ts): "@flavian/gui" becomes "@flaviangui".
function linuxExecutableName(): string {
  const explicit = config.linux?.executableName ?? config.executableName;
  return explicit ?? pkg.name.replace(/[/\\]/g, '').toLowerCase();
}

// Since electron-builder 26.8 the AppImage builder embeds the executable name in its bash
// launcher and in file paths, so it refuses any other character
// (app-builder-lib/src/targets/appimage/appImageUtil.ts, validateCriticalPathString).
const APPIMAGE_SAFE_NAME = /^[\p{L}\p{N}._\- ]+$/u;

test('the Linux executable name passes the AppImage builder name check, for every product', () => {
  for (const name of [linuxExecutableName(), ...Object.values(BUILD_IDENTITIES).map((i) => i.executableName)]) {
    assert.match(
      name,
      APPIMAGE_SAFE_NAME,
      `electron-builder would refuse to build the AppImage for executable name "${name}"`,
    );
  }
});

test('macOS and Windows keep productName, so the bundle stays Flavian.app and Flavian.exe', () => {
  // A top-level executableName also renames the macOS bundle and the Windows exe
  // (app-builder-lib/src/appInfo.ts, productFilename); the Linux name belongs under linux:.
  assert.equal(config.productName, 'Flavian');
  assert.equal(config.executableName, undefined);
});

// Electron 42 segfaults on Wayland desktops (Ubuntu 26.04) unless Ozone is pinned to X11, and
// the pin only works as a real command-line argument (issue #190). For the packaged Linux app
// that argument has to come from the launcher electron-builder generates: appImage.executableArgs
// lands in the .desktop Exec line and in the AppImage's AppRun.
const appImageArgs = config.appImage?.executableArgs ?? [];

test('the packaged Linux app launches with Ozone pinned to X11', () => {
  assert.ok(
    appImageArgs.includes('--ozone-platform=x11'),
    `appImage.executableArgs is ${JSON.stringify(appImageArgs)}; expected it to carry --ozone-platform=x11`,
  );
});

// electron-builder adds --no-sandbox to the AppImage launcher on its own (an AppImage cannot ship a
// SUID chrome-sandbox) but drops that default as soon as executableArgs is set
// (app-builder-lib/src/targets/AppImageTarget.ts), so the pin must carry it explicitly.
test('pinning Ozone keeps the AppImage launcher\'s --no-sandbox default', () => {
  assert.ok(appImageArgs.includes('--no-sandbox'), `appImage.executableArgs is ${JSON.stringify(appImageArgs)}`);
});
