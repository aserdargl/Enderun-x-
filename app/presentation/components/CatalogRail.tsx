import { useState } from "react";
import { DEFAULT_FOUNDATION_ID, getLearningSubjects } from "../constants/learningCatalog";
import type { SimulationTopicId } from "../constants/simulationCatalogIds";
import type { SimulationDefinition } from "../models/LearningCatalogModels";
import { LearningCatalogService } from "../services/LearningCatalogService";
import { CatalogDetails } from "./CatalogDetails";
import { LearningCatalog } from "./LearningCatalog";

interface CatalogRailProps {
  readonly activeSimulationId: SimulationTopicId;
  readonly onSimulationSelect: (simulation: SimulationDefinition) => void;
}

const learningCatalogService = new LearningCatalogService();

/** Coordinates catalog selection and its contextual detail panel. */
export function CatalogRail(props: CatalogRailProps) {
  const subjects = getLearningSubjects();
  const activeFoundation = learningCatalogService.findFoundationBySimulation(subjects, props.activeSimulationId);
  const [foundationId, setFoundationId] = useState(activeFoundation?.id ?? DEFAULT_FOUNDATION_ID);
  const foundation = learningCatalogService.findFoundation(subjects, foundationId);
  return (
    <aside className="catalog-rail">
      <LearningCatalog subjects={subjects} selectedFoundationId={foundationId} onFoundationSelect={setFoundationId} />
      {foundation && <CatalogDetails activeSimulationId={props.activeSimulationId} foundation={foundation} onSimulationSelect={props.onSimulationSelect} />}
    </aside>
  );
}
