import { UI_COPY } from "../../domain/constants/uiCopy";
import type { VectorDimension } from "../../domain/entities/VectorDimension";

interface VectorDimensionToggleProps {
  readonly value: VectorDimension;
  readonly onChange: (value: VectorDimension) => void;
}

/** Switches the explorer between 2D and 3D without changing notation. */
export function VectorDimensionToggle(props: VectorDimensionToggleProps) {
  const is3D = props.value === 3;
  const next = is3D ? 2 : 3;
  return <div className="vector-dimension-row"><span>{UI_COPY.vectorDimension}</span><button aria-pressed={is3D} className="vector-coefficient-toggle vector-dimension-toggle" type="button" onClick={() => props.onChange(next)}><span>{is3D ? UI_COPY.vectorDimension3D : UI_COPY.vectorDimension2D}</span><i /></button></div>;
}
