import { UI_COPY } from "../../domain/constants/uiCopy";
import type { Matrix } from "../../domain/entities/Matrix";
import { formatMatrixValue } from "./MatrixGrid";

interface MatrixProductExplanationProps {
  readonly first: Matrix;
  readonly second: Matrix;
  readonly row: number;
  readonly column: number;
}

/** Explains one matrix-product cell as a row-column dot product. */
export function MatrixProductExplanation(props: MatrixProductExplanationProps) {
  const row = props.first[props.row];
  const column = props.second.map((values) => values[props.column]);
  const terms = row.map((value, index) => `${formatMatrixValue(value)}·${formatMatrixValue(column[index])}`);
  const result = row.reduce((sum, value, index) => sum + value * column[index], 0);
  return <div className="matrix-product-explanation"><span>{UI_COPY.matrixCellCalculation} C<sub>{props.row + 1},{props.column + 1}</sub></span><strong>{terms.join(" + ")} = {formatMatrixValue(result)}</strong><small>{UI_COPY.matrixRowColumnHint}</small></div>;
}

