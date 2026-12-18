// Availability & Pricing tabs (C5, C25, C26, C27, C40, C41, C42)
import { state, TIME_OPTIONS } from '../state/store.js';
import { esc, showToast, enterApp } from '../utils/helpers.js';

function toggleDayEnabled(idx) {
  const d = state.weeklyHours[idx];
  d.enabled = !d.enabled;
  if (d.enabled && d.slots.length === 0) d.slots.push('10:00 AM – 6:00 PM');
  state.availDirty = true;
  window.render();
}

function removeSlot(dayIdx, slotIdx) {
  state.weeklyHours[dayIdx].slots.splice(slotIdx, 1);
  if (state.weeklyHours[dayIdx].slots.length === 0) state.weeklyHours[dayIdx].enabled = false;
  state.availDirty = true;
  window.render();
}

function addSlotConfirm(dayIdx) {
  state.weeklyHours[dayIdx].slots.push(`${state.newSlotStart} – ${state.newSlotEnd}`);
  state.weeklyHours[dayIdx].enabled = true;
  state.addingSlotDay = null;
  state.availDirty = true;
  window.render();
}

function applyCopyHours(sourceIdx) {
  const src = state.weeklyHours[sourceIdx];
  let count = 0;
  state.weeklyHours.forEach((d, idx) => {
    if (idx !== sourceIdx && state.copyTargets.includes(d.day)) {
      d.slots = [...src.slots];
      d.enabled = src.slots.length > 0;
      count++;
    }
  });
  state.copyPopoverDay = null;
  state.availDirty = true;
  showToast(`Copied ${src.day}'s hours to ${count} days`, null, true);
  window.render();
}

function saveAvailability(afterFn = null) {
  state.availSaving = true;
  window.render();
  setTimeout(() => {
    state.availSaving = false;
    state.availDirty = false;
    showToast('Availability saved · Your booked calls stay as they are', null, true);
    if (afterFn) afterFn();
    else window.render();
  }, 600);
}

function confirmAddUnavailable() {
  const s = Math.min(state.unavailStart, state.unavailEnd);
  const e = Math.max(state.unavailStart, state.unavailEnd);
  state.unavailableDays.push({
    id: 'u-' + Date.now(),
    label: 'OCT',
    range: s === e ? `${s}` : `${s}–${e}`,
    title: state.unavailNote.trim() || 'Unavailable',
    sub: 'Unavailable all day'
  });
  state.showUnavailModal = false;
  state.availDirty = true;
  window.render();
}

function removeUnavail(id) {
  state.unavailableDays = state.unavailableDays.filter(u => u.id !== id);
  state.availDirty = true;
  window.render();
}

function resetBookingRules() {
  state.breakBetween = '15 min';
  state.noticeBefore = '24 hours';
  state.bookUpTo = '30 days ahead';
  state.availDirty = true;
  showToast('Booking rules reset to recommended');
  window.render();
}

function switchAvailTab(tab) {
  if (tab === state.appPage) return;
  if (state.appPage === 'availability' && state.availDirty) {
    state.pendingNav = { type: 'tab', target: tab };
    window.renderOverlays();
    return;
  }
  state.appPage = tab;
  window.render();
}

function handlePendingNav(action) {
  const p = state.pendingNav;
  if (!p) return;
  if (action === 'keep') { state.pendingNav = null; window.renderOverlays(); return; }
  if (action === 'discard') { state.availDirty = false; state.pendingNav = null; state.appPage = p.target; window.render(); return; }
  if (action === 'save') { state.pendingNav = null; saveAvailability(() => { state.appPage = p.target; window.render(); }); }
}

