import { UI_COPY } from "../../domain/constants/uiCopy";
import { failure, success, type Result } from "../../shared/Result";
import { InlineNumberEditor } from "./InlineNumberEditor";

interface ExpandableNumberValueEditorProps {
  readonly ariaLabel: string;
  readonly displayValue: string;
  readonly isDisabled?: boolean;
  readonly minimum?: number;
  readonly step: number;
  readonly value: number;
  readonly onChange: (value: number) => void;
}

/** Accepts finite manual values without enforcing the visual slider bounds. */
export function ExpandableNumberValueEditor(props: ExpandableNumberValueEditorProps) {
  const commit = (value: number) => commitValue(value, props);
  return <InlineNumberEditor ariaLabel={props.ariaLabel} className="force-motion-number-value" displayValue={props.displayValue} invalidError={UI_COPY.parameterValueFiniteError} isDisabled={props.isDisabled} min={props.minimum} step={props.step} title={UI_COPY.editParameterValueHint} value={props.value} onCommit={commit} />;
}

function commitValue(value: number, props: ExpandableNumberValueEditorProps): Result<void> {
  if (!Number.isFinite(value)) return failure(UI_COPY.parameterValueFiniteError);
  if (props.minimum !== undefined && value < props.minimum) return failure(UI_COPY.forceMotionPhysicalMinimumError);
  props.onChange(value);
  return success(undefined);
}

