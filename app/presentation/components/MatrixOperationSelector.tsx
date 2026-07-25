import { UI_COPY } from "../../domain/constants/uiCopy";
import { MATRIX_OPERATIONS, type MatrixOperation } from "../../domain/entities/MatrixOperation";
import { MATRIX_SCALAR_RANGE } from "../constants/matrixLabConstants";

interface MatrixOperationSelectorProps {
  readonly value: MatrixOperation;
  readonly scalar: number;
  readonly onChange: (value: MatrixOperation) => void;
  readonly onScalarChange: (value: number) => void;
}

const OPERATION_LABELS: Readonly<Record<MatrixOperation, () => string>> = {
  [MATRIX_OPERATIONS.add]: () => UI_COPY.matrixAdd,
  [MATRIX_OPERATIONS.subtract]: () => UI_COPY.matrixSubtract,
  [MATRIX_OPERATIONS.multiply]: () => UI_COPY.matrixMultiply,
  [MATRIX_OPERATIONS.scalarMultiply]: () => UI_COPY.matrixScalarMultiply,
  [MATRIX_OPERATIONS.transpose]: () => UI_COPY.matrixTranspose,
};

/** Selects the matrix operation from the shared operation catalog. */
export function MatrixOperationSelector(props: MatrixOperationSelectorProps) {
  return <section className="matrix-operation-panel"><span>{UI_COPY.matrixOperation}</span><div className="matrix-operation-tabs" role="group" aria-label={UI_COPY.matrixOperation}>{Object.values(MATRIX_OPERATIONS).map((operation) => <button className={props.value === operation ? "is-active" : ""} aria-pressed={props.value === operation} key={operation} type="button" onClick={() => props.onChange(operation)}>{OPERATION_LABELS[operation]()}</button>)}</div>{props.value === MATRIX_OPERATIONS.scalarMultiply && <label className="matrix-scalar-input">{UI_COPY.matrixScalar}<input type="number" {...MATRIX_SCALAR_RANGE} value={props.scalar} onChange={(event) => props.onScalarChange(event.currentTarget.valueAsNumber)} /></label>}</section>;
}
