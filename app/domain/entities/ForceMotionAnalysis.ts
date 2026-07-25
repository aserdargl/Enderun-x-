import type { Vector2 } from "./Vector2";

export interface ForceMotionAnalysis {
  readonly acceleration: Vector2;
  readonly appliedResultant: Vector2;
  readonly friction: Vector2;
  readonly netForce: Vector2;
}
