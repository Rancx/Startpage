import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './index.css';
import { getBootBg } from './boot';
import { useConfigStore } from './stores/configStore';

// Set body background from last session before React renders
document.body.style.background = getBootBg();

// Wait for config + IndexedDB media to fully load, then render.
// This ensures video/background is ready on the very first frame.
useConfigStore.getState().load().then(() => {
  ReactDOM.createRoot(document.getElementById('root')!).render(
    <React.StrictMode>
      <App />
    </React.StrictMode>
  );
});
