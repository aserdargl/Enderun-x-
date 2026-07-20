export interface SpringMassState {
  readonly massKg: number;
  readonly dampingNsPerM: number;
  readonly stiffnessNPerM: number;
  readonly initialPositionM: number;
  readonly initialVelocityMPerS: number;
}

