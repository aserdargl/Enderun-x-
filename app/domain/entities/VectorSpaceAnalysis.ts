export interface VectorSpaceAnalysis {
  readonly basisMatrix: readonly (readonly number[])[];
  readonly determinant: number | null;
  readonly isIndependent: boolean;
  readonly rank: number;
  readonly coordinates: readonly number[] | null;
  readonly isTargetInSpan: boolean;
}
