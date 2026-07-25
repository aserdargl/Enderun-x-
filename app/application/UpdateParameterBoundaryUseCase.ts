import { PARAMETER_BOUNDARIES, type ParameterBoundary } from "../domain/constants/parameterBoundaryConstants";
import { UI_COPY } from "../domain/constants/uiCopy";
import type { SimulationParameter } from "../domain/entities/SimulationParameter";
import { failure, success, type Result } from "../shared/Result";

export class UpdateParameterBoundaryUseCase {
  /** Validates and applies one editable slider boundary. */
  public execute(parameters: SimulationParameter[], id: string, boundary: ParameterBoundary, value: number): Result<SimulationParameter[]> {
    if (!Number.isFinite(value)) return failure(UI_COPY.boundaryFiniteError);
    const target = parameters.find((parameter) => parameter.id === id);
    if (!target) return failure(UI_COPY.parameterNotFoundError);
    const minimum = boundary === PARAMETER_BOUNDARIES.minimum ? value : target.min;
    const maximum = boundary === PARAMETER_BOUNDARIES.maximum ? value : target.max;
    if (minimum >= maximum) return failure(UI_COPY.boundaryOrderError);
    return success(parameters.map((parameter) => parameter.id === id ? updateParameter(parameter, minimum, maximum) : parameter));
  }
}

function updateParameter(parameter: SimulationParameter, min: number, max: number): SimulationParameter {
  const value = Math.min(Math.max(parameter.value, min), max);
  return { ...parameter, min, max, value };
}

