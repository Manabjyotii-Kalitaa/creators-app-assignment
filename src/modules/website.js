// "Here's your website" live preview & theme/font customizer
import { state, COLORS, FONT_CLASSES, DEFAULT_AVATAR_SVG, YOGA_COVER_SVG } from '../state/store.js';
import { esc } from '../utils/helpers.js';

function renderWebsitePage() {
  const c = COLORS[state.siteColor] || COLORS.purple;
  const fontCls = FONT_CLASSES[state.siteFont] || 'font-geist';
  const displayName = (state.firstName.trim() || state.lastName.trim())
    ? `${state.firstName.trim()} ${state.lastName.trim()}`.trim()
    : 'Maya Chen';
  const displayUname = state.username.trim() || 'aanya';
  const avatarSrc = state.profilePhoto || DEFAULT_AVATAR_SVG;

  const posts = [
    { cat: 'Members Only', meta: 'Pinned · 1h ago', type: 'grid4', caption: "Sunday market haul + what's in my studio bag this week" },
    { cat: 'Public', meta: '2h ago', type: 'text', caption: "Three things I wish someone told me before my first year of teaching yoga: your body will not look like your students' bodies, rest is a practice not a reward, and the..." },
    { cat: 'Public', meta: '5h ago', type: 'grid3', caption: 'Studio shoot' }
  ];
  const visiblePosts = state.feedFilter === 'All' ? posts : posts.filter(p => p.cat === state.feedFilter);

  return `
    <div class="min-h-screen bg-white flex flex-col items-center px-4 sm:px-8 py-8 sm:py-10">
      <div class="text-center mb-7">
        <h1 class="text-2xl sm:text-3xl font-bold text-zinc-900 tracking-tight">Here's your website</h1>
        <p class="text-xs sm:text-sm text-zinc-500 mt-1.5">Preview and customize the look — you can always change this later.</p>
      </div>

      <div class="w-full max-w-[1120px] grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <div class="lg:col-span-8 bg-[#f4f4f6] border border-zinc-200 rounded-2xl overflow-hidden shadow-sm">
          <div class="px-4 py-2.5 flex items-center gap-3 border-b border-zinc-200/80 bg-[#f4f4f6]">
            <div class="flex items-center gap-1.5">
              <span class="w-2.5 h-2.5 rounded-full bg-zinc-300"></span>
              <span class="w-2.5 h-2.5 rounded-full bg-zinc-300"></span>
              <span class="w-2.5 h-2.5 rounded-full bg-zinc-300"></span>
            </div>
            <div class="bg-white border border-zinc-200 rounded-md px-3 py-0.5 text-[11px] text-zinc-600 font-medium">
              creators.app/${esc(displayUname)}
            </div>
          </div>

          <div class="bg-white ${fontCls}">
            <div class="px-4 py-2.5 border-b border-zinc-100 flex items-center justify-between text-[11px]">
              <div class="flex items-center gap-4">
                <span class="font-semibold text-zinc-900 border-b-2 pb-1 -mb-1" style="border-color:${c.hex}">Home</span>
                <span class="text-zinc-500">Exclusive</span>
              </div>
              <div class="flex items-center gap-2.5">
                <span class="font-medium text-zinc-700">Log In</span>
                <span class="px-2.5 py-1 rounded-md text-white font-semibold" style="background:${c.hex}">Join</span>
                <i data-lucide="send" class="w-3.5 h-3.5 text-zinc-400"></i>
              </div>
            </div>

            <div class="p-4 grid grid-cols-1 md:grid-cols-12 gap-4 items-start">
              <div class="md:col-span-4 space-y-3">
                <div class="border border-zinc-200/80 rounded-xl overflow-hidden bg-white">
                  <div class="h-28 w-full relative overflow-hidden">
                    <img src="${YOGA_COVER_SVG}" class="w-full h-full object-cover" alt="Cover" />
                  </div>
                  <div class="px-3 pb-3.5 text-center relative">
                    <div class="-mt-7 mx-auto w-14 h-14 rounded-full p-0.5 bg-white shadow" style="box-shadow:0 0 0 2px ${c.hex}">
                      <img src="${avatarSrc}" class="w-full h-full rounded-full object-cover" alt="${esc(displayName)}" />
                    </div>
                    <p class="mt-2 text-xs font-bold text-zinc-900 inline-flex items-center gap-1 justify-center">
                      ${esc(displayName)} <i data-lucide="badge-check" class="w-3 h-3 text-zinc-400"></i>
                    </p>
                    <p class="text-[9px] text-zinc-500 leading-relaxed mt-1">
                      Yoga teacher &amp; wellness coach · slow living advocate. Sharing what's helping me build a life that feels good, one mindful step at a time <span class="font-semibold" style="color:${c.hex}">see more</span>
                    </p>
                    <div class="mt-3 grid grid-cols-2 gap-1.5">
                      <button type="button" onclick="showToast('Send Enquiry preview')" class="py-1.5 rounded-md text-[9px] font-semibold text-white" style="background:${c.hex}">Send Enquiry</button>
                      <button type="button" onclick="showToast('Connect menu preview')" class="py-1.5 rounded-md border border-zinc-200 text-[9px] font-semibold text-zinc-700">Connect ▾</button>
                    </div>
                  </div>
                </div>
                <div class="border border-zinc-200/80 rounded-xl p-2.5">
                  <p class="text-[10px] font-semibold text-zinc-900 mb-2">Highlights</p>
                  <div class="flex items-center gap-1.5 overflow-hidden">
                    ${['Yoga','Recipes','Studio','Q&A','Travel'].map(h => `
                      <div class="flex flex-col items-center shrink-0">
                        <div class="w-8 h-8 rounded-md bg-zinc-200"></div>
                        <span class="text-[7px] text-zinc-500 mt-1">${h}</span>
                      </div>
                    `).join('')}
                  </div>
                </div>
              </div>

              <div class="md:col-span-5 space-y-3">
                <div class="flex items-center gap-1.5 text-[9px]">
                  ${['All','Members Only','Public'].map(f => `
                    <button type="button" onclick="state.feedFilter='${f}'; render();"
                      class="px-2.5 py-1 rounded-full font-medium transition ${state.feedFilter===f ? 'bg-zinc-900 text-white' : 'bg-zinc-100 text-zinc-600 hover:bg-zinc-200'}">${f}</button>
                  `).join('')}
                </div>
                <p class="text-[10px] font-semibold text-zinc-900">Recent</p>
                ${visiblePosts.map(p => `
                  <div class="space-y-1.5">
                    <p class="text-[8px] text-zinc-400">${esc(p.meta)}</p>
                    ${p.type === 'grid4' ? `
                      <div class="grid grid-cols-3 gap-1 h-28">
                        <div class="col-span-2 bg-zinc-200 rounded-md flex items-center justify-center"><i data-lucide="image" class="w-3.5 h-3.5 text-zinc-400"></i></div>
                        <div class="grid grid-rows-2 gap-1">
                          <div class="grid grid-cols-2 gap-1"><div class="bg-zinc-200 rounded-md"></div><div class="bg-zinc-200 rounded-md"></div></div>
                          <div class="grid grid-cols-2 gap-1"><div class="bg-zinc-200 rounded-md"></div><div class="bg-zinc-700 rounded-md text-white text-[9px] font-semibold flex items-center justify-center">+3</div></div>
                        </div>
                      </div>
                    ` : p.type === 'grid3' ? `
                      <div class="grid grid-cols-3 gap-1 h-24">
                        <div class="col-span-2 bg-zinc-200 rounded-md flex items-center justify-center"><i data-lucide="image" class="w-3.5 h-3.5 text-zinc-400"></i></div>
                        <div class="grid grid-rows-2 gap-1"><div class="bg-zinc-200 rounded-md"></div><div class="bg-zinc-200 rounded-md"></div></div>
                      </div>
                    ` : ''}
                    <p class="text-[9px] text-zinc-700 leading-relaxed font-medium">${esc(p.caption)}</p>
                  </div>
                `).join('')}
              </div>

              <div class="md:col-span-3 space-y-3">
                <div class="rounded-xl p-3 text-white h-32 flex flex-col justify-between" style="background:linear-gradient(135deg, ${c.hex} 0%, #1e1b4b 100%)">
                  <span class="text-[7px] font-semibold tracking-wider uppercase opacity-80">• Upcoming event</span>
                  <div>
                    <p class="text-[10px] font-bold leading-snug">Live Q&amp;A: Building a Slow Morning Routine</p>
                    <button type="button" onclick="showToast('Reminder set')" class="mt-2 px-2.5 py-1 rounded bg-white text-zinc-900 text-[8px] font-semibold">Set Reminder</button>
                  </div>
                </div>
                <div class="space-y-2">
                  <div class="flex items-center justify-between text-[9px]">
                    <span class="font-bold text-zinc-900">Subscriptions</span>
                    <span class="text-zinc-400">View all ›</span>
                  </div>
                  <div class="bg-zinc-50 border border-zinc-200/70 rounded-xl p-2.5">
                    <p class="text-[9px] font-semibold text-zinc-800">Community</p>
                    <p class="text-xs font-bold text-zinc-900 mt-0.5">₹199<span class="text-[8px] font-normal text-zinc-400"> /mo</span></p>
                    <p class="text-[8px] text-zinc-500 mt-0.5">Community posts &amp; Lives</p>
                    <button type="button" onclick="showToast('Community tier preview')" class="mt-2 w-full py-1 rounded text-[9px] font-semibold text-white" style="background:${c.hex}">Subscribe</button>
                  </div>
                  <div class="bg-zinc-50 border border-zinc-200/70 rounded-xl p-2.5">
                    <p class="text-[9px] font-semibold text-zinc-800">Inner Circle</p>
                    <p class="text-xs font-bold text-zinc-900 mt-0.5">₹599<span class="text-[8px] font-normal text-zinc-400"> /mo</span></p>
                    <p class="text-[8px] text-zinc-500 mt-0.5">Everything + 1:1 access</p>
                    <button type="button" onclick="showToast('Inner Circle tier preview')" class="mt-2 w-full py-1 rounded text-[9px] font-semibold text-white" style="background:${c.hex}">Subscribe</button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div class="lg:col-span-4 space-y-4">
          <div class="bg-white border border-zinc-200 rounded-2xl p-6 shadow-sm">
            <h2 class="text-base font-bold text-zinc-900">Make it yours</h2>
            <p class="text-xs text-zinc-500 mt-1 mb-5">Pick a look for your site. You can change this anytime.</p>
            <p class="text-xs font-medium text-zinc-600 mb-2.5">Color</p>
            <div class="flex items-center gap-4 mb-6">
              ${Object.entries(COLORS).map(([key, info]) => `
                <button type="button" onclick="state.siteColor='${key}'; render();" class="flex flex-col items-center gap-1.5 focus:outline-none">
                  <span class="w-9 h-9 rounded-full transition ${state.siteColor===key ? 'ring-2 ring-offset-2 ring-zinc-900' : 'hover:scale-105'}" style="background:${info.hex}"></span>
                  <span class="text-[10px] ${state.siteColor===key ? 'font-semibold text-zinc-900' : 'text-zinc-500'}">${info.label}</span>
                </button>
              `).join('')}
            </div>
            <p class="text-xs font-medium text-zinc-600 mb-2.5">Font</p>
            <div class="space-y-2">
              ${Object.keys(FONT_CLASSES).map(f => `
                <button type="button" onclick="state.siteFont='${f}'; render();"
                  class="w-full px-3.5 py-2.5 rounded-xl border text-left flex items-center gap-3 transition ${state.siteFont===f ? 'border-zinc-900 bg-zinc-50 font-semibold text-zinc-900' : 'border-zinc-200 bg-zinc-50/70 hover:bg-zinc-100 text-zinc-700'} ${FONT_CLASSES[f]}">
                  <span class="text-sm font-medium text-zinc-500">Aa</span>
                  <span class="text-xs">${f}</span>
                </button>
              `).join('')}
            </div>
          </div>
          <div class="bg-white border border-zinc-200 rounded-2xl p-5 shadow-sm space-y-3 text-xs text-zinc-700">
            <div class="flex items-center gap-2.5"><i data-lucide="image" class="w-4 h-4 text-zinc-500 shrink-0"></i><span>Post exclusive content for your subscribers</span></div>
            <div class="flex items-center gap-2.5"><i data-lucide="credit-card" class="w-4 h-4 text-zinc-500 shrink-0"></i><span>Sell memberships &amp; one-off unlocks</span></div>
            <div class="flex items-center gap-2.5"><i data-lucide="link-2" class="w-4 h-4 text-zinc-500 shrink-0"></i><span>Replace every other bio link with this one</span></div>
          </div>
        </div>
      </div>

      <div class="w-full max-w-[1120px] mt-6 flex flex-wrap items-center gap-3">
        <button type="button" onclick="enterApp('bookings-intro')"
          class="px-5 py-3 rounded-xl text-sm font-semibold text-white shadow-sm transition"
          style="background:${c.hex}">
          Complete Building the Website
        </button>
        <button type="button" onclick="enterApp('bookings-intro')"
          class="px-5 py-3 rounded-xl border border-zinc-200 bg-white hover:bg-zinc-50 text-sm font-medium text-zinc-700 transition">
          Skip to Dashboard
        </button>
      </div>
    </div>
  `;
}

export { renderWebsitePage };
