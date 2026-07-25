import { CALCULUS_OPERATION_IDS } from "../../domain/constants/calculusConstants";
import type { CalculusRequest } from "../../domain/entities/CalculusRequest";
import { CALCULUS_VARIABLE_MODES } from "../../domain/entities/CalculusVariable";

export const CALCULUS_DEFAULT_REQUEST: CalculusRequest = {
  expression: "sin(x) + 0.35*cos(3*x)",
  operationVariable: "x",
  variables: [{ name: "x", mode: CALCULUS_VARIABLE_MODES.value, value: 1 }],
  operationId: CALCULUS_OPERATION_IDS.derivative,
  xValue: 1,
  lowerBound: 0,
  upperBound: 3.1416,
  step: 0.5,
  rangeMinimum: -6,
  rangeMaximum: 6,
};

export const CALCULUS_DEFAULT_LATEX = "\\sin(x)+0.35\\cos(3x)";

export const CALCULUS_MATH_LOADING_PLACEHOLDER = "…";

export const CALCULUS_GRAPH = {
  width: 900,
  height: 470,
  left: 62,
  right: 22,
  top: 24,
  bottom: 48,
  gridDivisions: 8,
  yHeadroom: 1.16,
  minimumY: 1,
  zoomFactor: 0.72,
} as const;

export const CALCULUS_GRAPH_INTERACTION = {
  dragButton: 0,
  maximumWheelDelta: 160,
  wheelSensitivity: 0.0015,
} as const;

export const CALCULUS_PRESETS = [
  { label: "Wave", expression: "sin(x) + 0.35*cos(3*x)", latex: "\\sin(x)+0.35\\cos(3x)" },
  { label: "Polynomial", expression: "x^3 - 4*x", latex: "x^3-4x" },
  { label: "Gaussian", expression: "exp(-x^2)", latex: "e^{-x^2}" },
  { label: "Sinc", expression: "(sin(x))/(x)", latex: "\\frac{\\sin(x)}{x}" },
] as const;
