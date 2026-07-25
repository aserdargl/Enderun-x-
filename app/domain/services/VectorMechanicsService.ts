import { VECTOR_MECHANICS_PHYSICS } from "../constants/vectorMechanicsConstants";
import type { Vector3 } from "../entities/Vector3";
import type { VectorMechanicsAnalysis } from "../entities/VectorMechanicsAnalysis";
import type { IVectorMechanicsService } from "./IVectorMechanicsService";

export class VectorMechanicsService implements IVectorMechanicsService {
  /** Resolves applied forces into their physical resultant. */
  public analyze(forces: readonly Vector3[]): VectorMechanicsAnalysis {
    const resultant = forces.reduce(addVectors, { x: 0, y: 0, z: 0 });
    const magnitude = Math.hypot(resultant.x, resultant.y, resultant.z);
    const azimuthDegrees = toDegrees(Math.atan2(resultant.y, resultant.x));
    const elevationDegrees = toDegrees(Math.atan2(resultant.z, Math.hypot(resultant.x, resultant.y)));
    return { resultant, magnitude, azimuthDegrees, elevationDegrees, isInEquilibrium: magnitude <= VECTOR_MECHANICS_PHYSICS.equilibriumTolerance };
  }
}

function addVectors(total: Vector3, force: Vector3): Vector3 {
  return { x: total.x + force.x, y: total.y + force.y, z: total.z + force.z };
}

function toDegrees(radians: number): number {
  return radians * VECTOR_MECHANICS_PHYSICS.degreesPerRadian;
}
