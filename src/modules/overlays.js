// Fan Request side panel (C23), Decline modal (C36), Unavailable Days (C27), Alerts (C51/C51b), Toasts
import { state } from '../state/store.js';
import { esc } from '../utils/helpers.js';

function renderOverlays() {
  const root = document.getElementById('overlay-root');
  let html = '';

  if (state.selectedRequestId) {
    const r = state.requests.find(x => x.id === state.selectedRequestId);
    if (r) {
      html += `
        <div class="fixed inset-0 z-50 flex justify-end bg-black/30" onclick="if(event.target===this){state.selectedRequestId=null; renderOverlays();}">
          <div class="bg-white w-full max-w-[400px] h-full shadow-2xl flex flex-col anim-slide-right">
            <div class="p-5 border-b border-zinc-100 flex items-start justify-between gap-3">
              <div class="flex items-start gap-3">
                <div class="w-10 h-10 rounded-full bg-zinc-100 text-sm font-semibold text-zinc-700 flex items-center justify-center shrink-0">${r.initial}</div>
                <div>
                  <h3 class="text-base font-bold text-zinc-900">${esc(r.name)}</h3>
                  <p class="text-xs text-zinc-500">${esc(r.handle)} · ${esc(r.since)}</p>
                  <div class="flex flex-wrap gap-1.5 mt-2">
                    <span class="px-2 py-0.5 rounded-full bg-zinc-100 text-zinc-700 text-[10px] font-medium">${esc(r.meta)}</span>
                    <span class="px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 text-[10px] font-medium">${esc(r.respondIn)}</span>
                  </div>
                </div>
              </div>
              <button type="button" onclick="state.selectedRequestId=null; renderOverlays();" class="p-1 rounded hover:bg-zinc-100 text-zinc-400 hover:text-zinc-700"><i data-lucide="x" class="w-4 h-4"></i></button>
            </div>
            <div class="flex-1 overflow-y-auto p-5 space-y-5 text-sm">
              <div class="flex items-start gap-3"><i data-lucide="video" class="w-4 h-4 text-zinc-400 mt-0.5"></i><div><p class="text-xs text-zinc-400">Call</p><p class="font-semibold text-zinc-900">${r.type} call · ${r.duration}</p></div></div>
              <div class="flex items-start gap-3"><i data-lucide="calendar" class="w-4 h-4 text-zinc-400 mt-0.5"></i><div><p class="text-xs text-zinc-400">When</p><p class="font-semibold text-zinc-900">${esc(r.dateFull)}</p>${r.conflict ? `<p class="text-xs text-zinc-500 mt-0.5">${esc(r.conflict)}</p>` : ''}</div></div>
              <div class="flex items-start gap-3"><i data-lucide="wallet" class="w-4 h-4 text-zinc-400 mt-0.5"></i><div><p class="text-xs text-zinc-400">Payment</p><p class="font-semibold text-zinc-900">₹${r.price.toLocaleString('en-IN')} paid</p><p class="text-xs text-zinc-500 mt-0.5">Held safely until you accept. Refunded to ${esc(r.name.split(' ')[0])} automatically if you decline.</p></div></div>
              <div class="bg-zinc-50 rounded-xl p-4"><p class="text-[11px] font-semibold text-zinc-500 mb-1.5">Message from ${esc(r.name.split(' ')[0])}</p><p class="text-xs text-zinc-700 leading-relaxed">"${esc(r.message)}"</p></div>
            </div>
            <div class="p-4 border-t border-zinc-100 flex items-center justify-end gap-2">
              <button type="button" onclick="openDeclineModal('${r.id}')" class="px-4 py-2 rounded-lg border border-red-200 text-red-600 hover:bg-red-50 text-xs font-semibold">Decline</button>
              <button type="button" onclick="acceptRequest('${r.id}'); renderOverlays();" class="px-5 py-2 rounded-lg bg-[#18181b] hover:bg-zinc-800 text-white text-xs font-semibold">Accept</button>
            </div>
          </div>
        </div>
      `;
    }
  }

  if (state.declineModalReqId) {
    const r = state.requests.find(x => x.id === state.declineModalReqId);
    if (r) {
      const fname = r.name.split(' ')[0];
      const reasons = ["I'm not available then", 'Not something I offer', 'Fully booked this week', 'Other'];
      html += `
        <div class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40">
          <div class="bg-white rounded-2xl shadow-2xl w-full max-w-[460px] p-6 anim-pop">
            <div class="flex items-start justify-between gap-2 mb-4">
              <div>
                <h3 class="text-base font-bold text-zinc-900">Decline ${esc(fname)}'s request?</h3>
                <p class="text-xs text-zinc-500 mt-0.5">${esc(r.date)} · ${r.type} · ${r.duration} · ₹${r.price.toLocaleString('en-IN')}</p>
              </div>
              <button type="button" onclick="state.declineModalReqId=null; renderOverlays();" class="p-1 rounded hover:bg-zinc-100 text-zinc-400"><i data-lucide="x" class="w-4 h-4"></i></button>
            </div>
            <p class="text-xs font-semibold text-zinc-800 mb-2">Reason</p>
            <div class="flex flex-wrap gap-2 mb-4">
              ${reasons.map(rs => `
                <button type="button" onclick="state.declineReason='${rs.replace(/'/g,"\\'")}'; renderOverlays();"
                  class="px-3 py-1.5 rounded-full text-xs font-medium border transition ${state.declineReason===rs ? 'bg-[#18181b] text-white border-[#18181b]' : 'bg-white text-zinc-700 border-zinc-200 hover:bg-zinc-50'}">
                  ${esc(rs)}
                </button>
              `).join('')}
            </div>
            <p class="text-xs font-semibold text-zinc-800 mb-1">Message for ${esc(fname)} <span class="font-normal text-zinc-400">(optional)</span></p>
            <textarea maxlength="300" rows="3" oninput="state.declineMessage=this.value; document.getElementById('dec-count').textContent=this.value.length+' / 300';"
              placeholder="E.g. &quot;So sorry ${esc(fname)}, I'm travelling that day — would love to chat another time!&quot;"
              class="w-full px-3 py-2 rounded-xl border border-zinc-200 text-xs outline-none focus:border-zinc-400 resize-none">${esc(state.declineMessage)}</textarea>
            <div class="text-right text-[10px] text-zinc-400 mt-0.5 mb-3" id="dec-count">${state.declineMessage.length} / 300</div>
            <label class="flex items-start gap-2.5 text-xs mb-4 cursor-pointer">
              <input type="checkbox" ${state.declineSendLink ? 'checked' : ''} onchange="state.declineSendLink=this.checked;" class="mt-0.5 accent-zinc-900" />
              <span>
                <span class="font-semibold text-zinc-800 block">Send my booking link so ${esc(fname)} can pick another time</span>
                <span class="text-zinc-500">They'll see your open times for the next 30 days.</span>
              </span>
            </label>
            <div class="bg-zinc-50 rounded-xl px-3.5 py-2.5 text-xs text-zinc-600 mb-5 flex items-center gap-2">
              <i data-lucide="info" class="w-4 h-4 text-zinc-400 shrink-0"></i>
              <span>${esc(fname)} gets her ₹${r.price.toLocaleString('en-IN')} back automatically. The slot opens up for others.</span>
            </div>
            <div class="flex justify-end gap-2">
              <button type="button" onclick="state.declineModalReqId=null; renderOverlays();" class="px-4 py-2 rounded-lg border border-zinc-200 hover:bg-zinc-50 text-xs font-semibold text-zinc-700">Cancel</button>
              <button type="button" onclick="confirmDecline()" class="px-4 py-2 rounded-lg bg-red-500 hover:bg-red-600 text-white text-xs font-semibold">Decline request</button>
            </div>
          </div>
        </div>
      `;
    }
  }

  if (state.showUnavailModal) {
    const s = Math.min(state.unavailStart, state.unavailEnd);
    const e = Math.max(state.unavailStart, state.unavailEnd);
    const daysCount = e - s + 1;
    html += `
      <div class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40">
        <div class="bg-white rounded-2xl shadow-2xl w-full max-w-[440px] p-6 anim-pop">
          <div class="flex items-center justify-between mb-3">
            <h3 class="text-base font-bold text-zinc-900">Add unavailable days</h3>
            <button type="button" onclick="state.showUnavailModal=false; renderOverlays();" class="p-1 rounded hover:bg-zinc-100 text-zinc-400"><i data-lucide="x" class="w-4 h-4"></i></button>
          </div>
          <p class="text-xs font-semibold text-zinc-700 text-center mb-2">October 2026</p>
          <div class="grid grid-cols-7 gap-1 text-center text-[10px] text-zinc-400 mb-1"><span>S</span><span>M</span><span>T</span><span>W</span><span>T</span><span>F</span><span>S</span></div>
          <div class="grid grid-cols-7 gap-1 text-center text-xs mb-3">
            ${['','','',''].map(() => `<span></span>`).join('')}
            ${Array.from({length: 31}, (_, i) => i + 1).map(day => {
              const bookedOut = day >= 15 && day <= 18;
              const inSel = day >= s && day <= e;
              return `<button type="button" onclick="if(state.unavailStart && state.unavailEnd !== state.unavailStart){state.unavailStart=${day};state.unavailEnd=${day};}else{state.unavailEnd=${day};} renderOverlays();"
                class="h-8 rounded-lg text-xs font-medium transition ${inSel ? 'bg-[#18181b] text-white' : bookedOut ? 'bg-zinc-100 text-zinc-400 line-through' : 'hover:bg-zinc-100 text-zinc-700'}">${day}</button>`;
            }).join('')}
          </div>
          <p class="text-[11px] text-zinc-400 mb-2">Oct 15–18 is already unavailable (Travelling)</p>
          <div class="bg-zinc-50 rounded-lg px-3 py-2 text-xs font-medium text-zinc-800 mb-3">Oct ${s} – Oct ${e} · ${daysCount} day${daysCount>1?'s':''} unavailable</div>
          <label class="block text-xs font-medium text-zinc-700 mb-1">Note for yourself (optional)</label>
          <input type="text" value="${esc(state.unavailNote)}" oninput="state.unavailNote=this.value;" placeholder="Goa shoot" class="w-full px-3 py-2 rounded-lg border border-zinc-200 text-xs outline-none mb-3" />
          <div class="bg-amber-50 border border-amber-200 rounded-xl p-3 text-xs text-amber-900 mb-4">
            <p class="font-semibold mb-1">2 booked calls fall on these days</p>
            <p class="text-[11px]">• Ananya Rao — Wed, Oct 21 · 6:00 PM · Voice</p>
            <p class="text-[11px]">• Mamaearth — Thu, Oct 22 · 2:00 PM · Video</p>
          </div>
          <div class="flex justify-end gap-2">
            <button type="button" onclick="state.showUnavailModal=false; renderOverlays();" class="px-4 py-2 rounded-lg border border-zinc-200 hover:bg-zinc-50 text-xs font-semibold">Cancel</button>
            <button type="button" onclick="confirmAddUnavailable()" class="px-4 py-2 rounded-lg bg-[#18181b] hover:bg-zinc-800 text-white text-xs font-semibold">Add unavailable days</button>
          </div>
        </div>
      </div>
    `;
  }

  if (state.pendingNav) {
    const isTab = state.pendingNav.type === 'tab';
    html += `
      <div class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40">
        <div class="bg-white rounded-2xl shadow-2xl w-full max-w-[400px] p-6 anim-pop">
          <h3 class="text-base font-bold text-zinc-900">Save changes to availability?</h3>
          <p class="text-xs text-zinc-500 mt-1 mb-5">You have unsaved edits to your weekly hours or booking rules.</p>
          <div class="flex items-center justify-end gap-2 flex-wrap">
            <button type="button" onclick="handlePendingNav('discard')" class="px-3.5 py-2 rounded-lg border border-zinc-200 hover:bg-zinc-50 text-xs font-semibold text-zinc-700">Discard</button>
            <button type="button" onclick="handlePendingNav('save')" class="px-3.5 py-2 rounded-lg bg-[#18181b] hover:bg-zinc-800 text-white text-xs font-semibold">${isTab ? 'Save availability' : 'Save and leave'}</button>
            <button type="button" onclick="handlePendingNav('keep')" class="px-3.5 py-2 rounded-lg text-xs font-medium text-zinc-600 hover:text-zinc-900">${isTab ? 'Stay on Availability' : 'Keep editing'}</button>
          </div>
        </div>
      </div>
    `;
  }

  root.innerHTML = html;
  lucide.createIcons();
}

