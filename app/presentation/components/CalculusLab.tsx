import { UI_COPY } from "../../domain/constants/uiCopy";
import type { ICalculusService } from "../../domain/services/ICalculusService";
import type { ICalculusVariableDetector } from "../../domain/services/ICalculusVariableDetector";
import { CALCULUS_DEFAULT_REQUEST, CALCULUS_GRAPH } from "../constants/calculusUiConstants";
import { EXTERNAL_WINDOW_VARIANTS } from "../constants/externalWindowConstants";
import { useCalculusLab } from "../hooks/useCalculusLab";
import { createCalculusVariableNotation } from "../services/CalculusVariableNotation";
import { CalculusExpressionEditor } from "./CalculusExpressionEditor";
import { CalculusGraph } from "./CalculusGraph";
import { CalculusOperationPanel } from "./CalculusOperationPanel";
import { CalculusOperationSolution } from "./CalculusOperationSolution";
import { CalculusVariablePanel } from "./CalculusVariablePanel";
import { DetachablePanel } from "./DetachablePanel";

interface CalculusLabProps { readonly detector: ICalculusVariableDetector; readonly exportTargetId: string; readonly service: ICalculusService; }

/** Composes the Calculus calculator, operation controls, result, and graph. */
export function CalculusLab(props: CalculusLabProps) {
  const lab = useCalculusLab(props.service, props.detector);
  const analysis = lab.analysis.isSuccess ? lab.analysis.value : undefined;
  const notation = createCalculusVariableNotation(lab.request.operationVariable);
  return <section className="calculus-workspace" id={props.exportTargetId}><div className="calculus-layout"><DetachablePanel floatLabel={UI_COPY.floatCalculusGraph} title={UI_COPY.calculusGraph} variant={EXTERNAL_WINDOW_VARIANTS.calculusGraph}><CalculusGraph analysis={analysis} request={lab.request} onRangeChange={lab.updateNumber} onViewportChange={lab.updateViewportRange} onReset={lab.resetView} onZoom={lab.zoom} /></DetachablePanel><div className="calculus-controls"><DetachablePanel floatLabel={UI_COPY.floatCalculusExpression} title={UI_COPY.calculusExpression} variant={EXTERNAL_WINDOW_VARIANTS.calculusExpression}><CalculusExpressionEditor latexExpression={lab.latexExpression} operationVariable={notation.variable} onChange={lab.updateExpression} /></DetachablePanel><DetachablePanel floatLabel={UI_COPY.floatCalculusOperation} title={UI_COPY.calculusOperations} variant={EXTERNAL_WINDOW_VARIANTS.calculusOperation}><CalculusOperationPanel analysis={lab.analysis} request={lab.request} onOperationChange={lab.updateOperation} onNumberChange={lab.updateNumber} /></DetachablePanel><CalculusVariablePanel request={lab.request} onOperationVariableChange={lab.updateOperationVariable} onVariableChange={lab.updateVariable} /></div></div><footer className="calculus-capabilities">{notation.capabilitySymbols.map((item) => <span key={item}>{item}</span>)}<code>{notation.variable} ∈ [{CALCULUS_DEFAULT_REQUEST.rangeMinimum}, {CALCULUS_DEFAULT_REQUEST.rangeMaximum}] · zoom {CALCULUS_GRAPH.zoomFactor}</code></footer><CalculusOperationSolution analysis={lab.analysis} request={lab.request} /></section>;
}
