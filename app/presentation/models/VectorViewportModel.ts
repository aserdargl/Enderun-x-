export interface VectorViewportModel {
  readonly scale: number;
  readonly gridStep: number;
  readonly extent: number;
  readonly gridValues: readonly number[];
  readonly xGridValues: readonly number[];
  readonly yGridValues: readonly number[];
  readonly originX: number;
  readonly originY: number;
}
