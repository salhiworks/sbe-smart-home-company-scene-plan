#!/usr/bin/env node
// Visual review (PRODUCTION-WORKFLOW §8): every page type at 1440, 1280, 768,
// 390 and 320 px, the Scene Plan's states, the request form step by step, the
// receipt and the demo dashboard, as compressed JPEGs. Against a served demo build:
//   npm run build:demo && node scripts/serve.mjs dist --port 4202 &
//   node scripts/screens.mjs <out-dir> [http://127.0.0.1:4202] [--admin-only] [--widths=1440,390]
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from '@playwright/test';

const args = process.argv.slice(2).filter((a) => !a.startsWith('--'));
const out = path.resolve(args[0] ?? 'screens');
const base = args[1] ?? 'http://127.0.0.1:4202';
fs.mkdirSync(out, { recursive: true });
const widthsArg = process.argv.find((a) => a.startsWith('--widths='));
const WIDTHS = widthsArg ? widthsArg.slice(9).split(',').map(Number) : [1440, 1280, 768, 390, 320];
const PAGES = {
  home: '/',
  services: '/services/',
  service: '/services/lighting-control/',
  projects: '/projects/',
  project: '/projects/a-corner-lit-by-one-lamp/',
  about: '/about/',
  areas: '/areas/',
  contact: '/contact/',
  privacy: '/privacy/',
  notfound: '/no-such-page/',
};
const sharp = (await import('sharp')).default;
const save = async (page, name, full = true) => {
  // A full-page capture draws the sticky header where the page is scrolled to: start from the top.
  if (full) await page.evaluate(() => window.scrollTo(0, 0));
  const buf = await page.screenshot({ fullPage: full, type: 'png', timeout: 180_000 });
  const meta = await sharp(buf).metadata();
  const w = Math.min(meta.width, 900);
  await sharp(buf).resize({ width: w }).jpeg({ quality: 58, mozjpeg: true }).toFile(path.join(out, `${name}.jpg`));
};
/** Load every photograph before a full-page capture (never waiting on decode() of an offscreen lazy image). */
const settle = async (page) => {
  await page.evaluate(async () => {
    for (const img of document.querySelectorAll('img')) img.loading = 'eager';
    await Promise.all([...document.images].map((i) => (i.complete ? null : new Promise((r) => { i.onload = i.onerror = r; setTimeout(r, 15000); }))));
  });
  await page.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 600) { window.scrollTo(0, y); await new Promise((r) => setTimeout(r, 60)); } window.scrollTo(0, 0); });
  await page.waitForTimeout(600);
};
const browser = await chromium.launch();
const adminOnly = process.argv.includes('--admin-only');
for (const width of adminOnly ? [] : WIDTHS) {
  const page = await browser.newPage({ viewport: { width, height: 900 }, reducedMotion: 'reduce' });
  page.setDefaultTimeout(180_000);
  for (const [name, url] of Object.entries(PAGES)) {
    await page.goto(base + url, { waitUntil: 'load', timeout: 180_000 });
    await settle(page);
    await save(page, `${name}-${width}`);
  }
  // The Scene Plan: the kitchen at dinner with music, the media room's film, a plan of two rooms.
  await page.goto(base + '/', { waitUntil: 'load' });
  const plan = page.locator('#scene-plan');
  // Element captures: the sticky header would otherwise sit over the middle of the planner.
  await page.addStyleTag({ content: '.masthead { position: static !important; }' });
  await plan.getByRole('radio', { name: /Kitchen/ }).check();
  await plan.getByRole('radio', { name: 'Dine' }).check();
  await plan.scrollIntoViewIfNeeded();
  await page.waitForTimeout(300);
  await sharp(await plan.screenshot()).resize({ width: Math.min(width, 900) }).jpeg({ quality: 62, mozjpeg: true }).toFile(path.join(out, `scene-plan-kitchen-dine-${width}.jpg`));
  await plan.getByRole('button', { name: /to my plan/ }).click();
  await plan.getByRole('radio', { name: /Media room/ }).check();
  await plan.getByRole('radio', { name: 'Film' }).check();
  await plan.getByRole('button', { name: /to my plan/ }).click();
  await page.waitForTimeout(300);
  await sharp(await plan.screenshot()).resize({ width: Math.min(width, 900) }).jpeg({ quality: 62, mozjpeg: true }).toFile(path.join(out, `scene-plan-media-film-with-plan-${width}.jpg`));
  // The form, step by step, from the plan's link (a whole home: kitchen and media room).
  const step = (name) => page.getByRole('heading', { level: 2, name }).waitFor();
  await plan.getByRole('link', { name: 'Ask about this plan' }).click();
  await step(/The work/);
  await save(page, `quote-1-work-${width}`);
  await page.getByRole('button', { name: 'Continue' }).click();
  await step(/The house/);
  await page.getByRole('button', { name: 'Continue' }).click();
  await page.getByRole('alert').waitFor();
  await save(page, `quote-2-house-error-${width}`);
  await page.getByLabel(/Where is the house/).fill('Saffron Walden');
  await page.getByRole('radio', { name: 'A detached house' }).check();
  await page.getByRole('radio', { name: 'Being renovated or extended' }).check();
  await page.getByRole('button', { name: 'Continue' }).click();
  await step(/The rooms/);
  await page.getByRole('radio', { name: 'Three to five' }).check();
  await page.getByRole('checkbox', { name: 'Smart speakers or a voice assistant' }).check();
  await save(page, `quote-3-rooms-${width}`);
  await page.getByRole('button', { name: 'Continue' }).click();
  await step(/Timing and budget/);
  await page.getByRole('radio', { name: 'Three to six months away' }).check();
  await page.getByRole('radio', { name: '£15,000 to £40,000' }).check();
  await save(page, `quote-4-timing-${width}`);
  await page.getByRole('button', { name: 'Continue' }).click();
  await step(/You$/);
  await page.getByLabel('Your name').fill('Rowan Example');
  await page.getByRole('textbox', { name: /^Email/ }).fill('rowan@roomtone-visitor.example');
  await save(page, `quote-5-you-${width}`);
  await page.getByRole('button', { name: 'Continue' }).click();
  await step(/Check and send/);
  await save(page, `quote-6-check-${width}`);
  await page.getByRole('button', { name: 'Send request' }).click();
  await page.locator('.receipt').waitFor();
  await save(page, `quote-7-receipt-${width}`);
  await page.close();
}
// The demo dashboard (the engine's), signed in.
for (const width of [1440, 390]) {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  page.setDefaultTimeout(180_000);
  await page.goto(base + '/admin/', { waitUntil: 'networkidle', timeout: 180_000 });
  await page.waitForTimeout(1500);
  await page.getByRole('button', { name: /sign in/i }).first().click();
  await page.getByRole('button', { name: 'Sign out' }).first().waitFor({ timeout: 180_000 });
  await page.setViewportSize({ width, height: 900 });
  await page.waitForTimeout(1500);
  await save(page, `admin-leads-${width}`, false);
  await page.goto(base + '/admin/#/website', { waitUntil: 'load' });
  await page.waitForTimeout(1200);
  await save(page, `admin-website-${width}`, false);
  await page.close();
}
await browser.close();
console.log(`screens in ${out}`);
