import type { CSSProperties } from "react";
import { UI_COPY } from "../../domain/constants/uiCopy";
import type { SimulationParameter } from "../../domain/entities/SimulationParameter";
import { PARAMETER_RANGE_PERCENT, PARAMETER_ZERO_VALUE } from "../constants/parameterControlConstants";

interface ParameterZeroMarkerProps {
  readonly parameter: SimulationParameter;
  readonly onSelect: (value: number) => void;
}

type ZeroMarkerStyle = CSSProperties & { readonly "--parameter-zero-position": string };

/** Renders a wide, exact zero target for ranges spanning negative and positive values. */
export function ParameterZeroMarker(props: ParameterZeroMarkerProps) {
  if (!spansZero(props.parameter)) return null;
  const position = getZeroPosition(props.parameter);
  const style: ZeroMarkerStyle = { "--parameter-zero-position": `${position}%` };
  return <button aria-label={`${props.parameter.label}: ${UI_COPY.setToZero}`} className="parameter-zero-marker" style={style} title={UI_COPY.setToZero} type="button" onClick={() => props.onSelect(PARAMETER_ZERO_VALUE)}><span aria-hidden="true">{PARAMETER_ZERO_VALUE}</span></button>;
}

function spansZero(parameter: SimulationParameter): boolean {
  return parameter.min < PARAMETER_ZERO_VALUE && parameter.max > PARAMETER_ZERO_VALUE;
}

function getZeroPosition(parameter: SimulationParameter): number {
  return (PARAMETER_ZERO_VALUE - parameter.min) / (parameter.max - parameter.min) * PARAMETER_RANGE_PERCENT;
}
