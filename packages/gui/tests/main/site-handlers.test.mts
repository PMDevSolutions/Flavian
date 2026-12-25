import { test } from 'node:test';
import assert from 'node:assert/strict';
import { siteVars } from '../../src/main/ipc/site-vars';
import { fillTemplate } from '../../src/core/product/command-spec';
import { getScreen } from '../../src/shared/product';
import { vespasianManifest } from '../../src/shared/product/vespasian';
import type { SiteCommand } from '../../src/shared/types/site';

// The renderer sends a site step one positional argument, but the steps name different
// placeholders for it: `use` takes {siteId}, `apply` takes {plan}. Filling only one would run
// the other with a blank argument. siteVars is imported from its own module, not from
// register-handlers (which re-exports it), because loading that file loads `electron`, and the
// electron package downloads its binary on first require when a checkout does not have it.

test('use fills {siteId} with the argument', () => {
  assert.deepEqual(siteVars('use', 'abc'), { siteId: 'abc' });
});

test('apply fills {plan} with the argument', () => {
  assert.deepEqual(siteVars('apply', 'landing'), { plan: 'landing' });
});

test('a command without an argument has no variables', () => {
  assert.deepEqual(siteVars('list', undefined), {});
  assert.deepEqual(siteVars('publish', undefined), {});
  assert.deepEqual(siteVars('use', undefined), {});
});

test('every Vespasian site step renders its arguments with no placeholder left blank', () => {
  const rendered = getScreen(vespasianManifest, 'site').steps.map((step) => {
    assert.equal(step.command.exec, 'nodeBin');
    const template = step.command.exec === 'nodeBin' ? step.command.argsTemplate : [];
    return fillTemplate(template, siteVars(step.id as SiteCommand, 'ARG'));
  });
  assert.deepEqual(rendered, [
    ['site', 'list'],
    ['site', 'use', 'ARG'],
    ['apply', 'ARG'],
    ['publish'],
  ]);
});
