import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  ACTIVE_PRODUCT_ID,
  PRODUCTS,
  getScreen,
  getStep,
  hasStep,
  initModuleDir,
  soleStep,
  supportsInitForm,
} from '../../../src/shared/product';
import { aureliusManifest } from '../../../src/shared/product/aurelius';
import { flavianManifest } from '../../../src/shared/product/flavian';
import { vespasianManifest } from '../../../src/shared/product/vespasian';
import { inputError, templatePlaceholders } from '../../../src/shared/product/step-inputs';
import { streamResultParser } from '../../../src/core/product/parsers';
import { isArtifactPath } from '../../../src/core/fs/read-artifact';

// Stage 4 of docs/GUI-PLATFORM.md (issue #187): the Flavian, Aurelius and Vespasian manifests
// type-check against one contract and live in one registry. These tests pin the registry and
// the invariants every registered manifest must keep for the engine to render it.

test('the registry holds the Flavian, Aurelius and Vespasian manifests under their own ids', () => {
  assert.deepEqual(Object.keys(PRODUCTS).sort(), ['aurelius', 'flavian', 'vespasian']);
  for (const [id, manifest] of Object.entries(PRODUCTS)) {
    assert.equal(manifest.id, id, `registry key "${id}" holds manifest "${manifest.id}"`);
  }
  assert.equal(PRODUCTS.flavian, flavianManifest);
  assert.equal(PRODUCTS.aurelius, aureliusManifest);
  assert.equal(PRODUCTS.vespasian, vespasianManifest);
});

test('this build still ships Flavian', () => {
  assert.equal(ACTIVE_PRODUCT_ID, 'flavian');
});

test('Aurelius exposes four screens: no local server stack, and Figma builds the app', () => {
  assert.deepEqual(
    aureliusManifest.screens.map((s) => s.id),
    ['prereq', 'wizard', 'pipeline', 'qa'],
  );
  assert.deepEqual(
    aureliusManifest.screens.map((s) => s.navLabel),
    ['Prerequisites', 'Setup wizard', 'Build from Figma', 'Visual QA'],
  );
  assert.deepEqual(
    getScreen(aureliusManifest, 'prereq').steps.map((s) => s.id),
    ['check', 'playwright'],
  );
  assert.equal(getScreen(aureliusManifest, 'wizard').extras?.frameworks?.length, 5);
});

test('Vespasian exposes five screens with the Wix site screen where Flavian has WordPress', () => {
  assert.deepEqual(
    vespasianManifest.screens.map((s) => s.id),
    ['prereq', 'wizard', 'site', 'pipeline', 'qa'],
  );
  const site = getScreen(vespasianManifest, 'site');
  assert.equal(site.navLabel, 'Wix site');
  assert.deepEqual(
    site.steps.map((s) => s.id),
    ['list', 'use', 'apply', 'publish'],
  );
});

test('the wizard is an in-process module for Flavian and Vespasian and a script for Aurelius', () => {
  assert.equal(initModuleDir(flavianManifest), 'scripts/init');
  assert.equal(initModuleDir(vespasianManifest), 'scripts/init');
  assert.equal(soleStep(aureliusManifest, 'wizard').command.exec, 'bashScript');
  assert.throws(() => initModuleDir(aureliusManifest), /not a 'module' command/);
});

test('only Flavian is set up through the in-app init form', () => {
  // The form collects Flavian's answers. Vespasian's setup rebuilds .env from the answers it is
  // given, so running it with Flavian's would blank the project's Wix credentials.
  assert.equal(supportsInitForm(flavianManifest), true);
  assert.equal(supportsInitForm(vespasianManifest), false);
  // Aurelius's wizard is a script, not an init module.
  assert.equal(supportsInitForm(aureliusManifest), false);
});

test('only Flavian can activate a theme after a conversion', () => {
  assert.equal(hasStep(flavianManifest, 'docker', 'activate-theme'), true);
  assert.equal(hasStep(flavianManifest, 'docker', 'nope'), false);
  assert.equal(hasStep(aureliusManifest, 'docker', 'activate-theme'), false);
  assert.equal(hasStep(vespasianManifest, 'docker', 'activate-theme'), false);
});

test("Flavian's Canva conversion asks for its export folder though it has no template", () => {
  const canva = getStep(getScreen(flavianManifest, 'pipeline'), 'canva');
  assert.equal(canva.command.exec, 'delegate');
  assert.deepEqual(canva.derivedVars, ['slug']);
  assert.deepEqual(
    canva.inputs?.map(({ name, kind, required }) => ({ name, kind, required })),
    [{ name: 'canvaExport', kind: 'directory', required: true }],
  );
});

test('every Aurelius QA script asks for the same app URL, with a default', () => {
  const [first, ...rest] = getScreen(aureliusManifest, 'qa').steps.map((s) => s.inputs);
  assert.deepEqual(
    first?.map(({ name, label, kind, required, defaultValue }) => ({ name, label, kind, required, defaultValue })),
    [{ name: 'url', label: 'App URL', kind: 'url', required: true, defaultValue: 'http://localhost:3000' }],
  );
  for (const inputs of rest) assert.deepEqual(inputs, first);
});

