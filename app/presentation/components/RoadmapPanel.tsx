import { UI_COPY } from "../../domain/constants/uiCopy";

/** Renders the near-term module roadmap. */
export function RoadmapPanel() {
  return (
    <section className="roadmap-panel">
      <h2>{UI_COPY.roadmapTitle}</h2>
      <p>{UI_COPY.roadmapBody}</p>
    </section>
  );
}

