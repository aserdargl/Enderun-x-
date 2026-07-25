/** Formats a Calculus result consistently across presentation surfaces. */
export function formatCalculusValue(value: number): string {
  if (Math.abs(value) >= 100000 || Math.abs(value) < 0.0001 && value !== 0) return value.toExponential(6);
  return Number(value.toPrecision(9)).toString();
}

