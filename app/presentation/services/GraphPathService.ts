import { SVG_GRAPH_HEIGHT, SVG_GRAPH_PADDING, SVG_GRAPH_WIDTH } from "../../domain/constants/simulationConstants";
import type { SimulationSample } from "../../domain/entities/SimulationSample";

export class GraphPathService {
  /** Converts simulation samples into an SVG polyline point string. */
  public createPath(samples: SimulationSample[]): string {
    const maxTime = Math.max(...samples.map((sample) => sample.timeSeconds));
    const maxPosition = this.getMaxPosition(samples);
    return samples.map((sample) => this.createPoint(sample, maxTime, maxPosition)).join(" ");
  }

  private getMaxPosition(samples: SimulationSample[]): number {
    const values = samples.map((sample) => Math.abs(sample.positionM));
    return Math.max(...values, 0.05);
  }

  private createPoint(sample: SimulationSample, maxTime: number, maxPosition: number): string {
    const width = SVG_GRAPH_WIDTH - SVG_GRAPH_PADDING * 2;
    const height = SVG_GRAPH_HEIGHT - SVG_GRAPH_PADDING * 2;
    const x = SVG_GRAPH_PADDING + (sample.timeSeconds / maxTime) * width;
    const y = SVG_GRAPH_HEIGHT / 2 - (sample.positionM / maxPosition) * (height / 2);
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  }
}

