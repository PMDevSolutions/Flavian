import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createPipelineRun } from '../../../src/core/pipelines/pipeline-run';
import { CommandBuilder } from '../../../src/core/shell/command-builder';
import { aureliusManifest } from '../../../src/shared/product/aurelius';
import { flavianManifest } from '../../../src/shared/product/flavian';
import { vespasianManifest } from '../../../src/shared/product/vespasian';
import type { ShellResolver } from '../../../src/core/shell/shell-resolver';
import type {
  ProcessEvent,
  ProcessResult,
  ProcessRunner,
  RunHandle,
  RunSpec,
} from '../../../src/core/process/runner-types';
import type { PipelineInput } from '../../../src/shared/types/pipeline';
import { fakeInitProject } from '../../helpers/fake-init-project';

const fakeShell: ShellResolver = {
  resolveBash: async () => 'bash',
  resolveTool: async () => null,
};
const commands = new CommandBuilder(fakeShell);

/** A ProcessRunner that records the spec it was handed, then exits with a code. */
class CaptureRunner implements ProcessRunner {
  lastSpec: RunSpec | null = null;
  constructor(private readonly code = 0) {}
  run(spec: RunSpec, onEvent: (e: ProcessEvent) => void): RunHandle {
    this.lastSpec = spec;
    let settle!: (r: ProcessResult) => void;
    const done = new Promise<ProcessResult>((resolve) => {
      settle = resolve;
    });
    queueMicrotask(() => {
      onEvent({ type: 'exit', code: this.code, signal: null });
      settle({ code: this.code, signal: null });
    });
    return { pid: 1, done, cancel: () => {} };
  }
}

test('figma pipeline renders a `claude -p` spec embedding the URL and slug', async () => {
  const runner = new CaptureRunner(0);
  const input: PipelineInput = {
    kind: 'figma',
    slug: 'my-theme',
    values: { figmaUrl: 'https://figma.com/x' },
  };
  const run = await createPipelineRun({
    repoRoot: '/repo',
    manifest: flavianManifest,
    input,
    runner,
    commands,
  });
  run.run(() => {});
  const result = await run.result;
  assert.equal(result.ok, true);
  assert.equal(runner.lastSpec?.command, 'claude');
  assert.equal(runner.lastSpec?.args[0], '-p');
  assert.match(String(runner.lastSpec?.args[1]), /https:\/\/figma\.com\/x/);
  assert.match(String(runner.lastSpec?.args[1]), /my-theme/);
});

test('indesign pipeline renders the `node bin/flavian.mjs` CLI spec', async () => {
  const runner = new CaptureRunner(0);
  const input: PipelineInput = { kind: 'indesign', slug: 'broch', values: { file: './a.idml' } };
  const run = await createPipelineRun({
    repoRoot: '/repo',
    manifest: flavianManifest,
    input,
    runner,
    commands,
  });
  run.run(() => {});
  await run.result;
  assert.ok(runner.lastSpec?.args[0].endsWith('flavian.mjs'));
  assert.deepEqual(runner.lastSpec?.args.slice(1), [
    'pipeline',
    'indesign',
    './a.idml',
    '--slug',
    'broch',
  ]);
});

// Each of these must be refused before a command is built: an empty value would drop an argument.
const refused: { why: string; input: PipelineInput; message: string }[] = [
  {
    why: 'figma without a URL',
    input: { kind: 'figma', slug: 's', values: {} },
    message: 'Figma file URL (Dev Mode) is required.',
  },
  {
    why: 'figma with a URL of another site',
    input: { kind: 'figma', slug: 's', values: { figmaUrl: 'https://example.com/design/x' } },
    message: 'Enter a valid figma.com URL.',
  },
  {
    why: 'indesign without a file',
    input: { kind: 'indesign', slug: 's', values: {} },
    message: 'InDesign file (.idml or .pdf) is required.',
  },
  {
    why: 'canva (delegate) with a blank export directory',
    input: { kind: 'canva', slug: 's', values: { canvaExport: '  ' } },
    message: 'Canva export directory is required.',
  },
  {
    why: 'indesign with a blank slug',
    input: { kind: 'indesign', slug: ' ', values: { file: './a.idml' } },
    message: 'Theme slug is required.',
  },
];
for (const { why, input, message } of refused) {
  test(`${why} is refused before anything runs`, async () => {
    const runner = new CaptureRunner(0);
    await assert.rejects(
      () => createPipelineRun({ repoRoot: '/repo', manifest: flavianManifest, input, runner, commands }),
      { message },
    );
    assert.equal(runner.lastSpec, null);
  });
}

test('canva (delegate) builds only the theme: it never runs the whole project setup', async (t) => {
  const project = await fakeInitProject();
  t.after(project.cleanup);

  const run = await createPipelineRun({
    repoRoot: project.root,
    manifest: flavianManifest,
    input: { kind: 'canva', slug: 'second-design', values: { canvaExport: ' ./export ' } },
    runner: new CaptureRunner(0),
    commands,
  });
  run.run(() => {});
  const result = await run.result;

  assert.deepEqual(result, { ok: true, kind: 'canva', slug: 'second-design', error: undefined });
  // apply() rebuilds .env from .env.example; a conversion must not reach it.
  assert.deepEqual(await project.calls(), [{ fn: 'applyTheme', options: null }]);
});

test('canva (delegate) refuses project scripts with no theme-only entry point', async (t) => {
  const project = await fakeInitProject({ themeOnly: false });
  t.after(project.cleanup);

  await assert.rejects(
    () =>
      createPipelineRun({
        repoRoot: project.root,
        manifest: flavianManifest,
        input: { kind: 'canva', slug: 'second-design', values: { canvaExport: './export' } },
        runner: new CaptureRunner(0),
        commands,
      }),
    /setup scripts are older than this app/,
  );
  assert.deepEqual(await project.calls(), []);
});

test("Vespasian's Canva prompt names the export folder and the slug", async () => {
  // Its Canva step is a `claude` step, not Flavian's delegate, so the folder travels in the prompt.
  const runner = new CaptureRunner(0);
  const run = await createPipelineRun({
    repoRoot: '/repo',
    manifest: vespasianManifest,
    input: { kind: 'canva', slug: 'acme', values: { canvaExport: ' ./canva-export ' } },
    runner,
    commands,
  });
  run.run(() => {});
  assert.deepEqual(await run.result, { ok: true, kind: 'canva', slug: 'acme', error: undefined });
  assert.equal(runner.lastSpec?.command, 'claude');
  const [flag, prompt] = runner.lastSpec?.args ?? [];
  assert.equal(flag, '-p');
  assert.match(prompt, /^Convert the Canva export at \.\/canva-export into a live Wix Studio site/);
  assert.match(prompt, /Use the slug "acme" \(plan artifacts under \.vespasian\/plans\/acme\)/);
});

test('Aurelius starts its Figma build with no slug and no init module', async () => {
  // Its wizard is a script, so looking up an init module directory for this run would throw.
  const runner = new CaptureRunner(0);
  const figmaUrl = 'https://www.figma.com/design/abc123/App?node-id=1-2';
  const run = await createPipelineRun({
    repoRoot: '/repo',
    manifest: aureliusManifest,
    input: { kind: 'figma', slug: '', values: { figmaUrl } },
    runner,
    commands,
  });
  run.run(() => {});
  assert.equal((await run.result).ok, true);
  assert.deepEqual(runner.lastSpec?.args, ['-p', `/build-from-figma ${figmaUrl}`]);
});
