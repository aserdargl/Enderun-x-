import type { SpringGeometry, SpringSegment } from "../models/SpringGeometry";
import {
  SPRING_CENTER_Y,
  SPRING_COIL_SPAN,
  SPRING_END_TAPER_TURNS,
  SPRING_LEAD_LENGTH,
  SPRING_PATH_SAMPLES_PER_COIL,
  SPRING_VIEWBOX_WIDTH,
} from "../constants/springVisualConstants";

interface HelixPoint {
  readonly depth: number;
  readonly x: number;
  readonly y: number;
}

/** Creates a depth-aware projected helix with closed transitions at both ends. */
export function createSpringGeometry(coilCount: number, radius: number): SpringGeometry {
  const turns = Math.max(Math.round(coilCount), 1);
  const sampleCount = turns * SPRING_PATH_SAMPLES_PER_COIL;
  const points = Array.from({ length: sampleCount + 1 }, (_, index) => createPoint(index, sampleCount, turns, radius));
  const segments = points.slice(1).map((point, index) => createSegment(points[index], point, index));
  return { fullPath: createFullPath(points), segments };
}

function createPoint(index: number, sampleCount: number, turns: number, radius: number): HelixPoint {
  const progress = index / sampleCount;
  const angle = progress * turns * 2 * Math.PI;
  const envelope = getEndEnvelope(progress, turns);
  const x = SPRING_LEAD_LENGTH + progress * SPRING_COIL_SPAN;
  return { x, y: SPRING_CENTER_Y + Math.sin(angle) * radius * envelope, depth: Math.cos(angle) * envelope };
}

function getEndEnvelope(progress: number, turns: number): number {
  const leadingTurns = progress * turns;
  const trailingTurns = (1 - progress) * turns;
  return Math.min(leadingTurns / SPRING_END_TAPER_TURNS, trailingTurns / SPRING_END_TAPER_TURNS, 1);
}

function createSegment(start: HelixPoint, end: HelixPoint, id: number): SpringSegment {
  const path = `M ${format(start.x)} ${format(start.y)} L ${format(end.x)} ${format(end.y)}`;
  return { id, path, isFront: (start.depth + end.depth) / 2 >= 0 };
}

function createFullPath(points: readonly HelixPoint[]): string {
  const coils = points.map((point) => `L ${format(point.x)} ${format(point.y)}`).join(" ");
  return `M 0 ${SPRING_CENTER_Y} L ${SPRING_LEAD_LENGTH} ${SPRING_CENTER_Y} ${coils} L ${SPRING_VIEWBOX_WIDTH} ${SPRING_CENTER_Y}`;
}

function format(value: number): string {
  return value.toFixed(2);
}

