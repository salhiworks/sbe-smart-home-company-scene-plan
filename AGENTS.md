# For AI coding agents — the Roomtone starter

A static website for a smart home installation company on the Service
Business Engine (`@profitstudio/service-business-engine` 1.0.0 from npm, pinned: `service-business-engine.lock.json`). Vite 8 + React 19 +
TypeScript, plain CSS. The engine's own rules come first — read them in the
installed package:

```
node_modules/@profitstudio/service-business-engine/docs/AGENT-GUIDE.md   rules for agents (secrets, setup, exit codes)
node_modules/@profitstudio/service-business-engine/docs/VITE.md          build, pages, hosting
node_modules/@profitstudio/service-business-engine/docs/API.md           every function
```

## Rules

1. **Engine boundaries.** Use only the package's public entries
   (`virtual:service-business-engine`, `…/form`, `…/react`, `…/demo`,
   `…/vite`, the root). Never import from `node_modules/…/dist/*` paths, never
   query a table, never put a secret anywhere in this folder. Never build a
   second dashboard: `/admin/` is the engine's.
2. **The form's rules are the engine's.** `src/quote/QuoteForm.tsx` lays out
   the controller's state; validation, request keys, retries, paused and
   changed forms stay in the controller.
3. **Pages are written at build time.** `src/site/templates.tsx` renders the
   same components as the browser from **published** data; `main.tsx` takes
   the HTML over (hydration). Anything that renders differently on the server
   and in the browser (dates of "now", random values, browser-only APIs during
   the first render) breaks it — use `useMounted()` for browser-only parts.
   The Scene Plan is rendered at build time on its first room and button, so
   the browser's first render matches; a `?room=` address is applied after.
4. **Content is bounded.** New owner-editable content goes into
   `src/site/content.ts` with a default and a stable id; never an unrestricted
   page builder. Accent colours only from `ACCENTS` (contrast-checked).
5. **Honesty.** Roomtone and its example rooms are demonstration content;
   the bundled photographs are real stock photographs (Pexels licence,
   PHOTOS.md), never presented as this business's work, and never described
   as showing equipment they do not show. Never generate photographs with AI,
   never add a visible stock credit or branding, never pair unrelated photos
   as a before and after, never invent reviews, ratings, testimonials,
   clients, certifications, memberships, partnerships with manufacturers,
   awards, years in business, warranties or guarantees. Demo data stays
   fictional (`.example`, drama-range numbers). Smart homes especially: no
   compatibility or security guarantees ("works with everything",
   "unhackable", "secure"), platforms and brands named only generally and
   never as partnerships, no "24/7" or emergency promises, no prices or price
   calculators, no scheduling or availability.
6. **What the form never asks.** No passwords, Wi-Fi or network names, access,
   door or alarm codes, details of a security system, when the house is
   empty, a street address or payment details. The notes field, the
   network, existing-equipment and system questions, the request page's
   aside, the privacy text and the FAQ all say so — keep every one if you
   change the copy.
7. **The Scene Plan is data, not code — and never a control.** What each room
   has (one line per system) and each keypad button's engraving, words and
   drawing switches are owner content (`plan.<room>.*` in `content.ts`). The
   rooms map to the form's `rooms` option ids and the systems to its
   `systems` option ids and services in `src/site/scene-plan.ts`; keep them in
   step with `src/site/niche.ts`. Buttons are activities (Cook, Film, Rest) —
   never a time of day and never "away". Nothing in it may ever talk to a
   device, a hub or a network.
8. **Modes never stand in for each other.** No demo or preview fallback in a
   live build; the demo makes no network request.
9. **Upgrading the engine** — README "Updating the engine"; always
   `npm run verify:engine` afterwards.
10. **The security check is the engine's and optional.** `src/quote/QuoteForm.tsx`
   uses `useTurnstile` + `<Turnstile>` (README, “A security check on the
   form”). Never load Cloudflare's script yourself; never put the Turnstile
   secret key in a `VITE_` variable (it goes in `.sbe/setup.env`). Off — no
   `VITE_TURNSTILE_SITE_KEY` — nothing renders and nothing loads.

## Checks before you finish

```bash
npm run typecheck && npm run build:demo && npm test
```
