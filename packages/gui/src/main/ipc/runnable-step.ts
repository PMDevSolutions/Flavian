import type { ProductManifest, ProductStep, ScreenId } from '../../shared/product/manifest';
import { getScreen, getStep } from '../../shared/product';

/**
 * Look up the step a `runStep` call names, refusing the two command kinds that are not a
 * process to spawn: `module` (the init wizard) and `delegate` (Canva, which reuses it).
 *
 * Kept apart from register-handlers.ts, which re-exports it, so a node test can import it
 * without loading `electron`.
 */
export function resolveRunnableStep(
  manifest: ProductManifest,
  screenId: ScreenId,
  stepId: string,
): ProductStep {
  const step = getStep(getScreen(manifest, screenId), stepId);
  const { exec } = step.command;
  if (exec === 'module' || exec === 'delegate') {
    throw new Error(
      `Step "${screenId}/${stepId}" is a '${exec}' command and runs through its own flow, not runStep.`,
    );
  }
  return step;
}
