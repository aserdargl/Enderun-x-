import { UI_COPY } from "../../domain/constants/uiCopy";
import { VectorCoordinateControl } from "./VectorCoordinateControl";

interface CoefficientInputGroupProps {
  readonly values: readonly number[];
  readonly isEnabled: boolean;
  readonly onChange: (index: number, value: number) => void;
  readonly onEnabledChange: (value: boolean) => void;
}

/** Edits all scalar coefficients that generate the target vector. */
export function CoefficientInputGroup(props: CoefficientInputGroupProps) {
  return <section className={`vector-input-group target${props.isEnabled ? "" : " is-disabled"}`}><header><h3>{UI_COPY.linearCombinationCoefficients}</h3><button aria-pressed={props.isEnabled} className="vector-coefficient-toggle" type="button" onClick={() => props.onEnabledChange(!props.isEnabled)}><span>{props.isEnabled ? UI_COPY.enabled : UI_COPY.disabled}</span><i /></button></header>{props.values.map((value, index) => <VectorCoordinateControl key={index} label={`c${toSubscript(index + 1)}`} value={value} isDisabled={!props.isEnabled} onChange={(next) => props.onChange(index, next)} />)}<small>{getFormula(props.values.length, props.isEnabled)}</small></section>;
}

function getFormula(count: number, isEnabled: boolean): string {
  const terms = Array.from({ length: count }, (_, index) => getTerm(index, isEnabled));
  return `${isEnabled ? "v" : `${UI_COPY.disabled}: v`} = ${terms.join(" + ")}`;
}

function getTerm(index: number, isEnabled: boolean): string {
  const suffix = toSubscript(index + 1);
  return isEnabled ? `c${suffix}b${suffix}` : `b${suffix}`;
}

function toSubscript(value: number): string {
  return String(value).replace(/\d/g, (digit) => "₀₁₂₃₄₅₆₇₈₉"[Number(digit)]);
}

