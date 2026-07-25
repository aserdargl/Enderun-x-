import { lazy, Suspense } from "react";
import { SIMULATION_TOPIC_IDS, type SimulationTopicId } from "../constants/simulationCatalogIds";
import { WorkspaceLoadingFallback } from "./WorkspaceLoadingFallback";

const CalculusWorkspace = lazy(() => import("./CalculusWorkspace").then((module) => ({ default: module.CalculusWorkspace })));
const MatrixLab = lazy(() => import("./MatrixLab").then((module) => ({ default: module.MatrixLab })));
const TensorTopicPlaceholder = lazy(() => import("./TensorTopicPlaceholder").then((module) => ({ default: module.TensorTopicPlaceholder })));
const VectorMechanicsLab = lazy(() => import("./VectorMechanicsLab").then((module) => ({ default: module.VectorMechanicsLab })));
const VectorSpaceExplorer = lazy(() => import("./VectorSpaceExplorer").then((module) => ({ default: module.VectorSpaceExplorer })));

const LAZY_WORKSPACE_IDS: readonly SimulationTopicId[] = [
  SIMULATION_TOPIC_IDS.calculusWorkbench,
  SIMULATION_TOPIC_IDS.matricesMatrixAlgebra,
  SIMULATION_TOPIC_IDS.tensorsMultidimensionalArrays,
  SIMULATION_TOPIC_IDS.vectorMechanics,
  SIMULATION_TOPIC_IDS.vectorsVectorSpaces,
];

interface LazyStudioWorkspaceProps {
  readonly exportTargetId: string;
  readonly simulationId: SimulationTopicId;
  readonly onOpenTensorTopic: () => void;
}

/** Reports whether a simulation is served by an on-demand workspace. */
export function isLazyStudioWorkspace(id: SimulationTopicId): boolean {
  return LAZY_WORKSPACE_IDS.includes(id);
}

/** Loads only the selected heavyweight workspace. */
export function LazyStudioWorkspace(props: LazyStudioWorkspaceProps) {
  return <Suspense fallback={<WorkspaceLoadingFallback />}>{renderWorkspace(props)}</Suspense>;
}

function renderWorkspace(props: LazyStudioWorkspaceProps) {
  if (props.simulationId === SIMULATION_TOPIC_IDS.calculusWorkbench) return <CalculusWorkspace />;
  if (props.simulationId === SIMULATION_TOPIC_IDS.matricesMatrixAlgebra) return <MatrixLab exportTargetId={props.exportTargetId} onOpenTensorTopic={props.onOpenTensorTopic} />;
  if (props.simulationId === SIMULATION_TOPIC_IDS.tensorsMultidimensionalArrays) return <TensorTopicPlaceholder exportTargetId={props.exportTargetId} />;
  if (props.simulationId === SIMULATION_TOPIC_IDS.vectorMechanics) return <VectorMechanicsLab exportTargetId={props.exportTargetId} />;
  if (props.simulationId === SIMULATION_TOPIC_IDS.vectorsVectorSpaces) return <VectorSpaceExplorer exportTargetId={props.exportTargetId} />;
  return null;
}

