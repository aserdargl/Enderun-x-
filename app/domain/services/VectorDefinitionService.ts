import { VECTOR_MECHANICS_PHYSICS } from "../constants/vectorMechanicsConstants";
import type { Vector3 } from "../entities/Vector3";

export class VectorDefinitionService {
  /** Creates a vector from magnitude, azimuth, and elevation angles. */
  public fromMagnitudeDirection(magnitude: number, azimuthDegrees: number, elevationDegrees: number): Vector3 {
    const azimuth = toRadians(azimuthDegrees);
    const elevation = toRadians(elevationDegrees);
    const planarMagnitude = magnitude * Math.cos(elevation);
    return { x: planarMagnitude * Math.cos(azimuth), y: planarMagnitude * Math.sin(azimuth), z: magnitude * Math.sin(elevation) };
  }
}

function toRadians(degrees: number): number {
  return degrees / VECTOR_MECHANICS_PHYSICS.degreesPerRadian;
}

