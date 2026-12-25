import { useEffect } from 'react';
import { activeManifest } from '../../shared/product';
import type { PrereqGroup, PrereqReport } from '../../shared/types/prerequisites';
import { usePrerequisites } from '../hooks/usePrerequisites';
import { useStep } from '../hooks/useStep';
import { LogStream } from './LogStream';
import { PrereqItemRow } from './PrereqItemRow';
import { readinessSummary } from './prereq-readiness';
import { extraPrereqSteps } from './prereq-steps';

const GROUP_TITLES: Record<PrereqGroup, string> = {
  'required-software': 'Required software',
  'required-accounts': 'Required accounts',
  'optional-software': 'Optional software',
  'system-requirements': 'System requirements',
  unknown: 'Other',
};

const GROUP_ORDER: PrereqGroup[] = [
  'required-software',
  'required-accounts',
  'optional-software',
  'system-requirements',
  'unknown',
];

function ReadyBanner({ report }: { report: PrereqReport }) {
  const s = report.summary;
  const copy = readinessSummary(report, activeManifest.displayName);
  return (
    <div className={`banner ${copy.tone === 'ok' ? 'banner-ok' : 'banner-warn'}`}>
      <strong>{copy.title}</strong>
      {copy.detail && <span className="banner-detail">{copy.detail}</span>}
      <span className="summary">
        Required {s.requiredPassed}/{s.requiredTotal} · Optional {s.optionalInstalled}/
        {s.optionalTotal} · System {s.systemPassed}/{s.systemTotal}
      </span>
    </div>
  );
}

export function PrereqPanel() {
  const { report, error, running, lines, run } = usePrerequisites();
  const extra = useStep();
  const extraSteps = extraPrereqSteps(activeManifest);

  useEffect(() => {
    run();
  }, [run]);

  // Re-check when an extra step finishes, so the report shows what it changed. Keyed on the
  // task state alone: `busy` still reads false for a moment when a second step starts.
  useEffect(() => {
    if (extra.state === 'succeeded' || extra.state === 'failed') run();
  }, [extra.state, run]);

  return (
    <section className="panel">
      <header className="panel-header">
        <h1>Prerequisites</h1>
        <button type="button" onClick={run} disabled={running}>
          {running ? 'Checking…' : 'Re-check'}
        </button>
      </header>

      <p className="panel-intro">
        Verifies the tools {activeManifest.displayName} needs (Claude Code, Docker, Git, Node) by
        running the repo&rsquo;s <code>check-prerequisites.sh</code> and showing the result here.
      </p>

      {error && <div className="banner banner-error">Could not run the check: {error}</div>}

      {report && <ReadyBanner report={report} />}

      {running && !report && <LogStream lines={lines} />}

      {report &&
        GROUP_ORDER.map((group) => {
          const items = report.items.filter((i) => i.group === group);
          if (items.length === 0) return null;
          return (
            <div key={group} className="group">
              <h2>{GROUP_TITLES[group]}</h2>
              <ul className="prereq-list">
                {items.map((item, idx) => (
                  <PrereqItemRow key={`${group}-${idx}`} item={item} />
                ))}
              </ul>
            </div>
          );
        })}

      {extraSteps.length > 0 && (report || extra.active) && (
        <div className="group">
          <div className="button-row">
            {extraSteps.map((step) => (
              <button
                key={step.id}
                type="button"
                disabled={extra.busy || running}
                onClick={() => extra.run('prereq', step.id, step.label)}
              >
                {step.cta ?? step.label}
              </button>
            ))}
          </div>
          {extra.error && <div className="banner banner-error">Could not start: {extra.error}</div>}
          {extra.active && (
            <>
              <h2>
                {extra.active.label}
                {extra.busy ? ' — running…' : ''}
              </h2>
              <LogStream lines={extra.lines} />
            </>
          )}
        </div>
      )}

      {report && (
        <details className="raw">
          <summary>Raw output</summary>
          <pre className="log-stream">{report.raw}</pre>
        </details>
      )}
    </section>
  );
}
