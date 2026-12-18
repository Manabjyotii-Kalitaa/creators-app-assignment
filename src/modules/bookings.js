// App shell, Home alert testers, Bookings intro (C0), and Dashboard (C1/C48/C50/C49)
import { state, DEFAULT_AVATAR_SVG } from '../state/store.js';
import { esc, showToast, copyText, cycleCallWindow, enterApp } from '../utils/helpers.js';
import { renderAvailability, renderPricingTab } from './availability.js';

function acceptRequest(id) {
  const req = state.requests.find(r => r.id === id);
  if (!req) return;
  state.requests = state.requests.filter(r => r.id !== id);
  state.upcoming.push({
    id: 'up-' + Date.now(),
    dayTop: req.date.split(',')[0].toUpperCase(),
    dayNum: req.date.match(/\d+/)?.[0] || '8',
    name: req.name,
    initial: req.initial,
    time: req.date.split('·')[1]?.trim() || '4:00 – 4:30 PM',
    type: req.type,
    duration: req.duration,
    price: req.price,
    active: false
  });
  state.selectedRequestId = null;
  showToast(`Accepted ${req.name}'s booking request`, null, true);
  window.render();
}

function openDeclineModal(id) {
  state.declineModalReqId = id;
  state.selectedRequestId = null;
  state.declineReason = "I'm not available then";
  state.declineMessage = '';
  state.declineSendLink = true;
  window.renderOverlays();
}

function confirmDecline() {
  const req = state.requests.find(r => r.id === state.declineModalReqId);
  if (!req) return;
  state.requests = state.requests.filter(r => r.id !== req.id);
  state.declineModalReqId = null;
  state.showStatsRight = true;
  const firstName = req.name.split(' ')[0];
  showToast(`Request declined · ${firstName} is refunded ₹${req.price.toLocaleString('en-IN')}`, () => {
    state.requests.unshift(req);
    window.render();
  }, true);
  window.render();
}

function cancelAllUpcoming() {
  const count = state.upcoming.length;
  if (count === 0) return;
  const backup = [...state.upcoming];
  state.upcoming = [];
  state.showMoreMenu = false;
  showToast(`Cancelled ${count} upcoming calls`, () => {
    state.upcoming = backup;
    window.render();
  }, true);
  window.render();
}

