import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { continueTo, PAGES, stepHeading } from './site';

const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];
const scan = async (page: Page) => (await new AxeBuilder({ page }).withTags(TAGS).analyze()).violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).slice(0, 3).join(', ')}`);

for (const path of [...PAGES, '/no-such-page/']) {
  test(`axe: ${path}`, async ({ page }) => {
    await page.goto(path, { waitUntil: 'networkidle' });
    expect(await scan(page)).toEqual([]);
  });
}

test('axe: the Scene Plan in other rooms and buttons, with a plan in the tray', async ({ page }) => {
  await page.goto('/', { waitUntil: 'networkidle' });
  const plan = page.locator('#scene-plan');
  for (const [room, scene] of [['Kitchen', 'Dine'], ['Media room', 'Film'], ['Garden', 'Music']] as const) {
    await plan.getByRole('radio', { name: new RegExp(room) }).check();
    await plan.getByRole('radio', { name: scene }).check();
    expect(await scan(page), `${room} ${scene}`).toEqual([]);
  }
  await plan.getByRole('button', { name: /to my plan/ }).click();
  await expect(plan.locator('.plan-tray-rooms > li')).toHaveCount(1);
  expect(await scan(page), 'with a plan').toEqual([]);
});

test('axe: the request form, step by step, with errors showing, and the receipt', async ({ page, browserName }) => {
  test.setTimeout(150_000);
  // Firefox 159 (Playwright's build) crashes the page when the form moves to its next step after axe-core
  // has run on it (Phase 07B: reproduced 4/4; the same steps WITHOUT axe pass in Firefox, and axe on every
  // page passes in Firefox). A test-tool crash, not a visitor-facing one: kept in Chromium and WebKit.
  test.skip(browserName === 'firefox', 'Firefox crashes after axe-core runs mid-form (test tooling, documented in TESTING.md)');
  await page.goto('/quote/?service=lighting-control', { waitUntil: 'networkidle' });
  await page.getByRole('button', { name: 'Continue' }).click(); // errors shown
  await expect(page.getByRole('alert')).toBeVisible();
  expect(await scan(page)).toEqual([]);
  await page.getByRole('checkbox', { name: 'Set a room with one button' }).check();
  await continueTo(page, /The house/, /The work/);
  await page.getByRole('button', { name: 'Continue' }).click(); // errors on this step
  await expect(page.getByRole('alert')).toBeVisible();
  expect(await scan(page)).toEqual([]);
  await page.getByLabel(/Where is the house/).fill('Histon');
  await page.getByRole('radio', { name: 'A semi-detached house' }).check();
  await page.getByRole('radio', { name: 'Finished and lived in — no building work' }).check();
  await continueTo(page, /The rooms/, /The house/);
  await page.getByRole('checkbox', { name: 'Kitchen' }).check();
  expect(await scan(page)).toEqual([]);
  await continueTo(page, /Timing and budget/, /The rooms/);
  await page.getByRole('radio', { name: 'Three to six months away' }).check();
  await page.getByRole('radio', { name: '£5,000 to £15,000' }).check();
  expect(await scan(page)).toEqual([]);
  await continueTo(page, /^(Step 5 of 6: )?You$/, /Timing and budget/);
  await page.getByLabel('Your name').fill('Alex Example');
  await page.getByRole('textbox', { name: /^Phone/ }).fill('03069 990 377');
  await continueTo(page, /Check and send/, /^(Step 5 of 6: )?You$/);
  expect(await scan(page)).toEqual([]);
  await page.getByRole('button', { name: 'Send request' }).click();
  await expect(page.locator('.receipt')).toBeVisible();
  expect(await scan(page)).toEqual([]);
  await expect(stepHeading(page, /Check and send/)).toHaveCount(0);
});

test('keyboard: the skip link leads to the content and focus is always visible', async ({ page, browserName }) => {
  // Safari moves focus to links only with Option+Tab (its default setting).
  const tab = browserName === 'webkit' ? 'Alt+Tab' : 'Tab';
  await page.goto('/', { waitUntil: 'networkidle' });
  await page.keyboard.press(tab);
  const skip = page.getByRole('link', { name: 'Skip to content' });
  await expect(skip).toBeFocused();
  await expect(skip).toBeInViewport();
  await page.keyboard.press('Enter');
  await expect(page.locator('main')).toBeFocused();
  for (let i = 0; i < 12; i++) {
    await page.keyboard.press(tab);
    const outline = await page.evaluate(() => {
      const el = document.activeElement as HTMLElement | null;
      if (!el || el === document.body) return 'none';
      // A visually hidden radio or checkbox shows its focus on the label's box beside it.
      const target = el instanceof HTMLInputElement && (el.type === 'radio' || el.type === 'checkbox') && el.nextElementSibling ? (el.nextElementSibling as HTMLElement) : el;
      const s = getComputedStyle(target);
      return s.outlineStyle === 'none' || s.outlineWidth === '0px' ? 'none' : s.outlineStyle;
    });
    expect(outline).not.toBe('none');
  }
});

test('reduced motion: no transition runs', async ({ browser }) => {
  const context = await browser.newContext({ reducedMotion: 'reduce' });
  const page = await context.newPage();
  await page.goto('/');
  const duration = await page.locator('.link-arrow').first().evaluate((el) => getComputedStyle(el, '::after').transitionDuration);
  expect(duration).toBe('0s');
  for (const sel of ['.rd-pool', '.rd-lit', '.rd-curtain', '.plate-link']) {
    const d = await page.locator(sel).first().evaluate((el) => getComputedStyle(el).transitionDuration);
    expect(d, sel).toBe('0s');
  }
  await context.close();
});

test('nothing on the home page animates on its own (no endless animation)', async ({ page }) => {
  await page.goto('/', { waitUntil: 'networkidle' });
  const running = await page.evaluate(() => document.getAnimations().filter((a) => a.effect?.getTiming().iterations === Infinity).length);
  expect(running).toBe(0);
});

test('touch targets: links, switches and buttons in the header, form, planner and footer are at least 44 px high', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  for (const path of ['/', '/quote/', '/projects/a-corner-lit-by-one-lamp/', '/services/lighting-control/']) {
    await page.goto(path, { waitUntil: 'networkidle' });
    const small = await page.evaluate(() =>
      [...document.querySelectorAll<HTMLElement>('header a, header summary, main button, main .choice > span, main .link-arrow, main .plan-room > span, main .keypad-key > span, main .plan-system > span, main .wallplate-key, main .key, footer .footer-base a, .crumbs a')]
        .filter((el) => el.offsetParent !== null)
        .filter((el) => el.getBoundingClientRect().height < 44)
        .map((el) => `${el.tagName.toLowerCase()}.${el.className}: ${Math.round(el.getBoundingClientRect().height)}px "${el.textContent?.trim().slice(0, 30)}"`),
    );
    expect(small, path).toEqual([]);
  }
});
