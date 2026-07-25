"use client";

import { useLayoutEffect, useState } from "react";
import { MATRIX_ROUTE_CLUSTER_PADDING, MATRIX_ROUTE_MINIMUM_SIZE } from "../constants/matrixLabConstants";
import type { MatrixCellPosition } from "../models/MatrixCellPosition";
import type { MatrixCellRoute, MatrixRouteRectangle } from "../models/MatrixCellRoute";
import { MatrixRoutePathService } from "../services/MatrixRoutePathService";

const routePathService = new MatrixRoutePathService();

interface MatrixRouteLayout {
  readonly routes: readonly MatrixCellRoute[];
  readonly width: number;
  readonly height: number;
}

const EMPTY_LAYOUT: MatrixRouteLayout = { routes: [], width: MATRIX_ROUTE_MINIMUM_SIZE, height: MATRIX_ROUTE_MINIMUM_SIZE };

/** Tracks pixel routes between matrix entries as the equation resizes. */
export function useMatrixCellRoutes(container: HTMLDivElement | null, sources: readonly MatrixCellPosition[], target: MatrixCellPosition): MatrixRouteLayout {
  const [layout, setLayout] = useState(EMPTY_LAYOUT);
  useLayoutEffect(() => observeRoutes(container, sources, target, setLayout), [container, sources, target]);
  return layout;
}

function observeRoutes(container: HTMLDivElement | null, sources: readonly MatrixCellPosition[], target: MatrixCellPosition, setLayout: (layout: MatrixRouteLayout) => void): () => void {
  if (!container) return () => undefined;
  const update = () => setLayout(createLayout(container, sources, target));
  let frame = window.requestAnimationFrame(update);
  const schedule = () => { window.cancelAnimationFrame(frame); frame = window.requestAnimationFrame(update); };
  const observer = new ResizeObserver(schedule);
  observer.observe(container);
  window.addEventListener("resize", schedule);
  return () => { window.cancelAnimationFrame(frame); observer.disconnect(); window.removeEventListener("resize", schedule); };
}

function createLayout(container: HTMLDivElement, sources: readonly MatrixCellPosition[], target: MatrixCellPosition): MatrixRouteLayout {
  return { routes: createRoutes(container, sources, target), width: container.clientWidth, height: container.clientHeight };
}

function createRoutes(container: HTMLDivElement | null, sources: readonly MatrixCellPosition[], target: MatrixCellPosition): MatrixCellRoute[] {
  if (!container) return [];
  return groupSources(sources).flatMap((group, index) => createRoute(container, group, target, index === 0));
}

function createRoute(container: HTMLDivElement, sources: readonly MatrixCellPosition[], targetCell: MatrixCellPosition, isTopRoute: boolean): MatrixCellRoute[] {
  const sourceElements = sources.map((source) => getCellElement(container, source)).filter(isElement);
  const targetElement = getCellElement(container, targetCell);
  if (sourceElements.length === 0 || !targetElement) return [];
  const sourceBounds = expandRectangle(getElementsRectangle(container, sourceElements));
  const geometry = createGeometry(container, sourceBounds, targetElement, isTopRoute);
  const points = routePathService.create(geometry);
  return [{ id: sources[0].matrixName, points, sourceBounds }];
}

function createGeometry(container: HTMLDivElement, source: MatrixRouteRectangle, target: HTMLElement, isTopRoute: boolean) {
  return {
    source,
    target: getElementRectangle(container, target),
    equation: getEquationRectangle(container),
    isTopRoute,
  };
}

function groupSources(sources: readonly MatrixCellPosition[]): MatrixCellPosition[][] {
  return [...new Set(sources.map((source) => source.matrixName))].map((name) => sources.filter((source) => source.matrixName === name));
}

function getElementsRectangle(container: HTMLDivElement, elements: readonly HTMLElement[]): MatrixRouteRectangle {
  return elements.map((element) => getElementRectangle(container, element)).reduce(mergeRectangles);
}

function expandRectangle(rectangle: MatrixRouteRectangle): MatrixRouteRectangle {
  return { left: rectangle.left - MATRIX_ROUTE_CLUSTER_PADDING, top: rectangle.top - MATRIX_ROUTE_CLUSTER_PADDING, right: rectangle.right + MATRIX_ROUTE_CLUSTER_PADDING, bottom: rectangle.bottom + MATRIX_ROUTE_CLUSTER_PADDING };
}

function isElement(element: HTMLElement | null): element is HTMLElement {
  return element !== null;
}

function getElementRectangle(container: HTMLDivElement, element: HTMLElement): MatrixRouteRectangle {
  const containerRect = container.getBoundingClientRect();
  return toRectangle(element.getBoundingClientRect(), containerRect);
}

function getCellElement(container: HTMLDivElement, cell: MatrixCellPosition): HTMLElement | null {
  return container.querySelector<HTMLElement>(getCellSelector(cell));
}

function getEquationRectangle(container: HTMLDivElement): MatrixRouteRectangle {
  const terms = [...container.querySelectorAll<HTMLElement>(".matrix-equation-term, .matrix-scalar-term")];
  const rectangles = terms.map((term) => getElementRectangle(container, term));
  return rectangles.reduce(mergeRectangles);
}

function mergeRectangles(first: MatrixRouteRectangle, second: MatrixRouteRectangle): MatrixRouteRectangle {
  return { left: Math.min(first.left, second.left), top: Math.min(first.top, second.top), right: Math.max(first.right, second.right), bottom: Math.max(first.bottom, second.bottom) };
}

function toRectangle(rect: DOMRect, container: DOMRect): MatrixRouteRectangle {
  return { left: rect.left - container.left, top: rect.top - container.top, right: rect.right - container.left, bottom: rect.bottom - container.top };
}

function getCellSelector(cell: MatrixCellPosition): string {
  return `[data-matrix-name="${cell.matrixName}"][data-matrix-row="${cell.row}"][data-matrix-column="${cell.column}"]`;
}
