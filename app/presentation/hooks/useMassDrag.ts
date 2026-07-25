import { useRef, useState, type PointerEvent, type RefObject } from "react";
import { SYSTEM_ORIENTATIONS, type SystemOrientation } from "../../domain/entities/SystemOrientation";
import { MOTION_SCENE_HEIGHT_PX, MOTION_SCENE_WIDTH_PX } from "../constants/motionSceneConstants";
import type { DragPoint, IMassDragService } from "../services/IMassDragService";

interface DragSnapshot {
  readonly pointerOffset: number;
  readonly previous: DragPoint;
  readonly latest: DragPoint;
}

interface MassDragBinding {
  readonly displayedPosition: number;
  readonly isDragging: boolean;
  readonly onPointerDown: (event: PointerEvent<HTMLButtonElement>) => void;
  readonly onPointerMove: (event: PointerEvent<HTMLButtonElement>) => void;
  readonly onPointerUp: (event: PointerEvent<HTMLButtonElement>) => void;
  readonly onPointerCancel: () => void;
}

/** Coordinates pointer dragging along the active orientation axis. */
export function useMassDrag(axisPosition: number, orientation: SystemOrientation, equilibriumOffsetM: number, service: IMassDragService, sceneRef: RefObject<HTMLDivElement | null>, onRelease: (positionM: number, velocityMPerS: number) => void): MassDragBinding {
  const snapshotRef = useRef<DragSnapshot | null>(null);
  const [dragPosition, setDragPosition] = useState<number | null>(null);
  const onPointerDown = (event: PointerEvent<HTMLButtonElement>) => startDrag(event, axisPosition, orientation, sceneRef, snapshotRef, setDragPosition);
  const onPointerMove = (event: PointerEvent<HTMLButtonElement>) => moveDrag(event, orientation, service, sceneRef, snapshotRef, setDragPosition);
  const onPointerUp = (event: PointerEvent<HTMLButtonElement>) => finishDrag(event, dragPosition, orientation, equilibriumOffsetM, service, sceneRef, snapshotRef, setDragPosition, onRelease);
  const onPointerCancel = () => cancelDrag(snapshotRef, setDragPosition);
  return { displayedPosition: dragPosition ?? axisPosition, isDragging: dragPosition !== null, onPointerDown, onPointerMove, onPointerUp, onPointerCancel };
}

function startDrag(event: PointerEvent<HTMLButtonElement>, axisPosition: number, orientation: SystemOrientation, sceneRef: RefObject<HTMLDivElement | null>, snapshotRef: RefObject<DragSnapshot | null>, setPosition: (value: number | null) => void) {
  const metrics = getSceneMetrics(sceneRef, orientation);
  if (!metrics) return;
  const point = createPoint(event, orientation);
  snapshotRef.current = { pointerOffset: (point.clientCoordinate - metrics.start) / metrics.scale - axisPosition, previous: point, latest: point };
  event.currentTarget.setPointerCapture(event.pointerId);
  setPosition(axisPosition);
  event.preventDefault();
}

function moveDrag(event: PointerEvent<HTMLButtonElement>, orientation: SystemOrientation, service: IMassDragService, sceneRef: RefObject<HTMLDivElement | null>, snapshotRef: RefObject<DragSnapshot | null>, setPosition: (value: number | null) => void) {
  const snapshot = snapshotRef.current;
  const metrics = getSceneMetrics(sceneRef, orientation);
  if (!snapshot || !metrics) return;
  const latest = createPoint(event, orientation);
  snapshotRef.current = { ...snapshot, previous: snapshot.latest, latest };
  setPosition(service.getAxisPosition(latest.clientCoordinate, metrics.start, snapshot.pointerOffset, metrics.scale));
}

function finishDrag(event: PointerEvent<HTMLButtonElement>, position: number | null, orientation: SystemOrientation, equilibriumOffsetM: number, service: IMassDragService, sceneRef: RefObject<HTMLDivElement | null>, snapshotRef: RefObject<DragSnapshot | null>, setPosition: (value: number | null) => void, onRelease: (positionM: number, velocityMPerS: number) => void) {
  const snapshot = snapshotRef.current;
  const metrics = getSceneMetrics(sceneRef, orientation);
  if (!snapshot || position === null || !metrics) return;
  const positionM = service.getPositionM(position, orientation, equilibriumOffsetM);
  const velocityMPerS = service.getVelocityMPerS(snapshot.previous, snapshot.latest, event.timeStamp, metrics.scale, orientation);
  cancelDrag(snapshotRef, setPosition);
  onRelease(positionM, velocityMPerS);
}

function createPoint(event: PointerEvent<HTMLButtonElement>, orientation: SystemOrientation): DragPoint {
  const clientCoordinate = orientation === SYSTEM_ORIENTATIONS.horizontal ? event.clientX : event.clientY;
  return { clientCoordinate, timeMs: event.timeStamp };
}

function getSceneMetrics(sceneRef: RefObject<HTMLDivElement | null>, orientation: SystemOrientation) {
  const bounds = sceneRef.current?.getBoundingClientRect();
  if (!bounds) return null;
  const isHorizontal = orientation === SYSTEM_ORIENTATIONS.horizontal;
  const designSize = isHorizontal ? MOTION_SCENE_WIDTH_PX : MOTION_SCENE_HEIGHT_PX;
  return { start: isHorizontal ? bounds.left : bounds.top, scale: (isHorizontal ? bounds.width : bounds.height) / designSize };
}

function cancelDrag(snapshotRef: RefObject<DragSnapshot | null>, setPosition: (value: number | null) => void) {
  snapshotRef.current = null;
  setPosition(null);
}
