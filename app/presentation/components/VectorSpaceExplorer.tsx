"use client";

import { UI_COPY } from "../../domain/constants/uiCopy";
import type { Vector3 } from "../../domain/entities/Vector3";
import { MatrixAnalysisService } from "../../domain/services/MatrixAnalysisService";
import { VectorLinearCombinationService } from "../../domain/services/VectorLinearCombinationService";
import { VectorSpaceAnalysisService } from "../../domain/services/VectorSpaceAnalysisService";
import { useVectorExplorerState } from "../hooks/useVectorExplorerState";
import { VECTOR_CANVAS, VECTOR_CANVAS_IDS, VECTOR_CANVAS_ZOOM } from "../constants/vectorExplorerConstants";
import { VECTOR_NOTATION_TYPES } from "../models/VectorNotationType";
import { VectorViewportService } from "../services/VectorViewportService";
import { VectorSpanWireframeService } from "../services/VectorSpanWireframeService";
import { VisualizationSurface } from "../visualization/components/VisualizationSurface";
import { useVisualizationCamera } from "../visualization/hooks/useVisualizationCamera";
import { VectorExplorerParameters } from "./VectorExplorerParameters";
import { VectorCanvasToolbar } from "./VectorCanvasToolbar";
import { VectorSpaceCanvas } from "./VectorSpaceCanvas";
import { VectorSpaceCanvas3D } from "./VectorSpaceCanvas3D";
import { VectorSpaceSummary } from "./VectorSpaceSummary";

const matrixService = new MatrixAnalysisService();
const analysisService = new VectorSpaceAnalysisService(matrixService);
const combinationService = new VectorLinearCombinationService();
const viewportService = new VectorViewportService();
const spanWireframeService = new VectorSpanWireframeService();

interface VectorSpaceExplorerProps {
  readonly exportTargetId: string;
}

/** Provides a multi-vector 2D, equation, and 3D linear-algebra laboratory. */
export function VectorSpaceExplorer(props: VectorSpaceExplorerProps) {
  const actions = useVectorExplorerState();
  const state = actions.state;
  const is3D = state.dimension === 3;
  const canvasId = is3D ? VECTOR_CANVAS_IDS.threeDimensional : VECTOR_CANVAS_IDS.twoDimensional;
  const canvasViewport = useVisualizationCamera(createCameraConfiguration(canvasId));
  const areCoefficientsActive = state.notation === VECTOR_NOTATION_TYPES.linearCombination && state.areCoefficientsEnabled;
  const target = combinationService.calculateTarget(state.vectors, state.coefficients, areCoefficientsActive);
  const analysis = analysisService.analyze(state.vectors, target, state.dimension);
  const viewport = viewportService.create(state.vectors, target, state.coefficients, areCoefficientsActive, state.dimension, canvasViewport.camera);
  const spanWireframe = spanWireframeService.create(state.vectors, analysis.rank, viewport.extent);
  const updateTarget = (value: Vector3) => updateTargetCoefficients(actions, value);
  return <section className="vector-space-workspace"><header className="vector-explorer-header"><div><p>{UI_COPY.vectorExplorerEyebrow}</p><h2>{UI_COPY.vectorExplorerTitle}</h2><span>{UI_COPY.vectorExplorerDescription}</span></div><button type="button" onClick={actions.reset}>{UI_COPY.resetPreset}</button></header><div className="vector-explorer-grid"><VectorExplorerParameters actions={actions} /><div className="vector-visuals" id={props.exportTargetId}><VisualizationSurface className="vector-canvas-panel"><div className="vector-canvas-heading"><h3>{is3D ? UI_COPY.vectorSpaceTitle3D : UI_COPY.vectorPlaneTitle}</h3><small>{is3D ? UI_COPY.vectorRotationHint : UI_COPY.vectorDragZoomHint}</small></div><div className="vector-canvas-stage"><VectorCanvasToolbar viewport={canvasViewport} />{is3D ? <VectorSpaceCanvas3D vectors={state.vectors} names={state.vectorNames} target={target} coefficients={state.coefficients} areCoefficientsEnabled={areCoefficientsActive} spanWireframe={spanWireframe} viewport={viewport} /> : <VectorSpaceCanvas vectors={state.vectors} names={state.vectorNames} target={target} coefficients={state.coefficients} areCoefficientsEnabled={areCoefficientsActive} analysis={analysis} viewport={viewport} onVectorChange={actions.updateVector} onTargetChange={updateTarget} />}</div></VisualizationSurface><VectorSpaceSummary analysis={analysis} dimension={state.dimension} /></div></div></section>;
}

function createCameraConfiguration(canvasId: string) {
  return { canvasId, canvasSize: VECTOR_CANVAS.size, centeredZoom: VECTOR_CANVAS_ZOOM.centered,
    buttonFactor: VECTOR_CANVAS_ZOOM.buttonFactor, wheelSensitivity: VECTOR_CANVAS_ZOOM.sensitivity,
    maximumWheelDelta: VECTOR_CANVAS_ZOOM.maximumWheelDelta, minimumZoom: VECTOR_CANVAS_ZOOM.minimum, maximumZoom: VECTOR_CANVAS_ZOOM.maximum };
}

function updateTargetCoefficients(actions: ReturnType<typeof useVectorExplorerState>, target: Vector3): void {
  const analysis = analysisService.analyze(actions.state.vectors, target, actions.state.dimension);
  if (analysis.coordinates) actions.updateCoefficients(analysis.coordinates);
}
