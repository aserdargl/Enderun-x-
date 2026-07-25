import { useForceMotionState } from "../hooks/useForceMotionState";
import { forceMotionService } from "../services/vectorMechanicsComposition";
import { ForceMotionCanvas } from "./ForceMotionCanvas";
import { ForceMotionControls } from "./ForceMotionControls";
import { ForceMotionSummary } from "./ForceMotionSummary";

interface ForceMotionLabProps { readonly exportTargetId: string; }

/** Provides an interactive Newtonian force-and-motion activity. */
export function ForceMotionLab({ exportTargetId }: ForceMotionLabProps) {
  const state = useForceMotionState(forceMotionService);
  if (!state.analysis.isSuccess) return null;
  return <div className="force-motion-grid"><ForceMotionControls activeForceId={state.activeForceId} forces={state.forces} frictionCoefficient={state.frictionCoefficient} isFrictionEnabled={state.isFrictionEnabled} isRunning={state.isRunning} mass={state.mass} objectType={state.objectType} onAddForce={state.addForce} onFrictionChange={state.setFrictionCoefficient} onFrictionToggle={state.setFrictionEnabled} onForceChange={state.updateForce} onForceColorChange={state.updateForceColor} onMassChange={state.setMass} onObjectChange={state.setObjectType} onRemoveForce={state.removeForce} onReset={state.reset} onRunningChange={state.setRunning} onSelectForce={state.selectForce} /><div className="force-motion-visuals" id={exportTargetId}><ForceMotionCanvas activeForceId={state.activeForceId} analysis={state.analysis.value} body={state.body} forces={state.forces} objectType={state.objectType} onApplicationPointChange={state.updateApplicationPoint} /><ForceMotionSummary analysis={state.analysis.value} body={state.body} isRunning={state.isRunning} /></div></div>;
}
