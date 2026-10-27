import { ImageResponse } from 'next/og';

export const OG_SIZE = { width: 1200, height: 630 } as const;

/** Satori cannot read CSS variables; these mirror tokens.css (rice-50, earth-900, clay-600, turmeric-500). */
const PALETTE = { page: '#fbf7f0', ink: '#2e211a', primary: '#a9502a', accent: '#d99a2b' } as const;

const DISPLAY_FONT = { family: 'Fraunces', query: 'Fraunces:wght@600' } as const;

/**
 * The brand display font, cut down to the characters on the image. Google serves TrueType to a client that does
 * not ask for WOFF2, which is what Satori reads. Without the network the image still renders in the default font.
 */
async function loadDisplayFont(text: string): Promise<ArrayBuffer | null> {
  try {
    const { query } = DISPLAY_FONT;
    const css = await (
      await fetch(
        `https://fonts.googleapis.com/css2?family=${query}&text=${encodeURIComponent(text)}`,
      )
    ).text();
    const url = /src: url\((.+?)\) format\('(?:truetype|opentype)'\)/.exec(css)?.[1];
    if (!url) return null;
    const font = await fetch(url);
    return font.ok ? await font.arrayBuffer() : null;
  } catch {
    return null;
  }
}

/**
 * The share image is in English for both languages: Satori draws glyphs without complex-script shaping, so
 * Bangla conjuncts and vowel signs come out broken. The page title and description shared alongside stay Bangla.
 */
export async function renderOgImage({ title, tagline }: { title: string; tagline: string }) {
  const font = await loadDisplayFont(`${title}${tagline}`);
  const { family } = DISPLAY_FONT;
  return new ImageResponse(
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        background: PALETTE.page,
        fontFamily: font ? family : undefined,
      }}
    >
      <div style={{ width: 36, height: '100%', background: PALETTE.primary, display: 'flex' }} />
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          padding: '0 96px',
          gap: 28,
          flex: 1,
        }}
      >
        <div style={{ width: 120, height: 8, background: PALETTE.accent, display: 'flex' }} />
        <div style={{ fontSize: 76, lineHeight: 1.3, color: PALETTE.ink, display: 'flex' }}>
          {title}
        </div>
        <div style={{ fontSize: 36, lineHeight: 1.5, color: PALETTE.primary, display: 'flex' }}>
          {tagline}
        </div>
      </div>
    </div>,
    {
      ...OG_SIZE,
      fonts: font ? [{ name: family, data: font, style: 'normal', weight: 600 }] : [],
    },
  );
}
