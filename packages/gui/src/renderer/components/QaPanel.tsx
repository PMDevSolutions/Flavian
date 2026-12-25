import { useCallback, useEffect, useState } from 'react';
import { activeManifest, getScreen, hasStep } from '../../shared/product';
import type { ProductStep, StepInput } from '../../shared/product/manifest';
import { firstInputError, initialValues } from '../../shared/product/step-inputs';
import type { QaArtifacts, QaGallery, QaReport, VisualResult } from '../../shared/types/qa';
import { bridge } from '../api/bridge';
import { useStep } from '../hooks/useStep';
import { ArtifactImage } from './ArtifactImage';
import { InlineText } from './InlineText';
import { LogStream } from './LogStream';
import { StepInputFields } from './StepInputFields';

// The runnable QA scripts come from the manifest (`label` = heading, `cta` = button), and so do
// the screen's intro and the reports and galleries its scripts write.
const QA = getScreen(activeManifest, 'qa');
const { intro, qaReports = [], qaGalleries = [] } = QA.extras ?? {};
const DECLARES_ARTIFACTS = qaReports.length > 0 || qaGalleries.length > 0;
// The pixel-diff and Lighthouse sections belong to the scripts that fill them.
const HAS_VISUAL_DIFF = hasStep(activeManifest, 'qa', 'visual:diff');
const HAS_LIGHTHOUSE = hasStep(activeManifest, 'qa', 'lighthouse:run');

/** What the QA steps ask for, each input once: several scripts may take the same app URL. */
export function qaInputs(steps: readonly ProductStep[]): StepInput[] {
  const byName = new Map<string, StepInput>();
  for (const input of steps.flatMap((s) => s.inputs ?? [])) {
    if (!byName.has(input.name)) byName.set(input.name, input);
  }
  return [...byName.values()];
}

const QA_INPUTS = qaInputs(QA.steps);

function VisualDiffRow({ result }: { result: VisualResult }) {
  return (
    <div className="diff-row">
      <div className="diff-head">
        <span className="badge badge-fail">FAIL</span>
        <span>{result.file}</span>
        {result.mismatchPct !== undefined && (
          <span className="prereq-version">{(result.mismatchPct * 100).toFixed(2)}% diff</span>
        )}
      </div>
      <div className="diff-images">
        <figure>
          <figcaption>Baseline</figcaption>
          <ArtifactImage relPath={result.baselineRel} alt={`baseline ${result.file}`} />
        </figure>
        <figure>
          <figcaption>Actual</figcaption>
          <ArtifactImage relPath={result.actualRel} alt={`actual ${result.file}`} />
        </figure>
        <figure>
          <figcaption>Diff</figcaption>
          <ArtifactImage relPath={result.diffRel} alt={`diff ${result.file}`} />
        </figure>
      </div>
    </div>
  );
}

function QaReportView({ path, title }: { path: string; title: string }) {
  const [text, setText] = useState<string | null>(null);
  useEffect(() => {
    bridge()
      .readQaText(path)
      .then(setText)
      .catch(() => setText(null));
  }, [path]);
  if (!text) return null;
  return (
    <div className="group">
      <h2>{title}</h2>
      <pre className="log-stream">{text}</pre>
    </div>
  );
}

interface QaExtraArtifactsProps {
  /** Whether the product declares any report or gallery at all. */
  declared: boolean;
  reports: readonly QaReport[];
  galleries: readonly QaGallery[];
}

/** The reports and galleries a product declares in its manifest, as far as they exist on disk. */
export function QaExtraArtifacts({ declared, reports, galleries }: QaExtraArtifactsProps) {
  if (declared && reports.length === 0 && galleries.length === 0) {
    return <p className="panel-intro">No QA artifacts yet — run a step above.</p>;
  }
  return (
    <>
      {reports.map((r) => (
        <QaReportView key={r.relPath} path={r.relPath} title={r.title} />
      ))}
      {galleries.map((g) => (
        <div className="group" key={g.relDir}>
          <h2>{g.title}</h2>
          <div className="diff-images">
            {g.images.map((img) => (
              <figure key={img}>
                <figcaption>{img.split('/').pop()}</figcaption>
                <ArtifactImage relPath={img} alt={img} />
              </figure>
            ))}
          </div>
        </div>
      ))}
    </>
  );
}

