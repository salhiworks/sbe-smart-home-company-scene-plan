import { expect, test, type Page } from '@playwright/test';
import { collectErrors, stepHeading } from './site';

// The Scene Plan: a room, a keypad button, what each system does, the systems in
// the room, and a plan that opens the request with the rooms and systems chosen.
// A planning drawing, never a control.
const plan = (page: Page) => page.locator('#scene-plan');
const drawing = (page: Page) => plan(page).locator('svg.room-drawing');

async function openPlan(page: Page) {
  await page.goto('/', { waitUntil: 'networkidle' });
  await expect(plan(page).getByRole('radio', { name: /Sitting room/ })).toBeChecked();
}

test('the built page opens on the sitting room with its first button, drawn', async ({ page }) => {
  const errors = collectErrors(page);
  await openPlan(page);
  await expect(drawing(page)).toHaveAttribute('data-feature', 'on');
  await expect(drawing(page)).toHaveAttribute('data-shade', 'closed');
  await expect(plan(page).getByRole('radio', { name: 'Relax' })).toBeChecked();
  await expect(plan(page).locator('.plan-does')).toContainText('Lamps and wall lights low');
  expect(errors).toEqual([]);
});

test('a button changes what the drawing and the lines say: Film in the sitting room', async ({ page }) => {
  await openPlan(page);
  await plan(page).getByRole('radio', { name: 'Film' }).check();
  await expect(drawing(page)).toHaveAttribute('data-screen', 'on');
  await expect(drawing(page)).toHaveAttribute('data-ceiling', 'off');
  const does = plan(page).locator('.plan-does');
  await expect(does.getByRole('heading')).toContainText('“Film” in the sitting room');
  await expect(does).toContainText('The TV and the sound bar come on.');
  await expect(drawing(page)).toHaveAttribute('aria-label', /Film/);
  await plan(page).getByRole('radio', { name: 'Off' }).check();
  await expect(drawing(page)).toHaveAttribute('data-feature', 'off');
  await expect(drawing(page)).toHaveAttribute('data-ceiling', 'off');
});

test('each room has its own keypad: the kitchen cooks and dines, the bedroom rests', async ({ page }) => {
  await openPlan(page);
  await plan(page).getByRole('radio', { name: /Kitchen/ }).check();
  const keys = plan(page).locator('.keypad-key');
  await expect(keys).toHaveText(['Cook', 'Dine', 'Tidy', 'Off']);
  await plan(page).getByRole('radio', { name: 'Dine' }).check();
  await expect(drawing(page)).toHaveAttribute('data-low', 'on');
  await expect(plan(page).locator('.plan-does')).toContainText('Pendants low over the table');
  await plan(page).getByRole('radio', { name: /Bedroom/ }).check();
  await expect(keys).toHaveText(['Dress', 'Read', 'Rest', 'Off']);
  await plan(page).getByRole('radio', { name: 'Rest' }).check();
  await expect(plan(page).locator('.plan-does')).toContainText('Blackout blind and curtains close.');
  // No button names a time of day or an empty house.
  for (const room of ['Kitchen', 'Sitting room', 'Bedroom', 'Study', 'Media room', 'Garden']) {
    await plan(page).getByRole('radio', { name: new RegExp(room) }).check();
    for (const label of await keys.allInnerTexts()) expect(label.toLowerCase(), room).not.toMatch(/morning|evening|night|away|holiday|leave|alarm/);
  }
});

test('choosing the systems: a system left out leaves the drawing and the lines', async ({ page }) => {
  await openPlan(page);
  const screen = plan(page).getByRole('checkbox', { name: /Screen and sound/ });
  await expect(screen).toBeChecked();
  await screen.uncheck();
  await expect(drawing(page)).toHaveAttribute('data-sys-screen', 'off');
  await expect(plan(page).locator('.plan-line--screen')).toHaveCount(0);
  const music = plan(page).getByRole('checkbox', { name: /Music/ });
  await music.check();
  await expect(drawing(page)).toHaveAttribute('data-sys-music', 'on');
  await expect(plan(page).locator('.plan-line--music')).toContainText('Music, quietly.');
});

test('the keypad works with the keyboard: arrow keys press the next button', async ({ page }) => {
  await openPlan(page);
  const relax = plan(page).getByRole('radio', { name: 'Relax' });
  await relax.focus();
  await page.keyboard.press('ArrowRight');
  await expect(plan(page).getByRole('radio', { name: 'Film' })).toBeChecked();
  await expect(drawing(page)).toHaveAttribute('data-screen', 'on');
  // The pressed key's ring shows (drawn on :focus — WebKit sets no :focus-visible on arrow keys).
  const outline = await plan(page).locator('.keypad-key').nth(1).locator('> span').evaluate((el) => getComputedStyle(el).outlineStyle);
  expect(outline).not.toBe('none');
});

