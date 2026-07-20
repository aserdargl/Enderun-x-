export type Result<TValue> = Success<TValue> | Failure;

export interface Success<TValue> {
  readonly isSuccess: true;
  readonly value: TValue;
}

export interface Failure {
  readonly isSuccess: false;
  readonly error: string;
}

/** Creates a successful result. */
export function success<TValue>(value: TValue): Result<TValue> {
  return { isSuccess: true, value };
}

/** Creates a failed result. */
export function failure<TValue>(error: string): Result<TValue> {
  return { isSuccess: false, error };
}

