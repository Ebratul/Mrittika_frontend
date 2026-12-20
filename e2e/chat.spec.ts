import { expect, test } from './fixtures';

test('the chat answers on a public page, keeps its messages and closes with Escape', async ({
  page,
  axe,
}) => {
  await page.goto('/bn');
  const opener = page.getByRole('button', { name: 'চ্যাট খুলুন' });
  await opener.click();
  const chat = page.getByRole('dialog', { name: 'মৃত্তিকা সহকারী' });
  await chat.getByRole('textbox').fill('আজ কী আছে?');
  await page.keyboard.press('Enter');
  await expect(chat.getByRole('log')).toContainText('এখন চিকেন রোস্ট আছে');
  await axe();
  await page.keyboard.press('Escape');
  await expect(chat).toBeHidden();
  await expect(opener).toBeFocused();
  await opener.click();
  await expect(chat.getByRole('log')).toContainText('এখন চিকেন রোস্ট আছে');
});
