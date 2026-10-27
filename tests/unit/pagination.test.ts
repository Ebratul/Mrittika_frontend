import { describe, expect, it } from 'vitest';

import { pageWindow } from '@/components/ui/pagination';

describe('pageWindow', () => {
  it('keeps the ends and the neighbours of the current page', () => {
    expect(pageWindow(4, 9)).toEqual([1, 'gap', 3, 4, 5, 'gap', 9]);
  });

  it('has no gaps when the pages touch', () => {
    expect(pageWindow(1, 3)).toEqual([1, 2, 3]);
    expect(pageWindow(2, 4)).toEqual([1, 2, 3, 4]);
  });

  it('shows a single page as one entry', () => {
    expect(pageWindow(1, 1)).toEqual([1]);
  });
});