function renderAppShell() {
  const displayUname = state.username.trim() || 'aanya';
  const isBookingsActive = ['bookings-intro', 'bookings', 'availability', 'pricing'].includes(state.appPage);
  let mainContent = '';
  if (state.appPage === 'home') mainContent = renderHome();
  else if (state.appPage === 'bookings-intro') mainContent = renderBookingsIntro();
  else if (state.appPage === 'bookings') mainContent = renderBookingsDashboard();
  else if (state.appPage === 'availability') mainContent = renderAvailability();
  else if (state.appPage === 'pricing') mainContent = renderPricingTab();

  const navItem = (label, icon, active, badge, onClick) => `
    <button type="button" onclick="${onClick}" class="w-full flex items-center justify-between px-3 py-2 rounded-lg text-sm transition ${active ? 'bg-zinc-100 text-zinc-900 font-medium' : 'text-zinc-600 hover:bg-zinc-50 hover:text-zinc-900'}">
      <span class="flex items-center gap-2.5"><i data-lucide="${icon}" class="w-4 h-4 ${active ? 'text-zinc-900' : 'text-zinc-400'}"></i>${label}</span>
      ${badge ? `<span class="w-5 h-5 rounded-full bg-red-500 text-white text-[10px] font-semibold flex items-center justify-center">${badge}</span>` : ''}
    </button>
  `;

  return `
    <div class="flex-1 flex min-h-screen bg-[#f8f9fb] relative">
      ${state.sidebarOpen ? `<div class="fixed inset-0 bg-black/30 z-30 lg:hidden" onclick="state.sidebarOpen=false; window.render();"></div>` : ''}

      <aside class="${state.sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'} fixed lg:sticky top-0 left-0 z-40 w-[236px] h-screen bg-white border-r border-zinc-200/80 flex flex-col px-3 py-4 transition-transform shrink-0">
        <div class="flex items-center gap-2.5 px-2 mb-5">
          <div class="w-6 h-6 rounded bg-[#18181b]"></div>
          <span class="font-bold text-sm text-zinc-900">Creators.app</span>
        </div>

        <div class="px-2 mb-4">
          <p class="text-[10px] font-semibold tracking-wider text-zinc-400 uppercase mb-1.5">Your Website</p>
          <button type="button" onclick="state.screen='website'; window.render();" class="w-full flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-full border border-zinc-200 bg-zinc-50 hover:bg-zinc-100 text-xs transition">
            <span class="flex items-center gap-2 truncate">
              <span class="w-5 h-5 rounded-full bg-[#18181b] text-white text-[9px] font-semibold flex items-center justify-center shrink-0">AK</span>
              <span class="truncate font-medium text-zinc-800">creators.app/${esc(displayUname)}</span>
            </span>
            <i data-lucide="chevron-right" class="w-3.5 h-3.5 text-zinc-400 shrink-0"></i>
          </button>
        </div>

        <div class="flex-1 overflow-y-auto space-y-4">
          <div>
            <p class="px-3 text-[10px] font-semibold tracking-wider text-zinc-400 uppercase mb-1">Overview</p>
            ${navItem('Home', 'home', state.appPage === 'home', null, "enterApp('home')")}
            ${navItem('Bookings', 'calendar', isBookingsActive, null, "enterApp('bookings')")}
            ${navItem('Messages', 'message-circle', false, null, "showToast('Messages — demo only')")}
            ${navItem('Analytics', 'bar-chart-2', false, null, "showToast('Analytics — demo only')")}
          </div>
          <div>
            <p class="px-3 text-[10px] font-semibold tracking-wider text-zinc-400 uppercase mb-1">Main</p>
            ${navItem('Brands & Work', 'gem', false, 3, "showToast('Brands & Work — 3 active inquiries')")}
            ${navItem('DM Automation', 'zap', false, null, "showToast('DM Automation — demo only')")}
            ${navItem('Scheduling Posts', 'layout-grid', false, null, "showToast('Scheduling Posts — demo only')")}
          </div>
          <div>
            <p class="px-3 text-[10px] font-semibold tracking-wider text-zinc-400 uppercase mb-1">More</p>
            ${navItem('Wallet & Earnings', 'wallet', false, null, "showToast('Earned ₹24,300 this month')")}
            ${navItem('Learn & Earn', 'book-open', false, null, "showToast('Learn & Earn — demo only')")}
          </div>
        </div>

        <button type="button" onclick="openAuth('email')" class="mt-3 w-full flex items-center justify-between gap-2 p-2 rounded-xl border border-zinc-200 hover:bg-zinc-50 text-left transition">
          <div class="flex items-center gap-2.5 min-w-0">
            <div class="w-8 h-8 rounded-full bg-[#18181b] text-white text-xs font-semibold flex items-center justify-center shrink-0">KD</div>
            <div class="min-w-0">
              <p class="text-xs font-semibold text-zinc-900 truncate">Karina Dang</p>
              <p class="text-[10px] text-zinc-400 truncate">karinadang.design@gmai...</p>
            </div>
          </div>
          <i data-lucide="chevrons-up-down" class="w-3.5 h-3.5 text-zinc-400 shrink-0"></i>
        </button>
      </aside>

      <div class="flex-1 flex flex-col min-w-0">
        <div class="lg:hidden flex items-center justify-between px-4 py-3 bg-white border-b border-zinc-200">
          <button type="button" onclick="state.sidebarOpen=true; window.render();" class="p-1.5 rounded-lg hover:bg-zinc-100"><i data-lucide="menu" class="w-5 h-5"></i></button>
          <span class="font-bold text-sm">Creators.app</span>
          <div class="w-8"></div>
        </div>
        <main class="flex-1 p-4 sm:p-7 max-w-[1160px] w-full mx-auto">
          ${mainContent}
        </main>
      </div>
    </div>
  `;
}

