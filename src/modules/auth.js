// Landing page, Email/Phone Login & Signup, OTP, Forgot Password, Profile & Photo Crop
import { state, DEFAULT_AVATAR_SVG } from '../state/store.js';
import { esc, showToast, openAuth, startOtpTimer, stopOtpTimer } from '../utils/helpers.js';

function handleEmailInput(val) {
  state.email = val;
  state.authError = '';
  const btn = document.getElementById('btn-email-continue');
  if (btn) {
    const active = val.trim().length > 0;
    btn.disabled = !active;
    btn.className = `mt-4 w-full py-2.5 rounded-lg text-sm font-medium transition ${active ? 'bg-[#18181b] hover:bg-zinc-800 text-white' : 'bg-zinc-200 text-zinc-400 cursor-not-allowed'}`;
  }
}

function submitEmail() {
  const val = state.email.trim();
  if (!val) return;
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val)) {
    state.authError = 'Please enter a valid email address.';
    window.render();
    return;
  }
  state.authError = '';
  state.password = '';
  state.showPass = false;
  state.authStep = val.toLowerCase().includes('new') ? 'password-signup' : 'password-login';
  window.render();
}

function handlePhoneInput(val) {
  state.phone = val;
  state.authError = '';
  const btn = document.getElementById('btn-phone-send');
  if (btn) {
    const active = val.trim().length > 0;
    btn.disabled = !active;
    btn.className = `mt-4 w-full py-2.5 rounded-lg text-sm font-medium transition ${active ? 'bg-[#18181b] hover:bg-zinc-800 text-white' : 'bg-zinc-200 text-zinc-400 cursor-not-allowed'}`;
  }
}

function submitPhone() {
  const digits = state.phone.replace(/\D/g, '');
  if (!state.phone.trim()) return;
  if (digits.length < 10) {
    state.authError = 'Please enter a valid mobile number.';
    window.render();
    return;
  }
  state.authError = '';
  state.otpDigits = ['', '', '', '', '', ''];
  state.authStep = 'otp';
  startOtpTimer();
  window.render();
}

function handlePasswordInput(val, mode) {
  state.password = val;
  state.authError = '';
  const btn = document.getElementById(mode === 'login' ? 'btn-login' : 'btn-signup');
  if (btn) {
    const active = val.length > 0;
    btn.disabled = !active;
    btn.className = `mt-4 w-full py-2.5 rounded-lg text-sm font-medium transition ${active ? 'bg-[#18181b] hover:bg-zinc-800 text-white' : 'bg-zinc-200 text-zinc-400 cursor-not-allowed'}`;
  }
}

function submitLogin() {
  if (!state.password) return;
  if (state.password.toLowerCase() === 'wrong') {
    state.authError = 'Incorrect password. Try again or reset it.';
    window.render();
    return;
  }
  state.authError = '';
  state.authStep = 'profile';
  window.render();
}

function submitSignup() {
  if (!state.password) return;
  const strong = state.password.length >= 8 && /[A-Za-z]/.test(state.password) && /\d/.test(state.password) && /[^A-Za-z0-9]/.test(state.password);
  if (!strong) {
    state.authError = 'Password must be 8+ characters and include a letter, a number, and a symbol.';
    window.render();
    return;
  }
  state.authError = '';
  state.authStep = 'profile';
  window.render();
}

function syncOtpUi() {
  const complete = state.otpDigits.every(Boolean);
  const btn = document.getElementById('btn-otp-verify');
  if (btn) {
    btn.disabled = !complete;
    btn.className = `mt-5 w-full py-2.5 rounded-lg text-sm font-medium transition ${complete ? 'bg-[#18181b] hover:bg-zinc-800 text-white' : 'bg-zinc-200 text-zinc-400 cursor-not-allowed'}`;
  }
  const errEl = document.getElementById('otp-error');
  if (errEl) {
    if (state.authError) {
      errEl.textContent = state.authError;
      errEl.classList.remove('hidden');
    } else {
      errEl.classList.add('hidden');
    }
  }
  for (let i = 0; i < 6; i++) {
    const el = document.getElementById(`otp-${i}`);
    if (el) {
      el.className = `w-full h-12 text-center text-lg font-semibold rounded-lg border ${state.authError ? 'border-red-500 text-red-600' : 'border-zinc-200 focus:border-zinc-900'} outline-none`;
    }
  }
}

