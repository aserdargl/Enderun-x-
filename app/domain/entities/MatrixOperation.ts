export const MATRIX_OPERATIONS = {
  add: "add",
  subtract: "subtract",
  multiply: "multiply",
  scalarMultiply: "scalar-multiply",
  transpose: "transpose",
} as const;

export type MatrixOperation = (typeof MATRIX_OPERATIONS)[keyof typeof MATRIX_OPERATIONS];

