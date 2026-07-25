import {
  INITIAL_POSITION_MAX_M,
  INITIAL_VELOCITY_MAX_M_PER_S,
  MASS_DRAG_IDLE_THRESHOLD_MS,
} from "../../domain/constants/simulationConstants";
import type { SystemOrientation } from "../../domain/entities/SystemOrientation";
import type { MassAxisGeometryService } from "./MassAxisGeometryService";
import type { DragPoint, IMassDragService } from "./IMassDragService";

export class MassDragService implements IMassDragService {
  public constructor(private readonly geometryService: MassAxisGeometryService) {}

  /** Converts a pointer coordinate to an unconstrained scene-axis position. */
  public getAxisPosition(clientCoordinate: number, sceneStart: number, pointerOffset: number, sceneScale: number): number {
    return (clientCoordinate - sceneStart) / sceneScale - pointerOffset;
  }

  /** Converts the rendered scene-axis position to physical displacement. */
  public getPositionM(axisPosition: number, orientation: SystemOrientation, equilibriumOffsetM = 0): number {
    return this.geometryService.getPositionM(axisPosition, orientation, equilibriumOffsetM);
  }

  /** Estimates release velocity from movement along the active scene axis. */
  public getVelocityMPerS(previous: DragPoint, latest: DragPoint, releaseTimeMs: number, sceneScale: number, orientation: SystemOrientation): number {
    if (releaseTimeMs - latest.timeMs > MASS_DRAG_IDLE_THRESHOLD_MS) return 0;
    const elapsedSeconds = (latest.timeMs - previous.timeMs) / 1000;
    if (elapsedSeconds <= 0) return 0;
    const distance = (latest.clientCoordinate - previous.clientCoordinate) / sceneScale;
    const travel = this.geometryService.getTravel(orientation, distance);
    const velocity = distance / travel * INITIAL_POSITION_MAX_M / elapsedSeconds;
    return this.clamp(velocity, -INITIAL_VELOCITY_MAX_M_PER_S, INITIAL_VELOCITY_MAX_M_PER_S);
  }

  private clamp(value: number, minimum: number, maximum: number): number {
    return Math.min(Math.max(value, minimum), maximum);
  }
}
