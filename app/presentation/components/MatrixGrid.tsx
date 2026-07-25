import type { Matrix } from "../../domain/entities/Matrix";
import { MATRIX_DECIMAL_PLACES } from "../constants/matrixLabConstants";
import type { MatrixCellPosition } from "../models/MatrixCellPosition";

interface MatrixGridProps {
  readonly matrix: Matrix;
  readonly name: string;
  readonly compact?: boolean;
  readonly highlightedCells?: readonly MatrixCellPosition[];
  readonly selectedCell?: MatrixCellPosition;
  readonly selectable?: boolean;
  readonly onSelect?: (row: number, column: number) => void;
  readonly onRouteHover?: (routeId: string | null) => void;
}

/** Displays a matrix with optional row, column, and result-cell emphasis. */
export function MatrixGrid(props: MatrixGridProps) {
  const minimumWidth = props.compact ? "32px" : "42px";
  return <div className="matrix-bracket" aria-label={props.name}><div className="matrix-display-grid" style={{ gridTemplateColumns: `repeat(${props.matrix[0].length}, minmax(${minimumWidth}, 1fr))` }}>{props.matrix.flatMap((row, rowIndex) => row.map((value, columnIndex) => renderCell(props, value, rowIndex, columnIndex)))}</div></div>;
}

function renderCell(props: MatrixGridProps, value: number, row: number, column: number) {
  const isActive = props.highlightedCells?.some((cell) => cell.row === row && cell.column === column) ?? false;
  const isSelected = props.selectedCell?.row === row && props.selectedCell.column === column;
  const className = `${isActive ? "is-active" : ""} ${isSelected ? "is-selected" : ""}`.trim();
  const entry = <MatrixEntryValue name={props.name} row={row} column={column} value={value} onRouteHover={props.onRouteHover} />;
  if (!props.selectable) return <span className={className} key={`${row}-${column}`}>{entry}</span>;
  return <button className={className} key={`${row}-${column}`} type="button" onClick={() => props.onSelect?.(row, column)}>{entry}</button>;
}

function MatrixEntryValue(props: { readonly name: string; readonly row: number; readonly column: number; readonly value: number; readonly onRouteHover?: (routeId: string | null) => void }) {
  const routeId = props.name;
  return <span className="matrix-entry-value" data-matrix-name={props.name} data-matrix-row={props.row} data-matrix-column={props.column} onPointerEnter={() => props.onRouteHover?.(routeId)} onPointerLeave={() => props.onRouteHover?.(null)}>{formatMatrixValue(props.value)}</span>;
}

/** Formats matrix values consistently across the laboratory. */
export function formatMatrixValue(value: number): string {
  return Number.isInteger(value) ? String(value) : value.toFixed(MATRIX_DECIMAL_PLACES).replace(/\.?0+$/, "");
}
