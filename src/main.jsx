import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App.jsx';
import './styles.css';

function resetHeroEntry() {
  window.history.scrollRestoration = 'manual';
  if (window.location.hash && window.location.hash !== '#home') {
    window.history.replaceState(window.history.state, '', '#home');
  }
  window.scrollTo({ top: 0, behavior: 'instant' });
}

const preview = new URLSearchParams(window.location.search).get('preview');
const projectPreview = preview === 'card' || preview === 'stone' ? preview : undefined;

if (!projectPreview) resetHeroEntry();
window.addEventListener('pageshow', (event) => {
  if (event.persisted && !projectPreview) resetHeroEntry();
});

createRoot(document.querySelector('#root')).render(
  <StrictMode><App projectPreview={projectPreview} /></StrictMode>,
);
