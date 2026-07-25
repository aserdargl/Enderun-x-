import type { VectorCountRange } from "../models/VectorCountRange";

export interface IVectorCollectionResizeService {
  /** Constrains a requested vector count to the supported integer range. */
  normalizeCount(requested: number): number;
  /** Resizes a collection and creates only values that are currently missing. */
  resize<T>(values: readonly T[], requested: number, create: (index: number) => T): readonly T[];
  /** Exposes the shared supported vector-count range. */
  getRange(): VectorCountRange;
}

