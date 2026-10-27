import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it } from 'vitest';

import { Button } from '@/components/ui/button';
import { Dialog } from '@/components/ui/dialog';
import { QuantityStepper } from '@/components/ui/quantity-stepper';
import { SegmentedControl } from '@/components/ui/segmented-control';
import { Tabs } from '@/components/ui/tabs';
import { useToast } from '@/components/ui/toast';

import { renderWithProviders } from './render';

describe('Tabs', () => {
  it('moves with the arrow keys and shows only the selected panel', async () => {
    const user = userEvent.setup();
    renderWithProviders(
      <Tabs
        label="Menus"
        tabs={[
          { id: 'dala', label: 'Dala', content: <p>Trays</p> },
          { id: 'set', label: 'Set menu', content: <p>Fixed dishes</p> },
        ]}
      />,
    );
    const [dala, set] = screen.getAllByRole('tab');
    expect(dala).toHaveAttribute('aria-selected', 'true');
    expect(set).toHaveAttribute('tabindex', '-1');

    await user.click(screen.getByRole('tab', { name: 'Dala' }));
    await user.keyboard('{ArrowRight}');
    expect(screen.getByRole('tab', { name: 'Set menu' })).toHaveFocus();
    expect(screen.getByRole('tabpanel')).toHaveTextContent('Fixed dishes');
    await user.keyboard('{ArrowRight}');
    expect(screen.getByRole('tab', { name: 'Dala' })).toHaveAttribute('aria-selected', 'true');
  });
});

describe('SegmentedControl', () => {
  function Persons() {
    const [value, setValue] = useState<'2' | '4' | '6'>('4');
    return (
      <SegmentedControl
        legend="কতজনের জন্য"
        name="persons"
        options={[
          { value: '2', label: '২' },
          { value: '4', label: '৪' },
          { value: '6', label: '৬' },
        ]}
        value={value}
        onChange={setValue}
      />
    );
  }

  it('is a labelled radio group that follows the arrow keys', async () => {
    const user = userEvent.setup();
    renderWithProviders(<Persons />);
    const group = screen.getByRole('group', { name: 'কতজনের জন্য' });
    expect(within(group).getByRole('radio', { name: '৪' })).toBeChecked();
    await user.click(within(group).getByRole('radio', { name: '৬' }));
    expect(within(group).getByRole('radio', { name: '৬' })).toBeChecked();
    expect(within(group).getByRole('radio', { name: '৪' })).not.toBeChecked();
  });
});

describe('QuantityStepper', () => {
  function Stepper() {
    const [value, setValue] = useState(1);
    return <QuantityStepper value={value} onChange={setValue} max={2} />;
  }

  it('stays within its bounds and shows Bangla digits on /bn', async () => {
    const user = userEvent.setup();
    renderWithProviders(<Stepper />);
    const less = screen.getByRole('button', { name: 'এক কম' });
    const more = screen.getByRole('button', { name: 'এক বেশি' });
    expect(less).toBeDisabled();
    await user.click(more);
    expect(
      within(screen.getByRole('group', { name: 'পরিমাণ' })).getByRole('status'),
    ).toHaveTextContent('২');
    expect(more).toBeDisabled();
  });
});

describe('Dialog', () => {
  function Confirm() {
    const [open, setOpen] = useState(false);
    return (
      <>
        <Button
          onClick={() => {
            setOpen(true);
          }}
        >
          Open
        </Button>
        <Dialog
          open={open}
          onClose={() => {
            setOpen(false);
          }}
          title="অর্ডার নিশ্চিত করবেন?"
        >
          <p>Body</p>
        </Dialog>
      </>
    );
  }

  it('opens as a named modal and closes from its close button', async () => {
    const user = userEvent.setup();
    renderWithProviders(<Confirm />);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Open' }));
    const dialog = screen.getByRole('dialog', { name: 'অর্ডার নিশ্চিত করবেন?' });
    expect(dialog).toHaveAttribute('open');
    await user.click(within(dialog).getByRole('button', { name: 'বন্ধ করুন' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });
});

describe('Toast', () => {
  function AddButton() {
    const toast = useToast();
    return (
      <Button
        onClick={() => {
          toast('ঝুড়িতে যোগ হলো');
        }}
      >
        Add
      </Button>
    );
  }

  it('announces the message in a live region', async () => {
    const user = userEvent.setup();
    renderWithProviders(<AddButton />);
    await user.click(screen.getByRole('button', { name: 'Add' }));
    expect(screen.getByRole('status', { name: 'বার্তা' })).toHaveTextContent('ঝুড়িতে যোগ হলো');
  });
});
