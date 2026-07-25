"use client";

import { UI_COPY } from "../../domain/constants/uiCopy";
import type { VectorDimension } from "../../domain/entities/VectorDimension";
import type { Vector3 } from "../../domain/entities/Vector3";
import type { VectorMechanicsAnalysis } from "../../domain/entities/VectorMechanicsAnalysis";
import { VECTOR_ARROW_MARKER } from "../constants/vectorExplorerConstants";
import { VECTOR_MECHANICS_CANVAS, VECTOR_MECHANICS_FORCE_LABELS, VECTOR_MECHANICS_MARKER_IDS } from "../constants/vectorMechanicsConstants";
import { useVectorCanvasRotation } from "../hooks/useVectorCanvasRotation";
import type { VectorCanvasRotation } from "../models/VectorCanvasRotation";
import { vector3ProjectionService } from "../services/vectorCanvasComposition";
import { vectorMechanicsPlotService } from "../services/vectorMechanicsComposition";
import { VectorMechanicsCoordinateGrid } from "./VectorMechanicsCoordinateGrid";
import { VectorMechanicsCoordinateGrid3D } from "./VectorMechanicsCoordinateGrid3D";
import { VectorRotationSurface } from "./VectorRotationSurface";

interface VectorMechanicsCanvasProps {
  readonly analysis: VectorMechanicsAnalysis;
  readonly dimension: VectorDimension;
  readonly forces: readonly Vector3[];
}

/** Draws applied force vectors and their resultant on a 2D or 3D coordinate graph. */
export function VectorMechanicsCanvas(props: VectorMechanicsCanvasProps) {
  const plot = vectorMechanicsPlotService.create([...props.forces, props.analysis.resultant], props.dimension);
  const rotation = useVectorCanvasRotation(props.dimension === 3);
  const canvas = VECTOR_MECHANICS_CANVAS;
  const canvasClass = `vector-space-canvas force-vector-canvas${props.dimension === 3 ? " vector-space-canvas-3d" : ""}`;
  return <section className="vector-mechanics-canvas" data-graph-surface="true"><header><h3>{UI_COPY.forceVectorGraph}</h3><small>{props.dimension === 3 ? UI_COPY.forceDiagram3dHint : UI_COPY.forceDiagramHint}</small></header><svg aria-label={UI_COPY.forceVectorGraph} className={canvasClass} role="img" viewBox={`0 0 ${canvas.size} ${canvas.size}`} onPointerDown={rotation.onPointerDown} onPointerMove={rotation.onPointerMove} onPointerUp={rotation.onPointerEnd} onPointerCancel={rotation.onPointerEnd}><ArrowMarkers />{props.dimension === 3 && <VectorRotationSurface size={canvas.size} />}{props.dimension === 3 ? <VectorMechanicsCoordinateGrid3D plot={plot} rotation={rotation.rotation} /> : <VectorMechanicsCoordinateGrid plot={plot} />}{props.forces.map((force, index) => <ForceArrow dimension={props.dimension} force={force} index={index} key={index} rotation={rotation.rotation} scale={plot.scale} />)}<ResultantArrow dimension={props.dimension} force={props.analysis.resultant} rotation={rotation.rotation} scale={plot.scale} /></svg></section>;
}

function ArrowMarkers() {
  const marker = VECTOR_ARROW_MARKER;
  return <defs>{VECTOR_MECHANICS_MARKER_IDS.forces.map((id) => <marker id={id} key={id} markerHeight={marker.height} markerWidth={marker.width} orient="auto" refX={marker.refX} refY={marker.refY}><path d={marker.path} /></marker>)}<marker id={VECTOR_MECHANICS_MARKER_IDS.resultant} markerHeight={marker.height} markerWidth={marker.width} orient="auto" refX={marker.refX} refY={marker.refY}><path d={marker.path} /></marker></defs>;
}

function ForceArrow(props: { readonly dimension: VectorDimension; readonly force: Vector3; readonly index: number; readonly rotation: VectorCanvasRotation; readonly scale: number }) {
  const label = VECTOR_MECHANICS_FORCE_LABELS[props.index];
  const markerId = VECTOR_MECHANICS_MARKER_IDS.forces[props.index];
  return <Arrow className={`applied-force force-${props.index + 1}`} dimension={props.dimension} force={props.force} label={label} markerId={markerId} rotation={props.rotation} scale={props.scale} />;
}

function ResultantArrow(props: { readonly dimension: VectorDimension; readonly force: Vector3; readonly rotation: VectorCanvasRotation; readonly scale: number }) {
  return <Arrow className="resultant-force" dimension={props.dimension} force={props.force} label="R" markerId={VECTOR_MECHANICS_MARKER_IDS.resultant} rotation={props.rotation} scale={props.scale} />;
}

function Arrow(props: { readonly className: string; readonly dimension: VectorDimension; readonly force: Vector3; readonly label: string; readonly markerId: string; readonly rotation: VectorCanvasRotation; readonly scale: number }) {
  const end = projectForce(props.force, props.dimension, props.rotation, props.scale);
  const center = VECTOR_MECHANICS_CANVAS.center;
  const isLeft = end.x < center;
  const offset = VECTOR_MECHANICS_CANVAS.arrowLabelOffset;
  const labelX = end.x + (isLeft ? -offset : offset);
  return <g className={props.className}><line markerEnd={`url(#${props.markerId})`} x1={center} x2={end.x} y1={center} y2={end.y} /><text textAnchor={isLeft ? "end" : "start"} x={labelX} y={end.y - offset}>{props.label}</text></g>;
}

function projectForce(force: Vector3, dimension: VectorDimension, rotation: VectorCanvasRotation, scale: number) {
  if (dimension === 2) return vectorMechanicsPlotService.project2D(force, scale);
  const canvas = VECTOR_MECHANICS_CANVAS;
  return vector3ProjectionService.project(force, rotation, { originX: canvas.center, originY: canvas.center, scale });
}
