import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';

import { ProductCard } from '@/components/product/product-card';
import { ShopNavProvider } from '@/components/shop/shop-nav';
import { ShopToolbar } from '@/components/shop/shop-toolbar';
import { DEFAULT_FILTERS } from '@/lib/shop-filters';

import { dalas } from '../fixtures/catalog';
import { router } from './next-navigation';
import { renderWithProviders } from './render';

function lastPush(): unknown {
  return router.push.mock.lastCall?.[0];
}

describe('ShopToolbar', () => {
  it('changes the page size and the layout through the URL', async () => {
    const user = userEvent.setup();
    renderWithProviders(
      <ShopNavProvider filters={DEFAULT_FILTERS} pathname="/shop">
        <ShopToolbar total={4} />
      </ShopNavProvider>,
    );

    const sizes = screen.getByRole('group', { name: 'প্রতি পাতায়' });
    expect(within(sizes).getByRole('button', { name: '১২' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    await user.click(within(sizes).getByRole('button', { name: '১৮' }));
    expect(lastPush()).toBe('/bn/shop?size=18');

    const layouts = screen.getByRole('group', { name: 'দেখার ধরন' });
    expect(
      within(layouts)
        .getAllByRole('button')
        .map((button) => button.title),
    ).toEqual(['তালিকায় দেখুন', 'গ্রিডে দেখুন', 'ছোট গ্রিডে দেখুন']);
    await user.click(within(layouts).getByRole('button', { name: 'ছোট গ্রিডে দেখুন' }));
    // Built on the size picked a moment ago, before the server has rendered it.
    expect(lastPush()).toBe('/bn/shop?size=18&view=compact');

    await user.selectOptions(screen.getByLabelText('সাজান'), 'price_asc');
    expect(lastPush()).toBe('/bn/shop?sort=price_asc&size=18&view=compact');
  });
});

describe('ProductCard quick view', () => {
  const [dala] = dalas;
  if (!dala) throw new Error('fixture has no dala');

  it('sends a compact dala card to the quick view to pick the size, then adds that size', async () => {
    const user = userEvent.setup();
    renderWithProviders(<ProductCard product={dala} view="compact" />);
    const card = screen.getByRole('article');
    expect(within(card).queryByRole('radiogroup')).toBeNull();
    expect(within(card).getByText('২ জনের')).toBeVisible();

    await user.click(within(card).getByRole('button', { name: 'সাইজ বেছে নিন' }));
    const dialog = screen.getByRole('dialog', { name: 'এক নজরে দেখুন' });
    expect(within(dialog).getByRole('heading', { name: dala.name })).toBeVisible();
    await user.click(within(dialog).getByText('৬', { exact: true }));
    await user.click(within(dialog).getByRole('button', { name: 'ঝুড়িতে নিন' }));

    expect(await screen.findByRole('status', { name: 'বার্তা' })).toHaveTextContent(
      `${dala.name} (৬ জনের) ঝুড়িতে রাখা হয়েছে`,
    );
    // The card shows the size chosen in the dialog.
    expect(within(card).getByText('৬ জনের')).toBeVisible();
  });

  it('opens from the photo corner on any card and closes again', async () => {
    const user = userEvent.setup();
    renderWithProviders(<ProductCard product={dala} />, { locale: 'en' });
    await user.click(screen.getByRole('button', { name: 'Quick view' }));
    const dialog = screen.getByRole('dialog', { name: 'Quick view' });
    expect(within(dialog).getByText('In stock')).toBeVisible();
    expect(within(dialog).getByRole('link', { name: 'See full details' })).toHaveAttribute(
      'href',
      `/en/product/${dala.slug}?persons=2`,
    );
    await user.click(within(dialog).getByRole('button', { name: 'Close' }));
    expect(screen.queryByRole('dialog')).toBeNull();
  });
});