function handleOtpInput(idx, val) {
  const digits = val.replace(/\D/g, '');
  state.authError = '';

  if (digits.length > 1) {
    // Handle paste or typing over an existing digit
    const start = idx;
    const chars = digits.slice(0, 6 - start).split('');
    chars.forEach((ch, offset) => {
      state.otpDigits[start + offset] = ch;
      const box = document.getElementById(`otp-${start + offset}`);
      if (box) box.value = ch;
    });
    const nextIdx = Math.min(start + chars.length, 5);
    syncOtpUi();
    const next = document.getElementById(`otp-${nextIdx}`);
    if (next) {
      next.focus();
      next.select();
    }
    return;
  }

  const clean = digits;
  state.otpDigits[idx] = clean;
  const cur = document.getElementById(`otp-${idx}`);
  if (cur) cur.value = clean;
  syncOtpUi();

  if (clean && idx < 5) {
    const next = document.getElementById(`otp-${idx + 1}`);
    if (next) {
      next.focus();
      next.select();
    }
  }
}

function handleOtpKeydown(idx, e) {
  if (e.key === 'Backspace' && !state.otpDigits[idx] && idx > 0) {
    const prev = document.getElementById(`otp-${idx - 1}`);
    if (prev) {
      prev.focus();
      prev.select();
    }
  } else if (e.key === 'Enter') {
    submitOtp();
  }
}

function submitOtp() {
  const code = state.otpDigits.join('');
  if (code.length < 6) return;
  if (code === '000000' || code === '123456') {
    state.authError = "That code didn't match. Try again.";
    syncOtpUi();
    const first = document.getElementById('otp-0');
    if (first) {
      first.focus();
      first.select();
    }
    return;
  }
  stopOtpTimer();
  state.authError = '';
  state.authStep = 'profile';
  window.render();
}

function updateProfileFields() {
  const preview = document.getElementById('live-uname');
  if (preview) preview.textContent = 'creators.app/' + (state.username.trim() || 'username');
  const btn = document.getElementById('btn-profile-continue');
  if (btn) {
    const fieldsFilled = !!(state.firstName.trim() && state.lastName.trim() && state.username.trim());
    btn.disabled = !fieldsFilled;
    btn.className = !fieldsFilled
      ? 'w-full py-2.5 rounded-lg text-sm font-medium transition bg-zinc-200 text-zinc-400 cursor-not-allowed'
      : state.profilePhoto
        ? 'w-full py-2.5 rounded-lg text-sm font-medium transition bg-[#5b3df5] hover:bg-[#4c2ee0] text-white'
        : state.profileError === 'photo-required'
          ? 'w-full py-2.5 rounded-lg text-sm font-medium transition bg-[#8b8d94] hover:bg-[#7b7d84] text-white'
          : 'w-full py-2.5 rounded-lg text-sm font-medium transition bg-[#18181b] hover:bg-zinc-800 text-white';
  }
}

function openCropPage() {
  state.profileError = '';
  if (!state.pendingPhoto) state.pendingPhoto = state.profilePhoto || DEFAULT_AVATAR_SVG;
  state.cropZoom = 1.15;
  state.authStep = 'crop';
  window.render();
}

function handleProfileFile(input) {
  const file = input.files && input.files[0];
  if (!file) return;
  if (file.size > 5 * 1024 * 1024) {
    state.profileError = 'too-large';
    state.authStep = 'profile';
    window.render();
    return;
  }
  const reader = new FileReader();
  reader.onload = (e) => {
    state.pendingPhoto = e.target.result;
    state.cropZoom = 1.15;
    state.profileError = '';
    state.authStep = 'crop';
    window.render();
  };
  reader.readAsDataURL(file);
}

function handleProfileContinue() {
  if (!state.firstName.trim() || !state.lastName.trim() || !state.username.trim()) return;
  if (!state.profilePhoto) {
    state.profileError = 'photo-required';
    window.render();
    return;
  }
  if (state.username.trim().toLowerCase() === 'taken') {
    state.profileError = 'taken';
    window.render();
    return;
  }
  state.profileError = '';
  state.authOpen = false;
  state.screen = 'website';
  window.render();
}

