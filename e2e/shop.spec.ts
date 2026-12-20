import type { Page } from '@playwright/test';

import { expect, test } from './fixtures';

/** The filters fold into a disclosure on a phone; open it there so the controls can be used. */
async function openFilters(page: Page) {
  const summary = page.locator('summary', { hasText: 'ফিল্টার' });
  // isVisible() does not wait, and the listing streams in: first wait for either form of the panel.
  await page
    .locator('summary, section')
    .filter({ hasText: 'ফিল্টার', visible: true })
    .first()
    .waitFor();
  if (await summary.isVisible()) await summary.click();
}

/** An event far enough ahead for the lead time, as the datetime-local value on Dhaka time. */
function eventInFiveDays(): string {
  const day = new Date(Date.now() + 5 * 24 * 60 * 60_000).toLocaleDateString('en-CA', {
    timeZone: 'Asia/Dhaka',
  });
  return `${day}T19:00`;
}

test.describe('shop', () => {
  test('dala for six: filter, open, pick the size, add, and the badge shows it', async ({
    page,
    axe,
    isMobile,
  }) => {
    await page.goto('/bn/category/dala');
    await expect(page.getByRole('heading', { level: 1, name: 'ডালা' })).toBeVisible();
    await openFilters(page);
    await page.getByRole('button', { name: '৬', exact: true }).click();
    await expect(page).toHaveURL(/\/bn\/category\/dala\?persons=6$/);

    const card = page.getByRole('article').filter({ hasText: 'খান্দানি ডালা' });
    await expect(card.getByText('৳১,০০০ থেকে')).toBeVisible();
    await axe();

    await card.getByRole('link', { name: 'খান্দানি ডালা' }).click();
    await expect(page).toHaveURL(/\/bn\/product\/khandani-dala$/);
    // The card carries no size, so the page opens on the smallest one.
    await expect(page.getByRole('radio', { name: '২ জনের' })).toBeChecked();
    await page.getByText('২ জনের', { exact: true }).click();
    await expect(page.getByText('প্রতি জন প্রায় ৳৫০০')).toBeVisible();
    await page.getByText('৬ জনের', { exact: true }).click();
    await page.getByRole('button', { name: 'ঝুড়িতে নিন' }).first().click();

    await expect(page.getByRole('status', { name: 'বার্তা' })).toContainText(
      'খান্দানি ডালা (৬ জনের) ঝুড়িতে রাখা হয়েছে',
    );
    const cart = page.getByRole('link', { name: /^ঝুড়ি, ১ টি আইটেম/ });
    await expect(cart).toBeVisible();
    if (!isMobile) await expect(cart).toContainText('৳৩,০০০');
    // The old price slides out for a moment; axe would measure it mid-fade.
    await expect(page.locator('[data-motion-pop-id]')).toHaveCount(0);
    await axe();

    // The cart survives a reload.
    await page.reload();
    await expect(page.getByRole('link', { name: /^ঝুড়ি, ১ টি আইটেম/ })).toBeVisible();
  });

  test('listing state lives in the URL, so back undoes a filter', async ({ page }) => {
    await page.goto('/bn/shop');
    await openFilters(page);
    await page.getByRole('checkbox', { name: 'শুধু জনপ্রিয়' }).check();
    await expect(page).toHaveURL(/\/bn\/shop\?hot=1$/);
    await expect(page.getByText('১টি খাবার')).toBeVisible();
    await page.goBack();
    await expect(page).toHaveURL(/\/bn\/shop$/);
    await expect(page.getByText('৪টি খাবার')).toBeVisible();
  });

  test('layouts: the compact grid and the quick view', async ({ page, axe }) => {
    await page.goto('/bn/shop');
    await page.getByRole('button', { name: 'ছোট গ্রিডে দেখুন' }).click();
    await expect(page).toHaveURL(/\/bn\/shop\?view=compact$/);
    await expect(page.getByRole('button', { name: 'ছোট গ্রিডে দেখুন' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    await axe();

    await page
      .getByRole('group', { name: 'প্রতি পাতায়' })
      .getByRole('button', { name: '২৪' })
      .click();
    await expect(page).toHaveURL(/\/bn\/shop\?size=24&view=compact$/);

    const card = page.getByRole('article').first();
    await card.hover();
    await card.getByRole('button', { name: 'এক নজরে দেখুন' }).click();
    const dialog = page.getByRole('dialog', { name: 'এক নজরে দেখুন' });
    await expect(dialog).toBeVisible();
    await axe();
    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();
  });

  test('program menu: live estimate, then a booking request returns a reference', async ({
    page,
    axe,
  }) => {
    await page.goto('/bn/program-menu');
    await expect(page.getByRole('heading', { level: 1, name: 'প্রোগ্রাম ম্যানু' })).toBeVisible();
    const guests = page.getByLabel('অতিথি কতজন');
    await guests.fill('40');
    await expect(page.getByText('এই ম্যানুতে কমপক্ষে ৫০ জন লাগবে').first()).toBeVisible();
    await guests.fill('150');
    // Standard tier is chosen first: ৳600 × 150.
    await expect(page.getByText('৳৯০,০০০')).toBeVisible();
    await axe();

    await page.getByLabel('অনুষ্ঠানের তারিখ ও সময়').fill(eventInFiveDays());
    await page.getByLabel('কী অনুষ্ঠান').selectOption('WEDDING');
    await page.getByLabel('কোথায় হবে').fill('কমিউনিটি সেন্টার, জিইসি মোড়');
    await page.getByLabel('আপনার নাম').fill('রহিম');
    await page.getByLabel('মোবাইল নম্বর').fill('০১৭১২-৩৪৫৬৭৮');
    await page.getByRole('button', { name: 'অনুরোধ পাঠান' }).click();

    await expect(page.getByRole('heading', { name: 'অনুরোধ পেয়েছি!' })).toBeVisible();
    await expect(page.getByText('B-TEST01')).toBeVisible();
    await expect(page.getByRole('link', { name: 'হোয়াটসঅ্যাপে কথা বলুন' })).toHaveAttribute(
      'href',
      /^https:\/\/wa\.me\/8801700000000\?text=/,
    );
  });

  test('a booking with a wrong phone number is stopped at the field', async ({ page }) => {
    await page.goto('/bn/program-menu');
    await page.getByLabel('মোবাইল নম্বর').fill('12345');
    await page.getByRole('button', { name: 'অনুরোধ পাঠান' }).click();
    await expect(page.getByText('সঠিক মোবাইল নম্বর দিন — ০১ দিয়ে শুরু, ১১ ডিজিট')).toBeVisible();
    await expect(page.getByRole('heading', { name: 'অনুরোধ পেয়েছি!' })).toHaveCount(0);
  });

  test('set menu: persons start at the minimum and the line goes into the cart', async ({
    page,
    axe,
  }) => {
    await page.goto('/bn/set-menu/set-menu-1');
    await expect(page.getByRole('heading', { level: 1, name: 'সেট ম্যানু ১' })).toBeVisible();
    await expect(page.getByText('৳৩,০০০', { exact: true })).toBeVisible();
    await page.getByRole('button', { name: 'এক বেশি' }).click();
    await expect(page.getByText('৳৩,৩০০', { exact: true })).toBeVisible();
    await page.getByRole('button', { name: 'ঝুড়িতে নিন' }).click();
    await expect(page.getByRole('status', { name: 'বার্তা' })).toContainText(
      'সেট ম্যানু ১, ১১ জনের',
    );
    await expect(page.getByRole('link', { name: /^ঝুড়ি, ১ টি আইটেম/ })).toBeVisible();
    await axe();
  });

  test('search finds dishes by name and says so when nothing matches', async ({ page }) => {
    await page.goto('/bn/search?q=ডালা');
    await expect(page.getByRole('heading', { level: 1 })).toContainText('ডালা');
    await expect(page.getByText('২টি খাবার')).toBeVisible();
    await page.goto('/bn/search?q=pizza');
    await expect(page.getByText('এই ফিল্টারে কিছু পাইনি')).toBeVisible();
  });

  test('saved items stay in the wishlist', async ({ page }) => {
    await page.goto('/bn/shop');
    const card = page.getByRole('article').filter({ hasText: 'চিকেন রোস্ট' });
    await card.getByRole('button', { name: 'পছন্দের তালিকায় রাখুন' }).click();
    await page.getByRole('link', { name: /^পছন্দের তালিকা, ১ টি$/ }).click();
    await expect(page.getByRole('heading', { level: 1, name: 'পছন্দের তালিকা' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'চিকেন রোস্ট' })).toBeVisible();
  });

  test('menu categories go to their own pages, and the dala link opens the dala category', async ({
    page,
  }) => {
    await page.goto('/bn/category/program-menu');
    await expect(page).toHaveURL(/\/bn\/program-menu$/);
    await page.goto('/bn/dala?persons=4');
    await expect(page).toHaveURL(/\/bn\/category\/dala\?persons=4$/);
  });

  test('a missing product is a 404 page', async ({ page }) => {
    const response = await page.goto('/bn/product/no-such-dish');
    expect(response?.status()).toBe(404);
    await expect(
      page.getByRole('heading', { level: 1, name: 'এই পাতাটা পাওয়া গেল না' }),
    ).toBeVisible();
  });
});
