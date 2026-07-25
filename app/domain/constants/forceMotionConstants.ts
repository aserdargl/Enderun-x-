export const FORCE_MOTION_PHYSICS = {
  gravity: 9.81,
  minimumMass: 0.1,
  restingSpeed: 0.015,
  zeroTolerance: 0.000001,
} as const;

export const FORCE_MOTION_ERRORS = {
  invalidConfiguration: "force-motion-invalid-configuration",
  invalidDeltaTime: "force-motion-invalid-delta-time",
} as const;
