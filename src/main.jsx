import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App.jsx';
import './styles.css';

function shouldPlayLoader() {
  const key = 'portfolio-loader-seen';
  try {
    if (window.sessionStorage.getItem(key)) return false;
    window.sessionStorage.setItem(key, 'true');
    return true;
  } catch {
    return window.performance.getEntriesByType('navigation')[0]?.type !== 'reload';
  }
}

function resetHeroEntry() {
  window.history.scrollRestoration = 'manual';
  if (window.location.hash && window.location.hash !== '#home') {
    window.history.replaceState(window.history.state, '', '#home');
  }
  window.scrollTo({ top: 0, behavior: 'instant' });
}

const preview = new URLSearchParams(window.location.search).get('preview');
const projectPreview = preview === 'card' || preview === 'stone' ? preview : undefined;
const playLoader = !projectPreview && shouldPlayLoader();

if (!projectPreview) resetHeroEntry();
window.addEventListener('pageshow', (event) => {
  if (event.persisted && !projectPreview) resetHeroEntry();
});

createRoot(document.querySelector('#root')).render(
  <StrictMode><App projectPreview={projectPreview} playLoader={playLoader} /></StrictMode>,
);
