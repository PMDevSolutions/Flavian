/**
 * The rules behind a step's declared inputs (ProductStep.inputs). Pure and node-free: the form
 * reads them to decide whether a run may start, and the main process applies the same ones
 * before it starts anything, because an empty value would drop an argument (see fillTemplate).
 */
import type { CommandDescriptor, ProductStep, StepInput } from './manifest';

/** What a form holds, keyed by StepInput.name. */
export type StepValues = Readonly<Record<string, string>>;

/** The `{name}` placeholders a command's template refers to, each once, in order. */
export function templatePlaceholders(command: CommandDescriptor): string[] {
  const template = ('argsTemplate' in command && command.argsTemplate) || [];
  const names = template.flatMap((part) => [...part.matchAll(/\{(\w+)\}/g)].map((m) => m[1]));
  return [...new Set(names)];
}

/** The values a form starts with. */
export function initialValues(inputs: readonly StepInput[] = []): Record<string, string> {
  return Object.fromEntries(inputs.map((input) => [input.name, input.defaultValue ?? '']));
}

/** Why this value cannot be used, or null when it can. */
export function inputError(input: StepInput, value = ''): string | null {
  const trimmed = value.trim();
  if (trimmed === '') return input.required ? `${input.label} is required.` : null;
  const { pattern } = input;
  return pattern && !new RegExp(pattern.source, 'i').test(trimmed) ? pattern.message : null;
}

/** The first problem among the inputs, or null when the step can run. */
export function firstInputError(
  inputs: readonly StepInput[] = [],
  values: StepValues,
): string | null {
  for (const input of inputs) {
    const error = inputError(input, values[input.name]);
    if (error) return error;
  }
  return null;
}

/**
 * The template variables for a run: the step's inputs, trimmed, plus its derived variables.
 * Throws on a bad input. Names the step does not declare are left out.
 */
export function stepVars(step: ProductStep, values: StepValues): Record<string, string> {
  const error = firstInputError(step.inputs, values);
  if (error) throw new Error(error);
  return Object.fromEntries([
    ...(step.derivedVars ?? []).map((name) => [name, values[name] ?? '']),
    ...(step.inputs ?? []).map((input) => [input.name, (values[input.name] ?? '').trim()]),
  ]);
}
