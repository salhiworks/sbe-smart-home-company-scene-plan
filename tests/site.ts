// Shared by the tests: the website's addresses and small helpers.
import { expect, type Page } from '@playwright/test';

export const PAGES = [
  '/',
  '/services/',
  '/services/whole-home/',
  '/services/lighting-control/',
  '/services/heating-control/',
  '/services/blinds-curtains/',
  '/services/music-cinema/',
  '/services/wifi-network/',
  '/services/system-care/',
  '/projects/',
  '/projects/a-kitchen-island-under-a-long-pendant/',
  '/projects/a-corner-lit-by-one-lamp/',
  '/projects/a-reading-light-at-the-headboard/',
  '/projects/sheers-across-a-bedroom-window/',
  '/projects/a-sofa-under-a-wall-of-light/',
  '/projects/a-radiator-and-its-valve/',
  '/about/',
  '/areas/',
  '/contact/',
  '/quote/',
  '/privacy/',
];
export const WIDTHS = [1440, 1280, 768, 390, 320];

/** Errors React or the page reports (a hydration mismatch shows here). */
export function collectErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => {
    if (m.type() === 'error' && !/Failed to load resource: the server responded with a status of 404/.test(m.text())) errors.push(m.text());
  });
  return errors;
}

/** How far the page scrolls sideways (0 = it fits). */
export const sideways = (page: Page) => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);

/**
 * A plain, single-colour PNG — a synthetic test image, never a photograph. The
 * before/after test uploads two of these as an owner would upload a real pair
 * (the bundled demo has no before/after: no genuine matching stock pair exists).
 */
export async function solidPng(width: number, height: number, [r, g, b]: [number, number, number]): Promise<Buffer> {
  const zlib = await import('node:zlib');
  const row = Buffer.alloc(1 + width * 3);
  for (let x = 0; x < width; x++) row.set([r, g, b], 1 + x * 3);
  const raw = Buffer.concat(Array.from({ length: height }, () => row));
  const crcTable = Array.from({ length: 256 }, (_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
  const crc = (buf: Buffer) => { let c = 0xffffffff; for (const byte of buf) c = crcTable[(c ^ byte) & 0xff]! ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
  const chunk = (type: string, data: Buffer) => { const len = Buffer.alloc(4); len.writeUInt32BE(data.length); const td = Buffer.concat([Buffer.from(type), data]); const c = Buffer.alloc(4); c.writeUInt32BE(crc(td)); return Buffer.concat([len, td, c]); };
  const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(width, 0); ihdr.writeUInt32BE(height, 4); ihdr.set([8, 2, 0, 0, 0], 8);
  return Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), chunk('IHDR', ihdr), chunk('IDAT', zlib.deflateSync(raw)), chunk('IEND', Buffer.alloc(0))]);
}

/** The step headings of the form (each step waits for its own heading before acting). */
export const stepHeading = (page: Page, name: RegExp) => page.getByRole('heading', { level: 2, name });

/**
 * Press "Continue" and wait for the next step's heading. Under heavy load a click can be lost; it is
 * pressed again only when the form is provably still on the same step (its heading still shown).
 */
export async function continueTo(page: Page, next: RegExp, from: RegExp) {
  await page.getByRole('button', { name: 'Continue' }).click();
  try {
    await expect(stepHeading(page, next)).toBeVisible({ timeout: 8000 });
  } catch {
    if (await stepHeading(page, from).isVisible()) await page.getByRole('button', { name: 'Continue' }).click();
    await expect(stepHeading(page, next)).toBeVisible();
  }
}

/** The request form for an existing system, filled in up to its last step ("Check and send"): the shortest way through. */
export async function careToCheck(page: Page, { area = 'Chesterton', name = 'Rowan Example', email = 'rowan@roomtone-visitor.example' } = {}) {
  await page.goto('/quote/?service=system-care', { waitUntil: 'networkidle' });
  await expect(page.getByRole('radio', { name: /An existing system, looked after/ })).toBeChecked();
  await page.getByRole('checkbox', { name: 'Something has stopped working' }).check();
  await continueTo(page, /The house/, /The work/);
  await page.getByLabel(/Where is the house/).fill(area);
  await page.getByRole('radio', { name: 'A terraced or town house' }).check();
  await continueTo(page, /The rooms/, /The house/);
  await page.getByRole('checkbox', { name: 'Sitting room' }).check();
  await continueTo(page, /Timing and budget/, /The rooms/);
  await page.getByRole('radio', { name: 'In the next three months' }).check();
  await continueTo(page, /^(Step 5 of 6: )?You$/, /Timing and budget/);
  await page.getByLabel('Your name').fill(name);
  await page.getByRole('textbox', { name: /^Email/ }).fill(email);
  await continueTo(page, /Check and send/, /^(Step 5 of 6: )?You$/);
}
