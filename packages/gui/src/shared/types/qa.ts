/** Visual-QA artifacts the GUI discovers and renders. */

export type QaScript = 'visual:diff' | 'lighthouse:run';

export interface VisualResult {
  file: string;
  status: 'PASS' | 'FAIL' | 'SKIP' | 'MISSING';
  mismatchPct?: number;
  pass?: boolean;
  /** Repo-relative image paths (reconstructed from the visual-diff naming convention). */
  actualRel: string;
  baselineRel: string;
  diffRel: string;
}

export interface VisualReport {
  totalFiles: number;
  passed: number;
  failed: number;
  skipped: number;
  overallPass: boolean;
  results: VisualResult[];
}

export interface LighthouseFailure {
  url: string;
  auditId: string;
  expected: string;
  actual: string;
}

export interface LighthouseSummary {
  total: number;
  passed: number;
  failed: number;
  failures: LighthouseFailure[];
}

/** A design screenshot paired with its rendered result (visual-qa-agent output). */
export interface DesignComparison {
  name: string;
  designRel: string;
  resultRel?: string;
}

/** A text report a product's QA scripts write (repo-relative path). */
export interface QaReport {
  title: string;
  relPath: string;
}

/** A directory of PNGs a product's QA scripts write, with the images found in it (repo-relative, sorted). */
export interface QaGallery {
  title: string;
  relDir: string;
  images: string[];
}

export interface QaArtifacts {
  /** Parsed tests/visual/report.json (pixel-diff results), or null if absent. */
  visual: VisualReport | null;
  /** Parsed .lighthouseci/assertion-results.json summary, or null if absent. */
  lighthouse: LighthouseSummary | null;
  /** Design-vs-result pairs from .claude/visual-qa/screenshots (empty if none). */
  design: DesignComparison[];
  /** Repo-relative path to .claude/visual-qa/report.md if present. */
  qaReportPath: string | null;
  /** The manifest's declared reports (qa.extras.qaReports) that exist on disk, in declared order. */
  reports: QaReport[];
  /** The manifest's declared galleries (qa.extras.qaGalleries) holding at least one PNG, in declared order. */
  galleries: QaGallery[];
}
