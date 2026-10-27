/** The API's error body (backend docs/API_SPEC.md "Errors"). */
export interface ApiErrorBody {
  statusCode: number;
  code: string;
  message: string;
  details: unknown;
  requestId?: string;
}

export class ApiError extends Error {
  readonly status: number;
  readonly code: string;
  readonly details: unknown;
  readonly requestId: string | null;

  constructor(body: ApiErrorBody) {
    super(body.message);
    this.name = 'ApiError';
    this.status = body.statusCode;
    this.code = body.code;
    this.details = body.details;
    this.requestId = body.requestId ?? null;
  }
}

export function isApiErrorBody(value: unknown): value is ApiErrorBody {
  return (
    typeof value === 'object' &&
    value !== null &&
    typeof (value as Partial<ApiErrorBody>).code === 'string' &&
    typeof (value as Partial<ApiErrorBody>).statusCode === 'number'
  );
}

/** openapi-fetch returns `{ data, error }`; pages want a value or a thrown, typed error. */
export function unwrap<T>(result: { data?: T; error?: unknown; response: Response }): T {
  if (result.data !== undefined) return result.data;
  const error = isApiErrorBody(result.error)
    ? new ApiError(result.error)
    : unknownFailure(result.response);
  // In production Next hides server errors behind a digest; logging the API's request id links the two.
  if (typeof window === 'undefined')
    console.error(
      `api ${error.code} ${String(error.status)} requestId=${error.requestId ?? '-'} ${result.response.url}`,
    );
  throw error;
}

function unknownFailure(response: Response): ApiError {
  return new ApiError({
    statusCode: response.status,
    code: 'INTERNAL_ERROR',
    message: `Request failed with status ${String(response.status)}`,
    details: null,
    requestId: response.headers.get('x-request-id') ?? undefined,
  });
}
