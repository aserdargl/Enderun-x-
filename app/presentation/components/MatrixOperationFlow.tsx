"use client";

import { useMemo, useState } from "react";
import type { Matrix } from "../../domain/entities/Matrix";
import { MATRIX_OPERATIONS, type MatrixOperation } from "../../domain/entities/MatrixOperation";
import { useMatrixCellRoutes } from "../hooks/useMatrixCellRoutes";
import type { MatrixCellPosition } from "../models/MatrixCellPosition";
import { MatrixCellRoutes } from "./MatrixCellRoutes";
import { MatrixGrid, formatMatrixValue } from "./MatrixGrid";

interface MatrixOperationFlowProps {
  readonly first: Matrix;
  readonly second: Matrix;
  readonly result: Matrix;
  readonly operation: MatrixOperation;
  readonly scalar: number;
  readonly activeRow: number;
  readonly activeColumn: number;
  readonly onSelect: (row: number, column: number) => void;
}

/** Shows a mathematical matrix equation with entry-to-entry calculation routes. */
export function MatrixOperationFlow(props: MatrixOperationFlowProps) {
  const [container, setContainer] = useState<HTMLDivElement | null>(null);
  const [hoveredRouteId, setHoveredRouteId] = useState<string | null>(null);
  const [areRoutesPinned, setRoutesPinned] = useState(false);
  const sources = useMemo(() => getSourceCells(props.operation, props.first, props.second, props.activeRow, props.activeColumn), [props.activeColumn, props.activeRow, props.first, props.operation, props.second]);
  const target = useMemo(() => createCell("C", props.activeRow, props.activeColumn), [props.activeRow, props.activeColumn]);
  const layout = useMatrixCellRoutes(container, sources, target);
  const activeRouteId = hoveredRouteId ?? (areRoutesPinned ? "*" : null);
  const selectResult = (row: number, column: number) => { props.onSelect(row, column); setRoutesPinned(true); };
  return <div className="matrix-operation-flow" ref={setContainer}><MatrixCellRoutes activeRouteId={activeRouteId} routes={layout.routes} width={layout.width} height={layout.height} />{renderInputs(props, sources, setHoveredRouteId)}<span className="matrix-equation-symbol" data-route-obstacle>=</span><MatrixTerm name="C" matrix={props.result} selectedCell={target} selectable onSelect={selectResult} onRouteHover={(routeId) => setHoveredRouteId(routeId ? "*" : null)} /></div>;
}

function renderInputs(props: MatrixOperationFlowProps, sources: readonly MatrixCellPosition[], onRouteHover: (routeId: string | null) => void) {
  const first = <MatrixTerm name="A" matrix={props.first} highlightedCells={getMatrixCells(sources, "A")} onRouteHover={onRouteHover} />;
  if (props.operation === MATRIX_OPERATIONS.scalarMultiply) return <><ScalarTerm value={props.scalar} onRouteHover={onRouteHover} /><span className="matrix-equation-symbol" data-route-obstacle>·</span>{first}</>;
  const symbol = <span className="matrix-equation-symbol" data-route-obstacle>{getSymbol(props.operation)}</span>;
  if (!usesSecondMatrix(props.operation)) return <>{first}{symbol}</>;
  return <>{first}{symbol}<MatrixTerm name="B" matrix={props.second} highlightedCells={getMatrixCells(sources, "B")} onRouteHover={onRouteHover} /></>;
}

function MatrixTerm(props: { readonly name: string; readonly matrix: Matrix; readonly highlightedCells?: readonly MatrixCellPosition[]; readonly selectedCell?: MatrixCellPosition; readonly selectable?: boolean; readonly onSelect?: (row: number, column: number) => void; readonly onRouteHover?: (routeId: string | null) => void }) {
  return <section className="matrix-equation-term"><strong data-route-obstacle>{props.name}</strong><MatrixGrid compact matrix={props.matrix} name={props.name} highlightedCells={props.highlightedCells} selectedCell={props.selectedCell} selectable={props.selectable} onSelect={props.onSelect} onRouteHover={props.onRouteHover} /></section>;
}

function ScalarTerm({ value, onRouteHover }: { readonly value: number; readonly onRouteHover: (routeId: string | null) => void }) {
  return <span className="matrix-scalar-term" data-matrix-name="k" data-matrix-row="0" data-matrix-column="0" onPointerEnter={() => onRouteHover("k")} onPointerLeave={() => onRouteHover(null)}>{formatMatrixValue(value)}</span>;
}

function getSourceCells(operation: MatrixOperation, first: Matrix, second: Matrix, row: number, column: number): MatrixCellPosition[] {
  if (operation === MATRIX_OPERATIONS.multiply) return getProductCells(first, second, row, column);
  if (operation === MATRIX_OPERATIONS.add || operation === MATRIX_OPERATIONS.subtract) return [createCell("A", row, column), createCell("B", row, column)];
  if (operation === MATRIX_OPERATIONS.scalarMultiply) return [createCell("k", 0, 0), createCell("A", row, column)];
  return [createCell("A", column, row)];
}

function getProductCells(first: Matrix, second: Matrix, row: number, column: number): MatrixCellPosition[] {
  const firstRow = first[row].map((_, sourceColumn) => createCell("A", row, sourceColumn));
  const secondColumn = second.map((_, sourceRow) => createCell("B", sourceRow, column));
  return [...firstRow, ...secondColumn];
}

function getMatrixCells(cells: readonly MatrixCellPosition[], matrixName: string): MatrixCellPosition[] {
  return cells.filter((cell) => cell.matrixName === matrixName);
}

function createCell(matrixName: string, row: number, column: number): MatrixCellPosition {
  return { matrixName, row, column };
}

function getSymbol(operation: MatrixOperation): string {
  if (operation === MATRIX_OPERATIONS.add) return "+";
  if (operation === MATRIX_OPERATIONS.subtract) return "−";
  if (operation === MATRIX_OPERATIONS.multiply) return "×";
  return "ᵀ";
}

function usesSecondMatrix(operation: MatrixOperation): boolean {
  return operation === MATRIX_OPERATIONS.add || operation === MATRIX_OPERATIONS.subtract || operation === MATRIX_OPERATIONS.multiply;
}
