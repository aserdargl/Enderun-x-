import { SIMULATION_TOPIC_IDS, type SimulationTopicId } from "./simulationCatalogIds";

export const SIMULATION_PAGE_CODES: Readonly<Record<SimulationTopicId, string>> = {
  [SIMULATION_TOPIC_IDS.linearVibration]: "END-ANI-001",
  [SIMULATION_TOPIC_IDS.vectorsVectorSpaces]: "END-ANI-002",
  [SIMULATION_TOPIC_IDS.vectorMechanics]: "END-ANI-003",
  [SIMULATION_TOPIC_IDS.matricesMatrixAlgebra]: "END-ANI-004",
  [SIMULATION_TOPIC_IDS.linearEquationSystems]: "END-ANI-005",
  [SIMULATION_TOPIC_IDS.determinants]: "END-ANI-006",
  [SIMULATION_TOPIC_IDS.linearTransformations]: "END-ANI-007",
  [SIMULATION_TOPIC_IDS.eigenvaluesEigenvectors]: "END-ANI-008",
  [SIMULATION_TOPIC_IDS.innerProductOrthogonality]: "END-ANI-009",
  [SIMULATION_TOPIC_IDS.numericalAdvancedLinearAlgebra]: "END-ANI-010",
  [SIMULATION_TOPIC_IDS.forceEquilibrium]: "END-ANI-011",
  [SIMULATION_TOPIC_IDS.projectileMotion]: "END-ANI-012",
  [SIMULATION_TOPIC_IDS.inclinedPlaneFriction]: "END-ANI-013",
  [SIMULATION_TOPIC_IDS.workEnergy]: "END-ANI-014",
  [SIMULATION_TOPIC_IDS.impulseMomentum]: "END-ANI-015",
  [SIMULATION_TOPIC_IDS.rigidBodyRotation]: "END-ANI-016",
  [SIMULATION_TOPIC_IDS.centerOfMass]: "END-ANI-017",
  [SIMULATION_TOPIC_IDS.tensorsMultidimensionalArrays]: "END-ANI-018",
  [SIMULATION_TOPIC_IDS.calculusWorkbench]: "END-ANI-019",
};
