// Application state, theme constants, and placeholder artwork
export const state = {
  screen: 'landing', // 'landing' | 'website' | 'app'
  appPage: 'bookings-intro', // 'home' | 'bookings-intro' | 'bookings' | 'availability' | 'pricing'
  sidebarOpen: false,

  authOpen: false,
  authStep: 'email', // 'email' | 'phone' | 'password-login' | 'password-signup' | 'otp' | 'forgot' | 'check-inbox' | 'profile' | 'crop'

  // Auth inputs
  email: '',
  phone: '',
  password: '',
  showPass: false,
  authError: '',
  otpDigits: ['', '', '', '', '', ''],
  otpTimer: 30,
  otpInterval: null,

  // Profile completion
  firstName: '',
  lastName: '',
  username: '',
  profilePhoto: null,
  pendingPhoto: null,
  profileError: '', // '' | 'too-large' | 'taken'
  cropZoom: 1.15,

  // "Here's your website" customizer (45.JPG)
  siteColor: 'purple',
  siteFont: 'Geist',
  feedFilter: 'All',

  // Bookings state (C1 / C48 / C50 / C23 / C36 / C32 / C49)
  callWindow: 'later', // 'later' (C1: 2h 15m) | 'soon' (C48: 8m) | 'live' (C50: live)
  requests: [
    {
      id: 'req-priya',
      name: 'Priya Sharma',
      handle: '@priya.wellness',
      meta: 'First-time booking',
      since: 'Fan since Aug 2026',
      type: 'Video',
      duration: '30 min',
      date: 'Thu, Oct 8 · 4:00 – 4:30 PM',
      dateFull: 'Thu, Oct 8 · 4:00 – 4:30 PM IST',
      price: 1500,
      respondIn: 'Respond in 22h',
      conflict: '1 other request for this time - the first one you accept gets the slot',
      message: "Excited to chat about my wellness routine — first time booking! I'd love tips on building a morning habit.",
      initial: 'P'
    },
    {
      id: 'req-rohan',
      name: 'Rohan Mehta',
      handle: '@rohan.lifts',
      meta: 'Booked 2 calls before',
      since: 'Fan since Mar 2026',
      type: 'Voice',
      duration: '15 min',
      date: 'Fri, Oct 9 · 11:00 – 11:15 AM',
      dateFull: 'Fri, Oct 9 · 11:00 – 11:15 AM IST',
      price: 800,
      respondIn: 'Respond in 40h',
      conflict: '',
      message: "Quick fitness Q&A, following up on your last reel.",
      initial: 'R'
    }
  ],
  upcoming: [
    { id: 'up-kabir', dayTop: 'TODAY', dayNum: '5', name: 'Kabir Singh', initial: 'K', time: '4:00 – 4:30 PM', type: 'Video', duration: '30 min', price: 1500, active: true },
    { id: 'up-ananya', dayTop: 'WED', dayNum: '7', name: 'Ananya Rao', initial: 'A', time: '6:00 – 6:15 PM', type: 'Voice', duration: '15 min', price: 800, active: false },
    { id: 'up-meera', dayTop: 'SAT', dayNum: '10', name: 'Meera Iyer', initial: 'M', time: '12:00 – 12:30 PM', type: 'Video', duration: '30 min', price: 1500, active: false }
  ],
  selectedRequestId: null, // C23 side panel
  declineModalReqId: null, // C36 modal
  declineReason: "I'm not available then",
  declineMessage: '',
  declineSendLink: true,
  showMoreMenu: false,     // C49
  showStatsRight: false,   // C32 extra stats after decline

  // Availability state (C5 / C25 / C26 / C26b / C27 / C40 / C41 / C42)
  availDirty: false,
  availSaving: false,
  timezone: 'Asia/Kolkata (IST)',
  addingSlotDay: null,
  newSlotStart: '7:00 PM',
  newSlotEnd: '9:00 PM',
  copyPopoverDay: null,
  copyTargets: ['Tuesday', 'Wednesday', 'Thursday', 'Friday'],
  weeklyHours: [
    { day: 'Monday', enabled: true, slots: ['10:00 AM – 1:00 PM', '3:00 – 6:00 PM'] },
    { day: 'Tuesday', enabled: true, slots: ['10:00 AM – 1:00 PM', '2:00 – 6:00 PM'] },
    { day: 'Wednesday', enabled: true, slots: ['10:00 AM – 6:00 PM'] },
    { day: 'Thursday', enabled: true, slots: ['11:00 AM – 1:00 PM', '2:00 – 6:00 PM'] },
    { day: 'Friday', enabled: true, slots: ['10:00 AM – 4:00 PM'] },
    { day: 'Saturday', enabled: true, slots: ['11:00 AM – 2:00 PM'] },
    { day: 'Sunday', enabled: false, slots: [] }
  ],
  unavailableDays: [
    { id: 'u1', label: 'OCT', range: '15–18', title: 'Travelling', sub: 'Unavailable all day' }
  ],
  showUnavailModal: false,
  unavailStart: 20,
  unavailEnd: 22,
  unavailNote: 'Goa shoot',
  breakBetween: '15 min',
  noticeBefore: '24 hours',
  bookUpTo: '30 days ahead',
  pendingNav: null, // { type: 'page' | 'tab', target: string }

  // Pricing tab
  pricingVideo30: 1500,
  pricingVoice15: 800,
  pricingBrand60: 8000,

  // Notifications & Toasts
  activeNotif: null, // null | 'upcoming' | 'live'
  activeToast: null  // { text, hasUndo }
};

