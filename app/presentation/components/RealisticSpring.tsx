import {
  SPRING_BACK_WIRE_RATIO,
  SPRING_CENTER_Y,
  SPRING_FRONT_WIRE_RATIO,
  SPRING_GRADIENT_ID,
  SPRING_HIGHLIGHT_RATIO,
  SPRING_MAX_DIAMETER_MM,
  SPRING_MAX_RADIUS,
  SPRING_MAX_STROKE,
  SPRING_MAX_WIRE_MM,
  SPRING_MIN_DIAMETER_MM,
  SPRING_MIN_RADIUS,
  SPRING_MIN_STROKE,
  SPRING_MIN_WIRE_MM,
  SPRING_SHADOW_ID,
  SPRING_VIEWBOX_HEIGHT,
  SPRING_VIEWBOX_WIDTH,
} from "../constants/springVisualConstants";
import { SYSTEM_ORIENTATIONS, type SystemOrientation } from "../../domain/entities/SystemOrientation";
import type { SpringSegment } from "../models/SpringGeometry";
import { createSpringGeometry } from "../services/SpringGeometryService";

interface RealisticSpringProps {
  readonly orientation: SystemOrientation;
  readonly activeCoilCount: number;
  readonly meanCoilDiameterMm: number;
  readonly wireDiameterMm: number;
}

/** Renders a metallic helical spring that stretches to the requested width. */
export function RealisticSpring(props: RealisticSpringProps) {
  const geometry = createSpringGeometry(props.activeCoilCount, getRadius(props.meanCoilDiameterMm));
  const wireWidth = scale(props.wireDiameterMm, SPRING_MIN_WIRE_MM, SPRING_MAX_WIRE_MM, SPRING_MIN_STROKE, SPRING_MAX_STROKE);
  const isVertical = props.orientation === SYSTEM_ORIENTATIONS.vertical;
  const viewBox = isVertical ? `0 0 ${SPRING_VIEWBOX_HEIGHT} ${SPRING_VIEWBOX_WIDTH}` : `0 0 ${SPRING_VIEWBOX_WIDTH} ${SPRING_VIEWBOX_HEIGHT}`;
  return (
    <svg className={`spring ${props.orientation}`} viewBox={viewBox} preserveAspectRatio="none" aria-hidden="true">
      {renderDefinitions()}
      <g transform={isVertical ? `translate(${SPRING_VIEWBOX_HEIGHT} 0) rotate(90)` : undefined}>{renderGeometry(geometry.fullPath, geometry.segments, wireWidth)}</g>
    </svg>
  );
}

function renderDefinitions() {
  return <defs><linearGradient id={SPRING_GRADIENT_ID} gradientUnits="userSpaceOnUse" x1="0" y1="5" x2="0" y2="51"><stop offset="0" stopColor="#27312d" /><stop offset="0.22" stopColor="#8e9994" /><stop offset="0.42" stopColor="#f7faf8" /><stop offset="0.58" stopColor="#79847f" /><stop offset="0.78" stopColor="#252d2a" /><stop offset="1" stopColor="#65706b" /></linearGradient><filter id={SPRING_SHADOW_ID} x="-15%" y="-25%" width="130%" height="165%"><feDropShadow dx="0.8" dy="2.4" stdDeviation="1.7" floodColor="#101814" floodOpacity="0.38" /></filter></defs>;
}

function renderGeometry(path: string, segments: readonly SpringSegment[], wireWidth: number) {
  const back = segments.filter((segment) => !segment.isFront);
  const front = segments.filter((segment) => segment.isFront);
  return <><line className="spring-axis" x1="0" y1={SPRING_CENTER_Y} x2={SPRING_VIEWBOX_WIDTH} y2={SPRING_CENTER_Y} /><path className="spring-outline" d={path} strokeWidth={wireWidth + 2} /><path className="spring-wire spring-wire-back" d={path} strokeWidth={wireWidth * SPRING_BACK_WIRE_RATIO} filter={`url(#${SPRING_SHADOW_ID})`} />{renderSegments(back, "spring-wire-back", wireWidth * SPRING_BACK_WIRE_RATIO)}{renderSegments(front, "spring-wire-front", wireWidth * SPRING_FRONT_WIRE_RATIO)}{renderSegments(front, "spring-highlight", wireWidth * SPRING_HIGHLIGHT_RATIO)}</>;
}

function renderSegments(segments: readonly SpringSegment[], className: string, strokeWidth: number) {
  return segments.map((segment) => <path className={className} d={segment.path} key={`${className}-${segment.id}`} strokeWidth={strokeWidth} />);
}

function getRadius(diameterMm: number): number {
  return scale(diameterMm, SPRING_MIN_DIAMETER_MM, SPRING_MAX_DIAMETER_MM, SPRING_MIN_RADIUS, SPRING_MAX_RADIUS);
}

function scale(value: number, inputMin: number, inputMax: number, outputMin: number, outputMax: number): number {
  const ratio = Math.min(Math.max((value - inputMin) / (inputMax - inputMin), 0), 1);
  return outputMin + ratio * (outputMax - outputMin);
}
