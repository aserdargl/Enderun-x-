import { MATRIX_OPERATIONS } from "../../domain/entities/MatrixOperation";
import type { MatrixLabState } from "../models/MatrixLabState";

export const MATRIX_SIZE_RANGE = { minimum: 1, maximum: 4, step: 1 } as const;
export const MATRIX_VALUE_RANGE = { minimum: -99, maximum: 99, step: 1 } as const;
export const MATRIX_SCALAR_RANGE = { minimum: -12, maximum: 12, step: 1 } as const;
export const MATRIX_DECIMAL_PLACES = 2;
export const MATRIX_ROUTE_MINIMUM_SIZE = 1;
export const MATRIX_ROUTE_SPLINE_LIFT = 24;
export const MATRIX_ROUTE_CLUSTER_PADDING = 7;
export const MATRIX_ROUTE_CORNER_RADIUS = 10;

export const DEFAULT_MATRIX_LAB_STATE: MatrixLabState = {
  first: [[1, 2, 0], [-1, 3, 1]],
  second: [[2, 1], [0, -1], [3, 2]],
  operation: MATRIX_OPERATIONS.multiply,
  scalar: 2,
  activeResultRow: 0,
  activeResultColumn: 0,
};
