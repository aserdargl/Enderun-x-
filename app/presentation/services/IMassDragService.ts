import type { SystemOrientation } from "../../domain/entities/SystemOrientation";

export interface DragPoint {
  readonly clientCoordinate: number;
  readonly timeMs: number;
}

export interface IMassDragService {
  getAxisPosition(clientCoordinate: number, sceneStart: number, pointerOffset: number, sceneScale: number): number;
  getPositionM(axisPosition: number, orientation: SystemOrientation, equilibriumOffsetM?: number): number;
  getVelocityMPerS(previous: DragPoint, latest: DragPoint, releaseTimeMs: number, sceneScale: number, orientation: SystemOrientation): number;
}

