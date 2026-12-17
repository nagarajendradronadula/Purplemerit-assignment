# Creators.app — Creator Registration, Login & Bookings

Frontend implementation of the PurpleMerit assignment Figma design: the creator
registration & login flow (26 frames) and the bookings flow (19 frames),
including modal, error, empty and variant states. Built with React +
TypeScript + Vite. AI tools were used, as explicitly allowed by the assignment.

- **Live demo:** _deployment URL to be added_
- **Repository:** https://github.com/nagarajendradronadula/Purplemerit-assignment

## Run locally

```bash
npm install
npm run dev
```

## Build

```bash
npm run build
npm run preview
```

## Demo flow & credentials

The app is frontend-only; auth and booking data are mocked so every designed
state can be reviewed by clicking through. Start at the landing page and use
**Sign In / Join as Creator**.

| Scenario | What to enter | Result |
| --- | --- | --- |
| Existing account | `aanya@example.com` | Welcome back → password screen |
| Wrong password | `wrongpass` (or under 8 characters) | "Incorrect password" error |
| Correct password | Any password of 8+ characters | Opens Bookings |
| New account | Any other valid email, e.g. `you@example.com` | Create password → profile |
| Weak password | Under 8 characters | Weak-password error |
| Invalid email | e.g. `aanya@.com` | Inline validation error |
| Phone sign-in | "Use Mobile Number" → any 10-digit number | OTP screen |
| OTP | `482916` | Verified → profile completion |
| Wrong OTP | Any other 6 digits | "Incorrect code" error |
| Username taken | `creator` or `admin` on the profile screen | Taken error + suggestion chips |
| Photo required | Fill the profile, skip the photo, click Continue | "A profile photo is required" |
| Photo too large | Upload a non-PNG/JPG or a file over 5MB | Upload error state |
| Crop failure | "Simulate upload failure" inside the crop modal | Crop failed state with Try Again |

On the profile screen you can upload a real PNG/JPG (crop modal with zoom
slider) or use the built-in sample photo. Adding a photo turns Continue
purple, as designed, and leads to the **Your Website** customiser — theme
swatches and font options update the live preview, and **Publish** opens the
bookings first-time intro.

### Bookings demo states

- **Needs your action:** View details opens the side panel; **Accept booking**
  moves the request to Upcoming with a toast. **Decline** opens the decline
  modal (reason required by design); confirming removes the request, updates
  the stats and shows the refund toast.
- **Join window / Live / Notifications:** use the small "Demo states" panel in
  the right rail to switch Kabir's call between upcoming, join-window and
  live, preview both notification cards, reopen the first-time intro, or
  reset the demo data.
- **More menu (⋯):** reveals "Cancel all upcoming calls" with a confirmation.
- **Availability:** weekly toggles, add-hours editor with a time dropdown
  (in-use times disabled), copy-hours popover (days with identical hours are
  greyed out as "Same hours"), unavailable-days calendar for Oct 2026 with a
  booked-call conflict warning, and pricing edits. Saving shows the
  "Saving…" state, then a "Changes saved" toast; leaving or switching tabs
  with unsaved changes opens the unsaved-changes modal.

Hash routes for direct review: `#/` landing · `#/auth` sign-in ·
`#/bookings` bookings · `#/bookings/intro` first-time intro ·
`#/bookings/availability` availability & pricing.

## Design decisions

- **Design match first.** The auth card uses the exact Figma metrics
  (560px wide, 24px radius, 48px padding, 24px gap, `#E2E0E6` border,
  `0 4px 12px rgba(0,0,0,.08)` shadow) over the blurred lo-fi landing, as
  designed. Inter throughout; near-black primary buttons; green
  success/paid/available chips; purple reserved for the PRO-002 Continue
  button and the website theme picker, matching the design.
- **Frontend-only with mock data** (`src/data/mock.ts`) so reviewers can
  reach every error/modal/variant state without a backend. Demo rules above
  are deliberate and documented here.
- **Hash routing** so the deployed demo works on any static host
  (Vercel/Render) with no rewrite rules.
- **Consistent persona:** the Figma mixes `creators.app/aanya` and
  `creator.link/aisha`; the implementation uses `creators.app/aanya`
  consistently.
- Desktop-first at 1440px like the frames, responsive down to mobile with no
  horizontal scroll.

## Screenshots

_To be added after deployment — landing, sign-in, profile, website
customiser, bookings, availability._

## Project structure

```
src/
  App.tsx               hash routing
  components/ui.tsx     buttons, chips, avatars, modal, toast, icons
  data/mock.ts          persona, booking requests, upcoming calls, demo rules
  pages/AuthFlow.tsx    landing + registration/login + profile + website
  pages/BookingsFlow.tsx bookings shell, availability, modals, notifications
  styles/tokens.css     design tokens from the Figma inventory
  styles/global.css     component and layout styles
```

## Author

Naga Rajendra Dronadula — Junior Software Developer (React, Next.js, Node.js, TypeScript)
