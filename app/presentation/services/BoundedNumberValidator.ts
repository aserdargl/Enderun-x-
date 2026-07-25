import { failure, success, type Result } from "../../shared/Result";

export interface BoundedNumberErrors {
  readonly invalid: string;
  readonly outOfRange: string;
}

/** Validates that a numeric value is finite and inside its configured range. */
export function validateBoundedNumber(value: number, min: number, max: number, errors: BoundedNumberErrors): Result<void> {
  if (!Number.isFinite(value)) return failure(errors.invalid);
  if (value < min || value > max) return failure(errors.outOfRange);
  return success(undefined);
}

