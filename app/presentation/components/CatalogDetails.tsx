import { UI_COPY } from "../../domain/constants/uiCopy";
import type { SimulationTopicId } from "../constants/simulationCatalogIds";
import type { LearningFoundation, SimulationDefinition } from "../models/LearningCatalogModels";

interface CatalogDetailsProps {
  readonly activeSimulationId: SimulationTopicId;
  readonly foundation: LearningFoundation;
  readonly onSimulationSelect: (simulation: SimulationDefinition) => void;
}

/** Renders the options belonging to the selected catalog foundation. */
export function CatalogDetails(props: CatalogDetailsProps) {
  return (
    <section className="catalog-details" aria-live="polite">
      <p>{UI_COPY.selectedCatalogTopic}</p>
      <h2>{props.foundation.label}</h2>
      {props.foundation.simulations.length === 0 && <span className="catalog-empty">{UI_COPY.catalogEmpty}</span>}
      {props.foundation.simulations.map((simulation) => renderSimulation(props, simulation))}
    </section>
  );
}

function renderSimulation(props: CatalogDetailsProps, simulation: SimulationDefinition) {
  const isActive = simulation.id === props.activeSimulationId;
  return (
    <div className="simulation-group" key={simulation.id}>
      <button aria-current={isActive ? "page" : undefined} className={`simulation-link${isActive ? " is-active" : ""}`} type="button" disabled={!simulation.isAvailable} title={simulation.isAvailable ? undefined : UI_COPY.plannedSimulation} onClick={() => simulation.isAvailable && props.onSimulationSelect(simulation)}>{simulation.label}</button>
    </div>
  );
}
