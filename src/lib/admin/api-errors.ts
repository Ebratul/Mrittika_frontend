import { ApiError } from '@/lib/api/errors';

export interface FieldError {
  path: string;
  message: string;
}

/** The fields a VALIDATION_FAILED answer names (`details: [{ path, message }]`). */
export function fieldErrors(error: unknown): FieldError[] {
  if (!(error instanceof ApiError) || error.code !== 'VALIDATION_FAILED') return [];
  if (!Array.isArray(error.details)) return [];
  return error.details.flatMap((detail: unknown) => {
    if (typeof detail !== 'object' || detail === null) return [];
    const { path, message } = detail as Partial<FieldError>;
    return typeof path === 'string' && typeof message === 'string' ? [{ path, message }] : [];
  });
}

export type ErrorKind =
  | 'validation'
  | 'forbidden'
  | 'notFound'
  | 'conflict'
  | 'rateLimited'
  | 'unauthorized'
  | 'mustChangePassword'
  | 'tooLarge'
  | 'mediaUnavailable'
  | 'unexpected';

const KIND_BY_CODE: Record<string, ErrorKind> = {
  VALIDATION_FAILED: 'validation',
  FORBIDDEN: 'forbidden',
  CSRF_FAILED: 'forbidden',
  NOT_FOUND: 'notFound',
  CONFLICT: 'conflict',
  UNPROCESSABLE: 'conflict',
  BAD_REQUEST: 'conflict',
  PASSWORD_POLICY: 'conflict',
  LAST_SUPER_ADMIN: 'conflict',
  TOO_MANY_REQUESTS: 'rateLimited',
  TOO_MANY_ATTEMPTS: 'rateLimited',
  UNAUTHORIZED: 'unauthorized',
  TOKEN_INVALID: 'unauthorized',
  MUST_CHANGE_PASSWORD: 'mustChangePassword',
  PAYLOAD_TOO_LARGE: 'tooLarge',
  MEDIA_NOT_CONFIGURED: 'mediaUnavailable',
};

/** How the UI reacts to an error (docs/API_SPEC.md, "Error handling in the UI"). */
export function errorKind(error: unknown): ErrorKind {
  if (!(error instanceof ApiError)) return 'unexpected';
  return KIND_BY_CODE[error.code] ?? (error.status === 403 ? 'forbidden' : 'unexpected');
}

export function requestIdOf(error: unknown): string | null {
  return error instanceof ApiError ? error.requestId : null;
}
