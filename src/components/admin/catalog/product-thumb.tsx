import { ForkKnifeIcon } from '@phosphor-icons/react/ssr';
import Image from 'next/image';

import type { AdminProductImage } from '@/lib/admin/api-types';

/** The card image (the first one) at list size, or a plain tile when the product has none yet. */
export function ProductThumb({ image }: { image: AdminProductImage | undefined }) {
  if (!image)
    return (
      <span
        aria-hidden
        className="flex size-11 shrink-0 items-center justify-center rounded-sm bg-rice-100 text-rice-700"
      >
        <ForkKnifeIcon weight="duotone" className="size-5" />
      </span>
    );
  return (
    <Image
      src={image.url}
      alt=""
      width={44}
      height={44}
      className="size-11 shrink-0 rounded-sm object-cover"
    />
  );
}
