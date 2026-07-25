import { MATRIX_VALUE_EPSILON } from "../constants/matrixConstants";
import type { Matrix } from "../entities/Matrix";
import type { MatrixProperties } from "../entities/MatrixProperties";
import { failure, success, type Result } from "../../shared/Result";
import type { IMatrixAlgebraService } from "./IMatrixAlgebraService";
import type { IMatrixAnalysisService } from "./IMatrixAnalysisService";

/** Performs validated matrix-algebra operations. */
export class MatrixAlgebraService implements IMatrixAlgebraService {
  public constructor(private readonly analysis: IMatrixAnalysisService) {}

  /** Adds two matrices with equal dimensions. */
  public add(first: Matrix, second: Matrix): Result<Matrix> {
    return this.combine(first, second, (left, right) => left + right);
  }

  /** Subtracts two matrices with equal dimensions. */
  public subtract(first: Matrix, second: Matrix): Result<Matrix> {
    return this.combine(first, second, (left, right) => left - right);
  }

  /** Multiplies matrices whose inner dimensions agree. */
  public multiply(first: Matrix, second: Matrix): Result<Matrix> {
    if (!isRectangular(first) || !isRectangular(second)) return failure("matrix.invalid");
    if (getColumnCount(first) !== second.length) return failure("matrix.inner-dimensions");
    const result = first.map((row) => second[0].map((_, column) => dot(row, getColumn(second, column))));
    return success(result);
  }

  /** Multiplies every matrix entry by a scalar. */
  public scalarMultiply(matrix: Matrix, scalar: number): Result<Matrix> {
    if (!isRectangular(matrix) || !Number.isFinite(scalar)) return failure("matrix.invalid");
    return success(matrix.map((row) => row.map((value) => value * scalar)));
  }

  /** Returns the transpose of a matrix. */
  public transpose(matrix: Matrix): Result<Matrix> {
    if (!isRectangular(matrix)) return failure("matrix.invalid");
    return success(matrix[0].map((_, column) => getColumn(matrix, column)));
  }

  /** Describes structural properties of a matrix. */
  public inspect(matrix: Matrix): MatrixProperties {
    const rows = matrix.length;
    const columns = getColumnCount(matrix);
    const isSquare = rows === columns;
    return { rows, columns, isSquare, isZero: matrix.every((row) => row.every(isZero)), isIdentity: isSquare && isIdentity(matrix), isDiagonal: isSquare && isDiagonal(matrix), isSymmetric: isSquare && isSymmetric(matrix), trace: isSquare ? getTrace(matrix) : null, rank: this.analysis.getRank(matrix) };
  }

  private combine(first: Matrix, second: Matrix, operation: (left: number, right: number) => number): Result<Matrix> {
    if (!haveSameDimensions(first, second)) return failure("matrix.equal-dimensions");
    return success(first.map((row, rowIndex) => row.map((value, column) => operation(value, second[rowIndex][column]))));
  }
}

function isRectangular(matrix: Matrix): boolean {
  const columns = getColumnCount(matrix);
  return matrix.length > 0 && columns > 0 && matrix.every((row) => row.length === columns && row.every(Number.isFinite));
}

function haveSameDimensions(first: Matrix, second: Matrix): boolean {
  return isRectangular(first) && isRectangular(second) && first.length === second.length && getColumnCount(first) === getColumnCount(second);
}

function getColumnCount(matrix: Matrix): number {
  return matrix[0]?.length ?? 0;
}

function getColumn(matrix: Matrix, column: number): number[] {
  return matrix.map((row) => row[column]);
}

function dot(first: readonly number[], second: readonly number[]): number {
  return first.reduce((sum, value, index) => sum + value * second[index], 0);
}

function isZero(value: number): boolean {
  return Math.abs(value) <= MATRIX_VALUE_EPSILON;
}

function isIdentity(matrix: Matrix): boolean {
  return matrix.every((row, rowIndex) => row.every((value, column) => isZero(value - Number(rowIndex === column))));
}

function isDiagonal(matrix: Matrix): boolean {
  return matrix.every((row, rowIndex) => row.every((value, column) => rowIndex === column || isZero(value)));
}

function isSymmetric(matrix: Matrix): boolean {
  return matrix.every((row, rowIndex) => row.every((value, column) => isZero(value - matrix[column][rowIndex])));
}

function getTrace(matrix: Matrix): number {
  return matrix.reduce((sum, row, index) => sum + row[index], 0);
}
