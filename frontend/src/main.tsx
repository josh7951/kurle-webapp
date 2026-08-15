import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';

import './styles/main.scss';
import App from './App.tsx';
import { MockApp } from './mock-app/App.tsx';

// Serve the old presentation build from /mock/* while the real app is rebuilt from scratch.
const RootApp = window.location.pathname.startsWith('/mock') ? MockApp : App;

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <RootApp />
  </StrictMode>,
);
