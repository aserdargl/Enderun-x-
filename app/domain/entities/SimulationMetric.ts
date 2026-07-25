export const SIMULATION_METRIC_IDS = {
  displacement: "displacement",
  velocity: "velocity",
  acceleration: "acceleration",
  netForce: "net-force",
  springForce: "spring-force",
  dampingForce: "damping-force",
  frictionForce: "friction-force",
  kineticEnergy: "kinetic-energy",
  springPotentialEnergy: "spring-potential-energy",
  mechanicalEnergy: "mechanical-energy",
} as const;

export type SimulationMetricId = typeof SIMULATION_METRIC_IDS[keyof typeof SIMULATION_METRIC_IDS];

export interface SimulationMetricPoint {
  readonly timeSeconds: number;
  readonly value: number;
}

