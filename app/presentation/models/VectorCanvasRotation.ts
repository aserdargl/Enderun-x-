export interface VectorCanvasRotation {
  readonly yaw: number;
  readonly pitch: number;
}

export interface VectorCanvasDragOrigin {
  readonly x: number;
  readonly y: number;
  readonly rotation: VectorCanvasRotation;
}

