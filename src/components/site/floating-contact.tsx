import { PhoneIcon, WhatsappLogoIcon } from '@phosphor-icons/react/ssr';
import { useTranslations } from 'next-intl';

import { ChatLauncher } from '@/components/chat/chat-launcher';
import { telHref, whatsappHref } from '@/lib/contact';

const bubble =
  'inline-flex size-12 items-center justify-center rounded-full shadow-overlay transition-transform duration-150 hover:-translate-y-0.5';

/** Most orders still start with a call or a WhatsApp message, so both stay one tap away, beside the chat. */
export function FloatingContact({
  phone,
  whatsapp,
  chat,
}: {
  phone: string | null;
  whatsapp: string | null;
  chat: boolean;
}) {
  const t = useTranslations('contact');
  if (!phone && !whatsapp && !chat) return null;
  return (
    <div className="fixed right-4 bottom-4 z-20 flex flex-col gap-3 has-[[aria-expanded=true]]:z-50 sm:right-6 sm:bottom-6">
      {whatsapp ? (
        <a
          href={whatsappHref(whatsapp)}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={t('whatsapp')}
          title={t('whatsapp')}
          className={`${bubble} bg-leaf-700 text-rice-50`}
        >
          <WhatsappLogoIcon aria-hidden weight="duotone" className="size-7" />
        </a>
      ) : null}
      {phone ? (
        <a
          href={telHref(phone)}
          aria-label={t('call')}
          title={t('call')}
          className={`${bubble} bg-primary text-on-primary`}
        >
          <PhoneIcon aria-hidden weight="duotone" className="size-6" />
        </a>
      ) : null}
      {chat ? <ChatLauncher className={`${bubble} bg-clay-700 text-rice-50`} /> : null}
    </div>
  );
}
