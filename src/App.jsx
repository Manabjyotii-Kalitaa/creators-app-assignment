import React, { useEffect } from 'react';
import { state } from './state/store.js';
import { renderLanding, renderAuthModal } from './modules/auth.js';
import { renderWebsitePage } from './modules/website.js';
import { renderAppShell } from './modules/bookings.js';
import { renderOverlays, renderNotif, renderToast } from './modules/overlays.js';

export function renderApp() {
  const root = document.getElementById('app');
  if (!root) return;

  if (state.screen === 'landing') {
    root.innerHTML = renderLanding() + (state.authOpen ? renderAuthModal() : '');
  } else if (state.screen === 'website') {
    root.innerHTML = renderWebsitePage();
  } else {
    root.innerHTML = renderAppShell();
  }

  renderOverlays();
  renderNotif();
  renderToast();

  if (window.lucide && typeof window.lucide.createIcons === 'function') {
    window.lucide.createIcons();
  }
}

export default function App() {
  useEffect(() => {
    window.render = renderApp;
    renderApp();
  }, []);

  return (
    <>
      <div id="app" className="flex-1 flex flex-col" />
      <div id="overlay-root" />
      <div
        id="notif-root"
        className="fixed top-4 right-4 z-50 flex flex-col gap-2 max-w-[340px] w-[calc(100%-2rem)] pointer-events-none"
      />
      <div
        id="toast-root"
        className="fixed bottom-5 left-1/2 -translate-x-1/2 z-50 pointer-events-none"
      />
    </>
  );
}
