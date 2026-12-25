import { Fragment, useState } from 'react';
import { activeManifest, getScreen, getStep, hasStep } from '../../shared/product';
import { firstInputError, initialValues } from '../../shared/product/step-inputs';
import { bridge } from '../api/bridge';
import { usePipeline } from '../hooks/usePipeline';
import { useTaskStream } from '../hooks/useTaskStream';
import { InlineText } from './InlineText';
import { LogStream } from './LogStream';
import { StepInputFields } from './StepInputFields';

// The conversions, what each one asks for, and the copy that differs per product.
const PIPELINE = getScreen(activeManifest, 'pipeline');
const { docs, links = [], intro, slugField, output, helpDocs = [] } = PIPELINE.extras ?? {};
// Activating the result belongs to the WordPress screen, which not every product has.
const CAN_ACTIVATE_THEME = hasStep(activeManifest, 'docker', 'activate-theme');

const openDoc = (relPath: string): void => void bridge().openPath(relPath);

/** Text buttons in a row, separated by dots. */
function LinkRow({ links }: { links: readonly { label: string; open: () => void }[] }) {
  return (
    <>
      {links.map(({ label, open }, i) => (
        <Fragment key={label}>
          {i > 0 && ' · '}
          <button type="button" className="link-btn" onClick={open}>
            {label}
          </button>
        </Fragment>
      ))}
    </>
  );
}

export function PipelinePanel() {
  const [kind, setKind] = useState(PIPELINE.steps[0].id);
  const [slug, setSlug] = useState('');
  // One bag for all the conversions, so switching between them keeps what was typed.
  const [values, setValues] = useState(() =>
    initialValues(PIPELINE.steps.flatMap((s) => s.inputs ?? [])),
  );
  const { result, error, running, lines, run, cancel, reset } = usePipeline();

  const step = getStep(PIPELINE, kind);
  const usesSlug = step.derivedVars?.includes('slug') ?? false;
  const canLaunch =
    (!usesSlug || slug.trim() !== '') && firstInputError(step.inputs, values) === null && !running;

  const [activateTaskId, setActivateTaskId] = useState<string | null>(null);
  const activate = useTaskStream(activateTaskId);
  const activateTheme = (themeSlug: string): void => {
    void bridge()
      .runDocker('activate-theme', themeSlug)
      .then(({ taskId }) => setActivateTaskId(taskId))
      .catch(() => {});
  };

  if (running) {
    return (
      <section className="panel">
        <header className="panel-header">
          <h1>Converting…</h1>
          <button type="button" onClick={cancel}>
            Cancel
          </button>
        </header>
        <p className="panel-intro">
          Running the {kind} pipeline.{' '}
          {step.command.exec === 'claude' && 'This drives a headless Claude Code session.'}
        </p>
        <LogStream lines={lines} />
      </section>
    );
  }

  if (result) {
    return (
      <section className="panel">
        <header className="panel-header">
          <h1>{PIPELINE.title}</h1>
          <button type="button" onClick={reset}>
            New conversion
          </button>
        </header>
        {result.ok ? (
          <>
            <div className="banner banner-ok">
              <strong>Conversion finished ({result.kind})</strong>
              {output && (
                <span className="summary">
                  <InlineText text={output.replaceAll('{slug}', () => result.slug)} />
                </span>
              )}
            </div>
            {CAN_ACTIVATE_THEME && (
              <div className="form-actions">
                <button
                  type="button"
                  onClick={() => activateTheme(result.slug)}
                  disabled={activate.state === 'running'}
                >
                  {activate.state === 'running' ? 'Activating…' : 'Activate theme'}
                </button>
                {activate.state === 'succeeded' && (
                  <span className="activate-note"> Activated — open it from the WordPress tab.</span>
                )}
                {activate.state === 'failed' && (
                  <span className="field-error"> Activation failed — start WordPress first, then retry.</span>
                )}
              </div>
            )}
          </>
        ) : (
          <>
            <div className="banner banner-error">
              <strong>Conversion failed</strong>
              <span>{result.error}</span>
            </div>
            {helpDocs.length > 0 && (
              <p className="panel-intro">
                Troubleshooting:{' '}
                <LinkRow links={helpDocs.map((d) => ({ label: d.label, open: () => openDoc(d.path) }))} />
              </p>
            )}
          </>
        )}
        <details className="raw" open={!result.ok}>
          <summary>Conversion log</summary>
          <LogStream lines={lines} />
        </details>
      </section>
    );
  }

  const doc = docs?.[step.id];
  const reading = [
    ...(doc ? [{ label: `Learn more about the ${step.label} pipeline →`, open: () => openDoc(doc) }] : []),
    ...links.map((l) => ({ label: l.label, open: () => void bridge().openExternal(l.url) })),
  ];

  return (
    <section className="panel">
      <header className="panel-header">
        <h1>{PIPELINE.title}</h1>
      </header>
      {intro && (
        <p className="panel-intro">
          <InlineText text={intro} />
        </p>
      )}

      {error && <div className="banner banner-error">Could not start: {error}</div>}

      <form
        className="form"
        onSubmit={(e) => {
          e.preventDefault();
          if (canLaunch) run({ kind, slug: slug.trim(), values });
        }}
      >
        {PIPELINE.steps.length > 1 && (
          <label className="field">
            <span>Pipeline</span>
            <select value={kind} onChange={(e) => setKind(e.target.value)}>
              {PIPELINE.steps.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.label}
                </option>
              ))}
            </select>
          </label>
        )}

        {usesSlug && (
          <label className="field">
            <span>{slugField?.label}</span>
            <input
              value={slug}
              onChange={(e) => setSlug(e.target.value)}
              placeholder={slugField?.placeholder}
              spellCheck={false}
            />
          </label>
        )}

        <StepInputFields
          inputs={step.inputs ?? []}
          values={values}
          onChange={(name, value) => setValues((prev) => ({ ...prev, [name]: value }))}
        />

        {reading.length > 0 && (
          <p className="panel-intro">
            <LinkRow links={reading} />
          </p>
        )}

        <div className="form-actions">
          <button type="submit" disabled={!canLaunch}>
            {step.cta ?? 'Run'}
          </button>
        </div>
      </form>
    </section>
  );
}
