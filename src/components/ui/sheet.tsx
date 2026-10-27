'use client';

import { Overlay, type OverlayProps } from './overlay';

/** Slides up from the bottom; on phones it keeps the thumb near the controls. */
export function Sheet(props: OverlayProps) {
  return <Overlay placement="bottom" {...props} />;
}
