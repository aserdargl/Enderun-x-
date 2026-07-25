import { formatCalculusValue } from "./CalculusValueFormatter";

const SCIENTIFIC_VALUE_PATTERN = /^(-?\d+(?:\.\d+)?)e([+-]?\d+)$/i;

/** Converts a generated Calculus solution into display-ready LaTeX. */
export function formatCalculusSolutionLatex(solution: string): string {
  const numericValue = Number(solution);
  if (!Number.isFinite(numericValue)) return solution;
  return formatScientificValue(formatCalculusValue(numericValue));
}

function formatScientificValue(value: string): string {
  const match = SCIENTIFIC_VALUE_PATTERN.exec(value);
  if (!match) return value;
  return `${Number(match[1])}\\times 10^{${Number(match[2])}}`;
}
