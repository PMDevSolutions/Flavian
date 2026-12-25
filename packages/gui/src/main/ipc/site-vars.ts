import type { SiteCommand } from '../../shared/types/site';

/** The placeholder each site command's one positional argument fills, for those that take one. */
const ARG_PLACEHOLDER: Readonly<Partial<Record<SiteCommand, string>>> = {
  use: 'siteId',
  apply: 'plan',
};

/**
 * Template variables for a site step. The bridge passes one positional `arg`; the steps
 * that take it name different placeholders ({siteId} for `use`, {plan} for `apply`).
 *
 * Kept apart from register-handlers.ts, which re-exports it, so a node test can import it
 * without loading `electron`.
 */
export function siteVars(command: SiteCommand, arg: string | undefined): Record<string, string> {
  const placeholder = ARG_PLACEHOLDER[command];
  return placeholder !== undefined && arg !== undefined ? { [placeholder]: arg } : {};
}
