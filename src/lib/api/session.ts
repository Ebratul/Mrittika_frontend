/**
 * The customer's access token lives only in memory (docs/SECURITY.md); the refresh token is the httpOnly
 * mcs_crt cookie, which the browser sends to /auth/refresh by itself.
 */
let accessToken: string | null = null;

export function getAccessToken(): string | null {
  return accessToken;
}

export function setAccessToken(token: string | null): void {
  accessToken = token;
}
