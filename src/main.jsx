import React from 'react';
import { createRoot } from 'react-dom/client';
import './styles/app.css';

import { state, TIME_OPTIONS, COLORS, FONT_CLASSES, DEFAULT_AVATAR_SVG, YOGA_COVER_SVG } from './state/store.js';
import * as helpers from './utils/helpers.js';
import * as auth from './modules/auth.js';
import * as website from './modules/website.js';
import * as bookings from './modules/bookings.js';
import * as availability from './modules/availability.js';
import * as overlays from './modules/overlays.js';
import App, { renderApp } from './App.jsx';

// Expose state and modular handlers on window for inline event handlers
Object.assign(window, {
  state,
  TIME_OPTIONS,
  COLORS,
  FONT_CLASSES,
  DEFAULT_AVATAR_SVG,
  YOGA_COVER_SVG,
  render: renderApp,
  ...helpers,
  ...auth,
  ...website,
  ...bookings,
  ...availability,
  ...overlays,
});

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
