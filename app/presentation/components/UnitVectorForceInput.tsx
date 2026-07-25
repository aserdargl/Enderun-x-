import { useState } from "react";
import { UI_COPY } from "../../domain/constants/uiCopy";
import type { VectorDimension } from "../../domain/entities/VectorDimension";
import type { Vector3 } from "../../domain/entities/Vector3";
import { unitVectorExpressionParser } from "../services/vectorMechanicsComposition";

interface UnitVectorForceInputProps {
  readonly dimension: VectorDimension;
  readonly force: Vector3;
  readonly label: string;
  readonly onChange: (value: Vector3) => void;
}

/** Edits a force through engineering unit-vector notation. */
export function UnitVectorForceInput(props: UnitVectorForceInputProps) {
  const [draft, setDraft] = useState(() => unitVectorExpressionParser.format(props.force, props.dimension));
  const result = unitVectorExpressionParser.parse(draft, props.dimension);
  const update = (value: string) => updateDraft(value, props.dimension, setDraft, props.onChange);
  const finish = () => setDraft(unitVectorExpressionParser.format(props.force, props.dimension));
  return <label className={`unit-vector-force-input${result.isSuccess ? "" : " is-invalid"}`}><span>{props.label}</span><input aria-invalid={!result.isSuccess} spellCheck="false" value={draft} onChange={(event) => update(event.target.value)} onBlur={finish} /><small>{result.isSuccess ? UI_COPY.unitVectorInputHint : UI_COPY.unitVectorInputError}</small></label>;
}

function updateDraft(value: string, dimension: VectorDimension, setDraft: (value: string) => void, onChange: (value: Vector3) => void): void {
  setDraft(value);
  const result = unitVectorExpressionParser.parse(value, dimension);
  if (result.isSuccess) onChange(result.value);
}
