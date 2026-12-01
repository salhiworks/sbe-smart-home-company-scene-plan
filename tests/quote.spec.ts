import { expect, test, type Page } from '@playwright/test';
import { careToCheck, collectErrors, continueTo, stepHeading } from './site';

async function openForm(page: Page, query = '') {
  await page.goto('/quote/' + query, { waitUntil: 'networkidle' });
  await expect(stepHeading(page, /The work/)).toBeVisible();
}

test('a whole home, from the first step to a receipt that says it is a request, not an order', async ({ page }) => {
  const errors = collectErrors(page);
  await openForm(page);
  await expect(page.getByRole('listitem').filter({ hasText: 'The work' }).first()).toHaveAttribute('aria-current', 'step');
  await page.getByRole('radio', { name: /A whole home, planned/ }).check();
  await page.getByRole('checkbox', { name: 'Lighting and scenes' }).check();
  await page.getByRole('checkbox', { name: 'Blinds and curtains' }).check();
  await page.getByRole('checkbox', { name: 'Wi-Fi and wiring' }).check();
  await page.getByRole('button', { name: 'Continue' }).click();

  await expect(stepHeading(page, /The house/)).toBeFocused();
  await page.getByLabel(/Where is the house/).fill('Great Shelford');
  await page.getByRole('radio', { name: 'A detached house' }).check();
  await page.getByRole('radio', { name: 'Victorian, Edwardian or older' }).check();
  await page.getByRole('radio', { name: 'Being renovated or extended' }).check();
  await page.getByRole('checkbox', { name: 'An architect or designer' }).check();
  await page.getByRole('button', { name: 'Continue' }).click();

  await expect(stepHeading(page, /The rooms/)).toBeFocused();
  await page.getByRole('checkbox', { name: 'Kitchen' }).check();
  await page.getByRole('checkbox', { name: 'Sitting room' }).check();
  await page.getByRole('checkbox', { name: 'Bedrooms' }).check();
  await page.getByRole('radio', { name: 'Three to five' }).check();
  await page.getByRole('checkbox', { name: 'A mesh Wi-Fi system' }).check();
  await page.getByRole('button', { name: 'Continue' }).click();

  await expect(stepHeading(page, /Timing and budget/)).toBeFocused();
  await page.getByRole('radio', { name: 'When the build programme says — we will share the dates' }).check();
  await page.getByRole('radio', { name: '£15,000 to £40,000' }).check();
  await page.getByLabel(/Anything else we should know/).fill('The plasterers are booked for the spring.');
  await page.getByRole('button', { name: 'Continue' }).click();

  await page.getByLabel('Your name').fill('Rowan Example');
  await page.getByRole('textbox', { name: /^Email/ }).fill('rowan@roomtone-visitor.example');
  await page.getByRole('radio', { name: 'Email', exact: true }).check();
  await page.getByRole('button', { name: 'Continue' }).click();

  await expect(stepHeading(page, /Check and send/)).toBeVisible();
  const review = page.locator('.review');
  for (const words of ['A whole home, planned', 'Lighting and scenes, Blinds and curtains, Wi-Fi and wiring', 'Great Shelford', 'A detached house', 'Being renovated or extended', 'Kitchen, Sitting room, Bedrooms', 'A mesh Wi-Fi system', '£15,000 to £40,000']) await expect(review).toContainText(words);
  await expect(page.getByText('This asks for a visit and a proposal — it is not an order.')).toBeVisible();
  await page.getByRole('button', { name: 'Send request' }).click();

  const receipt = page.locator('.receipt');
  await expect(receipt).toBeFocused();
  if (process.env.ROOMTONE_URL) await expect(receipt).toContainText('Request received');
  else {
    await expect(receipt).toContainText('Demo request recorded');
    await expect(receipt).toContainText('Demo request — it was not sent to anyone.');
  }
  await expect(receipt.locator('.receipt-reference')).not.toBeEmpty();
  await expect(receipt).toContainText('Kitchen, Sitting room, Bedrooms');
  await expect(receipt).toContainText('This is a request, not an order.');
  await expect(receipt).toContainText('Nothing is ordered or installed unless you accept it.');
  await page.getByRole('button', { name: 'Start another request' }).click();
  await expect(stepHeading(page, /The work/)).toBeVisible();
  expect(errors).toEqual([]);
});

test('a step cannot be skipped: the problems are listed, linked and the first one focused', async ({ page }) => {
  await openForm(page);
  await page.getByRole('button', { name: 'Continue' }).click();
  await expect(page.getByRole('alert')).toContainText('Choose a service.');
  await expect(page.getByRole('radio', { name: /A whole home, planned/ })).toBeFocused();
  await page.getByRole('radio', { name: /Blinds and curtains/ }).check();
  await page.getByRole('button', { name: 'Continue' }).click();
  await expect(page.getByRole('alert')).toContainText(/Choose/);
  await expect(page.getByRole('group', { name: 'What kind of blinds or curtains?' })).toHaveAttribute('aria-describedby', /error/);
});

test('the questions follow the work: blinds ask about windows, an existing system asks what it needs', async ({ page }) => {
  await openForm(page, '?service=blinds-curtains');
  await expect(page.getByRole('group', { name: 'Roughly how many windows or doors?' })).toBeVisible();
  await expect(page.getByRole('group', { name: 'Which systems are you thinking about?' })).toHaveCount(0);
  await openForm(page, '?service=system-care');
  await expect(page.getByRole('group', { name: 'What does the system need?' })).toBeVisible();
  await expect(page.getByLabel(/Which system is it, if you know/)).toBeVisible();
  await expect(page.getByText('Please don’t send passwords, PINs or access codes.')).toBeVisible();
});

