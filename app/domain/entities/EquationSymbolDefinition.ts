export const EQUATION_SYMBOL_IDS = {
  mass: "mass",
  coordinate: "coordinate",
  stiffness: "stiffness",
  force: "force",
  effectiveMass: "effective-mass",
  springMass: "spring-mass",
  damping: "damping",
  shearModulus: "shear-modulus",
  youngModulus: "young-modulus",
  poissonRatio: "poisson-ratio",
  wireDiameter: "wire-diameter",
  coilDiameter: "coil-diameter",
  activeCoils: "active-coils",
  wireLength: "wire-length",
  density: "density",
  friction: "friction",
  gravity: "gravity",
  equilibriumExtension: "equilibrium-extension",
} as const;

export type EquationSymbolId = typeof EQUATION_SYMBOL_IDS[keyof typeof EQUATION_SYMBOL_IDS];

export interface EquationSymbolDefinition {
  readonly id: EquationSymbolId;
  readonly symbol: string;
  readonly meaning: string;
  readonly unit: string;
}

