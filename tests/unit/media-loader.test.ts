import { describe, expect, it } from 'vitest';

import mediaLoader from '@/lib/images/loader';

const src = 'http://localhost:9010/mrittika-media/products/p1/k1/800.webp';

describe('mediaLoader', () => {
  it('picks the smallest stored width that covers the request', () => {
    expect(mediaLoader({ src, width: 256 })).toBe(src.replace('800.webp', '400.webp'));
    expect(mediaLoader({ src, width: 640 })).toBe(src);
    expect(mediaLoader({ src, width: 1080 })).toBe(src.replace('800.webp', '1600.webp'));
    expect(mediaLoader({ src, width: 3840 })).toBe(src.replace('800.webp', '1600.webp'));
  });

  it('leaves local files alone', () => {
    expect(mediaLoader({ src: '/images/hero.svg', width: 640 })).toBe('/images/hero.svg');
  });

  it('never loads images from another host', () => {
    expect(mediaLoader({ src: 'https://evil.example/a/800.webp', width: 640 })).toBe(
      '/images/placeholder.svg',
    );
    expect(mediaLoader({ src: '//evil.example/a.png', width: 640 })).toBe(
      '/images/placeholder.svg',
    );
  });
});
