import { UI_COPY } from "../../domain/constants/uiCopy";
import type { VectorDimension } from "../../domain/entities/VectorDimension";
import type { VectorSpaceAnalysis } from "../../domain/entities/VectorSpaceAnalysis";
import { formatVectorSpaceNumber } from "../constants/vectorSpaceFormatters";
import { VectorSpaceCalculationDetails } from "./VectorSpaceCalculationDetails";

interface VectorSpaceSummaryProps {
  readonly analysis: VectorSpaceAnalysis;
  readonly dimension: VectorDimension;
}

/** Explains the current span, rank, determinant, and target-coordinate results. */
export function VectorSpaceSummary(props: VectorSpaceSummaryProps) {
  const analysis = props.analysis;
  return <section className="vector-space-summary"><header><h3>{analysis.isIndependent ? UI_COPY.independentBasis : UI_COPY.dependentBasis}</h3><span className={analysis.isIndependent ? "is-independent" : "is-dependent"}>{getSpanLabel(analysis.rank, props.dimension)}</span></header><dl><div><dt>{UI_COPY.basisDeterminant}</dt><dd>{getDeterminant(analysis.determinant)}</dd></div><div><dt>{UI_COPY.basisRank}</dt><dd>rank(B) = {analysis.rank}</dd></div><div><dt>{UI_COPY.targetCoordinates}</dt><dd>{getCoordinates(analysis)}</dd></div></dl><p>{analysis.isTargetInSpan ? UI_COPY.targetInSpan : UI_COPY.targetOutsideSpan}</p><VectorSpaceCalculationDetails analysis={analysis} /></section>;
}

function getSpanLabel(rank: number, dimension: VectorDimension): string {
  if (rank === 0) return UI_COPY.spanZero;
  if (rank === 1) return UI_COPY.spanLine;
  if (rank === 2) return dimension === 2 ? UI_COPY.spanWholePlane : UI_COPY.spanPlaneIn3D;
  return UI_COPY.spanWholeSpace3D;
}

function getCoordinates(analysis: VectorSpaceAnalysis): string {
  if (!analysis.coordinates) return UI_COPY.coordinateUnavailable;
  return `[v]ᵦ = (${analysis.coordinates.map(formatVectorSpaceNumber).join(", ")})`;
}

function getDeterminant(determinant: number | null): string {
  return determinant === null ? UI_COPY.determinantUnavailable : `det(B) = ${formatVectorSpaceNumber(determinant)}`;
}
