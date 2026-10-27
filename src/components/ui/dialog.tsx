'use client';

import { Overlay, type OverlayProps } from './overlay';

export function Dialog(props: OverlayProps) {
  return <Overlay placement="center" {...props} />;
}
