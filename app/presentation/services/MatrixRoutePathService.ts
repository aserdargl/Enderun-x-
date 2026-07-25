import { MATRIX_ROUTE_SPLINE_LIFT } from "../constants/matrixLabConstants";
import type { MatrixRoutePoint, MatrixRouteRectangle } from "../models/MatrixCellRoute";

export interface MatrixRouteGeometry {
  readonly source: MatrixRouteRectangle;
  readonly target: MatrixRouteRectangle;
  readonly equation: MatrixRouteRectangle;
  readonly isTopRoute: boolean;
}

/** Creates two independent rounded orthogonal routes to one result. */
export class MatrixRoutePathService {
  /** Returns an upper or lower split-line path between one cluster and the result. */
  public create(geometry: MatrixRouteGeometry): readonly MatrixRoutePoint[] {
    const source = createEndpoint(geometry.source, geometry.isTopRoute);
    const target = createEndpoint(geometry.target, geometry.isTopRoute);
    const laneY = getLaneY(geometry);
    return [source, { x: source.x, y: laneY }, { x: target.x, y: laneY }, target];
  }
}

function createEndpoint(rectangle: MatrixRouteRectangle, isTopRoute: boolean): MatrixRoutePoint {
  return { x: getCenterX(rectangle), y: isTopRoute ? rectangle.top : rectangle.bottom };
}

function getLaneY(geometry: MatrixRouteGeometry): number {
  return geometry.isTopRoute ? geometry.equation.top - MATRIX_ROUTE_SPLINE_LIFT : geometry.equation.bottom + MATRIX_ROUTE_SPLINE_LIFT;
}

function getCenterX(rectangle: MatrixRouteRectangle): number {
  return (rectangle.left + rectangle.right) / 2;
}
