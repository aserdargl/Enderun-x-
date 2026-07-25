import { UI_COPY } from "../../domain/constants/uiCopy";
import { VECTOR_COUNT_RANGE } from "../constants/vectorCountConstants";

interface VectorCountStepperProps {
  readonly value: number;
  readonly onChange: (value: number) => void;
}

/** Changes the vector count through compact stepper controls. */
export function VectorCountStepper(props: VectorCountStepperProps) {
  const decrease = () => props.onChange(props.value - VECTOR_COUNT_RANGE.step);
  const increase = () => props.onChange(props.value + VECTOR_COUNT_RANGE.step);
  const change = (value: number) => { if (Number.isInteger(value)) props.onChange(value); };
  return <label className="vector-count-stepper"><span>{UI_COPY.vectorCount}</span><span><button aria-label={UI_COPY.decreaseVectorCount} disabled={props.value <= VECTOR_COUNT_RANGE.minimum} type="button" onClick={decrease}>−</button><input aria-label={UI_COPY.vectorCount} min={VECTOR_COUNT_RANGE.minimum} max={VECTOR_COUNT_RANGE.maximum} step={VECTOR_COUNT_RANGE.step} type="number" value={props.value} onChange={(event) => change(event.target.valueAsNumber)} /><button aria-label={UI_COPY.increaseVectorCount} disabled={props.value >= VECTOR_COUNT_RANGE.maximum} type="button" onClick={increase}>+</button></span></label>;
}
