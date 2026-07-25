"use client";

import type { Vector2 } from "../../domain/entities/Vector2";
import type { Vector3 } from "../../domain/entities/Vector3";
import { VECTOR_3D_ROTATION, VECTOR_CANVAS, VECTOR_CANVAS_IDS } from "../constants/vectorExplorerConstants";
import type { VectorViewportModel } from "../models/VectorViewportModel";
import type { VectorSpanWireframeModel } from "../models/VectorSpanWireframeModel";
import { useVisualizationRotation } from "../visualization/hooks/useVisualizationRotation";
import type { VisualizationRotation } from "../visualization/models/VisualizationRotation";
import { visualizationProjectionService } from "../visualization/services/visualizationComposition";
import { VectorArrowDefinitions } from "./VectorArrowDefinitions";
import { VectorRotationSurface } from "./VectorRotationSurface";

interface VectorSpaceCanvas3DProps {
  readonly vectors: readonly Vector3[];
  readonly target: Vector3;
  readonly coefficients: readonly number[];
  readonly names: readonly string[];
  readonly areCoefficientsEnabled: boolean;
  readonly spanWireframe: VectorSpanWireframeModel;
  readonly viewport: VectorViewportModel;
}

/** Renders a rotatable orthographic 3D vector-space view. */
export function VectorSpaceCanvas3D(props: VectorSpaceCanvas3DProps) {
  const rotation = useVisualizationRotation(VECTOR_3D_ROTATION);
  return <svg id={VECTOR_CANVAS_IDS.threeDimensional} aria-label="Rotatable 3D vector space" className="vector-space-canvas vector-space-canvas-3d" role="img" viewBox={`0 0 ${VECTOR_CANVAS.size} ${VECTOR_CANVAS.size}`} onPointerDown={rotation.onPointerDown} onPointerMove={rotation.onPointerMove} onPointerUp={rotation.onPointerEnd} onPointerCancel={rotation.onPointerEnd}><VectorArrowDefinitions count={props.vectors.length} idPrefix="arrow-3d-" /><VectorRotationSurface size={VECTOR_CANVAS.size} />{renderSpanWireframe(props.spanWireframe, rotation.rotation, props.viewport)}{renderReferenceGrid(props.spanWireframe, rotation.rotation, props.viewport)}{renderAxes(rotation.rotation, props.viewport)}{renderScaledVectors(props, rotation.rotation)}{renderDecomposition(props, rotation.rotation)}{props.vectors.map((vector, index) => renderArrow(vector, `vector-${index}`, getName(props.names, index), rotation.rotation, `arrow-3d-vector-${index}`, props.viewport))}{renderArrow(props.target, "target", "v", rotation.rotation, "arrow-3d-target", props.viewport)}</svg>;
}

function renderSpanWireframe(wireframe: VectorSpanWireframeModel, rotation: VisualizationRotation, viewport: VectorViewportModel) {
  if (wireframe.lines.length === 0) return null;
  return <g className="vector-span-wireframe">{wireframe.lines.map((line, index) =>
    <g key={index}>{renderProjectedLine(line.start, line.end, "vector-span-wireframe-line", rotation, viewport)}</g>,
  )}</g>;
}

function renderReferenceGrid(wireframe: VectorSpanWireframeModel, rotation: VisualizationRotation, viewport: VectorViewportModel) {
  if (wireframe.lines.length > 0) return null;
  const extent = viewport.extent;
  return <g>{viewport.gridValues.map((value) => <g key={value}>{renderProjectedLine({ x: value, y: -extent, z: 0 }, { x: value, y: extent, z: 0 }, "vector-grid-line", rotation, viewport)}{renderProjectedLine({ x: -extent, y: value, z: 0 }, { x: extent, y: value, z: 0 }, "vector-grid-line", rotation, viewport)}</g>)}</g>;
}

function renderAxes(rotation: VisualizationRotation, viewport: VectorViewportModel) {
  const origin = { x: 0, y: 0, z: 0 };
  const extent = viewport.extent * VECTOR_CANVAS.axisExtentRatio;
  return <g className="vector-3d-axes">{renderProjectedLine(origin, { x: extent, y: 0, z: 0 }, "axis-x", rotation, viewport)}{renderProjectedLine(origin, { x: 0, y: extent, z: 0 }, "axis-y", rotation, viewport)}{renderProjectedLine(origin, { x: 0, y: 0, z: extent }, "axis-z", rotation, viewport)}{renderAxisLabel("x", { x: extent, y: 0, z: 0 }, rotation, viewport)}{renderAxisLabel("y", { x: 0, y: extent, z: 0 }, rotation, viewport)}{renderAxisLabel("z", { x: 0, y: 0, z: extent }, rotation, viewport)}</g>;
}

function renderScaledVectors(props: VectorSpaceCanvas3DProps, rotation: VisualizationRotation) {
  if (!props.areCoefficientsEnabled) return null;
  return <g>{props.vectors.map((vector, index) => renderArrow(scale(vector, props.coefficients[index] ?? 1), `vector-scaled-arrow vector-${index}`, `c${toSubscript(index + 1)}${getName(props.names, index)}`, rotation, `arrow-3d-vector-${index}`, props.viewport))}</g>;
}

function renderDecomposition(props: VectorSpaceCanvas3DProps, rotation: VisualizationRotation) {
  let start: Vector3 = { x: 0, y: 0, z: 0 };
  return <g>{props.vectors.map((vector, index) => {
    const coefficient = props.areCoefficientsEnabled ? props.coefficients[index] ?? 1 : 1;
    const end = add(start, scale(vector, coefficient));
    const line = <g key={index}>{renderProjectedLine(start, end, "vector-decomposition", rotation, props.viewport)}</g>;
    start = end;
    return line;
  })}</g>;
}

function renderArrow(vector: Vector3, className: string, label: string, rotation: VisualizationRotation, markerId: string, viewport: VectorViewportModel) {
  const end = project(vector, rotation, viewport);
  return <g className={`vector-arrow ${className}`} key={label}><line markerEnd={`url(#${markerId})`} x1={viewport.originX} x2={end.x} y1={viewport.originY} y2={end.y} /><text x={end.x + 9} y={end.y - 9}>{label}</text></g>;
}

function renderProjectedLine(start: Vector3, end: Vector3, className: string, rotation: VisualizationRotation, viewport: VectorViewportModel) {
  const first = project(start, rotation, viewport);
  const second = project(end, rotation, viewport);
  return <line className={className} x1={first.x} x2={second.x} y1={first.y} y2={second.y} />;
}

function renderAxisLabel(label: string, position: Vector3, rotation: VisualizationRotation, viewport: VectorViewportModel) {
  const point = project(position, rotation, viewport);
  return <text className="vector-axis-label" key={label} x={point.x + 6} y={point.y - 6}>{label}</text>;
}

function project(vector: Vector3, rotation: VisualizationRotation, viewport: VectorViewportModel): Vector2 {
  return visualizationProjectionService.project(vector, rotation, viewport);
}

function scale(vector: Vector3, scalar: number): Vector3 {
  return { x: vector.x * scalar, y: vector.y * scalar, z: vector.z * scalar };
}

function add(first: Vector3, second: Vector3): Vector3 {
  return { x: first.x + second.x, y: first.y + second.y, z: first.z + second.z };
}

function toSubscript(value: number): string {
  return String(value).replace(/\d/g, (digit) => "₀₁₂₃₄₅₆₇₈₉"[Number(digit)]);
}

function getName(names: readonly string[], index: number): string {
  return names[index] || `b${toSubscript(index + 1)}`;
}
