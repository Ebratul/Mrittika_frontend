import type { MetadataRoute } from 'next';

// Colours are tokens.css rice-50 (page background, also the viewport theme colour); a manifest cannot read CSS.
const RICE_50 = '#fbf7f0';

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: '/',
    name: 'Mrittika Catering Service',
    short_name: 'Mrittika Catering',
    lang: 'bn',
    start_url: '/bn',
    scope: '/',
    display: 'standalone',
    theme_color: RICE_50,
    background_color: RICE_50,
    icons: [
      { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
      { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
      {
        src: '/icons/icon-maskable-512.png',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'maskable',
      },
    ],
  };
}
