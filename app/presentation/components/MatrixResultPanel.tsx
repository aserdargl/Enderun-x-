import { UI_COPY } from "../../domain/constants/uiCopy";
import type { Matrix } from "../../domain/entities/Matrix";
import { MATRIX_OPERATIONS, type MatrixOperation } from "../../domain/entities/MatrixOperation";
import type { Result } from "../../shared/Result";
import { MatrixOperationFlow } from "./MatrixOperationFlow";
import { MatrixProductExplanation } from "./MatrixProductExplanation";

interface MatrixResultPanelProps {
  readonly result: Result<Matrix>;
  readonly first: Matrix;
  readonly second: Matrix;
  readonly operation: MatrixOperation;
  readonly scalar: number;
  readonly activeRow: number;
  readonly activeColumn: number;
  readonly onSelect: (row: number, column: number) => void;
}

/** Displays a matrix result or a dimension-specific validation explanation. */
export function MatrixResultPanel(props: MatrixResultPanelProps) {
  if (!props.result.isSuccess) return <section className="matrix-result-panel is-error"><span>{UI_COPY.matrixDimensionMismatch}</span><strong>{getErrorMessage(props.result.error, props)}</strong></section>;
  const activeRow = Math.min(props.activeRow, props.result.value.length - 1);
  const activeColumn = Math.min(props.activeColumn, props.result.value[0].length - 1);
  return <section className="matrix-result-panel"><header><div><p>{UI_COPY.matrixResult}</p><h3>C = {getFormula(props.operation)}</h3></div><span>{props.result.value.length} × {props.result.value[0].length}</span></header><div className="matrix-result-stage"><MatrixOperationFlow first={props.first} second={props.second} result={props.result.value} operation={props.operation} scalar={props.scalar} activeRow={activeRow} activeColumn={activeColumn} onSelect={props.onSelect} /></div>{props.operation === MATRIX_OPERATIONS.multiply && <MatrixProductExplanation first={props.first} second={props.second} row={activeRow} column={activeColumn} />}</section>;
}

function getFormula(operation: MatrixOperation): string {
  if (operation === MATRIX_OPERATIONS.add) return "A + B";
  if (operation === MATRIX_OPERATIONS.subtract) return "A − B";
  if (operation === MATRIX_OPERATIONS.multiply) return "AB";
  if (operation === MATRIX_OPERATIONS.scalarMultiply) return "kA";
  return "Aᵀ";
}

function getErrorMessage(error: string, props: MatrixResultPanelProps): string {
  if (error === "matrix.inner-dimensions") return `${props.first.length}×${props.first[0].length} · ${props.second.length}×${props.second[0].length}: ${UI_COPY.matrixInnerDimensionRule}`;
  if (error === "matrix.equal-dimensions") return UI_COPY.matrixEqualDimensionRule;
  return UI_COPY.matrixInvalidValues;
}
