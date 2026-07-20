import { UI_COPY } from "../../domain/constants/uiCopy";
import type { SpringMassState } from "../../domain/entities/SpringMassState";

export interface SimulationPreset {
  readonly label: string;
  readonly state: SpringMassState;
}

export const SIMULATION_PRESETS: SimulationPreset[] = [
  { label: UI_COPY.underDamped, state: { massKg: 1.2, dampingNsPerM: 0.45, stiffnessNPerM: 12, initialPositionM: 0.8, initialVelocityMPerS: 0 } },
  { label: UI_COPY.critical, state: { massKg: 1.2, dampingNsPerM: 7.4, stiffnessNPerM: 12, initialPositionM: 0.8, initialVelocityMPerS: 0 } },
  { label: UI_COPY.overDamped, state: { massKg: 1.2, dampingNsPerM: 11, stiffnessNPerM: 12, initialPositionM: 0.8, initialVelocityMPerS: 0 } },
];

