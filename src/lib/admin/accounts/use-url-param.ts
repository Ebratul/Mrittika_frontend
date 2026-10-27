'use client';

import { useCallback, useState } from 'react';

/**
 * A page filter kept in the address (`?date=2026-10-27`), so a reload or a shared link opens the same sheet. The
 * history entry is replaced, not pushed: stepping through days should not fill the back button.
 */
export function useUrlParam(name: string, initial: string) {
  const [value, setValue] = useState(initial);
  const update = useCallback(
    (next: string) => {
      setValue(next);
      const url = new URL(window.location.href);
      url.searchParams.set(name, next);
      window.history.replaceState(window.history.state, '', url);
    },
    [name],
  );
  return [value, update] as const;
}
