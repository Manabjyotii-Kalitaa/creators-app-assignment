import React from 'react';
import { createRoot } from 'react-dom/client';
import './styles/app.css';

import {
  state,
  TIME_OPTIONS,
  COLORS,
  FONT_CLASSES,
  DEFAULT_AVATAR_SVG,
  YOGA_COVER_SVG,
} from './state/store.js';

import {
  esc,
  copyText,
  fallbackCopy,
  showToast,
  triggerToastUndo,
  showCallNotif,
  dismissNotif,
  cycleCallWindow,
  openAuth,
  enterApp,
  startOtpTimer,
  stopOtpTimer,
} from './utils/helpers.js';

import {
  handleEmailInput,
  submitEmail,
  handlePhoneInput,
  submitPhone,
  handlePasswordInput,
  submitLogin,
  submitSignup,
  handleOtpInput,
  handleOtpKeydown,
  submitOtp,
  updateProfileFields,
  openCropPage,
  handleProfileFile,
  handleProfileContinue,
  saveCroppedPhoto,
  renderLanding,
  renderAuthModal,
} from './modules/auth.js';

import { renderWebsitePage } from './modules/website.js';

import {
  acceptRequest,
  openDeclineModal,
  confirmDecline,
  cancelAllUpcoming,
  renderAppShell,
  renderHome,
  renderBookingsIntro,
  renderBookingsDashboard,
} from './modules/bookings.js';

import {
  toggleDayEnabled,
  removeSlot,
  addSlotConfirm,
  applyCopyHours,
  saveAvailability,
  confirmAddUnavailable,
  removeUnavail,
  resetBookingRules,
  switchAvailTab,
  handlePendingNav,
  renderAvailability,
  renderPricingTab,
} from './modules/availability.js';

import {
  renderOverlays,
  renderNotif,
  renderToast,
} from './modules/overlays.js';

import App, { renderApp } from './App.jsx';

// Explicitly bind every handler on window (prevents Vite/Rollup tree-shaking of namespace spreads)
window.state = state;
window.TIME_OPTIONS = TIME_OPTIONS;
window.COLORS = COLORS;
window.FONT_CLASSES = FONT_CLASSES;
window.DEFAULT_AVATAR_SVG = DEFAULT_AVATAR_SVG;
window.YOGA_COVER_SVG = YOGA_COVER_SVG;
window.render = renderApp;

window.esc = esc;
window.copyText = copyText;
window.fallbackCopy = fallbackCopy;
window.showToast = showToast;
window.triggerToastUndo = triggerToastUndo;
window.showCallNotif = showCallNotif;
window.dismissNotif = dismissNotif;
window.cycleCallWindow = cycleCallWindow;
window.openAuth = openAuth;
window.enterApp = enterApp;
window.startOtpTimer = startOtpTimer;
window.stopOtpTimer = stopOtpTimer;

window.handleEmailInput = handleEmailInput;
window.submitEmail = submitEmail;
window.handlePhoneInput = handlePhoneInput;
window.submitPhone = submitPhone;
window.handlePasswordInput = handlePasswordInput;
window.submitLogin = submitLogin;
window.submitSignup = submitSignup;
window.handleOtpInput = handleOtpInput;
window.handleOtpKeydown = handleOtpKeydown;
window.submitOtp = submitOtp;
window.updateProfileFields = updateProfileFields;
window.openCropPage = openCropPage;
window.handleProfileFile = handleProfileFile;
window.handleProfileContinue = handleProfileContinue;
window.saveCroppedPhoto = saveCroppedPhoto;
window.renderLanding = renderLanding;
window.renderAuthModal = renderAuthModal;

window.renderWebsitePage = renderWebsitePage;

window.acceptRequest = acceptRequest;
window.openDeclineModal = openDeclineModal;
window.confirmDecline = confirmDecline;
window.cancelAllUpcoming = cancelAllUpcoming;
window.renderAppShell = renderAppShell;
window.renderHome = renderHome;
window.renderBookingsIntro = renderBookingsIntro;
window.renderBookingsDashboard = renderBookingsDashboard;

window.toggleDayEnabled = toggleDayEnabled;
window.removeSlot = removeSlot;
window.addSlotConfirm = addSlotConfirm;
window.applyCopyHours = applyCopyHours;
window.saveAvailability = saveAvailability;
window.confirmAddUnavailable = confirmAddUnavailable;
window.removeUnavail = removeUnavail;
window.resetBookingRules = resetBookingRules;
window.switchAvailTab = switchAvailTab;
window.handlePendingNav = handlePendingNav;
window.renderAvailability = renderAvailability;
window.renderPricingTab = renderPricingTab;

window.renderOverlays = renderOverlays;
window.renderNotif = renderNotif;
window.renderToast = renderToast;

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