function renderHome() {
  return `
    <div>
      <div class="flex flex-wrap items-center justify-between gap-3 mb-6">
        <div>
          <h1 class="text-2xl font-bold text-zinc-900">Good afternoon, ${esc(state.firstName.trim() || 'Aanya')}</h1>
          <p class="text-sm text-zinc-500 mt-0.5">Here's what's happening with your page today.</p>
        </div>
        <div class="flex items-center gap-2">
          <button type="button" onclick="showCallNotif('upcoming')" class="px-3 py-1.5 rounded-lg border border-zinc-200 bg-white hover:bg-zinc-50 text-xs font-medium text-zinc-700">Test 10m alert</button>
          <button type="button" onclick="showCallNotif('live')" class="px-3 py-1.5 rounded-lg border border-red-200 bg-red-50 hover:bg-red-100 text-xs font-medium text-red-700">Test live alert</button>
        </div>
      </div>
      <div class="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-5">
        ${[1,2,3,4].map(() => `
          <div class="bg-white border border-zinc-200/80 rounded-xl p-4 h-24 flex flex-col justify-between">
            <div class="w-24 h-2.5 bg-zinc-200 rounded"></div>
            <div class="w-16 h-4 bg-zinc-200 rounded"></div>
          </div>
        `).join('')}
      </div>
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-4">
        ${[1,2].map(() => `
          <div class="bg-white border border-zinc-200/80 rounded-xl p-5 h-64 space-y-3">
            <div class="w-2/3 h-3 bg-zinc-200 rounded"></div>
            <div class="w-full h-2.5 bg-zinc-100 rounded"></div>
            <div class="w-5/6 h-2.5 bg-zinc-100 rounded"></div>
            <div class="w-4/6 h-2.5 bg-zinc-100 rounded"></div>
          </div>
        `).join('')}
      </div>
    </div>
  `;
}

function renderBookingsIntro() {
  return `
    <div>
      <div class="flex flex-wrap items-start justify-between gap-3 mb-5">
        <div>
          <h1 class="text-2xl font-bold text-zinc-900">Bookings</h1>
          <p class="text-sm text-zinc-500 mt-0.5">Get booked for 1:1 calls by fans and brands.</p>
        </div>
        <button type="button" onclick="enterApp('bookings')" class="px-3.5 py-2 rounded-lg border border-zinc-200 bg-white hover:bg-zinc-50 text-xs font-medium text-zinc-700">View Bookings Dashboard ›</button>
      </div>

      <div class="concentric rounded-2xl p-7 sm:p-10 text-white grid grid-cols-1 md:grid-cols-12 gap-8 items-center overflow-hidden relative mb-6">
        <div class="md:col-span-7 relative z-10">
          <p class="text-[11px] font-semibold tracking-[0.14em] text-zinc-400 uppercase mb-3">Bookings · 1:1 Calls</p>
          <h2 class="text-2xl sm:text-4xl font-bold leading-[1.15] tracking-tight">Get paid for your time,<br/>and let brands come to you</h2>
          <p class="mt-4 text-sm text-zinc-300 max-w-md leading-relaxed">
            Fans book paid video or voice calls with you. Brands book calls to talk collabs. You set the hours and prices — and approve every request.
          </p>
          <button type="button" onclick="enterApp('availability')" class="mt-6 inline-flex items-center gap-1.5 px-5 py-2.5 rounded-lg bg-white hover:bg-zinc-100 text-zinc-900 text-sm font-semibold transition">
            Set up bookings <i data-lucide="arrow-up-right" class="w-4 h-4"></i>
          </button>
          <p class="mt-3 text-xs text-zinc-400">Takes about 3 minutes. Nothing goes live until you share your link.</p>
        </div>
        <div class="md:col-span-5 relative z-10 flex flex-col items-center md:items-end gap-3">
          <div class="bg-white text-zinc-900 rounded-xl p-4 shadow-2xl w-full max-w-[280px] rotate-[1.5deg]">
            <div class="flex items-start justify-between gap-2 mb-3">
              <div class="flex items-center gap-2">
                <div class="w-7 h-7 rounded-full bg-zinc-100 text-[10px] font-semibold flex items-center justify-center">P</div>
                <div>
                  <p class="text-xs font-semibold leading-tight">Priya Sharma</p>
                  <p class="text-[10px] text-zinc-500">Video · 30 min · Thu 4:00 PM</p>
                </div>
              </div>
              <span class="text-xs font-bold">₹1,500</span>
            </div>
            <div class="grid grid-cols-2 gap-2">
              <button type="button" onclick="enterApp('bookings')" class="py-1.5 rounded-lg border border-zinc-200 text-xs font-medium text-zinc-700 hover:bg-zinc-50">Decline</button>
              <button type="button" onclick="enterApp('bookings')" class="py-1.5 rounded-lg bg-[#18181b] text-xs font-medium text-white hover:bg-zinc-800">Accept</button>
            </div>
          </div>
          <div class="inline-flex items-center gap-1.5 bg-white text-zinc-900 rounded-full px-3 py-1 text-[11px] font-medium shadow">
            <i data-lucide="sparkles" class="w-3 h-3 text-zinc-500"></i> Nike wants a collab call
          </div>
        </div>
      </div>

      <div class="bg-white border border-zinc-200/80 rounded-2xl p-5">
        <div class="flex items-center justify-between text-[11px] font-semibold text-zinc-400 uppercase tracking-wider mb-4">
          <span>Get started · 2 steps · 2 s optional</span>
          <span class="font-medium normal-case tracking-normal text-zinc-500">0 of 2 done</span>
        </div>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div class="border border-zinc-200 rounded-xl p-5 flex flex-col justify-between">
            <div>
              <span class="inline-flex w-6 h-6 items-center justify-center rounded-md bg-zinc-100 text-xs font-semibold text-zinc-700 mb-3">1</span>
              <h3 class="text-sm font-bold text-zinc-900">Set your hours & prices</h3>
              <p class="text-xs text-zinc-500 mt-1">Pick when people can book you and what each call costs — all on one page.</p>
            </div>
            <button type="button" onclick="enterApp('availability')" class="mt-4 self-start inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#18181b] hover:bg-zinc-800 text-white text-xs font-medium transition">
              <i data-lucide="calendar" class="w-3.5 h-3.5"></i> Set hours & prices
            </button>
          </div>
          <div class="border border-zinc-200 rounded-xl p-5">
            <span class="inline-flex w-6 h-6 items-center justify-center rounded-md bg-zinc-100 text-xs font-semibold text-zinc-700 mb-3">2</span>
            <div class="flex items-center gap-2">
              <h3 class="text-sm font-bold text-zinc-900">Let AI take brand calls</h3>
              <span class="px-2 py-0.5 rounded-full bg-zinc-100 text-[10px] font-medium text-zinc-500">Optional</span>
            </div>
            <p class="text-xs text-zinc-500 mt-1">Your AI agent talks in your voice, finds out budget and timeline, and sends you a summary.</p>
          </div>
        </div>
      </div>
    </div>
  `;
}

