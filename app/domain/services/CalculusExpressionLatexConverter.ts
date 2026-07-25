import { FUNCTION_NAMES } from "../constants/functionExpressionConstants";

const FUNCTION_PATTERN = new RegExp(`\\b(${Object.keys(FUNCTION_NAMES).join("|")})\\b`, "g");

/** Converts the supported expression language into display-ready LaTeX. */
export function convertExpressionToLatex(expression: string): string {
  return expression.replace(FUNCTION_PATTERN, "\\$1").replaceAll("*", "\\cdot ");
}

