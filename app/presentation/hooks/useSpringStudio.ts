import { SIMULATION_TOPIC_IDS, type SimulationTopicId } from "../constants/simulationCatalogIds";
import type { StudioDependencies } from "../models/StudioDependencies";
import type { UiLanguage } from "../../domain/constants/uiCopy";
import { useAnimationClock } from "./useAnimationClock";
import { useSpringControls } from "./useSpringControls";
import { useSpringGraphModels } from "./useSpringGraphModels";
import { useSpringSimulationModel } from "./useSpringSimulationModel";

/** Composes spring controls and derived read models. */
export function useSpringStudio(language: UiLanguage, activeSimulationId: SimulationTopicId, dependencies: StudioDependencies) {
  const controls = useSpringControls();
  const simulation = useSpringSimulationModel(controls, dependencies);
  const graphs = useSpringGraphModels(controls, simulation, language, dependencies);
  useAnimationClock(simulation.samples, graphs.setFrameIndex, activeSimulationId === SIMULATION_TOPIC_IDS.linearVibration);
  const layout = createLayout(simulation, graphs.frameIndex, controls.orientation, dependencies);
  return { ...controls, ...simulation, ...graphs, ...layout };
}

function createLayout(simulation: ReturnType<typeof useSpringSimulationModel>, frameIndex: number, orientation: ReturnType<typeof useSpringControls>["orientation"], dependencies: StudioDependencies) {
  const extension = simulation.mechanics.staticExtensionM;
  const massPosition = dependencies.springLayoutCalculator.getMassPosition(simulation.samples, frameIndex, orientation, extension);
  const equilibriumPosition = dependencies.springLayoutCalculator.getEquilibriumPosition(orientation, extension);
  return { massPosition, equilibriumPosition };
}

