import type { PointerEvent } from "react";
import type { Vector2 } from "../../domain/entities/Vector2";
import { VECTOR_CANVAS, VECTOR_EXPLORER_RANGE } from "../constants/vectorExplorerConstants";
import type { VectorViewportModel } from "../models/VectorViewportModel";

export interface VectorDragBinding {
  readonly isDisabled: boolean;
  readonly onPointerDown: (event: PointerEvent<SVGGElement>) => void;
  readonly onPointerMove: (event: PointerEvent<SVGGElement>) => void;
  readonly onPointerUp: (event: PointerEvent<SVGGElement>) => void;
  readonly onPointerCancel: (event: PointerEvent<SVGGElement>) => void;
}

/** Converts pointer dragging on an SVG arrow into mathematical vector coordinates. */
export function useVectorDrag(onChange: (value: Vector2) => void, isDisabled: boolean, viewport: VectorViewportModel): VectorDragBinding {
  const onPointerDown = (event: PointerEvent<SVGGElement>) => startDrag(event, onChange, isDisabled, viewport);
  const onPointerMove = (event: PointerEvent<SVGGElement>) => moveDrag(event, onChange, isDisabled, viewport);
  const onPointerUp = (event: PointerEvent<SVGGElement>) => finishDrag(event);
  const onPointerCancel = (event: PointerEvent<SVGGElement>) => finishDrag(event);
  return { isDisabled, onPointerDown, onPointerMove, onPointerUp, onPointerCancel };
}

function startDrag(event: PointerEvent<SVGGElement>, onChange: (value: Vector2) => void, isDisabled: boolean, viewport: VectorViewportModel) {
  if (isDisabled || event.button !== 0 || event.shiftKey) return;
  event.currentTarget.setPointerCapture(event.pointerId);
  updateVector(event, onChange, viewport);
  event.preventDefault();
}

function moveDrag(event: PointerEvent<SVGGElement>, onChange: (value: Vector2) => void, isDisabled: boolean, viewport: VectorViewportModel) {
  if (isDisabled || !event.currentTarget.hasPointerCapture(event.pointerId)) return;
  updateVector(event, onChange, viewport);
  event.preventDefault();
}

function finishDrag(event: PointerEvent<SVGGElement>) {
  if (!event.currentTarget.hasPointerCapture(event.pointerId)) return;
  event.currentTarget.releasePointerCapture(event.pointerId);
}

function updateVector(event: PointerEvent<SVGGElement>, onChange: (value: Vector2) => void, viewport: VectorViewportModel) {
  const vector = getVector(event, viewport);
  if (vector) onChange(vector);
}

function getVector(event: PointerEvent<SVGGElement>, viewport: VectorViewportModel): Vector2 | null {
  const bounds = event.currentTarget.ownerSVGElement?.getBoundingClientRect();
  if (!bounds || bounds.width === 0 || bounds.height === 0) return null;
  const canvasX = (event.clientX - bounds.left) * VECTOR_CANVAS.size / bounds.width;
  const canvasY = (event.clientY - bounds.top) * VECTOR_CANVAS.size / bounds.height;
  return { x: normalize((canvasX - viewport.originX) / viewport.scale), y: normalize((viewport.originY - canvasY) / viewport.scale) };
}

function normalize(value: number): number {
  const { minimum, maximum, step } = VECTOR_EXPLORER_RANGE;
  const clamped = Math.min(maximum, Math.max(minimum, value));
  return Math.round(clamped / step) * step;
}
