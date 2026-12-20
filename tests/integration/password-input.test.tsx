import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { PasswordInput } from '@/components/ui/password-input';

describe('PasswordInput', () => {
  it('starts hidden, and the eye button shows and hides what was typed', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    render(
      <form onSubmit={onSubmit}>
        <PasswordInput label="Secret" name="password" showLabel="Show" hideLabel="Hide" />
      </form>,
    );
    const field = screen.getByLabelText('Secret');
    await user.type(field, 'typed text');
    expect(field).toHaveAttribute('type', 'password');

    await user.click(screen.getByRole('button', { name: 'Show' }));
    expect(field).toHaveAttribute('type', 'text');
    expect(field).toHaveValue('typed text');

    await user.click(screen.getByRole('button', { name: 'Hide' }));
    expect(field).toHaveAttribute('type', 'password');
    expect(onSubmit).not.toHaveBeenCalled();
  });
});
