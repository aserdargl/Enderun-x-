export const SIMULATION_PARAMETER_IDS = {
  stiffness: "stiffnessNPerM",
  mass: "massKg",
  youngModulus: "youngModulusGPa",
  poissonRatio: "poissonRatio",
  materialDensity: "materialDensityKgPerM3",
  wireDiameter: "wireDiameterMm",
  meanCoilDiameter: "meanCoilDiameterMm",
  activeCoilCount: "activeCoilCount",
  freeLength: "freeLengthMm",
  damping: "dampingNsPerM",
  friction: "frictionCoefficient",
  initialPosition: "initialPositionM",
  initialVelocity: "initialVelocityMPerS",
} as const;

export type SimulationParameterId = typeof SIMULATION_PARAMETER_IDS[keyof typeof SIMULATION_PARAMETER_IDS];

