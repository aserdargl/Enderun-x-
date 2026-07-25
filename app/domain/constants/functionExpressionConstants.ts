export const FUNCTION_EXPRESSION_TOKEN_PATTERN = /\d*\.?\d+(?:e[+-]?\d+)?|[a-z]+|[(),+\-*/^]/gi;

export const FUNCTION_NAMES = {
  sin: "sin", cos: "cos", tan: "tan", asin: "asin", acos: "acos", atan: "atan",
  sqrt: "sqrt", abs: "abs", exp: "exp", ln: "ln", log: "log", floor: "floor", ceil: "ceil",
} as const;

export const FUNCTION_CONSTANTS: Readonly<Record<string, number>> = {
  pi: Math.PI,
  e: Math.E,
};

