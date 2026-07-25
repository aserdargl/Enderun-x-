import { forwardRef, useEffect, useRef, type FormEvent, type ForwardedRef } from "react";
import type { MathfieldElement } from "mathlive";
import { UI_COPY } from "../../domain/constants/uiCopy";
import { convertCalculusExpression } from "../services/CalculusExpressionConverter";
import { useMathLiveReady } from "../hooks/useMathLiveReady";

interface CalculusMathInputProps {
  readonly latex: string;
  readonly onChange: (latex: string, expression: string) => void;
}

/** Renders the directly editable mathematical notation field. */
export const CalculusMathInput = forwardRef<MathfieldElement, CalculusMathInputProps>(function CalculusMathInput(props, forwardedRef) {
  const fieldRef = useRef<MathfieldElement | null>(null);
  const isReady = useMathLiveReady();
  useEffect(() => synchronizeValue(fieldRef.current, props.latex), [props.latex]);
  const assignField = (field: MathfieldElement | null) => configureField(field, fieldRef, forwardedRef);
  const handleInput = (event: FormEvent<MathfieldElement>) => publishValue(event.currentTarget, props.onChange);
  if (!isReady) return <div aria-label={UI_COPY.calculusExpression} className="calculus-math-field">{props.latex}</div>;
  return <math-field aria-label={UI_COPY.calculusExpression} className="calculus-math-field" ref={assignField} onInput={handleInput}>{props.latex}</math-field>;
});

function configureField(field: MathfieldElement | null, localRef: React.MutableRefObject<MathfieldElement | null>, forwardedRef: ForwardedRef<MathfieldElement>): void {
  localRef.current = field;
  assignForwardedRef(forwardedRef, field);
  if (!field) return;
  field.smartFence = true;
  field.smartSuperscript = true;
  field.mathVirtualKeyboardPolicy = "auto";
}

function assignForwardedRef(ref: ForwardedRef<MathfieldElement>, field: MathfieldElement | null): void {
  if (typeof ref === "function") ref(field);
  else if (ref) ref.current = field;
}

function synchronizeValue(field: MathfieldElement | null, latex: string): void {
  if (!field || typeof field.setValue !== "function" || field.value === latex) return;
  field.setValue(latex, { silenceNotifications: true });
}

function publishValue(field: MathfieldElement, onChange: CalculusMathInputProps["onChange"]): void {
  onChange(field.value, convertCalculusExpression(field.getValue("ascii-math")));
}
