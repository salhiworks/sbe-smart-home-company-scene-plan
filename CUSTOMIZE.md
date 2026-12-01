# Making Roomtone yours

Most of the website is the owner's to change in the dashboard, without code.
A few things are code on purpose: the layout, the services' questions, the
room drawings, the colours a design can carry, the bundled photographs.

## In the dashboard (`/admin/`)

**Settings** — the business's name (it is the wordmark, the page titles and
the footer), phone, email, address, messaging link, the website's address,
**Region and currency** (language, time zone, currency — prices show only
once a currency is chosen), **Service areas** (name + postcode beginnings),
taking online requests on or off, **Email** (the sender name and address
request emails come from — a separate setting: change the sender name too
when you rename the business). The default words of the website name no
business and no town: read every section of **Website** anyway and make it
yours.

**Services** — names, summaries, descriptions, starting price and price note,
a photo per service, which services are offered, and the request form's
questions. In a description, lines that start with `- ` become the
**Included** list on the service page; blank lines separate paragraphs.

**Projects** — the portfolio ("Rooms"): title, place (an area — never a
client's address), month, services, summary, story and photos. Give a pair
of photos the roles **Before** and **After** with the same pair number and
the project page shows a before-and-after comparison. Only published
projects are public. Use your own installations, with your clients'
permission — and never show a keypad, a screen or a cabinet in a way that
reveals a client's codes, network names or anything about their security.

**Website** — the words and pictures of `src/site/content.ts`:

| Section | What it controls |
|---|---|
| Brand | logo (optional; otherwise the name is set as the wordmark beside the keypad mark), accent colour (Satin brass, Graphite, Dark bronze, Slate, Aubergine — named after keypad finishes; every one keeps text readable), the short descriptor beside the name |
| Home page — top | the line above the headline, the headline (put words between `*asterisks*` to set them in the accent colour, on their own line), the introduction, the main photo (portrait: it is seen through the doorway), the button, the second link (by default it jumps to the Scene Plan), and the first section ("Technology that sits quietly in the room") title and text |
| The Scene Plan | show it or not, its title, introduction and small print, and for each of the six rooms (kitchen, sitting room, bedroom, study, media room, garden): its name; **what is installed**, one line per system (lighting, blinds and curtains, heating, music, screen and sound, Wi-Fi) — **leave a line empty and that system is not offered in that room**; and **the keypad's buttons** (up to five): the engraving (one short word — Cook, Film, Rest, Off), what the lights, the blinds, the heating, the music and the screen do, and seven switches that tell the drawing what to show (ceiling lights on, lamps and feature lights on, dimmed low, blinds half-way, blinds closed, music playing, screen on). Empty a room's buttons to leave it out. Keep the words true to how you would really set a room up, name buttons after what people do — never a time of day and never "away" — and keep the small print: it is a planning drawing, never a control |
| Home page — sections | the services' title and introduction, **where the house is up to** (the three stages and their words), the examples' title and introduction, the steps of "From a first message to the handover", **What we never ask, and never promise** (up to six plain notes — keep "No passwords, no codes" and "No “works with everything”" true to how you work), the closing call to action |
| About page | title, introduction, text, photo, up to four principles |
| Service areas page | title, introduction, photo (the list itself is in Settings) |
| Contact page | introduction, when you answer (optional) |
| Questions and answers | up to eight, shown on Contact and Start your brief |
| Privacy page | the text. **Check it against how you really handle requests before publishing** |
| Footer | short line, legal line (company number…), Instagram, “Owner sign-in” link on or off |
| Search engines | the home page's description |

Save draft → Preview → Publish. Published words show at once; the pages search
engines read change at the next build (README, “Publishing”).

## The Scene Plan and the request form

The Scene Plan's **Ask about this plan** opens the form with the service, the
rooms and the systems answered. It maps:

- rooms → the form's `rooms` options (kitchen, sitting-room, bedroom, study,
  media-room, garden);
- systems → the form's `systems` options (lighting, shading, heating, music,
  cinema for "Screen and sound", network for "Wi-Fi");
- the service → one system across the whole plan asks that system's own
  service (lighting → Lighting and scenes, and so on); anything more asks
  "A whole home, planned".

The form fills these in **once**, only into empty answers and only with
options the chosen service offers. If you rename an option in the dashboard,
keep its id; if you remove an option, the plan simply stops filling it in.

## The budget band

The form's budget question is an ordinary select question of the niche
(`budget_band`: under £5,000 … more than £100,000, and "Not sure"), so it
works from the first installation. The engine also has its own budget field
(Settings → Request form → budget, with your own ranges in your currency):
use **one or the other**, never both — if you switch the engine's on, remove
`budget_band` from each service's questions in the dashboard. Outside the UK,
relabel the bands in the dashboard; never reuse an option id for a different
band. A budget band is never a price, and nothing on this website is one.

## Selling outside the UK

The demo business is in Cambridge, so the samples are British: English as
written in the UK, pounds, the London time zone, UK postcode districts. A
business elsewhere changes these in the dashboard, without code:

- **Settings → Region and currency.** *Language and region* (a code such as
  `en-US`, `en-IE`, `fr-FR`) sets how dates and amounts are written and
  the language every page declares (`<html lang>`, written into the pages at
  the next build). *Currency* — choose it before entering prices: it cannot
  change once amounts are recorded. *Time zone* — request times follow it (a
  new installation starts on UTC).
- **Phone numbers.** Write the public phone (Settings → Contact methods) the
  way your customers dial it. The call link keeps only the digits and a
  leading `+`.
- **Regulations.** The plain note about Part P and the FAQ are written for
  England and Wales. Elsewhere, say what applies where you work (in Scotland,
  for example, electrical work falls under the building standards system).
