# Shahzaib, portfolio

Next.js (App Router) · TypeScript · Tailwind CSS v4 · Framer Motion · Lenis · Phosphor icons · Geist.

## Run locally

```bash
npm install
cp .env.example .env.local   # then fill in the values
npm run dev
```

## Deploy to Vercel

1. Import the repository in Vercel. No build settings need changing.
2. Add the environment variables from `.env.example` in Project Settings, Environment Variables.
3. In Resend, verify your domain and use an address on it for `CONTACT_FROM_EMAIL`.
   Until then the form shows an inline error with a mailto fallback.

## Where things live

| What | Where |
| --- | --- |
| Project content and case studies | `src/lib/projects.ts` |
| Hero copy, tagline, FAQ, socials | `src/lib/site.ts` |
| Motion tokens (curve, durations, springs) | `src/lib/motion.ts` |
| Text styles, colours, view transition CSS | `src/app/globals.css` |
| Contact form server action | `src/app/actions.ts` |
| Images | `src/assets/images` |

## Placeholders to fill

Missing facts are shown on the page as dashed `{{placeholder}}` marks, never invented:

- FAQ answers in `src/lib/site.ts`: engagement types, tools, typical timeline, reply time
- Privacy page review note in `src/app/privacy/page.tsx`
- `NEXT_PUBLIC_SITE_URL` once the domain is known

## Motion

- Base curve `cubic-bezier(0.22, 1, 0.36, 1)`; only transform and opacity animate.
- Route changes and the card to case study morph use React `<ViewTransition>` (native in Next 16).
  Browsers without the View Transitions API navigate normally without the animation.
- `prefers-reduced-motion` turns off tilt, parallax, drag, the custom cursor, the magnetic pull,
  smooth scrolling and the word reveal; everything else becomes a plain opacity fade.

Animated counter adapted from React Bits CountUp (MIT). Geist is bundled for the social card
under the SIL Open Font License (`src/assets/fonts/OFL-LICENSE.txt`).
The VoiceBridge clips in `public/audio/voicebridge` were generated with Supertonic 3 by Supertone (OpenRAIL-M).
