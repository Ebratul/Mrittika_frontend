import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';

import { SearchBox } from '@/components/site/search-box';

import { router } from './next-navigation';
import { renderWithProviders } from './render';

describe('SearchBox', () => {
  it('suggests products from the API and opens the one picked with the keyboard', async () => {
    const user = userEvent.setup();
    renderWithProviders(<SearchBox />);
    const box = screen.getByRole('combobox', { name: 'খাবার খুঁজুন' });

    await user.type(box, 'চিকেন');
    const options = await screen.findAllByRole('option');
    expect(options.map((option) => option.textContent)).toEqual([
      expect.stringContaining('চিকেন রোস্ট'),
      expect.stringContaining('চিকেন টিক্কা'),
    ]);
    expect(box).toHaveAttribute('aria-expanded', 'true');

    await user.keyboard('{ArrowDown}{ArrowDown}');
    expect(box.getAttribute('aria-activedescendant')).toMatch(/chicken-tikka$/);
    await user.keyboard('{Enter}');
    expect(router.push).toHaveBeenCalledWith('/bn/product/chicken-tikka');
  });

  it('says so when nothing matches, and searches the shop on submit', async () => {
    const user = userEvent.setup();
    renderWithProviders(<SearchBox />, { locale: 'en' });
    const box = screen.getByRole('combobox', { name: 'Search the menu' });

    await user.type(box, 'zz');
    await waitFor(() => {
      expect(screen.getByText('Nothing by that name. Try another spelling.')).toBeVisible();
    });
    await user.keyboard('{Enter}');
    await waitFor(() => {
      expect(router.push).toHaveBeenCalledWith('/en/shop?q=zz');
    });
  });

  it('waits for two characters before asking the API', async () => {
    const user = userEvent.setup();
    renderWithProviders(<SearchBox />);
    const box = screen.getByRole('combobox');
    await user.type(box, 'চ');
    expect(box).toHaveAttribute('aria-expanded', 'false');
    expect(screen.queryByRole('option')).not.toBeInTheDocument();
  });
});
