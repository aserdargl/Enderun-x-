import { PARAMETER_BOUNDARIES, type ParameterBoundary } from "../../domain/constants/parameterBoundaryConstants";
import { UI_COPY } from "../../domain/constants/uiCopy";
import type { Result } from "../../shared/Result";
import { InlineNumberEditor } from "./InlineNumberEditor";

interface ParameterBoundaryEditorProps {
  readonly boundary: ParameterBoundary;
  readonly value: number;
  readonly onChange: (boundary: ParameterBoundary, value: number) => Result<void>;
}

/** Displays a parameter boundary and enables editing on click. */
export function ParameterBoundaryEditor(props: ParameterBoundaryEditorProps) {
  const label = getBoundaryLabel(props.boundary);
  const commit = (value: number) => props.onChange(props.boundary, value);
  return <InlineNumberEditor ariaLabel={`${label}: ${props.value}`} className="parameter-boundary-editor" displayValue={String(props.value)} invalidError={UI_COPY.boundaryFiniteError} title={UI_COPY.editBoundaryHint} value={props.value} onCommit={commit} />;
}

function getBoundaryLabel(boundary: ParameterBoundary): string {
  return boundary === PARAMETER_BOUNDARIES.minimum ? UI_COPY.minimumBoundary : UI_COPY.maximumBoundary;
}
