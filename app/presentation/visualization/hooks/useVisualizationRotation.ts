import { useRef, useState, type PointerEvent } from "react";
import type { VisualizationRotation, VisualizationRotationOrigin } from "../models/VisualizationRotation";
import type { VisualizationRotationConfiguration } from "../models/VisualizationRotationConfiguration";

type OriginRef = { current: VisualizationRotationOrigin | null };

/** Provides shared pointer-driven rotation for three-dimensional renderers. */
export function useVisualizationRotation(configuration: VisualizationRotationConfiguration, isEnabled = true) {
  const [rotation, setRotation] = useState<VisualizationRotation>(configuration);
  const origin = useRef<VisualizationRotationOrigin | null>(null);
  const onPointerDown = (event: PointerEvent<SVGSVGElement>) => start(event, rotation, origin, isEnabled);
  const onPointerMove = (event: PointerEvent<SVGSVGElement>) => move(event, origin, setRotation, configuration);
  const onPointerEnd = (event: PointerEvent<SVGSVGElement>) => finish(event, origin);
  return { rotation, onPointerDown, onPointerMove, onPointerEnd };
}

function start(event: PointerEvent<SVGSVGElement>, rotation: VisualizationRotation, origin: OriginRef, isEnabled: boolean): void {
  if (!isEnabled) return;
  event.currentTarget.setPointerCapture(event.pointerId);
  origin.current = { x: event.clientX, y: event.clientY, rotation };
}

function move(event: PointerEvent<SVGSVGElement>, origin: OriginRef, update: (value: VisualizationRotation) => void, configuration: VisualizationRotationConfiguration): void {
  if (!origin.current) return;
  const yaw = origin.current.rotation.yaw + (event.clientX - origin.current.x) * configuration.sensitivity;
  const pitch = origin.current.rotation.pitch - (event.clientY - origin.current.y) * configuration.sensitivity;
  update({ yaw, pitch: clampPitch(pitch, configuration) });
}

function finish(event: PointerEvent<SVGSVGElement>, origin: OriginRef): void {
  if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId);
  origin.current = null;
}

function clampPitch(value: number, configuration: VisualizationRotationConfiguration): number {
  return Math.max(configuration.minimumPitch, Math.min(configuration.maximumPitch, value));
}
