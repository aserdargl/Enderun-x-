import { useEffect, useRef, useState } from "react";
import type { VisualizationCamera } from "../models/VisualizationCamera";
import type { VisualizationCameraBindingConfiguration } from "../models/VisualizationCameraBindingConfiguration";
import type { VisualizationOffset } from "../models/VisualizationOffset";
import { visualizationViewportService } from "../services/visualizationComposition";

interface PanOrigin { readonly pointerId: number; x: number; y: number; }
type CameraSetter = (update: (current: VisualizationCamera) => VisualizationCamera) => void;
type BooleanSetter = (value: boolean) => void;
type PanOriginRef = { current: PanOrigin | null };
interface InteractionHandlers { wheel: (event: WheelEvent) => void; down: (event: PointerEvent) => void; move: (event: PointerEvent) => void; finish: (event: PointerEvent) => void; }

export interface VisualizationCameraBinding {
  readonly camera: VisualizationCamera;
  readonly isCentered: boolean;
  readonly isPanning: boolean;
  readonly center: () => void;
  readonly zoomIn: () => void;
  readonly zoomOut: () => void;
}

/** Controls zoom, panning, and centering for a two-dimensional renderer camera. */
export function useVisualizationCamera(configuration: VisualizationCameraBindingConfiguration): VisualizationCameraBinding {
  const centered = createCenteredCamera(configuration.centeredZoom);
  const [camera, setCamera] = useState<VisualizationCamera>(centered);
  const [isPanning, setIsPanning] = useState(false);
  const origin = useRef<PanOrigin | null>(null);
  useCanvasInteractions(configuration, setCamera, setIsPanning, origin);
  return createBinding(camera, centered, isPanning, setCamera, configuration);
}

function createBinding(camera: VisualizationCamera, centered: VisualizationCamera, isPanning: boolean, setCamera: CameraSetter, configuration: VisualizationCameraBindingConfiguration) {
  const center = () => setCamera(() => centered);
  const zoomIn = () => setCamera((current) => zoom(current, configuration.buttonFactor, configuration));
  const zoomOut = () => setCamera((current) => zoom(current, 1 / configuration.buttonFactor, configuration));
  const isCentered = visualizationViewportService.isCentered(camera, configuration.centeredZoom);
  return { camera, isPanning, isCentered, center, zoomIn, zoomOut };
}

function useCanvasInteractions(configuration: VisualizationCameraBindingConfiguration, setCamera: CameraSetter, setPanning: BooleanSetter, origin: PanOriginRef): void {
  useEffect(() => {
    const canvas = document.getElementById(configuration.canvasId) as SVGSVGElement | null;
    if (!canvas) return;
    return bindCanvas(canvas, createHandlers(canvas, setCamera, setPanning, origin, configuration));
  }, [configuration, origin, setCamera, setPanning]);
}

function createHandlers(canvas: SVGSVGElement, setCamera: CameraSetter, setPanning: BooleanSetter, origin: PanOriginRef, configuration: VisualizationCameraBindingConfiguration): InteractionHandlers {
  return {
    wheel: (event) => updateZoom(event, setCamera, configuration),
    down: (event) => startPan(event, canvas, origin, setPanning),
    move: (event) => movePan(event, canvas, origin, setCamera, configuration.canvasSize),
    finish: (event) => finishPan(event, canvas, origin, setPanning),
  };
}

function bindCanvas(canvas: SVGSVGElement, handlers: InteractionHandlers): () => void {
  canvas.addEventListener("wheel", handlers.wheel, { passive: false });
  canvas.addEventListener("pointerdown", handlers.down);
  canvas.addEventListener("pointermove", handlers.move);
  canvas.addEventListener("pointerup", handlers.finish);
  canvas.addEventListener("pointercancel", handlers.finish);
  return () => unbindCanvas(canvas, handlers);
}

function unbindCanvas(canvas: SVGSVGElement, handlers: InteractionHandlers): void {
  canvas.removeEventListener("wheel", handlers.wheel);
  canvas.removeEventListener("pointerdown", handlers.down);
  canvas.removeEventListener("pointermove", handlers.move);
  canvas.removeEventListener("pointerup", handlers.finish);
  canvas.removeEventListener("pointercancel", handlers.finish);
}

function updateZoom(event: WheelEvent, setCamera: CameraSetter, configuration: VisualizationCameraBindingConfiguration): void {
  event.preventDefault();
  const delta = clamp(event.deltaY, -configuration.maximumWheelDelta, configuration.maximumWheelDelta);
  const factor = Math.exp(-delta * configuration.wheelSensitivity);
  setCamera((current) => zoom(current, factor, configuration));
}

function startPan(event: PointerEvent, canvas: SVGSVGElement, origin: PanOriginRef, setPanning: BooleanSetter): void {
  if (!isPanGesture(event)) return;
  event.preventDefault();
  event.stopPropagation();
  canvas.setPointerCapture(event.pointerId);
  origin.current = { pointerId: event.pointerId, x: event.clientX, y: event.clientY };
  setPanning(true);
}

function movePan(event: PointerEvent, canvas: SVGSVGElement, origin: PanOriginRef, setCamera: CameraSetter, canvasSize: number): void {
  if (!origin.current || origin.current.pointerId !== event.pointerId) return;
  event.preventDefault();
  event.stopPropagation();
  const offset = createOffset(event, canvas, origin.current, canvasSize);
  origin.current = { pointerId: event.pointerId, x: event.clientX, y: event.clientY };
  setCamera((current) => visualizationViewportService.panCamera(current, offset));
}

function finishPan(event: PointerEvent, canvas: SVGSVGElement, origin: PanOriginRef, setPanning: BooleanSetter): void {
  if (!origin.current || origin.current.pointerId !== event.pointerId) return;
  event.preventDefault();
  event.stopPropagation();
  if (canvas.hasPointerCapture(event.pointerId)) canvas.releasePointerCapture(event.pointerId);
  origin.current = null;
  setPanning(false);
}

function createOffset(event: PointerEvent, canvas: SVGSVGElement, origin: PanOrigin, canvasSize: number): VisualizationOffset {
  const scale = canvasSize / canvas.getBoundingClientRect().width;
  return { x: (event.clientX - origin.x) * scale, y: (event.clientY - origin.y) * scale };
}

function zoom(camera: VisualizationCamera, factor: number, configuration: VisualizationCameraBindingConfiguration): VisualizationCamera {
  return visualizationViewportService.zoomCamera(camera, factor, configuration);
}

function createCenteredCamera(zoom: number): VisualizationCamera {
  return { zoom, offsetX: 0, offsetY: 0 };
}

function isPanGesture(event: PointerEvent): boolean {
  return event.button === 1 || (event.button === 0 && event.shiftKey);
}

function clamp(value: number, minimum: number, maximum: number): number {
  return Math.min(maximum, Math.max(minimum, value));
}
