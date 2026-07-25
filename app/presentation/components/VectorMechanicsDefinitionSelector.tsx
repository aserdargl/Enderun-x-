import { UI_COPY } from "../../domain/constants/uiCopy";
import type { VectorDimension } from "../../domain/entities/VectorDimension";
import { VECTOR_MECHANICS_DEFINITION_MODES, type VectorMechanicsDefinitionMode } from "../models/VectorMechanicsDefinitionMode";

interface VectorMechanicsDefinitionSelectorProps {
  readonly dimension: VectorDimension;
  readonly mode: VectorMechanicsDefinitionMode;
  readonly onDimensionChange: (value: VectorDimension) => void;
  readonly onModeChange: (value: VectorMechanicsDefinitionMode) => void;
}

/** Selects synchronized vector definition and spatial dimension modes. */
export function VectorMechanicsDefinitionSelector(props: VectorMechanicsDefinitionSelectorProps) {
  return <section className="force-definition-selector"><label><span>{UI_COPY.vectorDefinitionMethod}</span><select value={props.mode} onChange={(event) => props.onModeChange(event.target.value as VectorMechanicsDefinitionMode)}><option value={VECTOR_MECHANICS_DEFINITION_MODES.components}>{UI_COPY.cartesianComponents}</option><option value={VECTOR_MECHANICS_DEFINITION_MODES.unitVector}>{UI_COPY.unitVectorNotation}</option><option value={VECTOR_MECHANICS_DEFINITION_MODES.magnitudeDirection}>{UI_COPY.magnitudeDirection}</option></select></label><div aria-label={UI_COPY.vectorDimension} role="group"><button aria-pressed={props.dimension === 2} type="button" onClick={() => props.onDimensionChange(2)}>2D</button><button aria-pressed={props.dimension === 3} type="button" onClick={() => props.onDimensionChange(3)}>3D</button></div></section>;
}

