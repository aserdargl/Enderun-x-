import {
  INITIAL_POSITION_MAX_M,
  MASS_BLOCK_WIDTH_PX,
} from "../../domain/constants/simulationConstants";
import { SYSTEM_ORIENTATIONS, type SystemOrientation } from "../../domain/entities/SystemOrientation";
import {
  MASS_AXIS_CENTER_DIVISOR,
  MASS_AXIS_MINIMUM_PX,
  MOTION_SCENE_HEIGHT_PX,
  MOTION_SCENE_WIDTH_PX,
} from "../constants/motionSceneConstants";

export interface MassAxisBounds {
  readonly minimum: number;
  readonly equilibrium: number;
  readonly maximum: number;
}

export class MassAxisGeometryService {
  /** Returns the complete on-screen travel bounds for the mass. */
  public getBounds(orientation: SystemOrientation): MassAxisBounds {
    const isHorizontal = orientation === SYSTEM_ORIENTATIONS.horizontal;
    const sceneSize = isHorizontal ? MOTION_SCENE_WIDTH_PX : MOTION_SCENE_HEIGHT_PX;
    const maximum = sceneSize - MASS_BLOCK_WIDTH_PX;
    const equilibrium = (MASS_AXIS_MINIMUM_PX + maximum) / MASS_AXIS_CENTER_DIVISOR;
    return { minimum: MASS_AXIS_MINIMUM_PX, equilibrium, maximum };
  }

  /** Maps any finite physical displacement to its scene-axis position. */
  public getAxisPosition(positionM: number, orientation: SystemOrientation, equilibriumOffsetM = 0): number {
    const ratio = (positionM + equilibriumOffsetM) / INITIAL_POSITION_MAX_M;
    const bounds = this.getBounds(orientation);
    return bounds.equilibrium + ratio * this.getDirectionalTravel(bounds, ratio);
  }

  /** Maps an unconstrained scene-axis position back to physical displacement. */
  public getPositionM(axisPosition: number, orientation: SystemOrientation, equilibriumOffsetM = 0): number {
    const bounds = this.getBounds(orientation);
    const offset = axisPosition - bounds.equilibrium;
    const ratio = offset / this.getDirectionalTravel(bounds, offset);
    return ratio * INITIAL_POSITION_MAX_M - equilibriumOffsetM;
  }

  /** Returns available travel in the requested axis direction. */
  public getTravel(orientation: SystemOrientation, direction: number): number {
    return this.getDirectionalTravel(this.getBounds(orientation), direction);
  }

  private getDirectionalTravel(bounds: MassAxisBounds, direction: number): number {
    return direction < MASS_AXIS_MINIMUM_PX ? bounds.equilibrium - bounds.minimum : bounds.maximum - bounds.equilibrium;
  }
}
