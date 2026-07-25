import { useRef } from "react";
import type { MathfieldElement } from "mathlive";
import { UI_COPY } from "../../domain/constants/uiCopy";
import { CALCULUS_PRESETS } from "../constants/calculusUiConstants";
import { convertCalculusExpression } from "../services/CalculusExpressionConverter";
import { createCalculusVariableNotation } from "../services/CalculusVariableNotation";
import { CalculusMathInput } from "./CalculusMathInput";

interface CalculusExpressionEditorProps {
  readonly latexExpression: string;
  readonly operationVariable: string;
  readonly onChange: (latex: string, expression: string) => void;
}

/** Renders the function entry, examples, and compact scientific keypad. */
export function CalculusExpressionEditor(props: CalculusExpressionEditorProps) {
  const fieldRef = useRef<MathfieldElement | null>(null);
  const insert = (latex: string) => insertAtSelection(fieldRef.current, latex, props.onChange);
  const keypad = createCalculusVariableNotation(props.operationVariable).keypad;
  return <section className="calculus-expression-card"><label>{UI_COPY.calculusExpression}</label><div className="calculus-expression-row"><CalculusMathInput latex={props.latexExpression} onChange={props.onChange} ref={fieldRef} /></div><small>{UI_COPY.calculusExpressionHint}</small><PresetRow onChange={props.onChange} /><div className="calculus-keypad">{keypad.map((key) => <button aria-label={key.label} key={key.label} type="button" onClick={() => insert(key.latex)}>{key.label}</button>)}</div></section>;
}

function PresetRow(props: Pick<CalculusExpressionEditorProps, "onChange">) {
  return <div className="calculus-presets"><span>{UI_COPY.calculusPresets}</span>{CALCULUS_PRESETS.map((preset) => <button key={preset.label} type="button" onClick={() => props.onChange(preset.latex, preset.expression)}>{preset.label}</button>)}</div>;
}

function insertAtSelection(field: MathfieldElement | null, latex: string, onChange: CalculusExpressionEditorProps["onChange"]): void {
  if (!field || typeof field.insert !== "function") return;
  field.insert(latex, { focus: true, insertionMode: "replaceSelection" });
  onChange(field.value, convertCalculusExpression(field.getValue("ascii-math")));
}
