/** What the script-backed setup wizard collects. */
export interface ScriptWizardInput {
  /** Name of the project, and of the folder the script creates. */
  name: string;
  /** Id of one of the manifest's `extras.frameworks`. */
  renderer: string;
  /** Print the plan without creating anything. */
  dryRun: boolean;
}

// The name is the script's first argument, so it must not start with a hyphen: the script would
// read `-h` as an option, print its usage and exit 0, which looks like a finished setup.
const PROJECT_NAME = /^[a-z0-9][a-z0-9-]*$/;

/** Whether the script can be run with this name. Spaces around it are ignored. */
export function isValidProjectName(name: string): boolean {
  return PROJECT_NAME.test(name.trim());
}

/** The step's template variables. An empty `dryRun` drops the `{dryRun}` argument. */
export function scriptWizardVars(input: ScriptWizardInput): {
  name: string;
  renderer: string;
  dryRun: '--dry-run' | '';
} {
  return {
    name: input.name.trim(),
    renderer: input.renderer,
    dryRun: input.dryRun ? '--dry-run' : '',
  };
}
