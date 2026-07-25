import { VECTOR_MECHANICS_CANVAS } from "../constants/vectorMechanicsConstants";
import type { VectorMechanicsPlotModel } from "../models/VectorMechanicsPlotModel";

interface VectorMechanicsCoordinateGridProps {
  readonly plot: VectorMechanicsPlotModel;
}

/** Renders force coordinates with the shared mathematical vector-grid language. */
export function VectorMechanicsCoordinateGrid(props: VectorMechanicsCoordinateGridProps) {
  return <g className="force-coordinate-grid"><g>{props.plot.majorValues.map((value) => renderGridPair(value, props.plot.scale))}</g>{renderAxes()}{renderAxisLabels()}</g>;
}

function renderGridPair(value: number, scale: number) {
  const canvas = VECTOR_MECHANICS_CANVAS;
  const x = canvas.center + value * scale;
  const y = canvas.center - value * scale;
  return <g key={value}><line className="vector-grid-line" x1={x} x2={x} y1="0" y2={canvas.size} /><line className="vector-grid-line" x1="0" x2={canvas.size} y1={y} y2={y} />{renderTickLabels(value, x, y)}</g>;
}

function renderTickLabels(value: number, x: number, y: number) {
  const canvas = VECTOR_MECHANICS_CANVAS;
  const xLabel = <text className="vector-grid-label x" x={x} y={canvas.center + canvas.tickLabelOffset}>{value}</text>;
  const yLabel = value === 0 ? null : <text className="vector-grid-label y" x={canvas.center - canvas.tickLabelOffset} y={y - canvas.tickBaselineOffset}>{value}</text>;
  return <>{xLabel}{yLabel}</>;
}

function renderAxes() {
  const canvas = VECTOR_MECHANICS_CANVAS;
  return <g className="force-coordinate-axes"><line className="vector-axis axis-x" x1="0" x2={canvas.size} y1={canvas.center} y2={canvas.center} /><line className="vector-axis axis-y" x1={canvas.center} x2={canvas.center} y1="0" y2={canvas.size} /></g>;
}

function renderAxisLabels() {
  const canvas = VECTOR_MECHANICS_CANVAS;
  return <g className="force-axis-labels"><text className="vector-axis-label force-axis-x-label" x={canvas.size - canvas.axisLabelEdge} y={canvas.center - canvas.axisLabelOffset}>Fₓ (N)</text><text className="vector-axis-label" x={canvas.center + canvas.axisLabelOffset} y={canvas.axisLabelEdge}>Fᵧ (N)</text></g>;
}
