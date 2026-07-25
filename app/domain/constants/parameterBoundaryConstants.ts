export const PARAMETER_BOUNDARIES = {
  minimum: "min",
  maximum: "max",
} as const;

export type ParameterBoundary = typeof PARAMETER_BOUNDARIES[keyof typeof PARAMETER_BOUNDARIES];

