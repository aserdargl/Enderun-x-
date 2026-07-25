import { useId, useState } from "react";
import { CALCULUS_NUMERICS, CALCULUS_OPERATION_IDS } from "../../domain/constants/calculusConstants";
import { UI_COPY } from "../../domain/constants/uiCopy";
import type { CalculusAnalysis, CalculusPlotPoint } from "../../domain/entities/CalculusAnalysis";
import type { CalculusRequest } from "../../domain/entities/CalculusRequest";
import { CALCULUS_GRAPH, CALCULUS_GRAPH_INTERACTION } from "../constants/calculusUiConstants";
import { createCalculusEvaluationPoint } from "../services/CalculusEvaluationPoint";
import { createCalculusVariableNotation } from "../services/CalculusVariableNotation";
import { VisualizationSurface } from "../visualization/components/VisualizationSurface";
import { useVisualizationRange } from "../visualization/hooks/useVisualizationRange";

interface CalculusGraphProps {
  readonly analysis?: CalculusAnalysis;
  readonly request: CalculusRequest;
  readonly onRangeChange: (key: "rangeMinimum" | "rangeMaximum", value: number) => void;
  readonly onViewportChange: (minimum: number, maximum: number) => void;
  readonly onReset: () => void;
  readonly onZoom: (factor: number) => void;
}

interface GraphScale { readonly yMinimum: number; readonly yMaximum: number; }
interface TracePoint { readonly x: number; readonly y: number; readonly screenX: number; readonly screenY: number; }

/** Renders an interactive, shared-rule Cartesian Calculus graph. */
export function CalculusGraph(props: CalculusGraphProps) {
  const [trace, setTrace] = useState<TracePoint | null>(null);
  const [showsIntegralArea, setShowsIntegralArea] = useState(true);
  const scale = createScale(props.analysis);
  const evaluationPoint = createCalculusEvaluationPoint(props.request, props.analysis);
  const viewport = useVisualizationRange(createViewportConfiguration(props.request), props.onViewportChange);
  const traceMove = (event: React.PointerEvent<SVGSVGElement>) => updateTrace(event, props, scale, viewport.onPointerMove, setTrace);
  return <VisualizationSurface className="calculus-graph-card"><GraphHeader {...props} evaluationPoint={evaluationPoint} showsIntegralArea={showsIntegralArea} onIntegralAreaToggle={() => setShowsIntegralArea((current) => !current)} /><div className="calculus-graph-stage"><svg aria-label={UI_COPY.calculusGraph} className={viewport.isPanning ? "is-panning" : undefined} viewBox={`0 0 ${CALCULUS_GRAPH.width} ${CALCULUS_GRAPH.height}`} onPointerDown={viewport.onPointerDown} onPointerMove={traceMove} onPointerUp={viewport.onPointerEnd} onPointerCancel={viewport.onPointerEnd} onPointerLeave={() => setTrace(null)} onWheel={viewport.onWheel}><GraphGrid request={props.request} scale={scale} /><GraphCurves analysis={props.analysis} evaluationPoint={evaluationPoint} request={props.request} scale={scale} showsIntegralArea={showsIntegralArea} /><TraceOverlay trace={trace} variable={props.request.operationVariable} /></svg></div><RangeEditor {...props} /></VisualizationSurface>;
}

function createViewportConfiguration(request: CalculusRequest) {
  const zoom = { minimumSpan: CALCULUS_NUMERICS.minimumRange, maximumWheelDelta: CALCULUS_GRAPH_INTERACTION.maximumWheelDelta, wheelSensitivity: CALCULUS_GRAPH_INTERACTION.wheelSensitivity };
  return { range: { minimum: request.rangeMinimum, maximum: request.rangeMaximum }, viewWidth: CALCULUS_GRAPH.width,
    plotLeft: CALCULUS_GRAPH.left, plotRight: CALCULUS_GRAPH.right, dragButton: CALCULUS_GRAPH_INTERACTION.dragButton, zoom };
}

function updateTrace(event: React.PointerEvent<SVGSVGElement>, props: CalculusGraphProps, scale: GraphScale, moveViewport: (event: React.PointerEvent<SVGSVGElement>) => boolean, setTrace: (trace: TracePoint | null) => void): void {
  if (moveViewport(event)) return setTrace(null);
  setTrace(createTrace(event, props, scale));
}

