import { VECTOR_INDEPENDENCE_EPSILON } from "../constants/vectorSpaceConstants";
import type { IMatrixAnalysisService } from "./IMatrixAnalysisService";

/** Performs dimension-agnostic matrix elimination for vector-space analysis. */
export class MatrixAnalysisService implements IMatrixAnalysisService {
  /** Returns the rank of a numeric matrix. */
  public getRank(matrix: readonly (readonly number[])[]): number {
    const reduced = clone(matrix);
    return reduceToEchelon(reduced);
  }

  /** Returns a square matrix determinant. */
  public getDeterminant(matrix: readonly (readonly number[])[]): number {
    const reduced = clone(matrix);
    const result = triangularize(reduced);
    return result.sign * diagonalProduct(reduced);
  }

  /** Solves a full-rank square linear system. */
  public solve(matrix: readonly (readonly number[])[], target: readonly number[]): readonly number[] {
    const augmented = matrix.map((row, index) => [...row, target[index]]);
    reduceToReducedEchelon(augmented);
    return augmented.map((row) => row[row.length - 1]);
  }
}

function reduceToEchelon(matrix: number[][]): number {
  let row = 0;
  for (let column = 0; column < getColumnCount(matrix) && row < matrix.length; column += 1) {
    const pivot = findPivot(matrix, row, column);
    if (pivot < 0) continue;
    swapRows(matrix, row, pivot);
    eliminateBelow(matrix, row, column);
    row += 1;
  }
  return row;
}

function triangularize(matrix: number[][]): { readonly sign: number } {
  let sign = 1;
  for (let index = 0; index < matrix.length; index += 1) {
    const pivot = findPivot(matrix, index, index);
    if (pivot < 0) return { sign: 0 };
    if (pivot !== index) sign *= -1;
    swapRows(matrix, index, pivot);
    eliminateBelow(matrix, index, index);
  }
  return { sign };
}

function reduceToReducedEchelon(matrix: number[][]): void {
  for (let column = 0; column < matrix.length; column += 1) {
    const pivot = findPivot(matrix, column, column);
    swapRows(matrix, column, pivot);
    normalizeRow(matrix[column], column);
    eliminateOtherRows(matrix, column);
  }
}

function eliminateBelow(matrix: number[][], pivotRow: number, column: number): void {
  const pivot = matrix[pivotRow][column];
  for (let row = pivotRow + 1; row < matrix.length; row += 1) {
    const factor = matrix[row][column] / pivot;
    subtractRow(matrix[row], matrix[pivotRow], factor, column);
  }
}

function eliminateOtherRows(matrix: number[][], pivotRow: number): void {
  for (let row = 0; row < matrix.length; row += 1) {
    if (row === pivotRow) continue;
    const factor = matrix[row][pivotRow];
    subtractRow(matrix[row], matrix[pivotRow], factor, pivotRow);
  }
}

function findPivot(matrix: number[][], startRow: number, column: number): number {
  let pivot = -1;
  for (let row = startRow; row < matrix.length; row += 1) {
    if (Math.abs(matrix[row][column]) <= VECTOR_INDEPENDENCE_EPSILON) continue;
    if (pivot < 0 || Math.abs(matrix[row][column]) > Math.abs(matrix[pivot][column])) pivot = row;
  }
  return pivot;
}

function subtractRow(target: number[], pivot: number[], factor: number, start: number): void {
  for (let column = start; column < target.length; column += 1) {
    target[column] -= factor * pivot[column];
  }
}

function normalizeRow(row: number[], pivot: number): void {
  const divisor = row[pivot];
  for (let column = pivot; column < row.length; column += 1) row[column] /= divisor;
}

function swapRows(matrix: number[][], first: number, second: number): void {
  [matrix[first], matrix[second]] = [matrix[second], matrix[first]];
}

function diagonalProduct(matrix: number[][]): number {
  return matrix.reduce((product, row, index) => product * row[index], 1);
}

function getColumnCount(matrix: number[][]): number {
  return matrix[0]?.length ?? 0;
}

function clone(matrix: readonly (readonly number[])[]): number[][] {
  return matrix.map((row) => [...row]);
}

