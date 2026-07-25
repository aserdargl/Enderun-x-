import { PARAMETER_BOUNDARIES, type ParameterBoundary } from "../../domain/constants/parameterBoundaryConstants";
import type { SimulationParameter } from "../../domain/entities/SimulationParameter";
import type { Result } from "../../shared/Result";
import { NumericRangeInput } from "./NumericRangeInput";
import { ParameterBoundaryEditor } from "./ParameterBoundaryEditor";
import { ParameterValueEditor } from "./ParameterValueEditor";
import { ParameterZeroMarker } from "./ParameterZeroMarker";

interface ParameterControlProps {
  readonly parameter: SimulationParameter;
  readonly onChange: (id: string, value: number) => void;
  readonly onBoundaryChange: (id: string, boundary: ParameterBoundary, value: number) => Result<void>;
}

/** Renders one title-first numeric range control. */
export function ParameterControl(props: ParameterControlProps) {
  const parameter = props.parameter;
  const changeBoundary = (boundary: ParameterBoundary, value: number) => props.onBoundaryChange(parameter.id, boundary, value);
  return <div className="parameter-control"><span className="parameter-title">{parameter.label}</span><span className="parameter-metadata">{renderBoundaries(parameter, changeBoundary)}<ParameterValueEditor parameter={parameter} onChange={props.onChange} /></span><div className="parameter-slider"><NumericRangeInput ariaLabel={parameter.label} min={parameter.min} max={parameter.max} step={parameter.step} value={parameter.value} onChange={(value) => props.onChange(parameter.id, value)} /><ParameterZeroMarker parameter={parameter} onSelect={(value) => props.onChange(parameter.id, value)} /></div></div>;
}

function renderBoundaries(parameter: SimulationParameter, onChange: (boundary: ParameterBoundary, value: number) => Result<void>) {
  return <span className="parameter-boundaries"><ParameterBoundaryEditor boundary={PARAMETER_BOUNDARIES.minimum} value={parameter.min} onChange={onChange} /><i aria-hidden="true">–</i><ParameterBoundaryEditor boundary={PARAMETER_BOUNDARIES.maximum} value={parameter.max} onChange={onChange} />{parameter.unit && <em>{parameter.unit}</em>}</span>;
}
