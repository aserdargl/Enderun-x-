import { useRef, useState, type PointerEvent } from "react";
import { GRAPH_PRIMARY_POINTER_BUTTON, GRAPH_VIEW_HEIGHT, GRAPH_VIEW_WIDTH } from "../constants/graphConstants";
import type { GraphPanOffset } from "../models/GraphPanOffset";

interface PanOrigin {
  readonly pointerId: number;
  readonly clientX: number;
  readonly clientY: number;
}

const INITIAL_GRAPH_PAN_OFFSET: GraphPanOffset = { x: 0, y: 0 };

/** Provides pointer-captured panning in graph view-box coordinates. */
export function useGraphPan() {
  const [offset, setOffset] = useState(INITIAL_GRAPH_PAN_OFFSET);
  const [isPanning, setIsPanning] = useState(false);
  const origin = useRef<PanOrigin | null>(null);
  const onPointerDown = (event: PointerEvent<SVGRectElement>) => startPan(event, origin, setIsPanning);
  const onPointerMove = (event: PointerEvent<SVGRectElement>) => movePan(event, origin, setOffset);
  const finish = (event: PointerEvent<SVGRectElement>) => finishPan(event, origin, setIsPanning);
  return { offset, isPanning, onPointerDown, onPointerMove, onPointerUp: finish, onPointerCancel: finish };
}

function startPan(event: PointerEvent<SVGRectElement>, origin: { current: PanOrigin | null }, setIsPanning: (value: boolean) => void): void {
  if (event.button !== GRAPH_PRIMARY_POINTER_BUTTON) return;
  event.preventDefault();
  event.currentTarget.setPointerCapture(event.pointerId);
  origin.current = createOrigin(event);
  setIsPanning(true);
}

function movePan(event: PointerEvent<SVGRectElement>, origin: { current: PanOrigin | null }, setOffset: (update: (current: GraphPanOffset) => GraphPanOffset) => void): void {
  if (origin.current?.pointerId !== event.pointerId) return;
  const delta = createDelta(event, origin.current);
  setOffset((current) => ({ x: current.x + delta.x, y: current.y + delta.y }));
  origin.current = createOrigin(event);
}

function finishPan(event: PointerEvent<SVGRectElement>, origin: { current: PanOrigin | null }, setIsPanning: (value: boolean) => void): void {
  if (origin.current?.pointerId !== event.pointerId) return;
  origin.current = null;
  setIsPanning(false);
  if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId);
}

function createDelta(event: PointerEvent<SVGRectElement>, origin: PanOrigin): GraphPanOffset {
  const bounds = event.currentTarget.ownerSVGElement?.getBoundingClientRect();
  if (!bounds?.width || !bounds.height) return INITIAL_GRAPH_PAN_OFFSET;
  const x = (event.clientX - origin.clientX) * GRAPH_VIEW_WIDTH / bounds.width;
  const y = (event.clientY - origin.clientY) * GRAPH_VIEW_HEIGHT / bounds.height;
  return { x, y };
}

function createOrigin(event: PointerEvent<SVGRectElement>): PanOrigin {
  return { pointerId: event.pointerId, clientX: event.clientX, clientY: event.clientY };
}

