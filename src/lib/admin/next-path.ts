const ADMIN_PATH = /^\/admin(?:[/?#]|$)/;
const LOGIN_PATH = /^\/admin\/login(?:[/?#]|$)/;

/** The admin home, without the locale; the i18n router adds it. */
export const ADMIN_HOME = '/admin';
export const ADMIN_LOGIN = '/admin/login';
export const ADMIN_CHANGE_PASSWORD = '/admin/change-password';

/**
 * Where to go after sign-in. Only an internal /admin path is accepted, so a crafted link cannot send a fresh session
 * to another site (`//evil`, `/\evil`, `https://…`) or back to the login page.
 */
export function safeAdminNext(value: string | null | undefined): string {
  if (!value || !ADMIN_PATH.test(value) || LOGIN_PATH.test(value)) return ADMIN_HOME;
  return value.includes('\\') || value.includes('//') ? ADMIN_HOME : value;
}