export const TIME_OPTIONS = [
  '9:00 AM','10:00 AM','11:00 AM','12:00 PM','1:00 PM','2:00 PM',
  '3:00 PM','4:00 PM','5:00 PM','6:00 PM','7:00 PM','8:00 PM','9:00 PM'
];

export const COLORS = {
  purple:   { label: 'Purple',   hex: '#5b3df5', hover: '#4c2ee0' },
  charcoal: { label: 'Charcoal', hex: '#111115', hover: '#27272a' },
  orange:   { label: 'Orange',   hex: '#f95700', hover: '#e04e00' },
  red:      { label: 'Red',      hex: '#e12d2d', hover: '#c82323' }
};

export const FONT_CLASSES = {
  'Geist': 'font-geist',
  'Figtree': 'font-figtree',
  'DM Sans': 'font-dmsans',
  'Urbanist': 'font-urbanist'
};

export const DEFAULT_AVATAR_SVG = 'data:image/svg+xml;utf8,' + encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 300">
    <defs>
      <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#f5d0fe"/>
        <stop offset="50%" stop-color="#e0e7ff"/>
        <stop offset="100%" stop-color="#c7d2fe"/>
      </linearGradient>
    </defs>
    <rect width="300" height="300" fill="url(#bg)"/>
    <circle cx="150" cy="112" r="52" fill="#312e81" fill-opacity="0.18"/>
    <circle cx="150" cy="108" r="46" fill="#fef3c7"/>
    <path d="M98 118c0-38 24-66 52-66s52 28 52 66c-12-18-28-26-52-26s-40 8-52 26z" fill="#18181b"/>
    <circle cx="133" cy="112" r="4" fill="#18181b"/>
    <circle cx="167" cy="112" r="4" fill="#18181b"/>
    <path d="M138 130c7 6 17 6 24 0" stroke="#e11d48" stroke-width="3" fill="none" stroke-linecap="round"/>
    <path d="M62 292c12-68 48-106 88-106s76 38 88 106" fill="#18181b" fill-opacity="0.88"/>
  </svg>`
);

export const YOGA_COVER_SVG = 'data:image/svg+xml;utf8,' + encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 220">
    <defs>
      <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#9ca3af"/>
        <stop offset="45%" stop-color="#d6d3d1"/>
        <stop offset="72%" stop-color="#fdba74"/>
        <stop offset="100%" stop-color="#f472b6"/>
      </linearGradient>
    </defs>
    <rect width="400" height="220" fill="url(#sky)"/>
    <rect y="162" width="400" height="58" fill="#1f2937" fill-opacity="0.85"/>
    <circle cx="290" cy="128" r="26" fill="#fff7ed" fill-opacity="0.7"/>
    <path d="M175 162 L195 102 L222 86 L252 62 L258 68 L228 96 L210 112 L225 162 L212 162 L200 124 L188 162 Z" fill="#111827"/>
    <circle cx="212" cy="82" r="9" fill="#111827"/>
    <path d="M150 118 L195 102" stroke="#111827" stroke-width="7" stroke-linecap="round"/>
  </svg>`
);
