import { UI_COPY } from "../../domain/constants/uiCopy";
import type { MatrixProperties } from "../../domain/entities/MatrixProperties";

interface MatrixPropertiesPanelProps {
  readonly properties: MatrixProperties;
}

/** Summarizes the structural properties of the active first matrix. */
export function MatrixPropertiesPanel({ properties }: MatrixPropertiesPanelProps) {
  const types = getTypes(properties);
  return <section className="matrix-properties-panel"><header><h3>{UI_COPY.matrixProperties}</h3><span>{properties.rows} × {properties.columns}</span></header><div className="matrix-property-tags">{types.map((type) => <span key={type}>{type}</span>)}</div><dl><div><dt>{UI_COPY.basisRank}</dt><dd>{properties.rank}</dd></div><div><dt>{UI_COPY.matrixTrace}</dt><dd>{properties.trace ?? UI_COPY.matrixNotApplicable}</dd></div></dl></section>;
}

function getTypes(properties: MatrixProperties): string[] {
  return [properties.isSquare ? UI_COPY.matrixSquare : UI_COPY.matrixRectangular, properties.isZero && UI_COPY.matrixZero, properties.isIdentity && UI_COPY.matrixIdentity, properties.isDiagonal && UI_COPY.matrixDiagonal, properties.isSymmetric && UI_COPY.matrixSymmetric].filter(Boolean) as string[];
}
