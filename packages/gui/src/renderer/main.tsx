import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { activeManifest } from '../shared/product';
import { App } from './App';
import './styles/app.css';

// The window is titled after the product it is showing; index.html names none.
document.title = activeManifest.displayName;

const container = document.getElementById('root');
if (!container) throw new Error('Root element #root not found');

createRoot(container).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
