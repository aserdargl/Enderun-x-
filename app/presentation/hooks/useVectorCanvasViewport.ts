import { useEffect, useRef, useState } from "react";
import { VECTOR_CANVAS, VECTOR_CANVAS_ZOOM } from "../constants/vectorExplorerConstants";
import type { VectorCanvasCamera } from "../models/VectorCanvasCamera";

interface PanOrigin { readonly pointerId: number; x: number; y: number; }

export interface VectorCanvasViewportBinding {
  readonly camera: VectorCanvasCamera;
  readonly isCentered: boolean;
  readonly isPanning: boolean;
  readonly center: () => void;
  readonly zoomIn: () => void;
  readonly zoomOut: () => void;
}

const CENTERED_CAMERA: VectorCanvasCamera = { zoom: VECTOR_CANVAS_ZOOM.centered, offsetX: 0, offsetY: 0 };

/** Controls origin-anchored zoom, panning, and camera restoration. */
export function useVectorCanvasViewport(canvasId: string): VectorCanvasViewportBinding {
  const [camera, setCamera] = useState<VectorCanvasCamera>(CENTERED_CAMERA);
  const [isPanning, setIsPanning] = useState(false);
  const panOrigin = useRef<PanOrigin | null>(null);
  useCanvasInteractions(canvasId, setCamera, setIsPanning, panOrigin);
  const center = () => setCamera(CENTERED_CAMERA);
  const zoomIn = () => setCamera((current) => zoomCamera(current, VECTOR_CANVAS_ZOOM.buttonFactor));
  const zoomOut = () => setCamera((current) => zoomCamera(current, 1 / VECTOR_CANVAS_ZOOM.buttonFactor));
  return { camera, isPanning, isCentered: isCameraCentered(camera), center, zoomIn, zoomOut };
}

function useCanvasInteractions(canvasId: string, setCamera: CameraSetter, setIsPanning: BooleanSetter, panOrigin: PanOriginRef): void {
  useEffect(() => {
    const canvas = document.getElementById(canvasId) as SVGSVGElement | null;
    if (!canvas) return;
    const handlers = createInteractionHandlers(canvas, setCamera, setIsPanning, panOrigin);
    bindCanvasHandlers(canvas, handlers);
    return () => unbindCanvasHandlers(canvas, handlers);
  }, [canvasId, panOrigin, setCamera, setIsPanning]);
}

type CameraSetter = (update: (current: VectorCanvasCamera) => VectorCanvasCamera) => void;
type BooleanSetter = (value: boolean) => void;
type PanOriginRef = { current: PanOrigin | null };
interface InteractionHandlers { wheel: (event: WheelEvent) => void; down: (event: PointerEvent) => void; move: (event: PointerEvent) => void; finish: (event: PointerEvent) => void; }

function createInteractionHandlers(canvas: SVGSVGElement, setCamera: CameraSetter, setIsPanning: BooleanSetter, origin: PanOriginRef): InteractionHandlers {
  return {
    wheel: (event) => updateZoom(event, setCamera),
    down: (event) => startPan(event, canvas, origin, setIsPanning),
    move: (event) => movePan(event, canvas, origin, setCamera),
    finish: (event) => finishPan(event, canvas, origin, setIsPanning),
  };
}

function bindCanvasHandlers(canvas: SVGSVGElement, handlers: InteractionHandlers): void {
  canvas.addEventListener("wheel", handlers.wheel, { passive: false });
  canvas.addEventListener("pointerdown", handlers.down);
  canvas.addEventListener("pointermove", handlers.move);
  canvas.addEventListener("pointerup", handlers.finish);
  canvas.addEventListener("pointercancel", handlers.finish);
}

function unbindCanvasHandlers(canvas: SVGSVGElement, handlers: InteractionHandlers): void {
  canvas.removeEventListener("wheel", handlers.wheel);
  canvas.removeEventListener("pointerdown", handlers.down);
  canvas.removeEventListener("pointermove", handlers.move);
  canvas.removeEventListener("pointerup", handlers.finish);
  canvas.removeEventListener("pointercancel", handlers.finish);
}

function updateZoom(event: WheelEvent, setCamera: CameraSetter): void {
  event.preventDefault();
  const delta = clamp(event.deltaY, -VECTOR_CANVAS_ZOOM.maximumWheelDelta, VECTOR_CANVAS_ZOOM.maximumWheelDelta);
  setCamera((current) => zoomCamera(current, Math.exp(-delta * VECTOR_CANVAS_ZOOM.sensitivity)));
}

function startPan(event: PointerEvent, canvas: SVGSVGElement, origin: PanOriginRef, setIsPanning: BooleanSetter): void {
  if (!isPanGesture(event)) return;
  event.preventDefault();
  event.stopPropagation();
  canvas.setPointerCapture(event.pointerId);
  origin.current = { pointerId: event.pointerId, x: event.clientX, y: event.clientY };
  setIsPanning(true);
}

function movePan(event: PointerEvent, canvas: SVGSVGElement, origin: PanOriginRef, setCamera: CameraSetter): void {
  if (!origin.current || origin.current.pointerId !== event.pointerId) return;
  event.preventDefault();
  event.stopPropagation();
  const scale = VECTOR_CANVAS.size / canvas.getBoundingClientRect().width;
  const delta = { x: (event.clientX - origin.current.x) * scale, y: (event.clientY - origin.current.y) * scale };
  origin.current = { pointerId: event.pointerId, x: event.clientX, y: event.clientY };
  setCamera((current) => ({ ...current, offsetX: current.offsetX + delta.x, offsetY: current.offsetY + delta.y }));
}

function finishPan(event: PointerEvent, canvas: SVGSVGElement, origin: PanOriginRef, setIsPanning: BooleanSetter): void {
  if (!origin.current || origin.current.pointerId !== event.pointerId) return;
  event.preventDefault();
  event.stopPropagation();
  if (canvas.hasPointerCapture(event.pointerId)) canvas.releasePointerCapture(event.pointerId);
  origin.current = null;
  setIsPanning(false);
}

function zoomCamera(camera: VectorCanvasCamera, factor: number): VectorCanvasCamera {
  const zoom = clamp(camera.zoom * factor, VECTOR_CANVAS_ZOOM.minimum, VECTOR_CANVAS_ZOOM.maximum);
  return { ...camera, zoom };
}

function isCameraCentered(camera: VectorCanvasCamera): boolean {
  return camera.zoom === VECTOR_CANVAS_ZOOM.centered && camera.offsetX === 0 && camera.offsetY === 0;
}

function isPanGesture(event: PointerEvent): boolean {
  return event.button === 1 || (event.button === 0 && event.shiftKey);
}

function clamp(value: number, minimum: number, maximum: number): number {
  return Math.min(maximum, Math.max(minimum, value));
}
