export const CALCULUS_VARIABLE_MODES = {
  symbolic: "symbolic",
  value: "value",
} as const;

export type CalculusVariableMode = typeof CALCULUS_VARIABLE_MODES[keyof typeof CALCULUS_VARIABLE_MODES];

export interface CalculusVariable {
  readonly name: string;
  readonly mode: CalculusVariableMode;
  readonly value: number;
}

