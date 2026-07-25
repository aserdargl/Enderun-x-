import type { GraphLineMode } from "../../constants/graphConstants";
import type { GraphMetricDefinition } from "../../models/GraphMetricDefinition";
import type { GraphRenderModel } from "../../models/GraphRenderModel";
import { VisualizationSurface } from "../../visualization/components/VisualizationSurface";
import { GraphMetricSelector } from "../GraphMetricSelector";
import { CartesianLineGraph } from "./CartesianLineGraph";

interface StandardGraphPanelProps<TId extends string> {
  readonly className?: string;
  readonly metric: GraphMetricDefinition<TId>;
  readonly metricOptions: readonly GraphMetricDefinition<TId>[];
  readonly mode: GraphLineMode;
  readonly model: GraphRenderModel;
  readonly onMetricChange: (value: TId) => void;
  readonly title: string;
  readonly xAxisLabel: string;
}

/** Renders the shared Enderun graph shell and Cartesian plot. */
export function StandardGraphPanel<TId extends string>(props: StandardGraphPanelProps<TId>) {
  const panelClassName = `graph-panel${props.className ? ` ${props.className}` : ""}`;
  return <VisualizationSurface className={panelClassName}>{renderHeader(props)}<CartesianLineGraph ariaLabel={`${props.title}: ${props.metric.axisLabel}`} mode={props.mode} model={props.model} xAxisLabel={props.xAxisLabel} yAxisLabel={props.metric.axisLabel} /></VisualizationSurface>;
}

function renderHeader<TId extends string>(props: StandardGraphPanelProps<TId>) {
  return <div className="panel-title-row"><h2>{props.title}</h2><div className="graph-panel-controls"><span>{props.metric.unit}</span><GraphMetricSelector options={props.metricOptions} value={props.metric.id} onChange={props.onMetricChange} /></div></div>;
}
