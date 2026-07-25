import type { Matrix } from "../entities/Matrix";
import type { MatrixProperties } from "../entities/MatrixProperties";
import type { Result } from "../../shared/Result";

export interface IMatrixAlgebraService {
  /** Adds two matrices with equal dimensions. */
  add(first: Matrix, second: Matrix): Result<Matrix>;
  /** Subtracts two matrices with equal dimensions. */
  subtract(first: Matrix, second: Matrix): Result<Matrix>;
  /** Multiplies matrices whose inner dimensions agree. */
  multiply(first: Matrix, second: Matrix): Result<Matrix>;
  /** Multiplies every matrix entry by a scalar. */
  scalarMultiply(matrix: Matrix, scalar: number): Result<Matrix>;
  /** Returns the transpose of a matrix. */
  transpose(matrix: Matrix): Result<Matrix>;
  /** Describes structural properties of a matrix. */
  inspect(matrix: Matrix): MatrixProperties;
}