function renderAvailability() {
  const saveBtnClass = state.availSaving
    ? 'bg-zinc-200 text-zinc-600'
    : state.availDirty
      ? 'bg-[#18181b] hover:bg-zinc-800 text-white'
      : 'bg-zinc-200 text-zinc-400';

  return `
    <div class="pb-16">
      <button type="button" onclick="enterApp('bookings')" class="inline-flex items-center gap-1 text-xs font-medium text-zinc-500 hover:text-zinc-900 mb-3">
        <i data-lucide="arrow-left" class="w-3.5 h-3.5"></i> Bookings
      </button>

      <div class="flex flex-wrap items-start justify-between gap-3 mb-4">
        <div>
          <h1 class="text-2xl font-bold text-zinc-900">Availability & pricing</h1>
          <p class="text-sm text-zinc-500 mt-0.5">Set when people can book you, and what your calls cost.</p>
        </div>
        <div class="flex items-center gap-2">
          <select onchange="state.timezone=this.value; state.availDirty=true; window.render();" class="px-3 py-2 rounded-lg bg-white border border-zinc-200 text-xs font-medium text-zinc-700 outline-none">
            ${['Asia/Kolkata (IST)', 'America/New_York (EST)', 'Europe/London (GMT)', 'Asia/Singapore (SGT)'].map(tz => `<option ${state.timezone===tz?'selected':''}>${tz}</option>`).join('')}
          </select>
          <button type="button" onclick="saveAvailability()" ${state.availSaving ? 'disabled' : ''} class="px-4 py-2 rounded-lg text-xs font-semibold transition ${saveBtnClass}">
            ${state.availSaving ? 'Saving...' : 'Save availability'}
          </button>
        </div>
      </div>

      <div class="flex items-center gap-6 border-b border-zinc-200 mb-5 text-sm">
        <button type="button" onclick="switchAvailTab('availability')" class="pb-2.5 font-semibold border-b-2 border-zinc-900 text-zinc-900">Availability</button>
        <button type="button" onclick="switchAvailTab('pricing')" class="pb-2.5 font-medium text-zinc-500 hover:text-zinc-900">Pricing</button>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <div class="lg:col-span-8 bg-white border border-zinc-200/80 rounded-2xl p-5">
          <h2 class="text-sm font-bold text-zinc-900">Weekly hours</h2>
          <p class="text-xs text-zinc-500 mt-0.5 mb-5">Set when you're free. Fans and brands book from these hours — you approve every request. Brand calls follow your AI agent's hours while it's on.</p>

          <div class="divide-y divide-zinc-100">
            ${state.weeklyHours.map((d, dIdx) => `
              <div class="py-3 flex flex-wrap items-start justify-between gap-3 relative">
                <div class="flex items-center gap-3 w-32 shrink-0 pt-1">
                  <button type="button" onclick="toggleDayEnabled(${dIdx})" class="w-4 h-4 rounded flex items-center justify-center border ${d.enabled ? 'bg-[#18181b] border-[#18181b] text-white' : 'border-zinc-300 bg-white'}">
                    ${d.enabled ? '<i data-lucide="check" class="w-3 h-3"></i>' : ''}
                  </button>
                  <span class="text-xs font-semibold ${d.enabled ? 'text-zinc-900' : 'text-zinc-400'}">${d.day}</span>
                </div>

                <div class="flex-1 flex flex-wrap items-center gap-2 min-w-[200px]">
                  ${d.enabled && d.slots.length > 0 ? d.slots.map((slot, sIdx) => `
                    <span class="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-zinc-200 bg-zinc-50 text-xs font-medium text-zinc-800">
                      ${slot}
                      <button type="button" onclick="removeSlot(${dIdx},${sIdx})" class="text-zinc-400 hover:text-zinc-800">×</button>
                    </span>
                  `).join('') : `<span class="text-xs text-zinc-400 pt-1">Unavailable</span>`}

                  ${state.addingSlotDay === dIdx ? `
                    <div class="inline-flex items-center gap-1.5 bg-white border border-zinc-300 rounded-lg px-2 py-1 shadow-sm">
                      <select onchange="state.newSlotStart=this.value" class="text-xs outline-none">
                        ${TIME_OPTIONS.map(t => `<option ${state.newSlotStart===t?'selected':''}>${t}</option>`).join('')}
                      </select>
                      <span class="text-zinc-400 text-xs">–</span>
                      <select onchange="state.newSlotEnd=this.value" class="text-xs outline-none">
                        ${TIME_OPTIONS.map(t => `<option ${state.newSlotEnd===t?'selected':''}>${t}</option>`).join('')}
                      </select>
                      <button type="button" onclick="addSlotConfirm(${dIdx})" class="p-1 text-emerald-600 hover:bg-emerald-50 rounded"><i data-lucide="check" class="w-3.5 h-3.5"></i></button>
                      <button type="button" onclick="state.addingSlotDay=null; window.render();" class="p-1 text-zinc-400 hover:bg-zinc-100 rounded"><i data-lucide="x" class="w-3.5 h-3.5"></i></button>
                    </div>
                  ` : `
                    <button type="button" onclick="state.addingSlotDay=${dIdx}; window.render();" class="w-7 h-7 rounded-lg border border-zinc-200 hover:bg-zinc-50 text-zinc-500 flex items-center justify-center text-sm" title="Add hours">+</button>
                  `}
                </div>

                <div class="relative shrink-0">
                  <button type="button" onclick="state.copyPopoverDay = state.copyPopoverDay===${dIdx} ? null : ${dIdx}; window.render();" class="text-xs font-medium text-zinc-500 hover:text-zinc-900 pt-1">Copy</button>
                  ${state.copyPopoverDay === dIdx ? `
                    <div class="absolute right-0 top-7 z-20 w-56 bg-white border border-zinc-200 rounded-xl shadow-lg p-3 anim-pop">
                      <p class="text-[11px] font-semibold text-zinc-900 mb-2">Copy ${d.day}'s hours to</p>
                      <div class="space-y-1.5 mb-3">
                        ${state.weeklyHours.filter((_, i) => i !== dIdx).map(t => {
                          const same = JSON.stringify(t.slots) === JSON.stringify(d.slots);
                          const checked = state.copyTargets.includes(t.day) && !same;
                          return `
                            <label class="flex items-center justify-between text-xs ${same ? 'text-zinc-400' : 'text-zinc-700 cursor-pointer'}">
                              <span class="flex items-center gap-2">
                                <input type="checkbox" ${checked ? 'checked' : ''} ${same ? 'disabled' : ''}
                                  onchange="if(this.checked){state.copyTargets.push('${t.day}')}else{state.copyTargets=state.copyTargets.filter(x=>x!=='${t.day}')}; window.render();" class="accent-zinc-900" />
                                ${t.day}
                              </span>
                              ${same ? '<span class="text-[10px]">Same hours</span>' : (!t.enabled ? '<span class="text-[10px] text-amber-600">Turns it on</span>' : '')}
                            </label>
                          `;
                        }).join('')}
                      </div>
                      <div class="flex justify-end gap-2">
                        <button type="button" onclick="state.copyPopoverDay=null; window.render();" class="px-2.5 py-1 rounded-md border border-zinc-200 text-[11px] font-medium">Cancel</button>
                        <button type="button" onclick="applyCopyHours(${dIdx})" class="px-2.5 py-1 rounded-md bg-[#18181b] text-white text-[11px] font-medium">Copy</button>
                      </div>
                    </div>
                  ` : ''}
                </div>
              </div>
            `).join('')}
          </div>

          <div class="mt-4 bg-zinc-50 border border-zinc-100 rounded-xl p-3 flex items-start gap-2 text-[11px] text-zinc-500">
            <i data-lucide="info" class="w-3.5 h-3.5 shrink-0 mt-0.5 text-zinc-400"></i>
            <span>Changes to your hours only apply to new bookings — calls already booked won't change. Every request needs your approval, and unanswered requests expire after 48h or 2h before the call.</span>
          </div>
        </div>

        <div class="lg:col-span-4 space-y-4">
          <div class="bg-white border border-zinc-200/80 rounded-2xl p-5">
            <h2 class="text-sm font-bold text-zinc-900">Unavailable days</h2>
            <p class="text-xs text-zinc-500 mt-0.5 mb-3">No one can book you on these days. If your AI agent is on, it still takes brand calls.</p>
            <div class="space-y-2 mb-3">
              ${state.unavailableDays.map(u => `
                <div class="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-zinc-50 border border-zinc-100">
                  <div class="flex items-center gap-2.5">
                    <div class="text-center pr-2 border-r border-zinc-200">
                      <p class="text-[9px] font-semibold text-zinc-400 leading-none">${u.label}</p>
                      <p class="text-xs font-bold text-zinc-900">${u.range}</p>
                    </div>
                    <div>
                      <p class="text-xs font-semibold text-zinc-800">${esc(u.title)}</p>
                      <p class="text-[10px] text-zinc-400">${esc(u.sub)}</p>
                    </div>
                  </div>
                  <button type="button" onclick="removeUnavail('${u.id}')" class="text-zinc-400 hover:text-zinc-800 px-1">×</button>
                </div>
              `).join('')}
            </div>
            <button type="button" onclick="state.showUnavailModal=true; window.renderOverlays();" class="w-full py-2 rounded-lg border border-zinc-200 hover:bg-zinc-50 text-xs font-semibold text-zinc-800 transition">Add unavailable days</button>
          </div>

          <div class="bg-white border border-zinc-200/80 rounded-2xl p-5">
            <h2 class="text-sm font-bold text-zinc-900">Booking rules</h2>
            <p class="text-xs text-zinc-500 mt-0.5 mb-4">Recommended settings — most creators keep these.</p>
            <div class="space-y-3 text-xs">
              <div class="flex items-center justify-between">
                <span class="text-zinc-700 font-medium">Break between calls</span>
                <select onchange="state.breakBetween=this.value; state.availDirty=true; window.render();" class="px-2 py-1 rounded border border-zinc-200 bg-white">
                  ${['0 min','10 min','15 min','30 min'].map(v => `<option ${state.breakBetween===v?'selected':''}>${v}</option>`).join('')}
                </select>
              </div>
              <div class="flex items-center justify-between">
                <span class="text-zinc-700 font-medium">Notice before a booking</span>
                <select onchange="state.noticeBefore=this.value; state.availDirty=true; window.render();" class="px-2 py-1 rounded border border-zinc-200 bg-white">
                  ${['2 hours','12 hours','24 hours','48 hours'].map(v => `<option ${state.noticeBefore===v?'selected':''}>${v}</option>`).join('')}
                </select>
              </div>
              <div class="flex items-center justify-between">
                <span class="text-zinc-700 font-medium">Book up to</span>
                <select onchange="state.bookUpTo=this.value; state.availDirty=true; window.render();" class="px-2 py-1 rounded border border-zinc-200 bg-white">
                  ${['7 days ahead','14 days ahead','30 days ahead','60 days ahead'].map(v => `<option ${state.bookUpTo===v?'selected':''}>${v}</option>`).join('')}
                </select>
              </div>
            </div>
            <button type="button" onclick="resetBookingRules()" class="mt-4 text-xs font-medium text-zinc-500 hover:text-zinc-900 underline">Reset to recommended</button>
          </div>

          <div class="bg-white border border-zinc-200/80 rounded-2xl p-5">
            <h2 class="text-sm font-bold text-zinc-900">Barter collaborations</h2>
            <p class="text-xs text-zinc-500 mt-1">Whether brands can offer you a product-exchange deal instead of a paid one — based on your Instagram follower count.</p>
            <p class="text-xs font-semibold text-zinc-800 mt-3">• Available to you — under 10,000 Instagram followers</p>
            <p class="text-[11px] text-zinc-400 mt-1">AI never takes a barter call, even if your AI agent is on. You'll handle those yourself.</p>
          </div>
        </div>
      </div>

      <div class="fixed bottom-4 right-4 z-20 bg-white border border-zinc-200 rounded-xl shadow-lg px-3.5 py-2 flex items-center gap-3 text-xs">
        <i data-lucide="globe" class="w-4 h-4 text-zinc-400"></i>
        <div class="leading-tight">
          <p class="text-[10px] text-zinc-400">Your booking page</p>
          <p class="font-semibold text-zinc-900">creator.link/aisha</p>
        </div>
        <button type="button" onclick="copyText('https://creator.link/aisha','Booking link copied!')" class="px-2.5 py-1 rounded-md border border-zinc-200 hover:bg-zinc-50 font-medium">Copy</button>
        <button type="button" onclick="showToast('Opening creator.link/aisha preview')" class="px-2.5 py-1 rounded-md bg-[#18181b] hover:bg-zinc-800 text-white font-medium">↗ Open</button>
      </div>
    </div>
  `;
}

