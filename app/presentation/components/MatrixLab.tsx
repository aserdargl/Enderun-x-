"use client";

import { UI_COPY } from "../../domain/constants/uiCopy";
import type { Matrix } from "../../domain/entities/Matrix";
import { MATRIX_OPERATIONS, type MatrixOperation } from "../../domain/entities/MatrixOperation";
import { MatrixAlgebraService } from "../../domain/services/MatrixAlgebraService";
import { MatrixAnalysisService } from "../../domain/services/MatrixAnalysisService";
import type { Result } from "../../shared/Result";
import { useMatrixLabState } from "../hooks/useMatrixLabState";
import { MatrixEditor } from "./MatrixEditor";
import { MatrixOperationSelector } from "./MatrixOperationSelector";
import { MatrixPropertiesPanel } from "./MatrixPropertiesPanel";
import { MatrixResultPanel } from "./MatrixResultPanel";

const matrixAlgebra = new MatrixAlgebraService(new MatrixAnalysisService());

interface MatrixLabProps {
  readonly exportTargetId: string;
  readonly onOpenTensorTopic: () => void;
}

/** Provides an interactive laboratory for fundamental matrix operations. */
export function MatrixLab(props: MatrixLabProps) {
  const actions = useMatrixLabState();
  const state = actions.state;
  const result = calculate(state.operation, state.first, state.second, state.scalar);
  const properties = matrixAlgebra.inspect(state.first);
  return <section className="matrix-lab-workspace"><header className="matrix-lab-header"><div><p>{UI_COPY.matrixLabEyebrow}</p><h2>{UI_COPY.matrixLabTitle}</h2><span>{UI_COPY.matrixLabDescription}</span></div><button type="button" onClick={actions.reset}>{UI_COPY.resetPreset}</button></header><MatrixOperationSelector value={state.operation} scalar={state.scalar} onChange={actions.setOperation} onScalarChange={actions.setScalar} /><div className="matrix-lab-grid"><aside className="matrix-input-panel"><MatrixEditor name="A" matrix={state.first} onChange={actions.updateFirst} />{usesSecondMatrix(state.operation) && <MatrixEditor name="B" matrix={state.second} onChange={actions.updateSecond} />}</aside><div className="matrix-lab-results" id={props.exportTargetId}><MatrixResultPanel result={result} first={state.first} second={state.second} operation={state.operation} scalar={state.scalar} activeRow={state.activeResultRow} activeColumn={state.activeResultColumn} onSelect={actions.selectResultCell} /><MatrixPropertiesPanel properties={properties} /></div></div><aside className="matrix-related-topic"><div><p>{UI_COPY.tensorBridgeEyebrow}</p><h3>{UI_COPY.tensorsMultidimensionalArrays}</h3><span>{UI_COPY.tensorBridgeDescription}</span></div><button type="button" onClick={props.onOpenTensorTopic}>{UI_COPY.tensorBridgeAction}</button></aside></section>;
}

function calculate(operation: MatrixOperation, first: Matrix, second: Matrix, scalar: number): Result<Matrix> {
  if (operation === MATRIX_OPERATIONS.add) return matrixAlgebra.add(first, second);
  if (operation === MATRIX_OPERATIONS.subtract) return matrixAlgebra.subtract(first, second);
  if (operation === MATRIX_OPERATIONS.multiply) return matrixAlgebra.multiply(first, second);
  if (operation === MATRIX_OPERATIONS.scalarMultiply) return matrixAlgebra.scalarMultiply(first, scalar);
  return matrixAlgebra.transpose(first);
}

function usesSecondMatrix(operation: MatrixOperation): boolean {
  return operation === MATRIX_OPERATIONS.add || operation === MATRIX_OPERATIONS.subtract || operation === MATRIX_OPERATIONS.multiply;
}
