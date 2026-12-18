// Shared UI helpers: escaping, clipboard, toasts, call alerts, navigation, OTP timer
import { state } from '../state/store.js';

function esc(s) {
  return String(s ?? '')
    .replace(/&/g, '&amp;').replace(/</g, '&lt;')
    .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function copyText(text, label) {
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).catch(() => fallbackCopy(text));
  } else {
    fallbackCopy(text);
  }
  showToast(label || 'Copied to clipboard');
}

function fallbackCopy(text) {
  try {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    document.execCommand('copy');
    document.body.removeChild(ta);
  } catch (e) {}
}

let toastTimer = null;
function showToast(text, undoFn = null, isGreen = false) {
  state.activeToast = { text, hasUndo: !!undoFn, isGreen };
  window._lastToastUndo = undoFn;
  window.renderToast();
  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { state.activeToast = null; window.renderToast(); }, 4200);
}

function triggerToastUndo() {
  if (window._lastToastUndo) {
    const fn = window._lastToastUndo;
    window._lastToastUndo = null;
    fn();
  }
  state.activeToast = null;
  window.renderToast();
}

function showCallNotif(kind) { state.activeNotif = kind; window.renderNotif(); }
function dismissNotif() { state.activeNotif = null; window.renderNotif(); }

function cycleCallWindow() {
  const order = ['later', 'soon', 'live'];
  state.callWindow = order[(order.indexOf(state.callWindow) + 1) % order.length];
  window.render();
}

function openAuth(step = 'email') {
  state.screen = 'landing';
  state.authOpen = true;
  state.authStep = step;
  state.authError = '';
  state.profileError = '';
  window.render();
}

function enterApp(page = 'bookings-intro') {
  if (state.screen === 'app' && state.appPage === 'availability' && state.availDirty && page !== 'availability') {
    state.pendingNav = { type: 'page', target: page };
    window.renderOverlays();
    return;
  }
  state.screen = 'app';
  state.authOpen = false;
  state.appPage = page;
  state.sidebarOpen = false;
  state.copyPopoverDay = null;
  state.addingSlotDay = null;
  window.render();
}

function startOtpTimer() {
  stopOtpTimer();
  state.otpTimer = 30;
  state.otpInterval = setInterval(() => {
    if (state.otpTimer > 0) {
      state.otpTimer--;
      const el = document.getElementById('otp-timer-btn');
      if (el) el.textContent = state.otpTimer > 0
        ? `Resend in 00:${String(state.otpTimer).padStart(2, '0')}`
        : 'Resend code';
    } else {
      stopOtpTimer();
    }
  }, 1000);
}

function stopOtpTimer() {
  if (state.otpInterval) { clearInterval(state.otpInterval); state.otpInterval = null; }
}

export {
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
};
