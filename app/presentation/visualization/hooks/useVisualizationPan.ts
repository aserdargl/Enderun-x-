import { useRef, useState, type PointerEvent } from "react";
import type { VisualizationOffset } from "../models/VisualizationOffset";

interface PanOrigin { readonly pointerId: number; readonly clientX: number; readonly clientY: number; }
interface PanDimensions { readonly width: number; readonly height: number; readonly pointerButton: number; }
type OriginRef = { current: PanOrigin | null };
type OffsetSetter = (update: (current: VisualizationOffset) => VisualizationOffset) => void;
const CENTERED_OFFSET: VisualizationOffset = { x: 0, y: 0 };

/** Provides pointer-captured panning in renderer view-box coordinates. */
export function useVisualizationPan(dimensions: PanDimensions) {
  const [offset, setOffset] = useState(CENTERED_OFFSET);
  const [isPanning, setIsPanning] = useState(false);
  const origin = useRef<PanOrigin | null>(null);
  const onPointerDown = (event: PointerEvent<SVGRectElement>) => startPan(event, origin, setIsPanning, dimensions.pointerButton);
  const onPointerMove = (event: PointerEvent<SVGRectElement>) => movePan(event, origin, setOffset, dimensions);
  const finish = (event: PointerEvent<SVGRectElement>) => finishPan(event, origin, setIsPanning);
  return { offset, isPanning, onPointerDown, onPointerMove, onPointerUp: finish, onPointerCancel: finish };
}

function startPan(event: PointerEvent<SVGRectElement>, origin: OriginRef, setPanning: (value: boolean) => void, button: number): void {
  if (event.button !== button) return;
  event.preventDefault();
  event.currentTarget.setPointerCapture(event.pointerId);
  origin.current = createOrigin(event);
  setPanning(true);
}

function movePan(event: PointerEvent<SVGRectElement>, origin: OriginRef, setOffset: OffsetSetter, dimensions: PanDimensions): void {
  if (origin.current?.pointerId !== event.pointerId) return;
  const delta = createDelta(event, origin.current, dimensions);
  setOffset((current) => ({ x: current.x + delta.x, y: current.y + delta.y }));
  origin.current = createOrigin(event);
}

function finishPan(event: PointerEvent<SVGRectElement>, origin: OriginRef, setPanning: (value: boolean) => void): void {
  if (origin.current?.pointerId !== event.pointerId) return;
  origin.current = null;
  setPanning(false);
  if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId);
}

function createDelta(event: PointerEvent<SVGRectElement>, origin: PanOrigin, dimensions: PanDimensions): VisualizationOffset {
  const bounds = event.currentTarget.ownerSVGElement?.getBoundingClientRect();
  if (!bounds?.width || !bounds.height) return CENTERED_OFFSET;
  const x = (event.clientX - origin.clientX) * dimensions.width / bounds.width;
  const y = (event.clientY - origin.clientY) * dimensions.height / bounds.height;
  return { x, y };
}

function createOrigin(event: PointerEvent<SVGRectElement>): PanOrigin {
  return { pointerId: event.pointerId, clientX: event.clientX, clientY: event.clientY };
}
