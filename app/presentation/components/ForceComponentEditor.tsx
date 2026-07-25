import { UI_COPY } from "../../domain/constants/uiCopy";
import type { Vector3 } from "../../domain/entities/Vector3";
import { VECTOR_MECHANICS_DECIMALS, VECTOR_MECHANICS_INPUT } from "../constants/vectorMechanicsConstants";
import { BoundedNumberEditor } from "./BoundedNumberEditor";
import { NumericRangeInput } from "./NumericRangeInput";

interface ForceComponentEditorProps {
  readonly axis: keyof Vector3;
  readonly label: string;
  readonly value: number;
  readonly onChange: (axis: keyof Vector3, value: number) => void;
}

/** Edits one Cartesian force component through the shared numeric controls. */
export function ForceComponentEditor(props: ForceComponentEditorProps) {
  const range = VECTOR_MECHANICS_INPUT;
  const update = (value: number) => props.onChange(props.axis, value);
  return <label><span>{props.label}</span><div><NumericRangeInput ariaLabel={props.label} min={range.minimum} max={range.maximum} step={range.step} value={props.value} onChange={update} /><BoundedNumberEditor ariaLabel={props.label} className="force-component-value" displayValue={props.value.toFixed(VECTOR_MECHANICS_DECIMALS)} invalidError={UI_COPY.parameterValueFiniteError} min={range.minimum} max={range.maximum} rangeError={UI_COPY.parameterValueRangeError} step={range.step} title={UI_COPY.editParameterValueHint} value={props.value} onChange={update} /><small>{UI_COPY.newtons}</small></div></label>;
}

