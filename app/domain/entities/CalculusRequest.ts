import type { CalculusOperationId } from "../constants/calculusConstants";
import type { CalculusVariable } from "./CalculusVariable";

export interface CalculusRequest {
  readonly expression: string;
  readonly operationVariable: string;
  readonly variables: readonly CalculusVariable[];
  readonly operationId: CalculusOperationId;
  readonly xValue: number;
  readonly lowerBound: number;
  readonly upperBound: number;
  readonly step: number;
  readonly rangeMinimum: number;
  readonly rangeMaximum: number;
}
