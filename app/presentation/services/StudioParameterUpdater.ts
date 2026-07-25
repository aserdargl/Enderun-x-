import { SIMULATION_PARAMETER_IDS } from "../../domain/constants/simulationParameterIds";
import type { SimulationParameter } from "../../domain/entities/SimulationParameter";
import type { SimulationPreset } from "../constants/presets";

/** Updates one simulation parameter without mutating the source collection. */
export function updateParameter(parameters: SimulationParameter[], id: string, value: number): SimulationParameter[] {
  return parameters.map((parameter) => parameter.id === id ? { ...parameter, value } : parameter);
}

/** Applies a complete preset without mutating the source collection. */
export function applyPreset(parameters: SimulationParameter[], preset: SimulationPreset): SimulationParameter[] {
  return parameters.map((parameter) => ({ ...parameter, value: preset.state[parameter.id as keyof typeof preset.state] }));
}

/** Applies a drag release to the position and velocity parameters. */
export function applyRelease(parameters: SimulationParameter[], positionM: number, velocityMPerS: number): SimulationParameter[] {
  const ids = SIMULATION_PARAMETER_IDS;
  return parameters.map((parameter) => updateReleaseParameter(parameter, ids, positionM, velocityMPerS));
}

function updateReleaseParameter(parameter: SimulationParameter, ids: typeof SIMULATION_PARAMETER_IDS, positionM: number, velocityMPerS: number): SimulationParameter {
  if (parameter.id === ids.initialPosition) return { ...parameter, value: positionM };
  if (parameter.id === ids.initialVelocity) return { ...parameter, value: velocityMPerS };
  return parameter;
}

