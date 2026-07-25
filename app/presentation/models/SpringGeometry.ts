export interface SpringSegment {
  readonly id: number;
  readonly path: string;
  readonly isFront: boolean;
}

export interface SpringGeometry {
  readonly fullPath: string;
  readonly segments: readonly SpringSegment[];
}

