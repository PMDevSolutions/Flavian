/// <reference types="vite/client" />
import type { GuiBridge } from '../shared/types/ipc';

declare global {
  interface Window {
    gui: GuiBridge;
  }
}

export {};
