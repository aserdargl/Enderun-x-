export interface MatrixProperties {
  readonly rows: number;
  readonly columns: number;
  readonly isSquare: boolean;
  readonly isZero: boolean;
  readonly isIdentity: boolean;
  readonly isDiagonal: boolean;
  readonly isSymmetric: boolean;
  readonly trace: number | null;
  readonly rank: number;
}

