import { UI_COPY } from "../../domain/constants/uiCopy";
import type { SimulationMetricId } from "../../domain/entities/SimulationMetric";
import type { SystemOrientation } from "../../domain/entities/SystemOrientation";
import { GRAPH_LINE_MODES } from "../constants/graphConstants";
import type { GraphMetricDefinition } from "../models/GraphMetricDefinition";
import type { GraphRenderModel } from "../models/GraphRenderModel";
import { StandardGraphPanel } from "./graphs/StandardGraphPanel";

interface ResponseGraphProps {
  readonly model: GraphRenderModel;
  readonly metric: GraphMetricDefinition<SimulationMetricId>;
  readonly metricOptions: readonly GraphMetricDefinition<SimulationMetricId>[];
  readonly orientation: SystemOrientation;
  readonly onMetricChange: (value: SimulationMetricId) => void;
  readonly isStatic?: boolean;
  readonly title?: string;
}

/** Adapts spring-mass response data to the central graph system. */
export function ResponseGraph(props: ResponseGraphProps) {
  const title = props.title ?? UI_COPY.graphTitle;
  const mode = props.isStatic ? GRAPH_LINE_MODES.static : GRAPH_LINE_MODES.live;
  const className = `${props.orientation}${props.isStatic ? " static-response-panel" : ""}`;
  return <StandardGraphPanel className={className} metric={props.metric} metricOptions={props.metricOptions} mode={mode} model={props.model} onMetricChange={props.onMetricChange} title={title} xAxisLabel={UI_COPY.graphXAxis} />;
}