export function QaPanel() {
  const [artifacts, setArtifacts] = useState<QaArtifacts | null>(null);
  const [values, setValues] = useState(() => initialValues(QA_INPUTS));
  const { active, lines, busy, error, run } = useStep();

  const refresh = useCallback(() => {
    bridge()
      .getQaArtifacts()
      .then(setArtifacts)
      .catch(() => setArtifacts(null));
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  // Re-read the artifacts whenever a script finishes.
  useEffect(() => {
    if (active && !busy) refresh();
  }, [active, busy, refresh]);

  const visual = artifacts?.visual ?? null;
  const lighthouse = artifacts?.lighthouse ?? null;
  const failures = visual?.results.filter((r) => r.status === 'FAIL') ?? [];

  return (
    <section className="panel">
      <header className="panel-header">
        <h1>{QA.title}</h1>
        <button type="button" onClick={refresh}>
          Refresh
        </button>
      </header>
      {intro && (
        <p className="panel-intro">
          <InlineText text={intro} />
        </p>
      )}

      <StepInputFields
        inputs={QA_INPUTS}
        values={values}
        onChange={(name, value) => setValues((prev) => ({ ...prev, [name]: value }))}
      />

      <div className="button-row">
        {QA.steps.map((s) => (
          <button
            key={s.id}
            type="button"
            disabled={busy || firstInputError(s.inputs, values) !== null}
            onClick={() => run('qa', s.id, s.label, values)}
          >
            {s.cta ?? s.label}
          </button>
        ))}
      </div>

      {error && <div className="banner banner-error">Could not start: {error}</div>}

      {active && (
        <div className="group">
          <h2>
            {active.label}
            {busy ? ' — running…' : ''}
          </h2>
          <LogStream lines={lines} />
        </div>
      )}

      {HAS_VISUAL_DIFF && (
        <div className="group">
          <h2>Visual regression</h2>
          {!visual ? (
            <p className="panel-intro">No tests/visual/report.json yet — run the visual diff.</p>
          ) : (
            <>
              <div className={`banner ${visual.overallPass ? 'banner-ok' : 'banner-warn'}`}>
                <strong>{visual.overallPass ? 'All screenshots match' : 'Visual differences found'}</strong>
                <span className="summary">
                  {visual.passed} passed · {visual.failed} failed · {visual.skipped} skipped of{' '}
                  {visual.totalFiles}
                </span>
              </div>
              {failures.map((r) => (
                <VisualDiffRow key={r.file} result={r} />
              ))}
            </>
          )}
        </div>
      )}

      {artifacts && artifacts.design.length > 0 && (
        <div className="group">
          <h2>Design vs result</h2>
          {artifacts.design.map((d) => (
            <div className="diff-row" key={d.name}>
              <div className="diff-head">
                <span>{d.name}</span>
              </div>
              <div className="diff-images">
                <figure>
                  <figcaption>Design</figcaption>
                  <ArtifactImage relPath={d.designRel} alt={`design ${d.name}`} />
                </figure>
                <figure>
                  <figcaption>Result</figcaption>
                  {d.resultRel ? (
                    <ArtifactImage relPath={d.resultRel} alt={`result ${d.name}`} />
                  ) : (
                    <div className="art-img art-img-state">no render yet</div>
                  )}
                </figure>
              </div>
            </div>
          ))}
        </div>
      )}

      {HAS_LIGHTHOUSE && (
        <div className="group">
          <h2>Lighthouse</h2>
          {!lighthouse ? (
            <p className="panel-intro">No .lighthouseci results yet — run Lighthouse.</p>
          ) : (
            <>
              <div className={`banner ${lighthouse.failed === 0 ? 'banner-ok' : 'banner-warn'}`}>
                <strong>
                  {lighthouse.failed === 0
                    ? 'All assertions passed'
                    : `${lighthouse.failed} assertion(s) failed`}
                </strong>
                <span className="summary">
                  {lighthouse.passed}/{lighthouse.total} passed
                </span>
              </div>
              {lighthouse.failures.length > 0 && (
                <table className="status-table">
                  <thead>
                    <tr>
                      <th>URL</th>
                      <th>Audit</th>
                      <th>Expected</th>
                      <th>Actual</th>
                    </tr>
                  </thead>
                  <tbody>
                    {lighthouse.failures.map((f, i) => (
                      <tr key={`${f.url}-${f.auditId}-${i}`}>
                        <td>{f.url}</td>
                        <td>{f.auditId}</td>
                        <td>{f.expected}</td>
                        <td>{f.actual}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </>
          )}
        </div>
      )}

      {artifacts?.qaReportPath && <QaReportView path={artifacts.qaReportPath} title="QA agent report" />}

      {artifacts && (
        <QaExtraArtifacts
          declared={DECLARES_ARTIFACTS}
          reports={artifacts.reports}
          galleries={artifacts.galleries}
        />
      )}
    </section>
  );
}
