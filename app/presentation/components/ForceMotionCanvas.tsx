import type { KeyboardEvent } from "react";
import { UI_COPY } from "../../domain/constants/uiCopy";
import type { ForceMotionAnalysis } from "../../domain/entities/ForceMotionAnalysis";
import type { ForceMotionBody } from "../../domain/entities/ForceMotionBody";
import type { Vector2 } from "../../domain/entities/Vector2";
import { FORCE_APPLICATION_POINTS, FORCE_MOTION_ARROW_MARKER, FORCE_MOTION_CANVAS } from "../constants/forceMotionConstants";
import { FORCE_MOTION_OBJECT_TYPES, type ForceMotionObjectType } from "../models/ForceMotionObjectType";
import type { ForceMotionVisualForce } from "../models/ForceMotionVisualForce";
import { VisualizationSurface } from "../visualization/components/VisualizationSurface";

interface ForceMotionCanvasProps {
  readonly activeForceId: string;
  readonly analysis: ForceMotionAnalysis;
  readonly body: ForceMotionBody;
  readonly forces: readonly ForceMotionVisualForce[];
  readonly objectType: ForceMotionObjectType;
  readonly onApplicationPointChange: (pointId: string) => void;
}

interface ScreenPoint { readonly x: number; readonly y: number; }

/** Draws the moving object and every physical vector in its local frame. */
export function ForceMotionCanvas(props: ForceMotionCanvasProps) {
  const point = getBodyPoint(props.body.position);
  const forceScale = getForceScale(props.forces, props.analysis);
  return <VisualizationSurface className="force-motion-canvas"><header><div><h3>{UI_COPY.forceMotionGraph}</h3><small>{UI_COPY.forceMotionGraphHint} {UI_COPY.forceApplicationPointHint}</small></div><VectorLegend /></header><svg aria-label={UI_COPY.forceMotionGraph} viewBox={`0 0 ${FORCE_MOTION_CANVAS.width} ${FORCE_MOTION_CANVAS.height}`}><MotionMarkers /><MotionGrid position={props.body.position} /><MotionBody {...props} point={point} />{props.forces.map((force, index) => <MotionArrow color={force.color} key={force.id} label={`F${index + 1}`} markerId="motion-applied-arrow" origin={getApplicationScreenPoint(point, force.applicationPointId, props.objectType)} scale={forceScale} vector={force.vector} />)}<MotionArrow className="friction-vector" label="f" markerId="motion-friction-arrow" origin={point} scale={forceScale} vector={props.analysis.friction} /><MotionArrow className="resultant-vector" label="R" markerId="motion-resultant-arrow" origin={point} scale={forceScale} vector={props.analysis.netForce} /><MotionArrow className="velocity-vector" label="v" markerId="motion-velocity-arrow" origin={point} scale={FORCE_MOTION_CANVAS.velocityArrowScale} vector={props.body.velocity} /><MotionArrow className="acceleration-vector" label="a" markerId="motion-acceleration-arrow" origin={point} scale={FORCE_MOTION_CANVAS.velocityArrowScale} vector={props.analysis.acceleration} /></svg></VisualizationSurface>;
}

function MotionMarkers() {
  return <defs><ArrowMarker id="motion-applied-arrow" /><ArrowMarker id="motion-friction-arrow" /><ArrowMarker id="motion-resultant-arrow" /><ArrowMarker id="motion-velocity-arrow" /><ArrowMarker id="motion-acceleration-arrow" /></defs>;
}

function ArrowMarker({ id }: { readonly id: string }) {
  const marker = FORCE_MOTION_ARROW_MARKER;
  return <marker id={id} markerHeight={marker.height} markerWidth={marker.width} orient="auto" refX={marker.refX} refY={marker.refY}><path d={marker.path} fill="context-stroke" /></marker>;
}

