import { HttpErrorResponse } from '@angular/common/http';

/** Error body returned by both PMS and fx-service. */
export interface ApiErrorResponse {
  readonly timestamp: string;
  readonly status: number;
  readonly error: string;
  readonly message: string;
  readonly path: string;
  readonly fieldErrors: readonly { readonly field: string; readonly message: string }[];
}

function isApiErrorResponse(body: unknown): body is ApiErrorResponse {
  return typeof body === 'object' && body !== null && 'message' in body && 'status' in body;
}

/** Turn any HTTP failure into one line a user can read. */
export function toErrorMessage(error: unknown): string {
  if (!(error instanceof HttpErrorResponse)) {
    return 'Unexpected error';
  }
  if (error.status === 0) {
    return 'Cannot reach the server';
  }
  if (isApiErrorResponse(error.error)) {
    const details = error.error.fieldErrors.map((f) => `${f.field}: ${f.message}`).join('; ');
    return details ? `${error.error.message} (${details})` : error.error.message;
  }
  return `Request failed (${error.status})`;
}
