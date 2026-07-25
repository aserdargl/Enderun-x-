import { useRef, useState, type PointerEvent } from "react";
import { VECTOR_3D_ROTATION } from "../constants/vectorExplorerConstants";
import type { VectorCanvasDragOrigin, VectorCanvasRotation } from "../models/VectorCanvasRotation";

/** Provides the shared pointer-driven rotation used by every 3D vector canvas. */
export function useVectorCanvasRotation(isEnabled = true) {
  const [rotation, setRotation] = useState<VectorCanvasRotation>(VECTOR_3D_ROTATION);
  const origin = useRef<VectorCanvasDragOrigin | null>(null);
  const onPointerDown = (event: PointerEvent<SVGSVGElement>) => start(event, rotation, origin, isEnabled);
  const onPointerMove = (event: PointerEvent<SVGSVGElement>) => move(event, origin, setRotation);
  const onPointerEnd = (event: PointerEvent<SVGSVGElement>) => finish(event, origin);
  return { rotation, onPointerDown, onPointerMove, onPointerEnd };
}

function start(event: PointerEvent<SVGSVGElement>, rotation: VectorCanvasRotation, origin: { current: VectorCanvasDragOrigin | null }, isEnabled: boolean) {
  if (!isEnabled) return;
  event.currentTarget.setPointerCapture(event.pointerId);
  origin.current = { x: event.clientX, y: event.clientY, rotation };
}

function move(event: PointerEvent<SVGSVGElement>, origin: { current: VectorCanvasDragOrigin | null }, update: (value: VectorCanvasRotation) => void) {
  if (!origin.current) return;
  const yaw = origin.current.rotation.yaw + (event.clientX - origin.current.x) * VECTOR_3D_ROTATION.sensitivity;
  const pitch = origin.current.rotation.pitch - (event.clientY - origin.current.y) * VECTOR_3D_ROTATION.sensitivity;
  update({ yaw, pitch: clampPitch(pitch) });
}

function finish(event: PointerEvent<SVGSVGElement>, origin: { current: VectorCanvasDragOrigin | null }) {
  if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId);
  origin.current = null;
}

function clampPitch(value: number): number {
  return Math.max(VECTOR_3D_ROTATION.minimumPitch, Math.min(VECTOR_3D_ROTATION.maximumPitch, value));
}
