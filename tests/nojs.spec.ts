import { expect, test } from '@playwright/test';
import { PAGES } from './site';

// Search engines and visitors without JavaScript get complete pages.
test.use({ javaScriptEnabled: false });

test.describe('without JavaScript', () => {
  for (const path of PAGES) {
    test(`${path} is readable and linked`, async ({ page }) => {
      const response = await page.goto(path);
      expect(response?.status()).toBe(200);
      await expect(page.locator('h1')).toHaveCount(1);
      await expect(page.locator('h1')).not.toBeEmpty();
      await expect(page.locator('header nav').first().getByRole('link', { name: 'Services' })).toHaveCount(1);
      await expect(page.locator('footer')).toContainText('Privacy and your request');
      // Text, not an empty shell waiting for a script.
      expect((await page.locator('main').innerText()).length).toBeGreaterThan(200);
    });
  }

  test('the request page offers the phone and email instead of a form that cannot work', async ({ page }) => {
    await page.goto('/quote/');
    await expect(page.getByText('The request form needs JavaScript')).toBeVisible();
    await expect(page.getByRole('link', { name: /phone \(03069 990 314\)/ })).toBeVisible();
    await expect(page.getByText('Loading the form…')).toBeHidden();
  });

  test('a service page carries its description, how it is priced and what is included', async ({ page }) => {
    await page.goto('/services/lighting-control/');
    await expect(page.getByRole('heading', { level: 1, name: 'Lighting and scenes' })).toBeVisible();
    await expect(page.getByText('A written proposal after a visit').first()).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Included' })).toBeVisible();
    await expect(page.getByText('Keypads engraved with your scene names')).toBeVisible();
  });

  test('the Scene Plan is still a complete drawn room, with a plain link per room', async ({ page }) => {
    await page.goto('/');
    const plan = page.locator('#scene-plan');
    await expect(plan.locator('svg.room-drawing')).toBeVisible();
    await expect(plan.locator('svg.room-drawing')).toHaveAttribute('aria-label', /Sitting room.*Relax/);
    await expect(plan.locator('.plan-does')).toContainText('Lamps and wall lights low');
    await expect(plan.locator('.keypad-plate')).toBeHidden();
    await expect(plan.locator('.keypad-nojs')).toContainText('Relax · Film · Read · Guests · Off');
    const links = plan.locator('.plan-nojs').getByRole('link');
    await expect(links).toHaveCount(6);
    await expect(links.first()).toHaveAttribute('href', /\/quote\/\?service=whole-home&rooms=kitchen&systems=lighting,heating,music$/);
  });

  test('the hero’s plate links lead to the planner without JavaScript', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('navigation', { name: 'Plan a room' }).getByRole('link', { name: 'Kitchen' }).click();
    await expect(page).toHaveURL(/\?room=kitchen#scene-plan$/);
  });

  test('a project page shows every photograph of the project, described', async ({ page }) => {
    await page.goto('/projects/a-corner-lit-by-one-lamp/');
    const photos = page.locator('img.project-cover, .project-cover img, .gallery img');
    await expect(photos.first()).toBeVisible();
    expect(await photos.count()).toBeGreaterThanOrEqual(1);
    for (const alt of await photos.evaluateAll((els) => els.map((e) => e.getAttribute('alt')))) expect(alt, 'every photograph is described').toBeTruthy();
  });

  test('the menu opens without JavaScript on a phone', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    await page.goto('/');
    await page.locator('.nav-narrow summary').click();
    await expect(page.locator('.nav-narrow').getByRole('link', { name: 'Contact' })).toBeVisible();
  });
});
