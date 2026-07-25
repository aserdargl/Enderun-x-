import { FORCE_MOTION_ERRORS, FORCE_MOTION_PHYSICS } from "../constants/forceMotionConstants";
import type { AppliedForce } from "../entities/AppliedForce";
import type { ForceMotionAnalysis } from "../entities/ForceMotionAnalysis";
import type { ForceMotionBody } from "../entities/ForceMotionBody";
import type { ForceMotionConfiguration } from "../entities/ForceMotionConfiguration";
import type { Vector2 } from "../entities/Vector2";
import { failure, success, type Result } from "../../shared/Result";
import type { IForceMotionService } from "./IForceMotionService";

export class ForceMotionService implements IForceMotionService {
  /** Resolves applied, friction, net-force, and acceleration vectors. */
  public analyze(body: ForceMotionBody, forces: readonly AppliedForce[], configuration: ForceMotionConfiguration): Result<ForceMotionAnalysis> {
    if (!isConfigurationValid(configuration)) return failure(FORCE_MOTION_ERRORS.invalidConfiguration);
    const appliedResultant = forces.reduce(addAppliedForce, zeroVector());
    const friction = resolveFriction(body.velocity, appliedResultant, configuration);
    const netForce = add(appliedResultant, friction);
    const acceleration = scale(netForce, 1 / configuration.mass);
    return success({ acceleration, appliedResultant, friction, netForce });
  }

  /** Advances the body by one semi-implicit Euler time step. */
  public advance(body: ForceMotionBody, forces: readonly AppliedForce[], configuration: ForceMotionConfiguration, deltaTime: number): Result<ForceMotionBody> {
    if (!Number.isFinite(deltaTime) || deltaTime <= 0) return failure(FORCE_MOTION_ERRORS.invalidDeltaTime);
    const analysis = this.analyze(body, forces, configuration);
    if (!analysis.isSuccess) return analysis;
    const velocity = settleVelocity(body.velocity, add(body.velocity, scale(analysis.value.acceleration, deltaTime)), analysis.value);
    const position = add(body.position, scale(velocity, deltaTime));
    return success({ position, velocity });
  }
}

function resolveFriction(velocity: Vector2, applied: Vector2, configuration: ForceMotionConfiguration): Vector2 {
  if (!configuration.isFrictionEnabled) return zeroVector();
  const limit = configuration.frictionCoefficient * configuration.mass * FORCE_MOTION_PHYSICS.gravity;
  if (magnitude(velocity) > FORCE_MOTION_PHYSICS.restingSpeed) return scale(normalize(velocity), -limit);
  const appliedMagnitude = magnitude(applied);
  if (appliedMagnitude <= limit) return scale(applied, -1);
  return scale(normalize(applied), -limit);
}

function settleVelocity(previous: Vector2, next: Vector2, analysis: ForceMotionAnalysis): Vector2 {
  const reversed = dot(previous, next) <= 0;
  const frictionDominates = magnitude(analysis.appliedResultant) <= magnitude(analysis.friction);
  return reversed && frictionDominates ? zeroVector() : next;
}

function isConfigurationValid(configuration: ForceMotionConfiguration): boolean {
  return Number.isFinite(configuration.mass) && configuration.mass >= FORCE_MOTION_PHYSICS.minimumMass
    && Number.isFinite(configuration.frictionCoefficient) && configuration.frictionCoefficient >= 0;
}

function addAppliedForce(total: Vector2, force: AppliedForce): Vector2 {
  return add(total, force.vector);
}

function add(first: Vector2, second: Vector2): Vector2 {
  return { x: first.x + second.x, y: first.y + second.y };
}

function scale(vector: Vector2, factor: number): Vector2 {
  return { x: vector.x * factor, y: vector.y * factor };
}

function normalize(vector: Vector2): Vector2 {
  const length = magnitude(vector);
  return length <= FORCE_MOTION_PHYSICS.zeroTolerance ? zeroVector() : scale(vector, 1 / length);
}

function magnitude(vector: Vector2): number {
  return Math.hypot(vector.x, vector.y);
}

function dot(first: Vector2, second: Vector2): number {
  return first.x * second.x + first.y * second.y;
}

function zeroVector(): Vector2 {
  return { x: 0, y: 0 };
}
