import {
  GRAPH_MARGIN_BOTTOM,
  GRAPH_MARGIN_LEFT,
  GRAPH_MARGIN_RIGHT,
  GRAPH_MARGIN_TOP,
  GRAPH_SCALE_DECIMAL_BASE,
  GRAPH_VALUE_HEADROOM_RATIO,
  GRAPH_VALUE_SCALE_STOPS,
  GRAPH_VIEW_HEIGHT,
  GRAPH_VIEW_WIDTH,
  GRAPH_ZERO_VALUE,
} from "../constants/graphConstants";
import { GRAPH_RANGE_MODES, type GraphRangeMode } from "../constants/graphMetricConstants";
import type { GraphModelRequest } from "../models/GraphModelRequest";
import type { GraphPoint, GraphRenderModel, GraphValueRange } from "../models/GraphRenderModel";
import type { GraphSeriesPoint } from "../models/GraphSeriesPoint";

export class GraphPathService {
  /** Creates page-independent line geometry from Cartesian data. */
  public createModel(request: GraphModelRequest): GraphRenderModel {
    const xRange = this.getXRange(request.points, request.minimumXRange);
    const yRange = this.getYRange(request.points, request.minimumYRange, request.rangeMode);
    const points = request.points.map((point) => this.createPoint(point, xRange, yRange));
    const currentIndex = this.clampIndex(request.currentIndex, points.length);
    return this.createRenderModel(points, currentIndex, xRange, yRange);
  }

  private createRenderModel(points: GraphPoint[], currentIndex: number, xRange: GraphValueRange, yRange: GraphValueRange): GraphRenderModel {
    const currentPoint = points[currentIndex] ?? { x: GRAPH_MARGIN_LEFT, y: GRAPH_MARGIN_TOP };
    const pastPath = points.slice(0, currentIndex + 1).map(this.formatPoint).join(" ");
    const futurePath = points.slice(currentIndex).map(this.formatPoint).join(" ");
    const fullPath = points.map(this.formatPoint).join(" ");
    return { minimumX: xRange.minimum, maximumX: xRange.maximum, minimumY: yRange.minimum, maximumY: yRange.maximum, pastPath, futurePath, fullPath, currentPoint };
  }

  private getXRange(points: readonly GraphSeriesPoint[], minimumRange: number): GraphValueRange {
    const values = points.map((point) => point.x);
    const minimum = Math.min(...values, GRAPH_ZERO_VALUE);
    const safeRange = Math.max(minimumRange, Number.EPSILON);
    const maximum = Math.max(...values, GRAPH_ZERO_VALUE, minimum + safeRange);
    return { minimum, maximum };
  }

  private getYRange(points: readonly GraphSeriesPoint[], minimumRange: number, rangeMode: GraphRangeMode): GraphValueRange {
    const dataMaximum = Math.max(...points.map((point) => Math.abs(point.y)), GRAPH_ZERO_VALUE);
    const requiredLimit = Math.max(dataMaximum * GRAPH_VALUE_HEADROOM_RATIO, minimumRange, Number.EPSILON);
    const maximum = this.getReadableAxisLimit(requiredLimit);
    return rangeMode === GRAPH_RANGE_MODES.nonnegative ? { minimum: GRAPH_ZERO_VALUE, maximum } : { minimum: -maximum, maximum };
  }

  private getReadableAxisLimit(requiredLimit: number): number {
    const magnitude = GRAPH_SCALE_DECIMAL_BASE ** Math.floor(Math.log10(requiredLimit));
    const normalizedLimit = requiredLimit / magnitude;
    const scaleStop = GRAPH_VALUE_SCALE_STOPS.find((stop) => stop >= normalizedLimit);
    return Number(((scaleStop ?? GRAPH_SCALE_DECIMAL_BASE) * magnitude).toPrecision(12));
  }

  private createPoint(point: GraphSeriesPoint, xRange: GraphValueRange, yRange: GraphValueRange): GraphPoint {
    const width = GRAPH_VIEW_WIDTH - GRAPH_MARGIN_LEFT - GRAPH_MARGIN_RIGHT;
    const height = GRAPH_VIEW_HEIGHT - GRAPH_MARGIN_TOP - GRAPH_MARGIN_BOTTOM;
    const x = GRAPH_MARGIN_LEFT + (point.x - xRange.minimum) / (xRange.maximum - xRange.minimum) * width;
    const y = GRAPH_MARGIN_TOP + (yRange.maximum - point.y) / (yRange.maximum - yRange.minimum) * height;
    return { x, y };
  }

  private clampIndex(frameIndex: number, pointCount: number): number {
    return Math.min(Math.max(frameIndex, 0), Math.max(pointCount - 1, 0));
  }

  private formatPoint(point: GraphPoint): string {
    return `${point.x.toFixed(1)},${point.y.toFixed(1)}`;
  }
}
