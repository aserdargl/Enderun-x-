import type { CalculusRequest } from "../entities/CalculusRequest";

export interface ISymbolicCalculusService {
  /** Returns a symbolic representation of the selected calculus operation. */
  analyze(request: CalculusRequest): string;
}