function MotionGrid({ position }: { readonly position: Vector2 }) {
  const offsets = getGridOffsets(position);
  return <g className="force-motion-grid">{getGridIndexes().map((index) => <line key={`x-${index}`} x1={offsets.x + index * FORCE_MOTION_CANVAS.gridSize} x2={offsets.x + index * FORCE_MOTION_CANVAS.gridSize} y1="0" y2={FORCE_MOTION_CANVAS.height} />)}{getGridIndexes().map((index) => <line key={`y-${index}`} x1="0" x2={FORCE_MOTION_CANVAS.width} y1={offsets.y + index * FORCE_MOTION_CANVAS.gridSize} y2={offsets.y + index * FORCE_MOTION_CANVAS.gridSize} />)}</g>;
}

function MotionBody(props: ForceMotionCanvasProps & { readonly point: ScreenPoint }) {
  return <g className={`force-motion-body ${props.objectType}`} transform={`translate(${props.point.x} ${props.point.y})`}>{props.objectType === FORCE_MOTION_OBJECT_TYPES.car ? <CarShape /> : <CrateShape />}<ApplicationPoints {...props} /></g>;
}

function ApplicationPoints(props: ForceMotionCanvasProps) {
  const dimensions = getBodyDimensions(props.objectType);
  return <g className="force-application-points">{FORCE_APPLICATION_POINTS.map((point) => <circle aria-label={`${UI_COPY.forceApplicationPointHint} ${point.id}`} className={getPointClass(point.id, props)} cx={point.xRatio * dimensions.width} cy={point.yRatio * dimensions.height} key={point.id} onClick={() => props.onApplicationPointChange(point.id)} onKeyDown={(event) => activatePoint(event, point.id, props.onApplicationPointChange)} r={FORCE_MOTION_CANVAS.applicationPointRadius} role="button" style={getPointStyle(point.id, props.forces)} tabIndex={0} />)}</g>;
}

function getPointClass(pointId: string, props: ForceMotionCanvasProps): string {
  const active = props.forces.find((force) => force.id === props.activeForceId);
  return active?.applicationPointId === pointId ? "force-application-point is-selected" : "force-application-point";
}

function getPointStyle(pointId: string, forces: readonly ForceMotionVisualForce[]) {
  const force = forces.find((item) => item.applicationPointId === pointId);
  return force ? { fill: force.color } : undefined;
}

function activatePoint(event: KeyboardEvent<SVGCircleElement>, pointId: string, onChange: (pointId: string) => void): void {
  if (event.key !== "Enter" && event.key !== " ") return;
  event.preventDefault();
  onChange(pointId);
}

function CarShape() {
  const canvas = FORCE_MOTION_CANVAS;
  return <><rect className="car-chassis" height={canvas.bodyHeight} rx="16" width={canvas.bodyWidth} x={-canvas.bodyWidth / 2} y={-canvas.bodyHeight / 2} /><path className="car-cabin" d="M-14 -20 L24 -16 L32 0 L24 16 L-14 20Z" /><circle cx="25" cy="-18" r="5" /><circle cx="25" cy="18" r="5" /><path className="car-heading" d="M34 0 L22 -8 L22 8Z" /></>;
}

function CrateShape() {
  const size = FORCE_MOTION_CANVAS.bodyHeight;
  return <><rect className="crate-body" height={size} rx="5" width={size} x={-size / 2} y={-size / 2} /><path className="crate-brace" d={`M${-size / 2 + 8} ${-size / 2 + 8} L${size / 2 - 8} ${size / 2 - 8} M${size / 2 - 8} ${-size / 2 + 8} L${-size / 2 + 8} ${size / 2 - 8}`} /></>;
}

