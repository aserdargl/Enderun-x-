import type { Vector2 } from "../../domain/entities/Vector2";
import type { Vector3 } from "../../domain/entities/Vector3";
import type { VectorSpaceAnalysis } from "../../domain/entities/VectorSpaceAnalysis";
import { VECTOR_CANVAS, VECTOR_CANVAS_IDS } from "../constants/vectorExplorerConstants";
import type { VectorViewportModel } from "../models/VectorViewportModel";
import { VectorArrowDefinitions } from "./VectorArrowDefinitions";
import { DraggableVectorArrow } from "./DraggableVectorArrow";

interface VectorSpaceCanvasProps {
  readonly vectors: readonly Vector3[];
  readonly target: Vector3;
  readonly coefficients: readonly number[];
  readonly names: readonly string[];
  readonly areCoefficientsEnabled: boolean;
  readonly analysis: VectorSpaceAnalysis;
  readonly viewport: VectorViewportModel;
  readonly onVectorChange: (index: number, value: Vector3) => void;
  readonly onTargetChange: (value: Vector3) => void;
}

/** Renders any supported vector count on an interactive Cartesian plane. */
export function VectorSpaceCanvas(props: VectorSpaceCanvasProps) {
  const canDragTarget = props.vectors.length === 2 && props.analysis.isIndependent && props.areCoefficientsEnabled;
  return <svg id={VECTOR_CANVAS_IDS.twoDimensional} aria-label="Interactive vector-space plane" className="vector-space-canvas vector-space-canvas-2d" role="img" viewBox={`0 0 ${VECTOR_CANVAS.size} ${VECTOR_CANVAS.size}`}><VectorArrowDefinitions count={props.vectors.length} idPrefix="arrow-" />{renderSpan(props)}{renderGrid(props.viewport)}{renderAxes(props.viewport)}{renderScaledVectors(props)}{renderDecomposition(props)}{props.vectors.map((vector, index) => <DraggableVectorArrow key={index} className={`vector-${index}`} label={getName(props.names, index)} markerId={`arrow-vector-${index}`} viewport={props.viewport} value={vector} onChange={(value) => props.onVectorChange(index, value)} />)}<DraggableVectorArrow className="target" label="v" markerId="arrow-target" viewport={props.viewport} value={props.target} isDisabled={!canDragTarget} onChange={props.onTargetChange} /></svg>;
}

function renderSpan(props: VectorSpaceCanvasProps) {
  if (props.analysis.rank === 2) return <rect className="vector-span-plane" height={VECTOR_CANVAS.size} width={VECTOR_CANVAS.size} />;
  if (props.analysis.rank === 0) return <circle className="vector-span-origin" cx={props.viewport.originX} cy={props.viewport.originY} r="7" />;
  const direction = props.vectors.find((vector) => !isZero(vector));
  return direction ? renderSpanLine(direction, props.viewport) : null;
}

function renderSpanLine(direction: Vector3, viewport: VectorViewportModel) {
  const length = Math.hypot(direction.x, direction.y);
  const unit = { x: direction.x / length, y: direction.y / length, z: 0 };
  return renderLine(scale(unit, -viewport.extent * 2), scale(unit, viewport.extent * 2), "vector-span-line", viewport);
}

function renderGrid(viewport: VectorViewportModel) {
  return <g className="vector-grid">{viewport.xGridValues.map((value) => renderVerticalGrid(value, viewport))}{viewport.yGridValues.map((value) => renderHorizontalGrid(value, viewport))}</g>;
}

function renderVerticalGrid(value: number, viewport: VectorViewportModel) {
  const x = viewport.originX + value * viewport.scale;
  const y = clamp(viewport.originY + VECTOR_CANVAS.tickLabelOffset, VECTOR_CANVAS.tickLabelEdge, VECTOR_CANVAS.size - VECTOR_CANVAS.tickLabelEdge);
  return <g key={`x-${value}`}><line className="vector-grid-line" x1={x} x2={x} y1="0" y2={VECTOR_CANVAS.size} /><text className="vector-grid-label x" x={x} y={y}>{formatTick(value)}</text></g>;
}

