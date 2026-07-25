import { UI_COPY } from "../../domain/constants/uiCopy";
import type { CalculusAnalysis } from "../../domain/entities/CalculusAnalysis";
import type { Result } from "../../shared/Result";
import { formatCalculusValue } from "../services/CalculusValueFormatter";

interface CalculusInlineResultProps { readonly analysis: Result<CalculusAnalysis>; }

/** Renders the numerical result directly across from the operation inputs. */
export function CalculusInlineResult(props: CalculusInlineResultProps) {
  const result = props.analysis.isSuccess ? props.analysis.value.value : null;
  const value = result === null ? "—" : formatCalculusValue(result);
  return <output className="calculus-inline-result"><span>{UI_COPY.calculusResult} =</span><strong>{value}</strong></output>;
}
