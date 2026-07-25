import { VECTOR_ARROW_MARKER } from "../constants/vectorExplorerConstants";

interface VectorArrowDefinitionsProps {
  readonly count: number;
  readonly idPrefix: string;
}

/** Defines the shared, refined arrowheads used by vector canvases. */
export function VectorArrowDefinitions(props: VectorArrowDefinitionsProps) {
  const ids = [...Array.from({ length: props.count }, (_, index) => `vector-${index}`), "target"];
  return <defs>{ids.map((id) => renderMarker(id, props.idPrefix))}</defs>;
}

function renderMarker(id: string, prefix: string) {
  const marker = VECTOR_ARROW_MARKER;
  return <marker id={`${prefix}${id}`} key={id} markerHeight={marker.height} markerWidth={marker.width} orient="auto" refX={marker.refX} refY={marker.refY}><path className={`vector-arrowhead ${id}`} d={marker.path} /></marker>;
}

