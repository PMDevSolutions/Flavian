import { getScreen } from '../../shared/product';
import type { ProductManifest, ProductStep } from '../../shared/product/manifest';

/**
 * The Prerequisites screen's steps after the first. The first is the check the screen runs
 * itself; the panel renders each of these as a button. Pure, so it is unit-tested.
 */
export function extraPrereqSteps(manifest: ProductManifest): readonly ProductStep[] {
  return getScreen(manifest, 'prereq').steps.slice(1);
}
