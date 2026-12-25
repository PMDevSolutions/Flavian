import { getScreen, getStep, initModuleDir } from '../../shared/product';
import type { ProductManifest } from '../../shared/product/manifest';
import { stepVars } from '../../shared/product/step-inputs';
import type { PipelineInput, PipelineResult } from '../../shared/types/pipeline';
import type { ProcessEvent, ProcessRunner, RunHandle } from '../process/runner-types';
import type { CommandBuilder } from '../shell/command-builder';
import { buildCommandSpec } from '../product/command-spec';
import { createInitRun } from '../init/run-init';

export interface PipelineDeps {
  repoRoot: string;
  /** The product whose `pipeline` screen holds the step that `input.kind` names. */
  manifest: ProductManifest;
  input: PipelineInput;
  runner: ProcessRunner;
  commands: CommandBuilder;
}

export interface PipelineRun {
  run: (onEvent: (event: ProcessEvent) => void) => RunHandle;
  result: Promise<PipelineResult>;
}

/**
 * Prepare a conversion run from the manifest's pipeline step. A command step (a headless
 * `claude -p "<prompt>"`, a `node bin/… pipeline indesign …`) has its template filled with the
 * step's declared inputs and the slug. A `delegate` step (Flavian's Canva) runs the wizard's
 * Canva theme generator (createInitRun with `themeOnly`), so there is one Canva code path. Only
 * the theme is built: the project's `.env`, WooCommerce hook and git history belong to the wizard.
 *
 * The declared inputs and the slug are validated first; a bad one throws before any task is created.
 */
export async function createPipelineRun(deps: PipelineDeps): Promise<PipelineRun> {
  const { repoRoot, manifest } = deps;
  const { kind, slug, values } = deps.input;
  const screen = getScreen(manifest, 'pipeline');
  const step = getStep(screen, kind);

  const vars = stepVars(step, { ...values, slug });
  if (step.derivedVars?.includes('slug') && slug.trim() === '') {
    throw new Error(`${screen.extras?.slugField?.label ?? 'Slug'} is required.`);
  }

  if (step.command.exec === 'delegate') {
    const init = await createInitRun({
      repoRoot,
      moduleDir: initModuleDir(manifest),
      themeOnly: true,
      input: {
        name: slug,
        title: '',
        theme: 'canva',
        canvaExport: vars.canvaExport,
        woo: false,
        multisite: false,
        multisiteMode: 'subdirectory',
        port: 8080,
        email: '',
        git: false,
      },
    });
    return {
      run: init.run,
      result: init.result.then((r) => ({ ok: r.ok, kind, slug: r.projectName, error: r.error })),
    };
  }

  const spec = await buildCommandSpec(deps.commands, repoRoot, step.command, vars);

  let resolveResult!: (result: PipelineResult) => void;
  const result = new Promise<PipelineResult>((resolve) => {
    resolveResult = resolve;
  });

  const run = (onEvent: (event: ProcessEvent) => void): RunHandle => {
    const handle = deps.runner.run(spec, onEvent);
    void handle.done.then((res) => {
      resolveResult({
        ok: res.code === 0,
        kind,
        slug,
        error: res.code === 0 ? undefined : 'Conversion failed — see the log for details.',
      });
    });
    return handle;
  };

  return { run, result };
}
