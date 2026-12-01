#!/usr/bin/env node
// Measures the `size-adjust` of each metric-matched fallback face in
// src/styles/index.css: the width of sample text in the web font divided by
// its width in the local fallback at the same size. Run against a served
// build (it loads the site's own fonts):
//
//   npm run build:demo && node scripts/serve.mjs dist --port 4202 &
//   node scripts/measure-fonts.mjs [http://127.0.0.1:4202/]
//
// Needs Playwright's Chromium. Copy the percentages into the @font-face rules.
import { chromium } from '@playwright/test';

const url = process.argv[2] ?? 'http://127.0.0.1:4202/';
const HEADLINES = ['Light, warmth, shade and sound.', 'One button by the door.', 'Technology that sits quietly in the room.', 'Plan it room by room', 'What we install', 'Tell us about the house.'];
const TEXT = [
  'Lighting control, heating, blinds and curtains, music and Wi-Fi — designed room by room around the way you live, fitted neatly, and handed over with a keypad that says what it does.',
  'Services Rooms About Areas Contact Plan it room by room',
];
const CASES = [
  { use: 'display (Belleza 400)', family: "'Belleza'", weight: 400, fallback: 'Arial', fallbackWeight: 400, samples: HEADLINES },
  { use: 'text (Red Hat Text 400)', family: "'Red Hat Text Variable'", weight: 400, fallback: 'Arial', fallbackWeight: 400, samples: TEXT },
  { use: 'text bold (Red Hat Text 650)', family: "'Red Hat Text Variable'", weight: 650, fallback: 'Arial', fallbackWeight: 700, samples: TEXT },
];

const browser = await chromium.launch();
const page = await browser.newPage();
await page.goto(url, { waitUntil: 'load' });
await page.evaluate(() => document.fonts.ready);
const results = await page.evaluate(async (CASES) => {
  const measure = (family, weight, text) => {
    const span = document.createElement('span');
    span.textContent = text;
    Object.assign(span.style, { position: 'absolute', whiteSpace: 'nowrap', fontFamily: family, fontWeight: String(weight), fontSize: '100px' });
    document.body.append(span);
    const w = span.getBoundingClientRect().width;
    span.remove();
    return w;
  };
  const out = [];
  for (const c of CASES) {
    await document.fonts.load(`${c.weight} 100px ${c.family}`);
    let web = 0;
    let local = 0;
    for (const t of c.samples) {
      web += measure(c.family, c.weight, t);
      local += measure(c.fallback, c.fallbackWeight, t);
    }
    out.push({ use: c.use, fallback: c.fallback, sizeAdjust: `${((web / local) * 100).toFixed(1)}%` });
  }
  return out;
}, CASES);
console.table(results);
await browser.close();
