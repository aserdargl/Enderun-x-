import { SIMULATION_PAGE_CODES } from "../constants/simulationPageCodes";
import type { SimulationTopicId } from "../constants/simulationCatalogIds";

interface SimulationPageReferenceProps {
  readonly simulationId: SimulationTopicId;
}

/** Displays the stable reference code for the active animation page. */
export function SimulationPageReference(props: SimulationPageReferenceProps) {
  return <footer className="simulation-page-reference"><code>{SIMULATION_PAGE_CODES[props.simulationId]}</code></footer>;
}

