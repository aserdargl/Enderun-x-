const BOUNDARY_SOURCE = "-?(?:\\d+(?:\\.\\d+)?|\\.\\d+|pi|e)";

export const CALCULUS_NOTATION_PATTERNS = {
  derivative: /^\(d\)\/\(d([a-z])\)(.+)$/,
  secondDerivative: /^\(d\^2\)\/\(d([a-z])\^2\)(.+)$/,
  integral: new RegExp(`^int_\\(?(${BOUNDARY_SOURCE})\\)?\\^\\(?(${BOUNDARY_SOURCE})\\)?(.+)d([a-z])$`),
  indefiniteIntegral: /^int(.+)d([a-z])$/,
  summation: new RegExp(`^sum_\\(([a-z])=(${BOUNDARY_SOURCE})\\)\\^\\(?(${BOUNDARY_SOURCE})\\)?(.+)$`),
  limit: new RegExp(`^lim_\\(([a-z])->(${BOUNDARY_SOURCE})\\)(.+)$`),
  difference: new RegExp(`^delta_\\(?(${BOUNDARY_SOURCE})\\)?(.+)$`),
} as const;

export const CALCULUS_BOUNDARY_VALUES: Readonly<Record<string, number>> = {
  pi: Math.PI,
  "-pi": -Math.PI,
  e: Math.E,
  "-e": -Math.E,
};
