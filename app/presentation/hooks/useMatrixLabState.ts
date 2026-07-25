"use client";

import { useState } from "react";
import type { Matrix } from "../../domain/entities/Matrix";
import type { MatrixOperation } from "../../domain/entities/MatrixOperation";
import { DEFAULT_MATRIX_LAB_STATE, MATRIX_SIZE_RANGE } from "../constants/matrixLabConstants";

/** Owns the shared editable state of the matrix laboratory. */
export function useMatrixLabState() {
  const [state, setState] = useState(DEFAULT_MATRIX_LAB_STATE);
  const setOperation = (operation: MatrixOperation) => setState((current) => ({ ...current, operation, activeResultRow: 0, activeResultColumn: 0 }));
  const updateFirst = (matrix: Matrix) => setState((current) => ({ ...current, first: matrix }));
  const updateSecond = (matrix: Matrix) => setState((current) => ({ ...current, second: matrix }));
  const setScalar = (scalar: number) => setState((current) => ({ ...current, scalar }));
  const selectResultCell = (row: number, column: number) => setState((current) => ({ ...current, activeResultRow: row, activeResultColumn: column }));
  const reset = () => setState(DEFAULT_MATRIX_LAB_STATE);
  return { state, setOperation, updateFirst, updateSecond, setScalar, selectResultCell, reset };
}

/** Resizes a matrix while retaining entries that remain in bounds. */
export function resizeMatrix(matrix: Matrix, rows: number, columns: number): Matrix {
  const safeRows = clampSize(rows);
  const safeColumns = clampSize(columns);
  return Array.from({ length: safeRows }, (_, row) => Array.from({ length: safeColumns }, (_, column) => matrix[row]?.[column] ?? 0));
}

/** Replaces one matrix entry without mutating the source matrix. */
export function updateMatrixEntry(matrix: Matrix, row: number, column: number, value: number): Matrix {
  return matrix.map((values, rowIndex) => rowIndex === row ? values.map((entry, columnIndex) => columnIndex === column ? value : entry) : [...values]);
}

function clampSize(value: number): number {
  return Math.min(MATRIX_SIZE_RANGE.maximum, Math.max(MATRIX_SIZE_RANGE.minimum, value));
}

