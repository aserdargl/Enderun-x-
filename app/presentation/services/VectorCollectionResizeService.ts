import type { VectorCountRange } from "../models/VectorCountRange";
import type { IVectorCollectionResizeService } from "./IVectorCollectionResizeService";

export class VectorCollectionResizeService implements IVectorCollectionResizeService {
  private readonly range: VectorCountRange;

  constructor(range: VectorCountRange) {
    this.range = range;
  }

  /** Constrains a requested vector count to the supported integer range. */
  public normalizeCount(requested: number): number {
    if (!Number.isFinite(requested)) return this.range.minimum;
    return Math.min(this.range.maximum, Math.max(this.range.minimum, Math.trunc(requested)));
  }

  /** Resizes a collection and creates only values that are currently missing. */
  public resize<T>(values: readonly T[], requested: number, create: (index: number) => T): readonly T[] {
    const count = this.normalizeCount(requested);
    return Array.from({ length: count }, (_, index) => values[index] ?? create(index));
  }

  /** Exposes the shared supported vector-count range. */
  public getRange(): VectorCountRange {
    return this.range;
  }
}