function renderHorizontalGrid(value: number, viewport: VectorViewportModel) {
  const y = viewport.originY - value * viewport.scale;
  const x = clamp(viewport.originX - VECTOR_CANVAS.tickLabelOffset, VECTOR_CANVAS.tickLabelEdge, VECTOR_CANVAS.size - VECTOR_CANVAS.tickLabelEdge);
  return <g key={`y-${value}`}><line className="vector-grid-line" x1="0" x2={VECTOR_CANVAS.size} y1={y} y2={y} />{value !== 0 && <text className="vector-grid-label y" x={x} y={y - 4}>{formatTick(value)}</text>}</g>;
}

function renderAxes(viewport: VectorViewportModel) {
  return <g><line className="vector-axis" x1="0" x2={VECTOR_CANVAS.size} y1={viewport.originY} y2={viewport.originY} /><line className="vector-axis" x1={viewport.originX} x2={viewport.originX} y1="0" y2={VECTOR_CANVAS.size} /></g>;
}

function renderScaledVectors(props: VectorSpaceCanvasProps) {
  if (!props.areCoefficientsEnabled) return null;
  return <g>{props.vectors.map((vector, index) => renderScaledVector(scale(vector, props.coefficients[index] ?? 1), getName(props.names, index), index, props.viewport))}</g>;
}

function renderScaledVector(vector: Vector3, name: string, index: number, viewport: VectorViewportModel) {
  const end = toCanvas(vector, viewport);
  return <g className={`vector-scaled-arrow vector-${index}`} key={index}><line markerEnd={`url(#arrow-vector-${index})`} x1={viewport.originX} x2={end.x} y1={viewport.originY} y2={end.y} /><text x={end.x + 9} y={end.y + 18}>c{toSubscript(index + 1)}{name}</text></g>;
}

function renderDecomposition(props: VectorSpaceCanvasProps) {
  let start: Vector3 = { x: 0, y: 0, z: 0 };
  return <g>{props.vectors.map((vector, index) => {
    const coefficient = props.areCoefficientsEnabled ? props.coefficients[index] ?? 1 : 1;
    const end = add(start, scale(vector, coefficient));
    const line = <g key={index}>{renderLine(start, end, "vector-decomposition", props.viewport)}</g>;
    start = end;
    return line;
  })}</g>;
}

function renderLine(start: Vector3, end: Vector3, className: string, viewport: VectorViewportModel) {
  const first = toCanvas(start, viewport);
  const second = toCanvas(end, viewport);
  return <line className={className} x1={first.x} x2={second.x} y1={first.y} y2={second.y} />;
}

function toCanvas(vector: Vector3, viewport: VectorViewportModel): Vector2 {
  return { x: viewport.originX + vector.x * viewport.scale, y: viewport.originY - vector.y * viewport.scale };
}

function formatTick(value: number): string {
  const decimals = Math.abs(value) >= 10 ? 0 : Math.abs(value) >= 1 ? 1 : 2;
  return String(Number(value.toFixed(decimals)));
}

function clamp(value: number, minimum: number, maximum: number): number {
  return Math.min(maximum, Math.max(minimum, value));
}

function scale(vector: Vector3, scalar: number): Vector3 {
  return { x: vector.x * scalar, y: vector.y * scalar, z: vector.z * scalar };
}

function add(first: Vector3, second: Vector3): Vector3 {
  return { x: first.x + second.x, y: first.y + second.y, z: first.z + second.z };
}

function isZero(vector: Vector3): boolean {
  return vector.x === 0 && vector.y === 0;
}

function toSubscript(value: number): string {
  return String(value).replace(/\d/g, (digit) => "₀₁₂₃₄₅₆₇₈₉"[Number(digit)]);
}

function getName(names: readonly string[], index: number): string {
  return names[index] || `b${toSubscript(index + 1)}`;
}
