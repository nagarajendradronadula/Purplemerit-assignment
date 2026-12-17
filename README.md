# PurpleMerit — Creator Registration, Login & Bookings (Frontend Assignment)

Frontend implementation of the PurpleMerit Figma design: creator registration &
login flow plus the bookings flow, built with React + TypeScript + Vite.

- **Live demo:** _add Vercel/Render URL here_
- **Design:** implemented from the assignment Figma (26 registration/login frames,
  19 booking frames, including modal and variant states)

## Run locally
```bash
npm install
npm run dev
```

## Build
```bash
npm run build
```

## Notes
- Frontend-only: authentication and booking data are mocked (`src/data/mock.ts`)
  so every designed state (error, empty, success, modal) can be reviewed.
- Design tokens (colours, type, spacing, radii) live in `src/styles/tokens.css`
  and mirror the Figma values.
- Shared UI primitives are in `src/components/ui.tsx`.

## Author
Naga Rajendra Dronadula — Junior Software Developer (React, Next.js, Node.js, TypeScript)
