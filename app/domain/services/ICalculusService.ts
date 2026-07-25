import type { CalculusAnalysis } from "../entities/CalculusAnalysis";
import type { CalculusRequest } from "../entities/CalculusRequest";
import type { Result } from "../../shared/Result";

export interface ICalculusService {
  /** Calculates the selected operation and graph series. */
  analyze(request: CalculusRequest): Result<CalculusAnalysis>;
}

