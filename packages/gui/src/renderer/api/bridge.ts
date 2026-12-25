import type { GuiBridge } from '../../shared/types/ipc';

/** Access the preload-exposed bridge, failing loudly if it's missing. */
export function bridge(): GuiBridge {
  if (!window.gui) {
    throw new Error('GUI bridge unavailable: the preload script did not initialize.');
  }
  return window.gui;
}
