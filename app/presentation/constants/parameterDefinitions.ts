import {
  DEFAULT_DAMPING_NS_PER_M,
  DEFAULT_INITIAL_POSITION_M,
  DEFAULT_INITIAL_VELOCITY_M_PER_S,
  DEFAULT_MASS_KG,
  DEFAULT_STIFFNESS_N_PER_M,
} from "../../domain/constants/simulationConstants";
import { UI_COPY } from "../../domain/constants/uiCopy";
import type { SimulationParameter } from "../../domain/entities/SimulationParameter";

export const DEFAULT_PARAMETERS: SimulationParameter[] = [
  { id: "massKg", label: UI_COPY.mass, unit: "kg", min: 0.2, max: 6, step: 0.1, value: DEFAULT_MASS_KG },
  { id: "dampingNsPerM", label: UI_COPY.damping, unit: "N s/m", min: 0, max: 7, step: 0.05, value: DEFAULT_DAMPING_NS_PER_M },
  { id: "stiffnessNPerM", label: UI_COPY.stiffness, unit: "N/m", min: 1, max: 40, step: 0.5, value: DEFAULT_STIFFNESS_N_PER_M },
  { id: "initialPositionM", label: UI_COPY.initialPosition, unit: "m", min: -1.5, max: 1.5, step: 0.05, value: DEFAULT_INITIAL_POSITION_M },
  { id: "initialVelocityMPerS", label: UI_COPY.initialVelocity, unit: "m/s", min: -4, max: 4, step: 0.1, value: DEFAULT_INITIAL_VELOCITY_M_PER_S },
];

