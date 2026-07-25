import { getEquationDefinition } from "../../domain/constants/equationCatalog";
import type { ParameterBoundary } from "../../domain/constants/parameterBoundaryConstants";
import { UI_COPY } from "../../domain/constants/uiCopy";
import type { EquationId } from "../../domain/entities/EquationDefinition";
import type { Result } from "../../shared/Result";
import { getSimulationPresets } from "../constants/presets";
import { IMAGE_EXPORT_TARGET_IDS } from "../constants/imageExportConstants";
import { SIMULATION_TOPIC_IDS } from "../constants/simulationCatalogIds";
import type { useSpringStudio } from "../hooks/useSpringStudio";
import type { useStudioExternalTools } from "../hooks/useStudioExternalTools";
import { openSimulation, type useStudioNavigation } from "../hooks/useStudioNavigation";
import type { StudioDependencies } from "../models/StudioDependencies";
import type { SimulationDefinition } from "../models/LearningCatalogModels";
import { findLearningPath } from "../services/LearningTreeService";
import { applyPreset, applyRelease, updateParameter } from "../services/StudioParameterUpdater";
import { AppHeader } from "./AppHeader";
import { CatalogRail } from "./CatalogRail";
import { CalculusLab } from "./CalculusLab";
import { EquationBrowser } from "./EquationBrowser";
import { EquationPanel } from "./EquationPanel";
import { EquationSymbolsWindow } from "./EquationSymbolsWindow";
import { LearningHome } from "./LearningHome";
import { MatrixLab } from "./MatrixLab";
import { SimulationWorkspace } from "./SimulationWorkspace";
import { TensorTopicPlaceholder } from "./TensorTopicPlaceholder";
import { VectorMechanicsLab } from "./VectorMechanicsLab";
import { VectorSpaceExplorer } from "./VectorSpaceExplorer";

interface StudioShellProps {
  readonly navigation: ReturnType<typeof useStudioNavigation>;
  readonly spring: ReturnType<typeof useSpringStudio>;
  readonly external: ReturnType<typeof useStudioExternalTools>;
  readonly dependencies: StudioDependencies;
}

/** Renders home and active simulation workspaces from injected studio state. */
export function StudioShell(props: StudioShellProps) {
  const select = (simulation: SimulationDefinition) => selectSimulation(simulation, props);
  return <><div hidden={!props.navigation.isHome}><LearningHome initialNodeId={props.navigation.initialNodeId} language={props.navigation.language} tree={props.navigation.tree} onLanguageChange={props.navigation.setLanguage} onSimulationSelect={select} /></div><main className="app-shell" hidden={props.navigation.isHome}>{renderHeader(props)}<CatalogRail activeSimulationId={props.navigation.activeSimulationId} key={props.navigation.activeSimulationId} onSimulationSelect={select} />{renderActiveWorkspace(props)}</main></>;
}

function renderHeader(props: StudioShellProps) {
  const labels = findLearningPath(props.navigation.tree, props.navigation.activeSimulationId).map((node) => node.label);
  return <AppHeader contextLabels={labels} exportError={props.external.exportError} isExporting={props.external.isExporting} language={props.navigation.language} onExport={props.external.exportImage} onHome={() => props.navigation.setIsHome(true)} onLanguageChange={props.navigation.setLanguage} />;
}

