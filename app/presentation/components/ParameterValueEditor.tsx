import { UI_COPY } from "../../domain/constants/uiCopy";
import type { SimulationParameter } from "../../domain/entities/SimulationParameter";
import { BoundedNumberEditor } from "./BoundedNumberEditor";

interface ParameterValueEditorProps {
  readonly parameter: SimulationParameter;
  readonly onChange: (id: string, value: number) => void;
}

/** Enables direct editing of a parameter's selected value. */
export function ParameterValueEditor(props: ParameterValueEditorProps) {
  const parameter = props.parameter;
  const update = (value: number) => props.onChange(parameter.id, value);
  const displayValue = `${parameter.value.toFixed(2)}${parameter.unit ? ` ${parameter.unit}` : ""}`;
  return <BoundedNumberEditor ariaLabel={`${parameter.label}: ${displayValue}`} className="parameter-current-value" displayValue={displayValue} invalidError={UI_COPY.parameterValueFiniteError} min={parameter.min} max={parameter.max} rangeError={UI_COPY.parameterValueRangeError} step={parameter.step} title={UI_COPY.editParameterValueHint} value={parameter.value} onChange={update} />;
}
