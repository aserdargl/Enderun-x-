import { useRef, useState } from "react";
import type { MutableRefObject, PointerEvent, WheelEvent } from "react";
import type { VisualizationRange } from "../models/VisualizationRange";
import type { VisualizationRangeBindingConfiguration } from "../models/VisualizationRangeBindingConfiguration";
import { visualizationViewportService } from "../services/visualizationComposition";

interface PanOrigin { readonly pointerId: number; readonly clientX: number; readonly range: VisualizationRange; }
type OriginRef = MutableRefObject<PanOrigin | null>;
type RangeChange = (minimum: number, maximum: number) => void;

/** Binds pointer-centered zoom and panning to a numeric visualization range. */
export function useVisualizationRange(configuration: VisualizationRangeBindingConfiguration, onChange: RangeChange) {
  const origin = useRef<PanOrigin | null>(null);
  const [isPanning, setIsPanning] = useState(false);
  const onPointerDown = (event: PointerEvent<SVGSVGElement>) => startPan(event, configuration, origin, setIsPanning);
  const onPointerMove = (event: PointerEvent<SVGSVGElement>) => movePan(event, configuration, origin, onChange);
  const onPointerEnd = (event: PointerEvent<SVGSVGElement>) => endPan(event, origin, setIsPanning);
  const onWheel = (event: WheelEvent<SVGSVGElement>) => zoomAtPointer(event, configuration, onChange);
  return { isPanning, onPointerDown, onPointerMove, onPointerEnd, onWheel };
}

function startPan(event: PointerEvent<SVGSVGElement>, configuration: VisualizationRangeBindingConfiguration, origin: OriginRef, setPanning: (value: boolean) => void): void {
  if (event.button !== configuration.dragButton) return;
  event.preventDefault();
  event.currentTarget.setPointerCapture(event.pointerId);
  origin.current = { pointerId: event.pointerId, clientX: event.clientX, range: configuration.range };
  setPanning(true);
}

function movePan(event: PointerEvent<SVGSVGElement>, configuration: VisualizationRangeBindingConfiguration, origin: OriginRef, onChange: RangeChange): boolean {
  if (!origin.current || origin.current.pointerId !== event.pointerId) return false;
  event.preventDefault();
  const delta = event.clientX - origin.current.clientX;
  const next = visualizationViewportService.panRange(origin.current.range, delta, plotWidthPixels(event.currentTarget, configuration));
  onChange(next.minimum, next.maximum);
  return true;
}

function endPan(event: PointerEvent<SVGSVGElement>, origin: OriginRef, setPanning: (value: boolean) => void): void {
  if (!origin.current || origin.current.pointerId !== event.pointerId) return;
  if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId);
  origin.current = null;
  setPanning(false);
}

function zoomAtPointer(event: WheelEvent<SVGSVGElement>, configuration: VisualizationRangeBindingConfiguration, onChange: RangeChange): void {
  event.preventDefault();
  const bounds = event.currentTarget.getBoundingClientRect();
  const ratio = pointerRatio(event.clientX, bounds.left, bounds.width, configuration);
  const next = visualizationViewportService.zoomRange(configuration.range, ratio, event.deltaY, configuration.zoom);
  onChange(next.minimum, next.maximum);
}

function pointerRatio(clientX: number, left: number, width: number, configuration: VisualizationRangeBindingConfiguration): number {
  const viewBoxX = (clientX - left) / width * configuration.viewWidth;
  return (viewBoxX - configuration.plotLeft) / plotWidth(configuration);
}

function plotWidthPixels(element: SVGSVGElement, configuration: VisualizationRangeBindingConfiguration): number {
  return element.getBoundingClientRect().width * plotWidth(configuration) / configuration.viewWidth;
}

function plotWidth(configuration: VisualizationRangeBindingConfiguration): number {
  return configuration.viewWidth - configuration.plotLeft - configuration.plotRight;
}
