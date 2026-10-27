import type { Icon } from '@phosphor-icons/react';
import {
  FacebookLogoIcon,
  GlobeIcon,
  InstagramLogoIcon,
  TiktokLogoIcon,
  WhatsappLogoIcon,
  YoutubeLogoIcon,
} from '@phosphor-icons/react/ssr';

import { safeExternalUrl } from '@/lib/contact';

const NETWORKS: Record<string, { label: string; icon: Icon }> = {
  facebook: { label: 'Facebook', icon: FacebookLogoIcon },
  instagram: { label: 'Instagram', icon: InstagramLogoIcon },
  youtube: { label: 'YouTube', icon: YoutubeLogoIcon },
  tiktok: { label: 'TikTok', icon: TiktokLogoIcon },
  whatsapp: { label: 'WhatsApp', icon: WhatsappLogoIcon },
};

/** The owner adds networks in the admin; unknown ones still get a link, named after their key. */
export function SocialLinks({ social }: { social: Record<string, string> }) {
  const entries = Object.entries(social).flatMap(([key, url]) => {
    const safe = safeExternalUrl(url);
    return safe ? [[key, safe] as const] : [];
  });
  if (entries.length === 0) return null;
  return (
    <ul className="flex flex-wrap gap-1">
      {entries.map(([key, url]) => {
        const network = NETWORKS[key.toLowerCase()] ?? { label: key, icon: GlobeIcon };
        const NetworkIcon = network.icon;
        return (
          <li key={key}>
            <a
              href={url}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={network.label}
              title={network.label}
              className="inline-flex size-11 items-center justify-center rounded-sm hover:bg-earth-800 hover:text-turmeric-300"
            >
              <NetworkIcon aria-hidden weight="duotone" className="size-6" />
            </a>
          </li>
        );
      })}
    </ul>
  );
}
