import { MATRIX_ROUTE_CORNER_RADIUS } from "../constants/matrixLabConstants";
import type { MatrixCellRoute, MatrixRoutePoint } from "../models/MatrixCellRoute";

interface MatrixCellRoutesProps {
  readonly routes: readonly MatrixCellRoute[];
  readonly width: number;
  readonly height: number;
  readonly activeRouteId: string | null;
}

/** Draws subdued, hover-reactive routes between related matrix entries. */
export function MatrixCellRoutes(props: MatrixCellRoutesProps) {
  return <svg className="matrix-cell-routes" viewBox={`0 0 ${props.width} ${props.height}`} aria-hidden="true">{props.routes.map((route) => <MatrixCellRoutePath active={props.activeRouteId === "*" || props.activeRouteId === route.id} key={route.id} route={route} />)}</svg>;
}

function MatrixCellRoutePath({ route, active }: { readonly route: MatrixCellRoute; readonly active: boolean }) {
  const path = getRoutePath(route);
  const className = `matrix-flow-route-group${active ? " is-active" : ""}`;
  const bounds = route.sourceBounds;
  return <g className={className} data-route-id={route.id}><rect className="matrix-flow-cluster" x={bounds.left} y={bounds.top} width={bounds.right - bounds.left} height={bounds.bottom - bounds.top} rx="12" /><path className="matrix-flow-hit" d={path} /><path className="matrix-flow-route" d={path} /></g>;
}

function getRoutePath(route: MatrixCellRoute): string {
  const commands = [`M ${route.points[0].x} ${route.points[0].y}`];
  for (let index = 1; index < route.points.length - 1; index += 1) commands.push(getRoundedCorner(route.points[index - 1], route.points[index], route.points[index + 1]));
  const end = route.points[route.points.length - 1];
  return [...commands, `L ${end.x} ${end.y}`].join(" ");
}

function getRoundedCorner(previous: MatrixRoutePoint, corner: MatrixRoutePoint, next: MatrixRoutePoint): string {
  const radius = Math.min(MATRIX_ROUTE_CORNER_RADIUS, getDistance(previous, corner) / 2, getDistance(corner, next) / 2);
  const entry = moveTowards(corner, previous, radius);
  const exit = moveTowards(corner, next, radius);
  return `L ${entry.x} ${entry.y} Q ${corner.x} ${corner.y} ${exit.x} ${exit.y}`;
}

function moveTowards(origin: MatrixRoutePoint, target: MatrixRoutePoint, distance: number): MatrixRoutePoint {
  const length = getDistance(origin, target);
  if (length === 0) return origin;
  return { x: origin.x + ((target.x - origin.x) / length) * distance, y: origin.y + ((target.y - origin.y) / length) * distance };
}

function getDistance(first: MatrixRoutePoint, second: MatrixRoutePoint): number {
  return Math.hypot(second.x - first.x, second.y - first.y);
}