function saveCroppedPhoto() {
  state.profilePhoto = state.pendingPhoto || DEFAULT_AVATAR_SVG;
  state.profileError = '';
  state.authStep = 'profile';
  window.render();
}

function renderLanding() {
  return `
    <div class="min-h-screen bg-white flex flex-col relative ${state.authOpen ? 'overflow-hidden max-h-screen' : ''}">
      <header class="w-full max-w-6xl mx-auto px-6 py-4 flex items-center justify-between ${state.authOpen ? 'blur-[3px] opacity-60 pointer-events-none select-none' : ''}">
        <div class="w-24 h-7 rounded bg-zinc-200"></div>
        <nav class="hidden sm:flex items-center gap-8 text-sm text-zinc-500">
          <button type="button" onclick="openAuth('email')" class="hover:text-zinc-900">Nav 1</button>
          <button type="button" onclick="openAuth('email')" class="hover:text-zinc-900">Nav 2</button>
          <button type="button" onclick="openAuth('email')" class="hover:text-zinc-900">Nav 3</button>
          <button type="button" onclick="openAuth('email')" class="hover:text-zinc-900">Nav 4</button>
        </nav>
        <div class="flex items-center gap-4">
          <button type="button" onclick="openAuth('email')" class="text-sm font-medium text-zinc-700 hover:text-zinc-950">Sign In</button>
          <button type="button" onclick="openAuth('email')" class="px-4 py-2 rounded-lg bg-[#18181b] hover:bg-zinc-800 text-white text-sm font-medium transition">Join as a Creator</button>
        </div>
      </header>

      <main class="flex-1 w-full max-w-4xl mx-auto px-6 pt-16 pb-20 flex flex-col items-center text-center ${state.authOpen ? 'blur-[3px] opacity-55 pointer-events-none select-none' : ''}">
        <p class="text-[11px] font-medium tracking-[0.14em] text-zinc-400 uppercase mb-4">Placeholder Eyebrow Text</p>
        <h1 class="text-3xl sm:text-5xl font-bold tracking-tight text-zinc-900 max-w-2xl leading-[1.12]">Lo-Fi Dummy Headline Goes Here</h1>
        <p class="mt-5 text-sm sm:text-base text-zinc-500 max-w-lg leading-relaxed">
          Placeholder supporting copy for the dummy landing page. This text stands in for real messaging until content is finalized.
        </p>
        <div class="mt-7 flex flex-wrap items-center justify-center gap-3">
          <button type="button" onclick="openAuth('email')" class="px-5 py-2.5 rounded-lg bg-[#2f2f35] hover:bg-zinc-900 text-white text-sm font-medium transition">Get Started</button>
          <button type="button" onclick="openAuth('email')" class="px-5 py-2.5 rounded-lg border border-zinc-200 hover:bg-zinc-50 text-zinc-700 text-sm font-medium transition">Learn More</button>
        </div>
        <div class="mt-10 w-full h-64 sm:h-80 rounded-xl bg-zinc-200 flex items-center justify-center">
          <span class="text-xs font-medium tracking-widest text-zinc-500 uppercase">Image Placeholder</span>
        </div>
      </main>

      ${state.authOpen ? renderAuthModal() : ''}
    </div>
  `;
}

