import type { PropsWithChildren } from "react";
import { VISUALIZATION_RENDERERS } from "../models/VisualizationRenderer";
import type { VisualizationRenderer } from "../models/VisualizationRenderer";

type VisualizationSurfaceProps = PropsWithChildren<{
  readonly className: string;
  readonly renderer?: VisualizationRenderer;
}>;

/** Declares the shared interaction and renderer boundary for every visualization root. */
export function VisualizationSurface(props: VisualizationSurfaceProps) {
  const renderer = props.renderer ?? VISUALIZATION_RENDERERS.svg;
  return <section className={props.className} data-graph-surface="true" data-visualization-renderer={renderer}>{props.children}</section>;
}
