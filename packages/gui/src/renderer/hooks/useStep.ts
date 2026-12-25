import { useCallback, useState } from 'react';
import type { ScreenId } from '../../shared/product/manifest';
import { bridge } from '../api/bridge';
import { useTaskStream, type TaskStream } from './useTaskStream';

export interface StepController {
  /** The step currently (or last) run on this screen; null when the last one could not start. */
  active: { taskId: string; label: string } | null;
  lines: TaskStream['lines'];
  state: TaskStream['state'];
  /** True while a step is running. */
  busy: boolean;
  /** Why the last step could not start, if it could not. */
  error: string | null;
  run: (screenId: ScreenId, stepId: string, label: string, vars?: Record<string, string>) => void;
}

const message = (e: unknown): string => (e instanceof Error ? e.message : String(e));

/** Drives any script-backed manifest step (the QA scripts, for one) via runStep. */
export function useStep(): StepController {
  const [active, setActive] = useState<StepController['active']>(null);
  const [error, setError] = useState<string | null>(null);
  const stream = useTaskStream(active?.taskId ?? null);

  const run = useCallback<StepController['run']>((screenId, stepId, label, vars) => {
    setError(null);
    bridge()
      .runStep(screenId, stepId, vars)
      .then(({ taskId }) => setActive({ taskId, label }))
      .catch((e: unknown) => {
        setActive(null);
        setError(message(e));
      });
  }, []);

  const terminal =
    stream.state === 'succeeded' || stream.state === 'failed' || stream.state === 'cancelled';
  const busy = active !== null && !terminal;

  return { active, lines: stream.lines, state: stream.state, busy, error, run };
}
