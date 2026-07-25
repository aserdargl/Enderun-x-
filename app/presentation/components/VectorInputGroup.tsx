import { UI_COPY } from "../../domain/constants/uiCopy";
import type { VectorDimension } from "../../domain/entities/VectorDimension";
import type { Vector3 } from "../../domain/entities/Vector3";
import { VectorCoordinateControl } from "./VectorCoordinateControl";
import { VectorNameEditor } from "./VectorNameEditor";

interface VectorInputGroupProps {
  readonly index: number;
  readonly name: string;
  readonly dimension: VectorDimension;
  readonly value: Vector3;
  readonly onChange: (value: Vector3) => void;
  readonly onNameChange: (value: string) => void;
}

/** Groups the editable coordinates of one mathematical vector. */
export function VectorInputGroup(props: VectorInputGroupProps) {
  const update = (key: keyof Vector3, value: number) => props.onChange({ ...props.value, [key]: value });
  return <section className={`vector-input-group vector-${props.index}`}><header><h3>{UI_COPY.basisVector}</h3><VectorNameEditor value={props.name} onChange={props.onNameChange} /></header><VectorCoordinateControl label="x" value={props.value.x} onChange={(value) => update("x", value)} /><VectorCoordinateControl label="y" value={props.value.y} onChange={(value) => update("y", value)} />{props.dimension === 3 && <VectorCoordinateControl label="z" value={props.value.z} onChange={(value) => update("z", value)} />}<small>{getComponentHint(props.dimension)}</small></section>;
}

function getComponentHint(dimension: VectorDimension): string {
  const base = `${UI_COPY.horizontalComponent} / ${UI_COPY.verticalComponent}`;
  return dimension === 3 ? `${base} / ${UI_COPY.depthComponent}` : base;
}
