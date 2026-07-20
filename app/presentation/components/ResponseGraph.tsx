import { SVG_GRAPH_HEIGHT, SVG_GRAPH_WIDTH } from "../../domain/constants/simulationConstants";
import { UI_COPY } from "../../domain/constants/uiCopy";

interface ResponseGraphProps {
  readonly path: string;
}

/** Renders the displacement response chart. */
export function ResponseGraph(props: ResponseGraphProps) {
  return (
    <section className="graph-panel">
      <div className="panel-title-row">
        <h2>{UI_COPY.graphTitle}</h2>
        <span>{UI_COPY.graphUnit}</span>
      </div>
      <svg viewBox={`0 0 ${SVG_GRAPH_WIDTH} ${SVG_GRAPH_HEIGHT}`} role="img">
        <line x1="18" y1="105" x2="622" y2="105" />
        <polyline points={props.path} />
      </svg>
    </section>
  );
}

