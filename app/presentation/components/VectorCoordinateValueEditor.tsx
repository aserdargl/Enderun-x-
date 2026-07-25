import { UI_COPY } from "../../domain/constants/uiCopy";
import { VECTOR_DECIMAL_PLACES, VECTOR_EXPLORER_RANGE } from "../constants/vectorExplorerConstants";
import { BoundedNumberEditor } from "./BoundedNumberEditor";

interface VectorCoordinateValueEditorProps {
  readonly isDisabled?: boolean;
  readonly label: string;
  readonly value: number;
  readonly onChange: (value: number) => void;
}

/** Enables direct editing of a vector coordinate through the shared standard. */
export function VectorCoordinateValueEditor(props: VectorCoordinateValueEditorProps) {
  const displayValue = props.value.toFixed(VECTOR_DECIMAL_PLACES);
  return <BoundedNumberEditor ariaLabel={`${props.label}: ${displayValue}`} className="vector-coordinate-value" displayValue={displayValue} invalidError={UI_COPY.parameterValueFiniteError} isDisabled={props.isDisabled} min={VECTOR_EXPLORER_RANGE.minimum} max={VECTOR_EXPLORER_RANGE.maximum} rangeError={UI_COPY.parameterValueRangeError} step={VECTOR_EXPLORER_RANGE.step} title={UI_COPY.editParameterValueHint} value={props.value} onChange={props.onChange} />;
}

