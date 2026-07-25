import { UI_COPY } from "../../domain/constants/uiCopy";
import type { Vector2 } from "../../domain/entities/Vector2";
import { FORCE_ACTIVE_SELECTOR_TEXT_COLOR, FORCE_MOTION_LIMITS } from "../constants/forceMotionConstants";
import { FORCE_MOTION_OBJECT_TYPES, type ForceMotionObjectType } from "../models/ForceMotionObjectType";
import type { ForceMotionVisualForce } from "../models/ForceMotionVisualForce";
import { ForceMotionNumberControl } from "./ForceMotionNumberControl";

interface ForceMotionControlsProps {
  readonly activeForceId: string;
  readonly forces: readonly ForceMotionVisualForce[];
  readonly frictionCoefficient: number;
  readonly isFrictionEnabled: boolean;
  readonly isRunning: boolean;
  readonly mass: number;
  readonly objectType: ForceMotionObjectType;
  readonly onAddForce: () => void;
  readonly onFrictionChange: (value: number) => void;
  readonly onFrictionToggle: (value: boolean) => void;
  readonly onForceChange: (id: string, axis: keyof Vector2, value: number) => void;
  readonly onForceColorChange: (id: string, color: string) => void;
  readonly onMassChange: (value: number) => void;
  readonly onObjectChange: (value: ForceMotionObjectType) => void;
  readonly onRemoveForce: (id: string) => void;
  readonly onReset: () => void;
  readonly onRunningChange: (value: boolean) => void;
  readonly onSelectForce: (id: string) => void;
}

/** Coordinates object, resistance, and multiple applied-force inputs. */
export function ForceMotionControls(props: ForceMotionControlsProps) {
  return <section className="force-motion-controls"><h3>{UI_COPY.forceMotionMode}</h3><ObjectSelector value={props.objectType} onChange={props.onObjectChange} /><ForceMotionNumberControl label={UI_COPY.forceMotionMass} manualMin={FORCE_MOTION_LIMITS.mass.physicalMinimum} max={FORCE_MOTION_LIMITS.mass.maximum} min={FORCE_MOTION_LIMITS.mass.minimum} step={FORCE_MOTION_LIMITS.mass.step} unit={UI_COPY.kilograms} value={props.mass} onChange={props.onMassChange} /><FrictionControl {...props} /><ForceList {...props} /><div className="force-motion-actions"><button className="primary" type="button" onClick={() => props.onRunningChange(!props.isRunning)}>{props.isRunning ? UI_COPY.pauseMotion : UI_COPY.startMotion}</button><button type="button" onClick={props.onReset}>{UI_COPY.resetPreset}</button></div></section>;
}

function ObjectSelector(props: { readonly value: ForceMotionObjectType; readonly onChange: (value: ForceMotionObjectType) => void }) {
  return <label className="force-motion-select"><span>{UI_COPY.motionObject}</span><select value={props.value} onChange={(event) => props.onChange(event.target.value as ForceMotionObjectType)}><option value={FORCE_MOTION_OBJECT_TYPES.car}>{UI_COPY.carObject}</option><option value={FORCE_MOTION_OBJECT_TYPES.crate}>{UI_COPY.crateObject}</option></select></label>;
}

function FrictionControl(props: ForceMotionControlsProps) {
  const limit = FORCE_MOTION_LIMITS.friction;
  return <div className="force-motion-friction"><label className="force-motion-switch"><input checked={props.isFrictionEnabled} type="checkbox" onChange={(event) => props.onFrictionToggle(event.target.checked)} /><span>{UI_COPY.frictionEnabled}</span></label><ForceMotionNumberControl decimals={2} isDisabled={!props.isFrictionEnabled} label={UI_COPY.forceMotionFriction} manualMin={limit.physicalMinimum} max={limit.maximum} min={limit.minimum} step={limit.step} unit="" value={props.frictionCoefficient} onChange={props.onFrictionChange} /></div>;
}

function ForceList(props: ForceMotionControlsProps) {
  return <section className="force-motion-force-list"><header><h4>{UI_COPY.forceMotionAppliedForces}</h4><button disabled={props.forces.length >= FORCE_MOTION_LIMITS.maximumForces} type="button" onClick={props.onAddForce}>+ {UI_COPY.addForce}</button></header>{props.forces.map((force, index) => <ForceRow force={force} index={index} key={force.id} props={props} />)}</section>;
}

function ForceRow({ force, index, props }: { readonly force: ForceMotionVisualForce; readonly index: number; readonly props: ForceMotionControlsProps }) {
  const limit = FORCE_MOTION_LIMITS.force;
  const isActive = props.activeForceId === force.id;
  const selectorStyle = { backgroundColor: isActive ? force.color : undefined, borderColor: force.color, color: isActive ? FORCE_ACTIVE_SELECTOR_TEXT_COLOR : force.color };
  return <fieldset className={isActive ? "is-active" : ""}><legend><button aria-label={`${UI_COPY.selectForceApplication} F${index + 1}`} aria-pressed={isActive} className="force-motion-force-selector" style={selectorStyle} type="button" onClick={() => props.onSelectForce(force.id)}>F{index + 1}</button><ColorPicker color={force.color} index={index} onChange={(color) => props.onForceColorChange(force.id, color)} /><button aria-label={`${UI_COPY.removeForce} F${index + 1}`} disabled={props.forces.length <= FORCE_MOTION_LIMITS.minimumForces} type="button" onClick={() => props.onRemoveForce(force.id)}>×</button></legend><ForceMotionNumberControl label="Fx" max={limit.maximum} min={limit.minimum} step={limit.step} unit={UI_COPY.newtons} value={force.vector.x} onChange={(value) => props.onForceChange(force.id, "x", value)} /><ForceMotionNumberControl label="Fy" max={limit.maximum} min={limit.minimum} step={limit.step} unit={UI_COPY.newtons} value={force.vector.y} onChange={(value) => props.onForceChange(force.id, "y", value)} /></fieldset>;
}

function ColorPicker(props: { readonly color: string; readonly index: number; readonly onChange: (color: string) => void }) {
  return <label className="force-motion-color-picker"><span>{UI_COPY.forceColor}</span><input aria-label={`${UI_COPY.forceColor} F${props.index + 1}`} type="color" value={props.color} onInput={(event) => props.onChange(event.currentTarget.value)} /></label>;
}
