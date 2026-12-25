import type { JSX } from 'react';
import { DockerPanel } from './components/DockerPanel';
import { PipelinePanel } from './components/PipelinePanel';
import { PrereqPanel } from './components/PrereqPanel';
import { QaPanel } from './components/QaPanel';
import { SitePanel } from './components/SitePanel';
import { WizardPanel } from './components/WizardPanel';

/**
 * Screen id → panel: the only per-product binding the shell keeps (each panel is its own
 * bespoke UI). It covers the screens of every registered manifest, not just the active one,
 * so a panel must not look up its own screen at module load; the active product may not
 * have it. tests/renderer/screen-panels.test.mts holds the map to the registry.
 */
export const SCREEN_PANELS: Readonly<Record<string, () => JSX.Element>> = {
  prereq: PrereqPanel,
  wizard: WizardPanel,
  docker: DockerPanel,
  site: SitePanel,
  pipeline: PipelinePanel,
  qa: QaPanel,
};
