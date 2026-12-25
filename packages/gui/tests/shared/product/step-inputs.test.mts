import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  firstInputError,
  initialValues,
  inputError,
  stepVars,
  templatePlaceholders,
} from '../../../src/shared/product/step-inputs';
import type { ProductStep, StepInput } from '../../../src/shared/product/manifest';

// The rules behind a step's declared inputs. The form uses them to decide whether a run may start
// and the main process uses the same ones to refuse a bad run, so the two cannot disagree.

const url: StepInput = {
  name: 'url',
  label: 'App URL',
  kind: 'url',
  required: true,
  pattern: { source: '^https?://\\S+$', message: 'Enter an http(s) URL.' },
  defaultValue: 'http://localhost:3000',
};
const note: StepInput = {
  name: 'note',
  label: 'Note',
  kind: 'text',
  pattern: { source: '^[a-z]+$', message: 'Letters only.' },
};
const folder: StepInput = { name: 'folder', label: 'Folder', kind: 'directory', required: true };

const step: ProductStep = {
  id: 'demo',
  label: 'Demo',
  taskKind: 'demo',
  command: { exec: 'bashScript', script: 'demo.sh', argsTemplate: ['{url}', '--as', '{slug}', '{dryRun}'] },
  inputs: [url, note],
  derivedVars: ['slug', 'dryRun'],
};

test('a template lists each placeholder once, alone or inside a longer argument', () => {
  assert.deepEqual(
    templatePlaceholders({
      exec: 'claude',
      argsTemplate: ['-p', 'Convert {figmaUrl} to themes/{slug} as "{slug}"', '{file}'],
    }),
    ['figmaUrl', 'slug', 'file'],
  );
});

test('a command without a template has no placeholders', () => {
  assert.deepEqual(templatePlaceholders({ exec: 'bashScript', script: 'x.sh' }), []);
  assert.deepEqual(templatePlaceholders({ exec: 'bashCommand', command: 'echo {slug}' }), []);
  assert.deepEqual(templatePlaceholders({ exec: 'delegate', toScreen: 'wizard' }), []);
});

test('a form starts from the declared defaults, and blank where there is none', () => {
  assert.deepEqual(initialValues([url, folder]), { url: 'http://localhost:3000', folder: '' });
  assert.deepEqual(initialValues(undefined), {});
});

test('a required input is refused when it is missing, empty or blank', () => {
  for (const value of [undefined, '', '   ']) {
    assert.equal(inputError(folder, value), 'Folder is required.', JSON.stringify(value));
  }
  assert.equal(inputError(folder, './export'), null);
});

test('a pattern is checked on the trimmed value, ignoring case, with its own message', () => {
  assert.equal(inputError(url, 'localhost:3000'), 'Enter an http(s) URL.');
  assert.equal(inputError(url, '  HTTP://localhost:3000 '), null);
});

test('an optional input may stay empty, but what is typed must still match', () => {
  assert.equal(inputError(note, ''), null);
  assert.equal(inputError(note, '123'), 'Letters only.');
});

test('the first problem in a form is reported, and none when every input is good', () => {
  assert.equal(firstInputError([url, folder], { url: 'nope', folder: '' }), 'Enter an http(s) URL.');
  assert.equal(firstInputError([url, folder], { url: 'http://a' }), 'Folder is required.');
  assert.equal(firstInputError([url, folder], { url: 'http://a', folder: 'x' }), null);
  assert.equal(firstInputError(undefined, {}), null);
});

test("a step's vars are its trimmed inputs and its derived vars, and nothing else", () => {
  assert.deepEqual(
    stepVars(step, { url: ' http://a ', slug: 'my-site', dryRun: '', stray: 'x' }),
    { url: 'http://a', note: '', slug: 'my-site', dryRun: '' },
  );
});

test('bad inputs stop the vars from being built', () => {
  assert.throws(() => stepVars(step, { slug: 'my-site' }), { message: 'App URL is required.' });
  assert.throws(() => stepVars(step, { url: 'nope' }), { message: 'Enter an http(s) URL.' });
});

test('a step that declares nothing gets no vars', () => {
  const { inputs: _inputs, derivedVars: _derived, ...bare } = step;
  assert.deepEqual(stepVars(bare, { url: 'http://a' }), {});
});