test('the form never asks for passwords, codes, security details, when the house is empty or a street address', async ({ page }) => {
  await careToCheck(page);
  await expect(page.locator('input[type="password"]')).toHaveCount(0);
  await expect(page.locator('input[autocomplete="street-address"]')).toHaveCount(0);
  await expect(page.locator('input[autocomplete^="cc-"]')).toHaveCount(0);
  for (const key of ['/quote/?service=whole-home', '/quote/?service=heating-control', '/quote/?service=wifi-network']) {
    await page.goto(key, { waitUntil: 'networkidle' });
    await expect(stepHeading(page, /The work/)).toBeVisible();
    const labels = (await page.locator('form legend, form label').allInnerTexts()).join(' ').toLowerCase();
    for (const never of ['password', 'alarm code', 'door code', 'access code', 'security system', 'when the house is empty', 'away from home', 'holiday', 'card number', 'deposit']) expect(labels, `${key}: ${never}`).not.toContain(never);
  }
  // Where a visitor might volunteer them, the form says not to.
  await expect(page.getByText(/don’t send network names or passwords/)).toBeVisible();
});

test('the Scene Plan’s rooms and systems are filled in once, only with options the service offers', async ({ page }) => {
  await openForm(page, '?service=whole-home&rooms=kitchen,garden,not-a-room&systems=lighting,music,not-a-system');
  await expect(page.getByRole('radio', { name: /A whole home, planned/ })).toBeChecked();
  await expect(page.getByRole('checkbox', { name: 'Lighting and scenes' })).toBeChecked();
  await expect(page.getByRole('checkbox', { name: 'Music in several rooms' })).toBeChecked();
  await expect(page.getByRole('group', { name: 'Which systems are you thinking about?' }).getByRole('checkbox', { checked: true })).toHaveCount(2);
  await page.getByRole('checkbox', { name: 'Music in several rooms' }).uncheck();
  await continueTo(page, /The house/, /The work/);
  await page.getByLabel(/Where is the house/).fill('Ely');
  await page.getByRole('radio', { name: 'A bungalow' }).check();
  await page.getByRole('radio', { name: 'Not sure yet' }).first().check();
  await continueTo(page, /The rooms/, /The house/);
  await expect(page.getByRole('checkbox', { name: 'Kitchen' })).toBeChecked();
  await expect(page.getByRole('checkbox', { name: 'Garden and outside' })).toBeChecked();
  // The visitor's own change stands: the pre-fill ran once and never again.
  await page.getByRole('button', { name: /The work.*change/ }).click();
  await expect(page.getByRole('group', { name: 'Which systems are you thinking about?' }).getByRole('checkbox', { checked: true })).toHaveCount(1);
  // A service that does not ask "which systems" ignores that part of the address.
  await openForm(page, '?service=lighting-control&rooms=study&systems=lighting');
  await expect(page.getByRole('group', { name: 'Which systems are you thinking about?' })).toHaveCount(0);
});

test('contact details: an email or a phone is needed, and a chosen reply method needs its detail', async ({ page }) => {
  await careToCheck(page);
  await page.getByRole('button', { name: /Change\s*your details/ }).click();
  await page.getByRole('textbox', { name: /^Email/ }).fill('');
  await page.getByRole('button', { name: 'Continue' }).click();
  await expect(page.getByRole('alert')).toContainText('Enter an email address or a phone number.');
  await page.getByRole('radio', { name: 'Phone call', exact: true }).check();
  await page.getByRole('textbox', { name: /^Email/ }).fill('sam@roomtone-visitor.example');
  await page.getByRole('button', { name: 'Continue' }).click();
  await expect(page.getByRole('alert')).toContainText('Add your phone number, or choose another way to contact you.');
  await page.getByRole('textbox', { name: /^Phone/ }).fill('03069 990 399');
  await page.getByRole('button', { name: 'Continue' }).click();
  await expect(stepHeading(page, /Check and send/)).toBeVisible();
  await page.getByRole('button', { name: /Change\s*the work/ }).click();
  await expect(stepHeading(page, /The work/)).toBeFocused();
});

test('the done steps can be revisited from the strip of keys', async ({ page }) => {
  await careToCheck(page);
  await page.getByRole('button', { name: /The house.*change/ }).click();
  await expect(stepHeading(page, /The house/)).toBeFocused();
  await expect(page.getByLabel(/Where is the house/)).toHaveValue('Chesterton');
});

test('while the business pauses requests, the form gives way to the phone and email', async ({ page }) => {
  test.skip(!!process.env.ROOMTONE_URL, 'uses the demo dashboard');
  await page.goto('/admin/');
  await page.getByRole('button', { name: /sign in/i }).first().click();
  await page.goto('/admin/#/settings/inquiries');
  const toggle = page.getByRole('switch', { name: 'Take requests online' });
  await expect(toggle).toBeChecked();
  await toggle.click();
  await expect(toggle).not.toBeChecked();
  await page.locator('form').filter({ has: toggle }).getByRole('button', { name: /^Save/ }).click();
  await expect(page.getByRole('status').or(page.getByRole('alert')).filter({ hasText: /saved/i }).first()).toBeVisible();
  await page.goto('/quote/', { waitUntil: 'networkidle' });
  await expect(page.getByRole('heading', { name: 'Online requests are paused' })).toBeVisible();
  await expect(page.locator('html')).toHaveAttribute('data-live-data', 'updated');
  await expect(page.locator('.quote-main').getByRole('link', { name: '03069 990 314' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Continue' })).toHaveCount(0);
});
