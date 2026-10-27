/** Every admin query key starts with 'admin', so signing out clears them all at once. */
export const adminKeys = {
  all: ['admin'] as const,
  me: () => ['admin', 'me'] as const,
  dashboard: () => ['admin', 'dashboard'] as const,
  report: (name: string, params: Record<string, unknown>) =>
    ['admin', 'report', name, params] as const,
  list: (resource: string, params: Record<string, unknown> = {}) =>
    ['admin', resource, 'list', params] as const,
  resource: (resource: string) => ['admin', resource] as const,
  detail: (resource: string, id: string) => ['admin', resource, 'detail', id] as const,
};
