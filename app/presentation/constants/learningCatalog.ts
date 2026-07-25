import { UI_COPY } from "../../domain/constants/uiCopy";
import type { LearningSubject } from "../models/LearningCatalogModels";
import { getChemistryFoundations } from "./chemistryFoundations";
import { getMathematicsFoundations } from "./mathematicsFoundations";
import { getPhysicsFoundations, PHYSICS_FOUNDATION_IDS } from "./physicsFoundations";

export const DEFAULT_FOUNDATION_ID = PHYSICS_FOUNDATION_IDS.classicalMechanics;

/** Returns the complete learning hierarchy in the active interface language. */
export function getLearningSubjects(): readonly LearningSubject[] {
  return [
    { id: "mathematics", label: UI_COPY.mathematics, foundations: getMathematicsFoundations() },
    { id: "physics", label: UI_COPY.physics, foundations: getPhysicsFoundations() },
    { id: "chemistry", label: UI_COPY.chemistry, foundations: getChemistryFoundations() },
  ];
}
