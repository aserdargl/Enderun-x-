import type { VectorDimension } from "../entities/VectorDimension";
import type { Vector3 } from "../entities/Vector3";
import type { VectorSpaceAnalysis } from "../entities/VectorSpaceAnalysis";
import type { IMatrixAnalysisService } from "./IMatrixAnalysisService";

/** Analyzes rank, independence, span membership, and target coordinates. */
export class VectorSpaceAnalysisService {
  public constructor(private readonly matrices: IMatrixAnalysisService) {}

  /** Calculates the algebraic relationship between vector candidates and a target. */
  public analyze(vectors: readonly Vector3[], target: Vector3, dimension: VectorDimension): VectorSpaceAnalysis {
    const matrix = createColumnMatrix(vectors, dimension);
    const rank = this.matrices.getRank(matrix);
    const targetValues = getComponents(target, dimension);
    const augmentedRank = this.matrices.getRank(appendColumn(matrix, targetValues));
    const isIndependent = vectors.length <= dimension && rank === vectors.length;
    const determinant = getDeterminant(this.matrices, matrix, vectors.length, dimension);
    const coordinates = getCoordinates(this.matrices, matrix, targetValues, vectors.length, dimension, rank);
    return { basisMatrix: matrix, determinant, isIndependent, rank, coordinates, isTargetInSpan: rank === augmentedRank };
  }
}

function createColumnMatrix(vectors: readonly Vector3[], dimension: VectorDimension): number[][] {
  return Array.from({ length: dimension }, (_, row) => vectors.map((vector) => getComponents(vector, dimension)[row]));
}

function appendColumn(matrix: readonly (readonly number[])[], target: readonly number[]): number[][] {
  return matrix.map((row, index) => [...row, target[index]]);
}

function getCoordinates(service: IMatrixAnalysisService, matrix: number[][], target: readonly number[], count: number, dimension: VectorDimension, rank: number): readonly number[] | null {
  if (count !== dimension || rank !== dimension) return null;
  return service.solve(matrix, target);
}

function getDeterminant(service: IMatrixAnalysisService, matrix: number[][], count: number, dimension: VectorDimension): number | null {
  return count === dimension ? service.getDeterminant(matrix) : null;
}

function getComponents(vector: Vector3, dimension: VectorDimension): readonly number[] {
  return dimension === 3 ? [vector.x, vector.y, vector.z] : [vector.x, vector.y];
}
