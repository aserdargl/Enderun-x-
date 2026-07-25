import { useId } from "react";
import {
  GRAPH_AXIS_TITLE_INSET,
  GRAPH_COLORS,
  GRAPH_CURRENT_POINT_RADIUS,
  GRAPH_FUTURE_OPACITY,
  GRAPH_LINE_MODES,
  GRAPH_MARGIN_BOTTOM,
  GRAPH_MARGIN_LEFT,
  GRAPH_MARGIN_RIGHT,
  GRAPH_MARGIN_TOP,
  GRAPH_PRIMARY_POINTER_BUTTON,
  GRAPH_STROKE_WIDTHS,
  GRAPH_TICK_BASELINE_OFFSET,
  GRAPH_TICK_LABEL_OFFSET,
  GRAPH_TICK_ZERO_EPSILON,
  GRAPH_VIEW_HEIGHT,
  GRAPH_VIEW_WIDTH,
  GRAPH_X_DIVISIONS,
  GRAPH_Y_DIVISIONS,
  type GraphLineMode,
} from "../../constants/graphConstants";
import type { GraphRenderModel } from "../../models/GraphRenderModel";
import { useVisualizationPan } from "../../visualization/hooks/useVisualizationPan";
import type { VisualizationOffset } from "../../visualization/models/VisualizationOffset";
import { visualizationViewportService } from "../../visualization/services/visualizationComposition";

interface CartesianLineGraphProps {
  readonly ariaLabel: string;
  readonly mode: GraphLineMode;
  readonly model: GraphRenderModel;
  readonly xAxisLabel: string;
  readonly yAxisLabel: string;
}

/** Renders the standard Enderun Cartesian line graph. */
export function CartesianLineGraph(props: CartesianLineGraphProps) {
  const clipPathId = `graph-clip-${useId().replaceAll(":", "")}`;
  const pan = useVisualizationPan({ width: GRAPH_VIEW_WIDTH, height: GRAPH_VIEW_HEIGHT, pointerButton: GRAPH_PRIMARY_POINTER_BUTTON });
  const model = visualizationViewportService.translateGraph(props.model, pan.offset, getPlotWidth(), getPlotHeight());
  return <div className="response-chart-frame">{renderChart(props, model, clipPathId, pan)}</div>;
}

function renderChart(props: CartesianLineGraphProps, model: GraphRenderModel, clipPathId: string, pan: ReturnType<typeof useVisualizationPan>) {
  const className = `response-chart${pan.isPanning ? " is-panning" : ""}`;
  return <svg className={className} viewBox={`0 0 ${GRAPH_VIEW_WIDTH} ${GRAPH_VIEW_HEIGHT}`} preserveAspectRatio="xMidYMid meet" role="img" aria-label={props.ariaLabel}>
    {renderClipPath(clipPathId)}{renderBackground()}{renderGrid(model)}
    {renderAxes(model)}{renderResponse(props, clipPathId, pan.offset)}
    {renderAxisTitles(props.xAxisLabel, props.yAxisLabel)}{renderPanSurface(pan)}
  </svg>;
}

function renderGrid(model: GraphRenderModel) {
  return <>{renderVerticalGrid(model.minimumX, model.maximumX)}{renderHorizontalGrid(model.minimumY, model.maximumY)}</>;
}

function renderResponse(props: CartesianLineGraphProps, clipPathId: string, offset: VisualizationOffset) {
  const transform = `translate(${offset.x} ${offset.y})`;
  const response = props.mode === GRAPH_LINE_MODES.static ? renderStaticCurve(props.model) : renderLiveCurve(props.model);
  return <g className="graph-pannable-content" clipPath={`url(#${clipPathId})`} transform={transform}>{response}</g>;
}

function renderStaticCurve(model: GraphRenderModel) {
  return <polyline className="static-response-curve" fill="none" points={model.fullPath} stroke={GRAPH_COLORS.accent} strokeWidth={GRAPH_STROKE_WIDTHS.curve} />;
}

function renderLiveCurve(model: GraphRenderModel) {
  return <><polyline className="response-curve response-future" fill="none" opacity={GRAPH_FUTURE_OPACITY} points={model.futurePath} stroke={GRAPH_COLORS.future} strokeWidth={GRAPH_STROKE_WIDTHS.curve} /><polyline className="response-curve response-past" fill="none" points={model.pastPath} stroke={GRAPH_COLORS.accent} strokeWidth={GRAPH_STROKE_WIDTHS.curve} />{renderCurrentPoint(model)}</>;
}

function renderCurrentPoint(model: GraphRenderModel) {
  return <circle className="response-current-point" cx={model.currentPoint.x} cy={model.currentPoint.y} fill={GRAPH_COLORS.current} r={GRAPH_CURRENT_POINT_RADIUS} stroke={GRAPH_COLORS.panel} strokeWidth={GRAPH_STROKE_WIDTHS.currentPoint} />;
}

