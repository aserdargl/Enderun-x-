import type { Vector3 } from "../../domain/entities/Vector3";
import { VECTOR_CANVAS } from "../constants/vectorExplorerConstants";
import { VECTOR_MECHANICS_CANVAS } from "../constants/vectorMechanicsConstants";
import type { VectorMechanicsPlotModel } from "../models/VectorMechanicsPlotModel";
import type { VisualizationRotation } from "../visualization/models/VisualizationRotation";
import { visualizationProjectionService } from "../visualization/services/visualizationComposition";

interface VectorMechanicsCoordinateGrid3DProps {
  readonly plot: VectorMechanicsPlotModel;
  readonly rotation: VisualizationRotation;
}

/** Renders the physics grid as the same rotatable 3D plane used in mathematics. */
export function VectorMechanicsCoordinateGrid3D(props: VectorMechanicsCoordinateGrid3DProps) {
  return <g className="force-coordinate-grid force-coordinate-grid-3d">{renderGrid(props)}{renderAxes(props)}</g>;
}

function renderGrid(props: VectorMechanicsCoordinateGrid3DProps) {
  const extent = props.plot.extent;
  return <g>{props.plot.majorValues.map((value) => <g key={value}>{renderLine({ x: value, y: -extent, z: 0 }, { x: value, y: extent, z: 0 }, "vector-grid-line", props)}{renderLine({ x: -extent, y: value, z: 0 }, { x: extent, y: value, z: 0 }, "vector-grid-line", props)}</g>)}</g>;
}

function renderAxes(props: VectorMechanicsCoordinateGrid3DProps) {
  const origin = { x: 0, y: 0, z: 0 };
  const extent = props.plot.extent * VECTOR_CANVAS.axisExtentRatio;
  return <g className="vector-3d-axes force-coordinate-axes">{renderLine(origin, { x: extent, y: 0, z: 0 }, "axis-x", props)}{renderLine(origin, { x: 0, y: extent, z: 0 }, "axis-y", props)}{renderLine(origin, { x: 0, y: 0, z: extent }, "axis-z", props)}{renderLabel("Fₓ", { x: extent, y: 0, z: 0 }, props)}{renderLabel("Fᵧ", { x: 0, y: extent, z: 0 }, props)}{renderLabel("Fz", { x: 0, y: 0, z: extent }, props)}</g>;
}

function renderLine(start: Vector3, end: Vector3, className: string, props: VectorMechanicsCoordinateGrid3DProps) {
  const first = project(start, props);
  const second = project(end, props);
  return <line className={className} x1={first.x} x2={second.x} y1={first.y} y2={second.y} />;
}

function renderLabel(label: string, position: Vector3, props: VectorMechanicsCoordinateGrid3DProps) {
  const point = project(position, props);
  const offset = VECTOR_MECHANICS_CANVAS.axisLabelOffset;
  return <text className="vector-axis-label" key={label} x={point.x + offset} y={point.y - offset}>{label} (N)</text>;
}

function project(vector: Vector3, props: VectorMechanicsCoordinateGrid3DProps) {
  const canvas = VECTOR_MECHANICS_CANVAS;
  return visualizationProjectionService.project(vector, props.rotation, { originX: canvas.center, originY: canvas.center, scale: props.plot.scale });
}
