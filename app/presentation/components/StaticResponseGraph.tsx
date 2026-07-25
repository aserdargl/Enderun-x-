import { UI_COPY } from "../../domain/constants/uiCopy";
import type { SimulationMetricId } from "../../domain/entities/SimulationMetric";
import type { SystemOrientation } from "../../domain/entities/SystemOrientation";
import type { GraphMetricDefinition } from "../models/GraphMetricDefinition";
import type { GraphRenderModel } from "../models/GraphRenderModel";
import { ResponseGraph } from "./ResponseGraph";

interface StaticResponseGraphProps {
  readonly model: GraphRenderModel;
  readonly metric: GraphMetricDefinition<SimulationMetricId>;
  readonly metricOptions: readonly GraphMetricDefinition<SimulationMetricId>[];
  readonly orientation: SystemOrientation;
  readonly onMetricChange: (value: SimulationMetricId) => void;
}

/** Renders the complete, non-animated response for the current parameters. */
export function StaticResponseGraph(props: StaticResponseGraphProps) {
  return <ResponseGraph model={props.model} metric={props.metric} metricOptions={props.metricOptions} orientation={props.orientation} onMetricChange={props.onMetricChange} isStatic title={UI_COPY.staticGraphTitle} />;
}