function renderVerticalGrid(minimum: number, maximum: number) {
  return <g className="graph-grid">{createTicks(GRAPH_X_DIVISIONS).map((index) => renderXTick(index, minimum, maximum))}</g>;
}

function renderHorizontalGrid(minimum: number, maximum: number) {
  return <g className="graph-grid">{createTicks(GRAPH_Y_DIVISIONS).map((index) => renderYTick(index, minimum, maximum))}</g>;
}

function renderXTick(index: number, minimum: number, maximum: number) {
  const x = GRAPH_MARGIN_LEFT + index * getPlotWidth() / GRAPH_X_DIVISIONS;
  const value = minimum + index * (maximum - minimum) / GRAPH_X_DIVISIONS;
  return <g key={index}><line stroke={GRAPH_COLORS.grid} strokeWidth={GRAPH_STROKE_WIDTHS.grid} x1={x} y1={GRAPH_MARGIN_TOP} x2={x} y2={getPlotBottom()} /><text fill={GRAPH_COLORS.text} x={x} y={getPlotBottom() + GRAPH_TICK_LABEL_OFFSET}>{formatTick(value)}</text></g>;
}

function renderYTick(index: number, minimum: number, maximum: number) {
  const y = GRAPH_MARGIN_TOP + index * getPlotHeight() / GRAPH_Y_DIVISIONS;
  const value = maximum - index * (maximum - minimum) / GRAPH_Y_DIVISIONS;
  return <g key={index}><line stroke={GRAPH_COLORS.grid} strokeWidth={GRAPH_STROKE_WIDTHS.grid} x1={GRAPH_MARGIN_LEFT} y1={y} x2={getPlotRight()} y2={y} /><text className="y-tick" fill={GRAPH_COLORS.text} x={GRAPH_MARGIN_LEFT - GRAPH_TICK_LABEL_OFFSET} y={y + GRAPH_TICK_BASELINE_OFFSET}>{formatTick(value)}</text></g>;
}

function renderAxes(model: GraphRenderModel) {
  const ratio = model.maximumY / (model.maximumY - model.minimumY);
  const zeroY = GRAPH_MARGIN_TOP + ratio * getPlotHeight();
  return <g className="graph-axes" stroke={GRAPH_COLORS.ink} strokeWidth={GRAPH_STROKE_WIDTHS.axis}><line x1={GRAPH_MARGIN_LEFT} y1={zeroY} x2={getPlotRight()} y2={zeroY} /><line x1={GRAPH_MARGIN_LEFT} y1={GRAPH_MARGIN_TOP} x2={GRAPH_MARGIN_LEFT} y2={getPlotBottom()} /></g>;
}

function renderAxisTitles(xAxisLabel: string, yAxisLabel: string) {
  return <g className="axis-titles" fill={GRAPH_COLORS.ink}><text x={GRAPH_MARGIN_LEFT + getPlotWidth() / 2} y={GRAPH_VIEW_HEIGHT - GRAPH_AXIS_TITLE_INSET}>{xAxisLabel}</text><text transform={`translate(${GRAPH_AXIS_TITLE_INSET} ${GRAPH_MARGIN_TOP + getPlotHeight() / 2}) rotate(-90)`}>{yAxisLabel}</text></g>;
}

function renderClipPath(id: string) {
  return <defs><clipPath id={id}><rect x={GRAPH_MARGIN_LEFT} y={GRAPH_MARGIN_TOP} width={getPlotWidth()} height={getPlotHeight()} /></clipPath></defs>;
}

function renderBackground() {
  return <rect className="graph-background" fill={GRAPH_COLORS.background} x={GRAPH_MARGIN_LEFT} y={GRAPH_MARGIN_TOP} width={getPlotWidth()} height={getPlotHeight()} />;
}

function renderPanSurface(pan: ReturnType<typeof useVisualizationPan>) {
  return <rect className="graph-pan-surface" x={GRAPH_MARGIN_LEFT} y={GRAPH_MARGIN_TOP} width={getPlotWidth()} height={getPlotHeight()} onPointerDown={pan.onPointerDown} onPointerMove={pan.onPointerMove} onPointerUp={pan.onPointerUp} onPointerCancel={pan.onPointerCancel} />;
}

function createTicks(divisions: number): number[] { return Array.from({ length: divisions + 1 }, (_, index) => index); }
function formatTick(value: number): string { return Math.abs(value) < GRAPH_TICK_ZERO_EPSILON ? "0" : value.toFixed(1); }
function getPlotWidth(): number { return GRAPH_VIEW_WIDTH - GRAPH_MARGIN_LEFT - GRAPH_MARGIN_RIGHT; }
function getPlotHeight(): number { return GRAPH_VIEW_HEIGHT - GRAPH_MARGIN_TOP - GRAPH_MARGIN_BOTTOM; }
function getPlotRight(): number { return GRAPH_VIEW_WIDTH - GRAPH_MARGIN_RIGHT; }
function getPlotBottom(): number { return GRAPH_VIEW_HEIGHT - GRAPH_MARGIN_BOTTOM; }
