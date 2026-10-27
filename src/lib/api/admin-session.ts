/**
 * The staff access token lives only in memory, apart from the customer's (docs/SECURITY.md); the refresh token is
 * the httpOnly mcs_rt cookie, which the browser sends to /auth/refresh by itself.
 */
let staffToken: string | null = null;
const expiredListeners = new Set<() => void>();

export function getStaffToken(): string | null {
  return staffToken;
}

export function setStaffToken(token: string | null): void {
  staffToken = token;
}

/** Called when a request fails with 401 and the refresh cookie cannot renew the session. */
export function onStaffSessionExpired(listener: () => void): () => void {
  expiredListeners.add(listener);
  return () => {
    expiredListeners.delete(listener);
  };
}

export function notifyStaffSessionExpired(): void {
  for (const listener of expiredListeners) listener();
}
