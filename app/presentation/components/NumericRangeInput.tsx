interface NumericRangeInputProps {
  readonly ariaLabel: string;
  readonly isDisabled?: boolean;
  readonly max: number;
  readonly min: number;
  readonly step: number;
  readonly value: number;
  readonly onChange: (value: number) => void;
}

/** Renders the shared slider input used by interactive numeric controls. */
export function NumericRangeInput(props: NumericRangeInputProps) {
  const update = (value: string) => props.onChange(Number(value));
  return <input aria-label={props.ariaLabel} disabled={props.isDisabled} type="range" min={props.min} max={props.max} step={props.step} value={props.value} onChange={(event) => update(event.target.value)} />;
}

