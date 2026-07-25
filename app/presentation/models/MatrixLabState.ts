import type { Matrix } from "../../domain/entities/Matrix";
import type { MatrixOperation } from "../../domain/entities/MatrixOperation";

export interface MatrixLabState {
  readonly first: Matrix;
  readonly second: Matrix;
  readonly operation: MatrixOperation;
  readonly scalar: number;
  readonly activeResultRow: number;
  readonly activeResultColumn: number;
}

