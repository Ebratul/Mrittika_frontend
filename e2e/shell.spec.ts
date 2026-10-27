import { expect, test } from './fixtures';

test.describe('site shell', () => {
  test('sends visitors to the Bangla site by default', async ({ page }) => {
    await page.goto('/');
    await expect(page).toHaveURL(/\/bn$/);
    await expect(page.locator('html')).toHaveAttribute('lang', 'bn');
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  });

  test('renders the shell in Bangla without accessibility violations', async ({ page, axe }) => {
    await page.goto('/bn');
    await expect(page.getByRole('banner').getByRole('link', { name: /^মৃত্তিকা/ })).toBeVisible();
    await expect(page.getByRole('combobox', { name: 'খাবার খুঁজুন' })).toBeVisible();
    await expect(page.getByRole('link', { name: /ঝুড়ি/ })).toBeVisible();
    await expect(page.getByRole('contentinfo')).toContainText('মৃত্তিকা');
    await axe();
  });

  test('skip link moves focus to the main content', async ({ page }) => {
    await page.goto('/bn');
    await page.keyboard.press('Tab');
    const skip = page.getByRole('link', { name: 'মূল অংশে যান' });
    await expect(skip).toBeFocused();
    await skip.press('Enter');
    await expect(page.locator('#main')).toBeFocused();
  });

  test('the language switch keeps the page', async ({ page }) => {
    await page.goto('/bn/styleguide');
    await page.getByRole('link', { name: 'English-এ দেখুন' }).click();
    await expect(page).toHaveURL(/\/en\/styleguide$/);
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
    await expect(page.getByRole('heading', { level: 1, name: 'Design system' })).toBeVisible();
    await page.getByRole('link', { name: 'বাংলায় দেখুন' }).click();
    await expect(page).toHaveURL(/\/bn\/styleguide$/);
  });

  test('the category drawer lists categories from the API and closes with Escape', async ({
    page,
  }) => {
    await page.goto('/bn');
    const opener = page.getByRole('button', { name: 'সব ক্যাটাগরি' });
    await opener.click();
    const drawer = page.getByRole('dialog', { name: 'সব ক্যাটাগরি' });
    await expect(drawer).toBeVisible();
    await expect(drawer.getByRole('link', { name: 'চিকেন আইটেম' })).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(drawer).toBeHidden();
    await expect(opener).toBeFocused();
  });

  test('search suggests dishes as you type', async ({ page }) => {
    await page.goto('/bn');
    const box = page.getByRole('combobox', { name: 'খাবার খুঁজুন' });
    await box.fill('চিকেন');
    await expect(page.getByRole('option').first()).toContainText('চিকেন');
    await expect(box).toHaveAttribute('aria-expanded', 'true');
    await page.keyboard.press('Escape');
    await expect(box).toHaveAttribute('aria-expanded', 'false');
  });

  test('unknown pages answer 404 in the visitor’s language', async ({ page, axe }) => {
    const response = await page.goto('/en/no-such-page');
    expect(response?.status()).toBe(404);
    await expect(
      page.getByRole('heading', { level: 1, name: "We couldn't find that page" }),
    ).toBeVisible();
    await axe();
  });

  test('responses carry the security headers', async ({ page }) => {
    const response = await page.goto('/bn');
    const headers = response?.headers() ?? {};
    expect(headers['content-security-policy']).toContain("frame-ancestors 'none'");
    expect(headers['x-content-type-options']).toBe('nosniff');
    expect(headers['x-frame-options']).toBe('DENY');
    expect(headers['referrer-policy']).toBe('strict-origin-when-cross-origin');
    expect(headers['x-powered-by']).toBeUndefined();
  });
});
