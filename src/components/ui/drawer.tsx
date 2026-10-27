'use client';

import { Overlay, type OverlayProps } from './overlay';

export function Drawer({ side = 'end', ...props }: OverlayProps & { side?: 'start' | 'end' }) {
  return <Overlay placement={side} {...props} />;
}
