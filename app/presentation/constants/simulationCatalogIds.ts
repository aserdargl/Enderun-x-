export const SIMULATION_TOPIC_IDS = {
  vectorsVectorSpaces: "vectors-vector-spaces",
  matricesMatrixAlgebra: "matrices-matrix-algebra",
  calculusWorkbench: "calculus-workbench",
  linearEquationSystems: "linear-equation-systems",
  determinants: "determinants",
  linearTransformations: "linear-transformations",
  eigenvaluesEigenvectors: "eigenvalues-eigenvectors",
  innerProductOrthogonality: "inner-product-orthogonality",
  numericalAdvancedLinearAlgebra: "numerical-advanced-linear-algebra",
  tensorsMultidimensionalArrays: "tensors-multidimensional-arrays",
  linearVibration: "linear-vibration",
  vectorMechanics: "vector-mechanics",
  forceEquilibrium: "force-equilibrium",
  projectileMotion: "projectile-motion",
  inclinedPlaneFriction: "inclined-plane-friction",
  workEnergy: "work-energy",
  impulseMomentum: "impulse-momentum",
  rigidBodyRotation: "rigid-body-rotation",
  centerOfMass: "center-of-mass",
} as const;

export type SimulationTopicId = typeof SIMULATION_TOPIC_IDS[keyof typeof SIMULATION_TOPIC_IDS];

export const SIMULATION_PRESET_IDS = {
  linearVibrationDefault: "linear-vibration-default",
} as const;
