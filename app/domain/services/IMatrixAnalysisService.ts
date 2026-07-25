export interface IMatrixAnalysisService {
  /** Returns the rank of a numeric matrix. */
  getRank(matrix: readonly (readonly number[])[]): number;
  /** Returns a square matrix determinant. */
  getDeterminant(matrix: readonly (readonly number[])[]): number;
  /** Solves a full-rank square linear system. */
  solve(matrix: readonly (readonly number[])[], target: readonly number[]): readonly number[];
}

