// The demo: a complete fictional Roomtone, run entirely in the browser by the
// engine's Demo Engine (`npm run dev:demo`, `npm run build:demo`). It makes no
// Supabase or Resend request and is never indexed. Everything here is
// invented: the business, its contact details (a reserved .example domain and
// an Ofcom drama-range 03 number) and the requests. The examples are EXAMPLES
// of how Roomtone presents its work, illustrated with real stock photographs
// (Pexels, PHOTOS.md): each describes only what its photograph shows — no
// client, house, address, equipment brand or outcome is claimed. No prices are
// set: they are the owner's to choose (CUSTOMIZE.md).
import type { DemoOptions } from '@profitstudio/service-business-engine/demo';
import { niche } from './niche';
import { PHOTOS, type PhotoId } from './photos.generated';

const base = typeof import.meta.env === 'object' && import.meta.env.BASE_URL ? import.meta.env.BASE_URL : '/';
/** A bundled photo at its largest processed width (the website itself picks the right size). */
const photo = (id: PhotoId) => ({
  src: `${base}photos/${id}-${Math.max(...PHOTOS[id].widths)}.webp`,
  alt: PHOTOS[id].alt,
  width: PHOTOS[id].width,
  height: PHOTOS[id].height,
  role: 'detail' as const,
});
const EXAMPLE = 'An example of how a room is presented here, illustrated with a stock photograph (credited in the starter). The notes describe what the photograph shows and how this kind of work is usually done — not a real client, house or installation.';

