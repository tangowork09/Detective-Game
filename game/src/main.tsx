import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import './index.css';
import { initServices } from './core/services';
import { hydratePersistedState } from './state/persist';
import { bindAudioToEvents } from './audio/audioBindings';

initServices();
hydratePersistedState();
bindAudioToEvents();

const rootEl = document.getElementById('root');
if (!rootEl) throw new Error('#root missing');

// Strip the LCP placeholder hero — React owns the tree from here.
const placeholder = document.getElementById('preload-hero');
placeholder?.remove();

createRoot(rootEl).render(
  <StrictMode>
    <App />
  </StrictMode>
);
