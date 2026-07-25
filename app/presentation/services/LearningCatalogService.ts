import type { LearningFoundation, LearningSubject } from "../models/LearningCatalogModels";

export class LearningCatalogService {
  /** Finds a foundation by its stable catalog identifier. */
  public findFoundation(subjects: readonly LearningSubject[], foundationId: string): LearningFoundation | undefined {
    return subjects.flatMap((subject) => subject.foundations).find((foundation) => foundation.id === foundationId);
  }

  /** Finds the foundation that owns a simulation. */
  public findFoundationBySimulation(subjects: readonly LearningSubject[], simulationId: string): LearningFoundation | undefined {
    return subjects.flatMap((subject) => subject.foundations).find((foundation) => foundation.simulations.some((simulation) => simulation.id === simulationId));
  }
}
