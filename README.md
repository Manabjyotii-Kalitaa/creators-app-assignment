# Creators.app — Login & Bookings Frontend

Frontend implementation of the **Creators.app** onboarding, login, website preview, and bookings dashboard flows (React + Vite).

## Project Structure

```
src/
├── state/store.js          # App state, theme constants, mock seed data
├── utils/helpers.js        # Escaping, clipboard, toast, alert & OTP helpers
├── modules/
│   ├── auth.js             # Landing, Email/Phone Login, Signup, OTP, Forgot Password, Profile & Crop
│   ├── website.js          # "Here's your website" live preview & theme/font customizer
│   ├── bookings.js         # App shell, Bookings intro (C0), Dashboard (C1/C48/C50), Cancel All (C49)
│   ├── availability.js     # Availability & Pricing tabs (C5, C25–C27, C40–C42)
│   └── overlays.js         # Side panel (C23), Decline modal (C36), Unavailable days, Call alerts (C51)
├── styles/app.css          # Custom animations, checkerboard, fonts
├── App.jsx                 # React root shell
└── main.jsx                # Entry point wiring modules and React mount
```

## Dummy Test Credentials (No Backend Required)

- **Existing Account Login**: Any email without `new` (e.g. `aanya@example.com`)
  - Working password: any value except `wrong` (e.g. `Pass@123`)
  - Wrong-password error state: `wrong`
- **New Account Sign Up**: Any email containing `new` (e.g. `new.creator@example.com`)
  - Valid password: 8+ chars with letter, number, and symbol (e.g. `Pass@123`)
  - Weak-password error state: `weak123`
- **Phone OTP**: Any 10+ digit number (e.g. `+91 98765 43210`)
  - Working 6-digit code: `482916` (any 6 digits except `000000` / `123456`)
  - Invalid OTP error state: `000000` or `123456`
- **Profile Completion**:
  - Photo required error: fill First Name, Last Name, Username, then click **Continue** without uploading a photo
  - Username taken error: type `taken` in the Username field
- **Bookings & Alerts**:
  - Use the **State:** toggle on the Bookings dashboard to cycle `C1 (2h 15m)` → `C48 (8 min)` → `C50 (Live)`
  - Click **•••** on any Upcoming call row to reveal **Cancel all upcoming calls**
  - Open **Home** in the sidebar to trigger **Test 10m alert** and **Test live alert**

## Run Locally

```bash
npm install
npm run dev
```

## Deploy to Vercel

1. Push this folder to a new **GitHub** repository.
2. Sign in to [Vercel](https://vercel.com) with GitHub and click **Add New → Project**.
3. Import the repository (Vercel auto-detects **Vite** with `npm run build` and output `dist`).
4. Click **Deploy** to get your live public URL.
