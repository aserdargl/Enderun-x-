import type { Result } from "../../shared/Result";
import { validateBoundedNumber } from "../services/BoundedNumberValidator";
import { InlineNumberEditor } from "./InlineNumberEditor";

interface BoundedNumberEditorProps {
  readonly ariaLabel: string;
  readonly className: string;
  readonly displayValue: string;
  readonly invalidError: string;
  readonly isDisabled?: boolean;
  readonly max: number;
  readonly min: number;
  readonly rangeError: string;
  readonly step: number;
  readonly title: string;
  readonly value: number;
  readonly onChange: (value: number) => void;
}

/** Applies the shared direct-entry behavior and range validation to a number. */
export function BoundedNumberEditor(props: BoundedNumberEditorProps) {
  const commit = (value: number) => commitValue(value, props);
  return <InlineNumberEditor ariaLabel={props.ariaLabel} className={props.className} displayValue={props.displayValue} invalidError={props.invalidError} isDisabled={props.isDisabled} max={props.max} min={props.min} step={props.step} title={props.title} value={props.value} onCommit={commit} />;
}

function commitValue(value: number, props: BoundedNumberEditorProps): Result<void> {
  const errors = { invalid: props.invalidError, outOfRange: props.rangeError };
  const result = validateBoundedNumber(value, props.min, props.max, errors);
  if (!result.isSuccess) return result;
  props.onChange(value);
  return result;
}