function MotionArrow(props: { readonly className?: string; readonly color?: string; readonly label: string; readonly markerId: string; readonly origin: ScreenPoint; readonly scale?: number; readonly vector: Vector2 }) {
  if (magnitude(props.vector) < FORCE_MOTION_CANVAS.minimumVectorMagnitude) return null;
  const end = getArrowEnd(props.origin, props.vector, props.scale);
  const style = props.color ? { stroke: props.color } : undefined;
  return <g className={`force-motion-vector ${props.className ?? "applied-vector"}`}><line markerEnd={`url(#${props.markerId})`} style={style} x1={props.origin.x} x2={end.x} y1={props.origin.y} y2={end.y} /><text style={props.color ? { fill: props.color } : undefined} x={end.x + FORCE_MOTION_CANVAS.forceLabelOffset} y={end.y - FORCE_MOTION_CANVAS.forceLabelOffset}>{props.label}</text></g>;
}

function getArrowEnd(origin: ScreenPoint, vector: Vector2, fixedScale?: number): ScreenPoint {
  const scale = fixedScale ?? FORCE_MOTION_CANVAS.arrowLength;
  return { x: origin.x + vector.x * scale, y: origin.y - vector.y * scale };
}

function getApplicationScreenPoint(origin: ScreenPoint, pointId: string, objectType: ForceMotionObjectType): ScreenPoint {
  const point = FORCE_APPLICATION_POINTS.find((item) => item.id === pointId) ?? FORCE_APPLICATION_POINTS[0];
  const dimensions = getBodyDimensions(objectType);
  return { x: origin.x + point.xRatio * dimensions.width, y: origin.y + point.yRatio * dimensions.height };
}

function getBodyDimensions(objectType: ForceMotionObjectType) {
  const width = objectType === FORCE_MOTION_OBJECT_TYPES.car ? FORCE_MOTION_CANVAS.bodyWidth : FORCE_MOTION_CANVAS.bodyHeight;
  return { height: FORCE_MOTION_CANVAS.bodyHeight, width };
}

function getForceScale(forces: readonly ForceMotionVisualForce[], analysis: ForceMotionAnalysis): number {
  const vectors = [...forces.map((force) => force.vector), analysis.friction, analysis.netForce];
  const maximum = Math.max(FORCE_MOTION_CANVAS.minimumVectorMagnitude, ...vectors.map(magnitude));
  return FORCE_MOTION_CANVAS.arrowLength / maximum;
}

function getBodyPoint(position: Vector2): ScreenPoint {
  const x = clamp(position.x * FORCE_MOTION_CANVAS.metersToPixels, FORCE_MOTION_CANVAS.maximumBodyOffsetX);
  const y = clamp(position.y * FORCE_MOTION_CANVAS.metersToPixels, FORCE_MOTION_CANVAS.maximumBodyOffsetY);
  return { x: FORCE_MOTION_CANVAS.centerX + x, y: FORCE_MOTION_CANVAS.centerY - y };
}

function getGridOffsets(position: Vector2): ScreenPoint {
  const point = getBodyPoint(position);
  const cameraX = position.x * FORCE_MOTION_CANVAS.metersToPixels - (point.x - FORCE_MOTION_CANVAS.centerX);
  const cameraY = position.y * FORCE_MOTION_CANVAS.metersToPixels + (point.y - FORCE_MOTION_CANVAS.centerY);
  return { x: modulo(-cameraX, FORCE_MOTION_CANVAS.gridSize), y: modulo(cameraY, FORCE_MOTION_CANVAS.gridSize) };
}

function getGridIndexes(): readonly number[] {
  const count = Math.ceil(FORCE_MOTION_CANVAS.width / FORCE_MOTION_CANVAS.gridSize) + 2;
  return Array.from({ length: count }, (_, index) => index - 1);
}

function VectorLegend() {
  return <div className="force-motion-legend"><span className="friction">f</span><span className="resultant">R</span><span className="velocity">v</span><span className="acceleration">a</span></div>;
}

function magnitude(vector: Vector2): number {
  return Math.hypot(vector.x, vector.y);
}

function clamp(value: number, limit: number): number {
  return Math.max(-limit, Math.min(limit, value));
}

function modulo(value: number, divisor: number): number {
  return ((value % divisor) + divisor) % divisor;
}
