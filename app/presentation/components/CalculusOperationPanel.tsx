import { CALCULUS_OPERATION_IDS, type CalculusOperationId } from "../../domain/constants/calculusConstants";
import { UI_COPY } from "../../domain/constants/uiCopy";
import type { CalculusAnalysis } from "../../domain/entities/CalculusAnalysis";
import type { CalculusRequest } from "../../domain/entities/CalculusRequest";
import type { Result } from "../../shared/Result";
import { createCalculusVariableNotation } from "../services/CalculusVariableNotation";
import { CalculusInlineResult } from "./CalculusInlineResult";

interface CalculusOperationPanelProps {
  readonly analysis: Result<CalculusAnalysis>;
  readonly request: CalculusRequest;
  readonly onOperationChange: (id: CalculusOperationId) => void;
  readonly onNumberChange: (key: NumericKey, value: number) => void;
}

type NumericKey = "xValue" | "lowerBound" | "upperBound" | "step" | "rangeMinimum" | "rangeMaximum";

/** Renders the centralized operation selector and its numerical parameters. */
export function CalculusOperationPanel(props: CalculusOperationPanelProps) {
  const operations = createCalculusVariableNotation(props.request.operationVariable).operations;
  return <section className="calculus-operation-card"><h3>{UI_COPY.calculusOperations}</h3><div className="calculus-operation-grid">{operations.map((operation) => <button aria-pressed={operation.id === props.request.operationId} className={operation.id === props.request.operationId ? "is-active" : ""} key={operation.id} type="button" onClick={() => props.onOperationChange(operation.id)}><b>{operation.symbol}</b><span>{operation.label}</span></button>)}</div><ParameterFields {...props} /></section>;
}

function ParameterFields(props: CalculusOperationPanelProps) {
  const operation = props.request.operationId;
  if (operation === CALCULUS_OPERATION_IDS.indefiniteIntegral) return null;
  const showsBounds = operation === CALCULUS_OPERATION_IDS.integral || operation === CALCULUS_OPERATION_IDS.summation;
  const evaluationLabel = createCalculusVariableNotation(props.request.operationVariable).evaluationLabel;
  return <div className="calculus-parameter-grid"><div className="calculus-parameter-inputs">{!showsBounds && <NumberField isEquation label={evaluationLabel} name="xValue" value={props.request.xValue} onChange={props.onNumberChange} />}{showsBounds && <><NumberField label={UI_COPY.calculusLowerBound} name="lowerBound" value={props.request.lowerBound} onChange={props.onNumberChange} /><NumberField label={UI_COPY.calculusUpperBound} name="upperBound" value={props.request.upperBound} onChange={props.onNumberChange} /></>}{operation === CALCULUS_OPERATION_IDS.difference && <NumberField label={UI_COPY.calculusStep} name="step" value={props.request.step} onChange={props.onNumberChange} />}</div><CalculusInlineResult analysis={props.analysis} /></div>;
}

function NumberField(props: { readonly isEquation?: boolean; readonly label: string; readonly name: NumericKey; readonly value: number; readonly onChange: CalculusOperationPanelProps["onNumberChange"] }) {
  return <label className={props.isEquation ? "is-equation" : undefined}><span>{props.label}</span><input aria-label={props.label} type="number" value={props.value} onChange={(event) => props.onChange(props.name, Number(event.target.value))} /></label>;
}
