export interface CalculusPlotPoint {
  readonly x: number;
  readonly y: number;
}

export interface CalculusAnalysis {
  readonly value: number | null;
  readonly symbolicResult: string;
  readonly functionPoints: readonly CalculusPlotPoint[];
  readonly resultPoints: readonly CalculusPlotPoint[];
}