function renderActiveWorkspace(props: StudioShellProps) {
  const id = props.navigation.activeSimulationId;
  if (id === SIMULATION_TOPIC_IDS.vectorsVectorSpaces) return <VectorSpaceExplorer exportTargetId={IMAGE_EXPORT_TARGET_IDS.simulation} />;
  if (id === SIMULATION_TOPIC_IDS.vectorMechanics) return <VectorMechanicsLab exportTargetId={IMAGE_EXPORT_TARGET_IDS.simulation} />;
  if (id === SIMULATION_TOPIC_IDS.matricesMatrixAlgebra) return <MatrixLab exportTargetId={IMAGE_EXPORT_TARGET_IDS.simulation} onOpenTensorTopic={() => props.navigation.setActiveSimulationId(SIMULATION_TOPIC_IDS.tensorsMultidimensionalArrays)} />;
  if (id === SIMULATION_TOPIC_IDS.tensorsMultidimensionalArrays) return <TensorTopicPlaceholder exportTargetId={IMAGE_EXPORT_TARGET_IDS.simulation} />;
  if (id === SIMULATION_TOPIC_IDS.calculusWorkbench) return <CalculusLab detector={props.dependencies.calculusVariableDetector} exportTargetId={IMAGE_EXPORT_TARGET_IDS.simulation} service={props.dependencies.calculusService} />;
  return renderSpringWorkspace(props);
}

function renderSpringWorkspace(props: StudioShellProps) {
  const handlers = createSpringHandlers(props);
  return <><EquationPanel activeEquationId={props.spring.equationId} systemTitle={UI_COPY.linearVibration} isPopupBlocked={props.external.equationWindow.isBlocked || props.external.symbolWindow.isBlocked} orientation={props.spring.state.orientation} onOpenEquations={props.external.equationWindow.open} onOpenSymbols={props.external.symbolWindow.open} /><SimulationWorkspace {...props.spring} activeEquationId={props.spring.equationId} exportTargetId={IMAGE_EXPORT_TARGET_IDS.simulation} dragService={props.dependencies.massDragService} {...handlers} />{renderEquationBrowser(props)}{renderEquationSymbolsWindow(props)}</>;
}

function createSpringHandlers(props: StudioShellProps) {
  const onParameterChange = (id: string, value: number) => props.spring.setParameters(updateParameter(props.spring.parameters, id, value));
  const onParameterBoundaryChange = (id: string, boundary: ParameterBoundary, value: number) => applyBoundaryUpdate(props, id, boundary, value);
  const onRelease = (positionM: number, velocityMPerS: number) => props.spring.setParameters(applyRelease(props.spring.parameters, positionM, velocityMPerS));
  return { onParameterChange, onParameterBoundaryChange, onOrientationChange: props.spring.setOrientation, onGraphMetricChange: props.spring.setGraphMetricId, onStaticGraphMetricChange: props.spring.setStaticGraphMetricId, onRelease };
}

function applyBoundaryUpdate(props: StudioShellProps, id: string, boundary: ParameterBoundary, value: number): Result<void> {
  const result = props.dependencies.parameterBoundaryUpdater.execute(props.spring.parameters, id, boundary, value);
  if (!result.isSuccess) return result;
  props.spring.setParameters(result.value);
  return { isSuccess: true, value: undefined };
}

function renderEquationBrowser(props: StudioShellProps) {
  if (!props.external.equationWindow.container) return null;
  const select = (id: EquationId) => selectEquation(id, props);
  return <EquationBrowser activeEquationId={props.spring.equationId} container={props.external.equationWindow.container} orientation={props.spring.state.orientation} onClose={props.external.equationWindow.close} onSelect={select} />;
}

function renderEquationSymbolsWindow(props: StudioShellProps) {
  if (!props.external.symbolWindow.container) return null;
  const equation = getEquationDefinition(props.spring.equationId, props.spring.state.orientation);
  return <EquationSymbolsWindow container={props.external.symbolWindow.container} equation={equation} onClose={props.external.symbolWindow.close} />;
}

function selectEquation(id: EquationId, props: StudioShellProps): void {
  props.spring.setEquationId(id);
  props.external.equationWindow.close();
}

function selectSimulation(simulation: SimulationDefinition, props: StudioShellProps): void {
  openSimulation(simulation, props.navigation);
  props.external.equationWindow.close();
  props.external.symbolWindow.close();
  const preset = getSimulationPresets().find((item) => item.id === simulation.defaultPresetId);
  if (preset) props.spring.setParameters(applyPreset(props.spring.parameters, preset));
}
