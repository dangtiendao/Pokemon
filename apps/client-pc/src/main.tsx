import React from 'react';
import ReactDOM from 'react-dom/client';
import '@pokemon/ui-pixel-kit/styles/pixel-theme.css';
import './styles/pc.css';
import { App } from './App';

const rootEl = document.getElementById('root');
if (rootEl) {
  ReactDOM.createRoot(rootEl).render(
    <React.StrictMode>
      <App />
    </React.StrictMode>,
  );
}