interface GraphHeaderProps extends CalculusGraphProps {
  readonly evaluationPoint?: CalculusPlotPoint;
  readonly showsIntegralArea: boolean;
  readonly onIntegralAreaToggle: () => void;
}

function GraphHeader(props: GraphHeaderProps) {
  const functionSymbol = createCalculusVariableNotation(props.request.operationVariable).functionSymbol;
  const isDefiniteIntegral = props.request.operationId === CALCULUS_OPERATION_IDS.integral;
  return <header><div><p>{UI_COPY.calculusGraph}</p><div className="calculus-legend"><span><i className="function" />{functionSymbol}</span>{props.analysis && props.analysis.resultPoints.length > 0 && <span><i className="result" />{UI_COPY.calculusResultCurve}</span>}{props.evaluationPoint && <span><i className="evaluation-point" />{UI_COPY.calculusSelectedValue}</span>}{isDefiniteIntegral && props.showsIntegralArea && <IntegralAreaLegend />}</div></div><div className="calculus-graph-actions">{isDefiniteIntegral && <button aria-pressed={props.showsIntegralArea} className="calculus-area-toggle" type="button" onClick={props.onIntegralAreaToggle}>{props.showsIntegralArea ? UI_COPY.calculusHideIntegralArea : UI_COPY.calculusShowIntegralArea}</button>}<button aria-label={UI_COPY.calculusZoomIn} type="button" onClick={() => props.onZoom(CALCULUS_GRAPH.zoomFactor)}>+</button><button aria-label={UI_COPY.calculusZoomOut} type="button" onClick={() => props.onZoom(1 / CALCULUS_GRAPH.zoomFactor)}>−</button><button type="button" onClick={props.onReset}>{UI_COPY.calculusResetView}</button></div></header>;
}

function IntegralAreaLegend() {
  return <><span><i className="integral-positive" />{UI_COPY.calculusPositiveContribution}</span><span><i className="integral-negative" />{UI_COPY.calculusNegativeContribution}</span></>;
}

function GraphGrid(props: { readonly request: CalculusRequest; readonly scale: GraphScale }) {
  const ticks = Array.from({ length: CALCULUS_GRAPH.gridDivisions + 1 }, (_, index) => index);
  return <g className="calculus-grid">{ticks.map((index) => <GridTick axis="x" index={index} key={`x-${index}`} request={props.request} scale={props.scale} />)}{ticks.map((index) => <GridTick axis="y" index={index} key={`y-${index}`} request={props.request} scale={props.scale} />)}<Axes request={props.request} scale={props.scale} /></g>;
}

function GridTick(props: { readonly axis: "x" | "y"; readonly index: number; readonly request: CalculusRequest; readonly scale: GraphScale }) {
  const ratio = props.index / CALCULUS_GRAPH.gridDivisions;
  if (props.axis === "x") return renderXTick(ratio, props.request);
  return renderYTick(ratio, props.scale);
}

function renderXTick(ratio: number, request: CalculusRequest) {
  const x = CALCULUS_GRAPH.left + ratio * plotWidth();
  const value = request.rangeMinimum + ratio * (request.rangeMaximum - request.rangeMinimum);
  return <g key={ratio}><line x1={x} x2={x} y1={CALCULUS_GRAPH.top} y2={plotBottom()} /><text x={x} y={plotBottom() + 24}>{formatTick(value)}</text></g>;
}

function renderYTick(ratio: number, scale: GraphScale) {
  const y = CALCULUS_GRAPH.top + ratio * plotHeight();
  const value = scale.yMaximum - ratio * (scale.yMaximum - scale.yMinimum);
  return <g key={ratio}><line x1={CALCULUS_GRAPH.left} x2={plotRight()} y1={y} y2={y} /><text className="y-label" x={CALCULUS_GRAPH.left - 10} y={y + 4}>{formatTick(value)}</text></g>;
}

function Axes(props: { readonly request: CalculusRequest; readonly scale: GraphScale }) {
  const x = mapX(0, props.request);
  const y = mapY(0, props.scale);
  return <g className="calculus-axes"><line x1={CALCULUS_GRAPH.left} x2={plotRight()} y1={y} y2={y} /><line x1={x} x2={x} y1={CALCULUS_GRAPH.top} y2={plotBottom()} /></g>;
}

