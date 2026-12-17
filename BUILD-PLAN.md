# PurpleMerit assignment — build plan & status

**Deadline:** Saturday 19 Dec 2026, 2:00pm IST
**Submission needs:** GitHub repo link + deployed app link (via PurpleMerit's submission form)
**Judged mainly on:** design match to Figma. AI tools explicitly allowed.
**Scope:** frontend-only with mock data — no real auth/booking APIs.

All 45 frames were inventoried from the Figma file (26 registration/login +
19 bookings) and grouped into screens + states before building.

## Status

- [x] Inventory all 45 frames (text, layout, colours, states)
- [x] Design tokens from inventory (`src/styles/tokens.css`)
- [x] Landing lo-fi dummy page with Sign In / Join as Creator
- [x] Auth card flow: email (disabled/filled/error), phone toggle, OTP
      (correct/error/resend timer), existing account, forgot/reset/check
      inbox, new account (weak-password error), social buttons
- [x] Profile completion: username-taken suggestions, avatar upload, crop
      modal with zoom, upload-failed and upload-error states, purple Continue
- [x] Your Website customiser: theme swatches + fonts recolour/retype the
      live preview, copy link, Publish
- [x] Bookings shell + landing: stats, needs-action, upcoming, right rail
- [x] View-details side panel; accept → upcoming + toast; decline modal with
      reasons → refund toast, stats update
- [x] First-time intro screen
- [x] Availability + Pricing: weekly toggles, add-hours time dropdown with
      in-use times disabled, copy-hours popover with same-hours greying,
      unavailable-days Oct 2026 calendar with conflict warning,
      Saving… → Changes saved, unsaved-changes modal on leave/tab switch
- [x] Join-window and live states, more-menu cancel-all, both notification
      cards (reachable via the labelled Demo states panel in the right rail)
- [x] Responsive pass (desktop-first, no horizontal scroll at 1024/768/390)
- [x] `npm run build` passes (TypeScript clean); preview smoke-tested
- [x] Pushed to https://github.com/nagarajendradronadula/Purplemerit-assignment
- [ ] Deploy to Vercel/Render (needs Naga's sign-in) and add the live URL
      to the README
- [ ] Add screenshots to the README after deployment
- [ ] Submit repo + deployed links via PurpleMerit's submission form
      before Sat 19 Dec, 2:00pm IST

## Notes

- Demo credentials/rules are documented in the README (existing account
  `aanya@example.com`, OTP `482916`, wrong password `wrongpass`, taken
  usernames `creator`/`admin`).
- The Figma mixes `creators.app/aanya` and `creator.link/aisha`; the build
  uses `creators.app/aanya` consistently.
- Colours/sizes marked as estimates in the inventory (signed-out inspection,
  no Dev Mode values) were used as given; exact auth-card metrics are exact.
