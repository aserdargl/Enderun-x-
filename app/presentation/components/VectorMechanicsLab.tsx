"use client";

import { useState } from "react";
import { UI_COPY } from "../../domain/constants/uiCopy";
import { useVectorMechanicsState } from "../hooks/useVectorMechanicsState";
import { VECTOR_MECHANICS_WORKSPACE_MODES, type VectorMechanicsWorkspaceMode } from "../models/VectorMechanicsWorkspaceMode";
import { vectorMechanicsService } from "../services/vectorMechanicsComposition";
import { ForceMotionLab } from "./ForceMotionLab";
import { VectorMechanicsCanvas } from "./VectorMechanicsCanvas";
import { VectorMechanicsControls } from "./VectorMechanicsControls";
import { VectorMechanicsSummary } from "./VectorMechanicsSummary";

interface VectorMechanicsLabProps {
  readonly exportTargetId: string;
}

/** Provides a physical force-resolution and equilibrium laboratory. */
export function VectorMechanicsLab(props: VectorMechanicsLabProps) {
  const state = useVectorMechanicsState();
  const [mode, setMode] = useState<VectorMechanicsWorkspaceMode>(VECTOR_MECHANICS_WORKSPACE_MODES.analysis);
  const analysis = vectorMechanicsService.analyze(state.forces);
  const forceAnalyses = state.forces.map((force) => vectorMechanicsService.analyze([force]));
  return <section className="vector-mechanics-workspace"><VectorMechanicsHeader mode={mode} onModeChange={setMode} onReset={state.reset} />{mode === VECTOR_MECHANICS_WORKSPACE_MODES.motion ? <ForceMotionLab exportTargetId={props.exportTargetId} /> : <div className="vector-mechanics-grid"><VectorMechanicsControls analyses={forceAnalyses} dimension={state.dimension} forces={state.forces} mode={state.definitionMode} revision={state.revision} onComponentChange={state.updateForce} onDimensionChange={state.changeDimension} onForceChange={state.replaceForce} onModeChange={state.setDefinitionMode} onPolarChange={state.updatePolar} onVectorCountChange={state.setVectorCount} /><div className="vector-mechanics-visuals" id={props.exportTargetId}><VectorMechanicsCanvas analysis={analysis} dimension={state.dimension} forces={state.forces} /><VectorMechanicsSummary analysis={analysis} /></div></div>}</section>;
}

function VectorMechanicsHeader(props: { readonly mode: VectorMechanicsWorkspaceMode; readonly onModeChange: (mode: VectorMechanicsWorkspaceMode) => void; readonly onReset: () => void }) {
  const isAnalysis = props.mode === VECTOR_MECHANICS_WORKSPACE_MODES.analysis;
  return <header className="vector-mechanics-header"><div><p>{UI_COPY.vectorMechanicsEyebrow}</p><h2>{UI_COPY.vectorMechanics}</h2><span>{isAnalysis ? UI_COPY.vectorMechanicsWorkspaceDescription : UI_COPY.forceMotionDescription}</span></div><div className="vector-mechanics-mode-actions"><button aria-pressed={isAnalysis} type="button" onClick={() => props.onModeChange(VECTOR_MECHANICS_WORKSPACE_MODES.analysis)}>{UI_COPY.vectorAnalysisMode}</button><button aria-pressed={!isAnalysis} type="button" onClick={() => props.onModeChange(VECTOR_MECHANICS_WORKSPACE_MODES.motion)}>{UI_COPY.forceMotionMode}</button>{isAnalysis && <button className="reset" type="button" onClick={props.onReset}>{UI_COPY.resetPreset}</button>}</div></header>;
}
