import { UI_COPY } from "../../domain/constants/uiCopy";
import type { VectorMechanicsAnalysis } from "../../domain/entities/VectorMechanicsAnalysis";
import { VECTOR_MECHANICS_DECIMALS } from "../constants/vectorMechanicsConstants";

interface VectorMechanicsSummaryProps {
  readonly analysis: VectorMechanicsAnalysis;
}

/** Presents the physical interpretation of the resultant force. */
export function VectorMechanicsSummary({ analysis }: VectorMechanicsSummaryProps) {
  return <section className="vector-mechanics-summary"><h3>{UI_COPY.resultantForce}</h3><dl><ResultRow label="Rₓ" value={`${format(analysis.resultant.x)} ${UI_COPY.newtons}`} /><ResultRow label="Rᵧ" value={`${format(analysis.resultant.y)} ${UI_COPY.newtons}`} /><ResultRow label="Rz" value={`${format(analysis.resultant.z)} ${UI_COPY.newtons}`} /><ResultRow label={UI_COPY.magnitude} value={`${format(analysis.magnitude)} ${UI_COPY.newtons}`} /><ResultRow label={UI_COPY.azimuth} value={`${format(analysis.azimuthDegrees)}°`} /><ResultRow label={UI_COPY.elevation} value={`${format(analysis.elevationDegrees)}°`} /></dl><p className={analysis.isInEquilibrium ? "is-equilibrium" : ""}>{analysis.isInEquilibrium ? UI_COPY.systemInEquilibrium : UI_COPY.unbalancedForce}</p></section>;
}

function ResultRow(props: { readonly label: string; readonly value: string }) {
  return <div><dt>{props.label}</dt><dd>{props.value}</dd></div>;
}

function format(value: number): string {
  return value.toFixed(VECTOR_MECHANICS_DECIMALS);
}