function renderAuthModal() {
  const s = state.authStep;
  const err = state.authError;
  let body = '';

  if (s === 'email') {
    const active = state.email.trim().length > 0;
    body = `
      <div class="flex justify-center mb-4">
        <div class="w-12 h-12 rounded-full checker-bg border border-zinc-200"></div>
      </div>
      <h2 class="text-xl font-bold text-center text-zinc-900">Welcome to Creators.app</h2>
      <p class="text-sm text-center text-zinc-500 mt-1 mb-6">Please sign in or sign up below.</p>
      <div class="flex items-center justify-between text-xs mb-1.5">
        <span class="font-medium text-zinc-700">Email</span>
        <button type="button" onclick="state.authStep='phone'; state.authError=''; window.render();" class="inline-flex items-center gap-1 text-zinc-500 hover:text-zinc-900 font-medium">
          <i data-lucide="smartphone" class="w-3.5 h-3.5"></i> Use Mobile Number
        </button>
      </div>
      <input type="email" value="${esc(state.email)}" oninput="handleEmailInput(this.value)"
        onkeydown="if(event.key==='Enter') submitEmail();"
        placeholder="you@example.com"
        class="w-full px-3.5 py-2.5 rounded-lg border ${err ? 'border-red-500' : 'border-zinc-200 focus:border-zinc-400'} text-sm outline-none transition" />
      ${err ? `<p class="mt-1.5 text-xs text-red-600 flex items-center gap-1"><i data-lucide="alert-triangle" class="w-3.5 h-3.5"></i>${esc(err)}</p>` : ''}
      <button type="button" id="btn-email-continue" ${active ? '' : 'disabled'} onclick="submitEmail()"
        class="mt-4 w-full py-2.5 rounded-lg text-sm font-medium transition ${active ? 'bg-[#18181b] hover:bg-zinc-800 text-white' : 'bg-zinc-200 text-zinc-400 cursor-not-allowed'}">
        Continue with Email
      </button>
      <div class="my-5 border-t border-zinc-100"></div>
      <button type="button" onclick="state.authStep='profile'; window.render();" class="w-full py-2.5 rounded-lg border border-zinc-200 hover:bg-zinc-50 text-sm font-medium text-zinc-800 flex items-center justify-center gap-2 transition">
        <svg class="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
          <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17z"/>
          <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24z"/>
          <path fill="#FBBC05" d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14z"/>
          <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96z"/>
        </svg> Sign in with Google
      </button>
      <button type="button" onclick="state.authStep='profile'; window.render();" class="mt-2.5 w-full py-2.5 rounded-lg border border-zinc-200 hover:bg-zinc-50 text-sm font-medium text-zinc-800 flex items-center justify-center gap-2 transition">
        <svg class="w-4 h-4 shrink-0 fill-current" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M17.05 20.28c-.98.95-2.05.8-3.08.35-1.09-.46-2.09-.48-3.24 0-1.44.62-2.2.44-3.06-.35C2.79 15.25 3.51 7.59 9.05 7.31c1.35.07 2.29.74 3.08.8 1.18-.24 2.31-.93 3.57-.84 1.51.12 2.65.72 3.4 1.8-3.12 1.87-2.38 5.98.48 7.13-.57 1.5-1.31 2.99-2.54 4.09zM12.03 7.25c-.15-2.23 1.66-4.07 3.74-4.25.29 2.58-2.34 4.5-3.74 4.25z"/>
        </svg> Sign in with Apple
      </button>
    `;
  } else if (s === 'phone') {
    const active = state.phone.trim().length > 0;
    body = `
      <div class="flex justify-center mb-4">
        <div class="w-12 h-12 rounded-full checker-bg border border-zinc-200"></div>
      </div>
      <h2 class="text-xl font-bold text-center text-zinc-900">Welcome to Creators.app</h2>
      <p class="text-sm text-center text-zinc-500 mt-1 mb-6">Please sign in or sign up below.</p>
      <div class="flex items-center justify-between text-xs mb-1.5">
        <span class="font-medium text-zinc-700">Mobile number</span>
        <button type="button" onclick="state.authStep='email'; state.authError=''; window.render();" class="inline-flex items-center gap-1 text-zinc-500 hover:text-zinc-900 font-medium">
          <i data-lucide="mail" class="w-3.5 h-3.5"></i> Use Email
        </button>
      </div>
      <input type="tel" value="${esc(state.phone)}" oninput="handlePhoneInput(this.value)"
        onkeydown="if(event.key==='Enter') submitPhone();"
        placeholder="+91 00000 00000"
        class="w-full px-3.5 py-2.5 rounded-lg border ${err ? 'border-red-500' : 'border-zinc-200 focus:border-zinc-400'} text-sm outline-none transition" />
      ${err ? `<p class="mt-1.5 text-xs text-red-600 flex items-center gap-1"><i data-lucide="alert-triangle" class="w-3.5 h-3.5"></i>${esc(err)}</p>` : ''}
      <button type="button" id="btn-phone-send" ${active ? '' : 'disabled'} onclick="submitPhone()"
        class="mt-4 w-full py-2.5 rounded-lg text-sm font-medium transition ${active ? 'bg-[#18181b] hover:bg-zinc-800 text-white' : 'bg-zinc-200 text-zinc-400 cursor-not-allowed'}">
        Send Code
      </button>
    `;
  } else if (s === 'password-login') {
    const displayEmail = state.email || 'aanya@example.com';
    const active = state.password.length > 0;
    body = `
      <div class="flex items-center gap-2 mb-5">
        <button type="button" onclick="state.authStep='email'; state.authError=''; window.render();" class="p-1 rounded hover:bg-zinc-100 text-zinc-600"><i data-lucide="arrow-left" class="w-4 h-4"></i></button>
        <div class="inline-flex items-center gap-2 bg-zinc-100 px-3 py-1 rounded-full text-xs text-zinc-700">
          <span>${esc(displayEmail)}</span>
          <button type="button" onclick="state.authStep='email'; window.render();" class="font-semibold text-zinc-900 hover:underline">Edit</button>
        </div>
      </div>
      <h2 class="text-xl font-bold text-zinc-900">Enter your password</h2>
      <p class="text-sm text-zinc-500 mt-1 mb-5">Welcome back! Enter your password to continue.</p>
      <div class="relative">
        <input type="${state.showPass ? 'text' : 'password'}" value="${esc(state.password)}"
          oninput="handlePasswordInput(this.value, 'login')"
          onkeydown="if(event.key==='Enter') submitLogin();"
          placeholder="Enter password"
          class="w-full px-3.5 py-2.5 pr-10 rounded-lg border ${err ? 'border-red-500' : 'border-zinc-200 focus:border-zinc-400'} text-sm outline-none" />
        <button type="button" onclick="state.showPass=!state.showPass; window.render();" class="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-700">
          <i data-lucide="${state.showPass ? 'eye-off' : 'eye'}" class="w-4 h-4"></i>
        </button>
      </div>
      ${err ? `<p class="mt-1.5 text-xs text-red-600 flex items-center gap-1"><i data-lucide="alert-triangle" class="w-3.5 h-3.5"></i>${esc(err)}</p>` : ''}
      <div class="flex justify-end mt-2">
        <button type="button" onclick="state.authStep='forgot'; state.authError=''; window.render();" class="text-xs font-medium text-zinc-600 hover:text-zinc-900">Forgot password?</button>
      </div>
      <button type="button" id="btn-login" ${active ? '' : 'disabled'} onclick="submitLogin()"
        class="mt-4 w-full py-2.5 rounded-lg text-sm font-medium transition ${active ? 'bg-[#18181b] hover:bg-zinc-800 text-white' : 'bg-zinc-200 text-zinc-400 cursor-not-allowed'}">
        Log In
      </button>
    `;
  } else if (s === 'password-signup') {
    const displayEmail = state.email || 'new.creator@example.com';
    const active = state.password.length > 0 && !err;
    body = `
      <div class="flex items-center gap-2 mb-5">
        <button type="button" onclick="state.authStep='email'; state.authError=''; window.render();" class="p-1 rounded hover:bg-zinc-100 text-zinc-600"><i data-lucide="arrow-left" class="w-4 h-4"></i></button>
        <div class="inline-flex items-center gap-2 bg-zinc-100 px-3 py-1 rounded-full text-xs text-zinc-700">
          <span>${esc(displayEmail)}</span>
          <button type="button" onclick="state.authStep='email'; window.render();" class="font-semibold text-zinc-900 hover:underline">Edit</button>
        </div>
      </div>
      <h2 class="text-xl font-bold text-zinc-900">Create a password</h2>
      <p class="text-sm text-zinc-500 mt-1 mb-5">You're creating a new Creators.app account.</p>
      <div class="relative">
        <input type="${state.showPass ? 'text' : 'password'}" value="${esc(state.password)}"
          oninput="handlePasswordInput(this.value, 'signup')"
          onkeydown="if(event.key==='Enter') submitSignup();"
          placeholder="Create password"
          class="w-full px-3.5 py-2.5 pr-10 rounded-lg border ${err ? 'border-red-500' : 'border-zinc-200 focus:border-zinc-400'} text-sm outline-none" />
        <button type="button" onclick="state.showPass=!state.showPass; window.render();" class="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-700">
          <i data-lucide="${state.showPass ? 'eye-off' : 'eye'}" class="w-4 h-4"></i>
        </button>
      </div>
      ${err
        ? `<p class="mt-1.5 text-xs text-red-600 flex items-start gap-1"><i data-lucide="alert-triangle" class="w-3.5 h-3.5 shrink-0 mt-0.5"></i><span>${esc(err)}</span></p>`
        : `<p class="mt-2 text-xs text-zinc-400">Use 8+ characters with a mix of letters, numbers & symbols.</p>`}
      <button type="button" id="btn-signup" ${active ? '' : 'disabled'} onclick="submitSignup()"
        class="mt-4 w-full py-2.5 rounded-lg text-sm font-medium transition ${active ? 'bg-[#18181b] hover:bg-zinc-800 text-white' : 'bg-zinc-200 text-zinc-400 cursor-not-allowed'}">
        Create Account
      </button>
    `;
  } else if (s === 'otp') {
    const displayPhone = state.phone || '+91 98765 43210';
    const complete = state.otpDigits.every(Boolean);
    body = `
      <button type="button" onclick="stopOtpTimer(); state.authStep='phone'; window.render();" class="p-1 mb-4 rounded hover:bg-zinc-100 text-zinc-600"><i data-lucide="arrow-left" class="w-4 h-4"></i></button>
      <h2 class="text-xl font-bold text-zinc-900">Enter verification code</h2>
      <p class="text-sm text-zinc-500 mt-1 mb-5">We sent a 6-digit code to ${esc(displayPhone)}.</p>
      <div class="grid grid-cols-6 gap-2">
        ${state.otpDigits.map((d, i) => `
          <input id="otp-${i}" type="text" inputmode="numeric" value="${esc(d)}"
            onfocus="this.select()"
            oninput="handleOtpInput(${i}, this.value)"
            onkeydown="handleOtpKeydown(${i}, event)"
            class="w-full h-12 text-center text-lg font-semibold rounded-lg border ${err ? 'border-red-500 text-red-600' : 'border-zinc-200 focus:border-zinc-900'} outline-none" />
        `).join('')}
      </div>
      <p id="otp-error" class="mt-2 text-xs text-red-600 ${err ? '' : 'hidden'}">${esc(err)}</p>
      <p class="mt-3 text-xs text-zinc-500">
        Didn't get a code?
        <button type="button" id="otp-timer-btn" onclick="if(state.otpTimer===0) startOtpTimer();" class="font-medium text-zinc-800 hover:underline">
          ${state.otpTimer > 0 ? `Resend in 00:${String(state.otpTimer).padStart(2, '0')}` : 'Resend code'}
        </button>
      </p>
      <button type="button" id="btn-otp-verify" ${complete ? '' : 'disabled'} onclick="submitOtp()"
        class="mt-5 w-full py-2.5 rounded-lg text-sm font-medium transition ${complete ? 'bg-[#18181b] hover:bg-zinc-800 text-white' : 'bg-zinc-200 text-zinc-400 cursor-not-allowed'}">
        Verify
      </button>
    `;
  } else if (s === 'forgot') {
    const displayEmail = state.email || 'aanya@example.com';
    body = `
      <div class="flex items-center gap-2 mb-5">
        <button type="button" onclick="state.authStep='password-login'; window.render();" class="p-1 rounded hover:bg-zinc-100 text-zinc-600"><i data-lucide="arrow-left" class="w-4 h-4"></i></button>
        <div class="inline-flex items-center gap-2 bg-zinc-100 px-3 py-1 rounded-full text-xs text-zinc-700">
          <span>${esc(displayEmail)}</span>
          <button type="button" onclick="state.authStep='email'; window.render();" class="font-semibold text-zinc-900">Edit</button>
        </div>
      </div>
      <h2 class="text-xl font-bold text-zinc-900">Reset your password</h2>
      <p class="text-sm text-zinc-500 mt-1 mb-6">We'll send a reset link to the email above.</p>
      <button type="button" onclick="state.authStep='check-inbox'; window.render();" class="w-full py-2.5 rounded-lg bg-[#18181b] hover:bg-zinc-800 text-white text-sm font-medium transition">Send Reset Link</button>
    `;
  } else if (s === 'check-inbox') {
    const displayEmail = state.email || 'aanya@example.com';
    body = `
      <div class="flex items-center gap-2 mb-5">
        <button type="button" onclick="state.authStep='forgot'; window.render();" class="p-1 rounded hover:bg-zinc-100 text-zinc-600"><i data-lucide="arrow-left" class="w-4 h-4"></i></button>
        <div class="inline-flex items-center gap-2 bg-zinc-100 px-3 py-1 rounded-full text-xs text-zinc-700">
          <span>${esc(displayEmail)}</span>
        </div>
      </div>
      <h2 class="text-xl font-bold text-zinc-900">Check your inbox</h2>
      <p class="text-sm text-zinc-500 mt-1 mb-6">We've sent a password reset link to <span class="font-medium text-zinc-800">${esc(displayEmail)}</span>.</p>
      <button type="button" onclick="state.authStep='password-login'; window.render();" class="w-full py-2.5 rounded-lg bg-[#18181b] hover:bg-zinc-800 text-white text-sm font-medium transition">Back to Log In</button>
      <p class="mt-3 text-xs text-center text-zinc-500">Didn't get it? <button type="button" onclick="showToast('Reset link resent')" class="font-medium text-zinc-900 hover:underline">Resend link</button></p>
    `;
  } else if (s === 'profile') {
    const pErr = state.profileError;
    const ready = !!(state.firstName.trim() && state.lastName.trim() && state.username.trim());
    const uname = state.username.trim() || 'username';
    const btnClass = !ready
      ? 'bg-zinc-200 text-zinc-400 cursor-not-allowed'
      : state.profilePhoto
        ? 'bg-[#5b3df5] hover:bg-[#4c2ee0] text-white'
        : pErr === 'photo-required'
          ? 'bg-[#8b8d94] hover:bg-[#7b7d84] text-white'
          : 'bg-[#18181b] hover:bg-zinc-800 text-white';

    body = `
      <h2 class="text-xl font-bold text-center text-zinc-900">Complete your profile</h2>
      <p class="text-sm text-center text-zinc-500 mt-1 mb-5">This is how fans will see you.</p>
      <div class="flex flex-col items-center mb-5">
        <button type="button" onclick="openCropPage()" class="relative group focus:outline-none">
          <div class="w-20 h-20 rounded-full overflow-hidden flex items-center justify-center bg-zinc-200 ${(pErr==='too-large' || pErr==='photo-required') ? 'ring-2 ring-[#dc2626]' : ''}">
            ${state.profilePhoto
              ? `<img src="${state.profilePhoto}" class="w-full h-full object-cover" alt="Profile avatar" />`
              : `<i data-lucide="user" class="w-9 h-9 text-zinc-500"></i>`}
          </div>
          <span class="absolute bottom-0 right-0 w-6 h-6 rounded-full bg-[#18181b] text-white flex items-center justify-center text-xs border-2 border-white">+</span>
        </button>
        ${state.profilePhoto ? `<button type="button" onclick="openCropPage()" class="mt-2 text-xs font-medium text-zinc-700 underline">Replace Photo</button>` : ''}
        ${pErr==='too-large' ? `<p class="mt-2 text-xs text-red-600 text-center flex items-center gap-1"><i data-lucide="alert-triangle" class="w-3.5 h-3.5 shrink-0"></i>This file is too large. Please use a PNG or JPG under 5MB.</p>` : ''}
        ${pErr==='photo-required' ? `<p class="mt-3 text-xs text-[#b91c1c] text-center flex items-center gap-1.5"><i data-lucide="alert-triangle" class="w-3.5 h-3.5 shrink-0"></i>A profile photo is required</p>` : ''}
      </div>
      <div class="grid grid-cols-2 gap-3 mb-3">
        <div>
          <label class="block text-xs font-medium text-zinc-700 mb-1">First Name</label>
          <input type="text" value="${esc(state.firstName)}" oninput="state.firstName=this.value; updateProfileFields();" placeholder="First name"
            class="w-full px-3 py-2 rounded-lg border border-zinc-200 text-sm outline-none focus:border-zinc-400" />
        </div>
        <div>
          <label class="block text-xs font-medium text-zinc-700 mb-1">Last Name</label>
          <input type="text" value="${esc(state.lastName)}" oninput="state.lastName=this.value; updateProfileFields();" placeholder="Last name"
            class="w-full px-3 py-2 rounded-lg border border-zinc-200 text-sm outline-none focus:border-zinc-400" />
        </div>
      </div>
      <div>
        <label class="block text-xs font-medium text-zinc-700 mb-1">Username</label>
        <input type="text" value="${esc(state.username)}" oninput="state.username=this.value; state.profileError=''; updateProfileFields();" placeholder="Choose a username"
          class="w-full px-3 py-2 rounded-lg border ${pErr==='taken' ? 'border-red-500' : 'border-zinc-200 focus:border-zinc-400'} text-sm outline-none" />
        ${pErr==='taken' ? `
          <p class="mt-1.5 text-xs text-red-600 flex items-center gap-1"><i data-lucide="alert-triangle" class="w-3.5 h-3.5"></i>This username is already taken.</p>
          <div class="mt-2 flex items-center gap-1.5 flex-wrap text-xs text-zinc-500">
            <span>Try:</span>
            ${['aanya.kapoor','aanya_k','itsaanya'].map(c => `<button type="button" onclick="state.username='${c}'; state.profileError=''; window.render();" class="px-2 py-0.5 rounded-full bg-zinc-100 hover:bg-zinc-200 text-zinc-800">${c}</button>`).join('')}
          </div>
        ` : ''}
      </div>
      <p id="live-uname" class="text-xs text-center text-zinc-400 mt-4 mb-4">creators.app/${esc(uname)}</p>
      <button type="button" id="btn-profile-continue" ${ready ? '' : 'disabled'} onclick="handleProfileContinue()"
        class="w-full py-2.5 rounded-lg text-sm font-medium transition ${btnClass}">
        Continue
      </button>
    `;
  } else if (s === 'crop') {
    body = `
      <h2 class="text-xl font-bold text-center text-zinc-900">Crop your photo</h2>
      <p class="text-xs text-center text-zinc-500 mt-1 mb-5">For best results, use a PNG or JPG image at least 300 × 300px.</p>
      <div class="w-full aspect-square max-w-[260px] mx-auto rounded-xl bg-zinc-900 relative overflow-hidden flex items-center justify-center">
        <img id="crop-preview-img" src="${state.pendingPhoto || DEFAULT_AVATAR_SVG}" style="transform:scale(${state.cropZoom})" class="w-full h-full object-cover transition-transform" alt="Crop preview" />
        <div class="absolute inset-0 pointer-events-none" style="background: radial-gradient(circle 106px at center, transparent 105px, rgba(0,0,0,0.45) 106px);"></div>
        <div class="absolute w-[212px] h-[212px] rounded-full border-2 border-white/90 pointer-events-none"></div>
      </div>
      <div class="mt-4 flex items-center gap-3 px-1">
        <i data-lucide="image" class="w-3.5 h-3.5 text-zinc-400"></i>
        <input type="range" min="1" max="2.4" step="0.05" value="${state.cropZoom}"
          oninput="state.cropZoom=this.value; document.getElementById('crop-preview-img').style.transform='scale('+this.value+')';"
          class="flex-1 accent-zinc-900" />
        <i data-lucide="image" class="w-5 h-5 text-zinc-600"></i>
      </div>
      <div class="mt-2 text-center">
        <label class="text-xs font-medium text-zinc-500 hover:text-zinc-900 underline cursor-pointer">
          <input type="file" accept="image/png,image/jpeg" class="hidden" onchange="handleProfileFile(this)" />
          Choose a different photo
        </label>
      </div>
      <div class="mt-5 grid grid-cols-2 gap-3">
        <button type="button" onclick="state.authStep='profile'; window.render();" class="py-2.5 rounded-lg border border-zinc-200 hover:bg-zinc-50 text-sm font-medium text-zinc-700">Cancel</button>
        <button type="button" onclick="saveCroppedPhoto()" class="py-2.5 rounded-lg bg-[#18181b] hover:bg-zinc-800 text-white text-sm font-medium">Save Photo</button>
      </div>
    `;
  }

  return `
    <div class="fixed inset-0 z-40 flex items-center justify-center p-4 bg-black/10">
      <div class="bg-white rounded-2xl shadow-[0_20px_50px_rgba(0,0,0,0.08)] border border-zinc-200/80 w-full max-w-[390px] p-6 sm:p-7 relative anim-pop">
        ${body}
      </div>
    </div>
  `;
}

export {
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
};
