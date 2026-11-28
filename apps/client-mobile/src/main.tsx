import React from 'react';
import ReactDOM from 'react-dom/client';
import '@pokemon/ui-pixel-kit/styles/pixel-theme.css';
import './styles/mobile.css';
import App from './App';

const rootEl = document.getElementById('root');
if (!rootEl) {
  throw new Error('Missing #root mount element in index.html');
}

ReactDOM.createRoot(rootEl).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