for (const manifest of Object.values(PRODUCTS)) {
  const name = manifest.displayName;

  test(`${name}: the wizard has one of the two shapes the panel renders`, () => {
    const { command } = soleStep(manifest, 'wizard');
    const extras = getScreen(manifest, 'wizard').extras;
    if (command.exec === 'module') {
      const starters = extras?.themeStarters;
      assert.ok(starters === undefined || starters.length > 0, 'themeStarters is present but empty');
    } else {
      assert.equal(command.exec, 'bashScript');
      assert.ok((extras?.frameworks ?? []).length > 0, 'a script-backed wizard needs frameworks');
    }
  });

  test(`${name}: screen ids and step ids are unique and every screen has steps`, () => {
    const screenIds = manifest.screens.map((s) => s.id);
    assert.equal(new Set(screenIds).size, screenIds.length, `duplicate screen id in ${screenIds}`);
    for (const screen of manifest.screens) {
      assert.ok(screen.steps.length > 0, `${screen.id} has no steps`);
      const stepIds = screen.steps.map((s) => s.id);
      assert.equal(new Set(stepIds).size, stepIds.length, `duplicate step id in ${screen.id}`);
    }
  });

  test(`${name}: every screen and step carries its labels and a task kind`, () => {
    for (const screen of manifest.screens) {
      assert.ok(screen.navLabel.length > 0 && screen.title.length > 0, `${screen.id} is unlabelled`);
      for (const step of screen.steps) {
        assert.ok(step.label.length > 0, `${screen.id}/${step.id} has no label`);
        assert.ok(String(step.taskKind).length > 0, `${screen.id}/${step.id} has no task kind`);
      }
    }
  });

  test(`${name}: the prerequisites screen follows the shared convention`, () => {
    const check = soleStep(manifest, 'prereq');
    assert.equal(check.taskKind, 'prereq-check');
    assert.equal(check.parser, 'prereq');
    assert.deepEqual(check.successExitCodes, [0, 1]);
  });

  test(`${name}: every parser a step names is registered in the engine`, () => {
    for (const screen of manifest.screens) {
      for (const step of screen.steps) {
        if (step.parser) {
          assert.doesNotThrow(() => streamResultParser(step.parser), `${screen.id}/${step.id}`);
        }
      }
    }
  });

  test(`${name}: delegate steps point at a screen of the same product`, () => {
    const screenIds = new Set(manifest.screens.map((s) => s.id));
    for (const screen of manifest.screens) {
      for (const step of screen.steps) {
        if (step.command.exec === 'delegate') {
          assert.ok(screenIds.has(step.command.toScreen), `${screen.id}/${step.id} delegates to a missing screen`);
        }
      }
    }
  });

  test(`${name}: every placeholder a step uses is an input or a derived variable`, () => {
    const undeclared: string[] = [];
    for (const screen of manifest.screens) {
      for (const step of screen.steps) {
        const declared = [...(step.inputs ?? []).map((i) => i.name), ...(step.derivedVars ?? [])];
        for (const placeholder of templatePlaceholders(step.command)) {
          if (!declared.includes(placeholder)) undeclared.push(`${screen.id}/${step.id} {${placeholder}}`);
        }
      }
    }
    assert.deepEqual(undeclared, []);
  });

  test(`${name}: every declared input and derived variable is unique and used`, () => {
    for (const screen of manifest.screens) {
      for (const step of screen.steps) {
        const declared = [...(step.inputs ?? []).map((i) => i.name), ...(step.derivedVars ?? [])];
        assert.equal(new Set(declared).size, declared.length, `${screen.id}/${step.id}: ${declared}`);
        // A delegate step has no template; its engine flow reads the values by name.
        if (step.command.exec === 'delegate') continue;
        const used = templatePlaceholders(step.command);
        for (const key of declared) {
          assert.ok(used.includes(key), `${screen.id}/${step.id} declares {${key}} but never uses it`);
        }
      }
    }
  });

  test(`${name}: the pipeline screen names its slug field when a step uses the slug`, () => {
    const { steps, extras } = getScreen(manifest, 'pipeline');
    const usesSlug = steps.some((s) => s.derivedVars?.includes('slug'));
    assert.equal(extras?.slugField !== undefined, usesSlug);
  });

  test(`${name}: every input's pattern compiles and accepts the input's own default`, () => {
    for (const screen of manifest.screens) {
      for (const input of screen.steps.flatMap((s) => s.inputs ?? [])) {
        const { pattern, defaultValue } = input;
        if (pattern) assert.doesNotThrow(() => new RegExp(pattern.source), `${screen.id} {${input.name}}`);
        if (defaultValue) assert.equal(inputError(input, defaultValue), null, `${screen.id} {${input.name}}`);
      }
    }
  });

  test(`${name}: every declared QA report and gallery is somewhere the app may read`, () => {
    const { qaReports = [], qaGalleries = [] } = getScreen(manifest, 'qa').extras ?? {};
    for (const { title, relPath } of qaReports) {
      assert.ok(isArtifactPath(relPath) && /\.(md|txt)$/.test(relPath), `${title}: ${relPath}`);
    }
    for (const { title, relDir } of qaGalleries) {
      assert.ok(isArtifactPath(relDir) && !relDir.endsWith('/'), `${title}: ${relDir}`);
    }
    const titles = [...qaReports, ...qaGalleries].map((a) => a.title);
    assert.equal(new Set(titles).size, titles.length, 'titles are the list keys, so they are unique');
  });

  test(`${name}: success exit codes always include 0`, () => {
    for (const screen of manifest.screens) {
      for (const step of screen.steps) {
        if (step.successExitCodes) assert.ok(step.successExitCodes.includes(0), `${screen.id}/${step.id}`);
      }
    }
  });

  test(`${name}: the manifest is plain, serializable data`, () => {
    assert.deepEqual(JSON.parse(JSON.stringify(manifest)), manifest);
  });
}
