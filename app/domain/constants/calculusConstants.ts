export const CALCULUS_OPERATION_IDS = {
  value: "value",
  derivative: "derivative",
  secondDerivative: "second-derivative",
  integral: "integral",
  indefiniteIntegral: "indefinite-integral",
  summation: "summation",
  difference: "difference",
  limit: "limit",
} as const;

export const CALCULUS_NUMERICS = {
  derivativeStep: 0.0001,
  limitStep: 0.00001,
  integralSlices: 240,
  plotSamples: 321,
  maximumSumTerms: 10000,
  minimumRange: 0.01,
} as const;

export const CALCULUS_ERRORS = {
  invalidExpression: "invalid-calculus-expression",
  invalidRange: "invalid-calculus-range",
  tooManyTerms: "calculus-sum-too-large",
  undefinedResult: "undefined-calculus-result",
  symbolicUnavailable: "symbolic-calculus-solution-unavailable",
} as const;

export type CalculusOperationId = typeof CALCULUS_OPERATION_IDS[keyof typeof CALCULUS_OPERATION_IDS];