function GraphCurves(props: { readonly analysis?: CalculusAnalysis; readonly evaluationPoint?: CalculusPlotPoint; readonly request: CalculusRequest; readonly scale: GraphScale; readonly showsIntegralArea: boolean }) {
  if (!props.analysis) return null;
  const functionPath = createPath(props.analysis.functionPoints, props.request, props.scale);
  const resultPath = createPath(props.analysis.resultPoints, props.request, props.scale);
  const showsArea = props.request.operationId === CALCULUS_OPERATION_IDS.integral && props.showsIntegralArea;
  return <g className="calculus-curves">{showsArea && <IntegralArea points={props.analysis.functionPoints} request={props.request} scale={props.scale} />}<path className="calculus-function-curve" d={functionPath} /><path className="calculus-result-curve" d={resultPath} />{props.evaluationPoint && <EvaluationPoint point={props.evaluationPoint} request={props.request} scale={props.scale} />}</g>;
}

function EvaluationPoint(props: { readonly point: CalculusPlotPoint; readonly request: CalculusRequest; readonly scale: GraphScale }) {
  const x = mapX(props.point.x, props.request);
  const y = mapY(props.point.y, props.scale);
  const labelX = Math.min(x + 10, plotRight() - 100);
  const labelY = Math.max(y - 30, CALCULUS_GRAPH.top + 4);
  const label = `(${formatTick(props.point.x)}, ${formatTick(props.point.y)})`;
  return <g aria-label={`${UI_COPY.calculusSelectedValue} ${label}`} className="calculus-evaluation-point" data-calculus-evaluation-point="true"><circle cx={x} cy={y} r="6" /><g transform={`translate(${labelX} ${labelY})`}><rect width="96" height="24" rx="6" /><text x="8" y="16">{label}</text></g></g>;
}

function IntegralArea(props: { readonly points: readonly CalculusPlotPoint[]; readonly request: CalculusRequest; readonly scale: GraphScale }) {
  const id = useId().replaceAll(":", "");
  const path = createAreaPath(props.points, props.request, props.scale);
  const axisY = mapY(0, props.scale);
  const bounds = createIntegralBounds(props.request);
  return <g aria-hidden="true" className="calculus-integral-area" data-calculus-integral-area="true"><defs><clipPath id={`${id}-bounds`}><rect x={bounds.x} y={CALCULUS_GRAPH.top} width={bounds.width} height={plotHeight()} /></clipPath><clipPath id={`${id}-positive`}><rect x={CALCULUS_GRAPH.left} y={CALCULUS_GRAPH.top} width={plotWidth()} height={axisY - CALCULUS_GRAPH.top} /></clipPath><clipPath id={`${id}-negative`}><rect x={CALCULUS_GRAPH.left} y={axisY} width={plotWidth()} height={plotBottom() - axisY} /></clipPath></defs><g clipPath={`url(#${id}-bounds)`}><path className="calculus-integral-positive" clipPath={`url(#${id}-positive)`} d={path} /><path className="calculus-integral-negative" clipPath={`url(#${id}-negative)`} d={path} /></g></g>;
}

function createAreaPath(points: readonly CalculusPlotPoint[], request: CalculusRequest, scale: GraphScale): string {
  if (points.length === 0) return "";
  const curve = createPath(points, request, scale);
  const firstX = mapX(points[0].x, request).toFixed(2);
  const lastX = mapX(points[points.length - 1].x, request).toFixed(2);
  const axisY = mapY(0, scale).toFixed(2);
  return `${curve} L${lastX},${axisY} L${firstX},${axisY} Z`;
}

function createIntegralBounds(request: CalculusRequest): { readonly x: number; readonly width: number } {
  const lower = Math.max(request.rangeMinimum, Math.min(request.lowerBound, request.upperBound));
  const upper = Math.min(request.rangeMaximum, Math.max(request.lowerBound, request.upperBound));
  const start = mapX(Math.min(Math.max(lower, request.rangeMinimum), request.rangeMaximum), request);
  const end = mapX(Math.min(Math.max(upper, request.rangeMinimum), request.rangeMaximum), request);
  return { x: start, width: Math.max(0, end - start) };
}

