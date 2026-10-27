import { serializeJsonLd } from '@/lib/seo/json-ld';

/**
 * Structured data has to be raw JSON inside the script element; React would HTML-escape text children and break
 * it. The payload is built from our own builders and serialised with `<` escaped, so it cannot close the tag.
 */
export function JsonLd({ data }: { data: unknown }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: serializeJsonLd(data) }}
    />
  );
}
