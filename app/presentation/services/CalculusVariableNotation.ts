import { CALCULUS_OPERATION_IDS, type CalculusOperationId } from "../../domain/constants/calculusConstants";
import { UI_COPY } from "../../domain/constants/uiCopy";

const DEFAULT_VARIABLE = "x";
const VARIABLE_PATTERN = /^[a-z]$/;

export interface CalculusKeypadDefinition { readonly label: string; readonly latex: string; }
export interface CalculusOperationDefinition { readonly id: CalculusOperationId; readonly label: string; readonly symbol: string; }

export interface CalculusVariableNotation {
  readonly capabilitySymbols: readonly string[];
  readonly evaluationLabel: string;
  readonly functionSymbol: string;
  readonly keypad: readonly CalculusKeypadDefinition[];
  readonly operations: readonly CalculusOperationDefinition[];
  readonly rangeLabel: string;
  readonly variable: string;
}

/** Creates every visible Calculus notation from one operation variable. */
export function createCalculusVariableNotation(variable: string): CalculusVariableNotation {
  const normalized = normalizeVariable(variable);
  const operations = createOperations(normalized);
  return {
    capabilitySymbols: operations.map((item) => item.symbol),
    evaluationLabel: `${normalized} =`,
    functionSymbol: `f(${normalized})`,
    keypad: createKeypad(normalized), operations,
    rangeLabel: `${UI_COPY.calculusVisibleRange} (${normalized})`, variable: normalized,
  };
}

function createOperations(variable: string): readonly CalculusOperationDefinition[] {
  return [
    { id: CALCULUS_OPERATION_IDS.value, label: UI_COPY.calculusValue, symbol: `f(${variable})` },
    { id: CALCULUS_OPERATION_IDS.derivative, label: UI_COPY.calculusDerivative, symbol: `d/d${variable}` },
    { id: CALCULUS_OPERATION_IDS.secondDerivative, label: UI_COPY.calculusSecondDerivative, symbol: `d²/d${variable}²` },
    { id: CALCULUS_OPERATION_IDS.integral, label: UI_COPY.calculusIntegral, symbol: "∫ₐᵇ" },
    { id: CALCULUS_OPERATION_IDS.indefiniteIntegral, label: UI_COPY.calculusIndefiniteIntegral, symbol: "∫" },
    { id: CALCULUS_OPERATION_IDS.summation, label: UI_COPY.calculusSummation, symbol: "Σ" },
    { id: CALCULUS_OPERATION_IDS.difference, label: UI_COPY.calculusDifference, symbol: "Δ" },
    { id: CALCULUS_OPERATION_IDS.limit, label: UI_COPY.calculusLimit, symbol: "lim" },
  ];
}

function createKeypad(variable: string): readonly CalculusKeypadDefinition[] {
  return [
    { label: "∫ₐᵇ", latex: `\\int_{#?}^{#?}#0\\,\\mathrm{d}${variable}` },
    { label: "∫", latex: `\\int #0\\,\\mathrm{d}${variable}` },
    { label: `d/d${variable}`, latex: `\\frac{\\mathrm{d}}{\\mathrm{d}${variable}}#0` },
    { label: `d²/d${variable}²`, latex: `\\frac{\\mathrm{d}^2}{\\mathrm{d}${variable}^2}#0` },
    { label: "Σ", latex: `\\sum_{${variable}=#?}^{#?}#0` },
    { label: "lim", latex: `\\lim_{${variable}\\to#?}#0` },
    { label: "Δ", latex: "\\Delta_{#?}#0" },
    ...createCommonKeys(variable),
  ];
}

function createCommonKeys(variable: string): readonly CalculusKeypadDefinition[] {
  return [
    { label: "sin", latex: "\\sin\\left(#0\\right)" }, { label: "cos", latex: "\\cos\\left(#0\\right)" },
    { label: "tan", latex: "\\tan\\left(#0\\right)" }, { label: "√", latex: "\\sqrt{#0}" },
    { label: "ln", latex: "\\ln\\left(#0\\right)" }, { label: `|${variable}|`, latex: "\\left|#0\\right|" },
    { label: "a⁄b", latex: "\\frac{#0}{#?}" }, { label: "π", latex: "\\pi" }, { label: "e", latex: "e" },
    { label: variable, latex: variable }, { label: `${variable}ⁿ`, latex: "^{#0}" },
    { label: "(", latex: "(" }, { label: ")", latex: ")" }, { label: "+", latex: "+" },
    { label: "−", latex: "-" }, { label: "×", latex: "\\cdot" },
  ];
}

function normalizeVariable(variable: string): string {
  return VARIABLE_PATTERN.test(variable) ? variable : DEFAULT_VARIABLE;
}
