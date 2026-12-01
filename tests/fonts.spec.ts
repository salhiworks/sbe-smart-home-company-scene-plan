// A late web font must not re-wrap the hero (Phase 07B). The metric-matched
// fallback faces (src/styles/index.css, measured by scripts/measure-fonts.mjs)
// keep the headline, the introduction and the buttons on the same lines
// whether Belleza and Red Hat Text have arrived or not. Measured where the
// fallback's local font exists (Arial: macOS, Windows).
import { expect, test, type Page } from '@playwright/test';

async function heroLines(page: Page) {
  return page.evaluate(() => {
    const lines = (sel: string) => {
      const el = document.querySelector<HTMLElement>(sel);
      if (!el) return -1;
      const lh = parseFloat(getComputedStyle(el).lineHeight);
      return Math.round(el.getBoundingClientRect().height / lh);
    };
    return { title: lines('.hero-title'), intro: lines('.hero-intro'), actions: Math.round(document.querySelector('.hero-actions')!.getBoundingClientRect().height) };
  });
}

for (const width of [1440, 390]) {
  test(`at ${width}px the hero keeps its lines when the web fonts are late`, async ({ browser, browserName }) => {
    test.skip(browserName !== 'chromium', 'the fallback sizes were measured in Chromium (scripts/measure-fonts.mjs)');
    const withFont = await browser.newPage({ viewport: { width, height: 900 } });
    await withFont.goto('/', { waitUntil: 'networkidle' });
    await withFont.evaluate(() => document.fonts.ready);
    // The metric-matched fallbacks are @font-face local() sources; a font that only
    // resolves through fontconfig aliasing (Linux CI) does not load them, so check them.
    const hasLocalFonts = await withFont.evaluate(async () => { const f = [...document.fonts].filter((x) => /Fallback/i.test(x.family)); await Promise.all(f.map((x) => x.load().catch(() => null))); return f.length > 0 && f.every((x) => x.status === 'loaded'); });
    test.skip(!hasLocalFonts, 'the local fallback font (Arial) is not installed on this machine');
    const real = await heroLines(withFont);
    const noFont = await browser.newPage({ viewport: { width, height: 900 } });
    await noFont.route(/\.woff2?$/, (route) => route.abort());
    await noFont.goto('/', { waitUntil: 'networkidle' });
    expect(await noFont.evaluate(() => [...document.fonts].some((f) => /^"?(Belleza|Red Hat Text Variable)"?$/.test(f.family) && f.status === 'loaded'))).toBe(false);
    const fallback = await heroLines(noFont);
    expect(fallback, `web font ${JSON.stringify(real)} / fallback ${JSON.stringify(fallback)}`).toEqual(real);
    await withFont.close();
    await noFont.close();
  });
}
