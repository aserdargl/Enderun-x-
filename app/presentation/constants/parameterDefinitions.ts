import {
  DEFAULT_DAMPING_NS_PER_M,
  DEFAULT_FRICTION_COEFFICIENT,
  DEFAULT_INITIAL_POSITION_M,
  DEFAULT_INITIAL_VELOCITY_M_PER_S,
  DEFAULT_MASS_KG,
  DEFAULT_STIFFNESS_N_PER_M,
  DEFAULT_ACTIVE_COIL_COUNT,
  DEFAULT_FREE_LENGTH_MM,
  DEFAULT_MATERIAL_DENSITY_KG_PER_M3,
  DEFAULT_MEAN_COIL_DIAMETER_MM,
  DEFAULT_POISSON_RATIO,
  DEFAULT_WIRE_DIAMETER_MM,
  DEFAULT_YOUNG_MODULUS_GPA,
  INITIAL_POSITION_MAX_M,
  INITIAL_POSITION_MIN_M,
  INITIAL_VELOCITY_MAX_M_PER_S,
  INITIAL_VELOCITY_MIN_M_PER_S,
  MAXIMUM_STIFFNESS_N_PER_M,
  MINIMUM_STIFFNESS_N_PER_M,
  STIFFNESS_STEP_N_PER_M,
} from "../../domain/constants/simulationConstants";
import { UI_COPY } from "../../domain/constants/uiCopy";
import { SIMULATION_PARAMETER_IDS as IDS } from "../../domain/constants/simulationParameterIds";
import type { SimulationParameter } from "../../domain/entities/SimulationParameter";
import { SYSTEM_ORIENTATIONS } from "../../domain/entities/SystemOrientation";
import { PARAMETER_GROUP_IDS } from "./parameterGroups";

export const DEFAULT_PARAMETERS: SimulationParameter[] = [
  { id: IDS.stiffness, groupId: PARAMETER_GROUP_IDS.spring, label: `${UI_COPY.stiffness}, k`, unit: "N/m", min: MINIMUM_STIFFNESS_N_PER_M, max: MAXIMUM_STIFFNESS_N_PER_M, step: STIFFNESS_STEP_N_PER_M, value: DEFAULT_STIFFNESS_N_PER_M },
  { id: IDS.mass, groupId: PARAMETER_GROUP_IDS.mass, label: UI_COPY.mass, unit: "kg", min: 0.2, max: 6, step: 0.1, value: DEFAULT_MASS_KG },
  { id: IDS.youngModulus, groupId: PARAMETER_GROUP_IDS.advancedSpring, label: UI_COPY.youngModulus, unit: "GPa", min: 50, max: 220, step: 1, value: DEFAULT_YOUNG_MODULUS_GPA },
  { id: IDS.poissonRatio, groupId: PARAMETER_GROUP_IDS.advancedSpring, label: UI_COPY.poissonRatio, unit: "", min: 0.2, max: 0.49, step: 0.01, value: DEFAULT_POISSON_RATIO },
  { id: IDS.materialDensity, groupId: PARAMETER_GROUP_IDS.advancedSpring, label: UI_COPY.materialDensity, unit: "kg/m³", min: 2_500, max: 9_000, step: 50, value: DEFAULT_MATERIAL_DENSITY_KG_PER_M3 },
  { id: IDS.wireDiameter, groupId: PARAMETER_GROUP_IDS.advancedSpring, label: UI_COPY.wireDiameter, unit: "mm", min: 2, max: 12, step: 0.25, value: DEFAULT_WIRE_DIAMETER_MM },
  { id: IDS.meanCoilDiameter, groupId: PARAMETER_GROUP_IDS.advancedSpring, label: UI_COPY.meanCoilDiameter, unit: "mm", min: 30, max: 140, step: 1, value: DEFAULT_MEAN_COIL_DIAMETER_MM },
  { id: IDS.activeCoilCount, groupId: PARAMETER_GROUP_IDS.advancedSpring, label: UI_COPY.activeCoils, unit: "", min: 4, max: 18, step: 1, value: DEFAULT_ACTIVE_COIL_COUNT },
  { id: IDS.freeLength, groupId: PARAMETER_GROUP_IDS.advancedSpring, label: UI_COPY.freeLength, unit: "mm", min: 80, max: 260, step: 5, value: DEFAULT_FREE_LENGTH_MM },
  { id: IDS.damping, groupId: PARAMETER_GROUP_IDS.motionAndResistance, label: UI_COPY.damping, unit: "N s/m", min: 0, max: 80, step: 1, value: DEFAULT_DAMPING_NS_PER_M },
  { id: IDS.friction, groupId: PARAMETER_GROUP_IDS.motionAndResistance, label: UI_COPY.frictionCoefficient, unit: "", min: 0, max: 0.6, step: 0.01, value: DEFAULT_FRICTION_COEFFICIENT, orientations: [SYSTEM_ORIENTATIONS.horizontal] },
  { id: IDS.initialPosition, groupId: PARAMETER_GROUP_IDS.motionAndResistance, label: UI_COPY.initialPosition, unit: "m", min: INITIAL_POSITION_MIN_M, max: INITIAL_POSITION_MAX_M, step: 0.005, value: DEFAULT_INITIAL_POSITION_M },
  { id: IDS.initialVelocity, groupId: PARAMETER_GROUP_IDS.motionAndResistance, label: UI_COPY.initialVelocity, unit: "m/s", min: INITIAL_VELOCITY_MIN_M_PER_S, max: INITIAL_VELOCITY_MAX_M_PER_S, step: 0.05, value: DEFAULT_INITIAL_VELOCITY_M_PER_S },
];

const PARAMETER_LABELS: Readonly<Record<string, () => string>> = {
  [IDS.stiffness]: () => `${UI_COPY.stiffness}, k`,
  [IDS.mass]: () => UI_COPY.mass,
  [IDS.youngModulus]: () => UI_COPY.youngModulus,
  [IDS.poissonRatio]: () => UI_COPY.poissonRatio,
  [IDS.materialDensity]: () => UI_COPY.materialDensity,
  [IDS.wireDiameter]: () => UI_COPY.wireDiameter,
  [IDS.meanCoilDiameter]: () => UI_COPY.meanCoilDiameter,
  [IDS.activeCoilCount]: () => UI_COPY.activeCoils,
  [IDS.freeLength]: () => UI_COPY.freeLength,
  [IDS.damping]: () => UI_COPY.damping,
  [IDS.friction]: () => UI_COPY.frictionCoefficient,
  [IDS.initialPosition]: () => UI_COPY.initialPosition,
  [IDS.initialVelocity]: () => UI_COPY.initialVelocity,
};

/** Applies the active language without resetting parameter values or boundaries. */
export function localizeParameters(parameters: SimulationParameter[]): SimulationParameter[] {
  return parameters.map((parameter) => ({ ...parameter, label: PARAMETER_LABELS[parameter.id]?.() ?? parameter.label }));
}
