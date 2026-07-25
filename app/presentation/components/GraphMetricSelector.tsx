import type { ChangeEvent } from "react";
import { UI_COPY } from "../../domain/constants/uiCopy";
import type { GraphMetricDefinition } from "../models/GraphMetricDefinition";

interface GraphMetricSelectorProps<TId extends string> {
  readonly options: readonly GraphMetricDefinition<TId>[];
  readonly value: TId;
  readonly onChange: (value: TId) => void;
}

/** Selects the single physical quantity rendered by one graph panel. */
export function GraphMetricSelector<TId extends string>(props: GraphMetricSelectorProps<TId>) {
  const change = (event: ChangeEvent<HTMLSelectElement>) => props.onChange(event.target.value as TId);
  return <label className="graph-metric-selector"><span>{UI_COPY.graphDisplayedQuantity}</span><select aria-label={UI_COPY.graphDisplayedQuantity} value={props.value} onChange={change}>{props.options.map(renderOption)}</select></label>;
}

function renderOption<TId extends string>(option: GraphMetricDefinition<TId>) {
  return <option key={option.id} value={option.id}>{option.label}</option>;
}
