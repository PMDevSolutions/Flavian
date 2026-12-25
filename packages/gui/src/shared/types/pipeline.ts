/** The conversion kinds the manifests name their pipeline steps after. */
export type PipelineKind = 'figma' | 'canva' | 'indesign';

export interface PipelineInput {
  /** Id of the step to run, on the manifest's `pipeline` screen. */
  kind: string;
  /** Slug of the theme or site; empty for a step that does not use one (see derivedVars). */
  slug: string;
  /** What the user filled in, keyed by StepInput.name. */
  values: Record<string, string>;
}

export interface PipelineResult {
  ok: boolean;
  /** Id of the step that ran. */
  kind: string;
  slug: string;
  error?: string;
}
