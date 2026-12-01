# Roomtone — design

A website for a smart home installation company: lighting control, heating
control, motorised blinds and curtains, music and cinema rooms, Wi-Fi and
wiring, and looking after systems already installed. Roomtone (Cambridge) is
a **fictional demonstration business**; its examples are stock photographs,
never its work.

Concepts explored before building: `concepts/smart-home-company-scene-plan/`
(A — the Scene Plan, chosen; B — Hidden in Plain Sight; C — the Patch Panel).

## The business

Researched from UK installers' own process pages, CEDIA's homeowner guidance,
lighting-control manufacturers' keypad engraving forms and the Planning
Portal's Part P pages (2026-11-29):

- **What is sold.** Integrators sell rooms that behave together: lighting
  grouped into scenes on engraved keypads, heating zoned room by room,
  motorised blinds and curtains on the same keypads, music in several rooms
  and cinema rooms, and the network everything depends on (access points
  cabled into ceilings, a ventilated cabinet). Most also take over and
  support systems other installers fitted.
- **How a job runs.** A first conversation, then a visit before any proposal
  (CEDIA's advice to homeowners: the integrator looks at the space first);
  a written design and price; in a build, a cable schedule the electrician
  follows at first fix; second fix, programming and commissioning; a
  handover where the owner is shown each room. Keypad engraving schedules are
  sent to the homeowner to approve — and naming scenes is known as the slow
  part of a project.
- **What decides the method: the stage of the house.** A house being built or
  stripped back is cabled while walls are open; a finished, lived-in home
  usually takes wireless or hybrid equipment (dimmers and modules that fit the
  existing boxes, battery blind motors), with far less disruption. Period and
  listed buildings favour wireless where chasing cables would damage the
  fabric. So the form asks where the house is up to, its rough age and who
  else is working on it.
- **What a contractor needs to reply:** what the work is (which systems),
  the kind of house, its age and stage, who else is involved, which rooms and
  roughly how many, what is already there in general terms (smart speakers, a
  smart thermostat, mesh Wi-Fi, a TV to keep, an older system), the timing
  (often the build programme) and a budget band.
- **What is never asked.** Passwords, Wi-Fi or network names, access, door or
  alarm codes, details of a security system, when the house is empty, a
  street address, payment details. A request never needs them; a survey
  collects what it needs in person. The form says so at the points where a
  visitor might volunteer them (the network question, "What is there
  already?", the existing-system question, the notes) and in an aside.
- **Honest limits.** No compatibility promises ("works with everything") —
  what connects to what is checked at a visit; no security promises
  ("unhackable"); platforms named only generally; no prices online.
  Electrical work in dwellings in England and Wales is under Part P —
  notifiable work self-certified by a registered competent person or through
  building control (an owner note in CUSTOMIZE.md for their own
  registration). Gas and boiler work is for a registered engineer.

## Name check

"Roomtone" was chosen after checking three candidates on 2026-11-29 (web
search, Companies House listings):

- **Roomtone** — no smart home, lighting, audio-visual or home technology
  business found under the name in the UK or elsewhere. Found: Roomtone LLC
  (a US producer of music films and live events, roomtone.co) and Roomtone
  Records Limited (Bristol, 2025, a record label). Neither is in or next to
  home technology installation. Chosen.
- **Lanthorn** — rejected: Lanthorn Data Solutions Limited (IT consultancy,
  Kent) is a neighbour of the Wi-Fi and network service.
- **Ambry** — set aside: an Ambry Ltd (Northampton, 2024) of unknown trade.

The batch's other brands, and the brands of the twenty earlier starters, are
all different words.

## The idea: the wall by the door

The one object every premium installation leaves on the wall is the
engraved keypad by the door. The site is built around it: limewash walls,
a satin plate, engraved small capitals, keys with a small indicator light.
The hero is an elevation of a wall — the headline on the plaster, the room
seen through a doorway with its architrave, and at switch height a keypad
plate whose keys are rooms ("Plan a room"): each opens the Scene Plan at that
room (with JavaScript, in place; without, as a plain link). A skirting line
closes the wall. Every button on the site is a key with its light; section
labels are engraved; the request form's progress is a strip of keys whose
lights come on.

### The signature: the Scene Plan

A room-by-room planner on the dark band (the house after dark, where the
drawing's light is the only colour):

1. **Choose a room** — kitchen, sitting room, bedroom, study, media room,
   garden.
2. **Press a button on its keypad** — Cook, Dine, Tidy, Off; Relax, Film,
   Read, Guests; Dress, Read, Rest; Work, Call; Film, Sport, Music; Terrace,
   Garden, Music. Activities, never times of day, never "away".
3. **See what the systems do together** — a one-point-perspective drawing of
   the room lights up as the scene would: downlights scallop the wall, lamps
   and pendants pool light, a strip glows under the cupboards, a blind comes
   half-way or down (blackout ones dark), curtains close, speakers ring, the
   screen lights, a skirting light glows, tree uplights catch the canopy; a
   small keypad drawn on the wall lights the pressed key. Beside it, one plain
   line per system says what it does ("Pendants low over the table;
   downlights off; the cupboard strip a glow"), "Stays as it is." where the
   button leaves a system alone, and what is installed for Wi-Fi.
4. **Choose the systems** — "In the kitchen": lighting, blinds, heating,
   music, Wi-Fi, each with what would be installed; a system left out leaves
   the drawing and the lines.
5. **Collect rooms into a plan** — each with its systems and its keypad
   engraving (RELAX · FILM · READ · GUESTS · OFF), the beginning of the
   engraving schedule the homeowner will approve.
6. **Ask about this plan** — opens the request form with the service, rooms
   and systems answered (one system across the plan → that system's own
   service; more → "A whole home, planned"). "Ask about the kitchen" does the
   same for one room.

Why it is useful, not decoration: the two things a homeowner must decide
early — which rooms and systems, and what each keypad should do — are the
two things it rehearses, and it shows how systems work *together*, which is
the whole point of an integrator over a box of smart bulbs. It is honest by
construction: a drawn room, never a photograph dressed with claims, and the
small print says it is a planning drawing, not a control. Nothing in it
connects to a device; nothing is stored or sent unless the visitor sends it.

Everything a room has and every button's words and drawing switches are the
owner's (dashboard → Website → The Scene Plan); the drawings are code.

Built at build time on the sitting room and its first button, so the page
search engines read carries a complete room and its lines; without
JavaScript the keypad becomes a sentence ("Every button: Relax · Film · Read ·
Guests · Off") and each room gets a plain "Ask about the kitchen" link.

## Type

- **Belleza** (one weight, 17 KB latin, preloaded) for headlines and the
  wordmark — an Optima-like humanist sans with flared terminals: the look of
  lettering engraved in metal or stone, which is what a keypad's buttons are.
- **Red Hat Text** (variable) for everything else, and for the engraved small
  capitals (650 weight, 0.12–0.2 em tracking) on keys, kickers and labels.
- Metric-matched fallbacks (`scripts/measure-fonts.mjs`, Arial at 90.5 % for
  Belleza and 99.2 % for Red Hat Text): a late font never re-wraps the hero
  (`tests/fonts.spec.ts`, 1440 and 390).
- Neither family is used by any other starter (claimed for this batch).

## Palette

| Token | Value | Use |
|---|---|---|
| limewash | `#e9e7e2` | the page — a cool, chalky wall, not the collection's usual cream |
| plate | `#f5f4f0` | keypad plates, cards, the form |
| stone | `#dedbd4` | the services band |
| ink / ink-2 | `#1f1e1c` / `#55524c` | text (13.5:1 / 6.3:1 on limewash) |
| smoke | `#1c1b1d` | the Scene Plan, the receipt's card, the closing band, the footer |
| on-smoke / on-smoke-2 | `#ece8e0` / `#a8a29a` | text on smoke (14.0:1 / 6.8:1) |
| brass | `#d2b26c` | keys and links on smoke (8.4:1), the indicator lights |
| lamp | `#f6dfae` | light in the drawings only |
| accent (default Satin brass) | `#6b5014` | buttons and links on the light grounds |

The owner's accents are named after keypad finishes — Satin brass `#6b5014`,
Graphite `#2d2c2a`, Dark bronze `#4a3a2c`, Slate `#3b4650`, Aubergine
`#4b2e46` — each ≥ 5.46:1 as text on limewash, plate and stone and ≥ 7.55:1
under white text (`src/site/palette.ts`). On smoke, keys and links are always
brass, whatever the accent. The accent family (brass) was claimed for the
batch; it is not rust, terracotta, green, burgundy, navy, cobalt or teal.

## Composition and components

The home page, top to bottom: the wall by the door (headline, doorway,
plate, skirting) → **Room by room**: "Technology that sits quietly in the
room" with three details on the wall (the switch by the door, light where
you read, daylight through the sheers) → **the Scene Plan** (smoke) → **What
we install**: seven wall plates on stone (number, line icon, name, summary,
how it is priced) and an eighth, dashed, "Not sure where to start?" →
**It depends where the house is up to**: three small drawn walls — open studs
with cable runs and back boxes; half-open; finished, with a wireless keypad
— and their words → **Rooms, set**: three examples, offset → **How it
works** beside a plate of **What we never ask, and never promise** → **Where
we work**: King's College Chapel across the Backs and the areas with their
postcode districts → the closing band → the footer.

Other pages: services as alternating rows (photo, number, icon, name, how it
is priced); a service page with its photo, its description and "Included"
plate, the Scene Plan opened at the room that suits it (lighting → kitchen,
blinds and heating → bedroom, music and cinema → media room, Wi-Fi → study,
a whole home → sitting room; none for an existing system), its examples, and
the other services as plates; projects with filters; About with principles
and the plain words; Areas; Contact with the FAQ.

Nothing animates on its own: transitions run when a key is pressed (lights
fade, blinds roll, curtains draw) and never with reduced motion.

## The request form

Six steps on a strip of keypad keys — **The work** (the service and its own
questions: which systems; what the lighting should do; how the house is
heated; which blinds and how many windows; music and cinema wishes; what the
network should sort out; what an existing system needs), **The house** (the
area — never the street — the kind of home, its age, where it is up to, who
else is working on it), **The rooms** (which rooms, roughly how many, what is
there already in general terms), **Timing and budget** (the timing or the
build programme, a budget band — never a quotation, the notes), **You**,
**Check and send**. The review says "This asks for a visit and a proposal —
it is not an order"; the receipt, on a smoke card, gives the reference, the
service and the rooms, and "This is a request, not an order." An aside on
the request page lists what is never asked.

## Distinct from the twenty

- Composition: no other starter opens on a wall elevation with a doorway
  and a switch plate; its signature is the only one built on a keypad and
  lighting scenes, and it keeps clear of the solar starter's time-of-day dial
  (Sun Path) and the event planner's timeline (Running Order) — scenes are
  activities.
- Type: Belleza + Red Hat Text, unused elsewhere. Palette logic: a cool
  limewash and smoke with one brass, where the others are cream with a rust,
  green, navy or teal accent. Section rhythm: limewash → smoke → stone →
  limewash → smoke.

## Accessibility and performance

- Every control is native: rooms and keypad buttons are radios (arrow keys
  move between them; the focus ring is drawn on `:focus` because WebKit sets
  no `:focus-visible` on arrow keys), systems are checkboxes, the transparent
  input covers its whole drawn key so every tap lands on it. The drawing is
  an image with a generated description (room, button, what each system
  does); the lines beside it are live text.
- axe clean (WCAG 2.2 AA) on every page, every form step, the planner in
  several rooms and with a plan; 44 px targets; reduced motion respected; no
  endless animation; no sideways scroll at 1440, 1280, 768, 390 and 320.
- Self-hosted fonts and photographs (AVIF and WebP at three or four widths);
  one display file preloaded; no third-party request.