test('rooms go into a plan with their keypad engravings, and the plan opens the request filled in', async ({ page }) => {
  const errors = collectErrors(page);
  await openPlan(page);
  const tray = plan(page).locator('.plan-tray');
  await expect(tray).toContainText('No rooms yet');
  await plan(page).getByRole('button', { name: 'Add the sitting room to my plan' }).click();
  await plan(page).getByRole('radio', { name: /Kitchen/ }).check();
  await plan(page).getByRole('button', { name: 'Add the kitchen to my plan' }).click();
  const rooms = tray.locator('.plan-tray-rooms > li');
  await expect(rooms).toHaveCount(2);
  await expect(rooms.first()).toContainText('Sitting room');
  await expect(rooms.first().locator('.engraved-chip')).toHaveText(['Relax', 'Film', 'Read', 'Guests', 'Off']);
  await expect(rooms.nth(1)).toContainText('Lighting · Heating · Music');
  await expect(plan(page).getByRole('radio', { name: /Sitting room/ })).toHaveAccessibleName(/in your plan/);
  // Remove and add again: the order of the plan follows the visitor.
  await rooms.first().getByRole('button', { name: /Remove/ }).click();
  await expect(rooms).toHaveCount(1);
  await plan(page).getByRole('radio', { name: /Sitting room/ }).check();
  await plan(page).getByRole('button', { name: 'Add the sitting room to my plan' }).click();
  const ask = tray.getByRole('link', { name: 'Ask about this plan' });
  await expect(ask).toHaveAttribute('href', /\/quote\/\?service=whole-home&rooms=kitchen,sitting-room&systems=lighting,heating,music,shading,cinema$/);
  await ask.click();
  await expect(stepHeading(page, /The work/)).toBeVisible();
  await expect(page.getByRole('radio', { name: /A whole home, planned/ })).toBeChecked();
  for (const s of ['Lighting and scenes', 'Heating and cooling', 'Blinds and curtains', 'Music in several rooms', 'A TV wall or a cinema room']) await expect(page.getByRole('checkbox', { name: s })).toBeChecked();
  await expect(page.getByRole('checkbox', { name: 'Wi-Fi and wiring' })).not.toBeChecked();
  expect(errors).toEqual([]);
});

test('one system across the plan asks that system’s own service', async ({ page }) => {
  await openPlan(page);
  await plan(page).getByRole('radio', { name: /Garden/ }).check();
  await plan(page).getByRole('checkbox', { name: /^Music/ }).uncheck();
  await expect(plan(page).getByRole('link', { name: 'Ask about the garden' })).toHaveAttribute('href', /\/quote\/\?service=lighting-control&rooms=garden&systems=lighting$/);
});

test('the hero’s plate opens the planner at that room', async ({ page }) => {
  await page.goto('/', { waitUntil: 'networkidle' });
  await page.getByRole('navigation', { name: 'Plan a room' }).getByRole('link', { name: 'Study' }).click();
  await expect(plan(page).getByRole('radio', { name: /Study/ })).toBeChecked();
  await expect(plan(page).getByRole('radio', { name: /Study/ })).toBeFocused();
  await expect(plan(page).locator('.keypad-key')).toHaveText(['Work', 'Call', 'Read', 'Off']);
  // The same address, opened fresh, lands on that room too.
  await page.goto('/?room=media#scene-plan', { waitUntil: 'networkidle' });
  await expect(plan(page).getByRole('radio', { name: /Media room/ })).toBeChecked();
});

test('a service page opens the planner at the room that suits it', async ({ page }) => {
  await page.goto('/services/wifi-network/', { waitUntil: 'networkidle' });
  await expect(plan(page).getByRole('radio', { name: /Study/ })).toBeChecked();
  await page.goto('/services/system-care/', { waitUntil: 'networkidle' });
  await expect(plan(page)).toHaveCount(0);
});

test('the owner renames a button in the dashboard, and the keypad says so', async ({ page }) => {
  test.skip(!!process.env.ROOMTONE_URL, 'uses the demo dashboard');
  test.setTimeout(120_000);
  await page.goto('/admin/');
  await page.getByRole('button', { name: /sign in/i }).first().click();
  await page.getByRole('button', { name: 'Sign out' }).first().waitFor();
  await page.goto('/admin/#/website', { waitUntil: 'networkidle' });
  await page.getByRole('button', { name: 'The Scene Plan' }).or(page.getByRole('link', { name: 'The Scene Plan' })).or(page.getByRole('tab', { name: 'The Scene Plan' })).first().click();
  // The kitchen's first button is "Cook"; the owner engraves it "Bake".
  const first = page.getByRole('listitem', { name: 'Button 1' }).first();
  const engraving = first.getByRole('textbox', { name: 'Engraved on the button' });
  await expect(engraving).toHaveValue('Cook');
  await engraving.fill('Bake');
  await page.getByRole('button', { name: 'Publish' }).first().click();
  await page.getByRole('alertdialog').getByRole('button', { name: 'Publish', exact: true }).click();
  await expect(page.getByText('Your website shows the new content.').first()).toBeVisible();
  await page.goto('/', { waitUntil: 'networkidle' });
  await expect(page.locator('html')).toHaveAttribute('data-live-data', 'updated');
  await plan(page).getByRole('radio', { name: /Kitchen/ }).check();
  await expect(plan(page).locator('.keypad-key').first()).toHaveText('Bake');
});
