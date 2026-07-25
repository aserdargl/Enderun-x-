import { UI_COPY } from "../../domain/constants/uiCopy";
import { VECTOR_NOTATION_TYPES, type VectorNotationType } from "../models/VectorNotationType";

interface VectorNotationSelectorProps {
  readonly value: VectorNotationType;
  readonly onChange: (value: VectorNotationType) => void;
}

/** Selects the mathematical notation and its matching parameter editor. */
export function VectorNotationSelector(props: VectorNotationSelectorProps) {
  const update = (value: string) => props.onChange(value as VectorNotationType);
  return <label className="vector-notation-selector"><span>{UI_COPY.vectorNotation}</span><select value={props.value} onChange={(event) => update(event.target.value)}><option value={VECTOR_NOTATION_TYPES.orderedTuple}>{UI_COPY.vectorNotationTuple}</option><option value={VECTOR_NOTATION_TYPES.columnVector}>{UI_COPY.vectorNotationColumn}</option><option value={VECTOR_NOTATION_TYPES.parametricVector}>{UI_COPY.vectorNotationParametric}</option><option value={VECTOR_NOTATION_TYPES.linearCombination}>{UI_COPY.vectorNotationLinearCombination}</option></select></label>;
}
