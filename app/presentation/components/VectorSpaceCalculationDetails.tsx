import { UI_COPY } from "../../domain/constants/uiCopy";
import type { VectorSpaceAnalysis } from "../../domain/entities/VectorSpaceAnalysis";
import { formatVectorSpaceNumber } from "../constants/vectorSpaceFormatters";

interface VectorSpaceCalculationDetailsProps {
  readonly analysis: VectorSpaceAnalysis;
}

interface CalculationBlockProps {
  readonly description: string;
  readonly purpose: string;
  readonly title: string;
  readonly value: string;
}

/** Shows expandable, live determinant and rank calculations for the active basis. */
export function VectorSpaceCalculationDetails(props: VectorSpaceCalculationDetailsProps) {
  const analysis = props.analysis;
  return <details className="vector-calculation-details"><summary>{UI_COPY.vectorCalculationDetails}</summary><div className="vector-calculation-content"><p>{UI_COPY.basisMatrixColumns}</p><MatrixNotation matrix={analysis.basisMatrix} /><CalculationBlock title={UI_COPY.basisDeterminant} value={getDeterminantCalculation(analysis)} description={UI_COPY.determinantCalculationMethod} purpose={UI_COPY.determinantPurpose} /><CalculationBlock title={UI_COPY.basisRank} value={`${UI_COPY.pivotCount} = rank(B) = ${analysis.rank}`} description={UI_COPY.rankCalculationMethod} purpose={UI_COPY.rankPurpose} /></div></details>;
}

function MatrixNotation(props: { readonly matrix: readonly (readonly number[])[] }) {
  return <div aria-label={UI_COPY.basisMatrix} className="vector-basis-matrix"><span>B =</span><span className="vector-matrix-bracket">{props.matrix.map((row, rowIndex) => <span className="vector-matrix-row" key={rowIndex}>{row.map((value, columnIndex) => <span key={columnIndex}>{formatVectorSpaceNumber(value)}</span>)}</span>)}</span></div>;
}

function CalculationBlock(props: CalculationBlockProps) {
  return <section className="vector-calculation-block"><h4>{props.title}</h4><code>{props.value}</code><p>{props.description}</p><p className="vector-calculation-purpose"><strong>{UI_COPY.calculationPurposeTitle}:</strong> {props.purpose}</p></section>;
}

function getDeterminantCalculation(analysis: VectorSpaceAnalysis): string {
  if (analysis.determinant === null) return UI_COPY.determinantUnavailable;
  if (analysis.basisMatrix.length !== 2) return `det(B) = ${formatVectorSpaceNumber(analysis.determinant)}`;
  const [firstRow, secondRow] = analysis.basisMatrix;
  const left = `${formatVectorSpaceNumber(firstRow[0])} × ${formatVectorSpaceNumber(secondRow[1])}`;
  const right = `${formatVectorSpaceNumber(firstRow[1])} × ${formatVectorSpaceNumber(secondRow[0])}`;
  return `det(B) = (${left}) − (${right}) = ${formatVectorSpaceNumber(analysis.determinant)}`;
}
