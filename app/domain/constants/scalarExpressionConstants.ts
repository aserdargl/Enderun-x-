export const SCALAR_EXPRESSION_ERRORS = {
  invalid: "invalid-scalar-expression",
} as const;

export const SCALAR_EXPRESSION_TOKEN_PATTERN = /\d*\.?\d+(?:e[+-]?\d+)?|t|[()+\-*/^]/gi;

