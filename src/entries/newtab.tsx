import React from 'react';
import ReactDOM from 'react-dom/client';
import App from '../App';
import '../index.css';
import { getBootBg } from '../boot';
import { useConfigStore } from '../stores/configStore';

document.body.style.background = getBootBg();

useConfigStore.getState().load().then(() => {
  ReactDOM.createRoot(document.getElementById('root')!).render(
    <React.StrictMode>
      <App />
    </React.StrictMode>
  );
});
