# PurpleMerit assignment — build plan

**Deadline:** Saturday 19 Dec 2026, 2:00pm IST
**Submission needs:** GitHub repo link + deployed app link (form expected by email 17 Dec)
**Judged mainly on:** design match to Figma. AI tools explicitly allowed.
**Scope decision (recommended):** frontend-only with mock data — no real auth/booking APIs.

## What we know about the Figma (read-only overview, 16 Dec)
- `01 — Creator Registration & Login`: 26 frames
- `Bookings`: 19 frames (step flow + modal/variant states)
- White desktop screens, dark primary buttons, green accents in bookings
- Exact text / colours / spacing / assets still need Naga's Figma sign-in (or frame screenshots)

## Order of work once Figma is inspectable
1. **Inventory first (30 min):** list every frame name in the table below, group variants
   (default / hover / error / empty / filled / modal) under one screen each.
   45 frames almost certainly collapse to ~10–14 real screens + states.
2. **Tokens:** fill `src/styles/tokens.css` from Figma inspect — colours, font, sizes,
   radii, shadows, spacing. Every component reads tokens only; no hard-coded values.
3. **Shared components:** Button, Input, Select, Checkbox, Card, Modal, Stepper,
   Header/Sidebar — build once in `src/components/ui.tsx`, reuse everywhere.
4. **Registration & login flow** (pages/AuthFlow.tsx), then **Bookings flow**
   (pages/BookingsFlow.tsx) with mock data from `src/data/mock.ts`.
5. **States pass:** error, empty, loading, success, modal open/close for every screen
   that has a variant frame. This is where design-match marks are usually won/lost.
6. **Responsive check:** desktop-first (frames are desktop), but no horizontal scroll
   at 1024 / 768 / 390 widths.
7. **Deploy early:** push to GitHub + Vercel on day 1 of building, not the last day.
   A live link that exists beats a perfect local build.
8. **Final QA vs Figma:** side-by-side screenshot each screen against its frame;
   fix spacing/type before adding anything extra.

## Frame inventory (fill during Figma inspection)
| # | Figma frame name | Screen / state | Route | Done |
|---|------------------|----------------|-------|------|
| 1 |                  |                |       |      |

## Timeline
- **Thu 17 Dec:** Figma sign-in → inventory + tokens + shared components + auth flow.
  Watch Gmail for the submission form.
- **Fri 18 Dec:** bookings flow + states pass + deploy to Vercel + repo README.
- **Sat 19 Dec morning:** side-by-side QA, fix, submit well before 2:00pm.
  Keep Saturday afternoon as buffer only — do not plan new work into it.

## Still needed from Naga
1. Figma sign-in in Muse's browser (or good-resolution screenshots of all frames) — to start.
2. GitHub repo under his personal account (or approval to push) — before deploy.
3. Vercel/Render sign-in or approval — before deploy.
4. Approval before final submission form is sent.

## Risks
- 45 frames is the risk: if variants are treated as separate screens, time explodes.
  Inventory-and-group first is the mitigation.
- Deploy/account steps are the classic last-day blocker — do them Fri at the latest.
