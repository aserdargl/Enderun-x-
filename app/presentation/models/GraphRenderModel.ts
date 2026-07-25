export interface GraphRenderModel {
  readonly minimumX: number;
  readonly maximumX: number;
  readonly minimumY: number;
  readonly maximumY: number;
  readonly pastPath: string;
  readonly futurePath: string;
  readonly fullPath: string;
  readonly currentPoint: GraphPoint;
}

export interface GraphPoint {
  readonly x: number;
  readonly y: number;
}

export interface GraphValueRange {
  readonly minimum: number;
  readonly maximum: number;
}
