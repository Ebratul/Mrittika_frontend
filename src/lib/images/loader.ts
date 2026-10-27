'use client';

/** Widths the API stores for every image (ADR 0009 in the backend): <storageKey>/<width>.webp. */
export const VARIANT_WIDTHS = [400, 800, 1600] as const;

const VARIANT = /\/(400|800|1600)\.webp$/;
const PLACEHOLDER_SRC = '/images/placeholder.svg';

/**
 * next/image loader for the self-hosted media. Images arrive as variant URLs; the loader swaps in the smallest
 * stored width that covers the requested one, so the browser never downloads more than it shows. Local files are
 * returned as they are; any other host falls back to the placeholder, so only the media bucket is ever loaded.
 */
const MEDIA_BASE = process.env.NEXT_PUBLIC_MEDIA_BASE_URL ?? '';

export default function mediaLoader({ src, width }: { src: string; width: number }): string {
  if (src.startsWith('/') && !src.startsWith('//')) return src;
  if (!MEDIA_BASE || !src.startsWith(MEDIA_BASE) || !VARIANT.test(src)) return PLACEHOLDER_SRC;
  const best = VARIANT_WIDTHS.find((candidate) => candidate >= width) ?? 1600;
  return src.replace(VARIANT, `/${String(best)}.webp`);
}
