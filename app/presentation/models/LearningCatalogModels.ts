import type { SimulationTopicId } from "../constants/simulationCatalogIds";

export interface SimulationDefinition {
  readonly id: SimulationTopicId;
  readonly label: string;
  readonly isAvailable?: boolean;
  readonly defaultPresetId?: string;
}

export interface LearningFoundation {
  readonly id: string;
  readonly label: string;
  readonly simulations: readonly SimulationDefinition[];
}

export interface LearningSubject {
  readonly id: string;
  readonly label: string;
  readonly foundations: readonly LearningFoundation[];
}
