import { VECTOR_DECIMAL_PLACES } from "./vectorExplorerConstants";

/** Formats a vector-space value consistently across summary and calculation views. */
export function formatVectorSpaceNumber(value: number): string {
  return value.toFixed(VECTOR_DECIMAL_PLACES);
}

