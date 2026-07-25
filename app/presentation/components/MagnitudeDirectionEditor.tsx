import { UI_COPY } from "../../domain/constants/uiCopy";
import type { VectorDimension } from "../../domain/entities/VectorDimension";
import type { VectorMechanicsAnalysis } from "../../domain/entities/VectorMechanicsAnalysis";
import { VECTOR_MECHANICS_AZIMUTH, VECTOR_MECHANICS_ELEVATION, VECTOR_MECHANICS_MAGNITUDE } from "../constants/vectorMechanicsConstants";
import { NumericRangeInput } from "./NumericRangeInput";
import { BoundedNumberEditor } from "./BoundedNumberEditor";

interface MagnitudeDirectionEditorProps {
  readonly analysis: VectorMechanicsAnalysis;
  readonly dimension: VectorDimension;
  readonly onChange: (magnitude: number, azimuth: number, elevation: number) => void;
}

/** Edits a force through magnitude and physical direction angles. */
export function MagnitudeDirectionEditor(props: MagnitudeDirectionEditorProps) {
  return <div className="magnitude-direction-editor"><DirectionValue label={UI_COPY.magnitude} range={VECTOR_MECHANICS_MAGNITUDE} unit={UI_COPY.newtons} value={props.analysis.magnitude} onChange={(value) => props.onChange(value, props.analysis.azimuthDegrees, props.analysis.elevationDegrees)} /><DirectionValue label={UI_COPY.azimuth} range={VECTOR_MECHANICS_AZIMUTH} unit="°" value={props.analysis.azimuthDegrees} onChange={(value) => props.onChange(props.analysis.magnitude, value, props.analysis.elevationDegrees)} />{props.dimension === 3 && <DirectionValue label={UI_COPY.elevation} range={VECTOR_MECHANICS_ELEVATION} unit="°" value={props.analysis.elevationDegrees} onChange={(value) => props.onChange(props.analysis.magnitude, props.analysis.azimuthDegrees, value)} />}</div>;
}

function DirectionValue(props: { readonly label: string; readonly range: { readonly minimum: number; readonly maximum: number; readonly step: number }; readonly unit: string; readonly value: number; readonly onChange: (value: number) => void }) {
  const value = Number(props.value.toFixed(1));
  return <label><span>{props.label}</span><div><NumericRangeInput ariaLabel={props.label} min={props.range.minimum} max={props.range.maximum} step={props.range.step} value={value} onChange={props.onChange} /><BoundedNumberEditor ariaLabel={props.label} className="force-component-value" displayValue={value.toFixed(1)} invalidError={UI_COPY.parameterValueFiniteError} min={props.range.minimum} max={props.range.maximum} rangeError={UI_COPY.parameterValueRangeError} step={props.range.step} title={UI_COPY.editParameterValueHint} value={value} onChange={props.onChange} /><small>{props.unit}</small></div></label>;
}

