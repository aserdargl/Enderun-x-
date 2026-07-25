import { calculateExpandableSliderRange } from "../services/ExpandableSliderRangeService";
import { ExpandableNumberValueEditor } from "./ExpandableNumberValueEditor";
import { NumericRangeInput } from "./NumericRangeInput";

interface ForceMotionNumberControlProps {
  readonly decimals?: number;
  readonly isDisabled?: boolean;
  readonly label: string;
  readonly manualMin?: number;
  readonly max: number;
  readonly min: number;
  readonly step: number;
  readonly unit: string;
  readonly value: number;
  readonly onChange: (value: number) => void;
}

/** Renders one synchronized slider and validated direct-value editor. */
export function ForceMotionNumberControl(props: ForceMotionNumberControlProps) {
  const displayValue = `${formatValue(props.value, props.decimals)} ${props.unit}`.trim();
  const range = calculateExpandableSliderRange(props.value, props.min, props.max, props.step);
  return <label className="force-motion-number-control"><span>{props.label}</span><div><NumericRangeInput ariaLabel={props.label} isDisabled={props.isDisabled} max={range.maximum} min={range.minimum} step={props.step} value={props.value} onChange={props.onChange} /><ExpandableNumberValueEditor ariaLabel={props.label} displayValue={displayValue} isDisabled={props.isDisabled} minimum={props.manualMin} step={props.step} value={props.value} onChange={props.onChange} /></div></label>;
}

function formatValue(value: number, decimals?: number): string {
  return decimals === undefined ? String(value) : value.toFixed(decimals);
}
