import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import './index.css'

// ── Dev-tools / source-view deterrent ────────────────────────────────────────
(function shield() {
  // Ctrl+U (view-source) and Ctrl+S (save)
  document.addEventListener('keydown', (e) => {
    const ctrl = e.ctrlKey || e.metaKey;
    if (
      (ctrl && e.key === 'u') ||   // view source
      (ctrl && e.key === 's') ||   // save page
      (ctrl && e.shiftKey && e.key === 'I') || // devtools (Chrome)
      (ctrl && e.shiftKey && e.key === 'J') || // console (Chrome)
      (ctrl && e.shiftKey && e.key === 'C') || // inspector (Chrome)
      e.key === 'F12'                           // devtools
    ) {
      e.preventDefault();
      e.stopPropagation();
      window.location.replace('about:blank');
    }
  }, true);

  // Right-click context menu
  document.addEventListener('contextmenu', (e) => {
    e.preventDefault();
    e.stopPropagation();
  }, true);

})();

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)
