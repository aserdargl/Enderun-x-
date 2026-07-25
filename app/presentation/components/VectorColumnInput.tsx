import type { VectorDimension } from "../../domain/entities/VectorDimension";
import type { Vector3 } from "../../domain/entities/Vector3";
import { VectorCoordinateValueEditor } from "./VectorCoordinateValueEditor";
import { VectorNameEditor } from "./VectorNameEditor";

interface VectorColumnInputProps {
  readonly dimension: VectorDimension;
  readonly index: number;
  readonly name: string;
  readonly value: Vector3;
  readonly onChange: (value: Vector3) => void;
  readonly onNameChange: (value: string) => void;
}

/** Edits a named vector through mathematical column notation. */
export function VectorColumnInput(props: VectorColumnInputProps) {
  const update = (key: keyof Vector3, value: number) => props.onChange({ ...props.value, [key]: value });
  return <section className={`vector-column-input vector-${props.index}`}><div className="vector-column-equation"><strong><VectorNameEditor value={props.name} onChange={props.onNameChange} /> =</strong><div className="vector-column-brackets">{renderComponent("x", props.value.x, update)}{renderComponent("y", props.value.y, update)}{props.dimension === 3 && renderComponent("z", props.value.z, update)}</div></div></section>;
}

function renderComponent(key: keyof Vector3, value: number, onChange: (key: keyof Vector3, value: number) => void) {
  return <label key={key}><span>{key}</span><VectorCoordinateValueEditor label={key} value={value} onChange={(next) => onChange(key, next)} /></label>;
}