- **Words that are code.** The form's own labels ("Where is the house?",
  "Your name"…), the system names in the Scene Plan and the page furniture
  are English in `src/quote/QuoteForm.tsx`, `src/site/scene-plan.ts`,
  `src/components` and `src/pages`; change them there for another language.
  Everything the owner writes is in the dashboard.

## In the code

| To change | Edit | Then |
|---|---|---|
| The services and their questions for a **new** installation | `src/site/niche.ts` | `setup` installs them in a new project. On a running website, change them in the dashboard instead — never reuse an option id for a different meaning |
| The defaults of the dashboard's fields, or add a field | `src/site/content.ts` (+ the component that shows it) | Keep field ids: they are the stored keys |
| The accent colours the owner may choose | `src/site/palette.ts` → `ACCENTS` | Each must keep 4.5:1 contrast as text on limewash (`#e9e7e2`), the plate (`#f5f4f0`) and stone (`#dedbd4`), and with white text on it — check before adding one |
| The rooms or systems the Scene Plan knows | `src/site/scene-plan.ts` (`ROOMS`, `SYSTEMS`) and a drawing in `src/components/RoomDrawing.tsx` | A room's `formRoom` must be an option id of `rooms` in `niche.ts`; a system's `formOption` an option id of `systems`, its `service` a service slug. A new room also needs its fields — they are made from `ROOMS` in `content.ts` |
| Which room the Scene Plan opens on per service page | `src/pages/Pages.tsx` → `SERVICE_ROOM` | — |
| Which step of the form a question appears on | `src/quote/QuoteForm.tsx` → `HOUSE_KEYS` ("The house"), `ROOM_KEYS` ("The rooms"), `TIMING_KEYS` ("Timing and budget"); every other question is on "The work" | — |
| Colours, type, spacing | `src/styles/index.css` (tokens at the top) | DESIGN.md says what each is for |
| The demo | `src/site/demo.ts` | Fictional data only: `.example` addresses, drama-range phone numbers |
| The address and indexing | `.env` → `SITE_URL`, `SITE_INDEXING=off` | — |

### Replacing the bundled photographs

The bundled photographs are real stock photographs under the Pexels licence
(PHOTOS.md; credits in ASSETS.md) — illustration, never your business's work.
They fill the home page, the service pages and the About and Areas pages
until the owner uploads photos in the dashboard — the dashboard's photos
always win. Projects never use bundled photos on a live website.

To change the bundled set itself: put your masters (at least 2000 px wide)
in a folder **outside** the repository, edit `photos.json` (one entry per
photo: id, master file, widths, crop, alternative text), then in this folder:

```bash
npm install --no-save sharp@0.34.5          # once: the image tool (not part of the website)
node scripts/process-photos.mjs --masters <folder>
```

It writes AVIF and WebP at three or four widths to `public/photos/` and the
registry `src/site/photos.generated.ts`. Update PHOTOS.md with where each
photo came from and its licence. Never hotlink; never use a photo whose
licence you cannot state.

### What to leave alone

- The request form's rules (validation, request keys, retries, a changed
  form, a paused business) belong to the engine's form controller. Change the
  layout in `src/quote/QuoteForm.tsx`, never the rules.
- `src/site/templates.tsx` renders the same components the browser does; the
  data it embeds is public data only. Never pass it anything private.
- The dashboard is the engine's (`/admin/`). Do not build another one.

## Your registrations, memberships and insurance

The demo names none, because a demonstration business has none.

- **Electrical work (England and Wales).** New circuits, and some lighting
  and electrical work in a home, are notifiable under Part P of the Building
  Regulations: they are self-certified by an electrician registered with a
  competent person scheme, or certified through a registered third-party
  certifier or the council's building control. The default plain note says
  only that such work is certified when it is done. If you, or the
  electricians you work with, are registered with a scheme, say so **in your
  own words** — the About text, an FAQ answer or the footer's legal line —
  with the scheme's name exactly as your registration states it, only while
  it is current, and never with a scheme's logo unless the scheme allows it.
- **Trade associations and manufacturers.** If you are a member of a trade
  association for home technology integrators, or an authorised dealer or
  installer for a manufacturer, you may say so where it is true and current
  — never as a partnership the manufacturer has not agreed to, never with a
  logo you are not licensed to use. The website deliberately names no brand.
- **Gas, boilers and heat pumps.** The heating service says that gas and
  boiler work is for a registered engineer, and that you work alongside
  theirs. If you hold registrations for heating work yourself, add them the
  same way.
- **Insurance.** If you hold public liability or professional indemnity
  insurance, add it only as your policy states it.

Never write "certified", "approved", "accredited" or "award-winning" unless
it is true and you can show it.

## Honest promises

- **No compatibility promises.** The default words say that what connects to
  what is checked at a visit. Do not add "works with everything", "works with
  any device" or a list of logos. Name platforms only generally (a voice
  assistant, a smart thermostat).
- **No security promises.** Do not call a system "unhackable", "secure",
  "bank-grade" or similar. If you install door entry, say what it does, not
  what it prevents.
- **No emergency service.** A request form is not a call-out line. If you
  offer urgent support for systems you look after, say how it really works,
  in your own words, without "24/7" unless it is true.
- **No prices.** The service pages say how each is priced ("A written
  proposal after a visit"). A starting price appears only if you enter one in
  the dashboard and choose a currency.

## What the form never asks

No passwords, Wi-Fi or network names, access, door or alarm codes, details of
a security system, when the house is empty, a street address, or payment
details. The notes field, the network question, "What is there already?",
the existing-system question, the request page's aside, the privacy text and
the FAQ say so. If you change the questions in the dashboard, keep it that
way: what a survey needs, you collect at the visit — and never through this
website.