export const demo: DemoOptions = {
  niche,
  storageKey: 'roomtone-demo',
  // The demo business's own words (the schema's defaults name no business or town).
  content: {
    'home.eyebrow': 'Smart home installation · Cambridge',
    'about.intro': 'Roomtone designs and installs lighting control, heating control, blinds and curtains, music, cinema rooms and home networks across Cambridge and the villages around it — for houses being built, renovated or simply lived in.',
    'areas.intro': 'Most of our work is in Cambridge and the villages within half an hour of it, with some in Ely and Saffron Walden. Somewhere else? Ask anyway — we will say straight away whether we can help.',
    'footer.note': 'Smart homes in and around Cambridge, planned room by room.',
    'seo.description': 'Roomtone installs smart home systems in and around Cambridge: lighting control, heating control, motorised blinds and curtains, music and cinema rooms, Wi-Fi and wiring — planned room by room.',
  },
  business: {
    name: 'Roomtone',
    locale: 'en-GB',
    timezone: 'Europe/London',
    currency: 'GBP',
    units: 'metric',
    countryCode: 'GB',
    email: 'hello@roomtone-homes.example',
    phone: '03069 990 314',
  },
  prices: {
    'whole-home': { startingPriceMinor: null },
    'lighting-control': { startingPriceMinor: null },
    'heating-control': { startingPriceMinor: null },
    'blinds-curtains': { startingPriceMinor: null },
    'music-cinema': { startingPriceMinor: null },
    'wifi-network': { startingPriceMinor: null },
    'system-care': { startingPriceMinor: null },
  },
  areas: [
    { name: 'Central Cambridge', postcodePrefixes: ['CB1', 'CB2'] },
    { name: 'Newnham and West Cambridge', postcodePrefixes: ['CB3'] },
    { name: 'Chesterton and Histon', postcodePrefixes: ['CB4', 'CB24'] },
    { name: 'Great Shelford and Sawston', postcodePrefixes: ['CB22'] },
    { name: 'Comberton and Cambourne', postcodePrefixes: ['CB23'] },
    { name: 'Waterbeach', postcodePrefixes: ['CB25'] },
    { name: 'Linton and the Abingtons', postcodePrefixes: ['CB21'] },
    { name: 'Ely', postcodePrefixes: ['CB6', 'CB7'] },
    { name: 'Saffron Walden', postcodePrefixes: ['CB10', 'CB11'] },
  ],
  projects: [
    {
      slug: 'a-kitchen-island-under-a-long-pendant',
      title: 'A kitchen island under a long pendant',
      summary: 'Example: a dark island with three stools under a long pendant, downlights above and sheers at the windows.',
      story: `${EXAMPLE}\n\nA kitchen usually has three layers of light — a pendant over the island, downlights for working, something low for the evening — and a scene for each way the room is used. The photograph shows a dark island with three stools under a long linear pendant, a row of ceiling downlights and tall windows behind sheer curtains.`,
      services: ['lighting-control', 'whole-home'],
      featured: true,
      images: [photo('island')],
    },
    {
      slug: 'a-corner-lit-by-one-lamp',
      title: 'A corner lit by one lamp',
      summary: 'Example: a floor lamp against sheer curtains, the only light in the corner.',
      story: `${EXAMPLE}\n\nPutting the lamps on their own circuit is what lets one button bring a room down to a corner like this, and the curtains close with it. The photograph shows a floor lamp with a fabric shade lit against sheer, patterned curtains in the corner of a room.`,
      services: ['lighting-control', 'blinds-curtains'],
      featured: true,
      images: [photo('corner-lamp')],
    },
    {
      slug: 'a-reading-light-at-the-headboard',
      title: 'A reading light at the headboard',
      summary: 'Example: a bed with white pillows under a small wall-mounted reading light.',
      story: `${EXAMPLE}\n\nA bedroom’s scenes are mostly about turning things off — a reading light at each side, and a button by the bed that sets the whole room to rest. The photograph shows a bed with white pillows and a small reading light on the wall beside the headboard.`,
      services: ['lighting-control', 'whole-home'],
      featured: true,
      images: [photo('reading-light')],
    },
    {
      slug: 'sheers-across-a-bedroom-window',
      title: 'Sheers across a bedroom window',
      summary: 'Example: a made bed and sheer curtains across a wide window, a radiator beneath it.',
      story: `${EXAMPLE}\n\nA wide window usually takes two layers on one track or two — sheers for the day, something heavier for the night — and the heating below it is set for the room on its own. The photograph shows a bedroom with a made bed and sheer curtains across a wide window, with a radiator underneath.`,
      services: ['blinds-curtains', 'heating-control'],
      images: [photo('sheers')],
    },
    {
      slug: 'a-sofa-under-a-wall-of-light',
      title: 'A sofa under a wall of light',
      summary: 'Example: a low sofa against a wall washed warm by a two-headed floor lamp.',
      story: `${EXAMPLE}\n\nLight thrown onto a wall makes a room feel larger and calmer than light from the ceiling, and it is easy to put on a scene. The photograph shows a low corduroy sofa against a wall washed with warm light from a two-headed floor lamp.`,
      services: ['lighting-control'],
      images: [photo('sofa')],
    },
    {
      slug: 'a-radiator-and-its-valve',
      title: 'A radiator and its valve',
      summary: 'Example: a white panel radiator and its valve on a painted brick wall.',
      story: `${EXAMPLE}\n\nRoom-by-room heating control often starts at the radiator valve: each one set and timed for its own room. The photograph shows a white panel radiator and its valve mounted on a painted brick wall.`,
      services: ['heating-control'],
      images: [photo('valve')],
    },
  ],
  leads: [
    { name: 'Imogen Thackeray', service: 'whole-home', ageHours: 5, status: 'new', area: 'Newnham and West Cambridge', seen: false, note: 'Victorian semi being renovated; kitchen, sitting room and two bedrooms; electrician on site from March.' },
    { name: 'Rafael Okonkwo-Hart', service: 'wifi-network', ageHours: 31, status: 'contacted', area: 'Chesterton and Histon' },
    { name: 'Saskia Lindqvist', service: 'blinds-curtains', ageHours: 84, status: 'quote_sent', estimatedValueMinor: 640000, area: 'Great Shelford and Sawston' },
    { name: 'Desmond Achterberg', service: 'lighting-control', ageHours: 190, status: 'won', estimatedValueMinor: 1180000, area: 'Central Cambridge' },
  ],
  owner: { email: 'owner@roomtone-homes.example', password: 'roomtone-demo' },
};

export default demo;
