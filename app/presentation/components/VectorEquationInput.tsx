import { UI_COPY } from "../../domain/constants/uiCopy";
import type { VectorDimension } from "../../domain/entities/VectorDimension";
import { ParametricVectorEquationParser } from "../../domain/services/ParametricVectorEquationParser";
import { ScalarExpressionEvaluator } from "../../domain/services/ScalarExpressionEvaluator";
import { VectorEquationParser } from "../../domain/services/VectorEquationParser";
import { VECTOR_NOTATION_TYPES, type VectorNotationType } from "../models/VectorNotationType";
import { VectorNameEditor } from "./VectorNameEditor";

const componentParser = new VectorEquationParser();
const scalarEvaluator = new ScalarExpressionEvaluator();
const parametricParser = new ParametricVectorEquationParser(scalarEvaluator);

interface VectorEquationInputProps {
  readonly dimension: VectorDimension;
  readonly notation: VectorNotationType;
  readonly index: number;
  readonly name: string;
  readonly parameterValue: number;
  readonly value: string;
  readonly onChange: (value: string) => void;
  readonly onNameChange: (value: string) => void;
}

/** Accepts one named fixed or parametric vector equation. */
export function VectorEquationInput(props: VectorEquationInputProps) {
  const isParametric = props.notation === VECTOR_NOTATION_TYPES.parametricVector;
  const result = isParametric ? parametricParser.parse(props.value, props.dimension, props.parameterValue) : componentParser.parse(props.value, props.dimension);
  const errorId = `vector-equation-error-${props.index}`;
  const suffix = isParametric ? "(t)" : "";
  return <section className={`vector-equation-input vector-${props.index}${result.isSuccess ? "" : " is-invalid"}`}><div className="vector-expression-input"><span><VectorNameEditor suffix={suffix} value={props.name} onChange={props.onNameChange} /> =</span><input aria-describedby={errorId} aria-invalid={!result.isSuccess} aria-label={`${props.name}${suffix}`} spellCheck="false" value={props.value} onChange={(event) => props.onChange(event.target.value)} /></div><small id={errorId}>{getHint(isParametric, result.isSuccess)}</small></section>;
}

function getHint(isParametric: boolean, isEquationValid: boolean): string {
  if (!isEquationValid) return isParametric ? UI_COPY.parametricVectorError : UI_COPY.vectorEquationError;
  return isParametric ? UI_COPY.parametricVectorHint : UI_COPY.vectorEquationHint;
}
