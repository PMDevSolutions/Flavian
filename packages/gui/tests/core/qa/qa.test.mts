import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, mkdir, writeFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import {
  discoverQaArtifacts,
  mapLighthouse,
  mapVisualReport,
  pairDesignResults,
} from '../../../src/core/qa/discover';
import { getScreen } from '../../../src/shared/product';
import { aureliusManifest } from '../../../src/shared/product/aurelius';
import { flavianManifest } from '../../../src/shared/product/flavian';

// NOTE: building the `pnpm run <script>` QA spec is now manifest-driven and covered in
// tests/core/product/command-spec.test.mts (qa steps). This file keeps QA artifact
// discovery/mapping, which is generic engine.

test('mapVisualReport reconstructs image paths from file names', () => {
  const report = mapVisualReport({
    totalFiles: 1,
    passed: 0,
    failed: 1,
    skipped: 0,
    overallPass: false,
    results: [{ file: 'home-desktop-1440px.png', status: 'FAIL', mismatchPct: 0.02, pass: false }],
  });
  assert.equal(report.failed, 1);
  const r = report.results[0];
  assert.equal(r.actualRel, 'tests/visual/actual/home-desktop-1440px.png');
  assert.equal(r.baselineRel, 'tests/visual/baselines/home-desktop-1440px.png');
  assert.equal(r.diffRel, 'tests/visual/diffs/diff-home-desktop-1440px.png');
});

test('mapLighthouse summarizes pass/fail and collects failures', () => {
  const summary = mapLighthouse([
    { url: 'http://x/', auditId: 'perf', passed: true },
    { url: 'http://x/', auditId: 'a11y', passed: false, expected: 0.9, actual: 0.8 },
  ]);
  assert.equal(summary.total, 2);
  assert.equal(summary.passed, 1);
  assert.equal(summary.failed, 1);
  assert.equal(summary.failures[0].auditId, 'a11y');
  assert.equal(summary.failures[0].expected, '0.9');
});

test('pairDesignResults pairs design shots with desktop results by page stem', () => {
  const pairs = pairDesignResults(
    ['home.png', 'about.png'],
    ['home-desktop-1440px.png', 'home-mobile-375px.png'],
  );
  assert.equal(pairs.length, 2);
  const home = pairs.find((p) => p.name === 'home');
  assert.equal(home?.designRel, '.claude/visual-qa/screenshots/figma/home.png');
  assert.equal(
    home?.resultRel,
    '.claude/visual-qa/screenshots/wordpress/chromium/home-desktop-1440px.png',
  );
  const about = pairs.find((p) => p.name === 'about');
  assert.equal(about?.resultRel, undefined); // no matching result render
});

// What a product's QA scripts write beyond Flavian's fixed set is declared in its manifest
// (qa.extras.qaReports, qaGalleries); discovery reports only what is on disk.

async function tree(files: string[]): Promise<string> {
  const root = await mkdtemp(join(tmpdir(), 'gui-qa-'));
  for (const f of files) {
    await mkdir(join(root, ...f.split('/').slice(0, -1)), { recursive: true });
    await writeFile(join(root, ...f.split('/')), 'x');
  }
  return root;
}

const aureliusQa = getScreen(aureliusManifest, 'qa').extras;

test('Aurelius declares two reports and eight galleries', () => {
  assert.equal(aureliusQa?.qaReports?.length, 2);
  assert.equal(aureliusQa?.qaGalleries?.length, 8);
});

test('discovery returns the declared reports and galleries that exist, in declared order', async (t) => {
  const root = await tree([
    '.claude/visual-qa/regression-report.md',
    '.claude/visual-qa/diffs/regression/home-desktop.png',
    '.claude/visual-qa/diffs/regression/about-desktop.png',
    '.claude/visual-qa/diffs/regression/notes.txt',
  ]);
  t.after(() => rm(root, { recursive: true, force: true }));

  assert.deepEqual(await discoverQaArtifacts(root, aureliusQa), {
    visual: null,
    lighthouse: null,
    design: [],
    qaReportPath: null,
    reports: [{ title: 'Regression report', relPath: '.claude/visual-qa/regression-report.md' }],
    galleries: [
      {
        title: 'Regression diffs',
        relDir: '.claude/visual-qa/diffs/regression',
        images: [
          '.claude/visual-qa/diffs/regression/about-desktop.png',
          '.claude/visual-qa/diffs/regression/home-desktop.png',
        ],
      },
    ],
  });
});

test('with no declarations discovery returns the fixed fields and no reports or galleries', async (t) => {
  const root = await tree([
    '.claude/visual-qa/report.md',
    '.claude/visual-qa/regression-report.md',
    '.claude/visual-qa/diffs/regression/home-desktop.png',
    '.claude/visual-qa/screenshots/figma/home.png',
  ]);
  t.after(() => rm(root, { recursive: true, force: true }));

  const expected = {
    visual: null,
    lighthouse: null,
    design: [
      { name: 'home', designRel: '.claude/visual-qa/screenshots/figma/home.png', resultRel: undefined },
    ],
    qaReportPath: '.claude/visual-qa/report.md',
    reports: [],
    galleries: [],
  };
  assert.deepEqual(await discoverQaArtifacts(root, undefined), expected);
  assert.deepEqual(await discoverQaArtifacts(root, getScreen(flavianManifest, 'qa').extras), expected);
});
