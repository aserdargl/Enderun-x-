import { UI_COPY } from "../../domain/constants/uiCopy";
import type { CalculusAnalysis } from "../../domain/entities/CalculusAnalysis";
import type { Result } from "../../shared/Result";
import type { CalculusRequest } from "../../domain/entities/CalculusRequest";
import { buildCalculusOperationEquation } from "../services/CalculusOperationEquationBuilder";
import { CalculusMathDisplay } from "./CalculusMathDisplay";

interface CalculusOperationSolutionProps {
  readonly analysis: Result<CalculusAnalysis>;
  readonly request: CalculusRequest;
}

/** Renders the selected operation equation followed by its solution. */
export function CalculusOperationSolution(props: CalculusOperationSolutionProps) {
  const solution = props.analysis.isSuccess ? props.analysis.value.symbolicResult : "—";
  const equation = buildCalculusOperationEquation(props.request, solution);
  return <div className="calculus-operation-solution"><span>{UI_COPY.calculusOperationSolution}</span><CalculusMathDisplay label={UI_COPY.calculusOperationSolution} latex={equation} /></div>;
}
