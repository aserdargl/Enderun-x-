export interface MatrixRoutePoint {
  readonly x: number;
  readonly y: number;
}

export interface MatrixCellRoute {
  readonly id: string;
  readonly points: readonly MatrixRoutePoint[];
  readonly sourceBounds: MatrixRouteRectangle;
}

export interface MatrixRouteRectangle {
  readonly left: number;
  readonly top: number;
  readonly right: number;
  readonly bottom: number;
}
