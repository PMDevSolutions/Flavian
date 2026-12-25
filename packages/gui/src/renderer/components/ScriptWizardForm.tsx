import { useState, type FormEvent } from 'react';
import { activeManifest, getScreen, soleStep } from '../../shared/product';
import { useStep } from '../hooks/useStep';
import { LogStream } from './LogStream';
import { isValidProjectName, scriptWizardVars, type ScriptWizardInput } from './script-wizard';

// Every panel is loaded whatever product is active, so `frameworks` may be absent here.
const WIZARD = getScreen(activeManifest, 'wizard');
const STEP = soleStep(activeManifest, 'wizard');
const FRAMEWORKS = WIZARD.extras?.frameworks ?? [];

const DEFAULT_INPUT: ScriptWizardInput = {
  name: '',
  renderer: FRAMEWORKS[0]?.id ?? '',
  dryRun: false,
};

interface AttemptProps {
  /** Project-root-relative path of the setup script, shown in the copy. */
  script: string;
  input: ScriptWizardInput;
  onChange: (patch: Partial<ScriptWizardInput>) => void;
  onStartOver: () => void;
}

/** One pass through the wizard: the form, then the running log, then the outcome. */
function WizardAttempt({ script, input, onChange, onStartOver }: AttemptProps) {
  const { active, lines, state, busy, error, run } = useStep();
  const nameValid = isValidProjectName(input.name);
  const { name } = scriptWizardVars(input);

  function submit(e: FormEvent): void {
    e.preventDefault();
    if (nameValid) run('wizard', STEP.id, STEP.label, scriptWizardVars(input));
  }

  if (active && busy) {
    return (
      <section className="panel">
        <header className="panel-header">
          <h1>{input.dryRun ? 'Previewing…' : 'Creating project…'}</h1>
        </header>
        <p className="panel-intro">
          Running <code>{script}</code> — the same script as the CLI.
        </p>
        <LogStream lines={lines} />
      </section>
    );
  }

  if (active) {
    const ok = state === 'succeeded';
    const framework = FRAMEWORKS.find((f) => f.id === input.renderer)?.label ?? input.renderer;
    return (
      <section className="panel">
        <header className="panel-header">
          <h1>{WIZARD.title}</h1>
          <button type="button" onClick={onStartOver}>
            Start over
          </button>
        </header>
        {ok ? (
          <div className="banner banner-ok">
            <strong>{input.dryRun ? 'Preview complete' : `Project created: ${name}`}</strong>
            <span className="summary">{framework}</span>
          </div>
        ) : (
          <div className="banner banner-error">
            <strong>Setup failed</strong>
            <span>See the log for details.</span>
          </div>
        )}
        {ok && !input.dryRun && (
          <div className="next-steps">
            <h2>Next steps</h2>
            <ol>
              <li>
                In a terminal, run <code>cd {name}</code> and start the app with the command at the
                end of the setup log.
              </li>
              <li>
                Build the app from a design on the{' '}
                <strong>{getScreen(activeManifest, 'pipeline').navLabel}</strong> tab.
              </li>
              <li>
                Verify it on the <strong>{getScreen(activeManifest, 'qa').navLabel}</strong> tab while
                the dev server runs.
              </li>
            </ol>
          </div>
        )}
        <details className="raw" open={!ok || input.dryRun}>
          <summary>Setup log</summary>
          <LogStream lines={lines} />
        </details>
      </section>
    );
  }

  return (
    <section className="panel">
      <header className="panel-header">
        <h1>{WIZARD.title}</h1>
      </header>
      <p className="panel-intro">
        Scaffold a new app the same way <code>{script}</code> does: pick a name and a framework, and
        the app is created in a folder of that name inside this project, with the shared{' '}
        {activeManifest.displayName} configs.
      </p>

      {error && <div className="banner banner-error">Could not start setup: {error}</div>}

      <form className="form" onSubmit={submit}>
        <label className="field">
          <span>Project name</span>
          <input
            value={input.name}
            onChange={(e) => onChange({ name: e.target.value })}
            placeholder="my-app"
            spellCheck={false}
          />
          {name !== '' && !nameValid && (
            <span className="field-error">
              Lowercase letters, numbers and hyphens only, starting with a letter or number.
            </span>
          )}
        </label>

        <label className="field">
          <span>Framework</span>
          <select value={input.renderer} onChange={(e) => onChange({ renderer: e.target.value })}>
            {FRAMEWORKS.map((f) => (
              <option key={f.id} value={f.id}>
                {f.label}
              </option>
            ))}
          </select>
        </label>

        <label className="field-check">
          <input
            type="checkbox"
            checked={input.dryRun}
            onChange={(e) => onChange({ dryRun: e.target.checked })}
          />
          <span>Preview only (dry run — print the plan, create nothing)</span>
        </label>

        <div className="form-actions">
          <button type="submit" disabled={!nameValid}>
            {input.dryRun ? 'Preview' : (STEP.cta ?? STEP.label)}
          </button>
        </div>
      </form>
    </section>
  );
}

/** The setup wizard for products whose wizard step is a script (`exec: 'bashScript'`). */
export function ScriptWizardForm({ script }: { script: string }) {
  const [input, setInput] = useState<ScriptWizardInput>(DEFAULT_INPUT);
  const [attempt, setAttempt] = useState(0);

  // "Start over" remounts the attempt, so no state of the last run is left, and keeps the answers.
  return (
    <WizardAttempt
      key={attempt}
      script={script}
      input={input}
      onChange={(patch) => setInput((prev) => ({ ...prev, ...patch }))}
      onStartOver={() => setAttempt((n) => n + 1)}
    />
  );
}
