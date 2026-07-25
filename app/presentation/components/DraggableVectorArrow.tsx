import type { Vector2 } from "../../domain/entities/Vector2";
import type { Vector3 } from "../../domain/entities/Vector3";
import { VECTOR_CANVAS } from "../constants/vectorExplorerConstants";
import { useVectorDrag } from "../hooks/useVectorDrag";
import type { VectorViewportModel } from "../models/VectorViewportModel";

interface DraggableVectorArrowProps {
  readonly className: string;
  readonly label: string;
  readonly markerId: string;
  readonly viewport: VectorViewportModel;
  readonly value: Vector3;
  readonly isDisabled?: boolean;
  readonly onChange: (value: Vector3) => void;
}

/** Renders one independently draggable 2D vector arrow. */
export function DraggableVectorArrow(props: DraggableVectorArrowProps) {
  const update = (value: Vector2) => props.onChange({ ...value, z: props.value.z });
  const drag = useVectorDrag(update, Boolean(props.isDisabled), props.viewport);
  const end = toCanvas(props.value, props.viewport);
  const disabledClass = drag.isDisabled ? " is-disabled" : "";
  return <g className={`vector-arrow ${props.className}${disabledClass}`} onPointerDown={drag.onPointerDown} onPointerMove={drag.onPointerMove} onPointerUp={drag.onPointerUp} onPointerCancel={drag.onPointerCancel}><line markerEnd={`url(#${props.markerId})`} x1={VECTOR_CANVAS.center} x2={end.x} y1={VECTOR_CANVAS.center} y2={end.y} /><circle className="vector-drag-handle" cx={end.x} cy={end.y} r={VECTOR_CANVAS.handleRadius} /><text x={end.x + 9} y={end.y - 9}>{props.label}</text></g>;
}

function toCanvas(vector: Vector3, viewport: VectorViewportModel): Vector2 {
  return { x: viewport.originX + vector.x * viewport.scale, y: viewport.originY - vector.y * viewport.scale };
}