function TraceOverlay(props: { readonly trace: TracePoint | null; readonly variable: string }) {
  if (!props.trace) return null;
  const labelX = Math.min(props.trace.screenX + 12, plotRight() - 118);
  return <g className="calculus-trace"><line x1={props.trace.screenX} x2={props.trace.screenX} y1={CALCULUS_GRAPH.top} y2={plotBottom()} /><circle cx={props.trace.screenX} cy={props.trace.screenY} r="5" /><g transform={`translate(${labelX} ${CALCULUS_GRAPH.top + 14})`}><rect width="108" height="42" rx="6" /><text x="8" y="16">{props.variable} = {formatTick(props.trace.x)}</text><text x="8" y="33">f = {formatTick(props.trace.y)}</text></g></g>;
}

function RangeEditor(props: CalculusGraphProps) {
  const rangeLabel = createCalculusVariableNotation(props.request.operationVariable).rangeLabel;
  return <div className="calculus-range-editor"><span>{rangeLabel}</span><label>min <input type="number" value={props.request.rangeMinimum} onChange={(event) => props.onRangeChange("rangeMinimum", Number(event.target.value))} /></label><span>—</span><label>max <input type="number" value={props.request.rangeMaximum} onChange={(event) => props.onRangeChange("rangeMaximum", Number(event.target.value))} /></label></div>;
}

function createScale(analysis?: CalculusAnalysis): GraphScale {
  const values = [...(analysis?.functionPoints ?? []), ...(analysis?.resultPoints ?? [])].map((point) => Math.abs(point.y)).filter(Number.isFinite).sort((a, b) => a - b);
  const percentile = values[Math.floor(values.length * 0.96)] ?? CALCULUS_GRAPH.minimumY;
  const limit = Math.max(CALCULUS_GRAPH.minimumY, percentile * CALCULUS_GRAPH.yHeadroom);
  return { yMinimum: -limit, yMaximum: limit };
}

function createPath(points: readonly CalculusPlotPoint[], request: CalculusRequest, scale: GraphScale): string {
  return points.map((point, index) => `${index === 0 ? "M" : "L"}${mapX(point.x, request).toFixed(2)},${mapY(point.y, scale).toFixed(2)}`).join(" ");
}

function createTrace(event: React.PointerEvent<SVGSVGElement>, props: CalculusGraphProps, scale: GraphScale): TracePoint | null {
  if (!props.analysis) return null;
  const bounds = event.currentTarget.getBoundingClientRect();
  const screenX = (event.clientX - bounds.left) / bounds.width * CALCULUS_GRAPH.width;
  const x = props.request.rangeMinimum + (screenX - CALCULUS_GRAPH.left) / plotWidth() * (props.request.rangeMaximum - props.request.rangeMinimum);
  const point = findNearest(props.analysis.functionPoints, x);
  return point ? { x: point.x, y: point.y, screenX: mapX(point.x, props.request), screenY: mapY(point.y, scale) } : null;
}

function findNearest(points: readonly CalculusPlotPoint[], x: number): CalculusPlotPoint | undefined {
  return points.reduce<CalculusPlotPoint | undefined>((nearest, point) => !nearest || Math.abs(point.x - x) < Math.abs(nearest.x - x) ? point : nearest, undefined);
}

function mapX(value: number, request: CalculusRequest): number { return CALCULUS_GRAPH.left + (value - request.rangeMinimum) / (request.rangeMaximum - request.rangeMinimum) * plotWidth(); }
function mapY(value: number, scale: GraphScale): number { return CALCULUS_GRAPH.top + (scale.yMaximum - value) / (scale.yMaximum - scale.yMinimum) * plotHeight(); }
function formatTick(value: number): string { return Math.abs(value) < 0.000001 ? "0" : Number(value.toPrecision(4)).toString(); }
function plotWidth(): number { return CALCULUS_GRAPH.width - CALCULUS_GRAPH.left - CALCULUS_GRAPH.right; }
function plotHeight(): number { return CALCULUS_GRAPH.height - CALCULUS_GRAPH.top - CALCULUS_GRAPH.bottom; }
function plotRight(): number { return CALCULUS_GRAPH.width - CALCULUS_GRAPH.right; }
function plotBottom(): number { return CALCULUS_GRAPH.height - CALCULUS_GRAPH.bottom; }
