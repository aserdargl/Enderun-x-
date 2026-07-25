import type { ChangeEvent } from "react";
import type { Matrix } from "../../domain/entities/Matrix";
import { UI_COPY } from "../../domain/constants/uiCopy";
import { MATRIX_SIZE_RANGE, MATRIX_VALUE_RANGE } from "../constants/matrixLabConstants";
import { resizeMatrix, updateMatrixEntry } from "../hooks/useMatrixLabState";

interface MatrixEditorProps {
  readonly name: string;
  readonly matrix: Matrix;
  readonly onChange: (matrix: Matrix) => void;
}

/** Edits matrix dimensions and entries through one controlled state path. */
export function MatrixEditor(props: MatrixEditorProps) {
  const resizeRows = (event: ChangeEvent<HTMLInputElement>) => props.onChange(resizeMatrix(props.matrix, event.currentTarget.valueAsNumber, props.matrix[0].length));
  const resizeColumns = (event: ChangeEvent<HTMLInputElement>) => props.onChange(resizeMatrix(props.matrix, props.matrix.length, event.currentTarget.valueAsNumber));
  return <section className="matrix-editor"><header><div><strong>{props.name}</strong><small>{props.matrix.length} × {props.matrix[0].length}</small></div><div className="matrix-size-controls"><label>{UI_COPY.matrixRows}<input aria-label={`${props.name} ${UI_COPY.matrixRows}`} type="number" {...MATRIX_SIZE_RANGE} value={props.matrix.length} onChange={resizeRows} /></label><label>{UI_COPY.matrixColumns}<input aria-label={`${props.name} ${UI_COPY.matrixColumns}`} type="number" {...MATRIX_SIZE_RANGE} value={props.matrix[0].length} onChange={resizeColumns} /></label></div></header><div className="matrix-entry-grid" style={{ gridTemplateColumns: `repeat(${props.matrix[0].length}, minmax(0, 1fr))` }}>{renderEntries(props)}</div></section>;
}

function renderEntries(props: MatrixEditorProps) {
  return props.matrix.flatMap((row, rowIndex) => row.map((value, columnIndex) => <input aria-label={`${props.name}[${rowIndex + 1},${columnIndex + 1}]`} key={`${rowIndex}-${columnIndex}`} type="number" {...MATRIX_VALUE_RANGE} value={value} onChange={(event) => changeEntry(props, rowIndex, columnIndex, event.currentTarget.valueAsNumber)} />));
}

function changeEntry(props: MatrixEditorProps, row: number, column: number, value: number): void {
  props.onChange(updateMatrixEntry(props.matrix, row, column, Number.isFinite(value) ? value : 0));
}
