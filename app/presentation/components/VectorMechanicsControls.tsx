import { UI_COPY } from "../../domain/constants/uiCopy";
import type { VectorDimension } from "../../domain/entities/VectorDimension";
import type { Vector3 } from "../../domain/entities/Vector3";
import type { VectorMechanicsAnalysis } from "../../domain/entities/VectorMechanicsAnalysis";
import { VECTOR_MECHANICS_FORCE_LABELS } from "../constants/vectorMechanicsConstants";
import { VECTOR_MECHANICS_DEFINITION_MODES, type VectorMechanicsDefinitionMode } from "../models/VectorMechanicsDefinitionMode";
import { ForceComponentEditor } from "./ForceComponentEditor";
import { MagnitudeDirectionEditor } from "./MagnitudeDirectionEditor";
import { UnitVectorForceInput } from "./UnitVectorForceInput";
import { VectorCountStepper } from "./VectorCountStepper";
import { VectorMechanicsDefinitionSelector } from "./VectorMechanicsDefinitionSelector";

interface VectorMechanicsControlsProps {
  readonly analyses: readonly VectorMechanicsAnalysis[];
  readonly dimension: VectorDimension;
  readonly forces: readonly Vector3[];
  readonly mode: VectorMechanicsDefinitionMode;
  readonly revision: number;
  readonly onComponentChange: (index: number, axis: keyof Vector3, value: number) => void;
  readonly onDimensionChange: (value: VectorDimension) => void;
  readonly onForceChange: (index: number, value: Vector3) => void;
  readonly onModeChange: (value: VectorMechanicsDefinitionMode) => void;
  readonly onPolarChange: (index: number, magnitude: number, azimuth: number, elevation: number) => void;
  readonly onVectorCountChange: (value: number) => void;
}

/** Coordinates synchronized physical-force definition methods. */
export function VectorMechanicsControls(props: VectorMechanicsControlsProps) {
  return <section className="vector-mechanics-controls"><h3>{UI_COPY.appliedForces}</h3><VectorMechanicsDefinitionSelector dimension={props.dimension} mode={props.mode} onDimensionChange={props.onDimensionChange} onModeChange={props.onModeChange} /><VectorCountStepper value={props.forces.length} onChange={props.onVectorCountChange} />{props.forces.map((force, index) => <ForceEditor force={force} index={index} key={index} props={props} />)}</section>;
}

function ForceEditor({ force, index, props }: { readonly force: Vector3; readonly index: number; readonly props: VectorMechanicsControlsProps }) {
  const label = `${UI_COPY.forceLabel} ${VECTOR_MECHANICS_FORCE_LABELS[index]}`;
  return <fieldset><legend>{label}</legend>{renderDefinition(force, index, label, props)}</fieldset>;
}

function renderDefinition(force: Vector3, index: number, label: string, props: VectorMechanicsControlsProps) {
  if (props.mode === VECTOR_MECHANICS_DEFINITION_MODES.unitVector) return <UnitVectorForceInput dimension={props.dimension} force={force} key={`${props.dimension}-${props.revision}`} label={label} onChange={(value) => props.onForceChange(index, value)} />;
  if (props.mode === VECTOR_MECHANICS_DEFINITION_MODES.magnitudeDirection) return <MagnitudeDirectionEditor analysis={props.analyses[index]} dimension={props.dimension} onChange={(magnitude, azimuth, elevation) => props.onPolarChange(index, magnitude, azimuth, elevation)} />;
  return <><ForceComponentEditor axis="x" label={UI_COPY.horizontalForce} value={force.x} onChange={(axis, value) => props.onComponentChange(index, axis, value)} /><ForceComponentEditor axis="y" label={UI_COPY.verticalForce} value={force.y} onChange={(axis, value) => props.onComponentChange(index, axis, value)} />{props.dimension === 3 && <ForceComponentEditor axis="z" label={UI_COPY.depthForce} value={force.z} onChange={(axis, value) => props.onComponentChange(index, axis, value)} />}</>;
}