function renderBookingsDashboard() {
  const kpis = [
    { label: 'Total live streams', val: '1,000' },
    { label: 'Total video calls', val: '1,000' },
    { label: 'Total audio calls', val: '1,000' },
    { label: 'Total bookings', val: '1,000' }
  ];

  let nextCardTop = `<span class="px-2 py-0.5 rounded bg-zinc-800 text-[10px] font-medium text-zinc-200">Next call</span><span class="text-[11px] text-zinc-400">in 2h 15m</span>`;
  let nextCardBtn = `<button type="button" onclick="cycleCallWindow()" class="w-full py-2.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-300 text-xs font-medium transition">Opens at 3:50 PM</button>`;
  let nextCardSub = `You can join 10 minutes before the call.`;
  if (state.callWindow === 'soon') {
    nextCardTop = `<span class="px-2 py-0.5 rounded bg-zinc-800 text-[10px] font-medium text-zinc-200">Next call</span><span class="text-[11px] text-zinc-300">in 8 min</span>`;
    nextCardBtn = `<button type="button" onclick="cycleCallWindow()" class="w-full py-2.5 rounded-lg bg-white hover:bg-zinc-100 text-zinc-900 text-xs font-semibold transition">Join call</button>`;
    nextCardSub = `Check your camera and mic in the lobby before Kabir joins.`;
  } else if (state.callWindow === 'live') {
    nextCardTop = `<span class="px-2 py-0.5 rounded-full bg-red-500/20 text-red-400 text-[10px] font-semibold">Live now</span><span class="text-[11px] text-zinc-300">Started 2 min ago</span>`;
    nextCardBtn = `<button type="button" onclick="cycleCallWindow()" class="w-full py-2.5 rounded-lg bg-red-500 hover:bg-red-600 text-white text-xs font-semibold transition">Join now</button>`;
    nextCardSub = `Kabir is waiting for you.`;
  }

  return `
    <div>
      <div class="flex flex-wrap items-start justify-between gap-3 mb-5">
        <div>
          <h1 class="text-2xl font-bold text-zinc-900">Bookings</h1>
          <p class="text-sm text-zinc-500 mt-0.5">Manage 1:1 call requests from fans and brands, and your upcoming calls.</p>
        </div>
        <div class="flex flex-wrap items-center gap-2">
          <button type="button" onclick="cycleCallWindow()" class="px-3 py-2 rounded-lg bg-zinc-100 hover:bg-zinc-200 text-[11px] font-medium text-zinc-700">
            ${state.callWindow==='later' ? 'State: C1 (2h 15m)' : state.callWindow==='soon' ? 'State: C48 (8 min)' : 'State: C50 (Live)'}
          </button>
          <button type="button" onclick="enterApp('availability')" class="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-white border border-zinc-200 hover:bg-zinc-50 text-xs font-semibold text-zinc-800 transition">
            <i data-lucide="calendar-cog" class="w-3.5 h-3.5"></i> Manage availability & Pricing
          </button>
        </div>
      </div>

      <div class="grid grid-cols-2 lg:grid-cols-4 gap-3.5 mb-6">
        ${kpis.map(k => `
          <div class="bg-white border border-zinc-200/80 rounded-xl p-4">
            <div class="bg-zinc-50 rounded-lg p-3 mb-2.5">
              <p class="text-[11px] text-zinc-500 flex items-center gap-1.5"><i data-lucide="radio" class="w-3.5 h-3.5 text-zinc-400"></i>${k.label}</p>
              <p class="text-lg font-bold text-zinc-900 mt-1">${k.val}</p>
            </div>
            <p class="text-[11px] text-zinc-500 flex items-center gap-1"><i data-lucide="trending-up" class="w-3.5 h-3.5 text-emerald-600"></i><span class="font-semibold text-emerald-600">+12</span> from last week</p>
          </div>
        `).join('')}
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <div class="lg:col-span-8 space-y-6">
          <div>
            <div class="flex items-center justify-between mb-3">
              <div class="flex items-center gap-2">
                <span class="text-[11px] font-semibold tracking-wider text-zinc-500 uppercase">Needs your response</span>
                <span class="text-xs font-bold text-zinc-900">${state.requests.length}</span>
              </div>
              <div class="flex items-center gap-3">
                <span class="hidden sm:inline text-[11px] text-zinc-400">Unanswered requests expire after 48h, or 2h before the call</span>
                <button type="button" onclick="showToast('Past calls archive')" class="text-xs font-medium text-zinc-600 hover:text-zinc-900">Past calls ›</button>
              </div>
            </div>

            <div class="space-y-3">
              ${state.requests.length === 0 ? `
                <div class="bg-white border border-zinc-200 rounded-xl p-6 text-center text-sm text-zinc-500">All caught up! No pending requests.</div>
              ` : state.requests.map(r => `
                <div class="bg-white border border-zinc-200/80 rounded-xl p-4 sm:p-5">
                  <div class="flex items-start justify-between gap-3">
                    <div class="flex items-start gap-3">
                      <div class="w-8 h-8 rounded-full bg-zinc-100 text-xs font-semibold text-zinc-700 flex items-center justify-center shrink-0">${r.initial}</div>
                      <div>
                        <div class="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                          <span class="text-sm font-semibold text-zinc-900">${esc(r.name)}</span>
                          <span class="text-xs text-zinc-500 inline-flex items-center gap-1"><i data-lucide="${r.type==='Video'?'video':'phone'}" class="w-3 h-3"></i>${r.type} · ${r.duration}</span>
                        </div>
                        <p class="text-xs text-zinc-500 mt-0.5">${esc(r.handle)} · ${esc(r.meta)}</p>
                      </div>
                    </div>
                    <div class="text-right shrink-0">
                      <p class="text-sm font-bold text-zinc-900">₹${r.price.toLocaleString('en-IN')}</p>
                      <span class="inline-flex items-center gap-1 mt-1 px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 text-[10px] font-medium"><i data-lucide="clock" class="w-3 h-3"></i>${r.respondIn}</span>
                    </div>
                  </div>
                  <div class="mt-3 flex items-center gap-1.5 text-xs text-zinc-700 font-medium">
                    <i data-lucide="calendar" class="w-3.5 h-3.5 text-zinc-400"></i>${esc(r.date)}
                  </div>
                  ${r.conflict ? `<p class="mt-1.5 text-[11px] text-zinc-500 flex items-center gap-1"><i data-lucide="info" class="w-3.5 h-3.5 text-zinc-400 shrink-0"></i>${esc(r.conflict)}</p>` : ''}
                  <div class="mt-4 flex items-center justify-between">
                    <button type="button" onclick="state.selectedRequestId='${r.id}'; window.renderOverlays();" class="text-xs font-medium text-zinc-600 hover:text-zinc-900">View details ›</button>
                    <div class="flex items-center gap-2">
                      <button type="button" onclick="openDeclineModal('${r.id}')" class="px-3.5 py-1.5 rounded-lg border border-zinc-200 hover:bg-zinc-50 text-xs font-medium text-zinc-700 transition">Decline</button>
                      <button type="button" onclick="acceptRequest('${r.id}')" class="px-3.5 py-1.5 rounded-lg bg-[#18181b] hover:bg-zinc-800 text-xs font-medium text-white transition">Accept</button>
                    </div>
                  </div>
                </div>
              `).join('')}
            </div>
          </div>

          <div>
            <div class="flex items-center gap-2 mb-3">
              <span class="text-[11px] font-semibold tracking-wider text-zinc-500 uppercase">Upcoming</span>
              <span class="text-xs font-bold text-zinc-900">${state.upcoming.length}</span>
            </div>
            <div class="bg-white border border-zinc-200/80 rounded-xl divide-y divide-zinc-100">
              ${state.upcoming.length === 0 ? `
                <div class="p-6 text-center text-sm text-zinc-500">No upcoming calls scheduled.</div>
              ` : state.upcoming.map((u, idx) => {
                const isFirst = idx === 0 && u.active;
                let badge = `<span class="text-xs text-zinc-500 inline-flex items-center gap-1"><i data-lucide="clock" class="w-3 h-3"></i>Starts in 2h 15m</span>`;
                let action = `<button type="button" onclick="showToast('${esc(u.name)} · ${u.time}')" class="px-3 py-1 rounded-lg border border-zinc-200 hover:bg-zinc-50 text-xs font-medium text-zinc-700">Details</button>`;
                if (isFirst && state.callWindow === 'soon') {
                  badge = `<span class="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-[11px] font-medium">Starts in 8 min</span>`;
                  action = `<button type="button" onclick="showToast('Joined lobby with ${esc(u.name)}')" class="px-3 py-1 rounded-lg bg-[#18181b] hover:bg-zinc-800 text-white text-xs font-medium inline-flex items-center gap-1"><i data-lucide="video" class="w-3 h-3"></i>Join</button>`;
                } else if (isFirst && state.callWindow === 'live') {
                  badge = `<span class="px-2 py-0.5 rounded-full bg-red-50 text-red-600 text-[11px] font-semibold">• Live</span>`;
                  action = `<button type="button" onclick="showToast('Joining live call with ${esc(u.name)}')" class="px-3 py-1 rounded-lg bg-red-500 hover:bg-red-600 text-white text-xs font-medium inline-flex items-center gap-1"><i data-lucide="video" class="w-3 h-3"></i>Join now</button>`;
                } else if (isFirst) {
                  action = '';
                }
                return `
                  <div class="p-3.5 sm:px-4 flex items-center justify-between gap-3">
                    <div class="flex items-center gap-3 min-w-0">
                      <div class="w-10 h-11 rounded-lg flex flex-col items-center justify-center shrink-0 ${isFirst ? 'bg-[#18181b] text-white' : 'bg-zinc-100 text-zinc-700'}">
                        <span class="text-[8px] font-semibold tracking-wider leading-none">${u.dayTop}</span>
                        <span class="text-sm font-bold leading-tight">${u.dayNum}</span>
                      </div>
                      <div class="min-w-0">
                        <p class="text-xs font-semibold text-zinc-900 truncate"><span class="text-zinc-400 font-medium mr-1.5">${u.initial}</span>${esc(u.name)}</p>
                        <p class="text-[11px] text-zinc-500 truncate mt-0.5">${u.time} · ${u.type} · ${u.duration} · ₹${u.price.toLocaleString('en-IN')}</p>
                      </div>
                    </div>
                    <div class="flex items-center gap-2.5 shrink-0">
                      ${isFirst ? badge : ''}
                      ${action}
                      <button type="button" onclick="state.showMoreMenu=!state.showMoreMenu; window.render();" class="p-1 rounded hover:bg-zinc-100 text-zinc-400 hover:text-zinc-700">
                        <i data-lucide="more-horizontal" class="w-4 h-4"></i>
                      </button>
                    </div>
                  </div>
                `;
              }).join('')}
            </div>

            ${state.showMoreMenu && state.upcoming.length > 0 ? `
              <div class="mt-4 flex justify-center">
                <button type="button" onclick="cancelAllUpcoming()" class="px-5 py-2 rounded-lg bg-red-500 hover:bg-red-600 text-white text-xs font-semibold shadow-sm transition">
                  Cancel all upcoming calls
                </button>
              </div>
            ` : ''}
          </div>
        </div>

        <div class="lg:col-span-4 space-y-4">
          ${state.showStatsRight ? `
            <div class="grid grid-cols-2 gap-3">
              <div class="bg-white border border-zinc-200/80 rounded-xl p-3.5">
                <p class="text-[11px] text-zinc-500">Needs your response</p>
                <p class="text-xl font-bold text-zinc-900 mt-1">0${state.requests.length + 2}</p>
                <p class="text-[10px] text-zinc-400 mt-0.5">${state.requests.length} from fans · 2 from brands</p>
              </div>
              <div class="bg-white border border-zinc-200/80 rounded-xl p-3.5">
                <p class="text-[11px] text-zinc-500">Upcoming this week</p>
                <p class="text-xl font-bold text-zinc-900 mt-1">05</p>
                <p class="text-[10px] text-zinc-400 mt-0.5">Next: Today, 4:00 PM</p>
              </div>
            </div>
            <div class="bg-white border border-zinc-200/80 rounded-xl p-4">
              <p class="text-[11px] text-zinc-500">Earned from calls · Oct</p>
              <p class="text-xl font-bold text-zinc-900 mt-1">₹24,300</p>
              <p class="text-[10px] text-emerald-600 font-medium mt-0.5">+18% vs September</p>
            </div>
          ` : ''}

          <div class="bg-[#15151a] text-white rounded-2xl p-5">
            <div class="flex items-center justify-between mb-4">${nextCardTop}</div>
            <div class="flex items-center gap-3 mb-4">
              <div class="w-9 h-9 rounded-full bg-zinc-800 text-xs font-semibold flex items-center justify-center">K</div>
              <div>
                <p class="text-sm font-semibold">Kabir Singh</p>
                <p class="text-[11px] text-zinc-400">Today · 4:00 PM · Video · 30 min</p>
              </div>
            </div>
            ${nextCardBtn}
            <p class="text-[11px] text-zinc-400 mt-3">${nextCardSub}</p>
          </div>

          <div class="bg-white border border-zinc-200/80 rounded-xl p-4 flex items-center justify-between gap-3">
            <div class="flex items-start gap-2.5">
              <i data-lucide="sparkles" class="w-4 h-4 text-zinc-500 shrink-0 mt-0.5"></i>
              <p class="text-xs font-medium text-zinc-800 leading-snug">Your AI agent spoke with 2 brands — Zomato and Lenskart</p>
            </div>
            <button type="button" onclick="showToast('AI agent summaries: Zomato, Lenskart')" class="text-xs font-semibold text-zinc-700 hover:text-zinc-950 shrink-0">View all ›</button>
          </div>
        </div>
      </div>
    </div>
  `;
}

export {
  acceptRequest,
  openDeclineModal,
  confirmDecline,
  cancelAllUpcoming,
  renderAppShell,
  renderHome,
  renderBookingsIntro,
  renderBookingsDashboard,
};
