import { UI_COPY } from "../../domain/constants/uiCopy";
import { VECTOR_EXPLORER_RANGE } from "../constants/vectorExplorerConstants";
import { NumericRangeInput } from "./NumericRangeInput";
import { VectorCoordinateValueEditor } from "./VectorCoordinateValueEditor";

interface VectorCoordinateControlProps {
  readonly label: string;
  readonly value: number;
  readonly onChange: (value: number) => void;
  readonly isDisabled?: boolean;
}

/** Edits one vector coordinate with a centered exact-zero target. */
export function VectorCoordinateControl(props: VectorCoordinateControlProps) {
  return <label className="vector-coordinate-control"><span><b>{props.label}</b><VectorCoordinateValueEditor isDisabled={props.isDisabled} label={props.label} value={props.value} onChange={props.onChange} /></span><div><NumericRangeInput ariaLabel={props.label} isDisabled={props.isDisabled} min={VECTOR_EXPLORER_RANGE.minimum} max={VECTOR_EXPLORER_RANGE.maximum} step={VECTOR_EXPLORER_RANGE.step} value={props.value} onChange={props.onChange} /><button aria-label={`${UI_COPY.setToZero}: ${props.label}`} className="vector-zero-target" disabled={props.isDisabled} type="button" onClick={() => props.onChange(0)}><i>0</i></button></div></label>;
}
