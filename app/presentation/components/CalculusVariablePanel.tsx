import { useState } from "react";
import { UI_COPY } from "../../domain/constants/uiCopy";
import { CALCULUS_VARIABLE_MODES, type CalculusVariable, type CalculusVariableMode } from "../../domain/entities/CalculusVariable";
import type { CalculusRequest } from "../../domain/entities/CalculusRequest";

interface CalculusVariablePanelProps {
  readonly request: CalculusRequest;
  readonly onOperationVariableChange: (name: string) => void;
  readonly onVariableChange: (name: string, mode: CalculusVariableMode, value: number) => void;
}

/** Renders a compact detected-variable summary and editor for one selected variable. */
export function CalculusVariablePanel(props: CalculusVariablePanelProps) {
  const [preferredName, setPreferredName] = useState("");
  if (props.request.variables.length === 0) return null;
  const selected = findSelectedVariable(props.request.variables, preferredName);
  return <section className="calculus-variable-panel"><h3>{UI_COPY.calculusVariables}: <strong>{variableSummary(props.request.variables)}</strong></h3><div className="calculus-variable-editor"><VariableSelector variables={props.request.variables} value={selected.name} onChange={setPreferredName} /><VariableControls variable={selected} onChange={props.onVariableChange} /><OperationVariableSelector {...props} /></div></section>;
}

function VariableSelector(props: { readonly variables: readonly CalculusVariable[]; readonly value: string; readonly onChange: (name: string) => void }) {
  return <select aria-label={UI_COPY.calculusVariables} value={props.value} onChange={(event) => props.onChange(event.target.value)}>{props.variables.map((item) => <option key={item.name} value={item.name}>{item.name}</option>)}</select>;
}

function VariableControls(props: { readonly variable: CalculusVariable; readonly onChange: CalculusVariablePanelProps["onVariableChange"] }) {
  const updateMode = (mode: CalculusVariableMode) => props.onChange(props.variable.name, mode, props.variable.value);
  return <><div className="calculus-variable-mode"><button aria-pressed={props.variable.mode === CALCULUS_VARIABLE_MODES.symbolic} type="button" onClick={() => updateMode(CALCULUS_VARIABLE_MODES.symbolic)}>{UI_COPY.calculusSymbolic}</button><button aria-pressed={props.variable.mode === CALCULUS_VARIABLE_MODES.value} type="button" onClick={() => updateMode(CALCULUS_VARIABLE_MODES.value)}>{UI_COPY.calculusDirectValue}</button></div>{props.variable.mode === CALCULUS_VARIABLE_MODES.value && <input aria-label={`${props.variable.name} ${UI_COPY.calculusDirectValue}`} type="number" value={props.variable.value} onChange={(event) => props.onChange(props.variable.name, props.variable.mode, Number(event.target.value))} />}</>;
}

function OperationVariableSelector(props: CalculusVariablePanelProps) {
  return <label><span>{UI_COPY.calculusOperationVariable}</span><select value={props.request.operationVariable} onChange={(event) => props.onOperationVariableChange(event.target.value)}>{props.request.variables.map((item) => <option key={item.name} value={item.name}>{item.name}</option>)}</select></label>;
}

function findSelectedVariable(variables: readonly CalculusVariable[], preferredName: string): CalculusVariable {
  return variables.find((item) => item.name === preferredName) ?? variables[0];
}

function variableSummary(variables: readonly CalculusVariable[]): string {
  return variables.map((item) => item.name).join(", ");
}
