import { useRef, useState } from "react";
import type { MutableRefObject, PointerEvent, WheelEvent } from "react";
import type { CalculusRequest } from "../../domain/entities/CalculusRequest";
import { CALCULUS_GRAPH, CALCULUS_GRAPH_INTERACTION } from "../constants/calculusUiConstants";
import { panCalculusGraphRange, zoomCalculusGraphRange } from "../services/CalculusGraphViewportService";
import type { CalculusGraphRange } from "../services/CalculusGraphViewportService";

interface PanOrigin { readonly pointerId: number; readonly clientX: number; readonly range: CalculusGraphRange; }
interface CalculusGraphViewportBinding {
  readonly isPanning: boolean;
  readonly onPointerDown: (event: PointerEvent<SVGSVGElement>) => void;
  readonly onPointerMove: (event: PointerEvent<SVGSVGElement>) => boolean;
  readonly onPointerEnd: (event: PointerEvent<SVGSVGElement>) => void;
  readonly onWheel: (event: WheelEvent<SVGSVGElement>) => void;
}

/** Binds mouse-centered wheel zoom and left-button panning to a calculus graph. */
export function useCalculusGraphViewport(request: CalculusRequest, onChange: (minimum: number, maximum: number) => void): CalculusGraphViewportBinding {
  const origin = useRef<PanOrigin | null>(null);
  const [isPanning, setIsPanning] = useState(false);
  const onPointerDown = (event: PointerEvent<SVGSVGElement>) => startPan(event, request, origin, setIsPanning);
  const onPointerMove = (event: PointerEvent<SVGSVGElement>) => movePan(event, origin, onChange);
  const onPointerEnd = (event: PointerEvent<SVGSVGElement>) => endPan(event, origin, setIsPanning);
  const onWheel = (event: WheelEvent<SVGSVGElement>) => zoomAtPointer(event, request, onChange);
  return { isPanning, onPointerDown, onPointerMove, onPointerEnd, onWheel };
}

function startPan(event: PointerEvent<SVGSVGElement>, request: CalculusRequest, origin: MutableRefObject<PanOrigin | null>, setPanning: (value: boolean) => void): void {
  if (event.button !== CALCULUS_GRAPH_INTERACTION.dragButton) return;
  event.preventDefault();
  event.currentTarget.setPointerCapture(event.pointerId);
  origin.current = { pointerId: event.pointerId, clientX: event.clientX, range: toRange(request) };
  setPanning(true);
}

function movePan(event: PointerEvent<SVGSVGElement>, origin: MutableRefObject<PanOrigin | null>, onChange: (minimum: number, maximum: number) => void): boolean {
  if (!origin.current || origin.current.pointerId !== event.pointerId) return false;
  event.preventDefault();
  const delta = event.clientX - origin.current.clientX;
  const next = panCalculusGraphRange(origin.current.range, delta, plotWidthPixels(event.currentTarget));
  onChange(next.minimum, next.maximum);
  return true;
}

function endPan(event: PointerEvent<SVGSVGElement>, origin: MutableRefObject<PanOrigin | null>, setPanning: (value: boolean) => void): void {
  if (!origin.current || origin.current.pointerId !== event.pointerId) return;
  if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId);
  origin.current = null;
  setPanning(false);
}

function zoomAtPointer(event: WheelEvent<SVGSVGElement>, request: CalculusRequest, onChange: (minimum: number, maximum: number) => void): void {
  event.preventDefault();
  const bounds = event.currentTarget.getBoundingClientRect();
  const ratio = pointerRatio(event.clientX, bounds.left, bounds.width);
  const next = zoomCalculusGraphRange(toRange(request), ratio, event.deltaY);
  onChange(next.minimum, next.maximum);
}

function pointerRatio(clientX: number, left: number, width: number): number {
  const viewBoxX = (clientX - left) / width * CALCULUS_GRAPH.width;
  return (viewBoxX - CALCULUS_GRAPH.left) / plotWidth();
}

function plotWidthPixels(element: SVGSVGElement): number {
  return element.getBoundingClientRect().width * plotWidth() / CALCULUS_GRAPH.width;
}

function plotWidth(): number {
  return CALCULUS_GRAPH.width - CALCULUS_GRAPH.left - CALCULUS_GRAPH.right;
}

function toRange(request: CalculusRequest) {
  return { minimum: request.rangeMinimum, maximum: request.rangeMaximum };
}
