import Image from 'next/image';

import { PlaceholderImage } from '@/components/ui/placeholder-image';
import { cn } from '@/lib/cn';

interface ProductImageProps {
  image: { url: string; alt: string | null } | null;
  name: string;
  sizes: string;
  priority?: boolean;
  className?: string;
}

/** A 4:3 photo from the media bucket, or the honest placeholder until the owner uploads one. */
export function ProductImage({ image, name, sizes, priority, className }: ProductImageProps) {
  if (!image) return <PlaceholderImage className={cn('rounded-none', className)} />;
  return (
    <div className={cn('relative aspect-[4/3] overflow-hidden bg-rice-100', className)}>
      <Image
        src={image.url}
        alt={image.alt ?? name}
        fill
        sizes={sizes}
        priority={priority}
        className="object-cover transition-transform duration-300 ease-calm group-hover:scale-[1.03]"
      />
    </div>
  );
}