function renderPricingTab() {
  return `
    <div>
      <button type="button" onclick="enterApp('bookings')" class="inline-flex items-center gap-1 text-xs font-medium text-zinc-500 hover:text-zinc-900 mb-3">
        <i data-lucide="arrow-left" class="w-3.5 h-3.5"></i> Bookings
      </button>
      <h1 class="text-2xl font-bold text-zinc-900">Availability & pricing</h1>
      <p class="text-sm text-zinc-500 mt-0.5 mb-4">Set when people can book you, and what your calls cost.</p>

      <div class="flex items-center gap-6 border-b border-zinc-200 mb-5 text-sm">
        <button type="button" onclick="switchAvailTab('availability')" class="pb-2.5 font-medium text-zinc-500 hover:text-zinc-900">Availability</button>
        <button type="button" onclick="switchAvailTab('pricing')" class="pb-2.5 font-semibold border-b-2 border-zinc-900 text-zinc-900">Pricing</button>
      </div>

      <div class="max-w-xl bg-white border border-zinc-200/80 rounded-2xl p-6 space-y-4">
        <div class="flex items-center justify-between gap-4">
          <div><p class="text-sm font-semibold text-zinc-900">Fan Video Call (30 min)</p><p class="text-xs text-zinc-500">1:1 video session</p></div>
          <div class="flex items-center border border-zinc-200 rounded-lg px-2.5 py-1.5 text-sm font-semibold">
            <span class="text-zinc-400 mr-1">₹</span>
            <input type="number" value="${state.pricingVideo30}" oninput="state.pricingVideo30=this.value;" class="w-20 outline-none text-right" />
          </div>
        </div>
        <div class="border-t border-zinc-100 pt-4 flex items-center justify-between gap-4">
          <div><p class="text-sm font-semibold text-zinc-900">Fan Voice Call (15 min)</p><p class="text-xs text-zinc-500">Quick voice Q&A</p></div>
          <div class="flex items-center border border-zinc-200 rounded-lg px-2.5 py-1.5 text-sm font-semibold">
            <span class="text-zinc-400 mr-1">₹</span>
            <input type="number" value="${state.pricingVoice15}" oninput="state.pricingVoice15=this.value;" class="w-20 outline-none text-right" />
          </div>
        </div>
        <div class="border-t border-zinc-100 pt-4 flex items-center justify-between gap-4">
          <div><p class="text-sm font-semibold text-zinc-900">Brand Collab Call (60 min)</p><p class="text-xs text-zinc-500">Campaign scoping & rates</p></div>
          <div class="flex items-center border border-zinc-200 rounded-lg px-2.5 py-1.5 text-sm font-semibold">
            <span class="text-zinc-400 mr-1">₹</span>
            <input type="number" value="${state.pricingBrand60}" oninput="state.pricingBrand60=this.value;" class="w-20 outline-none text-right" />
          </div>
        </div>
        <button type="button" onclick="showToast('Pricing saved', null, true)" class="mt-2 px-4 py-2 rounded-lg bg-[#18181b] hover:bg-zinc-800 text-white text-xs font-semibold">Save pricing</button>
      </div>
    </div>
  `;
}

export {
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
};
