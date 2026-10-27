import { expect, test } from './fixtures';

for (const locale of ['bn', 'en'] as const) {
  test(`the ${locale} styleguide has no accessibility violations and is not indexed`, async ({
    page,
    axe,
  }) => {
    await page.goto(`/${locale}/styleguide`);
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/);
    await axe();
  });
}

test('dialogs trap focus, close on Escape and return focus', async ({ page, axe }) => {
  await page.goto('/en/styleguide');
  const opener = page.getByRole('button', { name: 'Open dialog' });
  await opener.click();
  const dialog = page.getByRole('dialog', { name: 'Confirm your order?' });
  await expect(dialog).toBeVisible();
  await axe();
  await page.keyboard.press('Tab');
  await expect(dialog.locator(':focus')).toHaveCount(1);
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await expect(opener).toBeFocused();
});

test('the persons picker and the stepper respond to the keyboard', async ({ page }) => {
  await page.goto('/bn/styleguide');
  const group = page.getByRole('group', { name: 'কতজনের জন্য' }).first();
  await group.getByRole('radio', { name: '৪' }).focus();
  await page.keyboard.press('ArrowRight');
  await expect(group.getByRole('radio', { name: '৬' })).toBeChecked();
  await expect(page.getByText('৬ জনের', { exact: true })).toBeVisible();

  const stepper = page.getByRole('group', { name: 'পরিমাণ' });
  await stepper.getByRole('button', { name: 'এক বেশি' }).click();
  await expect(stepper.getByRole('status')).toHaveText('২');
});

test('a toast is announced and goes away', async ({ page }) => {
  await page.goto('/en/styleguide');
  await page.getByRole('button', { name: 'Show a message' }).click();
  const region = page.getByRole('status', { name: 'Notifications' });
  await expect(region).toContainText('Added to your cart');
  await expect(region).not.toContainText('Added to your cart', { timeout: 6000 });
});

test('tabs follow the arrow keys', async ({ page }) => {
  await page.goto('/en/styleguide');
  await page.getByRole('tab', { name: 'Dala' }).click();
  await page.keyboard.press('ArrowRight');
  await expect(page.getByRole('tab', { name: 'Program' })).toHaveAttribute('aria-selected', 'true');
  await expect(page.getByRole('tabpanel')).toContainText('Priced per guest');
});
