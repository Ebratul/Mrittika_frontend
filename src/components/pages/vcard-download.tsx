'use client';

import { AddressBookIcon } from '@phosphor-icons/react/ssr';

import { Button } from '@/components/ui/button';
import { buildVCard, type VCardContact } from '@/lib/vcard';

/** The card is built in the browser when asked for; nothing is stored or sent anywhere. */
export function VCardDownload({
  contact,
  fileName,
  label,
}: {
  contact: VCardContact;
  fileName: string;
  label: string;
}) {
  function download() {
    const blob = new Blob([buildVCard(contact)], { type: 'text/vcard;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = fileName;
    document.body.append(link);
    link.click();
    link.remove();
    // Revoked on the next tick: some browsers cancel a download whose URL is revoked during the click.
    setTimeout(() => {
      URL.revokeObjectURL(url);
    }, 0);
  }
  return (
    <Button size="lg" onClick={download}>
      <AddressBookIcon aria-hidden weight="duotone" className="size-5" />
      {label}
    </Button>
  );
}