function renderNotif() {
  const root = document.getElementById('notif-root');
  if (!state.activeNotif) { root.innerHTML = ''; return; }
  if (state.activeNotif === 'upcoming') {
    root.innerHTML = `
      <div class="pointer-events-auto bg-white border border-zinc-200 rounded-2xl shadow-xl p-4 anim-pop">
        <div class="flex items-start gap-3">
          <div class="w-8 h-8 rounded-full bg-zinc-100 text-xs font-semibold flex items-center justify-center shrink-0">K</div>
          <div class="flex-1 min-w-0">
            <p class="text-[10px] font-semibold tracking-wider text-zinc-400 uppercase">Starts in 10 min</p>
            <p class="text-xs font-bold text-zinc-900 mt-0.5">Your call with Kabir is coming up</p>
            <p class="text-[11px] text-zinc-500">Kabir Singh · Video · 30 min</p>
          </div>
          <button type="button" onclick="dismissNotif()" class="text-zinc-400 hover:text-zinc-700">×</button>
        </div>
        <div class="mt-3 grid grid-cols-2 gap-2">
          <button type="button" onclick="dismissNotif(); showToast('We will remind you in 5 minutes');" class="py-1.5 rounded-lg border border-zinc-200 hover:bg-zinc-50 text-xs font-medium text-zinc-700">Remind me in 5 min</button>
          <button type="button" onclick="dismissNotif(); state.callWindow='soon'; enterApp('bookings');" class="py-1.5 rounded-lg bg-[#18181b] hover:bg-zinc-800 text-white text-xs font-medium inline-flex items-center justify-center gap-1"><i data-lucide="video" class="w-3 h-3"></i>Open lobby</button>
        </div>
      </div>
    `;
  } else {
    root.innerHTML = `
      <div class="pointer-events-auto bg-white border border-zinc-200 rounded-2xl shadow-xl p-4 anim-pop">
        <div class="flex items-start gap-3">
          <div class="w-8 h-8 rounded-full bg-zinc-100 text-xs font-semibold flex items-center justify-center shrink-0">K</div>
          <div class="flex-1 min-w-0">
            <p class="text-[10px] font-semibold tracking-wider text-red-500 uppercase">• Live now</p>
            <p class="text-xs font-bold text-zinc-900 mt-0.5">Kabir is waiting — your call has started</p>
            <p class="text-[11px] text-zinc-500">Kabir Singh · Video · 30 min</p>
          </div>
          <button type="button" onclick="dismissNotif()" class="text-zinc-400 hover:text-zinc-700">×</button>
        </div>
        <div class="mt-3 grid grid-cols-2 gap-2">
          <button type="button" onclick="dismissNotif()" class="py-1.5 rounded-lg border border-zinc-200 hover:bg-zinc-50 text-xs font-medium text-zinc-700">Dismiss</button>
          <button type="button" onclick="dismissNotif(); state.callWindow='live'; enterApp('bookings');" class="py-1.5 rounded-lg bg-red-500 hover:bg-red-600 text-white text-xs font-medium inline-flex items-center justify-center gap-1"><i data-lucide="video" class="w-3 h-3"></i>Join now</button>
        </div>
      </div>
    `;
  }
  lucide.createIcons();
}

function renderToast() {
  const root = document.getElementById('toast-root');
  if (!state.activeToast) { root.innerHTML = ''; return; }
  const bg = state.activeToast.isGreen ? 'bg-emerald-600' : 'bg-zinc-900';
  root.innerHTML = `
    <div class="pointer-events-auto ${bg} text-white px-4 py-2.5 rounded-xl shadow-lg text-xs font-medium anim-pop flex items-center gap-2.5">
      <i data-lucide="check" class="w-4 h-4 shrink-0 ${state.activeToast.isGreen ? 'text-white' : 'text-emerald-400'}"></i>
      <span>${esc(state.activeToast.text)}</span>
      ${state.activeToast.hasUndo ? `<button type="button" onclick="triggerToastUndo()" class="underline font-semibold ml-1">Undo</button>` : ''}
    </div>
  `;
  lucide.createIcons();
}

export { renderOverlays, renderNotif, renderToast };
