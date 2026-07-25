import type { ICalculusService } from "../../domain/services/ICalculusService";
import type { ICalculusVariableDetector } from "../../domain/services/ICalculusVariableDetector";

export interface CalculusDependencies {
  readonly service: ICalculusService;
  readonly variableDetector: ICalculusVariableDetector;
}

