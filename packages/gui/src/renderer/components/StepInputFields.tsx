import { Fragment } from 'react';
import type { StepInput } from '../../shared/product/manifest';
import { inputError, type StepValues } from '../../shared/product/step-inputs';
import { bridge } from '../api/bridge';
import { InlineText } from './InlineText';

interface FieldProps {
  input: StepInput;
  value: string;
  onChange: (value: string) => void;
}

function StepInputField({ input, value, onChange }: FieldProps) {
  // An empty field is not a mistake yet; it only keeps the run button disabled.
  const error = value.trim() === '' ? null : inputError(input, value);
  const textBox = (
    <input
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={input.placeholder}
      spellCheck={false}
    />
  );
  const message = error && <span className="field-error">{error}</span>;

  if (input.kind === 'text' || input.kind === 'url') {
    return (
      <label className="field">
        <span>{input.label}</span>
        {textBox}
        {message}
      </label>
    );
  }

  const browse = (): void => {
    const picked =
      input.kind === 'directory'
        ? bridge().selectDirectory()
        : bridge().selectFile([...(input.extensions ?? ['*'])]);
    void picked.then((path) => {
      if (path) onChange(path);
    });
  };
  return (
    <div className="field">
      <span>{input.label}</span>
      <div className="input-row">
        {textBox}
        <button type="button" onClick={browse}>
          Browse…
        </button>
      </div>
      {message}
    </div>
  );
}

interface StepInputFieldsProps {
  inputs: readonly StepInput[];
  values: StepValues;
  onChange: (name: string, value: string) => void;
}

/** The form fields for a step's declared inputs. The screen owns the values and the run button. */
export function StepInputFields({ inputs, values, onChange }: StepInputFieldsProps) {
  return (
    <>
      {inputs.map((input) => (
        <Fragment key={input.name}>
          <StepInputField
            input={input}
            value={values[input.name] ?? ''}
            onChange={(value) => onChange(input.name, value)}
          />
          {input.hint && (
            <p className="hint-note">
              <InlineText text={input.hint} />
            </p>
          )}
        </Fragment>
      ))}
    </>
  );
}
