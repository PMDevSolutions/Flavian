import { promises as fs } from 'node:fs';
import { join } from 'node:path';
import type { ScreenExtras } from '../../shared/product/manifest';
import type {
  DesignComparison,
  LighthouseSummary,
  QaArtifacts,
  QaGallery,
  QaReport,
  VisualReport,
  VisualResult,
} from '../../shared/types/qa';

async function readJson<T>(path: string): Promise<T | null> {
  try {
    return JSON.parse(await fs.readFile(path, 'utf8')) as T;
  } catch {
    return null;
  }
}

async function exists(path: string): Promise<boolean> {
  try {
    await fs.access(path);
    return true;
  } catch {
    return false;
  }
}

interface RawVisualReport {
  totalFiles?: number;
  passed?: number;
  failed?: number;
  skipped?: number;
  overallPass?: boolean;
  results?: Array<{ file: string; status?: string; mismatchPct?: number; pass?: boolean }>;
}

/** Map tests/visual/report.json, reconstructing image paths from the diff naming convention. */
export function mapVisualReport(raw: RawVisualReport): VisualReport {
  const results: VisualResult[] = (raw.results ?? []).map((r) => ({
    file: r.file,
    status: (r.status as VisualResult['status']) ?? 'MISSING',
    mismatchPct: r.mismatchPct,
    pass: r.pass,
    actualRel: `tests/visual/actual/${r.file}`,
    baselineRel: `tests/visual/baselines/${r.file}`,
    diffRel: `tests/visual/diffs/diff-${r.file}`,
  }));
  return {
    totalFiles: raw.totalFiles ?? results.length,
    passed: raw.passed ?? 0,
    failed: raw.failed ?? 0,
    skipped: raw.skipped ?? 0,
    overallPass: raw.overallPass ?? false,
    results,
  };
}

interface RawAssertion {
  url?: string;
  auditId?: string;
  passed?: boolean;
  expected?: number | string;
  actual?: number | string;
}

/** Summarize .lighthouseci/assertion-results.json (capping failures for display). */
export function mapLighthouse(raw: RawAssertion[]): LighthouseSummary {
  const failures = raw
    .filter((a) => a.passed === false)
    .map((a) => ({
      url: a.url ?? '',
      auditId: a.auditId ?? '',
      expected: String(a.expected ?? ''),
      actual: String(a.actual ?? ''),
    }));
  return {
    total: raw.length,
    passed: raw.filter((a) => a.passed === true).length,
    failed: failures.length,
    failures: failures.slice(0, 50),
  };
}

/** Pair design screenshots (figma/) with rendered results (wordpress/chromium/) by page stem. */
export function pairDesignResults(designs: string[], results: string[]): DesignComparison[] {
  return designs
    .filter((d) => /\.png$/i.test(d))
    .map((d) => {
      const stem = d.replace(/\.png$/i, '');
      const match =
        results.find((r) => r.startsWith(`${stem}-`) && /desktop/i.test(r)) ??
        results.find((r) => r.startsWith(`${stem}-`) || r.startsWith(`${stem}.`) || r === d);
      return {
        name: stem,
        designRel: `.claude/visual-qa/screenshots/figma/${d}`,
        resultRel: match ? `.claude/visual-qa/screenshots/wordpress/chromium/${match}` : undefined,
      };
    });
}

async function listPngs(dir: string): Promise<string[]> {
  try {
    return (await fs.readdir(dir)).filter((f) => f.toLowerCase().endsWith('.png')).sort();
  } catch {
    return [];
  }
}

/** The declared reports that exist, in declared order. */
async function findReports(repoRoot: string, declared: ScreenExtras['qaReports'] = []): Promise<QaReport[]> {
  const found: QaReport[] = [];
  for (const { title, relPath } of declared) {
    if (await exists(join(repoRoot, ...relPath.split('/')))) found.push({ title, relPath });
  }
  return found;
}

/** The declared galleries that hold at least one PNG, in declared order. */
async function findGalleries(
  repoRoot: string,
  declared: ScreenExtras['qaGalleries'] = [],
): Promise<QaGallery[]> {
  const found: QaGallery[] = [];
  for (const { title, relDir } of declared) {
    const images = (await listPngs(join(repoRoot, ...relDir.split('/')))).map((f) => `${relDir}/${f}`);
    if (images.length > 0) found.push({ title, relDir, images });
  }
  return found;
}

/**
 * Discover whatever QA artifacts exist on disk for the project: the fixed set every product may
 * have (pixel-diff report, Lighthouse assertions, design pairs, the QA agent's report) and the
 * reports and galleries the product's QA screen declares in its manifest extras.
 */
export async function discoverQaArtifacts(
  repoRoot: string,
  extras: ScreenExtras | undefined,
): Promise<QaArtifacts> {
  const rawVisual = await readJson<RawVisualReport>(
    join(repoRoot, 'tests', 'visual', 'report.json'),
  );
  const rawLh = await readJson<RawAssertion[]>(
    join(repoRoot, '.lighthouseci', 'assertion-results.json'),
  );
  const qaReport = '.claude/visual-qa/report.md';
  const qaReportPath = (await exists(join(repoRoot, '.claude', 'visual-qa', 'report.md')))
    ? qaReport
    : null;

  const design = pairDesignResults(
    await listPngs(join(repoRoot, '.claude', 'visual-qa', 'screenshots', 'figma')),
    await listPngs(join(repoRoot, '.claude', 'visual-qa', 'screenshots', 'wordpress', 'chromium')),
  );

  return {
    visual: rawVisual ? mapVisualReport(rawVisual) : null,
    lighthouse: Array.isArray(rawLh) ? mapLighthouse(rawLh) : null,
    design,
    qaReportPath,
    reports: await findReports(repoRoot, extras?.qaReports),
    galleries: await findGalleries(repoRoot, extras?.qaGalleries),
  };
}
