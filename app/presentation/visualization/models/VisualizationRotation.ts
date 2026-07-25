export interface VisualizationRotation {
  readonly yaw: number;
  readonly pitch: number;
}

export interface VisualizationRotationOrigin {
  readonly x: number;
  readonly y: number;
  readonly rotation: VisualizationRotation;
}
