import { useEffect, useRef } from "react";
import type { MathfieldElement } from "mathlive";
import { CALCULUS_MATH_LOADING_PLACEHOLDER } from "../constants/calculusUiConstants";
import { useMathLiveReady } from "../hooks/useMathLiveReady";

interface CalculusMathDisplayProps { readonly label: string; readonly latex: string; }

/** Renders trusted generated LaTeX as a non-editable mathematical result. */
export function CalculusMathDisplay(props: CalculusMathDisplayProps) {
  const fieldRef = useRef<MathfieldElement | null>(null);
  const isReady = useMathLiveReady();
  useEffect(() => synchronizeDisplay(fieldRef.current, props.latex), [isReady, props.latex]);
  if (!isReady) return <span aria-busy="true" aria-label={props.label} className="calculus-math-loading">{CALCULUS_MATH_LOADING_PLACEHOLDER}</span>;
  return <math-field aria-label={props.label} className="calculus-solution-math-field" ref={fieldRef}>{props.latex}</math-field>;
}

function synchronizeDisplay(field: MathfieldElement | null, latex: string): void {
  if (!field) return;
  field.setAttribute("read-only", "");
  if (field.value !== latex) field.setValue(latex, { silenceNotifications: true });
}
